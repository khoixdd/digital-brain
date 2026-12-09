---
title: "Chủ đề 6 — Mảng động, Con trỏ, Vòng đời và Quyền sở hữu (Dynamic Arrays, Pointers, and Ownership)"
note_id: cs160-topic-6
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T6"
order: 106
sources:
  - "CS160_Topic6_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on pointers, free store / new[] and delete[]); Walter Savitch, Absolute C++ (chapters on pointers and dynamic arrays)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "9bfaeb17660d"
tags: [cs160, pointers, dynamic-arrays, ownership, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic6_Updated.pdf` (slide 1–43). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, sơ đồ bộ nhớ, lời giải mẫu cho hoạt động trên lớp và code đã kiểm chứng được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Chủ đề 5]]: mảng dung lượng cố định, chuỗi ký tự, hàm và tiền điều kiện/hậu điều kiện (preconditions/postconditions).

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 7 bao gồm **Con trỏ và cấp phát bộ nhớ động (Pointers & Dynamic memory allocation)** (việc ghép với `CS160_Topic6_Updated.pdf` được suy ra từ tiêu đề *Dynamic arrays and ownership* trong loạt slide C++ hiện đại mới cập nhật). Trong khi mảng kích thước cố định khóa dung lượng ngay lúc biên dịch, nhiều chương trình thực tế chỉ biết số lượng phần tử lúc chạy — hoặc phải mở rộng vùng đệm khi dữ liệu đầu vào tiếp tục đến. Bài giảng này giới thiệu **pointer (con trỏ)** và **dynamic array (mảng động)** (`new[]` / `delete[]`) dưới góc nhìn **lifetime (vòng đời)** và **ownership (quyền sở hữu)**: ai sở hữu vùng nhớ heap, khi nào một borrowed pointer (con trỏ mượn) trở nên lơ lửng (dangling, ví dụ khi cấp phát lại), vì sao nhân đôi dung lượng đạt chi phí nối đuôi khấu hao (amortized) hằng số, và vì sao các kiểu RAII như `std::vector` hay `std::unique_ptr<int[]>` giúp loại bỏ cả một lớp lỗi dọn dẹp thủ công (S1–S4, S43).

**Mục tiêu học tập.** Sau bài này, bạn có thể (S2):

- giải thích một pointer trỏ tới đối tượng nào, cách giải tham chiếu (dereferencing) và bí danh (aliasing) hoạt động, và vì sao `nullptr` không đại diện cho đối tượng nào;
- cấp phát, khởi tạo, sử dụng và giải phóng mảng `int` kích thước xác định lúc chạy bằng `new int[n]` / `new int[n]{}` và `delete[]`;
- phân biệt các lỗi về **giới hạn chỉ số (bounds)**, **vòng đời (lifetime)** và **quyền sở hữu (ownership)** (truy cập ngoài biên, dùng sau khi giải phóng / dangling pointer, giải phóng hai lần, lệch dạng `delete`, và rò rỉ bộ nhớ);
- mở rộng mảng động bằng cách sao chép đồng thời giữ bất biến kích thước–dung lượng ($0 \le \text{size} \le \text{capacity}$), an toàn khi thất bại và nhân đôi không tràn số;
- giải thích vì sao nhân đôi dung lượng cho chi phí thêm phần tử khấu hao $O(1)$ thông qua bảng đếm sao chép 9 lần thêm và hàm thế năng $\Phi = 2s - c + 1$;
- so sánh mảng động thô với `std::vector` và `std::unique_ptr<int[]>`, đồng thời dùng AddressSanitizer để phát hiện lỗi biên, lỗi vòng đời và rò rỉ bộ nhớ.

## 1. Động cơ, mục tiêu học tập và sự vô hiệu hóa con trỏ

Bài giảng mở đầu với hai nhánh — **Core** (cấp phát, dùng và giải phóng mảng động) và **Explore** (mở rộng bộ nhớ và lập luận về quyền sở hữu) — xoay quanh kích thước lúc chạy, vòng đời đối tượng và quản lý tài nguyên an toàn (S1–S2). Tiến trình bài học gồm năm phần (S4):

1. con trỏ và vòng đời động;
2. cấp phát và bài lab 1;
3. đổi kích thước bằng sao chép và các bất biến;
4. lỗi, công cụ kiểm tra và quyền sở hữu an toàn hơn;
5. ôn tập và câu hỏi kiểm tra cuối buổi (exit ticket).

### 1.1 Bài toán mở đầu: mở rộng giữ nguyên giá trị nhưng làm mất hiệu lực con trỏ mượn

Để thấy vì sao quyền sở hữu và vòng đời vẫn quan trọng ngay cả khi dùng container chuẩn, Slide 3 đưa ra một tình huống cấp phát lại ngắn gọn (S3):

```cpp
std::vector<int> v{10,20,30};
int* borrowed=v.data();
v.reserve(v.capacity()+1);
// Is reading *borrowed now valid?
std::cout << v[0];
```

Giả sử `reserve` thành công và yêu cầu dung lượng lớn hơn, ba giá trị đã lưu (`10`, `20`, `30`) vẫn sống sót qua lần cấp phát lại, nên `v[0]` vẫn là `10` (S3). Tuy nhiên, **đọc `*borrowed` lúc này không còn hợp lệ** (S3): việc cấp phát lại chuyển các phần tử sang một vùng đệm mới và hủy/giải phóng vùng đệm cũ, khiến `borrowed` trỏ vào vùng nhớ đã chết.

> [!example] Bổ sung (Supplementary) — vùng nhớ cũ vs. mới và cách sửa con trỏ mượn (S3)
> ```mermaid
> flowchart LR
>     subgraph Before["Before v.reserve(v.capacity() + 1)"]
>         V1["v (owner)"] --> B1["Heap buffer A: 10, 20, 30"]
>         P1["borrowed = v.data()"] --> B1
>     end
>     subgraph After["After reallocation succeeds"]
>         V2["v (owner)"] --> B2["Heap buffer B: 10, 20, 30, _"]
>         B1F["Heap buffer A (FREED)"]
>         P2["borrowed (DANGLING)"] -. "stale address" .-> B1F
>     end
> ```
>
> **Core (vẽ vùng nhớ cũ và mới).** Trước `reserve`, `v` sở hữu vùng đệm heap A (`{10, 20, 30}`) và `borrowed` trỏ vào phần tử `0` của vùng đệm A. Khi `v.reserve(v.capacity() + 1)` buộc phải mở rộng, `std::vector` cấp phát vùng đệm heap B lớn hơn, sao chép hoặc di chuyển `10, 20, 30` sang B, giải phóng vùng đệm A và cập nhật con trỏ nội bộ của `v` sang B. `borrowed` vẫn giữ địa chỉ của vùng đệm A, nên giải tham chiếu `*borrowed` là **lỗi dùng sau khi giải phóng (use-after-free, undefined behavior)**.
>
> **Explore (sửa con trỏ mượn).** Đừng giữ con trỏ thô mượn qua một thao tác có thể cấp phát lại (`reserve`, `push_back`, `resize`). Hãy lấy lại `borrowed = v.data();` *sau khi* gọi `v.reserve(...)`, hoặc dùng chỉ số (`0`) thay cho con trỏ thô qua các thao tác tăng kích thước.

## 2. Kích thước lúc chạy, con trỏ và bí danh

### 2.1 Vì sao cần kích thước lúc chạy?

Khai báo cố định như `int a[100]` chỉ đặt trước một dung lượng chọn lúc biên dịch (S5). Khi số lượng phần tử `n` chỉ biết trong lúc chạy, **cấp phát động (dynamic allocation)** tạo ra mảng có kích thước và vòng đời do lập trình viên kiểm soát (S5):

```cpp
int n{}; std::cin >> n;
// Validate n before allocating n elements.
```

> [!note] Bổ sung (Supplementary) — kiểm tra `n` trước khi cấp phát (S5)
> Đầu vào `n` có thể làm yêu cầu cấp phát trở nên bất hợp lý hoặc không hợp lệ theo nhiều cách:
> - **Lỗi đọc luồng nhập (stream extraction failure)** (ví dụ nhập chữ cái khiến `std::cin` rơi vào trạng thái lỗi và `n` giữ giá trị `0` hoặc ngoài ý muốn);
> - **Giá trị âm** (`n < 0`), khi ép sang `std::size_t` trong `new int[n]` sẽ thành số dương khổng lồ và thất bại hoặc ném `std::bad_array_new_length`;
> - **Bằng không (`n == 0`)**, khi không có phần tử nào để xử lý (trường hợp biên cần được quy ước rõ trong hợp đồng hàm);
> - **Giá trị `n` quá lớn** vượt quá RAM khả dụng hoặc giới hạn bài học (gây `std::bad_alloc` hoặc ngốn quá nhiều bộ nhớ).
>
> Luôn kiểm tra `if (!(std::cin >> n) || n < 0 || n > MAX_N)` trước khi cấp phát.

### 2.2 Con trỏ, đối tượng được trỏ và giải tham chiếu

Một **pointer (con trỏ)** lưu địa chỉ bộ nhớ của một đối tượng tương thích (**pointee** — đối tượng được trỏ tới) (S6):

- **Giải tham chiếu (dereferencing)** (`*p`) truy cập đối tượng nằm tại địa chỉ đó (S6).
- Một **null pointer** (`nullptr`) không đại diện cho đối tượng nào và tuyệt đối không được giải tham chiếu (S6).

```cpp
int x=7;
int* p=&x;
std::cout << *p;
```

> [!example] Bổ sung (Supplementary) — sơ đồ con trỏ và kết quả dự đoán (S6)
> ```mermaid
> flowchart LR
>     P["p (int*, holds address of x)"] --> X["x (int) = 7"]
> ```
>
> `p` giữ `&x`, nên `*p` cho ra đối tượng `int` `x` và in ra `7`. Lưu ý `p` là biến con trỏ (nằm ở địa chỉ stack riêng `&p`), còn `*p` là một bí danh cho đối tượng `x`.

### 2.3 Thay đổi giá trị qua con trỏ và hiện tượng bí danh

Ghi dữ liệu thông qua con trỏ làm thay đổi đối tượng được trỏ tới (S7). Quan trọng là **sao chép con trỏ chỉ sao chép địa chỉ chứ không sao chép đối tượng được trỏ**, tạo ra các **alias (bí danh)** (hai biểu thức cùng trỏ tới một đối tượng trong bộ nhớ) đòi hỏi lập luận cẩn thận (S7):

```cpp
int x=7;
int* p=&x;
*p=9;
std::cout << x;
```

> [!note] Bổ sung (Supplementary) — lần vết phép gán (S7)
> `*p = 9;` ghi `9` vào đối tượng được trỏ là `x` (đối tượng bị sửa là `x`, không phải `p`). Vì vậy `std::cout << x;` in ra `9`.

## 3. Cấp phát và giải phóng mảng động

### 3.1 Cấp phát với `new int[n]` và khởi tạo

Biểu thức `new int[n]` tạo một mảng động liên tiếp gồm `n` phần tử `int` khi cấp phát thành công và trả về con trỏ tới phần tử đầu tiên (S8). Vì con trỏ thô không mang thông tin độ dài mảng, bạn phải lưu con trỏ trả về và ghi nhớ `n` riêng, kiểm tra tính hợp lệ của `n` và tính đến khả năng cấp phát thất bại (S8):

```cpp
int* a=new int[n];
// use a[0] through a[n-1] when n>0
delete[] a;
```

Với `n = 5`, các chỉ số hợp lệ là `0, 1, 2, 3, 4` (`a[0]` đến `a[4]`) (S8). Với `n = 0`, **không có chỉ số phần tử hợp lệ nào cả** (dù C++ cho phép `new int[0]` trả về một con trỏ khác null mà bạn vẫn phải gọi `delete[]` cho nó, truy cập `a[0]` vẫn là vượt biên) (S8).

Có một khác biệt quan trọng về khởi tạo giữa hai dạng `new int[n]` (S9):

| Biểu thức cấp phát | Trạng thái phần tử kiểu cơ bản (`int`) | An toàn để đọc trước khi gán tường minh? |
| --- | --- | --- |
| `new int[n]` | **Chưa khởi tạo** (giá trị không xác định) (S9) | Không — đọc trước khi ghi là hành vi không xác định (UB) |
| `new int[n]{}` | **Value-initialized bằng `0`** (tất cả bằng không) (S9) | Có — `a[i]` bằng `0` với mọi `i` hợp lệ (S9) |

```cpp
int* a=new int[n]{};
// a[i] is zero for valid i
delete[] a;
```

Luôn khởi tạo mọi phần tử trước khi đọc; `new int[n]{}` hỗ trợ đọc lần đầu ngay lập tức mà không cần vòng lặp gán trước (S9).

### 3.2 Dạng `delete[]` tương ứng và gán `nullptr`

C++ yêu cầu ghép đúng cặp dạng cấp phát và dạng giải phóng tương ứng (S10):

- mảng tạo bằng **`new[]`** phải được giải phóng bằng **`delete[]`** (S10);
- một đối tượng đơn tạo bằng **`new`** phải được giải phóng bằng **`delete`** (S10);
- ghép sai dạng (như gọi `delete a;` cho `new int[n]`) gây **undefined behavior (hành vi không xác định)** (S10).

```cpp
int* a = new int[n];
delete[] a;
a = nullptr;
```

Gán `a = nullptr;` sau `delete[] a;` bảo đảm `a` không còn giữ địa chỉ heap cũ đã chết (và làm cho một lần `delete[] a;` lỡ gọi lại sau đó trở nên vô hại, vì `delete[] nullptr` được đảm bảo không làm gì) (S10).

> [!note] Bổ sung (Supplementary) — vì sao `delete a` sai với `new int[n]` (S10)
> Bộ cấp phát lúc chạy và cơ chế `new[]`/`delete[]` có thể lưu thêm siêu dữ liệu mảng (như số lượng phần tử hoặc header khối heap khác biệt) hoặc gọi hàm hủy (destructor) cho từng phần tử theo thứ tự ngược lại. Gọi `delete` đơn vi phạm hợp đồng của ngôn ngữ và làm hỏng siêu dữ liệu heap hoặc bỏ sót hủy phần tử, dẫn đến hành vi không xác định (ngay cả với `int`, các sanitizer và runtime debug sẽ báo lỗi `alloc-dealloc-mismatch` ngay lập tức).

### 3.3 Con trỏ thô không lưu độ dài; giới hạn chỉ số vs. vòng đời

Biến `int*` **chỉ lưu một địa chỉ**, không bao giờ lưu độ dài (S11). Vì vậy, mọi hàm thao tác trên mảng thô phải nhận thêm độ dài logic riêng, và một giá trị `n` sai lệch có thể biến một con trỏ vốn hợp lệ thành truy cập nguy hiểm (S11):

```cpp
void print(const int* a, int n){
  for(int i=0; i<n; ++i) std::cout<<a[i];
}
```

Để `print(a, n)` hợp lệ, hàm gọi phải thỏa mãn tiền điều kiện `n >= 0`, và nếu `n > 0` thì `a` phải trỏ tới một mảng còn sống chứa ít nhất `n` phần tử `int` đã khởi tạo (S11).

Quan trọng hơn, **giới hạn chỉ số (bounds) và vòng đời (lifetime) là hai khái niệm tách biệt** (S12). Một chỉ số có thể hoàn toàn nằm trong khoảng số học `[0, size)` nhưng vẫn bất hợp pháp để truy cập một khi vùng nhớ của mảng đã bị giải phóng (S12):

```cpp
int* a=new int[3]{1,2,3};
delete[] a;
// a[0] is invalid after deletion.
```

> [!note] Bổ sung (Supplementary) — phân loại lỗi `a[0]` sau `delete[] a` (S12)
> Chỉ số `0` nằm gọn trong `[0, 3)`, nên đây **không** phải lỗi vượt biên — nó thuần túy là **lỗi vòng đời (lifetime error)** (cụ thể là **use-after-free**). Phép tính chỉ số hợp lệ tự nó không bao giờ biện minh cho việc giải tham chiếu vùng nhớ đã chết (S12).

### 3.4 Lab 1: thống kê lúc chạy và các trường hợp biên

Lab 1 yêu cầu đọc `n` trong một khoảng cho trước, cấp phát `n` phần tử, nhập giá trị, tính **sum**, **min** và **max** khi `n > 0` rồi giải phóng vùng nhớ (Core), đồng thời kiểm tra mọi dữ liệu nhập, nêu giới hạn tràn số và quy định hành vi cho `n = 0` (Explore) (S13). Slide 14 nhấn mạnh bốn trường hợp kiểm tra bắt buộc (S14):

- **`n = 0`**: không tồn tại min hay max (không truy cập `a[0]`, và vẫn giải phóng vùng nhớ nếu đã cấp phát) (S14);
- **`n = 1`**: `min == max == a[0]` (S14);
- **lỗi nhập liệu giữa chừng khi đang điền mảng**: nếu `std::cin >> a[i]` thất bại tại một chỉ số `i < n`, **mọi nhánh thoát hàm đều phải giải phóng `a`** trước khi kết thúc (S14);
- **`n` lớn**: việc cấp phát có thể thất bại (`std::bad_alloc`) hoặc vượt quá giới hạn quy định của môn học (S14).

> [!example]- Bổ sung (Supplementary) — mô-đun Lab 1 đã kiểm chứng bằng C++17 (S13–S14)
> Dưới đây là hàm C++17 đã kiểm chứng giúp tách biệt việc cấp phát, nhập liệu, thống kê và dọn dẹp để mọi nhánh thoát đều gọi `delete[] a;` (đồng thời dùng `long long` cho `total` nhằm tránh tràn số `int` 32-bit có dấu khi cộng dồn nhiều phần tử):
>
> ```cpp
> bool computeStats(const int* a, int n, long long& total, int& minVal, int& maxVal) {
>     if (n <= 0 || a == nullptr) return false;
>     total = 0;
>     minVal = a[0];
>     maxVal = a[0];
>     for (int i = 0; i < n; ++i) {
>         total += a[i];
>         if (a[i] < minVal) minVal = a[i];
>         if (a[i] > maxVal) maxVal = a[i];
>     }
>     return true;
> }
> ```
>
> Đã kiểm chứng với `g++ -std=c++17 -fsanitize=address` trên mảng `{12, -3, 25, 7}` (`n = 4`): `ok = 1`, `sum = 41`, `min = -3`, `max = 25`, không rò rỉ bộ nhớ. Lưu ý nếu việc nhập dữ liệu diễn ra trong `main`, mọi nhánh `return` sớm khi `!(std::cin >> a[i])` phải gọi `delete[] a;` *trước* `return`, hoặc tốt hơn là giao quyền sở hữu cho `std::vector<int>` (Mục 6).

## 4. Con trỏ lơ lửng, giải phóng hai lần, rò rỉ bộ nhớ và quyền sở hữu

### 4.1 Con trỏ lơ lửng (dangling pointer) và bí danh

Sau `delete[] p;`, giá trị của con trỏ vẫn có thể giữ địa chỉ heap cũ nếu chưa bị ghi đè; giải tham chiếu nó là **undefined behavior** (S15). Ngay cả khi bạn gán `p = nullptr;`, **mọi bí danh `q` đã sao chép địa chỉ từ `p` vẫn ở trạng thái lơ lửng** (S15):

```cpp
int* p=new int[2]{};
int* q=p;
delete[] p; p=nullptr;
// q is still dangling.
```

> [!example] Bổ sung (Supplementary) — trạng thái `p` và `q` trước và sau khi giải phóng (S15)
> ```mermaid
> flowchart LR
>     subgraph Before["Before delete[] p"]
>         P1["p (owner)"] --> H1["Heap int[2]: 0, 0"]
>         Q1["q (alias / borrower)"] --> H1
>     end
>     subgraph After["After delete[] p; p = nullptr;"]
>         P2["p = nullptr"]
>         H2["Heap block (FREED)"]
>         Q2["q (DANGLING)"] -. "stale address" .-> H2
>     end
> ```
>
> Gán `p = nullptr` chỉ bảo vệ các đoạn code kiểm tra `p != nullptr`, không thể tự động xóa giá trị bên trong `q`. Đoạn code dùng `q` phải biết quyền mượn của `q` đã hết hạn khi `p` giải phóng vùng nhớ, hoặc không giữ bí danh thô sống qua thời điểm giải phóng.

### 4.2 Giải phóng hai lần (double deletion)

Mỗi mảng được cấp phát chỉ được phép giải phóng **đúng một lần** (S16). Có hai bí danh (`p` và `q`) **không** có nghĩa là có hai vùng nhớ; gọi giải phóng trên cả hai bí danh gây **double deletion (undefined behavior)** (S16):

```cpp
int* p=new int[2];
int* q=p;
delete[] p;
// delete[] q; // invalid
```

> [!note] Bổ sung (Supplementary) — quy tắc quyền sở hữu nói gì về `q` (S16)
> Theo kỷ luật một chủ sở hữu (single-ownership), `p` là **chủ sở hữu (owner)** chịu trách nhiệm cho một lần gọi `delete[]` duy nhất, còn `q` là **bên mượn không sở hữu (non-owning borrower)**. Bên mượn **tuyệt đối không** được gọi `delete[]` trên vùng nhớ đi mượn.

### 4.3 Rò rỉ bộ nhớ (memory leaks)

**Rò rỉ bộ nhớ** xảy ra khi vùng nhớ đã cấp phát trở nên không thể chạm tới được nữa trước khi được giải phóng (S17). Gán lại con trỏ sở hữu duy nhất sẽ ghi đè tham chiếu cuối cùng trỏ tới khối nhớ cũ và làm mất nó vĩnh viễn (S17):

```cpp
int* p=new int[10];
p=new int[20];
// the first allocation is lost
```

Việc chương trình kết thúc nhanh (nên hệ điều hành thu hồi lại bộ nhớ tiến trình) **không làm cho thiết kế bị rò rỉ trở nên đúng đắn** (S17): lỗi rò rỉ sẽ tích lũy trong vòng lặp, thư viện và dịch vụ chạy dài ngày, đồng thời bị các công cụ sanitizer bắt lỗi.

> [!note] Bổ sung (Supplementary) — thời điểm chính xác quyền sở hữu bị đánh mất (S17)
> Quyền sở hữu khối nhớ 10 phần tử bị mất ngay tại lệnh gán `p = new int[20];` (cụ thể là khi phép `=` ghi đè `p` bằng địa chỉ của khối 20 phần tử mà trước đó không lưu lại hay gọi `delete[] p;`).

### 4.4 Quyền sở hữu như một bản hợp đồng

Để ngăn con trỏ lơ lửng, giải phóng hai lần và rò rỉ bộ nhớ một cách có hệ thống, hãy xem **quyền sở hữu (ownership) là một hợp đồng rõ ràng** (S18):

- **Một thành phần duy nhất** (biến, struct hoặc hàm) phải được chỉ định làm **chủ sở hữu (owner)** chịu trách nhiệm giải phóng vùng nhớ (S18).
- Các con trỏ khác có thể **mượn (borrow)** quyền truy cập mà không sở hữu vùng nhớ (S18).
- Ghi tài liệu rõ **ai giải phóng** vùng nhớ và **khi nào quyền truy cập mượn hết hạn** (S18).

> [!note] Bổ sung (Supplementary) — chủ sở hữu và bên mượn trong Lab 1 (S18)
> Trong Lab 1, hàm hoặc phạm vi gọi `new int[n]` (ví dụ `main`) là **chủ sở hữu** chịu trách nhiệm gọi `delete[] a;` trên mọi nhánh thoát. Các hàm phụ trợ như `fillValues(int* a, int n)` hay `computeStats(const int* a, int n, ...)` là **bên mượn**: chúng chỉ dùng `a` trong suốt thời gian lời gọi hàm và không bao giờ gọi `delete[]`; quyền mượn hết hạn ngay khi hàm trả về (và trước khi `main` gọi `delete[] a;`).

## 5. Mở rộng mảng động, bất biến và chi phí khấu hao

### 5.1 Mở rộng bằng sao chép và Lab 2

Vì vùng nhớ heap cấp phát bằng `new[]` không thể tự phình to tại chỗ, mở rộng một mảng động đòi hỏi bốn bước (S19):

1. cấp phát một mảng mới lớn hơn (`new int[newCapacity]`);
2. sao chép `size` phần tử hiện có từ mảng cũ sang mảng mới;
3. giải phóng mảng cũ (`delete[] a`) rồi cập nhật con trỏ và `capacity`;
4. giữ nguyên `size` logic (S19).

```cpp
int* bigger=new int[newCapacity];
for(int i=0;i<size;++i) bigger[i]=a[i];
delete[] a; a=bigger; capacity=newCapacity;
```

Bước sao chép **bắt buộc** diễn ra trước `delete[] a;` vì một khi `delete[] a;` chạy xong, các phần tử cũ đã chết và đọc `a[i]` sẽ là lỗi use-after-free (undefined behavior) (S19).

Trong **Lab 2 (append with growth)**, bạn bắt đầu với `capacity = 2` và thêm các giá trị nguyên vào cuối; mỗi khi mảng đầy (`size == capacity`), hãy cấp phát dung lượng gấp đôi và sao chép các phần tử hiện có (Core), đồng thời xử lý tình huống cấp phát thất bại mà không làm mất dữ liệu cũ (Explore) (S20).

> [!example]- Bổ sung (Supplementary) — lần vết Lab 2 ở lần thêm thứ 1, 3 và 5 (S20)
> Bắt đầu với `size = 0`, `capacity = 2`, vùng đệm `A` dài 2 ô:
> - **Lần thêm thứ 1 (ví dụ `10`)**: `size < capacity` (`0 < 2`), không cần mở rộng. Ghi `A[0] = 10`, `size` thành `1`, `capacity` giữ `2`.
> - **Lần thêm thứ 2 (`20`)**: `size < capacity` (`1 < 2`). Ghi `A[1] = 20`, `size` thành `2`, `capacity` giữ `2` (đã đầy).
> - **Lần thêm thứ 3 (`30`)**: `size == capacity` (`2 == 2`) kích hoạt mở rộng! Cấp phát `B` dung lượng `4`, chép `2` phần tử (`10, 20`), `delete[] A`, trỏ về `B`, `capacity = 4`. Sau đó ghi `B[2] = 30`, `size = 3`.
> - **Lần thêm thứ 4 (`40`)**: `size < capacity` (`3 < 4`). Ghi `B[3] = 40`, `size = 4`, `capacity = 4` (lại đầy).
> - **Lần thêm thứ 5 (`50`)**: `size == capacity` (`4 == 4`) kích hoạt mở rộng! Cấp phát `C` dung lượng `8`, chép `4` phần tử (`10, 20, 30, 40`), `delete[] B`, trỏ về `C`, `capacity = 8`. Sau đó ghi `C[4] = 50`, `size = 5`.
>
> Vết chạy này đã được kiểm chứng bằng C++17 với `-fsanitize=address` (xem Mục 8).

### 5.2 Bất biến kích thước–dung lượng

Một mảng động luôn duy trì **bất biến kích thước–dung lượng (size-capacity invariant)** tại mọi trạng thái ổn định (trước và sau mỗi thao tác công khai như append) (S21):

$$
0 \le \text{size} \le \text{capacity}
$$

- Các chỉ số `[0, size)` chứa **dữ liệu logic hợp lệ** (S21).
- Các ô `[size, capacity)` là **khoảng trống dự phòng đã cấp phát**, không phải giá trị logic (S21).

### 5.3 Vì sao nhân đôi dung lượng? Bảng đếm sao chép và chứng minh khấu hao

Nếu mỗi lần thêm chỉ tăng thêm $+1$ ô, việc thêm $n$ phần tử sẽ phải sao chép khoảng $1 + 2 + \cdots + (n-1) = \Theta(n^2)$ phần tử (S22). **Nhân đôi dung lượng** khi đầy giúp dàn trải chi phí sao chép qua nhiều lần thêm rẻ tiền, mang lại **chi phí trung bình (khấu hao) hằng số cho mỗi lần thêm** dưới mô hình đếm lượt ghi phần tử (S22).

**Chín lần thêm: hóa đơn sao chép chính xác (S23).** Giả sử mảng bắt đầu rỗng (`size = 0`) với `capacity = 1` và nhân đôi mỗi khi đầy. Thêm chín giá trị sẽ kích hoạt sao chép ở các lần thêm thứ `2`, `3`, `5` và `9` (S23):

| Lần thêm # | Có mở rộng? | Giá trị cũ được chép | Lượt ghi giá trị mới | Tổng chép tích lũy | Tổng ghi tích lũy |
| --- | --- | --- | --- | --- | --- |
| 1 | Không (`0 < 1`, cap giữ 1) | 0 | 1 | 0 | 1 |
| 2 | Có (`1 -> 2`) | 1 | 1 | 1 | 3 |
| 3 | Có (`2 -> 4`) | 2 | 1 | 3 | 6 |
| 4 | Không (`3 < 4`, cap giữ 4) | 0 | 1 | 3 | 7 |
| 5 | Có (`4 -> 8`) | 4 | 1 | 7 | 12 |
| 6–8 | Không (`5,6,7 < 8`, cap giữ 8) | 0 mỗi lần | tổng 3 | 7 | 15 |
| 9 | Có (`8 -> 16`) | 8 | 1 | **15** | **24** |

- **Tổng số lượt sao chép (total copies)** $= 1 + 2 + 4 + 8 = 15$ (S23).
- **Tổng số lượt ghi (total writes)** $= 15 + 9 = 24$ (S23).

> [!note] Bổ sung (Supplementary) — cận tổng quát cho $n$ lần thêm (S23)
> Xuất phát rỗng với `capacity = 1`, với mọi $n \ge 1$ lần thêm, dung lượng cuối cùng là lũy thừa của 2 nhỏ nhất $\ge n$, tức $c_n = 2^{\lceil \log_2 n \rceil} < 2n$. Tổng số phần tử cũ bị sao chép là tổng cấp số nhân:
>
> $$
> 1 + 2 + 4 + \cdots + \frac{c_n}{2} = c_n - 1 < 2n - 1
> $$
>
> Cộng thêm $n$ lượt ghi giá trị mới cho nhiều nhất $(2n - 2) + n = 3n - 2 < 3n$ lượt ghi tổng cộng (với $n = 9$: $c_9 = 16$, số lượt chép $= 16 - 1 = 15$, tổng lượt ghi $= 15 + 9 = 24 \le 27$).

**Chứng minh khấu hao bằng thế năng lưu trữ (S24).** Đặt $s = \text{size}$ và $c = \text{capacity}$, định nghĩa **hàm thế năng (potential function)** (S24):

$$
\Phi(s, c) = 2s - c + 1
$$

Khi nhân đôi bắt đầu từ $(s, c) = (0, 1)$ (S24):

1. **Điều kiện đầu và tính không âm.** Ban đầu $\Phi(0, 1) = 2(0) - 1 + 1 = 0$. Với mọi $s \ge 1$ dưới quy tắc nhân đôi từ $c = 1$, ta luôn có $s > c / 2$, suy ra $2s \ge c + 1$ và do đó $\Phi(s, c) = 2s - c + 1 \ge 2 > 0$. Vậy $\Phi \ge 0$ tại mọi trạng thái đạt tới được (S24).
2. **Thêm bình thường ($s < c$).** Chi phí thực tế là $1$ (một lượt ghi). Vì $s \to s + 1$ và $c$ không đổi, $\Delta\Phi = 2(s + 1) - c + 1 - (2s - c + 1) = 2$. Do đó:

$$
\text{amortized cost} = \text{actual cost} + \Delta\Phi = 1 + 2 = 3
$$

3. **Thêm có mở rộng ($s = c$).** Chi phí thực tế là $c + 1$ ($c$ lượt chép phần tử cộng $1$ lượt ghi mới). Khi đó $c \to 2c$ và $s \to c + 1$, nên $\Phi_{\text{after}} = 2(c + 1) - 2c + 1 = 3$ và $\Phi_{\text{before}} = 2c - c + 1 = c + 1$, cho $\Delta\Phi = 3 - (c + 1) = 2 - c$. Do đó:

$$
\text{amortized cost} = (c + 1) + (2 - c) = 3
$$

Trong cả hai trường hợp, **chi phí thực tế $+$ độ biến thiên thế năng luôn bằng $3$** (S24).

> [!note] Bổ sung (Supplementary) — lấy tổng các khoản phí và vì sao đây không phải khẳng định về thời gian thực thi (S24)
> Cộng vế đẳng thức lồng $\text{cost}_i + (\Phi_i - \Phi_{i-1}) = 3$ với $i = 1, \dots, n$ ta được:
>
> $$
> \sum_{i=1}^{n} \text{cost}_i = 3n - (\Phi_n - \Phi_0) = 3n - \Phi_n \le 3n
> $$
>
> do $\Phi_0 = 0$ và $\Phi_n \ge 0$. Đây **không** phải một khẳng định về thời gian đồng hồ thực (wall-clock timing): phép chứng minh chỉ chặn trên số thao tác ghi phần tử trong mô hình chi phí trừu tượng, còn thời gian chạy thực tế phụ thuộc vào chi phí của bộ cấp phát bộ nhớ, lỗi trang hệ điều hành, tính cục bộ cache CPU, và liệu một lần tạm dừng để đổi kích thước có chấp nhận được trong hệ thống thời gian thực hay không.

### 5.4 Cập nhật an toàn khi thất bại và hợp đồng hàm hỗ trợ

Phép toán `new int[newCapacity]` có thể ném ngoại lệ `std::bad_alloc` trước khi trả về (S25). Do đó, **không bao giờ hủy mảng cũ trước khi cả việc cấp phát mới và sao chép phần tử đều thành công**; đối với `int`, vòng lặp chép (`bigger[i] = a[i];`) tự nó không ném ngoại lệ (S25):

```cpp
int* bigger=new int[newCapacity];
for(int i=0;i<size;++i) bigger[i]=a[i];
delete[] a; a=bigger;
```

Nếu `new int[newCapacity]` ném ngoại lệ, `a` vẫn trỏ tới mảng cũ nguyên vẹn và `size` / `capacity` vẫn hợp lệ (S25).

Ngược lại, Slide 26 chỉ ra lỗi **cập nhật siêu dữ liệu quá sớm (premature metadata update)** khiến dữ liệu mô tả bị sai lệch khi cấp phát thất bại (S26):

```cpp
capacity*=2;
int* fresh=new int[capacity];
// copy old elements and commit later
```

Nếu `new int[capacity]` ném ngoại lệ ở đây, mảng cũ vẫn còn sống, **nhưng `capacity` đã bị nhân đôi mất rồi** (S26). Nơi gọi không còn có thể tin vào bất biến rằng `capacity` khớp với độ dài thực của `a` — các lần thêm sau có thể ghi tràn ra ngoài vùng đệm cũ vì tưởng vẫn còn chỗ trống (S26). Để sửa, hãy tính `int nextCapacity = capacity * 2;` vào biến tạm cục bộ, cấp phát `new int[nextCapacity]`, sao chép phần tử, rồi chỉ chốt `delete[] a; a = fresh; capacity = nextCapacity;` ở bước cuối cùng (S26).

Hàm hỗ trợ `grow` cần cập nhật **cả** con trỏ của nơi gọi lẫn `capacity`, điều được diễn đạt trực tiếp qua tham số tham chiếu (`int*&` và `int&`) (S27):

```cpp
void grow(int*& a, int size, int& capacity);
```

Hợp đồng của hàm phải nêu rõ cả hậu điều kiện khi thành công (`a` trỏ tới mảng mới có dung lượng lớn hơn chứa nguyên vẹn `size` phần tử ban đầu, vùng nhớ cũ đã giải phóng, và `capacity` bằng dung lượng mới) lẫn hành vi khi thất bại (nếu cấp phát ném ngoại lệ hoặc chạm giới hạn, `a` và `capacity` giữ nguyên và dữ liệu cũ còn nguyên vẹn) (S27).

### 5.5 Truy cập mượn chỉ đọc và bất ngờ từ sao chép nông

Một hàm chỉ cần đọc các phần tử có thể mượn mảng mà không sở hữu hay sửa đổi nó bằng cách nhận `const int* a` cùng với `size` (S28):

```cpp
int sum(const int* a, int size){
  int r=0;
  for(int i=0;i<size;++i) r+=a[i];
  return r;
}
```

Từ khóa `const` vừa ghi tài liệu vừa ép buộc quyền chỉ đọc qua `a`, trong khi nơi gọi phải thỏa mãn các tiền điều kiện: `size >= 0`, `a` trỏ tới ít nhất `size` phần tử `int` còn sống đã khởi tạo khi `size > 0`, và tổng tích lũy không làm tràn kiểu `int` (S28).

Sao chép một con trỏ thô thực chất là **sao chép nông (shallow copy)** (tạo thêm bí danh trỏ chung vùng phần tử chứ *không* nhân bản mảng), và việc giải phóng độc lập cả hai con trỏ là bất hợp pháp (S29):

```cpp
int* a=new int[3]{1,2,3};
int* b=a;
b[0]=9;
```

Vì `b` và `a` trỏ tới cùng một mảng trên heap, `b[0] = 9;` sửa phần tử đầu tiên dùng chung đó, nên **`a[0]` trở thành `9`** (S29).

## 6. RAII, con trỏ thông minh, sanitizer và các mẫu lỗi phổ biến

### 6.1 RAII với `std::vector` và vì sao vẫn học cấp phát thô

**RAII** (Resource Acquisition Is Initialization) gắn chặt vòng đời tài nguyên với vòng đời đối tượng. `std::vector<int>` sở hữu mảng động bên trong nó, tự theo dõi `size()` và `capacity()`, tự mở rộng trong `push_back` mà vẫn bảo toàn bất biến và an toàn ngoại lệ, đồng thời tự động giải phóng vùng nhớ khi ra khỏi phạm vi (scope) (S30):

```cpp
std::vector<int> a;
a.push_back(10);
a.push_back(20);
```

Vậy vì sao chúng ta vẫn học `new[]` / `delete[]` thủ công? Vì cấp phát thô làm lộ rõ **vòng đời, bí danh và quyền sở hữu**, giúp giải thích các lỗi (như mất hiệu lực con trỏ ở Slide 3) vốn được các container bậc cao che giấu — dù **code thực tế (production) thông thường nên ưu tiên một chủ sở hữu chuẩn như `std::vector`** (S31), vốn dễ kiểm tra hơn nhiều (không cần `delete[]` thủ công, không lo quên dọn dẹp ở lệnh `return` sớm, và có sẵn ngữ nghĩa sao chép sâu/di chuyển).

### 6.2 Mở rộng tùy chọn: `std::unique_ptr<int[]>`

Khi bạn thực sự cần một mảng động kích thước cố định mà không cần cơ chế đổi kích thước của `std::vector`, `std::unique_ptr<int[]>` thể hiện **quyền sở hữu đơn độc (exclusive ownership)** và tự động giải phóng mảng bằng `delete[]` khi thoát phạm vi (S32):

```cpp
auto a=std::make_unique<int[]>(n);
a[0]=5;
```

Mọi con trỏ thô mượn từ `a` (qua `a.get()`) không được phép sống lâu hơn `a` (S32). Hơn nữa, bạn **không thể sao chép** một `std::unique_ptr` để tạo ra chủ sở hữu thứ hai — phép sao chép bị vô hiệu hóa lúc biên dịch nhằm bảo đảm quyền sở hữu duy nhất (muốn chuyển giao quyền sở hữu một cách tường minh, phải dùng `std::move`) (S32).

### 6.3 Sanitizer, phát hiện rò rỉ, Tòa án Lỗi (Bug Court) và lệnh `return` sớm

**AddressSanitizer (ASan)** cùng bộ phát hiện rò rỉ tích hợp giúp bắt nhiều lỗi **use-after-free**, **vượt biên**, lệch dạng `delete` và **rò rỉ bộ nhớ** ngay lúc chạy (S33):

```bash
g++ -std=c++20 -g -O1 \
  -fsanitize=address -fno-omit-frame-pointer \
  main.cpp -o main
```

Hãy nhớ rằng **một lần chạy sanitizer sạch chỉ là bằng chứng cho đúng những nhánh code đã được thực thi** — bạn phải kiểm thử tường minh các nhánh rỗng (`n = 0`), nhánh mở rộng và nhánh dữ liệu đầu vào sai (S33).

**Bug Court: các thao tác lệch pha (S34).** Xét đoạn code bốn dòng ở Slide 34 (S34):

```cpp
int* a=new int[3];
a[3]=10;
delete a;
std::cout<<a[0];
```

> [!example] Bổ sung (Supplementary) — phân loại từng lỗi trong Bug Court (S34)
> Có **ba lỗi tách biệt** (cộng thêm lỗi đọc phần tử chưa khởi tạo nếu `a[0]` còn sống):
> 1. `a[3] = 10;` — **lỗi giới hạn chỉ số (bounds error / heap-buffer-overflow)**: chỉ số hợp lệ cho `new int[3]` chỉ là `0, 1, 2`.
> 2. `delete a;` — **lỗi lệch dạng giải phóng (deallocation mismatch)**: `new int[3]` phải giải phóng bằng `delete[] a;`, không phải `delete a;`.
> 3. `std::cout << a[0];` — **lỗi vòng đời (lifetime error / use-after-free)**: `a` đã bị giải phóng ở dòng trước đó (và `a[0]` cũng chưa từng được khởi tạo).

**Lệnh `return` sớm và dọn dẹp (S35).** Một con trỏ sở hữu thô rất dễ rò rỉ khi hàm có nhiều điểm thoát (S35):

```cpp
int* a=new int[n];
if (!readValues(a,n)) return false;
delete[] a;
```

Ở đây, khi `readValues(a, n)` trả về `false`, luồng điều khiển thoát khỏi hàm trước khi tới `delete[] a;`, làm rò rỉ cả mảng (S35). Mỗi nhánh thoát sớm lại nhân lên gánh nặng dọn dẹp thủ công; thay con trỏ thô bằng biến cục bộ `std::vector<int>` hoặc `std::unique_ptr<int[]>` bảo đảm vùng nhớ luôn tự động được giải phóng ở mọi điểm rời phạm vi (S35).

## 7. Trường hợp biên, kiểm thử và tổng hợp

### 7.1 Trường hợp biên khi mở rộng và nhân đôi an toàn tràn số

Việc mở rộng mảng động đúng đắn phải xử lý ba trường hợp biên (S36):

1. `capacity == 0` đòi hỏi nhảy lên một dung lượng dương ban đầu (ví dụ `1` hoặc `2`, không thể lấy `0 * 2 = 0`) (S36);
2. `capacity * 2` có thể gây **tràn số nguyên (integer overflow)** nếu không kiểm tra trước (S36);
3. dung lượng yêu cầu có thể vượt quá bộ nhớ khả dụng (`std::bad_alloc`) hoặc giới hạn của ứng dụng (S36).

Slide 37 áp đặt một **tiền điều kiện số học trước khi nhân** bằng các biến đếm phần tử kiểu không dấu `capacity` và `limit` (S37):

```cpp
if (capacity==0) next=1;
else {
  if (capacity>limit/2) return false;
  next=capacity*2;
}
```

> [!note] Bổ sung (Supplementary) — kiểm thử điều kiện nhân đôi với `limit = 1000` (S37)
> (Cũng cần kiểm tra thêm `limit == 0` nếu `limit` có thể bằng 0.) Với `limit = 1000`:
> - `capacity = 0` $\implies$ `next = 1` (hợp lệ, $1 \le 1000$);
> - `capacity = 500` $\implies$ `500 > 1000 / 2` (`500 > 500`) là `false`, nên `next = 1000` (hợp lệ);
> - `capacity = 501` $\implies$ `501 > 500` là `true`, nên hàm trả về `false` *trước khi* tính `501 * 2 = 1002` (hoặc tràn số khi gần `UINT_MAX`).
>
> Chú ý vì sao viết `capacity > limit / 2` an toàn hơn `capacity * 2 > limit`: nếu `limit` bằng `std::numeric_limits<unsigned>::max()`, phép tính `capacity * 2` có thể quay vòng modulo $2^{32}$ ngay trước khi so sánh!

### 7.2 Ma trận kiểm thử, bảng xếp hạng mở rộng và đánh giá chéo sơ đồ sở hữu

Một ma trận kiểm thử đầy đủ cho mảng động cần bao phủ (S38):

- các kích thước biên `0`, `1`, `capacity` và `capacity + 1` (S38);
- thêm phần tử ngay sau một bước mở rộng (kiểm tra dung lượng dư mới dùng được và không lệch một đơn vị) (S38);
- nhiều bí danh cùng một chủ sở hữu (bảo đảm cập nhật dùng chung và chỉ giải phóng đúng một lần) (S38);
- lỗi dữ liệu đầu vào khi đang điền mảng (bảo đảm không rò rỉ ở nhánh thoát lỗi) (S38).

**Dự án nhỏ: bảng xếp hạng mở rộng (expandable leaderboard)** yêu cầu đọc một luồng điểm số cho tới giá trị canh (sentinel), thêm từng điểm hợp lệ (tự mở rộng mảng khi cần), in ra số lượng, điểm cao nhất cùng danh sách giá trị và giải phóng quyền sở hữu trên mọi nhánh — trước tiên bằng mảng động thô (Core), sau đó bằng `std::vector` để đối chiếu giao diện (Explore) (S39).

Cuối cùng, hoạt động **đánh giá chéo sơ đồ quyền sở hữu (peer review)** kiểm tra ba yếu tố qua một lần mở rộng (S40): đánh dấu mọi lần cấp phát, chủ sở hữu, bên mượn và lần giải phóng; lần vết sơ đồ qua thao tác tăng kích thước; và chỉ rõ khoảnh khắc chính xác một con trỏ cũ trở nên mất hiệu lực (S40).

### 7.3 Câu hỏi cuối buổi, tổng hợp và chuẩn bị cho Chủ đề 7

**Exit ticket (S41) & Thử thách tổng hợp (S42).** Hãy tự kiểm tra qua bốn câu hỏi ngắn cuối buổi (S41) và bài tập so sánh tổng hợp giữa mảng động thô với `std::vector` (S42):

> [!question]- Bổ sung (Supplementary) — Đáp án Exit ticket (S41)
> 1. **Vì sao `delete[]` khác với `delete`?** `new[]` cấp phát cả mảng (kèm siêu dữ liệu/hàm hủy cho mảng phần tử), còn `new` cấp phát một đối tượng đơn; `delete[]` giải phóng vùng nhớ mảng và hủy toàn bộ phần tử, còn dùng sai `delete` gây undefined behavior (S10).
> 2. **Những gì vẫn hợp lệ sau khi `new` thất bại?** Miễn là bạn không sửa siêu dữ liệu hay xóa vùng đệm cũ trước khi `new` thành công, mảng cũ, các phần tử của nó, `size` và `capacity` vẫn còn nguyên vẹn và hợp lệ (S25–S26).
> 3. **Phát biểu bất biến size–capacity.** Ở mọi thời điểm ổn định, $0 \le \text{size} \le \text{capacity}$; đoạn `[0, size)` chứa các phần tử hợp lệ và đoạn `[size, capacity)` là các ô trống dự phòng (S21).
> 4. **Vì sao `std::vector` đơn giản hóa việc dọn dẹp?** Vì `std::vector` tuân theo RAII: nó sở hữu vùng đệm heap và destructor của nó tự động giải phóng bộ nhớ trên mọi nhánh thoát phạm vi, kể cả `return` sớm và ngoại lệ (S30, S35).

**Chuẩn bị cho Chủ đề 7 (S43).** Tiếp theo, môn học chuyển sang **linked lists (danh sách liên kết) và bất biến cấu trúc**, so sánh mảng liên tiếp (phải sao chép khi mở rộng) với các nút (node) nối với nhau bằng con trỏ (S43). Hãy chuẩn bị trước sơ đồ của một chuỗi gồm hai nút liên kết bằng con trỏ (S43).

## 8. Bổ sung (Supplementary) — mô phỏng nhân đôi khấu hao và vô hiệu hóa con trỏ bằng Python

Đoạn mã Python thuần thư viện chuẩn dưới đây kiểm chứng bốn nội dung của bài giảng: (1) hóa đơn sao chép chính xác cho 9 lần thêm xuất phát từ dung lượng `1` (S23), (2) bất biến thế năng $\Phi = 2s - c + 1 \ge 0$ và chi phí khấu hao không đổi bằng `3` ở mọi bước (S24), (3) vết chạy nhân đôi của Lab 2 từ dung lượng `2` (S20), và (4) mô hình heap giả lập phát hiện lỗi `DanglingPointerError` trên con trỏ mượn cũ sau khi mở rộng (S3, S15) kèm điều kiện bảo vệ tràn số với `limit = 1000` (S37).

```python
class HeapArena:
    """Toy heap model tracking buffer lifetimes and borrowed pointer validity."""

    def __init__(self):
        self.next_id = 1
        self.live_buffers = {}

    def alloc(self, capacity):
        bid = self.next_id
        self.next_id += 1
        self.live_buffers[bid] = [None] * capacity
        return bid

    def free(self, bid):
        if bid not in self.live_buffers:
            raise RuntimeError(f"Double free or invalid free on buf#{bid}")
        del self.live_buffers[bid]

    def read(self, bid, index):
        if bid not in self.live_buffers:
            raise RuntimeError(f"Dangling pointer dereference: buf#{bid} was freed")
        return self.live_buffers[bid][index]


def simulate_doubling(n_appends, init_cap=1, check_potential=True):
    arena = HeapArena()
    cap = init_cap
    size = 0
    buf_id = arena.alloc(cap)
    borrowed_id = buf_id  # Borrowed pointer taken before growth (like v.data())

    total_copies = 0
    total_writes = 0
    phi_prev = 2 * size - cap + 1

    growth_events = []
    for step in range(1, n_appends + 1):
        copied = 0
        if size == cap:
            new_cap = cap * 2
            new_id = arena.alloc(new_cap)
            for i in range(size):
                arena.live_buffers[new_id][i] = arena.live_buffers[buf_id][i]
                copied += 1
            arena.free(buf_id)
            buf_id = new_id
            cap = new_cap
            growth_events.append((step, copied, cap))

        arena.live_buffers[buf_id][size] = step * 10
        size += 1
        actual_cost = copied + 1
        total_copies += copied
        total_writes += actual_cost

        phi_curr = 2 * size - cap + 1
        if check_potential:
            assert phi_curr >= 0
            assert actual_cost + (phi_curr - phi_prev) == 3
        phi_prev = phi_curr

    try:
        arena.read(borrowed_id, 0)
        borrowed_valid = True
    except RuntimeError:
        borrowed_valid = False

    borrowed_id = buf_id
    repaired_val = arena.read(borrowed_id, 0)
    arena.free(buf_id)
    return growth_events, total_copies, total_writes, borrowed_valid, repaired_val


def can_double(capacity, limit):
    if capacity == 0:
        return (True, 1) if limit >= 1 else (False, None)
    if capacity > limit // 2:
        return (False, None)
    return (True, capacity * 2)


events9, copies9, writes9, stale_ok, repaired = simulate_doubling(9, init_cap=1, check_potential=True)
events_lab2, copies_lab2, writes_lab2, _, _ = simulate_doubling(5, init_cap=2, check_potential=False)
print("9-append growth events (step, copied, new_cap):", events9)
print(f"9-append totals: copies={copies9}, new_writes=9, total_writes={writes9}")
print("Lab2 (cap=2, 5 appends):", events_lab2, f"copies={copies_lab2}")
print(f"stale borrowed valid={stale_ok}, repaired[0]={repaired}")
print("guard(limit=1000):", [(c, can_double(c, 1000)) for c in (0, 500, 501)])
# 9-append growth events (step, copied, new_cap): [(2, 1, 2), (3, 2, 4), (5, 4, 8), (9, 8, 16)]
# 9-append totals: copies=15, new_writes=9, total_writes=24
# Lab2 (cap=2, 5 appends): [(3, 2, 4), (5, 4, 8)] copies=6
# stale borrowed valid=False, repaired[0]=10
# guard(limit=1000): [(0, (True, 1)), (500, (True, 1000)), (501, (False, None))]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Giới hạn chỉ số vs. vòng đời.** Truy cập `a[0]` sau `delete[] a;` dùng một chỉ số hợp lệ về mặt số học trong `[0, size)`, nhưng vẫn là hành vi không xác định vì vòng đời của vùng nhớ đã kết thúc (S12).
- **Gán `nullptr` cho một bí danh không sửa được các bí danh khác.** Đặt `p = nullptr;` sau `delete[] p;` vẫn để lại bất kỳ bí danh `q = p;` nào trong trạng thái lơ lửng (dangling) (S15).
- **Sao chép nông con trỏ vs. sao chép sâu mảng.** `int* b = a;` chỉ sao chép địa chỉ; `b[0] = 9;` làm thay đổi `a[0]`, và gọi `delete[]` trên cả `a` lẫn `b` là lỗi giải phóng hai lần (S16, S29).
- **Lệch cặp `new[]` / `delete`.** Mảng tạo bằng `new int[n]` luôn phải giải phóng bằng `delete[]`, không bao giờ bằng `delete` (S10, S34).
- **`new int[n]` vs. `new int[n]{}`.** Thiếu `{}`, các phần tử `int` chứa giá trị rác không xác định; thêm `{}` khởi tạo mọi phần tử về `0` (S9).
- **Cập nhật `capacity` trước khi `new` thành công.** Chạy `capacity *= 2;` trước `new int[capacity]` để lại siêu dữ liệu sai sự thật nếu `std::bad_alloc` bị ném; luôn tính `nextCapacity` vào biến tạm và chỉ chốt sau khi cấp phát và sao chép thành công (S25–S26).
- **Khấu hao $O(1)$ vs. trường hợp xấu nhất từng lần gọi hay thời gian thực.** Nhân đôi bảo đảm $\le 3n$ lượt ghi trên $n$ lần thêm, chứ không có nghĩa một lần thêm có mở rộng chạy trong thời gian hằng số hay thời gian nano-giây luôn đồng đều (S22–S24).
- **Kiểm tra tràn số trước khi nhân.** Hãy viết `capacity > limit / 2` thay vì `capacity * 2 > limit` để chính phép kiểm tra điều kiện không bị tràn số (S37).

## Tóm tắt

- Con trỏ lưu địa chỉ của đối tượng được trỏ (`&x`), giải tham chiếu (`*p`) truy cập/sửa đổi đối tượng đó, và `nullptr` không trỏ tới đối tượng nào (S6–S7).
- `new int[n]` / `new int[n]{}` cấp phát mảng kích thước lúc chạy không tự mang độ dài và bắt buộc phải ghép với `delete[]` (S8–S11).
- Hợp đồng quyền sở hữu chỉ định một chủ sở hữu duy nhất chịu trách nhiệm giải phóng và xem các con trỏ khác là bên mượn không sở hữu, vốn hết hạn truy cập trước khi giải phóng hoặc cấp phát lại (S3, S15–S18).
- Mở rộng mảng thực hiện theo trình tự: cấp phát vùng đệm lớn hơn, chép `[0, size)`, xóa vùng đệm cũ, rồi chốt con trỏ mới và `capacity`, giữ nguyên $0 \le \text{size} \le \text{capacity}$ và tính an toàn ngoại lệ (S19–S21, S25–S27).
- Nhân đôi dung lượng giới hạn số lượt sao chép trong $n$ lần thêm ở mức $< 2n$ (`15` lượt chép và `24` lượt ghi cho `9` lần thêm) và đạt chi phí khấu hao `3` mỗi lần thêm theo thế năng $\Phi = 2s - c + 1$ (S22–S24).
- Code thực tế nên ưu tiên các chủ sở hữu RAII (`std::vector` hoặc `std::unique_ptr<int[]>`) và kiểm chứng các nhánh đã chạy bằng AddressSanitizer cùng bộ phát hiện rò rỉ (S30–S35).

## Câu hỏi ôn tập

1. Trong `std::vector<int> v{10, 20, 30}; int* borrowed = v.data(); v.reserve(v.capacity() + 1);`, vì sao `v[0]` vẫn bằng `10` trong khi `*borrowed` lại mất hiệu lực?
2. So sánh `int* a = new int[n];` và `int* a = new int[n]{};`. Với `n = 5` và `n = 0`, các chỉ số phần tử hợp lệ là gì?
3. Vì sao `a[0]` không hợp lệ sau `int* a = new int[3]{1, 2, 3}; delete[] a;`? Đây là lỗi giới hạn chỉ số, lỗi vòng đời, hay cả hai?
4. Sau `int* p = new int[2]{}; int* q = p; delete[] p; p = nullptr;`, `q` có an toàn để giải tham chiếu hay gọi `delete[]` không? Giải thích theo hợp đồng quyền sở hữu.
5. Bắt đầu rỗng với `capacity = 1` và nhân đôi khi đầy, trong 9 lần thêm đầu tiên việc sao chép xảy ra ở những lần nào, tổng số giá trị cũ bị sao chép là bao nhiêu và tổng số lượt ghi là bao nhiêu?
6. Dùng $\Phi = 2s - c + 1$, chứng minh vì sao chi phí khấu hao đều bằng $3$ cho cả lần thêm bình thường ($s < c$) lẫn lần thêm có mở rộng ($s = c$).
7. Vì sao `capacity *= 2; int* fresh = new int[capacity];` không an toàn nếu `new` ném `std::bad_alloc`, và cách sửa là gì?
8. Chỉ ra toàn bộ các lỗi tách biệt trong: `int* a = new int[3]; a[3] = 10; delete a; std::cout << a[0];`.
9. Vì sao `capacity > limit / 2` được ưu tiên hơn `capacity * 2 > limit` khi bảo vệ phép nhân đôi dung lượng không dấu?
10. Vì sao `std::unique_ptr<int[]>` không thể sao chép, và khi nào bạn vẫn nên ưu tiên `std::vector<int>` hơn `std::unique_ptr<int[]>`?

> [!question]- Đáp án ngắn
> 1. Cấp phát lại chép `10, 20, 30` sang một vùng đệm heap lớn hơn do `v` sở hữu và giải phóng vùng đệm cũ; `borrowed` vẫn giữ địa chỉ vùng đệm đã giải phóng nên `*borrowed` là lỗi use-after-free (S3).
> 2. `new int[n]` để phần tử chưa khởi tạo, còn `new int[n]{}` khởi tạo về `0`. Chỉ số hợp lệ là `0..4` với `n = 5`, và không có chỉ số nào hợp lệ với `n = 0` (S8–S9).
> 3. Đây thuần túy là **lỗi vòng đời** (use-after-free): chỉ số `0` hợp lệ về số học trong `[0, 3)`, nhưng vùng nhớ không còn sống nữa (S12).
> 4. Không. Gán `p = nullptr` để `q` lơ lửng; giải tham chiếu `q` là use-after-free và `delete[] q` là giải phóng hai lần. Là bên mượn, `q` không có quyền sở hữu và quyền mượn đã hết hạn khi `delete[] p` chạy (S15–S16, S18).
> 5. Sao chép xảy ra ở các lần thêm `2, 3, 5, 9`, chép `1 + 2 + 4 + 8 = 15` giá trị cũ; cộng thêm `9` lượt ghi mới được tổng cộng `24` lượt ghi (S23).
> 6. Thêm bình thường: thực tế $= 1$, $\Delta\Phi = +2$, tổng $= 3$. Thêm có mở rộng: thực tế $= c + 1$, $\Delta\Phi = (2(c+1) - 2c + 1) - (2c - c + 1) = 3 - (c + 1) = 2 - c$, tổng $= 3$ (S24).
> 7. Nếu `new` ném ngoại lệ, mảng cũ vẫn còn sống ở kích thước nhỏ ban đầu nhưng `capacity` đã bị nhân đôi, làm gãy bất biến; hãy tính `nextCapacity` vào biến tạm và chỉ chốt `capacity` sau khi cấp phát và sao chép thành công (S25–S26).
> 8. (1) `a[3] = 10;` là ghi vượt biên; (2) `delete a;` lệch dạng với `new int[3]`; (3) `a[0]` sau khi xóa là use-after-free (và chưa khởi tạo) (S34).
> 9. `capacity * 2` có thể tràn kiểu không dấu trước khi so sánh, trong khi `capacity > limit / 2` kiểm tra tiền điều kiện an toàn trước khi nhân (S37).
> 10. `std::unique_ptr` cấm sao chép để ép buộc một chủ sở hữu duy nhất; `std::vector` được ưu tiên bất cứ khi nào cần `size()`, tự mở rộng qua `push_back` hoặc ngữ nghĩa sao chép giá trị (S30, S32).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic6_Updated.pdf` (*Dynamic arrays and ownership*, slide 1–43), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 7: Pointers & Dynamic memory allocation) và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — các chương về con trỏ, bộ nhớ tự do (`new[]` và `delete[]`) và mảng động.
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — các chương về con trỏ và mảng động.

Bài trước: [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Chủ đề 5]] · Môn học: [[vi/Courses/CS160/index|CS160]]
