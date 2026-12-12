---
title: Bài 1.2 — Khái niệm lập trình, Thuật toán và Chương trình C++ đầu tiên (Programming Concepts, Algorithms, and First C++ Program)
note_id: programming-and-algorithms-programming-concepts-and-data-representation
lang: vi
type: article
order: 12
sources:
  - "Programming: weekly slides 1b (local source) (slides 1–29)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (syllabus §7)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 908d35a6d3ba
tags:
  - programming-and-algorithms
  - programming
  - algorithms
  - cpp
  - complexity
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 1b (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. Các khối **Tìm hiểu thêm (Going further)** là tùy chọn.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

[[vi/Library/programming-and-algorithms/problem-solving-and-algorithms|Bài 1.1]] đã mô tả cỗ máy. Bài này trả lời câu hỏi tiếp theo: **làm sao bảo nó làm việc?** Bạn sẽ học chương trình và ngôn ngữ lập trình là gì, một chương trình đi từ văn bản tới thứ máy chạy được như thế nào, và quan trọng nhất là cách lên kế hoạch lời giải **trước khi** viết code. Cuối bài, bạn sẽ đọc chương trình C++ hoàn chỉnh đầu tiên của mình.

Bài giảng gồm bốn bước:

1. chương trình, lập trình viên và các loại mã lệnh (S2–S5);
2. chu trình lập trình, ngôn ngữ và công cụ (S6–S10);
3. thuật toán: là gì, viết ra thế nào, nhanh tới đâu (S11–S17);
4. một ví dụ trọn vẹn: từ bài toán tới chương trình C++ chạy được (S18–S29).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms|Bài 1.1]] (phần cứng, phần mềm, hệ nhị phân).

## 1. Chương trình và lập trình viên

### 1.1 Từ bài toán tới chương trình

Lập trình bắt đầu từ một **mô tả bài toán**, ví dụ: *tìm số lớn nhất trong một danh sách số* (S2). Để giải nó, bạn (S2):

1. tìm ra các **bước** giải bài toán;
2. **cài đặt (implement)** chúng, tức viết chúng thành chương trình.

Máy tính có nhiều ứng dụng hay chương trình. **Lập trình (programming)** là viết lệnh cho máy tính, và một **chương trình máy tính** là một tập **lệnh có tổ chức, theo từng bước** (S3).

**Lập trình viên** (còn gọi là coder hay developer) là người viết chương trình (S4). Một lập trình viên giỏi cần tư duy logic, phân tích và phản biện; sự cẩn thận; thói quen khám phá và thử cái mới; và rất nhiều thực hành (S4). Câu trả lời của slide cho câu hỏi "ai là lập trình viên đầu tiên?" là **Ada Lovelace** (S4).

### 1.2 Ba loại mã lệnh

Lệnh có thể được viết ở ba mức (S5):

| Loại | Trông như thế nào | Ai đọc được |
| --- | --- | --- |
| **Mã máy (machine code)** | một dãy 0 và 1 | máy tính chạy trực tiếp |
| **Mã giả (pseudo-code)** | ngôn ngữ tự nhiên: "Bước 1: cộng a, b. Bước 2: so sánh a, c. Bước 3: xuất a." | con người |
| **Mã nguồn (source code)** | một ngôn ngữ lập trình | cả hai: dễ đọc, không mơ hồ, và dịch được sang mã máy |

> [!note] Bổ sung — Vì sao cần mức ở giữa
> Mã máy chính xác nhưng con người không đọc nổi. Mã giả dễ đọc nhưng quá mơ hồ với máy. **Mã nguồn** nằm ở giữa: đủ chính xác để dịch tự động, đủ dễ đọc để con người viết và kiểm tra.

## 2. Chương trình được làm ra thế nào

### 2.1 Chu trình lập trình

Viết chương trình là một vòng gồm bốn hoạt động (S6):

1. **Soạn (Edit)**: viết mã nguồn (cài đặt).
2. **Biên dịch (Compile)**: dịch mã nguồn sang mã máy.
3. **Chạy (Run)**: thực thi mã máy để làm việc.
4. **Gỡ lỗi (Debug)**: xem lại mã nguồn để sửa lỗi, rồi soạn lại.

Slide nói thêm: **gỡ lỗi tốn nhiều thời gian nhất!** (S6)

```mermaid
flowchart LR
  E["Edit / Debug<br/>(write or fix source code)"] --> C["Compile<br/>(source code to machine code)"]
  C --> R["Run<br/>(execute machine code)"]
  R -- "wrong result or error" --> E
```

> [!note] Bổ sung — Hai loại lỗi
> - **Lỗi biên dịch (compile error)** nghĩa là trình biên dịch không hiểu code của bạn (ví dụ thiếu dấu `;`). Chương trình không chạy cho tới khi bạn sửa.
> - **Lỗi logic (logic error)** nghĩa là chương trình chạy nhưng cho kết quả sai. Loại này khó tìm hơn, và vì thế gỡ lỗi tốn nhiều thời gian.

### 2.2 Ngôn ngữ lập trình

**Ngôn ngữ lập trình** là ngôn ngữ trung gian giữa con người và máy tính: **ngắn gọn và chính xác** (S7). Có hàng nghìn ngôn ngữ, nên **học tư duy lập trình quan trọng hơn học một ngôn ngữ cụ thể** (S7).

Các ngôn ngữ được phân nhóm theo mức và phong cách (S8):

- **Bậc thấp**: thế hệ 1 là mã máy; thế hệ 2 là hợp ngữ (assembly).
- **Bậc cao**:
  - **thủ tục (procedural)**: Fortran, Pascal, C;
  - **hàm (functional)**: Lisp, Haskell, F#;
  - **hướng đối tượng (object-oriented)**: C++, Java, C#.
- **Xu hướng**: ngôn ngữ kịch bản (JavaScript, Python), và **prompt cho AI**: nhờ AI sinh mã nguồn.

### 2.3 Công cụ: môi trường lập trình và IDE

**Môi trường lập trình** là tập công cụ hỗ trợ việc lập trình (S9):

- **trình soạn thảo mã nguồn**: sửa văn bản, tô màu cú pháp (tô màu từ khóa) và gợi ý code;
- **trình biên dịch (compiler)**: dịch mã nguồn sang mã máy;
- **terminal**: công cụ dòng lệnh để chạy chương trình và các lệnh shell;
- **trình gỡ lỗi (debugger)**: chạy chương trình **từng bước** và cho bạn **theo dõi bộ nhớ** (giá trị các biến).

**IDE** (Integrated Development Environment, môi trường phát triển tích hợp) gộp tất cả vào một ứng dụng (S10). Nó dễ dùng, ít phải cấu hình và có thêm tiện ích. Nhược điểm: tốn bộ nhớ và dung lượng, ít cơ hội rèn kỹ năng cấu hình, có thể cần bản quyền, và một số IDE theo dõi dữ liệu người dùng (S10).

## 3. Thuật toán

### 3.1 Thuật toán là gì

Mỗi loại máy có mã máy khác nhau (S11). Để nói về lời giải **không phụ thuộc vào máy nào**, khoa học máy tính dùng **máy Turing**, một cỗ máy trừu tượng với tập lệnh riêng, mang tên Alan Turing (S11). **Thuật toán (algorithm)** giống như một chương trình trên máy Turing (S11):

- nó có **hữu hạn bước** để giải bài toán;
- nó **không phụ thuộc vào máy cụ thể**;
- nó **trừu tượng hơn** một chương trình.

### 3.2 Ba cách viết thuật toán

Thuật toán có thể được viết bằng **ngôn ngữ tự nhiên**, bằng **mã giả**, hoặc bằng **lưu đồ (flowchart)** (S12). Ví dụ trên slide tính **giai thừa** của N, tức $N! = 1 \times 2 \times \dots \times N$:

```text
Step 1: Input N.
Step 2: S = 1.
Step 3: While N > 1
            S = S * N.
            N = N - 1.
Step 4: Output S.
```

```mermaid
flowchart TD
  A["Input N"] --> B["S = 1"]
  B --> C{"N > 1 ?"}
  C -- true --> D["S = S * N"]
  D --> E["N = N - 1"]
  E --> C
  C -- false --> F["Output S"]
```

> [!example] Bổ sung — Lần vết với N = 5
> | Kiểm tra `N > 1`? | `S = S * N` | `N = N - 1` |
> | --- | --- | --- |
> | 5 > 1 đúng | 1 × 5 = 5 | 4 |
> | 4 > 1 đúng | 5 × 4 = 20 | 3 |
> | 3 > 1 đúng | 20 × 3 = 60 | 2 |
> | 2 > 1 đúng | 60 × 2 = 120 | 1 |
> | 1 > 1 **sai** → xuất S = **120** | | |
>
> Cùng thuật toán đó bằng C++, mỗi bước một dòng:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int N;
>     cin >> N;                 // Step 1: input N
>     int S = 1;                // Step 2: S = 1
>     while (N > 1) {           // Step 3: while N > 1
>         S = S * N;            //           S = S * N
>         N = N - 1;            //           N = N - 1
>     }
>     cout << S << endl;        // Step 4: output S
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `5`:
>
> ```text
> 120
> ```

### 3.3 Thuật toán nhanh tới đâu? Độ phức tạp

Hiệu năng của thuật toán thay đổi theo dữ liệu vào: sắp xếp 10 số nhanh hơn sắp xếp một triệu số (S13). Ta mô tả **tốc độ tăng** bằng **ký hiệu Big-O**, viết là $O(\dots)$ (S13):

- **độ phức tạp thời gian (time complexity)**: số lệnh tăng thế nào theo kích thước dữ liệu;
- **độ phức tạp không gian (space complexity)**: bộ nhớ dùng tăng thế nào theo kích thước dữ liệu.

Các lớp thường gặp, lớp tăng nhanh nhất ở cuối (S13): **hằng số** $O(1)$, **logarit** $O(\log n)$, **tuyến tính** $O(n)$, **đa thức** $O(n^2), O(n^3), \dots$, **hàm mũ** $O(2^n)$, **giai thừa** $O(n!)$.

> [!note] Bổ sung — Các lớp này nghĩa là gì khi ra con số
> Số bước, xấp xỉ, với kích thước dữ liệu $n$:
>
> | $n$ | $\log_2 n$ | $n$ | $n^2$ | $n^3$ | $2^n$ | $n!$ |
> | --- | --- | --- | --- | --- | --- | --- |
> | 10 | ≈ 3.3 | 10 | 100 | 1 000 | 1 024 | 3 628 800 |
> | 20 | ≈ 4.3 | 20 | 400 | 8 000 | 1 048 576 | ≈ $2.4 \times 10^{18}$ |
>
> Tăng dữ liệu từ 10 lên 20 gần như không đổi $\log n$, làm $n$ gấp đôi, làm $2^n$ gấp khoảng một nghìn lần, và khiến $n!$ không thể tính từng bước nổi. Thuật toán giai thừa ở trên là $O(n)$: vòng lặp chạy khoảng $N$ lần.

### 3.4 Thuật toán trước, C++ sau

**Phần khó nhất của lập trình** là thiết kế cách giải bài toán; chỉ sau đó ta mới dịch nó sang C++ (S14). Vì vậy, khi đã hiểu bài toán, **hãy bắt đầu bằng việc viết thuật toán** (S14).

**Thuật toán** là một dãy lệnh từng bước để làm một việc, thường là một phép tính (S15). Nó phải (S15):

- **hoàn thành** công việc;
- **rõ ràng và dễ hiểu**;
- xác định **các bước theo đúng thứ tự** cần làm.

Khi giải bài toán, **hãy bỏ qua các chi tiết của C++** (S16). Tìm ra các bước và **viết chúng bằng lời thường** (slide nói "bằng tiếng Anh"): các bước đó chính là thuật toán (S16). Hãy coi nó như những chỉ dẫn bạn đưa cho **một người khác** (S17).

> [!question]- Tự kiểm tra
> Viết bằng lời thường một thuật toán cho bài toán ở slide 2: *tìm số lớn nhất trong một danh sách*.
>
> **Một lời giải.**
> 1. Nhìn số đầu tiên và nhớ nó là `biggest`.
> 2. Với mỗi số còn lại: nếu nó lớn hơn `biggest`, nhớ nó là `biggest` thay thế.
> 3. Khi hết số, xuất `biggest`.

## 4. Ví dụ: đổi inch sang milimét

Ví dụ này cho thấy toàn bộ con đường từ bài toán tới chương trình (S18–S28).

### 4.1 Hiểu bài toán

Đầu tiên, hiểu bài toán (S18):

- **Số inch lấy từ đâu?** Từ người dùng.
- **Cần phép toán gì?** mm = 25.4 × inch.
- **Kết quả hiển thị ra sao?** Ví dụ: `2in convert to 50.8mm`.

### 4.2 Viết thuật toán

Tiếp theo, viết thuật toán (S19–S21):

1. **Chào người dùng**: nói chương trình làm gì và họ sẽ thấy gì.
2. **Lấy số inch**: hiện lời nhắc; đọc số; hiện lại số vừa đọc (gọi là **echo**); hỏi xem có đúng không (**xác nhận**); nếu không, lặp lại bước này cho tới khi người dùng hài lòng.
3. **Đổi đơn vị**: mm = 25.4 × inch.
4. **Hiển thị kết quả**, rồi đưa ra **lời chào kết thúc**.

### 4.3 Hình dạng của mọi chương trình C++

Giờ chuyển nó sang C++. **Mọi chương trình đều có dạng này** (S22):

```cpp
#include <iostream>
using namespace std;
//header comments...
int main()
{
    //program body goes here...
    return 0;
}
```

> [!note] Bổ sung — Mỗi dòng nghĩa là gì
> - `#include <iostream>`: dùng thư viện nhập xuất (`cin`, `cout`).
> - `using namespace std;`: cho phép viết `cout` thay vì `std::cout`.
> - `int main()`: mọi chương trình bắt đầu chạy từ `main`.
> - `{ … }`: thân chương trình, các câu lệnh được chạy theo thứ tự.
> - `return 0;`: kết thúc chương trình và báo "đã chạy xong bình thường".

**Chú thích (comment)** là ghi chú cho con người; trình biên dịch bỏ qua chúng. Chú thích đầu tệp giải thích mục đích của chương trình (S23). C++ có hai loại (S23–S24):

```cpp
// a one-line comment: everything after // to the end of the line

/* a block comment:
   everything between the two markers,
   even across several lines */
```

### 4.4 Xây dựng chương trình từng bước

**Biến (variable)** lưu giá trị. Ở đây ta cần hai biến kiểu `float` (số có phần thập phân) (S25):

```cpp
//Define variables
float inches;    //to save # inches
float mm;        //to save the result
```

Hai biến cùng kiểu cũng có thể được khai báo chung, cách nhau bằng dấu phẩy (S26): `float inches, mm;`.

**Xuất (output)** dùng `cout <<`. `endl` kết thúc dòng; để ý nó được viết bằng chữ **l** thường (của "line"), không phải số 1 (S26):

```cpp
//Step #1, welcome the user
cout << "Welcome! We will be converting"
     << " inches to mm today " << endl;
```

**Nhập (input)** dùng `cin >>`. Sau khi đọc, chương trình **echo** lại giá trị (S27):

```cpp
//Step #2, Get the input (prompt, read)
cout << "Please enter the number of inches "
     << " that you wish to convert: ";
cin >> inches;    //read the # inches
//echo what was entered
cout << "You entered: " << inches << "in " << endl;
```

Cuối cùng, **tính toán** bằng `*` (phép nhân), hiển thị, và chào kết thúc (S28):

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
//Step #4 Display the results
cout << inches << "in converts to " << mm << "mm " << endl;
//Step #5 Sign off message
cout << "Thank you for using CONVERT " << endl;
return 0;
```

> [!example] Bổ sung — Chương trình hoàn chỉnh
> Slide trình bày chương trình theo từng mảnh; đây là bản đã ghép lại. Các chú thích `Step #1` … `Step #5` khớp với thuật toán. (Phần "xác nhận và lặp lại" ở bước 2 cần một vòng lặp, sẽ học ở Bài 3.2, nên được bỏ qua ở đây, giống như trên slide.)
>
> ```cpp
> #include <iostream>
> using namespace std;
> // ***********************************
> //    Introductory unit-conversion demonstration
> //    Purpose of this program is to convert
> //    inches entered in by the user into
> //    millimeters and display the results
> // ***********************************
> int main()
> {
>     //Define variables
>     float inches;    //to save # inches
>     float mm;        //to save the result
>
>     //Step #1, welcome the user
>     cout << "Welcome! We will be converting"
>          << " inches to mm today " << endl;
>
>     //Step #2, Get the input (prompt, read)
>     cout << "Please enter the number of inches "
>          << " that you wish to convert: ";
>     cin >> inches;    //read the # inches
>     //echo what was entered
>     cout << "You entered: " << inches << "in " << endl;
>
>     //Step #3 Convert inches to millimeters
>     mm = 25.4 * inches;
>
>     //Step #4 Display the results
>     cout << inches << "in converts to " << mm << "mm " << endl;
>
>     //Step #5 Sign off message
>     cout << "Thank you for using CONVERT " << endl;
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `2` (con số người dùng gõ không xuất hiện trong kết quả bên dưới):
>
> ```text
> Welcome! We will be converting inches to mm today 
> Please enter the number of inches  that you wish to convert: You entered: 2in 
> 2in converts to 50.8mm 
> Thank you for using CONVERT 
> ```

> [!warning] Bổ sung — Chỉ dùng dấu nháy thẳng
> Slide và trình soạn văn bản thường hiển thị dấu nháy cong “…”. C++ chỉ chấp nhận dấu nháy thẳng `"…"`. Nếu bạn chép code từ slide và gặp lỗi lạ, hãy gõ lại các dấu nháy.

## 5. Bài tập

Viết **thuật toán** (các bước bằng ngôn ngữ tự nhiên) cho các bài toán sau (S29):

1. đổi nhiệt độ từ độ C sang độ F;
2. cho a, b và c, tìm x sao cho $ax^2 + bx + c = 0$;
3. cho ngày, tháng và năm, cho biết đó là ngày thứ mấy trong năm.

> [!example]- Bổ sung — Các thuật toán tham khảo (hãy tự làm trước!)
> **1. Độ C sang độ F**
> 1. Hỏi người dùng nhiệt độ C (độ C); đọc vào.
> 2. Tính F = C × 9 / 5 + 32.
> 3. Hiển thị F. (Kiểm tra: 100 °C cho 212 °F; 37 °C cho 98.6 °F.)
>
> **2. Giải $ax^2 + bx + c = 0$**
> 1. Đọc a, b, c.
> 2. Nếu a = 0, phương trình là $bx + c = 0$: nếu b ≠ 0 thì x = −c / b; nếu b = 0 thì vô nghiệm khi c ≠ 0, và mọi x đều là nghiệm khi c = 0. Dừng.
> 3. Tính biệt thức $D = b^2 - 4ac$.
> 4. Nếu D < 0: không có nghiệm thực. Nếu D = 0: một nghiệm, x = −b / (2a). Nếu D > 0: hai nghiệm, $x = (-b \pm \sqrt{D}) / (2a)$.
> 5. Hiển thị kết quả. (Kiểm tra: a = 1, b = −5, c = 6 cho D = 1 và x = 2 hoặc x = 3.)
>
> **3. Ngày thứ mấy trong năm**
> 1. Đọc ngày, tháng và năm.
> 2. Liệt kê số ngày của các tháng: 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31.
> 3. Nếu là **năm nhuận** thì tháng 2 có 29 ngày. Một năm là năm nhuận nếu chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400.
> 4. Cộng số ngày của mọi tháng **trước** tháng đã cho, rồi cộng thêm ngày.
> 5. Hiển thị tổng. (Kiểm tra: 29/02/2024 là ngày 31 + 29 = 60; 01/03/2025 là ngày 31 + 28 + 1 = 60; 31/12/2025 là ngày 365.)

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Mã máy, mã giả và mã nguồn** (S5).
> - **Chu trình lập trình** soạn → biên dịch → chạy → gỡ lỗi, và bước nào tốn thời gian nhất (S6).
> - **Các tính chất của thuật toán**: hữu hạn, rõ ràng, có thứ tự, không phụ thuộc máy (S11, S15).
> - **Viết thuật toán bằng ngôn ngữ tự nhiên** cho một bài toán nhỏ, rồi lần vết nó (S12, S16–S21, S29).
> - **Sắp xếp các lớp độ phức tạp** từ $O(1)$ tới $O(n!)$ (S13).
> - **Đọc hiểu một chương trình C++ nhỏ**: vai trò của `#include`, `main`, chú thích, `cin`, `cout`, `endl` (S22–S28).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Lập trình = gõ code."** Phần khó là thiết kế cách giải; hãy viết thuật toán trước (S14–S16).
- **Thuật toán khác chương trình.** Thuật toán trừu tượng và không phụ thuộc máy; chương trình là thuật toán đó được viết bằng một ngôn ngữ cụ thể (S11).
- **Biên dịch không phải là chạy.** Biên dịch dịch code; chạy là thực thi kết quả (S6).
- **`endl` kết thúc bằng chữ l**, không phải số 1 (S26).
- **Chú thích không làm gì khi chương trình chạy**, nhưng chúng là một phần của phong cách tốt (S3, S23–S24).

## Tóm tắt

| Ý chính | Trong một câu | Slide |
| --- | --- | --- |
| Chương trình | các lệnh có tổ chức, theo từng bước, cho máy tính | S3 |
| Mã máy / mã giả / mã nguồn | 0 và 1 / ngôn ngữ tự nhiên / ngôn ngữ chính xác, dịch được | S5 |
| Chu trình lập trình | soạn → biên dịch → chạy → gỡ lỗi; gỡ lỗi tốn thời gian nhất | S6 |
| Ngôn ngữ | bậc thấp (mã máy, hợp ngữ) và bậc cao (thủ tục, hàm, hướng đối tượng) | S7–S8 |
| Công cụ | trình soạn thảo, trình biên dịch, terminal, debugger; IDE gộp tất cả | S9–S10 |
| Thuật toán | các bước hữu hạn, rõ ràng, có thứ tự, không phụ thuộc máy | S11, S15 |
| Cách biểu diễn | ngôn ngữ tự nhiên, mã giả, lưu đồ | S12 |
| Độ phức tạp | Big-O, tốc độ tăng của thời gian hay bộ nhớ: $O(1)$ … $O(n!)$ | S13 |
| Phương pháp | hiểu bài toán → thuật toán bằng lời → C++ | S14–S28 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **program** (chương trình) | một tập lệnh có thứ tự mà máy tính làm theo |
| **source code** (mã nguồn) | chương trình viết bằng một ngôn ngữ lập trình |
| **machine code** (mã máy) | lệnh dạng 0 và 1, CPU chạy trực tiếp |
| **pseudo-code** (mã giả) | thuật toán viết bằng ngôn ngữ đời thường có cấu trúc |
| **compiler** (trình biên dịch) | công cụ dịch mã nguồn sang mã máy |
| **debug** (gỡ lỗi) | tìm và sửa lỗi |
| **IDE** | một ứng dụng gồm trình soạn thảo, trình biên dịch, terminal và debugger |
| **algorithm** (thuật toán) | một dãy hữu hạn các bước rõ ràng để giải một bài toán |
| **flowchart** (lưu đồ) | sơ đồ các bước và các lựa chọn của thuật toán |
| **Big-O** | ký hiệu cho biết khối lượng công việc tăng nhanh thế nào theo kích thước dữ liệu |
| **variable** (biến) | một chỗ có tên để lưu một giá trị |
| **comment** (chú thích) | ghi chú cho con người mà trình biên dịch bỏ qua |
| **echo** | hiển thị lại dữ liệu vừa nhập để người dùng xác nhận |

## Câu hỏi ôn tập

1. Mã máy, mã giả và mã nguồn là gì? Loại nào được máy tính chạy trực tiếp?
2. Kể bốn bước của chu trình lập trình. Bước nào tốn thời gian nhất?
3. Cho một ví dụ ngôn ngữ cho mỗi nhóm: thủ tục, hàm, hướng đối tượng.
4. Liệt kê các công cụ của một môi trường lập trình. Nêu hai nhược điểm của IDE.
5. Slide 11 nêu ba tính chất nào của thuật toán? Slide 15 nói thuật toán phải làm được ba điều gì?
6. Lần vết thuật toán giai thừa ở slide 12 với N = 4.
7. Sắp xếp các lớp độ phức tạp sau từ tăng chậm nhất tới tăng nhanh nhất: $O(n^2)$, $O(1)$, $O(n!)$, $O(n)$, $O(2^n)$, $O(\log n)$.
8. Bốn bước của thuật toán đổi inch sang milimét là gì?
9. `//` và `/* … */` khác nhau thế nào? Slide 26 cảnh báo lỗi chính tả nào?

> [!question]- Đáp án ngắn
> 1. Mã máy: 0 và 1, máy tính chạy trực tiếp. Mã giả: các bước bằng ngôn ngữ tự nhiên cho con người. Mã nguồn: một ngôn ngữ chính xác, con người đọc được và dịch được sang mã máy (S5).
> 2. Soạn, biên dịch, chạy, gỡ lỗi; gỡ lỗi tốn nhiều thời gian nhất (S6).
> 3. Thủ tục: C (hoặc Fortran, Pascal); hàm: Haskell (hoặc Lisp, F#); hướng đối tượng: C++ (hoặc Java, C#) (S8).
> 4. Trình soạn thảo mã nguồn, trình biên dịch, terminal, debugger (S9). Nhược điểm: tốn bộ nhớ và dung lượng, ít học được kỹ năng cấu hình, cần bản quyền, theo dõi dữ liệu người dùng (S10).
> 5. Hữu hạn bước; không phụ thuộc máy cụ thể; trừu tượng hơn chương trình (S11). Nó phải hoàn thành công việc, rõ ràng và dễ hiểu, và xác định các bước theo thứ tự (S15).
> 6. S = 1 → 4 (N = 3) → 12 (N = 2) → 24 (N = 1); vòng lặp dừng và xuất 24 (S12).
> 7. $O(1)$, $O(\log n)$, $O(n)$, $O(n^2)$, $O(2^n)$, $O(n!)$ (S13).
> 8. Chào người dùng; lấy số inch (nhắc, đọc, echo, xác nhận); đổi bằng mm = 25.4 × inch; hiển thị kết quả và lời chào kết thúc (S19–S21).
> 9. `//` chú thích tới hết dòng; `/* … */` có thể kéo dài nhiều dòng (S23–S24). `endl` kết thúc bằng chữ l thường, không phải số 1 (S26).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 1b (local source)` (*Week 1b: Introduction (cont.)*, slide 1–29), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy và §7 giáo trình.
- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley.

Bài trước: [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms|Bài 1.1]] · Bài sau: [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
