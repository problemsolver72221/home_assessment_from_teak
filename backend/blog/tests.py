import pytest
from django.contrib.auth import get_user_model
from ninja.testing import TestClient
from config.api import api
from config.auth import create_access_token
from blog.models import Post
from users.models import AuthorProfile

User = get_user_model()
client = TestClient(api)


@pytest.fixture
def user(db):
    u = User.objects.create_user(username="alice", email="alice@example.com", password="pass123")
    AuthorProfile.objects.create(user=u)
    return u


@pytest.fixture
def other_user(db):
    u = User.objects.create_user(username="bob", email="bob@example.com", password="pass123")
    AuthorProfile.objects.create(user=u)
    return u


@pytest.fixture
def auth_headers(user):
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


@pytest.fixture
def published_post(db, user):
    return Post.objects.create(
        title="Hello World",
        content="Test content here.",
        author=user,
        status=Post.Status.PUBLISHED,
    )


@pytest.fixture
def draft_post(db, user):
    return Post.objects.create(
        title="Draft Post",
        content="Draft content.",
        author=user,
        status=Post.Status.DRAFT,
    )


@pytest.mark.django_db
class TestPostModel:
    def test_slug_auto_generated(self, user):
        post = Post.objects.create(title="My First Post", content="...", author=user)
        assert post.slug == "my-first-post"

    def test_slug_collision_resolved(self, user):
        Post.objects.create(title="Same Title", content="...", author=user)
        post2 = Post.objects.create(title="Same Title", content="...", author=user)
        assert post2.slug == "same-title-1"

    def test_excerpt_auto_generated(self, user):
        post = Post.objects.create(title="X", content="Hello world content.", author=user)
        assert post.excerpt == "Hello world content."

    def test_published_at_set_on_publish(self, user):
        post = Post.objects.create(title="P", content="...", author=user, status=Post.Status.PUBLISHED)
        assert post.published_at is not None

    def test_published_at_none_for_draft(self, user):
        post = Post.objects.create(title="D", content="...", author=user, status=Post.Status.DRAFT)
        assert post.published_at is None


@pytest.mark.django_db
class TestPostAPI:
    def test_list_shows_only_published(self, published_post, draft_post):
        r = client.get("/posts")
        slugs = [p["slug"] for p in r.json()["items"]]
        assert "hello-world" in slugs
        assert "draft-post" not in slugs

    def test_get_published_post(self, published_post):
        r = client.get(f"/posts/{published_post.slug}")
        assert r.status_code == 200

    def test_get_draft_returns_404(self, draft_post):
        r = client.get(f"/posts/{draft_post.slug}")
        assert r.status_code == 404

    def test_create_requires_auth(self):
        r = client.post("/posts", json={"title": "X", "content": "Y"})
        assert r.status_code == 401

    def test_create_post(self, auth_headers):
        r = client.post("/posts", json={"title": "New", "content": "Body"}, headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["title"] == "New"

    def test_update_own_post(self, published_post, auth_headers):
        r = client.put(f"/posts/{published_post.id}", json={"title": "Updated"}, headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["title"] == "Updated"

    def test_update_others_post_fails(self, published_post, other_user):
        headers = {"Authorization": f"Bearer {create_access_token(other_user.id)}"}
        r = client.put(f"/posts/{published_post.id}", json={"title": "Hijack"}, headers=headers)
        assert r.status_code == 404

    def test_delete_own_post(self, published_post, auth_headers):
        r = client.delete(f"/posts/{published_post.id}", headers=auth_headers)
        assert r.status_code == 200
        assert not Post.objects.filter(id=published_post.id).exists()