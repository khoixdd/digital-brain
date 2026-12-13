---
title: "Hệ cơ sở dữ liệu"
note_id: subject-database-systems
lang: vi
type: subject
description: "Từ bảng điểm UNIVERSITY và phân công dự án trong COMPANY đến truy vấn SQL, lịch giao dịch và phục hồi sau sự cố."
subject: database-systems
order: 0
tags: ["database-systems", "overview"]
sources:
  - "Local database lectures, see individual lessons for credits and page ranges."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "182a6301dfdc"
---

Từ bảng điểm UNIVERSITY và phân công dự án trong COMPANY đến truy vấn SQL, lịch giao dịch và phục hồi sau sự cố.

Hãy theo dõi một phân công từ liên kết ER tới bảng WORKS_ON, rồi dùng chính dữ kiện đó để xây dựng truy vấn và kiểm tra dạng chuẩn. Các bài sau đi từ lịch giao dịch qua khóa, phục hồi và thực thi vật lý. Mỗi bài có phần thực hành University và câu hỏi ôn tập.

> [!info] Cách học
> 17 bộ slide xác định phạm vi của 18 bài. Phần lý thuyết đi theo các mục giáo trình dẫn trong từng bài. Phần phụ thuộc hàm và chuẩn hóa được tách thành hai bài. Chỉ cần biết sơ về tập hợp và bảng. Khi chuyển từ ví dụ lý thuyết sang lab, hãy mở kết nối SQLite mới. Các mô phỏng sau dùng Python 3.9+ và thư viện chuẩn.

| Bài | Ví dụ chính | Câu hỏi cần giải thích |
| --- | --- | --- |
| 1–3 | UNIVERSITY và COMPANY | Vì sao điểm gắn với từng lần học và số giờ gắn với từng phân công? |
| 4–10 | EMPLOYEE, DEPARTMENT, WORKS_ON | Điều kiện lọc, dòng trùng và giá trị thiếu ảnh hưởng thế nào tới báo cáo? |
| 11–12 | EMP_PROJ | Những phụ thuộc nào cho phép tách bảng? |
| 13–15 | Hai giao dịch trên A và B | Bên đọc có thể thấy gì và dữ liệu nào phải còn sau sự cố? |
| 16–17 | Các trang EMPLOYEE và phép nối với phòng ban | Mỗi kế hoạch cần đọc bao nhiêu trang? |
| 18 | Phân công dự án và môn tiên quyết | Khi nào tham chiếu, tài liệu lồng nhau và đường đi trên đồ thị giữ được cùng dữ kiện? |

## Mô hình hóa dữ kiện

Dữ kiện nào phải giữ khi đổi giao diện? Vẽ chủ sở hữu, sự kiện và khóa trước khi chọn kiểu cột.

- [[vi/Library/database-systems/data-independence|Bài 1 — Hệ cơ sở dữ liệu và độc lập dữ liệu]] — Bảng điểm ghi nhận điều gì?
- [[vi/Library/database-systems/entity-relationship-modeling|Bài 2 — Mô hình thực thể – liên kết]] — Số giờ làm việc là thuộc tính của ai?
- [[vi/Library/database-systems/relational-design|Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]] — Từ liên kết trong sơ đồ ER đến một quan hệ

## Đặt câu hỏi và bảo vệ dữ liệu

Xác định một dòng đầu ra biểu diễn gì. Dự đoán tác động của dòng trùng, NULL và trường hợp không khớp trước khi chạy SQL.

- [[vi/Library/database-systems/schema-and-updates|Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]] — Dựa vào đâu SQL chấp nhận một hồ sơ nhân viên?
- [[vi/Library/database-systems/selection-projection-calculus|Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]] — Những phòng nào có nhân viên hưởng lương trên 30.000?
- [[vi/Library/database-systems/joins|Bài 6 — Phép nối và số lần xuất hiện của dòng]] — Ai quản lý phòng Research, ai làm việc ở đó?
- [[vi/Library/database-systems/sets-and-subqueries|Bài 7 — Phép toán tập hợp và truy vấn con]] — Làm sao tìm nhân viên chưa đăng ký người thân?
- [[vi/Library/database-systems/division-and-aggregation|Bài 8 — Phép chia, gom nhóm và nối ngoài]] — Ai tham gia đủ mọi dự án do một phòng phụ trách?
- [[vi/Library/database-systems/views-and-recursion|Bài 9 — Biểu thức an toàn, khung nhìn và đệ quy]] — Làm sao tìm toàn bộ cấp dưới của một người?
- [[vi/Library/database-systems/integrity-constraints|Bài 10 — Ràng buộc toàn vẹn và trigger]] — Khi nào quy định về lương bị vi phạm?

## Thiết kế theo phụ thuộc

Từ quy tắc đúng trên mọi trạng thái hợp lệ, kiểm tra cả khả năng tái tạo và kiểm tra cục bộ sau khi tách bảng.

- [[vi/Library/database-systems/functional-dependencies|Bài 11 — Phụ thuộc hàm, bao đóng và khóa]] — Từ một phân công có thể suy ra những gì?
- [[vi/Library/database-systems/normalization|Bài 12 — Phân rã không mất thông tin và các dạng chuẩn]] — Tách EMP_PROJ thế nào để ghép lại đúng từng phân công?

## Điều phối ghi và phục hồi

Trước hết xét lịch xen kẽ có hợp lệ. Sau đó xác định khóa cần dùng và những bản ghi log phải còn sau sự cố.

- [[vi/Library/database-systems/transactions-and-schedules|Bài 13 — Giao dịch và tính khả tuần tự]] — Vì sao hai giao dịch đúng lại có thể làm hai số dư lệch nhau?
- [[vi/Library/database-systems/locking-and-deadlocks|Bài 14 — Kiểm soát đồng thời bằng khóa và deadlock]] — Vì sao đã khóa hai pha vẫn có thể bế tắc?
- [[vi/Library/database-systems/recovery|Bài 15 — Ghi log và phục hồi sau sự cố]] — Khi giao dịch commit, những gì đã nằm trên đĩa?

## Chọn đường truy cập và cách biểu diễn

So số lần đọc trang cho cùng đáp án. Sau đó chọn bảng, đối tượng, cây hay đồ thị cho truy vấn tiếp theo.

- [[vi/Library/database-systems/indexing|Bài 16 — Lưu trữ, bảng băm và cây B+]] — Tệp đã sắp thứ tự thì cần chỉ mục làm gì?
- [[vi/Library/database-systems/query-optimization|Bài 17 — Tối ưu truy vấn và chi phí phép nối]] — Nên đặt bảng nào ở vòng ngoài của phép nối?
- [[vi/Library/database-systems/alternative-data-models|Bài 18 — Cơ sở dữ liệu đối tượng, XML và NoSQL]] — Có nên chép hồ sơ nhân viên vào từng dự án?

## Luyện tập và đọc thêm

[[vi/Library/database-systems/study-review|Hệ cơ sở dữ liệu — Ôn tập]]

Đọc Fundamentals chương 1, 3, 5–9 và 14–15 về mô hình hóa, SQL, đại số quan hệ và chuẩn hóa. The Complete Book cũng trình bày lý thuyết quan hệ và ràng buộc ở chương 2–3 và 7. Với logging, lịch thực thi và khóa, đọc chương 17–18 cùng mục §19.2 về deadlock. Lab University dùng SQL Server. Các ví dụ SQLite dùng lược đồ rút gọn và dữ liệu minh họa.

- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed.
- [SQLite — SQL Language](https://www.sqlite.org/lang.html)

[[vi/Library/index|Thư viện tri thức]]
