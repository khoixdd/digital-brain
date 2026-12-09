---
title: "Chủ đề 9 — Ngăn xếp, Hàng đợi, Cấu trúc đơn điệu và BFS (Stacks and Queues)"
note_id: cs160-topic-9
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T9"
order: 109
sources:
  - "CS160_Topic9_Updated.pdf (slides 1–42)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory, linked data structures, and STL containers); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "60ae546cfce5"
tags: [cs160, stacks, queues, monotonic-stack, bfs, amortized-analysis, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic9_Updated.pdf` (slides 1–42). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm vào phần giải thích, lời giải mẫu, sơ đồ và code C++17 / Python chạy được để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Chủ đề 8]]: nhập/xuất tệp văn bản và xử lý dữ liệu vào an toàn (cùng các chủ đề trước về struct, mảng, con trỏ và nút liên kết).

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 9 trình bày về **Ngăn xếp & Hàng đợi (Stack & Queue)** (ánh xạ theo tiêu đề sang bộ slide `CS160_Topic9_Updated.pdf` thuộc chuỗi C++ hiện đại cập nhật; ánh xạ này được suy luận từ tên tệp slide). Bộ bài giảng kết hợp nhánh **Cốt lõi (Core)** — cài đặt các container giới hạn kích thước theo thứ tự **LIFO** (Last-In, First-Out — vào sau ra trước) và hàng đợi vòng **FIFO** (First-In, First-Out — vào trước ra trước) với bất biến (invariant) và giao ước thất bại tường minh — cùng nhánh **Mở rộng / Nâng cao (Explore / Expert)** gồm kiểm tra ngoặc, điểm khôi phục (rollback checkpoints), ngăn xếp đơn điệu (monotonic stack), cực đại trên cửa sổ trượt bằng deque, BFS không trọng số so với 0–1 BFS, và chứng minh độ phức tạp khấu trừ (amortized analysis) bằng phương pháp thế năng (S1–S3).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- truy vết các thao tác **LIFO** và **FIFO** cùng các trường hợp lỗi rỗng/đầy (S2, S4–S5);
- cài đặt ngăn xếp mảng giới hạn (`push`, `peek`, `pop`) và hàng đợi vòng (`enqueue`, `front`, `dequeue`, `display`) từ các bất biến trạng thái tường minh, đồng thời đối chiếu với cài đặt danh sách liên kết và các container chuẩn STL (`std::stack`, `std::queue`, `std::deque`) (S2, S6–S12, S18, S24–S34);
- vận dụng ngăn xếp để kiểm tra cặp ngoặc lồng nhau và khôi phục trạng thái theo checkpoint, cũng như duy trì các cấu trúc ứng viên đơn điệu cho bài toán Phần tử lớn hơn tiếp theo (Next Greater Value) và Cực đại trên cửa sổ trượt (Sliding-Window Maximum) trong tổng thời gian $O(n)$ (S2, S13–S17, S20–S21, S30);
- so sánh **BFS** không trọng số (dùng hàng đợi FIFO, đánh dấu đã thăm khi đưa vào hàng đợi) với **0–1 BFS** (dùng deque đẩy nhánh trọng số 0 lên đầu và nhánh trọng số 1 ra cuối) (S2, S35–S36);
- chứng minh cận trên tổng khối lượng công việc $O(n)$ cho cấu trúc đơn điệu và cận khấu trừ $O(1)$ thông qua hàm thế năng $\Phi$ cho hàng đợi làm từ hai ngăn xếp, đồng thời phân biệt chi phí khấu trừ $O(1)$ với độ trễ xấu nhất của từng lần gọi đơn lẻ (S2, S21, S37–S38).

## 1. Thứ tự, bất biến và ngăn xếp giới hạn

### 1.1 Thứ tự lấy ra LIFO và FIFO

Xét việc chèn lần lượt dãy `10`, rồi `20`, rồi `30` (S4):

- **Ngăn xếp (stack)** lấy giá trị **mới nhất** ra trước (**LIFO**): `30`, rồi `20`, rồi `10` (S4).
- **Hàng đợi (queue)** lấy giá trị **cũ nhất** ra trước (**FIFO**): `10`, rồi `20`, rồi `30` (S4).

```mermaid
flowchart LR
  subgraph LIFO["Stack (LIFO): insert 10, 20, 30"]
    S1["Push 10 -> 20 -> 30"] --> S2["Pop order: 30, 20, 10"]
  end
  subgraph FIFO["Queue (FIFO): insert 10, 20, 30"]
    Q1["Enqueue 10 -> 20 -> 30"] --> Q2["Dequeue order: 10, 20, 30"]
  end
```

> [!note] Bổ sung (Supplementary) — Câu hỏi trên lớp: hoàn tác (undo) hay xếp hàng nhận đồ (pickup) (S4)
> - **Hoàn tác (Undo)** tương ứng với **ngăn xếp** (LIFO): bạn luôn hoàn tác thao tác chỉnh sửa gần nhất trước khi hoàn tác các thao tác trước đó.
> - **Nhận hàng theo lượt (Customer pickup)** (hoặc hàng đợi in ấn, quầy phục vụ) tương ứng với **hàng đợi** (FIFO): ai đến sớm hơn sẽ được phục vụ trước.

### 1.2 Giao ước thao tác và xử lý lỗi

Mỗi container giới hạn kích thước cung cấp ba thao tác chính (S5):

- **Ngăn xếp:** `push` (thêm vào đỉnh), `peek` (đọc phần tử đỉnh mà không xóa), và `pop` (đọc và xóa phần tử đỉnh).
- **Hàng đợi:** `enqueue` (thêm vào cuối), `front` (đọc phần tử cũ nhất mà không xóa), và `dequeue` (đọc và xóa phần tử cũ nhất).

Trong thiết kế giới hạn kích thước dùng trên lớp, các thao tác trả về trạng thái `bool` (`false` khi rỗng hoặc đầy) (S5):

1. **Khi thất bại, cả container lẫn biến đầu ra của người gọi đều giữ nguyên không đổi.**
2. **Khi lấy ra thành công, thao tác trả về một giá trị và làm thay đổi `size` đi 1.**

> [!note] Bổ sung (Supplementary) — Vì sao giao ước `bool` tường minh tốt hơn giá trị báo hiệu (sentinel)
> Trả về `-1` hoặc `0` để báo ngăn xếp rỗng sẽ gặp trục trặc mỗi khi `-1` hoặc `0` lại là dữ liệu hợp lệ (chẳng hạn Lab 1 ở slide 11 có `push(-1)`). Tách biệt trạng thái thành công (`bool`) khỏi giá trị (`int& out`) giúp mọi biên rỗng hoặc đầy đều rõ ràng tuyệt đối.

### 1.3 Ngăn xếp mảng giới hạn: bất biến, push, pop và truy vết

Một ngăn xếp giới hạn dung lượng 4 lưu trữ các phần tử trong mảng cố định `data[4]` cùng biến đếm số phần tử hoạt động `n` (S6):

```cpp
struct Stack {
    int data[4]{};
    int n = 0;
};
```

**Bất biến biểu diễn (representation invariant)** của nó (S6) là:

- $0 \le n \le 4$;
- tiền tố đang chứa dữ liệu là từ `data[0]` đến `data[n - 1]`;
- giá trị mới nhất nằm tại `data[n - 1]` khi $n > 0$.

Mọi thao tác phải kiểm tra biên trước khi truy cập `data` (S7–S8):

```cpp
bool push(Stack& s, int x) {
    if (s.n == 4) return false;
    s.data[s.n] = x;
    ++s.n;
    return true;
}

bool peek(const Stack& s, int& out) {
    if (s.n == 0) return false;
    out = s.data[s.n - 1];
    return true;
}

bool pop(Stack& s, int& out) {
    if (s.n == 0) return false;
    out = s.data[s.n - 1];
    --s.n;
    return true;
}
```

- **`push` (S7):** Kiểm tra `s.n == 4` trước bảo đảm không bao giờ ghi vào `s.data[4]` (tràn mảng). Ở lần `push` thứ năm sau bốn lần `push` thành công, hàm trả về `false`, `s.n` vẫn là `4` và bốn giá trị hiện có vẫn giữ nguyên.
- **`pop` (S8):** Kiểm tra `s.n == 0` trước bảo đảm không bao giờ đọc `s.data[-1]`. Nếu đặt `out = 99` trước khi gọi `pop` trên ngăn xếp rỗng, `pop` trả về `false` và `out` vẫn bằng `99`.

Slide 9 truy vết kết quả thành công/thất bại tường minh qua từng bước (S9):

| Bước | Thao tác | Trạng thái trả về | Giá trị / `out` | Kích thước `n` | Ngăn xếp `[0 .. n-1]` |
| --- | --- | --- | --- | --- | --- |
| 1 | `push(10)` | `true` | — | `1` | `[10]` |
| 2 | `push(20)` | `true` | — | `2` | `[10, 20]` |
| 3 | `pop(out)` | `true` | `20` | `1` | `[10]` |
| 4 | `push(30)` | `true` | — | `2` | `[10, 30]` |
| 5 | `peek(out)` | `true` | `30` | `2` | `[10, 30]` |
| 6 | `pop(out)` | `true` | `30` | `1` | `[10]` |
| 7 | `pop(out)` | `true` | `10` | `0` | `[]` |
| 8 | `pop(out)` (rỗng) | `false` | không đổi | `0` | `[]` |

### 1.4 `std::stack` và Bài thực hành 1 (ngăn xếp giới hạn)

Khác với hàm `pop(s, out)` trên lớp, thư viện chuẩn C++ `std::stack<T>` tách việc đọc (`top()`) khỏi việc xóa (`pop()`, trả về `void`) (S10):

```cpp
std::stack<int> s;
s.push(10);
s.push(20);
if (!s.empty()) {
    int x = s.top();
    s.pop();
    std::cout << x;
}
```

Gọi `s.top()` hoặc `s.pop()` trên một `std::stack` rỗng là **hành vi không xác định (undefined behavior)**, nên bắt buộc phải kiểm tra `!s.empty()` trước đó (S10). Trong đoạn code trên, `s.top()` đọc giá trị `20`, `s.pop()` xóa nó đi, và `std::cout << x` in ra `20` (S10).

> [!note] Bổ sung (Supplementary) — Vì sao STL tách riêng `top()` và `pop()`
> Trong C++ tổng quát, nếu `pop()` trả về một bản sao của `T` theo giá trị và hàm dựng sao chép (copy constructor) ném ra ngoại lệ *sau khi* phần tử đã bị gỡ khỏi container, giá trị đó sẽ bị mất vĩnh viễn. Việc tách `top()` (chỉ đọc) khỏi `pop()` (xóa trả về `void`) bảo đảm an toàn ngoại lệ mạnh (strong exception safety).

**Lab 1: ngăn xếp giới hạn (S11–S12).**

- *Yêu cầu (15 phút):* Cài đặt `push`, `peek`, `pop` với dung lượng 4; đẩy vào `7`, `-1`, `9`; gọi `peek`, sau đó lấy toàn bộ các giá trị ra; kiểm thử một lần `pop` khi rỗng và một lần `push` khi đầy; phần mở rộng: đối chiếu với mô hình `std::stack` độc lập (S11).
- *Kết quả giải thích (S12):* `peek` cho giá trị `9` và giữ kích thước là `3`. Thứ tự lấy ra là `9`, `-1`, `7`. Lần `pop` kế tiếp thất bại (`false`) với kích thước vẫn là `0`. Sau khi đẩy đủ bốn phần tử, lần `push` thứ năm thất bại (`false`) với kích thước vẫn là `4`. Bất biến $0 \le n \le 4$ lý giải mọi lần truy cập mảng hợp lệ.

## 2. Ứng dụng của ngăn xếp, ngăn xếp liên kết và ngăn xếp lời gọi hàm

### 2.1 Kiểm tra cặp ngoặc và Bài thực hành 2

Kiểm tra các biểu thức dấu phân cách lồng nhau gồm `(`, `)`, `[`, `]`, `{`, `}` đòi hỏi dùng ngăn xếp vì mỗi dấu đóng ngoặc phải khớp với dấu mở ngoặc **gần nhất** chưa được đóng (S13):

1. Đẩy mỗi dấu mở ngoặc (`(`, `[`, `{`) vào ngăn xếp.
2. Khi gặp dấu đóng ngoặc (`)`, `]`, `}`), kiểm tra ngăn xếp không rỗng và dấu mở ở đỉnh khớp loại với nó; rồi lấy ra (`pop`).
3. Bỏ qua mọi ký tự khác (như tên biến hoặc toán tử).
4. Khi kết thúc chuỗi, ngăn xếp phải **rỗng** (không còn dấu mở nào chưa đóng) (S13).

Xét năm ví dụ ở Slide 14 (S14):

- `([]{})` $\Rightarrow$ **VALID** (hợp lệ)
- `([)]` $\Rightarrow$ **INVALID** (lỗi tại vị trí chỉ số 2: gặp `)` trong khi `[` đang ở đỉnh chờ `]`)
- `)` $\Rightarrow$ **INVALID** (lỗi tại chỉ số 0: gặp dấu đóng trên ngăn xếp rỗng)
- `((` $\Rightarrow$ **INVALID** (lỗi ở cuối chuỗi: vẫn còn dấu mở chưa đóng trên ngăn xếp)
- `a[b+c]` $\Rightarrow$ **VALID** (các ký tự không phải ngoặc như `a`, `b`, `+`, `c` được bỏ qua)

**Lab 2: kiểm tra ngoặc (S15–S16).** Viết `matches(open, close)` và `validate(text)` cho năm ví dụ trên cộng thêm chuỗi rỗng `""`. Phần mở rộng **Explore** báo vị trí lỗi chính xác, dấu đóng kỳ vọng và ký tự thực tế, phân biệt rõ **dấu đóng không khớp** (xảy ra khi đang duyệt) với **dấu mở chưa kết thúc** (xảy ra khi hết chuỗi) (S15–S16). Mỗi dấu mở được đẩy một lần và lấy ra tối đa một lần, nên thời gian chạy là $O(\text{length})$ và bộ nhớ trường hợp xấu nhất là $O(\text{length})$ (S16).

> [!example] Bổ sung (Supplementary) — Trình kiểm tra ngoặc có báo lỗi chi tiết bằng C++17 (đã kiểm chứng)
> ```cpp
> #include <iostream>
> #include <stack>
> #include <string>
> #include <utility>
>
> bool matches(char open, char close) {
>     return (open == '(' && close == ')') ||
>            (open == '[' && close == ']') ||
>            (open == '{' && close == '}');
> }
>
> char expectedCloser(char open) {
>     if (open == '(') return ')';
>     if (open == '[') return ']';
>     return '}';
> }
>
> std::string validateBrackets(const std::string& text) {
>     std::stack<std::pair<char, std::size_t>> st;
>     for (std::size_t i = 0; i < text.size(); ++i) {
>         char ch = text[i];
>         if (ch == '(' || ch == '[' || ch == '{') {
>             st.push({ch, i});
>         } else if (ch == ')' || ch == ']' || ch == '}') {
>             if (st.empty()) {
>                 return "INVALID (unexpected '" + std::string(1, ch) +
>                        "' at index " + std::to_string(i) + ")";
>             }
>             if (!matches(st.top().first, ch)) {
>                 return "INVALID (at index " + std::to_string(i) + ": expected '" +
>                        std::string(1, expectedCloser(st.top().first)) + "' but got '" +
>                        std::string(1, ch) + "')";
>             }
>             st.pop();
>         }
>     }
>     if (!st.empty()) {
>         return "INVALID (unclosed '" + std::string(1, st.top().first) +
>                "' from index " + std::to_string(st.top().second) + ")";
>     }
>     return "VALID";
> }
> ```
> Kết quả kiểm thử trên sáu đầu vào của Lab 2:
> - `([]{})` $\Rightarrow$ `VALID`
> - `([)]` $\Rightarrow$ `INVALID (at index 2: expected ']' but got ')')`
> - `)` $\Rightarrow$ `INVALID (unexpected ')' at index 0)`
> - `((` $\Rightarrow$ `INVALID (unclosed '(' from index 1)`
> - `a[b+c]` $\Rightarrow$ `VALID`
> - `""` $\Rightarrow$ `VALID`

### 2.2 Ngăn xếp khôi phục (rollback) và điểm kiểm tra (checkpoint)

Một **ngăn xếp khôi phục (rollback stack)** lưu lại các bản ghi `(target, old_value)` trước mỗi lần thay đổi để trạng thái có thể được phục hồi theo thứ tự ngược về một **checkpoint** đã lưu (chính là kích thước của ngăn xếp lịch sử tại thời điểm đó) (S17):

```cpp
outer = checkpoint(); save(); x = 9; // initially x = 5
inner = checkpoint(); save(); x = 2;
rollback(inner); // x = 9
rollback(outer); // x = 5
```

> [!note] Bổ sung (Supplementary) — Vì sao ghi đè nhiều lần lên cùng một biến vẫn khôi phục đúng
> Giả sử bên trong `inner` ta thực hiện `save(x); x = 2;` rồi tiếp tục `save(x); x = 7;`. Ngăn xếp lịch sử nhận lần lượt `(x, 9)` và `(x, 2)`. Khi `rollback(inner)` lấy ra theo **thứ tự ngược**, đầu tiên nó ghi `2` trả lại cho `x`, sau đó ghi `9` trả lại cho `x`! Vì LIFO lấy thay đổi mới nhất ra trước, giá trị cũ nhất được lưu ngay trước checkpoint luôn được ghi cuối cùng, giúp `x == 9` được khôi phục chính xác bất kể `x` bị ghi đè bao nhiêu lần.

### 2.3 Ngăn xếp liên kết và quyền sở hữu nút

Một **ngăn xếp liên kết đơn (singly linked stack)** loại bỏ giới hạn dung lượng cố định bằng cách thêm và xóa tại **đầu (head)** của danh sách liên kết (S18):

- **Push:** Chuẩn bị nút mới (`new Node{x, head}`) trước khi công bố làm đầu mới (`head = node`).
- **Pop:** Lưu nút kế tiếp (`head = old->next`) trước khi `delete old`.
- **Khi kết thúc chương trình:** Duyệt xóa toàn bộ các nút còn lại (`clear`) để tránh rò rỉ bộ nhớ.
- Cả hai thao tác `push` và `pop` đều chạy trong thời gian $O(1)$ với các nút số nguyên (S18).

```cpp
struct Node {
    int val;
    Node* next;
};

void linkedPush(Node*& head, int x) {
    Node* node = new Node{x, head}; // prepare before publishing
    head = node;
}

bool linkedPop(Node*& head, int& out) {
    if (!head) return false;
    Node* old = head;
    out = old->val;
    head = head->next; // save successor before delete
    delete old;
    return true;
}
```

### 2.4 Ngăn xếp lời gọi hàm và ngăn xếp dữ liệu do chương trình quản lý

Các lời gọi hàm cần lưu vết những công việc chưa hoàn tất (địa chỉ trả về, biến cục bộ) vì các lời gọi lồng nhau luôn kết thúc theo **thứ tự ngược** với lúc chúng bắt đầu (S19). Trong khi **ngăn xếp lời gọi (call stack)** của hệ thống quản lý tự động các khung kích hoạt hàm với giới hạn ngăn xếp của hệ điều hành, thì **ngăn xếp dữ liệu (data stack)** do chương trình tự quản lý theo kiểu phần tử và giao ước dung lượng riêng của ta. Một thuật toán đệ quy đôi khi có thể chuyển sang dùng các khung tường minh trên ngăn xếp dữ liệu (S19).

## 3. Ngăn xếp đơn điệu và cận khối lượng công việc khấu trừ

### 3.1 Giá trị lớn hơn tiếp theo với chỉ số chưa giải quyết

**Bài toán (S20):** Cho mảng $a[0 \dots n-1]$, với mỗi chỉ số $i$, tìm **giá trị lớn hơn hẳn tiếp theo** $a[j]$ sao cho $j > i$ và $a[j] > a[i]$ (hoặc `NONE` nếu không có).

**Thuật toán (S20):** Duy trì một ngăn xếp chứa các **chỉ số chưa giải quyết** sao cho giá trị của chúng theo thứ tự từ đáy lên đỉnh là **không tăng** (nonincreasing):

- Khi duyệt $a[i]$, chừng nào ngăn xếp chưa rỗng và $a[\text{top}] < a[i]$, lấy chỉ số đó ra và ghi nhận $a[i]$ là đáp án cho nó.
- Các giá trị bằng nhau ($a[\text{top}] == a[i]$) **không** bị lấy ra; cả hai tiếp tục ở lại ngăn xếp ở trạng thái chưa giải quyết.
- Cuối cùng, đẩy chỉ số $i$ vào ngăn xếp.

Mẫu kiểm thử `[2, 1, 2, 3]` cho kết quả `[3, 2, 3, NONE]` (S20).

> [!example] Bổ sung (Supplementary) — Truy vết `[2, 2, 3]` và lỗi đổi `<` thành `<=` (S20)
> **1. Truy vết đúng với phép so sánh nghiêm ngặt `<` trên `[2, 2, 3]`:**
> - `i=0 (val=2)`: ngăn xếp `[0]` (giá trị `[2]`).
> - `i=1 (val=2)`: `a[0] < 2` tức `2 < 2` (sai), nên `0` ở lại; đẩy `1`. Ngăn xếp `[0, 1]` (giá trị `[2, 2]`, không tăng).
> - `i=2 (val=3)`: `a[1]=2 < 3` $\Rightarrow$ `ans[1]=3`, pop `1`; `a[0]=2 < 3` $\Rightarrow$ `ans[0]=3`, pop `0`; đẩy `2`.
> - Chỉ số `2` còn lại không có phần tử đứng sau lớn hơn $\Rightarrow$ `ans = [3, 3, NONE]`.
>
> **2. Phản ví dụ nếu đổi `<` thành `<=`:**
> Trên `[2, 2, 3]`, khi `i=1 (val=2)` tới, điều kiện `a[0] <= 2` sẽ gán nhầm `ans[0] = 2`! Nhưng `2` **không** lớn hơn hẳn `2` — giá trị lớn hơn hẳn tiếp theo đúng của chỉ số `0` phải là `3`, không phải `2`.

### 3.2 Chứng minh cận công việc $O(n)$ của ngăn xếp đơn điệu

Vì sao vòng lặp `while` lồng bên trong vòng lặp `for` vẫn chỉ tốn tổng thời gian $O(n)$ (S21)?

1. **Bất biến:** Ngăn xếp luôn giữ các chỉ số chưa giải quyết với giá trị **không tăng** ($a[s_0] \ge a[s_1] \ge \cdots \ge a[s_{m-1}]$), vì một giá trị bằng nhau cũ hơn vẫn cần tìm phần tử đứng sau lớn hơn hẳn nó (S21).
2. **Cận tổng hợp:** Mỗi chỉ số $0, 1, \dots, n-1$ được đẩy vào ngăn xếp **đúng một lần**, do đó chỉ có thể bị lấy ra **tối đa một lần** (S21).
3. Tính gộp trên toàn bộ $n$ bước lặp, tổng số lần `push` bằng $n$ và tổng số lần `pop` thành công $\le n$, nên tổng số thao tác ngăn xếp tối đa là $2n = O(n)$ (S21).
4. **Một bước đơn lẻ vs. tổng chi phí:** Một bước lặp đơn lẻ (chẳng hạn khi một phần tử rất lớn xuất hiện sau $n-1$ phần tử giảm dần) vẫn có thể thực hiện $\Theta(n)$ lần `pop` trong một bước, nhưng **tổng** chi phí trên cả $n$ bước lặp vẫn là $O(n)$ (S21).

## 4. Hàng đợi và bộ đệm vòng giới hạn

### 4.1 Thứ tự hàng đợi, giao ước và bẫy dịch mảng $O(n^2)$

**Hàng đợi (queue)** xử lý phần tử chờ lâu nhất trước (FIFO): `enqueue` thêm vào cuối, `front` đọc phần tử cũ nhất mà không xóa, và `dequeue` xóa từ đầu, kèm giao ước rỗng/đầy tường minh (S22). Các ví dụ thực tế gồm tác vụ in, đơn nhận hàng và tác vụ xử lý tệp (S22).

Nếu một cài đặt mảng thông thường luôn giữ đầu hàng đợi cố định tại chỉ số `0`, mỗi lần `dequeue` phải dịch toàn bộ các phần tử còn lại sang trái một ô (S23):

- Một lần `dequeue` dịch chuyển $O(\text{size})$ phần tử.
- Xóa hết $n$ phần tử đã xếp hàng sẽ dịch chuyển $(n-1) + (n-2) + \cdots + 1 = \frac{n(n-1)}{2} = O(n^2)$ phần tử (S23).

**Biểu diễn vòng (circular / ring buffer)** loại bỏ hoàn toàn các phép dịch chuyển này bằng cách tịnh tiến `front` theo phép chia lấy dư dung lượng (S23).

### 4.2 Bất biến hàng đợi vòng, `enqueue` và `dequeue`

Một hàng đợi vòng dung lượng 4 lưu trữ (S24):

```cpp
struct Queue {
    int data[4]{};
    int front = 0, size = 0;
};
```

**Bất biến biểu diễn** của nó (S24) là:

- $0 \le \text{front} < 4$ và $0 \le \text{size} \le 4$;
- phần tử logic thứ $k$ ($0 \le k < \text{size}$) nằm tại `data[(front + k) % 4]`;
- vị trí chèn trống kế tiếp là `(front + size) % 4`.

```cpp
bool enqueue(Queue& q, int x) {
    if (q.size == 4) return false;
    q.data[(q.front + q.size) % 4] = x;
    ++q.size;
    return true;
}

bool queueFront(const Queue& q, int& out) {
    if (q.size == 0) return false;
    out = q.data[q.front];
    return true;
}

bool dequeue(Queue& q, int& out) {
    if (q.size == 0) return false;
    out = q.data[q.front];
    q.front = (q.front + 1) % 4;
    --q.size;
    return true;
}
```

- **Kiểm tra đầy trước (S25):** `enqueue` kiểm tra `q.size == 4` trước khi tính `(q.front + q.size) % 4`, tránh ghi đè lên phần tử cũ nhất chưa đọc. Nếu `front = 3` và `size = 1`, lần chèn tiếp theo ghi vào ô `(3 + 1) % 4 = 0` (S25).
- **Xoay vòng `front` (S26):** `dequeue` đọc `q.data[q.front]`, cập nhật `q.front = (q.front + 1) % 4` và giảm `q.size`. Khi `size` về `0`, **`front` không cần phải đặt lại về `0`** — mọi giá trị `front` trong `{0, 1, 2, 3}` đi kèm `size == 0` đều là trạng thái rỗng hợp lệ theo bất biến (S26).

### 4.3 Truy vết quay vòng và Bài thực hành 3 (hàng đợi vòng)

Slide 27 truy vết chuỗi thao tác: `enqueue` `10, 20, 30, 40`, `dequeue` hai lần (`10`, `20`), rồi `enqueue` `50` và `60` (S27):

```text
Step 1: enqueue 10, 20, 30, 40
  Physical slots: [ 10 | 20 | 30 | 40 ]   front=0, size=4
  Logical order:  [10, 20, 30, 40]

Step 2: dequeue() -> 10, dequeue() -> 20
  Physical slots: [ 10*| 20*| 30 | 40 ]   front=2, size=2   (* = stale/free)
  Logical order:  [30, 40]

Step 3: enqueue 50 at (2+2)%4=0, enqueue 60 at (2+3)%4=1
  Physical slots: [ 50 | 60 | 30 | 40 ]   front=2, size=4
  Logical order:  [30, 40, 50, 60]   (next removal: 30)
```

**Lab 3: hàng đợi vòng (S28–S29).**

- *Yêu cầu (15 phút):* Cài đặt `enqueue`, `front`, `dequeue`, `display` (dung lượng 4); chạy truy vết quay vòng; kiểm thử xóa khi rỗng và chèn khi đầy; đối chiếu với `std::queue` cùng mức giới hạn (S28).
- *Giải thích (S29):* Sau hai lần xóa, `front` trỏ vào ô `2`, nên `50` và `60` quay vòng vào các ô trống được tái sử dụng là `0` và `1`. `display` duyệt `k = 0 .. size - 1` và in `data[(front + k) % 4]`, cho ra `30, 40, 50, 60` mà không dịch chuyển bất kỳ phần tử mảng nào. Một lần chèn khi đầy trả về `false` và giữ nguyên cả bốn giá trị.

## 5. Hàng đợi hai đầu (deque), hàng đợi liên kết và `std::queue`

### 5.1 Cực đại trên cửa sổ trượt với deque đơn điệu

**Bài toán (S30):** Cho mảng $a$ và kích thước cửa sổ $k$, in ra giá trị lớn nhất của mỗi cửa sổ liên tiếp độ dài $k$. Với $a = [4, 2, 2, 5, 1]$ và $k = 3$, các cửa sổ `[4,2,2]`, `[2,2,5]`, `[2,5,1]` có các cực đại `[4, 5, 5]` (S30).

Một **hàng đợi hai đầu (deque)** (`std::deque`) hỗ trợ thêm và xóa ở **cả hai đầu** trong $O(1)$. Ta lưu các **chỉ số** theo thứ tự tăng dần (cũ nhất ở đầu `front`, mới nhất ở cuối `back`) sao cho giá trị mảng tương ứng **giảm ngặt** (S30):

```cpp
// For each index i from 0 to n - 1:
while (!q.empty() && q.front() <= i - k) q.pop_front();
while (!q.empty() && a[q.back()] <= a[i]) q.pop_back();
q.push_back(i);
if (i >= k - 1) std::cout << a[q.front()] << ' ';
```

- **Loại phần tử hết hạn ở đầu (`front`):** Mọi chỉ số $\le i - k$ đã trượt ra ngoài cửa sổ hiện tại `[i - k + 1, i]` nên bị xóa khỏi đầu deque.
- **Loại các giá trị bị trội ở cuối (`back`):** Mọi phần tử cũ hơn có $a[\text{back}] \le a[i]$ không bao giờ có thể làm cực đại của cửa sổ hiện tại hay tương lai nữa vì $a[i]$ vừa lớn hơn hoặc bằng nó **lại vừa** tồn tại trong cửa sổ lâu hơn.

> [!example] Bổ sung (Supplementary) — Truy vết trên `[4, 2, 2, 5, 1]`, $k=3$, kèm chứng minh $O(n)$ và xử lý giá trị bằng nhau (S30)
> | `i` | `a[i]` | Cửa sổ `[i-2..i]` | Xóa đầu? | Xóa cuối? | Chỉ số deque (giá trị) | Đầu ra |
> | --- | --- | --- | --- | --- | --- | --- |
> | `0` | `4` | — | — | — | `[0]` (`[4]`) | — |
> | `1` | `2` | — | — | `4 <= 2` sai | `[0, 1]` (`[4, 2]`) | — |
> | `2` | `2` | `[4, 2, 2]` | `0 <= -1` sai | `a[1]=2 <= 2` xóa `1` | `[0, 2]` (`[4, 2]`) | `4` |
> | `3` | `5` | `[2, 2, 5]` | `0 <= 0` xóa `0`! | `a[2]=2 <= 5` xóa `2` | `[3]` (`[5]`) | `5` |
> | `4` | `1` | `[2, 5, 1]` | `3 <= 1` sai | `5 <= 1` sai | `[3, 4]` (`[5, 1]`) | `5` |
>
> - **Vì sao `<=` (xóa giá trị bằng nhau cũ hơn) là an toàn:** Tại `i=2`, `a[1]=2` bị xóa khi `a[2]=2` đến. Mọi cửa sổ tương lai chứa chỉ số `1` đều chứa chỉ số `2`, và `2` còn tồn tại lâu hơn một bước, nên `1` không bao giờ cần thiết nữa một khi `2` đã vào.
> - **Vì sao tổng thời gian là $O(n)$:** Mỗi chỉ số `0..n-1` được đẩy vào cuối đúng một lần và bị xóa (từ đầu hoặc từ cuối) tối đa một lần, cho tổng cộng tối đa $2n$ thao tác deque.

### 5.2 Hàng đợi liên kết với `head`, `tail` và lỗi nút cuối cùng

Một **hàng đợi liên kết (linked queue)** duy trì hai con trỏ để đạt $O(1)$ ở cả hai đầu (S31):

- `head` quản lý nút cũ nhất (đầu hàng, dùng cho `dequeue`);
- `tail` định vị nút mới nhất (cuối hàng, dùng cho `enqueue`).

Khi **nút cuối cùng** bị lấy ra, `head` trở thành `nullptr`. Bạn **bắt buộc** phải đặt lại `tail = nullptr` (S31–S32):

```cpp
// Queue has one node.
Node* old = head;
head = head->next;
delete old;
if (!head) tail = nullptr;
```

> [!warning] Bổ sung (Supplementary) — Điều gì xảy ra nếu thiếu `if (!head) tail = nullptr;`? (S32)
> Nếu `tail` vẫn trỏ tới nút `old` đã bị giải phóng (**con trỏ treo — dangling pointer**), lần `enqueue` kế tiếp thấy `tail` (vẫn khác null!), ghi vào `tail->next = newNode`, và để mặc `head == nullptr`. Điều này gây ra **hành vi không xác định** (lỗi ghi đè heap sau khi giải phóng — use-after-free) và làm nút mới bị thất lạc khỏi `head`.

### 5.3 `std::queue` với bản sao giá trị và Bài thực hành 4 (hàng đợi tác vụ in)

Tương tự `std::stack`, `std::queue` tách `front()` khỏi `pop()` (trả về `void`) (S33):

```cpp
std::queue<std::string> jobs;
jobs.push("A.txt");
jobs.push("B.txt");
if (!jobs.empty()) {
    std::string name = jobs.front();
    jobs.pop();
    std::cout << name;
}
```

Kết quả in ra là `A.txt`, và `name` vẫn dùng được bình thường sau `jobs.pop()` vì dòng `std::string name = jobs.front();` đã tạo một **bản sao giá trị độc lập** trước khi nút bên trong `jobs` bị hủy (S33).

**Lab 4: hàng đợi tác vụ in (S34).** Cài đặt trình mô phỏng lệnh dung lượng 4 hỗ trợ `ADD name` (báo `FULL` và không chèn nếu đầy), `RUN` (xử lý tác vụ cũ nhất, hoặc báo `EMPTY` nếu rỗng), và `LIST` (in ra thứ tự đang chờ). Chạy chuỗi `ADD A`, `ADD B`, `RUN`, `ADD C`, `LIST` sẽ xử lý `A` và để lại `[B, C]` đang chờ (S34). Lưu ý phân biệt giữa **lỗi lấy ra khỏi hàng đợi** (container rỗng) và **lỗi xử lý tác vụ** (đã lấy được tác vụ hợp lệ, ví dụ máy in ngoại tuyến, đòi hỏi chính sách thử lại hoặc báo lỗi) (S34).

## 6. Đường đi ngắn nhất trên đồ thị: BFS không trọng số và 0–1 BFS

### 6.1 BFS không trọng số với hàng đợi FIFO

Trên **đồ thị không trọng số** (mọi cạnh đều có chi phí bằng 1), Tìm kiếm theo chiều rộng (**BFS**) tìm số bước (hop) ngắn nhất từ đỉnh nguồn `S` bằng hàng đợi FIFO (S35):

- Đánh dấu một đỉnh là **đã phát hiện ngay khi đưa vào hàng đợi** (không phải khi lấy ra).
- FIFO bảo đảm các đỉnh được lấy ra theo thứ tự **khoảng cách không giảm**.
- Nếu chỉ đánh dấu khi lấy ra khỏi hàng đợi, cùng một đỉnh có thể bị đẩy vào nhiều lần (**trùng lặp công việc đang chờ**) (S35).

Slide 35 dùng đồ thị vô hướng gồm các cạnh `S–A`, `S–B`, `A–T`, `B–T` (S35):

> [!example] Bổ sung (Supplementary) — Truy vết trên `S–A`, `S–B`, `A–T`, `B–T` (S35)
> - Khởi tạo: `d[S] = 0`, đánh dấu `S` đã phát hiện, `q = [S]`.
> - Lấy `S`: phát hiện `A` (`d[A] = 1`) và `B` (`d[B] = 1`); `q = [A, B]`.
> - Lấy `A`: `S` đã phát hiện; phát hiện `T` (`d[T] = 2`), `q = [B, T]`.
> - Lấy `B`: `S` và `T` **đều đã được phát hiện**, nên `T` **không** bị đẩy vào lần thứ hai! `q = [T]`.
> - Lấy `T`: hoàn tất, khoảng cách ngắn nhất `d[T] = 2`.
>
> Thử hình dung nếu ta chỉ đánh dấu `T` khi lấy ra: khi xử lý `B` trước lúc `T` rời hàng đợi, `T` vẫn trông như chưa đánh dấu và sẽ bị đẩy vào hai lần!

### 6.2 0–1 BFS với deque: khi thứ tự FIFO cần được sửa lại

Khi trọng số cạnh là $w \in \{0, 1\}$, một hàng đợi FIFO thuần túy có thể vi phạm thứ tự khoảng cách không giảm vì một đường đi chi phí 0 được phát hiện sau có thể **rẻ hơn** một đường đi chi phí 1 đã phát hiện trước (S36). Xét đồ thị có hướng `S->A(1)`, `S->B(0)`, `B->A(0)`, `A->T(1)` (S36):

```mermaid
flowchart LR
  S["S (d=0)"] -->|"w = 1"| A["A (first 1, repaired to 0)"]
  S -->|"w = 0"| B["B (d=0)"]
  B -->|"w = 0"| A
  A -->|"w = 1"| T["T (d=1)"]
```

Để khôi phục đúng thứ tự khoảng cách, **0–1 BFS** sử dụng một **deque** và thực hiện nới lỏng cạnh (edge relaxation) thay vì đánh dấu "đã thăm vĩnh viễn khi đưa vào hàng đợi" (S36):

```cpp
if (d[v] > d[u] + w) { // relax an edge, w is 0 or 1
    d[v] = d[u] + w;
    if (w == 0) q.push_front(v);
    else q.push_back(v);
}
```

- **Cạnh trọng số 0** giữ nguyên khoảng cách (`d[u] + 0`), nên `push_front(v)` đặt `v` lên trước các công việc có khoảng cách lớn hơn (`d[u] + 1`).
- **Cạnh trọng số 1** tăng khoảng cách thêm 1, nên `push_back(v)` đặt `v` vào cuối deque.

> [!example] Bổ sung (Supplementary) — Truy vết trên `S->A(1)`, `S->B(0)`, `B->A(0)`, `A->T(1)` và lý do đánh dấu khi enqueue thất bại (S36)
> **1. Truy vết 0–1 BFS:**
> - Khởi tạo: `d = {S: 0, A: INF, B: INF, T: INF}`, `dq = [S]`.
> - Lấy đầu `S`:
>   - Cạnh `S->A(1)`: `d[A] = 1`, `w = 1` $\Rightarrow$ `push_back(A)` $\Rightarrow$ `dq = [A]`.
>   - Cạnh `S->B(0)`: `d[B] = 0`, `w = 0` $\Rightarrow$ `push_front(B)` $\Rightarrow$ `dq = [B, A]`.
> - Lấy đầu `B` (`d[B] = 0`):
>   - Cạnh `B->A(0)`: `0 + 0 < d[A]=1`, nên nới lỏng `d[A] = 0`, `w = 0` $\Rightarrow$ `push_front(A)` $\Rightarrow$ `dq = [A, A]`.
> - Lấy đầu `A` (`d[A] = 0`):
>   - Cạnh `A->T(1)`: `d[T] = 0 + 1 = 1`, `w = 1` $\Rightarrow$ `push_back(T)` $\Rightarrow$ `dq = [A, T]`.
> - Lấy các phần tử còn lại `A` (không nới lỏng thêm cạnh nào) và `T` (không có cạnh đi ra).
> - Kết quả: `d[A] = 0`, `d[T] = 1` (khớp với slide 36).
>
> **2. Vì sao đánh dấu đã thăm khi đưa vào hàng đợi (visited-on-enqueue) bị sai:**
> `A` được phát hiện lần đầu qua cạnh `S->A(1)` với chi phí `1`. Nếu ta khóa `A` là "đã thăm" ngay ở lần đưa vào đầu tiên đó, nhánh cải thiện chi phí bằng 0 đến sau là `S->B(0)->A(0)` sẽ không bao giờ hạ được `d[A]` từ `1` xuống `0`, dẫn đến đáp án sai `d[A] = 1` và `d[T] = 2`. (Trong 0–1 BFS tổng quát, ta vẫn có thể bỏ qua bản sao cũ lỗi thời khi lấy ra bằng cách kiểm tra `if (d_popped > d[u]) continue;` hoặc đánh dấu cố định khi lấy đỉnh ra khỏi đầu deque.)

## 7. Hàng đợi từ hai ngăn xếp, chứng minh phương pháp thế năng và tích hợp hệ thống

### 7.1 Cài đặt hàng đợi từ hai ngăn xếp

Một hàng đợi FIFO có thể được xây dựng từ hai ngăn xếp LIFO — một **ngăn xếp đầu vào** (`in`) và một **ngăn xếp đầu ra** (`out`) (S37):

1. `enqueue(x)`: đẩy `x` vào `in`.
2. `dequeue()`: nếu `out` rỗng, lần lượt lấy toàn bộ phần tử từ `in` và đẩy sang `out` (đảo ngược thứ tự đúng một lần để phần tử cũ nhất lên nằm tại `out.top()`). Sau đó lấy từ `out`.
3. **Quy tắc sống còn:** Không bao giờ chuyển từ `in` sang `out` trong khi vẫn còn phần tử cũ hơn ở trong `out` (làm vậy sẽ chôn các phần tử cũ bên dưới các phần tử mới!) (S37).

```mermaid
flowchart LR
  IN["Input stack (in): push newest"] -->|"transfer all ONLY when out is empty"| OUT["Output stack (out): pop oldest"]
```

> [!example] Bổ sung (Supplementary) — Truy vết: `enqueue 1, 2, 3; dequeue; enqueue 4; dequeue` (S37)
> - `enqueue(1, 2, 3)`: `in = [1, 2, 3]` (đỉnh `3`), `out = []`.
> - `dequeue()`: `out` rỗng $\Rightarrow$ chuyển `3, 2, 1` sang `out` $\Rightarrow$ `in = []`, `out = [3, 2, 1]` (đỉnh `1`); lấy ra `1`.
> - `enqueue(4)`: `in = [4]`, `out = [3, 2]`.
> - `dequeue()`: `out` **không rỗng**, nên tuyệt đối **không** chuyển `4`! Lấy `2` trực tiếp từ `out` (`out = [3]`).

### 7.2 Phân tích khấu trừ bằng phương pháp thế năng

Đặt $\Phi = 2 \times (\text{number of items in } \text{in})$ làm **hàm thế năng** (lượng tín dụng tích trữ trong ngăn xếp đầu vào) (S38):

$$
\hat{c}_i = c_i + \Phi_i - \Phi_{i-1}
$$

- **Enqueue:** Chi phí thực tế $c = 1$ (một lần `push` vào `in`), độ biến thiên thế năng $\Delta \Phi = +2$, nên **chi phí khấu trừ** là $\hat{c} = 1 + 2 = 3 = O(1)$ (S38).
- **Dequeue không cần chuyển:** Chi phí thực tế $c = 1$ (`pop` từ `out`), $\Delta \Phi = 0$, nên $\hat{c} = 1$.
- **Dequeue chuyển $k$ phần tử rồi lấy ra:** Chi phí thực tế $c = 2k + 1$ ($k$ lần `pop` từ `in`, $k$ lần `push` sang `out`, cộng $1$ lần `pop` từ `out`), độ biến thiên thế năng $\Delta \Phi = -2k$, nên **chi phí khấu trừ** là (S38):

$$
\hat{c} = (2k + 1) + (-2k) = 1 = O(1)
$$

Vì $\Phi \ge 0$ luôn đúng và $\Phi_0 = 0$, tổng chi phí thực tế của mọi chuỗi $m$ thao tác bị chặn trên bởi tổng các chi phí khấu trừ, tức không vượt quá $3m = O(m)$ (S38).

**Phân biệt cốt lõi (S38):** Một lần `dequeue` đơn lẻ vẫn có thể tốn **thời gian tuyến tính** $\Theta(k)$ khi xảy ra đợt chuyển! Vì vậy, **$O(1)$ khấu trừ chặn chi phí trung bình trên mỗi thao tác qua một chuỗi, KHÔNG bảo đảm độ trễ hằng số cho từng lần gọi riêng lẻ** (S38).

### 7.3 Dung lượng, áp suất ngược, tích hợp, bài tập về nhà và vé ra cửa

- **Dung lượng và áp suất ngược (backpressure) (S39):** Một hàng đợi giới hạn khi đầy báo hiệu công việc phải chờ hoặc được xử lý theo một chính sách rõ ràng — **từ chối** (giao ước trên lớp trả về `false` không đổi trạng thái), **thử lại**, hoặc **loại bỏ**. Ngay cả danh sách liên kết "không giới hạn" vẫn bị ràng buộc bởi bộ nhớ vật lý hữu hạn, nên mọi dịch vụ đều phải định nghĩa điều gì xảy ra với các tác vụ thất bại (S39).
- **Tích hợp hướng tới Chủ đề 11 (S40):** Phần tổng hợp sau này kết hợp một **hàng đợi** để xử lý các tác vụ tệp `TEXT` và `SCOR` theo thứ tự FIFO, một **ngăn xếp** để hoàn tác các chỉnh sửa trên bộ lọc điểm xem trước báo cáo, và **tệp nhị phân** lưu trữ giá trị theo định dạng byte khai báo tường minh — giữ cho bản sao tác vụ và lịch sử độc lập với các nút trong container (S40).
- **Lựa chọn bài tập về nhà (S41):**
  - *Cốt lõi (Core):* ngăn xếp giới hạn, hàng đợi vòng, kiểm thử biên, và một ứng dụng (kiểm tra ngoặc hoặc tác vụ chờ).
  - *Nâng cao A (Expert A):* cực đại trên cửa sổ trượt đối chiếu với bộ giải chậm $O(nk)$ (oracle).
  - *Nâng cao B (Expert B):* 0–1 BFS đối chiếu với bộ giải đường đi ngắn nhất độc lập (như Dijkstra), kèm giải thích bất biến và phản ví dụ gây sai.
- **Vé ra cửa và cầu nối sang Chủ đề 10 (S42):** Tự kiểm tra đầu ra LIFO và FIFO cho `1, 2, 3`; thứ tự rollback và trạng thái đầy/rỗng của hàng đợi vòng; vì sao phần tử cực đại bằng nhau cũ hơn có thể rời khỏi deque; và vì sao $O(1)$ khấu trừ không chặn độ trễ mọi lần gọi đơn lẻ. Chủ đề 10 tiếp theo sẽ chuyển sang **mã hóa nhị phân và xử lý tệp có kiểm chứng** (S42).

## 8. Bổ sung — Kiểm chứng Python chạy được

Đoạn mã Python chỉ dùng thư viện chuẩn dưới đây thực thi ba cấu trúc trọng tâm của bài: truy vết quay vòng hàng đợi dung lượng 4 (S27), ngăn xếp đơn điệu tìm Giá trị lớn hơn tiếp theo (so sánh `<` đúng và `<=` sai) cùng Cực đại cửa sổ trượt (S20, S30), và 0–1 BFS (S35–S36).

```python
from collections import deque


class RingQueue:
    def __init__(self, cap: int = 4) -> None:
        self.cap = cap
        self.data = [0] * cap
        self.front = 0
        self.size = 0

    def enqueue(self, x: int) -> bool:
        if self.size == self.cap:
            return False
        self.data[(self.front + self.size) % self.cap] = x
        self.size += 1
        return True

    def dequeue(self):
        if self.size == 0:
            return False, None
        val = self.data[self.front]
        self.front = (self.front + 1) % self.cap
        self.size -= 1
        return True, val

    def logical(self):
        return [self.data[(self.front + k) % self.cap] for k in range(self.size)]


def next_greater(arr, strict_lt: bool = True):
    ans = [None] * len(arr)
    st = []
    for i, val in enumerate(arr):
        while st and (arr[st[-1]] < val if strict_lt else arr[st[-1]] <= val):
            ans[st.pop()] = val
        st.append(i)
    return ans


def sliding_window_max(arr, k: int):
    dq = deque()
    out = []
    for i, val in enumerate(arr):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and arr[dq[-1]] <= val:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(arr[dq[0]])
    return out


def zero_one_bfs(n: int, edges, start: int):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = [10**9] * n
    dist[start] = 0
    dq = deque([start])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[v] > dist[u] + w:
                dist[v] = dist[u] + w
                if w == 0:
                    dq.appendleft(v)
                else:
                    dq.append(v)
    return dist


# 1. Circular ring queue wraparound trace (S27)
rq = RingQueue(4)
for v in (10, 20, 30, 40):
    rq.enqueue(v)
_, r1 = rq.dequeue()
_, r2 = rq.dequeue()
rq.enqueue(50)
rq.enqueue(60)
full_ok = rq.enqueue(70)
print(f"ring removed={r1},{r2} phys={rq.data} front={rq.front} size={rq.size} logical={rq.logical()} full_ok={full_ok}")

# 2. Monotonic stack Next Greater Value & Sliding-Window Max (S20, S30)
print("nge [2,1,2,3]:", next_greater([2, 1, 2, 3]))
print("nge [2,2,3] strict(<):", next_greater([2, 2, 3], True), "buggy(<=):", next_greater([2, 2, 3], False))
print("swm [4,2,2,5,1] k=3:", sliding_window_max([4, 2, 2, 5, 1], 3))

# 3. 0-1 BFS on S=0, A=1, B=2, T=3 (S36)
edges_01 = [(0, 1, 1), (0, 2, 0), (2, 1, 0), (1, 3, 1)]
d = zero_one_bfs(4, edges_01, 0)
print(f"0-1 BFS S={d[0]} A={d[1]} B={d[2]} T={d[3]}")
# ring removed=10,20 phys=[50, 60, 30, 40] front=2 size=4 logical=[30, 40, 50, 60] full_ok=False
# nge [2,1,2,3]: [3, 2, 3, None]
# nge [2,2,3] strict(<): [3, 3, None] buggy(<=): [2, 3, None]
# swm [4,2,2,5,1] k=3: [4, 5, 5]
# 0-1 BFS S=0 A=0 B=0 T=1
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **`pop()` của STL không trả về giá trị.** Cả `std::stack::pop()` lẫn `std::queue::pop()` đều trả về `void`; phải đọc `top()` / `front()` trước sau khi kiểm tra `!empty()` (S10, S33).
- **Biến `front` của hàng đợi vòng không cần đặt lại về `0` khi `size` về `0`.** Mọi chỉ số `0 <= front < capacity` đi với `size == 0` đều thỏa bất biến rỗng (S26).
- **Bài toán Giá trị lớn hơn tiếp theo dùng `<` nghiêm ngặt, không dùng `<=`.** Dùng `<=` sẽ gán nhầm một phần tử bằng nhau đứng sau làm giá trị lớn hơn tiếp theo (S20–S21).
- **Bài toán Cực đại cửa sổ trượt lại dùng `<=` ở cuối deque.** Xóa phần tử bằng nhau cũ hơn là an toàn vì chỉ số mới hơn có cùng giá trị và hết hạn muộn hơn (S30).
- **Xóa phần tử cuối cùng trong hàng đợi liên kết phải gán lại `tail = nullptr`.** Quên dòng `if (!head) tail = nullptr;` sẽ để lại con trỏ treo `tail` và làm hỏng lần `enqueue` kế tiếp (S32).
- **0–1 BFS không thể dùng cơ chế "đánh dấu đã thăm ngay lần enqueue đầu tiên".** Một đỉnh tới được qua cạnh trọng số 1 có thể được cải thiện sau qua cạnh trọng số 0 (`push_front`) (S36).
- **$O(1)$ khấu trừ không phải $O(1)$ xấu nhất cho mỗi lần gọi.** Một lần `dequeue` đơn lẻ trong hàng đợi hai ngăn xếp vẫn có thể mất thời gian $\Theta(n)$ khi chuyển dữ liệu (S38).

## Tóm tắt

- **Ngăn xếp (LIFO)** và **hàng đợi (FIFO)** được định nghĩa bởi thứ tự lấy ra và giao ước tường minh: kiểm tra biên trước khi đọc/ghi, và giữ nguyên container cùng biến `out` khi thất bại (S4–S9).
- Ngăn xếp giải quyết **kiểm tra ngoặc** ($O(n)$), **rollback theo checkpoint**, **mô phỏng ngăn xếp lời gọi**, và **ngăn xếp đơn điệu** cho tổng công việc $O(n)$ nhờ đếm số lần đẩy/lấy (S13–S21).
- **Bộ đệm vòng** tránh dịch mảng $O(n^2)$ bằng chỉ số `data[(front + k) % cap]` (S23–S29); **deque** mở rộng thao tác hai đầu để tìm **cực đại cửa sổ trượt** trong $O(n)$ (S30).
- **Ngăn xếp/hàng đợi liên kết** cho thao tác $O(1)$ không giới hạn dung lượng khi quản lý đúng quyền sở hữu `head`/`tail` và dọn bộ nhớ khi tắt (S18, S31–S32).
- **BFS không trọng số** dùng hàng đợi FIFO và đánh dấu khi đưa vào, còn **0–1 BFS** dùng deque (`push_front` với trọng số 0, `push_back` với trọng số 1) kèm nới lỏng cạnh (S35–S36).
- **Hàng đợi làm từ hai ngăn xếp** đạt chi phí khấu trừ $O(1)$ cho mỗi thao tác qua $\Phi = 2 \cdot |in|$, minh họa rõ ràng sự khác biệt giữa cận khấu trừ của chuỗi thao tác và độ trễ từng lần gọi (S37–S38).

## Câu hỏi ôn tập

1. Cho chuỗi thao tác `push(7), push(-1), push(9), peek, pop, pop, pop, pop` (dung lượng 4), hãy nêu trạng thái trả về, giá trị và kích thước ngăn xếp sau mỗi bước.
2. Vì sao `std::stack` tách `top()` khỏi `pop()`, và chuyện gì xảy ra nếu gọi `top()` trên ngăn xếp rỗng?
3. Truy vết `([)]` và `((` trên bộ kiểm tra ngoặc và phân biệt hai nguyên nhân gây lỗi.
4. Trong bài toán Giá trị lớn hơn tiếp theo, truy vết `[2, 2, 3]` và chỉ ra lỗi nếu đổi `a[st.top()] < a[i]` thành `<=`.
5. Vì sao một hàng đợi vòng với `front = 3` và `size = 1` (dung lượng 4) lại đặt phần tử chèn tiếp theo vào chỉ số `0`, và vì sao `front` không cần đặt lại về `0` khi hàng đợi rỗng?
6. Giải thích vì sao bài toán cực đại cửa sổ trượt lại xóa các giá trị **bằng nhau** cũ hơn (`a[q.back()] <= a[i]`) ở cuối deque, và chứng minh độ phức tạp $O(n)$.
7. Điều gì xảy ra ở lần `enqueue` kế tiếp trên hàng đợi liên kết nếu `dequeue` xóa nút duy nhất mà không gán `tail = nullptr`?
8. Phân tích sự đối lập giữa việc BFS không trọng số đánh dấu đã phát hiện **khi enqueue** với việc 0–1 BFS không được khóa đỉnh ở lần enqueue đầu tiên (dùng `S->A(1), S->B(0), B->A(0), A->T(1)`).
9. Dùng $\Phi = 2 \cdot |in|$, hãy kiểm chứng chi phí khấu trừ của `enqueue` và của một lần `dequeue` có chuyển $k$ phần tử trong hàng đợi hai ngăn xếp. $O(1)$ khấu trừ có bảo đảm độ trễ hằng số cho mọi lần gọi đơn lẻ không?

> [!question]- Đáp án ngắn
> 1. `push(7)` $\to$ true, size 1; `push(-1)` $\to$ true, size 2; `push(9)` $\to$ true, size 3; `peek` $\to$ true, `9`, size 3; `pop` $\to$ true, `9`, size 2; `pop` $\to$ true, `-1`, size 1; `pop` $\to$ true, `7`, size 0; `pop` cuối $\to$ false, `out` không đổi, size 0 (S11–S12).
> 2. Để tránh làm mất phần tử nếu việc sao chép khi trả về ném ngoại lệ; gọi `top()` trên `std::stack` rỗng là hành vi không xác định (S10).
> 3. `([)]` lỗi ngay khi đang duyệt tại chỉ số `2` vì `)` không khớp với dấu mở `[` ở đỉnh (dấu đóng không khớp); `((` lỗi ở cuối chuỗi vì vẫn còn dấu mở chưa đóng trên ngăn xếp (dấu mở chưa kết thúc) (S14–S16).
> 4. Với `<`, `[2, 2, 3]` giữ cả `0` và `1` tới khi `3` xuất hiện, cho `[3, 3, NONE]`. Với `<=`, chỉ số `1` (`2`) xóa sớm chỉ số `0` (`2`), báo nhầm `2` là giá trị lớn hơn hẳn tiếp theo cho chỉ số `0` (S20–S21).
> 5. `(3 + 1) % 4 = 0`. Khi `size == 0`, không có phần tử logic nào, nên mọi `0 <= front < 4` đều thỏa bất biến (S24–S26).
> 6. Chỉ số mới `i` có giá trị bằng nhưng tồn tại trong các cửa sổ tương lai lâu hơn, nên trội hoàn toàn chỉ số cũ bằng nó; mỗi chỉ số vào và ra deque tối đa một lần, nên tổng chi phí là $O(n)$ (S30).
> 7. `tail` trở thành con trỏ treo trỏ vào vùng nhớ đã giải phóng; lần `enqueue` kế tiếp truy cập `tail->next` (hành vi không xác định / hỏng heap) và không cập nhật được `head` (S32).
> 8. Trong BFS không trọng số, lần phát hiện đầu đã tối ưu và đánh dấu khi enqueue giúp tránh lặp phần tử chờ. Trong 0–1 BFS, `A` ban đầu đạt tới qua `S->A(1)` với chi phí 1 và sau đó được cải thiện qua `S->B(0)->A(0)` xuống 0; khóa `A` ở lần enqueue đầu sẽ chặn mất bước nới lỏng này (S35–S36).
> 9. `Enqueue`: $1 + 2 = 3$. `Dequeue` chuyển $k$ phần tử: $(2k + 1) - 2k = 1$. Không — một lần `dequeue` chuyển $k$ phần tử vẫn chịu độ trễ trường hợp xấu nhất là $\Theta(k)$ (S38).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic9_Updated.pdf` (*Topic 9: Stacks and queues*, slides 1–42), CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy và §7 Tài liệu tham khảo (riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — phần bộ nhớ động, cấu trúc dữ liệu liên kết và nền tảng STL container.
- Walter Savitch, *Absolute C++*, tái bản lần 6, Addison-Wesley — phần con trỏ, danh sách liên kết, ngăn xếp và hàng đợi.

Bài trước: [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Chủ đề 8]] · Môn học: [[vi/Courses/CS160/index|CS160]]
