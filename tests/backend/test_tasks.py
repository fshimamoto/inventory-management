"""
Tests for tasks API endpoints.
"""
import pytest

import main


@pytest.fixture(autouse=True)
def clean_tasks():
    """Tasks live in module-level memory, so isolate every test from the others."""
    main.tasks.clear()
    yield
    main.tasks.clear()


def create_task(client, **overrides):
    payload = {"title": "Review Q4 inventory", "priority": "high", "dueDate": "2025-10-08"}
    payload.update(overrides)
    return client.post("/api/tasks", json=payload)


class TestTasksEndpoints:
    """Test suite for task-related endpoints."""

    def test_get_all_tasks_empty(self, client):
        """Test getting tasks when none have been created."""
        response = client.get("/api/tasks")
        assert response.status_code == 200
        assert response.json() == []

    def test_create_task(self, client):
        """Test creating a task returns the full task structure."""
        response = create_task(client)
        assert response.status_code == 201

        task = response.json()
        assert task["title"] == "Review Q4 inventory"
        assert task["priority"] == "high"
        assert task["dueDate"] == "2025-10-08"
        assert task["status"] == "pending"
        assert isinstance(task["id"], int)

    def test_create_task_ids_avoid_mock_task_ids(self, client):
        """Test that API task ids stay above the client's mock task ids (1-4)."""
        task = create_task(client).json()
        assert task["id"] > 4

    def test_create_task_trims_title(self, client):
        """Test that surrounding whitespace is removed from the title."""
        task = create_task(client, title="  Approve PO  ").json()
        assert task["title"] == "Approve PO"

    def test_create_task_blank_title(self, client):
        """Test that a blank title is rejected."""
        response = create_task(client, title="   ")
        assert response.status_code == 422

    def test_create_task_invalid_priority(self, client):
        """Test that an unknown priority is rejected."""
        response = create_task(client, priority="urgent")
        assert response.status_code == 422

    def test_create_task_missing_due_date(self, client):
        """Test that dueDate is required."""
        response = client.post("/api/tasks", json={"title": "No date"})
        assert response.status_code == 422

    def test_get_tasks_returns_newest_first(self, client):
        """Test that the list is ordered newest first."""
        first = create_task(client, title="First").json()
        second = create_task(client, title="Second").json()

        data = client.get("/api/tasks").json()
        assert [t["id"] for t in data] == [second["id"], first["id"]]

    def test_task_ids_unique_after_delete(self, client):
        """Test that deleting a task never causes an id to be handed out twice."""
        first = create_task(client, title="First").json()
        second = create_task(client, title="Second").json()
        client.delete(f"/api/tasks/{first['id']}")

        third = create_task(client, title="Third").json()
        assert third["id"] not in (second["id"],)
        assert len({t["id"] for t in client.get("/api/tasks").json()}) == 2

    def test_toggle_task(self, client):
        """Test toggling a task flips pending and completed."""
        task = create_task(client).json()

        response = client.patch(f"/api/tasks/{task['id']}")
        assert response.status_code == 200
        assert response.json()["status"] == "completed"

        response = client.patch(f"/api/tasks/{task['id']}")
        assert response.json()["status"] == "pending"

    def test_toggle_persists(self, client):
        """Test that a toggled status is visible in the list."""
        task = create_task(client).json()
        client.patch(f"/api/tasks/{task['id']}")

        data = client.get("/api/tasks").json()
        assert data[0]["status"] == "completed"

    def test_toggle_nonexistent_task(self, client):
        """Test toggling a task that doesn't exist."""
        response = client.patch("/api/tasks/99999")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    def test_delete_task(self, client):
        """Test deleting a task removes it from the list."""
        task = create_task(client).json()

        response = client.delete(f"/api/tasks/{task['id']}")
        assert response.status_code == 200
        assert client.get("/api/tasks").json() == []

    def test_delete_nonexistent_task(self, client):
        """Test deleting a task that doesn't exist."""
        response = client.delete("/api/tasks/99999")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()
