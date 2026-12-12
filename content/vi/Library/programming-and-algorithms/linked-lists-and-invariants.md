---
title: Chủ đề 7 — Danh sách liên kết và Bất biến cấu trúc (Linked Lists and Structural Invariants)
note_id: programming-and-algorithms-linked-lists-and-invariants
lang: vi
type: article
order: 107
sources:
  - "Programming: topic 7, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 48e304c67b0a
tags:
  - programming-and-algorithms
  - linked-lists
  - invariants
  - pointers
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 7, updated (local source)` (tới ngày 09/12/2026 bộ slide này có tên `Week 7 Updated (local teaching source)`; nội dung không đổi). **(S12)** nghĩa là "slide 12". Chủ đề này đi sâu hơn vào [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] và [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular|Bài 8]].
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Mọi lỗi danh sách liên kết đều đến từ việc đổi con trỏ sai thứ tự hoặc quên một con trỏ. Chủ đề này cho bạn một cách để chắc chắn: vẽ các nút, phát biểu các **bất biến cấu trúc (structural invariant)** (điều luôn phải đúng với chuỗi nút), và kiểm tra mỗi thao tác đều giữ được chúng. Bạn sẽ chèn, tìm, xóa và đảo ngược, và học các quy tắc sở hữu giúp ngăn rò rỉ và con trỏ treo.

Câu hỏi mở đầu (S3): có `head` và một con trỏ tới một nút nào đó, nhưng không có nút đứng trước, liệu có xóa được **đúng nút đó** trong thời gian hằng số không? Mẹo thường gặp là chép giá trị của nút kế tiếp vào nút đó rồi xóa nút kế tiếp. Mẹo này hỏng với nút **cuối cùng** (không có nút kế tiếp), và nó làm đổi **danh tính (identity)**: mọi con trỏ bên ngoài trỏ tới nút kế tiếp giờ bị treo, và nút bị "xóa" không phải nút được yêu cầu. Vậy là nó thay đổi hợp đồng.

Mục tiêu học tập (S2): vẽ các đối tượng trên heap phía sau `head` và `next`; chèn, tìm và xóa mà vẫn giữ nguyên chuỗi; phát biểu bất biến của danh sách và quy tắc sở hữu; so sánh danh sách với lưu trữ liền kề. Chương trình (S4): nút và duyệt; chèn và bài thực hành đầu tiên; xóa và bài thực hành thứ hai; bất biến, quyền sở hữu và chi phí; ôn tập.

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] (nút, duyệt, chèn vào đầu).

## 1. Nút và duyệt danh sách

### 1.1 Nút, head và các bất biến

Chèn gần đầu một **mảng** sẽ phải dời các giá trị phía sau; một **danh sách liên kết** lưu các nút riêng rẽ được nối bằng con trỏ, nhưng **tìm** một vị trí vẫn cần duyệt (S5).

```cpp
struct Node {
  int value;
  Node* next;
};
```

Mỗi nút lưu một giá trị và một liên kết tới nút kế tiếp; `nullptr` đánh dấu chỗ kết thúc (S6). `head` trỏ tới nút đầu tiên; **`head == nullptr` là danh sách rỗng** (S7):

```cpp
Node* head=nullptr;
head=new Node{8,nullptr};
```

**Các bất biến cấu trúc** (S8): đi theo `next` từ `head` sẽ tới **mỗi nút còn sống đúng một lần**; nút cuối có `next == nullptr`; **không nút nào còn chạm tới được lại bị giải phóng** khi danh sách còn dùng nó. Một **chu trình (cycle)** vi phạm hai bất biến đầu.

### 1.2 Duyệt danh sách

Di chuyển một **con trỏ duyệt (cursor)**; để yên `head`; kiểm tra con trỏ duyệt trước khi giải tham chiếu; tiến đúng một bước mỗi lần lặp (S9):

```cpp
for(Node* cur=head;cur!=nullptr;cur=cur->next)
  std::cout << cur->value << " ";
```

**Bất biến** (S10): trước mỗi lần kiểm tra, `cur` trỏ tới nút chưa duyệt kế tiếp và mọi nút phía trước đã được xử lý; khi `cur == nullptr`, mọi nút đã được duyệt. Với một danh sách hữu hạn không có chu trình, số nút chưa duyệt giảm sau mỗi lần, nên vòng lặp kết thúc.

### 1.3 Đảo ngược tại chỗ

```cpp
Node* prev=nullptr; Node* cur=head;
while (cur) {
  Node* next=cur->next;
  cur->next=prev;
  prev=cur; cur=next;
}
head=prev;
```

(S11) **Bất biến** (S12): `prev` giữ **phần đầu đã xử lý, đã đảo ngược**; `cur` trỏ tới **phần đuôi chưa xử lý** theo thứ tự ban đầu; hai chuỗi tách rời nhau và gộp lại chứa đủ mọi nút; mỗi bước chuyển một nút từ `cur` sang `prev`.

> [!question]- Tự kiểm tra (S11–S12)
> **Lần vết 8 → 5 → 12.** Sau lần lặp thứ nhất: `prev` = 8 → null, `cur` = 5 → 12. Sau lần thứ hai: `prev` = 5 → 8, `cur` = 12. Sau lần thứ ba: `prev` = 12 → 5 → 8, `cur` = null; `head = prev`.
>
> **Vì sao phải lưu `next` trước**: một khi `cur->next = prev` chạy, liên kết duy nhất tới phần còn lại của danh sách đã mất. **Đại lượng giảm**: số nút còn trong chuỗi `cur`. **Đảo ngược hai lần** khôi phục thứ tự ban đầu.

### 1.4 Tìm kiếm và hợp đồng của nó

```cpp
Node* find(Node* head,int x){
  for(Node* p=head;p;p=p->next)
    if(p->value==x) return p;
  return nullptr;
}
```

Kết quả là **được mượn (borrowed)**: nơi gọi không được xóa nó, và nếu một thao tác xóa sau đó giải phóng nút đó thì con trỏ trở nên không hợp lệ (S13). Khi có giá trị trùng, hàm trả về nút khớp **đầu tiên**.

## 2. Chèn

### 2.1 Bài thực hành 1: xây một chuỗi nút

Đọc một số lượng số nguyên có giới hạn; thêm nút vào cuối để in ra đúng thứ tự nhập; để thêm vào cuối trong thời gian hằng số, giữ một con trỏ **tail**; giải phóng mọi nút khi xong (S14).

### 2.2 Chèn vào đầu, và vì sao `head` cần tham chiếu

Đặt `next` của nút mới bằng head cũ, **rồi** dời `head` (S15):

```cpp
Node* fresh=new Node{x,head};
head=fresh;
```

Một hàm đổi `head` của nơi gọi cần `Node*&`; truyền `Node*` theo tham trị chỉ đổi một bản sao (S16):

```cpp
void pushFront(Node*& head,int x){
  head=new Node{x,head};
}
```

Sau lời gọi, `head` của nơi gọi trỏ tới nút mới.

### 2.3 Chèn sau một nút đã biết

`pos` phải là một nút **còn sống**. Nối nút mới vào nút kế tiếp cũ **trước**, rồi mới cập nhật `pos->next` (S17):

```cpp
void insertAfter(Node* pos,int x){
  Node* fresh=new Node{x,pos->next};
  pos->next=fresh;
}
```

Thứ tự sai (S38):

```cpp
Node* fresh=new Node{x,nullptr};
pos->next=fresh;
fresh->next=pos->next;
```

> [!question]- Tự kiểm tra (S17, S38)
> Ở phiên bản trong tòa án lỗi, sau `pos->next = fresh`, biểu thức `pos->next` **chính là** `fresh`, nên `fresh->next = fresh`: nút mới trỏ vào chính nó (một chu trình), và phần đuôi cũ không còn chạm tới được (bị rò rỉ). Cách sửa: `fresh->next = pos->next;` **trước** `pos->next = fresh;`.

### 2.4 Thêm vào cuối với con trỏ tail

`tail` trỏ tới nút cuối khi danh sách khác rỗng. Với danh sách rỗng, đặt **cả** `head` lẫn `tail`; ngược lại, nối vào `tail` rồi mới dời nó (S18):

```cpp
Node* fresh=new Node{x,nullptr};
if(!head) head=tail=fresh;
else { tail->next=fresh; tail=fresh; }
```

**Bất biến head–tail** (S19): rỗng nghĩa là `head == nullptr` **và** `tail == nullptr`; ngược lại `tail` chạm tới được từ `head` và `tail->next == nullptr`. Mọi thao tác phải giữ cả hai. Thử thách đánh giá chéo của bài thực hành 1 (S20): cố ý bỏ một lần cập nhật tail và tìm thao tác đầu tiên làm vỡ bất biến, ví dụ xóa nút cuối mà không dời `tail`, rồi thêm vào cuối.

## 3. Xóa

### 3.1 Xóa nút đầu, hoặc xóa nút sau `prev`

```cpp
if(head){
  Node* old=head;
  head=head->next;
  delete old;
}
```

Lưu head cũ, dời `head`, rồi mới xóa; không bao giờ đọc `old` sau `delete` (S21). Để xóa nút **sau** `prev` (cần `prev` và `prev->next` đều là nút còn sống) (S22):

```cpp
Node* victim=prev->next;
prev->next=victim->next;
delete victim;
```

**Xóa theo giá trị** (S23): chính head có thể khớp; nếu không, hãy tìm nút đứng trước. Hãy kiểm thử giá trị ở đầu, giữa, cuối và không có, và một danh sách một phần tử.

### 3.2 Con trỏ tới liên kết (Explore)

Mỗi liên kết hoặc là `head`, hoặc là trường `next` của một nút nào đó; một `Node**` có thể trỏ tới **bất kỳ** cái nào trong số đó, nhờ vậy bỏ được trường hợp đặc biệt của head (S24–S25):

```cpp
Node** link=&head;
while(*link && (*link)->value!=x)
  link=&((*link)->next);

if(*link){
  Node* victim=*link;
  *link=victim->next;
  delete victim;
}
```

Ở mỗi bước, `*link` là con trỏ dẫn tới nút đang được xét (đầu tiên là `head`, sau đó là một `next` nào đó). Thay `*link` bằng `victim->next` sẽ bỏ qua nút bị xóa, nên phần đuôi vẫn chạm tới được.

### 3.3 Bài thực hành 2: xóa mọi nút khớp

Xóa **mọi** nút bằng x; kiểm thử ở đầu, giữa, cuối, các nút khớp **liên tiếp** và trường hợp không có nút nào khớp; không rò rỉ, không giải tham chiếu con trỏ treo (S26). Sau khi xóa một nút, **hãy xét nút giờ đang nằm ở đúng liên kết đó**; tiến lên ngay sẽ **bỏ sót** một nút khớp liền kề (S27).

> [!question]- Tự kiểm tra (S27)
> Với `[2,2,3,2]` và x = 2, kết quả đúng là `[3]`. Một vòng lặp lỗi luôn tiến lên sau khi xóa sẽ nhảy qua số 2 thứ hai và để lại `[2,3]`. Với phiên bản `Node**`: xóa tại `head` và đứng yên; xóa tiếp và đứng yên; 3 không khớp, nên dời `link` sang `3->next`; xóa số 2 cuối.

### 3.4 Giải phóng cả danh sách

```cpp
while(head){
  Node* old=head;
  head=head->next;
  delete old;
}
```

Lưu nút kế tiếp trước khi xóa nút hiện tại; một danh sách n nút cần đúng **n** lần xóa, và sau đó `head == nullptr` (S28).

## 4. Quyền sở hữu, chu trình và chi phí

### 4.1 Quyền sở hữu

**Chủ sở hữu danh sách** giải phóng các nút của nó; một kết quả tìm kiếm **mượn** một nút khi nút đó còn sống; xóa nút đó làm mọi bí danh tới nó trở nên không hợp lệ (S29). **Sao chép nông** (S30): `Node* other = head;` chỉ chép một địa chỉ, nên hai head cùng chia sẻ một chuỗi, và hai thao tác `clear` độc lập sẽ xóa mỗi nút hai lần. Các quy tắc an toàn: chỉ một trong hai sở hữu (và dọn) chuỗi, hoặc làm một **bản sao sâu (deep copy)** (S31): cấp phát các nút mới theo đúng thứ tự, và nếu một lần cấp phát thất bại giữa chừng thì giải phóng phần đã sao chép.

### 4.2 Chu trình và thuật toán Floyd (Explore)

Một **chu trình** nghĩa là đi theo `next` không bao giờ tới `nullptr`, nên phép duyệt đơn giản lặp mãi (S32). Phương pháp của **Floyd** cho `slow` đi một liên kết và `fast` đi hai liên kết mỗi bước; một liên kết null chứng minh không có chu trình; bên trong một chu trình dài λ, khoảng cách giữa chúng thay đổi một sau mỗi bước, nên chúng phải gặp nhau (S33):

```cpp
Node* slow=head; Node* fast=head;
while (fast && fast->next) {
  slow=slow->next;
  fast=fast->next->next;
  if (slow==fast) { /* cycle found */ break; }
}
```

Để tìm **điểm vào** của chu trình (S34): đặt một con trỏ về `head`, giữ con trỏ kia ở điểm gặp, và cho cả hai tiến từng liên kết một; nút chung đầu tiên của chúng là điểm vào.

> [!question]- Tự kiểm tra (S33–S34): phần đầu μ = 3, chu trình λ = 4
> Đánh số các nút 0, 1, 2 (phần đầu) và 3, 4, 5, 6 (chu trình, 6 → 3). Bước 1: slow 1, fast 2. Bước 2: slow 2, fast 4. Bước 3: slow 3, fast 6. Bước 4: slow 4, fast 4 (6 → 3 → 4): chúng **gặp nhau ở nút 4, t = 4**. Sau đó một con trỏ đi từ nút 0 và một từ nút 4: (1, 5), (2, 6), (3, 3): chúng gặp nhau ở **nút 3**, điểm vào, sau μ = 3 bước.

### 4.3 Mảng và danh sách liên kết

| | Mảng | Danh sách liên kết |
| --- | --- | --- |
| Truy cập theo chỉ số | trực tiếp | tuần tự từ `head` |
| Chèn sau một nút **đã biết** | dời các phần tử phía sau | đổi hai liên kết: O(1) |
| Tìm vị trí | tìm O(n) (hoặc O(log n) nếu đã sắp xếp) | duyệt O(n) |
| Bộ nhớ | liền kề, tính cục bộ tốt | các nút rải rác, mỗi nút thêm một con trỏ |

(S35–S36) Việc chèn là O(1) **chỉ khi bạn đã có sẵn con trỏ** tới vị trí đó; việc tìm vị trí thường chiếm phần lớn chi phí. Các nút có thể nằm xa nhau trong bộ nhớ, nên một danh sách rẻ về lý thuyết vẫn có thể thua việc duyệt bộ nhớ liền kề; hãy đo đạc công bằng thay vì đoán trước một tỉ lệ cố định (S36). AddressSanitizer bắt được việc dùng sau khi giải phóng, xóa hai lần và rò rỉ trên những đường đi đã chạy (S37).

## 5. Ôn tập

Chèn có thứ tự (S39): giữ thứ tự không giảm; quy định các giá trị bằng nhau đứng ở đâu; kiểm thử với danh sách rỗng, giá trị nhỏ nhất, lớn nhất và giá trị trùng. Dự án nhỏ (S40): một hàng đợi danh sách phát gồm mã bài hát: thêm vào cuối, tìm, xóa nút khớp đầu tiên, in ra, và dọn dẹp trên mọi đường thoát; khi có con trỏ tail, hãy kiểm thử việc xóa nút cuối. Đánh giá chéo (S41): vẽ các nút trước và sau một lần xóa, gọi tên mọi con trỏ bị đổi, chỉ ra mọi nút còn lại đều chạm tới được và đúng một nút được giải phóng.

> [!question]- Phiếu kết thúc buổi học (S42)
> 1. **Danh sách rỗng**: `head == nullptr` (và `tail == nullptr`).
> 2. **Vì sao phải lưu liên kết tới phần đuôi trước khi xóa**: sau `delete`, không thể đọc `next` của nút đó nữa; không lưu liên kết thì phần còn lại của danh sách bị mất.
> 3. **O(1) và O(n)**: chèn sau một nút đang có con trỏ tới là O(1); tìm vị trí là O(n).
> 4. **Một `Node*` được mượn hứa hẹn**: quyền truy cập khi nút còn sống, và người mượn sẽ không bao giờ xóa nó.

Tiếp theo: tệp văn bản và phân tích dữ liệu vững chắc (S43).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Vẽ các nút và mũi tên** trước và sau khi chèn, xóa và đảo ngược; gọi tên từng con trỏ bị đổi.
> - **Thứ tự cập nhật con trỏ**: nối nút mới trước (`fresh->next = pos->next`), rồi `pos->next = fresh`; phiên bản ở tòa án lỗi tạo ra một vòng tự trỏ (S17, S38).
> - **Các trường hợp head**: chèn vào đầu và xóa head làm đổi `head`, nên hàm nhận `Node*&` (S15–S16, S21, S23).
> - **Bất biến tail**: rỗng ⇒ cả hai đều null; ngược lại `tail->next == nullptr` (S18–S19).
> - **Lần vết phép đảo ngược tại chỗ** và giải thích vì sao phải lưu `next` (S11–S12).
> - **Xóa mọi nút khớp** với các nút khớp liên tiếp như `[2,2,3,2]` (S26–S27).
> - **Quyền sở hữu**: kết quả tìm kiếm được mượn, sao chép nông và xóa hai lần, sao chép sâu (S13, S29–S31).
> - **Phát hiện chu trình của Floyd**: lần vết slow/fast và quy tắc tìm điểm vào (S33–S34).
> - **Ưu nhược điểm của mảng và danh sách** (S35–S36).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Chép giá trị nút kế tiếp để xóa một nút trong O(1)."** Hỏng với nút cuối và làm đổi danh tính nút (S3).
- **"Duyệt bằng cách dời `head`."** Làm vậy sẽ mất danh sách; hãy dùng con trỏ duyệt (S9).
- **"Chèn sau: đặt `pos->next` trước."** Làm vậy sẽ mất phần đuôi (S17, S38).
- **"Tiến lên sau mỗi lần xóa."** Làm vậy bỏ sót các nút khớp liên tiếp (S27).
- **"`Node* other = head;` sao chép danh sách."** Nó chỉ chép một địa chỉ (S30).
- **"Chèn vào danh sách liên kết luôn là O(1)."** Chỉ khi đã có sẵn vị trí (S35).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Nút, danh sách rỗng | `struct Node { int value; Node* next; };` `head == nullptr` | S6–S7 |
| Bất biến | mỗi nút được tới một lần; `next` cuối là `nullptr`; không nút đã giải phóng nào còn chạm tới được | S8 |
| Duyệt | con trỏ duyệt `cur`; dừng ở `nullptr` | S9–S10 |
| Đảo ngược | lưu `next`, lật liên kết, tiến lên | S11–S12 |
| Tìm kiếm | trả về một con trỏ được mượn hoặc `nullptr` | S13 |
| Chèn vào đầu | `head = new Node{x, head};` với `Node*&` | S15–S16 |
| Chèn sau | nối nút mới trước | S17, S38 |
| Thêm vào cuối với tail | rỗng: đặt cả hai; ngược lại nối rồi dời `tail` | S18–S19 |
| Xóa | lưu nút bị xóa, nối lại, xóa; head là trường hợp đặc biệt (hoặc dùng `Node**`) | S21–S25 |
| Xóa mọi nút khớp | xét lại cùng liên kết sau mỗi lần xóa | S26–S27 |
| Dọn dẹp | n lần xóa; sau đó `head == nullptr` | S28 |
| Quyền sở hữu | chủ sở hữu giải phóng; người mượn thì không; sao chép nông và sâu | S29–S31 |
| Chu trình | Floyd: slow/fast gặp nhau; đặt lại một con trỏ để tìm điểm vào | S32–S34 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **structural invariant** (bất biến cấu trúc) | một tính chất của chuỗi nút mà mọi thao tác phải giữ |
| **cursor** (con trỏ duyệt) | một con trỏ đi dọc danh sách |
| **predecessor / successor** (nút trước / nút sau) | nút đứng trước / đứng sau một nút cho trước |
| **tail pointer** (con trỏ đuôi) | con trỏ tới nút cuối, để thêm vào cuối cho nhanh |
| **pointer to a link (`Node**`)** (con trỏ tới liên kết) | con trỏ tới `head` hoặc tới trường `next` của một nút nào đó |
| **borrowed pointer** (con trỏ mượn) | con trỏ được dùng một nút nhưng không bao giờ xóa nó |
| **shallow / deep copy** (sao chép nông / sâu) | chép một địa chỉ / chép mọi nút |
| **cycle** (chu trình) | một chuỗi liên kết `next` quay về một nút phía trước |
| **Floyd's algorithm** (thuật toán Floyd) | con trỏ chậm và nhanh gặp nhau khi và chỉ khi có chu trình |

## Câu hỏi ôn tập

1. Phát biểu ba bất biến cấu trúc của danh sách liên kết đơn.
2. Lần vết phép đảo ngược tại chỗ của 8 → 5 → 12.
3. Vì sao `pushFront` nhận `Node*& head`?
4. `pos->next = fresh; fresh->next = pos->next;` sai ở đâu?
5. Phát biểu bất biến head–tail.
6. Vì sao xóa mọi nút khớp phải xét lại cùng liên kết sau mỗi lần xóa? Dùng `[2,2,3,2]`.
7. Vì sao `Node* other = head;` nguy hiểm nếu sau đó cả hai đều được dọn dẹp?
8. Khi nào việc chèn vào danh sách liên kết thật sự là O(1)?

> [!question]- Đáp án ngắn
> 1. Mỗi nút còn sống được tới đúng một lần từ `head`; `next` của nút cuối là `nullptr`; không nút nào còn chạm tới được đã bị giải phóng (S8).
> 2. prev = 8; prev = 5 → 8; prev = 12 → 5 → 8; head = prev (S11).
> 3. Nó phải đổi biến `head` của nơi gọi (S16).
> 4. `fresh->next` thành chính `fresh`; phần đuôi cũ bị mất (S38).
> 5. Rỗng ⇔ head và tail đều null; ngược lại tail chạm tới được và `tail->next == nullptr` (S19).
> 6. Nút kế tiếp cũng có thể khớp; tiến lên sẽ bỏ sót nó, để lại `[2,3]` thay vì `[3]` (S27).
> 7. Cả hai sẽ xóa cùng các nút: xóa hai lần (S30).
> 8. Khi bạn đã có sẵn con trỏ tới nút cần chèn sau (S35).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 7, updated (local source)` (*Topic 7 · Nodes, links, ownership, and deletion*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về bộ nhớ động và cấu trúc liên kết.
- Walter Savitch, *Absolute C++*: chương về cấu trúc dữ liệu liên kết.

Bài trước: [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular|Bài 8]] · Bài sau: [[vi/Library/programming-and-algorithms/text-files-and-robust-input|Chủ đề 8]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
