---
title: "Bài 10 — Ràng buộc toàn vẹn và trigger"
note_id: database-systems-integrity-constraints
lang: vi
type: article
description: "Khi nào quy định về lương bị vi phạm?"
subject: database-systems
order: 10
tags: ["database-systems", "lecture", "integrity-constraints"]
sources:
  - "Le Thi Nhan, Integrity Constraints — local lecture, S3–24, S25–47, S48–60."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §5.2–5.3, 7.2, 10.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §7.1–7.5."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Trigger pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "5c3a992f7aeb"
---

## Khi nào quy định về lương bị vi phạm?

Giả sử công ty quy định lương nhân viên không vượt quá lương trưởng phòng. Mỗi phòng phải có trưởng phòng và mọi mức lương đều đã biết. E1 nhận 40, trưởng phòng E2 nhận 50 theo cùng đơn vị. Tăng lương E1 lên 55 sẽ vi phạm. Điều dễ bỏ sót là hạ lương E2 xuống 35 cũng gây vi phạm dù hồ sơ E1 không đổi.

**Kiến thức nền** — [[vi/Library/database-systems/relational-design|Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]] · [[vi/Library/database-systems/schema-and-updates|Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]] · [[vi/Library/database-systems/division-and-aggregation|Bài 8 — Phép chia, gom nhóm và nối ngoài]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Integrity Constraints. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — C §7.1–7.5 · F §7.2*

**Trình tự học**

1. Những chuyển trạng thái nào có thể phá vỡ bất biến? (S3–24)
2. Những quy tắc nào có thể khai báo trực tiếp? (S25–47)
3. Trigger kiểm tra thay đổi được đề nghị ra sao? (S48–60)

## 1. Những chuyển trạng thái nào có thể phá vỡ bất biến?

Ràng buộc toàn vẹn là điều kiện mà mọi trạng thái hợp lệ phải thỏa. Ta xây dựng điều kiện bằng cách tìm phản ví dụ. Nối nhân viên với phòng qua Dno, rồi nối phòng với người quản lý qua Mgr_ssn. Giữ những cặp có lương nhân viên cao hơn. Với các giả thiết trên, quy định được thỏa khi và chỉ khi kết quả rỗng.

| Operation | Affected employees | Reason |
| --- | --- | --- |
| UPDATE Salary | Employee and managed departments | Either side of comparison |
| UPDATE Dno | Transferred employee | Different manager |
| UPDATE Mgr_ssn | Whole department | Different upper bound |

Để lập bảng, lần theo các thuộc tính truy vấn tìm vi phạm phải đọc. Tăng lương quản lý làm nới cận trên của cấp dưới, nhưng cũng có thể ảnh hưởng phép so của chính người đó. DELETE có thể khiến tham chiếu mất đích. Khóa ngoại có thể bác phép xóa trước cả khi xét quy tắc lương.

Muốn chứng minh bất biến, ta kiểm tra trạng thái ban đầu rồi chứng minh mỗi thao tác được phép đều bảo toàn điều kiện. Cài đặt kiểm tra hôm nay chưa chứng minh được dữ liệu nhập hôm qua đã đúng.

> [!question]- Chỉ thay trưởng phòng có thể gây vi phạm không?
> Có. Người mới có thể nhận lương thấp hơn nhân viên hiện tại.

*Đọc trong giáo trình — F §5.2–5.3 · C §7.1–7.4*

## 2. Những quy tắc nào có thể khai báo trực tiếp?

Dùng miền hoặc CHECK cho điều kiện trên một dòng, khóa để bảo đảm duy nhất và khóa ngoại cho yêu cầu tham chiếu. Assertion phát biểu một điều kiện rộng hơn, chẳng hạn tập vi phạm phải rỗng. Nếu hệ quản trị không hỗ trợ assertion thì các kiểm tra theo sự kiện phải bao quát đủ những thay đổi liên quan.

Giả sử tăng lương trưởng phòng từ 50 lên 60 và nhân viên từ 40 lên 55. Tăng cho nhân viên trước tạo ra trạng thái trung gian sai. Kiểm tra tức thời sẽ bác thứ tự này. Nếu quy tắc cho phép hoãn kiểm tra đến commit, trạng thái cuối có thể được chấp nhận. Với kiểm tra tức thời, tăng cho trưởng phòng trước sẽ tránh vi phạm.

> [!question]- Khóa ngoại đến trưởng phòng có đảm bảo cận lương không?
> Không. Nó chỉ xác nhận người quản lý tồn tại.

*Đọc trong giáo trình — F §7.2, §10.4 · C §7.1–7.4*

## 3. Trigger kiểm tra thay đổi được đề nghị ra sao?

CHECK chỉ xét dòng hiện tại không tự tra được các dòng liên quan. Khi thiết kế trigger, hãy liệt kê các thao tác có thể sinh phản ví dụ. Chuyển phòng làm đổi người dùng để so lương. Thay trưởng phòng làm đổi người so sánh cho cả phòng. Nếu một lệnh sửa nhiều nhân viên, phải kiểm tra đủ tập bị ảnh hưởng.

Trigger kết hợp sự kiện, điều kiện và hành động. Trong ví dụ University bên dưới, giả sử mỗi dòng GradeReport là một lượt đăng ký. Nếu lớp đã có hai người và sức chứa là hai, BEFORE INSERT chặn dòng mới khi số người hiện có lớn hơn hoặc bằng hai. AFTER INSERT lại phải xét số người sau khi thêm có lớn hơn hai hay không.

Khi cập nhật, so mã lớp cũ và mới. Sửa điểm trong lớp đầy không thêm người. Chuyển lớp chỉ tăng sĩ số bên đích. Trigger mức câu lệnh phải xét tác động tổng hợp của mọi dòng thay đổi. Khi đăng ký đồng thời, hai giao dịch có thể cùng thấy còn một chỗ. Cần tuần tự hóa bước nhận sinh viên của lớp đó hoặc bảo vệ điều kiện bằng mức cô lập thích hợp.

> [!question]- Tại sao còn phải kiểm tra khi sửa sức chứa?
> Giảm từ hai xuống một làm lớp hai người vượt giới hạn dù không sửa dòng đăng ký nào.

*Đọc trong giáo trình — F §7.2 · C §7.5*

> [!success] Kết luận
> Quy định lương so sánh nhiều dòng. Cần xét mọi thao tác thay đổi một trong hai vế so sánh.

## Thực hành với University

**Áp dụng cách phân tích thao tác của lab vào sĩ số. Lớp nào vượt sức chứa?**

*Dựa theo University Management Schema, pp. 3–4 · Trigger pp. 2–3. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Section(section_id INT,capacity INT);
CREATE TABLE GradeReport(section_id INT,student_id TEXT);
INSERT INTO Section VALUES (11,1),(22,2);
INSERT INTO GradeReport VALUES (11,'S1'),(11,'S2');
SELECT s.section_id,COUNT(*) AS enrolled,s.capacity
FROM Section s JOIN GradeReport g ON s.section_id=g.section_id
GROUP BY s.section_id,s.capacity HAVING COUNT(*)>s.capacity;
```

| section_id | enrolled | capacity |
| --- | --- | --- |
| 11 | 2 | 1 |

Truy vấn này phát hiện vi phạm. Nếu dùng trigger để bảo vệ quy tắc giả định trên, cần xét cả đăng ký mới, chuyển lớp và giảm sức chứa.

Chạy tiếp trên cùng kết nối SQLite. Trigger này chỉ ngăn đăng ký mới vượt sức chứa. Nó chưa sửa vi phạm cũ hay kiểm tra chuyển lớp.

```sql
CREATE TRIGGER check_space BEFORE INSERT ON GradeReport
WHEN (SELECT COUNT(*) FROM GradeReport WHERE section_id=NEW.section_id)
  >= (SELECT capacity FROM Section WHERE section_id=NEW.section_id)
BEGIN
  SELECT RAISE(ABORT, 'Section is full');
END;
INSERT INTO GradeReport VALUES (22,'S1'),(22,'S2');
SELECT COUNT(*) AS enrolled FROM GradeReport WHERE section_id=22;
```

Hai đăng ký đầu làm lớp 22 vừa đủ chỗ. Thêm người thứ ba sẽ gây lỗi sức chứa. Kết quả đếm là 2.

## Những chỗ dễ nhầm

Chỉ kiểm tra khi tăng lương nhân viên sẽ bỏ sót vi phạm do giảm lương quản lý hoặc chuyển phòng.

> [!question]- Nếu phòng chưa có trưởng phòng thì sao?
> Phép nối trong sẽ loại phòng đó. Truy vấn tìm vi phạm trả về rỗng chưa nói được gì về phép so sánh bị thiếu. Phải quyết định phòng chưa có quản lý là trạng thái bị cấm hay được tạm miễn kiểm tra rồi biểu diễn quy tắc ấy riêng.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Chỉ thay trưởng phòng có thể gây vi phạm không? | Có. Người mới có thể nhận lương thấp hơn nhân viên hiện tại. |
| Khóa ngoại đến trưởng phòng có đảm bảo cận lương không? | Không. Nó chỉ xác nhận người quản lý tồn tại. |
| Tại sao còn phải kiểm tra khi sửa sức chứa? | Giảm từ hai xuống một làm lớp hai người vượt giới hạn dù không sửa dòng đăng ký nào. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Invariant | Điều kiện phải giữ trong mọi trạng thái hợp lệ |
| Assertion | Điều kiện khai báo trên toàn cơ sở dữ liệu |
| Trigger | Hành động được kích hoạt bởi sự kiện xác định |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Invariant*.
2. Giải thích thuật ngữ *Assertion*.
3. Giải thích thuật ngữ *Trigger*.
4. Chỉ thay trưởng phòng có thể gây vi phạm không?
5. Khóa ngoại đến trưởng phòng có đảm bảo cận lương không?
6. Tại sao còn phải kiểm tra khi sửa sức chứa?
7. Nếu phòng chưa có trưởng phòng thì sao?
8. Sửa điểm ở lớp đã đầy có bị chặn vì sĩ số không?
9. Áp dụng cách phân tích thao tác của lab vào sĩ số. Lớp nào vượt sức chứa?
10. Vì sao hai lần kiểm tra đúng vẫn có thể nhận dư người?

> [!question]- Gợi ý giải
> 1. Điều kiện phải giữ trong mọi trạng thái hợp lệ
> 2. Điều kiện khai báo trên toàn cơ sở dữ liệu
> 3. Hành động được kích hoạt bởi sự kiện xác định
> 4. Có. Người mới có thể nhận lương thấp hơn nhân viên hiện tại.
> 5. Không. Nó chỉ xác nhận người quản lý tồn tại.
> 6. Giảm từ hai xuống một làm lớp hai người vượt giới hạn dù không sửa dòng đăng ký nào.
> 7. Phép nối trong sẽ loại phòng đó. Truy vấn tìm vi phạm trả về rỗng chưa nói được gì về phép so sánh bị thiếu. Phải quyết định phòng chưa có quản lý là trạng thái bị cấm hay được tạm miễn kiểm tra rồi biểu diễn quy tắc ấy riêng.
> 8. Không. Số đăng ký không đổi.
> 9. Lớp 11 vượt sức chứa một người. Truy vấn này phát hiện vi phạm. Nếu dùng trigger để bảo vệ quy tắc giả định trên, cần xét cả đăng ký mới, chuyển lớp và giảm sức chứa.
> 10. Hai bên có thể cùng thấy một chỗ trước khi bên nào commit. Cần bảo vệ quyết định nhận người trên cùng lớp.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Trigger pp. 2–3.
- Le Thi Nhan, Integrity Constraints — local lecture, S3–24, S25–47, S48–60.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §5.2–5.3, 7.2, 10.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §7.1–7.5.
- [SQLite — lang_createtrigger](https://www.sqlite.org/lang_createtrigger.html)

[[vi/Library/database-systems/views-and-recursion|Bài trước · Bài 9 — Biểu thức an toàn, khung nhìn và đệ quy]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/functional-dependencies|Bài tiếp · Bài 11 — Phụ thuộc hàm, bao đóng và khóa]]
