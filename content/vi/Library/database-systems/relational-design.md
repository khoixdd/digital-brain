---
title: "Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ"
note_id: database-systems-relational-design
lang: vi
type: article
description: "Từ liên kết trong sơ đồ ER đến một quan hệ"
subject: database-systems
order: 3
tags: ["database-systems", "lecture", "relational-design"]
sources:
  - "Le Thi Nhan, Relational Data Model — local lecture, S3–18, S20–28, S30–35."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §5.1–5.3, 9.1–9.2."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.1–2.3, 4.5–4.6."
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
source_revision: "9343a49a1dca"
---

## Từ liên kết trong sơ đồ ER đến một quan hệ

**Lược đồ quan hệ** cho biết tên các thuộc tính và miền giá trị của chúng. Trạng thái của quan hệ là một tập các bộ giá trị thuộc các miền ấy. Bộ (E1,P1,12) trong WORKS_ON(Essn,Pno,Hours) phát biểu rằng nhân viên E1 dành 12 giờ cho dự án P1. Đổi thứ tự các dòng không làm thay đổi dữ kiện.

**Kiến thức nền** — [[vi/Library/database-systems/entity-relationship-modeling|Bài 2 — Mô hình thực thể – liên kết]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Relational Data Model. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §5.1–5.3, §9.1 · C §2.1–2.3*

**Trình tự học**

1. Bộ nào có thể viết được, bộ nào đang được khẳng định? (S3–18)
2. Khóa giới hạn trạng thái hợp lệ như thế nào? (S20–28)
3. Mỗi thành phần ER được chuyển thành lược đồ nào? (S30–35)

## 1. Bộ nào có thể viết được, bộ nào đang được khẳng định?

Gọi $R(A_1,\ldots,A_n)$ là lược đồ quan hệ bậc n. Thuộc tính $A_i$ nhận giá trị từ miền $D_i$. Theo ngữ nghĩa tập hợp cổ điển, trạng thái thỏa $r\subseteq D_1\times\cdots\times D_n$. Tích Descartes liệt kê các khả năng. Lực lượng của r đếm số bộ đang được khẳng định.

Với hai nhân viên và hai dự án, có bốn cặp tham gia có thể xảy ra. Nếu chỉ ghi (E1,P1), (E1,P2), (E2,P1) thì quan hệ có bậc hai, lực lượng ba. Thêm Hours làm bậc tăng thành ba. Bộ trùng không làm tăng lực lượng tập hợp, trong khi bảng SQL thiếu ràng buộc duy nhất có thể giữ nhiều dòng giống nhau.

> [!question]- Thiếu (E2,P2) có nghĩa đã ghi nhận 0 giờ không?
> Chưa có phân công đó trong dữ liệu. Một phân công ghi 0 giờ là một phát biểu khác.

*Đọc trong giáo trình — F §5.1–5.2 · C §2.1–2.2*

## 2. Khóa giới hạn trạng thái hợp lệ như thế nào?

Với mọi trạng thái hợp lệ và mọi cặp bộ $u,v$ trong trạng thái ấy, siêu khóa K phải thỏa $u[K]=v[K]\Rightarrow u=v$. Ký hiệu $u[K]$ chỉ phần của u trên các thuộc tính K. Để thử tính tối thiểu, lần lượt bỏ từng thuộc tính. Nếu còn tập con nhỏ hơn đủ để định danh, ít nhất một lần bỏ đơn lẻ cũng sẽ thành công, vì thêm thuộc tính vào siêu khóa vẫn giữ tính duy nhất.

Khóa ứng viên là siêu khóa tối thiểu. Chọn một khóa làm khóa chính, các khóa khác là khóa thay thế. Toàn vẹn thực thể đòi đủ mọi thành phần khóa chính. Toàn vẹn tham chiếu đặt câu hỏi khác. Với mã nhân viên bắt buộc, ta cần $\pi_{Essn}(WORKS\_ON)\subseteq\pi_{Ssn}(EMPLOYEE)$ sau khi thống nhất tên thuộc tính. Mọi nhân viên được nhắc tới phải tồn tại. Một nhân viên chưa có dự án vẫn hợp lệ.

Giả sử một dòng chấm công tham chiếu tới phân công. Tra riêng E2 trong EMPLOYEE và P2 trong PROJECT thì cả hai đều tồn tại. Khóa ngoại ghép tới WORKS_ON buộc hai giá trị khớp trên cùng một bộ. Nó sẽ bác dòng chấm công này.

> [!question]- Thêm Hours vào siêu khóa có làm mất tính duy nhất không?
> Không. Thành phần thêm vào không thể biến hai giá trị khóa đang khác nhau thành giống nhau.

*Đọc trong giáo trình — F §5.2–5.3 · C §2.2–2.3*

## 3. Mỗi thành phần ER được chuyển thành lược đồ nào?

Khi chuyển WORKS_FOR sang bảng, ta đặt Dno trong EMPLOYEE. Mỗi nhân viên chỉ cần một ô để ghi mã phòng. Nhiều dòng có thể cùng trỏ tới DEPARTMENT.Dnumber. Khóa ngoại kiểm tra phòng được nhắc tới có tồn tại. Muốn bắt buộc ai cũng có phòng thì khai báo thêm NOT NULL. Nếu đặt UNIQUE cho Dno, ta vô tình giới hạn mỗi phòng chỉ có một người.

Thử làm tương tự với WORKS_ON. E1 tham gia cả P1 và P2, còn P1 có cả E1 và E2. Ta tạo quan hệ riêng để mỗi dòng biểu diễn một lần phân công. Trong một kỳ, cặp (Essn,Pno) xác định Hours. Bỏ một trong hai mã đều có thể khiến ta nhầm hai phân công. Đó là lý do cặp này là khóa ứng viên. Từng mã đồng thời là khóa ngoại về bảng tương ứng.

| ER | Relation | Key |
| --- | --- | --- |
| MANAGES | DEPARTMENT(Dnumber, Mgr_ssn, Start_date) | Dnumber |
| DEPENDENT | DEPENDENT(Essn, Name, Birthdate) | (Essn, Name) |
| Locations | DEPT_LOCATIONS(Dnumber, Location) | (Dnumber, Location) |

Với liên kết quản lý 1:1, thêm UNIQUE trên Mgr_ssn nếu mỗi người quản lý tối đa một phòng. Đặt ngày bổ nhiệm cạnh mã quản lý. Với người thân là thực thể yếu, đưa khóa chủ sở hữu vào khóa ghép. Với thuộc tính đa trị, tạo mỗi giá trị một dòng. Liên kết nhiều ngôi thường cần tham chiếu tới mọi bên. Nếu hai bên đã xác định bên thứ ba thì cặp đó có thể đủ làm khóa.

Nếu các kiểu con giao nhau, dùng EMPLOYEE cùng ENGINEER(Ssn,Specialty) và MANAGER(Ssn,Allowance). Ssn ở từng bảng con vừa là khóa chính vừa là khóa ngoại. Một người có thể có cả hai dòng con mà không phải chép lại tên và địa chỉ.

> [!question]- Mã quản lý duy nhất có đảm bảo phòng nào cũng có trưởng phòng không?
> Không. Còn phải bắt buộc tham chiếu khác NULL để đảm bảo sự tham gia.

*Đọc trong giáo trình — F §9.1–9.2 · C §4.5–4.6*

> [!success] Kết luận
> Một mã phòng đủ biểu diễn WORKS_FOR. WORKS_ON cần một dòng cho mỗi cặp vì cả hai phía đều có thể lặp.

## Thực hành với University

**Khóa nào cho phép một sinh viên học cùng môn ở hai lớp khác nhau?**

*Dựa theo University Management Schema, pp. 3–4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE GradeReport(section_id INT NOT NULL, student_id TEXT NOT NULL,
  grade_100 INT, PRIMARY KEY(section_id,student_id));
INSERT INTO GradeReport VALUES (11,'S1',80),(22,'S1',90),(11,'S2',75);
SELECT section_id, student_id FROM GradeReport ORDER BY section_id, student_id;
```

| section_id | student_id |
| --- | --- |
| 11 | S1 |
| 11 | S2 |
| 22 | S1 |

Từng mã đều có thể lặp. Thêm (11,S1,95) sẽ trùng khóa. Nếu sửa điểm thì cần cập nhật dòng có cặp mã đã tồn tại.

## Những chỗ dễ nhầm

Hai mã hợp lệ riêng lẻ vẫn có thể tạo cặp sai. Phải so khóa ngoại ghép với một dòng đích.

> [!question]- Nếu khai báo khóa duy nhất là (Essn,Pno,Hours) thì sao?
> Khai báo đó cho phép cùng tồn tại (E1,P1,12) và (E1,P1,8). Theo quy tắc dự kiến, bộ ba là siêu khóa. Nhưng chỉ kiểm tra tính duy nhất của bộ ba thì chưa bảo vệ được khóa ứng viên nhỏ hơn.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Thiếu (E2,P2) có nghĩa đã ghi nhận 0 giờ không? | Chưa có phân công đó trong dữ liệu. Một phân công ghi 0 giờ là một phát biểu khác. |
| Thêm Hours vào siêu khóa có làm mất tính duy nhất không? | Không. Thành phần thêm vào không thể biến hai giá trị khóa đang khác nhau thành giống nhau. |
| Mã quản lý duy nhất có đảm bảo phòng nào cũng có trưởng phòng không? | Không. Còn phải bắt buộc tham chiếu khác NULL để đảm bảo sự tham gia. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Domain | Tập giá trị hợp lệ của thuộc tính |
| Candidate key | Tập thuộc tính duy nhất và tối thiểu để nhận diện dòng |
| Junction table | Quan hệ lưu các cặp liên kết |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Domain*.
2. Giải thích thuật ngữ *Candidate key*.
3. Giải thích thuật ngữ *Junction table*.
4. Thiếu (E2,P2) có nghĩa đã ghi nhận 0 giờ không?
5. Thêm Hours vào siêu khóa có làm mất tính duy nhất không?
6. Mã quản lý duy nhất có đảm bảo phòng nào cũng có trưởng phòng không?
7. Nếu khai báo khóa duy nhất là (Essn,Pno,Hours) thì sao?
8. Đặt UNIQUE trên EMPLOYEE.Dno cấm điều gì?
9. Khóa nào cho phép một sinh viên học cùng môn ở hai lớp khác nhau?
10. Lưu nhiều địa điểm cho một phòng thế nào?

> [!question]- Gợi ý giải
> 1. Tập giá trị hợp lệ của thuộc tính
> 2. Tập thuộc tính duy nhất và tối thiểu để nhận diện dòng
> 3. Quan hệ lưu các cặp liên kết
> 4. Chưa có phân công đó trong dữ liệu. Một phân công ghi 0 giờ là một phát biểu khác.
> 5. Không. Thành phần thêm vào không thể biến hai giá trị khóa đang khác nhau thành giống nhau.
> 6. Không. Còn phải bắt buộc tham chiếu khác NULL để đảm bảo sự tham gia.
> 7. Khai báo đó cho phép cùng tồn tại (E1,P1,12) và (E1,P1,8). Theo quy tắc dự kiến, bộ ba là siêu khóa. Nhưng chỉ kiểm tra tính duy nhất của bộ ba thì chưa bảo vệ được khóa ứng viên nhỏ hơn.
> 8. Hai nhân viên không được có cùng mã phòng khác NULL.
> 9. Dùng cặp mã lớp và mã sinh viên. Từng mã đều có thể lặp. Thêm (11,S1,95) sẽ trùng khóa. Nếu sửa điểm thì cần cập nhật dòng có cặp mã đã tồn tại.
> 10. Dùng DEPT_LOCATIONS với mã phòng bắt buộc tham chiếu tới phòng và khóa ghép mã phòng với địa điểm.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Relational Data Model — local lecture, S3–18, S20–28, S30–35.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §5.1–5.3, 9.1–9.2.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.1–2.3, 4.5–4.6.
- [SQLite — foreignkeys](https://www.sqlite.org/foreignkeys.html)

[[vi/Library/database-systems/entity-relationship-modeling|Bài trước · Bài 2 — Mô hình thực thể – liên kết]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/schema-and-updates|Bài tiếp · Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]]
