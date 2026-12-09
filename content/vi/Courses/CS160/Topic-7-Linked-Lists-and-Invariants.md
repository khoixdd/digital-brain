---
title: "Chủ đề 7 — Danh sách liên kết và Bất biến cấu trúc (Linked Lists and Structural Invariants)"
note_id: cs160-topic-7
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T7"
order: 107
sources:
  - "Week_7_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "e4f1502457e5"
tags: [cs160, linked-lists, invariants, pointers, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Week_7_Updated.pdf` (các slide 1–43). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung** thêm sơ đồ heap, chứng minh bất biến, lời giải mẫu cho bài tập trên lớp, so sánh danh sách liên kết đôi/vòng và code đã kiểm chứng; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Chủ đề 6]]: con trỏ, cấp phát động trên heap (`new` / `delete`), quyền sở hữu (ownership) và vòng đời đối tượng.

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 8 đề cập đến **danh sách liên kết (đơn, đôi và vòng)**; dựa theo tiêu đề slide, tệp `Week_7_Updated.pdf` tương ứng với phần này trong loạt slide C++ hiện đại cập nhật (*Topic 7: Linked lists and structural invariants*, suy luận từ tiêu đề bộ slide). Tiếp nối trực tiếp [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Chủ đề 6]], bài giảng tập trung vào danh sách liên kết đơn (singly linked list) — cách các nút cấp phát trên heap được nối với nhau, cách chứng minh việc cập nhật con trỏ bảo toàn bất biến cấu trúc, và cách quy tắc sở hữu ngăn ngừa rò rỉ bộ nhớ, con trỏ treo (dangling pointer) và lỗi giải phóng kép (double deletion) (S1, S4).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- vẽ các đối tượng heap và liên kết con trỏ đứng sau `head`, `tail` và `next` (S2, S6–S7);
- phát biểu và kiểm chứng bất biến cấu trúc, bất biến duyệt, bất biến đảo ngược và bất biến `head`–`tail` (S2, S8, S10, S12, S19);
- chèn, tìm kiếm, đảo ngược, sao chép và xóa nút — bao gồm xóa đồng nhất bằng `Node**` và xóa các nút trùng liên tiếp — mà không làm đứt chuỗi (S2, S11, S15–S28);
- phân biệt con trỏ sở hữu (owning pointer) với con trỏ mượn (borrowed pointer), giải thích vì sao sao chép nông (shallow copy) gây lỗi giải phóng kép, và cài đặt sao chép sâu (deep copy) an toàn (S2, S29–S31);
- phát hiện chu trình (cycle) và tìm điểm vào chu trình bằng thuật toán hai con trỏ Floyd cùng phép đồng dư mô-đun (S32–S34);
- so sánh danh sách liên kết với mảng liên tiếp về chi phí thao tác, chi phí con trỏ và tính cục bộ bộ nhớ đệm (cache locality), đồng thời kiểm tra code con trỏ với AddressSanitizer (S2, S35–S37);
- đối chiếu danh sách liên kết đơn với danh sách liên kết đôi và danh sách liên kết vòng theo góc nhìn đề cương môn học (Bổ sung).

## 1. Động cơ, biểu diễn nút và các bất biến

### 1.1 Bài toán mở đầu: xóa một nút đã biết (giá trị hay định danh)

Bài giảng mở đầu bằng một bài toán về giao ước hàm (contract) (S3): giả sử bạn được cho `head` và một con trỏ `p` trỏ tới một nút trong danh sách liên kết đơn, **không có con trỏ tiền nhiệm hay liên kết ngược**. Liệu bạn có thể xóa **chính xác nút đó** trong thời gian $O(1)$ ở mọi trường hợp không? Hãy xét riêng **nút cuối cùng** và **các con trỏ đang được caller khác nắm giữ**, đồng thời giải thích vì sao chép giá trị của nút kế tiếp sẽ làm thay đổi giao ước (S3).

> [!note] Bổ sung — lời giải chi tiết cho bài toán mở đầu (S3)
> Giả sử danh sách là `A -> B -> C -> nullptr`, và `p` trỏ tới `B`. Một mẹo thường gặp là chép `C->value` vào `B->value` rồi xóa `C` (`B->next = C->next; delete C;`). Vì sao cách đó **không** xóa đúng nút `p` một cách tổng quát?
>
> 1. **Nút cuối không có nút kế tiếp.** Nếu `p` trỏ tới `C` (`p->next == nullptr`), không có nút đứng sau để chép giá trị. Bạn không thể cập nhật `B->next = nullptr` trong $O(1)$ nếu không có liên kết ngược hoặc không duyệt lại từ `head`.
> 2. **Giá trị khác với định danh (giao ước alias).** Ngay cả với nút ở giữa `B`, việc chép `C->value` vào `B` sẽ hủy nút `C` trong bộ nhớ trong khi giữ lại nút `B` mang dữ liệu của `C`. Bất kỳ caller nào đang giữ con trỏ mượn `q` trỏ tới `C` nay có một **con trỏ treo** (dù giá trị của `C` vẫn còn trong danh sách!), còn caller giữ `p` trỏ tới `B` nghĩ rằng `B` đã bị xóa nhưng `p` vẫn trỏ tới vùng nhớ sống có giá trị âm thầm biến đổi.
>
> Muốn xóa một nút bất kỳ đã biết theo **định danh** trong $O(1)$, cần có **liên kết tiền nhiệm** (danh sách liên kết đôi) hoặc truy cập trực tiếp vào khe liên kết trỏ tới nó (`Node**`).

### 1.2 Vì sao danh sách liên kết tồn tại bên cạnh mảng

Chèn gần đầu một mảng liên tiếp đòi hỏi phải dịch chuyển toàn bộ các phần tử đứng sau để nhường chỗ (S5). Trái lại, **danh sách liên kết** lưu các nút rời rạc nối với nhau bằng con trỏ, nên việc nối lại một vị trí đã biết không cần dịch chuyển các phần tử khác (S5). Tuy nhiên, **tìm ra vị trí cần thao tác vẫn đòi hỏi duyệt tuyến tính** từ `head` (S5).

> [!tip] Bổ sung — so sánh chèn sau một nút đã biết với việc tìm nút đó trước (S5)
> - Nếu bạn **đã nắm sẵn** con trỏ `pos` trỏ tới một nút sống, `insertAfter(pos, x)` chỉ cấp phát một nút và cập nhật hai con trỏ trong thời gian $O(1)$ bất kể độ dài danh sách $n$.
> - Nếu bạn chỉ có `head` và một **khóa** hoặc **chỉ số vị trí** $k$, việc xác định `pos` tốn $O(k)$ (tối đa $O(n)$) bước nhảy con trỏ trước khi thao tác nối $O(1)$ diễn ra.

### 1.3 Nút, `head` và danh sách rỗng

Mỗi nút lưu một giá trị `value` và một con trỏ `next` trỏ tới nút kế tiếp, với `nullptr` đánh dấu điểm kết thúc chuỗi (S6). Quan trọng là `next` là một con trỏ nằm trong nút — **không phải** bản sao nhúng của một nút khác (S6):

```cpp
struct Node {
  int value;
  Node* next;
};
```

Con trỏ `head` trỏ tới nút đầu tiên khi danh sách khác rỗng; `head == nullptr` biểu diễn danh sách rỗng, và không có nút nào sở hữu chính biến `head` (S7):

```cpp
Node* head = nullptr;
head = new Node{8, nullptr};
```

> [!example] Bổ sung — sơ đồ heap cho S6 và S7
> **Trước và sau `head = new Node{8, nullptr};` (S7):**
>
> ```text
> Before:   head ──▶ nullptr
>
> After:    head ──▶ [ value: 8 | next: nullptr ]   (heap node)
> ```
>
> **Ba nút có giá trị `8`, `5`, `12` (S6):**
>
> ```text
> head ──▶ [ 8 | next ] ──▶ [ 5 | next ] ──▶ [ 12 | nullptr ]
> ```
>
> ```mermaid
> flowchart LR
>   H["head"] --> N1["8 | next"]
>   N1 --> N2["5 | next"]
>   N2 --> N3["12 | nullptr"]
> ```

### 1.4 Các bất biến cấu trúc (Structural invariants)

Slide 8 nêu ba **bất biến cấu trúc** của một danh sách liên kết đơn hợp lệ (S8):

1. Đi theo `next` bắt đầu từ `head` sẽ đi qua mỗi nút đang sống của danh sách **đúng một lần**.
2. Nút cuối cùng có `next == nullptr` (khi danh sách không rỗng).
3. Không nút nào còn đi tới được bị giải phóng trong khi danh sách vẫn đang sử dụng nó.

> [!note] Bổ sung — một chu trình vi phạm bất biến nào? (S8)
> Một chu trình vi phạm **cả (1) và (2)**:
> - Đi theo `next` từ `head` sẽ lặp vô hạn và ghé thăm các nút trong chu trình **nhiều hơn một lần** (vi phạm "mỗi nút đúng một lần").
> - Không có **nút cuối cùng** nào có `next == nullptr` trên đường đi đó (vi phạm bất biến 2).

## 2. Duyệt danh sách, đảo ngược tại chỗ và tìm kiếm

### 2.1 Duyệt mà không làm mất `head`

Để duyệt qua danh sách mà không ghi đè điểm vào thuộc về chủ sở hữu là `head`, hãy dùng một con trỏ chạy cục bộ `cur` (S9):

- kiểm tra `cur != nullptr` trước khi giải tham chiếu `cur`;
- tiến `cur = cur->next` **đúng một lần** ở mỗi vòng lặp tiếp tục (S9).

```cpp
for (Node* cur = head; cur != nullptr; cur = cur->next)
  std::cout << cur->value << " ";
```

Slide 10 phát biểu chính thức **bất biến duyệt (traversal invariant)** (S10):

- Trước mỗi lần kiểm tra điều kiện, `cur` trỏ tới **nút chưa thăm kế tiếp** (hoặc `nullptr`).
- Mọi nút đứng trước có thể đi tới được đều đã được xử lý.
- Khi `cur == nullptr`, mọi nút trong danh sách đều đã được thăm.

> [!example] Bổ sung — lần vết trên danh sách rỗng, một nút, ba nút và lý do dừng (S9–S10)
> - **Rỗng (`head == nullptr`):** `cur` khởi đầu là `nullptr`; điều kiện `cur != nullptr` sai ngay lập tức; 0 vòng lặp, không in gì.
> - **Một nút (`[8]`):** lần 1 in `8 `, tiến `cur = nullptr`, điều kiện sai, dừng.
> - **Ba nút (`[8 -> 5 -> 12]`):** in `8 5 12 `, lần lượt thăm `8`, `5`, `12`, rồi `cur` thành `nullptr`.
> - **Vì sao vòng lặp dừng với danh sách hữu hạn không chu trình (S10):** gọi $r(cur)$ là số nút còn lại đi tới được bắt đầu từ `cur`. Vì danh sách hữu hạn và không có chu trình, $r(cur) \in \mathbb{N}$ hữu hạn và giảm ngặt đi $1$ sau mỗi bước (`cur = cur->next`), nên chắc chắn chạm $0$ (`cur == nullptr`) sau đúng $n$ bước lặp.

### 2.2 Đảo ngược tại chỗ và bất biến hai chuỗi rời nhau

Một danh sách không chu trình có thể đảo ngược **tại chỗ (in place)** mà không cấp phát nút mới (S11):

```cpp
Node* prev = nullptr;
Node* cur = head;
while (cur) {
  Node* next = cur->next;
  cur->next = prev;
  prev = cur;
  cur = next;
}
head = prev;
```

Vì sao phải lưu `next` **trước** khi ghi đè `cur->next`? Bởi vì phép gán `cur->next = prev` làm mất liên kết duy nhất dẫn tới phần hậu tố chưa xử lý; lưu `Node* next = cur->next;` giữ nguyên khả năng đi tới phần còn lại (S11).

Slide 12 mô tả **bất biến đảo ngược** bằng hai chuỗi rời nhau (S12):

- `prev` sở hữu **tiền tố đã xử lý được đảo ngược**.
- `cur` trỏ tới **hậu tố chưa xử lý** theo thứ tự ban đầu.
- Hai chuỗi **rời nhau (disjoint)** và hợp lại chứa **mọi nút ban đầu**.
- Mỗi bước chuyển một nút từ đầu của `cur` sang đầu của `prev`.
- Khi `cur == nullptr`, `prev` chứa toàn bộ dãy đã đảo ngược (S12).

> [!example] Bổ sung — bảng lần vết đảo ngược `8 -> 5 -> 12` và đảo ngược hai lần (S11–S12)
> | Bước | Chuỗi `prev` (tiền tố đã đảo) | Chuỗi `cur` (hậu tố còn lại) | Tổng số nút |
> | --- | --- | --- | --- |
> | Khởi tạo | `nullptr` | `8 -> 5 -> 12 -> nullptr` | 3 |
> | Lần 1 | `8 -> nullptr` | `5 -> 12 -> nullptr` | 3 |
> | Lần 2 | `5 -> 8 -> nullptr` | `12 -> nullptr` | 3 |
> | Lần 3 | `12 -> 5 -> 8 -> nullptr` | `nullptr` | 3 |
>
> Sau `head = prev;`, `head` trỏ tới `12 -> 5 -> 8 -> nullptr`.
> - **Biến tiến triển (variant):** độ dài chuỗi `cur` giảm đi $1$ sau mỗi vòng lặp từ $n$ xuống $0$.
> - **Bảo toàn quyền sở hữu:** không có `new` hay `delete` nào xảy ra, và ở mọi bước hợp các nút đi tới được từ `prev` và `cur` đúng bằng tập nút ban đầu (tính rời nhau bảo đảm không nút nào bị lặp hoặc thất lạc).
> - **Đảo ngược hai lần:** đảo ngược `[12, 5, 8]` một lần nữa cho ra `[8, 5, 12]`, khôi phục cả thứ tự giá trị lẫn đúng các địa chỉ nút ban đầu.

### 2.3 Tìm kiếm và giao ước con trỏ mượn

Tìm kiếm tuyến tính trả về một `Node*` trỏ tới nút khớp hoặc `nullptr` nếu không tìm thấy (S13):

```cpp
Node* find(Node* head, int x) {
  for (Node* p = head; p; p = p->next)
    if (p->value == x) return p;
  return nullptr;
}
```

Điểm mấu chốt là con trỏ trả về này là **con trỏ mượn (borrowed pointer)** (S13):

- Caller **không** được `delete` con trỏ `Node*` nhận được.
- Nếu một thao tác xóa về sau giải phóng nút đó, con trỏ mượn trở thành **không hợp lệ** (con trỏ treo) (S13).
- Khi có giá trị trùng lặp, `find` dừng lại và trả về nút khớp **đầu tiên** gặp khi đi từ `head` (S13).

## 3. Chèn nút và Bài thực hành Lab 1

### 3.1 Lab 1: xây dựng một chuỗi

Lab 1 yêu cầu đọc một số lượng hữu hạn các số nguyên và xây dựng một chuỗi liên kết (S14):

- **Cơ bản (Core):** nối đuôi các nút và in các giá trị theo đúng thứ tự nhập.
- **Mở rộng (Explore):** duy trì một con trỏ `tail` để thao tác nối đuôi chạy trong thời gian $O(1)$.
- Giải phóng sạch mọi nút khi kết thúc chương trình (S14).

### 3.2 Thêm vào đầu danh sách và lý do `head` có thể cần `Node*&`

Để chèn `x` vào đầu danh sách (S15):

1. Đặt `next` của nút mới trỏ tới `head` cũ.
2. Dịch chuyển `head` sang nút mới, giữ nguyên chuỗi cũ phía sau nó.

```cpp
Node* fresh = new Node{x, head};
head = fresh;
```

Khi đóng gói thành hàm `pushFront`, tham số phải là `Node*& head` (**tham chiếu tới con trỏ**) thay vì `Node* head` (S16):

```cpp
void pushFront(Node*& head, int x) {
  head = new Node{x, head};
}
```

Truyền `Node*` theo giá trị chỉ sao chép địa chỉ vào tham số cục bộ, nên gán lại `head` bên trong hàm sẽ không làm thay đổi biến `head` của caller (S16).

> [!example] Bổ sung — lần vết `pushFront` trên danh sách rỗng và danh sách hai nút (S15–S16)
> - **Danh sách rỗng (`head == nullptr`), `pushFront(head, 8)`:** `new Node{8, nullptr}` cấp phát `[8 | nullptr]`; `head` trỏ tới nút đó.
> - **Danh sách hai nút (`head -> [5] -> [12]`), `pushFront(head, 8)`:** `new Node{8, head}` gán `fresh->next` tới `[5]`, sau đó `head = fresh` tạo ra `head -> [8] -> [5] -> [12]`. Vì `head` truyền bằng `Node*&`, caller nhìn thấy ngay nút đầu mới.

### 3.3 Chèn sau một nút đã biết

Cho trước con trỏ `pos` trỏ tới một nút đang sống, `insertAfter` chèn `x` ngay sau `pos` (S17):

```cpp
void insertAfter(Node* pos, int x) {
  Node* fresh = new Node{x, pos->next};
  pos->next = fresh;
}
```

Thứ tự ghi con trỏ mang tính sống còn (S17): nối nút mới tới `pos->next` (nút kế tiếp cũ) **trước**, rồi mới cập nhật `pos->next = fresh`. Đảo ngược hai bước này sẽ ghi đè `pos->next` trước khi đọc nó, làm đứt phần còn lại của danh sách và rò rỉ hậu tố (xem thêm mục Bug Court ở §8.1) (S17, S38).

### 3.4 Nối đuôi với con trỏ `tail` và bất biến `head`–`tail`

Duy trì con trỏ `tail` giúp thao tác nối vào cuối danh sách đạt $O(1)$ thay vì phải quét từ `head` (S18):

```cpp
Node* fresh = new Node{x, nullptr};
if (!head) head = tail = fresh;
else { tail->next = fresh; tail = fresh; }
```

- Khi danh sách rỗng (`!head`), phải cập nhật **cả** `head` và `tail` trỏ tới `fresh` (S18).
- Khi danh sách khác rỗng, trước tiên nối `tail->next = fresh`, sau đó dịch `tail = fresh` (S18).

Slide 19 phát biểu **bất biến `head`–`tail`** (S19):

1. **Rỗng:** `head == nullptr` **và** `tail == nullptr`.
2. **Khác rỗng:** `tail` đi tới được từ `head`, và `tail->next == nullptr`.

Mọi thao tác nối đuôi (và mọi thao tác xóa!) đều phải bảo toàn cả hai mệnh đề (S19).

> [!note] Bổ sung — chứng minh hai nhánh nối đuôi bảo toàn bất biến `head`–`tail`, và phản ví dụ Lab 1 (S19–S20)
> - **Nhánh rỗng (`!head`):** theo bất biến (1), trước khi gọi thì `head == nullptr` và `tail == nullptr`. Sau `head = tail = fresh;` với `fresh->next == nullptr`, ta có `head != nullptr`, `tail` trùng `head` (đi tới được sau 0 bước), và `tail->next == nullptr`. Bất biến (2) thỏa.
> - **Nhánh khác rỗng (`head != nullptr`):** theo bất biến (2), `tail` đi tới được từ `head` và `tail->next == nullptr`. Gán `tail->next = fresh` nối dài đường đi từ `head` qua `tail` cũ tới `fresh`, rồi `tail = fresh` khiến `tail` mới đi tới được từ `head` với `tail->next == nullptr`. Bất biến (2) thỏa.
> - **Phản ví dụ thử thách bạn học Lab 1 (S20):** giả sử một sinh viên quên dòng `tail = fresh;` trong nhánh `else` khi nối lần lượt `10`, `20`, `30` vào danh sách rỗng:
>   1. Nối `10`: `head = tail = [10]`. (Bất biến thỏa.)
>   2. Nối `20`: `tail->next = [20]`, **`tail` vẫn đứng ở `[10]`!** Lúc này `tail->next != nullptr` — **thao tác đầu tiên làm vi phạm bất biến**.
>   3. Nối `30`: `tail->next = [30]` ghi đè `[10]->next`, **làm rò rỉ nút `[20]`** và để lại `[10 -> 30]`!

## 4. Xóa nút, xóa đồng nhất bằng `Node**` và Bài thực hành Lab 2

### 4.1 Xóa nút đầu và xóa sau nút tiền nhiệm

Để xóa nút đầu tiên (`popFront`) (S21):

```cpp
if (head) {
  Node* old = head;
  head = head->next;
  delete old;
}
```

Lưu `old = head`, dịch `head = head->next` **trước** khi gọi `delete old`, và tuyệt đối không đọc `old->next` sau `delete old` (lỗi use-after-free) (S21). Trên danh sách 1 nút, `head->next` là `nullptr` nên `head` trở về `nullptr` gọn gàng; trên danh sách rỗng, `if (head)` không làm gì (S21).

Để xóa nút đứng ngay sau tiền nhiệm `prev` (S22):

```cpp
Node* victim = prev->next;
prev->next = victim->next;
delete victim;
```

Tiền điều kiện: **cả `prev != nullptr` và `prev->next != nullptr`** đều phải đúng; nếu không, `prev->next` hoặc `victim->next` sẽ giải tham chiếu null (S22).

### 4.2 Xóa theo giá trị: trường hợp `head` so với `Node** link`

Khi xóa nút đầu tiên có giá trị bằng `x`, mục tiêu có thể là chính `head`, hoặc đứng sau một nút tiền nhiệm (S23). Lưu ý rằng **danh sách 1 phần tử** kiểm tra đồng thời cả hai điều kiện biên (xóa `head` làm danh sách rỗng, và xóa nút cuối phải cập nhật lại đuôi) (S23).

Thay vì nhân đôi nhánh xử lý riêng cho `head`, các slide 24–25 giới thiệu kỹ thuật con trỏ gián tiếp rất gọn: một **con trỏ trỏ tới khe liên kết** (`Node**`) (S24–S25). Mọi con trỏ đi vào một nút đều là biến `head` hoặc trường `next` của một nút nào đó — cả hai đều có kiểu `Node*`, nên `Node**` giữ được địa chỉ của cả hai vị trí (S24):

```cpp
Node** link = &head;
while (*link && (*link)->value != x)
  link = &((*link)->next);

if (*link) {
  Node* victim = *link;
  *link = victim->next;
  delete victim;
}
```

Ở mỗi bước lặp, `*link` chỉ tới khe con trỏ đang trỏ vào nút ứng viên (ban đầu là `head`, sau đó là `prev->next`, v.v.) (S24). Khi vòng lặp dừng với `*link != nullptr`, `*link` chính là con trỏ trỏ tới `victim`. Gán `*link = victim->next;` cập nhật đồng nhất `head` hoặc `prev->next`, giữ cho hậu tố luôn đi tới được, rồi `delete victim;` giải phóng nút bị tách ra đúng một lần (S25).

> [!example] Bổ sung — lần vết `Node** link` cho vị trí đầu, giữa, cuối và không có mặt (S23–S25)
> Giả sử `head -> [8] -> [5] -> [12] -> nullptr`:
> - **Xóa `8` (đầu):** `link = &head`. `(*link)->value == 8`, vòng lặp dừng ngay. `victim = [8]`, `*link = victim->next` cập nhật trực tiếp `head` thành `[5]`, `delete [8]`. Kết quả: `head -> [5] -> [12]`.
> - **Xóa `5` (giữa):** `link` bước từ `&head` sang `&([8]->next)`. `(*link)->value == 5`. `*link = [12]` nối lại `[8]->next` tới `[12]`. Kết quả: `head -> [8] -> [12]`.
> - **Xóa `12` (cuối):** `link` bước tới `&([5]->next)`. `*link = nullptr` đặt `[5]->next = nullptr`. Kết quả: `head -> [8] -> [5] -> nullptr`.
> - **Xóa `99` (vắng mặt):** `link` tiến tới `&([12]->next)`, nơi `*link == nullptr`. Vòng lặp dừng, `if (*link)` sai, không xóa gì.
>
> **Vì sao hậu tố vẫn đi tới được (S25):** trước lệnh `*link = victim->next;`, đường đi từ `head` tới khe `*link` dẫn tới `victim`, tiếp theo là `victim->next` (hậu tố). Ghi `*link = victim->next` bắc cầu qua `victim`, nối thẳng tiền tố với `victim->next`, nên mọi nút trong hậu tố vẫn đi tới được với ít hơn một bước.

### 4.3 Lab 2: xóa mọi phần tử khớp và lỗi các phần tử trùng liên tiếp

Lab 2 mở rộng thao tác xóa để **xóa mọi nút có giá trị bằng `x`**, kiểm thử ở đầu, giữa, cuối, trùng liên tiếp và không khớp, bảo đảm không rò rỉ và không giải tham chiếu treo (S26).

Slide 27 chỉ ra **lỗi kinh điển với các phần tử khớp liên tiếp** (S27):

- Sau khi xóa một nút, nút kế tiếp bị đẩy lên nằm vào **đúng khe liên kết đó** (`*link`).
- Nếu vòng lặp vô điều kiện đẩy con trỏ `link` (hoặc `prev`/`cur`) tiến tới ngay sau khi xóa, nó sẽ **bỏ qua không kiểm tra nút mới vừa thế chỗ**!
- Thay vào đó, chỉ tiến khi nút hiện tại được **giữ lại**; khi xóa, giữ nguyên vị trí `link` để kiểm tra nút thay thế (S27).
- Bất biến vòng lặp chỉ nên theo dõi **các nút đã được giữ lại** trong tiền tố đứng trước `link` (S26–S27).

> [!example] Bổ sung — phản ví dụ `[2, 2, 3, 2]` và vòng lặp `Node**` đúng (S26–S27)
> **Vì sao vòng lặp lỗi thất bại trên `[2, 2, 3, 2]` khi xóa `2`:**
> Giả sử vòng lặp xóa số `2` đầu tiên (đẩy `head` tới số `2` thứ hai) rồi vô điều kiện tiến `prev = cur; cur = cur->next;`. Số `2` thứ hai bị nhảy cóc và còn sót lại trong danh sách (`[2, 3]`)!
>
> **Cài đặt `eraseAll` đúng dùng `Node**`:**
> ```cpp
> void eraseAll(Node*& head, int x) {
>   Node** link = &head;
>   while (*link) {
>     if ((*link)->value == x) {
>       Node* victim = *link;
>       *link = victim->next; // stay on same *link to inspect replacement!
>       delete victim;
>     } else {
>       link = &((*link)->next); // advance only when keeping *link
>     }
>   }
> }
> ```
>
> **Bất biến vòng lặp:** mọi nút đứng ngặt trước khe `link` đều có `value != x`, và `*link` trỏ tới hậu tố chưa xét.
> Lần vết trên `[2, 2, 3, 2]` với `x = 2`:
> 1. `*link` là `2` đầu tiên $\to$ xóa, `head` thành `[2, 3, 2]`, `link` giữ nguyên `&head`.
> 2. `*link` là `2` thứ hai $\to$ xóa, `head` thành `[3, 2]`, `link` giữ nguyên `&head`.
> 3. `*link` là `3` ($\neq 2$) $\to$ tiến `link = &([3]->next)`.
> 4. `*link` là `2` cuối cùng $\to$ xóa, `[3]->next` thành `nullptr`, `link` giữ nguyên `&([3]->next)`.
> 5. `*link == nullptr` $\to$ kết thúc; kết quả là `[3]`.

### 4.4 Giải phóng toàn bộ danh sách

Để hủy toàn bộ các nút trong một danh sách gồm $n$ nút (S28):

```cpp
while (head) {
  Node* old = head;
  head = head->next;
  delete old;
}
```

Đoạn mã lưu `old = head`, dịch `head` khi `old` vẫn còn đọc được, rồi mới `delete old`, thực hiện **đúng $n$ lần gọi `delete`** và để lại `head == nullptr` sau khi xong (S28).

## 5. Quyền sở hữu, sao chép và phát hiện chu trình

### 5.1 Con trỏ sở hữu và con trỏ mượn

Các lỗi danh sách liên kết thường bắt nguồn từ việc nhầm lẫn **ai sở hữu nút** với **ai chỉ tạm thời xem nút đó** (S29):

- **Chủ sở hữu danh sách** chịu trách nhiệm cấp phát và giải phóng các nút của mình.
- Kết quả tìm kiếm (như `find(head, x)`) chỉ **mượn** một nút trong khi nút đó còn sống.
- Việc xóa nút đó làm mất hiệu lực **mọi alias mượn** đang trỏ tới nó (S29).

> [!note] Bổ sung — sơ đồ chủ sở hữu và bên mượn (S29)
> ```text
> [Owner]    head ──▶ [ 8 | next ] ──▶ [ 5 | next ] ──▶ [ 12 | nullptr ]
>                                           ▲
> [Borrower] Node* hit = find(head, 5); ────┘   (must NOT delete hit;
>                                                becomes dangling if 5 is erased)
> ```

### 5.2 Vì sao sao chép nông nguy hiểm, và sao chép sâu an toàn (`clone`)

Sao chép `head` chỉ chép **một địa chỉ bộ nhớ**, không chép các nút heap phía sau nó (S30):

```cpp
Node* other = head;
// other and head now share the chain
```

Vì cả `other` và `head` đều đi tới cùng một dãy nút, hai thao tác `clear` độc lập sẽ gây ra **giải phóng kép (double delete)** — hành vi không xác định (S30). Để việc chia sẻ trở nên an toàn, phải áp đặt **quyền sở hữu duy nhất** (ví dụ chuyển quyền sở hữu / cấm sao chép) hoặc thực hiện **sao chép sâu** để mỗi chủ sở hữu có các nút heap tách biệt (S30–S31).

Slide 31 nêu các yêu cầu của **sao chép sâu (`clone`)** (S31):

- Cấp phát các nút mới và giữ nguyên thứ tự ban đầu.
- Nếu cấp phát thất bại giữa chừng (ví dụ `std::bad_alloc`), phải **giải phóng phần bản sao dở dang** để không rò rỉ.
- Một lớp sở hữu giá trị danh sách phải định nghĩa hoặc kiểm soát tường minh hành vi sao chép (Rule of Three / Five) (S31).

> [!example] Bổ sung — cài đặt `clone(head)` an toàn trước ngoại lệ (S31)
> ```cpp
> Node* clone(const Node* head) {
>   Node* copyHead = nullptr;
>   Node** tailLink = &copyHead;
>   try {
>     for (const Node* cur = head; cur != nullptr; cur = cur->next) {
>       *tailLink = new Node{cur->value, nullptr};
>       tailLink = &((*tailLink)->next);
>     }
>   } catch (...) {
>     clearList(copyHead); // free partial copy on allocation failure
>     throw;
>   }
>   return copyHead;
> }
> ```
>
> Dùng `Node** tailLink` giúp bảo toàn thứ tự trong $O(n)$ mà không cần nhánh đặc biệt cho nút đầu, còn khối `try`/`catch` bảo đảm không rò rỉ nếu `new` ném ngoại lệ giữa chừng.

### 5.3 Chu trình và thuật toán phát hiện rùa–thỏ Floyd

Nếu một liên kết sai tạo ra **chu trình (cycle)**, việc đi theo `next` sẽ không bao giờ chạm `nullptr` và phép duyệt thông thường rơi vào vòng lặp vô hạn (S32). Có thể phát hiện chu trình bằng cách ghi nhận các nút đã thăm hoặc dùng **hai con trỏ nhanh/chậm** (thuật toán Floyd) với bộ nhớ phụ $O(1)$ (S32–S33):

```cpp
Node* slow = head;
Node* fast = head;
while (fast && fast->next) {
  slow = slow->next;
  fast = fast->next->next;
  if (slow == fast) { /* cycle found */ break; }
}
```

Vì sao hai tốc độ gặp nhau? (S33)

- `slow` đi 1 liên kết mỗi bước; `fast` đi 2 liên kết mỗi bước.
- Gặp liên kết `nullptr` (`!fast || !fast->next`) chứng minh đường đi này **không có chu trình**.
- Khi cả hai đã ở trong chu trình độ dài $\lambda$, `fast` rút ngắn/thay đổi khoảng cách tương đối với `slow` đúng 1 bước theo mô-đun $\lambda$ ở mỗi vòng lặp, nên chắc chắn gặp nhau sau tối đa $\lambda$ bước bên trong chu trình (S33).

### 5.4 Tìm điểm vào chu trình từ một đồng dư thức

Slide 34 đưa ra lập luận đồng dư để tìm **nút đầu vào của chu trình** (S34):

Gọi $\mu$ là độ dài tiền tố (số bước từ `head` tới nút vào chu trình), $\lambda$ là độ dài chu trình, và $t$ là thời điểm gặp nhau (số bước lặp đến khi `slow == fast`).

- Tại thời điểm gặp nhau $t$, `slow` đã đi $t$ bước và `fast` đã đi $2t$ bước.
- Vì cả hai đang ở cùng một nút trong chu trình, hiệu số bước đi của chúng là bội của $\lambda$:

$$
2t - t = t \equiv 0 \pmod{\lambda}
$$

- Bây giờ đặt lại một con trỏ về `head` và giữ con trỏ kia tại điểm gặp nhau, rồi tiến **cả hai mỗi lần một liên kết** (S34).
- **Nút chung đầu tiên** của chúng chính là điểm vào chu trình (S34).

> [!example] Bổ sung — chứng minh cho $\mu = 3, \lambda = 4, t = 4$ và chứng minh tổng quát (S34)
> **Lần vết cụ thể ($\mu = 3, \lambda = 4$):**
> Đánh số các nút `0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 3` (tiền tố `0, 1, 2` độ dài $\mu = 3$; chu trình `3, 4, 5, 6` độ dài $\lambda = 4$; điểm vào là nút `3`):
>
> ```text
> head ──▶ [0] ──▶ [1] ──▶ [2] ──▶ [3] ──▶ [4]
>                                   ▲       │
>                                   │       ▼
>                                  [6] ◀── [5]
> ```
>
> - $t = 0$: `slow = 0`, `fast = 0`
> - $t = 1$: `slow = 1`, `fast = 2`
> - $t = 2$: `slow = 2`, `fast = 4`
> - $t = 3$: `slow = 3`, `fast = 6`
> - $t = 4$: `slow = 4`, `fast = 4` (**gặp nhau!** Lưu ý $t = 4$ là bội của $\lambda = 4$, và nút `4` chỉ còn cách nút `3` đúng $\mu = 3$ bước dọc theo chu trình: `4 -> 5 -> 6 -> 3`!)
>
> Đặt lại `p1 = head` (nút `0`) và giữ `p2 = 4`, cùng tiến 1 bước mỗi lần:
> - Bước 1: `p1 = 1`, `p2 = 5`
> - Bước 2: `p1 = 2`, `p2 = 6`
> - Bước 3: `p1 = 3`, `p2 = 3` (**gặp nhau tại nút vào `3`!**)
>
> **Chứng minh tổng quát:** Tại thời điểm gặp nhau $t \ge \mu$, `slow` nằm cách điểm vào $(t - \mu) \bmod \lambda$ bước. Vì $t = k\lambda$ với một số nguyên $k \ge 1$, đi thêm $\mu$ bước từ nút gặp nhau sẽ đưa `p2` tới vị trí cách điểm vào $(k\lambda - \mu) + \mu = k\lambda \equiv 0 \pmod{\lambda}$ — tức **đúng tại điểm vào chu trình**! Trong khi đó, `p1` xuất phát từ `head` chạm điểm vào chu trình lần đầu tiên sau $\mu$ bước, nên `p1` và `p2` không thể gặp nhau sớm hơn (vì ở các bước $0, \dots, \mu - 1$ thì `p1` vẫn ở ngoài chu trình) và chắc chắn gặp nhau lần đầu tại điểm vào ở bước $\mu$.

## 6. Hiệu năng, bố cục bộ nhớ và AddressSanitizer

### 6.1 Mảng với danh sách liên kết và tính cục bộ bộ nhớ đệm

Các slide 35–36 so sánh mảng liên tiếp và danh sách liên kết trên cả độ phức tạp tiệm cận lẫn hành vi phần cứng thực tế (S35–S36):

- **Mảng:** truy cập trực tiếp theo chỉ số trong $O(1)$ và lưu trữ liên tiếp; chèn gần đầu phải dịch chuyển các phần tử sau ($O(n)$) (S5, S35).
- **Danh sách liên kết:** cập nhật liên kết trong $O(1)$ **sau một nút đã biết**, với điều kiện bạn đã giữ sẵn con trỏ hợp lệ tới vị trí đó (S35).
- **Tìm kiếm thường chiếm ưu thế:** tìm vị trí theo chỉ số hoặc giá trị tốn $O(n)$ ở danh sách chưa sắp xếp (và mảng chưa sắp xếp), nên chi phí tìm vị trí có thể chi phối toàn bộ thao tác (S35).
- **Tính cục bộ và chi phí bộ nhớ:** các nút danh sách liên kết có thể nằm rải rác trên heap, mỗi nút phải lưu thêm một con trỏ (`next`) và chịu chi phí cấp phát từng nút; tính cục bộ không gian kém khiến **việc duyệt mảng liên tiếp thường nhanh hơn duyệt danh sách liên kết**, thậm chí đủ bù lại lợi thế chèn giữa $O(1)$ về mặt lý thuyết (S36).

> [!note] Bổ sung — thiết kế benchmark duyệt công bằng (S36)
> Để đo hiệu năng duyệt mảng và danh sách liên kết một cách công bằng mà không bịa ra một tỉ lệ cố định:
> 1. Dùng cùng số lượng phần tử $n$ và cùng kiểu giá trị (`int`), làm nóng bộ nhớ đệm hoặc lặp qua nhiều lượt, rồi cộng dồn vào một biến đích chống tối ưu bỏ vòng lặp.
> 2. Tạo độ phân tán heap thực tế (xen kẽ các cấp phát khác hoặc xáo trộn thứ tự nút) thay vì các nút vừa cấp phát tuần tự nằm sát nhau trong bộ cấp phát.
> 3. Đo thời gian chạy qua nhiều kích thước $n$ (nằm gọn trong L1/L2 cache so với vượt quá L3 cache) để quan sát số lỗi cache miss tăng lên khi các nút không còn nằm liên tiếp.

### 6.2 Thực hành AddressSanitizer

Công cụ kiểm tra bộ nhớ bắt được các lỗi **use-after-free**, **double delete** và **memory leak** trên các nhánh đường đi được thực thi (S37). Biên dịch với AddressSanitizer (ASan) và chạy cả các ca biên lẫn ca thông thường (S37):

```bash
g++ -std=c++20 -g -O1 \
  -fsanitize=address -fno-omit-frame-pointer \
  main.cpp -o main
```

Hãy nhớ rằng **một lần chạy ASan sạch lỗi không chứng minh mọi phép cập nhật con trỏ đều đúng** — nó chỉ kiểm chứng những nhánh code thực sự đã chạy trong bài test của bạn, còn lỗi logic âm thầm (như bỏ sót số `2` thứ hai trong `[2, 2, 3, 2]` mà không giải phóng hay đọc vùng nhớ đã giải phóng) vẫn qua ASan bình thường nếu thiếu khẳng định kiểm tra kết quả dãy (S37).

## 7. Danh sách liên kết đôi và danh sách liên kết vòng (đề cương §5 Chủ đề 8)

> [!note] Bổ sung — danh sách liên kết đôi và vòng ngoài bộ slide Tuần 7
> Đề cương môn CS160 (§5 Chủ đề 8) liệt kê chung **danh sách liên kết (đơn, đôi và vòng)**. Dù `Week_7_Updated.pdf` tập trung vào danh sách liên kết đơn và bất biến, việc mở rộng cùng kỷ luật bất biến sang danh sách đôi và vòng cho thấy cách chúng giải quyết các hạn chế ở đầu bài giảng:
>
> | Cấu trúc | Trường của nút | Biểu diễn rỗng | Bất biến cấu trúc chính | Chi phí xóa nút `p` đã biết |
> | --- | --- | --- | --- | --- |
> | **Liên kết đơn (Singly)** | `value`, `next` | `head == nullptr` | Không chu trình từ `head`; nút cuối có `next == nullptr` | $O(n)$ trừ khi biết tiền nhiệm/khe liên kết (S3) |
> | **Liên kết đôi (Doubly)** | `value`, `prev`, `next` | `head == nullptr && tail == nullptr` | `head->prev == nullptr`, `tail->next == nullptr`, và mọi cặp kề `a->next == b` $\iff$ `b->prev == a` | **$O(1)$** (nối thẳng `p->prev` và `p->next`) |
> | **Liên kết vòng đơn (Circular)** | `value`, `next` | `head == nullptr` (hoặc `tail == nullptr`) | Danh sách khác rỗng tạo thành 1 chu trình dài $n$: `tail->next == head` | $O(n)$ (vẫn cần tiền nhiệm) |
>
> **Mã C++17 đã kiểm chứng xóa `DNode` bất kỳ đã biết trong $O(1)$ (kể cả đầu hoặc cuối):**
> ```cpp
> struct DNode {
>   int value;
>   DNode* prev;
>   DNode* next;
> };
>
> void eraseKnownDNode(DNode*& head, DNode*& tail, DNode* victim) {
>   if (!victim) return;
>   if (victim->prev) victim->prev->next = victim->next;
>   else head = victim->next;
>   if (victim->next) victim->next->prev = victim->prev;
>   else tail = victim->prev;
>   delete victim;
> }
> ```
>
> Hãy để ý cách `DNode` giải quyết gọn gàng bài toán giao ước ở Slide 3 mà không cần chép giá trị: chính nút `victim` được tách khỏi chuỗi và xóa trong $O(1)$ ngay cả khi `victim == tail`. Trong danh sách **liên kết vòng**, vòng lặp duyệt phải dừng khi quay lại con trỏ xuất phát (`do { ... cur = cur->next; } while (cur != head);` sau khi kiểm tra `head != nullptr`) thay vì kiểm tra `cur != nullptr`, vì không có nút nào có `next == nullptr`.

## 8. Tòa án lỗi (Bug Court), chèn có thứ tự và đồ án nhỏ hàng đợi phát nhạc

### 8.1 Bug Court: sai thứ tự cập nhật con trỏ

Slide 38 trình bày một đoạn chèn bị lỗi (S38):

```cpp
Node* fresh = new Node{x, nullptr};
pos->next = fresh;
fresh->next = pos->next;
```

Chuyện gì xảy ra? Trước tiên `pos->next` bị ghi đè bằng `fresh`, làm mất con trỏ dẫn tới hậu tố cũ. Sau đó `fresh->next = pos->next;` gán `fresh->next = fresh` — tạo ra **vòng lặp tự thân 1 nút** trên `fresh` trong khi toàn bộ hậu tố ban đầu bị rò rỉ (S38)! Cách sửa là đọc `pos->next` **trước** khi ghi đè (`fresh->next = pos->next; pos->next = fresh;`, hoặc `new Node{x, pos->next}`) (S17, S38).

### 8.2 Thử thách chèn có thứ tự

Duy trì thứ tự không giảm (`v_0 <= v_1 <= ...`) sau mỗi lần chèn (S39):

- **Cơ bản (Core):** tìm đúng vị trí chèn và bảo toàn mọi liên kết.
- **Mở rộng (Explore):** quy định vị trí đặt các giá trị bằng nhau và chứng minh tính có thứ tự, kiểm thử với các ca **rỗng**, **nhỏ nhất**, **lớn nhất** và **trùng lặp** (S39).

> [!example] Bổ sung — chèn có thứ tự với `Node**` và chứng minh bất biến (S39)
> Chọn quy ước **chèn trước nút đầu tiên lớn hơn hẳn `x`** (`(*link)->value <= x` đi qua các phần tử bằng `x`, giữ ổn định thứ tự FIFO cho khóa trùng; dùng `< x` sẽ đặt `x` trước các phần tử bằng nó):
> ```cpp
> void insertSorted(Node*& head, int x) {
>   Node** link = &head;
>   while (*link && (*link)->value <= x)
>     link = &((*link)->next);
>   *link = new Node{x, *link};
> }
> ```
>
> **Chứng minh tính có thứ tự:** trước khi chèn, danh sách đang không giảm. Vòng lặp dừng tại `*link` đầu tiên thỏa `*link == nullptr` hoặc `(*link)->value > x`. Mọi nút đứng trước `link` đều thỏa `value <= x`. Chèn `x` ngay tại `*link` cho dãy `... <= prev_val <= x < next_val <= ...`, bảo toàn thứ tự không giảm trên mọi ca rỗng, nhỏ nhất, lớn nhất và trùng lặp.

### 8.3 Đồ án nhỏ: hàng đợi phát nhạc (playlist queue) và đánh giá chéo

Chủ đề kết thúc bằng đồ án nhỏ hàng đợi phát nhạc (S40–S41):

- Nối đuôi bài hát biểu diễn bằng mã ID số nguyên (`append`).
- Tìm một ID, xóa phần tử khớp đầu tiên (`removeFirst`) và in hàng đợi.
- Giải phóng toàn bộ nút trên mọi nhánh thoát chương trình.
- **Mở rộng (Explore):** duy trì con trỏ `tail` và kiểm thử riêng **xóa nút cuối cùng** (cập nhật lại `tail` về `prev`, hoặc `nullptr` nếu hàng đợi thành rỗng!) (S40).

Slide 41 đưa ra **bảng kiểm đánh giá chéo** dùng sơ đồ heap (S41):

1. Vẽ các nút trước và sau một thao tác xóa.
2. Gọi tên mọi con trỏ có giá trị thay đổi (ví dụ `prev->next` hoặc `head`, cộng thêm `tail` nếu xóa nút cuối).
3. Chỉ ra rằng mọi nút còn lại đều đi tới được.
4. Chỉ ra rằng **đúng một** nút bị giải phóng (S41).

### 8.4 Phiếu thoát lớp (Exit ticket) và chuẩn bị cho Chủ đề 8

Slide 42 chốt lại bằng bốn câu hỏi kiểm tra nhanh cuối giờ (S42):

1. Điều gì biểu diễn một danh sách rỗng?
2. Vì sao phải lưu liên kết hậu tố trước khi xóa?
3. Khi nào chèn tốn $O(1)$, và khi nào tìm kiếm tốn $O(n)$?
4. Một `Node*` mượn hứa điều gì?

Slide 43 giới thiệu trước **Chủ đề 8** về tệp văn bản và phân tích cú pháp bền vững (mang tới một bản ghi sai định dạng mà chương trình cần từ chối, để lưu trữ và kiểm tra tính hợp lệ của bảng xếp hạng nhỏ) (S43).

## 9. Bổ sung — mô phỏng danh sách liên kết đơn/đôi và kiểm tra bất biến bằng Python

Đoạn mã Python chỉ dùng thư viện chuẩn dưới đây mô phỏng các thao tác danh sách liên kết đơn (với `head`, `tail`, đảo ngược, `erase_all` trên `[2, 2, 3, 2]`), thao tác xóa $O(1)$ nút đã biết theo định danh trên danh sách liên kết đôi, phát hiện chu trình Floyd và khôi phục điểm vào bằng đồng dư ($\mu = 3, \lambda = 4$), kèm kiểm tra bất biến cấu trúc tự động sau mỗi bước.

```python
class SNode:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node


class DNode:
    def __init__(self, value, prev_node=None, next_node=None):
        self.value = value
        self.prev = prev_node
        self.next = next_node


def s_to_list(head, limit=50):
    out = []
    cur = head
    while cur is not None:
        out.append(cur.value)
        cur = cur.next
        if len(out) > limit:
            raise RuntimeError("Cycle detected during traversal")
    return out


def check_singly_invariants(head, tail=None, check_tail=False):
    seen = set()
    cur = head
    last = None
    while cur is not None:
        assert id(cur) not in seen, "Cycle violates structural invariant!"
        seen.add(id(cur))
        last = cur
        cur = cur.next
    if check_tail:
        if head is None:
            assert tail is None, "Empty list must have tail is None"
        else:
            assert tail is last and tail.next is None, "tail must be reachable last node"
    return len(seen)


def append_with_tail(head, tail, value):
    fresh = SNode(value)
    if head is None:
        return fresh, fresh
    tail.next = fresh
    return head, fresh


def reverse_singly(head):
    prev, cur = None, head
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev


def erase_all_singly(head, target):
    dummy = SNode(0, head)
    prev = dummy
    while prev.next is not None:
        if prev.next.value == target:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next


def floyd_cycle_entry(head):
    slow = fast = head
    steps = 0
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        steps += 1
        if slow is fast:
            p1, p2 = head, slow
            while p1 is not p2:
                p1 = p1.next
                p2 = p2.next
            return True, steps, p1.value
    return False, steps, None


def check_doubly_invariants(head, tail):
    if head is None:
        assert tail is None
        return []
    assert head.prev is None and tail.next is None
    vals = []
    cur = head
    seen = set()
    while cur is not None:
        assert id(cur) not in seen
        seen.add(id(cur))
        vals.append(cur.value)
        if cur.next is not None:
            assert cur.next.prev is cur
        else:
            assert cur is tail
        cur = cur.next
    return vals


def erase_known_dnode(head, tail, victim):
    if victim.prev is not None:
        victim.prev.next = victim.next
    else:
        head = victim.next
    if victim.next is not None:
        victim.next.prev = victim.prev
    else:
        tail = victim.prev
    return head, tail


# 1. Singly linked list: append with tail, invariant check, reverse
h = t = None
for v in (8, 5, 12):
    h, t = append_with_tail(h, t, v)
    check_singly_invariants(h, t, check_tail=True)
print("Singly built:", s_to_list(h))
h = reverse_singly(h)
check_singly_invariants(h)
print("Reversed:", s_to_list(h))

# 2. Erase all consecutive matches [2, 2, 3, 2]
dh = dt = None
for v in (2, 2, 3, 2):
    dh, dt = append_with_tail(dh, dt, v)
dh = erase_all_singly(dh, 2)
check_singly_invariants(dh)
print("After erase_all(2) on [2,2,3,2]:", s_to_list(dh))

# 3. Floyd cycle detection: mu=3, lambda=4 (0->1->2->3->4->5->6->3)
nodes = [SNode(i) for i in range(7)]
for i in range(6):
    nodes[i].next = nodes[i + 1]
nodes[6].next = nodes[3]
found, meet_t, entry_val = floyd_cycle_entry(nodes[0])
print(f"Floyd: found={found}, t={meet_t}, entry={entry_val}")

# 4. Doubly linked list O(1) erase of tail and head with invariant checks
d1, d2, d3 = DNode(8), DNode(5), DNode(12)
d1.next, d2.prev, d2.next, d3.prev = d2, d1, d3, d2
dhead, dtail = d1, d3
dhead, dtail = erase_known_dnode(dhead, dtail, d3)
print("Doubly after O(1) tail erase:", check_doubly_invariants(dhead, dtail))
# Singly built: [8, 5, 12]
# Reversed: [12, 5, 8]
# After erase_all(2) on [2,2,3,2]: [3]
# Floyd: found=True, t=4, entry=3
# Doubly after O(1) tail erase: [8, 5]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Chép giá trị nút kế tiếp KHÔNG phải là xóa nút đã biết theo định danh.** Cách đó thất bại ở nút cuối và phá vỡ giao ước alias với các caller đang giữ con trỏ tới một trong hai nút (S3).
- **`head` là biến nằm ngoài các nút, không phải một nút.** Khi danh sách rỗng, `head == nullptr`; cập nhật `head` bên trong hàm cần `Node*&` (hoặc `Node**`), vì truyền `Node*` theo giá trị chỉ sửa bản sao cục bộ (S7, S16).
- **Thứ tự cập nhật liên kết quyết định tính liên thông.** Trong `insertAfter`, hãy nối `fresh->next = pos->next` *trước* `pos->next = fresh` (hoặc truyền `pos->next` vào `new Node{x, pos->next}`). Đảo ngược thứ tự sẽ tạo vòng tự thân và rò rỉ hậu tố (S17, S38).
- **Khi xóa trong vòng lặp xóa tất cả, KHÔNG được tiến con trỏ qua nút vừa thế chỗ.** Trên `[2, 2, 3, 2]`, tiến ngay sau khi xóa số `2` đầu tiên sẽ bỏ sót số `2` thứ hai (S27).
- **Sao chép nông (`Node* other = head;`) tạo ra đồng sở hữu và lỗi giải phóng kép.** Các chủ sở hữu tách biệt phải chuyển giao quyền sở hữu duy nhất hoặc `clone` các nút mới (S30–S31).
- **Con trỏ `Node*` mượn từ `find` không trao quyền sở hữu.** Caller không được `delete` nó, và bất kỳ thao tác xóa nào lên nút đó đều làm mất hiệu lực mọi alias (S13, S29).
- **Chạy AddressSanitizer không báo lỗi chỉ chứng minh không có lỗi bộ nhớ trên các nhánh đã chạy, không chứng minh tính đúng đắn logic.** Các lỗi logic như bỏ sót nút trùng liên tiếp hoặc làm hỏng thứ tự sắp xếp vẫn qua ASan nếu không truy cập bộ nhớ bất hợp pháp (S37).
- **Chèn $O(1)$ sau một nút đã biết không đồng nghĩa danh sách liên kết luôn nhanh hơn mảng.** Việc tìm vị trí tốn $O(n)$, và các nút phân tán trên heap có tính cục bộ cache kém hơn nhiều so với mảng liên tiếp (S35–S36).

## Tóm tắt

- Danh sách liên kết đơn lưu giá trị trong các `struct Node` trên heap nối nhau bằng con trỏ `next`, kết thúc bằng `nullptr`, với `head == nullptr` biểu diễn danh sách rỗng (S6–S7).
- Các **bất biến cấu trúc** cốt lõi đòi hỏi việc duyệt từ `head` đi qua mỗi nút sống đúng một lần, kết thúc tại `nullptr`, và không bao giờ đụng vào vùng nhớ đã giải phóng (S8).
- Duyệt an toàn dùng một con trỏ chạy `cur` tách biệt và chắc chắn dừng trên danh sách hữu hạn không chu trình (S9–S10); đảo ngược tại chỗ duy trì hai chuỗi rời nhau (tiền tố đảo `prev` và hậu tố còn lại `cur`) nhờ lưu `next` trước khi nối lại `cur->next` (S11–S12).
- Nối đuôi trong $O(1)$ đòi hỏi bảo toàn **bất biến `head`–`tail`** qua cả nhánh rỗng lẫn khác rỗng, cũng như trong các thao tác xóa (ví dụ xóa nút cuối ở hàng đợi phát nhạc) (S18–S19, S40).
- Dùng `Node** link` hợp nhất thao tác xóa ở đầu và ở giữa thành một đường code duy nhất không cần rẽ nhánh đặc biệt, trong khi vòng lặp xóa tất cả chỉ tiến `link` khi giữ lại nút (S24–S27).
- Kỷ luật sở hữu tách biệt tay nắm sở hữu với con trỏ tìm kiếm mượn và ngăn giải phóng kép bằng sao chép sâu (`clone`) có dọn dẹp khi thất bại giữa chừng (S29–S31).
- Thuật toán nhanh/chậm Floyd phát hiện chu trình với bộ nhớ phụ $O(1)$ và tìm ra điểm vào chu trình dựa trên đồng dư $2t - t = t \equiv 0 \pmod{\lambda}$ (S32–S34).
- So với mảng liên tiếp, danh sách liên kết đánh đổi khả năng nối lại cục bộ $O(1)$ lấy chi phí con trỏ, chi phí cấp phát và tính cục bộ cache kém hơn (S35–S36); danh sách liên kết đôi và vòng mở rộng các đánh đổi này nhờ liên kết `prev` hoặc vòng khép kín (Bổ sung).

## Câu hỏi ôn tập

1. Vì sao bạn không thể xóa một nút `p` tùy ý đã biết trong danh sách liên kết đơn trong thời gian $O(1)$ bằng cách chép `p->next->value` vào `p`? Nêu hai lý do tách biệt.
2. Phát biểu ba bất biến cấu trúc của một danh sách liên kết đơn hợp lệ, và giải thích một chu trình phá vỡ những bất biến nào.
3. Trong phép đảo ngược tại chỗ, vì sao `Node* next = cur->next;` phải đặt trước `cur->next = prev;`? Hai chuỗi nào tạo nên bất biến vòng lặp?
4. Vì sao `pushFront(Node*& head, int x)` nhận `Node*&`, còn `find(Node* head, int x)` nhận `Node*`?
5. Phát biểu bất biến `head`–`tail` cho danh sách liên kết đơn có con trỏ `tail`, và mô tả điều gì hỏng nếu quên cập nhật `tail` khi `append` hoặc khi xóa nút cuối cùng.
6. Giải thích cách `Node** link = &head;` loại bỏ trường hợp đặc biệt cho việc xóa `head`. `*link` chỉ tới gì trước và sau lệnh `link = &((*link)->next);`?
7. Lần vết vòng lặp xóa mọi phần tử khớp trên `[2, 2, 3, 2]` với mục tiêu `2`, giải thích vì sao tiến con trỏ liên kết ngay sau khi xóa là một lỗi.
8. Phân biệt `Node*` sở hữu với `Node*` mượn. Vì sao `Node* other = head;` có nguy cơ giải phóng kép?
9. Trong thuật toán tìm chu trình Floyd, nếu `mu = 3` và `lambda = 4`, tại bước $t > 0$ nào thì `slow` và `fast` gặp nhau lần đầu, và vì sao đặt lại một con trỏ về `head` rồi tiến cả hai mỗi lần 1 bước lại tìm ra điểm vào chu trình?
10. Nếu phép chèn sau một nút đã biết trong danh sách liên kết có độ phức tạp $O(1)$, vì sao mảng vẫn có thể nhanh hơn danh sách liên kết trong thực tế?

> [!question]- Đáp án ngắn
> 1. (a) Thất bại khi `p` là nút cuối (`p->next == nullptr`); (b) phá vỡ định danh đối tượng và làm treo các alias mượn trỏ tới `p->next` trong khi âm thầm đổi giá trị của `p` (S3).
> 2. Đi theo `next` từ `head` thăm mỗi nút sống đúng một lần, nút cuối có `next == nullptr`, và không nút đi tới được nào bị giải phóng khi còn dùng; chu trình vi phạm hai điều đầu (thăm lặp lại, không có kết thúc `nullptr`) (S8).
> 3. Nối lại `cur->next = prev` ghi đè con trỏ duy nhất dẫn tới hậu tố chưa xử lý; `prev` sở hữu tiền tố đảo ngược đã xử lý và `cur` trỏ tới hậu tố chưa xử lý rời nhau (S11–S12).
> 4. `pushFront` cần sửa biến `head` của caller khi thêm nút mới vào đầu; `find` chỉ đọc chuỗi và không gán lại `head` (S13, S16).
> 5. Rỗng nghĩa là `head == nullptr && tail == nullptr`; khác rỗng nghĩa là `tail` đi tới được từ `head` và `tail->next == nullptr`. Quên cập nhật `tail` khiến `tail->next != nullptr` (các lần nối sau ghi đè/rò rỉ nút) hoặc để `tail` bị treo sau khi xóa nút cuối (S19–S20, S40).
> 6. `link` giữ địa chỉ của khe `Node*` trỏ tới nút hiện tại: ban đầu là `&head` (nên `*link` là `head`), sau khi bước tiếp là `&((*link)->next)` (nên `*link` là trường `next` của tiền nhiệm) (S24–S25).
> 7. Sau khi xóa số `2` thứ nhất, số `2` thứ hai dịch vào `*link`; tiến ngay sẽ nhảy qua nó và để lại `[2, 3]` thay vì `[3]` (S27).
> 8. Con trỏ sở hữu có trách nhiệm `delete` các nút của nó; con trỏ mượn chỉ đọc nút đang sống và mất hiệu lực khi chủ sở hữu giải phóng nút đó. `Node* other = head;` tạo hai chủ sở hữu cho một chuỗi, nên xóa cả hai sẽ giải phóng kép mọi nút (S29–S30).
> 9. Chúng gặp nhau tại $t = 4$ (nút 4, cách điểm vào nút 3 đúng 1 bước). Vì $2t - t = t \equiv 0 \pmod{\lambda}$, tiến từ `head` ($\mu$ bước) và từ điểm gặp ($\mu$ bước) đưa cả hai tới $(t + \mu) \equiv \mu \pmod{\lambda}$, tức gặp nhau lần đầu đúng tại điểm vào chu trình (S34).
> 10. Tìm vị trí chèn vẫn tốn $O(n)$, mỗi nút tốn chi phí con trỏ và cấp phát heap, và các nút nằm rời rạc có tính cục bộ CPU cache kém hơn mảng liên tiếp (S35–S36).

## Tài liệu tham khảo

- Slide bài giảng: `Week_7_Updated.pdf` (*Topic 7: Linked lists and structural invariants*, các slide 1–43), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 8: Danh sách liên kết — đơn, đôi và vòng) và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — các chương về bộ nhớ động và cấu trúc liên kết.
- Walter Savitch, *Absolute C++*, tái bản lần 6, Addison-Wesley — chương về cấu trúc dữ liệu liên kết.

Trước: [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Chủ đề 6]] · Môn học: [[vi/Courses/CS160/index|CS160]]
