---
title: "Bài 14 — Kiểm soát đồng thời bằng khóa và deadlock"
note_id: database-systems-locking-and-deadlocks
lang: vi
type: article
description: "Vì sao đã khóa hai pha vẫn có thể bế tắc?"
subject: database-systems
order: 14
tags: ["database-systems", "lecture", "locking-and-deadlocks"]
sources:
  - "Le Thi Nhan, Locking — local lecture, S3–45, S50–76, S77–89, S91–106."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §21.1, 21.5."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §18.3–18.7, 19.1–19.2."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 6–7."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "395ad31fef11"
---

## Vì sao đã khóa hai pha vẫn có thể bế tắc?

Khóa chia sẻ S cho phép nhiều giao dịch cùng đọc. Khóa độc quyền X ngăn các giao dịch khác lấy S hoặc X trên cùng mục dữ liệu. Theo giao thức khóa hai pha (2PL), giao dịch có thể xin thêm khóa cho đến khi nhả khóa đầu tiên. Từ đó nó chỉ được nhả khóa. Chính giới hạn này cho ta cách xác định thứ tự tuần tự.

**Kiến thức nền** — [[vi/Library/database-systems/transactions-and-schedules|Bài 13 — Giao dịch và tính khả tuần tự]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Locking. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — C §18.3, §19.2 · F §21.1*

**Trình tự học**

1. Vì sao khóa hai pha suy ra được thứ tự tuần tự? (S3–45)
2. Vì sao nhiều giao dịch có thể cùng ghi một bảng? (S50–76)
3. Giữ khóa ghi tới commit bảo vệ điều gì? (S77–89)
4. Phát hiện hoặc phòng ngừa deadlock thế nào? (S91–106)

## 1. Vì sao khóa hai pha suy ra được thứ tự tuần tự?

Bộ quản lý khóa ghi chế độ mỗi bên đang giữ và xếp hàng yêu cầu không tương thích. Đọc cần quyền chia sẻ hoặc mạnh hơn. Ghi cần quyền độc quyền. Theo khóa hai pha (2PL), giao dịch lấy các quyền cần thiết trong pha tăng trưởng. Lần nhả hoặc hạ cấp đầu tiên mở đầu pha thu hẹp. Từ đó không được lấy thêm hay nâng cấp khóa. **Lock point** là thời điểm lấy hoặc nâng khóa thành công lần cuối.

Gọi thời điểm lấy được khóa cuối cùng là điểm khóa. Nếu T1 nhả khóa xung đột để T2 lấy, điểm khóa của T1 nằm trước lần nhả ấy. Điểm khóa của T2 nằm tại hoặc sau lần lấy. Mọi cạnh xung đột đều hướng từ điểm khóa sớm tới điểm khóa muộn. Vì vậy đồ thị thứ tự trước sau của lịch 2PL hợp lệ đã hoàn tất không thể có chu trình.

Chứng minh đòi hỏi mọi xung đột liên quan đều được khóa bảo vệ. Nếu chỉ khóa các dòng sinh viên khoa CS hiện có, giao dịch khác có thể thêm một sinh viên CS. Lặp lại truy vấn có thể thấy dòng mới, gọi là phantom. Cần bảo vệ cả điều kiện lọc hoặc khoảng khóa tương ứng để bao quát những dòng có thể xuất hiện.

> [!question]- T1 nhả A rồi mới xin khóa mới trên B được không?
> Không. Nhả A đã mở đầu pha thu hẹp.

*Đọc trong giáo trình — F §21.1 · C §18.3–18.5*

## 2. Vì sao nhiều giao dịch có thể cùng ghi một bảng?

Khóa cả bảng dễ quản lý nhưng có thể chặn các thay đổi không liên quan. Khóa từng dòng cho phép sửa các dòng riêng biệt nhưng tốn thêm chi phí theo dõi. Trong phân cấp, IS báo ý định đọc ở dưới, IX báo ý định ghi ở dưới, SIX kết hợp S tại đây với ý định ghi bên dưới. Cần xin các khóa ý định từ gốc xuống trước khi khóa dòng.

Khóa ý định tóm tắt dự định lấy khóa bên dưới một nút. Nhờ đó yêu cầu trên cả bảng phát hiện xung đột tiềm ẩn mà không cần duyệt từng dòng. Đọc hàng là chế độ đang giữ, cột là yêu cầu của giao dịch khác **trên cùng nút**. Dấu cộng biểu thị tương thích. Dấu trừ nghĩa là chưa thể cấp khi bên kia còn giữ chế độ đó.

| Giữ / xin | IS | IX | S | SIX | X |
| --- | --- | --- | --- | --- | --- |
| IS | + | + | + | + | − |
| IX | + | + | − | − | − |
| S | + | − | + | − | − |
| SIX | + | − | − | − | − |
| X | − | − | − | − | − |

Có thể suy ra hàng SIX. Thành phần S đọc cả cây con nên xung đột với IX của bên định ghi. Thành phần IX lại xung đột với S của bên muốn đọc toàn cây con. Người chỉ định lấy S ở một nút dưới có thể lấy IS tại đây. Khóa tại dòng cụ thể sẽ quyết định lượt đọc đó có tiếp tục được không. Nếu nhiều giao dịch cùng giữ khóa, yêu cầu mới phải tương thích với mọi bên giữ khác và còn phụ thuộc chính sách hàng đợi.

> [!question]- Vì sao hai khóa IX có thể cùng tồn tại?
> Hai bên có thể sửa hai dòng khác nhau. Nếu cùng xin X trên một dòng thì vẫn xung đột.

*Đọc trong giáo trình — F §21.5 · C §18.6–18.7*

## 3. Giữ khóa ghi tới commit bảo vệ điều gì?

2PL cơ bản cho phép nhả sớm trong pha thu hẹp. Strict 2PL giữ khóa độc quyền tới khi commit hoặc hoàn tất hủy. Rigorous 2PL giữ cả khóa chia sẻ. Hãy xét thao tác nào của bên khác có thể đụng tới giá trị vẫn có thể bị hoàn tác.

Ban đầu X bằng 5. T1 ghi 8, T2 ghi thẳng 11 rồi commit, sau đó T1 hủy. Không ai đọc giá trị tạm 8. Quy tắc chỉ cấm đọc bẩn sẽ không chặn T2. Nếu undo đơn giản trả X về 5 thì mất giá trị đã commit. Strictness tránh mơ hồ này bằng cách chặn cả bên ghi khác trên X cho tới khi bên đầu kết thúc.

Lịch strict luôn tránh hủy dây chuyền vì không đọc được giá trị chưa commit. Lịch tránh hủy dây chuyền luôn khả phục hồi vì giao dịch đọc không thể commit trước bên đã commit giá trị mà nó đọc. Các chiều đảo không đúng. Bên đọc có thể thấy giá trị tạm rồi chỉ trì hoãn commit. Ghi đè không đọc trước có thể tránh đọc bẩn mà vẫn vi phạm strictness.

> [!question]- Ngăn đọc bẩn đã đủ để lịch nghiêm ngặt chưa?
> Chưa. Còn phải ngăn ghi đè lên giá trị chưa commit.

*Đọc trong giáo trình — F §20.4, §21.1 · C §19.1*

## 4. Phát hiện hoặc phòng ngừa deadlock thế nào?

| Step | T1 | T2 | Waits for |
| --- | --- | --- | --- |
| 1 | X(A) | — | — |
| 2 | — | X(B) | — |
| 3 | request X(B) | — | T1 → T2 |
| 4 | — | request X(A) | T2 → T1 |

Trong bảng, chưa giao dịch nào nhả khóa. Cả hai tuân thủ 2PL nhưng không bên nào đi tiếp được. Các mũi tên lần này thuộc **đồ thị chờ**, đi từ bên đang xin khóa tới bên đang giữ khóa. Hệ thống có thể hủy một giao dịch, hoàn tác thay đổi rồi giải phóng khóa để phá chu trình. Nếu cả hai phải xin A trước B thì vòng chờ cụ thể này không hình thành.

```mermaid
flowchart TD
  T1[T1] -->|B| T2[T2]
  T2 -->|A| T1
```

Nếu mọi giao dịch lấy khóa độc quyền trên các tài nguyên khác nhau theo thứ tự tăng, bên giữ A chờ B cho ta $A<B$. Lần theo vòng chờ sẽ cần một dãy tăng nghiêm ngặt quay lại A. Điều này không thể xảy ra. Chứng minh không bao gồm nâng cấp khóa. Hai bên đọc A vẫn có thể cùng xin nâng cấp xung đột trên chính tài nguyên đó.

Phòng ngừa theo timestamp sắp thứ tự giao dịch. Với wait-die, mọi cạnh được phép chờ đi từ bên yêu cầu lâu đời hơn đến bên giữ trẻ hơn. Với wound-wait, chiều được phép đảo lại. Cả hai không thể tạo chu trình khi tuổi giao dịch tạo thứ tự toàn phần nghiêm ngặt. Còn cơ chế phát hiện cho phép chờ trước rồi chọn giao dịch phải hủy dựa trên công việc đã làm, chi phí hoàn tác và số lần đã phải chạy lại.

Hai lịch sau chỉ dùng khóa độc quyền và chưa có thao tác nhả. Một bên bị chặn sẽ không xin thêm khóa. So vòng chờ với trường hợp cả hai cùng xin A trước. Trong trường hợp sau T1 đi tiếp được và cuối cùng có thể nhả cả hai tài nguyên.

```python
from graphlib import TopologicalSorter, CycleError

def trace(requests):
    owners, waiting = {}, {}
    for txn, item in requests:
        assert txn not in waiting
        holder = owners.setdefault(item, txn)
        if holder != txn:
            waiting[txn] = holder
    print(sorted(waiting.items()))
    try:
        list(TopologicalSorter({t: [u] for t, u in waiting.items()}).static_order())
        print("no cycle")
    except CycleError:
        print("deadlock")

trace(["1A", "2B", "1B", "2A"])
trace(["1A", "2A", "1B"])

# [('1', '2'), ('2', '1')]
# deadlock
# [('2', '1')]
# no cycle
```

> [!question]- Chờ lâu có chứng minh tồn tại chu trình không?
> Không. Bên giữ khóa có thể vẫn đang chạy. Hết thời gian chờ có thể làm hủy cả giao dịch không bế tắc.

*Đọc trong giáo trình — F §21.1 · C §19.2*

> [!success] Kết luận
> Điểm khóa giúp xác định thứ tự của giao dịch đã hoàn thành. Vòng chờ có thể ngăn giao dịch đạt tới điểm đó.

## Thực hành với University

**Vì sao đếm lần hai lại có thêm sinh viên?**

*Dựa theo University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 6–7.*

| Step | Session A | Session B |
| --- | --- | --- |
| 1 | REPEATABLE READ, count CS = 2 | — |
| 2 | — | INSERT ST021 into CS, COMMIT |
| 3 | count CS = 3, COMMIT | — |

Với cơ chế khóa của SQL Server, nếu lệnh thêm chạy được thì hai dòng cũ có thể giữ nguyên mà xuất hiện thêm dòng khớp. Đây là phantom vì điều kiện lọc bao trùm cả những dòng chưa tồn tại. SERIALIZABLE phải ngăn kết quả này trong A.

## Những chỗ dễ nhầm

2PL giới hạn thứ tự xin và nhả khóa. Nó chưa đảm bảo mọi yêu cầu cuối cùng đều được cấp.

> [!question]- Tại sao chỉ thấy lần chờ đầu tiên chưa thể kết luận bế tắc?
> Ở bước 3, nếu không cần xin gì thêm thì T2 vẫn có thể dùng xong B rồi nhả khóa. Bước 4 loại bỏ khả năng đó. Với mỗi tài nguyên chỉ có một bản và các khóa đều độc quyền, mọi thành viên trong chu trình đều phải chờ một thành viên khác nhả khóa.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| T1 nhả A rồi mới xin khóa mới trên B được không? | Không. Nhả A đã mở đầu pha thu hẹp. |
| Vì sao hai khóa IX có thể cùng tồn tại? | Hai bên có thể sửa hai dòng khác nhau. Nếu cùng xin X trên một dòng thì vẫn xung đột. |
| Ngăn đọc bẩn đã đủ để lịch nghiêm ngặt chưa? | Chưa. Còn phải ngăn ghi đè lên giá trị chưa commit. |
| Chờ lâu có chứng minh tồn tại chu trình không? | Không. Bên giữ khóa có thể vẫn đang chạy. Hết thời gian chờ có thể làm hủy cả giao dịch không bế tắc. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Two-phase locking | Xin khóa trước khi bắt đầu nhả khóa |
| Intention lock | Tín hiệu dự định truy cập cấp thấp hơn |
| Strict schedule | Không đọc hay ghi đè giá trị giao dịch khác chưa chốt |
| Wait-for graph | Quan hệ hiện thời từ bên chờ tới bên chặn |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Two-phase locking*.
2. Giải thích thuật ngữ *Intention lock*.
3. Giải thích thuật ngữ *Strict schedule*.
4. T1 nhả A rồi mới xin khóa mới trên B được không?
5. Vì sao hai khóa IX có thể cùng tồn tại?
6. Ngăn đọc bẩn đã đủ để lịch nghiêm ngặt chưa?
7. Tại sao chỉ thấy lần chờ đầu tiên chưa thể kết luận bế tắc?
8. Hai giao dịch có thể giữ S và IX trên cùng bảng không?
9. Vì sao đếm lần hai lại có thêm sinh viên?
10. Sắp thứ tự tài nguyên có chặn hai bên cùng nâng khóa trên một mục không?

> [!question]- Gợi ý giải
> 1. Xin khóa trước khi bắt đầu nhả khóa
> 2. Tín hiệu dự định truy cập cấp thấp hơn
> 3. Không đọc hay ghi đè giá trị giao dịch khác chưa chốt
> 4. Không. Nhả A đã mở đầu pha thu hẹp.
> 5. Hai bên có thể sửa hai dòng khác nhau. Nếu cùng xin X trên một dòng thì vẫn xung đột.
> 6. Chưa. Còn phải ngăn ghi đè lên giá trị chưa commit.
> 7. Ở bước 3, nếu không cần xin gì thêm thì T2 vẫn có thể dùng xong B rồi nhả khóa. Bước 4 loại bỏ khả năng đó. Với mỗi tài nguyên chỉ có một bản và các khóa đều độc quyền, mọi thành viên trong chu trình đều phải chờ một thành viên khác nhả khóa.
> 8. Không. IX báo khả năng ghi trong phạm vi S đang bảo vệ.
> 9. Có thể xuất hiện thêm một dòng khớp. Với cơ chế khóa của SQL Server, nếu lệnh thêm chạy được thì hai dòng cũ có thể giữ nguyên mà xuất hiện thêm dòng khớp. Đây là phantom vì điều kiện lọc bao trùm cả những dòng chưa tồn tại. SERIALIZABLE phải ngăn kết quả này trong A.
> 10. Không. Cả hai đã giữ S trên cùng mục và mỗi bên có thể chặn yêu cầu X của bên kia.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 6–7.
- Le Thi Nhan, Locking — local lecture, S3–45, S50–76, S77–89, S91–106.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §21.1, 21.5.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §18.3–18.7, 19.1–19.2.

[[vi/Library/database-systems/transactions-and-schedules|Bài trước · Bài 13 — Giao dịch và tính khả tuần tự]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/recovery|Bài tiếp · Bài 15 — Ghi log và phục hồi sau sự cố]]
