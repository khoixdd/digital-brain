---
title: Ôn thi
note_id: artificial-intelligence-study-review
lang: vi
type: article
sources:
  - Lecture notes of this site (see links below)
created: 2026-12-08
modified: 2026-12-13
content_status: draft
review_status: unreviewed
translation_status: current
source_revision: "a3e97e9736e2"
tags:
  - artificial-intelligence
  - exam-prep
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Chưa hoàn thiện
> Trang này được bổ sung dần theo các ghi chú bài giảng. Hiện tại bao gồm Bài 1.1–1.4, 2.1–2.2, 3, 4.1–4.3, 5.1–5.2, 6.1, CNN (7.1), GNN (7.2) và RL (8). Trang chứa tài liệu ôn tập, không chứa thông tin về lịch thi, hình thức thi hay cách chấm điểm.

## Cách dùng trang này

Bắt đầu với phần tóm tắt và câu hỏi ôn tập của từng ghi chú, cùng khung **Trọng tâm thi** nếu có. Đây là công cụ tự học, không phải dự đoán nội dung thi. Sau đó, với mỗi bài: tự kiểm tra từng mục trong danh sách mà không nhìn ghi chú, sau đó trả lời các câu hỏi luyện tập trên giấy. Mỗi mục đều dẫn về phần tương ứng trong ghi chú bài giảng.

## Bài 1.1 — Phát biểu bài toán tìm kiếm

Ghi chú: [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]]

**Danh sách kiểm tra**

- [ ] Nêu bốn giai đoạn giải quyết vấn đề và kết quả của từng giai đoạn.
- [ ] Viết sáu thành phần của một search problem với ký hiệu đúng: $\textit{Actions}(s)$, $\textit{Result}(s, a)$, $\textit{Action-Cost}(s, a, s')$.
- [ ] Định nghĩa abstraction *valid* và *useful*.
- [ ] Phát biểu vacuum world, 8-puzzle, 8-queens (cả hai cách incremental) và bài toán số 4 của Knuth; nhớ số trạng thái $n \cdot 2^n$, $9!/2$, $1.8 \times 10^{14}$ so với 2,057.
- [ ] Giải thích state space và search tree, cùng expanded / generated / frontier / reached.
- [ ] Viết lại BEST-FIRST-SEARCH và EXPAND theo trí nhớ, kể cả quy tắc cập nhật bảng reached.
- [ ] Ghép cấu trúc dữ liệu của frontier với chiến lược: priority queue, FIFO, LIFO.
- [ ] So sánh tree search, graph search và cycle checking.
- [ ] Định nghĩa completeness, cost optimality, time và space complexity, cùng $b$, $d$, $m$.

**Câu hỏi luyện tập**

1. Phát biểu bài toán "missionaries and cannibals" (hoặc một trò đố nhỏ tùy chọn) với đủ sáu thành phần, rồi đếm số trạng thái.
2. Chạy tay best-first search với $f(n) = $ path cost trên bản đồ Romania từ Arad đến Bucharest và liệt kê thứ tự các node được pop.
3. Nêu một bài toán mà tree search là lựa chọn hợp lý và một bài toán bắt buộc phải dùng graph search, kèm giải thích.
4. Giải thích vì sao trong BEST-FIRST-SEARCH, goal test được thực hiện khi pop node chứ không phải khi sinh node.

> [!example]- Đáp án câu 2
> Thứ tự pop: Arad 0, Zerind 75, Timisoara 118, Sibiu 140, Oradea 146, Rimnicu Vilcea 220, Lugoj 229, Fagaras 239, Mehadia 299, Pitesti 317, Craiova 366, Drobeta 374, Bucharest 418 (dùng bản đồ thu gọn trong ghi chú bài giảng). Thứ tự này đã được kiểm tra bằng cách chạy code Python trong ghi chú.

## Bài 1.2 — Các chiến lược tìm kiếm toàn cục

Ghi chú: [[vi/Library/artificial-intelligence/global-search|Bài 1.2]]

**Danh sách kiểm tra**

- [ ] Nêu $f(n)$ hoặc loại frontier của BFS, UCS, DFS, GBFS và A*.
- [ ] Chạy tay BFS, UCS, DFS, GBFS và A* trên một đồ thị nhỏ với quy tắc hòa theo chữ cái; nêu thứ tự mở rộng và đường đi.
- [ ] Giải thích early và late goal test, và khi nào mỗi cách là an toàn.
- [ ] Viết lại bảng so sánh các chiến lược uninformed (completeness, optimality, thời gian, không gian) kèm điều kiện.
- [ ] Tính $N(\text{IDS})$ so với $N(\text{BFS})$ và mức tiết kiệm của bidirectional $b^d$ so với $2b^{d/2}$.
- [ ] Định nghĩa admissible và consistent heuristic; xét tính admissible của các heuristic cho trước; tính $h_1$, $h_2$ cho một trạng thái 8-puzzle.
- [ ] Giải thích vì sao A* với admissible heuristic là cost-optimal và nó mở rộng những node nào so với $C^*$.
- [ ] Giải thích weighted A* và kể tên các biến thể giới hạn bộ nhớ.

**Câu hỏi luyện tập**

1. Trên đồ thị slide 24, nêu frontier của UCS sau mỗi lần mở rộng cho đến khi G được pop.
2. Thay đổi một giá trị heuristic của đồ thị quiz sao cho A* trả về đường đi không tối ưu, và kiểm tra bằng cách chạy tay.
3. $h(n) = \max(h_1(n), h_2(n))$ có admissible với 8-puzzle không? Nó có tốt hơn $h_2$ không?
4. Với $b = 10$, BFS sinh bao nhiêu node đến độ sâu 8, và tốn bao nhiêu bộ nhớ với 1000 byte mỗi node?

> [!example]- Đáp án câu 3 và 4
> 3. Có: giá trị lớn nhất của các admissible heuristic không bao giờ vượt $h^*$. Vì luôn có $h_1 \le h_2$, nó bằng $h_2$ — không tốt hơn.
> 4. Khoảng $10^8$ node (111,111,110 cho các mức 1–8, cách đếm như slide 18); khoảng 103 GB (bảng ở slide 18).

## Bài 1.3 — Các chiến lược tìm kiếm cục bộ

Ghi chú: [[vi/Library/artificial-intelligence/local-search|Bài 1.3]]

**Danh sách kiểm tra**

- [ ] Giải thích khi nào nên dùng local search và nó từ bỏ điều gì (tìm kiếm có hệ thống, đường đi).
- [ ] Tính $h$ (số cặp tấn công) cho một trạng thái n-queens và successor tốt nhất; thực hiện các bước steepest-ascent/descent.
- [ ] Định nghĩa local maximum, ridge, plateau (shoulder); giải thích sideways move và giới hạn của nó.
- [ ] So sánh stochastic, first-choice và random-restart hill climbing; số lần restart kỳ vọng $1/p$.
- [ ] Nêu quy tắc chấp nhận của simulated annealing và tính $e^{\Delta E/T}$.
- [ ] Mô tả local beam search so với random restart, và stochastic beam search.
- [ ] Tính fitness của GA, xác suất roulette wheel và các con của single-point crossover.

**Câu hỏi luyện tập**

1. Chạy steepest-descent hill climbing từ trạng thái 4-queens $(1, 1, 1, 1)$, khi hòa ưu tiên cột trái nhất rồi hàng thấp nhất.
2. Một quần thể có các giá trị fitness 10, 6, 3, 1. Tính xác suất roulette wheel của từng cá thể.
3. Vì sao simulated annealing có thể thoát khỏi local maximum còn hill climbing thì không?

> [!example]- Đáp án câu 2
> Tổng 20: 50%, 30%, 15%, 5%.

## Bài 1.4 — Hàm heuristic

Ghi chú: [[vi/Library/artificial-intelligence/heuristic-functions|Bài 1.4]]

**Danh sách kiểm tra**

- [ ] Định nghĩa và tính effective branching factor $b^*$; diễn giải các giá trị gần 1.
- [ ] Định nghĩa dominance và chứng minh một consistent heuristic trội hơn không bao giờ mở rộng nhiều node hơn.
- [ ] Suy ra heuristic từ relaxed problem (các cách nới lỏng luật 8-puzzle) và giải thích tính admissible và consistent.
- [ ] Kết hợp heuristic bằng $\max$; giải thích khi nào được phép cộng (disjoint PDB).
- [ ] Giải thích cách xây dựng và sử dụng pattern database; đếm số pattern.
- [ ] Mô tả học ở mức meta và học $h$ từ các bài toán đã giải.

**Câu hỏi luyện tập**

1. A* sinh 100 node cho một lời giải ở độ sâu 6. Ước lượng $b^*$.
2. Với 8-puzzle, $h(n) = h_2(n) + 1$ có admissible không? $h(n) = \lceil h_2(n) / 2 \rceil$ có admissible không, và nó có bị $h_2$ trội hơn không?
3. PDB cho các ô 1–3 cộng ô trống chứa bao nhiêu pattern?

> [!example]- Đáp án
> 1. Khoảng 1.91 (giải $1 + b + \dots + b^6 = 101$).
> 2. Không — tại goal nó bằng 1 > 0. Có, và có: nó không bao giờ vượt $h_2$.
> 3. $9 \times 8 \times 7 \times 6 = 3{,}024$.

## Bài 2.1 — Tìm kiếm đối kháng: Minimax và Alpha-Beta

Ghi chú: [[vi/Library/artificial-intelligence/adversarial-search|Bài 2.1]]

**Danh sách kiểm tra**

- [ ] Phát biểu một trò chơi ($S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL, UTILITY).
- [ ] Tính giá trị minimax từ dưới lên và nêu các nước đi tốt nhất.
- [ ] Chạy tay alpha-beta với $(\alpha, \beta)$ và liệt kê các lá bị cắt; giải thích ảnh hưởng của thứ tự nước đi.
- [ ] Đưa ngược vector utility trong cây nhiều người chơi.
- [ ] Viết một evaluation function tuyến tính có trọng số; giải thích cutoff, quiescence, horizon effect, singular extension, forward pruning.
- [ ] Tính giá trị expectimax; giải thích vì sao độ lớn quan trọng và khi nào expectimax cắt tỉa được.

**Câu hỏi luyện tập**

1. Đảo ngược thứ tự các node con của mọi node trong cây quiz ở slide 25 rồi chạy lại alpha-beta. Có bao nhiêu lá được đánh giá?
2. Một chance node có kết quả 4 và 8 với xác suất 1/2 mỗi kết quả; một lựa chọn khác cho 6 chắc chắn. Expectimax chọn cái nào, và câu trả lời có đổi không nếu lấy lập phương các utility?

> [!example]- Đáp án câu 1 và 2
> 1. 26 trong 27 lá (so với 10 ở thứ tự ban đầu); giá trị gốc vẫn là 2. Thứ tự chỉ thay đổi khối lượng công việc.
> 2. Cả hai đều có kỳ vọng 6 (hòa). Lập phương: $0.5 \cdot 64 + 0.5 \cdot 512 = 288$ so với $216$, nên lựa chọn may rủi thắng — độ lớn là quan trọng.

## Bài 2.2 — Tìm kiếm cây Monte Carlo

Ghi chú: [[vi/Library/artificial-intelligence/monte-carlo-tree-search|Bài 2.2]]

**Danh sách kiểm tra**

- [ ] Giải thích vì sao minimax không thực tế với trò chơi lớn hoặc ngẫu nhiên.
- [ ] Mô tả selection, expansion, simulation và backpropagation; tree policy và default policy.
- [ ] Tính UCB1/UCT với phần thưởng **trung bình**; giải thích khám phá và khai thác, vai trò của $C$.
- [ ] Chạy tay các vòng lặp MCTS, cập nhật $t$ và $n$ dọc đường đi.
- [ ] Nêu các quy tắc chọn nước cuối (max, robust, max-robust, secure child).
- [ ] Mô tả cách AlphaGo và AlphaZero đánh giá lá.

**Câu hỏi luyện tập**

1. Một node cha có $N = 20$; node con X có $t = 12$, $n = 15$; node con Y có $t = 3$, $n = 4$. Với $C = \sqrt{2}$, UCB1 chọn node con nào?
2. Vì sao robust child được ưu tiên hơn max child khi chọn nước đi cuối cùng?

> [!example]- Đáp án câu 1
> X: $0.8 + 1.414\sqrt{\ln 20 / 15} \approx 0.8 + 0.632 = 1.432$. Y: $0.75 + 1.414\sqrt{\ln 20 / 4} \approx 0.75 + 1.224 = 1.974$. Y được chọn.

## Bài 3 — Bài toán thỏa mãn ràng buộc

Ghi chú: [[vi/Library/artificial-intelligence/constraint-satisfaction-problems|Bài 3]]

**Danh sách kiểm tra**

- [ ] Phát biểu bài toán dưới dạng $(X, D, C)$ và vẽ constraint graph; phân loại ràng buộc.
- [ ] Định nghĩa consistent, complete, solution, partial solution.
- [ ] Thực hiện node và arc consistency; chạy AC-3 và nêu độ phức tạp $O(cd^3)$.
- [ ] Giải thích tính giao hoán ($d^n$ so với $n! d^n$ lá) và viết BACKTRACK.
- [ ] Áp dụng MRV, degree heuristic, LCV; chạy forward checking và MAC; cho biết miền nào thay đổi (kiểu Quiz 04).
- [ ] Giải thích min-conflicts, tabu search, constraint weighting (tự học).
- [ ] Giải thích bài toán con độc lập, CSP dạng cây, cutset conditioning, phá đối xứng (tự học).

**Câu hỏi luyện tập**

1. Chỉ sau $WA = red$, chạy AC-3 trên bản đồ Úc. Những miền nào thay đổi?
2. Phát biểu 8-queens thành CSP và cho biết kích thước của search tree ngây thơ và search tree giao hoán.
3. Với constraint graph của Quiz 04, degree heuristic sẽ chọn biến nào trước?

> [!example]- Đáp án
> 1. Chỉ NT và SA mất màu đỏ (mỗi biến còn hai màu, nên không lan truyền thêm): $NT, SA \in \{green, blue\}$.
> 2. Biến $Q_1..Q_8$, miền $\{1..8\}$, ràng buộc hàng/đường chéo theo từng cặp; ngây thơ $8! \cdot 8^8 \approx 6.8 \times 10^{11}$ lá, giao hoán $8^8 = 16{,}777{,}216$.
> 3. A, B hoặc C (mỗi biến degree 3); hòa thì chọn tùy ý.

## Bài 4.1 — Suy luận mệnh đề

Ghi chú: [[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1]]

**Danh sách kiểm tra**

- [ ] Giải thích knowledge-based agent (KB, TELL/ASK, tiên đề, suy luận) và PEAS của thế giới Wumpus.
- [ ] Định nghĩa model, entailment, sound, complete, valid, satisfiable; phát biểu định lý suy diễn và nguyên lý bác bỏ.
- [ ] Quyết định entailment bằng bảng chân trị (TT-ENTAILS).
- [ ] Chứng minh bằng luật suy diễn (Modus Ponens, And-Elimination, …) và các phép tương đương logic.
- [ ] Chuyển sang CNF qua bốn bước; chạy resolution refutation đến mệnh đề rỗng.
- [ ] Nhận biết Horn/definite clause; chạy forward và backward chaining.
- [ ] Chạy DPLL (kết thúc sớm, ký hiệu thuần, mệnh đề đơn vị); giải thích vì sao WalkSAT không complete.

**Câu hỏi luyện tập**

1. $(P \Rightarrow Q) \Rightarrow (\neg Q \Rightarrow \neg P)$ có valid không?
2. Chứng minh bằng resolution: $\{A \lor B,\ \neg A \lor C,\ \neg B \lor C\} \models C$.
3. Chuyển $\neg(A \Rightarrow B) \lor C$ sang CNF.

> [!example]- Đáp án
> 1. Có — đó là phép phản đảo.
> 2. Thêm $\neg C$: hợp giải với $\neg A \lor C$ → $\neg A$; với $\neg B \lor C$ → $\neg B$; $A \lor B$ với $\neg A$ → $B$; $B$ với $\neg B$ → mệnh đề rỗng.
> 3. $\neg(\neg A \lor B) \lor C = (A \land \neg B) \lor C = (A \lor C) \land (\neg B \lor C)$.

## Bài 4.2 — Logic bậc một và suy luận

Ghi chú: [[vi/Library/artificial-intelligence/first-order-logic|Bài 4.2]]

**Danh sách kiểm tra**

- [ ] Giải thích đối tượng, quan hệ, hàm, model và diễn giải trong FOL.
- [ ] Dịch tiếng Anh/tiếng Việt sang FOL với $\forall \Rightarrow$, $\exists \land$, lượng từ lồng nhau và đẳng thức.
- [ ] Áp dụng UI/EI; giải thích mệnh đề hóa, định lý Herbrand và tính nửa quyết định được.
- [ ] Tính MGU, kể cả trường hợp thất bại do occur check.
- [ ] Áp dụng GMP; chạy forward chaining FOL đến điểm bất động và backward chaining với phép thế.
- [ ] Chuyển FOL sang CNF (sáu bước, hàm Skolem) và chứng minh mục tiêu bằng resolution refutation.

**Câu hỏi luyện tập**

1. Dịch "Mọi sinh viên có học đều đậu một môn nào đó" với $Student(x)$, $Studies(x)$, $Course(c)$, $Passes(x, c)$.
2. $UNIFY(Q(x, g(x)), Q(h(y), g(h(A))))$?
3. Skolem hóa $\forall x \exists y \forall z \exists w\; P(x, y, z, w)$.

> [!example]- Đáp án
> 1. $\forall x\; Student(x) \land Studies(x) \Rightarrow \exists c\; Course(c) \land Passes(x, c)$.
> 2. $\{x/h(A), y/A\}$.
> 3. $\forall x \forall z\; P(x, F(x), z, G(x, z))$.

## Bài 4.3 — Mạng Bayes

Ghi chú: [[vi/Library/artificial-intelligence/bayesian-networks|Bài 4.3]]

**Danh sách kiểm tra**

- [ ] Tính xác suất đồng thời, biên và có điều kiện từ một bảng.
- [ ] Vẽ mạng từ một mô tả nhân quả và viết phép phân tích cùng các CPT.
- [ ] Tính một phần tử của phân phối đồng thời bằng tích các phần tử CPT.
- [ ] Trả lời $P(X \mid \mathbf{e})$ bằng liệt kê với hằng chuẩn hóa $\alpha$.
- [ ] Giải thích khử biến: factor, tích từng điểm, lấy tổng theo biến, thứ tự, biến không liên quan.
- [ ] Đếm số tham số CPT ($n 2^k$) so với FJPD ($2^n - 1$).
- [ ] Nhận biết các mẫu độc lập chuỗi, nguyên nhân chung và kết quả chung.

**Câu hỏi luyện tập**

1. Trong mạng Maya, tính $P(+s)$.
2. Trong mạng hỏa hoạn, cần bao nhiêu tham số nếu *Alarm* còn phụ thuộc *Smoke*?
3. Trong mạng Maya, $E$ có độc lập với $M$ khi biết $S$ không? Tính $P(+e \mid +s, +m)$.

> [!example]- Đáp án
> 1. $\sum_{e,m} P(e)P(m)P(+s \mid e, m) = 0.4(0.1 \cdot 1.0 + 0.9 \cdot 0.8) + 0.6(0.1 \cdot 0.3 + 0.9 \cdot 0.1) = 0.328 + 0.072 = 0.4$.
> 2. Alarm sẽ có 3 cha: $2^3 = 8$ dòng thay vì 4, nên $12 + 4 = 16$.
> 3. Không. $P(+e \mid +s, +m) = \frac{0.4 \cdot 1.0}{0.4 \cdot 1.0 + 0.6 \cdot 0.3} = 0.4 / 0.58 \approx 0.690 \ne 0.4$.

## Bài 5.1 — Học máy: các khái niệm cơ bản

Ghi chú: [[vi/Library/artificial-intelligence/machine-learning-basics|Bài 5.1]]

**Danh sách kiểm tra**

- [ ] Định nghĩa học máy và nêu ba lý do cần agent biết học.
- [ ] Phân biệt học có giám sát, không giám sát, bán giám sát và tăng cường theo tín hiệu huấn luyện.
- [ ] Phân biệt hồi quy và phân loại, nhị phân và đa lớp, đơn nhãn và đa nhãn.
- [ ] Kể tên các tác vụ không giám sát (phân cụm, giảm chiều, phân tích kết hợp, phát hiện ngoại lai).

**Câu hỏi luyện tập**

1. Với mỗi trường hợp, nêu nhóm học và tác vụ: (a) nhóm khách hàng theo lịch sử mua hàng; (b) dự đoán huyết áp của bệnh nhân từ hồ sơ; (c) một agent chơi game tiến bộ nhờ thắng và thua; (d) gán nhãn 100 trong 10,000 ảnh X-quang rồi huấn luyện trên tất cả.

> [!example]- Đáp án
> (a) không giám sát, phân cụm; (b) có giám sát, hồi quy; (c) học tăng cường; (d) bán giám sát (phân loại).

## Bài 5.2 — Cây quyết định ID3

Ghi chú: [[vi/Library/artificial-intelligence/id3-decision-tree|Bài 5.2]]

**Danh sách kiểm tra**

- [ ] Định nghĩa giả thuyết, không gian giả thuyết, tính nhất quán, dao cạo Ockham và khả năng tổng quát hóa.
- [ ] Phát biểu bốn trường hợp của LEARN-DECISION-TREE và giá trị trả về của mỗi trường hợp (trường hợp 3 dùng đa số của nút cha).
- [ ] Tính entropy, entropy trung bình (AE) và độ lợi thông tin (IG); biết rằng tại một nút, IG lớn nhất chính là AE nhỏ nhất.
- [ ] Tự tay xây cây ID3 cho một bộ dữ liệu 6–14 ví dụ.

**Câu hỏi luyện tập**

1. Một nút có 4 ví dụ dương và 4 ví dụ âm. Thuộc tính A chia nó thành 4+/0− và 0+/4−; thuộc tính B chia nó thành 3+/1− và 1+/3−. Tính IG của cả hai.
2. Trong dữ liệu nhà hàng, những thuộc tính nào hòa nhau ở độ lợi tốt nhất bên trong Patrons = Full, và độ lợi đó bằng bao nhiêu?

> [!example]- Đáp án
> 1. $H = 1$. A: AE = 0, IG = 1. B: AE = $\tfrac{4}{8}(0.811) + \tfrac{4}{8}(0.811) = 0.811$, IG = 0.189. Chọn A.
> 2. Hungry, Price, Reservation, Type và WaitEstimate, mỗi thuộc tính có độ lợi $0.918 - \tfrac{4}{6} = 0.252$; chọn thuộc tính đầu tiên theo thứ tự cho ra Hungry, như ở S17.

## Bài 6.1 — Perceptron nhiều lớp

Ghi chú: [[vi/Library/artificial-intelligence/multi-layer-perceptron|Bài 6.1]]

**Danh sách kiểm tra**

- [ ] Đối chiếu soma, dendrite, axon và synapse với nơ-ron, đầu vào, đầu ra và trọng số.
- [ ] Tính đầu ra của perceptron và áp dụng $w_i \leftarrow w_i - \eta x_i (Y - Y_d)$; giải thích vì sao XOR không tách được tuyến tính.
- [ ] Thực hiện lan truyền tiến với các đơn vị sigmoid, rồi tính $\delta_k$, $\delta_j$ và gradient của trọng số và bias.
- [ ] Giải thích vùng bằng phẳng, điểm yên ngựa và cực tiểu cục bộ, và cách tanh, momentum và tốc độ học thích nghi giúp ích.

**Câu hỏi luyện tập**

1. Một perceptron có $w = (0.5, 0.5)$, $b = -0.7$, $\eta = 0.1$. Nó tính hàm Boolean nào? Áp dụng một lần cập nhật cho ví dụ $x = (1, 0)$, $Y_d = 1$.
2. Một đơn vị đầu ra sigmoid có $a_k = 0.8$ và giá trị đích $t_k = 1$, và nhận $a_j = 0.5$ từ một đơn vị ẩn. Tính $\delta_k$ và $\partial E/\partial w_{jk}$.

> [!example]- Đáp án
> 1. $0.5 + 0.5 - 0.7 \ge 0$ chỉ với $(1, 1)$: AND. Với $x = (1, 0)$: $0.5 - 0.7 < 0$ cho $Y = 0$ và $e = Y - Y_d = -1$, nên $w_1 \leftarrow 0.5 - 0.1 \cdot 1 \cdot (-1) = 0.6$ và $w_2$ giữ nguyên 0.5.
> 2. $\delta_k = (0.8 - 1)(0.8)(0.2) = -0.032$; $\partial E/\partial w_{jk} = \delta_k a_j = -0.016$.

## Bài 7.1 — Convolutional Neural Networks (nhãn website)

Ghi chú: [[vi/Library/artificial-intelligence/convolutional-neural-networks|CNN]]; nguồn: `Lecture5-P4-CNN (local teaching source)`, S1–S38. Nhãn “7.1” của website nằm sau MLP; tên file nguồn dùng `5-P4`.

> [!note] Supplementary — phạm vi tự học
> Đây là câu hỏi luyện tập dựa trên bài giảng, không phải khẳng định về nội dung hay yêu cầu thi. Ghi chú phân biệt ví dụ và đính chính bổ sung với slide gốc.

**Danh sách kiểm tra**

- [ ] Tính filter trượt qua từng vị trí; cộng các input channel trước khi thêm một bias cho mỗi filter.
- [ ] Phân biệt stride, dilation và padding; tính kích thước output không gian bằng floor cho cửa sổ đầy đủ.
- [ ] Đếm parameter của convolution và FC; giải thích vì sao pooling thông thường không có parameter.
- [ ] Tính receptive field qua nhiều layer; phân biệt kích thước filter với vùng bao phủ trên input gốc.
- [ ] Giải thích ReLU, pooling, flatten, softmax và cross-entropy như các thao tác riêng; nhận diện các đính chính công thức S23–S25.
- [ ] So sánh AlexNet, VGG và residual connection, rồi phân biệt frozen feature extraction với fine-tuning.

**Câu hỏi luyện tập Supplementary**

1. Trên input 8×8×3, dùng bốn filter 3×3 với stride 1, không padding, rồi max pooling 2×2 với stride 2, flatten và FC layer ba output. Cho shape từng bước và tổng parameter được học, tính cả bias.
2. Tính receptive field sau hai layer 3×3 có stride lần lượt 1 rồi 1. Tính lại với stride 2 rồi 1.
3. Với target y=0 và xác suất dự đoán class-1 p=0.25, tính binary cross-entropy. Mẫu số softmax được in trên S24 sai ở đâu?

> [!question]- Supplementary — đáp án
> 1. Conv 6×6×4 với 112 parameter; pooling 3×3×4 với 0; flatten 36 với 0; FC 3 với 111. Tổng 223. Softmax theo sau thêm 0 parameter.
> 2. R=5, rồi R=7 cho cấu hình stride thứ hai. Layer stride-2 đầu tiên vẫn nhìn patch 3×3, nhưng hai phản hồi kề nhau cách hai ô input gốc.
> 3. $-\ln(0.75)\approx0.287682$. Binary cross-entropy lấy âm cả hai số hạng log có trọng số. Softmax phải chia cho tổng các hàm mũ, không phải tổng score thô.

## Bài 7.2 — Graph Neural Networks

[[vi/Library/artificial-intelligence/graph-neural-networks|GNN]] · S20–S47, S49–S59

- [ ] Chọn đầu ra ở mức đỉnh, cạnh hay đồ thị trước khi quyết định gộp ở đâu.
- [ ] Tính hai layer đồng bộ và phân biệt over-squashing với over-smoothing.
- [ ] Chuẩn hóa trọng số node2vec theo khoảng cách đến đỉnh trước đó.

**Câu hỏi luyện tập Supplementary**

1. Trên đường vô hướng A–B–C, bắt đầu với $(0,6,0)$. Lấy trung bình gồm cả chính đỉnh. Tính hai hàng đầu ra liên tiếp.
2. Sau A → B, đặt $p=2,q=1$ với trọng số cạnh bằng nhau. Tính xác suất đi tiếp tới C.

> [!question]- Supplementary — đáp án
> 1. $(3,2,3)$ rồi $(5/2,8/3,5/2)$. Mọi đỉnh đều đọc hàng trước.
> 2. Trọng số quay lại là $1/2$, đi xa là 1 nên xác suất bằng $1/(1+1/2)=2/3$.

## Bài 8 — Reinforcement Learning

[[vi/Library/artificial-intelligence/reinforcement-learning|RL]] · S14–S35, S40–S54

- [ ] Tính return từng đường rồi lấy trung bình theo xác suất dưới một policy.
- [ ] Phân biệt hành động tối ưu với giá trị của nó và dùng đúng hệ số chiết khấu.
- [ ] So sánh greedy, ε-greedy và UCB1 trên cùng các quan sát.

**Câu hỏi luyện tập Supplementary**

1. Một hành động tốn 2 điểm ngay. Với xác suất 0.8, ta nhận 10 điểm sau một bước, nếu không thì kết thúc. Với $\gamma=0.75$, có nên chọn thay cho phương án chắc chắn nhận ngay 5 điểm?
2. Hai arm có trung bình mẫu bằng nhau sau 4 và 16 lượt thử. So sánh phần cộng UCB1 tại cùng thời điểm.

> [!question]- Supplementary — đáp án
> 1. Chọn 5. Phương án còn lại có giá trị $-2+0.75(0.8)(10)=4$. Cả hai nhánh đều mất phí.
> 2. Phần cộng của arm đầu gấp $\sqrt{16/4}=2$ lần arm sau. UCB1 chọn arm đầu.

## Các cặp dễ nhầm lẫn

| Cặp | Khác nhau ở đâu | Bài |
| --- | --- | --- |
| hành động như người và hành động hợp lý | cư xử như con người (phép thử Turing) và làm điều đúng (agent hợp lý) | [[vi/Library/artificial-intelligence/introduction-to-ai\|B0]] |
| trạng thái và nút | một cấu hình thế giới và một bản ghi trong cây tìm kiếm có cha, hành động, chi phí | [[vi/Library/artificial-intelligence/search-problem-formulation\|B1.1]] |
| tree search và graph search | không kiểm tra trạng thái lặp và có bảng reached | [[vi/Library/artificial-intelligence/search-problem-formulation\|B1.1]] |
| BFS và UCS | nông nhất trước (tối ưu khi chi phí bằng nhau) và đường rẻ nhất trước | [[vi/Library/artificial-intelligence/global-search\|B1.2]] |
| kiểm tra đích sớm và muộn | khi sinh ra và khi lấy ra (bắt buộc với UCS và A*) | [[vi/Library/artificial-intelligence/global-search\|B1.2]] |
| GBFS và A* | f = h (nhanh, không tối ưu) và f = g + h (tối ưu với h chấp nhận được) | [[vi/Library/artificial-intelligence/global-search\|B1.2]] |
| chấp nhận được và nhất quán | không ước lượng quá và h(n) ≤ c(n, a, n′) + h(n′); nhất quán ⇒ chấp nhận được | [[vi/Library/artificial-intelligence/global-search\|B1.2]] |
| độ thích nghi và chi phí h | càng cao càng tốt và càng thấp càng tốt | [[vi/Library/artificial-intelligence/local-search\|B1.3]] |
| tìm kiếm chùm cục bộ và k lần khởi động lại | dùng chung tập láng giềng và các lần chạy độc lập | [[vi/Library/artificial-intelligence/local-search\|B1.3]] |
| bài toán nới lỏng và trừu tượng hóa | cùng trạng thái, nhiều hành động hơn và ít chi tiết hơn | [[vi/Library/artificial-intelligence/heuristic-functions\|B1.4]] |
| minimax và expectimax | trường hợp xấu nhất (đối thủ) và trung bình (ngẫu nhiên) | [[vi/Library/artificial-intelligence/adversarial-search\|B2.1]] |
| α và β | tốt nhất cho MAX tới giờ và tốt nhất cho MIN tới giờ | [[vi/Library/artificial-intelligence/adversarial-search\|B2.1]] |
| tree policy và default policy | UCT trong cây đã lưu và playout ngẫu nhiên bên ngoài | [[vi/Library/artificial-intelligence/monte-carlo-tree-search\|B2.2]] |
| forward checking và MAC | cắt tỉa biến kề của biến vừa gán và nhất quán cung đầy đủ | [[vi/Library/artificial-intelligence/constraint-satisfaction-problems\|B3]] |
| MRV và LCV | chọn biến nào tiếp và thử giá trị nào trước | [[vi/Library/artificial-intelligence/constraint-satisfaction-problems\|B3]] |
| hệ quả logic và suy dẫn | đúng trong mọi mô hình của KB và do một thủ tục tạo ra | [[vi/Library/artificial-intelligence/propositional-logic\|B4.1]] |
| hằng đúng và thỏa được | đúng trong mọi mô hình và đúng trong ít nhất một mô hình | [[vi/Library/artificial-intelligence/propositional-logic\|B4.1]] |
| đúng đắn và đầy đủ | chỉ suy ra câu là hệ quả và suy ra được mọi câu đó | [[vi/Library/artificial-intelligence/propositional-logic\|B4.1]] |
| ∀ với ⇒ và ∃ với ∧ | luật với mọi và sự kiện tồn tại | [[vi/Library/artificial-intelligence/first-order-logic\|B4.2]] |
| hằng Skolem và hàm Skolem | ∃ nằm ngoài mọi ∀ và ∃ nằm trong một ∀ | [[vi/Library/artificial-intelligence/first-order-logic\|B4.2]] |
| độc lập và độc lập có điều kiện | vô điều kiện và khi biết một biến khác | [[vi/Library/artificial-intelligence/bayesian-networks\|B4.3]] |
| liệt kê và khử biến | cộng mọi thứ và tái sử dụng nhân tử; cùng đáp án | [[vi/Library/artificial-intelligence/bayesian-networks\|B4.3]] |
| hồi quy và phân loại | đầu ra số và đầu ra phân loại | [[vi/Library/artificial-intelligence/machine-learning-basics\|B5.1]] |
| đa lớp và đa nhãn | một nhãn trong nhiều nhãn và nhiều nhãn cùng lúc | [[vi/Library/artificial-intelligence/machine-learning-basics\|B5.1]] |
| trường hợp 3 và 4 của ID3 | không còn ví dụ: đa số của cha và không còn thuộc tính: đa số hiện tại | [[vi/Library/artificial-intelligence/id3-decision-tree\|B5.2]] |
| perceptron và MLP | một biên tuyến tính và có lớp ẩn (học được XOR) | [[vi/Library/artificial-intelligence/multi-layer-perceptron\|B6.1]] |
| epoch và iteration | một lượt qua dữ liệu và một lần cập nhật trọng số | [[vi/Library/artificial-intelligence/multi-layer-perceptron\|B6.1]] |
| stride và dilation | bước đặt cửa sổ và khoảng cách bên trong một cửa sổ filter | [[vi/Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |
| parameter và activation | giá trị dùng chung được học và phản hồi phụ thuộc input | [[vi/Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |
| frozen và fine-tuned | giữ nguyên trọng số pretrained và cập nhật các trọng số pretrained được chọn | [[vi/Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |

## Bảng công thức

$$
\text{PathCost} = \sum_{i=1}^{k} \textit{Action-Cost}(s_{i-1}, a_i, s_i)
\qquad
1 + b + b^2 + \cdots + b^d = O(b^d)
$$

$$
f_{\text{UCS}} = g, \quad f_{\text{GBFS}} = h, \quad f_{\text{A*}} = g + h, \quad f_{\text{WA*}} = g + W h
\qquad
h(n) \le h^*(n), \quad h(n) \le c(n, a, n') + h(n')
$$

$$
P(\text{accept}) = e^{\Delta E / T} \ (\Delta E \le 0), \qquad P(\text{select } i) = \frac{Fit(i)}{\sum_j Fit(j)}, \qquad Fit = \binom{n}{2} - h
$$

$$
N + 1 = \sum_{i=0}^{d} (b^*)^i, \qquad h(n) = \max\{h_1(n), \dots, h_m(n)\}
$$

$$
\text{Eval}(s) = \sum_i w_i f_i(s), \qquad \text{EXP}(c) = \sum_{s'} P(s') \, \text{value}(s'), \qquad \text{alpha-beta best case } O(b^{m/2})
$$

$$
\text{UCB1}_i = \frac{t_i}{n_i} + C \sqrt{\frac{\ln N}{n_i}}
$$

$$
\text{AC-3: } O(cd^3), \qquad \text{backtracking leaves: } d^n, \qquad \text{tree CSP: } O(nd^2), \qquad \text{independent subproblems: } O(d^c \, n/c)
$$

$$
\alpha \models \beta \iff M(\alpha) \subseteq M(\beta) \iff (\alpha \Rightarrow \beta) \text{ valid} \iff (\alpha \land \neg\beta) \text{ unsatisfiable}
$$

$$
P(x_1, \dots, x_n) = \prod_i P(x_i \mid parents(X_i)), \qquad P(X \mid \mathbf{e}) = \alpha \sum_{\mathbf{y}} P(X, \mathbf{e}, \mathbf{y})
$$

$$
H(V) = -\sum_k P(v_k)\log_2 P(v_k), \qquad AE(A) = \sum_{v} \frac{|S_v|}{|S|}\, H(S_v), \qquad IG(A) = H(S) - AE(A)
$$

$$
\Delta w_i = \eta\, x_i\, (Y - Y_d), \qquad g'(z) = g(z)\big(1 - g(z)\big), \qquad \delta_k = (a_k - t_k)\, g_k'(z_k), \qquad \delta_j = g_j'(z_j) \sum_k \delta_k w_{jk}, \qquad w \leftarrow w - \eta\, \delta\, a_{\text{in}}
$$

> [!note] Supplementary — công thức tính CNN
> Cho convolution không dilation, lấy cửa sổ đầy đủ và có bias (S18–S21). Với dilation, thay F bằng chiều rộng filter hiệu dụng. Hai công thức cuối đính chính S24–S25; xem bài CNN để đối chiếu nguồn và đọc đính chính ELU.
>
> $$
> O=\left\lfloor\frac{I-F+P_{\mathrm{start}}+P_{\mathrm{end}}}{S}\right\rfloor+1,\qquad
> N_{\mathrm{conv}}=(F^2C+1)K,\qquad N_{\mathrm{FC}}=(N_{\mathrm{in}}+1)N_{\mathrm{out}}.
> $$
>
> $$
> R_k=1+\sum_{j=1}^{k}(F_j-1)\prod_{i=0}^{j-1}S_i,\quad S_0=1,\qquad
> p_i=\frac{e^{z_i}}{\sum_j e^{z_j}},\qquad
> L=-\left[y\ln p+(1-y)\ln(1-p)\right].
> $$

Quay lại [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]].
