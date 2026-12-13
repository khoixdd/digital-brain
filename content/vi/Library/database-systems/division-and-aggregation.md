---
title: "Bài 8 — Phép chia, gom nhóm và nối ngoài"
note_id: database-systems-division-and-aggregation
lang: vi
type: article
description: "Ai tham gia đủ mọi dự án do một phòng phụ trách?"
subject: database-systems
order: 8
tags: ["database-systems", "lecture", "division-and-aggregation"]
sources:
  - "Le Thi Nhan, Query Languages V — local lecture, S3–17, S18–26, S30–47, S27–29, S48–53."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §7.1, 8.3–8.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §5.2, 6.4."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Relational Division pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "3e15120e3480"
---

## Ai tham gia đủ mọi dự án do một phòng phụ trách?

Phòng 5 phụ trách P1 và P2. E1 tham gia P1 và P3. E2 tham gia P1, P2 và P3. Cả hai đều có ít nhất hai dự án. Đếm tổng số phân công không trả lời được chữ **mọi**, vì P3 không thể bù cho việc thiếu P2.

**Kiến thức nền** — [[vi/Library/database-systems/joins|Bài 6 — Phép nối và số lần xuất hiện của dòng]] · [[vi/Library/database-systems/sets-and-subqueries|Bài 7 — Phép toán tập hợp và truy vấn con]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Languages V. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §8.3–8.4, §7.1*

**Trình tự học**

1. Chuyển yêu cầu “mọi” thành phép kiểm tra thiếu như thế nào? (S3–17)
2. Một nhóm đóng góp bao nhiêu vào trung bình? (S18–26, S30–47)
3. Làm sao báo cáo cả dự án chưa có nhân viên? (S27–29, S48–53)

## 1. Chuyển yêu cầu “mọi” thành phép kiểm tra thiếu như thế nào?

| Essn | Required | Assigned | Missing |
| --- | --- | --- | --- |
| E1 | P1, P2 | P1, P3 | P2 |
| E2 | P1, P2 | P1, P2, P3 | ∅ |

Phép chia quan hệ nhận tập cặp phân công và tập dự án bắt buộc. Với từng người, lấy tập bắt buộc trừ tập họ đã làm. Hiệu rỗng thì giữ người đó. Từ đây suy ra cách viết hai lớp phủ định trong SQL. Không được tồn tại dự án bắt buộc nào mà ta không tìm thấy phân công tương ứng.

Gọi E là tập mã ứng viên, P là tập dự án bắt buộc và W là tập phân công. Tích liệt kê mọi nghĩa vụ. Lấy hiệu để tìm những nghĩa vụ chưa hoàn thành. Chiếu lấy mã nhân viên sẽ cho chính xác những người cần loại.

$E-\pi_{Essn}((E\times P)-W)$

Nếu giải bằng gom nhóm, trước tiên chỉ giữ các dự án thuộc tập bắt buộc. Đếm số mã khác nhau của từng người và so với số dự án yêu cầu. Hai số bằng nhau đủ chứng minh vì tập đã khớp là tập con của tập bắt buộc. Khi phòng không có dự án, mọi ứng viên đều đạt. Lúc này chọn ứng viên từ EMPLOYEE hay từ WORKS_ON sẽ quyết định người chưa từng được phân công có xuất hiện hay không.

> [!question]- Thêm P3 vào yêu cầu thì ai đạt?
> E2 vẫn đạt. E1 vẫn thiếu P2.

*Đọc trong giáo trình — F §8.3, §8.6 · C §5.3, §6.3*

## 2. Một nhóm đóng góp bao nhiêu vào trung bình?

GROUP BY chia dòng theo các giá trị gom nhóm, đưa các giá trị thiếu ở cùng cột gom nhóm vào chung nhóm. Khi gom theo dự án, mỗi nhóm có một mã dự án nhưng thường có nhiều mã nhân viên. Muốn trả về một giá trị của nhân viên cần chỉ rõ cách tổng hợp hoặc thêm thuộc tính gom nhóm.

Giả sử P1 có hai phân công 12 và 8 giờ, P2 có một phân công 4 giờ. WHERE Hours ≥ 8 loại P2 trước khi gom. HAVING SUM(Hours) ≥ 8 xét tổng của từng nhóm sau khi gom. Nếu P2 có hai phân công cùng 4 giờ, cách dùng WHERE loại cả hai còn HAVING giữ P2.

Với ba phân công ban đầu, trung bình của các mức trung bình dự án là (10 + 4)/2 = 7. Trung bình trên từng phân công là (12 + 8 + 4)/3 = 8. Cách đầu cho mỗi dự án trọng số bằng nhau. Cách sau cho mỗi phân công trọng số bằng nhau.

> [!question]- Gộp các trung bình từng phần thế nào?
> Cộng tổng các nhóm rồi chia cho tổng số giá trị đã biết. Nếu mẫu số bằng 0 thì không có trung bình.

*Đọc trong giáo trình — F §7.1, §8.4 · C §5.2, §6.4*

## 3. Làm sao báo cáo cả dự án chưa có nhân viên?

Với mỗi lần xuất hiện bên trái, lấy các dòng bên phải khớp theo ON. Có m dòng khớp thì xuất m dòng nếu m dương, ngược lại sinh một dòng bù. Số dòng đóng góp là $\max(1,m)$. Sau bước này WHERE mới tác động. Nếu điều kiện loại dòng bù, phép nối không chạy lại để bù lần nữa.

Bắt đầu từ PROJECT rồi nối trái với WORKS_ON. Với dự án trống, COUNT(*) đếm dòng được bù NULL thành một. COUNT(Essn) trả 0 vì mọi phân công thật đều có mã nhân viên. SUM(Hours) trả NULL nếu không có giá trị đã biết. Đổi thành 0 hay giữ NULL tùy ý nghĩa báo cáo.

Muốn giữ mọi dự án và chỉ đếm phân công từ tám giờ, đặt điều kiện ở ON. Dự án chỉ có phân công bốn giờ vẫn được bù một dòng. Nếu chuyển sang WHERE, phép nối tìm được dòng bốn giờ trước rồi mới loại đi, không bù lại.

> [!question]- COUNT(Hours) có luôn đếm đủ phân công không?
> Không. Có thể đã phân công nhưng chưa biết số giờ.

*Đọc trong giáo trình — F §8.4 · C §5.2, §6.4*

> [!success] Kết luận
> E2 đạt vì tập dự án còn thiếu rỗng. Dự án ngoài yêu cầu không giúp bù thiếu và cũng không khiến người đó bị loại.

## Thực hành với University

**Ai đăng ký đủ mọi lớp học phần kỳ Spring năm 2022?**

*Dựa theo University Management Schema, pp. 3–4 · Relational Division pp. 2–3. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Section(section_id INT,semester TEXT,school_year INT);
CREATE TABLE GradeReport(student_id TEXT,section_id INT);
INSERT INTO Section VALUES (11,'Spring',2022),(22,'Spring',2022),(33,'Fall',2022);
INSERT INTO GradeReport VALUES ('S1',11),('S1',22),('S2',11),('S2',33);
SELECT DISTINCT g.student_id FROM GradeReport g
WHERE NOT EXISTS (
  SELECT section_id FROM Section WHERE semester='Spring' AND school_year=2022
  EXCEPT
  SELECT section_id FROM GradeReport WHERE student_id=g.student_id
);
```

| student_id |
| --- |
| S1 |

Với S2, hiệu vẫn còn 22. Lớp 33 thuộc kỳ Fall nên không bù được. Tập ứng viên lấy từ GradeReport như trong lab.

## Những chỗ dễ nhầm

Đếm mọi phân công có thể để một dự án tự chọn che mất một dự án bắt buộc còn thiếu.

> [!question]- Biểu diễn phép chia bằng các phép cơ bản thế nào?
> Gọi E là các mã ứng viên, P là các dự án bắt buộc và W là các cặp phân công. Tích E × P liệt kê mọi nghĩa vụ. Trừ W để tìm các cặp còn thiếu. Chiếu kết quả lấy mã nhân viên để biết ai không đạt, rồi loại những mã đó khỏi E. E1 bị loại chính vì cặp (E1,P2) còn lại sau lần trừ đầu.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Thêm P3 vào yêu cầu thì ai đạt? | E2 vẫn đạt. E1 vẫn thiếu P2. |
| Gộp các trung bình từng phần thế nào? | Cộng tổng các nhóm rồi chia cho tổng số giá trị đã biết. Nếu mẫu số bằng 0 thì không có trung bình. |
| COUNT(Hours) có luôn đếm đủ phân công không? | Không. Có thể đã phân công nhưng chưa biết số giờ. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Division | Tìm ứng viên thỏa mọi yêu cầu |
| Grouping | Gom các dòng cùng giá trị khóa nhóm |
| Outer join | Phép nối giữ dòng không khớp ở phía đã chọn |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Division*.
2. Giải thích thuật ngữ *Grouping*.
3. Giải thích thuật ngữ *Outer join*.
4. Thêm P3 vào yêu cầu thì ai đạt?
5. Gộp các trung bình từng phần thế nào?
6. COUNT(Hours) có luôn đếm đủ phân công không?
7. Biểu diễn phép chia bằng các phép cơ bản thế nào?
8. Nếu P rỗng và E chứa mọi nhân viên thì ai đạt?
9. Ai đăng ký đủ mọi lớp học phần kỳ Spring năm 2022?
10. Phép đếm nào cho 0 khi dự án không có dòng khớp?

> [!question]- Gợi ý giải
> 1. Tìm ứng viên thỏa mọi yêu cầu
> 2. Gom các dòng cùng giá trị khóa nhóm
> 3. Phép nối giữ dòng không khớp ở phía đã chọn
> 4. E2 vẫn đạt. E1 vẫn thiếu P2.
> 5. Cộng tổng các nhóm rồi chia cho tổng số giá trị đã biết. Nếu mẫu số bằng 0 thì không có trung bình.
> 6. Không. Có thể đã phân công nhưng chưa biết số giờ.
> 7. Gọi E là các mã ứng viên, P là các dự án bắt buộc và W là các cặp phân công. Tích E × P liệt kê mọi nghĩa vụ. Trừ W để tìm các cặp còn thiếu. Chiếu kết quả lấy mã nhân viên để biết ai không đạt, rồi loại những mã đó khỏi E. E1 bị loại chính vì cặp (E1,P2) còn lại sau lần trừ đầu.
> 8. Tất cả nhân viên, kể cả người không xuất hiện trong WORKS_ON.
> 9. Chỉ S1 thỏa yêu cầu. Với S2, hiệu vẫn còn 22. Lớp 33 thuộc kỳ Fall nên không bù được. Tập ứng viên lấy từ GradeReport như trong lab.
> 10. Sau nối trái, đếm cột mã nhân viên bắt buộc ở bên phải bằng COUNT.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Relational Division pp. 2–3.
- Le Thi Nhan, Query Languages V — local lecture, S3–17, S18–26, S30–47, S27–29, S48–53.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §7.1, 8.3–8.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §5.2, 6.4.
- [SQLite — lang_aggfunc](https://www.sqlite.org/lang_aggfunc.html)

[[vi/Library/database-systems/sets-and-subqueries|Bài trước · Bài 7 — Phép toán tập hợp và truy vấn con]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/views-and-recursion|Bài tiếp · Bài 9 — Biểu thức an toàn, khung nhìn và đệ quy]]
