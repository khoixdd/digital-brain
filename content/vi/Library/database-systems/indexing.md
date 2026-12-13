---
title: "Bài 16 — Lưu trữ, bảng băm và cây B+"
note_id: database-systems-indexing
lang: vi
type: article
description: "Tệp đã sắp thứ tự thì cần chỉ mục làm gì?"
subject: database-systems
order: 16
tags: ["database-systems", "lecture", "indexing"]
sources:
  - "Le Thi Nhan, Indexing (S2 credits Stanford CS145) — local lecture, S3–8, S9–13, S14–22."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §16.3–16.8, 17.1–17.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §13.5, 14.1–14.3."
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
source_revision: "7849a6ee9f94"
---

## Tệp đã sắp thứ tự thì cần chỉ mục làm gì?

Giả sử tệp EMPLOYEE có 10.000 hồ sơ xếp theo Ssn. Mỗi hồ sơ dài 100 byte, mỗi trang có 1.000 byte dùng được. Nếu không cho hồ sơ nằm vắt qua hai trang, mỗi trang chứa được 10 hồ sơ. Ta có 1.000 trang đầy. Khi chưa có trang nào trong bộ đệm, tìm kiếm nhị phân có thể cần đọc 10 trang để tìm một người.

**Kiến thức nền** — [[vi/Library/database-systems/relational-design|Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]] · [[vi/Library/database-systems/selection-projection-calculus|Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Indexing (S2 credits Stanford CS145). S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §16.4, §17.1–17.3 · C §14.1–14.3*

**Trình tự học**

1. Tra cứu một bản ghi cần đọc bao nhiêu trang? (S3–8)
2. Băm xử lý tràn vùng chứa ra sao? (S9–13)
3. Vì sao cây B+ có ít tầng? (S14–22)

## 1. Tra cứu một bản ghi cần đọc bao nhiêu trang?

Giả sử bản ghi có độ dài cố định và không vắt qua hai trang. Gọi P là số byte dùng được sau khi trừ phần đầu trang, L là kích thước một bản ghi kể cả chi phí riêng, N là số bản ghi. Hệ số chứa $b=\lfloor P/L\rfloor$ đếm số bản ghi nguyên vẹn đặt vừa. Tệp xếp đầy cần $\lceil N/b\rceil$ trang. Lần đầu làm tròn xuống vì phần dư không đủ chứa trọn bản ghi. Lần sau làm tròn lên vì trang cuối chưa đầy vẫn phải lưu.

Lập chỉ mục chính dạng thưa, mỗi trang dữ liệu có một mục chỉ dẫn gồm khóa đầu trang và con trỏ. Nếu một mục dài 10 byte thì mỗi trang chỉ mục chứa 100 mục. Tầng đầu chiếm 10 trang. Tầng tiếp theo chỉ cần 10 mục nên vừa một trang. Muốn tìm một hồ sơ, ta đọc trang gốc, một trang chỉ mục bên dưới rồi một trang dữ liệu.

Nếu hai mốc liên tiếp là 120 và 140 thì tìm 137 ở trang bắt đầu bằng 120. Ta suy ra được điều đó nhờ thứ tự vật lý của tệp. Khi các nhân viên cùng phòng nằm rải rác, chỉ mục theo phòng không thể chỉ ghi trang đầu rồi suy ra các vị trí còn lại. Có thể lưu một danh sách con trỏ cho từng mã phòng để tìm đủ hồ sơ.

Với heap file 250 trang không sắp thứ tự, tìm một khóa không tồn tại khi không có thông tin khác phải xét cả 250 trang. Với khóa duy nhất biết chắc tồn tại và phân bố đều theo trang, quét tuần tự dừng khi tìm thấy sẽ xét trung bình $(1+250)/2=125.5$ trang. Tệp có thứ tự cho phép tìm nhị phân trên khóa sắp. Đổi lại, khi ghi phải đặt bản ghi mới vào đúng vị trí.

Cần phân biệt hai kích thước tệp. Tệp heap 250 trang minh họa quét tuần tự. Tệp đã sắp xếp 1.000 trang đầu bài cho phép loại một nửa số trang còn lại sau mỗi lần so vì các khoảng khóa không chồng lấn.

> [!question]- Nếu mỗi hồ sơ từ 100 tăng lên 101 byte thì sao?
> Mỗi trang chỉ còn chứa 9 hồ sơ. Cần 1.112 trang vì 1.111 trang chỉ chứa 9.999 hồ sơ.

*Đọc trong giáo trình — F §16.3–16.7, §17.1–17.2 · C §13.5, §14.1*

## 2. Băm xử lý tràn vùng chứa ra sao?

Hàm băm biến khóa tìm kiếm thành địa chỉ vùng chứa. Với $h(k)=k\bmod 4$, cả 5, 9 và 13 đều vào vùng 1. Nếu mỗi vùng chỉ chứa hai mục thì mục thứ ba cần thêm chỗ. Dù sắp thứ tự trong vùng 1, muốn tìm khóa 6 ta vẫn phải tính lại hàm băm.

Bảng băm tĩnh chọn số bucket cố định. Va chạm chỉ có nghĩa hai khóa cùng được đưa về một bucket. Tràn chỉ xảy ra khi bản ghi không còn chỗ. Tìm thất bại ở bucket có hai trang tràn phải kiểm tra trang chính và cả hai trang tràn nếu không có siêu dữ liệu để loại trừ. Tải trung bình dưới sức chứa không loại trừ một chuỗi dài tại bucket tập trung nhiều khóa.

Trong extendible hashing, thư mục có độ sâu toàn cục g dùng g bit băm để chọn con trỏ. Bucket có độ sâu cục bộ d chỉ phân biệt theo d bit nên $2^{g-d}$ mục có thể cùng trỏ tới nó. Dùng các bit thấp, đặt g=2 và cho 00 cùng 10 trỏ vào bucket số chẵn sâu một bit. Khi tách bucket, phân phối lại theo bit thứ hai. Chỉ cần tách đích của hai con trỏ đó. Nếu d=g, trước khi tách phải nhân đôi thư mục để có thêm một bit. Các giá trị băm giống hệt nhau vẫn có thể cần xử lý riêng.

> [!question]- Khi nào tách vùng phải tăng kích thước thư mục?
> Khi độ sâu cục bộ bằng độ sâu toàn cục và cần thêm một bit băm.

*Đọc trong giáo trình — F §16.8 · C §14.3*

## 3. Vì sao cây B+ có ít tầng?

Cây B+ đặt khóa dẫn đường ở nút trong và mục dữ liệu ở các lá cùng độ sâu. Tại mỗi khóa phân cách, ta chọn nhánh chứa khoảng cần tìm. Giả sử lá tối đa ba mục đang có 4, 7 và 12. Chèn 10 làm tách thành [4,7] và [10,12]. Nếu dùng khóa nhỏ nhất bên phải làm mốc, ta chép 10 lên cha và vẫn giữ 10 ở lá. Cha đầy cũng có thể tách. Chỉ khi gốc tách thì chiều cao mới tăng.

Nút trong có f con cần f con trỏ và thường có $f-1$ khóa phân cách. Với 4.000 byte dùng được, con trỏ 8 byte và khóa phân cách 12 byte, điều kiện là $8f+12(f-1)\le4000$. Suy ra $20f\le4012$ nên f nguyên lớn nhất là 200. Lá có bố cục khác. Dành 8 byte trỏ sang lá kế và dùng 20 byte mỗi mục thì chứa $\lfloor3992/20\rfloor=199$ mục. Sức chứa này chỉ dành cho bố cục vừa xét. Mô phỏng đơn giản bên dưới cố ý dùng số nhánh nhỏ hơn và bỏ qua chi phí liên kết lá.

Nếu đường từ gốc tới lá chưa được đệm dài h trang và khoảng cần tìm trải trên q lá liền nhau, chi phí chỉ mục là $h+q-1$ lượt đọc vì khi đi xuống đã đọc lá đầu. Cộng riêng các trang dữ liệu. Với 80 bản ghi khớp và 40 bản mỗi trang, nếu nằm liền nhau từ đầu trang thì chỉ cần hai trang. Tám mươi tham chiếu rải rác có thể cần 80 lượt đọc khác nhau. Chỉ mục bao phủ có thể bỏ các lượt tra dữ liệu khi đã có đủ trường cần thiết và thông tin về khả năng nhìn thấy bản ghi.

Sau khi xóa, nếu nút không còn đủ số mục tối thiểu thì có thể mượn từ nút anh em và chỉnh khóa phân cách ở cha. Nếu không bên nào cho mượn được thì gộp hai nút kề, bỏ một con trỏ ở cha. Vấn đề có thể lan lên trên. Gốc chỉ còn một con có thể được thay bằng chính nút con đó, làm mọi đường đi ngắn đi một mức.

```python
from math import ceil

def levels(rows, leaf_capacity=200, fanout=10):
    counts = [ceil(rows / leaf_capacity)]
    while counts[-1] > 1:
        counts.append(ceil(counts[-1] / fanout))
    return counts

for n in (200, 201, 10000, 20000, 20001):
    print(n, levels(n))
print("range pages", len(levels(10000)) + 4 - 1)

# 200 [1]
# 201 [2, 1]
# 10000 [50, 5, 1]
# 20000 [100, 10, 1]
# 20001 [101, 11, 2, 1]
# range pages 6
```

> [!question]- Vì sao đọc bốn lá với đường xuống ba trang tốn sáu lần đọc chỉ mục?
> Ba trang đầu đã có lá đầu tiên. Chỉ cần thêm ba lá nữa.

*Đọc trong giáo trình — F §17.3–17.4 · C §14.2*

> [!success] Kết luận
> Thư mục dựa vào thứ tự khóa để thu hẹp tìm kiếm còn một trang dữ liệu. Muốn tra theo thứ tự khác cần đường truy cập khác.

## Thực hành với University

**Chỉ mục ghép sắp xếp sinh viên theo thứ tự nào?**

*Dựa theo University Management Schema, pp. 3–4 · Indexing pp. 2–3. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Student_IndexDemo(department_id TEXT,class TEXT);
INSERT INTO Student_IndexDemo VALUES ('MA','C1'),('CS','C2'),('CS','C1');
CREATE INDEX ix_dept_class ON Student_IndexDemo(department_id,class);
SELECT department_id,class FROM Student_IndexDemo ORDER BY department_id,class;
```

| department_id | class |
| --- | --- |
| CS | C1 |
| CS | C2 |
| MA | C1 |

Hai mục CS nằm cạnh nhau. Hai mục C1 lại cách nhau. ORDER BY đảm bảo thứ tự hiển thị ngay cả khi hệ quản trị chọn quét rồi sắp xếp.

## Những chỗ dễ nhầm

Chiều cao cây chỉ tính đường đi trong chỉ mục. Lấy bản ghi phân tán có thể cần nhiều lần đọc thêm.

> [!question]- Có thể dùng bảng băm để tìm một khoảng khóa theo cùng cách không?
> Hàm băm ánh xạ khóa vào một vùng chứa. Hai khóa liền nhau có thể rơi vào hai vùng khác hẳn nhau. Tìm được vùng của 120 chưa cho biết phải đọc tiếp đến đâu để lấy đủ 120 đến 139. Cây B+ duy trì thứ tự ở tầng lá và liên kết các lá kề nhau.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Nếu mỗi hồ sơ từ 100 tăng lên 101 byte thì sao? | Mỗi trang chỉ còn chứa 9 hồ sơ. Cần 1.112 trang vì 1.111 trang chỉ chứa 9.999 hồ sơ. |
| Khi nào tách vùng phải tăng kích thước thư mục? | Khi độ sâu cục bộ bằng độ sâu toàn cục và cần thêm một bit băm. |
| Vì sao đọc bốn lá với đường xuống ba trang tốn sáu lần đọc chỉ mục? | Ba trang đầu đã có lá đầu tiên. Chỉ cần thêm ba lá nữa. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Page | Đơn vị trao đổi giữa bộ nhớ đệm và thiết bị lưu trữ |
| Hash bucket | Nơi chứa các khóa có cùng địa chỉ băm |
| Fanout | Số nút con của một nút trong |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Page*.
2. Giải thích thuật ngữ *Hash bucket*.
3. Giải thích thuật ngữ *Fanout*.
4. Nếu mỗi hồ sơ từ 100 tăng lên 101 byte thì sao?
5. Khi nào tách vùng phải tăng kích thước thư mục?
6. Vì sao đọc bốn lá với đường xuống ba trang tốn sáu lần đọc chỉ mục?
7. Có thể dùng bảng băm để tìm một khoảng khóa theo cùng cách không?
8. Sau tách lá, 10 nằm ở đâu?
9. Chỉ mục ghép sắp xếp sinh viên theo thứ tự nào?
10. Vì sao thư mục thưa theo khóa đầu trang không phù hợp với heap chưa sắp?

> [!question]- Gợi ý giải
> 1. Đơn vị trao đổi giữa bộ nhớ đệm và thiết bị lưu trữ
> 2. Nơi chứa các khóa có cùng địa chỉ băm
> 3. Số nút con của một nút trong
> 4. Mỗi trang chỉ còn chứa 9 hồ sơ. Cần 1.112 trang vì 1.111 trang chỉ chứa 9.999 hồ sơ.
> 5. Khi độ sâu cục bộ bằng độ sâu toàn cục và cần thêm một bit băm.
> 6. Ba trang đầu đã có lá đầu tiên. Chỉ cần thêm ba lá nữa.
> 7. Hàm băm ánh xạ khóa vào một vùng chứa. Hai khóa liền nhau có thể rơi vào hai vùng khác hẳn nhau. Tìm được vùng của 120 chưa cho biết phải đọc tiếp đến đâu để lấy đủ 120 đến 139. Cây B+ duy trì thứ tự ở tầng lá và liên kết các lá kề nhau.
> 8. Vẫn ở lá phải và được chép lên làm mốc phân cách.
> 9. Thứ tự xét khoa trước, tới lớp sau. Hai mục CS nằm cạnh nhau. Hai mục C1 lại cách nhau. ORDER BY đảm bảo thứ tự hiển thị ngay cả khi hệ quản trị chọn quét rồi sắp xếp.
> 10. Khóa đầu không giới hạn các khóa còn lại trên trang ấy hay các trang tiếp theo.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Indexing pp. 2–3.
- Le Thi Nhan, Indexing (S2 credits Stanford CS145) — local lecture, S3–8, S9–13, S14–22.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §16.3–16.8, 17.1–17.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §13.5, 14.1–14.3.
- [SQLite — queryplanner](https://www.sqlite.org/queryplanner.html)

[[vi/Library/database-systems/recovery|Bài trước · Bài 15 — Ghi log và phục hồi sau sự cố]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/query-optimization|Bài tiếp · Bài 17 — Tối ưu truy vấn và chi phí phép nối]]
