import pytest
from fastapi.testclient import TestClient
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.database import Base, get_db
from app.main import app

TEST_DB_URL = "postgresql+asyncpg://smash:smash@localhost:5432/smashpanel_test"

test_engine = create_async_engine(TEST_DB_URL, echo=False)
TestingSession = async_sessionmaker(test_engine, expire_on_commit=False)


async def override_get_db() -> AsyncSession:  # type: ignore[return]
    async with TestingSession() as session:
        yield session


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True, scope="session")
async def setup_db() -> None:
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture
async def client() -> AsyncClient:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


@pytest.fixture
async def auth_client(client: AsyncClient) -> AsyncClient:
    """Client with a valid bearer token (minted via pairing)."""
    from app.auth import create_pairing_code, redeem_pairing_code
    async with TestingSession() as db:
        code = await create_pairing_code(db)
        token = await redeem_pairing_code(code, db)
    client.headers["Authorization"] = f"Bearer {token}"
    return client
