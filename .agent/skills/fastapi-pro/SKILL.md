---
name: fastapi-pro
description: Professional FastAPI development guidelines covering asynchronous architecture, dependency injection, Pydantic v2 validation, exception handling, API security and performance tailored for the Tarot Talk system.
---

# FastAPI Professional Development Guide

## 1. Skill Overview
Skill này cung cấp các nguyên lý, quy chuẩn và mẫu thiết kế kiến trúc chuẩn mực khi phát triển Backend với **FastAPI** trong dự án **Tarot Talk**. Hướng dẫn tập trung vào việc duy trì kiến trúc bất đồng bộ (async-first), tận dụng hệ thống Dependency Injection, tối ưu Pydantic v2, bảo mật JWT và tổ chức mã nguồn tinh gọn, thực tiễn theo mô hình Router - Service - Repository sẵn có của dự án.

## 2. When to Use This Skill
- Khi thêm mới, mở rộng hoặc tái cấu trúc các API Endpoint trong thư mục `app/routers/`.
- Khi thiết kế Request/Response Schemas sử dụng Pydantic v2 validation.
- Khi triển khai Dependency Injection cho xác thực, phân quyền hoặc quản lý tài nguyên.
- Khi xử lý ngoại lệ tập trung (Custom Exceptions & Global Exception Handlers).
- Khi tối ưu hiệu năng bất đồng bộ (`async def` vs `def` với threadpool).

## 3. Technical Principles
1. **Async Correctness:** 
   - Sử dụng `async def` khi endpoint thực hiện các tác vụ I/O bất đồng bộ thực sự (gọi HTTP API ngoài qua `httpx.AsyncClient`, gọi OpenAI/Gemini async, WebSockets).
   - Nếu thực hiện tác vụ I/O đồng bộ chặn (Sync Blocking I/O như thư viện `sqlite3` mặc định), sử dụng `def` thường để FastAPI tự động đẩy vào worker threadpool (`anyio.to_thread.run_sync`), tránh làm nghẽn Event Loop chính.
2. **Explicit Schemas with Pydantic v2:**
   - Mọi request payload và response payload đều phải có schema Pydantic rõ ràng với đầy đủ type hints và validation rules (`Field(...)`).
   - Tách bạch rõ giữa Domain/DB Model và API DTO (Data Transfer Object).
3. **Layered Separation of Concerns:**
   - **Router (`app/routers/`):** Chỉ xử lý HTTP routing, parsing request, kiểm tra permissions qua `Depends`, trả về response DTO.
   - **Service / Agent (`chatbot/services/`, nghiệp vụ):** Chứa business logic, prompt formatting, tính toán token, điều phối LLM.
   - **Data Access / Repository (`app/models/`):** Tương tác với Database (`BaseDB`, `UserDB`), quản lý truy vấn và transactions.
4. **Fail-Fast & Standardized Error Handling:**
   - Không nuốt lỗi (swallow exceptions) bằng `except: pass`.
   - Trả về mã lỗi HTTP chuẩn (400, 401, 403, 404, 422, 500) kèm trường `detail` rõ nghĩa.

## 4. Implementation Guidelines

### 4.1 Thiết Kế Endpoint & Dependency Injection
Tận dụng `Depends` để tái sử dụng logic xác thực và nạp tài nguyên:

```python
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import List
from app.security.security import get_current_user
from app.models.base_db import UserDB

router = APIRouter(prefix="/v1/example", tags=["Example"])

# 1. Pydantic v2 Schema
class TarotReadingRequest(BaseModel):
    cards: List[str] = Field(..., min_length=1, max_length=5, description="Danh sách các lá bài được chọn")
    field: str = Field(..., max_length=50, description="Lĩnh vực hỏi")
    context: str = Field(..., max_length=1000, description="Bối cảnh người dùng cung cấp")

class TarotReadingResponse(BaseModel):
    interpretation: str
    tokens_charged: float
    remaining_balance: float

# 2. Dependency quản lý vòng đời DB
def get_db():
    db = UserDB()
    try:
        yield db
    finally:
        db.close()

# 3. Endpoint chuẩn
@router.post("/reading", response_model=TarotReadingResponse, status_code=status.HTTP_200_OK)
async def create_tarot_reading(
    payload: TarotReadingRequest,
    current_user: dict = Depends(get_current_user),
    db: UserDB = Depends(get_db)
):
    # Kiểm tra điều kiện tiên quyết
    if current_user.get("token_balance", 0) <= 0:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Năng lượng (token) không đủ để thực hiện trải bài."
        )
    # Xử lý logic...
```

### 4.2 Xử Lý Ngoại Lệ Toàn Cục (Global Exception Handler)
Khai báo custom exception và đăng ký vào FastAPI app:

```python
class InsufficientTokenError(Exception):
    def __init__(self, required: float, available: float):
        self.required = required
        self.available = available

# Đăng ký trong app/main.py
@app.exception_handler(InsufficientTokenError)
async def token_exception_handler(request: Request, exc: InsufficientTokenError):
    return JSONResponse(
        status_code=status.HTTP_402_PAYMENT_REQUIRED,
        content={
            "error_code": "TOKEN_INSUFFICIENT",
            "detail": f"Yêu cầu {exc.required} tokens, hiện chỉ còn {exc.available} tokens.",
            "current_balance": exc.available
        }
    )
```

## 5. Best Practices
- **Pydantic v2 Settings:** Sử dụng `pydantic-settings` với `SettingsConfigDict` thay vì class Config cũ của Pydantic v1.
- **Async HTTP Clients:** Luôn tái sử dụng `httpx.AsyncClient` hoặc dùng context manager `async with httpx.AsyncClient() as client:`, không dùng thư viện đồng bộ `requests` bên trong async endpoint.
- **Phân Trang Chuẩn (Pagination):** Với các endpoint trả về danh sách lịch sử (`/history`, `/admin/chat-logs`, `/admin/token-history`), luôn hỗ trợ query parameters `limit: int = 20, offset: int = 0`.
- **CORS Config:** Cấu hình rõ ràng các origin trong `.env`, không hardcode `*` trên môi trường production.

## 6. Common Mistakes to Avoid
- **Chặn Event Loop:** Sử dụng `time.sleep()`, `requests.get()` hoặc tác vụ tính toán CPU-heavy bên trong hàm `async def`.
- **Nuốt lỗi JWT:** Bắt `except Exception:` chung chung khi giải mã JWT dẫn đến che giấu các lỗi cấu hình hệ thống (như thiếu SECRET_KEY).
- **Rò rỉ kết nối DB:** Khởi tạo `UserDB()` nhưng quên gọi `db.close()` trong các khối `try...finally`.
- **Trộn lẫn Logic:** Viết trực tiếp câu lệnh SQL `cursor.execute(...)` ngay trong hàm router thay vì qua lớp `UserDB`.

## 7. Security Considerations
- **JWT Protection:** Luôn đặt thời gian hết hạn (`exp`) hợp lý cho token (ví dụ: 24 giờ). Sử dụng thuật toán ký an toàn (HS256 với secret key tối thiểu 256 bits).
- **Bcrypt Hashing:** Sử dụng salt ngẫu nhiên chuẩn qua `bcrypt.gensalt()`. Không bao giờ lưu mật khẩu dạng plain text.
- **Header Sanitization:** Sử dụng `Header(...)` và sanitize các input đầu vào để chống Header Injection và SSRF.

## 8. Testing Guidelines
- Tách biệt môi trường test qua biến môi trường hoặc test fixtures.
- Sử dụng `fastapi.testclient.TestClient` cho unit testing đồng bộ và `httpx.AsyncClient(app=app, base_url="http://test")` cho async endpoint testing.
- Override dependencies xác thực (`app.dependency_overrides[get_current_user] = mock_user`) để cô lập test case.

## 9. Tarot Talk Specific Considerations
- **Kiến trúc Router hiện tại:** Giữ nguyên cấu trúc phân chia router:
  - `auth.py`: Đăng ký, đăng nhập, Google OAuth 2.0, profile.
  - `chatbot.py`: `/chat`, `/history`, `/deck`, `/config`.
  - `payment.py`: `/packages`, `/create`, `/status/{id}`, `/report`.
  - `admin.py`: `/users`, `/packages`, `/token-history`, `/settings`.
- **Tương thích BaseDB:** Các router hiện tại khởi tạo `db = UserDB()`. Khi refactor, ưu tiên bọc `UserDB` qua FastAPI `Depends(get_db)` để quản lý vòng đời đóng/mở kết nối an toàn.
- **Token Billing Atomic:** Khi trừ token tại `/chat`, phải đảm bảo số dư được kiểm tra trước khi gọi LLM và việc trừ token được ghi log đồng bộ vào cả `users` và `token_history`.

## 10. Reference Documentation
- FastAPI Official Docs: https://fastapi.tiangolo.com/
- Pydantic v2 Documentation: https://docs.pydantic.dev/latest/
- Python-JOSE: https://github.com/mpdavis/python-jose
- Starlette Architecture: https://www.starlette.io/
