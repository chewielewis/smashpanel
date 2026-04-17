from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import ApiToken, verify_token
from app.database import get_db
from app.models import Snippet
from app.schemas import SnippetIn, SnippetOut

router = APIRouter(prefix="/snippets", tags=["snippets"])


@router.get("", response_model=list[SnippetOut])
async def list_snippets(
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> list[SnippetOut]:
    result = await db.execute(
        select(Snippet)
        .where(Snippet.deleted_at.is_(None))
        .order_by(Snippet.category, Snippet.name)
    )
    return [SnippetOut.model_validate(s) for s in result.scalars()]


@router.post("", response_model=SnippetOut, status_code=201)
async def create_snippet(
    body: SnippetIn,
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> SnippetOut:
    snippet = Snippet(
        name=body.name,
        category=body.category,
        body=body.body,
        keybinding=body.keybinding,
    )
    db.add(snippet)
    await db.commit()
    await db.refresh(snippet)
    return SnippetOut.model_validate(snippet)


@router.delete("/{snippet_id}", status_code=204)
async def delete_snippet(
    snippet_id: str,
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> None:
    row = await db.get(Snippet, snippet_id)
    if not row:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Snippet not found")
    row.deleted_at = datetime.now(timezone.utc)
    await db.commit()
