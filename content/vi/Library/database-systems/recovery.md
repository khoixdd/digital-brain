---
title: "Bài 15 — Ghi log và phục hồi sau sự cố"
note_id: database-systems-recovery
lang: vi
type: article
description: "Khi giao dịch commit, những gì đã nằm trên đĩa?"
subject: database-systems
order: 15
tags: ["database-systems", "lecture", "recovery"]
sources:
  - "Recovery — local lecture, S3–15, S18–24, S26–51, S53–62."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §22.1–22.5, 22.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §17.1–17.5."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "2e72a1106b0d"
---

## Khi giao dịch commit, những gì đã nằm trên đĩa?

Giả sử một giao dịch nhân đôi A và B từ 8 lên 16. READ đưa giá trị vào biến của giao dịch. WRITE sửa trang dữ liệu trong bộ đệm. OUTPUT mới đưa trang từ bộ nhớ xuống thiết bị lưu trữ bền vững. Nếu mất điện sau OUTPUT(A) nhưng trước OUTPUT(B), trạng thái trên đĩa có thể là (16,8). Chỉ nhìn hai số này ta chưa biết nên sửa số nào.

**Kiến thức nền** — [[vi/Library/database-systems/transactions-and-schedules|Bài 13 — Giao dịch và tính khả tuần tự]] · [[vi/Library/database-systems/locking-and-deadlocks|Bài 14 — Kiểm soát đồng thời bằng khóa và deadlock]]

> [!info]- Nguồn và cách đọc
> Recovery. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — C §17.1–17.4 · F §22.1–22.3*

**Trình tự học**

1. Vì sao trang dữ liệu có thể khác kết quả giao dịch? (S3–15)
2. Thứ tự ghi nào làm cho log có ích? (S18–24, S26–51)
3. Phục hồi thế nào khi có nhiều giao dịch? (S53–62)

## 1. Vì sao trang dữ liệu có thể khác kết quả giao dịch?

Giao dịch ghi lên trang trong vùng đệm. Đưa trang ấy xuống vị trí lưu bền là một sự kiện khác. Ghi thông tin cập nhật vào vùng đệm log trong RAM lại là một sự kiện nữa. Sự cố có thể xảy ra giữa các sự kiện nếu hệ thống không ép thứ tự rõ ràng. Với sự cố hệ thống, giả sử bộ nhớ thường mất nội dung nhưng thiết bị lưu bền còn nguyên.

Trước tiên hỏi bộ quản lý vùng đệm có được đẩy trang bẩn chứa thay đổi chưa commit xuống đĩa không. Nếu được, đĩa có thể chứa thay đổi cần xóa bỏ. Đó là nguồn gốc của **UNDO**. Tiếp theo hỏi commit có phải đợi mọi trang đã sửa xuống đĩa không. Nếu không, đĩa có thể thiếu một thay đổi đã được chấp nhận. Đó là nguồn gốc của **REDO**. Bảng nêu việc có thể phải làm sau sự cố trong mô hình cập nhật trang tại chỗ đơn giản.

| Chính sách đệm | FORCE | NO-FORCE |
| --- | --- | --- |
| NO-STEAL | Không cần cho hai hiệu ứng này | REDO |
| STEAL | UNDO | UNDO + REDO |

Ô trên trái giả định có cách làm cho commit bền vững một cách nguyên tử trên mọi trang bị tác động. Ghi lần lượt nhiều trang không tự bảo đảm điều ấy. STEAL cho phép giao dịch dài không phải giữ cứng mọi trang đã sửa trong RAM. NO-FORCE tránh phải ghi ngẫu nhiên từng trang đã sửa mỗi lần commit. Log tuần tự giúp phục hồi được ngay cả khi có hai quyền tự do ấy.

FORCE xét đến khi commit có bắt buộc ghi bền vững mọi trang đã sửa hay không. STEAL xét có được phép ghi một trang xuống đĩa trước commit hay không. Hai quy tắc giới hạn hai đầu của khoảng thời gian có thể ghi trang bẩn.

> [!question]- Nếu bộ nhớ đầy trang chưa commit dưới NO-STEAL thì sao?
> Không thể cứ ghi các trang đó xuống tệp rồi tái sử dụng. Giao dịch cần thêm chỗ, phải chờ hoặc phải hủy.

*Đọc trong giáo trình — F §22.1–22.3 · C §17.1–17.4*

## 2. Thứ tự ghi nào làm cho log có ích?

Log là nhật ký ghi lại thay đổi để dùng sau sự cố. Trong mô hình UNDO/REDO đơn giản, mỗi bản ghi cập nhật chứa mã giao dịch, mục dữ liệu, giá trị cũ và giá trị mới. Theo nguyên tắc ghi log trước (WAL), bản ghi cập nhật phải xuống nơi lưu trữ bền vững trước trang dữ liệu đã sửa. Trước khi báo commit thành công, hệ thống phải ghi bền vững phần log của giao dịch đến hết bản ghi COMMIT. Trang dữ liệu có thể xuống đĩa sau.

| Durable log | Disk | Recovery | Result |
| --- | --- | --- | --- |
| START T, (T,A,8,16), (T,B,8,16) | (16,8) | UNDO B, A | (8,8) |
| START T, (T,A,8,16), (T,B,8,16), COMMIT T | (16,8) | REDO A, B | (16,16) |

Khi chưa có COMMIT bền vững, ta phục hồi giá trị cũ theo thứ tự ngược. Khi đã có COMMIT, ta ghi lại giá trị mới theo thứ tự xuôi. Gán A bằng 16 lần nữa vẫn được 16. Nếu chạy lại phép nhân đôi thì thành 32. Đó là lý do ta lưu giá trị trong log của ví dụ này. Ngay cả khi mất điện giữa lúc phục hồi, ta vẫn có thể lặp lại các phép gán cho giao dịch duy nhất này.

Log chỉ UNDO lưu giá trị cũ. Nó sửa được trang chưa commit đã xuống đĩa nhưng không tái tạo được giá trị mới đã commit mà còn thiếu. Vì thế log phải xuống trước trang sửa, và mọi trang sửa phải xuống trước khi COMMIT bền vững. Log chỉ REDO lưu giá trị mới. Nó tái tạo được kết quả đã chấp nhận nhưng không gỡ được giá trị chưa commit đã xuống đĩa. Do đó phải giữ các trang sửa chưa ghi xuống tệp dữ liệu cho tới khi COMMIT đã bền vững.

Checkpoint chỉ có nghĩa khi đi kèm giao thức phục hồi. Giao dịch đang chạy lúc bắt đầu checkpoint có thể cần log trước đó để undo. Giao dịch đã commit vẫn có thể còn trang bẩn với lần cập nhật chưa xuống đĩa từ trước checkpoint. Fuzzy checkpoint lưu thông tin cần để dựng lại các nghĩa vụ này trong khi hệ thống tiếp tục chạy. Riêng vị trí checkpoint không đủ làm mốc xóa log an toàn.

Một cách khác là shadow paging. Giữ nguyên bảng ánh xạ trang cũ, ghi trang thay đổi sang vị trí mới rồi chuyển con trỏ gốc sang bảng mới bằng thao tác nguyên tử và bền vững. Trước lúc chuyển, phục hồi dùng bảng cũ. Sau khi chuyển, các trang mới phải an toàn. Bài toán chuyển sang duy trì bảng ánh xạ, thu hồi trang không còn truy cập được và quản lý phân mảnh.

> [!question]- Có dấu kết thúc checkpoint là xóa được toàn bộ log cũ chưa?
> Chưa. Các cập nhật trước đó của giao dịch đang chạy có thể vẫn cần cho UNDO.

*Đọc trong giáo trình — F §22.1–22.5 · C §17.2–17.4*

## 3. Phục hồi thế nào khi có nhiều giao dịch?

Số thứ tự log (LSN) xác định vị trí bản ghi trong nhật ký. Trong ví dụ thứ hai này hai mục dữ liệu độc lập. Mỗi giao dịch chỉ thay đổi một mục.

Đọc log bền sau theo số thứ tự tăng dần. A và B thuộc hai trang riêng, không giao dịch khác ghi chúng. Sự cố xảy ra sau bản ghi 60. Đĩa chứa A=3 và B=3. Bản ghi commit là bằng chứng về kết quả giao dịch, còn giá trị trên đĩa chỉ phản ánh trang nào đã được ghi xuống.

| LSN | Bản ghi | Điều vừa biết |
| --- | --- | --- |
| 10 | BEGIN T1 | T1 hoạt động |
| 20 | T1 A 3 → 2 | Có thể phải phát lại A |
| 30 | BEGIN T2 | Cả hai hoạt động |
| 40 | T2 B 1 → 2 | B cũ đầu tiên là 1 |
| 50 | COMMIT T1 | T1 đã commit |
| 60 | T2 B 2 → 3 | T2 chưa commit |

COMMIT bền vững ở 50 đòi A = 2. T2 thiếu COMMIT nên hoàn tác 60 để B về 2, rồi hoàn tác 40 để B về 1. Kết quả là (2,1). Ví dụ này dùng phép gán giá trị tuyệt đối trên hai mục độc lập. Chạy lại quy trình hai lần phải cho cùng trạng thái cuối.

Mô phỏng bên dưới có thể khôi phục các mục độc lập bằng cách redo bên đã commit và undo bên chưa commit. ARIES dùng trình tự khác. **Analysis** dựng lại bảng giao dịch và bảng trang bẩn. Recovery LSN của trang bẩn là lần cập nhật sớm nhất có thể còn thiếu trên bản đĩa. **Redo** có thể bắt đầu ở LSN nhỏ nhất trong số đó và lặp lịch sử liên quan, kể cả thao tác của giao dịch chưa hoàn tất. LSN của chính trang cho biết một cập nhật có thể đã có mặt. **Undo** sau đó đi ngược các thao tác còn phải hủy và ghi bản ghi bù để lưu tiến độ.

Giả sử lại gặp sự cố ngay sau khi hoàn tác bản ghi 60. Có thể redo bản ghi bù đã lưu bền để lập lại B=2 và chỉ dẫn lần undo tiếp về thao tác 40. Nếu undo chính bản ghi bù thì sẽ khôi phục thay đổi cần bỏ. Khi mất cả thiết bị lưu trữ, phải xuất phát từ bản sao lưu độc lập và log lưu trữ. Giao thức khởi động lại không thể dựng thông tin đã mất ở mọi bản sao.

```python
log = [(1, "A", 3, 2), (2, "B", 1, 2), (2, "B", 2, 3)]
committed = {1}

def recover(disk):
    for txn, item, old, new in log:
        if txn in committed:
            disk[item] = new
    print("redo", disk)
    for txn, item, old, new in reversed(log):
        if txn not in committed:
            disk[item] = old
    print("undo", disk)
    return disk

fixed = recover({"A": 3, "B": 3})
assert recover(fixed.copy()) == fixed

# redo {'A': 2, 'B': 3}
# undo {'A': 2, 'B': 1}
# redo {'A': 2, 'B': 1}
# undo {'A': 2, 'B': 1}
```

> [!question]- Trang đã ở LSN 40 có cần phát lại cập nhật của nó tại 30 không?
> Không. LSN của trang cho biết thay đổi trước đó đã có trên trang.

*Đọc trong giáo trình — F §22.3, §22.5, §22.7 · C §17.4–17.5*

> [!success] Kết luận
> Cùng trạng thái đĩa (16,8) nhưng phải phục hồi theo hai hướng khác nhau tùy COMMIT đã bền vững hay chưa.

## Thực hành với University

**Mở rộng ví dụ chuyển khoa. Giả sử mã khoa mới đã xuống đĩa lúc mất điện.**

*Dựa theo University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–3.*

| Log | Disk | Recovered ST005.department_id |
| --- | --- | --- |
| START T, (T,ST005,NULL,CS) | CS | NULL |
| START T, (T,ST005,NULL,CS), COMMIT T | CS | CS |

Lịch đầu cần UNDO. Ở lịch sau, gán lại vẫn được CS. Đây là log minh họa theo giáo trình, không mô tả định dạng nội bộ của SQL Server.

## Những chỗ dễ nhầm

Trang dữ liệu đã ghi chứng tỏ có thay đổi nhưng chưa chứng minh giao dịch đã commit.

> [!question]- Vì sao UNDO phải đi ngược khi một mục bị ghi nhiều lần?
> Giả sử T đổi A từ 8 thành 12 rồi từ 12 thành 16. Ghi lại giá trị cũ theo chiều xuôi sẽ ghi 8 rồi 12, khiến thay đổi đầu tiên vẫn còn. Đi ngược sẽ ghi 12 rồi 8, khôi phục đúng trạng thái trước T.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Nếu bộ nhớ đầy trang chưa commit dưới NO-STEAL thì sao? | Không thể cứ ghi các trang đó xuống tệp rồi tái sử dụng. Giao dịch cần thêm chỗ, phải chờ hoặc phải hủy. |
| Có dấu kết thúc checkpoint là xóa được toàn bộ log cũ chưa? | Chưa. Các cập nhật trước đó của giao dịch đang chạy có thể vẫn cần cho UNDO. |
| Trang đã ở LSN 40 có cần phát lại cập nhật của nó tại 30 không? | Không. LSN của trang cho biết thay đổi trước đó đã có trên trang. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Write-ahead logging | Lưu bền log trước thay đổi trang tương ứng |
| Checkpoint | Thông tin mốc giúp giảm công việc phục hồi |
| Before-image | Giá trị ngay trước một lần ghi |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Write-ahead logging*.
2. Giải thích thuật ngữ *Checkpoint*.
3. Giải thích thuật ngữ *Before-image*.
4. Nếu bộ nhớ đầy trang chưa commit dưới NO-STEAL thì sao?
5. Có dấu kết thúc checkpoint là xóa được toàn bộ log cũ chưa?
6. Trang đã ở LSN 40 có cần phát lại cập nhật của nó tại 30 không?
7. Vì sao UNDO phải đi ngược khi một mục bị ghi nhiều lần?
8. Giá trị trước khi ghi ở LSN 60 là gì?
9. Mở rộng ví dụ chuyển khoa. Giả sử mã khoa mới đã xuống đĩa lúc mất điện.
10. Vì sao giữ bản ghi bù?

> [!question]- Gợi ý giải
> 1. Lưu bền log trước thay đổi trang tương ứng
> 2. Thông tin mốc giúp giảm công việc phục hồi
> 3. Giá trị ngay trước một lần ghi
> 4. Không thể cứ ghi các trang đó xuống tệp rồi tái sử dụng. Giao dịch cần thêm chỗ, phải chờ hoặc phải hủy.
> 5. Chưa. Các cập nhật trước đó của giao dịch đang chạy có thể vẫn cần cho UNDO.
> 6. Không. LSN của trang cho biết thay đổi trước đó đã có trên trang.
> 7. Giả sử T đổi A từ 8 thành 12 rồi từ 12 thành 16. Ghi lại giá trị cũ theo chiều xuôi sẽ ghi 8 rồi 12, khiến thay đổi đầu tiên vẫn còn. Đi ngược sẽ ghi 12 rồi 8, khôi phục đúng trạng thái trước T.
> 8. B bằng 2. Giá trị 1 thuộc lần ghi ở LSN 40.
> 9. Cần kiểm tra bản ghi COMMIT bền vững. Lịch đầu cần UNDO. Ở lịch sau, gán lại vẫn được CS. Đây là log minh họa theo giáo trình, không mô tả định dạng nội bộ của SQL Server.
> 10. Để phát lại bước hoàn tác đã làm và xác định vị trí tiếp tục phần chưa xong.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–3.
- Recovery — local lecture, S3–15, S18–24, S26–51, S53–62.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §22.1–22.5, 22.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §17.1–17.5.
- [PostgreSQL — Introduction to Write-Ahead Logging](https://www.postgresql.org/docs/current/wal-intro.html)

[[vi/Library/database-systems/locking-and-deadlocks|Bài trước · Bài 14 — Kiểm soát đồng thời bằng khóa và deadlock]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/indexing|Bài tiếp · Bài 16 — Lưu trữ, bảng băm và cây B+]]
