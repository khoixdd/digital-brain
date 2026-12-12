---
title: "Bài 3.2 — Vòng lặp (Repetition and Loops: while, do...while, for)"
note_id: programming-and-algorithms-repetition-and-loops
lang: vi
type: article
order: 32
sources:
  - "Programming: weekly slides 3b (local source) (slides 1–17)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 64a3cde281bc
tags:
  - programming-and-algorithms
  - loops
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
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 3b (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Chương trình thật phải lặp lại công việc: cho người dùng nhập lại khi nhập sai, cộng N số, thử mọi ước số có thể (S3). Viết cùng một câu lệnh N lần là không thể khi N chỉ biết được lúc chạy. **Vòng lặp (loop)** lặp lại một khối code chừng nào một điều kiện còn đúng. C++ có ba loại vòng lặp, và loại nào cũng làm được cùng một việc; khác nhau là ở cách bạn suy nghĩ về bài toán (S4).

Bài giảng gồm bốn phần:

1. vòng lặp `while` (S5–S9) và bài tập (S10);
2. vòng lặp `do … while` (S11–S13);
3. vòng lặp `for` (S14–S15);
4. bài tập với vòng lặp (S16–S17).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1]] (điều kiện và `if`).

## 1. Vòng lặp `while`

### 1.1 Cú pháp và ý nghĩa

```cpp
while (logical expression)
     single statement;

while (logical expression) {
     multiple statements;
}
```

(S5) Ý nghĩa: **chừng nào** biểu thức còn đúng thì chạy thân vòng lặp; khi nó sai, bỏ qua thân và chạy tiếp sau vòng lặp (S6).

```mermaid
flowchart LR
  C{"logical expression"} -- true --> B["body"]
  B --> C
  C -- false --> N["after the loop"]
```

Điểm mấu chốt là thứ tự, và slide nhấn mạnh điều này: **điều kiện được kiểm tra trước, rồi thân mới chạy** (S6). Sau khi thân chạy xong, điều kiện được **kiểm tra lại** (S7). Vì vậy nếu điều kiện sai ngay từ đầu, thân chạy **0 lần**.

### 1.2 Một ví dụ và lần vết

Nhập n và in các số từ 0 tới n (S8):

```cpp
int n;
cin >> n;
int i=0;
while (i<=n) {
   cout << i << endl;
   ++i;
}
```

> [!example] Bổ sung — Lần vết với n = 2
> | Kiểm tra `i <= n` | In ra | `i` sau `++i` |
> | --- | --- | --- |
> | 0 <= 2 đúng | 0 | 1 |
> | 1 <= 2 đúng | 1 | 2 |
> | 2 <= 2 đúng | 2 | 3 |
> | 3 <= 2 **sai** → dừng | | |
>
> Thân chạy **3 lần** (với 0, 1, 2), và điều kiện được kiểm tra **4 lần**. Với n = −1, lần kiểm tra đầu đã sai và không có gì được in.

### 1.3 Ba phần của mọi vòng lặp

Để chạy đúng, một vòng lặp cần (S9):

1. **khởi tạo** biến điều khiển vòng lặp **trước** vòng lặp (`int i=0;`);
2. **kiểm tra** nó trong điều kiện (`i<=n`);
3. **cập nhật** nó trong thân (`++i;`) để điều kiện tới lúc nào đó trở thành sai.

Nếu thiếu bước cập nhật, vòng lặp chạy "mãi mãi": một **vòng lặp vô hạn (infinite loop)** (S9).

> [!warning] Bổ sung — Hai vòng lặp vô hạn kinh điển
> ```text
> int i = 0;
> while (i <= n)          // forgot ++i: i stays 0 forever
>     cout << i << endl;
>
> while (i <= n);         // the ; is an empty body: the loop does nothing, forever
> {
>     cout << i << endl;
>     ++i;
> }
> ```

### 1.4 Bài tập (S10)

a. Nhập một số nguyên dương N; in **tổng các số lẻ** từ 0 tới N.
b. Cho người dùng nhập từng số nguyên **cho tới khi nhập 0** (số 0 không được tính); in ra **số nhỏ nhất và lớn nhất**.
c. Nhập một số nguyên dương; in ra số có **các chữ số đảo ngược**. Ví dụ: 75286 → 68257.

> [!example]- Bổ sung — Lời giải (hãy tự làm trước!)
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     // a. sum of the odd numbers from 0 to N
>     int N;
>     cin >> N;
>     int sum = 0;
>     int i = 1;
>     while (i <= N) {
>         sum += i;
>         i += 2;                 // 1, 3, 5, ...
>     }
>     cout << "Sum of odd numbers: " << sum << endl;
>
>     // b. smallest and biggest of numbers entered until 0
>     int x;
>     cin >> x;
>     if (x == 0) {
>         cout << "No numbers entered" << endl;
>     } else {
>         int smallest = x, biggest = x;     // the first number is both, so far
>         cin >> x;
>         while (x != 0) {
>             if (x < smallest) smallest = x;
>             if (x > biggest) biggest = x;
>             cin >> x;
>         }
>         cout << "Smallest: " << smallest << ", biggest: " << biggest << endl;
>     }
>
>     // c. reverse the digits
>     int number;
>     cin >> number;
>     int reversed = 0;
>     while (number > 0) {
>         int lastDigit = number % 10;       // 75286 % 10 = 6
>         reversed = reversed * 10 + lastDigit;
>         number = number / 10;              // 75286 / 10 = 7528
>     }
>     cout << "Reversed: " << reversed << endl;
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `10`, rồi `5 -3 8 12 0`, rồi `75286`:
>
> ```text
> Sum of odd numbers: 25
> Smallest: -3, biggest: 12
> Reversed: 68257
> ```
>
> **Lần vết câu (c)** với 75286:
>
> | `number` | `lastDigit` | `reversed` |
> | --- | --- | --- |
> | 75286 | 6 | 6 |
> | 7528 | 8 | 68 |
> | 752 | 2 | 682 |
> | 75 | 5 | 6825 |
> | 7 | 7 | 68257 |
> | 0 → dừng | | |
>
> Hai điểm nên nhớ khi đi thi: ở câu (b), khởi đầu `smallest` và `biggest` bằng **số đầu tiên**, không phải bằng 0 (với dữ liệu 4 1 8 3, khởi đầu bằng 0 sẽ cho số nhỏ nhất sai là 0); ở câu (c), đảo 1200 cho ra **21**, vì `int` không giữ được các số 0 ở đầu.

## 2. Vòng lặp `do … while`

### 2.1 Cú pháp: thân chạy trước

```cpp
do
   single statement;
while (logical expression); //notice ;

do {
   multiple statements;
} while (logical expression);
```

(S11) Hai điều cần để ý (S11–S12):

- **dấu chấm phẩy sau `while (…)`** là bắt buộc ở đây (khác với vòng `while`, nơi nó sẽ là lỗi);
- thân **luôn chạy ít nhất một lần**, kể cả khi điều kiện sai ngay lần đầu, vì điều kiện được kiểm tra **sau** thân.

```mermaid
flowchart LR
  B["body"] --> C{"logical expression"}
  C -- true --> B
  C -- false --> N["after the loop"]
```

### 2.2 Khi nào dùng

Trường hợp điển hình là dữ liệu nhập phải được hỏi ít nhất một lần và hỏi lại cho tới khi được xác nhận (S13). Ví dụ trên slide, dùng dấu nháy thẳng và có khai báo `data`:

```cpp
#include <iostream>
using namespace std;

int main() {
    int data;
    char response;
    do {
        cout << "Please enter a number: ";
        cin >> data;
        cout << "We received: " << data
             << "\nIs this correct? (y/n) ";
        cin >> response;
    } while ('y' != response && 'Y' != response);
    cout << "\nUsing " << data << endl;
    return 0;
}
```

Với dữ liệu nhập `5 n 7 y`, thân chạy hai lần:

```text
Please enter a number: We received: 5
Is this correct? (y/n) Please enter a number: We received: 7
Is this correct? (y/n) 
Using 7
```

Điều kiện đọc là: "lặp lại chừng nào câu trả lời **không phải** `y` **và không phải** `Y`". **Đừng dùng `do … while` trừ khi bạn chắc chắn thân vòng lặp cần chạy ít nhất một lần** (S13).

> [!question]- Tự kiểm tra
> Mỗi thân vòng lặp chạy bao nhiêu lần?
> ```cpp
> int k = 10;
> while (k < 5) k++;        // (1)
> int m = 10;
> do m++; while (m < 5);    // (2)
> ```
>
> **Đáp án.** (1) 0 lần: `10 < 5` sai ngay lần kiểm tra đầu. (2) một lần: thân chạy, `m` thành 11, rồi `11 < 5` sai.

## 3. Vòng lặp `for`

### 3.1 Cú pháp

```text
for ([<init>]; [<logical expression>]; [<loop step>])
    <statement>;
```

(S14) Thứ tự thực hiện: **init** (khởi tạo) một lần; rồi **kiểm tra** điều kiện; nếu đúng, chạy **câu lệnh**, rồi **bước lặp (loop step)**, và kiểm tra lại. Phần nào trong ba phần cũng có thể bỏ trống (S14); `for (;;)` không có điều kiện thì lặp mãi.

### 3.2 `for` là một `while` viết gọn

```cpp
for (int i=0; i < 10; ++i)
    j += i;
```

tương đương với (S15):

```cpp
int i = 0;
while (i < 10) {
    j += i;
    ++i;
}
```

Hãy dùng `for` khi bạn **đếm** (biết trước số lần), `while` khi lặp **cho tới khi một chuyện gì đó xảy ra**, và `do … while` khi thân phải chạy **ít nhất một lần**.

> [!question]- Tự kiểm tra
> `for (int i = 1; i <= 10; i += 3)` chạy bao nhiêu lần, với các giá trị `i` nào?
>
> **Đáp án.** 4 lần: i = 1, 4, 7, 10. Sau đó i thành 13 và `13 <= 10` sai.

## 4. Bài tập với vòng lặp (S16–S17)

a. Cho số nguyên dương N, kiểm tra nó có phải **số nguyên tố** không.
b. Cho N, in ra **N số Fibonacci đầu tiên**: 0 1 1 2 3 5 8 13 …, trong đó $f_0 = 0$, $f_1 = 1$ và $f_n = f_{n-1} + f_{n-2}$ với $n > 1$.
c. Cho số nguyên dương N, in ra **số nguyên tố gần N nhất**.
d. Cho người dùng nhập các số nguyên cho tới khi nhập 0 (không tính); in **độ dài của dãy liên tiếp không giảm hoặc không tăng dài nhất**. Ví dụ: trong `15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0`, các dãy là `15 37 46 46 46` (không giảm, 5), `46 46 46 25 14 8 -16 -16` (không tăng, 8), `-16 -16 32 98` (4) và `98 84 11` (3); đáp án là **8** (S17).

> [!example]- Bổ sung — Lời giải câu (a) và (b) (hãy tự làm trước!)
> **Số nguyên tố.** N là số nguyên tố nếu N ≥ 2 và không có số d nào từ 2 tới √N chia hết nó. (Nếu N = a × b, thì một trong hai số a, b không lớn hơn √N, nên chỉ cần kiểm tra tới √N; viết `d * d <= N` để khỏi phải tính căn bậc hai.)
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     // a. is N prime?
>     int N;
>     cin >> N;
>     bool prime = (N >= 2);
>     for (int d = 2; d * d <= N; d++)
>         if (N % d == 0) prime = false;
>     cout << N << (prime ? " is prime" : " is not prime") << endl;
>
>     // b. the first N Fibonacci numbers
>     int count;
>     cin >> count;
>     long long f0 = 0, f1 = 1;
>     for (int k = 0; k < count; k++) {
>         cout << f0 << ' ';
>         long long next = f0 + f1;
>         f0 = f1;
>         f1 = next;
>     }
>     cout << endl;
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `97 10`:
>
> ```text
> 97 is prime
> 0 1 1 2 3 5 8 13 21 34 
> ```
>
> Đã kiểm tra thêm: 1 không phải số nguyên tố (điều kiện khởi đầu `N >= 2` xử lý trường hợp này), 91 = 7 × 13 không phải số nguyên tố.

> [!example]- Bổ sung — Lời giải câu (c) (hãy tự làm trước!)
> Xét N, rồi N − 1 và N + 1, rồi N − 2 và N + 2, … và dừng ở số nguyên tố đầu tiên. Khi hòa khoảng cách, phiên bản này chọn số nhỏ hơn.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int N;
>     cin >> N;
>     // look at N, N-1, N+1, N-2, N+2, ... and stop at the first prime
>     for (int dist = 0; ; dist++) {
>         bool found = false;
>         int candidates[2] = {N - dist, N + dist};
>         for (int c : candidates) {
>             bool prime = (c >= 2);
>             for (int d = 2; d * d <= c; d++)
>                 if (c % d == 0) prime = false;
>             if (prime) {
>                 cout << "Closest prime: " << c << endl;
>                 found = true;
>                 break;                       // prefer the smaller one on a tie
>             }
>         }
>         if (found) break;
>     }
>     return 0;
> }
> ```
>
> Kết quả: 1 → 2, 10 → 11, 14 → 13, 24 → 23, 25 → 23 (24 và 26 không phải số nguyên tố; ở khoảng cách 2, 23 là số nguyên tố). (Mảng hai phần tử sẽ học ở Bài 5; `break` thoát khỏi vòng lặp trong cùng.)

> [!example]- Bổ sung — Lời giải câu (d) (hãy tự làm trước!)
> Giữ độ dài của dãy không giảm và dãy không tăng **kết thúc tại số trước đó**. Mỗi số mới hoặc kéo dài một dãy (+1) hoặc làm nó bắt đầu lại từ 1. Hai số bằng nhau kéo dài cả hai dãy.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int prev, x;
>     cin >> prev;
>     if (prev == 0) { cout << 0 << endl; return 0; }
>     int up = 1, down = 1, best = 1;   // lengths of the runs ending at prev
>     cin >> x;
>     while (x != 0) {
>         if (x >= prev) up = up + 1;   else up = 1;     // non-decreasing run
>         if (x <= prev) down = down + 1; else down = 1; // non-increasing run
>         if (up > best) best = up;
>         if (down > best) best = down;
>         prev = x;
>         cin >> x;
>     }
>     cout << "Longest run: " << best << endl;
>     return 0;
> }
> ```
>
> Với dữ liệu trên slide:
>
> ```text
> Longest run: 8
> ```

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Lần vết vòng lặp bằng tay**: kẻ một bảng, mỗi dòng ứng với một lần kiểm tra điều kiện (các biến, điều kiện, kết quả in). Đếm cả số lần **thân** chạy và số lần **điều kiện** được kiểm tra.
> - **`while` và `do … while`**: `while` kiểm tra trước (chạy 0 lần trở lên); `do … while` kiểm tra sau (chạy **ít nhất một lần**) và cần `;` sau `while (…)`.
> - **Chuyển** vòng `for` thành vòng `while` và ngược lại (S15): khởi tạo đặt trước, điều kiện đặt trong `while`, bước lặp đặt cuối thân.
> - **Vòng lặp vô hạn**: thiếu cập nhật, cập nhật sai chiều, có `;` ngay sau `while (…)`.
> - **Lệch một (off-by-one)**: `i < n` bắt đầu từ 0 chạy n lần; `i <= n` chạy n + 1 lần.
> - **Các vòng lặp chữ số kinh điển**: `% 10` lấy chữ số cuối, `/ 10` bỏ chữ số cuối (đảo số, tổng các chữ số, đếm chữ số).
> - **Khởi tạo min/max** bằng giá trị đầu tiên, không phải bằng 0.

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Thân `while` chạy ít nhất một lần."** Không: đó là `do … while` (S6, S11).
- **Dấu `;` sau `while (…)`** là thân rỗng trong vòng `while`, nhưng lại **bắt buộc** sau `do … while` (S11).
- **Quên cập nhật biến điều khiển** sẽ gây vòng lặp vô hạn (S9).
- **`for` không mạnh hơn `while`**: cả ba loại vòng lặp làm được cùng một việc (S4, S15).
- **Số không giữ được các số 0 ở đầu**: đảo 1200 được 21.

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Vì sao cần vòng lặp | nhập lại, cộng N số | S3 |
| `while` | `while (cond) { body }`: kiểm tra trước, chạy 0+ lần | S5–S7 |
| Điều khiển vòng lặp | khởi tạo, kiểm tra, cập nhật; nếu không sẽ lặp vô hạn | S9 |
| `do … while` | `do { body } while (cond);`: thân trước, chạy 1+ lần | S11–S13 |
| `for` | `for (init; cond; step) body` | S14 |
| `for` = `while` | khởi tạo trước, bước lặp ở cuối thân | S15 |
| Bài tập | tổng số lẻ, min/max, đảo chữ số, số nguyên tố, Fibonacci, số nguyên tố gần nhất, dãy dài nhất | S10, S16–S17 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **loop** (vòng lặp) | câu lệnh lặp lại một khối code |
| **iteration** (lần lặp) | một lần chạy thân vòng lặp |
| **loop control variable** (biến điều khiển vòng lặp) | biến có giá trị quyết định khi nào vòng lặp dừng |
| **infinite loop** (vòng lặp vô hạn) | vòng lặp có điều kiện không bao giờ sai |
| **pre-test loop** (vòng lặp kiểm tra trước) | kiểm tra điều kiện trước thân (`while`, `for`) |
| **post-test loop** (vòng lặp kiểm tra sau) | kiểm tra điều kiện sau thân (`do … while`) |
| **off-by-one error** (lỗi lệch một) | vòng lặp chạy thừa hoặc thiếu một lần |
| **sentinel value** (giá trị canh) | một dữ liệu nhập đặc biệt mang nghĩa "dừng", như số 0 ở bài (b) |

## Câu hỏi ôn tập

1. Trong vòng `while`, việc nào xảy ra trước: thân hay kiểm tra điều kiện? Điều đó dẫn tới hệ quả gì?
2. Kể ba điều mà một biến điều khiển vòng lặp cần.
3. Lần vết ví dụ ở slide 8 với n = 3. Có bao nhiêu dòng được in?
4. `while` và `do … while` khác nhau thế nào? Dấu `;` bắt buộc ở đâu?
5. Viết lại `for (int i = 0; i < 10; ++i) j += i;` thành vòng `while`.
6. Lần vết vòng lặp đảo chữ số với 305. Kết quả in ra là gì?
7. Vì sao giá trị nhỏ nhất/lớn nhất nên được khởi đầu bằng số đầu tiên được nhập?
8. Vì sao khi kiểm tra số nguyên tố chỉ cần thử các ước tới √N?

> [!question]- Đáp án ngắn
> 1. Kiểm tra điều kiện, nên thân có thể chạy 0 lần (S6).
> 2. Khởi tạo trước vòng lặp, kiểm tra trong điều kiện, cập nhật trong thân (S9).
> 3. Nó in 0, 1, 2, 3: bốn dòng (S8).
> 4. `while` kiểm tra trước và có thể chạy 0 lần; `do … while` chạy thân trước, ít nhất một lần, và cần `;` sau `while (…)` (S11–S12).
> 5. `int i = 0; while (i < 10) { j += i; ++i; }` (S15).
> 6. 305 → 5, 0 → 50, 3 → 503: in ra 503.
> 7. Khởi đầu bằng 0 sẽ cho kết quả sai khi mọi số đều dương (số nhỏ nhất) hoặc đều âm (số lớn nhất).
> 8. Nếu N = a × b với cả hai thừa số đều lớn hơn √N thì a × b > N; vậy một hợp số N luôn có một ước không lớn hơn √N.

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 3b (local source)` (*Week 3b: Repetition*, slide 1–17), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, chương 5.
- Walter Savitch, *Absolute C++*, 6th ed., chương 2.

Bài trước: [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic|Chủ đề 2]] · Bài sau: [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants|Chủ đề 3]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
