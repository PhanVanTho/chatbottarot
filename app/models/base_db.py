import sqlite3
import os
from app.config import settings

# Default Markdown content for policies in VI and EN

DEFAULT_POLICIES = [
    {
        "slug": "terms",
        "title_vi": "Điều Khoản Dịch Vụ",
        "title_en": "Terms of Service",
        "content_vi": """# ĐIỀU KHOẢN DỊCH VỤ TAROT TALK
*Cập nhật lần cuối: Ngày 03 tháng 11 năm 2026*

Chào mừng bạn đến với **Tarot Talk** — Nền tảng chiêm nghiệm cá nhân và thấu hiểu vận mệnh ứng dụng Trí Tuệ Nhân Tạo (AI). Bằng việc truy cập, tạo tài khoản hoặc sử dụng dịch vụ của chúng tôi, bạn xác nhận rằng bạn đã đọc, hiểu rõ và đồng ý tuân thủ toàn bộ các điều khoản quy định dưới đây.

---

## 1. Chấp Thuận Điều Khoản
Khi sử dụng bất kỳ tính năng nào trên Tarot Talk, bạn tạo lập một thỏa thuận pháp lý ràng buộc với Tarot Talk. Nếu bạn không đồng ý với bất kỳ phần nào trong các điều khoản này, vui lòng ngừng sử dụng dịch vụ ngay lập tức.

## 2. Điều Kiện Độ Tuổi & Năng Lực Pháp Lý
- Dịch vụ dành cho cá nhân từ đủ **16 tuổi trở lên**, hoặc người có sự đồng ý và giám sát trực tiếp của cha mẹ/người giám hộ hợp pháp.
- Người dùng cam kết cung cấp thông tin chính xác, trung thực và tự chịu trách nhiệm về năng lực hành vi dân sự của mình khi tham gia nền tảng.

## 3. Tài Khoản & Bảo Mật Năng Lượng Token
- Mỗi tài khoản được liên kết với một cá nhân duy nhất thông qua Email hoặc tài khoản Google OAuth 2.0.
- Bạn có trách nhiệm bảo mật thông tin đăng nhập và mật khẩu của mình. Mọi hoạt động phát sinh từ tài khoản của bạn sẽ được xem là do chính bạn thực hiện.
- Token năng lượng được dùng để chi trả cho các lần giải mã quẻ bài AI. Token không có giá trị chuyển nhượng, mua bán lại hoặc quy đổi thành tiền mặt.

## 4. Quy Tắc Ứng Xử & Các Hành Vi Bị Nghiêm Cấm
Bạn cam kết KHÔNG thực hiện các hành vi sau:
- Sử dụng nền tảng để tuyên truyền mê tín dị đoan cực đoan, đe dọa, xúc phạm hoặc quấy rối người khác.
- Can thiệp, tấn công mạng, dịch ngược mã nguồn (reverse engineer) hoặc khai thác lỗ hổng bảo mật của hệ thống.
- Làm giả biên lai chuyển khoản, gian lận thanh toán VietQR hoặc lợi dụng kẽ hở để trục lợi token.

## 5. Quyền Sở Hữu Trí Tuệ
Toàn bộ mã nguồn, thiết kế giao diện, logo thương hiệu, đồ họa 3D, dữ liệu 78 lá bài Tarot và thuật toán trên Tarot Talk thuộc quyền sở hữu trí tuệ độc quyền của ban quản trị. Mọi hành vi sao chép, trích xuất dữ liệu trái phép nhằm mục đích thương mại đều bị nghiêm cấm.

## 6. Điều Chỉnh & Chấm Dứt Dịch Vụ
Tarot Talk bảo lưu quyền cập nhật, bổ sung các điều khoản này bất kỳ lúc nào để phù hợp với quy định pháp luật và hoạt động thực tế. Chúng tôi có quyền khóa hoặc chấm dứt vĩnh viễn các tài khoản có hành vi vi phạm nghiêm trọng mà không cần thông báo trước.
""",
        "content_en": """# TAROT TALK TERMS OF SERVICE
*Last Updated: November 03, 2026*

Welcome to **Tarot Talk** — An intuitive AI-powered personal contemplation and destiny reflection platform. By accessing, creating an account, or utilizing our services, you acknowledge that you have read, understood, and agreed to be bound by all the terms set forth herein.

---

## 1. Acceptance of Terms
By accessing or using any feature on Tarot Talk, you enter into a legally binding agreement. If you do not agree with any part of these terms, please discontinue using the service immediately.

## 2. Eligibility & Legal Age
- Tarot Talk is intended for individuals aged **16 years or older**, or minors under direct supervision and consent of a parent or legal guardian.
- You agree to provide true, accurate, and current information when creating your account.

## 3. User Accounts & Token Security
- Each account is linked to a single individual via Email or Google OAuth 2.0.
- You are solely responsible for maintaining the confidentiality of your credentials. Any activity under your account is deemed performed by you.
- Energy tokens are internal credits used for AI card interpretation computations and hold no cash surrender value or transferability.

## 4. Code of Conduct & Prohibitions
You strictly agree NOT to:
- Exploit the platform to promote extreme superstition, harassment, defamation, or hate speech.
- Interfere with, cyberattack, reverse-engineer, or exploit security vulnerabilities.
- Falsify VietQR transaction receipts or engage in fraudulent payment schemes.

## 5. Intellectual Property
All source code, UI designs, brand marks, 3D assets, curated Tarot interpretations, and algorithms are the exclusive intellectual property of Tarot Talk. Unauthorized reproduction or commercial scraping is strictly prohibited.

## 6. Amendments & Termination
Tarot Talk reserves the right to modify these terms at any time. We hold the discretion to suspend or permanently terminate accounts violating these terms without prior notice.
"""
    },
    {
        "slug": "privacy",
        "title_vi": "Chính Sách Bảo Mật",
        "title_en": "Privacy Policy",
        "content_vi": """# CHÍNH SÁCH BẢO MẬT DỮ LIỆU TAROT TALK
*Tiêu chuẩn bảo vệ dữ liệu cá nhân theo GDPR & Google OAuth Verification*
*Cập nhật lần cuối: Ngày 03 tháng 11 năm 2026*

Tarot Talk tôn trọng quyền riêng tư của bạn và cam kết bảo vệ dữ liệu cá nhân ở mức cao nhất. Bản Chính Sách Bảo Mật này giải thích minh bạch cách chúng tôi thu thập, sử dụng và bảo vệ thông tin của bạn.

---

## 1. Dữ Liệu Chúng Tôi Thu Thập
- **Dữ liệu Google OAuth 2.0:** Khi bạn đăng nhập bằng Google, chúng tôi chỉ nhận các thông tin công khai cơ bản được bạn phê duyệt: `Email`, `Họ tên hiển thị` và `Ảnh đại diện (Avatar URL)`. Chúng tôi tuyệt đối KHÔNG truy cập danh bạ, Google Drive hay email cá nhân của bạn.
- **Dữ liệu đăng ký trực tiếp:** Địa chỉ Email, Tên đăng nhập và Mật khẩu (được mã hóa băm Bcrypt an toàn).
- **Lịch sử trải bài cá nhân:** 3 lá bài bạn đã rút, lĩnh vực chiêm nghiệm (Tình cảm, Sự nghiệp, Tài chính...) và câu hỏi của bạn để bạn có thể xem lại trong mục Lịch Sử.
- **Nhật ký thanh toán:** Mã giao dịch chuyển khoản VietQR SePay, thời gian nạp và số dư token năng lượng.

## 2. Mục Đích Sử Dụng Dữ Liệu
Dữ liệu của bạn chỉ được sử dụng cho các mục đích hợp pháp sau:
- Định danh và duy trì phiên đăng nhập bảo mật trên hệ thống.
- Cung cấp dịch vụ giải mã quẻ bài Tarot theo yêu cầu của bạn.
- Đối soát giao dịch nạp token tự động qua hệ thống ngân hàng.
- Nâng cao độ chính xác và chất lượng trải nghiệm của AI.

## 3. Cam Kết Tuyệt Đối Về Dữ Liệu
> **CHÚNG TÔI TUYỆT ĐỐI KHÔNG BÁN, CHO THUÊ HOẶC CHIA SẺ THÔNG TIN CÁ NHÂN CỦA BẠN CHO BẤT KỲ BÊN THỨ BA HOẶC MẠNG LƯỚI QUẢNG CÁO NÀO VÌ BẤT KỲ MỤC ĐÍCH GÌ.**

Dữ liệu gửi tới các nhà cung cấp mô hình ngôn ngữ lớn (Google Gemini / OpenAI) ở dạng câu hỏi văn bản thuần túy, hoàn toàn ẩn danh và chỉ phục vụ duy nhất cho việc sinh câu trả lời giải bài.

## 4. Các Biện Pháp An Toàn Kỹ Thuật Đạt Chuẩn
- **Mã hóa mật khẩu:** Thuật toán Bcrypt với hệ số Salt Rounds cao, không thể giải mã ngược ngay cả đối với Quản trị viên.
- **Mã hóa API Key:** Chuẩn mã hóa đối xứng **Fernet AES-256** đối với các khóa bí mật của cổng thanh toán và nhà phát triển.
- **Bảo mật phiên đăng nhập:** JSON Web Token (JWT) có chữ ký số điện tử bảo mật và thời hạn hết hạn xác thực nghiêm ngặt.
- **Cô lập cơ sở dữ liệu:** SQLite chạy ở chế độ WAL (Write-Ahead Logging) với cơ chế phân quyền bảo mật cấp hệ điều hành.

## 5. Quyền Lợi Của Bạn Đối Với Dữ Liệu (Chuẩn GDPR)
- **Quyền tra cứu:** Bạn có thể xem toàn bộ lịch sử quẻ bài và thông tin hồ sơ bất kỳ lúc nào.
- **Quyền xóa dữ liệu:** Bạn có toàn quyền sử dụng nút **"Xóa Toàn Bộ Lịch Sử"** để xóa sạch dữ liệu quẻ bài trong quá khứ khỏi cơ sở dữ liệu.
- **Quyền yêu cầu xóa tài khoản:** Bạn có thể yêu cầu Ban Quản Trị xóa vĩnh viễn tài khoản và toàn bộ thông tin định danh liên quan.
""",
        "content_en": """# TAROT TALK PRIVACY POLICY
*Compliant with GDPR & Google OAuth 2.0 Verification Standards*
*Last Updated: November 03, 2026*

Tarot Talk honors your privacy and is dedicated to safeguarding your personal information. This Privacy Policy transparently outlines how your data is collected, utilized, and protected.

---

## 1. Information We Collect
- **Google OAuth 2.0 Data:** When you sign in with Google, we receive only authorized public profile details: `Email`, `Display Name`, and `Avatar URL`. We NEVER access your contacts, Google Drive, or personal inbox.
- **Direct Registration Data:** Email address, Username, and Password (securely hashed via Bcrypt).
- **Personal Reading History:** The 3 Tarot cards selected, inquiry realm (Love, Career, Finance...), and your question to maintain your personal reading archive.
- **Transaction Logs:** VietQR SePay transaction reference numbers, deposit timestamps, and energy token balances.

## 2. How We Utilize Your Data
Your information is processed strictly for legitimate purposes:
- Authenticating your identity and maintaining secure user sessions.
- Generating tailored AI Tarot interpretations upon your request.
- Verifying automated bank transfers and updating token balances.
- Enhancing AI model accuracy and elevating user experience.

## 3. Absolute Privacy Commitment
> **WE FIRMLY COMMIT TO NEVER SELLING, RENTING, OR SHARING YOUR PERSONAL INFORMATION WITH ANY THIRD PARTIES OR ADVERTISING NETWORKS FOR ANY PURPOSE.**

Data transmitted to large language model providers (Google Gemini / OpenAI) consists purely of anonymized text queries solely to synthesize reading responses.

## 4. Technical Safeguards & Encryption
- **Password Hashing:** Industry-standard Bcrypt algorithm with high salt rounds.
- **API Secret Encryption:** Symmetric **Fernet AES-256** encryption for payment gateway secrets.
- **Session Security:** Digitally signed JSON Web Tokens (JWT) with strict expiration limits.
- **Database Isolation:** Production-grade SQLite running in WAL mode with strict access boundaries.

## 5. Your Data Rights (GDPR Compliance)
- **Right to Access:** You can inspect your entire reading and payment history at any moment.
- **Right to Erasure:** You can click **"Clear Entire History"** at any time to permanently wipe past reading logs.
- **Account Deletion:** You may contact administrators to request complete account and identity removal.
"""
    },
    {
        "slug": "disclaimer",
        "title_vi": "Tuyên Bố Miễn Trừ Trách Nhiệm",
        "title_en": "Tarot & Spiritual Disclaimer",
        "content_vi": """# TUYÊN BỐ MIỄN TRỪ TRÁCH NHIỆM PHÁP LÝ
*Khuyến cáo quan trọng về bản chất dịch vụ chiêm nghiệm Tarot Talk*
*Cập nhật lần cuối: Ngày 03 tháng 11 năm 2026*

> [!WARNING]
> **VUI LÒNG ĐỌC KỸ TRƯỚC KHI THỰC HIỆN TRẢI BÀI:** Toàn bộ nội dung luận giải trên Tarot Talk chỉ mang tính chất định hướng tâm lý, giải tỏa căng thẳng và giải trí cá nhân. Dịch vụ TUYỆT ĐỐI KHÔNG thay thế cho tư vấn y tế, tâm thần học, tài chính chuyên nghiệp hay pháp lý.

---

## 1. Bản Chất Giải Trí & Chiêm Nghiệm Tiềm Thức
Tarot Talk là ứng dụng kết hợp nghệ thuật biểu tượng 78 lá bài Tarot truyền thống với công nghệ Trí Tuệ Nhân Tạo (AI LLM).
- Mục đích chính của nền tảng là cung cấp những góc nhìn đa chiều, gợi mở trực giác và giúp người dùng tự chiêm nghiệm, thấu hiểu cảm xúc nội tâm.
- Các lời luận giải không phải là chân lý bất biến hay sự dự đoán tương lai tuyệt đối.

## 2. KHÔNG THAY THẾ CHO TƯ VẤN Y TẾ & TÂM THẦN
- Tarot Talk TUYỆT ĐỐI KHÔNG đưa ra chẩn đoán y khoa, phác đồ điều trị tâm lý hay thuốc điều trị.
- Nếu bạn hoặc người thân đang trải qua khủng hoảng tâm lý, trầm cảm nặng, rối loạn âu lo hoặc có suy nghĩ tiêu cực, vui lòng tìm kiếm sự hỗ trợ khẩn cấp từ bác sĩ tâm thần, chuyên gia tâm lý học hoặc các cơ sở y tế chuyên khoa gần nhất.

## 3. KHÔNG THAY THẾ CHO LỜI KHUYÊN ĐẦU TƯ TÀI CHÍNH & PHÁP LÝ
- Các quẻ bài thuộc chủ đề "Tài chính", "Sự nghiệp", "Đầu tư" chỉ mang tính chiêm nghiệm triết học và khơi gợi tư duy logic.
- Tarot Talk KHÔNG khuyến nghị mua bán cổ phiếu, tiền tệ, bất động sản hoặc đầu tư tài chính. Mọi quyết định kinh doanh cần được tham vấn với các chuyên gia tài chính hoặc luật sư có chứng chỉ hành nghề.

## 4. Quyền Tự Quyết & Trách Nhiệm Cá Nhân
- Tương lai không bao giờ là một kịch bản cố định. Tương lai được kiến tạo bởi chính những suy nghĩ, quyết định, hành động và nỗ lực thực tế của bạn trong cuộc sống.
- Người dùng tự chịu trách nhiệm 100% đối với mọi quyết định cá nhân phát sinh sau khi đọc luận giải. Tarot Talk và đội ngũ phát triển hoàn toàn được miễn trừ khỏi mọi trách nhiệm pháp lý đối với bất kỳ tổn thất, tranh chấp hoặc hệ quả nào phát sinh trong đời sống thực của người dùng.
""",
        "content_en": """# LEGAL & SPIRITUAL DISCLAIMER
*Essential Notice Regarding the Nature of Tarot Talk Readings*
*Last Updated: November 03, 2026*

> [!WARNING]
> **PLEASE READ CAREFULLY BEFORE INITIATING A READING:** All interpretations provided on Tarot Talk are strictly intended for personal reflection, psychological contemplation, and entertainment. They do NOT constitute professional medical, psychiatric, financial, or legal advice.

---

## 1. Entertainment & Contemplative Nature
Tarot Talk synergizes 78 classical Tarot archetypes with generative Artificial Intelligence (AI).
- Its primary mission is to offer reflective perspectives, illuminate the subconscious, and foster mindful self-discovery.
- Interpretations represent potential vibrational tendencies, not predetermined prophecies.

## 2. NOT A SUBSTITUTE FOR MEDICAL OR PSYCHIATRIC CARE
- Tarot Talk NEVER provides medical diagnoses, psychological treatment regimens, or clinical prescriptions.
- If you or someone you know is experiencing acute psychological distress, clinical depression, or severe anxiety, please immediately consult licensed mental health professionals or accredited emergency hotlines.

## 3. NOT FINANCIAL, INVESTMENT, OR LEGAL GUIDANCE
- Interpretations in "Finance" or "Career" domains are philosophical and motivational prompts.
- Tarot Talk does NOT provide investment advice or legal counsel. Always consult certified financial planners and licensed attorneys before major decisions.

## 4. Free Will & Personal Accountability
- The future is never immutable. It is continuously forged by your conscious decisions, mindset, and real-world actions.
- You assume 100% responsibility for your own life choices and outcomes. Tarot Talk and its developers are fully indemnified against any claims, losses, or damages resulting from the use of this service.
"""
    },
    {
        "slug": "payment-policy",
        "title_vi": "Chính Sách Nạp & Hoàn Năng Lượng",
        "title_en": "Token & Refund Policy",
        "content_vi": """# CHÍNH SÁCH NẠP & SỬ DỤNG TOKEN NĂNG LƯỢNG
*Quy định giao dịch số, thời hạn sử dụng và tiếp nhận khiếu nại*
*Cập nhật lần cuối: Ngày 03 tháng 11 năm 2026*

Chào mừng bạn đến với quy chế quản lý năng lượng số của Tarot Talk. Nhằm đảm bảo quyền lợi minh bạch tối đa cho khách hàng, chúng tôi quy định rõ ràng về cơ chế nạp tiền, sử dụng token và quy trình đối soát hỗ trợ như sau.

---

## 1. Cơ Chế Nạp Token Năng Lượng
- Năng lượng (Tokens) là đơn vị tín dụng nội bộ dùng để thực hiện các yêu cầu trải bài AI trên hệ thống.
- Giao dịch được thực hiện tự động 24/7 thông qua quét mã VietQR SePay tới tài khoản ngân hàng chính thức của hệ thống.
- Sau khi chuyển khoản thành công với đúng cú pháp nội dung yêu cầu, hệ thống sẽ tự động cộng token vào tài khoản trong vòng từ **5 đến 30 giây**.

## 2. Thời Hạn & Giá Trị Sử Dụng
- Token năng lượng sau khi nạp **KHÔNG CÓ THỜI HẠN HẾT HẠN**. Bạn có thể sử dụng bất kỳ lúc nào tùy ý.
- Số dư trong tài khoản không bị trừ phí duy trì hay hao hụt theo thời gian.
- Token không có giá trị quy đổi ngược lại thành tiền mặt và không được phép chuyển nhượng giữa các tài khoản khác nhau.

## 3. Chính Sách Hoàn Tiền (Refund Policy)
- Do đặc thù sản phẩm kỹ thuật số được tiêu hao năng lượng tức thì khi mô hình AI hoàn thành việc luận giải quẻ bài, số token đã tiêu dùng sẽ **KHÔNG THỂ HOÀN LẠI**.
- Trường hợp phát sinh sự cố kỹ thuật (Ví dụ: Đã chuyển khoản đúng nhưng quá 10 phút chưa nhận được token, chuyển sai cú pháp, hoặc lỗi hệ thống làm gián đoạn quẻ bài), Tarot Talk cam kết bảo vệ quyền lợi 100% cho người dùng.

## 4. Quy Trình Tiếp Nhận & Xử Lý Đối Soát
1. **Bước 1:** Mở mục **Hồ Sơ** hoặc tab **Báo Cáo Sự Cố** trên giao diện ứng dụng.
2. **Bước 2:** Cung cấp Tên tài khoản, Mã đơn hàng / Mã giao dịch SePay và ảnh chụp biên lai chuyển khoản ngân hàng.
3. **Bước 3:** Ban Quản Trị sẽ tra soát dữ liệu ngân hàng trong vòng tối đa **24 giờ làm việc**. Nếu xác nhận lỗi từ phía hệ thống, chúng tôi sẽ lập tức cộng bù đủ số token kèm tặng thêm năng lượng bồi hoàn, hoặc thực hiện hoàn tiền trực tiếp về tài khoản ngân hàng của bạn.
""",
        "content_en": """# TOKEN TOP-UP & REFUND POLICY
*Regulations on Digital Energy Credits, Validity, and Dispute Resolution*
*Last Updated: November 03, 2026*

Welcome to the digital credit management regulations of Tarot Talk. To guarantee absolute transparency, we clearly outline our top-up mechanisms, token usage policies, and dispute resolution protocols.

---

## 1. Token Top-Up Mechanism
- Energy tokens are internal computational credits used to perform AI Tarot interpretations.
- Top-ups operate automatically 24/7 via VietQR SePay scanning to our official bank account.
- Upon successful bank transfer with the exact payment reference code, tokens are credited to your account within **5 to 30 seconds**.

## 2. Validity & Value
- Energy tokens **HAVE NO EXPIRATION DATE**. You may utilize them whenever you wish.
- Your balance is never subject to maintenance, dormancy, or inactivity fees.
- Tokens hold no cash surrender value and cannot be transferred across user accounts.

## 3. Refund Policy
- Because AI computation and card interpretations are delivered and consumed instantly, consumed tokens are **NON-REFUNDABLE**.
- In the event of payment anomalies (e.g., transfer completed with correct reference but tokens uncredited after 10 minutes, system disruptions during generation), Tarot Talk guarantees 100% investigation and resolution.

## 4. Support & Dispute Resolution Protocol
1. **Step 1:** Access the **Profile** or **Reports** tab within the application.
2. **Step 2:** Provide your Username, SePay Transaction Reference ID, and bank receipt screenshot.
3. **Step 3:** Administrators will audit bank records within a maximum of **24 business hours**. Verified anomalies will result in prompt token crediting with complimentary bonus credits, or a direct bank refund.
"""
    }
]


class BaseDB:
    def __init__(self, db_path: str = settings.DB_PATH, timeout: float = 10.0):
        actual_path = db_path or settings.DB_PATH
        if actual_path != ":memory:":
            parent_dir = os.path.dirname(os.path.abspath(actual_path))
            if parent_dir:
                os.makedirs(parent_dir, exist_ok=True)
        self.conn = sqlite3.connect(
            actual_path,
            timeout=timeout,
            check_same_thread=False
        )
        self.conn.row_factory = sqlite3.Row
        self.cursor = self.conn.cursor()
        self._apply_pragmas()
        self._create_tables()

    def _apply_pragmas(self):
        """Áp dụng các cấu hình PRAGMA tối ưu hóa hiệu năng và concurrency"""
        try:
            self.cursor.execute("PRAGMA busy_timeout = 5000;")
            self.cursor.execute("PRAGMA synchronous = NORMAL;")
            self.cursor.execute("PRAGMA temp_store = MEMORY;")
            self.cursor.execute("PRAGMA cache_size = -64000;")
            self.cursor.execute("PRAGMA foreign_keys = ON;")
        except Exception as e:
            print(f"Warning: could not apply pragmas: {e}")

    def _create_tables(self):
        # Thiết lập chế độ WAL một lần duy nhất khi tạo bảng
        try:
            self.cursor.execute("PRAGMA journal_mode = WAL;")
        except Exception:
            pass
        # Create users table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE,
                password TEXT,
                email TEXT UNIQUE,
                full_name TEXT,
                picture_url TEXT,
                is_admin BOOLEAN DEFAULT 0,
                token_balance REAL DEFAULT 0,
                email_verified INTEGER DEFAULT 1,
                email_verified_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Migration an toàn cho bảng users cũ (mặc định email_verified = 1 để không khóa user cũ)
        self.cursor.execute("PRAGMA table_info(users)")
        existing_user_cols = {row[1] for row in self.cursor.fetchall()}
        if "email_verified" not in existing_user_cols:
            self.cursor.execute("ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 1")
        if "email_verified_at" not in existing_user_cols:
            self.cursor.execute("ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP")
        
        # Create token_history table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS token_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                type TEXT, -- 'in' or 'out'
                amount REAL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        # Create base table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS base (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create packages table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS packages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                tokens INTEGER,
                amount_vnd INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create payments table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                package_id INTEGER,
                amount_vnd INTEGER,
                tokens INTEGER,
                status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'failed'
                sepay_id TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)

        # Create chat_logs table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS chat_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                question TEXT,
                answer TEXT,
                tokens_charged REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)

        # Create ai_keys table for encrypted API key management
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS ai_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider TEXT NOT NULL, -- 'gemini' or 'openai'
                key_name TEXT NOT NULL,
                encrypted_key TEXT NOT NULL,
                is_active BOOLEAN DEFAULT 1,
                rpm_limit INTEGER DEFAULT 10,
                rpd_limit INTEGER DEFAULT 1200,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create settings table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            )
        """)
        
        # Initialize default settings if not exists
        default_bonus_str = str(settings.DEFAULT_SIGNUP_BONUS_TOKENS)
        hidden_pkg_flag = "1" if settings.PACKAGE_SELECTOR_HIDDEN_BY_DEFAULT else "0"
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('rate_per_1000', '1.0')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('logo_url', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('site_title', 'Tarot Talk')")
        self.cursor.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES ('signup_bonus_tokens', ?)",
            (default_bonus_str,),
        )
        # Nâng cấp an toàn giá trị mặc định cũ '1.0' lên mức đủ 3 lượt miễn phí nếu chưa từng đổi
        self.cursor.execute(
            "UPDATE settings SET value = ? WHERE key = 'signup_bonus_tokens' AND value = '1.0'",
            (default_bonus_str,),
        )
        self.cursor.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES ('package_selector_hidden_by_default', ?)",
            (hidden_pkg_flag,),
        )
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('maintenance_banner_enabled', '0')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('maintenance_banner_text', '')")
        
        # Create payment_reports table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS payment_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                payment_id INTEGER,
                description TEXT,
                status TEXT DEFAULT 'pending', -- 'pending', 'resolved', 'ignored'
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)

        # Create login_logs table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS login_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                ip_address TEXT,
                user_agent TEXT,
                auth_provider TEXT DEFAULT 'password',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        # Migration for existing login_logs table
        try:
            self.cursor.execute("ALTER TABLE login_logs ADD COLUMN auth_provider TEXT DEFAULT 'password'")
        except sqlite3.OperationalError:
            pass

        # Default settings for Google OAuth
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('google_auth_enabled', '1')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('google_client_id', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('google_client_secret', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('google_redirect_uri', '')")
        
        # Default settings for SePay Gateway
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('sepay_enabled', '1')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('sepay_bank_brand', 'MBBank')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('sepay_account_number', '0327152710')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('sepay_account_holder', 'PHAN VAN THO')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('sepay_api_key', '')")
        
        # Create policies table
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS policies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                title_vi TEXT NOT NULL,
                title_en TEXT NOT NULL,
                content_vi TEXT NOT NULL,
                content_en TEXT NOT NULL,
                is_published BOOLEAN DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Seed default policies if table is empty
        self.cursor.execute("SELECT COUNT(*) FROM policies")
        if self.cursor.fetchone()[0] == 0:
            for p in DEFAULT_POLICIES:
                self.cursor.execute("""
                    INSERT OR IGNORE INTO policies (slug, title_vi, title_en, content_vi, content_en, is_published)
                    VALUES (?, ?, ?, ?, ?, 1)
                """, (p['slug'], p['title_vi'], p['title_en'], p['content_vi'], p['content_en']))

        # Create daily_readings table for Module 1: Daily 1-Card Reading
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS daily_readings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                card_name TEXT NOT NULL,
                card_image TEXT,
                reading_date TEXT NOT NULL,
                energy_title TEXT,
                message TEXT NOT NULL,
                dos TEXT,
                donts TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                UNIQUE(user_id, reading_date)
            )
        """)

        # Create payment_logs table for SePay Webhook Auditing & Idempotency Logs
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS payment_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                payment_id INTEGER,
                sepay_id TEXT,
                gateway TEXT,
                amount_in REAL DEFAULT 0,
                content TEXT,
                reference_code TEXT,
                status TEXT, -- 'success', 'duplicate', 'mismatch', 'not_found', 'invalid', 'error'
                raw_payload TEXT,
                error_message TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create system_settings table for dynamic AI Model switcher and platform params (v2.7.0)
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS system_settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Default settings for Email OTP & Encrypted SMTP/API Configuration (v5.10.0)
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('email_otp_enabled', 'false')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('email_provider', 'smtp')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('smtp_host', 'smtp.gmail.com')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('smtp_port', '587')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('smtp_user_enc', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('smtp_password_enc', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('smtp_from_name', 'Tarot Talk AI')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('email_api_key_enc', '')")

        # Create email_otps table (only stores SHA-256 otp_hash, never plaintext OTP)
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS email_otps (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                purpose TEXT NOT NULL, -- 'register' or 'reset_password'
                otp_hash TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                attempts INTEGER DEFAULT 0,
                max_attempts INTEGER DEFAULT 5,
                used INTEGER DEFAULT 0,
                request_ip TEXT DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Create contact_messages table for landing contact & complaint submissions
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender_name TEXT NOT NULL,
                sender_email TEXT NOT NULL,
                category TEXT NOT NULL DEFAULT 'question',
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                email_sent INTEGER DEFAULT 0,
                email_error TEXT DEFAULT '',
                status TEXT NOT NULL DEFAULT 'new',
                client_ip TEXT DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Default settings for Contact & Landing Support Chatbot
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_admin_email', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_support_email', 'support@tarottalk.vn')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_phone', '1900 6868')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_address', 'TP. Hồ Chí Minh, Việt Nam')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_hours', '08:30 - 22:00 (T2 - CN)')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_facebook', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('support_openai_key_enc', '')")
        self.cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('support_openai_model', 'gpt-4.1-nano')")

        # Optimized performance indexes for SePay verification, reconciliation & Email OTP lookups
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_payments_sepay_id ON payments(sepay_id);")
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);")
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_payment_logs_sepay_id ON payment_logs(sepay_id);")
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_payment_logs_payment_id ON payment_logs(payment_id);")
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(email, purpose, used, created_at);")
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_email_otps_ip ON email_otps(request_ip, created_at);")
        self.cursor.execute("CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status, created_at);")

        self.conn.commit()

    def log_login(self, user_id, ip_address, user_agent, auth_provider='password'):
        self.cursor.execute(
            "INSERT INTO login_logs (user_id, ip_address, user_agent, auth_provider) VALUES (?, ?, ?, ?)",
            (user_id, ip_address, user_agent, auth_provider or 'password')
        )
        self.conn.commit()

    def get_recent_logins(self, limit=50):
        query = """
            SELECT ll.*, u.username, u.email 
            FROM login_logs ll
            JOIN users u ON ll.user_id = u.id
            ORDER BY ll.created_at DESC
            LIMIT ?
        """
        self.cursor.execute(query, (limit,))
        results = []
        for row in self.cursor.fetchall():
            d = dict(row)
            if not d.get("auth_provider"):
                d["auth_provider"] = "password"
            results.append(d)
        return results

    def get_setting(self, key, default=None):
        self.cursor.execute("SELECT value FROM settings WHERE key = ?", (key,))
        row = self.cursor.fetchone()
        return row['value'] if row else default

    def set_setting(self, key, value):
        self.cursor.execute("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", (key, str(value)))
        self.conn.commit()

    def get_ai_model_config(self) -> dict:
        """
        Lấy cấu hình Model AI động (v2.7.0):
        - Ưu tiên bảng system_settings
        - Fallback sang settings
        - Fallback sang .env
        """
        provider = None
        model = None
        temperature = None
        max_tokens = None

        # 1. Thử lấy từ system_settings
        try:
            self.cursor.execute("SELECT key, value FROM system_settings WHERE key IN ('ai_provider', 'ai_model', 'ai_temperature', 'ai_max_tokens')")
            for r in self.cursor.fetchall():
                if r['key'] == 'ai_provider': provider = r['value']
                elif r['key'] == 'ai_model': model = r['value']
                elif r['key'] == 'ai_temperature': temperature = r['value']
                elif r['key'] == 'ai_max_tokens': max_tokens = r['value']
        except Exception:
            pass

        # 2. Fallback sang settings nếu chưa có
        if not provider: provider = self.get_setting("ai_provider")
        if not model: model = self.get_setting("ai_model")
        if not temperature: temperature = self.get_setting("ai_temperature")
        if not max_tokens: max_tokens = self.get_setting("ai_max_tokens")

        # 3. Fallback sang .env
        if not provider:
            provider = os.environ.get("LLM_NAME", "gemini").lower().strip()
        if not model:
            if provider in ("openai", "gpt"):
                model = os.environ.get("OPENAI_LLM_MODEL_NAME", "gpt-4o-mini").strip()
            elif provider in ("deepseek", "deepseek-ai"):
                model = os.environ.get("DEEPSEEK_LLM_MODEL_NAME", "deepseek-chat").strip()
            else:
                model = os.environ.get("GOOGLE_LLM_MODEL_NAME", "gemini-2.5-flash-lite").strip()

        try:
            temp_float = float(temperature) if temperature is not None else 0.7
        except (ValueError, TypeError):
            temp_float = 0.7

        try:
            tokens_int = int(max_tokens) if max_tokens is not None else 4096
        except (ValueError, TypeError):
            tokens_int = 4096

        return {
            "provider": provider,
            "model": model,
            "temperature": temp_float,
            "max_tokens": tokens_int,
        }

    def save_ai_model_config(self, provider: str, model: str, temperature: float = 0.7, max_tokens: int = 4096) -> bool:
        """
        Lưu cấu hình Model AI vào cả system_settings và settings table (v2.7.0).
        """
        clean_provider = provider.lower().strip()
        clean_model = model.strip()
        clean_temp = str(round(float(temperature), 2))
        clean_tokens = str(int(max_tokens))

        try:
            # Lưu vào system_settings
            self.cursor.execute("""
                INSERT INTO system_settings (key, value, updated_at) 
                VALUES ('ai_provider', ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
            """, (clean_provider,))
            self.cursor.execute("""
                INSERT INTO system_settings (key, value, updated_at) 
                VALUES ('ai_model', ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
            """, (clean_model,))
            self.cursor.execute("""
                INSERT INTO system_settings (key, value, updated_at) 
                VALUES ('ai_temperature', ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
            """, (clean_temp,))
            self.cursor.execute("""
                INSERT INTO system_settings (key, value, updated_at) 
                VALUES ('ai_max_tokens', ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
            """, (clean_tokens,))
        except Exception as e:
            print(f"[DB] Could not write to system_settings: {e}")

        # Đồng bộ vào settings
        self.set_setting("ai_provider", clean_provider)
        self.set_setting("ai_model", clean_model)
        self.set_setting("ai_temperature", clean_temp)
        self.set_setting("ai_max_tokens", clean_tokens)
        self.conn.commit()
        return True

    def get_google_oauth_settings(self):
        """Lấy cấu hình Google OAuth 2.0 (ưu tiên database, fallback sang .env)."""
        from app.security.crypto import decrypt_api_key
        
        enabled_val = self.get_setting("google_auth_enabled", "1")
        enabled = str(enabled_val).strip() != "0"
        
        client_id = self.get_setting("google_client_id", "")
        if not client_id or not client_id.strip():
            client_id = settings.GOOGLE_CLIENT_ID or ""
        else:
            client_id = client_id.strip()
            
        encrypted_secret = self.get_setting("google_client_secret", "")
        if encrypted_secret and encrypted_secret.strip():
            decrypted = decrypt_api_key(encrypted_secret.strip())
            client_secret = decrypted if decrypted else encrypted_secret.strip()
        else:
            client_secret = settings.GOOGLE_CLIENT_SECRET or ""
            
        redirect_uri = self.get_setting("google_redirect_uri", "")
        if not redirect_uri or not redirect_uri.strip():
            redirect_uri = settings.GOOGLE_REDIRECT_URI or ""
        else:
            redirect_uri = redirect_uri.strip()
            
        return {
            "enabled": enabled,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri
        }

    def save_google_oauth_settings(self, enabled=None, client_id=None, client_secret=None, redirect_uri=None):
        """Lưu cấu hình Google OAuth 2.0 vào database (secret được mã hóa AES-256 Fernet)."""
        from app.security.crypto import encrypt_api_key
        
        if enabled is not None:
            self.set_setting("google_auth_enabled", "1" if enabled else "0")
            
        if client_id is not None:
            self.set_setting("google_client_id", client_id.strip())
            
        if client_secret is not None:
            clean_secret = client_secret.strip()
            # Chỉ mã hóa và lưu khi người dùng nhập secret mới (không chứa ký tự mặt nạ ••)
            if clean_secret and "••" not in clean_secret:
                enc = encrypt_api_key(clean_secret)
                self.set_setting("google_client_secret", enc)
                
        if redirect_uri is not None:
            self.set_setting("google_redirect_uri", redirect_uri.strip())

    def get_sepay_settings(self):
        """Lấy cấu hình cổng thanh toán SePay (ưu tiên database, fallback sang .env)."""
        from app.security.crypto import decrypt_api_key
        
        enabled_val = self.get_setting("sepay_enabled", "1")
        enabled = str(enabled_val).strip() != "0"
        
        bank_brand = self.get_setting("sepay_bank_brand", "")
        if not bank_brand or not bank_brand.strip():
            bank_brand = settings.SEPAY_BANK_BRAND or "MBBank"
        else:
            bank_brand = bank_brand.strip()
            
        account_number = self.get_setting("sepay_account_number", "")
        if not account_number or not account_number.strip():
            account_number = settings.SEPAY_ACCOUNT_NUMBER or "0327152710"
        else:
            account_number = account_number.strip()
            
        account_holder = self.get_setting("sepay_account_holder", "")
        account_holder = account_holder.strip() if account_holder else "PHAN VAN THO"
            
        encrypted_key = self.get_setting("sepay_api_key", "")
        if encrypted_key and encrypted_key.strip():
            decrypted = decrypt_api_key(encrypted_key.strip())
            api_key = decrypted if decrypted else encrypted_key.strip()
        else:
            api_key = settings.SEPAY_API_KEY or ""

        encrypted_webhook_key = self.get_setting("sepay_webhook_api_key", "")
        if encrypted_webhook_key and encrypted_webhook_key.strip():
            decrypted_wh = decrypt_api_key(encrypted_webhook_key.strip())
            webhook_api_key = decrypted_wh if decrypted_wh else encrypted_webhook_key.strip()
        elif getattr(settings, "SEPAY_WEBHOOK_API_KEY", None):
            webhook_api_key = str(settings.SEPAY_WEBHOOK_API_KEY).strip()
        else:
            webhook_api_key = api_key
            
        return {
            "enabled": enabled,
            "bank_brand": bank_brand,
            "account_number": account_number,
            "account_holder": account_holder,
            "api_key": api_key,
            "webhook_api_key": webhook_api_key,
        }

    def save_sepay_settings(
        self,
        enabled=None,
        bank_brand=None,
        account_number=None,
        account_holder=None,
        api_key=None,
        webhook_api_key=None
    ):
        """Lưu cấu hình SePay vào database (API key được mã hóa AES-256 Fernet)."""
        from app.security.crypto import encrypt_api_key
        
        if enabled is not None:
            self.set_setting("sepay_enabled", "1" if enabled else "0")
            
        if bank_brand is not None:
            self.set_setting("sepay_bank_brand", bank_brand.strip())
            
        if account_number is not None:
            self.set_setting("sepay_account_number", account_number.strip())
            
        if account_holder is not None:
            self.set_setting("sepay_account_holder", account_holder.strip())
            
        if api_key is not None:
            clean_key = api_key.strip()
            # Chỉ mã hóa và lưu khi người dùng nhập key mới (không chứa ký tự mặt nạ ••)
            if clean_key and "••" not in clean_key:
                enc = encrypt_api_key(clean_key)
                self.set_setting("sepay_api_key", enc)

        if webhook_api_key is not None:
            clean_wh = webhook_api_key.strip()
            if clean_wh and "••" not in clean_wh:
                enc_wh = encrypt_api_key(clean_wh)
                self.set_setting("sepay_webhook_api_key", enc_wh)

    def get_email_settings(self) -> dict:
        """
        Đọc cấu hình Email/SMTP động tại runtime:
        1. Ưu tiên giải mã smtp_user_enc, smtp_password_enc, email_api_key_enc từ database.db
        2. Fallback đọc SMTP_USER / SMTP_PASSWORD / EMAIL_API_KEY từ .env nếu DB chưa lưu.
        """
        from app.services.crypto_service import decrypt_secret

        enabled_raw = str(self.get_setting("email_otp_enabled", "false")).strip().lower()
        email_otp_enabled = enabled_raw in ("true", "1", "yes", "on")

        email_provider = (
            self.get_setting("email_provider", "")
            or getattr(settings, "EMAIL_PROVIDER", "")
            or os.getenv("EMAIL_PROVIDER", "smtp")
            or "smtp"
        ).strip().lower()
        if email_provider not in ("smtp", "resend", "brevo"):
            email_provider = "smtp"

        smtp_host = (
            self.get_setting("smtp_host", "")
            or getattr(settings, "SMTP_HOST", "")
            or os.getenv("SMTP_HOST", "smtp.gmail.com")
            or "smtp.gmail.com"
        ).strip()

        raw_port = (
            self.get_setting("smtp_port", "")
            or str(getattr(settings, "SMTP_PORT", "") or os.getenv("SMTP_PORT", "587") or "587")
        )
        try:
            smtp_port = int(str(raw_port).strip() or "587")
        except (TypeError, ValueError):
            smtp_port = 587

        smtp_from_name = (
            self.get_setting("smtp_from_name", "")
            or getattr(settings, "SMTP_FROM_NAME", "")
            or os.getenv("SMTP_FROM_NAME", "Tarot Talk AI")
            or "Tarot Talk AI"
        ).strip()

        smtp_user_enc = (self.get_setting("smtp_user_enc", "") or "").strip()
        smtp_user = decrypt_secret(smtp_user_enc) if smtp_user_enc else ""
        if not smtp_user:
            smtp_user = (
                getattr(settings, "SMTP_USER", "")
                or os.getenv("SMTP_USER", "")
                or ""
            ).strip()

        smtp_password_enc = (self.get_setting("smtp_password_enc", "") or "").strip()
        smtp_password = decrypt_secret(smtp_password_enc) if smtp_password_enc else ""
        if not smtp_password:
            smtp_password = (
                getattr(settings, "SMTP_PASSWORD", "")
                or os.getenv("SMTP_PASSWORD", "")
                or ""
            ).strip()

        email_api_key_enc = (self.get_setting("email_api_key_enc", "") or "").strip()
        email_api_key = decrypt_secret(email_api_key_enc) if email_api_key_enc else ""
        if not email_api_key:
            email_api_key = (
                getattr(settings, "EMAIL_API_KEY", "")
                or os.getenv("EMAIL_API_KEY", "")
                or ""
            ).strip()

        return {
            "email_otp_enabled": email_otp_enabled,
            "email_provider": email_provider,
            "smtp_host": smtp_host,
            "smtp_port": smtp_port,
            "smtp_user": smtp_user,
            "smtp_password": smtp_password,
            "smtp_from_name": smtp_from_name,
            "email_api_key": email_api_key,
            "has_smtp_password": bool(smtp_password),
            "has_email_api_key": bool(email_api_key),
        }

    def save_email_settings(
        self,
        email_otp_enabled=None,
        email_provider=None,
        smtp_host=None,
        smtp_port=None,
        smtp_user=None,
        smtp_password=None,
        smtp_from_name=None,
        email_api_key=None,
    ):
        """Lưu cấu hình Email/SMTP/OTP vào DB (mã hóa Fernet AES-256 cho smtp_user, smtp_password, email_api_key)."""
        from app.services.crypto_service import encrypt_secret

        if email_otp_enabled is not None:
            if isinstance(email_otp_enabled, bool):
                flag = "true" if email_otp_enabled else "false"
            else:
                flag = "true" if str(email_otp_enabled).strip().lower() in ("true", "1", "yes", "on") else "false"
            self.set_setting("email_otp_enabled", flag)

        if email_provider is not None:
            clean_prov = str(email_provider).strip().lower()
            if clean_prov in ("smtp", "resend", "brevo"):
                self.set_setting("email_provider", clean_prov)

        if smtp_host is not None:
            self.set_setting("smtp_host", str(smtp_host).strip())

        if smtp_port is not None:
            try:
                port_int = int(str(smtp_port).strip())
                if 1 <= port_int <= 65535:
                    self.set_setting("smtp_port", str(port_int))
            except (TypeError, ValueError):
                pass

        if smtp_from_name is not None:
            self.set_setting("smtp_from_name", str(smtp_from_name).strip() or "Tarot Talk AI")

        if smtp_user is not None:
            clean_user = str(smtp_user).strip()
            if "••" not in clean_user:
                self.set_setting("smtp_user_enc", encrypt_secret(clean_user) if clean_user else "")

        if smtp_password is not None:
            clean_pwd = str(smtp_password).strip()
            if clean_pwd and "••" not in clean_pwd:
                self.set_setting("smtp_password_enc", encrypt_secret(clean_pwd))

        if email_api_key is not None:
            clean_key = str(email_api_key).strip()
            if clean_key and "••" not in clean_key:
                self.set_setting("email_api_key_enc", encrypt_secret(clean_key))

    def get_contact_and_support_settings(self) -> dict:
        """Read public contact metadata, Admin complaint email, and Fernet-encrypted Support OpenAI key."""
        from app.services.crypto_service import decrypt_secret

        email_cfg = self.get_email_settings()
        contact_admin_email = (
            self.get_setting("contact_admin_email", "")
            or os.getenv("CONTACT_ADMIN_EMAIL", "")
            or email_cfg.get("smtp_user", "")
            or ""
        ).strip()

        if not contact_admin_email:
            self.cursor.execute("SELECT email FROM users WHERE is_admin = 1 AND email IS NOT NULL ORDER BY id ASC LIMIT 1")
            row = self.cursor.fetchone()
            if row and row["email"]:
                contact_admin_email = str(row["email"]).strip()

        support_openai_enc = (self.get_setting("support_openai_key_enc", "") or "").strip()
        support_openai_key = decrypt_secret(support_openai_enc) if support_openai_enc else ""
        if not support_openai_key:
            support_openai_key = (
                os.getenv("SUPPORT_OPENAI_API_KEY", "")
                or os.getenv("KEY_API_OPENAI", "")
                or ""
            ).strip()

        support_openai_model = (
            self.get_setting("support_openai_model", "")
            or os.getenv("SUPPORT_OPENAI_MODEL", "gpt-4.1-nano")
            or "gpt-4.1-nano"
        ).strip()

        return {
            "contact_admin_email": contact_admin_email,
            "contact_support_email": (self.get_setting("contact_support_email", "support@tarottalk.vn") or "support@tarottalk.vn").strip(),
            "contact_phone": (self.get_setting("contact_phone", "1900 6868") or "1900 6868").strip(),
            "contact_address": (self.get_setting("contact_address", "TP. Hồ Chí Minh, Việt Nam") or "TP. Hồ Chí Minh, Việt Nam").strip(),
            "contact_hours": (self.get_setting("contact_hours", "08:30 - 22:00 (T2 - CN)") or "08:30 - 22:00 (T2 - CN)").strip(),
            "contact_facebook": (self.get_setting("contact_facebook", "") or "").strip(),
            "support_openai_key": support_openai_key,
            "has_support_openai_key": bool(support_openai_key),
            "support_openai_model": support_openai_model,
        }

    def save_contact_and_support_settings(
        self,
        contact_admin_email=None,
        contact_support_email=None,
        contact_phone=None,
        contact_address=None,
        contact_hours=None,
        contact_facebook=None,
        support_openai_key=None,
        support_openai_model=None,
    ):
        """Save contact metadata, complaint recipient email, and encrypted Support OpenAI key."""
        from app.services.crypto_service import encrypt_secret

        fields = {
            "contact_admin_email": contact_admin_email,
            "contact_support_email": contact_support_email,
            "contact_phone": contact_phone,
            "contact_address": contact_address,
            "contact_hours": contact_hours,
            "contact_facebook": contact_facebook,
            "support_openai_model": support_openai_model,
        }
        for key, val in fields.items():
            if val is not None:
                self.set_setting(key, str(val).strip())

        if support_openai_key is not None:
            clean_key = str(support_openai_key).strip()
            if clean_key and "••" not in clean_key and "..." not in clean_key:
                self.set_setting("support_openai_key_enc", encrypt_secret(clean_key))
            elif clean_key == "":
                self.set_setting("support_openai_key_enc", "")

    def create_contact_message(
        self,
        sender_name: str,
        sender_email: str,
        category: str,
        subject: str,
        message: str,
        client_ip: str = "",
        email_sent: bool = False,
        email_error: str = "",
    ) -> int:
        self.cursor.execute(
            """
            INSERT INTO contact_messages (
                sender_name, sender_email, category, subject, message, email_sent, email_error, status, client_ip
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)
            """,
            (
                sender_name.strip(),
                sender_email.strip().lower(),
                (category or "question").strip(),
                subject.strip(),
                message.strip(),
                1 if email_sent else 0,
                (email_error or "")[:500],
                (client_ip or "")[:64],
            ),
        )
        msg_id = int(self.cursor.lastrowid)
        self.conn.commit()
        return msg_id

    def update_contact_email_delivery(self, msg_id: int, email_sent: bool, email_error: str = "") -> None:
        self.cursor.execute(
            "UPDATE contact_messages SET email_sent = ?, email_error = ? WHERE id = ?",
            (1 if email_sent else 0, (email_error or "")[:500], int(msg_id)),
        )
        self.conn.commit()

    def list_contact_messages(self, limit: int = 100) -> list[dict]:
        self.cursor.execute(
            "SELECT * FROM contact_messages ORDER BY id DESC LIMIT ?",
            (int(limit),),
        )
        return [dict(r) for r in self.cursor.fetchall()]

    def update_contact_message_status(self, msg_id: int, status_val: str) -> bool:
        clean = (status_val or "").strip().lower()
        if clean not in ("new", "in_progress", "resolved"):
            return False
        self.cursor.execute(
            "UPDATE contact_messages SET status = ? WHERE id = ?",
            (clean, int(msg_id)),
        )
        self.conn.commit()
        return self.cursor.rowcount > 0

    def create_email_otp(
        self,
        email: str,
        purpose: str,
        otp_hash: str,
        expires_at: str,
        max_attempts: int = 5,
        request_ip: str = "",
    ) -> int:
        """Vô hiệu hóa OTP cũ cùng (email, purpose) và lưu OTP hash mới."""
        norm_email = email.strip().lower()
        self.cursor.execute(
            "UPDATE email_otps SET used = 1 WHERE email = ? AND purpose = ? AND used = 0",
            (norm_email, purpose),
        )
        self.cursor.execute(
            """
            INSERT INTO email_otps (email, purpose, otp_hash, expires_at, attempts, max_attempts, used, request_ip)
            VALUES (?, ?, ?, ?, 0, ?, 0, ?)
            """,
            (norm_email, purpose, otp_hash, expires_at, int(max_attempts), request_ip or ""),
        )
        otp_id = self.cursor.lastrowid
        self.conn.commit()
        return int(otp_id)

    def get_latest_email_otp(self, email: str, purpose: str, unused_only: bool = True):
        norm_email = email.strip().lower()
        if unused_only:
            self.cursor.execute(
                """
                SELECT * FROM email_otps
                WHERE email = ? AND purpose = ? AND used = 0
                ORDER BY id DESC LIMIT 1
                """,
                (norm_email, purpose),
            )
        else:
            self.cursor.execute(
                """
                SELECT * FROM email_otps
                WHERE email = ? AND purpose = ?
                ORDER BY id DESC LIMIT 1
                """,
                (norm_email, purpose),
            )
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def count_recent_otp_requests(self, email: str, request_ip: str = "", window_minutes: int = 15) -> tuple[int, int]:
        """Đếm số lần gửi OTP trong cửa sổ thời gian để chống spam theo email & IP."""
        norm_email = email.strip().lower()
        modifier = f"-{int(window_minutes)} minutes"
        self.cursor.execute(
            "SELECT COUNT(*) FROM email_otps WHERE email = ? AND created_at >= datetime('now', ?)",
            (norm_email, modifier),
        )
        email_count = int(self.cursor.fetchone()[0])

        ip_count = 0
        if request_ip:
            self.cursor.execute(
                "SELECT COUNT(*) FROM email_otps WHERE request_ip = ? AND created_at >= datetime('now', ?)",
                (request_ip, modifier),
            )
            ip_count = int(self.cursor.fetchone()[0])
        return email_count, ip_count

    def increment_otp_attempt(self, otp_id: int) -> tuple[int, int]:
        """Tăng số lần nhập sai; tự khóa (used = 1) nếu đạt max_attempts."""
        self.cursor.execute("SELECT attempts, max_attempts FROM email_otps WHERE id = ?", (otp_id,))
        row = self.cursor.fetchone()
        if not row:
            return 0, 5
        new_attempts = int(row["attempts"]) + 1
        max_attempts = int(row["max_attempts"] or 5)
        new_used = 1 if new_attempts >= max_attempts else 0
        self.cursor.execute(
            "UPDATE email_otps SET attempts = ?, used = CASE WHEN ? = 1 THEN 1 ELSE used END WHERE id = ?",
            (new_attempts, new_used, otp_id),
        )
        self.conn.commit()
        return new_attempts, max_attempts

    def mark_otp_used(self, otp_id: int) -> None:
        self.cursor.execute("UPDATE email_otps SET used = 1 WHERE id = ?", (otp_id,))
        self.conn.commit()

    def mark_email_verified(self, email: str) -> None:
        norm_email = email.strip().lower()
        self.cursor.execute(
            "UPDATE users SET email_verified = 1, email_verified_at = CURRENT_TIMESTAMP WHERE LOWER(email) = LOWER(?)",
            (norm_email,),
        )
        self.conn.commit()

    def update_pending_unverified_user(self, user_id: int, username: str, hashed_password: str) -> None:
        self.cursor.execute(
            "UPDATE users SET username = ?, password = ?, email_verified = 0 WHERE id = ? AND COALESCE(email_verified, 1) = 0",
            (username, hashed_password, user_id),
        )
        self.conn.commit()

    def save_chat_log(self, user_id, question, answer, tokens_charged):
        self.cursor.execute(
            "INSERT INTO chat_logs (user_id, question, answer, tokens_charged) VALUES (?, ?, ?, ?)",
            (user_id, question, answer, float(tokens_charged))
        )
        self.conn.commit()

    def get_all_chat_logs(self):
        query = """
            SELECT cl.*, u.username, u.email 
            FROM chat_logs cl
            JOIN users u ON cl.user_id = u.id
            ORDER BY cl.created_at DESC
        """
        self.cursor.execute(query)
        return [dict(row) for row in self.cursor.fetchall()]

    def get_user_chat_logs(self, user_id):
        query = "SELECT * FROM chat_logs WHERE user_id = ? ORDER BY created_at ASC"
        self.cursor.execute(query, (user_id,))
        return [dict(row) for row in self.cursor.fetchall()]

    def delete_user_chat_logs(self, user_id):
        self.cursor.execute("DELETE FROM chat_logs WHERE user_id = ?", (user_id,))
        self.conn.commit()

    def get_all_pictures(self):
        query = "SELECT * FROM base"
        self.cursor.execute(query)
        return [dict(row) for row in self.cursor.fetchall()]

    def close(self):
        if self.conn:
            self.conn.close()

    def get_all_policies(self, published_only: bool = True):
        if published_only:
            self.cursor.execute("""
                SELECT id, slug, title_vi, title_en, is_published, updated_at 
                FROM policies 
                WHERE is_published = 1 
                ORDER BY id ASC
            """)
        else:
            self.cursor.execute("SELECT * FROM policies ORDER BY id ASC")
        return [dict(row) for row in self.cursor.fetchall()]

    def get_policy_by_slug(self, slug: str, published_only: bool = True):
        if published_only:
            self.cursor.execute("SELECT * FROM policies WHERE slug = ? AND is_published = 1", (slug,))
        else:
            self.cursor.execute("SELECT * FROM policies WHERE slug = ?", (slug,))
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def update_policy(self, slug: str, title_vi: str, title_en: str, content_vi: str, content_en: str, is_published: bool = True):
        self.cursor.execute("""
            UPDATE policies 
            SET title_vi = ?, title_en = ?, content_vi = ?, content_en = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
            WHERE slug = ?
        """, (title_vi, title_en, content_vi, content_en, 1 if is_published else 0, slug))
        self.conn.commit()
        return self.cursor.rowcount > 0

    def reset_policy_to_default(self, slug: str):
        for p in DEFAULT_POLICIES:
            if p['slug'] == slug:
                self.cursor.execute("""
                    UPDATE policies
                    SET title_vi = ?, title_en = ?, content_vi = ?, content_en = ?, is_published = 1, updated_at = CURRENT_TIMESTAMP
                    WHERE slug = ?
                """, (p['title_vi'], p['title_en'], p['content_vi'], p['content_en'], slug))
                self.conn.commit()
                return True
        return False

    def get_user_daily_reading(self, user_id: int, date_str: str):
        """Lấy quẻ 1 lá hàng ngày của user trong ngày YYYY-MM-DD."""
        import json
        self.cursor.execute(
            "SELECT * FROM daily_readings WHERE user_id = ? AND reading_date = ?",
            (user_id, date_str)
        )
        row = self.cursor.fetchone()
        if not row:
            return None
        d = dict(row)
        try:
            d["dos"] = json.loads(d["dos"]) if d["dos"] else []
        except Exception:
            d["dos"] = []
        try:
            d["donts"] = json.loads(d["donts"]) if d["donts"] else []
        except Exception:
            d["donts"] = []
        return d

    def save_user_daily_reading(
        self,
        user_id: int,
        card_name: str,
        card_image: str,
        reading_date: str = None,
        energy_title: str = '',
        message: str = '',
        dos: list = None,
        donts: list = None,
        date_str: str = None
    ):
        """Lưu quẻ 1 lá hàng ngày vào database (UNIQUE user_id + reading_date)."""
        actual_date = reading_date or date_str or ""
        import json
        dos_json = json.dumps(dos or [], ensure_ascii=False)
        donts_json = json.dumps(donts or [], ensure_ascii=False)
        self.cursor.execute("""
            INSERT OR REPLACE INTO daily_readings 
            (user_id, card_name, card_image, reading_date, energy_title, message, dos, donts)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (user_id, card_name, card_image, actual_date, energy_title, message, dos_json, donts_json))
        self.conn.commit()
        return self.get_user_daily_reading(user_id, actual_date)

class UserDB(BaseDB):
    def get_all(self):
        self.cursor.execute("SELECT * FROM users ORDER BY id DESC")
        users = []
        for row in self.cursor.fetchall():
            u = dict(row)
            has_pwd = bool(u.get("password") and str(u.get("password")).strip())
            u["has_password"] = has_pwd
            u["auth_provider"] = "password" if has_pwd else "google"
            u.pop("password", None)
            users.append(u)
        return users

    def get_by_username(self, username: str):
        self.cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
        row = self.cursor.fetchone()
        if not row: return None
        data = dict(row)
        if not data.get("picture_url") and data.get("email"):
            import hashlib
            email_hash = hashlib.md5(data["email"].strip().lower().encode('utf-8')).hexdigest()
            data["picture_url"] = f"https://www.gravatar.com/avatar/{email_hash}?d=identicon"
        return data

    def get_by_email(self, email: str):
        self.cursor.execute("SELECT * FROM users WHERE LOWER(email) = LOWER(?)", (email.strip(),))
        row = self.cursor.fetchone()
        if not row: return None
        data = dict(row)
        if not data.get("picture_url"):
            import hashlib
            email_hash = hashlib.md5(email.strip().lower().encode('utf-8')).hexdigest()
            data["picture_url"] = f"https://www.gravatar.com/avatar/{email_hash}?d=identicon"
        return data

    def get_by_username_or_email(self, identifier: str):
        if not identifier: return None
        clean_id = str(identifier).strip()
        self.cursor.execute("SELECT * FROM users WHERE username = ? OR LOWER(email) = LOWER(?)", (clean_id, clean_id))
        row = self.cursor.fetchone()
        if not row: return None
        data = dict(row)
        if not data.get("picture_url") and data.get("email"):
            import hashlib
            email_hash = hashlib.md5(data["email"].strip().lower().encode('utf-8')).hexdigest()
            data["picture_url"] = f"https://www.gravatar.com/avatar/{email_hash}?d=identicon"
        return data

    def get_user_by_username_or_email(self, identifier: str):
        return self.get_by_username_or_email(identifier)

    def get_user_by_id(self, user_id: int):
        self.cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def get_user(self, user_id: int):
        return self.get_user_by_id(user_id)

    def get_effective_signup_bonus_tokens(self) -> float:
        """
        Trả về số điểm thưởng đăng ký mới, luôn đảm bảo tối thiểu đủ cho 3 lượt sử dụng miễn phí.
        """
        floor_tokens = float(settings.DEFAULT_SIGNUP_BONUS_TOKENS)
        raw = self.get_setting("signup_bonus_tokens", str(floor_tokens))
        try:
            val = float(raw)
        except Exception:
            val = floor_tokens
        return max(val, floor_tokens)

    def is_package_selector_hidden(self) -> bool:
        """Cờ ẩn giao diện chọn gói thanh toán mặc định ở phía client."""
        default_flag = "1" if settings.PACKAGE_SELECTOR_HIDDEN_BY_DEFAULT else "0"
        raw = str(self.get_setting("package_selector_hidden_by_default", default_flag)).strip().lower()
        return raw in ("1", "true", "yes", "on")

    def add(self, username, password, email, is_admin=0, bonus_tokens=None, email_verified=1):
        # Generate Gravatar URL if no picture_url is provided
        import hashlib
        norm_email = email.strip().lower()
        email_hash = hashlib.md5(norm_email.encode('utf-8')).hexdigest()
        picture_url = f"https://www.gravatar.com/avatar/{email_hash}?d=identicon"
        
        if bonus_tokens is None:
            bonus = self.get_effective_signup_bonus_tokens()
        else:
            bonus = float(bonus_tokens)

        verified_int = 1 if int(email_verified) else 0
        if verified_int == 1:
            self.cursor.execute(
                "INSERT INTO users (username, password, email, is_admin, token_balance, picture_url, email_verified, email_verified_at) VALUES (?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP)",
                (username, password, norm_email, is_admin, bonus, picture_url)
            )
        else:
            self.cursor.execute(
                "INSERT INTO users (username, password, email, is_admin, token_balance, picture_url, email_verified, email_verified_at) VALUES (?, ?, ?, ?, ?, ?, 0, NULL)",
                (username, password, norm_email, is_admin, bonus, picture_url)
            )
        new_id = self.cursor.lastrowid
        
        # Log signup token bonus into token_history
        if bonus > 0:
            self.cursor.execute(
                "INSERT INTO token_history (user_id, type, amount, description) VALUES (?, ?, ?, ?)",
                (new_id, 'in', bonus, "Quà tặng chào mừng đăng ký tài khoản")
            )
        self.conn.commit()
        return new_id

    def update_or_create_google_user(self, email, full_name, picture_url, bonus_tokens=None):
        user = self.get_by_email(email)
        if user:
            # Update existing user
            updates = []
            params = []
            if picture_url and (not user.get("picture_url") or "gravatar" in str(user.get("picture_url"))):
                updates.append("picture_url = ?")
                params.append(picture_url)
            if full_name and (not user.get("full_name") or user.get("full_name") == user.get("username")):
                updates.append("full_name = ?")
                params.append(full_name)
                
            if updates:
                params.append(email)
                self.cursor.execute(f"UPDATE users SET {', '.join(updates)} WHERE email = ?", tuple(params))
                self.conn.commit()
            return self.get_by_email(email)
        else:
            # Create new user
            username = email.split("@")[0]
            # Handle username collision
            existing = self.get_by_username(username)
            if existing:
                username = f"{username}_{int(os.urandom(2).hex(), 16)}"
            
            # Use Gravatar if Google picture_url is missing
            if not picture_url:
                import hashlib
                email_hash = hashlib.md5(email.strip().lower().encode('utf-8')).hexdigest()
                picture_url = f"https://www.gravatar.com/avatar/{email_hash}?d=identicon"

            if bonus_tokens is None:
                bonus = self.get_effective_signup_bonus_tokens()
            else:
                bonus = float(bonus_tokens)

            self.cursor.execute(
                "INSERT INTO users (username, email, full_name, picture_url, is_admin, token_balance) VALUES (?, ?, ?, ?, ?, ?)",
                (username, email, full_name or username, picture_url, 0, bonus)
            )
            new_id = self.cursor.lastrowid
            
            # Log signup token bonus into token_history
            if bonus > 0:
                self.cursor.execute(
                    "INSERT INTO token_history (user_id, type, amount, description) VALUES (?, ?, ?, ?)",
                    (new_id, 'in', bonus, "Quà tặng chào mừng đăng ký (Google OAuth)")
                )
            self.conn.commit()
            return self.get_by_email(email)

    def deduct_tokens_atomic(self, user_id: int, cost: float, description: str) -> tuple[bool, float]:
        """
        Khấu trừ token nguyên tử bên trong SQLite write lock (BEGIN IMMEDIATE).
        Trả về (True, new_balance) nếu đủ số dư; (False, current_balance) nếu không đủ (không bao giờ âm).
        """
        clean_cost = round(float(cost or 0.0), 6)
        if clean_cost <= 0:
            self.cursor.execute("SELECT token_balance FROM users WHERE id = ?", (user_id,))
            row = self.cursor.fetchone()
            return True, float(row["token_balance"] or 0.0) if row else 0.0

        try:
            if self.conn.in_transaction:
                self.conn.commit()
            self.conn.execute("BEGIN IMMEDIATE")
            cur = self.conn.cursor()

            cur.execute("SELECT token_balance FROM users WHERE id = ?", (user_id,))
            row = cur.fetchone()
            if not row:
                self.conn.rollback()
                return False, 0.0

            current_balance = float(row["token_balance"] or 0.0)
            if current_balance < clean_cost:
                self.conn.rollback()
                return False, current_balance

            cur.execute(
                "UPDATE users SET token_balance = ROUND(token_balance - ?, 6) WHERE id = ? AND token_balance >= ?",
                (clean_cost, user_id, clean_cost),
            )
            if cur.rowcount == 0:
                self.conn.rollback()
                cur.execute("SELECT token_balance FROM users WHERE id = ?", (user_id,))
                latest = cur.fetchone()
                return False, float(latest["token_balance"] or 0.0) if latest else 0.0

            cur.execute(
                "INSERT INTO token_history (user_id, type, amount, description) VALUES (?, 'out', ?, ?)",
                (user_id, clean_cost, description),
            )
            self.conn.commit()

            cur.execute("SELECT token_balance FROM users WHERE id = ?", (user_id,))
            updated = cur.fetchone()
            return True, float(updated["token_balance"] or 0.0) if updated else 0.0
        except Exception:
            try:
                if self.conn.in_transaction:
                    self.conn.rollback()
            except Exception:
                pass
            raise

    def change_token_balance(self, user_id, amount, description, tx_type):
        clean_amount = float(amount)
        if tx_type == 'out':
            _, latest_balance = self.deduct_tokens_atomic(user_id, clean_amount, description)
            return latest_balance

        # Update user balance ('in') inside transaction
        self.cursor.execute(
            "UPDATE users SET token_balance = ROUND(token_balance + ?, 6) WHERE id = ?",
            (clean_amount, user_id)
        )

        # Log history
        self.cursor.execute(
            "INSERT INTO token_history (user_id, type, amount, description) VALUES (?, ?, ?, ?)",
            (user_id, tx_type, clean_amount, description)
        )
        self.conn.commit()

        # Return new balance
        self.cursor.execute("SELECT token_balance FROM users WHERE id = ?", (user_id,))
        row = self.cursor.fetchone()
        return row['token_balance'] if row else None

    def get_token_history(self, user_id):
        self.cursor.execute(
            "SELECT * FROM token_history WHERE user_id = ? ORDER BY created_at DESC",
            (user_id,)
        )
        return [dict(row) for row in self.cursor.fetchall()]

    def get_all_token_history(self):
        query = """
            SELECT th.*, u.username, u.email 
            FROM token_history th
            JOIN users u ON th.user_id = u.id
            ORDER BY th.created_at DESC
        """
        self.cursor.execute(query)
        return [dict(row) for row in self.cursor.fetchall()]

    def update_user_info(self, user_id, full_name=None, picture_url=None, is_admin=None):
        fields = []
        params = []
        if full_name is not None:
            fields.append("full_name = ?")
            params.append(full_name)
        if picture_url is not None:
            fields.append("picture_url = ?")
            params.append(picture_url)
        if is_admin is not None:
            fields.append("is_admin = ?")
            params.append(is_admin)
        
        if not fields:
            return
            
        params.append(user_id)
        query = f"UPDATE users SET {', '.join(fields)} WHERE id = ?"
        self.cursor.execute(query, tuple(params))
        self.conn.commit()

    def update_user_password(self, user_id, hashed_password):
        self.cursor.execute("UPDATE users SET password = ? WHERE id = ?", (hashed_password, user_id))
        self.conn.commit()

    def delete_user(self, user_id):
        """Xóa hoàn toàn người dùng và dữ liệu phụ thuộc theo thứ tự khóa ngoại (PRAGMA foreign_keys = ON)."""
        self.cursor.execute("SELECT id, email FROM users WHERE id = ?", (user_id,))
        user_row = self.cursor.fetchone()
        if not user_row:
            return False

        user_email = (user_row["email"] or "").strip().lower()
        try:
            self.cursor.execute(
                "DELETE FROM payment_logs WHERE payment_id IN (SELECT id FROM payments WHERE user_id = ?)",
                (user_id,),
            )
            self.cursor.execute(
                "DELETE FROM payment_reports WHERE user_id = ? OR payment_id IN (SELECT id FROM payments WHERE user_id = ?)",
                (user_id, user_id),
            )
            self.cursor.execute("DELETE FROM payments WHERE user_id = ?", (user_id,))
            self.cursor.execute("DELETE FROM token_history WHERE user_id = ?", (user_id,))
            self.cursor.execute("DELETE FROM chat_logs WHERE user_id = ?", (user_id,))
            self.cursor.execute("DELETE FROM login_logs WHERE user_id = ?", (user_id,))
            self.cursor.execute("DELETE FROM daily_readings WHERE user_id = ?", (user_id,))
            if user_email:
                self.cursor.execute("DELETE FROM email_otps WHERE LOWER(email) = LOWER(?)", (user_email,))
            self.cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
            self.conn.commit()
            return True
        except Exception:
            self.conn.rollback()
            raise

    # --- Payment & Packages ---
    def get_packages(self):
        self.cursor.execute("SELECT * FROM packages ORDER BY amount_vnd ASC")
        return [dict(row) for row in self.cursor.fetchall()]

    def add_package(self, name, tokens, amount_vnd):
        self.cursor.execute(
            "INSERT INTO packages (name, tokens, amount_vnd) VALUES (?, ?, ?)",
            (name, tokens, amount_vnd)
        )
        self.conn.commit()

    def delete_package(self, package_id):
        self.cursor.execute("DELETE FROM packages WHERE id = ?", (package_id,))
        self.conn.commit()

    def update_package(self, package_id, name, tokens, amount_vnd):
        self.cursor.execute(
            "UPDATE packages SET name = ?, tokens = ?, amount_vnd = ? WHERE id = ?",
            (name, tokens, amount_vnd, package_id)
        )
        self.conn.commit()

    def create_payment(self, user_id, package_id, amount_vnd, tokens):
        self.cursor.execute(
            "INSERT INTO payments (user_id, package_id, amount_vnd, tokens) VALUES (?, ?, ?, ?)",
            (user_id, package_id, amount_vnd, tokens)
        )
        self.conn.commit()
        return self.cursor.lastrowid

    def get_payment(self, payment_id):
        self.cursor.execute("SELECT * FROM payments WHERE id = ?", (payment_id,))
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def get_payment_by_sepay_id(self, sepay_id):
        self.cursor.execute("SELECT * FROM payments WHERE sepay_id = ?", (sepay_id,))
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def update_payment_status(self, payment_id, status, sepay_id=None):
        if sepay_id:
            self.cursor.execute(
                "UPDATE payments SET status = ?, sepay_id = ? WHERE id = ?",
                (status, sepay_id, payment_id)
            )
        else:
            self.cursor.execute(
                "UPDATE payments SET status = ? WHERE id = ?",
                (status, payment_id)
            )
        self.conn.commit()

    def get_pending_payments(self):
        self.cursor.execute("SELECT * FROM payments WHERE status = 'pending'")
        return [dict(row) for row in self.cursor.fetchall()]

    def get_all_payments(self):
        query = """
            SELECT p.*, u.username, u.email 
            FROM payments p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
        """
        self.cursor.execute(query)
        return [dict(row) for row in self.cursor.fetchall()]

    def log_payment_webhook(
        self,
        payment_id=None,
        sepay_id=None,
        gateway=None,
        amount_in=0.0,
        content=None,
        reference_code=None,
        status="success",
        raw_payload=None,
        error_message=None
    ):
        """Ghi nhận nhật ký Webhook SePay phục vụ đối soát và kiểm tra Idempotency"""
        try:
            self.cursor.execute("""
                INSERT INTO payment_logs (
                    payment_id, sepay_id, gateway, amount_in, content,
                    reference_code, status, raw_payload, error_message
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                payment_id,
                str(sepay_id) if sepay_id else None,
                gateway,
                float(amount_in or 0),
                content,
                reference_code,
                status,
                raw_payload,
                error_message
            ))
            self.conn.commit()
            return self.cursor.lastrowid
        except Exception as e:
            print(f"[WARN] Error logging payment webhook: {e}")
            return 0

    def get_payment_logs(self, limit=50):
        """Lấy danh sách nhật ký webhook SePay mới nhất cho Quản trị viên"""
        query = """
            SELECT pl.*, p.user_id, u.username
            FROM payment_logs pl
            LEFT JOIN payments p ON pl.payment_id = p.id
            LEFT JOIN users u ON p.user_id = u.id
            ORDER BY pl.created_at DESC
            LIMIT ?
        """
        self.cursor.execute(query, (limit,))
        return [dict(row) for row in self.cursor.fetchall()]

    def process_sepay_webhook_credit(
        self,
        payment_id: int,
        sepay_id: str,
        amount_in: float,
        gateway: str = None,
        raw_payload: str = None,
        reference_code: str = None,
        content: str = None
    ) -> dict:
        """
        Thực thi xác thực đơn hàng và cộng Token nguyên tử (Atomic Credit).
        Bảo đảm Idempotency: Không bao giờ cộng tiền 2 lần cho cùng một sepay_id.
        """
        sepay_id_str = str(sepay_id).strip()

        # 1. Kiểm tra Idempotency qua sepay_id (chỉ tính các giao dịch đã completed)
        self.cursor.execute(
            "SELECT * FROM payments WHERE sepay_id = ? AND status = 'completed'",
            (sepay_id_str,)
        )
        existing_row = self.cursor.fetchone()
        existing_tx = dict(existing_row) if existing_row else None
        if existing_tx:
            self.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_id_str,
                gateway=gateway,
                amount_in=amount_in,
                content=content,
                reference_code=reference_code,
                status="duplicate",
                raw_payload=raw_payload,
                error_message=f"Duplicate SePay transaction #{sepay_id_str} (Order #{existing_tx['id']})"
            )
            return {
                "success": True,
                "status": "duplicate",
                "message": "Already processed (idempotent)",
                "payment_id": existing_tx["id"],
                "tokens": existing_tx["tokens"],
                "tokens_credited": 0,
            }

        # 2. Kiểm tra hóa đơn tồn tại
        payment = self.get_payment(payment_id)
        if not payment:
            self.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_id_str,
                gateway=gateway,
                amount_in=amount_in,
                content=content,
                reference_code=reference_code,
                status="not_found",
                raw_payload=raw_payload,
                error_message=f"Không tìm thấy hóa đơn #{payment_id} trong hệ thống"
            )
            return {
                "success": False,
                "status": "not_found",
                "message": f"Không tìm thấy hóa đơn #{payment_id} trong hệ thống"
            }

        # 3. Kiểm tra số tiền nạp (amount_in >= amount_vnd)
        expected_amount = float(payment["amount_vnd"])
        if float(amount_in or 0) < expected_amount:
            self.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_id_str,
                gateway=gateway,
                amount_in=amount_in,
                content=content,
                reference_code=reference_code,
                status="mismatch",
                raw_payload=raw_payload,
                error_message=f"Số tiền nạp {amount_in:,.0f}đ không đủ giá trị đơn hàng {expected_amount:,.0f}đ"
            )
            return {
                "success": False,
                "status": "amount_mismatch",
                "message": f"Số tiền nạp ({amount_in:,.0f}đ) nhỏ hơn giá trị đơn hàng ({expected_amount:,.0f}đ)"
            }

        # 4. Kiểm tra trạng thái đơn hàng (nếu đã completed)
        if payment["status"] == "completed":
            self.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_id_str,
                gateway=gateway,
                amount_in=amount_in,
                content=content,
                reference_code=reference_code,
                status="duplicate",
                raw_payload=raw_payload,
                error_message=f"Order #{payment_id} already completed"
            )
            return {
                "success": True,
                "status": "already_completed",
                "message": "Already processed (idempotent)",
                "payment_id": payment_id,
                "tokens": payment["tokens"],
                "tokens_credited": 0,
            }

        # 5. Atomic Transaction (BEGIN IMMEDIATE):
        #    1) UPDATE payments (completed + sepay_id)
        #    2) UPDATE users (token_balance + tokens)
        #    3) INSERT INTO token_history
        #    4) UPDATE payment_reports (pending -> resolved)
        #    5) INSERT INTO payment_logs
        try:
            if self.conn.in_transaction:
                self.conn.commit()
            self.conn.execute("BEGIN IMMEDIATE")
            cursor = self.conn.cursor()

            # Re-verify idempotency inside write lock
            cursor.execute(
                "SELECT * FROM payments WHERE sepay_id = ? AND status = 'completed'",
                (sepay_id_str,)
            )
            locked_dup = cursor.fetchone()
            if locked_dup:
                self.conn.rollback()
                return {
                    "success": True,
                    "status": "duplicate",
                    "message": "Already processed (idempotent)",
                    "payment_id": locked_dup["id"],
                    "tokens": locked_dup["tokens"],
                    "tokens_credited": 0,
                }

            cursor.execute("SELECT * FROM payments WHERE id = ?", (payment_id,))
            locked_payment = cursor.fetchone()
            if not locked_payment or locked_payment["status"] == "completed":
                self.conn.rollback()
                return {
                    "success": True,
                    "status": "already_completed",
                    "message": "Already processed (idempotent)",
                    "payment_id": payment_id,
                    "tokens": payment["tokens"],
                    "tokens_credited": 0,
                }

            cursor.execute(
                "UPDATE payments SET status = 'completed', sepay_id = ? WHERE id = ?",
                (sepay_id_str, payment_id)
            )

            user_id = locked_payment["user_id"]
            tokens = locked_payment["tokens"]
            cursor.execute(
                "UPDATE users SET token_balance = token_balance + ? WHERE id = ?",
                (tokens, user_id)
            )

            desc = f"Nap nang luong SePay tu dong (GD #{sepay_id_str} - Don #{payment_id})"
            cursor.execute(
                "INSERT INTO token_history (user_id, type, amount, description) VALUES (?, 'in', ?, ?)",
                (user_id, tokens, desc)
            )

            cursor.execute(
                "UPDATE payment_reports SET status = 'resolved' WHERE payment_id = ? AND status = 'pending'",
                (payment_id,)
            )

            cursor.execute("""
                INSERT INTO payment_logs (
                    payment_id, sepay_id, gateway, amount_in, content,
                    reference_code, status, raw_payload, error_message
                ) VALUES (?, ?, ?, ?, ?, ?, 'success', ?, NULL)
            """, (payment_id, sepay_id_str, gateway, amount_in, content, reference_code, raw_payload))

            self.conn.commit()

            return {
                "success": True,
                "status": "success",
                "message": f"Credited {tokens} tokens for User #{user_id}",
                "payment_id": payment_id,
                "tokens": tokens,
                "tokens_credited": tokens,
                "user_id": user_id,
            }
        except Exception as e:
            try:
                if self.conn.in_transaction:
                    self.conn.rollback()
            except Exception:
                pass
            self.log_payment_webhook(
                payment_id=payment_id,
                sepay_id=sepay_id_str,
                gateway=gateway,
                amount_in=amount_in,
                content=content,
                reference_code=reference_code,
                status="error",
                raw_payload=raw_payload,
                error_message=f"Database transaction error: {str(e)}"
            )
            raise e

    # --- Payment Reports ---
    def create_payment_report(self, user_id, payment_id, description):
        self.cursor.execute(
            "INSERT INTO payment_reports (user_id, payment_id, description) VALUES (?, ?, ?)",
            (user_id, payment_id, description)
        )
        self.conn.commit()
        return self.cursor.lastrowid
        
    def get_all_payment_reports(self):
        query = """
            SELECT pr.*, u.username, u.email 
            FROM payment_reports pr
            JOIN users u ON pr.user_id = u.id
            ORDER BY pr.created_at DESC
        """
        self.cursor.execute(query)
        return [dict(row) for row in self.cursor.fetchall()]

    def update_payment_report_status(self, report_id, status):
        self.cursor.execute(
            "UPDATE payment_reports SET status = ? WHERE id = ?",
            (status, report_id)
        )
        self.conn.commit()

    # --- AI Keys Management ---
    def create_ai_key(self, provider: str, key_name: str, encrypted_key: str, is_active: int = 1, rpm_limit: int = 10, rpd_limit: int = 1200) -> int:
        self.cursor.execute(
            """INSERT INTO ai_keys (provider, key_name, encrypted_key, is_active, rpm_limit, rpd_limit, created_at, updated_at) 
               VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)""",
            (provider, key_name, encrypted_key, int(is_active), int(rpm_limit), int(rpd_limit))
        )
        self.conn.commit()
        return self.cursor.lastrowid

    def get_all_ai_keys(self) -> list:
        self.cursor.execute("SELECT * FROM ai_keys ORDER BY created_at DESC")
        return [dict(row) for row in self.cursor.fetchall()]

    def get_active_ai_keys(self, provider: str = None) -> list:
        if provider:
            self.cursor.execute("SELECT * FROM ai_keys WHERE is_active = 1 AND provider = ? ORDER BY id ASC", (provider,))
        else:
            self.cursor.execute("SELECT * FROM ai_keys WHERE is_active = 1 ORDER BY id ASC")
        return [dict(row) for row in self.cursor.fetchall()]

    def get_ai_key_by_id(self, key_id: int):
        self.cursor.execute("SELECT * FROM ai_keys WHERE id = ?", (key_id,))
        row = self.cursor.fetchone()
        return dict(row) if row else None

    def update_ai_key(self, key_id: int, key_name: str = None, encrypted_key: str = None, is_active: int = None, rpm_limit: int = None, rpd_limit: int = None) -> bool:
        updates = []
        params = []
        if key_name is not None:
            updates.append("key_name = ?")
            params.append(key_name)
        if encrypted_key is not None:
            updates.append("encrypted_key = ?")
            params.append(encrypted_key)
        if is_active is not None:
            updates.append("is_active = ?")
            params.append(int(is_active))
        if rpm_limit is not None:
            updates.append("rpm_limit = ?")
            params.append(int(rpm_limit))
        if rpd_limit is not None:
            updates.append("rpd_limit = ?")
            params.append(int(rpd_limit))
        
        if not updates:
            return False
            
        updates.append("updated_at = CURRENT_TIMESTAMP")
        params.append(key_id)
        
        sql = f"UPDATE ai_keys SET {', '.join(updates)} WHERE id = ?"
        self.cursor.execute(sql, tuple(params))
        self.conn.commit()
        return self.cursor.rowcount > 0

    def delete_ai_key(self, key_id: int) -> bool:
        self.cursor.execute("DELETE FROM ai_keys WHERE id = ?", (key_id,))
        self.conn.commit()
        return self.cursor.rowcount > 0

    # --- Manual Approve Payment ---
    def manual_approve_payment(self, payment_id: int) -> dict:
        self.cursor.execute("SELECT * FROM payments WHERE id = ?", (payment_id,))
        payment = self.cursor.fetchone()
        if not payment:
            return {"success": False, "message": f"Không tìm thấy đơn nạp tiền #{payment_id}"}
        
        payment_dict = dict(payment)
        if payment_dict.get("status") == "completed":
            return {"success": False, "message": f"Đơn hàng #{payment_id} đã được xử lý hoàn tất trước đó."}

        user_id = payment_dict["user_id"]
        tokens_to_add = float(payment_dict.get("tokens", 0))

        try:
            # 1. Cập nhật trạng thái payment
            self.cursor.execute("UPDATE payments SET status = 'completed' WHERE id = ?", (payment_id,))

            # 2. Cộng token và ghi lịch sử giao dịch
            desc = f"Duyệt nạp bù thủ công SePay #{payment_id}"
            new_balance = self.change_token_balance(user_id, tokens_to_add, desc, "in")

            # 3. Chuyển trạng thái khiếu nại liên quan thành 'resolved'
            self.cursor.execute(
                "UPDATE payment_reports SET status = 'resolved' WHERE payment_id = ? AND status = 'pending'",
                (payment_id,)
            )

            self.conn.commit()
            return {
                "success": True,
                "message": f"Đã duyệt nạp bù thành công {tokens_to_add} token cho người dùng #{user_id}. Số dư mới: {new_balance} token.",
                "tokens_added": tokens_to_add,
                "balance_after": new_balance
            }
        except Exception as e:
            self.conn.rollback()
            return {"success": False, "message": f"Lỗi xử lý duyệt đơn: {str(e)}"}

    # --- Dashboard Overview Stats ---
    def get_dashboard_stats(self) -> dict:
        from datetime import datetime, timedelta

        # 1. Doanh thu
        self.cursor.execute("SELECT COALESCE(SUM(amount_vnd), 0) FROM payments WHERE status = 'completed'")
        all_time_revenue = int(self.cursor.fetchone()[0])

        self.cursor.execute("""
            SELECT COALESCE(SUM(amount_vnd), 0) FROM payments 
            WHERE status = 'completed' AND created_at >= datetime('now', '-1 day')
        """)
        today_revenue = int(self.cursor.fetchone()[0])

        # 2. Lượt trải bài Tarot
        self.cursor.execute("SELECT COUNT(*) FROM chat_logs")
        all_time_readings = int(self.cursor.fetchone()[0])

        self.cursor.execute("""
            SELECT COUNT(*) FROM chat_logs WHERE created_at >= datetime('now', '-1 day')
        """)
        today_readings = int(self.cursor.fetchone()[0])

        # 3. Người dùng
        self.cursor.execute("SELECT COUNT(*) FROM users")
        all_time_users = int(self.cursor.fetchone()[0])

        self.cursor.execute("""
            SELECT COUNT(*) FROM users WHERE created_at >= datetime('now', '-1 day')
        """)
        today_users = int(self.cursor.fetchone()[0])

        # 4. Tỷ lệ trải bài: Năng lượng hệ thống (trừ token) vs Key cá nhân (BYOK)
        self.cursor.execute("SELECT COUNT(*) FROM chat_logs WHERE tokens_charged <= 0")
        byok_readings = int(self.cursor.fetchone()[0])

        self.cursor.execute("SELECT COUNT(*) FROM chat_logs WHERE tokens_charged > 0")
        system_readings = int(self.cursor.fetchone()[0])

        byok_rate_pct = round((byok_readings / all_time_readings * 100), 1) if all_time_readings > 0 else 0.0

        # 5. Xu hướng 7 ngày (7 ngày gần nhất)
        trend_7d = []
        today_date = datetime.utcnow().date()
        for i in range(6, -1, -1):
            day_str = (today_date - timedelta(days=i)).strftime("%Y-%m-%d")
            
            # Doanh thu ngày
            self.cursor.execute("""
                SELECT COALESCE(SUM(amount_vnd), 0) FROM payments 
                WHERE status = 'completed' AND DATE(created_at) = ?
            """, (day_str,))
            day_rev = int(self.cursor.fetchone()[0])

            # Số lượt trải bài ngày
            self.cursor.execute("""
                SELECT COUNT(*) FROM chat_logs WHERE DATE(created_at) = ?
            """, (day_str,))
            day_reads = int(self.cursor.fetchone()[0])

            trend_7d.append({
                "date": day_str,
                "revenue": day_rev,
                "readings": day_reads
            })

        # 6. Phân bố 5 lĩnh vực được hỏi nhiều nhất
        categories = ["Tình cảm", "Sự nghiệp", "Tài chính", "Học tập", "Tâm lý"]
        category_distribution = []
        for cat in categories:
            self.cursor.execute("SELECT COUNT(*) FROM chat_logs WHERE question LIKE ?", (f"%{cat}%",))
            cat_count = int(self.cursor.fetchone()[0])
            category_distribution.append({
                "name": cat,
                "count": cat_count
            })

        return {
            "metrics": {
                "all_time_revenue": all_time_revenue,
                "today_revenue": today_revenue,
                "all_time_readings": all_time_readings,
                "today_readings": today_readings,
                "all_time_users": all_time_users,
                "today_users": today_users,
                "byok_readings": byok_readings,
                "system_readings": system_readings,
                "byok_rate_pct": byok_rate_pct,
            },
            "trend_7d": trend_7d,
            "category_distribution": category_distribution,
        }

