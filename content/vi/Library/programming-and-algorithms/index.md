---
title: Programming & Algorithmic Thinking — Lập trình và tư duy thuật toán
note_id: subject-programming-and-algorithms
lang: vi
type: subject
sources:
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 2079cc53a084
tags:
  - programming-and-algorithms
  - course
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Trạng thái
> Cấu trúc môn học lấy từ đề cương (`Programming & Algorithmic Thinking syllabus (local source)`). Đã có ghi chú cho toàn bộ 23 bộ slide Programming & Algorithmic Thinking trong thư mục môn học (`Programming: weekly slides * (local source)` và `Programming: topic *, updated (local source)`). Mới học lập trình? Hãy bắt đầu từ mục **Thứ tự đọc** bên dưới.

## Tổng quan môn học

Programming & Algorithmic Thinking giới thiệu cách giải quyết vấn đề bằng lập trình **C++** (đề cương §2). Môn học gồm các kiến thức nền tảng — kiểu dữ liệu, vòng lặp, nhập/xuất, cấu trúc điều khiển — và các cấu trúc phức tạp như struct, array và function. Sau đó môn học chuyển sang cấu trúc dữ liệu động: dynamically allocated array, linked list (đơn, đôi và vòng), stack và queue, cùng việc lưu dữ liệu vào text file và binary file. Sinh viên cũng luyện trình bày ý tưởng bằng tiếng Anh và làm việc nhóm.

## Mục tiêu học tập

Mục tiêu môn học (đề cương §3):

- **G1** — Làm việc độc lập hoặc phối hợp với các thành viên trong nhóm để giải quyết bài toán lập trình.
- **G2** — Phân biệt các thuật ngữ lập trình và diễn đạt ý tưởng bằng tiếng Anh.
- **G3** — Hiểu các cấu trúc cơ bản và phức tạp: nhập/xuất chuẩn, rẽ nhánh và lặp, function, string, array, struct, dynamically allocated array, linked list, stack, queue và file.
- **G4** — Viết chương trình C++ có tổ chức tốt, dùng các cấu trúc cơ bản và phức tạp để giải quyết vấn đề.

## Mục lục

Các chủ đề theo kế hoạch giảng dạy trong đề cương (§5). Thư mục môn học có hai loạt slide: các bài giảng theo tuần `Programming: weekly slides * (local source)` (Tuần 1–10a) và các slide chủ đề cập nhật `Programming: topic *, updated (local source)` (Chủ đề 1–10). Việc ghép slide với chủ đề **dựa trên tên slide** là suy luận, đề cương không ghi rõ.

| # | Chủ đề (đề cương) | Slide tương ứng | Ghi chú |
| --- | --- | --- | --- |
| 1 | Nhập môn khoa học máy tính: giải quyết vấn đề, thuật toán, lập trình C++ (biến, câu lệnh, cấu trúc chương trình, nhập/xuất chuẩn) | `Programming: weekly slides 1 (local source)`, `Programming: weekly slides 1b (local source)`, `Programming: weekly slides 2 (local source)`, `Programming: topic 1, updated (local source)` | [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms\|Bài 1.1]], [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation\|Bài 1.2]], [[vi/Library/programming-and-algorithms/cpp-overview-and-basics\|Bài 1.3]], [[vi/Library/programming-and-algorithms/values-types-and-representation\|Chủ đề 1]] |
| 2 | Nhập và xuất: định dạng và text file | `Programming: weekly slides 2b (local source)`, `Programming: topic 8, updated (local source)` | [[vi/Library/programming-and-algorithms/io-formatting-and-text-files\|Bài 2.1]], [[vi/Library/programming-and-algorithms/text-files-and-robust-input\|Chủ đề 8]] |
| 3 | Rẽ nhánh (độ ưu tiên toán tử, if) và lặp (while, do…while, for) | `Programming: weekly slides 3a (local source)`, `Programming: weekly slides 3b (local source)`, `Programming: topic 2, updated (local source)`, `Programming: topic 3, updated (local source)` | [[vi/Library/programming-and-algorithms/conditional-statements\|Bài 3.1]], [[vi/Library/programming-and-algorithms/repetition-and-loops\|Bài 3.2]], [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic\|Chủ đề 2]], [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants\|Chủ đề 3]] |
| 4 | Function và structure | `Programming: weekly slides 4 (local source)`, `Programming: weekly slides 5 (local source)`, `Programming: topic 5, updated (local source)` | [[vi/Library/programming-and-algorithms/functions-and-strings\|Bài 4]], [[vi/Library/programming-and-algorithms/arrays-and-structs\|Bài 5]], [[vi/Library/programming-and-algorithms/strings-functions-and-contracts\|Chủ đề 5]] |
| 5 | Chuỗi ký tự và array | `Programming: weekly slides 4 (local source)`, `Programming: weekly slides 5 (local source)`, `Programming: topic 4, updated (local source)`, `Programming: topic 5, updated (local source)` | [[vi/Library/programming-and-algorithms/functions-and-strings\|Bài 4]], [[vi/Library/programming-and-algorithms/arrays-and-structs\|Bài 5]], [[vi/Library/programming-and-algorithms/arrays-and-indexed-data\|Chủ đề 4]], [[vi/Library/programming-and-algorithms/strings-functions-and-contracts\|Chủ đề 5]] |
| 6 | Array (tiếp theo); ôn tập giữa kỳ | `Programming: topic 4, updated (local source)` | [[vi/Library/programming-and-algorithms/arrays-and-indexed-data\|Chủ đề 4]] |
| 7 | Pointer và cấp phát bộ nhớ động | `Programming: weekly slides 7a (local source)`, `Programming: weekly slides 7b (local source)`, `Programming: topic 6, updated (local source)` | [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory\|Bài 7.1]], [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|Bài 7.2]], [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|Chủ đề 6]] |
| 8 | Linked list (đơn, đôi, vòng) | `Programming: weekly slides 7b (local source)`, `Programming: weekly slides 8 (local source)`, `Programming: topic 7, updated (local source)` | [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|Bài 7.2]], [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular\|Bài 8]], [[vi/Library/programming-and-algorithms/linked-lists-and-invariants\|Chủ đề 7]] |
| 9 | Stack và queue | `Programming: weekly slides 9 (local source)`, `Programming: topic 9, updated (local source)` | [[vi/Library/programming-and-algorithms/stack-and-queue\|Bài 9]], [[vi/Library/programming-and-algorithms/stacks-and-queues\|Chủ đề 9]] |
| 10 | Binary file; ôn tập | `Programming: weekly slides 10a (local source)`, `Programming: topic 10, updated (local source)` | [[vi/Library/programming-and-algorithms/binary-files\|Bài 10]], [[vi/Library/programming-and-algorithms/binary-files-and-portable-formats\|Chủ đề 10]], [[vi/Library/programming-and-algorithms/study-review\|Ôn thi]] |


## Thứ tự đọc

Mới học lập trình? Hãy đọc theo thứ tự này. Các **bài giảng theo tuần** (Bài 1.1 … 10) bám theo slide được dạy trên lớp; hãy đọc chúng trước. Các ghi chú **Chủ đề** lấy từ bộ slide chủ đề cập nhật: chúng đi lại các ý tưởng đó với các điểm cốt lõi, phần khám phá và bài thực hành, nên hãy đọc mỗi chủ đề ngay sau bài giảng tương ứng. Việc ghép cặp được suy ra từ tên slide.

| Bước | Đọc trước | Sau đó | Bạn học được gì |
| --- | --- | --- | --- |
| 1 | [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms\|Bài 1.1]] → [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation\|1.2]] → [[vi/Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]] | [[vi/Library/programming-and-algorithms/values-types-and-representation\|Chủ đề 1]] | máy tính lưu dữ liệu thế nào; chương trình C++ đầu tiên; biến và kiểu dữ liệu |
| 2 | [[vi/Library/programming-and-algorithms/io-formatting-and-text-files\|Bài 2.1]] | — | nhập dữ liệu, định dạng đầu ra, tệp văn bản đơn giản |
| 3 | [[vi/Library/programming-and-algorithms/conditional-statements\|Bài 3.1]] | [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic\|Chủ đề 2]] | ra quyết định với `if` và `switch` |
| 4 | [[vi/Library/programming-and-algorithms/repetition-and-loops\|Bài 3.2]] | [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants\|Chủ đề 3]] | lặp lại công việc bằng vòng lặp |
| 5 | [[vi/Library/programming-and-algorithms/functions-and-strings\|Bài 4]] → [[vi/Library/programming-and-algorithms/arrays-and-structs\|Bài 5]] | [[vi/Library/programming-and-algorithms/arrays-and-indexed-data\|Chủ đề 4]] → [[vi/Library/programming-and-algorithms/strings-functions-and-contracts\|Chủ đề 5]] | hàm, chuỗi, mảng và `struct` |
| 6 | [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory\|Bài 7.1]] → [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|7.2]] | [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|Chủ đề 6]] | con trỏ, `new`/`delete`, mảng động |
| 7 | [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular\|Bài 8]] | [[vi/Library/programming-and-algorithms/linked-lists-and-invariants\|Chủ đề 7]] | danh sách liên kết |
| 8 | — | [[vi/Library/programming-and-algorithms/text-files-and-robust-input\|Chủ đề 8]] | quay lại tệp văn bản, giờ có kiểm tra dữ liệu nhập cẩn thận (dựa trên Bài 2.1) |
| 9 | [[vi/Library/programming-and-algorithms/stack-and-queue\|Bài 9]] | [[vi/Library/programming-and-algorithms/stacks-and-queues\|Chủ đề 9]] | ngăn xếp và hàng đợi |
| 10 | [[vi/Library/programming-and-algorithms/binary-files\|Bài 10]] | [[vi/Library/programming-and-algorithms/binary-files-and-portable-formats\|Chủ đề 10]] | tệp nhị phân |
| 11 | [[vi/Library/programming-and-algorithms/study-review\|Ôn thi]] | | danh sách kiểm tra và câu hỏi luyện tập cho cả môn |

## Ghi chú bài giảng

### Bài giảng theo tuần (`SUBJECT-A_Week*`)

- [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms|Bài 1.1 — Giới thiệu Hệ thống máy tính, Bộ nhớ và Lưu trữ]]
- [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation|Bài 1.2 — Khái niệm lập trình, Thuật toán và Chương trình C++ đầu tiên]]
- [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3 — Tổng quan C++, Biến, Kiểu dữ liệu và Nhập xuất cơ bản]]
- [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1 — Nhập xuất chuẩn, Định dạng đầu ra và Tệp văn bản]]
- [[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1 — Câu lệnh rẽ nhánh và Phong cách lập trình]]
- [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2 — Vòng lặp (while, do...while, for)]]
- [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4 — Hàm và Chuỗi ký tự]]
- [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5 — Mảng và Kiểu cấu trúc]]
- [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1 — Con trỏ và Bộ nhớ động]]
- [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2 — Mảng cấp phát động và Danh sách liên kết đơn]]
- [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular|Bài 8 — Danh sách liên kết: Đơn, Đôi và Vòng]]
- [[vi/Library/programming-and-algorithms/stack-and-queue|Bài 9 — Ngăn xếp và Hàng đợi]]
- [[vi/Library/programming-and-algorithms/binary-files|Bài 10 — Tệp nhị phân trong C++]]

### Chủ đề cập nhật (`SUBJECT-A_Topic*_Updated`)

- [[vi/Library/programming-and-algorithms/values-types-and-representation|Chủ đề 1 — Giá trị, Kiểu dữ liệu, Nhập liệu và Biểu diễn]]
- [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic|Chủ đề 2 — Quyết định, Logic Boolean, Quy tắc chính sách và Kiểm thử]]
- [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants|Chủ đề 3 — Tính toán lặp: Vòng lặp, Bất biến, Điều kiện dừng và Chi phí]]
- [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Chủ đề 4 — Mảng và Dữ liệu đánh chỉ mục]]
- [[vi/Library/programming-and-algorithms/strings-functions-and-contracts|Chủ đề 5 — Chuỗi ký tự, Hàm và Hợp đồng giao diện]]
- [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Chủ đề 6 — Mảng động, Con trỏ, Vòng đời và Quyền sở hữu]]
- [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Chủ đề 7 — Danh sách liên kết và Bất biến cấu trúc]]
- [[vi/Library/programming-and-algorithms/text-files-and-robust-input|Chủ đề 8 — Tệp văn bản, Luồng dữ liệu, Kiểm tra hợp lệ và Lưu trữ]]
- [[vi/Library/programming-and-algorithms/stacks-and-queues|Chủ đề 9 — Ngăn xếp và Hàng đợi]]
- [[vi/Library/programming-and-algorithms/binary-files-and-portable-formats|Chủ đề 10 — Tệp nhị phân và Định dạng khả chuyển]]

## Bài tập và ví dụ có lời giải

Mỗi ghi chú có các câu "Tự kiểm tra" ngắn, phần lần vết từng bước và lời giải cho các bài tập trong bài giảng, đặt trong các khối **Bổ sung** thu gọn. Mọi chương trình C++ trong ghi chú đều được biên dịch và chạy bằng `g++ -std=c++17`, và kết quả in ra là kết quả thật. Lời giải phiếu lab, đồ án và đề thi không được xuất bản.

## Ôn thi

Xem [[vi/Library/programming-and-algorithms/study-review|Ôn thi Programming & Algorithmic Thinking]] để có danh sách kiểm tra, câu hỏi luyện tập kèm đáp án thu gọn và bảng tra cứu nhanh.

## Tài liệu tham khảo

Giáo trình (đề cương §7):

- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

Tài liệu khác (đề cương §7): Bjarne Stroustrup, *The C++ Programming Language*; Trần Đan Thư và cộng sự, *Nhập môn lập trình*; Trần Đan Thư và cộng sự, *Kỹ thuật lập trình*.
