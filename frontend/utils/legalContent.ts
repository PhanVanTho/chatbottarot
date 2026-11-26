/**
 * Tarot Talk - Comprehensive Legal Policies (Bilingual VI/EN)
 * Covers Terms of Service, Privacy Policy (Google OAuth & GDPR),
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
  sections: PolicySection[];
}

export const LEGAL_CONTENT: Record<'vi' | 'en', Record<PolicyTabId, PolicyDocument>> = {
  vi: {
    terms: {
      id: 'terms',
      title: 'Điều Khoản Dịch Vụ',
      subtitle: 'Quy định sử dụng nền tảng giải mã vận mệnh Tarot Talk',
      lastUpdated: '03/11/2026',
      sections: [
        {
          heading: '1. Chấp Thuận Điều Khoản',
          content: [
            'Bằng việc truy cập, đăng ký tài khoản hoặc sử dụng dịch vụ Tarot Talk, bạn xác nhận rằng bạn đã đọc, hiểu rõ và đồng ý bị ràng buộc bởi toàn bộ các điều khoản trong văn bản này.',
            'Nếu bạn không đồng ý với bất kỳ phần nào của điều khoản, vui lòng ngừng sử dụng dịch vụ ngay lập tức.'
          ]
        },
        {
          heading: '2. Điều Kiện Độ Tuổi & Năng Lực Pháp Lý',
          content: [
            'Dịch vụ Tarot Talk dành cho cá nhân từ đủ 16 tuổi trở lên hoặc người có sự đồng ý và giám sát của cha mẹ/người giám hộ hợp pháp.',
            'Người dùng chịu trách nhiệm đảm bảo mọi thông tin cung cấp khi tạo tài khoản là chính xác, đầy đủ và hợp pháp.'
          ]
        },
        {
          heading: '3. Tài Khoản & Bảo Mật Năng Lượng Token',
          content: [
            'Bạn chịu trách nhiệm tự bảo vệ thông tin đăng nhập, mật khẩu và token năng lượng trong tài khoản của mình.',
            'Mỗi tài khoản là duy nhất cho từng người dùng, không được phép chuyển nhượng, bán lại hoặc chia sẻ cho bên thứ ba vì bất kỳ lý do thương mại nào.',
            'Nếu phát hiện hành vi truy cập trái phép, bạn có nghĩa vụ thông báo ngay cho ban quản trị để thực hiện các biện pháp bảo vệ tài khoản kịp thời.'
          ]
        },
        {
          heading: '4. Quy Tắc Ứng Xử & Các Hành Vi Bị Nghiêm Cấm',
          content: [
            'Nghiêm cấm lợi dụng nền tảng để thực hiện các hành vi mê tín dị đoan cực đoan, đe dọa, xúc phạm danh dự cá nhân hoặc kích động bạo lực.',
            'Nghiêm cấm can thiệp, tấn công mạng, giải mã ngược (reverse engineer), tự động hóa quét dữ liệu (scraping) hoặc khai thác lỗ hổng bảo mật của Tarot Talk.',
            'Nghiêm cấm hành vi gian lận nạp tiền hoặc làm giả biên lai thanh toán VietQR.'
          ]
        },
        {
          heading: '5. Quyền Sở Hữu Trí Tuệ',
          content: [
            'Toàn bộ thiết kế giao diện, logo thương hiệu, mã nguồn, đồ họa 3D, thuật toán và dữ liệu biên soạn bài Tarot trên nền tảng thuộc quyền sở hữu trí tuệ độc quyền của Tarot Talk.',
            'Bạn được cấp quyền sử dụng cá nhân phi thương mại và không được phép sao chép, phân phối hoặc tái tạo khi chưa có văn bản chấp thuận từ ban quản trị.'
          ]
        },
        {
          heading: '6. Điều Chỉnh & Chấm Dứt Dịch Vụ',
          content: [
            'Tarot Talk bảo lưu quyền cập nhật, điều chỉnh hoặc tạm dừng cung cấp một phần hay toàn bộ dịch vụ nhằm mục đích nâng cấp kỹ thuật hoặc bảo trì định kỳ.',
            'Chúng tôi có quyền khóa hoặc hủy bỏ tài khoản đối với những người dùng vi phạm nghiêm trọng Điều Khoản Dịch Vụ mà không cần bồi hoàn số dư còn lại.'
          ]
        }
      ]
    },
    privacy: {
      id: 'privacy',
      title: 'Chính Sách Bảo Mật',
      subtitle: 'Bảo vệ dữ liệu cá nhân theo tiêu chuẩn GDPR & Google OAuth Verification',
      lastUpdated: '03/11/2026',
      sections: [
        {
          heading: '1. Dữ Liệu Chúng Tôi Thu Thập',
          content: [
            'Thông tin Google OAuth 2.0: Khi bạn chọn đăng nhập bằng Google, chúng tôi chỉ thu thập các thông tin công khai cơ bản được bạn cho phép bao gồm: Email, Họ tên hiển thị và Ảnh đại diện (Avatar URL). Chúng tôi tuyệt đối không yêu cầu hay truy cập vào danh bạ, Google Drive hay email cá nhân của bạn.',
            'Thông tin đăng ký trực tiếp: Email, Tên tài khoản (Username) và Mật khẩu (được băm an toàn).',
            'Lịch sử chiêm nghiệm cá nhân: Danh sách 3 lá bài bạn đã rút, lĩnh vực tra cứu (Tình cảm, Sự nghiệp, Tài chính...) và câu hỏi của bạn để hiển thị trong Kho Lưu Trữ Lịch Sử cá nhân.',
            'Nhật ký giao dịch: Mã giao dịch chuyển khoản VietQR SePay, thời gian nạp và số dư token năng lượng.'
          ]
        },
        {
          heading: '2. Mục Đích Sử Dụng Dữ Liệu',
          content: [
            'Xác thực danh tính và duy trì phiên đăng nhập bảo mật của bạn trên hệ thống.',
            'Cung cấp dịch vụ luận giải quẻ bài theo yêu cầu và hiển thị lịch sử trải bài để bạn có thể xem lại bất kỳ lúc nào.',
            'Ghi nhận số dư token năng lượng và đối soát giao dịch nạp tiền tự động qua ngân hàng.',
            'Cải thiện hiệu năng AI và nâng cao trải nghiệm giao diện người dùng.'
          ]
        },
        {
          heading: '3. Cam Kết Tuyệt Đối Về Dữ Liệu Của Bên Thứ Ba',
          content: [
            'Tarot Talk cam kết KHÔNG bán, cho thuê, trao đổi hoặc thương mại hóa bất kỳ thông tin cá nhân nào của bạn cho bất kỳ đơn vị quảng cáo hay bên thứ ba nào.',
            'Dữ liệu chỉ được gửi tới nhà cung cấp mô hình ngôn ngữ lớn (Google Gemini / OpenAI) dưới dạng câu hỏi ẩn danh thuần túy phục vụ duy nhất cho mục đích giải mã quẻ bài.'
          ]
        },
        {
          heading: '4. Các Biện Pháp Bảo Mật Kỹ Thuật Đạt Chuẩn',
          content: [
            'Mã hóa mật khẩu: Sử dụng thuật toán Bcrypt với hệ số Salt rounds cao, ngăn chặn hoàn toàn việc lộ mật khẩu gốc ngay cả đối với Quản trị viên hệ thống.',
            'Mã hóa API Key & Dữ liệu nhạy cảm: Áp dụng chuẩn mã hóa đối xứng Fernet AES-256 đối với các khóa API ngân hàng và nhà phát triển.',
            'Bảo mật phiên đăng nhập: Mã JWT (JSON Web Token) được ký điện tử bảo mật với thời hạn hết hạn xác thực nghiêm ngặt.',
            'Môi trường chạy biệt lập: Cơ sở dữ liệu SQLite áp dụng cơ chế WAL (Write-Ahead Logging) với quyền hạn phân vùng nghiêm ngặt.'
          ]
        },
        {
          heading: '5. Quyền Lợi Của Bạn Đối Với Dữ Liệu (GDPR & Quyền Riêng Tư)',
          content: [
            'Quyền tra cứu: Bạn có quyền xem lại toàn bộ lịch sử quẻ bài và giao dịch cá nhân trong trang Lịch Sử và Hồ Sơ.',
            'Quyền xóa bỏ: Bạn có thể chủ động bấm nút "Xóa Toàn Bộ Lịch Sử" bất kỳ lúc nào để dọn sạch dữ liệu trải bài trong quá khứ khỏi cơ sở dữ liệu.',
            'Quyền yêu cầu đóng tài khoản: Bạn có thể liên hệ Ban Quản Trị để yêu cầu xóa vĩnh viễn tài khoản và toàn bộ dữ liệu định danh liên quan.'
          ]
        }
      ]
    },
    disclaimer: {
      id: 'disclaimer',
      title: 'Tuyên Bố Miễn Trừ Trách Nhiệm',
      subtitle: 'Khuyến cáo pháp lý quan trọng về bản chất dịch vụ chiêm nghiệm Tarot',
      lastUpdated: '03/11/2026',
      sections: [
        {
          heading: '1. Bản Chất Giải Trí & Định Hướng Tâm Lý Cá Nhân',
          content: [
            'Tarot Talk là một ứng dụng hỗ trợ chiêm nghiệm cá nhân và giải tỏa căng thẳng tâm lý, ứng dụng mô hình Trí Tuệ Nhân Tạo (AI) kết hợp nghệ thuật biểu tượng 78 lá bài Tarot cổ điển.',
            'Mục đích cốt lõi của nền tảng là cung cấp những góc nhìn đa chiều, phản chiếu tiềm thức, gợi mở trực giác và truyền cảm hứng sống tích cực cho người dùng.'
          ]
        },
        {
          heading: '2. KHÔNG THAY THẾ TƯ VẤN Y TẾ & TÂM THẦN HỌC',
          content: [
            'Toàn bộ nội dung luận giải trên Tarot Talk TUYỆT ĐỐI KHÔNG phải là lời khuyên y tế, chẩn đoán tâm thần, phác đồ điều trị hay sự thay thế cho bác sĩ tâm lý chuyên nghiệp.',
            'Nếu bạn hoặc người thân đang gặp các vấn đề nghiêm trọng về trầm cảm, rối loạn âu lo, khủng hoảng tâm lý hoặc có ý nghĩ tiêu cực, vui lòng tìm kiếm sự trợ giúp khẩn cấp từ các cơ sở y tế chuyên khoa hoặc đường dây nóng cứu trợ tâm lý gần nhất.'
          ]
        },
        {
          heading: '3. KHÔNG THAY THẾ TƯ VẤN TÀI CHÍNH & PHÁP LÝ',
          content: [
            'Các thông điệp liên quan đến "Sự nghiệp", "Tài chính", "Đầu tư" mang tính chất triết lý và khơi gợi tư duy, KHÔNG phải là lời khuyên đầu tư tài chính, chứng khoán, tiền tệ hay kinh doanh.',
            'Tarot Talk không cung cấp lời khuyên pháp lý hoặc định đoạt các tranh chấp pháp lý. Vui lòng tham vấn luật sư hoặc chuyên gia tài chính có chứng chỉ trước khi đưa ra các quyết định quan trọng.'
          ]
        },
        {
          heading: '4. Quyền Tự Quyết & Trách Nhiệm Bản Thân',
          content: [
            'Tarot không ấn định một tương lai bất biến hay số phận định sẵn. Tương lai luôn được định hình bởi những lựa chọn, hành động và nỗ lực thực tế của chính bạn trong từng khoảnh khắc hiện tại.',
            'Người dùng tự chịu trách nhiệm 100% đối với mọi suy nghĩ, quyết định, hành vi và kết quả trong cuộc sống cá nhân. Tarot Talk và đội ngũ phát triển hoàn toàn được miễn trừ khỏi mọi trách nhiệm pháp lý đối với bất kỳ tổn thất, tranh chấp hoặc thiệt hại phát sinh từ việc sử dụng thông tin của nền tảng.'
          ]
        }
      ]
    },
    refund: {
      id: 'refund',
      title: 'Chính Sách Nạp & Sử Dụng Token',
      subtitle: 'Quy chế giao dịch năng lượng số, thời hạn và tiếp nhận khiếu nại',
      lastUpdated: '03/11/2026',
      sections: [
        {
          heading: '1. Quy Chế Nạp Năng Lượng (Tokens)',
          content: [
            'Năng lượng (Tokens) là đơn vị tiền tệ kỹ thuật số nội bộ dùng để thực hiện các trải bài chiêm nghiệm AI trên nền tảng Tarot Talk.',
            'Quá trình nạp token được thực hiện tự động 24/7 qua cổng quét mã VietQR SePay vào tài khoản ngân hàng chính thức của hệ thống.',
            'Sau khi chuyển khoản thành công với đúng nội dung chuyển khoản theo yêu cầu, hệ thống sẽ tự động cộng token vào tài khoản của bạn trong vòng 5 đến 30 giây.'
          ]
        },
        {
          heading: '2. Thời Hạn & Giá Trị Sử Dụng',
          content: [
            'Token năng lượng sau khi nạp KHÔNG CÓ THỜI HẠN HẾT HẠN. Bạn có thể sử dụng bất kỳ lúc nào tùy ý.',
            'Token trong tài khoản không bị trừ phí duy trì hay hao hụt theo thời gian.',
            'Token không có giá trị quy đổi ngược lại thành tiền mặt hoặc chuyển nhượng giữa các tài khoản người dùng khác nhau.'
          ]
        },
        {
          heading: '3. Chính Sách Hoàn Tiền (Refund Policy)',
          content: [
            'Do tính chất dịch vụ kỹ thuật số được tiêu hao tức thì khi mô hình AI hoàn thành việc luận giải quẻ bài, số token đã tiêu dùng sẽ KHÔNG THỂ HOÀN LẠI.',
            'Trường hợp phát sinh sự cố thanh toán (Ví dụ: Đã chuyển khoản đúng nhưng quá 10 phút chưa được cộng token, chuyển khoản nhầm nội dung, hoặc hệ thống gặp trục trặc kỹ thuật làm mất quẻ bài), chúng tôi cam kết tiếp nhận và giải quyết quyền lợi cho bạn 100%:'
          ]
        },
        {
          heading: '4. Quy Trình Tiếp Nhận & Xử Lý Khiếu Nại',
          content: [
            'Bước 1: Mở mục "Hồ Sơ" hoặc tab "Hỗ Trợ / Báo Cáo" trên giao diện.',
            'Bước 2: Gửi thông tin bao gồm Tên tài khoản, Mã đơn hàng / Mã giao dịch SePay và ảnh chụp biên lai chuyển tiền.',
            'Bước 3: Đội ngũ Admin sẽ đối soát trực tiếp trên hệ thống ngân hàng trong vòng tối đa 24 giờ làm việc. Nếu lỗi từ phía hệ thống, chúng tôi sẽ lập tức cộng bù đủ số token tương ứng kèm ưu đãi bồi hoàn hoặc hoàn tiền trực tiếp về tài khoản ngân hàng của bạn.'
          ]
        }
      ]
    }
  },
  en: {
    terms: {
      id: 'terms',
      title: 'Terms of Service',
      subtitle: 'Guidelines and conditions governing the use of Tarot Talk',
      lastUpdated: '2026-11-03',
      sections: [
        {
          heading: '1. Acceptance of Terms',
          content: [
            'By accessing, registering an account, or using Tarot Talk, you acknowledge that you have read, understood, and agreed to be bound by all the terms in this document.',
            'If you do not agree with any part of these terms, please discontinue using the service immediately.'
          ]
        },
        {
          heading: '2. Eligibility & Legal Age',
          content: [
            'Tarot Talk is intended for individuals aged 16 and older, or those with the consent and supervision of a parent or legal guardian.',
            'Users are responsible for ensuring all information provided during account creation is accurate, complete, and lawful.'
          ]
        },
        {
          heading: '3. User Accounts & Token Security',
          content: [
            'You are solely responsible for safeguarding your login credentials, password, and energy tokens in your account.',
            'Each account is personal to the registered user and may not be transferred, resold, or shared with third parties for any commercial purposes.',
            'If you suspect unauthorized access, you must notify the administration immediately so appropriate protective measures can be taken.'
          ]
        },
        {
          heading: '4. Code of Conduct & Prohibited Activities',
          content: [
            'It is strictly prohibited to misuse the platform for extreme superstition, threats, harassment, defamatory actions, or promoting violence.',
            'You must not interfere with, cyberattack, reverse-engineer, scrape, or exploit vulnerabilities within Tarot Talk systems.',
            'Any fraudulent payment attempts or falsifying VietQR payment receipts will lead to immediate permanent termination.'
          ]
        },
        {
          heading: '5. Intellectual Property Rights',
          content: [
            'All UI designs, logos, source code, 3D animations, algorithms, and curated Tarot interpretations on the platform are the exclusive intellectual property of Tarot Talk.',
            'You are granted a personal, non-commercial license to use the service and may not copy, distribute, or reproduce any assets without explicit written permission.'
          ]
        },
        {
          heading: '6. Modifications & Termination',
          content: [
            'Tarot Talk reserves the right to update, modify, or temporarily suspend services for technical upgrades or routine maintenance.',
            'We reserve the right to suspend or terminate accounts of users who violate these Terms without refunding remaining token balances.'
          ]
        }
      ]
    },
    privacy: {
      id: 'privacy',
      title: 'Privacy Policy',
      subtitle: 'Protecting personal data in compliance with GDPR & Google OAuth Verification',
      lastUpdated: '2026-11-03',
      sections: [
        {
          heading: '1. Data We Collect',
          content: [
            'Google OAuth 2.0 Information: When choosing Google Sign-In, we collect only essential public profile data explicitly authorized by you: Email, Display Name, and Profile Picture URL. We NEVER access your contacts, Google Drive, or personal inbox.',
            'Direct Registration Data: Email, Username, and Password (securely hashed via Bcrypt).',
            'Personal Reading History: The 3 Tarot cards drawn, inquiry domain (Love, Career, Finance...), and your question to display in your personal Destiny Archive.',
            'Transaction Logs: VietQR SePay transaction ID, deposit timestamp, and energy token balances.'
          ]
        },
        {
          heading: '2. How We Use Your Data',
          content: [
            'To authenticate your identity and maintain secure login sessions on our system.',
            'To generate AI interpretations upon your request and store your reading history for personal review.',
            'To track token balances and verify automated banking transactions.',
            'To continuously improve AI performance and refine user experience.'
          ]
        },
        {
          heading: '3. Absolute Commitment Regarding Third Parties',
          content: [
            'Tarot Talk firmly commits to NEVER selling, renting, trading, or commercializing your personal information to advertising networks or third parties.',
            'Data sent to large language model providers (Google Gemini / OpenAI) consists purely of anonymized prompt queries solely for the purpose of generating your Tarot reading.'
          ]
        },
        {
          heading: '4. Industry-Standard Security Safeguards',
          content: [
            'Password Hashing: Uses the Bcrypt algorithm with high salt rounds, ensuring raw passwords remain inaccessible even to system administrators.',
            'API Key & Secret Encryption: Employs Fernet AES-256 symmetric encryption for banking gateway and developer API secrets.',
            'Session Protection: Secure JSON Web Tokens (JWT) digitally signed with strict expiration boundaries.',
            'Isolated Environment: SQLite database running in WAL mode with strict access controls.'
          ]
        },
        {
          heading: '5. Your Data Rights (GDPR & Privacy)',
          content: [
            'Right to Access: You can inspect your entire reading and transaction history anytime in the History and Profile tabs.',
            'Right to Erasure: You can click "Clear Entire History" at any time to permanently wipe your reading records from the database.',
            'Account Deletion: You can contact our admin team to request permanent deletion of your account and all associated identity data.'
          ]
        }
      ]
    },
    disclaimer: {
      id: 'disclaimer',
      title: 'Tarot & Spiritual Disclaimer',
      subtitle: 'Crucial legal disclaimer regarding the nature of Tarot readings',
      lastUpdated: '2026-11-03',
      sections: [
        {
          heading: '1. Entertainment & Personal Reflection Nature',
          content: [
            'Tarot Talk is an application intended for personal reflection, spiritual contemplation, and psychological stress relief, combining AI language models with 78 classical Tarot archetypes.',
            'The core objective of this platform is to provide multi-dimensional perspectives, mirror the subconscious, inspire intuition, and foster positive personal growth.'
          ]
        },
        {
          heading: '2. NOT A SUBSTITUTE FOR MEDICAL OR PSYCHIATRIC CARE',
          content: [
            'All interpretations provided on Tarot Talk are STRICTLY NOT medical advice, psychiatric diagnosis, treatment protocols, or substitutes for licensed mental health care.',
            'If you or someone you know is suffering from severe depression, anxiety disorders, mental crisis, or suicidal thoughts, please immediately seek emergency care from medical facilities or accredited crisis hotlines.'
          ]
        },
        {
          heading: '3. NOT A SUBSTITUTE FOR FINANCIAL OR LEGAL ADVICE',
          content: [
            'Messages concerning "Career", "Finance", or "Investments" are philosophical and contemplative prompts, NOT financial, stock, currency, or business investment guidance.',
            'Tarot Talk does not provide legal advice or dispute resolution. Please consult certified attorneys or licensed financial advisors before making critical life choices.'
          ]
        },
        {
          heading: '4. Free Will & Personal Responsibility',
          content: [
            'Tarot does not dictate an unalterable future or predestined fate. Your future is continuously shaped by your conscious decisions, actions, and real-world efforts in every present moment.',
            'Users bear 100% responsibility for their own choices, actions, and life outcomes. Tarot Talk and its creators are fully exempt from any legal liability for any damages, losses, or consequences arising from the use of this service.'
          ]
        }
      ]
    },
    refund: {
      id: 'refund',
      title: 'Token & Refund Policy',
      subtitle: 'Digital energy currency regulations, validity, and dispute resolution',
      lastUpdated: '2026-11-03',
      sections: [
        {
          heading: '1. Token Energy Mechanics',
          content: [
            'Energy tokens are internal digital credits utilized to perform AI Tarot interpretations on Tarot Talk.',
            'Token top-ups are processed automatically 24/7 via VietQR SePay directly to our official system bank account.',
            'Upon successful transfer with the correct payment reference, tokens are automatically credited to your balance within 5 to 30 seconds.'
          ]
        },
        {
          heading: '2. Validity & Usage Value',
          content: [
            'Purchased energy tokens HAVE NO EXPIRATION DATE. You may utilize them whenever you choose.',
            'Tokens in your balance do not incur maintenance or dormancy fees.',
            'Tokens hold no cash surrender value and cannot be transferred between different user accounts.'
          ]
        },
        {
          heading: '3. Refund Policy',
          content: [
            'Due to the digital and instantly consumable nature of AI computations upon generating a reading, tokens once consumed CANNOT BE REFUNDED.',
            'In case of genuine transaction anomalies (e.g., successful transfer not credited after 10 minutes, incorrect transfer reference, or system failure during generation), we guarantee 100% review and resolution:'
          ]
        },
        {
          heading: '4. Dispute & Inquiry Resolution Protocol',
          content: [
            'Step 1: Navigate to the "Profile" or "Reports / Support" section in the application.',
            'Step 2: Submit your Username, SePay Transaction Reference ID, and a clear screenshot of your bank transfer receipt.',
            'Step 3: Our administrator will audit the bank records within a maximum of 24 business hours. If an anomaly is verified, we will immediately credit the missing tokens along with compensatory credits, or issue a direct refund to your bank account.'
          ]
        }
      ]
    }
  }
};

