---
title: Bài 2.2 — Tìm kiếm cây Monte Carlo (Monte Carlo Tree Search)
note_id: artificial-intelligence-monte-carlo-tree-search
lang: vi
type: article
order: 22
sources:
  - Lecture2-P2-MCTS (local teaching source) (slides 1–40)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 5 (§5.4); Browne et al. (2012), listed on slide 40"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 549ce1ac1cdd
tags:
  - artificial-intelligence
  - adversarial-search
  - games
  - mcts
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture2-P2-MCTS (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, kiểm tra, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại. **Lưu ý:** ví dụ minh họa trên slide (vòng lặp 4–5) có phép tính không theo đúng định nghĩa UCB1 của chính nó; xem Mục 3.3.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/adversarial-search|Bài 2.1]]: game tree, minimax, expectimax, evaluation function.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Minimax với alpha-beta ([[vi/Library/artificial-intelligence/adversarial-search|Bài 2.1]]) cần một hàm đánh giá tốt và hệ số phân nhánh vừa phải. Cờ vây có khoảng 250 nước mỗi thế cờ và không có cách đơn giản để chấm điểm một thế cờ, nên minimax thất bại. **Tìm kiếm cây Monte Carlo (MCTS)** đi theo hướng khác: thay vì xét mọi nước tới một độ sâu cố định, nó chơi nhiều **ván ngẫu nhiên** nhanh (playout) từ các thế cờ hứa hẹn và ghi lại thống kê mỗi nước dẫn tới thắng bao nhiêu lần. Một công thức gọi là **UCB1 / UCT** quyết định nước nào khám phá tiếp, cân bằng giữa các nước trông tốt (khai thác) và các nước được thử quá ít (khám phá). MCTS là lõi của AlphaGo. Đề thi yêu cầu chạy tay vài vòng MCTS và tính giá trị UCB1.

Monte-Carlo tree search (MCTS) hoàn thành phần tìm kiếm đối kháng trong đề cương (§5, tuần 3). Minimax cần toàn bộ game tree hoặc một evaluation function tốt; MCTS thay vào đó **ước lượng** giá trị các nước đi từ **các mô phỏng ngẫu nhiên** và chỉ phát triển cây ở nơi có vẻ hứa hẹn. Nội dung (S2): giới thiệu MCTS, một ví dụ minh họa đầy đủ, và tìm hiểu sâu hơn các thành phần của nó.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích các hạn chế của minimax dẫn đến MCTS;
- mô tả bốn bước của một vòng lặp MCTS — selection, expansion, simulation, backpropagation — cùng tree policy và default policy;
- tính giá trị UCB1/UCT và giải thích sự đánh đổi giữa khám phá và khai thác (exploration–exploitation);
- chạy tay vài vòng lặp MCTS, cập nhật $t$ (tổng phần thưởng) và $n$ (số lần thăm);
- nêu các tiêu chí chọn nước đi cuối cùng (max, robust, max-robust, secure child).

**Lộ trình.**

1. Vì sao cần MCTS: hạn chế của minimax (§1).
2. Thuật toán MCTS: chọn, mở rộng, mô phỏng, lan truyền ngược; chọn nước cuối; UCT (§2).
3. Một ví dụ đầy đủ với UCB1, các vòng lặp 1–5, và bài tập (§3).
4. Điểm mạnh và điểm yếu (§4).
5. Code Python (§5, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/adversarial-search|Bài 2.1]] (cây trò chơi, minimax). Bạn cần logarit và căn bậc hai.

## 1. Vì sao cần Monte Carlo tree search

### 1.1 Game tree và các chiến lược tìm kiếm

Một **game tree** biểu diễn thứ bậc các nước đi trong trò chơi: mỗi node là một trạng thái, và một nước đi là phép chuyển từ một node sang successor (S3). Nhiều bài toán AI là bài toán tìm kiếm được giải bằng cách tìm kế hoạch, mô hình hoặc hàm tốt nhất: best-first search cho trò chơi một người, minimax cho trò chơi đối kháng hai người (S4).

### 1.2 Hạn chế của minimax

(S5)

- Minimax khám phá **mọi** node, điều không khả thi với trò chơi phức tạp trong thời gian hữu hạn.
- Nó không xử lý được trò chơi **thông tin không hoàn hảo** hay **ngẫu nhiên**; expectimax tổng quát hóa nó cho trò chơi ngẫu nhiên, nhưng cắt tỉa trở nên khó hơn vì có chance node.

## 2. Thuật toán MCTS

### 2.1 Ý tưởng

MCTS là một phương pháp **tìm kiếm heuristic** kết hợp **độ chính xác của tree search** với **tính tổng quát của lấy mẫu ngẫu nhiên** (S7). Nó tìm các quyết định tốt bằng cách lấy mẫu ngẫu nhiên trong không gian quyết định và dùng chúng để phát triển một search tree (S7).

- Cây được xây dựng **từng bước và bất đối xứng** (S7), được dẫn dắt bởi kết quả của các lần khám phá trước (S8).
- Cây phát triển về phía **các nước đi hứa hẹn hơn**; cây càng lớn, các ước lượng càng chính xác (S8).
- Giá trị các nước đi được ước lượng bằng **mô phỏng ngẫu nhiên**, và policy dần được điều chỉnh về một chiến lược best-first (S8).

### 2.2 Bốn bước của một vòng lặp

MCTS lặp lại các vòng cho đến khi dùng hết **ngân sách tính toán (computational budget)** (thời gian, bộ nhớ hoặc số vòng lặp) (S9). Mỗi node của cây là một trạng thái; mỗi liên kết là một hành động; mỗi node lưu **ít nhất một giá trị phần thưởng và một số lần thăm** (S9).

```mermaid
flowchart LR
  A["1. Selection<br/>tree policy from the root"] --> B["2. Expansion<br/>add a child node"]
  B --> C["3. Simulation<br/>default policy to a terminal state"]
  C --> D["4. Backpropagation<br/>update statistics on the path"]
  D --> A
```

1. **Selection** (chọn) (S10): bắt đầu từ gốc $t_0$, áp dụng đệ quy một **child-selection (tree) policy** cho đến khi gặp node **có thể mở rộng** cấp bách nhất $t_n$.
2. **Expansion** (mở rộng) (S11): thêm một (hoặc nhiều) node con: chọn một hành động chưa thử $a$ từ trạng thái $s$ và thêm một lá mới $t_l$ (trạng thái $s'$).
3. **Simulation** (mô phỏng) (S12): chạy một ván mô phỏng từ node mới bằng **default policy** để được phần thưởng $\Delta$ — kết quả rời rạc thắng/hòa/thua, phần thưởng liên tục, hoặc một **vector** phần thưởng cho từng agent trong miền nhiều agent.
4. **Backpropagation** (lan truyền ngược) (S13): đưa $\Delta$ ngược lên qua các node đã chọn: số lần thăm của mỗi node được tăng và phần thưởng trung bình ($Q$-value) được cập nhật.

Quá trình tìm kiếm dừng khi hết ngân sách hoặc bị ngắt (S13).

**Hai policy** (S14):

- **Tree policy** — chọn hoặc tạo một lá trong cây (selection và expansion);
- **Default policy** — chơi tiếp từ một trạng thái chưa kết thúc để có ước lượng giá trị (simulation).

Thuật toán tổng quát (S14):

```text
function MCTSSEARCH(s0)
  create root node v0 with state s0
  while within computational budget do
    vl ← TREEPOLICY(v0)
    Δ ← DEFAULTPOLICY(s(vl))
    BACKUP(vl, Δ)
  return a(BESTCHILD(v0))
```

`a(BESTCHILD(v0))` là hành động dẫn đến node con tốt nhất của gốc (S14).

### 2.3 Chọn nước đi cuối cùng

Khi tìm kiếm dừng, một hành động của gốc được chọn theo một trong các quy tắc (S15):

| Quy tắc | Chọn node con của gốc có … |
| --- | --- |
| **Max child** | phần thưởng cao nhất |
| **Robust child** | số lần thăm nhiều nhất |
| **Max-robust child** | đồng thời số lần thăm cao nhất và phần thưởng cao nhất; nếu không có, tiếp tục tìm kiếm đến khi đạt số lần thăm chấp nhận được |
| **Secure child** | cận tin cậy dưới (lower confidence bound) lớn nhất |

Ứng dụng (S16): trò chơi thời gian thực và trò chơi không tất định, mô phỏng vật lý, bài toán điều phối xe buýt, bài toán người du lịch.

### 2.4 Mô phỏng (playout)

Một **simulation** hay **playout** là một chuỗi nước đi từ node hiện tại đến một node kết thúc; nó xấp xỉ giá trị của node bằng cách chơi một ván (phần nào) ngẫu nhiên từ node đó (S17).

- **Rollout policy** nhận một trạng thái $s_i$ và sinh ra hành động tiếp theo $a_i$. Mặc định nó là **ngẫu nhiên đều**; trong thực tế nó được thiết kế để **nhanh**, nhờ đó chơi được nhiều mô phỏng (S18).
- Một mô phỏng luôn cho ra một đánh giá: thắng, thua hoặc hòa trong trò chơi, nhưng bất kỳ giá trị nào cũng là kết quả hợp lệ (S18).

**AlphaGo và AlphaZero** (S19). AlphaGo đánh giá một lá $S_L$ bằng

$$
V(S_L) = (1 - \alpha)\, v_0(S_L) + \alpha\, z_L
$$

trong đó $z_L$ là kết quả của một rollout nhanh (policy: một mạng softmax nông với các đặc trưng thủ công) và $v_0$ là một **value network** — một CNN 13 lớp huấn luyện trên 30 triệu thế cờ phân biệt từ các ván tự chơi. AlphaZero bỏ rollout: một mạng residual CNN 19 lớp chấm điểm trực tiếp node, $V(S_L) = f_0(S_L)$, cho ra cả đánh giá thế cờ lẫn vector xác suất nước đi (S19).

### 2.5 Expansion và backpropagation

- Một node được coi là **đã thăm (visited)** nếu đã có một playout bắt đầu từ nó (được đánh giá ít nhất một lần); nó **được mở rộng đầy đủ (fully expanded)** nếu mọi node con đều đã thăm (S20).
- **Backpropagation** đưa kết quả mô phỏng lên đến gốc; thống kê của một node phản ánh các mô phỏng bắt đầu ở mọi hậu duệ của nó (S21).

Thống kê của một node $v$ (S22):

| Thống kê | Ý nghĩa |
| --- | --- |
| $Q(v)$ | tổng phần thưởng mô phỏng — ở dạng đơn giản nhất, tổng kết quả của các mô phỏng đi qua $v$ |
| $N(v)$ | tổng số lần thăm — số lần $v$ nằm trên một đường backpropagation |

$Q(v)$ cho biết node **hứa hẹn** đến đâu, $N(v)$ cho biết node **đã được khám phá kỹ** đến đâu (S22).

### 2.6 Khám phá và khai thác: UCT

Các node có phần thưởng cao là ứng viên tốt để đi theo (**khai thác — exploitation**), nhưng các node ít được thăm cũng có thể đáng chú ý vì chưa được khám phá kỹ (**khám phá — exploration**) (S23). **Upper Confidence Bound for Trees (UCT)** chọn node con tiếp theo $v_i$ của một node đã thăm $v$ bằng (S24):

$$
\text{UCT}(v_i, v) = \frac{Q(v_i)}{N(v_i)} + C \sqrt{\frac{\ln N(v)}{N(v_i)}}
$$

- Số hạng đầu (phần thưởng trung bình) là **khai thác**; số hạng thứ hai là **khám phá**, lớn hơn với các node con ít được thăm so với node cha.
- $C$ là một tham số thiên lệch có thể tinh chỉnh; $C = 1/\sqrt{2}$ với phần thưởng trong $[0, 1]$ (S24).
- Số hạng khám phá đảm bảo mọi node con đều có xác suất được chọn khác 0 (S24).

Thuật toán UCT (S25) làm chi tiết thuật toán tổng quát:

```text
function UCTSEARCH(s0)
  create root node v0 with state s0
  while within computational budget do
    vl ← TREEPOLICY(v0)
    Δ ← DEFAULTPOLICY(s(vl))
    BACKUP(vl, Δ)
  return a(BESTCHILD(v0, 0))

function TREEPOLICY(v)
  while v is nonterminal do
    if v not fully expanded then
      return EXPAND(v)
    else
      v ← BESTCHILD(v, Cp)
  return v

function EXPAND(v)
  choose a ∈ untried actions from A(s(v))
  add a new child v′ to v with s(v′) = f(s(v), a) and a(v′) = a
  return v′

function BESTCHILD(v, c)
  return argmax over children v′ of v of  Q(v′)/N(v′) + c·sqrt(2 ln N(v) / N(v′))

function DEFAULTPOLICY(s)
  while s is non-terminal do
    choose a ∈ A(s) uniformly at random
    s ← f(s, a)
  return reward for state s

function BACKUP(v, Δ)
  while v is not null do
    N(v) ← N(v) + 1
    Q(v) ← Q(v) + Δ(v, p)
    v ← parent of v
```

> [!note] Bổ sung — hai cách viết hằng số
> Slide 25 viết số hạng khám phá là $c\sqrt{2 \ln N(v) / N(v')}$, slide 24 viết $C\sqrt{\ln N(v) / N(v_i)}$. Chúng cùng một họ: $c\sqrt{2}\, = C$. Với $c = C_p = 1/\sqrt{2}$ theo dạng của slide 25, số hạng là $\sqrt{\ln N / n}$. Cũng lưu ý nước đi cuối cùng dùng `BESTCHILD(v0, 0)` — không khám phá — và $\Delta(v, p)$ là phần thưởng **theo góc nhìn của người chơi $p$ đã chọn $v$**, nên trong trò chơi hai người, giá trị luân phiên giữa hai người chơi.

Slide 26 trình bày cùng thuật toán bằng pseudocode kiểu Python:

```text
def monte_carlo_tree_search(root):
    while resources_left(time, computational power):
        leaf = traverse(root)              # leaf = unvisited node
        simulation_result = rollout(leaf)
        backpropagate(leaf, simulation_result)
    return best_child(root)

def traverse(node):
    while fully_expanded(node):
        node = best_uct(node)
    return pick_unvisited(node.children) or node   # in case no children are present / node is terminal

def rollout(node):
    while non_terminal(node):
        node = rollout_policy(node)
    return result(node)

def rollout_policy(node):
    return pick_random(node.children)

def backpropagate(node, result):
    if is_root(node) return
    node.stats = update_stats(node, result)
    backpropagate(node.parent)

def best_child(node):
    pick child with highest number of visits
```

> [!question]- Tự kiểm tra — thuật toán
> - Nêu bốn bước của một vòng MCTS. *Chọn (đi xuống cây theo tree policy), mở rộng (thêm một nút con), mô phỏng (playout ngẫu nhiên theo default policy), lan truyền ngược (cập nhật Q và N lên tới gốc) (S9–S14).*
> - Tree policy và default policy khác nhau thế nào? *Tree policy (UCT) chọn nước bên trong cây đã lưu; default policy chơi phần playout bên ngoài cây, và các nước đó không được lưu (S9–S19).*
> - Nút con nào thường được chọn làm nước đi cuối cùng? *Nút được thăm nhiều nhất (robust child), với phần khám phá được tắt (S15–S16).*

## 3. Ví dụ minh họa đầy đủ

### 3.1 UCB1 và rollout

Ví dụ dùng **UCB1** làm tree policy (S28):

$$
\text{UCB1}_i = V_i + C \sqrt{\frac{\ln N}{n_i}}
$$

trong đó $V_i$ là giá trị ước lượng của node $i$ — **phần thưởng trung bình** của mọi node bên dưới nó —, $N$ là số lần thăm node cha, $n_i$ là số lần thăm node $i$, và trong ví dụ này $C = 2$. Một node chưa thăm ($n_i = 0$) có UCB1 $= \infty$.

**Rollout** (S29): từ một trạng thái, lặp lại việc chọn ngẫu nhiên một hành động khả dụng và mô phỏng nó cho đến khi gặp trạng thái kết thúc; trả về giá trị của trạng thái đó.

```text
Loop:
  if Si is a terminal state: return Value(Si)
  Ai = random(available_actions(Si))
  Si = Simulate(Si, Ai)
Until a terminal state is reached.
```

Quy tắc của ví dụ tại một lá: nếu lá **chưa từng được thăm**, rollout từ nó; nếu **đã được thăm**, mở rộng nó (thêm một node con cho mỗi hành động) và rollout từ node con mới đầu tiên (S30–S31).

### 3.2 Các vòng lặp 1–5

Mỗi node lưu $t$ (tổng phần thưởng) và $n$ (số lần thăm). Giá trị rollout là số giả định cho ví dụ (S30).

| Vòng lặp | Selection / expansion | Rollout | Thống kê sau backpropagation |
| --- | --- | --- | --- |
| 1 (S30) | $S_0$ chưa thăm | từ $S_0$: **5** | $S_0$: $t = 5$, $n = 1$ |
| 2 (S31–S33) | $S_0$ đã thăm → mở rộng thành $S_1$ ($a_1$), $S_2$ ($a_2$); cả hai chưa thăm, lấy node đầu, $S_1$ | từ $S_1$: **20** | $S_1$: $t = 20$, $n = 1$; $S_0$: $t = 25$, $n = 2$ |
| 3 (S34) | slide ghi "20 cho $S_1$ và vô cùng cho $S_2$" → $S_2$ (mọi giá trị hữu hạn đều thua $\infty$) | từ $S_2$: **10** | $S_2$: $t = 10$, $n = 1$; $S_0$: $t = 35$, $n = 3$ |
| 4 (S35–S36) | UCB1($S_1$) $= 20 + 2\sqrt{\ln 3 / 1} = 22.1$, UCB1($S_2$) $= 10 + 2\sqrt{\ln 3 / 1} = 12.1$ → $S_1$; $S_1$ đã thăm → mở rộng thành $S_3$ ($a_3$), $S_4$ ($a_4$), lấy $S_3$ | từ $S_3$: **0** | $S_3$: $t = 0$, $n = 1$; $S_1$: $t = 20$, $n = 2$; $S_0$: $t = 35$, $n = 4$ |
| 5 (S37) | slide: UCB1($S_1$) $= 20 + 2\sqrt{\ln 4 / 2} = 21.67$, UCB1($S_2$) $= 11.18$ → $S_1$; bên dưới $S_1$: $S_3 = 0$, $S_4 = \infty$ → $S_4$ | từ $S_4$, rồi backpropagate | — |

### 3.3 Kiểm tra phép tính của ví dụ

> [!warning] Bổ sung — các con số ở vòng lặp 5 không theo định nghĩa ở slide 28
> - Slide 28 định nghĩa $V_i$ là phần thưởng **trung bình**. Ở vòng lặp 3–4, mỗi node con có $n = 1$, nên trung bình bằng tổng và các con số 22.1 và 12.1 là đúng.
> - Ở vòng lặp 5, $S_1$ có $t = 20$ sau **2** lần thăm, nên $V_{S_1} = 10$, không phải 20. Theo định nghĩa, UCB1($S_1$) $= 10 + 2\sqrt{\ln 4 / 2} \approx 11.67$.
> - Với $S_2$, $10 + 2\sqrt{\ln 4 / 1} \approx 12.35$; con số 11.18 trên slide bằng $10 + \sqrt{\ln 4}$, tức là đã bỏ mất hệ số $C = 2$.
> - Hệ quả: theo định nghĩa ở slide 28, vòng lặp 5 chọn **$S_2$** (12.35 > 11.67), không phải $S_1$. Việc slide chọn $S_1$ là do dùng tổng phần thưởng 20.
>
> Bài học khi làm bài thi: luôn dùng **trung bình** $t_i / n_i$ trong số hạng khai thác, và nêu rõ giá trị $C$. (Các giá trị được tính bằng code Python ở Mục 5.)

### 3.4 Bài tập: Quiz 01–02 (S38–S39)

**Quiz 01 — UCB1** (S38). Một thế cờ tic-tac-toe; node cha đã được thăm $N = 10$ lần. Nước A: $n_A = 3$, $t_A = 2$; nước B: $n_B = 2$, $t_B = 1$; nước C: $n_C = 5$, $t_C = 4$. Hằng số khám phá $C = \sqrt{2} \approx 1.414$. Tính UCB1 cho từng nước; nước nào được chọn?

**Quiz 02 — mô phỏng và cập nhật** (S39). Từ cùng thế cờ, thực hiện một vòng lặp MCTS: mọi lần mở rộng sinh ra hai successor, khi hòa thì ưu tiên từ trái sang phải, và giá trị rollout là 5. Hãy cho biết các node được cập nhật thế nào.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> **Quiz 01.** $\ln 10 \approx 2.303$.
>
> | Nước đi | $V = t/n$ | $C\sqrt{\ln N / n}$ | UCB1 |
> | --- | --- | --- | --- |
> | A | $2/3 \approx 0.667$ | $1.414\sqrt{2.303/3} \approx 1.239$ | **1.906** |
> | B | $1/2 = 0.500$ | $1.414\sqrt{2.303/2} \approx 1.517$ | **2.017** |
> | C | $4/5 = 0.800$ | $1.414\sqrt{2.303/5} \approx 0.960$ | **1.760** |
>
> **B** được chọn: nó có trung bình thấp nhất nhưng được khám phá ít nhất. C có trung bình tốt nhất nhưng điểm thưởng khám phá nhỏ nhất.
>
> **Quiz 02.** Một cách hiểu, theo các quy tắc của ví dụ minh họa:
> 1. *Selection:* B có UCB1 cao nhất.
> 2. *Expansion:* B đã được thăm ($n_B = 2$), nên được mở rộng thành hai node con mới B1, B2 ($t = 0$, $n = 0$); cả hai có UCB1 $= \infty$, hòa thì ưu tiên từ trái sang phải → B1.
> 3. *Simulation:* rollout từ B1 trả về **5**.
> 4. *Backpropagation:* B1: $t = 5$, $n = 1$; B: $t = 1 + 5 = 6$, $n = 3$; node cha: $n = 11$ và tổng phần thưởng tăng thêm 5 (slide không cho tổng trước đó). A và C không đổi.
>
> (Trong trò chơi hai người, phần thưởng sẽ được đảo ở các mức xen kẽ; ví dụ trên slide, giống như ví dụ minh họa, cộng cùng một giá trị ở mọi mức.)

> [!question]- Tự kiểm tra — tính UCB1 bằng tay
> - Với $\text{UCB1} = Q/N + C\sqrt{\ln N_{parent}/N}$, $C = 2$ và nút cha được thăm 4 lần: con A có tổng thưởng 20 sau 2 lần thăm, con B tổng 6 sau 1 lần thăm. Con nào được chọn? *A: 10 + 2√(ln 4 / 2) ≈ 11,67; B: 6 + 2√(ln 4 / 1) ≈ 8,35; chọn A (S23–S31).*
> - Giá trị UCB1 của một con chưa được thăm là bao nhiêu, vì sao? *Vô cùng: mọi con được thử một lần trước khi con nào được thử lần hai.*
> - Vì sao phải dùng Q/N (trung bình) chứ không phải Q? *Nếu không, các con được thăm nhiều trông tốt hơn chỉ vì được thăm nhiều (S28).*

## 4. Điểm mạnh và điểm yếu

> [!note] Bổ sung — khi nào MCTS là lựa chọn tốt
> - **Không cần evaluation function**: playout ngẫu nhiên thay cho một Eval viết tay, đó là lý do MCTS thành công ở cờ vây, nơi rất khó viết evaluation function tốt.
> - **Anytime**: có thể dừng bất cứ lúc nào và trả về nước đi tốt nhất đã tìm được (S9, S13).
> - **Phát triển bất đối xứng**: công sức tập trung vào các biến hứa hẹn thay vì một độ sâu đồng đều.
> - **Điểm yếu**: playout hoàn toàn ngẫu nhiên có thể gây hiểu lầm trong các trò chơi có "bẫy" hẹp (chỉ một nước phản đòn duy nhất, như ở Bài 2.1, slide 21); đó là lý do AlphaGo kết hợp MCTS với policy network và value network đã học (S19).

## 5. Bổ sung — kiểm tra UCB1 và MCTS trên Nim bằng Python

Code tính lại các giá trị của ví dụ minh họa và quiz, rồi chạy MCTS với UCT trên **Nim** (lấy 1–3 viên sỏi; ai lấy viên cuối cùng thì thắng). Từ 10 viên, nước thắng là lấy 2, để lại một bội số của 4; MCTS tìm ra nó chỉ từ các playout ngẫu nhiên.

```python
import math
import random

# Walkthrough (slides 30-37) and Quiz 01 (slide 38): UCB1 = V + C * sqrt(ln N / n).
ucb1 = lambda value, n_parent, n_child, c: value + c * math.sqrt(math.log(n_parent) / n_child)
print(f"iteration 4: S1 = {ucb1(20, 3, 1, 2):.2f}, S2 = {ucb1(10, 3, 1, 2):.2f}")
print(f"iteration 5 with averages: S1 = {ucb1(20 / 2, 4, 2, 2):.2f}, S2 = {ucb1(10 / 1, 4, 1, 2):.2f}")
for move, t, n in [("A", 2, 3), ("B", 1, 2), ("C", 4, 5)]:
    print(f"quiz 01 {move}: {t / n:.3f} + {math.sqrt(2) * math.sqrt(math.log(10) / n):.3f} = {ucb1(t / n, 10, n, math.sqrt(2)):.3f}")


# MCTS with UCT (slides 24-26) on Nim: take 1-3 stones, whoever takes the last stone wins.
class Node:
    def __init__(self, stones, parent=None, move=None):
        self.stones, self.parent, self.move = stones, parent, move
        self.children, self.untried = [], [m for m in (1, 2, 3) if m <= stones]
        self.Q, self.N = 0.0, 0  # total reward for the player who moved INTO this node, visits


def best_uct(node, c):
    return max(node.children, key=lambda ch: ch.Q / ch.N + c * math.sqrt(math.log(node.N) / ch.N))


def mcts(stones, iterations, c=math.sqrt(2), rng=random.Random(0)):
    root = Node(stones)
    for _ in range(iterations):
        node = root
        while not node.untried and node.children:          # 1. selection (tree policy)
            node = best_uct(node, c)
        if node.untried:                                    # 2. expansion
            move = node.untried.pop()
            child = Node(node.stones - move, node, move)
            node.children.append(child)
            node = child
        s, mover_wins = node.stones, True                   # 3. simulation (random default policy);
        while s > 0:                                        # if s == 0 the mover took the last stone
            s -= rng.randint(1, min(3, s))
            mover_wins = not mover_wins
        reward = 1.0 if mover_wins else 0.0
        while node is not None:                             # 4. backpropagation
            node.N += 1
            node.Q += reward
            reward = 1.0 - reward                           # alternate viewpoints up the tree
            node = node.parent
    return max(root.children, key=lambda ch: ch.N)          # robust child: most visited


best = mcts(10, 3000)
print("Nim with 10 stones: MCTS takes", best.move, "| visits:", sorted((ch.move, ch.N) for ch in best.parent.children))
# iteration 4: S1 = 22.10, S2 = 12.10
# iteration 5 with averages: S1 = 11.67, S2 = 12.35
# quiz 01 A: 0.667 + 1.239 = 1.906
# quiz 01 B: 0.500 + 1.517 = 2.017
# quiz 01 C: 0.800 + 0.960 = 1.760
# Nim with 10 stones: MCTS takes 2 | visits: [(1, 139), (2, 2812), (3, 49)]
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Vì sao cần MCTS**: hạn chế của minimax (hệ số phân nhánh, hàm đánh giá) (S5).
> - **Bốn bước** của một vòng và **tree policy và default policy** (S9–S22).
> - **UCB1 / UCT**: công thức, vai trò của C, khám phá và khai thác; tính giá trị (S23–S31).
> - **Chạy tay các vòng MCTS**, cập nhật tổng thưởng và số lần thăm dọc đường đi (S30–S39).
> - **Tiêu chí chọn nước cuối**: max, robust, max-robust, secure child (S15–S16).
> - **Điểm mạnh và điểm yếu** của MCTS so với minimax.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **MCTS không tìm kiếm toàn bộ cây**; nó lấy mẫu. Ước lượng của nó tốt dần lên khi có thêm vòng lặp và chỉ chính xác ở giới hạn.
- **Tree policy ≠ default policy.** Tree policy (UCT) cân bằng khám phá và khai thác bên trong cây đã lưu; default policy (rollout ngẫu nhiên) chơi tiếp bên ngoài cây và không được lưu lại.
- **Dùng phần thưởng trung bình $Q/N$** trong UCB1/UCT, không dùng tổng $Q$.
- **Node con chưa thăm có UCB1 = ∞**, nên mọi node con đều được thử một lần trước khi bất kỳ node nào được thử lần hai.
- **Nước đi cuối cùng thường là node con được thăm nhiều nhất** (robust child), không phải node có UCB1 cao nhất — việc khám phá bị tắt ($c = 0$) khi chọn nước cuối cùng.
- **Phần thưởng hai người chơi luân phiên**: thắng đối với người chơi ở một mức là thua đối với người chơi ở mức trên.

## Tóm tắt

- MCTS phát triển một game tree một phần, bất đối xứng, bằng cách lặp lại selection, expansion, simulation và backpropagation trong một ngân sách.
- Mỗi node lưu tổng phần thưởng $Q$ và số lần thăm $N$; UCT/UCB1, $Q/N + C\sqrt{\ln N_{\text{parent}} / N}$, cân bằng khai thác và khám phá.
- Default policy chơi các rollout ngẫu nhiên (hoặc đã học, nhanh) đến trạng thái kết thúc; AlphaGo kết hợp rollout với value network, AlphaZero chỉ dùng mạng.
- Nước đi cuối cùng được chọn theo max, robust, max-robust hoặc secure child.
- MCTS không cần evaluation function, là thuật toán anytime, và mở rộng được tới các trò chơi khổng lồ như cờ vây.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **Monte Carlo tree search (MCTS)** (tìm kiếm cây Monte Carlo) | xây một phần cây trò chơi được dẫn dắt bởi các playout ngẫu nhiên |
| **selection / expansion / simulation / backpropagation** | bốn bước của một vòng MCTS: chọn, mở rộng, mô phỏng, lan truyền ngược |
| **playout (rollout)** | một ván nhanh chơi tới cuối bằng một chính sách đơn giản (thường ngẫu nhiên) |
| **tree policy** | cách chọn nước bên trong cây đã lưu (ví dụ UCT) |
| **default policy** | cách chọn nước trong lúc playout |
| **UCB1 / UCT** | thưởng trung bình cộng một phần thưởng khám phá giảm dần theo số lần thăm |
| **exploration vs exploitation** (khám phá và khai thác) | thử các nước ít được thử và dùng các nước trông tốt nhất |
| **robust child** | nút con được thăm nhiều nhất, thường là lựa chọn cuối cùng |

## Câu hỏi ôn tập

1. Nêu hai hạn chế của minimax mà MCTS khắc phục.
2. Kể tên và mô tả bốn bước của một vòng lặp MCTS. Bước nào thuộc tree policy?
3. Mỗi node lưu hai thống kê nào, và mỗi thống kê cho biết điều gì?
4. Viết công thức UCT và giải thích từng số hạng. $C$ lớn hơn có tác dụng gì?
5. Vì sao node con chưa thăm có UCB1 $= \infty$?
6. Tính lại vòng lặp 4 của ví dụ. Vì sao slide chọn $S_1$?
7. Vòng lặp 5 thay đổi thế nào nếu $V_i$ được tính là trung bình?
8. Tính UCB1 cho ba nước đi của Quiz 01 và cho biết nước nào được chọn.
9. So sánh quy tắc max child và robust child.
10. AlphaGo đánh giá một lá thế nào, và AlphaZero đã thay đổi điều đó ra sao?

> [!question]- Đáp án ngắn
> 1. Minimax phải khám phá toàn bộ cây (không khả thi với trò chơi phức tạp) và xử lý không tốt trò chơi thông tin không hoàn hảo hoặc ngẫu nhiên.
> 2. Selection, expansion, simulation, backpropagation (xem Mục 2.2). Selection và expansion tạo thành tree policy.
> 3. $Q$ (tổng phần thưởng: mức hứa hẹn) và $N$ (số lần thăm: mức đã khám phá).
> 4. $Q(v_i)/N(v_i) + C\sqrt{\ln N(v) / N(v_i)}$: phần thưởng trung bình (khai thác) cộng một điểm thưởng giảm dần khi node con được thăm nhiều hơn (khám phá). $C$ lớn hơn thì khám phá nhiều hơn.
> 5. Chia cho $n_i = 0$; theo quy ước, các node con chưa thử được thử trước.
> 6. $22.1$ so với $12.1$: $S_1$ có trung bình cao hơn (20 so với 10) và cùng điểm thưởng khám phá.
> 7. $S_1 = 10 + 2\sqrt{\ln 4 / 2} \approx 11.67 < S_2 \approx 12.35$, nên $S_2$ được chọn.
> 8. A 1.906, B 2.017, C 1.760 → B.
> 9. Max child chọn phần thưởng cao nhất; robust child chọn số lần thăm nhiều nhất. Robust đáng tin cậy hơn vì một trung bình cao với ít lần thăm có thể chỉ là nhiễu.
> 10. $V(S_L) = (1-\alpha) v_0(S_L) + \alpha z_L$ (value network + rollout nhanh). AlphaZero chỉ dùng một mạng residual $f_0(S_L)$ cho ra cả xác suất nước đi.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture2-P2-MCTS (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Tài liệu liệt kê ở slide 40: C. B. Browne và cộng sự, "A survey of Monte Carlo tree search methods", *IEEE Transactions on Computational Intelligence and AI in Games* 4(1), 2012, 1–43 (nguồn của các thuật toán ở slide 14 và 25); "Introduction to Monte Carlo Tree Search: The Game-Changing Algorithm behind DeepMind's AlphaGo" (Analytics Vidhya, 2019); "Monte Carlo tree search: beginners guide" (int8.io); B. Bouzy, *Monte-Carlo Tree Search (MCTS) for Computer Go*, bài giảng, Université Paris Descartes.
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — §5.4 "Monte Carlo Tree Search" (giáo trình trong đề cương).

Bài trước: [[vi/Library/artificial-intelligence/adversarial-search|Bài 2.1]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
