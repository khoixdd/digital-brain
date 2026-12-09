---
title: "Bài 7.1 — Con trỏ và Bộ nhớ động (Pointers and Dynamic Memory)"
note_id: cs160-lecture-7-1
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "7.1"
order: 71
sources:
  - "CS160_Week7a.pdf (slides 1–32)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (các chương về con trỏ, mô hình bộ nhớ và cấp phát động); Walter Savitch, Absolute C++ (các chương về con trỏ và mảng động)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "7e0bed00c043"
tags: [cs160, pointers, dynamic-memory, memory-management, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week7a.pdf` (slide 1–32). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung** (Supplementary) là phần giải thích, sơ đồ bộ nhớ, lời giải mẫu và code chạy được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5]]: mảng kích thước cố định, bố cục bộ nhớ hàng trước (row-major) và định nghĩa `struct`.

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 7 giới thiệu **Con trỏ & Cấp phát bộ nhớ động** (*Pointers & Dynamic memory allocation*, việc ghép với `CS160_Week7a.pdf` được suy ra từ tiêu đề *Week 7a: Pointers and Dynamic Memory*). Ở [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5]], sức chứa của mảng như `int a[5];` hay `Item shop[100];` phải được ấn định ngay tại thời điểm biên dịch (compile time). Bài học này giải thích cách các biến chiếm dụng RAM được đánh địa chỉ theo byte, cách **biến con trỏ (pointer variable)** lưu trữ và thao tác địa chỉ bộ nhớ, cũng như cách `new` / `delete` (và `new[]` / `delete[]`) cấp phát và giải phóng **bộ nhớ động (dynamic memory)** tại thời điểm chạy (run time) (S1–S2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích cách RAM được tổ chức thành các ô 1-byte có đánh số địa chỉ và cách các biến nhiều byte (như `int`) được lưu bắt đầu từ địa chỉ đầu tiên của chúng;
- khai báo và khởi tạo con trỏ an toàn (tránh bẫy khai báo nhiều biến trên cùng một dòng và tránh giá trị rác chưa khởi tạo bằng `nullptr` hoặc `&variable`);
- cấp phát và giải phóng biến động đơn lẻ bằng `new` và `delete`, đọc/ghi vùng nhớ đích qua phép giải tham chiếu (dereferencing `*`), và giải thích vì sao `delete` có thể để lại con trỏ treo (dangling pointer);
- truyền con trỏ vào hàm theo giá trị (`int*`) vs. theo tham chiếu (`int*&`), và truy cập thành viên `struct` qua con trỏ bằng `(*p).member` và `p->member`;
- cấp phát và giải phóng mảng động bằng `new[]` và `delete[]`, tránh rò rỉ bộ nhớ (memory leak) và lỗi phân đoạn (segmentation fault), đồng thời liên hệ chỉ số mảng `ptr[i]` với số học con trỏ `*(ptr + i)`.

## 1. Bộ nhớ máy tính và địa chỉ bộ nhớ

### 1.1 Tổ chức RAM và các ô 1-byte

Chương trình máy tính thực thi bên trong **RAM (Random Access Memory)**, tức **bộ nhớ chính (primary memory)** phân biệt với bộ nhớ thứ cấp (secondary memory) (S3). RAM được quản lý bởi **hệ điều hành (operating system)** và các **ứng dụng** (nơi lưu trữ biến và hàm) (S3). Về mặt mô hình, RAM là một dãy tuyến tính các **ô nhớ 1-byte (1-byte cells)** (S3):

- Một thanh RAM **4 GB** chứa khoảng **4 tỷ** ô nhớ 1-byte ($4 \times 2^{30} = 2^{32}$ byte) (S3).
- Mỗi ô 1-byte có một **số địa chỉ (address number)** duy nhất; trong không gian địa chỉ 4 GB, địa chỉ byte chạy từ $0$ đến $2^{32} - 1$ (S3):

```text
Address:
  0     -->  [ ][ ][ ][ ][ ][ ][ ][ ]
             [ ][ ][ ][ ][ ][ ][ ][ ]
             ...
             [ ][ ][ ][ ][ ][ ][ ][ ]
2^32-1  -->  [ ][ ][ ][ ][ ][ ][ ][ ]   (4 GB RAM = 2^32 1-byte cells)
```

> [!note] Bổ sung — Không gian địa chỉ 32-bit vs. 64-bit và Stack vs. Heap
> Slide 3 minh họa mô hình RAM 4 GB ($2^{32}$ byte), trong đó mỗi địa chỉ vừa khít trong 32 bit (4 byte). Trên hệ thống 64-bit hiện đại, bản thân con trỏ thường chiếm **8 byte** (`sizeof(int*) == 8`) để đánh địa chỉ được vùng nhớ ảo lớn hơn 4 GB rất nhiều.
>
> Trong bộ nhớ ảo của một ứng dụng, các biến nằm ở các phân vùng khác nhau:
>
> | Vùng nhớ | Vòng đời & cấp phát | Đơn vị quản lý | Nội dung điển hình |
> | :--- | :--- | :--- | :--- |
> | **Stack** | Tự động; tạo khi vào khối/hàm, hủy khi thoát hàm | Trình biên dịch / call stack | Biến cục bộ (`int x;`), tham số, biến con trỏ (`int* ptr1;`) |
> | **Heap (Free Store)** | Động; tồn tại cho đến khi được giải phóng tường minh | Lập trình viên (`new` / `delete`) | Biến động (`new int`) và mảng kích thước xác định lúc chạy (`new int[size]`) |
>
> Hãy chú ý sự tách biệt quan trọng: biến con trỏ cục bộ `ptr1` thường nằm trên **stack**, còn địa chỉ được lưu bên trong `ptr1` sau lệnh `new int` lại trỏ tới một khối nhớ không tên trên **heap**.

### 1.2 Địa chỉ biến và lưu trữ nhiều byte

Khi một biến được khai báo, ba bước sau diễn ra (S4):

1. Một dãy các ô nhớ 1-byte liên tiếp được cấp phát.
2. Tên biến được gắn với **ô đầu tiên**.
3. **Số lượng ô nhớ** được cấp phát do **kiểu dữ liệu của biến** quyết định (S4).

Do đó, **địa chỉ của biến (variable address)** chính là **địa chỉ của ô đầu tiên** (S4). Ví dụ, khai báo `int x;` dành ra 4 ô 1-byte liên tiếp (chẳng hạn tại các địa chỉ `65, 66, 67, 68`), ban đầu chứa các giá trị chưa xác định `?` (S4):

```text
int x;
      65   66   67   68
  x [ ? ][ ? ][ ? ][ ? ]    <-- variable address of x is 65
```

Khi gán một giá trị, ví dụ `x = 1057;`, giá trị đó được chia thành từng byte và mỗi byte được lưu vào một ô bắt đầu từ ô đầu tiên (S4):

```text
x = 1057;
      65   66   67   68
  x [ 21 ][ 4 ][ 0 ][ 0 ]   <-- byte values shown on Slide 4 (little-endian hex)
```

> [!note] Bổ sung — Vì sao `1057` hiển thị thành `21 4 0 0` trên Slide 4
> Trên kiến trúc x86/x86-64, số nguyên được lưu theo thứ tự byte **little-endian** (byte có trọng số thấp nhất nằm ở địa chỉ nhỏ nhất). Đổi $1057$ sang hệ thập lục phân:
>
> $$
> 1057_{10} = 4 \times 256 + 33 = 4 \times 16^2 + 2 \times 16^1 + 1 \times 16^0 = \texttt{0x00000421}
> $$
>
> Tách `0x00000421` thành từng cụm 1-byte từ byte thấp nhất đến byte cao nhất cho ta `0x21` ($33_{10}$), `0x04` ($4_{10}$), `0x00`, `0x00` — đó là lý do Slide 4 ghi `21 4 0 0` tại các ô `65, 66, 67, 68`.
>
> Đã kiểm chứng với `g++ -std=c++17` trên Linux x86-64:
>
> ```cpp
> int x = 1057;
> const unsigned char* bytes = reinterpret_cast<const unsigned char*>(&x);
> // sizeof(x) == 4
> // Decimal bytes: 33 4 0 0
> // Hex bytes:     21 04 00 00
> ```

## 2. Giới thiệu về con trỏ

### 2.1 Con trỏ là gì

Trong C++, **con trỏ (pointer)** đơn giản là một loại biến khác mà giá trị lưu trữ bên trong nó là **địa chỉ bộ nhớ của một khối nhớ khác** (tức là nó "trỏ tới" một biến hoặc đối tượng khác) (S5–S6):

- Giống như mọi biến khác, biến con trỏ cũng được cấp phát vùng nhớ riêng trong RAM, nhưng nội dung trong ô nhớ đó là một địa chỉ thay vì dữ liệu `int`, `float`, `char` hay một đối tượng (S6).
- Con trỏ trước hết phải được **định nghĩa (defined)** và **khởi tạo (initialized)**, sau đó mới có thể **thao tác (manipulated)** (S5).
- Vì trình biên dịch cần biết có bao nhiêu byte tại địa chỉ đích và phải diễn giải chúng như thế nào, nên con trỏ trỏ tới các kiểu dữ liệu khác nhau (`int*`, `float*`, `char*`, con trỏ `struct`, hoặc con trỏ tới đối tượng lớp) là **những kiểu con trỏ khác nhau** (S7).

### 2.2 Cú pháp khai báo con trỏ

Slide 8 đưa ra hai cách khai báo một biến có kiểu địa chỉ (con trỏ) (S8):

1. **Cách 1 — Cú pháp con trỏ trực tiếp** (`<type>* <pointer name>;`):

```cpp
int* p1;    // Pointer storing the address of an int
float* p2;  // Pointer storing the address of a float
```

2. **Cách 2 — Bí danh kiểu với `typedef`** (`typedef <type>* <alias>;`):

```cpp
typedef int* int_pointer;
int_pointer p1;
```

### 2.3 Vì sao con trỏ lại cần thiết

Con trỏ là công cụ thiết yếu giúp chương trình sử dụng các **cấu trúc dữ liệu có thể phình to và thu nhỏ trong khi chương trình đang chạy** (S9). Ở bước ứng dụng đầu tiên, con trỏ cho phép ta **ấn định kích thước của một mảng tại thời điểm chạy** thay vì cố định nó tại thời điểm biên dịch — ví dụ lưu một danh sách tên có độ dài chỉ biết khi chương trình thực thi, điều mà mảng kích thước cố định thông thường không làm được (S10).

### 2.4 Bẫy khai báo, `nullptr` và toán tử lấy địa chỉ

Trong C++, dấu `*` gắn với **từng tên biến khai báo riêng lẻ**, không áp dụng chung cho toàn bộ danh sách cách nhau bởi dấu phẩy. Slide 11 chỉ ra cái bẫy kinh điển này (S11):

```cpp
int* ptr1, obj1;      // watch out! ptr1 is int*, but obj1 is a plain int
char* ptr2, *ptr3;    // both ptr2 and ptr3 are char*
float obj2, *ptr4;    // obj2 is float, ptr4 is float*
```

Hai quy tắc khởi tạo quan trọng tiếp theo (S11–S12):

- **Con trỏ cục bộ chưa khởi tạo chứa giá trị rác (garbage).** Cũng giống biến `int` cục bộ chưa khởi tạo, con trỏ cục bộ không có giá trị khởi tạo sẽ giữ một địa chỉ ngẫu nhiên còn sót lại; giải tham chiếu nó là hành vi không xác định (S11).
- **Khởi tạo con trỏ chưa dùng bằng `nullptr`.** Slide 11 nhấn mạnh **`nullptr`** là giá trị khởi đầu tốt nhất cho một con trỏ chưa trỏ tới đối tượng hợp lệ nào (S11).
- **Khởi tạo bằng toán tử lấy địa chỉ (address-of operator) `&`.** Để gán địa chỉ của một biến có sẵn vào con trỏ, dùng `&` (S12):

```cpp
int variable;
int* ptr1 = &variable;
```

> [!note] Bổ sung — Phân biệt hai vai trò của `*` và `&` trong C++
> Người mới học thường nhầm lẫn `&` và `*` vì mỗi ký hiệu có **hai nghĩa khác nhau** tùy vào việc nó xuất hiện trong **khai báo kiểu** hay trong **biểu thức**:
>
> | Ký hiệu | Trong khai báo (`T* p`, `T& r`) | Trong biểu thức (`*p`, `&x`) |
> | :--- | :--- | :--- |
> | **`*`** | Khai báo **kiểu con trỏ** (`int* ptr1;` = con trỏ tới `int`) | **Toán tử giải tham chiếu (dereference)**: truy cập giá trị tại địa chỉ được lưu (`*ptr1 = 10;`) |
> | **`&`** | Khai báo **kiểu tham chiếu** (`int*& p` = tham chiếu tới con trỏ, S19–S20) | **Toán tử lấy địa chỉ (address-of)**: trả về địa chỉ bộ nhớ của một biến (`&variable`) |
>
> Mô hình tư duy rõ ràng nhất là **định danh chung (aliasing trên stack)**: sau khi chạy `int variable = 42; int* ptr1 = &variable;`, `ptr1` giữ địa chỉ của `variable`, nên đọc hoặc ghi `*ptr1` chính là đọc hoặc sửa trực tiếp `variable`.

## 3. Cấp phát và giải phóng bộ nhớ động

### 3.1 Cấp phát bộ nhớ với `new` và sơ đồ con trỏ

Thay vì trỏ tới một biến có sẵn mang tên cụ thể, chương trình có thể **cấp phát bộ nhớ động tại thời điểm chạy** bằng toán tử `new` và gán địa chỉ trả về cho một biến con trỏ (S13–S14):

```cpp
int* ptr1 = new int;
```

Slide 13 giới thiệu **sơ đồ con trỏ (pointer diagram)** để trực quan hóa vùng nhớ đã cấp phát và đối tượng mà con trỏ đang tham chiếu (S13–S14):

```text
  +------+         +------------------+
  |      | ------> |        ?         |
  +------+         +------------------+
    ptr1             dynamic variable
```

Các tính chất chính của `int* ptr1 = new int;` được nêu trên Slide 14 (S14):

- Khối nhớ được cấp phát có kích thước bằng `sizeof(int)`.
- Nội dung bên trong khối nhớ này **chưa được khởi tạo** (`?`), không tự động bằng 0.
- `new` là một toán tử và trả về **địa chỉ bắt đầu** của vùng nhớ vừa được cấp phát.

> [!note] Bổ sung — Trực quan hóa stack vs. heap cho `int* ptr1 = new int;`
> ```mermaid
> flowchart LR
>   subgraph Stack["Stack Frame (main)"]
>     ptr1["ptr1 (int*)\nvalue: 0x55a0"]
>   end
>   subgraph Heap["Heap (Free Store)"]
>     dyn["unnamed int (4 bytes)\naddr: 0x55a0\nvalue: ? (garbage)"]
>   end
>   ptr1 --> dyn
> ```
>
> Lưu ý rằng biến `int` động trên heap **không có tên biến riêng**; cầu nối duy nhất giúp chương trình chạm tới nó là địa chỉ đang được lưu trong `ptr1`.

### 3.2 Giải tham chiếu con trỏ

Khi con trỏ đã giữ địa chỉ của một biến khác hoặc vùng nhớ cấp phát động, ta đọc hoặc ghi giá trị tại vùng nhớ đó bằng phép **giải tham chiếu (dereferencing)** với toán tử `*` (S15):

```cpp
*ptr1 = 10;
```

Slide 16 trình bày trọn vẹn chuỗi thao tác cho một biến nguyên động kèm sơ đồ con trỏ tương ứng (S16):

```cpp
int* ptr1;
ptr1 = new int;
*ptr1 = 10;
// ...
cout << *ptr1; // displays 10
delete ptr1;
```

```text
  +------+         +------------------+
  |      | ------> |        10        |
  +------+         +------------------+
    ptr1             dynamic variable
```

### 3.3 Giải phóng bộ nhớ với `delete` và con trỏ treo

Khi không còn cần vùng nhớ động nữa, lập trình viên **phải chủ động giải phóng (deallocate)** nó về lại cho hệ thống vì **C++ không yêu cầu bộ thu gom rác tự động (garbage collection)** (S17). Việc giải phóng dùng toán tử `delete` (S17):

```cpp
delete ptr1;
```

Slide 17 và 18 nhấn mạnh bốn điểm then chốt về `delete ptr1;` (S17–S18):

1. **`delete ptr1;` KHÔNG xóa biến con trỏ `ptr1`!** — `ptr1` vẫn tồn tại trên stack và vẫn có thể được gán địa chỉ mới về sau (S17–S18).
2. Thay vào đó, nó giải phóng **khối nhớ mà `ptr1` đang tham chiếu** trả lại cho bộ cấp phát (S18).
3. Gọi `delete ptr1;` khi `ptr1` là **`nullptr`** là một thao tác **no-op** (không làm gì cả, an toàn) (S18).
4. `delete ptr1;` **không đặt lại giá trị của `ptr1`** (địa chỉ lưu trong `ptr1` giữ nguyên) và **không xóa sạch nội dung của vùng nhớ** vừa giải phóng (S18).

> [!warning] Bổ sung — Hệ quả của việc `delete` không đặt lại con trỏ (S18)
> Slide 18 kết lại bằng câu *"Let's talk about the ramifications of this..."*. Vì `ptr1` vẫn giữ địa chỉ heap cũ sau khi chạy `delete ptr1;`:
>
> - **Con trỏ treo (Dangling pointer):** `ptr1` đang trỏ vào vùng nhớ mà chương trình không còn quyền sở hữu.
> - **Use-after-free (UAF):** Đọc hoặc ghi `*ptr1` sau `delete ptr1;` là truy cập vùng nhớ đã giải phóng; vì `delete` không xóa các byte cũ, `*ptr1` có thể *tỏ ra* vẫn in được `10` trong một chương trình nhỏ, trước khi âm thầm làm hỏng đối tượng khác hoặc gây crash segmentation fault!
> - **Double `delete`:** Gọi `delete ptr1;` lần thứ hai trên cùng địa chỉ khác `nullptr` sẽ làm hỏng cấu trúc quản lý của bộ cấp phát heap và gây hành vi không xác định (thường sập ngay lập tức).
> - **Thực hành tốt nhất:** Luôn gán ngay `ptr1 = nullptr;` sau `delete ptr1;` (như minh họa cho mảng ở Slide 28). Khi đó, lỡ gọi `delete ptr1;` thêm lần nữa cũng chỉ là no-op an toàn, và phép kiểm tra `if (ptr1 != nullptr)` phát hiện được việc dùng nhầm một cách tin cậy.

## 4. Con trỏ với hàm và `struct`

### 4.1 Truyền con trỏ vào hàm

Cũng như mọi kiểu tham số khác, con trỏ có thể được truyền vào hàm theo **giá trị (pass by value)** hoặc theo **tham chiếu (pass by reference)** (S19):

| Cơ chế | Cú pháp tham số | Thứ được truyền vào hàm | Giá trị đích (`*p`) | Địa chỉ con trỏ ở nơi gọi (`p`) |
| :--- | :--- | :--- | :--- | :--- |
| **Truyền tham trị** | `int* p` | Một **bản sao** của địa chỉ con trỏ | **Có thể bị sửa** | **Không thể bị sửa** ở nơi gọi |
| **Truyền tham chiếu (C++)** | `int*& p` | **Chính biến con trỏ thật** | **Có thể bị sửa** | **Có thể bị sửa** ở nơi gọi |

Slide 20 minh họa trực tiếp sự đối lập này qua hai hàm `doSth` và `doSthElse` (S20):

```cpp
void doSth(int* p, int* q) {
    *p = 10; // the mem block p points to WILL be changed
    //...
    p = q;   // p is changed LOCALLY, ACTUAL arg has NOT changed
}

void doSthElse(int*& p, int* q) {
    *p = 5;  // the mem block p points to WILL be changed
    //...
    p = q;   // the ACTUAL p will be changed outside also
}
```

> [!example] Bổ sung — Lần vết từng bước `doSth` và `doSthElse` (S20)
> Giả sử trong `main`:
> ```cpp
> int a = 1, b = 20;
> int* p = &a;
> int* q = &b;
> doSth(p, q);
> doSthElse(p, q);
> ```
>
> 1. **Gọi `doSth(p, q)`** (`p` truyền theo giá trị):
>    - Tham số `p` là một bản sao cục bộ giữ `&a`.
>    - `*p = 10;` ghi `10` vào `a`, khiến `a` thành `10`.
>    - `p = q;` chỉ đổi hướng **tham số cục bộ `p`** sang `&b`; biến `p` của `main` vẫn giữ `&a`.
>    - Kết quả đã kiểm chứng: `a=10, b=20, *p=10, p==&a? 1`.
> 2. **Gọi `doSthElse(p, q)`** (`p` truyền theo tham chiếu `int*&`):
>    - Tham số `p` là bí danh trỏ thẳng tới biến `p` của `main` (lúc này vẫn đang trỏ tới `a`).
>    - `*p = 5;` ghi đè `a` thành `5`.
>    - `p = q;` ghi đè luôn biến `p` của `main` thành `&b`!
>    - Kết quả đã kiểm chứng: `a=5, b=20, *p=20, p==&b? 1`.
>
> Truyền con trỏ theo tham chiếu (`T*&`) đặc biệt hữu ích khi hàm phụ trợ thực hiện cấp phát bộ nhớ (`p = new T;`), giải phóng và gán null (`delete p; p = nullptr;`), hoặc cập nhật con trỏ `head` của danh sách liên kết.

### 4.2 Con trỏ tới `struct`

Một con trỏ tới `struct` lưu địa chỉ bắt đầu của biến `struct` đó (S21). Slide 21 dùng cấu trúc `Item` và trình bày hai cách tương đương để truy cập thành viên thông qua `Item* pStruct` (S21):

```cpp
struct Item {
    int ID;
    char sName[50];
    float price;
    int stock;
};

Item* pStruct;

// 1. Dereference and direct member access:
(*pStruct).price = 7.5;

// 2. Indirect member access (arrow operator):
pStruct->price = 7.5;
```

> [!note] Bổ sung — Vì sao bắt buộc phải có ngoặc tròn trong `(*pStruct).price`
> Trong C++, toán tử truy cập thành viên `.` có **độ ưu tiên cao hơn** toán tử giải tham chiếu một ngôi `*`. Nếu viết `*pStruct.price` không có ngoặc tròn, trình biên dịch hiểu thành `*(pStruct.price)` và báo lỗi ngay vì `pStruct` là con trỏ chứ không phải `struct`. Cặp ngoặc `(*pStruct)` ép thực hiện giải tham chiếu trước, còn `pStruct->price` chính là cú pháp rút gọn của `(*pStruct).price`.

## 5. Mảng động và số học con trỏ

### 5.1 Từ biến động đơn lẻ đến mảng động

Việc cấp phát động một biến `int` đơn lẻ chủ yếu giúp làm quen cơ chế `new` và `delete`; giá trị thực tiễn lớn nhất nằm ở việc áp dụng cơ chế này cho **mảng (arrays)** (S22). Nhờ cấp phát động, ta có thể đợi tới **thời điểm chạy (run time)** mới quyết định kích thước mảng — mảng vẫn có "kích thước cố định" sau khi được tạo, nhưng kích thước đó nay có thể lưu trong một **biến** (S23).

Nhớ lại từ [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5]] rằng tên của một mảng khai báo tĩnh (như `char name[21];`) đóng vai trò như một **con trỏ hằng** mang giá trị là địa chỉ của phần tử đầu tiên trong dãy 21 ký tự (S24). Để cấp phát mảng động, trước hết ta khai báo một con trỏ có kiểu trỏ tới **kiểu phần tử** (S25):

```cpp
char* char_ptr; // for an array of characters
int* int_ptr;   // for an array of integers
```

Sau đó ta đọc kích thước mong muốn lúc chạy và cấp phát bằng `new <type>[<size>]` (S26):

```cpp
int size;
int* pArr;
cout << "Please input the number of elements: ";
cin >> size;
pArr = new int[size];
```

Nếu người dùng nhập `21`, sơ đồ con trỏ thu được sẽ có dạng (S26):

```text
  +------+         +-----------------------------------------------+
  |      | ------> |           21 integers (elements 0-20)         |
  +------+         +-----------------------------------------------+
    pArr
```

Vì sơ đồ con trỏ này giống hệt sơ đồ của mảng cấp phát tĩnh, ta có thể truy cập các phần tử theo **đúng cú pháp chỉ số quen thuộc** (S27):

```cpp
pArr[index] = 37;
```

### 5.2 Giải phóng mảng, rò rỉ bộ nhớ và lỗi phân đoạn

Điểm khác biệt cốt lõi khi dùng xong mảng động là ta phải giải phóng toàn bộ khối mảng về lại hệ thống bằng **`delete []`** (giải phóng mảng) (S28):

```cpp
delete [] pArr;
```

Sau khi chạy `delete [] pArr;`, `pArr` đang trỏ tới vùng nhớ không còn thuộc quyền sở hữu của bạn (S28):

```text
  +------+
  |      | ------>  not-your-memory
  +------+
    pArr
```

Slide 28 nhấn mạnh hai quy tắc (S28):

- **Đặt lại con trỏ:** Viết ngay `pArr = nullptr;` sau `delete [] pArr;` (S28).
- **Rò rỉ bộ nhớ (Memory Leaking):** Nếu quên giải phóng vùng nhớ động khi đã dùng xong, không thành phần nào khác dùng lại được khối nhớ đó trong suốt thời gian chương trình chạy; lỗi này gọi là **Memory Leaking** (S28).

Slide 29 nêu ra một trong các lỗi chạy phổ biến nhất khi dùng bộ nhớ động — **segmentation fault** (lỗi phân đoạn), nghĩa là chương trình đã truy cập vùng nhớ không thuộc về mình vì một trong ba nguyên nhân (S29):

1. Giải tham chiếu **con trỏ null** (`nullptr`).
2. Bước **ra ngoài biên của mảng** (ví dụ `pArr[-1]` hoặc `pArr[size]`).
3. Truy cập **vùng nhớ đã được giải phóng trước đó** (use-after-free).

> [!warning] Bổ sung — Luôn ghép cặp đúng `new` với `delete` và `new[]` với `delete[]`
> - Đối tượng đơn lẻ: `int* p = new int;` $\leftrightarrow$ `delete p;`
> - Mảng động: `int* a = new int[n];` $\leftrightarrow$ `delete[] a;`
>
> Dùng lẫn lộn (`delete a;` cho `new int[n]`, hoặc `delete[] p;` cho `new int`) là **hành vi không xác định (undefined behavior)** trong C++. Ngoài ra, nếu bạn gán đè `pArr = new int[m];` mà chưa gọi `delete[] pArr;` trước đó, mảng cũ sẽ mất dấu vĩnh viễn và gây **rò rỉ bộ nhớ** cho đến khi tiến trình kết thúc.

### 5.3 Bài tập ôn tập trên lớp

Slide 30 đề xuất một chuỗi năm bước luyện tập trên bảng kết hợp mảng động kiểu nguyên thủy và mảng động kiểu `struct Item` (S30):

1. Cấp phát động một mảng các số nguyên `int`.
2. Giải phóng mảng đó.
3. Viết vòng lặp để gán giá trị cho các phần tử.
4. Cấp phát động một mảng các `Item`.
5. Chỉ ra cách truy cập tên (`sName`) của **`Item` thứ 3** (tại chỉ số `2`).

> [!example]- Bổ sung — Lời giải mẫu C++17 đã kiểm chứng cho Slide 30
> ```cpp
> #include <iostream>
> #include <cstring>
>
> struct Item {
>     int ID;
>     char sName[50];
>     float price;
>     int stock;
> };
>
> int main() {
>     // 1 & 3. Allocate an array of ints dynamically and populate with a loop
>     int size = 5;
>     int* pArr = new int[size];
>     for (int i = 0; i < size; ++i) {
>         pArr[i] = (i + 1) * 10;
>     }
>
>     // 2. Deallocate the int array and null the pointer
>     delete[] pArr;
>     pArr = nullptr;
>
>     // 4. Allocate an array of Items dynamically
>     int n = 3;
>     Item* items = new Item[n];
>     items[0] = {101, "Coffee", 3.5f, 20};
>     items[1] = {102, "Green Tea", 2.75f, 15};
>     items[2] = {103, "Espresso", 4.0f, 10};
>
>     // 5. Access the name of the 3rd Item (0-based index 2):
>     std::cout << items[2].sName << '\n';       // Espresso (subscript + dot)
>     std::cout << (items + 2)->sName << '\n';   // Espresso (pointer arithmetic + arrow)
>
>     delete[] items;
>     items = nullptr;
>     return 0;
> }
> ```
>
> Kết quả đã kiểm chứng với `g++ -std=c++17`:
> ```text
> Espresso
> Espresso
> ```

### 5.4 Số học con trỏ

Khi sử dụng toán tử chỉ số `[]`, thực chất bên dưới là **số học con trỏ (pointer arithmetic)** đang diễn ra (S31). Slide 31 phát biểu sự tương đương nền tảng:

```cpp
ptr1[3]   <==>   *(ptr1 + 3)
```

Nói cách khác, `ptr1[index]` cộng thêm giá trị `index` vào địa chỉ khởi đầu `ptr1` (tự động nhân tỉ lệ theo kích thước kiểu phần tử được trỏ tới) rồi giải tham chiếu kết quả (S31).

> [!note] Bổ sung — Độ dịch byte theo tỉ lệ trong số học con trỏ
> Trong C++, khi cộng một số nguyên $i$ vào con trỏ `T* ptr`, địa chỉ không tăng thêm $i$ byte mà tăng thêm $i \cdot \text{sizeof}(T)$ byte:
>
> $$
> \text{addr}(\texttt{ptr + i}) = \text{addr}(\texttt{ptr}) + i \cdot \text{sizeof}(T)
> $$
>
> Chẳng hạn, nếu `pArr` (`int*`, `int` 4 byte) bắt đầu ở `0x1000`, thì `pArr + 1` là `0x1004` và `pArr + 3` là `0x100c`. Nếu `cPtr` (`char*`, `char` 1 byte) bắt đầu ở `0x2000`, thì `cPtr + 3` là `0x2003`. Đã kiểm chứng với `g++ -std=c++17`:
> `reinterpret_cast<const char*>(pArr + 1) - reinterpret_cast<const char*>(pArr)` bằng đúng `4` byte.

### 5.5 Bài tập: Hệ thống quản lý cửa hàng với tên mặt hàng cấp phát động

Slide 32 giao bài tập cải tiến **Hệ thống quản lý cửa hàng (Shop Management System)** đã làm ở [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5]]: định nghĩa lại trường `Name` (`sName`) của `Item` dưới dạng một **mảng ký tự cấp phát động** (`char*`) thay cho bộ đệm cố định `char sName[50]` (S32).

> [!example]- Bổ sung — Mô-đun C++17 mẫu cho Hệ thống quản lý cửa hàng với `sName` động (S32)
> Khi `sName` trở thành `char* sName`, bộ đệm chuỗi của từng mặt hàng nằm trên heap, phải được cấp phát đúng `strlen(name) + 1` byte (`+ 1` dành cho ký tự kết thúc null `'\0'`) và phải được giải phóng **trước khi** giải phóng chính mảng `shop`:
>
> ```cpp
> #include <iostream>
> #include <cstring>
>
> struct DynItem {
>     int ID;
>     char* sName;
>     float price;
>     int stock;
> };
>
> void setItem(DynItem& item, int id, const char* name, float price, int stock) {
>     item.ID = id;
>     item.sName = new char[std::strlen(name) + 1]; // +1 for '\0'
>     std::strcpy(item.sName, name);
>     item.price = price;
>     item.stock = stock;
> }
>
> void updateItemName(DynItem& item, const char* newName) {
>     delete[] item.sName; // release old buffer before reallocating
>     item.sName = new char[std::strlen(newName) + 1];
>     std::strcpy(item.sName, newName);
> }
>
> void freeShop(DynItem* shop, int n) {
>     for (int i = 0; i < n; ++i) {
>         delete[] shop[i].sName;
>         shop[i].sName = nullptr;
>     }
>     delete[] shop;
> }
>
> int main() {
>     int n = 2;
>     DynItem* shop = new DynItem[n];
>     setItem(shop[0], 101, "Arabica Coffee", 3.5f, 20);
>     setItem(shop[1], 102, "Matcha Latte", 4.5f, 12);
>
>     updateItemName(shop[1], "Iced Matcha Latte");
>     for (int i = 0; i < n; ++i) {
>         std::cout << shop[i].ID << " | " << shop[i].sName
>                   << " | $" << shop[i].price << " | stock=" << shop[i].stock << '\n';
>     }
>
>     freeShop(shop, n);
>     shop = nullptr;
>     return 0;
> }
> ```
>
> Đã kiểm chứng với `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` (không rò rỉ bộ nhớ, không UB):
> ```text
> 101 | Arabica Coffee | $3.5 | stock=20
> 102 | Iced Matcha Latte | $4.5 | stock=12
> ```

## 6. Bổ sung — Trình mô phỏng bộ nhớ, định danh chung và heap bằng Python

Đoạn mã Python thuần thư viện chuẩn có thể chạy được dưới đây mô phỏng bốn cơ chế cốt lõi của bài học: (1) các ô nhớ đánh địa chỉ theo byte và cách lưu little-endian của `int x = 1057` tại các ô `65..68` (S3–S4), (2) hiện tượng định danh chung của con trỏ và truyền con trỏ theo giá trị (`doSth`) vs. theo tham chiếu (`doSthElse`) (S20), (3) số học con trỏ theo tỉ lệ kích thước phần tử `*(pArr + idx)` (S26, S31), và (4) cơ chế kiểm tra `new`/`delete` vs. `new[]`/`delete[]` giúp phát hiện truy cập ngoài biên, use-after-free của con trỏ treo, no-op `delete nullptr`, và rò rỉ bộ nhớ (S17–S18, S28–S29).

```python
class MemoryErrorSim(Exception):
    pass


class MemorySimulator:
    def __init__(self, stack_base=65, heap_base=1000, size=2048):
        self.cells = [0] * size
        self.stack_ptr = stack_base
        self.heap_ptr = heap_base
        self.heap_blocks = {}

    def alloc_stack_int(self, value=0):
        addr = self.stack_ptr
        self.stack_ptr += 4
        self.write_int(addr, value, check_heap=False)
        return addr

    def write_int(self, addr, value, check_heap=True):
        if check_heap:
            self._check_access(addr, 4)
        for i in range(4):
            self.cells[addr + i] = (value >> (8 * i)) & 0xFF

    def read_int(self, addr, check_heap=True):
        if check_heap:
            self._check_access(addr, 4)
        val = 0
        for i in range(4):
            val |= self.cells[addr + i] << (8 * i)
        return val

    def read_bytes_hex(self, addr, count=4):
        return [f"{self.cells[addr + i]:02x}" for i in range(count)]

    def new_int(self, count=1, is_array=False):
        addr = self.heap_ptr
        total = 4 * count
        self.heap_ptr += total + 16
        self.heap_blocks[addr] = {
            "size": total,
            "is_array": is_array,
            "freed": False,
        }
        return addr

    def delete(self, addr, is_array=False):
        if addr is None:
            return "no-op (nullptr)"
        if addr not in self.heap_blocks:
            raise MemoryErrorSim(f"Segmentation fault: invalid pointer {addr}")
        blk = self.heap_blocks[addr]
        if blk["freed"]:
            raise MemoryErrorSim(f"Double delete at address {addr}")
        if blk["is_array"] != is_array:
            raise MemoryErrorSim(f"Mismatched delete/delete[] at address {addr}")
        # Mark freed without clearing cell contents (Slide 18)
        blk["freed"] = True
        return f"freed {blk['size']} bytes at {addr} (pointer still holds {addr})"

    def _check_access(self, addr, width):
        if addr is None:
            raise MemoryErrorSim("Segmentation fault: dereferenced nullptr")
        for base, blk in self.heap_blocks.items():
            if base <= addr < base + blk["size"]:
                if blk["freed"]:
                    raise MemoryErrorSim(f"Segmentation fault / UAF: address {addr} already freed")
                if addr + width > base + blk["size"]:
                    raise MemoryErrorSim(f"Segmentation fault: partial out-of-bounds at {addr}")
                return
        raise MemoryErrorSim(f"Segmentation fault: address {addr} is out of bounds")

    def leaks(self):
        return {a: b["size"] for a, b in self.heap_blocks.items() if not b["freed"]}


sim = MemorySimulator(stack_base=65, heap_base=1000)

# 1. Slide 4: int x = 1057 stored across cells 65..68
addr_x = sim.alloc_stack_int(1057)
print(f"x addr={addr_x}, bytes(hex)={sim.read_bytes_hex(addr_x)}, value={sim.read_int(addr_x, False)}")

# 2. Slide 20: pass pointer by value vs. by reference
a_addr = sim.alloc_stack_int(1)
b_addr = sim.alloc_stack_int(20)
p_box = [a_addr]

def do_sth(p_val, q_val):
    sim.write_int(p_val, 10, check_heap=False)
    p_val = q_val  # local copy only

def do_sth_else(p_ref, q_val):
    sim.write_int(p_ref[0], 5, check_heap=False)
    p_ref[0] = q_val  # updates caller's pointer

do_sth(p_box[0], b_addr)
print(f"After doSth: a={sim.read_int(a_addr, False)}, p==&a? {p_box[0] == a_addr}")
do_sth_else(p_box, b_addr)
print(f"After doSthElse: a={sim.read_int(a_addr, False)}, p==&b? {p_box[0] == b_addr}")

# 3. Dynamic array, pointer arithmetic, OOB, UAF, nullptr, and leak checks
p_arr = sim.new_int(count=4, is_array=True)
for idx in range(4):
    sim.write_int(p_arr + idx * 4, (idx + 1) * 10)
print(f"p_arr[3] via *(p_arr + 3*4) = {sim.read_int(p_arr + 3 * 4)}")

try:
    sim.read_int(p_arr + 4 * 4)
except MemoryErrorSim as err:
    print("OOB check:", err)

print("Delete array:", sim.delete(p_arr, is_array=True))
try:
    sim.read_int(p_arr)
except MemoryErrorSim as err:
    print("Dangling check:", err)

p_arr = None
print("Delete nullptr:", sim.delete(p_arr, is_array=True))

leaked = sim.new_int(count=1, is_array=False)
print("Active leaks:", sim.leaks())
print("Cleanup leak:", sim.delete(leaked, is_array=False))
print("Remaining leaks:", sim.leaks())
# x addr=65, bytes(hex)=['21', '04', '00', '00'], value=1057
# After doSth: a=10, p==&a? True
# After doSthElse: a=5, p==&b? True
# p_arr[3] via *(p_arr + 3*4) = 40
# OOB check: Segmentation fault: address 1016 is out of bounds
# Delete array: freed 16 bytes at 1000 (pointer still holds 1000)
# Dangling check: Segmentation fault / UAF: address 1000 already freed
# Delete nullptr: no-op (nullptr)
# Active leaks: {1032: 4}
# Cleanup leak: freed 4 bytes at 1032 (pointer still holds 1032)
# Remaining leaks: {}
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **`int* ptr1, obj1;` chỉ khai báo MỘT con trỏ và MỘT biến `int`, không phải hai con trỏ.** Hãy đặt dấu `*` sát trước từng biến con trỏ (`int *ptr1, *ptr2;`) hoặc khai báo mỗi con trỏ một dòng (S11).
- **`delete ptr1;` không xóa biến `ptr1` và cũng không đặt nó về `nullptr`.** Lệnh này chỉ trả khối nhớ trên heap về cho bộ cấp phát, để lại `ptr1` thành con trỏ treo mà nội dung các byte cũ chưa bị xóa sạch; luôn gán ngay `ptr1 = nullptr;` sau đó (S17–S18, S28).
- **C++ không có bộ thu gom rác tự động.** Mọi lệnh `new` phải đi kèm `delete`, và mọi `new[]` phải đi kèm `delete[]`; nếu không chương trình sẽ bị rò rỉ bộ nhớ (S17, S28).
- **Truyền tham trị `int* p` vs. truyền tham chiếu `int*& p`.** Cả hai đều sửa được `*p`, nhưng chỉ `int*& p` mới đổi được hướng trỏ của biến con trỏ ở nơi gọi (`p = q`) một cách lâu dài (S19–S20).
- **Độ ưu tiên toán tử: `(*pStruct).price` vs. `*pStruct.price`.** Vì dấu `.` có độ ưu tiên cao hơn `*`, cặp ngoặc tròn là bắt buộc khi giải tham chiếu trước `.`, hoặc dùng trực tiếp toán tử mũi tên `pStruct->price` (S21).
- **Kích thước mảng động vẫn cố định sau khi cấp phát, chỉ là được xác định ở thời điểm chạy.** `new int[size]` cho phép `size` là một biến lúc chạy, khác với `int a[N];`, nhưng mảng không tự co giãn kích thước về sau (S23).
- **`ptr1 + 3` cộng thêm `3 * sizeof(*ptr1)` byte chứ không phải `3` byte.** Số học con trỏ tự động nhân theo kích thước phần tử nên `ptr1[3]` tương đương hoàn toàn với `*(ptr1 + 3)` (S31).

## Tóm tắt

- RAM gồm các ô 1-byte có đánh số địa chỉ; địa chỉ của một biến là địa chỉ của ô byte đầu tiên, còn số ô do kiểu của biến quyết định (S3–S4).
- **Con trỏ (pointer)** lưu địa chỉ bộ nhớ của một biến khác hoặc khối nhớ động, phải được khởi tạo (`nullptr`, `&var` hoặc `new`) và được giải tham chiếu qua `*ptr` (S5–S16).
- Bộ nhớ động cấp phát bằng `new` / `new[]` tồn tại đến khi giải phóng tường minh bằng `delete` / `delete[]`; quên giải phóng gây **rò rỉ bộ nhớ**, còn giải tham chiếu `nullptr`, vượt biên mảng hay truy cập khối nhớ đã giải phóng gây **segmentation fault** (S17–S18, S28–S29).
- Truyền con trỏ theo giá trị (`T*`) chỉ cho phép hàm sửa `*p`, trong khi truyền theo tham chiếu (`T*&`) cho phép sửa cả `*p` lẫn bản thân biến `p` (S19–S20).
- Thành viên `struct` qua con trỏ được truy cập bằng `(*pStruct).member` hoặc `pStruct->member` (S21).
- Mảng động dùng được cú pháp chỉ số như mảng thường vì `ptr[i]` tương đương với `*(ptr + i)` nhờ số học con trỏ theo tỉ lệ kích thước phần tử (S26–S27, S31).

## Câu hỏi ôn tập

1. Trong mô hình RAM 4 GB ở Slide 3, mỗi ô nhớ có kích thước bao nhiêu và dải địa chỉ ô nhớ hợp lệ là gì?
2. Sau lệnh `int x;`, yếu tố nào quyết định số ô nhớ mà `x` chiếm dụng, và địa chỉ của ô nào được coi là địa chỉ của `x`?
3. Trong `int* ptr1, obj1; float obj2, *ptr4;`, hãy xác định chính xác kiểu dữ liệu của cả bốn biến và cho biết giá trị ban đầu của biến con trỏ cục bộ nếu không khởi tạo.
4. Sự khác biệt giữa `int* ptr1 = &variable;` và `int* ptr1 = new int;` về nơi vùng nhớ đích tồn tại và cách vòng đời của nó kết thúc là gì?
5. Liệt kê bốn điểm từ Slide 17–18 về những gì `delete ptr1;` làm và **không** làm. Vì sao nên gán ngay `ptr1 = nullptr;` sau `delete ptr1;`?
6. Giải thích sự khác nhau về hiệu ứng ở nơi gọi giữa `void doSth(int* p, int* q)` và `void doSthElse(int*& p, int* q)` trên Slide 20.
7. Cho `Item* pStruct;`, vì sao `(*pStruct).price = 7.5;` hợp lệ còn `*pStruct.price = 7.5;` không biên dịch được, và toán tử rút gọn nào thay thế cho `(*pStruct).price`?
8. Làm thế nào để cấp phát và giải phóng một mảng động gồm `size` số nguyên tại thời điểm chạy, và lỗi gì xảy ra nếu bỏ quên bước giải phóng?
9. Liệt kê ba nguyên nhân gây ra **segmentation fault** được nhắc đến trên Slide 29.
10. Viết lại biểu thức `items[2].sName` (tên của `Item` thứ 3) chỉ dùng số học con trỏ và toán tử `->` thay cho `[]` và `.`.

> [!question]- Đáp án ngắn
> 1. Mỗi ô nhớ kích thước 1 byte, và trong RAM 4 GB ($2^{32}$ byte) địa chỉ chạy từ $0$ đến $2^{32} - 1$ (S3).
> 2. Kiểu của biến (`int`) quyết định số ô nhớ; địa chỉ của `x` là địa chỉ của ô **đầu tiên** (S4).
> 3. `ptr1` kiểu `int*`, `obj1` kiểu `int`, `obj2` kiểu `float`, `ptr4` kiểu `float*`; các biến cục bộ chưa khởi tạo chứa giá trị rác không xác định (S11).
> 4. `&variable` trỏ tới biến tự động (trên stack) do phạm vi khối lệnh quản lý, còn `new int` cấp phát một khối động không tên (trên heap) chưa khởi tạo và tồn tại cho tới khi gọi `delete ptr1;` (S12–S14, S17).
> 5. `delete ptr1;` trả khối nhớ được trỏ tới về hệ thống, là no-op nếu `ptr1 == nullptr`, **không** xóa biến con trỏ `ptr1`, **không** đặt lại `ptr1` và **không** xóa nội dung bộ nhớ; gán `ptr1 = nullptr;` giúp tránh lỗi use-after-free và double-delete do con trỏ treo (S17–S18, S28).
> 6. Cả hai hàm đều sửa được `*p` ở nơi gọi, nhưng trong `doSth`, `p = q;` chỉ đổi bản sao cục bộ của `p`, còn trong `doSthElse` (`int*&`), `p = q;` đổi trực tiếp biến `p` thật ở nơi gọi sang `q` (S19–S20).
> 7. Vì `.` có độ ưu tiên cao hơn `*`, `*pStruct.price` cố truy cập `.price` trên một con trỏ trước khi giải tham chiếu; toán tử mũi tên rút gọn là `pStruct->price = 7.5;` (S21).
> 8. Cấp phát bằng `int* pArr = new int[size];` và giải phóng bằng `delete [] pArr; pArr = nullptr;`; quên giải phóng gây **rò rỉ bộ nhớ (memory leak)** (S26, S28).
> 9. Giải tham chiếu `nullptr`, bước ra ngoài biên mảng, hoặc truy cập vùng nhớ đã được giải phóng (S29).
> 10. `(items + 2)->sName`, vì `items[2]` tương đương với `*(items + 2)` (S21, S30–S31).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week7a.pdf` (*Week 7a: Pointers and Dynamic Memory*, slide 1–32), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — các chương về kiểu dữ liệu phức hợp (con trỏ, free store và số học con trỏ) và mô hình bộ nhớ.
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — các chương về con trỏ và mảng động.

Bài trước: [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5]] · Môn học: [[vi/Courses/CS160/index|CS160]]
