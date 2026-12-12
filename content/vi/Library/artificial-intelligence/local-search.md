---
title: Bài 1.3 — Các chiến lược tìm kiếm cục bộ (Local Search Strategies)
note_id: artificial-intelligence-local-search
lang: vi
type: article
order: 13
sources:
  - Lecture1-P3-Local Search (local teaching source) (slides 1–30)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 4 (§4.1)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 744b4a8deccb
tags:
  - artificial-intelligence
  - search
  - local-search
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture1-P3-Local Search (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] (các cách phát biểu 8-queens) và [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] (tìm kiếm có hệ thống, heuristic, beam search).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Với một số bài toán, đường đi không quan trọng, chỉ trạng thái cuối mới quan trọng: đặt 8 quân hậu sao cho không con nào ăn nhau, xếp lịch thi, thiết kế bố cục mạch. Tìm kiếm có hệ thống của [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] sẽ cần quá nhiều bộ nhớ cho những không gian khổng lồ như vậy. **Tìm kiếm cục bộ (local search)** chỉ giữ một (hoặc vài) trạng thái hiện tại và lặp lại việc chuyển sang một láng giềng tốt hơn. Nó hầu như không tốn bộ nhớ và thường nhanh chóng tìm được lời giải tốt, nhưng có thể bị kẹt. Bài này nói về **leo đồi (hill climbing)** và vì sao nó bị kẹt (cực đại cục bộ, sống núi, cao nguyên), các cách khắc phục (bước ngang, khởi động lại ngẫu nhiên), **mô phỏng luyện kim (simulated annealing)**, **tìm kiếm chùm cục bộ (local beam search)** và **thuật toán di truyền**. Dạng bài thi thường gặp: tính h cho một bàn cờ hậu, làm một bước leo đồi, áp dụng công thức chấp nhận của luyện kim, và tính xác suất chọn lọc.

Đề cương gộp bài này với global search trong chủ đề "Problem solving by Search: Global search and Local search" (đề cương §5). Các chiến lược toàn cục ở Bài 1.2 khám phá state space **một cách có hệ thống** và trả về một **đường đi**. Bài này bỏ cả hai yêu cầu đó: khi chỉ trạng thái cuối cùng là quan trọng, thuật toán có thể chỉ giữ một trạng thái hiện tại (hoặc vài trạng thái) và di chuyển sang các trạng thái lân cận (S2–S4). Nội dung (S2): local search và bài toán tối ưu; các thuật toán local search (hill climbing và các biến thể, simulated annealing, local beam search); evolutionary algorithm.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích khi nào local search phù hợp và nó đánh đổi điều gì so với tìm kiếm có hệ thống;
- chạy steepest-ascent hill climbing trên một trạng thái n-queens, tính $h$ cho các successor;
- giải thích local maximum, ridge và plateau, cùng các cách khắc phục: sideways move, stochastic, first-choice và random-restart hill climbing;
- nêu quy tắc chấp nhận của simulated annealing $e^{\Delta E/T}$ và vai trò của schedule;
- mô tả local beam search, stochastic beam search và các thành phần của genetic algorithm, và tính xác suất chọn tỉ lệ với fitness.

**Lộ trình.**

1. Tìm kiếm cục bộ và bài toán tối ưu (§1).
2. Leo đồi, các kiểu thất bại và cách khắc phục (§2).
3. Mô phỏng luyện kim (§3).
4. Tìm kiếm chùm cục bộ (§4).
5. Thuật toán tiến hóa (di truyền) (§5).
6. Code Python (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] (trạng thái, bài toán 8 quân hậu). Ở §3 bạn cần hàm mũ $e^x$.

## 1. Local search và bài toán tối ưu

**Không phải lúc nào cũng cần đường đi** (S3). Trong nhiều ứng dụng chỉ trạng thái cuối là quan trọng: thiết kế mạch tích hợp, bố trí mặt bằng nhà máy, lập lịch job-shop.

**Các thuật toán local search** (S4) di chuyển từ một trạng thái xuất phát sang các trạng thái lân cận, **không lưu lại đường đi hay tập trạng thái đã reached**. Chúng **không có hệ thống** — có thể không bao giờ khám phá phần không gian chứa lời giải — nhưng có hai ưu điểm chính:

- dùng **rất ít bộ nhớ**;
- tìm được **lời giải hợp lý trong không gian trạng thái lớn hoặc vô hạn**, nơi các thuật toán có hệ thống không phù hợp.

Local search cũng giải các **bài toán tối ưu (optimization problem)**: tìm trạng thái tốt nhất theo một **objective function** (hàm mục tiêu) (S5). Slide 5 vẽ một **state-space landscape** một chiều: trục ngang là trạng thái, độ cao là giá trị mục tiêu. Cực đại hóa nghĩa là tìm đỉnh cao nhất (global maximum); cực tiểu hóa chi phí nghĩa là tìm thung lũng thấp nhất (global minimum).

> [!note] Bổ sung — cực đại giá trị hay cực tiểu chi phí
> Slide dùng cả hai góc nhìn: hill climbing được viết cho một VALUE cần cực đại (S6), còn các ví dụ 8-queens cực tiểu $h$ = số cặp quân hậu tấn công nhau (S7, S9). Hai cách là tương đương: cực đại $-h$ chính là cực tiểu $h$. "Steepest ascent" cho giá trị tương ứng "steepest descent" cho chi phí.

## 2. Hill climbing (leo đồi)

### 2.1 Thuật toán

Hill climbing đi theo hướng **dốc lên nhất (steepest ascent)** và dừng ở một **đỉnh** — trạng thái mà không lân cận nào có giá trị cao hơn (S6):

```text
function HILL-CLIMBING(problem) returns a state that is a local maximum
  current ← problem.INITIAL
  while true do
    neighbor ← a highest-valued successor of current
    if VALUE(neighbor) ≤ VALUE(current) then return current
    current ← neighbor
```

Thuật toán **chỉ giữ một trạng thái hiện tại** và ở mỗi vòng lặp di chuyển sang lân cận tốt nhất (S6).

### 2.2 Hill climbing cho 8-queens

(S7)

- **Complete-state formulation:** cả 8 quân hậu nằm trên bàn cờ, mỗi cột một quân.
- **Successor:** di chuyển một quân hậu sang ô khác trong cùng cột, nên mỗi trạng thái có $8 \times 7 = 56$ successor.
- **Chi phí heuristic:** $h(n)$ = số cặp quân hậu tấn công nhau (trực tiếp hoặc gián tiếp); global minimum có $h(n) = 0$.

Trên slide 7, trạng thái hiện tại là $(c_1, \dots, c_8) = (4, 3, 2, 5, 4, 3, 2, 3)$ — $c_i$ là hàng của quân hậu ở cột $i$ — với $h = 17$. Mỗi ô trên bàn cờ ghi giá trị $h$ của successor có được khi chuyển quân hậu của cột đó tới ô ấy. **Có tám nước đi cùng đạt giá trị tốt nhất $h = 12$**; hill climbing chọn một trong số đó.

> [!example] Bổ sung — đếm số cặp tấn công
> Hai quân hậu ở cột $i < j$ tấn công nhau khi $c_i = c_j$ (cùng hàng) hoặc $|c_i - c_j| = j - i$ (cùng đường chéo). Với $(4, 3, 2, 5, 4, 3, 2, 3)$: các cặp cùng hàng là (1,5), (2,6), (2,8), (6,8), (3,7) — 5 cặp; 12 cặp còn lại đến từ đường chéo, tổng cộng 17. Một chương trình kiểm tra cả $\binom{8}{2} = 28$ cặp (Mục 6) xác nhận $h = 17$ và successor tốt nhất trong 56 successor có $h = 12$, đạt được bằng 8 nước đi khác nhau.

### 2.3 Vì sao hill climbing bị kẹt

Hill climbing còn được gọi là **greedy local search** (tìm kiếm cục bộ tham lam): nó chộp lấy một lân cận tốt mà không tính trước (S8). Nó cải thiện một trạng thái tồi rất nhanh — với 8-queens (khoảng 17 triệu trạng thái, $8^8 = 16{,}777{,}216$) nó mất **trung bình 4 bước khi thành công và 3 bước khi bị kẹt** (S8) — nhưng có thể bị kẹt tại (S8–S10):

- **Local maximum** (hoặc minimum khi xét chi phí): mọi lân cận đều tệ hơn. Trạng thái $(1, 6, 2, 5, 7, 4, 8, 3)$ có $h = 1$ và mọi successor đều có chi phí cao hơn, nên nó là một local minimum (S9).
- **Ridge** (sống núi): một dãy local maximum tăng dần, ví dụ một lưới trạng thái nằm trên sống núi dốc lên từ trái sang phải; từ mỗi local maximum, mọi hành động khả dụng đều dẫn xuống dốc (S9).
- **Plateau** (cao nguyên): vùng bằng phẳng nơi mọi lân cận có cùng giá trị — có thể là local maximum phẳng hoặc một **shoulder** (vai) mà từ đó vẫn có thể tiến tiếp.

Các bài toán thực tế và bài toán NP-hard thường có **số lượng local maximum theo hàm mũ** (S10).

### 2.4 Khắc phục tính chưa tối ưu

**Sideways move** (bước đi ngang) (S11): cho phép di chuyển sang lân cận có *cùng* giá trị, để quá trình tìm kiếm vượt qua plateau (không giúp được trên local maximum phẳng). Số bước đi ngang liên tiếp phải được giới hạn, nếu không quá trình có thể đi lang thang mãi. Trên 8-queens, cách này nâng tỉ lệ bài toán giải được **từ 14% lên 94%**, với cái giá khoảng **21 bước cho mỗi lần thành công và 64 bước cho mỗi lần thất bại** (S11).

Ba biến thể khác (S12):

| Biến thể | Ý tưởng | Khi nào hữu ích |
| --- | --- | --- |
| **Stochastic hill climbing** | chọn ngẫu nhiên trong các bước đi lên; xác suất có thể tăng theo độ dốc | hội tụ chậm hơn nhưng tìm được lời giải tốt hơn trên một số landscape |
| **First-choice hill climbing** | sinh successor ngẫu nhiên cho đến khi có một successor tốt hơn trạng thái hiện tại | trạng thái có rất nhiều (ví dụ hàng nghìn) successor |
| **Random-restart hill climbing** | chạy hill climbing từ các trạng thái đầu ngẫu nhiên cho đến khi tìm được goal | nếu mỗi lần chạy thành công với xác suất $p$, số lần khởi động lại kỳ vọng là $1/p$ |

> [!example] Bổ sung — tái hiện con số 14% và 94%
> Code Python ở Mục 6 chạy steepest-descent hill climbing từ 1,000 trạng thái 8-queens ngẫu nhiên (mỗi cột một quân, hòa thì chọn ngẫu nhiên). Không có sideways move, nó giải được 14.1%; cho phép tối đa 100 bước đi ngang liên tiếp, nó giải được 94.4% — khớp với 14% và 94% trên slide. Với $p \approx 0.14$, random restart cần trung bình khoảng $1/0.14 \approx 7$ lần chạy.

### 2.5 Bài tập: Quiz 01 — 4-queens (S13)

Trạng thái đầu có cả bốn quân hậu ở hàng trên cùng. Áp dụng hill climbing với $h$ = số cặp quân hậu tấn công nhau.

> [!example]- Bổ sung — một lời giải mẫu (mở ra sau khi đã tự làm)
> Đánh số hàng từ 1 (dưới cùng) đến 4 (trên cùng), trạng thái đầu là $(4, 4, 4, 4)$ với $h = 6$ (cả 6 cặp cùng hàng). Khi hòa, ưu tiên cột trái nhất, rồi đến hàng thấp nhất:
> 1. $(4, 4, 4, 4)$, $h = 6$ → successor tốt nhất: chuyển quân hậu 2 xuống hàng 1 → $(4, 1, 4, 4)$, $h = 3$.
> 2. → chuyển quân hậu 1 xuống hàng 3 → $(3, 1, 4, 4)$, $h = 1$.
> 3. → chuyển quân hậu 4 xuống hàng 2 → $(3, 1, 4, 2)$, $h = 0$ — một lời giải.
>
> Xét mọi cách chọn khi hòa, steepest descent từ trạng thái đầu này luôn kết thúc ở một trong hai lời giải của 4-queens, $(3, 1, 4, 2)$ hoặc $(2, 4, 1, 3)$ (đã kiểm tra bằng chương trình). Quy tắc hòa khác cho cùng số bước hoặc một lời giải khác, nên hãy nêu rõ quy tắc của bạn khi làm bài thi.

> [!question]- Tự kiểm tra — leo đồi
> - Leo đồi dốc nhất làm gì, và khi nào dừng? *Chuyển sang láng giềng tốt nhất; dừng khi không láng giềng nào tốt hơn (một đỉnh, có thể chỉ là cục bộ) (S6).*
> - Cao nguyên và cực đại cục bộ khác nhau thế nào? *Trên cao nguyên (vai đồi) vẫn có thể tiến bộ ở phía xa, nên bước ngang có ích; ở một cực đại cục bộ phẳng thì không có láng giềng nào tốt hơn ở gần (S8–S10).*
> - Vì sao leo đồi khởi động lại ngẫu nhiên gần như chắc chắn thành công sau cùng? *Mỗi lần khởi động lại là một lần thử độc lập; nếu xác suất thành công mỗi lần là p thì số lần thử kỳ vọng là 1/p (S11–S12).*

## 3. Simulated annealing (mô phỏng luyện kim)

**Ý tưởng** (S14): kết hợp hill climbing với một **bước đi ngẫu nhiên (random walk)** để vừa hiệu quả vừa complete. Tên gọi xuất phát từ quá trình ủ (annealing) trong luyện kim (sản xuất thép): kim loại được nung nóng rồi làm nguội từ từ để ổn định ở cấu trúc có năng lượng thấp.

```text
function SIMULATED-ANNEALING(problem, schedule) returns a solution state
  current ← problem.INITIAL
  for t = 1 to ∞ do
    T ← schedule(t)
    if T = 0 then return current
    next ← a randomly selected successor of current
    ΔE ← VALUE(next) – VALUE(current)
    if ΔE > 0 then current ← next
    else current ← next only with probability e^(ΔE/T)
```

(S15) — `schedule` ánh xạ thời gian $t$ sang "nhiệt độ" $T$.

- Một bước **cải thiện** ($\Delta E > 0$) luôn được chấp nhận.
- Một bước **làm tệ đi** ($\Delta E \le 0$) được chấp nhận với xác suất $e^{\Delta E / T}$, càng nhỏ khi bước đi càng tệ ($\Delta E$ càng âm) và khi nhiệt độ càng thấp.

Slide 16 minh họa simulated annealing trên bài toán người du lịch (TSP).

> [!example] Bổ sung — xác suất chấp nhận bằng số cụ thể
> Một bước làm giá trị giảm 2 ($\Delta E = -2$) được chấp nhận với xác suất $e^{-2/10} \approx 0.819$ ở $T = 10$, nhưng chỉ $e^{-2/1} \approx 0.135$ ở $T = 1$. Lúc đầu ($T$ cao) quá trình tìm kiếm di chuyển gần như tự do và có thể thoát khỏi local maximum; khi $T \to 0$ nó hoạt động giống hill climbing. Giáo trình bổ sung rằng nếu $T$ giảm đủ chậm thì global optimum được tìm thấy với xác suất tiến tới 1 (AIMA §4.1.2); slide không nêu điều này.

## 4. Local beam search

Chỉ giữ một trạng thái là một phản ứng cực đoan trước giới hạn bộ nhớ (S17). **Local beam search** giữ $k$ trạng thái:

1. bắt đầu với $k$ trạng thái sinh ngẫu nhiên;
2. ở mỗi bước, sinh **mọi successor của cả $k$ trạng thái**;
3. nếu có successor là goal thì dừng; nếu không, giữ **$k$ successor tốt nhất trong toàn bộ danh sách** rồi lặp lại (S17).

Thuật toán nhanh chóng bỏ những hướng tìm kiếm không hiệu quả và dồn tài nguyên vào nơi tiến triển tốt nhất (S18, minh họa với $k = 3$).

- **Khác với random restart** (S19): $k$ quá trình tìm kiếm không độc lập — thông tin hữu ích được truyền giữa các luồng song song, vì chúng cạnh tranh $k$ vị trí.
- **Điểm yếu** (S19): thiếu đa dạng — $k$ trạng thái có thể tụ lại trong một vùng nhỏ, khiến quá trình tìm kiếm thành một phiên bản hill climbing tốn kém.
- **Stochastic beam search** (S19) chọn $k$ successor **ngẫu nhiên, với xác suất tăng theo giá trị**, để giữ sự đa dạng.

> [!note] Bổ sung — beam search và $k$ lần random restart
> Với $k$ lần khởi động lại độc lập, một lượt chạy bị kẹt trên một ngọn đồi kém vẫn giữ phần công việc của nó. Trong beam search, nếu một trạng thái sinh ra nhiều successor rất tốt còn trạng thái khác chỉ sinh successor kém, thế hệ tiếp theo sẽ được lấp chủ yếu từ trạng thái thứ nhất — quá trình tìm kiếm tập trung vào vùng hứa hẹn.

> [!question]- Tự kiểm tra — luyện kim và tìm kiếm chùm
> - Một bước làm giá trị giảm ΔE = −2. Với xác suất chấp nhận $e^{\Delta E/T}$, xác suất bằng bao nhiêu khi T = 4 và khi T = 1? *$e^{-0.5} \approx 0.61$; $e^{-2} \approx 0.14$: bước xấu hiếm dần khi T giảm (S14–S15).*
> - Tìm kiếm chùm cục bộ với k trạng thái có giống k lần khởi động lại ngẫu nhiên không? *Không: k trạng thái dùng chung một tập láng giềng, nên công sức dồn về các vùng hứa hẹn nhất (S17–S19).*

## 5. Evolutionary algorithm (thuật toán tiến hóa)

### 5.1 Ý tưởng

Evolutionary algorithm là **các biến thể của stochastic beam search**, lấy cảm hứng từ **chọn lọc tự nhiên** (S20): một quần thể (population) các cá thể (trạng thái); những cá thể thích nghi nhất (giá trị cao nhất) sinh ra con cháu (successor) tạo nên thế hệ tiếp theo.

**Genetic algorithm trên 8-queens** (S21). Fitness = số cặp quân hậu **không** tấn công nhau (tối đa $\binom{8}{2} = 28$):

| (a) Quần thể ban đầu | (b) Fitness | Tỉ lệ | (c)–(d) Chọn lọc và lai ghép | (e) Sau đột biến |
| --- | --- | --- | --- | --- |
| 24748552 | 24 | 31% | 327\|52411 × 247\|48552 → 32748552, 24752411 | 32748**1**52, 24752411 |
| 32752411 | 23 | 29% | 32752\|411 × 24415\|124 → 32752124, 24415411 | 32**2**52124, 2441541**7** |
| 24415124 | 20 | 26% | | |
| 32543213 | 11 | 14% | | |

Tỉ lệ bằng fitness chia cho tổng $24 + 23 + 20 + 11 = 78$. Ở (c), 32752411 được chọn hai lần còn 32543213 không được chọn lần nào.

### 5.2 Các thành phần

(S22–S27)

- **Biểu diễn cá thể** (S22): genetic algorithm dùng chuỗi trên bảng chữ cái hữu hạn; genetic programming dùng một chương trình máy tính; evolution strategies dùng một dãy số thực. Một trạng thái 8-queens có thể là chuỗi chữ số `16257483` hoặc chuỗi nhị phân `000 101 001 100 110 011 111 010` (mỗi nhóm 3 bit là số hàng trừ 1).
- **Kích thước quần thể** (S23): bắt đầu với $k$ trạng thái sinh ngẫu nhiên.
- **Fitness function** (S23): một objective function chấm điểm mỗi trạng thái; càng cao càng tốt.
- **Mixing number $\rho$** (S23): số cha mẹ tạo nên một cá thể con. $\rho = 1$ là stochastic beam search; $\rho = 2$ là phổ biến nhất.
- **Selection** (chọn lọc) (S24): chọn cha mẹ, ví dụ với xác suất tỉ lệ với fitness — phương pháp **roulette wheel** (bánh xe quay). Ví dụ ở slide 24: năm cá thể với tỉ lệ fitness 31%, 5%, 38%, 12%, 14%.
- **Recombination** (lai ghép) (S25–S26): chọn ngẫu nhiên một **crossover point** (điểm lai), cắt hai chuỗi cha mẹ và hoán đổi các phần để tạo hai con. Crossover thường tạo **bước nhảy lớn** trong state space ở giai đoạn đầu, khi quần thể còn đa dạng. Slide 26 cho thấy hai cha mẹ 8-queens và đứa con đầu tiên: các cột trước điểm lai lấy từ một cha/mẹ, phần còn lại lấy từ người kia.
- **Mutation rate** (tỉ lệ đột biến) (S27): tần suất con cái bị đột biến ngẫu nhiên; mỗi bit bị lật với xác suất bằng tỉ lệ đột biến.
- **Thế hệ tiếp theo** (S27): chỉ gồm con cái mới, hoặc thêm vài cha mẹ điểm cao nhất. **Elitism** giữ lại cha mẹ tốt nhất, nên fitness tổng thể không bao giờ giảm. **Culling** loại mọi cá thể dưới một ngưỡng, có thể giúp tăng tốc (Baum và cộng sự, 1995, được trích trên slide).

```text
function GENETIC-ALGORITHM(population, fitness) returns an individual
  repeat
    weights ← WEIGHTED-BY(population, fitness)
    population2 ← empty set
    for i = 1 to SIZE(population) do
      parent1, parent2 ← WEIGHTED-RANDOM-CHOICES(population, weights, 2)
      child ← REPRODUCE(parent1, parent2)
      if (small random probability) then child ← MUTATE(child)
      add child to population2
    population ← population2
  until some individual is fit enough, or enough time has elapsed
  return the best individual in population, according to fitness

function REPRODUCE(parent1, parent2) returns an individual
  n ← LENGTH(parent1)
  c ← random number from 1 to n
  return APPEND(SUBSTRING(parent1, 1, c), SUBSTRING(parent2, c+1, n))
```

(S29)

### 5.3 Đánh giá genetic algorithm

(S30)

- Crossover cho khả năng **khám phá ngẫu nhiên tốt hơn** local search.
- Chúng dựa vào **rất ít tri thức chuyên ngành**.
- Chúng có **nhiều tham số cần tinh chỉnh** (kích thước quần thể, mixing number, chọn lọc, lai ghép, tỉ lệ đột biến, …), và khó tái tạo hiệu năng từ bài toán này sang bài toán khác.
- Thiếu các nghiên cứu thực nghiệm tốt so sánh với các phương pháp đơn giản hơn: chúng hữu ích trên một số (nhỏ?) tập bài toán, nhưng không có bằng chứng thuyết phục rằng GA tốt hơn **hill climbing với random restart** nói chung.

### 5.4 Bài tập: Quiz 02 — tính điểm fitness (S28)

4-queens, mỗi cột một quân hậu, trạng thái = 4 chữ số cho biết hàng của từng quân hậu (1–4). $Fit(n)$ = số cặp quân hậu không tấn công nhau. Thế hệ hiện tại: S1 = 2341, S2 = 2132, S3 = 1232, S4 = 4321. Tính $Fit(n)$ và xác suất được chọn.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> Có $\binom{4}{2} = 6$ cặp. Đếm số cặp tấn công nhau, rồi $Fit = 6 - \text{số cặp tấn công}$:
>
> | Trạng thái | Các cặp tấn công (theo cột) | $Fit$ | $P(\text{được chọn})$ |
> | --- | --- | --- | --- |
> | S1 = 2341 | (1,2), (1,3), (2,3), (2,4) — đều theo đường chéo | 2 | 2/6 ≈ 33.3% |
> | S2 = 2132 | (1,2), (3,4) đường chéo; (1,4) cùng hàng | 3 | 3/6 = 50.0% |
> | S3 = 1232 | (1,2), (1,3), (2,3), (3,4) đường chéo; (2,4) cùng hàng | 1 | 1/6 ≈ 16.7% |
> | S4 = 4321 | cả 6 cặp — một đường chéo | 0 | 0/6 = 0% |
>
> Tổng fitness $2 + 3 + 1 + 0 = 6$; mỗi xác suất là $Fit / 6$, nên S4 không bao giờ được chọn. Ví dụ kiểm tra với S1, cặp (1,4): hàng 2 và 1 chênh nhau 1 nhưng cột chênh nhau 3, nên chúng không tấn công nhau. Mọi giá trị đều đã được kiểm tra bằng chương trình.

> [!question]- Tự kiểm tra — thuật toán di truyền
> - Bốn cá thể có độ thích nghi 24, 23, 20 và 11. Xác suất được chọn theo tỉ lệ độ thích nghi là bao nhiêu? *Tổng 78: khoảng 31%, 29%, 26% và 14% (S22–S29).*
> - Với 8 quân hậu, độ thích nghi GA liên hệ thế nào với chi phí leo đồi h? *Độ thích nghi = số cặp không ăn nhau = C(8, 2) − h = 28 − h.*
> - Nêu các thành phần của một GA. *Quần thể cá thể, hàm thích nghi, chọn lọc, lai ghép (crossover), đột biến (S22–S29).*

## 6. Bổ sung — hill climbing và fitness bằng Python

```python
import random


def attacking_pairs(state):
    """h(n): pairs of queens attacking each other; state[i] = row of the queen in column i."""
    n = len(state)
    return sum(1 for i in range(n) for j in range(i + 1, n)
               if state[i] == state[j] or abs(state[i] - state[j]) == j - i)


def neighbours(state):
    """Move one queen to another square of its column: n * (n - 1) successors."""
    n = len(state)
    for col in range(n):
        for row in range(1, n + 1):
            if row != state[col]:
                yield state[:col] + (row,) + state[col + 1:]


def hill_climbing(state, max_sideways=0, rng=random):
    """Steepest-descent hill climbing on h (slide 6), optionally with sideways moves (slide 11)."""
    sideways = 0
    while True:
        current = attacking_pairs(state)
        scored = [(attacking_pairs(s), s) for s in neighbours(state)]
        best = min(value for value, _ in scored)
        if best > current or (best == current and sideways >= max_sideways):
            return state, current
        sideways = sideways + 1 if best == current else 0
        state = rng.choice([s for value, s in scored if value == best])  # break ties at random


def fitness(state):
    """Number of non-attacking pairs (slides 21 and 28)."""
    n = len(state)
    return n * (n - 1) // 2 - attacking_pairs(state)


# Slide 7 state: h = 17, best successors have h = 12.
print(attacking_pairs((4, 3, 2, 5, 4, 3, 2, 3)), min(map(attacking_pairs, neighbours((4, 3, 2, 5, 4, 3, 2, 3)))))

# Quiz 02 (slide 28): fitness and selection probabilities.
generation = {"S1": "2341", "S2": "2132", "S3": "1232", "S4": "4321"}
scores = {name: fitness(tuple(map(int, s))) for name, s in generation.items()}
total = sum(scores.values())
print({name: f"{v}/{total}" for name, v in scores.items()})

# Success rate of hill climbing on random 8-queens states (compare slides 8 and 11).
rng = random.Random(0)
for max_sideways in (0, 100):
    solved = sum(hill_climbing(tuple(rng.randint(1, 8) for _ in range(8)), max_sideways, rng)[1] == 0
                 for _ in range(1000))
    print(f"max_sideways={max_sideways}: {solved / 10:.1f}% solved")
# 17 12
# {'S1': '2/6', 'S2': '3/6', 'S3': '1/6', 'S4': '0/6'}
# max_sideways=0: 14.1% solved
# max_sideways=100: 94.4% solved
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Khi nào dùng tìm kiếm cục bộ**, và phải hy sinh gì (tính đầy đủ, đường đi) (S3–S5).
> - **Tính h** (số cặp ăn nhau) cho một trạng thái n quân hậu và láng giềng tốt nhất; làm một bước leo đồi (S7, quiz S13).
> - **Cực đại cục bộ, sống núi, cao nguyên**; cách khắc phục: bước ngang, ngẫu nhiên, chọn láng giềng đầu tiên, khởi động lại ngẫu nhiên (S8–S12).
> - **Mô phỏng luyện kim**: quy tắc chấp nhận $e^{\Delta E/T}$, vai trò của lịch giảm nhiệt (S14–S15).
> - **Tìm kiếm chùm cục bộ và tìm kiếm chùm ngẫu nhiên** (S17–S19).
> - **Thuật toán di truyền**: biểu diễn, độ thích nghi, xác suất chọn lọc, điểm lai ghép, đột biến (S20–S30, quiz S28).
> - Phân biệt **độ thích nghi (càng cao càng tốt)** với **chi phí h (càng thấp càng tốt)**.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Local search không phải "tìm kiếm kém".** Nó là công cụ đúng khi đường đi không quan trọng và không gian rất lớn; nó đánh đổi tính complete để lấy bộ nhớ và tốc độ.
- **Hill climbing dừng ở đỉnh đầu tiên**, không phải đỉnh cao nhất. Kết quả phụ thuộc vào trạng thái đầu và cách xử lý hòa.
- **Plateau ≠ local maximum.** Sideways move giúp trên shoulder (vẫn có thể tiến tiếp) nhưng không giúp trên local maximum phẳng.
- **Simulated annealing cố ý chấp nhận bước đi tệ**, với xác suất $e^{\Delta E/T}$; bước đi tốt luôn được chấp nhận.
- **Local beam search ≠ $k$ lần restart độc lập.** $k$ trạng thái dùng chung một tập successor, nên công sức dồn về vùng hứa hẹn.
- **Mixing number $\rho = 1$** biến genetic algorithm thành stochastic beam search: không kết hợp cha mẹ thì không có crossover.
- **Fitness và chi phí.** Fitness của GA đếm số cặp *không* tấn công (càng cao càng tốt); $h$ của hill climbing đếm số cặp *tấn công* (càng thấp càng tốt). Với $n$ quân hậu, $Fit = \binom{n}{2} - h$.

## Tóm tắt

- Local search giữ một hoặc vài trạng thái hiện tại, tốn ít bộ nhớ và hoạt động trong không gian rất lớn, nhưng không có hệ thống; nó phù hợp với bài toán tối ưu mà chỉ trạng thái cuối là quan trọng.
- Hill climbing di chuyển tới lân cận tốt nhất và dừng ở một đỉnh; nó bị kẹt tại local maximum, ridge và plateau. Sideways move, các biến thể stochastic, first-choice và random-restart giúp giảm nhẹ vấn đề (8-queens: 14% → 94% với sideways move; random restart cần $1/p$ lần chạy).
- Simulated annealing chấp nhận bước đi tệ hơn với xác suất $e^{\Delta E/T}$, với $T$ giảm dần theo thời gian.
- Local beam search giữ $k$ successor tốt nhất; stochastic beam search lấy mẫu chúng để giữ đa dạng.
- Genetic algorithm thêm quần thể, chọn lọc tỉ lệ với fitness, lai ghép và đột biến; nó cần ít tri thức chuyên ngành nhưng nhiều tham số, và chưa được chứng minh tốt hơn hill climbing với random restart nói chung.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **local search** (tìm kiếm cục bộ) | giữ một hoặc vài trạng thái hiện tại và chuyển sang láng giềng |
| **objective function** (hàm mục tiêu) | giá trị cần cực đại (hoặc chi phí cần cực tiểu) |
| **hill climbing** (leo đồi) | luôn chuyển sang láng giềng tốt nhất; dừng ở đỉnh |
| **local maximum** (cực đại cục bộ) | trạng thái tốt hơn mọi láng giềng nhưng không tốt nhất toàn cục |
| **plateau / shoulder / ridge** (cao nguyên / vai đồi / sống núi) | vùng phẳng / vùng phẳng có lối đi lên / vùng hẹp đi lên khó theo từng bước |
| **random-restart hill climbing** (leo đồi khởi động lại ngẫu nhiên) | chạy leo đồi nhiều lần từ các điểm xuất phát ngẫu nhiên |
| **simulated annealing** (mô phỏng luyện kim) | đôi khi chấp nhận bước xấu hơn, ít dần khi nhiệt độ giảm |
| **local beam search** (tìm kiếm chùm cục bộ) | giữ k trạng thái tốt nhất trong mọi láng giềng |
| **genetic algorithm** (thuật toán di truyền) | tiến hóa một quần thể bằng chọn lọc, lai ghép và đột biến |
| **fitness** (độ thích nghi) | một cá thể tốt tới đâu (càng cao càng tốt) |

## Câu hỏi ôn tập

1. Nêu hai ưu điểm và một nhược điểm của local search so với tìm kiếm có hệ thống ở Bài 1.2.
2. Trong complete-state formulation của 8-queens, một trạng thái có bao nhiêu successor, và $h$ là gì?
3. Tính $h$ cho $(4, 3, 2, 5, 4, 3, 2, 3)$ và giải thích vì sao $(1, 6, 2, 5, 7, 4, 8, 3)$ là một local minimum.
4. Phân biệt local maximum, ridge và plateau. Sideways move giải quyết trường hợp nào?
5. Nếu một lần chạy hill climbing thành công với xác suất $p = 0.25$, random restart cần trung bình bao nhiêu lần chạy?
6. Khi nào first-choice hill climbing tốt hơn steepest ascent?
7. Trong simulated annealing, tính xác suất chấp nhận $\Delta E = -3$ ở $T = 6$ và ở $T = 1$.
8. Local beam search khác với chạy song song $k$ lần random restart ở điểm nào? Stochastic beam search dùng để làm gì?
9. Kể tên các thành phần của genetic algorithm và mixing number $\rho$ điều khiển điều gì.
10. Thực hiện crossover giữa 24748552 và 32752411 tại điểm $c = 4$.
11. Vì sao crossover tạo bước nhảy lớn ở đầu quá trình tìm kiếm và bước nhỏ hơn về sau?
12. Elitism và culling khác nhau thế nào?

> [!question]- Đáp án ngắn
> 1. Ít bộ nhớ; hoạt động trong không gian lớn hoặc vô hạn. Không có hệ thống: có thể bỏ sót lời giải tồn tại (không complete), và không cho đường đi.
> 2. $8 \times 7 = 56$; $h$ = số cặp quân hậu tấn công nhau.
> 3. $h = 17$ (5 cặp cùng hàng + 12 cặp đường chéo). Trạng thái thứ hai có $h = 1$ và cả 56 successor đều có $h \ge 2$.
> 4. Local maximum: mọi lân cận đều tệ hơn. Ridge: một dãy local maximum tăng dần, khó leo bằng từng bước đơn lẻ. Plateau: vùng phẳng (local maximum phẳng hoặc shoulder). Sideways move giải quyết plateau (shoulder).
> 5. $1/p = 4$.
> 6. Khi trạng thái có rất nhiều successor (hàng nghìn), nên sinh hết chúng ở mỗi bước là quá tốn kém.
> 7. $e^{-3/6} = e^{-0.5} \approx 0.607$; $e^{-3} \approx 0.050$.
> 8. Beam search giữ $k$ trạng thái tốt nhất trong mọi successor của mọi trạng thái, nên thông tin được chia sẻ; stochastic beam search lấy mẫu successor theo giá trị để tránh việc cả $k$ trạng thái tụ lại một chỗ.
> 9. Biểu diễn, quần thể (kích thước $k$), fitness function, mixing number, chọn lọc, lai ghép (crossover), tỉ lệ đột biến, thành phần thế hệ sau. $\rho$ là số cha mẹ của mỗi cá thể con.
> 10. 2474\|8552 và 3275\|2411 → 24742411 và 32758552.
> 11. Ban đầu quần thể đa dạng nên cha mẹ khác nhau nhiều và con ở xa cả hai; về sau quần thể hội tụ và cha mẹ giống nhau.
> 12. Elitism giữ vài cha mẹ tốt nhất ở thế hệ sau (fitness không bao giờ giảm); culling loại mọi cá thể dưới một ngưỡng.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture1-P3-Local Search (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 4, §4.1 "Local Search and Optimization Problems". Hình vẽ, số liệu và pseudocode trên slide bám theo mục này (nhận xét; slide không ghi rõ).
- Baum và cộng sự (1995), được trích ở slide 27 về culling; slide không ghi đầy đủ tài liệu.

Bài trước: [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
