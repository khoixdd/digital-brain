---
title: Bài 7.1 — Con trỏ và Bộ nhớ động (Pointers and Dynamic Memory)
note_id: programming-and-algorithms-pointers-and-dynamic-memory
lang: vi
type: article
order: 71
sources:
  - "Programming: weekly slides 7a (local source) (slides 1–32)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (các chương về con trỏ, mô hình bộ nhớ và cấp phát động); Walter Savitch, Absolute C++ (các chương về con trỏ và mảng động)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 8c3b75efe4d1
tags:
  - programming-and-algorithms
  - pointers
  - dynamic-memory
  - memory-management
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 7a (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide: ví dụ so sánh, lần vết từng bước, chương trình và lời giải. Các khối **Tìm hiểu thêm (Going further)** là tùy chọn; lần đọc đầu có thể bỏ qua.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Cho đến giờ, mọi mảng bạn viết đều có kích thước cố định **ngay lúc viết chương trình**: `int a[5];`, `Item shop[100];` ([[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]]). Nhưng nhiều khi kích thước chỉ biết được **lúc chương trình đang chạy**: trong tệp có bao nhiêu sinh viên? Người dùng muốn nhập bao nhiêu món hàng? Con trỏ (pointer) giải quyết chuyện này. Nó cho phép chương trình xin thêm bộ nhớ trong lúc chạy, nhờ vậy các cấu trúc dữ liệu có thể **lớn lên và thu nhỏ lại** khi cần (S9–S10).

Bài này xây dựng khả năng đó qua năm bước:

1. bộ nhớ được tổ chức thế nào, và **địa chỉ (address)** là gì (S3–S4);
2. **con trỏ** là gì và khai báo thế nào (S5–S12);
3. xin bộ nhớ bằng `new` và trả lại bằng `delete` (S13–S18);
4. con trỏ dùng với **hàm** và **struct** (S19–S21);
5. **mảng động (dynamic array)**: mảng có kích thước được quyết định lúc chạy (S22–S32).

**Trước khi bắt đầu**, hãy chắc rằng bạn đã quen với: biến và kiểu dữ liệu, mảng và `struct` ([[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]]), và tham số truyền tham chiếu (`int& x`, [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]]).

## 1. Bộ nhớ: một dãy dài các ô được đánh số

### 1.1 Ô nhớ và địa chỉ

Khi chương trình chạy, các biến của nó nằm trong **RAM** (Random Access Memory), **bộ nhớ chính (primary memory)** của máy tính. Tệp trên ổ đĩa là **bộ nhớ phụ (secondary memory)** (S3). RAM được dùng chung: **hệ điều hành** dùng một phần, và mỗi **ứng dụng** dùng một phần cho biến và hàm của mình (S3).

Hãy hình dung RAM như một dãy hộp rất dài (S3):

- mỗi hộp, gọi là một **ô nhớ (cell)**, chứa **1 byte** (8 bit);
- mỗi ô có một con số, gọi là **địa chỉ** của nó, bắt đầu từ 0;
- RAM 4 GB có khoảng 4 tỉ ô, với địa chỉ từ $0$ đến $2^{32} - 1$ (S3).

```text
address:   0     1     2     3    ...   65    66    67    68   ...   2^32-1
         [   ] [   ] [   ] [   ]  ... [   ] [   ] [   ] [   ]  ...  [   ]
```

> [!note] Bổ sung — Một hình ảnh so sánh
> Hãy nghĩ tới một con đường có các ngôi nhà đánh số 0, 1, 2, … Mỗi nhà chứa được một món nhỏ (một byte). Muốn tìm một món, bạn cần **số nhà** của nó. Trong máy tính, số nhà chính là **địa chỉ**.

### 1.2 Một biến nằm ở đâu

Chuyện gì xảy ra khi bạn viết `int x;`? (S4)

1. Máy tính dành ra **một nhóm ô nhớ liền nhau**.
2. Tên `x` được gắn với ô **đầu tiên** trong nhóm.
3. Bao nhiêu ô? Tùy kiểu dữ liệu. Một `int` thường cần 4 byte, tức 4 ô.

Vì vậy **địa chỉ của một biến là địa chỉ ô đầu tiên của nó** (S4). Nếu `x` chiếm các ô 65, 66, 67 và 68 thì địa chỉ của `x` là 65. Ngay sau `int x;`, các ô vẫn chứa những gì còn sót lại từ trước, tức là các giá trị không xác định, ghi là `?`.

```text
int x;
          65    66    67    68
   x   [  ? ] [  ? ] [  ? ] [  ? ]        address of x = 65
```

Khi bạn gán `x = 1057;`, giá trị được **chia thành từng byte**, và mỗi byte được lưu vào một ô, **bắt đầu từ ô đầu tiên** (S4). Slide ghi kết quả là `21 4 0 0`:

```text
x = 1057;
          65    66    67    68
   x   [ 21 ] [  4 ] [  0 ] [  0 ]
```

> [!example]- Tìm hiểu thêm — Vì sao 1057 được lưu thành `21 4 0 0`?
> Slide ghi các byte ở hệ **thập lục phân (hexadecimal)**, tức cơ số 16. Trong hệ này, $1057 = 4 \times 256 + 33$, nên 1057 là `0x421`: byte thấp là `0x21` (33 ở hệ thập phân) và byte kế tiếp là `0x04`. Hầu hết máy PC lưu **byte thấp trước**; thứ tự này gọi là *little-endian*. Vì thế bốn ô chứa `21`, `4`, `0`, `0`.
>
> Bạn có thể tự kiểm tra. Chương trình sau in bốn byte của `x` ở hệ thập lục phân:
>
> ```cpp
> #include <cstdio>
>
> int main() {
>     int x = 1057;
>     const unsigned char* b = reinterpret_cast<const unsigned char*>(&x);
>     for (int i = 0; i < 4; i++)
>         std::printf("%x ", b[i]);   // print each byte in hexadecimal
>     std::printf("\n");
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 21 4 0 0
> ```

> [!question]- Tự kiểm tra
> Một `double` thường chiếm 8 byte. Nếu `double d;` được đặt bắt đầu từ ô 200 thì nó chiếm những ô nào, và địa chỉ của `d` là bao nhiêu?
>
> **Đáp án.** Các ô từ 200 đến 207; địa chỉ của `d` là 200, tức địa chỉ ô đầu tiên của nó.

## 2. Con trỏ là gì?

### 2.1 Một biến lưu địa chỉ

**Con trỏ** chỉ là một loại biến khác (S5). Biến `int` lưu một số nguyên; biến `float` lưu một số thực; còn **biến con trỏ lưu một địa chỉ**, tức vị trí của một biến hay đối tượng khác trong bộ nhớ (S5–S6). Ta nói con trỏ **trỏ tới (points to)** biến đó.

Giống mọi biến khác, con trỏ có các ô nhớ riêng của nó. Thứ được ghi trong các ô đó là một địa chỉ (S6). Vậy **giá trị của một con trỏ là một vị trí trong bộ nhớ** (S6).

```text
     p                        x
  [  65  ]  ───────────►  [ 1057 ]
  a pointer               an int at address 65
  (its value is 65)
```

> [!note] Bổ sung — Tiếp tục hình ảnh so sánh
> Nếu `x` là một ngôi nhà, thì con trỏ là **một mẩu giấy ghi số nhà**. Mẩu giấy không phải là ngôi nhà. Nhưng cầm mẩu giấy, bạn có thể tìm tới nhà, xem bên trong, hoặc thay đổi đồ đạc bên trong.

Con trỏ phải được **định nghĩa** (khai báo) và **khởi tạo** (gán giá trị ban đầu) trước khi dùng (S5). Ta có thể có con trỏ tới số nguyên, số thực, ký tự, struct và đối tượng. **Mỗi loại là một kiểu con trỏ khác nhau**: con trỏ tới `int` không cùng kiểu với con trỏ tới `float` (S7).

> [!note] Bổ sung — Vì sao kiểu lại quan trọng?
> Một địa chỉ chỉ cho biết dữ liệu **bắt đầu** ở đâu. Kiểu cho máy biết **phải đọc bao nhiêu ô và hiểu chúng ra sao**: 4 ô là một số nguyên với `int*`, 1 ô là một ký tự với `char*`, v.v.

### 2.2 Khai báo con trỏ

Đặt dấu `*` sau tên kiểu (S8):

```cpp
int* p1;    // p1 can store the address of an int
float* p2;  // p2 can store the address of a float
```

Đọc `int* p1` là "**p1 là con trỏ tới int**".

Cách thứ hai là đặt một tên mới cho kiểu con trỏ bằng `typedef` (S8):

```cpp
typedef int* int_pointer;  // int_pointer now means "int*"
int_pointer p1;            // same as: int* p1;
```

### 2.3 Vì sao cần con trỏ?

Có thể bạn đang thắc mắc tại sao lại cần con trỏ (S9). Con trỏ giúp ta dùng được **các cấu trúc dữ liệu lớn lên và thu nhỏ lại trong lúc chương trình chạy** (S9). Ứng dụng đầu tiên bạn sẽ gặp: chọn **kích thước mảng lúc chạy** thay vì lúc biên dịch. Chẳng hạn, một danh sách tên có thể lấy kích thước từ người dùng trong lúc chương trình chạy, điều mà mảng kích thước cố định không làm được (S10). Mục 5 sẽ chỉ cách làm.

### 2.4 Một cái bẫy, và giá trị khởi đầu tốt nhất

Các biến sau có kiểu gì? (S11)

```cpp
int* ptr1, obj1;      // watch out!
char* ptr2, *ptr3;
float obj2, *ptr4;
```

Dấu `*` thuộc về **từng tên riêng lẻ**, không thuộc về kiểu đứng đầu:

| Biến | Kiểu | Vì sao |
| --- | --- | --- |
| `ptr1` | `int*` | có dấu `*` |
| `obj1` | `int` | **không có `*`** nên chỉ là `int` thường: đây là cái bẫy |
| `ptr2`, `ptr3` | `char*` | cả hai đều có `*` |
| `obj2` | `float` | không có `*` |
| `ptr4` | `float*` | có dấu `*` |

**Con trỏ cục bộ bắt đầu với giá trị gì?** Câu trả lời của slide: **rác (garbage)** (S11). Giống một `int` chưa khởi tạo, con trỏ chưa khởi tạo chứa bất kỳ bit nào còn sót trong các ô của nó, nên nó "trỏ" tới một chỗ ngẫu nhiên. Dùng nó là một lỗi nghiêm trọng.

**Giá trị khởi đầu tốt nhất cho con trỏ là `nullptr`** (S11). `nullptr` nghĩa là "con trỏ này chưa trỏ tới đâu cả", và bạn có thể kiểm tra điều đó.

```cpp
int* p = nullptr;   // safe: clearly points nowhere
```

> [!tip] Bổ sung — Một thói quen để tránh bẫy
> Khai báo **mỗi con trỏ một dòng** và luôn gán giá trị cho nó: `int* p = nullptr;`

### 2.5 Lấy địa chỉ bằng `&`

Để con trỏ trỏ tới một biến đã có, dùng **toán tử lấy địa chỉ (address-of operator)** `&` (S12):

```cpp
int variable;
int* ptr1 = &variable;   // ptr1 now holds the address of variable
```

`&variable` nghĩa là "địa chỉ của `variable`".

Để đi theo chiều ngược lại, từ địa chỉ tới giá trị được lưu ở đó, ta viết `*` trước con trỏ. Việc này gọi là **giải tham chiếu (dereferencing)**, và mục 3 sẽ giới thiệu kỹ (S15).

> [!example] Bổ sung — `&` và `*` trong một chương trình nhỏ
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int x = 1057;
>     int* p = &x;          // p stores the address of x
>
>     cout << "x  = " << x << '\n';
>     cout << "*p = " << *p << '\n';          // follow the address: read x
>     cout << "p == &x ? " << (p == &x) << '\n';
>
>     *p = 2024;            // follow the address: write into x
>     cout << "x  = " << x << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> x  = 1057
> *p = 1057
> p == &x ? 1
> x  = 2024
> ```
>
> Dòng cuối cho thấy ý chính: ta chưa hề viết `x = 2024`, vậy mà `x` vẫn đổi. Ghi vào `*p` là ghi vào thứ mà `p` trỏ tới.

> [!warning] Bổ sung — Mỗi ký hiệu `*` và `&` có hai nghĩa
> | Ký hiệu | Trong khai báo | Trong biểu thức |
> | --- | --- | --- |
> | `*` | `int* p;` — "p là con trỏ tới int" | `*p` — "giá trị tại địa chỉ trong p" (giải tham chiếu) |
> | `&` | `int& r = x;` — "r là tham chiếu tới x" (Bài 4) | `&x` — "địa chỉ của x" |
>
> Hãy tự hỏi: mình đang **khai báo** một thứ, hay đang **sử dụng** nó?

> [!question]- Tự kiểm tra
> Sau `int a = 3; int* p = &a; *p = *p + 4;` thì `a` bằng bao nhiêu?
>
> **Đáp án.** `7`. `*p` chính là `a`, nên dòng đó có nghĩa là `a = a + 4`.

## 3. Xin bộ nhớ trong lúc chương trình chạy

### 3.1 `new`: lấy một khối bộ nhớ mới

Đến giờ, con trỏ chỉ trỏ tới một biến đã có tên. Giờ tới phần thú vị: chương trình có thể **cấp phát bộ nhớ động (allocate memory dynamically)**, tức là xin bộ nhớ **trong lúc đang chạy**, rồi lưu địa chỉ của vùng nhớ đó vào một con trỏ (S13):

```cpp
int* ptr1 = new int;
```

Hình dưới đây gọi là **sơ đồ con trỏ (pointer diagram)**. Nó giúp bạn thấy vùng nhớ nào đã được cấp phát và mỗi con trỏ đang trỏ tới đâu (S13–S14). Hộp bên trái là con trỏ, mũi tên cho biết nó trỏ tới đâu, hộp bên phải là vùng nhớ mới.

```text
   ptr1
  [  ●──]──────►  [  ?  ]
                  dynamic variable (an int, no name)
```

Những điều cần biết về `int* ptr1 = new int;` (S14):

- khối nhớ mới có kích thước **một `int`**;
- nội dung của nó **chưa được khởi tạo**: dấu `?` trong sơ đồ;
- `new` là một **toán tử**: nó trả về **địa chỉ** của khối vừa cấp phát.

> [!note] Bổ sung — "Một biến không có tên"
> `int` mới này **không có tên** riêng. Cách duy nhất để tới được nó là qua địa chỉ lưu trong `ptr1`. Nếu làm mất địa chỉ đó, bạn mất luôn khối nhớ (xem *rò rỉ bộ nhớ* ở mục 5.3).
>
> Lập trình viên gọi vùng bộ nhớ này là **heap** (hay *free store*). Các biến cục bộ thông thường, kể cả bản thân con trỏ `ptr1`, nằm ở một vùng khác gọi là **stack**, và chúng tự biến mất khi khối lệnh kết thúc.

### 3.2 Giải tham chiếu: dùng vùng nhớ

Giờ ta đã có con trỏ tới một vùng nhớ. Làm sao **ghi giá trị vào đó, hay đọc nó ra**? Bằng cách **giải tham chiếu** con trỏ với `*` (S15):

```cpp
*ptr1 = 10;   // "store 10 at the address held in ptr1"
```

Đây là **chuỗi thao tác hoàn chỉnh** trên slide (S16): cấp phát, sử dụng, giải phóng.

```cpp
int* ptr1;
ptr1 = new int;
*ptr1 = 10;
// ...
cout << *ptr1;   // displays 10
delete ptr1;
```

```text
   ptr1
  [  ●──]──────►  [ 10 ]
                  dynamic variable
```

> [!example] Bổ sung — Từng bước một
> | Dòng | Chuyện gì xảy ra | `ptr1` | khối nhớ |
> | --- | --- | --- | --- |
> | `int* ptr1;` | một con trỏ được tạo | rác | — |
> | `ptr1 = new int;` | một `int` mới được cấp phát; địa chỉ của nó được lưu vào `ptr1` | địa chỉ của khối | `?` |
> | `*ptr1 = 10;` | ghi 10 vào khối | (không đổi) | `10` |
> | `cout << *ptr1;` | đọc giá trị trong khối và in ra | (không đổi) | `10` |
> | `delete ptr1;` | trả khối nhớ lại cho hệ thống | **vẫn là địa chỉ cũ** | không còn là của bạn |
>
> Cũng chương trình đó, được làm an toàn hơn với `nullptr`:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int* ptr1 = nullptr;   // points nowhere yet
>     ptr1 = new int;        // ask for one int on the heap
>     *ptr1 = 10;            // store 10 in that int
>     cout << *ptr1 << '\n'; // displays 10
>     delete ptr1;           // give the int back
>     ptr1 = nullptr;        // forget the old address
>     cout << (ptr1 == nullptr) << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 10
> 1
> ```

### 3.3 `delete`: trả bộ nhớ lại

Dùng xong bộ nhớ động, bạn **phải thu hồi (deallocate)** nó, tức là trả nó lại cho hệ thống (S17). C++ **không** tự dọn dẹp giúp bạn: không có cơ chế "thu gom rác (garbage collection)" bắt buộc (S17). Để giải phóng, dùng toán tử `delete`:

```cpp
delete ptr1;
```

Hãy đọc kỹ lời cảnh báo trên slide: **lệnh này không xóa biến con trỏ!** (S17–S18). Những gì `delete ptr1;` thật sự làm (S18):

- nó **giải phóng khối nhớ mà `ptr1` đang trỏ tới**;
- nếu `ptr1` là `nullptr` thì nó **không làm gì cả** (an toàn);
- nó **không** đặt lại `ptr1`: `ptr1` vẫn giữ địa chỉ cũ;
- nó **không** thay đổi nội dung của vùng nhớ đó.

Slide kết thúc bằng câu "*Let's talk about the ramifications of this…*", tức "hãy bàn về hệ quả của điều này" (S18). Đây là các hệ quả đó.

> [!warning] Bổ sung — Con trỏ tới vùng nhớ đã trả lại
> Sau `delete ptr1;`, `ptr1` vẫn giữ địa chỉ cũ, nhưng vùng nhớ đó **không còn thuộc về bạn**. Con trỏ như vậy gọi là **con trỏ treo (dangling pointer)**.
>
> Hình ảnh so sánh: bạn đã trả phòng trọ nhưng vẫn giữ mẩu giấy ghi số phòng. Mẩu giấy vẫn "dùng được", nhưng có thể đã có người khác ở. Quay lại vào phòng là không được phép.
>
> Hai lỗi điển hình xảy ra từ đây:
>
> - **dùng lại nó** (`*ptr1 = 5;` sau `delete`). Trong một thử nghiệm nhỏ, chương trình có vẻ vẫn chạy vì giá trị cũ còn đó, rồi về sau mới bị crash hoặc hỏng dữ liệu;
> - **xóa hai lần** (`delete ptr1;` thêm lần nữa). Việc này làm hỏng bộ quản lý bộ nhớ.
>
> **Cách sửa chỉ cần một dòng: sau `delete ptr1;` hãy viết `ptr1 = nullptr;`** Khi đó lệnh `delete` thứ hai sẽ không làm gì, và phép kiểm tra `if (ptr1 != nullptr)` cho bạn biết con trỏ còn dùng được hay không. Slide cũng dùng đúng thói quen này cho mảng (S28).

> [!question]- Tự kiểm tra
> Đúng hay sai: sau `delete p;`, biến `p` không còn tồn tại.
>
> **Đáp án.** Sai. `p` vẫn tồn tại và vẫn giữ địa chỉ cũ. Chỉ có khối nhớ mà nó trỏ tới bị giải phóng (S17–S18).

## 4. Con trỏ với hàm và struct

### 4.1 Truyền con trỏ vào hàm

Con trỏ có thể được truyền vào hàm theo hai cách bạn đã biết (S19).

**Truyền tham trị (pass by value)**, như `int* p`: hàm nhận một **bản sao** của con trỏ.
- Địa chỉ lưu trong con trỏ của nơi gọi **không bị đổi**.
- Biến mà nó trỏ tới **có thể bị đổi**.

**Truyền tham chiếu (pass by reference)** trong C++, như `int*& p`: hàm nhận **chính con trỏ thật**.
- Địa chỉ lưu trong con trỏ của nơi gọi **có thể bị đổi**.
- Biến mà nó trỏ tới **có thể bị đổi**.

Hai ví dụ trên slide (S20):

```cpp
void doSth(int* p, int* q) {
    *p = 10; // the mem block p points to WILL be changed
    //...
    p = q;   // p is changed LOCALLY, the ACTUAL argument is NOT changed
}

void doSthElse(int*& p, int* q) {
    *p = 5;  // the mem block p points to WILL be changed
    //...
    p = q;   // the ACTUAL p will be changed outside also
}
```

> [!example] Bổ sung — Lần vết
> ```cpp
> #include <iostream>
> using namespace std;
>
> void doSth(int* p, int* q) {
>     *p = 10;  // changes the int that p points to
>     p = q;    // changes only the local copy of p
> }
>
> void doSthElse(int*& p, int* q) {
>     *p = 5;   // changes the int that p points to
>     p = q;    // changes the caller's p too
> }
>
> int main() {
>     int a = 1, b = 20;
>     int* p = &a;
>     int* q = &b;
>
>     doSth(p, q);
>     cout << "after doSth:     a=" << a << " b=" << b
>          << " p points to " << (p == &a ? "a" : "b") << '\n';
>
>     doSthElse(p, q);
>     cout << "after doSthElse: a=" << a << " b=" << b
>          << " p points to " << (p == &a ? "a" : "b") << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> after doSth:     a=10 b=20 p points to a
> after doSthElse: a=5 b=20 p points to b
> ```
>
> 1. **`doSth(p, q)`**: hàm nhận một **bản sao** của `p`, đang trỏ tới `a`. `*p = 10` ghi vào `a`, nên `a` thành 10. `p = q` chỉ đổi bản sao; `p` của `main` vẫn trỏ tới `a`.
> 2. **`doSthElse(p, q)`**: `p` của hàm **chính là** `p` của `main`. `*p = 5` ghi vào `a`, nên `a` thành 5. `p = q` làm `p` của `main` trỏ sang `b`.
>
> Quy tắc dễ nhớ: dùng `T*&` khi hàm cần **đổi chỗ mà con trỏ của nơi gọi đang trỏ tới**, chẳng hạn một hàm cấp phát bộ nhớ cho con trỏ đó.

### 4.2 Con trỏ tới struct

Con trỏ cũng có thể lưu địa chỉ của một biến `struct` (S21). Có hai cách truy cập thành viên (member) thông qua nó:

```cpp
struct Item {
    int ID;
    char sName[50];
    float price;
    int stock;
};

Item* pStruct;

(*pStruct).price = 7.5;   // dereference, then direct access with "."
pStruct->price = 7.5;     // the same thing: indirect access with "->"
```

(Slide chỉ khai báo `pStruct`; trong chương trình thật, nó phải trỏ tới một `Item` trước, như ví dụ bên dưới.)

> [!note] Bổ sung — Vì sao cần dấu ngoặc, và vì sao có `->`
> Trong C++, dấu chấm `.` được thực hiện **trước** dấu `*`. Vì vậy `*pStruct.price` sẽ có nghĩa là `*(pStruct.price)`, và đây là lỗi vì con trỏ không có thành viên nào. Dấu ngoặc trong `(*pStruct).price` có nghĩa là "đi theo con trỏ trước, rồi mới lấy `.price`". Vì cách viết này rất thường gặp, C++ cho cách viết tắt **`pStruct->price`**, đọc là "giá của món hàng mà pStruct trỏ tới".
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char sName[50];
>     float price;
>     int stock;
> };
>
> int main() {
>     Item coffee = {101, "Coffee", 3.5f, 20};
>     Item* pStruct = &coffee;
>
>     (*pStruct).price = 7.5;   // dereference, then use the dot
>     cout << coffee.price << '\n';
>
>     pStruct->price = 8.0;     // the arrow does both steps
>     cout << coffee.price << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 7.5
> 8
> ```

## 5. Mảng động

### 5.1 Vì sao cấp phát lúc chạy?

Tại sao lại cấp phát **một** số nguyên lúc chạy thay vì khai báo nó luôn? Thường thì ta không làm vậy. Cấp phát một `int` chỉ là cách để học **cơ chế** của `new` và `delete`. Công dụng thật sự là cho **mảng** (S22).

Với cấp phát động, ta có thể **đợi tới lúc chương trình chạy** mới quyết định mảng lớn bao nhiêu. Khi đã tạo, mảng vẫn có "kích thước cố định", nhưng kích thước đó giờ có thể lấy từ một **biến** (S23).

### 5.2 Cấp phát và sử dụng mảng động

Trước hết, nhắc lại tên mảng là gì. Sau `char name[21];`, tên `name` là một **địa chỉ hằng (constant address)**: địa chỉ của ký tự đầu tiên trong 21 ký tự (S24). Mảng động hoạt động y như vậy, chỉ khác là địa chỉ được lưu trong một biến con trỏ.

**Bước 1.** Khai báo một con trỏ tới **kiểu phần tử** (S25): `char* char_ptr;` cho mảng ký tự, `int* int_ptr;` cho mảng số nguyên.

**Bước 2.** Cấp phát bằng `new type[size]`, trong đó `size` có thể là biến (S26):

```cpp
int size;
int* pArr;
cout << "Please input the number of elements: ";
cin >> size;
pArr = new int[size];
```

Nếu người dùng nhập 21:

```text
   pArr
  [  ●──]──────►  [ | | | | | | | | | | | | | | | | | | | | ]
                    21 integers (elements 0 – 20)
```

**Bước 3.** Dùng nó **y như một mảng bình thường**. Sơ đồ con trỏ trông giống hệt sơ đồ của mảng tĩnh, nên các phần tử được truy cập theo cùng cách (S27):

```cpp
pArr[index] = 37;
```

### 5.3 Giải phóng: `delete[]`

Điểm khác duy nhất nằm ở cuối: bạn phải trả bộ nhớ lại, và với mảng thì viết **`delete []`** (S28):

```cpp
delete [] pArr;
```

Sau lệnh đó, `pArr` trỏ tới "vùng nhớ không còn là của bạn (not-your-memory)". Tốt nhất là viết thêm `pArr = nullptr;` (S28).

Nếu quên thu hồi, không ai khác dùng được khối nhớ đó. Lỗi này gọi là **rò rỉ bộ nhớ (memory leak)** (S28).

> [!example] Bổ sung — Một chương trình hoàn chỉnh
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int size;
>     cout << "Please input the number of elements: ";
>     cin >> size;
>
>     int* pArr = new int[size];      // size is chosen while the program runs
>
>     for (int i = 0; i < size; i++)  // use pArr exactly like an array
>         pArr[i] = (i + 1) * 10;
>
>     for (int i = 0; i < size; i++)
>         cout << pArr[i] << ' ';
>     cout << '\n';
>
>     delete[] pArr;                  // give the whole array back
>     pArr = nullptr;
>     return 0;
> }
> ```
>
> Chạy với dữ liệu nhập `4`:
>
> ```text
> Please input the number of elements: 10 20 30 40
> ```
>
> **Ghép đúng cặp.** `new` đi với `delete`; `new[]` đi với `delete[]`. Dùng lẫn lộn là lỗi.
>
> **Rò rỉ xảy ra thế nào.** Nguyên nhân thường gặp là ghi đè lên con trỏ duy nhất: `pArr = new int[10];` rồi `pArr = new int[20];` mà không có `delete[]` ở giữa. Khối nhớ đầu tiên sẽ không bao giờ truy cập hay giải phóng được nữa.

### 5.4 Lỗi segmentation fault

Một lỗi thường gặp khi dùng bộ nhớ động là **segmentation fault**: chương trình bị crash vì nó đã **truy cập vùng nhớ không phải của mình** (S29). Slide liệt kê ba nguyên nhân:

1. bạn đã **giải tham chiếu con trỏ null**;
2. bạn đã **vượt ra ngoài biên của mảng**;
3. bạn đã truy cập **vùng nhớ đã được thu hồi**.

> [!example] Bổ sung — Mỗi nguyên nhân một dòng (đừng chạy những dòng này)
> ```text
> int* p = nullptr;    *p = 1;          // 1. dereferencing nullptr
> int* a = new int[5]; a[5] = 1;        // 2. valid indices are 0..4
> delete[] a;          a[0] = 1;        // 3. using memory after delete[]
> ```
> Trường hợp 1 gần như luôn crash ngay lập tức. Trường hợp 2 và 3 có thể crash, hoặc âm thầm làm hỏng dữ liệu khác. Vì thế chúng rất khó tìm.

### 5.5 Ôn tập: làm mẫu trên bảng

Bài giảng ôn lại mọi thứ bằng một ví dụ làm trên bảng (S30):
- cấp phát động một mảng số nguyên;
- thu hồi mảng đó;
- viết vòng lặp gán giá trị;
- cấp phát động một mảng `Item`;
- chỉ ra cách truy cập tên của `Item` **thứ 3**.

> [!example]- Bổ sung — Bài làm mẫu gộp thành một chương trình
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char sName[50];
>     float price;
>     int stock;
> };
>
> int main() {
>     // 1. allocate an array of ints dynamically
>     int n = 5;
>     int* numbers = new int[n];
>
>     // 3. a loop that sets the values
>     for (int i = 0; i < n; i++)
>         numbers[i] = i * i;
>     cout << "numbers[4] = " << numbers[4] << '\n';
>
>     // 2. deallocate that array
>     delete[] numbers;
>     numbers = nullptr;
>
>     // 4. allocate an array of Items dynamically
>     int m = 3;
>     Item* items = new Item[m];
>     items[0] = {101, "Coffee", 3.5f, 20};
>     items[1] = {102, "Green Tea", 2.75f, 15};
>     items[2] = {103, "Espresso", 4.0f, 10};
>
>     // 5. the name of the 3rd Item (index 2)
>     cout << items[2].sName << '\n';
>     cout << (items + 2)->sName << '\n';
>
>     delete[] items;
>     items = nullptr;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> numbers[4] = 16
> Espresso
> Espresso
> ```
>
> Món hàng thứ 3 có **chỉ số 2**, vì đếm bắt đầu từ 0. `items[2].sName` và `(items + 2)->sName` là hai cách viết cùng một thứ; mục tiếp theo giải thích vì sao.

### 5.6 Số học con trỏ

Khi bạn viết `ptr1[3]`, phía sau đang diễn ra **số học con trỏ (pointer arithmetic)**. Hai biểu thức sau là tương đương (S31):

```cpp
ptr1[3]   <==>   *(ptr1 + 3)
```

Toán tử chỉ số `[]` **cộng chỉ số vào địa chỉ bắt đầu, rồi giải tham chiếu kết quả** (S31).

> [!note] Bổ sung — "+ 3" là 3 phần tử, không phải 3 byte
> Khi cộng một số vào con trỏ, C++ di chuyển theo từng **phần tử** nguyên vẹn. Với `int*`, `ptr1 + 1` nằm xa hơn 4 byte (một `int`), còn `ptr1 + 3` xa hơn 12 byte.
>
> ```text
> address:  1000   1004   1008   1012   1016
>         [  10  |  20  |  30  |  40  |  50  ]
>           ptr1  ptr1+1 ptr1+2 ptr1+3 ptr1+4
> ```
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int a[5] = {10, 20, 30, 40, 50};
>     int* ptr1 = a;
>
>     cout << ptr1[3] << ' ' << *(ptr1 + 3) << '\n';   // the same element
>
>     // how many bytes apart are ptr1 and ptr1 + 1?
>     const char* start = reinterpret_cast<const char*>(ptr1);
>     const char* next  = reinterpret_cast<const char*>(ptr1 + 1);
>     cout << "bytes between ptr1 and ptr1+1: " << (next - start) << '\n';
>     cout << "sizeof(int) = " << sizeof(int) << '\n';
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 40 40
> bytes between ptr1 and ptr1+1: 4
> sizeof(int) = 4
> ```
>
> (Các địa chỉ 1000, 1004, … trong sơ đồ là số minh họa; địa chỉ thật thay đổi mỗi lần chạy.)

### 5.7 Bài tập: hệ thống quản lý cửa hàng với tên động

Bài giảng kết thúc bằng một bài tập (S32): cải tiến **hệ thống quản lý cửa hàng (Shop Management System)** của tuần 5 ([[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]]) để **tên món hàng là một mảng ký tự động**, tức `char*` thay vì `char sName[50]`.

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước)
> Ý tưởng: mỗi tên được cấp một vùng nhớ heap **vừa đúng** độ dài cần thiết, `strlen(name) + 1` ký tự. Phần `+ 1` dành cho ký tự `'\0'` kết thúc mọi chuỗi C. Khi chương trình kết thúc, giải phóng **từng tên trước**, rồi mới tới mảng các món hàng.
>
> ```cpp
> #include <iostream>
> #include <cstring>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;      // was: char sName[50];
>     float price;
>     int stock;
> };
>
> // Copy a name into a new heap buffer that is exactly big enough.
> void setName(Item& item, const char* name) {
>     item.sName = new char[strlen(name) + 1];   // +1 for the '\0' at the end
>     strcpy(item.sName, name);
> }
>
> void changeName(Item& item, const char* newName) {
>     delete[] item.sName;                       // free the old buffer first
>     setName(item, newName);
> }
>
> int main() {
>     int n = 2;
>     Item* shop = new Item[n];
>
>     shop[0] = {101, nullptr, 3.5f, 20};
>     setName(shop[0], "Arabica Coffee");
>     shop[1] = {102, nullptr, 4.5f, 12};
>     setName(shop[1], "Matcha Latte");
>
>     changeName(shop[1], "Iced Matcha Latte");
>
>     for (int i = 0; i < n; i++)
>         cout << shop[i].ID << " | " << shop[i].sName << " | " << shop[i].price << '\n';
>
>     for (int i = 0; i < n; i++)                // free every name first ...
>         delete[] shop[i].sName;
>     delete[] shop;                             // ... then the array of items
>     shop = nullptr;
>     return 0;
> }
> ```
>
> Kết quả (đã kiểm tra thêm bằng AddressSanitizer: không rò rỉ, không truy cập sai):
>
> ```text
> 101 | Arabica Coffee | 3.5
> 102 | Iced Matcha Latte | 4.5
> ```
>
> **Vì sao phải giải phóng các tên trước?** Nếu `delete[] shop;` chạy trước, các con trỏ `sName` nằm bên trong từng món hàng sẽ mất theo, và các vùng nhớ chứa tên sẽ không bao giờ giải phóng được nữa: rò rỉ bộ nhớ.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Lần vết code con trỏ** bằng sơ đồ con trỏ: `&x`, `*p`, gán thông qua `*p` (S12, S15–S16).
> - **Bẫy khai báo**: kiểu của từng tên trong `int* ptr1, obj1;` (S11).
> - **`delete p;` làm gì và không làm gì**; vì sao nên gán `p = nullptr;` sau đó (S17–S18, S28).
> - **Con trỏ theo tham trị và tham chiếu** (`int*` và `int*&`): lần vết `doSth` / `doSthElse` (S19–S20).
> - **`(*p).member` và `p->member`**, và vì sao `*p.member` là sai (S21).
> - **Mảng động**: `new int[n]` … `delete[]`; rò rỉ bộ nhớ; ba nguyên nhân gây segmentation fault (S26–S29).
> - **`a[i]` bằng `*(a + i)`**; `+ i` dịch đi i phần tử (S31).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **`int* a, b;` tạo một con trỏ và một `int`.** Dấu `*` chỉ áp dụng cho `a`. Hãy viết mỗi khai báo một dòng (S11).
- **"`delete p;` xóa `p`."** Không: nó giải phóng khối nhớ mà `p` trỏ tới. `p` vẫn tồn tại và vẫn giữ địa chỉ cũ. Hãy viết tiếp `p = nullptr;` (S17–S18, S28).
- **"C++ tự giải phóng bộ nhớ cho mình."** Không đúng với `new`: mỗi `new` cần một `delete`, mỗi `new[]` cần một `delete[]` (S17, S28).
- **`p = q` bên trong hàm.** Với `int* p`, nó chỉ đổi bản sao trong hàm; với `int*& p`, nó đổi con trỏ của nơi gọi. Cả hai đều đổi được `*p` (S19–S20).
- **`*pStruct.price` là sai.** Hãy viết `(*pStruct).price`, hoặc tốt hơn là `pStruct->price` (S21).
- **Mảng động không tự lớn lên.** `new int[size]` cố định kích thước ngay lúc cấp phát; khác biệt duy nhất so với `int a[N]` là `size` có thể là biến (S23).
- **`ptr + 3` dịch đi 3 phần tử, không phải 3 byte** (S31).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Bộ nhớ gồm các ô 1 byte được đánh số; địa chỉ của biến là địa chỉ ô đầu tiên | `&x` | S3–S4 |
| Con trỏ lưu một địa chỉ | `int* p = &x;` | S5–S8, S12 |
| Khởi đầu con trỏ bằng `nullptr`, không bao giờ để rác | `int* p = nullptr;` | S11 |
| Cấp phát một giá trị lúc chạy | `p = new int;` | S13–S14 |
| Đọc hoặc ghi qua con trỏ (giải tham chiếu) | `*p = 10;` | S15–S16 |
| Trả bộ nhớ lại, rồi quên địa chỉ đi | `delete p; p = nullptr;` | S17–S18 |
| Đổi con trỏ của nơi gọi từ trong hàm | `void f(int*& p)` | S19–S20 |
| Thành viên qua con trỏ | `pStruct->price` | S21 |
| Mảng có kích thước lúc chạy | `int* a = new int[n];` … `delete[] a;` | S22–S28 |
| Crash: null, vượt biên, đã giải phóng | — | S29 |
| Truy cập chỉ số là số học con trỏ | `a[i]` ≡ `*(a + i)` | S31 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **address** (địa chỉ) | số hiệu của một ô nhớ; địa chỉ của biến là địa chỉ ô đầu tiên của nó |
| **pointer** (con trỏ) | biến có giá trị là một địa chỉ |
| **`nullptr`** | giá trị mang nghĩa "không trỏ tới đâu cả" |
| **address-of `&`** (lấy địa chỉ) | `&x` cho địa chỉ của `x` |
| **dereference `*`** (giải tham chiếu) | `*p` là giá trị lưu tại địa chỉ trong `p` |
| **dynamic allocation** (cấp phát động) | xin bộ nhớ trong lúc chương trình chạy (`new`, `new[]`) |
| **deallocation** (thu hồi) | trả bộ nhớ đó lại (`delete`, `delete[]`) |
| **pointer diagram** (sơ đồ con trỏ) | hình vẽ con trỏ là các hộp, có mũi tên chỉ tới vùng nhớ chúng trỏ tới |
| **dangling pointer** (con trỏ treo) | con trỏ vẫn giữ địa chỉ của vùng nhớ đã được trả lại |
| **memory leak** (rò rỉ bộ nhớ) | bộ nhớ đã cấp phát nhưng không bao giờ được giải phóng |
| **segmentation fault** | crash do truy cập vùng nhớ không phải của mình |
| **pointer arithmetic** (số học con trỏ) | cộng một số nguyên vào con trỏ để dịch đi theo từng phần tử |

## Câu hỏi ôn tập

1. Trong RAM 4 GB ở slide 3, mỗi ô lớn bao nhiêu, và địa chỉ nằm trong khoảng nào?
2. Sau `int x;`, điều gì quyết định `x` dùng bao nhiêu ô, và địa chỉ của ô nào được gọi là "địa chỉ của `x`"?
3. Cho biết kiểu của từng biến: `int* ptr1, obj1; float obj2, *ptr4;`. Một con trỏ cục bộ có giá trị gì nếu bạn không khởi tạo nó?
4. `int* p = &variable;` và `int* p = new int;` khác nhau thế nào?
5. Nêu bốn điều về `delete ptr1;` trong slide 17–18. Vì sao nên viết `ptr1 = nullptr;` ngay sau đó?
6. Với `doSth(p, q)` và `doSthElse(p, q)` ở slide 20, hàm nào có thể làm `p` của nơi gọi trỏ sang chỗ khác?
7. Vì sao `*pStruct.price = 7.5;` không biên dịch được, và cách viết đúng ngắn gọn hơn là gì?
8. Làm sao cấp phát và giải phóng một mảng `size` số nguyên với kích thước do người dùng nhập? Nếu bỏ qua bước giải phóng thì gặp lỗi gì?
9. Liệt kê ba nguyên nhân gây segmentation fault ở slide 29.
10. Viết lại `items[2].sName` mà không dùng `[]`, bằng số học con trỏ và `->`.

> [!question]- Đáp án ngắn
> 1. Mỗi ô là 1 byte; địa chỉ đi từ $0$ đến $2^{32} - 1$ (S3).
> 2. Kiểu dữ liệu quyết định số ô; địa chỉ của `x` là địa chỉ ô **đầu tiên** của nó (S4).
> 3. `ptr1`: `int*`; `obj1`: `int`; `obj2`: `float`; `ptr4`: `float*`. Con trỏ cục bộ chưa khởi tạo chứa **rác**; hãy khởi đầu nó bằng `nullptr` (S11).
> 4. `&variable` trỏ tới một biến đã tồn tại và có tên. `new int` tạo một `int` mới, không có tên, trong lúc chương trình chạy; nó tồn tại cho tới khi bạn `delete` nó (S12–S14, S17).
> 5. Nó giải phóng khối nhớ mà `ptr1` trỏ tới; nó không làm gì nếu `ptr1` là `nullptr`; nó không đặt lại `ptr1`; nó không đổi nội dung vùng nhớ (S17–S18). Gán `ptr1 = nullptr;` giúp tránh vô tình dùng lại hay xóa lại khối nhớ đã giải phóng (S28).
> 6. Chỉ `doSthElse`, vì tham số của nó là `int*&`, một tham chiếu tới con trỏ của nơi gọi (S19–S20).
> 7. Dấu `.` được thực hiện trước `*`, nên trình biên dịch cố lấy `.price` của một con trỏ. Hãy viết `pStruct->price = 7.5;` (S21).
> 8. `cin >> size; int* pArr = new int[size];` … `delete [] pArr; pArr = nullptr;`. Bỏ qua `delete []` sẽ gây **rò rỉ bộ nhớ** (S26, S28).
> 9. Giải tham chiếu con trỏ null, vượt ra ngoài biên mảng, dùng vùng nhớ đã được thu hồi (S29).
> 10. `(items + 2)->sName`, vì `items[2]` chính là `*(items + 2)` (S21, S31).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 7a (local source)` (*Week 7a: Pointers and Dynamic Memory*, slide 1–32), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy và §7 giáo trình.
- Stephen Prata, *C++ Primer Plus*, SAMS: các chương về con trỏ, free store và số học con trỏ.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley: các chương về con trỏ và mảng động.

Bài trước: [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]] · Bài sau: [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
