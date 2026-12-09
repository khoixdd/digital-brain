---
title: "CS160 — Introduction to Computer Science (Nhập môn Khoa học máy tính)"
note_id: cs160
lang: vi
type: course
course: CS160
semester: 2026-2027-HK1
sources:
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "47556dc7b298"
tags: [cs160, course]
publish: true
---

> [!info] Trạng thái
> Cấu trúc môn học lấy từ đề cương (`APCS_CS160_Course syllabus_2025.pdf`). Ghi chú bài giảng đã được viết cho toàn bộ 24 bộ slide CS160 thuộc cả hai loạt slide trong thư mục môn học (`CS160_Week*.pdf`, `week 3-float.pdf` và `CS160_Topic*_Updated.pdf` / `Week_7_Updated.pdf`).

## Tổng quan môn học

CS160 giới thiệu cách giải quyết vấn đề bằng lập trình **C++** (đề cương §2). Môn học gồm các kiến thức nền tảng — kiểu dữ liệu, vòng lặp, nhập/xuất, cấu trúc điều khiển — và các cấu trúc phức tạp như struct, array và function. Sau đó môn học chuyển sang cấu trúc dữ liệu động: dynamically allocated array, linked list (đơn, đôi và vòng), stack và queue, cùng việc lưu dữ liệu vào text file và binary file. Sinh viên cũng luyện trình bày ý tưởng bằng tiếng Anh và làm việc nhóm.

## Mục tiêu học tập

Mục tiêu môn học (đề cương §3):

- **G1** — Làm việc độc lập hoặc phối hợp với các thành viên trong nhóm để giải quyết bài toán lập trình.
- **G2** — Phân biệt các thuật ngữ lập trình và diễn đạt ý tưởng bằng tiếng Anh.
- **G3** — Hiểu các cấu trúc cơ bản và phức tạp: nhập/xuất chuẩn, rẽ nhánh và lặp, function, string, array, struct, dynamically allocated array, linked list, stack, queue và file.
- **G4** — Viết chương trình C++ có tổ chức tốt, dùng các cấu trúc cơ bản và phức tạp để giải quyết vấn đề.

## Mục lục

Các chủ đề theo kế hoạch giảng dạy trong đề cương (§5). Thư mục môn học có hai loạt slide đầy đủ: `CS160_Week*.pdf` (Tuần 1–10a truyền thống + `week 3-float.pdf`) và `CS160_Topic*_Updated.pdf` / `Week_7_Updated.pdf` (Chủ đề 1–10 cập nhật). Việc ghép slide với chủ đề **dựa trên tên slide** là suy luận, đề cương không ghi rõ.

| # | Chủ đề (đề cương) | Slide tương ứng | Ghi chú |
| --- | --- | --- | --- |
| 1 | Nhập môn khoa học máy tính: giải quyết vấn đề, thuật toán, lập trình C++ (biến, câu lệnh, cấu trúc chương trình, nhập/xuất chuẩn) | `CS160_Week1.pdf`, `CS160_Week1b.pdf`, `CS160_Week2.pdf`, `CS160_Topic1_Updated.pdf` | [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms\|Bài 1.1]], [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation\|Bài 1.2]], [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics\|Bài 1.3]], [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation\|Chủ đề 1]] |
| 2 | Nhập và xuất: định dạng và text file | `CS160_Week2b.pdf`, `CS160_Topic8_Updated.pdf` | [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files\|Bài 2.1]], [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input\|Chủ đề 8]] |
| 3 | Rẽ nhánh (độ ưu tiên toán tử, if) và lặp (while, do…while, for) | `CS160_Week3a.pdf`, `CS160_Week3b.pdf`, `CS160_Topic2_Updated.pdf`, `CS160_Topic3_Updated.pdf` | [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements\|Bài 3.1]], [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops\|Bài 3.2]], [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic\|Chủ đề 2]], [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants\|Chủ đề 3]] |
| 4 | Function và structure | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic5_Updated.pdf` | [[vi/Courses/CS160/Lecture-4-Functions-and-Strings\|Bài 4]], [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs\|Bài 5]], [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Chủ đề 5]] |
| 5 | Chuỗi ký tự và array | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic4_Updated.pdf`, `CS160_Topic5_Updated.pdf` | [[vi/Courses/CS160/Lecture-4-Functions-and-Strings\|Bài 4]], [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs\|Bài 5]], [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Chủ đề 4]], [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Chủ đề 5]] |
| 6 | Array (tiếp theo); ôn tập giữa kỳ | `CS160_Topic4_Updated.pdf` | [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Chủ đề 4]] |
| 7 | Pointer và cấp phát bộ nhớ động | `CS160_Week7a.pdf`, `CS160_Week7b.pdf`, `CS160_Topic6_Updated.pdf` | [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory\|Bài 7.1]], [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Bài 7.2]], [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership\|Chủ đề 6]] |
| 8 | Linked list (đơn, đôi, vòng) | `CS160_Week7b.pdf`, `CS160_Week8.pdf`, `Week_7_Updated.pdf` | [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Bài 7.2]], [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular\|Bài 8]], [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants\|Chủ đề 7]] |
| 9 | Stack và queue | `CS160_Week9.pdf`, `CS160_Topic9_Updated.pdf` | [[vi/Courses/CS160/Lecture-9-Stack-and-Queue\|Bài 9]], [[vi/Courses/CS160/Topic-9-Stacks-and-Queues\|Chủ đề 9]] |
| 10 | Binary file; ôn tập | `CS160_Week10a.pdf`, `CS160_Topic10_Updated.pdf` | [[vi/Courses/CS160/Lecture-10-Binary-Files\|Bài 10]], [[vi/Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats\|Chủ đề 10]], [[vi/Courses/CS160/Exam-Preparation\|Ôn thi]] |
| — | Số dấu phẩy động IEEE 754 (slide bổ trợ) | `week 3-float.pdf` | [[vi/Courses/CS160/Lecture-1-4-Floating-Point-IEEE754\|Bài 1.4]] |

*(Ghi chú: tệp `BN-Analysis and Examples.pdf` trong thư mục slide là bài tập Bayesian networks của môn khác nên được loại trừ.)*

## Ghi chú bài giảng

### Loạt bài tuần nền tảng (`CS160_Week*` & `week 3-float`)

- [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Bài 1.1 — Giới thiệu Hệ thống máy tính, Bộ nhớ và Lưu trữ]]
- [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Bài 1.2 — Khái niệm lập trình, Thuật toán và Chương trình C++ đầu tiên]]
- [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3 — Tổng quan C++, Biến, Kiểu dữ liệu và Nhập xuất cơ bản]]
- [[vi/Courses/CS160/Lecture-1-4-Floating-Point-IEEE754|Bài 1.4 — Biểu diễn số dấu phẩy động chuẩn IEEE 754]]
- [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Bài 2.1 — Nhập xuất chuẩn, Định dạng đầu ra và Tệp văn bản]]
- [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements|Bài 3.1 — Câu lệnh rẽ nhánh và Phong cách lập trình]]
- [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops|Bài 3.2 — Vòng lặp (while, do...while, for)]]
- [[vi/Courses/CS160/Lecture-4-Functions-and-Strings|Bài 4 — Hàm và Chuỗi ký tự]]
- [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5 — Mảng và Kiểu cấu trúc]]
- [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Bài 7.1 — Con trỏ và Bộ nhớ động]]
- [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Bài 7.2 — Mảng cấp phát động và Danh sách liên kết đơn]]
- [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Bài 8 — Danh sách liên kết: Đơn, Đôi và Vòng]]
- [[vi/Courses/CS160/Lecture-9-Stack-and-Queue|Bài 9 — Ngăn xếp và Hàng đợi]]
- [[vi/Courses/CS160/Lecture-10-Binary-Files|Bài 10 — Tệp nhị phân trong C++]]

### Loạt chủ đề cập nhật (`Chủ đề 1` – `Chủ đề 10`)

- [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation|Chủ đề 1 — Giá trị, Kiểu dữ liệu, Nhập liệu và Biểu diễn]]
- [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Chủ đề 2 — Quyết định, Logic Boolean, Quy tắc chính sách và Kiểm thử]]
- [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Chủ đề 3 — Tính toán lặp: Vòng lặp, Bất biến, Điều kiện dừng và Chi phí]]
- [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Chủ đề 4 — Mảng và Dữ liệu đánh chỉ mục]]
- [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Chủ đề 5 — Chuỗi ký tự, Hàm và Hợp đồng giao diện]]
- [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Chủ đề 6 — Mảng động, Con trỏ, Vòng đời và Quyền sở hữu]]
- [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Chủ đề 7 — Danh sách liên kết và Bất biến cấu trúc]]
- [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Chủ đề 8 — Tệp văn bản, Luồng dữ liệu, Kiểm tra hợp lệ và Lưu trữ]]
- [[vi/Courses/CS160/Topic-9-Stacks-and-Queues|Chủ đề 9 — Ngăn xếp, Hàng đợi, Cấu trúc đơn điệu và BFS]]
- [[vi/Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats|Chủ đề 10 — Tệp nhị phân và Định dạng khả chuyển]]

## Bài tập và ví dụ có lời giải

Bài tập trên lớp, lời giải C++17 (đã biên dịch và chạy kiểm chứng bằng `g++ -std=c++17`) cùng mô phỏng Python chạy được nằm ngay trong từng ghi chú bài giảng. Lời giải phiếu lab, đồ án và đề thi không được xuất bản:

- Bài 1.1–1.4: quy đổi đơn vị ASCII/lưu trữ, mô phỏng hoán trang bộ nhớ ảo, chương trình đổi inch sang mm và giải mã bit IEEE 754 (`15213.0f`, phi chuẩn hóa, `NaN`, làm tròn chẵn).
- Bài 2.1–5: vết định dạng `<iomanip>`, lời giải mẫu tiền điện bậc thang EVN & thuế TNCN, cây quyết định Play Golf, vết vòng lặp `while`/`do...while`/`for`, vết ngăn xếp truyền tham trị/tham chiếu, bài tập C-string, xoay ma trận 2D và căn chỉnh `struct` / trợ giúp quản lý cửa hàng.
- Bài 7.1–10: mô hình ô nhớ RAM/little-endian, quản lý cửa hàng `DynItem` cấp phát động, thao tác danh sách liên kết đơn/có thứ tự/đôi/vòng (`search4X`, `removeAllXs2`, `findX`), vết `Stack`/`Queue` cài đặt bằng danh sách liên kết và mảng, cùng đọc/ghi nhị phân `Output.bin` / `FixedItem` và phân tích header BMP.
- Chủ đề 1–5: mất chính xác `double` tại $2^{53}$ & kiểm tra tràn số, bảng quyết định $2^n$ & kiểm thử MC/DC, cận vòng lặp điều hòa & bất biến Euclid/lũy thừa nhị phân, tìm kiếm nhị phân chặn dưới với phần tử trùng & nén mảng, và xử lý `npos` / bộ phân tích bản ghi cam kết trễ.
- Chủ đề 6–10: chứng minh thế năng nhân đôi dung lượng & sở hữu RAII, bất biến danh sách đơn/đôi/vòng & phát hiện chu trình Floyd, đọc tệp văn bản/EOF an toàn & thay thế tệp tạm, hàng đợi vòng tròn / cấu trúc đơn điệu / 0–1 BFS / phân tích khấu hao hai ngăn xếp, và varint chuẩn tắc / bản ghi nhị phân SCOR v1 / trộn ngoài giới hạn bộ nhớ.

## Ôn thi

Xem [[vi/Courses/CS160/Exam-Preparation|Ôn thi CS160]] để có danh sách kiểm tra, câu hỏi luyện tập kèm đáp án thu gọn và bảng công thức tra cứu nhanh.

## Tài liệu tham khảo

Giáo trình (đề cương §7):

- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

Tài liệu khác (đề cương §7): Bjarne Stroustrup, *The C++ Programming Language*; Trần Đan Thư và cộng sự, *Nhập môn lập trình*; Trần Đan Thư và cộng sự, *Kỹ thuật lập trình*.
