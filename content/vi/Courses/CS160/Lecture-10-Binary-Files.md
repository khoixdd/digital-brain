---
title: "Bài 10 — Tệp nhị phân trong C++ (Binary Files in C++)"
note_id: cs160-lecture-10
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "10"
order: 100
sources:
  - "CS160_Week10a.pdf (slides 1–12)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "8900a4712873"
tags: [cs160, binary-files, fstream, serialization, file-io, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week10a.pdf` (slide 1–12). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối và mục có tiêu đề **Bổ sung** (Supplementary) là phần giải thích, sơ đồ bộ nhớ/byte, lời giải mẫu và code C++17 / Python đã kiểm chứng được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-9-Stack-and-Queue|Bài 9]]: ngăn xếp (stack), hàng đợi (queue), cấu trúc dữ liệu động và bản ghi `struct`.

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 10 bao gồm **Tệp nhị phân; Ôn tập** (*"Binary File; Review"*, việc ghép với `CS160_Week10a.pdf` được suy ra từ tiêu đề *Week 10a: Binary File*, **S1**). Theo lộ trình bài giảng (**S2**), bộ slide trước hết **ôn tập luồng tệp văn bản trong C++** — các lớp luồng, chế độ mở tệp, cờ trạng thái và con trỏ tệp get/put — rồi giới thiệu **tệp nhị phân (binary file)** với `ios::binary`, truyền dữ liệu byte thô qua `write()` và `read()`, ví dụ tuần tự hóa mảng số nguyên, bài tập lưu trữ danh sách cửa hàng và nhiệm vụ đọc hiểu định dạng ảnh BMP.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- lựa chọn giữa `ifstream`, `ofstream` và `fstream`, đồng thời kết hợp các chế độ mở tệp (`ios::in`, `ios::out`, `ios::binary`, `ios::ate`, `ios::app`, `ios::trunc`);
- chẩn đoán trạng thái luồng qua `good()`, `bad()`, `fail()` và `eof()`, tránh các lỗi phổ biến khi kiểm tra cuối tệp (EOF);
- truy vấn và di chuyển con trỏ đọc (`get`) và con trỏ ghi (`put`) bằng `tellg()`, `tellp()`, `seekg()` và `seekp()` theo mốc `ios::beg`, `ios::cur` hoặc `ios::end`;
- đọc và ghi khối nhớ thô ở chế độ nhị phân bằng `read()` và `write()`, đồng thời giải thích vì sao trường con trỏ `char*` trong `struct` không thể lưu đúng nếu chỉ ghi nguyên `sizeof(Item)`;
- thiết kế bố cục bản ghi nhị phân kích thước cố định (fixed-size) hoặc tiền tố độ dài (length-prefixed) cho tập hợp `struct` bền vững và các phần đầu (header) nhị phân như BMP.

## 1. Ôn tập về tệp văn bản và luồng tệp

### 1.1 Mở và đóng một tệp văn bản

Để làm việc với tệp trong C++, ta khai báo `<fstream>` cùng với `<iostream>` (**S3**). Slide 3 (có tiêu đề *CS162 – Text file*, dùng lại từ CS162) minh họa mẫu cơ bản để mở, thao tác và đóng một tệp văn bản đầu ra (**S3**):

```cpp
#include <iostream>
#include <fstream>
using namespace std;

int main () {
    ofstream fout;
    fout.open("FileToWrite.txt");
    // do something on the file
    fout.close();
    return 0;
}
```

*(Lưu ý: trên slide dấu ngoặc kép quanh tên tệp là ngoặc kép cong của trình soạn thảo; trong mã nguồn C++ hợp lệ bắt buộc dùng dấu ngoặc kép thẳng ASCII `"FileToWrite.txt"`.)*

C++ cung cấp ba lớp luồng tệp (**S4**):

- **`fstream`**: mở tệp để vừa đọc vừa ghi (**S4**).
- **`ifstream`**: luồng tệp nhập; chế độ mặc định là đọc (`ios::in`) (**S4**).
- **`ofstream`**: luồng tệp xuất; chế độ mặc định là ghi (`ios::out`) (**S4**).

Cú pháp tổng quát để gắn đối tượng luồng `f` với một tệp trên đĩa là (**S4**):

```cpp
f.open(filename, mode);
```

> [!note] Bổ sung — vì sao tệp nhị phân khác tệp văn bản
> Trong tệp văn bản (text file), các con số và giá trị được định dạng thành chuỗi ký tự ASCII để người đọc được: ghi số nguyên `123456` bằng `fout << 123456;` sẽ ghi **6 byte** (`'1' '2' '3' '4' '5' '6'`). Trong tệp nhị phân (binary file), `fout.write(...)` chép thẳng mẫu bit trong bộ nhớ: một số `int` 32-bit luôn chiếm **4 byte** bất kể có bao nhiêu chữ số thập phân (với `123456`, kích thước kiểm chứng là `6` byte ở chế độ văn bản so với `4` byte ở chế độ nhị phân). Chế độ nhị phân cũng tắt việc chuyển đổi ký tự xuống dòng theo hệ điều hành (như `\n` $\leftrightarrow$ `\r\n` trên Windows), bảo đảm mọi byte ghi ra đều đọc lại y nguyên.

### 1.2 Các chế độ mở tệp

Slide 5 liệt kê sáu cờ chế độ mở tệp và lệnh đóng `close()` (**S5**):

| Cờ chế độ | Ý nghĩa trên slide (S5) |
| --- | --- |
| `ios::in` | Mở để đọc |
| `ios::out` | Mở để ghi |
| `ios::binary` | Mở tệp nhị phân (mặc định: tệp văn bản) |
| `ios::ate` | Bắt đầu từ cuối tệp ("at end") |
| `ios::app` | Mở để ghi nối tiếp vào cuối (chỉ chế độ ghi) |
| `ios::trunc` | Xóa nội dung tệp cũ và ghi đè |

Khi xử lý xong tệp, đóng luồng bằng `f.close();` (**S5**).

> [!tip] Bổ sung — kết hợp cờ chế độ và phân biệt `ios::ate` vs. `ios::app`
> - **Phép OR từng bit (`|`)**: các cờ là mặt nạ bit nên kết hợp được bằng `|`, ví dụ `fout.open("data.bin", ios::out | ios::binary);` hoặc `fstream fs("data.bin", ios::in | ios::out | ios::binary);`.
> - **`ios::ate` vs. `ios::app`**: `ios::ate` đặt con trỏ tại cuối tệp *ngay lúc mở*, nhưng sau đó bạn vẫn có thể gọi `seekp`/`seekg` để di chuyển sang chỗ khác. Ngược lại, `ios::app` ép **mọi** thao tác ghi đều nối vào cuối tệp hiện tại, bất chấp các lệnh `seekp` trước đó.
> - **Ghi đè mặc định**: mở `ofstream` với `ios::out` (mặc định) tự động bật `ios::trunc` nếu không có `ios::in` và `ios::app` — tệp cũ sẽ bị xóa sạch trừ khi bạn truyền `ios::app` hoặc `ios::in | ios::out`.

### 1.3 Các cờ trạng thái của luồng tệp

Slide 6 tóm tắt bốn hàm thành viên dùng để kiểm tra trạng thái của một luồng tệp (**S6**):

- **`good()`**: kiểm tra luồng có sẵn sàng để đọc hoặc ghi hay không (chưa bật cờ lỗi/EOF nào) (**S6**).
- **`bad()`**: được bật lên nếu quá trình đọc hoặc ghi gặp lỗi phần cứng/I/O cấp thấp (**S6**).
- **`fail()`**: tương tự `bad()`, nhưng còn kiểm tra cả lỗi định dạng — ví dụ chương trình cần đọc một số nguyên nhưng lại gặp ký tự chữ cái (**S6**).
- **`eof()`**: bật lên khi con trỏ tệp đã chạm/vượt quá cuối tệp (**S6**).

> [!example] Bổ sung — kiểm chứng `good()`, `fail()`, `bad()` và `eof()` trong C++17
> Kết quả chạy thử nghiệm C++17 minh họa hai hành vi quan trọng:
>
> 1. Đọc `"abc"` từ tệp văn bản vào biến `int v` bằng `fin >> v;` cho kết quả:
>    `good=0 fail=1 bad=0 eof=0` — `fail()` bật do sai định dạng, trong khi `bad()` và `eof()` vẫn là `0`.
> 2. Sau khi đọc đúng 4 byte của một tệp nhị phân 4 byte vào `int a`, `tellg()` bằng `4`, `good()` bằng `1`, và `eof()` vẫn bằng `0`. Chỉ khi gọi `fin.read(...)` **lần thứ hai** và cố đọc vượt qua byte thứ 4 thì `fail()` và `eof()` mới chuyển thành `1` (`good=0 fail=1 eof=1`).
>
> Vì `eof()` chỉ bật *sau* một lần đọc thất bại ở cuối luồng, hãy luôn kiểm tra trực tiếp thao tác đọc (như `while (fin.read(...))`) thay vì `while (!fin.eof())`.

### 1.4 Con trỏ get và put của luồng

Mỗi luồng tệp theo dõi vị trí byte hiện tại bằng các con trỏ nội bộ (**S7**):

- Trong `ifstream`, con trỏ **get** nằm ở vị trí phần tử/byte tiếp theo sẽ được đọc (**S7**).
- Trong `ofstream`, con trỏ **put** nằm ở vị trí sẽ ghi phần tử/byte tiếp theo (**S7**).

Bốn thao tác cơ bản trên hai con trỏ này (**S7**):

- **`tellg()`**: trả về vị trí hiện tại của con trỏ **get** (**S7**).
- **`tellp()`**: trả về vị trí hiện tại của con trỏ **put** (**S7**).
- **`seekg(position)`**: di chuyển con trỏ **get** tới vị trí tuyệt đối `position` (**S7**).
- **`seekp(position)`**: di chuyển con trỏ **put** tới vị trí tuyệt đối `position` (**S7**).

Để di chuyển tương đối, `seekg` và `seekp` nhận tham số `offset` và `direction` (**S8**):

```cpp
seekg(offset, direction);
seekp(offset, direction);
```

Lệnh này dời con trỏ đi `offset` bước (byte) dựa trên `direction`, với ba mốc định hướng (**S8**):

- **`ios::beg`**: tính từ đầu luồng (**S8**).
- **`ios::cur`**: tính từ vị trí hiện tại (**S8**).
- **`ios::end`**: tính từ cuối luồng (**S8**).

```mermaid
flowchart LR
    B["ios::beg (byte 0)"] -->|"seekg(+k, ios::beg)"| C["Current position (ios::cur)"]
    C -->|"seekg(+d, ios::cur)"| D["Further forward"]
    E["ios::end (file size N)"] -->|"seekg(-m, ios::end)"| D
```

> [!note] Bổ sung — đo kích thước tệp và tính độ lệch bản ghi $O(1)$
> Hai kỹ thuật ghép từ `seekg` và `tellg` xuất hiện thường xuyên khi lập trình tệp nhị phân:
>
> 1. **Đo tổng kích thước tệp theo byte**: mở tệp với `ios::binary | ios::ate` (hoặc gọi `fin.seekg(0, ios::end);`) rồi đọc `streampos size = fin.tellg();`, sau đó tua về đầu bằng `fin.seekg(0, ios::beg);`.
> 2. **Truy cập ngẫu nhiên các bản ghi kích thước cố định**: nếu tệp nhị phân gồm phần đầu $H$ byte theo sau bởi các bản ghi cùng kích thước $R$ byte (đánh chỉ số $k = 0, 1, \dots$), bản ghi thứ $k$ bắt đầu tại độ lệch byte:
>
> $$
> \text{offset}(k) = H + k \cdot R
> $$
>
> Nhảy thẳng tới bản ghi $k$ bằng `fin.seekg(H + k * R, ios::beg)` chỉ tốn $O(1)$ thao tác dời con trỏ mà không cần đọc lướt các bản ghi đứng trước.

## 2. Tệp nhị phân trong C++

### 2.1 Mở, đọc và ghi các byte thô

Mở tệp nhị phân sử dụng cùng các lớp luồng như tệp văn bản, nhưng bổ sung cờ chế độ `ios::binary` (**S9**). Thay vì dùng toán tử định dạng `<<` và `>>`, luồng nhị phân truyền trực tiếp các khối bộ nhớ thô qua hai phương thức (**S9**):

- **`write(mem_block, size)`**
- **`read(mem_block, size)`**

Trong đó `mem_block` là con trỏ trỏ tới mảng byte (`const char*` đối với `write`, `char*` đối với `read`), còn `size` là số byte cần ghi hoặc đọc (**S9**).

> [!tip] Bổ sung — `reinterpret_cast` và `sizeof` so với ép kiểu kiểu C và hằng số `4`
> Slide 10 dùng ép kiểu kiểu C `(char*)&n` và viết cứng `4` byte cho kiểu `int`. Trong C++17 hiện đại:
> - Nên dùng `reinterpret_cast<const char*>(&n)` cho `write` và `reinterpret_cast<char*>(&n)` cho `read` để thể hiện rõ ý đồ chuyển góc nhìn vùng nhớ sang mảng byte thô.
> - Nên dùng `sizeof(n)` (hoặc các kiểu cố định bề rộng như `int32_t` trong `<cstdint>`) thay vì viết cứng số `4` để mã nguồn không bị sai lệch nếu kích thước `int` thay đổi trên kiến trúc khác.
> - Sau lệnh `fin.read(...)`, hàm `fin.gcount()` cho biết số byte thực tế đã đọc được ở lần đọc không định dạng vừa rồi.

### 2.2 Ví dụ mẫu: ghi và đọc một mảng số nguyên

Slide 10 ghi số lượng phần tử `n = 4` theo sau bởi `n` phần tử của `int a[]{1, 2, 3, 4}` vào tệp `"Output.bin"` (**S10**):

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

Lưu ý cấu trúc hai phần của tệp ở Slide 10: ghi **độ dài** `n` trước (4 byte), rồi mới ghi **`n` phần tử mảng** (`n * 4 = 16` byte), nhờ vậy chương trình đọc sau đó biết cần cấp phát bao nhiêu bộ nhớ trước khi nạp mảng (**S10**).

> [!example] Bổ sung — bố cục byte của `Output.bin` và chương trình đọc C++17 đã kiểm chứng (S10)
> Trên máy tính little-endian tiêu chuẩn với `int` 4 byte, tệp `Output.bin` dài đúng **20 byte**:
>
> ```text
> Byte offset:  00 01 02 03 | 04 05 06 07 | 08 09 0A 0B | 0C 0D 0E 0F | 10 11 12 13
> Hex bytes:    04 00 00 00 | 01 00 00 00 | 02 00 00 00 | 03 00 00 00 | 04 00 00 00
> Meaning:      n = 4       | a[0] = 1    | a[1] = 2    | a[2] = 3    | a[3] = 4
> ```
>
> Dưới đây là chương trình C++17 đọc lại `Output.bin`: kiểm tra kích thước bằng `ios::ate` + `tellg()`, tua về đầu bằng `seekg(0, ios::beg)`, đọc `m`, cấp phát động `new int[m]` và đọc đủ `m` phần tử:
>
> ```cpp
> #include <iostream>
> #include <fstream>
> using namespace std;
>
> int main() {
>     ifstream fin("Output.bin", ios::binary | ios::ate);
>     if (fin.is_open()) {
>         streampos totalBytes = fin.tellg();
>         fin.seekg(0, ios::beg);
>
>         int m = 0;
>         fin.read(reinterpret_cast<char*>(&m), sizeof(m));
>         int* b = new int[m];
>         fin.read(reinterpret_cast<char*>(b), m * sizeof(int));
>
>         cout << "file bytes=" << totalBytes << ", m=" << m << ", elements:";
>         for (int i = 0; i < m; ++i) cout << " " << b[i];
>         cout << "\n";
>         delete[] b;
>         fin.close();
>     }
>     return 0;
> }
> ```
>
> Kết quả kiểm chứng (`g++ -std=c++17`):
>
> ```text
> file bytes=20, m=4, elements: 1 2 3 4
> ```

## 3. Bài tập trên lớp và bài đọc ở nhà

### 3.1 Bài tập lưu trữ danh sách mặt hàng cửa hàng

Slide 11 đặt ra bài toán thiết kế sau (**S11**):

> Tổ chức cấu trúc một tệp nhị phân để lưu trữ $N$ mặt hàng của cửa hàng sao cho mỗi lần ứng dụng khởi chạy sẽ nạp dữ liệu từ tệp lên, và lưu lại dữ liệu xuống tệp khi kết thúc chương trình.

Định nghĩa bản ghi mặt hàng trên slide là (**S11**):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
};
```

> [!warning] Bổ sung — vì sao `fout.write((char*)&item, sizeof(Item))` bị sai ở Slide 11
> Hãy quan sát kỹ trường `char* sName;` trong `struct Item` (**S11**). `sName` là một **con trỏ** (chỉ chứa địa chỉ RAM, ví dụ `0x55a1...`), **không phải** bản thân các ký tự của tên mặt hàng. Nếu bạn chạy `fout.write(reinterpret_cast<char*>(&item), sizeof(Item))`:
> 1. Chương trình chỉ ghi xuống đĩa địa chỉ bộ nhớ mà `sName` đang giữ (kèm các byte đệm căn lề của `struct`), chứ không hề ghi nội dung chuỗi ký tự.
> 2. Khi chương trình kết thúc và chạy lại ở phiên sau, địa chỉ RAM cũ không còn hợp lệ — đọc lại vào `sName` sẽ tạo ra **con trỏ treo (dangling pointer)** và gây hành vi không xác định (treo máy hoặc in rác).
>
> Vì vậy, bất cứ khi nào `struct` chứa con trỏ (`char*`, `int*`, `std::string`), bạn **bắt buộc phải tuần tự hóa dữ liệu được trỏ tới một cách tường minh**, hoặc thay `char*` bằng mảng ký tự kích thước cố định `char sName[MAX_LEN]`.

> [!example]- Bổ sung — hai lời giải C++17 đã kiểm chứng cho Slide 11 (độ dài thay đổi vs. kích thước cố định)
> **Cách A — Tuần tự hóa độ dài thay đổi (tiền tố độ dài) khớp trực tiếp với `char* sName`**
>
> Bố cục tệp: `[int N]` theo sau bởi `N` bản ghi độ dài thay đổi `[int ID][int len][len byte ký tự][float price]`.
>
> ```cpp
> #include <iostream>
> #include <fstream>
> #include <cstring>
> #include <iomanip>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;
>     float price;
> };
>
> void freeShop(Item* items, int n) {
>     if (!items) return;
>     for (int i = 0; i < n; ++i) delete[] items[i].sName;
>     delete[] items;
> }
>
> bool saveShop(const char* filename, const Item items[], int n) {
>     ofstream fout(filename, ios::binary | ios::trunc);
>     if (!fout.is_open()) return false;
>     fout.write(reinterpret_cast<const char*>(&n), sizeof(n));
>     for (int i = 0; i < n; ++i) {
>         fout.write(reinterpret_cast<const char*>(&items[i].ID), sizeof(items[i].ID));
>         int len = items[i].sName ? static_cast<int>(strlen(items[i].sName)) : 0;
>         fout.write(reinterpret_cast<const char*>(&len), sizeof(len));
>         if (len > 0) fout.write(items[i].sName, len);
>         fout.write(reinterpret_cast<const char*>(&items[i].price), sizeof(items[i].price));
>     }
>     fout.close();
>     return fout.good();
> }
>
> bool loadShop(const char* filename, Item*& items, int& n) {
>     ifstream fin(filename, ios::binary);
>     if (!fin.is_open()) return false;
>     if (!fin.read(reinterpret_cast<char*>(&n), sizeof(n)) || n < 0) {
>         fin.close();
>         return false;
>     }
>     items = new Item[n];
>     for (int i = 0; i < n; ++i) {
>         items[i].sName = nullptr;
>         if (!fin.read(reinterpret_cast<char*>(&items[i].ID), sizeof(items[i].ID))) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>         int len = 0;
>         if (!fin.read(reinterpret_cast<char*>(&len), sizeof(len)) || len < 0) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>         items[i].sName = new char[len + 1];
>         if (len > 0 && !fin.read(items[i].sName, len)) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>         items[i].sName[len] = '\0';
>         if (!fin.read(reinterpret_cast<char*>(&items[i].price), sizeof(items[i].price))) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>     }
>     fin.close();
>     return true;
> }
> ```
>
> Kiểm chứng với 3 mặt hàng (`101 "Espresso" 2.50`, `102 "Matcha Latte" 4.25`, `103 "Croissant" 3.00`): tổng kích thước tệp nhị phân là **69 byte** ($4 + (4+4+8+4) + (4+4+12+4) + (4+4+9+4) = 69$), và `loadShop` khôi phục chính xác cả 3 mặt hàng.
>
> **Cách B — Bản ghi kích thước cố định (`char sName[32]`) cho phép cập nhật ngẫu nhiên $O(1)$ qua `seekg`/`seekp`**
>
> Nếu giới hạn tên tối đa 31 ký tự cộng `'\0'`, mỗi bản ghi có kích thước đồng nhất (`4 + 32 + 4 = 40` byte không có padding nội bộ):
>
> ```cpp
> struct FixedItem {
>     int32_t ID;
>     char sName[32];
>     float price;
> };
>
> // Jump directly to item k (0-indexed) after a 4-byte count header:
> // streamoff offset = static_cast<streamoff>(sizeof(int32_t) + k * sizeof(FixedItem));
> // fs.seekg(offset, ios::beg);  // read record k
> // fs.seekp(offset, ios::beg);  // overwrite record k in place
> ```
>
> Kiểm chứng với `g++ -std=c++17`: `sizeof(FixedItem) = 40`; nhảy tới chỉ số `k = 1` sẽ đi thẳng đến độ lệch byte $4 + 1 \times 40 = 44$ và cập nhật giá của `"Gel Pen"` từ `0.90` lên `1.25` ngay tại chỗ mà không phải ghi lại phần còn lại của tệp.

### 3.2 Bài đọc ở nhà: định dạng tệp ảnh BMP

Slide 12 giao nhiệm vụ tự đọc và lập trình thực hành ở nhà (**S12**):

- Đọc và tìm hiểu định dạng tệp ảnh **bitmap (BMP)** thông qua tài liệu trên Moodle và các nguồn tham khảo trên Internet (**S12**).
- Viết chương trình C++ để **đọc và hiển thị một tệp BMP** (**S12**).

> [!note] Bổ sung — cấu trúc nhị phân của tệp BMP 24-bit không nén (S12)
> Tệp Windows BMP 24-bit không nén là bài tập kinh điển về phân tích tệp nhị phân vì phần đầu (header) của nó dùng **các độ lệch byte chính xác** không khớp với quy tắc căn lề `struct` tự nhiên của C++:
>
> | Độ lệch (byte) | Kích thước | Trường | Mô tả |
> | --- | --- | --- | --- |
> | `0` | 2 | `bfType` | Chữ ký nhận diện `'B'`, `'M'` (`0x42`, `0x4D`) |
> | `2` | 4 | `bfSize` | Tổng kích thước tệp theo byte |
> | `10` | 4 | `bfOffBits` | Độ lệch byte nơi mảng điểm ảnh bắt đầu (thường là `54`) |
> | `14` | 4 | `biSize` | Kích thước phần đầu DIB (`40` với `BITMAPINFOHEADER`) |
> | `18` | 4 | `biWidth` | Chiều rộng ảnh theo pixel (số nguyên có dấu 32-bit) |
> | `22` | 4 | `biHeight` | Chiều cao ảnh theo pixel (dương = lưu từ hàng dưới lên) |
> | `28` | 2 | `biBitCount` | Số bit trên mỗi pixel (ví dụ `24` cho BGR) |
>
> Vì `bfType` (2 byte tại offset `0`) đứng ngay trước `bfSize` (4 byte tại offset `2`), một `struct` C++ thông thường không đóng gói (unpacked) sẽ chèn thêm 2 byte đệm tại offset `2` và làm lệch toàn bộ các trường phía sau. Đọc từng trường bằng `seekg` + `read` (hoặc dùng `struct` nén) giúp tránh hoàn toàn lỗi căn lề này:
>
> ```cpp
> ifstream fin("tiny.bmp", ios::binary);
> char sig[2]{};
> uint32_t fileSize = 0, dataOffset = 0;
> int32_t width = 0, height = 0;
> uint16_t bpp = 0;
> fin.read(sig, 2);
> fin.read(reinterpret_cast<char*>(&fileSize), 4);
> fin.seekg(10, ios::beg);
> fin.read(reinterpret_cast<char*>(&dataOffset), 4);
> fin.seekg(18, ios::beg);
> fin.read(reinterpret_cast<char*>(&width), 4);
> fin.read(reinterpret_cast<char*>(&height), 4);
> fin.seekg(28, ios::beg);
> fin.read(reinterpret_cast<char*>(&bpp), 2);
> ```
>
> Cũng cần lưu ý phần đệm cuối mỗi hàng pixel của BMP: mỗi hàng ảnh 24-bit gồm $3 \times \text{width}$ byte điểm ảnh, được đệm thêm $0$–$3$ byte `0` sao cho độ dài hàng tính theo byte chia hết cho 4:
>
> $$
> \text{row\_stride} = \left\lfloor \frac{24 \cdot \text{width} + 31}{32} \right\rfloor \times 4
> $$
>
> Kiểm chứng trên một ảnh BMP 24-bit $2 \times 2$ tự tạo: `row_stride = 8` byte (6 byte pixel + 2 byte đệm mỗi hàng), tổng kích thước $54 + 2 \times 8 = 70$ byte, và bộ đọc trích xuất được `sig=BM, size=70, offset=54, dims=2x2, bpp=24`.

## 4. Bổ sung — mô phỏng đóng gói bản ghi nhị phân và độ lệch byte bằng Python

Đoạn script chỉ dùng thư viện chuẩn Python (`struct` và `io.BytesIO`) dưới đây kiểm chứng ba nội dung của bài giảng:

1. bố cục little-endian đúng 20 byte của tệp `Output.bin` ở Slide 10;
2. thao tác `seek` truy cập ngẫu nhiên $O(1)$ + cập nhật tại chỗ trên các bản ghi cửa hàng kích thước cố định 40 byte (`<i32sf`);
3. phép tuần tự hóa tiền tố độ dài đúng 69 byte cho `Item` tên độ dài thay đổi ở Slide 11.

```python
import io
import struct

# 1. Simulate Slide 10 Output.bin: [int n][n ints]
n = 4
a = [1, 2, 3, 4]
buf_out = io.BytesIO()
buf_out.write(struct.pack("<i", n))
buf_out.write(struct.pack(f"<{n}i", *a))
raw_out = buf_out.getvalue()
print("Output.bin bytes:", len(raw_out), "| hex:", raw_out.hex(" "))

# Read back using seekg / tellg logic
buf_in = io.BytesIO(raw_out)
buf_in.seek(0, io.SEEK_END)
total_size = buf_in.tell()
buf_in.seek(0, io.SEEK_SET)
(m,) = struct.unpack("<i", buf_in.read(4))
vals = list(struct.unpack(f"<{m}i", buf_in.read(4 * m)))
print("Read Output.bin -> size:", total_size, "| m:", m, "| vals:", vals)

# 2. Fixed-size record layout: <i32sf (4 + 32 + 4 = 40 bytes)
REC_FMT = "<i32sf"
REC_SIZE = struct.calcsize(REC_FMT)
HEADER_SIZE = struct.calcsize("<i")
items = [
    (201, b"Notebook", 1.75),
    (202, b"Gel Pen", 0.90),
    (203, b"Backpack", 29.50),
]

store = io.BytesIO()
store.write(struct.pack("<i", len(items)))
for item_id, name_bytes, price in items:
    store.write(struct.pack(REC_FMT, item_id, name_bytes, price))

# Random-access seek to index 1 (offset = 4 + 1 * 40 = 44)
target_idx = 1
offset = HEADER_SIZE + target_idx * REC_SIZE
store.seek(offset, io.SEEK_SET)
rec_id, rec_name_raw, rec_price = struct.unpack(REC_FMT, store.read(REC_SIZE))
rec_name = rec_name_raw.split(b"\x00", 1)[0].decode("ascii")
print(f"Seek idx={target_idx} @ offset={offset}: ID={rec_id}, name={rec_name}, price={rec_price:.2f}")

# In-place update at the same byte offset (seekp + write)
store.seek(offset, io.SEEK_SET)
store.write(struct.pack(REC_FMT, rec_id, rec_name.encode("ascii"), 1.25))
store.seek(offset, io.SEEK_SET)
u_id, u_name_raw, u_price = struct.unpack(REC_FMT, store.read(REC_SIZE))
u_name = u_name_raw.split(b"\x00", 1)[0].decode("ascii")
print(f"After in-place update @ offset={offset}: ID={u_id}, name={u_name}, price={u_price:.2f}")

# 3. Variable-length length-prefixed serialization for char* sName (Slide 11)
var_items = [(101, "Espresso", 2.50), (102, "Matcha Latte", 4.25), (103, "Croissant", 3.00)]
vbuf = io.BytesIO()
vbuf.write(struct.pack("<i", len(var_items)))
for item_id, name, price in var_items:
    nb = name.encode("utf-8")
    vbuf.write(struct.pack("<ii", item_id, len(nb)))
    vbuf.write(nb)
    vbuf.write(struct.pack("<f", price))
print("Var-length shop bytes:", len(vbuf.getvalue()))
# Output.bin bytes: 20 | hex: 04 00 00 00 01 00 00 00 02 00 00 00 03 00 00 00 04 00 00 00
# Read Output.bin -> size: 20 | m: 4 | vals: [1, 2, 3, 4]
# Seek idx=1 @ offset=44: ID=202, name=Gel Pen, price=0.90
# After in-place update @ offset=44: ID=202, name=Gel Pen, price=1.25
# Var-length shop bytes: 69
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **`ios::binary` là một cờ chế độ, không phải một lớp luồng riêng.** Bạn vẫn dùng `ifstream`, `ofstream` hoặc `fstream`, truyền thêm `ios::binary` (ghép bằng `|` khi cần) và gọi `read()`/`write()` thay cho `>>`/`<<` (S4–S5, S9).
- **Tuyệt đối không ghi nguyên `sizeof(Item)` khi `Item` chứa con trỏ (`char* sName`).** Ghi thô các byte của `struct` chỉ lưu một địa chỉ RAM chứ không lưu các ký tự của chuỗi, dẫn tới lỗi hoàn toàn khi khởi chạy lại chương trình; hãy tuần tự hóa theo tiền tố độ dài + ký tự hoặc dùng mảng `char` kích thước cố định (S11).
- **`eof()` không bật thành `true` ngay khi chạm byte cuối — mà chỉ sau khi một lần đọc cố đọc vượt quá cuối tệp.** Hãy đặt điều kiện vòng lặp trực tiếp trên lệnh đọc (`while (fin.read(...))`) thay vì `while (!fin.eof())` để tránh xử lý lặp bản ghi cuối (S6).
- **`ios::ate` vs. `ios::app`.** Cả hai đều bắt đầu ở cuối tệp lúc mở, nhưng `ios::ate` cho phép `seekp` tới vị trí khác về sau, còn `ios::app` ép mọi lần ghi luôn nối vào cuối tệp (S5).
- **`bad()` vs. `fail()`.** `bad()` báo lỗi I/O phần cứng/luồng nghiêm trọng; `fail()` bao gồm cả `bad()` lẫn các lỗi định dạng/trích xuất như đọc chữ cái khi đang mong đợi số nguyên (S6).
- **Tránh viết cứng số `4` cho `sizeof(int)` và tránh đổ nguyên `struct` có padding cho các định dạng nhị phân chuẩn.** Hãy ưu tiên `sizeof(...)` hoặc kiểu số nguyên bề rộng cố định trong `<cstdint>`, đồng thời lưu ý các định dạng như BMP có phần đầu nén không căn lề khiến padding mặc định của `struct` C++ làm sai độ lệch (S10, S12).

## Tóm tắt

- Xử lý tệp trong C++ dùng `ifstream` (mặc định `ios::in`), `ofstream` (mặc định `ios::out`) và `fstream` (đọc/ghi), mở bằng `open(filename, mode)` và đóng bằng `close()` (S3–S5).
- Sáu cờ chế độ mở tệp điều khiển hành vi luồng gồm: `ios::in`, `ios::out`, `ios::binary`, `ios::ate`, `ios::app` và `ios::trunc` (S5).
- Trạng thái luồng được kiểm tra qua `good()`, `bad()`, `fail()` và `eof()` (S6).
- `tellg()`/`tellp()` truy vấn và `seekg()`/`seekp()` di chuyển con trỏ **get** và **put** theo vị trí tuyệt đối hoặc theo `(offset, direction)` tính từ `ios::beg`, `ios::cur`, hoặc `ios::end` (S7–S8).
- Tệp nhị phân được mở với `ios::binary` và truyền từng byte bằng `write(mem_block, size)` và `read(mem_block, size)` (S9).
- Tuần tự hóa mảng ghi số lượng `n` trước `n` phần tử (S10); các `struct` chứa con trỏ `char*` đòi hỏi tuần tự hóa chuỗi tường minh thay vì ghi thô `sizeof(struct)` (S11); và bài tập phân tích định dạng thực tế như BMP vận dụng trực tiếp các thao tác dời con trỏ và đọc byte này (S12).

## Câu hỏi ôn tập

1. Cần `#include` thư viện nào để dùng `ifstream`, `ofstream` và `fstream`, và chế độ mặc định của `ifstream` với `ofstream` là gì?
2. Giải thích sự khác biệt giữa `ios::ate` và `ios::app`, cũng như giữa `ios::app` và `ios::trunc`.
3. Giả sử một tệp văn bản chứa `"hello"` và chương trình chạy `int x; fin >> x;`. Trong bốn cờ `good()`, `bad()`, `fail()`, `eof()`, cờ nào mang giá trị `true` và cờ nào mang giá trị `false`?
4. Viết một đoạn C++ ngắn dùng `seekg` và `tellg` để đo kích thước theo byte của một `ifstream fin` nhị phân đang mở, rồi tua con trỏ đọc về lại đầu tệp.
5. Hai tham số của `write(mem_block, size)` và `read(mem_block, size)` có ý nghĩa gì?
6. Trong ví dụ `Output.bin` ở Slide 10 (`int n = 4; int a[]{1, 2, 3, 4};`), vì sao chương trình ghi `n` trước khi ghi `a`, và tổng kích thước tệp `Output.bin` là bao nhiêu byte (giả sử `int` 4 byte)?
7. Vì sao `fout.write((char*)&item, sizeof(Item))` sai đối với `struct Item { int ID; char* sName; float price; };` ở Slide 11? Nêu hai cách sửa thiết kế tệp nhị phân cho đúng.
8. Nếu một tệp nhị phân bắt đầu bằng bộ đếm 4 byte theo sau là các bản ghi `FixedItem` cố định 40 byte, cần truyền độ lệch byte nào vào `seekg(..., ios::beg)` để đọc thẳng bản ghi chỉ số `k = 5`?

> [!question]- Đáp án ngắn
> 1. `<fstream>`; `ifstream` mặc định `ios::in` (đọc) và `ofstream` mặc định `ios::out` (ghi) (S3–S4).
> 2. `ios::ate` đặt con trỏ tại cuối tệp lúc mở nhưng sau đó vẫn seek sang vị trí khác được, còn `ios::app` ép mọi lần ghi luôn nối vào cuối tệp; `ios::trunc` xóa sạch tệp cũ để ghi đè từ byte 0 (S5).
> 3. `fail()` là `true`; `good()`, `bad()` và `eof()` đều là `false` (S6).
> 4. `fin.seekg(0, ios::end); streampos size = fin.tellg(); fin.seekg(0, ios::beg);` (S7–S8).
> 5. `mem_block` là con trỏ tới vùng đệm byte (`const char*` cho `write`, `char*` cho `read`), còn `size` là số byte cần truyền (S9).
> 6. Ghi `n` trước để bên đọc biết có bao nhiêu phần tử theo sau mà cấp phát mảng đủ lớn; tổng kích thước là $4 + 4 \times 4 = 20$ byte (S10).
> 7. Vì `sName` là một con trỏ (địa chỉ RAM) chứ không phải mảng ký tự — lưu nó chỉ ghi lại một địa chỉ sẽ mất hiệu lực ở lần chạy sau. Có thể sửa bằng cách (a) tuần tự hóa tiền tố độ dài `[ID][len][chars][price]` hoặc (b) thay `char* sName` bằng mảng cố định `char sName[32]` (S11).
> 8. $\text{offset}(5) = 4 + 5 \times 40 = 204$ byte tính từ `ios::beg` (S8, S11).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week10a.pdf` (*Week 10a: Binary File*, slide 1–12), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — chương về Input, Output, and Files.
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — chương về File I/O.

Bài trước: [[vi/Courses/CS160/Lecture-9-Stack-and-Queue|Bài 9]] · Môn học: [[vi/Courses/CS160/index|CS160]]
