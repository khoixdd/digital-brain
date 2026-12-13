---
title: "Hệ cơ sở dữ liệu — Ôn tập"
note_id: database-systems-study-review
lang: vi
type: article
description: "Một lớp còn một chỗ có thể nhận thêm hai sinh viên không? Lần theo lược đồ, truy vấn, giao dịch và cách phục hồi."
subject: database-systems
order: 19
tags: ["database-systems", "study-review"]
sources:
  - "Local database lectures, see individual lessons for credits and page ranges."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed."
  - "Local University lab materials — University Management Schema, pp. 3–4."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "14e054f3665a"
---

Một lớp còn một chỗ có thể nhận thêm hai sinh viên không? Lần theo lược đồ, truy vấn, giao dịch và cách phục hồi.

## Chỗ cuối cùng trong lớp học phần

*University Management Schema, pp. 3–4. F = Elmasri & Navathe, §5.2, §7.1, §20.4–20.5, §22.1. C = Garcia-Molina, Ullman & Widom, §17.4, §18.2–18.3, §19.2.*

Bài tập vận dụng lược đồ lab. Giả sử mỗi dòng GradeReport là một lượt đăng ký, có thể chưa có điểm. Mỗi lớp có sức chứa dương. S2 và S3 cùng muốn vào lớp 11. Bắt đầu từ trạng thái đã commit dưới đây.

| Section | Capacity | GradeReport | Remaining |
| --- | --- | --- | --- |
| 11 | 2 | S1 | 1 |
| 22 | 1 | ∅ | 1 |

### 1. Khóa chứng minh được gì?

Cặp (section_id, student_id) định danh một đăng ký. Cả (11,S2) và (11,S3) đều là khóa mới trỏ tới các đối tượng có thật. Nhận cả hai làm sĩ số thành ba. Ta cần một bất biến riêng buộc sĩ số từng lớp không vượt sức chứa.

### 2. Tính chỗ trống thế nào?

Bắt đầu từ Section, nối trái GradeReport theo section_id và gom theo lớp cùng sức chứa. Lấy sức chứa trừ COUNT(g.student_id). COUNT(*) sẽ đếm cả dòng bù của lớp 22. COUNT(grade_100) lại bỏ sinh viên chưa có điểm. Cả hai lớp đều còn một chỗ.

### 3. Vì sao cả hai lần kiểm tra đều có thể qua?

T1 và T2 cùng đếm được một người. T1 thêm S2, T2 thêm S3 rồi cả hai commit. Mỗi lần thêm làm thay đổi kết quả điều kiện mà bên kia đã đọc. Xét xung đột trên điều kiện đó, ta có cạnh ở cả hai chiều. Dù chạy tuần tự theo thứ tự nào, lần kiểm tra sau cũng phải thấy lớp đã đầy.

### 4. Cần tuần tự hóa thao tác nào?

Một cách là yêu cầu mọi thao tác đăng ký và sửa sức chứa lấy khóa độc quyền trên cùng dòng lớp trước khi đọc sĩ số đã commit mới nhất và giữ tới commit. T1 kiểm tra rồi thêm. T2 chờ, sau đó đếm được hai và từ chối. Lập luận đòi hỏi đọc dữ liệu mới sau khi chờ và mọi bên ghi đều tuân thủ giao thức. Khi chuyển lớp, lấy khóa hai lớp theo mã tăng dần.

### 5. Nếu máy chủ gặp sự cố trước khi trả lời thì sao?

Giả sử dùng WAL với UNDO/REDO. Nếu T1 đã commit bền vững nhưng trang dữ liệu còn trong bộ nhớ, lúc phục hồi phải dựng lại đăng ký. Nếu T1 chưa commit mà trang đã xuống đĩa thì phải gỡ đăng ký tạm. Chỉ biết phía khách hết thời gian chờ chưa phân biệt được hai trường hợp. Hãy tra lại cặp (11,S2) trước khi kết luận.

## Bài tập vận dụng cho từng bài

Các câu hỏi độc lập với nhau. Hãy dự đoán kết quả trước khi mở lời giải.

[[vi/Library/database-systems/data-independence|Bài 1 — Hệ cơ sở dữ liệu và độc lập dữ liệu]]

> [!question]- Thêm chỉ mục trên section_id có cần sửa bảng điểm không?
> Không. Truy vấn logic giữ nguyên, chỉ đổi đường truy cập.

[[vi/Library/database-systems/entity-relationship-modeling|Bài 2 — Mô hình thực thể – liên kết]]

> [!question]- Điểm có thể là thuộc tính của COURSE không?
> Không. Hai sinh viên cùng môn có thể nhận điểm khác nhau. Cần gắn điểm với đăng ký.

[[vi/Library/database-systems/relational-design|Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]]

> [!question]- Mã lớp có định danh được một phân công giảng dạy không?
> Không nếu có nhiều người cùng dạy một lớp. Lab dùng cặp mã lớp và giảng viên.

[[vi/Library/database-systems/schema-and-updates|Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]]

> [!question]- CHECK(capacity > 0) có tự loại NULL không?
> Không. So sánh cho UNKNOWN. Cần cả NOT NULL.

[[vi/Library/database-systems/selection-projection-calculus|Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]]

> [!question]- Ba sinh viên cùng lớp C1. Chiếu lấy lớp ra mấy dòng?
> Một theo ngữ nghĩa tập hợp, ba với SELECT thông thường trên ba dòng đó.

[[vi/Library/database-systems/joins|Bài 6 — Phép nối và số lần xuất hiện của dòng]]

> [!question]- Hai sinh viên và ba người dạy cùng lớp. Nối theo mã lớp được bao nhiêu cặp?
> Sáu. Mỗi sinh viên ghép với đủ ba người dạy.

[[vi/Library/database-systems/sets-and-subqueries|Bài 7 — Phép toán tập hợp và truy vấn con]]

> [!question]- Tìm môn chưa mở lớp thế nào?
> Chiếu lấy mã môn từ Course rồi trừ các mã môn lấy từ Section.

[[vi/Library/database-systems/division-and-aggregation|Bài 8 — Phép chia, gom nhóm và nối ngoài]]

> [!question]- Môn không có tiên quyết thì ai thỏa tất cả tiên quyết?
> Mọi ứng viên vì không ai thiếu môn bắt buộc nào.

[[vi/Library/database-systems/views-and-recursion|Bài 9 — Biểu thức an toàn, khung nhìn và đệ quy]]

> [!question]- A cần B và B cần A. Phát hiện vòng thế nào?
> Đi từ A qua ít nhất một cạnh. Quay lại A chứng tỏ có chu trình. Loại trùng mã đã thăm.

[[vi/Library/database-systems/integrity-constraints|Bài 10 — Ràng buộc toàn vẹn và trigger]]

> [!question]- Ngoài thêm đăng ký, thao tác nào làm lớp vượt sức chứa?
> Giảm sức chứa xuống dưới sĩ số hoặc chuyển đăng ký từ lớp khác vào.

[[vi/Library/database-systems/functional-dependencies|Bài 11 — Phụ thuộc hàm, bao đóng và khóa]]

> [!question]- course_id có xác định semester không?
> Không. Một môn có thể mở ở nhiều học kỳ.

[[vi/Library/database-systems/normalization|Bài 12 — Phân rã không mất thông tin và các dạng chuẩn]]

> [!question]- Tách GradeReport thành sinh viên–lớp và sinh viên–điểm có an toàn không?
> Nhìn chung không. Một người học hai lớp khác điểm sẽ sinh thêm các cặp điểm bị đảo khi nối lại.

[[vi/Library/database-systems/transactions-and-schedules|Bài 13 — Giao dịch và tính khả tuần tự]]

> [!question]- Vừa đọc sức chứa thì giao dịch khác giảm trước khi thêm. Lần đọc đầu có đủ không?
> Không. Bảo vệ từ lúc kiểm tra tới khi thêm hoặc kiểm tra lại nguyên tử cùng thay đổi.

[[vi/Library/database-systems/locking-and-deadlocks|Bài 14 — Kiểm soát đồng thời bằng khóa và deadlock]]

> [!question]- T1 giữ 11 cần 22. T2 giữ 22 cần 11. Phá vòng thế nào?
> Hủy và hoàn tác một giao dịch. Khi thử lại xin cả hai theo thứ tự tăng.

[[vi/Library/database-systems/recovery|Bài 15 — Ghi log và phục hồi sau sự cố]]

> [!question]- Điểm đổi 70 → 80 → 90 rồi hủy. Phải ghi lại những giá trị nào?
> Hoàn tác ngược, ghi 80 rồi 70.

[[vi/Library/database-systems/indexing|Bài 16 — Lưu trữ, bảng băm và cây B+]]

> [!question]- Khóa đầu nào giúp liệt kê mọi lớp của một sinh viên?
> student_id. Chỉ mục sắp theo (student_id,section_id) đặt các mục đó liền nhau.

[[vi/Library/database-systems/query-optimization|Bài 17 — Tối ưu truy vấn và chi phí phép nối]]

> [!question]- 21 trang ngoài, 50 trang trong, 12 khung thì đọc mấy lượt?
> Mười khung ngoài cần ba khối. Tổng 21 + 3 × 50 = 171 nếu bỏ qua ghi kết quả.

[[vi/Library/database-systems/alternative-data-models|Bài 18 — Cơ sở dữ liệu đối tượng, XML và NoSQL]]

> [!question]- Hai đường tiên quyết gặp nhau ở một môn. Cần hoàn tất mấy môn tại điểm đó?
> Một môn phân biệt. Chỉ giữ cả hai đường nếu cần giải thích cả hai chuỗi.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed.

[[vi/Library/database-systems/alternative-data-models|Bài 18 — Cơ sở dữ liệu đối tượng, XML và NoSQL]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]]
