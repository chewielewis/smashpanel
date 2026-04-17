import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health(client: AsyncClient) -> None:
    res = await client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_pair_bad_code(client: AsyncClient) -> None:
    res = await client.post("/auth/pair", json={"code": "000000"})
    assert res.status_code == 400


@pytest.mark.asyncio
async def test_projects_requires_auth(client: AsyncClient) -> None:
    res = await client.get("/projects")
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_push_report(auth_client: AsyncClient) -> None:
    res = await auth_client.post(
        "/projects/test-proj-001/reports",
        json={
            "projectId": "test-proj-001",
            "projectName": "Test Project",
            "projectPath": "/tmp/test.prproj",
            "sequences": [],
            "bins": [],
        },
    )
    assert res.status_code == 201
    assert res.json()["project_id"] == "test-proj-001"


@pytest.mark.asyncio
async def test_snippets_crud(auth_client: AsyncClient) -> None:
    create = await auth_client.post(
        "/snippets",
        json={"name": "My Script", "category": "Test", "body": "app.project.name;"},
    )
    assert create.status_code == 201
    sid = create.json()["id"]

    lst = await auth_client.get("/snippets")
    assert any(s["id"] == sid for s in lst.json())

    delete = await auth_client.delete(f"/snippets/{sid}")
    assert delete.status_code == 204

    lst2 = await auth_client.get("/snippets")
    assert not any(s["id"] == sid for s in lst2.json())
