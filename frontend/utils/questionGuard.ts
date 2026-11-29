export const MAX_QUESTION_LENGTH = 500;

export type QuestionGuardCategory =
  | 'length'
  | 'self_harm'
  | 'violence_illegal'
  | 'explicit_nsfw'
  | 'profanity_hate'
  | 'drugs_gambling_fraud'
  | 'prompt_injection';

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

  return { valid: true };
}

