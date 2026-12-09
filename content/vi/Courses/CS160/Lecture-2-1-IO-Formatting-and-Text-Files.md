---
title: "Bài 2.1 — Nhập xuất chuẩn, Định dạng đầu ra và Tệp văn bản (Standard I/O, Output Formatting, and Text Files)"
note_id: cs160-lecture-2-1
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "2.1"
order: 21
sources:
  - "CS160_Week2b.pdf (slides 1–41)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "f1b3ea1db9c7"
tags: [cs160, io, formatting, fstream, text-files, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week2b.pdf` (41 slide). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối và mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, code minh họa, phân tích trường hợp biên và mô phỏng Python được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3]]: cấu trúc chương trình C++, biến, kiểu dữ liệu cơ bản và nhập/xuất bước đầu với `cin`/`cout`.

## Tổng quan

Bài giảng này tương ứng với Chủ đề 2 trong kế hoạch giảng dạy của CS160 (*"Inputs & Outputs: Formatting & Text file"*, đề cương §5; suy luận từ tiêu đề bộ slide `Week 2b: Input, Output & Text file`, **S1**). Sau khi giới thiệu cách chương trình trao đổi dữ liệu với thiết bị ngoài thông qua **stream** (luồng), bài giảng trình bày ba nội dung chính (**S2**):

1. **Nhập và xuất chuẩn (standard input and output)** — các luồng định sẵn (`std::cin`, `std::cout`, `std::cerr`), chuyển hướng luồng từ dòng lệnh (redirection), và cú pháp đọc/ghi trong C++.
2. **Định dạng đầu ra (output formatting)** — điều chỉnh số chữ số có nghĩa (significant digits), độ rộng trường (field width), căn lề (alignment), số 0 tận cùng (`showpoint`), và dạng dấu phẩy tĩnh (`fixed`) bằng hàm thành viên của luồng hoặc các manipulator trong `<iomanip>`.
3. **Tệp văn bản ngoài (external text files)** — lưu trữ dữ liệu bền vững ngoài bộ nhớ chính bằng cách gắn các đối tượng `ifstream` và `ofstream` (`<fstream>`) vào tệp `.txt` để ghi, ghi nối (append) và đọc cho tới cuối tệp (`eof()`).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích I/O stream là gì và nhận diện ba luồng chuẩn trong C và C++;
- chuyển hướng luồng nhập chuẩn và luồng xuất chuẩn từ dòng lệnh;
- định dạng số thực dấu phẩy động và độ rộng cột bằng `precision`/`setprecision`, `width`/`setw`, `ios::showpoint` và `ios::fixed`/`fixed`;
- phân biệt bộ nhớ chính tạm thời với bộ nhớ thứ cấp bền vững và mô tả cấu trúc của một text file;
- khai báo, mở (ghi đè hoặc ghi nối với `ios::app`), kiểm tra, đọc/ghi và đóng các luồng `ifstream` và `ofstream`;
- phát hiện cuối tệp (EOF) một cách an toàn khi đọc text file và tránh bẫy vòng lặp `eof()` thường gặp.

## 1. Luồng nhập và xuất chuẩn

### 1.1 Thiết bị I/O và luồng (stream)

Một chương trình nằm giữa phần cứng nhập và phần cứng xuất trong tuyến xử lý dữ liệu **(S3)**:

$$\text{Input device} \longrightarrow \text{Program / Application} \longrightarrow \text{Output device}$$

- **Thiết bị I/O (I/O device)** là phần cứng giao tiếp với chương trình **(S3)**:
  - *Thiết bị nhập (input devices)*: bàn phím (keyboard), chuột (mouse), tệp (file), v.v.
  - *Thiết bị xuất (output devices)*: màn hình (screen), máy in (printer), tệp (file), v.v.
- **Luồng (stream)** là kết nối logic giữa chương trình và các thiết bị I/O **(S3)**:
  - **luồng nhập (input stream)** kết nối tới thiết bị nhập để đọc dữ liệu vào chương trình;
  - **luồng xuất (output stream)** kết nối tới thiết bị xuất để ghi kết quả ra ngoài chương trình.

### 1.2 Các luồng chuẩn và chuyển hướng luồng

Mỗi chương trình đều có sẵn ba **luồng chuẩn (standard streams)** được định nghĩa trước **(S4)**:

| Vai trò | C (`<stdio.h>`) | C++ (`<iostream>`) | Thiết bị terminal mặc định |
| --- | --- | --- | --- |
| Nhập chuẩn (`#0`) | `stdin` | `std::cin` | Bàn phím (Keyboard) |
| Xuất chuẩn (`#1`) | `stdout` | `std::cout` | Màn hình (Display) |
| Lỗi chuẩn (`#2`) | `stderr` | `std::cerr` | Màn hình (Display) |

Mặc định, các luồng này được gắn với text terminal **(S4)**:

```mermaid
flowchart LR
    subgraph Terminal["Text terminal"]
        K["Keyboard"]
        D["Display"]
    end
    P(("Program"))
    K -- "#0 stdin" --> P
    P -- "#1 stdout" --> D
    P -- "#2 stderr" --> D
```

Các luồng chuẩn có thể được dùng với thiết bị terminal mặc định hoặc được **chuyển hướng (redirect)** sang thiết bị hay tệp khác ngay tại dấu nhắc lệnh **(S4)**:

```bash
program.exe < input.txt > output.txt
```

Ở đây `< input.txt` cấp dữ liệu cho `stdin`/`std::cin` từ `input.txt`, còn `> output.txt` gửi `stdout`/`std::cout` vào `output.txt` mà không cần sửa một dòng mã nguồn C++ nào.

> [!note] Bổ sung (Supplementary) — tại sao `stderr` (`#2`) tách riêng khỏi `stdout` (`#1`)
> Vì `std::cerr` ghi ra bộ mô tả `#2` thay vì `#1`, khi bạn chuyển hướng `stdout` bằng `> output.txt`, các thông báo lỗi vẫn hiển thị trên màn hình terminal thay vì bị trộn lẫn vào tệp kết quả bình thường của chương trình.

### 1.3 Đọc và ghi trong C++

Trong C++, thao tác nhập và xuất dùng toán tử trích xuất (`>>`) và chèn (`<<`) **(S5)**:

- **Cú pháp đọc:** `std::cin >> var1 [>> var2 ...];`
- **Cú pháp ghi:** `std::cout << <format> [<< <format> ...];`

Nội dung gửi tới `std::cout` có thể là chuỗi văn bản, biến, hoặc **ký tự điều khiển / ký tự thoát (control characters)** như `\n` (xuống dòng), `\t` (tab), `\\` (dấu gạch chéo ngược), `\"` (dấu ngoặc kép) **(S5)**. Khác với `printf`/`scanf` trong C, C++ **không cần chuỗi định dạng kiểu tường minh** (như `%d` hay `%f`) vì `>>` và `<<` tự thích ứng theo kiểu của từng biến **(S5)**.

## 2. Định dạng đầu ra và đầu vào

### 2.1 Tổng quan về `<iomanip>` và `<format>`

Thư viện `<iomanip>` cung cấp các manipulator điều khiển hình thức đầu ra, song song với các hàm thành viên trên `cout` **(S6)**:

- **Căn lề (alignment):** `std::left`, `std::right`, `std::internal`
- **Độ rộng ghi (write width):** `std::setw(n)` hoặc `cout.width(n)`
- **Độ chính xác số thực (float precision):** `std::setprecision(k)` hoặc `cout.precision(k)`
- **Định dạng C++20:** `std::format(<format>)` từ thư viện `<format>` **(S6)**

> [!note] Bổ sung (Supplementary) — manipulator giữ trạng thái (sticky) vs. dùng một lần và căn lề
> Phần lớn các cờ định dạng và thiết lập `precision` có tính **giữ trạng thái (sticky)**: sau khi đặt, chúng có hiệu lực cho mọi lần xuất tiếp theo trên luồng đó cho tới khi được đổi hoặc hủy. Riêng **độ rộng trường (width)** (`setw(n)` / `cout.width(n)`) là ngoại lệ quan trọng — nó chỉ áp dụng cho **đúng một phép xuất kế tiếp** rồi lập tức đặt lại về `0`.
>
> Slide 6 liệt kê ba manipulator căn lề (`std::left`, `std::right`, `std::internal`). Khi độ rộng trường lớn hơn độ dài giá trị cần in:
> - `std::right` (mặc định cho số và chuỗi) đặt khoảng trắng đệm ở **bên trái**;
> - `std::left` đặt khoảng trắng đệm ở **bên phải**;
> - `std::internal` đặt khoảng trắng đệm **ở giữa** dấu âm/dương (hoặc tiền tố cơ số) và các chữ số.
>
> Đã kiểm chứng với `g++ -std=c++17`:
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> using namespace std;
>
> int main() {
>     cout << '[' << setw(8) << right    << -42 << "]\n"; // [     -42]
>     cout << '[' << setw(8) << left     << -42 << "]\n"; // [-42     ]
>     cout << '[' << setw(8) << internal << -42 << "]\n"; // [-     42]
>     return 0;
> }
> ```

### 2.2 Độ chính xác dấu phẩy động (floating-point precision)

Mặc định trong C++, số thực được hiển thị với **tối đa 6 chữ số**, cộng thêm dấu thập phân — tức là **6 chữ số có nghĩa (significant digits)** bên cạnh dấu thập phân và dấu âm nếu số âm **(S7)**.

Xét đoạn chương trình minh họa độ chính xác mặc định trên **S8**:

```cpp
float test;
cout << "Please enter a real number";
cin >> test;
cout << test;
```

| Đầu vào **(S8)** | Kết quả xuất **(S8)** | Số chữ số có nghĩa hiển thị |
| --- | --- | --- |
| `1.23456789` | `1.23457` | 6 (`1`, `2`, `3`, `4`, `5`, `7` — làm tròn) |
| `10.23456789` | `10.2346` | 6 |
| `100.23456789` | `100.235` | 6 |
| `1000.23456789` | `1000.23` | 6 |
| `100000.23456789` | `100000` | 6 (bỏ phần thập phân) |

Ta có thể đổi độ chính xác sang 3 bằng hàm thành viên `cout.precision(3);` **(S9)**:

```cpp
float test;
cout << "Please enter a real number";
cout.precision(3); // 3 instead of 6 !!!
cin >> test;
cout << test << endl;
```

| Đầu vào **(S9)** | Kết quả xuất (`precision(3)`) **(S9)** | Ghi chú |
| --- | --- | --- |
| `1.23456789` | `1.23` | 3 chữ số có nghĩa |
| `10.23456789` | `10.2` | 3 chữ số có nghĩa |
| `100.23456789` | `100` | 3 chữ số có nghĩa |
| `10000.23456789` | `1e+04` | Ký hiệu mũ ($1 \times 10^4$) |

Tương đương, ta có thể `#include <iomanip>` và chèn trực tiếp manipulator `setprecision(3)` vào chuỗi `cout` **(S10)**:

```cpp
#include <iomanip>
float test;
cout << "Please enter a real number";
cin >> test;
cout << setprecision(3) << test << endl;
```

**Không có sự khác biệt hành vi** giữa việc gọi `cout.precision(3)` và viết `cout << setprecision(3)` **(S10)**.

> [!note] Bổ sung (Supplementary) — tại sao `10000.23456789` chuyển thành `1e+04` ở precision 3
> Ở chế độ mặc định (khi chưa bật `fixed` hay `scientific`), C++ hiển thị tối đa $p$ chữ số **có nghĩa**. Vì `10000.23456789` cần tới 5 chữ số chỉ riêng cho phần nguyên (`10000`), nó không thể biểu diễn ở dạng thập phân thường với chỉ $p = 3$ chữ số có nghĩa mà vẫn giữ đúng độ lớn — nên luồng tự động chuyển sang **ký hiệu khoa học / ký hiệu mũ** (`1e+04`). Ngoài ra, kiểu `float` (chuẩn đơn IEEE 754, ~7 chữ số thập phân) đã làm tròn giá trị ngay khi nhập; toàn bộ kết quả trên slide đều khớp khi chạy thực tế bằng `g++ -std=c++17`.

### 2.3 Độ rộng trường (field width)

Độ rộng trường quy định số ký tự tối thiểu dành cho một giá trị xuất thông qua `cout.width(size);` **(S11)**:

- Nếu giá trị cần in không vừa trong `size` ký tự, **độ rộng lớn hơn sẽ được tự động sử dụng** để tránh mất mát thông tin **(S11)**.
- **Quan trọng:** Độ rộng chỉ có hiệu lực cho **đúng phép xuất kế tiếp** **(S11)**.

Ví dụ với `cout.width(10);` **(S12)**:

```cpp
float test;
cout.precision(4);
cin >> test;
cout.width(10);
cout << test << endl;
cout << test << endl;
```

Với đầu vào `1.23456789`, dòng đầu in `     1.235` (5 khoảng trắng đầu + 5 ký tự = 10 ký tự, căn phải) và dòng thứ hai in `1.235` không có khoảng đệm vì độ rộng đã đặt lại sau phép xuất đầu tiên **(S12)**:

```text
     1.235
1.235
```

Dùng `<iomanip>`, `setw(10)` thực hiện chính xác cùng hành vi đó ngay trong biểu thức `<<` **(S13)**:

```cpp
#include <iomanip>

float test;
cout.precision(4);
cin >> test;
cout << setw(10) << test << endl;
cout << test << endl;
```

### 2.4 Số 0 tận cùng: `showpoint`

Mặc định, các chữ số `0` ở cuối phần thập phân của số thực bị lược bỏ khi hiển thị — ví dụ, `1.2300` được in thành `1.23` ngay cả khi độ chính xác từ 3 trở lên **(S14)**.

Để giữ lại các số 0 tận cùng (và luôn hiển thị dấu thập phân), ta bật cờ định dạng `ios::showpoint` bằng `cout.setf(ios::showpoint);`, và tắt đi bằng `cout.unsetf(ios::showpoint);` **(S14–S15)**:

```cpp
float test;
cout.precision(4);
cout.setf(ios::showpoint);
cin >> test;
cout << test << endl;
cout.unsetf(ios::showpoint); // reset...
cout << test << endl;
```

Với đầu vào `1.2300`, lệnh `cout` đầu tiên xuất `1.230` (4 chữ số có nghĩa bao gồm số 0 cuối), và sau `unsetf(ios::showpoint)`, lệnh `cout` thứ hai xuất `1.23` **(S15)**.

### 2.5 Ký hiệu dấu phẩy tĩnh: `fixed`

Khi định dạng tiền tệ ("đô-la và xu") hoặc bảng số cố định chữ số thập phân, ta muốn `precision` đếm số chữ số **sau dấu thập phân** thay vì tổng số chữ số có nghĩa **(S16)**. Việc bật cờ `ios::fixed` trong `ios::floatfield` chuyển `precision` sang ý nghĩa này **(S16)**:

```cpp
cout.setf(ios::fixed, ios::floatfield);
cout.precision(2);
cout << test << endl;
```

| Đầu vào **(S16–S17)** | Kết quả xuất (`fixed`, precision `2`) **(S16–S17)** |
| --- | --- |
| `1.2300` | `1.23` |
| `1.20` | `1.20` |

Dùng manipulator, cách viết ngắn gọn là **(S17)**:

```cpp
cout << fixed << setprecision(2) << test << endl;
```

Lưu ý rằng ở chế độ `fixed`, các chữ số `0` sau dấu thập phân (như `.20`) tự động được giữ lại đủ theo số chữ số đã chỉ định **(S16–S17)**.

## 3. Tệp văn bản ngoài (external text files)

### 3.1 Bộ nhớ chính và bộ nhớ thứ cấp

Cho tới đây, các chương trình chỉ lưu biến trong **bộ nhớ chính (main memory)** và giao tiếp qua thiết bị nhập chuẩn (bàn phím) và xuất chuẩn (màn hình terminal) **(S18)**. Có một khác biệt lớn giữa bộ nhớ chính và bộ nhớ thứ cấp **(S19–S20)**:

- **Bộ nhớ chính (RAM)** là tạm thời và dễ bay hơi: mỗi lần chạy lại chương trình, giá trị các biến bị mất và chương trình bắt đầu lại từ đầu; khi tắt máy tính, toàn bộ dữ liệu trong bộ nhớ chính biến mất **(S19)**.
- **Bộ nhớ thứ cấp (secondary storage)** (đĩa cứng, SSD) lưu dữ liệu bền vững: dữ liệu ghi vào **tệp (file)** không mất đi khi chương trình kết thúc và vẫn còn ngay cả khi tắt nguồn (trừ trường hợp hỏng đĩa), nên có thể dùng để truy cập lại ở những lần chạy sau lâu dài tùy ý **(S20)**.

Ta tổ chức lưu dữ liệu trên bộ nhớ thứ cấp bằng cách tạo các **tệp** có tên nằm trong thư mục trên đĩa; cùng với nhập/xuất chuẩn, **text file (tệp văn bản)** được dùng để đọc và ghi dữ liệu **(S21)**.

### 3.2 Tệp văn bản là gì?

Một **text file** chứa cùng loại dữ liệu ký tự mà ta vẫn thấy trên màn hình terminal **(S22)**:

- Đó là một **luồng ký tự (stream of characters)**, tổ chức **từng dòng một (line by line)** **(S22)**.
- Các dòng được ngăn cách bởi ký tự xuống dòng (`'\n'`), qua đó xác định số ký tự trên mỗi dòng và số dòng trong tệp **(S22)**.
- Mỗi tệp có một **tên tệp (filename)** trong thư mục, thường mang phần mở rộng `.txt` cho văn bản thuần **(S24)**.

Để sử dụng text file trong C++, ta cần **(S23–S24)**:

1. nạp thêm thư viện hàm I/O tệp;
2. khai báo các biến luồng nhập/xuất dùng thay cho `cin` và `cout`;
3. gắn từng biến luồng vào đúng tên tệp trong thư mục.

### 3.3 Luồng tệp trong `<fstream>`

Bước 1 là nạp tệp tiêu đề `<fstream>`, thư viện cung cấp khả năng đọc từ và ghi ra các luồng tệp **(S25)**:

```cpp
#include <fstream>
```

Về bản chất, bản thân `cin` và `cout` cũng chỉ là các biến luồng định sẵn **(S26)**:

| Chiều dữ liệu | Vai trò | Luồng chuẩn (`<iostream>`) | Luồng tệp (`<fstream>`) |
| --- | --- | --- | --- |
| Nhập (input) | Đọc dữ liệu vào chương trình | `cin` (kiểu `istream`) **(S26)** | vd. `fin` (kiểu `ifstream`) **(S27–S28)** |
| Xuất (output) | Ghi dữ liệu ra ngoài chương trình | `cout` (kiểu `ostream`) **(S26)** | vd. `fout` (kiểu `ofstream`) **(S27–S28)** |

Bước 2 là khai báo các biến luồng tệp của riêng mình **(S27–S28)**:

```cpp
ifstream fin;   // input file stream (for reading)
ofstream fout;  // output file stream (for writing)
```

Bước 3 là gắn biến luồng vào tệp tương ứng bằng cách **mở tệp (open)** **(S29)**. Tên tệp truyền vào `open(...)` có thể là hằng số, chuỗi ký tự hằng (ví dụ `"output.txt"`), hoặc mảng ký tự đọc từ nhập chuẩn **(S29)**.

### 3.4 Mở, ghi, ghi nối và đóng tệp xuất

Để mở một text file phục vụ ghi dữ liệu và kiểm tra xem tệp đã mở thành công chưa **(S30)**:

```cpp
#include <fstream>
// do something...
ofstream fout;
fout.open("output.txt");
if (fout) {
    // do something...
}
```

**Hành vi quan trọng của `open` mặc định (S31):**

- Gọi `fout.open("output.txt")` luôn mở tệp để ghi từ đầu, như một **tờ giấy trắng** hay màn hình trống **(S31)**.
- Nếu trước đó đã có dữ liệu trong tệp này, **dữ liệu cũ bị mất (ghi đè / xóa trắng) ngay lập tức** khi hàm `open` được gọi **(S31)**.
- Nếu tệp chưa từng tồn tại, `open` sẽ **tạo tệp mới** cho chương trình **(S31)**.

**Ghi nối (append) thay vì ghi đè (S32):** Để giữ nguyên nội dung cũ và ghi thêm dữ liệu vào cuối tệp, truyền thêm `ios::app` làm tham số thứ hai cho `open`:

```cpp
ofstream fout;
fout.open(filename, ios::app);
if (fout) {
    fout << data << endl;
    // ...
}
```

Sau khi mở, việc dùng `fout` giống hệt `cout` — chỉ khác là đầu ra được lưu vào tệp thay vì hiện trên terminal **(S33)**. Khi ghi xong, luôn đóng tệp đang mở **(S33)**:

```cpp
fout.close(); // parens are necessary!
```

### 3.5 Đọc từ tệp văn bản và cuối tệp (EOF)

Đọc dữ liệu từ text file cũng đi qua ba bước tương tự như ghi tệp **(S35–S36)**:

1. Nạp `#include <fstream>` **(S35)**.
2. Khai báo biến kiểu `ifstream`, ví dụ `ifstream fin;` **(S35)**.
3. Mở tệp, kiểm tra `if (fin)` xem mở có thành công không, rồi đọc bằng `fin >> some_variable;` theo đúng các quy tắc như khi đọc từ `cin` **(S36)**.

**Khi nào thì dừng đọc? (S37–S38)**

Khi đọc từ bàn phím, ta có thể hỏi người dùng khi nào họ nhập xong; nhưng với tệp, chương trình dừng bằng cách cảm nhận **cuối tệp (end of file — EOF)** **(S37)**:

- "End of file" **không** phải một ký hiệu hay dữ liệu được ghi vào trong tệp, cũng không phải thứ mà chương trình thực sự "đọc" được **(S37)**.
- Thay vào đó, khi một thao tác đọc thất bại vì đã chạm tới cuối tệp, một **cờ báo cuối tệp (end-of-file flag)** được bật lên **(S38)**.
- Ta kiểm tra cờ này qua hàm `fin.eof()` **(S38)**:
  - `fin.eof()` trả về `true` nếu phép đọc trước đó thất bại do gặp cuối tệp;
  - `!fin.eof()` trả về `true` nếu phép đọc trước đó không thất bại do cuối tệp.

Khi đọc xong tệp, đóng luồng lại **(S39)**:

```cpp
fin.close(); // parens are necessary!
```

> [!warning] Bổ sung (Supplementary) — bẫy `while (!fin.eof())` và vòng lặp chuẩn `while (fin >> x)`
> Người mới học thường viết `while (!fin.eof()) { fin >> x; ... }`. Cách viết này mắc một lỗi lệch một bước kinh điển: sau khi đọc xong phần tử **cuối cùng** trong `"10 20 30\n"`, ký tự `'\n'` phía sau vẫn chưa được tiêu thụ nên `fin.eof()` vẫn là `false`! Vòng lặp chạy thêm một lần nữa, `fin >> x` thất bại ở EOF (giữ nguyên giá trị `x = 30`), và thân vòng lặp xử lý `30` **lần thứ hai**.
>
> **Cách viết chuẩn mực trong C++:** đặt chính phép trích xuất làm điều kiện vòng lặp — `while (fin >> x)`. Biểu thức `fin >> x` chỉ đúng (`true`) khi việc đọc `x` thực sự thành công, và lập tức sai (`false`) ngay khi gặp EOF hoặc dữ liệu không hợp lệ.
>
> Đã kiểm chứng với `g++ -std=c++17` trên tệp chứa `"10 20 30\n"`:
>
> ```text
> while (!fin.eof()): 10 20 30 30
> while (fin >> x):   10 20 30
> ```

> [!example] Bổ sung (Supplementary) — quy trình đầy đủ ghi, ghi nối và đọc tệp trong C++
> Chương trình độc lập dưới đây tạo một text file, ghi nối thêm bản ghi thứ ba bằng `ios::app`, rồi đọc lại toàn bộ bằng `while (fin >> name >> score)` kết hợp định dạng `<iomanip>`. Đã biên dịch và kiểm chứng với `g++ -std=c++17`:
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> #include <fstream>
> #include <string>
> using namespace std;
>
> int main() {
>     const char* path = "scores.txt";
>
>     // 1. Write (creates or overwrites)
>     ofstream fout;
>     fout.open(path);
>     if (fout) {
>         fout << "Alice 9.5\n";
>         fout << "Bob 8.25\n";
>         fout.close();
>     }
>
>     // 2. Append
>     ofstream fapp;
>     fapp.open(path, ios::app);
>     if (fapp) {
>         fapp << "Carol 7.75\n";
>         fapp.close();
>     }
>
>     // 3. Read until failure (idiomatic EOF loop)
>     ifstream fin;
>     fin.open(path);
>     if (fin) {
>         string name;
>         double score;
>         cout << fixed << setprecision(2);
>         while (fin >> name >> score) {
>             cout << left << setw(8) << name << right << setw(6) << score << '\n';
>         }
>         fin.close();
>     }
>     return 0;
> }
> ```
>
> Kết quả xuất:
>
> ```text
> Alice     9.50
> Bob       8.25
> Carol     7.75
> ```

## 4. Bài tập trên lớp

### 4.1 Bài tập 1: Chỉ số khối cơ thể (BMI)

Viết chương trình C/C++ tính chỉ số khối cơ thể BMI (Body Mass Index) **(S40)**:

- Nhập cân nặng (kg) và chiều cao (m).
- Tính và in ra BMI với **2 chữ số sau dấu thập phân**.
- Công thức: $\text{BMI} = \dfrac{\text{weight (kg)}}{(\text{height (m)})^2}$ **(S40)**.

> [!example]- Bổ sung (Supplementary) — Lời giải mẫu (Bài tập 1)
> Dùng `fixed << setprecision(2)` trong `<iomanip>` để `setprecision(2)` áp dụng đúng cho 2 chữ số sau dấu thập phân (ví dụ cân nặng `65.0` kg, chiều cao `1.72` m cho `BMI = 21.97`):
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> using namespace std;
>
> int main() {
>     double weight, height;
>     cout << "Enter weight (kg) and height (m): ";
>     cin >> weight >> height;
>
>     double bmi = weight / (height * height);
>     cout << fixed << setprecision(2) << "BMI = " << bmi << '\n';
>     return 0;
> }
> ```

### 4.2 Bài tập 2: Mật mã Caesar (Caesar Cipher)

Thời La Mã, Julius Caesar mã hóa thư bằng cách dịch chuyển mỗi chữ cái tiến thêm 3 vị trí trong bảng chữ cái: ví dụ `'A'` thành `'D'`, còn `'X'` xoay vòng thành `'A'` **(S41)**.

Hãy cài đặt chương trình nhận vào một chữ cái in hoa từ `'A'` đến `'Z'` và số bước dịch chuyển (ví dụ `3`), rồi in ra màn hình ký tự sau khi mã hóa **(S41)**.

> [!example]- Bổ sung (Supplementary) — Lời giải mẫu (Bài tập 2)
> Đưa `'A'`..`'Z'` về chỉ số bắt đầu từ 0 bằng `ch - 'A'` trong $[0, 25]$, cộng độ dịch theo modulo `26`, rồi cộng lại `'A'`. Chuẩn hóa bằng `((shift % 26) + 26) % 26` giúp xử lý gọn cả độ dịch $\ge 26$ hoặc âm (đã kiểm chứng: `'A'` + `3` $\to$ `'D'`, `'X'` + `3` $\to$ `'A'`, `'B'` + `-3` $\to$ `'Y'`):
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     char ch;
>     int shift;
>     cout << "Enter an uppercase letter (A-Z) and shift: ";
>     cin >> ch >> shift;
>
>     int normalized = ((shift % 26) + 26) % 26;
>     char encrypted = static_cast<char>('A' + (ch - 'A' + normalized) % 26);
>     cout << encrypted << '\n';
>     return 0;
> }
> ```

## 5. Bổ sung (Supplementary) — mô phỏng định dạng và text file bằng Python

Đoạn mã Python chỉ dùng thư viện chuẩn (`pathlib`, `tempfile`) dưới đây tái hiện lại các quy tắc định dạng trên slide (mặc định 6 chữ số có nghĩa, `precision(3)` tự chuyển sang dạng mũ, `setw(10)` căn phải, `fixed` + `setprecision(2)`), ghi và ghi nối vào một tệp `.txt` tạm thời, đọc sạch đến EOF và kiểm tra hai bài tập trên lớp.

```python
import pathlib
import tempfile

# 1. C++-style precision and width formatting comparison (S8-S17)
samples8 = [1.23456789, 10.23456789, 100.23456789, 1000.23456789, 100000.23456789]
samples9 = [1.23456789, 10.23456789, 100.23456789, 10000.23456789]
print("default (6 sig):", [f"{x:.6g}" for x in samples8])
print("precision(3):   ", [f"{x:.3g}" for x in samples9])
print("setw(10) p(4):  ", f"[{1.23456789:>10.4g}]")
print("fixed p(2):     ", [f"{x:.2f}" for x in (1.2300, 1.20)])

# 2. Text-file write, append, and EOF reading (S30-S39)
with tempfile.TemporaryDirectory() as tmp:
    path = pathlib.Path(tmp) / "scores.txt"
    with path.open("w", encoding="utf-8") as fout:
        fout.write("Alice 9.5\nBob 8.25\n")
    with path.open("a", encoding="utf-8") as fapp:
        fapp.write("Carol 7.75\n")

    rows = []
    with path.open("r", encoding="utf-8") as fin:
        for line in fin:
            name, raw_score = line.split()
            rows.append((name, float(raw_score)))

    avg = sum(score for _, score in rows) / len(rows)
    print(f"rows={len(rows)} avg={avg:.2f}")

# 3. Exercises 1 and 2 spot-checks (S40-S41)
bmi = 65.0 / (1.72 ** 2)
shift_upper = lambda ch, k: chr(ord("A") + (ord(ch) - ord("A") + k) % 26)
print(f"BMI={bmi:.2f} Caesar=('A'+3->{shift_upper('A', 3)}, 'X'+3->{shift_upper('X', 3)})")
# default (6 sig): ['1.23457', '10.2346', '100.235', '1000.23', '100000']
# precision(3):    ['1.23', '10.2', '100', '1e+04']
# setw(10) p(4):   [     1.235]
# fixed p(2):      ['1.23', '1.20']
# rows=3 avg=8.50
# BMI=21.97 Caesar=('A'+3->D, 'X'+3->A)
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Chữ số có nghĩa vs. chữ số sau dấu thập phân:** Khi chưa bật `fixed`, `setprecision(k)` / `cout.precision(k)` đặt tổng số **chữ số có nghĩa** tối đa (mặc định là `6`), không phải số chữ số sau dấu phẩy. Hãy thêm `fixed` (`cout.setf(ios::fixed, ios::floatfield)`) khi muốn cố định `k` chữ số sau dấu thập phân.
- **`setw(n)` / `cout.width(n)` KHÔNG giữ trạng thái:** Khác với `setprecision`, `fixed`, `left` hay `showpoint`, độ rộng trường chỉ có tác dụng cho **đúng phép xuất kế tiếp** rồi đặt lại về `0`. Đồng thời, `setw(n)` không bao giờ cắt bớt giá trị dài hơn mà tự động mở rộng trường.
- **`ofstream::open(filename)` mặc định sẽ xóa trắng tệp cũ:** Mở một tệp đã có mà không truyền `ios::app` sẽ xóa nội dung trước đó ngay lập tức; dùng `fout.open(filename, ios::app)` khi cần ghi nối vào cuối tệp.
- **EOF không phải là ký tự được lưu trong tệp:** Không có "ký tự EOF" nào được ghi ở cuối text file; cờ EOF chỉ trở thành `true` **sau khi** một thao tác đọc cố đọc vượt quá cuối tệp và thất bại. Vì vậy `while (fin >> x)` an toàn hơn `while (!fin.eof())`.
- **`close()` bắt buộc có dấu ngoặc đơn:** Viết `fout.close;` (thiếu `()`) sẽ không đóng tệp; cần gọi `fout.close();` và `fin.close();`.

## Tóm tắt

- Stream kết nối chương trình với thiết bị I/O; C++ định nghĩa sẵn ba luồng chuẩn (`std::cin`, `std::cout`, `std::cerr` trong `<iostream>`), có thể chuyển hướng qua dòng lệnh (`<`, `>`).
- Các manipulator trong `<iomanip>` (`setw`, `setprecision`, `left`, `right`, `internal`, `fixed`) và cờ `ios` (`showpoint`) định dạng đầu ra mà không cần chuỗi định dạng kiểu như trong C; `precision` mặc định đếm chữ số có nghĩa hoặc đếm chữ số sau dấu phẩy khi bật `fixed`, còn `width`/`setw` chỉ áp dụng cho mục xuất ngay sau đó.
- Text file trên bộ nhớ thứ cấp lưu các dòng ký tự ngăn cách bởi `'\n'` để dữ liệu tồn tại qua các lần chạy chương trình và khi tắt máy.
- Thao tác tệp dùng `<fstream>` (`ifstream` để đọc, `ofstream` để ghi) theo vòng đời: khai báo $\to$ `open(...)` (có thể kèm `ios::app`) $\to$ kiểm tra `if (fin)` / `if (fout)` $\to$ đọc/ghi bằng `>>`/`<<` $\to$ `close()`.

## Câu hỏi ôn tập

1. Kể tên ba luồng chuẩn trong C và các luồng tương ứng trong C++, đồng thời giải thích lệnh `program.exe < input.txt > output.txt` làm gì.
2. Với định dạng mặc định (`precision(6)`), `cout << test;` in ra gì cho `1.23456789` và `100000.23456789`? Điều gì thay đổi nếu đặt `cout.precision(3);` và in `10000.23456789`?
3. Giải thích vì sao `cout << setw(10) << test << endl; cout << test << endl;` chỉ đệm khoảng trắng ở dòng đầu, và chuyện gì xảy ra nếu `test` cần nhiều hơn 10 ký tự để hiển thị.
4. Phân biệt `cout.setf(ios::showpoint)` và `cout << fixed << setprecision(2)` khi in `1.20` và `123.456`.
5. Điều gì xảy ra với một tệp đã tồn tại khi gọi `fout.open("output.txt");` so với `fout.open("output.txt", ios::app);`?
6. Vì sao `while (fin >> x)` được ưu tiên hơn `while (!fin.eof())` khi đọc dữ liệu từ text file?

> [!question]- Đáp án ngắn
> 1. C: `stdin`, `stdout`, `stderr` (`<stdio.h>`); C++: `std::cin`, `std::cout`, `std::cerr` (`<iostream>`). Lệnh trên chuyển hướng `stdin` đọc từ `input.txt` và `stdout` ghi ra `output.txt`.
> 2. `1.23457` và `100000` (6 chữ số có nghĩa). Với `precision(3)`, `10000.23456789` chuyển sang ký hiệu khoa học và in ra `1e+04`.
> 3. Độ rộng trường (`width`/`setw`) chỉ áp dụng cho đúng phép xuất kế tiếp rồi đặt lại. Nếu giá trị dài hơn 10 ký tự, C++ tự động mở rộng độ rộng để tránh mất dữ liệu.
> 4. `showpoint` giữ lại các số 0 tận cùng đủ theo số **chữ số có nghĩa** hiện tại (ví dụ ở precision mặc định 6, `1.20` in thành `1.20000` và `123.456` in thành `123.456`). `fixed << setprecision(2)` cố định **2 chữ số sau dấu thập phân** (`1.20` in `1.20`, `123.456` in `123.46`).
> 5. `fout.open("output.txt")` mặc định xóa trắng (truncate) nội dung cũ ngay lập tức (hoặc tạo tệp mới nếu chưa có). Truyền `ios::app` giữ nguyên nội dung cũ và ghi nối vào cuối tệp.
> 6. `eof()` chỉ bật `true` sau khi một phép đọc thất bại vượt quá EOF; kiểm tra `!fin.eof()` trước khi đọc có thể làm vòng lặp chạy dư một lần sau phần tử cuối nếu còn khoảng trắng/xuống dòng ở cuối tệp. `while (fin >> x)` chỉ vào vòng lặp khi phép đọc thực sự thành công.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week2b.pdf`, CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 2: *Inputs & Outputs: Formatting & Text file*, tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, 6th ed., Sams Publishing, 2011 — Chapter 6 (§6.8 *Simple File Input/Output*) và Chapter 17 (*Input, Output, and Files*).
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley (nêu trong đề cương §7).

Bài trước: [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3]] · Môn học: [[vi/Courses/CS160/index|CS160]]
