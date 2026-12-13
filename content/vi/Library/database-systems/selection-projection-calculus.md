---
title: "Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ"
note_id: database-systems-selection-projection-calculus
lang: vi
type: article
description: "Những phòng nào có nhân viên hưởng lương trên 30.000?"
subject: database-systems
order: 5
tags: ["database-systems", "lecture", "selection-projection-calculus"]
sources:
  - "Le Thi Nhan, Query Languages II — local lecture, S3–17, S18–34, S35–40."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §6.3, 8.1, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.4, 5.1–5.3, 6.1."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "451ab846b007"
---

## Những phòng nào có nhân viên hưởng lương trên 30.000?

Đọc EMPLOYEE như một tập dữ kiện. Điều kiện lương áp dụng cho từng nhân viên, còn kết quả chỉ cần mã phòng. Đại số quan hệ tách hai việc này thành hai phép toán một ngôi. Mỗi phép nhận một quan hệ và trả về một quan hệ, nên kết quả bước trước phải còn đủ thuộc tính cho bước sau.

**Kiến thức nền** — [[vi/Library/database-systems/schema-and-updates|Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Languages II. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §8.1, §8.6 · C §2.4*

**Trình tự học**

1. Ghép các phép toán quan hệ như thế nào? (S3–17)
2. Khi nào SQL giữ dòng trùng? (S18–34)
3. Dùng logic diễn đạt cùng kết quả thế nào? (S35–40)

## 1. Ghép các phép toán quan hệ như thế nào?

Đại số quan hệ có **tính đóng** trên các quan hệ. Kết quả của mỗi biểu thức vẫn là quan hệ nên dùng được làm đầu vào cho phép toán kế tiếp. Tuy vậy, biểu thức sau phải hợp lệ trên lược đồ mới. Hãy ghi các thuộc tính của mỗi kết quả trung gian trước khi tính dữ liệu. Phép chọn giữ nguyên lược đồ và có thể giảm số bộ. Phép chiếu đổi lược đồ và cũng có thể giảm số bộ vì hai đầu vào khác nhau có thể trở nên giống hệt.

| EMPLOYEE(Ssn,Dno,Salary) | σ Salary > 30000 | π Dno |
| --- | --- | --- |
| (E1,5,40000) | (E1,5,40000) | 5 |
| (E2,5,35000) | (E2,5,35000) | — |
| (E3,4,30000) | — | — |

**Phép chọn** giữ nguyên cả bộ nếu điều kiện đúng. E3 có lương đúng bằng ngưỡng nên bị loại. **Phép chiếu** chỉ giữ các thuộc tính yêu cầu rồi loại bộ trùng theo ngữ nghĩa tập hợp. Hai nhân viên đều cho cùng bộ (5), nên kết quả chỉ có một dòng. Nếu chiếu lấy Dno ngay từ đầu thì không còn Salary để so sánh.

$\pi_{Dno}(\sigma_{Salary>30000}(EMPLOYEE))$

Đọc biểu thức từ trong ra ngoài. Quan hệ trung gian giữ ba cột và còn hai dòng. Kết quả cuối có một cột, một dòng. Dấu gạch ở cột cuối biểu thị giá trị đã được tính, không phải NULL trong dữ liệu.

Xét từng bộ sẽ suy ra hai quy tắc. Một bộ qua hai lần lọc khi và chỉ khi thỏa cả hai điều kiện, nên $\sigma_p(\sigma_q(R))=\sigma_{p\land q}(R)$. Nếu $X\subseteq Y$ thì chiếu lên Y rồi chiếu tiếp lên X cho cùng kết quả với chiếu thẳng lên X. Làm ngược lại có thể khiến biểu thức không còn nghĩa. Đổi tên thuộc tính làm thay đổi tên mà bước sau được phép dùng, còn giá trị giữ nguyên.

> [!question]- Có thể đổi thứ tự lọc Dno = 5 và Salary > 30000 không?
> Có. Cả hai đều chỉ lọc và giữ nguyên các thuộc tính cần xét.

*Đọc trong giáo trình — F §8.1 · C §2.4*

## 2. Khi nào SQL giữ dòng trùng?

Theo ngữ nghĩa đa tập, mỗi bộ t có số bản sao $m_R(t)$ là một số nguyên không âm. Nếu điều kiện đúng thì toàn bộ bản sao được giữ. Chiếu lên X sẽ cộng số lần xuất hiện của các bộ đầu vào cùng tạo ra u. Vì thế $m_{\pi_X(R)}(u)=\sum_{t[X]=u}m_R(t)$. DISTINCT đưa mọi số đếm dương về một. Chỉ nhìn đầu ra thì không thể đảo ngược bước cuối.

```sql
WITH Employee(Ssn,Dno,Salary) AS (
  VALUES ('E1',5,40000),('E2',5,35000),('E3',4,30000)
)
SELECT COUNT(*) AS people, COUNT(DISTINCT Dno) AS departments
FROM Employee WHERE Salary > 30000;
```

Kết quả (2,1) trả lời hai câu hỏi trên cùng bảng trung gian. Mỗi nhân viên đóng góp một dòng, nhưng các mã phòng thuộc cùng một nhóm giá trị. Nếu lương E2 cũng lên 40000, SUM(DISTINCT Salary) chỉ tính mức lương chung một lần và làm quỹ lương thiếu 40000.

> [!question]- DISTINCT trên (Dno,Ssn) có gộp E1 và E2 không?
> Không. SQL so sánh cả bộ giá trị được chọn.

*Đọc trong giáo trình — F §6.3 · C §5.1–5.2, §6.1*

## 3. Dùng logic diễn đạt cùng kết quả thế nào?

Phép tính quan hệ trên bộ diễn đạt điều kiện để một giá trị thuộc kết quả. Mã d được chọn nếu tồn tại nhân viên e sao cho e.Dno = d và e.Salary > 30000. Chỉ cần tìm được một nhân viên làm chứng là đủ. Khi viết bằng SQL, dùng DISTINCT để hai người làm chứng không tạo hai dòng cùng mã phòng.

$\{d\mid \exists i\,\exists s\,(EMPLOYEE(i,d,s)\land s>30000)\}$

Công thức phép tính quan hệ trên miền dùng thứ tự cột rút gọn ở trên. Biến tự do d cung cấp giá trị đầu ra. Hai biến bị ràng buộc i và s lần lượt nhận mã và lương. Cả hai phải xuất hiện cùng d trong một bộ EMPLOYEE. Với d = 4, ứng viên duy nhất nhận đúng 30000 nên không có cách gán nào thỏa cả hai điều kiện.

Trong phép tính trên bộ, mỗi biến nhận cả một dòng nên ta dùng tên cột để phân biệt vai trò. Cả hai cách đều để hệ quản trị chọn chiến lược thực thi. Việc buộc giá trị đầu ra xuất hiện trong một bộ có thật cũng giới hạn kết quả trong các mã phòng được ghi ở EMPLOYEE.

> [!question]- Thay > bằng ≥ thì sao?
> E3 làm chứng cho phòng 4, kết quả là {4,5}.

*Đọc trong giáo trình — F §8.6–8.7 · C §5.3–5.4*

> [!success] Kết luận
> Theo ngữ nghĩa tập hợp, phòng 5 chỉ xuất hiện một lần dù có hai nhân viên thỏa điều kiện.

## Thực hành với University

**Sau khi lọc theo lớp, ta thấy tên và giới tính của những ai?**

*Dựa theo University Management Schema, pp. 3–4 · Simple SQL Queries pp. 2–3. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Student(student_id TEXT,student_name TEXT,gender TEXT,class TEXT);
INSERT INTO Student VALUES ('S1','An','F','C1'),('S2','An','F','C1'),('S3','Binh','M','C2');
SELECT student_name,gender FROM Student WHERE class='C1';
```

| student_name | gender |
| --- | --- |
| An | F |
| An | F |

Hai dòng trùng nhau đại diện cho hai sinh viên khác nhau. Thử SELECT DISTINCT rồi thêm student_id vào danh sách cột để thấy sự khác biệt.

## Những chỗ dễ nhầm

Phép chiếu có thể làm đổi số bộ dù không lọc bằng điều kiện.

> [!question]- Có cách nào chiếu trước rồi mới chọn không?
> Có. Trước hết giữ cặp (Dno,Salary). Ta vẫn xét được điều kiện lương, rồi chiếu lần cuối để bỏ Salary. Theo ngữ nghĩa tập hợp, các cặp giống hệt nhau có thể bị gộp sớm. Việc đó an toàn cho câu hỏi có tồn tại hay không nhưng có thể làm sai phép đếm nhân viên.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Có thể đổi thứ tự lọc Dno = 5 và Salary > 30000 không? | Có. Cả hai đều chỉ lọc và giữ nguyên các thuộc tính cần xét. |
| DISTINCT trên (Dno,Ssn) có gộp E1 và E2 không? | Không. SQL so sánh cả bộ giá trị được chọn. |
| Thay > bằng ≥ thì sao? | E3 làm chứng cho phòng 4, kết quả là {4,5}. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Selection | Lọc dòng bằng điều kiện |
| Projection | Chọn hay tính cột đầu ra |
| Relational calculus | Điều kiện logic xác định kết quả |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Selection*.
2. Giải thích thuật ngữ *Projection*.
3. Giải thích thuật ngữ *Relational calculus*.
4. Có thể đổi thứ tự lọc Dno = 5 và Salary > 30000 không?
5. DISTINCT trên (Dno,Ssn) có gộp E1 và E2 không?
6. Thay > bằng ≥ thì sao?
7. Có cách nào chiếu trước rồi mới chọn không?
8. Biến tự do trong truy vấn tìm phòng là gì?
9. Sau khi lọc theo lớp, ta thấy tên và giới tính của những ai?
10. Đếm nhân viên cùng mức lương thế nào?

> [!question]- Gợi ý giải
> 1. Lọc dòng bằng điều kiện
> 2. Chọn hay tính cột đầu ra
> 3. Điều kiện logic xác định kết quả
> 4. Có. Cả hai đều chỉ lọc và giữ nguyên các thuộc tính cần xét.
> 5. Không. SQL so sánh cả bộ giá trị được chọn.
> 6. E3 làm chứng cho phòng 4, kết quả là {4,5}.
> 7. Có. Trước hết giữ cặp (Dno,Salary). Ta vẫn xét được điều kiện lương, rồi chiếu lần cuối để bỏ Salary. Theo ngữ nghĩa tập hợp, các cặp giống hệt nhau có thể bị gộp sớm. Việc đó an toàn cho câu hỏi có tồn tại hay không nhưng có thể làm sai phép đếm nhân viên.
> 8. d. Mã nhân viên và lương bị ràng buộc bởi lượng từ tồn tại.
> 9. Hai dòng đều ghi An và F. Hai dòng trùng nhau đại diện cho hai sinh viên khác nhau. Thử SELECT DISTINCT rồi thêm student_id vào danh sách cột để thấy sự khác biệt.
> 10. Đếm các dòng nhân viên thỏa điều kiện hoặc mã nhân viên phân biệt. Đếm mức lương phân biệt trả lời câu khác.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 2–3.
- Le Thi Nhan, Query Languages II — local lecture, S3–17, S18–34, S35–40.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §6.3, 8.1, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.4, 5.1–5.3, 6.1.
- [SQLite — lang_select](https://www.sqlite.org/lang_select.html)

[[vi/Library/database-systems/schema-and-updates|Bài trước · Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/joins|Bài tiếp · Bài 6 — Phép nối và số lần xuất hiện của dòng]]
