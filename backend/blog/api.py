from typing import List, Optional
from uuid import UUID
from django.conf import settings
from django.core.cache import cache
from django.db.models import Q
from django.shortcuts import get_object_or_404
from ninja import Router
from ninja.errors import HttpError
from ninja.pagination import PageNumberPagination, paginate
from config.auth import JWTAuth
from .models import Post, Tag
from .schemas import PostIn, PostListOut, PostOut, PostUpdateIn, TagOut
from .tasks import notify_post_published

router = Router(tags=["Blog"])
jwt_auth = JWTAuth()


def _post_qs():
    return Post.objects.select_related("author").prefetch_related("tags")


def _resolve_tags(tag_names: List[str]) -> List[Tag]:
    tags = []
    for name in tag_names:
        tag, _ = Tag.objects.get_or_create(
            name=name.strip(),
            defaults={"slug": name.strip().lower().replace(" ", "-")},
        )
        tags.append(tag)
    return tags


@router.get("/posts", response=List[PostListOut], auth=None)
@paginate(PageNumberPagination, page_size=10)
def list_posts(request, search: Optional[str] = None, tag: Optional[str] = None):
    qs = _post_qs().filter(status=Post.Status.PUBLISHED)
    if search:
        qs = qs.filter(Q(title__icontains=search) | Q(content__icontains=search))
    if tag:
        qs = qs.filter(tags__slug=tag)
    return qs


@router.get("/posts/{slug}", response=PostOut, auth=None)
def get_post(request, slug: str):
    cache_key = f"post:{slug}"
    cached = cache.get(cache_key)
    if cached:
        return cached
    post = get_object_or_404(_post_qs(), slug=slug, status=Post.Status.PUBLISHED)
    cache.set(cache_key, post, settings.CACHE_TTL)
    return post


@router.get("/tags", response=List[TagOut], auth=None)
def list_tags(request):
    return Tag.objects.all()


@router.get("/my/posts", response=List[PostListOut], auth=jwt_auth)
@paginate(PageNumberPagination, page_size=20)
def list_my_posts(request, status: Optional[str] = None):
    qs = _post_qs().filter(author=request.auth)
    if status in (Post.Status.DRAFT, Post.Status.PUBLISHED):
        qs = qs.filter(status=status)
    return qs


@router.get("/my/posts/{post_id}", response=PostOut, auth=jwt_auth)
def get_my_post(request, post_id: UUID):
    return get_object_or_404(_post_qs(), id=post_id, author=request.auth)


@router.post("/posts", response=PostOut, auth=jwt_auth)
def create_post(request, payload: PostIn):
    if payload.status not in (Post.Status.DRAFT, Post.Status.PUBLISHED):
        raise HttpError(400, "status must be draft or published.")
    post = Post.objects.create(
        title=payload.title,
        content=payload.content,
        excerpt=payload.excerpt or "",
        status=payload.status,
        author=request.auth,
    )
    if payload.tags:
        post.tags.set(_resolve_tags(payload.tags))
    # Blunt clear on create — new posts appear in list queries we can't predict upfront
    cache.clear()
    if post.status == Post.Status.PUBLISHED:
        notify_post_published(str(post.pk), post.title, request.auth.username)
    return _post_qs().get(pk=post.pk)


@router.put("/my/posts/{post_id}", response=PostOut, auth=jwt_auth)
def update_post(request, post_id: UUID, payload: PostUpdateIn):
    post = get_object_or_404(Post, id=post_id, author=request.auth)
    was_draft = post.status == Post.Status.DRAFT
    for field in ("title", "content", "excerpt", "status"):
        value = getattr(payload, field)
        if value is not None:
            setattr(post, field, value)
    if payload.tags is not None:
        post.tags.set(_resolve_tags(payload.tags))
    post.save()
    cache.delete(f"post:{post.slug}")
    if was_draft and post.status == Post.Status.PUBLISHED:
        notify_post_published(str(post.pk), post.title, request.auth.username)
    return _post_qs().get(pk=post.pk)


@router.delete("/my/posts/{post_id}", auth=jwt_auth)
def delete_post(request, post_id: UUID):
    post = get_object_or_404(Post, id=post_id, author=request.auth)
    cache.delete(f"post:{post.slug}")
    post.delete()
    return {"success": True}