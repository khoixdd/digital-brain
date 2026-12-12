---
title: Bài 3.1 — Câu lệnh rẽ nhánh và Phong cách lập trình (Conditional Statements and Program Style)
note_id: programming-and-algorithms-conditional-statements
lang: vi
type: article
order: 31
sources:
  - "Programming: weekly slides 3a (local source) (slides 1–23)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 ("Branching Statements and Logical Operators")
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 03838f45292e
tags:
  - programming-and-algorithms
  - conditionals
  - control-flow
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 3a (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. Các khối **Tìm hiểu thêm (Going further)** là tùy chọn.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Cho tới giờ, mọi chương trình đều chạy cùng các câu lệnh, từ trên xuống, bất kể dữ liệu nhập là gì. Chương trình thực tế phải biết **chọn**: tính nửa giá cho trẻ em, chỉ in "Excellent" cho điểm A, từ chối phép chia cho 0. Bài này cho bạn hai công cụ để chọn trong C++, `if … else` và `switch`, và kết thúc bằng cách trình bày code để bạn và người khác đọc được.

Bài giảng gồm bốn phần:

1. `if`, `if … else`, và chuỗi `else if` (S3–S7);
2. `switch … case`, kể cả hiện tượng "rơi xuống" (fall-through) (S8–S15);
3. ba bài tập thực hành (S16–S18);
4. phong cách lập trình, và một cái nhìn về `if … else` trong học máy (S19–S23).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]] (các toán tử so sánh và logic: `==`, `<`, `&&`, `||`, `!`).

## 1. `if` và `if … else`

### 1.1 Một hay hai lựa chọn

Câu lệnh `if` chạy một câu lệnh **chỉ khi điều kiện đúng** (S3):

```cpp
if (logical expression)
    single C++ statement;
```

Có thêm `else`, nó chọn **giữa hai lựa chọn** (S3):

```cpp
if (logical expression)
    C++ statement1;
else
    C++ statement2;
```

```mermaid
flowchart TD
  C{"logical expression"} -- true --> S1["statement1"]
  C -- false --> S2["statement2"]
  S1 --> N["next statement"]
  S2 --> N
```

Để chạy **nhiều** câu lệnh trong một nhánh, gom chúng thành một khối bằng ngoặc nhọn (S4):

```cpp
//single statement            //compound statements
if (t%2==0)                   if (n>0) {
    sum /= t;                     a *= 2;
else                              b = a+n;
    sum *= t;                 }
                              else {
                                  //do something else
                              }
```

> [!example] Bổ sung — Chẵn hay lẻ
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int n;
>     cout << "Enter an integer: ";
>     cin >> n;
>     if (n % 2 == 0)
>         cout << n << " is even" << endl;
>     else
>         cout << n << " is odd" << endl;
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `7` và `-4`:
>
> ```text
> Enter an integer: 7 is odd
> Enter an integer: -4 is even
> ```
>
> `n % 2` là số dư khi chia cho 2; nó bằng 0 đúng với các số chẵn.

### 1.2 Quy tắc và các cái bẫy

C++ đọc điều kiện thế nào, và các lỗi thường gặp (S5):

- điều kiện **đúng nếu nó khác 0** và **sai nếu nó bằng 0**;
- điều kiện **phải nằm trong dấu ngoặc**: `if i<n` là sai;
- `if (1)` luôn đúng;
- **không có `;` ngay sau `if (…)` hay `else`**: `if (i>0);` làm cho `if` có **thân rỗng**, nên dòng tiếp theo luôn chạy; `else;` cũng sai;
- các câu lệnh `if … else` có thể **lồng nhau**, và **một `else` thuộc về `if` gần nhất** phía trước nó.

```cpp
if (i>0)       //nested
    if (a>b)
        a -= b;
    else       // goes with "if (a>b)", the nearest if
        a += b;
```

> [!example] Bổ sung — `else` thuộc về đâu?
> Thụt lề không quyết định gì cả; chỉ có quy tắc quyết định. Khi `i > 0`, cặp `if … else` bên trong chạy; khi `i <= 0`, **không có gì** chạy, vì `else` thuộc về `if` bên trong.
>
> | Dữ liệu `i a b` | Chuyện gì xảy ra | `a` được in ra |
> | --- | --- | --- |
> | `1 5 3` | i > 0, a > b → `a -= b` | 2 |
> | `1 3 5` | i > 0, a ≤ b → `a += b` | 8 |
> | `0 3 5` | i ≤ 0 → không gì cả | 3 |
>
> Đây là kết quả thật của đoạn code trên với `cin >> i >> a >> b;` và `cout << a`. Trình biên dịch còn cảnh báo "suggest explicit braces to avoid ambiguous 'else'". **Hãy dùng ngoặc nhọn** khi lồng nhau, và câu hỏi này sẽ không bao giờ xuất hiện.

> [!warning] Bổ sung — Cái bẫy `=` và `==`
> `if (x = 5)` **gán** 5 cho `x`, và 5 khác 0, nên điều kiện luôn đúng. Để so sánh, hãy viết `if (x == 5)`.

> [!question]- Tự kiểm tra
> Đoạn sau in ra gì khi `x` bằng 3?
> ```cpp
> if (x > 5);
>     cout << "big";
> ```
>
> **Đáp án.** `big`. Dấu `;` sau `if (x > 5)` là một thân rỗng, nên dòng `cout` không thuộc về `if` và luôn chạy (S5).

### 1.3 Chuỗi `else if`

Với **nhiều hơn hai** trường hợp, nối các `else if`; `else` cuối cùng hứng mọi trường hợp còn lại (S6):

```cpp
if (logical expression1) {
        C++ statements;
}
else if (logical expression2) {
        C++ statements;
} //many other else if {...}
else if (logical expressionN) {
        C++ statements;
}
else {...}
```

Các điều kiện được kiểm tra **từ trên xuống**, và **chỉ nhánh đúng đầu tiên** được chạy.

### 1.4 Bài tập 1: hóa đơn tiền điện

Đọc lượng điện đã dùng tháng trước theo **kWh**; dùng **biểu giá bậc thang của EVN** (slide dẫn tới trang giá bán lẻ điện của EVN), in tổng số tiền phải trả theo VND, đã gồm **10% VAT** (S7).

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> **Ý tưởng: bậc thang nghĩa là "tính theo từng khúc".** EVN tính giá khác nhau cho từng khúc tiêu thụ: 50 kWh đầu theo giá 1, 50 kWh tiếp theo giá 2, rồi các khúc 100 kWh (101–200, 201–300, 301–400) và mọi thứ trên 400. Mỗi mức giá **chỉ áp dụng cho số kWh nằm trong khúc của nó**. Với 150 kWh: 50 × p1 + 50 × p2 + 50 × p3.
>
> Các mức giá dưới đây là **số tròn tự đặt để minh họa**; EVN thay đổi giá theo thời gian, nên hãy chép giá hiện hành từ trang của EVN.
>
> ```cpp
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     // ILLUSTRATIVE prices in VND per kWh for the 6 tiers.
>     // Replace them with the current prices from EVN's tariff page.
>     const double p1 = 2000, p2 = 2100, p3 = 2400, p4 = 3000, p5 = 3300, p6 = 3500;
>
>     int kwh;
>     cout << "Electricity used (kWh): ";
>     cin >> kwh;
>
>     double cost;
>     if (kwh <= 50)
>         cost = kwh * p1;
>     else if (kwh <= 100)
>         cost = 50 * p1 + (kwh - 50) * p2;
>     else if (kwh <= 200)
>         cost = 50 * p1 + 50 * p2 + (kwh - 100) * p3;
>     else if (kwh <= 300)
>         cost = 50 * p1 + 50 * p2 + 100 * p3 + (kwh - 200) * p4;
>     else if (kwh <= 400)
>         cost = 50 * p1 + 50 * p2 + 100 * p3 + 100 * p4 + (kwh - 300) * p5;
>     else
>         cost = 50 * p1 + 50 * p2 + 100 * p3 + 100 * p4 + 100 * p5 + (kwh - 400) * p6;
>
>     double total = cost * 1.10;            // add 10% VAT
>     cout << fixed << setprecision(0);      // whole VND, no exponent
>     cout << "To pay: " << total << " VND" << endl;
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `30`, `50`, `51`, `150` và `450`:
>
> ```text
> Electricity used (kWh): To pay: 66000 VND
> Electricity used (kWh): To pay: 110000 VND
> Electricity used (kWh): To pay: 112310 VND
> Electricity used (kWh): To pay: 357500 VND
> Electricity used (kWh): To pay: 1375000 VND
> ```
>
> Kiểm tra tay với 150 kWh: 50 × 2000 + 50 × 2100 + 50 × 2400 = 325 000; cộng VAT là 357 500. Để ý rằng đi từ 50 lên 51 kWh chỉ cộng thêm 2 100 × 1.1 = 2 310 VND: giá của một khúc không bao giờ áp cho toàn bộ lượng tiêu thụ.

## 2. `switch … case`

### 2.1 Chọn từ một danh sách

Câu lệnh **`switch`** chọn những câu lệnh cần chạy **từ một danh sách các trường hợp**, thay vì chỉ hai lựa chọn hay một chuỗi `if … else` lồng nhau dài (S8). Nó được làm ra cho **các quyết định nhiều nhánh**. Cú pháp của nó, đặt cạnh chuỗi `else if` tương đương (S9):

```cpp
switch (expression) {               // if (expression==value1) {
   case <value1>:                   //    C++ statements;
      C++ statements;               // }
      break;                        // else if (expression==value2) {
   case <value2>:                   //    C++ statements;
      C++ statements;               // }
      break;                        // //other else-ifs...
   //other cases...                 // else {
   default:                         //    C++ statements;
      C++ statements;               // }
}
```

Ví dụ trên slide (S10), dùng dấu nháy thẳng (slide hiển thị dấu nháy đóng cong như `'B’`, mà C++ không chấp nhận):

```cpp
#include <iostream>
using namespace std;

int main() {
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
        case 'D':                        // no break: D falls through to F
        case 'F': cout << "Too Bad";
                  break;
        default:  cout << "No match was found... ";
    }
    cout << endl;
    return 0;
}
```

Kết quả với các dữ liệu nhập `A`, `B`, `D`, `F` và `Z` (sau dòng lời nhắc):

```text
Excellent
Keep up the good work!
Very Good
Too Bad
Too Bad
No match was found... 
```

### 2.2 `switch` quyết định thế nào

- Giá trị của biểu thức được so với từng `case`; chương trình bắt đầu chạy từ câu lệnh sau **dấu hai chấm của case khớp** (S11).
- Nếu không case nào khớp, khối **`default`** chạy; nếu không có `default` và không khớp, **không có gì xảy ra** (S11).
- Để rời khỏi `switch` sau một case, hãy viết **`break`** (S12).

### 2.3 Rơi xuống (fall-through)

Không có `break`, chương trình **rơi xuống (falls through)**: nó bỏ qua các nhãn case còn lại và chạy các câu lệnh tiếp theo cho tới khi gặp `break` hoặc hết `switch` (S12). Nếu bạn **cố ý** dùng fall-through, hãy ghi chú điều đó (S12). Đó là lý do `'D'` ở trên in "Too Bad": nó rơi vào case `'F'`.

Phần minh họa trên slide (S14–S15): cùng một `switch` khi không có và có `break`.

```cpp
switch (count) { //these { } are mandatory!
   case 1: cout << "*"; //intentional drop thru
   case 2: cout << "**";
   case 3: cout << "***";
   case 4: cout << "****";
   default: cout << "!";
}
```

> [!example] Bổ sung — Lần vết cả hai phiên bản
> Không có `break` (S14), chương trình bắt đầu ở case khớp và chạy **mọi thứ bên dưới nó**:
>
> | `count` | Kết quả |
> | --- | --- |
> | 1 | `**********!` (1 + 2 + 3 + 4 dấu sao, rồi `!`) |
> | 2 | `*********!` |
> | 3 | `*******!` |
> | 4 | `****!` |
> | 5 | `!` (không khớp: chỉ có `default`) |
>
> Có `break` sau mỗi case (S15), mỗi dữ liệu chỉ in dòng của riêng nó: 1 → `*`, 2 → `**`, 3 → `***`, 4 → `****`, 5 → `!`.
>
> Các kết quả này là từ việc chạy phiên bản ở S14. `g++ -Wextra` cảnh báo "this statement may fall through" với code như vậy. Trong C++ hiện đại, bạn có thể đánh dấu fall-through cố ý bằng `[[fallthrough]];`.

### 2.4 `switch` kiểm tra được những gì

- `switch` làm việc với **số nguyên và ký tự** (S13).
- Nó **không** dùng được với kiểu số thực hay chuỗi ký tự (S13).
- Mỗi giá trị `case` phải **cùng kiểu** với biểu thức của `switch`, và **không có hai case nào cùng giá trị** (S13).

> [!question]- Tự kiểm tra
> Có viết được `switch (price)` khi `price` là `double` không? Bạn xử lý "giá dưới 100, từ 100 tới 500, trên 500" thế nào?
>
> **Đáp án.** Không: `switch` không nhận kiểu số thực (S13), và dù sao nhãn `case` cũng chỉ là từng giá trị đơn lẻ. Các khoảng giá trị cần một chuỗi `else if`: `if (price < 100) … else if (price <= 500) … else …`.

## 3. Bài tập

**Bài tập 2: giá vé phương tiện công cộng** (S16). Dữ liệu nhập: quãng đường, thời điểm trong ngày, tuổi, và hành khách có phải sinh viên không. Quy tắc:

- giá cơ bản 10,000 VND;
- cộng 3,000 VND cho mỗi km **vượt quá 5 km**;
- vào **giờ cao điểm** (6–9 giờ sáng hoặc 4–7 giờ chiều), cộng 20%;
- nếu **tuổi < 12 hoặc tuổi ≥ 65**, giảm 50%;
- nếu hành khách **là sinh viên**, giảm **thêm** 10%.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> Ta đọc thời gian dưới dạng giờ 0–23 và coi giờ cao điểm là 6:00–8:59 và 16:00–18:59; slide không nói 9 giờ sáng có tính là cao điểm hay không, nên ta nói rõ lựa chọn của mình. Hai khoản giảm giá được áp dụng lần lượt (× 0.5, rồi × 0.9).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     double distance;     // km
>     int hour;            // 0..23, the time of day
>     int age;
>     bool isStudent;      // type 1 for true, 0 for false
>     cout << "Distance (km), hour (0-23), age, student (1/0): ";
>     cin >> distance >> hour >> age >> isStudent;
>
>     double fare = 10000;                           // base fare
>     if (distance > 5)
>         fare = fare + (distance - 5) * 3000;       // 3,000 VND per km beyond 5 km
>
>     bool peak = (hour >= 6 && hour < 9) || (hour >= 16 && hour < 19);
>     if (peak)
>         fare = fare * 1.20;                        // add 20%
>
>     if (age < 12 || age >= 65)
>         fare = fare * 0.50;                        // 50% discount
>     if (isStudent)
>         fare = fare * 0.90;                        // additional 10% discount
>
>     cout << "Fare: " << fare << " VND" << endl;
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `3 10 30 0`, `8 7 30 0`, `8 7 10 1` và `12 17 70 0`:
>
> ```text
> Distance (km), hour (0-23), age, student (1/0): Fare: 10000 VND
> Distance (km), hour (0-23), age, student (1/0): Fare: 22800 VND
> Distance (km), hour (0-23), age, student (1/0): Fare: 10260 VND
> Distance (km), hour (0-23), age, student (1/0): Fare: 18600 VND
> ```
>
> Lần vết lần chạy thứ hai: 10 000 + 3 × 3 000 = 19 000; 7 giờ sáng là cao điểm, nên × 1.2 = 22 800. Lần chạy thứ ba: cũng 22 800, rồi × 0.5 (10 tuổi) = 11 400, rồi × 0.9 (sinh viên) = 10 260. Để ý rằng các lệnh `if` riêng lẻ (không phải `else if`) cho phép **nhiều** quy tắc cùng áp dụng cho một chuyến đi.

**Bài tập 3: thuế thu nhập cá nhân** (S17–S18). Dữ liệu nhập: **lương tháng** và **số người phụ thuộc**. Giảm trừ: **9 triệu VND** cho bản thân và **3.6 triệu VND** cho mỗi người phụ thuộc. Kết quả: số thuế phải trả mỗi tháng. Các bậc thuế ở slide 17:

| Bậc | Thu nhập tính thuế/năm (triệu VND) | Thu nhập tính thuế/tháng (triệu VND) | Thuế suất |
| --- | --- | --- | --- |
| 1 | đến 60 | đến 5 | 5% |
| 2 | trên 60 – 120 | trên 5 – 10 | 10% |
| 3 | trên 120 – 216 | trên 10 – 18 | 15% |
| 4 | trên 216 – 384 | trên 18 – 32 | 20% |
| 5 | trên 384 – 624 | trên 32 – 52 | 25% |
| 6 | trên 624 – 960 | trên 52 – 80 | 30% |
| 7 | trên 960 | trên 80 | 35% |

(S17) Slide ghi bậc 5 là "trên 31 – 52"; đó là lỗi đánh máy, vì 384 / 12 = 32 và bậc 4 kết thúc ở 32.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> **Ý tưởng.** Thu nhập tính thuế = lương − 9 − 3.6 × số người phụ thuộc. Giống tiền điện, mỗi thuế suất **chỉ áp dụng cho khúc** thu nhập nằm trong bậc của nó. Để tránh công thức dài, hãy tính sẵn thuế của tất cả các bậc dưới: tới 5 → 0.25; tới 10 → 0.75; tới 18 → 1.95; tới 32 → 4.75; tới 52 → 9.75; tới 80 → 18.15 (triệu VND).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     double salary;       // million VND per month
>     int dependents;
>     cout << "Monthly salary (million VND) and number of dependents: ";
>     cin >> salary >> dependents;
>
>     double taxable = salary - 9.0 - 3.6 * dependents;   // deductions from slide 18
>     double tax;
>     if (taxable <= 0)
>         tax = 0;
>     else if (taxable <= 5)
>         tax = taxable * 0.05;
>     else if (taxable <= 10)
>         tax = 5 * 0.05 + (taxable - 5) * 0.10;
>     else if (taxable <= 18)
>         tax = 0.75 + (taxable - 10) * 0.15;      // 0.75 = tax on the first 10 million
>     else if (taxable <= 32)
>         tax = 1.95 + (taxable - 18) * 0.20;
>     else if (taxable <= 52)
>         tax = 4.75 + (taxable - 32) * 0.25;
>     else if (taxable <= 80)
>         tax = 9.75 + (taxable - 52) * 0.30;
>     else
>         tax = 18.15 + (taxable - 80) * 0.35;
>
>     cout << "Taxable income: " << taxable << " million VND" << endl;
>     cout << "Tax per month:  " << tax << " million VND" << endl;
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `8 0`, `20 0`, `30 1`, `50 2` và `120 0`:
>
> ```text
> Monthly salary (million VND) and number of dependents: Taxable income: -1 million VND
> Tax per month:  0 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 11 million VND
> Tax per month:  0.9 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 17.4 million VND
> Tax per month:  1.86 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 33.8 million VND
> Tax per month:  5.2 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 111 million VND
> Tax per month:  29 million VND
> ```
>
> Kiểm tra lần chạy thứ hai: 20 − 9 = 11 triệu tính thuế; 5 × 5% + 5 × 10% + 1 × 15% = 0.25 + 0.5 + 0.15 = 0.9 triệu. Mức giảm trừ và các bậc thuế là theo slide; quy định thuế thay đổi theo thời gian, nên hãy kiểm tra quy định hiện hành trước khi dùng cho việc thật.

## 4. Phong cách lập trình

### 4.1 Vì sao phong cách quan trọng

Một chương trình viết gọn gàng thì **dễ đọc và dễ sửa hơn** (S19). Phong cách gồm **thụt lề**, **gom nhóm** các câu lệnh liên quan, **dòng trống**, và **tên** tốt cho biến và chương trình (S19).

Đây là cùng chương trình đổi nhiệt độ, viết theo phong cách kém (S20):

```text
#include <iostream>
int main() { float celsius; float fahrenheit; cout <<"Please enter”
  <<“ temperature in Celsius: " <<endl;
    cin >>celsius; fahrenheit = (celsius * 9.0/5.0) + 32.0; cout
    <<celsius;
    cout <<" Celsius = " <<fahrenheit; cout <<" Fahrenheit"; cout
    <<endl; return 0;}
```

Slide hỏi: có trường hợp nào ta muốn mã nguồn của mình trông như thế này không? (S20) Câu trả lời là không. Kể cả sau khi sửa dấu nháy cong và thêm `using namespace std;` để nó biên dịch được, cũng chẳng ai đọc hay kiểm tra nổi nó.

Và theo phong cách tốt hơn (S21), ở đây dùng dấu nháy thẳng và có khoảng trắng trước "Celsius":

```cpp
#include <iostream>
using namespace std;
//This program converts temperatures from Celsius to Fahrenheit
int main()
{
    float celsius; //temp in celsius
    float fahr;    //temp in Fahrs

    //Read in the temperature in celsius
    cout << "Enter temperature in Celsius: " << endl;
    cin >> celsius;

    //Convert celsius to fahrenheits
    fahr = (celsius * 9.0 / 5.0) + 32.0;

    //Print the results
    cout << celsius << " Celsius = " << fahr;
    cout << " Fahrenheit" << endl;
    return 0;
}
```

Với dữ liệu nhập `100`:

```text
Enter temperature in Celsius: 
100 Celsius = 212 Fahrenheit
```

> [!tip] Bổ sung — Danh sách kiểm tra phong cách
> - Mỗi dòng một câu lệnh; thụt lề thân của mọi `{ }`, `if` và `else` cùng một khoảng (thường là 4 khoảng trắng).
> - Một dòng trống giữa các bước (đọc, tính, in), mỗi bước có một chú thích ngắn.
> - Tên nói lên thứ nó chứa: `celsius`, không phải `c`; `totalPrice`, không phải `x`.
> - Ngoặc nhọn quanh mọi thân `if`/`else`, kể cả khi chỉ có một dòng: nó ngăn được bẫy `else` lơ lửng và bẫy thân rỗng ở mục 1.2.

## 5. `if … else` trong học máy

Bài giảng kết thúc bằng một cái nhìn về phía trước (S22–S23). Slide 22 trình bày bảng **Play Golf** kinh điển: 14 ngày được mô tả bằng bốn **biến dự báo (predictor)** (Outlook, Temp, Humidity, Windy) và một **biến mục tiêu (target)** (Play Golf: Yes hoặc No).

| Outlook | Temp | Humidity | Windy | Play Golf |
| --- | --- | --- | --- | --- |
| Rainy | Hot | High | False | No |
| Rainy | Hot | High | True | No |
| Overcast | Hot | High | False | Yes |
| Sunny | Mild | High | False | Yes |
| Sunny | Cool | Normal | False | Yes |
| Sunny | Cool | Normal | True | No |
| Overcast | Cool | Normal | True | Yes |
| Rainy | Mild | High | False | No |
| Rainy | Cool | Normal | False | Yes |
| Sunny | Mild | Normal | False | Yes |
| Rainy | Mild | Normal | True | Yes |
| Overcast | Mild | High | True | Yes |
| Overcast | Hot | Normal | False | Yes |
| Sunny | Mild | High | True | No |

Slide 23 biến dữ liệu này thành một **cây quyết định (decision tree)**, tức một cây các phép kiểm tra, chính xác là một tập các câu lệnh `if … else` lồng nhau:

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

Các câu hỏi mà một thuật toán học máy phải trả lời là: **kiểm tra thuộc tính nào trước**, và **theo thứ tự nào**? (S23) Slide mời bạn về nhà đọc các bài báo nghiên cứu về cây quyết định.

> [!example]- Bổ sung — Cây quyết định viết bằng C++
> ```cpp
> #include <iostream>
> #include <string>
> using namespace std;
>
> int main() {
>     string outlook, humidity, windy;
>     cout << "Outlook (Sunny/Overcast/Rainy), Humidity (High/Normal), Windy (True/False): ";
>     cin >> outlook >> humidity >> windy;
>
>     string play;
>     if (outlook == "Overcast")
>         play = "Yes";
>     else if (outlook == "Sunny") {
>         if (windy == "True") play = "No";
>         else                 play = "Yes";
>     } else {                                    // Rainy
>         if (humidity == "High") play = "No";
>         else                    play = "Yes";
>     }
>     cout << "Play golf: " << play << endl;
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `Sunny Normal True` và `Rainy Normal False`:
>
> ```text
> Outlook (Sunny/Overcast/Rainy), Humidity (High/Normal), Windy (True/False): Play golf: No
> Outlook (Sunny/Overcast/Rainy), Humidity (High/Normal), Windy (True/False): Play golf: Yes
> ```
>
> Cây này phân loại đúng cả 14 ngày trong bảng; không cần dùng tới Temp. (`string` được học ở Bài 4.)

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Lần vết chuỗi `if`/`else`**, kể cả `else` lơ lửng (nó thuộc về `if` gần nhất) và dấu `;` sau `if (…)` (S5).
> - **Lần vết `switch` khi có và không có `break`** (rơi xuống) (S10, S12, S14–S15).
> - **`switch` kiểm tra được gì**: chỉ số nguyên và ký tự (S13).
> - **Chuyển `switch` thành chuỗi `else if`** và ngược lại (S9).
> - **Tính theo bậc thang** (tiền điện, thuế thu nhập): mỗi mức chỉ áp dụng cho khúc của nó (S7, S17–S18).
> - **Phong cách**: thụt lề, dòng trống, đặt tên, ngoặc nhọn (S19–S21).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Dấu `;` sau `if (…)`** tạo một thân rỗng; câu lệnh tiếp theo luôn chạy (S5).
- **Thụt lề không quyết định `else` thuộc về `if` nào**: `if` gần nhất quyết định (S5). Hãy dùng ngoặc nhọn.
- **`=` không phải `==`**: `if (x = 5)` là phép gán và luôn đúng.
- **`else if` khác các `if` riêng lẻ**: một chuỗi chạy nhiều nhất một nhánh; các `if` riêng lẻ có thể cùng chạy (Bài tập 2).
- **Quên `break`** làm `switch` rơi xuống các case tiếp theo (S12, S14).
- **`switch` chỉ dùng với số nguyên và ký tự**, không bao giờ với `double` hay chuỗi (S13).
- **Giá bậc thang áp dụng theo từng khúc**, không phải cho toàn bộ lượng (Bài tập 1 và 3).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Một lựa chọn | `if (cond) stmt;` | S3 |
| Hai lựa chọn | `if (cond) stmt1; else stmt2;` | S3–S4 |
| Nhiều câu lệnh | `{ … }` quanh mỗi nhánh | S4 |
| Đúng/sai | khác 0 là đúng, 0 là sai | S5 |
| Lồng nhau | `else` đi với `if` gần nhất | S5 |
| Nhiều trường hợp | `if … else if … else` | S6 |
| Chọn nhiều nhánh | `switch (x) { case v: …; break; default: … }` | S8–S11 |
| Rơi xuống | không có `break`, các case sau cũng chạy | S12, S14–S15 |
| Kiểu dùng cho `switch` | chỉ số nguyên và ký tự | S13 |
| Phong cách | thụt lề, gom nhóm, dòng trống, đặt tên | S19–S21 |
| Cây quyết định | `if … else` lồng nhau, học được từ dữ liệu | S22–S23 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **condition** (điều kiện, biểu thức logic) | một biểu thức có giá trị đúng hoặc sai |
| **branch** (nhánh) | một trong các đường đi mà `if` hay `switch` có thể chọn |
| **compound statement / block** (câu lệnh ghép / khối) | nhiều câu lệnh gom lại bằng `{ }` |
| **nested `if`** (`if` lồng nhau) | một `if` nằm bên trong một `if` khác |
| **dangling `else`** (`else` lơ lửng) | `else` mà nhìn bố cục không rõ thuộc `if` nào; nó thuộc về `if` gần nhất |
| **`switch`** | câu lệnh chọn giữa nhiều trường hợp theo giá trị |
| **`case` label** (nhãn `case`) | một giá trị mà `switch` có thể khớp |
| **`default`** | nhánh mà `switch` chạy khi không case nào khớp |
| **`break`** | thoát ngay khỏi `switch` (hoặc vòng lặp) |
| **fall-through** (rơi xuống) | chạy tiếp vào các case sau vì không có `break` |
| **program style** (phong cách lập trình) | cách trình bày và đặt tên giúp code dễ đọc |
| **decision tree** (cây quyết định) | một cây các phép kiểm tra, tương đương `if … else` lồng nhau, được xây từ dữ liệu |

## Câu hỏi ôn tập

1. Khi nào điều kiện của `if` là đúng? Nêu hai lỗi cú pháp ở slide 5.
2. Trong ví dụ lồng nhau ở slide 5, `else` thuộc về `if` nào? Chuyện gì xảy ra khi `i` bằng 0?
3. Viết một chuỗi `if … else if … else` in ra "negative", "zero" hoặc "positive".
4. Trong ví dụ xếp loại, vì sao `'D'` in ra "Too Bad"?
5. Lần vết ví dụ fall-through ở slide 14 với `count = 2`.
6. `switch` kiểm tra được những kiểu nào? Không kiểm tra được kiểu nào?
7. Vì sao tiền điện bậc thang hay thuế thu nhập phải được tính theo từng khúc?
8. Kể bốn yếu tố của phong cách lập trình.
9. Cây quyết định liên quan gì tới `if … else`?

> [!question]- Đáp án ngắn
> 1. Khi nó khác 0 (S5). Ví dụ: thiếu dấu ngoặc (`if i<n`), có `;` ngay sau `if (…)` (thân rỗng), hoặc `else;` (S5).
> 2. Thuộc về `if` gần nhất, `if (a>b)`. Khi `i` bằng 0, không có gì chạy (S5).
> 3. `if (x < 0) cout << "negative"; else if (x == 0) cout << "zero"; else cout << "positive";` (S6).
> 4. Case `'D'` không có câu lệnh nào và không có `break`, nên chương trình rơi xuống case `'F'` (S10, S12).
> 5. Nó bắt đầu ở `case 2` và chạy mọi case phía sau: `**`, `***`, `****`, rồi `!`, in ra `*********!` (S14).
> 6. Số nguyên và ký tự; không dùng được với kiểu số thực hay chuỗi (S13).
> 7. Mỗi mức giá hay thuế suất chỉ áp dụng cho phần lượng tiêu thụ hay thu nhập nằm trong bậc của nó (S7, S17).
> 8. Thụt lề, gom nhóm các phần giống nhau, dòng trống, tên biến và tên chương trình có ý nghĩa (S19).
> 9. Cây quyết định là một tập các phép kiểm tra `if … else` lồng nhau, được chọn tự động từ dữ liệu (S22–S23).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 3a (local source)` (*Week 3a: Conditional statements*, slide 1–23), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, 6th ed., chương 6 ("Branching Statements and Logical Operators").

Bài trước: [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1]] · Bài sau: [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic|Chủ đề 2]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
