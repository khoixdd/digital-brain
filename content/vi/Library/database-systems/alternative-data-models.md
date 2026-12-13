---
title: "Bài 18 — Cơ sở dữ liệu đối tượng, XML và NoSQL"
note_id: database-systems-alternative-data-models
lang: vi
type: article
description: "Có nên chép hồ sơ nhân viên vào từng dự án?"
subject: database-systems
order: 18
tags: ["database-systems", "lecture", "alternative-data-models"]
sources:
  - "Other Data Models — local lecture, S3–12, S14–29, S31–42."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §12.1–12.5, 13.1–13.5, 24.1–24.6."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §4.9–4.10."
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
source_revision: "1c814d412e69"
---

## Có nên chép hồ sơ nhân viên vào từng dự án?

Trong COMPANY, E1 làm cho P1 và P2. Mô hình quan hệ lưu hồ sơ E1 một lần trong EMPLOYEE và ghi mã E1 vào hai bộ WORKS_ON. Trong mô hình đối tượng, hai đối tượng phân công có thể cùng tham chiếu một đối tượng nhân viên. Định danh đối tượng giúp phân biệt trường hợp dùng chung này với hai đối tượng riêng biệt tình cờ có cùng giá trị.

**Kiến thức nền** — [[vi/Library/database-systems/entity-relationship-modeling|Bài 2 — Mô hình thực thể – liên kết]] · [[vi/Library/database-systems/joins|Bài 6 — Phép nối và số lần xuất hiện của dòng]] · [[vi/Library/database-systems/views-and-recursion|Bài 9 — Biểu thức an toàn, khung nhìn và đệ quy]]

> [!info]- Nguồn và cách đọc
> Other Data Models. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §12.1–12.3, §13.1–13.3, §24.1–24.3*

**Trình tự học**

1. Tham chiếu nào cần theo đối tượng qua thời gian? (S3–12)
2. Đường dẫn XML chọn các nút ra sao? (S14–29)
3. Mô hình dữ liệu cần giúp thao tác nào thực hiện tại một nơi? (S31–42)

## 1. Tham chiếu nào cần theo đối tượng qua thời gian?

Định danh đối tượng tồn tại qua những lần đổi trạng thái. Hai đối tượng nhân viên trùng tên vẫn có thể là hai người. Phân công tham chiếu nhân viên và giữ số giờ riêng. Một phương thức có thể tính tiền bằng phân công và mức lương có hiệu lực tại thời điểm đó. Tính đóng gói cho phép bên gọi dùng thao tác mà không cần biết dữ liệu được lưu ra sao.

Employee.department và Department.employees là hai chiều của WORKS_FOR. Nếu khai báo chúng là nghịch đảo, một lần chuyển phòng phải làm hai chiều truy cập nhất quán. Trong mô hình quan hệ có thể suy ra cả hai từ Dno. Nếu báo cáo cần phòng tại ngày làm việc thì phân công phải tra lịch sử có thời hạn hiệu lực.

Tập mã dự án loại trùng. Đa tập giữ số lần xuất hiện. Danh sách còn giữ cả thứ tự. Lịch sử P1, P2, P1 gồm hai dự án khác nhau nhưng ba lần tham gia. Có thể dùng khóa (nhân viên, vị trí) trong quan hệ để giữ lần quay lại P1.

> [!question]- Chép tên có tạo ra tham chiếu không?
> Không. Đổi đối tượng gốc không làm đổi giá trị đã chép.

*Đọc trong giáo trình — F §12.1–12.5 · C §4.9–4.10*

## 2. Đường dẫn XML chọn các nút ra sao?

Tài liệu XML có cấu trúc cây. Một phần tử chỉ có một nút cha. Nếu lồng cả hồ sơ nhân viên dưới mỗi dự án thì ta có hai bản. Khi đổi tên mà chỉ sửa một nơi, hai bản sẽ mâu thuẫn. Có thể lưu nhân viên một lần rồi dùng tham chiếu, khi đó bên đọc phải tra tham chiếu để dựng danh sách của dự án.

Tài liệu đúng cú pháp có một gốc và các thẻ đóng mở khớp, lồng đúng. Tính hợp lệ còn đòi thỏa văn phạm hoặc lược đồ đã chọn. DTD có thể yêu cầu ít nhất một phần tử điểm. XML Schema còn biểu diễn được kiểu số và tham chiếu khóa. Một lớp rỗng có thể đúng cú pháp nhưng vi phạm cận dưới. Chỉ phân tích cú pháp ví dụ dưới đây chưa kiểm tra được nghiệp vụ.

Từ nút tài liệu, `/sections/section/grade[@student='S1']` chọn phần tử gốc, các lớp con rồi đến những điểm của S1. Điều kiện được xét trên từng phần tử điểm. Trong XPath, `/sections/section/grade[1]` lấy điểm đầu ở mỗi lớp. Đặt cả đường dẫn trong ngoặc rồi mới áp dụng [1] thì chỉ lấy nút đầu của toàn bộ kết quả.

XQuery có thể tạo kết quả mới. Dùng for để lần lượt gán từng lớp, let để gom các điểm của lớp, where để lọc, order by để sắp và return để dựng phần tử. Lặp theo điểm thay vì lớp làm đổi đơn vị đầu ra và mất các lớp rỗng.

> [!question]- XML đúng cú pháp có thể chứa mã sinh viên sai không?
> Có. Thẻ lồng đúng chưa đảm bảo sinh viên được tham chiếu tồn tại.

*Đọc trong giáo trình — F §13.1–13.5*

## 3. Mô hình dữ liệu cần giúp thao tác nào thực hiện tại một nơi?

Hãy quyết định phần nào nên lưu cùng nhau bằng cách xét những gì phải đổi cùng nhau. Số giờ thuộc từng phân công và có thể khác nhau giữa các dự án. Tên hiện tại thuộc hồ sơ nhân viên. Tên đã in trên báo cáo cũ có thể cần giữ nguyên. Hai trường tên nhìn giống nhau nhưng tuân theo hai quy tắc cập nhật khác nhau.

| Model | Example access |
| --- | --- |
| Key–value | student_id → profile |
| Document | section → embedded grade entries |
| Wide-column | (student_id, year) → sections ordered by date |
| Graph | course → prerequisite → prerequisite |

Tra khóa–giá trị phù hợp khi bên gọi biết khóa. Tài liệu có thể gom dữ liệu thường đọc cùng nhau. Mô hình cột rộng dùng khóa phân vùng và khóa sắp xếp trong vùng để giới hạn phạm vi quét. Trên đồ thị, đi theo CS10 → CS05 → CS01 và CS10 → CS03 → CS01 tìm được hai đường tới cùng một môn. Đếm đường đi và đếm môn khác nhau trả lời hai câu hỏi riêng.

Giả sử hai bản sao không liên lạc được. Một bên xác nhận điểm mới. Lần đọc sau chỉ tới được bên kia nên không phân biệt được tình huống vừa cập nhật với tình huống chưa ai sửa. Trả điểm cũ sẽ vi phạm tính tuyến tính hóa. Đợi kết nối trở lại thì mất tính sẵn sàng trong lúc mạng bị chia cắt. Đây là vấn đề của thao tác trên bản sao, dù dữ liệu được biểu diễn bằng XML hay bảng.

> [!question]- Lồng hồ sơ sinh viên vào từng lớp có chi phí gì?
> Một lần sửa tên có thể phải cập nhật nhiều tài liệu.

*Đọc trong giáo trình — F §24.1–24.6*

> [!success] Kết luận
> Mã dùng chung giúp nhiều phân công cùng trỏ đến một nhân viên. Bản sao phù hợp khi chính giá trị lịch sử là dữ kiện cần lưu.

## Thực hành với University

**Biểu diễn GradeReport của lab bằng XML. S1 xuất hiện mấy lần?**

*Dựa theo University Management Schema, pp. 3–4.*

```python
from xml.etree import ElementTree as ET

root = ET.fromstring("""<sections>
  <section id="11"><grade student="S1">80</grade></section>
  <section id="22"><grade student="S1">90</grade></section>
</sections>""")
for section in root:
    for grade in section.findall("grade[@student='S1']"):
        print(section.get("id"), grade.text)

# 11 80
# 22 90
```

Mã xuất hiện hai lần vì có hai bản ghi điểm của cùng sinh viên. Nếu chép thêm tên sinh viên vào từng phần tử thì khi đổi tên phải đồng bộ các bản đó.

## Những chỗ dễ nhầm

Tài liệu có thể đúng cú pháp XML nhưng vẫn vi phạm khóa hoặc quy tắc nghiệp vụ.

> [!question]- Nếu tài liệu nhân viên chỉ lưu danh sách mã dự án thì mất gì?
> Ta còn biết người đó tham gia dự án nào nhưng không biết 12 giờ thuộc P1 hay P2. Mỗi phân công lồng trong tài liệu cần cả tham chiếu tới dự án và số giờ tương ứng. Thuộc tính liên kết trong mô hình ER vẫn cần được lưu khi đổi cách biểu diễn.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Chép tên có tạo ra tham chiếu không? | Không. Đổi đối tượng gốc không làm đổi giá trị đã chép. |
| XML đúng cú pháp có thể chứa mã sinh viên sai không? | Có. Thẻ lồng đúng chưa đảm bảo sinh viên được tham chiếu tồn tại. |
| Lồng hồ sơ sinh viên vào từng lớp có chi phí gì? | Một lần sửa tên có thể phải cập nhật nhiều tài liệu. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Object identity | Định danh bền vững tách khỏi trạng thái đối tượng |
| XPath | Ngôn ngữ biểu thức để duyệt XML |
| Document store | Kho bản ghi lồng nhau có thể truy vấn |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *Object identity*.
2. Giải thích thuật ngữ *XPath*.
3. Giải thích thuật ngữ *Document store*.
4. Chép tên có tạo ra tham chiếu không?
5. XML đúng cú pháp có thể chứa mã sinh viên sai không?
6. Lồng hồ sơ sinh viên vào từng lớp có chi phí gì?
7. Nếu tài liệu nhân viên chỉ lưu danh sách mã dự án thì mất gì?
8. Đổi lịch sử tham gia dự án thành tập hợp làm mất gì?
9. Biểu diễn GradeReport của lab bằng XML. S1 xuất hiện mấy lần?
10. Trong ví dụ, đi đúng hai cạnh từ CS10 tới bao nhiêu môn phân biệt?

> [!question]- Gợi ý giải
> 1. Định danh bền vững tách khỏi trạng thái đối tượng
> 2. Ngôn ngữ biểu thức để duyệt XML
> 3. Kho bản ghi lồng nhau có thể truy vấn
> 4. Không. Đổi đối tượng gốc không làm đổi giá trị đã chép.
> 5. Có. Thẻ lồng đúng chưa đảm bảo sinh viên được tham chiếu tồn tại.
> 6. Một lần sửa tên có thể phải cập nhật nhiều tài liệu.
> 7. Ta còn biết người đó tham gia dự án nào nhưng không biết 12 giờ thuộc P1 hay P2. Mỗi phân công lồng trong tài liệu cần cả tham chiếu tới dự án và số giờ tương ứng. Thuộc tính liên kết trong mô hình ER vẫn cần được lưu khi đổi cách biểu diễn.
> 8. Mất số lần lặp và thứ tự tham gia.
> 9. Hai lần. Mã xuất hiện hai lần vì có hai bản ghi điểm của cùng sinh viên. Nếu chép thêm tên sinh viên vào từng phần tử thì khi đổi tên phải đồng bộ các bản đó.
> 10. Một. Cả hai đường đều tới CS01.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Other Data Models — local lecture, S3–12, S14–29, S31–42.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §12.1–12.5, 13.1–13.5, 24.1–24.6.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §4.9–4.10.
- [W3C — XPath 3.1](https://www.w3.org/TR/xpath-31/)

[[vi/Library/database-systems/query-optimization|Bài trước · Bài 17 — Tối ưu truy vấn và chi phí phép nối]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]]
