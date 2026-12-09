---
title: "Bài 3.2 — Vòng lặp (Repetition and Loops: while, do...while, for)"
note_id: cs160-lecture-3-2
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "3.2"
order: 32
sources:
  - "CS160_Week3b.pdf (slides 1–17)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "17d7888ac67a"
tags: [cs160, loops, control-flow, cpp, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week3b.pdf` (*Week 3b: Repetition*, 10/2025, slides 1–17). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 5) thêm phần giải thích, lời giải mẫu, lưu ý trường hợp biên và code chạy được không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements|Bài 3.1]]: biểu thức quan hệ và logic, độ ưu tiên toán tử, và câu lệnh `if`.

## Tổng quan

Trong kế hoạch giảng dạy của đề cương CS160 (§5), Chủ đề 3 gồm *Rẽ nhánh (độ ưu tiên toán tử, if) và lặp (while, do…while, for)*. Việc ghép `CS160_Week3b.pdf` vào phần vòng lặp của Chủ đề 3 được suy luận từ tiêu đề bộ slide (*Week 3b: Repetition*) (S1). Nếu [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements|Bài 3.1]] dùng biểu thức logic để quyết định **có** chạy một khối lệnh một lần hay không, thì bài này dùng biểu thức logic để quyết định **lặp lại bao nhiêu lần**:

- động lực dùng vòng lặp trong chương trình thực tế và ba cấu trúc lặp (`while`, `do...while`, `for`) (S2–S4);
- lặp kiểm tra điều kiện trước với `while`, kỷ luật điều khiển vòng lặp, vòng lặp vô hạn (infinite loop), và các bài tập số học / sentinel (S5–S10);
- lặp kiểm tra điều kiện sau với `do...while` và ví dụ xác nhận dữ liệu nhập (S11–S13);
- lặp dạng bộ đếm với `for`, lưu đồ và sự tương đương với `while`, cùng các bài tập thuật toán (số nguyên tố, Fibonacci, đoạn đơn điệu dài nhất) (S14–S17).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao cần vòng lặp để kiểm tra dữ liệu nhập lại và xử lý $N$ phần tử hoặc dãy kết thúc bằng giá trị canh (sentinel);
- theo dõi luồng chạy và viết đúng cú pháp, thứ tự thực thi của `while`, `do...while`, và `for`;
- tránh vòng lặp vô hạn bằng cách khởi tạo và cập nhật đúng biến điều khiển vòng lặp;
- chọn giữa vòng lặp kiểm tra trước (`while`, `for`) và vòng lặp kiểm tra sau (`do...while`);
- giải các bài toán lập trình nhiều bước với vòng lặp sentinel, xử lý chữ số, kiểm tra số nguyên tố, dãy Fibonacci, và đoạn đơn điệu liên tiếp dài nhất.

## 1. Vì sao cần vòng lặp và các loại vòng lặp

(S1–S4)

Các chương trình trong thực tế hiếm khi chỉ chạy mỗi câu lệnh đúng một lần (S3). Slide 3 nêu hai tình huống thúc đẩy:

1. **Cho phép nhập lại khi người dùng nhập sai:** sau khi người dùng nhập dữ liệu, nếu họ mắc lỗi, ta cho phép nhập lại.
2. **Xử lý một dãy $N$ phần tử:** nhập $N$ số nguyên và tính tổng của chúng.

Cả hai công việc đó đều cần **vòng lặp (loop)** (S3).

C++ cung cấp ba cách lặp lại một tập câu lệnh bằng vòng lặp (S4):

- vòng lặp `while`
- vòng lặp `do...while` (trên S4 ghi là `do while loop`)
- vòng lặp `for`

Như slide 4 nhấn mạnh, **mỗi cấu trúc trong ba loại này đều có thể thực hiện cùng một tập thao tác** — việc chọn loại nào nằm ở cách bạn tư duy và tổ chức bài toán (S4).

> [!note] Bổ sung (Supplementary) — mô hình tư duy kiểm tra trước và kiểm tra sau
> Dù `while`, `do...while`, và `for` đều có thể biểu diễn cùng một phép tính, mỗi loại thể hiện rõ một ý đồ khác nhau:
> - **`while`**: lặp *không hoặc nhiều lần* chừng nào điều kiện còn đúng (phù hợp với đầu vào kết thúc bằng sentinel hoặc số lần lặp chưa biết trước).
> - **`do...while`**: lặp *một hoặc nhiều lần*, kiểm tra ở cuối xem có cần lặp thêm không (phù hợp khi hành động phải chạy ít nhất một lần, như nhắc và đọc dữ liệu trước khi kiểm tra hợp lệ).
> - **`for`**: gom phần khởi tạo, điều kiện tiếp tục và bước cập nhật vào một phần đầu duy nhất (phù hợp cho vòng lặp đếm trên một miền xác định).

## 2. Vòng lặp `while`

### 2.1 Cú pháp, thứ tự thực thi và điều khiển vòng lặp

(S5–S9)

Vòng lặp `while` có hai dạng cú pháp tùy vào thân vòng lặp có một câu lệnh hay nhiều câu lệnh (S5, S7):

```cpp
// Single-statement body
while (logical expression)
    single statement;

// Compound-statement body
while (logical expression) {
    multiple statements;
}
```

Viết gọn hơn là `while (logical expression) <body>;`, trong đó `<body>` là một câu lệnh đơn kết thúc bằng `;` hoặc một khối lệnh ghép bọc trong `{ ... }` (S7).

```mermaid
flowchart TD
    entry(["Enter while"]) --> cond{"Logical Expr"}
    cond -- "true" --> body["statements"]
    body --> cond
    cond -- "false" --> exitNode(["Exit while"])
```

*Lưu đồ của vòng lặp `while` (S5).*

Các quy tắc thực thi chính (S6–S7):

- Chừng nào biểu thức logic còn có giá trị `true`, thân vòng lặp `while` sẽ được thực thi (S6–S7).
- **Biểu thức được kiểm tra trước tiên, trước khi thân `while` chạy** — slide 6 nhấn mạnh: *"THIS ORDER IS IMPORTANT TO REMEMBER!"* (S6).
- Khi điều kiện không còn đúng (`false`), thân vòng lặp sẽ bị bỏ qua (S6).
- Sau mỗi lần thân vòng lặp chạy xong, điều kiện được kiểm tra lại một lần nữa (S7).

**Ví dụ — nhập `n` và in các số từ `0` đến `n` (S8):**

```cpp
int n;
cin >> n;
int i = 0;
while (i <= n) {
    cout << i << endl;
    ++i;
}
```

Để dùng vòng lặp `while` an toàn, cần nhớ hai quy tắc (S9):

1. **Khởi tạo (initialize)** biến điều khiển vòng lặp trước khi vào vòng lặp `while` (ví dụ `int i = 0;` trước `while (i <= n)`).
2. **Cập nhật (update)** biến đó bên trong thân vòng lặp (ví dụ `++i;`) sao cho điều kiện có thể đổi từ `true` sang `false` tại thời điểm mong muốn.

Nếu thiếu bước cập nhật (hoặc cập nhật không bao giờ làm điều kiện thành `false`), vòng lặp sẽ chạy `"mãi mãi"` — đây gọi là **vòng lặp vô hạn (infinite loop)** (S9).

> [!note] Bổ sung (Supplementary) — theo dõi ví dụ Slide 8 và bẫy vòng lặp vô hạn
> - **Khi `n = 3`:** `i` bắt đầu bằng `0`; `0 <= 3` là `true` (in `0`, `i` thành `1`), ..., `3 <= 3` là `true` (in `3`, `i` thành `4`), `4 <= 3` là `false` (thoát vòng lặp). Tổng số lượt chạy: $4$.
> - **Khi `n = -1`:** `i = 0`, `0 <= -1` lập tức là `false`, nên thân vòng lặp chạy $0$ lần.
> - **Bẫy dấu chấm phẩy:** viết nhầm `while (i <= n);` sẽ biến thân vòng lặp thành một câu lệnh rỗng `;`. Vì `++i;` bị đẩy ra ngoài vòng lặp, `i` mãi bằng `0`, gây ra vòng lặp vô hạn mỗi khi `0 <= n`.

### 2.2 Bài tập về vòng lặp `while`

Slide 10 yêu cầu cài đặt các chương trình C++ cho ba bài toán (S10):

- **a.** Nhập số nguyên dương $N$, in ra **tổng** tất cả các số lẻ từ $0$ đến $N$.
- **b.** Cho phép người dùng nhập lần lượt từng số nguyên cho đến khi nhập `0` để kết thúc (`0` không được tính). In ra số **nhỏ nhất** và số **lớn nhất** trong các số đã nhập.
- **c.** Nhập một số nguyên dương, in ra **số đảo ngược chữ số** của số ban đầu. Ví dụ: đầu vào `75286` cho đầu ra `68257`.

> [!example]- Bổ sung (Supplementary) — lời giải C++ mẫu cho Slide 10 (a, b, c)
> Cả ba chương trình dưới đây đều đã được biên dịch và kiểm thử với `g++ -std=c++17 -Wall -Wextra`.
>
> **Bài 10a — Tổng các số lẻ từ $0$ đến $N$:**
> Bắt đầu `i` từ `1` và tăng thêm `2` mỗi bước khi `i <= n`. Lưu ý nếu $k = \lfloor (N + 1) / 2 \rfloor$ là số lượng số lẻ trong $[0, N]$, tổng của chúng bằng $k^2$ (với $N = 10$, $1 + 3 + 5 + 7 + 9 = 25 = 5^2$).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int n;
>     cin >> n;
>     long long sum = 0;
>     int i = 1;
>     while (i <= n) {
>         sum += i;
>         i += 2;
>     }
>     cout << sum << '\n';
>     return 0;
> }
> ```
>
> **Bài 10b — Số nhỏ nhất và lớn nhất trong dãy kết thúc bằng `0`:**
> Tuyệt đối **không** khởi tạo `smallest = 0` hay `biggest = 0`! Nếu mọi số nhập vào đều âm (ví dụ `-5 -2 -9 0`), việc khởi tạo `biggest = 0` sẽ báo sai rằng `0` là số lớn nhất. Thay vào đó, đọc giá trị đầu tiên trước vòng lặp để khởi tạo cả `smallest` và `biggest`, đồng thời xử lý trường hợp dãy rỗng khi số đầu tiên là `0`.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int x;
>     cin >> x;
>     if (x == 0) {
>         cout << "No numbers entered.\n";
>         return 0;
>     }
>     int smallest = x;
>     int biggest = x;
>     while (cin >> x && x != 0) {
>         if (x < smallest) smallest = x;
>         if (x > biggest) biggest = x;
>     }
>     cout << "Smallest: " << smallest << ", Biggest: " << biggest << '\n';
>     return 0;
> }
> ```
>
> **Bài 10c — Số đảo ngược chữ số:**
> Liên tục lấy chữ số cuối bằng `n % 10`, ghép vào `reversed` theo công thức `reversed = reversed * 10 + n % 10`, rồi bỏ chữ số cuối bằng `n /= 10`. Theo dõi với `75286`: `0 -> 6 -> 68 -> 682 -> 6825 -> 68257`. Lưu ý với số có các số 0 ở cuối (ví dụ `1200`), phép đảo số nguyên sẽ bỏ các số 0 đứng đầu và in ra `21`. Dùng `long long` giúp tránh tràn kiểu `int` 32-bit với các số 10 chữ số lớn.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     long long n;
>     cin >> n;
>     long long reversed = 0;
>     while (n > 0) {
>         reversed = reversed * 10 + n % 10;
>         n /= 10;
>     }
>     cout << reversed << '\n';
>     return 0;
> }
> ```

## 3. Vòng lặp `do...while`

### 3.1 Cú pháp và kiểm tra điều kiện ở cuối

(S11–S12)

Cú pháp vòng lặp `do...while` (S11–S12):

```cpp
// Single-statement body
do
    single statement;
while (logical expression); // notice ;

// Compound-statement body
do {
    multiple statements;
} while (logical expression);
```

```mermaid
flowchart TD
    entry(["Enter do...while"]) --> body["Statement"]
    body --> cond{"Logical expr"}
    cond -- "true" --> body
    cond -- "false" --> exitNode(["Exit do...while"])
```

*Lưu đồ của vòng lặp `do...while` (S11).*

Những điểm cần lưu ý (S11–S12):

- **Dấu chấm phẩy ở cuối:** `while (logical expression);` **bắt buộc** kết thúc bằng dấu chấm phẩy `;` (S11).
- Phần thân có thể là một câu lệnh đơn hoặc một khối câu lệnh bọc trong `{}` (S12), mỗi câu lệnh bên trong phân tách bởi dấu chấm phẩy (S12).
- **Hành vi kiểm tra sau (post-test):** thân vòng lặp **luôn chạy ít nhất một lần** trước khi biểu thức logic được kiểm tra — ngay cả khi biểu thức logic đã là `false` ngay từ lần đầu (S11–S12).

### 3.2 Ví dụ xác nhận dữ liệu nhập

(S13)

Slide 13 minh họa `do...while` cho bài toán nhắc người dùng nhập dữ liệu, in lại giá trị vừa nhận, và lặp lại cho đến khi người dùng xác nhận bằng `'y'` hoặc `'Y'` (S13):

```cpp
char response;
do {
    cout << "Please enter ... ";
    cin >> data;
    cout << "We received: " << data
         << "\nIs this correct? (y/n)";
    cin >> response;
} while ('y' != response && 'Y' != response);
```

Slide 13 kết lại bằng nguyên tắc sử dụng rõ ràng: **không dùng `do...while` trừ khi bạn chắc chắn thân vòng lặp phải được thực thi ít nhất một lần!** (S13).

> [!note] Bổ sung (Supplementary) — hoàn chỉnh đoạn code Slide 13 và điều kiện Yoda
> - Để biên dịch được đoạn code trên Slide 13 trong C++, cần khai báo `data` trước vòng lặp (ví dụ `int data = 0;` hoặc `string data;`) và dùng dấu nháy ASCII chuẩn `"` và `'` thay cho dấu nháy cong trình chiếu.
> - Cách viết `'y' != response` đặt hằng ở vế trái. Trong C++, nếu lỡ gõ nhầm `=` thay vì `==` (hoặc thiếu `!`), `'y' = response` sẽ báo lỗi biên dịch ngay thay vì âm thầm gán vào `response`.
> - Vì sao phải dùng `&&` (chứ không phải `||`) trong `'y' != response && 'Y' != response`: theo luật De Morgan, $\neg(\text{response} = \text{'y'} \lor \text{response} = \text{'Y'})$ tương đương $(\text{response} \ne \text{'y'}) \land (\text{response} \ne \text{'Y'})$. Nếu dùng `||`, biểu thức đúng với *mọi* ký tự, gây vòng lặp vô hạn!

## 4. Vòng lặp `for`

### 4.1 Cú pháp, lưu đồ và sự tương đương với `while`

(S14–S15)

Cú pháp vòng lặp `for` (S14):

```cpp
for ([<init>]; [<Logical expression>]; [<loop steps>])
    <statement>;
```

Như slide 14 lưu ý, bất kỳ thành phần nào trong `<init>`, `<Logical expression>`, hoặc `<loop steps>` đều có thể bỏ trống (nhưng vẫn phải giữ đủ hai dấu chấm phẩy `;`) (S14).

```mermaid
flowchart TD
    entry(["Enter for"]) --> init["Init"]
    init --> cond{"Logical expr"}
    cond -- "true" --> body["Statement"]
    body --> step["Loop step"]
    step --> cond
    cond -- "false" --> exitNode(["Exit for"])
```

*Lưu đồ của vòng lặp `for` (S14).*

Slide 15 chỉ ra sự tương đương trực tiếp giữa vòng lặp `for` và vòng lặp `while` (S15):

```cpp
// Using a for loop
for (int i = 0; i < 10; ++i)
    j += i;

// Equivalent while-loop structure
int i = 0;
while (i < 10) {
    j += i;
    ++i;
}
```

Trong cả hai phiên bản (giả sử `j` đã được khởi tạo bằng `0`), `i` nhận lần lượt các giá trị `0, 1, ..., 9`, cộng dồn thành $j = 0 + 1 + \dots + 9 = 45$ (S15).

> [!note] Bổ sung (Supplementary) — những khác biệt tinh tế trong C++ giữa `for` và `while`
> Dù hai đoạn code ở Slide 15 tính ra cùng kết quả, có ba điểm C++ khác biệt đáng chú ý:
> 1. **Phạm vi biến (scope):** trong `for (int i = 0; i < 10; ++i)`, biến `i` chỉ tồn tại bên trong vòng lặp `for` và không thể truy cập sau khi vòng lặp kết thúc. Trong cách viết lại bằng `while`, `int i = 0;` nằm ở khối bao ngoài nên vẫn còn hiệu lực sau vòng lặp.
> 2. **Bỏ trống các phần ở đầu `for`:** bỏ trống `<Logical expression>` (ví dụ `for (;;)`) tạo thành vòng lặp vô điều kiện tương đương `while (true)`, vì điều kiện trống được coi là `true`.
> 3. **Tương tác với `continue`:** trong `for`, lệnh `continue` vẫn chạy `<loop steps>` (`++i`) trước khi kiểm tra lại `<Logical expression>`. Trong `while`, dùng `continue` nhảy qua `++i` sẽ gây vòng lặp vô hạn (được minh họa ở Mục 5).

### 4.2 Bài tập về vòng lặp `for` và kết hợp vòng lặp

Slide 16 và 17 đưa ra bốn bài tập (S16–S17):

- **a.** Cho số nguyên dương $N$, kiểm tra xem $N$ có phải là **số nguyên tố (prime number)** hay không (S16).
- **b.** Cho số $N$, in ra $N$ **số Fibonacci** đầu tiên (S16). Ví dụ dãy: `0 1 1 2 3 5 8 13...`, định nghĩa bởi:

$$
f_0 = 0, \quad f_1 = 1, \quad f_n = f_{n-1} + f_{n-2} \quad (n > 1)
$$

- **c.** Cho số nguyên dương $N$, in ra **số nguyên tố gần $N$ nhất** (S16).
- **d.** Cho phép người dùng nhập lần lượt từng số nguyên cho đến khi nhập `0` để kết thúc (`0` không được tính). In ra độ dài của **dãy con liên tiếp không giảm hoặc không tăng dài nhất** (S17).

Slide 17 minh họa bài **d** với dãy đầu vào `15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0` và tô màu bốn đoạn đơn điệu cực đại (S17):

1. `15 37 46 46 46` — không giảm, độ dài **5**
2. `46 46 46 25 14 8 -16 -16` — không tăng, độ dài **8**
3. `-16 -16 32 98` — không giảm, độ dài **4**
4. `98 84 11` — không tăng, độ dài **3**

Hãy chú ý từ cách tô màu trên slide: **các phần tử bằng nhau đứng kề nhau (`46 46 46` và `-16 -16`) cũng như điểm đổi chiều (`98`) có thể thuộc đồng thời cả hai đoạn kế tiếp nhau**, cho kết quả độ dài lớn nhất là **8** (S17).

> [!example]- Bổ sung (Supplementary) — lời giải C++ mẫu cho Slide 16–17 (a, b, c, d)
> Cả bốn chương trình dưới đây đều đã được biên dịch và kiểm thử với `g++ -std=c++17 -Wall -Wextra`.
>
> **Bài 16a — Kiểm tra số nguyên tố:**
> Nhớ rằng $1$ **không** phải số nguyên tố và $2$ **là** số nguyên tố. Kiểm tra các ước `d` thỏa `d * d <= n` (dùng `long long` để `d * d` không bị tràn `int` 32-bit quanh $46341^2$) cho độ phức tạp $O(\sqrt{N})$.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     long long n;
>     cin >> n;
>     bool isPrime = (n >= 2);
>     for (long long d = 2; d * d <= n; ++d) {
>         if (n % d == 0) {
>             isPrime = false;
>             break;
>         }
>     }
>     cout << (isPrime ? "Prime" : "Not prime") << '\n';
>     return 0;
> }
> ```
>
> **Bài 16b — $N$ số Fibonacci đầu tiên:**
> Giữ hai biến là số hạng hiện tại `a` ($f_i$) và số hạng kế tiếp `b` ($f_{i+1}$). Ở mỗi trong $N$ lượt lặp, in `a`, tính `next = a + b`, rồi dịch `(a, b) <- (b, next)`. Cách này xử lý gọn cả $N = 0$, $N = 1$ (`0`), và $N = 2$ (`0 1`) mà không cần rẽ nhánh chỉ số đặc biệt.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int n;
>     cin >> n;
>     long long a = 0, b = 1;
>     for (int i = 0; i < n; ++i) {
>         if (i > 0) cout << ' ';
>         cout << a;
>         long long next = a + b;
>         a = b;
>         b = next;
>     }
>     cout << '\n';
>     return 0;
> }
> ```
>
> **Bài 16c — Số nguyên tố gần $N$ nhất:**
> Nếu $N \le 2$, số nguyên tố gần nhất là `2`. Ngược lại, dò ra hai phía theo khoảng cách `d = 0, 1, 2, ...`, kiểm tra `n - d` (nếu `>= 2`) và `n + d` bằng các vòng lặp `for` lồng nhau. Lưu ý khi hòa khoảng cách (ví dụ $N = 4$ cách `3` và `5` cùng một đơn vị): kiểm tra `n - d` trước sẽ trả về số nguyên tố nhỏ hơn (`3`).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     long long n;
>     cin >> n;
>     if (n <= 2) {
>         cout << 2 << '\n';
>         return 0;
>     }
>     for (long long d = 0; ; ++d) {
>         if (n - d >= 2) {
>             long long cand = n - d;
>             bool ok = true;
>             for (long long k = 2; k * k <= cand; ++k) {
>                 if (cand % k == 0) {
>                     ok = false;
>                     break;
>                 }
>             }
>             if (ok) {
>                 cout << cand << '\n';
>                 break;
>             }
>         }
>         if (d > 0) {
>             long long cand = n + d;
>             bool ok = true;
>             for (long long k = 2; k * k <= cand; ++k) {
>                 if (cand % k == 0) {
>                     ok = false;
>                     break;
>                 }
>             }
>             if (ok) {
>                 cout << cand << '\n';
>                 break;
>             }
>         }
>     }
>     return 0;
> }
> ```
>
> **Bài 17d — Đoạn không giảm hoặc không tăng liên tiếp dài nhất:**
> Duy trì hai độ dài đang kết thúc tại phần tử hiện tại `curr`: `nonDec` (tăng thêm 1 nếu `curr >= prev`, ngược lại đặt lại về `1`) và `nonInc` (tăng thêm 1 nếu `curr <= prev`, ngược lại đặt lại về `1`). Vì hai phần tử bằng nhau thỏa mãn *cả* `>=` lẫn `<=`, một đoạn phẳng như `46 46 46` tăng `nonInc` từ `1` lên `3` trong khi vẫn kéo dài `nonDec` lên `5`; nhờ đó khi gặp `25`, `nonInc` lập tức thành `4` (`46 46 46 25`) — khớp hoàn toàn với các đoạn tô màu trên Slide 17 mà không cần lưu cả dãy vào mảng.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int prev;
>     if (!(cin >> prev) || prev == 0) {
>         cout << 0 << '\n';
>         return 0;
>     }
>     int nonDec = 1, nonInc = 1, best = 1;
>     int curr;
>     while (cin >> curr && curr != 0) {
>         if (curr >= prev) ++nonDec;
>         else nonDec = 1;
>
>         if (curr <= prev) ++nonInc;
>         else nonInc = 1;
>
>         if (nonDec > best) best = nonDec;
>         if (nonInc > best) best = nonInc;
>         prev = curr;
>     }
>     cout << best << '\n';
>     return 0;
> }
> ```
>
> Với dữ liệu mẫu ở Slide 17 là `15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0`, chương trình in ra `8`.

## 5. Bổ sung — `break`, `continue` và theo dõi thực thi bằng Python

Hai câu lệnh nhảy trong vòng lặp thường dùng cùng `while`, `do...while`, và `for` trong C++ (không xuất hiện trên slide, được trình bày trong Savitch Ch. 2 và Prata Ch. 5) là `break` và `continue`:

- **`break`**: thoát ngay lập tức khỏi vòng lặp (hoặc `switch`) **trong cùng nhất**, bỏ qua phần còn lại của lượt lặp hiện tại và không kiểm tra lại điều kiện lặp.
- **`continue`**: bỏ qua phần còn lại của lượt lặp hiện tại để sang lượt tiếp theo:
  - trong `while` và `do...while`, luồng chạy nhảy thẳng tới bước đánh giá điều kiện lặp;
  - trong `for`, luồng chạy nhảy tới `<loop steps>` **trước**, rồi mới đánh giá `<Logical expression>`.

```cpp
// Verified with g++ -std=c++17: prints 1 3 5 7
int i = 0;
while (i < 10) {
    ++i;                  // must happen BEFORE continue to avoid an infinite loop
    if (i % 2 == 0) continue;
    if (i > 7) break;
    cout << i << " ";
}
```

Đoạn script Python dưới đây chỉ dùng thư viện chuẩn để mô phỏng và theo dõi ví dụ `while` trên bài giảng (S8), mẫu tương đương `do...while` (`while True:` kèm kiểm tra thoát ở đáy, vì Python không có `do...while` gốc) (S11–S13), phép cộng vòng lặp `for` (S15), hành vi của `break`/`continue`, và bài toán đoạn đơn điệu dài nhất ở Slide 17d (S17).

```python
def trace_while(n):
    out = []
    i = 0
    while i <= n:
        out.append(i)
        i += 1
    return out


def trace_do_while_equiv(responses):
    # Python has no do...while; simulate with while True + bottom exit check
    it = iter(responses)
    attempts = []
    while True:
        resp = next(it)
        attempts.append(resp)
        if not (resp != "y" and resp != "Y"):
            break
    return attempts


def trace_do_while_false_first():
    # Even when initial condition (x < 5) is false, body executes once
    x = 10
    runs = 0
    while True:
        runs += 1
        if not (x < 5):
            break
    return runs


def trace_for_sum(limit):
    # Equivalent to: for (int i = 0; i < limit; ++i) j += i;
    j = 0
    for i in range(limit):
        j += i
    return j


def trace_break_continue_for():
    kept = []
    for i in range(1, 10):
        if i % 2 == 0:
            continue  # for-loop step still advances i
        if i > 7:
            break
        kept.append(i)
    return kept


def trace_break_continue_while():
    kept = []
    i = 0
    while i < 10:
        i += 1  # update before continue to avoid an infinite loop
        if i % 2 == 0:
            continue
        if i > 7:
            break
        kept.append(i)
    return kept


def longest_monotone_run(seq):
    values = []
    for x in seq:
        if x == 0:
            break
        values.append(x)
    if not values:
        return 0
    non_dec = non_inc = best = 1
    for idx in range(1, len(values)):
        prev, curr = values[idx - 1], values[idx]
        non_dec = non_dec + 1 if curr >= prev else 1
        non_inc = non_inc + 1 if curr <= prev else 1
        best = max(best, non_dec, non_inc)
    return best


print("while(n=3):", trace_while(3))
print("while(n=-1):", trace_while(-1))
print("do-while false-first runs:", trace_do_while_false_first())
print("do-while confirmation:", trace_do_while_equiv(["n", "x", "Y"]))
print("for sum 0..9:", trace_for_sum(10))
print("for break/continue:", trace_break_continue_for())
print("while break/continue:", trace_break_continue_while())
sample = [15, 37, 46, 46, 46, 25, 14, 8, -16, -16, 32, 98, 84, 11, 0]
print("slide 17d longest run:", longest_monotone_run(sample))
# while(n=3): [0, 1, 2, 3]
# while(n=-1): []
# do-while false-first runs: 1
# do-while confirmation: ['n', 'x', 'Y']
# for sum 0..9: 45
# for break/continue: [1, 3, 5, 7]
# while break/continue: [1, 3, 5, 7]
# slide 17d longest run: 8
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Kiểm tra trước và kiểm tra sau.** `while` và `for` kiểm tra điều kiện *trước* khi vào thân vòng lặp (nên có thể chạy $0$ lần); `do...while` chạy thân vòng lặp *ít nhất một lần* rồi mới kiểm tra điều kiện (S6, S11–S12).
- **Thiếu `;` ở `do...while` và thừa `;` ở `while`/`for`.** `do { ... } while (cond);` *bắt buộc* có dấu `;` ở cuối (S11). Ngược lại, đặt thừa dấu `;` ngay sau `while (cond);` hoặc `for (...);` biến thân vòng lặp thành câu lệnh rỗng, thường gây vòng lặp vô hạn hoặc khiến khối lệnh phía sau chỉ chạy một lần.
- **Quên khởi tạo hoặc quên cập nhật biến điều khiển.** Quên khởi tạo khiến biến cục bộ mang giá trị rác (undefined behavior trong C++); quên cập nhật gây vòng lặp vô hạn (S9).
- **Dùng nhầm `||` thay vì `&&` trong điều kiện dừng phủ định.** Trong `while ('y' != response && 'Y' != response)` (S13), nếu viết `||` thì điều kiện luôn `true` vì một biến `char` không thể đồng thời vừa bằng `'y'` vừa bằng `'Y'`.
- **Giá trị sentinel và cách khởi tạo `min`/`max`.** Khởi tạo `smallest = 0` hay `biggest = 0` sẽ sai nếu mọi số nhập vào trước sentinel `0` đều âm (hoặc đều dương). Luôn lấy số hợp lệ đầu tiên làm giá trị khởi đầu cho cả `smallest` và `biggest`.
- **Các phần tử bằng nhau trong đoạn đơn điệu (S17d).** Cả đoạn không giảm (`>=`) và không tăng (`<=`) đều chấp nhận hai phần tử kề nhau bằng nhau (`46 46 46`), nên một đoạn bằng nhau có thể vừa kết thúc một đoạn cũ vừa mở đầu cho đoạn ngược chiều tiếp theo.

## Tóm tắt

- Vòng lặp giúp lặp lại mã cho các bài toán như kiểm tra dữ liệu nhập lại và xử lý $N$ số hoặc dãy kết thúc bằng sentinel; C++ có `while`, `do...while`, và `for` với năng lực biểu diễn tương đương nhau (S3–S4).
- `while (expr) <body>;` kiểm tra `expr` trước; luôn khởi tạo biến điều khiển trước vòng lặp và cập nhật nó trong thân để tránh vòng lặp vô hạn (S5–S9).
- `do <body> while (expr);` bắt buộc có dấu `;` ở cuối và luôn chạy `<body>` ít nhất một lần; chỉ dùng khi chắc chắn thân cần chạy tối thiểu một lần (S11–S13).
- `for ([init]; [expr]; [step]) <stmt>;` khởi tạo một lần, kiểm tra `expr` trước mỗi lượt, và chạy `step` sau mỗi lượt thân; mọi thành phần trong phần đầu đều có thể bỏ trống (S14–S15).
- Các bài tập trên lớp rèn luyện tính tổng số lẻ, tìm min/max với sentinel, đảo chữ số, kiểm tra số nguyên tố, sinh Fibonacci, tìm số nguyên tố gần nhất, và tìm đoạn đơn điệu liên tiếp dài nhất (S10, S16–S17).

## Câu hỏi ôn tập

1. Điểm khác biệt cốt lõi về thứ tự thực thi giữa `while` và `do...while` khi điều kiện ban đầu là `false` là gì?
2. Lập trình viên phải đảm bảo hai việc nào để vòng lặp `while` không trở thành vòng lặp vô hạn?
3. Vì sao dấu chấm phẩy cuối trong `do ... while (expr);` là bắt buộc, và điều gì xảy ra nếu lỡ đặt dấu chấm phẩy ngay sau `while (expr);`?
4. Trong `while ('y' != response && 'Y' != response)` ở Slide 13, chuyện gì xảy ra nếu thay `&&` bằng `||`?
5. Chuyển `for (int i = 0; i < 10; ++i) j += i;` sang vòng lặp `while` tương đương, và nêu một khác biệt tinh tế về phạm vi biến trong C++.
6. Điều gì xảy ra nếu bỏ trống cả ba biểu thức trong phần đầu của `for` (`for (;;)`)?
7. Trong Bài 10b (tìm min/max kết thúc bằng `0`), vì sao `int smallest = 0, biggest = 0;` là sai?
8. Trong Bài 16a, vì sao phải loại `1` khỏi tập số nguyên tố và vì sao chỉ cần kiểm tra đến `d * d <= n`?
9. Trong Bài 17d (`15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0`), vì sao đáp án là `8` chứ không phải `7` hay `5`?
10. `continue` hoạt động khác nhau như thế nào trong vòng lặp `for` so với vòng lặp `while`?

> [!question]- Đáp án ngắn
> 1. `while` kiểm tra điều kiện trước nên thân chạy $0$ lần; `do...while` chạy thân một lần rồi mới kiểm tra điều kiện.
> 2. Khởi tạo biến điều khiển trước khi vào vòng lặp, và cập nhật nó trong thân vòng lặp để điều kiện có thể chuyển sang `false`.
> 3. Dấu `;` kết thúc câu lệnh `do...while` về mặt cú pháp. Đặt `;` ngay sau phần đầu `while (expr);` độc lập biến thân vòng lặp thành câu lệnh rỗng, thường gây vòng lặp vô hạn.
> 4. Điều kiện trở thành `true` với mọi ký tự (vì `response` không thể đồng thời bằng `'y'` và `'Y'`), tạo thành vòng lặp vô hạn.
> 5. Khởi tạo `int i = 0;` trước `while (i < 10)`, đặt `j += i;` và `++i;` trong thân. Ở dạng `for`, `i` chỉ có phạm vi trong vòng lặp; ở dạng `while`, `i` vẫn còn phạm vi ở khối lệnh bao ngoài.
> 6. Điều kiện bị bỏ trống mặc định là `true`, nên `for (;;)` là vòng lặp vô điều kiện (vô hạn) trừ khi thoát bằng `break` hoặc `return`.
> 7. Nếu mọi số nhập vào đều âm (ví dụ `-5 -2 -9 0`), `biggest` vẫn giữ giá trị `0` dù `0` không nằm trong dãy; tương tự nếu mọi số đều dương thì `smallest` sai thành `0`.
> 8. Theo định nghĩa, số nguyên tố phải là số nguyên $\ge 2$. Nếu $N$ là hợp số thì $N = a \cdot b$ với $2 \le a \le b$, nên ước nhỏ hơn luôn thỏa $a^2 \le N$.
> 9. Vì các số bằng nhau (`46 46 46` và `-16 -16`) thỏa mãn quan hệ $\le$, đoạn không tăng `46 46 46 25 14 8 -16 -16` bắt đầu từ số `46` đầu tiên và gồm cả hai số `-16`, cho độ dài $8$.
> 10. Trong `for`, `continue` nhảy tới `<loop steps>` trước khi kiểm tra lại điều kiện; trong `while`, `continue` nhảy thẳng tới bước kiểm tra điều kiện, bỏ qua mọi lệnh cập nhật đặt sau `continue` trong thân.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week3b.pdf` (*Week 3b: Repetition*, 10/2025, slides 1–17, tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — Chương 5, "Loops and Relational Expressions" (giáo trình nêu trong đề cương §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chương 2, "Flow of Control" (trình bày `while`, `do-while`, `for`, `break`, và `continue`; nhận xét dựa trên danh mục giáo trình đề cương §7).

Bài trước: [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements|Bài 3.1]] · Môn học: [[vi/Courses/CS160/index|CS160]]
