---
title: "Bài 6 — Phép nối và số lần xuất hiện của dòng"
note_id: database-systems-joins
lang: vi
type: article
description: "Ai quản lý phòng Research, ai làm việc ở đó?"
subject: database-systems
order: 6
tags: ["database-systems", "lecture", "joins"]
sources:
  - "Le Thi Nhan, Query Languages III — local lecture, S3–13, S14–26, S27–37."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §6.3, 7.1, 8.2–8.3, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.4, 6.2."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 5, 8."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "6f1d9245f73f"
---

## Ai quản lý phòng Research, ai làm việc ở đó?

Bộ (Research,5,E2) ghi tên phòng, số phòng và mã người quản lý. EMPLOYEE có ba bộ (E1,An,5), (E2,Binh,5) và (E3,Chi,4) theo thứ tự Ssn, Fname, Dno. Ta biết mã quản lý nhưng tên người ấy nằm trong quan hệ khác. Phải so cột nào để lấy đúng tên?

**Kiến thức nền** — [[vi/Library/database-systems/selection-projection-calculus|Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Languages III. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §8.2–8.3, §6.3*

**Trình tự học**

1. Điều kiện nối giữ những cặp nào? (S3–13)
2. Sau khi nối, một dòng đại diện cho điều gì? (S14–26)
3. Vì sao tự nối cần hai tên? (S27–37)

## 1. Điều kiện nối giữ những cặp nào?

Hình dung tích Descartes ghép một phòng với từng nhân viên, tạo ba cặp ứng viên. Phép nối theta chỉ giữ các cặp thỏa điều kiện nối. So Mgr_ssn = Ssn thì còn E2. So Dnumber = Dno thì còn cả E1 và E2. Cách thứ nhất tìm quản lý, cách thứ hai lập danh sách nhân viên của phòng.

Ssn là khóa. Khi toàn vẹn tham chiếu được đảm bảo, mỗi mã quản lý khác NULL khớp đúng một người. Dno có thể lặp nhiều lần. Muốn in tên từng nhân viên cạnh tên quản lý, dùng hai bí danh của EMPLOYEE, mỗi bí danh tham gia với điều kiện riêng. Dùng DISTINCT để xóa trùng vẫn không sửa được việc nối nhầm vai trò.

Chia hai đầu vào thành nhóm theo khóa nối. Gọi $l_k$ và $r_k$ là số dòng của hai nhóm có giá trị k. Mọi cặp trong hai nhóm cùng khóa đều thỏa dấu bằng. Khác khóa thì không khớp. Các nhóm cặp đầu ra rời nhau nên trước khi chiếu, số dòng là $N=\sum_k l_k r_k$. Với dấu bằng của SQL, bỏ qua khóa NULL. Nếu nối bằng nhiều cột, k là cả bộ giá trị khóa.

Khi nối theo mã phòng, nhóm 5 đóng góp 2 × 1 cặp. Nhóm 4 đóng góp 1 × 0 vì ta chỉ đang xét Research. Nếu nối với toàn bộ bảng phòng và khóa ngoại bắt buộc hợp lệ thì mỗi nhân viên khớp đúng một phòng, nên số dòng sau khi nối bằng số nhân viên.

> [!question]- Nếu hai phòng cùng tên thì sao?
> Nối theo tên có thể nhân số dòng. Mã phòng vẫn phân biệt được hai phòng.

*Đọc trong giáo trình — F §8.2–8.3 · C §2.4, §6.2*

## 2. Sau khi nối, một dòng đại diện cho điều gì?

Giả sử E1 làm 12 giờ cho P1, 8 giờ cho P2 và đăng ký ba người thân A, B, C. Nối cả hai bảng con qua E1 tạo sáu tổ hợp. Mỗi số giờ bị lặp một lần cho từng người thân. Cộng lại được 60 thay vì 20.

| WORKS_ON | DEPENDENT | Hours after join |
| --- | --- | --- |
| E1, P1 | A, B, C | 12 + 12 + 12 |
| E1, P2 | A, B, C | 8 + 8 + 8 |

Hãy cộng giờ theo nhân viên trước và đếm người thân riêng. Nối hai kết quả tổng hợp sẽ cho mỗi nhân viên có mặt ở cả hai bên một dòng. Muốn giữ cả người chưa đăng ký người thân, bắt đầu từ EMPLOYEE rồi nối trái với bảng đếm. Nếu dữ liệu đầy đủ thì chỗ thiếu kết quả đếm có nghĩa là không có người thân.

Equijoin có thể giữ cả hai bản của cột dùng để nối. Natural join suy điều kiện bằng trên mọi tên cột chung và chỉ xuất một bản cho mỗi cột ấy. Khi không có tên chung, điều kiện luôn đúng nên kết quả là tích Descartes. Bởi vậy chỉ đổi tên một cột cũng có thể đổi nghĩa natural join dù không sửa giá trị nào.

> [!question]- SUM(DISTINCT Hours) có sửa được lỗi không?
> Hai dự án cùng 8 giờ phải cho 16, nhưng DISTINCT chỉ giữ 8.

*Đọc trong giáo trình — F §8.3 · C §6.2*

## 3. Vì sao tự nối cần hai tên?

Một nhân viên có thể báo cáo cho một nhân viên khác. Đặt bí danh e cho cấp dưới và m cho cấp trên. Điều kiện e.Super_ssn = m.Ssn lần theo liên kết có hướng. Nối trái giữ cả giám đốc không có cấp trên. Nếu lọc m.Salary trong WHERE thì phép so với NULL có thể làm mất dòng đó.

Khi tìm các cặp đồng nghiệp cùng phòng, liên kết đối xứng. Phòng có n người tạo $n^2$ cặp có thứ tự trước khi lọc. Bỏ cặp tự ghép còn $n(n-1)$. Chỉ giữ e.Ssn < m.Ssn để mỗi cặp còn một chiều, được $n(n-1)/2$. Cần dùng mã định danh có thứ tự toàn phần. Nếu dùng lương, hai người bằng lương sẽ bị loại nhầm.

> [!question]- Bốn đồng nghiệp có bao nhiêu cặp không phân biệt thứ tự?
> Bốn cách chọn người đầu nhân ba cách chọn người sau rồi chia hai, được sáu.

*Đọc trong giáo trình — F §8.3, §8.6–8.7 · C §6.2*

> [!success] Kết luận
> Trong ví dụ, Research có hai nhân viên và một trưởng phòng. Điều kiện nối quyết định ta đang tra vai trò nào.

## Thực hành với University

**Sinh viên chưa có khoa có bị mất khỏi danh sách không?**

*Dựa theo University Management Schema, pp. 3–4 · Simple SQL Queries pp. 5, 8. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Student(student_id TEXT,department_id TEXT);
CREATE TABLE Department(department_id TEXT,department_name TEXT);
INSERT INTO Student VALUES ('S1','CS'),('S2',NULL);
INSERT INTO Department VALUES ('CS','Computing'),('MA','Math');
SELECT s.student_id,d.department_name FROM Student s
LEFT JOIN Department d ON d.department_id=s.department_id ORDER BY s.student_id;
```

| student_id | department_name |
| --- | --- |
| S1 | Computing |
| S2 | NULL |

Đổi LEFT JOIN thành INNER JOIN thì S2 biến mất vì không có phép so nào đúng. Khoa MA không xuất hiện ở cả hai lần vì bảng được giữ bên trái là Student.

## Những chỗ dễ nhầm

Nối bằng trên hai cột không duy nhất có thể nhân số dòng ngay cả khi từng bảng không có dòng trùng.

> [!question]- Nếu bắt cùng một dòng nhân viên thỏa cả hai điều kiện nối thì sao?
> Ta chỉ giữ trưởng phòng làm việc tại chính phòng họ quản lý. Các khóa ngoại riêng lẻ chưa đảm bảo điều kiện này. Nếu E2 chuyển sang phòng 4 nhưng vẫn quản lý phòng 5 thì phép nối kết hợp sẽ làm mất Research.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Nếu hai phòng cùng tên thì sao? | Nối theo tên có thể nhân số dòng. Mã phòng vẫn phân biệt được hai phòng. |
| SUM(DISTINCT Hours) có sửa được lỗi không? | Hai dự án cùng 8 giờ phải cho 16, nhưng DISTINCT chỉ giữ 8. |
| Bốn đồng nghiệp có bao nhiêu cặp không phân biệt thứ tự? | Bốn cách chọn người đầu nhân ba cách chọn người sau rồi chia hai, được sáu. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Cartesian product | Tất cả cặp dòng của hai đầu vào |
| Join predicate | Điều kiện xác định hai dòng có khớp |
| Self join | Dùng cùng một quan hệ với nhiều vai trò |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Cartesian product*.
2. Giải thích thuật ngữ *Join predicate*.
3. Giải thích thuật ngữ *Self join*.
4. Nếu hai phòng cùng tên thì sao?
5. SUM(DISTINCT Hours) có sửa được lỗi không?
6. Bốn đồng nghiệp có bao nhiêu cặp không phân biệt thứ tự?
7. Nếu bắt cùng một dòng nhân viên thỏa cả hai điều kiện nối thì sao?
8. Hai nhóm khớp kích thước 2 và 3 cho bao nhiêu dòng?
9. Sinh viên chưa có khoa có bị mất khỏi danh sách không?
10. Thêm cột có thể làm đổi phép nối tự nhiên thế nào?

> [!question]- Gợi ý giải
> 1. Tất cả cặp dòng của hai đầu vào
> 2. Điều kiện xác định hai dòng có khớp
> 3. Dùng cùng một quan hệ với nhiều vai trò
> 4. Nối theo tên có thể nhân số dòng. Mã phòng vẫn phân biệt được hai phòng.
> 5. Hai dự án cùng 8 giờ phải cho 16, nhưng DISTINCT chỉ giữ 8.
> 6. Bốn cách chọn người đầu nhân ba cách chọn người sau rồi chia hai, được sáu.
> 7. Ta chỉ giữ trưởng phòng làm việc tại chính phòng họ quản lý. Các khóa ngoại riêng lẻ chưa đảm bảo điều kiện này. Nếu E2 chuyển sang phòng 4 nhưng vẫn quản lý phòng 5 thì phép nối kết hợp sẽ làm mất Research.
> 8. Sáu cặp vì mỗi dòng trái ghép đủ ba dòng phải.
> 9. Nối trái giữ S2. Nối trong loại S2. Đổi LEFT JOIN thành INNER JOIN thì S2 biến mất vì không có phép so nào đúng. Khoa MA không xuất hiện ở cả hai lần vì bảng được giữ bên trái là Student.
> 10. Tên cột mới trùng nhau làm phát sinh thêm điều kiện bằng. Viết rõ điều kiện nối giúp giữ đúng ý định.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 5, 8.
- Le Thi Nhan, Query Languages III — local lecture, S3–13, S14–26, S27–37.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §6.3, 7.1, 8.2–8.3, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.4, 6.2.
- [SQLite — lang_select](https://www.sqlite.org/lang_select.html)

[[vi/Library/database-systems/selection-projection-calculus|Bài trước · Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/sets-and-subqueries|Bài tiếp · Bài 7 — Phép toán tập hợp và truy vấn con]]
