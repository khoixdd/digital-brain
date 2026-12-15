---
title: "Bài 3 — Cây và Cây tìm kiếm nhị phân (BST)"
note_id: data-structures-and-algorithms-trees-and-binary-search-trees
lang: vi
type: article
description: "Vì sao cấu trúc cây giải quyết sự đánh đổi của ADT Table giữa tìm kiếm nhanh, cập nhật động và duyệt có thứ tự, cùng cách cài đặt BST đệ quy bằng C++17."
subject: data-structures-and-algorithms
order: 3
tags: ["data-structures", "algorithms", "trees", "binary-search-tree", "recursion"]
sources:
  - "dbtien — Data Structures: Trees & Binary Search Trees (local lecture, slides 1–44)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "124f2d626f30"
---

> [!info] Cách đọc ghi chú này
> **Quy ước đánh số trang** — Ký hiệu như **(S12)** chỉ slide thứ 12 trong bộ bài giảng gồm 44 slide.
> **Thứ tự đọc** — Hãy bắt đầu từ bài toán động lực của ADT Table, nắm vững thuật ngữ cây và quy ước tính chiều cao, rồi theo dõi các phép duyệt cây trước khi chuyển sang thuật toán đệ quy trên Binary Search Tree (BST). Đọc hết phần giải thích hiển thị sẵn trước khi mở hộp tự kiểm tra.
> **Bài giảng và phần bổ sung** — Văn bản chính tái hiện các định nghĩa, sơ đồ và thuật toán của bài giảng. Các hộp **Supplementary** làm rõ sự khác biệt quy ước giữa các giáo trình (như chiều cao đếm nút so với đếm cạnh, hay cây *full* so với *perfect*) và chuẩn hóa mã giả thành C++17 an toàn.

> [!abstract] Nguồn và phạm vi
> Biên soạn từ *dbtien — Data Structures: Trees & Binary Search Trees (local lecture, slides 1–44)*. Nội dung gồm: lý do cấu trúc cây thay thế các cài đặt tuyến tính của ADT Table, thuật ngữ cây, chiều cao đếm nút, phân loại cây đầy/hoàn chỉnh/cân bằng, biểu diễn bằng con trỏ và mảng, duyệt tiền tự/trung tự/hậu tự, cùng các thao tác đệ quy trên BST (`insert`, `retrieve`, `height`, `destroy`). Phép xóa nút BST và cây tự cân bằng 2-3 sẽ học ở bài tiếp theo. Tài liệu đang chờ tác giả duyệt.

## Vì sao bài này quan trọng

Hãy hình dung bạn đang quản lý danh bạ nhân sự thường xuyên có thao tác tra cứu theo tên, thêm người mới, xóa người nghỉ việc và thỉnh thoảng in toàn bộ danh sách theo thứ tự bảng chữ cái. Mảng đã sắp xếp cho phép tìm kiếm nhị phân $O(\log N)$ và in có thứ tự trong $O(N)$, nhưng mỗi lần chèn hoặc xóa lại buộc phải dịch chuyển tới $N$ phần tử. Danh sách liên kết chèn trong $O(1)$ khi đã đứng đúng chỗ, nhưng không thể nhảy thẳng vào giữa nên tìm kiếm vẫn mất $O(N)$. Bảng băm tra cứu kỳ vọng $O(1)$, nhưng rải khóa vào các bucket làm mất thứ tự nên muốn in danh sách sắp xếp phải sao chép và sắp xếp lại từ đầu **(S2–S3)**.

Cấu trúc **cây** phá vỡ thế bế tắc này bằng cách tổ chức các nút theo **phân cấp** thay vì một đường thẳng. **Cây tìm kiếm nhị phân (Binary Search Tree — BST)** kết hợp cấp phát động bằng con trỏ (không cần dịch mảng) với bất biến thứ tự giữa nhánh trái và nhánh phải (giúp tìm kiếm $O(\log N)$ khi cân bằng và xuất dữ liệu đã sắp xếp trong $O(N)$ chỉ bằng một lượt duyệt trung tự).

**Lộ trình**

1. Hiểu vì sao các cài đặt tuyến tính và bảng băm của ADT Table gặp giới hạn và cây giải quyết ra sao **(S1–S3, S38)**.
2. Nắm vững thuật ngữ cây, quy ước chiều cao đếm nút (bắt đầu từ 1) và các dạng cây nhị phân đầy, hoàn chỉnh, cân bằng **(S4–S9, S15–S20)**.
3. So sánh biểu diễn nút nhị phân bằng con trỏ, cây tổng quát dùng danh sách con và cây nhị phân bằng mảng **(S21–S27)**.
4. Theo dõi ba phép duyệt tiền tự, trung tự, hậu tự và gắn từng thứ tự với ứng dụng điển hình **(S28–S37)**.
5. Áp dụng bất biến thứ tự BST cho các hàm đệ quy `retrieve`, `insert`, `height`, `destroy` và thấy vì sao thứ tự chèn quyết định chiều cao cây **(S10–S14, S39–S44)**.
6. Kiểm chứng toàn bộ thuật toán qua chương trình C++17 hoàn chỉnh đã chạy với sanitizer **(S12, S32–S35, S41–S44)**.

**Trước khi bắt đầu** — [[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|Đệ quy và Danh sách liên kết đệ quy]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và Giải thuật]] (trường hợp cơ sở của đệ quy, khung ngăn xếp lời gọi và truyền con trỏ nút bằng tham chiếu `Node*&` để cập nhật liên kết).

## 1. Vì sao cần cây? Giải bài toán giằng co của ADT Table

*Lý thuyết — S1–S3, S14, S38*

### 1.1 So sánh bảng tuyến tính, bảng băm và cây

Kiểu dữ liệu trừu tượng **Table** (hay từ điển) lưu các bản ghi được đánh chỉ mục theo khóa tìm kiếm và cần hỗ trợ `insert`, `remove`, `retrieve` cùng `display` theo thứ tự khóa. Mỗi cấu trúc tuyến tính hoặc băm chỉ tối ưu được một phần bài toán:

| Cấu trúc | Tìm kiếm (`retrieve`) | Chèn / Xóa (khi biết vị trí) | Duyệt có thứ tự (`display`) | Hạn chế chính |
| --- | --- | --- | --- | --- |
| Mảng chưa sắp xếp | $O(N)$ | $O(1)$ thêm cuối / $O(N)$ dịch | $O(N \log N)$ (phải sắp trước) | Tra cứu chậm và xuất sắp xếp chậm |
| Danh sách liên kết chưa sắp | $O(N)$ | $O(1)$ đổi liên kết | $O(N \log N)$ (phải sắp) | Không truy cập ngẫu nhiên được điểm giữa |
| Mảng đã sắp xếp | $O(\log N)$ tìm nhị phân | $O(N)$ dịch phần tử | $O(N)$ quét tuần tự | Phải dịch vùng nhớ liên tiếp khi cập nhật |
| Bảng băm | $O(1)$ kỳ vọng | $O(1)$ kỳ vọng | $O(N \log N)$ (bucket không thứ tự) | Phá vỡ thứ tự khóa **(S2)** |
| BST cân bằng | $O(\log N)$ | $O(\log N)$ nối con trỏ | $O(N)$ duyệt trung tự | Cần giữ cân bằng để tránh suy biến $O(N)$ **(S3, S14)** |

Cũng cần lưu ý nhận xét thực dụng ở **(S38)**: khi $N$ rất nhỏ (chẳng hạn vài chục phần tử), một mảng sắp xếp hoặc danh sách liên kết đơn giản thường nhanh hơn và dễ bảo trì hơn BST vì tránh được chi phí con trỏ và cài đặt phức tạp. Cây thực sự phát huy giá trị khi $N$ lớn và vừa có cập nhật động vừa cần truy vấn theo thứ tự.

<details>
<summary>Tự kiểm tra — Vì sao ta không thể chạy tìm kiếm nhị phân trực tiếp trên danh sách liên kết đơn đã sắp thứ tự?</summary>

Tìm kiếm nhị phân đòi hỏi nhảy trực tiếp tới chỉ số $\lfloor (\text{low} + \text{high}) / 2 \rfloor$ trong thời gian $O(1)$ ở mỗi bước. Danh sách liên kết chỉ lưu con trỏ tới nút kế tiếp, nên muốn đi tới nút giữa phải duyệt tuần tự mất $\Theta(N)$ bước con trỏ, kéo tổng thời gian tìm kiếm về lại $\Theta(N)$ **(S3)**. BST khôi phục khả năng phân đôi $O(\log N)$ bằng cách lưu trực tiếp hai con trỏ nhánh `left` và `right`.

</details>

## 2. Thuật ngữ cây, quy ước chiều cao và các dạng cây nhị phân

*Lý thuyết — S4–S9, S15–S20*

### 2.1 Từ vựng cốt lõi về cây

Một **cây (tree)** biểu diễn quan hệ phân cấp cha–con giữa các **nút (node)** nối với nhau bằng các **cạnh có hướng (directed edge)** **(S4)**. Nếu có cạnh có hướng từ nút $A$ tới nút $B$ thì $A$ là **cha (parent)** của $B$ và $B$ là **con (child)** của $A$. Khác với đồ thị tổng quát, mỗi nút trong cây có **tối đa một nút cha** **(S5)**, bảo đảm không có chu trình hay nhiều đường đi từ trên xuống.

- **Gốc (root)**: nút duy nhất không có cha **(S5–S6)**.
- **Lá (leaf)**: nút không có con nào **(S6)**. (Nút có ít nhất một con gọi là *nút trong*.)
- **Anh chị em (siblings)**: các nút có chung một nút cha **(S5–S6)**.
- **Tổ tiên (ancestor) của $n$**: mọi nút nằm trên đường đi duy nhất từ gốc đến $n$ **(S6)**.
- **Hậu duệ (descendant) của $n$**: mọi nút nằm trên một đường đi hướng xuống từ $n$ tới lá **(S7)**.
- **Cây rỗng (empty tree)**: cây không chứa nút nào (`root == nullptr`) **(S7)**.
- **Cây con (subtree)**: với cây tổng quát, cây con của $n$ là cây gồm một nút con của $n$ cùng toàn bộ hậu duệ của con đó **(S7)**; khi viết thuật toán đệ quy trên cây nhị phân, bản thân nút $u$ cùng toàn bộ hậu duệ của nó cũng được gọi là cây con có gốc tại $u$ **(S9)**.
- **Cây nhị phân (binary tree)**: cây mà mỗi nút có tối đa hai con, phân biệt thành **con trái (left child)** (gốc của cây con trái) và **con phải (right child)** (gốc của cây con phải) **(S8–S9)**.

> [!note] Supplementary — Tổ tiên/hậu duệ có tính chính nút đó hay không?
> Một số tài liệu coi mỗi nút cũng là tổ tiên và hậu duệ của chính nó (theo nghĩa phản xạ), trong khi số khác loại trừ chính $n$ (*tổ tiên thực sự* / *hậu duệ thực sự*). Cách diễn đạt theo đường đi ở **(S6–S7)** bao gồm cả hai đầu mút trừ khi nêu rõ chữ "thực sự" (*proper*). Khi làm bài đếm số tổ tiên, hãy nói rõ quy ước có tính $n$ hay không.

### 2.2 Tầng (level) và chiều cao (height): đếm nút hay đếm cạnh

Cây cao bao nhiêu? Theo trực giác, ta có thể đếm số cạnh từ gốc tới lá xa nhất, hoặc đếm số nút trên đường đi đó **(S15–S16)**. Để các hàm đệ quy viết ra gọn gàng nhất, bài giảng dùng **quy ước đếm nút bắt đầu từ 1** **(S7, S17)**:

1. Nếu cây rỗng, **chiều cao (height)** bằng $0$.
2. Nút **gốc** nằm ở **tầng (level)** $1$.
3. Mọi nút khác gốc có $\text{level}(u) = \text{level}(\text{parent}(u)) + 1$.
4. **Chiều cao** của cây khác rỗng bằng tầng lớn nhất trong tất cả các nút — tương đương **số nút** trên đường đi dài nhất từ gốc tới một lá.

Viết dưới dạng đệ quy cho cây nhị phân $T$ có cây con trái $T_L$ và cây con phải $T_R$:

$$
h(T) = \begin{cases} 0 & \text{if } T = \emptyset \\ 1 + \max\bigl(h(T_L),\, h(T_R)\bigr) & \text{otherwise} \end{cases}
$$

Ta thấy ngay vì sao quy ước này cho mã nguồn rất sạch: trường hợp cơ sở trả về `0`, và cây chỉ gồm 1 nút trả về $1 + \max(0, 0) = 1$, khớp đúng với tầng 1 của gốc.

> [!note] Supplementary — Đối chiếu quy ước đếm nút (bắt đầu từ 1) và đếm cạnh (bắt đầu từ 0)
> Nhiều giáo trình thuật toán (như Cormen và cộng sự — CLRS) định nghĩa chiều cao bằng **số cạnh**: cây rỗng có chiều cao $-1$, cây một nút có chiều cao $0$, và mỗi bước xuống thêm $1$. Các slide **(S16–S17)** chỉ rõ đúng điểm khác biệt này: hai cây ví dụ có chiều cao đếm cạnh là $2$ và $4$ sẽ có chiều cao đếm nút lần lượt là $3$ và $5$. Luôn kiểm tra đề bài dùng quy ước nào: $\text{height}_{\text{nodes}} = \text{height}_{\text{edges}} + 1$. Trong toàn bộ ghi chú này, `height` dùng quy ước đếm nút bắt đầu từ 1 của bài giảng trừ khi ghi rõ đếm cạnh.

<details>
<summary>Tự kiểm tra — Theo quy ước đếm nút bắt đầu từ 1 của bài giảng, tầng của nút sâu nhất và chiều cao của một chuỗi gồm 5 nút là bao nhiêu?</summary>

Nút gốc ở tầng 1, con của nó ở tầng 2, cứ tiếp tục đến lá ở tầng 5. Do đó tầng lớn nhất là **5**, và chiều cao đếm nút của cây là **5** (còn nếu đếm cạnh thì chiều cao là $5 - 1 = 4$).

</details>

### 2.3 Cây nhị phân đầy, hoàn chỉnh, cân bằng và lệch

Cùng một số lượng nút $N$, cây nhị phân có thể mang những hình dạng rất khác nhau **(S15)**, từ đó quyết định trực tiếp tốc độ tìm kiếm:

- **Cây nhị phân đầy (full binary tree)** **(S8, S18)**: với chiều cao $h$ (đếm nút), mọi lá đều nằm ở tầng $h$, và mọi nút ở tầng $< h$ đều có đủ $2$ con. Mỗi tầng $k \in \{1, \dots, h\}$ chứa kín $2^{k-1}$ nút, nên tổng số nút là:

$$
N_{\text{full}}(h) = \sum_{k=1}^{h} 2^{k-1} = 2^h - 1
$$

- **Cây nhị phân hoàn chỉnh (complete binary tree)** **(S19–S20)**: đầy từ tầng $1$ đến hết tầng $h - 1$, còn ở tầng cuối $h$ các nút được điền liên tiếp từ **trái sang phải** không chừa khoảng trống. Mọi cây nhị phân đầy đều là cây hoàn chỉnh, nhưng cây hoàn chỉnh không nhất thiết là cây đầy **(S20)**.
- **Cây nhị phân cân bằng (balanced binary tree)**: về mặt trực giác, hai cây con trái và phải tại mỗi nút có chiều cao xấp xỉ nhau sao cho tổng chiều cao giữ ở mức $h = \Theta(\log N)$ (cụ thể, trong cây cân bằng chiều cao AVL học sau này, $|h(T_L) - h(T_R)| \le 1$ tại mọi nút).
- **Cây lệch / suy biến (skewed / degenerate binary tree)**: mỗi nút chỉ có tối đa một con, tạo thành chuỗi thẳng đứng có chiều cao $h = N$.

```mermaid
flowchart TD
    subgraph Full["Full Binary Tree (h=3, N=7)"]
        F1((A)) --> F2((B))
        F1 --> F3((C))
        F2 --> F4((D))
        F2 --> F5((E))
        F3 --> F6((F))
        F3 --> F7((G))
    end

    subgraph Complete["Complete Binary Tree (h=4, N=10)"]
        C1((1)) --> C2((2))
        C1 --> C3((3))
        C2 --> C4((4))
        C2 --> C5((5))
        C3 --> C6((6))
        C3 --> C7((7))
        C4 --> C8((8))
        C4 --> C9((9))
        C5 --> C10((10))
    end

    subgraph Skewed["Right-Skewed Tree (h=4, N=4)"]
        S1((10)) --> S2((20))
        S2 --> S3((30))
        S3 --> S4((40))
    end
```

*Cách đọc sơ đồ*: Bên trái — cả bốn lá (`D, E, F, G`) nằm ở tầng 3 và tầng 1–2 đều đủ 2 con, nên vừa **full** vừa **complete**. Ở giữa — tầng 1–3 đầy (7 nút), tầng 4 điền từ trái sang phải (`8, 9, 10`), nên là **complete** nhưng không full. Bên phải — mỗi nút chỉ có con phải, làm chiều cao phình thành $h = N = 4$.

> [!note] Supplementary — Thuật ngữ "Full" và "Perfect" trong các sách khác
> Ngoài giáo trình của bài giảng này, nhiều tác giả như Weiss hay CLRS gọi cây đầy kín mọi tầng ($N = 2^h - 1$) là **cây nhị phân hoàn hảo (perfect binary tree)**, còn **full** (hoặc *strictly binary*) dùng cho cây mà mọi nút có $0$ hoặc $2$ con bất kể độ sâu của lá. Trong truyền thống sách dùng cho môn học (Carrano & Henry / Dale), "full" nghĩa là mọi lá cùng ở tầng $h$ và các nút phía trên có đủ 2 con **(S18)**. Nhận biết hai quy ước tên gọi giúp bạn không bị rối khi đọc tài liệu tham khảo bên ngoài.

## 3. Biểu diễn cây trong bộ nhớ

*Lý thuyết — S21–S27*

### 3.1 Nút cây nhị phân dùng con trỏ và cách tổ chức dữ liệu

Cách cài đặt động tiêu chuẩn liên kết các nút cấp phát trên heap qua hai con trỏ `left_child` và `right_child` **(S21, S27)**:

```cpp
struct Node {
    Data value;
    Node* left_child;
    Node* right_child;
};
```

Lớp `BinaryTree` đóng gói con trỏ `Node* root` ở phạm vi `private`, khởi tạo bằng `nullptr` khi cây rỗng **(S25–S26)**. Tùy theo cách chia sẻ hoặc gom nhóm bản ghi, **(S22–S24)** chỉ ra ba biến thể trường dữ liệu bên trong `Node`:

| Trường dữ liệu trong `Node` | Khi nào nên chọn | Nguồn |
| --- | --- | --- |
| `Data value;` | Mỗi khóa ứng với một bản ghi độc lập do cây sở hữu trực tiếp. | **(S21)** |
| `Data* ptr_value;` | Nhiều cây khác nhau (ví dụ một cây theo tên, một cây theo mã số) cùng trỏ tới chung tập bản ghi mà không nhân bản dữ liệu. | **(S22)** |
| `LLLNode* head;` hoặc `Data** array;` | Mỗi khóa tìm kiếm ánh xạ tới một tập các phần tử trùng khóa hoặc cùng nhóm; chọn danh sách liên kết khi kích thước thay đổi linh hoạt hoặc mảng khi cần truy cập theo chỉ số gọn nhẹ. | **(S23–S24)** |

### 3.2 Cây tổng quát và biểu diễn cây nhị phân bằng mảng

Không phải cây nào cũng chỉ có tối đa hai con ở mỗi nút. Với **cây tổng quát** (chẳng hạn sơ đồ tổ chức công ty nơi một giám đốc quản lý từ 3 bộ phận trở lên), cặp `left`/`right` cố định không thể chứa trực tiếp số lượng con tùy ý. Có hai cách biểu diễn chuẩn:

1. **Danh sách con liên kết (hoặc vector con động)**: mỗi nút giữ một con trỏ tới danh sách liên kết (hoặc `std::vector<Node*>`) các nút con của nó.
2. **Mã hóa nhị phân con đầu – em kế (first-child / next-sibling)**: mỗi nút chỉ lưu đúng hai con trỏ — `first_child` trỏ tới người con đầu tiên bên trái, và `next_sibling` trỏ tới anh chị em kế tiếp cùng cha — giúp biến mọi cây tổng quát thành dạng cấu trúc hai con trỏ mà không lãng phí ô trống.

Ngược lại, một **cây nhị phân** cũng có thể lưu trong một **mảng** liên tiếp **(S21)** mà không cần bất kỳ con trỏ `left`/`right` nào, nhờ công thức chỉ số:

- **Đánh chỉ số từ 0** (gốc ở vị trí `0`): với nút ở chỉ số $i$, con trái ở $2i + 1$, con phải ở $2i + 2$, và cha (khi $i > 0$) ở $\lfloor (i - 1) / 2 \rfloor$.
- **Đánh chỉ số từ 1** (gốc ở vị trí `1`, bỏ trống `0`): với nút ở chỉ số $i$, con trái ở $2i$, con phải ở $2i + 1$, và cha (khi $i > 1$) ở $\lfloor i / 2 \rfloor$.

Vì sao BST hầu như luôn dùng con trỏ thay vì mảng? Trong cây nhị phân **hoàn chỉnh** có $N$ nút, mọi ô từ `0` tới $N - 1$ đều được lấp kín — không lãng phí bộ nhớ, rất lý tưởng cho binary heap. Nhưng trong BST tổng quát, dữ liệu đến theo thứ tự lệch có thể kéo dài $N$ nút thành chiều cao $h = N$. Khi đó trong mảng đánh số từ 0, chuỗi lệch phải nhảy qua các chỉ số $0 \to 2 \to 6 \to 14 \to \dots \to 2^N - 2$, đòi hỏi mảng kích thước tới **$2^N - 1$** ô chỉ để lưu $N$ nút! Với $N = 30$, mảng sẽ phải cấp phát hơn một tỷ ô cho đúng 30 phần tử.

<details>
<summary>Tự kiểm tra — Trong mảng đánh chỉ số từ 0, hai con của nút ở chỉ số 4 nằm ở đâu, và điều gì xảy ra nếu cây là một chuỗi lệch phải gồm 5 nút?</summary>

Với $i = 4$, con trái nằm ở $2(4) + 1 = 9$ và con phải nằm ở $2(4) + 2 = 10$. Với chuỗi lệch phải 5 nút, các nút nằm tại các chỉ số $0, 2, 6, 14, 30$, buộc mảng phải dài ít nhất $2^5 - 1 = 31$ phần tử dù chỉ có 5 nút thực (lãng phí 26 ô trống).

</details>

## 4. Duyệt cây nhị phân: tiền tự, trung tự và hậu tự

*Lý thuyết — S28–S37*

### 4.1 Ba thứ tự duyệt đệ quy và vì sao đệ quy phù hợp với cây

Vì sao các bài trước cảnh báo tránh dùng đệ quy cho danh sách liên kết dài, nhưng sang cây lại khuyến khích đệ quy **(S28)**? Một danh sách liên kết $N$ nút có độ sâu $N$, nên duyệt đệ quy tạo $N$ khung ngăn xếp và dễ tràn stack khi $N$ lớn. Ngược lại, một cây nhị phân cân bằng hợp lý gồm $N$ nút chỉ có chiều cao $O(\log N)$: ngay cả với $N = 1{,}000{,}000$ nút, cây cân bằng chỉ sâu khoảng $20$ tầng, tức chỉ dùng khoảng $20$ khung gọi hàm trên stack. (Tuy nhiên, nếu BST suy biến thành chuỗi lệch chiều cao $N$, độ sâu đệ quy lại trở về $O(N)$.)

Vì mọi cây nhị phân khác rỗng gồm **Nút gốc** ($N$), **Cây con trái** ($L$) và **Cây con phải** ($R$) **(S29–S31)**, có ba thứ tự tự nhiên để xử lý nút hiện tại so với hai cây con của nó:

| Phép duyệt | Thứ tự | Quy tắc đệ quy (khi `cur != nullptr`) | Ứng dụng tiêu biểu |
| --- | --- | --- | --- |
| **Tiền tự (Preorder)** | `NLR` | Xử lý `cur` $\to$ Duyệt `left` $\to$ Duyệt `right` | **Sao chép / tuần tự hóa cây**: chèn lại các khóa theo thứ tự tiền tự sẽ tái tạo đúng nguyên hình dạng cây ban đầu **(S30, S44)** |
| **Trung tự (Inorder)** | `LNR` | Duyệt `left` $\to$ Xử lý `cur` $\to$ Duyệt `right` | **Xuất BST theo thứ tự tăng dần**: sinh ra toàn bộ khóa đã sắp xếp **(S33–S34)** |
| **Hậu tự (Postorder)** | `LRN` | Duyệt `left` $\to$ Duyệt `right` $\to$ Xử lý `cur` | **Hủy cây an toàn**: giải phóng các nút con trước rồi mới xóa nút cha (`delete cur`) **(S35)** |

Slide **(S37)** đặt một câu hỏi C++ rất đắt giá: *vì sao hàm `inorder_print(Node* root)` truyền `root` theo giá trị (by value) chứ không truyền theo tham chiếu (`Node*& root`)?* Bởi phép duyệt chỉ đọc cây! Truyền theo giá trị giúp mỗi lời gọi đệ quy giữ một bản sao cục bộ của con trỏ, nên bước sang `root->left_child` không bao giờ làm thay đổi con trỏ `root` của bên gọi. (Ngược lại, các hàm làm biến đổi cấu trúc như `insert` và `destroy` *bắt buộc* dùng `Node*&` để phép gán `cur = new Node(...)` hay `cur = nullptr` cập nhật trực tiếp con trỏ `left`/`right` của nút cha.)

### 4.2 Theo dõi từng bước hai ví dụ trong bài giảng

Ta hãy duyệt đủ cả ba thứ tự trên hai BST cụ thể trong bài giảng: **BST chữ cái** 5 nút **(S12)** và **BST số** 10 nút **(S32, S34, S35)**.

```mermaid
flowchart TD
    subgraph Alpha["Alphabetical BST (S12)"]
        A1["Smith"] --> A2["Davies"]
        A1 --> A3["Taylor"]
        A2 --> A4["Barnes"]
        A2 --> A5["Montgomery"]
    end

    subgraph Num["Numeric BST (S32)"]
        N60((60)) --> N20((20))
        N60 --> N70((70))
        N20 --> N10((10))
        N20 --> N40((40))
        N10 --> N5((5))
        N10 --> N15((15))
        N40 --> N30((30))
        N70 --> N65((65))
        N70 --> N85((85))
    end
```

*Cách đọc sơ đồ*: Trong cả hai cây, nhánh trái luôn chứa khóa nhỏ hơn và nhánh phải chứa khóa lớn hơn. Lưu ý ở cây số, nút `40` chỉ có con trái (`30`) và không có con phải.

> [!example] Ví dụ minh họa — Duyệt BST chữ cái (S12) và BST số (S32–S35)
> **1. BST chữ cái (`Smith`, `Davies`, `Taylor`, `Barnes`, `Montgomery`)**
> - **Tiền tự (`NLR`)**: Bắt đầu ở `Smith` (in `Smith`) $\to$ rẽ trái sang `Davies` (in `Davies`) $\to$ rẽ trái sang `Barnes` (in `Barnes`, hai con đều rỗng) $\to$ quay lại `Davies`, rẽ phải sang `Montgomery` (in `Montgomery`) $\to$ quay lại `Smith`, rẽ phải sang `Taylor` (in `Taylor`).
>   Kết quả: `Smith, Davies, Barnes, Montgomery, Taylor`.
> - **Trung tự (`LNR`)**: Đi hết sang trái tới `Barnes` (in `Barnes`) $\to$ quay về `Davies` (in `Davies`) $\to$ rẽ phải sang `Montgomery` (in `Montgomery`) $\to$ quay về `Smith` (in `Smith`) $\to$ rẽ phải sang `Taylor` (in `Taylor`).
>   Kết quả: `Barnes, Davies, Montgomery, Smith, Taylor` (đúng thứ tự bảng chữ cái!).
> - **Hậu tự (`LRN`)**: Từ `Smith`, duyệt xong toàn bộ nhánh trái của `Davies`: `Barnes`, rồi `Montgomery`, rồi mới in `Davies` $\to$ duyệt nhánh phải `Taylor` $\to$ cuối cùng mới xử lý `Smith`.
>   Kết quả: `Barnes, Montgomery, Davies, Taylor, Smith`.
>
> **2. BST số (gốc `60`)**
> - **Tiền tự (`NLR`)**: `60, 20, 10, 5, 15, 40, 30, 70, 65, 85` **(S32)**
> - **Trung tự (`LNR`)**: `5, 10, 15, 20, 30, 40, 60, 65, 70, 85` **(S34)**
> - **Hậu tự (`LRN`)**: `5, 15, 10, 30, 40, 20, 65, 85, 70, 60` **(S35)**

Mẹo kiểm tra nhanh khi giải tay: trong duyệt **tiền tự**, gốc cây luôn đứng **đầu tiên** (`Smith` hoặc `60`), còn trong duyệt **hậu tự**, gốc cây luôn đứng **cuối cùng** (`Smith` hoặc `60`).

<details>
<summary>Tự kiểm tra — Phép duyệt trung tự in ra gì trên một cây nhị phân KHÔNG phải BST, và làm sao viết hàm duyệt trung tự không dùng đệ quy?</summary>

Duyệt trung tự (`LNR`) chạy được trên **mọi** cây nhị phân chứ không riêng BST — nó chỉ đơn thuần thăm nhánh trái, nút hiện tại rồi nhánh phải. Tuy nhiên, kết quả chỉ **được sắp xếp tăng dần** khi và chỉ khi cây thỏa bất biến thứ tự BST.

Để viết duyệt trung tự không đệ quy **(S37)**, ta dùng một `std::stack<Node*>` tường minh: đẩy các nút vào stack trong khi đi liên tục sang trái (`cur = cur->left_child`) đến khi gặp `nullptr`, lấy phần tử đỉnh stack ra xử lý, rồi chuyển sang `cur = popped->right_child`, lặp lại khi `cur != nullptr` hoặc stack chưa rỗng.

</details>

## 5. Cây tìm kiếm nhị phân (BST): bất biến, các thao tác và độ nhạy với thứ tự chèn

*Lý thuyết — S10–S14, S39–S44*

### 5.1 Bất biến thứ tự BST và các phản ví dụ

**Cây tìm kiếm nhị phân (BST)** là cây nhị phân mà khóa tại **mọi** nút $n$ thỏa mãn **bất biến BST** **(S10, S39)**:

- Mọi khóa trong **toàn bộ cây con trái** của $n$ đều nhỏ hơn hẳn khóa của $n$.
- Mọi khóa trong **toàn bộ cây con phải** của $n$ đều lớn hơn hẳn khóa của $n$.
- Cả hai cây con trái và phải đều là các BST.

Vậy còn khóa trùng nhau thì sao? Một cài đặt BST phải chọn dứt khoát một chính sách:
1. **Khóa duy nhất**: từ chối chèn khóa trùng (trả về `false`), hoặc cập nhật giá trị ở nút cũ.
2. **Gom nhóm bản ghi**: giữ khóa duy nhất tại nút BST và gắn danh sách liên kết hoặc mảng các bản ghi trùng khóa ngay tại nút đó **(S23–S24)**.
3. **Quy ước rẽ nhánh nhất quán** (ví dụ khóa bằng luôn đi sang phải). Tuyệt đối không chèn trùng tùy tiện, nếu không `retrieve` sẽ bỏ sót dữ liệu.

Slide **(S13)** đối chiếu BST chữ cái với một sơ đồ tổ chức công ty gắn nhãn **NOT a Binary Search Tree**:

```mermaid
flowchart TD
    P["President"] --> F["VP Finance"]
    P --> O["VP Operations"]
    P --> S["VP Sales"]
    O --> E["Director Eng"]
    O --> M["Director of Manuf."]
    S --> FS["Field Sales"]
    S --> MK["Marketing"]
    S --> PR["Public Relations"]
```

*Vì sao sơ đồ tổ chức này không phải BST*: Thứ nhất, nó **thậm chí không phải cây nhị phân** — cả `President` lẫn `VP Sales` đều có tới **3 nút con** ($> 2$). Thứ hai, các nhãn được xếp theo cấp bậc quản lý chứ **không** tuân theo bất biến so sánh khóa giữa cây con trái và phải (`VP Finance`, `VP Operations` và `VP Sales` không phân chia trái/phải theo thứ tự từ điển so với `President`).

Cũng cần cảnh giác với một bẫy tinh vi hơn: chỉ kiểm tra cha–con trực tiếp là **chưa đủ**. Giả sử gốc `20` có con trái `10`, và `10` có con phải `25`. Xét cục bộ thì $10 < 20$ và $25 > 10$ đều hợp lý, nhưng `25` lại nằm trong cây con **trái** của `20` dù $25 > 20$! Khi tìm `25` từ gốc `20`, thuật toán thấy $25 > 20$ nên rẽ phải và kết luận sai rằng `25` không tồn tại.

### 5.2 Tìm kiếm đệ quy (`retrieve`), chèn (`insert`), chiều cao (`height`) và hủy (`destroy`)

Mọi thuật toán BST cơ bản đều tuân theo cùng một khung đệ quy: xử lý trường hợp cơ sở `nullptr`, so sánh `k` với `cur->key`, rồi gọi đệ quy vào tối đa **một** nhánh (với `search`/`insert`) hoặc **cả hai** nhánh (với `height`/`destroy`).

- **`retrieve(cur, k, out)`** **(S41–S42)**: Nếu `!cur`, khóa không tồn tại (`return false`). Nếu `k == cur->key`, chép dữ liệu vào `out` và trả về `true`. Nếu `k < cur->key`, đệ quy sang trái; ngược lại đệ quy sang phải. Vì mỗi bước loại bỏ trọn vẹn một cây con, phép tìm kiếm xét tối đa $h$ nút, đạt thời gian $O(h)$ ($O(\log N)$ khi cân bằng, $O(N)$ khi lệch).
- **`insert(cur, k, v)`** **(S44)**: Truyền `Node*& cur` theo tham chiếu. Đi sang trái hoặc phải đến khi gặp vị trí lá `nullptr`, rồi cấp phát `cur = new Node(k, v)`. Vì `cur` tham chiếu trực tiếp tới con trỏ `left` hoặc `right` của nút cha (hoặc chính `root` khi cây rỗng), nút mới tự động gắn vào cây mà không cần con trỏ cha đặc biệt.
- **`height(cur)`** **(S17)**: Trả về `0` nếu `!cur`, ngược lại trả về `1 + std::max(height(cur->left), height(cur->right))`. Thăm mỗi nút đúng một lần nên tốn thời gian $\Theta(N)$.
- **`destroy(cur)`** **(S35)**: Bắt buộc dùng **hậu tự** (`destroy(cur->left); destroy(cur->right); delete cur; cur = nullptr;`). Nếu xóa `cur` *trước* khi đệ quy (tiền tự), lời gọi truy cập `cur->left` và `cur->right` sau đó sẽ đọc vùng nhớ đã giải phóng (lỗi *use-after-free*).

> [!note] Supplementary — Chuẩn hóa mã giả trong các slide (S41–S42)
> Ở slide **(S42)**, lời gọi đệ quy viết `retrieve(root->left_child, k, data)` trong đó `data` là tên kiểu dữ liệu thay vì tên tham số đầu ra `value`. Trong bản C++17 ở Mục 6, ta truyền nhất quán biến tham chiếu đầu ra `out`, nhận khóa qua `const Key&` và dùng phép so sánh `<` chặt để áp dụng được cho mọi kiểu khóa.

### 5.3 Vì sao thứ tự chèn quyết định hình dạng BST

Khác với cây tự cân bằng, BST thường không bao giờ xoay hay sắp xếp lại các nút cũ: mỗi khóa mới chèn vào luôn trở thành một **nút lá mới** tại đúng liên kết rỗng nơi phép tìm kiếm dừng lại. Hệ quả là **cùng một tập khóa** nhưng thứ tự xuất hiện khác nhau sẽ cho ra chiều cao hoàn toàn khác:

- Chèn theo thứ tự `60, 20, 70, 10, 40, 65, 85, 5, 15, 30` đặt giá trị gần trung vị `60` làm gốc và chia đều khóa thành cây có **chiều cao 4**.
- Chèn đúng 10 khóa đó theo **thứ tự đã sắp xếp** (`5, 10, 15, 20, 30, 40, 60, 65, 70, 85`) đẩy mọi nút mới xuống nhánh phải ngoài cùng, tạo thành **chuỗi lệch phải có chiều cao 10**!

Trong một BST suy biến gồm $N$ nút, `retrieve`, `insert` và `remove` đều tụt xuống $O(N)$ — không nhanh hơn danh sách liên kết tuyến tính mà lại tốn hai con trỏ mỗi nút. Chính sự nhạy cảm này là động lực dẫn tới các trường hợp xóa nút BST và cây cân bằng **2-3** ở bài học tiếp theo.

<details>
<summary>Tự kiểm tra — Điều gì xảy ra nếu ta chèn các khóa của một BST vào một BST rỗng theo thứ tự tiền tự (preorder) của nó, so với chèn theo thứ tự trung tự (inorder)?</summary>

Chèn theo **tiền tự** (`60, 20, 10, ...`) đưa gốc của từng cây con vào trước các con của nó, nên tái tạo lại **đúng nguyên hình dạng cây ban đầu** **(S44)**. Ngược lại, chèn theo **trung tự** (`5, 10, 15, ...`) nạp dữ liệu theo thứ tự đã sắp xếp, phá hủy cấu trúc cân bằng ban đầu và làm BST suy biến thành chuỗi lệch tối đa có chiều cao $N$.

</details>

## 6. Chương trình minh họa C++17 hoàn chỉnh

*Thực hành — Ví dụ trong bài giảng (S12, S32–S35) và bài tập (S41–S44)*

Chương trình C++17 độc lập dưới đây cài đặt `BinarySearchTree<Key, Value>` với `insert` đệ quy (`Node*&`), `retrieve` (`Node*`), `height` đếm nút bắt đầu từ 1, cả ba phép duyệt và `destroy` hậu tự trong hàm hủy. Chương trình kiểm thử trên cả hai bộ dữ liệu bài giảng (`Smith/Davies/Taylor/Barnes/Montgomery` và cây số 10 nút) cùng cây suy biến khi chèn tăng dần.

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

template <typename Key, typename Value>
class BinarySearchTree {
private:
    struct Node {
        Key key;
        Value value;
        Node* left;
        Node* right;

        Node(const Key& k, const Value& v)
            : key(k), value(v), left(nullptr), right(nullptr) {}
    };

    Node* root = nullptr;

    // Pass root by reference so modifying root updates the caller's pointer.
    bool insert(Node*& cur, const Key& k, const Value& v) {
        if (!cur) {
            cur = new Node(k, v);
            return true;
        }
        if (k < cur->key) {
            return insert(cur->left, k, v);
        }
        if (cur->key < k) {
            return insert(cur->right, k, v);
        }
        // Policy: reject duplicate keys to keep keys unique.
        return false;
    }

    // Pass root by value for read-only search.
    bool retrieve(Node* cur, const Key& k, Value& out) const {
        if (!cur) {
            return false;
        }
        if (k == cur->key) {
            out = cur->value;
            return true;
        }
        if (k < cur->key) {
            return retrieve(cur->left, k, out);
        }
        return retrieve(cur->right, k, out);
    }

    // 1-based node-count height: empty tree = 0, single node = 1.
    int height(Node* cur) const {
        if (!cur) {
            return 0;
        }
        return 1 + std::max(height(cur->left), height(cur->right));
    }

    // Preorder (NLR): visit node, then left, then right.
    void preorder(Node* cur, std::vector<Key>& out) const {
        if (!cur) {
            return;
        }
        out.push_back(cur->key);
        preorder(cur->left, out);
        preorder(cur->right, out);
    }

    // Inorder (LNR): left, then visit node, then right (sorted for BST).
    void inorder(Node* cur, std::vector<Key>& out) const {
        if (!cur) {
            return;
        }
        inorder(cur->left, out);
        out.push_back(cur->key);
        inorder(cur->right, out);
    }

    // Postorder (LRN): left, then right, then visit node.
    void postorder(Node* cur, std::vector<Key>& out) const {
        if (!cur) {
            return;
        }
        postorder(cur->left, out);
        postorder(cur->right, out);
        out.push_back(cur->key);
    }

    // Postorder destruction: children must be deleted before the parent.
    void destroy(Node*& cur) {
        if (!cur) {
            return;
        }
        destroy(cur->left);
        destroy(cur->right);
        delete cur;
        cur = nullptr;
    }

public:
    BinarySearchTree() = default;
    BinarySearchTree(const BinarySearchTree&) = delete;
    BinarySearchTree& operator=(const BinarySearchTree&) = delete;

    ~BinarySearchTree() {
        destroy(root);
    }

    bool insert(const Key& k, const Value& v) {
        return insert(root, k, v);
    }

    bool retrieve(const Key& k, Value& out) const {
        return retrieve(root, k, out);
    }

    int height() const {
        return height(root);
    }

    std::vector<Key> preorder() const {
        std::vector<Key> out;
        preorder(root, out);
        return out;
    }

    std::vector<Key> inorder() const {
        std::vector<Key> out;
        inorder(root, out);
        return out;
    }

    std::vector<Key> postorder() const {
        std::vector<Key> out;
        postorder(root, out);
        return out;
    }
};

template <typename T>
void print_seq(const std::string& label, const std::vector<T>& seq) {
    std::cout << label << ": ";
    for (std::size_t i = 0; i < seq.size(); ++i) {
        if (i > 0) {
            std::cout << ", ";
        }
        std::cout << seq[i];
    }
    std::cout << '\n';
}

int main() {
    // 1. Alphabetical BST from the lecture diagram
    BinarySearchTree<std::string, int> staff_bst;
    const std::vector<std::pair<std::string, int>> staff = {
        {"Smith", 101}, {"Davies", 102}, {"Taylor", 103},
        {"Barnes", 104}, {"Montgomery", 105}
    };
    for (const auto& [name, id] : staff) {
        staff_bst.insert(name, id);
    }

    std::cout << "=== Alphabetical BST ===\n";
    std::cout << "Height (node-count): " << staff_bst.height() << '\n';
    print_seq("Preorder (NLR) ", staff_bst.preorder());
    print_seq("Inorder  (LNR) ", staff_bst.inorder());
    print_seq("Postorder(LRN) ", staff_bst.postorder());

    int found_id = -1;
    std::cout << "Retrieve Montgomery: "
              << (staff_bst.retrieve("Montgomery", found_id)
                      ? "found id=" + std::to_string(found_id)
                      : "not found")
              << '\n';
    std::cout << "Retrieve Adams: "
              << (staff_bst.retrieve("Adams", found_id)
                      ? "found id=" + std::to_string(found_id)
                      : "not found")
              << '\n';

    // 2. Numeric BST from the traversal trace
    BinarySearchTree<int, std::string> num_bst;
    for (int x : {60, 20, 70, 10, 40, 65, 85, 5, 15, 30}) {
        num_bst.insert(x, "n" + std::to_string(x));
    }

    std::cout << "\n=== Numeric BST ===\n";
    std::cout << "Height (node-count): " << num_bst.height() << '\n';
    print_seq("Preorder (NLR) ", num_bst.preorder());
    print_seq("Inorder  (LNR) ", num_bst.inorder());
    print_seq("Postorder(LRN) ", num_bst.postorder());

    std::string val;
    std::cout << "Retrieve 30: "
              << (num_bst.retrieve(30, val) ? "found (" + val + ")" : "not found")
              << '\n';
    std::cout << "Retrieve 50: "
              << (num_bst.retrieve(50, val) ? "found (" + val + ")" : "not found")
              << '\n';

    // 3. Sorted insertion order -> degenerate right-skewed chain
    BinarySearchTree<int, std::string> skewed_bst;
    for (int x : {5, 10, 15, 20, 30, 40, 60, 65, 70, 85}) {
        skewed_bst.insert(x, "n" + std::to_string(x));
    }

    std::cout << "\n=== Sorted-Input Skewed BST ===\n";
    std::cout << "Height (node-count): " << skewed_bst.height() << '\n';
    return 0;
}
```

Biên dịch và chạy bằng `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` (không cảnh báo biên dịch, không rò rỉ bộ nhớ và không hành vi bất định):

```text
=== Alphabetical BST ===
Height (node-count): 3
Preorder (NLR) : Smith, Davies, Barnes, Montgomery, Taylor
Inorder  (LNR) : Barnes, Davies, Montgomery, Smith, Taylor
Postorder(LRN) : Barnes, Montgomery, Davies, Taylor, Smith
Retrieve Montgomery: found id=105
Retrieve Adams: not found

=== Numeric BST ===
Height (node-count): 4
Preorder (NLR) : 60, 20, 10, 5, 15, 40, 30, 70, 65, 85
Inorder  (LNR) : 5, 10, 15, 20, 30, 40, 60, 65, 70, 85
Postorder(LRN) : 5, 15, 10, 30, 40, 20, 65, 85, 70, 60
Retrieve 30: found (n30)
Retrieve 50: not found

=== Sorted-Input Skewed BST ===
Height (node-count): 10
```

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **Chỉ kiểm tra hai con trực tiếp khi xét tính chất BST** — Con trái nhỏ hơn và con phải lớn hơn là điều kiện cần chứ chưa đủ. Mọi khóa trong **toàn bộ** cây con trái phải nhỏ hơn nút hiện tại, và mọi khóa trong **toàn bộ** cây con phải phải lớn hơn nút hiện tại.
- **Nhầm cây nhị phân đầy (full) với cây nhị phân hoàn chỉnh (complete)** — Ở cây **full** (quy ước bài giảng), mọi lá đều ở tầng $h$ và mọi nút trong đều có 2 con ($N = 2^h - 1$). Ở cây **complete**, tầng $h$ có thể khuyết bên phải nhưng bắt buộc điền khít từ trái sang phải. Mọi cây full đều là complete, ngược lại thì không.
- **Lẫn lộn chiều cao đếm nút (bắt đầu từ 1) và chiều cao đếm cạnh (bắt đầu từ 0)** — Nói "chiều cao bằng 3" sẽ mơ hồ nếu không nêu quy ước. Theo đếm nút, cây rỗng là 0 và gốc ở tầng 1 (`h(nút) = h(cạnh) + 1`).
- **Truyền `Node*` theo giá trị trong `insert` hoặc `destroy`** — Truyền theo giá trị ở `insert` làm lệnh `new Node` chỉ ghi đè bản sao cục bộ rồi rò rỉ khi thoát hàm, khiến cây vẫn rỗng. Chỉ phép duyệt/tìm kiếm chỉ đọc mới truyền `Node*` theo giá trị; hàm thay đổi cây cần `Node*&`.
- **Xóa nút theo tiền tự thay vì hậu tự** — Gọi `delete cur;` trước khi đệ quy sang `cur->left` và `cur->right` gây lỗi đọc vùng nhớ đã giải phóng (*use-after-free*). Phải giải phóng hai cây con trước rồi mới xóa nút cha.
- **Mặc định mọi BST đều tìm kiếm trong $O(\log N)$** — BST có độ phức tạp $O(h)$ chứ không tự động là $O(\log N)$. Dữ liệu chèn theo thứ tự tăng/giảm dần tạo cây lệch với $h = N$, khiến tìm kiếm thành $O(N)$.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Vì sao dùng BST cho ADT Table? | Kết hợp cập nhật động (không dịch mảng) với tìm kiếm $O(h)$ và duyệt trung tự sắp xếp trong $O(N)$ | Bảng dữ liệu lớn vừa cần tra cứu nhanh vừa cần xuất theo thứ tự **(S2–S3, S38)** |
| Bài giảng định nghĩa chiều cao ra sao? | Tầng lớn nhất của các nút: rỗng = 0, gốc = tầng 1, $h = 1 + \max(h_L, h_R)$ | Dùng xuyên suốt loạt bài (trừ 1 để đổi sang chiều cao đếm cạnh) **(S17)** |
| Cây full và complete khác nhau thế nào? | Full: mọi lá ở tầng $h$, $N = 2^h - 1$; Complete: đầy tới $h-1$, tầng $h$ điền từ trái sang phải | Full $\implies$ Complete; cây complete lưu bằng mảng không chừa lỗ trống **(S18–S20)** |
| Phép duyệt nào dùng cho tác vụ nào? | Tiền tự (`NLR`) sao chép hình dạng; Trung tự (`LNR`) sắp xếp BST; Hậu tự (`LRN`) hủy cây an toàn | Mọi thuật toán đệ quy trên cây nhị phân **(S29–S35)** |
| Điều gì quyết định hiệu năng BST? | Bất biến (`left < node < right`) cho thao tác $O(h)$, trong đó $h$ phụ thuộc thứ tự chèn | Cân bằng: $h = O(\log N)$; đầu vào đã sắp: $h = N$ **(S10, S14, S44)** |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Root (Gốc) | Nút duy nhất trong cây không có nút cha (`root == nullptr` khi rỗng). |
| Leaf (Lá) | Nút không có nút con nào (`left == nullptr` và `right == nullptr`). |
| Subtree (Cây con) | Một nút con cùng toàn bộ hậu duệ của nó (hoặc bất kỳ nút nào cùng các hậu duệ của nó). |
| Height (Chiều cao đếm nút) | Số nút trên đường đi dài nhất từ gốc tới một lá (bằng 0 với cây rỗng). |
| Full binary tree (Cây nhị phân đầy) | Cây nhị phân có mọi lá nằm ở tầng $h$ và mọi nút ở tầng $< h$ đều có hai con. |
| Complete binary tree (Cây nhị phân hoàn chỉnh) | Cây nhị phân đầy tới hết tầng $h-1$ và tầng $h$ được điền liên tiếp từ trái sang phải. |
| Binary Search Tree (BST) | Cây nhị phân mà khóa tại mỗi nút lớn hơn mọi khóa bên cây con trái và nhỏ hơn mọi khóa bên cây con phải. |
| Preorder (`NLR`) | Phép duyệt thăm nút gốc trước rồi mới duyệt cây con trái và cây con phải. |
| Inorder (`LNR`) | Phép duyệt thăm cây con trái, rồi nút gốc, rồi cây con phải (cho thứ tự sắp xếp trên BST). |
| Postorder (`LRN`) | Phép duyệt thăm cả hai cây con trước rồi mới xử lý nút gốc (bắt buộc để hủy cây an toàn). |

## Câu hỏi ôn tập

1. Giải thích vì sao cả bảng băm lẫn mảng đã sắp xếp đều không đáp ứng đồng thời mọi thao tác của ADT Table khi $N$ lớn.
2. Phân biệt **ancestor** (tổ tiên), **descendant** (hậu duệ), **sibling** (anh chị em) và **subtree** (cây con) trên một nút cụ thể trong cây.
3. Một cây nhị phân **complete** có 12 nút. Chiều cao của nó theo quy ước đếm nút (bắt đầu từ 1) và quy ước đếm cạnh (bắt đầu từ 0) là bao nhiêu?
4. So sánh biểu diễn cây nhị phân bằng con trỏ và bằng mảng đánh chỉ số từ 0 trong hai trường hợp: (a) cây complete 1.000 nút và (b) chuỗi lệch phải 25 nút.
5. Hãy theo dõi thứ tự **tiền tự**, **trung tự** và **hậu tự** trên BST tạo bằng cách chèn lần lượt `40, 20, 60, 10, 30, 50, 70, 25`.
6. Cây nhị phân sau có phải BST hợp lệ không: gốc `50`, con trái `30` (có hai con `10` và `55`), con phải `70` (có hai con `60` và `80`)? Chỉ ra nút vi phạm bất biến và giải thích vì sao tìm kiếm `55` sẽ thất bại.
7. Một sinh viên viết `bool insert(Node* cur, int k)` (truyền theo giá trị) rồi thắc mắc vì sao cây vẫn rỗng sau khi gọi `insert(root, 42)`. Giải thích lỗi và nêu cách sửa.
8. Vì sao `destroy` bắt buộc phải dùng duyệt hậu tự trong khi sao chép một BST sang BST thứ hai có thể dùng duyệt tiền tự?
9. Chèn lần lượt `1, 2, 3, 4, 5, 6, 7` vào một BST rỗng sẽ tạo cây cao bao nhiêu? Hãy nêu một hoán vị của đúng 7 số này tạo ra một BST đầy có chiều cao 3.
10. Giả sử cần đánh chỉ mục hồ sơ `Employee` đồng thời theo `id` và theo `last_name` mà không muốn nhân bản các đối tượng `Employee` kích thước lớn trong bộ nhớ. Mỗi BST nên dùng thiết kế dữ liệu nào từ **(S22)** và vì sao?

<details>
<summary>Supplementary — đáp án gợi ý</summary>

1. Bảng băm tra cứu kỳ vọng $O(1)$ nhưng lưu khóa trong các bucket không có thứ tự nên xuất danh sách sắp xếp tốn $O(N \log N)$. Mảng đã sắp xếp tìm nhị phân trong $O(\log N)$ và in trong $O(N)$, nhưng chèn và xóa đòi hỏi dịch chuyển tới $N$ phần tử mất $\Theta(N)$.
2. Trong BST chữ cái (`Smith -> Davies, Taylor; Davies -> Barnes, Montgomery`): `Smith` và `Davies` là **ancestor** của `Barnes`; `Barnes` và `Montgomery` là **siblings** (chung cha `Davies`) và là **descendant** của `Smith`; **subtree** gốc `Davies` gồm `{Davies, Barnes, Montgomery}`.
3. Một cây complete chiều cao $h$ có từ $2^{h-1}$ đến $2^h - 1$ nút. Vì $2^3 = 8 \le 12 \le 15 = 2^4 - 1$, chiều cao đếm nút là **4** (và chiều cao đếm cạnh là $4 - 1 = 3$).
4. Với cây complete 1.000 nút, mảng 0-based dùng đúng 1.000 ô liên tiếp, không lãng phí ô nào và không tốn bộ nhớ cho con trỏ con. Với chuỗi lệch phải 25 nút, mảng phải cấp phát $2^{25} - 1 = 33{,}554{,}431$ ô chỉ cho 25 phần tử, trong khi biểu diễn con trỏ chỉ cấp phát đúng 25 nút.
5. Cấu trúc cây: gốc `40`; trái `20` (`10`, `30` -> trái `25`); phải `60` (`50`, `70`).
   - Tiền tự (`NLR`): `40, 20, 10, 30, 25, 60, 50, 70`
   - Trung tự (`LNR`): `10, 20, 25, 30, 40, 50, 60, 70`
   - Hậu tự (`LRN`): `10, 25, 30, 20, 50, 70, 60, 40`
6. **Không.** Nút `55` nằm trong cây con trái của `50`, vi phạm điều kiện `left_subtree < 50`. Khi tìm `55`, thuật toán so $55 > 50$, rẽ sang phải vào nhánh `70`, kiểm tra `60` ($55 < 60$), gặp `nullptr` và báo sai rằng `55` không có trong cây.
7. Vì `cur` được truyền theo giá trị, lệnh `cur = new Node(k)` chỉ ghi đè biến con trỏ cục bộ của hàm; con trỏ `root` bên ngoài vẫn là `nullptr`, gây rò rỉ nút mới cấp phát. Đổi tham số thành `Node*& cur` sẽ gắn `cur` trực tiếp vào `root` (hoặc con trỏ `left`/`right` của cha).
8. `destroy` giải phóng bộ nhớ heap (`delete cur`), nên không thể đọc `cur->left` hay `cur->right` sau khi đã xóa; hậu tự xử lý xong hai cây con rồi mới xóa `cur`. Phép sao chép thăm nút gốc trước (tiền tự) để cấp phát và nối nút cha trước khi đệ quy sao chép các con — hoặc khi chèn khóa vào BST rỗng, thứ tự tiền tự bảo toàn nguyên vẹn hình dạng cây gốc.
9. Nạp tuần tự `1..7` tạo chuỗi lệch phải chiều cao **7** (đếm nút). Chèn theo thứ tự `4, 2, 6, 1, 3, 5, 7` (trung vị `4` làm gốc, rồi trung vị hai nhánh `2` và `6`, rồi các lá `1, 3, 5, 7`) tạo ra cây BST đầy có chiều cao **3**.
10. Lưu con trỏ `Employee* ptr_value` trong mỗi nút BST **(S22)**. Cả hai cây chỉ cấp phát các nút chỉ mục gọn nhẹ (`key`, `ptr_value`, `left`, `right`) cùng trỏ về một tập đối tượng `Employee` dùng chung trên heap, tránh nhân bản dữ liệu và bảo đảm mọi thay đổi trường không phải khóa tự động đồng bộ qua cả hai chỉ mục.

</details>

## Tài liệu tham khảo

- dbtien, *Data Structures: Trees & Binary Search Trees*, local lecture, slides 1–44.

[[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|Trước · Bài 2 — Đệ quy và Danh sách liên kết đệ quy]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và Giải thuật]] · [[vi/Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Tiếp · Bài 4 — Các thao tác BST và Cây 2-3]]
