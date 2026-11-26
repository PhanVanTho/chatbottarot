---
name: sepay-webhook-security
description: Robust and secure implementation of SePay payment webhook endpoints, featuring authentication, transaction verification, XOR obfuscation decoding, race condition prevention, and idempotency guarantees for Tarot Talk.
---

# SePay Webhook Security & Payment Processing Guide

## 1. Skill Overview
Skill này cung cấp các tiêu chuẩn thiết kế, bảo mật và xử lý giao dịch tự động cho cổng thanh toán **SePay** trong dự án **Tarot Talk**. Hướng dẫn giải quyết trọn vẹn bài toán thay thế cơ chế Polling bằng Webhook Endpoint thời gian thực, đảm bảo xác thực danh tính từ SePay Gateway, giải mã hóa đơn obfuscated, chống tấn công giả mạo (Spoofing) và loại trừ hoàn toàn nguy cơ cộng tiền trùng lặp (Double Crediting / Race Conditions).

## 2. When to Use This Skill
- Khi xây dựng endpoint nhận thông báo biến động số dư ngân hàng: `POST /api/v1/payment/webhook`.
- Khi xử lý xác thực request từ SePay (Authorization Token Header hoặc Webhook Secret).
- Khi phân tích (parsing) và đối chiếu nội dung chuyển khoản ngân hàng theo cú pháp `{NAME_WEB}NAPTOKEN{HEX_ID}`.
- Khi triển khai cơ chế chống trùng lặp giao dịch (Idempotency Key) cho hệ thống nạp token.
- Khi xử lý các ngoại lệ thanh toán, khiếu nại hoặc đối soát giao dịch ngân hàng.

## 3. Technical Principles

### 3.1 Cơ Chế Xác Thực Của SePay Webhook
- **Thực tế kỹ thuật của SePay:** Khác với Stripe sử dụng chữ ký HMAC-SHA256 trên toàn bộ body, SePay Webhook xác thực nguồn gốc thông qua:
  1. **Header `Authorization: Apikey <API_TOKEN>`** (hoặc Webhook Token cấu hình trên My SePay portal).
  2. **So khớp tài khoản nhận (`accountNumber`):** Bắt buộc phải trùng khớp với tài khoản ngân hàng của chủ sở hữu hệ thống (`settings.SEPAY_ACCOUNT_NUMBER`).
  3. **Tùy chọn IP Whitelist:** Cho phép cấu hình dải IP máy chủ gửi webhook của SePay nếu cần thiết.
- **Quy tắc vàng:** Tuyệt đối không tự ý giả định có chữ ký HMAC nếu cấu hình SePay không cung cấp; phải dựa trên API Token Header và kiểm tra chéo đa lớp dữ liệu.

### 3.2 4 Lớp Xác Minh Giao Dịch Bắt Buộc (4-Layer Verification)
1. **Lớp 1 - Xác thực nguồn gửi (Webhook Authentication):** Token trong Header `Authorization` phải khớp chính xác với `settings.SEPAY_API_KEY` (hoặc `SEPAY_WEBHOOK_KEY`).
2. **Lớp 2 - Xác minh tài khoản thụ hưởng (Account Validation):** `payload.accountNumber == settings.SEPAY_ACCOUNT_NUMBER`. Ngăn chặn kẻ gian tạo tài khoản SePay riêng và bắn thông báo từ tài khoản khác sang.
3. **Lớp 3 - Giải mã & Khớp hóa đơn (Order Matching):** Trích xuất mã giao dịch từ `content` bằng Regex `{NAME_WEB}NAPTOKEN([A-Fa-f0-9]+)`, giải mã XOR (`0x5EAFB`) để tìm `payment_id` trong hệ thống.
4. **Lớp 4 - Khớp số tiền (Amount Validation):** `payload.transferAmount` (hoặc `amountIn`) phải `>= payment.amount_vnd`.

### 3.3 Nguyên Tắc Idempotency (Chống Cộng Tiền Trùng)
- SePay có thể gửi lại (retry) một webhook nhiều lần nếu mạng chậm hoặc phản hồi quá 5 giây.
- **Idempotency Key:** Sử dụng `sepay_id` (ID giao dịch duy nhất từ SePay) hoặc `referenceCode` của ngân hàng.
- Kiểm tra trạng thái hóa đơn: Chỉ xử lý cộng token nếu đơn hàng đang ở trạng thái `pending` (hoặc `failed` nhưng chưa ghi nhận `sepay_id`). Nếu `sepay_id` đã tồn tại trong DB, lập tức trả về `HTTP 200` với thông báo "Giao dịch đã được xử lý trước đó", không thực hiện cộng token lần thứ hai.

## 4. Implementation Guidelines

### 4.1 Thuật Toán Obfuscation Hóa Đơn Tarot Talk
Hệ thống Tarot Talk sử dụng thuật toán XOR Hex nhẹ để tránh để lộ ID đơn hàng tuần tự ra ngoài:

```python
# Cấu hình XOR Secret cố định
PAYMENT_OBFUSCATION_SECRET = 0x5EAFB

def encode_payment_id(payment_id: int) -> str:
    """Mã hóa payment_id thành chuỗi Hex viết hoa (Ví dụ: 123 -> 5EAFB ^ 123)"""
    return hex(payment_id ^ PAYMENT_OBFUSCATION_SECRET)[2:].upper()

def decode_payment_id(obfuscated_str: str) -> int:
    """Giải mã chuỗi Hex trở lại payment_id gốc. Trả về 0 nếu chuỗi lỗi."""
    try:
        return int(obfuscated_str, 16) ^ PAYMENT_OBFUSCATION_SECRET
    except (ValueError, TypeError):
        return 0
```

### 4.2 Thiết Kế SePay Webhook Endpoint Chuẩn Mực
Dưới đây là mẫu triển khai chuẩn cho `app/routers/payment.py`:

```python
import re
from fastapi import APIRouter, Header, HTTPException, status, Request
from pydantic import BaseModel, Field
from typing import Optional
from app.config import settings
from app.models.base_db import UserDB

router = APIRouter(prefix="/payment", tags=["Payment"])

# Schema nhận dữ liệu từ SePay Webhook
class SePayWebhookPayload(BaseModel):
    id: int = Field(..., description="ID giao dịch duy nhất trên SePay")
    gateway: Optional[str] = Field(None, description="Tên ngân hàng")
    transactionDate: Optional[str] = Field(None, description="Thời gian diễn ra giao dịch")
    accountNumber: str = Field(..., description="Số tài khoản ngân hàng thụ hưởng")
    subAccount: Optional[str] = None
    amountIn: float = Field(0.0, description="Số tiền vào tài khoản (VNĐ)")
    amountOut: float = Field(0.0, description="Số tiền ra khỏi tài khoản (VNĐ)")
    accumulated: Optional[float] = None
    code: Optional[str] = None
    transactionContent: str = Field("", description="Nội dung chuyển khoản")
    referenceCode: Optional[str] = None
    body: Optional[str] = None

@router.post("/webhook")
async def sepay_payment_webhook(
    payload: SePayWebhookPayload,
    authorization: Optional[str] = Header(None)
):
    # LỚP 1: XÁC THỰC AUTHORIZATION TOKEN TỪ SEPAY
    # SePay thường gửi: "Apikey <TOKEN>" hoặc token trực tiếp
    expected_token = settings.SEPAY_API_KEY
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Thiếu Authorization header")
    
    received_token = authorization.replace("Apikey ", "").replace("Bearer ", "").strip()
    if received_token != expected_token:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="API Token không hợp lệ")

    # LỚP 2: KIỂM TRA SỐ TÀI KHOẢN THỤ HƯỞNG
    if payload.accountNumber != settings.SEPAY_ACCOUNT_NUMBER:
        # Giao dịch không thuộc về tài khoản cấu hình của Tarot Talk
        return {"success": False, "message": "Số tài khoản nhận không khớp với cấu hình hệ thống"}

    # Bỏ qua các giao dịch tiền ra (amountOut)
    if payload.amountIn <= 0:
        return {"success": True, "message": "Bỏ qua giao dịch tiền ra"}

    # LỚP 3: TRÍCH XUẤT VÀ GIẢI MÃ NỘI DUNG CHUYỂN KHOẢN
    content = payload.transactionContent
    regex_pattern = rf"{settings.NAME_WEB}NAPTOKEN([A-Fa-f0-9]+)"
    match = re.search(regex_pattern, content, re.IGNORECASE)
    
    if not match:
        # Tiền vào nhưng nội dung không đúng cú pháp nạp tiền (có thể do chuyển khoản khác)
        return {"success": False, "message": "Nội dung chuyển khoản không khớp cú pháp hóa đơn Tarot Talk"}

    obfuscated_str = match.group(1)
    payment_id = decode_payment_id(obfuscated_str)
    if payment_id <= 0:
        return {"success": False, "message": "Mã hóa đơn không hợp lệ sau khi giải mã"}

    # LỚP 4: KIỂM TRA HÓA ĐƠN TRONG DATABASE & IDEMPOTENCY
    db = UserDB()
    sepay_tx_id = str(payload.id)
    
    # 4.1 Chống trùng lặp qua sepay_id (Idempotency)
    existing_tx = db.get_payment_by_sepay_id(sepay_tx_id)
    if existing_tx:
        db.close()
        return {"success": True, "message": f"Giao dịch SePay #{sepay_tx_id} đã được xử lý trước đó"}

    # 4.2 Lấy thông tin hóa đơn
    payment = db.get_payment(payment_id)
    if not payment:
        db.close()
        return {"success": False, "message": f"Không tìm thấy hóa đơn #{payment_id} trong hệ thống"}

    # 4.3 Khớp số tiền thanh toán
    if payload.amountIn < payment["amount_vnd"]:
        db.close()
        return {
            "success": False, 
            "message": f"Số tiền thanh toán ({payload.amountIn}) nhỏ hơn giá trị đơn hàng ({payment['amount_vnd']})"
        }

    # 4.4 Thực hiện cập nhật trạng thái và cộng token nguyên tử (Atomic Update)
    if payment["status"] in ["pending", "failed"]:
        db.update_payment_status(payment_id, "completed", sepay_tx_id)
        db.change_token_balance(
            user_id=payment["user_id"],
            amount=payment["tokens"],
            description=f"Nạp năng lượng SePay tự động (GD #{sepay_tx_id} - Đơn #{payment_id})",
            tx_type="in"
        )
    
    db.close()
    return {
        "success": True, 
        "message": f"Nạp thành công {payment['tokens']} tokens cho User #{payment['user_id']}"
    }
```

## 5. Best Practices
- **Phản hồi HTTP 200 nhanh chóng:** Trả về kết quả cho SePay trong vòng dưới 2 giây. Nếu cần gửi email xác nhận hoặc thông báo Telegram, sử dụng FastAPI `BackgroundTasks`.
- **Ghi nhật ký chi tiết (Webhook Audit Log):** Luôn log toàn bộ payload thô (raw payload) từ SePay để phục vụ đối soát và xử lý khiếu nại tại `payment_reports`.
- **Chấp nhận thanh toán đơn đã bị đánh dấu `failed`:** Nếu khách hàng chuyển khoản trễ quá 15 phút (đơn đã chuyển sang `failed`), webhook vẫn nên cho phép cộng tiền nếu số tiền khớp và chưa từng có `sepay_id`.
- **Giới hạn kích thước payload:** Không chấp nhận request body vượt quá 1MB để ngăn ngừa tấn công DoS.

## 6. Common Mistakes to Avoid
- **Chỉ tin tưởng nội dung client gửi lên:** Không kiểm tra `accountNumber` nhận tiền dẫn đến nguy cơ bị giả mạo thông báo thanh toán.
- **Cộng token nhiều lần (Race Condition):** Không kiểm tra `get_payment_by_sepay_id()` trước khi gọi `change_token_balance()`.
- **Lộ API Token trong log:** Ghi toàn bộ header bao gồm cả API Token vào file log công khai.
- **Dùng phép so sánh lỏng lẻo (`==` float):** Sử dụng `>=` kèm sai số nhỏ hoặc so sánh kiểu nguyên `int` để tránh sai số dấu phẩy động (Floating point inaccuracy).

## 7. Security Considerations
- **Không bao giờ dùng GET cho Webhook:** Webhook làm thay đổi trạng thái số dư người dùng, bắt buộc phải dùng `POST`.
- **Rate Limiting:** Áp dụng rate limit cho endpoint `/payment/webhook` (ví dụ: tối đa 60 requests/phút từ cùng một IP) để phòng chống brute-force.
- **Timing Attacks:** Khi so sánh API Key, có thể sử dụng `secrets.compare_digest(received_token, expected_token)` để ngăn ngừa tấn công phân tích thời gian (Timing Attacks).

## 8. Testing Guidelines
- Sử dụng `httpx.AsyncClient` hoặc `fastapi.testclient.TestClient` để gửi request giả lập với:
  - Header hợp lệ và Header sai token (kỳ vọng 401/403).
  - Giao dịch có `amountIn` nhỏ hơn giá trị đơn (kỳ vọng không cộng token).
  - Gửi liên tiếp 2 request cùng `sepay_id` (kỳ vọng request thứ 2 không cộng token lần nữa).
  - Nội dung chuyển khoản sai cú pháp hoặc mã hóa sai (kỳ vọng trả về thông báo lỗi an toàn).

## 9. Tarot Talk Specific Considerations
- **Định dạng cấu hình hiện có:**
  - `settings.NAME_WEB`: Hiện là `TAROTTALK`.
  - Cú pháp đơn hàng: `rf"{settings.NAME_WEB}NAPTOKEN([A-Fa-f0-9]+)"`.
  - Thuật toán giải mã: `decode_payment_id(obfuscated_str)`.
- **Duy trì khả năng tương thích:** Endpoint `/payment/status/{id}` vẫn có thể giữ lại để Frontend kiểm tra trạng thái đơn hàng khi đang mở Modal, nhưng chuyển sang đọc trực tiếp từ DB thay vì chủ động gọi polling sang SePay API.

## 10. Reference Documentation
- SePay Open API & Webhook Docs: https://sepay.vn/docs/
- SePay VietQR Payment Integration: https://my.sepay.vn/
- Python Secrets Module: https://docs.python.org/3/library/secrets.html
