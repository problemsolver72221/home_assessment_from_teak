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
    author_profile: AuthorProfileOut | None = None


class ProfileIn(Schema):
    first_name: str | None = None
    last_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
    website: str | None = None


class UserPublicOut(Schema):
    id: int
    username: str
    first_name: str
    last_name: str
    bio: str = ""
    post_count: int = 0
