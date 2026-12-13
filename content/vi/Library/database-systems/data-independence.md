---
title: "Bài 1 — Hệ cơ sở dữ liệu và độc lập dữ liệu"
note_id: database-systems-data-independence
lang: vi
type: article
description: "Bảng điểm ghi nhận điều gì?"
subject: database-systems
order: 1
tags: ["database-systems", "lecture"]
sources:
  - "Le Thi Nhan, Overview of Database Systems — local lecture, S3–24, S26–38, S40–59."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §1.1–1.8, 2.1–2.5."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §1."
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
source_revision: "34fe8376d009"
---

## Bảng điểm ghi nhận điều gì?

Một sinh viên học lại môn Cơ sở dữ liệu. Nếu sổ điểm chỉ ghi “S1 được 80 điểm môn DB”, khi nhận điểm 90 ta dễ tưởng phải sửa 80 thành 90. Thực ra cả hai điểm đều đúng. Muốn lưu được cả hai, ta phải xác định **miniworld**, tức phần thế giới thực mà cơ sở dữ liệu cần mô tả. Ở đây ta cần phân biệt từng lần mở môn.

**Kiến thức nền** — [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · Biết đọc hàng và cột trong bảng. Chưa cần biết SQL.

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Overview of Database Systems. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §1.2–1.3, §2.1–2.4*

**Trình tự học**

1. UNIVERSITY cần lưu những dữ kiện nào? (S3–24)
2. Nhiều chương trình dùng chung hệ quản trị thì chia sẻ điều gì? (S26–38)
3. Yêu cầu xem bảng điểm đi đến dữ liệu lưu trữ thế nào? (S40–59)

## 1. UNIVERSITY cần lưu những dữ kiện nào?

Cơ sở dữ liệu là tập hợp các dữ kiện có liên quan và có ý nghĩa trong một phạm vi xác định. Hệ quản trị cơ sở dữ liệu (DBMS) là phần mềm cho phép định nghĩa, tạo lập, truy vấn và duy trì tập dữ kiện ấy. Hãy hình dung hai chương trình, một để nhập điểm và một để in bảng điểm. Chúng phải hiểu giống nhau về đối tượng được chấm điểm.

Trong UNIVERSITY, COURSE mô tả môn trong danh mục đào tạo. SECTION là một lớp học phần được mở cho môn đó. GRADE_REPORT gắn điểm của sinh viên với lớp học phần. Giả sử lớp 11 và 22 cùng mở môn DB ở hai năm khác nhau. Ta lưu được cả (S1,11,80) lẫn (S1,22,90). Phúc khảo lần đầu thì sửa dòng đầu. Học lại thì thêm dòng mới.

```mermaid
flowchart TD
  S[STUDENT] --> G[GRADE_REPORT]
  C[COURSE] --> L[SECTION]
  L --> G
```

Mũi tên đi từ bản ghi được tham chiếu đến các bản ghi dùng nó. Theo COURSE qua SECTION để tìm lần mở môn, sau đó dùng mã sinh viên để chọn đúng bảng điểm cần in.

| COURSE | SECTION | GRADE_REPORT |
| --- | --- | --- |
| DB | 11, DB, 2022 | S1, 11, 80 |
| — | 22, DB, 2023 | S1, 22, 90 |

Đọc từ trái sang phải để dựng lại lần học đầu tiên. Dấu gạch ở dòng sau nghĩa là môn DB đã có trong danh mục. Khi đổi tên môn, ta chỉ sửa ở một nơi. Nếu phải giữ đúng tên trên bảng điểm ngày tốt nghiệp, ta cần lưu phiên bản theo thời gian hoặc lưu bản đã cấp.

> [!question]- Học lần ba có phải tạo môn mới không?
> Không. Ghi lần học của S1 ở lớp học phần mới của DB.

*Đọc trong giáo trình — F §1.1–1.3, §1.6, §1.8 · C §1.2*

## 2. Nhiều chương trình dùng chung hệ quản trị thì chia sẻ điều gì?

Nếu xử lý tệp trực tiếp, chương trình nhập điểm có thể biết chính xác điểm nằm ở byte nào. Chương trình in bảng điểm cũng giữ một bản mô tả riêng. Khi chuyển từ điểm chữ một ký tự sang điểm số ba chữ số, ta phải rà lại mọi chương trình dựa vào vị trí cũ. Trong hệ cơ sở dữ liệu tự mô tả, hệ quản trị tra **catalog** chứa định nghĩa dữ liệu và thông tin tổ chức lưu trữ.

**Lược đồ** quy định mỗi dòng có ý nghĩa gì và những tổ hợp nào hợp lệ. **Trạng thái** là tập dữ liệu đang có tại một thời điểm. Bảng điểm là một khung nhìn mà sinh viên nhận được từ dữ liệu đó. Thêm chỉ mục để tra nhanh hơn mà không đổi cấu trúc logic minh họa tính độc lập dữ liệu vật lý. Tách bảng nhưng vẫn dựng được bảng điểm cũ qua một view minh họa tính độc lập dữ liệu logic. Điều kiện là sau khi tách, ta vẫn còn đủ dữ kiện để dựng lại.

Một trạng thái hợp lệ có thể đòi mọi điểm đều gắn với lớp có thật. Quy tắc chuyển trạng thái có thể yêu cầu duyệt phúc khảo trước khi sửa điểm đã công bố. Cả điểm cũ lẫn điểm mới đều hợp lệ mà thao tác sửa vẫn có thể trái phép. Người quản trị phân quyền, người thiết kế nêu ràng buộc, còn chương trình ghép các bước sửa điểm thành một giao dịch.

> [!question]- Điểm từ 0 đến 100 có chứng minh sinh viên đã đăng ký lớp không?
> Điều kiện đó chỉ kiểm tra giá trị. Phải đối chiếu thêm cặp sinh viên và lớp trong danh sách đăng ký.

*Đọc trong giáo trình — F §1.3–1.5, §2.1 · C §1.2*

## 3. Yêu cầu xem bảng điểm đi đến dữ liệu lưu trữ thế nào?

| Level | UNIVERSITY |
| --- | --- |
| External | Transcript(student, course, year, grade) |
| Conceptual | COURSE, SECTION, GRADE_REPORT |
| Internal | Pages, records, indexes |

Mức ngoài mô tả kết quả sinh viên được xem. Ánh xạ xuống mức khái niệm cho biết phải lần theo mã lớp để lấy tên môn và năm. Ánh xạ xuống mức trong cho biết tìm các bản ghi ở đâu. Bộ tối ưu chọn kế hoạch, bộ quản lý lưu trữ đọc các trang, rồi hệ thống trả dòng dữ liệu theo hình thức đã hứa ở mức ngoài.

Cùng ba mức lược đồ đó có thể phục vụ ứng dụng kết nối thẳng tới máy chủ dữ liệu hoặc trình duyệt gọi dịch vụ ứng dụng rồi dịch vụ mới truy cập máy chủ. Đây là kiến trúc triển khai hai tầng và ba tầng. Khi nhiều người cùng sửa dữ liệu, hệ thống còn phải điều khiển đồng thời và phục hồi sau sự cố. Với một tệp nhỏ chỉ đọc, chi phí vận hành hệ quản trị có thể vượt lợi ích.

> [!question]- Thêm dịch vụ web có tạo mức lược đồ thứ tư không?
> Không. Thay đổi này liên quan đến nơi chạy chương trình.

*Đọc trong giáo trình — F §2.2–2.5 · C §1.2*

> [!success] Kết luận
> Bảng điểm gắn từng lần học với lớp học phần. Giữ liên kết đó mới phân biệt được sửa điểm và học lại.

## Thực hành với University

**Một môn có thể xuất hiện hai lần trên bảng điểm không?**

*Dựa theo University Management Schema, pp. 3–4. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
CREATE TABLE Section(section_id INTEGER PRIMARY KEY, course_id TEXT, school_year INT);
CREATE TABLE GradeReport(student_id TEXT, section_id INT, grade_100 INT);
INSERT INTO Section VALUES (11,'DB',2022),(22,'DB',2023);
INSERT INTO GradeReport VALUES ('S1',11,80),('S1',22,90);
SELECT s.course_id, s.school_year, g.grade_100
FROM GradeReport g JOIN Section s ON g.section_id=s.section_id
WHERE g.student_id='S1' ORDER BY s.school_year;
```

| course_id | school_year | grade_100 |
| --- | --- | --- |
| DB | 2022 | 80 |
| DB | 2023 | 90 |

Mã lớp giữ riêng hai lần học. Nếu ẩn năm học, người xem sẽ khó biết điểm nào thuộc lần nào.

## Những chỗ dễ nhầm

Một dòng trong danh mục mô tả môn học. Nó chưa cho biết lần học nào có điểm này.

> [!question]- Nếu chỉ lưu S1, DB và 80, thêm chỉ mục có tìm lại được năm học không?
> Không. Hai lịch sử học tập khác năm vẫn cho cùng bản ghi ấy. Cách truy cập nhanh hơn không khôi phục được sự khác biệt đã mất khi chọn dữ kiện để lưu.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Học lần ba có phải tạo môn mới không? | Không. Ghi lần học của S1 ở lớp học phần mới của DB. |
| Điểm từ 0 đến 100 có chứng minh sinh viên đã đăng ký lớp không? | Điều kiện đó chỉ kiểm tra giá trị. Phải đối chiếu thêm cặp sinh viên và lớp trong danh sách đăng ký. |
| Thêm dịch vụ web có tạo mức lược đồ thứ tư không? | Không. Thay đổi này liên quan đến nơi chạy chương trình. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| DBMS | Phần mềm điều phối truy cập dữ liệu chung |
| Catalog | Siêu dữ liệu mô tả cấu trúc lưu trữ |
| Data independence | Giữ giao diện tầng trên ổn định khi tầng dưới thay đổi |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *DBMS*.
2. Giải thích thuật ngữ *Catalog*.
3. Giải thích thuật ngữ *Data independence*.
4. Học lần ba có phải tạo môn mới không?
5. Điểm từ 0 đến 100 có chứng minh sinh viên đã đăng ký lớp không?
6. Thêm dịch vụ web có tạo mức lược đồ thứ tư không?
7. Nếu chỉ lưu S1, DB và 80, thêm chỉ mục có tìm lại được năm học không?
8. Phúc khảo làm đổi điểm S1 thì đổi gì?
9. Một môn có thể xuất hiện hai lần trên bảng điểm không?
10. Bảng điểm không in mã lớp có thể hiện hai lần học được không?

> [!question]- Gợi ý giải
> 1. Phần mềm điều phối truy cập dữ liệu chung
> 2. Siêu dữ liệu mô tả cấu trúc lưu trữ
> 3. Giữ giao diện tầng trên ổn định khi tầng dưới thay đổi
> 4. Không. Ghi lần học của S1 ở lớp học phần mới của DB.
> 5. Điều kiện đó chỉ kiểm tra giá trị. Phải đối chiếu thêm cặp sinh viên và lớp trong danh sách đăng ký.
> 6. Không. Thay đổi này liên quan đến nơi chạy chương trình.
> 7. Không. Hai lịch sử học tập khác năm vẫn cho cùng bản ghi ấy. Cách truy cập nhanh hơn không khôi phục được sự khác biệt đã mất khi chọn dữ kiện để lưu.
> 8. Trạng thái thay đổi. Định nghĩa GRADE_REPORT vẫn giữ nguyên.
> 9. Có. Hai lần mở môn DB có mã lớp khác nhau. Mã lớp giữ riêng hai lần học. Nếu ẩn năm học, người xem sẽ khó biết điểm nào thuộc lần nào.
> 10. Có nếu ánh xạ vẫn giữ hai dòng và hiển thị đủ thông tin phân biệt như năm và học kỳ.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Overview of Database Systems — local lecture, S3–24, S26–38, S40–59.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §1.1–1.8, 2.1–2.5.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §1.
- [SQLite — lang_corefunc](https://www.sqlite.org/lang_corefunc.html)

[[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/entity-relationship-modeling|Bài tiếp · Bài 2 — Mô hình thực thể – liên kết]]
