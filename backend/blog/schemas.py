from datetime import datetime
from typing import List, Optional
from uuid import UUID
from ninja import Schema


class TagOut(Schema):
    id: int
    name: str
    slug: str


class AuthorSummary(Schema):
    id: int
    username: str
    first_name: str
    last_name: str


class PostListOut(Schema):
    id: UUID
    title: str
    slug: str
    excerpt: str
    author: AuthorSummary
    tags: List[TagOut]
    status: str
    created_at: datetime
    published_at: Optional[datetime] = None


class PostOut(Schema):
    id: UUID
    title: str
    slug: str
    content: str
    excerpt: str
    author: AuthorSummary
    tags: List[TagOut]
    status: str
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None


class PostIn(Schema):
    title: str
    content: str
    excerpt: Optional[str] = ""
    status: str = "draft"
    tags: Optional[List[str]] = []


class PostUpdateIn(Schema):
    title: Optional[str] = None
    content: Optional[str] = None
    excerpt: Optional[str] = None
    status: Optional[str] = None
    tags: Optional[List[str]] = None