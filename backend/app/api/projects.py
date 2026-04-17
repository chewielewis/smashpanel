from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import ApiToken, verify_token
from app.database import get_db
from app.models import Project, Report
from app.schemas import ProjectOut, ReportIn, ReportOut

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[ProjectOut])
async def list_projects(
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> list[ProjectOut]:
    result = await db.execute(
        text("""
            SELECT p.id, p.name, p.path, p.created_at,
                   max(r.created_at) AS last_report_at
            FROM projects p
            LEFT JOIN reports r ON r.project_id = p.id
            GROUP BY p.id
            ORDER BY max(r.created_at) DESC NULLS LAST
        """)
    )
    rows = result.mappings().all()
    return [ProjectOut(**dict(r)) for r in rows]


@router.get("/{project_id}", response_model=ProjectOut)
async def get_project(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> ProjectOut:
    row = await db.get(Project, project_id)
    if not row:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Project not found")
    return ProjectOut.model_validate(row)


@router.post("/{project_id}/reports", response_model=ReportOut, status_code=201)
async def push_report(
    project_id: str,
    body: ReportIn,
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> ReportOut:
    payload = body.model_dump()

    # Upsert project from payload metadata
    proj = await db.get(Project, project_id)
    if not proj:
        proj = Project(
            id=project_id,
            name=payload.get("projectName", project_id),
            path=payload.get("projectPath", ""),
        )
        db.add(proj)
    else:
        proj.name = payload.get("projectName", proj.name)
        proj.path = payload.get("projectPath", proj.path)

    report = Report(project_id=project_id, payload=payload)
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return ReportOut.model_validate(report)


@router.get("/{project_id}/reports", response_model=list[ReportOut])
async def list_reports(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    _: ApiToken = Depends(verify_token),
) -> list[ReportOut]:
    result = await db.execute(
        select(Report)
        .where(Report.project_id == project_id)
        .order_by(Report.created_at.desc())
        .limit(50)
    )
    return [ReportOut.model_validate(r) for r in result.scalars()]
