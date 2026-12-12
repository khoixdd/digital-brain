---
title: Bài 9 — Ngăn xếp và Hàng đợi (Stack and Queue)
note_id: programming-and-algorithms-stack-and-queue
lang: vi
type: article
order: 90
sources:
  - "Programming: weekly slides 9 (local source) (slides 1–14)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory and abstract data types); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 64eef6861dab
tags:
  - programming-and-algorithms
  - stack
  - queue
  - lifo
  - fifo
  - linked-list
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 9 (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17 -fsanitize=address,undefined`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Danh sách liên kết cho phép chèn và xóa ở bất kỳ đâu. Nhiều bài toán lại cần **ít** tự do hơn, và nhờ thế trở nên rõ ràng hơn: nút "undo" chỉ hoàn tác hành động **cuối cùng**; máy in in tài liệu theo thứ tự chúng **được gửi tới**. Hai quy tắc này có tên riêng: **ngăn xếp (stack)** (vào sau, ra trước) và **hàng đợi (queue)** (vào trước, ra trước). Bài này định nghĩa cả hai và xây chúng trên nền danh sách liên kết đơn mà bạn đã biết, chọn đầu nào cho từng thao tác để thao tác nào cũng nhanh.

Bài giảng gồm hai phần:

1. ngăn xếp: LIFO, push và pop, xây bằng danh sách liên kết đơn (S3–S8);
2. hàng đợi: FIFO, enqueue và dequeue, xây bằng con trỏ đầu (front) và đuôi (rear) (S9–S14).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] (danh sách liên kết đơn, chèn vào đầu) và [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular|Bài 8]].

## 1. Ngăn xếp

### 1.1 LIFO: vào sau, ra trước

Một cách dùng phổ biến của danh sách là biểu diễn một **ngăn xếp** (S3). Ngăn xếp chỉ cho thêm và lấy dữ liệu ở **một đầu**, gọi là **đỉnh (top)** (S3). Bạn **push** (đẩy) dữ liệu lên đỉnh và **pop** (lấy) dữ liệu khỏi đỉnh, nên phần tử được đẩy vào cuối cùng sẽ được lấy ra đầu tiên: **Last In, First Out (LIFO)**, vào sau ra trước (S3).

Các thao tác chính (S4):

- `push(x)`: thêm phần tử x **lên đỉnh** ngăn xếp;
- `pop()`: **lấy và xóa** phần tử ở đỉnh.

```text
   push(4) ↓   ↑ pop() → 4
          | 4 |   <- top
          | 3 |
          | 2 |
          | 1 |
          +---+
```

> [!note] Bổ sung — Ngăn xếp trong đời thường
> Một chồng đĩa: bạn đặt đĩa sạch lên trên cùng và lấy đĩa trên cùng ra. Nút Back của trình duyệt và nút Undo của trình soạn thảo là các ngăn xếp: chúng trả lại trang hay hành động **gần nhất** trước.

### 1.2 Ngăn xếp xây từ danh sách liên kết đơn

Ngăn xếp chỉ là một con trỏ đầu (S5):

```cpp
Node* pStack;
```

với các thao tác (S5):

```cpp
void push(Node* &pStack, int x);
bool pop(Node* &pStack, int& x);
bool isEmpty(Node* pStack);
```

Để ý các khai báo: `push` và `pop` đổi đỉnh, nên chúng nhận `Node* &pStack`; `pop` trả về `bool` (có thành công không?) và trả giá trị ra qua tham chiếu `int& x`.

**Push = thêm vào đầu** danh sách liên kết đơn, và **pop = xóa ở đầu** (S6). Cả hai đều rất đơn giản.

**Vì sao không thêm và xóa ở cuối (đuôi)?** (S6–S7)

- Push ở đuôi cũng dễ và nhanh như ở đầu **nếu** ta giữ một con trỏ đuôi.
- Nhưng **pop** ở đuôi cần nút **đứng trước** đuôi (nút đuôi − 1), nên phải duyệt cả danh sách, **dù có hay không có** con trỏ đuôi.
- Danh sách liên kết đôi sẽ khắc phục được điều đó, nhưng nó **không phải là lời giải**: thêm một liên kết ở mỗi nút mà chẳng được gì, vì đầu danh sách đã hoạt động hoàn hảo (S7).

> [!example] Bổ sung — Push và pop, kèm lần vết
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int val;
>     Node* pNext;
> };
>
> // ---------- stack: push and pop at the head ----------
> void push(Node* &pStack, int x) {
>     Node* p = new Node{x, pStack};     // the new node points to the old top
>     pStack = p;                        // and becomes the top
> }
>
> bool pop(Node* &pStack, int& x) {
>     if (pStack == nullptr) return false;   // empty stack: nothing to pop
>     Node* old = pStack;
>     x = old->val;                      // give the value back through x
>     pStack = old->pNext;
>     delete old;
>     return true;
> }
>
> bool isEmpty(Node* pStack) {
>     return pStack == nullptr;
> }
>
> // ---------- queue: enqueue at the rear, dequeue at the front ----------
> void enqueue(Node* &qQFront, Node* &qQRear, int x) {
>     Node* p = new Node{x, nullptr};
>     if (qQRear == nullptr)             // empty queue: p is both front and rear
>         qQFront = qQRear = p;
>     else {
>         qQRear->pNext = p;
>         qQRear = p;
>     }
> }
>
> bool dequeue(Node* &qQFront, Node* &qQRear, int& x) {
>     if (qQFront == nullptr) return false;
>     Node* old = qQFront;
>     x = old->val;
>     qQFront = old->pNext;
>     if (qQFront == nullptr) qQRear = nullptr;   // the queue became empty
>     delete old;
>     return true;
> }
>
> int main() {
>     Node* pStack = nullptr;
>     for (int x : {1, 2, 3, 4}) push(pStack, x);
>     int x;
>     cout << "stack pops: ";
>     while (pop(pStack, x)) cout << x << " ";
>     cout << "| empty: " << isEmpty(pStack) << endl;
>
>     Node *qQFront = nullptr, *qQRear = nullptr;
>     for (int y : {1, 2, 3, 4}) enqueue(qQFront, qQRear, y);
>     cout << "queue dequeues: ";
>     while (dequeue(qQFront, qQRear, x)) cout << x << " ";
>     cout << endl;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> stack pops: 4 3 2 1 | empty: 1
> queue dequeues: 1 2 3 4 
> ```
>
> Cùng bốn giá trị đó đi ra khỏi ngăn xếp theo thứ tự **đảo ngược** (LIFO) và ra khỏi hàng đợi **đúng thứ tự** (FIFO). Phần hàng đợi được giải thích ở mục 2.

### 1.3 Trừu tượng hóa dữ liệu: kiểu `Stack`

Sau đó slide gom con trỏ đầu và các thao tác của nó vào một **struct**: một **kiểu** ngăn xếp (S8). Các hàm trở thành **hàm thành viên (member function)**, được khai báo bên trong struct và định nghĩa bên ngoài với `Stack::`:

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

Bên trong một hàm thành viên, `pStack` nghĩa là `pStack` **của chính ngăn xếp này**, nên nó không còn được truyền vào như tham số. Người dùng viết `s.push(10);` và `s.pop(x);` mà không cần biết bên trong là một danh sách liên kết: đó là **trừu tượng hóa dữ liệu (data abstraction)**.

> [!example]- Bổ sung — `Stack` và `Queue` dưới dạng kiểu (đã điền phần "your code here")
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int val;
>     Node* pNext;
> };
>
> struct Stack {
>     Node* pStack = nullptr;
>     void push(int x);
>     bool pop(int& x);
>     bool isEmpty();
> };
>
> void Stack::push(int x) {
>     pStack = new Node{x, pStack};
> }
>
> bool Stack::pop(int& x) {
>     if (pStack == nullptr) return false;
>     Node* old = pStack;
>     x = old->val;
>     pStack = old->pNext;
>     delete old;
>     return true;
> }
>
> bool Stack::isEmpty() {
>     return pStack == nullptr;
> }
>
> struct Queue {
>     Node *qQFront = nullptr, *qQRear = nullptr;   // the slide's "Node* a, Node* b;" does not compile
>     void enqueue(int x);
>     bool dequeue(int& x);
>     bool isEmpty();
> };
>
> void Queue::enqueue(int x) {
>     Node* p = new Node{x, nullptr};
>     if (qQRear == nullptr) qQFront = qQRear = p;
>     else { qQRear->pNext = p; qQRear = p; }
> }
>
> bool Queue::dequeue(int& x) {
>     if (qQFront == nullptr) return false;
>     Node* old = qQFront;
>     x = old->val;
>     qQFront = old->pNext;
>     if (qQFront == nullptr) qQRear = nullptr;
>     delete old;
>     return true;
> }
>
> bool Queue::isEmpty() {
>     return qQFront == nullptr;
> }
>
> int main() {
>     Stack s;
>     Queue q;
>     s.push(10); s.push(20);
>     q.enqueue(10); q.enqueue(20);
>     int x;
>     s.pop(x); cout << "stack top was " << x << endl;
>     q.dequeue(x); cout << "queue front was " << x << endl;
>     s.pop(x); q.dequeue(x);
>     cout << s.isEmpty() << q.isEmpty() << endl;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> stack top was 20
> queue front was 10
> 11
> ```
>
> `= nullptr` sau một thành viên cho nó giá trị khởi đầu, nên một `Stack` hay `Queue` mới tạo là rỗng.

## 2. Hàng đợi

### 2.1 FIFO: vào trước, ra trước

Một cách dùng phổ biến khác của danh sách là **hàng đợi** (S9). Hàng đợi thêm dữ liệu ở **một đầu, đuôi (rear)**, và lấy dữ liệu ra ở **đầu kia, phía trước (front)** (S9). Bạn **enqueue** (xếp vào) ở đuôi và **dequeue** (lấy ra) ở phía trước, nên phần tử vào đầu tiên sẽ ra đầu tiên: **First In, First Out (FIFO)**, vào trước ra trước (S9).

Các thao tác chính (S10):

- `enqueue(x)`: thêm x vào **cuối** hàng đợi;
- `dequeue()`: **lấy và xóa** phần tử **đầu tiên**.

```text
 enqueue(x) →  [ 4 ][ 3 ][ 2 ][ 1 ]  → dequeue() → 1
               rear              front
```

> [!note] Bổ sung — Hàng đợi trong đời thường
> Hàng người xếp ở quầy căng tin: người mới đứng vào cuối hàng, người ở đầu hàng được phục vụ trước. Các lệnh in và dữ liệu gõ từ bàn phím đều là hàng đợi.

### 2.2 Hàng đợi xây từ danh sách liên kết

Hàng đợi giữ **hai** con trỏ (S11):

```cpp
Node* qQFront, *qQRear;
```

```cpp
void enqueue(Node* &qQFront, Node* &qQRear, int x);
bool dequeue(Node* &qQFront, Node* &qQRear, int& x);
bool isEmpty();
```

và, với trừu tượng hóa dữ liệu, một struct `Queue` (S12):

```cpp
struct Queue {
    Node* qQFront, *qQRear;
    void enqueue(int x);
    bool dequeue(int& x);
    bool isEmpty();
};
void Queue::enqueue(int x) {
    //your code here
}
```

(Slide viết `Node* qQFront, Node* qQRear;`, không biên dịch được; trong một khai báo, kiểu chỉ được viết một lần và mỗi con trỏ có dấu `*` riêng, như ở trên.)

### 2.3 Đầu nào là phía trước?

Con trỏ đuôi nên trỏ tới nút đầu hay nút cuối? Hãy vẽ sơ đồ con trỏ cho cả hai cách và xem cách nào phải duyệt ít hơn (S13). Câu trả lời (S14):

- **enqueue ở đuôi (rear) = nút cuối** của danh sách;
- **dequeue ở phía trước (front) = nút đầu**.

**Vì sao?** (S14) Thêm một nút ở đầu nào cũng dễ như nhau, miễn là có con trỏ tới nó. Nhưng **xóa ở đuôi** cần nút "cuối − 1", nên phải duyệt danh sách (dùng danh sách liên kết đôi thì quá thừa). **Xóa ở đầu** thì đơn giản và nhanh. Vì vậy việc xóa diễn ra ở đầu danh sách, và đầu danh sách trở thành phía trước của hàng đợi.

> [!example] Bổ sung — Hai trường hợp biên của hàng đợi liên kết
> - **Enqueue vào hàng đợi rỗng**: không có nút đuôi nào để nối từ đó, nên nút mới trở thành **cả** phía trước lẫn đuôi.
> - **Dequeue nút cuối cùng**: phía trước thành `nullptr`; đuôi **cũng** phải được đặt thành `nullptr`, nếu không nó vẫn trỏ tới nút đã bị xóa.
>
> Cả hai trường hợp đều có trong code ở mục 1.2. Lần vết với enqueue 1, 2, 3 rồi dequeue hai lần:
>
> | Thao tác | Hàng đợi (front → rear) | `qQFront` | `qQRear` |
> | --- | --- | --- | --- |
> | enqueue 1 | 1 | nút 1 | nút 1 |
> | enqueue 2 | 1 2 | nút 1 | nút 2 |
> | enqueue 3 | 1 2 3 | nút 1 | nút 3 |
> | dequeue → 1 | 2 3 | nút 2 | nút 3 |
> | dequeue → 2 | 3 | nút 3 | nút 3 |

> [!question]- Tự kiểm tra
> Bắt đầu với một ngăn xếp rỗng và một hàng đợi rỗng. Thực hiện: thêm 5, thêm 8, thêm 2, lấy một, thêm 7, lấy một, lấy một. Mỗi lần lấy, ngăn xếp và hàng đợi cho ra số nào?
>
> **Đáp án.** Ngăn xếp (push/pop): lấy ra 2, rồi 7, rồi 8; còn lại 5. Hàng đợi (enqueue/dequeue): lấy ra 5, rồi 8, rồi 2; còn lại 7.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **LIFO và FIFO**: lần vết một dãy push/pop hay enqueue/dequeue xen kẽ, ghi ra những gì được lấy ra và những gì còn lại.
> - **Đầu nào, và vì sao**: push và pop của ngăn xếp ở **đầu danh sách**; enqueue của hàng đợi ở **đuôi**, dequeue ở **phía trước (đầu danh sách)**; xóa ở đuôi danh sách liên kết đơn cần nút đứng trước nó, nên phải duyệt.
> - **Viết `push`, `pop`, `enqueue`, `dequeue`** bằng danh sách liên kết đơn, kể cả các trường hợp **rỗng** (pop/dequeue khi rỗng trả về `false`; enqueue vào hàng rỗng gán cả hai con trỏ; dequeue nút cuối thì đặt lại đuôi).
> - **Vì sao có `Node* &` và `int& x`** trong khai báo hàm.
> - **Trừu tượng hóa dữ liệu**: một struct có hàm thành viên được định nghĩa dạng `Stack::push`; bên trong chúng, con trỏ thành viên được dùng trực tiếp.
> - **Ví dụ đời thường**: undo, nút back (ngăn xếp); hàng chờ, lệnh in (hàng đợi).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Đỉnh ngăn xếp là đuôi danh sách."** Nó là đầu danh sách: xóa ở đuôi cần phải duyệt (S6–S7).
- **"Phía trước của hàng đợi là chỗ ta thêm vào."** Ta thêm ở đuôi và lấy ra ở phía trước (S9, S14).
- **"Cần danh sách liên kết đôi để xóa ở đuôi."** Ta tránh hẳn việc xóa ở đuôi (S7, S14).
- **"Sau lần dequeue cuối, chỉ phía trước là null."** Đuôi cũng phải được đặt lại.
- **`Node* a, Node* b;`** không phải C++ hợp lệ; hãy viết `Node *a, *b;` (S12).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Ngăn xếp | chỉ thêm và lấy ở đỉnh: LIFO | S3–S4 |
| Thao tác ngăn xếp | `push(x)`, `pop()`, `isEmpty()` | S4–S5 |
| Ngăn xếp bằng danh sách | push = chèn vào đầu, pop = xóa ở đầu | S6 |
| Vì sao không dùng đuôi | pop ở đuôi cần nút (đuôi − 1) | S7 |
| Trừu tượng hóa dữ liệu | `struct Stack { Node* pStack; void push(int); … };` | S8, S12 |
| Hàng đợi | thêm ở đuôi, lấy ra ở phía trước: FIFO | S9–S10 |
| Con trỏ của hàng đợi | `Node *qQFront, *qQRear;` | S11 |
| Đầu nào | enqueue ở đuôi danh sách, dequeue ở đầu danh sách | S13–S14 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **stack** (ngăn xếp) | danh sách chỉ thêm và lấy phần tử ở một đầu |
| **top** (đỉnh) | đầu của ngăn xếp nơi phần tử được thêm và lấy |
| **push / pop** | đẩy lên đỉnh / lấy khỏi đỉnh |
| **LIFO** | vào sau, ra trước |
| **queue** (hàng đợi) | danh sách thêm phần tử ở đuôi và lấy ra ở phía trước |
| **front / rear** (phía trước / đuôi) | đầu nơi phần tử rời đi / nơi phần tử xếp vào |
| **enqueue / dequeue** | xếp vào đuôi / lấy ra từ phía trước |
| **FIFO** | vào trước, ra trước |
| **data abstraction** (trừu tượng hóa dữ liệu) | che giấu cách một kiểu hoạt động bên trong, chỉ cung cấp các thao tác của nó |
| **member function** (hàm thành viên) | hàm được khai báo bên trong struct, gọi dạng `s.push(x)` |

## Câu hỏi ôn tập

1. LIFO và FIFO nghĩa là gì? Cho một ví dụ đời thường cho mỗi loại.
2. Vì sao push và pop được làm ở đầu danh sách liên kết chứ không ở đuôi?
3. Viết `push` và `pop` cho một ngăn xếp xây bằng danh sách liên kết đơn.
4. `pop` trả về gì khi ngăn xếp rỗng, và vì sao nó nhận `int& x`?
5. Hàng đợi liên kết enqueue ở đầu nào, và dequeue ở đầu nào? Vì sao?
6. `enqueue` phải làm gì khi hàng đợi rỗng? `dequeue` phải làm gì khi xóa nút cuối cùng?
7. `Node* qQFront, Node* qQRear;` sai ở đâu?
8. Lần vết một ngăn xếp và một hàng đợi với: thêm 1, thêm 2, lấy, thêm 3, lấy, lấy.

> [!question]- Đáp án ngắn
> 1. LIFO: phần tử thêm vào sau cùng ra trước (chồng đĩa, Undo). FIFO: phần tử thêm vào đầu tiên ra trước (hàng chờ) (S3, S9).
> 2. Xóa ở đuôi cần nút đứng trước đuôi, nên phải duyệt, kể cả khi có con trỏ đuôi (S6–S7).
> 3. `push`: `pStack = new Node{x, pStack};`. `pop`: nếu rỗng thì trả về false; giữ lại nút đầu, chép giá trị của nó vào x, dời đầu sang nút kế, xóa nút đầu cũ, trả về true (S5–S6).
> 4. `false`; `int& x` cho phép nó trả giá trị vừa lấy ra, còn giá trị trả về báo có thành công hay không (S5).
> 5. Enqueue ở đuôi danh sách, dequeue ở phía trước (đầu danh sách): xóa ở đầu thì nhanh, xóa ở đuôi cần phải duyệt (S14).
> 6. Đặt cả phía trước và đuôi bằng nút mới; đặt đuôi thành `nullptr` cùng với phía trước.
> 7. Trong một khai báo, kiểu chỉ được viết một lần: `Node* qQFront, *qQRear;` (S12).
> 8. Ngăn xếp: lấy ra 2, rồi 3, rồi 1. Hàng đợi: lấy ra 1, rồi 2, rồi 3.

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 9 (local source)` (*Week 9: Stack & Queue*, slide 1–14), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về bộ nhớ động và kiểu dữ liệu trừu tượng.
- Walter Savitch, *Absolute C++*: các chương về danh sách liên kết, ngăn xếp và hàng đợi.

Bài trước: [[vi/Library/programming-and-algorithms/text-files-and-robust-input|Chủ đề 8]] · Bài sau: [[vi/Library/programming-and-algorithms/stacks-and-queues|Chủ đề 9]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
