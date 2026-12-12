---
title: Chủ đề 1 — Giá trị, Kiểu dữ liệu, Nhập liệu và Biểu diễn (Values, Types, Input, and Representation)
note_id: programming-and-algorithms-values-types-and-representation
lang: vi
type: article
order: 101
sources:
  - "Programming: topic 1, updated (local source) (slides 1–44)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 279d806c5b57
tags:
  - programming-and-algorithms
  - cpp
  - types
  - representation
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 1, updated (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide (đáp án cho các câu hỏi trên lớp, lần vết, chương trình). Các khối **Tìm hiểu thêm (Going further)** là tùy chọn.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++20` (chuẩn được dùng ở slide 8); kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Các bài giảng theo tuần ([[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]]) đã dạy bạn viết một chương trình C++ nhỏ. Chủ đề này đặt ra một câu hỏi khó hơn: **khi nào có thể tin con số chương trình in ra?** Máy tính không làm toán; nó làm phép tính trên những giá trị có kích thước cố định. Đôi khi kết quả khớp hoàn toàn với toán học, đôi khi lệch một chút, và đôi khi ngôn ngữ chẳng hứa hẹn gì cả. Biết mình đang ở trường hợp nào là điều phân biệt một chương trình chạy đúng với một chương trình chỉ có vẻ đúng.

Slide mở đầu bằng một câu đố (S3): với `double x = 9'007'199'254'740'992.0;` (tức $2^{53}$), `x + 1.0 == x` có đúng không? Trong toán học, không bao giờ. Trong C++, **có**. Đọc hết ghi chú này, bạn sẽ biết vì sao.

Mỗi phần của chủ đề có hai mức (S1, S5): **Core** (cốt lõi), làm chương trình đúng với các trường hợp thông thường, và **Explore** (khám phá), thăm dò các biên, tính khả chuyển và cách dùng sai. Mục tiêu học tập (S2): viết một chương trình hoàn chỉnh có nhập và xuất; chọn kiểu phù hợp và giải thích phạm vi của nó; phân biệt đáp án toán học với hành vi của C++; thiết kế các trường hợp dữ liệu vào để lộ ra một giả định sai.

Chủ đề đi theo chương trình (S4):

1. mô hình chương trình và các kiểu cơ bản (S6–S11);
2. nhập liệu, số học và bài thực hành đầu tiên (S12–S16);
3. chuyển đổi kiểu và biểu diễn (S17–S31);
4. gỡ lỗi và một máy tính an toàn (S32–S39);
5. ôn tập và phiếu kết thúc buổi học (S40–S44).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]] (biến, kiểu, `cin`, `cout`, toán tử).

## 1. Mô hình chương trình và các kiểu cơ bản

### 1.1 Chương trình chạy các câu lệnh theo thứ tự

Chương trình này in ra gì? (S6)

```cpp
#include <iostream>
int main() {
  int x = 7;
  std::cout << x << "\n";
  x = x + 2;
  std::cout << x << "\n";
  return 0;
}
```

> [!question]- Tự kiểm tra (dự đoán trên lớp, S6)
> Nó in `7`, rồi `9`. `x` bắt đầu bằng 7 và được in ra. Sau đó `x = x + 2` đọc giá trị hiện tại (7), cộng 2 và lưu 9 trở lại vào `x`, rồi giá trị này được in ra.

Hình dạng của một chương trình C++ (S7):

- `main` là **điểm vào (entry point)**: chạy chương trình nghĩa là chạy `main`;
- các **câu lệnh** làm việc **theo thứ tự**, từ trên xuống;
- một **khai báo (declaration)** tạo ra một đối tượng có tên, như `int x`;
- **trình biên dịch** tìm ra một số lỗi **trước khi** chương trình chạy.

```cpp
#include <iostream>
int main() {
  std::cout << "Hello, FIT!\n";
  return 0;
}
```

### 1.2 Biên dịch, chạy, quan sát

Trình biên dịch biến mã nguồn thành một **tệp thực thi (executable)** (S8). Lệnh trên slide:

```bash
g++ -std=c++20 -Wall -Wextra -pedantic main.cpp -o main
./main
```

Hãy đọc nó là `g++ [cờ] [các tệp vào] -o [tệp thực thi ra]` (S8). Các cờ chọn chuẩn C++20 (`-std=c++20`) và yêu cầu thêm cảnh báo (`-Wall -Wextra -pedantic`).

**Biên dịch thành công không có nghĩa chương trình đúng** (S8). Lỗi có ba loại:

- **lỗi cú pháp (syntax error)**: code sai ngữ pháp C++, nên không biên dịch được;
- **lỗi logic**: biên dịch và chạy được, nhưng tính sai;
- **hành vi không xác định (undefined behaviour)**: chương trình làm một việc mà C++ **không hứa hẹn kết quả cụ thể nào**.

> [!question]- Tự kiểm tra (trên lớp, S8)
> Phân loại: gõ sai tên, sai công thức, truy cập ra ngoài mảng.
>
> **Đáp án.** Gõ sai tên: lỗi cú pháp (biên dịch), trình biên dịch không biết tên đó. Sai công thức: lỗi logic, chạy được nhưng cho kết quả sai. Truy cập ngoài phạm vi: hành vi không xác định, có thể crash, in rác, hoặc có vẻ vẫn chạy.

### 1.3 Giá trị và kiểu

**Kiểu** quyết định những phép toán nào được phép trên một giá trị và giá trị đó được lưu thế nào (S9):

```cpp
int count = 3;        // whole numbers
double ratio = 1.5;   // approximates real numbers
bool ready = true;    // true or false
char grade = 'A';     // one character code
```

Để ý cách dùng từ: `int` chứa các giá trị **nguyên** một cách chính xác; `double` chỉ **xấp xỉ** số thực (S9). Phần 3 cho thấy vì sao điều đó quan trọng.

### 1.4 Khởi tạo và gán

- **Khởi tạo (initialization)** cho một đối tượng giá trị **đầu tiên**: `int score = 10;`
- **Gán (assignment)** thay đổi giá trị của một đối tượng **đã tồn tại**: `score = score + 5;`
- **Chỉ đọc một giá trị sau khi nó đã được khởi tạo** (S10).

```cpp
int score = 10;
score = score + 5;
int missing;       // do not read missing
```

> [!question]- Tự kiểm tra (trên lớp, S10)
> **Core:** cuối cùng `score` bằng bao nhiêu? **Explore:** vì sao đọc `missing` là không hợp lệ?
>
> **Đáp án.** `score` bằng 15. `missing` chưa hề được gán giá trị; đọc nó là hành vi không xác định. Nó không "chứa 0": nó chứa bất cứ thứ gì còn sót trong vùng nhớ đó, và trình biên dịch thậm chí có thể giả định là bạn không bao giờ đọc nó.

### 1.5 Chọn kiểu là một quyết định thiết kế

- Một **số đếm** nên dùng kiểu số nguyên (S11).
- Một **đại lượng đo được**, như chiều dài hay nhiệt độ, có thể cần kiểu số thực dấu phẩy động (S11).
- **Tiền** thường được lưu theo **đơn vị nhỏ nhất**, tức số xu (cent) nguyên, để tránh những bất ngờ do làm tròn nhị phân (S11).

```cpp
int cents = 199;
double price = 1.99;
```

> [!question]- Tự kiểm tra (trên lớp, S11)
> Bạn chọn cách biểu diễn nào để có tổng **chính xác** của 100 mức giá?
>
> **Đáp án.** Số xu nguyên. Cộng 100 giá trị `int` số xu là chính xác (miễn tổng vẫn nằm trong phạm vi). Cộng 100 giá `double` sẽ tích lũy các sai số làm tròn nhỏ, vì 1.99 không lưu chính xác được ở hệ nhị phân (mục 3.6).

## 2. Nhập liệu, số học và bài thực hành đầu tiên

### 2.1 Việc nhập có thể thất bại

Toán tử trích `>>` đọc dữ liệu có định dạng vào một biến; toán tử chèn `<<` in một giá trị. Nếu việc nhập **thất bại** (ví dụ người dùng gõ chữ khi cần một số), mọi giả định phía sau đều không còn chắc chắn (S12). Vì vậy hãy kiểm tra việc đọc có thành công không:

```cpp
int age{};
if (std::cin >> age) {
  std::cout << "Age: " << age << "\n";
}
```

`int age{};` khởi tạo `age` bằng 0. Bản thân `std::cin >> age` là một điều kiện: nó đúng nếu đã đọc được một số.

> [!example] Bổ sung — Thử nhập số nguyên, rồi nhập chữ (trên lớp, S12)
> ```cpp
> #include <iostream>
>
> int main() {
>     int age{};
>     if (std::cin >> age) {
>         std::cout << "Age: " << age << "\n";
>     } else {
>         std::cout << "That was not a whole number.\n";
>     }
>     return 0;
> }
> ```
>
> Với dữ liệu nhập `19`, rồi với `abc`:
>
> ```text
> Age: 19
> That was not a whole number.
> ```
>
> Khi thất bại, `cin` dừng đọc và ở trong trạng thái "lỗi"; mọi lần `>>` tiếp theo cũng thất bại cho tới khi lỗi được xóa. (`if` và `else` được học kỹ ở Bài 3.1.)

### 2.2 Bài thực hành 1: đổi đơn vị

Yêu cầu (S13): đọc một khoảng cách tính bằng **mét**; in ra theo **kilômét** và **xentimét**. Core: tính bằng `double` và ghi rõ đơn vị. Explore: quyết định xử lý dữ liệu nhập không hợp lệ thế nào. Ví dụ: 2.5 m là 0.0025 km hay 250 cm. Sau đó rà soát bằng các trường hợp kiểm thử (S14): thử 0, một giá trị có phần thập phân và một giá trị lớn; kiểm tra nhãn đơn vị và phép đổi có khớp nhau; và hỏi **chương trình giả định gì về số âm**.

> [!example]- Bổ sung — Một lời giải, kèm các trường hợp rà soát (hãy tự làm trước!)
> ```cpp
> #include <iostream>
>
> int main() {
>     double metres{};
>     std::cout << "Distance in metres: ";
>     if (!(std::cin >> metres)) {                 // input failure path
>         std::cout << "Error: please enter a number.\n";
>         return 1;
>     }
>     if (metres < 0) {                            // our stated assumption
>         std::cout << "Error: a distance cannot be negative.\n";
>         return 1;
>     }
>     double km = metres / 1000.0;
>     double cm = metres * 100.0;
>     std::cout << metres << " m is " << km << " km or " << cm << " cm\n";
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `2.5`, `0`, `1234567.8`, `-3` và `abc`:
>
> ```text
> Distance in metres: 2.5 m is 0.0025 km or 250 cm
> Distance in metres: 0 m is 0 km or 0 cm
> Distance in metres: 1.23457e+06 m is 1234.57 km or 1.23457e+08 cm
> Distance in metres: Error: a distance cannot be negative.
> Distance in metres: Error: please enter a number.
> ```
>
> **Giá trị lớn** cho thấy điều mà trường hợp thông thường che giấu: `cout` chuyển sang ký hiệu khoa học (`1.23457e+06` nghĩa là 1.23457 × 10⁶) và chỉ hiện 6 chữ số có nghĩa. Bài 2.1 giải thích cách điều chỉnh việc này. Chúng ta đã **quyết định** khoảng cách âm là không hợp lệ; ý của slide là bạn phải nói rõ những quyết định như vậy.

### 2.3 Chia số nguyên

Với **toán hạng nguyên**, `/` **bỏ đi phần thập phân**. Chuyển (ép kiểu, cast) một toán hạng sang `double` **trước khi** chia sẽ thay đổi phép tính. `%`, phép chia lấy dư, dùng cho số nguyên (S15).

```cpp
int a = 7, b = 2;
std::cout << a / b << "\n";
std::cout << static_cast<double>(a) / b << "\n";
std::cout << a % b << "\n";
```

> [!question]- Tự kiểm tra (trên lớp, S15)
> **Đáp án.** `3`, `3.5`, `1`. `7 / 2` là chia nguyên: 3, phần dư bị bỏ. `static_cast<double>(a)` biến 7 thành 7.0, nên phép chia được làm với số thực: 3.5. `7 % 2` là số dư: 1.

### 2.4 Thứ tự tính toán

Dấu ngoặc làm rõ ý định của bạn. `*` và `/` được nhóm **từ trái sang phải**. Và **mỗi kết quả trung gian có kiểu riêng của nó** (S16):

```cpp
int x = 4, y = 7, n = 2;
double a = x + y / n;
double b = (x + y) / n;
double c = static_cast<double>(x + y) / n;
```

> [!question]- Tự kiểm tra (trên lớp, S16)
> **Đáp án.** `a = 7`, `b = 5`, `c = 5.5`.
> - `a`: `y / n` là `7 / 2` = 3 (chia nguyên, làm trước), rồi `4 + 3` = 7.
> - `b`: `(4 + 7) / 2` = `11 / 2` = 5, vẫn là chia nguyên. Lưu vào `double` không lấy lại được phần .5.
> - `c`: `11` được đổi thành 11.0 trước, nên 11.0 / 2 = 5.5.

## 3. Chuyển đổi kiểu và biểu diễn

### 3.1 Chuyển đổi có thể làm mất thông tin

- Đổi một `double` sang `int` sẽ **cắt bỏ phần thập phân, làm tròn về phía 0**: 3.9 thành 3, và −3.9 thành −3 (S17).
- Một chuyển đổi **thu hẹp (narrowing)**, từ một kiểu sang kiểu "nhỏ hơn", có thể làm đổi giá trị. Khởi tạo bằng ngoặc nhọn `{}` **từ chối** thu hẹp ngay lúc biên dịch (S17).
- Trộn số học **có dấu (signed)** và **không dấu (unsigned)** cần cẩn thận (S17; xem 3.3).

```cpp
double x = 3.9;
int a = static_cast<int>(x);   // a is 3
// int b{3.9};                  // narrowing: the compiler reports an error
```

### 3.2 Vì sao `int` có giới hạn

Một `int` được lưu bằng **một số hữu hạn bit**, nên nó có giá trị lớn nhất và nhỏ nhất (S18). Độ rộng chính xác **phụ thuộc vào cài đặt (implementation-dependent)**, tức tùy trình biên dịch và máy, nên hãy kiểm tra bằng `<limits>` (S18):

```cpp
#include <limits>
std::cout << std::numeric_limits<int>::max();
```

Trên một máy tính thông thường (`int` 32 bit), lệnh này in `2147483647`, và giá trị nhỏ nhất là `-2147483648`. Bạn không thể giả định ở đâu cũng vậy (S18).

### 3.3 Tràn số: có dấu thì không xác định, không dấu thì quay vòng

**Tràn số có dấu (signed overflow) là hành vi không xác định** (S19). Nếu kết quả toán học không vừa một `int`, C++ **không hứa hẹn gì cả**: không quay vòng, không báo lỗi, không gì hết. Kể cả khi bạn thấy một con số được in ra, đó **không phải bằng chứng của một sự đảm bảo** (S19). Vì vậy đừng bao giờ tính `INT_MAX + 1` "để xem chuyện gì xảy ra".

**Số học không dấu quay vòng (wrap around)** (S20): nó được định nghĩa theo modulo $2^N$, với N là số bit. Vì vậy `0u - 1u` là giá trị không dấu lớn nhất:

```cpp
unsigned int x = 0;
std::cout << x - 1u << "\n";   // prints 4294967295 with a 32-bit unsigned int
```

Sự đảm bảo này **không** làm `unsigned` thành lựa chọn mặc định tốt cho các số đếm (S20).

> [!question]- Tự kiểm tra (trên lớp, S20)
> Một vòng lặp đếm ngược dùng `unsigned` có thể sai thế nào?
>
> **Đáp án.** `for (unsigned i = n; i >= 0; i--)` không bao giờ dừng: một `i` không dấu **luôn** ≥ 0, và sau 0 nó quay vòng thành 4294967295. (Vòng lặp được học ở Bài 3.2.)

**So sánh trộn có dấu và không dấu** là một cái bẫy (S21). Trong toán, −1 < 1. Nhưng:

```cpp
int debt=-1; unsigned limit=1u;
std::cout << std::boolalpha
       << (debt<limit) << " "
       << std::cmp_less(debt,limit);
```

in ra `false true`. Trong `debt < limit`, C++ chuyển `debt` sang **kiểu chung (common type)** là `unsigned int`, và −1 thành 4294967295, không nhỏ hơn 1. Trình biên dịch cảnh báo điều này bằng `-Wsign-compare`. `std::cmp_less` của C++20 (trong `<utility>`) so sánh các giá trị **toán học** một cách an toàn (S21).

### 3.4 Chặn phép cộng trước khi nó xảy ra

Vì tràn số không thể phát hiện **sau khi** nó xảy ra, hãy kiểm tra **trước** (S22). Với các số nguyên **không âm**, `x + y` vừa khít khi và chỉ khi `x ≤ max − y`:

```cpp
if (x >= 0 && y >= 0 &&
    x <= std::numeric_limits<int>::max() - y) {
  int sum = x + y;
}
```

**Vì sao nó đúng (S39).** Nếu 0 ≤ x, 0 ≤ y và x ≤ max − y, thì x + y ≤ max, và x + y ≥ 0. Vậy kết quả biểu diễn được bằng `int`. Và bản thân `max − y` không thể tràn, vì y ≥ 0.

**Explore: cả hai dấu** (S23). Với mọi cặp giá trị `int`, đừng bao giờ tính `x + y` trước khi kiểm tra:

```cpp
if (y>0 && x>MAX-y) return false;   // too big
if (y<0 && x<MIN-y) return false;   // too small
return true; // x+y now fits
```

> [!question]- Tự kiểm tra (trên lớp, S23)
> Vì sao bản thân `MAX − y` và `MIN − y` không bị tràn?
>
> **Đáp án.** `MAX − y` chỉ được tính khi y > 0, nên nó nằm giữa MAX − MAX = 0 và MAX − 1. `MIN − y` chỉ được tính khi y < 0, nên trừ một số âm sẽ đi **lên** từ MIN, nằm giữa MIN + 1 (khi y = −1) và MIN − MIN = 0 (khi y = MIN).

### 3.5 Nhị phân, bit và các toán tử bit

Trong hệ nhị phân, **giá trị các vị trí gấp đôi từ phải sang trái**: 1, 2, 4, 8, 16, … Vì vậy 13 = 8 + 4 + 1 = `1101₂` (S24). Với **N bit** có $2^N$ mẫu bit khác nhau (S24).

> [!question]- Tự kiểm tra (trên lớp, S24)
> **Core:** đổi 19 sang nhị phân. **Explore:** vì sao phạm vi phụ thuộc vào việc có dấu hay không?
>
> **Đáp án.** 19 = 16 + 2 + 1 = `10011₂`. Với 32 bit, dù thế nào cũng có $2^{32}$ mẫu: `unsigned` dùng tất cả cho 0 … 4 294 967 295, còn `int` có dấu dành một nửa cho số âm, nên phạm vi của nó là −2 147 483 648 … 2 147 483 647.

**Toán tử bit** làm việc trên từng bit (S25): `&` giữ những bit 1 mà cả hai cùng có; `|` gộp mọi bit 1; `<<` dịch mẫu bit sang trái (theo các quy tắc riêng của từng kiểu). Hãy dùng `unsigned` cho các ví dụ mặt nạ bit (bit mask) đơn giản.

```cpp
unsigned a = 0b1010u, b = 0b1100u;
std::cout << (a & b) << " " << (a | b);
```

> [!question]- Tự kiểm tra (trên lớp, S25)
> **Đáp án.** `8 14`. `1010 & 1100 = 1000` = 8; `1010 | 1100 = 1110` = 14. (`0b` nghĩa là "các chữ số sau đây là nhị phân".)

### 3.6 Số thực dấu phẩy động chỉ là xấp xỉ

Nhiều phân số thập phân, như 0.1, **không có dạng nhị phân hữu hạn**, giống như 1/3 không có dạng thập phân hữu hạn. Một `double` lưu một **giá trị biểu diễn được ở gần đó**, và các sai số làm tròn nhỏ có thể cộng dồn hoặc triệt tiêu nhau (S26):

```cpp
double x = 0.1 + 0.2;
std::cout << std::boolalpha << (x == 0.3);   // prints false
```

> [!question]- Tự kiểm tra (trên lớp, S26)
> Có nên mong đợi phép bằng chính xác không?
>
> **Đáp án.** Không. `0.1 + 0.2` được lưu thành `0.30000000000000004`, không cùng một `double` với `0.3`. Hãy so sánh số thực bằng một dung sai (mục 3.8).

### 3.7 Độ chính xác phụ thuộc độ lớn (Explore)

Các giá trị `double` **không cách đều nhau**. Gần 1.0, khoảng cách giữa hai double kề nhau rất nhỏ; với số lớn, nó lớn hơn nhiều (S27). `std::numeric_limits<double>::epsilon()` là khoảng cách ngay phía trên 1.0.

```cpp
double a=std::nextafter(1.0,2.0)-1.0;
double b=std::nextafter(1e16,2e16)-1e16;
std::cout << std::setprecision(17) << a << " " << b;
```

in ra `2.2204460492503131e-16 2`: khoảng cách là khoảng $2.2 \times 10^{-16}$ gần 1, nhưng là **2** gần $10^{16}$. (`std::nextafter(a, b)` cho double biểu diễn được kế tiếp sau `a` theo hướng `b`.)

**Đây là lời giải cho câu đố mở đầu** (S3). Một `double` giữ 53 bit có nghĩa, nên từ $2^{53}$ = 9 007 199 254 740 992 trở lên, hai double kề nhau cách nhau 2. `x + 1.0` rơi đúng giữa `x` và `x + 2`, và được làm tròn về `x`: vì thế `x + 1.0 == x` là `true`. `x + 2.0` biểu diễn được, nên `x + 2.0 == x` là `false`. Chương trình in `true false`. Với một **mã định danh (identifier)** lớn lưu trong `double`, điều này nghĩa là hai mã khác nhau có thể thành cùng một số.

**Đại số không phải lúc nào cũng đúng** (S28). Trên tập số thực, cả hai biểu thức sau đều bằng 1:

```cpp
double big=1e16;
double a=(big+(-big))+1.0;
double b=big+((-big)+1.0);
std::cout << a << " " << b;
```

Nhưng chương trình in `1 0`. Trong `a`, `big + (-big)` đúng bằng 0, rồi 0 + 1 = 1. Trong `b`, `(-big) + 1.0` phải được làm tròn về một double gần $-10^{16}$, nơi khoảng cách là 2, nên nó tròn trở lại thành `-big`: số 1 **bị mất ngay ở giá trị trung gian đầu tiên**, và tổng thành 0.

### 3.8 So sánh với dung sai (Explore)

Một **dung sai (tolerance)** ước lượng phù hợp với các đại lượng đo, nhưng chỉ dùng dung sai **tuyệt đối** sẽ thất bại khi các giá trị có độ lớn rất khác nhau; còn các quy tắc tiền tệ thập phân chính xác thì cần một cách biểu diễn phù hợp (S29). Hàm trợ giúp trên slide kết hợp dung sai tuyệt đối và dung sai tương đối:

```cpp
bool close(double a, double b, double absTol, double relTol) {
  return std::abs(a-b) <= std::max(absTol,
     relTol*std::max(std::abs(a),std::abs(b)));
}
```

> [!example]- Bổ sung — Kiểm thử `close`, kể cả NaN và vô cực (trên lớp, S29)
> ```cpp
> #include <algorithm>
> #include <cmath>
> #include <iostream>
> #include <limits>
>
> bool close(double a, double b, double absTol, double relTol) {
>     return std::abs(a - b) <= std::max(absTol,
>         relTol * std::max(std::abs(a), std::abs(b)));
> }
>
> int main() {
>     double inf = std::numeric_limits<double>::infinity();
>     double nan = std::numeric_limits<double>::quiet_NaN();
>     std::cout << std::boolalpha;
>     std::cout << close(0.1 + 0.2, 0.3, 1e-9, 1e-9) << "\n";     // tiny rounding error
>     std::cout << close(1e16, 1e16 + 2, 1e-9, 1e-9) << "\n";     // large values, relative check
>     std::cout << close(1e16, 1e16 + 2, 1e-9, 0.0) << "\n";      // absolute check alone fails
>     std::cout << close(nan, nan, 1e-9, 1e-9) << "\n";           // NaN is never close
>     std::cout << close(inf, inf, 1e-9, 1e-9) << "\n";           // inf - inf is NaN
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> true
> true
> false
> false
> false
> ```
>
> **NaN** ("not a number", ví dụ kết quả của 0.0 / 0.0) không bằng bất cứ thứ gì, kể cả chính nó, nên mọi phép so sánh với nó đều sai. Với hai giá trị vô cực, `inf - inf` là NaN, nên `close(inf, inf)` là false: hãy kiểm tra riêng các giá trị đặc biệt này nếu chương trình của bạn có thể sinh ra chúng.

### 3.9 Ký tự và byte của văn bản

Một `char` lưu **một đơn vị mã (code unit)**, không nhất thiết là một ký tự nhìn thấy được (S30). Trong **UTF-8**, cách mã hóa văn bản thông dụng, nhiều chữ cái tiếng Việt chiếm **nhiều byte**. Vì vậy đừng giả định `string.length()` đếm số ký tự mà con người nhìn thấy (S30):

```cpp
std::string s = "á";
std::cout << s.size();   // prints 2: "á" is two bytes in UTF-8
```

### 3.10 Khai báo tự giải thích

- `const` cho biết một giá trị **không thể gán lại**.
- **Tên và đơn vị** tốt làm lộ rõ các giả định.
- **Ngoặc nhọn** giúp bắt lỗi thu hẹp (S31).

```cpp
const double taxRate{0.08};
int students{35};
// int bad{3.5};   // rejected: narrowing
```

> [!question]- Tự kiểm tra (trên lớp, S31)
> Đặt lại tên biến trong `double z = x * y;` (giá trước thuế nhân thuế suất) để lộ rõ ý định.
>
> **Một đáp án.** `double taxAmount = priceBeforeTax * taxRate;`

## 4. Gỡ lỗi và một máy tính an toàn

### 4.1 "Tòa án lỗi": bốn loại rắc rối

| Loại | Ý nghĩa |
| --- | --- |
| **lỗi biên dịch** | chương trình không dịch được |
| **sai kết quả** | chạy được nhưng vi phạm yêu cầu |
| **hành vi không xác định** | ngôn ngữ không hứa hẹn kết quả cụ thể nào |
| **nhập liệu thất bại** | dữ liệu không thỏa các giả định khi đọc |

(S32)

```cpp
int n{}; std::cin >> n;
int avg = 7 / 2;
// int uninit; std::cout << uninit;
```

> [!question]- Tự kiểm tra (trên lớp, S32)
> Phân loại từng dòng.
>
> **Đáp án.** `std::cin >> n` có thể gặp **nhập liệu thất bại** nếu người dùng không gõ một số. `int avg = 7 / 2;` biên dịch và chạy được, cho 3: nó chỉ là **sai kết quả** nếu yêu cầu muốn 3.5. Đọc `uninit` là **hành vi không xác định**.

### 4.2 Thiết kế kiểm thử bắt đầu từ các biên

Hãy kiểm thử các giá trị thông thường, **số 0** và **các điểm đầu mút**; một giá trị **âm** khi miền dữ liệu cho phép; và một giá trị **vừa vượt qua giới hạn của quy định** (S33).

> [!question]- Tự kiểm tra (trên lớp, S33)
> Viết năm trường hợp kiểm thử cho một máy tính bỏ túi trước khi code.
>
> **Một đáp án.** `7 + 5` → 12 (thông thường); `0 * 9` → 0 (số 0); `7 / 2` → 3 (nói rõ là chia nguyên); `7 / 0` → báo lỗi (chia cho 0); `2147483647 + 1` → báo lỗi (vừa vượt giới hạn).

### 4.3 Bài thực hành 2: máy tính có "hợp đồng"

Yêu cầu (S34): đọc hai giá trị `int` **không âm** và một toán tử `+`, `−`, `×` hoặc `÷`. Core: xử lý **toán tử không hợp lệ** và **chia cho 0**. Explore: **ngăn tràn số** trước `+` và `×`. Xuất ra hoặc một kết quả, hoặc một thông báo lỗi rõ ràng, và nói rõ phép chia là chia nguyên.

Code khởi đầu (S35): làm cho một đường chạy hợp lệ chạy được trước, rồi mới thêm các nhánh lỗi.

```cpp
#include <iostream>
#include <limits>
int main() {
  int a{}, b{}; char op{};
  if (!(std::cin >> a >> op >> b)) return 1;
  // validate domain and operation
}
```

Đánh giá chéo (S36): kiểm tra nhập liệu thất bại và số chia bằng 0; nói xem `7 ÷ 2` in ra 3 hay 3.5; tìm một dữ liệu nhập làm hỏng một lời giải không có kiểm tra.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> Phần chặn tràn cho `+` chính là phần ở mục 3.4. Với `×` và các giá trị không âm, `a * b` vừa khít khi `b == 0` hoặc `a ≤ MAX / b` (chia nguyên).
>
> ```cpp
> #include <iostream>
> #include <limits>
>
> int main() {
>     const int MAX = std::numeric_limits<int>::max();
>     int a{}, b{};
>     char op{};
>     if (!(std::cin >> a >> op >> b)) {
>         std::cout << "Error: expected input like 7 / 2\n";
>         return 1;
>     }
>     if (a < 0 || b < 0) {
>         std::cout << "Error: both numbers must be nonnegative\n";
>         return 1;
>     }
>     if (op == '+') {
>         if (a > MAX - b) { std::cout << "Error: result too large\n"; return 1; }
>         std::cout << a + b << "\n";
>     } else if (op == '-') {
>         std::cout << a - b << "\n";              // both >= 0, so this cannot overflow
>     } else if (op == '*') {
>         if (b != 0 && a > MAX / b) { std::cout << "Error: result too large\n"; return 1; }
>         std::cout << a * b << "\n";
>     } else if (op == '/') {
>         if (b == 0) { std::cout << "Error: division by zero\n"; return 1; }
>         std::cout << a / b << " (integer division)\n";
>     } else {
>         std::cout << "Error: unknown operator " << op << "\n";
>         return 1;
>     }
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `7 / 2`, `7 + 5`, `7 / 0`, `2147483647 + 1`, `50000 * 50000`, `7 % 2` và `x`:
>
> ```text
> 3 (integer division)
> 12
> Error: division by zero
> Error: result too large
> Error: result too large
> Error: unknown operator %
> Error: expected input like 7 / 2
> ```
>
> Dữ liệu `50000 * 50000` (= 2.5 tỉ) chính là loại trường hợp **làm hỏng một lời giải không kiểm tra**: không có phần chặn, phép nhân bị tràn.

### 4.4 Sanitizer làm bằng chứng

**Sanitizer** là một tùy chọn của trình biên dịch, thêm các phép kiểm tra lúc chạy. Nó **có thể** làm lộ ra một số hành vi không xác định khi chương trình chạy, nhưng một lần chạy sạch lỗi **không chứng minh** được mọi dữ liệu nhập đều an toàn; hãy kết hợp nó với lập luận và kiểm thử (S37):

```bash
g++ -std=c++20 -Wall -Wextra -Wconversion \
  -fsanitize=undefined -fno-sanitize-recover=all \
  main.cpp -o main
```

Với các cờ này, một phép tràn số có dấu như `INT_MAX + 1` làm chương trình dừng lại kèm báo cáo "signed integer overflow" thay vì lặng lẽ chạy tiếp (S37).

### 4.5 Đại số và số học của máy (Explore)

Trên tập số nguyên toán học, $(a + b) - b = a$. Trong C++, nếu `a + b` tràn thì việc tính nó đã là hành vi không xác định (S38). Một phép biến đổi chỉ hợp lệ dưới một **điều kiện tiên quyết (precondition)** được nêu rõ, ví dụ: với `b = 2`, `(a + b) - b` an toàn khi `a ≤ INT_MAX − 2`.

## 5. Ôn tập

### 5.1 Phiếu kết thúc buổi học

Bốn câu hỏi cuối buổi (S40):

1. Vì sao `int a = 7 / 2;` có thể làm người mới bất ngờ?
2. Vì sao không bao giờ nên dùng tràn số có dấu như một "mẹo quay vòng"?
3. Cho một trường hợp kiểm thử cho phần chặn tràn số.
4. Nêu một giả định mà máy tính của bạn nói rõ.

> [!question]- Tự kiểm tra
> 1. Cả hai toán hạng đều là số nguyên nên kết quả là 3, không phải 3.5, dù toán học nói là 3.5.
> 2. Đó là hành vi không xác định: C++ không hứa quay vòng với kiểu có dấu, và trình biên dịch có thể giả định nó không bao giờ xảy ra.
> 3. `2147483647 + 1` phải bị từ chối; `2147483646 + 1` phải in ra 2147483647.
> 4. Ví dụ: "cả hai số đều không âm" hoặc "÷ nghĩa là chia nguyên".

### 5.2 Kiểu nào được tính trước?

**Kiểu của biến đích không thay đổi phép tính đã xảy ra trước đó** (S41). Hãy ép kiểu một toán hạng **trước** phép toán khi phần thập phân là quan trọng:

```cpp
int a=1, b=2;
double x=(a+b)/2;
double y=(static_cast<double>(a)+b)/2;
```

> [!question]- Tự kiểm tra (trên lớp, S41)
> **Đáp án.** `x` bằng 1: `a + b` là `int` 3, và `3 / 2` là chia nguyên, bằng 1; chỉ sau đó 1 mới được đổi thành 1.0. `y` bằng 1.5: `a` thành 1.0, nên `1.0 + 2` là `double` 3.0, và 3.0 / 2 = 1.5.

### 5.3 Rà soát một đặc tả nhỏ

Một chương trình đọc nhiệt độ theo độ C và in ra độ F (S42):

```cpp
double fahrenheit = celsius * 9.0 / 5.0 + 32.0;
```

Trước khi code, hãy hỏi: "nhiệt độ" có cho phép giá trị dưới 0 không? Cần bao nhiêu chữ số thập phân? Dữ liệu nhập sai định dạng thì phải cho ra gì? (S42)

> [!question]- Tự kiểm tra (trên lớp, S42)
> Viết một "hợp đồng" cho dữ liệu nhập và hai trường hợp kiểm thử ở biên.
>
> **Một đáp án.** Hợp đồng: "dữ liệu nhập là một số thực, không nhỏ hơn −273.15 (độ không tuyệt đối); nếu không thì in thông báo lỗi." Kiểm thử: `-273.15` → `-459.67`; `-300` → báo lỗi. (Thêm: `0` → `32`, `100` → `212`.)

### 5.4 Thử thách tổng hợp

Xác định chính xác các giả định của chương trình này (S43):

```cpp
int n{}; std::cin >> n;
int result = n * 100 / 3;
std::cout << result;
```

Core: lần vết các giá trị thông thường và sửa phần xử lý nhập liệu. Explore: suy ra các điều kiện tiên quyết loại trừ tràn số và mất mát.

> [!question]- Tự kiểm tra (trên lớp, S43)
> **Lần vết.** `n = 7`: 700 / 3 = 233 (phần .33 bị mất do chia nguyên). `n = 30`: 3000 / 3 = 1000.
>
> **Các giả định.** (1) Dữ liệu nhập là một số nguyên hợp lệ: kiểm tra `if (std::cin >> n)`. (2) `n * 100` vừa một `int`: với `int` 32 bit, cần −21 474 836 ≤ n ≤ 21 474 836 (tức `INT_MIN / 100 ≤ n ≤ INT_MAX / 100`). Với `n = 21474837`, `n * 100` bị tràn, đó là hành vi không xác định. (3) Mất phần thập phân là chấp nhận được; nếu không, hãy tính `n * 100.0 / 3`.
>
> **Một dữ liệu hợp lệ:** `7`. **Một dữ liệu không hợp lệ:** `21474837`, hoặc `abc`.

### 5.5 Chuẩn bị cho Chủ đề 2

Ôn lại các toán tử so sánh và toán tử Boolean, và mang theo một câu quy định mơ hồ mà một chương trình có thể phải cài đặt. Tiếp theo: ra quyết định, bảng quyết định và kiểm thử (S44).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Dự đoán kết quả** của các chương trình ngắn: chia nguyên và ép kiểu (`7 / 2`, `(x + y) / n`, `static_cast<double>`), chuyển đổi kiểu (`static_cast<int>(3.9)`) (S15–S17, S41).
> - **Tràn số có dấu và không dấu**: không xác định và quay vòng; `-1 < 1u` (S19–S21).
> - **Viết điều kiện chặn tràn** cho `x + y` và giải thích vì sao nó đúng (S22–S23, S39).
> - **Đổi sang nhị phân** và tính `&`, `|` trên các giá trị nhỏ (S24–S25).
> - **Vì sao `0.1 + 0.2 != 0.3`** và vì sao phép so sánh cần dung sai (S26–S29).
> - **Phân loại lỗi**: lỗi biên dịch, sai kết quả, hành vi không xác định, nhập liệu thất bại (S8, S32).
> - **Thiết kế kiểm thử biên** cho một chương trình nhỏ (S14, S33).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Biên dịch được nghĩa là đúng."** Biên dịch chỉ kiểm tra ngữ pháp; lỗi logic và hành vi không xác định vẫn còn đó (S8).
- **"`int` chưa khởi tạo bằng 0."** Đọc nó là hành vi không xác định (S10).
- **"Lưu vào `double` thì giữ được phần thập phân."** `double b = (x + y) / n;` với các toán hạng `int` đã bị cắt trước khi được lưu (S16, S41).
- **"Tràn số thì quay vòng."** Chỉ đúng với `unsigned`. Với kiểu có dấu, đó là hành vi không xác định (S19–S20).
- **"−1 < 1u là đúng."** Trong C++ nó sai, vì −1 bị đổi thành một giá trị không dấu khổng lồ (S21).
- **"`0.1 + 0.2 == 0.3`."** Sai; hãy dùng dung sai (S26, S29).
- **"`s.size()` đếm số chữ cái."** Nó đếm byte; "á" chiếm 2 byte trong UTF-8 (S30).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Mô hình chương trình | `main` là điểm vào; câu lệnh chạy theo thứ tự | S6–S7 |
| Ba loại lỗi | cú pháp, logic, hành vi không xác định | S8 |
| Kiểu | `int` số nguyên chính xác; `double` số thực xấp xỉ; `bool`; `char` | S9 |
| Khởi tạo trước khi đọc | `int score = 10;` | S10 |
| Chọn kiểu theo ý nghĩa | số đếm → `int`; đại lượng đo → `double`; tiền → số xu nguyên | S11 |
| Kiểm tra việc nhập | `if (std::cin >> age)` | S12 |
| Chia nguyên | `7 / 2` = 3; ép kiểu trước để được 3.5 | S15–S16, S41 |
| Chuyển đổi kiểu | `double` → `int` cắt phần thập phân; ngoặc nhọn từ chối thu hẹp | S17, S31 |
| Giới hạn | `std::numeric_limits<int>::max()` | S18 |
| Tràn số | có dấu: không xác định; không dấu: quay vòng modulo $2^N$ | S19–S20 |
| Trộn có dấu/không dấu | `-1 < 1u` là sai; dùng `std::cmp_less` | S21 |
| Chặn trước khi tính | `x <= max - y` | S22–S23, S39 |
| Nhị phân và bit | 13 = `1101₂`; `&`, `\|` | S24–S25 |
| Số thực dấu phẩy động | xấp xỉ; khoảng cách tăng theo độ lớn; dùng dung sai | S26–S29, S3 |
| Văn bản | chữ UTF-8 có thể chiếm nhiều byte | S30 |
| Kiểm thử | thông thường, số 0, đầu mút, số âm, vừa vượt giới hạn | S33 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **entry point** (điểm vào) | nơi chương trình bắt đầu chạy: `main` |
| **undefined behaviour** (hành vi không xác định) | tình huống mà C++ không hứa hẹn kết quả cụ thể nào |
| **initialization** (khởi tạo) | cho một đối tượng giá trị đầu tiên |
| **assignment** (gán) | thay đổi giá trị của một đối tượng đã có |
| **integer division** (chia nguyên) | chia hai số nguyên và bỏ phần thập phân |
| **cast** (`static_cast`, ép kiểu) | chuyển đổi tường minh từ kiểu này sang kiểu khác |
| **narrowing** (thu hẹp) | chuyển sang một kiểu không chứa được mọi giá trị của kiểu ban đầu |
| **overflow** (tràn số) | kết quả quá lớn (hoặc quá nhỏ) so với kiểu của nó |
| **wrap around** (quay vòng) | vượt quá giá trị lớn nhất rồi bắt đầu lại từ 0 (kiểu không dấu) |
| **precondition** (điều kiện tiên quyết) | điều phải đúng trước khi một phép toán là an toàn |
| **floating-point** (dấu phẩy động) | cách biểu diễn xấp xỉ số thực (`float`, `double`) |
| **tolerance** (dung sai) | hai số được cách nhau bao xa mà vẫn coi là bằng nhau |
| **UTF-8** | cách mã hóa văn bản thông dụng, dùng 1 đến 4 byte cho mỗi ký tự |
| **sanitizer** | tùy chọn trình biên dịch kiểm tra một số lỗi khi chương trình chạy |
| **boundary test** (kiểm thử biên) | kiểm thử tại hoặc vừa vượt quá rìa của miền dữ liệu cho phép |

## Câu hỏi ôn tập

1. Khởi tạo và gán khác nhau thế nào? Vì sao phải khởi tạo một giá trị trước khi đọc nó?
2. Vì sao số xu nguyên có thể tốt hơn giá `double` khi cần tổng chính xác?
3. Cho giá trị của `7 / 2`, `static_cast<double>(7) / 2` và `7 % 2`.
4. Với `int x = 4, y = 7, n = 2;`, `x + y / n` và `(x + y) / n` bằng bao nhiêu?
5. Chuyện gì xảy ra khi tràn số có dấu? Khi tràn số không dấu?
6. Vì sao `(-1 < 1u)` cho kết quả false?
7. Viết điều kiện chặn giúp `x + y` an toàn với các giá trị `int` không âm, và giải thích vì sao nó đúng.
8. Đổi 19 sang nhị phân. `0b1010u | 0b1100u` bằng bao nhiêu ở hệ thập phân?
9. Vì sao `0.1 + 0.2 == 0.3` là sai? Vì sao một dung sai tuyệt đối cố định là không đủ?
10. Giải thích vì sao `x + 1.0 == x` đúng khi `x` là $2^{53}$.
11. `std::string("á").size()` trả về bao nhiêu, và vì sao?

> [!question]- Đáp án ngắn
> 1. Khởi tạo cho giá trị đầu tiên; gán thay đổi một giá trị đã có. Đọc giá trị chưa khởi tạo là hành vi không xác định (S10).
> 2. Cộng số nguyên là chính xác; `double` không lưu chính xác được các giá trị như 1.99, nên sai số tích lũy (S11, S26).
> 3. 3, 3.5, 1 (S15).
> 4. 7 và 5 (S16).
> 5. Có dấu: hành vi không xác định, không có kết quả nào được hứa hẹn. Không dấu: quay vòng theo modulo $2^N$ (S19–S20).
> 6. −1 bị đổi sang `unsigned`, thành 4 294 967 295 (với 32 bit), không nhỏ hơn 1 (S21).
> 7. `if (x >= 0 && y >= 0 && x <= std::numeric_limits<int>::max() - y)`. Khi đó x + y ≤ max và x + y ≥ 0, nên tổng vừa khít; `max - y` không thể tràn vì y ≥ 0 (S22, S39).
> 8. `10011₂`; 14 (S24–S25).
> 9. 0.1 và 0.2 không có dạng nhị phân chính xác, nên tổng là 0.30000000000000004 (S26). Khoảng cách giữa các double tăng theo độ lớn của chúng, nên một dung sai hợp với các giá trị gần 1 lại quá nhỏ ở gần $10^{16}$ (S27, S29).
> 10. Từ $2^{53}$ trở lên, hai double kề nhau cách nhau 2; $2^{53} + 1$ không biểu diễn được và được làm tròn về $2^{53}$ (S3, S27).
> 11. 2, vì `size()` đếm byte và "á" chiếm hai byte trong UTF-8 (S30).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 1, updated (local source)` (*Topic 1 · Values, types, input, and representation*, slide 1–44), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, chương 2–3.
- Walter Savitch, *Absolute C++*, 6th ed., chương 1–2.

Bài trước: [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]] · Bài sau: [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
