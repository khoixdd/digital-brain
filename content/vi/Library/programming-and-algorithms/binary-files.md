---
title: Bài 10 — Tệp nhị phân trong C++ (Binary Files in C++)
note_id: programming-and-algorithms-binary-files
lang: vi
type: article
order: 100
sources:
  - "Programming: weekly slides 10a (local source) (slides 1–12)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: f402d915c93e
tags:
  - programming-and-algorithms
  - binary-files
  - fstream
  - serialization
  - file-io
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 10a (local source)`. **(S12)** nghĩa là "slide 12". (Nhiều slide mang nhãn "CS162", còn sót lại từ một môn khác; nội dung vẫn là của bài này.)
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17 -fsanitize=address,undefined`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Một tệp văn bản lưu số dưới dạng **ký tự**: 1057 chiếm bốn ký tự `1`, `0`, `5`, `7`, và phải được chuyển đổi mỗi lần đọc hay ghi. Một **tệp nhị phân (binary file)** lưu **các byte y như chúng nằm trong bộ nhớ**: một `int` luôn là 4 byte, nên chương trình có thể nhảy thẳng tới bản ghi thứ 100 mà không cần đọc 99 bản ghi trước đó. Bài này ôn lại luồng tệp, rồi giới thiệu các chế độ mở tệp, trạng thái của luồng, việc dời vị trí đọc/ghi, và cách đọc ghi các byte thô. Bài tập kết nối cả môn học: lưu cửa hàng ở các bài trước vào một tệp và nạp lại.

Bài giảng gồm ba phần:

1. ôn lại tệp văn bản, luồng và chế độ mở (S3–S6);
2. con trỏ đọc và con trỏ ghi: `tellg`, `seekg`, `tellp`, `seekp` (S7–S8);
3. tệp nhị phân: `ios::binary`, `write`, `read`, và bài tập (S9–S12).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1]] (tệp văn bản, `ifstream`, `ofstream`) và [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] (struct có tên kiểu `char*`).

## 1. Luồng tệp và chế độ mở

### 1.1 Ôn tập: mở một tệp văn bản

```cpp
#include <iostream>
#include <fstream>
using namespace std;
int main () {
    ofstream fout;
    fout.open ("FileToWrite.txt");
    // do something on the file
    fout.close();
    return 0;
}
```

(S3, dùng dấu nháy thẳng.)

C++ có ba kiểu luồng tệp (S4):

| Kiểu | Chế độ mặc định |
| --- | --- |
| `fstream` | đọc **và** ghi |
| `ifstream` | đọc (`ios::in`) |
| `ofstream` | ghi (`ios::out`) |

Cách mở tổng quát: `f.open(filename, mode);` (S4).

### 1.2 Các chế độ mở tệp

| Chế độ | Ý nghĩa |
| --- | --- |
| `ios::in` | mở để đọc |
| `ios::out` | mở để ghi |
| `ios::binary` | mở dưới dạng tệp **nhị phân** (mặc định là văn bản) |
| `ios::ate` | bắt đầu ở cuối tệp |
| `ios::app` | ghi nối: mọi lần ghi đều vào cuối tệp (chỉ ở chế độ ghi) |
| `ios::trunc` | xóa nội dung cũ và ghi đè |

(S5) Các chế độ được kết hợp bằng `|`, ví dụ `ios::out | ios::binary`. Đóng tệp khi xong: `f.close();` (S5).

### 1.3 Kiểm tra trạng thái của luồng

(S6)

- `good()`: luồng sẵn sàng để đọc hay ghi;
- `bad()`: một lần đọc hay ghi đã **thất bại** ở mức thiết bị;
- `fail()`: giống `bad()`, nhưng **còn** báo cả lỗi **định dạng**, ví dụ đang cần đọc một số nguyên mà gặp một chữ cái;
- `eof()`: con trỏ tệp đang ở **cuối** tệp (chính xác hơn, một lần đọc đã cố vượt quá cuối tệp, Bài 2.1).

> [!note] Bổ sung — Trong thực tế
> Phép kiểm tra hằng ngày chỉ đơn giản là `if (f)` hay `if (!f)`, tức kiểm tra "có gì thất bại chưa?" (nó chính là `!f.fail()`). `bad()` hiếm gặp: nó nghĩa là lỗi kiểu như hỏng đĩa, không phải dữ liệu sai.

## 2. Di chuyển bên trong tệp

### 2.1 Con trỏ đọc và con trỏ ghi

Một luồng luôn giữ một **vị trí**, giống con trỏ soạn thảo trong trình soạn văn bản (S7):

- trong `ifstream`, **con trỏ đọc (get cursor)** nằm ở byte tiếp theo sẽ được **đọc**;
- trong `ofstream`, **con trỏ ghi (put cursor)** nằm ở chỗ byte tiếp theo sẽ được **ghi** vào.

Các thao tác (S7):

| Hàm | Làm gì |
| --- | --- |
| `tellg()` | cho biết vị trí hiện tại của con trỏ đọc |
| `tellp()` | cho biết vị trí hiện tại của con trỏ ghi |
| `seekg(position)` | dời con trỏ đọc tới một vị trí |
| `seekp(position)` | dời con trỏ ghi tới một vị trí |

Các chữ cái rất dễ nhớ: **g** là **g**et (đọc), **p** là **p**ut (ghi).

### 2.2 Dời tương đối so với một điểm mốc

`seekg(offset, direction)` và `seekp(offset, direction)` dời con trỏ đi `offset` byte tính từ một điểm mốc (S8):

- `ios::beg`: từ **đầu** luồng;
- `ios::cur`: từ vị trí **hiện tại**;
- `ios::end`: từ **cuối** luồng.

Vì vậy `f.seekg(0, ios::end); f.tellg();` cho ra **kích thước tệp** tính bằng byte.

## 3. Tệp nhị phân

### 3.1 Đọc và ghi các byte thô

Tệp nhị phân được mở giống tệp văn bản, thêm chế độ **`ios::binary`** (S9). Việc đọc và ghi dùng (S9):

```cpp
write(mem_block, size)
read(mem_block, size)
```

- `mem_block`: một con trỏ tới mảng byte (một `char*`);
- `size`: **số byte** cần đọc hay ghi.

Ví dụ trên slide (S10) ghi số lượng phần tử, rồi tới các phần tử:

```cpp
int n=4;
int a[]{1, 2, 3, 4};
ofstream fout;
fout.open("Output.bin", ios::binary);
if (fout.is_open()) {
   fout.write((char*)&n, 4);
   fout.write((char*)a, n*4);
}
fout.close();
```

- `(char*)&n` biến "địa chỉ của số `int` n" thành "địa chỉ của các byte của nó", đúng thứ mà `write` cần.
- `4` là kích thước một `int` tính bằng byte. Viết `sizeof(int)` thay cho `4` thì chạy đúng trên mọi máy (Bài 1.3).
- `(char*)a`: tên mảng vốn đã là địa chỉ phần tử đầu tiên (Bài 7.1); `n*4` byte bao trọn 4 số.

> [!example] Bổ sung — Ghi, đọc lại, và nhảy tới một phần tử
> ```cpp
> #include <fstream>
> #include <iostream>
> using namespace std;
>
> int main() {
>     // write: the slide's example (with sizeof instead of a literal 4)
>     int n = 4;
>     int a[]{1, 2, 3, 4};
>     ofstream fout;
>     fout.open("Output.bin", ios::binary);
>     if (fout.is_open()) {
>         fout.write((char*)&n, sizeof(int));     // 4 bytes: how many numbers follow
>         fout.write((char*)a, n * sizeof(int));  // 16 bytes: the numbers themselves
>     }
>     fout.close();
>
>     // read everything back
>     ifstream fin("Output.bin", ios::binary);
>     int count;
>     fin.read((char*)&count, sizeof(int));
>     int b[100];
>     fin.read((char*)b, count * sizeof(int));
>     cout << "count = " << count << ", values:";
>     for (int i = 0; i < count; i++) cout << " " << b[i];
>     cout << endl;
>
>     // jump straight to the 3rd number: skip the count and 2 numbers
>     fin.clear();
>     fin.seekg(sizeof(int) + 2 * sizeof(int), ios::beg);
>     int third;
>     fin.read((char*)&third, sizeof(int));
>     cout << "3rd value = " << third << endl;
>
>     // the size of the file: move to the end and ask for the position
>     fin.seekg(0, ios::end);
>     cout << "file size = " << fin.tellg() << " bytes" << endl;
>     fin.close();
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> count = 4, values: 1 2 3 4
> 3rd value = 3
> file size = 20 bytes
> ```
>
> **Bố cục của tệp**, vị trí byte ở cột trái:
>
> | Byte | Nội dung |
> | --- | --- |
> | 0–3 | `n` = 4 |
> | 4–7 | `a[0]` = 1 |
> | 8–11 | `a[1]` = 2 |
> | 12–15 | `a[2]` = 3 |
> | 16–19 | `a[3]` = 4 |
>
> Số thứ 3 bắt đầu ở byte 4 + 2 × 4 = 12, nên `seekg(12)` nhảy thẳng tới đó. **Truy cập ngẫu nhiên (random access)** này là ưu điểm chính của các bản ghi nhị phân có kích thước cố định. (Mở `Output.bin` bằng trình soạn văn bản sẽ thấy các ký hiệu không đọc được: các byte là số, không phải ký tự.)

> [!question]- Tự kiểm tra
> Một tệp nhị phân chứa một số đếm kiểu `int`, theo sau là đúng chừng đó giá trị `double` (mỗi giá trị 8 byte). Số `double` thứ 5 bắt đầu ở byte nào? Tệp lớn bao nhiêu nếu số đếm là 10?
>
> **Đáp án.** Số đếm chiếm byte 0–3; các số double bắt đầu từ byte 4, mỗi số 8 byte, nên số thứ 5 bắt đầu ở 4 + 4 × 8 = **36**. Kích thước tệp: 4 + 10 × 8 = **84** byte.

### 3.2 Bài tập: lưu cửa hàng (S11)

Thiết kế **cấu trúc của một tệp nhị phân** lưu N món hàng của cửa hàng, sao cho mỗi lần ứng dụng khởi động nó **nạp** dữ liệu từ tệp, và **lưu** lại khi kết thúc (S11):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
};
```

> [!example]- Bổ sung — Một định dạng tệp và code của nó (hãy tự làm trước!)
> **Cái bẫy.** `sName` là một **con trỏ**. Ghi nguyên các byte của struct sẽ lưu **địa chỉ** của cái tên, vô nghĩa ở lần chạy sau; còn bản thân các ký tự thì bị mất. Vì vậy mỗi cái tên phải được ghi dưới dạng **độ dài của nó, rồi tới các ký tự**.
>
> **Bố cục:** N, rồi với mỗi món hàng: ID (4 byte), độ dài tên L (4 byte), L ký tự của tên, giá (4 byte).
>
> ```cpp
> #include <cstring>
> #include <fstream>
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;
>     float price;
> };
>
> // File layout: N, then for each item: ID, name length L, L name characters, price.
> bool save(const char* filename, Item shop[], int n) {
>     ofstream f(filename, ios::binary);
>     if (!f.is_open()) return false;
>     f.write((char*)&n, sizeof(int));
>     for (int i = 0; i < n; i++) {
>         int len = strlen(shop[i].sName);
>         f.write((char*)&shop[i].ID, sizeof(int));
>         f.write((char*)&len, sizeof(int));          // the length first ...
>         f.write(shop[i].sName, len);                // ... then the characters, not the pointer
>         f.write((char*)&shop[i].price, sizeof(float));
>     }
>     return true;
> }
>
> bool load(const char* filename, Item*& shop, int& n) {
>     ifstream f(filename, ios::binary);
>     if (!f.is_open()) return false;
>     f.read((char*)&n, sizeof(int));
>     shop = new Item[n];
>     for (int i = 0; i < n; i++) {
>         int len;
>         f.read((char*)&shop[i].ID, sizeof(int));
>         f.read((char*)&len, sizeof(int));
>         shop[i].sName = new char[len + 1];
>         f.read(shop[i].sName, len);
>         shop[i].sName[len] = '\0';                  // the file has no '\0'; add it
>         f.read((char*)&shop[i].price, sizeof(float));
>     }
>     return true;
> }
>
> int main() {
>     char n1[] = "Coffee", n2[] = "Green Tea";
>     Item mine[2] = {{17, n1, 5.7f}, {21, n2, 4.0f}};
>     save("shop.bin", mine, 2);
>
>     Item* shop = nullptr;
>     int n = 0;
>     if (load("shop.bin", shop, n))
>         for (int i = 0; i < n; i++)
>             cout << shop[i].ID << " " << shop[i].sName << " " << shop[i].price << endl;
>
>     for (int i = 0; i < n; i++) delete[] shop[i].sName;
>     delete[] shop;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 17 Coffee 5.7
> 21 Green Tea 4
> ```
>
> Tệp có kích thước 4 + (4 + 4 + 6 + 4) + (4 + 4 + 9 + 4) = **43** byte, khớp với kích thước thật của nó. Vì các tên dài ngắn khác nhau, các bản ghi có **kích thước khác nhau**, nên không thể nhảy tới món hàng thứ k bằng một lệnh `seekg` nữa; dùng tên có kích thước cố định (`char sName[50]`) thì làm được điều đó, đổi lại tốn chỗ.

### 3.3 Đọc thêm ở nhà: tệp BMP (S12)

Tìm hiểu định dạng của tệp ảnh **bitmap (BMP)** (có tài liệu trên Moodle, và nhiều nguồn trên mạng), rồi viết chương trình **đọc và hiển thị** một tệp BMP (S12).

> [!example]- Tìm hiểu thêm — Phần đầu của một tệp BMP
> Một tệp BMP bắt đầu bằng **phần đầu tệp (file header)** dài 14 byte và, ở định dạng phổ biến, một **phần thông tin (info header)** dài 40 byte. Vài trường đáng biết:
>
> | Vị trí (byte) | Kích thước | Trường |
> | --- | --- | --- |
> | 0 | 2 | hai chữ `BM` |
> | 2 | 4 | kích thước tệp |
> | 10 | 4 | vị trí bắt đầu dữ liệu điểm ảnh |
> | 18 | 4 | chiều rộng ảnh tính bằng điểm ảnh |
> | 22 | 4 | chiều cao ảnh tính bằng điểm ảnh |
> | 28 | 2 | số bit mỗi điểm ảnh (ví dụ 24) |
>
> Đọc chúng dùng đúng kỹ thuật của bài này: `seekg(18)` rồi `read((char*)&width, 4)`. Hãy đối chiếu với tài liệu được cung cấp trong môn học.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Tệp văn bản và tệp nhị phân**: ký tự và byte thô; tệp nhị phân cần `ios::binary`, và được đọc ghi bằng `read`/`write` thay vì `>>`/`<<`.
> - **Các chế độ mở**: `in`, `out`, `binary`, `ate`, `app`, `trunc`, và mỗi chế độ làm gì.
> - **`tellg`/`seekg` và `tellp`/`seekp`**: g = get = đọc, p = put = ghi; `ios::beg`, `ios::cur`, `ios::end`.
> - **Tính vị trí byte** trong một tệp gồm các bản ghi có kích thước cố định (bản ghi thứ k bắt đầu ở đâu? tệp lớn bao nhiêu?).
> - **Vì sao viết `(char*)&n`** và vì sao tham số kích thước tính bằng **byte** (`sizeof`).
> - **Không bao giờ ghi một thành viên con trỏ vào tệp**: hãy lưu độ dài và các ký tự.
> - **Các hàm trạng thái**: `good`, `bad`, `fail`, `eof`.

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Tệp nhị phân đọc được bằng trình soạn văn bản."** Nó chỉ hiện ra rác: các byte là số thô (S9–S10).
- **"`write(p, n)` ghi n phần tử."** Nó ghi n **byte** (S9).
- **"Ghi một struct có `char*` là lưu được cái tên."** Nó lưu một địa chỉ vô dụng về sau (S11).
- **"`ios::app` và `ios::ate` giống nhau."** `app` làm **mọi** lần ghi đều vào cuối tệp; `ate` chỉ **bắt đầu** ở cuối tệp (S5).
- **"Một `int` luôn là 4 byte."** Thường là vậy, nhưng hãy viết `sizeof(int)` (S10; Bài 1.3).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Luồng tệp | `fstream`, `ifstream`, `ofstream`; `f.open(name, mode)` | S3–S4 |
| Chế độ mở | `ios::in`, `out`, `binary`, `ate`, `app`, `trunc` | S5 |
| Trạng thái | `good()`, `bad()`, `fail()`, `eof()` | S6 |
| Con trỏ đọc/ghi | `tellg`/`seekg` (đọc), `tellp`/`seekp` (ghi) | S7 |
| Dời tương đối | `seekg(offset, ios::beg / ios::cur / ios::end)` | S8 |
| Đọc ghi nhị phân | `write((char*)&x, sizeof x)`, `read((char*)&x, sizeof x)` | S9–S10 |
| Lưu struct | ghi độ dài và các ký tự, không bao giờ ghi con trỏ | S11 |
| BMP | một định dạng nhị phân có phần đầu ở các vị trí cố định | S12 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **binary file** (tệp nhị phân) | tệp lưu các byte thô, y như chúng nằm trong bộ nhớ |
| **file mode** (chế độ mở tệp) | một tùy chọn khi mở tệp, như `ios::binary` hay `ios::app` |
| **get / put cursor** (con trỏ đọc / ghi) | vị trí diễn ra lần đọc / ghi tiếp theo |
| **`seekg` / `seekp`** | dời con trỏ đọc / ghi |
| **`tellg` / `tellp`** | cho biết vị trí của con trỏ đọc / ghi |
| **random access** (truy cập ngẫu nhiên) | nhảy thẳng tới một vị trí bất kỳ mà không phải đọc phần phía trước |
| **record** (bản ghi) | nhóm byte lưu một món dữ liệu trong tệp |
| **serialization** (tuần tự hóa) | biến dữ liệu trong bộ nhớ thành một dãy byte để lưu hay gửi đi |
| **header** (phần đầu tệp) | thông tin ở đầu tệp mô tả phần còn lại |

## Câu hỏi ôn tập

1. Tệp văn bản và tệp nhị phân khác nhau thế nào?
2. Kiểu luồng nào mặc định vừa đọc vừa ghi? Chế độ nào mở tệp nhị phân?
3. `ios::app` và `ios::trunc` khác nhau thế nào?
4. `tellg` và `seekp` làm gì?
5. Làm sao biết kích thước của một tệp tính bằng byte?
6. Trong ví dụ trên slide, `(char*)&n` nghĩa là gì, và vì sao kích thước thứ hai là `n*4`?
7. Một tệp chứa một số đếm `int` theo sau là các giá trị `int`. Giá trị thứ 4 bắt đầu ở đâu?
8. Vì sao không thể chỉ `write` một `Item` có tên kiểu `char*`? Lưu cái tên bằng cách nào?

> [!question]- Đáp án ngắn
> 1. Tệp văn bản lưu ký tự; tệp nhị phân lưu các byte thô của dữ liệu (S9).
> 2. `fstream`; `ios::binary` (S4–S5).
> 3. `app` giữ nội dung cũ và ghi vào cuối; `trunc` xóa nội dung cũ (S5).
> 4. `tellg` cho biết vị trí con trỏ đọc; `seekp` dời con trỏ ghi (S7).
> 5. `f.seekg(0, ios::end);` rồi `f.tellg()` (S8).
> 6. Địa chỉ của `n`, nhìn dưới dạng các byte, đúng thứ `write` cần; 4 số int × 4 byte = 16 byte (S10).
> 7. Ở byte 4 + 3 × 4 = 16.
> 8. Struct chỉ chứa địa chỉ của cái tên; hãy lưu độ dài rồi tới các ký tự, và dựng lại cái tên bằng `new` khi nạp (S11).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 10a (local source)` (*Week 10a: Binary File*, slide 1–12), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: chương về nhập, xuất và tệp.
- Walter Savitch, *Absolute C++*: chương về nhập xuất tệp.

Bài trước: [[vi/Library/programming-and-algorithms/stacks-and-queues|Chủ đề 9]] · Bài sau: [[vi/Library/programming-and-algorithms/binary-files-and-portable-formats|Chủ đề 10]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
