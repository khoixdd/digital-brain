---
title: "Bài 9 — Ngăn xếp và Hàng đợi (Stack and Queue)"
note_id: cs160-lecture-9
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "9"
order: 90
sources:
  - "CS160_Week9.pdf (slides 1–14)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory and abstract data types); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "1a16cf218cce"
tags: [cs160, stack, queue, lifo, fifo, linked-list, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week9.pdf` (slide 1–14). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, sơ đồ con trỏ, so sánh độ phức tạp thời gian/không gian và mã nguồn C++17 / Python đã kiểm chứng được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Bài 8]]: danh sách liên kết (đơn, kép và vòng), con trỏ đầu/cuối và cơ chế chèn/xóa nút.

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 9 đề cập đến **Stack & Queue** (được ghép theo tiêu đề với `CS160_Week9.pdf`, slide 1–14; phép ghép này suy ra từ tiêu đề *Week 9: Stack & Queue*) (S1). Tiếp nối phần danh sách liên kết từ [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Bài 8]], bài giảng giới thiệu hai cấu trúc trừu tượng tuyến tính bị giới hạn đầu truy cập — **Ngăn xếp (Stack)** và **Hàng đợi (Queue)** — đồng thời phân tích cách cài đặt cả hai gọn gàng và hiệu quả trong C++ bằng danh sách liên kết đơn và trừu tượng hóa dữ liệu với `struct` (S2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phân biệt thứ tự **LIFO** (Last In, First Out — vào sau ra trước) của ngăn xếp với thứ tự **FIFO** (First In, First Out — vào trước ra trước) của hàng đợi, và lần vết các thao tác `push`, `pop`, `enqueue`, `dequeue` (S3–S4, S9–S10);
- giải thích vì sao danh sách liên kết đơn cài đặt ngăn xếp ở **đầu danh sách (`pStack`)** thay vì ở cuối, và vì sao không cần dùng danh sách liên kết kép (S5–S7);
- giải thích vì sao danh sách liên kết đơn cài đặt hàng đợi bằng cách thêm ở **cuối (`rear`/tail)** và lấy ra ở **đầu (`front`/head)** thay vì chiều ngược lại (S11–S14);
- đóng gói trạng thái và thao tác của ngăn xếp, hàng đợi trong các kiểu `struct` của C++ (`Stack` và `Queue`) cũng như qua giao diện hàm tự do (S5, S8, S11–S12);
- đối chiếu cài đặt bằng danh sách liên kết với ngăn xếp dùng mảng kích thước cố định và hàng đợi vòng (circular queue), đồng thời xử lý các trường hợp biên như cấu trúc rỗng và xóa phần tử cuối cùng.

## 1. Ngăn xếp (Stack — LIFO)

### 1.1 Trừu tượng hóa ngăn xếp và hành vi LIFO

Chúng ta đã làm việc với các danh sách dữ liệu trong suốt học kỳ, và một ứng dụng phổ biến của danh sách là biểu diễn **trừu tượng hóa ngăn xếp (stack abstraction)** (S3). Khác với danh sách tổng quát cho phép chèn hoặc xóa ở vị trí bất kỳ, ngăn xếp chỉ cho phép thêm và lấy dữ liệu ở **duy nhất một đầu**, gọi là **đỉnh (`top`)** (S3):

- **`push(x)`**: thêm phần tử `x` vào **đỉnh** ngăn xếp (S3–S4).
- **`pop()`**: lấy giá trị và xóa phần tử ở **đỉnh** khỏi ngăn xếp (S3–S4).

Vì mọi thao tác thêm và xóa đều diễn ra ở cùng một đầu, các phần tử vào và ra theo thứ tự **Last In, First Out (LIFO)** — phần tử được đẩy vào sau cùng luôn là phần tử được lấy ra đầu tiên (S3–S4). Slide 4 minh họa một ngăn xếp chứa `1` (ở đáy), `2`, `3` và `4` (ở đỉnh), với cả hai mũi tên `push()` và `pop()` đều tác động ở phía đỉnh (S4):

```mermaid
flowchart LR
  subgraph Stack["Stack (LIFO): top-only access"]
    direction TB
    Top["push(x) enters top / pop() leaves top"] --> N4["4 (top)"]
    N4 --> N3["3"]
    N3 --> N2["2"]
    N2 --> N1["1 (bottom)"]
  end
```

> [!note] Bổ sung (Supplementary) — Liên hệ thực tế và call stack
> Hãy hình dung chồng đĩa trong nhà ăn hoặc lịch sử nút **Back** trên trình duyệt web: bạn đặt chiếc đĩa mới lên trên cùng và nhấc chiếc ở trên cùng ra trước; tương tự, chính chương trình C++ của bạn dùng **ngăn xếp lời gọi hàm (call stack)**, trong đó mỗi lời gọi hàm đẩy một stack frame vào đỉnh và mỗi lệnh `return` lấy frame gần nhất ra.

### 1.2 Ngăn xếp dùng danh sách liên kết đơn

Trong C++, một ngăn xếp dùng danh sách liên kết có thể được biểu diễn đơn giản bằng một con trỏ trỏ tới nút đỉnh (S5):

```cpp
Node* pStack;
```

Các thao tác dạng hàm thủ tục được khai báo trên Slide 5 gồm (S5):

```cpp
void push(Node* &pStack, int x);
bool pop(Node* &pStack, int& x);
bool isEmpty(Node* pStack);
```

Lưu ý quy tắc truyền tham số (S5):

- `push` và `pop` nhận `Node* &pStack` theo **tham chiếu** vì cả hai thao tác đều làm thay đổi nút nào đang là đỉnh ngăn xếp (kể cả chuyển đổi qua lại giữa `nullptr` và một `Node*` hợp lệ).
- `pop` trả về `bool` cho biết có phần tử để lấy hay không (`true` nếu thành công, `false` nếu ngăn xếp rỗng) và ghi số nguyên vừa lấy vào tham số đầu ra kiểu tham chiếu `int& x`.
- `isEmpty` chỉ kiểm tra `pStack` mà không sửa con trỏ, nên truyền tham trị `Node* pStack` là đủ.

Cài đặt `push` và `pop` trên danh sách liên kết đơn cho ra các thuật toán rất gọn (S6):

- **`push(pStack, x)`** giống hệt thao tác **thêm nút vào đầu (head)** của danh sách liên kết đơn (S6).
- **`pop(pStack, x)`** giống hệt thao tác **xóa nút ở đầu (head)** của danh sách liên kết đơn (S6).

**Vì sao không thêm và xóa ở cuối (tail) thay thế?** (S6–S7)

- Đẩy phần tử vào cuối danh sách sẽ dễ và hiệu quả ngang với đẩy ở đầu **nếu và chỉ nếu (`iff`)** ta duy trì thêm một con trỏ `tail` (S7).
- Tuy nhiên, **lấy phần tử ở cuối (`pop` ở tail)** sẽ **bắt buộc** phải duyệt từ đầu danh sách tới nút `(tail - 1)` để cập nhật con trỏ `next` của nó thành `nullptr` — **bất kể** có lưu con trỏ `tail` hay không (S7).
- Dùng **danh sách liên kết kép *không phải* là lời giải** (S7): dù con trỏ `prev` giúp lùi từ `tail` trong thời gian $O(1)$, nó làm tăng bộ nhớ con trỏ cho mỗi nút và thêm thao tác cập nhật liên kết, trong khi danh sách liên kết đơn thao tác tại đầu danh sách đã đạt $O(1)$ cho cả `push` lẫn `pop`.

> [!tip] Bổ sung (Supplementary) — So sánh đỉnh ở head vs. đỉnh ở tail trên danh sách liên kết đơn
> Gọi $n$ là số phần tử hiện có trong ngăn xếp:
>
> | Thiết kế ngăn xếp | Chi phí `push(x)` | Chi phí `pop(x)` | Bộ nhớ phụ mỗi nút |
> | --- | --- | --- | --- |
> | Liên kết đơn, **đỉnh ở head** (`pStack`) | $O(1)$ | $O(1)$ | 1 con trỏ (`pNext`) |
> | Liên kết đơn, đỉnh ở tail (có con trỏ head + tail) | $O(1)$ | $O(n)$ (phải tìm `tail - 1`) | 1 con trỏ (`pNext`) |
> | Liên kết kép, đỉnh ở tail | $O(1)$ | $O(1)$ | 2 con trỏ (`pNext`, `pPrev`) — dư thừa |
>
> Thao tác tại đầu danh sách liên kết đơn đạt thời gian $O(1)$ tối ưu với lượng bộ nhớ tối thiểu.

### 1.3 Cài đặt ngăn xếp với trừu tượng hóa dữ liệu

Thay vì phải truyền biến `Node* pStack` rời rạc vào mọi lời gọi hàm, Slide 8 gom con trỏ trạng thái và các thao tác vào `struct Stack` trong C++ (**trừu tượng hóa dữ liệu — data abstraction**) (S8):

```cpp
struct Stack {
    Node* pStack;
    void push(int x);
    bool pop(int& x);
    bool isEmpty();
};

void Stack::push(int x) {
    //your code here
}
```

Khi `Stack` đã đóng gói `pStack`, nơi gọi chỉ cần viết `s.push(x)`, `s.pop(x)` và `s.isEmpty()` mà không phải tự truyền `pStack` ở từng lệnh gọi (S8).

> [!example] Bổ sung (Supplementary) — Lần vết chi tiết `Stack::push` và `Stack::pop`
> Giả sử `Stack s;` khởi đầu với `s.pStack = nullptr`.
> 1. `s.push(10)`: cấp phát `Node(10, nullptr)`, trỏ `s.pStack` tới nút này. Danh sách: `10 -> nullptr`.
> 2. `s.push(20)`: cấp phát `Node(20, s.pStack)`, trỏ `s.pStack` tới nút này. Danh sách: `20 -> 10 -> nullptr`.
> 3. `s.pop(x)`: lưu `temp = s.pStack` (nút `20`), gán `x = 20`, dời `s.pStack = s.pStack->pNext` (nay trỏ tới `10`), rồi `delete temp`. Trả về `true`.
> 4. `s.pop(x)`: trả về `true` với `x = 10`, để lại `s.pStack == nullptr`.
> 5. `s.pop(x)`: `isEmpty()` bằng `true`, nên trả về `false` ngay lập tức mà không giải tham chiếu `nullptr`.
>
> Lưu ý quy tắc an toàn bộ nhớ: luôn khởi tạo `pStack = nullptr` (ví dụ dùng giá trị khởi tạo mặc định `Node* pStack = nullptr;` trong C++11+ hoặc hàm `init()`/constructor) và giải phóng các nút còn lại khi kết thúc để tránh rò rỉ bộ nhớ heap. Mã nguồn chạy được đầy đủ nằm ở Mục 3.1.

## 2. Hàng đợi (Queue — FIFO)

### 2.1 Trừu tượng hóa hàng đợi và hành vi FIFO

Một ứng dụng phổ biến khác của danh sách là biểu diễn **trừu tượng hóa hàng đợi (queue abstraction)** (S9). Khác với ngăn xếp (chỉ dùng một đầu), hàng đợi tách việc thêm và lấy phần tử ra **hai đầu đối diện** (S9):

- Dữ liệu được thêm vào ở một đầu, gọi là **đuôi/cuối (`rear`)** của hàng đợi (S9–S10).
- Dữ liệu được lấy ra ở đầu còn lại, gọi là **đầu (`front`)** của hàng đợi (S9–S10).

Hai thao tác chính gồm (S10):

- **`enqueue(x)`**: thêm phần tử `x` vào **cuối (`rear`)** hàng đợi (S9–S10).
- **`dequeue()`**: lấy giá trị và xóa phần tử **đầu tiên (`front`)** khỏi hàng đợi (S9–S10).

Do đó, các phần tử vào và ra theo thứ tự **First In, First Out (FIFO)** — phần tử vào chờ sớm nhất luôn được phục vụ trước (S9–S10). Slide 10 minh họa dãy phần tử `4, 3, 2, 1` nằm trong một ống ngang, với `enqueue(x)` đi vào từ bên trái (`rear`) phía sau `4` và `dequeue()` đi ra ở bên phải (`front`) bắt đầu từ `1` (S10):

```mermaid
flowchart LR
  In["enqueue(x) at rear"] --> N4["4"] --> N3["3"] --> N2["2"] --> N1["1"] --> Out["dequeue() at front"]
```

> [!note] Bổ sung (Supplementary) — Trực giác hàng đợi trong thực tế
> Hàng người xếp hàng thanh toán, hàng đợi in tài liệu (printer spooler), hay biên duyệt của thuật toán Tìm kiếm theo chiều rộng (Breadth-First Search — BFS) đều tuân theo tính công bằng FIFO: phần tử đến trước được xử lý trước các phần tử đến sau.

### 2.2 Hàng đợi dùng danh sách liên kết và trừu tượng hóa dữ liệu

Để truy cập được cả hai đầu của hàng đợi liên kết mà không phải duyệt toàn bộ danh sách mỗi lần chèn, Slide 11 duy trì **hai con trỏ** — một cho đầu trước (`front`) và một cho đầu sau (`rear`) (S11):

```cpp
Node* qQFront, *qQRear;
```

Các thao tác hàm thủ tục trình bày trên Slide 11 gồm (S11):

```cpp
void enqueue(Node* &qQFront, Node* &qQRear, int x);
bool dequeue(Node* &qQFront, Node* &qQRear, int& x);
bool isEmpty();
```

*(Lưu ý: Trên Slide 11, `bool isEmpty();` được ghi với danh sách tham số rỗng; nếu viết dưới dạng hàm tự do bên ngoài `struct`, hàm này cần nhận `Node* qQFront` — hoặc cả `qQFront` và `qQRear` — còn bên trong `struct Queue` ở Slide 12 thì hàm không cần tham số tường minh vì đọc trực tiếp các biến thành viên.)*

Slide 12 đóng gói cả hai con trỏ cùng ba thao tác vào `struct Queue` theo trừu tượng hóa dữ liệu (S12):

```cpp
struct Queue {
    Node* qQFront, Node* qQRear;
    void enqueue(int x);
    bool dequeue(int& x);
    bool isEmpty();
};

void Queue::enqueue(int x) {
    //your code here
}
```

> [!note] Bổ sung (Supplementary) — Lưu ý cú pháp ở khai báo thành viên trên Slide 12
> Slide 12 viết `Node* qQFront, Node* qQRear;` trên cùng một dòng. Trong C++, lặp lại kiểu `Node*` sau dấu phẩy là lỗi cú pháp: cần viết `Node *qQFront, *qQRear;` (như ở Slide 11, đặt dấu `*` trước từng tên biến) hoặc khai báo thành hai dòng riêng (`Node* qQFront = nullptr; Node* qQRear = nullptr;`), vừa rõ ràng vừa tránh nhầm lẫn.

### 2.3 Lựa chọn hướng đặt `front` và `rear`

Việc cài đặt `enqueue` và `dequeue` bằng danh sách liên kết tuyến tính nhìn chung đơn giản, **nhưng** Slide 13 đặt ra một câu hỏi thiết kế then chốt (S13):

> Con trỏ **`rear`** nên trỏ tới nút đầu tiên hay nút cuối cùng? Và con trỏ **`front`** nên trỏ tới nút đầu tiên hay nút cuối cùng? Hãy vẽ sơ đồ con trỏ cho cả hai cách và quyết định cách nào duyệt ít hơn (S13).

Xét hai phương án đặt hướng trên danh sách liên kết đơn `A -> B -> C -> nullptr`:

```mermaid
flowchart LR
  subgraph Good["Option A (chosen): front = head, rear = tail"]
    direction LR
    HF["qQFront"] --> GA["A (oldest)"] --> GB["B"] --> GC["C (newest)"] --> GN["nullptr"]
    HR["qQRear"] --> GC
  end
  subgraph Bad["Option B (avoid): front = tail, rear = head"]
    direction LR
    BR["qQRear"] --> BC["C (newest)"] --> BB["B"] --> BA["A (oldest)"] --> BN["nullptr"]
    BF["qQFront"] --> BA
  end
```

Slide 14 đưa ra kết luận và lý do cụ thể (S14):

- **`enqueue`** nên thêm ở **`rear` — tức là cuối danh sách (`tail`)** (S14).
- **`dequeue`** nên xóa ở **`front` — tức là đầu danh sách (`head`)** (S14).

**Vì sao?** (S14)

1. **`enqueue`** ở đầu (`head`) hay ở cuối (`tail`, khi có con trỏ `qQRear`) đều **dễ và hiệu quả ngang nhau** ($O(1)$) (S14).
2. Tuy nhiên, **`dequeue` ở cuối (`tail`)** đòi hỏi phải duyệt từ đầu danh sách tới tận nút **`last - 1`** để gán `next` của nó thành `nullptr` và lùi `qQFront` lại một bước — còn dùng danh sách liên kết kép thì quá **dư thừa (`overkill`)** (S14).
3. May mắn thay, **`dequeue` ở đầu (`head`)** rất **đơn giản và hiệu quả** ($O(1)$): chỉ cần đọc `qQFront->data`, dời `qQFront = qQFront->pNext`, rồi giải phóng nút đầu cũ (S14).

> [!tip] Bổ sung (Supplementary) — Hai trường hợp biên quan trọng khi `front = head` và `rear = tail`
> 1. **Thêm vào hàng đợi đang rỗng (`qQFront == nullptr`):** cả `qQFront` và `qQRear` đều phải trỏ tới nút mới (`qQFront = qQRear = pNew;`). Nếu quên nhánh này và gọi thẳng `qQRear->pNext = pNew;`, chương trình sẽ giải tham chiếu `nullptr` và sập!
> 2. **Xóa phần tử cuối cùng còn lại (`qQFront` trở thành `nullptr`):** sau khi dời `qQFront = qQFront->pNext`, nếu `qQFront == nullptr`, bạn **bắt buộc phải gán `qQRear = nullptr;`**. Nếu không, `qQRear` sẽ trở thành con trỏ treo (dangling pointer) trỏ vào vùng nhớ đã giải phóng và lần `enqueue` kế tiếp sẽ làm hỏng bộ nhớ heap.

## 3. Bổ sung — Cài đặt hoàn chỉnh và ví dụ chạy được

### 3.1 `Stack` và `Queue` dùng danh sách liên kết trong C++17 (đã kiểm chứng)

> [!example] Bổ sung (Supplementary) — Mã nguồn C++17 đầy đủ cho `Stack` và `Queue` liên kết (biên dịch và chạy bằng `g++ -std=c++17`)
> Chương trình dưới đây cài đặt cả ngăn xếp hàm tự do ở Slide 5 lẫn các cấu trúc `struct Stack` / `struct Queue` từ Slide 8 và 11–14, có khởi tạo `nullptr` và đặt lại `qQRear` khi hàng đợi rỗng.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pNext;
> };
>
> // --- Procedural (free-function) Stack (S5) ---
> bool isEmpty(Node* pStack) {
>     return pStack == nullptr;
> }
>
> void push(Node*& pStack, int x) {
>     Node* pNew = new Node{x, pStack};
>     pStack = pNew;
> }
>
> bool pop(Node*& pStack, int& x) {
>     if (isEmpty(pStack)) {
>         return false;
>     }
>     Node* pTemp = pStack;
>     x = pTemp->data;
>     pStack = pStack->pNext;
>     delete pTemp;
>     return true;
> }
>
> // --- Data-Abstraction Stack (S8) ---
> struct Stack {
>     Node* pStack = nullptr;
>
>     bool isEmpty() const {
>         return pStack == nullptr;
>     }
>
>     void push(int x);
>     bool pop(int& x);
>
>     void clear() {
>         int dummy;
>         while (pop(dummy)) {}
>     }
> };
>
> void Stack::push(int x) {
>     Node* pNew = new Node{x, pStack};
>     pStack = pNew;
> }
>
> bool Stack::pop(int& x) {
>     if (isEmpty()) {
>         return false;
>     }
>     Node* pTemp = pStack;
>     x = pTemp->data;
>     pStack = pStack->pNext;
>     delete pTemp;
>     return true;
> }
>
> // --- Data-Abstraction Queue (S11-S14) ---
> struct Queue {
>     Node* qQFront = nullptr;
>     Node* qQRear = nullptr;
>
>     bool isEmpty() const {
>         return qQFront == nullptr;
>     }
>
>     void enqueue(int x);
>     bool dequeue(int& x);
>
>     void clear() {
>         int dummy;
>         while (dequeue(dummy)) {}
>     }
> };
>
> void Queue::enqueue(int x) {
>     Node* pNew = new Node{x, nullptr};
>     if (isEmpty()) {
>         qQFront = qQRear = pNew;
>     } else {
>         qQRear->pNext = pNew;
>         qQRear = pNew;
>     }
> }
>
> bool Queue::dequeue(int& x) {
>     if (isEmpty()) {
>         return false;
>     }
>     Node* pTemp = qQFront;
>     x = pTemp->data;
>     qQFront = qQFront->pNext;
>     if (qQFront == nullptr) {
>         qQRear = nullptr;  // keep rear consistent when queue becomes empty
>     }
>     delete pTemp;
>     return true;
> }
>
> int main() {
>     Node* pStack = nullptr;
>     for (int v : {1, 2, 3, 4}) {
>         push(pStack, v);
>     }
>     cout << "Free-function Stack pop order:";
>     int val = 0;
>     while (pop(pStack, val)) {
>         cout << ' ' << val;
>     }
>     cout << "\nPop on empty stack: " << boolalpha << pop(pStack, val) << '\n';
>
>     Stack st;
>     st.push(10);
>     st.push(20);
>     st.push(30);
>     cout << "Struct Stack pop order:";
>     while (st.pop(val)) {
>         cout << ' ' << val;
>     }
>     cout << '\n';
>
>     Queue q;
>     for (int v : {1, 2, 3, 4}) {
>         q.enqueue(v);
>     }
>     cout << "Struct Queue dequeue order:";
>     while (q.dequeue(val)) {
>         cout << ' ' << val;
>     }
>     cout << "\nQueue empty after drain: " << q.isEmpty()
>          << ", qQRear is null: " << (q.qQRear == nullptr) << '\n';
>
>     // Re-enqueue after full drain to confirm qQRear reset worked
>     q.enqueue(99);
>     q.dequeue(val);
>     cout << "Re-enqueued and dequeued: " << val << '\n';
>     return 0;
> }
> ```
>
> Kết quả đã kiểm chứng (`g++ -std=c++17 -Wall -Wextra -Werror`):
> ```text
> Free-function Stack pop order: 4 3 2 1
> Pop on empty stack: false
> Struct Stack pop order: 30 20 10
> Struct Queue dequeue order: 1 2 3 4
> Queue empty after drain: true, qQRear is null: true
> Re-enqueued and dequeued: 99
> ```

### 3.2 `Stack` dùng mảng và `Queue` mảng vòng trong C++17 (đã kiểm chứng)

> [!note] Bổ sung (Supplementary) — Ngăn xếp và hàng đợi dùng mảng vs. danh sách liên kết
> Dù `CS160_Week9.pdf` cài đặt ngăn xếp và hàng đợi bằng danh sách liên kết đơn, cả hai cũng có thể được xây dựng trên mảng kích thước cố định (hoặc `std::vector`). Gọi $C$ là sức chứa cố định:
>
> - **Ngăn xếp dùng mảng (`ArrayStack`):** dùng chỉ số `topIdx` khởi đầu bằng `-1`. `push(x)` ghi `data[++topIdx] = x` trong $O(1)$, còn `pop(x)` đọc `data[topIdx--]` trong $O(1)$, trả về `false` khi đầy (`isFull()`, `topIdx == C - 1`) hoặc rỗng (`isEmpty()`, `topIdx == -1`).
> - **Hàng đợi mảng vòng (`CircularQueue`):** nếu dịch trái toàn bộ phần tử mỗi lần `dequeue` sẽ tốn $O(n)$, còn nếu chỉ tăng `rearIdx` mà không quay vòng thì sẽ lãng phí các ô trống phía trước `frontIdx`. Thay vào đó, ta cho chỉ số quay vòng theo modulo $C$ (**bộ đệm vòng — ring buffer**):
>
> $$
> \text{next}(i) = (i + 1) \bmod C
> $$
>
> Lưu thêm biến đếm `count` giúp phân biệt rạch ròi trạng thái rỗng (`count == 0`) với trạng thái đầy (`count == C`) trong khi vẫn giữ cả `enqueue` lẫn `dequeue` ở $O(1)$.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct ArrayStack {
>     static constexpr int CAP = 5;
>     int data[CAP]{};
>     int topIdx = -1;
>
>     bool isEmpty() const { return topIdx == -1; }
>     bool isFull() const { return topIdx == CAP - 1; }
>
>     bool push(int x) {
>         if (isFull()) return false;
>         data[++topIdx] = x;
>         return true;
>     }
>
>     bool pop(int& x) {
>         if (isEmpty()) return false;
>         x = data[topIdx--];
>         return true;
>     }
> };
>
> struct CircularQueue {
>     static constexpr int CAP = 4;
>     int data[CAP]{};
>     int frontIdx = 0;
>     int rearIdx = 0;
>     int count = 0;
>
>     bool isEmpty() const { return count == 0; }
>     bool isFull() const { return count == CAP; }
>
>     bool enqueue(int x) {
>         if (isFull()) return false;
>         data[rearIdx] = x;
>         rearIdx = (rearIdx + 1) % CAP;
>         ++count;
>         return true;
>     }
>
>     bool dequeue(int& x) {
>         if (isEmpty()) return false;
>         x = data[frontIdx];
>         frontIdx = (frontIdx + 1) % CAP;
>         --count;
>         return true;
>     }
> };
>
> int main() {
>     ArrayStack st;
>     for (int v : {10, 20, 30, 40, 50, 60}) {
>         cout << "push(" << v << ") -> " << boolalpha << st.push(v) << '\n';
>     }
>     int x = 0;
>     cout << "ArrayStack pops:";
>     while (st.pop(x)) cout << ' ' << x;
>     cout << '\n';
>
>     CircularQueue q;
>     q.enqueue(1);
>     q.enqueue(2);
>     q.enqueue(3);
>     q.dequeue(x);
>     cout << "Dequeued first: " << x << '\n';
>     q.enqueue(4);
>     q.enqueue(5);  // wraps around to slot 0!
>     cout << "Full after wrap-around: " << q.isFull()
>          << ", extra enqueue(6): " << q.enqueue(6) << '\n';
>     cout << "Remaining FIFO order:";
>     while (q.dequeue(x)) cout << ' ' << x;
>     cout << '\n';
>     return 0;
> }
> ```
>
> Kết quả đã kiểm chứng (`g++ -std=c++17 -Wall -Wextra -Werror`):
> ```text
> push(10) -> true
> push(20) -> true
> push(30) -> true
> push(40) -> true
> push(50) -> true
> push(60) -> false
> ArrayStack pops: 50 40 30 20 10
> Dequeued first: 1
> Full after wrap-around: true, extra enqueue(6): false
> Remaining FIFO order: 2 3 4 5
> ```
>
> **Đánh đổi:** cài đặt bằng mảng có tính cục bộ bộ nhớ (cache locality) tốt hơn và không tốn chi phí con trỏ trên mỗi nút, trong khi cài đặt bằng danh sách liên kết mở rộng động mà không bị giới hạn bởi sức chứa cố định lúc biên dịch.

### 3.3 Mô phỏng Python: LIFO, FIFO, kiểm tra ngoặc cân bằng và BFS

> [!example] Bổ sung (Supplementary) — Mô phỏng Python chạy được (LIFO, FIFO, khớp ngoặc và BFS)
> Đoạn mã dưới đây mô phỏng trực tiếp ngăn xếp liên kết LIFO và hàng đợi liên kết FIFO, sau đó ứng dụng ngăn xếp LIFO vào **kiểm tra dấu ngoặc cân bằng** (`is_balanced`) và hàng đợi FIFO vào **Tìm kiếm theo chiều rộng** (`bfs_order`).
>
> ```python
> from collections import deque
>
>
> class LinkedStack:
>     def __init__(self):
>         self.top = None  # tuple (value, next_node)
>
>     def is_empty(self):
>         return self.top is None
>
>     def push(self, x):
>         self.top = (x, self.top)  # add at head in O(1)
>
>     def pop(self):
>         if self.is_empty():
>             return None
>         val, self.top = self.top  # remove at head in O(1)
>         return val
>
>
> class _Node:
>     def __init__(self, data):
>         self.data = data
>         self.next = None
>
>
> class LinkedQueue:
>     def __init__(self):
>         self.front = None
>         self.rear = None
>
>     def is_empty(self):
>         return self.front is None
>
>     def enqueue(self, x):
>         node = _Node(x)
>         if self.is_empty():
>             self.front = self.rear = node
>         else:
>             self.rear.next = node  # add at rear/tail in O(1)
>             self.rear = node
>
>     def dequeue(self):
>         if self.is_empty():
>             return None
>         val = self.front.data
>         self.front = self.front.next  # remove at front/head in O(1)
>         if self.front is None:
>             self.rear = None
>         return val
>
>
> def is_balanced(expr):
>     pairs = {")": "(", "]": "[", "}": "{"}
>     st = LinkedStack()
>     for ch in expr:
>         if ch in "([{":
>             st.push(ch)
>         elif ch in pairs:
>             if st.is_empty() or st.pop() != pairs[ch]:
>                 return False
>     return st.is_empty()
>
>
> def bfs_order(graph, start):
>     visited = {start}
>     q = deque([start])  # stdlib FIFO queue
>     order = []
>     while q:
>         u = q.popleft()
>         order.append(u)
>         for v in graph[u]:
>             if v not in visited:
>                 visited.add(v)
>                 q.append(v)
>     return order
>
>
> st = LinkedStack()
> for v in [1, 2, 3, 4]:
>     st.push(v)
> pops = []
> while not st.is_empty():
>     pops.append(st.pop())
> print("LIFO stack pops:", pops)
>
> q = LinkedQueue()
> for v in [1, 2, 3, 4]:
>     q.enqueue(v)
> deqs = []
> while not q.is_empty():
>     deqs.append(q.dequeue())
> print("FIFO queue dequeues:", deqs)
>
> print("Balanced '{[()]}':", is_balanced("{[()]}"))
> print("Balanced '([)]':", is_balanced("([)]"))
>
> graph = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"], "D": [], "E": [], "F": []}
> print("BFS from A:", bfs_order(graph, "A"))
> # LIFO stack pops: [4, 3, 2, 1]
> # FIFO queue dequeues: [1, 2, 3, 4]
> # Balanced '{[()]}': True
> # Balanced '([)]': False
> # BFS from A: ['A', 'B', 'C', 'D', 'E', 'F']
> ```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **LIFO vs. FIFO.** Ngăn xếp thêm và xóa ở **cùng một** đầu (`top`, vào sau ra trước), trong khi hàng đợi thêm ở **`rear`** và xóa ở **`front`** (vào trước ra trước) (S3–S4, S9–S10).
- **Giữ thêm con trỏ `tail` KHÔNG làm `pop` ở cuối danh sách liên kết đơn thành $O(1)$.** Đẩy ở cuối đạt $O(1)$ khi có con trỏ `tail`, nhưng xóa ở cuối vẫn cần tìm nút `(tail - 1)`, buộc phải duyệt $O(n)$ từ đầu danh sách (S7).
- **Đừng vội dùng danh sách liên kết kép khi danh sách liên kết đơn đã đạt $O(1)$.** Cả ngăn xếp (chỉ ở `head`) và hàng đợi (`front = head`, `rear = tail`) đều đạt $O(1)$ cho thêm và xóa trên danh sách liên kết đơn; thêm con trỏ `prev` là chi phí dư thừa ("not the answer" / "overkill") (S7, S14).
- **Tham chiếu trong hàm tự do vs. phương thức `struct`.** Hàm tự do cần `Node* &pStack` hoặc `Node* &qQFront, Node* &qQRear` để thay đổi con trỏ còn hiệu lực ở hàm gọi, còn phương thức trong `struct Stack` / `struct Queue` sửa trực tiếp `this->pStack` hoặc `this->qQFront, this->qQRear` (S5, S8, S11–S12).
- **Quên đặt lại `qQRear = nullptr` khi lấy nút cuối cùng khỏi hàng đợi.** Nếu `qQFront` thành `nullptr` sau `dequeue` mà `qQRear` không được đặt về `nullptr`, `qQRear` vẫn trỏ tới vùng nhớ đã giải phóng và lần `enqueue` sau sẽ gây lỗi.
- **Khai báo hai con trỏ trên cùng một dòng trong C++.** `Node* qQFront, *qQRear;` (S11) khai báo đúng hai con trỏ, còn `Node* qQFront, Node* qQRear;` (S12) là lỗi gõ cú pháp; đặt mỗi con trỏ trên một dòng (`Node* qQFront = nullptr;` và `Node* qQRear = nullptr;`) vừa hợp lệ vừa rõ ràng.

## Tóm tắt

- **Ngăn xếp (`Stack`)** là cấu trúc trừu tượng **LIFO** với `push(x)` và `pop()` chỉ tác động tại đỉnh `top` (S3–S4).
- Cài đặt trên danh sách liên kết đơn (`Node* pStack`), `push` chính là **thêm ở đầu (`head`)** và `pop` chính là **xóa ở đầu (`head`)**, đều tốn $O(1)$; thao tác ở cuối danh sách sẽ ép mọi lần `pop` phải duyệt $O(n)$ tới `(tail - 1)`, và không cần đến danh sách liên kết kép (S5–S7).
- **Hàng đợi (`Queue`)** là cấu trúc trừu tượng **FIFO** với `enqueue(x)` ở cuối (`rear`) và `dequeue()` ở đầu (`front`) (S9–S10).
- Cài đặt trên danh sách liên kết đơn với `qQFront` và `qQRear`, `enqueue` thêm vào **cuối (`qQRear` / tail)** và `dequeue` xóa ở **đầu (`qQFront` / head)** trong $O(1)$ mà không cần duyệt ngược hay dùng danh sách liên kết kép (S11–S14).
- Gom con trỏ và thao tác vào `struct Stack` và `struct Queue` mang lại **trừu tượng hóa dữ liệu** sạch sẽ (S8, S12), trong khi ngăn xếp mảng và hàng đợi mảng vòng là phương án thay thế thân thiện với bộ nhớ đệm khi biết trước dung lượng tối đa.

## Câu hỏi ôn tập

1. Cho một ngăn xếp ban đầu rỗng, các giá trị nào được in ra nếu ta thực hiện lần lượt `push(1)`, `push(2)`, `pop()`, `push(3)`, `push(4)`, `pop()`, `pop()`, `pop()`?
2. Cho một hàng đợi ban đầu rỗng, các giá trị nào được in ra nếu ta thực hiện lần lượt `enqueue(1)`, `enqueue(2)`, `dequeue()`, `enqueue(3)`, `enqueue(4)`, `dequeue()`, `dequeue()`, `dequeue()`?
3. Vì sao Slide 5 khai báo `void push(Node* &pStack, int x);` có tham chiếu `&` ở `pStack`, trong khi `bool isEmpty(Node* pStack);` không cần `&`?
4. Giả sử bạn giữ cả hai con trỏ `head` và `tail` trên một danh sách liên kết đơn rồi thử cài đặt ngăn xếp bằng cách đẩy và lấy ở `tail`. Thao tác nào tốn $O(1)$, thao tác nào tốn $O(n)$, và vì sao?
5. Vì sao dùng danh sách liên kết kép lại được nhận xét là "không phải lời giải" (*not the answer*) cho ngăn xếp (S7) và "quá mức cần thiết" (*overkill*) cho hàng đợi (S14)?
6. Trong `struct Queue`, vì sao `enqueue` nên thêm ở `qQRear` (tail) và `dequeue` nên xóa ở `qQFront` (head) thay vì ngược lại (`front = tail`, `rear = head`)?
7. Lỗi gì xảy ra trong hàng đợi liên kết nếu `dequeue` xóa **nút duy nhất** của hàng đợi mà không cập nhật `qQRear`?
8. Vì sao hàng đợi mảng đơn giản dùng phép quay vòng modulo `(idx + 1) % CAP` thay vì dịch trái các phần tử sau mỗi lần `dequeue`?

> [!question]- Đáp án ngắn
> 1. `2, 4, 3, 1` (LIFO: `push(1), push(2)` rồi `pop()` lấy `2`; `push(3), push(4)` rồi ba lần `pop()` lấy `4, 3, 1`) (S3–S4).
> 2. `1, 2, 3, 4` (FIFO: mỗi lần `dequeue()` đều lấy phần tử cũ nhất đang chờ trong hàng đợi) (S9–S10).
> 3. `push` làm thay đổi nút mà `pStack` trỏ tới ở hàm gọi nên cần `Node*&`; `isEmpty` chỉ đọc xem `pStack == nullptr` hay không nên truyền tham trị là đủ (S5).
> 4. `push` ở `tail` tốn $O(1)$ vì `tail` trỏ thẳng tới nút cuối; `pop` ở `tail` tốn $O(n)$ vì danh sách liên kết đơn không thể lùi từ `tail` về `(tail - 1)` nếu không duyệt từ `head` (S7).
> 5. Vì danh sách liên kết đơn đã đạt $O(1)$ cho `push`/`pop` ở đầu đối với ngăn xếp và $O(1)$ cho `enqueue` ở cuối + `dequeue` ở đầu đối với hàng đợi, nên lưu và cập nhật con trỏ `prev` vừa tốn bộ nhớ vừa thừa thao tác (S7, S14).
> 6. `enqueue` ở đầu hay cuối đều là $O(1)$, nhưng `dequeue` ở cuối đòi hỏi duyệt tới `(last - 1)` trong thời gian $O(n)$; còn `dequeue` ở đầu chỉ tốn $O(1)$ (S13–S14).
> 7. `qQFront` trở thành `nullptr`, còn `qQRear` trở thành con trỏ treo vào nút vừa bị xóa; lần `enqueue` tiếp theo sẽ ghi vào vùng nhớ đã giải phóng hoặc làm `qQFront` bị đứt kết nối.
> 8. Dịch trái các phần tử còn lại mỗi lần `dequeue` tốn $O(n)$, trong khi quay vòng theo modulo giữ cả `enqueue` lẫn `dequeue` ở $O(1)$ mà không bỏ phí các ô trống ở đầu mảng.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week9.pdf` (*Week 9: Stack & Queue*, slide 1–14), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — các chương về cấp phát bộ nhớ động và kiểu dữ liệu trừu tượng (stack/queue).
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — các chương về con trỏ, danh sách liên kết, ngăn xếp và hàng đợi.

Bài trước: [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Bài 8]] · Môn học: [[vi/Courses/CS160/index|CS160]]
