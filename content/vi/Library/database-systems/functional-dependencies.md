---
title: "Bài 11 — Phụ thuộc hàm, bao đóng và khóa"
note_id: database-systems-functional-dependencies
lang: vi
type: article
description: "Từ một phân công có thể suy ra những gì?"
subject: database-systems
order: 11
tags: ["database-systems", "lecture", "functional-dependencies"]
sources:
  - "Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–26, S27–40, S41–59."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §14.1–14.2, 15.1."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §3.1–3.2."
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
source_revision: "6581ae7d9a0d"
---

## Từ một phân công có thể suy ra những gì?

Xét EMP_PROJ(Essn,Pno,Hours,Ename,Pname). Mỗi mã nhân viên có một tên, mỗi mã dự án có một tên và mỗi phân công có một tổng số giờ. Phụ thuộc hàm X → Y phát biểu rằng trong mọi trạng thái hợp lệ, hai bộ bất kỳ giống nhau trên X đều phải giống nhau trên Y. Hãy thử kiểm tra từng cặp dòng.

**Kiến thức nền** — [[vi/Library/database-systems/relational-design|Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Functional Dependency and Normal Forms. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §14.1–14.2, §15.1 · C §3.1–3.2*

**Trình tự học**

1. Hai dòng kiểm tra một phụ thuộc như thế nào? (S3–26)
2. Vì sao bao đóng thuộc tính quyết định được phép suy diễn? (S27–40)
3. Khi nào một phủ là tối thiểu? (S41–59)

## 1. Hai dòng kiểm tra một phụ thuộc như thế nào?

| Essn | Pno | Hours | Ename | Pname |
| --- | --- | --- | --- | --- |
| E1 | P1 | 12 | An | Atlas |
| E1 | P2 | 8 | An | Orion |
| E2 | P1 | 5 | An | Atlas |

Hai dòng đầu bác bỏ Essn → Hours. Dòng đầu và dòng cuối bác bỏ Ename → Essn dù hai người trùng tên. Không có cặp nào bác bỏ Pno → Pname, nhưng chính quy định cấp mã dự án mới cho phép khẳng định phụ thuộc này. Một mẫu dữ liệu chưa đủ để chứng minh.

Viết $X\to Y$ khi $u[X]=v[X]\Rightarrow u[Y]=v[Y]$ với mọi cặp dòng trong mọi trạng thái hợp lệ. Ta không cần công thức số học để tính Y. Một quy tắc cấp mã là đủ. Phạm vi thời gian có thể làm đổi quy tắc. Nếu lưu lịch sử đổi tên dự án, chỉ biết mã dự án có thể chưa suy ra tên qua nhiều năm.

Ba tiên đề Armstrong giải thích phép suy diễn. Phản xạ cho $X\to Y$ khi $Y\subseteq X$. Tăng trưởng thêm cùng thuộc tính vào hai vế vì giống nhau trên tập lớn hơn thì cũng giống nhau trên X. Bắc cầu ghép $X\to Y$ với $Y\to Z$. Chẳng hạn dự án xác định phòng phụ trách, rồi phòng xác định người quản lý hiện tại.

> [!question]- Hai dự án có được trùng tên khi có Pno → Pname không?
> Có. Quy tắc này chỉ buộc so tên khi hai mã dự án bằng nhau.

*Đọc trong giáo trình — F §14.1–14.2, §15.1 · C §3.1*

## 2. Vì sao bao đóng thuộc tính quyết định được phép suy diễn?

Để tính bao đóng của {Essn,Pno}, từ Essn thêm Ename, từ Pno thêm Pname, rồi dùng cả cặp thêm Hours. Ta đã có đủ năm thuộc tính. Bỏ một trong hai mã ban đầu thì với các phụ thuộc đã cho ta không còn suy ra Hours. Do đó cặp mã là một siêu khóa tối thiểu.

Quy ước B là mã nhân viên, T là mã dự án, D là phòng của nhân viên, Z là văn phòng của phòng đó và S là số giờ phân công. Giả sử $F=\{B\to D,D\to Z,BT\to S\}$. Bao đóng $X^+$ gồm đúng những thuộc tính được X xác định. Bắt đầu từ X, thêm vế phải mỗi khi đã có đủ vế trái.

| Round | Known | New |
| --- | --- | --- |
| 0 | BT | D, S |
| 1 | BTDS | Z |
| 2 | BTDSZ | ∅ |

**Tính đúng đắn.** Lấy hai dòng bất kỳ trùng nhau trên X. Theo định nghĩa, chúng trùng trên tập ban đầu. Mỗi lần thêm một vế phải, hai dòng đã trùng trên vế trái nên phụ thuộc buộc chúng trùng cả trên thuộc tính mới. Quy nạp cho thấy không bước nào thêm điều thiếu căn cứ. Mỗi vòng có tiến triển thêm ít nhất một thuộc tính, nên lược đồ hữu hạn bảo đảm dừng.

**Tính đầy đủ.** Gọi K là tập cuối. Dựng hai dòng chỉ giống nhau trên K và khác nhau ở từng thuộc tính còn lại, giả sử các miền đủ giá trị trong mô hình chỉ xét FD. Luật nào có vế trái nằm trong K thì vế phải cũng nằm trong K vì vòng lặp đã dừng. Với các luật khác, hai dòng khác nhau ở ít nhất một thuộc tính vế trái nên không thể vi phạm mệnh đề kéo theo. Vậy hai dòng này thỏa F nhưng bác bỏ $X\to A$ với mọi A ngoài K. Không có thuộc tính suy được nào bị bỏ sót.

Mỗi lượt bổ sung thuộc tính cho tới khi tập không thay đổi. Khi đã tìm được một khóa, ta có thể bỏ qua mọi tập lớn hơn chứa nó vì chúng không còn tối thiểu. Hãy so hai bao đóng của từng thuộc tính riêng với kết quả của BT.

```python
from itertools import combinations

attrs = "BTDZS"
rules = [("D", "Z"), ("BT", "S"), ("B", "D")]

def closure(start):
    known = set(start)
    while True:
        before = known.copy()
        for lhs, rhs in rules:
            if set(lhs) <= known:
                known.update(rhs)
        if known == before:
            return known

keys = []
for size in range(len(attrs) + 1):
    for subset in combinations(attrs, size):
        if any(key <= set(subset) for key in keys):
            continue
        if closure(subset) == set(attrs):
            keys.append(set(subset))
for seed in ["B", "T", "BT"]:
    print(seed, "".join(sorted(closure(seed))))
print(["".join(sorted(k)) for k in keys])

# B BDZ
# T T
# BT BDSTZ
# ['BT']
```

> [!question]- Vì sao mọi khóa ở đây đều phải có B và T?
> Không thuộc tính nào trong hai thuộc tính này xuất hiện ở vế phải nên nếu thiếu sẽ không thể suy ra.

*Đọc trong giáo trình — F §15.1 · C §3.2*

## 3. Khi nào một phủ là tối thiểu?

Một phủ là tập phụ thuộc hàm khác có cùng tập hệ quả. Trước tiên tách mỗi vế phải thành một thuộc tính. Chẳng hạn $BT\to SZ$ thành $BT\to S$ và $BT\to Z$. Xét thêm $BZ\to D$ cùng với $B\to D$ và $D\to Z$.

Muốn xét Z ở vế trái của $BZ\to D$, tính bao đóng của B theo tập hiện tại. Đã có D nên Z thừa. Bỏ bản trùng. Muốn xét cả luật $BT\to Z$, phải tạm bỏ chính luật ấy trước khi tính bao đóng. B vẫn cho D rồi Z. Nếu giữ nguyên luật khi kiểm tra, nó sẽ tự chứng minh chính nó. Ba luật còn lại chính là F ở trên.

Tối thiểu nghĩa là không tập con thực sự nào của khóa đề xuất còn là siêu khóa. Không nhất thiết phải ngắn nhất trong mọi khóa ứng viên. Trên ABC với $A\to BC$ và $BC\to A$, cả A lẫn BC là khóa ứng viên. B riêng và C riêng đều không mở rộng được. Dừng ở kích thước khóa đầu tiên tìm thấy sẽ bỏ sót BC và về sau phân loại sai thuộc tính thuộc khóa.

> [!question]- Có thể bỏ T khỏi BT → S không?
> Không. Từ B chỉ suy ra thêm D và Z, không có S.

*Đọc trong giáo trình — F §15.1 · C §3.2, §3.5*

> [!success] Kết luận
> Nhân viên và dự án cùng xác định phân công. Từng mã riêng chưa xác định số giờ.

## Thực hành với University

**Biết mã sinh viên đã đủ suy ra điểm chưa?**

*Dựa theo University Management Schema, pp. 3–4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE GradeReport(student_id TEXT,section_id INT,grade_100 INT);
INSERT INTO GradeReport VALUES ('S1',11,80),('S1',22,90),('S2',11,75);
SELECT student_id FROM GradeReport GROUP BY student_id
HAVING COUNT(DISTINCT grade_100)>1;
```

| student_id |
| --- |
| S1 |

S1 bác bỏ phụ thuộc. Nếu kết quả rỗng, ta chỉ biết rằng chưa tìm thấy hai điểm đã biết khác nhau của cùng một người.

## Những chỗ dễ nhầm

Mẫu dữ liệu có thể bác bỏ một phụ thuộc. Không tìm thấy vi phạm trong mẫu chưa chứng minh quy tắc cho mọi trạng thái.

> [!question]- Có thể đảo chiều phụ thuộc hàm không?
> Không. Từ Essn → Ename ta biết mọi lần xuất hiện của E1 phải ghi cùng một tên. Muốn đảo chiều thì mỗi tên phải chỉ đúng một người. Hai nhân viên cùng tên An đã bác bỏ giả thiết đó.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Hai dự án có được trùng tên khi có Pno → Pname không? | Có. Quy tắc này chỉ buộc so tên khi hai mã dự án bằng nhau. |
| Vì sao mọi khóa ở đây đều phải có B và T? | Không thuộc tính nào trong hai thuộc tính này xuất hiện ở vế phải nên nếu thiếu sẽ không thể suy ra. |
| Có thể bỏ T khỏi BT → S không? | Không. Từ B chỉ suy ra thêm D và Z, không có S. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Functional dependency | Trùng X thì phải trùng Y |
| Attribute closure | Mọi thuộc tính suy được từ tập ban đầu |
| Minimal cover | Tập phụ thuộc hàm tương đương đã bỏ thành phần thừa |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Functional dependency*.
2. Giải thích thuật ngữ *Attribute closure*.
3. Giải thích thuật ngữ *Minimal cover*.
4. Hai dự án có được trùng tên khi có Pno → Pname không?
5. Vì sao mọi khóa ở đây đều phải có B và T?
6. Có thể bỏ T khỏi BT → S không?
7. Có thể đảo chiều phụ thuộc hàm không?
8. Chỉ từ B thu được thuộc tính nào?
9. Biết mã sinh viên đã đủ suy ra điểm chưa?
10. Trên PQR với P → Q và Q → P, khóa nào tối thiểu?

> [!question]- Gợi ý giải
> 1. Trùng X thì phải trùng Y
> 2. Mọi thuộc tính suy được từ tập ban đầu
> 3. Tập phụ thuộc hàm tương đương đã bỏ thành phần thừa
> 4. Có. Quy tắc này chỉ buộc so tên khi hai mã dự án bằng nhau.
> 5. Không thuộc tính nào trong hai thuộc tính này xuất hiện ở vế phải nên nếu thiếu sẽ không thể suy ra.
> 6. Không. Từ B chỉ suy ra thêm D và Z, không có S.
> 7. Không. Từ Essn → Ename ta biết mọi lần xuất hiện của E1 phải ghi cùng một tên. Muốn đảo chiều thì mỗi tên phải chỉ đúng một người. Hai nhân viên cùng tên An đã bác bỏ giả thiết đó.
> 8. B, D và Z. Không có T nên chưa suy ra S.
> 9. Không. S1 bác bỏ phụ thuộc. Nếu kết quả rỗng, ta chỉ biết rằng chưa tìm thấy hai điểm đã biết khác nhau của cùng một người.
> 10. PR và QR. R bắt buộc, còn P và Q suy ra nhau.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–26, S27–40, S41–59.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §14.1–14.2, 15.1.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §3.1–3.2.

[[vi/Library/database-systems/integrity-constraints|Bài trước · Bài 10 — Ràng buộc toàn vẹn và trigger]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/normalization|Bài tiếp · Bài 12 — Phân rã không mất thông tin và các dạng chuẩn]]
