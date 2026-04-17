from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import redeem_pairing_code
from app.database import get_db
from app.schemas import PairRequest, PairResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/pair", response_model=PairResponse)
async def pair(body: PairRequest, db: AsyncSession = Depends(get_db)) -> PairResponse:
    token = await redeem_pairing_code(body.code, db)
    return PairResponse(token=token)
