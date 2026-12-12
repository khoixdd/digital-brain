---
title: Bài 2.1 — Nhập xuất chuẩn, Định dạng đầu ra và Tệp văn bản (Standard I/O, Output Formatting, and Text Files)
note_id: programming-and-algorithms-io-formatting-and-text-files
lang: vi
type: article
order: 21
sources:
  - "Programming: weekly slides 2b (local source) (slides 1–41)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 2a0334924602
tags:
  - programming-and-algorithms
  - io
  - formatting
  - fstream
  - text-files
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 2b (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. Các khối **Tìm hiểu thêm (Going further)** là tùy chọn.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật. Mọi bảng nhập/xuất trên slide đều đã được chạy lại và khớp.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Cho tới giờ, chương trình của bạn đọc từ bàn phím và in ra màn hình, và in số theo cách C++ tự chọn. Từ đó nảy ra hai vấn đề. Thứ nhất, kết quả thường khó nhìn: `1.23457` trong khi bạn muốn một mức giá như `1.20`. Thứ hai, mọi thứ bị **quên sạch** khi chương trình kết thúc. Bài này giải quyết cả hai: bạn học cách **định dạng** đầu ra, và cách **lưu dữ liệu vào tệp rồi đọc lại**.

Bài giảng gồm ba phần:

1. luồng (stream) và nhập/xuất chuẩn (S3–S5);
2. định dạng đầu ra: độ chính xác, độ rộng, số 0 ở cuối, dạng cố định (S6–S17);
3. tệp văn bản: ghi, ghi nối, đọc, kết thúc tệp (S18–S39); sau đó là hai bài tập (S40–S41).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]] (`cin`, `cout`, biến) và [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms|Bài 1.1]] (bộ nhớ và lưu trữ).

## 1. Luồng và nhập/xuất chuẩn

### 1.1 Luồng là gì

Dữ liệu chảy theo hướng **thiết bị nhập → chương trình → thiết bị xuất** (S3). **Thiết bị I/O** là phần cứng giao tiếp với chương trình: thiết bị nhập gồm bàn phím, chuột và **tệp**; thiết bị xuất gồm màn hình, máy in và **tệp** (S3).

**Luồng (stream)** là kết nối giữa chương trình và một thiết bị (S3):

- **luồng nhập (input stream)** nối với thiết bị nhập để chương trình **đọc** dữ liệu;
- **luồng xuất (output stream)** nối với thiết bị xuất để chương trình **ghi** kết quả.

> [!note] Bổ sung — Một hình ảnh so sánh
> Hãy nghĩ luồng như một đường ống. Các ký tự chảy qua đó lần lượt từng cái. Chương trình không cần biết đầu kia của ống là bàn phím hay một tệp: nó đọc và ghi theo cùng một cách.

### 1.2 Luồng chuẩn và chuyển hướng

Mọi chương trình đều bắt đầu với các **luồng chuẩn (standard streams)** có sẵn (S4):

| | C (`<stdio.h>`) | C++ (`<iostream>`) |
| --- | --- | --- |
| nhập chuẩn | `stdin` | `std::cin` |
| xuất chuẩn | `stdout` | `std::cout` |
| lỗi chuẩn | `stderr` | `std::cerr` |

Mặc định chúng là bàn phím và màn hình, nhưng có thể được **chuyển hướng (redirect)** sang thiết bị khác (S4). Ví dụ, lệnh sau chạy một chương trình đọc từ `input.txt` thay vì bàn phím và ghi ra `output.txt` thay vì màn hình:

```bash
program.exe < input.txt > output.txt
```

### 1.3 Đọc và ghi trong C++

Cú pháp (S5):

```text
Read:  std::cin >> var1 [>> var2 …];
Write: std::cout << <format> [<< <format> …];
```

Thứ bạn ghi ra có thể là chữ, một biến, hoặc một **ký tự điều khiển (control character)** như `\n` (xuống dòng), `\t` (tab), `\\` (dấu gạch chéo ngược) hay `\"` (dấu nháy kép) (S5). Khác với `printf` của C, C++ **không cần chỉ định kiểu** như `%d`: `cout` tự biết kiểu của thứ nó in (S5).

## 2. Định dạng đầu ra

### 2.1 Các công cụ

Thư viện `<iomanip>` cung cấp (S6):

- **căn lề**: `std::left`, `std::right`, `std::internal`;
- **độ rộng** của mục tiếp theo: `std::setw(n)` hoặc `cout.width(n)`;
- **độ chính xác** của số thực: `std::setprecision(k)` hoặc `cout.precision(k)`;
- C++20 còn có `std::format` (thư viện `<format>`).

### 2.2 Độ chính xác mặc định: 6 chữ số có nghĩa

Mặc định, số thực được hiển thị với **tối đa 6 chữ số có nghĩa**, cộng thêm dấu chấm thập phân và dấu trừ nếu là số âm (S7). **Chữ số có nghĩa (significant digits)** được đếm từ chữ số khác 0 đầu tiên, gộp cả phần trước và sau dấu chấm.

```cpp
float test;
cout << "Please enter a real number";
cin >> test;
cout << test;
```

| Dữ liệu nhập | Kết quả in ra |
| --- | --- |
| 1.23456789 | 1.23457 |
| 10.23456789 | 10.2346 |
| 100.23456789 | 100.235 |
| 1000.23456789 | 1000.23 |
| 100000.23456789 | 100000 |

(S8) Mỗi kết quả có tổng cộng 6 chữ số, đã làm tròn. Ở dòng cuối, 6 chữ số đã dùng hết cho phần trước dấu chấm, nên phần thập phân biến mất.

### 2.3 Thay đổi độ chính xác

`cout.precision(3)` hiển thị 3 chữ số có nghĩa thay vì 6 (S9):

| Dữ liệu nhập | Kết quả với độ chính xác 3 |
| --- | --- |
| 1.23456789 | 1.23 |
| 10.23456789 | 10.2 |
| 100.23456789 | 100 |
| 10000.23456789 | 1e+04 |

(S9) Số cuối cần 5 chữ số trước dấu chấm, nhiều hơn 3, nên C++ chuyển sang **dạng lũy thừa (exponential notation)**: `1e+04` nghĩa là $1 \times 10^4$.

`setprecision` làm đúng việc đó dưới dạng một **manipulator** (bộ điều chỉnh), thứ bạn đặt vào chuỗi `<<`; nó cần `#include <iomanip>`. `cout.precision(3)` và `cout << setprecision(3)` không khác gì nhau (S10). Thiết lập này giữ nguyên cho tới khi bạn đổi nó.

### 2.4 Độ rộng

`cout.width(size)` đặt **độ rộng của trường (field width)**, tức số vị trí ký tự mà mục tiếp theo chiếm; mục đó được chèn thêm khoảng trắng, mặc định ở bên trái (S11). Hai quy tắc (S11):

- nếu mục không vừa, một độ rộng lớn hơn sẽ được dùng, để **không mất thông tin**;
- **độ rộng chỉ áp dụng cho lần xuất tiếp theo**.

```cpp
float test;
cout.precision(4);
cin >> test;
cout.width(10);
cout << test << endl;
cout << test << endl;
```

Với dữ liệu nhập `1.23456789` (S12):

```text
     1.235
1.235
```

Dòng đầu rộng 10 ký tự (5 khoảng trắng + `1.235`); dòng thứ hai không còn độ rộng nữa. `cout << setw(10) << test` là phiên bản dùng manipulator (S13).

### 2.5 Các số 0 ở cuối

Các số 0 ở cuối của số thực bị **bỏ đi** khi hiển thị: dữ liệu `1.2300` được in thành `1.23` (S14). Để giữ chúng, bật `showpoint` (S14–S15):

```cpp
float test;
cout.precision(4);
cout.setf(ios::showpoint);
cin >> test;
cout << test << endl;
cout.unsetf(ios::showpoint); //reset...
cout << test << endl;
```

Với dữ liệu `1.2300`, chương trình in `1.230` (4 chữ số có nghĩa, giữ số 0), rồi `1.23` sau khi `unsetf` tắt tùy chọn đó (S15).

### 2.6 Tiền đồng và xu: dạng cố định

Độ chính xác có **một nghĩa khác** ở dạng **cố định (fixed)** (S16). Sau

```cpp
cout.setf(ios::fixed, ios::floatfield);
cout.precision(2);
```

độ chính xác đếm **số chữ số sau dấu chấm**, và các số 0 được giữ lại. Vì vậy `1.2300` in thành `1.23` và `1.20` in thành `1.20` (S16–S17). Cách viết ngắn hơn (S17):

```cpp
cout << fixed << setprecision(2) << test << endl;
```

Đây là cách thường dùng để in tiền.

> [!example] Bổ sung — Tất cả các bảng trên slide trong một chương trình
> ```cpp
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     float inputs[] = {1.23456789f, 10.23456789f, 100.23456789f, 1000.23456789f, 100000.23456789f};
>
>     cout << "default precision (6):\n";
>     for (float t : inputs) cout << t << '\n';
>
>     cout << "precision(3):\n";
>     cout.precision(3);
>     for (float t : {1.23456789f, 10.23456789f, 100.23456789f, 10000.23456789f}) cout << t << '\n';
>
>     cout << "width(10), then no width:\n";
>     float test = 1.23456789f;
>     cout.precision(4);
>     cout.width(10);
>     cout << test << endl;
>     cout << test << endl;
>
>     cout << "showpoint:\n";
>     test = 1.23f;
>     cout.setf(ios::showpoint);
>     cout << test << endl;
>     cout.unsetf(ios::showpoint);
>     cout << test << endl;
>
>     cout << "fixed with 2 digits after the point:\n";
>     cout << fixed << setprecision(2);
>     cout << 1.23f << '\n' << 1.2f << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> default precision (6):
> 1.23457
> 10.2346
> 100.235
> 1000.23
> 100000
> precision(3):
> 1.23
> 10.2
> 100
> 1e+04
> width(10), then no width:
>      1.235
> 1.235
> showpoint:
> 1.230
> 1.23
> fixed with 2 digits after the point:
> 1.23
> 1.20
> ```
>
> (Vòng lặp `for (… : …)` lặp lại một dòng cho mỗi giá trị; vòng lặp sẽ học ở Bài 3.2.)

> [!question]- Tự kiểm tra
> Các lệnh sau in ra gì? (a) `cout << setprecision(2) << 3.14159;` (b) `cout << fixed << setprecision(2) << 3.14159;` (c) `cout << setw(6) << 42 << 42;`
>
> **Đáp án.** (a) `3.1` (2 chữ số có nghĩa). (b) `3.14` (2 chữ số sau dấu chấm). (c) `    4242`: bốn khoảng trắng và `42` lấp đầy trường 6 ký tự; số `42` thứ hai không có độ rộng.

## 3. Tệp văn bản

### 3.1 Vì sao cần tệp?

Cho tới giờ, dữ liệu nằm trong **bộ nhớ chính** và mọi việc nhập xuất đều qua bàn phím và màn hình (S18). Bộ nhớ chính có hai giới hạn (S19): mỗi lần chạy, chương trình **bắt đầu lại từ đầu**, không nhớ gì về lần chạy trước; và khi tắt máy, mọi thứ trong bộ nhớ chính **biến mất**.

Dữ liệu trong **bộ nhớ phụ (secondary storage)**, tức ổ đĩa, vẫn còn sau khi chương trình kết thúc và sau khi tắt máy, trừ khi ổ đĩa hỏng, nên có thể giữ lâu bao nhiêu tùy ý (S20). Ta lưu nó bằng cách tạo một **tệp (file)**, một tập dữ liệu có tên (S21).

Một **tệp văn bản (text file)** chứa cùng loại dữ liệu bạn thấy trên màn hình: một **dòng ký tự, theo từng dòng**, các dòng cách nhau bằng ký tự xuống dòng `'\n'` (S22). Tệp văn bản có **tên tệp**, thường kết thúc bằng `.txt`, và bạn phải cho biết tên tệp để nối luồng với đúng tệp đó (S24).

### 3.2 Các bước dùng một tệp

Để dùng một tệp văn bản (S23): include thư viện tệp, khai báo các biến luồng để dùng **thay cho** `cin` và `cout`, và gắn mỗi luồng với một tệp.

1. **Include** `<fstream>`, thư viện cho phép đọc và ghi luồng tệp (S25).
2. **Khai báo một biến luồng.** Thật ra `cin` và `cout` cũng chỉ là biến: `cin` có kiểu `istream` (luồng nhập) và `cout` có kiểu `ostream` (luồng xuất) (S26). Với tệp, bạn tự tạo biến của mình (S27–S28):

   ```cpp
   ifstream fin;    // input file stream: for reading from a file
   ofstream fout;   // output file stream: for writing to a file
   ```

3. **Mở tệp**: việc này gắn biến luồng với một tên tệp trong thư mục của bạn (S29). Tên tệp có thể là một hằng, một chuỗi ký tự viết sẵn, hoặc chữ đọc từ người dùng (S29).
4. **Dùng** luồng y như `cin` hay `cout`.
5. **Đóng** tệp khi dùng xong.

### 3.3 Ghi vào tệp

```cpp
#include <fstream>
//do something...
ofstream fout;
fout.open("output.txt");
if (fout) {
  // do something...
}
```

(S30) `if (fout)` kiểm tra tệp có thật sự mở được không.

Mở tệp để ghi **luôn bắt đầu từ đầu tệp, như thể tệp đang trống** (S31). Nếu tệp đã có dữ liệu từ lần chạy trước, dữ liệu đó **mất** ngay khi bạn gọi `open`. Nếu tệp chưa tồn tại, `open` sẽ **tạo** nó (S31).

Để **thêm** vào cuối một tệp đã có, hãy mở nó với `ios::app` (append, ghi nối) (S32):

```cpp
ofstream fout;
fout.open(filename, ios::app);
if (fout) {
   fout << data << endl;
   //...
}
```

Ghi vào `fout` giống như ghi ra `cout`, chỉ khác là dữ liệu đi **vào tệp thay vì lên màn hình** (S33). Khi xong, hãy đóng nó (S33):

```cpp
fout.close();   //parens are necessary!
```

### 3.4 Đọc từ tệp

Việc đọc dùng các bước tương tự (S35): include `<fstream>`, khai báo một `ifstream`, mở tệp, **kiểm tra nó đã mở được**, rồi đọc theo cùng quy tắc như `cin` (S36):

```cpp
fin.open(filename);
if (fin) {
   fin >> some_variable;
   //do something...
}
```

### 3.5 Khi nào dừng: kết thúc tệp

Với bàn phím, bạn có thể hỏi người dùng khi nào xong. Với tệp, bạn dừng ở **cuối tệp (end of file)** (S37). Nhưng "cuối tệp" **không** phải là thứ được ghi trong tệp, cũng không phải thứ bạn đọc được (S37). Thay vào đó, khi một lần đọc **thất bại vì đã tới cuối tệp**, một **cờ kết thúc tệp (end-of-file flag)** được bật, và bạn kiểm tra nó bằng `eof()` (S38):

- `fin.eof()` đúng nếu **lần đọc trước đã thất bại** vì gặp cuối tệp;
- `!fin.eof()` đúng nếu lần đọc trước **không** thất bại vì lý do đó.

Vậy quy trình là: **đọc trước, rồi mới kiểm tra** (S38).

Khi đọc xong, đóng tệp bằng `fin.close();` (S39).

> [!example] Bổ sung — Ghi, ghi nối và đọc lại
> Chương trình này ghi hai điểm số, ghi nối điểm thứ ba, rồi đọc lại tất cả và cộng chúng.
>
> ```cpp
> #include <fstream>
> #include <iostream>
> using namespace std;
>
> int main() {
>     // 1. write: open() starts with an empty file
>     ofstream fout;
>     fout.open("scores.txt");
>     if (fout) {
>         fout << 8 << endl;
>         fout << 9 << endl;
>         fout.close();
>     }
>
>     // 2. append: ios::app keeps what is there and adds at the end
>     fout.open("scores.txt", ios::app);
>     if (fout) {
>         fout << 7 << endl;
>         fout.close();
>     }
>
>     // 3. read until a read fails because of the end of the file
>     ifstream fin;
>     fin.open("scores.txt");
>     if (fin) {
>         int score;
>         int total = 0, count = 0;
>         fin >> score;
>         while (!fin.eof()) {        // the previous read did not hit the end of file
>             total = total + score;
>             count = count + 1;
>             fin >> score;
>         }
>         fin.close();
>         cout << "Read " << count << " scores, total " << total << endl;
>     } else {
>         cout << "Cannot open scores.txt" << endl;
>     }
>     return 0;
> }
> ```
>
> Kết quả (giống nhau ở mọi lần chạy, vì bước 1 làm trống tệp mỗi lần):
>
> ```text
> Read 3 scores, total 24
> ```
>
> Khi đó tệp `scores.txt` chứa:
>
> ```text
> 8
> 9
> 7
> ```
>
> **Lần vết vòng lặp đọc.** Đọc 8 → chưa tới cuối → cộng vào. Đọc 9 → cộng. Đọc 7 → cộng. Lần đọc kế tiếp không còn gì, **thất bại**, và bật cờ kết thúc tệp → vòng lặp dừng. Tổng 8 + 9 + 7 = 24. Để ý là vòng lặp đọc **trước** khi kiểm tra `eof()`, đúng như slide 38 giải thích. (`while` được học ở Bài 3.2.)

> [!warning] Bổ sung — Các lỗi thường gặp với tệp
> - **Mở một tệp đã có mà không dùng `ios::app`** sẽ xóa sạch nó (S31).
> - **Không kiểm tra `if (fin)`**: nếu tên tệp sai, mọi lần đọc đều âm thầm thất bại.
> - **Kiểm tra `eof()` trước khi đọc**: `eof()` chỉ báo về lần đọc **trước đó**, nên kiểm tra nó trước sẽ khiến vòng lặp xử lý giá trị cuối hai lần hoặc đọc phải rác.
> - **Dấu nháy cong**: slide 30 ghi `”output.txt"` với dấu nháy mở là dấu nháy cong; C++ cần dấu nháy thẳng `"output.txt"`.

> [!question]- Tự kiểm tra
> Một chương trình mở `log.txt` bằng `fout.open("log.txt");` và ghi một dòng. Nó được chạy ba lần. `log.txt` có bao nhiêu dòng? Nếu dùng `ios::app` thì sao?
>
> **Đáp án.** 1 dòng: mỗi lần `open` không có `ios::app` đều làm trống tệp (S31). Với `ios::app` thì có 3 dòng, mỗi lần chạy một dòng (S32).

## 4. Bài tập

**Bài tập 1** (S40). Viết chương trình tính **chỉ số khối cơ thể (BMI)**: đọc cân nặng theo kilôgam và chiều cao theo mét, rồi in BMI với **2 chữ số sau dấu chấm**. $\text{BMI} = \dfrac{\text{weight (kg)}}{\text{height (m)}^2}$.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> ```cpp
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     double weight, height;
>     cout << "Weight (kg): ";
>     cin >> weight;
>     cout << "Height (m): ";
>     cin >> height;
>
>     double bmi = weight / (height * height);
>
>     cout << fixed << setprecision(2);
>     cout << "BMI = " << bmi << endl;
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `60` và `1.70`:
>
> ```text
> Weight (kg): Height (m): BMI = 20.76
> ```
>
> Kiểm tra: 1.70² = 2.89 và 60 / 2.89 = 20.761…, được `fixed` với 2 chữ số in thành 20.76.

**Bài tập 2** (S41). **Mã hóa Caesar**: Julius Caesar mã hóa thư bằng cách dịch mỗi chữ cái đi 3 vị trí trong bảng chữ cái, nên `A` thành `D` và `X` thành `A`. Viết chương trình đọc một chữ cái in hoa `A`–`Z` và số bước dịch, rồi in ra chữ cái đã mã hóa.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> **Ý tưởng.** Đổi chữ cái thành vị trí 0–25 (`letter - 'A'`, dùng mã ASCII ở Bài 1.1), cộng số bước dịch, quay vòng bằng `% 26`, rồi đổi vị trí trở lại thành chữ cái.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     char letter;
>     int shift;
>     cout << "Upper-case letter and shift: ";
>     cin >> letter >> shift;
>
>     int position = letter - 'A';                 // 'A' -> 0, 'B' -> 1, ..., 'Z' -> 25
>     int newPosition = (position + shift) % 26;   // wrap around after 'Z'
>     char encrypted = 'A' + newPosition;
>
>     cout << "Encrypted: " << encrypted << endl;
>     return 0;
> }
> ```
>
> Chạy với các dữ liệu nhập `A 3`, `X 3`, `Z 1` và `M 13`:
>
> ```text
> Upper-case letter and shift: Encrypted: D
> Upper-case letter and shift: Encrypted: A
> Upper-case letter and shift: Encrypted: A
> Upper-case letter and shift: Encrypted: Z
> ```
>
> Lần vết với `X 3`: vị trí 23; 23 + 3 = 26; 26 % 26 = 0; `'A' + 0` = `A`. (Phiên bản này giả định số bước dịch từ 0 trở lên.)

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Dự đoán kết quả định dạng**: độ chính xác mặc định (6 chữ số có nghĩa), `setprecision`, `fixed`, `showpoint`, `setw` (S7–S17).
> - **Hai nghĩa của độ chính xác**: chữ số có nghĩa, và chữ số sau dấu chấm khi dùng `fixed` (S16).
> - **Độ rộng chỉ áp dụng cho mục kế tiếp**; độ chính xác thì giữ nguyên (S11).
> - **Các bước ghi và đọc tệp văn bản**: `#include <fstream>`, khai báo, `open`, kiểm tra, dùng, `close` (S25–S39).
> - **`open` xóa tệp trừ khi dùng `ios::app`** (S31–S32).
> - **Vòng lặp đọc tới cuối tệp**: đọc trước, rồi mới kiểm tra `eof()` (S37–S38).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Độ chính xác có hai nghĩa.** Bình thường nó đếm **chữ số có nghĩa**; với `fixed` nó đếm **chữ số sau dấu chấm** (S7, S16).
- **Độ rộng chỉ áp dụng cho một mục**; độ chính xác và `fixed` giữ nguyên cho tới khi bị đổi (S11, S10).
- **`precision(3)` và `setprecision(3)`**: không khác nhau (S10).
- **Mở tệp sẽ xóa nó** trừ khi bạn dùng `ios::app` (S31–S32).
- **Cuối tệp không phải một ký tự trong tệp**; nó là một cờ được bật khi một lần đọc thất bại (S37–S38).
- **`cin` và `cout` là biến** có kiểu `istream` và `ostream`; luồng tệp là biến có kiểu `ifstream` và `ofstream` (S26–S27).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Luồng | kết nối giữa chương trình và một thiết bị | S3 |
| Luồng chuẩn | `cin`, `cout`, `cerr`; chuyển hướng bằng `< file` và `> file` | S4 |
| Đọc / ghi | `cin >> a >> b;` / `cout << "x = " << x << '\n';` | S5 |
| Độ chính xác mặc định | 6 chữ số có nghĩa | S7–S8 |
| Độ chính xác | `cout.precision(3)` hoặc `cout << setprecision(3)` | S9–S10 |
| Độ rộng | `cout.width(10)` hoặc `setw(10)`; chỉ cho mục kế tiếp | S11–S13 |
| Số 0 ở cuối | `cout.setf(ios::showpoint)` | S14–S15 |
| Định dạng tiền | `cout << fixed << setprecision(2)` | S16–S17 |
| Tệp | `#include <fstream>`; `ifstream fin;` `ofstream fout;` | S25–S28 |
| Ghi / ghi nối | `fout.open("f.txt");` / `fout.open("f.txt", ios::app);` | S30–S32 |
| Đọc tới cuối | đọc, rồi kiểm tra `fin.eof()` | S36–S38 |
| Đóng | `fin.close();` `fout.close();` | S33, S39 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **stream** (luồng) | kết nối mà dữ liệu chảy qua giữa chương trình và thiết bị |
| **standard input / output / error** (nhập / xuất / lỗi chuẩn) | các luồng có sẵn khi chương trình bắt đầu: `cin`, `cout`, `cerr` |
| **redirection** (chuyển hướng) | cho luồng chuẩn dùng một tệp thay vì bàn phím hay màn hình |
| **control character** (ký tự điều khiển) | ký tự đặc biệt viết với `\`, như `\n` hay `\t` |
| **manipulator** | thứ đặt vào chuỗi `<<` để đổi định dạng, như `setw` |
| **significant digits** (chữ số có nghĩa) | các chữ số đếm từ chữ số khác 0 đầu tiên |
| **precision** (độ chính xác) | số chữ số được hiển thị (có nghĩa, hoặc sau dấu chấm khi dùng `fixed`) |
| **field width** (độ rộng trường) | số vị trí ký tự mà lần xuất tiếp theo chiếm |
| **fixed notation** (dạng cố định) | dạng thập phân thông thường với số chữ số sau dấu chấm định sẵn |
| **exponential notation** (dạng lũy thừa) | số viết như `1e+04`, nghĩa là $1 \times 10^4$ |
| **text file** (tệp văn bản) | tệp gồm các ký tự, chia thành dòng |
| **`ifstream` / `ofstream`** | các kiểu để đọc từ / ghi vào một tệp |
| **append** (ghi nối) | thêm vào cuối tệp mà không xóa nó |
| **end-of-file flag** (cờ kết thúc tệp) | dấu hiệu được bật khi một lần đọc thất bại vì tệp đã hết |

## Câu hỏi ôn tập

1. Luồng là gì? Kể ba luồng chuẩn của C++.
2. `program.exe < input.txt > output.txt` làm gì?
3. Với thiết lập mặc định, `cout` in gì cho 100.23456789? Cho 100000.23456789?
4. `cout.precision(3)` in gì cho 10000.23456789, và vì sao?
5. Giải thích kết quả của ví dụ độ rộng ở slide 12.
6. Làm sao in 1.2 thành `1.20`?
7. Liệt kê các bước ghi vào một tệp văn bản. Chuyện gì xảy ra với một tệp đã có khi bạn mở nó?
8. Làm sao thêm vào tệp mà không xóa nó?
9. `fin.eof()` cho bạn biết chính xác điều gì? Vì sao phải đọc trước khi kiểm tra nó?

> [!question]- Đáp án ngắn
> 1. Một kết nối giữa chương trình và một thiết bị (S3). `cin`, `cout`, `cerr` (S4).
> 2. Chương trình đọc nhập chuẩn từ `input.txt` và ghi xuất chuẩn vào `output.txt` (S4).
> 3. `100.235` và `100000`: 6 chữ số có nghĩa (S8).
> 4. `1e+04`: số đó cần hơn 3 chữ số trước dấu chấm, nên dạng lũy thừa được dùng (S9).
> 5. `width(10)` chèn thêm khoảng trắng để `1.235` thành 10 ký tự, nên dòng đầu có 5 khoảng trắng phía trước; độ rộng chỉ áp dụng cho lần xuất đó, nên dòng thứ hai không có (S11–S12).
> 6. `cout << fixed << setprecision(2) << 1.2;` (S16–S17).
> 7. Include `<fstream>`, khai báo `ofstream fout;`, `fout.open("name.txt");`, kiểm tra `if (fout)`, ghi bằng `<<`, `fout.close();` (S25–S33). Nội dung cũ của nó bị xóa (S31).
> 8. Mở nó với `ios::app` (S32).
> 9. Lần đọc **trước đó** có thất bại vì đã tới cuối tệp hay không (S38). Vì nó mô tả lần đọc trước, bạn phải đọc trước rồi mới kiểm tra.

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 2b (local source)` (*Week 2b: Input, Output & Text file*, slide 1–41), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, 6th ed., §6.8 (nhập xuất tệp đơn giản) và chương 17.

Bài trước: [[vi/Library/programming-and-algorithms/values-types-and-representation|Chủ đề 1]] · Bài sau: [[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
