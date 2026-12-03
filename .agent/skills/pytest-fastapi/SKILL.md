---
name: pytest-fastapi
description: Comprehensive testing framework guidelines for FastAPI applications using pytest, HTTPX AsyncClient, test database isolation, fixture management, and mock strategies for Tarot Talk core business logic.
---

# Pytest & FastAPI Testing Framework Guide for Tarot Talk

## 1. Skill Overview
Skill này cung cấp các tiêu chuẩn xây dựng bộ kiểm thử tự động toàn diện (Test Suite) cho dự án **Tarot Talk** bằng cách sử dụng **pytest**, **pytest-asyncio**, và **FastAPI TestClient** / **HTTPX AsyncClient**. Hướng dẫn tập trung vào việc cô lập hoàn toàn môi trường kiểm thử (không chạm vào database production `database.db`), tự động hóa mock các dịch vụ bên ngoài (OpenAI LLM, SePay API) và xây dựng test cases chi tiết cho các nghiệp vụ sống còn: xác thực JWT, trừ token năng lượng và webhook thanh toán.

## 2. When to Use This Skill
- Khi thiết lập cấu trúc thư mục `tests/` và tệp cấu hình `conftest.py` cho dự án.
- Khi viết unit tests và integration tests cho các router `auth`, `chatbot`, `payment`, `admin`.
- Khi kiểm thử quy trình trừ phí token theo độ dài câu trả lời của LLM.
- Khi kiểm thử tính bảo mật và cơ chế chống trùng lặp (Idempotency) của SePay Webhook.
- Khi kiểm tra tính hồi quy (Regression Testing) trước khi triển khai phiên bản mới.

## 3. Technical Principles

### 3.1 Cô Lập Database Tuyệt Đối (Test Database Isolation)
- **Quy tắc bất biến:** Tuyệt đối không bao giờ chạy test trên file `database.db` chính của hệ thống.
- **Giải pháp:** Sử dụng cơ sở dữ liệu SQLite trong bộ nhớ tạm thời (`:memory:`) hoặc file SQLite tạm trong thư mục `tmp/` được khởi tạo và hủy tự động sau mỗi phiên test.
- Tận dụng cơ chế `app.dependency_overrides` của FastAPI để tráo đổi kết nối database thực tế sang database test.

### 3.2 Mocking Dịch Vụ Bên Ngoài (External Service Mocking)
- Tuyệt đối không gọi API thật của OpenAI / Gemini trong quá trình chạy test (gây tốn chi phí và phụ thuộc mạng).
- Tuyệt đối không gọi tài khoản ngân hàng thật khi kiểm thử nạp tiền.
- Sử dụng `unittest.mock.patch` hoặc `pytest-mock` để giả lập phản hồi của `TarotChatAgent.generate_interpretation` và `httpx.AsyncClient`.

### 3.3 Test-Driven Verification Cho Nghiệp Vụ Cốt Lõi
- Mỗi test case phải tuân thủ cấu trúc **AAA (Arrange - Act - Assert)** rõ ràng.
- Kiểm thử cả trường hợp thành công (Happy Path) và tất cả các trường hợp biên/thất bại (Edge Cases & Error Paths: thiếu field, token hết hạn, số dư 0, mã hóa đơn không hợp lệ).

## 4. Implementation Guidelines

### 4.1 Cấu Hình Fixtures Chuẩn Trong `tests/conftest.py`
Tạo môi trường test chuẩn hóa, tự động tạo bảng và ghi đè dependency:

```python
import pytest
import sqlite3
import os
from fastapi.testclient import TestClient
from app.main import app
from app.models.base_db import UserDB
from app.config import settings

# 1. Fixture tạo SQLite in-memory test database
@pytest.fixture(scope="function")
def test_db():
    # Tạo kết nối SQLite trong RAM
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Khởi tạo schema đầy đủ
    mock_user_db = UserDB()
    # Chuyển kết nối của UserDB sang database in-memory
    mock_user_db.conn = conn
    mock_user_db.cursor = cursor
    mock_user_db._create_tables()
    
    yield mock_user_db
    
    conn.close()

# 2. Fixture TestClient
@pytest.fixture(scope="function")
def client(test_db):
    # Dependency override để mọi endpoint dùng test_db thay vì database.db thật
    from app.security.security import get_current_user
    
    # Trả về TestClient
    with TestClient(app) as test_client:
        yield test_client
    
    app.dependency_overrides.clear()

# 3. Fixture tạo sẵn User và JWT token để test
@pytest.fixture(scope="function")
def auth_headers(test_db):
    from app.routers.auth import create_access_token, get_password_hash
    # Tạo user test có 50 token
    hashed_pw = get_password_hash("testpassword123")
    user_id = test_db.add("testuser", hashed_pw, "test@example.com", is_admin=0)
    test_db.change_token_balance(user_id, 40, "Bonus test tokens", "in") # 10 gốc + 40 = 50 tokens
    
    token = create_access_token({
        "id": user_id,
        "username": "testuser",
        "email": "test@example.com",
        "is_admin": False,
        "token_balance": 50.0
    })
    return {"Authorization": f"Bearer {token}"}
```

### 4.2 Test Suite Kiểm Thử Xác Thực & JWT (`tests/test_auth.py`)
```python
def test_register_and_login_flow(client):
    # 1. Đăng ký tài khoản
    reg_res = client.post("/api/v1/auth/register", data={
        "username": "tarot_fan",
        "password": "Password123!",
        "email": "fan@tarot.com"
    })
    assert reg_res.status_code == 200
    assert "Đăng ký thành công" in reg_res.json()["message"]

    # 2. Đăng ký trùng email (Edge case)
    dup_res = client.post("/api/v1/auth/register", data={
        "username": "another_user",
        "password": "Password123!",
        "email": "fan@tarot.com"
    })
    assert dup_res.status_code == 400
    assert "Email đã được sử dụng" in dup_res.json()["detail"]

    # 3. Đăng nhập đúng
    login_res = client.post("/api/v1/auth/login", data={
        "username": "tarot_fan",
        "password": "Password123!"
    })
    assert login_res.status_code == 200
    data = login_res.json()
    assert "access_token" in data
    assert data["user"]["token_balance"] == 10.0 # Tặng 10 token khởi đầu
```

### 4.3 Test Suite Trừ Token & Mock Chatbot (`tests/test_chatbot.py`)
```python
from unittest.mock import patch

def test_chat_with_tarot_deducts_tokens(client, auth_headers):
    # Mock phản hồi từ LLM để không tốn chi phí và không phụ thuộc API ngoài
    mock_llm_response = (
        "## Luận giải tổng quan\nNăng lượng tích cực.\n"
        "### Lá bài 1: The Fool\nKhởi đầu mới.\n"
        "### Lá bài 2: The Magician\nNăng lực sáng tạo.\n"
        "### Lá bài 3: The Star\nHy vọng dồi dào.\n"
        "## Sự kết hợp & Lời khuyên\nHãy tự tin bước tiếp."
    )
    
    with patch("chatbot.services.tarot_agent.TarotChatAgent.generate_interpretation", return_value=mock_llm_response):
        payload = {
            "cards": ["The Fool", "The Magician", "The Star"],
            "field": "Tình cảm",
            "context": "Tôi đang tìm kiếm một mối quan hệ mới."
        }
        response = client.post("/api/v1/chat", json=payload, headers=auth_headers)
        
        assert response.status_code == 200
        result = response.json()
        assert "answer" in result
        assert result["tokens_charged"] > 0
        assert result["user_token_balance"] < 50.0 # Đã bị trừ tiền
```

### 4.4 Test Suite Bảo Mật SePay Webhook (`tests/test_payment_webhook.py`)
```python
from app.routers.payment import encode_payment_id

def test_sepay_webhook_idempotency_and_security(client, test_db):
    # 1. Tạo đơn hàng 50k VND = 50 tokens
    user_id = test_db.add("buyer", "hash", "buyer@gmail.com", is_admin=0)
    payment_id = test_db.create_payment(user_id, 1, 50000, 50)
    obfuscated_id = encode_payment_id(payment_id)
    content = f"TAROTTALKNAPTOKEN{obfuscated_id}"

    webhook_payload = {
        "id": 999888,
        "accountNumber": "0353220302", # settings.SEPAY_ACCOUNT_NUMBER
        "amountIn": 50000.0,
        "amountOut": 0.0,
        "transactionContent": content
    }

    # Test 1: Không có header Authorization -> Phải bị chặn 401
    res_unauth = client.post("/api/v1/payment/webhook", json=webhook_payload)
    assert res_unauth.status_code == 401

    # Test 2: Gửi đúng API Key -> Nạp thành công
    valid_header = {"Authorization": "Apikey COCIOYMUIKEFQUJEOB9H0GQJ28N2JMURPBEX1LM5PA4UOXKGSDL4YV7XHIXVBRFF"}
    res_success = client.post("/api/v1/payment/webhook", json=webhook_payload, headers=valid_header)
    assert res_success.status_code == 200
    assert res_success.json()["success"] is True

    # Kiểm tra số dư người dùng đã được cộng 50 token
    user = test_db.get_by_email("buyer@gmail.com")
    assert user["token_balance"] == 60.0 # 10 gốc + 50 nạp = 60

    # Test 3: Idempotency - Gửi lại y hệt request trên -> Không được cộng tiền lần 2
    res_retry = client.post("/api/v1/payment/webhook", json=webhook_payload, headers=valid_header)
    assert res_retry.status_code == 200
    assert "đã được xử lý trước đó" in res_retry.json()["message"]
    
    # Số dư vẫn phải là 60, không bị tăng lên 110!
    user_after = test_db.get_by_email("buyer@gmail.com")
    assert user_after["token_balance"] == 60.0
```

## 5. Best Practices
- **Chạy Test Cực Nhanh:** Test database in-memory cho phép toàn bộ test suite chạy trong dưới 2 giây.
- **Clean State:** Mỗi function test nhận một instance database sạch hoàn toàn, không phụ thuộc vào thứ tự chạy test.
- **Mock LLM deterministic:** Luôn mock nội dung trả về của LLM cố định để việc đếm token `tiktoken` cho ra kết quả dự đoán trước chính xác.
- **Tách biệt Test Directories:**
  - `tests/unit/`: Test các hàm tính toán, mã hóa/giải mã XOR, TokenCounter.
  - `tests/integration/`: Test các luồng endpoint gọi qua TestClient.

## 6. Common Mistakes to Avoid
- **Hardcode Database Path:** Sử dụng trực tiếp `database.db` thật trong file test dẫn đến làm hỏng dữ liệu đang chạy của ứng dụng.
- **Quên Clear Dependency Overrides:** Làm ảnh hưởng các test case chạy sau. Luôn dùng `yield` trong fixture để đảm bảo dọn dẹp override.
- **Chỉ test Happy Path:** Không test trường hợp hacker gửi mã hóa đơn không hợp lệ, cố tình nạp thiếu tiền hoặc gửi trùng lặp webhook.

## 7. Security Considerations
- **Không commit dữ liệu nhạy cảm vào file test:** Mọi email, mật khẩu và API token trong file test chỉ là giá trị mẫu giả lập (`test@example.com`, `Password123!`).
- **Test xác thực phân quyền Admin:** Viết test case chứng minh tài khoản thường (`is_admin = 0`) khi gọi `/api/v1/admin/users` bắt buộc phải nhận về lỗi `403 Forbidden`.

## 8. Tarot Talk Specific Considerations
- **Các kịch bản bắt buộc kiểm thử:**
  1. Luồng đăng ký tặng 10 token năng lượng.
  2. Không đủ token (`balance <= 0`) gọi `/chat` bị chặn với `402 Payment Required`.
  3. Quá trình giải mã XOR Hex `encode_payment_id` và `decode_payment_id` đối chiếu 100% khớp.
  4. Chống cộng tiền trùng lặp khi SePay retry webhook.
  5. Đổi mật khẩu thành công và chặn nếu mật khẩu cũ không đúng.

## 9. Reference Documentation
- Pytest Official Documentation: https://docs.pytest.org/
- FastAPI Testing Tutorial: https://fastapi.tiangolo.com/tutorial/testing/
- HTTPX AsyncClient Documentation: https://www.python-httpx.org/async/
- Unittest Mock: https://docs.python.org/3/library/unittest.mock.html
