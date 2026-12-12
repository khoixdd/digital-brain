---
title: Bài 1.3 — Tổng quan C++, Biến, Kiểu dữ liệu và Nhập xuất cơ bản (C++ Overview, Variables, Data Types, and Basic I/O)
note_id: programming-and-algorithms-cpp-overview-and-basics
lang: vi
type: article
order: 13
sources:
  - "Programming: weekly slides 2 (local source) (slides 1–24)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 7983392321c8
tags:
  - programming-and-algorithms
  - cpp
  - basics
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 2 (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. Các khối **Tìm hiểu thêm (Going further)** là tùy chọn.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17` trên Linux 64-bit; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Ở [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation|Bài 1.2]], bạn đã đọc một chương trình hoàn chỉnh đổi inch sang milimét. Bài này giải thích **từng phần của nó**: một chương trình C++ được tổ chức thế nào, biến và kiểu dữ liệu là gì, nhập xuất hoạt động ra sao, và C++ tính toán biểu thức theo thứ tự nào. Học xong bài này, bạn tự viết được các chương trình nhỏ.

Bài giảng gồm ba phần:

1. C và C++ ra đời thế nào, và một chương trình được tổ chức ra sao (S3–S11);
2. biến, kiểu dữ liệu và cách đặt tên (S12–S15);
3. nhập, xuất, biểu thức và toán tử (S16–S24).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation|Bài 1.2]], đặc biệt là chương trình đổi inch sang milimét.

## 1. C, C++ và hình dạng của một chương trình

### 1.1 Một chút lịch sử

- **C** (1972) do Dennis Ritchie và Brian Kernighan tạo ra. Nó đơn giản và gọn nhẹ, chạy nhanh, và cho truy cập bộ nhớ ở mức thấp; nó được dùng để viết hệ điều hành UNIX. Các chuẩn của nó đi từ C89 tới C23 (S3).
- **C++** (1983) do Bjarne Stroustrup tạo ra. Nó bổ sung **lập trình hướng đối tượng** vào C và gần như tương thích với C. Các chuẩn của nó đi từ C++98 tới C++23 (S3).

### 1.2 Một chương trình được tổ chức thế nào

Một tệp mã nguồn C++ thường được sắp xếp như sau (S4):

```cpp
#include <iostream>        // adding libraries to the program
#include <cmath>
int inches, mm;            // global variables
void calculateSum();       // function declaration (prototype)
int main()                 // the main program
{
}
void calculateSum()        // function implementation
{
}
```

(Slide viết `#include <math>`; tên thật của thư viện toán trong C++ là `<cmath>`.) Các hàm như `calculateSum` sẽ học ở Bài 4; tạm thời, mọi thứ đều nằm trong `main`.

**Câu lệnh (statement)** (S5):

- một **câu lệnh** là một lệnh đơn làm một việc, và nó **kết thúc bằng dấu chấm phẩy `;`**;
- trình biên dịch **bỏ qua khoảng trắng và dòng trống**, nên bạn có thể trình bày code cho dễ đọc;
- một **khối (block)** là một dãy câu lệnh liên quan, đặt trong cặp ngoặc nhọn `{ }`;
- một **câu lệnh ghép (compound statement)** chứa các câu lệnh hay khối lồng bên trong; `main()` là một ví dụ.

**Chú thích (comment)** là lời giải thích đặt ở bất kỳ đâu trong chương trình, và trình biên dịch bỏ qua chúng. Kiểu của C là `/* … */`; C++ còn cho phép `//`, biến phần còn lại của dòng thành chú thích (S6, S11).

### 1.3 Thư viện

Hãy theo **nguyên tắc KISS**, "Keep It Simple and Stupid" (cứ giữ mọi thứ đơn giản): đừng viết lại những gì đã có; hãy dùng **thư viện (library)** bằng `#include <tên thư viện>` (S7).

| Mục đích | Thư viện C | Thư viện C++ |
| --- | --- | --- |
| nhập và xuất | `<stdio.h>` | `<iostream>`, `<fstream>` |
| toán học | `<math.h>` | (`<cmath>`) |
| chuỗi | `<string.h>` | `<string>`, `<algorithm>` |
| bộ nhớ, số ngẫu nhiên | `<stdlib.h>` | `<vector>`, `<memory>` |
| thời gian | `<time.h>` | `<chrono>` |
| kiểm tra ký tự | `<ctype.h>` | |
| giới hạn số thực | `<float.h>` | `<limits>` |

(S7; `<cmath>` được thêm vào cho đầy đủ: đó là tên C++ của `<math.h>`.)

**Thư viện toán** của C cung cấp, chẳng hạn (S8):

| Hàm | Làm gì | Ví dụ |
| --- | --- | --- |
| `sin`, `cos`, `tan`, `atan` | lượng giác (góc tính bằng radian) | `float x = sin(30 * 3.14 / 180);` |
| `log`, `log10`, `exp` | logarit và hàm mũ | `float y = log(exp(5.0));` |
| `sqrt`, `cbrt` | căn bậc hai, căn bậc ba | `float z = sqrt(2.0);` |
| `pow` | lũy thừa | `float a = pow(2.0, 5);` |
| `floor`, `ceil`, `round` | làm tròn xuống, lên, gần nhất | `float b = ceil(2.4);` |
| `abs`, `fabs` | giá trị tuyệt đối | `float c = fabs(a);` |

> [!example] Bổ sung — Chạy thử các ví dụ trên slide
> ```cpp
> #include <cmath>
> #include <iostream>
> using namespace std;
>
> int main() {
>     float x = sin(30 * 3.14 / 180);   // sine of 30 degrees (3.14 approximates pi)
>     float y = log(exp(5.0));          // log undoes exp
>     float z = sqrt(2.0);
>     float a = pow(2.0, 5);            // 2 to the power 5
>     float b = ceil(2.4);              // round up
>     float c = fabs(-a);               // absolute value
>     cout << x << ' ' << y << ' ' << z << ' ' << a << ' ' << b << ' ' << c << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 0.49977 5 1.41421 32 3 32
> ```
>
> `sin` nhận góc tính bằng radian, nên 30° được đổi bằng `30 * 3.14 / 180`. Vì 3.14 chỉ gần bằng π, kết quả là 0.49977 chứ không đúng 0.5.

### 1.4 Chương trình nhỏ nhất, từng dòng một

Dạng cơ bản của một chương trình C++ (S9):

```cpp
#include <iostream>
// Introductory programming example
// Showing how to program in C++
int main()
{
}
```

- `#include <iostream>` là một **chỉ thị tiền xử lý (preprocessor directive)**. `#include` chép nội dung của một tệp khác (ở đây là `iostream`) vào chương trình của bạn, như thể bạn đã gõ nó ở đầu tệp. `iostream` cho phép chương trình đọc từ bàn phím (**standard in**, nhập chuẩn) và ghi ra màn hình (**standard out**, xuất chuẩn) (S10).
- Các dòng `//` là **chú thích**: từ `//` tới hết dòng là phần ghi chú (S11).

## 2. Biến và kiểu dữ liệu

### 2.1 Biến là gì

Chương trình đổi đơn vị ở Bài 1.2 bắt đầu bằng (S12):

```cpp
//Define variables
float inches, //to save # inches
      mm;     //to save the result
```

**Biến (variable)** là một vùng nhớ có tên dùng để **lưu dữ liệu** (S13). Bạn khai báo biến bằng (S12–S13):

```text
data_type variable_name;
```

**Kiểu dữ liệu (data type)** cho biết biến chứa loại giá trị gì, từ đó quyết định nó cần **bao nhiêu bộ nhớ** và **những phép toán nào** có nghĩa.

> [!note] Bổ sung — Một hình ảnh so sánh
> Biến là một chiếc hộp có dán nhãn. Nhãn là **tên** của nó; hình dạng và kích cỡ hộp là **kiểu** của nó (hộp nhỏ cho một ký tự, hộp lớn hơn cho một số thực); thứ bên trong là **giá trị** của nó. Phép gán thay thứ đang có trong hộp.

### 2.2 Các kiểu dữ liệu cơ bản

| Kiểu dữ liệu | Chứa | Kích thước | Phạm vi |
| --- | --- | --- | --- |
| `int`, `long` | số nguyên (cỡ thường) | 4 byte | −2,147,483,648 … 2,147,483,647 |
| `unsigned int` | | | 0 … 4,294,967,295 |
| `long long` | số nguyên (cỡ lớn) | 8 byte | −9,223,372,036,854,775,808 … 9,223,372,036,854,775,807 |
| `unsigned long long` | | | 0 … 18,446,744,073,709,551,615 |
| `short`, `unsigned short` | số nguyên (cỡ nhỏ) | 2 byte | −32,768 … 32,767 |
| `float` | số thực, độ chính xác đơn | 4 byte | khoảng $3.4 \times 10^{\pm 38}$, 7 chữ số |
| `double` | số thực, độ chính xác kép | 8 byte | khoảng $1.7 \times 10^{\pm 308}$, 15 chữ số |
| `char` | một ký tự | 1 byte | −128 … 127 |
| `bool` (C++) | logic | 1 byte | `true`, `false` |

(S14)

> [!note] Bổ sung — Các cột này nghĩa là gì
> - Các kiểu **unsigned** (không dấu) không thể âm, nên cùng số byte đó đếm được cao gấp đôi.
> - **Độ chính xác** ("7 chữ số", "15 chữ số") là số chữ số có nghĩa mà một số thực giữ được. Hãy dùng `double` trừ khi có lý do khác.
> - Một `char` lưu ký tự bằng con số của nó, tức mã ASCII ở Bài 1.1.

> [!example]- Tìm hiểu thêm — Kích thước phụ thuộc vào máy
> Chuẩn C++ chỉ quy định kích thước **tối thiểu**. Trên máy kiểm tra Linux 64-bit của trang này, `long` là 8 byte chứ không phải 4 như trên slide (trên Windows 64-bit thì là 4). Kiểm tra bằng `sizeof`:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     cout << "short:     " << sizeof(short) << " bytes\n";
>     cout << "int:       " << sizeof(int) << " bytes\n";
>     cout << "long:      " << sizeof(long) << " bytes\n";
>     cout << "long long: " << sizeof(long long) << " bytes\n";
>     cout << "float:     " << sizeof(float) << " bytes\n";
>     cout << "double:    " << sizeof(double) << " bytes\n";
>     cout << "char:      " << sizeof(char) << " byte\n";
>     cout << "bool:      " << sizeof(bool) << " byte\n";
>     return 0;
> }
> ```
>
> Kết quả trên Linux 64-bit:
>
> ```text
> short:     2 bytes
> int:       4 bytes
> long:      8 bytes
> long long: 8 bytes
> float:     4 bytes
> double:    8 bytes
> char:      1 byte
> bool:      1 byte
> ```

### 2.3 Đặt tên biến

Quy tắc đặt tên (S15):

- chỉ dùng chữ cái `A–Z`, `a–z`, chữ số `0–9` và dấu gạch dưới `_`;
- **ký tự đầu tiên không được là chữ số**;
- không dùng **từ khóa (keyword)**, những từ đã có nghĩa trong ngôn ngữ: từ C là `int`, `float`, `char`, `void`, `if`, `else`, `while`, `do`, `return`, …; từ C++ là `bool`, `true`, `false`, `new`, `delete`, `class`, …;
- tên **nên có ý nghĩa**.

```cpp
int a, b;                 // Valid, not meaningful
float inches, milimeters; // Valid, meaningful
char _letter_123;         // Valid, meaningful
int 123num, new;          // Invalid
```

(S15) `123num` bắt đầu bằng chữ số còn `new` là từ khóa. Tên cũng **phân biệt chữ hoa chữ thường**: `Total` và `total` là hai biến khác nhau.

> [!question]- Tự kiểm tra
> Tên nào hợp lệ: `total_price`, `2ndPlace`, `while`, `_count`, `my-score`?
>
> **Đáp án.** `total_price` và `_count` hợp lệ. `2ndPlace` bắt đầu bằng chữ số, `while` là từ khóa, và `my-score` chứa dấu `-`, không được phép.

## 3. Nhập, xuất và tính toán

### 3.1 Xuất bằng `cout`

```cpp
std::cout << "Message" << endl;
```

`cout` đọc là "see-out". `<<` là **toán tử chèn (insertion operator)**. Hãy coi `<<` như một **mũi tên**: thông điệp được gửi **về phía thiết bị xuất**, tức màn hình (S16). Chữ trong dấu nháy kép được in ra y nguyên.

### 3.2 Nhập bằng `cin`

```cpp
std::cin >> inches;   //read the # inches
```

`cin` đọc là "see-in". `>>` là **toán tử trích (extraction operator)**. Lại coi nó như một mũi tên: dữ liệu **đến từ thiết bị nhập** (bàn phím) và **được lưu vào vùng nhớ của biến** (S17).

> [!tip] Bổ sung — Cách nhớ hai mũi tên
> Mũi tên chỉ hướng dữ liệu chảy: `cout << x` đưa `x` **ra** màn hình; `cin >> x` lấy một giá trị **vào** và đặt nó vào `x`.

### 3.3 Phép gán

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
```

(S18)

- Phép nhân **cần dấu sao** `*`. Trong toán bạn viết $3x$; trong C++ bạn phải viết `3 * x`.
- `=` là **phép gán (assignment)**: nó lấy giá trị ở **bên phải** và lưu vào biến ở **bên trái**. Nó không phải "bằng" như trong toán: `x = x + 1` hoàn toàn hợp lý trong C++ (cộng thêm một vào `x`).

### 3.4 Biểu thức

**Biểu thức (expression)** là một dãy hữu hạn các **toán tử (operator)** và **toán hạng (operand)**, ví dụ `a * (b - d) / (c + e)` (S19).

- **Toán hạng** là một biến hoặc một hằng.
- **Toán tử** có thể là **một ngôi (unary)** (một toán hạng: `!a`, `~b`, `++c`), **hai ngôi (binary)** (hai toán hạng: `a + b`, `x >= y`) hoặc **ba ngôi (ternary)** (ba phần: `điều_kiện ? giá_trị_nếu_đúng : giá_trị_nếu_sai`).
- Mọi biểu thức đều cho ra một **giá trị kết quả** (S19).

### 3.5 Các toán tử cơ bản

| Nhóm | Toán tử | Ghi chú |
| --- | --- | --- |
| số học | `+ - * / %` | `/` phụ thuộc vào toán hạng; `%` (chia lấy dư) chỉ dùng cho số nguyên |
| so sánh | `> < >= <= == !=` | kết quả là `true` hoặc `false` |
| logic | `!` (not), `&&` (and), `\|\|` (or) | |
| thao tác bit | `&` (and), `\|` (or), `^` (xor), `~` (bù), `<<` (dịch trái), `>>` (dịch phải) | làm việc trên từng bit |
| tăng / giảm | `++`, `--` | tiền tố `++x`, hậu tố `x++` |
| gán | `=`, gán kết hợp `+= -= *= /=` | `x += 3` nghĩa là `x = x + 3` |

(S20–S21)

> [!example] Bổ sung — Những toán tử hay làm người mới bất ngờ
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     cout << 7 / 2 << '\n';      // both operands int: integer division
>     cout << 7.0 / 2 << '\n';    // one operand is a real number
>     cout << 7 % 2 << '\n';      // remainder (integers only)
>
>     int x = 5;
>     int y = x++;                // postfix: y gets the OLD value, then x becomes 6
>     int z = ++x;                // prefix: x becomes 7 first, then z gets 7
>     cout << x << ' ' << y << ' ' << z << '\n';
>
>     x += 10;                    // same as x = x + 10
>     cout << x << '\n';
>
>     int age = 20;
>     cout << (age >= 18 ? "adult" : "minor") << '\n';   // the ternary operator
>
>     cout << 2 + 3 * 4 << '\n';  // * before +
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 3
> 3.5
> 1
> 7 5 7
> 17
> adult
> 14
> ```
>
> - `7 / 2` bằng **3**: khi cả hai vế đều là số nguyên, `/` bỏ đi phần thập phân. Đây là ý của slide 20 khi nói "phép chia phụ thuộc vào toán hạng".
> - `x++` dùng giá trị cũ rồi mới cộng một; `++x` cộng một trước.

### 3.6 Thứ tự ưu tiên

Khi một biểu thức có nhiều toán tử, C++ áp dụng chúng theo thứ tự sau, từ trước nhất (1) tới sau cùng (10) (S22):

| Thứ tự | Loại | Toán tử |
| --- | --- | --- |
| 1 | số học một ngôi | `++ -- + -` |
| 2 | logic một ngôi | `! ~` |
| 3 | số học hai ngôi | `* / %` |
| 4 | số học hai ngôi | `+ -` |
| 5 | dịch bit | `<< >>` |
| 6 | so sánh | `> < == !=` |
| 7 | logic bit | `& ^ \|` |
| 8 | logic | `&& \|\|` |
| 9 | điều kiện ba ngôi | `?:` |
| 10 | gán | `= += -= …` |

Vì vậy `2 + 3 * 4` bằng 14 chứ không phải 20. **Khi không chắc, hãy thêm dấu ngoặc**: `(2 + 3) * 4` bằng 20.

> [!example]- Tìm hiểu thêm — Quy tắc đầy đủ chi tiết hơn một chút
> Bảng trên slide gộp vài mức với nhau. Trong C++ thật: `< > <= >=` được thực hiện trước `== !=`; `&` trước `^`, và `^` trước `|`; `&&` trước `||`. Vì vậy `a || b && c` nghĩa là `a || (b && c)`. Dù sao, dùng dấu ngoặc cũng làm code dễ đọc hơn.

> [!question]- Tự kiểm tra
> Giá trị của `10 - 4 / 2 * 3` là bao nhiêu? Còn `17 % 5 + 1`?
>
> **Đáp án.** `4 / 2` là 2, nhân 3 là 6, và 10 − 6 = **4**. `17 % 5` là 2 (17 = 3 × 5 + 2), cộng 1 = **3**.

## 4. Bài tập

**Bài tập 1** (S23). Viết chương trình C++ tính **khoảng cách theo giây** giữa 2 thời điểm trong ngày, trong đó một thời điểm có dạng `giờ:phút:giây`.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> **Ý tưởng.** Đổi mỗi thời điểm thành "số giây tính từ nửa đêm": h × 3600 + m × 60 + s. Rồi trừ hai số, và lấy kết quả dương.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int h1, m1, s1, h2, m2, s2;
>     cout << "First timepoint (h m s): ";
>     cin >> h1 >> m1 >> s1;
>     cout << "Second timepoint (h m s): ";
>     cin >> h2 >> m2 >> s2;
>
>     int t1 = h1 * 3600 + m1 * 60 + s1;   // seconds since 00:00:00
>     int t2 = h2 * 3600 + m2 * 60 + s2;
>
>     int distance = t2 - t1;
>     if (distance < 0) distance = -distance;   // make it positive
>
>     cout << "Distance: " << distance << " seconds\n";
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `8 30 15` và `10 5 45`:
>
> ```text
> First timepoint (h m s): Second timepoint (h m s): Distance: 5730 seconds
> ```
>
> Kiểm tra: 8:30:15 là 30 615 giây và 10:05:45 là 36 345 giây; hiệu là 5 730 giây = 1 giờ 35 phút 30 giây. (Lệnh `if` sẽ được giới thiệu kỹ ở Bài 3.1.)

**Bài tập 2** (S24). Viết thuật toán, rồi chương trình C++, cho một **máy tính lãi vay**: cho số tiền vay, lãi suất mỗi năm và số tháng vay, in ra **mỗi tháng** phải trả bao nhiêu nếu số tiền trả mỗi tháng là như nhau.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> **Thuật toán.**
> 1. Đọc số tiền vay A, lãi suất năm (tính bằng %) và số tháng n.
> 2. Lãi suất tháng r = lãi suất năm / 100 / 12.
> 3. Nếu r = 0, số tiền trả mỗi tháng = A / n. Ngược lại, dùng công thức trả đều chuẩn:
>
> $$
> \text{payment} = \frac{A \cdot r}{1 - (1 + r)^{-n}}
> $$
>
> 4. In ra số tiền trả mỗi tháng (và tổng số tiền đã trả, payment × n).
>
> ```cpp
> #include <cmath>
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     double amount, ratePerYear;   // ratePerYear in percent, e.g. 12 means 12%
>     int months;
>     cout << "Amount, interest rate per year (%), months: ";
>     cin >> amount >> ratePerYear >> months;
>
>     double r = ratePerYear / 100 / 12;   // interest rate per month
>     double payment;
>     if (r == 0)
>         payment = amount / months;
>     else
>         payment = amount * r / (1 - pow(1 + r, -months));
>
>     cout << fixed << setprecision(2);
>     cout << "Pay per month: " << payment << '\n';
>     cout << "Total paid:    " << payment * months << '\n';
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `10000 12 12` (vay 10 000, lãi 12% một năm, trong 12 tháng):
>
> ```text
> Amount, interest rate per year (%), months: Pay per month: 888.49
> Total paid:    10661.85
> ```
>
> Với lãi suất 0% (`10000 0 10`), mỗi tháng trả đúng 1000.00. Slide không nói lãi được tính thế nào; một số giảng viên dùng lãi đơn (A × (1 + lãi năm × n / 12) / n, ở đây cho 933.33), nên hãy theo quy ước của lớp bạn. `fixed` và `setprecision(2)` (hai chữ số thập phân) được giải thích ở Bài 2.1.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Tính biểu thức bằng tay**: chia nguyên (`7 / 2`), chia lấy dư (`%`), `x++` và `++x`, phép gán kết hợp, thứ tự ưu tiên (S19–S22).
> - **Tên biến hợp lệ và không hợp lệ**, và vì sao (S15).
> - **Kích thước và phạm vi** của `int`, `short`, `long long`, `float`, `double`, `char`, `bool` (S14).
> - **`=` và `==`**, và `3x` so với `3 * x` (S18, S20).
> - **Bố cục chương trình**: chỉ thị tiền xử lý, nguyên mẫu, `main`, câu lệnh, khối (S4–S5, S10).
> - **Viết một chương trình ngắn** có nhập, một công thức và xuất (S23–S24).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **`=` là phép gán, không phải phép bằng.** `x = 5` lưu 5; so sánh thì dùng `==` (S18, S20).
- **Chia số nguyên bỏ phần thập phân.** `7 / 2` là 3; viết `7.0 / 2` để được 3.5 (S20).
- **`%` chỉ dùng cho số nguyên** (S20).
- **`3x` không phải C++.** Hãy viết `3 * x` (S18).
- **`x++` khác `++x`.** Cả hai đều cộng một; chúng khác nhau ở giá trị mà biểu thức trả về (S21).
- **Kích thước có thể khác nhau giữa các máy**, ví dụ `long` là 4 byte trên slide và 8 byte trên Linux 64-bit (S14).
- **Thư viện toán là `<cmath>`**, không phải `<math>` (S4, S8).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Bố cục chương trình | `#include`, biến toàn cục, nguyên mẫu hàm, `main`, các hàm | S4 |
| Câu lệnh, khối | kết thúc bằng `;`; `{ … }` gom các câu lệnh | S5 |
| Chú thích | `// …` và `/* … */` | S6, S11 |
| Thư viện | `#include <iostream>`, `<cmath>`, … | S7–S8, S10 |
| Biến | `data_type variable_name;` | S12–S13 |
| Kiểu dữ liệu | `int`, `long long`, `short`, `float`, `double`, `char`, `bool` | S14 |
| Tên | chữ, số, `_`; không bắt đầu bằng số; không dùng từ khóa | S15 |
| Xuất / nhập | `cout << …;` / `cin >> variable;` | S16–S17 |
| Phép gán | `mm = 25.4 * inches;` | S18 |
| Toán tử | số học, so sánh, logic, bit, `++`, `+=` | S19–S21 |
| Thứ tự ưu tiên | `*` trước `+`; khi không chắc, dùng dấu ngoặc | S22 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **statement** (câu lệnh) | một lệnh, kết thúc bằng `;` |
| **block** (khối) | các câu lệnh gom lại bằng `{ }` |
| **preprocessor directive** (chỉ thị tiền xử lý) | dòng bắt đầu bằng `#`, được xử lý trước khi biên dịch (ví dụ `#include`) |
| **library** (thư viện) | code có sẵn mà bạn dùng được qua `#include` |
| **variable** (biến) | một vùng nhớ có tên lưu một giá trị |
| **data type** (kiểu dữ liệu) | loại giá trị mà biến chứa; quyết định kích thước và phép toán |
| **keyword** (từ khóa) | từ C++ đã dành riêng, như `int` hay `while` |
| **insertion operator `<<`** (toán tử chèn) | đưa dữ liệu vào luồng xuất (`cout`) |
| **extraction operator `>>`** (toán tử trích) | lấy dữ liệu từ luồng nhập (`cin`) vào một biến |
| **assignment `=`** (phép gán) | lưu giá trị bên phải vào biến bên trái |
| **expression** (biểu thức) | các toán tử và toán hạng cho ra một giá trị |
| **operand / operator** (toán hạng / toán tử) | các giá trị / các ký hiệu kết hợp chúng |
| **precedence** (độ ưu tiên) | thứ tự áp dụng các toán tử |

## Câu hỏi ôn tập

1. C++ bổ sung gì cho C? Ai tạo ra mỗi ngôn ngữ?
2. Câu lệnh, khối và câu lệnh ghép là gì?
3. `#include <iostream>` làm gì?
4. Cho kích thước và phạm vi của `int`, `short` và `double` theo slide 14. Vì sao `sizeof(long)` có thể khác nhau giữa các máy?
5. Tên nào không hợp lệ, và vì sao: `int 123num, new;`?
6. Giải thích mũi tên trong `cout << x` và `cin >> x`.
7. Giá trị của `7 / 2`, `7.0 / 2` và `7 % 2` là bao nhiêu?
8. Sau `int x = 5; int y = x++;` thì `x` và `y` bằng bao nhiêu?
9. Tính `2 + 3 * 4` và `(2 + 3) * 4`. Quy tắc nào quyết định?

> [!question]- Đáp án ngắn
> 1. Lập trình hướng đối tượng. C: Dennis Ritchie và Brian Kernighan (1972); C++: Bjarne Stroustrup (1983) (S3).
> 2. Câu lệnh là một lệnh kết thúc bằng `;`; khối là các câu lệnh liên quan trong `{ }`; câu lệnh ghép chứa các câu lệnh hay khối lồng nhau, như `main()` (S5).
> 3. Nó chép nội dung tệp `iostream` vào chương trình, cung cấp việc nhập từ bàn phím và xuất ra màn hình (S10).
> 4. `int`: 4 byte, −2,147,483,648 … 2,147,483,647; `short`: 2 byte, −32,768 … 32,767; `double`: 8 byte, khoảng $1.7 \times 10^{\pm 308}$ với 15 chữ số (S14). Chuẩn chỉ quy định kích thước tối thiểu, nên các trình biên dịch có thể chọn khác nhau.
> 5. `123num` bắt đầu bằng chữ số; `new` là từ khóa C++ (S15).
> 6. Mũi tên chỉ hướng dữ liệu: `<<` đưa `x` ra màn hình, `>>` lấy một giá trị từ bàn phím vào `x` (S16–S17).
> 7. 3 (chia số nguyên), 3.5, và 1 (S20).
> 8. `x` bằng 6 và `y` bằng 5: `++` hậu tố trả về giá trị cũ rồi mới tăng (S21).
> 9. 14 và 20: phép nhân có độ ưu tiên cao hơn phép cộng; dấu ngoặc thay đổi thứ tự đó (S22).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 2 (local source)` (*Week 2a: C++ Overview & Basic*, slide 1–24), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy và §7 giáo trình.
- Stephen Prata, *C++ Primer Plus*, chương 2–3.
- Walter Savitch, *Absolute C++*, 6th ed., chương 1–2.

Bài trước: [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation|Bài 1.2]] · Bài sau: [[vi/Library/programming-and-algorithms/values-types-and-representation|Chủ đề 1]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
