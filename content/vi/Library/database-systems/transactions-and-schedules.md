---
title: "Bài 13 — Giao dịch và tính khả tuần tự"
note_id: database-systems-transactions-and-schedules
lang: vi
type: article
description: "Vì sao hai giao dịch đúng lại có thể làm hai số dư lệch nhau?"
subject: database-systems
order: 13
tags: ["database-systems", "lecture", "transactions-and-schedules"]
sources:
  - "Concurrency Control — local lecture, S3–24, S26–47, S48–64."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §20.1–20.6."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §18.1–18.2, 19.1."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–5."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "89dfc551343a"
---

## Vì sao hai giao dịch đúng lại có thể làm hai số dư lệch nhau?

Giả sử hệ thống phải duy trì điều kiện A = B. Ban đầu cả hai bằng 25. T1 cộng 100 vào mỗi giá trị, T2 nhân đôi mỗi giá trị. Mỗi giao dịch đọc, tính rồi ghi A trước khi làm tương tự với B. **Lịch thực thi** cho biết thứ tự các thao tác của hai giao dịch, với điều kiện phải giữ nguyên thứ tự bên trong từng giao dịch.

**Kiến thức nền** — [[vi/Library/database-systems/data-independence|Bài 1 — Hệ cơ sở dữ liệu và độc lập dữ liệu]] · [[vi/Library/database-systems/schema-and-updates|Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL]]

> [!info]- Nguồn và cách đọc
> Concurrency Control. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — C §18.1–18.2 · F §20.4–20.5*

**Trình tự học**

1. Đơn vị nào phải thực hiện trọn vẹn? (S3–24)
2. Khi nào việc xen kẽ làm đổi kết quả? (S26–47)
3. Đồ thị thứ tự trước sau chứng minh được gì? (S48–64)

## 1. Đơn vị nào phải thực hiện trọn vẹn?

Giao dịch gộp các thao tác vào một quyết định chung. Khi đang hoạt động nó có thể đọc và sửa dữ liệu. Sau câu lệnh cuối, giao dịch vẫn có thể gặp sự cố trước khi quyết định commit được lưu bền vững. Commit xác nhận kết quả. Nếu hủy, hệ thống phải loại bỏ ảnh hưởng trước khi chạy lại. Ranh giới giao dịch phải bao trùm toàn bộ quy tắc cần bảo vệ.

Để phân biệt bốn tính chất ACID, xét riêng việc chuyển một đơn vị từ A sang B. Yêu cầu hai số dư không âm và tổng không đổi. Trừ ở A và cộng ở B là hai lần ghi trong cùng một giao dịch.

| Câu hỏi | Tính chất | Sự cố cần ngăn |
| --- | --- | --- |
| Nếu không tăng được B? | Atomicity | Chỉ A thay đổi |
| Chuyển như vậy có hợp lệ? | Consistency | A âm |
| Bên khác thấy gì? | Isolation | Báo cáo trộn hai thời điểm |
| Mất điện sau xác nhận? | Durability | Mất lần chuyển đã nhận |

Các tính chất này có liên hệ với nhau. Một giao dịch cô lập hoàn toàn nhưng bớt một ở A rồi cộng hai ở B vẫn vi phạm bảo toàn. Tính khả tuần tự cho phép lập luận từng phần. Nếu trạng thái đầu hợp lệ và mỗi giao dịch khi chạy riêng luôn chuyển trạng thái hợp lệ thành trạng thái hợp lệ, mọi chuỗi tuần tự của chúng đều giữ quy tắc. Thực thi tương đương chuỗi ấy thừa hưởng bảo đảm cho các quan sát đã mô hình hóa.

> [!question]- Tính nguyên tử có tự ngăn việc cộng hai lần không?
> Không. Các thao tác sai vẫn có thể cùng được commit. Bản thân logic giao dịch phải bảo toàn tổng.

*Đọc trong giáo trình — F §20.1–20.3 · C §18.1*

## 2. Khi nào việc xen kẽ làm đổi kết quả?

Quay lại ví dụ hai số dư bằng nhau. Ký hiệu $r_i(X)$ là giao dịch i đọc X và $w_i(X)$ là thao tác ghi. Lịch phải giữ thứ tự bên trong mỗi giao dịch.

Một lần đọc sao chép giá trị hiện tại vào biến cục bộ. Lần ghi sau lưu giá trị giao dịch đã tính. Giữa hai thời điểm đó, biến cục bộ không tự cập nhật theo thay đổi của người khác. Muốn lập luận cho mọi giá trị chương trình có thể gặp, hãy giữ thứ tự của cặp thao tác mà đổi chỗ có thể làm đổi quan sát hoặc bên ghi cuối.

| Thứ tự trên X | Điều có thể đổi khi hoán vị |
| --- | --- |
| $r_1,r_2$ | Không bên nào sửa X |
| $r_1,w_2$ | T1 có thể đọc giá trị mới |
| $w_1,r_2$ | T2 có thể đọc giá trị cũ |
| $w_1,w_2$ | Giá trị cuối có thể do T1 ghi |

Chạy hết T1 rồi mới chạy T2 thì cả hai cùng bằng 250. Đảo thứ tự, cả hai cùng bằng 150. Cả hai đáp án đều hợp lệ. Tính khả tuần tự đặt câu hỏi liệu lịch xen kẽ có tương đương với một lịch tuần tự nào đó hay không. Trong bảng sau, mỗi bước gộp đủ thao tác đọc, tính và ghi trên một mục dữ liệu.

| Step | Action | A | B |
| --- | --- | --- | --- |
| 1 | T1(A) | 125 | 25 |
| 2 | T2(A) | 250 | 25 |
| 3 | T2(B) | 250 | 50 |
| 4 | T1(B) | 250 | 150 |

Kết quả (250,150) loại cả hai thứ tự tuần tự. Ta cũng có thể phân tích mà không cần tính số dư. Hai thao tác của hai giao dịch khác nhau xung đột nếu cùng truy cập một mục và có ít nhất một thao tác ghi. Trên A ta buộc phải xếp T1 → T2. Trên B lại phải xếp T2 → T1. Chu trình khiến ta không thể bảo toàn cả hai thứ tự. Đây là phép kiểm tra khả tuần tự theo xung đột. Chỉ thấy số dư cuối bằng nhau chưa đủ để kết luận lịch đạt tính chất này.

> [!question]- A và B tạm thời khác nhau có luôn sai không?
> Không. Ngay T1 chạy riêng cũng sửa A trước. Cần xét giao dịch khác thấy gì và sau khi hoàn tất còn lại gì.

*Đọc trong giáo trình — F §20.4–20.5 · C §18.1–18.2*

## 3. Đồ thị thứ tự trước sau chứng minh được gì?

Tạo một đỉnh cho mỗi giao dịch. Với từng cặp thao tác xung đột, vẽ cạnh từ giao dịch thực hiện trước sang giao dịch thực hiện sau. Lịch khả tuần tự theo xung đột khi và chỉ khi đồ thị không có chu trình.

Điều kiện cần xuất phát từ lịch tuần tự đặt nguyên từng giao dịch trên một trật tự tuyến tính. Mọi cạnh của lịch tương đương xung đột phải hướng về trước theo thứ tự đó. Chu trình có hướng không thể thỏa. Để thấy điều kiện đủ, chọn một giao dịch không có cạnh vào trong đồ thị không chu trình. Đưa các thao tác của nó sang trái và giữ thứ tự nội bộ. Mỗi thao tác của giao dịch khác mà ta đi qua đều không xung đột, vì nếu xung đột đã có cạnh vào. Bỏ tiền tố vừa xếp xong rồi lặp lại. Lịch tuần tự thu được giữ mọi xung đột.

Tương đương khung nhìn xét từng lần đọc có cùng nguồn, kể cả giá trị ban đầu, và ai ghi cuối trên mỗi mục. Xét $w_1(X),w_2(X),w_1(X)$ khi không có lần đọc nào. Đồ thị có chu trình nhưng đặt T2 trước T1 vẫn giữ người ghi cuối. Những lần ghi không đọc trước này giải thích vì sao phép thử đồ thị có thể chặt hơn.

Giả sử T2 đọc X từ lần ghi của T1 và không có lần ghi xen giữa. Ba lịch sau có cùng một chiều xung đột. Dùng c để chỉ commit. Di chuyển các lần commit làm đổi khả năng phục hồi dù cạnh vẫn thế.

| Lịch | Phân loại | Lý do |
| --- | --- | --- |
| $w_1(X),r_2(X),c_2,c_1$ | Không khả phục hồi | Bên đọc commit trước |
| $w_1(X),r_2(X),c_1,c_2$ | Khả phục hồi | Vẫn đọc bẩn |
| $w_1(X),c_1,r_2(X),c_2$ | Strict trong lịch này | Ghi đã commit trước lần truy cập |

Lịch khả phục hồi buộc bên đọc đợi bên đã cung cấp giá trị commit rồi mới được commit. Lịch tránh hủy dây chuyền trì hoãn ngay cả lần đọc. Trong chương trình sau mỗi ký hiệu gồm thao tác, mã giao dịch một chữ số và mục dữ liệu. Lịch đầu cho hai cạnh ngược nhau. Lịch sau chỉ có T1 → T2.

```python
from graphlib import TopologicalSorter, CycleError

def analyze(schedule):
    ops = schedule.split()
    edges = set()
    graph = TopologicalSorter()
    for i, (op, t, x) in enumerate(ops):
        graph.add(t)
        for later, u, y in ops[i+1:]:
            if t != u and x == y and "w" in (op, later):
                edges.add((t, u))
                graph.add(u, t)
    print(sorted(edges))
    try:
        print(list(graph.static_order()))
    except CycleError:
        print("cycle")

analyze("r1X r2X w1X w2X")
analyze("r1X w1X r2X w1Y w2X")

# [('1', '2'), ('2', '1')]
# cycle
# [('1', '2')]
# ['1', '2']
```

> [!question]- Đồ thị không chu trình có đảm bảo khả phục hồi không?
> Không. Dòng đầu bảng commit chỉ có T1 → T2 nhưng T2 commit quá sớm.

*Đọc trong giáo trình — F §20.4–20.6 · C §18.2, §19.1*

> [!success] Kết luận
> Kết quả (250,150) có hai chiều xung đột đối nhau trên A và B. Không thứ tự tuần tự nào tạo được kết quả đó.

## Thực hành với University

**Một người đọc có thể thấy lần chuyển khoa chưa bao giờ được commit không?**

*Dựa theo University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–5.*

| Step | Session A | Session B |
| --- | --- | --- |
| 1 | ST005.department_id = NULL | — |
| 2 | BEGIN, set CS | — |
| 3 | — | READ UNCOMMITTED → CS (possible) |
| 4 | ROLLBACK | — |

Nếu B đọc được CS thì đây là đọc bẩn. Chạy tuần tự với lần chuyển khoa đã bị hoàn tác không thể cho B thấy CS. Đây là một lịch có thể xảy ra trên SQL Server.

## Những chỗ dễ nhầm

Thứ tự xung đột và thứ tự commit trả lời hai câu hỏi khác nhau. Đồ thị không chu trình vẫn có thể đọc bẩn.

> [!question]- Nếu hai giao dịch cập nhật A và B theo cùng thứ tự thì có cần chạy hết giao dịch này mới đến giao dịch kia không?
> Không. Xét T1(A), T2(A), T1(B), T2(B) theo cách gộp bước ở trên. T2(A) và T1(B) đụng tới hai mục khác nhau. Đổi chỗ hai bước này ta được lịch tuần tự T1 rồi T2. Cả hai số dư cuối đều bằng 250.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Tính nguyên tử có tự ngăn việc cộng hai lần không? | Không. Các thao tác sai vẫn có thể cùng được commit. Bản thân logic giao dịch phải bảo toàn tổng. |
| A và B tạm thời khác nhau có luôn sai không? | Không. Ngay T1 chạy riêng cũng sửa A trước. Cần xét giao dịch khác thấy gì và sau khi hoàn tất còn lại gì. |
| Đồ thị không chu trình có đảm bảo khả phục hồi không? | Không. Dòng đầu bảng commit chỉ có T1 → T2 nhưng T2 commit quá sớm. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Transaction | Đơn vị công việc cùng commit hoặc hoàn tác |
| Conflict | Truy cập cùng mục từ hai giao dịch với ít nhất một lần ghi |
| Precedence graph | Thứ tự bắt buộc do xung đột giữa các giao dịch |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Transaction*.
2. Giải thích thuật ngữ *Conflict*.
3. Giải thích thuật ngữ *Precedence graph*.
4. Tính nguyên tử có tự ngăn việc cộng hai lần không?
5. A và B tạm thời khác nhau có luôn sai không?
6. Đồ thị không chu trình có đảm bảo khả phục hồi không?
7. Nếu hai giao dịch cập nhật A và B theo cùng thứ tự thì có cần chạy hết giao dịch này mới đến giao dịch kia không?
8. Thứ tự nào cho 150?
9. Một người đọc có thể thấy lần chuyển khoa chưa bao giờ được commit không?
10. Hai giao dịch ghi không đọc trước có thể tương đương khung nhìn với lịch tuần tự dù có chu trình không?

> [!question]- Gợi ý giải
> 1. Đơn vị công việc cùng commit hoặc hoàn tác
> 2. Truy cập cùng mục từ hai giao dịch với ít nhất một lần ghi
> 3. Thứ tự bắt buộc do xung đột giữa các giao dịch
> 4. Không. Các thao tác sai vẫn có thể cùng được commit. Bản thân logic giao dịch phải bảo toàn tổng.
> 5. Không. Ngay T1 chạy riêng cũng sửa A trước. Cần xét giao dịch khác thấy gì và sau khi hoàn tất còn lại gì.
> 6. Không. Dòng đầu bảng commit chỉ có T1 → T2 nhưng T2 commit quá sớm.
> 7. Không. Xét T1(A), T2(A), T1(B), T2(B) theo cách gộp bước ở trên. T2(A) và T1(B) đụng tới hai mục khác nhau. Đổi chỗ hai bước này ta được lịch tuần tự T1 rồi T2. Cả hai số dư cuối đều bằng 250.
> 8. T2 nhân đôi 25 thành 50 rồi T1 cộng 100.
> 9. Có thể, ở mức READ UNCOMMITTED. Nếu B đọc được CS thì đây là đọc bẩn. Chạy tuần tự với lần chuyển khoa đã bị hoàn tác không thể cho B thấy CS. Đây là một lịch có thể xảy ra trên SQL Server.
> 10. Có. Với w1, w2, w1 trên X, T1 ghi cuối và không có lần đọc nào ràng buộc thứ tự.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–5.
- Concurrency Control — local lecture, S3–24, S26–47, S48–64.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §20.1–20.6.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §18.1–18.2, 19.1.
- [PostgreSQL — Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

[[vi/Library/database-systems/normalization|Bài trước · Bài 12 — Phân rã không mất thông tin và các dạng chuẩn]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/locking-and-deadlocks|Bài tiếp · Bài 14 — Kiểm soát đồng thời bằng khóa và deadlock]]
