import jwt
from django.contrib.auth import authenticate, get_user_model
from django.shortcuts import get_object_or_404
from ninja import Router
from ninja.errors import HttpError

from blog.models import Post
from config.auth import JWTAuth, create_access_token, create_refresh_token, decode_token
from .models import AuthorProfile
from .schemas import LoginIn, ProfileIn, RefreshIn, RegisterIn, TokenOut, UserOut, UserPublicOut

router = Router(tags=["Auth"])
jwt_auth = JWTAuth()
User = get_user_model()


@router.post("/register", response=TokenOut)
def register(request, payload: RegisterIn):
    if User.objects.filter(username=payload.username).exists():
        raise HttpError(400, "Username already taken.")
    if User.objects.filter(email=payload.email).exists():
        raise HttpError(400, "Email already registered.")
    user = User.objects.create_user(
        username=payload.username,
        email=payload.email,
        password=payload.password,
        first_name=payload.first_name,
        last_name=payload.last_name,
    )
    AuthorProfile.objects.create(user=user)
    return TokenOut(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/login", response=TokenOut)
def login(request, payload: LoginIn):
    user = authenticate(username=payload.username, password=payload.password)
    if user is None:
        raise HttpError(401, "Invalid username or password.")
    return TokenOut(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/refresh", response=TokenOut)
def refresh_token(request, payload: RefreshIn):
    try:
        data = decode_token(payload.refresh_token)
    except jwt.PyJWTError:
        raise HttpError(401, "Invalid or expired refresh token.")
    if data.get("type") != "refresh":
        raise HttpError(401, "Token is not a refresh token.")
    try:
        user = User.objects.get(id=int(data["sub"]))
    except User.DoesNotExist:
        raise HttpError(401, "User not found.")
    return TokenOut(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.get("/users/{username}", response=UserPublicOut, auth=None)
def get_user_public(request, username: str):
    user = get_object_or_404(
        User.objects.select_related("author_profile"),
        username=username,
    )
    profile = getattr(user, "author_profile", None)
    post_count = Post.objects.filter(author=user, status=Post.Status.PUBLISHED).count()
    return {
        "id": user.id,
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "bio": profile.bio if profile else "",
        "post_count": post_count,
    }


@router.get("/me", response=UserOut, auth=jwt_auth)
def get_me(request):
    return request.auth


@router.put("/me/profile", response=UserOut, auth=jwt_auth)
def update_profile(request, payload: ProfileIn):
    user = request.auth
    if payload.first_name is not None:
        user.first_name = payload.first_name
    if payload.last_name is not None:
        user.last_name = payload.last_name
    user.save(update_fields=["first_name", "last_name"])
    profile, _ = AuthorProfile.objects.get_or_create(user=user)
    if payload.bio is not None:
        profile.bio = payload.bio
    if payload.avatar_url is not None:
        profile.avatar_url = payload.avatar_url
    if payload.website is not None:
        profile.website = payload.website
    profile.save()
    return User.objects.select_related("author_profile").get(pk=user.pk)