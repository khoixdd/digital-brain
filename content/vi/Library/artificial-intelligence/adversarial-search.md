---
title: "Bài 2.1 — Tìm kiếm đối kháng: Minimax và cắt tỉa Alpha-Beta (Adversarial Search)"
note_id: artificial-intelligence-adversarial-search
lang: vi
type: article
order: 21
sources:
  - Lecture2-P1-Minimax (local teaching source) (slides 1–51)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 5 (§5.1–5.3, §5.5)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: e13eb9e43aca
tags:
  - artificial-intelligence
  - adversarial-search
  - games
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture2-P1-Minimax (local teaching source)`. **(S12)** = slide 12. Slide 14 (tổng quan AlphaGo) là một hình và chỉ được nêu tên.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] (phát biểu bài toán, search tree) và [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] (DFS, evaluation function, $b$ và $m$).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Trong các bài toán tìm kiếm cho tới giờ, agent ở một mình: thế giới chỉ thay đổi khi agent hành động. Trong một trò chơi như cờ vua hay cờ ca-rô, một **đối thủ** cũng đi, và tìm cách làm bạn thua. Agent không thể lập một đường đi cố định; nó phải lập một chiến lược đúng với mọi nước đi của đối thủ. Bài này phát biểu trò chơi thành bài toán tìm kiếm, tính nước đi tốt nhất bằng **minimax** (giả định đối thủ chơi hoàn hảo), tăng tốc bằng **cắt tỉa alpha-beta** mà không đổi đáp án, xử lý giới hạn thời gian thực bằng **hàm đánh giá** và điểm cắt, và mở rộng ý tưởng cho trò chơi có xúc xắc bằng **expectimax**. Tính tay giá trị minimax và các nhánh bị cắt alpha-beta trên một cây nhỏ là câu hỏi thi kinh điển.

Đến đây Phần I chỉ có một agent. Ở tuần 3, đề cương chuyển sang **adversarial search** (tìm kiếm đối kháng) — môi trường có đối thủ mà ta không kiểm soát được nước đi (đề cương §5, chuẩn đầu ra G2.1–G2.2). Bài giảng gồm (S2): trò chơi hai người có tổng bằng không, quyết định tối ưu với **minimax**, **cắt tỉa alpha-beta**, tìm kiếm heuristic (giới hạn độ sâu) với **evaluation function**, và **trò chơi ngẫu nhiên** với **expectimax**. Monte-Carlo tree search được học ở Bài 2.2.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phát biểu một trò chơi với $S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL và UTILITY;
- tính giá trị minimax trên một game tree và chỉ ra nước đi tốt nhất của MAX và MIN;
- chạy tay cắt tỉa alpha-beta, theo dõi $\alpha$ và $\beta$, và xác định các nhánh bị cắt;
- giải thích move ordering, evaluation function, cutoff test, quiescence search và horizon effect;
- tính giá trị expectimax và giải thích khi nào có thể cắt tỉa trong expectimax.

**Lộ trình.**

1. Trò chơi hai người tổng bằng không và cách phát biểu (§1).
2. Minimax (§2).
3. Cắt tỉa alpha-beta và thứ tự nước đi (§3).
4. Quyết định thời gian thực không hoàn hảo: hàm đánh giá, điểm cắt, quiescence, hiệu ứng đường chân trời (§4).
5. Trò chơi ngẫu nhiên: expectimax (§5).
6. Code Python (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] (cây tìm kiếm, DFS). Ở §5 bạn cần giá trị kỳ vọng (trung bình có trọng số theo xác suất).

## 1. Trò chơi hai người có tổng bằng không (two-player zero-sum games)

### 1.1 Trò chơi trong AI

Lý thuyết trò chơi xem mọi môi trường đa agent là một **trò chơi**: ảnh hưởng của mỗi agent lên các agent khác là đáng kể, dù chúng hợp tác hay cạnh tranh, nên mỗi agent phải xét hành động của các agent khác và cách chúng ảnh hưởng đến lợi ích của chính mình (S4).

Những trò chơi được nghiên cứu nhiều nhất trong AI là (S5):

- **tất định (deterministic)**, **quan sát được đầy đủ** (thông tin hoàn hảo — perfect information);
- **hai người chơi**, **lần lượt đi**;
- **tổng bằng không (zero-sum)** — điều tốt cho người này thì tệ đúng bằng như vậy cho người kia; không có kết cục "cùng thắng".

Thuật ngữ thay đổi đôi chút: **action → move** (nước đi), **state → position** (thế cờ) (S5).

Hai người chơi là **MAX** và **MIN**; MAX đi trước, họ đi luân phiên cho đến khi trò chơi kết thúc, rồi người thắng được cộng điểm và người thua bị phạt. Cả hai đều **hợp lý (rational)**, tối đa hóa utility của mình (S6). Oẳn tù tì là zero-sum; Tetris thì không (S6).

### 1.2 Phát biểu trò chơi

(S7)

| Thành phần | Ý nghĩa |
| --- | --- |
| $S_0$ | trạng thái đầu — trò chơi được thiết lập thế nào |
| TO-MOVE$(s)$ | người chơi đến lượt đi ở trạng thái $s$ |
| ACTIONS$(s)$ | tập các nước đi hợp lệ ở $s$ |
| RESULT$(s, a)$ | transition model: trạng thái sau nước đi $a$ ở $s$ |
| IS-TERMINAL$(s)$ | terminal test: đúng khi trò chơi kết thúc (**trạng thái kết thúc**) |
| UTILITY$(s, p)$ | giá trị số cuối cùng cho người chơi $p$ ở trạng thái kết thúc $s$ — cờ vua: thắng $+1$, thua $-1$, hòa $0$; backgammon: $[0, 192]$ |

$S_0$, ACTIONS và RESULT định nghĩa **đồ thị state space**. **Game tree đầy đủ** là một search tree đi theo mọi chuỗi nước đi đến trạng thái kết thúc; nó có thể vô hạn nếu state space không bị chặn hoặc các thế cờ có thể lặp lại mãi (S8).

**Tic-tac-toe** (cờ ca-rô 3×3) (S9): MAX dùng game tree để chọn nước đi. Có ít hơn $9! = 362{,}880$ node kết thúc, với chỉ **5,478 trạng thái phân biệt**.

### 1.3 Các chương trình chơi game nổi tiếng

| Trò chơi | Độ phức tạp (như trên slide) | Cột mốc |
| --- | --- | --- |
| Cờ đam (checkers) (S10) | khoảng $10^{18}$ node — "100k năm" với $10^6$ thế cờ/giây | **Chinook** (1989–2007): chương trình đầu tiên giành danh hiệu vô địch thế giới trước con người. 1990: thắng 2 ván trước nhà vô địch thế giới Tinsley (kết quả 2–4, 33 ván hòa); 1994: 6 ván hòa. Chạy trên PC thông thường, dùng alpha-beta search cùng cơ sở dữ liệu **39 nghìn tỷ thế cờ tàn** |
| Cờ vua (S11–S12) | $b \approx 35$, $d \approx 100$, khoảng $10^{154}$ node | **Deep Blue** thắng Kasparov (11/5/1997) trong trận 6 ván: Kasparov thắng 1, Deep Blue thắng 2, hòa 3. 30 bộ xử lý IBM RS/6000 chạy alpha-beta; tới 30 tỷ thế cờ mỗi nước, độ sâu trung bình 14 (tới 40 ply); evaluation function với 8,000 đặc trưng, khoảng 4,000 thế khai cuộc, 700,000 ván của các đại kiện tướng |
| Cờ vây (S13) | bàn cờ $19 \times 19$, $b \approx 361$, độ sâu trung bình $\approx 200$, khoảng $10^{174}$ cấu hình bàn cờ | **AlphaGo** (2016) thắng kỳ thủ chuyên nghiệp 9-dan Lee Sedol 4–1, kết hợp machine learning với Monte-Carlo search được dẫn dắt bởi **value network** và **policy network** sâu, huấn luyện từ ván của người và tự chơi (self-play) |

Các nhận xét khác trên slide: ngay cả với 200 triệu thế cờ/giây, Deep Blue cũng cần $10^{100}$ năm để đánh giá mọi ván cờ vua, trong khi vũ trụ chỉ khoảng $10^{10}$ năm tuổi (S12); ngày nay, các cải tiến thuật toán giúp chương trình chạy trên PC thông thường vô địch các giải cờ vua máy tính, và các heuristic cắt tỉa giảm effective branching factor xuống dưới 3 (S12); trong tương lai, trọng tâm là để máy tính **học** cách chơi thay vì được chỉ bảo cách chơi (S11).

> [!note] Bổ sung — kiểm tra bậc độ lớn
> $35^{100} = 10^{100 \log_{10} 35} \approx 10^{154.4}$, khớp với slide 11. Với cờ đam, $10^{18}$ node với $10^6$ node mỗi giây là $10^{12}$ giây, khoảng 32,000 năm — cùng bậc độ lớn với "100k năm" trên slide. Kết luận vẫn đúng: tìm kiếm vét cạn là vô vọng.

## 2. Quyết định tối ưu: thuật toán minimax

### 2.1 Giá trị minimax

Giả sử cả hai người chơi đều chơi **tối ưu** từ mọi trạng thái đến cuối trò chơi (S16). **Giá trị minimax** của một trạng thái là utility (đối với MAX) của việc ở trạng thái đó:

$$
\text{MINIMAX}(s) =
\begin{cases}
\text{UTILITY}(s, \text{MAX}) & \text{if IS-TERMINAL}(s) \\
\max_{a \in \text{ACTIONS}(s)} \text{MINIMAX}(\text{RESULT}(s, a)) & \text{if TO-MOVE}(s) = \text{MAX} \\
\min_{a \in \text{ACTIONS}(s)} \text{MINIMAX}(\text{RESULT}(s, a)) & \text{if TO-MOVE}(s) = \text{MIN}
\end{cases}
$$

MAX thích đi đến trạng thái có giá trị lớn nhất; MIN thích giá trị nhỏ nhất (S16). Thuật toán đệ quy xuống tận các lá và **đưa ngược (back up)** các giá trị lên khi đệ quy quay về (S18).

**Ví dụ hai ply** (S17, S19): MAX ở gốc A; các node MIN là B, C, D; lá của B: 3, 12, 8; C: 2, 4, 6; D: 14, 5, 2. Khi đó $B = 3$, $C = 2$, $D = 2$, và $A = \max(3, 2, 2) = 3$. Nước đi tốt nhất của MAX là $a_1$ (đến B); nước đáp tốt nhất của MIN tại đó là $b_1$ (lá 3).

```text
function MINIMAX-SEARCH(game, state) returns an action
  player ← game.TO-MOVE(state)
  value, move ← MAX-VALUE(game, state)
  return move

function MAX-VALUE(game, state) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← –∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MIN-VALUE(game, game.RESULT(state, a))
    if v2 > v then
      v, move ← v2, a
  return v, move

function MIN-VALUE(game, state) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← +∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MAX-VALUE(game, game.RESULT(state, a))
    if v2 < v then
      v, move ← v2, a
  return v, move
```

(S20)

**Nếu MIN không chơi tối ưu thì sao?** (S21) MAX vẫn làm tốt ít nhất bằng khi gặp đối thủ tối ưu. Nhưng nước đi tối ưu không phải lúc nào cũng tốt nhất trước một đối thủ không tối ưu: nếu chơi tối ưu dẫn đến hòa, MAX có thể chọn một nước mạo hiểm mà sau đó MIN có 10 nước đáp trông có vẻ hợp lý, 9 nước dẫn đến MIN thua và một nước dẫn đến MAX thua — nếu MIN không tìm ra nước đúng, MAX nhiều khả năng thắng.

**Đánh giá** (S22) — minimax là một quá trình khám phá theo chiều sâu toàn bộ game tree:

| Tiêu chí | Minimax |
| --- | --- |
| Complete? | Có, nếu cây hữu hạn |
| Optimal? | Có, khi gặp đối thủ tối ưu |
| Thời gian | $O(b^m)$ — không khả thi với trò chơi thực tế |
| Không gian | $O(bm)$ (theo chiều sâu) |

### 2.2 Trò chơi nhiều người

Khi có hơn hai người chơi, UTILITY trả về một **vector** utility, mỗi người một thành phần, và mỗi người chọn node con tốt nhất theo **thành phần của chính mình** (S23). Trong cây ba người chơi ở slide 23 (người chơi A, B, C), các lá là $(1,2,6), (4,2,3), (6,1,2), (7,4,1), (5,1,1), (0,5,2), (7,7,1), (5,4,5)$:

- C (thành phần thứ ba) chọn $(1,2,6)$, $(6,1,2)$, $(0,5,2)$, $(5,4,5)$;
- B (thành phần thứ hai) chọn $(1,2,6)$ và $(0,5,2)$;
- A (thành phần thứ nhất) chọn $(1,2,6)$ — nước đi tốt nhất ở gốc là sang trái.

Trò chơi nhiều người thường có **liên minh**, được lập ra rồi phá vỡ: nếu A và B yếu còn C mạnh, A và B có thể liên minh chống C; khi C đã yếu, A hoặc B có thể phá vỡ thỏa thuận (S24). Nếu trò chơi không phải zero-sum, sự hợp tác có thể xảy ra ngay cả với hai người chơi (S24).

### 2.3 Bài tập: Quiz 01 — minimax (S25)

Cây luân phiên MAX (gốc), MIN, MAX, MIN, rồi 27 lá. Nhóm theo node MIN cha (mức 4), từ trái sang phải:

| MIN mức 2 | MAX mức 3 | Các node MIN mức 4 (lá) |
| --- | --- | --- |
| trái | M1 | (4, 3, 5), (2, 1) |
| trái | M2 | (4, 2, 3) |
| trái | M3 | (5, 4), (7), (3, 2) |
| phải | M4 | (1, 4, 0) |
| phải | M5 | (5, 3), (0) |
| phải | M6 | (2, 7, 4), (3, 6), (5, 3, 1) |

Tính mọi giá trị minimax. MAX và MIN nên chọn node nào?

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - MIN mức 4: M1 → 3, 1; M2 → 2; M3 → 4, 7, 2; M4 → 0; M5 → 3, 0; M6 → 2, 3, 1.
> - MAX mức 3: M1 = 3, M2 = 2, M3 = 7, M4 = 0, M5 = 3, M6 = 3.
> - MIN mức 2: trái = $\min(3, 2, 7) = 2$; phải = $\min(0, 3, 3) = 0$.
> - Gốc MAX = $\max(2, 0) = $ **2**.
>
> MAX chọn node MIN **bên trái**; tại đó MIN chọn **M2** (giá trị 2), mà nước đáp duy nhất dẫn đến node MIN có các lá 4, 2, 3, nơi MIN chọn lá **2**. Đã kiểm tra bằng code Python ở Mục 6.

> [!question]- Tự kiểm tra — minimax
> - Nêu sáu thành phần của phát biểu một trò chơi. *$S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL, UTILITY (S7–S9).*
> - Gốc MAX có ba con MIN với các lá (3, 12, 8), (2, 4, 6) và (14, 5, 2). Giá trị minimax là bao nhiêu, MAX chọn nước nào? *Giá trị MIN là 3, 2, 2; giá trị gốc 3; MAX chọn nước đầu tiên (S16–S22).*
> - Độ phức tạp thời gian và không gian của minimax là gì? *Thời gian $O(b^m)$, không gian $O(bm)$ (theo chiều sâu).*

## 3. Cắt tỉa alpha-beta (alpha-beta pruning)

### 3.1 Ý tưởng

Cắt tỉa alpha-beta loại bỏ các nhánh của game tree **không thể ảnh hưởng đến quyết định cuối cùng**; trong trường hợp xấu nhất nó vẫn tốt bằng minimax (S26). Nếu một người chơi, khi định đi đến node $n$, đã có lựa chọn tốt hơn ở cùng mức (node $m'$) hoặc ở bất kỳ đâu cao hơn trên đường đi (node $m$), thì người đó sẽ không bao giờ đi đến $n$, nên không cần khám phá phần còn lại của cây con của $n$ (S26).

Hai cận được truyền xuống theo đường đi (S27):

- $\alpha$ = giá trị của lựa chọn tốt nhất (cao nhất) tìm được đến giờ **cho MAX** tại bất kỳ điểm lựa chọn nào trên đường đi;
- $\beta$ = giá trị của lựa chọn tốt nhất (thấp nhất) tìm được đến giờ **cho MIN** trên đường đi.

Việc cắt tỉa xảy ra tại một node khi giá trị của nó trở nên tệ hơn $\alpha$ hiện tại (với MAX) hoặc $\beta$ (với MIN) (S27).

**Ví dụ** (S28–S29), trên cây hai ply ở Mục 2.1: sau khi B = 3, lá đầu tiên của C là 2, nên $C \le 2 < 3$ và hai lá còn lại $x$, $y$ của C bị cắt:

$$
\text{MINIMAX}(root) = \max(\min(3, 12, 8), \min(2, x, y), \min(14, 5, 2)) = \max(3, z, 2) = 3, \quad z = \min(2, x, y) \le 2
$$

Giá trị gốc là 3 bất kể $x$ và $y$.

```text
function ALPHA-BETA-SEARCH(game, state) returns an action
  player ← game.TO-MOVE(state)
  value, move ← MAX-VALUE(game, state, –∞, +∞)
  return move

function MAX-VALUE(game, state, α, β) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← –∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MIN-VALUE(game, game.RESULT(state, a), α, β)
    if v2 > v then
      v, move ← v2, a
      α ← MAX(α, v)
    if v ≥ β then return v, move
  return v, move

function MIN-VALUE(game, state, α, β) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← +∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MAX-VALUE(game, game.RESULT(state, a), α, β)
    if v2 < v then
      v, move ← v2, a
      β ← MIN(β, v)
    if v ≤ α then return v, move
  return v, move
```

(S30)

> [!tip] Bổ sung — cách chạy tay alpha-beta
> 1. Đi theo chiều sâu, từ trái sang phải, truyền $(\alpha, \beta)$ xuống; bắt đầu với $(-\infty, +\infty)$.
> 2. Tại node MAX, tăng $\alpha$ mỗi khi một node con trả về giá trị lớn hơn; tại node MIN, giảm $\beta$.
> 3. Ngay khi $\alpha \ge \beta$ tại một node, bỏ qua các node con còn lại của nó (node MAX trả về khi $v \ge \beta$, node MIN khi $v \le \alpha$).
> 4. Giá trị trả về của một node bị cắt tỉa chỉ là một cận, nhưng giá trị ở gốc luôn chính xác.

### 3.2 Thứ tự nước đi (move ordering)

Hiệu quả cắt tỉa phụ thuộc vào thứ tự xét các successor; nên xét trước những successor có khả năng tốt nhất — ví dụ các successor của node D trong ví dụ (S31): nếu 2 được xét trước, các lá khác của D cũng bị cắt.

- Với **thứ tự hoàn hảo**, alpha-beta xét $O(b^{m/2})$ node — effective branching factor $\sqrt{b}$ — nên có thể tìm kiếm **sâu gấp khoảng hai lần** minimax trong cùng thời gian (S31).
- Với **thứ tự ngẫu nhiên**, khoảng $O(b^{3m/4})$ với $b$ vừa phải (S31).
- Thứ tự hoàn hảo là không thể, nhưng **sắp xếp động** đến khá gần (S32): thử trước những nước đi từng tỏ ra tốt nhất; **killer move heuristic** (chạy IDS sâu 1 ply, ghi lại đường đi tốt nhất, rồi tìm sâu thêm 1 ply); **transposition table** lưu giá trị của các trạng thái đạt được qua những thứ tự nước đi khác nhau (transposition) để không đánh giá lại.

### 3.3 Bài tập: Quiz 02 — alpha-beta (S33)

Cùng cây với Quiz 01. Chạy alpha-beta từ trái sang phải; những lá nào không bao giờ được đánh giá?

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> 1. M1: node MIN đầu (4, 3, 5) = 3, nên $\alpha = 3$ tại M1. Node MIN thứ hai: lá 2 ≤ $\alpha$ → **cắt lá 1**. M1 = 3; node MIN bên trái giờ có $\beta = 3$.
> 2. M2: node MIN của nó (4, 2, 3) = 2. M2 = 2 < 3, nên node MIN bên trái có $\beta = 2$.
> 3. M3: node MIN đầu (5, 4) = 4 ≥ $\beta = 2$ → **cắt phần còn lại của M3** (lá 7, 3, 2). MIN trái = 2; gốc có $\alpha = 2$.
> 4. MIN phải, M4: node MIN của nó gặp lá 1 ≤ $\alpha = 2$ → **cắt lá 4, 0**; M4 = 1, nên MIN phải ≤ 1 ≤ $\alpha$ → **cắt toàn bộ M5 và M6**.
>
> Giá trị gốc **2**, cùng quyết định với minimax. Chỉ 10 trong 27 lá được đánh giá: 4, 3, 5, 2, 4, 2, 3, 5, 4, 1 (đã kiểm tra bằng chương trình).

> [!question]- Tự kiểm tra — alpha-beta
> - Trên cùng cây đó, alpha-beta cắt những lá nào? *Sau nút MIN đầu, α = 3. Ở nút MIN thứ hai lá đầu là 2 ≤ α, nên các lá 4 và 6 bị cắt; nút MIN thứ ba phải xét hết các lá (14, 5, 2) (S26–S30).*
> - Alpha-beta có bao giờ thay đổi giá trị gốc không? *Không; nó chỉ tiết kiệm công sức (S26).*
> - Thời gian tốt nhất với thứ tự nước đi hoàn hảo là bao nhiêu? *$O(b^{m/2})$, gần như tăng gấp đôi độ sâu tìm được (S31–S32).*

## 4. Quyết định thời gian thực không hoàn hảo

### 4.1 Cắt tìm kiếm bằng evaluation function

Minimax và alpha-beta tìm đến tận trạng thái kết thúc, điều không thực tế khi phải ra nước đi trong vài phút (S35). Thay vào đó, ta **cắt (cut off)** tìm kiếm ở một giới hạn độ sâu và áp dụng một **evaluation function** ước lượng mức độ thuận lợi của thế cờ (S35).

Một evaluation function tốt (S36):

- sắp xếp các trạng thái **kết thúc** giống utility thật — thắng trên hòa, hòa trên thua;
- **nhanh** để tính;
- với trạng thái chưa kết thúc, **tương quan mạnh với khả năng thắng thực tế**.

Với cờ vua, nó thường là **tổng tuyến tính có trọng số của các đặc trưng** (S37):

$$
\text{Eval}(s) = w_1 f_1(s) + w_2 f_2(s) + \cdots + w_n f_n(s), \qquad \text{e.g. } \text{Eval}(s) = 9q + 5r + 3b + 3n + p
$$

trong đó $f_i$ đếm từng loại quân (hậu, xe, tượng, mã, tốt) và $w_i$ là giá trị của chúng. Cách này giả định mỗi đặc trưng đóng góp **độc lập** với các đặc trưng khác — ví dụ gán giá trị 3 cho tượng bỏ qua việc tượng mạnh hơn ở tàn cuộc — điều dẫn đến các cách kết hợp **phi tuyến** (S37).

**Heuristic minimax** (S38) là minimax với hai thay đổi: IS-TERMINAL được thay bằng **IS-CUTOFF**, và UTILITY bằng **EVAL**:

```text
if IS-CUTOFF(state, depth) then return EVAL(state)
```

Có thể tìm sâu đến đâu? Nếu ta chịu được $b^m = 10^6$ node mỗi nước và $b = 35$, thì $m = 4$ — và nhìn trước 4 ply là một người chơi cờ vô vọng. Đại khái: 4 ply ≈ người mới chơi, 8 ply ≈ PC thông thường hoặc kiện tướng, 12 ply ≈ Deep Blue hoặc Kasparov (S38).

> [!example] Bổ sung — đánh giá một thế cờ
> Trắng có hậu, 2 xe, 1 tượng, 2 mã, 6 tốt; Đen có hậu, 1 xe, 2 tượng, 2 mã, 7 tốt. Vật chất: Trắng $9 + 10 + 3 + 6 + 6 = 34$, Đen $9 + 5 + 6 + 6 + 7 = 33$, nên Eval $= 34 - 33 = +1$ theo góc nhìn của Trắng — lợi thế nhỏ, bất kể vị trí. Quiescence (bên dưới) đặt câu hỏi liệu con số đó có đáng tin hay không.

### 4.2 Cutoff test tốt hơn

- **Quiescence search** (S39–S40): chỉ cắt tại các thế **tĩnh (quiescent)**, tức những thế khó có biến động giá trị lớn trong tương lai gần; các thế không tĩnh (ví dụ đang có nước bắt quân có lợi) được mở rộng thêm. Slide 40: hai thế cờ chỉ khác nhau ở vị trí một quân xe — ở (a) Đen hơn một mã và hai tốt và sẽ thắng; ở (b) Trắng bắt được hậu và sẽ thắng. Một evaluation function chỉ đếm vật chất tại điểm cắt sẽ chấm hai thế này như nhau.
- **Horizon effect** (hiệu ứng đường chân trời) (S41): chương trình đối mặt với một tổn thất nghiêm trọng không tránh được và đẩy nó ra ngoài tầm tìm kiếm bằng các nước trì hoãn — slide 41: quân tượng đen chắc chắn mất, nhưng Đen có thể trì hoãn bằng cách dùng tốt chiếu vua trắng, buộc vua phải ăn tốt, nên tổn thất biến mất khỏi độ sâu đã tìm.
- **Singular extension** (S42): một nước đi "rõ ràng tốt hơn" mọi nước khác có thể được tìm sâu hơn; chỉ cho phép vài lần mở rộng như vậy.
- **Forward pruning** (cắt tỉa trước) (S42): cắt các nước đi mà không tìm kiếm đầy đủ — **beam search** chỉ giữ $n$ nước đi tốt nhất (giống như phần lớn người chơi chỉ xét vài nước); **PROBCUT** (probabilistic cut, Buro 1995).
- **Tìm kiếm và tra bảng** (S42): dùng tra bảng thay cho tìm kiếm ở khai cuộc và tàn cuộc.

## 5. Trò chơi ngẫu nhiên: expectimax

### 5.1 Chance node (node may rủi)

Kết quả có thể do **may rủi** quyết định, không phải do đối thủ (S44): ngẫu nhiên tường minh (tung xúc xắc), đối thủ khó đoán (các con ma phản ứng ngẫu nhiên), hoặc hành động thất bại (bánh xe robot bị trượt).

**Expectimax search** (S45) tính giá trị cho **trường hợp trung bình** thay vì trường hợp xấu nhất:

- node MAX như trong minimax;
- **chance node** giống node MIN, nhưng kết quả không chắc chắn: giá trị của nó là **utility kỳ vọng** — trung bình có trọng số theo xác suất của các node con.

```text
def value(state):
    if the state is a terminal state: return the state's utility
    if the next agent is MAX: return max-value(state)
    if the next agent is EXP: return exp-value(state)

def max-value(state):
    initialize v = -∞
    for each successor of state:
        v = max(v, value(successor))
    return v

def exp-value(state):
    initialize v = 0
    for each successor of state:
        p = probability(successor)
        v += p * value(successor)
    return v
```

(S48)

**Độ lớn có ý nghĩa** (S46). Với minimax chỉ **thứ tự** của các giá trị kết thúc là quan trọng — mọi phép biến đổi đơn điệu (trạng thái tốt hơn vẫn có giá trị cao hơn) cho cùng quyết định. Với expectimax, **độ lớn phải có ý nghĩa** (ví dụ ở slide 46: một viên kem chắc chắn so với hai viên kem có thể bị rơi).

> [!example] Bổ sung — một phép biến đổi đơn điệu làm thay đổi quyết định expectimax
> Lựa chọn A cho 20 chắc chắn; lựa chọn B cho 0 hoặc 40 với xác suất 1/2 mỗi trường hợp. Giá trị expectimax: A = 20, B = $0.5 \cdot 0 + 0.5 \cdot 40 = 20$ — hòa. Bình phương mọi utility (đơn điệu với giá trị không âm): A = 400, B = $0.5 \cdot 0 + 0.5 \cdot 1600 = 800$, nên giờ B thắng. Một người chơi minimax (xét trường hợp xấu nhất) chọn A cả trước và sau khi bình phương.

### 5.2 Bài tập: Quiz 03 — expectimax (S47)

Gốc MAX có ba chance node, mỗi node có các kết quả với xác suất 1/2, 1/4, 1/4: lá (3, 12, 9), (2, 4, 6), (15, 6, 0).

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - Chance 1: $\tfrac12 \cdot 3 + \tfrac14 \cdot 12 + \tfrac14 \cdot 9 = 1.5 + 3 + 2.25 = 6.75$.
> - Chance 2: $\tfrac12 \cdot 2 + \tfrac14 \cdot 4 + \tfrac14 \cdot 6 = 1 + 1 + 1.5 = 3.5$.
> - Chance 3: $\tfrac12 \cdot 15 + \tfrac14 \cdot 6 + \tfrac14 \cdot 0 = 7.5 + 1.5 + 0 = 9$.
> - Gốc: $\max(6.75, 3.5, 9) = $ **9** — MAX chọn hành động thứ ba (trong khi giá trị minimax của nó, trường hợp xấu nhất là 0, lại thấp nhất).

### 5.3 Cắt tỉa trong expectimax

Expectimax có cắt tỉa được không? (S49) Chỉ khi biết các giá trị nằm trong một **khoảng cố định** (S50). Nếu không có cận, bất kỳ node con chưa xét nào cũng có thể có giá trị lớn tùy ý và làm thay đổi trung bình.

Cây ở slide 50: gốc MAX A; hai chance node B (mỗi con có xác suất 1/2); các node MIN C; lá trong khoảng 0–9: B trái → C(6, 5), C(7, 9); B phải → C(4, 1), C(8).

> [!example]- Bổ sung — cắt tỉa cây ở slide 50
> 1. B trái: C(6, 5) = 5, C(7, 9) = 7, nên B = $\tfrac12 \cdot 5 + \tfrac12 \cdot 7 = 6$. A ≥ 6.
> 2. B phải, node C đầu: lá 4 cho C ≤ 4, nên B ≤ $\tfrac12 \cdot 4 + \tfrac12 \cdot 9 = 6.5$ — chưa dưới 6, tiếp tục. Lá 1 cho C = 1, nên B ≤ $\tfrac12 \cdot 1 + \tfrac12 \cdot 9 = 5 < 6$.
> 3. B phải không thể vượt 6 nữa, nên node C thứ hai của nó (lá 8) bị **cắt**. A = 6. (Nếu không cắt, B phải = $\tfrac12 \cdot 1 + \tfrac12 \cdot 8 = 4.5$, xác nhận lựa chọn.)

**Expectimax giới hạn độ sâu** (S51): giống minimax, cắt tìm kiếm và dùng evaluation function; các giá trị tại điểm cắt (ví dụ 400, 300) là **ước lượng** của giá trị expectimax thật (ví dụ 492, 362), vốn cần rất nhiều công sức để tính. Slide 51 minh họa bằng Pac-Man với hai con ma làm các tầng may rủi.

> [!question]- Tự kiểm tra — thời gian thực và ngẫu nhiên
> - Hiệu ứng đường chân trời là gì, và tìm kiếm quiescence làm gì? *Điểm cắt có thể che một thất bại không tránh được nằm ngay sau độ sâu tìm kiếm; tìm kiếm quiescence tiếp tục mở rộng các thế cờ "động" (ví dụ còn nước ăn quân) cho tới khi chúng yên (S39–S42).*
> - Một nút ngẫu nhiên có các kết quả 10 và −2, mỗi kết quả xác suất 0,5. Giá trị expectimax là bao nhiêu? *0,5 × 10 + 0,5 × (−2) = 4 (S44–S48).*
> - Vì sao expectimax cần độ lớn có ý nghĩa còn minimax chỉ cần thứ tự? *Kỳ vọng lấy trung bình các giá trị, nên đổi thang phi tuyến có thể thay đổi quyết định; min và max chỉ so sánh (S49–S51).*

## 6. Bổ sung — minimax, alpha-beta và expectimax bằng Python

```python
import math

# A game tree is a number (terminal utility for MAX) or a list of subtrees.
# Levels alternate MAX, MIN, MAX, ... starting with MAX at the root.


def minimax(node, is_max=True):
    """MINIMAX value (slide 20)."""
    if not isinstance(node, list):
        return node
    values = [minimax(child, not is_max) for child in node]
    return max(values) if is_max else min(values)


def alpha_beta(node, is_max=True, alpha=-math.inf, beta=math.inf, seen=None):
    """ALPHA-BETA (slide 30); `seen` collects the leaves that are actually evaluated."""
    if not isinstance(node, list):
        seen.append(node)
        return node
    v = -math.inf if is_max else math.inf
    for child in node:
        v2 = alpha_beta(child, not is_max, alpha, beta, seen)
        if is_max:
            v = max(v, v2)
            alpha = max(alpha, v)
            if v >= beta:
                return v
        else:
            v = min(v, v2)
            beta = min(beta, v)
            if v <= alpha:
                return v
    return v


def expectimax(node):
    """MAX node = list of chance nodes; chance node = list of (probability, value) pairs (slide 48)."""
    return max(sum(p * v for p, v in chance) for chance in node)


# Slide 19: MAX root with MIN children B, C, D.
two_ply = [[3, 12, 8], [2, 4, 6], [14, 5, 2]]
seen = []
print("slide 19:", minimax(two_ply), [minimax(c, False) for c in two_ply],
      "| alpha-beta value:", alpha_beta(two_ply, seen=seen), "evaluated leaves:", seen)

# Quizzes 01 and 02 (slides 25 and 33): MAX - MIN - MAX - MIN - leaves.
quiz = [
    [[[4, 3, 5], [2, 1]], [[4, 2, 3]], [[5, 4], [7], [3, 2]]],
    [[[1, 4, 0]], [[5, 3], [0]], [[2, 7, 4], [3, 6], [5, 3, 1]]],
]
print("quiz root:", minimax(quiz))
print("MIN level:", [minimax(m, False) for m in quiz])
print("MAX level:", [[minimax(x, True) for x in m] for m in quiz])
print("MIN level 4:", [[[minimax(n, False) for n in x] for x in m] for m in quiz])
seen = []
print("alpha-beta value:", alpha_beta(quiz, seen=seen), "| evaluated", len(seen), "of 27 leaves:", seen)

# Quiz 03 (slide 47): expectimax.
quiz3 = [[(1/2, 3), (1/4, 12), (1/4, 9)], [(1/2, 2), (1/4, 4), (1/4, 6)], [(1/2, 15), (1/4, 6), (1/4, 0)]]
print("expectimax:", [sum(p * v for p, v in c) for c in quiz3], "root:", expectimax(quiz3))
# slide 19: 3 [3, 2, 2] | alpha-beta value: 3 evaluated leaves: [3, 12, 8, 2, 14, 5, 2]
# quiz root: 2
# MIN level: [2, 0]
# MAX level: [[3, 2, 7], [0, 3, 3]]
# MIN level 4: [[[3, 1], [2], [4, 7, 2]], [[0], [3, 0], [2, 3, 1]]]
# alpha-beta value: 2 | evaluated 10 of 27 leaves: [4, 3, 5, 2, 4, 2, 3, 5, 4, 1]
# expectimax: [6.75, 3.5, 9.0] root: 9.0
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Phát biểu một trò chơi** với sáu thành phần; tổng bằng không và thông tin hoàn hảo (S7–S9).
> - **Tính giá trị minimax** trên một cây và nêu nước đi tốt nhất (S16–S22, quiz S25).
> - **Chạy alpha-beta bằng tay**: theo dõi α và β, đánh dấu các nhánh bị cắt, nêu giá trị gốc (S26–S30, quiz S33).
> - **Thứ tự nước đi** và ảnh hưởng tới độ phức tạp: tệ nhất $O(b^m)$, tốt nhất $O(b^{m/2})$ (S31–S32).
> - **Hàm đánh giá** (tổng đặc trưng có trọng số), **kiểm tra điểm cắt**, **tìm kiếm quiescence**, **hiệu ứng đường chân trời** (S35–S42).
> - **Giá trị expectimax** với nút ngẫu nhiên; khi nào cắt tỉa được (giá trị bị chặn) (S44–S51, quiz S47).
> - **Minimax và expectimax**: trường hợp xấu nhất và trường hợp trung bình.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Giá trị minimax luôn theo góc nhìn của MAX** ở mọi node, kể cả node MIN.
- **Alpha-beta không bao giờ thay đổi kết quả**, chỉ thay đổi khối lượng công việc: giá trị gốc và quyết định giống minimax. Giá trị trả về từ node bị cắt chỉ là cận, không chính xác.
- **$\alpha$ thuộc về MAX, $\beta$ thuộc về MIN.** Cắt tại node MAX khi $v \ge \beta$; tại node MIN khi $v \le \alpha$.
- **Thứ tự nước đi chỉ ảnh hưởng tốc độ**: tốt nhất $O(b^{m/2})$, tệ nhất $O(b^m)$.
- **Eval ≠ utility.** Eval ước lượng khả năng thắng tại các trạng thái chưa kết thúc; nó phải khớp với utility ở trạng thái kết thúc.
- **Minimax là trường hợp xấu nhất, expectimax là trường hợp trung bình.** Chỉ dùng expectimax khi đối thủ thật sự ngẫu nhiên; trước một đối thủ thật, nó có thể bị khai thác.
- **Expectimax cần độ lớn có ý nghĩa và giá trị bị chặn để cắt tỉa**; minimax chỉ cần thứ tự.

## Tóm tắt

- Một trò chơi là bài toán tìm kiếm với $S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL và UTILITY; trò chơi hai người tổng bằng không được giải bằng cách giả định cả hai bên chơi tối ưu.
- Minimax đưa ngược các giá trị max/min; nó complete và tối ưu nhưng tốn thời gian $O(b^m)$ và bộ nhớ $O(bm)$.
- Alpha-beta cắt các nhánh không thể ảnh hưởng quyết định, đạt $O(b^{m/2})$ với thứ tự hoàn hảo; killer move và transposition table tiến gần mức đó trong thực tế.
- Trò chơi thực tế cắt tìm kiếm và dùng evaluation function (tổng có trọng số các đặc trưng), được cải thiện bằng quiescence search, singular extension, forward pruning và bảng khai cuộc/tàn cuộc; horizon effect là một kiểu thất bại đã biết.
- Khi có may rủi, expectimax thay MIN bằng kỳ vọng; độ lớn là quan trọng, và cắt tỉa cần giá trị bị chặn.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **zero-sum game** (trò chơi tổng bằng không) | cái được của bên này là cái mất của bên kia |
| **MAX / MIN** | người chơi cực đại / cực tiểu hóa giá trị utility |
| **utility** | điểm cuối cùng của trạng thái kết thúc, theo góc nhìn của MAX |
| **minimax value** (giá trị minimax) | utility đạt được nếu cả hai chơi tối ưu |
| **alpha (α) / beta (β)** | giá trị tốt nhất tìm được tới giờ trên đường đi cho MAX / cho MIN |
| **pruning** (cắt tỉa) | bỏ qua các nhánh không thể làm thay đổi quyết định |
| **evaluation function** (hàm đánh giá) | ước lượng giá trị của một thế cờ chưa kết thúc |
| **cutoff test** (kiểm tra điểm cắt) | quyết định khi nào dừng tìm kiếm và đánh giá |
| **quiescence search** (tìm kiếm quiescence) | tiếp tục tìm ở các thế cờ chưa ổn định cho tới khi chúng yên |
| **horizon effect** (hiệu ứng đường chân trời) | một sự kiện xấu bị đẩy ra ngay sau độ sâu tìm kiếm nên không được thấy |
| **expectimax** | minimax có nút ngẫu nhiên lấy trung bình theo các kết quả |

## Câu hỏi ôn tập

1. Nêu sáu thành phần của phát biểu trò chơi và mô tả chúng bằng lời cho tic-tac-toe.
2. "Zero-sum" và "perfect information" nghĩa là gì? Cho một trò chơi không phải zero-sum.
3. Tính các giá trị minimax của cây ở slide 19 và các nước đi tốt nhất.
4. Vì sao MAX có thể chọn nước không phải minimax khi gặp đối thủ không tối ưu?
5. Trong trò chơi ba người, mỗi người chơi tối đa hóa điều gì?
6. Định nghĩa $\alpha$ và $\beta$. Khi nào một node MAX ngừng xét các node con?
7. Trên cây ở slide 19, alpha-beta bỏ qua những lá nào? Nếu các con của D được sắp theo (2, 5, 14) thì sao?
8. Độ phức tạp của alpha-beta với thứ tự hoàn hảo và thứ tự ngẫu nhiên là bao nhiêu? "Tìm sâu gấp đôi" nghĩa là gì?
9. Viết một evaluation function vật chất cho cờ vua và nêu một điểm yếu.
10. Thế tĩnh (quiescent position) là gì? Horizon effect là gì?
11. Tính giá trị expectimax của một chance node có các kết quả 10 (p = 0.2), 0 (p = 0.5) và 6 (p = 0.3).
12. Vì sao minimax cắt tỉa được mà không cần biết cận của giá trị, còn expectimax thì không?

> [!question]- Đáp án ngắn
> 1. $S_0$ = bàn cờ trống; TO-MOVE luân phiên X/O; ACTIONS = các ô trống; RESULT = bàn cờ thêm dấu mới; IS-TERMINAL = ba ô thẳng hàng hoặc kín bàn; UTILITY = +1 / 0 / −1 cho MAX.
> 2. Zero-sum: lợi của người này là thiệt của người kia. Perfect information: quan sát được đầy đủ. Tetris không phải zero-sum.
> 3. B = 3, C = 2, D = 2, gốc 3; MAX đi $a_1$, MIN đáp $b_1$.
> 4. Một nước mạo hiểm có thể thắng nếu đối thủ dễ bỏ lỡ nước phản đòn duy nhất, trong khi nước minimax chỉ đảm bảo hòa.
> 5. Thành phần của chính mình trong vector utility.
> 6. $\alpha$: giá trị tốt nhất cho MAX trên đường đi; $\beta$: tốt nhất cho MIN. Node MAX dừng khi giá trị $v \ge \beta$.
> 7. Hai lá cuối của C (4 và 6). Với D theo thứ tự (2, 5, 14), sau lá 2 ta biết D ≤ 2 < 3, nên 5 và 14 cũng bị cắt.
> 8. $O(b^{m/2})$ và khoảng $O(b^{3m/4})$. Trong thời gian minimax cần cho độ sâu $m$, alpha-beta với thứ tự hoàn hảo đạt khoảng độ sâu $2m$.
> 9. $9q + 5r + 3b + 3n + p$ (của mình trừ của đối thủ). Nó bỏ qua vị trí, tương tác giữa các quân và giai đoạn ván cờ.
> 10. Thế cờ khó có biến động giá trị lớn sớm (không có nước bắt quân đang treo). Horizon effect: các nước trì hoãn đẩy một tổn thất không tránh được ra ngoài độ sâu tìm kiếm.
> 11. $0.2 \cdot 10 + 0.5 \cdot 0 + 0.3 \cdot 6 = 3.8$.
> 12. Cắt tỉa minimax chỉ dùng phép so sánh với các giá trị đã tìm được; một giá trị kỳ vọng có thể bị thay đổi bởi bất kỳ node con chưa xét nào trừ khi giá trị của nó bị chặn.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture2-P1-Minimax (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 5, "Adversarial Search and Games". Slide 7–9, 17–31 và 35–42 bám theo chương này (nhận xét; slide không ghi rõ). Slide 44–51 ghi nguồn hình là khóa học "CSE 473".
- Buro (1995), PROBCUT, được trích ở slide 42; slide không ghi đầy đủ tài liệu.

Bài trước: [[vi/Library/artificial-intelligence/heuristic-functions|Bài 1.4]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
