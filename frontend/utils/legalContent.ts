/**
 * Tarot Talk - Comprehensive Legal Policies (Bilingual VI/EN)
 * Single source of truth for Terms of Service, Privacy Policy (Google OAuth & GDPR),
 * Tarot Spiritual Disclaimer, and Token & Refund Policy.
 */

export type PolicyTabId = 'terms' | 'privacy' | 'disclaimer' | 'refund';

export interface PolicySection {
  heading: string;
  content: string[];
}

export interface PolicyDocument {
  id: PolicyTabId;
  title: string;
  subtitle: string;
  lastUpdated: string;
  tldr: string[];
  sections: PolicySection[];
}

/**
 * Generates an accent-preserving ASCII slug ID for Vietnamese & English headings
 * so sticky Table of Contents anchors match rendered <h2> elements 1:1.
 */
export function slugifyHeading(text: string): string {
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `sec-${normalized || 'section'}`;
}

export const LEGAL_CONTENT: Record<'vi' | 'en', Record<PolicyTabId, PolicyDocument>> = {
  vi: {
    terms: {
      id: 'terms',
      title: 'Điều Khoản Dịch Vụ',
      subtitle: 'Quy chế sử dụng minh bạch cho nền tảng chiêm nghiệm AI Tarot Talk',
      lastUpdated: '29/11/2026',
      tldr: [
        'Dịch vụ dành cho người từ 16 tuổi trở lên; tài khoản cá nhân và Token không được chuyển nhượng thương mại.',
        'Mọi câu hỏi gửi tới AI (Trải bài 3 lá, Hỏi tiếp, Landing Preview, Support Chat) đều qua bộ lọc an toàn 7 nhóm; từ chối câu hỏi nguy hiểm sẽ hoàn toàn không trừ Token.',
        'Khi sử dụng khóa API cá nhân (BYOK), khóa chỉ lưu tạm trên sessionStorage trong phiên trình duyệt và tự xóa khi đóng tab hoặc đăng xuất.',
      ],
      sections: [
        {
          heading: '1. Chấp Thuận Điều Khoản',
          content: [
            'Bằng việc truy cập, đăng ký tài khoản hoặc sử dụng Tarot Talk, bạn xác nhận đã đọc, hiểu rõ và đồng ý tuân thủ các quy định trong tài liệu này.',
            'Nếu bạn không đồng ý với bất kỳ điều khoản nào, vui lòng ngừng sử dụng nền tảng.'
          ]
        },
        {
          heading: '2. Điều Kiện Độ Tuổi & Tài Khoản',
          content: [
            'Tarot Talk phục vụ người dùng từ đủ 16 tuổi trở lên hoặc có sự đồng ý và giám sát của cha mẹ/người giám hộ hợp pháp.',
            'Bạn chịu trách nhiệm bảo mật thông tin đăng nhập, mật khẩu và số dư Token năng lượng; không chia sẻ hoặc mua bán tài khoản dưới mọi hình thức.'
          ]
        },
        {
          heading: '3. Khóa API Cá Nhân (BYOK) & Chatbot Hỗ Trợ Công Khai',
          content: [
            'Chế độ BYOK (Bring Your Own Key): Nếu bạn chọn nhập API Key cá nhân (OpenAI / Google Gemini), khóa được lưu tạm trong bộ nhớ phiên trình duyệt (sessionStorage) để phục vụ trải bài hiện tại và không lưu trữ vĩnh viễn trên cơ sở dữ liệu máy chủ.',
            'Chatbot Hỏi Đáp Hệ Thống tại Trang Chủ (/public/support-chat) chỉ giải đáp thông tin tính năng, quy trình nạp Token và chính sách; trợ lý này không truy cập kho lưu trữ trải bài riêng tư và không lưu lịch sử cá nhân.'
          ]
        },
        {
          heading: '4. Kiểm Duyệt An Toàn AI & Hành Vi Bị Nghiêm Cấm',
          content: [
            'Mọi điểm nhập liệu AI trên Tarot Talk đều áp dụng lớp kiểm duyệt tiền xử lý đối với 7 nhóm nội dung bị cấm: tự hại/tự tử, bạo lực/vũ khí/chất nổ, nội dung 18+/xâm hại, ngôn từ thù ghét, chất cấm/vi phạm pháp luật, cờ bạc/cá độ, và tấn công Prompt Injection/dò mã nguồn.',
            'Các câu hỏi bị hệ thống an toàn từ chối sẽ dừng ngay trước khi gọi mô hình AI và bảo toàn 100% số dư Token (0 Token bị trừ).',
            'Nghiêm cấm hành vi khai thác lỗ hổng, tự động hóa thu thập dữ liệu (scraping) hoặc làm giả chứng từ chuyển khoản VietQR.'
          ]
        },
        {
          heading: '5. Quyền Sở Hữu Trí Tuệ',
          content: [
            'Toàn bộ thiết kế giao diện Vòm Cầu 3D, đồ họa 78 lá bài, logo, mã nguồn và văn bản biên soạn thuộc quyền sở hữu của Tarot Talk.',
            'Bạn được cấp quyền sử dụng cho mục đích chiêm nghiệm cá nhân phi thương mại.'
          ]
        },
        {
          heading: '6. Cập Nhật Dịch Vụ & Liên Hệ',
          content: [
            'Tarot Talk có quyền bảo trì, nâng cấp kỹ thuật hoặc điều chỉnh quy chế để nâng cao chất lượng và bảo vệ cộng đồng.',
            'Mọi thắc mắc hoặc khiếu nại có thể gửi trực tiếp qua mục Liên Hệ & Khiếu Nại (#landing-contact) tại Trang Chủ.'
          ]
        }
      ]
    },
    privacy: {
      id: 'privacy',
      title: 'Chính Sách Bảo Mật',
      subtitle: 'Cam kết bảo vệ dữ liệu cá nhân theo chuẩn GDPR & Google OAuth 2.0',
      lastUpdated: '29/11/2026',
      tldr: [
        'Đăng nhập Google OAuth chỉ xin quyền tối thiểu (Email, Họ tên, Ảnh đại diện) — tuyệt đối không truy cập Danh bạ, Gmail hay Google Drive.',
        'Mật khẩu băm Bcrypt; khóa hệ thống và SMTP mã hóa Fernet AES-256 trong SQLite WAL; khóa BYOK của người dùng chỉ nằm tạm ở sessionStorage.',
        'Bạn toàn quyền xem lại lịch sử, xóa toàn bộ lịch sử trải bài ngay lập tức hoặc gửi yêu cầu xóa vĩnh viễn tài khoản theo chuẩn GDPR.',
      ],
      sections: [
        {
          heading: '1. Dữ Liệu Chúng Tôi Thu Thập (Nguyên Tắc Tối Thiểu)',
          content: [
            'Google OAuth 2.0: Chỉ thu thập thông tin hồ sơ công khai cơ bản gồm Email, Tên hiển thị và Ảnh đại diện (Avatar URL). Chúng tôi KHÔNG yêu cầu và KHÔNG có quyền truy cập Gmail, Danh bạ hay Google Drive.',
            'Tài khoản đăng ký trực tiếp: Email, Tên đăng nhập (Username) và Mật khẩu được băm một chiều.',
            'Kho Lưu Trữ Lịch Sử: Câu hỏi bạn đặt, chủ đề, 3 lá bài rút được và phần luận giải AI để phục vụ bạn xem lại trong mục Lịch Sử.',
            'Nhật ký nạp Token: Mã tham chiếu giao dịch VietQR SePay, thời điểm đối soát và biến động số dư Token.'
          ]
        },
        {
          heading: '2. Mục Đích Sử Dụng & Không Thương Mại Hóa',
          content: [
            'Dữ liệu chỉ được dùng để xác thực tài khoản, lưu giữ hành trình chiêm nghiệm cá nhân, đối soát giao dịch VietQR và đảm bảo an toàn hệ thống.',
            'Tarot Talk cam kết KHÔNG bán, cho thuê hoặc chia sẻ dữ liệu cá nhân của bạn cho bất kỳ mạng quảng cáo hay bên thứ ba thương mại nào.',
            'Nội dung câu hỏi được gửi ẩn danh tới mô hình AI (Google Gemini / OpenAI) chỉ nhằm sinh luận giải quẻ bài theo yêu cầu của bạn.'
          ]
        },
        {
          heading: '3. Biện Pháp Bảo Mật Kỹ Thuật',
          content: [
            'Mã hóa mật khẩu bằng Bcrypt với salt ngẫu nhiên, không thể giải mã ngược ngay cả với Quản trị viên.',
            'Mã hóa đối xứng Fernet AES-256 đối với API Key hệ thống, khóa SePay và cấu hình SMTP trong cơ sở dữ liệu SQLite (chế độ WAL).',
            'Xác thực phiên bằng JSON Web Token (JWT) có thời hạn rõ ràng; hỗ trợ khóa cá nhân BYOK cô lập trên sessionStorage trình duyệt.'
          ]
        },
        {
          heading: '4. Chatbot Hỗ Trợ Công Khai & Dữ Liệu Ẩn Danh',
          content: [
            'Trợ lý Hỏi Đáp Hệ Thống (/public/support-chat) chỉ xử lý câu hỏi hướng dẫn sử dụng trên phiên hiện tại và không tạo hồ sơ cá nhân hay lưu lịch sử câu hỏi vào Kho Lưu Trữ tài khoản.'
          ]
        },
        {
          heading: '5. Quyền Lợi Dữ Liệu Cá Nhân (GDPR Self-Service)',
          content: [
            'Quyền truy cập & minh bạch: Xem toàn bộ hồ sơ tài khoản, lịch sử trải bài và lịch sử giao dịch bất kỳ lúc nào tại mục Hồ Sơ và Lịch Sử.',
            'Quyền xóa dữ liệu trải bài: Chủ động bấm nút "Xóa Toàn Bộ Lịch Sử" trong trang Lịch Sử để xóa ngay lập tức các bản ghi quẻ bài cũ.',
            'Quyền xóa vĩnh viễn tài khoản: Sử dụng nút "Yêu cầu xóa dữ liệu / Liên hệ" tại Hồ Sơ hoặc mục Liên Hệ & Khiếu Nại (#landing-contact) để Ban Quản Trị xử lý đóng tài khoản trong tối đa 72 giờ.'
          ]
        }
      ]
    },
    disclaimer: {
      id: 'disclaimer',
      title: 'Miễn Trừ Trách Nhiệm',
      subtitle: 'Khuyến cáo minh bạch về bản chất chiêm nghiệm tâm lý và giới hạn AI',
      lastUpdated: '29/11/2026',
      tldr: [
        'Tarot Talk là công cụ phản chiếu tâm thức và gợi mở góc nhìn cá nhân dựa trên 78 nguyên mẫu Tarot cổ điển kết hợp AI — không phải bói toán mê tín.',
        'Nội dung luận giải KHÔNG thay thế chẩn đoán/điều trị y tế, tâm lý lâm sàng, tư vấn đầu tư tài chính hay tư vấn pháp lý chuyên môn.',
        'Nếu hệ thống phát hiện dấu hiệu khủng hoảng tâm lý hoặc tự hại, nền tảng sẽ dừng luận giải và ưu tiên cung cấp thông tin hỗ trợ khẩn cấp.',
      ],
      sections: [
        {
          heading: '1. Bản Chất Chiêm Nghiệm & Định Hướng Tâm Lý',
          content: [
            'Tarot Talk ứng dụng biểu tượng học của 78 lá bài Rider-Waite kết hợp Trí Tuệ Nhân Tạo nhằm giúp bạn sắp xếp lại suy nghĩ, nhìn nhận tình huống đa chiều và nuôi dưỡng sự bình tĩnh.',
            'Chúng tôi không cổ vũ mê tín dị đoan, giải hạn hay khẳng định tương lai bất biến.'
          ]
        },
        {
          heading: '2. Không Thay Thế Tư Vấn Y Tế & Hỗ Trợ Khủng Hoảng',
          content: [
            'Mọi thông điệp trên Tarot Talk tuyệt đối không phải là lời khuyên y khoa, chẩn đoán tâm thần hay liệu pháp điều trị.',
            'Khi người dùng có dấu hiệu khủng hoảng tâm lý nặng hoặc tự hại, bộ lọc an toàn sẽ từ chối trải bài và hiển thị lời khuyên tìm sự giúp đỡ từ chuyên gia y tế hoặc đường dây nóng hỗ trợ tâm lý.'
          ]
        },
        {
          heading: '3. Không Thay Thế Tư Vấn Tài Chính & Pháp Lý',
          content: [
            'Các gợi ý ở chủ đề Sự nghiệp hoặc Tài chính chỉ mang tính chất câu hỏi phản tư giúp bạn cân nhắc rủi ro — không phải khuyến nghị đầu tư chứng khoán, tiền số, bất động sản hay kết luận pháp lý.'
          ]
        },
        {
          heading: '4. Quyền Tự Quyết Của Người Dùng',
          content: [
            'Bạn giữ toàn quyền quyết định và chịu trách nhiệm đối với mọi lựa chọn trong cuộc sống. Tarot Talk được miễn trừ trách nhiệm pháp lý đối với các quyết định cá nhân dựa trên diễn giải mang tính tham khảo.'
          ]
        }
      ]
    },
    refund: {
      id: 'refund',
      title: 'Nạp & Hoàn Năng Lượng',
      subtitle: 'Quy chế minh bạch về Token, thanh toán VietQR SePay 24/7 và giải quyết sự cố',
      lastUpdated: '29/11/2026',
      tldr: [
        'Nạp Token tự động 24/7 qua mã VietQR SePay; hệ thống đối soát và cộng Token trong vòng 5–30 giây với 0% phí ẩn.',
        'Token đã nạp có hiệu lực trọn đời (không bao giờ hết hạn), và sẽ không bị trừ Token nếu bộ lọc an toàn chặn câu hỏi trước khi gọi AI.',
        'Nếu gặp sự cố chuyển khoản chậm hoặc sai nội dung, gửi đối soát ngay tại trang Nạp Năng Lượng hoặc mục Liên Hệ (#landing-contact) để được xử lý 100% trong vòng 24 giờ.',
      ],
      sections: [
        {
          heading: '1. Cơ Chế Nạp Token Qua VietQR SePay',
          content: [
            'Token năng lượng là đơn vị sử dụng để mở các lượt trải bài AI chuyên sâu và câu hỏi nối tiếp trên Tarot Talk.',
            'Giao dịch được xử lý hoàn toàn tự động 24/7 qua cổng VietQR SePay. Khi chuyển khoản đúng số tiền và nội dung yêu cầu, hệ thống cộng Token tự động sau 5 đến 30 giây.'
          ]
        },
        {
          heading: '2. Thời Hạn & Bảo Toàn Quyền Lợi Token',
          content: [
            'Token sau khi nạp KHÔNG CÓ HẠN SỬ DỤNG và không bị khấu trừ phí duy trì tài khoản.',
            'Trường hợp hệ thống từ chối câu hỏi ở bước kiểm duyệt an toàn hoặc phát sinh lỗi kết nối trước khi trả lời AI, Token sẽ được bảo toàn nguyên vẹn (không trừ số dư).',
            'Token không quy đổi thành tiền mặt và không chuyển nhượng giữa các tài khoản.'
          ]
        },
        {
          heading: '3. Chính Sách Hoàn Token & Hoàn Tiền',
          content: [
            'Với các quẻ bài đã được AI luận giải hoàn chỉnh và trả kết quả thành công, số Token tương ứng không thể hoàn lại.',
            'Với sự cố thanh toán hợp lệ (đã trừ tiền ngân hàng nhưng quá 10 phút chưa nhận Token, nhập nhầm nội dung chuyển khoản, hoặc lỗi kỹ thuật giữa chừng làm mất kết quả quẻ bài), chúng tôi cam kết cộng bù đủ 100% Token hoặc hoàn tiền về đúng tài khoản ngân hàng đã chuyển.'
          ]
        },
        {
          heading: '4. Quy Trình Gửi Yêu Cầu Đối Soát Nhanh',
          content: [
            'Cách 1 (Khuyên dùng): Tại màn hình Nạp Năng Lượng, nhấn nút "Báo cáo sự cố / Chưa nhận được Token" ngay bên dưới danh sách gói để gửi mã giao dịch.',
            'Cách 2: Gửi yêu cầu trực tiếp qua biểu mẫu Liên Hệ & Khiếu Nại (#landing-contact) kèm Tên tài khoản, Mã đơn hàng SePay và ảnh chụp biên lai. Ban Quản Trị sẽ kiểm tra và phản hồi tối đa trong 24 giờ.'
          ]
        }
      ]
    }
  },
  en: {
    terms: {
      id: 'terms',
      title: 'Terms of Service',
      subtitle: 'Transparent rules governing the Tarot Talk AI reflection platform',
      lastUpdated: '2026-11-29',
      tldr: [
        'For users aged 16+; accounts and Energy Tokens are strictly personal and non-transferable.',
        'All AI entry points pass a 7-category pre-LLM safety filter; blocked prompts incur zero Token deductions.',
        'Personal BYOK API keys are kept temporarily in browser sessionStorage only and cleared on tab close or logout.',
      ],
      sections: [
        {
          heading: '1. Acceptance of Terms',
          content: [
            'By accessing, registering an account, or using Tarot Talk, you agree to be bound by the terms outlined in this policy.',
            'If you do not agree with any provision, please discontinue using the service immediately.'
          ]
        },
        {
          heading: '2. Eligibility & Account Stewardship',
          content: [
            'Tarot Talk is intended for individuals aged 16 and older, or those supervised by a parent or legal guardian.',
            'You are responsible for keeping your credentials and Token balance secure and must not sell, rent, or transfer accounts.'
          ]
        },
        {
          heading: '3. Personal API Keys (BYOK) & Public Support Assistant',
          content: [
            'BYOK Mode: When providing a personal OpenAI or Google Gemini API key, the key stays temporarily inside browser sessionStorage for the current tab session only and is not persisted in the server database.',
            'Public Support Assistant (/public/support-chat): Answers platform and billing questions only; it never reads private reading archives or stores personal reading histories.'
          ]
        },
        {
          heading: '4. AI Content Moderation & Prohibited Conduct',
          content: [
            'Every AI prompt endpoint enforces a strict pre-LLM filter across 7 prohibited categories: self-harm/suicide, violence/weapons/explosives, 18+/CSAM, severe hate/harassment, illegal substances/crimes, gambling/betting, and prompt injection or source-code probing.',
            'Requests rejected by the safety layer terminate before LLM execution with 0 Tokens deducted.',
            'Automated scraping, security probing, or falsifying VietQR payment receipts are strictly prohibited.'
          ]
        },
        {
          heading: '5. Intellectual Property Rights',
          content: [
            'The 3D Cosmos UI, curated 78-card artwork, logos, source code, and editorial Tarot interpretations belong exclusively to Tarot Talk.',
            'You are granted a personal, non-commercial license to view and interact with the service.'
          ]
        },
        {
          heading: '6. Service Updates & Contact',
          content: [
            'Tarot Talk may update or temporarily maintain features to improve reliability and safety.',
            'For policy questions or disputes, reach us directly via the Contact & Disputes section (#landing-contact) on the Home page.'
          ]
        }
      ]
    },
    privacy: {
      id: 'privacy',
      title: 'Privacy Policy',
      subtitle: 'GDPR-aligned personal data stewardship & Google OAuth 2.0 compliance',
      lastUpdated: '2026-11-29',
      tldr: [
        'Google OAuth Sign-In requests minimal profile scopes only (Email, Display Name, Avatar URL) — never Contacts, Gmail, or Drive.',
        'Passwords use Bcrypt; system keys & SMTP secrets use Fernet AES-256 in SQLite WAL; BYOK keys stay in browser sessionStorage.',
        'Self-service GDPR rights: view your history anytime, clear reading records in one click, or request full account deletion.',
      ],
      sections: [
        {
          heading: '1. Data Minimization & Collection Scope',
          content: [
            'Google OAuth 2.0: Collects only basic profile attributes you authorize (Email, Display Name, and Avatar URL). We never access your Gmail, Contacts, or Google Drive.',
            'Direct Registration: Email, Username, and one-way hashed Password.',
            'Destiny Archive: Your questions, topics, drawn cards, and AI interpretations saved to power your personal History tab.',
            'Billing Logs: VietQR SePay transaction references, timestamps, and Token balance updates.'
          ]
        },
        {
          heading: '2. Purpose & Zero Data Brokerage',
          content: [
            'Your data is used strictly to authenticate your account, deliver reading history, reconcile VietQR payments, and uphold platform safety.',
            'Tarot Talk NEVER sells, rents, or trades user personal information to advertisers or third-party data brokers.',
            'Only anonymized prompt queries are transmitted to LLM providers (Google Gemini / OpenAI) to generate your requested reading.'
          ]
        },
        {
          heading: '3. Technical Security Safeguards',
          content: [
            'Passwords hashed via Bcrypt with high salt rounds.',
            'System API keys, payment secrets, and SMTP credentials encrypted with Fernet AES-256 inside SQLite WAL mode.',
            'Signed JWT sessions with strict expiration and client-only sessionStorage isolation for optional BYOK keys.'
          ]
        },
        {
          heading: '4. Public Support Chatbot Isolation',
          content: [
            'The Landing Support Assistant handles informational Q&A within your active browser session without accessing private account readings or saving personal logs to your Destiny Archive.'
          ]
        },
        {
          heading: '5. Your GDPR Data Rights (Self-Service)',
          content: [
            'Right of Access: Inspect your Profile details and full Destiny Archive anytime.',
            'Right to Erasure (Reading History): Click "Clear History" inside the History view to permanently remove past reading logs.',
            'Right to Account Deletion: Use the Privacy & Data Rights controls in Profile or submit a request via Contact & Disputes (#landing-contact) for permanent erasure within 72 hours.'
          ]
        }
      ]
    },
    disclaimer: {
      id: 'disclaimer',
      title: 'Tarot & Spiritual Disclaimer',
      subtitle: 'Clear boundaries regarding psychological reflection vs. licensed advice',
      lastUpdated: '2026-11-29',
      tldr: [
        'Tarot Talk is a structured self-reflection tool blending 78 Rider-Waite archetypes with AI — never superstition or deterministic fortune-telling.',
        'Readings NEVER substitute for medical, psychiatric, legal, or licensed financial investment advice.',
        'If crisis or self-harm indicators appear, the safety filter pauses readings and surfaces emergency care guidance immediately.',
      ],
      sections: [
        {
          heading: '1. Reflective & Contemplative Purpose',
          content: [
            'Tarot Talk pairs classical symbolic imagery with AI reasoning to help you organize thoughts, explore blind spots, and reflect calmly.',
            'Tarot does not lock in a fixed future; outcomes remain shaped by your conscious decisions.'
          ]
        },
        {
          heading: '2. Not Medical or Mental Health Care',
          content: [
            'Interpretations are not medical diagnoses, psychiatric guidance, or crisis intervention.',
            'When prompts indicate severe distress or self-harm, our safety layer refuses the reading and directs users toward professional healthcare and crisis hotlines.'
          ]
        },
        {
          heading: '3. Not Financial or Legal Advice',
          content: [
            'Career and financial reflections are meant for mindset clarity, not stock, crypto, business, or legal counseling.'
          ]
        },
        {
          heading: '4. Autonomy & Personal Responsibility',
          content: [
            'You retain 100% autonomy and responsibility over your real-world actions and decisions.'
          ]
        }
      ]
    },
    refund: {
      id: 'refund',
      title: 'Token & Refund Policy',
      subtitle: 'Transparent Energy Token mechanics, SePay 24/7 top-ups, and dispute protection',
      lastUpdated: '2026-11-29',
      tldr: [
        'Automatic 24/7 VietQR SePay verification credits your balance within 5–30 seconds with zero hidden fees.',
        'Purchased Tokens never expire, and blocked safety-filter requests cost 0 Tokens.',
        'Report missing top-ups directly from Energy Packages or via Contact & Disputes (#landing-contact) for guaranteed resolution within 24 hours.',
      ],
      sections: [
        {
          heading: '1. VietQR SePay Top-Up Mechanics',
          content: [
            'Energy Tokens power deep AI Tarot readings and follow-up dialogue inside Tarot Talk.',
            'Payments run automatically 24/7 via VietQR SePay. Transfers with matching transfer codes are credited within 5 to 30 seconds.'
          ]
        },
        {
          heading: '2. Lifetime Validity & Zero-Charge Safeguard',
          content: [
            'Energy Tokens DO NOT EXPIRE and incur no dormancy fees.',
            'If a prompt is stopped by the pre-LLM safety filter or fails before generation, 0 Tokens are deducted.',
            'Tokens cannot be redeemed for cash or transferred across accounts.'
          ]
        },
        {
          heading: '3. Refund Policy',
          content: [
            'Tokens consumed by a successfully generated AI reading cannot be refunded.',
            'For verified payment anomalies (bank debit without credit after 10 minutes, wrong transfer reference, or technical failure mid-reading), we guarantee 100% Token restoration or bank refund.'
          ]
        },
        {
          heading: '4. Fast Dispute & Support Protocol',
          content: [
            'Option 1: Click "Report payment issue" directly inside the Energy Packages view to submit your transaction reference.',
            'Option 2: Submit your account name, SePay reference ID, and transfer receipt through Contact & Disputes (#landing-contact). Our team resolves all verified tickets within 24 business hours.'
          ]
        }
      ]
    }
  }
};

export function getFallbackPolicyDoc(slug: string, lang: 'vi' | 'en'): PolicyDocument {
  const normalized: PolicyTabId =
    slug === 'payment-policy' || slug === 'refund'
      ? 'refund'
      : slug === 'privacy'
      ? 'privacy'
      : slug === 'disclaimer'
      ? 'disclaimer'
      : 'terms';
  return LEGAL_CONTENT[lang][normalized];
}

export function policyDocToMarkdown(doc: PolicyDocument): string {
  const lines: string[] = [
    `# ${doc.title}`,
    '',
    `> ${doc.subtitle}`,
    '',
  ];
  doc.sections.forEach((sec) => {
    lines.push(`## ${sec.heading}`, '');
    sec.content.forEach((paragraph) => {
      lines.push(paragraph, '');
    });
  });
  return lines.join('\n');
}
