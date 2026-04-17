import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


# -- Auth ----------------------------------------------------------------------

class PairRequest(BaseModel):
    code: str


class PairResponse(BaseModel):
    token: str


class HealthResponse(BaseModel):
    status: str = "ok"


# -- Projects ------------------------------------------------------------------

class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    path: str
    created_at: datetime
    last_report_at: datetime | None = None


class ReportIn(BaseModel):
    # Full scan payload from the panel — stored as-is in JSONB
    model_config = ConfigDict(extra="allow")


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: str
    created_at: datetime


# -- Snippets ------------------------------------------------------------------

class SnippetIn(BaseModel):
    id: str | None = None  # panel-generated UUID (optional)
    name: str
    category: str = "My Scripts"
    body: str
    keybinding: str | None = None


class SnippetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    category: str
    body: str
    keybinding: str | None
    created_at: datetime
