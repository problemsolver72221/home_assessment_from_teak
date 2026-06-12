from typing import Optional
from ninja import Schema


class RegisterIn(Schema):
    username: str
    email: str
    password: str
    first_name: str = ""
    last_name: str = ""


class LoginIn(Schema):
    username: str
    password: str


class RefreshIn(Schema):
    refresh_token: str


class TokenOut(Schema):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class AuthorProfileOut(Schema):
    bio: str
    avatar_url: str
    website: str


class UserOut(Schema):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    author_profile: Optional[AuthorProfileOut] = None


class ProfileIn(Schema):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    website: Optional[str] = None