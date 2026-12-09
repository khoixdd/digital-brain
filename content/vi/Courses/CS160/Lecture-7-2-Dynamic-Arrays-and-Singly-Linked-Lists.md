---
title: "Bài 7.2 — Mảng cấp phát động và Danh sách liên kết đơn (Dynamically Allocated Arrays and Singly Linked Lists)"
note_id: cs160-lecture-7-2
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "7.2"
order: 72
sources:
  - "CS160_Week7b.pdf (slides 1–39)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on pointers and dynamic memory); Walter Savitch, Absolute C++ (chapters on pointers, dynamic arrays, and linked data structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "98744e974f87"
tags: [cs160, pointers, dynamic-arrays, linked-lists, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week7b.pdf` (slide 1–39). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung** (Supplementary) là phần giải thích, sơ đồ bộ nhớ, lời giải mẫu và code chạy được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Bài 7.1]]: con trỏ (pointers), địa chỉ bộ nhớ, giải tham chiếu (dereferencing) và các thao tác cơ bản với `new` / `delete`.

## Tổng quan

Trong đề cương môn CS160 (§5), các chủ đề 7–8 bao gồm **Con trỏ & cấp phát bộ nhớ động (Pointers & dynamic memory allocation)** và **Danh sách liên kết (Linked lists: singly, doubly, circular)** (việc ghép với `CS160_Week7b.pdf` được suy ra từ tiêu đề *Week 7b: Dynamically Allocated Array & Singly Linked List*, S1). Tiếp nối [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Bài 7.1]], bài học này kết nối các kiến thức nền về con trỏ sang **cấu trúc và mảng cấp phát động (dynamically allocated structures and arrays)** — bao gồm truy cập thành viên bằng `->` vs. `.`, truyền con trỏ theo giá trị (pass by value) vs. theo tham chiếu (pass by reference), cũng như cấp phát chuỗi ký tự kiểu C có độ dài biến đổi và mảng `struct` kích thước xác định lúc chạy — trước khi chỉ ra lý do mảng động vẫn có dung lượng cố định sau khi cấp phát và giới thiệu **danh sách liên kết đơn (singly linked list)** như một giải pháp động dựa trên nút (node) (S2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- ôn lại cách khai báo con trỏ, cấp phát vùng nhớ heap (`new` / `new[]`) và giải phóng bộ nhớ (`delete` / `delete[]`) cho biến đơn và mảng;
- cấp phát động một `struct` hoặc mảng các `struct`, và chọn đúng giữa `(*ptr).field`, `ptr->field` và `arr[i].field`;
- phân biệt truyền con trỏ theo giá trị (`Item* p`) với truyền con trỏ theo tham chiếu (`Item* &p`) thông qua sơ đồ stack/heap;
- cấp phát động trường chuỗi ký tự C (`char*`) và mảng `struct` có kích thước nhập lúc chạy, đồng thời giải thích vì sao mảng động vẫn cố định kích thước sau khi đã tạo;
- mô hình hóa danh sách liên kết đơn với `struct Node`, `pHead` (và `pTail` tùy chọn) cùng điểm kết thúc `nullptr`, và đối chiếu việc duyệt tuần tự danh sách với truy cập trực tiếp bằng chỉ số mảng;
- duyệt danh sách liên kết đơn mà không làm mất `pHead`, chèn nút vào đầu danh sách, và cài đặt các thao tác chèn, xóa, loại bỏ phần tử trùng lặp.

## 1. Ôn tập con trỏ và bộ nhớ động

Bài giảng mở đầu bằng hai nhóm câu hỏi ôn tập về con trỏ và cấp phát động trên heap (S3–S4):

1. **Kiến thức cơ bản về con trỏ (S3):**
   - Con trỏ (pointer) là gì?
   - Làm thế nào để định nghĩa một biến con trỏ có thể trỏ tới kiểu `float`?
   - Khai báo đó có thay đổi nếu muốn con trỏ tham chiếu tới một mảng các `float` không?
   - Hãy viết cách cấp phát động một mảng gồm 20 phần tử `float`.
   - Trình bày hai cách để truy cập phần tử thứ 19.
2. **Khái niệm cấp phát động (S4):**
   - Toán tử nào dùng để cấp phát bộ nhớ động?
   - Cấp phát bộ nhớ động thực sự có nghĩa là gì? Vùng nhớ đó có tên riêng không?
   - Vì sao cần phải giải phóng vùng nhớ đó sau khi dùng xong?
   - Toán tử nào dùng để giải phóng bộ nhớ?

> [!example] Bổ sung — đáp án cho các câu hỏi ôn tập con trỏ (S3–S4)
> - **Con trỏ là gì?** Là một biến mà giá trị của nó là địa chỉ bộ nhớ của một đối tượng khác (hoặc `nullptr`).
> - **Con trỏ tới `float`:** `float* p = nullptr;` (hoặc `float *p;`).
> - **Con trỏ tới mảng các `float`:** Kiểu con trỏ **vẫn là `float*`** — tức con trỏ trỏ tới phần tử đầu tiên của mảng (`float[0]`). Cú pháp khai báo không hề thay đổi.
> - **Cấp phát động 20 phần tử `float`:** `float* arr = new float[20];`
> - **Hai cách truy cập phần tử chỉ số 19 (phần tử thứ 20):**
>   1. Dùng toán tử chỉ số mảng: `arr[19]`
>   2. Dùng số học con trỏ + giải tham chiếu: `*(arr + 19)`
> - **Toán tử cấp phát bộ nhớ động:** `new` (cho một đối tượng đơn lẻ) và `new[]` (cho một mảng).
> - **Ý nghĩa và tên gọi:** `new` yêu cầu cấp một khối bộ nhớ trên vùng **heap** (free store) tại thời điểm chạy (run time) và trả về địa chỉ đầu của khối đó. Vùng nhớ heap này **không có tên định danh (variable name) riêng** — ta chỉ có thể truy cập nó thông qua (các) con trỏ đang giữ địa chỉ của nó.
> - **Vì sao phải giải phóng?** Bộ nhớ heap vẫn bị giữ cho đến khi chương trình trả lại một cách tường minh hoặc kết thúc tiến trình. Không giải phóng các vùng nhớ heap không còn dùng nữa sẽ gây ra **rò rỉ bộ nhớ (memory leak)**, có thể làm cạn kiệt bộ nhớ ở những chương trình chạy lâu.
> - **Toán tử giải phóng bộ nhớ:** `delete ptr;` cho đối tượng đơn cấp phát bằng `new`, và `delete[] arr;` cho mảng cấp phát bằng `new[]`.

## 2. Cấu trúc động và mảng các cấu trúc

### 2.1 Cấp phát động một struct đơn lẻ và truy cập thành viên

Áp dụng cấp phát động cho một `struct` (ở đây là cấu trúc `Item` biểu diễn một bản ghi video), chương trình khách (client) cấp phát động một `Item` đơn lẻ bằng (S5):

```cpp
Item* ptr = new Item;
```

Cố gắng truy cập thành viên bằng `*ptr.sName` là **sai** (S5). Slide giải thích điều này như một vấn đề về thứ tự ưu tiên toán tử (precedence): `(*)` và `(.)` đòi hỏi cặp ngoặc tròn bao quanh `*ptr` để phép giải tham chiếu diễn ra trước phép chọn thành viên, tạo thành `(*ptr).title` ("đúng nhưng xấu") (S6). May mắn là C++ cung cấp **toán tử truy cập thành viên gián tiếp (`->`, indirect member access operator)** — gồm dấu gạch nối theo sau bởi dấu `>` — giúp viết gọn thành `ptr->sName` (S7).

> [!note] Bổ sung — lưu ý về thứ tự ưu tiên toán tử trong C++ đối với `*ptr.sName`
> Slide 6 nói rằng `*` và `.` có cùng độ ưu tiên và kết hợp từ phải sang trái; trong chuẩn C++, toán tử hậu tố truy cập thành viên `.` thực tế có độ ưu tiên **cao hơn** toán tử tiền tố giải tham chiếu `*`. Dù hiểu theo cách nào, `*ptr.sName` cũng bị phân tích thành `*(ptr.sName)` và báo lỗi biên dịch vì `ptr` là con trỏ (không phải `struct`) nên không có thành viên `.sName`. Việc bọc ngoặc `(*ptr).sName` — hoặc viết tương đương là `ptr->sName` — sẽ giải tham chiếu `ptr` trước rồi mới truy cập `sName`.

### 2.2 Mảng động các cấu trúc

Để cấp phát động một mảng các cấu trúc `Item` tại thời điểm chạy (S8):

```cpp
Item* shop;
shop = new Item[some_size];
```

Để truy cập tên của video đầu tiên, ta dùng `shop[0].sName` chứ không dùng `->` (S8). Vì sao? Bởi vì `->` đòi hỏi toán hạng bên trái là một **con trỏ**, trong khi `.` đòi hỏi toán hạng bên trái là một **đối tượng** (S9):

- `shop` là con trỏ trỏ tới phần tử đầu tiên của mảng `Item` (`Item*`);
- `shop[0]` **không** phải là biến con trỏ — nó là một thực thể (instance) kiểu `Item` thực sự (phần tử đầu tiên của mảng), nên bắt buộc dùng `.` (S8–S9).

### 2.3 Truyền con trỏ theo giá trị vs. truyền con trỏ theo tham chiếu

Các quy tắc truyền tham số — truyền theo giá trị (pass by value) và truyền theo tham chiếu (pass by reference) — cũng áp dụng cho biến con trỏ (S10):

- **Truyền con trỏ theo giá trị** tạo ra một bản sao của biến con trỏ (tức bản sao của địa chỉ) (S10). Trong ví dụ trên slide (S11):

```cpp
Item* pItem = new Item;
display(pItem);

void display(Item* p) {
    cout << p->sName << endl;
}
```

Ở đây `p` là tham số cục bộ được khởi tạo bằng bản sao địa chỉ lưu trong `pItem` (S11). Cả `pItem` (trong stack frame của `main`) và `p` (trong stack frame của `display`) cùng trỏ tới một đối tượng `Item` cấp phát động trên heap (S12):

```mermaid
flowchart LR
    subgraph Main["main function"]
        pItem["pItem (pointer)"]
    end
    subgraph Heap["Heap"]
        obj["dynamic video object (Item)"]
    end
    subgraph Display["display function"]
        p["p (local copy of address)"]
    end
    pItem --> obj
    p --> obj
```

- **Truyền con trỏ theo tham chiếu** đặt tham chiếu (địa chỉ của chính biến con trỏ nơi gọi) lên stack của chương trình, cho phép hàm được gọi thay đổi **vùng nhớ mà con trỏ của hàm gọi trỏ tới**, chứ không chỉ nội dung của đối tượng được trỏ (S10, S13):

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

Slide 13 nhấn mạnh rằng **thứ tự của `*` và `&` (`Item* &p`) là tối quan trọng**: `p` là một tham chiếu (`&`) tới một con trỏ trỏ tới `Item` (`Item*`). (Ở bước này trong mạch bài giảng, `sName` bên trong `Item` tạm giả sử là một mảng `char` cố định 100 ký tự, rồi ngay slide tiếp theo sẽ tinh chỉnh lại.)

### 2.4 Thành viên chuỗi cấp phát động và mảng Item kích thước xác định lúc chạy

Một bộ đệm cố định như `char sName[100]` sẽ gây lãng phí bộ nhớ mỗi khi tên mặt hàng ngắn hơn nhiều so với 100 ký tự (S14). Thay nó bằng con trỏ `char*` biến `Item` thành một cấu trúc sở hữu chuỗi C cấp phát động (S14):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};
```

Hàm `set(Item* &p)` sau đó được viết lại để đọc chuỗi vào bộ đệm tạm trên stack `temp[100]`, cấp phát **đúng** `strlen(temp) + 1` ký tự trên heap cho `p->sName` (lưu ý vị trí của `+1` để chừa chỗ cho ký tự kết thúc chuỗi `'\0'`), rồi chép chuỗi bằng `strcpy` (S15):

```cpp
void set(Item* &p) {
    char temp[100];
    cin.ignore(100, '\n');
    cin.get(temp, 100, '\n');
    p = new Item;
    p->sName = new char[strlen(temp) + 1];
    strcpy(p->sName, temp);
}
```

Tương tự, thay vì chốt cứng kích thước danh sách lúc biên dịch, chương trình có thể hỏi người dùng giá trị `n` lúc chạy và cấp phát động mảng `Item` (S16; lưu ý S17 là một slide trắng phân tách):

```cpp
Item* shop;
int n;
cout << "How many items? ";
cin >> n;
shop = new Item[n]; // allocate dynamically at run-time
```

Tuy vậy, mảng cấp phát động vẫn mang một hạn chế căn bản (S18):

- **Ưu điểm:** Ta có thể đợi đến **thời điểm chạy (run time)** mới quyết định kích thước mảng lớn bao nhiêu (S18).
- **Nhược điểm:** Sau khi đã cấp phát, mảng **vẫn có kích thước cố định** — ta chỉ dời việc cố định kích thước sang lúc chạy, và trước khi dùng mảng ta vẫn phải biết trước nó cần lớn bao nhiêu (S18).

> [!note] Bổ sung — mảng động 1 chiều/2 chiều, đổi kích thước và dọn dẹp lồng nhau
> 1. **Đổi kích thước mảng động 1 chiều:** Vì `new T[n]` không thể tự phình to tại chỗ, muốn mở rộng mảng phải cấp phát khối mới `T* bigger = new T[newCap]`, chép `size` phần tử hiện có sang, gọi `delete[] oldArr`, rồi gán `oldArr = bigger`. Nếu mỗi lần thêm 1 phần tử lại tăng thêm 1 ô thì sau $n$ lần thêm sẽ tốn $1 + 2 + \dots + (n-1) = \Theta(n^2)$ phép sao chép; ngược lại, chiến lược **nhân đôi dung lượng** (`newCap = 2 * cap`) giữ chi phí trung bình (amortized) cho mỗi lần thêm ở mức $O(1)$ (xem mô phỏng Python ở Mục 6).
> 2. **Mảng động 2 chiều:** Trong C++, ma trận kích thước $R \times C$ xác định lúc chạy thường được cấp phát theo hai cách: mảng gồm $R$ con trỏ hàng (`int** mat = new int*[R];` với `mat[r] = new int[C];` cho mỗi hàng — hỗ trợ cú pháp `mat[r][c]` nhưng phải lặp `delete[] mat[r]` trước khi `delete[] mat`), hoặc một mảng 1 chiều liên tiếp `new int[R * C]` truy cập tại `r * C + c` (tối ưu cache và chỉ cần một lần `delete[]`).
> 3. **Thứ tự giải phóng cho `shop` có `sName` động:** Chỉ gọi `delete[] shop` sẽ chỉ giải phóng các `struct Item` và làm rò rỉ toàn bộ các bộ đệm `shop[i].sName`! Luôn khởi tạo `sName = nullptr` khi tạo và giải phóng từng `shop[i].sName` bằng `delete[]` **trước khi** gọi `delete[] shop`.

## 3. Danh sách liên kết đơn: khái niệm và biểu diễn

### 3.1 Động cơ và cấu trúc danh sách rỗng / khác rỗng

Để khắc phục nhược điểm kích thước cố định của mảng động, ta sử dụng **danh sách liên kết tuyến tính (linear linked lists)** (S19):

- Một danh sách liên kết tuyến tính có thể **tăng và giảm kích thước** một cách linh hoạt khi thêm hoặc xóa dữ liệu (S19).
- Danh sách **luôn có kích thước vừa khít** với số lượng phần tử hiện đang lưu (S19).

Một danh sách liên kết tuyến tính **rỗng** được biểu diễn bởi một con trỏ null, thường đặt tên là `pHead` (S20):

```text
pHead: [ / ]   (nullptr)
```

Khi thêm phần tử dữ liệu đầu tiên, một **`Node`** cấp phát động được tạo ra, chứa trường **`data`** cần lưu và con trỏ **`pNext`** (trỏ tới nút tiếp theo, nếu có), và `pHead` trỏ tới nút này (S21):

```text
pHead ---> [ data | pNext ]
```

Trước khi thêm các phần tử tiếp theo, ta cần quyết định **thứ tự chèn** (S22) — mỗi vị trí sau đây sẽ được học chi tiết trong tuần này và tuần kế tiếp (S22):

- thêm vào **đầu danh sách (beginning)**,
- chèn theo **thứ tự đã sắp xếp (sorted order)**, hoặc
- thêm vào **cuối danh sách (end)**.

Tổng quát, một danh sách liên kết có dạng một chuỗi nút bắt đầu từ `pHead`, đôi khi đi kèm một con trỏ **`pTail`** theo dõi nút cuối cùng — đặc biệt hữu ích khi thường xuyên thêm phần tử vào cuối danh sách (S23):

```mermaid
flowchart LR
    pHead["pHead"] --> N1["data | pNext"]
    N1 --> N2["data | pNext"]
    N2 -.-> Nk["data | pNext (nullptr)"]
    pTail["pTail"] --> Nk
```

### 3.2 So sánh danh sách liên kết với mảng và các biến thể danh sách

Danh sách liên kết khác căn bản với mảng ở cách tiếp cận phần tử (S24–S25):

| Tiêu chí | Mảng cấp phát động | Danh sách liên kết đơn (tuyến tính) |
| --- | --- | --- |
| Cách truy cập | **Truy cập trực tiếp (direct access)** qua chỉ số phần tử và số học con trỏ (S24) | **Duyệt tuần tự (sequential traversal)** bắt đầu từ `pHead` (hoặc `pTail`) (S24) |
| Độ linh hoạt kích thước | Dung lượng cố định sau khi cấp phát (S18) | Phình to và thu nhỏ theo từng nút (S19) |
| Chiều di chuyển | Chỉ số hai chiều (`i - 1`, `i + 1`) | **Một chiều** qua `pNext`: đi từ nút 1 $\to$ 2 $\to$ 3 $\to$ 4, nhưng từ nút 4 không thể quay lại nút 2 nếu không bắt đầu lại từ `pHead` (S25) |

Bên cạnh danh sách liên kết tuyến tính (liên kết đơn, singly linked), còn có các loại danh sách khác (S26):

- **Danh sách liên kết vòng (circular linked lists)**,
- **Danh sách liên kết đôi (doubly linked lists)**, và
- **Danh sách liên kết phi tuyến (non-linear linked lists)** (sẽ học ở CS163) (S26).

### 3.3 Định nghĩa nút và con trỏ đầu danh sách trong C++

Đối với danh sách liên kết đơn, ta cần định nghĩa cả con trỏ đầu **`pHead`** và cấu trúc nút **`Node`** (S27). Tuy nút có thể được định nghĩa bằng `struct` hoặc `class` (sau khi học lập trình hướng đối tượng), các bài giảng này dùng `struct` (S27). Tiếp tục với bản ghi `Item` ở phần trước (S28):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};

struct Node {
    Item data;   // or could be a pointer (Item*)
    Node* pNext; // a pointer to the next node
};
```

Để quản lý danh sách, khai báo `pHead` và khởi tạo bằng `nullptr` để danh sách ban đầu rỗng (S29):

```cpp
Node* pHead;
pHead = nullptr;
```

## 4. Duyệt và xây dựng danh sách liên kết đơn

### 4.1 Duyệt danh sách liên kết đơn

Để đi qua và hiển thị mọi nút trong danh sách liên kết đơn, ta khởi tạo một con trỏ duyệt `cur` tại `pHead` và dịch chuyển theo `pNext` cho tới khi gặp `nullptr` (S30):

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

Phân tích từng chi tiết của vòng lặp duyệt này (S31–S35):

1. **Vì sao cần `cur` thay vì dịch chuyển trực tiếp `pHead`?** `cur` là con trỏ duyệt cục bộ được khởi tạo ở đầu danh sách (S31, S35). Nếu viết `pHead = pHead->pNext;` bên trong vòng lặp, khi vòng lặp kết thúc thì `pHead` sẽ trở thành `nullptr` — **ta sẽ làm mất toàn bộ danh sách** (S31, S35).
2. **Vì sao dùng điều kiện dừng `while (cur != nullptr)`?** Điều kiện dừng này hàm ý **con trỏ `pNext` của nút cuối cùng bắt buộc phải mang giá trị `nullptr`** (S32). Vì con trỏ null mang giá trị `0` (sai) trong ngữ cảnh logic, có thể viết gọn tương đương là `while (cur)` (S32).
3. **Vì sao `cur->data.ID` kết hợp cả `->` và `.`?** Vì `cur` là một con trỏ (`Node*`), ta dùng toán tử `->` để truy cập thành viên `data` và `pNext` của `Node`; còn `data` bản thân là một đối tượng `Item` (không phải con trỏ), nên ta dùng toán tử `.` để truy cập `ID`, `sName`, `price` và `stock` (S33).
4. **Nếu `data` là một con trỏ thì sao?** Slide 34 đặt trường hợp `Node` lưu con trỏ tới `Item` thay vì chứa trực tiếp đối tượng `Item`: theo thiết kế đó, khi chèn một nút mới ta phải nhớ cấp phát động **cả** đối tượng `Item` lẫn đối tượng `Node` (S34).

> [!note] Bổ sung — làm rõ đoạn code trên Slide 34
> Slide 34 mở đầu bằng câu *"If our node structure had defined `data` to be a pointer:"*, nhưng đoạn code in trên slide vẫn ghi `Item data;` và `cur->data.ID` (do sao chép nhầm từ S28/S33). Nếu `Node` thực sự khai báo `Item* data;` thì phép truy cập thành viên phải là `cur->data->ID` (đúng như cách viết ở Slide 38: `pHead->data = new Item;` và `pHead->data->sName`), đồng thời khi xóa nút phải giải phóng lần lượt `cur->data->sName`, `cur->data` và `cur`.

### 4.2 Chèn vào đầu danh sách

Phép duyệt giả định danh sách đã có sẵn các nút; tiếp theo ta học cách xây dựng danh sách bằng thao tác thêm một `Node` vào **đầu danh sách (beginning)** (S36). Về mặt sơ đồ con trỏ, chèn đầu thực hiện biến đổi sau (S37):

```text
Before:  pHead ---> [ data | pNext ] ---> ...

After:   pHead ---> [ data | pNext ] ---> [ data | pNext ] ---> ...
                      (new Node)         (previous first Node)
```

Ta **không thể** viết thẳng `pHead = new Node;`, vì ghi đè lên `pHead` trước khi giữ lại địa chỉ cũ sẽ làm **mất phần còn lại của danh sách** (S37–S38). Thay vào đó, hãy lưu nút đầu cũ vào một con trỏ tạm `cur`, cấp phát nút đầu mới, điền dữ liệu vào nó, rồi nối `pHead->pNext = cur` để gắn lại phần danh sách phía sau (S38):

```cpp
Node* cur = pHead;
pHead = new Node;
pHead->data = new Item; // if data is a pointer
// ...input data members
pHead->data->sName = new char[strlen(sTmp) + 1];
strcpy(pHead->data->sName, sTmp); // etc.
pHead->pNext = cur;               // reattach the list!!!
```

Lưu ý rằng trình tự ba bước này vẫn hoạt động đúng ngay cả khi danh sách ban đầu rỗng (`cur == nullptr`): khi đó `pHead->pNext` nhận giá trị `nullptr`, biến nút mới thành nút duy nhất của danh sách 1 phần tử.

## 5. Bài tập tại lớp và lời giải cài đặt

Slide 39 định nghĩa một cấu trúc nút lưu số nguyên đơn giản hơn và đưa ra bốn bài tập về danh sách liên kết đơn (S39):

```cpp
struct Node {
    int val;
    Node* pNext;
};
```

1. Chèn một nút mới mang giá trị `X` **sau** nút `K`.
2. Chèn một nút mới `X` **trước** nút `K`.
3. **Xóa** nút `X`.
4. **Xóa toàn bộ các nút bị trùng lặp (duplicated nodes)**.

> [!example]- Bổ sung — lời giải C++17 hoàn chỉnh cho các bài tập ở Slide 39
> Dưới đây là các hàm cài đặt bằng C++17 xử lý đầy đủ các trường hợp biên (danh sách rỗng, chèn/xóa tại đầu danh sách, không tìm thấy `K` hoặc `X`, và giải phóng bộ nhớ bằng `delete`):
>
> 1. **Chèn `X` sau nút đầu tiên mang giá trị `K`:**
>    Tìm nút đầu tiên `cur` có `cur->val == K`. Nếu thấy, tạo `pNew` với `pNew->pNext = cur->pNext`, rồi gán `cur->pNext = pNew`. (Bản thân `pHead` không thể thay đổi ở thao tác này nên truyền `Node* pHead` theo giá trị là đủ.)
> 2. **Chèn `X` trước nút đầu tiên mang giá trị `K`:**
>    Phải truyền `Node*& pHead` theo tham chiếu! Nếu `pHead == nullptr`, trả về `false`. Nếu `pHead->val == K`, chèn vào đầu danh sách (`pHead = new Node{X, pHead}`). Ngược lại, dịch chuyển `prev` cho đến khi `prev->pNext == nullptr` hoặc `prev->pNext->val == K`; nếu tìm thấy, nối `new Node{X, prev->pNext}` vào sau `prev`.
> 3. **Xóa nút đầu tiên mang giá trị `X`:**
>    Truyền `Node*& pHead` theo tham chiếu. Kiểm tra `pHead == nullptr`; nếu `pHead->val == X`, lưu `victim = pHead`, cập nhật `pHead = pHead->pNext` và `delete victim`. Ngược lại, tìm `prev` sao cho `prev->pNext->val == X`, bỏ qua `victim = prev->pNext` bằng `prev->pNext = victim->pNext`, rồi `delete victim`.
> 4. **Xóa mọi nút bị trùng lặp (giữ lại lần xuất hiện đầu tiên, thời gian $O(n^2)$, bộ nhớ phụ $O(1)$):**
>    Với mỗi nút `cur` từ `pHead` trở đi, dùng một con trỏ `runner` quét qua tất cả các nút đứng sau `cur`. Mỗi khi `runner->pNext->val == cur->val`, tách `dup = runner->pNext` (`runner->pNext = dup->pNext`) và `delete dup` **mà không** đẩy `runner` tiến lên (để không bỏ sót hai phần tử trùng nằm kề nhau); ngược lại mới đẩy `runner = runner->pNext`.
>
> ```cpp
> bool insertAfter(Node* pHead, int k, int x) {
>     Node* cur = pHead;
>     while (cur != nullptr && cur->val != k) {
>         cur = cur->pNext;
>     }
>     if (cur == nullptr) return false;
>     cur->pNext = new Node{x, cur->pNext};
>     return true;
> }
>
> bool insertBefore(Node*& pHead, int k, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == k) {
>         pHead = new Node{x, pHead};
>         return true;
>     }
>     Node* prev = pHead;
>     while (prev->pNext != nullptr && prev->pNext->val != k) {
>         prev = prev->pNext;
>     }
>     if (prev->pNext == nullptr) return false;
>     prev->pNext = new Node{x, prev->pNext};
>     return true;
> }
>
> bool removeNode(Node*& pHead, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == x) {
>         Node* victim = pHead;
>         pHead = pHead->pNext;
>         delete victim;
>         return true;
>     }
>     Node* prev = pHead;
>     while (prev->pNext != nullptr && prev->pNext->val != x) {
>         prev = prev->pNext;
>     }
>     if (prev->pNext == nullptr) return false;
>     Node* victim = prev->pNext;
>     prev->pNext = victim->pNext;
>     delete victim;
>     return true;
> }
>
> void removeDuplicates(Node*& pHead) {
>     for (Node* cur = pHead; cur != nullptr; cur = cur->pNext) {
>         Node* runner = cur;
>         while (runner->pNext != nullptr) {
>             if (runner->pNext->val == cur->val) {
>                 Node* dup = runner->pNext;
>                 runner->pNext = dup->pNext;
>                 delete dup;
>             } else {
>                 runner = runner->pNext;
>             }
>         }
>     }
> }
> ```

## 6. Bổ sung — Chương trình C++17 và mô phỏng Python

### 6.1 Chương trình C++17 minh họa đầy đủ

Chương trình C++17 dưới đây kết hợp mảng động `Item`, mảng 2 chiều cấp phát động và toàn bộ các thao tác trên danh sách liên kết đơn (chèn đầu, chèn sau `K`, chèn trước `K`, xóa `X`, xóa phần tử trùng lặp, đảo ngược và giải phóng toàn bộ danh sách). Chương trình đã được biên dịch và chạy kiểm chứng bằng `g++ -std=c++17 -Wall -Wextra -Werror`.

```cpp
#include <cstring>
#include <iostream>
using namespace std;

struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};

struct Node {
    int val;
    Node* pNext;
};

void printList(const Node* pHead) {
    const Node* cur = pHead;
    while (cur != nullptr) {
        cout << cur->val;
        if (cur->pNext != nullptr) cout << " -> ";
        cur = cur->pNext;
    }
    cout << " -> nullptr\n";
}

void insertHead(Node*& pHead, int x) {
    Node* cur = pHead;
    pHead = new Node{x, cur};
}

bool insertAfter(Node* pHead, int k, int x) {
    Node* cur = pHead;
    while (cur != nullptr && cur->val != k) cur = cur->pNext;
    if (cur == nullptr) return false;
    cur->pNext = new Node{x, cur->pNext};
    return true;
}

bool insertBefore(Node*& pHead, int k, int x) {
    if (pHead == nullptr) return false;
    if (pHead->val == k) {
        insertHead(pHead, x);
        return true;
    }
    Node* prev = pHead;
    while (prev->pNext != nullptr && prev->pNext->val != k) prev = prev->pNext;
    if (prev->pNext == nullptr) return false;
    prev->pNext = new Node{x, prev->pNext};
    return true;
}

bool removeNode(Node*& pHead, int x) {
    if (pHead == nullptr) return false;
    if (pHead->val == x) {
        Node* victim = pHead;
        pHead = pHead->pNext;
        delete victim;
        return true;
    }
    Node* prev = pHead;
    while (prev->pNext != nullptr && prev->pNext->val != x) prev = prev->pNext;
    if (prev->pNext == nullptr) return false;
    Node* victim = prev->pNext;
    prev->pNext = victim->pNext;
    delete victim;
    return true;
}

void removeDuplicates(Node*& pHead) {
    for (Node* cur = pHead; cur != nullptr; cur = cur->pNext) {
        Node* runner = cur;
        while (runner->pNext != nullptr) {
            if (runner->pNext->val == cur->val) {
                Node* dup = runner->pNext;
                runner->pNext = dup->pNext;
                delete dup;
            } else {
                runner = runner->pNext;
            }
        }
    }
}

void reverseList(Node*& pHead) {
    Node* prev = nullptr;
    Node* cur = pHead;
    while (cur != nullptr) {
        Node* next = cur->pNext;
        cur->pNext = prev;
        prev = cur;
        cur = next;
    }
    pHead = prev;
}

void freeList(Node*& pHead) {
    while (pHead != nullptr) {
        Node* victim = pHead;
        pHead = pHead->pNext;
        delete victim;
    }
}

int main() {
    // 1. Dynamic array of Item with dynamic C-string sName
    int n = 2;
    Item* shop = new Item[n];
    const char* names[2] = {"Inception", "Dune"};
    for (int i = 0; i < n; ++i) {
        shop[i].ID = 101 + i;
        shop[i].sName = new char[strlen(names[i]) + 1];
        strcpy(shop[i].sName, names[i]);
        shop[i].price = 9.5f + i;
        shop[i].stock = 4 + i;
    }
    cout << "Shop[0]: " << shop[0].ID << " " << shop[0].sName << "\n";
    for (int i = 0; i < n; ++i) delete[] shop[i].sName;
    delete[] shop;

    // 2. Dynamic 2D array (2 x 3)
    int rows = 2, cols = 3;
    int** mat = new int*[rows];
    for (int r = 0; r < rows; ++r) {
        mat[r] = new int[cols];
        for (int c = 0; c < cols; ++c) mat[r][c] = r * cols + c + 1;
    }
    cout << "mat[1][2] = " << mat[1][2] << "\n";
    for (int r = 0; r < rows; ++r) delete[] mat[r];
    delete[] mat;

    // 3. Singly linked list operations
    Node* pHead = nullptr;
    insertHead(pHead, 30);
    insertHead(pHead, 20);
    insertHead(pHead, 10);
    cout << "Initial:          "; printList(pHead);

    insertAfter(pHead, 20, 25);
    cout << "After 25 after 20:"; printList(pHead);

    insertBefore(pHead, 10, 5);
    insertBefore(pHead, 30, 28);
    cout << "After before-ins: "; printList(pHead);

    removeNode(pHead, 25);
    removeNode(pHead, 5);
    cout << "After removals:   "; printList(pHead);

    insertHead(pHead, 20);
    insertAfter(pHead, 28, 10);
    insertAfter(pHead, 30, 20);
    cout << "With duplicates:  "; printList(pHead);

    removeDuplicates(pHead);
    cout << "Deduplicated:     "; printList(pHead);

    reverseList(pHead);
    cout << "Reversed:         "; printList(pHead);

    freeList(pHead);
    return 0;
}
```

Kết quả chạy đã kiểm chứng:

```text
Shop[0]: 101 Inception
mat[1][2] = 6
Initial:          10 -> 20 -> 30 -> nullptr
After 25 after 20:10 -> 20 -> 25 -> 30 -> nullptr
After before-ins: 5 -> 10 -> 20 -> 25 -> 28 -> 30 -> nullptr
After removals:   10 -> 20 -> 28 -> 30 -> nullptr
With duplicates:  20 -> 10 -> 20 -> 28 -> 10 -> 30 -> 20 -> nullptr
Deduplicated:     20 -> 10 -> 28 -> 30 -> nullptr
Reversed:         30 -> 28 -> 10 -> 20 -> nullptr
```

### 6.2 Mô phỏng Python: đổi kích thước mảng động và các thao tác danh sách liên kết đơn

Đoạn mã dưới đây chỉ dùng thư viện chuẩn Python để so sánh hai chiến lược mở rộng mảng động (tăng tuyến tính vs. nhân đôi dung lượng) qua 16 lần thêm phần tử, đồng thời mô phỏng các thao tác chèn, xóa, loại bỏ trùng lặp và đảo ngược danh sách liên kết đơn.

```python
class DynamicArray:
    def __init__(self, strategy="double"):
        self.cap = 1
        self.size = 0
        self.buf = [None]
        self.strategy = strategy
        self.copies = 0
        self.resizes = 0

    def append(self, value):
        if self.size == self.cap:
            new_cap = self.cap * 2 if self.strategy == "double" else self.cap + 1
            new_buf = [None] * new_cap
            for i in range(self.size):
                new_buf[i] = self.buf[i]
                self.copies += 1
            self.buf = new_buf
            self.cap = new_cap
            self.resizes += 1
        self.buf[self.size] = value
        self.size += 1


class Node:
    def __init__(self, val, p_next=None):
        self.val = val
        self.p_next = p_next


class SinglyLinkedList:
    def __init__(self):
        self.p_head = None

    def insert_head(self, x):
        cur = self.p_head
        self.p_head = Node(x, cur)

    def insert_after(self, k, x):
        cur = self.p_head
        while cur is not None and cur.val != k:
            cur = cur.p_next
        if cur is None:
            return False
        cur.p_next = Node(x, cur.p_next)
        return True

    def insert_before(self, k, x):
        if self.p_head is None:
            return False
        if self.p_head.val == k:
            self.insert_head(x)
            return True
        prev = self.p_head
        while prev.p_next is not None and prev.p_next.val != k:
            prev = prev.p_next
        if prev.p_next is None:
            return False
        prev.p_next = Node(x, prev.p_next)
        return True

    def remove(self, x):
        if self.p_head is None:
            return False
        if self.p_head.val == x:
            self.p_head = self.p_head.p_next
            return True
        prev = self.p_head
        while prev.p_next is not None and prev.p_next.val != x:
            prev = prev.p_next
        if prev.p_next is None:
            return False
        prev.p_next = prev.p_next.p_next
        return True

    def remove_duplicates(self):
        cur = self.p_head
        while cur is not None:
            runner = cur
            while runner.p_next is not None:
                if runner.p_next.val == cur.val:
                    runner.p_next = runner.p_next.p_next
                else:
                    runner = runner.p_next
            cur = cur.p_next

    def reverse(self):
        prev = None
        cur = self.p_head
        while cur is not None:
            nxt = cur.p_next
            cur.p_next = prev
            prev = cur
            cur = nxt
        self.p_head = prev

    def to_list(self):
        out, cur = [], self.p_head
        while cur is not None:
            out.append(cur.val)
            cur = cur.p_next
        return out


for strat in ("linear", "double"):
    arr = DynamicArray(strat)
    for v in range(16):
        arr.append(v)
    print(f"resize({strat}): size={arr.size}, cap={arr.cap}, resizes={arr.resizes}, copies={arr.copies}")

sll = SinglyLinkedList()
for v in (30, 20, 10):
    sll.insert_head(v)
print("initial:", sll.to_list())
sll.insert_after(20, 25)
sll.insert_before(10, 5)
sll.insert_before(30, 28)
print("after inserts:", sll.to_list())
sll.remove(25)
sll.remove(5)
print("after removes:", sll.to_list())
sll.insert_head(20)
sll.insert_after(28, 10)
sll.insert_after(30, 20)
print("with duplicates:", sll.to_list())
sll.remove_duplicates()
print("deduplicated:", sll.to_list())
sll.reverse()
print("reversed:", sll.to_list())
# resize(linear): size=16, cap=16, resizes=15, copies=120
# resize(double): size=16, cap=16, resizes=4, copies=15
# initial: [10, 20, 30]
# after inserts: [5, 10, 20, 25, 28, 30]
# after removes: [10, 20, 28, 30]
# with duplicates: [20, 10, 20, 28, 10, 30, 20]
# deduplicated: [20, 10, 28, 30]
# reversed: [30, 28, 10, 20]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Viết `*ptr.sName` thay vì `(*ptr).sName` hoặc `ptr->sName`.** Vì toán tử `.` gắn kết chặt hơn `*`, biểu thức `*ptr.sName` cố chọn thành viên `.sName` trên một biến con trỏ thay vì trên đối tượng `Item` được trỏ tới (S5–S7).
- **Dùng `->` trên `shop[0]`.** Dù `shop` là con trỏ (`Item*`), `shop[0]` lại là một đối tượng `Item`, nên phải truy cập thành viên bằng `shop[0].sName` chứ không phải `shop[0]->sName` (S8–S9).
- **Truyền `Item* p` theo giá trị khi lẽ ra cần `Item* &p`.** Gán `p = new Item;` bên trong hàm nhận `Item* p` theo giá trị chỉ thay đổi bản sao cục bộ của con trỏ; con trỏ ở hàm gọi vẫn chưa khởi tạo hoặc không đổi (S10–S13).
- **Quên `+ 1` khi cấp phát `new char[strlen(temp) + 1]`.** Mọi C-string đều cần thêm 1 byte cho ký tự kết thúc `'\0'`; chỉ cấp phát `strlen(temp)` byte sẽ khiến `strcpy` ghi tràn ra ngoài vùng nhớ (S15).
- **Nghĩ rằng mảng cấp phát động có thể tự động mở rộng.** `new Item[n]` cho phép chọn `n` lúc chạy, nhưng sau khi cấp phát thì khối nhớ vẫn có kích thước cố định (S18).
- **Đẩy thẳng `pHead` khi duyệt danh sách (`pHead = pHead->pNext`).** Dịch chuyển `pHead` thay vì dùng con trỏ cục bộ `cur` sẽ phá hủy đầu mối duy nhất giữ đầu danh sách và gây rò rỉ toàn bộ các nút đã đi qua (S31, S35).
- **Ghi đè `pHead = new Node;` trước khi lưu `pHead`.** Cấp phát nút đầu mới trước khi lưu `cur = pHead` sẽ làm thất lạc toàn bộ phần danh sách phía sau (S37–S38).
- **Dùng `delete` thay cho `delete[]` (hoặc bỏ sót trường con trỏ lồng bên trong).** Mảng cấp phát bằng `new[]` bắt buộc phải giải phóng bằng `delete[]`, và mọi con trỏ heap thuộc sở hữu của từng `struct` (như `sName`) phải được giải phóng trước khi xóa mảng hoặc nút chứa nó.

## Tóm tắt

- Con trỏ (`T*`) lưu địa chỉ của đối tượng hoặc mảng; các khối nhớ heap cấp phát bằng `new` / `new[]` không có tên biến và phải được giải phóng bằng `delete` / `delete[]` (S3–S4).
- Dùng `ptr->field` (viết gọn của `(*ptr).field`) với con trỏ trỏ tới `struct`, và dùng `arr[i].field` với phần tử của mảng `struct` động (S5–S9).
- Truyền `Item* p` theo giá trị để đọc hoặc sửa nội dung đối tượng được trỏ, và truyền `Item* &p` theo tham chiếu khi hàm cần thay đổi chính con trỏ của hàm gọi — chẳng hạn khi cấp phát một `Item` và trường `sName` dài `strlen(temp) + 1` byte (S10–S15).
- Mảng kích thước xác định lúc chạy (`new Item[n]`) trì hoãn việc chọn kích thước đến khi chạy nhưng sau đó vẫn cố định dung lượng; **danh sách liên kết đơn** giải quyết hạn chế này bằng cách móc nối các `Node` cấp phát động qua con trỏ `pNext` từ `pHead` đến nút cuối mang `nullptr` (S16–S29).
- Duyệt danh sách liên kết đơn phải dùng một con trỏ `cur` riêng (`while (cur != nullptr)`) để giữ nguyên `pHead`; chèn vào đầu danh sách cần lưu `cur = pHead`, cấp phát nút đầu mới, rồi nối `pHead->pNext = cur` (S30–S38).

## Câu hỏi ôn tập

1. Cho `float* arr = new float[20];`, hãy viết hai biểu thức khác nhau để truy cập phần tử cuối cùng và viết câu lệnh giải phóng mảng đúng cách.
2. Vì sao `*ptr.sName` không biên dịch được khi `ptr` có kiểu `Item*`, và có hai cách viết hợp lệ nào?
3. Giải thích vì sao `shop[0].sName` dùng dấu `.` trong khi `p->sName` dùng `->` khi có `Item* shop = new Item[n];` và `Item* p = new Item;`.
4. So sánh hành vi của `void f(Item* p)` và `void g(Item* &p)` nếu cả hai đều thực hiện câu lệnh `p = new Item;` bên trong thân hàm.
5. Trong `p->sName = new char[strlen(temp) + 1];`, vì sao cần `+ 1`, và vì sao `new char[strlen(temp) + 1]` khác hẳn `new char[strlen(temp)] + 1`?
6. Việc thay mảng cố định lúc biên dịch `Item shop[100];` bằng `Item* shop = new Item[n];` mang lại ưu điểm gì và vẫn còn nhược điểm gì?
7. Một danh sách liên kết đơn rỗng được biểu diễn như thế nào, và con trỏ `pNext` của nút cuối cùng phải thỏa bất biến (invariant) gì để `while (cur != nullptr)` dừng an toàn?
8. Điều gì xảy ra nếu bạn duyệt danh sách bằng `pHead = pHead->pNext;` hoặc chèn đầu bằng `pHead = new Node;` mà không lưu lại `pHead` trước?
9. Vì sao ta không thể nhảy thẳng tới nút thứ 4 của một danh sách liên kết đơn hoặc lùi từ nút thứ 4 về nút thứ 2?
10. Khi cài đặt `insertBefore(pHead, k, x)` hoặc `removeNode(pHead, x)`, vì sao `pHead` phải truyền theo tham chiếu (`Node*&`) trong khi `insertAfter(pHead, k, x)` có thể nhận `Node*` theo giá trị?

> [!question]- Đáp án ngắn
> 1. `arr[19]` và `*(arr + 19)`; giải phóng bằng `delete[] arr;`.
> 2. Toán tử `.` gắn kết chặt hơn `*`, nên `*ptr.sName` được hiểu là `*(ptr.sName)`, cố truy cập `.sName` trên một con trỏ; viết đúng là `(*ptr).sName` hoặc `ptr->sName`.
> 3. `shop[0]` là một đối tượng `Item` (toán hạng trái của `.`), còn `p` là một con trỏ `Item*` (toán hạng trái của `->`).
> 4. `f` chỉ thay đổi bản sao cục bộ của con trỏ, để lại con trỏ ở hàm gọi không đổi (và làm rò rỉ `Item` vừa cấp phát); `g` thay đổi trực tiếp biến con trỏ của hàm gọi.
> 5. `+ 1` dành chỗ cho ký tự kết thúc chuỗi `'\0'`. Nếu viết `new char[strlen(temp)] + 1` thì sẽ cấp phát thiếu 1 byte rồi dịch con trỏ trả về tiến thêm 1 byte, gây ghi tràn mảng và lỗi undefined behavior khi gọi `delete[]`.
> 6. Ưu điểm: có thể chọn `n` lúc chạy. Nhược điểm: sau khi cấp phát, dung lượng mảng vẫn cố định và phải xác định trước khi sử dụng.
> 7. Danh sách rỗng: `pHead == nullptr`. Bất biến dừng: `pNext` của nút cuối cùng phải bằng `nullptr`.
> 8. Cả hai đều ghi đè lên con trỏ duy nhất trỏ tới (các) nút trước đó, làm mất quyền truy cập danh sách và gây rò rỉ bộ nhớ.
> 9. Các nút không nằm liên tiếp trong bộ nhớ (nên không thể dùng số học con trỏ để nhảy chỉ số) và mỗi `Node` chỉ lưu một con trỏ xuôi `pNext` (không có con trỏ ngược `pPrev`).
> 10. `insertBefore` và `removeNode` có thể chèn vào hoặc xóa chính nút đầu tiên, làm thay đổi bản thân `pHead`; còn `insertAfter` chỉ sửa con trỏ `pNext` của một nút đã có, không bao giờ làm thay đổi `pHead`.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week7b.pdf` (slide 1–39), CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 7–8, riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS (các chương về con trỏ, cấp phát bộ nhớ động và cấu trúc; đề cương §7).
- Walter Savitch, *Absolute C++*, ấn bản lần 6, Addison-Wesley (các chương về con trỏ, mảng động và cấu trúc dữ liệu liên kết; đề cương §7).

Bài trước: [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Bài 7.1]] · Môn học: [[vi/Courses/CS160/index|CS160]]
