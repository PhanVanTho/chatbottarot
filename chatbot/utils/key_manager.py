"""
ProactiveGeminiKeyManager - Quản lý và Điều phối API Keys Google Gemini Chủ Động

Kiến trúc:
- Nạp danh sách AI Keys từ Database SQLite (bảng ai_keys) đã được mã hóa Fernet
- Tự động fallback sang GEMINI_API_KEYS trong .env nếu Database chưa có key
- Cập nhật Live Reload qua hàm reload_keys() mà không cần restart server
- Thuật toán Sliding Window (Cửa sổ trượt 60 giây) cho từng key
- Ngưỡng an toàn chủ động:
    + Tự động chuyển key khi chạm ngưỡng rpm_limit (mặc định < 10 RPM)
    + Kiểm soát trần ngày rpd_limit (mặc định < 1.200 RPD)
    + Cooldown 300s (5 phút) nếu gặp lỗi rate-limit hoặc xác thực
- Chọn key theo thuật toán Least-Loaded (tải thấp nhất trong 60s) kết hợp Round-Robin
- Thread-safe đảm bảo an toàn truy cập đồng thời trong FastAPI
"""

import os
import time
import logging
import threading
from collections import deque
from datetime import datetime
from typing import List, Dict, Optional, Tuple

logger = logging.getLogger("tarot.key_manager")


class KeyState:
    """
    Lưu trữ trạng thái hoạt động của một API Key trong bộ nhớ RAM.
    """
    def __init__(
        self,
        key: str,
        db_id: Optional[int] = None,
        key_name: str = "",
        provider: str = "gemini",
        rpm_limit: int = 10,
        rpd_limit: int = 1200
    ) -> None:
        self.key: str = key.strip()
        self.db_id: Optional[int] = db_id
        self.key_name: str = key_name or ("DB Key" if db_id else "Env Key")
        self.provider: str = provider
        self.rpm_limit: int = rpm_limit
        self.rpd_limit: int = rpd_limit

        # Lưu timestamps (float seconds) của các request trong 60 giây gần nhất
        self.requests_window: deque[float] = deque()
        # Đếm số request trong ngày hiện tại
        self.daily_count: int = 0
        self.daily_reset_date: datetime.date = datetime.utcnow().date()
        # Thời điểm kết thúc cooldown nếu gặp lỗi (timestamp)
        self.cooldown_until: float = 0.0
        # Tổng số lượt gọi thành công tích lũy
        self.total_success_calls: int = 0
        self.total_errors: int = 0

    def clean_window(self, now: float) -> None:
        """Loại bỏ các request cũ hơn 60 giây khỏi cửa sổ trượt."""
        while self.requests_window and self.requests_window[0] < (now - 60.0):
            self.requests_window.popleft()

    def check_and_reset_daily(self, now_date: datetime.date) -> None:
        """Tự động reset bộ đếm ngày khi bước sang ngày mới (UTC)."""
        if self.daily_reset_date != now_date:
            self.daily_count = 0
            self.daily_reset_date = now_date

    @property
    def current_rpm(self) -> int:
        return len(self.requests_window)

    def is_in_cooldown(self, now: float) -> bool:
        return self.cooldown_until > now

    def masked_key(self) -> str:
        """Hiển thị key dạng ẩn (ví dụ: AQ.Ab8••••••••posA)."""
        from app.security.crypto import mask_api_key
        return mask_api_key(self.key)


class ProactiveGeminiKeyManager:
    """
    Điều phối viên API Key Gemini chủ động, thông minh và an toàn.
    """
    SAFETY_RPM_LIMIT: int = 10       # Ngưỡng an toàn chủ động mặc định (Google trần 15 RPM)
    SAFETY_RPD_LIMIT: int = 1200     # Ngưỡng an toàn ngày mặc định (Google trần 1500 RPD)
    COOLDOWN_SECONDS: float = 300.0  # Tạm ngưng 5 phút nếu gặp lỗi
    WINDOW_SECONDS: float = 60.0

    _instance: Optional["ProactiveGeminiKeyManager"] = None
    _singleton_lock = threading.Lock()

    def __new__(cls) -> "ProactiveGeminiKeyManager":
        with cls._singleton_lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self) -> None:
        if getattr(self, "_initialized", False):
            return
        self._lock = threading.Lock()
        self.keys_state: List[KeyState] = []
        self._round_robin_idx: int = 0
        self.reload_keys()
        self._initialized = True

    def reload_keys(self) -> None:
        """
        Nạp lại danh sách key từ Database SQLite (ai_keys) hoặc fallback .env.
        Bảo toàn trạng thái requests_window, daily_count và cooldown_until của các key đang chạy.
        """
        from app.models.base_db import UserDB
        from app.security.crypto import decrypt_api_key

        new_key_items: List[Dict] = []
        source_desc = "Database"

        try:
            db = UserDB()
            db_keys = db.get_active_ai_keys(provider="gemini")
            db.close()
            for row in db_keys:
                raw = decrypt_api_key(row.get("encrypted_key", ""))
                if raw and raw.strip():
                    new_key_items.append({
                        "key": raw.strip(),
                        "db_id": row["id"],
                        "key_name": row.get("key_name", "Gemini Key"),
                        "provider": row.get("provider", "gemini"),
                        "rpm_limit": row.get("rpm_limit") or self.SAFETY_RPM_LIMIT,
                        "rpd_limit": row.get("rpd_limit") or self.SAFETY_RPD_LIMIT,
                    })
        except Exception as e:
            logger.warning(f"[KeyManager] Lỗi đọc ai_keys từ DB: {e}")

        # Fallback an toàn sang biến môi trường nếu DB chưa cấu hình key
        if not new_key_items:
            source_desc = ".env"
            raw_keys = os.environ.get("GEMINI_API_KEYS", "").strip()
            parsed_keys: List[str] = []

            if raw_keys:
                parsed_keys = [k.strip() for k in raw_keys.split(",") if k.strip()]

            if not parsed_keys:
                fallback = os.environ.get("KEY_API_GOOGLE", "").strip()
                if fallback:
                    parsed_keys = [fallback]

            # Loại bỏ trùng lặp giữ nguyên thứ tự
            seen = set()
            for idx, k in enumerate(parsed_keys, 1):
                if k not in seen:
                    seen.add(k)
                    new_key_items.append({
                        "key": k,
                        "db_id": None,
                        "key_name": f"Gemini Env #{idx}",
                        "provider": "gemini",
                        "rpm_limit": self.SAFETY_RPM_LIMIT,
                        "rpd_limit": self.SAFETY_RPD_LIMIT,
                    })

        with self._lock:
            # Tạo map key cũ để bảo tồn trạng thái runtime
            old_map = {s.key: s for s in self.keys_state}
            updated_states: List[KeyState] = []

            for item in new_key_items:
                raw_k = item["key"]
                if raw_k in old_map:
                    s = old_map[raw_k]
                    s.db_id = item["db_id"]
                    s.key_name = item["key_name"]
                    s.provider = item["provider"]
                    s.rpm_limit = item["rpm_limit"]
                    s.rpd_limit = item["rpd_limit"]
                    updated_states.append(s)
                else:
                    new_state = KeyState(
                        key=raw_k,
                        db_id=item["db_id"],
                        key_name=item["key_name"],
                        provider=item["provider"],
                        rpm_limit=item["rpm_limit"],
                        rpd_limit=item["rpd_limit"],
                    )
                    updated_states.append(new_state)

            self.keys_state = updated_states
            if not self.keys_state:
                logger.warning("[WARN] No active Gemini API keys configured (checked database ai_keys and .env).")
            else:
                logger.info(
                    f"[KeyManager] Đã nạp thành công {len(self.keys_state)} Gemini API Keys trong RAM "
                    f"(Nguồn: {source_desc})."
                )

    def load_keys(self) -> None:
        """Alias cho reload_keys."""
        self.reload_keys()

    def get_best_available_key(self) -> Tuple[str, KeyState]:
        """
        Chọn key tốt nhất theo thuật toán:
        1. Dọn dẹp timestamp cũ hơn 60s.
        2. Lọc các key không cooldown, RPM < rpm_limit, RPD < rpd_limit.
        3. Chọn key có RPM thấp nhất (Least-Loaded).
        4. Nếu bằng nhau, chọn key có lượt dùng ngày ít hơn.
        5. Nếu tất cả đều chạm trần RPM, tính thời gian chờ ngắn nhất để giải phóng slot.
        """
        now = time.time()
        today = datetime.utcnow().date()

        with self._lock:
            if not self.keys_state:
                raise RuntimeError("Hệ thống chưa cấu hình Gemini API Key nào khả dụng!")

            # Dọn dẹp và reset cho từng key
            for state in self.keys_state:
                state.clean_window(now)
                state.check_and_reset_daily(today)

            # Lọc các key đạt điều kiện an toàn
            available: List[KeyState] = []
            for state in self.keys_state:
                if state.is_in_cooldown(now):
                    continue
                if state.current_rpm >= state.rpm_limit:
                    continue
                if state.daily_count >= state.rpd_limit:
                    continue
                available.append(state)

            if available:
                # Sắp xếp ưu tiên:
                # 1. RPM thấp nhất (Least-Loaded)
                # 2. Số request ngày ít nhất
                available.sort(key=lambda s: (s.current_rpm, s.daily_count))
                chosen = available[0]
                
                logger.debug(
                    f"[KeyManager] Đã cấp key {chosen.masked_key()} "
                    f"(Hiện tại: {chosen.current_rpm}/{chosen.rpm_limit} RPM, {chosen.daily_count} RPD)."
                )
                return chosen.key, chosen

            # Kịch bản tất cả các key đang chạm ngưỡng RPM:
            active_keys = [s for s in self.keys_state if not s.is_in_cooldown(now)]
            if not active_keys:
                # Tất cả đều đang bị cooldown -> Cưỡng chế phục hồi key sớm nhất
                chosen = min(self.keys_state, key=lambda s: s.cooldown_until)
                chosen.cooldown_until = 0.0
                logger.warning(
                    f"[KeyManager] Tất cả key đang trong cooldown. Cưỡng chế phục hồi key {chosen.masked_key()}."
                )
                return chosen.key, chosen

            # Tìm key có timestamp cũ nhất trong window để tạm hoãn giải phóng slot
            best_candidate = None
            min_remaining_time = float("inf")

            for s in active_keys:
                if s.requests_window:
                    oldest = s.requests_window[0]
                    expires_in = (oldest + self.WINDOW_SECONDS) - now
                    if expires_in < min_remaining_time:
                        min_remaining_time = expires_in
                        best_candidate = s

            if best_candidate and min_remaining_time > 0:
                sleep_duration = min(max(min_remaining_time + 0.1, 0.5), 2.5)
                logger.info(
                    f"[KeyManager] Toàn bộ key đạt ngưỡng an toàn RPM. "
                    f"Chủ động tạm hoãn {sleep_duration:.2f}s để giải phóng slot cho key {best_candidate.masked_key()}..."
                )
                time.sleep(sleep_duration)
                now_after_sleep = time.time()
                best_candidate.clean_window(now_after_sleep)
                return best_candidate.key, best_candidate

            # Fallback nếu không tính được remaining time
            fallback_chosen = active_keys[0]
            return fallback_chosen.key, fallback_chosen

    def record_request_success(self, key_str: str) -> None:
        """Ghi nhận lượt gọi thành công vào cửa sổ trượt và tăng bộ đếm ngày."""
        now = time.time()
        today = datetime.utcnow().date()
        with self._lock:
            for state in self.keys_state:
                if state.key == key_str:
                    state.clean_window(now)
                    state.check_and_reset_daily(today)
                    state.requests_window.append(now)
                    state.daily_count += 1
                    state.total_success_calls += 1
                    
                    if state.current_rpm >= state.rpm_limit:
                        logger.info(
                            f"[KeyManager] Key {state.masked_key()} chạm ngưỡng an toàn "
                            f"{state.current_rpm}/{state.rpm_limit} RPM. "
                            f"Hệ thống sẽ tự động điều hướng request tiếp theo sang key khác."
                        )
                    break

    def record_request_error(self, key_str: str, is_rate_limit: bool = True) -> None:
        """Đưa key vào cooldown 5 phút nếu gặp lỗi 429 hoặc lỗi xác thực."""
        now = time.time()
        with self._lock:
            for state in self.keys_state:
                if state.key == key_str:
                    state.total_errors += 1
                    state.cooldown_until = now + self.COOLDOWN_SECONDS
                    logger.warning(
                        f"[KeyManager] Key {state.masked_key()} gặp lỗi "
                        f"(Rate Limit: {is_rate_limit}). Đưa vào cooldown {self.COOLDOWN_SECONDS}s."
                    )
                    break

    def get_telemetry_dict(self) -> Dict[str, Dict]:
        """
        Xuất từ điển telemetry hiện tại theo db_id và theo key để tích hợp vào API Admin.
        """
        now = time.time()
        today = datetime.utcnow().date()
        with self._lock:
            telemetry: Dict[str, Dict] = {}
            for s in self.keys_state:
                s.clean_window(now)
                s.check_and_reset_daily(today)
                data = {
                    "current_rpm": s.current_rpm,
                    "rpm_limit": s.rpm_limit,
                    "daily_count": s.daily_count,
                    "rpd_limit": s.rpd_limit,
                    "is_cooldown": s.is_in_cooldown(now),
                    "cooldown_remaining_sec": max(0, int(s.cooldown_until - now)),
                    "total_success": s.total_success_calls,
                    "total_errors": s.total_errors,
                }
                if s.db_id is not None:
                    telemetry[f"id_{s.db_id}"] = data
                telemetry[s.key] = data
            return telemetry

    def get_status_report(self) -> List[Dict]:
        """Xuất báo cáo trạng thái chi tiết của tất cả các key."""
        now = time.time()
        today = datetime.utcnow().date()
        with self._lock:
            report = []
            for idx, s in enumerate(self.keys_state, 1):
                s.clean_window(now)
                s.check_and_reset_daily(today)
                report.append({
                    "index": idx,
                    "db_id": s.db_id,
                    "key_name": s.key_name,
                    "masked_key": s.masked_key(),
                    "current_rpm": s.current_rpm,
                    "rpm_limit": s.rpm_limit,
                    "daily_count": s.daily_count,
                    "rpd_limit": s.rpd_limit,
                    "is_cooldown": s.is_in_cooldown(now),
                    "cooldown_remaining_sec": max(0, int(s.cooldown_until - now)),
                    "total_success": s.total_success_calls,
                    "total_errors": s.total_errors,
                })
            return report


# Khởi tạo singleton instance sẵn sàng sử dụng
key_manager = ProactiveGeminiKeyManager()
