---
title: Chủ đề 9 — Ngăn xếp, Hàng đợi, Cấu trúc đơn điệu và BFS (Stacks and Queues)
note_id: programming-and-algorithms-stacks-and-queues
lang: vi
type: article
order: 109
sources:
  - "Programming: topic 9, updated (local source) (slides 1–42)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory, linked data structures, and STL containers); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 5e0a0e8cbc9a
tags:
  - programming-and-algorithms
  - stacks
  - queues
  - monotonic-stack
  - bfs
  - amortized-analysis
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 9, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi lại [[vi/Library/programming-and-algorithms/stack-and-queue|Bài 9]] với các cách cài đặt bằng mảng và mảng vòng; hãy đọc bài đó trước.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Bài 9 đã xây ngăn xếp và hàng đợi từ danh sách liên kết. Chủ đề này xây chúng từ **mảng cố định**, đúng loại mà hầu hết các câu hỏi thi yêu cầu lần vết, với các hợp đồng chính xác cho trường hợp rỗng và đầy. Một **hàng đợi vòng (circular queue)** loại bỏ chi phí dời phần tử. Sau đó, cũng chính hai cấu trúc này giải các bài toán thực: khớp dấu ngoặc, hoàn tác (undo), "giá trị lớn hơn kế tiếp", giá trị lớn nhất của một cửa sổ trượt, và đường đi ngắn nhất trong đồ thị.

Mục tiêu học tập (S2): lần vết các thao tác LIFO và FIFO cùng các trường hợp thất bại của chúng; cài đặt ngăn xếp có giới hạn và hàng đợi vòng; áp dụng cơ chế quay lui (rollback) và các cấu trúc đơn điệu; so sánh BFS với 0–1 BFS; chứng minh một cận công việc hay một bất biến trạng thái. Core: các container LIFO và FIFO có giới hạn; Explore: ngăn xếp đơn điệu và phân tích khấu hao (S1). Chương trình (S3): ngăn xếp và quay lui; bài thực hành dấu ngoặc và ngăn xếp đơn điệu; hàng đợi vòng và giá trị lớn nhất của cửa sổ trượt; BFS, 0–1 BFS và các chứng minh khấu hao; ôn tập.

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/stack-and-queue|Bài 9]] (LIFO, FIFO, cài đặt bằng danh sách liên kết).

## 1. Ngăn xếp

### 1.1 Hai thứ tự lấy ra và các hợp đồng

Thêm 10, rồi 20, rồi 30 (S4): một **ngăn xếp** lấy phần tử **mới nhất** ra trước (30, 20, 10); một **hàng đợi** lấy phần tử **cũ nhất** ra trước (10, 20, 30). Undo ứng với ngăn xếp; quầy lấy hàng theo lượt ứng với hàng đợi.

Hợp đồng (S5): ngăn xếp có `push`, `peek`, `pop`; hàng đợi có `enqueue`, `front`, `dequeue`. Các phiên bản **có giới hạn** của chúng ta trả về `false` khi rỗng hoặc đầy; **một lần thất bại giữ nguyên container và giá trị đầu ra**; một lần lấy ra thành công trả về một giá trị và làm đổi kích thước.

### 1.2 Ngăn xếp bằng mảng

**Bất biến** (S6): `0 ≤ n ≤ 4`; phần đang dùng là `data[0]` … `data[n−1]`; giá trị mới nhất nằm ở `n − 1` khi n > 0.

```cpp
struct Stack {
   int data[4]{};
   int n=0;
};

bool push(Stack& s, int x) {
  if (s.n == 4) return false;    // capacity check before any write (S7)
  s.data[s.n] = x;
  ++s.n;
  return true;
}

bool pop(Stack& s, int& out) {
  if (s.n == 0) return false;    // empty: do not touch data[n-1] (S8)
  out = s.data[s.n - 1];
  --s.n;
  return true;
}
```

Lần vết (S9): push 10, push 20, pop → true, 20; push 30, peek → true, 30; pop, pop → 30, 10; thêm một lần pop → false; kích thước cuối là 0.

> [!question]- Tự kiểm tra (S7–S8, S10–S12)
> - **Lần push thứ năm** sau bốn lần push thành công trả về false; ngăn xếp và n = 4 không đổi.
> - **`out = 99`, rồi pop một ngăn xếp rỗng**: pop trả về false và `out` vẫn là **99**.
> - **`std::stack`** (S10): `pop()` xóa và **không trả về gì**; `top()` mới là hàm đọc. Push 10, 20 rồi `x = s.top(); s.pop();` in ra **20**.
> - **Bài thực hành 1** (S11–S12): push 7, −1, 9; peek cho 9 và kích thước vẫn là 3; thứ tự lấy ra 9, −1, 7; sau đó một lần pop thất bại với kích thước 0; một lần push thứ năm thất bại với kích thước 4.

### 1.3 Khớp dấu ngoặc

Kiểm tra `( ) [ ] { }` (S13): **push** mọi dấu mở; một dấu đóng phải khớp với dấu mở **gần nhất**; bỏ qua các ký tự khác; cuối cùng ngăn xếp phải **rỗng**.

| Dữ liệu | Kết quả | Vì sao |
| --- | --- | --- |
| `([]{})` | VALID | mọi dấu đóng đều khớp dấu mở gần nhất |
| `([)]` | INVALID | ở chỉ số 2, `)` tới nhưng dấu mở gần nhất là `[` |
| `)` | INVALID | ở chỉ số 0, một dấu đóng không có gì để khớp |
| `((` | INVALID | ở cuối, còn lại hai dấu mở |
| `a[b+c]` | VALID | các ký tự khác được bỏ qua |

(S14) Chuỗi rỗng là hợp lệ (S16). Mỗi dấu mở được push một lần và pop nhiều nhất một lần, nên thời gian là O(độ dài) và bộ nhớ tệ nhất là O(độ dài) (S16). Một **dấu đóng không khớp** thất bại ngay trong lúc duyệt; một **dấu mở chưa đóng** chỉ thất bại ở cuối (S15).

### 1.4 Quay lui với các điểm lưu

Một **điểm lưu (checkpoint)** ghi nhớ kích thước lịch sử hiện tại; mỗi lần cập nhật trước hết ghi lại **giá trị cũ**; quay lui khôi phục các thay đổi theo **thứ tự ngược lại** (S17):

```cpp
outer=checkpoint(); save(); x=9;     // initially x=5
inner=checkpoint(); save(); x=2;
rollback(inner); // x=9
rollback(outer); // x=5
```

Vì mỗi lần `save()` lưu giá trị cũ, nhiều lần ghi vào cùng một biến vẫn được khôi phục đúng nhờ hoàn tác chúng từ mới nhất về trước.

### 1.5 Ngăn xếp liên kết và ngăn xếp lời gọi hàm

Một **ngăn xếp liên kết** push và pop ở **đầu danh sách**: chuẩn bị nút mới trước khi nối nó vào; khi pop, lưu nút kế tiếp trước khi xóa nút đầu cũ; dọn danh sách khi kết thúc; cả hai thao tác đều O(1) (S18). **Ngăn xếp lời gọi hàm (call stack)** của chương trình hoạt động y như vậy: các lời gọi lồng nhau kết thúc theo thứ tự ngược với lúc bắt đầu; ngăn xếp dữ liệu của chúng ta là một cấu trúc riêng do ta quản lý, và một thuật toán đệ quy đôi khi có thể viết lại bằng một ngăn xếp "khung" tường minh (S19).

### 1.6 Giá trị lớn hơn kế tiếp (Explore)

Với mỗi phần tử, tìm giá trị **lớn hơn hẳn** kế tiếp ở bên phải nó. Giữ một ngăn xếp các **chỉ số chưa được giải quyết**; một giá trị mới **giải quyết** mọi giá trị nhỏ hơn ở trên đỉnh; **các giá trị bằng nhau vẫn chưa được giải quyết** (S20). Với `[2,1,2,3]` đáp án là `[3,2,3,NONE]`.

**Cận công việc** (S21): mỗi chỉ số được push một lần và pop nhiều nhất một lần, nên tổng số lần pop không quá n: **tổng cộng O(n)**, dù một lần lặp đơn lẻ có thể pop nhiều chỉ số.

> [!question]- Tự kiểm tra (S20)
> **Lần vết `[2,2,3]`**: push 0; giá trị 2 không giải quyết số 2 bằng nó, push 1; giá trị 3 giải quyết 1 rồi 0 (cả hai có đáp án 3); push 2. Đáp án `[3,3,NONE]`. **Lỗi khi dùng "nhỏ hơn hoặc bằng"**: chỉ số 0 sẽ bị giải quyết bởi số 2 bằng nó ở chỉ số 1, cho đáp án sai là 2 thay vì 3.

## 2. Hàng đợi

### 2.1 Vì sao cần mảng vòng

Hàng đợi xử lý phần tử đang chờ **cũ nhất** trước (S22). Nếu một mảng giữ phần tử đầu ở chỉ số 0, **mỗi lần dequeue đều phải dời** các phần tử còn lại: một lần lấy ra dời O(size) giá trị, và n lần là O(n²) (S23). Cách biểu diễn **vòng (circular)** tránh được việc dời.

**Bất biến** (S24): `0 ≤ front < 4` và `0 ≤ size ≤ 4`; phần tử logic thứ k là `data[(front + k) % 4]`; lần chèn kế tiếp đi vào `(front + size) % 4`.

```cpp
struct Queue {
   int data[4]{};
   int front=0, size=0;
};

bool enqueue(Queue& q, int x) {
  if (q.size == 4) return false;                 // full check first (S25)
  q.data[(q.front + q.size) % 4] = x;
  ++q.size;
  return true;
}

bool dequeue(Queue& q, int& out) {
  if (q.size == 0) return false;
  out = q.data[q.front];
  q.front = (q.front + 1) % 4;                   // advance only after reading (S26)
  --q.size; return true;
}
```

> [!question]- Tự kiểm tra (S25–S26)
> Với front = 3 và size = 1, giá trị kế tiếp đi vào `(3 + 1) % 4 = 0`. Khi size thành 0, front **không** cần quay về 0: chỉ riêng size = 0 đã có nghĩa là "rỗng".

**Lần vết quay vòng** (S27, S29): enqueue 10, 20, 30, 40; lấy ra 10 và 20; enqueue 50 và 60.

| | Ô 0–3 | front | size | Thứ tự logic |
| --- | --- | --- | --- | --- |
| sau 4 lần enqueue | 10 20 30 40 | 0 | 4 | 10 20 30 40 |
| sau 2 lần dequeue | (10 20) 30 40 | 2 | 2 | 30 40 |
| sau 50, 60 | 50 60 30 40 | 2 | 4 | 30 40 50 60 |

50 và 60 dùng lại ô 0 và 1; lần lấy ra tiếp theo là 30; không giá trị nào bị dời (S29).

### 2.2 Giá trị lớn nhất của cửa sổ trượt (Explore)

Với cửa sổ kích thước 3 trên `[4,2,2,5,1]`, các giá trị lớn nhất là `[4,5,5]` (S30). Một **deque** (hàng đợi hai đầu) cho phép thêm và lấy ở cả hai đầu. Giữ các **chỉ số** ứng viên có giá trị **giảm dần** từ đầu tới cuối deque: loại các chỉ số đã ra khỏi cửa sổ ở **đầu**, loại các giá trị không bao giờ có thể là lớn nhất (nhỏ hơn hoặc bằng giá trị mới) ở **cuối**:

```cpp
while (!q.empty() && q.front()<=i-k) q.pop_front();
while (!q.empty() && a[q.back()]<=a[i]) q.pop_back();
q.push_back(i);
if (i>=k-1) std::cout << a[q.front()] << ' ';
```

> [!question]- Tự kiểm tra (S30)
> | i | a[i] | ứng viên sau bước này | in ra |
> | --- | --- | --- | --- |
> | 0 | 4 | [0] | |
> | 1 | 2 | [0, 1] | |
> | 2 | 2 | [0, 2] (chỉ số 1 bị loại: 2 ≤ 2) | 4 |
> | 3 | 5 | [3] (0 hết hạn; 2 bị loại) | 5 |
> | 4 | 1 | [3, 4] | 5 |
>
> **Giá trị bằng nhau**: loại một giá trị bằng nhau **cũ hơn** là an toàn, vì giá trị mới hơn cũng lớn như vậy và ở trong cửa sổ lâu hơn. Mỗi chỉ số vào và ra khỏi deque nhiều nhất một lần: O(n).

### 2.3 Hàng đợi liên kết và `std::queue`

Một **hàng đợi liên kết** giữ `head` (cũ nhất) và `tail` (mới nhất): enqueue nối một nút đã chuẩn bị vào sau `tail`; dequeue lấy `head` ra; khi nút cuối cùng rời đi, đặt **cả hai** thành null. Cả hai thao tác đều O(1) (S31). Nếu thiếu dòng cuối dưới đây, `tail` vẫn trỏ tới nút đã bị xóa (S32):

```cpp
// Queue has one node.
Node* old = head;
head = head->next;
delete old;
if (!head) tail = nullptr;
```

> [!question]- Tự kiểm tra (S32–S34)
> - **Nếu thiếu `tail = nullptr`**: lần enqueue kế tiếp sẽ thực hiện `tail->next = p` trên một nút đã xóa (dùng sau khi giải phóng), và `head` vẫn là null, nên phần tử mới bị mất.
> - **`std::queue`** (S33): push `A.txt`, `B.txt`, rồi `name = jobs.front(); jobs.pop();` in ra **A.txt**; `name` là một **bản sao**, nên vẫn dùng được sau `pop`.
> - **Bài thực hành 4** (S34): ADD A, ADD B, RUN (xử lý A), ADD C, LIST hiện ra **B, C**.

## 3. Đồ thị và phân tích khấu hao (Explore)

### 3.1 BFS và 0–1 BFS

Trong một đồ thị **không trọng số**, **BFS** (tìm kiếm theo chiều rộng) dùng một hàng đợi FIFO; các đỉnh được xử lý theo **khoảng cách không giảm**. **Đánh dấu một đỉnh là đã phát hiện khi đưa nó vào hàng đợi**; nếu chỉ đánh dấu khi lấy ra, nó có thể vào hàng đợi nhiều lần (S35).

> [!question]- Tự kiểm tra (S35): đồ thị S–A, S–B, A–T, B–T
> Hàng đợi [S]; lấy S, phát hiện A và B (khoảng cách 1): [A, B]; lấy A, phát hiện T (khoảng cách 2): [B, T]; lấy B: T đã được phát hiện; lấy T. **Khoảng cách tới T = 2.**

Với chi phí cạnh **0 hoặc 1**, thứ tự FIFO thông thường là không đủ. **0–1 BFS** dùng một deque: khi một cạnh cải thiện khoảng cách, đẩy vào **đầu** nếu chi phí 0 và vào **cuối** nếu chi phí 1 (S36):

```cpp
if (d[v] > d[u]+w) { // relax an edge, w is 0 or 1
  d[v]=d[u]+w;
  if (w==0) q.push_front(v);
  else q.push_back(v);
}
```

> [!question]- Tự kiểm tra (S36): S→A(1), S→B(0), B→A(0), A→T(1)
> Bắt đầu d[S] = 0, deque [S]. Lấy S: A nhận 1 (cuối), B nhận 0 (đầu): [B, A]. Lấy B: A được cải thiện thành 0 (đầu): [A, A]. Lấy A: T nhận 1 (cuối). Bản sao cũ của A không cải thiện gì thêm; lấy T. Kết quả **d[A] = 0, d[T] = 1**. Nếu đánh dấu A là "đã thăm" ngay khi nó vào deque lần đầu với khoảng cách 1, đường rẻ hơn S → B → A sẽ bị chặn.

### 3.2 Hàng đợi làm từ hai ngăn xếp

Push phần tử mới vào ngăn xếp **vào (input)**; khi lấy ra, nếu ngăn xếp **ra (output)** rỗng, chuyển **toàn bộ** phần tử từ input sang (việc này đảo thứ tự của chúng đúng một lần), rồi pop từ output; không bao giờ chuyển khi output còn phần tử cũ hơn (S37).

> [!question]- Tự kiểm tra (S37)
> Enqueue 1, 2, 3: input [1, 2, 3]. Dequeue: output rỗng, chuyển hết sang: đỉnh output là 1 → trả về **1**. Enqueue 4: input [4]. Dequeue: output vẫn còn 2, 3 → trả về **2**.

**Phân tích khấu hao** (S38): với $\Phi$ = 2 × (số phần tử trong ngăn xếp input), một lần enqueue tốn 1 và tăng Φ thêm 2 (tính phí 3); một lần chuyển k phần tử cộng một lần pop tốn 2k + 1 và giảm Φ đi 2k (tính phí 1). Vì vậy một dãy n thao tác bất kỳ tốn O(n), **nhưng một lần dequeue đơn lẻ vẫn có thể mất thời gian tuyến tính**: khấu hao O(1) **không** bảo đảm độ trễ hằng số cho mọi lời gọi.

### 3.3 Sức chứa và áp lực ngược

Một hàng đợi có giới hạn đã đầy báo rằng công việc phải **chờ**; từ chối, thử lại và bỏ đi là các chính sách khác nhau; hàng đợi trên lớp của chúng ta **từ chối mà không thay đổi trạng thái**. Một danh sách không giới hạn vẫn bị giới hạn bởi bộ nhớ, và một dịch vụ phải quy định chuyện gì xảy ra với các công việc thất bại (S39). Các chủ đề sau kết hợp cả hai cấu trúc: một hàng đợi các công việc xử lý tệp và một ngăn xếp các bước hoàn tác (S40).

## 4. Ôn tập

Bài tập về nhà (S41): phần cốt lõi: một ngăn xếp có giới hạn, một hàng đợi vòng và các kiểm thử biên, áp dụng cho dấu ngoặc hay các công việc đang chờ; phần nâng cao: giá trị lớn nhất của cửa sổ trượt hay 0–1 BFS, đối chiếu với một phiên bản chậm nhưng hiển nhiên đúng.

> [!question]- Phiếu kết thúc buổi học (S42)
> 1. **Kết quả LIFO và FIFO cho 1, 2, 3**: ngăn xếp 3, 2, 1; hàng đợi 1, 2, 3.
> 2. **Thứ tự quay lui**: thay đổi mới nhất được hoàn tác trước. **Hàng đợi vòng đầy / rỗng**: size == 4 / size == 0 (chỉ nhìn front thì không biết được).
> 3. **Vì sao một giá trị lớn nhất bằng nhau nhưng cũ hơn có thể rời deque**: giá trị mới hơn cũng lớn như vậy và ở trong cửa sổ lâu hơn.
> 4. **Khấu hao O(1) có giới hạn độ trễ của mọi lời gọi không?** Không; một lời gọi có thể mất thời gian tuyến tính.

Tiếp theo: mã hóa nhị phân và xử lý tệp có kiểm tra hợp lệ.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Lần vết một dãy xen kẽ** push/pop hay enqueue/dequeue: các giá trị trả về, các lần thất bại, nội dung cuối cùng (S4, S9, S12).
> - **Viết `push` / `pop` / `enqueue` / `dequeue` có giới hạn**, kiểm tra rỗng và đầy trước mọi lần truy cập mảng; thất bại thì giữ nguyên mọi thứ (S5–S8, S25–S26).
> - **Hàng đợi vòng**: ô kế tiếp là `(front + size) % cap`; lần vết việc quay vòng; ô vật lý so với thứ tự logic (S24–S29).
> - **Khớp dấu ngoặc** bằng ngăn xếp, và vị trí thất bại đầu tiên (S13–S16).
> - **Vì sao hàng đợi dời phần tử tốn O(n²)** cho n lần lấy ra (S23).
> - **Trường hợp biên của hàng đợi liên kết**: đặt lại `tail` khi nút cuối rời đi (S31–S32).
> - **`std::stack::pop` / `std::queue::pop` không trả về gì**; hãy đọc `top` / `front` trước (S10, S33).
> - **Explore**: giá trị lớn hơn kế tiếp, giá trị lớn nhất của cửa sổ trượt, lần vết BFS / 0–1 BFS, hàng đợi từ hai ngăn xếp (S20–S21, S30, S35–S38).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Pop thất bại thì trả về rác."** Theo hợp đồng của chúng ta, nó trả về false và giữ nguyên `out` (S5, S8).
- **"`s.pop()` trả về phần tử đỉnh."** Trong STL nó không trả về gì (S10).
- **"front phải về 0 khi hàng đợi rỗng."** size == 0 là đủ (S26).
- **"Hàng đợi bằng mảng thì phải dời phần tử."** Mảng vòng thì không (S23–S24).
- **"Đánh dấu đỉnh BFS khi lấy ra."** Hãy đánh dấu khi đưa vào hàng đợi (S35).
- **"Khấu hao O(1) nghĩa là mọi lời gọi đều nhanh."** Chỉ đúng với trung bình trên một dãy (S38).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| LIFO / FIFO | 10, 20, 30 → ngăn xếp 30 20 10; hàng đợi 10 20 30 | S4 |
| Hợp đồng có giới hạn | trả về false khi rỗng/đầy; thất bại thì không đổi gì | S5 |
| Ngăn xếp bằng mảng | `0 ≤ n ≤ cap`; đỉnh ở `n − 1` | S6–S9 |
| Dấu ngoặc | push dấu mở; dấu đóng khớp dấu mở gần nhất; cuối cùng phải rỗng | S13–S16 |
| Quay lui | lưu giá trị cũ; hoàn tác cái mới nhất trước | S17 |
| Lớn hơn kế tiếp | ngăn xếp các chỉ số chưa giải quyết; tổng O(n) | S20–S21 |
| Hàng đợi vòng | `data[(front + k) % cap]`; chèn vào `(front + size) % cap` | S24–S29 |
| Max cửa sổ trượt | deque các ứng viên giảm dần | S30 |
| Hàng đợi liên kết | head và tail; đặt lại cả hai khi rỗng | S31–S32 |
| BFS / 0–1 BFS | đánh dấu khi đưa vào; đầu deque cho 0, cuối cho 1 | S35–S36 |
| Hai ngăn xếp | chỉ chuyển khi output rỗng; khấu hao O(1) | S37–S38 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **bounded container** (container có giới hạn) | container có sức chứa tối đa cố định |
| **peek / top / front** | đọc giá trị kế tiếp mà không lấy nó ra |
| **circular (ring) queue** (hàng đợi vòng) | hàng đợi bằng mảng có chỉ số quay vòng bằng `%` |
| **deque** (hàng đợi hai đầu) | thêm và lấy được ở cả hai đầu |
| **checkpoint / rollback** (điểm lưu / quay lui) | một điểm đã lưu trong lịch sử / hoàn tác các thay đổi về điểm đó |
| **monotonic stack** (ngăn xếp đơn điệu) | ngăn xếp có các giá trị luôn theo thứ tự tăng hoặc giảm |
| **BFS** | tìm kiếm theo chiều rộng: khám phá đồ thị theo từng lớp bằng hàng đợi |
| **0–1 BFS** | đường đi ngắn nhất với chi phí cạnh 0 hoặc 1 bằng deque |
| **amortized cost** (chi phí khấu hao) | chi phí trung bình mỗi thao tác trên một dãy dài |
| **backpressure** (áp lực ngược) | báo cho bên sản xuất phải chờ vì hàng đợi đã đầy |

## Câu hỏi ôn tập

1. Ngăn xếp và hàng đợi trả ra gì sau khi thêm 10, 20, 30?
2. Viết `push` và `pop` có giới hạn của ngăn xếp bằng mảng. `out` ra sao sau một lần pop thất bại?
3. Trong `([]{})`, `([)]`, `)`, `((`, dữ liệu nào không hợp lệ, và thất bại ở đâu?
4. Lần enqueue kế tiếp đi vào đâu khi front = 3 và size = 1 (sức chứa 4)?
5. Lần vết ví dụ quay vòng và cho biết các ô vật lý và thứ tự logic.
6. Vì sao phải đặt `tail` thành null khi nút cuối cùng của hàng đợi liên kết bị lấy ra?
7. `std::stack::pop()` trả về gì?
8. Lần vết hàng đợi làm từ hai ngăn xếp với enqueue 1, 2, 3; dequeue; enqueue 4; dequeue.

> [!question]- Đáp án ngắn
> 1. Ngăn xếp 30, 20, 10; hàng đợi 10, 20, 30 (S4).
> 2. Xem mục 1.2; `out` giữ giá trị cũ (S7–S8).
> 3. `([)]` ở chỉ số 2; `)` ở chỉ số 0; `((` ở cuối (S14).
> 4. Ô (3 + 1) % 4 = 0 (S25).
> 5. Các ô 50 60 30 40, front 2, size 4; thứ tự logic 30 40 50 60 (S27).
> 6. Nếu không, `tail` bị treo và lần enqueue kế tiếp ghi thông qua nó (S32).
> 7. Không gì cả (`void`); hãy đọc `top()` trước (S10).
> 8. Trả về 1, rồi 2 (S37).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 9, updated (local source)` (*Topic 9: order, invariants, and safe operations*, slide 1–42), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về bộ nhớ động, cấu trúc liên kết và container STL.
- Walter Savitch, *Absolute C++*: các chương về danh sách liên kết, ngăn xếp và hàng đợi.

Bài trước: [[vi/Library/programming-and-algorithms/stack-and-queue|Bài 9]] · Bài sau: [[vi/Library/programming-and-algorithms/binary-files|Bài 10]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
