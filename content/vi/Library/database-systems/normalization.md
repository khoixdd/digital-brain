---
title: "Bài 12 — Phân rã không mất thông tin và các dạng chuẩn"
note_id: database-systems-normalization
lang: vi
type: article
description: "Tách EMP_PROJ thế nào để ghép lại đúng từng phân công?"
subject: database-systems
order: 12
tags: ["database-systems", "lecture", "normalization"]
sources:
  - "Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–15, S61–79, S80–105, S107–118."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §14.3–14.6, 15.2–15.3."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §3.3–3.6."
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
source_revision: "d5f8563a45c5"
---

## Tách EMP_PROJ thế nào để ghép lại đúng từng phân công?

Nếu P1 có mười nhân viên tham gia, tên dự án xuất hiện mười lần trong EMP_PROJ. Đổi tên mà chỉ sửa chín dòng thì một mã có hai tên. Xóa phân công cuối cùng còn có thể làm mất thông tin duy nhất về dự án. Nguyên nhân là Pno → Pname, tức tên dự án chỉ phụ thuộc vào một phần khóa phân công.

**Kiến thức nền** — [[vi/Library/database-systems/functional-dependencies|Bài 11 — Phụ thuộc hàm, bao đóng và khóa]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Functional Dependency and Normal Forms. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §14.1, §14.3–14.5, §15.2 · C §3.3–3.5*

**Trình tự học**

1. Khi nào phép tách giữ nguyên mọi dữ kiện? (S3–15, S61–79)
2. Nên chuẩn hóa đến đâu? (S80–105)
3. Khi nào tích Descartes lại đúng với nghiệp vụ? (S107–118)

## 1. Khi nào phép tách giữ nguyên mọi dữ kiện?

Tách PROJECT(Pno,Pname) khỏi phần còn lại. Hai dòng gốc có cùng Pno buộc phải có cùng Pname. Vì thế khi ghép mỗi dòng còn lại với PROJECT, ta chỉ có thể lấy về đúng tên cũ. Đây là trực giác của tiêu chuẩn tách đôi không mất mát theo phụ thuộc hàm. Phần giao phải xác định được toàn bộ thuộc tính của ít nhất một bên.

Lập luận tương tự cho EMPLOYEE(Essn,Ename). Ta còn WORKS_ON(Essn,Pno,Hours). Mỗi phụ thuộc ban đầu đều kiểm tra được trong một bảng. Nếu ghép phân công theo Ename, hai người cùng tên An có thể nhận luôn dự án của nhau. Giữ đủ tên cột sau khi tách chưa đủ để ngăn bộ giả khi nối.

Giả sử dùng ngữ nghĩa tập hợp, không có NULL và chỉ xét những phụ thuộc hàm đã nêu. Đặt $R=U\cup V$ và $I=U\cap V$. Ta cần $r=\pi_U(r)\bowtie\pi_V(r)$ với mọi trạng thái hợp lệ r. Một chiều bao hàm luôn đúng. Chiếu một dòng gốc lên hai phần, hai hình chiếu trùng nhau trên I vì xuất phát từ cùng dòng. Chúng sẽ nối lại được. Chỉ còn phải chứng minh chiều ngược.

Lấy một dòng kết quả ghép phần U của dòng p với phần V của dòng q. Điều kiện nối cho biết p và q trùng trên I. Nếu có $I\to U$ thì chúng trùng trên cả U. Dòng ghép chính là q. Nếu có $I\to V$ thì dòng ghép chính là p. Chỉ cần một trong hai phụ thuộc là không thể tạo tổ hợp giả.

Ngược lại, nếu cả hai phụ thuộc đều không đúng, tạo hai dòng chỉ giống nhau trên $I^+$ và khác nhau ở các vị trí còn lại, giả sử miền đủ lớn. Chúng thỏa các phụ thuộc vì bao đóng đã chứa mọi thuộc tính bị buộc phải giống nhau. Mỗi phần vẫn có ít nhất một thuộc tính khác nhau. Ghép chéo hai phần tạo ra bộ mới. Như vậy điều kiện cũng cần cho phép tách đôi dưới các phụ thuộc hàm.

### Chạy thuật toán chase với ba phép chiếu

Dùng lại lược đồ phân công. B là mã nhân viên, T là dự án, D là phòng của nhân viên, Z là văn phòng và S là số giờ. Giả sử $B\to D,D\to Z,BT\to S$. Ta tách thành BD, DZ và BTS. Để chứng minh nối không mất mát, lấy một bộ bất kỳ do phép nối tạo ra rồi chứng minh bộ ấy buộc phải có trong quan hệ gốc.

Xét một dòng giả định sau nối với các giá trị đích $a_B,a_T,a_D,a_Z,a_S$. Mỗi phép chiếu cung cấp một dòng làm chứng từ quan hệ gốc. Điền ký hiệu đích đã biết vào các cột của dòng ấy, dùng một ẩn b khác nhau cho mỗi ô còn lại. Ký hiệu a cùng chỉ số phải mang cùng giá trị. Các ký hiệu b khác nhau ban đầu chưa bị buộc bằng nhau.

| Dòng làm chứng | B | T | D | Z | S |
| --- | --- | --- | --- | --- | --- |
| BD | $a_B$ | $b_1$ | $a_D$ | $b_2$ | $b_3$ |
| DZ | $b_4$ | $b_5$ | $a_D$ | $a_Z$ | $b_6$ |
| BTS | $a_B$ | $a_T$ | $b_7$ | $b_8$ | $a_S$ |

BD và BTS cùng có $a_B$. Áp dụng $B\to D$ để thay $b_7$ bằng $a_D$. Lúc này cả ba dòng có $a_D$, nên $D\to Z$ thay $b_2$ và $b_8$ bằng $a_Z$. Dòng làm chứng BTS đã trở thành trọn vẹn dòng đích. Vì dòng làm chứng thuộc quan hệ gốc, phép nối không thể tự sinh ra dòng đích bất kỳ vừa xét. Bảng mô tả những đẳng thức bắt buộc nên kết luận vượt ra ngoài một bộ dữ liệu mẫu.

> [!question]- Vì sao dòng BTS nhận đúng văn phòng?
> B buộc D theo BD, sau đó D buộc Z theo DZ. Cần có D đúng trước khi suy ra Z.

*Đọc trong giáo trình — F §14.5, §15.2 · C §3.3–3.4*

## 2. Nên chuẩn hóa đến đâu?

1NF đòi giá trị nguyên tử theo miền đã chọn. Ghi riêng từng phân công cho phép tra độc lập số giờ. Thuộc tính khóa là thuộc tính thuộc ít nhất một khóa ứng viên. Ở 2NF, thuộc tính ngoài khóa không được phụ thuộc vào một phần thực sự của bất kỳ khóa ứng viên nào. Ở 3NF, mỗi phụ thuộc không tầm thường có vế phải đơn phải có vế trái là siêu khóa hoặc vế phải là thuộc tính khóa. BCNF bỏ ngoại lệ thứ hai.

| Lược đồ | Khóa ứng viên | Căn cứ quyết định | Mức đạt tới BCNF |
| --- | --- | --- | --- |
| BTDZS | BT | $B\to D$, $B\subsetneq BT$ | 1NF |
| BDZ | B | $D\to Z$, $D^+=DZ$ | 2NF |
| BD / DZ / BTS | B / D / BT | Mỗi vế trái không tầm thường là siêu khóa | BCNF |
| ABC | AB, AC | $C\to B$, $C^+=BC$ | 3NF |

Dòng ABC dùng tập luật riêng $AB\to C,C\to B$. A không xuất hiện ở vế phải nên bắt buộc. Thêm B hay C đều suy được toàn bộ thuộc tính. Do đó cả ba thuộc tính đều thuộc ít nhất một khóa, dù C riêng không phải khóa. Ngoại lệ vế phải là thuộc tính thuộc khóa trong 3NF chính là điều cho phép lược đồ này. Đây là sự đánh đổi có chủ đích khi cần kiểm tra luật cục bộ.

Tách ABC thành CB và AC. Phần giao C xác định CB. Tuy vậy, CB = {(c1,b),(c2,b)} và AC = {(a,c1),(a,c2)} đều thỏa ràng buộc cục bộ. Khi nối, cùng AB lại có hai giá trị C. Phép tách không mất mát này không bảo toàn $AB\to C$. Phải kiểm tra liên bảng mới loại được cặp trạng thái trên.

Với vi phạm BCNF $X\to Y$ mà Y rời X, tạo $X\cup Y$ và $R-Y$. Phần giao X xác định phần đầu. Kiểm tra tiếp mỗi phần bằng các phụ thuộc **chiếu** lên nó, kể cả luật suy ra. Chẳng hạn B → Z vẫn đúng trên BZ dù mất thuộc tính trung gian D. Chỉ nhìn các luật ban đầu viết hoàn toàn trong bảng nhỏ sẽ bỏ sót.

Để tổng hợp 3NF, bắt đầu từ phủ tối thiểu. Gom luật theo vế trái rồi tạo quan hệ cho từng nhóm. Bỏ quan hệ nằm trọn trong quan hệ khác. Nếu chưa bảng nào chứa khóa ứng viên, thêm bảng khóa. Với PQRS có $P\to Q$ và $R\to S$, lượt đầu cho PQ và RS. Chúng không có cột chung nên nối lại sẽ thành tích Descartes. Khóa PR ghi nhận những dữ kiện độc lập nào thực sự đi cùng nhau. Nối PR với PQ theo P rồi với RS theo R sẽ tái tạo đúng các liên kết ấy.

> [!question]- Vì sao BDZ không đạt 3NF?
> D xác định Z nhưng không xác định B, còn Z nằm ngoài khóa ứng viên duy nhất B.

*Đọc trong giáo trình — F §14.3–14.5, §15.2–15.3 · C §3.3–3.5*

## 3. Khi nào tích Descartes lại đúng với nghiệp vụ?

Giả sử nhân viên biết tiếng Anh, tiếng Việt và có hai kỹ năng SQL, Java. Nếu ngôn ngữ và kỹ năng là hai dữ kiện độc lập, lưu chung sẽ cần đủ bốn tổ hợp. Với phụ thuộc đa trị $E\twoheadrightarrow L$, khi cố định nhân viên ta có thể đổi chéo ngôn ngữ giữa hai dòng mà giữ các thuộc tính còn lại. Hai dòng đổi chéo cũng phải tồn tại.

4NF yêu cầu mọi phụ thuộc đa trị không tầm thường có vế trái là siêu khóa. Ở đây E không xác định duy nhất một ngôn ngữ và kỹ năng, nên tách thành (nhân viên, ngôn ngữ) và (nhân viên, kỹ năng). Nếu mỗi dòng lại là chứng chỉ được dạy một kỹ năng bằng một ngôn ngữ cụ thể thì quy tắc đổi chéo có thể sai. Nối hai phép chiếu sẽ tạo ra chứng chỉ không có thật.

> [!question]- Thấy đủ bốn tổ hợp trong mẫu đã chứng minh độc lập chưa?
> Chưa. Quy tắc phải đúng trong mọi trạng thái hợp lệ.

*Đọc trong giáo trình — F §14.6 · C §3.6*

> [!success] Kết luận
> Tách tên khỏi số giờ theo các thuộc tính xác định chúng. Kiểm tra riêng khả năng ghép lại và khả năng kiểm tra ràng buộc cục bộ.

## Thực hành với University

**Nếu chỉ giữ mã sinh viên làm phần giao, có ghép lại đúng điểm không?**

*Dựa theo University Management Schema, pp. 3–4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE R(student_id TEXT,section_id INT,grade_100 INT);
INSERT INTO R VALUES ('S1',11,80),('S1',22,90);
SELECT a.student_id,a.section_id,b.grade_100
FROM (SELECT DISTINCT student_id,section_id FROM R) a
JOIN (SELECT DISTINCT student_id,grade_100 FROM R) b ON a.student_id=b.student_id
EXCEPT SELECT * FROM R ORDER BY 2;
```

| student_id | section_id | grade_100 |
| --- | --- | --- |
| S1 | 11 | 90 |
| S1 | 22 | 80 |

Kết quả chỉ gồm hai bộ giả do ghép chéo. Cần giữ điểm cùng cặp (student_id,section_id) để biết điểm thuộc lần học nào.

## Những chỗ dễ nhầm

Phép tách nối không mất mát vẫn có thể đòi nối bảng mới phát hiện vi phạm phụ thuộc.

> [!question]- Dạng chuẩn nào giải thích phép tách này?
> Giả sử các giá trị nguyên tử và chỉ có những phụ thuộc đã nêu. Quan hệ ban đầu đạt 1NF nhưng vi phạm 2NF vì thuộc tính ngoài mọi khóa ứng viên lại phụ thuộc vào một phần thực sự của khóa. Trong ba lược đồ sau khi tách, mọi vế trái của phụ thuộc không tầm thường đều là siêu khóa. Với giả thiết trên, cả ba đạt BCNF.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Vì sao dòng BTS nhận đúng văn phòng? | B buộc D theo BD, sau đó D buộc Z theo DZ. Cần có D đúng trước khi suy ra Z. |
| Vì sao BDZ không đạt 3NF? | D xác định Z nhưng không xác định B, còn Z nằm ngoài khóa ứng viên duy nhất B. |
| Thấy đủ bốn tổ hợp trong mẫu đã chứng minh độc lập chưa? | Chưa. Quy tắc phải đúng trong mọi trạng thái hợp lệ. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Lossless join | Khôi phục chính xác khi nối các phép chiếu |
| Dependency preservation | Các luật cục bộ kết hợp suy được mọi phụ thuộc ban đầu |
| Multivalued dependency | Một nhóm thuộc tính biến thiên độc lập khi cố định nhóm xác định |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Lossless join*.
2. Giải thích thuật ngữ *Dependency preservation*.
3. Giải thích thuật ngữ *Multivalued dependency*.
4. Vì sao dòng BTS nhận đúng văn phòng?
5. Vì sao BDZ không đạt 3NF?
6. Thấy đủ bốn tổ hợp trong mẫu đã chứng minh độc lập chưa?
7. Dạng chuẩn nào giải thích phép tách này?
8. Khi ABC tách thành AC và CB, phụ thuộc nào không còn kiểm tra cục bộ được?
9. Nếu chỉ giữ mã sinh viên làm phần giao, có ghép lại đúng điểm không?
10. Vì sao tổng hợp 3NF thêm PR khi có P → Q và R → S?

> [!question]- Gợi ý giải
> 1. Khôi phục chính xác khi nối các phép chiếu
> 2. Các luật cục bộ kết hợp suy được mọi phụ thuộc ban đầu
> 3. Một nhóm thuộc tính biến thiên độc lập khi cố định nhóm xác định
> 4. B buộc D theo BD, sau đó D buộc Z theo DZ. Cần có D đúng trước khi suy ra Z.
> 5. D xác định Z nhưng không xác định B, còn Z nằm ngoài khóa ứng viên duy nhất B.
> 6. Chưa. Quy tắc phải đúng trong mọi trạng thái hợp lệ.
> 7. Giả sử các giá trị nguyên tử và chỉ có những phụ thuộc đã nêu. Quan hệ ban đầu đạt 1NF nhưng vi phạm 2NF vì thuộc tính ngoài mọi khóa ứng viên lại phụ thuộc vào một phần thực sự của khóa. Trong ba lược đồ sau khi tách, mọi vế trái của phụ thuộc không tầm thường đều là siêu khóa. Với giả thiết trên, cả ba đạt BCNF.
> 8. AB → C. Các phụ thuộc chiếu xuống hai bảng chưa loại được trường hợp cùng AB có hai C.
> 9. Không. Hai cặp giả là (11,90) và (22,80). Kết quả chỉ gồm hai bộ giả do ghép chéo. Cần giữ điểm cùng cặp (student_id,section_id) để biết điểm thuộc lần học nào.
> 10. PQ và RS không ghi P nào đi với R nào. PR giữ đúng các cặp ban đầu.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–15, S61–79, S80–105, S107–118.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §14.3–14.6, 15.2–15.3.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §3.3–3.6.

[[vi/Library/database-systems/functional-dependencies|Bài trước · Bài 11 — Phụ thuộc hàm, bao đóng và khóa]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/transactions-and-schedules|Bài tiếp · Bài 13 — Giao dịch và tính khả tuần tự]]
