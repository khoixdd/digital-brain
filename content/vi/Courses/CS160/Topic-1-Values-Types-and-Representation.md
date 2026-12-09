---
title: "Chủ đề 1 — Giá trị, Kiểu dữ liệu, Nhập liệu và Biểu diễn (Values, Types, Input, and Representation)"
note_id: cs160-topic-1
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T1"
order: 101
sources:
  - "CS160_Topic1_Updated.pdf (slides 1–44)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "180ff44a8b51"
tags: [cs160, cpp, types, representation, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic1_Updated.pdf` (*Topic 1 · Values, types, input, and representation*). Ký hiệu **(S12)** chỉ slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code chạy được không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Chủ đề này tương ứng với **Chủ đề 1** (*Nhập môn Khoa học máy tính: giải quyết vấn đề, thuật toán và lập trình với C++*) trong đề cương môn học (§5, suy luận từ tiêu đề bộ slide) và thuộc chuỗi bài giảng C++ hiện đại cập nhật **(S1)**. Đi thẳng vào cách một chương trình C++ nhỏ vận hành và gặp lỗi, bài học kết hợp hai mức độ: **Core** (*viết và lần vết một chương trình nhỏ*) và **Explore** (*lập luận về các bảo đảm của ngôn ngữ và tình huống thất bại*) **(S1, S5)**.

Bài giảng được tổ chức theo năm chủ điểm trong mục lục **(S4)**:

1. **Mô hình chương trình và các kiểu cơ bản** — cấu trúc hàm `main`, biên dịch, khởi tạo so với phép gán, và chọn kiểu dữ liệu như một quyết định thiết kế.
2. **Nhập liệu, số học và bài thực hành đầu tiên (Lab 1)** — nhập/xuất định dạng theo luồng (stream), lỗi nhập liệu, bộ đổi đơn vị mét (Lab 1), phép chia nguyên và thứ tự phép toán.
3. **Ép kiểu và biểu diễn dữ liệu** — chuyển đổi thu hẹp (narrowing), `<limits>`, tràn số có dấu không xác định (undefined signed overflow) so với quay vòng modulo $2^N$ ở số không dấu (unsigned), bẫy so sánh hỗn hợp có dấu/không dấu, điều kiện tiền kiểm tràn số khi cộng, biểu diễn nhị phân/thao tác bit, độ chính xác dấu phẩy động và số byte trong UTF-8.
4. **Gỡ lỗi và máy tính an toàn (Lab 2)** — `const` và khởi tạo ngoặc nhọn, phân loại lỗi, thiết kế test ở biên, máy tính an toàn (Lab 2), công cụ kiểm tra UBSan, và chứng minh điều kiện cộng an toàn.
5. **Ôn tập và câu hỏi cuối buổi** — phiếu kiểm tra nhanh (exit ticket), bài toán ép kiểu và đặc tả, bài toán tổng hợp và chuẩn bị cho Chủ đề 2.

**Mục tiêu học tập.** Sau bài này, bạn có thể **(S2)**:

- viết một chương trình C++ hoàn chỉnh có nhập và xuất dữ liệu;
- lựa chọn kiểu dữ liệu C++ phù hợp và giải thích miền biểu diễn (range) của kiểu đó;
- phân biệt đáp án toán học với hành vi thực tế trong C++ (cắt phần thập phân, tràn số, quay vòng, chuyển đổi hỗn hợp dấu và làm tròn dấu phẩy động);
- thiết kế các ca kiểm thử ở biên và đầu vào không hợp lệ để phát hiện các giả định sai.

## 1. Câu hỏi mở đầu, quy trình học và mô hình chương trình

### 1.1 Mục tiêu buổi học, nghịch lý $2^{53}$ và hai mức độ thực hành

Sau khi nêu bốn mục tiêu học tập **(S2)**, bài giảng mở đầu bằng một bài toán dự đoán nhằm gợi mở giới hạn biểu diễn trên máy **(S3)**:

- **Câu hỏi gợi mở: bộ đếm dừng lại ở $2^{53}$ (S3).** Trong toán học, số nguyên luôn có số kế tiếp. Sinh viên được yêu cầu dự đoán kết quả hai phép so sánh dùng `double` và suy nghĩ xem điều này có ý nghĩa gì đối với một mã định danh (identifier) kích thước lớn:

```cpp
double x=9'007'199'254'740'992.0;
std::cout << std::boolalpha
          << (x+1.0==x) << " "
          << (x+2.0==x);
```

- **Hai mức độ trong cùng một nhiệm vụ (S5).** Mỗi bài tập đều có hai kỳ vọng: **Core** tập trung làm cho chương trình đúng với các trường hợp thông thường đã nêu, còn **Explore** đào sâu các giá trị biên, tính khả chuyển (portability) và cách dùng sai. Mọi sinh viên đều được yêu cầu giải thích ít nhất một ca kiểm thử đã làm thay đổi suy nghĩ của mình **(S5)**.

> [!note] Bổ sung (Supplementary) — giải thích nhanh cho câu hỏi $2^{53}$
> Khi chạy đoạn code ở slide 3, kết quả in ra là `true false`: `x` chính là $2^{53}$, nơi các giá trị `double` liên tiếp trong IEEE 754 cách nhau $2.0$ đơn vị. Cộng thêm `1.0` rơi đúng vào điểm giữa $2^{53}$ và $2^{53} + 2$ rồi bị làm tròn ngược về `x`, trong khi `x + 2.0` tiến tới giá trị `double` biểu diễn được tiếp theo. Mục 4.3 sẽ giải thích chi tiết cơ chế này cùng với các slide 26–27.

### 1.2 Lần vết chương trình đầu tiên, cấu trúc chương trình và biên dịch

Trước khi đưa ra thuật ngữ hình thức, slide yêu cầu lần vết từng dòng một chương trình tuần tự **(S6)**:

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

Bốn quy tắc cấu trúc chi phối chương trình này **(S7)**:

- `main` là **điểm bắt đầu (entry point)** nơi quá trình thực thi khởi phát.
- Các **câu lệnh (statement)** thực hiện công việc theo trình tự tuần tự.
- Một **khai báo (declaration)** giới thiệu một đối tượng có tên (như `int x = 7;`).
- **Trình biên dịch (compiler)** chẩn đoán một số lỗi trước khi chương trình chạy.

Một chương trình chào tối giản bằng C++ **(S7)**:

```cpp
#include <iostream>
int main() {
  std::cout << "Hello, FIT!\n";
  return 0;
}
```

**Biên dịch, chạy và quan sát (S8).** Mã nguồn trở thành tệp thực thi thông qua quá trình biên dịch, nhưng **biên dịch thành công không đồng nghĩa với hành vi đúng**. Lỗi có thể là **lỗi cú pháp (syntax error)**, **lỗi logic (logic error)** hoặc **hành vi không xác định (undefined behavior)**. Slide nêu mẫu câu lệnh biên dịch `g++ [flags] [input_files] -o [output_executable]` và khuyến nghị biên dịch theo chuẩn C++20 với các cảnh báo chặt chẽ **(S8)**:

```bash
g++ -std=c++20 -Wall -Wextra -pedantic main.cpp -o main
./main
```

> [!example] Bổ sung (Supplementary) — lần vết S6 và phân loại lỗi ở S8
> - **Lần vết S6:** `int x = 7;` tạo biến `x` với giá trị đầu `7`; lệnh `std::cout` thứ nhất in `7`; `x = x + 2;` đọc `7`, tính `9` và gán lại vào `x`; lệnh `std::cout` thứ hai in `9`; `return 0;` báo kết thúc bình thường.
> - **Phân loại các lỗi ở S8:** *viết sai tên* (ví dụ `std::cuot`) là **lỗi cú pháp/biên dịch** bị bắt trước khi chạy; *sai công thức* (ví dụ quên dấu ngoặc khi tính trung bình) biên dịch bình thường nhưng gây **lỗi logic** (kết quả sai); *truy cập ngoài phạm vi (out-of-range access)* (ví dụ đọc vượt biên mảng) biên dịch bình thường nhưng gây **hành vi không xác định**.

### 1.3 Giá trị, kiểu dữ liệu, khởi tạo và phép gán

Một **kiểu dữ liệu (type)** xác định cả **các phép toán được phép** lẫn **các ràng buộc biểu diễn** của một đối tượng **(S9)**:

- `int` dùng cho giá trị số nguyên;
- `double` xấp xỉ giá trị số thực;
- `bool` nhận `true`/`false`;
- `char` lưu một đơn vị mã ký tự (character code unit).

```cpp
int count = 3;
double ratio = 1.5;
bool ready = true;
char grade = 'A';
```

**Khởi tạo (initialization) và phép gán (assignment) (S10):**

- **Khởi tạo** cấp cho đối tượng **giá trị đầu tiên** ngay khi nó được tạo (`int score = 10;`).
- **Phép gán** thay đổi giá trị của một **đối tượng đã tồn tại** (`score = score + 5;`).
- **Quy tắc:** chỉ đọc giá trị **sau khi** biến đã được khởi tạo. Khai báo `int missing;` không có giá trị khởi tạo để lại giá trị bất định trong bộ nhớ tự động, nên việc đọc `missing` là không hợp lệ **(S10)**.

> [!note] Bổ sung (Supplementary) — tại sao đọc `missing` lại không hợp lệ
> Trong C++, đọc một biến cục bộ `int` chưa được khởi tạo (`int missing; std::cout << missing;`) gây ra **hành vi không xác định (undefined behavior)**. Trình biên dịch không có nghĩa vụ gán `0` cho biến cục bộ; luôn khởi tạo đối tượng khi khai báo, ví dụ `int missing{};`.

### 1.4 Chọn kiểu dữ liệu là một quyết định thiết kế

Việc chọn kiểu dữ liệu phải phản ánh đúng miền bài toán chứ không chọn tùy tiện **(S11)**:

- Một **số đếm (count)** cần thể hiện miền số nguyên.
- Một **đại lượng đo đạc** (như độ dài hoặc khối lượng) có thể cần kiểu dấu phẩy động (`double`).
- **Tiền tệ tính theo đơn vị nhỏ nhất** (ví dụ xu `cents` bằng số nguyên thay vì đô-la bằng `double`) thường tránh được các bất ngờ do làm tròn nhị phân **(S11)**:

```cpp
int cents = 199;
double price = 1.99;
```

> [!note] Bổ sung (Supplementary) — cộng chính xác 100 mức giá (câu hỏi trên lớp S11)
> Để tính **chính xác** tổng của 100 mức giá như `$1.99`, hãy chọn **số nguyên theo đơn vị nhỏ nhất** (`int cents = 199;` hoặc `long long` nếu tổng lớn). Trong `double` nhị phân chuẩn IEEE 754, `1.99` không biểu diễn được chính xác, nên cộng `1.99` một trăm lần có thể tích lũy sai số làm tròn nhị phân, còn `100 * 199 = 19900` xu thì hoàn toàn chính xác.

## 2. Nhập liệu, Số học và Lab 1

### 2.1 Nhập xuất và lỗi trạng thái luồng

Trong nhập/xuất theo luồng (stream I/O) của C++ **(S12)**:

- **Toán tử trích (`>>`)** đọc dữ liệu có định dạng vào biến.
- **Toán tử chèn (`<<`)** in một giá trị ra luồng xuất.
- **Lỗi nhập liệu làm các giả định phía sau mất tin cậy:** nếu việc đọc thất bại (ví dụ người dùng nhập chữ cái khi chương trình chờ `int`), mã nguồn phía sau không được giả định biến đã nhận được giá trị mới hợp lệ **(S12)**:

```cpp
int age{};
if (std::cin >> age) {
  std::cout << "Age: " << age << "\n";
}
```

> [!note] Bổ sung (Supplementary) — điều gì xảy ra khi `std::cin >> age` thất bại
> Khi người dùng nhập `"abc"` cho `int age{};`, `std::cin` bật cờ `failbit`, giữ nguyên các ký tự không phải số trong bộ đệm nhập và gán `0` vào `age` (từ chuẩn C++11, phép trích số thất bại sẽ đặt biến về `0`). Kiểm tra `if (std::cin >> age)` đánh giá `std::cin` trong ngữ cảnh boolean (`true` chỉ khi luồng không ở trạng thái lỗi), ngăn chương trình xử lý tiếp dữ liệu hỏng.

### 2.2 Lab 1: bộ đổi đơn vị và các ca kiểm tra

**Đặc tả Lab 1 (S13):**

- **Đầu vào:** một khoảng cách tính bằng mét (`double metres{};`).
- **Đầu ra:** các giá trị tương đương theo kilômét và xentimét (ví dụ: `2.5 m is 0.0025 km or 250 cm`).
- **Core:** tính bằng `double` và ghi rõ nhãn đơn vị.
- **Explore:** quyết định cách xử lý đầu vào không hợp lệ.

```cpp
#include <iostream>
int main() {
  double metres{};
  // read, calculate, display
}
```

**Các ca rà soát cho Lab 1 (S14):**

- Thử với `0`, một giá trị thập phân (ví dụ `2.5`) và một giá trị lớn.
- Kiểm tra sự nhất quán giữa nhãn đơn vị và hệ số quy đổi (`metres / 1000.0` cho km, `metres * 100.0` cho cm).
- Xem xét chương trình giả định gì về **đầu vào âm** (với khoảng cách vật lý, giá trị âm thường phải bị từ chối trừ khi bài toán cho phép độ dời có dấu) **(S14)**.

> [!example] Bổ sung (Supplementary) — lời giải Lab 1 có kiểm tra đầu vào
> ```cpp
> #include <iostream>
>
> int main() {
>     double metres{};
>     if (!(std::cin >> metres)) {
>         std::cerr << "Error: invalid numeric input.\n";
>         return 1;
>     }
>     if (metres < 0.0) {
>         std::cerr << "Error: distance cannot be negative.\n";
>         return 1;
>     }
>     double kilometres = metres / 1000.0;
>     double centimetres = metres * 100.0;
>     std::cout << metres << " m is " << kilometres
>               << " km or " << centimetres << " cm\n";
>     return 0;
> }
> ```
> Ca kiểm thử viết trước khi chạy: `0` $\to$ `0 m is 0 km or 0 cm`; `2.5` $\to$ `2.5 m is 0.0025 km or 250 cm`; `-3` $\to$ báo lỗi và thoát với mã `1`.

### 2.3 Phép chia nguyên và thứ tự phép toán số học

**Phép chia nguyên (S15):**

- Với hai toán hạng nguyên, `/` thực hiện **phép chia nguyên** và bỏ phần thập phân (cắt về phía `0`).
- Ép kiểu một toán hạng sang `double` **trước** phép chia sẽ đổi phép tính sang chia số thực.
- **Toán tử chia lấy dư (`%`)** áp dụng cho các số nguyên **(S15)**:

```cpp
int a = 7, b = 2;
std::cout << a / b << "\n";
std::cout << static_cast<double>(a) / b << "\n";
std::cout << a % b << "\n";
```

**Thứ tự phép toán (S16):**

- **Dấu ngoặc tròn** làm rõ ý đồ tính toán.
- Phép nhân (`*`), chia (`/`) và lấy dư (`%`) ưu tiên cao hơn cộng/trừ và **kết hợp từ trái sang phải**.
- **Các kết quả trung gian có kiểu và miền giá trị riêng:** kiểu của biến đích ở vế trái dấu `=` không làm thay đổi cách tính các biểu thức con ở vế phải **(S16)**:

```cpp
int x = 4, y = 7, n = 2;
double a = x + y / n;
double b = (x + y) / n;
double c = static_cast<double>(x + y) / n;
```

> [!example] Bổ sung (Supplementary) — kết quả đã kiểm chứng cho S15 và S16
> - **Đầu ra S15:** `a / b` in `3` (`int / int`); `static_cast<double>(a) / b` nâng `b` lên `double` và in `3.5`; `a % b` in `1` (vì $7 = 3 \times 2 + 1$).
> - **Đầu ra S16:**
>   - `a`: `y / n` là `7 / 2 = 3` (`int`), rồi `4 + 3 = 7` (`int`), chuyển sang `double` $\to$ `7`.
>   - `b`: `(x + y)` là `11` (`int`), rồi `11 / 2 = 5` (`int`), chuyển sang `double` $\to$ `5`.
>   - `c`: `static_cast<double>(11) / 2` nâng `2` thành `2.0` và chia theo `double` $\to$ `5.5`.

## 3. Chuyển đổi kiểu, Giới hạn số nguyên và Tràn số

### 3.1 Chuyển đổi thu hẹp và cắt phần thập phân

Chuyển một giá trị dấu phẩy động sang `int` sẽ **cắt phần thập phân về phía 0** khi phần nguyên biểu diễn được trong `int` **(S17)**:

- **Chuyển đổi thu hẹp (narrowing conversion)** (như từ `double` sang `int`) có thể âm thầm làm thay đổi giá trị khi dùng `=` hoặc `static_cast`, hoặc bị **trình biên dịch báo lỗi/cảnh báo** khi dùng **khởi tạo ngoặc nhọn `{}`**.
- Phép toán hỗn hợp giữa kiểu có dấu (signed) và không dấu (unsigned) cũng cần đặc biệt cẩn trọng **(S17)**:

```cpp
double x = 3.9;
int a = static_cast<int>(x);
// int b{3.9}; // narrowing diagnostic
```

> [!note] Bổ sung (Supplementary) — lợi ích của khởi tạo ngoặc nhọn `{}`
> Trong `int a = static_cast<int>(3.9);`, `a` nhận `3` (phần `.9` bị cắt bỏ chứ không làm tròn thành `4`; tương tự, `static_cast<int>(-3.9)` là `-3`). Còn `int b{3.9};` gây lỗi biên dịch về chuyển đổi thu hẹp theo chuẩn C++ vì `3.9` không biểu diễn chính xác được bằng `int`.

### 3.2 Độ rộng bit hữu hạn và `<limits>`

Kiểu `int` có **giới hạn hữu hạn** vì bộ nhớ chỉ dùng một số bit hữu hạn, và **độ rộng chính xác của `int` phụ thuộc vào trình biên dịch/nền tảng** (ví dụ hệ 16-bit so với 32-bit) **(S18)**. Hãy dùng `<limits>` thay vì tự gán các hằng số giới hạn cứng **(S18)**:

```cpp
#include <limits>
std::cout << std::numeric_limits<int>::max();
```

> [!note] Bổ sung (Supplementary) — giới hạn điển hình của `int` 32-bit
> Trên các nền tảng máy tính 64-bit phổ biến (LP64 trên Linux/macOS, LLP64 trên Windows), `int` rộng 32 bit: `std::numeric_limits<int>::min()` là `-2147483648` ($-2^{31}$) và `std::numeric_limits<int>::max()` là `2147483647` ($2^{31} - 1$). Do chuẩn C++ chỉ bảo đảm `int` có ít nhất 16 bit, mã nguồn khả chuyển luôn truy vấn `std::numeric_limits<int>`.

### 3.3 Tràn số có dấu là hành vi không xác định

Khi kết quả toán học của một phép toán số nguyên có dấu vượt ra ngoài đoạn biểu diễn `[min(), max()]`, **tràn số có dấu (signed overflow)** xảy ra **(S19)**:

- **C++ không hứa hẹn cơ chế quay vòng bù hai (two's-complement wraparound) cho tràn số có dấu** — tràn số nguyên có dấu là **hành vi không xác định (UB)**.
- Việc quan sát thấy một con số quay vòng cụ thể trên một máy **không phải là bằng chứng cho một bảo đảm của ngôn ngữ**; trình biên dịch tối ưu hóa được phép giả định tràn số có dấu không bao giờ xảy ra và tối ưu các nhánh điều kiện dựa trên giả định đó **(S19)**:

```cpp
int x = std::numeric_limits<int>::max();
// Avoid evaluating x + 1 as a demonstration of output.
```

> [!note] Bổ sung (Supplementary) — vì sao trình biên dịch không coi `x + 1` là quay vòng hợp lệ
> Trả lời câu hỏi trên lớp S19: trình biên dịch **không thể** bảo đảm `x + 1` quay vòng một cách khả chuyển; trái lại, vì tràn số có dấu là UB, bộ tối ưu có thể suy luận `x + 1 > x` luôn đúng với mọi `int x` hợp lệ và xóa bỏ các phép kiểm tra tràn số viết *sau* phép cộng (như `if (x + 1 < x)`). Do đó, mọi kiểm tra tràn số phải thực hiện **trước** khi tính `x + 1`.

### 3.4 Số học không dấu quay vòng modulo $2^N$

Ngược lại, **số học trên số nguyên không dấu (unsigned) được định nghĩa theo modulo $2^N$** đối với kiểu không dấu rộng $N$ bit **(S20)**:

- Trừ `1u` khỏi `unsigned int x = 0;` cho ra $2^N - 1$ (ví dụ `4294967295` với `unsigned int` 32-bit).
- Tuy nhiên, **bảo đảm quay vòng này không làm `unsigned` trở thành lựa chọn mặc định tốt cho mọi biến đếm**, vì trừ lùi qua `0` sẽ âm thầm nhảy vọt lên một số rất lớn và phép so sánh hỗn hợp có dấu/không dấu dễ gây lỗi **(S20)**:

```cpp
unsigned int x = 0;
std::cout << x - 1u << "\n";
```

> [!note] Bổ sung (Supplementary) — vòng lặp đếm ngược bằng `unsigned` sai như thế nào (S20)
> Một lỗi kinh điển là `for (unsigned int i = n; i >= 0; --i) { ... }`. Vì `unsigned int` **luôn luôn** $\ge 0$, khi `i` bằng `0` và thực hiện `--i`, `i` quay vòng modulo $2^N$ thành $2^N - 1$ (`4294967295`), khiến điều kiện `i >= 0` mãi mãi đúng và tạo ra vòng lặp vô hạn.

### 3.5 Hỗn hợp có dấu và không dấu: một cái bẫy quyết định

Về mặt toán học, $-1 < 1$ là đúng. Nhưng so sánh một `int` có dấu với một số `unsigned` trong C++ có thể cho kết quả ngược lại **(S21)**:

```cpp
int debt=-1; unsigned limit=1u;
std::cout << std::boolalpha
       << (debt<limit) << " "
       << std::cmp_less(debt,limit);
```

- Khi so sánh `int` và `unsigned` bằng `<`, quy tắc **chuyển đổi số học thông thường (usual arithmetic conversions)** của C++ ép toán hạng có dấu `debt` sang kiểu chung **`unsigned int`**. Do đó `-1` biến thành $2^{32} - 1 = 4{,}294{,}967{,}295$ (trên `unsigned` 32-bit), nên `debt < limit` trả về **`false`**, và cờ `-Wsign-compare` phát cảnh báo **(S21)**.
- Trong **C++20**, hàm `std::cmp_less(debt, limit)` (trong `<utility>`) so sánh đúng giá trị toán học của hai số nguyên khác tính chất dấu và trả về **`true`** **(S21)**.

### 3.6 Điều kiện tiền kiểm phép cộng an toàn cho một dấu và cả hai dấu

Để ngăn tràn số có dấu, **hãy kiểm tra điều kiện tiên quyết trước khi tính `x + y`** **(S22–S23)**:

1. **Chỉ xét số không âm (S22):** với `x >= 0` và `y >= 0`, `x + y` nằm trong `int` khi và chỉ khi $x \le \max - y$:

```cpp
if (x >= 0 && y >= 0 &&
    x <= std::numeric_limits<int>::max() - y) {
  int sum = x + y;
}
```

2. **Cho cả hai dấu (S23):** với mọi cặp giá trị `int` `x` và `y` (viết tắt `MAX` là `std::numeric_limits<int>::max()` và `MIN` là `std::numeric_limits<int>::min()`):

```cpp
if (y>0 && x>MAX-y) return false;
if (y<0 && x<MIN-y) return false;
return true; // x+y now fits
```

> [!note] Bổ sung (Supplementary) — vì sao bản thân `MAX - y` và `MIN - y` không bị tràn (S23)
> - Khi $y > 0$, ta có $1 \le y \le \text{MAX}$, nên $0 \le \text{MAX} - y \le \text{MAX} - 1$. Cả hai đầu mút đều nằm trong $[\text{MIN}, \text{MAX}]$, nên `MAX - y` luôn xác định.
> - Khi $y < 0$, ta có $\text{MIN} \le y \le -1$, nên $\text{MIN} + 1 \le \text{MIN} - y \le 0$ (ngay cả ở biên cực đoan $y = \text{MIN}$, $\text{MIN} - \text{MIN} = 0$). Kết quả toán học luôn nằm trong $[\text{MIN}, \text{MAX}]$, nên `MIN - y` không bao giờ tràn. Hãy để ý lý do ta viết `MIN - y` thay vì `MIN + (-y)`: trong hệ bù hai, riêng `-MIN` sẽ bị tràn số, trong khi `MIN - y` hoàn toàn an toàn!
> - Khi $y = 0$, cả hai câu lệnh `if` đều không kích hoạt, và $x + 0 = x$ luôn vừa trong `int`.

## 4. Biểu diễn nhị phân, Thao tác bit, Dấu phẩy động và Văn bản

### 4.1 Biểu diễn nhị phân

Trong hệ đếm cơ số 2 (**nhị phân**), **giá trị hàng tăng gấp đôi từ phải sang trái** ($1, 2, 4, 8, 16, \dots$) **(S24)**:

- $13 = 8 + 4 + 1$, nên $13 = 1101_2$.
- **$N$ bit mã hóa được $2^N$ mẫu bit (pattern) phân biệt** **(S24)**.

> [!note] Bổ sung (Supplementary) — bài tập trên lớp S24
> - **Đổi $19$ sang nhị phân:** $19 = 16 + 2 + 1 = 1\cdot 2^4 + 0\cdot 2^3 + 0\cdot 2^2 + 1\cdot 2^1 + 1\cdot 2^0 = 10011_2$.
> - **Vì sao miền giá trị phụ thuộc vào tính chất có dấu/không dấu:** $N$ bit luôn chỉ có $2^N$ tổ hợp bit. Nếu diễn giải là **không dấu (unsigned)**, toàn bộ $2^N$ tổ hợp biểu diễn các số nguyên không âm $[0, 2^N - 1]$. Nếu diễn giải là **có dấu (signed)** (như bù hai), khoảng một nửa số tổ hợp phải dành cho số âm, đưa miền giá trị về $[-2^{N-1}, 2^{N-1} - 1]$.

### 4.2 Bit và các phép toán thao tác bit

Các toán tử thao tác bit (bitwise) tác động trực tiếp lên dãy bit của đối tượng nguyên **(S25)**:

- `&` (**bitwise AND**) kiểm tra các bit `1` chung (bit kết quả là `1` khi và chỉ khi cả hai toán hạng đều có bit `1` ở vị trí đó).
- `|` (**bitwise OR**) gộp các bit `1` (bit kết quả là `1` nếu ít nhất một toán hạng có bit `1`).
- `<<` (**dịch trái — left shift**) dịch mẫu bit sang trái theo các quy tắc phụ thuộc kiểu dữ liệu.
- **Khuyến nghị:** hãy dùng **kiểu không dấu (`unsigned`)** cho các ví dụ minh họa mặt nạ bit (tránh bẫy dịch bit dấu) **(S25)**:

```cpp
unsigned a = 0b1010u, b = 0b1100u;
std::cout << (a & b) << " " << (a | b);
```

> [!example] Bổ sung (Supplementary) — đầu ra thập phân của S25
> - `a` $= 1010_2 = 10$, `b` $= 1100_2 = 12$.
> - `a & b` $= 1000_2 = 8$.
> - `a | b` $= 1110_2 = 14$.
> - Kết quả in ra: `8 14`.

### 4.3 Dấu phẩy động chỉ là xấp xỉ (và lời giải cho nghịch lý $2^{53}$)

Số dấu phẩy động **không** biểu diễn được mọi số thực và cũng không biểu diễn được mọi số thập phân ngắn **(S26)**:

- Nhiều phân số thập phân (như `0.1`, `0.2`, `0.3`) **không có khai triển nhị phân hữu hạn** (tương tự $1/3 = 0.333\dots$ lặp vô hạn ở hệ 10, $1/10 = 0.0001100110011\dots_2$ lặp vô hạn ở hệ 2).
- Một biến `double` chỉ lưu **một giá trị gần đúng biểu diễn được**.
- Các sai số làm tròn nhỏ có thể **tích lũy** qua nhiều phép tính hoặc **triệt tiêu** chữ số có nghĩa **(S26)**:

```cpp
double x = 0.1 + 0.2;
std::cout << std::boolalpha << (x == 0.3);
```

Đoạn mã in ra **`false`**: với 17 chữ số có nghĩa, `0.1 + 0.2` cho `0.30000000000000004`, trong khi giá trị `double` gần `0.3` nhất là `0.29999999999999999` **(S26)**.

> [!note] Bổ sung (Supplementary) — kết nối lại với Slide 3 ($2^{53}$)
> Kiểu `double` chuẩn IEEE 754 dùng 64 bit: 1 bit dấu, 11 bit số mũ và **53 bit độ chính xác phần định trị (significand)** (52 bit phần lẻ lưu trực tiếp cộng thêm 1 bit `1` ngầm định cho số chuẩn hóa).
> - Mọi số nguyên trong $[0, 2^{53}]$ đều biểu diễn **chính xác** được trong `double`.
> - Trên đoạn $[2^{53}, 2^{54})$, số mũ cố định trọng số của bit thấp nhất bằng $2^{53 - 52} = 2.0$. Do đó các giá trị `double` liên tiếp là $2^{53}, 2^{53} + 2, 2^{53} + 4, \dots$.
> - Ở Slide 3, `x = 9'007'199'254'740'992.0` bằng $2^{53}$. Tính `x + 1.0` rơi chính giữa $2^{53}$ và $2^{53} + 2$; quy tắc làm tròn gần nhất đến bit chẵn (round-to-nearest-even) của IEEE 754 chọn giá trị có bit cuối bằng `0`, tức là $2^{53} = x$. Vì vậy `x + 1.0 == x` là `true`, khiến bộ đếm `x += 1.0` đứng yên mãi mãi! Ngược lại, `x + 2.0` biểu diễn được chính xác nên `x + 2.0 == x` là `false`. Với các mã định danh lớn (như ID 64-bit), lưu vào `double` sẽ âm thầm làm nhiều ID khác nhau trên $2^{53}$ bị gộp thành một!

### 4.4 Khoảng cách phụ thuộc độ lớn, mất tính kết hợp và ngưỡng sai số

**Độ chính xác phụ thuộc vào độ lớn (S27):**

- `std::numeric_limits<double>::epsilon()` mô tả khoảng cách ngay phía trên `1.0` ($2^{-52} \approx 2.2204460492503131 \times 10^{-16}$).
- Ở độ lớn lớn hơn nhiều, các số `double` kề nhau cách xa nhau hơn hẳn **(S27)**:

```cpp
double a=std::nextafter(1.0,2.0)-1.0;
double b=std::nextafter(1e16,2e16)-1e16;
std::cout << std::setprecision(17) << a << " " << b;
```

- Tại `1.0`, `a` bằng `2.2204460492503131e-16`. Tại $10^{16}$ (nằm trong $[2^{53}, 2^{54})$), `b` bằng **`2`**! Vì khoảng cách giữa các số tăng tỷ lệ thuận với độ lớn, **một ngưỡng sai số tuyệt đối cố định không thể dùng chung** cho các thang đo khác nhau **(S27)**.

**Đại số có thể đổi thứ tự phép cộng dấu phẩy động không? (S28):**

Trên tập số thực, $(10^{16} + (-10^{16})) + 1 = 10^{16} + ((-10^{16}) + 1) = 1$. Trong `double`, phép cộng dấu phẩy động **không có tính kết hợp** **(S28)**:

```cpp
double big=1e16;
double a=(big+(-big))+1.0;
double b=big+((-big)+1.0);
std::cout << a << " " << b;
```

- Với `a`, `big + (-big)` triệt tiêu sạch thành `0.0`, rồi `0.0 + 1.0` cho **`1`**.
- Với `b`, biểu thức con bên trong `(-big) + 1.0` là **giá trị trung gian đầu tiên bị mất thông tin**: vì khoảng cách quanh $10^{16}$ là $2.0$, cộng `1.0` vào `-1e16` làm tròn ngược về `-1e16`. Sau đó `big + (-big)` cho **`0`**! Chương trình in ra `1 0` **(S28)**.

**Độ chính xác và thang đo (S29):**

- Một ngưỡng sai số thô có thể phù hợp với đại lượng đo đạc, nhưng **chỉ dùng sai số tuyệt đối sẽ thất bại ở các thang đo chênh lệch lớn**, và **các quy tắc tài chính thập phân chính xác đòi hỏi kiểu biểu diễn phù hợp** (như số nguyên đơn vị nhỏ nhất hoặc số học thập phân) **(S29)**.
- Hàm kiểm tra gần bằng nhau kết hợp sai số tuyệt đối và tương đối **(S29)**:

```cpp
bool close(double a, double b, double absTol, double relTol) {
  return std::abs(a-b) <= std::max(absTol,
     relTol*std::max(std::abs(a),std::abs(b)));
}
```

> [!note] Bổ sung (Supplementary) — điều gì xảy ra với `NaN` và vô cực trong `close()` (S29 Explore)
> Kiểm thử `close(a, b, 1e-9, 1e-9)` trong C++ cho thấy các bẫy tinh vi của IEEE 754:
> - **Nếu một trong hai toán hạng là `NaN`:** `a - b` là `NaN` và mọi phép so sánh `<=` với `NaN` đều trả về **`false`** (vì thế `close(NaN, NaN, ...)` là `false`).
> - **Nếu cả hai đều là `+inf`:** `(+inf) - (+inf)` là **`NaN`**, khiến `close(+inf, +inf, ...)` bất ngờ trả về **`false`**!
> - **Nếu `a = +inf` và `b = -inf` (hoặc `b = 1.0`):** `std::abs(a - b)` là `+inf` và `relTol * std::max(std::abs(a), std::abs(b))` cũng là `+inf` (với `relTol > 0`), nên `+inf <= +inf` cho kết quả **`true`**!
> Hàm so sánh số thực tin cậy cần kiểm tra `std::isnan` và `std::isinf` (`a == b` nếu cùng vô cực, `false` nếu ngược lại) **trước** khi thực hiện phép trừ.

### 4.5 Ký tự và số byte của văn bản

Kiểu `char` lưu **một đơn vị mã (byte)**, không nhất thiết tương ứng với một ký tự hiển thị mà mắt người nhìn thấy **(S30)**:

- **UTF-8** dùng **nhiều byte** cho nhiều ký tự tiếng Việt (và các ký tự Unicode ngoài ASCII).
- **Không giả định `string.length()` (hay `.size()`) đếm số ký tự hiển thị** **(S30)**:

```cpp
std::string s = "á";
std::cout << s.size();
```

Trong mã hóa UTF-8, `"á"` (U+00E1) chiếm **2 byte** (`0xC3 0xA1`), nên `s.size()` in ra `2` (và các ký tự tiếng Việt dựng sẵn có hai dấu như `"ệ"` chiếm tới **3 byte**) **(S30)**.

## 5. Khai báo rõ ràng, Gỡ lỗi, Kiểm thử và Máy tính an toàn

### 5.1 Ý nghĩa của một khai báo

Khai báo rõ ràng giúp thể hiện bất biến trực tiếp trong mã nguồn **(S31)**:

- `const` truyền đạt rằng giá trị **không thể bị gán lại** sau khi khởi tạo.
- **Tên biến và đơn vị** rõ ràng giúp phơi bày các giả định ẩn.
- **Khởi tạo ngoặc nhọn `{}`** giúp phát hiện chuyển đổi thu hẹp ngay lúc biên dịch **(S31)**:

```cpp
const double taxRate{0.08};
int students{35};
// int bad{3.5};
```

### 5.2 Phân loại lỗi (Bug Court) và thiết kế kiểm thử theo biên

**Bug Court: bốn loại rắc rối (S32):**

1. **Lỗi biên dịch (compile error):** chương trình vi phạm cú pháp hoặc quy tắc kiểu và không thể dịch được.
2. **Kết quả sai (wrong answer):** chương trình biên dịch và chạy được, nhưng vi phạm yêu cầu bài toán.
3. **Hành vi không xác định (undefined behavior):** ngôn ngữ không hứa hẹn kết quả nào.
4. **Lỗi nhập liệu (input failure):** dữ liệu đầu vào không thỏa giả định phân tích cú pháp (parsing).

```cpp
int n{}; std::cin >> n;
int avg = 7 / 2;
// int uninit; std::cout << uninit;
```

> [!example] Bổ sung (Supplementary) — phân loại các trường hợp ở Slide 32
> - `int n{}; std::cin >> n;` (không kiểm tra `if (std::cin >> n)`): nếu người dùng nhập `"hello"`, đây là **lỗi nhập liệu**; `n` giữ `0` và chương trình âm thầm chạy tiếp với dữ liệu sai.
> - `int avg = 7 / 2;`: biên dịch và chạy trơn tru, lưu `3` thay vì `3.5` — nếu yêu cầu lấy trung bình thập phân, đây là **kết quả sai** (lỗi logic).
> - `int uninit; std::cout << uninit;`: **hành vi không xác định** (đọc biến cục bộ chưa khởi tạo).
> - Viết `int bad{3.5};` ở Slide 31 là **lỗi biên dịch**.

**Thiết kế kiểm thử bắt đầu từ các biên (S33):**

- Kiểm tra **giá trị thông thường**, **giá trị 0** và **các điểm đầu mút** (như `max()` và `min()`).
- Dùng **giá trị âm** khi miền đầu vào cho phép (hoặc để kiểm tra việc từ chối khi miền cấm số âm).
- Dùng giá trị **vừa vượt quá một giới hạn quy định** (ví dụ `max` so với `max + 1` trên đầu vào toán học) **(S33)**.

### 5.3 Lab 2: đặc tả máy tính an toàn, mã khởi đầu và rà soát chéo

**Đặc tả Lab 2 (S34):**

- Đọc hai số **`int` không âm** và một toán tử `+`, `-`, `*`, hoặc `/` (trên slide ký hiệu là `+`, `−`, `×`, hoặc `÷`).
- **Core:** xử lý **toán tử không hợp lệ** và **chia cho 0**.
- **Explore:** ngăn tràn số **trước khi** thực hiện `+` và `*`.
- Xuất ra kết quả hoặc một thông báo lỗi rõ ràng; quy định tường minh phép chia nguyên **(S34)**.

**Mã khởi đầu Lab 2 (S35)** xây dựng một luồng đọc hợp lệ trước khi thêm các nhánh báo lỗi:

```cpp
#include <iostream>
#include <limits>
int main() {
  int a{}, b{}; char op{};
  if (!(std::cin >> a >> op >> b)) return 1;
  // validate domain and operation
}
```

**Danh mục rà soát chéo (peer review) (S36):**

- Kiểm tra cách xử lý **lỗi nhập liệu** và **số chia bằng 0**.
- Giải thích rõ `7 ÷ 2` in ra `3` (chia nguyên) hay `3.5`.
- Tìm **một đầu vào làm hỏng một lời giải không kiểm tra kỹ** (ví dụ `2000000000 + 2000000000` hoặc `-5 + 3` khi yêu cầu đầu vào không âm) **(S36)**.

> [!note] Bổ sung (Supplementary) — chứng minh các điều kiện chặn tràn số cho Lab 2 (S35 Explore)
> Với hai số nguyên không âm $a \ge 0, b \ge 0$ và cận trên $M = \text{std::numeric\_limits<int>::max()}$:
> - **Phép cộng ($a + b$):** tràn số xảy ra khi và chỉ khi $a > M - b$. Vì $b \ge 0$, $0 \le M - b \le M$, nên phép kiểm tra `a > M - b` không bao giờ bị tràn.
> - **Phép nhân ($a \times b$):** nếu $b = 0$, tích bằng $0$ (luôn vừa; tuyệt đối không chia cho $b = 0$). Nếu $b > 0$, $a \times b \le M \iff a \le \lfloor M / b \rfloor$, nên tràn số xảy ra khi và chỉ khi `b != 0 && a > M / b`.
> - **Phép trừ ($a - b$):** với $a, b \in [0, M]$, $a - b \in [-M, M]$; trên hệ bù hai có $\text{MIN} = -M - 1$, nên $a - b$ luôn vừa trong `int`.
> - **Phép chia ($a / b$):** với $a, b \ge 0$, trường hợp lỗi duy nhất là `b == 0` (vì trường hợp $\text{MIN} / (-1)$ không thể xảy ra khi $a, b \ge 0$).
> Phần 7 cung cấp một chương trình C++17/C++20 hoàn chỉnh đã được biên dịch và kiểm chứng.

### 5.4 Công cụ Sanitizer như một bằng chứng thực nghiệm

Công cụ giúp phát hiện lỗi lúc chạy, nhưng không thay thế được chứng minh và bộ kiểm thử **(S37)**:

- **UndefinedBehaviorSanitizer (UBSan)** có thể phơi bày một số hành vi không xác định (như tràn số có dấu) khi chạy chương trình.
- **Một lần chạy sạch lỗi không chứng minh mọi đầu vào đều an toàn** — kiểm tra động chỉ quan sát được các nhánh thực thi đã chạy qua.
- **Kết hợp cảnh báo/chẩn đoán với lập luận toán học và kiểm thử** **(S37)**:

```bash
g++ -std=c++20 -Wall -Wextra -Wconversion \
  -fsanitize=undefined -fno-sanitize-recover=all \
  main.cpp -o main
```

### 5.5 Đại số so với số học máy tính và chứng minh tổng được bảo vệ

**Câu đố nâng cao: đại số và số học trên máy (S38):**

Trên số nguyên toán học, $(a + b) - b = a$ là hằng đẳng thức. Trong C++, việc tính `a + b` có thể gây **hành vi không xác định** nếu `a + b` bị tràn, dù phép trừ `b` ngay sau đó sẽ kéo giá trị toán học trở lại miền hợp lệ **(S38)**:

```cpp
int a = /* near INT_MAX */;
int b = 2;
// Can we evaluate (a + b) - b?
```

Vì vậy, một phép biến đổi đại số **chỉ hợp lệ dưới các điều kiện tiên quyết được phát biểu rõ** **(S38)**. Cụ thể, để tính `(a + b) - b` an toàn trong `int`, bản thân `a + b` phải nằm trong `[INT_MIN, INT_MAX]` (với `b = 2 > 0`, cần `a <= INT_MAX - 2`; tổng quát là `b > 0 && a <= INT_MAX - b`, hoặc `b < 0 && a >= INT_MIN - b`, hoặc `b == 0`) **(S38)**.

**Chứng minh ngắn cho tổng được bảo vệ (S39):**

- **Điều kiện tiên quyết (precondition):** $0 \le x$, $0 \le y$, và $x \le \max - y$.
- Cộng $y$ vào hai vế của $x \le \max - y$ thu được $x + y \le \max$; vì $x \ge 0$ và $y \ge 0$, ta cũng có $x + y \ge 0$.
- Suy ra $0 \le x + y \le \max$, do đó **kết quả biểu diễn được bằng `int`** **(S39)**.

## 6. Ôn tập, Câu đố và Tổng hợp

### 6.1 Phiếu kiểm tra cuối buổi và câu đố thứ tự ép kiểu

**Câu hỏi cuối buổi (Exit ticket) (S40):**

1. Vì sao `int a = 7 / 2;` có thể gây bất ngờ cho người mới học?
2. Vì sao không bao giờ được dùng tràn số có dấu làm mẹo quay vòng?
3. Hãy nêu một ca kiểm thử cho điều kiện chống tràn số.
4. Hãy nêu một giả định mà chương trình máy tính bỏ túi của bạn đặt ra.

> [!question]- Bổ sung (Supplementary) — đáp án ngắn cho câu hỏi cuối buổi (S40)
> 1. Cả `7` và `2` đều là `int`, nên `7 / 2` thực hiện phép chia nguyên cho kết quả `3`, bỏ phần `.5` thay vì ra `3.5`.
> 2. Tràn số có dấu là hành vi không xác định trong C++; trình biên dịch không bảo đảm quay vòng bù hai và có thể tối ưu hóa dựa trên giả định tràn số có dấu không xảy ra.
> 3. Thử `a = std::numeric_limits<int>::max()`, `op = '+'`, `b = 1` (vượt quá `max` một đơn vị, kỳ vọng báo lỗi tràn thay vì UB) cùng với biên `a = std::numeric_limits<int>::max()`, `op = '+'`, `b = 0` (kỳ vọng trả về `max`).
> 4. Ví dụ: đầu vào phải là số nguyên không âm (`a >= 0 && b >= 0`), `/` thực hiện chia nguyên, và `b == 0` bị từ chối.

**Câu đố chuyển đổi kiểu: kiểu nào tính trước? (S41):**

Kiểu của biến đích (`double`) **không** thay đổi phép tính số học nguyên diễn ra trước đó; hãy ép kiểu một toán hạng **trước** phép toán khi cần giữ phần thập phân **(S41)**:

```cpp
int a=1, b=2;
double x=(a+b)/2;
double y=(static_cast<double>(a)+b)/2;
```

- Với `x`: `a + b` có kiểu `int` (`3`), `3 / 2` có kiểu `int` (`1`), sau đó `1` mới đổi sang `double` $\to$ `x` bằng **`1.0`** (`1`).
- Với `y`: `static_cast<double>(a)` có kiểu `double` (`1.0`), `1.0 + b` nâng `b` lên `double` (`3.0`), và `3.0 / 2` nâng `2` lên `double` $\to$ `y` bằng **`1.5`** **(S41)**.

### 6.2 Rà soát đặc tả và bài toán tổng hợp Chủ đề 1

**Một bài rà soát đặc tả thu nhỏ (S42):**

```cpp
double fahrenheit = celsius * 9.0 / 5.0 + 32.0;
```

Trước khi chấp nhận đoạn mã đổi nhiệt độ này, bản đặc tả cần làm rõ **(S42)**:

- Khái niệm "nhiệt độ" có cho phép giá trị âm không (và có chặn dưới vật lý như độ không tuyệt đối $-273.15\,^\circ\text{C}$ không)?
- Đầu ra cần hiển thị bao nhiêu chữ số thập phân?
- Đầu vào sai định dạng phải tạo ra thông báo hay hành vi gì?

**Bài toán tổng hợp Chủ đề 1 (S43):**

Cho một chương trình số học nhỏ, hãy xác định chính xác các giả định của nó, lần vết các giá trị thông thường, sửa phần xử lý nhập liệu và suy ra điều kiện tiên quyết loại trừ tràn số cùng mất mát thông tin **(S43)**:

```cpp
int n{}; std::cin >> n;
int result = n * 100 / 3;
std::cout << result;
```

> [!example] Bổ sung (Supplementary) — phân tích bài toán tổng hợp Slide 43
> 1. **Thiếu kiểm tra nhập liệu:** nếu `std::cin >> n` thất bại, `n` giữ `0` và chương trình âm thầm in `0`. Cần chặn bằng `if (!(std::cin >> n)) return 1;`.
> 2. **Tràn số trung gian:** ngay cả khi kết quả toán học cuối cùng $100n / 3$ vừa trong `int`, biểu thức `n * 100` được tính **trước** (do `*` và `/` kết hợp trái sang phải) và sẽ tràn `int` có dấu khi $|n|$ quá lớn. Trên `int` 32-bit ($\text{MIN} = -2^{31}$, $\text{MAX} = 2^{31}-1$), `n * 100` chỉ vừa khi $\lceil \text{MIN}/100 \rceil \le n \le \lfloor \text{MAX}/100 \rfloor$, tức $-21{,}474{,}836 \le n \le 21{,}474{,}836$.
> 3. **Phép chia nguyên cắt phần thập phân:** với giá trị thường `n = 1`, `1 * 100 / 3 = 33` (chứ không phải `33.333...`).
> - **Ví dụ đầu vào hợp lệ:** `n = 3` $\to$ `result = 100` (nằm gọn trong miền an toàn và chia hết).
> - **Ví dụ đầu vào không hợp lệ / gây lỗi:** `"abc"` (lỗi nhập liệu) hoặc `n = 30'000'000` (gây tràn số có dấu tại `n * 100` dù $30{,}000{,}000 \times 100 / 3 = 1{,}000{,}000{,}000 < \text{INT\_MAX}$!).

### 6.3 Chuẩn bị cho Chủ đề 2

Để chuẩn bị cho Chủ đề 2 **(S44)**:

- Ôn lại các toán tử so sánh và toán tử logic (Boolean).
- Mang theo một câu quy định/chính sách mơ hồ mà một chương trình có thể phải cài đặt.
- **Bài kế tiếp:** rẽ nhánh quyết định (decisions), bảng quyết định (decision tables) và kiểm thử **(S44)**.

## 7. Bổ sung (Supplementary) — Máy tính an toàn bằng C++ & Kiểm chứng bằng Python

> [!note] Bổ sung (Supplementary) — máy tính an toàn Lab 2 đã kiểm chứng bằng C++
> Chương trình C++17/C++20 độc lập dưới đây cài đặt đầy đủ đặc tả Lab 2 (Slide 34–35) với các bước chặn đầu vào âm, toán tử không hợp lệ, chia cho 0 và tràn số của phép `+`/`*`. Mã nguồn đã được biên dịch và chạy thử không có cảnh báo hay lỗi runtime với `g++ -std=c++17 -Wall -Wextra -Wconversion -pedantic -fsanitize=undefined -fno-sanitize-recover=all` cũng như `-std=c++20`.

```cpp
#include <iostream>
#include <limits>
#include <string>

bool safe_add_nonneg(int a, int b, int& out) {
    if (a < 0 || b < 0) return false;
    if (a > std::numeric_limits<int>::max() - b) return false;
    out = a + b;
    return true;
}

bool safe_mul_nonneg(int a, int b, int& out) {
    if (a < 0 || b < 0) return false;
    if (b != 0 && a > std::numeric_limits<int>::max() / b) return false;
    out = a * b;
    return true;
}

std::string eval_calc(int a, char op, int b) {
    if (a < 0 || b < 0) return "error: negative operand";
    int res = 0;
    if (op == '+') {
        if (!safe_add_nonneg(a, b, res)) return "error: addition overflow";
        return std::to_string(res);
    }
    if (op == '-') {
        res = a - b; // fits in int for all nonnegative 32-bit a, b
        return std::to_string(res);
    }
    if (op == '*') {
        if (!safe_mul_nonneg(a, b, res)) return "error: multiplication overflow";
        return std::to_string(res);
    }
    if (op == '/') {
        if (b == 0) return "error: division by zero";
        return std::to_string(a / b); // integer quotient
    }
    return "error: invalid operator";
}

int main() {
    const int MAX = std::numeric_limits<int>::max();
    std::cout << "7 / 2 = " << eval_calc(7, '/', 2) << "\n";
    std::cout << "7 / 0 = " << eval_calc(7, '/', 0) << "\n";
    std::cout << "MAX + 1 = " << eval_calc(MAX, '+', 1) << "\n";
    std::cout << "MAX * 2 = " << eval_calc(MAX, '*', 2) << "\n";
    std::cout << "MAX * 0 = " << eval_calc(MAX, '*', 0) << "\n";
    std::cout << "0 - MAX = " << eval_calc(0, '-', MAX) << "\n";
    std::cout << "3 ^ 2 = " << eval_calc(3, '^', 2) << "\n";
    return 0;
}
```

> [!note] Bổ sung (Supplementary) — kiểm chứng bằng Python cho giới hạn biểu diễn và điều kiện chặn tràn
> Đoạn mã Python chỉ dùng thư viện chuẩn này kiểm chứng hiện tượng mất độ chính xác `double` ở $2^{53}$ (S3), khoảng cách biểu diễn qua `math.ulp` (S27), tính không kết hợp (S28), quay vòng `unsigned` 32-bit và so sánh hỗn hợp dấu (S20–S21), các trường hợp biên của phép cộng có dấu an toàn (S23), miền an toàn chống tràn trung gian của `n * 100 / 3` (S43), giá trị nhị phân/bitwise (S24–S25) và số byte UTF-8 (S30).

```python
import math

# 1. Slide 3 & 26-28: IEEE 754 double precision, spacing, and non-associativity
x = float(2 ** 53)
print(f"2^53={int(x)} x+1==x:{x + 1.0 == x} x+2==x:{x + 2.0 == x}")
print(f"ulp(1.0)={math.ulp(1.0)} ulp(1e16)={math.ulp(1e16)}")
print(f"0.1+0.2==0.3:{0.1 + 0.2 == 0.3}")

big = 1e16
print(f"reassoc: {(big + (-big)) + 1.0} vs {big + ((-big) + 1.0)}")

# 2. Slides 18-23 & 43: 32-bit int/unsigned ranges, wraparound, and safe preconditions
INT32_MIN = -(2 ** 31)
INT32_MAX = 2 ** 31 - 1
MOD32 = 2 ** 32


def can_add_int32(a, b):
    if b > 0 and a > INT32_MAX - b:
        return False
    if b < 0 and a < INT32_MIN - b:
        return False
    return True


# Verify MAX - y and MIN - y stay inside [INT32_MIN, INT32_MAX] (S23)
assert INT32_MIN <= INT32_MAX - 1 <= INT32_MAX
assert INT32_MIN <= INT32_MAX - INT32_MAX <= INT32_MAX
assert INT32_MIN <= INT32_MIN - (-1) <= INT32_MAX
assert INT32_MIN <= INT32_MIN - INT32_MIN <= INT32_MAX

print(f"u32(0-1)={(0 - 1) % MOD32} mixed(-1<1u)={((-1) % MOD32) < 1}")
cases = [
    (INT32_MAX, 0), (INT32_MAX, 1),
    (INT32_MIN, 0), (INT32_MIN, -1),
    (0, INT32_MIN), (-1, INT32_MIN),
]
print("can_add:", [can_add_int32(a, b) for a, b in cases])

# Slide 43: safe n range for (n * 100) before dividing by 3
safe_lo = -((-INT32_MIN) // 100)
safe_hi = INT32_MAX // 100
print(f"n*100 safe range: [{safe_lo:_}, {safe_hi:_}]")

# 3. Slides 24-25 & 30: binary, bitwise, and UTF-8 bytes
print(f"bin(13)={bin(13)} bin(19)={bin(19)} and={0b1010 & 0b1100} or={0b1010 | 0b1100}")
print(f"utf8('á') bytes={len('á'.encode('utf-8'))} codepoints={len('á')}")
# 2^53=9007199254740992 x+1==x:True x+2==x:False
# ulp(1.0)=2.220446049250313e-16 ulp(1e16)=2.0
# 0.1+0.2==0.3:False
# reassoc: 1.0 vs 0.0
# u32(0-1)=4294967295 mixed(-1<1u)=False
# can_add: [True, False, True, False, True, False]
# n*100 safe range: [-21_474_836, 21_474_836]
# bin(13)=0b1101 bin(19)=0b10011 and=8 or=14
# utf8('á') bytes=2 codepoints=1
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Biên dịch sạch $\ne$ chương trình đúng.** Một tệp không có lỗi cú pháp vẫn có thể mắc lỗi logic (sai công thức hoặc chia nguyên cắt phần thập phân) hay hành vi không xác định (đọc biến chưa khởi tạo, tràn số có dấu, truy cập vượt biên) **(S8, S32)**.
- **Khởi tạo $\ne$ phép gán.** Khởi tạo tạo mới một đối tượng với giá trị đầu tiên; phép gán ghi đè một đối tượng đã tồn tại. Không bao giờ đọc biến cục bộ chưa khởi tạo **(S10)**.
- **Kiểu của biến đích không đổi các phép tính nguyên trước đó.** Trong `double x = (a + b) / 2;` với `int a, b`, phép chia vẫn thực hiện theo `int` và bị cắt phần thập phân trước khi chuyển sang `double` **(S16, S41)**.
- **Tràn số có dấu $\ne$ quay vòng không dấu.** Số học không dấu quay vòng modulo $2^N$; tràn số có dấu là **hành vi không xác định**, ngay cả khi một trình biên dịch tình cờ cho kết quả quay vòng trong một lần chạy thử **(S19–S20)**.
- **Kiểm tra tràn số *sau* khi tính `x + y` là sai.** Điều kiện tiên quyết (`x <= MAX - y`) phải được kiểm tra *trước* khi đánh giá `x + y` **(S22–S23, S38)**.
- **`unsigned` không phải lựa chọn mặc định an toàn hơn cho số đếm.** Trừ qua `0` quay vòng lên $2^N - 1$, và so sánh hỗn hợp như `-1 < 1u` âm thầm ép `-1` thành một số không dấu khổng lồ trừ khi dùng `std::cmp_less` (C++20) **(S20–S21)**.
- **Khoảng cách giữa các số `double` không cố định.** `epsilon()` chỉ đo khoảng cách tại `1.0`; ở $2^{53}$ và $10^{16}$, hai số `double` liên tiếp cách nhau `2.0`, làm phép `+ 1.0` mất tác dụng, phá vỡ tính kết hợp và khiến sai số tuyệt đối cố định mất hiệu lực **(S3, S27–S29)**.
- **`std::string::size()` đếm số byte (đơn vị mã), không đếm số ký tự hiển thị.** Các ký tự tiếng Việt UTF-8 như `"á"` chiếm 2 byte (hoặc nhiều hơn) **(S30)**.
- **Chạy Sanitizer sạch lỗi không phải là chứng minh.** UBSan chỉ phát hiện hành vi không xác định trên những đường thực thi đã chạy qua **(S37)**.

## Tóm tắt

- Một chương trình C++ bắt đầu tại `main`, thực thi tuần tự các câu lệnh và dựa vào kiểu dữ liệu để xác định các phép toán hợp lệ cùng biểu diễn hữu hạn **(S7, S9, S18)**.
- Luôn khởi tạo biến, kiểm tra trạng thái đọc luồng (`if (std::cin >> x)`), và chọn cách biểu diễn phù hợp miền bài toán (ví dụ số nguyên theo đơn vị tiền nhỏ nhất cho tổng tiền chính xác) **(S10–S12, S29)**.
- Phép chia nguyên `/` cắt phần thập phân về phía 0; hãy ép kiểu một toán hạng sang `double` *trước* khi chia nếu cần kết quả thập phân **(S15–S16, S41)**.
- Chặn tràn số có dấu *trước* khi tính biểu thức có nguy cơ tràn (`y > 0 && x > MAX - y`, `y < 0 && x < MIN - y`), và dùng `std::cmp_less` của C++20 khi so sánh khác tính chất dấu **(S21–S23, S39)**.
- Kiểu `double` chuẩn IEEE 754 chỉ xấp xỉ, có khoảng cách phụ thuộc độ lớn và không có tính kết hợp; hãy kết hợp sai số tuyệt đối và tương đối (cẩn trọng với `NaN` và vô cực) khi so sánh đại lượng đo đạc **(S3, S26–S29)**.
- Kết hợp cảnh báo trình biên dịch (`-Wall -Wextra -Wconversion`), UBSan, kiểm thử biên và các điều kiện tiên quyết tường minh để xây dựng chương trình tin cậy **(S8, S33–S39)**.

## Câu hỏi ôn tập

1. Vì sao `double x = 9'007'199'254'740'992.0; (x + 1.0 == x)` cho `true` còn `(x + 2.0 == x)` cho `false`?
2. Sự khác biệt giữa khởi tạo và phép gán là gì, và vì sao đọc `int missing;` là không hợp lệ?
3. Vì sao `double a = 4 + 7 / 2;` ra `7` thay vì `5.5`, và cần sửa như thế nào?
4. C++ quy định khác nhau ra sao giữa tràn số nguyên có dấu và quay vòng số nguyên không dấu?
5. Vì sao `int debt = -1; unsigned limit = 1u; debt < limit` cho `false`, còn `std::cmp_less` của C++20 hành xử thế nào?
6. Trong điều kiện chặn tràn phép cộng cho cả hai dấu (`if (y > 0 && x > MAX - y)` / `if (y < 0 && x < MIN - y)`), vì sao bản thân `MAX - y` và `MIN - y` không bao giờ bị tràn?
7. Trong `double big = 1e16; double b = big + ((-big) + 1.0);`, biểu thức con nào mất thông tin đầu tiên và `b` có giá trị bao nhiêu?
8. Vì sao `std::string("á").size()` trả về `2` thay vì `1`?
9. Vì sao `int result = n * 100 / 3;` không an toàn với `n = 30'000'000` trên `int` 32-bit dù đáp án toán học là $10^9 < \text{INT\_MAX}$?

> [!question]- Đáp án ngắn
> 1. `9'007'199'254'740'992.0` chính là $2^{53}$, nơi khoảng cách (ULP) giữa hai `double` liên tiếp là `2.0`. `x + 1.0` bị làm tròn về `x` theo quy tắc round-to-nearest-even, trong khi `x + 2.0` biểu diễn được chính xác.
> 2. Khởi tạo cấp giá trị đầu tiên khi tạo đối tượng mới; phép gán thay đổi giá trị của đối tượng đã tồn tại. Đọc biến cục bộ `int missing;` chưa khởi tạo là hành vi không xác định.
> 3. `7 / 2` tính theo `int` trước (`3`), rồi `4 + 3 = 7`, sau đó mới chuyển sang `7.0`. Cần ép kiểu một toán hạng trước khi chia, ví dụ `static_cast<double>(4 + 7) / 2` $\to$ `5.5`.
> 4. Số học không dấu được định nghĩa theo modulo $2^N$ (quay vòng). Tràn số có dấu là hành vi không xác định — không có bảo đảm quay vòng nào.
> 5. Quy tắc chuyển đổi số học thông thường ép `debt` (`-1`) thành `unsigned` ($2^{32} - 1$ trên hệ 32-bit), lớn hơn `1u`, nên trả về `false`. `std::cmp_less(-1, 1u)` so sánh đúng giá trị toán học và trả về `true`.
> 6. Khi $y > 0$, $0 \le \text{MAX} - y \le \text{MAX} - 1$; khi $y < 0$, $\text{MIN} + 1 \le \text{MIN} - y \le 0$ (ngay cả với $y = \text{MIN}$ thì $\text{MIN} - \text{MIN} = 0$). Cả hai kết quả đều nằm trong $[\text{MIN}, \text{MAX}]$.
> 7. `(-big) + 1.0` mất `1.0` trước tiên vì khoảng cách tại $10^{16}$ là `2.0`, nên `(-big) + 1.0` làm tròn ngược về `-1e16`, và `big + (-big)` cho `0`.
> 8. `std::string::size()` trả về số đơn vị mã `char` (byte), và ký tự `"á"` trong UTF-8 cần 2 byte.
> 9. Phép nhân và chia kết hợp từ trái sang phải, nên `n * 100` được tính trước và bằng $3 \times 10^9 > \text{INT\_MAX}$ (`2'147'483'647`), gây tràn số có dấu (hành vi không xác định) trước khi chia `/ 3`.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic1_Updated.pdf` (slides 1–44), CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (ánh xạ Chủ đề 1 suy luận từ tên bộ slide; tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, 6th ed., SAMS — Chương 2–3 (cấu trúc chương trình C++, kiểu số nguyên và dấu phẩy động cơ bản, hằng số, chuyển đổi kiểu).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chương 1–2 (cơ bản về C++, biến, biểu thức, nhập xuất console).

Môn học: [[vi/Courses/CS160/index|CS160]]
