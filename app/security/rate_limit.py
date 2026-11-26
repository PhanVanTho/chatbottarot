"""
Thread-safe in-memory Sliding Window Rate Limiter for Tarot Talk.
Protects authentication and AI endpoints against brute-force and request flooding.
"""

from __future__ import annotations

import math
import threading
import time
from collections import deque
from typing import Dict, Tuple

from fastapi import HTTPException, status


class SlidingWindowRateLimiter:
    """In-memory thread-safe sliding window rate limiter."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._buckets: Dict[str, deque[float]] = {}

    def check_and_hit(self, key: str, limit: int, window_seconds: int) -> Tuple[bool, int]:
        """Record a request if under limit; otherwise return (False, retry_after_seconds)."""
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            bucket = self._buckets.get(key)
            if bucket is None:
                bucket = deque()
                self._buckets[key] = bucket

            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= limit:
                retry_after = max(1, math.ceil((bucket[0] + window_seconds) - now))
                return False, retry_after

            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        """Clear all rate-limit buckets (primarily for isolated testing)."""
        with self._lock:
            self._buckets.clear()


_login_pair_limiter = SlidingWindowRateLimiter()
_login_ip_limiter = SlidingWindowRateLimiter()
_chat_user_limiter = SlidingWindowRateLimiter()

LOGIN_PAIR_LIMIT = 10
LOGIN_IP_LIMIT = 25
LOGIN_WINDOW_SECONDS = 300  # 5 minutes

CHAT_USER_LIMIT = 15
CHAT_WINDOW_SECONDS = 60    # 1 minute


def check_login_rate_limit(client_ip: str, identifier: str) -> None:
    """Enforce brute-force protection on login attempts by (ip, account) and by ip."""
    clean_ip = (client_ip or "unknown").strip() or "unknown"
    clean_id = (identifier or "").strip().lower()

    allowed_ip, retry_ip = _login_ip_limiter.check_and_hit(
        f"ip:{clean_ip}",
        limit=LOGIN_IP_LIMIT,
        window_seconds=LOGIN_WINDOW_SECONDS,
    )
    if not allowed_ip:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Quá nhiều yêu cầu đăng nhập từ địa chỉ này. Vui lòng thử lại sau {retry_ip} giây.",
            headers={"Retry-After": str(retry_ip)},
        )

    pair_key = f"pair:{clean_ip}:{clean_id}"
    allowed_pair, retry_pair = _login_pair_limiter.check_and_hit(
        pair_key,
        limit=LOGIN_PAIR_LIMIT,
        window_seconds=LOGIN_WINDOW_SECONDS,
    )
    if not allowed_pair:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau {retry_pair} giây.",
            headers={"Retry-After": str(retry_pair)},
        )


def check_chat_rate_limit(user_id: int | str) -> None:
    """Enforce per-user rate limit on AI Tarot reading requests."""
    allowed, retry_after = _chat_user_limiter.check_and_hit(
        f"chat:{user_id}",
        limit=CHAT_USER_LIMIT,
        window_seconds=CHAT_WINDOW_SECONDS,
    )
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Bạn thao tác quá nhanh. Vui lòng đợi {retry_after} giây trước khi tiếp tục trải bài.",
            headers={"Retry-After": str(retry_after)},
        )


def reset_all_rate_limiters() -> None:
    """Reset all rate limiters (for test isolation)."""
    _login_pair_limiter.reset()
    _login_ip_limiter.reset()
    _chat_user_limiter.reset()

