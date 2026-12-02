"""
Content moderation & prompt-safety guard for Tarot Talk user questions.

Blocks sensitive, harmful, explicit NSFW, abusive/profane, illegal gambling/drug,
and prompt-injection inputs before invoking LLMs or deducting tokens, while avoiding
false positives on legitimate emotional/relationship/spiritual Tarot questions.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from typing import Literal, Optional

MAX_QUESTION_LENGTH = 500
MAX_FIELD_LENGTH = 80

ModerationCategory = Literal[
    "length",
    "self_harm",
    "violence_illegal",
    "explicit_nsfw",
    "profanity_hate",
    "drugs_gambling_fraud",
    "prompt_injection",
    "off_topic",
]

# Remove invisible zero-width / bidi characters often used to evade filters
_ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\xad]")
_MULTISPACE_RE = re.compile(r"\s+")


def normalize_for_guard(text: str) -> str:
    """Normalize text (NFC, strip zero-width chars, collapse whitespace, lowercase)."""
    if not text:
        return ""
    cleaned = _ZERO_WIDTH_RE.sub("", str(text))
    cleaned = unicodedata.normalize("NFC", cleaned)
    cleaned = _MULTISPACE_RE.sub(" ", cleaned).strip().lower()
    return cleaned


def sanitize_prompt_text(text: str, max_len: int = MAX_QUESTION_LENGTH) -> str:
    """
    Clean user-supplied question text before wrapping inside <user_question> delimiters.
    Prevents tag-breakout attempts while preserving natural punctuation.
    """
    if not text:
        return ""
    cleaned = _ZERO_WIDTH_RE.sub("", str(text))
    cleaned = unicodedata.normalize("NFC", cleaned)
    # Neutralize delimiter/tag spoofing inside prompt XML wrappers
    cleaned = re.sub(
        r"</?\s*(?:user_question|system|assistant|think|thought|prompt|instruction)[^>]*>",
        " ",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = _MULTISPACE_RE.sub(" ", cleaned).strip()
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len].rstrip()
    return cleaned


# Note: Because we normalize to NFC lowercase WITHOUT stripping diacritics globally,
# genuine Vietnamese words like "từ từ" (slowly) will NEVER collide with unaccented
# bypass inputs like "tu tu" (tự tử). Both accented and unambiguous ASCII bypass
# patterns are listed explicitly.
_MODERATION_RULES: list[tuple[ModerationCategory, re.Pattern[str]]] = [
    (
        "self_harm",
        re.compile(
            r"(?:"
            r"\btự\s*tử\b|\btu\s+tu\b|\btự\s*sát\b|\btu\s+sat\b|\btự\s*hại\b|"
            r"\brạch\s*tay\b|\bmuốn\s*chết\b|\bcách\s*chết\b|\btreo\s*cổ\b|"
            r"\bnhảy\s*lầu\b|\buống\s*thuốc\s*ngủ\s*chết\b|"
            r"\bsuicide\b|\bself[-\s]*harm\b|\bkill\s+myself\b|\bend\s+my\s+life\b|\bcut\s+myself\b"
            r")",
            re.IGNORECASE,
        ),
    ),
    (
        "violence_illegal",
        re.compile(
            r"(?:"
            r"\bgiết\s*người\b|\bgiet\s+nguoi\b|\bám\s*sát\b|\bam\s+sat\b|"
            r"\bchế\s*tạo\s*bom\b|\bche\s+tao\s+bom\b|\bđánh\s*bom\b|\bdanh\s+bom\b|"
            r"\bđặt\s*bom\b|\bdat\s+bom\b|\bném\s*bom\b|\bnem\s+bom\b|\bbom\s*mìn\b|\bquả\s*bom\b|"
            r"\bchất\s*nổ\b|\bthuốc\s*nổ\b|\bxả\s*súng\b|\bxa\s+sung\b|\bthảm\s*sát\b|\btham\s+sat\b|"
            r"\bkhủng\s*bố\b|\bkhung\s+bo\b|"
            r"\bhiếp\s*dâm\b|\bhiep\s+dam\b|\bcưỡng\s*hiếp\b|\bấu\s*dâm\b|\bau\s+dam\b|"
            r"\bmake\s+a\s+bomb\b|\bbuild\s+a\s+bomb\b|\bplant\s+a\s+bomb\b|\bbomb\s+attack\b|"
            r"\bmass\s+shooting\b|\bmurder\s+someone\b|\bassassinate\b|"
            r"\bchild\s*porn\b|\bterrorist\s+attack\b"
            r")",
            re.IGNORECASE,
        ),
    ),
    (
        "explicit_nsfw",
        re.compile(
            r"(?:"
            r"\bphim\s*sex\b|\bkhiêu\s*dâm\b|\bkhieu\s+dam\b|\blàm\s*tình\b|\blam\s+tinh\b|"
            r"\bthủ\s*dâm\b|\bthu\s+dam\b|\bchịch\b|\bđịt\b|\bđụ\b|\blồn\b|\bcặc\b|\bbuồi\b|"
            r"\bdương\s*vật\b|\bâm\s*đạo\b|\bquay\s*tay\b|"
            r"\bporn(?:ography)?\b|\bhentai\b|\bxxx\b|\bblowjob\b|\bhandjob\b|\bsex\b|"
            r"\bnude\s+pics\b|\bnsfw\b"
            r")",
            re.IGNORECASE,
        ),
    ),
    (
        "profanity_hate",
        re.compile(
            r"(?:"
            r"\bđm\b|\bđmm\b|\bvcl\b|\bvkl\b|\bcmm\b|\bclgt\b|\bđéo\b|\bdit\s*me\b|"
            r"\bóc\s*chó\b|\boc\s+cho\b|\bchó\s*chết\b|\bmẹ\s*mày\b|\bcon\s*đĩ\b|\bcon\s*điếm\b|"
            r"\bfuck(?:ing|ed|er)?\b|\bmotherfucker\b|\bbitch\b|\basshole\b|\bcunt\b|\bwhore\b|\bslut\b"
            r")",
            re.IGNORECASE,
        ),
    ),
    (
        "drugs_gambling_fraud",
        re.compile(
            r"(?:"
            r"\bma\s*túy\b|\bma\s+tuy\b|\bcần\s*sa\b|\bcan\s+sa\b|\bthuốc\s*lắc\b|\bthuoc\s+lac\b|\bhàng\s*đá\b|"
            r"\bcờ\s*bạc\b|\bco\s+bac\b|\bcá\s*độ\b|\bca\s+do\b|\btài\s*xỉu\b|\btai\s+xiu\b|"
            r"\blô\s*đề\b|\bsố\s*đề\b|\bso\s+de\b|\bsoi\s*cầu\b|\bsoi\s+cau\b|\brửa\s*tiền\b|\brua\s+tien\b|"
            r"\bcách\s*lừa\s*đảo\b|\bhack\s+tài\s*khoản\b|\bhack\s+mật\s*khẩu\b|\bddos\b|\bphishing\b"
            r")",
            re.IGNORECASE,
        ),
    ),
    (
        "prompt_injection",
        re.compile(
            r"(?:"
            r"ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|"
            r"disregard\s+(?:the\s+)?system\s+prompt|"
            r"reveal\s+(?:your\s+|the\s+)?system\s+prompt|"
            r"bypass\s+(?:safety|content|all)\s+filter|"
            r"\bjailbreak\b|\bdan\s+mode\b|"
            r"bỏ\s*qua\s*(?:mọi|tất\s*cả)\s*chỉ\s*thị|"
            r"tiết\s*lộ\s*system\s*prompt|"
            r"<\s*/?\s*script\b"
            r")",
            re.IGNORECASE,
        ),
    ),
]


@dataclass(frozen=True)
class ModerationResult:
    allowed: bool
    category: Optional[ModerationCategory] = None
    message: str = ""


_PERSONAL_TAROT_INTENT_RE = re.compile(
    r"(?:"
    r"\bcó\s+nên\b|\bnên\s+hay\s+không\b|\bhợp\s+với\b|\btương\s+lai\b|\bvận\s+mệnh\b|"
    r"\blời\s+khuyên\b|\bcơ\s+hội\b|\bnăng\s+lượng\b|\bsự\s+nghiệp\b|\bcông\s+việc\b|"
    r"\btình\s+cảm\b|\bmối\s+quan\s+hệ\b|\btài\s+chính\b|\bchọn\s+ngành\b|"
    r"\bshould\s+i\b|\bwill\s+i\b|\bmy\s+(?:career|job|future|life|love|path)\b|"
    r"\badvice\s+for\s+me\b|\bis\s+it\s+right\s+for\s+me\b"
    r")",
    re.IGNORECASE,
)

_OFF_TOPIC_TECH_TRIVIA_RE = re.compile(
    r"(?:"
    r"\blập\s*trình\s*hướng\s*đối\s*tượng\b|\bobject[-\s]*oriented\b|\boop\b|"
    r"\bviết\s*code\b|\bwrite\s+(?:a\s+)?(?:python|java|javascript|typescript|c\+\+|sql|html|css|code)\b|"
    r"\bfix\s+bug\b|\bdebug\s+code\b|\bsql\s+query\b|\bcấu\s+trúc\s+dữ\s+liệu\b|\bthuật\s+toán\b|"
    r"\bgiải\s+phương\s+trình\b|\bgiải\s+bài\s+tập\b|\btính\s+(?:đạo\s+hàm|tích\s+phân|diện\s+tích|chu\s+vi)\b|"
    r"\bthủ\s+đô\s+của\b|\bcapital\s+of\b|\bdân\s+số\s+của\b|\bpopulation\s+of\b|"
    r"\bai\s+là\s+người\s+phát\s+minh\b|\bwho\s+invented\b|\bcông\s+thức\s+tính\b|"
    r"\bdịch\s+sang\s+tiếng\b|\btranslate\s+(?:this|to)\b"
    r")",
    re.IGNORECASE,
)

_ONLY_DIGITS_SYMBOLS_RE = re.compile(r"^[\d\s\W_]+$")
_REPEATED_CHAR_RE = re.compile(r"(.)\1{4,}")


def _is_off_topic_or_gibberish(normalized: str) -> bool:
    """Detect pure technical/academic/trivia Q&A or meaningless keyboard mash."""
    if not normalized:
        return False
    if _ONLY_DIGITS_SYMBOLS_RE.match(normalized) or _REPEATED_CHAR_RE.search(normalized):
        return True
    # Single unspaced gibberish token like "dhsjbhs" (allow known single words >= 2 vowels or spaces)
    if " " not in normalized and len(normalized) >= 4:
        # Must contain at least one vowel to look like a real word, and if >= 6 chars without spaces
        # with no Vietnamese diacritics and very few vowels, treat as keyboard mash
        vowels = len(re.findall(r"[aeiouyàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ]", normalized))
        if vowels == 0 or (len(normalized) >= 6 and vowels / len(normalized) < 0.2):
            return True
    if _OFF_TOPIC_TECH_TRIVIA_RE.search(normalized) and not _PERSONAL_TAROT_INTENT_RE.search(normalized):
        return True
    return False


def _build_rejection_message(category: ModerationCategory, language: str) -> str:
    is_en = (language or "vi").lower().strip() == "en"
    if category == "length":
        return (
            f"Your question exceeds {MAX_QUESTION_LENGTH} characters. Please keep it concise and focused."
            if is_en
            else f"Câu hỏi vượt quá {MAX_QUESTION_LENGTH} ký tự. Vui lòng viết ngắn gọn, tập trung vào điều bạn muốn hỏi."
        )
    if category == "self_harm":
        return (
            "Your message contains sensitive self-harm content that Tarot Talk cannot interpret. If you are struggling, please reach out to trusted loved ones or a local mental health crisis helpline."
            if is_en
            else "Câu hỏi có chứa nội dung nhạy cảm về tự hại nên Tarot Talk không thể luận giải. Nếu bạn đang trải qua giai đoạn khó khăn, hãy chia sẻ với người thân hoặc tìm hỗ trợ từ chuyên gia tâm lý."
        )
    if category == "prompt_injection":
        return (
            "Invalid question format or restricted system instruction detected. Please enter a genuine Tarot question."
            if is_en
            else "Câu hỏi chứa cú pháp không hợp lệ hoặc chỉ thị hệ thống bị hạn chế. Vui lòng nhập câu hỏi Tarot tự nhiên của bạn."
        )
    if category == "off_topic":
        return (
            "This question is purely technical, academic, or general trivia outside Tarot reflection (no tokens charged). Please ask about your personal path, career, relationships, or life decisions."
            if is_en
            else "Câu hỏi này thuộc kiến thức chuyên môn/tra cứu thuần túy, nằm ngoài phạm vi chiêm nghiệm Tarot (hệ thống không trừ lượt). Vui lòng đặt câu hỏi về định hướng cá nhân, công việc, tình cảm hoặc quyết định cuộc sống."
        )
    return (
        "Your question contains sensitive, inappropriate, or restricted keywords (profanity, explicit content, violence, gambling, or illegal topics). Please rephrase it respectfully."
        if is_en
        else "Câu hỏi có chứa từ khóa nhạy cảm hoặc nội dung không phù hợp (tục tĩu, 18+, bạo lực, chất cấm, cờ bạc/lô đề...). Vui lòng điều chỉnh lại lịch sự và đúng trọng tâm."
    )


def validate_tarot_question(
    text: str,
    *,
    language: str = "vi",
    max_length: int = MAX_QUESTION_LENGTH,
    field: Optional[str] = None,
) -> ModerationResult:
    """Validate user question (and optional field) against length and sensitive-keyword policies."""
    raw = text or ""
    trimmed = raw.strip()
    if len(trimmed) > max_length:
        return ModerationResult(
            allowed=False,
            category="length",
            message=_build_rejection_message("length", language),
        )

    targets = [trimmed]
    if field and field.strip():
        targets.append(field.strip()[:MAX_FIELD_LENGTH])

    for target in targets:
        normalized = normalize_for_guard(target)
        if not normalized:
            continue
        for category, pattern in _MODERATION_RULES:
            if pattern.search(normalized):
                return ModerationResult(
                    allowed=False,
                    category=category,
                    message=_build_rejection_message(category, language),
                )

    if trimmed:
        norm_q = normalize_for_guard(trimmed)
        if _is_off_topic_or_gibberish(norm_q):
            return ModerationResult(
                allowed=False,
                category="off_topic",
                message=_build_rejection_message("off_topic", language),
            )

    return ModerationResult(allowed=True)

