---
title: "Bài 5 — Mảng và Kiểu cấu trúc (Arrays and Structs)"
note_id: cs160-lecture-5
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "5"
order: 50
sources:
  - "CS160_Week5.pdf (slides 1–35)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on arrays and structures); Walter Savitch, Absolute C++ (chapters on arrays and structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "0b6f44423d0a"
tags: [cs160, arrays, structs, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week5.pdf` (slide 1–35). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung** (Supplementary) là phần giải thích, sơ đồ bộ nhớ, lời giải mẫu và code chạy được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-4-Functions-and-Strings|Bài 4]]: hàm (functions), truyền tham trị vs. truyền tham chiếu (pass-by-value vs. pass-by-reference), và chuỗi ký tự kiểu C (C-style strings).

## Tổng quan

Trong đề cương môn CS160 (§5), các chủ đề 4–6 bao gồm **hàm, kiểu cấu trúc, chuỗi ký tự và mảng** (việc ghép với `CS160_Week5.pdf` được suy ra từ tiêu đề *Week 5: Arrays & struct*). Tiếp nối [[vi/Courses/CS160/Lecture-4-Functions-and-Strings|Bài 4]] — nơi hàm giúp mô-đun hóa chương trình và C-string được lưu bằng mảng `char` — bài học này mở rộng tập hợp đồng kiểu thành **mảng 1 chiều, 2 chiều và đa chiều**, đồng thời giới thiệu **`struct`** để gom các trường dữ liệu khác kiểu vào một kiểu bản ghi do người dùng định nghĩa (S1–S2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- khai báo, khởi tạo, truy cập chỉ số và duyệt mảng 1 chiều (1D array) trong C++, cũng như giải thích vì sao truy cập ngoài phạm vi (out-of-range) rất nguy hiểm;
- truyền mảng 1 chiều vào hàm và giải thích vì sao thay đổi phần tử bên trong hàm vẫn giữ nguyên bên ngoài hàm;
- khai báo, khởi tạo và duyệt mảng 2 chiều và đa chiều, đồng thời tính độ lệch phần tử theo thứ tự hàng trước (row-major order);
- cài đặt các thao tác mảng cốt lõi — duyệt mảng, tìm kiếm tuyến tính/nhị phân, sắp xếp nổi bọt (bubble sort), cập nhật và biến đổi ma trận;
- định nghĩa `struct`, khai báo biến, truy cập thành viên bằng toán tử `.`, khởi tạo bằng ngoặc nhọn và phân biệt các phép toán hợp lệ vs. không hợp lệ trên toàn bộ `struct`;
- xây dựng và truyền mảng `struct` (ví dụ hệ thống quản lý cửa hàng) bằng tham số truyền giá trị, tham chiếu và tham chiếu hằng `const`.

## 1. Mảng phần tử và mảng 1 chiều

### 1.1 Động cơ và định nghĩa

**Mảng (array)** là một cấu trúc dữ liệu lưu trữ nhiều giá trị có **cùng kiểu dữ liệu (same type)** trong các **ô nhớ liên tiếp (contiguous memory slots)** (S3). Mảng rất hữu ích khi xử lý tập dữ liệu lớn hoặc tập hợp nhiều đối tượng tương tự nhau thay vì khai báo hàng loạt biến rời rạc (S3).

### 1.2 Khai báo và khởi tạo mảng 1 chiều

**Mảng 1 chiều (1D array)** là một danh sách các biến cùng kiểu được lưu ở các vị trí bộ nhớ liên tiếp (S4). Cú pháp khai báo trong C++:

```cpp
<data type> <arrayName>[<size>];
```

Ví dụ, `int a[5];` cấp phát năm ô số nguyên liên tiếp (S4):

```text
int a[5];   -->   [ ? ][ ? ][ ? ][ ? ][ ? ]
```

Giá trị `<size>` phải là một **biểu thức hằng (constant expression)** được biết tại thời điểm biên dịch (compile time) (S4).

Mảng có thể được khởi tạo ngay lúc khai báo; một mảng cục bộ **chưa khởi tạo (uninitialized)** sẽ chứa **giá trị rác (garbage values)** còn sót lại trong bộ nhớ (S5). Slide 5 đưa ra bốn cách khởi tạo cho mảng `int` gồm 5 phần tử:

```cpp
int a1[5] = {1, 2, 3, 4, 5}; // [1][2][3][4][5] — initialize all elements
int a2[5] = {1, 2};          // [1][2][0][0][0] — initialize some; rest become 0
int a3[5] = {0};             // [0][0][0][0][0] — initialize all elements to 0
int a4[]  = {1, 2, 3, 4, 5}; // [1][2][3][4][5] — compiler deduces size = 5
```

> [!note] Bổ sung — bố cục bộ nhớ mảng 1 chiều và phép tính địa chỉ
> Vì các phần tử kiểu `T` nằm sát nhau không có khoảng trống, địa chỉ của `a[i]` được tính trực tiếp trong thời gian $O(1)$ từ địa chỉ nền (base address) của `a[0]`:
>
> $$
> \text{addr}(a[i]) = \text{base}(a) + i \cdot \text{sizeof}(T)
> $$
>
> Với `int a1[5] = {1, 2, 3, 4, 5};` gồm các `int` 4 byte bắt đầu tại địa chỉ `0x1000`:
>
> ```text
> Index:    a1[0]    a1[1]    a1[2]    a1[3]    a1[4]
> Value:  [   1   ][   2   ][   3   ][   4   ][   5   ]
> Address: 0x1000   0x1004   0x1008   0x100C   0x1010
> ```
>
> Cũng lưu ý vì sao `int a2[5] = {1, 2};` cho ra `{1, 2, 0, 0, 0}`: trong C++, hễ có danh sách khởi tạo bằng ngoặc nhọn thì mọi phần tử còn lại chưa được liệt kê sẽ được khởi tạo giá trị mặc định (bằng `0`). Ngược lại, nếu bỏ hẳn `= {...}` (`int a[5];`), mảng cục bộ sẽ không được khởi tạo.

### 1.3 Truy cập phần tử và duyệt mảng

Các phần tử được truy cập bằng chỉ số bắt đầu từ `0` đặt trong cặp ngoặc vuông (S6):

```cpp
<array name>[<index>]
```

Trong đó `<index>` là số nguyên thuộc đoạn `[0 ... <array size> - 1]` (S6). Với mảng `a` có 5 phần tử:

```cpp
int first = a[0]; // Access the 1st element
int last  = a[4]; // Access the last (5th) element
```

Slide 6 cảnh báo: **cẩn thận với truy cập ngoài phạm vi (out-of-range access)** (S6).

Dùng vòng lặp để duyệt qua các phần tử của mảng (S7):

```cpp
for (int i = 0; i < size; ++i) {
    cout << a[i] << " ";
}
```

> [!warning] Bổ sung — vì sao truy cập ngoài phạm vi là hành vi không xác định (undefined behavior)
> C++ **không** kiểm tra giới hạn chỉ số (bounds checking) lúc chạy đối với mảng thuần túy `a[i]`. Việc đọc `a[5]` hay `a[-1]` trên `int a[5]` chỉ đơn giản tính `base + 5 * 4` hoặc `base - 4` rồi truy cập vùng nhớ stack lân cận — âm thầm đọc dữ liệu rác, ghi đè biến kế bên hoặc gây lỗi tràn bộ nhớ (segmentation fault). Luôn đảm bảo `0 <= i && i < size`.

### 1.4 Truyền mảng 1 chiều vào hàm

Slide 8 trình bày hai dạng tham số khi truyền mảng 1 chiều vào hàm (S8):

- **Tham số mảng kích thước cố định**: `void doSth(int a[100], int size);` — trên slide được nêu là dành cho mảng 100 phần tử (S8).
- **Tham số mảng kích thước tổng quát**: `void doSth(int a[], int size);` — nhận mảng có kích thước bất kỳ, đi kèm tham số `size` (S8).

Điều quan trọng là **các phần tử của mảng có thể bị thay đổi vĩnh viễn từ bên trong hàm** (S8).

Slide 9 đưa ra chương trình hoàn chỉnh minh họa `inputArray`, `printArray` và `sumArr` (S9):

```cpp
const int MAX = 1000;
void inputArray(int a[], int& n);
void printArray(int a[], int n);
long long sumArr(int a[], int n);

int main() {
    int a[MAX], size;
    inputArray(a, size);
    printArray(a, size);
    long long sum;
    sum = sumArr(a, size);
    return 0;
}

void printArray(int a[], int n) {
    for (int i = 0; i < n; ++i)
        cout << a[i] << " ";
}

void inputArray(int a[], int& n) {
    cout << "Input the number of elements: ";
    cin >> n;
    for (int i = 0; i < n; ++i) {
        cout << "Element" << i + 1 << " : ";
        cin >> a[i];
    }
}

long long sumArr(int a[], int n) {
    long long sum = 0;
    for (int i = 0; i < n; ++i)
        sum += a[i];
    return sum;
}
```

> [!note] Bổ sung — suy biến mảng thành con trỏ và các lưu ý ở Slide 9
> 1. **Vì sao thay đổi bên trong hàm được giữ lại:** Khác với biến vô hướng `int x` (được sao chép khi truyền tham trị), khi truyền mảng `a`, chương trình truyền địa chỉ của `a[0]` (array-to-pointer decay). Vì vậy `a[i]` trong `inputArray` sửa trực tiếp mảng của hàm gọi; còn `n` là kiểu `int` nên `inputArray` phải dùng tham chiếu `int& n` để trả số lượng phần tử về `main`.
> 2. **Về `int a[100]` trong danh sách tham số:** Trong C++, trình biên dịch xem `void doSth(int a[100], int size)` giống hệt `void doSth(int* a, int size)` và **không** từ chối mảng dài 50 hay 200 phần tử. (Để ép đúng độ dài 100 lúc biên dịch, C++ cần tham chiếu tới mảng `void doSth(int (&a)[100])` hoặc dùng `std::array<int, 100>`.) Khi hàm chỉ đọc mảng, nên đánh dấu tham số là `const int a[]`.
> 3. **Lưu ý thực hành cho Slide 9:** Trong code thực tế, `inputArray` nên kiểm tra `0 <= n && n <= MAX` để tránh tràn `a[MAX]`, và `main` thường sẽ in `sum` sau khi gọi `sumArr(a, size)`.

### 1.5 Bài tập mảng 1 chiều

Các slide 10–11 đặt ra hai nhóm bài tập mảng 1 chiều (S10–S11):

1. **(S10)** Cho mảng 1 chiều gồm $N$ số nguyên, viết các hàm để:
   - kiểm tra mảng có được sắp xếp theo thứ tự tăng dần hay không;
   - in tất cả các số nguyên tố theo **thứ tự đảo ngược** so với lúc nhập;
   - xóa tất cả các số bị trùng nhưng **giữ lại lần xuất hiện đầu tiên** của mỗi giá trị, rồi in mảng mới ra màn hình.
2. **(S11)** Cho mảng `a` gồm `n` số nguyên, xây dựng các hàm:
   - tìm và trả về chỉ số của `x` trong mảng `a`, trả về `-1` nếu không tìm thấy: `int findX(int a[], int n, int x);`
   - giả sử `a` đã được sắp xếp tăng dần:
     - tìm và trả về chỉ số của `x` trong `a`;
     - tìm và trả về chỉ số của lần xuất hiện **đầu tiên** của `x` trong `a`: `int find1stX(int sortedA[], int n, int x);`

> [!example]- Bổ sung — lời giải C++ mẫu cho bài tập mảng 1 chiều (S10–S11)
> Toàn bộ các hàm dưới đây đã được biên dịch và kiểm thử với `g++ -std=c++17`:
>
> ```cpp
> bool isSortedAscending(const int a[], int n) {
>     for (int i = 0; i < n - 1; ++i) {
>         if (a[i] > a[i + 1]) return false;
>     }
>     return true;
> }
>
> bool isPrime(int x) {
>     if (x < 2) return false;
>     for (int d = 2; d * d <= x; ++d) {
>         if (x % d == 0) return false;
>     }
>     return true;
> }
>
> void printPrimesReversed(const int a[], int n) {
>     for (int i = n - 1; i >= 0; --i) {
>         if (isPrime(a[i])) cout << a[i] << " ";
>     }
>     cout << "\n";
> }
>
> int removeDuplicates(int a[], int n) {
>     int newLen = 0;
>     for (int i = 0; i < n; ++i) {
>         bool seen = false;
>         for (int j = 0; j < newLen; ++j) {
>             if (a[j] == a[i]) {
>                 seen = true;
>                 break;
>             }
>         }
>         if (!seen) {
>             a[newLen++] = a[i];
>         }
>     }
>     return newLen;
> }
>
> int findX(const int a[], int n, int x) {
>     for (int i = 0; i < n; ++i) {
>         if (a[i] == x) return i;
>     }
>     return -1;
> }
>
> int binarySearchAny(const int sortedA[], int n, int x) {
>     int lo = 0, hi = n - 1;
>     while (lo <= hi) {
>         int mid = lo + (hi - lo) / 2;
>         if (sortedA[mid] == x) return mid;
>         if (sortedA[mid] < x) lo = mid + 1;
>         else hi = mid - 1;
>     }
>     return -1;
> }
>
> int find1stX(const int sortedA[], int n, int x) {
>     int lo = 0, hi = n - 1, ans = -1;
>     while (lo <= hi) {
>         int mid = lo + (hi - lo) / 2;
>         if (sortedA[mid] == x) {
>             ans = mid;      // record candidate and keep searching left
>             hi = mid - 1;
>         } else if (sortedA[mid] < x) {
>             lo = mid + 1;
>         } else {
>             hi = mid - 1;
>         }
>     }
>     return ans;
> }
> ```
>
> Kết quả kiểm chứng: với `{4, 7, 2, 7, 11, 4, 5}`, `isSortedAscending` trả về `0` (`false`), `printPrimesReversed` in `5 11 7 2 7`, và `removeDuplicates` nén mảng còn độ dài `5`: `4 7 2 11 5`. Với `{1, 3, 3, 3, 5, 8, 10}`, `findX(..., 5)` trả về `4`, `binarySearchAny(..., 3)` trả về `3`, và `find1stX(..., 3)` trả về `1`.

## 2. Mảng 2 chiều và mảng đa chiều

### 2.1 Khai báo, khởi tạo và truy cập mảng 2 chiều

**Mảng 2 chiều (2D array)** có thể được xem như một **mảng của các mảng (array of arrays)**, thường dùng để biểu diễn ma trận, bảng hoặc lưới (S12). Cú pháp khai báo:

```cpp
<data type> <array name>[<rows>][<columns>];
```

Cả `<rows>` và `<columns>` đều phải là hằng số lúc biên dịch (S12). Ví dụ, `int matrix[3][4];` tạo bảng gồm 3 hàng và 4 cột (S12).

Để khởi tạo mảng 2 chiều, dùng các cặp ngoặc nhọn lồng nhau trong đó **mỗi cặp ngoặc nhọn bên trong biểu diễn một hàng** (S13):

```cpp
int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};
```

Truy cập phần tử bằng chỉ số hàng và chỉ số cột (S14):

```cpp
<array name>[<row index>][<column index>]
```

với `<row index>` trong `[0 .. <rows> - 1]` và `<column index>` trong `[0 .. <columns> - 1]` (S14). Ví dụ (S14):

```cpp
// Accesses the element in the 2nd row, 3rd column
int val = matrix[1][2];
```

> [!note] Bổ sung — bố cục bộ nhớ theo hàng trước (row-major) và tính chỉ số
> Dù ta hình dung `int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};` như một bảng 2 hàng × 3 cột, bộ nhớ RAM vật lý chỉ là dải một chiều. C++ lưu mảng 2 chiều theo **thứ tự hàng trước (row-major order)**: toàn bộ các phần tử của hàng `0` nằm liên tiếp, ngay sau đó là toàn bộ hàng `1`.
>
> ```mermaid
> flowchart LR
>     R0["Row 0: matrix[0][0]=1 | matrix[0][1]=2 | matrix[0][2]=3"] --> R1["Row 1: matrix[1][0]=4 | matrix[1][1]=5 | matrix[1][2]=6"]
> ```
>
> Với mảng `T m[R][C]` có $R$ hàng và $C$ cột, độ lệch tuyến tính (offset) và địa chỉ byte của `m[r][c]` là:
>
> $$
> \text{offset}(r, c) = r \cdot C + c, \qquad \text{addr}(m[r][c]) = \text{base}(m) + (r \cdot C + c) \cdot \text{sizeof}(T)
> $$
>
> Hai hệ quả quan trọng:
> - `matrix[1][2]` có độ lệch $1 \cdot 3 + 2 = 5$, chứa giá trị `6` (hàng thứ 2, cột thứ 3).
> - Khi truyền mảng 2 chiều vào hàm, **số cột $C$ bắt buộc phải cố định ở tham số**, ví dụ `void f(int m[][3], int rows)`, vì trình biên dịch cần biết $C$ để tính $r \cdot C + c$.

### 2.2 Duyệt mảng 2 chiều và mảng đa chiều

Dùng các vòng lặp lồng nhau để duyệt mảng 2 chiều (S15):

```cpp
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        cout << matrix[i][j] << " ";
    }
    cout << endl;
}
```

C++ hỗ trợ **mảng đa chiều (multi-dimensional arrays)** có nhiều hơn hai chiều (S16):

```cpp
<dataType> <arrayName>[size1][size2]..[sizeN];
int tensor[2][3][4]; // 2x3x4 3D-array
```

> [!tip] Bổ sung — thứ tự vòng lặp row-major và tính cục bộ cache
> Vì `matrix[i][j]` liên tiếp theo chỉ số cuối `j`, thứ tự vòng lặp ở Slide 15 (`i` ngoài, `j` trong) truy cập bộ nhớ tuần tự (`offset 0, 1, 2, ...`), tận dụng tối đa bộ nhớ đệm CPU (cache locality). Đảo ngược thứ tự (`j` ngoài, `i` trong) khiến mỗi bước nhảy cách nhau $C \cdot \text{sizeof}(T)$ byte, có thể chậm hơn đáng kể với ma trận lớn.

### 2.3 Các thao tác phổ biến, ưu nhược điểm và tóm tắt mảng

Slide 17 nêu bốn thao tác cơ bản trên mảng (S17):

- **Duyệt (Traversing)**: đi qua lần lượt các phần tử;
- **Tìm kiếm (Searching)**: tìm một phần tử cụ thể (ví dụ linear search);
- **Sắp xếp (Sorting)**: sắp xếp các phần tử theo thứ tự (ví dụ bubble sort);
- **Cập nhật (Updating)**: thay đổi giá trị của một phần tử.

Mảng có sự đánh đổi rõ rệt (S18):

| Khía cạnh | Mảng trong C++ (S18) |
| --- | --- |
| **Ưu điểm (Advantages)** | Truy cập nhanh (**truy cập ngẫu nhiên / random access** $O(1)$) qua chỉ số; phù hợp cấu trúc dữ liệu tĩnh |
| **Nhược điểm (Disadvantages)** | **Kích thước cố định** (tại compile-time); không thể co giãn động như `std::vector` |

**Tóm tắt phần mảng (S19):** mảng 1D lưu danh sách phần tử cùng kiểu; mảng 2D lưu dữ liệu dạng ma trận; mảng hiệu quả nhưng kích thước cố định (S19).

> [!note] Bổ sung — Bubble Sort và Tìm kiếm tuyến tính vs. nhị phân
> Kết nối Slide 11 và Slide 17:
> - **Tìm kiếm tuyến tính (Linear search)** (`findX`) quét từ `0..n-1` trong $O(n)$ và dùng được cho **mọi** mảng (kể cả chưa sắp xếp).
> - **Tìm kiếm nhị phân (Binary search)** (`find1stX`) yêu cầu mảng **đã sắp xếp** và chia đôi khoảng tìm kiếm ở mỗi bước, chạy trong $O(\log n)$.
> - **Sắp xếp nổi bọt (Bubble sort)** lặp qua các cặp kề nhau `a[j], a[j+1]` và hoán đổi nếu sai thứ tự để phần tử lớn nhất "nổi" về cuối mảng trong thời gian $O(n^2)$ ở trường hợp xấu nhất:
>
> ```cpp
> void bubbleSort(int a[], int n) {
>     for (int i = 0; i < n - 1; ++i) {
>         bool swapped = false;
>         for (int j = 0; j < n - 1 - i; ++j) {
>             if (a[j] > a[j + 1]) {
>                 int tmp = a[j];
>                 a[j] = a[j + 1];
>                 a[j + 1] = tmp;
>                 swapped = true;
>             }
>         }
>         if (!swapped) break;
>     }
> }
> ```

### 2.4 Bài tập mảng 2 chiều

Slide 20 đưa ra ba bài tập trên mảng 2 chiều kích thước $N \times M$ gồm các số nguyên (S20):

1. In tổng tất cả phần tử trên từng hàng, từng cột và từng đường chéo chính / đường chéo phụ (diagonal / anti-diagonal).
2. Xoay mảng 2 chiều $90^\circ$ theo chiều kim đồng hồ và $90^\circ$ ngược chiều kim đồng hồ, rồi in hai mảng kết quả.
3. Cho thêm một mảng 2 chiều khác, nhân hai mảng 2 chiều và trả về (tạo ra) mảng 2 chiều kết quả mới.

> [!example]- Bổ sung — lời giải C++ mẫu cho bài tập mảng 2 chiều (S20)
> Giả sử dùng cận số cột cố định `const int MAXC = 10;` khi truyền vào hàm:
>
> - **Xoay $90^\circ$ thuận chiều kim đồng hồ** ma trận $r \times c$ cho ma trận $c \times r$ với `out[j][r - 1 - i] = a[i][j]`.
> - **Xoay $90^\circ$ ngược chiều kim đồng hồ** ma trận $r \times c$ cho ma trận $c \times r$ với `out[c - 1 - j][i] = a[i][j]`.
> - **Nhân ma trận** $A_{r_1 \times c_1}$ và $B_{r_2 \times c_2}$ xác định khi $c_1 = r_2$, cho $C_{r_1 \times c_2}$ với $C[i][j] = \sum_{k=0}^{c_1 - 1} A[i][k] B[k][j]$.
>
> ```cpp
> const int MAXC = 10;
>
> void rowColDiagSums(const int a[][MAXC], int r, int c) {
>     cout << "Row sums:";
>     for (int i = 0; i < r; ++i) {
>         int s = 0;
>         for (int j = 0; j < c; ++j) s += a[i][j];
>         cout << " " << s;
>     }
>     cout << "\nCol sums:";
>     for (int j = 0; j < c; ++j) {
>         int s = 0;
>         for (int i = 0; i < r; ++i) s += a[i][j];
>         cout << " " << s;
>     }
>     cout << "\n";
>     if (r == c) {
>         int mainD = 0, antiD = 0;
>         for (int i = 0; i < r; ++i) {
>             mainD += a[i][i];
>             antiD += a[i][r - 1 - i];
>         }
>         cout << "Main diag: " << mainD << ", Anti-diag: " << antiD << "\n";
>     }
> }
>
> void rotate90CW(const int a[][MAXC], int r, int c, int out[][MAXC]) {
>     for (int i = 0; i < r; ++i)
>         for (int j = 0; j < c; ++j)
>             out[j][r - 1 - i] = a[i][j];
> }
>
> void rotate90CCW(const int a[][MAXC], int r, int c, int out[][MAXC]) {
>     for (int i = 0; i < r; ++i)
>         for (int j = 0; j < c; ++j)
>             out[c - 1 - j][i] = a[i][j];
> }
>
> void multiplyMatrices(const int a[][MAXC], int r1, int c1,
>                       const int b[][MAXC], int r2, int c2,
>                       int out[][MAXC]) {
>     if (c1 != r2) return;
>     for (int i = 0; i < r1; ++i) {
>         for (int j = 0; j < c2; ++j) {
>             int sum = 0;
>             for (int k = 0; k < c1; ++k) sum += a[i][k] * b[k][j];
>             out[i][j] = sum;
>         }
>     }
> }
> ```
>
> Kết quả kiểm chứng trên `m = {{1,2,3},{4,5,6},{7,8,9}}`: tổng hàng là `6 15 24`, tổng cột là `12 15 18`, tổng đường chéo chính/phụ là `15` và `15`, hàng đầu sau xoay CW là `7 4 1`, hàng đầu sau xoay CCW là `3 6 9`. Nhân `A = {{1,2,3},{4,5,6}}` ($2 \times 3$) với `B = {{7,8},{9,10},{11,12}}` ($3 \times 2$) cho kết quả `{{58, 64}, {139, 154}}`.

## 3. Kiểu cấu trúc (`struct`)

### 3.1 Vì sao cần `struct`? Vượt qua giới hạn của các mảng song song

Mảng giới hạn mọi phần tử phải có **cùng một kiểu dữ liệu** (S21). Nếu quản lý kho hàng chỉ bằng mảng, ta phải tách ra nhiều mảng song song — một mảng lưu tên sản phẩm, một mảng lưu giá bán và một mảng nữa lưu mã vạch — rất bất tiện và dễ sai lệch đồng bộ (S21).

**Kiểu cấu trúc (`struct`)** cho phép gom nhiều kiểu dữ liệu khác nhau lại dưới một tên chung, rất phù hợp để mô hình hóa các thực thể thực tế như con người (`person`), ngôi nhà (`house`), laptop hay sản phẩm (`product`) (S21). Ví dụ, một thực thể sản phẩm có thể chứa một mảng ký tự cho mô tả, hai biến `float` cho giá bán và giá vốn, và một `int` cho mã vạch; toàn bộ kho hàng khi đó chỉ cần biểu diễn bằng một mảng các cấu trúc sản phẩm này (S22).

### 3.2 Định nghĩa `struct` và khai báo biến

Các cấu trúc thường được định nghĩa **toàn cục (globally)** (nằm ngoài hàm `main`), bởi `struct` giống như một "bản đặc tả" hay một **kiểu dữ liệu mới** mà ta muốn mọi hàm trong chương trình đều truy cập được, thay vì chỉ gói gọn cục bộ trong một hàm (S23).

Mỗi thành phần của cấu trúc được gọi là một **thành viên (member)** và được tham chiếu bằng **tên thành viên (identifier)** (S24). Khác với mảng, các thành viên của `struct` không cần có cùng kiểu và **không** được tham chiếu bằng chỉ số số học (S24).

Cú pháp tổng quát và ví dụ `Item` được trình bày trên Slide 25 (S25):

```cpp
struct <Name> {
    <type1> member1;
    <type2> member2;
    <type3> member3;
    ...
};

struct Item {
    int ID;
    char sName[50];
    float price;
};
```

Không được quên **dấu chấm phẩy `;`** sau dấu ngoặc nhọn đóng (S25). Trong ví dụ này, `ID`, `sName` và `price` là tên các thành viên, còn `Item` là tên kiểu dữ liệu mới do người dùng định nghĩa (S25).

Sau khi đã khai báo kiểu dữ liệu mới này, ta có thể tạo các biến (thực thể / "đối tượng") thuộc kiểu đó giống như với kiểu cơ bản (S26):

```cpp
Item one_item;
```

Nếu khai báo này đặt trong một hàm thì `one_item` là biến cục bộ của hàm đó (S26).

> [!note] Bổ sung — bố cục bộ nhớ của `struct`, căn lề (alignment) và padding
> Khác với mảng (mọi ô có cùng kiểu và kích thước), `struct` sắp xếp các thành viên tuần tự trong bộ nhớ theo thứ tự khai báo, tuân theo quy tắc **căn lề (alignment padding)** sao cho mỗi thành viên bắt đầu tại địa chỉ chia hết cho yêu cầu căn lề của nó.
>
> Khi biên dịch `struct Item` bằng `g++ -std=c++17` trên hệ 64-bit phổ biến:
>
> ```text
> Byte offset:  0..3        4..53              54..55      56..59
>             [  ID  ] [ sName[50] (50 B) ] [ padding ] [ price  ]
> Size:          4 B          50 B              2 B         4 B     --> sizeof(Item) = 60 bytes
> ```
>
> - `offsetof(Item, ID) == 0` (4 byte)
> - `offsetof(Item, sName) == 4` (50 byte, kết thúc ở byte 53)
> - 2 byte đệm (padding) tại byte 54–55 giúp `float price` (4 byte) căn lề tại offset 56 (`56 % 4 == 0`)
> - `offsetof(Item, price) == 56` (4 byte)
> - `sizeof(Item) == 60` (tức $4 + 50 + 2 + 4$, lớn hơn tổng thô $4 + 50 + 4 = 58$!).

### 3.3 Truy cập thành viên, khởi tạo và các phép toán hợp lệ

Để truy cập một thành viên của biến `struct`, dùng **toán tử dấu chấm `.`** (toán tử truy cập thành viên trực tiếp — direct member access operator) ngay sau tên biến `struct` (S27):

```cpp
Item one_item;
one_item.ID        // an int, ID of the item
one_item.sName     // char[50], sName of the item
one_item.sName[0]  // 1st char of sName
one_item.price     // a float, the price
```

Ta thao tác với từng thành viên hoàn toàn giống như với biến kiểu cơ bản, chẳng hạn nhập hoặc xuất trực tiếp (S28):

```cpp
cin >> one_item.price;
cout << one_item.sName;
```

Các `struct` có thể được khởi tạo ngay lúc khai báo bằng cặp ngoặc nhọn (S29):

```cpp
Item one_item = {17, "Coffee", 5.7};
```

Tương tự mảng, **rất ít phép toán được phép thực hiện trực tiếp trên toàn bộ biến `struct`** (S30):

- Ta **không thể** nhập cả `struct` một lúc bằng `cin >> one_item`, xuất cả `struct` bằng `cout << one_item`, hay dùng các phép toán số học (`+`, `-`, ...) trực tiếp trên `struct` (S30).
- Ta **có thể** dùng phép gán (`=`) để thực hiện **sao chép theo từng thành viên (member-wise copy)** từ biến `struct` này sang biến `struct` khác cùng kiểu (S30).

> [!note] Bổ sung — khởi tạo từng phần và sao chép theo từng thành viên
> - Tương tự mảng, khởi tạo từng phần `Item x = {17};` gán `ID = 17` và khởi tạo bằng `0` cho `sName` (toàn `'\0'`) và `price` (`0.0f`).
> - Phép gán `a = b;` sao chép toàn bộ thành viên, bao gồm cả thành viên mảng kích thước cố định như `char sName[50]` (trong khi hai mảng đứng độc lập không thể gán cho nhau bằng `=`). Ngoài ra, C++ **không** tự sinh toán tử `==` hay `<` cho `struct`; muốn so sánh hai `Item`, phải tự so sánh từng trường (ví dụ `a.ID == b.ID`).

## 4. Mảng `struct` và truyền `struct` vào hàm

### 4.1 Khai báo và sử dụng mảng `struct`

Để biểu diễn một cửa hàng có tối đa 100 mặt hàng, ta kết hợp `struct` và mảng thành **mảng các `struct` (array of structs)** (S31):

```cpp
Item shop[100];
```

Khác với chuỗi ký tự kiểu C (mảng `char`), mảng của `struct` (cũng giống mảng `int` hay `float`) **không** cần chừa thêm một ô cho ký tự kết thúc null (`'\0'`) (S32). Vì vậy, ta phải tự theo dõi biến `n` — số lượng phần tử thực sự đang lưu trong mảng (S32).

Slide 33 minh họa cách nhập `n` mặt hàng vào `Item shop[100]` bằng cú pháp `shop[i].<member>` (S33):

```cpp
Item shop[100];
int n; // number of items

cout << "How many items? ";
cin >> n; // number of items

// input N items of the shop
for (int i = 0; i < n; ++i) {
    cout << "Item " << i + 1 << ": " << endl;
    cout << "ID: ";
    cin >> shop[i].ID;
    cout << "Name: ";
    cin.ignore(1000, '\n');
    cin.get(shop[i].sName, 50, '\n');
    cout << "Price: ";
    cin >> shop[i].price;
}
```

> [!tip] Bổ sung — phối hợp `cin >>` và `cin.get` an toàn ở Slide 33
> Sau khi `cin >> shop[i].ID;` đọc số nguyên ID, ký tự xuống dòng `'\n'` vẫn còn nằm lại trong bộ đệm nhập. Nếu không có `cin.ignore(1000, '\n');`, lệnh `cin.get(shop[i].sName, 50, '\n');` sẽ dừng ngay lập tức khi gặp `'\n'` đó và thu được chuỗi rỗng `""`. Ngoài ra, `cin.get` để lại `'\n'` trong luồng nhập; lệnh `cin >> shop[i].price;` ngay sau đó tự động bỏ qua khoảng trắng đầu dòng, và vòng lặp kế tiếp lại dùng `cin.ignore` dọn bộ đệm. (Cần kiểm tra thêm `0 <= n && n <= 100` để tránh tràn mảng.)

### 4.2 Truyền `struct` (và mảng `struct`) vào hàm

Khi truyền `struct` vào hàm, ta cần chọn giữa **truyền tham chiếu (call by reference)** và **truyền tham trị (call by value)** (S34):

- **Truyền tham chiếu** (`void doSth(Item& one_item);`) — **hiệu quả** vì tránh sao chép toàn bộ `struct` (đặc biệt quan trọng khi `struct` chứa mảng lớn như `sName[50]`), đồng thời cho phép sửa biến gốc (S34).
- **Truyền tham chiếu hằng `const`** (`void doSth(const Item& one_item);`) — giữ nguyên hiệu năng của tham chiếu nhưng **khóa đối tượng không cho phép bị sửa đổi** bên trong hàm (S34).
- **Truyền / trả về theo giá trị** (`Item doSth(Item one_item);`) — truyền một bản sao và có thể trả về một `struct` theo giá trị (S34).
- **Truyền cả mảng `struct`** (`Item doSthElse(Item shop[], int n);`) — truyền mảng (suy biến thành con trỏ tới `shop[0]`) cùng với số phần tử thực tế `n` (S34).

### 4.3 Bài tập Hệ thống quản lý cửa hàng

Slide 35 yêu cầu xây dựng một **Shop Management System** lưu tối đa 1000 mặt hàng, mỗi mặt hàng gồm `ID`, `Name`, `Price`, và `Stock_level`, hỗ trợ các chức năng (S35):

- nhập từng mặt hàng vào cửa hàng;
- tìm kiếm mặt hàng theo nhiều cách khác nhau (ví dụ theo `ID`, theo `Name`);
- bán hàng cho khách và tính tổng số tiền khách cần trả;
- nhập thêm / bổ sung hàng tồn kho.

> [!example]- Bổ sung — thiết kế mô-đun và cài đặt C++ cho hệ thống quản lý cửa hàng (S35)
> Dưới đây là phần lõi C++17 đã được biên dịch kiểm thử cho các thao tác tìm kiếm, bán hàng và nhập kho trên `ShopItem shop[1000]`:
>
> ```cpp
> struct ShopItem {
>     int ID;
>     char name[50];
>     float price;
>     int stock_level;
> };
>
> int findByID(const ShopItem shop[], int n, int targetID) {
>     for (int i = 0; i < n; ++i) {
>         if (shop[i].ID == targetID) return i;
>     }
>     return -1;
> }
>
> int findByName(const ShopItem shop[], int n, const char targetName[]) {
>     for (int i = 0; i < n; ++i) {
>         if (strcmp(shop[i].name, targetName) == 0) return i;
>     }
>     return -1;
> }
>
> bool sellItem(ShopItem shop[], int n, int targetID, int qty, float& totalCost) {
>     int idx = findByID(shop, n, targetID);
>     if (idx == -1 || qty <= 0 || shop[idx].stock_level < qty) return false;
>     shop[idx].stock_level -= qty;
>     totalCost = shop[idx].price * qty;
>     return true;
> }
>
> void reloadStock(ShopItem shop[], int n, int targetID, int addedQty) {
>     int idx = findByID(shop, n, targetID);
>     if (idx != -1 && addedQty > 0) shop[idx].stock_level += addedQty;
> }
> ```
>
> Kết quả kiểm chứng trên `{{101, "Coffee", 3.5f, 20}, {102, "Green Tea", 2.75f, 15}}`: bán 4 đơn vị mã `101` thành công với `bill = 14`, tồn kho còn `16`; nhập thêm `10` đơn vị nâng tồn kho lên `26`; `findByName(shop, 2, "Green Tea")` trả về chỉ số `1`.

## 5. Bổ sung — tính độ lệch row-major, tìm kiếm/sắp xếp và bố cục `struct` bằng Python

Đoạn script chỉ dùng thư viện chuẩn Python dưới đây mô phỏng bốn nội dung trọng tâm của bài giảng: tính địa chỉ mảng 1D/2D theo thứ tự hàng trước (S4, S13–S14), tìm kiếm tuyến tính vs. nhị phân gồm `find1stX` (S11), Bubble Sort (S17), và bố cục `struct Item` có căn lề kèm bản ghi kho hàng (S25, S35).

```python
from dataclasses import dataclass


def addr_1d(base, index, elem_size=4):
    """Address of a[index] for contiguous 1D array elements."""
    return base + index * elem_size


def addr_2d_row_major(base, r, c, num_cols, elem_size=4):
    """Address of matrix[r][c] in C++ row-major order."""
    return base + (r * num_cols + c) * elem_size


def find_x(arr, x):
    """Linear search: return first index of x or -1."""
    for i, val in enumerate(arr):
        if val == x:
            return i
    return -1


def find_first_x(sorted_arr, x):
    """Binary search for the FIRST occurrence of x in a sorted array."""
    lo, hi, ans = 0, len(sorted_arr) - 1, -1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if sorted_arr[mid] == x:
            ans = mid
            hi = mid - 1
        elif sorted_arr[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return ans


def bubble_sort(arr):
    """In-place ascending bubble sort on a copy of arr."""
    a = list(arr)
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a


def compute_struct_layout(fields):
    """Compute member offsets (with alignment) and total sizeof for C struct fields."""
    offset = 0
    max_align = 1
    offsets = []
    for name, size, align in fields:
        if offset % align != 0:
            offset += align - (offset % align)
        offsets.append((name, offset, size))
        offset += size
        max_align = max(max_align, align)
    total = offset if offset % max_align == 0 else offset + (max_align - offset % max_align)
    return offsets, total


@dataclass
class ShopItem:
    id: int
    name: str
    price: float
    stock_level: int


# 1. 1D & 2D row-major addresses (hex base 0x1000 = 4096)
print(f"1D a[3] addr: {hex(addr_1d(0x1000, 3))}")
matrix = [[1, 2, 3], [4, 5, 6]]
print(f"2D matrix[1][2]={matrix[1][2]} addr: {hex(addr_2d_row_major(0x1000, 1, 2, 3))}")

# 2. Search and sort
nums = [5, 1, 4, 2, 8]
sorted_dups = [1, 3, 3, 3, 5, 8, 10]
print("bubble_sort:", bubble_sort(nums))
print("find_x(5):", find_x(sorted_dups, 5), "| find_first_x(3):", find_first_x(sorted_dups, 3))

# 3. struct Item { int ID; char sName[50]; float price; } layout & ShopItem record
layout, total_bytes = compute_struct_layout([("ID", 4, 4), ("sName[50]", 50, 1), ("price", 4, 4)])
print("Item sizeof:", total_bytes, "| offsets:", [(n, o) for n, o, _ in layout])
shop = [ShopItem(101, "Coffee", 3.5, 20), ShopItem(102, "Green Tea", 2.75, 15)]
shop[0].stock_level -= 4
print(f"Sold 4x {shop[0].name}: bill={4 * shop[0].price:.2f}, stock={shop[0].stock_level}")
# 1D a[3] addr: 0x100c
# 2D matrix[1][2]=6 addr: 0x1014
# bubble_sort: [1, 2, 4, 5, 8]
# find_x(5): 4 | find_first_x(3): 1
# Item sizeof: 60 | offsets: [('ID', 0), ('sName[50]', 4), ('price', 56)]
# Sold 4x Coffee: bill=14.00, stock=16
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Phạm vi chỉ số hợp lệ là từ `0` đến `size - 1`, không bao giờ là `size`.** Truy cập `a[size]` là hành vi không xác định ngoài phạm vi; C++ không cảnh báo lúc chạy (S6).
- **`int a[5] = {1, 2};` khác với `int a[5];`.** Khởi tạo một phần bằng ngoặc nhọn điền `0` cho các phần tử còn lại (`{1, 2, 0, 0, 0}`), còn bỏ trống phần khởi tạo khiến mảng cục bộ chứa giá trị rác (S5).
- **Mảng không được truyền theo giá trị.** Truyền `a` vào `void f(int a[], int n)` cho phép `f` sửa vĩnh viễn phần tử mảng của hàm gọi; hãy dùng `const int a[]` khi hàm chỉ đọc dữ liệu (S8).
- **Mảng tĩnh không thể thay đổi kích thước.** Dung lượng bị khóa lúc biên dịch; nếu cần co giãn động, phải dùng `std::vector` (S18) hoặc cấp phát động (học ở các bài sau).
- **`struct` khác với mảng.** Mảng chứa các phần tử đồng kiểu truy cập qua chỉ số (`a[i]`); `struct` chứa các thành viên khác kiểu truy cập qua tên (`item.price`) (S24).
- **Không có ký tự kết thúc `'\0'` ở mảng không phải chuỗi.** `Item shop[100];` không có phần tử null kết thúc; bạn phải tự lưu số lượng phần tử hợp lệ `n` (S32).
- **Đừng quên dấu `;` sau `struct ... { ... };`**, và nhớ rằng `=` dùng được trên toàn bộ `struct` (sao chép theo thành viên), còn `cin >>`, `cout <<` và `+` thì không (S25, S30).
- **Ưu tiên `const Item&` thay cho truyền tham trị với tham số `struct` chỉ đọc.** Truyền tham chiếu hằng tránh sao chép các `struct` lớn (như có `char sName[50]`) mà vẫn ngăn sửa đổi ngoài ý muốn (S34).

## Tóm tắt

- **Mảng 1 chiều** lưu các phần tử cùng kiểu liên tiếp trong bộ nhớ (`T a[N];`), đánh chỉ số từ `0` đến `N - 1` cho phép truy cập ngẫu nhiên $O(1)$ (S3–S6).
- Hàm nhận mảng chia sẻ vùng lưu trữ phần tử với nơi gọi nên mọi chỉnh sửa trong hàm đều giữ nguyên; cần truyền kèm `n` với `a[]` để biết số phần tử hiện có (S8–S9, S32).
- **Mảng 2 chiều** (`T m[R][C];`) là mảng của các mảng được lưu theo **thứ tự hàng trước (row-major order)**, duyệt bằng vòng lặp lồng nhau (S12–S15); mảng nhiều chiều hơn mở rộng tự nhiên theo cùng quy tắc (S16).
- Các thao tác phổ biến trên mảng gồm duyệt, tìm kiếm tuyến tính/nhị phân, sắp xếp (như bubble sort) và cập nhật (S11, S17).
- **`struct`** gom các trường dữ liệu khác kiểu thành một kiểu dữ liệu mới do người dùng định nghĩa (thường đặt toàn cục), truy cập bằng dấu chấm `.` và khởi tạo bằng ngoặc nhọn (S21–S29).
- Phép gán `=` trên toàn bộ `struct` sao chép theo từng thành viên, còn nhập/xuất và phép toán số học phải tác động lên từng thành viên riêng lẻ (S30).
- Kết hợp cả hai cho ta **mảng `struct`** (`Item shop[100];`), truyền hiệu quả vào hàm qua `Item[]`, `Item&` hoặc `const Item&` (S31–S35).

## Câu hỏi ôn tập

1. Vì sao kích thước trong khai báo mảng chuẩn C++ `int a[N];` phải là hằng số lúc biên dịch, và điều gì xảy ra nếu không khởi tạo `a` bên trong một hàm?
2. Sau hai lệnh `int a2[5] = {1, 2};` và `int a3[5] = {0};`, năm phần tử của `a2` và `a3` lần lượt là gì?
3. Giải thích vì sao `inputArray(int a[], int& n)` ở Slide 9 cần dấu `&` ở `n`, nhưng **không** cần dấu `&` ở `a` mà vẫn sửa được phần tử của `a` trong `main`.
4. Cho `int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};`, giá trị `matrix[1][2]` là bao nhiêu và nằm ở độ lệch tuyến tính nào tính từ `matrix[0][0]` trong bộ nhớ row-major?
5. Vì sao `find1stX(int sortedA[], int n, int x)` nhanh hơn `findX(int a[], int n, int x)` trên mảng lớn đã sắp xếp, và cần thêm bước nào trong tìm kiếm nhị phân để đảm bảo tìm đúng chỉ số **đầu tiên** của `x`?
6. Nêu hai ưu điểm và hai nhược điểm của mảng thuần túy so với `std::vector`.
7. Vì sao định nghĩa `struct` thường được đặt toàn cục (ngoài `main`), và dấu câu nào bắt buộc phải có ở cuối định nghĩa `struct`?
8. Những phép toán toàn cục nào bị cấm trên `Item a, b;`, và lệnh `a = b;` thực hiện điều gì?
9. Vì sao `Item shop[100];` không chừa thêm một ô cho ký tự kết thúc null như chuỗi kiểu C?
10. So sánh `void f(Item x)`, `void f(Item& x)` và `void f(const Item& x)` về chi phí sao chép và khả năng thay đổi dữ liệu.

> [!question]- Đáp án ngắn
> 1. Trình biên dịch cần kích thước cố định để cấp phát vùng nhớ stack liên tiếp; mảng cục bộ chưa khởi tạo chứa giá trị rác không xác định (S4–S5).
> 2. `a2` là `{1, 2, 0, 0, 0}`; `a3` là `{0, 0, 0, 0, 0}` (S5).
> 3. `n` là biến `int` (mặc định truyền tham trị) nên cần `&` để trả số lượng phần tử về nơi gọi; còn `a` suy biến thành địa chỉ `a[0]` nên ghi vào phần tử trong hàm sẽ sửa trực tiếp mảng gốc (S8–S9).
> 4. `matrix[1][2]` bằng `6` (hàng 2, cột 3), nằm ở độ lệch row-major $1 \cdot 3 + 2 = 5$ (S13–S14).
> 5. Tìm kiếm nhị phân chạy trong $O(\log n)$ thay vì $O(n)$ nhờ chia đôi khoảng tìm; khi `sortedA[mid] == x`, lưu `ans = mid` rồi tiếp tục tìm sang nửa trái (`hi = mid - 1`) (S11).
> 6. Ưu điểm: truy cập ngẫu nhiên $O(1)$ theo chỉ số và phù hợp dữ liệu tĩnh. Nhược điểm: kích thước cố định lúc biên dịch và không tự co giãn động được (S18).
> 7. Đặt toàn cục giúp kiểu dữ liệu mới khả dụng cho mọi hàm; bắt buộc có dấu chấm phẩy `;` sau ngoặc nhọn đóng `}` (S23, S25).
> 8. Không dùng được `cin >>`, `cout <<` hay phép toán số học (`+`, `-`, ...) trực tiếp lên cả `struct`; `a = b;` sao chép theo từng thành viên (S30).
> 9. Chỉ C-string mới dùng ký tự canh `'\0'` để đánh dấu cuối chuỗi; mảng `struct` (hoặc `int`/`float`) không có ký tự canh nên phải tự lưu biến đếm `n` (S32).
> 10. `Item x` sao chép toàn bộ `struct` (tốn chi phí hơn, không đổi bản gốc); `Item& x` tránh sao chép và sửa được bản gốc; `const Item& x` tránh sao chép đồng thời khóa không cho sửa đổi (S34).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week5.pdf` (*Week 5: Arrays & struct*, slide 1–35), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — các chương về kiểu dữ liệu phức hợp (mảng và cấu trúc).
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — các chương về mảng và cấu trúc.

Bài trước: [[vi/Courses/CS160/Lecture-4-Functions-and-Strings|Bài 4]] · Môn học: [[vi/Courses/CS160/index|CS160]]
