---
title: Bài 1.2 — Các chiến lược tìm kiếm toàn cục (Global Search Strategies)
note_id: artificial-intelligence-global-search
lang: vi
type: article
order: 12
sources:
  - Lecture1-P2-Global Search (local teaching source) (slides 1–87)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 3 (§3.4–3.6)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 451091ebd163
tags:
  - artificial-intelligence
  - search
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture1-P2-Global Search (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]]: search problem, search tree, frontier, bảng reached, BEST-FIRST-SEARCH, và các đại lượng $b$, $d$, $m$.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

[[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] biến bài toán thành bài toán tìm kiếm và cho một khuôn mẫu chung, tìm kiếm best-first. Bài này lấp khuôn mẫu đó bằng các chiến lược cụ thể và so sánh chúng. Các chiến lược **không có thông tin (uninformed)** không biết gì về vị trí đích: tìm theo chiều rộng, chi phí đều, theo chiều sâu, giới hạn độ sâu, sâu dần và hai chiều. Các chiến lược **có thông tin (informed)** dùng một **heuristic**, ước lượng chi phí còn lại: tìm kiếm tham lam best-first và **A\***, thuật toán quan trọng nhất của môn học. Với mỗi chiến lược, bạn phải lần vết được bằng tay trên một đồ thị nhỏ, nêu thứ tự mở rộng và đường đi trả về, và cho biết nó có đầy đủ và tối ưu chi phí không, tốn bao nhiêu thời gian và bộ nhớ. Những bài lần vết bằng tay này là dạng câu hỏi thi phổ biến nhất về tìm kiếm.

Đề cương xếp bài này cùng với local search vào tuần 2, chủ đề "Problem solving by Search: Global search and Local search" (đề cương §5). Bài 1.1 đưa ra một khuôn mẫu duy nhất, BEST-FIRST-SEARCH, lặp lại việc mở rộng node trong frontier có giá trị evaluation function $f(n)$ nhỏ nhất. Bài này cho thấy phần lớn các chiến lược tìm kiếm cổ điển chỉ là **những cách chọn $f$ hoặc cấu trúc dữ liệu frontier khác nhau** (S2):

| Chiến lược | Nhóm | Lựa chọn | Slide |
| --- | --- | --- | --- |
| Breadth-first search (BFS) | uninformed | $f(n) = \text{depth}(n)$, FIFO queue | S5–S19 |
| Uniform-cost search (UCS) | uninformed | $f(n) = g(n)$ | S20–S37 |
| Depth-first search (DFS) | uninformed | $f(n) = -\text{depth}(n)$, LIFO stack | S38–S46 |
| Depth-limited / iterative deepening | uninformed | DFS có giới hạn độ sâu | S47–S54 |
| Bidirectional search | uninformed | hai frontier | S55–S57 |
| Greedy best-first search (GBFS) | informed | $f(n) = h(n)$ | S63–S67 |
| A* search | informed | $f(n) = g(n) + h(n)$ | S68–S86 |

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- chạy tay BFS, UCS, DFS, DLS, IDS, GBFS và A* trên một đồ thị nhỏ, nêu thứ tự mở rộng và đường đi trả về;
- nêu completeness, cost optimality, độ phức tạp thời gian và không gian của từng chiến lược cùng các điều kiện đi kèm (S58);
- giải thích early goal test và late goal test, và vì sao UCS và A* chỉ được dừng khi goal được **pop**;
- định nghĩa heuristic, admissible heuristic và consistent heuristic, và kiểm tra chúng trên ví dụ;
- giải thích vì sao A* với admissible heuristic là cost-optimal, và weighted A* đánh đổi điều gì.

**Lộ trình.**

1. Tìm kiếm không có thông tin: BFS, UCS, DFS, DLS, IDS, tìm kiếm hai chiều, và so sánh (§1).
2. Tìm kiếm có thông tin: heuristic, tìm kiếm tham lam best-first, A\*, tính chấp nhận được và nhất quán, đường đồng mức, A\* có trọng số, tìm kiếm giới hạn bộ nhớ (§2).
3. Code Python cho mọi chiến lược (§3, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] (frontier, reached, tìm kiếm best-first, b, d, m). Bạn cần hàng đợi (FIFO), ngăn xếp (LIFO) và hàng đợi ưu tiên.

## 1. Tìm kiếm không có thông tin (uninformed search)

Một thuật toán tìm kiếm **uninformed** (mù) không có manh mối nào về việc một trạng thái gần goal đến đâu. Nó chỉ có thể sinh successor và phân biệt trạng thái goal với trạng thái không phải goal (S4). Tìm một cuốn sách trong một chồng sách lộn xộn bằng cách xem từng cuốn là một ví dụ (S4).

### 1.1 Breadth-first search (BFS — tìm kiếm theo chiều rộng)

**Ý tưởng** (S6): mở rộng root trước, rồi tất cả successor của nó, rồi successor của chúng, v.v. — từng mức một. BFS phù hợp khi **mọi hành động có cùng chi phí**. Nó là BEST-FIRST-SEARCH với

$$
f(n) = \text{depth}(n) \quad \text{(the number of actions taken to reach } n\text{)}
$$

(tức độ sâu: số hành động đã thực hiện để đến $n$). Cài đặt trong bài giảng (S8):

```text
function BREADTH-FIRST-SEARCH(problem) returns a solution node, or failure
  node ← NODE(problem.INITIAL)
  if problem.IS-GOAL(node.STATE) then return node
  frontier ← a FIFO queue, with node as an element
  reached ← {problem.INITIAL}
  while not IS-EMPTY(frontier) do
    node ← POP(frontier)   /* chooses the shallowest node in frontier */
    for each child in EXPAND(problem, node) do
      s ← child.STATE
      if problem.IS-GOAL(s) then return child
      if s is not in reached then
        add s to reached
        add child to frontier
  return failure
```

Các mẹo cài đặt (S9):

- Một **FIFO queue** nhanh hơn priority queue và vẫn cho đúng thứ tự: node mới luôn sâu hơn node cha nên được đưa xuống cuối hàng đợi.
- `reached` có thể là một **tập trạng thái** thay vì ánh xạ trạng thái → node: khi một trạng thái đã reached thì không có đường đi nào đến sau ngắn hơn.
- BFS dùng **early goal test** — kiểm tra node ngay khi nó được sinh ra. Best-first search tổng quát dùng **late goal test** — chờ đến khi node được pop.

> [!note] Bổ sung — vì sao BFS được kiểm tra sớm còn UCS thì không
> Khi chi phí các hành động bằng nhau, goal đầu tiên BFS sinh ra nằm ở độ sâu nông nhất, nên không có lời giải rẻ hơn xuất hiện sau đó. Kiểm tra sớm giúp tránh mở rộng thêm cả một mức. Khi chi phí khác nhau, goal sinh ra đầu tiên có thể là goal đắt; Mục 1.2 minh họa điều này.

**Ví dụ** (S10–S16). Bài giảng chạy BFS trên đồ thị dưới đây (cạnh có hướng; các số là chi phí hành động, được UCS dùng ở phần sau; BFS bỏ qua chúng). Khi hòa, ưu tiên theo thứ tự chữ cái.

```mermaid
flowchart LR
  S((S)) -->|3| d((d))
  S -->|9| e((e))
  S -->|1| p((p))
  d -->|1| b((b))
  d -->|8| c((c))
  d -->|2| e
  b -->|2| a((a))
  c -->|2| a
  e -->|8| h((h))
  e -->|2| r((r))
  h -->|4| p
  h -->|4| q((q))
  p -->|15| q
  r -->|1| f((f))
  f -->|3| c
  f -->|2| G((G))
```

- Thứ tự mở rộng (S10): S, d, e, p, b, c, h, r, q, a, f, G.
- Cây phát triển từng mức: độ sâu 1 = {d, e, p}, độ sâu 2 = {b, c, e, h, r, q}, … (S11–S15).
- Đường đi trả về (S16): **S → e → r → f → G** — đường đi ít hành động nhất (4), không phải rẻ nhất (chi phí $9 + 2 + 1 + 2 = 14$).

> [!note] Bổ sung — early và late goal test trên ví dụ này
> Với early goal test của slide 8, G được sinh ra khi mở rộng f và được trả về ngay, nên bản thân G không bao giờ được mở rộng: các node được mở rộng là S, d, e, p, b, c, h, r, q, a, f. Việc liệt kê G ở cuối (S10) ứng với việc kiểm tra G khi pop. Đường đi trả về giống nhau. (Đã kiểm tra bằng cách chạy cả hai cách.)

**Đánh giá BFS** (S17–S18):

| Tiêu chí | BFS |
| --- | --- |
| Complete? | Có (nếu $b$ hữu hạn) |
| Cost-optimal? | Có, khi mọi hành động cùng chi phí |
| Thời gian | $1 + b + b^2 + \cdots + b^d = O(b^d)$ |
| Không gian | $O(b^d)$ — mọi node đã sinh đều nằm trong bộ nhớ |

Thí nghiệm trong bài giảng (S18) giả định $b = 10$, một triệu node mỗi giây và 1000 byte mỗi node:

| Độ sâu | Số node | Thời gian | Bộ nhớ |
| --- | --- | --- | --- |
| 2 | 110 | 0.11 ms | 107 kilobytes |
| 4 | 11,110 | 11 ms | 10.6 megabytes |
| 6 | $10^6$ | 1.1 s | 1 gigabyte |
| 8 | $10^8$ | 2 phút | 103 gigabytes |
| 10 | $10^{10}$ | 3 giờ | 10 terabytes |
| 12 | $10^{12}$ | 13 ngày | 1 petabyte |
| 14 | $10^{14}$ | 3.5 năm | 99 petabytes |
| 16 | $10^{16}$ | 350 năm | 10 exabytes |

Hai kết luận (S18): **với BFS, bộ nhớ là vấn đề lớn hơn thời gian**, và các bài toán tìm kiếm có độ phức tạp hàm mũ không thể giải bằng phương pháp uninformed, trừ những trường hợp nhỏ nhất.

### 1.2 Uniform-cost search (UCS — tìm kiếm chi phí đều)

**Ý tưởng** (S21): khi các hành động có **chi phí khác nhau**, mở rộng node có **path cost** $g(n)$ thấp nhất — đúng cơ chế của thuật toán Dijkstra.

```text
function UNIFORM-COST-SEARCH(problem) returns a solution node or failure
  return BEST-FIRST-SEARCH(problem, PATH-COST)
```

- UCS mở rộng node $n$ có $g(n)$ thấp nhất (S22).
- Goal test được áp dụng khi node được **mở rộng** (late goal test) (S22).
- Một node trong frontier vẫn có thể được tìm thấy đường đi tốt hơn về sau, nhưng không bao giờ có đường đi tốt hơn đến một node **đã mở rộng** (S22).

Slide 23 cho thấy một phần bản đồ Romania: Sibiu–Fagaras 99, Fagaras–Bucharest 211, Sibiu–Rimnicu Vilcea 80, Rimnicu Vilcea–Pitesti 97, Pitesti–Bucharest 101. Nếu kiểm tra goal lúc sinh node thay vì lúc mở rộng node có chi phí thấp nhất, ta sẽ trả về một đường đi đắt hơn (S23).

> [!example] Bổ sung — ví dụ slide 23 từng bước
> Từ Sibiu: mở rộng Sibiu → Rimnicu Vilcea 80, Fagaras 99. Mở rộng Rimnicu Vilcea (80) → Pitesti 177. Mở rộng Fagaras (99) → **Bucharest 310** được sinh ra; early goal test sẽ dừng tại đây. Mở rộng Pitesti (177) → Bucharest qua Pitesti tốn $80 + 97 + 101 = 278 < 310$, nên mục trong frontier được cập nhật. Bucharest (278) được pop và trả về.

**Chạy trên đồ thị ví dụ** (S24–S34). Frontier là một priority queue (PQ) sắp theo $g$:

| Bước | Mở rộng | Frontier sau bước đó | Ghi chú |
| --- | --- | --- | --- |
| 0 | — | (S:0) | |
| 1 | S | (p:1), (d:3), (e:9) | |
| 2 | p | (d:3), (e:9), (q:16) | |
| 3 | d | (b:4), (e:5), (c:11), (q:16) | e được cải thiện từ 9 xuống 5 qua d |
| 4 | b | (e:5), (a:6), (c:11), (q:16) | |
| 5 | e | (a:6), (r:7), (c:11), (h:13), (q:16) | |
| 6 | a | (r:7), (c:11), (h:13), (q:16) | a không có successor |
| 7 | r | (f:8), (c:11), (h:13), (q:16) | |
| 8 | f | (G:10), (c:11), (h:13), (q:16) | c qua f tốn 11 — không tốt hơn, không cập nhật |
| 9 | G | (c:11), (h:13), (q:16) | goal được **pop** → dừng |

Đường đi trả về (S34): **S → d → e → r → f → G, chi phí 10**. Khi G vào frontier lần đầu với chi phí 10 (bước 8), slide hỏi "Should we stop here?" — **không: chỉ dừng khi goal được pop khỏi PQ** (S33–S34).

> [!note] Bổ sung — hai thứ tự mở rộng trên slide 24
> Bảng PQ từng bước ở trên mở rộng S, p, d, b, e, a, r, f, G. Slide 24 ghi S, p, d, b, e, a, r, f, **e**, G. Chữ **e** thứ hai là node đi thẳng từ S với chi phí 9: trong phiên bản *tree search* (không có bảng reached, không cập nhật), node cũ này vẫn nằm trong frontier và được mở rộng trước G (9 < 10), như các cost contour tô màu trên slide 24. Cả hai phiên bản trả về cùng một đường đi.

**Đánh giá UCS** (S35). Gọi $C^\ast$ là chi phí của lời giải tối ưu và $\epsilon > 0$ là cận dưới của chi phí mọi hành động.

| Tiêu chí | UCS |
| --- | --- |
| Complete? | Có (nếu mọi chi phí hành động $\ge \epsilon > 0$) |
| Cost-optimal? | Có |
| Thời gian và không gian | $O\!\left(b^{1 + \lfloor C^\ast/\epsilon \rfloor}\right)$ |

Con số này có thể lớn hơn nhiều so với $O(b^d)$: UCS có thể khám phá những cây lớn gồm các bước nhỏ trước khi thử một đường đi có hành động lớn nhưng hữu ích. Khi mọi bước có cùng chi phí, $O(b^{1+\lfloor C^\ast/\epsilon\rfloor})$ chính là $O(b^{d+1})$ — UCS mở rộng thừa cả mức độ sâu $d$, trong khi BFS dừng ngay khi sinh ra goal (S35).

**Vì sao UCS tối ưu** (S36):

1. *Graph separation property:* mọi đường đi từ initial state đến một trạng thái chưa khám phá đều đi qua một trạng thái thuộc frontier (chứng minh bằng quy nạp).
2. *Chứng minh phản chứng:* giả sử UCS dừng ở goal $n$ với $g(n) = C$, nhưng có goal $n'$ khác với $g(n') < C$. Có một node $n''$ trong frontier nằm trên đường đi tối ưu tới $n'$, và $g(n'') \le g(n') < g(n)$, nên $n''$ phải được mở rộng trước $n$ — mâu thuẫn.
3. Vì vậy UCS mở rộng các node **theo thứ tự path cost tối ưu của chúng**.

### 1.3 Depth-first search (DFS — tìm kiếm theo chiều sâu)

**Ý tưởng** (S39): luôn mở rộng node **sâu nhất** trong frontier. Dưới dạng BEST-FIRST-SEARCH thì $f(n) = -\text{depth}(n)$, nhưng DFS thường được cài đặt như **tree search** với LIFO stack và **không có bảng reached**.

Slide 40 cho thấy một chục bước DFS trên cây nhị phân từ A đến goal M: các node đã mở rộng mà mọi hậu duệ đều đã được khám phá có thể bị **loại khỏi** bộ nhớ.

Trên đồ thị ví dụ, DFS mở rộng (S41): **S, d, b, a, c, a, e, h, p, q, q, r, f, c, a, G**. Chú ý sự lặp lại: a, q và c xuất hiện nhiều lần vì DFS không ghi nhớ các trạng thái đã reached. (Đường đi trả về là S → d → e → r → f → G; hòa thì theo thứ tự chữ cái, c đứng trước G.)

Tính complete phụ thuộc vào state space (S42):

| State space | Tree-search DFS |
| --- | --- |
| Hữu hạn, dạng cây | hiệu quả và complete |
| Không có chu trình (DAG) | có thể thăm lại một trạng thái qua nhiều đường khác nhau, nhưng vẫn khám phá hết |
| Có chu trình | có thể lặp vô hạn → cần kiểm tra chu trình |
| Vô hạn | có thể đi theo một đường vô hạn dù không có chu trình — ví dụ áp dụng factorial mãi trong bài toán số 4 của Knuth |

**Đánh giá tree-search DFS** (S43):

| Tiêu chí | DFS |
| --- | --- |
| Complete? | Không |
| Cost-optimal? | Không |
| Thời gian | $O(b^m)$ |
| Không gian | $O(bm)$ — chỉ đường đi hiện tại và các node anh em (sibling) của các node trên đường đó |

Vì frontier rất nhỏ và không có bảng reached, DFS là **công cụ chủ lực** của constraint satisfaction, propositional satisfiability và logic programming (S43). Trong thực tế (S44), tree-search DFS dùng **early goal test** và tránh chu trình bằng cách lần theo chuỗi node cha.

**Backtracking search** (S45) còn tiết kiệm bộ nhớ hơn, điều quan trọng với các bài toán có mô tả trạng thái lớn (ví dụ lắp ráp bằng robot):

- mỗi lần chỉ sinh **một successor**; mỗi node đã mở rộng một phần ghi nhớ successor nào sẽ sinh tiếp theo;
- successor được tạo bằng cách **sửa trực tiếp** trạng thái hiện tại thay vì cấp phát trạng thái mới;
- các trạng thái trên đường đi hiện tại được giữ trong một cấu trúc tập hợp hiệu quả, nên kiểm tra chu trình tốn $O(1)$ thay vì $O(m)$;
- mọi hành động phải **hoàn tác được (undo)** để quay lui.

> [!tip] Bổ sung — bộ nhớ của DFS so với backtracking
> DFS giữ $O(bm)$ node: tối đa $b$ node anh em ở mỗi mức trong $m$ mức. Backtracking giữ một trạng thái cùng $m$ bộ đếm "successor tiếp theo", tức $O(m)$ — bản thân trạng thái được sửa rồi khôi phục.

### 1.4 Depth-limited search và iterative deepening search

**Depth-limited search (DLS)** (S47) cho DFS một giới hạn độ sâu $l$ để nó không đi mãi xuống một đường vô hạn; các node ở độ sâu $l$ được xem như không có successor. Giới hạn có thể lấy từ hiểu biết về bài toán, như **đường kính (diameter)** của state space, nhưng thường không biết trước (S47). Romania có 20 thành phố nên $l = 19$ là an toàn; nhưng từ một thành phố bất kỳ có thể đến mọi thành phố khác trong tối đa 9 bước, nên $l = 9$ tốt hơn (S48).

| Tiêu chí | DLS |
| --- | --- |
| Complete? | Không — thất bại nếu $l < d$ |
| Cost-optimal? | Không |
| Thời gian | $O(b^l)$ |
| Không gian | $O(bl)$ |

```text
function DEPTH-LIMITED-SEARCH(problem, l) returns a node or failure or cutoff
  frontier ← a LIFO queue (stack), with NODE(problem.INITIAL) as an element
  result ← failure
  while not IS-EMPTY(frontier) do
    node ← POP(frontier)
    if problem.IS-GOAL(node.STATE) then return node
    if DEPTH(node) > l then
      result ← cutoff
    else if not IS-CYCLE(node) do
      for each child in EXPAND(problem, node) do
        add child to frontier
  return result
```

DLS trả về ba loại giá trị (S49): một **node lời giải**; **failure** — đã xét hết mọi node và không có lời giải ở bất kỳ độ sâu nào; hoặc **cutoff** — có thể có lời giải sâu hơn $l$. Nó không giữ bảng reached (tốn ít bộ nhớ) và có thể thăm một trạng thái nhiều lần; nếu IS-CYCLE không kiểm tra hết mọi chu trình, thuật toán có thể bị lặp.

**Iterative deepening search (IDS)** (S50) gọi DLS với giới hạn 0, 1, 2, … cho đến khi kết quả không phải *cutoff*:

```text
function ITERATIVE-DEEPENING-SEARCH(problem) returns a solution node, or failure
  for depth = 0 to ∞ do
    result ← DEPTH-LIMITED-SEARCH(problem, depth)
    if result ≠ cutoff then return result
```

IDS là phương pháp uninformed được ưu tiên khi không gian tìm kiếm lớn hơn bộ nhớ và chưa biết độ sâu của lời giải (S50). Slide 51–52 cho thấy bốn lần lặp (giới hạn 0–3) trên cây nhị phân với goal M.

**Đánh giá IDS** (S53):

| Tiêu chí | IDS |
| --- | --- |
| Complete? | Có trên state space hữu hạn không chu trình, hoặc trên mọi state space hữu hạn khi kiểm tra chu trình suốt đường đi |
| Cost-optimal? | Có khi mọi hành động cùng chi phí |
| Thời gian | $O(b^d)$ khi có lời giải; $O(b^m)$ khi không có |
| Không gian | $O(bd)$ khi có lời giải; $O(bm)$ trên không gian hữu hạn không có lời giải |

Việc sinh lại các mức trên trông có vẻ lãng phí, nhưng phần lớn node nằm ở mức dưới cùng (S54). Mức 1 được sinh $d$ lần, mức 2 sinh $d-1$ lần, …, mức $d$ sinh một lần:

$$
N(\text{IDS}) = d\,b + (d-1)\,b^2 + \cdots + 1 \cdot b^d = O(b^d)
$$

Với $b = 10$, $d = 5$: $N(\text{IDS}) = 50 + 400 + 3{,}000 + 20{,}000 + 100{,}000 = 123{,}450$, so với $N(\text{BFS}) = 10 + 100 + 1{,}000 + 10{,}000 + 100{,}000 = 111{,}110$ — chỉ nhiều hơn khoảng 11% (S54).

> [!warning] Bổ sung — một lỗi lệch một đơn vị cần lưu ý
> Đọc đúng từng chữ, pseudocode trên slide 49 vẫn *mở rộng* node ở độ sâu $l$ (chỉ độ sâu $> l$ mới bị cutoff) và goal test các node con khi chúng được pop. Vì vậy với giới hạn $l$, nó có thể trả về lời giải ở độ sâu $l + 1$, khác với câu "các node ở độ sâu $l$ được xem như không có successor" (S47). Cả hai cách hiểu đều cho một IDS đúng; chúng chỉ khác ở giới hạn mà tại đó lời giải được tìm thấy. Trong code Python bên dưới, vốn bám theo pseudocode, IDS trả về đường đi độ sâu 2 Start → D → Goal ngay ở lần lặp 1.

### 1.5 Bidirectional search (tìm kiếm hai chiều)

**Ý tưởng** (S56): tìm kiếm **xuôi** từ initial state và **ngược** từ goal cùng lúc, hy vọng hai quá trình gặp nhau. Động lực (S57):

$$
b^{d/2} + b^{d/2} \ll b^d \qquad \text{e.g. } b = d = 10:\ \frac{10^{10}}{2 \times 10^5} = 50{,}000 \text{ times fewer nodes}
$$

(tức với $b = d = 10$, số node ít hơn 50,000 lần.) Yêu cầu (S57): hai frontier và hai bảng reached; khả năng **suy luận ngược** (nếu $s'$ là successor của $s$ theo chiều xuôi, ta phải biết $s$ là successor của $s'$ theo chiều ngược). Lời giải được tìm thấy khi hai frontier **gặp nhau**. Có nhiều biến thể, tùy evaluation function.

### 1.6 So sánh các chiến lược uninformed

(S58) — $b$ branching factor, $m$ độ sâu tối đa, $d$ độ sâu của lời giải nông nhất (hoặc $m$ nếu không có lời giải), $l$ giới hạn độ sâu.

| Tiêu chí | BFS | UCS | DFS | DLS | IDS | Bidirectional |
| --- | --- | --- | --- | --- | --- | --- |
| Complete? | Có¹ | Có¹ ² | Không | Không | Có¹ | Có¹ ⁴ |
| Cost-optimal? | Có³ | Có | Không | Không | Có³ | Có³ ⁴ |
| Thời gian | $O(b^d)$ | $O(b^{1+\lfloor C^\ast/\epsilon\rfloor})$ | $O(b^m)$ | $O(b^l)$ | $O(b^d)$ | $O(b^{d/2})$ |
| Không gian | $O(b^d)$ | $O(b^{1+\lfloor C^\ast/\epsilon\rfloor})$ | $O(bm)$ | $O(bl)$ | $O(bd)$ | $O(b^{d/2})$ |

¹ complete nếu $b$ hữu hạn và state space có lời giải hoặc hữu hạn; ² complete nếu mọi chi phí hành động $\ge \epsilon > 0$; ³ cost-optimal nếu mọi chi phí hành động bằng nhau; ⁴ nếu cả hai chiều đều là breadth-first hoặc uniform-cost.

### 1.7 Bài tập: Quiz 01–03 (S19, S37, S46)

Cả ba quiz dùng cùng một đồ thị vô hướng. Hãy nêu thứ tự mở rộng và đường đi trả về; khi hòa, ưu tiên theo thứ tự chữ cái.

```mermaid
flowchart LR
  Start((Start)) ---|2| A((A))
  Start ---|3| B((B))
  Start ---|5| D((D))
  A ---|4| C((C))
  C ---|1| D
  C ---|2| Goal((Goal))
  B ---|4| D
  D ---|5| Goal
```

(BFS và DFS bỏ qua chi phí; UCS dùng chi phí.)

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> **Quiz 01, BFS** (thuật toán slide 8, early goal test): mở rộng Start → sinh A, B, D; mở rộng A → C; mở rộng B → (D đã reached); mở rộng D → B, C đã reached, **Goal được sinh → trả về**. Đã mở rộng: Start, A, B, D. Đường đi: **Start → D → Goal** (2 hành động, chi phí 10). Với late goal test, quá trình mở rộng tiếp tục với C, rồi Goal.
>
> **Quiz 02, UCS**: Start(0) → A 2, B 3, D 5. Pop A(2) → C 6. Pop B(3) → D qua B tốn 7, không tốt hơn. Pop D(5) → C qua D tốn 6, không tốt hơn; Goal 10. Pop C(6) → Goal qua C tốn 8 < 10, cập nhật. Pop Goal(8). Đã mở rộng: Start, A, B, D, C, Goal. Đường đi: **Start → A → C → Goal, chi phí 8**.
>
> **Quiz 03, DFS** (tree search có kiểm tra chu trình trên đường đi): từ Start, node con đầu tiên là A, rồi C; các con của C là D và Goal. Với early goal test (S44), Goal được tìm thấy khi mở rộng C: đã mở rộng Start, A, C; đường đi **Start → A → C → Goal**. Với late goal test, DFS đi sâu hơn trước: Start, A, C, D, B, Goal; đường đi Start → A → C → D → Goal.
>
> Mọi đáp án đều đã được kiểm tra bằng code Python ở Mục 3.

> [!question]- Tự kiểm tra — tìm kiếm không có thông tin
> - Mỗi chiến lược dùng frontier nào? *BFS: hàng đợi FIFO; DFS: ngăn xếp LIFO; UCS: hàng đợi ưu tiên theo chi phí đường đi g (S6–S45).*
> - Vì sao UCS chỉ được dừng khi lấy đích ra, không phải khi sinh đích? *Có thể còn một đường rẻ hơn tới đích trong frontier; trên đồ thị ví dụ G được sinh lần đầu với chi phí 10 trong khi vẫn còn các nút rẻ hơn (S33).*
> - Vì sao IDS không lãng phí? *Với b = 10, d = 5, BFS sinh 111.110 nút còn IDS 123.450: các mức trên bị lặp lại chỉ thêm khoảng 1/b (S47–S54).*
> - Chiến lược không có thông tin nào tốn ít bộ nhớ nhất, và vì sao nó có thể lặp vô hạn? *DFS, O(bm): nó không giữ bảng reached, nên có thể quay lại trạng thái cũ (S39–S45).*

## 2. Tìm kiếm có thông tin (informed / heuristic search)

### 2.1 Heuristic function

Một thuật toán tìm kiếm **informed** dùng các gợi ý riêng của bài toán về vị trí của goal (S60). Gợi ý có dạng một **heuristic function**:

$$
h(n) = \text{estimated cost of the cheapest path from the state at node } n \text{ to a goal state}
$$

(tức chi phí ước lượng của đường đi rẻ nhất từ trạng thái tại node $n$ đến một goal.) Giống như la bàn, nó không chỉ ra đường chính xác nhưng cho biết đại khái nên đi hướng nào (S60). Nói chung, một **heuristic** là bất kỳ cách tiếp cận thực tế nào đủ tốt cho mục tiêu trước mắt khi lời giải tối ưu là không khả thi; nó không đảm bảo tối ưu, hoàn hảo, logic hay hợp lý, nhưng giúp tìm nhanh một lời giải chấp nhận được (S61). (Slide 61 minh họa bằng *representativeness heuristic* trong tâm lý học.)

Tính chất của $h(n)$ (S62):

- nhận một node làm đầu vào nhưng **chỉ phụ thuộc vào trạng thái** tại node đó — khác với $g(n)$ được cộng dồn từ root;
- tùy ý, **không âm** và phụ thuộc vào bài toán;
- với node goal, $h(n) = 0$.

### 2.2 Greedy best-first search (GBFS — tìm kiếm tham lam)

**Ý tưởng** (S64): mở rộng node có $h(n)$ thấp nhất — node *có vẻ* gần goal nhất: $f(n) = h(n)$.

Với Romania, heuristic là **khoảng cách đường chim bay (straight-line distance)** đến Bucharest, $h_{SLD}$ (S64):

| Thành phố | $h_{SLD}$ | Thành phố | $h_{SLD}$ | Thành phố | $h_{SLD}$ | Thành phố | $h_{SLD}$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arad | 366 | Eforie | 161 | Iasi | 226 | Pitesti | 100 |
| Bucharest | 0 | Fagaras | 176 | Lugoj | 244 | Rimnicu Vilcea | 193 |
| Craiova | 160 | Giurgiu | 77 | Mehadia | 241 | Sibiu | 253 |
| Drobeta | 242 | Hirsova | 151 | Neamt | 234 | Timisoara | 329 |
| | | | | Oradea | 380 | Urziceni | 80 |
| | | | | | | Vaslui | 199 |
| | | | | | | Zerind | 374 |

GBFS từ Arad (S65): mở rộng **Arad** (366) → Sibiu 253, Timisoara 329, Zerind 374; mở rộng **Sibiu** (253) → Arad 366, Fagaras 176, Oradea 380, Rimnicu Vilcea 193; mở rộng **Fagaras** (176) → Sibiu 253, Bucharest 0; mở rộng **Bucharest**. Đường đi Arad → Sibiu → Fagaras → Bucharest.

> [!example] Bổ sung — chi phí của đường đi tham lam
> Đường đi tham lam tốn $140 + 99 + 211 = 450$ dặm, nhiều hơn 32 dặm so với lộ trình tối ưu 418 qua Rimnicu Vilcea và Pitesti (Bài 1.1). GBFS đến goal chỉ sau 4 lần mở rộng, nhưng nó không hề xét đến chi phí đã bỏ ra.

**Đánh giá graph-search GBFS** (S66):

| Tiêu chí | GBFS |
| --- | --- |
| Complete? | Có trên state space hữu hạn; không trên state space vô hạn |
| Cost-optimal? | Không |
| Thời gian | $O(b^m)$, giảm đáng kể nhờ heuristic tốt — với một số bài toán đạt $O(bm)$ |
| Không gian | $O(b^m)$, giữ mọi node trong bộ nhớ |

### 2.3 A* search

A* là thuật toán informed search phổ biến nhất (S69). Nó gọi BEST-FIRST-SEARCH với

$$
f(n) = g(n) + h(n)
$$

trong đó $g(n)$ là path cost từ initial state đến $n$ và $h(n)$ là chi phí ước lượng của đường đi ngắn nhất từ $n$ đến goal; vì vậy $f(n)$ là **chi phí ước lượng của lời giải tốt nhất đi qua $n$** (S69). Ba chiến lược best-first chỉ khác nhau ở $f$ (S70): **UCS** $f = g$ (nhìn về phía sau), **GBFS** $f = h$ (nhìn về phía trước), **A\*** $f = g + h$ (cả hai).

**A\* trên Romania** (S71–S72), mỗi node ghi $f = g + h$ (tree search):

| Giai đoạn | Mở rộng | Node mới trong frontier ($f = g + h$) |
| --- | --- | --- |
| (a) | — | Arad $366 = 0 + 366$ |
| (b) | Arad | Sibiu $393 = 140 + 253$, Timisoara $447 = 118 + 329$, Zerind $449 = 75 + 374$ |
| (c) | Sibiu | Arad $646 = 280 + 366$, Fagaras $415 = 239 + 176$, Oradea $671 = 291 + 380$, Rimnicu Vilcea $413 = 220 + 193$ |
| (d) | Rimnicu Vilcea | Craiova $526 = 366 + 160$, Pitesti $417 = 317 + 100$, Sibiu $553 = 300 + 253$ |
| (e) | Fagaras | Sibiu $591 = 338 + 253$, Bucharest $450 = 450 + 0$ |
| (f) | Pitesti | Bucharest $418 = 418 + 0$, Craiova $615 = 455 + 160$, Rimnicu Vilcea $607 = 414 + 193$ |

Ở giai đoạn (e), một node goal (Bucharest, 450) đã có trong frontier, nhưng Pitesti (417) có $f$ thấp hơn nên được mở rộng trước. Sau (f), Bucharest với $f = 418$ là node thấp nhất, được pop và trả về: **Arad → Sibiu → Rimnicu Vilcea → Pitesti → Bucharest, chi phí 418** — tối ưu.

### 2.4 Completeness, optimality và admissibility

Giả sử mọi chi phí hành động ít nhất là $\epsilon > 0$ và state space có lời giải hoặc hữu hạn. Khi đó A* là **complete**, nhưng tính tối ưu phụ thuộc vào heuristic (S73).

**Phản ví dụ** (S73): S→A tốn 1, A→G tốn 1, S→G tốn 3; $h(S) = 7$, $h(A) = 6$, $h(G) = 0$. A* mở rộng S, khi đó A có $f = 1 + 6 = 7$ và G có $f = 3 + 0 = 3$; nó pop G và trả về S → G với chi phí 3, dù S → A → G chỉ tốn 2. Nguyên nhân: $h(A) = 6$ ước lượng quá cao so với chi phí thật còn lại là 1.

Một heuristic **admissible** (chấp nhận được) không bao giờ ước lượng quá cao chi phí tối ưu để đến goal (S74). Với $h^*(n)$ là chi phí thật từ $n$:

$$
h(n) \le h^*(n) \quad \text{for every node } n
$$

Ví dụ:

- khoảng cách đường chim bay $h_{SLD}$ cho bài toán tìm đường — đường thẳng không bao giờ dài hơn đường bộ (S75);
- với 8-puzzle (S76), trạng thái đầu `7 2 4 / 5 _ 6 / 8 3 1` và goal `_ 1 2 / 3 4 5 / 6 7 8`:
  - $h_1$ = số ô đặt sai vị trí (Hamming distance) $= 8$ — cả tám ô đều sai vị trí;
  - $h_2$ = tổng khoảng cách Manhattan của các ô đến vị trí đích $= 3 + 1 + 2 + 2 + 2 + 3 + 3 + 2 = 18$;
  - không cái nào vượt quá chi phí lời giải thật, **26** bước.

> [!note] Bổ sung — vì sao $h_1$ và $h_2$ admissible, và cái nào tốt hơn
> Mỗi ô đặt sai cần ít nhất một bước di chuyển ($h_1$), và thực ra cần ít nhất số bước bằng khoảng cách Manhattan của nó, vì mỗi bước chỉ dời một ô đi một ô vuông ($h_2$). Vì vậy $h_1 \le h_2 \le h^*$. Admissible heuristic lớn hơn thì nhiều thông tin hơn: trong cài đặt A* của chúng tôi trên trạng thái đầu này, $h_2$ mở rộng khoảng 4,000 trạng thái so với khoảng 45,000 của $h_1$; cả hai đều tìm ra lời giải tối ưu 26 bước. (Số lượng phụ thuộc cách xử lý hòa; điều quan trọng là tỉ lệ.) Thiết kế heuristic là chủ đề của Bài 1.4.

### 2.5 Consistency (tính nhất quán)

Một heuristic là **consistent** nếu với mọi node $n$ và mọi successor $n'$ được sinh bởi hành động $a$ (S77):

$$
h(n) \le c(n, a, n') + h(n')
$$

Đây là một **bất đẳng thức tam giác**: ước lượng từ $n$ không được vượt quá chi phí một bước cộng với ước lượng từ nơi bước đó dẫn tới. **Mọi consistent heuristic đều admissible, nhưng điều ngược lại không đúng** (S77).

Vì sao điều này quan trọng (S78): với consistent heuristic, **lần đầu A\* mở rộng một trạng thái thì nó đã nằm trên đường đi tối ưu**, nên không cần đưa lại trạng thái vào frontier và mục trong bảng reached không thay đổi sau khi mở rộng. Một heuristic không consistent (nhưng admissible) có thể tạo ra các redundant path tới cùng một trạng thái — nhiều node với path cost giảm dần trong frontier — gây lãng phí thời gian và bộ nhớ.

> [!note] Bổ sung — consistency suy ra admissibility trong một dòng
> Dọc theo một đường đi tối ưu $n = n_0, n_1, \dots, n_k$ (một goal), áp dụng bất đẳng thức liên tiếp: $h(n_0) \le c_1 + h(n_1) \le c_1 + c_2 + h(n_2) \le \cdots \le \sum c_i + h(n_k) = h^*(n) + 0$.

A* có thể tối ưu hoặc không với heuristic **không admissible**. Nó vẫn trả về lời giải cost-optimal trong hai trường hợp (S79):

1. mọi node trên *một* đường đi cost-optimal nào đó có giá trị $h$ admissible, bất kể giá trị ngoài đường đi đó;
2. với chi phí tối ưu $C^\ast$ và chi phí tốt thứ hai $C_2$, $h$ không bao giờ ước lượng vượt quá $C_2 - C^\ast$.

### 2.6 Search contour và hiệu quả của A*

**Search contour** (đường đồng mức) là các dải đồng tâm; contour $i$ chứa các node có $f = f_i$, với $f_i < f_{i+1}$ (S80). Slide 80 vẽ các contour trên Romania tại $f = 380$, $400$ và $420$ quanh Arad; các node bên trong một contour có $f$ không vượt quá giá trị của contour đó.

- Contour của UCS ($h = 0$) có dạng "tròn" quanh điểm xuất phát; contour của A* với heuristic chính xác hơn **kéo dài về phía goal** và thu hẹp quanh đường đi tối ưu (S81).
- A* mở rộng **mọi** node đến được trên một đường đi mà mọi node đều có $f(n) < C^\ast$; nó có thể mở rộng một số node trên goal contour $f(n) = C^\ast$; nó **không** mở rộng node nào có $f(n) > C^\ast$ (S82).
- A* là complete, cost-optimal và **optimally efficient** trong số các thuật toán như vậy: không thuật toán tối ưu nào khác đảm bảo mở rộng ít node hơn (S82).

> [!example] Bổ sung — contour trên Romania
> Chạy trên bản đồ Romania đầy đủ, UCS mở rộng 13 thành phố trước khi pop Bucharest, còn A* với $h_{SLD}$ chỉ 6 (Arad, Sibiu, Rimnicu Vilcea, Fagaras, Pitesti, Bucharest), cả hai đều trả về chi phí 418. $h_{SLD}$ là admissible và consistent trên bản đồ này (đã kiểm tra trên mọi con đường).

### 2.7 Weighted A*

Trong kỹ thuật đường bộ, **detour index** (hệ số đường vòng) nhân khoảng cách đường chim bay để tính đến độ cong của đường; 1.3 nghĩa là hai thành phố cách nhau 10 dặm theo đường chim bay thì đường bộ tốt nhất dài 13 dặm. Phần lớn các địa phương có hệ số từ 1.2 đến 1.6 (S83). **Weighted A\*** đặt trọng số lớn hơn cho heuristic (S83):

$$
f(n) = g(n) + W \times h(n), \qquad 1 < W < \infty
$$

Heuristic có trọng số có thể ước lượng quá cao, nên ta từ bỏ tính tối ưu để đổi lấy tốc độ. Trên lưới ở slide 84, weighted A* với $W = 2$ khám phá **ít hơn 7 lần số trạng thái** và tìm được đường đi chỉ **đắt hơn 5%** so với A* (S84).

> [!example] Bổ sung — weighted A* trên Romania
> Với $W = 2$, weighted A* chỉ mở rộng Arad, Sibiu, Fagaras, Bucharest và trả về lộ trình 450 dặm — giống greedy search trên bản đồ nhỏ này. $W$ lớn khiến weighted A* hoạt động như GBFS; $W = 1$ cho ra A*.

### 2.8 Memory-bounded search (tìm kiếm giới hạn bộ nhớ)

A* thường **hết bộ nhớ trước khi hết thời gian** (S85). Ý tưởng của các biến thể giới hạn bộ nhớ là hoạt động giống DFS nhưng không quên hết những gì đã biết về các nhánh đã khám phá một phần. Bài giảng nêu tên: **beam search**, **iterative-deepening A\* (IDA\*)**, **recursive best-first search (RBFS)**, **memory-bounded A\* (MA\*)** và **simplified memory-bounded A\* (SMA\*)** (S85). (Slide chỉ liệt kê các thuật toán này.)

### 2.9 Bài tập: Quiz 04 và các quiz về A* (S67, S86, S87)

Slide 67 và 86 dùng đồ thị quiz của Mục 1.7 với các giá trị heuristic $h(A) = 2$, $h(B) = 5$, $h(C) = 2$, $h(D) = 1$, $h(\text{Goal}) = 0$ ($h(\text{Start})$ không được cho; nó không ảnh hưởng đến đáp án).

Slide 87: với 8-puzzle, heuristic nào là admissible? $h_1$ = số ô sai vị trí, $h_2$ = tổng khoảng cách Manhattan, $h_3 = 0$, $h_4 = 1$, $h_5 = h^*$, $h_6 = \min(2, h^*)$, $h_7 = \max(2, h^*)$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> **Quiz 04, GBFS** (S67): mở rộng Start → A ($h$ 2), B (5), D (1). Pop D (1) → C (2), Goal (0). Pop **Goal**. Đã mở rộng: Start, D, Goal. Đường đi **Start → D → Goal, chi phí 10** — không tối ưu.
>
> **Graph-search A\*** (S86): Start → A $f = 2 + 2 = 4$, B $f = 3 + 5 = 8$, D $f = 5 + 1 = 6$. Pop A (4) → C $f = 6 + 2 = 8$. Pop D (6) → C qua D có $g = 6$, không tốt hơn; Goal $f = 10$. Pop B (8; hòa với C, B đứng trước theo thứ tự chữ cái) → không có gì tốt hơn. Pop C (8) → Goal $g = 8$, $f = 8 < 10$, cập nhật. Pop Goal (8). Đã mở rộng: Start, A, D, B, C, Goal. Đường đi **Start → A → C → Goal, chi phí 8** — tối ưu; heuristic này admissible ($h^*(A) = 6$, $h^*(B) = 7$, $h^*(C) = 2$, $h^*(D) = 3$).
>
> **Admissible heuristic** (S87): $h_1$ có, $h_2$ có, $h_3 = 0$ có (hiển nhiên), $h_4 = 1$ **không** (tại goal $h^* = 0 < 1$), $h_5 = h^*$ có, $h_6 = \min(2, h^*)$ có (không bao giờ vượt $h^*$), $h_7 = \max(2, h^*)$ **không** (tại goal hoặc cách goal một bước, nó vượt quá $h^*$).

> [!question]- Tự kiểm tra — tìm kiếm có thông tin
> - GBFS và A\* cực tiểu hóa cái gì? *GBFS: f = h; A\*: f = g + h (S64–S72).*
> - Định nghĩa heuristic chấp nhận được và nhất quán. *Chấp nhận được: h(n) ≤ h\*(n), không bao giờ ước lượng quá; nhất quán: h(n) ≤ c(n, a, n') + h(n'); nhất quán kéo theo chấp nhận được (S73–S79).*
> - h(A) = 7, cạnh A → B có chi phí 2, h(B) = 4. Có nhất quán không? *Không: 7 > 2 + 4 = 6.*
> - A\* có trọng số (f = g + W·h, W > 1) đánh đổi điều gì? *Ít nút được mở rộng hơn để lấy một lời giải có thể đắt hơn tối ưu (S83–S84).*

## 3. Bổ sung — mọi chiến lược bằng Python

> [!example] Bổ sung — cài đặt tham khảo chạy được
> Code bám theo pseudocode trên slide: BFS với early goal test (S8), một BEST-FIRST-SEARCH chung cho UCS, GBFS và A* (late goal test), và DLS/IDS dùng stack và kiểm tra chu trình trên đường đi (S49–S50). Nó tái hiện mọi đáp án quiz ở trên.

```python
import heapq
from collections import deque
from itertools import count

# Quiz graph from slides 19, 37, 46, 67 and 86 (undirected, with action costs).
EDGES = [("Start", "A", 2), ("Start", "B", 3), ("Start", "D", 5), ("A", "C", 4),
         ("C", "D", 1), ("C", "Goal", 2), ("B", "D", 4), ("D", "Goal", 5)]
GRAPH = {}
for u, v, w in EDGES:
    GRAPH.setdefault(u, {})[v] = w
    GRAPH.setdefault(v, {})[u] = w
H = {"Start": 0, "A": 2, "B": 5, "C": 2, "D": 1, "Goal": 0}  # h(Start) is not given; it never matters here


def successors(s):
    """Neighbours in alphabetical order (the slides' tie-breaking rule)."""
    return sorted(GRAPH[s].items(), key=lambda item: item[0].lower())


def path_to(parent, s):
    path = [s]
    while parent[s] is not None:
        s = parent[s]
        path.append(s)
    return path[::-1]


def breadth_first(start, goal):
    """BREADTH-FIRST-SEARCH (slide 8): FIFO frontier, reached set, early goal test."""
    if start == goal:
        return [], [start]
    frontier, reached, parent, expanded = deque([start]), {start}, {start: None}, []
    while frontier:
        s = frontier.popleft()
        expanded.append(s)
        for child, _ in successors(s):
            if child == goal:
                parent[child] = s
                return expanded, path_to(parent, child)
            if child not in reached:
                reached.add(child)
                parent[child] = s
                frontier.append(child)
    return expanded, None


def best_first(start, goal, f):
    """BEST-FIRST-SEARCH (Lecture 1.1, slide 39) with evaluation function f(state, g)."""
    tie = count()
    frontier = [(f(start, 0), start.lower(), next(tie), start)]  # ties: alphabetical
    g, parent, expanded = {start: 0}, {start: None}, []
    while frontier:
        _, _, _, s = heapq.heappop(frontier)
        if s in expanded:  # an older, more expensive entry for an already expanded state
            continue
        expanded.append(s)
        if s == goal:  # late goal test
            return expanded, path_to(parent, s), g[s]
        for child, cost in successors(s):
            new_g = g[s] + cost
            if child not in g or new_g < g[child]:
                g[child], parent[child] = new_g, s
                heapq.heappush(frontier, (f(child, new_g), child.lower(), next(tie), child))
    return expanded, None, None


def depth_limited(start, goal, limit):
    """DEPTH-LIMITED-SEARCH (slide 49): LIFO frontier, cycle check along the path."""
    frontier, result = [[start]], "failure"
    while frontier:
        path = frontier.pop()
        if path[-1] == goal:
            return path
        if len(path) - 1 > limit:  # depth of the node = number of actions
            result = "cutoff"
        else:
            children = [c for c, _ in successors(path[-1]) if c not in path]
            for child in reversed(children):  # earliest letter is popped first
                frontier.append(path + [child])
    return result


def iterative_deepening(start, goal):
    """ITERATIVE-DEEPENING-SEARCH (slide 50)."""
    for depth in count():
        result = depth_limited(start, goal, depth)
        if result != "cutoff":
            return depth, result


print("BFS :", breadth_first("Start", "Goal"))
print("UCS :", best_first("Start", "Goal", lambda s, g: g))
print("GBFS:", best_first("Start", "Goal", lambda s, g: H[s]))
print("A*  :", best_first("Start", "Goal", lambda s, g: g + H[s]))
print("IDS :", iterative_deepening("Start", "Goal"))
# BFS : (['Start', 'A', 'B', 'D'], ['Start', 'D', 'Goal'])
# UCS : (['Start', 'A', 'B', 'D', 'C', 'Goal'], ['Start', 'A', 'C', 'Goal'], 8)
# GBFS: (['Start', 'D', 'Goal'], ['Start', 'D', 'Goal'], 10)
# A*  : (['Start', 'A', 'D', 'B', 'C', 'Goal'], ['Start', 'A', 'C', 'Goal'], 8)
# IDS : (1, ['Start', 'D', 'Goal'])
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Lần vết BFS, UCS, DFS, DLS, IDS, GBFS và A\*** trên một đồ thị nhỏ: nội dung frontier, thứ tự mở rộng, đường đi trả về và chi phí (S6–S87, các quiz S19, S37, S46, S67, S86–S87).
> - **Bảng so sánh**: tính đầy đủ, tối ưu chi phí, thời gian và không gian của từng chiến lược không có thông tin, và dưới điều kiện nào (S58).
> - **Kiểm tra đích sớm và muộn**; vì sao UCS và A\* chỉ dừng khi lấy đích ra (S33).
> - **Heuristic**: chấp nhận được và nhất quán; kiểm tra trên một đồ thị; nhất quán ⇒ chấp nhận được (S60–S79).
> - **Vì sao A\* với heuristic chấp nhận được là tối ưu chi phí**; đường đồng mức; hiệu quả tối ưu (S73–S82).
> - **Tính trội**: heuristic chấp nhận được lớn hơn thì mở rộng ít nút hơn.
> - **A\* có trọng số** và các biến thể **giới hạn bộ nhớ** (IDA\*, RBFS, SMA\*, beam search) (S83–S85).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"BFS tìm ra đường đi rẻ nhất."** Chỉ đúng khi mọi hành động cùng chi phí. Trên đồ thị ví dụ, BFS trả về S → e → r → f → G (chi phí 14) trong khi UCS tìm được chi phí 10.
- **Dừng UCS/A\* khi goal được sinh ra.** Sai: chỉ dừng khi goal được **pop**. Ở slide 33, G vào frontier với chi phí 10 trong khi vẫn còn các node rẻ hơn; trên Romania, Bucharest 450 nằm trong frontier của A* trước khi tìm ra Bucharest 418.
- **UCS và Dijkstra.** Cùng cơ chế, nhưng UCS dừng ở goal và làm việc trên đồ thị ẩn, có thể vô hạn; thuật toán Dijkstra tính khoảng cách đến mọi đỉnh của một đồ thị tường minh.
- **Bộ nhớ DFS $O(bm)$ so với BFS $O(b^d)$.** DFS tiết kiệm bộ nhớ vì không có bảng reached — cũng chính vì thế nó có thể lặp lại trạng thái và bị kẹt trong vòng lặp.
- **IDS không lãng phí trong thực tế.** Các mức trên bị lặp lại chỉ thêm khoảng $1/b$ khối lượng công việc (123,450 so với 111,110 node).
- **Tham lam ≠ tối ưu.** GBFS bỏ qua $g(n)$; đường đi của nó trên Romania tốn 450.
- **Admissible ≠ consistent.** Consistency là tính chất mạnh hơn; nó đảm bảo một trạng thái đã mở rộng không bao giờ cần mở rộng lại.
- **$h(\text{goal}) = 0$.** Mọi heuristic có $h(\text{goal}) > 0$ (như $h_4 = 1$) đều không admissible.
- **Admissible heuristic lớn hơn thì tốt hơn**, không phải tệ hơn: nó vẫn nằm dưới $h^*$ và cắt tỉa được nhiều hơn ($h_2$ so với $h_1$).

## Tóm tắt

- Các chiến lược uninformed là BEST-FIRST-SEARCH với $f$ hoặc frontier khác nhau: BFS (độ sâu, FIFO), UCS ($g$), DFS (−độ sâu, LIFO). DLS và IDS giới hạn DFS; bidirectional search gặp nhau ở giữa.
- BFS: complete, tối ưu khi chi phí bằng nhau, thời gian **và bộ nhớ** $O(b^d)$. UCS: complete và tối ưu với chi phí $\ge \epsilon > 0$, $O(b^{1+\lfloor C^\ast/\epsilon \rfloor})$. DFS: bộ nhớ $O(bm)$, không complete, không tối ưu. IDS: có các đảm bảo của BFS với bộ nhớ của DFS.
- Các chiến lược informed dùng heuristic $h(n)$: GBFS ($f = h$) nhanh nhưng không tối ưu; A* ($f = g + h$) complete, cost-optimal với $h$ admissible, và optimally efficient.
- Admissible: $h(n) \le h^*(n)$. Consistent: $h(n) \le c(n, a, n') + h(n')$; consistent ⇒ admissible.
- Weighted A* ($f = g + W h$) đánh đổi một chút chất lượng lời giải lấy khối lượng tìm kiếm ít hơn nhiều; các biến thể giới hạn bộ nhớ (IDA*, RBFS, SMA*, beam search) giải quyết vấn đề bộ nhớ của A*.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **uninformed (blind) search** (tìm kiếm mù) | tìm kiếm không có thông tin gì về vị trí đích |
| **BFS** | mở rộng nút nông nhất trước (hàng đợi FIFO) |
| **UCS** | mở rộng nút có chi phí đường đi g(n) thấp nhất trước |
| **DFS** | mở rộng nút sâu nhất trước (ngăn xếp LIFO) |
| **DLS / IDS** | DFS có giới hạn độ sâu / lặp DLS với giới hạn 0, 1, 2, … |
| **bidirectional search** (tìm kiếm hai chiều) | tìm xuôi từ đầu và ngược từ đích cho tới khi gặp nhau |
| **heuristic h(n)** | ước lượng chi phí từ n tới đích gần nhất |
| **GBFS** | mở rộng nút có h(n) nhỏ nhất |
| **A\*** | mở rộng nút có f(n) = g(n) + h(n) nhỏ nhất |
| **admissible** (chấp nhận được) | không bao giờ ước lượng quá chi phí còn lại thật |
| **consistent** (nhất quán) | h(n) ≤ c(n, a, n') + h(n') với mọi cạnh |
| **weighted A\*** (A\* có trọng số) | f = g + W·h với W > 1: nhanh hơn, có thể không tối ưu |

## Câu hỏi ôn tập

1. Viết evaluation function $f(n)$ mà BEST-FIRST-SEARCH dùng để có BFS, UCS, DFS, GBFS và A*.
2. Vì sao BFS có thể goal test khi node được sinh ra, còn UCS phải chờ đến khi node được mở rộng?
3. Với các giả định ở slide 18, vì sao BFS ở độ sâu 12 thất bại trong thực tế — do thời gian hay bộ nhớ?
4. Chạy UCS trên đồ thị ví dụ của slide 24 và giải thích vì sao quá trình tìm kiếm không dừng khi G vào frontier lần đầu.
5. Giải thích chứng minh UCS là cost-optimal.
6. Tree-search DFS complete trong điều kiện state space nào? Cho một ví dụ mà nó không bao giờ kết thúc.
7. Tính $N(\text{IDS})$ và $N(\text{BFS})$ với $b = 10$, $d = 5$. Vì sao chi phí phát sinh nhỏ?
8. DEPTH-LIMITED-SEARCH có ba loại kết quả nào, và mỗi loại có ý nghĩa gì?
9. Nêu hai yêu cầu khiến bidirectional search khó cài đặt hơn BFS.
10. Định nghĩa admissible và consistent heuristic. Dùng ví dụ slide 73 để cho thấy heuristic ước lượng quá cao khiến A* trả về lời giải không tối ưu như thế nào.
11. Tính $h_1$ và $h_2$ cho trạng thái đầu của 8-puzzle ở slide 76.
12. Theo $C^\ast$, những node nào của A* chắc chắn được mở rộng, có thể được mở rộng, và không bao giờ được mở rộng?
13. Weighted A* được gì và mất gì?

> [!question]- Đáp án ngắn
> 1. BFS: độ sâu; UCS: $g(n)$; DFS: $-\text{depth}$; GBFS: $h(n)$; A*: $g(n) + h(n)$.
> 2. Khi chi phí bằng nhau, goal đầu tiên được sinh ra nằm ở độ sâu nông nhất nên tối ưu. Khi chi phí khác nhau, vẫn có thể tìm được đường rẻ hơn qua các node có $g$ thấp hơn; chỉ goal đã được pop mới chắc chắn rẻ nhất.
> 3. Bộ nhớ: $10^{12}$ node × 1000 byte = 1 petabyte; thời gian (13 ngày) dài nhưng bộ nhớ thì bất khả thi.
> 4. Thứ tự mở rộng S, p, d, b, e, a, r, f, G (Mục 1.2). G vào frontier với chi phí 10 trong khi c (11), h (13), q (16) vẫn còn; chỉ an toàn để dừng khi G có chi phí thấp nhất trong PQ, tức khi G được pop.
> 5. Nếu có goal $n'$ rẻ hơn, một node $n''$ trong frontier nằm trên đường đi tối ưu tới nó sẽ có $g(n'') < g(n)$ và phải được mở rộng trước $n$ (graph separation + phản chứng).
> 6. State space hữu hạn dạng cây (và hữu hạn không chu trình). Nó không bao giờ kết thúc trên bài toán số 4 của Knuth khi áp dụng factorial mãi, hoặc trên không gian có chu trình mà không kiểm tra chu trình.
> 7. 123,450 so với 111,110; phần lớn node nằm ở mức sâu nhất, vốn chỉ được sinh một lần.
> 8. Một node lời giải; *failure* (không có lời giải ở bất kỳ độ sâu nào); *cutoff* (có thể có lời giải dưới giới hạn).
> 9. Hai frontier và hai bảng reached, và khả năng tính predecessor (tìm kiếm ngược).
> 10. Admissible: $h \le h^*$. Consistent: $h(n) \le c(n,a,n') + h(n')$. Ở slide 73, $h(A) = 6 > h^*(A) = 1$, nên A có $f = 7$ trong khi G qua cạnh trực tiếp có $f = 3$; A* trả về chi phí 3 thay vì 2.
> 11. $h_1 = 8$, $h_2 = 18$ (chi phí thật 26).
> 12. Chắc chắn: $f(n) < C^\ast$; có thể: $f(n) = C^\ast$; không bao giờ: $f(n) > C^\ast$.
> 13. Được: số lần mở rộng ít hơn nhiều (7 lần ở slide 84); mất: không còn đảm bảo tối ưu (đắt hơn 5% ở đó).

## Tài liệu tham khảo

- Slide bài giảng: `Lecture1-P2-Global Search (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 3, §3.4 (uninformed search), §3.5 (informed search), §3.6 (heuristic functions). Giáo trình được liệt kê trong đề cương. Hình vẽ, bảng và pseudocode trên slide bám theo chương này (nhận xét; slide không ghi rõ). Đồ thị ví dụ ở slide 10–41 không lấy từ giáo trình này; slide không ghi nguồn của nó.

Bài trước: [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
