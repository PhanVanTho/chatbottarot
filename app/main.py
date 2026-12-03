from fastapi import FastAPI
from app.routers import auth, file_upload, payment, chatbot, admin, policies, public
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from fastapi.staticfiles import StaticFiles


class CachedTarotStaticFiles(StaticFiles):
    """StaticFiles với Cache-Control tối ưu cho ảnh Tarot & backgrounds (.webp)."""

    async def get_response(self, path: str, scope):
        response = await super().get_response(path, scope)
        if response.status_code == 200:
            normalized = path.replace("\\", "/").lower()
            if normalized.startswith("backgrounds/") and normalized.endswith(".webp"):
                response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            elif normalized.endswith((".png", ".jpg", ".jpeg", ".webp")):
                response.headers.setdefault("Cache-Control", "public, max-age=604800")
        return response


# Prefix API theo version
api_prefix = f"/api/{settings.VERSION_APP}"
is_production = settings.ENVIRONMENT == "production"

# Tạo instance của FastAPI (ẩn Swagger/OpenAPI trên môi trường production)
app = FastAPI(
    title=settings.TITLE_APP,
    version=settings.APP_VERSION,
    docs_url=None if is_production else f"{api_prefix}/docs",
    redoc_url=None if is_production else f"{api_prefix}/redoc",
    openapi_url=None if is_production else f"{api_prefix}/openapi.json",
)

# Cấu hình CORS an toàn (không bật allow_credentials=True khi ALLOW_ORIGINS là wildcard '*')
cors_origins = settings.ALLOW_ORIGINS if isinstance(settings.ALLOW_ORIGINS, list) else [str(settings.ALLOW_ORIGINS)]
cors_allow_credentials = cors_origins != ["*"] and "*" not in cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=cors_allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Tarot Deck static files
app.mount("/tarot", CachedTarotStaticFiles(directory="Tarot_Deck"), name="tarot")

# Include các router vào ứng dụng chính
app.include_router(auth.router, prefix=api_prefix)
app.include_router(file_upload.router, prefix=api_prefix)
app.include_router(payment.router, prefix=api_prefix)
app.include_router(chatbot.router, prefix=api_prefix)
app.include_router(admin.router, prefix=api_prefix)
app.include_router(policies.router, prefix=api_prefix)
app.include_router(public.router, prefix=api_prefix)

# Chỉ include router ở cấp root trong non-production để tương thích dev/legacy proxy
if not is_production:
    app.include_router(admin.router)
    app.include_router(policies.router)
    app.include_router(payment.router)

@app.on_event("startup")
def on_startup():
    """Tự động khởi tạo và đồng bộ hóa các bảng cơ sở dữ liệu khi khởi động server"""
    from app.models.base_db import UserDB
    db = UserDB()
    db._create_tables()
    db.close()


@app.get(f"{api_prefix}/")
def read_root():
    return {"message": f"Welcome to {settings.TITLE_APP}"}
