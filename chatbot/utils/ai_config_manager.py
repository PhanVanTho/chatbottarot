import os
import logging
from typing import Dict, Any

logger = logging.getLogger("tarot.ai_config")

class AiConfigManager:
    """
    Quản lý cấu hình Model AI động với Live Reload (v2.7.0).
    Lưu trữ cấu hình trong bộ nhớ RAM và tự động đồng bộ từ Database.
    """
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AiConfigManager, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self._provider = "gemini"
        self._model = "gemini-2.5-flash-lite"
        self._temperature = 0.7
        self._max_tokens = 4096
        self._initialized = True
        self.reload()

    def reload(self):
        """Tải lại cấu hình từ Database (Live Reload)."""
        try:
            from app.models.base_db import UserDB
            db = UserDB()
            cfg = db.get_ai_model_config()
            db.close()

            self._provider = cfg.get("provider", "gemini")
            self._model = cfg.get("model", "gemini-2.5-flash-lite")
            self._temperature = float(cfg.get("temperature", 0.7))
            self._max_tokens = int(cfg.get("max_tokens", 4096))
            logger.info(f"[AiConfigManager] Live Reloaded AI Model: {self._provider} -> {self._model} (temp={self._temperature}, max_tokens={self._max_tokens})")
        except Exception as e:
            logger.warning(f"[AiConfigManager] Fallback to .env due to DB read error: {e}")
            self._provider = os.environ.get("LLM_NAME", "gemini").lower().strip()
            if self._provider in ("openai", "gpt"):
                self._model = os.environ.get("OPENAI_LLM_MODEL_NAME", "gpt-4o-mini").strip()
            elif self._provider in ("deepseek", "deepseek-ai"):
                self._model = os.environ.get("DEEPSEEK_LLM_MODEL_NAME", "deepseek-chat").strip()
            else:
                self._model = os.environ.get("GOOGLE_LLM_MODEL_NAME", "gemini-2.5-flash-lite").strip()

    def get_config(self) -> Dict[str, Any]:
        return {
            "provider": self._provider,
            "model": self._model,
            "temperature": self._temperature,
            "max_tokens": self._max_tokens
        }

    @property
    def provider(self) -> str:
        return self._provider

    @property
    def model(self) -> str:
        return self._model

    @property
    def temperature(self) -> float:
        return self._temperature

    @property
    def max_tokens(self) -> int:
        return self._max_tokens

ai_config_manager = AiConfigManager()

