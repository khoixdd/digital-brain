---
title: "Bài 6 — Đống (Heap), Sắp xếp vun đống và Duyệt đồ thị"
note_id: data-structures-and-algorithms-heaps-and-graph-traversal
lang: vi
type: article
description: "Cài đặt hàng đợi ưu tiên và Heapsort tại chỗ O(N log N) bằng heap nhị phân trên mảng, đồng thời lần vết DFS và BFS trên đồ thị tổng quát."
subject: data-structures-and-algorithms
order: 6
tags: ["data-structures-and-algorithms", "lecture", "heaps", "priority-queues", "heapsort", "graphs", "bfs", "dfs"]
sources:
  - "dbtien — Data Structures: Heaps, Heapsort & Graph Traversal (local lecture, slides 1–33)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "243b514414df"
---

> [!info] Cách đọc ghi chú này
> **Nguồn và phạm vi** — Biên soạn theo bài giảng *dbtien — Data Structures: Heaps, Heapsort & Graph Traversal (local lecture, slides 1–33)*. Ký hiệu **S1–S33** đánh số tuần tự từ slide tiêu đề (**S1**).
> **Lập luận bổ sung (Supplementary)** — Công thức chỉ số mảng tường minh, cận chiều cao dùng hàm sàn, tổng $O(N)$ của phép dựng heap từ dưới lên, pha rút phần tử của Heapsort, bảng so sánh ma trận kề, khác biệt thứ tự giữa DFS đệ quy và stack lặp, cùng mã nguồn C++17 kiểm chứng đầy đủ được bổ sung để mọi bước đều tự khép kín và tái lập được.
> **Thứ tự đọc** — Nên đọc Bài 5 về cây tìm kiếm cân bằng và các bài kiến thức nền về ngăn xếp, hàng đợi trước. Nội dung đang chờ tác giả rà soát.

## Vì sao bài học này quan trọng

Giả sử một hệ thống điều phối cấp cứu bệnh viện hoặc bộ lập lịch hệ điều hành đang giữ hàng nghìn tác vụ chờ xử lý, mỗi tác vụ gắn một điểm khẩn cấp. Tại mỗi thời điểm, hệ thống chỉ hỏi hai câu: *tác vụ ưu tiên cao nhất ngay lúc này là gì* và *một tác vụ mới đến sẽ được đặt vào đâu*? Nếu sắp xếp lại toàn bộ mảng sau mỗi lần chèn thì tốn $O(N \log N)$, còn duy trì cây tìm kiếm cân bằng lại đòi hỏi xoay cây hoặc tách nút dù ta không hề cần tìm trung vị hay tra một khóa tùy ý ở giữa. **Heap nhị phân (binary heap)** đánh đổi thứ tự toàn phần lấy một bất biến yếu hơn, đủ để giữ phần tử lớn nhất ở gốc và hỗ trợ cả chèn lẫn rút phần tử trong $O(\log_2 N)$ chỉ trên một mảng liên tục đơn giản.

Sang nửa sau bài học, ta rời khỏi cấu trúc cây phân cấp. Bản đồ đường đi, đồ thị điều kiện tiên quyết giữa các môn học và mạng truyền thông đều cho phép chu trình, đường tắt và nhiều đường đi giữa hai nút—những quan hệ mà cây không biểu diễn được. **Đồ thị (Graph)** mô hình hóa các kết nối từng đôi bất kỳ, còn **Tìm kiếm theo chiều sâu (DFS)** và **Tìm kiếm theo chiều rộng (BFS)** duyệt mọi đỉnh đến được từ một đỉnh xuất phát trong thời gian $O(V + E)$.

**Lộ trình**

1. Kiểu dữ liệu trừu tượng Priority Queue, bất biến Max-Heap / Min-Heap và công thức chỉ số mảng. (S1–S7)
2. `remove_max`, `insert`, cận chiều cao $\lfloor \log_2 N \rfloor$ và giới hạn tra cứu của heap. (S8–S12)
3. Heapsort: so sánh dựng heap $O(N)$ từ dưới lên với $O(N \log N)$ chèn dần, và pha sắp xếp tại chỗ. (S13–S17)
4. Kiểu dữ liệu trừu tượng Graph, thuật ngữ đồ thị, ma trận kề và danh sách kề. (S18–S26)
5. Duyệt đồ thị bằng DFS (đệ quy / stack) và BFS (queue) trên đồ thị bài giảng. (S27–S33)
6. Mã nguồn C++17 hoàn chỉnh đã biên dịch và kiểm chứng khớp từng bước tính tay.

**Kiến thức nền** — [[vi/Library/programming-and-algorithms/stacks-and-queues|Ngăn xếp và Hàng đợi]] (ngăn xếp LIFO, hàng đợi FIFO và thứ tự duyệt theo mức của BFS) · [[vi/Library/data-structures-and-algorithms/balanced-search-trees|Cây tìm kiếm cân bằng]] (chiều cao cây, phép xoay và lý do thứ tự toàn phần của BST chặt hơn nhu cầu lập lịch ưu tiên) · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] (tổng quan chuỗi bài học).

## 1. Hàng đợi ưu tiên và Heap nhị phân

*Lý thuyết — S1–S7*

### 1.1 Priority Queue ADT so với FIFO Queue và BST

**Hàng đợi ưu tiên (Priority Queue)** là một Kiểu dữ liệu trừu tượng (ADT) lưu các phần tử gắn khóa ưu tiên và luôn lấy ra phần tử có độ ưu tiên cao nhất tiếp theo, bất kể thứ tự đến trước hay sau (S5–S7). Hãy hình dung một danh sách việc cần làm được xếp theo mức độ khẩn cấp chứ không phải hàng xếp vé theo lượt đến.

So sánh ba mô hình trên cùng một chuỗi thao tác chèn khóa và lấy ra từng phần tử:

| Cấu trúc | Quy tắc lấy phần tử | `insert` xấu nhất | `remove` xấu nhất | Tìm khóa bất kỳ |
| --- | --- | --- | --- | --- |
| FIFO Queue | Phần tử vào sớm nhất | $O(1)$ | $O(1)$ | $O(N)$ |
| Balanced BST (ví dụ AVL) | Khóa bất kỳ (hoặc max ở nhánh phải nhất) | $O(\log N)$ kèm xoay cây | $O(\log N)$ kèm xoay cây | $O(\log N)$ |
| Binary Max-Heap | Khóa ưu tiên lớn nhất ở gốc | $O(\log_2 N)$ | $O(\log_2 N)$ | $O(N)$ |

FIFO queue bỏ qua hoàn toàn giá trị ưu tiên. BST cân bằng hỗ trợ lấy cực đại, nhưng phải gánh thêm độ phức tạp cấu trúc—xoay nút hoặc tách nút—để giữ thứ tự trung thứ tự toàn phần mà hàng đợi ưu tiên không cần tới (S12). Heap là một dạng cây nhị phân cố ý yếu hơn: đủ mạnh để giữ cực đại ở gốc, nhưng đủ nhẹ để luôn cân bằng mà không cần con trỏ hay phép xoay (S3–S4, S7).

### 1.2 Hai bất biến của heap và công thức chỉ số mảng

Một **heap nhị phân** được xác định bởi đúng hai bất biến phải giữ vững sau mọi thao tác:

1. **Bất biến cấu trúc (cây nhị phân đầy đủ — complete binary tree)** (S3): Mọi tầng đều kín nút trừ có thể tầng đáy, và các nút ở tầng đáy được dồn sát về bên trái hết mức có thể. Không có ô trống xen giữa bên trong cây.
2. **Bất biến thứ tự heap (heap-order invariant)** (S4):
   - Trong **Max-Heap**, khóa của mỗi nút luôn lớn hơn hoặc bằng khóa của cả hai con: $\text{key}(p) \ge \text{key}(c)$. Vì vậy khóa lớn nhất luôn nằm ở gốc.
   - Trong **Min-Heap**, bất đẳng thức đảo chiều: khóa của mỗi nút luôn nhỏ hơn hoặc bằng cả hai con, $\text{key}(p) \le \text{key}(c)$, đưa khóa nhỏ nhất lên gốc.

Lưu ý điều mà bất biến thứ tự heap *không* ràng buộc: **không có quan hệ thứ tự nào giữa hai nút con cùng cha** (S4). Con trái có thể lớn hơn con phải hoặc ngược lại, và các nút bên cây con trái vẫn có thể lớn hơn các nút bên cây con phải miễn là mọi nút cha đều trội hơn hai con trực tiếp của chính nó.

Nhờ cây đầy đủ không có khoảng trống bên trong, phép đánh số theo từng mức (level-order) ánh xạ toàn bộ $N$ nút vào các ô mảng liên tiếp mà không tốn bộ nhớ cho con trỏ trái/phải (S3):

| Đại lượng | Mảng đánh số từ 0 (`0 .. N - 1`) | Mảng đánh số từ 1 (`1 .. N`) | Giá trị trên `[10, 9, 6, 3, 2, 5]` (từ 0, `i = 1`) |
| --- | --- | --- | --- |
| Gốc (Root) | `0` | `1` | `10` tại chỉ số `0` |
| Con trái của `i` | `2 * i + 1` | `2 * i` | `2(1) + 1 = 3` (khóa `3`) |
| Con phải của `i` | `2 * i + 2` | `2 * i + 1` | `2(1) + 2 = 4` (khóa `2`) |
| Cha của `i` (`i > root`) | `(i - 1) / 2` | `i / 2` | `(1 - 1) / 2 = 0` (khóa `10`) |
| Nút không phải lá cuối (`N >= 2`) | `N / 2 - 1` | `N / 2` | `6 / 2 - 1 = 2` (khóa `6`) |

*Cách kiểm chứng công thức*: tầng $0$ có $1$ nút, tầng $1$ có $2$ nút, tầng $k$ có $2^k$ nút. Khi đi từ chỉ số `i` sang con trái của nó, ta nhảy qua phần còn lại của tầng chứa `i` cộng thêm hai con của các nút đứng trước `i`, đúng bằng phép nhân đôi chỉ số (và cộng `1` nếu đánh số từ `0`).

<details>
<summary>Tự kiểm tra — Mảng [12, 8, 10, 9, 5, 7] có phải là một Max-Heap hợp lệ không?</summary>

Không. Kiểm tra bất biến thứ tự heap tại chỉ số `1` (giá trị `8`) theo đánh số từ 0: con trái nằm ở chỉ số `2 * 1 + 1 = 3`, mang giá trị `9`. Vì `8 < 9`, nút cha `8` không trội hơn con trái, vi phạm tính chất Max-Heap—mặc dù `12 >= 8`, `12 >= 10` và `10 >= 7`.

</details>

## 2. Các thao tác trên Heap và cận chiều cao

*Lý thuyết — S8–S12*

### 2.1 Lấy phần tử lớn nhất qua thao tác đẩy xuống (`trickle-down`)

Trong Max-Heap, phần tử lớn nhất luôn nằm ở gốc (chỉ số `0`) (S8). Nếu xóa thẳng nút gốc đi, cây sẽ bị tách thành hai heap rời nhau và phá vỡ bất biến cấu trúc (S9). Để giữ cấu trúc đầy đủ trước rồi mới khôi phục thứ tự heap:

1. Lưu `arr[0]` làm giá trị trả về.
2. Đưa **nút cuối cùng** (`arr[N - 1]`, nút ngoài cùng bên phải ở tầng đáy) lên thay vào vị trí `0` và giảm `N` đi `1`. Cây lập tức trở lại thành cây nhị phân đầy đủ, chỉ còn duy nhất nút gốc có khả năng vi phạm thứ tự heap.
3. **Đẩy xuống (trickle-down / sift-down)**: chừng nào nút vừa đưa lên còn ít nhất một con và nhỏ hơn đứa con **lớn hơn**, hãy hoán đổi nó với đứa con lớn hơn đó.

Vì sao bắt buộc phải đổi với đứa con **lớn hơn** thay vì đổi đại với đứa con đầu tiên thấy lớn hơn gốc? Vì nút con được đưa lên làm cha mới sẽ trở thành cha của *cả hai* cây con. Nếu `left = 9` và `right = 6` mà ta lại đưa `6` lên, gốc mới `6` sẽ lập tức nhỏ hơn nút anh em `9` ngay tại tầng đó!

Hãy lần vết **S9** từng bước trên Max-Heap `[10, 9, 6, 3, 2, 5]`:

1. **Heap ban đầu**: gốc `10`, con trái `9` (hai con `3, 2`), con phải `6` (con trái `5`).
2. **Xóa gốc và đưa nút cuối lên**: bỏ `10`, đặt nút cuối `5` (chỉ số `5`) lên vị trí `0`, còn `[5, 9, 6, 3, 2]`.
3. **So sánh hai con của `5`**: con trái là `9` (chỉ số `1`), con phải là `6` (chỉ số `2`). Con lớn hơn là `9 > 5`, nên đổi chỗ `5` và `9` $\to$ `[9, 5, 6, 3, 2]`.
4. **Kiểm tra vị trí mới của `5` (chỉ số `1`)**: hai con là `3` (chỉ số `3`) và `2` (chỉ số `4`). Cả hai đều $\le 5$, nên quá trình đẩy xuống dừng lại.

```mermaid
flowchart TD
  subgraph S9_Before["Before remove_max: [10, 9, 6, 3, 2, 5]"]
    B0["10"] --> B1["9"]
    B0 --> B2["6"]
    B1 --> B3["3"]
    B1 --> B4["2"]
    B2 --> B5["5"]
  end
  subgraph S9_Mid["Move last (5) to root: [5, 9, 6, 3, 2]"]
    M0["5"] --> M1["9"]
    M0 --> M2["6"]
    M1 --> M3["3"]
    M1 --> M4["2"]
  end
  subgraph S9_After["Trickle 5 down (swap with 9): [9, 5, 6, 3, 2]"]
    A0["9"] --> A1["5"]
    A0 --> A2["6"]
    A1 --> A3["3"]
    A1 --> A4["2"]
  end
```

*Cách đọc sơ đồ*: đọc từ trái sang phải qua ba trạng thái. Chỉ các nút trên đường đi đơn `0 -> 1` di chuyển; cây con phải gốc `6` và hai lá `3, 2` đứng nguyên tại chỗ.

### 2.2 Chèn khóa mới qua thao tác đẩy lên (`trickle-up`)

Thao tác chèn đi theo chiều ngược lại (S10):

1. Đặt khóa mới vào chỉ số `N` (vị trí trống kế tiếp ở tầng đáy, bảo toàn cây đầy đủ) và tăng `N`.
2. **Đẩy lên (trickle-up / sift-up)**: chừng nào nút mới chưa lên tới gốc và còn lớn hơn hẳn nút cha `arr[(i - 1) / 2]`, hãy đổi chỗ nó với cha.

Ta không cần nhìn sang nút anh em khi đẩy lên: nếu con mới `x` lớn hơn cha `p`, và trước đó `p` đã lớn hơn hoặc bằng nút anh em `s` (`p >= s`), thì theo tính bắc cầu `x > p >= s`, nên khi `x` thế chỗ `p`, nó tự động trội hơn luôn cả `s`.

Tiếp nối kết quả của **S9**, lần vết **S11** khi chèn `15` vào `[9, 5, 6, 3, 2]`:

1. **Gắn vào ô đầy đủ kế tiếp**: chỉ số `5` là con trái của `6` (chỉ số `2`), cho mảng `[9, 5, 6, 3, 2, 15]`.
2. **So sánh lần 1**: cha của chỉ số `5` là `(5 - 1) / 2 = 2` (khóa `6`). Vì `15 > 6`, đổi chỗ hai nút $\to$ `[9, 5, 15, 3, 2, 6]`.
3. **So sánh lần 2**: cha của chỉ số `2` là `(2 - 1) / 2 = 0` (khóa `9`). Vì `15 > 9`, đổi chỗ hai nút $\to$ `[15, 5, 9, 3, 2, 6]`.
4. **Dừng**: `15` đã nằm ở gốc (chỉ số `0`).

```mermaid
flowchart TD
  subgraph S11_Start["Insert 15 at index 5: [9, 5, 6, 3, 2, 15]"]
    I0["9"] --> I1["5"]
    I0 --> I2["6"]
    I1 --> I3["3"]
    I1 --> I4["2"]
    I2 --> I5["15"]
  end
  subgraph S11_Step1["Swap 15 and 6: [9, 5, 15, 3, 2, 6]"]
    P0["9"] --> P1["5"]
    P0 --> P2["15"]
    P1 --> P3["3"]
    P1 --> P4["2"]
    P2 --> P5["6"]
  end
  subgraph S11_Done["Swap 15 and 9: [15, 5, 9, 3, 2, 6]"]
    D0["15"] --> D1["5"]
    D0 --> D2["9"]
    D1 --> D3["3"]
    D1 --> D4["2"]
    D2 --> D5["6"]
  end
```

*Cách đọc sơ đồ*: `15` leo theo hai liên kết cha (`5 -> 2 -> 0`), thực hiện đúng $2$ phép đổi chỗ—khớp với chiều cao $h = 2$ của cây nhị phân đầy đủ $6$ nút.

### 2.3 Cận chiều cao logarit và lý do heap không thay thế được BST

Trong cây nhị phân đầy đủ gồm $N \ge 1$ nút, các tầng $0, 1, \dots, h - 1$ đều đầy hoàn toàn (chứa $1 + 2 + \dots + 2^{h-1} = 2^h - 1$ nút), còn tầng $h$ chứa ít nhất $1$ nút và nhiều nhất $2^h$ nút. Do đó:

$$
2^h \le N < 2^{h+1} \implies h = \lfloor \log_2 N \rfloor
$$

Cả `insert` (đẩy lên) lẫn `remove_max` (đẩy xuống) đều đi dọc theo tối đa một đường từ gốc đến lá dài $h$ cạnh, nên mỗi thao tác thực hiện tối đa $\lfloor \log_2 N \rfloor$ phép đổi chỗ và $2 \lfloor \log_2 N \rfloor$ phép so sánh, đạt thời gian xấu nhất $O(\log_2 N)$.

> [!note] Supplementary — Chiều cao chính xác so với "xấp xỉ log2(N)" (S10)
> Slide 10 diễn đạt số phép đổi chỗ xấu nhất là "approximately $\log_2(N)$". Chính xác hơn, nếu đo chiều cao theo số cạnh trên đường dài nhất từ gốc tới lá thì $h = \lfloor \log_2 N \rfloor$. Với $N = 6$, $\lfloor \log_2 6 \rfloor = 2$, giải thích vì sao chèn `15` vào heap 5 nút để thành 6 nút chỉ cần tối đa $2$ lần đổi chỗ.

Vì sao không dùng heap cho mọi việc mà BST làm được? Bởi vì **heap không hỗ trợ duyệt theo thứ tự sắp xếp hay tìm kiếm khóa bất kỳ trong $O(\log N)$** (S12):

- **Duyệt thứ tự thất bại**: phép duyệt trung thứ tự (`trái, gốc, phải`) trên heap `[15, 5, 9, 3, 2, 6]` cho ra `3, 5, 2, 15, 6, 9`—hoàn toàn chưa sắp xếp.
- **Tìm khóa bất kỳ tốn $O(N)$**: giả sử cần tìm `6` trong `[15, 5, 9, 3, 2, 6]`. Ở gốc `15`, vì `6 < 15`, `6` có thể nằm ở cây con trái *hoặc* cây con phải. Ta chỉ có thể cắt tỉa một nhánh khi gốc nhánh đó đã nhỏ hơn giá trị cần tìm; trong trường hợp xấu nhất, một khóa nhỏ hơn mọi nút trong buộc ta phải xét $\Omega(N)$ nút.

<details>
<summary>Tự kiểm tra — Số phép đổi chỗ tối đa khi chèn một phần tử vào Max-Heap 1.000 nút là bao nhiêu?</summary>

Tối đa $\lfloor \log_2(1001) \rfloor = 9$ phép đổi chỗ (vì $2^9 = 512 \le 1001 < 1024 = 2^{10}$). Dù có hàng nghìn phần tử, một lần chèn chỉ leo tối đa chín tầng.

</details>

## 3. Heapsort: Dựng Heap và Sắp xếp tại chỗ

*Lý thuyết — S13–S17*

### 3.1 Chèn tuần tự ($O(N \log N)$) so với dựng heap từ dưới lên ($O(N)$)

**Heapsort** biến một mảng bất kỳ thành mảng đã sắp xếp qua hai pha: trước tiên dựng một Max-Heap từ mảng đầu vào, sau đó rút dần phần tử lớn nhất ra (S13–S14). Có hai cách dựng Max-Heap ban đầu:

1. **Chèn tuần tự từ trên xuống** (S13): bắt đầu từ heap rỗng rồi gọi `insert` (đẩy lên) cho từng chỉ số `1 .. N - 1`. Một nửa số nút nằm ở tầng đáy và có thể phải leo tới $h = \lfloor \log_2 N \rfloor$ bước, nên tổng công việc xấu nhất là:

$$
\sum_{k=1}^{N} \lfloor \log_2 k \rfloor = \Theta(N \log N)
$$

2. **Dựng heap từ dưới lên (thuật toán Floyd)** (S14): xem ngay mảng gốc `[0 .. N - 1]` như một cây nhị phân đầy đủ. Mọi nút lá (chỉ số `N / 2 .. N - 1`) đương nhiên đã là một Max-Heap 1 nút hợp lệ! Duyệt ngược từ nút không phải lá cuối cùng `i = N / 2 - 1` về `0` và gọi `trickle_down(i)`.

Vì sao dựng heap từ dưới lên lại chỉ tốn $O(N)$ thay vì $O(N \log N)$? Vì đa số nút nằm sát đáy và chỉ đẩy xuống được rất ít tầng. Ở độ cao $k$ tính từ tầng lá lên, chỉ có tối đa $\lceil N / 2^{k+1} \rceil$ nút, và mỗi nút đi xuống tối đa $k$ bước:

$$
\sum_{k=0}^{\lfloor \log_2 N \rfloor} \left\lceil \frac{N}{2^{k+1}} \right\rceil \cdot k \le N \sum_{k=0}^{\infty} \frac{k}{2^{k+1}} = N \cdot 1 = O(N)
$$

Vì $\sum_{k=0}^{\infty} k / 2^{k+1} = 1$, dựng heap từ dưới lên chạy trong **thời gian tuyến tính $O(N)$**, dù mỗi lần `trickle_down` tại gốc có thể mất $O(\log N)$.

### 3.2 Lần vết Heapsort đầy đủ trên `[6, 3, 5, 9, 2, 10]`

Hãy lần vết **Slides 15–16** trên đúng mảng đầu vào `A = [6, 3, 5, 9, 2, 10]` ($N = 6$).

**Pha 1 — Dựng heap từ dưới lên (S15–S16):**
Cây ban đầu đặt `6` tại gốc `0`, `3` và `5` tại chỉ số `1` và `2`, `9` và `2` dưới `3`, và `10` làm con trái của `5`. Nút không phải lá cuối cùng là `6 / 2 - 1 = 2`.

- **Bước 1 (`i = 2`, khóa `5`)**: chỉ có con trái `10` (chỉ số `5`). Vì `10 > 5`, đổi chỗ `5` và `10` $\to$ `[6, 3, 10, 9, 2, 5]`.
- **Bước 2 (`i = 1`, khóa `3`)**: hai con là `9` (chỉ số `3`) và `2` (chỉ số `4`). Con lớn hơn là `9 > 3`, đổi chỗ `3` và `9` $\to$ `[6, 9, 10, 3, 2, 5]`. (Cả hai cây con dưới gốc lúc này đều đã là Max-Heap hợp lệ—kết thúc Lượt 1 trên **S15**.)
- **Bước 3 (`i = 0`, khóa `6`)**: hai con là `9` (chỉ số `1`) và `10` (chỉ số `2`). Con lớn hơn là `10 > 6`, đổi chỗ `6` và `10` $\to$ `[10, 9, 6, 3, 2, 5]`. Kiểm tra tiếp `6` ở chỉ số `2`: con duy nhất `5` thỏa `6 >= 5`, nên đẩy xuống dừng lại (**S16**).

Để ý rằng `[10, 9, 6, 3, 2, 5]` chính xác là Max-Heap xuất phát ở **S9**!

```mermaid
flowchart TD
  subgraph HS_Init["Input [6, 3, 5, 9, 2, 10]"]
    R0["6"] --> R1["3"]
    R0 --> R2["5"]
    R1 --> R3["9"]
    R1 --> R4["2"]
    R2 --> R5["10"]
  end
  subgraph HS_Pass1["After i=2 and i=1: [6, 9, 10, 3, 2, 5]"]
    P0["6"] --> P1["9"]
    P0 --> P2["10"]
    P1 --> P3["3"]
    P1 --> P4["2"]
    P2 --> P5["5"]
  end
  subgraph HS_Built["After i=0 (Max-Heap): [10, 9, 6, 3, 2, 5]"]
    H0["10"] --> H1["9"]
    H0 --> H2["6"]
    H1 --> H3["3"]
    H1 --> H4["2"]
    H2 --> H5["5"]
  end
```

*Cách đọc sơ đồ*: phép dựng heap từ dưới lên sửa các cây con theo hướng từ lá đi lên. Khi `i = 2` và `i = 1` đã thành Max-Heap, chỉ một lần đẩy xuống tại `i = 0` tạo ra Max-Heap hoàn chỉnh ở `HS_Built`.

> [!note] Supplementary — Phạm vi Slide 15–16 so với Heapsort hoàn chỉnh
> Slide 15–16 dừng lại ngay khi `[6, 3, 5, 9, 2, 10]` trở thành Max-Heap `[10, 9, 6, 3, 2, 5]`. Để hoàn tất việc sắp xếp tăng dần mà không cấp phát thêm mảng phụ, Heapsort chạy tiếp $N - 1$ lần rút cực đại: mỗi bước hoán đổi `A[0]` với phần tử heap cuối `A[end]`, thu hẹp tiền tố heap hoạt động về `[0 .. end - 1]`, rồi đẩy nút gốc mới xuống bên trong tiền tố đó.

**Pha 2 — Rút cực đại lặp lại (sắp xếp tại chỗ):**

| Bước | Hoán đổi `A[0]` với `A[end]` | Kích thước heap còn lại | Kết quả đẩy xuống (`heap \| hậu tố đã sắp xếp`) |
| --- | --- | --- | --- |
| Bắt đầu | — | `6` | `[10, 9, 6, 3, 2, 5]` |
| `end = 5` | Đổi `10` và `5` | `5` | `[5, 9, 6, 3, 2 \| 10]` $\to$ `[9, 5, 6, 3, 2 \| 10]` |
| `end = 4` | Đổi `9` và `2` | `4` | `[2, 5, 6, 3 \| 9, 10]` $\to$ `[6, 5, 2, 3 \| 9, 10]` |
| `end = 3` | Đổi `6` và `3` | `3` | `[3, 5, 2 \| 6, 9, 10]` $\to$ `[5, 3, 2 \| 6, 9, 10]` |
| `end = 2` | Đổi `5` và `2` | `2` | `[2, 3 \| 5, 6, 9, 10]` $\to$ `[3, 2 \| 5, 6, 9, 10]` |
| `end = 1` | Đổi `3` và `2` | `1` | `[2 \| 3, 5, 6, 9, 10]` |

Kết quả sắp xếp thu được là **`[2, 3, 5, 6, 9, 10]`**, trong thời gian xấu nhất $O(N) + O(N \log N) = O(N \log N)$ và bộ nhớ phụ $O(1)$.

Để tự luyện tập thêm theo bài tập ở nhà trên slide (**S17**), hãy lấy dãy `{30, 50, 70, 10, 20, 60, 15, 25, 85}` và so sánh dựng Max-Heap bằng `insert` tuần tự với dựng từ dưới lên, sau đó tự xóa gốc và xóa một nút trong sao cho cả hai bất biến đều được giữ nguyên.

<details>
<summary>Tự kiểm tra — Vì sao Heapsort tăng dần lại dựng Max-Heap thay vì Min-Heap?</summary>

Khi hoán đổi `A[0]` với `A[end]` ở cuối vùng heap đang hoạt động, phần tử lớn nhất lập tức rơi đúng vào vị trí cuối cùng đã sắp xếp ở bên phải mảng, còn vùng `A[0 .. end - 1]` vẫn liền mạch. Nếu dùng Min-Heap tại chỗ, `pop_min` sẽ đẩy phần tử *nhỏ nhất* về cuối mảng (cho thứ tự giảm dần), trừ phi ta chép sang một mảng kết quả riêng.

</details>

## 4. Kiểu dữ liệu trừu tượng Graph và các cách biểu diễn

*Lý thuyết — S18–S26*

### 4.1 Từ cây sang đồ thị: đỉnh, cạnh, đường đi, chu trình và tính liên thông

Cây biểu diễn các quan hệ phân cấp cha–con thuần túy (S18). Nhiều bài toán thực tế—mạng lưới giao thông, đồ thị môn tiên quyết, mạng ngang hàng—không mang tính phân cấp: một nút có thể có nhiều tiền bối, nhiều lộ trình đến cùng một đích hoặc có vòng lặp quay lại chính nó.

Một **đồ thị (graph)** $G = (V, E)$ gồm một tập hữu hạn các **đỉnh (vertices / nodes)** $V$ và một tập các **cạnh (edges)** $E$ nối các cặp đỉnh (S19):

- **Vô hướng so với có hướng**: cạnh vô hướng $\{u, v\}$ cho phép đi lại theo cả hai chiều; cạnh có hướng $(u, v)$ (cung) chỉ đi từ $u$ sang $v$.
- **Đồ thị có trọng số (weighted graph)** (S21): mỗi cạnh mang một giá trị số hoặc nhãn (chẳng hạn khoảng cách hoặc chi phí di chuyển giữa các thành phố).
- **Đường đi (path) và đường đi đơn (simple path)** (S19–S20): **đường đi** là một dãy các cạnh nối từ đỉnh này tới đỉnh khác. Đường đi nói chung có thể đi qua một đỉnh nhiều lần, còn **đường đi đơn** không lặp lại đỉnh nào.
- **Chu trình (cycle)** (S20): là một đường đi bắt đầu và kết thúc tại cùng một đỉnh nhưng không đi qua các đỉnh khác quá một lần.
- **Liên thông (connected) so với không liên thông (disconnected)** (S20–S21): đồ thị vô hướng là **liên thông** nếu có đường đi giữa mọi cặp đỉnh; ngược lại nó **không liên thông** và tách thành hai hay nhiều **thành phần liên thông**.
- **Đồ thị đầy đủ (complete graph)** (S21): có cạnh nối giữa mọi cặp đỉnh phân biệt. Một đơn đồ thị vô hướng đầy đủ gồm $N$ đỉnh có đúng $N(N - 1)/2$ cạnh (còn đồ thị có hướng đầy đủ không khuyên có $N(N - 1)$ cung).

Các phép toán cơ bản của **Graph ADT** gồm tạo đồ thị rỗng, kiểm tra rỗng, thêm hoặc xóa đỉnh/cạnh, truy xuất hoặc cập nhật dữ liệu tại đỉnh, và kiểm tra sự tồn tại của cạnh giữa hai đỉnh (S22).

### 4.2 Ma trận kề (Adjacency Matrix) so với Danh sách kề (Adjacency List)

Ta lưu trữ $G = (V, E)$ trong bộ nhớ thế nào khi có $|V| = V$ đỉnh và $|E| = E$ cạnh? Hai cách biểu diễn kinh điển đánh đổi dung lượng bộ nhớ lấy tốc độ truy vấn khác nhau:

1. **Ma trận kề (Adjacency matrix)**: một bảng $V \times V$ kiểu Boolean (hoặc trọng số) $M$ sao cho $M[u][v] = 1$ (hoặc trọng số $w$) khi và chỉ khi có cạnh $(u, v) \in E$.
2. **Danh sách kề (Adjacency list)** (S23–S26): một mảng gồm $V$ danh sách (hoặc `std::vector`), trong đó danh sách `adj[u]` chứa mọi đỉnh $v$ kề với $u$ (với cạnh vô hướng $\{u, v\}$, $v$ nằm trong `adj[u]` và $u$ nằm trong `adj[v]`).

| Phép toán hoặc chi phí | Ma trận kề | Danh sách kề (S23–S26) |
| --- | --- | --- |
| Dung lượng bộ nhớ | $\Theta(V^2)$ | $\Theta(V + E)$ |
| Kiểm tra cạnh `(u, v)` có tồn tại không (S25) | $O(1)$ tra mảng `M[u][v]` | $O(\deg(u))$ duyệt danh sách `adj[u]` |
| Liệt kê mọi đỉnh kề của `u` (S26) | $\Theta(V)$ quét hết hàng `u` | $\Theta(\deg(u))$ đi dọc `adj[u]` |
| Duyệt toàn bộ đồ thị (DFS / BFS) | $\Theta(V^2)$ | $\Theta(V + E)$ |
| Phù hợp nhất cho | Đồ thị dày ($E \approx V^2$) | Đồ thị thưa ($E \ll V^2$) |

Hãy chú ý lý do bài giảng nhấn mạnh danh sách kề ở **S25–S26**: kiểm tra một cạnh riêng lẻ `(u, v)` phải duyệt danh sách của `u`, chậm hơn mức $O(1)$ của ma trận; nhưng việc liệt kê *toàn bộ* đỉnh kề của `u`—chính là thao tác mà DFS và BFS làm tại mỗi đỉnh được thăm—chỉ chạm đúng các cạnh thực sự gắn vào `u`, giữ tổng thời gian duyệt là tuyến tính theo $V + E$ với đồ thị thưa.

<details>
<summary>Tự kiểm tra — Một mạng giao thông có 10.000 giao lộ và 25.000 đoạn đường. Cách biểu diễn nào tiết kiệm bộ nhớ hơn hàng nghìn lần?</summary>

**Danh sách kề**. Với $V = 10{,}000$, ma trận kề tốn $V^2 = 10^8$ ô (hầu hết bằng 0), trong khi danh sách kề chỉ lưu $V = 10{,}000$ đầu danh sách và $2E = 50{,}000$ nút lân cận—ít hơn khoảng $2{,}000$ lần—và cho phép BFS/DFS chạy trong $O(V + E)$ thay vì $O(V^2)$.

</details>

## 5. Duyệt đồ thị: DFS và BFS

*Lý thuyết — S27–S33*

### 5.1 Tính đến được so với duyệt cây và thứ tự các đỉnh kề

Khác với duyệt cây luôn xuất phát từ gốc và đi qua mọi nút trong một hệ phân cấp thống nhất, **duyệt đồ thị** xuất phát từ một đỉnh chỉ định $s$ và thăm mọi đỉnh đến được từ $s$ (S27). Nếu đồ thị không liên thông, phép duyệt từ $s$ chỉ đi hết thành phần liên thông chứa $s$. Ngay cả khi đồ thị liên thông, sự tồn tại của chu trình buộc ta phải duy trì cờ `visited` cho mỗi đỉnh để không lặp vô tận.

Vì các đỉnh kề của một đỉnh không có vị trí trái/phải cố định, cả DFS lẫn BFS đều không ấn định một thứ tự thăm duy nhất trừ khi danh sách kề được sắp xếp (S30). Theo quy ước của bài giảng (**S30–S33**), ta sắp xếp mỗi danh sách kề theo **thứ tự bảng chữ cái** (`a` trước `b`, v.v.). Điểm then chốt là: **nếu DFS và BFS cùng bắt đầu tại một đỉnh $s$, chúng có thể đi qua các đỉnh theo thứ tự khác nhau nhưng luôn thăm đúng cùng một tập đỉnh đến được** (S28).

Xét đồ thị vô hướng 9 đỉnh, 11 cạnh từ **S31** và **S33**, với tập đỉnh $\{a, b, c, d, e, f, g, h, i\}$ và tập cạnh $\{a\text{-}b,\ a\text{-}f,\ a\text{-}i,\ b\text{-}c,\ b\text{-}e,\ c\text{-}d,\ c\text{-}e,\ d\text{-}g,\ d\text{-}h,\ e\text{-}g,\ f\text{-}g\}$:

```mermaid
graph LR
  a((a)) --- b((b))
  a --- f((f))
  a --- i((i))
  b --- c((c))
  b --- e((e))
  c --- d((d))
  c --- e
  d --- g((g))
  d --- h((h))
  e --- g
  f --- g
```

*Cách đọc đồ thị*: các cạnh đều vô hướng; đỉnh `i` chỉ nối với `a`, `h` chỉ nối với `d`, còn `a-b-c-d-g-f-a` tạo thành vòng ngoài với các dây cung `b-e`, `c-e`, `e-g`. Danh sách kề đã sắp xếp là:
`a: [b, f, i]`, `b: [a, c, e]`, `c: [b, d, e]`, `d: [c, g, h]`, `e: [b, c, g]`, `f: [a, g]`, `g: [d, e, f]`, `h: [d]`, `i: [a]`.

### 5.2 Tìm kiếm theo chiều sâu (DFS) trên đồ thị bài giảng

**Tìm kiếm theo chiều sâu (DFS)** lao sâu hết mức có thể dọc theo các cạnh chưa thăm trước khi quay lui (**S29–S31**). Mỗi lần chạm tới một đỉnh chưa thăm `u`, thuật toán đánh dấu `u` đã thăm ngay lập tức rồi đệ quy sang đỉnh kề chưa thăm đầu tiên trong `adj[u]`, dùng ngăn xếp lời gọi (hoặc một **stack** tường minh chứa các đỉnh) để nhớ điểm quay lui khi gặp ngõ cụt.

Lần vết DFS đệ quy xuất phát từ `a` với danh sách kề đã sắp xếp (**S31**):

| Bước | Hành động / lời gọi | Kiểm tra đỉnh kề tại đỉnh hiện tại | Thứ tự đã thăm |
| --- | --- | --- | --- |
| 1 | Thăm `a` | `adj[a] = [b, f, i]` $\to$ đi tới `b` | `a` |
| 2 | Thăm `b` | `adj[b] = [a, c, e]` (`a` đã thăm) $\to$ đi tới `c` | `a b` |
| 3 | Thăm `c` | `adj[c] = [b, d, e]` (`b` đã thăm) $\to$ đi tới `d` | `a b c` |
| 4 | Thăm `d` | `adj[d] = [c, g, h]` (`c` đã thăm) $\to$ đi tới `g` | `a b c d` |
| 5 | Thăm `g` | `adj[g] = [d, e, f]` (`d` đã thăm) $\to$ đi tới `e` | `a b c d g` |
| 6 | Thăm `e` | `adj[e] = [b, c, g]` (đã thăm hết!) $\to$ quay lui về `g` | `a b c d g e` |
| 7 | Tiếp tục tại `g` | Kế tiếp trong `adj[g]` là `f` $\to$ đi tới `f` | `a b c d g e` |
| 8 | Thăm `f` | `adj[f] = [a, g]` (đã thăm hết!) $\to$ quay lui về `g`, rồi `d` | `a b c d g e f` |
| 9 | Tiếp tục tại `d` | Kế tiếp trong `adj[d]` là `h` $\to$ đi tới `h` | `a b c d g e f` |
| 10 | Thăm `h` | `adj[h] = [d]` (đã thăm) $\to$ quay lui `h -> d -> c -> b -> a` | `a b c d g e f h` |
| 11 | Tiếp tục tại `a` | `f` đã được thăm; kế tiếp là `i` $\to$ thăm `i` (`adj[i] = [a]`) | **`a b c d g e f h i`** |

Hãy để ý `f` vốn là hàng xóm trực tiếp của `a`, nhưng DFS đã đi tới `f` sớm hơn nhiều qua nhánh sâu `a -> b -> c -> d -> g -> f`! Khi DFS rút hết lời gọi quay ngược lại `a`, `f` đã được đánh dấu thăm rồi nên `a` bỏ qua `f` và đi thẳng sang `i`. Kết quả **`a b c d g e f h i`** khớp từng ký tự với **S31**.

> [!note] Supplementary — DFS đệ quy so với thứ tự stack lặp ngây thơ
> Nếu bạn viết vòng lặp lấy `u` khỏi stack rồi đẩy toàn bộ `adj[u]` theo thứ tự xuôi (`b`, rồi `f`, rồi `i`), `i` sẽ nằm trên đỉnh stack và bị lấy ra *trước*, cho ra `a i f g e c b d h`—vẫn là một DFS hợp lệ, nhưng không trùng thứ tự của S31. Để tái tạo đúng DFS đệ quy có sắp xếp (`a b c d g e f h i`) bằng `std::stack` tường minh, cần đẩy các đỉnh kề chưa thăm theo thứ tự **ngược** (`i`, rồi `f`, rồi `b`), nhờ đó `b` nằm trên đỉnh stack và được lấy ra kế tiếp.

### 5.3 Tìm kiếm theo chiều rộng (BFS) trên đồ thị bài giảng

**Tìm kiếm theo chiều rộng (BFS)** tuân theo chiến lược *thăm trước, mở rộng trước* (*first visited, first explored*, **S32–S33**): thuật toán thăm mọi đỉnh cách `a` khoảng cách $1$ trước khi đi sang bất kỳ đỉnh nào ở khoảng cách $2$, rồi khoảng cách $3$, cứ thế tiếp tục. Vì thứ tự FIFO ưu tiên các đỉnh được phát hiện sớm hơn, BFS dùng một **hàng đợi (queue)**.

Bất biến sống còn: **đánh dấu đỉnh `visited` ngay tại thời điểm đưa vào queue**, không đợi đến lúc lấy ra khỏi queue. Nếu trì hoãn việc đánh dấu, cùng một đỉnh có thể bị nhiều đỉnh kề cùng mức đẩy vào queue nhiều lần.

Lần vết BFS từ `a` trên chính đồ thị đó (**S33**):

| Bước | Đỉnh lấy ra | Đỉnh kề chưa thăm được đẩy vào (đã xếp) | Queue sau bước (đầu $\to$ cuối) | Thứ tự đã thăm |
| --- | --- | --- | --- | --- |
| Khởi tạo | — | Đưa `a` vào (khoảng cách 0) | `[a]` | — |
| 1 | `a` | `b, f, i` (mức 1) | `[b, f, i]` | `a` |
| 2 | `b` | `c, e` (mức 2; `a` đã thăm) | `[f, i, c, e]` | `a b` |
| 3 | `f` | `g` (mức 2; `a` đã thăm) | `[i, c, e, g]` | `a b f` |
| 4 | `i` | không có (`a` đã thăm) | `[c, e, g]` | `a b f i` |
| 5 | `c` | `d` (mức 3; `b, e` đã thăm) | `[e, g, d]` | `a b f i c` |
| 6 | `e` | không có (`b, c, g` đã thăm) | `[g, d]` | `a b f i c e` |
| 7 | `g` | không có (`d, e, f` đã thăm) | `[d]` | `a b f i c e g` |
| 8 | `d` | `h` (mức 4; `c, g` đã thăm) | `[h]` | `a b f i c e g d` |
| 9 | `h` | không có (`d` đã thăm) | `[]` | **`a b f i c e g d h`** |

Thứ tự duyệt **`a b f i c e g d h`** khớp từng ký tự với **S33**, khám phá các đỉnh chặt chẽ theo số bước cạnh từ `a`:
- Khoảng cách 0: `a`
- Khoảng cách 1: `b, f, i`
- Khoảng cách 2: `c, e, g`
- Khoảng cách 3: `d`
- Khoảng cách 4: `h`

Và hãy đối chiếu với nhận định nền tảng ở **S28**: DFS thăm `{a, b, c, d, g, e, f, h, i}` còn BFS thăm `{a, b, f, i, c, e, g, d, h}`—hai trình tự khác nhau, nhưng **đúng cùng một thành phần liên thông 9 đỉnh**! Cả hai thuật toán đều chạy trong $\Theta(V + E)$ trên danh sách kề vì mỗi đỉnh vào stack/queue tối đa một lần ($\Theta(V)$) và mỗi cạnh vô hướng được xét đúng hai lần từ hai đầu mút ($\Theta(E)$).

<details>
<summary>Tự kiểm tra — Khoảng cách ngắn nhất theo số cạnh từ a tới g là bao nhiêu, và đường đi nào trong vết BFS đạt được nó?</summary>

Khoảng cách là **2** bước cạnh, theo đường `a -> f -> g` (được phát hiện khi lấy `f` ở mức 1 ra khỏi queue). Lưu ý rằng đường `a -> b -> e -> g` dài 3 cạnh, nên BFS tự động tìm ra đường ngắn hơn 2 cạnh trước cả khi `e` được lấy ra.

</details>

## 6. Thực hành — Cài đặt C++17 hoàn chỉnh và kiểm chứng

*Thực hành — mã nguồn C++17 đã kiểm chứng tái lập đúng S9, S11, S15–S16, S31 và S33*

Trước khi chạy đoạn mã bên dưới, hãy tự dự đoán sáu dòng kết quả in ra: trạng thái sau khi dựng heap từ `[6, 3, 5, 9, 2, 10]`, trạng thái sau `pop_max()` và `insert(15)`, mảng sau `heapsort`, cùng các dãy DFS (đệ quy và stack lặp) và BFS xuất phát từ `'a'` trên đồ thị bài giảng.

Chương trình C++17 độc lập dưới đây biên dịch sạch với `-std=c++17 -Wall -Wextra -fsanitize=address,undefined` và kiểm chứng toàn bộ các vết tính tay ở trên:

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <stdexcept>
#include <vector>

class MaxHeap {
public:
  MaxHeap() = default;

  explicit MaxHeap(std::vector<int> values) : data_(std::move(values)) {
    // Floyd's O(N) bottom-up heapify from the last non-leaf down to root 0.
    for (int i = static_cast<int>(data_.size()) / 2 - 1; i >= 0; --i) {
      trickle_down(static_cast<std::size_t>(i), data_.size());
    }
  }

  bool empty() const { return data_.empty(); }
  std::size_t size() const { return data_.size(); }

  int peek_max() const {
    if (data_.empty()) throw std::runtime_error("heap is empty");
    return data_[0];
  }

  void insert(int value) {
    data_.push_back(value);
    trickle_up(data_.size() - 1);
  }

  int pop_max() {
    if (data_.empty()) throw std::runtime_error("heap is empty");
    int max_val = data_[0];
    data_[0] = data_.back();
    data_.pop_back();
    if (!data_.empty()) {
      trickle_down(0, data_.size());
    }
    return max_val;
  }

  const std::vector<int>& raw() const { return data_; }

  static void heapsort(std::vector<int>& arr) {
    const std::size_t n = arr.size();
    if (n < 2) return;
    // Phase 1: build max-heap in place in O(N).
    for (int i = static_cast<int>(n) / 2 - 1; i >= 0; --i) {
      trickle_down_vec(arr, static_cast<std::size_t>(i), n);
    }
    // Phase 2: repeatedly move current max to the end and restore heap on [0, end).
    for (std::size_t end = n - 1; end > 0; --end) {
      std::swap(arr[0], arr[end]);
      trickle_down_vec(arr, 0, end);
    }
  }

private:
  std::vector<int> data_;

  void trickle_up(std::size_t idx) {
    while (idx > 0) {
      std::size_t parent = (idx - 1) / 2;
      if (data_[idx] <= data_[parent]) break;
      std::swap(data_[idx], data_[parent]);
      idx = parent;
    }
  }

  void trickle_down(std::size_t idx, std::size_t heap_size) {
    trickle_down_vec(data_, idx, heap_size);
  }

  static void trickle_down_vec(std::vector<int>& arr, std::size_t idx, std::size_t heap_size) {
    while (true) {
      std::size_t left = 2 * idx + 1;
      std::size_t right = 2 * idx + 2;
      std::size_t largest = idx;
      if (left < heap_size && arr[left] > arr[largest]) largest = left;
      if (right < heap_size && arr[right] > arr[largest]) largest = right;
      if (largest == idx) break;
      std::swap(arr[idx], arr[largest]);
      idx = largest;
    }
  }
};

void print_vec(const char* label, const std::vector<int>& v) {
  std::cout << label << "[";
  for (std::size_t i = 0; i < v.size(); ++i) {
    if (i > 0) std::cout << ", ";
    std::cout << v[i];
  }
  std::cout << "]\n";
}

void dfs_recursive(int u, const std::vector<std::vector<int>>& adj,
                   std::vector<bool>& visited, std::vector<char>& order) {
  visited[u] = true;
  order.push_back(static_cast<char>('a' + u));
  for (int v : adj[u]) {
    if (!visited[v]) {
      dfs_recursive(v, adj, visited, order);
    }
  }
}

std::vector<char> dfs_iterative(int start, const std::vector<std::vector<int>>& adj) {
  std::vector<bool> visited(adj.size(), false);
  std::vector<char> order;
  std::stack<int> st;
  st.push(start);
  while (!st.empty()) {
    int u = st.top();
    st.pop();
    if (visited[u]) continue;
    visited[u] = true;
    order.push_back(static_cast<char>('a' + u));
    // Push neighbors in reverse sorted order so the smallest unvisited pops first.
    for (auto it = adj[u].rbegin(); it != adj[u].rend(); ++it) {
      if (!visited[*it]) st.push(*it);
    }
  }
  return order;
}

std::vector<char> bfs(int start, const std::vector<std::vector<int>>& adj) {
  std::vector<bool> visited(adj.size(), false);
  std::vector<char> order;
  std::queue<int> q;
  visited[start] = true;
  q.push(start);
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    order.push_back(static_cast<char>('a' + u));
    for (int v : adj[u]) {
      if (!visited[v]) {
        visited[v] = true;
        q.push(v);
      }
    }
  }
  return order;
}

void print_chars(const char* label, const std::vector<char>& seq) {
  std::cout << label;
  for (std::size_t i = 0; i < seq.size(); ++i) {
    if (i > 0) std::cout << ' ';
    std::cout << seq[i];
  }
  std::cout << '\n';
}

int main() {
  // 1. Heapify + delete + insert trace (S9, S11, S15-S16)
  MaxHeap heap({6, 3, 5, 9, 2, 10});
  print_vec("Heapified [6, 3, 5, 9, 2, 10]: ", heap.raw());

  int removed = heap.pop_max();
  std::cout << "pop_max() -> " << removed << '\n';
  print_vec("After pop_max: ", heap.raw());

  heap.insert(15);
  print_vec("After insert(15): ", heap.raw());

  // 2. In-place Heapsort
  std::vector<int> data = {6, 3, 5, 9, 2, 10};
  MaxHeap::heapsort(data);
  print_vec("Heapsort result: ", data);

  // 3. Graph traversal on S31/S33 undirected graph {a..i}
  const int n = 9; // a=0 .. i=8
  std::vector<std::vector<int>> adj(n);
  auto add_edge = [&](char u, char v) {
    adj[u - 'a'].push_back(v - 'a');
    adj[v - 'a'].push_back(u - 'a');
  };
  add_edge('a', 'b');
  add_edge('a', 'f');
  add_edge('a', 'i');
  add_edge('b', 'c');
  add_edge('b', 'e');
  add_edge('c', 'd');
  add_edge('c', 'e');
  add_edge('d', 'g');
  add_edge('d', 'h');
  add_edge('e', 'g');
  add_edge('f', 'g');
  for (auto& neighbors : adj) {
    std::sort(neighbors.begin(), neighbors.end());
  }

  std::vector<bool> vis(n, false);
  std::vector<char> dfs_rec_order;
  dfs_recursive(0, adj, vis, dfs_rec_order);
  print_chars("DFS (recursive) from a: ", dfs_rec_order);
  print_chars("DFS (stack)     from a: ", dfs_iterative(0, adj));
  print_chars("BFS (queue)     from a: ", bfs(0, adj));
  return 0;
}

/* Verified stdout (compiled with g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Heapified [6, 3, 5, 9, 2, 10]: [10, 9, 6, 3, 2, 5]
pop_max() -> 10
After pop_max: [9, 5, 6, 3, 2]
After insert(15): [15, 5, 9, 3, 2, 6]
Heapsort result: [2, 3, 5, 6, 9, 10]
DFS (recursive) from a: a b c d g e f h i
DFS (stack)     from a: a b c d g e f h i
BFS (queue)     from a: a b f i c e g d h
*/
```

Mỗi dòng kết quả đều khớp với các phép suy dẫn bằng tay ở Mục 2, 3 và 5, không có cảnh báo biên dịch và không có lỗi từ AddressSanitizer hay UndefinedBehaviorSanitizer.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **Heap so với Cây tìm kiếm nhị phân (BST)** — BST đòi hỏi `left < root < right` trên toàn cây để tra cứu $O(\log N)$ và duyệt trung thứ tự ra dãy tăng dần; Max-Heap chỉ đòi hỏi `parent >= child` cục bộ, cho `peek_max` $O(1)$ và `insert`/`pop_max` $O(\log_2 N)$, nhưng tra cứu khóa bất kỳ tốn $O(N)$ và duyệt trung thứ tự không ra dãy đã sắp.
- **Đổi chỗ với con bất kỳ khi `trickle_down`** — Đổi với một đứa con lớn hơn gốc chưa đủ nếu đứa con *còn lại* còn lớn hơn nữa; luôn phải chọn `max(left, right)` để nút đưa lên trội hơn cả hai cây con.
- **Tưởng dựng heap luôn tốn $\Theta(N \log N)$** — Gọi `insert` $N$ lần tốn $\Theta(N \log N)$, nhưng phép `trickle_down` từ dưới lên của Floyd từ `N / 2 - 1` về `0` chỉ tốn $\Theta(N)$ vì phần lớn nút nằm gần tầng lá.
- **Đánh dấu `visited` trong BFS khi lấy ra thay vì lúc đưa vào queue** — Trì hoãn `visited[v] = true` tới lúc lấy `v` ra khiến nhiều đỉnh kề cùng mức đẩy trùng `v` vào queue, làm phình kích thước hàng đợi và lặp công việc.
- **Tưởng DFS/BFS luôn đi hết toàn đồ thị** — Khác với duyệt cây từ gốc, duyệt đồ thị từ `s` chỉ thăm đúng **thành phần liên thông** chứa `s`; với đồ thị không liên thông, cần vòng lặp ngoài qua mọi đỉnh `0 .. V - 1` để phủ hết các thành phần.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Max-Heap lưu cây đầy đủ vào mảng thế nào? | Đánh số theo mức: `left = 2i + 1`, `right = 2i + 2`, `parent = (i - 1) / 2` (từ 0) | Bất cứ khi nào giữ được bất biến cây nhị phân đầy đủ |
| Vì sao `insert` và `pop_max` đạt $O(\log_2 N)$? | `insert` thêm vào cuối rồi đẩy lên; `pop_max` đưa nút cuối lên gốc rồi đẩy xuống theo con lớn hơn | Chiều cao cây luôn là $h = \lfloor \log_2 N \rfloor$ với mọi $N \ge 1$ |
| Vì sao `build_heap` từ dưới lên $O(N)$ nhưng Heapsort là $O(N \log N)$? | Dựng heap từ dưới lên cộng dồn $\sum k / 2^{k+1} = O(N)$; rút cực đại $N - 1$ lần tốn $O(N \log N)$ | Sắp xếp tại chỗ tốn bộ nhớ phụ $O(1)$ (không ổn định) |
| Khi nào chọn danh sách kề thay vì ma trận kề? | Danh sách kề tốn $\Theta(V + E)$ bộ nhớ và duyệt trong $\Theta(V + E)$ | Đồ thị thưa ($E \ll V^2$); ma trận hợp đồ thị dày cần tra cạnh $O(1)$ |
| DFS và BFS khác nhau thế nào trên cùng thành phần liên thông? | DFS dùng đệ quy/stack (ưu tiên chiều sâu); BFS dùng queue (từng mức, ít cạnh nhất) | Cả hai đều thăm đúng cùng một tập đỉnh đến được từ đỉnh xuất phát `s` |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Priority Queue | Kiểu dữ liệu trừu tượng luôn lấy ra phần tử có độ ưu tiên cao nhất thay vì phần tử đến sớm nhất |
| Complete binary tree | Cây nhị phân đầy kín mọi tầng trừ có thể tầng đáy, với các lá tầng đáy dồn sát bên trái |
| Max-Heap / Min-Heap | Cây nhị phân đầy đủ mà mỗi nút đều $\ge$ (Max) hoặc $\le$ (Min) cả hai con của nó |
| Trickle-up / Trickle-down | Khôi phục thứ tự heap bằng cách đẩy lên phía gốc (`insert`) hoặc đẩy xuống qua con lớn hơn (`pop_max`, `heapify`) |
| Floyd's bottom-up heapify | Dựng heap trong $O(N)$ bằng cách đẩy xuống ngược từ `N / 2 - 1` về `0` |
| Simple path & Cycle | Đường đi đơn không lặp đỉnh; chu trình bắt đầu và kết thúc cùng một đỉnh, không lặp đỉnh nào khác |
| Connected / Complete graph | Liên thông: mọi cặp đỉnh đều có đường đi; Đầy đủ: mọi cặp đỉnh đều có cạnh nối trực tiếp ($N(N-1)/2$ cạnh vô hướng) |
| Adjacency list / matrix | Biểu diễn chỉ lưu các hàng xóm thực sự của mỗi đỉnh ($\Theta(V + E)$) so với bảng đầy đủ $V \times V$ ($\Theta(V^2)$) |
| Depth-First Search (DFS) | Duyệt đồ thị đi sâu hết mức qua ngăn xếp lời gọi hoặc stack tường minh trước khi quay lui |
| Breadth-First Search (BFS) | Duyệt đồ thị theo từng mức khoảng cách cạnh tăng dần từ nguồn nhờ hàng đợi FIFO |

## Câu hỏi ôn tập

1. Trình bày hai bất biến mọi Max-Heap nhị phân phải giữ và giải thích vì sao tìm một khóa bất kỳ vẫn tốn $O(N)$ trong trường hợp xấu nhất.
2. Quy đổi các công thức chỉ số từ 0 (`left = 2i + 1`, `right = 2i + 2`, `parent = (i - 1) / 2`) sang đánh số từ 1 (`root = 1`) và kiểm tra cả hai bộ công thức tại nút chứa `9` trong `[10, 9, 6, 3, 2, 5]`.
3. Lần vết `pop_max()` rồi tiếp theo là `insert(12)` trên Max-Heap `[15, 5, 9, 3, 2, 6]`, ghi lại mảng sau mỗi lần đổi chỗ.
4. Ghi lại trạng thái mảng sau mỗi bước `trickle_down` khi chạy thuật toán dựng heap từ dưới lên của Floyd trên `[4, 1, 8, 7, 9, 3, 10]`.
5. Vì sao gọi `insert` $N$ lần để dựng heap tốn $\Theta(N \log N)$ trong trường hợp xấu nhất còn dựng từ dưới lên chỉ tốn $O(N)$?
6. Giả sử `pop_max()` thay `arr[0]` bằng `arr[N - 1]`, nhưng trong `trickle_down` lại đổi `arr[idx]` với `arr[left]` ngay khi thấy `arr[left] > arr[idx]` mà không kiểm tra `arr[right]`. Hãy dựng một phản ví dụ 3 nút cho thấy lỗi này phá vỡ bất biến Max-Heap.
7. Một đơn đồ thị vô hướng có $12$ đỉnh. Số cạnh tối đa có thể có là bao nhiêu, và ma trận kề so với danh sách kề lưu bao nhiêu ô / nút lân cận?
8. Dùng đồ thị bài giảng trên `{a..i}`, giả sử ta xóa cạnh `{b, c}` và thêm cạnh `{i, h}`. Hãy cho biết thứ tự DFS và BFS mới (danh sách kề xếp theo bảng chữ cái) khi xuất phát từ `a`.
9. Trong `dfs_iterative`, một sinh viên viết `for (int v : adj[u])` thay vì duyệt ngược `adj[u].rbegin() .. adj[u].rend()`, trong khi vẫn giữ `adj` xếp theo bảng chữ cái. Đoạn mã sẽ in ra dãy nào trên đồ thị gốc bắt đầu từ `a`, và dãy đó có còn là một phép duyệt DFS hợp lệ không?
10. Bạn đang làm game chiến thuật theo lượt trên lưới vuông $500 \times 500$, mỗi ô chỉ đi sang $4$ ô kề trực giao (trừ ô tường chắn). Nên dùng BFS hay DFS để tìm số bước di chuyển ít nhất tới ô đích, và nên lưu đồ thị bằng ma trận kề tường minh hay đồ thị ngầm định / danh sách kề?

<details>
<summary>Supplementary — đáp án gợi ý (1–10)</summary>

1. **Bất biến & tra cứu**: (1) Cây nhị phân đầy đủ (các tầng dồn trái); (2) Thứ tự heap ($\text{cha} \ge \text{con}$). Vì các nhánh anh em không có thứ tự trái–phải, mọi khóa nhỏ hơn gốc đều có thể nằm ở một hoặc cả hai cây con, buộc phải kiểm tra tới $O(N)$ nút trong trường hợp xấu nhất.
2. **Công thức đánh số từ 1**: `left = 2i`, `right = 2i + 1`, `parent = i / 2`. Nút `9` nằm ở `i = 1` theo chỉ số từ 0 (`left = 3` (`3`), `right = 4` (`2`), `parent = 0` (`10`)) và `i = 2` theo chỉ số từ 1 (`left = 4` (`3`), `right = 5` (`2`), `parent = 1` (`10`)).
3. **Lần vết `[15, 5, 9, 3, 2, 6]`**: `pop_max()` lấy `15`, đưa `6` lên gốc $\to$ `[6, 5, 9, 3, 2]`, đổi `6` với con lớn hơn `9` $\to$ `[9, 5, 6, 3, 2]`. Tiếp theo `insert(12)` gắn vào chỉ số `5` $\to$ `[9, 5, 6, 3, 2, 12]`, đổi `12` với cha `6` $\to$ `[9, 5, 12, 3, 2, 6]`, đổi `12` với cha `9` $\to$ `[12, 5, 9, 3, 2, 6]`.
4. **Dựng heap từ dưới lên trên `[4, 1, 8, 7, 9, 3, 10]`**: Nút không phải lá cuối là `7/2 - 1 = 2`. `i = 2` (`8` so với `3, 10`): đổi `8` và `10` $\to$ `[4, 1, 10, 7, 9, 3, 8]`. `i = 1` (`1` so với `7, 9`): đổi `1` và `9` $\to$ `[4, 9, 10, 7, 1, 3, 8]`. `i = 0` (`4` so với `9, 10`): đổi `4` và `10` $\to$ `[10, 9, 4, 7, 1, 3, 8]`, rồi đổi tiếp `4` với `8` $\to$ `[10, 9, 8, 7, 1, 3, 4]`.
5. **Chi phí dựng heap**: Chèn tuần tự đẩy *lên*, nên $N/2$ lá ở tầng đáy có thể leo tới $\lfloor \log_2 N \rfloor$ tầng ($\Theta(N \log N)$). Dựng từ dưới lên đẩy *xuống*, nên $N/2$ lá đi $0$ bước, $N/4$ nút đi tối đa $1$ bước, tổng cộng $\le N \sum_{k \ge 0} k / 2^{k+1} = O(N)$.
6. **Phản ví dụ `trickle_down` sai**: Heap `[10, 5, 9, 1]` sau khi rút `10` và đưa `1` lên gốc thành `[1, 5, 9]` (`left = 5`, `right = 9`). Đổi `1` với `left = 5` cho `[5, 1, 9]`, vi phạm thứ tự heap vì cha `5 < con phải 9`.
7. **Đồ thị đầy đủ 12 đỉnh**: Số cạnh tối đa $= 12 \times 11 / 2 = 66$. Ma trận kề lưu $12 \times 12 = 144$ ô bất kể $E$; danh sách kề lưu $12$ danh sách với tổng cộng $2 \times 66 = 132$ nút lân cận (hay $2E$ với mọi $E$).
8. **Đồ thị sửa đổi (`-{b, c}`, `+{i, h}`)**: Danh sách kề thay đổi ở `b: [a, e]`, `c: [d, e]`, `h: [d, i]`, `i: [a, h]`. DFS đệ quy có xếp thứ tự từ `a`: `a -> b -> e -> c -> d -> g -> f` (quay lui về `d`) `-> h -> i` $\to$ **`a b e c d g f h i`**. BFS từ `a`: mức 0: `a`; mức 1: `b, f, i`; mức 2: `e` (từ `b`), `g` (từ `f`), `h` (từ `i`); mức 3: `c` (từ `e`), `d` (từ `g`) $\to$ **`a b f i e g h c d`**.
9. **Stack DFS đẩy xuôi**: Lấy `a`, đẩy `b, f, i` $\to$ lấy `i`, lấy `f`, đẩy `g` $\to$ lấy `g`, đẩy `d, e` $\to$ lấy `e`, đẩy `b, c` $\to$ lấy `c`, đẩy `b, d` $\to$ lấy `d`, đẩy `h` $\to$ lấy `h` $\to$ lấy `b` $\to$ **`a i f g e c d h b`**. Có, đây vẫn là một DFS hợp lệ (vẫn đi hết từng nhánh tới ngõ cụt mới quay lui), chỉ khác ở chỗ duyệt các nhánh anh em từ phải sang trái thay vì từ trái sang phải.
10. **Tìm đường trên lưới**: Dùng **BFS** vì mỗi bước đi tốn 1 đơn vị, nên BFS đảm bảo số bước ít nhất ngay lần đầu chạm đích (DFS có thể đi đường vòng rất dài). Tránh dùng ma trận kề ($250{,}000^2 = 6{,}25 \times 10^{10}$ ô!); hãy dùng **đồ thị lưới ngầm định** (tính nhanh 4 lân cận trực giao `(r ± 1, c)` và `(r, c ± 1)`) hoặc danh sách kề ($\le 4V = 10^6$ cạnh).

</details>

## Tài liệu tham khảo

- **dbtien** — *Data Structures: Heaps, Heapsort & Graph Traversal*, bài giảng nội bộ, slides 1–33.

[[vi/Library/data-structures-and-algorithms/balanced-search-trees|Trước · Cây tìm kiếm cân bằng]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Tiếp · Cây khung, Euler và Hamilton]]
