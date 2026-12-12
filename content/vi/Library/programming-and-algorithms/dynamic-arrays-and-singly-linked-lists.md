---
title: Bài 7.2 — Mảng cấp phát động và Danh sách liên kết đơn (Dynamically Allocated Arrays and Singly Linked Lists)
note_id: programming-and-algorithms-dynamic-arrays-and-singly-linked-lists
lang: vi
type: article
order: 72
sources:
  - "Programming: weekly slides 7b (local source) (slides 1–39)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on pointers and dynamic memory); Walter Savitch, Absolute C++ (chapters on pointers, dynamic arrays, and linked data structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: a632c5310206
tags:
  - programming-and-algorithms
  - pointers
  - dynamic-arrays
  - linked-lists
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 7b (local source)`. **(S12)** nghĩa là "slide 12". Slide 17 để trống.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17 -fsanitize=address,undefined` (không rò rỉ, không truy cập sai); kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

[[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] đã chỉ cách cấp phát bộ nhớ trong lúc chương trình chạy. Bài này áp dụng điều đó cho **struct**: một món hàng được cấp phát động, một cái tên chỉ chiếm đúng phần bộ nhớ nó cần, và cả một cửa hàng có kích thước được chọn lúc chạy. Sau đó bài chỉ ra giới hạn của mảng động (kích thước vẫn cố định một khi đã cấp phát) và giới thiệu cấu trúc phá bỏ giới hạn đó: **danh sách liên kết (linked list)**, lớn lên và thu nhỏ lại từng nút một.

Bài giảng gồm ba phần:

1. ôn lại con trỏ (S3–S4);
2. cấu trúc động: `->`, truyền con trỏ vào hàm, tên và mảng động (S5–S18);
3. danh sách liên kết đơn: nút, duyệt danh sách, chèn vào đầu, bài tập (S19–S39).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] (con trỏ, `new`, `delete`) và [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]] (struct).

## 1. Ôn lại con trỏ

Bài giảng mở đầu bằng các câu hỏi để kiểm tra bạn còn nhớ gì (S3–S4).

> [!question]- Tự kiểm tra (S3–S4)
> 1. **Con trỏ là gì?** Một biến lưu địa chỉ của một biến hay một khối nhớ khác.
> 2. **Khai báo con trỏ tới float.** `float* p;`
> 3. **Với một mảng float thì có khác không?** Không: `float* p;` có thể trỏ tới phần tử đầu tiên của một mảng float.
> 4. **Cấp phát một mảng 20 số float.** `p = new float[20];`
> 5. **Hai cách truy cập phần tử 19.** `p[19]` và `*(p + 19)`.
> 6. **Toán tử nào cấp phát bộ nhớ?** `new`. **Vùng nhớ đó có tên không?** Không: chỉ tới được nó qua địa chỉ lưu trong một con trỏ.
> 7. **Vì sao phải thu hồi nó?** Nếu không, nó bị giữ cho tới khi chương trình kết thúc: rò rỉ bộ nhớ. **Bằng gì?** `delete` (hoặc `delete[]` với mảng).

## 2. Cấu trúc động

### 2.1 Một struct được cấp phát bằng `new`

Một struct có thể được cấp phát động giống như một `int` (S5):

```cpp
Item* ptr = new Item;
```

Làm sao lấy tên của nó? `*ptr.sName` là **sai** (S5). Dấu chấm được thực hiện trước dấu `*`, nên trình biên dịch đọc thành `*(ptr.sName)`, vô nghĩa vì `ptr` là con trỏ chứ không phải một `Item`. Dấu ngoặc sửa lại thứ tự: `(*ptr).sName` đúng nhưng xấu (S6). Cách viết tắt là **toán tử truy cập thành viên gián tiếp `->`**, gồm dấu gạch ngang và dấu `>` (S7):

```cpp
(*ptr).sName    // correct, but ugly
ptr->sName      // the same thing: great!
```

> [!note] Bổ sung — Một chỗ sửa cho slide 6
> Slide 6 nói `*` và `.` có cùng độ ưu tiên và kết hợp từ phải sang trái. Thực ra phép truy cập thành viên `.` có độ ưu tiên **cao hơn** phép `*` một ngôi (xem Bài 7.1, mục 4.2). Kết luận vẫn như nhau: viết `(*ptr).sName`, hoặc tốt hơn là `ptr->sName`.

### 2.2 Dùng `.` hay `->`?

Với một **mảng** struct cấp phát động (S8):

```cpp
Item* shop;
shop = new Item[some_size];

shop[0].sName    // the first item's name
```

Ở đây `->` là sai: `shop[0]` **không phải con trỏ**, nó là một đối tượng `Item`, một phần tử của mảng. Chính `shop` mới là con trỏ, trỏ tới phần tử đầu tiên (S8–S9). Quy tắc (S9):

- **`->` cần một con trỏ** ở bên trái;
- **`.` cần một đối tượng** (một biến struct) ở bên trái.

> [!question]- Tự kiểm tra
> Với `Item* p = new Item;` và `Item* shop = new Item[5];`, cách viết nào đúng? (a) `p->price` (b) `p.price` (c) `shop[2].price` (d) `shop[2]->price` (e) `(shop + 2)->price`
>
> **Đáp án.** (a), (c) và (e). `p` là con trỏ nên dùng `->`; `shop[2]` là đối tượng nên dùng `.`; `shop + 2` là con trỏ tới món hàng thứ ba nên dùng `->`.

### 2.3 Truyền con trỏ vào hàm

Truyền tham trị và truyền tham chiếu cũng áp dụng cho con trỏ (S10):

- **tham trị** sao chép con trỏ, tức sao chép **địa chỉ**;
- **tham chiếu** đưa cho hàm **chính biến con trỏ** của nơi gọi.

**Tham trị** (S11):

```cpp
Item* pItem = new Item;
display(pItem);

void display(Item* p) {
     cout << p->sName <<endl;
}
```

`p` là một biến cục bộ có giá trị đầu là địa chỉ của `Item`. Cả `pItem` (trong `main`) lẫn `p` (trong `display`) đều trỏ tới **cùng một** đối tượng động (S12):

```text
   pItem (main)                      p (display)
  [  ●──]──────►  [ Item object ] ◄──────[──●  ]
```

**Tham chiếu** cho phép hàm **thay đổi con trỏ của nơi gọi**, chứ không chỉ vùng nhớ mà nó trỏ tới (S13):

```cpp
Item* pItem;
set(pItem);
cout << pItem->sName;

void set(Item* &p) {
    p = new Item;
    cin.ignore(100, '\n');
    cin.get(p->sName, 100, '\n');
}
```

`Item* &p` đọc là "p là một tham chiếu tới một con trỏ tới Item". **Thứ tự của `*` và `&` là quan trọng** (S13): `Item*&` là tham chiếu tới con trỏ; không có thứ gọi là con trỏ tới tham chiếu.

### 2.4 Một cái tên chỉ chiếm đúng phần bộ nhớ cần thiết

`char sName[100]` phí bộ nhớ khi hầu hết các tên đều ngắn (S14). Vì vậy struct có thể chứa một **con trỏ** tới một cái tên được cấp phát động (S14):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};
```

Khi đó `set` đọc tên vào một mảng tạm và cấp phát **đúng** `strlen(temp) + 1` ký tự, phần `+ 1` dành cho `'\0'` (S15). "Cẩn thận chỗ đặt +1" (S15): `new char[strlen(temp) + 1]`, **không phải** `new char[strlen(temp)] + 1`.

```cpp
void set(Item* &p) {
    char temp[100];
    cin.ignore(100, '\n');
    cin.get(temp,100,'\n');
    p = new Item;
    p->sName = new char[strlen(temp)+1];
    strcpy(p->sName,temp);
}
```

> [!example] Bổ sung — Toàn bộ chương trình, kể cả phần dọn dẹp
> ```cpp
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;      // a dynamically allocated name
>     float price;
>     int stock;
> };
>
> void display(Item* p) {               // pointer passed by value
>     cout << p->sName << endl;
> }
>
> void set(Item*& p) {                  // pointer passed by reference: main's pointer changes
>     char temp[100];
>     cin.get(temp, 100, '\n');
>     p = new Item;
>     p->sName = new char[strlen(temp) + 1];   // +1 for '\0'
>     strcpy(p->sName, temp);
> }
>
> int main() {
>     Item* pItem = nullptr;
>     set(pItem);
>     display(pItem);
>     cout << (*pItem).sName << " / " << pItem->sName << endl;
>
>     delete[] pItem->sName;            // free the name first, then the item
>     delete pItem;
>     return 0;
> }
> ```
>
> Với dữ liệu nhập `Arabica Coffee`:
>
> ```text
> Arabica Coffee
> Arabica Coffee / Arabica Coffee
> ```
>
> (Lệnh `cin.ignore` của slide được bỏ ở đây vì trước đó chưa đọc gì.) Hai lần cấp phát thì phải có hai lần `delete`, theo thứ tự: cái tên trước (`delete[]`, vì nó là mảng), rồi tới món hàng. Xóa món hàng trước sẽ làm mất con trỏ duy nhất tới cái tên.

### 2.5 Cả một cửa hàng có kích thước lúc chạy

Cuối cùng, danh sách các món hàng cũng có thể được cấp phát lúc chạy, khi chương trình đã biết có bao nhiêu món (S16):

```cpp
Item* shop;
int n;
cout << "How many items? ";
cin >> n;
shop = new Item[n]; //allocate dynamically at run-time
```

**Nhược điểm** (S18): lợi ích là kích thước được quyết định lúc chạy, nhưng mảng **vẫn có kích thước cố định** một khi đã cấp phát, và bạn phải biết nó lớn bao nhiêu **trước khi** dùng. Nếu cửa hàng có thêm món thứ 101, mảng không thể lớn thêm.

## 3. Danh sách liên kết đơn

### 3.1 Ý tưởng

Lời giải là **danh sách liên kết tuyến tính (linear linked list)** (S19). Nó **lớn lên và thu nhỏ lại** khi thêm và xóa dữ liệu, nên luôn có kích thước vừa đúng (S19).

- Một **danh sách rỗng** là một **con trỏ null**, thường gọi là `pHead` (S20).
- Thêm phần tử đầu tiên sẽ thêm một **nút (node)**: giờ `pHead` trỏ tới nó. Một nút chứa **dữ liệu** và một con trỏ **`pNext`** tới nút kế tiếp, nếu có (S21).
- Các phần tử sau có thể được thêm vào **đầu**, theo **thứ tự đã sắp**, hoặc vào **cuối** (S22; Bài 8).
- Một số danh sách còn giữ thêm **con trỏ đuôi** `pTail` tới nút cuối cùng, hữu ích khi hay thêm vào cuối (S23).

```text
  pHead
 [  ●──]──► [ data | ●─]──► [ data | ●─]──► ... ──► [ data | null ]
                                                        ▲
                                              pTail ────┘ (optional)
```

> [!note] Bổ sung — Một hình ảnh so sánh
> Danh sách liên kết giống một trò chơi truy tìm kho báu: mỗi mật thư (nút) giữ một phần thưởng (dữ liệu) và cho biết mật thư tiếp theo ở đâu (`pNext`). Muốn tới mật thư thứ năm, bạn phải đi qua bốn mật thư đầu. Mật thư cuối cùng ghi "hết" (`nullptr`).

### 3.2 Danh sách liên kết và mảng

| | Mảng | Danh sách liên kết |
| --- | --- | --- |
| Tới phần tử thứ i | **trực tiếp**: `a[i]`, nhờ số học con trỏ | **tuần tự**: bắt đầu từ đầu (hoặc đuôi) và đi theo các liên kết |
| Kích thước | cố định khi đã cấp phát | lớn lên và thu nhỏ từng nút |
| Đi lùi | được | không được với danh sách liên kết đơn: phải bắt đầu lại từ đầu |

(S24–S25) Ngoài danh sách liên kết đơn còn có danh sách **vòng (circular)**, danh sách liên kết **đôi (doubly)** và các cấu trúc phi tuyến (S26; Bài 8).

### 3.3 Định nghĩa nút và con trỏ đầu

Định nghĩa dữ liệu, rồi tới nút (S27–S28):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};

struct Node {
    Item data;   //or, could be a pointer
    Node* pNext; //a pointer to the next
};
```

Để quản lý danh sách, giữ một con trỏ đầu, và **khởi đầu nó rỗng** (S29):

```cpp
Node* pHead;
pHead = nullptr;
```

### 3.4 Duyệt danh sách

Để đi qua mọi nút (S30):

```cpp
Node* cur = pHead;
while (cur != nullptr) {
    cout << cur->data.ID << '\t'
         << cur->data.sName << '\t'
         << cur->data.price << '\t'
         << cur->data.stock << endl;
    cur = cur->pNext;
}
```

Từng bước một (S31–S35):

- **Vì sao cần `cur`?** Nó là một **con trỏ riêng** đi dọc danh sách. Nếu bạn dời chính `pHead` (`pHead = pHead->pNext;`), thì cuối cùng `pHead` thành `nullptr` và **mất cả danh sách** (S31, S35).
- **Vì sao dừng ở `nullptr`?** **`pNext` của nút cuối là `nullptr`**, đánh dấu chỗ kết thúc. Vì `nullptr` là 0 (sai), `while (cur)` cũng có nghĩa như vậy (S32).
- **Vì sao `->` rồi `.`?** `cur` là **con trỏ**, nên `cur->data` và `cur->pNext`; `data` là **đối tượng** (một `Item`), nên `.ID`, `.sName` (S33).
- Nếu `data` là **con trỏ** (`Item* data;`), các thành viên sẽ được truy cập bằng `cur->data->ID`, và khi chèn một nút còn phải cấp phát thêm `Item` (S34). (Code ở slide 34 vẫn ghi `Item data;` và `cur->data.ID`; với thành viên là con trỏ thì phải là `Item* data;` và `cur->data->ID`.)

### 3.5 Chèn vào đầu danh sách

Ta muốn đi từ `pHead → [nút đầu cũ] → …` tới `pHead → [nút mới] → [nút đầu cũ] → …` (S36–S37). Có thể chỉ viết `pHead = new Node;` không? **Không**: làm vậy sẽ mất phần còn lại của danh sách, vì `pHead` là con trỏ duy nhất tới nó (S37–S38). Vì vậy hãy giữ lại nút đầu cũ trước (S38):

```cpp
Node* cur = pHead;
pHead = new Node;
pHead->data = new Item; //if data is a pointer
//...input data members
pHead->data->sName = new char[strlen(sTmp)+1];
strcpy(pHead->data->sName, sTmp); //etc.
pHead->pNext = cur;           //reattach the list!!!
```

Cách tương đương với một con trỏ mới `p`: tạo nút, **nối nó vào danh sách cũ trước** (`p->pNext = pHead;`), **rồi mới** dời đầu danh sách (`pHead = p;`).

```mermaid
flowchart LR
  subgraph Before
    H1["pHead"] --> A1["old first"] --> B1["..."]
  end
  subgraph After
    H2["pHead"] --> N2["new node"] --> A2["old first"] --> B2["..."]
  end
```

### 3.6 Bài tập (S39)

Với nút

```cpp
struct Node {
    int val;
    Node* pNext;
};
```

hãy cài đặt: chèn nút X **sau** nút K; chèn nút X **trước** nút K; **xóa** nút X; **xóa mọi nút trùng lặp**.

> [!example]- Bổ sung — Lời giải, kèm duyệt danh sách và dọn dẹp (hãy tự làm trước!)
> Ở đây "nút K" nghĩa là nút đầu tiên có giá trị K. Các hàm có thể làm đổi nút đầu nhận `Node*& pHead`.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int val;
>     Node* pNext;
> };
>
> void print(Node* pHead) {
>     Node* cur = pHead;                    // walk with cur, never with pHead
>     while (cur != nullptr) {
>         cout << cur->val << " ";
>         cur = cur->pNext;
>     }
>     cout << endl;
> }
>
> void insertAtBeginning(Node*& pHead, int x) {
>     Node* p = new Node;
>     p->val = x;
>     p->pNext = pHead;                     // reattach the old list first
>     pHead = p;                            // then move the head
> }
>
> // Insert x after the first node whose value is k. Return false if there is none.
> bool insertAfter(Node* pHead, int k, int x) {
>     Node* cur = pHead;
>     while (cur != nullptr && cur->val != k) cur = cur->pNext;
>     if (cur == nullptr) return false;
>     Node* p = new Node;
>     p->val = x;
>     p->pNext = cur->pNext;
>     cur->pNext = p;
>     return true;
> }
>
> // Insert x before the first node whose value is k.
> bool insertBefore(Node*& pHead, int k, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == k) { insertAtBeginning(pHead, x); return true; }
>     Node* prev = pHead;                   // stop one node BEFORE k
>     while (prev->pNext != nullptr && prev->pNext->val != k) prev = prev->pNext;
>     if (prev->pNext == nullptr) return false;
>     Node* p = new Node;
>     p->val = x;
>     p->pNext = prev->pNext;
>     prev->pNext = p;
>     return true;
> }
>
> // Remove the first node whose value is x.
> bool removeX(Node*& pHead, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == x) {
>         Node* old = pHead;
>         pHead = pHead->pNext;
>         delete old;
>         return true;
>     }
>     Node* prev = pHead;
>     while (prev->pNext != nullptr && prev->pNext->val != x) prev = prev->pNext;
>     if (prev->pNext == nullptr) return false;
>     Node* victim = prev->pNext;
>     prev->pNext = victim->pNext;          // bypass the node, then free it
>     delete victim;
>     return true;
> }
>
> // Keep the first node of each value; remove the later duplicates.
> void removeDuplicates(Node* pHead) {
>     for (Node* a = pHead; a != nullptr; a = a->pNext) {
>         Node* prev = a;
>         while (prev->pNext != nullptr) {
>             if (prev->pNext->val == a->val) {
>                 Node* victim = prev->pNext;
>                 prev->pNext = victim->pNext;
>                 delete victim;
>             } else {
>                 prev = prev->pNext;
>             }
>         }
>     }
> }
>
> void destroy(Node*& pHead) {
>     while (pHead != nullptr) {
>         Node* next = pHead->pNext;
>         delete pHead;
>         pHead = next;
>     }
> }
>
> int main() {
>     Node* pHead = nullptr;                // an empty list
>     for (int x : {3, 2, 3, 1})
>         insertAtBeginning(pHead, x);
>     print(pHead);                         // 1 3 2 3
>
>     insertAfter(pHead, 3, 9);  print(pHead);
>     insertBefore(pHead, 1, 0); print(pHead);
>     insertBefore(pHead, 2, 7); print(pHead);
>     removeX(pHead, 0);         print(pHead);
>     removeX(pHead, 2);         print(pHead);
>     removeDuplicates(pHead);   print(pHead);
>     destroy(pHead);
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 1 3 2 3 
> 1 3 9 2 3 
> 0 1 3 9 2 3 
> 0 1 3 9 7 2 3 
> 1 3 9 7 2 3 
> 1 3 9 7 3 
> 1 3 9 7 
> ```
>
> **Các ý cần nhớ.** Chèn vào đầu làm đảo thứ tự (3, 2, 3, 1 thành 1 3 2 3). Để chèn **trước** hay **xóa** một nút, bạn cần nút **đứng trước** nó (`prev`), vì chỉ có `prev->pNext` là đổi hướng được. Luôn nối nút mới vào phần còn lại của danh sách **trước khi** đổi hướng liên kết cũ. Xóa **nút đầu** là trường hợp đặc biệt, vì thế các hàm đó nhận `Node*&`.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **`.` và `->`**: bên trái là con trỏ → `->`; bên trái là đối tượng → `.`; `shop[i].x` nhưng `ptr->x` và `(*ptr).x`.
> - **Truyền con trỏ theo tham trị và tham chiếu** (`Item*` và `Item*&`): chỉ bản tham chiếu mới làm con trỏ của nơi gọi trỏ tới chỗ mới được (ví dụ `p = new Item`).
> - **`new char[strlen(s) + 1]`**: vì sao cần `+ 1`, và nó đặt ở đâu.
> - **Giải phóng đúng thứ tự**: các vùng cấp phát bên trong (tên) trước vùng bên ngoài (món hàng hay mảng).
> - **Mảng động và danh sách liên kết**: kích thước lúc chạy nhưng cố định, so với lớn lên và thu nhỏ được; truy cập trực tiếp so với tuần tự.
> - **Vẽ sơ đồ con trỏ** trước và sau một lần chèn hay xóa; nói rõ liên kết nào thay đổi trước.
> - **Duyệt danh sách**: đi bằng `cur`, không bao giờ bằng `pHead`; vòng lặp dừng ở `nullptr`.
> - **Chèn vào đầu**: `p->pNext = pHead; pHead = p;` theo **đúng** thứ tự đó.

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **`*ptr.sName` không phải `(*ptr).sName`**: hãy viết `ptr->sName` (S5–S7).
- **`shop[0]->sName` là sai**: `shop[0]` là một đối tượng (S8–S9).
- **"Con trỏ truyền theo tham trị có thể bị đổi hướng cho nơi gọi."** Không: chỉ vùng nhớ nó trỏ tới là đổi được; muốn đổi hướng con trỏ của nơi gọi, dùng `Item*&` (S10–S13).
- **"Mảng động có thể lớn thêm."** Không: kích thước của nó được chọn lúc chạy, rồi cố định (S18).
- **"Dời `pHead` để duyệt danh sách."** Làm vậy sẽ mất danh sách (S31, S35).
- **Chỉ viết `pHead = new Node;`** sẽ làm mất danh sách cũ (S37–S38).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Struct động | `Item* ptr = new Item;` | S5 |
| Thành viên qua con trỏ | `ptr->sName` (= `(*ptr).sName`) | S6–S7 |
| Mảng struct động | `shop = new Item[n];` `shop[0].sName` | S8–S9, S16 |
| Con trỏ theo tham trị | `void display(Item* p)`: bản sao của địa chỉ | S10–S12 |
| Con trỏ theo tham chiếu | `void set(Item*& p)`: đổi hướng được con trỏ của nơi gọi | S13 |
| Tên động | `p->sName = new char[strlen(temp) + 1];` | S14–S15 |
| Giới hạn của mảng động | kích thước cố định một khi đã cấp phát | S18 |
| Danh sách liên kết | các nút có dữ liệu và `pNext`; danh sách rỗng = `nullptr` | S19–S23 |
| Danh sách và mảng | truy cập tuần tự và trực tiếp; lớn lên được và cố định | S24–S25 |
| Nút và con trỏ đầu | `struct Node { Item data; Node* pNext; };` `Node* pHead = nullptr;` | S27–S29 |
| Duyệt | `for cur = pHead; cur != nullptr; cur = cur->pNext` | S30–S35 |
| Chèn vào đầu | giữ đầu cũ, nối, rồi dời đầu | S36–S38 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **`->` (indirect member access)** (truy cập thành viên gián tiếp) | lấy một thành viên qua con trỏ: `p->x` nghĩa là `(*p).x` |
| **reference to a pointer (`T*&`)** (tham chiếu tới con trỏ) | một tham số chính là biến con trỏ của nơi gọi |
| **dynamic array** (mảng động) | mảng cấp phát bằng `new[]`, kích thước chọn lúc chạy |
| **linked list** (danh sách liên kết) | một chuỗi các nút, mỗi nút trỏ tới nút tiếp theo |
| **node** (nút) | một phần tử của danh sách liên kết: dữ liệu cộng một liên kết |
| **`pHead` / `pTail`** | con trỏ tới nút đầu / nút cuối |
| **traversal** (duyệt) | đi qua mọi nút từ đầu tới cuối |
| **singly linked** (liên kết đơn) | mỗi nút chỉ nối tới nút kế tiếp, nên chỉ đi tới được |

## Câu hỏi ôn tập

1. Cấp phát một mảng 20 số float và viết hai cách truy cập phần tử 19.
2. Vì sao `*ptr.sName` sai? Cho hai cách viết đúng.
3. Với `Item* shop = new Item[10];`, vì sao `shop[0]->sName` sai?
4. `display(Item* p)` đổi được gì, và không đổi được gì? `set(Item*& p)` thêm được gì?
5. Vì sao lại là `new char[strlen(temp) + 1]`?
6. Giới hạn chính của một mảng cấp phát động là gì?
7. Một danh sách liên kết rỗng được biểu diễn thế nào? Điều gì đánh dấu cuối danh sách?
8. Vì sao duyệt danh sách bằng `cur` chứ không bằng `pHead`?
9. Viết hai câu lệnh chèn nút `p` vào đầu danh sách. Vì sao thứ tự của chúng quan trọng?
10. Để xóa một nút ở giữa danh sách liên kết đơn, bạn cần nút nào, và vì sao?

> [!question]- Đáp án ngắn
> 1. `float* p = new float[20];` rồi `p[19]` hoặc `*(p + 19)` (S3).
> 2. `.` được thực hiện trước `*`, nên nó nghĩa là `*(ptr.sName)`; hãy viết `(*ptr).sName` hoặc `ptr->sName` (S5–S7).
> 3. `shop[0]` là một đối tượng `Item`, không phải con trỏ; dùng `shop[0].sName` (S8–S9).
> 4. Nó đổi được `Item` mà `p` trỏ tới, nhưng không đổi được con trỏ của `main`; `Item*&` cho phép hàm làm con trỏ của `main` trỏ tới vùng nhớ mới (S10–S13).
> 5. Thêm một ký tự cho `'\0'` kết thúc (S15).
> 6. Kích thước của nó cố định một khi đã cấp phát, và phải biết trước khi dùng (S18).
> 7. Bằng `pHead == nullptr`; `pNext` của nút cuối là `nullptr` (S20, S32).
> 8. Dời `pHead` sẽ làm mất phần đầu của danh sách (S31, S35).
> 9. `p->pNext = pHead; pHead = p;` Dời đầu trước sẽ làm mất danh sách cũ (S37–S38).
> 10. Nút **đứng trước** nó, vì chỉ `pNext` của nút đó là đổi hướng được để bỏ qua nút bị xóa.

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 7b (local source)` (*Week 7b: Dynamically Allocated Array & Singly Linked List*, slide 1–39), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về con trỏ và bộ nhớ động.
- Walter Savitch, *Absolute C++*: các chương về con trỏ, mảng động và cấu trúc dữ liệu liên kết.

Bài trước: [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] · Bài sau: [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Chủ đề 6]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
