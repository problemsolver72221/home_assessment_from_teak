import pytest
from django.contrib.auth import get_user_model
from ninja.testing import TestClient
from config.api import api
from config.auth import create_refresh_token
from users.models import AuthorProfile

User = get_user_model()
client = TestClient(api)


@pytest.fixture
def user(db):
    u = User.objects.create_user(username="alice", email="alice@example.com", password="pass123")
    AuthorProfile.objects.create(user=u)
    return u


@pytest.fixture
def auth_headers(user):
    from config.auth import create_access_token
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


@pytest.mark.django_db
class TestRegister:
    def test_returns_tokens_on_success(self):
        r = client.post("/auth/register", json={
            "username": "bob", "email": "bob@example.com", "password": "secure99"
        })
        assert r.status_code == 200
        assert "access_token" in r.json()
        assert "refresh_token" in r.json()

    def test_first_last_name_stored(self):
        r = client.post("/auth/register", json={
            "username": "carol",
            "email": "carol@example.com",
            "password": "pass",
            "first_name": "Carol",
            "last_name": "Smith",
        })
        assert r.status_code == 200
        user = User.objects.get(username="carol")
        assert user.first_name == "Carol"
        assert user.last_name == "Smith"

    def test_duplicate_username_rejected(self, user):
        r = client.post("/auth/register", json={
            "username": "alice", "email": "other@example.com", "password": "pass"
        })
        assert r.status_code == 400

    def test_duplicate_email_rejected(self, user):
        r = client.post("/auth/register", json={
            "username": "newuser", "email": "alice@example.com", "password": "pass"
        })
        assert r.status_code == 400


@pytest.mark.django_db
class TestLogin:
    def test_valid_credentials_return_tokens(self, user):
        r = client.post("/auth/login", json={"username": "alice", "password": "pass123"})
        assert r.status_code == 200
        assert "access_token" in r.json()

    def test_wrong_password_returns_401(self, user):
        r = client.post("/auth/login", json={"username": "alice", "password": "wrong"})
        assert r.status_code == 401

    def test_unknown_user_returns_401(self):
        r = client.post("/auth/login", json={"username": "nobody", "password": "x"})
        assert r.status_code == 401


@pytest.mark.django_db
class TestTokenRefresh:
    def test_valid_refresh_issues_new_tokens(self, user):
        refresh = create_refresh_token(user.id)
        r = client.post("/auth/refresh", json={"refresh_token": refresh})
        assert r.status_code == 200
        assert "access_token" in r.json()

    def test_invalid_token_rejected(self):
        r = client.post("/auth/refresh", json={"refresh_token": "garbage.token.value"})
        assert r.status_code == 401

    def test_access_token_rejected_as_refresh(self, user):
        from config.auth import create_access_token
        access = create_access_token(user.id)
        r = client.post("/auth/refresh", json={"refresh_token": access})
        assert r.status_code == 401


@pytest.mark.django_db
class TestMe:
    def test_returns_user_data(self, user, auth_headers):
        r = client.get("/auth/me", headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["username"] == "alice"

    def test_requires_auth(self):
        r = client.get("/auth/me")
        assert r.status_code == 401

    def test_update_profile(self, user, auth_headers):
        r = client.put("/auth/me/profile", json={
            "first_name": "Alicia",
            "last_name": "Wonder",
            "bio": "Writer.",
        }, headers=auth_headers)
        assert r.status_code == 200
        data = r.json()
        assert data["first_name"] == "Alicia"
        assert data["last_name"] == "Wonder"
        assert data["author_profile"]["bio"] == "Writer."

    def test_update_profile_requires_auth(self):
        r = client.put("/auth/me/profile", json={"bio": "Hacker"})
        assert r.status_code == 401
