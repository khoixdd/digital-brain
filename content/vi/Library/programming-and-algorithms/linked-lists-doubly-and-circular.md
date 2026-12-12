---
title: "Bài 8 — Danh sách liên kết: Đơn, Đôi và Vòng (Linked Lists: Singly, Doubly, and Circular)"
note_id: programming-and-algorithms-linked-lists-doubly-and-circular
lang: vi
type: article
order: 80
sources:
  - "Programming: weekly slides 8 (local source) (slides 1–16)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: f12bd25386ad
tags:
  - programming-and-algorithms
  - linked-lists
  - doubly-linked-list
  - circular-linked-list
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 8 (local source)`. **(S12)** nghĩa là "slide 12". Code ở slide 10, 13 và 16 được chép lại nguyên văn.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17 -fsanitize=address,undefined` (không rò rỉ, không truy cập sai); kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

[[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] đã xây một danh sách liên kết đơn: mỗi nút chỉ biết nút kế tiếp. Điều đó làm vài việc trở nên bất tiện: bạn không đi lùi được, xóa một nút cần nút đứng trước nó, và việc tìm kiếm luôn phải đi tới cuối. Bài này giới thiệu ba biến thể, mỗi biến thể giải quyết một vấn đề bằng cách thay đổi **cách nối các nút** hoặc **điều được cam kết về thứ tự của chúng**:

1. ôn lại danh sách liên kết đơn và các thao tác của nó (S3–S5);
2. danh sách liên kết **có thứ tự (ordered)**: giá trị được giữ theo thứ tự, nên việc tìm kiếm có thể dừng sớm (S6–S10);
3. danh sách liên kết **đôi (doubly)**: mỗi nút còn biết thêm nút đứng trước (S11–S13);
4. danh sách liên kết **vòng (circular)**: nút cuối nối ngược về nút đầu (S14–S16).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] (nút, `pHead`, duyệt danh sách, chèn vào đầu).

## 1. Ôn tập: danh sách liên kết đơn

Một danh sách liên kết đơn bắt đầu **rỗng**, biểu diễn bằng một con trỏ null, `pHead` (S3). Khi nó có các nút (S4):

- `pHead` trỏ tới nút **đầu tiên**;
- `pNext` của mỗi nút trỏ tới nút **kế tiếp**;
- `pNext` của nút **cuối cùng** là `nullptr`.

```text
  pHead
 [  ●──]──► [ data | ●─]──► [ data | ●─]──► ... ──► [ data | null ]
```

Các thao tác thường gặp (S5), với nút `struct Node { int val; Node* pNext; };`: chèn X **sau** nút K, chèn X **trước** nút K, **xóa** nút X, và xóa mọi nút **trùng lặp**, giữ lại nút đầu tiên của mỗi giá trị. Đó là các bài tập của Bài 7.2; lời giải nằm ở [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|ghi chú đó]], mục 3.6.

## 2. Danh sách liên kết có thứ tự

### 2.1 Ý tưởng và các thao tác

Ngoài danh sách liên kết đơn thông thường còn có danh sách liên kết **có thứ tự**, **đôi** và **vòng** (S6). Trong một **danh sách liên kết có thứ tự**, các giá trị được giữ theo thứ tự: $a_1 \le a_2 \le a_3 \le \dots \le a_N$ (S7).

Các thao tác của nó (S8): tạo danh sách; tìm nút có giá trị X; chèn X; xóa một nút có giá trị X; xóa mọi nút có giá trị X; **trộn (merge)** hai danh sách có thứ tự thành một; và nhiều thao tác khác.

### 2.2 Dừng sớm

Khi tìm X, bạn **không** cần đi tiếp một khi giá trị hiện tại **đã lớn hơn X**: mọi giá trị phía sau còn lớn hơn nữa (S9). Ví dụ, con trỏ tìm kiếm `pCur` có thể dừng ở $a_3$ nếu $a_3 > X$ (S9).

Hàm tìm kiếm trên slide (S10), trong đó nút là `struct Node { int data; Node* pNext; };`:

```cpp
//Search for X, return the pointer to X
//or nullptr if not found
Node* search4X(Node* pHead, int x) {
    while (pHead && pHead->data<x)
        pHead = pHead->pNext;
    if (pHead && pHead->data==x) return pHead;
    else return nullptr;
}
```

> [!example] Bổ sung — `search4X` hoạt động thế nào
> - Vòng lặp đi tiếp **chừng nào** giá trị hiện tại còn **nhỏ hơn** x. Nó dừng ở nút đầu tiên có `data >= x`, hoặc ở cuối danh sách (`pHead` thành `nullptr`).
> - Sau vòng lặp, nút đó hoặc là x (tìm thấy), hoặc lớn hơn x (x không có trong danh sách), hoặc không còn nút nào.
> - `pHead &&` đứng **trước** trong cả hai điều kiện: phép tính ngắn mạch (Chủ đề 2) bảo đảm `pHead->data` không bao giờ được đọc qua một con trỏ null.
> - Dời `pHead` ở đây là **an toàn**: nó là một bản sao (truyền tham trị), nên đầu danh sách của nơi gọi không đổi. (So với Bài 7.2, nơi dời đầu danh sách thật làm mất danh sách.)
>
> **Lần vết** trong danh sách `1 3 5 9`, tìm 4: 1 < 4 → đi tiếp; 3 < 4 → đi tiếp; 5 < 4 sai → dừng ở 5. 5 ≠ 4, nên trả về `nullptr` sau khi chỉ xét 3 nút. Tìm 9 thì đi qua cả bốn nút và tìm thấy.

> [!example]- Bổ sung — Chèn theo thứ tự, và trộn hai danh sách có thứ tự
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pNext;
> };
>
> //Search for X, return the pointer to X
> //or nullptr if not found
> Node* search4X(Node* pHead, int x) {
>     while (pHead && pHead->data < x)
>         pHead = pHead->pNext;
>     if (pHead && pHead->data == x) return pHead;
>     else return nullptr;
> }
>
> // Insert x so that the list stays in ascending order.
> void insertOrdered(Node*& pHead, int x) {
>     Node* p = new Node{x, nullptr};
>     if (pHead == nullptr || x <= pHead->data) {   // new first node
>         p->pNext = pHead;
>         pHead = p;
>         return;
>     }
>     Node* prev = pHead;                           // last node with data < x
>     while (prev->pNext != nullptr && prev->pNext->data < x)
>         prev = prev->pNext;
>     p->pNext = prev->pNext;
>     prev->pNext = p;
> }
>
> // Merge two ascending lists into one ascending list (reusing their nodes).
> Node* merge(Node* a, Node* b) {
>     Node dummy{0, nullptr};                       // a helper node in front of the result
>     Node* tail = &dummy;
>     while (a != nullptr && b != nullptr) {
>         if (a->data <= b->data) { tail->pNext = a; a = a->pNext; }
>         else                    { tail->pNext = b; b = b->pNext; }
>         tail = tail->pNext;
>     }
>     tail->pNext = (a != nullptr) ? a : b;         // attach what is left
>     return dummy.pNext;
> }
>
> void print(Node* p) { for (; p; p = p->pNext) cout << p->data << " "; cout << endl; }
> void destroy(Node* p) { while (p) { Node* n = p->pNext; delete p; p = n; } }
>
> int main() {
>     Node* L1 = nullptr;
>     for (int x : {5, 1, 9, 3}) insertOrdered(L1, x);
>     print(L1);
>     cout << (search4X(L1, 9) != nullptr) << (search4X(L1, 4) != nullptr) << endl;
>
>     Node* L2 = nullptr;
>     for (int x : {8, 2, 4}) insertOrdered(L2, x);
>     Node* M = merge(L1, L2);
>     print(M);
>     destroy(M);
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 1 3 5 9 
> 10
> 1 2 3 4 5 8 9 
> ```
>
> **Chèn theo thứ tự**: tìm nút cuối cùng có giá trị nhỏ hơn x, và nối nút mới vào sau nó; chèn trước nút đầu tiên là trường hợp đặc biệt làm đổi `pHead`. **Trộn**: lặp lại việc lấy nút đầu nhỏ hơn của hai danh sách, rồi gắn phần còn lại vào. Mỗi nút được xét một lần, nên trộn hai danh sách dài n và m mất khoảng n + m bước.

## 3. Danh sách liên kết đôi

### 3.1 Hai liên kết mỗi nút

Trong **danh sách liên kết đôi**, mỗi nút có **hai liên kết**: `pPrev` tới nút trước và `pNext` tới nút sau (S11). `pPrev` của nút đầu là `nullptr`, và `pNext` của nút cuối là `nullptr` (S11).

```text
          null ◄──┐
  pHead          │
 [  ●──]──► [ ● | a1 | ●─]◄─►[ ● | a2 | ●─]◄─► ... ◄─►[ ● | aN | ● ]──► null
```

```cpp
struct Node {
    int data;
    Node* pPrev;
    Node* pNext;
};
```

Lợi ích: bạn đi **lùi** được, và một nút có thể bị xóa **mà không cần tìm nút đứng trước nó**, vì `cur->pPrev` cho ngay nút đó. Cái giá: số liên kết phải cập nhật ở mỗi lần chèn hay xóa tăng gấp đôi.

Các thao tác thường gặp (S12): tạo danh sách; chèn vào đầu; chèn X **sau** nút K; chèn X **trước** nút K; xóa một nút có giá trị X; xóa mọi nút có giá trị X; và nhiều thao tác khác.

### 3.2 Xóa mọi nút có giá trị X

Code trên slide (S13):

```cpp
void removeAllXs2(Node* &pHead, int x) {
    Node* cur = pHead;
    while (cur) {
        if (cur->data == x) {
            if (cur->pNext) cur->pNext->pPrev = cur->pPrev;
            if (cur->pPrev) cur->pPrev->pNext = cur->pNext;
            else pHead = cur->pNext;
            Node* tmp = cur;
            cur = cur->pNext;
            delete tmp;
        }
        else cur = cur->pNext;
    }
}
```

Các ghi chú trên slide (S13):

- **nhờ có liên kết đôi**, ta chỉ việc duyệt, không cần lo giữ một con trỏ `prev`;
- **bảo đảm nút hợp lệ** trước khi dùng: `if (cur->pNext)` và `if (cur->pPrev)` tránh đi theo một con trỏ null;
- **cập nhật `pHead` khi nút đầu cũ bị xóa**: một nút không có `pPrev` là nút đầu, nên `pHead` dời sang nút kế tiếp.

> [!example] Bổ sung — Bốn bước cập nhật liên kết làm gì
> Để xóa `cur` nằm giữa `A` và `B` (`A ◄─► cur ◄─► B`):
>
> 1. `B->pPrev = A` (B giờ nhìn ngược về A);
> 2. `A->pNext = B` (A giờ nhìn tới B);
> 3. nhớ `cur` vào `tmp`, dời `cur` sang `B` **trước**;
> 4. `delete tmp`.
>
> Dời `cur` trước khi `delete` là quan trọng: sau `delete`, đọc `tmp->pNext` là dùng vùng nhớ đã giải phóng.
>
> Bốn trường hợp, đều được hai lệnh `if` xử lý: `cur` ở giữa (cả hai liên kết đều có); `cur` là nút cuối (`pNext` là null: bỏ qua bước 1); `cur` là nút đầu (`pPrev` là null: dời `pHead` thay cho bước 2); `cur` là nút duy nhất (cả hai đều null: `pHead` thành `nullptr`).

> [!example]- Bổ sung — Chèn vào đầu, chèn sau một nút, và `removeAllXs2` cùng nhau
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pPrev;
>     Node* pNext;
> };
>
> void insertAtBeginning(Node*& pHead, int x) {
>     Node* p = new Node{x, nullptr, pHead};
>     if (pHead != nullptr) pHead->pPrev = p;   // the old first node now has a previous
>     pHead = p;
> }
>
> void insertAfter(Node* k, int x) {            // k is a valid node of the list
>     Node* p = new Node{x, k, k->pNext};
>     if (k->pNext != nullptr) k->pNext->pPrev = p;
>     k->pNext = p;
> }
>
> void removeAllXs2(Node* &pHead, int x) {
>     Node* cur = pHead;
>     while (cur) {
>         if (cur->data == x) {
>             if (cur->pNext) cur->pNext->pPrev = cur->pPrev;
>             if (cur->pPrev) cur->pPrev->pNext = cur->pNext;
>             else pHead = cur->pNext;
>             Node* tmp = cur;
>             cur = cur->pNext;
>             delete tmp;
>         }
>         else cur = cur->pNext;
>     }
> }
>
> void print(Node* p) {
>     Node* last = nullptr;
>     for (; p; p = p->pNext) { cout << p->data << " "; last = p; }
>     cout << "| backwards: ";
>     for (; last; last = last->pPrev) cout << last->data << " ";
>     cout << endl;
> }
>
> int main() {
>     Node* pHead = nullptr;
>     for (int x : {2, 7, 2, 2}) insertAtBeginning(pHead, x);   // 2 2 7 2
>     print(pHead);
>     insertAfter(pHead->pNext->pNext, 5);                       // after the 7
>     print(pHead);
>     removeAllXs2(pHead, 2);
>     print(pHead);
>     removeAllXs2(pHead, 7);
>     removeAllXs2(pHead, 5);
>     cout << (pHead == nullptr) << endl;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 2 2 7 2 | backwards: 2 7 2 2 
> 2 2 7 5 2 | backwards: 2 5 7 2 2 
> 7 5 | backwards: 5 7 
> 1
> ```
>
> In danh sách **theo chiều ngược** giúp kiểm tra mọi liên kết `pPrev` đã được cập nhật đúng. Việc xóa mọi số 2 đã xóa nút đầu hai lần liên tiếp, nút cuối, và các nút ở giữa.

## 4. Danh sách liên kết vòng

### 4.1 Nút cuối nối ngược về nút đầu

**Danh sách liên kết vòng** là một danh sách liên kết đơn mà **nút cuối trỏ về nút đầu** (S14). Con trỏ vào của nó được gọi là `pFirst`. Một danh sách vòng **chỉ có một nút** thì nút đó trỏ tới **chính nó** (S14).

```text
  pFirst
 [  ●──]──► [ a1 | ●─]──► [ a2 | ●─]──► ... ──► [ aN | ●─]──┐
                ▲                                          │
                └──────────────────────────────────────────┘
```

Các thao tác (S15): tạo danh sách; tìm X; chèn X sau nút K; chèn X trước nút K; xóa một nút có giá trị X; xóa mọi nút có giá trị X; và nhiều thao tác khác.

### 4.2 Tìm X: dừng sau một vòng trọn vẹn

Không có `nullptr` ở cuối, nên một vòng lặp như `while (p != nullptr)` sẽ **không bao giờ dừng**. **Hãy dừng khi đã đi hết một vòng danh sách** (S16). Code trên slide (S16):

```cpp
Node* findX(Node* pFirst, int x) {
    if (!pFirst || pFirst->data==x) return pFirst;
    Node* pCur = pFirst->pNext;
    while (pCur!=pFirst && pCur->data!=x)
        pCur = pCur->pNext;
    if (pCur->data==x) return pCur;
    return nullptr;
}
```

Nó kiểm tra nút đầu, rồi **bắt đầu từ nút thứ 2**, và đã đi hết một vòng **khi gặp lại `pFirst`** (S16).

> [!example] Bổ sung — Vì sao cần dòng đầu tiên
> - `!pFirst`: danh sách **rỗng** trả về `nullptr` ngay (trả về `pFirst`, đang là null).
> - `pFirst->data==x`: nút đầu được kiểm tra **riêng**, vì vòng lặp dùng "quay về `pFirst`" làm điều kiện dừng và sẽ không bao giờ xét nó.
> - Sau vòng lặp, `pCur` hoặc là nút chứa x, hoặc lại là `pFirst` (đi hết một vòng mà không thấy x). Ở trường hợp sau, `pFirst->data != x` đã được kiểm tra, nên hàm trả về `nullptr`.
>
> **Lần vết** trong vòng `1 → 2 → 3 → (1)`, tìm 9: 1 ≠ 9; bắt đầu ở 2: 2 ≠ 9 → 3; 3 ≠ 9 → quay về 1 = `pFirst` → dừng; 1 ≠ 9 → `nullptr`.

> [!example]- Bổ sung — Xây dựng và giải phóng một danh sách vòng
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pNext;
> };
>
> Node* findX(Node* pFirst, int x) {
>     if (!pFirst || pFirst->data==x) return pFirst;
>     Node* pCur = pFirst->pNext;
>     while (pCur!=pFirst && pCur->data!=x)
>         pCur = pCur->pNext;
>     if (pCur->data==x) return pCur;
>     return nullptr;
> }
>
> // Insert x after node k (k is in the list); with an empty list, x becomes the only node.
> void insertAfter(Node*& pFirst, Node* k, int x) {
>     if (pFirst == nullptr) {
>         pFirst = new Node{x, nullptr};
>         pFirst->pNext = pFirst;            // one node pointing to itself
>         return;
>     }
>     k->pNext = new Node{x, k->pNext};
> }
>
> void print(Node* pFirst) {
>     if (!pFirst) { cout << "(empty)" << endl; return; }
>     Node* p = pFirst;
>     do { cout << p->data << " "; p = p->pNext; } while (p != pFirst);
>     cout << endl;
> }
>
> int main() {
>     Node* pFirst = nullptr;
>     insertAfter(pFirst, nullptr, 1);       // 1 -> itself
>     insertAfter(pFirst, pFirst, 3);        // 1 3
>     insertAfter(pFirst, pFirst, 2);        // 1 2 3
>     print(pFirst);
>     cout << findX(pFirst, 3)->data << " " << (findX(pFirst, 9) == nullptr) << endl;
>
>     // free: break the circle, then delete like a singly linked list
>     Node* p = pFirst->pNext;
>     pFirst->pNext = nullptr;
>     while (p) { Node* n = p->pNext; delete p; p = n; }
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 1 2 3 
> 3 1
> ```
>
> `print` dùng `do … while` (Bài 3.2): thân phải chạy một lần **trước** phép kiểm tra "đã quay về `pFirst`", nếu không nó sẽ dừng ngay lập tức. Để giải phóng danh sách, trước hết **cắt vòng**, rồi xóa từng nút như với danh sách liên kết đơn.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **So sánh bốn loại**: đơn (một liên kết, kết thúc ở `nullptr`), có thứ tự (giá trị đã sắp, dừng sớm), đôi (`pPrev` và `pNext`), vòng (nút cuối → nút đầu, không có `nullptr`).
> - **Lần vết `search4X`, `removeAllXs2` và `findX`** trên một danh sách nhỏ: đếm số nút được xét; nói rõ giá trị trả về.
> - **Vì sao `pHead &&` đứng trước**: phép tính ngắn mạch bảo vệ khỏi việc giải tham chiếu `nullptr`.
> - **Xóa trong danh sách đôi**: viết hai lệnh cập nhật liên kết và trường hợp đặc biệt của nút đầu; dời `cur` trước khi `delete`.
> - **Duyệt danh sách vòng**: dừng khi quay về `pFirst`; kiểm tra riêng nút đầu; một vòng chỉ có một nút thì trỏ tới chính nó.
> - **Vẽ sơ đồ con trỏ** trước và sau mỗi thao tác, và chỉ rõ mọi liên kết bị thay đổi.
> - **Ưu điểm / cái giá**: danh sách đôi = đi lùi được và xóa dễ, nhưng nhiều liên kết phải duy trì hơn; có thứ tự = dừng sớm được, nhưng khi chèn phải tìm đúng chỗ.

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Danh sách có thứ tự dùng được tìm kiếm nhị phân."** Không: không có cách truy cập trực tiếp vào giữa; bạn vẫn đi từng nút, nhưng có thể **dừng sớm** (S9).
- **"Dời `pHead` trong `search4X` làm mất danh sách."** Ở đây thì không: `pHead` là một bản sao (truyền tham trị). Sẽ mất nếu truyền tham chiếu (S10).
- **"Trong danh sách đôi cần `prev` để xóa một nút."** Không: `cur->pPrev` cho ngay nút đó (S13).
- **"Xóa `cur` rồi mới chuyển sang `cur->pNext`."** Làm vậy là đọc vùng nhớ đã giải phóng; hãy dời trước, rồi mới xóa (S13).
- **"Danh sách vòng kết thúc ở `nullptr`."** Nó không bao giờ như vậy; một phép kiểm tra `nullptr` sẽ lặp mãi (S14, S16).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Danh sách liên kết đơn | `pHead`; mỗi `pNext` → nút kế; nút cuối → `nullptr` | S3–S5 |
| Các loại danh sách | có thứ tự, liên kết đôi, vòng | S6 |
| Danh sách có thứ tự | giá trị đã sắp; các thao tác gồm cả trộn | S7–S8 |
| Dừng sớm | dừng khi `data >= x` | S9–S10 |
| Nút liên kết đôi | `pPrev`, `pNext`; hai đầu là `nullptr` | S11–S12 |
| Xóa mọi X (danh sách đôi) | nối lại cả hai nút kề; dời `pHead` với nút đầu | S13 |
| Danh sách vòng | nút cuối → nút đầu; một nút → chính nó | S14–S15 |
| Tìm trong vòng | kiểm tra `pFirst`, rồi lặp cho tới khi quay về `pFirst` | S16 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **ordered linked list** (danh sách liên kết có thứ tự) | danh sách liên kết mà giá trị được giữ theo thứ tự tăng dần |
| **early stop** (dừng sớm) | kết thúc việc tìm kiếm ngay khi giá trị đã vượt quá giá trị cần tìm |
| **merge** (trộn) | gộp hai danh sách có thứ tự thành một danh sách có thứ tự |
| **doubly linked list** (danh sách liên kết đôi) | mỗi nút nối tới cả nút trước và nút sau |
| **`pPrev`** | liên kết tới nút đứng trước |
| **circular linked list** (danh sách liên kết vòng) | nút cuối nối ngược về nút đầu |
| **`pFirst`** | con trỏ vào một danh sách vòng |
| **full circle** (một vòng trọn vẹn) | đi quanh danh sách vòng cho tới khi gặp lại điểm xuất phát |

## Câu hỏi ôn tập

1. Một danh sách liên kết đơn rỗng được biểu diễn thế nào? Nút cuối trỏ tới đâu?
2. Vì sao việc tìm kiếm trong danh sách có thứ tự có thể dừng sớm? Lần vết `search4X` với x = 6 trong `2 4 7 9`.
3. Vì sao `search4X` dời `pHead` mà vẫn an toàn?
4. Vẽ một nút và một danh sách liên kết đôi. `pPrev` của nút đầu và `pNext` của nút cuối là gì?
5. Trong `removeAllXs2`, chuyện gì xảy ra khi nút bị xóa là nút đầu? Là nút cuối?
6. Vì sao `cur = cur->pNext;` phải đứng trước `delete tmp;`?
7. Một danh sách vòng có một nút trông như thế nào?
8. Vì sao `findX` kiểm tra `pFirst->data` trước vòng lặp?
9. Nêu một ưu điểm và một cái giá của danh sách liên kết đôi so với danh sách liên kết đơn.

> [!question]- Đáp án ngắn
> 1. Bằng `pHead == nullptr`; `pNext` của nút cuối là `nullptr` (S3–S4).
> 2. Mọi giá trị phía sau đều lớn hơn, nên một khi giá trị đã vượt x thì x không thể xuất hiện nữa. Với 6: 2 → 4 → 7 (7 ≥ 6, dừng); 7 ≠ 6 → `nullptr` (S9–S10).
> 3. Nó là bản sao của con trỏ của nơi gọi (truyền tham trị) (S10).
> 4. Mỗi nút có `pPrev`, dữ liệu và `pNext`; `pPrev` của nút đầu và `pNext` của nút cuối là `nullptr` (S11).
> 5. Nút đầu: nó không có `pPrev`, nên `pHead` dời sang nút kế tiếp. Nút cuối: nó không có `pNext`, nên chỉ `pNext` của nút trước được cập nhật (S13).
> 6. Sau `delete`, vùng nhớ của nút không còn là của ta; đọc `pNext` của nó là dùng vùng nhớ đã giải phóng (S13).
> 7. Một nút duy nhất có `pNext` trỏ tới chính nó (S14).
> 8. Vòng lặp dừng khi quay về `pFirst`, nên nó không bao giờ xét chính `pFirst` (S16).
> 9. Ưu điểm: đi lùi được, và xóa một nút mà không phải tìm nút đứng trước. Cái giá: thêm một con trỏ mỗi nút và nhiều liên kết phải cập nhật hơn (S11–S13).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 8 (local source)` (*Week 8: Linked Lists*, slide 1–16), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về bộ nhớ động và cấu trúc liên kết.
- Walter Savitch, *Absolute C++*: chương về cấu trúc dữ liệu liên kết.

Bài trước: [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Chủ đề 6]] · Bài sau: [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Chủ đề 7]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
