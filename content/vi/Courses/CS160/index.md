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
modified: 2026-12-09
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "98499c7f2ee3"
tags: [cs160, course]
publish: true
---

> [!info] Trạng thái
> Cấu trúc môn học lấy từ đề cương (`APCS_CS160_Course syllabus_2025.pdf`). Đã có ghi chú cho toàn bộ 23 bộ slide CS160 trong thư mục môn học (`CS160_Week*.pdf` và `CS160_Topic*_Updated.pdf`). Mới học lập trình? Hãy bắt đầu từ mục **Thứ tự đọc** bên dưới.

## Tổng quan môn học

CS160 giới thiệu cách giải quyết vấn đề bằng lập trình **C++** (đề cương §2). Môn học gồm các kiến thức nền tảng — kiểu dữ liệu, vòng lặp, nhập/xuất, cấu trúc điều khiển — và các cấu trúc phức tạp như struct, array và function. Sau đó môn học chuyển sang cấu trúc dữ liệu động: dynamically allocated array, linked list (đơn, đôi và vòng), stack và queue, cùng việc lưu dữ liệu vào text file và binary file. Sinh viên cũng luyện trình bày ý tưởng bằng tiếng Anh và làm việc nhóm.

## Mục tiêu học tập

Mục tiêu môn học (đề cương §3):

- **G1** — Làm việc độc lập hoặc phối hợp với các thành viên trong nhóm để giải quyết bài toán lập trình.
- **G2** — Phân biệt các thuật ngữ lập trình và diễn đạt ý tưởng bằng tiếng Anh.
- **G3** — Hiểu các cấu trúc cơ bản và phức tạp: nhập/xuất chuẩn, rẽ nhánh và lặp, function, string, array, struct, dynamically allocated array, linked list, stack, queue và file.
- **G4** — Viết chương trình C++ có tổ chức tốt, dùng các cấu trúc cơ bản và phức tạp để giải quyết vấn đề.

## Mục lục

Các chủ đề theo kế hoạch giảng dạy trong đề cương (§5). Thư mục môn học có hai loạt slide: các bài giảng theo tuần `CS160_Week*.pdf` (Tuần 1–10a) và các slide chủ đề cập nhật `CS160_Topic*_Updated.pdf` (Chủ đề 1–10). Việc ghép slide với chủ đề **dựa trên tên slide** là suy luận, đề cương không ghi rõ.

| # | Chủ đề (đề cương) | Slide tương ứng | Ghi chú |
| --- | --- | --- | --- |
| 1 | Nhập môn khoa học máy tính: giải quyết vấn đề, thuật toán, lập trình C++ (biến, câu lệnh, cấu trúc chương trình, nhập/xuất chuẩn) | `CS160_Week1.pdf`, `CS160_Week1b.pdf`, `CS160_Week2.pdf`, `CS160_Topic1_Updated.pdf` | [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms\|Bài 1.1]], [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation\|Bài 1.2]], [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics\|Bài 1.3]], [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation\|Chủ đề 1]] |
| 2 | Nhập và xuất: định dạng và text file | `CS160_Week2b.pdf`, `CS160_Topic8_Updated.pdf` | [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files\|Bài 2.1]], [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input\|Chủ đề 8]] |
| 3 | Rẽ nhánh (độ ưu tiên toán tử, if) và lặp (while, do…while, for) | `CS160_Week3a.pdf`, `CS160_Week3b.pdf`, `CS160_Topic2_Updated.pdf`, `CS160_Topic3_Updated.pdf` | [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements\|Bài 3.1]], [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops\|Bài 3.2]], [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic\|Chủ đề 2]], [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants\|Chủ đề 3]] |
| 4 | Function và structure | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic5_Updated.pdf` | [[vi/Courses/CS160/Lecture-4-Functions-and-Strings\|Bài 4]], [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs\|Bài 5]], [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Chủ đề 5]] |
| 5 | Chuỗi ký tự và array | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic4_Updated.pdf`, `CS160_Topic5_Updated.pdf` | [[vi/Courses/CS160/Lecture-4-Functions-and-Strings\|Bài 4]], [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs\|Bài 5]], [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Chủ đề 4]], [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Chủ đề 5]] |
| 6 | Array (tiếp theo); ôn tập giữa kỳ | `CS160_Topic4_Updated.pdf` | [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Chủ đề 4]] |
| 7 | Pointer và cấp phát bộ nhớ động | `CS160_Week7a.pdf`, `CS160_Week7b.pdf`, `CS160_Topic6_Updated.pdf` | [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory\|Bài 7.1]], [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Bài 7.2]], [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership\|Chủ đề 6]] |
| 8 | Linked list (đơn, đôi, vòng) | `CS160_Week7b.pdf`, `CS160_Week8.pdf`, `CS160_Topic7_Updated.pdf` | [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Bài 7.2]], [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular\|Bài 8]], [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants\|Chủ đề 7]] |
| 9 | Stack và queue | `CS160_Week9.pdf`, `CS160_Topic9_Updated.pdf` | [[vi/Courses/CS160/Lecture-9-Stack-and-Queue\|Bài 9]], [[vi/Courses/CS160/Topic-9-Stacks-and-Queues\|Chủ đề 9]] |
| 10 | Binary file; ôn tập | `CS160_Week10a.pdf`, `CS160_Topic10_Updated.pdf` | [[vi/Courses/CS160/Lecture-10-Binary-Files\|Bài 10]], [[vi/Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats\|Chủ đề 10]], [[vi/Courses/CS160/Exam-Preparation\|Ôn thi]] |


## Thứ tự đọc

Mới học lập trình? Hãy đọc theo thứ tự này. Các **bài giảng theo tuần** (Bài 1.1 … 10) bám theo slide được dạy trên lớp; hãy đọc chúng trước. Các ghi chú **Chủ đề** lấy từ bộ slide chủ đề cập nhật: chúng đi lại các ý tưởng đó với các điểm cốt lõi, phần khám phá và bài thực hành, nên hãy đọc mỗi chủ đề ngay sau bài giảng tương ứng. Việc ghép cặp được suy ra từ tên slide.

| Bước | Đọc trước | Sau đó | Bạn học được gì |
| --- | --- | --- | --- |
| 1 | [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms\|Bài 1.1]] → [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation\|1.2]] → [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics\|1.3]] | [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation\|Chủ đề 1]] | máy tính lưu dữ liệu thế nào; chương trình C++ đầu tiên; biến và kiểu dữ liệu |
| 2 | [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files\|Bài 2.1]] | — | nhập dữ liệu, định dạng đầu ra, tệp văn bản đơn giản |
| 3 | [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements\|Bài 3.1]] | [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic\|Chủ đề 2]] | ra quyết định với `if` và `switch` |
| 4 | [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops\|Bài 3.2]] | [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants\|Chủ đề 3]] | lặp lại công việc bằng vòng lặp |
| 5 | [[vi/Courses/CS160/Lecture-4-Functions-and-Strings\|Bài 4]] → [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs\|Bài 5]] | [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Chủ đề 4]] → [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Chủ đề 5]] | hàm, chuỗi, mảng và `struct` |
| 6 | [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory\|Bài 7.1]] → [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|7.2]] | [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership\|Chủ đề 6]] | con trỏ, `new`/`delete`, mảng động |
| 7 | [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular\|Bài 8]] | [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants\|Chủ đề 7]] | danh sách liên kết |
| 8 | — | [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input\|Chủ đề 8]] | quay lại tệp văn bản, giờ có kiểm tra dữ liệu nhập cẩn thận (dựa trên Bài 2.1) |
| 9 | [[vi/Courses/CS160/Lecture-9-Stack-and-Queue\|Bài 9]] | [[vi/Courses/CS160/Topic-9-Stacks-and-Queues\|Chủ đề 9]] | ngăn xếp và hàng đợi |
| 10 | [[vi/Courses/CS160/Lecture-10-Binary-Files\|Bài 10]] | [[vi/Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats\|Chủ đề 10]] | tệp nhị phân |
| 11 | [[vi/Courses/CS160/Exam-Preparation\|Ôn thi]] | | danh sách kiểm tra và câu hỏi luyện tập cho cả môn |

## Ghi chú bài giảng

### Bài giảng theo tuần (`CS160_Week*`)

- [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Bài 1.1 — Giới thiệu Hệ thống máy tính, Bộ nhớ và Lưu trữ]]
- [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Bài 1.2 — Khái niệm lập trình, Thuật toán và Chương trình C++ đầu tiên]]
- [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3 — Tổng quan C++, Biến, Kiểu dữ liệu và Nhập xuất cơ bản]]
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

### Chủ đề cập nhật (`CS160_Topic*_Updated`)

- [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation|Chủ đề 1 — Giá trị, Kiểu dữ liệu, Nhập liệu và Biểu diễn]]
- [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Chủ đề 2 — Quyết định, Logic Boolean, Quy tắc chính sách và Kiểm thử]]
- [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Chủ đề 3 — Tính toán lặp: Vòng lặp, Bất biến, Điều kiện dừng và Chi phí]]
- [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Chủ đề 4 — Mảng và Dữ liệu đánh chỉ mục]]
- [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Chủ đề 5 — Chuỗi ký tự, Hàm và Hợp đồng giao diện]]
- [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Chủ đề 6 — Mảng động, Con trỏ, Vòng đời và Quyền sở hữu]]
- [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Chủ đề 7 — Danh sách liên kết và Bất biến cấu trúc]]
- [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Chủ đề 8 — Tệp văn bản, Luồng dữ liệu, Kiểm tra hợp lệ và Lưu trữ]]
- [[vi/Courses/CS160/Topic-9-Stacks-and-Queues|Chủ đề 9 — Ngăn xếp và Hàng đợi]]
- [[vi/Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats|Chủ đề 10 — Tệp nhị phân và Định dạng khả chuyển]]

## Bài tập và ví dụ có lời giải

Mỗi ghi chú có các câu "Tự kiểm tra" ngắn, phần lần vết từng bước và lời giải cho các bài tập trong bài giảng, đặt trong các khối **Bổ sung** thu gọn. Mọi chương trình C++ trong ghi chú đều được biên dịch và chạy bằng `g++ -std=c++17`, và kết quả in ra là kết quả thật. Lời giải phiếu lab, đồ án và đề thi không được xuất bản.

## Ôn thi

Xem [[vi/Courses/CS160/Exam-Preparation|Ôn thi CS160]] để có danh sách kiểm tra, câu hỏi luyện tập kèm đáp án thu gọn và bảng tra cứu nhanh.

## Tài liệu tham khảo

Giáo trình (đề cương §7):

- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

Tài liệu khác (đề cương §7): Bjarne Stroustrup, *The C++ Programming Language*; Trần Đan Thư và cộng sự, *Nhập môn lập trình*; Trần Đan Thư và cộng sự, *Kỹ thuật lập trình*.
