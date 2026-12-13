---
title: "Bài 7 — Phép toán tập hợp và truy vấn con"
note_id: database-systems-sets-and-subqueries
lang: vi
type: article
description: "Làm sao tìm nhân viên chưa đăng ký người thân?"
subject: database-systems
order: 7
tags: ["database-systems", "lecture", "sets-and-subqueries"]
sources:
  - "Le Thi Nhan, Query Languages IV — local lecture, S3–19, S20–29, S30–39."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §7.1, 8.2, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §5.1, 6.3–6.4."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries p. 4."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "1b7f94cd681d"
---

## Làm sao tìm nhân viên chưa đăng ký người thân?

Mỗi dòng DEPENDENT xác nhận một người thân đã đăng ký. Nhân viên chưa đăng ký ai thì không có dòng nào ở đây. Chỉ nhìn bảng này ta không thể phân biệt họ với một người chưa từng làm cho công ty. Vì thế phải lấy tập ứng viên từ EMPLOYEE trước.

**Kiến thức nền** — [[vi/Library/database-systems/selection-projection-calculus|Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]] · [[vi/Library/database-systems/joins|Bài 6 — Phép nối và số lần xuất hiện của dòng]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Languages IV. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §7.1, §8.2*

**Trình tự học**

1. Phép toán tập hợp so sánh những gì? (S3–19)
2. Khi nào NOT IN cho kết quả chưa biết? (S20–29)
3. Truy vấn tương quan diễn đạt sự vắng mặt thế nào? (S30–39)

## 1. Phép toán tập hợp so sánh những gì?

Giả sử mã nhân viên là {E1,E2,E3}. Cột Essn bên DEPENDENT ghi E1 hai lần và E3 một lần. Chiếu hai phía về cùng một thuộc tính mã nhân viên rồi lấy tập đầu trừ {E1,E3}. Ta còn {E2}. Không thể trừ thẳng hai bảng gốc vì một dòng nhân viên và một dòng người thân có cấu trúc khác nhau.

Gọi m và n là số bản sao của một bộ ở bên trái và phải. Với tập hợp, chỉ cần biết có xuất hiện hay không. Với đa tập, từng bản sao đều có ý nghĩa. Bảng dưới ghi quy tắc đại số, bao gồm các biến thể ALL ở hệ quản trị có hỗ trợ.

| Phép toán | Điều kiện thuộc tập | Số bản trong đa tập | Đa tập với m=3, n=2 |
| --- | --- | --- | --- |
| Hợp | $m+n>0$ | $m+n$ | 5 |
| Giao | $m>0\land n>0$ | $\min(m,n)$ | 2 |
| Hiệu | $m>0\land n=0$ | $\max(m-n,0)$ | 1 |

Đặc biệt, hiệu tập hợp loại hẳn bộ đã khớp. Hiệu đa tập có thể còn bản sao. Anti-join theo khóa loại mọi lần xuất hiện bên trái có khớp và giữ mọi lần không khớp. Khi đầu vào có dòng lặp, kết quả vì thế có thể khác cả hiệu tập hợp lẫn hiệu đa tập.

Để tìm người vừa quản lý một phòng vừa tham gia P1, lấy giao giữa các mã quản lý và các mã nhân viên làm P1. Muốn một trong hai vai trò thì lấy hợp. Ghép cột theo vị trí. Nếu thêm mã phòng ở một bên và mã dự án ở bên kia, truy vấn sẽ so cả cặp dù hai mã đều là số nguyên.

> [!question]- A trừ B có giống B trừ A không?
> Không. Quản lý chưa làm P1 và người làm P1 chưa quản lý phòng là hai nhóm khác nhau.

*Đọc trong giáo trình — F §8.2 · C §5.1, §6.3–6.4*

## 2. Khi nào NOT IN cho kết quả chưa biết?

Với danh sách khác rỗng, có thể hiểu IN là phép OR của các so sánh bằng. NOT IN phủ định toàn bộ phép OR ấy. Chỉ một so sánh đúng đã quyết định kết quả OR dù phép khác chưa biết. Khi không có so sánh đúng, chỉ một kết quả chưa biết cũng đủ để không kết luận được sai. WHERE chỉ giữ giá trị đúng. Lập luận tương tự khi chính giá trị ngoài là NULL và đầu vào khác rỗng.

Giả sử ta tìm người không giám sát ai. Danh sách Super_ssn là (E1,NULL) vì giám đốc không có cấp trên. Với E2, hai phép so sánh cho FALSE và UNKNOWN. Phủ định phép OR của chúng vẫn là UNKNOWN. E2 bị loại dù không ai ghi E2 làm cấp trên.

| Ssn | IN (E1,NULL) | NOT IN (E1,NULL) | NOT EXISTS (match) |
| --- | --- | --- | --- |
| E1 | TRUE | FALSE | FALSE |
| E2 | UNKNOWN | UNKNOWN | TRUE |

Với phép so sánh, ANY chỉ cần một lần đúng. ALL chỉ trả về đúng khi mọi lần so đều đúng. Khi đầu vào rỗng, ANY sai còn ALL đúng. MAX trên đầu vào rỗng trả NULL nên thay phép so với ALL bằng so với MAX có thể đổi kết quả.

> [!question]- 5 có lớn hơn ALL của 4 và NULL không?
> UNKNOWN. Một phép so đúng, phép còn lại chưa biết.

*Đọc trong giáo trình — F §7.1 · C §6.3*

## 3. Truy vấn tương quan diễn đạt sự vắng mặt thế nào?

Với NOT EXISTS tương quan, ta xét từng ứng viên. Khi dòng ngoài là E2, truy vấn con tìm một dòng có Essn = E2. Không tìm được dòng nào nên E2 được giữ lại. Nếu quên điều kiện tương quan, truy vấn con kiểm tra cả công ty. Chỉ cần một người đã đăng ký người thân thì toàn bộ nhân viên đều bị loại.

```sql
WITH Employee(Ssn) AS (VALUES ('E1'),('E2'),('E3')),
Dependent(Essn,Name) AS (VALUES ('E1','An'),('E1','Bo'),('E3','Chi'))
SELECT e.Ssn FROM Employee e
WHERE NOT EXISTS (SELECT 1 FROM Dependent d WHERE d.Essn=e.Ssn);
```

Kết quả duy nhất là E2. SELECT 1 là đủ vì chỉ cần biết có dòng nào còn lại. Viết rõ e.Ssn cho thấy mã nào đến từ truy vấn ngoài. Bộ tối ưu có thể lập tập mã chủ hồ sơ một lần rồi loại các nhân viên khớp.

> [!question]- Thay SELECT 1 bằng SELECT NULL trong EXISTS có đổi kết quả không?
> Không. Dòng vẫn tồn tại khi giá trị được chọn là NULL.

*Đọc trong giáo trình — F §7.1, §8.6 · C §6.3*

> [!success] Kết luận
> E2 còn lại sau phép trừ vì chưa có người thân nào gắn với E2. Điểm xuất phát là toàn bộ nhân viên.

## Thực hành với University

**Ai chưa từng đứng lớp với vai trò Lecturer?**

*Dựa theo University Management Schema, pp. 3–4 · Simple SQL Queries p. 4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Instructor(instructor_id TEXT);
CREATE TABLE Teaching(instructor_id TEXT,teaching_role TEXT);
INSERT INTO Instructor VALUES ('I1'),('I2'),('I3');
INSERT INTO Teaching VALUES ('I1','TA'),('I1','Lecturer'),('I2','TA');
SELECT instructor_id FROM Instructor
EXCEPT
SELECT instructor_id FROM Teaching WHERE teaching_role='Lecturer'
ORDER BY instructor_id;
```

| instructor_id |
| --- |
| I2 |
| I3 |

I1 từng làm cả TA. Chỉ lọc dòng TA sẽ lấy nhầm I1 và bỏ sót I3, người chưa hề được phân công.

## Những chỗ dễ nhầm

NOT IN có thể loại ứng viên không khớp khi danh sách chứa NULL. Cần xét rõ ý nghĩa dữ liệu thiếu.

> [!question]- Nếu chưa ai đăng ký người thân thì sao?
> Trừ tập rỗng thì còn nguyên tập nhân viên. Với truy vấn tương quan, không ứng viên nào tìm được dòng khớp bên trong. Cả hai cách đều trả về toàn bộ nhân viên.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| A trừ B có giống B trừ A không? | Không. Quản lý chưa làm P1 và người làm P1 chưa quản lý phòng là hai nhóm khác nhau. |
| 5 có lớn hơn ALL của 4 và NULL không? | UNKNOWN. Một phép so đúng, phép còn lại chưa biết. |
| Thay SELECT 1 bằng SELECT NULL trong EXISTS có đổi kết quả không? | Không. Dòng vẫn tồn tại khi giá trị được chọn là NULL. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Set difference | Phần tử thuộc tập đầu nhưng vắng ở tập sau |
| Subquery | Truy vấn nằm trong câu lệnh khác |
| Correlation | Tham chiếu từ truy vấn con đến dòng ngoài |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Set difference*.
2. Giải thích thuật ngữ *Subquery*.
3. Giải thích thuật ngữ *Correlation*.
4. A trừ B có giống B trừ A không?
5. 5 có lớn hơn ALL của 4 và NULL không?
6. Thay SELECT 1 bằng SELECT NULL trong EXISTS có đổi kết quả không?
7. Nếu chưa ai đăng ký người thân thì sao?
8. Bỏ tham chiếu ngoài trong NOT EXISTS làm mất ai?
9. Ai chưa từng đứng lớp với vai trò Lecturer?
10. Có thể thay ALL bằng so với MAX trên tập rỗng không?

> [!question]- Gợi ý giải
> 1. Phần tử thuộc tập đầu nhưng vắng ở tập sau
> 2. Truy vấn nằm trong câu lệnh khác
> 3. Tham chiếu từ truy vấn con đến dòng ngoài
> 4. Không. Quản lý chưa làm P1 và người làm P1 chưa quản lý phòng là hai nhóm khác nhau.
> 5. UNKNOWN. Một phép so đúng, phép còn lại chưa biết.
> 6. Không. Dòng vẫn tồn tại khi giá trị được chọn là NULL.
> 7. Trừ tập rỗng thì còn nguyên tập nhân viên. Với truy vấn tương quan, không ứng viên nào tìm được dòng khớp bên trong. Cả hai cách đều trả về toàn bộ nhân viên.
> 8. Nếu truy vấn con còn bất kỳ dòng nào thì mọi ứng viên ngoài đều bị loại.
> 9. I2 và I3 thỏa yêu cầu. I1 từng làm cả TA. Chỉ lọc dòng TA sẽ lấy nhầm I1 và bỏ sót I3, người chưa hề được phân công.
> 10. Không. ALL đúng nhưng so với NULL của MAX cho UNKNOWN.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries p. 4.
- Le Thi Nhan, Query Languages IV — local lecture, S3–19, S20–29, S30–39.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §7.1, 8.2, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §5.1, 6.3–6.4.
- [SQLite — lang_expr](https://www.sqlite.org/lang_expr.html)

[[vi/Library/database-systems/joins|Bài trước · Bài 6 — Phép nối và số lần xuất hiện của dòng]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/division-and-aggregation|Bài tiếp · Bài 8 — Phép chia, gom nhóm và nối ngoài]]
