---
title: "Bài 4 — Các phép toán trên BST và cây 2-3"
note_id: data-structures-and-algorithms-bst-operations-and-2-3-trees
lang: vi
type: article
description: "Xóa nút trên cây tìm kiếm nhị phân mà vẫn giữ đúng thứ tự, phân tích vì sao chiều cao quyết định hiệu năng và giữ chiều cao logarit bằng cây 2-3."
subject: data-structures-and-algorithms
order: 4
tags: ["data-structures", "algorithms", "binary-search-trees", "2-3-trees", "balanced-trees"]
sources:
  - "dbtien — Data Structures: BST Operations & 2-3 Trees (local lecture, slides 1–51)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "8dfdd53858df"
---

> [!info] Cách đọc ghi chú này
> - **Lý thuyết và quy ước.** Dựa trên bộ bài giảng *BST Operations & 2-3 Trees* (`S1–S51`, đánh số từ trang tiêu đề là `S1`). Mọi chiều cao $H$ của cây đều theo **quy ước đếm số nút (bắt đầu từ 1)** của bài giảng (cây rỗng có $H = 0$, cây một gốc có $H = 1$), trừ khi có chú thích khác.
> - **Thứ tự đọc.** Bài 4 nối tiếp các khái niệm, phép tìm kiếm và duyệt BST ở Bài 3, đồng thời mở đường cho cây AVL, cây 2-3-4 và cây Đỏ-Đen ở Bài 5.
> - **Nội dung slide và phần Supplementary.** Phần văn bản chính tái hiện lập luận và ví dụ trong bài giảng. Các mục đánh dấu **Supplementary** làm rõ công thức viết tắt, khác biệt quy ước và phác thảo khái niệm xóa trên cây 2-3. Tình trạng rà soát tác giả đang chờ duyệt (`review_status: unreviewed`).

> [!abstract] Nguồn và phạm vi
> Trình bày phép chèn đệ quy trên BST (`S3–S12`), đủ năm trường hợp xóa nút trên BST cùng các trường hợp biên khi thay thế bằng *inorder successor* (`S13–S23`), các cận hiệu năng và hệ số cân bằng (`S24–S32`), cùng bất biến, tìm kiếm, duyệt và tách nút từ dưới lên trên cây tìm kiếm 2-3 (`S33–S51`), đi kèm chương trình C++17 hoàn chỉnh đã kiểm chứng bằng AddressSanitizer.

## Vì sao bài này quan trọng

Chèn khóa vào cây tìm kiếm nhị phân (BST) thoạt nhìn rất gọn vì mọi khóa mới luôn dừng ở một nút lá. Tuy nhiên, trong thực tế có hai vấn đề ngầm phá hỏng cách cài đặt ngây thơ. Thứ nhất, **thứ tự chèn quyết định hình dáng cây**: chèn 1.000 khóa đã sắp sẵn biến BST thành một danh sách liên kết đơn có chiều cao $1{,}000$, làm mọi phép tra cứu tụt từ logarit xuống $O(N)$ (`S12`, `S30–S32`). Thứ hai, **phép xóa không thể chỉ dừng ở nút lá**: xóa một nút trong có hai con sẽ để lại hai cây con tách rời trong khi nút cha chỉ có đúng một ô con trỏ (`S13`, `S17`).

Để giữ cây tìm kiếm vừa đúng thứ tự vừa nhanh dưới các thao tác cập nhật tùy ý, bạn cần trả lời ba câu hỏi: nối lại con trỏ khi xóa nút BST thế nào để không phá vỡ bất biến thứ tự, đo lường lúc nào cây nhị phân đang trượt về chi phí tuyến tính ra sao, và **cây 2-3** triệt tiêu hoàn toàn hiện tượng suy biến bằng cách cho phép mỗi nút chứa một hoặc hai khóa rồi tách nút từ dưới lên như thế nào.

**Lộ trình**

1. Liên hệ phép chèn đệ quy trên BST với cơ chế truyền con trỏ và hình dáng cây (`S3–S12`).
2. Xử lý đủ năm trường hợp xóa trên BST, gồm phép thế nút có hai con và trường hợp đặc biệt ở con phải (`S13–S23`).
3. Suy ra các cận giữa chiều cao và số nút, hệ số cân bằng và lý do BST mất cân bằng suy biến thành $O(N)$ (`S24–S32`).
4. Bảo đảm chiều cao logarit bằng cây 2-3 thông qua nút 2-con, nút 3-con và tách nút từ dưới lên (`S33–S51`).
5. Đối chiếu các phép tính tay với bộ mô phỏng BST và cây 2-3 viết bằng C++17.

**Trước khi bắt đầu** — [[vi/Library/data-structures-and-algorithms/trees-and-binary-search-trees|Cây và cây tìm kiếm nhị phân]] (bất biến thứ tự BST, tìm kiếm và duyệt trung thứ tự) · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và Giải thuật]] · [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Danh sách liên kết và các bất biến cấu trúc]] (đổi con trỏ qua tham chiếu và quyền sở hữu bộ nhớ heap).

## 1. Chèn đệ quy trên BST và cơ chế con trỏ

*Lý thuyết — S3–S12*

### 1.1 Vì sao phép chèn luôn dừng ở lá và cách nối con trỏ

Mọi phép chèn BST đều đi dọc một đường từ gốc tới nút lá cho tới khi gặp liên kết con bằng `nullptr`, cấp phát nút mới ngay tại đó và gắn vào cây (`S3`, `S8`). Khác với việc chèn vào giữa một danh sách liên kết đơn (LLL), phép chèn BST không bao giờ phải xen một nút mới vào giữa hai nút sẵn có (`S3`). So với việc nối đuôi LLL — luôn phải duyệt qua cả $N$ nút trong $O(N)$ (`S4–S5`) — một BST có hình dáng tốt loại bỏ được một nửa phần còn lại sau mỗi phép so sánh.

Trong C++, hàm chèn đệ quy phải làm thay đổi được con trỏ `left` hoặc `right` ở nút cha (hoặc chính `root` khi cây rỗng). Các slide đối chiếu hai chữ ký hàm hợp lệ (`S9–S10`):

1. **Truyền con trỏ bằng tham chiếu (`void insert(Node*& root, int key)`)** (`S9`): `root` là bí danh trỏ thẳng tới biến con trỏ của nơi gọi (`head`, `parent->left`, hoặc `parent->right`). Phép gán `root = new Node(key)` khi `!root` cập nhật trực tiếp ô con trỏ của cha.
2. **Trả về gốc cây con mới (`Node* insert(Node* root, int key)`)** (`S10`): `root` là bản sao cục bộ của con trỏ, nên nơi gọi phải hứng lại giá trị trả về (`root->left = insert(root->left, key); return root;`).

| Chữ ký hàm | Cách cập nhật liên kết của cha | Chi phí bản sao trên stack | Rủi ro nếu viết sai |
| --- | --- | --- | --- |
| `void insert(Node*& root, int key)` | Sửa trực tiếp con trỏ bên gọi qua tham chiếu | Truyền địa chỉ con trỏ; không cần gán lại khi trả về | Bỏ `&` biến `root` thành bản sao cục bộ và làm rò rỉ nút mới |
| `Node* insert(Node* root, int key)` | Gán lại `root->left` hoặc `root->right` khi quay lui | Sao chép giá trị con trỏ ở mỗi tầng và trả về con trỏ | Quên `root->left = ...` làm mất luôn nút lá vừa tạo |

Cả hai cách đều đòi hỏi chính sách xử lý khóa trùng nhất quán (`S8`): khóa nhỏ hơn hẳn rẽ trái, khóa lớn hơn hẳn rẽ phải, còn khóa bằng nhau tuân theo một quy ước cố định (bỏ qua khóa trùng hoặc luôn đưa về một phía). Không cách nào giải tham chiếu `nullptr`, vì điều kiện `!root` được kiểm tra trước khi truy cập `root->key` (`S7`).

Tuy nhiên, bản thân phép chèn không bảo đảm cây cân bằng (`S12`). Chèn dãy tăng dần `10, 20, 30, 40, 50, 60, 70` gắn mọi nút dọc theo con trỏ `right`, tạo ra chuỗi thẳng có chiều cao 7. Chèn theo thứ tự xen kẽ như `40, 20, 60, 10, 30, 50, 70` lại tạo ra cây cân bằng có chiều cao 3 (`S31`).

<details>
<summary>Tự kiểm tra — Điều gì xảy ra nếu bỏ dấu & trong void insert(Node* root, int key)?</summary>

Hàm vẫn đi xuống tới trường hợp cơ sở `nullptr` và cấp phát `new Node(key)` trên heap, rồi lưu địa chỉ đó vào tham số cục bộ `root`. Khi khung hàm kết thúc, bản sao cục bộ biến mất mà không hề cập nhật `root_` hay `parent->left`/`parent->right` bên ngoài. Cây giữ nguyên như cũ và nút vừa cấp phát bị rò rỉ bộ nhớ.

</details>

## 2. Phép xóa trên BST: Đủ năm trường hợp và nối lại con trỏ

*Lý thuyết — S13–S23*

### 2.1 Năm trường hợp và lý do nút hai con không thể nối tắt

Khác với phép chèn, phép xóa có thể nhắm vào bất kỳ nút nào trong cây (`S13`). Trước khi chạm vào con trỏ, hãy phân loại tình huống vào đúng một trong năm trường hợp loại trừ nhau (`S14`):

1. **Cây rỗng (`root == nullptr`)**: không có gì để xóa; thoát ngay để tránh giải tham chiếu con trỏ null.
2. **Không tìm thấy khóa**: quá trình tìm kiếm chạm `nullptr`; trả về mà không sửa cây.
3. **Nút lá (0 con)**: cả `left` và `right` đều là `nullptr`. Đặt liên kết đi vào từ cha thành `nullptr` rồi giải phóng nút (`S15`).
4. **Có một con**: một trong hai `left == nullptr` hoặc `right == nullptr`. Cho nút cha **nhận nuôi** nút con duy nhất đó — con đó nằm bên trái hay bên phải đều không tạo khác biệt vì mọi khóa trong cây con ấy vốn đã nằm cùng một phía so với cha của nút bị xóa (`S15`).
5. **Có hai con**: cả `left` và `right` đều khác `nullptr` (`S17`).

Vì sao nút cha không thể đơn giản nối tắt qua một nút hai con? Bởi vì nút cha trên BST chỉ có **một** ô con trỏ duy nhất dẫn vào nhánh này (`parent->left` hoặc `parent->right`). Một ô đó không thể trỏ đồng thời tới cả `del->left` lẫn `del->right`, và việc gắn tùy tiện một nhánh dưới nhánh kia sẽ phá vỡ bất biến BST hoặc làm cây méo nặng (`S17`).

### 2.2 Thay bằng inorder successor, con trỏ `prev` và trường hợp biên con phải

Thay vì xóa bỏ cấu trúc của nút hai con `del`, ta **giữ nguyên nút đó tại chỗ và chép đè khóa của nó** bằng khóa thay thế nằm kề ngay sát `del->key` theo thứ tự sắp xếp (`S18–S19`):

- **Inorder successor** (nút kế tiếp trung thứ tự): khóa nhỏ nhất trong `del->right` (tìm bằng cách bước sang phải một lần, rồi đi `left` tới khi `succ->left == nullptr`) (`S19–S20`).
- **Inorder predecessor** (nút liền trước trung thứ tự): lựa chọn đối xứng — khóa lớn nhất trong `del->left` (bước sang trái một lần, rồi đi `right` tới khi `pred->right == nullptr`).

Vì sao thay `del->key` bằng `succ->key` giữ nguyên bất biến BST ở mọi nơi? Mọi khóa trong `del->left` đều nhỏ hơn hẳn `del->key`, mà `del->key < succ->key`, nên mọi khóa trong `del->left` vẫn nhỏ hơn hẳn `succ->key`. Đồng thời, vì `succ` là cực tiểu của `del->right`, mọi khóa còn lại trong `del->right` đều lớn hơn hẳn `succ->key`.

Hơn thế nữa, vì sao `succ` chắc chắn dễ xóa? Bởi vì `succ` **không có con trái** (`succ->left == nullptr`); nếu có thì `succ->left` còn nhỏ hơn `succ`, mâu thuẫn với việc `succ` là nút tận cùng bên trái của `del->right` (`S20`). Do đó `succ` có **nhiều nhất một con** — chính là cây con phải `succ->right`, có thể bằng `nullptr` hoặc khác `nullptr` (`S22`).

Để gỡ `succ` gọn gàng sau khi gán `del->key = succ->key`, ta đi đệ quy tìm `del`, rồi lặp **tuần tự (iterative)** để tìm `succ` đồng thời giữ một **con trỏ `prev`** (`S21–S22`):

```cpp
Node* prev = del;
Node* succ = del->right;
while (succ->left != nullptr) {
    prev = succ;
    succ = succ->left;
}
del->key = succ->key;
if (prev == del) {
    prev->right = succ->right; // Special case: del->right has no left child
} else {
    prev->left = succ->right;  // General case: succ was a left child of prev
}
delete succ;
```

Cần lưu ý hai điểm quan trọng mà các slide nhấn mạnh (`S21–S22`):

1. **Con trỏ `prev` so với look-ahead**: Giữ `prev` chỉ cần một lần lần theo con trỏ ở mỗi bước (`prev = succ; succ = succ->left`). Vòng lặp nhìn trước (`while (cur->left->left != nullptr)`) phải giải tham chiếu hai tầng ở mỗi bước và vẫn phải tách nhánh riêng khi `del->right->left == nullptr`, nên dùng `prev` vừa sạch vừa hiệu quả hơn (`S22`).
2. **Trường hợp đặc biệt (`del->right->left == nullptr`)**: Khi con phải của `del` không có con trái, vòng `while` không chạy lần nào nên `succ == del->right` và `prev == del` (`S21`). Lúc này `succ` treo ở `prev->right`, KHÔNG phải `prev->left`. Nếu viết nhầm thành `prev->left = succ->right` thay vì `prev->right = succ->right`, toàn bộ `del->left` sẽ bị ghi đè mất và `succ` bị rò rỉ!

### 2.3 Theo dõi từng bước trên cây ở Slide 16 và Slide 23

Xét BST ở Slide 16 được tạo bằng cách chèn `{60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 90}` (`S16`):

```mermaid
flowchart TD
    n60["60"] -->|L| n20["20"]
    n60 -->|R| n70["70"]
    n20 -->|L| n10["10"]
    n20 -->|R| n40["40"]
    n10 -->|L| n5["5"]
    n10 -->|R| n15["15"]
    n40 -->|L| n30["30"]
    n40 -->|R| n45["45"]
    n70 -->|L| n65["65"]
    n70 -->|R| n85["85"]
    n85 -->|R| n90["90"]
```

*Cách đọc sơ đồ:* Nhãn `L` và `R` trên mũi tên có hướng biểu thị con trỏ `left` và `right`. Đọc các khóa theo thứ tự trung thứ tự ta được `5, 10, 15, 20, 30, 40, 45, 60, 65, 70, 85, 90`.

Hãy lần lượt xóa `45`, `85`, `20` và `60`:

> [!example] Ví dụ — Chuỗi phép xóa liên tiếp trên cây Slide 16 (`S16–S22`)
> 1. **Xóa `45` (Trường hợp 1 — lá)**: Tìm theo đường `60 -> 20 -> 40 -> 45`. Cả hai con của `45` đều là `nullptr`. Đặt `40->right = nullptr` và `delete 45`.
> 2. **Xóa `85` (Trường hợp 2 — một con)**: Tìm theo `60 -> 70 -> 85`. Nút `85` có `left == nullptr` và `right == 90`. Nút cha `70` nhận nuôi `90` (`70->right = 90`), rồi giải phóng `85`.
> 3. **Xóa `20` (Trường hợp 3 — hai con)**: Tìm tới `60 -> 20`. Khởi tạo `prev = 20`, `succ = 40`. Lặp một vòng: `prev = 40`, `succ = 30`. Lúc này `succ->left == nullptr`. Chép `20->key = 30`. Vì `prev != del`, gán `40->left = succ->right` (`nullptr`) và `delete 30`.
> 4. **Xóa `60` (Trường hợp 3 — gốc có hai con)**: `del = 60`. Khởi tạo `prev = 60`, `succ = 70`. Lặp một vòng: `prev = 70`, `succ = 65`. Chép `60->key = 65`. Vì `prev != del`, gán `70->left = succ->right` (`nullptr`) và `delete 65`.

Sau bốn phép xóa trên, cây còn 8 nút với dãy trung thứ tự `5, 10, 15, 30, 40, 65, 70, 90`:

```mermaid
flowchart TD
    n65["65"] -->|L| n30["30"]
    n65 -->|R| n70["70"]
    n30 -->|L| n10["10"]
    n30 -->|R| n40["40"]
    n10 -->|L| n5["5"]
    n10 -->|R| n15["15"]
    n70 -->|R| n90["90"]
```

Hãy để ý điều xảy ra tiếp nếu bây giờ bạn xóa `65` trên cây kết quả này: `del = 65`, `prev = 65`, `succ = 70`. Do `70->left == nullptr`, vòng `while` không chạy lần nào (`prev == del`). Chép `65->key = 70` và chạy `prev->right = succ->right` sẽ nối thẳng `90` làm con phải của gốc mới `70`.

Giờ xét **biến thể ở Slide 23** (`S23`), trong đó ta thêm `35` làm con phải của `30` (`40->left` là `30`, và `30->right` là `35`) trước khi xóa `20`:

| Bước / Cây | Khóa bị xóa | Trường hợp | `prev` | `succ` | Con trỏ được nối lại | Dãy trung thứ tự sau khi xóa |
| --- | --- | --- | --- | --- | --- | --- |
| Slide 16 bước 1 | `45` | Lá | `40` | `—` | `40->right = nullptr` | `5 10 15 20 30 40 60 65 70 85 90` |
| Slide 16 bước 2 | `85` | 1 con | `70` | `—` | `70->right = 90` | `5 10 15 20 30 40 60 65 70 90` |
| Slide 16 bước 3 | `20` | 2 con | `40` | `30` | `40->left = nullptr` | `5 10 15 30 40 60 65 70 90` |
| Slide 16 bước 4 | `60` | 2 con | `70` | `65` | `70->left = nullptr` | `5 10 15 30 40 65 70 90` |
| Biến thể Slide 23 | `20` | 2 con | `40` | `30` | `40->left = 35` | `5 10 15 30 35 40 45 60 65 70 85` |

Ở Slide 23, `succ = 30` KHÔNG phải là nút lá — nó mang theo con phải `35`. Câu lệnh `prev->left = succ->right` đưa `35` lên vị trí `40->left` một cách mượt mà, giữ nguyên `30 < 35 < 40`.

<details>
<summary>Tự kiểm tra — Chuyện gì hỏng nếu xóa 20 ở Slide 23 mà không giữ lại succ->right?</summary>

Nếu bạn chỉ gán `40->left = nullptr` thay vì `40->left = succ->right` trước khi xóa `30`, nút `35` (cùng mọi cây con gắn bên dưới `35`) sẽ bị đứt khỏi cây và rò rỉ trên bộ nhớ heap.

</details>

## 3. Hiệu năng cây, các cận chiều cao và hệ số cân bằng

*Lý thuyết — S24–S32*

### 3.1 Các cận giữa chiều cao và số nút

Vì mọi phép tìm kiếm, chèn và xóa trên BST đều đi theo một đường từ gốc xuống và thực hiện một phép so sánh khóa tại mỗi nút đi qua, **số phép so sánh tối đa bằng đúng chiều cao $H$ của cây** (`S27`, `S30–S31`). Theo **quy ước chiều cao đếm nút (bắt đầu từ 1)** của bài giảng ($H = 0$ cho cây rỗng, $H = 1$ cho một nút gốc):

1. **Số nút tối thiểu ứng với chiều cao $H$**: Để đạt chiều cao $H$ với ít nút nhất, đặt đúng một nút ở mỗi tầng (`S24`, `S26`):
   $$N_{\min}(H) = H$$
   Đây là một **cây lệch thẳng (skewed chain)** (danh sách liên kết đội lốt cây), khiến tìm kiếm xấu nhất thành $O(N)$ (`S24`, `S32`).
2. **Số nút tối đa ứng với chiều cao $H$**: Một **cây nhị phân đầy (full binary tree)** lấp kín mọi tầng $k \in \{1, 2, \dots, H\}$ với $2^{k-1}$ nút (`S24–S25`):
   - Tầng 1: $2^1 - 1 = 1$ nút tổng cộng
   - Tầng 2: $2^2 - 1 = 3$ nút tổng cộng
   - Tầng 3: $2^3 - 1 = 7$ nút tổng cộng
   Tổng quát, $\sum_{k=1}^{H} 2^{k-1} = 2^H - 1$:
   $$N_{\max}(H) = 2^H - 1$$
3. **Chiều cao tối thiểu ứng với $N \ge 1$ nút**: Vì $N$ nút phải nằm gọn trong $N_{\max}(H) = 2^H - 1$, ta cần $2^H - 1 \ge N$, tức $2^H \ge N + 1$. Lấy $\log_2$ và ép về số nguyên cho ra:
   $$H_{\min}(N) = \lceil \log_2(N + 1) \rceil = \lfloor \log_2 N \rfloor + 1$$
   Trong khi đó, chiều cao tối đa cho $N$ nút là $H_{\max}(N) = N$ (`S26`).

> [!note] Supplementary — Cách viết tắt "log2 N + 1" trên slide và quy ước chiều cao (`S24–S26`)
> Slide 26 ghi chiều cao tối thiểu cho $N$ nút một cách không hình thức là `log2 N + 1` mà bỏ dấu lấy phần nguyên. Vì chiều cao cây là số nguyên, giá trị chính xác là $\lfloor \log_2 N \rfloor + 1$ (tương đương $\lceil \log_2(N+1) \rceil$). Chẳng hạn với $N = 6$, $\log_2 6 + 1 \approx 3.585$, còn chiều cao nguyên nhỏ nhất thực sự là $\lfloor \log_2 6 \rfloor + 1 = 2 + 1 = 3$ (cây nhị phân chiều cao 3 chứa được tối đa $2^3 - 1 = 7$ nút, nên 6 nút xếp gọn trong 3 tầng). Lưu ý thêm rằng các giáo trình định nghĩa chiều cao theo **số cạnh** ($h_{\text{edge}} = H - 1$) sẽ viết $N_{\max} = 2^{h_{\text{edge}}+1} - 1$ và $h_{\text{edge, min}} = \lfloor \log_2 N \rfloor$.

Slide 31 minh họa sự đối lập này bằng cùng 7 khóa $\{10, 20, 30, 40, 50, 60, 70\}$ (`S31`): nếu sắp với gốc `40` (`20 -> 10, 30` và `60 -> 50, 70`), chiều cao là $H = 3$, sánh ngang tìm kiếm nhị phân ($\le 3$ phép so sánh). Nếu chèn theo thứ tự tăng dần (`10 -> 20 -> 30 -> 40 -> 50 -> 60 -> 70`), chiều cao là $H = 7$, đòi hỏi tới 7 phép so sánh.

### 3.2 Hệ số cân bằng và lý do BST chuẩn bị suy biến

Để định lượng xem một cây nhị phân có đang trượt về chi phí tuyến tính hay không, ta tính **hệ số cân bằng (balance factor, BF)** tại mỗi nút $u$ bằng hiệu chiều cao giữa cây con trái và cây con phải (`S27`):

$$\text{BF}(u) = H_L(u) - H_R(u)$$

*(Lưu ý: một số tài liệu định nghĩa $\text{BF}(u) = H_R - H_L$; dấu đảo ngược nhưng điều kiện độ lớn $|\text{BF}(u)| \le 1$ hoàn toàn giống nhau.)*

- **Cân bằng tuyệt đối (`BF = 0` tại mọi nút)** (`S28`): Mọi nút đều có chiều cao trái bằng phải. Điều này chỉ xảy ra khi $N = 2^H - 1$, nên bất khả thi với các kích thước tùy ý như $N = 4$ hay $N = 6$.
- **Cân bằng chiều cao (định nghĩa nới lỏng)** (`S28`): Một cây nhị phân được gọi là cân bằng nếu **tại mọi nút** $u$, $\text{BF}(u) \in \{-1, 0, +1\}$ (tức chiều cao hai cây con chênh nhau không quá 1) VÀ cả hai cây con cũng cân bằng.

Vì sao BST chuẩn mất cân bằng theo thời gian? Dữ liệu đầu vào đã sắp hoặc gần sắp luôn kéo dài nhánh sâu nhất, đẩy $|\text{BF}|$ lên cao tùy ý (`S12`). Tệ hơn nữa, ngay cả khi khởi đầu từ một cây cân bằng, các chuỗi phép xóa dài luôn thay nút hai con bằng *inorder successor* sẽ làm co rút thiên lệch về các cây con phải, dần kéo chiều cao về $O(N)$. Thay vì thỉnh thoảng phải dựng lại toàn bộ BST, ta chuyển sang **các cây tìm kiếm tự cân bằng**: **cây 2-3**, **cây 2-3-4**, **cây Đỏ-Đen (Red-Black)** và **cây AVL** (`S32`).

<details>
<summary>Tự kiểm tra — Tính H_min(1000) và hệ số cân bằng của gốc 60 trong cây ban đầu ở Slide 16</summary>

1. Với $N = 1{,}000$ nút, $H_{\min}(1000) = \lfloor \log_2 1000 \rfloor + 1 = 9 + 1 = 10$ (vì $2^9 = 512 \le 1000 < 1024 = 2^{10}$). Ngược lại, chèn dãy đã sắp tạo ra $H = 1000$.
2. Trong cây ban đầu ở Slide 16, cây con trái của gốc `60` (`20 -> {10, 40} -> {5, 15, 30, 45}`) có chiều cao $H_L = 3$, và cây con phải (`70 -> {65, 85 -> 90}`) cũng có chiều cao $H_R = 3$. Do đó $\text{BF}(60) = 3 - 3 = 0$. Tuy nhiên, nút `85` có $H_L = 0, H_R = 1$, nên $\text{BF}(85) = -1$ (vẫn nằm trong $\{-1, 0, +1\}$).

</details>

## 4. Cây 2-3: Cân bằng chiều cao hoàn hảo nhờ nút đa khóa

*Lý thuyết — S33–S51*

### 4.1 Các loại nút, bất biến thứ tự và độ sâu lá đồng nhất

Thay vì ép mọi nút chỉ giữ 1 khóa và tối đa 2 con, **cây tìm kiếm 2-3** cho phép các nút lưu **1 hoặc 2 khóa** và các nút trong phân nhánh **2 hoặc 3 đường** (`S33–S35`):

- **2-node**: giữ **1 khóa** $k$, là **nút lá** (0 con) hoặc nút trong có **2 con** (`left`, `right`) thỏa (`S35`, `S37`):
  $$\text{keys}(\text{left}) < k < \text{keys}(\text{right})$$
- **3-node**: giữ **2 khóa đã sắp** $k_1 < k_2$, là **nút lá** (0 con) hoặc nút trong có **3 con** (`left`, `middle`, `right`) thỏa (`S35`, `S38`):
  $$\text{keys}(\text{left}) < k_1 < \text{keys}(\text{middle}) < k_2 < \text{keys}(\text{right})$$
- **Cân bằng chiều cao hoàn hảo (perfect height balance)**: **mọi nút lá đều nằm ở cùng một độ sâu tính từ gốc** (`S32–S33`). Không tồn tại nút trong "nửa rỗng" chỉ có 1 con; mọi nút trong luôn rẽ đúng 2 hoặc 3 nhánh.

Vì mỗi tầng có hệ số phân nhánh ít nhất là 2 và nhiều nhất là 3, cây 2-3 chứa $N$ khóa có chiều cao $H$ bị chặn chặt giữa $\lceil \log_3(N+1) \rceil$ và $\lfloor \log_2(N+1) \rfloor$ (và vì mỗi nút giữ tối đa 2 khóa nên số tầng cần thiết còn ít hơn nữa). Phép tìm kiếm chỉ so sánh tối đa 2 khóa ở mỗi nút trên một đường từ gốc tới lá, bảo đảm **chi phí tra cứu xấu nhất $O(\log N)$** (`S33–S34`).

Hãy xem cây 2-3 gồm 16 khóa ở Slide 36 (`S36`):

```mermaid
flowchart TD
    r["50 | 90"] -->|L| n20["20"]
    r -->|M| n70["70"]
    r -->|R| n120_150["120 | 150"]
    n20 -->|L| n10["10"]
    n20 -->|R| n30_40["30 | 40"]
    n70 -->|L| n60["60"]
    n70 -->|R| n80["80"]
    n120_150 -->|L| n100_110["100 | 110"]
    n120_150 -->|M| n130_140["130 | 140"]
    n120_150 -->|R| n160["160"]
```

*Cách đọc sơ đồ:* Các hộp dạng `a | b` là 3-node ($k_1 = a, k_2 = b$); nhãn cạnh `L`, `M`, `R` chỉ cây con trái, giữa và phải. Mọi lá (`10`, `30 | 40`, `60`, `80`, `100 | 110`, `130 | 140`, `160`) đều nằm ở tầng 3.

- **Tìm kiếm** `135`: Tại gốc `[50 | 90]`, vì $135 > 90$ nên rẽ `R` sang `[120 | 150]`. Vì $120 < 135 < 150$ nên rẽ `M` xuống `[130 | 140]`. Không có khóa nào bằng `135` ở lá này, nên `135` không có trong cây.
- **Duyệt trung thứ tự (inorder)**: Với 2-node, thăm `left`, $k$, `right`. Với 3-node, thăm `left`, $k_1$, `middle`, $k_2$, `right`. Trên cây Slide 36, thứ tự thăm thu được dãy đã sắp `10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160`.

### 4.2 Chèn từ dưới lên và tách nút

Làm thế nào cây 2-3 chèn thêm khóa mới mà vẫn giữ mọi nút lá ở cùng độ sâu? Mọi phép chèn **bắt đầu tại một nút lá**, rồi xử lý tràn **từ dưới lên trên** (`S40`, `S46–S51`):

1. **Tìm nút lá đích**: Tìm khóa mới $x$ xuống tới nút lá nơi phép tìm kiếm kết thúc (`S46`). (Bỏ qua nếu $x$ đã tồn tại.)
2. **Lá có 1 khóa (2-node)**: Hấp thụ $x$ theo đúng thứ tự tăng; lá trở thành 3-node và phép chèn kết thúc (`S40`, `S46`).
3. **Lá có 2 khóa (3-node) — Tách lá (split leaf)**: Thêm $x$ tạo tạm thời 3 khóa đã sắp $(a < b < c)$. Một nút trong cây 2-3 không được chứa 3 khóa (`S41`, `S46`). Tách lá thành hai 2-node chứa $[a]$ và $[c]$, đồng thời **đẩy (promote)** khóa giữa $b$ lên nút cha (`S47`).
   - Nếu nút cha là 2-node (1 khóa), nó hấp thụ $b$ và gắn $[a]$ cùng $[c]$ gọn gàng vào hai trong ba vị trí con của mình. Kết thúc (`S47`).
4. **Cha cũng có 2 khóa (3-node) — Tách nút trong (split internal node)**: Đẩy $b$ lên một nút cha đang là 3-node khiến nút cha tạm thời có 3 khóa $(p_1 < p_2 < p_3)$ và **4 con** $(C_0, C_1, C_2, C_3)$ (`S48`). Tách nút cha thành hai 2-node (`S49`):
   - Nút trong bên trái $[p_1]$ nhận hai con ngoài cùng bên trái $(C_0, C_1)$.
   - Nút trong bên phải $[p_3]$ nhận hai con ngoài cùng bên phải $(C_2, C_3)$.
   - Khóa giữa $p_2$ tiếp tục được đẩy lên nút ông nội theo đệ quy (`S49–S50`).
5. **Lan truyền tới gốc — Chiều cao chỉ tăng từ đỉnh**: Nếu mọi tổ tiên trên đường từ gốc tới lá đều là 3-node, phép tách lan tới tận gốc (`S50–S51`). Tách gốc thành hai nút con 2-node $[r_1]$ và $[r_3]$, rồi tạo một **nút gốc 2-node mới** $[r_2]$ nằm phía trên (`S51`). Vì gốc mới đứng trên *tất cả* các lá hiện có một cách bình đẳng, **độ sâu của mọi lá đồng loạt tăng thêm 1**, bảo toàn cân bằng hoàn hảo (`S50`).

### 4.3 Theo dõi từng bước phép chèn (dãy bài giảng và dãy độc lập)

Theo dõi ví dụ trong bài giảng (`S39–S45`), bắt đầu từ cây nền có gốc `[30]` cùng hai lá `[10 | 20]` và `[40]`, rồi lần lượt chèn `39`, `38`, `37`, `36`:

> [!example] Ví dụ — Dấu vết chèn trong bài giảng (`S39–S45`)
> 1. **Chèn `39`**: Từ `30` rẽ phải tới lá `[40]`. Vì `[40]` chỉ có 1 khóa, nó hấp thụ `39` thành `[39 | 40]`.
> 2. **Chèn `38`**: Đi tới `[39 | 40]`, tạm tạo `(38, 39, 40)`. Tách thành hai lá `[38]` và `[40]`, rồi đẩy `39` lên cha `[30]`. Nút cha trở thành 3-node `[30 | 39]` với ba con `[10 | 20]`, `[38]`, `[40]` (`S41–S42`).
> 3. **Chèn `37`**: Tại `[30 | 39]` rẽ `M` (`30 < 37 < 39`) tới `[38]`. Lá `[38]` hấp thụ `37` thành `[37 | 38]` (`S43`).
> 4. **Chèn `36`**: Rẽ `M` tới `[37 | 38]`, tạm tạo `(36, 37, 38)`. Tách thành hai lá `[36]` và `[38]`, đẩy `37` lên gốc `[30 | 39]` (`S44`). Lúc này gốc tạm giữ `(30, 37, 39)` với 4 con `([10 | 20], [36], [38], [40])` (`S45`). Tách gốc: gốc mới `[37]`, con trái `[30]` (giữ `[10 | 20]` và `[36]`), con phải `[39]` (giữ `[38]` và `[40]`). Chiều cao đồng loạt tăng từ 2 lên 3!

Trạng thái trước khi chèn `36` (sau `39, 38, 37`) và sau khi `36` tách gốc:

```mermaid
flowchart TD
    subgraph Before36["Before inserting 36 (height 2)"]
        b_r["30 | 39"] -->|L| b_l["10 | 20"]
        b_r -->|M| b_m["37 | 38"]
        b_r -->|R| b_rt["40"]
    end
    subgraph After36["After inserting 36 (height 3)"]
        a_r["37"] -->|L| a_30["30"]
        a_r -->|R| a_39["39"]
        a_30 -->|L| a_1020["10 | 20"]
        a_30 -->|R| a_36["36"]
        a_39 -->|L| a_38["38"]
        a_39 -->|R| a_40["40"]
    end
```

*Cách đọc sơ đồ:* Bên trái (`Before36`), gốc `30 | 39` là 3-node có ba lá ở độ sâu 2. Bên phải (`After36`), việc đẩy `37` lên tách gốc thành `[37]`, đưa `[30]` và `[39]` xuống tầng 2 và cả bốn lá xuống tầng 3.

> [!note] Supplementary — Hình vẽ ban đầu ở Slide 39 và dãy độc lập `39, 40, 38, 37, 36`
> Lời dẫn ở Slide 39 viết *"try to insert 39 and 40 into the following tree"*, trong khi hình bên trái đã vẽ sẵn `40` (`[30]` có hai con `[10 | 20]` và `[40]`). Trong code, chèn `{10, 30, 40, 20}` vào cây 2-3 rỗng sẽ tái tạo chính xác cây nền của Slide 39, rồi chèn tiếp `39, 38, 37, 36` sẽ khớp y hệt `S39–S45`.
>
> Nếu thay vào đó bạn chèn `39, 40, 38, 37, 36` vào một cây 2-3 **hoàn toàn rỗng từ đầu**: `39` $\to$ `[39]`; `40` $\to$ `[39 | 40]`; `38` làm tràn `[38, 39, 40]` thành gốc `[39]` với `[38]` và `[40]`; `37` nhập vào `[38]` $\to$ `[37 | 38]`; `36` làm tràn `[36, 37, 38]` và đẩy `37` lên `[39]`, kết thúc ở gốc `[37 | 39]` cùng ba lá `[36]`, `[38]`, `[40]` (chiều cao 2).

### 4.4 Phác thảo khái niệm xóa trên cây 2-3

*(Phần mở rộng Supplementary cho nhận định ở `S33`)*

Tương tự việc phép chèn tách các nút đầy lên trên để chiều cao chỉ tăng tại gốc, phép xóa ngăn không cho bất kỳ lá nào biến mất ở độ sâu nông để chiều cao chỉ **giảm** tại gốc:

1. **Đổi khóa ở nút trong xuống lá**: Nếu khóa cần xóa nằm ở nút trong, hoán đổi nó với *inorder successor* (khóa trái nhất ở cây con ngay bên phải nó), đưa mọi phép xóa về bài toán xóa một khóa tại **nút lá** (giống hệt ý tưởng trên BST).
2. **Xóa ở lá 3-node**: Bỏ đi một khóa vẫn còn lại lá 2-node hợp lệ. Xong.
3. **Xóa ở lá 2-node (thiếu hụt / underflow)**: Bỏ đi khóa duy nhất để lại một nút rỗng, làm hỏng quy tắc độ sâu lá bằng nhau. Sửa thiếu hụt nhờ nút cha và một nút anh em kề bên:
   - **Mượn (borrow / redistribute)**: Nếu một nút anh em kề bên là 3-node, xoay khóa phân cách từ nút cha xuống nút rỗng và đẩy khóa gần nhất từ anh em 3-node lên thay vào nút cha. Độ sâu mọi lá giữ nguyên.
   - **Gộp (merge)**: Nếu anh em kề bên đều là 2-node, kéo khóa phân cách từ nút cha xuống gộp với anh em 2-node thành một 3-node duy nhất. Thao tác này lấy đi một khóa (và một ô con) ở cha; nếu cha vốn là 2-node, hiện tượng thiếu hụt lan tiếp lên trên. Nếu thiếu hụt làm rỗng nút gốc, nút con gộp duy nhất bên dưới trở thành gốc mới — làm giảm đều chiều cao cả cây đi 1.

<details>
<summary>Tự kiểm tra — Khi nào cây 2-3 tăng hoặc giảm chiều cao?</summary>

Cây 2-3 chỉ tăng chiều cao thêm 1 **khi và chỉ khi** phép tách lan tới tận một gốc 3-node, tạo ra một gốc 2-node mới phía trên hai nửa vừa tách (`S51`). Đối xứng lại, cây chỉ giảm chiều cao đi 1 **khi và chỉ khi** phép gộp thiếu hụt lan tới tận một gốc 2-node, khiến nút con vừa gộp trở thành gốc mới.

</details>

## 5. Thực hành — Bộ mô phỏng xóa BST và cây 2-3 bằng C++17

*Thực hành — Chương trình C++17 độc lập đã kiểm chứng khớp với `S9`, `S16–S23` và `S39–S45`*

Chương trình dưới đây cài đặt gọn gàng cả hai cấu trúc với hàm hủy RAII (không rò rỉ nút nào):

1. `BST` cài đặt hàm chèn đệ quy truyền tham chiếu (`S9`) và hàm xóa đủ 5 trường hợp dùng vòng lặp `prev` + `succ` (`S14–S22`), xử lý rõ nhánh đặc biệt `prev == del` (`succ == del->right`). Chương trình chạy lại chuỗi xóa Slide 16 (`45, 85, 20, 60`) và biến thể có con `35` ở Slide 23.
2. `TwoThreeTree` cài đặt phép chèn đệ quy từ dưới lên với hấp thụ 2-node và tách 3-node ở lá, nút trong và gốc (`S46–S51`), kiểm chứng cả dấu vết bài giảng (`S39–S45`) lẫn dãy độc lập `39, 40, 38, 37, 36`.

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

// ---------------- Binary Search Tree ----------------
struct BSTNode {
    int key;
    BSTNode* left = nullptr;
    BSTNode* right = nullptr;
    explicit BSTNode(int k) : key(k) {}
};

class BST {
public:
    ~BST() { destroy(root_); }

    void insert(int key) { insertRec(root_, key); }
    bool remove(int key) { return removeRec(root_, key); }

    int height() const { return heightRec(root_); }

    void printInorder(const char* label) const {
        std::cout << label << " (h=" << height() << "): ";
        inorderRec(root_);
        std::cout << "\n";
    }

private:
    BSTNode* root_ = nullptr;

    static void destroy(BSTNode* node) {
        if (!node) return;
        destroy(node->left);
        destroy(node->right);
        delete node;
    }

    // Pass-by-reference mutates parent's child link (or root_) directly.
    static void insertRec(BSTNode*& node, int key) {
        if (!node) {
            node = new BSTNode(key);
            return;
        }
        if (key < node->key) insertRec(node->left, key);
        else if (key > node->key) insertRec(node->right, key);
    }

    static bool removeRec(BSTNode*& node, int key) {
        if (!node) return false;
        if (key < node->key) return removeRec(node->left, key);
        if (key > node->key) return removeRec(node->right, key);

        // Found target node
        if (!node->left && !node->right) {
            // Case 1: leaf
            delete node;
            node = nullptr;
        } else if (!node->left || !node->right) {
            // Case 2: one child (parent adopts child)
            BSTNode* child = node->left ? node->left : node->right;
            delete node;
            node = child;
        } else {
            // Case 3: two children -> iterative inorder successor with prev pointer
            BSTNode* prev = node;
            BSTNode* succ = node->right;
            while (succ->left) {
                prev = succ;
                succ = succ->left;
            }
            node->key = succ->key;
            // Special case: right child itself is the inorder successor
            if (prev == node) {
                prev->right = succ->right;
            } else {
                prev->left = succ->right;
            }
            delete succ;
        }
        return true;
    }

    static int heightRec(const BSTNode* node) {
        if (!node) return 0; // 1-based node-count height
        return 1 + std::max(heightRec(node->left), heightRec(node->right));
    }

    static void inorderRec(const BSTNode* node) {
        if (!node) return;
        inorderRec(node->left);
        std::cout << node->key << ' ';
        inorderRec(node->right);
    }
};

// ---------------- 2-3 Search Tree ----------------
struct TTNode {
    int count = 0;                 // 1 (2-node) or 2 (3-node)
    int keys[3] = {0, 0, 0};       // 3rd slot used temporarily during split
    TTNode* child[4] = {nullptr, nullptr, nullptr, nullptr};

    bool isLeaf() const { return child[0] == nullptr; }
};

class TwoThreeTree {
public:
    ~TwoThreeTree() { destroy(root_); }

    bool search(int key) const {
        TTNode* cur = root_;
        while (cur) {
            if (key == cur->keys[0] || (cur->count == 2 && key == cur->keys[1])) {
                return true;
            }
            if (key < cur->keys[0]) cur = cur->child[0];
            else if (cur->count == 1 || key < cur->keys[1]) cur = cur->child[1];
            else cur = cur->child[2];
        }
        return false;
    }

    void insert(int key) {
        if (!root_) {
            root_ = new TTNode;
            root_->count = 1;
            root_->keys[0] = key;
            return;
        }
        int promoted = 0;
        TTNode* rightSplit = nullptr;
        if (insertRec(root_, key, promoted, rightSplit)) {
            // Root overflowed -> create new root above (height grows from top)
            TTNode* newRoot = new TTNode;
            newRoot->count = 1;
            newRoot->keys[0] = promoted;
            newRoot->child[0] = root_;
            newRoot->child[1] = rightSplit;
            root_ = newRoot;
        }
    }

    void printInorder(const char* label) const {
        std::cout << label << ": ";
        inorderRec(root_);
        std::cout << "\n";
    }

    void printLevels(const char* label) const {
        std::cout << label << ":\n";
        if (!root_) {
            std::cout << "  (empty)\n";
            return;
        }
        std::queue<TTNode*> q;
        q.push(root_);
        int level = 1;
        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            std::cout << "  L" << level++ << ": ";
            for (int i = 0; i < sz; ++i) {
                TTNode* n = q.front();
                q.pop();
                std::cout << "[" << n->keys[0];
                if (n->count == 2) std::cout << " " << n->keys[1];
                std::cout << "] ";
                if (!n->isLeaf()) {
                    for (int c = 0; c <= n->count; ++c) q.push(n->child[c]);
                }
            }
            std::cout << "\n";
        }
    }

private:
    TTNode* root_ = nullptr;

    static void destroy(TTNode* node) {
        if (!node) return;
        for (int i = 0; i < 4; ++i) destroy(node->child[i]);
        delete node;
    }

    static bool insertRec(TTNode* node, int key, int& promoted, TTNode*& rightSplit) {
        // Ignore duplicate keys
        if (key == node->keys[0] || (node->count == 2 && key == node->keys[1])) {
            return false;
        }

        if (node->isLeaf()) {
            return addAndMaybeSplit(node, key, nullptr, 0, promoted, rightSplit);
        }

        int idx = 0;
        if (key < node->keys[0]) idx = 0;
        else if (node->count == 1 || key < node->keys[1]) idx = 1;
        else idx = 2;

        int childPromoted = 0;
        TTNode* childRight = nullptr;
        if (!insertRec(node->child[idx], key, childPromoted, childRight)) {
            return false;
        }
        return addAndMaybeSplit(node, childPromoted, childRight, idx + 1, promoted, rightSplit);
    }

    static bool addAndMaybeSplit(
        TTNode* node, int key, TTNode* newChild, int childPos,
        int& promoted, TTNode*& rightSplit
    ) {
        // Find insertion slot among existing 1 or 2 keys
        int pos = node->count;
        while (pos > 0 && key < node->keys[pos - 1]) {
            node->keys[pos] = node->keys[pos - 1];
            --pos;
        }
        node->keys[pos] = key;

        // Shift child pointers if inserting into an internal node
        if (!node->isLeaf()) {
            for (int i = node->count + 1; i > childPos; --i) {
                node->child[i] = node->child[i - 1];
            }
            node->child[childPos] = newChild;
        }

        if (node->count == 1) {
            node->count = 2;
            return false; // Absorbed cleanly
        }

        // Node now temporarily holds 3 keys (and 4 children if internal): split!
        promoted = node->keys[1];

        TTNode* right = new TTNode;
        right->count = 1;
        right->keys[0] = node->keys[2];
        if (!node->isLeaf()) {
            right->child[0] = node->child[2];
            right->child[1] = node->child[3];
        }

        node->count = 1;
        node->keys[1] = 0;
        node->keys[2] = 0;
        node->child[2] = nullptr;
        node->child[3] = nullptr;

        rightSplit = right;
        return true;
    }

    static void inorderRec(const TTNode* node) {
        if (!node) return;
        if (node->isLeaf()) {
            std::cout << node->keys[0] << ' ';
            if (node->count == 2) std::cout << node->keys[1] << ' ';
            return;
        }
        inorderRec(node->child[0]);
        std::cout << node->keys[0] << ' ';
        inorderRec(node->child[1]);
        if (node->count == 2) {
            std::cout << node->keys[1] << ' ';
            inorderRec(node->child[2]);
        }
    }
};

int main() {
    std::cout << "=== 1. BST Deletions (Slide 16 tree) ===\n";
    BST bst;
    for (int x : {60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 90}) bst.insert(x);
    bst.printInorder("Initial");
    bst.remove(45);
    bst.printInorder("After remove 45 (leaf)");
    bst.remove(85);
    bst.printInorder("After remove 85 (1-child)");
    bst.remove(20);
    bst.printInorder("After remove 20 (2-child)");
    bst.remove(60);
    bst.printInorder("After remove 60 (root, 2-child)");

    std::cout << "\n=== 2. BST 2-child edge cases (Slide 23 & succ==right) ===\n";
    BST bst2;
    for (int x : {60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 35}) bst2.insert(x);
    bst2.printInorder("Slide 23 initial");
    bst2.remove(20); // succ is 30, which has right child 35
    bst2.printInorder("After remove 20 (succ 30 had right child 35)");
    bst2.remove(65);
    bst2.remove(60); // succ is 70 == root->right
    bst2.printInorder("After remove 65, then 60 (succ == del->right)");

    std::cout << "\n=== 3. 2-3 Tree Lecture Trace (base {10,30,40,20} + 39,38,37,36) ===\n";
    TwoThreeTree ttLecture;
    for (int x : {10, 30, 40, 20}) ttLecture.insert(x);
    ttLecture.printLevels("Base tree");
    for (int x : {39, 38, 37, 36}) {
        ttLecture.insert(x);
        std::cout << "-- Insert " << x << " --\n";
        ttLecture.printLevels("Levels");
    }
    ttLecture.printInorder("Sorted inorder");

    std::cout << "\n=== 4. 2-3 Tree Standalone Sequence (39, 40, 38, 37, 36) ===\n";
    TwoThreeTree ttFresh;
    for (int x : {39, 40, 38, 37, 36}) ttFresh.insert(x);
    ttFresh.printLevels("Final levels");
    ttFresh.printInorder("Sorted inorder");
    std::cout << "Search 37: " << ttFresh.search(37)
              << ", Search 35: " << ttFresh.search(35) << "\n";
    return 0;
}
```

Khi biên dịch bằng `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`, chương trình thoát với mã `0`, không có cảnh báo trình biên dịch và không có lỗi hay rò rỉ bộ nhớ trên AddressSanitizer/UBSan:

```text
=== 1. BST Deletions (Slide 16 tree) ===
Initial (h=4): 5 10 15 20 30 40 45 60 65 70 85 90 
After remove 45 (leaf) (h=4): 5 10 15 20 30 40 60 65 70 85 90 
After remove 85 (1-child) (h=4): 5 10 15 20 30 40 60 65 70 90 
After remove 20 (2-child) (h=4): 5 10 15 30 40 60 65 70 90 
After remove 60 (root, 2-child) (h=4): 5 10 15 30 40 65 70 90 

=== 2. BST 2-child edge cases (Slide 23 & succ==right) ===
Slide 23 initial (h=5): 5 10 15 20 30 35 40 45 60 65 70 85 
After remove 20 (succ 30 had right child 35) (h=4): 5 10 15 30 35 40 45 60 65 70 85 
After remove 65, then 60 (succ == del->right) (h=4): 5 10 15 30 35 40 45 70 85 

=== 3. 2-3 Tree Lecture Trace (base {10,30,40,20} + 39,38,37,36) ===
Base tree:
  L1: [30] 
  L2: [10 20] [40] 
-- Insert 39 --
Levels:
  L1: [30] 
  L2: [10 20] [39 40] 
-- Insert 38 --
Levels:
  L1: [30 39] 
  L2: [10 20] [38] [40] 
-- Insert 37 --
Levels:
  L1: [30 39] 
  L2: [10 20] [37 38] [40] 
-- Insert 36 --
Levels:
  L1: [37] 
  L2: [30] [39] 
  L3: [10 20] [36] [38] [40] 
Sorted inorder: 10 20 30 36 37 38 39 40 

=== 4. 2-3 Tree Standalone Sequence (39, 40, 38, 37, 36) ===
Final levels:
  L1: [37 39] 
  L2: [36] [38] [40] 
Sorted inorder: 36 37 38 39 40 
Search 37: 1, Search 35: 0
```

Kết quả chạy khớp hoàn toàn với từng phép tính tay: ở mục 1, `h=4` giữ nguyên suốt `45, 85, 20, 60`; ở mục 2, xóa `20` trên cây Slide 23 làm chiều cao giảm từ `5` xuống `4` vì `35` được đẩy lên tầng cũ của `30` (`40->left = 35`); và ở mục 3, chèn `36` kích hoạt phép tách lan truyền biến `[30 39]` thành gốc `[37]` đứng trên `[30]` và `[39]`.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **Cho rằng *inorder successor* luôn là nút lá** — *Inorder successor* không có con *trái* vì nếu có thì trong cây con phải đã tồn tại khóa nhỏ hơn (`S20`). Tuy nhiên nó vẫn có thể có **con phải** (như nút `30` có con phải `35` ở `S23`). Gán `prev->left = nullptr` thay vì `prev->left = succ->right` sẽ làm rơi mất cây con đó.
- **Quên nhánh `succ == del->right`** — Khi `del->right->left == nullptr`, con trỏ `prev` vẫn giữ nguyên là `del` (`S21`). Sửa `prev->left` thay vì `prev->right` sẽ ghi đè mất `del->left` và phá hỏng cây.
- **Truyền `Node*` theo giá trị trong hàm chèn/xóa đệ quy** — Viết `void insert(Node* root, int key)` chỉ sửa bản sao cục bộ trên stack; cần dùng `Node*&` hoặc trả về `Node*` rồi gán `root->left = ...` (`S9–S10`).
- **Nhầm lẫn chiều cao đếm nút (từ 1) và đếm cạnh (từ 0)** — Theo chiều cao đếm nút của bài giảng (`S24–S26`), một gốc đơn lẻ có $H = 1$ và $N_{\max} = 2^H - 1$. Theo chiều cao đếm cạnh, một gốc có $h = 0$ và $N_{\max} = 2^{h+1} - 1$. Không bao giờ trộn hai quy ước trong cùng một phép tính cận hoặc hệ số cân bằng.
- **Nghĩ rằng cây 2-3 gắn thêm lá ở đáy khi bị tràn** — Phép tách đẩy khóa giữa *lên trên* trong khi giữ hai nửa tách ở lại tầng hiện tại (`S47–S51`). Chỉ **tách gốc** mới làm tăng chiều cao, nhờ đó mọi lá luôn giữ độ sâu bằng nhau.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Phép chèn đệ quy trên BST gắn lá mới như thế nào? | Sửa liên kết `nullptr` qua `Node*&` hoặc trả về `Node*` để gán `parent->left`/`right` | Mọi phép chèn trên BST (`S8–S10`) |
| Xóa nút BST có 0, 1 hoặc 2 con ra sao? | Lá $\to$ `nullptr`; 1 con $\to$ cha nhận nuôi con; 2 con $\to$ chép *inorder successor* (hoặc *predecessor*) và nối `succ->right` | Xóa khóa có mặt trong BST (`S14–S22`) |
| Cận chiều cao và số phép so sánh của BST là gì? | $H_{\min} = \lfloor \log_2 N \rfloor + 1$ (tối đa $2^H - 1$ nút); $H_{\max} = N$ (chuỗi lệch thẳng, $O(N)$) | Chiều cao đếm nút bắt đầu từ 1 (`S24–S31`) |
| Khi nào cây nhị phân cân bằng chiều cao? | Tại mọi nút $u$, $\text{BF}(u) = H_L(u) - H_R(u) \in \{-1, 0, +1\}$ một cách đệ quy | Định nghĩa cân bằng chiều cao nới lỏng (`S27–S28`) |
| Cây 2-3 giữ cân bằng hoàn hảo bằng cách nào? | 2-node (1 khóa, 2 con) và 3-node (2 khóa, 3 con) tách từ dưới lên; chiều cao chỉ tăng khi tách gốc | Mọi chuỗi phép chèn tùy ý (`S33–S51`) |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Inorder successor | Khóa nhỏ nhất lớn hơn hẳn khóa của nút đang xét; với nút BST có hai con, là nút trái nhất của cây con phải (`S19–S20`). |
| `prev` pointer | Con trỏ theo sau cha được cập nhật cùng con trỏ tìm kiếm (`prev = succ; succ = succ->left`) để nối lại liên kết của cha `succ` trong một lượt (`S22`). |
| Skewed (degenerate) tree | Cây lệch thẳng: BST suy biến thành chuỗi đơn ($N = H$), làm tìm/chèn/xóa rơi về $O(N)$ như danh sách liên kết (`S12`, `S24`, `S32`). |
| Full binary tree | Cây nhị phân đầy chiều cao $H$ chứa tối đa $2^H - 1$ nút, mọi tầng đều được lấp kín (`S24–S25`). |
| Balance factor (`BF`) | Hệ số cân bằng $H_L - H_R$ tại một nút; cân bằng chiều cao nới lỏng yêu cầu $\text{BF} \in \{-1, 0, +1\}$ tại mọi nút (`S27–S28`). |
| 2-node | Nút trong cây 2-3 giữ 1 khóa và có 0 con (lá) hoặc 2 con (`left < key < right`) (`S35`, `S37`). |
| 3-node | Nút trong cây 2-3 giữ 2 khóa ($k_1 < k_2$) và có 0 con (lá) hoặc 3 con (`left < k_1 < middle < k_2 < right`) (`S35`, `S38`). |
| Node splitting | Thao tác tách nút giải quyết tràn 3 khóa $(a, b, c)$ trên cây 2-3 bằng cách tạo hai 2-node $[a]$, $[c]$ và đẩy khóa giữa $b$ lên trên (`S47–S51`). |

## Câu hỏi ôn tập

1. Giải thích vì sao phép chèn trên BST không bao giờ phải sắp xếp lại con trỏ ở giữa cây, trong khi phép xóa trên BST có thể phải nối lại con trỏ ở các nút trong.
2. Đối chiếu `void insert(Node*& root, int key)` với `Node* insert(Node* root, int key)`: mỗi hàm cập nhật con trỏ ở nút cha như thế nào khi tạo ra một lá mới?
3. Vì sao không thể xóa một nút BST có hai con bằng cách nối thẳng cả hai cây con của nó vào nút cha?
4. Chứng minh *inorder successor* của một nút BST có hai con luôn không có con trái, và giải thích vì sao nó vẫn có thể có con phải.
5. Xuất phát từ cây ban đầu ở Slide 16 (`{60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 90}`), theo dõi phép xóa trực tiếp nút `40` (trước mọi phép xóa khác). Trường hợp đặc biệt nào của phép xóa 2 con được kích hoạt?
6. Tìm lỗi trong đoạn code C++ xóa nút BST hai con sau đây:
   ```cpp
   Node* prev = del;
   Node* succ = del->right;
   while (succ->left) { prev = succ; succ = succ->left; }
   del->key = succ->key;
   prev->left = succ->right;
   delete succ;
   ```
7. Một cây nhị phân có chiều cao đếm nút (bắt đầu từ 1) là $H = 5$. Số nút tối thiểu và tối đa của cây là bao nhiêu? Chiều cao tối thiểu cho $N = 20$ nút là bao nhiêu?
8. Tính hệ số cân bằng $\text{BF}(u) = H_L(u) - H_R(u)$ của nút `20` và nút `70` trong cây ban đầu ở Slide 16. Toàn bộ cây ban đầu đó có cân bằng chiều cao theo quy tắc $\{-1, 0, +1\}$ không?
9. Dùng cây 2-3 gồm 16 khóa ở Slide 36, theo dõi lần lượt phép chèn `125` rồi chèn `122`. Nút nào bị tách và điều gì xảy ra với các nút cha?
10. Giả sử bạn chèn dãy khóa `1, 2, 3, 4, 5, 6, 7` theo thứ tự tăng dần nghiêm ngặt vào (a) một BST chuẩn và (b) một cây 2-3 ban đầu rỗng. So sánh chiều cao thu được và giải thích vì sao chi phí tìm kiếm của hai cây phân tách hẳn khi $N$ lớn lên.

<details>
<summary>Supplementary — đáp án gợi ý</summary>

1. Phép chèn luôn tìm kiếm tới khi gặp con trỏ `nullptr`, nên nút mới luôn nằm ở vị trí lá không có con bên dưới (`S3`). Phép xóa có thể nhắm vào nút trong đang quản lý một hoặc hai cây con, nên phải nối lại con trỏ từ cha và/hoặc từ cha của nút thế chỗ để giữ các cây con gắn kết đúng thứ tự (`S13–S22`).
2. `Node*& root` truyền một bí danh của con trỏ bên gọi (`root_` hoặc `parent->left`/`right`), nên gán `root = new Node(key)` sửa trực tiếp biến đó. `Node* insert(Node* root, int key)` truyền bản sao theo giá trị và trả về gốc cây con, nên bên gọi tự cập nhật qua `root->left = insert(root->left, key)` (`S9–S10`).
3. Nút cha chỉ có đúng một ô con trỏ (`left` hoặc `right`) cho vị trí nút bị xóa. Nó không thể chứa hai tham chiếu tới cả hai cây con, và gắn tùy ý một cây con dưới cây con kia sẽ vi phạm cấu trúc nhị phân hoặc bất biến thứ tự BST (`S17`).
4. Nếu `succ` có con trái `L`, thì `L` vẫn nằm trong `del->right` và thỏa `L->key < succ->key`, mâu thuẫn với việc `succ` là nút trái nhất (nhỏ nhất) của `del->right` (`S20`). Không có điều kiện nào cấm `succ` chứa các khóa lớn hơn `succ->key` nhưng nhỏ hơn cha của `succ`, nên `succ->right` hoàn toàn có thể khác null (`S22`).
5. Nút `40` có hai con (`30` và `45`). Con phải `45` có `left == nullptr`, nên `succ == 45 == del->right` (`prev == del`, kích hoạt trường hợp đặc biệt ở `S21`). `40->key` đổi thành `45`, `40->right` gán bằng `45->right` (`nullptr`), và `45` được giải phóng.
6. Khi `del->right->left == nullptr`, vòng `while` không chạy lần nào nên `prev == del`. Dòng `prev->left = succ->right;` ghi đè mất `del->left`, làm rơi toàn bộ cây con trái của `del` và để `del->right` trỏ lơ lửng sau `delete succ`. Sửa bằng nhánh `if (prev == del) prev->right = succ->right; else prev->left = succ->right;`.
7. Số nút tối thiểu khi $H = 5$: $N_{\min} = 5$. Số nút tối đa: $N_{\max} = 2^5 - 1 = 31$. Với $N = 20$ nút, $H_{\min}(20) = \lfloor \log_2 20 \rfloor + 1 = 4 + 1 = 5$ (vì $2^4 - 1 = 15 < 20 \le 31 = 2^5 - 1$).
8. Tại `20`, $H_L = 2$ (`10 -> {5, 15}`) và $H_R = 2$ (`40 -> {30, 45}`), nên $\text{BF}(20) = 0$. Tại `70`, $H_L = 1$ (`65`) và $H_R = 2$ (`85 -> 90`), nên $\text{BF}(70) = 1 - 2 = -1$. Mọi nút khác trên cây Slide 16 ban đầu cũng có $\text{BF} \in \{-1, 0, +1\}$, nên cả cây cân bằng chiều cao.
9. Trên cây Slide 36, `125` đi qua `R` (`[120 | 150]`) $\to$ `M` (`[130 | 140]`), làm tràn `[130 | 140]` thành `(125, 130, 140)`. Lá tách thành `[125]` và `[140]`, đẩy `130` lên `[120 | 150]`. Kế đó `[120 | 150]` tràn thành `(120, 130, 150)` với 4 con (`[100 | 110], [125], [140], [160]`), tách thành `[120]` (`[100 | 110], [125]`) và `[150]` (`[140], [160]`) rồi đẩy `130` lên gốc `[50 | 90]`. Vì gốc `[50 | 90]` cũng là 3-node, nó tràn thành `(50, 90, 130)` và tách thành gốc mới `[90]` phía trên `[50]` (các con `[20]`, `[70]`) và `[130]` (các con `[120]`, `[150]`), tăng chiều cao từ 3 lên 4. Sau đó `122` rơi thẳng vào lá `[125]` $\to$ `[122 | 125]` mà không gây tách.
10. (a) BST chuẩn tạo thành chuỗi lệch phải có chiều cao $H = 7$ (tìm kiếm $O(N)$). (b) Chèn `1..7` vào cây 2-3 cho cây cân bằng hoàn hảo chiều cao 3: gốc `[4]`, hai nút trong `[2]` và `[6]`, bốn lá `[1]`, `[3]`, `[5]`, `[7]`. Khi $N$ tăng lên, chiều cao BST tăng tuyến tính theo $N$ trong khi chiều cao cây 2-3 giữ ở $\Theta(\log N)$.

</details>

## Tài liệu tham khảo

- **dbtien** — *Data Structures: BST Operations & 2-3 Trees*, local lecture, slides 1–51 (`S1–S51`).

[[vi/Library/data-structures-and-algorithms/trees-and-binary-search-trees|Trước · Cây và cây tìm kiếm nhị phân]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và Giải thuật]] · [[vi/Library/data-structures-and-algorithms/balanced-search-trees|Tiếp · Cây tìm kiếm cân bằng]]
