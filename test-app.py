import pytest
from app import create_app, db
from app.models import User

@pytest.fixture
def client():
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client
        with app.app_context():
            db.drop_all()

def test_register_and_login(client):
    # Registrierung
    response = client.post("/api/register", json={
        "username": "testuser",
        "email": "testuser@example.com",
        "password": "password123",
        "role": "restaurant_user"
    })
    assert response.status_code == 201

    # Login
    response = client.post("/api/login", json={
        "username": "testuser",
        "password": "password123"
    })
    assert response.status_code == 200
    token = response.get_json()["access_token"]
    assert token is not None
