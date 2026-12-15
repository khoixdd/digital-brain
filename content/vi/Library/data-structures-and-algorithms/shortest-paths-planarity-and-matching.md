---
title: "Bài 8 — Đường đi ngắn nhất, đồ thị phẳng và cặp ghép hai phía"
note_id: data-structures-and-algorithms-shortest-paths-planarity-and-matching
lang: vi
type: article
description: "Tìm đường đi ngắn nhất với trọng số không âm bằng thuật toán Dijkstra, kiểm tra tính phẳng của đồ thị qua công thức Euler và định lý Kuratowski, và tối đa hóa cặp ghép hai phía bằng đường tăng."
subject: data-structures-and-algorithms
order: 8
tags:
  - data-structures
  - algorithms
  - shortest-paths
  - dijkstra
  - planar-graphs
  - bipartite-matching
sources:
  - "dbtien — Data Structures: Shortest Paths, Planar Graphs & Bipartite Matching (local lecture, slides 1–16)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "fa0f2ce1d744"
---

> [!info] Cách đọc ghi chú này
> **Lý thuyết** — Bám sát bộ slide bài giảng nội bộ *dbtien — Data Structures: Shortest Paths, Planar Graphs & Bipartite Matching* (slide 1–16). Ký hiệu **S1–S16** đánh số tuần tự từ slide tiêu đề. Ở những chỗ slide nêu quy tắc mà chưa chứng minh đầy đủ (ví dụ vì sao cạnh âm phá vỡ bước chọn tham lam của Dijkstra, vì sao đồ thị hai phía tuân theo cận cạnh chặt hơn, hay vì sao đảo trạng thái dọc đường tăng làm tăng kích thước cặp ghép thêm một), phần lập luận bổ sung được đánh dấu rõ là phân tích mở rộng.
> **Thực hành** — Kết hợp bài tập lập trình Dijkstra trên đồ thị 9 đỉnh (S4–S6, S16) với bộ giải cặp ghép hai phía bằng DFS tìm đường tăng (thuật toán Kuhn) trên đồ thị tiệc khiêu vũ ở S15, đã biên dịch và kiểm chứng trên chuẩn C++17.
> **Thứ tự đọc** — Tiếp nối [[vi/Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Cây khung, MST, đồ thị Euler và Hamilton]] (Bài 7) và đứng trước các thuật toán sắp xếp ở Bài 9.
> **Phạm vi** — Bao gồm đường đi ngắn nhất một nguồn trọng số không âm (Dijkstra) kèm bối cảnh ngắn về Bellman-Ford và Floyd-Warshall (S16), biểu diễn phẳng, công thức Euler, định lý Kuratowski, Định lý Bốn màu và cặp ghép hai phía bằng đường tăng. Nguồn và nội dung đang chờ tác giả rà soát.

## Vì sao bài này quan trọng

Nhiều bài toán trên đồ thị thoạt nhìn giống bài toán liên thông đơn thuần, nhưng sẽ cho kết quả sai nếu bỏ qua trọng số cạnh, ràng buộc hình học trên mặt phẳng hoặc xung đột khi ghép đôi:

1. **Tuyến đường có trọng số:** Khi đi từ nhà đến trường, một đoạn đường cao tốc đi thẳng nhưng kẹt xe (chi phí 5) có thể chậm hơn lộ trình qua ba con hẻm nhỏ (chi phí 2, 1 và 1). Thuật toán tìm kiếm theo chiều rộng (BFS) chỉ đếm số cạnh chứ không cộng trọng số cạnh, nên sẽ chọn nhầm lộ trình.
2. **Bố trí mạch không cắt nhau:** Khi vẽ đường mạch trên bo mạch một lớp hoặc đặt đường ống trên mặt phẳng, việc thêm kết nối dần dần sẽ ép các đường phải cắt nhau. Khi nào thì một cách vẽ không cắt nhau là bất khả thi về mặt toán học, dù ta uốn cong đường nối khéo léo đến đâu?
3. **Ghép đôi tối ưu:** Khi ghép bốn cặp bạn nhảy dựa trên sở thích tương hợp, việc chọn bừa cặp hợp lệ đầu tiên thấy được có thể làm một người bị kẹt không có bạn nhảy, dù vẫn tồn tại cách ghép đủ cả bốn cặp.

**Lộ trình**

1. Mô hình hóa chi phí đường đi có trọng số và theo dõi thuật toán tham lam Dijkstra trên đồ thị 9 đỉnh của bài giảng. (S3–S6, S16)
2. Nhận diện đồ thị phẳng qua công thức Euler, các cận mật độ cạnh, định lý Kuratowski và bài toán tô 4 màu. (S7–S12)
3. Định nghĩa cặp ghép hai phía và tăng kích thước cặp ghép lên cực đại bằng đường tăng. (S13–S15)
4. Kiểm chứng cả hai thuật toán trong một chương trình C++17 hoàn chỉnh khớp từng bước với ví dụ trên slide. (S6, S15–S16)

**Trước khi bắt đầu** — [[vi/Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Cây khung, MST, đồ thị Euler và Hamilton]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và Giải thuật]] · [[vi/Library/programming-and-algorithms/stacks-and-queues|Ngăn xếp, hàng đợi và BFS]] (ôn lại BFS không trọng số, biểu diễn danh sách kề và duyệt đồ thị).

## 1. Đường đi ngắn nhất và thuật toán Dijkstra

*Lý thuyết — S3–S6, S16*

### 1.1 Chi phí đường đi có trọng số và phép nới lỏng cạnh

Cho đồ thị có trọng số $G = (V, E, w)$ và hai đỉnh $s, t \in V$, **độ dài** (hay **tổng trọng số**) của một đường đi $P = (v_0, v_1, \dots, v_k)$ là tổng trọng số các cạnh trên đường đi đó:

$$w(P) = \sum_{i=0}^{k-1} w(v_i, v_{i+1})$$

**Bài toán đường đi ngắn nhất** yêu cầu tìm đường đi từ đỉnh nguồn $s$ đến đỉnh đích $t$ có tổng trọng số $w(P)$ nhỏ nhất trong mọi đường đi từ $s$ đến $t$ (S3). Lưu ý rằng "ngắn nhất" ở đây nghĩa là *tổng trọng số cạnh nhỏ nhất*, không phải ít cạnh nhất: trên đồ thị không trọng số mọi cạnh đều có trọng số $1$, khi đó bài toán quy về BFS chuẩn.

Để tìm đường đi ngắn nhất khi mọi trọng số cạnh đều **không âm** ($w(u, v) \ge 0$), **thuật toán Dijkstra** (S4–S5) duy trì ba mảng đánh chỉ số theo đỉnh $v \in V$:

| Mảng / ký hiệu | Ý nghĩa | Giá trị khởi tạo |
| --- | --- | --- |
| `distance[v]` | Tổng trọng số tốt nhất đã tìm thấy từ $s$ đến $v$ | `distance[s] = 0`; các đỉnh $v$ khác gán $+\infty$ |
| `visited[v]` | Cho biết `distance[v]` đã được chốt cố định hay chưa | `false` với mọi $v$ |
| `prev[v]` | Đỉnh liền trước $v$ trên đường đi tốt nhất hiện tại | `-1` (chưa có) |
| `a[v][u]` | Trọng số cạnh $(v, u)$ (hoặc $+\infty$ nếu không có cạnh) | Cho bởi đồ thị đầu vào |

Ở mỗi bước lặp, thuật toán thực hiện hai thao tác (S5):

1. **Chọn đỉnh:** Chọn một đỉnh chưa thăm $v$ có giá trị `distance[v]` nhỏ nhất và đánh dấu `visited[v] = true`. Nếu $v = t$ (khi chỉ cần tới một đích $t$ duy nhất), dừng thuật toán.
2. **Nới lỏng cạnh (edge relaxation):** Với mọi đỉnh kề $u$ của $v$ (với $u$ chưa thăm), kiểm tra xem đi qua $v$ có cải thiện đường đi tốt nhất hiện tại tới $u$ không:
   $$\text{if } \text{distance}[v] + a[v][u] < \text{distance}[u], \quad \text{update } \text{distance}[u] \leftarrow \text{distance}[v] + a[v][u], \ \text{prev}[u] \leftarrow v$$

Thao tác cập nhật này gọi là **nới lỏng cạnh**. Hãy hình dung `distance[u]` như một cận trên đang căng đối với khoảng cách ngắn nhất thực sự; khi phát hiện lộ trình ngắn hơn đi qua $v$, ta "nới lỏng" cận trên đó xuống thấp hơn.

<details>
<summary>Tự kiểm tra — Vì sao Dijkstra khởi tạo <code>distance[s] = 0</code> và mọi đỉnh khác là <code>+inf</code> thay vì <code>0</code>?</summary>

Nếu các đỉnh không phải nguồn khởi đầu ở `0`, điều kiện nới lỏng `distance[v] + a[v][u] < distance[u]` sẽ không bao giờ kích hoạt khi trọng số không âm (vì `0 + w >= 0`), đồng thời bước chọn đỉnh có thể chọn nhầm một đỉnh chưa tới được nào đó đang mang giá trị `0` trước khi mở rộng từ $s$. Gán $+\infty$ cho các đỉnh khác biểu thị rằng "chưa có đường đi hữu hạn nào tới được", giúp đường đi hữu hạn đầu tiên tìm thấy luôn thắng $+\infty$.

</details>

### 1.2 Vì sao tính chốt tham lam đòi hỏi trọng số không âm

*Phân tích bổ sung hỗ trợ S4–S5 và S16*

Thuật toán Dijkstra đánh dấu đỉnh vừa chọn $v$ là `visited` vĩnh viễn—một khi đã chốt, `distance[v]` không bao giờ giảm nữa. Vì sao cách chốt này an toàn khi mọi trọng số cạnh thỏa $w(e) \ge 0$?

Giả sử $v$ là đỉnh chưa thăm có `distance[v]` nhỏ nhất, và giả sử phản chứng rằng tồn tại một đường đi khác $Q$ từ $s$ tới $v$ thực sự có tổng trọng số nhỏ hơn hẳn `distance[v]`. Vì $s$ đã thăm còn $v$ chưa thăm, đường đi $Q$ buộc phải rời tập các đỉnh đã thăm lần đầu qua một cạnh $(p, x)$ nào đó với $p$ đã thăm và $x$ chưa thăm. Ngay tại thời điểm $p$ được chốt, cạnh $(p, x)$ đã được nới lỏng, nên `distance[x]` đã ghi nhận chi phí của đoạn đầu $s \leadsto p \to x$. Do $v$ được chọn là đỉnh chưa thăm có giá trị nhỏ nhất, ta có $\text{distance}[x] \ge \text{distance}[v]$. Mọi cạnh còn lại trên $Q$ từ $x$ đến $v$ đều có trọng số $\ge 0$, nên tổng trọng số của $Q$ ít nhất phải bằng $\text{distance}[x] \ge \text{distance}[v]$, mâu thuẫn với giả thiết phản chứng.

Bây giờ hãy bỏ giả thiết không âm và cho phép dù chỉ một **cạnh trọng số âm**:

- **Trên đồ thị vô hướng (bối cảnh S4):** Chỉ một cạnh âm $(u, v)$ với $w(u, v) < 0$ lập tức tạo ra **chu trình âm** $u \to v \to u$ có tổng trọng số $2w(u, v) < 0$. Mọi hành trình có thể đi lặp lại qua $(u, v)$ bao nhiêu lần tùy ý để kéo tổng trọng số về $-\infty$, khiến giá trị nhỏ nhất hữu hạn không tồn tại.
- **Trên đồ thị có hướng không có chu trình âm:** Tính chốt tham lam vẫn thất bại! Xét 3 đỉnh $\{1, 2, 3\}$ với các cạnh có hướng $1 \to 2$ (trọng số $2$), $1 \to 3$ (trọng số $4$) và $3 \to 2$ (trọng số $-5$). Xuất phát từ $s = 1$, Dijkstra thấy `distance[2] = 2` và `distance[3] = 4`, nên chọn $2$ trước và chốt $2$ ở khoảng cách $2$. Sau đó thuật toán mới thăm $3$ ở khoảng cách $4$ và phát hiện đường đi $1 \to 3 \to 2$ có tổng trọng số $4 + (-5) = -1 < 2$. Vì $2$ đã bị chốt, Dijkstra hoặc bỏ qua cải thiện này và trả về đáp án sai `2`, hoặc phải mở khóa lại $2$ (làm mất đảm bảo thời gian đa thức trên đồ thị dày có cạnh âm).

Chính vì giới hạn đó, Slide 16 giao thêm hai thuật toán liên quan để đọc mở rộng:

- **Thuật toán Bellman-Ford** (đường đi ngắn nhất một nguồn): Nới lỏng toàn bộ $|E|$ cạnh lặp lại $|V| - 1$ lần trong thời gian $O(|V||E|)$. Thuật toán xử lý đúng cạnh âm trên đồ thị có hướng và phát hiện chu trình âm tới được ở lượt thứ $|V|$.
- **Thuật toán Floyd-Warshall** (đường đi ngắn nhất mọi cặp đỉnh): Tính khoảng cách ngắn nhất giữa mọi cặp $(i, j)$ trong thời gian $O(|V|^3)$ bằng quy hoạch động theo tập đỉnh trung gian $\{1, \dots, k\}$.

Về hiệu năng của bản thân Dijkstra: cách quét mảng tìm đỉnh chưa thăm nhỏ nhất (như mô tả ở S5) mất $O(|V|)$ mỗi bước và $O(|V|^2)$ tổng cộng—đơn giản và tối ưu cho đồ thị dày khi $|E| = \Theta(|V|^2)$. Dùng hàng đợi ưu tiên min-heap (`std::priority_queue`) giảm chi phí chọn đỉnh xuống còn $O((|V| + |E|)\log |V|)$, nhanh hơn rõ rệt trên đồ thị thưa kích thước lớn.

<details>
<summary>Tự kiểm tra — Dijkstra có xử lý được cạnh trọng số bằng 0 ($w = 0$) không?</summary>

Có. Cạnh trọng số bằng 0 vẫn thỏa $w \ge 0$, nên đi qua cạnh trọng số 0 không bao giờ làm đường đi rẻ hơn đoạn tiền tố trước đó: bất đẳng thức $\text{distance}[x] + 0 \ge \text{distance}[v]$ vẫn đúng, bảo toàn hoàn toàn tính chốt tham lam.

</details>

### 1.3 Theo dõi từng bước đồ thị 9 đỉnh của bài giảng (`1 -> 9`)

Slide 4–6 yêu cầu tìm đường đi ngắn nhất từ đỉnh `1` đến đỉnh `9` trên đồ thị vô hướng có trọng số gồm 9 đỉnh và 14 cạnh sau:

```mermaid
flowchart LR
    v1(("1")) ---|"2"| v2(("2"))
    v1 ---|"5"| v3(("3"))
    v1 ---|"2"| v4(("4"))
    v2 ---|"3"| v3
    v2 ---|"1"| v5(("5"))
    v3 ---|"3"| v4
    v3 ---|"1"| v5
    v3 ---|"1"| v6(("6"))
    v3 ---|"1"| v8(("8"))
    v4 ---|"2"| v7(("7"))
    v5 ---|"7"| v9(("9"))
    v6 ---|"2"| v7
    v6 ---|"3"| v8
    v8 ---|"1"| v9
```

*Cách đọc sơ đồ:* Các vòng tròn biểu diễn các đỉnh từ `1` đến `9`; mỗi nét nối vô hướng thể hiện một cạnh kèm nhãn chi phí không âm. Xuất phát từ `1`, ta cần đường đi tới `9` có tổng nhãn cạnh nhỏ nhất.

Theo đúng S5–S6, khi hai đỉnh chưa thăm có `distance[]` bằng nhau, ta phá hòa bằng cách chọn đỉnh có chỉ số nhỏ hơn (ví dụ `2` trước `4`, `3` trước `7`, `6` trước `8`). Lưu ý thứ tự phá hòa chỉ đổi trình tự chốt các đỉnh đồng hạng, chứ không bao giờ làm đổi bất kỳ khoảng cách ngắn nhất cuối cùng nào.

| Bước | Đỉnh $v$ chọn (dist) | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | Phép nới lỏng & cập nhật `prev[]` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `1` (`0`) | **0** | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | Từ `1`: `dist[2]=2 (prev=1)`, `dist[3]=5 (prev=1)`, `dist[4]=2 (prev=1)` |
| 2 | `2` (`2`) | — | **2** | 5 | 2 | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | Từ `2`: `2+3=5` (không giảm `3`); `dist[5]=2+1=3 (prev=2)` |
| 3 | `4` (`2`) | — | — | 5 | **2** | 3 | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | Từ `4`: `2+3=5` (không giảm `3`); `dist[7]=2+2=4 (prev=4)` |
| 4 | `5` (`3`) | — | — | 5 | — | **3** | $+\infty$ | 4 | $+\infty$ | $+\infty$ | Từ `5`: `dist[3]` giảm `5 -> 3+1=4 (prev=5)`; `dist[9]=3+7=10 (prev=5)` |
| 5 | `3` (`4`) | — | — | **4** | — | — | $+\infty$ | 4 | $+\infty$ | 10 | Từ `3`: `dist[6]=4+1=5 (prev=3)`, `dist[8]=4+1=5 (prev=3)` |
| 6 | `7` (`4`) | — | — | — | — | — | 5 | **4** | 5 | 10 | Từ `7`: `4+2=6` (không giảm `6`) |
| 7 | `6` (`5`) | — | — | — | — | — | **5** | — | 5 | 10 | Từ `6`: `5+3=8` (không giảm `8`) |
| 8 | `8` (`5`) | — | — | — | — | — | — | — | **5** | 10 | Từ `8`: `dist[9]` giảm `10 -> 5+1=6 (prev=8)` |
| 9 | `9` (`6`) | — | — | — | — | — | — | — | — | **6** | Chốt đích `9` với khoảng cách ngắn nhất `6` |

Hãy quan sát kỹ **Bước 4** và **Bước 8**:

- Ở Bước 1, `distance[3]` ban đầu là `5` qua cạnh trực tiếp `(1, 3)`. Giá trị đó *chưa* bị chốt vì `2`, `4` và `5` đều có khoảng cách nhỏ hơn (`2`, `2`, `3`). Khi `5` được chọn ở Bước 4, việc nới lỏng `(5, 3)` hạ `distance[3]` từ `5` xuống `4` và ghi đè `prev[3] = 5`.
- Tương tự, ở Bước 4 `distance[9]` tạm thời là `10` qua `(5, 9)`. Chỉ sau khi `3` và `8` được chốt, Bước 8 mới nới lỏng `(8, 9)` để giảm `distance[9]` từ `10` xuống `6` và ghi đè `prev[9] = 8`.

Lần ngược mảng `prev[]` từ `9`:
`prev[9] = 8` $\to$ `prev[8] = 3` $\to$ `prev[3] = 5` $\to$ `prev[5] = 2` $\to$ `prev[2] = 1`.
Đảo ngược dãy này cho đúng đường đi ngắn nhất trên Slide 6:

$$1 \to 2 \to 5 \to 3 \to 8 \to 9, \qquad \text{total weight} = 2 + 1 + 1 + 1 + 1 = 6$$

**Thử đổi một giả thiết:** Giả sử cạnh `(3, 8)` có trọng số `6` thay vì `1` (mọi cạnh khác giữ nguyên). Các bước 1–7 giữ nguyên (`dist[3] = 4`, `dist[6] = 5`), chỉ khác Bước 5 gán `dist[8] = 4 + 6 = 10` (với `prev[8] = 3`). Sau đó ở Bước 7, khi chọn `6` (khoảng cách `5`), phép nới lỏng `(6, 8)` cập nhật `dist[8] = 5 + 3 = 8 < 10` và đổi `prev[8] = 6`. Cuối cùng khi chọn `8` ở khoảng cách `8`, cạnh `(8, 9)` nới lỏng `dist[9]` thành `8 + 1 = 9 < 10`, tạo thành đường đi ngắn nhất mới `1 -> 2 -> 5 -> 3 -> 6 -> 8 -> 9` tổng trọng số `9` (vẫn thắng `1 -> 2 -> 5 -> 9` trọng số `10`).

<details>
<summary>Tự kiểm tra — Ở Bước 3 phía trên, nếu chọn <code>4</code> trước <code>2</code> thì kết quả cuối cùng có thay đổi không?</summary>

Không. Cả `2` và `4` đều có `distance = 2`, tức cùng đạt giá trị nhỏ nhất toàn cục trong các đỉnh chưa thăm sau Bước 1. Đỉnh này không thể cải thiện đỉnh kia (giữa `2` và `4` không có cạnh nối, và giả sử có thì `2 + w >= 2`). Xử lý `4` trước chỉ khiến `dist[7] = 4` được phát hiện trước `dist[5] = 3`, rồi ngay sau đó `2` vẫn được chọn ở khoảng cách `2` và nới lỏng `5` về `3`.

</details>

## 2. Đồ thị phẳng, công thức Euler và bài toán tô màu

*Lý thuyết — S7–S12*

### 2.1 Biểu diễn phẳng và cách vẽ lại $K_4$

Một đồ thị $G$ được gọi là **đồ thị phẳng** (planar graph) nếu ta có thể vẽ nó trên mặt phẳng 2D sao cho các cạnh chỉ giao nhau tại **các đỉnh đầu mút chung**—tức không có hai cạnh nào cắt chéo nhau (S7). Một cách vẽ cụ thể không cắt cạnh gọi là một **biểu diễn phẳng** (planar embedding / plane graph).

Một phân biệt rất quan trọng: một đồ thị phẳng không mất tính phẳng chỉ vì ai đó vẽ nó cẩu thả có cắt cạnh! Ví dụ, đồ thị đầy đủ $K_4$ (4 đỉnh, nối đủ 6 cặp cạnh) thường được vẽ thành hình vuông có hai đường chéo cắt nhau ở giữa. Chỉ cần vòng một đường chéo ra phía ngoài hình vuông, mọi điểm cắt biến mất, chứng tỏ $K_4$ là đồ thị phẳng (S7):

| Cách vẽ $K_4$ | Đường đi của cạnh `1-3` | Số điểm cắt | Các miền (faces) tạo thành |
| --- | --- | --- | --- |
| Hình vuông với hai đường chéo bên trong | Nằm bên trong chu trình ngoài `1-2-3-4` | 1 (`1-3` cắt `2-4`) | Chưa phải biểu diễn phẳng |
| Biểu diễn phẳng (vẽ lại ở S7) | Uốn vòng ra ngoài chu trình biên | **0** | 4 miền: `1-2-4`, `2-3-4`, `1-2-3` và miền ngoài `1-4-3` |

*Cách đọc bảng:* Trong biểu diễn phẳng đặt `1-2-3-4-1` làm hình vuông với `2-4` ở trong và `1-3` vòng ra ngoài qua phía đỉnh `2`, mặt phẳng bị chia thành đúng 4 miền tam giác: tam giác trong `1-2-4`, tam giác trong `2-3-4`, tam giác biên ngoài bên trái `1-2-3` (giới hạn bởi `1-2`, `2-3` và cung ngoài `1-3`), và miền vô hạn bên ngoài (giới hạn bởi `1-4`, `4-3` và cung ngoài `1-3`).

<details>
<summary>Tự kiểm tra — Nếu một hình vẽ cụ thể của đồ thị có hai cạnh cắt nhau, điều đó có lập tức chứng minh đồ thị không phẳng không?</summary>

Không. Tính phẳng hỏi xem *có tồn tại* ít nhất một cách vẽ không cắt nhau trên mặt phẳng hay không, chứ không xét một hình vẽ tùy ý có bị cắt hay không. $K_4$ vẫn là đồ thị phẳng dù cách vẽ hình vuông có chữ X quen thuộc có một giao điểm ở giữa.

</details>

### 2.2 Công thức Euler và các cận mật độ cạnh

Trong mọi biểu diễn phẳng của một đồ thị **hữu hạn, liên thông** $G$, các cạnh chia mặt phẳng thành các vùng gọi là **miền** (faces), tính cả vùng vô hạn bao quanh toàn bộ hình vẽ ở bên ngoài (S8). Ký hiệu $v = |V|$ là số đỉnh, $e = |E|$ là số cạnh và $f$ là số miền, **công thức Euler** khẳng định:

$$v - e + f = 2$$

**Vì sao công thức Euler đúng** *(lập luận bổ sung)*: Xuất phát từ một cây khung bất kỳ của $G$. Một cây trên $v$ đỉnh có $e = v - 1$ cạnh và không có chu trình, nên không khép kín vùng trong nào—chỉ có duy nhất miền ngoài ($f = 1$). Lúc này $v - (v - 1) + 1 = 2$. Bây giờ khôi phục lần lượt từng cạnh còn lại của $G$ sao cho không cắt cạnh nào. Vì đồ thị đã liên thông, mỗi cạnh thêm vào sẽ nối hai đỉnh nằm trên biên của một miền sẵn có và chẻ đôi miền đó thành hai miền: $e$ tăng thêm $1$ và $f$ cũng tăng thêm $1$, nên biểu thức $(v - e + f)$ thay đổi $-1 + 1 = 0$, luôn giữ nguyên giá trị $2$. Với $K_4$, ta có $v = 4, e = 6, f = 4$, và quả thật $4 - 6 + 4 = 2$.

Từ công thức Euler, Slide 9–10 suy ra hai cận trên cần thiết về số cạnh của một đồ thị phẳng **đơn, liên thông** có $v \ge 3$ đỉnh ("đơn" nghĩa là không có khuyên tự nối và không có cạnh song song giữa cùng một cặp đỉnh):

1. **Cận đồ thị phẳng đơn tổng quát ($e \le 3v - 6$, S9):**
   Do $G$ đơn và liên thông với $v \ge 3$, mỗi miền được bao bởi một đường đi khép kín gồm **ít nhất 3 cạnh** (2 cạnh sẽ tạo cạnh song song, 1 cạnh sẽ là khuyên; một cạnh cầu đi dọc hai phía đóng góp 2 bước trên biên, và vì $v \ge 3$ nên có ít nhất một cạnh khác nối phần còn lại, làm độ dài biên tối thiểu vẫn $\ge 3$). Cộng độ dài biên trên tất cả $f$ miền thì mỗi cạnh được đếm tối đa hai lần (hai lần nếu ngăn cách hai miền phân biệt, hoặc hai lượt dọc theo biên của một miền nếu là cầu). Do đó:
   $$3f \le 2e \implies f \le \frac{2}{3}e$$
   Thay $f \le \frac{2}{3}e$ vào công thức Euler $2 = v - e + f$:
   $$2 \le v - e + \frac{2}{3}e = v - \frac{1}{3}e \implies \frac{1}{3}e \le v - 2 \implies e \le 3v - 6$$

2. **Cận đồ thị phẳng không tam giác / hai phía ($e \le 2v - 4$, S10):**
   Giả sử thêm rằng $G$ **không có tam giác** (chu trình độ dài 3)—chẳng hạn mọi **đồ thị hai phía**, vốn không có chu trình độ dài lẻ nào. Khi đó mọi biên miền đều dài **ít nhất 4 cạnh**:
   $$4f \le 2e \implies f \le \frac{1}{2}e$$
   Thay vào công thức Euler $2 = v - e + f$:
   $$2 \le v - e + \frac{1}{2}e = v - \frac{1}{2}e \implies \frac{1}{2}e \le v - 2 \implies e \le 2v - 4$$

Bây giờ ta kiểm tra hai đồ thị không phẳng kinh điển ở Slide 10:

- **Kiểm tra $K_5$ (đồ thị đầy đủ 5 đỉnh):** Ở đây $v = 5$ và $e = \binom{5}{2} = 10$. Cận tổng quát cho $3v - 6 = 3(5) - 6 = 9$. Vì $10 > 9$, **$K_5$ không phải đồ thị phẳng**.
- **Kiểm tra $K_{3,3}$ (đồ thị hai phía đầy đủ 3 + 3 đỉnh):** Ở đây $v = 6$ và $e = 3 \times 3 = 9$. Chú ý rằng $9 \le 3(6) - 6 = 12$, nên cận tổng quát **không bác bỏ được $K_{3,3}$**! Tuy nhiên, $K_{3,3}$ là đồ thị hai phía nên không có tam giác và buộc phải thỏa cận chặt hơn $e \le 2v - 4 = 2(6) - 4 = 8$. Vì $9 > 8$, **$K_{3,3}$ không phải đồ thị phẳng**.

*(Lưu ý cho đồ thị không liên thông — kiểm tra bổ sung: nếu biểu diễn phẳng có $c \ge 1$ thành phần liên thông, công thức Euler tổng quát thành $v - e + f = 1 + c$. Tuy vậy cận $e \le 3v - 6$ vẫn đúng cho mọi đồ thị phẳng đơn có $v \ge 3$, vì ta luôn có thể nối $c - 1$ cạnh giữa các thành phần để thành liên thông mà không đổi $v$ và vẫn giữ nguyên tính phẳng.)*

<details>
<summary>Tự kiểm tra — Đồ thị hai phía đầy đủ $K_{2,3}$ có phẳng không? Các cận Euler cho biết điều gì?</summary>

$K_{2,3}$ có $v = 5$ và $e = 2 \times 3 = 6$. Vì là đồ thị hai phía, ta kiểm tra $e \le 2v - 4$: $2(5) - 4 = 6$, và $6 \le 6$ thỏa mãn! Tuy nhiên thỏa cận chưa đủ kết luận phẳng, nên ta dựng thử hình vẽ: đặt 2 đỉnh bên trái trên trục tung tại $(0, 1)$ và $(0, -1)$, còn 3 đỉnh bên phải trên trục hoành tại $(-1, 0), (0, 0), (1, 0)$; các đoạn thẳng nối từ 2 đỉnh trái đến cả 3 đỉnh phải hoàn toàn không cắt nhau ($f = 2 - 5 + 6 = 3$ miền dài 4 cạnh). Vậy $K_{2,3}$ là đồ thị phẳng.

</details>

### 2.3 Định lý Kuratowski và Định lý Bốn màu

Vì sao $e \le 3v - 6$ và $e \le 2v - 4$ chỉ là **điều kiện cần** chứ không phải **điều kiện đủ** cho tính phẳng? Hãy lấy $K_5$ ($v = 5, e = 10$) rồi thêm 10 đỉnh cô lập. Đồ thị mới có $v = 15$ và $e = 10 \le 3(15) - 6 = 39$, thỏa dư dả cận số cạnh—nhưng bên trong nó vẫn chứa nguyên $K_5$ nên không thể vẽ không cắt nhau!

Để có một tiêu chuẩn vừa **cần vừa đủ** ("khi và chỉ khi"), ta dùng **định lý Kuratowski** (S11). Một phép **chia nhỏ cạnh** (edge subdivision) là thao tác thay cạnh $(u, w)$ bằng một đường đi $u - x_1 - \dots - x_k - w$ qua các đỉnh bậc 2 mới thêm vào. Chèn thêm các điểm uốn bậc 2 trên một sợi dây sẵn có không tạo thêm hay xóa bớt giao cắt nào, nên phép chia nhỏ cạnh bảo toàn tính phẳng.

> **Định lý Kuratowski (S11):** Một đồ thị hữu hạn $G$ là phẳng **khi và chỉ khi** $G$ không chứa đồ thị con nào là kết quả chia nhỏ cạnh của $K_5$ hoặc của $K_{3,3}$.

Nói cách khác, $K_5$ và $K_{3,3}$ là *hai vật cản cấu trúc duy nhất* ngăn một đồ thị hữu hạn vẽ được không cắt nhau trên mặt phẳng.

Khi đồ thị đã phẳng, bài toán **tô màu đồ thị** (S12) gán cho mỗi đỉnh một màu sao cho không có hai đỉnh kề nhau (nối bởi cùng một cạnh) mang cùng một màu. Hãy hình dung việc tô màu bản đồ các quốc gia sao cho hai nước chung biên giới phải khác màu; đặt một đỉnh vào mỗi nước và một cạnh qua mỗi đường biên chung sẽ biến bài toán tô bản đồ thành bài toán tô màu đỉnh đồ thị phẳng.

> **Định lý Bốn màu (1977, S12):** Mọi đồ thị phẳng đều có thể tô màu đỉnh bằng tối đa **4 màu** (sắc số $\chi(G) \le 4$).

Con số 4 màu vừa đủ dùng vừa chặt: $K_4$ là đồ thị phẳng mà mọi đỉnh đều kề với ba đỉnh còn lại, nên $K_4$ bắt buộc cần đủ 4 màu. Trái lại, $K_5$ cần tới 5 màu và không phẳng.

<details>
<summary>Tự kiểm tra — Một đồ thị liên thông có $v = 10$ đỉnh và $e = 24$ cạnh. Nó có thể không phẳng không? Có thể phẳng không?</summary>

Ở đây $3v - 6 = 3(10) - 6 = 24$, nên $e = 24$ nằm đúng trên biên của cận. **Nó có thể phẳng** (mọi đồ thị tam giác hóa cực đại trên 10 đỉnh có đúng $3(10) - 6 = 24$ cạnh). **Nó cũng có thể không phẳng**: lấy $K_5$ (5 đỉnh, 10 cạnh) ghép thêm 5 đỉnh nữa và 14 cạnh ở phần khác—tổng $v = 10, e = 24$, vẫn chứa $K_5$ nên không phẳng. Thỏa mãn $e \le 3v - 6$ không bao giờ đảm bảo tính phẳng.

</details>

## 3. Cặp ghép hai phía và đường tăng

*Lý thuyết — S13–S15*

### 3.1 Cặp ghép, cặp ghép cực đại và cặp ghép hoàn hảo

Một đồ thị $G = (V, E)$ là **đồ thị hai phía** (bipartite graph) nếu tập đỉnh $V$ có thể phân hoạch thành hai tập rời nhau $V_1$ và $V_2$ sao cho mọi cạnh đều nối một đỉnh ở $V_1$ với một đỉnh ở $V_2$ (không có cạnh nào nối bên trong $V_1$ hay bên trong $V_2$, S13).

- Một **cặp ghép** (matching) $M \subseteq E$ là tập con các cạnh sao cho **không có hai cạnh nào trong $M$ chung đỉnh** (mỗi đỉnh liên thuộc với tối đa một cạnh thuộc $M$).
- Một **cặp ghép cực đại** (maximum matching / maximum cardinality matching) là cặp ghép có số lượng cạnh $|M|$ lớn nhất có thể.
- Một **cặp ghép hoàn hảo** (perfect matching) là cặp ghép phủ kín **mọi** đỉnh trong $V$ (S13)—điều này chỉ xảy ra được khi $|V_1| = |V_2|$ và $|M| = |V_1| = |V_2|$.

Xét đồ thị hai phía ở Slide 14 với $V_1 = \{A, B, C, D\}$, $V_2 = \{E, F, G, H\}$ và tập cạnh `{A-F, B-F, B-G, C-E, C-G, D-G, D-H}`:

- Tập $M^* = \{A\text{-}F, \, B\text{-}G, \, C\text{-}E, \, D\text{-}H\}$ phủ đủ cả 8 đỉnh bằng 4 cạnh rời nhau, nên $M^*$ là một **cặp ghép hoàn hảo** (và nghiễm nhiên là cực đại).
- Vì sao ta không thể chỉ ghép tham lam? Giả sử một lượt tham lam chọn trước `B-F`, `C-G` và `D-H`. Lúc này $A$ chưa được ghép, mà hàng xóm *duy nhất* của $A$ là $F$ đã bị ghép với $B$! Cặp ghép tham lam bị kẹt ở kích thước 3 dù tồn tại cặp ghép hoàn hảo kích thước 4. Để thoát khỏi bế tắc này, ta cần một cơ chế tái bố trí các cặp đã chọn mà không phá vỡ tính hợp lệ.

<details>
<summary>Tự kiểm tra — Một đồ thị hai phía có $|V_1| = 4$ và $|V_2| = 5$ có thể có cặp ghép hoàn hảo không? Có thể có cặp ghép cực đại không?</summary>

Nó **không thể** có cặp ghép hoàn hảo vì mỗi cạnh ghép một đỉnh bên $V_1$ với một đỉnh bên $V_2$, nên ít nhất một đỉnh ở $V_2$ bắt buộc bị dư ra ($|M| \le 4$). Tuy nhiên, mọi đồ thị hữu hạn **luôn luôn** có cặp ghép cực đại (luôn có ít nhất một cặp ghép đạt lực lượng $|M|$ lớn nhất).

</details>

### 3.2 Đường tăng và cơ chế DFS/BFS của thuật toán Kuhn

Slide 15 minh họa cách thoát bế tắc tham lam bằng **bài toán tiệc khiêu vũ**: tập nam $V_1 = \{A, B, C, D\}$ và tập nữ $V_2 = \{1, 2, 3, 4\}$ nối với nhau qua các cạnh tương hợp `{A-1, A-3, B-1, C-3, C-4, D-2, D-4}`. Ta cần tìm số cặp nam nữ khiêu vũ tối đa có thể.

Cho một cặp ghép hiện tại $M$, gọi một đỉnh là **đã ghép** (matched) nếu nó thuộc một cạnh nào đó của $M$, và **tự do / chưa ghép** (unmatched / free) nếu ngược lại.

- Một **đường xen kẽ** (alternating path) đối với $M$ là đường đi đơn mà các cạnh trên đó xen kẽ chặt chẽ giữa cạnh **chưa thuộc $M$** và cạnh **thuộc $M$**.
- Một **đường tăng** (augmenting path) $P$ là đường xen kẽ **bắt đầu và kết thúc tại hai đỉnh chưa ghép (tự do)** (S15).

```mermaid
flowchart LR
    subgraph V1["Male (V1)"]
        A(("A"))
        B(("B [free]"))
        C(("C"))
        D(("D"))
    end
    subgraph V2["Female (V2)"]
        F1(("1"))
        F2(("2 [free]"))
        F3(("3"))
        F4(("4"))
    end

    B ---|"1. unmatched"| F1
    F1 ===|"2. IN M"| A
    A ---|"3. unmatched"| F3
    F3 ===|"4. IN M"| C
    C ---|"5. unmatched"| F4
    F4 ===|"6. IN M"| D
    D ---|"7. unmatched"| F2
```

*Cách đọc sơ đồ:* Đường nét đôi (`===`) biểu diễn cặp ghép ban đầu kích thước 3 là $M = \{(A, 1), (C, 3), (D, 4)\}$ từ Slide 15; nét đơn (`---`) là các cạnh tương hợp hiện chưa thuộc $M$. Hai đỉnh `B` và `2` đang tự do. Lần theo các cạnh đánh số từ `1.` đến `7.` sẽ tạo thành đường tăng:

$$P: \quad B - 1 - A - 3 - C - 4 - D - 2$$

**Vì sao đảo trạng thái dọc $P$ luôn tăng $|M|$ thêm $1$** *(chứng minh bổ sung cho S15)*: Do $P$ bắt đầu tại một đỉnh tự do ($B$), cạnh đầu tiên của $P$ bắt buộc nằm ngoài $M$; do $P$ kết thúc tại một đỉnh tự do ($2$), cạnh cuối cùng của $P$ cũng bắt buộc nằm ngoài $M$. Tính xen kẽ chặt chẽ do đó ép $P$ phải chứa $k$ cạnh thuộc $M$ và $k + 1$ cạnh ngoài $M$ (ở đây $k = 3$ cạnh thuộc $M$ và $k + 1 = 4$ cạnh ngoài $M$). Khi ta **đảo trạng thái** mọi cạnh trên $P$ (bỏ đi $k$ cạnh của $P \cap M$ và thêm vào $k + 1$ cạnh của $P \setminus M$, ký hiệu $M' = M \oplus P$):

1. Mọi đỉnh nằm giữa của $P$ (ở đây là `1, A, 3, C, 4, D`) mất một cạnh ghép cũ trên $P$ và nhận một cạnh ghép mới trên $P$, nên bậc ghép của chúng vẫn giữ nguyên là $1$.
2. Hai đỉnh đầu mút (`B` và `2`) vốn tự do ngoài $P$, nên trước đó có bậc $0$ trong $M$ và nay nhận bậc $1$ trong $M'$.
3. Mọi đỉnh nằm ngoài $P$ không bị đụng tới.

Do đó $M'$ chắc chắn là một cặp ghép hợp lệ có kích thước $|M| - k + (k + 1) = |M| + 1$. Trên đồ thị tiệc khiêu vũ của Slide 15, đảo đường $P$ biến $M = \{(A, 1), (C, 3), (D, 4)\}$ (kích thước 3) thành:

$$M' = \{(B, 1), (A, 3), (C, 4), (D, 2)\} \qquad (\text{size } 4, \text{ perfect and maximum})$$

> **Tiêu chuẩn tối ưu đường tăng (Định lý Berge, S15):** Một cặp ghép $M$ là cực đại khi và chỉ khi không tồn tại đường tăng nào đối với $M$.

Để tìm đường tăng bằng thuật toán (S15), ta chạy **DFS** (thuật toán Kuhn) hoặc **BFS** xuất phát từ từng đỉnh chưa ghép $u \in V_1$: đi theo một cạnh chưa ghép $u \to v \in V_2$; nếu $v$ tự do thì ta tìm thấy ngay một đường tăng; ngược lại $v$ đang ghép với một đỉnh $u' = \text{matchR}[v] \in V_1$, nên ta đệ quy tìm đường tăng tiếp từ $u'$ (dùng mảng `used[v]` để không thăm lại một đỉnh bên phải trong cùng một lần tìm kiếm). Chạy một lượt DFS cho mỗi đỉnh thuộc $V_1$ tốn tổng thời gian $O(|V_1| \cdot |E|)$, và xử lý tương tự cho đồ thị Slide 14 (nơi cặp ghép bị kẹt `{B-F, C-G, D-H}` được mở rộng dọc đường tăng `A - F - B - G - C - E` lên kích thước 4).

<details>
<summary>Tự kiểm tra — Giả sử chạy DFS của Kuhn lần lượt từ <code>A</code>, <code>B</code>, <code>C</code>, <code>D</code> theo đúng thứ tự trên đồ thị Slide 15. Cặp ghép thay đổi thế nào trước và sau khi xét <code>B</code>?</summary>

- Xét `A` (cạnh `1, 3`): ghép `A - 1`.
- Xét `B` (cạnh `1`): `1` đang ghép với `A`! DFS đi ngược từ `1` về `A`, thấy cạnh còn lại `A - 3` nối tới đỉnh tự do `3`, nên đảo dọc đường tăng độ dài 3 `B - 1 - A - 3` để được `B - 1` và `A - 3` (kích thước 2).
- Xét `C` (cạnh `3, 4`): `3` đang ghép với `A` (mà hàng xóm còn lại `1` của `A` đã ghép với `B`), nên DFS thử thẳng `C - 4` và ghép `C - 4` (kích thước 3).
- Xét `D` (cạnh `2, 4`): `2` đang tự do nên ghép ngay `D - 2` (kích thước 4: `A-3, B-1, C-4, D-2`).

</details>

## 4. Thực hành — Cài đặt C++17 cho Dijkstra và cặp ghép theo đường tăng

*Nguồn thực hành — S4–S6, S15, S16*

Slide 16 yêu cầu cài đặt thuật toán Dijkstra cho đồ thị vô hướng có trọng số không âm. Chương trình C++17 dưới đây cài đặt đồng thời cả hai thuật toán:

1. **Thuật toán Dijkstra** (`runDijkstra`) dùng đúng cấu trúc `distance[]`, `visited[]` và `prev[]` với bước chọn phần tử nhỏ nhất trên mảng từ Slide 5 trên đồ thị 9 đỉnh của Slide 4–6, in ra từng bước chọn đỉnh và khôi phục đường đi `1 -> 2 -> 5 -> 3 -> 8 -> 9` (trọng số `6`).
2. **Thuật toán Kuhn dùng DFS tìm đường tăng** (`runBipartiteMatching`) trên đồ thị tiệc khiêu vũ của Slide 15, in ra kích thước cặp ghép cực đại (`4`) và bốn cặp tương ứng.

Trước khi chạy thử, hãy tự dự đoán hai kết quả:
- Trong `runDijkstra`, đỉnh nào được chọn ở Bước 5 sau `1, 2, 4, 5`? (Nhớ rằng cả `3` và `7` đều có `distance = 4` sau Bước 4!)
- Trong `runBipartiteMatching`, liệu `dfsAugment` có tự đạt kích thước 4 mà không cần gán trước cặp ghép kích thước 3 hay không?

```cpp
#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>

struct Edge {
    int to;
    int weight;
};

void runDijkstra(int n, int source, int target, const std::vector<std::vector<Edge>>& adj) {
    const int INF = std::numeric_limits<int>::max();
    std::vector<int> dist(n + 1, INF);
    std::vector<int> prev(n + 1, -1);
    std::vector<bool> visited(n + 1, false);

    dist[source] = 0;

    for (int step = 1; step <= n; ++step) {
        int v = -1;
        for (int i = 1; i <= n; ++i) {
            if (!visited[i] && dist[i] != INF && (v == -1 || dist[i] < dist[v])) {
                v = i;
            }
        }
        if (v == -1) {
            break;
        }
        visited[v] = true;
        std::cout << "Step " << step << ": pick " << v << " (dist=" << dist[v] << ")";
        if (v == target) {
            std::cout << " [target reached]\n";
            break;
        }
        std::cout << "\n";

        for (const Edge& e : adj[v]) {
            if (!visited[e.to] && dist[v] + e.weight < dist[e.to]) {
                dist[e.to] = dist[v] + e.weight;
                prev[e.to] = v;
            }
        }
    }

    std::cout << "Shortest distances from " << source << ":\n";
    for (int i = 1; i <= n; ++i) {
        std::cout << "  v=" << i << " dist=" << dist[i] << "\n";
    }

    std::vector<int> path;
    for (int cur = target; cur != -1; cur = prev[cur]) {
        path.push_back(cur);
    }
    std::reverse(path.begin(), path.end());

    std::cout << "Shortest path " << source << " -> " << target << " (weight " << dist[target] << "): ";
    for (std::size_t i = 0; i < path.size(); ++i) {
        if (i > 0) std::cout << " -> ";
        std::cout << path[i];
    }
    std::cout << "\n";
}

bool dfsAugment(int u, const std::vector<std::vector<int>>& adj,
                std::vector<int>& matchR, std::vector<bool>& used) {
    for (int v : adj[u]) {
        if (used[v]) continue;
        used[v] = true;
        if (matchR[v] == -1 || dfsAugment(matchR[v], adj, matchR, used)) {
            matchR[v] = u;
            return true;
        }
    }
    return false;
}

void runBipartiteMatching() {
    // Left vertices: 0=A, 1=B, 2=C, 3=D
    // Right vertices: 0='1', 1='2', 2='3', 3='4'
    const char leftNames[4] = {'A', 'B', 'C', 'D'};
    const char rightNames[4] = {'1', '2', '3', '4'};
    std::vector<std::vector<int>> adj(4);
    auto addEdge = [&](int u, int v) {
        adj[u].push_back(v);
    };

    // Edges from Slide 15: A-1, A-3, B-1, C-3, C-4, D-2, D-4
    addEdge(0, 0); // A-1
    addEdge(0, 2); // A-3
    addEdge(1, 0); // B-1
    addEdge(2, 2); // C-3
    addEdge(2, 3); // C-4
    addEdge(3, 1); // D-2
    addEdge(3, 3); // D-4

    std::vector<int> matchR(4, -1);
    int matchedCount = 0;
    for (int u = 0; u < 4; ++u) {
        std::vector<bool> used(4, false);
        if (dfsAugment(u, adj, matchR, used)) {
            ++matchedCount;
        }
    }

    std::cout << "\nMaximum bipartite matching size: " << matchedCount << "\n";
    std::vector<int> matchL(4, -1);
    for (int v = 0; v < 4; ++v) {
        if (matchR[v] != -1) {
            matchL[matchR[v]] = v;
        }
    }
    for (int u = 0; u < 4; ++u) {
        if (matchL[u] != -1) {
            std::cout << "  " << leftNames[u] << " - " << rightNames[matchL[u]] << "\n";
        }
    }
}

int main() {
    const int n = 9;
    std::vector<std::vector<Edge>> adj(n + 1);
    auto addUndirected = [&](int u, int v, int w) {
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    };

    addUndirected(1, 2, 2);
    addUndirected(1, 3, 5);
    addUndirected(1, 4, 2);
    addUndirected(2, 3, 3);
    addUndirected(2, 5, 1);
    addUndirected(3, 4, 3);
    addUndirected(3, 5, 1);
    addUndirected(3, 6, 1);
    addUndirected(3, 8, 1);
    addUndirected(4, 7, 2);
    addUndirected(5, 9, 7);
    addUndirected(6, 7, 2);
    addUndirected(6, 8, 3);
    addUndirected(8, 9, 1);

    runDijkstra(n, 1, 9, adj);
    runBipartiteMatching();
    return 0;
}

/*
Verified stdout (compiled with g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Step 1: pick 1 (dist=0)
Step 2: pick 2 (dist=2)
Step 3: pick 4 (dist=2)
Step 4: pick 5 (dist=3)
Step 5: pick 3 (dist=4)
Step 6: pick 7 (dist=4)
Step 7: pick 6 (dist=5)
Step 8: pick 8 (dist=5)
Step 9: pick 9 (dist=6) [target reached]
Shortest distances from 1:
  v=1 dist=0
  v=2 dist=2
  v=3 dist=4
  v=4 dist=2
  v=5 dist=3
  v=6 dist=5
  v=7 dist=4
  v=8 dist=5
  v=9 dist=6
Shortest path 1 -> 9 (weight 6): 1 -> 2 -> 5 -> 3 -> 8 -> 9

Maximum bipartite matching size: 4
  A - 3
  B - 1
  C - 4
  D - 2
*/
```

Kết quả chạy thực tế khớp từng dòng với phép tính tay: thứ tự chọn đỉnh `1, 2, 4, 5, 3, 7, 6, 8, 9` trùng khít với bảng trên Slide 6, và `dfsAugment` tìm được cặp ghép kích thước 4 `{A-3, B-1, C-4, D-2}` đúng như Slide 15.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **BFS so với Dijkstra so với Bellman-Ford** — BFS tối thiểu hóa số cạnh (số bước nhảy), không phải tổng trọng số. Dijkstra tối thiểu hóa tổng trọng số trong $O(V^2)$ hoặc $O((V+E)\log V)$ **chỉ khi mọi trọng số cạnh đều không âm**. Khi có cạnh âm cần dùng Bellman-Ford (đồng thời phát hiện chu trình âm trên đồ thị có hướng).
- **Dừng Dijkstra quá sớm** — Cập nhật `distance[t]` trong bước nới lỏng **chưa** chốt đỉnh $t$; ta chỉ được phép dừng khi chính $t$ được *chọn* là đỉnh chưa thăm nhỏ nhất. Ở Slide 6, `distance[9]` được gán `10` ngay từ Bước 4, nhưng khoảng cách ngắn nhất thực sự `6` chỉ xuất hiện ở Bước 8.
- **Hình vẽ có giao cắt so với đồ thị không phẳng** — Một hình vẽ có cạnh cắt nhau không đồng nghĩa đồ thị không phẳng (ví dụ $K_4$ vẽ dạng hình vuông có hai đường chéo). Tính phẳng có nghĩa là *tồn tại ít nhất một* cách vẽ phẳng không cắt cạnh.
- **$e \le 3v - 6$ chỉ là điều kiện cần, không phải điều kiện đủ** — Vượt quá $3v - 6$ (hoặc $2v - 4$ khi không có tam giác) chứng minh được đồ thị không phẳng, nhưng thỏa mãn cận đó **không** bảo đảm đồ thị phẳng (ví dụ $K_5$ thêm các đỉnh cô lập vẫn thỏa $e \le 3v - 6$, và $K_{3,3}$ thỏa $9 \le 3(6) - 6 = 12$ dù vi phạm $2v - 4 = 8$). Chỉ tiêu chuẩn Kuratowski mới vừa cần vừa đủ.
- **Cặp ghép tối đại (maximal) so với cặp ghép cực đại (maximum)** — Một cặp ghép *tối đại* không thể thêm trực tiếp một cạnh đơn lẻ nào nữa (như `{B-F, C-G, D-H}` ở Slide 14 hay `{(A,1), (C,3), (D,4)}` ở Slide 15), nhưng vẫn có thể nhỏ hơn *cặp ghép cực đại*. Đường tăng giải quyết điều này bằng cách đảo các cặp đang có thay vì chỉ cộng thêm cạnh.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Dijkstra tìm đường đi ngắn nhất bằng cách nào? | Lặp lại việc chốt đỉnh chưa thăm $v$ có `distance[v]` nhỏ nhất, rồi nới lỏng các cạnh ra $(v, u)$ và ghi `prev[u] = v` | Đồ thị có hướng hoặc vô hướng với trọng số cạnh **không âm** ($w \ge 0$) |
| Vì sao cạnh âm làm hỏng Dijkstra? | Một cạnh âm gặp sau có thể kéo giảm `distance` qua đỉnh đã bị chốt (hoặc tạo chu trình âm trên đồ thị vô hướng) | Dùng Bellman-Ford ($O(VE)$) cho đồ thị có hướng có cạnh âm |
| Làm sao chứng minh một đồ thị không phẳng? | Kiểm tra $e > 3v - 6$ (đơn liên thông tổng quát, $v \ge 3$), $e > 2v - 4$ (không tam giác / hai phía), hoặc tìm đồ thị con chia nhỏ của $K_5$ hoặc $K_{3,3}$ | Các cận Euler chỉ là điều kiện cần; định lý Kuratowski vừa cần vừa đủ |
| Đồ thị phẳng cần tối đa bao nhiêu màu? | Tối đa 4 màu ($\chi(G) \le 4$) | Mọi đồ thị đơn phẳng (Định lý Bốn màu, 1977) |
| Làm sao cực đại hóa cặp ghép hai phía? | Lặp lại việc tìm đường xen kẽ nối hai đỉnh chưa ghép (DFS/BFS) rồi đảo trạng thái các cạnh trên đường đó | Mọi đồ thị hai phía $G = (V_1 \cup V_2, E)$; cặp ghép cực đại khi và chỉ khi không còn đường tăng |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Edge relaxation (nới lỏng cạnh) | Kiểm tra `distance[v] + w(v,u) < distance[u]` để giảm `distance[u]` và gán `prev[u] = v` |
| Negative-weight cycle (chu trình âm) | Đường đi khép kín có tổng trọng số các cạnh là số âm thực sự |
| Planar graph (đồ thị phẳng) | Đồ thị vẽ được trên mặt phẳng 2D sao cho các cạnh chỉ gặp nhau tại đỉnh đầu mút chung |
| Face (miền) | Vùng liên thông trên mặt phẳng giới hạn bởi các cạnh của một biểu diễn phẳng, tính cả vùng vô hạn ngoài cùng |
| Euler's formula (công thức Euler) | Đẳng thức $v - e + f = 2$ cho mọi biểu diễn phẳng liên thông hữu hạn |
| Edge subdivision (chia nhỏ cạnh) | Thay một cạnh $(u, w)$ bằng đường đi qua một hoặc nhiều đỉnh bậc 2 mới thêm vào |
| Kuratowski's theorem (định lý Kuratowski) | Đồ thị hữu hạn phẳng khi và chỉ khi không chứa đồ thị con là phép chia nhỏ của $K_5$ hoặc $K_{3,3}$ |
| Chromatic number ($\chi(G)$ — sắc số) | Số màu ít nhất cần dùng để tô đỉnh $G$ sao cho hai đỉnh kề nhau khác màu |
| Matching (cặp ghép) | Tập các cạnh $M \subseteq E$ không chia sẻ đầu mút chung nào |
| Perfect matching (cặp ghép hoàn hảo) | Cặp ghép phủ mọi đỉnh trong đồ thị |
| Augmenting path (đường tăng) | Đường xen kẽ (chưa ghép / đã ghép) bắt đầu và kết thúc tại các đỉnh chưa ghép |

## Câu hỏi ôn tập

1. Trong thuật toán Dijkstra, ba mảng `distance[]`, `visited[]` và `prev[]` đóng vai trò gì, và vì sao phải kiểm tra `visited[v]` trước khi chấp nhận một đường đi ngắn hơn?
2. Trên đồ thị 9 đỉnh của bài giảng (`1 -> 9`), vì sao `distance[3]` được cập nhật từ `5` xuống `4` ở Bước 4 dù `3` có cạnh nối trực tiếp từ `1` với trọng số `5`?
3. Hãy dựng một đồ thị có hướng nhỏ gồm 3 đỉnh có một cạnh trọng số âm (và không có chu trình âm) khiến thuật toán Dijkstra trả về khoảng cách chưa tối ưu.
4. Một biểu diễn phẳng liên thông có 8 đỉnh và 13 cạnh. Nó phải có bao nhiêu miền (tính cả miền ngoài)?
5. Vì sao cận $e \le 3v - 6$ không bác bỏ được tính phẳng của $K_{3,3}$, và tính chất nào của $K_{3,3}$ dẫn tới cận chặt hơn $e \le 2v - 4$?
6. Giả sử một sinh viên lập luận: "Đồ thị này có $v = 12$ đỉnh và $e = 20$ cạnh. Vì $20 \le 3(12) - 6 = 30$, đồ thị chắc chắn phẳng." Chỉ ra lỗi sai và nêu một phản ví dụ có $v = 12, e = 20$.
7. Trên đồ thị hai phía ở Slide 14 ($V_1 = \{A,B,C,D\}, V_2 = \{E,F,G,H\}$, các cạnh `A-F, B-F, B-G, C-E, C-G, D-G, D-H`), giả sử lượt tham lam chọn `M = {B-F, C-G, D-H}`. Hãy tìm một đường tăng xuất phát từ `A` và thực hiện phép đảo cạnh.
8. Vì sao đảo mọi cạnh dọc một đường tăng luôn làm tăng kích thước cặp ghép lên **đúng 1**, mà không tạo ra đỉnh nào có hai cạnh ghép?
9. Trong hàm `runDijkstra`, chuyện gì xảy ra nếu đồ thị **không liên thông** và không thể đi từ `1` tới `9`? Chỉ ra dòng lệnh nào trong đoạn code C++ xử lý tình huống đó và lỗi gì sẽ xảy ra nếu thiếu kiểm tra `v == -1` (hoặc tính `INF + e.weight`).
10. Giả sử mọi đỉnh trong một đồ thị đơn phẳng đều có bậc ít nhất $d$. Dùng $e \le 3v - 6$ và bổ đề bắt tay ($2e = \sum \deg(v)$), chứng minh rằng mọi đồ thị đơn phẳng đều phải có ít nhất một đỉnh bậc $\le 5$.

<details>
<summary>Đáp án gợi ý</summary>

1. `distance[v]` lưu tổng trọng số tốt nhất đã biết từ $s$ đến $v$; `visited[v]` đánh dấu các đỉnh đã chốt khoảng cách ngắn nhất; `prev[v]` lưu đỉnh liền trước trên đường đi tốt nhất đó để lần ngược đường đi. Do trọng số không âm đảm bảo không có đường đi nào qua các đỉnh chưa thăm còn lại thắng nổi giá trị nhỏ nhất hiện tại `distance[v]`, đánh dấu `visited[v] = true` khóa an toàn đỉnh `v`.
2. Cạnh trực tiếp `(1, 3)` có trọng số `5`, nên Bước 1 đặt `distance[3] = 5`. Tuy nhiên `1 -> 2 -> 5` tới `5` với trọng số `2 + 1 = 3`, và cạnh `(5, 3)` tốn `1`, cho tổng chi phí `3 + 1 = 4 < 5`. Vì `3` chưa bị chốt, Bước 4 nới lỏng `distance[3]` xuống `4` và cập nhật `prev[3] = 5`.
3. Xét 3 đỉnh $\{1, 2, 3\}$ với các cạnh có hướng $1 \to 2$ (trọng số `2`), $1 \to 3$ (trọng số `4`), $3 \to 2$ (trọng số `-5`). Từ `1`, Dijkstra chọn `2` trước (`dist[2] = 2`) và chốt `2`, bỏ lỡ đường `1 -> 3 -> 2` có tổng trọng số `4 - 5 = -1`.
4. Theo công thức Euler $v - e + f = 2$: $8 - 13 + f = 2 \implies f = 7$ miền (6 miền hữu hạn bên trong và 1 miền vô hạn bên ngoài).
5. $K_{3,3}$ có $v = 6$ và $e = 9$, mà $9 \le 3(6) - 6 = 12$ nên cận tổng quát không tạo mâu thuẫn. Vì $K_{3,3}$ là đồ thị hai phía nên không có chu trình lẻ (không có tam giác), mọi miền bị chặn bởi ít nhất 4 cạnh ($4f \le 2e \implies e \le 2v - 4 = 8 < 9$), chứng tỏ không phẳng.
6. $e \le 3v - 6$ chỉ là điều kiện cần, không phải điều kiện đủ. Phản ví dụ: ghép $K_5$ (5 đỉnh, 10 cạnh) với một thành phần rời gồm 7 đỉnh và 10 cạnh. Tổng cộng $v = 12, e = 20 \le 30$, nhưng đồ thị vẫn chứa $K_5$ nên không phẳng.
7. Hai đỉnh tự do là `A` và `E`. Đường xen kẽ: `A - F` (chưa ghép), `F - B` (đã ghép), `B - G` (chưa ghép), `G - C` (đã ghép), `C - E` (chưa ghép), tức `A - F - B - G - C - E`. Đảo trạng thái biến `M` thành `{A-F, B-G, C-E, D-H}` kích thước 4.
8. Một đường tăng bắt đầu và kết thúc ở hai đỉnh chưa ghép đồng thời xen kẽ cạnh chưa ghép / đã ghép, nên nó có $k$ cạnh đã ghép và $k+1$ cạnh chưa ghép. Phép đảo thay $k$ cạnh bằng $k+1$ cạnh (tăng thêm $1$). Mỗi đỉnh ở giữa đổi 1 cạnh ghép cũ trên $P$ lấy 1 cạnh ghép mới trên $P$, còn hai đầu mút đi từ 0 lên 1 cạnh ghép, bảo toàn bất biến của cặp ghép.
9. Nếu không tới được `9`, sau khi thăm hết phần liên thông với `1`, mọi đỉnh chưa thăm còn lại đều có `dist[i] == INF`. Vòng lặp đặt `v = -1` và câu lệnh `if (v == -1) break;` thoát an toàn trước khi cộng `INF + e.weight` (nếu cộng sẽ gây tràn số nguyên có dấu, hành vi không xác định trong C++). Ngoài ra khi in kết quả, mã thực tế nên kiểm tra `dist[target] == INF` trước khi lần ngược `path` để tránh in `INT_MAX`.
10. Nếu mọi đỉnh đều có $\deg(v) \ge 6$, bổ đề bắt tay cho $2e = \sum_{v \in V} \deg(v) \ge 6v \implies e \ge 3v$. Điều này mâu thuẫn trực tiếp với $e \le 3v - 6$ ở mọi đồ thị đơn phẳng có $v \ge 3$ (còn khi $v \le 2$, bậc mọi đỉnh vốn đã $\le 1 \le 5$). Do đó luôn tồn tại ít nhất một đỉnh có bậc $\le 5$.

</details>

## Tài liệu tham khảo

- **dbtien** — *Data Structures: Shortest Paths, Planar Graphs & Bipartite Matching*, local lecture, slides 1–16.

[[vi/Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Trước · Bài 7 — Cây khung, MST, đồ thị Euler và Hamilton]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu và Giải thuật]] · [[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|Tiếp · Bài 9 — Sắp xếp lặp và sắp xếp theo cơ số]]
