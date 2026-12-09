---
title: "Bài 8 — Danh sách liên kết: Đơn, Đôi và Vòng (Linked Lists: Singly, Doubly, and Circular)"
note_id: cs160-lecture-8
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "8"
order: 80
sources:
  - "CS160_Week8.pdf (slides 1–16)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "6895c505fe89"
tags: [cs160, linked-lists, doubly-linked-list, circular-linked-list, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week8.pdf` (slide 1–16). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, sơ đồ bộ nhớ, lời giải mẫu và code chạy được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Bài 7.2]]: con trỏ, cấp phát động và các khái niệm cơ bản về danh sách liên kết đơn.

## Tổng quan

Trong đề cương CS160 (§5), Chủ đề 8 đề cập đến **danh sách liên kết (đơn, đôi và vòng)** (việc ánh xạ tới `CS160_Week8.pdf` được suy ra từ tiêu đề *Week 8: Linked Lists*, S1). Tiếp nối [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Bài 7.2]], bài giảng này ôn lại biểu diễn danh sách liên kết đơn (singly linked list) cùng các bài tập thao tác nút trọng tâm, sau đó giới thiệu ba biến thể danh sách liên kết theo đúng thứ tự slide (S2, S6): **danh sách liên kết có thứ tự (ordered linked list)**, **danh sách liên kết đôi (doubly linked list)** và **danh sách liên kết vòng (circular linked list)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- mô tả trạng thái rỗng và cấu trúc chuỗi nút của danh sách liên kết đơn thông qua `pHead`, `pNext` và `nullptr` (S3–S4);
- cài đặt các thao tác phổ biến trên danh sách liên kết đơn — chèn sau/trước nút `K`, xóa nút `X` và loại bỏ các nút trùng lặp nhưng giữ lại nút đầu tiên của mỗi giá trị (S5, Bổ sung);
- phát biểu bất biến thứ tự của danh sách liên kết có thứ tự và giải thích cơ chế dừng sớm trong `search4X` (S7–S10);
- định nghĩa cấu trúc nút của danh sách liên kết đôi với `pPrev` và `pNext`, theo dõi hai đầu `nullptr` và giải thích cách `removeAllXs2` cập nhật liên kết lân cận lẫn `pHead` an toàn (S11–S13);
- giải thích cấu trúc vòng của danh sách liên kết vòng (bao gồm trường hợp 1 nút tự trỏ chính mình) và chứng minh vì sao `findX` dừng đúng sau một vòng quanh `pFirst` (S14–S16).

## 1. Ôn tập danh sách liên kết đơn

### 1.1 Danh sách rỗng và cấu trúc chuỗi liên kết

Một danh sách liên kết đơn khởi đầu là **danh sách rỗng**, được biểu diễn bằng một con trỏ rỗng thường đặt tên là **`pHead`** (S3):

```text
pHead = nullptr   (empty list)
```

Khi không rỗng, danh sách tạo thành một chuỗi tuyến tính các nút (S4):

```text
pHead --> [ data | pNext ] --> [ data | pNext ] --> ... --> [ data | nullptr ]
```

- **`pHead`** trỏ tới `Node` đầu tiên (S4).
- Trường **`pNext`** của mỗi nút trỏ tới nút kế tiếp trong dãy (S4).
- Trường `pNext` của nút cuối cùng trỏ tới **`nullptr`** (S4).

### 1.2 Định nghĩa nút và các thao tác phổ biến

Slide 5 định nghĩa cấu trúc nút của danh sách liên kết đơn như sau:

```cpp
struct Node {
    int val;
    Node* pNext;
};
```

*(Lưu ý: Slide 5 đặt tên trường số nguyên là `val`, trong khi các Slide 10, 11, 13 và 16 dùng tên `data`; cả hai đều chỉ dữ liệu chứa trong nút.)*

Bài giảng đặt ra bốn hàm thao tác phổ biến trên danh sách liên kết đơn để sinh viên cài đặt (S5):

1. Chèn một nút mới có giá trị `X` **sau** nút `K` (S5).
2. Chèn một nút mới có giá trị `X` **trước** nút `K` (S5).
3. Xóa một nút `X` (S5).
4. Xóa tất cả các nút trùng lặp nhưng **giữ lại nút đầu tiên** của mỗi giá trị (S5).

> [!example] Bổ sung (Supplementary) — hướng dẫn thiết kế cho các thao tác ở Slide 5
> Mỗi thao tác ở Slide 5 rèn luyện một mẫu cập nhật con trỏ đặc trưng:
>
> 1. **Chèn `X` sau nút `K`.** Xác định nút `K` (được truyền trực tiếp qua `Node* k` hoặc tìm theo giá trị `K`). Cấp phát `Node* n = new Node{x, k->pNext};` rồi cập nhật `k->pNext = n;`. Vì `k->pNext` được đọc *trước* khi ghi đè, phần đuôi phía sau không bị thất lạc và `pHead` không bao giờ thay đổi.
> 2. **Chèn `X` trước nút `K`.** Khác với chèn sau `K`, chèn *trước* `K` phải sửa đổi con trỏ đang **trỏ tới `K`**. Nếu `K == pHead`, con trỏ đó chính là `pHead` (do đó phải truyền `Node*& pHead` theo tham chiếu hoặc trỏ gián tiếp qua `Node** link = &pHead`). Với `Node** link = &pHead`, duyệt `while (*link && *link != K) link = &((*link)->pNext);` rồi nối vào bằng `*link = new Node{x, *link};` — cách này xử lý đồng nhất cả trường hợp đầu danh sách lẫn nút ở giữa.
> 3. **Xóa một nút `X`.** Duyệt bằng `Node** link = &pHead` (hoặc con trỏ `prev` đi sau) cho tới khi `*link` trỏ đúng nút cần xóa, lưu `Node* victim = *link;`, nối tắt qua `*link = victim->pNext;`, rồi giải phóng bộ nhớ bằng `delete victim;`.
> 4. **Xóa toàn bộ nút trùng lặp, giữ lại nút đầu tiên.** Khi không dùng bảng băm phụ trợ, đặt con trỏ vòng ngoài `cur` chạy từ `pHead`, và dùng con trỏ vòng trong `runner = cur` quét phần còn lại trong khi `runner->pNext != nullptr`: mỗi khi `runner->pNext->val == cur->val`, tách nút và gọi `delete runner->pNext` mà không dịch `runner`; ngược lại mới dịch `runner = runner->pNext`. Cách làm này giữ nguyên lần xuất hiện đầu tiên của mọi giá trị với chi phí thời gian $O(n^2)$ và bộ nhớ phụ $O(1)$. Mã nguồn C++17 chạy được cho cả bốn thao tác nằm ở Mục 5.

## 2. Danh sách liên kết có thứ tự

### 2.1 Động cơ và bất biến thứ tự

Slide 6 giới thiệu ba loại danh sách liên kết khác ngoài danh sách liên kết đơn chưa sắp xếp:

- **Ordered Linked List** — Danh sách liên kết có thứ tự (S6)
- **Doubly Linked List** — Danh sách liên kết đôi (S6)
- **Circular Linked List** — Danh sách liên kết vòng (S6)

Trong **danh sách liên kết có thứ tự**, các nút được sắp xếp theo thứ tự tăng dần không giảm (S7):

```text
pHead --> [ a_1 | ] --> [ a_2 | ] --> [ a_3 | ] --> ... --> [ a_N | nullptr ]
```

trong đó giá trị các nút thỏa mãn bất biến thứ tự (S7):

$$
a_1 \le a_2 \le a_3 \le \cdots \le a_N
$$

Các thao tác tiêu biểu trên danh sách liên kết có thứ tự gồm (S8):

- Tạo danh sách liên kết có thứ tự (S8)
- Tìm một nút có giá trị `X` (S8)
- Chèn một nút mới có giá trị `X` (S8)
- Xóa một nút có giá trị `X` (S8)
- Xóa tất cả các nút có giá trị `X` (S8)
- Trộn hai danh sách có thứ tự thành một danh sách (S8)

### 2.2 Dừng sớm khi duyệt và hàm `search4X`

Nhờ giá trị các nút đã được xếp theo thứ tự, khi duyệt tìm giá trị `X`, bạn **không** cần đi hết tới `nullptr` nếu `X` không tồn tại: có thể dừng ngay khi gặp nút có giá trị lớn hơn `X` (S9). Ví dụ trong sơ đồ Slide 9, `pCur` dừng tại $a_3$ nếu $a_3 > X$ (S9):

```text
pHead --> [ a_1 | ] --> [ a_2 | ] --> [ a_3 | ] --> [ a_4 | ] --> ...
                                         ^
                                         |
                                        pCur  (stops if a_3 > X)
```

Slide 10 cung cấp đoạn mã C++ cho hàm tìm kiếm dừng sớm:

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

> [!note] Bổ sung (Supplementary) — phân tích `search4X`, chèn có thứ tự và trộn hai danh sách
> Một số chi tiết quan trọng giúp hàm `search4X` ở Slide 10 vừa ngắn gọn vừa an toàn:
>
> - **Truyền tham trị `pHead`:** Vì `pHead` có kiểu `Node*` (không phải `Node*&`), câu lệnh `pHead = pHead->pNext;` bên trong `search4X` chỉ dịch bản sao cục bộ và giữ nguyên con trỏ `pHead` ở nơi gọi.
> - **Đánh giá đoản mạch (short-circuit):** Biểu thức `pHead && pHead->data < x` kiểm tra `pHead != nullptr` *trước* khi truy cập `pHead->data`, tránh lỗi giải tham chiếu con trỏ null khi danh sách rỗng hoặc `x` lớn hơn mọi phần tử.
> - **Vì sao dùng `pHead->data < x` thay vì `!=`:** Dừng tại nút đầu tiên có `data >= x` xử lý được cả hai tình huống: khớp đúng (`data == x`) và vượt quá (`data > x`). Lệnh `if (pHead && pHead->data == x)` sau vòng lặp tách bạch hai kết quả: nếu đã đi tới `nullptr` hoặc dừng ở giá trị lớn hơn hẳn `x`, hàm trả về `nullptr`.
> - **Độ phức tạp trường hợp xấu nhất vẫn là $O(n)$:** Khác với mảng đã sắp xếp, danh sách liên kết không có truy cập ngẫu nhiên $O(1)$ tới phần tử giữa nên không áp dụng được tìm kiếm nhị phân trực tiếp; dừng sớm giúp giảm trung bình khoảng một nửa số bước khi tìm kiếm thất bại trong miền giá trị, nhưng trường hợp xấu nhất vẫn là $O(n)$.
> - **Chèn có thứ tự và trộn danh sách:** Để chèn `x` mà vẫn bảo toàn $a_1 \le a_2 \le \cdots \le a_N$, duyệt tới nút đầu tiên có `data >= x` (giữ con trỏ `prev` hoặc `Node** link`) rồi chèn nút mới ngay trước nút đó. Để trộn hai danh sách có thứ tự, lặp lại thao tác nối nút đầu nhỏ hơn bằng con trỏ đuôi (hoặc nút giả) trong thời gian $O(n + m)$ mà không cần cấp phát nút mới.

## 3. Danh sách liên kết đôi

### 3.1 Cấu trúc nút hai liên kết và con trỏ hai đầu

Trong **danh sách liên kết đôi (doubly linked list)**, mỗi `Node` có **hai liên kết**: `pPrev` (trỏ lùi về nút trước) và `pNext` (trỏ tiến tới nút sau) (S11):

```cpp
struct Node {
    int data;
    Node* pNext, *pPrev;
};
```

Các bất biến ở hai đầu danh sách là (S11):

- Con trỏ **`pPrev`** của nút đầu tiên trỏ tới **`nullptr`** (S11).
- Con trỏ **`pNext`** của nút cuối cùng trỏ tới **`nullptr`** (S11).

```text
pHead --> [ nullptr | a_1 | ] <---> [ | a_2 | ] <---> [ | a_3 | ] <---> ... <---> [ | a_N | nullptr ]
```

Slide 12 liệt kê các thao tác phổ biến trên danh sách liên kết đôi:

- Tạo danh sách liên kết đôi (S12)
- Chèn một nút mới vào đầu danh sách (S12)
- Chèn một nút mới `X` sau nút `K` (S12)
- Chèn một nút mới `X` trước nút `K` (S12)
- Xóa một nút có giá trị `X` (S12)
- Xóa tất cả các nút có giá trị `X` (S12)

### 3.2 Xóa tất cả các nút có giá trị `X`: `removeAllXs2`

Slide 13 minh họa hàm xóa mọi nút có `data == x` trong danh sách liên kết đôi:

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

Ba chú thích trong Slide 13 làm rõ vai trò của từng phần trong hàm (S13):

1. **Duyệt bằng một con trỏ (`while (cur)`):** Nhờ có **liên kết đôi** (`pPrev` và `pNext`), ta chỉ cần duyệt bằng `cur` mà không phải giữ thêm con trỏ `prev` đi kèm (S13).
2. **Kiểm tra nút kề hợp lệ (`if (cur->pNext)` và `if (cur->pPrev)`):** Trước khi truy cập `cur->pNext->pPrev` hay `cur->pPrev->pNext`, phải chắc chắn nút lân cận tồn tại (khác `nullptr`) (S13).
3. **Cập nhật `pHead` (`else pHead = cur->pNext;`):** Khi `cur->pPrev` bằng `nullptr`, `cur` chính là nút đầu hiện tại, nên khi xóa nó cần cập nhật `pHead` (được truyền tham chiếu `Node* &pHead`) sang `cur->pNext` (S13).

> [!note] Bổ sung (Supplementary) — kiểm tra bốn trường hợp, thứ tự giải phóng và chèn trong danh sách liên kết đôi
> **Vì sao `removeAllXs2` đúng trong cả bốn trường hợp cấu trúc:**
>
> | Trường hợp của `cur` | `cur->pNext` | `cur->pPrev` | Tác dụng của ba dòng nối lại liên kết |
> | --- | --- | --- | --- |
> | Nút ở giữa | khác null | khác null | `pPrev` của nút sau trỏ tới nút trước; `pNext` của nút trước trỏ tới nút sau; `pHead` giữ nguyên. |
> | Nút đầu (kích thước $\ge 2$) | khác null | `nullptr` | `pPrev` của nút đầu mới thành `nullptr`; nhánh `else` cập nhật `pHead` thành `cur->pNext`. |
> | Nút cuối (kích thước $\ge 2$) | `nullptr` | khác null | Bỏ qua `if` đầu một cách an toàn; `pNext` của nút trước thành `nullptr`. |
> | Nút duy nhất (kích thước $= 1$) | `nullptr` | `nullptr` | Bỏ qua `if` đầu; nhánh `else` đặt `pHead = nullptr`. |
>
> **Thứ tự tiến con trỏ và giải phóng:** Viết `Node* tmp = cur; cur = cur->pNext; delete tmp;` giúp dịch `cur` sang nút kế *trước* khi giải phóng `tmp`. Nếu đảo ngược thành `delete cur; cur = cur->pNext;`, chương trình sẽ đọc `cur->pNext` từ vùng nhớ đã giải phóng — lỗi hành vi không xác định (use-after-free).
>
> **Chèn `X` trước hoặc sau nút `K` cho trước (S12):** Trong danh sách liên kết đôi, khi đã có con trỏ `K`, việc chèn *trước* `K` chỉ mất $O(1)$ mà không cần tìm từ `pHead`:
>
> ```cpp
> Node* n = new Node{x, K, K->pPrev};
> if (K->pPrev) K->pPrev->pNext = n;
> else pHead = n;
> K->pPrev = n;
> ```
>
> Lưu ý bất biến: phải cập nhật `K->pPrev->pNext` (theo giá trị `K->pPrev` cũ) *trước* khi ghi đè `K->pPrev = n`.

## 4. Danh sách liên kết vòng

### 4.1 Cấu trúc vòng và trường hợp một nút

**Danh sách liên kết vòng (circular linked list)** là danh sách liên kết đơn trong đó **nút cuối cùng trỏ ngược về nút đầu tiên** thay vì trỏ tới `nullptr` (S14). Slide 14 dùng tên **`pFirst`** cho con trỏ đầu vào:

- **Danh sách vòng nhiều nút ($N \ge 2$):** `pFirst` trỏ tới $a_1$, nối tiếp qua $a_2 \to a_3 \to \cdots \to a_N$, và `pNext` của $a_N$ trỏ ngược về $a_1$ (S14).
- **Danh sách vòng chỉ có MỘT nút ($N = 1$):** `pFirst` trỏ tới $a_1$, và `pNext` của $a_1$ trỏ tới **chính nó** (`pFirst->pNext == pFirst`) (S14).

```text
One node:   pFirst --> [ a_1 | * ]--+
                         ^          |
                         +----------+

N nodes:    pFirst --> [ a_1 | ] --> [ a_2 | ] --> ... --> [ a_N | * ]
                         ^                                         |
                         +-----------------------------------------+
```

Slide 15 liệt kê các thao tác phổ biến trên danh sách liên kết vòng:

- Tạo danh sách liên kết vòng (S15)
- Tìm `X` trong danh sách (S15)
- Chèn nút mới `X` sau nút `K` (S15)
- Chèn nút mới `X` trước nút `K` (S15)
- Xóa một nút có giá trị `X` (S15)
- Xóa tất cả các nút có giá trị `X` (S15)

### 4.2 Điều kiện dừng hết một vòng trong `findX`

Vì không có nút nào trong danh sách liên kết vòng khác rỗng có `pNext == nullptr`, vòng lặp kiểu `while (pCur != nullptr)` sẽ chạy vô hạn! Do đó, bạn phải **đảm bảo dừng lại khi đã đi hết cả danh sách** (S16). Slide 16 cài đặt `findX` như sau:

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

Như chú thích trên Slide 16: `pCur` **bắt đầu từ nút thứ 2** (`pFirst->pNext`) và **kết thúc một vòng tròn khi gặp lại `pFirst`** (`pCur != pFirst`) (S16).

> [!note] Bổ sung (Supplementary) — theo dõi `findX` trên 0, 1 và $N$ nút (cùng các cập nhật vòng)
> Hãy kiểm chứng mọi trường hợp biên của `findX` trên Slide 16:
>
> 1. **Danh sách rỗng (`pFirst == nullptr`):** `!pFirst` đúng nên `findX` trả về `nullptr` ngay lập tức mà không giải tham chiếu con trỏ null.
> 2. **Giá trị cần tìm nằm ngay tại `pFirst` (`pFirst->data == x`):** Trả về `pFirst` ngay ở dòng đầu tiên.
> 3. **Danh sách 1 nút, không tìm thấy (`pFirst->pNext == pFirst`, `pFirst->data != x`):** `pCur` được gán bằng `pFirst->pNext`, tức là bằng chính `pFirst`. Điều kiện `while (pCur != pFirst && ...)` sai ngay từ đầu nên vòng lặp chạy 0 lần. Sau đó `if (pCur->data == x)` kiểm tra `pFirst->data == x` (đã biết là sai), và `findX` trả về `nullptr`.
> 4. **Danh sách $N \ge 2$ nút, tìm thấy ở $a_k$ ($k \ge 2$):** `pCur` xuất phát ở $a_2$ và tiến tới khi `pCur->data == x`, thoát vòng lặp với `pCur != pFirst` và trả về `pCur`.
> 5. **Danh sách $N \ge 2$ nút, không tìm thấy:** `pCur` lần lượt đi qua $a_2, \dots, a_N$ rồi quay về `pFirst`, kết thúc vòng lặp. Do `pFirst->data != x` đã được kiểm tra ở dòng đầu, `if (pCur->data == x)` sai và `findX` trả về `nullptr`.
>
> **Vì sao không khởi tạo `pCur = pFirst` rồi viết `while (pCur != pFirst)`?** Vòng lặp đó sẽ không chạy dù chỉ một lần. Bắt đầu từ `pFirst->pNext` sau khi đã kiểm tra `pFirst` (như Slide 16) hoặc dùng vòng lặp `do { ... } while (pCur != pFirst);` giải quyết triệt để vấn đề này.
>
> **Mẹo khi chèn và xóa trong danh sách vòng:** Khi chèn trước `pFirst` hoặc xóa `pFirst` trong danh sách liên kết vòng đơn chỉ lưu `pFirst`, bạn cũng phải tìm nút cuối (nút có `pNext == pFirst`) để chỉnh `pNext` của nó trỏ sang nút đầu mới — và nếu xóa nút duy nhất thì đặt `pFirst = nullptr`. Nếu lưu `pTail` thay cho `pFirst` (khi đó nút đầu là `pTail->pNext`), ta tránh được việc quét cả vòng khi chèn/xóa ở đầu, đưa cả hai thao tác về $O(1)$.

## 5. Bổ sung (Supplementary) — Cài đặt C++17 đầy đủ và mô phỏng bằng Python

### 5.1 Chương trình C++17 đã kiểm chứng (danh sách đơn, có thứ tự, đôi và vòng)

Chương trình C++17 độc lập dưới đây cài đặt các bài tập danh sách liên kết đơn ở Slide 5, hàm `search4X` ở Slide 10, các thao tác danh sách liên kết đôi ở Slide 12–13 (`insertBeforeDoubly`, `removeAllXs2`), và hàm `findX` ở Slide 16, đồng thời giải phóng toàn bộ bộ nhớ heap sạch sẽ.

```cpp
#include <iostream>
#include <vector>
using namespace std;

// --- 1. Singly / Ordered Linked List ---
struct SNode {
    int data;
    SNode* pNext;
};

SNode* buildSingly(const vector<int>& vals) {
    SNode* pHead = nullptr;
    SNode* pTail = nullptr;
    for (int v : vals) {
        SNode* node = new SNode{v, nullptr};
        if (!pHead) {
            pHead = pTail = node;
        } else {
            pTail->pNext = node;
            pTail = node;
        }
    }
    return pHead;
}

void printSingly(SNode* pHead) {
    cout << "[";
    for (SNode* cur = pHead; cur != nullptr; cur = cur->pNext) {
        cout << cur->data;
        if (cur->pNext) cout << " -> ";
    }
    cout << "]";
}

void freeSingly(SNode*& pHead) {
    while (pHead) {
        SNode* tmp = pHead;
        pHead = pHead->pNext;
        delete tmp;
    }
}

// Slide 5: Insert X after node K (first node with val == K)
bool insertAfterSingly(SNode* pHead, int k, int x) {
    SNode* cur = pHead;
    while (cur && cur->data != k) cur = cur->pNext;
    if (!cur) return false;
    cur->pNext = new SNode{x, cur->pNext};
    return true;
}

// Slide 5: Insert X before node K (first node with val == K)
bool insertBeforeSingly(SNode*& pHead, int k, int x) {
    SNode** link = &pHead;
    while (*link && (*link)->data != k) {
        link = &((*link)->pNext);
    }
    if (!*link) return false;
    *link = new SNode{x, *link};
    return true;
}

// Slide 5: Remove first node with value X
bool removeSingly(SNode*& pHead, int x) {
    SNode** link = &pHead;
    while (*link && (*link)->data != x) {
        link = &((*link)->pNext);
    }
    if (!*link) return false;
    SNode* victim = *link;
    *link = victim->pNext;
    delete victim;
    return true;
}

// Slide 5: Remove all duplicated nodes keeping the first one of each
void removeDuplicatesKeepFirst(SNode* pHead) {
    for (SNode* cur = pHead; cur != nullptr; cur = cur->pNext) {
        SNode* runner = cur;
        while (runner->pNext) {
            if (runner->pNext->data == cur->data) {
                SNode* dup = runner->pNext;
                runner->pNext = dup->pNext;
                delete dup;
            } else {
                runner = runner->pNext;
            }
        }
    }
}

// Slide 10: Search in ordered singly linked list
SNode* search4X(SNode* pHead, int x) {
    while (pHead && pHead->data < x)
        pHead = pHead->pNext;
    if (pHead && pHead->data == x) return pHead;
    else return nullptr;
}

// --- 2. Doubly Linked List ---
struct DNode {
    int data;
    DNode* pNext, *pPrev;
};

DNode* buildDoubly(const vector<int>& vals) {
    DNode* pHead = nullptr;
    DNode* pTail = nullptr;
    for (int v : vals) {
        DNode* node = new DNode{v, nullptr, pTail};
        if (!pHead) {
            pHead = pTail = node;
        } else {
            pTail->pNext = node;
            pTail = node;
        }
    }
    return pHead;
}

void printDoublyForwardBackward(DNode* pHead) {
    cout << "fwd=[";
    DNode* tail = nullptr;
    for (DNode* cur = pHead; cur != nullptr; cur = cur->pNext) {
        cout << cur->data;
        if (cur->pNext) cout << " <-> ";
        tail = cur;
    }
    cout << "] bwd=[";
    for (DNode* cur = tail; cur != nullptr; cur = cur->pPrev) {
        cout << cur->data;
        if (cur->pPrev) cout << " <-> ";
    }
    cout << "]";
}

void freeDoubly(DNode*& pHead) {
    while (pHead) {
        DNode* tmp = pHead;
        pHead = pHead->pNext;
        delete tmp;
    }
}

// Slide 12: Insert X before a given node pointer K in doubly linked list
void insertBeforeDoubly(DNode*& pHead, DNode* K, int x) {
    if (!K) return;
    DNode* node = new DNode{x, K, K->pPrev};
    if (K->pPrev) K->pPrev->pNext = node;
    else pHead = node;
    K->pPrev = node;
}

// Slide 13: Remove all nodes with value x
void removeAllXs2(DNode* &pHead, int x) {
    DNode* cur = pHead;
    while (cur) {
        if (cur->data == x) {
            if (cur->pNext) cur->pNext->pPrev = cur->pPrev;
            if (cur->pPrev) cur->pPrev->pNext = cur->pNext;
            else pHead = cur->pNext;
            DNode* tmp = cur;
            cur = cur->pNext;
            delete tmp;
        }
        else cur = cur->pNext;
    }
}

// --- 3. Circular Linked List ---
struct CNode {
    int data;
    CNode* pNext;
};

CNode* buildCircular(const vector<int>& vals) {
    if (vals.empty()) return nullptr;
    CNode* pFirst = new CNode{vals[0], nullptr};
    CNode* pTail = pFirst;
    for (size_t i = 1; i < vals.size(); ++i) {
        pTail->pNext = new CNode{vals[i], nullptr};
        pTail = pTail->pNext;
    }
    pTail->pNext = pFirst;
    return pFirst;
}

// Slide 16: Find X in a circular linked list
CNode* findX(CNode* pFirst, int x) {
    if (!pFirst || pFirst->data == x) return pFirst;
    CNode* pCur = pFirst->pNext;
    while (pCur != pFirst && pCur->data != x)
        pCur = pCur->pNext;
    if (pCur->data == x) return pCur;
    return nullptr;
}

void printCircular(CNode* pFirst) {
    cout << "(";
    if (pFirst) {
        CNode* cur = pFirst;
        do {
            cout << cur->data;
            cur = cur->pNext;
            if (cur != pFirst) cout << " -> ";
        } while (cur != pFirst);
        cout << " -> back to " << pFirst->data;
    }
    cout << ")";
}

void freeCircular(CNode*& pFirst) {
    if (!pFirst) return;
    CNode* cur = pFirst->pNext;
    while (cur != pFirst) {
        CNode* tmp = cur;
        cur = cur->pNext;
        delete tmp;
    }
    delete pFirst;
    pFirst = nullptr;
}

int main() {
    SNode* s = buildSingly({10, 20, 20, 30, 10});
    insertAfterSingly(s, 20, 25);
    insertBeforeSingly(s, 10, 5);
    removeSingly(s, 30);
    removeDuplicatesKeepFirst(s);
    cout << "Singly after ops: ";
    printSingly(s);
    cout << "\n";
    freeSingly(s);

    SNode* ord = buildSingly({2, 5, 8, 12, 19});
    cout << "search4X(8)=" << (search4X(ord, 8) ? "found" : "nullptr")
         << ", search4X(10)=" << (search4X(ord, 10) ? "found" : "nullptr") << "\n";
    freeSingly(ord);

    DNode* d = buildDoubly({7, 3, 7, 7, 9, 7});
    insertBeforeDoubly(d, d, 1);
    removeAllXs2(d, 7);
    cout << "Doubly after ops: ";
    printDoublyForwardBackward(d);
    cout << "\n";
    freeDoubly(d);

    CNode* c0 = buildCircular({});
    CNode* c1 = buildCircular({42});
    CNode* c4 = buildCircular({10, 20, 30, 40});
    cout << "Circular empty find(42): " << (findX(c0, 42) ? "found" : "nullptr") << "\n";
    cout << "Circular 1-node find(42): " << (findX(c1, 42) ? "found" : "nullptr")
         << ", find(99): " << (findX(c1, 99) ? "found" : "nullptr") << "\n";
    cout << "Circular 4-node ";
    printCircular(c4);
    cout << " find(30): " << (findX(c4, 30) ? "found" : "nullptr")
         << ", find(99): " << (findX(c4, 99) ? "found" : "nullptr") << "\n";
    freeCircular(c0);
    freeCircular(c1);
    freeCircular(c4);
    return 0;
}
```

Kết quả đã kiểm chứng (`g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`):

```text
Singly after ops: [5 -> 10 -> 20 -> 25]
search4X(8)=found, search4X(10)=nullptr
Doubly after ops: fwd=[1 <-> 3 <-> 9] bwd=[9 <-> 3 <-> 1]
Circular empty find(42): nullptr
Circular 1-node find(42): found, find(99): nullptr
Circular 4-node (10 -> 20 -> 30 -> 40 -> back to 10) find(30): found, find(99): nullptr
```

### 5.2 Mô phỏng cập nhật con trỏ và điều kiện dừng duyệt vòng bằng Python

Đoạn mã Python sau mô phỏng việc cập nhật con trỏ trên danh sách liên kết đôi (`removeAllXs2` và `insertBeforeDoubly`, kiểm tra tính đối xứng `pPrev`/`pNext` và bất biến `None` ở hai đầu sau mỗi thao tác) cùng điều kiện dừng khi duyệt danh sách liên kết vòng (`findX` trên vòng 0 nút, 1 nút và 4 nút).

```python
from dataclasses import dataclass
from typing import Optional


@dataclass
class DNode:
    data: int
    pNext: Optional["DNode"] = None
    pPrev: Optional["DNode"] = None


def build_doubly(vals: list[int]) -> Optional[DNode]:
    head = tail = None
    for v in vals:
        node = DNode(v, None, tail)
        if head is None:
            head = tail = node
        else:
            tail.pNext = node
            tail = node
    return head


def verify_doubly_invariants(head: Optional[DNode]) -> list[int]:
    if head is None:
        return []
    assert head.pPrev is None
    fwd, cur, tail = [], head, None
    while cur is not None:
        fwd.append(cur.data)
        if cur.pNext is not None:
            assert cur.pNext.pPrev is cur
        tail = cur
        cur = cur.pNext
    assert tail.pNext is None
    bwd = []
    cur = tail
    while cur is not None:
        bwd.append(cur.data)
        cur = cur.pPrev
    assert fwd == list(reversed(bwd))
    return fwd


def insert_before_doubly(head: Optional[DNode], target: Optional[DNode], x: int) -> Optional[DNode]:
    if target is None:
        return head
    node = DNode(x, target, target.pPrev)
    if target.pPrev is not None:
        target.pPrev.pNext = node
    else:
        head = node
    target.pPrev = node
    return head


def remove_all_xs_doubly(head: Optional[DNode], x: int) -> tuple[Optional[DNode], list[str]]:
    cur = head
    steps = []
    while cur is not None:
        if cur.data == x:
            if cur.pNext is not None:
                cur.pNext.pPrev = cur.pPrev
            if cur.pPrev is not None:
                cur.pPrev.pNext = cur.pNext
            else:
                head = cur.pNext
            steps.append(f"del({cur.data})->head={head.data if head else None}")
            cur = cur.pNext
        else:
            cur = cur.pNext
    return head, steps


@dataclass
class CNode:
    data: int
    pNext: Optional["CNode"] = None


def build_circular(vals: list[int]) -> Optional[CNode]:
    if not vals:
        return None
    first = CNode(vals[0])
    tail = first
    for v in vals[1:]:
        tail.pNext = CNode(v)
        tail = tail.pNext
    tail.pNext = first
    return first


def find_x_circular(first: Optional[CNode], x: int) -> tuple[Optional[CNode], list[int]]:
    if first is None:
        return None, []
    visited = [first.data]
    if first.data == x:
        return first, visited
    cur = first.pNext
    while cur is not first and cur.data != x:
        visited.append(cur.data)
        cur = cur.pNext
    if cur is not first:
        visited.append(cur.data)
    if cur.data == x:
        return cur, visited
    return None, visited


d = build_doubly([5, 5, 2, 5, 8, 5])
d = insert_before_doubly(d, d.pNext.pNext, 1)  # insert 1 before 2
print("doubly after insert_before(2, 1):", verify_doubly_invariants(d))
d, trace = remove_all_xs_doubly(d, 5)
print("doubly after removeAllXs2(5):", verify_doubly_invariants(d))
print("doubly trace:", trace)

for label, arr, target in [
    ("empty", [], 10),
    ("1-node-hit", [7], 7),
    ("1-node-miss", [7], 9),
    ("4-node-hit", [10, 20, 30, 40], 30),
    ("4-node-miss", [10, 20, 30, 40], 99),
]:
    c = build_circular(arr)
    node, visited = find_x_circular(c, target)
    print(f"{label} find({target}): found={node.data if node else None}, visited={visited}")
# doubly after insert_before(2, 1): [5, 5, 1, 2, 5, 8, 5]
# doubly after removeAllXs2(5): [1, 2, 8]
# doubly trace: ['del(5)->head=5', 'del(5)->head=1', 'del(5)->head=1', 'del(5)->head=1']
# empty find(10): found=None, visited=[]
# 1-node-hit find(7): found=7, visited=[7]
# 1-node-miss find(9): found=None, visited=[7]
# 4-node-hit find(30): found=30, visited=[10, 20, 30]
# 4-node-miss find(99): found=None, visited=[10, 20, 30, 40]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Tìm kiếm trên danh sách liên kết có thứ tự trong trường hợp xấu nhất vẫn là $O(n)$.** Cơ chế dừng sớm trong `search4X` tránh duyệt qua các nút có `data > x`, giúp tìm kiếm thất bại với giá trị nhỏ kết thúc nhanh hơn, nhưng ta vẫn không thể nhảy thẳng tới phần tử giữa trong $O(1)$ như tìm kiếm nhị phân trên mảng (S9–S10).
- **Thao tác trên danh sách liên kết đôi phải kiểm tra `nullptr` cho *cả* `cur->pPrev` lẫn `cur->pNext`.** Bỏ sót `if (cur->pNext)` sẽ gây lỗi khi xóa nút cuối, còn bỏ sót `if (cur->pPrev) ... else pHead = cur->pNext;` sẽ gây lỗi ở nút đầu hoặc làm `pHead` trỏ vào vùng nhớ rác (S11, S13).
- **Luôn dịch `cur` trước khi `delete` khi vừa duyệt vừa xóa.** Trong `removeAllXs2`, lưu `Node* tmp = cur;`, dịch `cur = cur->pNext;`, rồi *sau đó* mới `delete tmp;` để tránh đọc `cur->pNext` từ vùng nhớ heap đã giải phóng (S13).
- **Danh sách liên kết vòng 1 nút không có `pNext == nullptr`.** Nút duy nhất tự trỏ về chính nó (`pFirst->pNext == pFirst`); chỉ có danh sách vòng rỗng mới có `pFirst == nullptr` (S14).
- **Duyệt danh sách vòng phải dừng theo `pCur == pFirst`, không phải `pCur == nullptr`.** Dùng điều kiện dừng `nullptr` trên danh sách vòng sẽ gây lặp vô hạn; `findX` tránh điều này bằng cách kiểm tra `pFirst` trước rồi đi tiếp từ `pFirst->pNext` cho đến khi gặp lại `pFirst` (S16).
- **Biến thể về cấu trúc liên kết và biến thể về thứ tự giá trị.** "Có thứ tự" (ordered) là một **bất biến về giá trị** ($a_1 \le a_2 \le \cdots \le a_N$), trong khi "đơn" (singly), "đôi" (doubly) và "vòng" (circular) mô tả **cấu trúc con trỏ**; trong thực tế, danh sách đôi hoặc vòng hoàn toàn có thể đồng thời được duy trì có thứ tự (S6–S7, S11, S14).

## Tóm tắt

- **Danh sách liên kết đơn** biểu diễn danh sách rỗng bằng `pHead = nullptr` và nối các nút qua `pNext` tới `nullptr` ở cuối; các bài tập trọng tâm gồm chèn trước/sau `K`, xóa `X` và khử trùng lặp mà giữ lại nút đầu tiên (S3–S5).
- **Danh sách liên kết có thứ tự** duy trì $a_1 \le a_2 \le \cdots \le a_N$, cho phép `search4X` dừng sớm ngay khi gặp `pHead->data >= x` (S7–S10).
- **Danh sách liên kết đôi** bổ sung `pPrev` bên cạnh `pNext` (với `nullptr` ở cả hai đầu), giúp `removeAllXs2` tách mọi nút khớp chỉ trong một lượt duyệt bằng `cur` nhờ các kiểm tra null cho nút kề và nhánh cập nhật `pHead` (S11–S13).
- **Danh sách liên kết vòng** nối nút cuối trở lại `pFirst` (với trường hợp 1 nút tự trỏ chính nó), nên `findX` kiểm tra `pFirst` trước rồi duyệt từ `pFirst->pNext` và dừng khi đi hết một vòng gặp lại `pFirst` (S14–S16).

## Câu hỏi ôn tập

1. Danh sách liên kết đơn rỗng được biểu diễn như thế nào, và giá trị `pNext` của nút cuối cùng trong danh sách khác rỗng là gì?
2. Vì sao chèn nút mới *trước* nút `K` trong danh sách liên kết đơn cần tham số `Node*& pHead` (hoặc `Node**`), còn chèn *sau* `K` thì không?
3. Trong hàm `search4X(Node* pHead, int x)` ở Slide 10, vì sao câu lệnh `pHead = pHead->pNext;` bên trong vòng lặp không làm hỏng `pHead` ở nơi gọi, và vì sao lệnh `if` sau vòng lặp phải kiểm tra `pHead && pHead->data == x`?
4. Giá trị của `pPrev` ở nút đầu tiên và `pNext` ở nút cuối cùng trong danh sách liên kết đôi là gì?
5. Trong hàm `removeAllXs2(Node* &pHead, int x)` ở Slide 13, điều gì xảy ra nếu `cur` là (a) nút đầu của danh sách 3 nút, (b) nút cuối của danh sách 3 nút và (c) nút duy nhất của danh sách 1 nút?
6. Vì sao lệnh `cur = cur->pNext;` phải chạy *trước* `delete tmp;` trong `removeAllXs2`?
7. Trong danh sách liên kết vòng chỉ có **một** nút, `pFirst->pNext` trỏ tới đâu?
8. Theo dõi hàm `findX(pFirst, x)` ở Slide 16 trên danh sách vòng 1 nút chứa `[42]` khi tìm `x = 99`. Vì sao vòng lặp `while` không chạy vô hạn?

> [!question]- Đáp án ngắn
> 1. Danh sách rỗng được biểu diễn bằng `pHead == nullptr`, và `pNext` của nút cuối cùng là `nullptr` (S3–S4).
> 2. Nếu `K` là nút đầu (`pHead`), chèn *trước* `K` làm thay đổi nút đầu nên phải cập nhật `pHead` của nơi gọi; chèn *sau* `K` chỉ sửa `K->pNext` (S5, Bổ sung).
> 3. `pHead` được truyền tham trị (`Node*`) nên chỉ bản sao cục bộ dịch chuyển; sau vòng lặp, `pHead` có thể bằng `nullptr` hoặc đang trỏ nút có `data > x`, vì vậy cần kiểm tra cả hai điều kiện để xác nhận tìm thấy (S10).
> 4. `pPrev` của nút đầu là `nullptr`, và `pNext` của nút cuối là `nullptr` (S11).
> 5. (a) `cur->pNext->pPrev` trở thành `nullptr` và nhánh `else` gán `pHead = cur->pNext`; (b) bỏ qua `if (cur->pNext)` và `cur->pPrev->pNext` trở thành `nullptr`; (c) bỏ qua `if (cur->pNext)` và nhánh `else` đặt `pHead = nullptr` (S13).
> 6. Khi `delete tmp` đã giải phóng nút, việc đọc `cur->pNext` (với `cur == tmp`) sẽ truy cập bộ nhớ đã giải phóng, gây lỗi hành vi không xác định (S13, Bổ sung).
> 7. Nó trỏ ngược về chính `pFirst` (`pFirst->pNext == pFirst`) (S14).
> 8. `pFirst->data == 99` sai nên `pCur = pFirst->pNext` gán `pCur = pFirst`; điều kiện `while (pCur != pFirst && ...)` sai ngay lập tức, rồi `if (pCur->data == 99)` cũng sai nên `findX` trả về `nullptr` (S16).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week8.pdf` (*Week 8: Linked Lists*, slide 1–16), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 8: Danh sách liên kết — đơn, đôi và vòng) và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — các chương về cấp phát bộ nhớ động và cấu trúc liên kết.
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — chương về cấu trúc dữ liệu liên kết.

Bài trước: [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Bài 7.2]] · Môn học: [[vi/Courses/CS160/index|CS160]]
