from ninja import NinjaAPI
from ninja.errors import HttpError

from users.api import router as auth_router
from blog.api import router as blog_router

api = NinjaAPI(title="Teak Blog API", version="1.0.0")

@api.exception_handler(HttpError)
def http_error_handler(request, exc: HttpError):
    return api.create_response(request, {"detail": str(exc.message)}, status=exc.status_code)

api.add_router("/auth", auth_router)
api.add_router("", blog_router)