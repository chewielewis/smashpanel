import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models import ApiToken, PairingCode

_bearer = HTTPBearer()


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def generate_pairing_code() -> str:
    return str(secrets.randbelow(900000) + 100000)  # 6-digit


async def create_pairing_code(db: AsyncSession) -> str:
    code = generate_pairing_code()
    expires = datetime.now(timezone.utc) + timedelta(minutes=settings.pairing_code_ttl_minutes)
    db.add(PairingCode(code=code, expires_at=expires))
    await db.commit()
    return code


async def redeem_pairing_code(code: str, db: AsyncSession) -> str:
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(PairingCode).where(
            PairingCode.code == code,
            PairingCode.used == False,  # noqa: E712
            PairingCode.expires_at > now,
        )
    )
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid or expired pairing code")

    row.used = True
    token = secrets.token_urlsafe(40)
    db.add(ApiToken(token_hash=_hash_token(token)))
    await db.commit()
    return token


async def verify_token(
    creds: HTTPAuthorizationCredentials = Security(_bearer),
    db: AsyncSession = Depends(get_db),
) -> ApiToken:
    h = _hash_token(creds.credentials)
    result = await db.execute(
        select(ApiToken).where(ApiToken.token_hash == h, ApiToken.revoked == False)  # noqa: E712
    )
    token_row = result.scalar_one_or_none()
    if not token_row:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")
    token_row.last_used_at = datetime.now(timezone.utc)
    await db.commit()
    return token_row
