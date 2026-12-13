---
title: "Bài 4 — Tạo lược đồ và cập nhật dữ liệu bằng SQL"
note_id: database-systems-schema-and-updates
lang: vi
type: article
description: "Dựa vào đâu SQL chấp nhận một hồ sơ nhân viên?"
subject: database-systems
order: 4
tags: ["database-systems", "lecture", "schema-and-updates"]
sources:
  - "Le Thi Nhan, Query Languages I — local lecture, S3–19, S20–38, S39–41."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §6.1–6.2, 6.4, 7.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.3, 6.5–6.6."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Database Definition pp. 5–6."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "76381ed04dc6"
---

## Dựa vào đâu SQL chấp nhận một hồ sơ nhân viên?

Trong COMPANY, mỗi nhân viên có một mã riêng và phải thuộc một phòng ban đang tồn tại. Ta giữ lại hai bảng rút gọn EMPLOYEE(Ssn,Dno,Salary) và DEPARTMENT(Dnumber,Dname). Khai báo Dno là số nguyên chỉ cho hệ quản trị biết cách biểu diễn mã phòng. Số 9 hoàn toàn hợp lệ về kiểu dữ liệu, nhưng công ty có phòng số 9 hay không?

**Kiến thức nền** — [[vi/Library/database-systems/relational-design|Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]]

> [!info]- Nguồn và cách đọc
> Le Thi Nhan, Query Languages I. S chỉ trang PDF, tính bìa là S1. **F** là Elmasri & Navathe. **C** là Garcia-Molina, Ullman & Widom. Số mục chỉ phần sách dùng để giải thích từng nội dung.
>
> Các ví dụ dùng lược đồ rút gọn từ giáo trình và dữ liệu minh họa. Bài thực hành dựa trên tài liệu lab University. Nội dung và nguồn đang chờ rà soát.

*Lý thuyết — F §6.1–6.2, §6.4, §7.4*

**Trình tự học**

1. CREATE TABLE đặt ra những điều kiện gì? (S3–19)
2. INSERT, DELETE và UPDATE làm thay đổi trạng thái ra sao? (S20–38)
3. Làm sao biết việc chuyển phòng thực sự diễn ra? (S39–41)

## 1. CREATE TABLE đặt ra những điều kiện gì?

Dùng kết nối SQLite mới và bật kiểm tra khóa ngoại.

```sql
PRAGMA foreign_keys=ON;
CREATE TABLE DEPARTMENT (
  Dnumber INTEGER PRIMARY KEY,
  Dname VARCHAR(40) NOT NULL
);
CREATE TABLE EMPLOYEE (
  Ssn CHAR(2) PRIMARY KEY NOT NULL,
  Dno INTEGER NOT NULL REFERENCES DEPARTMENT(Dnumber),
  Salary INTEGER CHECK (Salary >= 0)
);
INSERT INTO DEPARTMENT VALUES (5, 'Research');
INSERT INTO EMPLOYEE VALUES ('E1', 5, 40000);
```

Các lệnh CREATE TABLE thuộc nhóm DDL. Chúng mô tả những trạng thái được phép tồn tại. Hai lệnh INSERT thuộc nhóm DML và đưa cơ sở dữ liệu tới một trạng thái cụ thể. Ví dụ dùng mã giả ngắn và thêm quy tắc lương không âm. Giả sử đã bật kiểm tra khóa ngoại. Sau khi thêm E1, thử xét riêng từng dòng sau.

| Dòng thử | Kết quả |
| --- | --- |
| (E1,5,45000) | PRIMARY KEY ✗ |
| (E2,9,45000) | FOREIGN KEY ✗ |
| (E2,NULL,45000) | NOT NULL ✗ |
| (E2,5,−1) | CHECK ✗ |
| (E2,5,NULL) | ✓ |

Dòng đầu tạo hai hồ sơ cùng mã E1. Hai dòng sau sai theo hai cách khác nhau. Mã 9 có giá trị cụ thể nhưng tra bảng phòng ban không thấy. NULL lại không cung cấp mã để tra. Ở dòng cuối, so lương chưa biết với số 0 cho kết quả UNKNOWN. CHECK chỉ loại khi điều kiện là FALSE nên dòng này qua được. Muốn luôn biết lương thì cần thêm NOT NULL cho Salary.

CHECK loại khi điều kiện sai. Bộ lọc truy vấn chỉ giữ khi điều kiện đúng. Bởi vậy bảng có thể chứa hợp lệ một dòng mà truy vấn với chính biểu thức ấy không trả về. Đặt ràng buộc trên cột khi nó chỉ liên quan đến giá trị đó. So thời điểm kết thúc với bắt đầu là điều kiện của cả dòng. Đặt tên ràng buộc theo nghiệp vụ để khi đổi quy tắc hoặc nhập dữ liệu lỗi có thể nhận ra điều kiện liên quan.

> [!question]- Điều kiện Salary >= 0 trong WHERE có trả về người chưa biết lương không?
> WHERE bỏ UNKNOWN dù CHECK đã nhận dòng đó.

*Đọc trong giáo trình — F §6.1–6.2 · C §2.3, §7.1–7.2*

## 2. INSERT, DELETE và UPDATE làm thay đổi trạng thái ra sao?

Bây giờ chuyển E1 sang phòng 9. UPDATE cũng phải thỏa khóa ngoại như INSERT, nên cần tạo phòng 9 trước rồi mới chuyển E1. Xét chiều ngược lại, nếu xóa phòng 5 khi E1 vẫn ở đó, mã phòng trong hồ sơ E1 sẽ trỏ vào nơi không còn tồn tại. Với NO ACTION và kiểm tra tức thời, lệnh xóa thất bại. Nếu chọn ON DELETE CASCADE thì hồ sơ E1 cũng bị xóa. Chọn hành động tham chiếu vì thế là quyết định về nghiệp vụ.

Gọi R là tập dòng cũ, P là điều kiện và f là phép biến đổi. Với các biểu thức tất định thông thường, trước hết xác định $M=\sigma_P(R)$. Giữ $R-M$ rồi hợp với các dòng đã đổi $f(M)$. Đây là cách giải thích logic theo tập hợp. SQL còn kiểm tra khóa, tham chiếu và các ràng buộc khác, nên trùng khóa có thể làm lệnh thất bại thay vì gộp dòng trùng.

Xét ba mức lương 20, 25 và 35. Lệnh UPDATE cộng 5 cho những ai có lương dưới 30 chọn hai nhân viên đầu ở trạng thái cũ. Kết quả là 25, 30 và 35. Người vừa lên 25 vẫn dưới ngưỡng nhưng chỉ được tăng một lần trong lệnh này. Nếu thiếu WHERE thì mức 35 cũng tăng lên 40.

> [!question]- Chạy lệnh lần hai thì sao?
> Chỉ 25 tăng lên 30 vì lệnh mới xét trạng thái mới.

*Đọc trong giáo trình — F §6.4, §7.4 · C §6.5*

## 3. Làm sao biết việc chuyển phòng thực sự diễn ra?

Chạy tiếp sau khối đầu. Chỉ chuyển từ phòng 5 sang 9 khi nhân viên vẫn thuộc phòng 5. Phải đưa phòng cũ vào điều kiện vì đó là một phần yêu cầu.

```sql
INSERT INTO DEPARTMENT VALUES (9, 'Design');
BEGIN;
UPDATE EMPLOYEE SET Dno=9 WHERE Ssn='E1' AND Dno=5;
SELECT changes() AS moved;
UPDATE EMPLOYEE SET Dno=9 WHERE Ssn='E1' AND Dno=5;
SELECT changes() AS retried;
ROLLBACK;
SELECT Dno FROM EMPLOYEE WHERE Ssn='E1';
```

SQLite lần lượt trả về 1, 0 và 5. Lệnh thứ hai chạy thành công nhưng không tìm được dòng cần sửa. ROLLBACK khôi phục phòng cũ. Phòng 9 vẫn tồn tại vì đã thêm trước BEGIN ở chế độ tự động commit. Nếu chuyển phòng còn phải tạo bản ghi tính lương thì chỉ commit khi cả hai bước thành công.

ALTER TABLE sửa định nghĩa của bảng đang có. DROP TABLE xóa cả đối tượng bảng. DELETE xóa các dòng thỏa điều kiện và giữ lại định nghĩa.

Thay đổi lược đồ cũng phải xét dữ liệu trước và sau. Muốn thêm trường bắt buộc vào bảng đã có dữ liệu, trước hết cần tìm giá trị hợp lệ cho từng dòng cũ. Điền từ nguồn đáng tin, rà ngoại lệ rồi áp đặt quy tắc bằng cơ chế đổi lược đồ mà hệ quản trị hỗ trợ. Giá trị điền tạm có thể qua kiểm tra khai báo mà làm mất nghĩa của trường.

> [!question]- So phòng cũ có nhận diện duy nhất yêu cầu chuyển phòng không?
> Không. E1 có thể đã quay về 5 giữa hai lần gửi. Cần mã yêu cầu để nhận biết lần gửi lặp.

*Đọc trong giáo trình — F §5.3, §6.4 · C §6.5–6.6*

> [!success] Kết luận
> Dòng nhân viên hợp lệ phải đồng thời thỏa miền, khóa và tham chiếu. Khi sửa còn phải xác định đúng nhân viên cần tác động.

## Thực hành với University

**Làm sao tạo khoa khi trưởng khoa cũng cần có mã khoa?**

*Dựa theo University Management Schema, pp. 3–4 · Database Definition pp. 5–6. Chạy ví dụ rút gọn này trên cơ sở dữ liệu SQLite mới. Lab gốc dùng SQL Server.*

```sql
PRAGMA foreign_keys=ON;
CREATE TABLE Department(department_id TEXT PRIMARY KEY NOT NULL,
  department_head TEXT REFERENCES Instructor(instructor_id));
CREATE TABLE Instructor(instructor_id TEXT PRIMARY KEY NOT NULL,
  department_id TEXT REFERENCES Department(department_id));
INSERT INTO Department VALUES ('CS',NULL);
INSERT INTO Instructor VALUES ('I1','CS');
UPDATE Department SET department_head='I1' WHERE department_id='CS';
SELECT * FROM Department;
```

| department_id | department_head |
| --- | --- |
| CS | I1 |

Tạm để trống vị trí trưởng khoa. Khi đã có CS, ta thêm được I1. Đến lúc đó mới có thể bổ nhiệm I1. Hai khóa ngoại riêng lẻ vẫn chưa đảm bảo trưởng khoa thuộc chính khoa mình quản lý.

## Những chỗ dễ nhầm

Lệnh có thể thành công mà không khớp dòng nào. Nếu nghiệp vụ đòi đúng một dòng thì phải kiểm tra số dòng bị tác động.

> [!question]- Đặt DEFAULT 0 có giải quyết được vấn đề thiếu lương không?
> Bỏ cột Salary khi thêm dòng thì hệ quản trị điền số 0. Ghi rõ NULL vẫn qua CHECK hiện tại. Giả sử một người nhận 40.000 và người kia chưa biết lương. AVG bỏ qua NULL nên trung bình trên những mức đã biết là 40.000. Điền 0 khiến kết quả thành 20.000 vì ta đã ngầm coi người thứ hai không nhận lương.

## Tóm tắt

| Câu hỏi | Cách suy luận |
| --- | --- |
| Điều kiện Salary >= 0 trong WHERE có trả về người chưa biết lương không? | WHERE bỏ UNKNOWN dù CHECK đã nhận dòng đó. |
| Chạy lệnh lần hai thì sao? | Chỉ 25 tăng lên 30 vì lệnh mới xét trạng thái mới. |
| So phòng cũ có nhận diện duy nhất yêu cầu chuyển phòng không? | Không. E1 có thể đã quay về 5 giữa hai lần gửi. Cần mã yêu cầu để nhận biết lần gửi lặp. |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| DDL | Nhóm lệnh định nghĩa đối tượng trong cơ sở dữ liệu |
| DML | Nhóm lệnh thao tác trên dòng dữ liệu |
| Rollback | Hoàn tác thay đổi chưa commit |

## Câu hỏi ôn tập

1. Giải thích thuật ngữ *DDL*.
2. Giải thích thuật ngữ *DML*.
3. Giải thích thuật ngữ *Rollback*.
4. Điều kiện Salary >= 0 trong WHERE có trả về người chưa biết lương không?
5. Chạy lệnh lần hai thì sao?
6. So phòng cũ có nhận diện duy nhất yêu cầu chuyển phòng không?
7. Đặt DEFAULT 0 có giải quyết được vấn đề thiếu lương không?
8. Xóa phòng 5 với ON DELETE CASCADE ảnh hưởng E1 thế nào?
9. Làm sao tạo khoa khi trưởng khoa cũng cần có mã khoa?
10. Thêm cột mã phòng bắt buộc vào bảng có sẵn thế nào?

> [!question]- Gợi ý giải
> 1. Nhóm lệnh định nghĩa đối tượng trong cơ sở dữ liệu
> 2. Nhóm lệnh thao tác trên dòng dữ liệu
> 3. Hoàn tác thay đổi chưa commit
> 4. WHERE bỏ UNKNOWN dù CHECK đã nhận dòng đó.
> 5. Chỉ 25 tăng lên 30 vì lệnh mới xét trạng thái mới.
> 6. Không. E1 có thể đã quay về 5 giữa hai lần gửi. Cần mã yêu cầu để nhận biết lần gửi lặp.
> 7. Bỏ cột Salary khi thêm dòng thì hệ quản trị điền số 0. Ghi rõ NULL vẫn qua CHECK hiện tại. Giả sử một người nhận 40.000 và người kia chưa biết lương. AVG bỏ qua NULL nên trung bình trên những mức đã biết là 40.000. Điền 0 khiến kết quả thành 20.000 vì ta đã ngầm coi người thứ hai không nhận lương.
> 8. Hồ sơ E1 cũng bị xóa nếu các ràng buộc khác cho phép.
> 9. Tạo khoa trước khi bổ nhiệm trưởng khoa. Tạm để trống vị trí trưởng khoa. Khi đã có CS, ta thêm được I1. Đến lúc đó mới có thể bổ nhiệm I1. Hai khóa ngoại riêng lẻ vẫn chưa đảm bảo trưởng khoa thuộc chính khoa mình quản lý.
> 10. Cho phép trạng thái chuyển tiếp, điền mã đã xác minh, rà từng dòng rồi mới áp ràng buộc bắt buộc.

## Tài liệu tham khảo

- Local University lab materials — University Management Schema, pp. 3–4 · Database Definition pp. 5–6.
- Le Thi Nhan, Query Languages I — local lecture, S3–19, S20–38, S39–41.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §6.1–6.2, 6.4, 7.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.3, 6.5–6.6.
- [SQLite — lang_createtable](https://www.sqlite.org/lang_createtable.html)

[[vi/Library/database-systems/relational-design|Bài trước · Bài 3 — Từ sơ đồ ER đến lược đồ quan hệ]] · [[vi/Library/database-systems/index|Hệ cơ sở dữ liệu]] · [[vi/Library/database-systems/study-review|Ôn tập]] · [[vi/Library/database-systems/selection-projection-calculus|Bài tiếp · Bài 5 — Phép chọn, phép chiếu và phép tính quan hệ]]
