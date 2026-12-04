import React, { useState, useRef, useEffect } from 'react';
import { User, View, TarotCard } from '../../types';
import { api, resolveAssetUrl } from '../../api';
import { getCardBackdropTheme } from '../../utils/tarotBackdrop';
import { validateQuestionInput } from '../../utils/questionGuard';
import { useLanguage } from '../../contexts/LanguageContext';
import { PolicyTabId } from '../../utils/legalContent';
import ThemeLanguageControls from '../ThemeLanguageControls';
import SupportChatWidget from './SupportChatWidget';
import toast from 'react-hot-toast';
import { BrandIconMark } from '../common/BrandLogo';
import {
  Sparkles,
  Compass,
  Menu,
  Orbit,
  MessageSquareText,
  Sun,
  KeyRound,
  Volume2,
  ShieldCheck,
  QrCode,
  ArrowRight,
  ChevronDown,
  RotateCcw,
  Check,
  Layers,
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Loader2,
  Bot,
  AlertTriangle,
  Flame,
  Droplets,
  Wind,
  Mountain,
  Quote,
} from 'lucide-react';

interface LandingDemoViewProps {
  user: User | null;
  siteConfig?: { logo_url: string; site_title: string };
  onNavigateView: (view: View) => void;
  onOpenDrawer: () => void;
  onOpenAuth: () => void;
  onOpenPolicy: (slugOrTab?: PolicyTabId | string) => void;
  onActiveCardChange?: (card: TarotCard | null) => void;
}

const AMBIENT_PRESETS: Record<string, TarotCard> = {
  wheel: {
    name: 'Wheel of Fortune',
    img: 'm10.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Air',
    backdrop_url: '/tarot/backgrounds/10-wheel-of-fortune.webp',
  },
  magician: {
    name: 'The Magician',
    img: 'm01.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Air',
    backdrop_url: '/tarot/backgrounds/01-the-magician.webp',
  },
  empress: {
    name: 'The Empress',
    img: 'm03.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Earth',
    backdrop_url: '/tarot/backgrounds/03-the-empress.webp',
  },
  chariot: {
    name: 'The Chariot',
    img: 'm07.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Fire',
    backdrop_url: '/tarot/backgrounds/07-the-chariot.webp',
  },
  strength: {
    name: 'Strength',
    img: 'm08.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Fire',
    backdrop_url: '/tarot/backgrounds/08-strength.webp',
  },
  temperance: {
    name: 'Temperance',
    img: 'm14.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Fire',
    backdrop_url: '/tarot/backgrounds/14-temperance.webp',
  },
  world: {
    name: 'The World',
    img: 'm21.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Earth',
    backdrop_url: '/tarot/backgrounds/21-the-world.webp',
  },
  star: {
    name: 'The Star',
    img: 'm17.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Water',
    backdrop_url: '/tarot/backgrounds/17-the-star.webp',
  },
  priestess: {
    name: 'The High Priestess',
    img: 'm02.jpg',
    arcana: 'Major Arcana',
    Elemental: 'Water',
    backdrop_url: '/tarot/backgrounds/02-the-high-priestess.webp',
  },
};

type PreviewQuestionId = 'career_switch' | 'love_feelings' | 'finance_cash';
type ContactCategory = 'question' | 'payment_support' | 'complaint' | 'partnership';

interface PreviewPresetQuestion {
  id: PreviewQuestionId;
  domainVi: string;
  domainEn: string;
  questionVi: string;
  questionEn: string;
}

const PREVIEW_QUESTIONS: PreviewPresetQuestion[] = [
  {
    id: 'career_switch',
    domainVi: 'Sự nghiệp',
    domainEn: 'Career',
    questionVi: 'Có nên nhảy việc trong tháng này không?',
    questionEn: 'Should I switch jobs this month?',
  },
  {
    id: 'love_feelings',
    domainVi: 'Tình cảm',
    domainEn: 'Love',
    questionVi: 'Người ấy đang thực sự nghĩ gì về mối quan hệ này?',
    questionEn: 'What are their true feelings about this connection?',
  },
  {
    id: 'finance_cash',
    domainVi: 'Tài chính',
    domainEn: 'Finance',
    questionVi: 'Nên giữ tiền mặt an toàn hay đầu tư lúc này?',
    questionEn: 'Should I hold cash safely or invest right now?',
  },
];

interface PreviewCardData {
  id: string;
  name: string;
  arcanaLabel: string;
  imgPath: string;
  rawCard?: TarotCard;
  answerVi: Record<PreviewQuestionId, { verdict: string; detail: string; action: string }>;
  answerEn: Record<PreviewQuestionId, { verdict: string; detail: string; action: string }>;
  customVi: { detail: string; action: string };
  customEn: { detail: string; action: string };
}

const PREVIEW_CARDS: PreviewCardData[] = [
  {
    id: 'chariot',
    name: 'The Chariot',
    arcanaLabel: 'VII • Major Arcana',
    imgPath: '/tarot/cards/m07.jpg',
    answerVi: {
      career_switch: {
        verdict: 'Định hướng cho câu hỏi nhảy việc: Khả thi nếu đã có bến đỗ rõ ràng.',
        detail:
          'The Chariot ủng hộ sự bứt phá có kỷ luật. Nếu tháng này bạn đã cầm chắc lời mời mới với lộ trình thăng tiến rõ, hãy dứt khoát tiến bước; ngược lại tránh nghỉ ngang theo cảm tính.',
        action: 'Chốt 2 tiêu chí bắt buộc của môi trường mới trước khi nộp đơn.',
      },
      love_feelings: {
        verdict: 'Định hướng cho suy nghĩ của người ấy: Muốn tiến triển nhưng còn dè chừng.',
        detail:
          'Người ấy có động lực gắn kết với bạn, song đang tự kiểm soát cảm xúc để không đánh mất nhịp cân bằng cá nhân. Sự rõ ràng từ phía bạn sẽ tháo gỡ khoảng cách hiện tại.',
        action: 'Chủ động mở một cuộc trò chuyện thẳng thắn, ngắn gọn trong tuần này.',
      },
      finance_cash: {
        verdict: 'Định hướng dòng tiền: Giữ tay lái chặt, ưu tiên mục tiêu thanh khoản.',
        detail:
          'The Chariot khuyên chia vốn theo lộ trình kiểm soát được thay vì dồn hết một lượt. Nếu đầu tư lúc này, chỉ dùng phần vốn nhàn rỗi có điểm cắt lỗ cụ thể.',
        action: 'Khóa tỷ lệ quỹ dự phòng 6 tháng trước khi giải ngân bất kỳ khoản mới nào.',
      },
    },
    answerEn: {
      career_switch: {
        verdict: 'Aligned take on switching jobs: Move only with a locked target.',
        detail:
          'The Chariot rewards focused momentum. If you already hold a clear offer with stronger ownership, step forward decisively; avoid quitting without a structured landing.',
        action: 'Write down two non-negotiable role criteria before handing in notice.',
      },
      love_feelings: {
        verdict: 'On their feelings right now: Drawn toward you, yet pacing themselves.',
        detail:
          'They genuinely want forward movement, while carefully guarding personal boundaries so things do not spiral too fast. Calm clarity from you reduces their hesitation.',
        action: 'Initiate an open, low-pressure check-in this week.',
      },
      finance_cash: {
        verdict: 'On cash vs. investing: Steer with disciplined risk caps.',
        detail:
          'The Chariot favors deliberate control over rushing into volatility. Keep core liquidity intact and deploy only surplus capital into positions with clear exit rules.',
        action: 'Ring-fence 6 months of runway cash before committing new funds.',
      },
    },
    customVi: {
      detail:
        'Khi đối diện câu hỏi bạn vừa nêu, The Chariot đại diện cho ý chí tập trung và sự chủ động kiểm soát tình huống. Hãy xác định rõ một mục tiêu ưu tiên nhất trước khi hành động.',
      action: 'Chốt một bước đi cụ thể có tiêu chí đo lường rõ ràng trong 48 giờ tới.',
    },
    customEn: {
      detail:
        'Facing the question you asked, The Chariot signals focused willpower and decisive steering. Clarify your single top priority before committing momentum.',
      action: 'Define one concrete, measurable next step within the next 48 hours.',
    },
  },
  {
    id: 'strength',
    name: 'Strength',
    arcanaLabel: 'VIII • Major Arcana',
    imgPath: '/tarot/cards/m08.jpg',
    answerVi: {
      career_switch: {
        verdict: 'Định hướng cho câu hỏi nhảy việc: Chưa nên vội trong tuần này.',
        detail:
          'Strength cho thấy bạn đang chịu áp lực tâm lý tại chỗ cũ nhiều hơn là thiếu cơ hội. Hãy dùng bản lĩnh điềm tĩnh để đàm phán lại quyền lợi hoặc chuẩn bị hồ sơ kỹ lưỡng thêm vài tuần.',
        action: 'Tách cảm xúc mệt mỏi nhất thời khỏi quyết định chuyển việc dài hạn.',
      },
      love_feelings: {
        verdict: 'Định hướng cho suy nghĩ của người ấy: Trân trọng sự ấm áp và kiên nhẫn của bạn.',
        detail:
          'Họ nhìn thấy ở bạn sự chín chắn và cảm giác an toàn. Dù bên ngoài ít thể hiện bằng lời nói hoa mỹ, tình cảm bên trong có nền tảng tin cậy rất vững.',
        action: 'Duy trì nhịp quan tâm nhẹ nhàng, tránh ép họ phải trả lời ngay lập tức.',
      },
      finance_cash: {
        verdict: 'Định hướng dòng tiền: Kiên định giữ tiền mặt, tránh FOMO thị trường.',
        detail:
          'Sức mạnh lớn nhất lúc này là khả năng đứng vững trước tin đồn tăng giảm ngắn hạn. Giữ tiền mặt hoặc kênh an toàn giúp bạn chủ động nắm bắt cơ hội tốt hơn sau này.',
        action: 'Chờ qua nhịp biến động hiện tại tối thiểu 2 tuần trước khi xuống tiền.',
      },
    },
    answerEn: {
      career_switch: {
        verdict: 'Aligned take on switching jobs: Pause reactivity before leaping.',
        detail:
          'Strength points to present fatigue rather than a closed path. Use calm leverage to renegotiate scope first or quietly polish interviews so you leave from strength, not burnout.',
        action: 'Separate temporary workplace friction from your 12-month career trajectory.',
      },
      love_feelings: {
        verdict: 'On their feelings right now: Quietly anchored and comforted by you.',
        detail:
          'They respect your composure and emotional warmth even if they express it subtly. The bond carries steady trust rather than dramatic highs and lows.',
        action: 'Keep showing consistent warmth without pressuring an immediate label.',
      },
      finance_cash: {
        verdict: 'On cash vs. investing: Favor cash resilience over FOMO.',
        detail:
          'True financial strength now means resisting short-term hype. Holding cash reserves protects optionality until pricing and conviction align.',
        action: 'Wait out immediate market noise before allocating fresh capital.',
      },
    },
    customVi: {
      detail:
        'Với vấn đề bạn vừa đặt ra, Strength khuyên bạn ưu tiên sự điềm tĩnh và nội lực bền bỉ thay vì phản ứng vội vàng. Giữ tâm lý vững vàng sẽ giúp bạn xoay chuyển tình thế nhẹ nhàng.',
      action: 'Dành một khoảng lặng quan sát toàn cảnh trước khi đưa ra câu trả lời chính thức.',
    },
    customEn: {
      detail:
        'In response to your question, Strength highlights calm inner composure over reactive haste. Patience gives you steadier leverage than forcing an immediate showdown.',
      action: 'Take quiet space to observe the full picture before locking in your answer.',
    },
  },
  {
    id: 'temperance',
    name: 'Temperance',
    arcanaLabel: 'XIV • Major Arcana',
    imgPath: '/tarot/cards/m14.jpg',
    answerVi: {
      career_switch: {
        verdict: 'Định hướng cho câu hỏi nhảy việc: Chuyển giao từng bước thay vì cắt đột ngột.',
        detail:
          'Temperance báo hiệu giai đoạn pha trộn kỹ năng cũ với hướng đi mới. Tháng này hợp để phỏng vấn thăm dò, xây cầu nối và chốt thời điểm bàn giao êm đẹp vào cuối chu kỳ.',
        action: 'Lên mốc ngày chuyển giao cụ thể trong 30 đến 45 ngày tới.',
      },
      love_feelings: {
        verdict: 'Định hướng cho suy nghĩ của người ấy: Tìm kiếm sự đồng điệu bền lâu.',
        detail:
          'Người ấy đang quan sát xem hai người có hòa hợp được nhịp sống và cách giải quyết bất đồng hay không. Không có sự lạnh nhạt, chỉ là họ muốn đi chậm mà chắc.',
        action: 'Cùng chia sẻ kỳ vọng thực tế của cả hai về thời gian bên nhau.',
      },
      finance_cash: {
        verdict: 'Định hướng dòng tiền: Phân bổ cân bằng, không tất tay một bên.',
        detail:
          'Không cần chọn cực đoan giữ hết tiền mặt hay đổ hết vào rủi ro. Temperance gợi ý chia tỷ lệ an toàn và đầu tư đều đặn theo từng đợt nhỏ (DCA).',
        action: 'Thiết lập tỷ lệ phân bổ an toàn và tăng trưởng phù hợp khẩu vị cá nhân.',
      },
    },
    answerEn: {
      career_switch: {
        verdict: 'Aligned take on switching jobs: Bridge smoothly rather than rushing.',
        detail:
          'Temperance favors a measured transition while blending your existing strengths with a healthier team culture. Use this month to interview selectively and align clean timing.',
        action: 'Map a calm 30 to 45 day transition timeline instead of an abrupt exit.',
      },
      love_feelings: {
        verdict: 'On their feelings right now: Seeking steady, sustainable harmony.',
        detail:
          'They are evaluating long-term compatibility in everyday rhythm and conflict style. Their measured pace reflects care for durability, not disinterest.',
        action: 'Share honest expectations around pacing and mutual space.',
      },
      finance_cash: {
        verdict: 'On cash vs. investing: Rebalance thoughtfully instead of going all-in.',
        detail:
          'Temperance discourages extremes. Pair an intact cash buffer with gradual, scheduled entries so neither inflation nor volatility catches you off guard.',
        action: 'Split reserves deliberately between liquid safety and staged allocation.',
      },
    },
    customVi: {
      detail:
        'Đặt trong câu hỏi của bạn, Temperance mang thông điệp điều tiết nhịp độ và tìm điểm cân bằng hài hòa. Đừng ép kết quả ngay lập tức; sự phối hợp từng bước sẽ đem lại độ bền cao hơn.',
      action: 'Chia nhỏ quyết định thành 2 đến 3 mốc thử nghiệm an toàn để vừa đi vừa điều chỉnh.',
    },
    customEn: {
      detail:
        'For the question you asked, Temperance encourages measured pacing and thoughtful integration rather than forcing an all-or-nothing outcome today.',
      action: 'Break your next step into two small, low-risk checkpoints and adjust as clarity emerges.',
    },
  },
];

function buildPreviewCardFromDeck(card: any): PreviewCardData {
  const curated = PREVIEW_CARDS.find(
    (p) => p.name.toLowerCase() === String(card?.name || '').trim().toLowerCase()
  );
  const rawCard: TarotCard = {
    name: card.name,
    img: card.img,
    number: card.number,
    arcana: card.arcana,
    suit: card.suit,
    Elemental: card.Elemental,
    keywords: Array.isArray(card.keywords) ? card.keywords : undefined,
    backdrop_url: card.backdrop_url,
  };
  if (curated) {
    return { ...curated, rawCard };
  }

  const keywords: string[] = Array.isArray(card?.keywords) ? card.keywords.slice(0, 3) : [];
  const lightMeanings: string[] = Array.isArray(card?.meanings?.light) ? card.meanings.light : [];
  const fortunes: string[] = Array.isArray(card?.fortune_telling) ? card.fortune_telling : [];
  const kwText = keywords.length > 0 ? keywords.join(', ') : 'clarity, awareness, alignment';
  const focusEn = lightMeanings[0] || fortunes[0] || 'Cultivating mindful clarity in your next step';
  const subEn = lightMeanings[1] || fortunes[1] || 'Aligning daily actions with your deeper intent';
  const arcanaText = card?.arcana || (card?.suit ? `Minor Arcana • ${card.suit}` : 'Tarot Archetype');
  const arcanaLabel = card?.number ? `${card.number} • ${arcanaText}` : arcanaText;

  return {
    id: String(card?.img || card?.name || Math.random()).replace(/\.[^.]+$/, ''),
    name: card?.name || 'Tarot Card',
    arcanaLabel,
    imgPath: `/tarot/cards/${card?.img || 'm00.jpg'}`,
    rawCard,
    answerVi: {
      career_switch: {
        verdict: `Thông điệp ${card.name} cho sự nghiệp: Tập trung vào "${kwText}".`,
        detail: `${card.name} (${arcanaLabel}) phản chiếu năng lượng "${focusEn}". Khi cân nhắc chuyển hướng công việc tháng này, hãy đối chiếu cơ hội mới với giá trị cốt lõi và lộ trình phát triển dài hạn thay vì quyết định vội.`,
        action: 'Liệt kê 3 điều kiện ưu tiên nhất của công việc mới trước khi chốt quyết định.',
      },
      love_feelings: {
        verdict: `Thông điệp ${card.name} về tình cảm: Gợi mở sự thấu hiểu qua "${kwText}".`,
        detail: `${card.name} cho thấy đối phương đang bị chi phối bởi trạng thái "${focusEn}" và "${subEn}". Sự chân thành nhẹ nhàng sẽ giúp hai bạn đọc đúng tín hiệu của nhau.`,
        action: 'Dành một cuộc trò chuyện cởi mở, lắng nghe nhiều hơn phán đoán trong tuần này.',
      },
      finance_cash: {
        verdict: `Thông điệp ${card.name} về tài chính: Cân bằng dựa trên "${kwText}".`,
        detail: `Dưới góc nhìn của ${card.name}, dòng tiền nên ưu tiên tính chủ động ("${focusEn}"). Tránh giải ngân theo hiệu ứng đám đông khi chưa kiểm tra kỹ thanh khoản và mức chịu rủi ro.`,
        action: 'Chia nhỏ ngân sách theo tỷ lệ an toàn và giữ quỹ dự phòng ổn định.',
      },
    },
    answerEn: {
      career_switch: {
        verdict: `${card.name} on your career move: Anchored in ${kwText}.`,
        detail: `${card.name} (${arcanaLabel}) highlights "${focusEn}". Before switching roles this month, weigh long-term growth and daily alignment rather than reacting to short-term pressure.`,
        action: 'Define your top three non-negotiables for the next role before committing.',
      },
      love_feelings: {
        verdict: `${card.name} on their feelings: Centered around ${kwText}.`,
        detail: `${card.name} reflects "${focusEn}" alongside "${subEn}". Honest, unhurried communication helps both of you see where the connection truly stands.`,
        action: 'Share a calm, genuine check-in without forcing an immediate label.',
      },
      finance_cash: {
        verdict: `${card.name} on finances: Guided by ${kwText}.`,
        detail: `${card.name} points toward "${focusEn}". Keep your liquidity buffer intact and deploy capital in measured steps rather than all at once.`,
        action: 'Review your reserve ratio before entering any new commitment.',
      },
    },
    customVi: {
      detail: `${card.name} mang năng lượng "${kwText}" (${focusEn}). Hãy quan sát tình huống hiện tại một cách điềm tĩnh và ưu tiên bước đi có kiểm soát.`,
      action: 'Chọn một hành động nhỏ, rõ ràng có thể thực hiện ngay trong 48 giờ tới.',
    },
    customEn: {
      detail: `${card.name} brings the energy of ${kwText} (${focusEn}). Step back, observe the pattern clearly, and choose a measured next move.`,
      action: 'Commit to one concrete, low-friction step within the next 48 hours.',
    },
  };
}

function pickRandomPreviewCards(deck: any[], excludeImgPaths: string[] = []): PreviewCardData[] {
  if (!deck || deck.length < 3) return PREVIEW_CARDS;
  const excludeSet = new Set(excludeImgPaths);
  const freshPool = deck.filter((c) => !excludeSet.has(`/tarot/cards/${c.img}`));
  const source = freshPool.length >= 3 ? [...freshPool] : [...deck];
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [source[i], source[j]] = [source[j], source[i]];
  }
  return source.slice(0, 3).map(buildPreviewCardFromDeck);
}

function replacePreviewSlot(
  slotIdx: number,
  deck: any[],
  currentCards: PreviewCardData[]
): PreviewCardData[] {
  if (!deck || deck.length < 4) return currentCards;
  const usedImgs = new Set(currentCards.map((c) => c.imgPath));
  const pool = deck.filter((c) => !usedImgs.has(`/tarot/cards/${c.img}`));
  const source = pool.length > 0 ? pool : deck;
  const picked = source[Math.floor(Math.random() * source.length)];
  const next = [...currentCards];
  next[slotIdx] = buildPreviewCardFromDeck(picked);
  return next;
}

export const LandingDemoView: React.FC<LandingDemoViewProps> = ({
  user,
  siteConfig,
  onNavigateView,
  onOpenDrawer,
  onOpenAuth,
  onOpenPolicy,
  onActiveCardChange,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [selectedQuestionId, setSelectedQuestionId] = useState<PreviewQuestionId>('career_switch');
  const [customPreviewQuestion, setCustomPreviewQuestion] = useState('');
  const [fullDeck, setFullDeck] = useState<any[]>([]);
  const [previewCards, setPreviewCards] = useState<PreviewCardData[]>(PREVIEW_CARDS);
  const [selectedPreviewIdx, setSelectedPreviewIdx] = useState<number | null>(1);
  const [ambientKey, setAmbientKey] = useState<string>('wheel');
  const [selectedPreviewRawCard, setSelectedPreviewRawCard] = useState<TarotCard | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const needsShuffleRef = useRef<boolean>(false);
  const pendingSlotRefreshRef = useRef<Set<number>>(new Set());
  const slotTimersRef = useRef<Record<number, number>>({});
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);
  const [packageSelectorHidden, setPackageSelectorHidden] = useState(true);
  const [freeReadingsLimit, setFreeReadingsLimit] = useState(3);

  // Public contact metadata loaded from backend Admin config
  const [contactInfo, setContactInfo] = useState({
    contact_support_email: 'support@tarottalk.vn',
    contact_phone: '1900 6868',
    contact_address: 'TP. Hồ Chí Minh, Việt Nam',
    contact_hours: '08:30 - 22:00 (T2 - CN)',
    contact_facebook: '',
  });

  // Contact / Complaint form state
  const [contactCategory, setContactCategory] = useState<ContactCategory>('question');
  const [contactName, setContactName] = useState(user?.full_name || user?.username || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<{
    id: number;
    emailNotified: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    api
      .getPublicContactInfo()
      .then((res) => {
        setContactInfo((prev) => ({
          ...prev,
          contact_support_email: res.contact_support_email || prev.contact_support_email,
          contact_phone: res.contact_phone || prev.contact_phone,
          contact_address: res.contact_address || prev.contact_address,
          contact_hours: res.contact_hours || prev.contact_hours,
          contact_facebook: res.contact_facebook || '',
        }));
      })
      .catch(() => {
        // Silent fallback to defaults if offline
      });

    api
      .getSiteConfig()
      .then((cfg: any) => {
        if (typeof cfg?.package_selector_hidden_by_default === 'boolean') {
          setPackageSelectorHidden(cfg.package_selector_hidden_by_default);
        }
        if (typeof cfg?.free_readings_limit === 'number' && cfg.free_readings_limit > 0) {
          setFreeReadingsLimit(cfg.free_readings_limit);
        }
      })
      .catch(() => {
        // Keep safe defaults
      });

    api
      .getTarotDeck()
      .then((res) => {
        if (Array.isArray(res?.cards) && res.cards.length >= 3) {
          setFullDeck(res.cards);
          setPreviewCards(pickRandomPreviewCards(res.cards));
        }
      })
      .catch(() => {
        // Keep curated fallback cards if offline
      });

    const onConfigUpdated = (ev: any) => {
      if (typeof ev?.detail?.package_selector_hidden_by_default === 'boolean') {
        setPackageSelectorHidden(ev.detail.package_selector_hidden_by_default);
      }
    };
    window.addEventListener('tarot:site-config-updated', onConfigUpdated);
    return () => {
      window.removeEventListener('tarot:site-config-updated', onConfigUpdated);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      Object.values(slotTimersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Synchronize shared AmbientCardBackdrop with active section & card interaction
  const activeAmbientCard = selectedPreviewRawCard || AMBIENT_PRESETS[ambientKey] || AMBIENT_PRESETS.wheel;
  const activeAmbientTheme = getCardBackdropTheme(activeAmbientCard);

  useEffect(() => {
    onActiveCardChange?.(activeAmbientCard);
  }, [activeAmbientCard, onActiveCardChange]);

  useEffect(() => {
    return () => {
      onActiveCardChange?.(null);
    };
  }, [onActiveCardChange]);

  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-ambient-section]'));
    if (sections.length === 0) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const preset = (entry.target as HTMLElement).dataset.ambientSection;
            if (preset && AMBIENT_PRESETS[preset]) {
              setAmbientKey(preset);
            }
          }
        }
      },
      { root, rootMargin: '-32% 0px -32% 0px', threshold: 0 }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
    return () => sectionObserver.disconnect();
  }, []);

  const rawSiteTitle = (siteConfig?.site_title || '').trim();
  const brandName =
    !rawSiteTitle || /tarot\s*talk/i.test(rawSiteTitle)
      ? 'Chatbot Tarot'
      : rawSiteTitle.split(/\s-\s|\u2013|\u2014/)[0].trim();
  const cardBackUrl = resolveAssetUrl('/tarot/mat_sau.png');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ x: nx * 10, y: ny * -8 });
  };

  const resetHeroTilt = () => setHeroTilt({ x: 0, y: 0 });

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingContact) return;

    if (!contactName.trim() || !contactEmail.trim() || !contactSubject.trim() || !contactMessage.trim()) {
      toast.error(
        isEn
          ? 'Please complete all required fields.'
          : 'Vui lòng điền đầy đủ họ tên, email, tiêu đề và nội dung.'
      );
      return;
    }

    setIsSubmittingContact(true);
    try {
      const res = await api.submitPublicContact({
        name: contactName.trim(),
        email: contactEmail.trim(),
        category: contactCategory,
        subject: contactSubject.trim(),
        message: contactMessage.trim(),
        language,
      });
      setSubmittedTicket({
        id: res.ticket_id,
        emailNotified: res.email_notified,
        message: res.message,
      });
      setContactSubject('');
      setContactMessage('');
      toast.success(res.message);
    } catch (err: any) {
      toast.error(err?.message || (isEn ? 'Failed to submit request.' : 'Gửi yêu cầu thất bại.'));
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const selectedPresetQuestion =
    PREVIEW_QUESTIONS.find((q) => q.id === selectedQuestionId) || PREVIEW_QUESTIONS[0];
  const trimmedCustomQuestion = customPreviewQuestion.trim();
  const customQuestionCheck = trimmedCustomQuestion
    ? validateQuestionInput(trimmedCustomQuestion, language)
    : { valid: true };
  const activePreviewQuestion = isEn
    ? selectedPresetQuestion.questionEn
    : selectedPresetQuestion.questionVi;

  const handleLaunchCustomReading = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customQuestionCheck.valid) return;
    if (trimmedCustomQuestion) {
      try {
        sessionStorage.setItem('tarot_prefill_question', trimmedCustomQuestion);
      } catch {
        // Ignore storage errors
      }
    }
    onNavigateView('chat');
  };

  const contactCategories: Array<{ id: ContactCategory; vi: string; en: string }> = [
    { id: 'question', vi: 'Thắc mắc dịch vụ', en: 'General Inquiry' },
    { id: 'payment_support', vi: 'Hỗ trợ SePay QR', en: 'Payment Support' },
    { id: 'complaint', vi: 'Khiếu nại', en: 'Complaint' },
    { id: 'partnership', vi: 'Góp ý & Hợp tác', en: 'Partnership' },
  ];

  const faqItems = isEn
    ? [
        {
          q: 'How does Tarot Talk keep interpretations tied to my question?',
          a: 'Every 3-card spread embeds your exact context and domain into structured guidance across Overview, Past, Present, Future, and Concrete Action Steps, while filtering sensitive prompts before any token is spent.',
        },
        {
          q: 'What is the difference between Tarot Tokens and Personal Key (BYOK)?',
          a: 'System Tokens charge strictly by real BPE input/output usage and can be topped up instantly 24/7 via SePay VietQR. In BYOK mode, you paste your own Gemini or OpenAI key into browser session storage (cleared when the tab closes) and draw spreads with zero system token cost.',
        },
        {
          q: 'Can I experience Tarot readings for free first?',
          a: `Yes. Every new account receives bonus credits enough for ${freeReadingsLimit} free 3-card readings (plus 1 free Daily Oracle pull every day at 00:00 UTC+7). From the 4th reading onward if credits run out, you can transfer via VietQR or use your own BYOK API key.`,
        },
        {
          q: 'How do complaints or support requests reach Admin?',
          a: 'Any inquiry or complaint submitted in the Contact section below is saved immediately with a tracking number and forwarded automatically to the administrator inbox with direct reply support.',
        },
      ]
    : [
        {
          q: 'Tarot Talk làm sao để AI trả lời sát đúng câu hỏi của tôi?',
          a: 'Hệ thống gắn trực tiếp câu hỏi và lĩnh vực của bạn vào từng phần Tổng quan, 3 lá bài chi tiết và Khuyến nghị hành động, đồng thời kiểm duyệt từ khóa nhạy cảm trước khi gọi AI để giữ trải bài an toàn và đúng trọng tâm.',
        },
        {
          q: 'Dùng Token hệ thống khác gì với Key Cá Nhân (BYOK)?',
          a: 'Năng lượng Token trừ phí theo lượng từ thực tế (hệ thống tự điều phối key ổn định và nạp tự động 24/7 qua mã SePay VietQR). Nếu chọn Key Cá Nhân (BYOK), bạn dùng trực tiếp Gemini hoặc OpenAI Key của riêng mình (lưu tạm trong sessionStorage, tự xóa khi đóng tab) với chi phí hệ thống bằng 0.',
        },
        {
          q: 'Tôi có thể trải nghiệm miễn phí trước khi cần nạp tiền không?',
          a: `Có. Tài khoản mới được tặng sẵn điểm đủ cho ${freeReadingsLimit} lần trải bài 3 lá miễn phí (kèm 1 Quẻ Ngày Mới mỗi ngày lúc 00:00). Từ lần thứ 4 trở đi nếu hết điểm, hệ thống sẽ hiện thông báo nạp tiền chuyển khoản đổi điểm theo nhu cầu hoặc dùng Key cá nhân (BYOK).`,
        },
        {
          q: 'Khiếu nại thanh toán hoặc góp ý gửi qua mục Liên Hệ sẽ xử lý thế nào?',
          a: 'Mọi khiếu nại và câu hỏi gửi tại mục Liên Hệ bên dưới được lưu mã phiếu tức thì vào hệ thống và tự động gửi email thông báo tới Quản trị viên để phản hồi qua email của bạn.',
        },
      ];

  const revealedPreviewCard =
    selectedPreviewIdx !== null ? previewCards[selectedPreviewIdx] || null : null;

  const handleResetAndShufflePreview = () => {
    setSelectedPreviewIdx(null);
    setSelectedPreviewRawCard(null);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    if (fullDeck.length >= 3) {
      needsShuffleRef.current = true;
      resetTimerRef.current = window.setTimeout(() => {
        if (!needsShuffleRef.current) return;
        needsShuffleRef.current = false;
        setPreviewCards((prev) =>
          pickRandomPreviewCards(
            fullDeck,
            prev.map((c) => c.imgPath)
          )
        );
      }, 380);
    }
  };

  const heroHeading = isEn
    ? 'Read the pattern behind your question.'
    : 'Soi sáng lựa chọn từ 78 lá bài.';

  return (
    <div
      ref={scrollContainerRef}
      className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-y-contain scroll-smooth bg-transparent text-[#1e1435] dark:text-[#f2ede4] transition-colors duration-300 relative"
    >
      {/* Subtle Architectural Celestial Dot Grid (zero blur cost, synchronized across whole scroll view) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.045] dark:opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Floating Editorial Navigation */}
      <header className="sticky top-0 z-40 pt-[max(env(safe-area-inset-top),0.5rem)] px-3 sm:px-6 pb-2">
        <div className="max-w-7xl mx-auto rounded-2xl border border-[#e2d6bc]/80 dark:border-white/12 bg-[#fbf9f4]/86 dark:bg-[#0d0b16]/82 backdrop-blur-xl px-2.5 sm:px-5 py-2 flex items-center justify-between gap-2 shadow-[0_12px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.42)]">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label={isEn ? 'Open navigation menu' : 'Mở menu'}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] hover:border-amber-600/50 dark:hover:border-[#d4af5a]/50 flex items-center justify-center text-[#1e1435] dark:text-[#f2ede4] cursor-pointer transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl border border-[#d4af5a]/45 bg-[#141220] flex items-center justify-center text-[#d4af5a] shrink-0">
                <BrandIconMark className="w-6 h-6" />
              </div>
              <div className="hidden sm:block min-w-0">
                <span className="font-serif font-bold text-sm sm:text-lg tracking-tight block truncate">
                  {brandName}
                </span>
                <span className="hidden md:block text-[10px] uppercase tracking-[0.18em] text-[#5e5374] dark:text-[#b4adc2]">
                  {isEn ? '78-Card Celestial Studio' : 'Không Gian Tarot 3D'}
                </span>
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {[
              { id: 'landing-preview', label: isEn ? 'Live Try' : 'Rút Thử' },
              { id: 'landing-showcase', label: isEn ? 'Inside Dome' : 'Không Gian 3D' },
              {
                id: 'landing-pricing',
                label: packageSelectorHidden
                  ? isEn
                    ? `${freeReadingsLimit} Free Uses`
                    : `Miễn Phí ${freeReadingsLimit} Lần`
                  : isEn
                  ? 'Energy Plans'
                  : 'Gói Năng Lượng',
              },
              { id: 'landing-contact', label: isEn ? 'Contact' : 'Liên Hệ' },
              { id: 'landing-faq', label: 'FAQ' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeLanguageControls compact />

            {!user && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:inline-flex min-h-[44px] px-4 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] items-center cursor-pointer transition-colors"
              >
                {isEn ? 'Sign In' : 'Đăng Nhập'}
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigateView('chat')}
              className="relative overflow-hidden landing-btn-shimmer min-h-[44px] px-3 sm:px-5 rounded-xl border border-amber-700/30 dark:border-[#d4af5a]/50 bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] hover:opacity-90 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap"
            >
              <span>{isEn ? 'Read Now' : 'Trải Bài'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Asymmetric Editorial Hero synchronized with AmbientCardBackdrop */}
      <section data-ambient-section="wheel" className="relative z-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 z-0">
          {/* Lightweight twinkling stardust nodes */}
          <span
            className="hidden sm:block absolute top-[20%] left-[12%] w-1.5 h-1.5 rounded-full bg-amber-500/70 dark:bg-[#d4af5a] animate-star-twinkle"
            style={{ animationDuration: '3.2s' }}
          />
          <span
            className="hidden sm:block absolute top-[34%] left-[42%] w-1 h-1 rounded-full bg-amber-500/60 dark:bg-[#d4af5a] animate-star-twinkle"
            style={{ animationDuration: '4.4s', animationDelay: '0.8s' }}
          />
          <span
            className="hidden sm:block absolute bottom-[24%] right-[16%] w-1.5 h-1.5 rounded-full bg-amber-500/65 dark:bg-[#d4af5a] animate-star-twinkle"
            style={{ animationDuration: '3.9s', animationDelay: '1.3s' }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-24 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-700/25 dark:border-[#d4af5a]/35 bg-[#fbf9f4]/75 dark:bg-[#0d0b16]/65 backdrop-blur-md text-amber-800 dark:text-[#d4af5a] text-xs font-medium">
              <Orbit className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isEn
                  ? '3D 78-Card Dome & Grounded AI Reader'
                  : 'Vòm cầu 78 lá 3D & Luận giải chuẩn ngữ cảnh'}
              </span>
            </div>

            <h1 className="font-serif font-bold text-[34px] sm:text-5xl lg:text-[56px] leading-[1.1] tracking-tight max-w-[19ch] text-[#1e1435] dark:text-[#f2ede4]">
              {heroHeading}
            </h1>

            <p className="text-sm sm:text-lg leading-relaxed text-[#5e5374] dark:text-[#b4adc2] max-w-[54ch]">
              {isEn
                ? 'Draw three cards inside a fluid 3D cosmic sphere or swipeable ribbon. Get structured, question-specific Rider-Waite guidance with follow-up dialogue and personal API key support.'
                : 'Xoay chạm vòm cầu 78 lá bài chuẩn Rider-Waite, nhận luận giải bám sát từng chi tiết câu hỏi của bạn theo cấu trúc Tổng quan, Quá khứ, Hiện tại, Tương lai và hành động thực tế.'}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateView('chat')}
                className="relative overflow-hidden landing-btn-shimmer min-h-[48px] px-6 rounded-xl border border-amber-700/30 dark:border-[#d4af5a]/60 bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform hover:-translate-y-0.5 shadow-lg"
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Enter 3D Tarot Dome' : 'Vào Vòm Cầu 3D Ngay'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateView('daily')}
                className="min-h-[48px] px-6 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white/80 dark:bg-white/[0.04] hover:border-amber-700/50 dark:hover:border-[#d4af5a]/50 text-[#1e1435] dark:text-[#f2ede4] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Sun className="w-4 h-4 text-amber-600 dark:text-[#d4af5a] shrink-0" />
                <span>{isEn ? 'Draw Free Daily Card' : 'Rút Quẻ Ngày Mới Miễn Phí'}</span>
              </button>
            </div>

            <dl className="pt-5 border-t border-[#e2d6bc] dark:border-white/10 grid grid-cols-3 gap-3 sm:gap-4 max-w-xl">
              <div>
                <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                  {isEn ? 'Arcana Deck' : 'Bộ Bài Chuẩn'}
                </dt>
                <dd className="font-serif font-bold text-lg sm:text-2xl mt-0.5 text-[#1e1435] dark:text-[#f2ede4]">
                  78 {isEn ? 'Cards' : 'Lá'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                  {isEn ? '3-Card Trial' : 'Trải Nghiệm Mới'}
                </dt>
                <dd className="font-serif font-bold text-lg sm:text-2xl mt-0.5 text-amber-700 dark:text-[#d4af5a]">
                  {isEn ? `${freeReadingsLimit} Free` : `${freeReadingsLimit} Lần Free`}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                  {isEn ? 'BYOK Option' : 'Key Cá Nhân'}
                </dt>
                <dd className="font-serif font-bold text-lg sm:text-2xl mt-0.5 text-[#1e1435] dark:text-[#f2ede4]">
                  0 {isEn ? 'Fee' : 'Phí'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right 5 cols: 3 Dignified Hero Cards synced live with AmbientCardBackdrop */}
          <div
            onMouseMove={handleHeroMove}
            onMouseLeave={resetHeroTilt}
            className="lg:col-span-5 relative flex flex-col items-center justify-center py-4 sm:py-8 gap-4"
          >
            <div
              className="relative w-full max-w-[330px] sm:max-w-[380px] h-[300px] sm:h-[385px] flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                transform: `perspective(1100px) rotateY(${heroTilt.x}deg) rotateX(${heroTilt.y}deg)`,
              }}
            >
              {/* Slow Rotating Celestial Orbit Geometry */}
              <div className="pointer-events-none absolute w-64 h-64 sm:w-84 sm:h-84 rounded-full border border-dashed border-amber-700/25 dark:border-[#d4af5a]/30 landing-orbit-spin" />
              <div className="pointer-events-none absolute w-52 h-52 sm:w-68 sm:h-68 rounded-full border border-amber-700/15 dark:border-[#d4af5a]/20 bg-radial from-amber-500/15 via-purple-600/10 to-transparent" />

              {/* Left Card: The Magician */}
              <button
                type="button"
                onMouseEnter={() => setAmbientKey('magician')}
                onFocus={() => setAmbientKey('magician')}
                onClick={() => setAmbientKey('magician')}
                aria-label="The Magician"
                className="landing-float-left absolute left-2 sm:left-3 top-9 w-[100px] sm:w-[132px] aspect-[7/12] rounded-xl overflow-hidden border border-[#e2d6bc] dark:border-[#d4af5a]/45 hover:border-amber-600 dark:hover:border-[#d4af5a] shadow-xl bg-[#110f1a] cursor-pointer transition-colors"
              >
                <img
                  src={resolveAssetUrl('/tarot/cards/m01.jpg')}
                  alt="The Magician"
                  className="w-full h-full object-cover"
                />
              </button>

              {/* Right Card: The Empress */}
              <button
                type="button"
                onMouseEnter={() => setAmbientKey('empress')}
                onFocus={() => setAmbientKey('empress')}
                onClick={() => setAmbientKey('empress')}
                aria-label="The Empress"
                className="landing-float-right absolute right-2 sm:right-3 top-10 w-[100px] sm:w-[132px] aspect-[7/12] rounded-xl overflow-hidden border border-[#e2d6bc] dark:border-[#d4af5a]/45 hover:border-amber-600 dark:hover:border-[#d4af5a] shadow-xl bg-[#110f1a] cursor-pointer transition-colors"
              >
                <img
                  src={resolveAssetUrl('/tarot/cards/m03.jpg')}
                  alt="The Empress"
                  className="w-full h-full object-cover"
                />
              </button>

              {/* Center Lead Card: Wheel of Fortune */}
              <button
                type="button"
                onMouseEnter={() => setAmbientKey('wheel')}
                onFocus={() => setAmbientKey('wheel')}
                onClick={() => setAmbientKey('wheel')}
                aria-label="Wheel of Fortune"
                className="landing-float-center relative z-10 w-[132px] sm:w-[172px] aspect-[7/12] rounded-2xl overflow-hidden border-2 border-amber-600/70 dark:border-[#d4af5a]/85 shadow-[0_24px_60px_rgba(0,0,0,0.48)] bg-[#110f1a] cursor-pointer"
              >
                <img
                  src={resolveAssetUrl('/tarot/cards/m10.jpg')}
                  alt="Wheel of Fortune"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 sm:p-2.5 bg-gradient-to-t from-black/92 via-black/65 to-transparent text-center">
                  <span className="font-serif text-[11px] sm:text-xs font-semibold text-[#d4af5a] tracking-wide block truncate">
                    X • Wheel of Fortune
                  </span>
                </div>
              </button>
            </div>

            {/* Live Atmosphere Sync Pill (shows the synced 16:9 backdrop & element) */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#e2d6bc]/80 dark:border-white/12 bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/72 backdrop-blur-md text-xs text-[#5e5374] dark:text-[#b4adc2] shadow-sm">
              <span
                className="w-2 h-2 rounded-full shrink-0 transition-colors duration-500"
                style={{ backgroundColor: activeAmbientTheme.accentColor }}
              />
              <span className="truncate max-w-[260px]">
                {isEn
                  ? `Synced Backdrop: ${activeAmbientCard.name}`
                  : `Không gian đồng bộ: ${activeAmbientCard.name}`}
              </span>
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
        />
      </section>

      {/* Question-Driven Interactive 3-Card Preview (The Chariot, Strength, Temperance) */}
      <section
        id="landing-preview"
        data-ambient-section={revealedPreviewCard ? revealedPreviewCard.id : 'strength'}
        className="relative z-10 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-24 grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
                {isEn ? 'Question-Aligned Preview' : 'Thử Hỏi & Lật Bài 3D'}
              </span>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl mt-2 text-[#1e1435] dark:text-[#f2ede4]">
                {isEn ? 'Pick a question, flip a card.' : 'Chọn câu hỏi, lật mở lời đáp.'}
              </h2>
              <p className="text-sm sm:text-base text-[#5e5374] dark:text-[#b4adc2] mt-3 leading-relaxed">
                {isEn
                  ? 'Select one of three real-life dilemmas or type your own question below, then flip any card on the right to see how Tarot Talk ties advice directly to your question.'
                  : 'Chọn nhanh một câu hỏi thực tế hoặc tự nhập băn khoăn của riêng bạn bên dưới, rồi chạm lật một lá bài bên phải để xem luận giải bám sát đúng câu hỏi.'}
              </p>
            </div>

            {/* 3 Real-Life Preset Question Chips */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] block">
                {isEn ? '1. Sample Real Questions' : '1. Chọn nhanh câu hỏi thực tế'}
              </span>
              <div
                className="flex flex-col gap-2"
                role="group"
                aria-label={isEn ? 'Sample Questions' : 'Câu hỏi mẫu'}
              >
                {PREVIEW_QUESTIONS.map((q) => {
                  const active = selectedQuestionId === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setSelectedQuestionId(q.id);
                      }}
                      className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? 'border-amber-700/45 dark:border-[#d4af5a]/75 bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] shadow-sm'
                          : 'border-[#e2d6bc]/85 dark:border-white/12 bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 text-[#1e1435] dark:text-[#f2ede4] hover:border-amber-600/50 dark:hover:border-[#d4af5a]/50'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-medium leading-snug">
                        {isEn ? q.questionEn : q.questionVi}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          active
                            ? 'bg-white/15 dark:bg-black/15 text-current'
                            : 'bg-amber-500/12 text-amber-800 dark:text-[#d4af5a]'
                        }`}
                      >
                        {isEn ? q.domainEn : q.domainVi}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct 3D Dome Handoff for Real AI 3-Card Reading */}
            <form onSubmit={handleLaunchCustomReading} className="space-y-2.5 pt-1">
              <label
                htmlFor="landing-preview-custom-question"
                className="text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] block"
              >
                {isEn
                  ? '2. Ask your own question with real 3-card AI'
                  : '2. Hỏi câu hỏi của riêng bạn với AI 3 lá thật'}
              </label>
              <div className="relative">
                <input
                  id="landing-preview-custom-question"
                  type="text"
                  maxLength={160}
                  value={customPreviewQuestion}
                  onChange={(e) => setCustomPreviewQuestion(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Type your real question and draw 3 cards...'
                      : 'Nhập băn khoăn thật của bạn để rút 3 lá AI...'
                  }
                  className={`w-full min-h-[44px] rounded-xl border px-3.5 pr-12 text-xs sm:text-sm bg-[#fbf9f4]/90 dark:bg-[#0d0b16]/85 text-[#1e1435] dark:text-[#f2ede4] placeholder:text-[#5e5374]/75 dark:placeholder:text-[#b4adc2]/65 outline-none transition-colors ${
                    !customQuestionCheck.valid
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-[#e2d6bc] dark:border-white/15 focus:border-amber-600 dark:focus:border-[#d4af5a]'
                  }`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[#5e5374] dark:text-[#b4adc2]">
                  {customPreviewQuestion.length}/160
                </span>
              </div>
              {!customQuestionCheck.valid && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{customQuestionCheck.message}</span>
                </p>
              )}
              <button
                type="submit"
                disabled={!customQuestionCheck.valid}
                className="min-h-[44px] w-full rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] hover:opacity-92 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isEn
                    ? `Draw 3 AI Cards (${freeReadingsLimit} Free Uses)`
                    : `Rút 3 Lá AI Thật (Miễn Phí ${freeReadingsLimit} Lần)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Right 7 cols: 3 Flippable Cards + Question-Aligned AI Excerpt */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/72 dark:bg-[#0d0b16]/68 backdrop-blur-md ring-1 ring-inset ring-white/45 dark:ring-white/[0.05] p-4 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.08)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-radial from-amber-500/10 via-purple-500/6 to-transparent dark:from-[#d4af5a]/12 dark:via-purple-600/10 dark:to-transparent"
              />
              <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-5 max-w-xl mx-auto">
                {previewCards.map((card, idx) => {
                  const isFlipped = selectedPreviewIdx === idx;
                  return (
                    <button
                      key={`${card.id}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (isFlipped) {
                          handleResetAndShufflePreview();
                          return;
                        }
                        if (resetTimerRef.current !== null) {
                          window.clearTimeout(resetTimerRef.current);
                          resetTimerRef.current = null;
                        }
                        if (slotTimersRef.current[idx] !== undefined) {
                          window.clearTimeout(slotTimersRef.current[idx]);
                          delete slotTimersRef.current[idx];
                        }

                        const prevIdx = selectedPreviewIdx;
                        let workingCards = previewCards;
                        let targetCard = card;

                        if (needsShuffleRef.current && fullDeck.length >= 3) {
                          needsShuffleRef.current = false;
                          pendingSlotRefreshRef.current.clear();
                          workingCards = pickRandomPreviewCards(
                            fullDeck,
                            previewCards.map((c) => c.imgPath)
                          );
                          setPreviewCards(workingCards);
                          targetCard = workingCards[idx] || card;
                        } else if (pendingSlotRefreshRef.current.has(idx) && fullDeck.length >= 4) {
                          pendingSlotRefreshRef.current.delete(idx);
                          workingCards = replacePreviewSlot(idx, fullDeck, workingCards);
                          setPreviewCards(workingCards);
                          targetCard = workingCards[idx] || card;
                        }

                        if (prevIdx !== null && prevIdx !== idx && fullDeck.length >= 4) {
                          pendingSlotRefreshRef.current.add(prevIdx);
                          if (slotTimersRef.current[prevIdx] !== undefined) {
                            window.clearTimeout(slotTimersRef.current[prevIdx]);
                          }
                          slotTimersRef.current[prevIdx] = window.setTimeout(() => {
                            delete slotTimersRef.current[prevIdx];
                            if (!pendingSlotRefreshRef.current.has(prevIdx)) return;
                            pendingSlotRefreshRef.current.delete(prevIdx);
                            setPreviewCards((prev) => replacePreviewSlot(prevIdx, fullDeck, prev));
                          }, 380);
                        }

                        setSelectedPreviewIdx(idx);
                        if (targetCard.rawCard) {
                          setSelectedPreviewRawCard(targetCard.rawCard);
                        } else {
                          setSelectedPreviewRawCard(null);
                          setAmbientKey(targetCard.id);
                        }
                      }}
                      aria-pressed={isFlipped}
                      className="group relative w-full aspect-[7/12] cursor-pointer focus:outline-none transition-transform duration-300 hover:-translate-y-1.5"
                      style={{ perspective: '1000px' }}
                    >
                      <div
                        className="relative w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          transformStyle: 'preserve-3d',
                          transform: isFlipped ? 'rotateY(180deg) translateY(-6px)' : 'rotateY(0deg)',
                        }}
                      >
                        <div
                          className="absolute inset-0 rounded-xl sm:rounded-2xl overflow-hidden border border-[#e2d6bc] dark:border-[#d4af5a]/35 shadow-lg group-hover:border-amber-600/70 dark:group-hover:border-[#d4af5a]/80 transition-colors bg-[#110f1a]"
                          style={{ backfaceVisibility: 'hidden' }}
                        >
                          <img
                            src={cardBackUrl}
                            alt={isEn ? 'Face-down Tarot card' : 'Lá bài Tarot đang úp'}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div
                          className="absolute inset-0 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-amber-600/80 dark:border-[#d4af5a] shadow-[0_18px_40px_rgba(0,0,0,0.35)] bg-[#110f1a]"
                          style={{
                            backfaceVisibility: 'hidden',
                            transform: 'rotateY(180deg)',
                          }}
                        >
                          <img
                            src={resolveAssetUrl(card.imgPath)}
                            alt={card.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="relative z-10 text-center text-xs text-[#5e5374] dark:text-[#b4adc2] mt-5">
                {isEn
                  ? 'Tap any card above to flip and sync both interpretation and background.'
                  : 'Chạm vào lá bài bất kỳ để lật mở 3D và đổi không gian nền tương ứng.'}
              </p>
            </div>

            {/* Question-Aligned AI Excerpt Box directly beneath the 3 Cards */}
            <div className="rounded-2xl border border-[#e2d6bc]/85 dark:border-white/[0.12] bg-[#fbf9f4]/84 dark:bg-[#0d0b16]/76 backdrop-blur-md ring-1 ring-inset ring-white/40 dark:ring-white/[0.05] p-5 sm:p-6 space-y-3.5 shadow-sm transition-all duration-300">
              {!customQuestionCheck.valid ? (
                <div className="py-2 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Please rephrase your sample question to remove restricted keywords before revealing the AI reading excerpt.'
                      : 'Vui lòng điều chỉnh câu hỏi không chứa từ khóa nhạy cảm để xem trích đoạn luận giải AI.'}
                  </span>
                </div>
              ) : revealedPreviewCard ? (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <span className="text-[11px] uppercase tracking-wider text-amber-700 dark:text-[#d4af5a] font-semibold block">
                        {revealedPreviewCard.arcanaLabel}
                      </span>
                      <h3 className="font-serif font-bold text-xl text-[#1e1435] dark:text-[#f2ede4]">
                        {revealedPreviewCard.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetAndShufflePreview}
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/12 flex items-center justify-center text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-white cursor-pointer shrink-0"
                      title={isEn ? 'Flip down & shuffle 78 cards' : 'Úp lại & xào ngẫu nhiên 78 lá'}
                      aria-label={isEn ? 'Flip down & shuffle 78 cards' : 'Úp lại & xào ngẫu nhiên 78 lá'}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="rounded-xl border border-amber-700/20 dark:border-[#d4af5a]/25 bg-amber-500/[0.07] px-3.5 py-2.5 text-xs text-[#1e1435] dark:text-[#f2ede4]">
                    <span className="font-semibold text-amber-800 dark:text-[#d4af5a] mr-1.5">
                      {isEn ? 'Aligned to question:' : 'Bám sát câu hỏi:'}
                    </span>
                    <span className="italic">"{activePreviewQuestion}"</span>
                  </div>

                  {(() => {
                    const snippet = isEn
                      ? revealedPreviewCard.answerEn[selectedQuestionId]
                      : revealedPreviewCard.answerVi[selectedQuestionId];
                    return (
                      <div className="space-y-2 text-sm leading-relaxed text-[#5e5374] dark:text-[#b4adc2]">
                        <p className="font-semibold text-[#1e1435] dark:text-[#f2ede4]">
                          {snippet.verdict}
                        </p>
                        <p>{snippet.detail}</p>
                        <p className="text-xs font-medium text-amber-800 dark:text-[#d4af5a]">
                          {isEn ? 'Suggested step: ' : 'Hành động gợi ý: '}
                          {snippet.action}
                        </p>
                      </div>
                    );
                  })()}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigateView('chat')}
                      className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-700 dark:text-[#d4af5a] hover:underline cursor-pointer"
                    >
                      <span>
                        {isEn
                          ? 'Ask your own question inside the 3D Dome'
                          : 'Hỏi câu hỏi của riêng bạn trong Vòm Cầu 3D'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-4 text-sm text-[#5e5374] dark:text-[#b4adc2]">
                  {isEn
                    ? 'Tap one of the three face-down cards above to view how Tarot Talk responds specifically to your chosen question.'
                    : 'Chạm vào một trong ba lá bài đang úp ở trên để xem cách AI luận giải bám sát câu hỏi vừa chọn.'}
                </div>
              )}
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
        />
      </section>

      {/* Product Showcase: Inside the 3D Reading Room & 5-Part Fate Profile */}
      <section
        id="landing-showcase"
        data-ambient-section="empress"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-24 space-y-10"
      >
        <div className="max-w-2xl">
          <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
            {isEn ? 'Product Showcase' : 'Trải Nghiệm Thực Tế'}
          </span>
          <h2 className="font-serif font-bold text-3xl sm:text-4xl mt-2 text-[#1e1435] dark:text-[#f2ede4]">
            {isEn
              ? 'Inside the Tarot Talk reading space.'
              : 'Bên trong phòng trải bài Tarot Talk.'}
          </h2>
          <p className="text-sm sm:text-base text-[#5e5374] dark:text-[#b4adc2] mt-3 leading-relaxed">
            {isEn
              ? 'No guesswork before entering. Preview the exact 3D spherical deck and 5-part elemental analysis waiting inside.'
              : 'Xem trực diện không gian Vòm Cầu 78 lá 3D và cấu trúc Hồ Sơ Vận Mệnh AI trước khi bắt đầu phiên trải bài thật.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: 3D Spherical 78-Card Dome Visual Mockup */}
          <div className="lg:col-span-6 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.12] bg-[#141022] text-[#f2ede4] p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden relative shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-radial from-amber-500/20 via-purple-600/15 to-transparent"
            />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af5a]">
                <Orbit className="w-4 h-4 shrink-0" />
                <span>{isEn ? '3D 78-Card Spatial Sphere' : 'Vòm Cầu 78 Lá 3D Không Gian'}</span>
              </span>
              <span className="text-[11px] px-2.5 py-1 rounded-full border border-[#d4af5a]/35 bg-[#d4af5a]/10 text-[#d4af5a]">
                {isEn ? '360° Interactive Orbit' : 'Xoay 360° Trực Quan'}
              </span>
            </div>

            {/* Orbital Mini Card Mockup */}
            <div className="relative z-10 py-6 flex flex-col items-center justify-center gap-5">
              <div className="relative w-full max-w-sm h-44 flex items-center justify-center">
                <div className="pointer-events-none absolute w-56 h-56 rounded-full border border-dashed border-[#d4af5a]/30 landing-orbit-spin" />
                <div className="absolute -translate-x-24 translate-y-3 -rotate-18 w-14 aspect-[7/12] rounded-lg overflow-hidden border border-[#d4af5a]/45 shadow-lg opacity-80">
                  <img src={cardBackUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="absolute -translate-x-12 -translate-y-1 -rotate-8 w-16 aspect-[7/12] rounded-lg overflow-hidden border border-[#d4af5a]/60 shadow-lg opacity-90">
                  <img src={cardBackUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="relative z-10 w-20 aspect-[7/12] rounded-xl overflow-hidden border-2 border-[#d4af5a] shadow-[0_0_32px_rgba(212,175,90,0.4)]">
                  <img
                    src={resolveAssetUrl('/tarot/cards/m10.jpg')}
                    alt="Wheel of Fortune"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute translate-x-12 -translate-y-1 rotate-8 w-16 aspect-[7/12] rounded-lg overflow-hidden border border-[#d4af5a]/60 shadow-lg opacity-90">
                  <img src={cardBackUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="absolute translate-x-24 translate-y-3 rotate-18 w-14 aspect-[7/12] rounded-lg overflow-hidden border border-[#d4af5a]/45 shadow-lg opacity-80">
                  <img src={cardBackUrl} alt="" className="w-full h-full object-cover" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 w-full max-w-xs">
                {[
                  isEn ? 'Past' : 'Quá Khứ',
                  isEn ? 'Present' : 'Hiện Tại',
                  isEn ? 'Future' : 'Tương Lai',
                ].map((slot, sIdx) => (
                  <div
                    key={slot}
                    className="rounded-xl border border-white/15 bg-white/[0.04] px-2.5 py-2 text-center"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-[#d4af5a] block">
                      {sIdx + 1}. {slot}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/10">
              <span className="text-xs text-[#b4adc2]">
                {isEn
                  ? '78 Rider-Waite cards • 360° rotation • Intuition draw'
                  : '78 lá chuẩn Rider-Waite • Xoay 360° • Chọn theo trực giác'}
              </span>
              <button
                type="button"
                onClick={() => onNavigateView('chat')}
                className="min-h-[44px] px-4 rounded-xl bg-[#d4af5a] text-[#07060d] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 hover:opacity-90 transition-opacity"
              >
                <span>{isEn ? 'Open 3D Dome' : 'Mở Vòm Cầu 3D'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2: 5-Part AI Fate Profile & 4-Element Chart Mockup */}
          <div className="lg:col-span-6 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.12] bg-[#fbf9f4]/84 dark:bg-[#0d0b16]/76 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-[#d4af5a]">
                <MessageSquareText className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? '5-Part AI Fate Profile & 4 Elements'
                    : 'Hồ Sơ Vận Mệnh AI 5 Phần & 4 Nguyên Tố'}
                </span>
              </span>
              <span className="text-[11px] px-2.5 py-1 rounded-full border border-[#e2d6bc] dark:border-white/12 text-[#5e5374] dark:text-[#b4adc2]">
                {isEn ? 'Follow-up Ready' : 'Hỏi Tiếp Ngay Dưới Kết Quả'}
              </span>
            </div>

            {/* 5 Structured Modules Preview */}
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(isEn
                  ? ['Overview', 'Past', 'Present', 'Future', 'Action Checklist']
                  : ['Tổng quan', 'Quá khứ', 'Hiện tại', 'Tương lai', 'Checklist Hành động']
                ).map((pill, idx) => (
                  <span
                    key={pill}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      idx === 0
                        ? 'border-amber-700/35 dark:border-[#d4af5a]/60 bg-amber-500/12 text-amber-800 dark:text-[#d4af5a]'
                        : 'border-[#e2d6bc] dark:border-white/10 bg-white/70 dark:bg-white/[0.03] text-[#5e5374] dark:text-[#b4adc2]'
                    }`}
                  >
                    {pill}
                  </span>
                ))}
              </div>

              {/* 4 Elemental Balance Bars */}
              <div className="rounded-2xl border border-[#e2d6bc]/80 dark:border-white/10 bg-white/75 dark:bg-[#07060d]/60 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4]">
                  <span>{isEn ? 'Elemental Balance in Spread' : 'Biểu Đồ Cân Bằng 4 Nguyên Tố'}</span>
                  <span className="text-[11px] text-[#5e5374] dark:text-[#b4adc2]">
                    {isEn ? 'Sample Spread' : 'Mẫu Trải Bài 3 Lá'}
                  </span>
                </div>
                {[
                  {
                    label: isEn ? 'Fire (Drive)' : 'Lửa (Hành động)',
                    pct: 38,
                    barClass: 'bg-amber-500',
                    icon: <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />,
                  },
                  {
                    label: isEn ? 'Air (Clarity)' : 'Khí (Tư duy)',
                    pct: 29,
                    barClass: 'bg-indigo-400',
                    icon: <Wind className="w-3.5 h-3.5 text-indigo-400 shrink-0" />,
                  },
                  {
                    label: isEn ? 'Earth (Stability)' : 'Đất (Thực tế)',
                    pct: 19,
                    barClass: 'bg-emerald-500',
                    icon: <Mountain className="w-3.5 h-3.5 text-emerald-500 shrink-0" />,
                  },
                  {
                    label: isEn ? 'Water (Emotion)' : 'Nước (Cảm xúc)',
                    pct: 14,
                    barClass: 'bg-sky-400',
                    icon: <Droplets className="w-3.5 h-3.5 text-sky-400 shrink-0" />,
                  },
                ].map((el) => (
                  <div key={el.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#1e1435] dark:text-[#f2ede4] font-medium">
                        {el.icon}
                        <span>{el.label}</span>
                      </span>
                      <span className="font-semibold text-[#5e5374] dark:text-[#b4adc2]">{el.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.07] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${el.barClass}`}
                        style={{ width: `${el.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
              {isEn
                ? 'Every reading converts card positions and elemental weight into actionable steps tied back to your opening prompt.'
                : 'Mỗi phiên luận giải chuyển hóa vị trí 3 lá và tỷ trọng nguyên tố thành lộ trình hành động rõ ràng bám sát câu hỏi ban đầu.'}
            </p>
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="relative z-10 h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
      />

      {/* Weighted Asymmetric Bento Features */}
      <section
        id="landing-features"
        data-ambient-section="world"
        className="relative z-10 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-24 space-y-10">
        <div className="max-w-2xl">
          <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
            {isEn ? 'Experience Architecture' : 'Kiến Trúc Trải Nghiệm'}
          </span>
          <h2 className="font-serif font-bold text-3xl sm:text-4xl mt-2 text-[#1e1435] dark:text-[#f2ede4]">
            {isEn ? 'Built for grounded clarity.' : 'Thiết kế cho sự rõ ràng thực tế.'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-7 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md ring-1 ring-inset ring-white/40 dark:ring-white/[0.04] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl border border-amber-600/30 dark:border-[#d4af5a]/35 bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-[#d4af5a]">
                <Orbit className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-2xl text-[#1e1435] dark:text-[#f2ede4]">
                {isEn ? '78-Card 3D Dome & Backdrops' : 'Vòm Cầu 78 Lá 3D & Ảnh Nền Riêng'}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#5e5374] dark:text-[#b4adc2] max-w-[54ch]">
                {isEn
                  ? 'Drag, tilt, shuffle with hold-to-channel intuition, or switch cleanly to the 2D card ribbon on lighter mobile devices. Selected cards shift the atmosphere using bespoke 16:9 WebP backdrops.'
                  : 'Kéo xoay vòm cầu mượt mà, nhấn giữ nút Xáo bài để truyền trực giác hoặc tự chuyển dải bài 2D trên thiết bị cấu hình nhẹ. Mỗi lá bài mở ra đồng bộ nền 16:9 riêng theo nguyên tố.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-[#5e5374] dark:text-[#b4adc2]">
              <span className="px-3 py-1 rounded-full border border-[#e2d6bc] dark:border-white/10">
                {isEn ? 'Past / Present / Future Trio' : 'Bộ 3 Quá Khứ / Hiện Tại / Tương Lai'}
              </span>
              <span className="px-3 py-1 rounded-full border border-[#e2d6bc] dark:border-white/10">
                {isEn ? '57+ Bespoke Backdrops' : '57+ Ảnh Nền 16:9'}
              </span>
            </div>
          </div>

          <div className="md:col-span-5 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md ring-1 ring-inset ring-white/40 dark:ring-white/[0.04] p-6 sm:p-8 flex flex-col justify-between gap-5 transition-transform duration-300 hover:-translate-y-1">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl border border-amber-600/30 dark:border-[#d4af5a]/35 bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-[#d4af5a]">
                <MessageSquareText className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#1e1435] dark:text-[#f2ede4]">
                {isEn ? 'Question-Aligned AI & Follow-Up' : 'Luận Giải Sát Câu Hỏi & Hỏi Tiếp'}
              </h3>
              <p className="text-sm leading-relaxed text-[#5e5374] dark:text-[#b4adc2]">
                {isEn
                  ? 'Prompts bind directly to your exact inquiry, paired with a dual frontend/backend sensitive-keyword guard and deep follow-up conversation under every reading.'
                  : 'Bộ lọc an toàn kiểm duyệt từ khóa nhạy cảm trước khi gửi AI, ép luận giải bám đúng tình huống câu hỏi và cho phép đặt câu hỏi đào sâu ngay bên dưới kết quả.'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-[#d4af5a]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {isEn ? 'Pre-LLM Safety Guard Active' : 'Kiểm duyệt an toàn & chống prompt injection'}
              </span>
            </div>
          </div>

          <div className="md:col-span-5 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md p-6 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl border border-amber-600/30 dark:border-[#d4af5a]/35 bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-[#d4af5a]">
              <Sun className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? 'Daily Oracle Card' : 'Quẻ Bài Ngày Mới'}
            </h3>
            <p className="text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
              {isEn
                ? 'One free daily pull every 24h (00:00 UTC+7) summarizing Dos, Donts, and core focus energy.'
                : 'Mỗi ngày rút 1 lá miễn phí (làm mới lúc 00:00 UTC+7) kèm lời khuyên Nên làm & Nên tránh trong ngày.'}
            </p>
          </div>

          <div className="md:col-span-4 rounded-3xl border border-amber-700/40 dark:border-[#d4af5a]/45 bg-[#1e1435]/92 text-[#f2ede4] dark:bg-[#110f1a]/82 backdrop-blur-md p-6 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl border border-[#d4af5a]/40 bg-[#d4af5a]/15 flex items-center justify-center text-[#d4af5a]">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg">
              {isEn ? 'BYOK Free or SePay QR' : 'BYOK Miễn Phí Hoặc SePay QR'}
            </h3>
            <p className="text-sm text-[#b4adc2] leading-relaxed">
              {isEn
                ? 'Bring your own Gemini/OpenAI key in session storage at 0 token fee, or top up securely via automated VietQR.'
                : 'Tự nhập API Key Gemini/OpenAI không mất token hệ thống, hoặc nạp nhanh qua SePay VietQR đối soát tự động.'}
            </p>
          </div>

          <div className="md:col-span-3 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md p-6 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl border border-amber-600/30 dark:border-[#d4af5a]/35 bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-[#d4af5a]">
              <Volume2 className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? '432Hz & Dual Theme' : 'Âm Thanh 432Hz'}
            </h3>
            <p className="text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
              {isEn
                ? 'Ambient meditation audio plus Mystic Dark & Celestial Ivory modes.'
                : 'Nhạc nền thiền 432Hz tích hợp và 2 chế độ Sáng/Tối đồng bộ.'}
            </p>
          </div>
        </div>
        </div>
        <div
          aria-hidden="true"
          className="h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
        />
      </section>

      {/* Three-Step Ritual Workflow */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
              {isEn ? 'Ritual Flow' : 'Quy Trình Trải Bài'}
            </span>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl mt-2 text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? 'Three steps to clarity.' : 'Ba bước mạch lạc.'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('history')}
            className="min-h-[44px] self-start md:self-auto px-4 rounded-xl border border-[#e2d6bc] dark:border-white/12 text-xs font-semibold text-[#5e5374] dark:text-[#b4adc2] hover:border-amber-600/40 flex items-center gap-2 cursor-pointer"
          >
            <Layers className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />
            <span>{isEn ? 'Saved in Reading History' : 'Tự động lưu vào Lịch sử'}</span>
          </button>
        </div>

        {/* Airy Connected Stepper Workflow */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-6 left-[12%] right-[12%] h-px bg-gradient-to-r from-amber-700/20 via-amber-600/55 dark:from-[#d4af5a]/20 dark:via-[#d4af5a]/55 to-amber-700/20 dark:to-[#d4af5a]/20"
          />
          <ol className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {(isEn
              ? [
                  {
                    num: '01',
                    title: 'Focus Your Question',
                    desc: 'Choose a domain (Love, Career, Finance, Studies, Soul) and type your real question inside the dock.',
                  },
                  {
                    num: '02',
                    title: 'Shuffle & Draw 3 Cards',
                    desc: 'Spin the 3D sphere to hand-pick three cards for Past, Present, and Future, or use quick draw.',
                  },
                  {
                    num: '03',
                    title: 'Read & Ask Follow-Ups',
                    desc: 'Review the elemental chart, structured card breakdown, and ask follow-up questions directly on the spread.',
                  },
                ]
              : [
                  {
                    num: '01',
                    title: 'Đặt Câu Hỏi & Chủ Đề',
                    desc: 'Chọn lĩnh vực (Tình cảm, Sự nghiệp, Tài chính, Học tập, Tâm lý) và nhập rõ vấn đề bạn đang băn khoăn.',
                  },
                  {
                    num: '02',
                    title: 'Xáo & Rút 3 Lá Trên Vòm Cầu',
                    desc: 'Chạm chọn 3 lá Quá khứ, Hiện tại, Tương lai trực tiếp trên Vòm Cầu 3D hoặc dùng nút Rút nhanh 3 lá.',
                  },
                  {
                    num: '03',
                    title: 'Đọc Luận Giải & Hỏi Tiếp',
                    desc: 'Xem biểu đồ cân bằng nguyên tố, lời khuyên cụ thể theo đúng câu hỏi và đối thoại đào sâu thêm.',
                  },
                ]
            ).map((step) => (
              <li key={step.num} className="relative pl-14 md:pl-0 md:pt-2 space-y-3">
                <div className="absolute left-0 top-0 md:static w-11 h-11 rounded-full border border-amber-700/45 dark:border-[#d4af5a]/65 bg-[#fbf9f4] dark:bg-[#0d0b16] flex items-center justify-center font-serif font-bold text-base text-amber-700 dark:text-[#d4af5a] shadow-sm">
                  {step.num}
                </div>
                <h3 className="font-serif font-bold text-xl text-[#1e1435] dark:text-[#f2ede4]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="relative z-10 h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
      />

      {/* Social Proof & Ethical AI Reflection Commitment */}
      <section
        id="landing-trust"
        data-ambient-section="priestess"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-20 space-y-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
              {isEn ? 'Grounded Reflection' : 'Niềm Tin & Nguyên Tắc'}
            </span>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl mt-2 text-[#1e1435] dark:text-[#f2ede4]">
              {isEn
                ? 'Designed for calm self-clarity.'
                : 'Chiêm nghiệm tỉnh táo, minh bạch.'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4]">
            {[
              isEn ? '78 Classic Cards' : '78 lá bài chuẩn',
              isEn ? '5 Core Domains' : '5 lĩnh vực chuyên sâu',
              isEn ? '24/7 Automated Support' : 'Hỗ trợ 24/7',
            ].map((badge) => (
              <span
                key={badge}
                className="px-3.5 py-2 rounded-full border border-[#e2d6bc]/85 dark:border-white/12 bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(isEn
            ? [
                {
                  quote:
                    'Instead of vague fortune-telling, the 5-part breakdown forced me to list concrete career trade-offs before switching jobs.',
                  author: 'Minh Anh',
                  role: 'Product Designer',
                },
                {
                  quote:
                    'Spinning the 3D sphere slows my breathing down before reading. The follow-up questions feel grounded and empathetic.',
                  author: 'Hoang Nam',
                  role: 'Software Lead',
                },
                {
                  quote:
                    'Using my own key with BYOK or topping up via VietQR in seconds gives complete peace of mind without lock-in subscriptions.',
                  author: 'Thao Vy',
                  role: 'Startup Operator',
                },
              ]
            : [
                {
                  quote:
                    'Thay vì phán đoán mơ hồ, bố cục 5 phần giúp mình nhìn thẳng vào các lựa chọn sự nghiệp và tách bạch cảm xúc rối rắm trước khi quyết định.',
                  author: 'Minh Anh',
                  role: 'Product Designer',
                },
                {
                  quote:
                    'Thao tác xoay vòm cầu 3D và chọn 3 lá mang lại nhịp chậm rãi rất dễ chịu. Phần hỏi tiếp bên dưới bám đúng tình huống mình đang gặp.',
                  author: 'Hoàng Nam',
                  role: 'Tech Lead',
                },
                {
                  quote:
                    'Mình được tặng sẵn điểm cho 3 lần trải bài đầu tiên rất thoải mái, sau đó mới cần nạp chuyển khoản hoặc dùng Key Cá Nhân.',
                  author: 'Thảo Vy',
                  role: 'Quản lý Vận hành',
                },
              ]
          ).map((item) => (
            <figure
              key={item.author}
              className="rounded-2xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <Quote className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />
                <blockquote className="text-sm leading-relaxed text-[#1e1435] dark:text-[#f2ede4]">
                  {item.quote}
                </blockquote>
              </div>
              <figcaption className="pt-3 border-t border-[#e2d6bc]/70 dark:border-white/10 text-xs">
                <span className="font-bold text-[#1e1435] dark:text-[#f2ede4]">{item.author}</span>
                <span className="text-[#5e5374] dark:text-[#b4adc2]"> ({item.role})</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Ethical AI Principle Banner (full hairline border per doctrine) */}
        <div className="rounded-2xl border border-amber-700/35 dark:border-[#d4af5a]/40 bg-amber-500/[0.08] dark:bg-[#d4af5a]/[0.07] px-5 py-4 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-[#1e1435] dark:text-[#f2ede4]">
          <ShieldCheck className="w-5 h-5 text-amber-700 dark:text-[#d4af5a] shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-relaxed">
            {isEn
              ? 'Tarot Talk uses AI to spark psychological reflection and clarity. It never replaces medical, financial, or legal counsel, and blocks sensitive queries before invoking AI.'
              : 'Tarot Talk ứng dụng AI để gợi mở góc nhìn tâm lý và tự chiêm nghiệm. Tuyệt đối không phán đoán mê tín hay thay thế tư vấn y tế, tài chính, pháp lý.'}
          </p>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="relative z-10 h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
      />

      {/* Energy Options / Transparent Tiers */}
      <section
        id="landing-pricing"
        data-ambient-section="magician"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-24"
      >
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
            {packageSelectorHidden
              ? isEn
                ? 'Start Without Barriers'
                : 'Khởi Đầu Không Rào Cản'
              : isEn
              ? 'Flexible Access'
              : 'Linh Hoạt Sử Dụng'}
          </span>
          <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#1e1435] dark:text-[#f2ede4]">
            {packageSelectorHidden
              ? isEn
                ? `${freeReadingsLimit} free readings first, or bring your own key.`
                : `Miễn phí ${freeReadingsLimit} lần trải bài đầu hoặc dùng Key riêng.`
              : isEn
              ? 'Tokens on demand or BYOK.'
              : 'Nạp theo lượt hoặc dùng Key riêng.'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          <div className="rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1">
            <div className="space-y-4">
              <div>
                <h3 className="font-serif font-bold text-xl">
                  {isEn ? 'Daily Oracle' : 'Quẻ Ngày Mới'}
                </h3>
                <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-1">
                  {isEn ? 'Everyday guidance' : 'Trải nghiệm hằng ngày'}
                </p>
              </div>
              <div className="font-serif font-bold text-3xl text-[#1e1435] dark:text-[#f2ede4]">
                0đ
                <span className="font-sans font-normal text-xs text-[#5e5374] dark:text-[#b4adc2]">
                  {' '}
                  / {isEn ? 'day' : 'ngày'}
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-[#5e5374] dark:text-[#b4adc2]">
                {[
                  isEn ? '1 free Daily Tarot Card pull (00:00 UTC+7)' : '1 quẻ 1 lá miễn phí mỗi ngày',
                  isEn ? 'Full 3D 78-card exploration' : 'Khám phá trọn vẹn Vòm Cầu 78 lá',
                  isEn ? 'Daily Dos & Donts summary' : 'Gợi ý Nên làm & Nên tránh',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-amber-700 dark:text-[#d4af5a] mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('daily')}
              className="min-h-[44px] w-full rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-sm font-semibold cursor-pointer transition-colors"
            >
              {isEn ? 'Draw Daily Card' : 'Rút Quẻ Ngày Mới'}
            </button>
          </div>

          {packageSelectorHidden ? (
            <div className="rounded-3xl border-2 border-amber-600/70 dark:border-[#d4af5a] bg-[#1e1435] text-[#f2ede4] dark:bg-[#110f1a] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.22)] transition-transform duration-300 hover:-translate-y-1">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif font-bold text-xl">
                    {isEn ? `${freeReadingsLimit} Free 3-Card Readings` : `Miễn Phí ${freeReadingsLimit} Lần Đầu`}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/50 text-[#d4af5a] text-[10px] font-bold uppercase tracking-wider">
                    {isEn ? 'New Account' : 'Tặng Sẵn'}
                  </span>
                </div>
                <div className="font-serif font-bold text-3xl text-[#d4af5a]">
                  0đ
                  <span className="font-sans font-normal text-xs text-[#b4adc2]">
                    {' '}
                    / {isEn ? `First ${freeReadingsLimit} spreads` : `${freeReadingsLimit} lượt trải bài đầu`}
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm text-[#f2ede4]">
                  {[
                    isEn
                      ? `New members receive starter credits for ${freeReadingsLimit} full 3-card spreads`
                      : `Tài khoản mới được tặng sẵn điểm cho ${freeReadingsLimit} lần trải bài 3 lá`,
                    isEn
                      ? 'Full Overview, Past-Present-Future & Follow-up dialogue'
                      : 'Đầy đủ Tổng quan, 3 lá chi tiết & Đối thoại hỏi tiếp',
                    isEn
                      ? 'No package selection or prepayment needed upfront'
                      : 'Không hiển thị gói nạp hay yêu cầu thanh toán trước',
                    isEn
                      ? 'From the 4th reading onward, transfer via VietQR if out of credits'
                      : 'Từ lần thứ 4 trở đi khi hết điểm mới hiện hướng dẫn nạp chuyển khoản',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#d4af5a] mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => (user ? onNavigateView('chat') : onOpenAuth())}
                className="relative overflow-hidden landing-btn-shimmer min-h-[48px] w-full rounded-xl bg-[#d4af5a] text-[#07060d] hover:opacity-90 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-opacity"
              >
                <span>
                  {user
                    ? isEn
                      ? 'Enter 3D Spread Now'
                      : 'Trải Bài Miễn Phí Ngay'
                    : isEn
                    ? `Claim ${freeReadingsLimit} Free Readings`
                    : `Nhận ${freeReadingsLimit} Lần Miễn Phí Ngay`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-amber-600/70 dark:border-[#d4af5a] bg-[#1e1435] text-[#f2ede4] dark:bg-[#110f1a] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.22)] transition-transform duration-300 hover:-translate-y-1">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif font-bold text-xl">
                    {isEn ? 'SePay Token Energy' : 'Năng Lượng Token'}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/50 text-[#d4af5a] text-[10px] font-bold uppercase tracking-wider">
                    {isEn ? 'Recommended' : 'Phổ Biến'}
                  </span>
                </div>
                <div className="font-serif font-bold text-3xl text-[#d4af5a]">
                  VietQR
                  <span className="font-sans font-normal text-xs text-[#b4adc2]">
                    {' '}
                    / {isEn ? 'Auto credit 24/7' : 'Cộng tự động 24/7'}
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm text-[#f2ede4]">
                  {[
                    isEn ? 'Pay only for real BPE token usage' : 'Trừ token theo đúng độ dài thực tế, không hết hạn',
                    isEn ? 'Full 3-card spreads + follow-up Q&A' : 'Trải bài 3 lá chuyên sâu + đối thoại tiếp nối',
                    isEn ? 'Managed Gemini / OpenAI key rotation' : 'Hệ thống tự điều phối AI ổn định, không lo giới hạn key',
                    isEn ? 'Instant SePay bank QR confirmation' : 'Quét QR chuyển khoản xác nhận giao dịch tức thì',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <QrCode className="w-4 h-4 text-[#d4af5a] mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigateView('payment')}
                className="relative overflow-hidden landing-btn-shimmer min-h-[48px] w-full rounded-xl bg-[#d4af5a] text-[#07060d] hover:opacity-90 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-opacity"
              >
                <span>{isEn ? 'View Token Packages' : 'Xem Bảng Gói Năng Lượng'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1">
            <div className="space-y-4">
              <div>
                <h3 className="font-serif font-bold text-xl">
                  {isEn ? 'Personal Key (BYOK)' : 'Key Cá Nhân (BYOK)'}
                </h3>
                <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-1">
                  {isEn ? 'Bring your own Gemini / OpenAI' : 'Dành cho người có API Key riêng'}
                </p>
              </div>
              <div className="font-serif font-bold text-3xl text-[#1e1435] dark:text-[#f2ede4]">
                0 Token
                <span className="font-sans font-normal text-xs text-[#5e5374] dark:text-[#b4adc2]">
                  {' '}
                  / {isEn ? 'system charge' : 'phí hệ thống'}
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-[#5e5374] dark:text-[#b4adc2]">
                {[
                  isEn ? 'Supports Google Gemini & OpenAI keys' : 'Hỗ trợ cả Google Gemini và OpenAI API Key',
                  isEn ? 'Stored only in tab sessionStorage' : 'Chỉ lưu tạm trong phiên trình duyệt (sessionStorage)',
                  isEn ? 'Unlimited spreads & follow-ups' : 'Trải bài 3 lá và hỏi đáp tiếp nối miễn phí token',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-amber-700 dark:text-[#d4af5a] mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('chat')}
              className="min-h-[44px] w-full rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-sm font-semibold cursor-pointer transition-colors"
            >
              {isEn ? 'Use Own Key in Dome' : 'Dùng Key Riêng Trong Vòm Cầu'}
            </button>
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="relative z-10 h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
      />

      {/* Modern Contact & Complaint Section (Auto-emails Admin + Live Configurable Metadata) */}
      <section
        id="landing-contact"
        data-ambient-section="star"
        className="relative z-10 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-24">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 5 cols: Editorial Contact Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
                {isEn ? 'Direct Support & Complaints' : 'Liên Hệ & Khiếu Nại'}
              </span>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl mt-2 text-[#1e1435] dark:text-[#f2ede4]">
                {isEn ? 'Talk directly with our team.' : 'Kết nối trực tiếp với quản trị viên.'}
              </h2>
              <p className="text-sm sm:text-base text-[#5e5374] dark:text-[#b4adc2] mt-3 leading-relaxed">
                {isEn
                  ? 'Need billing reconciliation, want to report an issue, or have feedback? Submissions go directly to Admin email and receive a ticket number.'
                  : 'Mọi câu hỏi dịch vụ hoặc khiếu nại giao dịch được ghi nhận mã phiếu ngay lập tức và chuyển thẳng tới email Quản trị viên.'}
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  icon: <Mail className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />,
                  label: isEn ? 'Support Email' : 'Email Hỗ Trợ',
                  value: contactInfo.contact_support_email,
                },
                {
                  icon: <Phone className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />,
                  label: isEn ? 'Hotline / Zalo' : 'Hotline / Zalo',
                  value: contactInfo.contact_phone,
                },
                {
                  icon: <Clock className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />,
                  label: isEn ? 'Support Hours' : 'Khung Giờ Tiếp Nhận',
                  value: contactInfo.contact_hours,
                },
                {
                  icon: <MapPin className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />,
                  label: isEn ? 'Studio Location' : 'Văn Phòng',
                  value: contactInfo.contact_address,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md px-4 py-3.5 flex items-center gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl border border-amber-600/25 dark:border-[#d4af5a]/30 bg-amber-500/10 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] block">
                      {item.label}
                    </span>
                    <span className="text-sm font-semibold text-[#1e1435] dark:text-[#f2ede4] break-all">
                      {item.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsSupportChatOpen(true)}
              className="min-h-[44px] w-full sm:w-auto px-5 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-white dark:bg-white/[0.03] hover:border-amber-600/50 dark:hover:border-[#d4af5a]/50 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Bot className="w-4 h-4 text-amber-700 dark:text-[#d4af5a]" />
              <span>
                {isEn ? 'Ask Instant System Assistant' : 'Hỏi Trợ Lý Tự Động Góc Phải'}
              </span>
            </button>
          </div>

          {/* Right 7 cols: Modern Glassmorphic Complaint & Inquiry Form */}
          <div className="lg:col-span-7 rounded-3xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/82 dark:bg-[#0d0b16]/74 backdrop-blur-xl ring-1 ring-inset ring-white/40 dark:ring-white/[0.05] p-5 sm:p-8 shadow-sm">
            {submittedTicket ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full border border-emerald-500/40 bg-emerald-500/12 flex items-center justify-center text-emerald-500">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-serif font-bold text-2xl text-[#1e1435] dark:text-[#f2ede4]">
                  {isEn
                    ? `Ticket #${submittedTicket.id} Received`
                    : `Đã Tiếp Nhận Phiếu #${submittedTicket.id}`}
                </h3>
                <p className="text-sm text-[#5e5374] dark:text-[#b4adc2] max-w-md mx-auto leading-relaxed">
                  {submittedTicket.message}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedTicket(null)}
                  className="min-h-[44px] px-5 rounded-xl border border-[#e2d6bc] dark:border-white/15 text-xs font-semibold cursor-pointer hover:border-amber-600/50"
                >
                  {isEn ? 'Send another inquiry' : 'Gửi thêm yêu cầu khác'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitContact} className="space-y-5">
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2] block">
                    {isEn ? 'Inquiry Category' : 'Loại Yêu Cầu'}
                  </span>
                  <div className="flex flex-wrap gap-2" role="group" aria-label={isEn ? 'Inquiry Category' : 'Loại yêu cầu'}>
                    {contactCategories.map((cat) => {
                      const active = contactCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setContactCategory(cat.id)}
                          className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'border-amber-700/40 dark:border-[#d4af5a]/70 bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d]'
                              : 'border-[#e2d6bc] dark:border-white/10 bg-[#f8f6f0]/70 dark:bg-[#07060d]/50 text-[#5e5374] dark:text-[#b4adc2] hover:border-amber-600/40'
                          }`}
                        >
                          {isEn ? cat.en : cat.vi}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="landing-contact-name"
                      className="text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] block"
                    >
                      {isEn ? 'Full Name' : 'Họ và Tên'}
                    </label>
                    <input
                      id="landing-contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={isEn ? 'Your name' : 'Nguyễn Văn A'}
                      className="w-full min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/12 bg-[#f8f6f0] dark:bg-[#07060d] px-3.5 text-sm text-[#1e1435] dark:text-[#f2ede4] outline-none focus:border-amber-600 dark:focus:border-[#d4af5a]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="landing-contact-email"
                      className="text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] block"
                    >
                      {isEn ? 'Reply Email' : 'Email Nhận Phản Hồi'}
                    </label>
                    <input
                      id="landing-contact-email"
                      type="email"
                      required
                      maxLength={150}
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="ban@example.com"
                      className="w-full min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/12 bg-[#f8f6f0] dark:bg-[#07060d] px-3.5 text-sm text-[#1e1435] dark:text-[#f2ede4] outline-none focus:border-amber-600 dark:focus:border-[#d4af5a]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="landing-contact-subject"
                    className="text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] block"
                  >
                    {isEn ? 'Subject' : 'Tiêu Đề'}
                  </label>
                  <input
                    id="landing-contact-subject"
                    type="text"
                    required
                    minLength={3}
                    maxLength={150}
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Summary of your question or payment reference'
                        : 'Tóm tắt câu hỏi hoặc mã giao dịch cần hỗ trợ'
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/12 bg-[#f8f6f0] dark:bg-[#07060d] px-3.5 text-sm text-[#1e1435] dark:text-[#f2ede4] outline-none focus:border-amber-600 dark:focus:border-[#d4af5a]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="landing-contact-message"
                    className="text-xs font-semibold text-[#1e1435] dark:text-[#f2ede4] block"
                  >
                    {isEn ? 'Details' : 'Nội Dung Chi Tiết'}
                  </label>
                  <textarea
                    id="landing-contact-message"
                    required
                    rows={4}
                    minLength={10}
                    maxLength={2000}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Describe your issue or feedback clearly...'
                        : 'Mô tả rõ tình huống, thời gian chuyển khoản hoặc góp ý của bạn...'
                    }
                    className="w-full rounded-xl border border-[#e2d6bc] dark:border-white/12 bg-[#f8f6f0] dark:bg-[#07060d] p-3.5 text-sm text-[#1e1435] dark:text-[#f2ede4] outline-none focus:border-amber-600 dark:focus:border-[#d4af5a] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingContact}
                  className="min-h-[48px] w-full sm:w-auto px-6 rounded-xl bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-92 disabled:opacity-50"
                >
                  {isSubmittingContact ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>
                    {isSubmittingContact
                      ? isEn
                        ? 'Sending...'
                        : 'Đang Gửi...'
                      : isEn
                      ? 'Send to Admin'
                      : 'Gửi Tới Quản Trị Viên'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="relative z-10 h-px max-w-6xl mx-auto bg-gradient-to-r from-transparent via-[#d4c5a3]/55 dark:via-white/12 to-transparent"
      />

      {/* Accessible FAQ Accordion */}
      <section
        id="landing-faq"
        data-ambient-section="priestess"
        className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-14 md:py-20"
      >
        <div className="text-center mb-10 space-y-2">
          <span className="text-xs font-medium text-amber-700 dark:text-[#d4af5a]">
            FAQ
          </span>
          <h2 className="font-serif font-bold text-3xl text-[#1e1435] dark:text-[#f2ede4]">
            {isEn ? 'Common Questions' : 'Câu Hỏi Thường Gặp'}
          </h2>
        </div>

        <div className="space-y-3">
          {faqItems.map((item, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#e2d6bc]/80 dark:border-white/[0.1] bg-[#fbf9f4]/78 dark:bg-[#0d0b16]/68 backdrop-blur-md overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full min-h-[54px] px-5 py-4 flex items-center justify-between gap-4 text-left font-serif font-bold text-base text-[#1e1435] dark:text-[#f2ede4] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-amber-700 dark:text-[#d4af5a] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-relaxed text-[#5e5374] dark:text-[#b4adc2] border-t border-[#e2d6bc]/60 dark:border-white/5 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Structured 4-Column Editorial Footer */}
      <footer className="relative z-10 border-t border-[#e2d6bc] dark:border-white/10 bg-white/75 dark:bg-[#0e0c18]/80 backdrop-blur-xl pb-20 sm:pb-10">
        {/* Top CTA Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#e2d6bc] dark:border-white/10">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? 'Your 78 cards await.' : '78 lá bài đã sẵn sàng.'}
            </h2>
            <p className="text-sm text-[#5e5374] dark:text-[#b4adc2]">
              {isEn
                ? 'Begin a quiet, grounded 3-card spread whenever you need perspective.'
                : 'Bắt đầu một trải bài tĩnh tâm, rõ ràng bất cứ khi nào bạn cần một góc nhìn khách quan.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('chat')}
            className="min-h-[48px] px-6 rounded-xl bg-[#1e1435] dark:bg-[#d4af5a] text-[#f8f6f0] dark:text-[#07060d] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isEn ? 'Open 3D Spread' : 'Mở Không Gian Trải Bài'}</span>
          </button>
        </div>

        {/* 4-Column Sitemap & Live Contact Block */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 border-b border-[#e2d6bc]/80 dark:border-white/10">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full border border-amber-600/40 dark:border-[#d4af5a]/40 bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-[#d4af5a]">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-serif font-bold text-lg text-[#1e1435] dark:text-[#f2ede4]">
                {brandName}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#5e5374] dark:text-[#b4adc2] max-w-sm">
              {isEn
                ? `Interactive 3D Rider-Waite spreads paired with question-aligned AI reflection, Daily Oracle, and ${freeReadingsLimit} free starter readings.`
                : `Không gian trải bài 78 lá Rider-Waite 3D kết hợp AI luận giải bám sát câu hỏi, Quẻ Ngày Mới và ${freeReadingsLimit} lần trải bài miễn phí đầu tiên.`}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#e2d6bc] dark:border-white/10 text-[11px] font-medium text-[#5e5374] dark:text-[#b4adc2]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{isEn ? 'All Services Operational' : 'Hệ Thống Hoạt Động Ổn Định'}</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? 'Experience' : 'Trải Nghiệm'}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('chat')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? '3D Card Dome' : 'Vòm Cầu 78 Lá'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('daily')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? 'Daily Oracle Card' : 'Quẻ Ngày Mới'}
                </button>
              </li>
              {!packageSelectorHidden && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateView('payment')}
                    className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                  >
                    {isEn ? 'Token Packages' : 'Gói Năng Lượng'}
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('history')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? 'Reading History' : 'Lịch Sử Trải Bài'}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? 'Support & Legal' : 'Hỗ Trợ & Pháp Lý'}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('landing-contact')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? 'Contact & Complaints' : 'Gửi Liên Hệ / Khiếu Nại'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? 'Terms of Service' : 'Điều Khoản Dịch Vụ'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? 'Privacy Policy' : 'Chính Sách Bảo Mật'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('payment-policy')}
                  className="hover:text-amber-700 dark:hover:text-[#d4af5a] cursor-pointer"
                >
                  {isEn ? 'Payment & Refund Policy' : 'Chính Sách Thanh Toán'}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1e1435] dark:text-[#f2ede4]">
              {isEn ? 'Direct Contact' : 'Thông Tin Liên Hệ'}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2]">
              <li className="flex items-center gap-2 break-all">
                <Mail className="w-3.5 h-3.5 text-amber-700 dark:text-[#d4af5a] shrink-0" />
                <span>{contactInfo.contact_support_email}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-700 dark:text-[#d4af5a] shrink-0" />
                <span>{contactInfo.contact_phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-[#d4af5a] shrink-0" />
                <span>{contactInfo.contact_hours}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-700 dark:text-[#d4af5a] shrink-0" />
                <span>{contactInfo.contact_address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Ethical Disclaimer */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5e5374] dark:text-[#b4adc2]">
          <span>
            {brandName} © {new Date().getFullYear()}
          </span>
          <span className="text-center sm:text-right">
            {isEn
              ? 'For personal reflection and clarity only, not medical or legal counsel.'
              : 'Nội dung mang tính chiêm nghiệm tinh thần, không thay thế tư vấn y tế hay pháp lý.'}
          </span>
        </div>
      </footer>

      {/* Bottom-Right Landing Support Chatbot */}
      <SupportChatWidget
        language={language}
        isOpen={isSupportChatOpen}
        onToggle={setIsSupportChatOpen}
        onJumpToContact={() => scrollToSection('landing-contact')}
      />
    </div>
  );
};

export default LandingDemoView;
