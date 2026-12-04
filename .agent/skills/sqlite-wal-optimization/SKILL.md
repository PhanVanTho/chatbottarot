---
name: sqlite-wal-optimization
description: Production-grade SQLite concurrency and performance optimization using Write-Ahead Logging (WAL) mode, PRAGMA tuning, busy_timeout handling, and transaction safety in FastAPI asynchronous applications.
---

# SQLite Concurrency & WAL Mode Optimization Guide

## 1. Skill Overview
Skill này cung cấp các nguyên lý kỹ thuật, cấu hình tối ưu và chiến lược xử lý tranh chấp khóa (Lock Contention) cho cơ sở dữ liệu **SQLite 3** trong dự án **Tarot Talk**. Hướng dẫn giải quyết triệt để nguy cơ xuất hiện lỗi `sqlite3.OperationalError: database is locked` trong môi trường FastAPI bất đồng bộ bằng cách áp dụng chế độ Write-Ahead Logging (WAL), cấu hình `busy_timeout` thích hợp và quản lý giao dịch an toàn.

## 2. When to Use This Skill
- Khi tối ưu hóa kết nối hoặc refactor lớp [BaseDB](file:///d:/ChatbotTarot/app/models/base_db.py) và [UserDB](file:///d:/ChatbotTarot/app/models/base_db.py).
- Khi hệ thống có dấu hiệu gián đoạn, chậm trễ hoặc phát sinh lỗi `database is locked` / `SQLITE_BUSY`.
- Khi thiết kế các endpoint có tần suất ghi cao (như ghi nhật ký chat `/chat`, đồng bộ nạp tiền SePay, trừ token đồng thời).
- Khi lập kế hoạch sao lưu (Backup) dữ liệu SQLite an toàn trong lúc ứng dụng đang chạy.

## 3. Technical Principles

### 3.1 Bản Chất Mô Hình Concurrency Của SQLite
- **Không phải RDBMS Client-Server:** Khác với PostgreSQL hay MySQL (hỗ trợ nhiều transaction ghi đồng thời trên các hàng khác nhau nhờ MVCC hoặc Row-Level Locking), SQLite là cơ sở dữ liệu dạng file (File-based database).
- **Nguyên lý Single-Writer Multiple-Reader (1 Writer - N Readers):**
  - Trong chế độ mặc định (Rollback Journal), khi có 1 transaction ghi thì toàn bộ database bị khóa độc quyền (Exclusive Lock), chặn cả việc đọc.
  - Trong chế độ **Write-Ahead Logging (WAL)**: Các thao tác đọc (**Read**) và một thao tác ghi (**Write**) có thể diễn ra **hoàn toàn đồng thời**. Reader không chặn Writer, và Writer không chặn Reader.
  - **Giới hạn bất di bất dịch:** Tại một thời điểm, SQLite **CHỈ CHO PHÉP DUY NHẤT 1 TIẾN TRÌNH GHI** (Single Writer). Nếu có tiến trình ghi thứ hai cố gắng ghi cùng lúc, nó phải đợi (wait) tiến trình thứ nhất hoàn tất.

### 3.2 Cơ Chế `busy_timeout`
- Nếu không có timeout, tiến trình ghi thứ hai sẽ lập tức ném ra ngoại lệ `sqlite3.OperationalError: database is locked` (SQLITE_BUSY - Code 5).
- Cấu hình `PRAGMA busy_timeout = 5000;` (hoặc timeout qua Python driver) hướng dẫn SQLite tự động thử lại (retry with exponential backoff) trong tối đa 5000ms trước khi báo lỗi.

## 4. Implementation Guidelines

### 4.1 Bộ Cấu Hình PRAGMA Chuẩn Cho WAL Mode
Khi khởi tạo kết nối trong lớp `BaseDB`:

```python
import sqlite3
import os
from app.config import settings

class OptimizedBaseDB:
    def __init__(self, db_path: str = settings.DB_PATH, timeout: float = 10.0):
        # 1. timeout tham số cấp driver Python (tương đương busy_timeout)
        self.conn = sqlite3.connect(
            db_path,
            timeout=timeout,
            check_same_thread=False # Cần thiết nếu dùng đa luồng worker trong FastAPI
        )
        self.conn.row_factory = sqlite3.Row
        self.cursor = self.conn.cursor()
        
        # 2. Áp dụng PRAGMAs tối ưu hiệu năng và an toàn
        self._apply_pragmas()
        self._create_tables()

    def _apply_pragmas(self):
        # Bật chế độ Write-Ahead Logging
        self.cursor.execute("PRAGMA journal_mode = WAL;")
        
        # Tăng thời gian chờ giải phóng khóa lên 5000ms
        self.cursor.execute("PRAGMA busy_timeout = 5000;")
        
        # Đảm bảo cân bằng giữa an toàn và tốc độ ghi (NORMAL an toàn trong WAL mode)
        self.cursor.execute("PRAGMA synchronous = NORMAL;")
        
        # Lưu trữ temporary tables và indices trong RAM
        self.cursor.execute("PRAGMA temp_store = MEMORY;")
        
        # Tăng dung lượng cache trang (âm số = Kilobytes, -64000 = ~64MB RAM)
        self.cursor.execute("PRAGMA cache_size = -64000;")
        
        # Kích hoạt kiểm tra khóa ngoại
        self.cursor.execute("PRAGMA foreign_keys = ON;")
        self.conn.commit()
```

### 4.2 Quản Lý Transaction An Toàn (Transaction Scope)
Tuyệt đối không giữ Transaction mở trong khi chờ đợi các tác vụ I/O lâu dài (như chờ LLM trả về hoặc chờ HTTP request SePay).

**Mẫu SAI (Anti-Pattern):**
```python
# SAI: Mở transaction rồi mới gọi LLM
db.cursor.execute("BEGIN IMMEDIATE;")
response = await call_openai_llm(...) # Mất 3-5 giây! Database bị khóa toàn bộ thời gian này!
db.cursor.execute("UPDATE users SET token_balance = ...")
db.conn.commit()
```

**Mẫu ĐÚNG (Correct Pattern):**
```python
# ĐÚNG: Gọi LLM trước, chỉ mở transaction SQLite khi ghi thực sự
response = await call_openai_llm(...) # Không khóa database
tokens_charged = token_counter.calculate_cost(...)

# Thực hiện ghi trong transaction ngắn nhất có thể
with db.conn:
    # Python context manager tự động gọi BEGIN IMMEDIATE và COMMIT / ROLLBACK
    db.cursor.execute("UPDATE users SET token_balance = token_balance - ? WHERE id = ?", (tokens_charged, user_id))
    db.cursor.execute("INSERT INTO chat_logs (...) VALUES (...)")
```

### 4.3 Xử Lý Giao Dịch Ghi Tuần Tự Trong FastAPI (Locking Control)
Để ngăn chặn xung đột giữa các coroutine trong cùng một tiến trình FastAPI khi có nhiều request ghi đồng thời:

```python
import asyncio

# Khởi tạo một asyncio Lock toàn cục cho các tác vụ ghi nhạy cảm
db_write_lock = asyncio.Lock()

async def safe_record_payment_transaction(db: UserDB, payment_id: int, sepay_id: str):
    async with db_write_lock:
        # Chạy tác vụ ghi trong threadpool để không block event loop
        def _execute_write():
            with db.conn:
                db.update_payment_status(payment_id, "completed", sepay_id)
                # Các thao tác cập nhật số dư liên quan...
        await asyncio.to_thread(_execute_write)
```

## 5. Best Practices
- **Kiểm tra trạng thái WAL định kỳ:** Đảm bảo 2 tệp phụ trợ `database.db-wal` và `database.db-shm` được tạo ra cạnh `database.db`.
- **Checkpointing định kỳ:** SQLite tự động checkpoint khi file WAL đạt 1000 trang. Nếu file WAL phình to bất thường, có thể chạy lệnh `PRAGMA wal_checkpoint(TRUNCATE);` trong tiến trình bảo trì ban đêm.
- **Dùng Context Manager:** Luôn dùng `with conn:` cho các thao tác ghi dữ liệu để đảm bảo rollback tự động khi gặp lỗi.
- **Short-Lived Connections:** Đảm bảo đóng kết nối ngay sau khi request kết thúc qua FastAPI `Depends(get_db)` để giải phóng lock.

## 6. Common Mistakes to Avoid
- **Đặt `journal_mode = MEMORY` hoặc `OFF`:** Rất nguy hiểm vì mất dữ liệu hoàn toàn khi server crash hoặc mất điện.
- **Không đặt `busy_timeout`:** Khiến SQLite fail ngay lập tức khi gặp writer khác.
- **Để connection leak:** Mở connection nhưng không đóng, giữ Shared Lock vô thời hạn khiến Checkpoint không thể thu dọn file WAL.
- **Copy trực tiếp tệp `database.db` khi đang chạy WAL:** Nếu chỉ copy `database.db` mà không copy `database.db-wal`, dữ liệu mới nhất sẽ bị mất. Phải dùng SQLite Online Backup API (`conn.backup()`).

## 7. Security & Backup Guidelines
Sao lưu nóng (Hot Backup) an toàn trong khi server đang hoạt động:

```python
import sqlite3
import shutil
from datetime import datetime

def backup_sqlite_database(source_db_path="database.db", backup_dir="backups"):
    os.makedirs(backup_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    target_path = os.path.join(backup_dir, f"backup_{timestamp}.db")
    
    source_conn = sqlite3.connect(source_db_path)
    target_conn = sqlite3.connect(target_path)
    
    with target_conn:
        # SQLite Online Backup API chuẩn xác
        source_conn.backup(target_conn, pages=100)
        
    target_conn.close()
    source_conn.close()
    return target_path
```

## 8. Testing Guidelines
- Kiểm thử giả lập tranh chấp tải (Stress Testing): Tạo 20 task đồng thời cố gắng cập nhật `token_balance` của cùng một người dùng hoặc nhiều người dùng để kiểm tra xem có phát sinh lỗi `database is locked` hay không.
- Kiểm tra tính nguyên vẹn: Sau khi chạy tải, so sánh tổng số bản ghi trong `token_history` với số dư thực tế trong bảng `users`.

## 9. Tarot Talk Specific Considerations
- **Cấu trúc hiện tại:** Lớp [BaseDB](file:///d:/ChatbotTarot/app/models/base_db.py) hiện khởi tạo `sqlite3.connect(settings.DB_PATH)` mà chưa kích hoạt WAL mode hay `busy_timeout`.
- **Khuyến nghị nâng cấp:** Bổ sung `PRAGMA journal_mode = WAL;` và `PRAGMA busy_timeout = 5000;` vào phương thức `__init__` của `BaseDB`.
- **Bảo toàn dữ liệu:** Không tự ý chuyển đổi database sang PostgreSQL/MySQL trong giai đoạn này; chỉ áp dụng các PRAGMA an toàn để tối đa hóa hiệu năng và độ ổn định của file `database.db` hiện tại.

## 10. Reference Documentation
- SQLite Write-Ahead Logging: https://www.sqlite.org/wal.html
- SQLite PRAGMA Commands: https://www.sqlite.org/pragma.html
- SQLite Concurrency in Python: https://docs.python.org/3/library/sqlite3.html#sqlite3-controlling-transactions
