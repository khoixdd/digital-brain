---
title: "Bài 9 — Biểu thức an toàn, khung nhìn và đệ quy"
note_id: database-systems-views-and-recursion
lang: vi
type: article
description: "Làm sao tìm toàn bộ cấp dưới của một người?"
subject: database-systems
order: 9
tags: ["database-systems", "lecture", "views-and-recursion"]
sources:
  - "Le Thi Nhan, Query Languages VI — local lecture, S4–28, S30–50, S51–57."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §7.1, 7.3, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §5.3–5.4, 8.1–8.5."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Complex SQL Queries pp. 3–4."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "8680588bef0f"
---

## Làm sao tìm toàn bộ cấp dưới của một người?

Super_ssn trong EMPLOYEE chỉ cho biết cấp trên trực tiếp. Giả sử E2 và E3 báo cáo cho E1, còn E4 báo cáo cho E2. Ta có thể định nghĩa view Direct(manager,worker) gồm các cặp (E1,E2), (E1,E3), (E2,E4). View thông thường cho ta dùng lại định nghĩa truy vấn. Nó chưa suy ra cặp (E1,E4).

**Kiến thức nền** — [[vi/Library/database-systems/sets-and-subqueries|Bài 7 — Phép toán tập hợp và truy vấn con]] · [[vi/Library/database-systems/division-and-aggregation|Bài 8 — Phép chia, gom nhóm và nối ngoài]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Languages VI. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §7.1, §7.3 · C §8.1–8.5*

**Trình tự học**

1. Biểu thức logic nào mô tả được một truy vấn cơ sở dữ liệu? (S4–28)
2. View lưu lại điều gì? (S30–50)
3. Đệ quy đạt điểm bất động như thế nào? (S51–57)

## 1. Biểu thức logic nào mô tả được một truy vấn cơ sở dữ liệu?

Biến trong phép tính quan hệ có một miền giá trị có thể nhận. Cơ sở dữ liệu chỉ chứa một phần trong đó. **Active domain** gồm các giá trị xuất hiện trong đầu vào, ở đây tính thêm hằng được nhắc trong truy vấn. Thử tính công thức hai lần trên cùng các bảng, lần đầu chỉ cho phép các chuỗi một chữ từ A đến Z, lần sau cho phép mọi chuỗi hữu hạn. Nếu chỉ mở rộng thế giới bên ngoài đã làm đổi kết quả thì công thức phụ thuộc thông tin ngoài cơ sở dữ liệu.

Gọi $E(x)$ là điều kiện x là mã nhân viên, $M(x)$ là điều kiện x có tên trong danh sách quản lý. Biểu thức $\{x\mid\neg M(x)\}$ nhận mọi chuỗi không chỉ một quản lý, kể cả mã tự bịa. Ta cần $\{x\mid E(x)\land\neg M(x)\}$. Mỗi giá trị trả về bây giờ phải có hồ sơ nhân viên làm chứng.

Biến lượng hóa toàn thể cũng cần được giới hạn. Muốn kiểm tra mọi nhân viên đều có phân công, hãy tìm nhân viên không có phân công. Giá trị nằm ngoài EMPLOYEE không thể làm phản ví dụ. Đây cũng là cách suy luận khi thực hiện phép chia.

> [!question]- Đầu vào hữu hạn có đảm bảo mọi công thức cho kết quả hữu hạn không?
> Không. Phần bù không giới hạn của M có thể vô hạn.

*Đọc trong giáo trình — F §8.6–8.7 · C §5.3–5.4*

## 2. View lưu lại điều gì?

View ảo lưu định nghĩa truy vấn. Để tính tổng giờ từng dự án, ta gom WORKS_ON theo Pno và đặt tên kết quả là ProjectLoad. Khi một phân công đổi từ 8 lên 11 giờ và thay đổi đã nhìn thấy được, tính lại theo định nghĩa mới cho tổng tăng 3. Người xem không cần biết phân công nào vừa đổi.

View vật hóa lưu cả kết quả. Với hai phân công 12 và 8 giờ, giữ (tổng, số lượng) = (20,2). Đổi 8 thành 11 được (23,2), trung bình 11,5. Nếu 11 trở thành chưa biết thì trừ 11 và giảm số lượng một đơn vị, còn (12,1). Chỉ lưu trung bình thì không biết phải bớt trọng số nào. Nếu trì hoãn làm mới, báo cáo có thể phản ánh trạng thái cũ.

Chiều cập nhật ngược lại không xác định duy nhất. Tổng 24 có thể do (13,11) hoặc (12,12). Định nghĩa truy vấn không cho biết chọn cách nào. Một phép chiếu đơn giản giữ khóa nhân viên thì có thể xác định một dòng gốc để cập nhật, tùy quy tắc của hệ quản trị.

> [!question]- Nếu số giờ cuối cùng đã biết chuyển thành NULL thì sao?
> Số lượng về 0. Trung bình không còn xác định.

*Đọc trong giáo trình — F §7.3 · C §8.1–8.5*

## 3. Đệ quy đạt điểm bất động như thế nào?

Bước cơ sở lấy cấp dưới trực tiếp của E1, được {E2,E3}. Đem các mã vừa tìm được nối với cột manager của Direct. Chỉ E2 có cấp dưới nên vòng sau thu thêm {E4}. Từ E4 không tìm thấy ai nữa. Tập tích lũy {E2,E3,E4} đã đạt điểm bất động, nghĩa là mở rộng thêm cũng không đổi kết quả.

| Round | New IDs | Accumulated |
| --- | --- | --- |
| 0 | E2, E3 | E2, E3 |
| 1 | E4 | E2, E3, E4 |
| 2 | ∅ | E2, E3, E4 |

Gọi $N(S)$ là tập cấp dưới trực tiếp của những người trong S. Từ tập cấp dưới trực tiếp của E1, đặt $R_{i+1}=R_i\cup N(R_i)$. Mỗi người được thêm đều có đường đi từ E1. Ngược lại, quy nạp theo độ dài đường đi cho thấy ai có thể đến được cũng sẽ được thêm. Như vậy ta vừa chứng minh không lấy thừa vừa chứng minh không bỏ sót.

Với hữu hạn mã và mỗi mã mới chỉ được mở rộng một lần, quá trình chắc chắn dừng. Nếu dòng đệ quy chứa cả độ sâu, cùng một người ở độ sâu 2 và 4 tạo hai dòng khác nhau. Khi có chu trình, loại dòng trùng vẫn có thể không đủ để dừng. Cần xác định chính xác thế nào là đã thăm một người.

> [!question]- Đặt DISTINCT sau đệ quy có chặn chu trình không?
> Không. Nó xử lý kết quả đã tính xong. Phải kiểm soát việc thăm lại ngay bên trong đệ quy.

*Đọc trong giáo trình — F §7.1 · C §5.3–5.4*

> [!success] Kết luận
> Ta tìm thấy E4 sau hai lần theo liên kết cấp dưới trực tiếp. Kết quả ổn định khi không còn mã mới.

## Thực hành với University

**CS10 đòi hỏi những môn tiên quyết trực tiếp và gián tiếp nào?**

*Dựa theo University Management Schema, pp. 3–4 · Complex SQL Queries pp. 3–4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Prerequisite(course_id TEXT,prerequisite_id TEXT);
INSERT INTO Prerequisite VALUES ('CS10','CS05'),('CS05','CS01');
WITH RECURSIVE Required(id) AS (
  SELECT prerequisite_id FROM Prerequisite WHERE course_id='CS10'
  UNION
  SELECT p.prerequisite_id FROM Prerequisite p JOIN Required r ON p.course_id=r.id
)
SELECT id FROM Required ORDER BY id;
```

| id |
| --- |
| CS01 |
| CS05 |

Ta tìm được CS05 trước rồi mới đến CS01. ORDER BY đổi thứ tự hiển thị. Bản SQLite này loại mã trùng khi mở rộng tập kết quả.

## Những chỗ dễ nhầm

Dòng đệ quy mang độ sâu có thể liên tục tạo giá trị mới dù mã nhân viên đã lặp.

> [!question]- Có thể thay đệ quy bằng một số phép tự nối cố định không?
> Chỉ khi biết trước giới hạn độ sâu. Hai bản Direct nối nhau mô tả được đường đi dài hai cạnh. Thêm một cấp quản lý thì đường đi dài hơn cần thêm một bản. Đệ quy cho phép chính dữ liệu quyết định còn phải mở rộng hay không.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Đầu vào hữu hạn có đảm bảo mọi công thức cho kết quả hữu hạn không? | Không. Phần bù không giới hạn của M có thể vô hạn. |
| Nếu số giờ cuối cùng đã biết chuyển thành NULL thì sao? | Số lượng về 0. Trung bình không còn xác định. |
| Đặt DISTINCT sau đệ quy có chặn chu trình không? | Không. Nó xử lý kết quả đã tính xong. Phải kiểm soát việc thăm lại ngay bên trong đệ quy. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Range restriction | Giới hạn biến trong nguồn xác định |
| View | Truy vấn có tên trên các quan hệ gốc |
| Recursive CTE | Truy vấn có tên tham chiếu lại kết quả của mình |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Range restriction*.
2. Giải thích thuật ngữ *View*.
3. Giải thích thuật ngữ *Recursive CTE*.
4. Đầu vào hữu hạn có đảm bảo mọi công thức cho kết quả hữu hạn không?
5. Nếu số giờ cuối cùng đã biết chuyển thành NULL thì sao?
6. Đặt DISTINCT sau đệ quy có chặn chu trình không?
7. Có thể thay đệ quy bằng một số phép tự nối cố định không?
8. Vì sao gán tổng bằng 24 lại mơ hồ?
9. CS10 đòi hỏi những môn tiên quyết trực tiếp và gián tiếp nào?
10. Làm sao tránh mã không tồn tại trong truy vấn phần bù?

> [!question]- Gợi ý giải
> 1. Giới hạn biến trong nguồn xác định
> 2. Truy vấn có tên trên các quan hệ gốc
> 3. Truy vấn có tên tham chiếu lại kết quả của mình
> 4. Không. Phần bù không giới hạn của M có thể vô hạn.
> 5. Số lượng về 0. Trung bình không còn xác định.
> 6. Không. Nó xử lý kết quả đã tính xong. Phải kiểm soát việc thăm lại ngay bên trong đệ quy.
> 7. Chỉ khi biết trước giới hạn độ sâu. Hai bản Direct nối nhau mô tả được đường đi dài hai cạnh. Thêm một cấp quản lý thì đường đi dài hơn cần thêm một bản. Đệ quy cho phép chính dữ liệu quyết định còn phải mở rộng hay không.
> 8. Có nhiều cách sửa các phân công gốc cho cùng tổng ấy.
> 9. Tập kết quả là {CS05, CS01}. Ta tìm được CS05 trước rồi mới đến CS01. ORDER BY đổi thứ tự hiển thị. Bản SQLite này loại mã trùng khi mở rộng tập kết quả.
> 10. Buộc mã thuộc EMPLOYEE rồi mới loại các mã quản lý.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Complex SQL Queries pp. 3–4.
- Le Thi Nhan, Query Languages VI — local lecture, S4–28, S30–50, S51–57.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §7.1, 7.3, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §5.3–5.4, 8.1–8.5.
- [SQLite — lang_with](https://www.sqlite.org/lang_with.html)

[[vi/Library/database-systems/division-and-aggregation|Bài trước · Bài 8 — Phép chia, gom nhóm và nối ngoài]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/integrity-constraints|Bài tiếp · Bài 10 — Ràng buộc toàn vẹn và trigger]]
