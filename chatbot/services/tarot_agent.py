import re
import logging
from typing import Dict, Any
from chatbot.utils.llm import LLM
from chatbot.utils.key_manager import key_manager

logger = logging.getLogger("tarot.agent")


def clean_ai_response(text: str) -> str:
    """
    Lọc sạch 100% các khối suy nghĩ nội tâm <think>...</think> hoặc <thought>...</thought>
    kể cả văn bản nhiều dòng, không phân biệt hoa thường, và xử lý các trường hợp thẻ chưa đóng.
    """
    if not text:
        return ""

    cleaned = str(text)
    # 1. Xóa toàn bộ khối <think>...</think> hoặc <thought>...</thought> (kể cả nhiều dòng, case-insensitive)
    cleaned = re.sub(r'<(?:think|thought)>[\s\S]*?</(?:think|thought)>', '', cleaned, flags=re.DOTALL | re.IGNORECASE)

    # 2. Xóa trường hợp thẻ <think> chưa đóng nhưng phía sau có tiêu đề markdown (## hoặc ###)
    cleaned = re.sub(r'<(?:think|thought)>[\s\S]*?(?=\n?#{2,4}\s)', '', cleaned, flags=re.DOTALL | re.IGNORECASE)

    # 3. Xóa trường hợp thẻ <think> chưa đóng ở cuối văn bản hoặc toàn bộ là think
    cleaned = re.sub(r'<(?:think|thought)>[\s\S]*$', '', cleaned, flags=re.DOTALL | re.IGNORECASE)

    # 4. Chuẩn hóa dấu tiếng Việt: Chuyển các dấu rời rạc (standalone acute 0xb4) thành dấu kết hợp (0x0301) rồi chuẩn hóa NFC
    replacements = {
        '\u00b4': '\u0301',  # ´ (acute)
        '\u02ca': '\u0301',  # ˊ
        '\u0060': '\u0300',  # ` (grave)
        '\u02cb': '\u0300',  # ˋ
        '\u02dc': '\u0303',  # ˜ (tilde)
        '\u0340': '\u0300',
        '\u0341': '\u0301',
    }
    for k, v in replacements.items():
        cleaned = cleaned.replace(k, v)

    import unicodedata
    return unicodedata.normalize('NFC', cleaned.strip())


class TarotChatAgent:
    """
    TarotChatAgent: Tác nhân chatbot giải đáp Tarot.
    
    Nhiệm vụ:
        - Nhận thông tin về 3 lá bài, lĩnh vực câu hỏi và bối cảnh.
        - Sử dụng LLM để luận giải ý nghĩa các lá bài dựa trên ngữ cảnh người dùng.
        - Tự động ghi nhận lượt gọi thành công hoặc lỗi vào ProactiveKeyManager.
    """

    def __init__(self, llm_model) -> None:
        self.llm = llm_model

    def generate_interpretation(self, cards: list, field: str, context: str, language: str = "vi") -> str:
        """
        Sinh câu trả lời luận giải Tarot tuân thủ Markdown chuẩn (Hỗ trợ song ngữ Tiếng Việt & Tiếng Anh).
        """
        is_en = (language or "vi").lower().strip() == "en"

        domain_en_map = {
            "Tình cảm": "Love & Relationships",
            "Sự nghiệp": "Career & Purpose",
            "Tài chính": "Finance & Wealth",
            "Học tập": "Studies & Growth",
            "Tâm lý": "Mind & Healing"
        }
        if is_en and field in domain_en_map:
            field = domain_en_map[field]

        if is_en:
            prompt = f"""
CRITICAL INSTRUCTION: The user has selected ENGLISH.
You MUST generate your entire interpretation, every card analysis, overview, and advice in 100% fluent, eloquent, professional English.
Do NOT output any Vietnamese words. If the seeker's context contains Vietnamese, understand it thoroughly and respond 100% in English.

You are a master Tarot Reader with deep intuition, vast spiritual wisdom, and compassionate empathy.
Guide the seeker with clear, profound, insightful, and healing guidance based on their 3 drawn Tarot cards.

### READING DETAILS:
- **Drawn Cards:** {', '.join(cards)}
- **Domain:** {field}
- **Seeker's Context:** {context}

### REQUIRED RESPONSE FORMAT (Strictly adhere to this Markdown structure):

## General Overview
Provide a holistic synthesis of the overarching cosmic energy regarding {field} and the seeker's context.

## Detailed Card Interpretations
### Card 1: {cards[0]}
[Detailed analysis of card 1, symbolism, and connection to the seeker's past or foundation]

### Card 2: {cards[1]}
[Detailed analysis of card 2, symbolism, and connection to the seeker's present circumstances]

### Card 3: {cards[2]}
[Detailed analysis of card 3, symbolism, and connection to the seeker's future path or outcome]

## Synthesis & Actionable Advice
Analyze the synergistic interplay among the three cards. Provide actionable, practical, and heartfelt recommendations in numbered or bulleted points (e.g. 1. **Key Focus:** advice, 2. **Actionable Step:** advice), followed by a warm closing cosmic blessing.

### CRITICAL RULES:
- Language: 100% English only. Never include Vietnamese words or translations in the output.
- Follow the exact Markdown headings:
  ## General Overview
  ### Card 1: {cards[0]}
  ### Card 2: {cards[1]}
  ### Card 3: {cards[2]}
  ## Synthesis & Actionable Advice
- If the model generates a <think> tag, strip it.

Begin your reading:
"""
        else:
            prompt = f"""
Bạn là một bậc thầy Tarot (Tarot Reader) chuyên nghiệp, giàu kinh nghiệm và có khả năng thấu cảm cao.
Hãy giúp người dùng giải đáp thắc mắc của họ thông qua 3 lá bài Tarot đã rút được.

### THÔNG TIN YÊU CẦU:
- **3 Lá bài đã rút:** {', '.join(cards)}
- **Lĩnh vực câu hỏi:** {field}
- **Bối cảnh thực tế:** {context}

### YÊU CẦU PHẢN HỒI (Bắt buộc tuân thủ cấu trúc Markdown):

1. **## Luận giải tổng quan**: Đưa ra nhận định chung về năng lượng của trải bài này đối với lĩnh vực {field} và bối cảnh người dùng.

2. **## Ý nghĩa chi tiết từng lá bài**:
   Sử dụng tiêu đề cấp 3 (###) cho mỗi lá bài. Nội dung bao gồm sự xuất hiện của lá bài trong "câu chuyện" cuộc đời người dùng hiện tại, ý nghĩa và tác động của nó.
   - ### Lá bài 1: {cards[0]}
   - ### Lá bài 2: {cards[1]}
   - ### Lá bài 3: {cards[2]}

3. **## Sự kết hợp & Lời khuyên**: Phân tích sự tương tác giữa các lá bài. Đưa ra lời khuyên cụ thể, chân thành và thực tế để người dùng hành động hoặc thay đổi tư duy.

### QUY TẮC PHẢN HỒI:
- Ngôn ngữ: Tiếng Việt, văn phong sâu sắc, chữa lành, có chút huyền bí nhưng vẫn rất thực tế.
- Tuyệt đối không dùng các thuật ngữ chuyên môn quá khó hiểu mà không giải thích.
- Phản hồi trình bày rõ ràng, sử dụng Markdown đúng cấu trúc ## và ### để hệ thống hiển thị ảnh thẻ bài tương ứng.
- Nếu có tag <think> từ mô hình, hãy loại bỏ nó.

Hãy bắt đầu luận giải:
"""
        is_managed = getattr(self.llm, "_tarot_is_managed", False)
        used_key = getattr(self.llm, "_tarot_used_key", None)

        try:
            response = self.llm.invoke(prompt)
            
            # Ghi nhận lượt gọi thành công vào bộ điều phối key
            if is_managed and used_key:
                key_manager.record_request_success(used_key)

            # Xử lý kết quả trả về an toàn
            if hasattr(response, 'content'):
                raw_content = response.content
                if isinstance(raw_content, str):
                    generation = raw_content
                elif isinstance(raw_content, list):
                    parts = []
                    for part in raw_content:
                        if isinstance(part, str):
                            parts.append(part)
                        elif isinstance(part, dict) and "text" in part:
                            parts.append(str(part["text"]))
                        elif hasattr(part, "text"):
                            parts.append(str(part.text))
                        else:
                            parts.append(str(part))
                    generation = "".join(parts)
                else:
                    generation = str(raw_content)
            else:
                generation = str(response)

            generation = clean_ai_response(generation)
            return generation

        except Exception as e:
            # Ghi nhận lỗi cho key hệ thống nếu có
            if is_managed and used_key:
                key_manager.record_request_error(used_key, is_rate_limit=("429" in str(e) or "RESOURCE_EXHAUSTED" in str(e)))
            raise e

    def interpret(self, cards: list, field: str, context: str, language: str = "vi") -> str:
        """Alias cho generate_interpretation."""
        return self.generate_interpretation(cards, field, context, language)
