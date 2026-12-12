---
title: Chủ đề 6 — Mảng động, Con trỏ, Vòng đời và Quyền sở hữu (Dynamic Arrays, Pointers, and Ownership)
note_id: programming-and-algorithms-pointers-dynamic-arrays-and-ownership
lang: vi
type: article
order: 106
sources:
  - "Programming: topic 6, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on pointers, free store / new[] and delete[]); Walter Savitch, Absolute C++ (chapters on pointers and dynamic arrays)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 1e41ee1f2459
tags:
  - programming-and-algorithms
  - pointers
  - dynamic-arrays
  - ownership
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 6, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi sâu hơn vào [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] và [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]]; hãy đọc hai bài đó trước.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Với `new[]`, bạn quyết định khi nào một mảng ra đời và khi nào nó mất đi. Quyền đó đi kèm ba cách hỏng, và chủ đề này tách bạch chúng: lỗi **biên (bounds)** (sai chỉ số), lỗi **vòng đời (lifetime)** (dùng vùng nhớ sau khi đã trả) và lỗi **quyền sở hữu (ownership)** (không ai, hoặc có tới hai bên, chịu trách nhiệm trả vùng nhớ). Sau đó chủ đề xây một mảng có thể lớn lên, giải thích vì sao nhân đôi sức chứa lại rẻ khi tính trung bình, và cho thấy `std::vector` và `unique_ptr` đảm nhận phần sổ sách đó thế nào.

Câu đố mở đầu (S3): sau

```cpp
std::vector<int> v{10,20,30};
int* borrowed=v.data();
v.reserve(v.capacity()+1);
```

ba giá trị vẫn còn, nhưng giờ chúng nằm ở **vùng nhớ mới**; `borrowed` vẫn giữ địa chỉ **cũ**, nên đọc `*borrowed` là không hợp lệ. Cách sửa: lấy lại con trỏ sau khi mảng lớn lên (`borrowed = v.data();`), hoặc giữ một chỉ số thay vì một con trỏ.

Mục tiêu học tập (S2): giải thích một con trỏ chỉ tới cái gì; cấp phát và giải phóng một mảng `int` có kích thước lúc chạy; phân biệt các lỗi biên, vòng đời và quyền sở hữu; so sánh mảng thô với `vector` và RAII. Chương trình (S4): con trỏ và vòng đời động; cấp phát và bài thực hành đầu tiên; đổi kích thước bằng cách sao chép và các bất biến; lỗi, công cụ và quyền sở hữu an toàn hơn; ôn tập.

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] và [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Chủ đề 4]] (kích thước và sức chứa).

## 1. Con trỏ và vòng đời động

Một mảng cố định `int a[100]` dành sẵn một sức chứa đã chọn; đôi khi kích thước chỉ biết được lúc chương trình chạy. Cấp phát động tạo ra một mảng **mà ta điều khiển được vòng đời**; **hãy kiểm tra n trước khi cấp phát** (S5). Một yêu cầu không hợp lý là, ví dụ, n âm hoặc n tới hàng tỉ.

Một **con trỏ** lưu địa chỉ của một đối tượng; **giải tham chiếu** đi tới đối tượng đó; một **con trỏ null** không chỉ tới gì cả (S6). Ghi thông qua con trỏ sẽ đổi **đối tượng được trỏ tới (pointee)**; sao chép một con trỏ là sao chép **địa chỉ**, không phải đối tượng, và tạo ra một **bí danh (alias)** (S7).

```cpp
int x=7;
int* p=&x;
*p=9;
std::cout << x;   // 9: the modified object is x
```

## 2. Cấp phát và bài thực hành đầu tiên

### 2.1 `new[]`, khởi tạo và `delete[]`

`new int[n]` tạo ra n phần tử `int` (nếu cấp phát thành công). **Hãy lưu con trỏ được trả về và nhớ n riêng** (S8). Với n = 0 **không có** chỉ số hợp lệ nào; với n = 5, các chỉ số từ 0 tới 4.

```cpp
int* a=new int[n];
// use a[0] through a[n-1] when n>0
delete[] a;
```

`new int[n]` để các phần tử **chưa được khởi tạo**; `new int[n]{}` đặt chúng bằng **0** (S9). Một mảng tạo bằng `new[]` phải được giải phóng bằng **`delete[]`**, một đối tượng đơn tạo bằng `new` thì dùng **`delete`**; dùng lẫn lộn là hành vi không xác định (S10):

```cpp
int* a = new int[n];
delete[] a;
a = nullptr;
```

### 2.2 Con trỏ không biết độ dài của nó

Một `int*` chỉ ghi lại **một địa chỉ**; hàm cần độ dài riêng, và một n không hợp lệ làm một con trỏ hợp lệ trở nên không an toàn (S11):

```cpp
void print(const int* a, int n){
  for(int i=0; i<n; ++i) std::cout<<a[i];
}
```

Điều kiện tiên quyết: `a` trỏ tới ít nhất n phần tử còn sống (và n ≥ 0).

### 2.3 Biên và vòng đời là hai loại lỗi khác nhau

```cpp
int* a=new int[3]{1,2,3};
delete[] a;
// a[0] is invalid after deletion.
```

Chỉ số 0 về mặt con số là **nằm trong phạm vi**, nhưng vùng nhớ **không còn sống**: đây là lỗi **vòng đời**, không phải lỗi biên (S12).

### 2.4 Bài thực hành 1: thống kê lúc chạy

Đọc n trong một khoảng đã nêu, cấp phát n giá trị và điền vào; tính tổng, min và max khi n > 0; giải phóng vùng nhớ; quy định hành vi khi n = 0 (S13). Các trường hợp rà soát (S14): n = 0 (không có min hay max), n = 1 (min = max), nhập liệu thất bại giữa chừng khi đang điền, một n rất lớn. Hãy kiểm tra **mọi đường thoát đều giải phóng vùng nhớ**.

## 3. Lỗi và quyền sở hữu

### 3.1 Con trỏ treo, xóa hai lần, rò rỉ

- **Con trỏ treo (dangling)** (S15): sau `delete[]`, một con trỏ vẫn có thể giữ địa chỉ cũ; giải tham chiếu nó là không xác định. Gán null cho một con trỏ không giúp được các **bí danh** của nó:

```cpp
int* p=new int[2]{};
int* q=p;
delete[] p; p=nullptr;
// q is still dangling.
```

- **Xóa hai lần (double deletion)** (S16): mỗi lần cấp phát chỉ được giải phóng **một lần**; hai bí danh không có nghĩa là hai lần cấp phát, nên `delete[] q;` sau `delete[] p;` là không xác định.
- **Rò rỉ bộ nhớ** (S17): vùng nhớ trở nên không thể chạm tới trước khi được giải phóng, ví dụ do gán lại con trỏ sở hữu duy nhất:

```cpp
int* p=new int[10];
p=new int[20];
// the first allocation is lost
```

Quyền sở hữu bị mất đúng lúc `p = new int[20]` ghi đè lên địa chỉ duy nhất của mảng thứ nhất. Một chương trình kết thúc nhanh không làm cho thiết kế như vậy trở nên đúng (S17).

### 3.2 Quyền sở hữu là một hợp đồng

**Một** thành phần phải chịu trách nhiệm giải phóng vùng nhớ (**chủ sở hữu, owner**); các con trỏ khác có thể **mượn (borrow)** quyền truy cập mà không sở hữu nó; hãy ghi rõ ai giải phóng, và khi nào quyền mượn hết hiệu lực (S18). Trong S16, `q` là **người mượn**: nó không bao giờ được xóa, và nó trở nên không hợp lệ khi chủ sở hữu giải phóng mảng.

Sao chép nông (shallow copy) một con trỏ thô tạo ra một bí danh, không phải một bản sao các phần tử (S29):

```cpp
int* a=new int[3]{1,2,3};
int* b=a;
b[0]=9;          // a[0] is now 9 too
```

## 4. Làm mảng lớn lên

### 4.1 Lớn lên bằng cách sao chép

Cấp phát một mảng lớn hơn, **chép** các phần tử hiện có, **giải phóng** mảng cũ, cập nhật con trỏ và sức chứa; kích thước logic không đổi (S19):

```cpp
int* bigger=new int[newCapacity];
for(int i=0;i<size;++i) bigger[i]=a[i];
delete[] a; a=bigger; capacity=newCapacity;
```

Việc chép phải xảy ra **trước** việc xóa: sau `delete[] a` các giá trị cũ không còn nữa.

**Bất biến** (S21): ở mọi thời điểm ổn định `0 ≤ size ≤ capacity`; `[0, size)` chứa dữ liệu hợp lệ; `[size, capacity)` là các ô trống, không phải giá trị.

### 4.2 Bài thực hành 2: thêm vào cuối, có tăng sức chứa

Bắt đầu với sức chứa 2 và thêm phần tử; khi đầy, cấp phát sức chứa **gấp đôi** và sao chép (S20).

> [!question]- Tự kiểm tra (S20)
> - Lần thêm thứ 1: size 1, capacity 2, không chép.
> - Lần thêm thứ 3: mảng đã đầy (size 2 = capacity 2), nên tăng lên 4, chép 2 giá trị, rồi size thành 3.
> - Lần thêm thứ 5: lại đầy (4 = 4), tăng lên 8, chép 4 giá trị, rồi size thành 5.

### 4.3 Vì sao nhân đôi? (Explore)

Mỗi lần chỉ tăng **một** sẽ chép khoảng 1 + 2 + … + n phần tử, tăng như $n^2$. **Nhân đôi** trải việc chép ra nhiều lần thêm, nên chi phí **trung bình** mỗi lần thêm là hằng số (S22).

> [!question]- Tự kiểm tra (S23): chín lần thêm từ sức chứa 1
> Mảng lớn lên ở các lần thêm thứ 2, 3, 5 và 9, chép 1, 2, 4 và 8 giá trị cũ: tổng cộng **15 lần chép**, cộng 9 lần ghi giá trị mới: **24 lần ghi**. Với mọi n, số lần chép là 1 + 2 + 4 + … < 2n, nên tổng công việc nhỏ hơn 3n.

**Lập luận thế năng (potential)** (S24): với size s, capacity c và $\Phi = 2s - c + 1$, ta có $\Phi \ge 0$ và ban đầu bằng 0. Một lần thêm thường tốn 1 và tăng Φ thêm 2; một lần thêm có tăng sức chứa tốn c + 1 và làm Φ thay đổi 2 − c. Trong cả hai trường hợp **chi phí + thay đổi của Φ = 3**, nên n lần thêm tốn tổng cộng không quá 3n. Đây là đếm **số thao tác trong một mô hình**; nó không phải là một khẳng định về số giây (S24).

### 4.4 Tăng sức chứa an toàn khi thất bại

`new` có thể ném `std::bad_alloc` **trước khi** trả về. Vì vậy đừng bỏ mảng cũ cho tới khi mảng mới đã có và việc chép đã xong (S25): với thứ tự ở mục 4.1, nếu `new` thất bại thì `a`, `size` và `capacity` đều **không đổi**.

Thứ tự sai (S26):

```cpp
capacity*=2;
int* fresh=new int[capacity];
// copy old elements and commit later
```

Nếu `new` ném ngoại lệ ở đây, `capacity` đã nói "gấp đôi" trong khi vùng nhớ vẫn có kích thước cũ. Nơi gọi sẽ tin rằng có `capacity` ô và ghi quá cuối mảng. **Cách sửa**: tính sức chứa mới vào một biến cục bộ, cấp phát, sao chép, rồi mới cập nhật `a` và `capacity`.

Một hàm trợ giúp (S27): `void grow(int*& a, int size, int& capacity);`. **Điều kiện sau** khi thành công: `a` trỏ tới một mảng mới có sức chứa lớn hơn, với `size` phần tử đầu bằng các phần tử cũ, và mảng cũ đã được giải phóng; khi thất bại, không gì thay đổi.

**Các trường hợp biên** (S36): sức chứa 0 cần một sức chứa đầu tiên dương; nhân đôi có thể tràn số; yêu cầu có thể vượt quá bộ nhớ hiện có. Hãy kiểm tra **trước khi** nhân (S37):

```cpp
if (capacity==0) next=1;
else {
  if (capacity>limit/2) return false;
  next=capacity*2;
}
```

Với limit = 1000: sức chứa 0 → 1; 500 → 1000; 501 → bị từ chối (S37).

### 4.5 Mượn để chỉ đọc

Một hàm có thể **xem** một mảng mà không sở hữu nó: truyền con trỏ và kích thước cùng nhau, và đánh dấu `const` (S28):

```cpp
int sum(const int* a, int size){
  int r=0;
  for(int i=0;i<size;++i) r+=a[i];
  return r;
}
```

Điều kiện tiên quyết: `a` trỏ tới `size` phần tử còn sống, và tổng vừa trong một `int`.

## 5. Quyền sở hữu an toàn hơn và các công cụ

### 5.1 RAII: `vector` và `unique_ptr`

`std::vector<int>` **sở hữu** các phần tử của nó và giải phóng chúng tự động; `push_back` lo việc tăng sức chứa (S30):

```cpp
std::vector<int> a;
a.push_back(10);
a.push_back(20);
```

Đây là **RAII** ("resource acquisition is initialization", giành tài nguyên là khởi tạo): đối tượng giữ tài nguyên sẽ giải phóng nó khi ra khỏi phạm vi, nên không `delete[]` nào bị quên. Ta học cấp phát thô vì nó làm cho vòng đời, bí danh và quyền sở hữu **hiện rõ**, và giải thích các lỗi mà container che giấu; code thực tế thường nên ưu tiên một chủ sở hữu chuẩn như `vector` (S31). `std::unique_ptr<int[]>` thể hiện **đúng một chủ sở hữu** và tự giải phóng mảng; nó **không sao chép được** (chỉ chuyển giao được), nên không thể vô tình tạo ra chủ sở hữu thứ hai (S32):

```cpp
auto a=std::make_unique<int[]>(n);
a[0]=5;
```

### 5.2 Trả về sớm và sanitizer

Một con trỏ thô sở hữu vùng nhớ sẽ rò rỉ khi **trả về sớm** (S35):

```cpp
int* a=new int[n];
if (!readValues(a,n)) return false;   // leaks a
delete[] a;
```

Một `vector` hay `unique_ptr` cục bộ giải phóng vùng nhớ trên **mọi** đường thoát. AddressSanitizer bắt được nhiều lỗi dùng sau khi giải phóng và lỗi biên, và báo rò rỉ, nhưng chỉ trên những đường đi đã chạy (S33).

> [!question]- Tự kiểm tra (S34): tòa án lỗi
> ```cpp
> int* a=new int[3];
> a[3]=10;
> delete a;
> std::cout<<a[0];
> ```
> Ba lỗi: `a[3]` ngoài biên (**biên**); `delete` thay cho `delete[]` (**giải phóng không khớp**); đọc `a[0]` sau khi giải phóng (**vòng đời**, dùng sau khi giải phóng).

## 6. Ôn tập

Bảng kiểm thử (S38): kích thước 0, 1, bằng sức chứa và sức chứa + 1; một lần thêm ngay sau khi tăng sức chứa; nhiều bí danh với một chủ sở hữu; nhập liệu thất bại khi đang điền. Dự án nhỏ (S39): một bảng xếp hạng có thể mở rộng, đọc cho tới khi gặp giá trị canh, tăng sức chứa khi cần, giải phóng vùng nhớ trên mọi đường đi; rồi làm lại với `vector`.

> [!question]- Phiếu kết thúc buổi học (S41)
> 1. **`delete[]` và `delete`**: `delete[]` giải phóng một mảng tạo bằng `new[]`, `delete` giải phóng một đối tượng đơn tạo bằng `new`; dùng lẫn lộn là không xác định.
> 2. **Sau khi `new` thất bại**: mảng cũ, size và capacity vẫn hợp lệ (với thứ tự an toàn).
> 3. **Bất biến**: 0 ≤ size ≤ capacity; `[0, size)` là các giá trị.
> 4. **Vì sao `vector` làm việc dọn dẹp đơn giản hơn**: nó sở hữu vùng nhớ và tự giải phóng trên mọi đường thoát.

Tiếp theo: danh sách liên kết và bất biến cấu trúc (S43).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Phân loại một lỗi** là lỗi biên, vòng đời (con trỏ treo, dùng sau khi giải phóng) hay quyền sở hữu (rò rỉ, xóa hai lần) (S12, S15–S17, S34).
> - **`new` / `delete` và `new[]` / `delete[]`**, và `new int[n]` so với `new int[n]{}` (S9–S10).
> - **Chỉ ra dòng xảy ra rò rỉ** (S17, S35).
> - **Viết code tăng sức chứa bằng sao chép** theo thứ tự an toàn, và giải thích vì sao chép trước `delete[]` và vì sao `capacity` được cập nhật sau cùng (S19, S25–S26).
> - **Lần vết các lần thêm** với cơ chế nhân đôi: size, capacity và số lần chép (S20, S23).
> - **Bất biến kích thước – sức chứa** (S21).
> - **Chủ sở hữu và người mượn**; vì sao `vector` / `unique_ptr` (RAII) ngăn rò rỉ (S18, S30–S32).
> - **Con trỏ vào một `vector` trở nên không hợp lệ sau khi nó lớn lên** (S3).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Chỉ số trong phạm vi là an toàn."** Không phải sau `delete[]`: đó là lỗi vòng đời (S12).
- **"Gán `nullptr` cho một con trỏ là mọi thứ an toàn."** Các bí danh của nó vẫn treo (S15).
- **"Hai con trỏ thì xóa hai lần."** Một lần cấp phát, một lần giải phóng (S16).
- **"Chương trình đã kết thúc nên rò rỉ không sao."** Thiết kế vẫn sai (S17).
- **"Cập nhật capacity trước, rồi mới cấp phát."** Một lần cấp phát thất bại sẽ để lại thông tin sai (S26).
- **"Con trỏ vào vector luôn hợp lệ."** Việc tăng sức chứa có thể dời các phần tử đi (S3).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Kích thước lúc chạy | kiểm tra n, rồi `new int[n]` | S5, S8 |
| Khởi tạo | `new int[n]` là rác; `new int[n]{}` là các số 0 | S9 |
| Giải phóng | `delete[]` cho `new[]`; rồi `= nullptr` | S10 |
| Độ dài | con trỏ không biết; hãy truyền n | S11 |
| Ba loại lỗi | biên, vòng đời, quyền sở hữu | S12, S15–S17 |
| Quyền sở hữu | một chủ sở hữu giải phóng; người mượn không bao giờ xóa | S18, S29 |
| Tăng bằng sao chép | cấp phát, chép, xóa cái cũ, cập nhật con trỏ và capacity | S19, S25 |
| Bất biến | 0 ≤ size ≤ capacity | S21 |
| Nhân đôi | chi phí trung bình mỗi lần thêm là hằng số (≤ 3) | S22–S24 |
| Phép kiểm tra | kiểm tra trước khi nhân đôi; cập nhật thông tin sau cùng | S26, S36–S37 |
| RAII | `vector`, `unique_ptr` tự giải phóng | S30–S32, S35 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **pointee** (đối tượng được trỏ tới) | đối tượng mà con trỏ chỉ tới |
| **lifetime** (vòng đời) | khoảng thời gian một đối tượng tồn tại và được phép dùng |
| **dangling pointer** (con trỏ treo) | con trỏ tới vùng nhớ đã được giải phóng |
| **double deletion** (xóa hai lần) | giải phóng cùng một vùng nhớ hai lần |
| **memory leak** (rò rỉ bộ nhớ) | vùng nhớ không còn chạm tới được và không bao giờ được giải phóng |
| **owner / borrower** (chủ sở hữu / người mượn) | bên chịu trách nhiệm giải phóng / bên chỉ sử dụng |
| **capacity / size** (sức chứa / kích thước) | số ô đã cấp phát / số ô đang chứa giá trị |
| **amortized cost** (chi phí khấu hao) | chi phí trung bình mỗi thao tác trên một dãy dài |
| **RAII** | gắn một tài nguyên với một đối tượng sẽ tự giải phóng nó |
| **`unique_ptr`** | con trỏ thông minh là chủ sở hữu duy nhất của vùng nhớ |

## Câu hỏi ôn tập

1. `new int[n]` và `new int[n]{}` khác nhau thế nào?
2. Vì sao `a[0]` không hợp lệ sau `delete[] a`, dù 0 là một chỉ số hợp lệ?
3. Trong `int* p = new int[10]; p = new int[20];`, rò rỉ nằm ở đâu?
4. Viết code tăng sức chứa bằng sao chép. Vì sao phải chép trước `delete[]`?
5. Bắt đầu với sức chứa 2 và nhân đôi, sau 5 lần thêm thì size và capacity là bao nhiêu? Đã chép bao nhiêu giá trị?
6. Vì sao cập nhật `capacity` trước `new` là nguy hiểm?
7. Bốn dòng code ở tòa án lỗi sai ở đâu?
8. `std::vector` tránh rò rỉ khi trả về sớm như thế nào?

> [!question]- Đáp án ngắn
> 1. Cách đầu để các phần tử chưa khởi tạo; cách sau đặt chúng bằng 0 (S9).
> 2. Vùng nhớ không còn sống: một lỗi vòng đời (S12).
> 3. Tại `p = new int[20]`: con trỏ duy nhất tới mảng thứ nhất bị ghi đè (S17).
> 4. Cấp phát, chép, `delete[]` mảng cũ, cập nhật con trỏ và capacity; sau `delete[]` các giá trị cũ không còn nữa (S19).
> 5. Size 5, capacity 8; đã chép 2 + 4 = 6 giá trị (S20).
> 6. Nếu `new` ném ngoại lệ, `capacity` sẽ khẳng định có những ô không tồn tại (S26).
> 7. Ghi ngoài biên, `delete` thay cho `delete[]`, dùng sau khi giải phóng (S34).
> 8. Nó tự giải phóng vùng nhớ khi ra khỏi phạm vi, trên mọi đường thoát (S30, S35).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 6, updated (local source)` (*Topic 6 · Runtime size, lifetime, and safe resource management*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về con trỏ và free store.
- Walter Savitch, *Absolute C++*: các chương về con trỏ và mảng động.

Bài trước: [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] · Bài sau: [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular|Bài 8]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
