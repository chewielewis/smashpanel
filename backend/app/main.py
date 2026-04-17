from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, projects, snippets
from app.schemas import HealthResponse

app = FastAPI(title="SmashPanel Backend", version="1.0.0", docs_url="/docs")

app.add_middleware(
    CORSMiddleware,
    # In production: restrict to your actual UXP plugin origin / domain
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(snippets.router)


@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health() -> HealthResponse:
    return HealthResponse()
