---
title: "Bài 2 — Mô hình thực thể – liên kết"
note_id: database-systems-entity-relationship-modeling
lang: vi
type: article
description: "Số giờ làm việc là thuộc tính của ai?"
subject: database-systems
order: 2
tags: ["database-systems", "lecture", "entity-relationship-modeling"]
sources:
  - "Le Thi Nhan, Entity/Relationship Data Model — local lecture, S3–15, S16–23, S24–38."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §3.2–3.5, 3.7–3.9, 4.1–4.3."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §4.1–4.4."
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
source_revision: "b3a92a1d1457"
---

## Số giờ làm việc là thuộc tính của ai?

Công ty cần biết mỗi nhân viên thuộc phòng nào và dành bao nhiêu giờ cho từng dự án. Trong liên kết WORKS_FOR, mỗi nhân viên phải thuộc đúng một phòng. Một phòng có thể có nhiều nhân viên. Chữ “phải” đặt cận dưới là một. Chữ “một” cũng đặt cận trên là một. Nếu cho phép nhân viên mới chờ phân phòng thì chỉ cận dưới thay đổi.

**Kiến thức nền** — [[vi/Library/database-systems/data-independence|Bài 1 — Hệ cơ sở dữ liệu và độc lập dữ liệu]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Entity/Relationship Data Model. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §3.2–3.5, §3.7*

**Trình tự học**

1. Điều gì phân biệt hai thực thể nhân viên? (S3–15)
2. Mỗi nhân viên có thể thuộc mấy phòng và mỗi phòng có thể có mấy nhân viên? (S16–23)
3. Khi nào cần chủ sở hữu, kiểu con hoặc người tham gia thứ ba? (S24–38)

## 1. Điều gì phân biệt hai thực thể nhân viên?

**Thực thể** là một đối tượng cụ thể ta cần mô tả. EMPLOYEE là kiểu thực thể quy định các đặc điểm chung. Những nhân viên đang được ghi nhận tạo thành tập thực thể tại thời điểm đó. Hai người trùng tên và ngày sinh vẫn nhận hai khoản lương riêng. Khóa phải phân biệt họ trong mọi tập dữ liệu được phép. Giả sử COMPANY cấp Ssn duy nhất cho mỗi người. Ta viết tắt các mã thành E1, E2.

Muốn biết nên biểu diễn một thuộc tính thế nào, hãy xét câu hỏi cần trả lời. Một họ tên có thể tách thành họ và tên để tra riêng từng phần. Một phòng ban có thể hoạt động ở nhiều địa điểm nên Locations là thuộc tính đa trị. Tuổi được suy ra từ ngày sinh và ngày tính tuổi. Một giá trị trống có thể do chưa biết, chưa thu thập được hoặc không áp dụng. Nếu mỗi lý do dẫn tới cách xử lý khác nhau thì cần ghi lý do riêng.

Nếu mỗi địa điểm có ngân sách và người phụ trách riêng thì các dữ kiện khác đã bắt đầu tham chiếu tới địa điểm. Khi ấy hợp lý hơn cả là mô hình hóa địa điểm thành thực thể, dù danh sách tên ban đầu không đổi.

> [!question]- Tên phức hợp có nghĩa là mỗi người có nhiều tên không?
> Không. Tính phức hợp xét các thành phần của một giá trị. Tính đa trị xét số giá trị.

*Đọc trong giáo trình — F §3.3–3.4 · C §4.1–4.2*

## 2. Mỗi nhân viên có thể thuộc mấy phòng và mỗi phòng có thể có mấy nhân viên?

Gọi $W\subseteq EMPLOYEE\times DEPARTMENT$ là tập liên kết WORKS_FOR. Cố định nhân viên e rồi đếm số phòng d sao cho $(e,d)\in W$. Yêu cầu đúng một phòng cho cặp cận (1,1). Đổi chiều câu hỏi. Nếu phòng mới lập có thể tạm thời chưa có nhân viên và không đặt cận trên cố định cho số người, ta được (0,N). Nhân viên tham gia toàn phần vì cận dưới bằng một. Phòng ban được phép tham gia bộ phận.

```mermaid
flowchart TD
  E[EMPLOYEE] -->|N| F{WORKS_FOR}
  F -->|1| D[DEPARTMENT]
  E -->|M| W{WORKS_ON}
  W -->|N| P[PROJECT]
  W --- H([Hours])
```

Hình chữ nhật là kiểu thực thể, hình thoi là liên kết. Đọc N về 1 là nhiều nhân viên có thể cùng thuộc một phòng. M và N cho phép nhiều đối tượng ở cả hai phía. Hình bầu dục nối vào liên kết vì giá trị của nó phụ thuộc cả hai đầu.

| EMPLOYEE | WORKS_FOR | WORKS_ON(Hours) |
| --- | --- | --- |
| E1 | D5 | P1 (12), P2 (8) |
| E2 | D5 | P1 (5) |

Xét trong một kỳ báo cáo, E1 làm 12 giờ cho P1 và 8 giờ cho P2. E2 cũng làm cho P1 nhưng chỉ 5 giờ. Ghi 20 giờ bên cạnh E1 thì mất cách phân bổ. Ghi 12 giờ cạnh P1 thì không biết đó là giờ của ai. Chỉ khi chọn **cả nhân viên lẫn dự án** ta mới xác định được con số. Vì vậy Hours là thuộc tính của liên kết nhiều–nhiều WORKS_ON.

Trưởng phòng cũng là nhân viên. Ngày bắt đầu giữ chức thuộc liên kết MANAGES vì ngày đó gắn với một lần bổ nhiệm cụ thể. Liên kết SUPERVISES nối EMPLOYEE với chính nó. Đặt tên hai vai trò là người giám sát và cấp dưới để biết cặp (E1,E2) có chiều nào.

> [!question]- E1 có thể tham gia P2 do phòng khác phụ trách không?
> Các ràng buộc đã nêu cho phép. Muốn cấm cần thêm quy tắc liên hệ WORKS_FOR, WORKS_ON và CONTROLS.

*Đọc trong giáo trình — F §3.4, §3.7, §3.9 · C §4.1, §4.3*

## 3. Khi nào cần chủ sở hữu, kiểu con hoặc người tham gia thứ ba?

Bây giờ xét người thân được nhân viên đăng ký. Giả sử trong phạm vi mỗi hồ sơ nhân viên, tên người thân không trùng. Hai nhân viên vẫn có thể cùng đăng ký người tên An. Tên chỉ là khóa bộ phận. Muốn nhận diện một DEPENDENT, ta cần cả khóa của nhân viên và tên người thân. Liên kết với chủ sở hữu góp phần định danh thực thể yếu này. Nếu cùng một hồ sơ có hai người trùng tên thì phải chọn dấu hiệu khác.

Nhân viên bắt buộc phải thuộc một phòng nhưng vẫn có Ssn riêng. Với thực thể yếu, chủ sở hữu còn góp phần định danh. Kiểu con lại thừa hưởng định danh từ kiểu cha. Một kỹ sư kiêm trưởng phòng vẫn là một nhân viên thuộc hai nhóm giao nhau. Chuyên biệt hóa rời nhau cấm một người thuộc cả hai nhóm. Chuyên biệt hóa toàn phần đòi mọi nhân viên thuộc ít nhất một nhóm. Hai điều kiện này độc lập.

Xét SUPPLY(nhà cung cấp, linh kiện, dự án) gồm (U,X,P1), (U,Y,P2), (V,X,P2). U có giao X cho P2 không? Từng cặp U–X, U–P2 và X–P2 đều xuất hiện nhưng bộ ba ấy không có. Tách thành ba liên kết đôi sẽ làm mất thông tin nhà cung cấp giao linh kiện nào cho dự án nào. Cần giữ liên kết ba ngôi hoặc định danh từng lần giao hàng.

> [!question]- Diễn đạt điều kiện mỗi linh kiện của một dự án có tối đa một nhà cung cấp thế nào?
> Cố định cả linh kiện lẫn dự án. Chỉ tối đa một nhà cung cấp được ghép với cặp ấy.

*Đọc trong giáo trình — F §3.5, §4.1–4.3 · C §4.4*

> [!success] Kết luận
> Số giờ gắn với cặp nhân viên và dự án trong một kỳ báo cáo. Đổi phạm vi thời gian làm thay đổi dữ kiện cần định danh.

## Thực hành với University

**Vai trò giảng dạy thuộc về giảng viên hay từng phân công?**

*Dựa theo University Management Schema, pp. 3–4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Teaching(section_id INT NOT NULL, instructor_id TEXT NOT NULL,
  teaching_role TEXT, PRIMARY KEY(section_id,instructor_id));
INSERT INTO Teaching VALUES (11,'I1','Lecturer'),(22,'I1','TA'),(11,'I2','TA');
SELECT section_id, teaching_role FROM Teaching
WHERE instructor_id='I1' ORDER BY section_id;
```

| section_id | teaching_role |
| --- | --- |
| 11 | Lecturer |
| 22 | TA |

I1 có hai vai trò ở hai lớp khác nhau. Lớp 11 cũng có hai người dạy. Khóa ghép xác định phân công và chỉ cho phép một vai trò trên mỗi cặp.

## Những chỗ dễ nhầm

Tham gia bắt buộc chưa đủ để kết luận thực thể yếu. EMPLOYEE vẫn có khóa riêng dù ai cũng phải thuộc phòng.

> [!question]- Nếu chấm công theo tuần thì điều gì thay đổi?
> Hai bộ (E1,P1,12) và (E1,P1,8) có thể thuộc hai tuần khác nhau. Cần ghi cả tuần để mỗi tổng số giờ gắn với bộ ba (nhân viên, dự án, tuần). Nếu vẫn chỉ cho phép một số giờ trên cặp mã cũ, ghi tuần mới sẽ đè mất tuần trước.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Tên phức hợp có nghĩa là mỗi người có nhiều tên không? | Không. Tính phức hợp xét các thành phần của một giá trị. Tính đa trị xét số giá trị. |
| E1 có thể tham gia P2 do phòng khác phụ trách không? | Các ràng buộc đã nêu cho phép. Muốn cấm cần thêm quy tắc liên hệ WORKS_FOR, WORKS_ON và CONTROLS. |
| Diễn đạt điều kiện mỗi linh kiện của một dự án có tối đa một nhà cung cấp thế nào? | Cố định cả linh kiện lẫn dự án. Chỉ tối đa một nhà cung cấp được ghép với cặp ấy. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Entity type | Mô tả chung cho một lớp đối tượng |
| Participation | Một cá thể có bắt buộc tham gia hay không |
| Weak entity | Cá thể được định danh nhờ chủ sở hữu |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Entity type*.
2. Giải thích thuật ngữ *Participation*.
3. Giải thích thuật ngữ *Weak entity*.
4. Tên phức hợp có nghĩa là mỗi người có nhiều tên không?
5. E1 có thể tham gia P2 do phòng khác phụ trách không?
6. Diễn đạt điều kiện mỗi linh kiện của một dự án có tối đa một nhà cung cấp thế nào?
7. Nếu chấm công theo tuần thì điều gì thay đổi?
8. Khi nào đặt Hours trên PROJECT?
9. Vai trò giảng dạy thuộc về giảng viên hay từng phân công?
10. Phân biệt hai lần U giao X cho P1 thế nào?

> [!question]- Gợi ý giải
> 1. Mô tả chung cho một lớp đối tượng
> 2. Một cá thể có bắt buộc tham gia hay không
> 3. Cá thể được định danh nhờ chủ sở hữu
> 4. Không. Tính phức hợp xét các thành phần của một giá trị. Tính đa trị xét số giá trị.
> 5. Các ràng buộc đã nêu cho phép. Muốn cấm cần thêm quy tắc liên hệ WORKS_FOR, WORKS_ON và CONTROLS.
> 6. Cố định cả linh kiện lẫn dự án. Chỉ tối đa một nhà cung cấp được ghép với cặp ấy.
> 7. Hai bộ (E1,P1,12) và (E1,P1,8) có thể thuộc hai tuần khác nhau. Cần ghi cả tuần để mỗi tổng số giờ gắn với bộ ba (nhân viên, dự án, tuần). Nếu vẫn chỉ cho phép một số giờ trên cặp mã cũ, ghi tuần mới sẽ đè mất tuần trước.
> 8. Khi đó là đại lượng chung của dự án như tổng giờ được duyệt, không phụ thuộc nhân viên.
> 9. Vai trò thuộc từng phân công. I1 có hai vai trò ở hai lớp khác nhau. Lớp 11 cũng có hai người dạy. Khóa ghép xác định phân công và chỉ cho phép một vai trò trên mỗi cặp.
> 10. Bộ ba bên tham gia lặp lại. Thêm mã lần giao để gắn số lượng đúng từng lần.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Entity/Relationship Data Model — local lecture, S3–15, S16–23, S24–38.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §3.2–3.5, 3.7–3.9, 4.1–4.3.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §4.1–4.4.
- [SQLite — foreignkeys](https://www.sqlite.org/foreignkeys.html)

[[vi/Library/database-systems/data-independence|Bài trước · Bài 1 — Hệ cơ sở dữ liệu và độc lập dữ liệu]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/relational-design|Bài tiếp · Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]]
