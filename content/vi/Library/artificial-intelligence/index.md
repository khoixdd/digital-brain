---
title: Artificial Intelligence Foundations — Nền tảng trí tuệ nhân tạo
note_id: subject-artificial-intelligence
lang: vi
type: subject
sources:
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus)
created: 2026-12-08
modified: 2026-12-13
content_status: draft
review_status: unreviewed
translation_status: current
source_revision: "59a2375fc34a"
tags:
  - artificial-intelligence
  - course
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Bản nháp đang hiển thị
> Ghi chú này chưa hoàn thiện; trạng thái được giữ nguyên khi khôi phục theo yêu cầu của chủ sở hữu.


> [!info] Trạng thái
> Cấu trúc môn học lấy từ đề cương (`Artificial Intelligence Foundations syllabus (local source)`). Ghi chú bài giảng được viết theo thứ tự kế hoạch giảng dạy; chủ đề chưa có liên kết là chưa có ghi chú.

## Tổng quan môn học

Artificial Intelligence Foundations giới thiệu Trí tuệ nhân tạo (AI) dưới góc nhìn của một **rational agent** (tác tử hợp lý) (đề cương §2). Nội dung chia thành ba phần, phản ánh sự phát triển năng lực của agent:

- **Phần I — Search:** agent hoàn thành nhiệm vụ bằng các chiến lược tìm kiếm trong nhiều môi trường khác nhau, kể cả khi có nhiều agent và state space phức tạp.
- **Phần II — Knowledge reasoning:** các thuật toán như forward/backward chaining và resolution để suy luận trên một knowledge base dựa trên logic; tách tri thức khỏi suy luận giúp agent thích nghi tốt hơn.
- **Phần III — Machine learning:** các kỹ thuật như decision tree và neural network giúp agent hoạt động tự chủ.

Đề cương ghi môn học trước là Data Structures and Algorithms, và Python là ngôn ngữ lập trình cho lab và đồ án (đề cương §1, §6, §8).

## Mục tiêu học tập

Mục tiêu môn học (đề cương §3):

- **G1** — Áp dụng các khái niệm AI đúng ngữ cảnh và diễn giải AI từ nhiều góc độ.
- **G2** — Xây dựng các AI agent đơn giản bằng những cách tiếp cận được giới thiệu trong môn.
- **G3** — Sử dụng các công cụ và thư viện để phát triển AI agent.
- **G4** — Rèn luyện tư duy logic và kỹ năng giao tiếp.

Một số chuẩn đầu ra (đề cương §4): phát biểu bài toán dưới góc nhìn của search agent (G2.1); đánh giá các chiến lược tìm kiếm theo cách phát biểu bài toán (G2.2); biểu diễn một thế giới phức tạp và suy luận bằng logic và xác suất (G2.3); giải thích các khái niệm nền tảng của machine learning (G2.4); minh họa ID3 decision tree và multi-layer perceptron trên dữ liệu chuẩn bị sẵn (G2.5).

## Mục lục

Các chủ đề theo thứ tự kế hoạch giảng dạy trong đề cương (§5). Cột slide là các tệp hiện có cho từng chủ đề.

| # | Chủ đề (đề cương) | Slide | Ghi chú |
| --- | --- | --- | --- |
| 0 | Introduction to AI | `Lecture0-Introduction To AI (local teaching source)` | [[vi/Library/artificial-intelligence/introduction-to-ai\|Bài 0]] |
| 1.1 | Problem solving by search: problem formulation | `Lecture1-P1-Search Problem Formulation (local teaching source)` | [[vi/Library/artificial-intelligence/search-problem-formulation\|Bài 1.1]] |
| 1.2 | Global search | `Lecture1-P2-Global Search (local teaching source)` | [[vi/Library/artificial-intelligence/global-search\|Bài 1.2]] |
| 1.3 | Local search | `Lecture1-P3-Local Search (local teaching source)` | [[vi/Library/artificial-intelligence/local-search\|Bài 1.3]] |
| 1.4 | Heuristic functions | `Lecture1-P4-Heuristic Functions (local teaching source)` | [[vi/Library/artificial-intelligence/heuristic-functions\|Bài 1.4]] |
| 2.1 | Adversarial search (minimax) | `Lecture2-P1-Minimax (local teaching source)` | [[vi/Library/artificial-intelligence/adversarial-search\|Bài 2.1]] |
| 2.2 | Monte-Carlo tree search (MCTS) | `Lecture2-P2-MCTS (local teaching source)` | [[vi/Library/artificial-intelligence/monte-carlo-tree-search\|Bài 2.2]] |
| 3 | Constraint satisfaction problems | `Lecture3-Constraint Satisfaction Problems (local teaching source)` | [[vi/Library/artificial-intelligence/constraint-satisfaction-problems\|Bài 3]] |
| 4.1 | Logical inference with propositional logic | `Lecture4-P1-PL-based Logical Agents (local teaching source)` | [[vi/Library/artificial-intelligence/propositional-logic\|Bài 4.1]] |
| 4.2 | Logical inference with first-order logic | `Lecture4-P2-FOL-based Logical Agents (local teaching source)` | [[vi/Library/artificial-intelligence/first-order-logic\|Bài 4.2]] |
| 4.3 | Bayesian networks for uncertain inference | `Lecture4-P3-Bayesian Network (local teaching source)` | [[vi/Library/artificial-intelligence/bayesian-networks\|Bài 4.3]] |
| 5.1 | Machine learning: basic concepts | `Lecture5-P1-Machine Learning (local teaching source)` | [[vi/Library/artificial-intelligence/machine-learning-basics\|Bài 5.1]] |
| 5.2 | ID3 decision tree | `Lecture5-P2-ID3 (local teaching source)` | [[vi/Library/artificial-intelligence/id3-decision-tree\|Bài 5.2]] |
| 6.1 | Multi-layer perceptron | `Lecture6-P1-MLP (local teaching source)` | [[vi/Library/artificial-intelligence/multi-layer-perceptron\|Bài 6.1]] |
| 7.1 (website) | Convolutional neural network | `Lecture5-P4-CNN (local teaching source)` | [[vi/Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |
| 7.2 (website) | Graph Neural Networks | Slide lưu cục bộ | [[vi/Library/artificial-intelligence/graph-neural-networks\|GNN]] |
| 8 (website) | Reinforcement Learning | Slide lưu cục bộ | [[vi/Library/artificial-intelligence/reinforcement-learning\|RL]] |
| — | Recent advances in AI; ôn tập | chưa có slide | — |

Các số 7.1, 7.2 và 8 biểu thị thứ tự đọc trên website sau MLP.

## Ghi chú bài giảng

- [[vi/Library/artificial-intelligence/introduction-to-ai|Bài 0 — Giới thiệu Trí tuệ nhân tạo]]
- [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1 — Phát biểu bài toán tìm kiếm]]
- [[vi/Library/artificial-intelligence/global-search|Bài 1.2 — Các chiến lược tìm kiếm toàn cục]]
- [[vi/Library/artificial-intelligence/local-search|Bài 1.3 — Các chiến lược tìm kiếm cục bộ]]
- [[vi/Library/artificial-intelligence/heuristic-functions|Bài 1.4 — Hàm heuristic]]
- [[vi/Library/artificial-intelligence/adversarial-search|Bài 2.1 — Tìm kiếm đối kháng: Minimax và cắt tỉa Alpha-Beta]]
- [[vi/Library/artificial-intelligence/monte-carlo-tree-search|Bài 2.2 — Tìm kiếm cây Monte Carlo]]
- [[vi/Library/artificial-intelligence/constraint-satisfaction-problems|Bài 3 — Bài toán thỏa mãn ràng buộc]]
- [[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1 — Agent dựa trên tri thức và suy luận mệnh đề]]
- [[vi/Library/artificial-intelligence/first-order-logic|Bài 4.2 — Logic vị từ bậc một và suy luận bậc một]]
- [[vi/Library/artificial-intelligence/bayesian-networks|Bài 4.3 — Mạng Bayes]]
- [[vi/Library/artificial-intelligence/machine-learning-basics|Bài 5.1 — Học máy: các khái niệm cơ bản]]
- [[vi/Library/artificial-intelligence/id3-decision-tree|Bài 5.2 — Cây quyết định ID3]]
- [[vi/Library/artificial-intelligence/multi-layer-perceptron|Bài 6.1 — Perceptron nhiều lớp]]
- [[vi/Library/artificial-intelligence/convolutional-neural-networks|Bài 7.1 — Convolutional Neural Networks]]
- [[vi/Library/artificial-intelligence/graph-neural-networks|Bài 7.2 — Graph Neural Networks]]
- [[vi/Library/artificial-intelligence/reinforcement-learning|Bài 8 — Reinforcement Learning]]

## Bài tập và ví dụ có lời giải

Bài tập nằm ngay trong từng ghi chú bài giảng, cạnh phần kiến thức mà chúng luyện tập:

- Bài 1.1: phát biểu bài toán Tháp Hà Nội (Quiz 01) và vẽ search tree của nó (Quiz 02), có lời giải mẫu; cài đặt best-first search bằng Python trên bản đồ Romania.
- Bài 1.2: chạy tay BFS, UCS, DFS, GBFS và A* trên đồ thị quiz của slide (Quiz 01–04 và các quiz về A*) có lời giải mẫu; admissible heuristic cho 8-puzzle; cài đặt Python chạy được cho mọi chiến lược.
- Bài 1.3: hill climbing trên 4-queens (Quiz 01) và chọn lọc tỉ lệ với fitness (Quiz 02) có lời giải mẫu; thí nghiệm Python tái hiện tỉ lệ thành công 14% / 94% của 8-queens.
- Bài 1.4: tính effective branching factor; xây dựng pattern database 15,120 mục cho 8-puzzle bằng Python.
- Bài 2.1: minimax và alpha-beta trên cây quiz 27 lá (Quiz 01–02), expectimax (Quiz 03) và cắt tỉa expectimax, có lời giải mẫu và code Python.
- Bài 2.2: tính UCB1 (Quiz 01) và một vòng lặp MCTS (Quiz 02) có lời giải mẫu; kiểm tra ví dụ minh họa trên slide; MCTS với UCT trên Nim bằng Python.
- Bài 3: CSP xếp thời khóa biểu với arc consistency, ma phương Lucas, tô màu bản đồ, FC so với AC (Quiz 01–04) có lời giải mẫu; AC-3 và backtracking (MRV, degree, LCV, forward checking) bằng Python.
- Bài 4.1: model checking, validity/satisfiability, chuyển sang CNF, resolution refutation, forward/backward chaining và DPLL (Quiz 01–06) có lời giải mẫu và code Python.
- Bài 4.2: viết câu FOL, MGU, forward/backward chaining trên KB họ hàng, chứng minh bằng resolution (Quiz 01–05) có lời giải mẫu; unification và chaining bằng Python.
- Bài 4.3: mô hình hóa mạng (Snuffles, thành phố mưa), suy luận chính xác trên mạng Maya (Quiz 01–02), cỏ ướt, chẩn đoán hỏa hoạn, khử biến; liệt kê bằng Python.
- Bài 5.1: hồi quy, phân loại và k-means trên các bộ dữ liệu nhỏ bằng Python.
- Bài 5.2: entropy và độ lợi thông tin cho mọi thuộc tính của bài nhà hàng (kèm giá trị slide đã sửa), cây thời tiết theo từng tầng, Quiz 01 (tệp nhiễm virus), ID3 bằng Python.
- Bài 6.1: huấn luyện perceptron cho AND từng bước, mạng XOR của Quiz 03, lan truyền tiến và ngược trên mạng 3-2-3 của các câu đố, kiểm tra gradient và huấn luyện XOR bằng Python.
- Bài 7.1 (nhãn website): tính convolution bằng tay, phép tính nhiều channel được tô trên S8, kiểm tra shape/parameter và receptive field, forward pass Python hoàn chỉnh, cùng các đính chính rõ ràng cho công thức ELU, softmax và binary cross-entropy.
- Bài 7.2 — Tính hai vòng message passing, kiểm tra hoán vị, tính loss tại đỉnh và xác suất chuyển của node2vec.
- Bài 8 — Đối chiếu Bellman với kỳ vọng theo quỹ đạo, suy ra UCB1 và mô phỏng bandit mười arm bằng Python.

## Đồ án (Projects)

Ghi chú lý thuyết cho các đồ án của môn (không có lời giải): xem [[vi/Library/artificial-intelligence/project-theory/index|Đồ án Artificial Intelligence Foundations]].

- [[vi/Library/artificial-intelligence/project-theory/graph-neural-networks|Project 2 — Graph Neural Networks: Lý thuyết]]

## Ôn thi

Xem [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]] để có danh sách kiểm tra theo từng bài và câu hỏi luyện tập.

## Tài liệu tham khảo

- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 (giáo trình, đề cương §8).
- Lê Hoài Bắc và Tô Hoài Việt, *Giáo trình Cơ sở Trí tuệ nhân tạo*, Khoa Công nghệ Thông tin, NXB Khoa học Kỹ thuật, 2014 (giáo trình, đề cương §8).
- Richard S. Sutton và Andrew G. Barto, *Reinforcement Learning: An Introduction*, 2nd ed., MIT Press, 2018 (tài liệu đọc thêm, đề cương §8).

## Ví dụ độc lập bổ sung

- [[vi/Library/artificial-intelligence/convolution-arithmetic|Tính convolution và pooling]]
