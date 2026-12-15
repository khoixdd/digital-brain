---
title: "Bài 2 — Đệ quy và Danh sách liên kết đệ quy (Recursion and Recursive Linked Lists)"
note_id: data-structures-and-algorithms-recursion-and-recursive-lists
lang: vi
type: article
description: "Cách ngăn xếp lời gọi thực thi các hàm tự tham chiếu, khi nào đệ quy hiệu quả hoặc kém hơn vòng lặp, và cách con trỏ đệ quy thao tác trên danh sách liên kết đơn."
subject: data-structures-and-algorithms
order: 2
tags: ["data-structures", "algorithms", "recursion", "linked-lists", "call-stack"]
sources:
  - "dbtien — Data Structures: Recursion & Recursive Linked Lists (local lecture, slides 1–32)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "e1ce8ee0784f"
---

> [!info] Cách đọc ghi chú này
> **Lý thuyết** — Bám sát bộ slide bài giảng về đệ quy (`S1–S32`, với `S1` là trang tiêu đề). Slide 8 của bài giảng nhúng đoạn mã C++ dưới dạng ảnh; đoạn mã đó đã được chép nguyên văn ở Mục 1.2.
> **Thực hành** — Mục 4 chuyển thể các bài tập đảo ngược chuỗi nhập, Tháp Hà Nội và danh sách liên kết đệ quy trong bài giảng thành một chương trình C++17 tất định, đã biên dịch và kiểm thử sạch lỗi bộ nhớ với AddressSanitizer và UndefinedBehaviorSanitizer.
> **Thứ tự đọc** — Bài 2 tiếp nối [[vi/Library/data-structures-and-algorithms/table-adt-and-hashing|ADT Bảng và Băm]], đồng thời bắc cầu kiến thức con trỏ và ngăn xếp từ [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Danh sách liên kết và Bất biến cấu trúc]] cùng [[vi/Library/programming-and-algorithms/stacks-and-queues|Ngăn xếp và Hàng đợi]] sang các cấu trúc cây ở Bài 3.
> **Phạm vi** — Bao phủ toàn bộ nội dung `S1–S32` (bản chất đệ quy, khung ngăn xếp lời gọi, giai thừa, Tháp Hà Nội, tìm kiếm nhị phân đệ quy, sinh hoán vị, các phép toán đệ quy trên danh sách liên kết đơn và bài toán chọn tập con mua sắm tiệc sinh nhật). Các phần suy dẫn độ phức tạp thời gian/không gian, tối ưu đệ quy đuôi và phân tích sửa lỗi nối lại con trỏ ở `S30` được đánh dấu rõ là phần bổ sung. Đang chờ tác giả rà soát.

## Vì sao bài học này quan trọng

Giả sử chương trình cần đọc một dãy số nguyên khác `0` với độ dài chưa biết trước từ bàn phím cho đến khi người dùng nhập `0`, sau đó in các số đó theo **thứ tự ngược lại** mà không biết trước người dùng sẽ nhập 3 số hay 3.000 số (`S7–S9`). Nếu chỉ dùng vòng lặp cơ bản và mảng kích thước cố định, bạn phải đoán trước sức chứa tối đa hoặc tự cài đặt danh sách động hay ngăn xếp tường minh. Thế nhưng một hàm đệ quy vỏn vẹn sáu dòng lại giải quyết gọn bài toán mà không cần khai báo bất kỳ mảng hay nút danh sách nào.

Làm sao một hàm có thể ghi nhớ hàng nghìn con số mà không có cấu trúc chứa nào lộ ra? Mỗi lời gọi hàm đang hoạt động đều để lại một **khung ngăn xếp (stack frame)** trên **ngăn xếp lời gọi (call stack)** của chương trình. Hiểu rõ những gì được đẩy lên ngăn xếp đó — và khi nào việc tận dụng ngăn xếp là tinh tế hay lãng phí — là bước chuẩn bị bắt buộc trước khi bạn thiết kế thuật toán trên cây và đồ thị.

**Lộ trình**

1. Hiểu tự tham chiếu, điều kiện dừng, khung ngăn xếp và lần vết hàm đảo ngược đầu vào `strange()` (`S3–S16`).
2. Phân tích các mẫu đệ quy kinh điển: giai thừa, Tháp Hà Nội ($2^n - 1$ bước chuyển), tìm kiếm nhị phân đệ quy ($O(\log_2 N)$) và sinh hoán vị (`S15–S18`).
3. Theo dõi các phép toán đệ quy trên danh sách liên kết đơn — hiển thị xuôi/ngược, chèn cuối bằng tham chiếu so với giá trị trả về, xóa nút (kèm lỗi mất liên kết ở `S30`), đếm và giải phóng toàn bộ nút — cùng bài toán chọn tập con tiệc sinh nhật (`S19–S32`).
4. Chạy và kiểm chứng chương trình C++17 hoàn chỉnh không rò rỉ bộ nhớ cho đảo ngược qua ngăn xếp, Tháp Hà Nội và danh sách liên kết đệ quy.

**Trước khi bắt đầu** — [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Danh sách liên kết và Bất biến cấu trúc]] · [[vi/Library/programming-and-algorithms/stacks-and-queues|Ngăn xếp và Hàng đợi]] · [[vi/Library/data-structures-and-algorithms/table-adt-and-hashing|ADT Bảng và Băm]] (nắm cách con trỏ nối các nút trên heap và cơ chế đẩy/lấy khung LIFO trên ngăn xếp).

## 1. Bản chất của đệ quy và ngăn xếp lời gọi (Call Stack)

*Lý thuyết — bài giảng cục bộ, S3–S16*

### 1.1 Tự tham chiếu, điều kiện dừng và tràn ngăn xếp (Stack Overflow)

**Đệ quy (recursion)** là sự lặp lại thông qua tự tham chiếu: một hàm tự gọi lại chính nó một cách trực tiếp hoặc gián tiếp (`S3–S4`). Cũng giống vòng lặp, lời gọi tự thân sẽ lặp vô hạn nếu không có cấu trúc điều khiển làm nó dừng lại.

Vì sao không thay mọi vòng lặp `while` hay `for` bằng đệ quy? Bài giảng nhấn mạnh hai lý do là hiệu năng và độ rõ ràng (`S5–S6`):

- **Lặp (iteration)** chỉ kiểm tra điều kiện lặp và nhảy quay lại ngay trong cùng một khung hàm.
- **Đệ quy (recursion)** vừa phải kiểm tra điều kiện dừng *vừa* đẩy thêm một **stack frame** mới lên ngăn xếp chương trình ở mỗi lần gọi, nhảy tới thân hàm rồi thu hồi khung đó khi trả về.

Do đó, nếu cách lặp giải quyết bài toán gọn gàng và dễ bảo trì thì hãy ưu tiên vòng lặp (`S5–S6`). Đệ quy phát huy sức mạnh khi bài toán tự nhiên tách thành các bài toán con nhỏ hơn cùng dạng — đặc biệt khi trạng thái bị treo lơ lửng (như kết quả in bị trì hoãn hoặc nhiều nhánh lựa chọn) nếu viết bằng vòng lặp sẽ buộc bạn phải tự duy trì một ngăn xếp tường minh.

Mọi hàm đệ quy hợp lệ đều phải thỏa mãn **ba yêu cầu** (`S12–S14`):

1. **Có cấu trúc điều khiển dừng** — thường là câu lệnh `if` kiểm tra xem có cần gọi đệ quy tiếp hay không.
2. **Trạng thái cơ sở phải đạt tới được** — mọi đường thực thi trên dữ liệu đầu vào hợp lệ đều phải tiến dần về điểm dừng.
3. **Hoàn tất tính toán và xử lý giá trị trả về đúng cách** — khi chạm điều kiện dừng, hàm hoàn thành phần việc cơ sở và trả về kết quả đúng; với hàm khác `void`, lời gọi ở tầng ngoài phải thực sự *sử dụng* giá trị trả về đó (`S14`).

Nếu thiếu điều kiện dừng, điều kiện dừng không thể đạt tới, hoặc độ sâu lồng gọi vượt quá bộ nhớ hệ thống cho phép, ngăn xếp lời gọi sẽ cạn không gian và gây ra lỗi **tràn ngăn xếp (stack overflow)** (`S16`).

> [!question]- Tự kiểm tra — vì sao một hàm đệ quy vẫn có thể gây tràn ngăn xếp dù mỗi khung gọi chỉ chứa đúng một biến `int`?
> Mỗi lời gọi tiêu tốn bộ nhớ ngăn xếp không chỉ cho biến cục bộ và tham số, mà còn cho địa chỉ trả về (return address) và thông tin quản lý khung hàm. Nếu trường hợp cơ sở không bao giờ đạt tới (đệ quy vô hạn) hoặc độ sâu đầu vào vượt giới hạn ngăn xếp của luồng hệ điều hành, việc đẩy khung liên tục sẽ làm cạn vùng nhớ ngăn xếp bất kể biến `int` nhỏ đến đâu (`S11`, `S16`).

### 1.2 Khung ngăn xếp (Stack Frame) và lần vết hàm `strange()`

Khi gặp một lời gọi đệ quy, lần thực thi hiện tại của hàm tạm dừng lại (`S11`). Hệ thống lưu **bản ghi kích hoạt (activation record / stack frame)** của nó — gồm giá trị hiện thời của toàn bộ biến cục bộ và vị trí lệnh mà hàm vừa dừng lại (địa chỉ trả về) — trước khi bắt đầu lời gọi bên trong. Khi lời gọi bên trong kết thúc, máy tính quay lại đúng vị trí đã lưu và chạy nốt các câu lệnh còn lại.

Slide 8 minh họa cơ chế này bằng chương trình sau (chép từ ảnh trong slide, `S8`):

```cpp
void strange() {
    int t;
    cin >> t;
    if (t != 0) {
        strange();
        cout << t << " ";
    }
}
int main() {
    cout << "Pls input numbers(0-stop)" << endl;
    strange();
    cout << endl;
    return 0;
}
```

Vì câu lệnh `cout << t << " ";` nằm *sau* lời gọi đệ quy `strange();`, mọi giá trị `t` khác `0` đều bị giữ lại bên trong khung ngăn xếp tạm dừng của riêng nó cho đến khi gặp dấu hiệu dừng `0` (`S9`). Giả sử người dùng nhập `4 7 2 0`.

```mermaid
flowchart TD
    M["main() calls strange()"] --> F1["Frame 1: t = 4, waits after strange()"]
    F1 -->|"reads 7 != 0"| F2["Frame 2: t = 7, waits after strange()"]
    F2 -->|"reads 2 != 0"| F3["Frame 3: t = 2, waits after strange()"]
    F3 -->|"reads 0 == 0 (base case)"| F4["Frame 4: t = 0, returns immediately"]
    F4 -->|"unwind to Frame 3"| P3["Frame 3 prints 2, returns"]
    P3 -->|"unwind to Frame 2"| P2["Frame 2 prints 7, returns"]
    P2 -->|"unwind to Frame 1"| P1["Frame 1 prints 4, returns to main()"]
```

Để đọc sơ đồ lần vết này, hãy đi theo bốn khung phía trên từ trên xuống trong pha **cuộn xuống (winding)** (mỗi số khác `0` cấp phát một khung mới với biến `t` riêng biệt). Khi `Frame 4` đọc `0`, điều kiện `t != 0` sai nên hàm trả về ngay mà không gọi tiếp. Ba khung phía dưới biểu diễn pha **mở ngược (unwinding)**: các khung được lấy ra theo thứ tự LIFO (vào sau ra trước), in ra `2 7 4`.

Điều gì xảy ra nếu ta tráo hai dòng trong khối `if` để `cout << t << " ";` chạy *trước* `strange();` (`S10`)? Khi đó `4` được in ngay trước khi đọc `7`, tạo ra kết quả `4 7 2` — hàm chỉ đơn thuần đọc và in lại đúng thứ tự người dùng gõ. Vì không còn việc gì cần làm sau khi lời gọi đệ quy trở về, đệ quy chỉ thêm chi phí ngăn xếp vô ích và nên thay bằng một vòng lặp `while` bình thường (`S10`).

| Câu hỏi hoặc trạng thái | Giá trị / hành vi với `4 7 2 0` | Giải thích |
| --- | --- | --- |
| Số khung `strange()` hoạt động lúc đỉnh | 4 khung (`t=4, 7, 2, 0`) | Frame 4 chạm trường hợp cơ sở trước khi mở ngược |
| Kết xuất của `strange()` nguyên bản | `2 7 4 ` | Lệnh in chạy trong pha mở ngược LIFO |
| Kết xuất nếu đặt `cout` trước `strange()` | `4 7 2 ` | Lệnh in chạy ngay khi cuộn xuống (echo) |
| Đầu vào bắt đầu ngay bằng `0` | Không in gì | Khung đầu tiên gặp `t != 0` sai và trả về |

> [!question]- Tự kiểm tra — điều gì xảy ra nếu luồng nhập kết thúc (EOF) mà không bao giờ có số `0`?
> Trong đoạn mã slide gốc, `cin >> t;` không kiểm tra đọc thành công (`if (!(cin >> t)) return;`). Khi chạm EOF mà không có `0`, việc đọc thất bại (từ C++11 trở đi sẽ gán `t = 0` nên vô tình dừng lại, nhưng ở chuẩn cũ hơn giá trị cũ không đổi có thể gây lặp vô hạn). Trong mã thực tế, luôn kiểm tra luồng đọc (`if (in >> t && t != 0)`) để EOF đóng vai trò điều kiện dừng an toàn song song với `0`.

## 2. Các mẫu đệ quy kinh điển

*Lý thuyết — bài giảng cục bộ, S15, S17–S18*

### 2.1 Giai thừa và đệ quy tuyến tính

Slide 15 đưa ra ví dụ đệ quy tuyến tính kinh điển:

```cpp
int factorial(int n) {
    if (n < 2)
        return 1;
    else
        return (n * factorial(n - 1));
}
```

Lần vết `factorial(4)`:
1. `factorial(4)` tạm dừng để chờ `factorial(3)`.
2. `factorial(3)` tạm dừng để chờ `factorial(2)`.
3. `factorial(2)` tạm dừng để chờ `factorial(1)`.
4. `factorial(1)` thỏa `n < 2` và trả về `1`.
5. Pha mở ngược thực hiện các phép nhân trên đường trở về: $2 \times 1 = 2$, rồi $3 \times 2 = 6$, rồi $4 \times 6 = 24$.

So sánh với phiên bản lặp (`S15`): cả hai đều tính $n!$ trong $\Theta(n)$ phép nhân, nên **vòng lặp tốt hơn hẳn ở đây**. Một vòng `for` chỉ tốn $O(1)$ bộ nhớ phụ và tránh $n$ lần đẩy khung hàm, trong khi `factorial(n)` chiếm $O(n)$ khung ngăn xếp vì phép nhân `n * ...` vẫn phải chờ kết quả lời gọi đệ quy trả về.

> [!note] Supplementary — miền giá trị đầu vào của `if (n < 2)`
> Theo định nghĩa toán học, $0! = 1$ và $1! = 1$, còn số nguyên âm không có giai thừa thông thường. Viết `if (n < 2) return 1;` giúp gộp gọn hai trường hợp `0` và `1` đồng thời tránh đệ quy vô hạn nếu vô tình truyền vào số âm — tuy nhiên hợp đồng hàm chặt chẽ hơn có thể dùng `assert(n >= 0)` hoặc ném ngoại lệ.

### 2.2 Tháp Hà Nội: chi phí hàm mũ trên ngăn xếp tuyến tính

Bài toán **Tháp Hà Nội (Towers of Hanoi)** (`S17`) bắt đầu với $n$ đĩa có kích thước giảm dần chồng trên cọc nguồn `A`, yêu cầu chuyển toàn bộ tháp sang cọc đích `C` thông qua cọc trung gian `B`. Mỗi bước chỉ được chuyển một đĩa và tuyệt đối không đặt đĩa lớn lên trên đĩa nhỏ.

Nếu cố kiểm soát thứ tự chuyển đĩa bằng các vòng lặp lồng nhau, mã nguồn sẽ nhanh chóng rối rắm. Ngược lại, bằng đệ quy, chiến lược cho $n \ge 1$ chỉ gồm ba bước:
1. Chuyển $n - 1$ đĩa phía trên từ `src` sang `spare` (dùng `dst` làm cọc phụ).
2. Chuyển đĩa lớn nhất $n$ trực tiếp từ `src` sang `dst`.
3. Chuyển $n - 1$ đĩa từ `spare` sang `dst` (dùng `src` làm cọc phụ).

Khi $n = 0$, không còn đĩa nào để chuyển — đó là trường hợp cơ sở. Với $n = 3$, cây lời gọi mở rộng như sau:

```mermaid
flowchart TD
    H3["hanoi(3, A->C, spare B)"] --> L2["hanoi(2, A->B, spare C)"]
    H3 --> M4["Move 4: disk 3 A->C"]
    H3 --> R2["hanoi(2, B->C, spare A)"]
    L2 --> L1["hanoi(1, A->C, spare B): Move 1 disk 1 A->C"]
    L2 --> M2["Move 2: disk 2 A->B"]
    L2 --> L1b["hanoi(1, C->B, spare A): Move 3 disk 1 C->B"]
    R2 --> R1["hanoi(1, B->A, spare C): Move 5 disk 1 B->A"]
    R2 --> M6["Move 6: disk 2 B->C"]
    R2 --> R1b["hanoi(1, A->C, spare B): Move 7 disk 1 A->C"]
```

Đọc cây này từ trái sang phải theo thứ tự **duyệt giữa (in-order)**: nhánh trái, bước chuyển ở giữa, rồi nhánh phải — ta thu được đúng 7 bước di chuyển hợp lệ.

Gọi $M(n)$ là số lần chuyển đĩa cho $n$ đĩa. Vì chuyển $n$ đĩa cần hai lời gọi đệ quy kích thước $n-1$ cộng thêm một lần chuyển đĩa thứ $n$ ở giữa:

$$M(0) = 0, \qquad M(n) = 2M(n - 1) + 1 = 2^n - 1$$

Hãy chú ý sự khác biệt then chốt giữa **thời gian** và **không gian**:
- **Độ phức tạp thời gian** là $\Theta(2^n)$ vì mỗi tầng tăng thêm 1 đĩa lại nhân đôi tổng số bước chuyển. Với $n=3$ cần $2^3 - 1 = 7$ bước; với $n=64$ cần $2^{64} - 1 \approx 1{,}84 \times 10^{19}$ bước.
- **Độ phức tạp không gian** (độ sâu ngăn xếp lời gọi) chỉ là $\Theta(n)$. Vì sao ngăn xếp không tăng theo hàm mũ? Bởi lời gọi thứ nhất `hanoi(n - 1, ...)` chạy xong hoàn toàn và thu hồi hết khung của nó *trước khi* lời gọi thứ hai `hanoi(n - 1, ...)` bắt đầu. Tại mọi thời điểm, chỉ có duy nhất một đường đi từ gốc đến lá dài tối đa $n + 1$ khung tồn tại trên ngăn xếp.

> [!question]- Tự kiểm tra — `hanoi(4, 'A', 'C', 'B')` cần bao nhiêu bước chuyển và tối đa bao nhiêu khung ngăn xếp hoạt động cùng lúc?
> **Số bước:** $2^4 - 1 = 15$ bước. **Độ sâu ngăn xếp cực đại:** tối đa $4$ khung đĩa (`n = 4, 3, 2, 1`, cộng thêm `1` khung cơ sở `n = 0` rồi trả về ngay), tức là chỉ tốn $O(n)$ không gian ngăn xếp dù có tới $15$ bước chuyển.

### 2.3 Tìm kiếm nhị phân đệ quy và sinh hoán vị

**Tìm kiếm nhị phân (binary search)** (`S17`) tìm giá trị `target` trong một mảng **đã sắp xếp** có truy cập ngẫu nhiên `arr[low..high]` bằng cách kiểm tra phần tử giữa `mid` và loại bỏ một nửa khoảng tìm kiếm sau mỗi phép so sánh.

Hai điều kiện tiên quyết bắt buộc phải có:
1. **Thứ tự đã sắp xếp** — nếu không, phép so sánh `target < arr[mid]` không đảm bảo nửa bị bỏ đi không chứa `target`.
2. **Truy cập ngẫu nhiên $O(1)$** — phép đọc `arr[mid]` phải mất hằng số thời gian; nếu áp dụng lên danh sách liên kết đơn, mỗi lần tìm điểm giữa mất $O(N)$ bước dò con trỏ và phá hỏng lợi thế tốc độ.

```cpp
int binary_search_rec(const std::vector<int>& arr, int low, int high, int target) {
    if (low > high) {
        return -1;
    }
    int mid = low + (high - low) / 2;
    if (arr[mid] == target) {
        return mid;
    }
    if (target < arr[mid]) {
        return binary_search_rec(arr, low, mid - 1, target);
    }
    return binary_search_rec(arr, mid + 1, high, target);
}
```

Lần vết trên `arr = {3, 8, 12, 19, 25, 31, 44}` ($N = 7$, chỉ số `0..6`):
- **Tìm `19`**: gọi `(0, 6)` tính `mid = 3`, thấy `arr[3] == 19`, trả về `3` chỉ sau 1 bước.
- **Tìm `20`**:
  1. `(0, 6)` $\to$ `mid = 3` (`19 < 20`), đệ quy nửa phải `(4, 6)`.
  2. `(4, 6)` $\to$ `mid = 5` (`31 > 20`), đệ quy nửa trái `(4, 4)`.
  3. `(4, 4)` $\to$ `mid = 4` (`25 > 20`), đệ quy nửa trái `(4, 3)`.
  4. `(4, 3)` $\to$ `low > high` (`4 > 3`), chạm trường hợp cơ sở và trả về `-1`.

Mỗi tầng chỉ thực hiện tối đa một lời gọi đệ quy và khoảng tìm kiếm giảm một nửa, dẫn tới hệ thức truy hồi $T(N) = T(N/2) + O(1)$ và độ phức tạp thời gian $O(\log_2 N)$ (`S17`).

Về bộ nhớ, bản đệ quy thông thường dùng $O(\log_2 N)$ khung ngăn xếp, trong khi vòng lặp `while (low <= high)` chỉ dùng $O(1)$ bộ nhớ phụ. Hãy để ý rằng `binary_search_rec` có dạng **đệ quy đuôi (tail-recursive)**: lời gọi đệ quy là hành động cuối cùng của hàm và giá trị trả về được chuyển thẳng ra ngoài mà không tính toán thêm gì. Nhờ tính chất đó, việc chuyển tìm kiếm nhị phân đệ quy thành vòng lặp (`low = mid + 1` hoặc `high = mid - 1`) rất dễ dàng, giải thích vì sao phiên bản lặp được ưu tiên trong thực tế (`S17`).

Slide 18 còn nêu bài tập **sinh hoán vị**: cho $N$, in ra mọi hoán vị của $1 \dots N$ (với $N = 3$: `1 2 3`, `1 3 2`, `2 1 3`, `2 3 1`, `3 1 2`, `3 2 1`). Ở đây đệ quy tỏa sáng vì mỗi vị trí phải phân nhánh qua mọi số chưa dùng ($N$ lựa chọn cho vị trí 0, $N-1$ cho vị trí 1, tạo thành $N!$ lá ở đáy) rồi **quay lui (backtrack)** khi lời gọi đệ quy trở về. Nếu viết thuật toán quay lui cho $N$ tùy ý bằng vòng lặp, bạn sẽ phải tự cài một ngăn xếp để lưu trạng thái từng bước chọn.

## 3. Các phép toán đệ quy trên danh sách liên kết đơn

*Lý thuyết — bài giảng cục bộ, S18–S32*

Slide 19–20 nhấn mạnh một nguyên tắc học tập quan trọng: trong mã C++ thực tế, việc duyệt, chèn cuối hay xóa phần tử trên danh sách liên kết đơn (LLL) nên làm bằng **vòng lặp** để chỉ tốn $O(1)$ không gian ngăn xếp (`S21`, `S24`, `S29`). Luyện viết chúng bằng đệ quy có giá trị ở chỗ danh sách liên kết đơn là cấu trúc con trỏ đệ quy đơn giản nhất — một nút nối tới một danh sách liên kết nhỏ hơn — giúp bạn chuẩn bị trực tiếp cho cây nhị phân và các cây tìm kiếm đệ quy sau này.

### 3.1 Duyệt hiển thị xuôi và ngược

Con trỏ rỗng `pHead == nullptr` biểu diễn danh sách rỗng (điều kiện dừng: trả về ngay, `S21`). Hãy đối chiếu hàm hiển thị lặp (`S22`) và đệ quy (`S23`):

```cpp
// Iterative (S22): mutating the local copy pHead does not alter caller's head
void display_iter(Node* pHead) {
    while (pHead) {
        cout << pHead->data->title << endl;
        pHead = pHead->pNext;
    }
}

// Recursive forward (S23): replaces while with if, advancement with call
void display_rec(Node* pHead) {
    if (pHead) {
        cout << pHead->data->title << endl;
        display_rec(pHead->pNext);
    }
}
```

Vì sao gán `pHead = pHead->pNext;` trong `display_iter` lại an toàn (`S22`)? Vì `pHead` được truyền **theo giá trị (pass-by-value)** (`Node* pHead`), nên nó chỉ là bản sao cục bộ bên trong hàm; dịch chuyển bản sao đó không làm thay đổi con trỏ `head` của bên gọi.

Bây giờ hãy trả lời thử thách ở Slide 18 và Slide 23: làm sao in danh sách **theo chiều ngược lại** bằng đệ quy? Giống hệt hàm `strange()` ở Mục 1.2, ta chỉ việc chuyển lệnh in xuống **sau** lời gọi đệ quy:

```cpp
void display_backward(Node* pHead) {
    if (pHead) {
        display_backward(pHead->pNext);
        cout << pHead->data->title << endl;
    }
}
```

- Trong `display_rec`, việc in diễn ra *trước* lời gọi đệ quy (dạng **đệ quy đuôi**), cho thứ tự xuôi.
- Trong `display_backward`, lệnh in chờ trên ngăn xếp cho tới khi `pHead->pNext` chạm `nullptr`, rồi mở ngược từ nút cuối về nút đầu — in ngược danh sách mà không cần đảo liên kết `pNext` hay cấp phát mảng phụ, đánh đổi bằng $O(N)$ khung ngăn xếp. (Nếu viết bằng vòng lặp mà không sửa liên kết của danh sách, ta buộc phải dùng một ngăn xếp tường minh hoặc duyệt hai lượt.)

### 3.2 Chèn vào cuối danh sách: truyền tham chiếu hay trả về con trỏ

Để chèn một nút mới vào cuối LLL bằng đệ quy, điều kiện dừng là `!pHead` (`S24`): khi đi hết chuỗi liên kết (hoặc bắt đầu từ danh sách rỗng), ta cấp phát nút mới với `next = nullptr`. Slide 26 và Slide 28 trình bày hai cách nối nút mới đó vào danh sách:

```cpp
// Version A (S26): implicit reconnection via pass-by-reference (Node*&)
void append_ref(Node*& pHead, const std::string& title) {
    if (!pHead) {
        pHead = new Node{title, nullptr};
    } else {
        append_ref(pHead->pNext, title);
    }
}

// Version B (S28): explicit reconnection via return value
Node* append_ret(Node* pHead, const std::string& title) {
    if (!pHead) {
        return new Node{title, nullptr};
    }
    pHead->pNext = append_ret(pHead->pNext, title);
    return pHead;
}
```

**Phiên bản A** (`Node*& pHead`, `S26–S27`) tự động nối lại `pNext` của nút đứng trước bằng cách nào?
- Ở lời gọi ngoài cùng `append_ref(head, "C")`, `pHead` là **bí danh (alias)** cho chính biến `head` của bên gọi.
- Ở mỗi bước đệ quy `append_ref(pHead->pNext, "C")`, tham số `pHead` của khung kế tiếp là **bí danh** cho trường con trỏ `pNext` của nút liền trước!
- Khi trường hợp cơ sở `!pHead` thực thi `pHead = new Node{...};`, nó ghi đè trực tiếp lên đúng con trỏ đang mang giá trị `nullptr` — hoặc `head` của bên gọi (nếu danh sách rỗng), hoặc trường `pNext` của nút cuối cũ.

Ở **Phiên bản B** (`S28`), `pHead` được truyền theo giá trị nên trường hợp cơ sở không thể sửa trực tiếp con trỏ bên ngoài. Thay vào đó, nó trả về địa chỉ nút mới, và từng khung khi mở ngược phải gán tường minh `pHead->pNext = ...` rồi trả về `pHead`. Bên gọi **bắt buộc** phải viết `head = append_ret(head, title);` — nếu quên nhận giá trị trả về, nút mới tạo trên danh sách rỗng sẽ bị rò rỉ (`S14`, `S28`).

### 3.3 Xóa nút, đếm phần tử, giải phóng toàn bộ danh sách và lỗi ở Slide 30

Slide 30 đưa ra một hàm xóa nút bằng đệ quy cùng hai câu hỏi chẩn đoán lỗi:

```cpp
// Slide 30 code as shown in lecture (contains a deliberate bug!)
int remove(Node* &pHead, const Video& d) {
    if (!pHead) return 0; //match not found!
    if (strcmp(pHead->data->title, d->title)==0) {
        delete [] pHead->data->title;
        delete pHead->data;
        delete pHead;
        pHead = nullptr;
        return 1;
    }
    return remove(pHead->pNext,d);
}
```

> [!note] Supplementary — phân tích lỗi mất liên kết ở Slide 30 và các trường hợp xóa (`S30`)
> Slide 30 đặt câu hỏi: *"Hàm này có nối lại các nút không? Nó xử lý ra sao với các trường hợp đặc biệt: a) danh sách rỗng, b) xóa phần tử đầu tiên, c) xóa ở vị trí khác?"*
>
> **Hàm có nối lại các nút không?** **Không.** Lệnh `pHead = nullptr;` làm đứt gãy danh sách! Vì `pHead` là tham chiếu (`Node*&`) tới biến `head` của bên gọi (ở độ sâu 0) hoặc tới `pNext` của nút đứng trước (ở độ sâu $\ge 1$), gán `nullptr` sẽ chặt đứt toàn bộ phần đuôi phía sau nút bị xóa và gây **rò rỉ bộ nhớ cho mọi nút còn lại**. Mã này chỉ vô tình đúng khi nút bị xóa tình cờ là nút cuối cùng (nơi `pNext` vốn đã bằng `nullptr`).
>
> **Các trường hợp đặc biệt ở mã bị lỗi:**
> - **(a) Danh sách rỗng:** `!pHead` đúng ngay lập tức và trả về `0` an toàn.
> - **(b) Xóa phần tử đầu tiên** trong `[A, B, C]`: giải phóng `A` rồi gán `head = nullptr`, làm mất cả `B` lẫn `C`!
> - **(c) Xóa phần tử ở giữa** (`B` trong `[A, B, C]`): giải phóng `B` rồi gán `A->pNext = nullptr`, làm mất `C`!
>
> *(Lưu ý thêm một lỗi cú pháp nhỏ trên `S30`: tham số `d` có kiểu `const Video& d`, nên truy cập trường phải viết `d.title`, hoặc kiểu tham số phải là `const Video*`.)*
>
> **Cách sửa chính xác:** lưu lại `pHead->pNext` *trước khi* gọi `delete pHead`, rồi cập nhật tham chiếu `pHead` sang nút kế tiếp đã lưu:
> ```cpp
> Node* next = pHead->pNext;
> delete [] pHead->data->title;
> delete pHead->data;
> delete pHead;
> pHead = next;
> return 1;
> ```
> Với `pHead = next;`, trường hợp (b) chuyển `head` của bên gọi sang `B`, trường hợp (c) nối `A->pNext` tới `C`, và xóa nút cuối đặt `pHead` về `nullptr`. Mọi trường hợp đều bảo toàn bất biến cấu trúc của danh sách liên kết!

Slide 31 khép lại phần danh sách liên kết đệ quy bằng ba bài tập thiết kế:

1. **Đếm số nút bằng đệ quy:**
   - Trường hợp cơ sở: `!head` $\to$ `0`.
   - Bước đệ quy: `1 + count_nodes(head->next)`.
2. **Giải phóng toàn bộ các nút bằng đệ quy (`remove_all`):**
   - Gọi đệ quy trước (`remove_all(head->next);`), sau đó `delete head; head = nullptr;`.
   - Vì sao phải `delete` *sau* lời gọi đệ quy (duyệt hậu thứ tự — post-order)? Nếu bạn viết `delete head; remove_all(head->next);`, việc đọc `head->next` ngay sau khi `delete head` là lỗi **truy cập vùng nhớ đã giải phóng (use-after-free — hành vi không xác định)**! (Nếu muốn xóa theo thứ tự tiền thứ tự, bắt buộc phải lưu `Node* next = head->next; delete head; head = nullptr; remove_all(next);`, nhưng duyệt hậu thứ tự hoặc vòng lặp rõ ràng hơn.)
3. **Vì sao đệ quy KHÔNG phù hợp cho `push`, `pop`, `enqueue`, `dequeue` (`S31`)?**
   - Các thao tác của ngăn xếp và hàng đợi được thiết kế để chạy trong $O(1)$ tại các đầu đã biết (`top` của stack; `front` và `rear` của queue). Dùng đệ quy hoặc bọc một phép đổi con trỏ $O(1)$ vào chi phí khung hàm vô ích, hoặc tệ hơn là xúi giục duyệt $O(N)$ tới cuối danh sách thay vì giữ con trỏ đuôi `tail`.

> [!question]- Tự kiểm tra — trong `remove_all`, điều gì xảy ra nếu bạn quên dòng `head = nullptr;` sau `delete head;`?
> Bộ nhớ trên heap vẫn được thu hồi nên AddressSanitizer sẽ không báo rò rỉ bộ nhớ, **nhưng** con trỏ `head` của bên gọi (và các con trỏ `next` trung gian khi mở ngược) sẽ trở thành **con trỏ treo (dangling pointer)** trỏ vào vùng heap đã giải phóng. Gán `head = nullptr;` thông qua `Node*&` đảm bảo bên gọi nhận lại một danh sách rỗng hợp lệ.

### 3.4 Phân nhánh quyết định: bài toán mua sắm tiệc sinh nhật

Slide 32 giao một bài tập về nhà rèn tư duy đệ quy: bạn đang tổ chức tiệc sinh nhật với $X$ đô-la trong túi. Siêu thị bán $N$ món hàng khác nhau với giá lần lượt là $p_1, p_2, \dots, p_N$ đô-la (không mua trùng món nào). Bạn muốn **tiêu nhiều tiền nhất có thể** sao cho tổng tiền không vượt quá $X$, rồi in ra danh sách các món đã chọn cùng tổng số tiền phải trả.

Vì sao đệ quy phù hợp tự nhiên ở đây dù cách chọn tham lam theo giá giảm dần có thể sai (ví dụ với ngân sách $X = 10$ và các mức giá $\{6, 5, 5\}$, chọn `6` trước chỉ để lại 4 đô-la không mua thêm được món nào cho tổng `6`, trong khi bỏ qua `6` để chọn `5 + 5` đạt đúng `10`)?

Tại mỗi chỉ số món hàng $i \in \{1, \dots, N\}$ với số tiền còn lại $r \ge 0$, quyết định tách thành **hai bài toán con đệ quy**:
- **Không chọn món $i$:** chuyển sang món $i + 1$ với cùng số tiền còn lại $r$.
- **Chọn món $i$** (chỉ xét khi $p_i \le r$): trả $p_i$, ghi món $i$ vào danh sách ứng viên hiện tại, rồi giải tiếp từ món $i + 1$ với số tiền còn lại $r - p_i$.

Trường hợp cơ sở: khi $i > N$ (đã xét hết các món) hoặc $r == 0$, so sánh tổng tiền tích lũy được với phương án tốt nhất đã biết; nếu lớn hơn hẳn thì lưu lại danh sách món hiện tại. Vì mỗi món tạo ra tối đa hai nhánh lựa chọn, phép tìm kiếm duyệt tối đa $2^N$ tập con trong khi giữ độ sâu ngăn xếp chỉ ở mức $O(N)$ — đúng mẫu **cây quyết định nhị phân** đứng sau bài toán tổng tập con (subset-sum) và ba lô 0–1 (0–1 knapsack), đồng thời mở đường cho kỹ thuật ghi nhớ / quy hoạch động ở các môn giải thuật sau này.

## 4. Thực hành — Chương trình C++17 kiểm chứng các cơ chế đệ quy

*Nguồn thực hành — chuyển thể từ các bài tập trong bài giảng (`S8`, `S17`, `S23`, `S26`, `S30–S31`)*

Để kiểm chứng mọi cơ chế con trỏ và lần vết ngăn xếp mà không bị chặn bởi thao tác nhập bàn phím tương tác hay mã xử lý chuỗi C thô rườm rà, ta chuyển thể ba nhiệm vụ trong bài giảng thành một chương trình C++17 độc lập:
- **(a) Đảo ngược luồng nhập (`S8`)**: `reverse_until_zero` thay `std::cin` bằng `std::istringstream("4 7 2 0")` tất định và kiểm tra đọc hợp lệ (`if (!(in >> t)) return;`).
- **(b) Tháp Hà Nội (`S17`)**: `hanoi(3, 'A', 'C', 'B', moves)` in từng bước chuyển đĩa đánh số thứ tự và kiểm tra tổng số bước $= 2^3 - 1 = 7$.
- **(c) Danh sách liên kết đệ quy (`S23`, `S26`, `S30–S31`)**: dùng `struct Node { std::string title; Node* next; };` để minh họa `append_recursive` (`Node*&`), `display_forward`, `display_backward`, hàm `remove_first` đã sửa lỗi (thử xóa nút giữa `"Stack"`, xóa nút đầu `"Intro"`, và khóa không tồn tại `"Missing"`), `count_nodes`, cùng `remove_all` theo thứ tự hậu thứ tự.

Trước khi chạy, hãy tự dự đoán: sau khi chèn `Intro`, `Stack`, `Tree`, `Graph`, xóa `"Stack"` rồi `"Intro"`, và gọi `remove_all`, kết quả hiển thị xuôi, hiển thị ngược, danh sách sau xóa và số nút cuối cùng sẽ là gì?

```cpp
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

// (a) Non-interactive equivalent of slide 8's strange():
// Reads non-zero integers until 0 and prints them in reverse order via call stack frames.
void reverse_until_zero(std::istream& in, std::ostream& out) {
    int t = 0;
    if (!(in >> t)) {
        return;
    }
    if (t != 0) {
        reverse_until_zero(in, out);
        out << t << ' ';
    }
}

// (b) Towers of Hanoi: move n disks from src to dst using spare.
void hanoi(int n, char src, char dst, char spare, int& move_count) {
    if (n <= 0) {
        return;
    }
    hanoi(n - 1, src, spare, dst, move_count);
    ++move_count;
    std::cout << "Move " << move_count << ": disk " << n << " from " << src << " to " << dst << '\n';
    hanoi(n - 1, spare, dst, src, move_count);
}

// (c) Recursive singly linked list (LLL) operations
struct Node {
    std::string title;
    Node* next;
};

void display_forward(const Node* head) {
    if (!head) {
        return;
    }
    std::cout << head->title << (head->next ? " -> " : "");
    display_forward(head->next);
}

void display_backward(const Node* head) {
    if (!head) {
        return;
    }
    display_backward(head->next);
    std::cout << head->title << ' ';
}

void append_recursive(Node*& head, const std::string& title) {
    if (!head) {
        head = new Node{title, nullptr};
        return;
    }
    append_recursive(head->next, title);
}

// Corrected slide 30 removal: save successor before deleting head, then reconnect via Node*&.
bool remove_first(Node*& head, const std::string& target) {
    if (!head) {
        return false;
    }
    if (head->title == target) {
        Node* victim = head;
        head = head->next;
        delete victim;
        return true;
    }
    return remove_first(head->next, target);
}

int count_nodes(const Node* head) {
    if (!head) {
        return 0;
    }
    return 1 + count_nodes(head->next);
}

void remove_all(Node*& head) {
    if (!head) {
        return;
    }
    remove_all(head->next);
    delete head;
    head = nullptr;
}

int main() {
    std::cout << "=== (a) Call-stack reversal (input: 4 7 2 0) ===\n";
    std::istringstream input("4 7 2 0");
    reverse_until_zero(input, std::cout);
    std::cout << '\n';

    std::cout << "\n=== (b) Towers of Hanoi (n = 3) ===\n";
    int moves = 0;
    hanoi(3, 'A', 'C', 'B', moves);
    std::cout << "Total moves: " << moves << '\n';

    std::cout << "\n=== (c) Recursive Linked List ===\n";
    Node* head = nullptr;
    append_recursive(head, "Intro");
    append_recursive(head, "Stack");
    append_recursive(head, "Tree");
    append_recursive(head, "Graph");

    std::cout << "Forward (" << count_nodes(head) << " nodes): ";
    display_forward(head);
    std::cout << '\n';

    std::cout << "Backward: ";
    display_backward(head);
    std::cout << '\n';

    std::cout << "Remove \"Stack\": " << (remove_first(head, "Stack") ? "removed" : "not found") << '\n';
    std::cout << "Remove \"Intro\": " << (remove_first(head, "Intro") ? "removed" : "not found") << '\n';
    std::cout << "Remove \"Missing\": " << (remove_first(head, "Missing") ? "removed" : "not found") << '\n';

    std::cout << "After removals (" << count_nodes(head) << " nodes): ";
    display_forward(head);
    std::cout << '\n';

    remove_all(head);
    std::cout << "After remove_all: count = " << count_nodes(head) << '\n';
    return 0;
}
```

Khi biên dịch bằng `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`, chương trình không có cảnh báo biên dịch nào, không rò rỉ bộ nhớ và cho đúng đầu ra sau:

```text
=== (a) Call-stack reversal (input: 4 7 2 0) ===
2 7 4 

=== (b) Towers of Hanoi (n = 3) ===
Move 1: disk 1 from A to C
Move 2: disk 2 from A to B
Move 3: disk 1 from C to B
Move 4: disk 3 from A to C
Move 5: disk 1 from B to A
Move 6: disk 2 from B to C
Move 7: disk 1 from A to C
Total moves: 7

=== (c) Recursive Linked List ===
Forward (4 nodes): Intro -> Stack -> Tree -> Graph
Backward: Graph Tree Stack Intro 
Remove "Stack": removed
Remove "Intro": removed
Remove "Missing": not found
After removals (2 nodes): Tree -> Graph
After remove_all: count = 0
```

Đầu ra thực tế khớp từng dòng với các phép lần vết bằng tay: `2 7 4` mở ngược từ ngăn xếp, Tháp Hà Nội mất 7 bước, việc xóa `"Stack"` (ở giữa) và `"Intro"` (ở đầu) đều nối lại chuỗi sạch sẽ thành `Tree -> Graph`, còn `remove_all` đưa số nút về `0` mà không rò rỉ bất kỳ byte nào.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **Tổng số bước thực thi so với độ sâu ngăn xếp cực đại** — Tháp Hà Nội thực hiện $2^n - 1$ bước chuyển đĩa (thời gian hàm mũ), nhưng tại cùng một thời điểm chỉ giữ $O(n)$ khung trên ngăn xếp vì nhánh `hanoi(n - 1, ...)` thứ nhất kết thúc hoàn toàn trước khi nhánh thứ hai bắt đầu.
- **Vị trí đuôi so với xử lý sau lời gọi** — Đặt `cout` *trước* lời gọi đệ quy (`display_rec`) xử lý giá trị từ trên xuống; đặt `cout` *sau* lời gọi đệ quy (`strange`, `display_backward`) tận dụng ngăn xếp để đảo ngược thứ tự. Chỉ dạng đệ quy đuôi mới chuyển thẳng thành vòng lặp $O(1)$ không gian mà không cần ngăn xếp phụ.
- **`Node*` so với `Node*&` trong các hàm sửa đổi danh sách** — Truyền `Node* pHead` theo giá trị không thể nối lại biến `head` của bên gọi hay trường `next` của nút đứng trước, trừ phi bên gọi gán lại con trỏ trả về (`pHead->next = append_ret(...)`). Truyền `Node*&` tạo bí danh trực tiếp tới liên kết cần sửa.
- **Đặt `pHead = nullptr` khi xóa nút (`S30`)** — Gán `nullptr` thay cho `pHead = victim->next;` sẽ chặt đứt toàn bộ phần danh sách sau nút bị xóa và làm rò rỉ bộ nhớ tất cả các nút phía sau.
- **Điều kiện tiên quyết của tìm kiếm nhị phân** — Tìm kiếm nhị phân đệ quy $O(\log_2 N)$ đòi hỏi *cả* thứ tự đã sắp xếp lẫn khả năng truy cập ngẫu nhiên $O(1)$. Áp dụng logic chia đôi lên danh sách liên kết đơn làm thời gian tụt xuống $O(N)$.
- **Dùng đệ quy cho các thao tác $O(1)$ của ngăn xếp/hàng đợi (`S31`)** — `push`, `pop`, `enqueue` và `dequeue` tuyệt đối không nên viết bằng cách đệ quy dọc danh sách; giữ con trỏ đầu/đuôi giúp chúng chạy trong $O(1)$ cả về thời gian lẫn không gian.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Điều gì ngăn đệ quy lặp vô hạn? | Điều kiện dừng (`if`) + tiến tới trạng thái cơ sở + trả về/dùng kết quả (`S14`) | Mọi hàm đệ quy |
| Vì sao `strange()` đảo ngược đầu vào không cần mảng? | Lệnh `cout` sau lời gọi chạy trong pha mở ngược LIFO (`S8–S11`) | Mọi xử lý không phải đuôi nằm sau đệ quy |
| Khi nào nên thay đệ quy bằng vòng lặp? | Khi vòng lặp giải quyết gọn mà không cần tự quản lý stack (`S5–S6`, `S15`) | `factorial`, hiển thị xuôi, tìm kiếm nhị phân |
| Vì sao Tháp Hà Nội mất thời gian $O(2^n)$ nhưng chỉ tốn không gian $O(n)$? | Hai nhánh con chạy tuần tự, không giữ khung đồng thời (`S17`) | Đệ quy đa nhánh duyệt theo chiều sâu |
| Xóa nút LLL bằng đệ quy giữ liên kết ra sao? | Lưu `victim = head`, chuyển `head = head->next` qua `Node*&`, rồi `delete victim` (`S30`) | Xóa rỗng, đầu, giữa và cuối danh sách |
| Giải phóng toàn bộ LLL bằng đệ quy thế nào cho an toàn? | Giải phóng `head->next` trước (hậu thứ tự), rồi `delete head; head = nullptr;` (`S31`) | Hàm hủy đệ quy / dọn sạch bộ nhớ |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| **Recursion** | Đệ quy: cơ chế lặp khi hàm tự gọi lại chính nó trên bài toán con nhỏ hơn (`S3`) |
| **Base case (stopping condition)** | Trường hợp cơ sở (điều kiện dừng): nhánh không đệ quy (thường kiểm tra bằng `if`) kết thúc chuỗi lời gọi (`S12–S14`) |
| **Call stack** | Ngăn xếp lời gọi: vùng nhớ LIFO của chương trình lưu các hàm đang thực thi |
| **Stack frame (activation record)** | Khung ngăn xếp (bản ghi kích hoạt): vùng nhớ cho mỗi lần gọi chứa biến cục bộ, tham số và địa chỉ trả về (`S11`) |
| **Stack overflow** | Tràn ngăn xếp: lỗi chạy do độ sâu lời gọi vượt quá dung lượng ngăn xếp (`S16`) |
| **Tail recursion** | Đệ quy đuôi: lời gọi đệ quy là thao tác cuối cùng của hàm, dễ chuyển thành vòng lặp $O(1)$ không gian |
| **Pass-by-reference pointer (`Node*&`)** | Con trỏ truyền tham chiếu: bí danh cho phép bước đệ quy nối lại trực tiếp `head` của bên gọi hoặc `next` của nút trước (`S26`) |
| **Backtracking** | Quay lui: thử các nhánh đệ quy rồi hoàn tác trạng thái khi trở về (sinh hoán vị, chọn tập con, `S18`, `S32`) |

## Câu hỏi ôn tập

1. Nêu ba yêu cầu bắt buộc mà mọi hàm đệ quy hữu ích phải thỏa mãn (`S14`).
2. So sánh vòng lặp và đệ quy về mặt thao tác ngăn xếp khi in dãy số theo đúng thứ tự nhập so với in theo thứ tự ngược lại (`S6`, `S8–S10`).
3. Lần vết hàm `strange()` (`S8`) với đầu vào `9 -3 5 0`. Có tối đa bao nhiêu khung tồn tại trên ngăn xếp cùng lúc, và kết quả in ra là gì?
4. Trong `factorial(4)` (`S15`), các phép nhân thực sự diễn ra theo thứ tự nào, và vì sao hàm này không phải đệ quy đuôi?
5. Vì sao Tháp Hà Nội với $n = 5$ đòi hỏi $31$ bước chuyển đĩa nhưng chỉ sử dụng $O(5)$ không gian ngăn xếp?
6. Lần vết `binary_search_rec` trên `{2, 5, 9, 14, 21, 30}` với `target = 21` và `target = 10`, ghi rõ bộ ba `(low, high, mid)` ở từng lời gọi.
7. Tìm lỗi sai trong hàm `remove` ở Slide 30 khi gọi trên danh sách `["A", "B", "C"]` để xóa `"B"`. Điều gì xảy ra với `"C"` trong bộ nhớ, và cần đổi hai dòng nào để sửa dứt điểm?
8. Trong `remove_all`, vì sao viết `delete head; remove_all(head->next);` là mã C++ không hợp lệ ngay cả khi khi chạy thử trên trình gỡ lỗi đôi lúc có vẻ không sập?
9. Vì sao đệ quy không phù hợp với `push`, `pop`, `enqueue`, `dequeue` (`S31`), nhưng lại rất tự nhiên cho bài toán in mọi hoán vị của $1 \dots N$ (`S18`)?
10. Áp dụng mô hình đệ quy tiệc sinh nhật (`S32`) cho ngân sách $X = 8$ và bảng giá `{5, 4, 4}`. Lựa chọn tham lam nào bị sai, và đệ quy chọn/bỏ tìm ra phương án tối ưu như thế nào?

> [!question]- Supplementary — đáp án gợi ý
> 1. (1) Một cấu trúc điều khiển (`if`) dừng đệ quy khi chạm trạng thái nhất định; (2) trạng thái dừng đó phải đạt tới được trong mọi lần chạy hợp lệ; (3) khi đạt tới, hàm phải hoàn tất phần việc cơ sở và trả về (đồng thời bên gọi phải sử dụng) giá trị trả về đó (`S14`).
> 2. In theo thứ tự nhập không cần giữ trạng thái chờ: vòng lặp đọc và in ngay với không gian $O(1)$ mà không đẩy khung ngăn xếp. In ngược thứ tự cần bộ nhớ LIFO; `strange()` dùng chính các khung trên ngăn xếp lời gọi để giữ các giá trị `t` bị treo cho đến khi gặp `0` (`S6–S10`).
> 3. Có 4 khung tồn tại tại thời điểm đỉnh: `t=9`, `t=-3`, `t=5` và `t=0` (trường hợp cơ sở, trả về mà không gọi tiếp). Khi mở ngược sẽ in ra `5 -3 9 `.
> 4. Phép nhân diễn ra trong pha mở ngược: `2 * 1 = 2`, `3 * 2 = 6`, `4 * 6 = 24`. Nó không phải đệ quy đuôi vì phép `n * ...` còn phải chờ kết quả `factorial(n - 1)` trả về.
> 5. Số bước tuân theo $2^5 - 1 = 31$, nhưng cây con `hanoi(n - 1, ...)` thứ nhất mở ngược hết hoàn toàn trước khi lời gọi `hanoi(n - 1, ...)` thứ hai bắt đầu, nên tối đa chỉ 5 khung đĩa hoạt động (cộng khung cơ sở `n=0`) cùng tồn tại trên ngăn xếp.
> 6. Với `target = 21`: `(0, 5, mid=2 -> 9 < 21)` $\to$ `(3, 5, mid=4 -> 21 == 21)`, trả về `4`. Với `target = 10`: `(0, 5, mid=2 -> 9 < 10)` $\to$ `(3, 5, mid=4 -> 21 > 10)` $\to$ `(3, 3, mid=3 -> 14 > 10)` $\to$ `(3, 2)` chạm `low > high`, trả về `-1`.
> 7. Lệnh `pHead = nullptr;` ghi đè con trỏ `next` của `"A"` thành `nullptr` thay vì trỏ tới `"C"`, cắt đứt `"C"` khỏi danh sách và làm rò rỉ vùng nhớ của `"C"`. Cách sửa: lưu `Node* next = pHead->pNext;` trước khi `delete pHead;`, rồi gán `pHead = next;`.
> 8. `delete head;` hủy đối tượng `Node` và kết thúc vòng đời của nó; việc đọc `head->next` ngay sau đó là lỗi **use-after-free** (hành vi không xác định). Luôn đệ quy trên `head->next` *trước* khi giải phóng `head` (hoặc lưu `next` vào biến cục bộ trước khi `delete head`).
> 9. `push`/`pop`/`enqueue`/`dequeue` phải chỉ sửa đúng một đầu đã biết trong thời gian $O(1)$ và không gian $O(1)$; đệ quy chỉ gây chi phí duyệt $O(N)$ hoặc đẩy khung vô ích. Sinh hoán vị phân nhánh qua $N!$ lựa chọn và cần quay lui qua các lựa chọn ở từng độ sâu, điều mà ngăn xếp lời gọi tự động hỗ trợ.
> 10. Nếu chọn tham lam món đắt nhất hợp lệ là `5` trước, số tiền còn lại là $8 - 5 = 3$ không đủ mua bất kỳ món `4` nào, chỉ tiêu được `5`. Đệ quy chọn/bỏ sẽ thử nhánh bỏ qua `5` để chọn cả hai món `4`, đạt tổng `4 + 4 = 8` (vừa khít ngân sách).

## Tài liệu tham khảo

- dbtien, *Data Structures: Recursion & Recursive Linked Lists*, local lecture, slides 1–32.

[[vi/Library/data-structures-and-algorithms/table-adt-and-hashing|Trước · Bài 1 — ADT Bảng và Băm]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/trees-and-binary-search-trees|Tiếp · Bài 3 — Cây và Cây tìm kiếm nhị phân]]
