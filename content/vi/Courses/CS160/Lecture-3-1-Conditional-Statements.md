---
title: "Bài 3.1 — Câu lệnh rẽ nhánh và Phong cách lập trình (Conditional Statements and Program Style)"
note_id: cs160-lecture-3-1
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "3.1"
order: 31
sources:
  - "CS160_Week3a.pdf (slides 1–23)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 (\"Branching Statements and Logical Operators\")"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "7aef489bcb98"
tags: [cs160, conditionals, control-flow, cpp, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week3a.pdf` (slide 1–23). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 5) là phần giải thích, lời giải C++ kiểm chứng và mô phỏng Python được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Bài 2.1]]: nhập/xuất chuẩn có định dạng (`cin`, `cout`) và cấu trúc chương trình C++ cơ bản.

## Tổng quan

Trong kế hoạch giảng dạy của đề cương CS160 (§5), Chủ đề 3 giới thiệu **rẽ nhánh có điều kiện (selective execution)** trước khi chuyển sang vòng lặp (repetition). Cho đến Bài 2.1, chương trình thực thi tuần tự từ trên xuống dưới. Bộ slide này (`CS160_Week3a.pdf`, được suy luận tương ứng với phần rẽ nhánh của Chủ đề 3) trình bày cách chương trình C++ lựa chọn giữa các nhánh thực thi bằng **`if-else`** và **`switch...case`**, luyện tập qua các bài toán nhiều điều kiện, nhấn mạnh **phong cách lập trình (program style)** để dễ đọc và dễ sửa lỗi, và khép lại bằng việc liên hệ chuỗi `if...else` với **cây quyết định (decision tree)** trong Học máy (S1–S2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- viết được câu lệnh `if` một nhánh, `if-else` hai nhánh, lồng nhau (nested) và chuỗi `if...else if...else` trong C++ mà không mắc lỗi cú pháp hay lỗi `dangling else`;
- giải thích cách C++ diễn giải biểu thức số nguyên/logic thành đúng (khác `0`) hoặc sai (`0`);
- lựa chọn hợp lý giữa chuỗi `if-else` và `switch...case`, tuân thủ ràng buộc kiểu dữ liệu và tránh lỗi `fall-through` ngoài ý muốn;
- chuyển đổi bảng giá bậc thang và các quy tắc tính cước nhiều điều kiện thành logic rẽ nhánh C++ rõ ràng;
- áp dụng thụt lề nhất quán, gom nhóm hợp lý, dùng dòng trống và đặt tên biến có ý nghĩa để mã nguồn dễ đọc và dễ gỡ lỗi;
- nhận biết cách một cây quyết định trong Học máy tương ứng trực tiếp với các quy tắc `if-else` lồng nhau.

## 1. Câu lệnh if-else

### 1.1 Cú pháp một nhánh và hai nhánh

Trong C++, câu lệnh **`if`** chọn xem một câu lệnh có được thực thi hay không dựa trên một biểu thức logic (S3):

- **Một lựa chọn (one alternative):**

```cpp
if (logical expression)
    single C++ statement;
```

- **Hai lựa chọn (two alternatives):**

```cpp
if (logical expression)
    C++ statement1;
else
    C++ statement2;
```

Lưu đồ trên S3 minh họa luồng điều khiển hai nhánh: chương trình đánh giá `<logical expr>`; nếu kết quả **đúng (`true`)**, `Statement1` chạy rồi đi tiếp xuống phần sau của nhánh; nếu **sai (`false`)**, `Statement2` chạy thay thế rồi nhập lại vào cùng đường đi tiếp (S3).

```mermaid
flowchart TD
    A(["Evaluate &lt;logical expr&gt;"]) -->|true| B["Statement1"]
    A -->|false| C["Statement2"]
    B --> D(["Continue next statement"])
    C --> D
```

### 1.2 Câu lệnh đơn và khối câu lệnh ghép

Khi một nhánh chỉ có một câu lệnh, cặp ngoặc nhọn `{ }` là tùy chọn; khi một nhánh gồm nhiều câu lệnh, ta phải gom chúng vào trong `{ }` thành một **compound statement** (khối lệnh) (S4):

```cpp
// single statement
if (t % 2 == 0)
    sum /= t;
else
    sum *= t;

// compound statements
if (n > 0) {
    a *= 2;
    b = a + n;
}
else {
    // do something else
}
```

> [!tip] Bổ sung — nên luôn dùng ngoặc nhọn ngay cả khi chỉ có một câu lệnh
> Dù C++ cho phép bỏ qua `{ }` đối với một câu lệnh đơn (S3–S4), việc bọc thân `if` và `else` bằng `{ }` giúp tránh một lỗi bảo trì kinh điển: khi thêm một dòng thụt lề thứ hai sau này mà quên thêm ngoặc nhọn, dòng thứ hai đó sẽ luôn chạy vô điều kiện bên ngoài `if`.

### 1.3 Giá trị đúng/sai, lỗi cú pháp thường gặp và if-else lồng nhau

Slide 5 tóm tắt bốn quy tắc cốt lõi cho `if-else` trong C++:

1. **Tính đúng/sai (truthiness):** `<logical expression>` được coi là **true** nếu có giá trị **khác 0 (non-zero)**, và **false** nếu bằng **`0`** (S5).
2. **Không đặt dấu `;` ngay sau `if (...)` hoặc `else`** (S5).
3. **Bắt buộc có ngoặc tròn:** điều kiện sau `if` phải nằm trong `(...)` (S5).
4. **Lồng nhau và `dangling else`:** các câu lệnh `if-else` có thể lồng vào nhau, và **`else` luôn gắn với câu lệnh `if` gần nhất chưa có cặp trước đó** (S5).

Các ví dụ từ S5 (kèm chú thích lỗi):

```cpp
if i < n          // wrong: missing ()
    a -= i;

if (1)            // always true (non-zero)
    a = a * 2;

if (i > 0);       // empty body! semicolon ends the if
    a = a + i;    // runs unconditionally
else;             // wrong: compile error (unmatched else)
    a = a - i;

if (i > 0)        // nested if-else
    if (a > b)
        a -= b;
    else          // pairs with `if (a > b)`, not `if (i > 0)`
        a += b;
```

> [!note] Bổ sung — kiểm chứng các bẫy cú pháp S5 bằng trình biên dịch
> Khi biên dịch các đoạn mã lồng nhau và thân rỗng ở trên với `g++ -std=c++17 -Wall -Wextra`, trình biên dịch phát ra các cảnh báo rõ ràng (`-Wdangling-else`, `-Wempty-body`, `-Wmisleading-indentation`). Cần lưu ý hai điểm tinh tế:
> - `if (i > 0);` **hợp lệ về cú pháp** trong C++! Dấu `;` đóng vai trò một câu lệnh rỗng (empty statement), nên `a = a + i;` vẫn chạy ngay cả khi `i <= 0`. Nếu có `else` theo sau `a = a + i;`, trình biên dịch sẽ báo lỗi vì `if` đã kết thúc trước đó.
> - Trong đoạn lồng nhau `if (i > 0) if (a > b) a -= b; else a += b;`, nếu `i = -1`, `a = 10`, `b = 3`, điều kiện `if` ngoài sai nên toàn bộ `if-else` bên trong bị bỏ qua và `a` vẫn giữ `10` (đã kiểm tra bằng `g++ -std=c++17`). Nếu muốn `else` thuộc về `if (i > 0)`, hãy bọc `if` bên trong bằng `{ ... }`.

### 1.4 Rẽ nhánh nhiều nhánh với if...else if

Khi có nhiều hơn hai trường hợp loại trừ lẫn nhau, ta nối các nhánh `else if` và có thể kết thúc bằng một nhánh `else` mặc định (S6):

```cpp
if (logical expression1) {
    C++ statements;
}
else if (logical expression2) {
    C++ statements;
} // many other else if {...}
else if (logical expressionN) {
    C++ statements;
}
else {
    // fallback statements
}
```

Khi chạy, các điều kiện được kiểm tra từ trên xuống dưới; ngay khi gặp điều kiện đầu tiên đúng, khối lệnh tương ứng được thực thi và toàn bộ các nhánh còn lại trong chuỗi bị bỏ qua (S6).

### 1.5 Bài tập 1 — Tính tiền điện bậc thang EVN

Slide 7 đưa ra **Bài tập 1 (Exercise 1)**:

- **Đầu vào:** một số nguyên biểu thị lượng điện tiêu thụ trong tháng trước theo đơn vị **kWh**.
- **Yêu cầu:** dựa trên biểu giá bán lẻ điện bậc thang của EVN (`https://www.evn.com.vn/c3/evn-va-khach-hang/Bieu-gia-ban-le-dien-9-79.aspx`), viết chương trình C++ tính và in ra tổng số tiền phải trả (VND) trong tháng đó, lưu ý có **thuế VAT 10%** (S7).

> [!example] Bổ sung — nguyên lý tính hóa đơn bậc thang (Bài tập 1)
> Do biểu giá điện của EVN có thể được điều chỉnh theo thời gian (slide cố ý dẫn liên kết tới trang biểu giá trực tuyến thay vì gán cứng đơn giá), giả sử 6 bậc điện sinh hoạt có độ rộng $50, 50, 100, 100, 100, \infty$ kWh (các bậc `1–50`, `51–100`, `101–200`, `201–300`, `301–400`, `>400` kWh) với đơn giá $p_1, p_2, \dots, p_6$ VND/kWh.
>
> **Nguyên tắc quan trọng:** đơn giá của mỗi bậc **chỉ áp dụng cho phần sản lượng nằm trong bậc đó**, không áp dụng cho toàn bộ số kWh! Với $k$ kWh tiêu thụ, tiền điện trước VAT là một hàm tuyến tính từng khúc:
>
> $$
> \text{subtotal}(k) =
> \begin{cases}
> k p_1, & 0 \le k \le 50, \\
> 50 p_1 + (k - 50) p_2, & 50 < k \le 100, \\
> 50 p_1 + 50 p_2 + (k - 100) p_3, & 100 < k \le 200, \\
> \dots
> \end{cases}
> $$
>
> và tổng số tiền gồm 10% VAT là $\text{total}(k) = 1.10 \times \text{subtotal}(k)$. Cách tính lũy tiến từng phần này tránh nhảy vọt gián đoạn tại ranh giới các bậc (ví dụ giữa `50` và `51` kWh).

## 2. Câu lệnh switch...case

### 2.1 Lựa chọn nhiều nhánh và sự tương đương với else-if

Câu lệnh **`switch`** là một cấu trúc điều khiển khác trong C++ cho phép chọn một khối lệnh cần thực thi từ danh sách các giá trị rời rạc có thể xảy ra, thay vì chỉ có hai nhánh như `if-else` hoặc phải lồng nhiều `if-else`, nhờ đó hỗ trợ **quyết định nhiều nhánh (multi-way decisions)** (S8).

Slide 9 đặt cạnh nhau cú pháp `switch` và dạng `else-if` tương đương:

```cpp
// switch...case syntax (S9)
switch (expression) {
    case <value1>:
        C++ statements;
        break;
    case <value2>:
        C++ statements;
        break;
    // other cases...
    default:
        C++ statements;
}
```

```cpp
// else-if equivalent (S9)
if (expression == value1) {
    C++ statements;
}
else if (expression == value2) {
    C++ statements;
}
// other else-ifs...
else {
    C++ statements;
}
```

### 2.2 Ví dụ xếp loại điểm và nhánh default

Slide 10 minh họa `switch` trên biến ký tự `char grade` (lưu ý: trong slide gốc dùng dấu nháy cong `'B’`–`'F’` do phần mềm trình chiếu; mã C++ hợp lệ bắt buộc dùng nháy đơn ASCII thẳng như bên dưới):

```cpp
char grade;
cout << "Enter the grade..." << endl;
cin >> grade;
switch (grade) {
    case 'A': cout << "Excellent" << endl;
              cout << "Keep up the good work!";
              break;
    case 'B': cout << "Very Good";
              break;
    case 'C': cout << "Passing";
              break;
    case 'D':
    case 'F': cout << "Too Bad";
              break;
    default:  cout << "No match was found... ";
}
```

Các hành vi chính được giải thích ở S11:

- Khi `switch` chạy, giá trị của `grade` được kiểm tra đối chiếu với các nhãn `case`; chương trình nhảy tới thực thi các câu lệnh ngay sau dấu hai chấm `:` của `case` khớp (S11).
- Lưu ý `case 'D':` không có câu lệnh hay `break` riêng, nên `'D'` và `'F'` dùng chung hành động in `"Too Bad"` (S10).
- C++ cung cấp nhánh **`default`** để chạy khi không có `case` nào khớp; nếu **không có khối `default`** và không có `case` nào khớp thì **không có hành động nào được thực hiện** (S11).

### 2.3 Cơ chế fall-through và câu lệnh break

Slide 12 nêu rõ điểm khác biệt của C++ so với Pascal:

- Khác với Pascal, khi một `case` khớp trong C++, để thoát khỏi câu lệnh `switch` ta phải dùng **`break;`** (S12).
- Nếu thiếu `break;`, luồng chạy sẽ rơi xuống dưới (**fall-thru** / **fall-through**): bỏ qua việc kiểm tra các nhãn `case` kế tiếp và thực thi tất cả câu lệnh trong các `case` sau đó cho đến khi gặp `break;` (hoặc dấu `}` kết thúc `switch`) (S12).
- Nếu bạn chủ ý dùng `fall-through` (như ở `case 'D':` phía trên hoặc khi cộng dồn nhiều bước), cần viết bình luận (comment) nêu rõ việc rơi xuống là có chủ đích (S12).

> [!note] Bổ sung — thuộc tính `[[fallthrough]]` trong C++17
> Các trình biên dịch hiện đại (`g++ -Wall -Wextra`) thường cảnh báo nếu thiếu `break;` vì đây là nguồn lỗi phổ biến. Ngoài bình luận kiểu `// intentional fall through`, chuẩn C++17 còn cung cấp thuộc tính `[[fallthrough]];` để báo rõ cho cả người đọc lẫn trình biên dịch rằng việc rơi sang `case` kế tiếp là cố ý.

### 2.4 Các kiểu dữ liệu được phép và quy tắc cho nhãn case

Slide 13 tổng kết các quy tắc kiểu dữ liệu cho `switch`:

- **Quy tắc chung:** có thể dùng `switch` cho **số nguyên (integers)** (`int`, `short`, `long`, …) và **ký tự (characters)** (`char`) (S13) — tổng quát hơn trong C++ là các kiểu nguyên và kiểu liệt kê (`enum`).
- **Không được phép:** không thể dùng `switch` với **số thực dấu phẩy động** (`float`, `double`) hoặc **chuỗi ký tự** (C-string / `std::string`) (S13).
- **Khớp kiểu và tính duy nhất:** kiểu của biểu thức sau `switch` phải tương thích với biểu thức hằng sau mỗi `case`, và **không được có hai nhãn `case` trùng giá trị** (S13).

### 2.5 So sánh có và không có break (ví dụ in dấu sao)

Slide 14 và 15 đối chiếu cùng một câu lệnh `switch` khi thiếu `break` và khi có `break`:

```cpp
// Slide 14: intentional fall-through (no break)
int count;
cout << "Please enter the number of asterisks:";
cin >> count;
switch (count) { // these { } are mandatory!
    case 1: cout << "*"; // intentional drop thru
    case 2: cout << "**";
    case 3: cout << "***";
    case 4: cout << "****";
    default: cout << "!";
}
cout << endl;
```

```cpp
// Slide 15: with break
int count;
cout << "Please enter the number of asterisks:";
cin >> count;
switch (count) { // these { } are mandatory!
    case 1: cout << "*";    break;
    case 2: cout << "**";   break;
    case 3: cout << "***";  break;
    case 4: cout << "****"; break;
    default: cout << "!";
}
cout << endl;
```

Lưu ý bình luận trên S14–S15: cặp ngoặc nhọn `{ }` bao quanh thân `switch` là **bắt buộc** ngay cả khi chỉ có một nhánh.

> [!example] Bổ sung — lần vết đầu ra của S14 và S15
> Kết quả đã biên dịch và kiểm chứng bằng `g++ -std=c++17`:
>
> | Đầu vào `count` | Kết quả không có `break` (S14) | Kết quả có `break` (S15) |
> | --- | --- | --- |
> | `1` | `**********!` (1+2+3+4 dấu `*` + `!`) | `*` |
> | `2` | `*********!` (2+3+4 dấu `*` + `!`) | `**` |
> | `3` | `*******!` (3+4 dấu `*` + `!`) | `***` |
> | `4` | `****!` (4 dấu `*` + `!`) | `****` |
> | `5` (hoặc `0`) | `!` | `!` |
>
> Chú ý trên S14, ngay cả `default:` cũng chạy sau `case 4:` vì không có `break;` ngăn ở trước `default:`!

### 2.6 Bài tập 2 và 3 — Tính giá vé xe buýt và thuế thu nhập cá nhân

**Bài tập 2: Tính giá vé giao thông công cộng (Public Transport Fare Calculator)** (S16):

- **Đầu vào:** `distance`, `time_of_day`, `age`, và `is_student`.
- **Các điều kiện:**
  - Giá vé cơ bản = `10,000 VND`.
  - Cộng thêm `3,000 VND` cho mỗi km vượt quá `5 km`.
  - Nếu thời điểm là `"peak"` (6–9 giờ sáng hoặc 4–7 giờ chiều), cộng thêm `20%`.
  - Nếu `age < 12` hoặc `age >= 65`, giảm giá `50%`.
  - Nếu `is_student` đúng, giảm thêm `10%`.

**Bài tập 3: Thuế thu nhập cá nhân (Income tax)** (S17–S18):

Viết chương trình C++ giúp người dùng tính thuế thu nhập cá nhân hàng tháng từ tiền lương tại Việt Nam (S17).

- **Đầu vào (S18):** lương tháng và số người phụ thuộc gia cảnh.
- **Giảm trừ (S18):** giảm trừ bản thân `9` triệu VND; mỗi người phụ thuộc được giảm trừ `3.6` triệu VND.
- **Biểu thuế lũy tiến từng phần (S17):**

| Bậc | Phần thu nhập tính thuế/năm (triệu đồng) | Phần thu nhập tính thuế/tháng (triệu đồng) | Thuế suất (%) |
| --- | --- | --- | --- |
| 1 | Đến 60 | Đến 5 | 5 |
| 2 | Trên 60 – 120 | Trên 5 – 10 | 10 |
| 3 | Trên 120 – 216 | Trên 10 – 18 | 15 |
| 4 | Trên 216 – 384 | Trên 18 – 32 | 20 |
| 5 | Trên 384 – 624 | Trên 31 – 52 *(xem ghi chú bên dưới)* | 25 |
| 6 | Trên 624 – 960 | Trên 52 – 80 | 30 |
| 7 | Trên 960 | Trên 80 | 35 |

- **Đầu ra (S18):** tổng tiền thuế thu nhập phải nộp mỗi tháng.

> [!example] Bổ sung — lời giải C++ đã kiểm chứng và lưu ý biên cho Bài tập 2 & 3
> Có hai chi tiết mô hình hóa cần kiểm tra trước khi cài đặt:
> 1. **Cách cộng dồn giảm giá ở Bài tập 2:** áp dụng giảm 50% (`*= 0.50`) rồi "giảm thêm 10%" (`*= 0.90`) cho hệ số $0.50 \times 0.90 = 0.45$ (giảm nhân nối tiếp). Nếu hiểu theo kiểu cộng phần trăm ($1 - 0.50 - 0.10 = 0.40$), học sinh/người cao tuổi đồng thời là sinh viên sẽ trả $40\%$ thay vì $45\%$; cần làm rõ quy ước với đề bài.
> 2. **Nhãn Bậc 5 trên S17:** ảnh bảng thuế trên S17 in `Trên 31 - 52` cho cột tháng của Bậc 5, đây là lỗi đánh máy thay cho `32 - 52` (vì $384 / 12 = 32$ và Bậc 4 kết thúc ở `32`). Đoạn mã dưới đây dùng mốc `32.0` để không bị khoảng hở giữa Bậc 4 và Bậc 5. Ngoài ra, nếu `taxable <= 0` thì thuế bằng `0`.
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> #include <string>
> using namespace std;
>
> double compute_fare(double distance, const string& time_of_day, int age, bool is_student) {
>     double fare = 10000.0;
>     if (distance > 5.0) {
>         fare += (distance - 5.0) * 3000.0;
>     }
>     if (time_of_day == "peak") {
>         fare *= 1.20;
>     }
>     if (age < 12 || age >= 65) {
>         fare *= 0.50;
>     }
>     if (is_student) {
>         fare *= 0.90;
>     }
>     return fare;
> }
>
> double compute_monthly_tax(double salary_mil, int dependents) {
>     double taxable = salary_mil - (9.0 + 3.6 * dependents);
>     if (taxable <= 0.0) {
>         return 0.0;
>     }
>     double tax = 0.0;
>     if (taxable <= 5.0) {
>         tax = taxable * 0.05;
>     } else if (taxable <= 10.0) {
>         tax = 5.0 * 0.05 + (taxable - 5.0) * 0.10;
>     } else if (taxable <= 18.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + (taxable - 10.0) * 0.15;
>     } else if (taxable <= 32.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + (taxable - 18.0) * 0.20;
>     } else if (taxable <= 52.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + 14.0 * 0.20 + (taxable - 32.0) * 0.25;
>     } else if (taxable <= 80.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + 14.0 * 0.20 + 20.0 * 0.25
>               + (taxable - 52.0) * 0.30;
>     } else {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + 14.0 * 0.20 + 20.0 * 0.25
>               + 28.0 * 0.30 + (taxable - 80.0) * 0.35;
>     }
>     return tax;
> }
>
> int main() {
>     cout << fixed << setprecision(0);
>     cout << "Fare(8km, peak, 20, student): " << compute_fare(8.0, "peak", 20, true) << " VND\n";
>     cout << "Fare(10km, off-peak, 10, student): " << compute_fare(10.0, "off-peak", 10, true) << " VND\n";
>
>     cout << fixed << setprecision(3);
>     cout << "Tax(12.0M, 1 dep): " << compute_monthly_tax(12.0, 1) << " M VND\n";
>     cout << "Tax(25.0M, 1 dep): " << compute_monthly_tax(25.0, 1) << " M VND\n";
>     cout << "Tax(100.0M, 0 dep): " << compute_monthly_tax(100.0, 0) << " M VND\n";
>     return 0;
> }
> ```
>
> Kết quả đã kiểm chứng (`g++ -std=c++17`):
> - `Fare(8km, peak, 20, student): 20520 VND`
> - `Fare(10km, off-peak, 10, student): 11250 VND`
> - `Tax(12.0M, 1 dep): 0.000 M VND`
> - `Tax(25.0M, 1 dep): 1.110 M VND`
> - `Tax(100.0M, 0 dep): 22.000 M VND`

## 3. Phong cách lập trình

### 3.1 Tại sao phong cách lập trình quan trọng

Phong cách lập trình sạch đẹp rất quan trọng vì viết mã nguồn gọn gàng giúp tạo ra các chương trình **dễ đọc và dễ sửa lỗi (correct) hơn** (S19). Phong cách lập trình bao gồm bốn yếu tố thực hành (S19):

- **thụt lề (indentation)** (làm cấu trúc khối hiện rõ trực quan, đặc biệt trong `if-else` và `switch`);
- **gom nhóm các thành phần cùng loại (grouping like elements)** (đặt khai báo biến hoặc các thao tác liên quan gần nhau);
- **sử dụng dòng trống (using blank lines)** (tách biệt các giai đoạn logic như nhập dữ liệu, tính toán, xuất kết quả);
- **đặt tên biến và tên chương trình (variables and program names)** có nghĩa.

### 3.2 Phong cách kém và phong cách tốt hơn

Slide 20 đưa ra ví dụ về **phong cách lập trình kém** — dồn nhiều câu lệnh lên cùng dòng với mức thụt lề lộn xộn (lưu ý: S20 cũng có các dấu ngoặc kép cong `”`, `“` do trình soạn thảo slide):

```cpp
#include <iostream>
int main() { float celsius; float fahrenheit; cout <<"Please enter"
  <<" temperature in Celsius: " <<endl;
    cin >>celsius; fahrenheit = (celsius * 9.0/5.0) + 32.0; cout
    <<celsius;
    cout <<" Celsius = " <<fahrenheit; cout <<" Fahrenheit"; cout
    <<endl; return 0;}
```

Slide 20 đặt câu hỏi: *"Có trường hợp nào ta cần mã nguồn của mình trông như thế này không?"* Đối với mã nguồn C++ do con người viết và bảo trì, câu trả lời là không; kiểu viết nén khó đọc chỉ xuất hiện ở tệp đầu ra được rút gọn tự động (minified), không bao giờ nên dùng trong mã nguồn viết tay.

Slide 21 viết lại chính chương trình đổi nhiệt độ đó với **phong cách lập trình tốt hơn** (được chuẩn hóa dấu nháy thẳng ASCII để biên dịch trực tiếp):

```cpp
#include <iostream>
using namespace std;
// This program converts temperatures......
int main()
{
    float celsius; // temp in celsius
    float fahr;    // temp in Fahrs

    // Read in the temperature in celsius
    cout << "Enter temperature in Celsius: " << endl;
    cin >> celsius;

    // Convert celsius to fahrenheits
    fahr = (celsius * 9.0 / 5.0) + 32.0;

    // Print the results
    cout << celsius << "Celsius =    " << fahr;
    cout << " Fahrenheit" << endl;

    return 0;
}
```

So sánh S20 và S21: S21 căn lề đồng đều, gom phần khai báo biến ở đầu hàm `main()`, tách bước nhập, xử lý và xuất bằng dòng trống, đồng thời thêm bình luận ngắn mô tả từng giai đoạn (S21).

## 4. Câu lệnh điều kiện trong Học máy: Cây quyết định

### 4.1 Từ dữ liệu dạng bảng đến quy tắc if-else lồng nhau

Slide 22 và 23 liên kết cấu trúc rẽ nhánh C++ nhập môn với Học máy (`if... else in Machine Learning!!!`). Slide 22 trình bày bảng dữ liệu **Play Golf** gồm 14 ngày với bốn thuộc tính dự báo (**Predictors**: `Outlook`, `Temp.`, `Humidity`, `Windy`) và một thuộc tính mục tiêu (**Target**: `Play Golf` = `Yes` hoặc `No`):

| Day | Outlook | Temp. | Humidity | Windy | Play Golf |
| --- | --- | --- | --- | --- | --- |
| 1 | Rainy | Hot | High | False | No |
| 2 | Rainy | Hot | High | True | No |
| 3 | Overcast | Hot | High | False | Yes |
| 4 | Sunny | Mild | High | False | Yes |
| 5 | Sunny | Cool | Normal | False | Yes |
| 6 | Sunny | Cool | Normal | True | No |
| 7 | Overcast | Cool | Normal | True | Yes |
| 8 | Rainy | Mild | High | False | No |
| 9 | Rainy | Cool | Normal | False | Yes |
| 10 | Sunny | Mild | Normal | False | Yes |
| 11 | Rainy | Mild | Normal | True | Yes |
| 12 | Overcast | Mild | High | True | Yes |
| 13 | Overcast | Hot | Normal | False | Yes |
| 14 | Sunny | Mild | High | True | No |

Slide 23 biến bảng dữ liệu này thành một **Cây quyết định (Decision Tree)** — một cây các phép kiểm tra điều kiện tương đương với cấu trúc `if...else if...else` lồng nhau:

```mermaid
flowchart TD
    O["Outlook"] -->|Sunny| W["Windy"]
    O -->|Overcast| Y1(["Yes"])
    O -->|Rainy| H["Humidity"]
    W -->|FALSE| Y2(["Yes"])
    W -->|TRUE| N1(["No"])
    H -->|High| N2(["No"])
    H -->|Normal| Y3(["Yes"])
```

Slide 23 nêu ra hai câu hỏi thuật toán trung tâm khi xây dựng cây quyết định tự động từ dữ liệu (và khuyến khích sinh viên đọc thêm bài báo nghiên cứu về Decision Tree ở nhà):

- **Kiểm tra thuộc tính nào trước?** (Ở đây `Outlook` được chọn làm nút gốc, còn `Temp.` thậm chí không cần dùng.)
- **Theo thứ tự nào?** (Dưới nhánh `Sunny`, kiểm tra `Windy`; dưới nhánh `Rainy`, kiểm tra `Humidity`; dưới nhánh `Overcast`, kết luận ngay `Yes`.) (S23)

> [!example] Bổ sung — chuyển cây quyết định ở Slide 23 sang C++
> Có thể thấy mỗi đường đi từ gốc đến lá trong cây trên chính xác là một nhánh của câu lệnh `if...else if...else` lồng nhau:
>
> ```cpp
> string play_golf(const string& outlook, const string& humidity, bool windy) {
>     if (outlook == "Sunny") {
>         if (windy) {
>             return "No";
>         } else {
>             return "Yes";
>         }
>     } else if (outlook == "Overcast") {
>         return "Yes";
>     } else { // outlook == "Rainy"
>         if (humidity == "High") {
>             return "No";
>         } else { // humidity == "Normal"
>             return "Yes";
>         }
>     }
> }
> ```
>
> Kiểm tra hàm này trên toàn bộ 14 dòng của bảng ở Slide 22 (trong mã Python ở Mục 5) cho kết quả khớp tuyệt đối (`14/14`). Trong các thuật toán Học máy như ID3 hay C4.5, thuộc tính kiểm tra trước được chọn bằng các đại lượng như **information gain** (mức giảm entropy) để cây `if-else` thu được vừa nông vừa chính xác.

## 5. Bổ sung — Mô phỏng đánh giá điều kiện, fall-through và cây quyết định bằng Python

Đoạn mã Python thuần thư viện chuẩn dưới đây mô phỏng ba cơ chế trọng tâm của bài giảng: (1) tính đúng/sai kiểu C++ (khác `0` là đúng) và **đánh giá đoản mạch (short-circuit evaluation)** cho `&&` / `||`, (2) **fall-through** so với `break` trong `switch...case` ở Slide 14–15, và (3) kiểm chứng **Decision Tree** ở Slide 23 trên toàn bộ 14 dòng dữ liệu ở Slide 22.

```python
# 1. C++-style truthiness (non-zero is true, 0 is false) and short-circuiting
log = []


def probe(name, value):
    log.append(f"{name}={value}")
    return value != 0


log.clear()
res_and = probe("A", 0) and probe("B", 1)
print("AND short-circuit:", res_and, "evaluated:", log)

log.clear()
res_or = probe("A", -5) or probe("B", 0)
print("OR short-circuit:", res_or, "evaluated:", log)

for x in (0, 2, 5):
    safe = (x != 0) and (10 // x > 2)
    print(f"guard x={x}: {safe}")


# 2. switch...case fall-through simulator (Slides 14 and 15)
def simulate_switch_asterisks(count, use_break):
    cases = [
        (1, "*"),
        (2, "**"),
        (3, "***"),
        (4, "****"),
    ]
    out = []
    matched = False
    for val, text in cases:
        if matched or count == val:
            matched = True
            out.append(text)
            if use_break:
                return "".join(out)
    out.append("!")
    return "".join(out)


print("Fall-thru (Slide 14):", [simulate_switch_asterisks(c, False) for c in range(1, 6)])
print("With break (Slide 15):", [simulate_switch_asterisks(c, True) for c in range(1, 6)])


# 3. Decision tree (Slide 23) tested against Play Golf dataset (Slide 22)
dataset = [
    ("Rainy", "Hot", "High", False, "No"),
    ("Rainy", "Hot", "High", True, "No"),
    ("Overcast", "Hot", "High", False, "Yes"),
    ("Sunny", "Mild", "High", False, "Yes"),
    ("Sunny", "Cool", "Normal", False, "Yes"),
    ("Sunny", "Cool", "Normal", True, "No"),
    ("Overcast", "Cool", "Normal", True, "Yes"),
    ("Rainy", "Mild", "High", False, "No"),
    ("Rainy", "Cool", "Normal", False, "Yes"),
    ("Sunny", "Mild", "Normal", False, "Yes"),
    ("Rainy", "Mild", "Normal", True, "Yes"),
    ("Overcast", "Mild", "High", True, "Yes"),
    ("Overcast", "Hot", "Normal", False, "Yes"),
    ("Sunny", "Mild", "High", True, "No"),
]


def decide_golf(outlook, humidity, windy):
    if outlook == "Sunny":
        return "No" if windy else "Yes"
    elif outlook == "Overcast":
        return "Yes"
    else:
        return "No" if humidity == "High" else "Yes"


correct = sum(decide_golf(o, h, w) == target for o, _, h, w, target in dataset)
print(f"Decision tree accuracy on Slide 22 table: {correct}/{len(dataset)}")
# AND short-circuit: False evaluated: ['A=0']
# OR short-circuit: True evaluated: ['A=-5']
# guard x=0: False
# guard x=2: True
# guard x=5: False
# Fall-thru (Slide 14): ['**********!', '*********!', '*******!', '****!', '!']
# With break (Slide 15): ['*', '**', '***', '****', '!']
# Decision tree accuracy on Slide 22 table: 14/14
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Dấu chấm phẩy sau `if (...)`:** `if (i > 0);` không tự nó gây lỗi cú pháp — nó tạo ra một thân `if` rỗng và biến câu lệnh kế tiếp thành câu lệnh luôn chạy vô điều kiện (S5).
- **`=` so với `==` trong điều kiện:** vì mọi số nguyên khác `0` đều là đúng trong C++ (S5), việc viết nhầm `if (x = 5)` thay vì `if (x == 5)` sẽ gán `5` cho `x` và luôn cho kết quả đúng!
- **Lỗi `dangling else`:** thụt lề không quyết định phạm vi khối lệnh trong C++. Nhánh `else` luôn gắn với câu lệnh `if` **gần nhất** chưa được ghép cặp trước đó, không phải `if` ngoài cùng (S5). Hãy luôn dùng `{ }` để tránh nhập nhằng.
- **`fall-through` không kiểm tra lại nhãn `case`:** khi một `case` đã khớp, việc thiếu `break;` khiến luồng chạy xuyên thẳng qua các thân `case` tiếp theo mà **bỏ qua điều kiện nhãn `case` của chúng** cho tới khi gặp `break;` hoặc `}` (S12, S14).
- **`switch` không kiểm tra được khoảng giá trị, số thực hay chuỗi:** dùng `if...else if` cho bất đẳng thức (`x < 12`, `taxable <= 18.0`), biểu thức dấu phẩy động hoặc so sánh `std::string`; chỉ dùng `switch` cho hằng số nguyên hoặc `char` rời rạc và không trùng nhau (S13).
- **Tính biểu giá bậc thang là lũy tiến từng phần, không tính phẳng:** trong biểu giá điện hay thuế thu nhập cá nhân (S7, S17–S18), khi vượt sang bậc cao hơn, thuế suất/đơn giá cao hơn **chỉ áp dụng cho phần vượt ngưỡng**, không nhân lên toàn bộ tổng thu nhập hay tổng sản lượng.

## Tóm tắt

- **`if` / `if-else` / `if...else if` (S3–S6):** đánh giá biểu thức với quy ước khác `0` là đúng và `0` là sai; không đặt `;` sau `if`/`else`; bọc nhiều câu lệnh trong `{ }`; nhớ quy tắc `else` đi với `if` gần nhất.
- **`switch...case` (S8–S15):** hỗ trợ rẽ nhánh nhiều chiều trên biểu thức nguyên hoặc `char` với các nhãn hằng `case` phân biệt và nhánh `default` tùy chọn. Luồng chạy rơi xuống các `case` sau nếu thiếu `break;` — luôn thêm bình luận khi chủ ý dùng `fall-through`.
- **Bài tập ứng dụng (S7, S16–S18):** tính tiền điện EVN bậc thang, giá vé giao thông công cộng và thuế thu nhập cá nhân đều kết hợp chuỗi điều kiện `if...else if` và các điều kiện logic ghép.
- **Phong cách lập trình (S19–S21):** thụt lề nhất quán, gom nhóm, chừa dòng trống và đặt tên rõ nghĩa giúp mã nguồn dễ đọc và dễ sửa lỗi.
- **Cây quyết định (S22–S23):** Học máy có giám sát xây dựng cây kiểm tra thuộc tính từ dữ liệu bảng, tương ứng trực tiếp với các câu lệnh `if-else` lồng nhau.

## Câu hỏi ôn tập

1. Trong C++, `if (expr)` quyết định `expr` đúng hay sai như thế nào? Điều gì xảy ra với `if (-3)` và `if (0)`?
2. Tại sao `if (i > 0); a = a + i; else; a = a - i;` không biên dịch được, và lỗi logic nào vẫn tồn tại ngay cả khi bỏ nhánh `else`?
3. Giải thích quy tắc `dangling else` trên Slide 5 và cách cặp ngoặc nhọn `{ }` xử lý sự nhập nhằng.
4. So sánh `switch...case` và `if...else if`: trong trường hợp nào C++ không cho phép dùng `switch`?
5. Trong `switch (count)` không có `break;` ở Slide 14, màn hình in ra gì khi `count = 2`, và tại sao `default:` cũng chạy?
6. Tại sao Slide 10 đặt `case 'D':` ngay phía trên `case 'F':` mà không có câu lệnh nào ở giữa?
7. Trong tính thuế thu nhập lũy tiến hoặc tiền điện EVN bậc thang, tại sao viết `total = taxable * highest_rate` lại sai?
8. Kể tên bốn yếu tố tạo nên phong cách lập trình tốt được nêu trên Slide 19.
9. Trên Cây quyết định ở Slide 23, hãy lần vết dự đoán cho `(Outlook = Rainy, Temp = Mild, Humidity = Normal, Windy = True)` và biểu diễn toàn bộ cây thành quy tắc `if-else` lồng nhau.

> [!question]- Đáp án ngắn
> 1. Mọi giá trị khác `0` là đúng, còn `0` là sai. `if (-3)` thực thi thân lệnh; `if (0)` bỏ qua thân lệnh.
> 2. Dấu `;` sau `if (i > 0)` kết thúc `if` với thân rỗng, khiến `a = a + i;` luôn chạy và `else` phía sau không có `if` tương ứng (lỗi biên dịch). Nếu bỏ `else`, chương trình biên dịch được nhưng vẫn luôn thực hiện `a = a + i;`.
> 3. `else` gắn với `if` gần nhất chưa ghép cặp trước đó. Bọc `if` bên trong bằng `{ }` sẽ buộc `else` ghép với `if` bên ngoài nếu đó là ý định của lập trình viên.
> 4. `switch` chỉ nhận kiểu nguyên/enum (`int`, `char`, …) và các nhãn hằng `case` không trùng nhau; không dùng được với số thực (`float`, `double`), chuỗi hoặc điều kiện khoảng.
> 5. `*********!` (`**` từ `case 2`, `***` từ `case 3`, `****` từ `case 4` và `!` từ `default`), vì thiếu `break;` nên luồng chạy rơi qua mọi nhãn còn lại mà không kiểm tra lại giá trị.
> 6. Để `'D'` và `'F'` dùng chung một kết quả xuất (`"Too Bad"`) thông qua cơ chế fall-through có chủ đích.
> 7. Vì biểu giá bậc thang tính lũy tiến từng phần: các phần sản lượng/thu nhập ở bậc thấp vẫn tính theo mức giá/thuế suất thấp hơn, chỉ phần vượt ngưỡng mới áp dụng mức cao hơn.
> 8. Thụt lề (`indentation`), gom nhóm thành phần cùng loại (`grouping like elements`), dùng dòng trống (`using blank lines`), và đặt tên biến/chương trình rõ nghĩa (`variables and program names`).
> 9. `Outlook == "Rainy"` đi sang `Humidity`, và `Humidity == "Normal"` dự đoán `Yes` (khớp Dòng 11 ở Slide 22). Mỗi đường đi từ gốc (`Outlook`) tới lá (`Yes`/`No`) tương ứng với một nhánh của cấu trúc `if...else if...else` lồng nhau.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week3a.pdf` ("Week 3a: Conditional statements", slide 1–23, tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 3: Selective execution) và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, ấn bản lần 6, SAMS, 2011 — Chương 6, "Branching Statements and Logical Operators" (trình bày `if`, `if else`, `if else if else`, toán tử logic và `switch`; nhận xét đối chiếu với đề cương §7).
- Walter Savitch, *Absolute C++*, ấn bản lần 6, Addison Wesley (liệt kê trong đề cương §7).

Bài trước: [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Bài 2.1]] · Môn học: [[vi/Courses/CS160/index|CS160]]
