---
title: Bài 1.4 — Hàm heuristic (Heuristic Functions)
note_id: artificial-intelligence-heuristic-functions
lang: vi
type: article
order: 14
sources:
  - Lecture1-P4-Heuristic Functions (local teaching source) (slides 1–21)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 3 (§3.6)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 0ec8473dce85
tags:
  - artificial-intelligence
  - search
  - heuristics
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture1-P4-Heuristic Functions (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/global-search|Bài 1.2]]: A*, admissible và consistent heuristic, $h_1$ (số ô sai vị trí) và $h_2$ (khoảng cách Manhattan) cho 8-puzzle.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

[[vi/Library/artificial-intelligence/global-search|Bài 1.2]] cho thấy A\* chỉ tốt bằng heuristic của nó: một heuristic yếu khiến nó mở rộng gần như nhiều nút bằng tìm kiếm mù, một heuristic mạnh làm nó nhanh. Bài ngắn này trả lời ba câu hỏi thực tế với 8-puzzle. Làm sao **đo** chất lượng một heuristic (hệ số phân nhánh hiệu dụng $b^*$)? Khi nào một heuristic **tốt hơn** heuristic khác (tính trội)? Và làm sao **nghĩ ra** heuristic chấp nhận được tốt (bài toán nới lỏng, kết hợp heuristic bằng max, cơ sở dữ liệu mẫu, và học)? Đề thi thường yêu cầu tính $h_1$ và $h_2$ cho một bàn 8-puzzle, giải thích tính trội, và bài toán nới lỏng đằng sau mỗi heuristic.

Bài 1.2 cho thấy A* chỉ tốt bằng heuristic của nó. Bài này, phần cuối của "Problem solving by Search" trong kế hoạch giảng dạy (đề cương §5), đặt câu hỏi **làm sao đo** chất lượng của một heuristic và **làm sao tạo ra** heuristic tốt. Bài dùng 8-puzzle xuyên suốt và gồm: effective branching factor, dominance, relaxed problem, composite heuristic, pattern database, và học cách tìm kiếm.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- tính và diễn giải effective branching factor $b^*$;
- định nghĩa dominance và giải thích vì sao một consistent heuristic trội hơn không bao giờ khiến A* mở rộng nhiều node hơn;
- xây dựng admissible heuristic từ relaxed problem, và giải thích vì sao chúng consistent;
- tạo composite heuristic bằng $\max$, và giải thích pattern database truyền thống so với disjoint;
- mô tả cách một search agent có thể học heuristic hoặc chiến lược tìm kiếm tốt hơn từ kinh nghiệm.

**Lộ trình.**

1. 8-puzzle làm bài toán thử: số ô sai chỗ $h_1$ và khoảng cách Manhattan $h_2$ (§1).
2. Đo chất lượng: hệ số phân nhánh hiệu dụng (§2).
3. Tính trội (§3).
4. Nghĩ ra heuristic: bài toán nới lỏng, heuristic kết hợp, cơ sở dữ liệu mẫu (§4).
5. Học cách tìm kiếm tốt hơn và học heuristic (§5).
6. Code Python (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] (A\*, heuristic chấp nhận được và nhất quán).

## 1. 8-puzzle làm bài toán thử nghiệm

(S2–S3)

- Một trường hợp điển hình, trạng thái đầu `7 2 4 / 5 _ 6 / 8 3 1` với goal `_ 1 2 / 3 4 5 / 6 7 8`, có lời giải **26 bước** (S2).
- **Chi phí lời giải trung bình** với các 8-puzzle ngẫu nhiên là khoảng **22 bước**, với **branching factor khoảng 3** (S2).
- Các phiên bản lớn hơn: 15-puzzle có $16!/2$ — hơn 10 nghìn tỷ — trạng thái; 24-puzzle khoảng $10^{25}$ (S2).
- Hai admissible heuristic từ Bài 1.2 (S3): $h_1$ = số ô đặt sai vị trí ($= 8$ với trạng thái đầu) và $h_2$ = tổng khoảng cách Manhattan ($= 18$); không cái nào vượt chi phí thật 26.

> [!note] Bổ sung — vì sao branching factor khoảng 3
> Ô trống có 2 nước đi khi ở góc, 3 khi ở cạnh và 4 khi ở giữa; lấy trung bình trên chín vị trí được $(4 \cdot 2 + 4 \cdot 3 + 1 \cdot 4)/9 \approx 2.7$, tức "khoảng 3". Một tree search vét cạn đến độ sâu 22 với branching factor 3 sẽ thăm khoảng $3^{22} \approx 3.1 \times 10^{10}$ node, vì thế heuristic tốt là rất quan trọng.

## 2. Đo chất lượng heuristic: effective branching factor

Nếu A* sinh tổng cộng $N$ node cho một bài toán có lời giải ở độ sâu $d$, thì **effective branching factor** (hệ số phân nhánh hiệu dụng) $b^*$ là branching factor mà một **cây đều độ sâu $d$** cần có để chứa $N + 1$ node (S4):

$$
N + 1 = 1 + b^* + (b^*)^2 + \cdots + (b^*)^d
$$

Ví dụ (S4): A* tìm được lời giải ở độ sâu 5 với 52 node, nên $b^* = 1.92$.

- $b^*$ có thể thay đổi giữa các trường hợp nhưng khá **ổn định trên các trường hợp không tầm thường** của một miền bài toán, nên thí nghiệm trên một tập nhỏ bài toán cho biết khá tốt mức hữu ích của heuristic (S5).
- Một heuristic được thiết kế tốt có $b^*$ **gần 1**, nhờ đó các bài toán lớn được giải với chi phí hợp lý (S5).

> [!example] Bổ sung — giải tìm $b^*$
> Phương trình không có nghiệm dạng đóng khi $d > 2$; cần giải số. Với $N = 52$, $d = 5$: tại $b = 1.92$ vế phải bằng $1 + 1.92 + 3.69 + 7.08 + 13.59 + 26.09 \approx 53.4 \approx N + 1 = 53$. Code Python ở Mục 6 tìm $b^* \approx 1.92$ bằng phương pháp chia đôi (bisection).

**Chi phí tìm kiếm và branching factor** (S6) — 8-puzzle, trung bình trên 100 trường hợp cho mỗi độ dài lời giải:

| $d$ | Số node BFS | Số node A*($h_1$) | Số node A*($h_2$) | $b^*$ BFS | $b^*$ A*($h_1$) | $b^*$ A*($h_2$) |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | 128 | 24 | 19 | 2.01 | 1.42 | 1.34 |
| 8 | 368 | 48 | 31 | 1.91 | 1.40 | 1.30 |
| 10 | 1,033 | 116 | 48 | 1.85 | 1.43 | 1.27 |
| 12 | 2,672 | 279 | 84 | 1.80 | 1.45 | 1.28 |
| 14 | 6,783 | 678 | 174 | 1.77 | 1.47 | 1.31 |
| 16 | 17,270 | 1,683 | 364 | 1.74 | 1.48 | 1.32 |
| 18 | 41,558 | 4,102 | 751 | 1.72 | 1.49 | 1.34 |
| 20 | 91,493 | 9,905 | 1,318 | 1.69 | 1.50 | 1.34 |
| 22 | 175,921 | 22,955 | 2,548 | 1.66 | 1.50 | 1.34 |
| 24 | 290,082 | 53,039 | 5,733 | 1.62 | 1.50 | 1.36 |
| 26 | 395,355 | 110,372 | 10,080 | 1.58 | 1.50 | 1.35 |
| 28 | 463,234 | 202,565 | 22,055 | 1.53 | 1.49 | 1.36 |

> [!tip] Bổ sung — đọc bảng
> - Ở mọi độ sâu, $h_2$ tốt hơn $h_1$, và cả hai tốt hơn BFS nhiều bậc độ lớn: ở $d = 28$, A*($h_2$) sinh ít hơn BFS khoảng 21 lần và ít hơn A*($h_1$) khoảng 9 lần.
> - $b^*$ gần như không đổi trong mỗi cột A* (khoảng 1.5 với $h_1$, 1.3 với $h_2$), đúng như slide 5 nói, trong khi số node tăng theo hàm mũ của $d$.
> - Tính lại $b^*$ từ $N$ trung bình cho giá trị hơi khác (với $d = 16$, $N = 364$ cho 1.33 thay vì 1.32) vì bảng lấy trung bình $b^*$ của từng trường hợp chứ không tính từ $N$ trung bình.

## 3. Dominance (tính trội)

$h_2$ **trội hơn (dominates)** $h_1$ nếu $h_2(n) \ge h_1(n)$ với mọi $n$ (S7). Khi đó **A\* dùng $h_2$ không bao giờ mở rộng nhiều node hơn A\* dùng $h_1$** (S7). Lập luận, với $h_1$ và $h_2$ consistent:

1. Với consistent heuristic, A* chắc chắn mở rộng mọi node có $f(n) < C^\ast$, tức $h(n) < C^\ast - g(n)$ (Bài 1.2).
2. Nếu một node chắc chắn được mở rộng với $h_2$, thì $h_1(n) \le h_2(n) < C^\ast - g(n)$, nên nó cũng chắc chắn được mở rộng với $h_1$.
3. $h_1$ có thể khiến thêm những node khác được mở rộng.

Vì vậy heuristic có **giá trị cao hơn thì hữu ích hơn**, miễn là nó **consistent** (hoặc ít nhất admissible) và **không quá tốn thời gian tính** (S7). Với 8-puzzle, $h_2$ trội hơn $h_1$: một ô đặt sai vị trí có khoảng cách Manhattan ít nhất là 1.

> [!question]- Tự kiểm tra — chất lượng và tính trội
> - A\* tìm được lời giải ở độ sâu 5 sau khi sinh 52 nút. $b^* \approx 1.92$ nghĩa là gì? *Một cây đều độ sâu 5 với hệ số phân nhánh 1,92 sẽ có 53 nút; $b^*$ càng gần 1, heuristic càng tốt (S4).*
> - Khi nào $h_2$ trội hơn $h_1$, và vì sao điều đó có ích? *Khi $h_2(n) \ge h_1(n)$ với mọi n (cả hai chấp nhận được); với heuristic nhất quán, A\* dùng $h_2$ không bao giờ mở rộng nhiều nút hơn (S7).*
> - Vì sao heuristic hoàn hảo $h = h^*$ không phải lúc nào cũng đáng dùng? *Tính nó có thể khó như chính việc giải bài toán.*

## 4. Tạo ra heuristic

### 4.1 Relaxed problem (bài toán nới lỏng)

Một **relaxed problem** có ít ràng buộc hơn đối với các hành động (S8). Đồ thị state space của nó là **đồ thị cha (supergraph)** của đồ thị ban đầu: mọi hành động gốc vẫn còn, và có thêm các đường tắt mới. Do đó:

> Chi phí của lời giải tối ưu cho relaxed problem là một heuristic admissible — thực ra là **consistent** — cho bài toán gốc (S8).

**Nới lỏng 8-puzzle** (S9). Luật thật: *một ô có thể di chuyển từ ô vuông A sang ô vuông B nếu A kề B theo chiều ngang hoặc dọc **và** B trống.* Bỏ một hoặc cả hai điều kiện cho ra:

| Luật đã nới lỏng | Chi phí tối ưu của relaxed problem |
| --- | --- |
| Một ô có thể di chuyển từ A sang B nếu A kề B | $h_2$, khoảng cách Manhattan |
| Một ô có thể di chuyển từ A sang B nếu B trống | (heuristic của Gaschnig; slide không nêu tên) |
| Một ô có thể di chuyển từ A sang B | $h_1$, số ô sai vị trí |

Yêu cầu (S10):

- relaxed problem phải giải được **về cơ bản không cần tìm kiếm** — ví dụ 8-puzzle đã nới lỏng tách thành **tám bài toán con độc lập, mỗi ô một bài**;
- nếu bản thân relaxed problem khó, giá trị heuristic của nó sẽ tốn kém để tính.

> [!note] Bổ sung — vì sao chi phí của relaxed problem admissible và consistent
> *Admissible:* lời giải tối ưu của bài toán gốc cũng là lời giải của relaxed problem (mọi hành động của nó vẫn được phép), nên tối ưu của relaxed problem không thể lớn hơn. *Consistent:* chi phí tối ưu của relaxed problem là một khoảng cách chính xác trên supergraph, và khoảng cách chính xác thỏa bất đẳng thức tam giác $h(n) \le c(n, a, n') + h(n')$ vì hành động gốc $a$ là một cạnh của supergraph.

### 4.2 Composite heuristic (heuristic tổng hợp)

Cho các admissible heuristic $h_1, \dots, h_m$, không cái nào rõ ràng tốt hơn các cái khác, ta lấy giá trị lớn nhất (S11):

$$
h(n) = \max\{h_1(n), h_2(n), \dots, h_m(n)\}
$$

- $h$ là **admissible** và **trội hơn** mọi thành phần; nếu mọi $h_i$ đều consistent thì $h$ cũng consistent (S11).
- Nhược điểm: tốn thời gian tính hơn. Các cách thay thế: chọn ngẫu nhiên một heuristic cho mỗi lần đánh giá, hoặc dùng mô hình machine learning để dự đoán heuristic nào sẽ tốt nhất. Những cách này có thể tạo ra heuristic **không consistent** nhưng trong thực tế thường giải bài toán nhanh hơn (S11).

### 4.3 Heuristic từ bài toán con: pattern database

Chi phí lời giải của một **bài toán con (subproblem)** là cận dưới của chi phí toàn bộ bài toán, nên nó admissible — và trong một số trường hợp chính xác hơn khoảng cách Manhattan (S12). Bài toán con ở slide 12: đưa các ô 1, 2, 3, 4 và ô trống về vị trí đích, không quan tâm các ô khác (ký hiệu `*`) nằm ở đâu.

**Pattern database (PDB)** lưu chi phí lời giải chính xác của **mọi** trường hợp bài toán con (S13):

- với pattern 1-2-3-4 + ô trống có $9 \times 8 \times 7 \times 6 \times 5 = 15{,}120$ pattern — mọi cách sắp xếp bốn ô và ô trống;
- cơ sở dữ liệu được xây dựng bằng cách tìm kiếm **ngược từ goal** và ghi lại chi phí của mỗi pattern mới gặp;
- chi phí xây dựng được **khấu hao (amortized)** qua nhiều lần giải bài toán sau này, nên PDB đáng giá khi cần giải nhiều bài toán;
- trong khi tìm kiếm, $h(n)$ là một **phép tra bảng** theo pattern của $n$.

> [!example] Bổ sung — ví dụ slide 12 bằng số
> Xây dựng PDB này bằng breadth-first search từ goal (Mục 6) cho đúng 15,120 pattern. Với trạng thái đầu `7 2 4 / 5 _ 6 / 8 3 1`, giá trị PDB là **18**, trong khi khoảng cách Manhattan của các ô 1–4 chỉ là 8 — chi phí bài toán con nắm bắt được tương tác giữa các ô mà khoảng cách Manhattan bỏ qua. (Chi phí thật của toàn bộ puzzle là 26.)

Slide liệt kê các công trình gốc (S14): Culberson và Schaeffer, "Pattern databases", *Computational Intelligence* 14(3), 1998; Korf và Felner, "Disjoint pattern database heuristics", *Artificial Intelligence* 134(1–2), 2002; Felner, Korf và Hanan, "Additive pattern database heuristics", *JAIR* 22, 2004.

**PDB truyền thống** (S15) được kết hợp bằng cách lấy **giá trị lớn nhất**; mỗi cơ sở dữ liệu thêm vào mang lại lợi ích giảm dần và tốn thêm bộ nhớ và tính toán. Trong ví dụ 15-puzzle ở slide 15, cần 31 bước để giải các ô đỏ và 22 bước cho các ô xanh, nên heuristic là $\max(31, 22) = 31$.

**Disjoint PDB** (S16–S17): nếu không ô nào thuộc nhiều hơn một pattern, ta chỉ ghi **số bước di chuyển của chính các ô thuộc pattern** (không phải tổng chi phí giải bài toán con). Khi đó giá trị của các pattern khác nhau có thể **cộng lại** và tổng vẫn là cận dưới. Trong ví dụ slide 17, 20 bước của ô đỏ cộng 25 bước của ô xanh cho $20 + 25 = 45$.

> [!note] Bổ sung — vì sao PDB truyền thống dùng max, disjoint dùng tổng
> Giá trị PDB truyền thống đếm *mọi* bước đi, kể cả bước đi của các ô thuộc pattern khác, nên hai giá trị có thể đếm cùng một bước hai lần; cộng chúng lại có thể ước lượng quá cao, và chỉ lấy max mới an toàn. Disjoint PDB đếm mỗi bước đi cho đúng một pattern (pattern của ô di chuyển), nên tổng không bao giờ đếm trùng.

**Quy mô** (S18): hai disjoint PDB cho 15-puzzle chứa 58 triệu và 519 triệu mục. Với IDA*, chúng nhanh hơn khoảng **2,000 lần** so với khoảng cách Manhattan và giải tối ưu 15-puzzle trong **30 ms**. Với 24-puzzle, 4 cơ sở dữ liệu mỗi cái 128 triệu mục cho tốc độ nhanh hơn khoảng **12 triệu lần**; IDA* giải các trường hợp ngẫu nhiên trong khoảng **2 ngày**, so với ước tính **65,000 năm** nếu chỉ dùng khoảng cách Manhattan.

> [!question]- Tự kiểm tra — nghĩ ra heuristic
> - Cách nới lỏng nào của 8-puzzle cho $h_1$ và $h_2$? *Một ô được chuyển tới bất kỳ đâu → số ô sai chỗ ($h_1$); một ô được chuyển sang ô kề bất kỳ, kể cả ô đã có ô khác → khoảng cách Manhattan ($h_2$) (S8–S10).*
> - Vì sao chi phí của bài toán nới lỏng là chấp nhận được? *Bài toán nới lỏng giữ nguyên các trạng thái và thêm hành động, nên chi phí tối ưu của nó không thể vượt chi phí tối ưu thật.*
> - Kết hợp nhiều heuristic chấp nhận được thế nào? *Lấy max; chỉ các cơ sở dữ liệu mẫu rời nhau mới được cộng (S11–S18).*

## 5. Học cách tìm kiếm tốt hơn và học heuristic

**Học ở mức meta (metalevel learning)** (S19–S20). Một agent có thể học cách tìm kiếm tốt hơn. Trong **metalevel state space**, mỗi trạng thái là trạng thái bên trong của một chương trình tìm kiếm — search tree hiện tại của nó — và mỗi hành động là một bước tính toán làm thay đổi nó, ví dụ mở rộng một lá. Slide 20 cho thấy một đường đi ở mức meta trên Romania, trong đó việc mở rộng Fagaras hóa ra không có ích; các bài toán khó hơn có nhiều bước đi sai như vậy hơn. Một thuật toán học ở mức meta dùng những kinh nghiệm này để tránh các cây con không hứa hẹn — đây là **reinforcement learning** (S20).

**Học heuristic từ kinh nghiệm** (S21). Kinh nghiệm nghĩa là giải rất nhiều trường hợp của một bài toán (ví dụ nhiều 8-puzzle). Mỗi lời giải tối ưu cung cấp các ví dụ huấn luyện: với mỗi trạng thái trên đường đi lời giải, chi phí thật đến goal của nó. Một thuật toán học — neural network, decision tree, inductive learning, … — sau đó học $h(n)$ từ các ví dụ này.

> [!note] Bổ sung — heuristic học được và tính admissible
> Một $h$ học được xấp xỉ $h^*$ và có thể ước lượng quá cao ở một số trạng thái, nên A* dùng nó không đảm bảo tối ưu; nó đánh đổi tính tối ưu lấy tốc độ, giống weighted A*. Việc học thường dùng các **đặc trưng (feature)** của trạng thái (ví dụ số ô đặt sai vị trí, hoặc số cặp ô kề nhau nhưng không kề nhau trong trạng thái đích) thay vì trạng thái thô.

## 6. Bổ sung — effective branching factor và một pattern database bằng Python

```python
from collections import deque


def effective_branching_factor(n_generated, depth, tol=1e-6):
    """Solve N + 1 = 1 + b + b^2 + ... + b^d for b (slide 4) by bisection."""
    total = lambda b: sum(b ** i for i in range(depth + 1))
    lo, hi = 1.0, float(n_generated)
    while hi - lo > tol:
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if total(mid) < n_generated + 1 else (lo, mid)
    return (lo + hi) / 2


print(f"N=52, d=5 -> b* = {effective_branching_factor(52, 5):.2f}")
print(f"N=364, d=16 -> b* = {effective_branching_factor(364, 16):.2f}")      # slide 6, A*(h2)
print(f"N=1683, d=16 -> b* = {effective_branching_factor(1683, 16):.2f}")    # slide 6, A*(h1)

# Pattern database for tiles 1-4 and the blank (slides 12-13). Board squares 0..8, row by row.
GOAL = (0, 1, 2, 3, 4, 5, 6, 7, 8)          # 0 = blank: "_ 1 2 / 3 4 5 / 6 7 8"
START = (7, 2, 4, 5, 0, 6, 8, 3, 1)         # "7 2 4 / 5 _ 6 / 8 3 1"
PATTERN = (0, 1, 2, 3, 4)                   # the blank and tiles 1-4; others are "*"


def abstract(board):
    """Positions of the blank and tiles 1-4: one of 9*8*7*6*5 patterns."""
    return tuple(board.index(t) for t in PATTERN)


def moves(pattern):
    """Slide the blank to an adjacent square; a pattern tile there moves into the blank."""
    blank = pattern[0]
    r, c = divmod(blank, 3)
    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        if 0 <= r + dr < 3 and 0 <= c + dc < 3:
            target = (r + dr) * 3 + c + dc
            yield tuple(blank if p == target else (target if i == 0 else p)
                        for i, p in enumerate(pattern))


def build_pdb():
    """Breadth-first search backwards from the goal pattern; moves are reversible."""
    start = abstract(GOAL)
    cost, queue = {start: 0}, deque([start])
    while queue:
        p = queue.popleft()
        for q in moves(p):
            if q not in cost:
                cost[q] = cost[p] + 1
                queue.append(q)
    return cost


pdb = build_pdb()
manhattan_1_to_4 = sum(abs(START.index(t) // 3 - GOAL.index(t) // 3) + abs(START.index(t) % 3 - GOAL.index(t) % 3)
                       for t in (1, 2, 3, 4))
print("patterns:", len(pdb), "| PDB value:", pdb[abstract(START)], "| Manhattan of tiles 1-4:", manhattan_1_to_4)
# N=52, d=5 -> b* = 1.92
# N=364, d=16 -> b* = 1.33
# N=1683, d=16 -> b* = 1.48
# patterns: 15120 | PDB value: 18 | Manhattan of tiles 1-4: 8
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Tính $h_1$ (số ô sai chỗ) và $h_2$ (khoảng cách Manhattan)** cho một bàn 8-puzzle (S2–S3).
> - **Hệ số phân nhánh hiệu dụng**: phương trình $N + 1 = \sum_{i=0}^{d} (b^*)^i$ và ý nghĩa (S4–S6).
> - **Tính trội**: định nghĩa, và vì sao heuristic nhất quán trội hơn không mở rộng nhiều nút hơn (S7).
> - **Bài toán nới lỏng**: cách nới lỏng nào cho heuristic nào; vì sao chi phí nới lỏng là chấp nhận được và nhất quán (S8–S10).
> - **Heuristic kết hợp** bằng max; **cơ sở dữ liệu mẫu truyền thống và rời nhau** (max và tổng) (S11–S18).
> - **Học heuristic** từ kinh nghiệm, và vì sao heuristic học được thường không chấp nhận được (S19–S21).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Heuristic lớn hơn không tự động tốt hơn.** Nó phải giữ được tính admissible (để tối ưu), và phải đủ rẻ để tính; một $h = h^*$ hoàn hảo là vô dụng nếu tính nó khó ngang việc giải bài toán.
- **Dominance xét từng điểm.** $h_2$ trội hơn $h_1$ chỉ khi $h_2(n) \ge h_1(n)$ với **mọi** $n$; lớn hơn trung bình là chưa đủ.
- **Nới lỏng ≠ đơn giản hóa trạng thái.** Relaxed problem giữ nguyên các trạng thái nhưng **thêm** hành động; chi phí tối ưu của nó là cận dưới.
- **Max và tổng.** PDB truyền thống (và mọi admissible heuristic) được kết hợp bằng $\max$; chỉ **disjoint** PDB mới được cộng.
- **$b^*$ gần 1 là tốt**; BFS trên 8-puzzle có $b^* \approx 1.5$–2, A*($h_2$) khoảng 1.3 — chênh lệch nhỏ về $b^*$ trở thành chênh lệch khổng lồ về số node ở độ sâu 28.
- **Heuristic học được** thường không admissible.

## Tóm tắt

- Chất lượng heuristic được đo bằng effective branching factor $b^*$, định nghĩa bởi $N + 1 = \sum_{i=0}^{d} (b^*)^i$; heuristic tốt có $b^*$ gần 1.
- Nếu $h_2 \ge h_1$ ở mọi nơi (dominance) và cả hai consistent, A* dùng $h_2$ không bao giờ mở rộng nhiều node hơn.
- Admissible, consistent heuristic đến từ chi phí tối ưu của **relaxed problem** (8-puzzle: số ô sai vị trí, khoảng cách Manhattan) và từ **bài toán con** lưu trong **pattern database**.
- Kết hợp các admissible heuristic bằng $\max$; disjoint PDB có thể cộng lại. PDB giúp tăng tốc hàng nghìn đến hàng triệu lần trên 15- và 24-puzzle.
- Agent có thể học chiến lược tìm kiếm tốt hơn (reinforcement learning ở mức meta) và học $h$ từ các bài toán đã giải.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **misplaced tiles h₁** (số ô sai chỗ) | số ô không nằm ở vị trí đích |
| **Manhattan distance h₂** (khoảng cách Manhattan) | tổng khoảng cách ngang cộng dọc của các ô tới vị trí đích |
| **effective branching factor b\*** (hệ số phân nhánh hiệu dụng) | hệ số phân nhánh của một cây đều có cùng số nút như A\* đã sinh |
| **dominance** (tính trội) | h₂ ≥ h₁ tại mọi nút |
| **relaxed problem** (bài toán nới lỏng) | cùng bài toán nhưng ít ràng buộc hơn về hành động |
| **composite heuristic** (heuristic kết hợp) | max của nhiều heuristic chấp nhận được |
| **pattern database (PDB)** (cơ sở dữ liệu mẫu) | bảng lưu sẵn chi phí chính xác của một bài toán con (chỉ một số ô) |
| **disjoint PDBs** (PDB rời nhau) | các PDB trên những tập ô tách biệt, chi phí cộng được |

## Câu hỏi ôn tập

1. Định nghĩa effective branching factor. Nếu A* sinh 52 node cho một lời giải ở độ sâu 5, vì sao $b^* \approx 1.92$?
2. Dùng bảng ở slide 6, so sánh A*($h_1$) và A*($h_2$) ở $d = 24$. Chênh lệch về $b^*$ có ý nghĩa gì?
3. Định nghĩa dominance và giải thích vì sao A* với một consistent heuristic trội hơn không bao giờ mở rộng nhiều node hơn.
4. Relaxed problem là gì? Suy ra $h_1$ và $h_2$ cho 8-puzzle bằng cách nới lỏng luật di chuyển.
5. Vì sao relaxed problem phải giải được về cơ bản không cần tìm kiếm?
6. $\max(h_1, h_2)$ có admissible không? $h_1 + h_2$ có admissible với 8-puzzle không?
7. PDB cho các ô 1–4 cộng ô trống chứa bao nhiêu pattern, và được xây dựng thế nào?
8. Vì sao có thể cộng giá trị của disjoint PDB còn giá trị PDB truyền thống thì không?
9. Metalevel state space là gì, và loại học nào cải thiện việc tìm kiếm trong đó?
10. Vì sao heuristic học từ các bài toán đã giải thường không admissible?

> [!question]- Đáp án ngắn
> 1. Branching factor của một cây đều độ sâu $d$ có $N + 1$ node; $1 + b + \dots + b^5 = 53$ cho $b \approx 1.92$.
> 2. 53,039 so với 5,733 node; $b^*$ 1.50 so với 1.36 — $h_2$ cắt tỉa nhiều hơn ở mọi mức, và khoảng cách tăng theo hàm mũ của độ sâu.
> 3. $h_2(n) \ge h_1(n)$ với mọi $n$. Mọi node chắc chắn được mở rộng với $h_2$ thỏa $h_1(n) \le h_2(n) < C^\ast - g(n)$, nên cũng chắc chắn được mở rộng với $h_1$.
> 4. Bài toán có ít ràng buộc hành động hơn. "Di chuyển tới ô kề bất kỳ" cho khoảng cách Manhattan ($h_2$); "di chuyển đến bất cứ đâu" cho số ô sai vị trí ($h_1$).
> 5. Nếu không, việc tính $h(n)$ tại mỗi node tự nó sẽ là một quá trình tìm kiếm tốn kém.
> 6. Có, giá trị lớn nhất của các admissible heuristic là admissible (ở đây nó bằng $h_2$). Không: $h_1 + h_2$ có thể vượt $h^*$, ví dụ trạng thái cách goal một bước có $h_1 + h_2 = 2 > 1$.
> 7. $9 \times 8 \times 7 \times 6 \times 5 = 15{,}120$; bằng cách tìm kiếm ngược từ pattern goal và ghi lại chi phí của mỗi pattern gặp được.
> 8. Disjoint PDB chỉ đếm bước đi của chính các ô thuộc nó, nên không bước đi nào bị đếm hai lần; giá trị PDB truyền thống gồm cả bước đi của ô khác và có thể chồng lấn.
> 9. Trạng thái là trạng thái bên trong của chương trình tìm kiếm (search tree của nó), hành động là các bước tính toán; reinforcement learning dạy cho biết lần mở rộng nào đáng làm.
> 10. Mô hình xấp xỉ $h^*$ từ dữ liệu và có thể ước lượng quá cao ở một số trạng thái.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture1-P4-Heuristic Functions (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 3, §3.6 "Heuristic Functions". Bảng và các ví dụ trên slide bám theo mục này (nhận xét; slide không ghi rõ).
- Các công trình về pattern database như liệt kê ở slide 14 (Culberson & Schaeffer 1998; Korf & Felner 2002; Felner, Korf & Hanan 2004). Slide 15 và 17 ghi nguồn hình là "CSE473 course".

Bài trước: [[vi/Library/artificial-intelligence/local-search|Bài 1.3]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
