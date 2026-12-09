---
title: "Bài 4 — Hàm và Chuỗi ký tự (Functions and Strings)"
note_id: cs160-lecture-4
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "4"
order: 40
sources:
  - "CS160_Week4.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "64ee9c5d6309"
tags: [cs160, functions, strings, c-strings, pass-by-reference, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week4.pdf` (43 slide). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối và mục có tiêu đề **Bổ sung (Supplementary)** chứa phần giải thích, vết ngăn xếp lời gọi (call-stack trace), sơ đồ bộ nhớ, lời giải mẫu và code đã kiểm chứng nhằm hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops|Bài 3.2]]: các cấu trúc lặp (`while`, `do...while`, `for`) và điều khiển vòng lặp.

## Tổng quan

Trong đề cương môn học CS160 (§5), **Hàm (Functions)** (Chủ đề 4: các mô-đun độc lập, hàm có và không có đối số) và **Chuỗi ký tự (Character strings)** (Chủ đề 5: làm việc với chuỗi ký tự) là cầu nối từ cấu trúc điều khiển cơ bản sang các cấu trúc dữ liệu phức hợp. Việc ánh xạ `CS160_Week4.pdf` với Chủ đề 4–5 được suy ra từ tiêu đề bộ slide (*Week 4: Functions & String*). Sau khi học cách lặp lại phép tính bằng vòng lặp, bài giảng này trả lời hai câu hỏi trọng tâm: làm thế nào để đóng gói các tác vụ tái sử dụng thành **hàm** giao tiếp an toàn với nơi gọi, và C++ biểu diễn, nhập, xuất cũng như xử lý **chuỗi ký tự** trong bộ nhớ như thế nào? **(S1–S2)**

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích lý do cần phân rã chương trình phức tạp thành các hàm và viết được nguyên mẫu hàm (function prototype) cũng như định nghĩa hàm trong C++;
- phân biệt **tham số hình thức** (formal arguments / parameters) và **đối số thực tế** (actual arguments), đồng thời theo dõi cách **truyền tham trị** (call by value) tạo bản sao cục bộ trong khi **truyền tham chiếu** (`&`, call by reference) tham chiếu trực tiếp đến biến ở hàm gọi;
- dự đoán kết quả in ra của các lời gọi hàm kết hợp tham trị và tham chiếu bằng cách lần vết khung ngăn xếp (stack frame);
- mô tả cách **C-string** được lưu trữ dưới dạng mảng `char` liên tiếp kết thúc bởi `'\0'`, và giải thích vì sao lỗi tràn bộ đệm (buffer overflow) xảy ra khi `cin >> str` vượt quá `size - 1` ký tự;
- đọc chuỗi an toàn bằng `cin.get()`, xử lý ký tự phân cách còn sót trong bộ đệm nhập, và sử dụng các hàm trong `<cstring>` (`<string.h>`) và `<cctype>` (`<ctype.h>`) để kiểm tra, so sánh và sao chép chuỗi.

## 1. Giới thiệu về Hàm (Functions)

### 1.1 Tại sao cần phân rã chương trình thành các hàm?

Trong các dự án lớn, cùng một khối câu lệnh thường phải được thực thi lặp đi lặp lại ở nhiều nơi khác nhau **(S3)**. Xét bài toán tính:

$$
S = a! + b! + c!
$$

với ba số nguyên cho trước $a$, $b$, $c$ **(S3)**. Nếu không dùng hàm, chương trình phải lặp lại cùng một vòng lặp tính giai thừa ba lần riêng biệt — một lần cho `a`, một lần cho `b` và một lần cho `c` — trước khi cộng `S = S1 + S2 + S3` **(S4)**. Việc lặp lại mã nguồn như vậy gây ra hai vấn đề **(S3)**:

1. Tốn nhiều thời gian và công sức hơn để viết và duy trì các đoạn logic tương tự.
2. Khi cần cập nhật hay sửa lỗi, ta phải chỉnh sửa ở nhiều nơi.

Thay vào đó, ta định nghĩa một hàm dùng chung `F(x)` để tính $x!$ và gọi hàm khi cần (`S1 = F(a)`, `S2 = F(b)`, `S3 = F(c)`), giúp loại bỏ hoàn toàn việc lặp lại mã nguồn **(S4)**.

> [!note] Bổ sung (Supplementary) — lợi ích phụ của `F(x)` trong lưu đồ trên slide
> Quan sát kỹ lưu đồ bên trái ở **(S4)**: mỗi vòng lặp viết thẳng làm thay đổi trực tiếp `a`, `b`, `c` (`--a`, `--b`, `--c`), làm mất giá trị ban đầu của chúng sau khi tính xong `S = S1 + S2 + S3`. Ở bên phải, `F(x)` chỉ thao tác trên tham số cục bộ `x` (`--x`), giữ nguyên giá trị của `a`, `b`, `c` trong hàm gọi. Ngoài ra, khi viết code thực tế, cần nhớ khởi tạo các biến tích lũy (`S1`, `S2`, `S3`, `T`) bằng `1` chứ không phải `0`.

### 1.2 Hàm trong C++ là gì?

**Hàm (function)** trong C++ là một nhóm câu lệnh có tên dùng để thực hiện một tác vụ xác định **(S5–S7)**:

- Hàm có thể được gọi (invoked) từ `main()` hoặc từ các hàm khác ở bất kỳ đâu trong chương trình, nhờ đó `main()` không phải chứa toàn bộ mã nguồn **(S5, S7)**.
- Khi thiết kế thuật toán, ta nên chia chương trình thành các tác vụ lớn, trong đó mỗi tác vụ lớn là một hàm được `main()` gọi **(S6)**.
- **Đối số (arguments)** (đặt trong cặp ngoặc đơn sau tên hàm) truyền dữ liệu đầu vào từ hàm gọi vào hàm được gọi; khi không dùng đối số, theo sau tên hàm là cặp ngoặc rỗng `()` **(S7)**.
- **Kiểu trả về (`return_type`)** xác định kiểu dữ liệu mà hàm trả ra. Nếu hàm không trả về giá trị nào, kiểu trả về là `void` **(S7)**.

## 2. Định nghĩa, khai báo và gọi hàm

### 2.1 Nguyên mẫu hàm (prototype) và phần cài đặt

Cú pháp của một hàm rất giống với `main()`, và được chia thành hai phần **(S8)**:

```cpp
// Function prototype / declaration
return_type func_name(<args>);

int main() {
    // Do something...
    return 0;
}

// Function implementation (definition)
return_type func_name(<args>) {
    <variable definitions>
    <executable statements>
    [return value;]
}
```

Về mặt ý niệm, hàm hoạt động như một khối mô-đun: **đầu vào đi qua đối số**, thân hàm thực thi, và **đầu ra trả về qua `return`** **(S8)**.

Một hàm luôn phải được **khai báo trước khi sử dụng** **(S9)**. Việc đặt một dòng **nguyên mẫu hàm (function prototype / declaration)** — gồm kiểu trả về, tên hàm và các kiểu đối số — ở đầu chương trình cho phép `main()` và mọi hàm khác gọi được nó, trong khi phần **cài đặt hàm (implementation)** có thể đặt ở bất kỳ đâu trong chương trình (thường là sau `main()`) **(S8–S9)**.

### 2.2 Gọi hàm và tạm dừng hàm gọi

Chỉ định nghĩa hàm thì hàm sẽ không tự chạy: hàm chỉ thực thi khi được **gọi (called / invoked)** từ `main()` hoặc một hàm khác **(S10)**. Ví dụ, gọi hàm `pow` trong thư viện toán học **(S10)**:

```cpp
some_variable = pow(x, 3);
```

Khi `pow(x, 3)` được gọi, quá trình thực thi của `main()` (**hàm gọi / calling routine**) sẽ **tạm dừng**, luồng điều khiển chuyển sang `pow` cùng hai **đối số thực tế (actual arguments)** là `x` và `3`, và sau khi `pow` hoàn tất, giá trị dấu phẩy động kết quả được trả về nơi gọi để `main()` chạy tiếp **(S11)**.

Bài giảng minh họa cấu trúc này bằng chương trình $S = a! + b! + c!$ **(S12)**:

```cpp
// Function declaration / prototype
long long factorial(int x);

int main() {
    // Prepare & doSth
    // Function calls
    S1 = factorial(a);
    S2 = factorial(b);
    S3 = factorial(c);

    S = S1 + S2 + S3;
    // Print out & finish
    return 0;
}

// Function implementation
long long factorial(int x) {
    long long s = 1;
    while (x > 0) {
        s = s * x; // Note: slides S12 & S14 have typo `s = s*n;`
        --x;
    }
    return s;
}
```

> [!note] Bổ sung (Supplementary) — sửa lỗi chính tả trên slide và minh họa ngăn xếp lời gọi
> Trên **(S12)** và **(S14)**, slide viết `s = s*n;` bên trong `while (x>0)`, đây là lỗi đánh máy thay cho `s = s*x;` vì tham số của hàm tên là `x` (và trong `main()`, các biến `a, b, c, S1, S2, S3, S` cũng cần được khai báo trước). Dưới đây là luồng điều khiển trên **ngăn xếp lời gọi (call stack)** khi `main()` gọi `factorial(a)` với `a = 3`:
>
> ```mermaid
> sequenceDiagram
>     participant M as main() stack frame (a=3, b=4, c=5)
>     participant F as factorial(int x) stack frame
>     Note over M: main() suspends at S1 = factorial(a)
>     M->>F: Push frame, copy value 3 into x (x=3, s=1)
>     Note over F: Loop: s=1*3=3, x=2; s=3*2=6, x=1; s=6*1=6, x=0
>     F-->>M: Return 6, pop frame
>     Note over M: S1 becomes 6; main() resumes (a is still 3)
> ```
>
> **Kết quả C++ đã kiểm chứng** (`g++ -std=c++17` với `a=3, b=4, c=5`): `factorial(3) + factorial(4) + factorial(5)` in ra `150` ($6 + 24 + 120 = 150$).

## 3. Tham số: Truyền tham trị và truyền tham chiếu

### 3.1 Tham số hình thức và đối số thực tế

Để tính $x!$, `main()` gửi giá trị của `x` vào `factorial` qua đối số và nhận $x!$ qua `return` **(S13)**. Danh sách tham số phải xuất hiện ở phần đầu hàm của **cả** khai báo nguyên mẫu lẫn phần cài đặt **(S14)**.

- **Tham số hình thức (formal arguments / parameters)**: các biến được khai báo ở tiêu đề hàm (như `int x` trong `long long factorial(int x)`). Chúng hoạt động như biến cục bộ bên trong hàm, ngoại trừ việc giá trị khởi tạo ban đầu được nhận từ lời gọi hàm **(S14–S15)**.
- **Đối số thực tế (actual arguments)**: các giá trị hoặc biểu thức được truyền tại vị trí gọi hàm (như `a` trong `factorial(a)`, hay `x` và `3` trong `pow(x, 3)`) **(S11, S15)**.

Khi một lời gọi **truyền tham trị (call by value)** được thực thi **(S16–S18)**:

1. Trình biên dịch kiểm tra **số lượng và kiểu dữ liệu** của đối số thực tế có khớp với tham số hình thức hay không, đồng thời kiểm tra kiểu trả về có được sử dụng đúng trong biểu thức hoặc phép gán ở nơi gọi hay không **(S17)**.
2. Giá trị của các đối số thực tế được **sao chép vào vùng lưu trữ cục bộ** của hàm được gọi **(S16)**.
3. Thay đổi giá trị tham số hình thức chỉ làm thay đổi **bản sao cục bộ**; đối số thực tế ở hàm gọi không bao giờ bị biến đổi **(S16, S18)**.
4. Vì giá trị gốc không bị sửa đổi, ta có thể truyền **hằng số, literal và biểu thức** (như `pow(x, 3)` hay `factorial(a + 1)`) mà không gặp xung đột. **Truyền tham trị là cơ chế mặc định trong C++** **(S18)**.

### 3.2 Truyền tham trị (call by value) và truyền tham chiếu (call by reference)

C++ hỗ trợ hai cơ chế truyền tham số **(S19–S21)**:

| Đặc điểm | Truyền tham trị (mặc định) | Truyền tham chiếu (`&`) |
| --- | --- | --- |
| Cú pháp ở tiêu đề hàm | `type param` **(S14, S18)** | `type& param` (viết `&<argument>` trên **(S21)**) |
| Thứ được truyền vào | Bản sao giá trị vào vùng nhớ cục bộ **(S16, S19)** | Quyền truy cập trực tiếp (bí danh / alias) tới biến ở hàm gọi **(S19, S21)** |
| Có thể làm thay đổi biến ở hàm gọi không? | Không — thay đổi chỉ có hiệu lực cục bộ **(S16, S20)** | Có — thay đổi tồn tại vĩnh viễn ở hàm gọi **(S19, S21)** |
| Đối số thực tế hợp lệ | Biến, hằng số, literal, biểu thức **(S18, S20)** | **Chỉ dùng biến** (lvalue); cấm dùng hằng số và literal **(S21)** |
| Trả dữ liệu ra ngoài | Chỉ qua một giá trị `return` duy nhất **(S20)** | Truyền thông tin cả vào và ra; rất hữu ích cho hàm cần **trả về nhiều giá trị** **(S19, S21)** |

### 3.3 Các bài kiểm tra nhanh về truyền tham trị và tham chiếu

**Câu hỏi 1 — Màn hình in ra gì?** **(S22)**

```cpp
void exercise(int& x, int y);
int main() {
    int a = 4, b = 5;
    exercise(a, b);
    cout << a << " and " << b << endl;
    a = 4; b = 5;
    exercise(b, a);
    cout << a << " and " << b << endl;
    return 0;
}
void exercise(int& x, int y) {
    ++x;
    y = 2 * x;
}
```

Kết quả trên màn hình **(S22)**:

```text
5 and 5
4 and 6
```

**Câu hỏi 2 — Màn hình in ra gì?** **(S23)**

```cpp
void numbers(int x, int & y);
void main() {
    int a = 10, b = 20;
    numbers(a, b);
    cout << a << " " << b << endl;
    numbers(b, a);
    cout << a << " " << b << endl;
}
void numbers(int x, int & y) {
    int b;
    x += 40;
    y += 55;
    b = 10;
}
```

Kết quả trên màn hình **(S23)**:

```text
10 75
65 75
```

> [!example] Bổ sung (Supplementary) — lần vết từng bước Câu hỏi 1 và Câu hỏi 2
> **Vết thực thi Câu hỏi 1 (`exercise(int& x, int y)`):**
>
> | Bước | Lời gọi | `x` (tham chiếu) | `y` (bản sao tham trị) | `main::a` | `main::b` | In ra |
> | --- | --- | --- | --- | --- | --- | --- |
> | Ban đầu | — | — | — | `4` | `5` | — |
> | Lần gọi 1 | `exercise(a, b)` | alias của `main::a` | bản sao `5` | `4` $\to$ `5` (`++x`) | `5` (`y = 10` cục bộ) | `5 and 5` |
> | Gán lại | `a = 4; b = 5;` | — | — | `4` | `5` | — |
> | Lần gọi 2 | `exercise(b, a)` | alias của `main::b` | bản sao `4` | `4` (`y = 12` cục bộ) | `5` $\to$ `6` (`++x`) | `4 and 6` |
>
> **Vết thực thi Câu hỏi 2 (`numbers(int x, int& y)`):**
>
> | Bước | Lời gọi | `x` (bản sao tham trị) | `y` (tham chiếu) | Biến cục bộ `numbers::b` | `main::a` | `main::b` | In ra |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | Ban đầu | — | — | — | — | `10` | `20` | — |
> | Lần gọi 1 | `numbers(a, b)` | `10` $\to$ `50` | alias của `main::b` | `10` (không liên quan `main::b`) | `10` | `20` $\to$ `75` | `10 75` |
> | Lần gọi 2 | `numbers(b, a)` | `75` $\to$ `115` | alias của `main::a` | `10` (chỉ cục bộ) | `10` $\to$ `65` | `75` | `65 75` |
>
> Lưu ý hai điểm tinh tế ở Câu hỏi 2:
> 1. Bên trong `numbers`, lệnh `int b;` khai báo một **biến cục bộ** nằm trong stack frame của `numbers` — phép gán `b = 10;` hoàn toàn **không** chạm đến `main::b`.
> 2. Slide **(S23)** viết `void main()`, vốn được một số trình biên dịch cũ chấp nhận, nhưng C++ chuẩn (`g++ -std=c++17`) bắt buộc dùng `int main()`. Cả hai bài kiểm tra nhanh đều đã được biên dịch và kiểm chứng với `g++ -std=c++17` (đổi sang `int main()`) và cho kết quả `5 and 5` / `4 and 6` và `10 75` / `65 75`.

## 4. Chuỗi ký tự (C-Strings)

### 4.1 Biểu diễn và bố cục bộ nhớ của C-string

Ngôn ngữ lõi C++ **không có kiểu dữ liệu nguyên thủy `string` dựng sẵn**, mặc dù thư viện chuẩn C++ có cung cấp lớp `string` (`std::string`) trong `<string>` **(S24)**. Trong C và C++, một **chuỗi (string)** (dãy các ký tự như tên, địa chỉ, mô tả) về bản chất được biểu diễn bằng **mảng các ký tự (array of characters)** lưu trữ **liên tiếp trong bộ nhớ**, với mỗi `char` chiếm một byte **(S24)**.

Một **C-string** (chuỗi kết thúc bởi ký tự null / null-terminated string) là mảng `char` kết thúc bằng **ký tự null đặc biệt `'\0'`** **(S25)**. Vì `'\0'` cần một ô ở cuối mảng, mẫu khai báo có dạng **(S25)**:

```cpp
char <string_name>[<string_length> + 1];
```

Ví dụ từ **(S25)**:

```cpp
char str1[5];
char str2[]{"hello"};
```

Ở đây `str1` cấp phát 5 byte (chứa tối đa 4 ký tự cộng với `'\0'`), còn `str2` tự động có kích thước 6 byte (`'h'`, `'e'`, `'l'`, `'l'`, `'o'`, `'\0'`).

> [!note] Bổ sung (Supplementary) — so sánh bố cục bộ nhớ giữa C-string và `std::string`
> So sánh giữa C-string thô (trọng tâm của bài giảng này) và lớp `std::string` thuộc thư viện chuẩn được nhắc đến ở **(S24)**:
>
> ```text
> C-string:  char str[5] = "hi";
>   Stack:   [ 'h' | 'i' | '\0' |  ?  |  ?  ]   (fixed 5-byte array; no length field; stops at '\0')
>
> std::string: std::string s = "hi";
>   Object:  [ data_ptr | size=2 | capacity=... ]  (manages buffer automatically; supports ==, =, +)
> ```
>
> Với mảng `char[]` của C-string, lập trình viên phải tự quản lý dung lượng bộ nhớ và đảm bảo không ghi đè hoặc bỏ sót `'\0'`. Với `std::string`, việc đổi kích thước, phép gán (`s1 = s2`) và phép so sánh (`s1 == s2`) đều hoạt động an toàn.

### 4.2 Đọc chuỗi: `cin >>` và lỗi tràn bộ đệm (buffer overflow)

Đối với chuỗi không chứa khoảng trắng (chẳng hạn tên riêng một từ), bạn có thể dùng toán tử trích `>>` **(S26–S27)**:

```cpp
char str[5];
cin >> str;
```

Khi đọc vào một mảng ký tự, `cin >> str` thực hiện **(S27)**:

1. **Bỏ qua các ký tự khoảng trắng đứng đầu** (`' '`, `'\t'`, `'\n'`).
2. Đọc lần lượt các ký tự **cho đến khi gặp một ký tự khoảng trắng**.
3. **Tự động ghi thêm `'\0'`** ngay sau ký tự cuối cùng vừa đọc.

Nếu người dùng nhập `"hi"`, bộ nhớ của `char str[5]` sẽ chứa **(S26)**:

```text
Index:   0     1     2     3     4
Value: ['h'] ['i'] ['\0'] [   ] [   ]
```

Vì có 5 byte được cấp phát liên tiếp và 1 byte phải dành riêng cho `'\0'`, mảng `char str[5]` chỉ lưu được **tối đa 4 ký tự** **(S28)**. Nếu người dùng nhập `"hello"` (5 ký tự) với `cin >> str;`, `cin` sẽ ghi **(S29)**:

```text
Index:   0     1     2     3     4   |  5 (OUT OF BOUNDS!)
Value: ['h'] ['e'] ['l'] ['l'] ['o'] | ['\0']
```

Việc ghi `'\0'` vượt quá chỉ số 4 làm nó rơi vào vùng nhớ **không được cấp phát cho `str`** — đây là lỗi **tràn bộ đệm (buffer overflow)** cực kỳ nguy hiểm, có thể làm hỏng dữ liệu lân cận hoặc khiến chương trình sập (segmentation fault / core dump) **(S29)**. C++ **không** tự động kiểm tra giới hạn mảng vì đây là ngôn ngữ hệ thống hiệu năng cao mặc định rằng lập trình viên tự kiểm soát biên mảng **(S30)**. Do đó, khi độ dài dữ liệu nhập không chắc chắn hoặc có khoảng trắng, ta phải dùng cách nhập an toàn hơn **(S30)**.

### 4.3 Nhập chuỗi an toàn với `cin.get()`

Hàm `cin.get()` có ba cách sử dụng **(S31–S33)**:

1. **Dạng đọc một ký tự đơn** **(S31)**:
   ```cpp
   char ch;
   ch = cin.get();
   // OR:
   cin.get(ch);
   ```
   Đọc ký tự kế tiếp từ bộ đệm nhập, **kể cả khi ký tự đó là khoảng trắng** **(S31)**.
2. **Dạng đọc chuỗi 2 đối số và 3 đối số** **(S32–S33)**:
   ```cpp
   char str[5];
   cin.get(str, 5);
   // OR:
   cin.get(str, 5, '\n');
   ```
   Dạng tổng quát: `cin.get(string, max_size, delimiting_char);` **(S33)**. Hàm đọc tối đa **`max_size - 1` ký tự**, dừng sớm nếu gặp `delimiting_char` (mặc định là `'\n'`), và tự ghi `'\0'` trong phạm vi mảng **(S32)**. Vì ký tự phân cách không bắt buộc phải là khoảng trắng, ta có thể đọc cả câu, họ tên đầy đủ hoặc cả đoạn văn **(S33)**.

**Cạm bẫy của `cin.get()` với ký tự phân cách** **(S34)**:

Dù `cin.get(str, max_size, delimiting_char)` không bao giờ ghi tràn ra ngoài mảng, **nó KHÔNG lấy ký tự phân cách (và các ký tự chưa đọc trên dòng) ra khỏi bộ đệm nhập** **(S34)**. Nếu không dọn sạch, lần gọi `cin.get(...)` tiếp theo sẽ gặp ngay ký tự phân cách còn sót đó và đọc ra chuỗi rỗng. Vì vậy, ta luôn phải "ăn" (xả) ký tự phân cách bằng một trong hai cách **(S34)**:

```cpp
cin.get();                   // consumes one leftover delimiter (e.g. '\n')
// OR, safer if the line exceeded max_size - 1 characters:
while (cin.get() != '\n');   // consumes everything up to and including '\n'
```

> [!tip] Bổ sung (Supplementary) — `cin.get()` và `cin.getline()`
> Trong C++ chuẩn, `cin.getline(str, max_size, delim)` hoạt động giống `cin.get(str, max_size, delim)` nhưng **tự động lấy và loại bỏ** ký tự phân cách nếu gặp nó trước `max_size - 1` ký tự. Tuy nhiên, nếu dòng nhập dài hơn `max_size - 1`, `cin.getline` sẽ bật cờ lỗi `failbit` trên luồng nhập còn `cin.get` thì không — vì vậy nắm vững kỹ thuật `while (cin.get() != '\n');` ở **(S34)** vẫn rất cần thiết.

### 4.4 Truy cập, duyệt, hiển thị và truyền chuỗi vào hàm

Khi chuỗi đã nằm trong mảng `char`, từng ký tự được truy cập qua chỉ số **(S35)**:

```cpp
str[3] = 'a';
```

Để duyệt qua mọi ký tự của C-string, ta kiểm tra điều kiện dừng `str[i] != '\0'` hoặc dùng `strlen(str)` **(S35)**:

```cpp
for (int i = 0; str[i] != '\0'; ++i) {
    // do something with str[i]
}
```

Để hiển thị C-string, ta dùng `cout << str;`, lệnh này in lần lượt các ký tự cho đến khi gặp `'\0'` **(S36)**. Nếu thiếu `'\0'`, `cout` sẽ tiếp tục đọc vượt ra ngoài mảng và in ra các ký tự "rác" từ vùng nhớ kế bên **(S36)**.

Để truyền một C-string vào hàm, khai báo tham số kiểu mảng `char` **(S37)**:

```cpp
void doSth(char str[]);
```

Khác với biến vô hướng truyền tham trị, **các thay đổi lên `str` bên trong `doSth` sẽ làm thay đổi vĩnh viễn mảng của hàm gọi** **(S37)** (vì đối số mảng truyền địa chỉ bắt đầu của mảng thay vì sao chép toàn bộ phần tử).

### 4.5 So sánh, sao chép chuỗi và phân loại ký tự

Vì tên mảng thực chất đại diện cho **địa chỉ hằng của phần tử đầu tiên**, hai toán tử quen thuộc không hoạt động đúng với C-string **(S38, S40)**:

1. **KHÔNG so sánh bằng `==` hoặc `!=`** **(S38)**:
   ```cpp
   char str1[10], str2[10];
   if (str1 == str2) // WRONG: compares two memory addresses, not string contents!
   ```
   Thay vào đó, hãy khai báo thư viện `<string.h>` (trong C++ hiện đại: `<cstring>`) và gọi `strcmp(first_array, second_array)` **(S39)**:
   - trả về `0` nếu nội dung `first_array` bằng `second_array`;
   - trả về `< 0` nếu `first_array` nhỏ hơn `second_array` theo thứ tự từ điển;
   - trả về `> 0` nếu `first_array` lớn hơn `second_array`.
2. **KHÔNG sao chép bằng toán tử gán `=`** **(S40)**:
   ```cpp
   char str1[10], str2[10];
   str1 = str2; // ILLEGAL: cannot reassign the fixed address of an array!
   ```
   Thay vào đó, gọi `strcpy(str1, str2);` từ `<string.h>` (`<cstring>`), hàm sẽ sao chép từng ký tự từ `str2` sang `str1` bao gồm cả `'\0'` **(S40)** (cần bảo đảm `str1` đủ lớn để chứa `str2` và `'\0'`).

**Phân loại ký tự và chuyển đổi chữ hoa (`<ctype.h>` / `<cctype>`)** **(S41)**:

| Nhóm / Thao tác | Các ký tự | Hàm trong `<ctype.h>` / `<cctype>` |
| --- | --- | --- |
| Khoảng trắng | `' '`, `'\t'`, `'\n'`, `'\r'`, ... | `isspace(ch)` |
| Chữ cái | `'A'–'Z'`, `'a'–'z'` | `isalpha(ch)` |
| Dấu câu | `'.'`, `','`, `'?'`, `'!'`, ... | `ispunct(ch)` |
| Chữ số | `'0'–'9'` | `isdigit(ch)` |
| Chữ cái thường | `'a'–'z'` | `islower(ch)` |
| Viết hoa | `<char> - 32` (trong mã ASCII cho `'a'–'z'`) | `toupper(ch)` |

> [!example] Bổ sung (Supplementary) — minh họa C++17 đã kiểm chứng về nhập an toàn, truyền C-string và `<cstring>`/`<cctype>`
> ```cpp
> #include <iostream>
> #include <cstring>
> #include <cctype>
> #include <string>
> using namespace std;
>
> void to_upper_cstr(char str[]) {
>     for (int i = 0; str[i] != '\0'; ++i) {
>         str[i] = static_cast<char>(toupper(static_cast<unsigned char>(str[i])));
>     }
> }
>
> int main() {
>     char str[5];
>     cin.get(str, 5, '\n');
>     while (cin.get() != '\n'); // eat leftover characters and '\n'
>
>     char next_line[20];
>     cin.get(next_line, 20);
>     cin.get();
>     cout << "first=" << str << " (len=" << strlen(str)
>          << "), second=" << next_line << "\n";
>
>     char word[] = "hello";
>     to_upper_cstr(word);
>     cout << "upper: " << word << "\n";
>
>     string s1 = "apple", s2 = "banana";
>     cout << "s1 < s2: " << (s1 < s2)
>          << ", cstr strcmp < 0: " << (strcmp("apple", "banana") < 0) << "\n";
>     return 0;
> }
> ```
> Biên dịch bằng `g++ -std=c++17` với đầu vào `"hello world\nsecond line\n"`, kết quả:
> ```text
> first=hell (len=4), second=second line
> upper: HELLO
> s1 < s2: 1, cstr strcmp < 0: 1
> ```

## 5. Bài tập chuỗi ký tự trên lớp

Bài giảng kết thúc với bảy bài tập lập trình về C-string **(S42–S43)**:

1. **Đếm nguyên âm:** Nhập một chuỗi và in ra số lượng nguyên âm trong chuỗi **(S42)**.
2. **Đếm số từ:** Đếm và in ra số lượng từ trong chuỗi, biết rằng hai từ cách nhau bởi ít nhất một dấu cách `' '` **(S42)**.
3. **Chuẩn hóa khoảng trắng:** Xóa toàn bộ khoảng trắng thừa ở đầu, ở cuối và giữa các từ — ví dụ `"  I  go   to  school  today.  "` $\to$ `"I go to school today."` **(S42)**.
4. **Kiểm tra chuỗi con:** Cho hai chuỗi `str` và `str2`, kiểm tra xem `str2` có phải là chuỗi con (substring) của `str` không **(S43)**.
5. **Kiểm tra chuỗi đối xứng (palindrome):** Kiểm tra `str` có phải chuỗi đối xứng không **(S43)**.
6. **Xóa ký tự trùng lặp:** Tìm và xóa mọi ký tự lặp lại trong `str`, chỉ giữ lại lần xuất hiện đầu tiên của mỗi ký tự **(S43)**.
7. **Tìm và thay thế:** Cho `str`, `str1` và `str2`, tìm mọi lần xuất hiện của chuỗi con `str1` trong `str` và thay thế bằng `str2` **(S43)**.

> [!example]- Bổ sung (Supplementary) — lời giải mẫu cho các bài tập chuỗi (S42–S43)
> Cả bảy hàm dưới đây đã được biên dịch và chạy thử cùng nhau với `g++ -std=c++17`:
>
> ```cpp
> #include <iostream>
> #include <cstring>
> #include <cctype>
> using namespace std;
>
> int count_vowels(const char str[]) {
>     int count = 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         char ch = static_cast<char>(tolower(static_cast<unsigned char>(str[i])));
>         if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
>             ++count;
>         }
>     }
>     return count;
> }
>
> int count_words(const char str[]) {
>     int count = 0;
>     bool in_word = false;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         if (str[i] != ' ') {
>             if (!in_word) {
>                 ++count;
>                 in_word = true;
>             }
>         } else {
>             in_word = false;
>         }
>     }
>     return count;
> }
>
> void trim_spaces(char str[]) {
>     int write = 0;
>     bool need_space = false;
>     for (int read = 0; str[read] != '\0'; ++read) {
>         if (str[read] != ' ') {
>             if (need_space && write > 0) {
>                 str[write++] = ' ';
>             }
>             str[write++] = str[read];
>             need_space = false;
>         } else if (write > 0) {
>             need_space = true;
>         }
>     }
>     str[write] = '\0';
> }
>
> int find_substring(const char str[], const char sub[]) {
>     if (sub[0] == '\0') return 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         int j = 0;
>         while (str[i + j] != '\0' && sub[j] != '\0' && str[i + j] == sub[j]) {
>             ++j;
>         }
>         if (sub[j] == '\0') return i;
>     }
>     return -1;
> }
>
> bool is_palindrome(const char str[]) {
>     int left = 0;
>     int right = static_cast<int>(strlen(str)) - 1;
>     while (left < right) {
>         if (str[left] != str[right]) return false;
>         ++left;
>         --right;
>     }
>     return true;
> }
>
> void remove_duplicates(char str[]) {
>     bool seen[256] = {false};
>     int write = 0;
>     for (int read = 0; str[read] != '\0'; ++read) {
>         unsigned char ch = static_cast<unsigned char>(str[read]);
>         if (!seen[ch]) {
>             seen[ch] = true;
>             str[write++] = str[read];
>         }
>     }
>     str[write] = '\0';
> }
>
> void replace_all(const char src[], const char pat[], const char rep[], char out[]) {
>     int pat_len = static_cast<int>(strlen(pat));
>     int rep_len = static_cast<int>(strlen(rep));
>     int i = 0, out_i = 0;
>     if (pat_len == 0) {
>         strcpy(out, src);
>         return;
>     }
>     while (src[i] != '\0') {
>         int j = 0;
>         while (src[i + j] != '\0' && pat[j] != '\0' && src[i + j] == pat[j]) {
>             ++j;
>         }
>         if (j == pat_len) {
>             for (int k = 0; k < rep_len; ++k) {
>                 out[out_i++] = rep[k];
>             }
>             i += pat_len;
>         } else {
>             out[out_i++] = src[i++];
>         }
>     }
>     out[out_i] = '\0';
> }
> ```
>
> Kết quả kiểm thử đã xác minh trên các mẫu (`"  I  go   to  school  today.  "`, `"racecar"`, `"hello"`, `"programming"`, và `replace_all("foo bar foo", "foo", "baz", out)`):
> ```text
> vowels: 7, words: 5
> trimmed: [I go to school today.]
> substr: 8
> pal racecar: 1, hello: 0
> no dup: progamin
> replaced: baz bar baz
> ```

## 6. Bổ sung — Mô phỏng Python về ngăn xếp lời gọi và giới hạn C-string

Đoạn mã Python thuần thư viện chuẩn dưới đây mô phỏng hai cơ chế cốt lõi của bài học:

1. **Khung ngăn xếp lời gọi với bản sao tham trị và ô tham chiếu có thể thay đổi**, tái hiện chính xác hành vi của Câu hỏi 1 **(S22)** và Câu hỏi 2 **(S23)**.
2. **Bố cục bộ đệm C-string kích thước cố định 5 byte**, minh họa vì sao `"hi"` vừa khít cùng `'\0'`, vì sao `"hello"` tràn khỏi `char str[5]` khi dùng `cin >>`, và cách `cin.get(str, 5, '\n')` dừng ở `4` ký tự cộng `'\0'` đồng thời để lại phần đuôi chưa đọc và `'\n'` trong luồng nhập.

```python
# Simulate C++ call-by-value vs. call-by-reference and C-string null-terminated buffers

class Cell:
    """Mutable memory slot representing a C++ variable on the stack."""
    def __init__(self, value):
        self.value = value


def exercise(x_ref, y_val):
    # x_ref aliases caller's Cell; y_val is a local copy
    x_ref.value += 1
    y_val = 2 * x_ref.value


def numbers(x_val, y_ref):
    # x_val is a local copy; y_ref aliases caller's Cell; local b is isolated
    x_val += 40
    y_ref.value += 55
    b = 10
    _ = b


def simulate_cstr_cin_get(stream, max_size, delim="\n"):
    buf = ["?"] * max_size
    limit = max_size - 1
    i = 0
    while i < len(stream) and i < limit and stream[i] != delim:
        buf[i] = stream[i]
        i += 1
    buf[i] = "\\0"
    remaining = stream[i:]
    return buf, i, remaining


a, b = Cell(4), Cell(5)
exercise(a, b.value)
print(f"quiz1_call1: {a.value} and {b.value}")
a.value, b.value = 4, 5
exercise(b, a.value)
print(f"quiz1_call2: {a.value} and {b.value}")

x, y = Cell(10), Cell(20)
numbers(x.value, y)
print(f"quiz2_call1: {x.value} {y.value}")
numbers(y.value, x)
print(f"quiz2_call2: {x.value} {y.value}")

buf_ok, len_ok, rem_ok = simulate_cstr_cin_get("hi\n", 5)
print(f"hi_buf={buf_ok} strlen={len_ok} rem={rem_ok!r}")

buf_cut, len_cut, rem_cut = simulate_cstr_cin_get("hello\n", 5)
print(f"hello_cin_get={buf_cut} strlen={len_cut} rem={rem_cut!r}")

# quiz1_call1: 5 and 5
# quiz1_call2: 4 and 6
# quiz2_call1: 10 75
# quiz2_call2: 65 75
# hi_buf=['h', 'i', '\\0', '?', '?'] strlen=2 rem='\n'
# hello_cin_get=['h', 'e', 'l', 'l', '\\0'] strlen=4 rem='o\n'
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Nguyên mẫu hàm và lời gọi hàm:** Nguyên mẫu hàm kết thúc bằng dấu chấm phẩy (`long long factorial(int x);`) và có ghi kiểu tham số; lời gọi hàm chỉ truyền đối số thực tế và không ghi kiểu (`factorial(a);`).
- **Truyền literal vào tham số `&`:** Bạn có thể truyền `5` hoặc `a + b` cho tham số tham trị (`int y`), nhưng **không bao giờ** truyền được cho tham số tham chiếu không-`const` (`int& x`) vì tham chiếu đòi hỏi một biến có thể sửa đổi **(S18, S21)**.
- **Trùng tên biến giữa hai hàm khác nhau:** Khai báo `int b;` bên trong `numbers` **(S23)** tạo ra một biến cục bộ mới trong stack frame của `numbers`; biến này không liên quan gì đến `b` trong `main()`.
- **Kích thước mảng và độ dài tối đa của chuỗi:** `char str[5]` chứa được **tối đa 4 ký tự**, vì byte thứ 5 bắt buộc phải dành cho `'\0'` **(S25, S28)**.
- **Tham số mảng vẫn thay đổi được dữ liệu gốc dù không có `&`:** Khai báo `void doSth(char str[])` truyền địa chỉ đầu mảng, nên việc sửa `str[i]` bên trong `doSth` làm thay đổi vĩnh viễn chuỗi ở hàm gọi **(S37)** — khác với tham số vô hướng `int`.
- **`str1 == str2` và `str1 = str2` trên C-string:** `==` chỉ so sánh hai địa chỉ bộ nhớ (thường là `false` ngay cả khi nội dung giống nhau), còn `=` sẽ gây lỗi biên dịch. Luôn dùng `strcmp` và `strcpy` (hoặc `std::string`) **(S38–S40)**.
- **Quên "ăn" `'\n'` sau `cin.get(str, n)`:** `cin.get` để lại ký tự phân cách trong bộ đệm nhập; lần gọi `cin.get` tiếp theo sẽ đọc ra chuỗi rỗng nếu bạn không tiêu thụ ký tự phân cách trước **(S34)**.

## Tóm tắt

- **Hàm** giúp phân rã chương trình thành các mô-đun có tên dễ tái sử dụng, được khai báo qua nguyên mẫu (`return_type name(<args>);`) và thực thi khi được gọi từ `main()` hoặc hàm khác **(S3–S12)**.
- **Truyền tham trị** (mặc định) sao chép đối số thực tế vào tham số hình thức cục bộ, bảo vệ hàm gọi và cho phép truyền literal/biểu thức; **truyền tham chiếu** (`type&`) liên kết trực tiếp tới biến ở hàm gọi, cho phép cập nhật vĩnh viễn và trả về nhiều giá trị **(S15–S23)**.
- **C-string** là mảng `char` liên tiếp kết thúc bằng `'\0'`, cần cấp phát `length + 1` byte **(S24–S25)**.
- Vì C++ không tự kiểm tra biên mảng, `cin >> str` có nguy cơ gây tràn bộ đệm khi đầu vào quá dài; `cin.get(str, max_size, delim)` giữ an toàn giới hạn mảng nhưng đòi hỏi phải xóa ký tự phân cách còn sót lại **(S26–S34)**.
- C-string được truyền vào hàm theo địa chỉ (`char str[]`) và thao tác bằng `<cstring>` (`strlen`, `strcmp`, `strcpy`) cùng `<cctype>` (`isspace`, `isalpha`, `ispunct`, `isdigit`, `islower`, `toupper`) **(S35–S41)**.

## Câu hỏi ôn tập

1. Vì sao ta đặt nguyên mẫu hàm (function prototype) phía trên `main()` khi phần thân hàm được viết ở bên dưới `main()`?
2. Phân biệt **tham số hình thức (formal argument)** và **đối số thực tế (actual argument)**, và giải thích vì sao `factorial(5)` biên dịch được còn `exercise(5, a)` (với `exercise` nhận `int& x, int y`) thì không?
3. Nếu khai báo `char name[10];`, độ dài tối đa của chuỗi C-string (số ký tự hiển thị) có thể lưu an toàn là bao nhiêu, và vì sao?
4. Giải thích điều gì xảy ra trong bộ nhớ khi chạy `char s[5]; cin >> s;` và người dùng nhập `"hello"`.
5. Giả sử bạn đọc liên tiếp hai dòng bằng `cin.get(line1, 20);` rồi ngay sau đó gọi `cin.get(line2, 20);`. Vì sao `line2` bị rỗng và cách khắc phục là gì?
6. Vì sao `if (str1 == str2)` không dùng để so sánh nội dung của hai mảng `char`, và nên thay bằng hàm thư viện nào?

> [!question]- Đáp án ngắn
> 1. C++ yêu cầu mọi hàm phải được khai báo trước khi gọi. Nguyên mẫu ở đầu tệp cho trình biên dịch biết tên hàm, kiểu trả về và kiểu các tham số để kiểm tra kiểu tại lời gọi trong `main()` dù phần cài đặt nằm ở phía dưới **(S8–S9)**.
> 2. Tham số hình thức là biến khai báo ở tiêu đề hàm; đối số thực tế là biểu thức truyền vào tại vị trí gọi hàm **(S15)**. `factorial(5)` truyền `5` theo tham trị (sao chép vào tham số cục bộ `x`), còn `exercise(5, a)` cố gắn tham chiếu `int& x` vào literal `5`, vốn không có vùng nhớ biến có thể thay đổi **(S18, S21)**.
> 3. **9 ký tự**, vì một vị trí phải dành cho ký tự kết thúc null `'\0'` **(S25, S28)**.
> 4. `cin >> s` ghi `'h'`, `'e'`, `'l'`, `'l'`, `'o'` vào các chỉ số `0..4` rồi ghi `'\0'` vào chỉ số `5` — **nằm ngoài** mảng 5 byte — gây tràn bộ đệm có thể làm hỏng bộ nhớ hoặc sập chương trình **(S29)**.
> 5. `cin.get(line1, 20)` dừng trước `'\n'` và giữ nguyên `'\n'` trong bộ đệm nhập; lời gọi `cin.get` thứ hai gặp ngay `'\n'` nên đọc 0 ký tự. Khắc phục bằng cách ăn ký tự xuống dòng bằng `cin.get();` hoặc `while (cin.get() != '\n');` giữa hai lời gọi **(S34)**.
> 6. Tên mảng suy biến thành địa chỉ bộ nhớ của phần tử đầu tiên, nên `str1 == str2` chỉ so sánh hai địa chỉ thay vì từng ký tự. Hãy dùng `strcmp(str1, str2) == 0` trong `<string.h>` / `<cstring>` **(S38–S39)**.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week4.pdf`, slide 1–43 (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf`, §5 và §7.
- Giáo trình (đề cương §7): Stephen Prata, *C++ Primer Plus*, SAMS; Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

---

Bài trước: [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops|Bài 3.2]] | Mục lục môn học: [[vi/Courses/CS160/index|CS160]]
