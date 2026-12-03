"""
LLM Factory Module - Hỗ trợ OpenAI, Gemini (Proactive Key Rotation & BYOK), Local AI
Chuẩn hóa cho thế hệ mô hình mới nhất: gemini-2.5-flash-lite
"""

import os
import logging
from typing import Optional, Any
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from chatbot.utils.key_manager import key_manager
from chatbot.utils.ai_config_manager import ai_config_manager

logger = logging.getLogger("tarot.llm")


class LLM:
    """
    Lớp tiện ích khởi tạo LLM thông minh (v2.7.0):
    - Hỗ trợ Dynamic Model Switcher từ Admin CMS qua ai_config_manager (Live Reload)
    - Hỗ trợ xoay vòng key Gemini chủ động (Proactive Key Rotation)
    - Hỗ trợ chế độ BYOK (User Custom Key cá nhân)
    - Tự động chuẩn hóa model thế hệ mới
    """

    def __init__(self, temperature: Optional[float] = None, max_tokens: Optional[int] = None, n_ctx: int = 4096) -> None:
        cfg = ai_config_manager.get_config()
        self.temperature = float(temperature) if temperature is not None else cfg["temperature"]
        self.max_tokens = int(max_tokens) if max_tokens is not None else cfg["max_tokens"]
        self.n_ctx = n_ctx

    def open_ai(self, custom_api_key: Optional[str] = None, model_name: Optional[str] = None) -> ChatOpenAI:
        """
        Khởi tạo LLM từ OpenAI (hỗ trợ BYOK hoặc pool key OpenAI từ DB/.env).
        """
        is_managed_key = False
        api_key = custom_api_key
        if not api_key:
            try:
                api_key, _ = key_manager.get_best_available_key("openai")
                is_managed_key = True
            except Exception:
                api_key = os.environ.get("KEY_API_OPENAI")
        if not api_key:
            raise ValueError("Không tìm thấy OpenAI API Key hợp lệ!")

        cfg = ai_config_manager.get_config()
        default_model = cfg["model"] if cfg["provider"] in ("openai", "gpt") else os.environ.get("OPENAI_LLM_MODEL_NAME", "gpt-4o-mini")
        model = model_name or default_model

        llm = ChatOpenAI(
            openai_api_key=api_key,
            model=model,
            temperature=self.temperature,
            max_tokens=self.max_tokens,
            timeout=45.0,
            max_retries=2,
        )
        setattr(llm, "_tarot_used_key", api_key)
        setattr(llm, "_tarot_is_managed", is_managed_key)
        setattr(llm, "_tarot_model_name", model)
        return llm

    def deepseek(self, custom_api_key: Optional[str] = None, model_name: Optional[str] = None) -> ChatOpenAI:
        """
        Khởi tạo LLM từ DeepSeek API (OpenAI-compatible endpoint).
        - Nếu có custom_api_key (BYOK): dùng trực tiếp key cá nhân.
        - Nếu không: lấy key từ pool DB/env qua key_manager.get_best_available_key('deepseek').
        """
        is_managed_key = False
        api_key = custom_api_key
        if not api_key:
            api_key, _ = key_manager.get_best_available_key("deepseek")
            is_managed_key = True

        cfg = ai_config_manager.get_config()
        default_model = (
            cfg["model"]
            if cfg["provider"] in ("deepseek", "deepseek-ai")
            else os.environ.get("DEEPSEEK_LLM_MODEL_NAME", "deepseek-chat")
        )
        model = model_name or default_model
        base_url = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com/v1").strip()
        is_reasoner = "reasoner" in model.lower() or "r1" in model.lower()

        llm = ChatOpenAI(
            openai_api_key=api_key,
            base_url=base_url,
            model=model,
            temperature=self.temperature,
            max_tokens=self.max_tokens,
            timeout=90.0 if is_reasoner else 45.0,
            max_retries=2,
        )
        setattr(llm, "_tarot_used_key", api_key)
        setattr(llm, "_tarot_is_managed", is_managed_key)
        setattr(llm, "_tarot_model_name", model)
        return llm

    def gemini(self, custom_api_key: Optional[str] = None, model_name: Optional[str] = None) -> ChatGoogleGenerativeAI:
        """
        Khởi tạo LLM từ Google Gemini API:
        - Nếu có custom_api_key (BYOK): Dùng trực tiếp key cá nhân của người dùng.
        - Nếu không: Điều phối lấy key tối ưu từ ProactiveGeminiKeyManager.
        - Chuẩn hóa model: Động từ ai_config_manager (hoặc biến GOOGLE_LLM_MODEL_NAME).
        """
        # Xác định API key
        used_key = custom_api_key
        is_managed_key = False

        if not used_key:
            # Lấy key từ bộ điều phối chủ động
            used_key, _ = key_manager.get_best_available_key()
            is_managed_key = True

        cfg = ai_config_manager.get_config()
        default_model = cfg["model"] if cfg["provider"] in ("gemini", "google") else os.environ.get("GOOGLE_LLM_MODEL_NAME", "gemini-2.5-flash-lite")
        model = model_name or default_model

        # Chuẩn hóa tên model: Tuyệt đối không dùng dòng 1.5 đã bị deprecated
        if "1.5" in model:
            logger.warning(f"[LLM] Model cũ {model} đã bị deprecated. Tự động chuyển sang 'gemini-2.5-flash-lite'.")
            model = "gemini-2.5-flash-lite"

        # Nếu key kết thúc bằng 'posA' (Key 4), Google yêu cầu model v3 (gemini-3.5-flash-lite)
        if used_key and used_key.endswith("posA"):
            model = "gemini-3.5-flash-lite"

        llm = ChatGoogleGenerativeAI(
            google_api_key=used_key,
            model=model,
            temperature=self.temperature,
            max_output_tokens=self.max_tokens,
            timeout=45.0,
            max_retries=2,
        )

        # Đính kèm metadata để tracking khi invoke
        setattr(llm, "_tarot_used_key", used_key)
        setattr(llm, "_tarot_is_managed", is_managed_key)
        setattr(llm, "_tarot_model_name", model)

        return llm

    def local_ai(self) -> ChatOpenAI:
        """Khởi tạo LLM từ Ollama/Local Server."""
        base_url = os.environ.get("URL_OLLAMA", "http://localhost:11434/v1")
        model = os.environ.get("MODEL_CHAT_OLLAMA", "llama3")
        api_key = os.environ.get("API_KEY_OLLAMA", "ollama")

        return ChatOpenAI(
            base_url=base_url,
            model=model,
            api_key=api_key,
            temperature=self.temperature,
            max_tokens=self.max_tokens,
        )

    def get_llm(
        self, 
        llm_name: Optional[str] = None, 
        custom_api_key: Optional[str] = None, 
        model_name: Optional[str] = None
    ) -> Any:
        """
        Factory method trả về đối tượng LLM tương ứng.
        Tự động sử dụng provider và model cấu hình động từ ai_config_manager nếu không chỉ định.
        """
        cfg = ai_config_manager.get_config()
        name = (llm_name or cfg["provider"] or "gemini").lower().strip()
        if name in ("gemini", "google"):
            return self.gemini(custom_api_key=custom_api_key, model_name=model_name)
        elif name in ("openai", "gpt"):
            return self.open_ai(custom_api_key=custom_api_key, model_name=model_name)
        elif name in ("deepseek", "deepseek-ai"):
            return self.deepseek(custom_api_key=custom_api_key, model_name=model_name)
        elif name in ("local", "ollama"):
            return self.local_ai()
        else:
            # Mặc định sử dụng Gemini
            return self.gemini(custom_api_key=custom_api_key, model_name=model_name)
