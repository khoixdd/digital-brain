---
title: "Bài 17 — Tối ưu truy vấn và chi phí phép nối"
note_id: database-systems-query-optimization
lang: vi
type: article
description: "Nên đặt bảng nào ở vòng ngoài của phép nối?"
subject: database-systems
order: 17
tags: ["database-systems", "lecture", "query-optimization"]
sources:
  - "Le Thi Nhan, Query Optimization (S2 credits Stanford CS145) — local lecture, S3–17, S18–27, S28–37, S38–45."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §18.2–18.4, 19.1–19.5."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §15.1–15.6, 16.2–16.6."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Indexing pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "450b4d057551"
---

## Nên đặt bảng nào ở vòng ngoài của phép nối?

Để in tên nhân viên và tên phòng, ta nối EMPLOYEE.Dno với DEPARTMENT.Dnumber. Đảo hai đầu vào vẫn cho cùng các cặp khớp. Nhưng thuật toán nối vòng lặp theo khối giữ một phần tệp ngoài trong bộ nhớ rồi quét hết tệp trong cho mỗi phần. Đảo hai tệp làm thay đổi số lần quét.

**Kiến thức nền** — [[vi/Library/database-systems/joins|Bài 6 — Phép nối và số lần xuất hiện của dòng]] · [[vi/Library/database-systems/indexing|Bài 16 — Lưu trữ, bảng băm và cây B+]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Optimization (S2 credits Stanford CS145). S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §18.4, §19.1–19.3 · C §15.3, §16.2*

**Trình tự học**

1. Có bao nhiêu bộ đi vào phép toán kế tiếp? (S3–17)
2. Một khung đệm có thể làm đổi thứ tự nối thế nào? (S18–27)
3. Chi phí nối sắp xếp rồi trộn là bao nhiêu? (S28–37)
4. Khi nào nối băm hai lượt vừa bộ nhớ? (S38–45)

## 1. Có bao nhiêu bộ đi vào phép toán kế tiếp?

Bộ tối ưu phải suy luận về kết quả trung gian chưa tồn tại. Gọi $T(R)$ là số dòng R, $B(R)$ là số trang và $V(R,k)$ là số giá trị k khác nhau không NULL. Nếu không có NULL, phân bố đều và hằng c thực sự xuất hiện, ta ước lượng phép chọn bằng c được $T(R)/V(R,k)$ dòng. Đó là kích thước nhóm trung bình. Giá trị c cụ thể có thể thuộc một nhóm lớn bất thường.

Với nối bằng, giả sử tập giá trị phân biệt nhỏ nằm trong tập lớn. Có $\min(V_R,V_S)$ khóa chung, với $V_R=V(R,k)$ và định nghĩa tương tự cho S. Nhân kích thước trung bình hai nhóm cho từng khóa chung rồi cộng lại. Ta được $\widehat{T}=T(R)T(S)/\max(V_R,V_S)$. Nếu hai tập khóa rời nhau thì kết quả thực rỗng dù số giá trị phân biệt hai bên rất lớn. Khóa ngoại bắt buộc trỏ tới cha duy nhất chưa lọc cho kết luận mạnh hơn, mỗi con khớp đúng một cha.

Nếu 1.000 nhân viên thuộc 10 phòng, giả thiết đều cho 100 người ở Research. Giả sử thực tế có 600. Đẩy điều kiện chỉ liên quan EMPLOYEE xuống trước phép nối trong vẫn giữ kết quả, nhưng dự trù bộ nhớ cho 100 dòng có thể khiến dữ liệu tràn xuống đĩa. Biểu đồ phân bố có thể cho thấy nhóm lớn mà số giá trị phân biệt không thể hiện.

Khi tìm kế hoạch theo chi phí, có thể lưu phương án rẻ nhất đã biết cho mỗi tập con các quan hệ rồi mở rộng bằng đầu vào tiếp theo. Đôi khi cần giữ cả phương án trung gian đắt hơn nhưng có thứ tự hữu ích. Kết quả đã sắp tuy tốn thêm một chút có thể tiết kiệm cả lượt sắp cho phép nối trộn ở trên. Vì thế chỉ chọn toán tử rẻ nhất tại mỗi bước là chưa đủ.

> [!question]- Phép chọn giữ 600 trong 1.000 dòng lọc được nhiều không?
> Tỷ lệ giữ là 0,6. Nó chỉ loại 40 phần trăm đầu vào.

*Đọc trong giáo trình — F §19.1–19.3 · C §16.2–16.6*

## 2. Một khung đệm có thể làm đổi thứ tự nối thế nào?

Gọi M là tổng số khung trang khả dụng kể cả đệm đầu ra. Với $M>2$ ta giữ được $M-2$ trang ngoài. Với mỗi khối trang ngoài, thuật toán đọc từng trang trong đúng một lần rồi so các bộ trên đó với khối đang giữ. Mỗi cặp có thể có được xét ở đúng một khối. Ngay cả khi khối cuối chỉ còn một trang ngoài, vẫn phải quét đủ đầu vào trong nếu không có đường truy cập khác.

$C(R,S)=B(R)+\left\lceil B(R)/(M-2)\right\rceil B(S)$

Một số tài liệu hạch toán đệm đầu ra riêng. Biến bộ nhớ khi đó đếm ít hơn một khung, chỉ cần dành một khung đầu vào rồi dùng phần còn lại cho khối ngoài. Trước khi thay số, hãy đối chiếu số khung thực sự dành cho đầu vào ngoài giữa các quy ước.

Giả sử EMPLOYEE chiếm 100 trang và DEPARTMENT chiếm 12 trang. Trong 12 khung đệm, dành một cho đầu vào bên trong và một cho kết quả. Còn 10 khung để giữ từng khối ngoài. Bỏ qua chi phí ghi kết quả và giả sử không giữ lại trang giữa các lượt quét. Đặt nhân viên ở ngoài cần 10 khối, tốn 100 + 10 × 12 = 220 lượt đọc. Đặt phòng ban ở ngoài cần hai khối, tốn 12 + 2 × 100 = 212.

Tăng sức chứa khối ngoài lên 11 trang, số khối của cả hai phương án vẫn giữ nguyên. Khi đủ 12 trang, toàn bộ DEPARTMENT nằm vừa bộ nhớ. Chi phí của phương án này giảm còn 12 + 100 = 112 lượt đọc vì bỏ được trọn một lần quét EMPLOYEE. Bởi vậy phải làm tròn lên số khối trước khi nhân với chi phí quét.

Bây giờ xét R có 40 trang, S có 100 trang, vẫn dùng 12 khung đệm. Tăng R đúng một trang rồi tính lại cả hai phương án. Mỗi cặp dòng là hai cách tạo cùng một kết quả nối.

| Trang ngoài | Trang trong | Số khối ngoài | Lượt chuyển |
| --- | --- | --- | --- |
| 40 | 100 | 4 | 440 |
| 100 | 40 | 10 | 500 |
| 41 | 100 | 5 | 541 |
| 100 | 41 | 10 | 510 |

Dùng bảng nhỏ làm ngoài thường hữu ích, nhưng ở 41 trang, khối thứ năm chỉ chứa một trang. Lượt quét thêm khiến hướng còn lại rẻ hơn. Với 13 đệm, hướng ban đầu lại chỉ cần bốn khối vì $\lceil41/11\rceil=4$, tổng 441 lượt. Giá trị của một đệm bổ sung phụ thuộc vị trí ban đầu so với ngưỡng.

> [!question]- Vì sao R ngoài tăng từ 40 lên 41 trang lại tốn thêm 101 lượt đọc?
> Đọc thêm một trang ngoài và quét thêm toàn bộ 100 trang trong.

*Đọc trong giáo trình — F §18.4, §19.5 · C §15.3, §15.6*

## 3. Chi phí nối sắp xếp rồi trộn là bao nhiêu?

Với tệp B trang, đọc tối đa M trang, sắp trong bộ nhớ rồi ghi thành từng đoạn đã sắp. Ban đầu có $r_0=\lceil B/M\rceil$ đoạn. Dành một khung đầu ra nên mỗi lần trộn nhận tối đa $M-1$ đoạn, suy ra $r_{i+1}=\lceil r_i/(M-1)\rceil$. Dừng khi còn một đoạn. Mỗi lượt lưu đầy đủ đọc B trang và ghi B trang. Phải tính lượt sinh đoạn ban đầu riêng với các lượt trộn.

Trở lại 40 và 100 trang. Với 12 khung, số đoạn ban đầu là 4 và 9. Khi sắp riêng từng tệp, cả hai đều chỉ cần một lượt trộn tối đa 11 đường. Quét hai tệp đã sắp, tiến bên có khóa nhỏ hơn cho đến khi khóa bằng nhau. Lúc đó tạo tích hai nhóm cùng khóa. Giả sử nhóm khớp vừa bộ nhớ và bỏ qua ghi kết quả.

| Giai đoạn | R | S | Lượt chuyển |
| --- | --- | --- | --- |
| Tạo đoạn | 80 | 200 | 280 |
| Một lượt trộn | 80 | 200 | 280 |
| Nối hai tệp đã sắp | 40 | 100 | 140 |
| Tổng | 200 | 500 | 700 |

Chuyển trực tiếp kết quả lượt trộn cuối cho bước tiêu thụ chỉ tránh được ghi và đọc lại nếu toán tử kết hợp giữ đủ các đầu vào cần thiết. Khi khóa trùng, nối trộn còn phải giữ hoặc đọc lại một nhóm để xuất đủ cặp. Bỏ qua một trong hai nhu cầu bộ đệm có thể khiến kế hoạch tưởng rẻ lại không chạy được.

> [!question]- Nếu hai đầu vào đã được sắp thì còn chi phí gì?
> Còn 140 lượt đọc cuối với cùng giả thiết.

*Đọc trong giáo trình — F §18.2, §18.4 · C §15.4*

## 4. Khi nào nối băm hai lượt vừa bộ nhớ?

Nối băm một lượt đòi đầu vào nhỏ cùng bảng băm nằm vừa bộ nhớ bên cạnh đệm dò và đệm đầu ra. Nếu không vừa, trước hết phân hoạch hai quan hệ theo cùng khóa. Với 12 khung, pha phân hoạch có thể dùng một khung đọc và tối đa 11 khung ghi. Khi nối từng cặp, giữ một khung dò và một khung đầu ra, còn mười khung cho phân vùng dựng và bảng băm.

Khóa bằng nhau đi vào phân vùng cùng số ở hai bên. Bước chia đọc rồi ghi mỗi đầu vào một lần. Lập bảng băm trên một phân vùng và dò bằng phân vùng tương ứng cần đọc lại cả hai. Khi đóng trang lý tưởng, tổng là $3(B(R)+B(S))$, được 420 lượt chuyển với 40 và 100 trang.

Chia 40 trang thành 11 phần cho trung bình khoảng 3,64 trang trước chi phí phụ. Đây là cơ sở để cân nhắc nối hai lượt. Nếu một phần chiếm 12 trang thì vẫn vượt mười khung dù trung bình nhỏ. Phân hoạch lại cặp đó tốn thêm lượt đọc và ghi dữ liệu bị tràn. Một khóa lặp quá nhiều có thể cần cách xử lý riêng vì các giá trị bằng nhau vẫn phải gặp nhau.

```python
from math import ceil
def blocked(outer, inner, buffers):
    assert buffers > 2
    return outer + ceil(outer / (buffers - 2)) * inner

for r, s in [(40, 100), (41, 100)]:
    print(r, s, blocked(r, s, 12), blocked(s, r, 12), 3 * (r + s))
print("initial runs", ceil(40 / 12), ceil(100 / 12))
print("sort and merge", 5 * (40 + 100))

# 40 100 440 500 420
# 41 100 541 510 423
# initial runs 4 9
# sort and merge 700
```

> [!question]- Chỉ băm lại có tách được hàng nghìn khóa nối giống nhau không?
> Không. Hàm băm xác định trên cùng khóa vẫn đưa chúng về cùng nơi.

*Đọc trong giáo trình — F §18.4, §19.5 · C §15.2, §15.5*

> [!success] Kết luận
> Với hai tệp 100 và 12 trang, tăng sức chứa khối ngoài lên 12 giúp giữ toàn bộ tệp nhỏ và tiết kiệm một lần quét trọn tệp lớn.

## Thực hành với University

**Khi nào tra theo khoa mà không cần đọc thêm bảng?**

*Dựa theo University Management Schema, pp. 3–4 · Indexing pp. 2–3. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Student_IndexDemo(student_name TEXT,department_id TEXT,class TEXT);
INSERT INTO Student_IndexDemo VALUES ('An','CS','C1'),('Binh','MA','C2');
CREATE INDEX ix_cover ON Student_IndexDemo(department_id,student_name,class);
SELECT student_name,class FROM Student_IndexDemo WHERE department_id='CS';
```

| student_name | class |
| --- | --- |
| An | C1 |

Chỉ mục chứa cả cột lọc lẫn hai cột đầu ra. Thử thêm EXPLAIN QUERY PLAN trước SELECT. Ở đây SQLite dùng thêm cột khóa. Lab SQL Server dùng INCLUDE để lưu cột ngoài khóa. Đủ dữ liệu trong chỉ mục chưa đảm bảo bộ tối ưu sẽ chọn nó.

## Những chỗ dễ nhầm

Kích thước phân vùng băm trung bình nhỏ chưa đảm bảo phân vùng lớn nhất vừa bộ nhớ.

> [!question]- Có khi nào đặt tệp lớn ở ngoài lại có lợi hơn không?
> Cho DEPARTMENT giảm còn 11 trang, giữ sức chứa khối ngoài là 10. Đặt EMPLOYEE ngoài tốn 100 + 10 × 11 = 210 lượt đọc. Đặt DEPARTMENT ngoài tốn 11 + 2 × 100 = 211. Khối ngoài cuối chỉ có một trang nhưng vẫn phải quét toàn bộ tệp trong.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Phép chọn giữ 600 trong 1.000 dòng lọc được nhiều không? | Tỷ lệ giữ là 0,6. Nó chỉ loại 40 phần trăm đầu vào. |
| Vì sao R ngoài tăng từ 40 lên 41 trang lại tốn thêm 101 lượt đọc? | Đọc thêm một trang ngoài và quét thêm toàn bộ 100 trang trong. |
| Nếu hai đầu vào đã được sắp thì còn chi phí gì? | Còn 140 lượt đọc cuối với cùng giả thiết. |
| Chỉ băm lại có tách được hàng nghìn khóa nối giống nhau không? | Không. Hàm băm xác định trên cùng khóa vẫn đưa chúng về cùng nơi. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Selectivity | Tỷ lệ dòng đầu vào qua bộ lọc |
| Block nested loop | Quét lại đầu vào trong cho mỗi khối ngoài |
| Sort-merge join | Ghép các nhóm cùng khóa trên đầu vào có thứ tự |
| Hash join | Dựng bảng băm rồi dò các khóa khớp |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Selectivity*.
2. Giải thích thuật ngữ *Block nested loop*.
3. Giải thích thuật ngữ *Sort-merge join*.
4. Phép chọn giữ 600 trong 1.000 dòng lọc được nhiều không?
5. Vì sao R ngoài tăng từ 40 lên 41 trang lại tốn thêm 101 lượt đọc?
6. Nếu hai đầu vào đã được sắp thì còn chi phí gì?
7. Có khi nào đặt tệp lớn ở ngoài lại có lợi hơn không?
8. Với 41 và 100 trang cùng 12 khung, đặt bên nào ở ngoài?
9. Khi nào tra theo khoa mà không cần đọc thêm bảng?
10. Hai nhóm khớp ba và bốn dòng cho bao nhiêu cặp?

> [!question]- Gợi ý giải
> 1. Tỷ lệ dòng đầu vào qua bộ lọc
> 2. Quét lại đầu vào trong cho mỗi khối ngoài
> 3. Ghép các nhóm cùng khóa trên đầu vào có thứ tự
> 4. Tỷ lệ giữ là 0,6. Nó chỉ loại 40 phần trăm đầu vào.
> 5. Đọc thêm một trang ngoài và quét thêm toàn bộ 100 trang trong.
> 6. Còn 140 lượt đọc cuối với cùng giả thiết.
> 7. Cho DEPARTMENT giảm còn 11 trang, giữ sức chứa khối ngoài là 10. Đặt EMPLOYEE ngoài tốn 100 + 10 × 11 = 210 lượt đọc. Đặt DEPARTMENT ngoài tốn 11 + 2 × 100 = 211. Khối ngoài cuối chỉ có một trang nhưng vẫn phải quét toàn bộ tệp trong.
> 8. Đặt 100 trang ngoài tốn 510 lượt, ít hơn 541 khi đặt 41 trang ngoài.
> 9. Chỉ mục phải cung cấp đủ các trường mà truy vấn cần. Chỉ mục chứa cả cột lọc lẫn hai cột đầu ra. Thử thêm EXPLAIN QUERY PLAN trước SELECT. Ở đây SQLite dùng thêm cột khóa. Lab SQL Server dùng INCLUDE để lưu cột ngoài khóa. Đủ dữ liệu trong chỉ mục chưa đảm bảo bộ tối ưu sẽ chọn nó.
> 10. Mười hai. Phép nối trộn phải giữ hoặc đọc lại nhóm khớp để liệt kê đủ.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Indexing pp. 2–3.
- Le Thi Nhan, Query Optimization (S2 credits Stanford CS145) — local lecture, S3–17, S18–27, S28–37, S38–45.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §18.2–18.4, 19.1–19.5.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §15.1–15.6, 16.2–16.6.
- [SQLite — queryplanner](https://www.sqlite.org/queryplanner.html)

[[vi/Library/database-systems/indexing|Bài trước · Bài 16 — Lưu trữ, bảng băm và cây B+]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/alternative-data-models|Bài tiếp · Bài 18 — Cơ sở dữ liệu đối tượng, XML và NoSQL]]
