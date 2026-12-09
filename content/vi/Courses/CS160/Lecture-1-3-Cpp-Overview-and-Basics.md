---
title: "Bài 1.3 — Tổng quan C++, Biến, Kiểu dữ liệu và Nhập xuất cơ bản (C++ Overview, Variables, Data Types, and Basic I/O)"
note_id: cs160-lecture-1-3
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.3"
order: 13
sources:
  - "CS160_Week2.pdf (slides 1–24)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "799e429a64c6"
tags: [cs160, cpp, basics, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week2.pdf` (*Week 2a: C++ Overview & Basic*). Ký hiệu **(S12)** chỉ slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code chạy được không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Bài 1.2]]: giải quyết vấn đề, thuật toán, biểu diễn nhị phân và mã hóa số nguyên/ký tự trong bộ nhớ.

## Tổng quan

Bài giảng này tương ứng với phần lập trình bằng C++ của Chủ đề 1 trong đề cương môn học (§5, suy luận từ tên slide *Week 2a: C++ Overview & Basic*). Chuyển từ các khái niệm lập trình tổng quát và biểu diễn dữ liệu nhị phân ở Bài 1.2 sang mã nguồn C++ cụ thể, bài giảng gồm ba phần nêu trong mục lục **(S1–S2)**:

1. **Tổng quan C/C++** — nguồn gốc lịch sử, cấu trúc chương trình, câu lệnh (statement), chú thích (comment), thư viện chuẩn và chỉ thị tiền xử lý (preprocessor directive).
2. **Cơ bản về C++** — khai báo/định nghĩa biến (variable), các kiểu dữ liệu nguyên thủy cùng kích thước byte và miền giá trị, quy tắc đặt tên định danh (identifier), phép gán, biểu thức (expression), toán tử (operator) và thứ tự ưu tiên.
3. **Nhập và xuất** — xuất ra luồng chuẩn với `std::cout` và nhập từ luồng chuẩn với `std::cin`, kết thúc bằng hai bài tập lập trình ứng dụng.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích mối liên hệ giữa C và C++ và mô tả các thành phần của một chương trình C++ cơ bản;
- phân biệt câu lệnh, khối lệnh (block), câu lệnh ghép (compound statement), chỉ thị tiền xử lý và chú thích;
- lựa chọn kiểu dữ liệu nguyên thủy phù hợp trong C++ (`short`, `int`, `long long`, `unsigned`, `float`, `double`, `char`, `bool`) dựa trên kích thước bộ nhớ và miền giá trị, đồng thời đặt tên biến hợp lệ và có ý nghĩa;
- thực hiện nhập/xuất chuẩn cơ bản bằng `std::cin >>` và `std::cout <<`;
- xây dựng biểu thức C++ dùng các toán tử số học, so sánh, logic, thao tác bit (bitwise), tăng/giảm, điều kiện ba ngôi (ternary) và phép gán theo đúng thứ tự ưu tiên;
- thiết kế và lần vết các chương trình C++ tuần tự đơn giản để đổi đơn vị, tính khoảng thời gian và tính tiền trả góp khoản vay.

## 1. Tổng quan về C và C++

### 1.1 Lịch sử và chuẩn hóa

Slide giới thiệu song song hai ngôn ngữ C và C++ **(S3)**:

- **C (1972)** — do **Dennis Ritchie** và **Brian Kernighan** phát triển; thiết kế đơn giản và tối giản, truy cập bộ nhớ mức thấp nhanh; ban đầu dùng để viết hệ điều hành **UNIX**; chuẩn hóa từ **C89** đến **C23**.
- **C++ (1983)** — do **Bjarne Stroustrup** tạo ra; bổ sung **lập trình hướng đối tượng (object-oriented programming)** trên nền C trong khi vẫn **tương thích phần lớn với C**; chuẩn hóa từ **C++98** đến **C++23**.

> [!note] Bổ sung (Supplementary) — tính tương thích với C và các chuẩn hiện đại
> Vì C++ kế thừa cú pháp, các kiểu nguyên thủy và cấu trúc điều khiển của C, nhiều cách viết hợp lệ của C (như chú thích `/* ... */` và các hàm toán học của C) xuất hiện xuyên suốt các chương trình C++ nhập môn. Tuy nhiên, C++ là một ngôn ngữ riêng với kiểm tra kiểu chặt hơn, có kiểu `bool` tích hợp sẵn, không gian tên (`std::`) và nhập/xuất theo luồng (`<iostream>`).

### 1.2 Cấu trúc chương trình, câu lệnh và chú thích

**Cấu trúc chương trình (S4).** Một tệp mã nguồn C++ nhiều thành phần thường được tổ chức gồm khai báo thư viện đầu tệp, khai báo biến toàn cục/nguyên mẫu hàm, hàm `main()` và phần cài đặt các hàm phụ trợ:

| Mã nguồn | Mô tả |
| --- | --- |
| `#include <iostream>`<br>`#include <math>` | Thêm các thư viện vào chương trình |
| `int inches, mm;`<br>`void calculateSum();` | Biến toàn cục (global variable)<br>Khai báo / nguyên mẫu hàm (function prototype) |
| `int main() { ... }` | Chương trình chính |
| `void calculateSum() { ... }` | Cài đặt hàm (function implementation) |

> [!note] Bổ sung (Supplementary) — tên tệp tiêu đề và `return 0;` trong `main()`
> Slide 4 viết `#include <math>` để minh họa việc nạp thư viện toán học; trong C++ chuẩn, tên header toán học là `<cmath>` (hoặc header tương thích C `<math.h>`). Ngoài ra, tuy `int main() { }` hợp lệ trong C++ vì khi chạy tới dấu ngoặc nhọn đóng của `main` chương trình ngầm trả về `0`, việc viết tường minh `return 0;` là thói quen tốt để báo kết thúc thành công cho hệ điều hành.

**Câu lệnh và khối lệnh (S5).**

- Một **câu lệnh (statement)** là một lệnh đơn để thực hiện một tác vụ và kết thúc bằng dấu chấm phẩy `;`.
- Trình biên dịch bỏ qua khoảng trắng thừa và các dòng trống.
- Một **khối lệnh (block of statements)** là dãy các câu lệnh liên quan được đặt trong cặp dấu ngoặc nhọn `{` và `}`.
- Một **câu lệnh ghép (compound statement)** chứa các câu lệnh hoặc khối lệnh lồng bên trong; bản thân `main()` là một câu lệnh ghép.

**Chú thích (Comment) (S6).** Chú thích là phần giải thích hoặc ghi chú đặt ở bất kỳ đâu trong chương trình; trình biên dịch bỏ qua hoàn toàn chú thích:

- **Chú thích kiểu C:** đặt trong cặp `/* ... */`.
- **Chú thích kiểu C++:** hỗ trợ `/* ... */` và chú thích một dòng bắt đầu bằng `//`.

```cpp
// =========================================
//   CS160 Programming Assignment #0
//   Purpose of this program is to convert
//   inches entered in by the user into
//   millimeters and display the results
// =========================================
```

### 1.3 Thư viện chuẩn và các hàm toán học của C

Bài giảng nhấn mạnh nguyên tắc **KISS** (*Keep It Simple and Stupid*) và việc tái sử dụng thư viện chuẩn qua `#include <library name>` **(S7)**. Slide 7 đối chiếu các thư viện C kinh điển với các thư viện C++ hiện đại:

| Thư viện C | Tiện ích | Thư viện C++ |
| --- | --- | --- |
| `<stdio.h>` | Luồng nhập và xuất (input/output streams). | `<iostream>`, `<fstream>` |
| `<math.h>` | Tính toán và hàm toán học. | — |
| `<string.h>` | Thao tác chuỗi ký tự. | `<string>`, `<algorithm>` |
| `<stdlib.h>` | Quản lý bộ nhớ, số ngẫu nhiên. | `<vector>`, `<memory>` |
| `<time.h>` | Thao tác thời gian. | `<chrono>` |
| `<ctype.h>` | Kiểm tra và chuyển đổi ký tự. | — |
| `<float.h>` | Số thực dấu phẩy động. | `<limits>` |
| `<stdbool.h>` | Kiểu logic Boolean. | — |

> [!note] Bổ sung (Supplementary) — tương ứng bên C++ cho các ô trống ở Slide 7
> Ở các ô để trống cột C++ trên Slide 7, C++ cung cấp `<cmath>` cho `<math.h>` và `<cctype>` cho `<ctype.h>` (đặt các hàm C trong namespace `std`), còn `bool` là từ khóa có sẵn trong C++ nên không cần thư viện tương đương `<stdbool.h>`.

**Thư viện toán học từ ngôn ngữ C (S8).** Slide 8 liệt kê các hàm toán học thông dụng cùng ví dụ sử dụng:

| Hàm | Mô tả | Ví dụ |
| --- | --- | --- |
| `sin`, `cos`, `tan`, `atan` | Lượng giác | `float x = sin(30 * 3.14 / 180);` |
| `log`, `log10`, `exp` | Logarit / hàm mũ | `float y = log(exp(5.0));` |
| `sqrt`, `cbrt` | Căn bậc hai / bậc ba | `float z = sqrt(2.0);` |
| `pow` | Lũy thừa | `float a = pow(2.0, 5);` |
| `floor`, `ceil`, `round` | Làm tròn | `float b = ceil(2.4);` |
| `abs`, `fabs` | Giá trị tuyệt đối | `float c = fabs(a);` |

> [!note] Bổ sung (Supplementary) — chi tiết về thư viện toán học
> - Các hàm lượng giác nhận góc theo đơn vị **radian**, vì thế Slide 8 đổi $30^\circ$ qua `30 * 3.14 / 180`.
> - `log` tính **logarit tự nhiên** ($\ln$), còn `log10` tính $\log_{10}$; do đó `log(exp(5.0))` cho kết quả `5.0`.
> - Trong `<cmath>`, `std::abs` được nạp chồng (overload) cho cả số nguyên và số thực dấu phẩy động, trong khi ở `<math.h>` của C thì `abs` dành cho `int` còn `fabs` dành cho số thực dấu phẩy động.

### 1.4 Chương trình C++ tối giản, chỉ thị tiền xử lý và chú thích

Slide 9 trình bày bộ khung tối giản của một chương trình C++ **(S9)**:

```cpp
#include <iostream>
// CS160 programming week 2
// Showing how to program in C++
int main()
{
}
```

**Chỉ thị tiền xử lý (Preprocessor directive) (S10).** Dòng `#include <iostream>` là một **chỉ thị tiền xử lý**. Trước khi quá trình biên dịch thực sự bắt đầu, `#include` sao chép nội dung của tệp tiêu đề được chỉ định (`iostream`) sao cho chương trình hoạt động như thể tệp đó được gõ ngay ở đầu tệp nguồn. Việc nạp `<iostream>` cho phép chương trình nhận dữ liệu từ bàn phím (**standard in**) và xuất dữ liệu ra màn hình (**standard out**).

> [!note] Bổ sung (Supplementary) — vị trí của tiền xử lý trong quy trình dịch chương trình
> Chỉ thị tiền xử lý bắt đầu bằng `#` và không kết thúc bằng dấu `;`. Quy trình tạo tệp thực thi diễn ra qua các bước logic sau trước khi chạy:
>
> ```mermaid
> flowchart LR
>     A["Source (.cpp) + Headers"] --> B["Preprocessor (#include)"]
>     B --> C["Compiler (syntax & type checks)"]
>     C --> D["Object code (.o)"]
>     D --> E["Linker (standard libraries)"]
>     E --> F["Executable program"]
> ```

**Chú thích một dòng và chú thích khối (S11).** Quay lại bộ khung ở Slide 9:

- Các dòng bắt đầu bằng `//` là **chú thích trên dòng (in-line comment)**: ngay khi gặp `//`, phần còn lại của dòng đó được xem là tài liệu mô tả.
- Dạng chú thích nhiều dòng (khối) đặt trong `/* ... */`:

```cpp
/* CS160 programming week 2
   Showing how to program in C++ */
```

## 2. Biến, kiểu dữ liệu và quy tắc đặt tên

### 2.1 Khai báo và định nghĩa biến

Slide 12 đưa ra ví dụ định nghĩa biến và bốn câu hỏi định hướng, rồi Slide 13 bắt đầu trả lời **(S12–S13)**:

```cpp
//Define variables
float inches, //to save # inches
      mm;     //to save the result
```

- **Biến (variable) là gì?** Biến **cấp phát bộ nhớ để lưu trữ dữ liệu** **(S13)**.
- **Biến được định nghĩa như thế nào?** Theo cú pháp `data_type variable_name;` **(S13)** (nhiều biến cùng kiểu có thể ngăn cách bởi dấu phẩy như `float inches, mm;`).
- **Kiểu dữ liệu (data type) là gì và vì sao nó quan trọng?** **(S12–S13)**
- **Ta có thể dùng những tên biến như thế nào?** **(S12–S13)**

> [!note] Bổ sung (Supplementary) — trả lời "Kiểu dữ liệu là gì và vì sao nó quan trọng?"
> Nhớ lại từ Bài 1.2 rằng bộ nhớ chỉ chứa các dãy bit thô. Một **kiểu dữ liệu** cho trình biên dịch biết ba điều:
> 1. **Số byte** bộ nhớ cần cấp phát cho biến (ví dụ 4 byte cho `int` so với 8 byte cho `double`).
> 2. **Cách diễn giải các bit đó** (số nguyên bù 2, số thực dấu phẩy động IEEE 754, ký tự ASCII, hay giá trị logic Boolean).
> 3. **Những phép toán nào được phép** thực hiện trên biến (chẳng hạn `%` chỉ dùng cho số nguyên, không dùng cho `float` hay `double`).

### 2.2 Các kiểu dữ liệu cơ bản

Slide 14 tổng kết các kiểu dữ liệu cơ bản trong C++, kích thước điển hình và miền giá trị của chúng **(S14)**:

| Kiểu dữ liệu | Mô tả | Kích thước | Miền giá trị |
| --- | --- | --- | --- |
| `int`, `long`<br>`unsigned int` | Số nguyên<br>(kích thước thường) | 4 bytes | `-2147483648.. 2147483647`<br>`0.. 4,294,967,295` |
| `long long`<br>`unsigned long long` | Số nguyên<br>(kích thước lớn) | 8 bytes | `–9,223,372,036,854,775,808.. 9,223,372,036,854,775,807`<br>`0..18,446,744,073,709,551,615` |
| `short`<br>`unsigned short` | Số nguyên<br>(kích thước nhỏ) | 2 bytes | `-32768..32767` |
| `float` | Số thực<br>(độ chính xác đơn) | 4 bytes | $\pm 3.4 \times 10^{38}$ (7 chữ số) |
| `double` | Số thực<br>(độ chính xác kép) | 8 bytes | $\pm 1.7 \times 10^{308}$ (15 chữ số) |
| `char` | Ký tự | 1 byte | `-128..127` |
| `bool` (C++) | Logic | 1 byte | `true`, `false` |

> [!note] Bổ sung (Supplementary) — công thức miền giá trị chính xác, `unsigned short` và lưu ý nền tảng
> - **Công thức miền số nguyên.** Với số nguyên có dấu biểu diễn bằng bù 2 dài $n$ bit ($n = 8 \times \text{bytes}$), miền giá trị là $[-2^{n-1},\; 2^{n-1} - 1]$; với số nguyên không dấu $n$ bit, miền là $[0,\; 2^n - 1]$. Do đó `unsigned short` (2 byte = 16 bit) có miền `0..65535` (ô `short` / `unsigned short` trên Slide 14 chưa ghi dòng này).
> - **Ký hiệu số thực trên Slide 14.** Slide 14 in `3.4E +- 10^38` và `1.7E +- 10^308`; về mặt toán học đây là $\pm 3.4 \times 10^{38}$ và $\pm 1.7 \times 10^{308}$ (độ chính xác tương ứng khoảng 7 và 15 chữ số thập phân có nghĩa).
> - **Kích thước phụ thuộc nền tảng.** Chuẩn C++ chỉ đảm bảo độ rộng tối thiểu (`short` $\ge 16$ bit, `int` $\ge 16$ bit, `long` $\ge 32$ bit, `long long` $\ge 64$ bit) chứ không cố định tuyệt đối. Trên Windows 64-bit (LLP64) `long` dài 4 byte, còn trên Linux/macOS 64-bit (LP64) `long` dài 8 byte; toán tử `sizeof(T)` trả về kích thước byte chính xác trên trình biên dịch bạn đang dùng.
> - **Tràn số có dấu và không dấu.** Vượt quá `unsigned int` sẽ quay vòng modulo $2^{32}$ trong C++, còn tràn số nguyên có dấu (`int` vượt quá `2147483647`) là **hành vi không xác định (undefined behavior)** trong C++.

### 2.3 Quy tắc đặt tên biến

Slide 15 liệt kê các quy tắc và khuyến nghị khi đặt tên định danh **(S15)**:

- **Ký tự được phép:** chữ hoa `A–Z`, chữ thường `a–z`, chữ số `0–9` và dấu gạch dưới `_`.
- **Ký tự đầu tiên:** phải bắt đầu bằng chữ cái (hoặc dấu gạch dưới, như `_letter_123` trên slide); **ký tự đầu tiên không được là chữ số**.
- **Tránh từ khóa của ngôn ngữ:**
  - Từ C: `int`, `float`, `char`, `void`, `if`, `else`, `while`, `do`, `return`, ...
  - Từ C++: `bool`, `true`, `false`, `new`, `delete`, `class`, ...
- **Nên đặt tên có ý nghĩa:** chọn tên mô tả rõ vai trò thay vì một chữ cái đơn lẻ.

Các ví dụ từ Slide 15 **(S15)**:

```cpp
int a, b;                    // Valid, not meaningful
float inches, milimeters;    // Valid, meaningful
char _letter_123;            // Valid, meaningful
int 123num, new;             // Invalid
```

> [!note] Bổ sung (Supplementary) — phân biệt hoa/thường và dấu gạch dưới ở đầu
> - Định danh trong C++ **phân biệt chữ hoa và chữ thường (case-sensitive)**: `inches`, `Inches` và `INCHES` là ba tên khác nhau.
> - Dù tên bắt đầu bằng `_` (như `_letter_123`) hợp lệ về mặt cú pháp, chuẩn C++ dành riêng các định danh bắt đầu bằng `__` hoặc `_` theo sau là chữ hoa (ví dụ `_Value`) cho trình biên dịch và thư viện chuẩn. Bắt đầu tên biến thông thường bằng chữ cái thường giúp tránh đụng độ ngoài ý muốn.

## 3. Nhập và xuất cơ bản

### 3.1 Hiển thị đầu ra với `std::cout`

Slide 16 giới thiệu xuất chuẩn **(S16)**:

```cpp
std::cout << "Message" << endl;
```

- `cout` đọc là **"see out"**.
- `<<` là **toán tử chèn (insertion operator)**.
- Hãy hình dung `<<` như một mũi tên chỉ về phía đích: thông điệp bên phải được gửi tới **thiết bị xuất** ở bên trái:

```text
output_device  <---  message in double quotes
```

> [!note] Bổ sung (Supplementary) — biên dịch `endl` và so sánh `std::endl` với `'\n'`
> Trong đoạn code trên Slide 16, `endl` cần tiền tố `std::` (`std::endl`) trừ khi đã khai báo `using namespace std;` hoặc `using std::endl;`. Cả `std::endl` lẫn `'\n'` đều xuống dòng mới, nhưng `std::endl` còn **đẩy (flush)** bộ đệm xuất ngay lập tức; trong vòng lặp in hàng nghìn dòng, dùng `'\n'` nhanh hơn rõ rệt.

### 3.2 Nhận đầu vào với `std::cin`

Slide 17 giới thiệu nhập chuẩn **(S17)**:

```cpp
std::cin >> inches;    //read the # inches
```

- `cin` đọc là **"see in"**.
- `>>` là **toán tử trích xuất (extraction operator)**.
- Hãy hình dung `>>` như một mũi tên cho thấy dữ liệu đi từ **thiết bị nhập** ở bên trái vào **biến trong bộ nhớ** ở bên phải:

```text
input_device  --->  variable_name
```

> [!example] Bổ sung (Supplementary) — chương trình hoàn chỉnh đổi inch sang milimet
> Kết hợp phần chú thích (S6), bộ khung chương trình (S9), khai báo biến (S12), xuất (S16), nhập (S17) và phép gán (S18) ta có một chương trình C++ hoàn chỉnh biên dịch được. Khi thay lệnh nhập tương tác `std::cin >> inches;` bằng giá trị thử cố định `10.0` (hoặc nhập `10` từ đầu vào chuẩn), chương trình in `10 in = 254 mm`:
>
> ```cpp
> #include <iostream>
>
> int main() {
>     double inches = 10.0; // For interactive input: std::cin >> inches;
>     double mm = 25.4 * inches;
>     std::cout << inches << " in = " << mm << " mm" << std::endl;
>     return 0;
> }
> ```

## 4. Phép gán, biểu thức và toán tử

### 4.1 Phép gán

Slide 18 minh họa câu lệnh gán **(S18)**:

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
```

- **Phép nhân bắt buộc phải có dấu sao `*`** — khác với toán học, không thể bỏ qua dấu nhân (`3x` phải viết là `3 * x` trong C++).
- **`=` là toán tử gán (assignment operator)** (không phải dấu bằng so sánh trong toán học): nó tính giá trị của biểu thức bên phải rồi lưu kết quả vào vùng nhớ của biến bên trái.

### 4.2 Biểu thức

Một **biểu thức (expression)** là một dãy hữu hạn các **toán tử (operator)** và **toán hạng (operand)**, ví dụ `a * (b - d) / (c + e)` **(S19)**:

- **Toán hạng:** biến hoặc hằng số.
- **Số ngôi của toán tử:**
  - **Một ngôi (Unary):** `<operator> a` $\to$ `!a`, `~b`, `++c`.
  - **Hai ngôi (Binary):** `a <operator> b` $\to$ `a + b`, `x >= y`.
  - **Điều kiện ba ngôi (Ternary):** `<condition> ? <true value> : <false value>`.
- Mọi biểu thức đều tính ra một giá trị kết quả ("residue value") **(S19)**.

### 4.3 Các phép toán cơ bản

Các slide 20–21 phân nhóm những toán tử cốt lõi của C++ **(S20–S21)**:

- **Số học (Arithmetic) (S20):** `+`, `-`, `*`, `/`, `%`.
  - Phép chia `/` phụ thuộc vào kiểu của toán hạng: chia nguyên cắt bỏ phần thập phân khi cả hai toán hạng đều là số nguyên, còn chia số thực giữ lại phần thập phân nếu ít nhất một toán hạng là số thực dấu phẩy động.
  - Phép chia lấy dư `%` (modulo) chỉ áp dụng **cho số nguyên**.
- **So sánh (Comparisons) (S20):** `>`, `<`, `>=`, `<=`, `==`, `!=`.
- **Logic (S20):** `!` (phủ định — not), `&&` (và — and), `||` (hoặc — or).
- **Thao tác bit (Bitwise) (S21):** `&` (and), `|` (or), `^` (xor), `~` (đảo bit — complement), `<<` (dịch trái — left shift), `>>` (dịch phải — right shift).
- **Tăng / giảm (Increment / decrement) (S21):** `++`, `--`, gồm **dạng tiền tố (prefix)** (`++x`) và **dạng hậu tố (postfix)** (`x++`).
- **Gán (Assignment) (S21):** `=`, và các toán tử **gán kết hợp (compound assignment)** `+=`, `-=`, `*=`, `/=` (tương tự với `%=`).

> [!note] Bổ sung (Supplementary) — hành vi quan trọng của các toán tử trong C++
> - **Chia nguyên và chia thực với `/`:** `7 / 2` cho `3` và `7 % 2` cho `1`, trong khi `7.0 / 2` cho `3.5`. Với số nguyên âm từ chuẩn C++11 trở đi, `/` cắt cụt về phía 0 (nên `-7 / 2 == -3` và `-7 % 2 == -1`, giữ đúng đồng nhất thức `(a / b) * b + (a % b) == a`).
> - **Tiền tố `++x` và hậu tố `x++`:** Tiền tố `++x` tăng `x` trước rồi trả về giá trị **mới**; hậu tố `x++` trả về giá trị **cũ** của `x` rồi mới tăng `x`.
> - **Logic `&&`, `||` và thao tác bit `&`, `|`:** Toán tử logic coi `0` là `false` và mọi giá trị khác 0 là `true`, trả về `bool` và có **đánh giá đoản mạch (short-circuit)** (dừng tính vế phải nếu vế trái đã đủ quyết định kết quả). Toán tử bitwise thao tác từng bit trên biểu diễn số nguyên và không đoản mạch.

### 4.4 Thứ tự ưu tiên toán tử

Slide 22 đưa ra bảng thứ tự ưu tiên 10 mức từ cao nhất (1) đến thấp nhất (10) khi lượng giá biểu thức **(S22)**:

| Thứ tự | Mô tả | Toán tử |
| --- | --- | --- |
| 1 | Số học một ngôi | `++`, `--`, `+`, `-` |
| 2 | Logic một ngôi | `!`, `~` |
| 3 | Số học hai ngôi | `*`, `/`, `%` |
| 4 | Số học hai ngôi | `+`, `-` |
| 5 | Dịch bit hai ngôi | `<<`, `>>` |
| 6 | So sánh hai ngôi | `>`, `<`, `==`, `!=` |
| 7 | Logic bit hai ngôi | `&`, `^`, `|` |
| 8 | Logic hai ngôi | `&&`, `||` |
| 9 | Điều kiện ba ngôi | `? :` |
| 10 | Phép gán | `=`, `+=`, `-=`, ... |

> [!note] Bổ sung (Supplementary) — chi tiết chuẩn C++ so với bảng rút gọn
> Slide 22 gộp bảng ưu tiên của C++ thành 10 bậc dễ nhớ. Khi viết các biểu thức phức tạp, cần lưu ý thêm các chi tiết theo chuẩn C++:
> - **Hậu tố vs. tiền tố `++`/`--`:** `x++`/`x--` hậu tố thực chất có độ ưu tiên cao hơn `++x`/`--x` tiền tố và các toán tử một ngôi `+`/`-`/`!`/`~` (chúng cùng một bậc trong chuẩn C++).
> - **Các bậc so sánh, bitwise và logic:** Chuẩn C++ đặt `<, <=, >, >=` ngay trên `==, !=`; tách riêng `&`, rồi `^`, rồi `|`; và đặt `&&` cao hơn `||`.
> - **Tính kết hợp (Associativity):** Đa số toán tử hai ngôi (số học, dịch bit, so sánh, bitwise, logic) kết hợp **từ trái sang phải** (`a - b - c` là `(a - b) - c`), còn toán tử một ngôi, `? :` và phép gán kết hợp **từ phải sang trái** (`a = b = 5` gán `b = 5` trước rồi `a = b`).
> - **Thực hành tốt:** Hãy dùng ngoặc tròn `(...)` bất cứ khi nào trộn lẫn toán tử bit, so sánh và logic để ý định luôn rõ ràng.

## 5. Bài tập trên lớp

### 5.1 Bài tập 1 — Khoảng cách giữa hai mốc thời gian

**Đề bài (S23).** Viết chương trình C++ tính khoảng cách tính bằng giây giữa hai mốc thời gian trong cùng một ngày, trong đó mỗi mốc thời gian có dạng `hour:minute:second`.

> [!example]- Bổ sung (Supplementary) — thuật toán và lời giải C++ mẫu (Bài tập 1)
> **Ý tưởng.** Đổi mỗi mốc thời gian $(h, m, s)$ về tổng số giây tính từ `00:00:00`:
>
> $$
> t = 3600h + 60m + s
> $$
>
> Khi đó khoảng cách tính bằng giây là $|t_2 - t_1|$ dùng `std::abs` trong `<cmath>`, nên kết quả luôn không âm bất kể mốc nào đứng trước.
>
> **Cài đặt C++ (đã kiểm chứng với `g++ -std=c++17`, ví dụ `08:30:15` và `10:15:05`):**
>
> ```cpp
> #include <cmath>
> #include <iostream>
>
> int main() {
>     int h1 = 8, m1 = 30, s1 = 15;
>     int h2 = 10, m2 = 15, s2 = 5;
>     // For interactive input: std::cin >> h1 >> m1 >> s1 >> h2 >> m2 >> s2;
>     int total1 = h1 * 3600 + m1 * 60 + s1;
>     int total2 = h2 * 3600 + m2 * 60 + s2;
>     int diff = std::abs(total2 - total1);
>     std::cout << "Distance in seconds: " << diff << std::endl;
>     return 0;
> }
> ```
>
> Kết quả: `Distance in seconds: 6290` (vì $(10 \cdot 3600 + 15 \cdot 60 + 5) - (8 \cdot 3600 + 30 \cdot 60 + 15) = 36905 - 30615 = 6290$ giây).

### 5.2 Bài tập 2 — Tính lãi suất vay ngân hàng

**Đề bài (S24).** Viết thuật toán và cài đặt bằng C++ một chương trình **Loan Interest Calculator**: cho biết số tiền vay, lãi suất mỗi năm và số tháng vay ngân hàng, hãy tính và in ra số tiền phải trả mỗi tháng cho ngân hàng nếu mỗi tháng trả đều nhau.

> [!example]- Bổ sung (Supplementary) — thuật toán và lời giải C++ mẫu (Bài tập 2)
> **Hai cách hiểu phổ biến.** Các bài toán ngân hàng thường dùng công thức **trả góp đều có ghép lãi hàng tháng (amortized equal monthly payment)**, dù bài tập nhập môn đôi khi tính theo **lãi đơn cố định (flat/simple interest)**:
>
> 1. **Trả góp đều chuẩn ngân hàng (amortized):** gọi số tiền gốc là $P$, lãi suất tháng $r = \frac{\text{annual\_rate\_pct}}{100 \times 12}$ và số tháng $n$. Nếu $r = 0$, số tiền mỗi tháng là $P / n$; ngược lại:
>
> $$
> M = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}
> $$
>
> 2. **Lãi đơn cố định:** tổng số tiền phải trả là $P \left(1 + \frac{\text{annual\_rate\_pct}}{100} \cdot \frac{n}{12}\right)$, chia đều cho $n$ tháng.
>
> **Thuật toán:**
> 1. Đọc `principal`, `annual_rate_pct` và `months`.
> 2. Tính `r = (annual_rate_pct / 100.0) / 12.0`.
> 3. Dùng `std::pow(1.0 + r, months)` từ `<cmath>` để tính $M$ (xử lý riêng trường hợp `r == 0.0`).
> 4. In ra số tiền trả hàng tháng làm tròn hai chữ số thập phân.
>
> **Cài đặt C++ (đã kiểm chứng với `g++ -std=c++17`, $P = 10000$, lãi suất $12\%$/năm, $12$ tháng):**
>
> ```cpp
> #include <cmath>
> #include <iomanip>
> #include <iostream>
>
> int main() {
>     double principal = 10000.0;
>     double annual_rate_pct = 12.0; // 12% per year
>     int months = 12;
>
>     double r = (annual_rate_pct / 100.0) / 12.0; // monthly rate
>     double monthly_amortized = 0.0;
>     if (r == 0.0) {
>         monthly_amortized = principal / months;
>     } else {
>         double factor = std::pow(1.0 + r, months);
>         monthly_amortized = principal * (r * factor) / (factor - 1.0);
>     }
>
>     // Flat (simple) interest model
>     double total_simple = principal * (1.0 + (annual_rate_pct / 100.0) * (months / 12.0));
>     double monthly_simple = total_simple / months;
>
>     std::cout << std::fixed << std::setprecision(2);
>     std::cout << "Monthly (amortized): " << monthly_amortized << "\n";
>     std::cout << "Monthly (simple):    " << monthly_simple << "\n";
>     return 0;
> }
> ```
>
> Kết quả: `Monthly (amortized): 888.49` và `Monthly (simple):    933.33`.

## 6. Bổ sung — Kiểm chứng C++ và mô phỏng bằng Python

> [!note] Bổ sung (Supplementary) — kiểm chứng kích thước kiểu dữ liệu, toán tử và tràn số
> Chương trình C++ dưới đây kiểm chứng `sizeof`, `std::numeric_limits`, chia nguyên so với chia thực, `++` tiền tố so với hậu tố, và độ ưu tiên toán tử (`g++ -std=c++17`):
>
> ```cpp
> #include <iostream>
> #include <limits>
>
> int main() {
>     std::cout << "sizeof(short)=" << sizeof(short)
>               << ", sizeof(int)=" << sizeof(int)
>               << ", sizeof(long long)=" << sizeof(long long) << "\n";
>     std::cout << "sizeof(float)=" << sizeof(float)
>               << ", sizeof(double)=" << sizeof(double)
>               << ", sizeof(char)=" << sizeof(char)
>               << ", sizeof(bool)=" << sizeof(bool) << "\n";
>     std::cout << "int range: " << std::numeric_limits<int>::min()
>               << " .. " << std::numeric_limits<int>::max() << "\n";
>
>     // Integer vs. floating-point division
>     std::cout << "7 / 2 = " << (7 / 2) << ", 7 % 2 = " << (7 % 2)
>               << ", 7.0 / 2 = " << (7.0 / 2) << "\n";
>
>     // Prefix vs. postfix increment
>     int a = 5, b = 5;
>     int p = ++a; // a becomes 6, then p = 6
>     int q = b++; // q = 5, then b becomes 6
>     std::cout << "prefix: p=" << p << ", a=" << a
>               << " | postfix: q=" << q << ", b=" << b << "\n";
>
>     // Precedence: * before +
>     std::cout << "2 + 3 * 4 = " << (2 + 3 * 4)
>               << ", (2 + 3) * 4 = " << ((2 + 3) * 4) << "\n";
>     return 0;
> }
> ```
>
> Vì số nguyên trong Python có độ chính xác tùy ý và phép `//` của Python làm tròn xuống (floor division) thay vì cắt cụt về 0, đoạn mã Python chỉ dùng thư viện chuẩn dưới đây mô phỏng rõ ràng miền giá trị/quay vòng theo độ rộng bit cố định, phép chia nguyên của C++, và thứ tự ưu tiên ở Slide 22:

```python
def int_range(bits, signed=True):
    if signed:
        return -(1 << (bits - 1)), (1 << (bits - 1)) - 1
    return 0, (1 << bits) - 1


def wrap_unsigned(val, bits):
    return val & ((1 << bits) - 1)


def wrap_signed(val, bits):
    u = wrap_unsigned(val, bits)
    sign_bit = 1 << (bits - 1)
    return u - (1 << bits) if (u & sign_bit) else u


def cpp_int_div(a, b):
    q = int(a / b)  # truncates toward zero in C++11+
    r = a - q * b   # satisfies (a / b) * b + a % b == a
    return q, r


for bits in (16, 32, 64):
    s_lo, s_hi = int_range(bits, signed=True)
    u_lo, u_hi = int_range(bits, signed=False)
    print(f"{bits}-bit signed: [{s_lo}, {s_hi}] | unsigned: [{u_lo}, {u_hi}]")

print("32-bit unsigned wrap 4294967295 + 1 ->", wrap_unsigned(4294967295 + 1, 32))
print("32-bit two's-complement wrap 2147483647 + 1 ->", wrap_signed(2147483647 + 1, 32))

for a, b in ((7, 2), (-7, 2), (7, -2)):
    q, r = cpp_int_div(a, b)
    print(f"C++ {a}/{b}={q}, {a}%{b}={r} | Python {a}//{b}={a//b}, {a}%{b}={a%b} | float={a/b}")

# Precedence check matching Slide 22: * before +, + before <<, << before <, < before &&
expr_val = (2 + 3 * 4) << 1
cmp_val = (1 + 2 < 4) and (5 > 3)
print("2 + 3 * 4 << 1 =", expr_val, "| 1 + 2 < 4 && 5 > 3 =", cmp_val)
# 16-bit signed: [-32768, 32767] | unsigned: [0, 65535]
# 32-bit signed: [-2147483648, 2147483647] | unsigned: [0, 4294967295]
# 64-bit signed: [-9223372036854775808, 9223372036854775807] | unsigned: [0, 18446744073709551615]
# 32-bit unsigned wrap 4294967295 + 1 -> 0
# 32-bit two's-complement wrap 2147483647 + 1 -> -2147483648
# C++ 7/2=3, 7%2=1 | Python 7//2=3, 7%2=1 | float=3.5
# C++ -7/2=-3, -7%2=-1 | Python -7//2=-4, -7%2=1 | float=-3.5
# C++ 7/-2=-3, 7%-2=1 | Python 7//-2=-4, 7%-2=-1 | float=-3.5
# 2 + 3 * 4 << 1 = 28 | 1 + 2 < 4 && 5 > 3 = True
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **`=` khác với `==`.** `=` là phép gán (chép giá trị bên phải vào biến bên trái), còn `==` là phép so sánh bằng. Viết `if (x = 5)` sẽ gán `5` cho `x` chứ không phải so sánh!
- **Chia nguyên `/` khác với chia số thực.** `5 / 2` trong C++ bằng `2`, không phải `2.5`, vì cả hai toán hạng đều là `int`. Ít nhất một toán hạng phải là số thực dấu phẩy động (ví dụ `5.0 / 2` hoặc `static_cast<double>(a) / b`). Ngoài ra, `%` chỉ hợp lệ với kiểu nguyên.
- **Logic `&&`, `||`, `!` khác với thao tác bit `&`, `|`, `~`.** `5 && 2` cho kết quả `true` (`1`), trong khi `5 & 2` tính theo từng bit `0101 & 0010 = 0000` (`0`).
- **Chiều của `<<` và `>>`.** Trong nhập/xuất, `std::cout << x` chèn `x` vào luồng xuất (dòng dữ liệu từ phải sang trái) còn `std::cin >> x` trích dữ liệu từ luồng nhập vào `x` (dòng dữ liệu từ trái sang phải). Khi dùng với số nguyên, `<<` và `>>` mang nghĩa dịch bit trái và dịch bit phải.
- **Tiền tố `++x` khác với hậu tố `x++`.** Cả hai đều tăng `x` thêm `1`, nhưng `++x` trả về giá trị sau khi tăng còn `x++` trả về giá trị trước khi tăng.
- **Quên `std::` hoặc `#include`.** Dùng `cout`, `cin`, `endl` hay `sqrt` mà không có `std::` (hoặc `using namespace std;`) hoặc quên nạp `<iostream>` / `<cmath>` sẽ gây lỗi biên dịch.
- **Nhân ngầm (implicit multiplication).** Viết `3x` hay `2(a + b)` là lỗi cú pháp trong C++; luôn phải viết `3 * x` và `2 * (a + b)`.

## Tóm tắt

- **C (1972)** và **C++ (1983)** chia sẻ cú pháp, hiệu năng mức thấp và hệ thống thư viện chuẩn; C++ bổ sung OOP, nhập/xuất theo luồng (`<iostream>`), kiểu `bool` và các header hiện đại.
- Một chương trình C++ gồm chỉ thị tiền xử lý `#include`, các khai báo, hàm `main()`, các câu lệnh kết thúc bằng `;`, các khối `{ ... }` và chú thích `//` hoặc `/* ... */`.
- Biến cấp phát bộ nhớ có kiểu (`short`, `int`, `long long`, `unsigned`, `float`, `double`, `char`, `bool`); tên định danh dùng chữ cái, chữ số và `_`, không được bắt đầu bằng chữ số và không được trùng từ khóa.
- Xuất chuẩn dùng `std::cout << ...;` (insertion) và nhập chuẩn dùng `std::cin >> ...;` (extraction).
- Biểu thức kết hợp toán hạng và toán tử (một ngôi, hai ngôi, ba ngôi) thuộc các nhóm số học, so sánh, logic, bitwise, tăng/giảm và gán, tuân theo thứ tự ưu tiên toán tử.

## Câu hỏi ôn tập

1. Ai là tác giả của C và C++, vào những năm nào, và C++ đã bổ sung mô hình lập trình quan trọng nào vào C?
2. Vì sao `#include <iostream>` không kết thúc bằng dấu chấm phẩy `;`, và bộ tiền xử lý làm gì với dòng này?
3. Trên Slide 14, các kiểu `short`, `int`, `long long`, `float`, `double`, `char` và `bool` thường chiếm bao nhiêu byte, và miền giá trị có dấu của `short` và `int` là gì?
4. Trong các tên biến sau, tên nào hợp lệ, không hợp lệ, hay hợp lệ nhưng chưa có ý nghĩa, và vì sao: `total_mm`, `2ndValue`, `class`, `_count`, `x`?
5. Sự khác nhau giữa `<<` trong `std::cout << x` và `>>` trong `std::cin >> x` là gì?
6. Hãy tính `7 / 2`, `7.0 / 2` và `7 % 2` trong C++. Vì sao `7.5 % 2` bị trình biên dịch từ chối?
7. Lần vết đoạn code `int x = 5; int y = x++; int z = ++x;` — giá trị cuối cùng của `x`, `y` và `z` là bao nhiêu?
8. Dựa theo bảng ưu tiên ở Slide 22, biểu thức `1 + 2 * 3 << 1` được nhóm ngoặc và tính giá trị như thế nào?

> [!question]- Đáp án ngắn
> 1. C được phát triển năm 1972 bởi Dennis Ritchie và Brian Kernighan; C++ được tạo năm 1983 bởi Bjarne Stroustrup, bổ sung lập trình hướng đối tượng trong khi vẫn tương thích phần lớn với C.
> 2. Đó là chỉ thị tiền xử lý chứ không phải câu lệnh C++; trước khi biên dịch, `#include` chép nội dung của tệp tiêu đề `iostream` vào đơn vị dịch.
> 3. `short`: 2 byte (`-32768..32767`); `int`: 4 byte (`-2147483648..2147483647`); `long long`: 8 byte; `float`: 4 byte; `double`: 8 byte; `char`: 1 byte; `bool`: 1 byte.
> 4. `total_mm` hợp lệ và có ý nghĩa; `2ndValue` không hợp lệ (bắt đầu bằng chữ số); `class` không hợp lệ (từ khóa C++); `_count` hợp lệ (dù dấu gạch dưới ở đầu không được khuyến khích trong code người dùng); `x` hợp lệ nhưng thiếu ý nghĩa.
> 5. `<<` là toán tử chèn gửi dữ liệu vào luồng xuất (`cout`); `>>` là toán tử trích xuất đọc dữ liệu từ luồng nhập (`cin`) vào biến.
> 6. `7 / 2 == 3`, `7.0 / 2 == 3.5` và `7 % 2 == 1`. Toán tử `%` chỉ định nghĩa cho toán hạng nguyên nên `7.5 % 2` là lỗi biên dịch.
> 7. `y` nhận `5` (`x` thành `6`), sau đó `x` thành `7` và `z` nhận `7`. Kết quả cuối: `x = 7, y = 5, z = 7`.
> 8. `*` (mức 3) ưu tiên hơn `+` (mức 4), và `+` ưu tiên hơn `<<` (mức 5): `((1 + (2 * 3)) << 1) = (7 << 1) = 14`.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week2.pdf` (*Week 2a: C++ Overview & Basic*, 10/2025, `dbtien – Introduction to CS`; tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan và §7 References (riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS (nêu trong đề cương §7) — Chương 2–3 trình bày cấu trúc chương trình C++, `cout`/`cin`, các kiểu số nguyên/số thực và toán tử số học.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley (nêu trong đề cương §7) — Chương 1–2 trình bày kiến thức cơ bản về C++, biến, biểu thức và nhập/xuất console.

Bài trước: [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Bài 1.2]] · Môn học: [[vi/Courses/CS160/index|CS160]]
