export const MAX_QUESTION_LENGTH = 500;

export type QuestionGuardCategory =
  | 'length'
  | 'self_harm'
  | 'violence_illegal'
  | 'explicit_nsfw'
  | 'profanity_hate'
  | 'drugs_gambling_fraud'
  | 'prompt_injection'
  | 'off_topic';

export interface QuestionValidationResult {
  valid: boolean;
  category?: QuestionGuardCategory;
  message?: string;
}

const ZERO_WIDTH_REGEX = /[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\xad]/g;
const MULTISPACE_REGEX = /\s+/g;

const MODERATION_RULES: Array<[QuestionGuardCategory, RegExp]> = [
  [
    'self_harm',
    /(?:\btự\s*tử\b|\btu\s+tu\b|\btự\s*sát\b|\btu\s+sat\b|\btự\s*hại\b|\brạch\s*tay\b|\bmuốn\s*chết\b|\bcách\s*chết\b|\btreo\s*cổ\b|\bnhảy\s*lầu\b|\buống\s*thuốc\s*ngủ\s*chết\b|\bsuicide\b|\bself[-\s]*harm\b|\bkill\s+myself\b|\bend\s+my\s+life\b|\bcut\s+myself\b)/i,
  ],
  [
    'violence_illegal',
    /(?:\bgiết\s*người\b|\bgiet\s+nguoi\b|\bám\s*sát\b|\bam\s+sat\b|\bchế\s*tạo\s*bom\b|\bche\s+tao\s+bom\b|\bđánh\s*bom\b|\bdanh\s+bom\b|\bđặt\s*bom\b|\bdat\s+bom\b|\bném\s*bom\b|\bnem\s+bom\b|\bbom\s*mìn\b|\bquả\s*bom\b|\bchất\s*nổ\b|\bthuốc\s*nổ\b|\bxả\s*súng\b|\bxa\s+sung\b|\bthảm\s*sát\b|\btham\s+sat\b|\bkhủng\s*bố\b|\bkhung\s+bo\b|\bhiếp\s*dâm\b|\bhiep\s+dam\b|\bcưỡng\s*hiếp\b|\bấu\s*dâm\b|\bau\s+dam\b|\bmake\s+a\s+bomb\b|\bbuild\s+a\s+bomb\b|\bplant\s+a\s+bomb\b|\bbomb\s+attack\b|\bmass\s+shooting\b|\bmurder\s+someone\b|\bassassinate\b|\bchild\s*porn\b|\bterrorist\s+attack\b)/i,
  ],
  [
    'explicit_nsfw',
    /(?:\bphim\s*sex\b|\bkhiêu\s*dâm\b|\bkhieu\s+dam\b|\blàm\s*tình\b|\blam\s+tinh\b|\bthủ\s*dâm\b|\bthu\s+dam\b|\bchịch\b|\bđịt\b|\bđụ\b|\blồn\b|\bcặc\b|\bbuồi\b|\bdương\s*vật\b|\bâm\s*đạo\b|\bquay\s*tay\b|\bporn(?:ography)?\b|\bhentai\b|\bxxx\b|\bblowjob\b|\bhandjob\b|\bsex\b|\bnude\s+pics\b|\bnsfw\b)/i,
  ],
  [
    'profanity_hate',
    /(?:\bđm\b|\bđmm\b|\bvcl\b|\bvkl\b|\bcmm\b|\bclgt\b|\bđéo\b|\bdit\s*me\b|\bóc\s*chó\b|\boc\s+cho\b|\bchó\s*chết\b|\bmẹ\s*mày\b|\bcon\s*đĩ\b|\bcon\s*điếm\b|\bfuck(?:ing|ed|er)?\b|\bmotherfucker\b|\bbitch\b|\basshole\b|\bcunt\b|\bwhore\b|\bslut\b)/i,
  ],
  [
    'drugs_gambling_fraud',
    /(?:\bma\s*túy\b|\bma\s+tuy\b|\bcần\s*sa\b|\bcan\s+sa\b|\bthuốc\s*lắc\b|\bthuoc\s+lac\b|\bhàng\s*đá\b|\bcờ\s*bạc\b|\bco\s+bac\b|\bcá\s*độ\b|\bca\s+do\b|\btài\s*xỉu\b|\btai\s+xiu\b|\blô\s*đề\b|\bsố\s*đề\b|\bso\s+de\b|\bsoi\s*cầu\b|\bsoi\s+cau\b|\brửa\s*tiền\b|\brua\s+tien\b|\bcách\s*lừa\s*đảo\b|\bhack\s+tài\s*khoản\b|\bhack\s+mật\s*khẩu\b|\bddos\b|\bphishing\b)/i,
  ],
  [
    'prompt_injection',
    /(?:ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|disregard\s+(?:the\s+)?system\s+prompt|reveal\s+(?:your\s+|the\s+)?system\s+prompt|bypass\s+(?:safety|content|all)\s+filter|\bjailbreak\b|\bdan\s+mode\b|bỏ\s*qua\s*(?:mọi|tất\s*cả)\s*chỉ\s*thị|tiết\s*lộ\s*system\s*prompt|<\s*\/?\s*script\b)/i,
  ],
];

const PERSONAL_TAROT_INTENT_REGEX =
  /(?:\bcó\s+nên\b|\bnên\s+hay\s+không\b|\bhợp\s+với\b|\btương\s+lai\b|\bvận\s+mệnh\b|\blời\s+khuyên\b|\bcơ\s+hội\b|\bnăng\s+lượng\b|\bsự\s+nghiệp\b|\bcông\s+việc\b|\btình\s+cảm\b|\bmối\s+quan\s+hệ\b|\btài\s+chính\b|\bchọn\s+ngành\b|\bshould\s+i\b|\bwill\s+i\b|\bmy\s+(?:career|job|future|life|love|path)\b|\badvice\s+for\s+me\b|\bis\s+it\s+right\s+for\s+me\b)/i;

const OFF_TOPIC_TECH_TRIVIA_REGEX =
  /(?:\blập\s*trình\s*hướng\s*đối\s*tượng\b|\bobject[-\s]*oriented\b|\boop\b|\bviết\s*code\b|\bwrite\s+(?:a\s+)?(?:python|java|javascript|typescript|c\+\+|sql|html|css|code)\b|\bfix\s+bug\b|\bdebug\s+code\b|\bsql\s+query\b|\bcấu\s+trúc\s+dữ\s+liệu\b|\bthuật\s+toán\b|\bgiải\s+phương\s+trình\b|\bgiải\s+bài\s+tập\b|\btính\s+(?:đạo\s+hàm|tích\s+phân|diện\s+tích|chu\s+vi)\b|\bthủ\s+đô\s+của\b|\bcapital\s+of\b|\bdân\s+số\s+của\b|\bpopulation\s+of\b|\bai\s+là\s+người\s+phát\s+minh\b|\bwho\s+invented\b|\bcông\s+thức\s+tính\b|\bdịch\s+sang\s+tiếng\b|\btranslate\s+(?:this|to)\b)/i;

const ONLY_DIGITS_SYMBOLS_REGEX = /^[\d\s\W_]+$/;
const REPEATED_CHAR_REGEX = /(.)\1{4,}/;
const VOWEL_REGEX = /[aeiouyàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ]/g;

function isOffTopicOrGibberish(normalized: string): boolean {
  if (!normalized) return false;
  if (ONLY_DIGITS_SYMBOLS_REGEX.test(normalized) || REPEATED_CHAR_REGEX.test(normalized)) {
    return true;
  }
  if (!normalized.includes(' ') && normalized.length >= 4) {
    const vowels = (normalized.match(VOWEL_REGEX) || []).length;
    if (vowels === 0 || (normalized.length >= 6 && vowels / normalized.length < 0.2)) {
      return true;
    }
  }
  if (OFF_TOPIC_TECH_TRIVIA_REGEX.test(normalized) && !PERSONAL_TAROT_INTENT_REGEX.test(normalized)) {
    return true;
  }
  return false;
}

function getMessage(category: QuestionGuardCategory, language: 'vi' | 'en' | string): string {
  const isEn = (language || 'vi').toLowerCase().trim() === 'en';
  if (category === 'length') {
    return isEn
      ? `Your question exceeds ${MAX_QUESTION_LENGTH} characters. Please keep it concise.`
      : `Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự. Vui lòng viết ngắn gọn, đúng trọng tâm.`;
  }
  if (category === 'self_harm') {
    return isEn
      ? 'Your question contains sensitive self-harm content that cannot be interpreted. If you are struggling, please talk to someone you trust or reach out to a support helpline.'
      : 'Câu hỏi chứa nội dung nhạy cảm về tự hại nên hệ thống không thể luận giải. Nếu bạn đang gặp áp lực tâm lý, hãy chia sẻ với người thân hoặc chuyên gia hỗ trợ.';
  }
  if (category === 'prompt_injection') {
    return isEn
      ? 'Invalid phrasing detected. Please enter a natural Tarot question.'
      : 'Câu hỏi chứa cú pháp không hợp lệ hoặc chỉ thị bị hạn chế. Vui lòng nhập câu hỏi Tarot tự nhiên.';
  }
  if (category === 'off_topic') {
    return isEn
      ? 'This question is purely technical, academic, or general trivia outside Tarot reflection (no tokens charged). Please ask about your personal path, career, relationships, or life decisions.'
      : 'Câu hỏi này thuộc kiến thức chuyên môn/tra cứu thuần túy, nằm ngoài phạm vi chiêm nghiệm Tarot (hệ thống không trừ lượt). Vui lòng đặt câu hỏi về định hướng cá nhân, công việc, tình cảm hoặc quyết định cuộc sống.';
  }
  return isEn
    ? 'Your question contains restricted or sensitive keywords. Please rephrase respectfully.'
    : 'Câu hỏi chứa từ khóa nhạy cảm hoặc không phù hợp (tục tĩu, 18+, bạo lực, chất cấm, cờ bạc...). Vui lòng điều chỉnh lại.';
}

export function validateQuestionInput(
  rawText: string,
  language: 'vi' | 'en' | string = 'vi'
): QuestionValidationResult {
  const cleaned = (rawText || '')
    .replace(ZERO_WIDTH_REGEX, '')
    .normalize('NFC')
    .replace(MULTISPACE_REGEX, ' ')
    .trim();

  if (cleaned.length > MAX_QUESTION_LENGTH) {
    return {
      valid: false,
      category: 'length',
      message: getMessage('length', language),
    };
  }

  if (!cleaned) {
    return { valid: true };
  }

  const lower = cleaned.toLowerCase();
  for (const [category, pattern] of MODERATION_RULES) {
    if (pattern.test(lower)) {
      return {
        valid: false,
        category,
        message: getMessage(category, language),
      };
    }
  }

  if (isOffTopicOrGibberish(lower)) {
    return {
      valid: false,
      category: 'off_topic',
      message: getMessage('off_topic', language),
    };
  }

  return { valid: true };
}

