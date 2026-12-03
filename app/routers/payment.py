import hmac
import httpx
import json
import re
from datetime import datetime, timedelta
from typing import Optional, Union
from fastapi import APIRouter, HTTPException, Depends, Form, Header, status
from pydantic import BaseModel, Field
from app.config import settings
from app.models.base_db import UserDB
from app.security.security import get_current_user

router = APIRouter(prefix="/payment", tags=["payment"])

# Schema nhận dữ liệu biến động số dư từ SePay Webhook (tương thích cả v1 và v2)
class SepayWebhookPayload(BaseModel):
    id: Union[int, str] = Field(..., description="ID giao dịch duy nhất trên SePay")
    gateway: Optional[str] = Field(None, description="Tên ngân hàng")
    transactionDate: Optional[str] = Field(None, description="Thời gian diễn ra giao dịch")
    accountNumber: Optional[str] = Field(None, description="Số tài khoản ngân hàng thụ hưởng")
    code: Optional[str] = Field(None, description="Mã giao dịch ngân hàng")
    content: Optional[str] = Field(None, description="Nội dung chuyển khoản (v2)")
    transferType: Optional[str] = Field("in", description="Loại giao dịch: in / out")
    transferAmount: Optional[float] = Field(None, description="Số tiền giao dịch (v2)")
    accumulated: Optional[float] = None
    subAccount: Optional[str] = None
    referenceCode: Optional[str] = None
    description: Optional[str] = None
    # Trường dự phòng tương thích SePay v1
    amountIn: Optional[float] = Field(None, description="Số tiền vào (v1)")
    amountOut: Optional[float] = Field(None, description="Số tiền ra (v1)")
    transactionContent: Optional[str] = Field(None, description="Nội dung chuyển khoản (v1)")
    body: Optional[str] = None


SePayWebhookPayload = SepayWebhookPayload

# Format: <nameweb>NAPTOKEN<obfuscated_id> (No underscores)
# Example: TAROTTALKNAPTOKEN5EAF4
XOR_KEY = 0x5EAFB

def encode_payment_id(payment_id: int) -> str:
    """Mã hóa payment_id thành chuỗi Hex viết hoa (Ví dụ: 15 -> 0x5EAFB ^ 15 = 5EAF4)"""
    return hex(payment_id ^ XOR_KEY)[2:].upper()

def decode_payment_id(obfuscated_str: str) -> int:
    """Giải mã chuỗi Hex trở lại payment_id gốc."""
    try:
        return int(obfuscated_str, 16) ^ XOR_KEY
    except (ValueError, TypeError):
        return 0

def decode_order_from_content(content: str) -> Optional[int]:
    """
    Bộ bóc tách & giải mã nội dung chuyển khoản ngân hàng (Regex & XOR Decoder)
    Hỗ trợ mọi biến thể cú pháp của SePay và các ngân hàng:
    1. Khớp mẫu chuẩn viết liền: TAROTTALKNAPTOKEN<HEX> (ví dụ: TAROTTALKNAPTOKEN5EAF4)
    2. Khớp NAPTOKEN<HEX>
    3. Khớp mẫu có khoảng trắng: TAROT.*?([A-F0-9]{4,8})
    4. Khớp trực tiếp mã đơn thuần số: TT15 hoặc ORD15
    """
    if not content:
        return None
    content_upper = content.upper().strip()

    # 1. Khớp mẫu chuẩn viết liền: TAROTTALKNAPTOKEN<HEX> (không phân biệt hoa thường)
    web_prefix = (settings.NAME_WEB or "TAROTTALK").upper().strip()
    match_hex = re.search(rf"{re.escape(web_prefix)}NAPTOKEN([0-9A-Fa-f]+)", content_upper, re.IGNORECASE)
    if match_hex:
        try:
            order_id = int(match_hex.group(1), 16) ^ XOR_KEY
            if order_id > 0:
                return order_id
        except ValueError:
            pass

    # 2. Khớp NAPTOKEN<HEX> (dự phòng trường hợp tên web bị ngân hàng cắt ngắn)
    match_nap = re.search(r'NAPTOKEN([A-F0-9]{4,8})', content_upper)
    if match_nap:
        try:
            order_id = int(match_nap.group(1), 16) ^ XOR_KEY
            if order_id > 0:
                return order_id
        except ValueError:
            pass

    # 3. Khớp mẫu có khoảng trắng: TAROT.*?([A-F0-9]{4,8})
    match_space = re.search(r'TAROT.*?([A-F0-9]{4,8})', content_upper)
    if match_space:
        try:
            order_id = int(match_space.group(1), 16) ^ XOR_KEY
            if order_id > 0:
                return order_id
        except ValueError:
            pass

    # 4. Khớp trực tiếp mã đơn dạng TT<ID> hoặc ORD<ID>
    match_num = re.search(r'\b(?:TT|ORD)(\d+)\b', content_upper)
    if match_num:
        try:
            order_id = int(match_num.group(1))
            if order_id > 0:
                return order_id
        except ValueError:
            pass

    return None

# Strict format: <nameweb>NAPTOKEN<id> (No spaces or underscores)
PAYMENT_REGEX = rf"{settings.NAME_WEB}NAPTOKEN([A-Fa-f0-9]+)"

@router.get("/packages")
def get_packages():
    db = UserDB()
    packages = db.get_packages()
    # Nếu chưa có package nào, thêm mặc định
    if not packages:
        db.add_package("Gói khởi đầu", 50, 50000)
        db.add_package("Gói chuyên nghiệp", 150, 100000)
        db.add_package("Gói doanh nghiệp", 500, 300000)
        packages = db.get_packages()
    db.close()
    return {"packages": packages}

@router.post("/create")
def create_payment(package_id: int = Form(...), user=Depends(get_current_user)):
    db = UserDB()
    sepay_cfg = db.get_sepay_settings()
    if not sepay_cfg.get("enabled", True):
        db.close()
        raise HTTPException(status_code=403, detail="Cổng nạp tiền tự động tạm thời bảo trì")

    # Lấy thông tin gói
    packages = db.get_packages()
    package = next((p for p in packages if p["id"] == package_id), None)
    if not package:
        db.close()
        raise HTTPException(status_code=404, detail="Gói không tồn tại")

    # Tạo đơn hàng
    payment_id = db.create_payment(
        user_id=user["id"],
        package_id=package["id"],
        amount_vnd=package["amount_vnd"],
        tokens=package["tokens"]
    )
    db.close()

    # Nội dung chuyển khoản theo cấu hình (mã hoá nhẹ id, không dùng underscore)
    obfuscated_id = encode_payment_id(payment_id)
    payment_note = f"{settings.NAME_WEB}NAPTOKEN{obfuscated_id}"
    
    bank_account = sepay_cfg.get("account_number") or settings.SEPAY_ACCOUNT_NUMBER or "0327152710"
    bank_brand = sepay_cfg.get("bank_brand") or settings.SEPAY_BANK_BRAND or "MBBank"
    account_holder = sepay_cfg.get("account_holder", "PHAN VAN THO")
    
    # VietQR URL
    qr_url = f"https://qr.sepay.vn/img?acc={bank_account}&bank={bank_brand}&amount={package['amount_vnd']}&des={payment_note}"

    return {
        "payment_id": payment_id,
        "amount_vnd": package["amount_vnd"],
        "tokens": package["tokens"],
        "note": payment_note,
        "qr_url": qr_url,
        "bank_account": bank_account,
        "bank_brand": bank_brand,
        "account_holder": account_holder
    }

@router.get("/status/{payment_id}")
def check_payment_status(payment_id: int, user=Depends(get_current_user)):
    db = UserDB()
    payment = db.get_payment(payment_id)

    if not payment:
        db.close()
        raise HTTPException(status_code=404, detail="Hóa đơn không tìm thấy")

    if payment["user_id"] != user["id"]:
        db.close()
        raise HTTPException(status_code=403, detail="Không có quyền truy cập hóa đơn này")

    # Nếu Webhook đã xử lý xong (completed), trả kết quả trực tiếp từ DB — không spam SePay API
    if payment["status"] == "completed":
        latest_user = db.get_user_by_id(user["id"])
        token_balance = float(latest_user["token_balance"]) if latest_user else float(user.get("token_balance", 0.0))
        db.close()
        return {
            "status": "completed",
            "tokens": payment["tokens"],
            "amount_vnd": payment["amount_vnd"],
            "token_balance": token_balance,
        }

    # Hybrid Fallback: Chỉ gọi SePay API đối soát dự phòng khi đơn đang pending (hoặc kiểm tra lại đơn failed)
    if payment["status"] in ["pending", "failed"]:
        sync_sepay(db, target_payment_id=payment_id)
        payment = db.get_payment(payment_id)

    # Sau khi sync mà vẫn pending, kiểm tra xem có quá hạn (15p) chưa
    if payment["status"] == "pending":
        created_at = datetime.strptime(payment["created_at"], "%Y-%m-%d %H:%M:%S")
        if datetime.utcnow() - created_at > timedelta(minutes=15):
            db.update_payment_status(payment_id, "failed")
            payment["status"] = "failed"
            print(f"[EXPIRED] Don hang #{payment_id} da het han (UTC: {created_at}, Current: {datetime.utcnow()})")

    latest_user = db.get_user_by_id(user["id"])
    token_balance = float(latest_user["token_balance"]) if latest_user else float(user.get("token_balance", 0.0))
    db.close()
    return {
        "status": payment["status"],
        "tokens": payment["tokens"],
        "amount_vnd": payment["amount_vnd"],
        "token_balance": token_balance,
    }

def sync_sepay(db: UserDB, target_payment_id: Optional[int] = None):
    """
    Active Polling Fallback (v2.6.1):
    Chủ động quét SePay User API để kiểm tra các giao dịch ngân hàng mới nhất.
    Đặc biệt hữu dụng trên môi trường Localhost (khi SePay không thể bắn Webhook qua mạng ngoài).
    Bảo đảm Idempotency: Không bao giờ nạp trùng, dùng chung db.process_sepay_webhook_credit().
    """
    sepay_cfg = db.get_sepay_settings()
    api_key = (sepay_cfg.get("api_key") or settings.SEPAY_API_KEY or "").strip()
    if not api_key:
        return

    acc_num = (sepay_cfg.get("account_number") or settings.SEPAY_ACCOUNT_NUMBER or "").strip()
    url = "https://my.sepay.vn/userapi/transactions/list"
    
    # SePay API hỗ trợ Header Authorization: Bearer <token> (hoặc Apikey <token>)
    headers = {"Authorization": f"Bearer {api_key}"}
    params = {"limit": 20}
    if acc_num:
        params["account_number"] = acc_num

    try:
        with httpx.Client(timeout=10.0) as client:
            resp = client.get(url, headers=headers, params=params)
            if resp.status_code == 401:
                # Fallback sang Apikey nếu Bearer bị từ chối
                headers = {"Authorization": f"Apikey {api_key}"}
                resp = client.get(url, headers=headers, params=params)

            if resp.status_code != 200:
                print(f"[ERROR] SePay Polling Sync Error ({resp.status_code}): {resp.text[:200]}")
                return
            
            data = resp.json()
            transactions = data.get("transactions", [])
            print(f"[INFO] SePay Polling Sync: Tim thay {len(transactions)} giao dich ngan hang")

            for tx in transactions:
                sepay_id = str(tx.get("id", "")).strip()
                if not sepay_id:
                    continue

                content = (tx.get("transaction_content") or tx.get("content") or "").strip()
                amount_in = float(tx.get("amount_in") or tx.get("transferAmount") or 0.0)

                # Bỏ qua nếu là giao dịch tiền ra
                if amount_in <= 0:
                    continue

                # 1. Kiểm tra Idempotency qua sepay_id trước
                if db.get_payment_by_sepay_id(sepay_id):
                    continue

                # 2. Bóc tách và giải mã order_id từ nội dung chuyển khoản
                matched_payment_id = decode_order_from_content(content)
                if not matched_payment_id or matched_payment_id <= 0:
                    continue

                # 3. Lấy thông tin đơn hàng trong hệ thống
                tx_payment = db.get_payment(matched_payment_id)
                if not tx_payment or tx_payment["status"] not in ["pending", "failed"]:
                    continue

                # 4. Kiểm tra số tiền chuyển khoản tối thiểu
                if amount_in < float(tx_payment["amount_vnd"]):
                    print(f"[WARN] SePay Polling: Don #{matched_payment_id} so tien khong du ({amount_in:,.0f}d < {tx_payment['amount_vnd']:,.0f}d)")
                    continue

                # 5. Thực hiện cộng token nguyên tử và ghi log kiểm toán
                res = db.process_sepay_webhook_credit(
                    payment_id=matched_payment_id,
                    sepay_id=sepay_id,
                    amount_in=amount_in,
                    gateway=tx.get("bank_brand_name") or tx.get("gateway") or "MBBank",
                    raw_payload=json.dumps(tx, ensure_ascii=False),
                    reference_code=tx.get("reference_number") or tx.get("referenceCode"),
                    content=content
                )
                msg = res.get('message', 'Thanh cong')
                safe_msg = msg.encode('ascii', errors='replace').decode('ascii')
                print(f"[SUCCESS] [POLLING SUCCESS] Da nap thanh cong Order #{matched_payment_id}: {safe_msg}")

    except Exception as e:
        print(f"[ERROR] SePay Polling Sync Exception: {e}")

@router.post("/webhook")
@router.post("/webhook/")
def sepay_payment_webhook(
    payload: SepayWebhookPayload,
    authorization: Optional[str] = Header(None)
):
    """
    SePay Webhook Engine (4-Layer Security & Atomic Idempotency)
    1. Header Authorization (`Apikey <KEY>` / `Bearer <KEY>`, hmac.compare_digest -> HTTP 401)
    2. Validate incoming transferType == 'in' & amount > 0
    3. Decode XOR 0x5EAFB order ID & match beneficiary accountNumber + order amount
    4. Idempotency (payments.status == 'completed' or completed sepay_id) + Atomic DB credit
    """
    db = UserDB()
    sepay_tx_id = str(payload.id).strip()
    raw_content = (
        payload.content
        or payload.code
        or payload.transactionContent
        or payload.description
        or ""
    ).strip()
    effective_amount = float(
        payload.transferAmount if payload.transferAmount is not None else (payload.amountIn or 0.0)
    )

    try:
        raw_payload_str = json.dumps(payload.model_dump(), ensure_ascii=False)
    except Exception:
        raw_payload_str = str(payload)

    try:
        # Lop 1: Xac thuc Header Authorization (hmac.compare_digest -> HTTP 401)
        sepay_cfg = db.get_sepay_settings()
        expected_api_key = (
            sepay_cfg.get("webhook_api_key")
            or settings.SEPAY_WEBHOOK_API_KEY
            or sepay_cfg.get("api_key")
            or settings.SEPAY_API_KEY
            or ""
        ).strip()

        received_token = ""
        if authorization:
            stripped_auth = authorization.strip()
            lower_auth = stripped_auth.lower()
            if lower_auth.startswith("apikey "):
                received_token = stripped_auth[7:].strip()
            elif lower_auth.startswith("bearer "):
                received_token = stripped_auth[7:].strip()
            else:
                received_token = stripped_auth

        if not expected_api_key or not received_token or not hmac.compare_digest(received_token, expected_api_key):
            print(f"[WARN] SePay Webhook unauthorized attempt (sepay_id={sepay_tx_id})")
            db.log_payment_webhook(
                payment_id=None,
                sepay_id=sepay_tx_id,
                gateway=payload.gateway,
                amount_in=effective_amount,
                content=raw_content,
                reference_code=payload.referenceCode,
                status="unauthorized",
                raw_payload=raw_payload_str,
                error_message="Invalid SePay Webhook API Key"
            )
            db.close()
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid SePay Webhook API Key"
            )

        # Lop 2: Bo qua giao dich khong phai tien vao (transferType != 'in' hoac amount <= 0)
        transfer_type = (payload.transferType or "").strip().lower()
        if (transfer_type and transfer_type != "in") or effective_amount <= 0 or (
            payload.amountOut and payload.amountOut > 0 and effective_amount <= 0
        ):
            print(
                f"[INFO] Ignored outgoing/zero transaction "
                f"(sepay_id={sepay_tx_id}, type={transfer_type or 'unknown'}, amount={effective_amount})"
            )
            db.close()
            return {"success": True, "message": "Ignored non-incoming transaction"}

        # Lop 3: Giai ma XOR 0x5EAFB tu content / code / description & doi chieu tai khoan + don hang
        payment_id = None
        matched_text = raw_content
        for candidate in (payload.content, payload.code, payload.transactionContent, payload.description):
            if candidate and candidate.strip():
                found_id = decode_order_from_content(candidate.strip())
                if found_id and found_id > 0:
                    payment_id = found_id
                    matched_text = candidate.strip()
                    break

        if not payment_id or payment_id <= 0:
            print(f"[WARN] SePay Webhook: Order not found in content (sepay_id={sepay_tx_id})")
            db.log_payment_webhook(
                payment_id=None,
                sepay_id=sepay_tx_id,
                gateway=payload.gateway,
                amount_in=effective_amount,
                content=raw_content,
                reference_code=payload.referenceCode,
                status="invalid_syntax",
                raw_payload=raw_payload_str,
                error_message="Order code not found in transfer content"
            )
            db.close()
            return {"success": True, "message": "Order not found"}

        # Kiem tra so tai khoan thu huong (chuan hoa khoang trang)
        configured_account = re.sub(
            r"\s+",
            "",
            (sepay_cfg.get("account_number") or settings.SEPAY_ACCOUNT_NUMBER or "")
        )
        received_account = re.sub(r"\s+", "", (payload.accountNumber or ""))
        if configured_account and received_account and received_account != configured_account:
            print(
                f"[WARN] SePay Webhook: Beneficiary account mismatch "
                f"(received={received_account}, expected={configured_account}, sepay_id={sepay_tx_id})"
            )
            db.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_tx_id,
                gateway=payload.gateway,
                amount_in=effective_amount,
                content=matched_text,
                reference_code=payload.referenceCode,
                status="invalid_account",
                raw_payload=raw_payload_str,
                error_message=f"Account mismatch ({received_account} != {configured_account})"
            )
            db.close()
            return {"success": True, "message": "Beneficiary account mismatch"}

        # Kiem tra ton tai don hang & so tien thanh toan
        payment = db.get_payment(payment_id)
        if not payment:
            print(f"[WARN] SePay Webhook: Payment #{payment_id} not found in DB (sepay_id={sepay_tx_id})")
            db.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_tx_id,
                gateway=payload.gateway,
                amount_in=effective_amount,
                content=matched_text,
                reference_code=payload.referenceCode,
                status="not_found",
                raw_payload=raw_payload_str,
                error_message=f"Payment #{payment_id} not found"
            )
            db.close()
            return {"success": True, "message": "Order not found"}

        if effective_amount < float(payment["amount_vnd"]):
            print(
                f"[WARN] SePay Webhook: Insufficient transfer amount for Payment #{payment_id} "
                f"({effective_amount} < {payment['amount_vnd']})"
            )
            db.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_tx_id,
                gateway=payload.gateway,
                amount_in=effective_amount,
                content=matched_text,
                reference_code=payload.referenceCode,
                status="mismatch",
                raw_payload=raw_payload_str,
                error_message=f"Insufficient transfer amount ({effective_amount} < {payment['amount_vnd']})"
            )
            db.close()
            return {"success": True, "message": "Insufficient transfer amount"}

        # Lop 4: Idempotency & Cong Token Nguyen Tu (Atomic Transaction)
        result = db.process_sepay_webhook_credit(
            payment_id=payment_id,
            sepay_id=sepay_tx_id,
            amount_in=effective_amount,
            gateway=payload.gateway,
            raw_payload=raw_payload_str,
            reference_code=payload.referenceCode,
            content=matched_text
        )
        db.close()

        if result.get("status") in ("duplicate", "already_completed"):
            print(f"[INFO] SePay Webhook: Already processed (idempotent) payment=#{payment_id} sepay_id={sepay_tx_id}")
            return {"success": True, "message": "Already processed (idempotent)"}

        tokens_credited = result.get("tokens_credited", payment["tokens"])
        print(f"[SUCCESS] SePay Webhook: Credited {tokens_credited} tokens for Payment #{payment_id} (sepay_id={sepay_tx_id})")
        return {
            "success": True,
            "payment_id": payment_id,
            "tokens_credited": tokens_credited,
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] SePay Webhook unhandled exception: {e}")
        db.log_payment_webhook(
            payment_id=None,
            sepay_id=sepay_tx_id,
            gateway=payload.gateway,
            amount_in=effective_amount,
            content=raw_content,
            reference_code=payload.referenceCode,
            status="error",
            raw_payload=raw_payload_str,
            error_message=f"Unhandled exception in webhook: {str(e)}"
        )
        db.close()
        raise HTTPException(status_code=500, detail="Internal webhook processing error")

@router.post("/report")
def create_payment_report(
    payment_id: int = Form(...), 
    description: str = Form("Thanh toán bị lỗi hoặc không nhận được token"), 
    user=Depends(get_current_user)
):
    db = UserDB()
    # Verify payment belongs to user
    payment = db.get_payment(payment_id)
    
    if not payment:
        db.close()
        raise HTTPException(status_code=404, detail="Hóa đơn không tìm thấy")
    
    if payment["user_id"] != user["id"]:
        db.close()
        raise HTTPException(status_code=403, detail="Không có quyền báo cáo hóa đơn này")

    db.create_payment_report(user["id"], payment_id, description)
    db.close()
    
    return {"message": "Đã gửi báo cáo thành công. Admin sẽ kiểm tra sớm."}

