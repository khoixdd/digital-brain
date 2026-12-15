---
title: "Bài 5 — Cây tìm kiếm cân bằng: B-Tree, AVL, 2-3-4 và Red-Black Tree"
note_id: "data-structures-and-algorithms-balanced-search-trees"
lang: vi
type: article
description: "Cách B-Tree, cây AVL, cây 2-3-4 và cây Red-Black giữ chiều cao O(log n) dưới các phép chèn và xóa động."
subject: "data-structures-and-algorithms"
order: 5
tags: ["data-structures", "algorithms", "balanced-trees", "b-trees", "avl-trees", "red-black-trees"]
sources:
  - "dbtien — Data Structures: Balanced Search Trees — B-Trees, AVL, 2-3-4 & Red-Black Trees (local lecture, slides 1–55)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "6f7da6de046d"
---

> [!info] Cách đọc ghi chú này
> - **Nguồn & quy ước** — Ghi chú bám sát bộ slide bài giảng tuần 5 (`dbtien — Data Structures: Balanced Search Trees — B-Trees, AVL, 2-3-4 & Red-Black Trees`, slide 1–55). Ký hiệu kiểu **(S17)** chỉ slide 17, tính trang tiêu đề là S1.
> - **Thứ tự đọc** — Đọc sau [[vi/Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Bài 4 — Thao tác BST và cây 2-3]], nơi giới thiệu cây tìm kiếm nhị phân (BST) và phép tách nút đi lên của cây 2-3. Mọi cơ chế được trình bày đầy đủ trong phần văn bản chính trước các hộp tự kiểm tra thu gọn và mã nguồn C++17.
> - **Phần bổ sung (Supplementary)** — Các mục ghi chú **Supplementary** đối chiếu quy ước giáo trình (như bậc $m$ theo Knuth so với bậc tối thiểu $t$ theo CLRS) và làm rõ lỗi ghi nhãn trong hình vẽ quay kép ở slide 35. Nội dung đang chờ tác giả duyệt.

> [!abstract] Nguồn và phạm vi
> Nội dung bao gồm: đánh giá cây 2-3 so với BST cân bằng, vì sao dựng lại toàn bộ cây bằng mảng không phù hợp cho dữ liệu động, B-Tree bậc $m$ (động lực lưu trữ đĩa, vết tách nút khi chèn, duyệt inorder, tổng quan xóa), cây AVL (hệ số cân bằng $\text{BF} = H_R - H_L$, phép quay đơn LL/RR và quay kép LR/RL, vết ví dụ slide 36), cây 2-3-4 chèn từ trên xuống (top-down), và cây Red-Black như biểu diễn nhị phân của cây 2-3-4 (sơ đồ MMead được trích dẫn trong bài giảng).

## Vì sao bài học này quan trọng

Giả sử bạn chèn dãy khóa đã sắp tăng dần `10, 20, 30, 40, 50, 60, 70, 80` vào một cây tìm kiếm nhị phân (BST) thông thường. Mỗi khóa mới đều rẽ sang phải nút trước đó, làm cây suy biến thành danh sách liên kết cao $8$. Lúc này tìm kiếm tốn $O(n)$ bước thay vì $O(\log n)$. Ngược lại, hãy xét hàng triệu bản ghi chỉ mục lưu trên đĩa: ngay cả một cây nhị phân cân bằng hoàn hảo cho $10^7$ khóa vẫn cao khoảng $23$ tầng, và nếu mỗi lần thăm nút là một lần đọc đĩa chậm chạp, $23$ lượt I/O cho một lần tra cứu vẫn quá đắt.

Các cây tìm kiếm cân bằng giải quyết cả hai bài toán bằng hai hướng bổ trợ nhau: **mở rộng số nhánh mỗi nút** để cây trên đĩa cực kỳ nông (B-Tree), hoặc **tái cấu trúc liên kết cục bộ** qua phép quay hay đổi màu để cây nhị phân trong RAM luôn giữ chiều cao $O(\log n)$ mà không phải dựng lại toàn bộ cây (cây AVL, 2-3-4 và Red-Black).

**Lộ trình**

1. Vì sao cây nhiều nhánh và phép quay vượt trội hơn cách dựng lại cây từ mảng (S3–S8, S23–S27).
2. B-Tree bậc $m$: động lực đọc khối đĩa, các bất biến và vết tách nút lan truyền (S9–S22).
3. Cây AVL: bất biến cân bằng chiều cao, phép quay đơn và quay kép, các vết từ slide 36 (S28–S37).
4. Cây 2-3-4 và Red-Black Tree: tách nút một lượt từ trên xuống qua đổi màu và quay (S38–S55).
5. Thực hành: mã C++17 đã kiểm chứng cho phép chèn B-Tree bậc 5 và bộ kiểm tra bất biến AVL.

**Trước khi bắt đầu** — [[vi/Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Bài 4 — Thao tác BST và cây 2-3]] (bất biến thứ tự BST, duyệt inorder và phép tách nút cây 2-3 đi lên) · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và giải thuật]]

## 1. Vì sao cần cây nhiều nhánh và cây có phép quay?

*Lý thuyết — Slide 3–8, 23–27*

### 1.1 Đánh giá cây 2-3 và đánh đổi giữa cây nhị phân với cây nhiều nhánh

Cây 2-3 luôn cân bằng hoàn toàn — mọi lá đều nằm ở cùng độ sâu — nên tìm kiếm luôn đạt hiệu năng $O(\log n)$ bất chấp thứ tự chèn (S3). Dù thao tác tách và gộp nút khi cập nhật trông có vẻ tốn thêm công, phân tích toán học chứng minh phần chi phí duy trì cấu trúc này không đáng kể so với chi phí định vị vị trí cần tìm hoặc chèn (S4).

Tuy nhiên, có một khác biệt tinh tế giữa cây đặt trong **bộ nhớ chính (RAM)** và cây đặt trên **bộ nhớ ngoài (đĩa)** (S5–S8):

- Cây 2-3 *thấp hơn* một BST cân bằng, nhưng **chỉ giảm chiều cao không làm tìm kiếm trong RAM nhanh hơn** (S6). Bên trong một 3-node chứa hai khóa, thao tác tìm kiếm có thể phải so sánh tối đa hai lần để chọn một trong ba nhánh, bù trừ lại phần chiều cao giảm đi.
- Một BST cân bằng tối ưu thực chất tối thiểu hóa tổng số phép so sánh cho các thao tác bảng trong RAM (S6), nhưng giữ cân bằng cho BST thường dưới chèn/xóa tùy ý lại khó. Vì thế, cây 2-3 là một **giải pháp dung hòa**: chấp nhận cấu trúc rộng hơn một chút để dễ giữ cân bằng (S7).
- Cho mỗi nút có nhiều hơn 3 con sẽ làm tìm kiếm trong RAM *chậm đi* vì tốn thêm phép so sánh trong nút — **trừ khi dữ liệu nằm trên bộ nhớ ngoài**, nơi mỗi lần lấy một nút tốn một lần truy cập đĩa đắt đỏ (S8).

### 1.2 Vì sao cách dựng lại brute-force không đáp ứng được

Trước khi xét phép quay, bài giảng so sánh hai chiến lược giữ cân bằng cho cây nhị phân (S23–S27):

1. **Cân bằng cục bộ liên tục** — điều chỉnh cây ngay trong lúc chèn hoặc xóa (cách làm của cây AVL và Red-Black) (S24).
2. **Dựng lại định kỳ theo kiểu brute-force** — duyệt inorder một BST mất cân bằng để thu toàn bộ khóa đã sắp vào mảng `data[]`, rồi đệ quy chèn phần tử giữa của từng đoạn con (S25–S26):

$$
\text{mid} = \left\lfloor \frac{\text{first} + \text{last}}{2} \right\rfloor, \quad \text{insert}(\text{data}[\text{mid}]), \quad \text{recurse on } [\text{first}, \text{mid}-1] \text{ and } [\text{mid}+1, \text{last}]
$$

Phép đệ quy chia đôi này tạo ra một BST có chiều cao nhỏ nhất, **nhưng thất bại với bài toán dữ liệu động** (S27):

- Phải sao chép toàn bộ phần tử (hoặc con trỏ tới chúng) vào mảng trước khi dựng lại, gây ràng buộc kích thước cố định hoặc tốn chi phí cấp phát lại.
- Nếu dữ liệu đến trực tiếp từ người dùng thay vì từ BST có sẵn, ta còn phải sắp xếp mảng trước.
- Khi chèn và xóa diễn ra thường xuyên, mỗi lần dựng lại toàn bộ cây tốn $\Theta(n)$ thay vì xử lý cục bộ $O(\log n)$.

<details>
<summary>Tự kiểm tra — Vì sao việc giảm chiều cao cây nhờ dùng 3-node KHÔNG tự động làm tìm kiếm trong RAM nhanh hơn?</summary>

Trong RAM, mỗi phép so sánh khóa có chi phí gần như nhau. Dù 3-node giảm chiều cao cây theo hệ số $\log_2 3 \approx 1{,}585$, việc rẽ nhánh giữa 3 con đòi hỏi tới 2 phép so sánh tại mỗi nút thay vì 1, nên tổng số phép so sánh vẫn là $O(\log_2 n)$. Nút nhiều nhánh chỉ thắng áp đảo khi chi phí **nạp nút** (như đọc khối đĩa) lớn hơn nhiều so với phép so sánh trên CPU.

</details>

## 2. B-Tree: tổng quát hóa cây 2-3 cho bộ nhớ ngoài

*Lý thuyết — Slide 9–22*

### 2.1 Động lực khối đĩa và định nghĩa B-Tree bậc m

Khi bảng dữ liệu nằm trên bộ nhớ ngoài (đĩa cứng hoặc SSD), mỗi lần đọc một nút sẽ kéo cả một trang/khối (block/page) vào RAM (S9–S10). Một khi khối đó đã nằm trong bộ nhớ chính, việc so sánh hàng chục hay hàng trăm khóa bên trong nút nhanh hơn gấp nhiều lần so với việc đi tìm đọc khối tiếp theo từ đĩa. Do đó, cây tìm kiếm ngoài tối đa hóa **fanout** (số nhánh con) để mỗi nút chứa nhiều khóa và con trỏ nhất có thể, ép chiều cao cây xuống thấp nhất (S10–S11).

Giống BST (1 khóa, 2 con) và cây 2-3 (2 khóa, 3 con), một nút trong của B-Tree có $k$ khóa tăng dần đóng vai trò **khóa phân cách** chia $k+1$ cây con (S12–S13):

- Cây con $C_0$ chứa các khóa $< K_0$.
- Mỗi cây con giữa $C_i$ ($1 \le i < k$) chứa các khóa nằm giữa $K_{i-1}$ và $K_i$.
- Cây con $C_k$ chứa các khóa $\ge K_{k-1}$ (hoặc $> K_{k-1}$ với khóa phân biệt).

Lý tưởng nhất là mọi nút trong đều có đủ $m$ con và $m - 1$ khóa, nhưng giữ đầy cứng như vậy dưới chèn/xóa là bất khả thi (S14). Thay vào đó, **B-Tree bậc $m$** (quy ước Knuth trong slide, S15–S16) cho phép số khóa dao động trong một khoảng an toàn nhưng vẫn bắt buộc **mọi lá nằm cùng một mức**:

| Thuộc tính | Nút trong khác gốc | Nút lá | Nút gốc (ngoại lệ) |
| --- | --- | --- | --- |
| Số khóa $k$ | $\lfloor m/2 \rfloor \le k \le m - 1$ | $\lfloor m/2 \rfloor \le k \le m - 1$ | $1 \le k \le m - 1$ |
| Số con | $k + 1$ (từ $\lfloor m/2 \rfloor + 1$ đến $m$) | $0$ | $2 \le c \le m$ (hoặc $0$ nếu gốc là lá) |
| Giá trị cụ thể khi $m = 5$ | $2$ đến $4$ khóa, $3$ đến $5$ con | $2$ đến $4$ khóa | $1$ đến $4$ khóa, $2$ đến $5$ con |

Từ bảng trên có hai hệ quả quan trọng (S16–S17, S22):

1. **Cây 2-3 chính là B-Tree bậc $m = 3$**: $\lfloor 3/2 \rfloor = 1$ khóa tối thiểu ($2$ con) và $3 - 1 = 2$ khóa tối đa ($3$ con).
2. **Lý do có ngoại lệ ở gốc**: mỗi khi gốc bị tràn và tách đôi, một gốc mới được tạo ra chỉ chứa **1 khóa được đẩy lên** và **2 con** (S22). Nếu ép gốc cũng phải có tối thiểu $\lfloor m/2 \rfloor$ khóa, cây bậc $m \ge 4$ sẽ không bao giờ tăng được chiều cao.

> [!note] Supplementary — Quy ước bậc $m$ (Knuth) và bậc tối thiểu $t$ (CLRS)
> Bài giảng dùng **bậc $m$** theo Knuth, trong đó $m$ là số con *tối đa* của một nút (S15–S16). Với $m = 5$, các nút khác gốc chứa từ $\lfloor 5/2 \rfloor = 2$ đến $4$ khóa. Ngược lại, sách *Introduction to Algorithms* (CLRS) định nghĩa B-Tree theo **bậc tối thiểu $t \ge 2$**, trong đó mỗi nút khác gốc chứa từ $t - 1$ đến $2t - 1$ khóa (và từ $t$ đến $2t$ con), tương ứng với quy ước Knuth khi $m = 2t$ (số chẵn). Luôn kiểm tra kỹ tài liệu đang dùng tham số $m$ hay $t$.

### 2.2 Vết minh họa: chèn 55 vào B-Tree bậc 5

Với B-Tree bậc $m = 5$, mỗi nút chứa tối đa $4$ khóa ($5$ con), và mọi nút khác gốc phải có tối thiểu $\lfloor 5/2 \rfloor = 2$ khóa ($3$ con). Slide 17–21 minh họa cây 3 tầng với gốc `[20, 30]`, con thứ ba của gốc là nút trong `[35, 48, 60, 68]`, và con giữa nằm giữa `48` và `60` là lá đầy `[50, 56, 57, 58]`. Để cây đủ 3 tầng hoàn chỉnh và chạy được bằng code, sơ đồ dưới đây ghép đúng các nút từ slide với các lá lân cận hợp lệ (`[5, 10]`, `[22, 25]`, `[31, 32]`, `[40, 45]`, `[62, 65]`, `[70, 75]`):

```mermaid
flowchart TD
    R["[20, 30]"] --> L1A["[5, 10]"]
    R --> L1B["[22, 25]"]
    R --> N1["[35, 48, 60, 68]"]
    N1 --> G0["[31, 32]"]
    N1 --> G1["[40, 45]"]
    N1 --> G2["[50, 56, 57, 58]"]
    N1 --> G3["[62, 65]"]
    N1 --> G4["[70, 75]"]
```

*Cách đọc sơ đồ:* Các khóa trong cùng ngoặc vuông nằm trong cùng một nút; các mũi tên từ `[20, 30]` trỏ từ trái sang phải ứng với khoảng $<20$, $[20,30]$ và $>30$. Tương tự, mũi tên giữa đi ra từ `[35, 48, 60, 68]` trỏ tới lá `[50, 56, 57, 58]` chứa các khóa nằm giữa `48` và `60`.

Bây giờ hãy theo dõi từng bước khi **chèn `55`** (S18–S21):

1. **Tìm lá đích (S18)**: Tại gốc `[20, 30]`, vì $55 > 30$ nên đi theo con thứ 3 là `[35, 48, 60, 68]`. Vì $48 < 55 < 60$, đi tiếp vào con thứ 3 là lá `[50, 56, 57, 58]`.
2. **Chèn và phát hiện tràn lá (S18)**: Đặt `55` đúng thứ tự tạo ra `[50, 55, 56, 57, 58]` — tức $5$ khóa, vượt quá giới hạn $m - 1 = 4$.
3. **Tách lá (S18–S19)**: Đẩy khóa giữa **`56`** lên nút cha. Lá trái giữ hai khóa nhỏ `[50, 55]`, lá phải mới giữ hai khóa lớn `[57, 58]`. Cả hai lá đều đạt tối thiểu $2$ khóa.
4. **Nút cha bị tràn với 5 khóa và 6 con (S19–S20)**: Đưa `56` vào `[35, 48, 60, 68]` tạo thành `[35, 48, 56, 60, 68]` gồm $5$ khóa và $6$ con trỏ: `[31, 32]`, `[40, 45]`, `[50, 55]`, `[57, 58]`, `[62, 65]`, `[70, 75]`.
5. **Tách nút trong và chia lại con trỏ (S20–S21)**: Đẩy khóa giữa **`56`** tiếp lên gốc. Vì đây là *nút trong*, ta phải chia đều cả $6$ con trỏ của nó (S20):
   - Nút trái `[35, 48]` nhận $3$ con đầu: `[31, 32]`, `[40, 45]`, `[50, 55]`.
   - Nút phải `[60, 68]` nhận $3$ con sau: `[57, 58]`, `[62, 65]`, `[70, 75]`.
6. **Gốc tiếp nhận `56` (S20–S21)**: Gốc `[20, 30]` trở thành `[20, 30, 56]` ($3 \le 4$ khóa) với $4$ con: `[5, 10]`, `[22, 25]`, `[35, 48]` và `[60, 68]`. Quá trình tách dừng lại và chiều cao cây không tăng!

```mermaid
flowchart TD
    R["[20, 30, 56]"] --> L1A["[5, 10]"]
    R --> L1B["[22, 25]"]
    R --> N1L["[35, 48]"]
    R --> N1R["[60, 68]"]
    N1L --> G0["[31, 32]"]
    N1L --> G1["[40, 45]"]
    N1L --> G2A["[50, 55]"]
    N1R --> G2B["[57, 58]"]
    N1R --> G3["[62, 65]"]
    N1R --> G4["[70, 75]"]
```

<details>
<summary>Tự kiểm tra — Điều gì xảy ra nếu nút gốc ban đầu đã chứa đầy 4 khóa [10, 20, 30, 40] khi 56 được đẩy lên?</summary>

Thêm `56` làm gốc có 5 khóa `[10, 20, 30, 40, 56]` và 6 con, gây tràn tại gốc. Tách gốc sẽ đẩy `30` lên tạo một **gốc mới `[30]`** (1 khóa, 2 con — hợp lệ nhờ ngoại lệ gốc), còn `[10, 20]` (3 con) làm con trái và `[40, 56]` (3 con) làm con phải. Chiều cao của mọi lá đồng loạt tăng từ 3 lên 4.

</details>

### 2.3 Duyệt inorder và tổng quan thao tác xóa

Để xuất toàn bộ khóa theo thứ tự tăng dần, B-Tree dùng phép **duyệt inorder tổng quát** (S22): với nút có các khóa $K_0, \dots, K_{k-1}$ và các con $C_0, \dots, C_k$, lần lượt duyệt $C_0$, thăm $K_0$, duyệt $C_1$, thăm $K_1$, $\dots$, thăm $K_{k-1}$, rồi duyệt $C_k$.

Thao tác xóa đối xứng ngược với thao tác chèn (S17):

1. Nếu khóa cần xóa nằm ở nút trong, hoán đổi nó với khóa tiền nhiệm inorder (khóa lớn nhất bên cây con trái) hoặc kế nhiệm inorder (khóa nhỏ nhất bên cây con phải) để đưa bài toán về xóa tại **nút lá**.
2. Nếu sau khi xóa, một nút khác gốc còn ít hơn $\lfloor m/2 \rfloor$ khóa (**thiếu khóa / underflow**), trước hết thử **mượn (redistribute)** một khóa từ nút anh em liền kề đang có $> \lfloor m/2 \rfloor$ khóa bằng cách xoay khóa phân cách qua nút cha.
3. Nếu không có nút anh em liền kề nào dư khóa (cả hai đều đang ở mức tối thiểu $\lfloor m/2 \rfloor$), **gộp (merge)** nút thiếu khóa, nút anh em và khóa phân cách ở cha thành một nút gồm $2\lfloor m/2 \rfloor$ khóa ($\le m - 1$). Phép gộp có thể lan ngược lên cha; nếu gốc bị rút về $0$ khóa, con duy nhất của nó trở thành gốc mới và chiều cao cây giảm đi $1$.

## 3. Cây AVL: cân bằng chiều cao cục bộ bằng phép quay

*Lý thuyết — Slide 28–37*

### 3.1 Bất biến chiều cao và hệ số cân bằng

Do Adelson-Velskii và Landis đề xuất (ban đầu gọi là *admissible tree*, S28), **cây AVL** giữ BST cân bằng *cục bộ* ngay sau mỗi lần cập nhật thay vì chờ dựng lại toàn cây. Bất biến cốt lõi là:

> Tại mọi nút $u$, chiều cao của cây con trái và cây con phải chênh nhau không quá $1$.

Theo quy ước trong bài giảng (S29), quy ước chiều cao con trỏ `nullptr` là $H(\text{null}) = 0$ và chiều cao nút lá là $1$. Khi đó **hệ số cân bằng (balance factor)** tại nút $u$ là:

$$
\text{BF}(u) = H(u.\text{right}) - H(u.\text{left}) \in \{-1, 0, +1\}
$$

Theo quy ước dấu này, $\text{BF}(u) > 0$ nghĩa là nút $u$ **lệch phải**, $\text{BF}(u) < 0$ là **lệch trái**, và $\text{BF}(u) = 0$ là hai nhánh bằng chiều cao.

Khác với cây 2-3, cây AVL **không** bắt buộc phải cân bằng *hoàn hảo* (các lá có thể lệch nhau một chút về độ sâu, S30). Tuy vậy, điều kiện $|\text{BF}| \le 1$ vẫn đảm bảo cây $n$ nút luôn có chiều cao $h < 1{,}44 \log_2(n + 2)$, giúp tìm kiếm đạt $O(\log n)$ — gần tương đương BST có chiều cao nhỏ nhất (S30). Hơn nữa, không phải cập nhật nào cũng cần quay cây: số liệu thực nghiệm được nhắc trong bài giảng cho biết khoảng $53\%$ phép chèn và $78\%$ phép xóa không làm mất cân bằng (S32).

### 3.2 Phép quay đơn (LL, RR) và phép quay kép (LR, RL)

Khi một phép chèn đẩy tổ tiên nào đó lên $\text{BF} = \pm 2$, ta lần ngược lên từ lá mới chèn, cập nhật chiều cao cho tới khi gặp tổ tiên mất cân bằng **thấp nhất** $z$ (S34). Để khôi phục cân bằng mà vẫn giữ nguyên thứ tự BST, ta quay nút từ phía **nặng** sang phía **nhẹ** (S31, S34).

Hãy xét ví dụ **quay trái đơn (RR)** trong slide 33–34: sau khi chèn `20, 10, 40, 30, 50`, mọi nút đều thỏa $|\text{BF}| \le 1$. Khi chèn thêm `60` vào `50.right`, cây con phải của `20` tăng lên chiều cao $3$ trong khi cây con trái (`10`) cao $1$, khiến $\text{BF}(20) = 3 - 1 = +2$. Vì nút con phải `40` có $\text{BF}(40) = 2 - 1 = +1$ (cùng dấu: trường hợp **Right-Right**), một phép **quay trái đơn tại `20`** khôi phục cân bằng:

- `40` quay lên làm gốc mới của cây con.
- `20` hạ xuống thành `40.left`.
- Điểm then chốt: **`20` nhận lại con trái cũ của `40` (`30`) làm `20.right`** (S34). Vì sao thao tác này luôn hợp lệ theo thứ tự BST? Vì mọi khóa trong cây con trái ban đầu của `40` đều thỏa $> 20$ và $< 40$, khớp chính xác miền giá trị cho `20.right`!

Khi nút mất cân bằng $z$ và con nặng $y$ của nó nghiêng **ngược chiều nhau** (dạng đường gấp khúc "zig-zag"), quay đơn sẽ thất bại vì chỉ lật chiều nghiêng chứ không rút ngắn nhánh dài nhất (S35). Lúc đó cần **quay kép**: quay con nặng $y$ trước để kéo đường dài ra mép ngoài, rồi quay $z$ theo chiều ngược lại:

| Trường hợp | Điều kiện tại nút thấp nhất có $\lvert \text{BF}(z) \rvert = 2$ | Hình dạng | Cách xử lý |
| --- | --- | --- | --- |
| **LL** | $\text{BF}(z) = -2$ và $\text{BF}(z.\text{left}) \le 0$ | Thẳng ngoài trái-trái | Quay **phải** đơn tại $z$ |
| **RR** | $\text{BF}(z) = +2$ và $\text{BF}(z.\text{right}) \ge 0$ | Thẳng ngoài phải-phải | Quay **trái** đơn tại $z$ |
| **LR** | $\text{BF}(z) = -2$ và $\text{BF}(z.\text{left}) > 0$ | Gấp khúc trái rồi phải | Quay trái tại $z.\text{left}$, rồi quay phải tại $z$ |
| **RL** | $\text{BF}(z) = +2$ và $\text{BF}(z.\text{right}) < 0$ | Gấp khúc phải rồi trái | Quay phải tại $z.\text{right}$, rồi quay trái tại $z$ |

Lưu ý rằng khi **xóa** nút, con nặng $y$ có thể có $\text{BF}(y) = 0$; điều kiện $\le 0$ và $\ge 0$ trong bảng trên xử lý đúng trường hợp đó bằng một phép quay đơn (còn sau khi chèn, $\text{BF}(y)$ luôn là $+1$ hoặc $-1$).

```mermaid
flowchart LR
    subgraph Before["1. Imbalanced LR (BF=-2 at 40)"]
        A40["40"] --> A20["20"]
        A40 --> AN["null"]
        A20 --> AN2["null"]
        A20 --> A30["30"]
    end
    subgraph Step1["2. After rotate_left(20) -> LL"]
        B40["40"] --> B30["30"]
        B40 --> BN["null"]
        B30 --> B20["20"]
        B30 --> BN2["null"]
    end
    subgraph Step2["3. After rotate_right(40) -> Balanced"]
        C30["30"] --> C20["20"]
        C30 --> C40["40"]
    end
    Before --> Step1 --> Step2
```

*Cách đọc sơ đồ:* Cây `Before` là nhánh gấp khúc LR (`40 -> trái 20 -> phải 30`). Bước 1 (`rotate_left(20)`) duỗi thẳng thành nhánh LL (`40 -> trái 30 -> trái 20`), rồi Bước 2 (`rotate_right(40)`) đưa khóa giữa `30` lên làm gốc.

> [!note] Supplementary — Làm rõ nhãn hình vẽ ở slide 35
> Slide 35 vẽ minh họa quay kép bằng ba vòng tròn ghi số `40`, `20`, `60`. Nếu xếp theo dạng `40 -> trái 20 -> phải 60`, cấu hình này vi phạm tính chất BST vì $60 > 40$ không thể nằm ở cây con trái của `40`. Một nhánh gấp khúc LR hợp lệ dùng ba khóa `{20, 40, 60}` phải có gốc `60`, con trái `20` và cháu phải `40` (hoặc gốc `40`, con trái `20`, cháu phải `30` như sơ đồ trên), để sau khi quay trái tại `20` rồi quay phải tại gốc thì khóa trung vị luôn lên đỉnh.

<details>
<summary>Tự kiểm tra — Vì sao quay phải đơn tại 40 KHÔNG thể sửa nhánh gấp khúc LR (40 -> trái 20 -> phải 30)?</summary>

Quay phải đơn tại `40` đưa `20` lên gốc với `40` làm `20.right`, và con phải cũ của `20` (`30`) trở thành `40.left`. Kết quả `20` có chiều cao trái bằng $0$ và chiều cao phải bằng $2$ ($\text{BF}(20) = +2$) — tức chỉ đổi từ lệch trái sang lệch phải! Phải duỗi `20 -> phải 30` thành `30 -> trái 20` trước để đưa khóa giữa `30` lên vị trí trục quay, khi đó bước quay phải thứ hai mới cân bằng được cả hai bên.

</details>

### 3.3 Các vết thực hành từ bài giảng

Slide 36 yêu cầu tự dựng hai chuỗi chèn sau trên cây AVL và đối chiếu với BST thường cũng như cây 2-3.

**Vết 1 (đầu vào tăng dần — trường hợp xấu nhất của BST):** `10, 20, 30, 40, 50, 60, 70, 80`

Trong BST thường, dãy này tạo thành chuỗi lệch phải cao $8$. Trên cây AVL, bốn phép quay trái đơn (**RR**) giữ chiều cao cuối cùng bằng $4$:

1. Chèn `10, 20, 30`: `10` đạt $\text{BF}=+2$ ($\text{BF}(20)=+1$) $\implies$ `rotate_left(10)`. Gốc là `20` (`10`, `30`).
2. Chèn `40`: `30.right = 40` ($\text{BF}(20)=+1$, hợp lệ).
3. Chèn `50`: `30` đạt $\text{BF}=+2$ ($\text{BF}(40)=+1$) $\implies$ `rotate_left(30)`. Lúc này `20.right = 40` (`30`, `50`).
4. Chèn `60`: `50.right = 60` đẩy `20` lên $\text{BF}=+2$ (trái cao $1$, phải cao $3$; `40` có $\text{BF}=+1$) $\implies$ **`rotate_left(20)`**. Gốc thành `40`; `20` nhận con trái cũ của `40` là `30` làm `20.right`!
5. Chèn `70`: `60.right = 70` đẩy `50` lên $\text{BF}=+2$ $\implies$ `rotate_left(50)`.
6. Chèn `80`: `70.right = 80` giữ `60` ở $\text{BF}=+1$ và gốc `40` ở $\text{BF}=+1$ (`h_left = 2`, `h_right = 3`). Thứ tự preorder cuối cùng: `40, 20, 10, 30, 60, 50, 70, 80` (chiều cao $4$).

**Vết 2 (thứ tự chèn tự cân bằng sẵn):** `50, 60, 30, 70, 55, 20, 52, 65, 40`

| Bước | Khóa chèn | Đường đi & vị trí gắn | Có nút nào đạt $\lvert \text{BF} \rvert = 2$? |
| --- | --- | --- | --- |
| 1–3 | `50, 60, 30` | `50` có `30` (trái) và `60` (phải) | Không ($\text{BF}(50) = 0$) |
| 4–5 | `70, 55` | `60.right = 70`, `60.left = 55` | Không ($\text{BF}(60) = 0, \text{BF}(50) = +1$) |
| 6 | `20` | `30.left = 20` | Không ($\text{BF}(30) = -1, \text{BF}(50) = 0$) |
| 7 | `52` | `55.left = 52` | Không ($\text{BF}(55) = -1, \text{BF}(60) = -1, \text{BF}(50) = +1$) |
| 8 | `65` | `70.left = 65` | Không ($\text{BF}(70) = -1, \text{BF}(60) = 0, \text{BF}(50) = +1$) |
| 9 | `40` | `30.right = 40` | Không ($\text{BF}(30) = 0, \text{BF}(50) = +1$) |

Kết quả: **không có phép quay nào** xảy ra suốt cả 9 lần chèn! Điều này minh họa trực tiếp slide 32: cây AVL chỉ quay khi phép chèn thực sự tạo ra độ lệch chiều cao bằng $2$.

Dẫu vậy, việc phải lưu trường chiều cao và quay cây khi đệ quy trả về vẫn đặt ra câu hỏi thiết kế ở slide 37: *liệu có cách nào giữ cân bằng $O(\log n)$ chỉ trong một lượt đi xuống mà không cần lưu chiều cao hay quay lui?* Câu hỏi đó dẫn tới **cây 2-3-4** và **Red-Black Tree**.

## 4. Cây 2-3-4 và Red-Black Tree: cân bằng một lượt từ trên xuống

*Lý thuyết — Slide 38–55*

### 4.1 Cây 2-3-4 và phép chèn từ trên xuống (top-down)

Trong cây 2-3, phép chèn từ dưới lên có thể gây **chuỗi tách nút dây chuyền** ngược lên tận gốc nếu mọi nút trên đường đi đều đang là 3-node đầy (S38). **Cây 2-3-4** (tương đương B-Tree bậc $m = 4$) giải quyết nhược điểm đó bằng cách cho phép thêm **4-node** bên cạnh 2-node và 3-node (S39–S40):

- **2-node**: $1$ khóa, $2$ con (hoặc là lá).
- **3-node**: $2$ khóa, $3$ con (hoặc là lá).
- **4-node**: $3$ khóa, $4$ con (hoặc là lá).
- Mọi lá vẫn luôn nằm ở **cùng độ sâu** (S40).

Lợi ích thuật toán then chốt nằm ở **phép chèn từ trên xuống (top-down, một lượt)** (S41–S42):

1. Khi đi **xuống** từ gốc tới lá đích, **hễ gặp một 4-node `[a, b, c]`, hãy tách nó ngay lập tức TRƯỚC khi đi sâu tiếp** (đẩy khóa giữa `b` lên cha và tách thành hai 2-node `[a]` và `[c]`).
2. Lưu ý rằng phép tách này chỉ dùng ba khóa sẵn có trong 4-node — ta vẫn chưa chèn khóa mới vào (S41).
3. **Vì sao phép tách không bao giờ lan ngược lên trên?** Vì ta tách mọi 4-node dọc đường đi xuống, nên nút cha của 4-node hiện tại **chắc chắn không phải là 4-node** (nếu cha từng là 4-node thì ta đã tách cha ở bước ngay trước đó rồi!) (S42). Tương tự, khi chạm tới lá để chèn khóa mới, bản thân lá đó chắc chắn chỉ có tối đa $2$ khóa và còn chỗ trống!

Nhờ vậy, chèn vào cây 2-3-4 chỉ cần **một lượt đi xuống** mà không bao giờ tách ngược (S43). Đổi lại, cấu trúc này **tốn bộ nhớ**: cấp phát sẵn chỗ cho 3 khóa và 4 con trỏ ở mọi nút gây lãng phí lớn khi đa số nút chỉ chứa 1 khóa (S43–S44).

### 4.2 Ánh xạ cây 2-3-4 sang cây Red-Black

**Red-Black Tree** giữ nguyên cơ chế cân bằng một lượt của cây 2-3-4 nhưng biểu diễn bằng một **cây tìm kiếm nhị phân (BST) chuẩn**, mỗi nút chỉ có 1 khóa, 2 con trỏ và 1 bit màu (`RED` hoặc `BLACK`) — loại bỏ toàn bộ ô nhớ thừa (S44–S45).

Theo cách biểu diễn của MMead được trích trong bài giảng (S46–S47), **liên kết đen** nối giữa các nút 2-3-4 khác nhau (làm tăng độ sâu trên cây 2-3-4), còn **liên kết đỏ** gắn các khóa nằm *trong cùng một* nút 2-3-4:

- **2-node `[a]`** $\longleftrightarrow$ nút đen `a`.
- **3-node `[a, b]`** $\longleftrightarrow$ nút đen `b` có con trái **đỏ** `a`, **hoặc** nút đen `a` có con phải **đỏ** `b`.
- **4-node `[a, b, c]`** $\longleftrightarrow$ nút đen `b` có con trái **đỏ** `a` và con phải **đỏ** `c`.

```mermaid
flowchart TD
    subgraph N2["2-node [a]"]
        A["a (B)"]
    end
    subgraph N3L["3-node [a, b] (opt 1)"]
        B1["b (B)"] --> A1["a (R)"]
        B1 --> E1["..."]
    end
    subgraph N3R["3-node [a, b] (opt 2)"]
        A2["a (B)"] --> E2["..."]
        A2 --> B2["b (R)"]
    end
    subgraph N4["4-node [a, b, c]"]
        B3["b (B)"] --> A3["a (R)"]
        B3 --> C3["c (R)"]
    end
```

*Cách đọc sơ đồ:* `(B)` ký hiệu nút đen và `(R)` ký hiệu nút đỏ (liên kết đỏ nối với nút cha đen của nó). Các nhánh `...` đi ra từ nút `(B)` hoặc `(R)` tương ứng với các con trỏ của cây 2-3-4 gốc.

Sự tương đẳng cấu trúc (**isometry**) này kéo theo bốn **bất biến kinh điển của Red-Black Tree**:

1. Mọi nút có màu **đỏ** hoặc **đen** (các lá ngoài `nullptr` được xem là đen).
2. **Gốc luôn màu đen**.
3. **Không có hai nút đỏ liên tiếp** (nút đỏ không thể có cha đỏ hay con đỏ) — vì trong ánh xạ 2-3-4, nút đỏ chỉ đứng trực tiếp dưới tâm đen của một 3-node hoặc 4-node!
4. **Chiều cao đen (black-height) bằng nhau**: mọi đường đi từ một nút bất kỳ tới các con trỏ `nullptr` bên dưới đều đi qua **cùng một số lượng nút đen**, vì mỗi nút đen ứng với đúng một nút của cây 2-3-4 và mọi lá cây 2-3-4 đều có cùng độ sâu.

Do không đường nào có hai nút đỏ đứng cạnh nhau, đường đi dài nhất từ gốc tới `nullptr` (xen kẽ đen-đỏ-đen-đỏ) dài tối đa gấp đôi đường ngắn nhất (toàn đen), bảo đảm chiều cao $h \le 2 \log_2(n + 1) = O(\log n)$.

### 4.3 Tách 4-node từ trên xuống bằng đổi màu và phép quay

Dưới ánh xạ này, việc tách một 4-node `[a, b, c]` trên đường đi xuống trông như thế nào trong Red-Black Tree (S48–S53, sơ đồ MMead như trích dẫn trong bài giảng)?

Trước tiên, thực hiện **đổi màu (color flip)**: `b` (đen) chuyển thành **đỏ**, còn `a` và `c` (đỏ) chuyển thành **đen**. Lúc này `a` và `c` đã trở thành gốc đen của hai 2-node độc lập, còn `b` được đẩy lên ghép vào nút cha! Có bốn tình huống ở nút cha:

1. **4-node nằm tại gốc (S48)**: Đổi `b` sang đỏ và `a, c` sang đen, rồi tô lại gốc `b` thành **đen**. Mọi đường từ gốc tới `nullptr` cùng tăng thêm 1 nút đen, bảo toàn bất biến chiều cao đen.
2. **4-node gắn vào cha là 2-node `p` (S49–S50)**: Vì `p` màu đen, việc `b` chuyển sang đỏ **không gây xung đột đỏ-đỏ**! Dù 4-node nằm ở `p.left` hay `p.right`, cặp `p` (đen) + `b` (đỏ) lập tức tạo thành biểu diễn 3-node hợp lệ mà không cần quay.
3. **4-node gắn vào cha là 3-node `[p, q]` (S51–S53)**: Giả sử 3-node đang biểu diễn bằng `q` đen và con trái đỏ `p` (trường hợp đối xứng `p` đen, `q` đỏ hoàn toàn tương tự). Có ba vị trí gắn con:
   - **Gắn vào khóa đen `q` (`q.right`)**: Đổi `b` thành đỏ dưới `q` đen **không tạo xung đột đỏ-đỏ** — chỉ cần đổi màu là `[p, q]` thành ngay 4-node hợp lệ `[p, q, b]` (`q` đen có hai con đỏ `p` và `b`)!
   - **Con phía ngoài của khóa đỏ (`p.left`, chuỗi đỏ-đỏ LL)**: Lúc này cả `p` và `b` đều đỏ dưới `q` đen. Thực hiện **quay phải đơn tại `q`** rồi đổi `p` thành đen và `q` thành đỏ. Kết quả `p` là nút đen với hai con đỏ `b` và `q` — chính là 4-node `[b, p, q]`.
   - **Con phía trong của khóa đỏ (`p.right`, gấp khúc đỏ-đỏ LR)**: Lúc này `q` (đen) $\to$ `p` (đỏ) $\to$ `b` (đỏ) tạo thành đường gấp khúc. Thực hiện **quay kép** (`rotate_left(p)`, rồi `rotate_right(q)`) rồi đổi `b` thành đen và `q` thành đỏ. Kết quả `b` là nút đen với hai con đỏ `p` và `q` — chính là 4-node `[p, b, q]`.

<details>
<summary>Tự kiểm tra — Vì sao khi đổi màu tách một 4-node từ trên xuống trong Red-Black Tree, cha của nó KHÔNG BAO GIỜ là một 4-node?</summary>

Vì quá trình duyệt từ trên xuống luôn kiểm tra và tách mọi 4-node (nút `BLACK` có *hai* con `RED`) **trước khi** đi xuống một trong các con của nó. Do đó, khi đi tới một 4-node ở tầng dưới, nút cha của nó đã được xét và tách ở bước ngay trước đó rồi — cha chỉ có thể là 2-node (đen, không có anh em đỏ ở dưới) hoặc 3-node (đen với một con đỏ).

</details>

### 4.4 So sánh các cây tìm kiếm cân bằng

| Cấu trúc | Khóa / con mỗi nút | Quy tắc cân bằng | Chiều cao xấu nhất | Lượt chèn | Chi phí phụ mỗi nút | Ngữ cảnh phù hợp |
| --- | --- | --- | --- | --- | --- | --- |
| **BST thường** | 1 khóa, 2 con | Không có | $O(n)$ | Một lượt đi xuống | Không có | Dữ liệu ngẫu nhiên nhỏ |
| **Cây AVL** | 1 khóa, 2 con | $\lvert H_R - H_L \rvert \le 1$ | $< 1{,}44 \log_2(n+2)$ | Đi xuống + quay đi lên | Chiều cao hoặc 2 bit BF | Từ điển RAM thiên về tra cứu |
| **Cây 2-3** | 1–2 khóa, 2–3 con | Mọi lá cùng độ sâu | $\le \log_2(n+1)$ | Đi xuống + tách đi lên | Thêm chỗ khóa/con | Dạy tư duy cân bằng nhiều nhánh |
| **B-Tree (bậc $m$)** | $\lfloor m/2 \rfloor$–$(m-1)$ khóa (khác gốc) | Mọi lá cùng độ sâu | $O(\log_m n)$ | Đi xuống + tách (hoặc tách sớm) | Mảng khóa/con trỏ theo block | Chỉ mục đĩa/SSD, CSDL, hệ tệp |
| **Cây 2-3-4** | 1–3 khóa, 2–4 con | Mọi lá cùng độ sâu | $\le \log_2(n+1)$ | Một lượt tách từ trên xuống | 3 khóa, 4 con trỏ mỗi nút | Mô hình ý niệm cho Red-Black |
| **Red-Black Tree** | 1 khóa, 2 con | Gốc đen, không Đỏ-Đỏ, bằng black-height | $\le 2 \log_2(n+1)$ | Một lượt trên xuống (hoặc sửa tối đa 2 quay) | 1 bit màu | Map/Set tổng quát trong RAM (`std::map`) |

## 5. Thực hành — Cài đặt C++17 đã kiểm chứng và đối chiếu vết

*Nguồn thực hành — Chuyển thể từ Slide 17–22 (chèn vào B-Tree bậc 5) và Slide 33–36 (bài tập quay và chèn dãy khóa cây AVL)*

### 5.1 Vết tách nút B-Tree bậc 5 bằng C++17

Chương trình sau dựng đúng trạng thái B-Tree bậc 5 từ Slide 17–22 (gốc `[20, 30]`, nút trong `[35, 48, 60, 68]`, lá đích `[50, 56, 57, 58]` cùng các lá lân cận hợp lệ), chèn khóa `55`, in các tầng sau khi tách và kiểm chứng dãy duyệt inorder tăng dần. Biên dịch bằng `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` xác nhận không rò rỉ bộ nhớ và không lỗi undefined behavior.

```cpp
#include <algorithm>
#include <cassert>
#include <iostream>
#include <vector>

struct BTreeNode {
    bool is_leaf;
    std::vector<int> keys;
    std::vector<BTreeNode*> children;

    explicit BTreeNode(bool leaf) : is_leaf(leaf) {}
};

void free_btree(BTreeNode* node) {
    if (!node) return;
    for (BTreeNode* child : node->children) {
        free_btree(child);
    }
    delete node;
}

void inorder_btree(const BTreeNode* node, std::vector<int>& out) {
    if (!node) return;
    for (std::size_t i = 0; i < node->keys.size(); ++i) {
        if (!node->is_leaf) inorder_btree(node->children[i], out);
        out.push_back(node->keys[i]);
    }
    if (!node->is_leaf) inorder_btree(node->children.back(), out);
}

void print_btree(const BTreeNode* node, int depth = 0) {
    if (!node) return;
    std::cout << "  level " << depth << " [";
    for (std::size_t i = 0; i < node->keys.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << node->keys[i];
    }
    std::cout << "]\n";
    for (const BTreeNode* child : node->children) {
        print_btree(child, depth + 1);
    }
}

struct SplitResult {
    bool did_split = false;
    int promoted_key = 0;
    BTreeNode* right_node = nullptr;
};

template <int M>
SplitResult insert_rec(BTreeNode* node, int key) {
    std::size_t idx = 0;
    while (idx < node->keys.size() && key > node->keys[idx]) {
        ++idx;
    }
    if (node->is_leaf) {
        node->keys.insert(node->keys.begin() + static_cast<std::ptrdiff_t>(idx), key);
    } else {
        SplitResult res = insert_rec<M>(node->children[idx], key);
        if (!res.did_split) return {};
        node->keys.insert(node->keys.begin() + static_cast<std::ptrdiff_t>(idx), res.promoted_key);
        node->children.insert(node->children.begin() + static_cast<std::ptrdiff_t>(idx) + 1,
                              res.right_node);
    }

    if (static_cast<int>(node->keys.size()) <= M - 1) return {};

    // Overflow (M keys): split around middle index M / 2.
    const std::size_t mid = node->keys.size() / 2;
    int promoted = node->keys[mid];
    auto* right = new BTreeNode(node->is_leaf);
    right->keys.assign(node->keys.begin() + static_cast<std::ptrdiff_t>(mid) + 1, node->keys.end());
    node->keys.resize(mid);
    if (!node->is_leaf) {
        right->children.assign(node->children.begin() + static_cast<std::ptrdiff_t>(mid) + 1,
                               node->children.end());
        node->children.resize(mid + 1);
    }
    return {true, promoted, right};
}

template <int M>
void insert_btree(BTreeNode*& root, int key) {
    if (!root) {
        root = new BTreeNode(true);
        root->keys.push_back(key);
        return;
    }
    SplitResult res = insert_rec<M>(root, key);
    if (res.did_split) {
        auto* new_root = new BTreeNode(false);
        new_root->keys.push_back(res.promoted_key);
        new_root->children.push_back(root);
        new_root->children.push_back(res.right_node);
        root = new_root;
    }
}

int main() {
    // Reconstruct the degree-5 B-Tree state before inserting 55 (slides 17-22).
    auto* root = new BTreeNode(false);
    root->keys = {20, 30};

    auto* c0 = new BTreeNode(true);  c0->keys = {5, 10};
    auto* c1 = new BTreeNode(true);  c1->keys = {22, 25};
    auto* c2 = new BTreeNode(false); c2->keys = {35, 48, 60, 68};

    auto* g0 = new BTreeNode(true); g0->keys = {31, 32};
    auto* g1 = new BTreeNode(true); g1->keys = {40, 45};
    auto* g2 = new BTreeNode(true); g2->keys = {50, 56, 57, 58};
    auto* g3 = new BTreeNode(true); g3->keys = {62, 65};
    auto* g4 = new BTreeNode(true); g4->keys = {70, 75};
    c2->children = {g0, g1, g2, g3, g4};
    root->children = {c0, c1, c2};

    insert_btree<5>(root, 55);
    std::cout << "After inserting 55:\n";
    print_btree(root);

    std::vector<int> sorted;
    inorder_btree(root, sorted);
    assert(std::is_sorted(sorted.begin(), sorted.end()));
    std::cout << "Inorder (" << sorted.size() << " keys):";
    for (int k : sorted) std::cout << ' ' << k;
    std::cout << '\n';

    free_btree(root);
    return 0;
}

/* Verified output (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
After inserting 55:
  level 0 [20, 30, 56]
  level 1 [5, 10]
  level 1 [22, 25]
  level 1 [35, 48]
  level 2 [31, 32]
  level 2 [40, 45]
  level 2 [50, 55]
  level 1 [60, 68]
  level 2 [57, 58]
  level 2 [62, 65]
  level 2 [70, 75]
Inorder (23 keys): 5 10 20 22 25 30 31 32 35 40 45 48 50 55 56 57 58 60 62 65 68 70 75
*/
```

Đối chiếu đầu ra với vết tính tay ở Mục 2.2: tầng 0 thành `[20, 30, 56]`, tầng 1 tách `[35, 48, 60, 68]` thành `[35, 48]` và `[60, 68]`, và hai lá tách `[50, 55]` cùng `[57, 58]` gắn vào đúng hai nút cha tương ứng.

### 5.2 Cây AVL với bốn phép quay và bộ kiểm tra bất biến bằng C++17

Chương trình thứ hai cài đặt cây AVL theo đúng quy ước dấu $\text{BF} = H_R - H_L$ của bài giảng, ghi log mọi phép quay `LL`, `RR`, `LR`, `RL`, đồng thời chạy `verify_avl` sau **mỗi lần chèn** để kiểm tra chặt khoảng khóa BST, chiều cao từng nút và điều kiện $\text{BF} \in \{-1, 0, +1\}$. Mã nguồn chạy cả hai dãy khóa ở slide 36 và bổ sung thêm dãy thứ ba (`40, 20, 30, 60, 50, 45, 10, 5`) nhằm kiểm thử đầy đủ `LR`, `RL` và `LL`.

```cpp
#include <algorithm>
#include <cassert>
#include <iostream>

struct AVLNode {
    int key;
    int height;
    AVLNode* left;
    AVLNode* right;

    explicit AVLNode(int k) : key(k), height(1), left(nullptr), right(nullptr) {}
};

int height_of(const AVLNode* n) { return n ? n->height : 0; }

// Lecture convention (slide 29): BF = height(right) - height(left)
int balance_factor(const AVLNode* n) {
    return n ? height_of(n->right) - height_of(n->left) : 0;
}

void update_height(AVLNode* n) {
    if (n) n->height = 1 + std::max(height_of(n->left), height_of(n->right));
}

AVLNode* rotate_right(AVLNode* y) {
    AVLNode* x = y->left;
    AVLNode* t2 = x->right;
    x->right = y;
    y->left = t2;
    update_height(y);
    update_height(x);
    return x;
}

AVLNode* rotate_left(AVLNode* x) {
    AVLNode* y = x->right;
    AVLNode* t2 = y->left;
    y->left = x;
    x->right = t2;
    update_height(x);
    update_height(y);
    return y;
}

AVLNode* insert_avl(AVLNode* node, int key, bool log = false) {
    if (!node) return new AVLNode(key);
    if (key < node->key) node->left = insert_avl(node->left, key, log);
    else if (key > node->key) node->right = insert_avl(node->right, key, log);
    else return node;

    update_height(node);
    int bf = balance_factor(node);

    if (bf < -1) {
        if (balance_factor(node->left) <= 0) {
            if (log) std::cout << "  LL -> rotate_right(" << node->key << ")\n";
            return rotate_right(node);
        }
        if (log) {
            std::cout << "  LR -> rotate_left(" << node->left->key
                      << "), rotate_right(" << node->key << ")\n";
        }
        node->left = rotate_left(node->left);
        return rotate_right(node);
    }
    if (bf > 1) {
        if (balance_factor(node->right) >= 0) {
            if (log) std::cout << "  RR -> rotate_left(" << node->key << ")\n";
            return rotate_left(node);
        }
        if (log) {
            std::cout << "  RL -> rotate_right(" << node->right->key
                      << "), rotate_left(" << node->key << ")\n";
        }
        node->right = rotate_right(node->right);
        return rotate_left(node);
    }
    return node;
}

void verify_avl(const AVLNode* node, const int* min_k = nullptr, const int* max_k = nullptr) {
    if (!node) return;
    if (min_k) assert(node->key > *min_k);
    if (max_k) assert(node->key < *max_k);
    verify_avl(node->left, min_k, &node->key);
    verify_avl(node->right, &node->key, max_k);
    int hl = height_of(node->left);
    int hr = height_of(node->right);
    assert(node->height == 1 + std::max(hl, hr));
    int bf = hr - hl;
    assert(bf >= -1 && bf <= 1);
}

void print_preorder(const AVLNode* node) {
    if (!node) return;
    std::cout << node->key << "(bf=" << balance_factor(node) << ") ";
    print_preorder(node->left);
    print_preorder(node->right);
}

void free_avl(AVLNode* node) {
    if (!node) return;
    free_avl(node->left);
    free_avl(node->right);
    delete node;
}

int main() {
    auto run_trace = [](const char* label, std::initializer_list<int> keys) {
        std::cout << label << '\n';
        AVLNode* root = nullptr;
        for (int k : keys) {
            root = insert_avl(root, k, true);
            verify_avl(root);
        }
        std::cout << "  preorder: ";
        print_preorder(root);
        std::cout << "\n  height=" << height_of(root) << '\n';
        free_avl(root);
    };

    run_trace("Trace 1 (10..80):", {10, 20, 30, 40, 50, 60, 70, 80});
    run_trace("Trace 2 (50,60,30,70,55,20,52,65,40):", {50, 60, 30, 70, 55, 20, 52, 65, 40});
    run_trace("Trace 3 (double rotations LR/RL/LL check):", {40, 20, 30, 60, 50, 45, 10, 5});
    return 0;
}

/* Verified output (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Trace 1 (10..80):
  RR -> rotate_left(10)
  RR -> rotate_left(30)
  RR -> rotate_left(20)
  RR -> rotate_left(50)
  preorder: 40(bf=1) 20(bf=0) 10(bf=0) 30(bf=0) 60(bf=1) 50(bf=0) 70(bf=1) 80(bf=0)
  height=4
Trace 2 (50,60,30,70,55,20,52,65,40):
  preorder: 50(bf=1) 30(bf=0) 20(bf=0) 40(bf=0) 60(bf=0) 55(bf=-1) 52(bf=0) 70(bf=-1) 65(bf=0)
  height=4
Trace 3 (double rotations LR/RL/LL check):
  LR -> rotate_left(20), rotate_right(40)
  RL -> rotate_right(60), rotate_left(40)
  RL -> rotate_right(50), rotate_left(30)
  LL -> rotate_right(30)
  preorder: 40(bf=-1) 20(bf=-1) 10(bf=-1) 5(bf=0) 30(bf=0) 50(bf=0) 45(bf=0) 60(bf=0)
  height=4
*/
```

Kết quả Trace 1 và Trace 2 khớp hoàn toàn với phần tính tay ở Mục 3.3 tới từng phép quay và hệ số cân bằng cuối cùng, còn `verify_avl` đều đạt qua mọi bước mà không rò rỉ bộ nhớ dưới AddressSanitizer.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **"Cây 2-3 và B-Tree luôn nhanh hơn BST cân bằng vì cây thấp hơn."** — Sai trong bộ nhớ chính (S5–S7). Cây thấp hơn nghĩa là đi qua ít nút hơn, nhưng mỗi nút nhiều nhánh lại tốn nhiều phép so sánh hơn để chọn nhánh. B-Tree rộng chỉ thắng vượt trội trên *bộ nhớ ngoài*, nơi chi phí nạp một khối đĩa áp đảo CPU.
- **"Trong B-Tree bậc $m$, nút gốc cũng phải có ít nhất $\lfloor m/2 \rfloor$ khóa."** — Sai (S16, S22). Chỉ các nút *khác gốc* mới chịu ràng buộc tối thiểu $\lfloor m/2 \rfloor$; nút gốc được phép chỉ chứa $1$ khóa ($2$ con), vì tách gốc đầy luôn sinh ra gốc mới có đúng 1 khóa.
- **"Mọi sách đều định nghĩa bậc $m$ của B-Tree giống nhau."** — Sai. Bài giảng định nghĩa $m$ là số con tối đa (bậc Knuth: từ $\lfloor m/2 \rfloor$ đến $m - 1$ khóa), còn giáo trình CLRS dùng bậc tối thiểu $t$ (từ $t - 1$ đến $2t - 1$ khóa). Luôn kiểm tra đề bài đang dùng quy ước nào.
- **"Cây AVL giữ mọi lá cùng độ sâu / phải quay sau mỗi lần chèn."** — Sai (S30, S32). AVL chỉ yêu cầu $|\text{BF}| \le 1$, nên độ sâu các lá có thể chênh nhau (như ở Trace 1, lá `50` ở tầng 3 còn `80` ở tầng 4), và khoảng một nửa số lần chèn không cần quay lần nào (như ở Trace 2).
- **"Phép tách trên xuống ở cây 2-3-4 dùng cả khóa sắp chèn để chọn khóa giữa."** — Sai (S41). Ta tách mọi 4-node *đã gặp trên đường đi* bằng chính 3 khóa sẵn có của nó *trước khi* đi xuống lá, nhờ thế mọi tổ tiên và lá đích đều còn chỗ trống và không bao giờ tách ngược lên trên.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Vì sao dùng B-Tree thay vì cây 2-3 trên đĩa? | Nhồi $m-1$ khóa vào mỗi khối đĩa để giảm tối đa số lượt I/O chậm | Bộ nhớ ngoài nơi đọc trang đĩa áp đảo CPU |
| B-Tree bậc $m$ xử lý tràn nút ra sao? | Chèn vào lá; nếu đủ $m$ khóa thì tách đôi và đẩy khóa giữa lên | Chèn từ dưới lên (tối đa $m-1$, tối thiểu khác gốc $\lfloor m/2 \rfloor$) |
| Khi nào cây AVL cần quay? | Tại tổ tiên thấp nhất có $\lvert H_R - H_L \rvert = 2$ | Cây tra cứu nhiều trong bộ nhớ RAM |
| Chọn quay đơn hay quay kép AVL thế nào? | Cùng dấu $\text{BF}$ (LL/RR) $\to$ 1 lần quay; ngược dấu (LR/RL) $\to$ 2 lần quay | Khôi phục $\text{BF} \in \{-1, 0, +1\}$ và giữ thứ tự BST |
| Vì sao cây 2-3-4 chỉ cần một lượt khi chèn? | Tách mọi 4-node trên đường đi xuống giữ nút cha luôn còn chỗ | Chèn top-down không tách dây chuyền ngược lên |
| Red-Black Tree mã hóa cây 2-3-4 bằng cách nào? | Cạnh đen = ranh giới nút; cạnh đỏ = các khóa ghép chung trong 3-/4-node | Cài đặt bằng cấu trúc BST chuẩn với 1 bit màu |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| **B-Tree of degree $m$** | Cây tìm kiếm nhiều nhánh cân bằng có mọi lá cùng độ sâu và mỗi nút khác gốc chứa từ $\lfloor m/2 \rfloor$ đến $m - 1$ khóa |
| **Root exception** | Ngoại lệ cho phép nút gốc B-Tree chỉ có $1$ khóa và $2$ con (hoặc $0$ con nếu gốc là lá) |
| **Balance factor (BF)** | $H(\text{right}) - H(\text{left})$ theo quy ước bài giảng; nút AVL hợp lệ có $\text{BF} \in \{-1, 0, +1\}$ |
| **Single rotation (LL / RR)** | Một phép xoay con trỏ đưa con nặng phía ngoài lên để sửa lệch cùng dấu mà vẫn giữ thứ tự BST |
| **Double rotation (LR / RL)** | Hai phép xoay nối tiếp: duỗi thẳng nhánh gấp khúc trước rồi đưa khóa giữa lên làm gốc |
| **2-3-4 tree** | Cây tìm kiếm cân bằng bậc 4 cho phép 2-, 3-, 4-node với cơ chế tách 4-node một lượt từ trên xuống |
| **Red-Black tree** | Biểu diễn cây 2-3-4 dưới dạng BST dùng thêm 1 bit màu (`RED`/`BLACK`) ở mỗi nút |
| **Color flip** | Đổi màu nút đen có hai con đỏ (cha thành `RED`, hai con thành `BLACK`) để tách 4-node trong Red-Black Tree |
| **Black-height** | Số lượng nút đen trên mọi đường đi từ một nút tới lá `nullptr`; bất biến trên mọi đường trong Red-Black Tree |

## Câu hỏi ôn tập

1. *(Nhớ lại)* Vì sao bài giảng gọi cây 2-3 là một "sự dung hòa" (compromise) thay vì khẳng định nó tìm nhanh hơn BST cân bằng trong RAM?
2. *(Nhớ lại)* Nêu số khóa và số con tối thiểu, tối đa cho (a) một nút trong khác gốc và (b) nút gốc trong B-Tree bậc $m = 7$ (quy ước Knuth).
3. *(Vận dụng)* Trong ví dụ B-Tree bậc 5 ở Mục 2.2, giả sử sau khi chèn `55` ta chèn tiếp `59` rồi `54`. Có lần chèn nào gây tách nút nữa không? Giải thích vì sao.
4. *(Vận dụng)* Theo dõi từng bước khi chèn `30, 10, 20` vào cây AVL rỗng theo $\text{BF} = H_R - H_L$. Chỉ ra nút mất cân bằng, BF của nó và con nặng, loại phép quay và cây kết quả.
5. *(Vận dụng)* Trong phép quay `rotate_left(20)` ở Slide 34 (`20` có con trái `10`, con phải `40`, và `40` có hai con `30` cùng `50 -> 60`), vì sao `30` bắt buộc phải trở thành `20.right` thay vì giữ nguyên dưới `40`?
6. *(Gỡ lỗi)* Một bạn viết hàm `update_height` của AVL thành `height = 1 + min(hl, hr)` thay vì `max(hl, hr)`. Điều gì xảy ra với bất biến hệ số cân bằng, và lỗi bộc lộ ở cây nhỏ nhất gồm mấy nút?
7. *(Gỡ lỗi)* Giả sử có người cài phép chèn cây 2-3-4 nhưng lại chỉ tách 4-node *sau khi* lời gọi đệ quy đi xuống con trả về. Đảm bảo cốt lõi nào của cây 2-3-4 bị phá vỡ và hậu quả gì có thể xảy ra?
8. *(Vận dụng)* Chuyển cây 2-3-4 có gốc `[30, 60]` và ba lá con `[10, 20]`, `[40, 50, 55]`, `[70]` sang một cây Red-Black hợp lệ theo ánh xạ MMead. Kiểm tra đủ cả bốn bất biến Red-Black.
9. *(Vận dụng mở rộng)* Tiếp tục mô phỏng phép chèn `45` từ trên xuống vào cây Red-Black ở Câu 8: điều gì xảy ra khi đi tới `[40, 50, 55]`? Việc tách nút đó chỉ cần đổi màu, cần quay đơn hay cần quay kép? Giải thích cách lựa chọn hướng biểu diễn 3-node (`30` đen hay `60` đen) ảnh hưởng ra sao tới câu trả lời!
10. *(Vận dụng mở rộng)* Một cảm biến nhúng ghi $10{,}000$ số đo tăng dần mỗi giây vào RAM và thỉnh thoảng tra cứu, trong khi một chỉ mục CSDL lưu $50$ triệu khóa trên các trang SSD NVMe. Họ cây cân bằng nào hợp với từng bài toán, và vì sao?

<details>
<summary>Supplementary — Đáp án gợi ý</summary>

1. Trong RAM, dù cây 2-3 thấp hơn BST cân bằng, mỗi 3-node có thể tốn tới hai phép so sánh khóa để chọn giữa ba nhánh, bù trừ lại phần chiều cao giảm đi (S5–S7). Ưu điểm thực sự của cây 2-3 là giữ cân bằng đơn giản hơn so với việc duy trì cân bằng trên một BST tùy ý.
2. Với $m = 7$: $\lfloor 7/2 \rfloor = 3$ và $m - 1 = 6$. (a) Nút trong khác gốc: $3$ đến $6$ khóa và $4$ đến $7$ con. (b) Gốc (nếu không phải lá): $1$ đến $6$ khóa và $2$ đến $7$ con.
3. Sau khi chèn `55`, lá `[50, 55]` nằm dưới `[35, 48]` còn lá `[57, 58]` nằm dưới `[60, 68]`. Chèn `59` rơi vào `[57, 58]` $\to$ `[57, 58, 59]` ($3 \le 4$ khóa, không tách). Chèn `54` rơi vào `[50, 55]` $\to$ `[50, 54, 55]` ($3 \le 4$ khóa, không tách).
4. Sau khi gắn `20` làm `10.right`: `30` có $\text{BF}(30) = 0 - 2 = -2$, và con trái nặng `10` có $\text{BF}(10) = 1 - 0 = +1$. Trái dấu $\implies$ **quay kép LR**: `rotate_left(10)` tạo `30 -> trái 20 -> trái 10`, rồi `rotate_right(30)` cho gốc `20` với con trái `10` và con phải `30` (mọi BF đều bằng $0$).
5. Sau khi `40` lên làm gốc và `20` xuống làm `40.left`, nút `40` chỉ có đúng hai con trỏ (`left` và `right`), trong đó `40.left` đã là `20`. Vì mọi khóa trong cây con trái cũ của `40` (`30`) đều thỏa $20 < 30 < 40$, việc nối `30` vào `20.right` bảo toàn cả thứ tự BST lẫn số nhánh tối đa.
6. Dùng `min` khiến mọi nút chỉ có một con (con kia là `nullptr`) luôn tính ra chiều cao $1 + \min(0, h_{\text{child}}) = 1$, che giấu hoàn toàn chuỗi lệch một phía! Lỗi xảy ra ngay ở chuỗi 3 nút `10 -> phải 20 -> phải 30`: `20` báo chiều cao $1 + \min(0, 1) = 1$, nên `10` tính $\text{BF}(10) = 1 - 0 = +1$ thay vì $+2$ và không bao giờ quay.
7. Chỉ tách khi quay ngược lên sẽ biến phép chèn 2-3-4 thành phép tách từ dưới lên: lá đi tới có thể đã là 4-node đầy, và cha của nó cũng có thể đang là 4-node, gây ra chuỗi tách lan ngược lên cây thay vì hoàn tất trong một lượt đi xuống.
8. Một cách mã hóa hợp lệ: gốc `60` (BLACK) với con trái đỏ `30` (RED). Bên trái `30`: `[10, 20]` $\to$ `20` (BLACK) với con trái đỏ `10` (RED). Bên phải `30`: `[40, 50, 55]` $\to$ `50` (BLACK) với con trái đỏ `40` (RED) và con phải đỏ `55` (RED). Bên phải `60`: `70` (BLACK). Kiểm tra: gốc `60` đen; không có nút đỏ nào có con đỏ (hai con của `30` là `20` và `50` đều đen); mọi đường từ gốc tới `nullptr` đều có black-height bằng $2$ (ví dụ `60(B)->30(R)->20(B)->10(R)->null` có 2 nút đen; `60(B)->70(B)->null` cũng có 2 nút đen).
9. Khi đi xuống tới `50` (BLACK có hai con đỏ `40` và `55`), ta thực hiện **đổi màu**: `50` thành RED, `40` và `55` thành BLACK. Lưu ý vai trò của cách chọn hướng 3-node! Dưới biểu diễn `60(B) -> 30(R) -> 50(R)` (con trong của khóa đỏ `30`), `30(R)` và `50(R)` tạo thành **gấp khúc đỏ-đỏ LR**, cần **quay kép** (`rotate_left(30)`, `rotate_right(60)`) + tô lại màu (`50` BLACK, `60` RED)! Nếu `[30, 60]` được mã hóa ngược lại là `30(B)` với con phải đỏ `60(R)` thì `50` (`60.left`) *vẫn* là con trong gấp khúc RL dưới `60(R)`, cũng phải quay kép — trái lại, nếu một 4-node (chẳng hạn `[10, 15, 20]`) gắn trực tiếp vào *khóa đen* của 3-node (`30.left` dưới `30(B)`), chỉ riêng đổi màu đã đủ mà không cần quay! Sau khi xử lý tách nút, `45` được chèn vào làm con phải đỏ của nút đen `40`.
10. Luồng ghi dữ liệu tăng dần trong RAM phù hợp với **Red-Black Tree** (hoặc **cây AVL** nếu tra cứu áp đảo số lần chèn, vì AVL giữ chiều cao chặt hơn một chút $1{,}44\log_2 n$ so với $2\log_2 n$, còn Red-Black giới hạn tối đa hai phép quay mỗi lần chèn). Chỉ mục $50$ triệu khóa trên SSD NVMe ưu tiên mạnh **B-Tree** (hoặc B+ Tree) bậc lớn, vì khớp kích thước nút với kích thước trang SSD rút chiều cao cây xuống chỉ còn vài lần đọc I/O.

</details>

## Tài liệu tham khảo

- dbtien, *Data Structures: Balanced Search Trees — B-Trees, AVL, 2-3-4 & Red-Black Trees*, bài giảng nội bộ, slide 1–55 (bao gồm các sơ đồ chuyển đổi 2-3-4 sang Red-Black Tree ghi nguồn MMead ở slide 46–53).

[[vi/Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Trước · Thao tác BST và cây 2-3]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và giải thuật]] · [[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|Tiếp · Heap và duyệt đồ thị]]
