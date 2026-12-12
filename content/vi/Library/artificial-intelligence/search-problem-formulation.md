---
title: Bài 1.1 — Phát biểu bài toán tìm kiếm (Search Problem Formulation)
note_id: artificial-intelligence-search-problem-formulation
lang: vi
type: article
order: 11
sources:
  - Lecture1-P1-Search Problem Formulation (local teaching source) (slides 1–46)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §4–5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 3 (§3.1–3.3)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 877d59adc1a3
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
> **Nguồn.** Slide bài giảng `Lecture1-P1-Search Problem Formulation (local teaching source)` (môn Artificial Intelligence Foundations *Artificial Intelligence*, phần "Problem Solving by Search"). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Nhiều bài toán AI trông khác nhau bề ngoài (tìm đường giữa các thành phố, giải 8-puzzle, đặt 8 quân hậu lên bàn cờ) nhưng có chung một cấu trúc: có các trạng thái, các hành động chuyển giữa các trạng thái, một trạng thái xuất phát và một mục tiêu. Khi một bài toán được viết theo dạng này, cùng các **thuật toán tìm kiếm** giải được tất cả. Bài này dạy bước đầu tiên và quan trọng nhất: **phát biểu** một bài toán thành bài toán tìm kiếm với sáu thành phần, chọn một **trừu tượng hóa** tốt, và hiểu thuật toán tìm kiếm khám phá nó bằng cách dựng một **cây tìm kiếm** với **frontier** và bảng **reached**. Mọi bài tìm kiếm sau (tìm kiếm mù, heuristic, cục bộ, đối kháng, CSP) đều dựa trên các định nghĩa này.

Bài này mở đầu Phần I của Artificial Intelligence Foundations, *Problem Solving by Search* (giải quyết vấn đề bằng tìm kiếm). Đề cương môn học xếp nó vào tuần 1 với chủ đề "Problem solving by Search: Problem Formulation" (đề cương §5). Bài trả lời ba câu hỏi:

1. Một **problem-solving agent** biến một nhiệm vụ thành thứ mà máy tính có thể tìm kiếm như thế nào? (S3–S14)
2. Các **search problem** cụ thể trông ra sao, từ trò chơi đố đến lập lộ trình thực tế? (S15–S28)
3. Một **search algorithm** cần những gì — search tree, frontier, bảng reached và các tiêu chí đánh giá hiệu năng? (S29–S46)

Các bài tiếp theo đều dùng lại mọi định nghĩa ở đây: tìm kiếm mù và tìm kiếm có thông tin (global search), local search và heuristic function.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phát biểu một bài toán dưới dạng search problem bằng cách nêu đủ sáu thành phần của nó (chuẩn đầu ra G2.1 trong đề cương);
- giải thích vì sao cần abstraction (trừu tượng hóa) và thế nào là một abstraction hợp lệ (valid) và hữu ích (useful);
- phân biệt **state space** với **search tree**, và phân biệt các node *expanded*, *generated*, *frontier* và *reached*;
- lần theo (trace) thuật toán tổng quát **best-first search** và mô tả cấu trúc dữ liệu của một node;
- giải thích redundant path và so sánh tree search, graph search với cycle checking;
- nêu bốn tiêu chí đánh giá thuật toán tìm kiếm và ý nghĩa của $b$, $d$, $m$.

**Lộ trình.**

1. Agent giải quyết vấn đề: ví dụ Romania, bốn giai đoạn, sáu thành phần, trừu tượng hóa (§1).
2. Các bài toán ví dụ: thế giới máy hút bụi, 8-puzzle, 8 quân hậu, bài toán "4" của Knuth, bài toán thực tế (§2).
3. Tìm lời giải: cây tìm kiếm, frontier và reached, tìm kiếm best-first, đường đi dư thừa, các tiêu chí đánh giá (§3).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/introduction-to-ai|Bài 0]] (agent). Bạn cần ý niệm về đồ thị (đỉnh và cạnh) và hàng đợi.

## 1. Problem-solving agent

### 1.1 Ví dụ xuyên suốt: chuyến du lịch ở Romania

Bài giảng dùng bản đồ đường bộ đơn giản hóa của một phần nước Romania, ghi khoảng cách theo dặm (miles) (S4). Agent đang ở thành phố **Arad** và cần đến **Bucharest**. Ta giả định agent luôn có thông tin về thế giới thông qua bản đồ (S5).

### 1.2 Quy trình giải quyết vấn đề gồm bốn giai đoạn

Agent đi qua bốn giai đoạn (S5–S7):

```mermaid
flowchart LR
  G[Goal formulation] --> P[Problem formulation] --> S[Search] --> E[Execution]
```

| Giai đoạn | Điều gì xảy ra | Ví dụ Romania |
| --- | --- | --- |
| **Goal formulation** (xác định mục tiêu) | Mục tiêu định hướng hành vi bằng cách giới hạn các mục đích, và do đó giới hạn các hành động cần xem xét (S6). | Đến được Bucharest. |
| **Problem formulation** (phát biểu bài toán) | Agent xây dựng mô tả về các trạng thái và hành động cần thiết để đạt mục tiêu (S6). | Mô hình hóa hành động đi từ một thành phố sang thành phố kề nó. |
| **Search** (tìm kiếm) | Agent *mô phỏng* các chuỗi hành động trong mô hình của mình cho đến khi tìm ra lời giải — trước khi thực hiện bất kỳ hành động nào trong thế giới thật (S7). | Tìm, ví dụ, Arad → Sibiu → Fagaras → Bucharest. |
| **Execution** (thực thi) | Agent lần lượt thực hiện từng hành động trong lời giải (S7). | Lái xe theo lộ trình. |

Một **solution** (lời giải) là một chuỗi hành động dẫn tới mục tiêu (S7).

> [!note] Bổ sung — "tìm kiếm diễn ra trong đầu"
> Việc tìm kiếm diễn ra hoàn toàn bên trong mô hình của agent. Vì agent cam kết với cả kế hoạch trước khi hành động, cách tiếp cận này phù hợp với môi trường fully observable, deterministic và known (quan sát được đầy đủ, tất định và đã biết), như bản đồ. Khi thế giới có thể gây bất ngờ, việc thực thi mù quáng một kế hoạch cố định không còn an toàn; các bài sau sẽ nới lỏng những giả định này.

### 1.3 Định nghĩa hình thức của search problem

Một search problem được định nghĩa hình thức bởi sáu thành phần (S8–S10):

| Thành phần | Định nghĩa | Ví dụ Romania |
| --- | --- | --- |
| **State space** (không gian trạng thái) | Tập các trạng thái mà môi trường có thể ở. | Các thành phố $\{\text{Arad}, \text{Zerind}, \dots\}$. |
| **Initial state** (trạng thái đầu) | Trạng thái agent bắt đầu. | Arad. |
| **Goal states** (trạng thái đích) | Tập gồm một hay nhiều trạng thái đích. Có thể có một đích, nhiều đích, hoặc đích được định nghĩa bằng một tính chất đúng với nhiều (thậm chí vô hạn) trạng thái. | Bucharest. |
| **Actions** (hành động) | Tập hữu hạn các hành động thực hiện được ở trạng thái $s$, ký hiệu $\textit{Actions}(s)$. | $\textit{Actions}(\text{Arad}) = \{\textit{ToSibiu}, \textit{ToTimisoara}, \textit{ToZerind}\}$. |
| **Transition model** (mô hình chuyển trạng thái) | $\textit{Result}(s, a)$ trả về trạng thái thu được khi thực hiện hành động $a$ ở trạng thái $s$. | $\textit{Result}(\text{Arad}, \textit{ToZerind}) = \text{Zerind}$. |
| **Action cost function** (hàm chi phí hành động) | $\textit{Action-Cost}(s, a, s')$ cho chi phí số khi áp dụng $a$ ở $s$ để đến $s'$. Hàm này nên phản ánh thước đo hiệu năng (performance measure) của agent. | Độ dài đường tính theo dặm, hoặc thời gian di chuyển. |

Chi phí hành động được giả định là **dương và cộng được** (positive and additive) (S10). Chi phí của một đường đi (path cost) là tổng chi phí các hành động, và một **optimal solution** (lời giải tối ưu) có path cost nhỏ nhất trong mọi lời giải:

$$
\text{PathCost}(s_0, a_1, s_1, \dots, a_k, s_k) = \sum_{i=1}^{k} \textit{Action-Cost}(s_{i-1}, a_i, s_i)
$$

> [!example] Bổ sung — lời giải chưa chắc đã tối ưu
> Lời giải trên slide 7, Arad → Sibiu → Fagaras → Bucharest, tốn $140 + 99 + 211 = 450$ dặm. Lộ trình Arad → Sibiu → Rimnicu Vilcea → Pitesti → Bucharest tốn $140 + 80 + 97 + 101 = 418$ dặm, nên lời giải đầu tiên hợp lệ nhưng không tối ưu. (Khoảng cách lấy theo bản đồ Romania chuẩn trong hình của giáo trình ở slide 4.)

### 1.4 State space dưới dạng đồ thị

State space có thể được biểu diễn bằng một **đồ thị (graph)** (S11):

- đỉnh (vertex) là trạng thái;
- cạnh có hướng giữa các đỉnh là hành động;
- một chuỗi hành động tạo thành một **path** (đường đi), và lời giải là một path từ initial state đến một goal state.

### 1.5 Phát biểu bài toán: abstraction

Cách phát biểu bài toán là một **mô hình (model)** — một mô tả toán học trừu tượng — chứ không phải bản thân thực tế (S12). Một chuyến đi xuyên quốc gia thật còn liên quan đến bạn đồng hành, tình trạng đường, thời tiết, giao thông và nhiều thứ khác; mô hình Romania chỉ giữ lại sự thay đổi vị trí (S12).

- **Abstraction** (trừu tượng hóa) là loại bỏ chi tiết khỏi một biểu diễn. Nó tạo ra một mô hình gần đúng, đơn giản hóa của thế giới — điều then chốt để giải quyết vấn đề một cách tự động (S13).
- Một abstraction là **valid** (hợp lệ) nếu mọi lời giải trừu tượng đều có thể chuyển thành lời giải trong thế giới chi tiết hơn (S13).
- Một abstraction là **useful** (hữu ích) nếu việc thực hiện từng hành động trong lời giải dễ hơn bài toán gốc (S13).
- Một abstraction **tốt** loại bỏ càng nhiều chi tiết càng tốt, nhưng vẫn hợp lệ và giữ cho các hành động trừu tượng dễ thực hiện (S14).

Slide 14 minh họa bằng hình một khuôn mặt được vẽ với ngày càng ít chi tiết: trừu tượng hóa quá mức ("có thể là bất cứ thứ gì hình tròn") làm mất thông tin cần thiết để nhận ra đối tượng.

> [!tip] Bổ sung — kiểm tra tính hợp lệ trong thực tế
> Với Romania, hành động trừu tượng *ToSibiu* là hợp lệ vì từ bất kỳ vị trí thật nào ở Arad cũng có cách thật để lái xe tới một vị trí thật nào đó ở Sibiu. Nó hữu ích vì lái xe giữa hai thành phố kề nhau là bài toán dễ hơn nhiều (với người lái) so với lập kế hoạch cho cả chuyến đi.

> [!question]- Tự kiểm tra — phát biểu bài toán
> - Nêu sáu thành phần của một bài toán tìm kiếm. *Không gian trạng thái, trạng thái đầu, các trạng thái đích, Actions(s), Result(s, a), Action-Cost(s, a, s') (S8–S10).*
> - Bốn giai đoạn của agent giải quyết vấn đề là gì? *Xác định mục tiêu, phát biểu bài toán, tìm kiếm, thực thi (S5–S7).*
> - Khi nào một trừu tượng hóa là hợp lệ, khi nào là hữu ích? *Hợp lệ: mọi lời giải trừu tượng đều mở rộng được thành lời giải thật; hữu ích: thực hiện các hành động trừu tượng dễ hơn bài toán gốc (S12–S14).*

## 2. Các bài toán ví dụ

### 2.1 Bài toán chuẩn hóa và bài toán thực tế

| Standardized problems (bài toán chuẩn hóa) | Real-world problems (bài toán thực tế) |
| --- | --- |
| Minh họa hoặc luyện tập các phương pháp giải quyết vấn đề. | Đem lại lời giải cho các vấn đề thực tiễn. |
| Mô tả ngắn gọn và chính xác. | Cách phát biểu mang tính riêng biệt, không chuẩn hóa. |
| Phù hợp làm benchmark để so sánh các thuật toán. | |

(S16)

### 2.2 Vacuum-cleaner world (thế giới máy hút bụi)

(S17–S18)

- **States:** xác định bởi vị trí của agent và ô nào có bụi. Với 2 ô có $2 \times 2^2 = 8$ trạng thái; với $n$ ô có $n \times 2^n$ trạng thái.
- **Initial state:** bất kỳ trạng thái nào.
- **Actions:** *Left*, *Right*, *Suck* (mô hình lớn hơn có thể thêm *Up* và *Down*).
- **Transition model:** các hành động có tác dụng như mong đợi, trừ việc đi *Left* ở ô trái cùng, đi *Right* ở ô phải cùng, hoặc *Suck* ở ô sạch thì không có tác dụng.
- **Goal states:** mọi ô đều sạch.
- **Action cost:** mỗi bước tốn 1.

> [!example] Bổ sung — đếm số trạng thái
> Agent có thể ở một trong $n$ ô, và mỗi ô độc lập sạch hoặc bẩn ($2^n$ tổ hợp), nên có $n \cdot 2^n$ trạng thái. Với $n = 3$: $3 \cdot 8 = 24$ trạng thái.

### 2.3 8-puzzle

(S19–S20)

- **States:** vị trí của từng ô trong tám ô số.
- **Initial state:** bất kỳ trạng thái nào.
- **Actions:** di chuyển *ô trống (blank)* — *Left*, *Right*, *Up*, *Down*.
- **Transition model:** ánh xạ một trạng thái và một hành động sang trạng thái kết quả.
- **Goal states:** bất kỳ trạng thái nào cũng có thể được chọn làm đích.
- **Action cost:** mỗi bước tốn 1.

8-puzzle thuộc họ sliding-block puzzle, mà phiên bản tổng quát là NP-complete (S20). Kích thước:

| Puzzle | Số trạng thái đến được | Ghi chú (S20) |
| --- | --- | --- |
| 8-puzzle | $9!/2 = 181{,}440$ | giải dễ dàng |
| 15-puzzle | $16!/2$, hơn 10 nghìn tỷ | giải tối ưu trong vài mili giây |
| 24-puzzle | khoảng $10^{25}$ | giải tối ưu trong vài giờ |

Một tính chất **chẵn lẻ (parity)** chia state space làm đôi: một goal bất kỳ chỉ đến được từ đúng một nửa số initial state có thể (S20). Đây là lý do các con số trên được chia cho 2.

> [!note] Bổ sung — "mô tả ô trống, không mô tả từng ô số"
> Nói "di chuyển ô trống sang trái" thay vì "di chuyển ô số 5 sang phải" cho tối đa 4 hành động mỗi trạng thái, thay vì một hành động cho mỗi cặp ô số–hướng. Chọn tập hành động là một phần của việc phát biểu bài toán và làm thay đổi branching factor.

### 2.4 Bài toán 8 quân hậu (8-queens): hai cách phát biểu

Đặt 8 quân hậu lên bàn cờ sao cho không quân nào tấn công quân nào. Chỉ trạng thái cuối cùng là quan trọng, nên action/path cost không đáng kể (S21).

- **Incremental formulation** (phát biểu tăng dần): bắt đầu từ bàn cờ trống và lần lượt thêm từng quân hậu.
- **Complete-state formulation** (phát biểu trạng thái đầy đủ): bắt đầu với cả 8 quân hậu trên bàn cờ và di chuyển chúng. (Sẽ dùng trong local search.)

**Incremental formulation đơn giản** (S22):

- **States:** mọi cách sắp xếp từ 0 đến 8 quân hậu trên bàn cờ.
- **Initial state:** bàn cờ không có quân hậu nào.
- **Actions:** thêm một quân hậu vào ô trống bất kỳ.
- **Transition model:** trả về bàn cờ đã có thêm quân hậu mới.
- **Goal states:** có 8 quân hậu trên bàn cờ, không quân nào bị tấn công.
- Số chuỗi cần xét: $64 \cdot 63 \cdots 57 \approx 1.8 \times 10^{14}$.

**Incremental formulation cải tiến** (S23) — không bao giờ đặt quân hậu vào ô đang bị tấn công:

- **States:** mọi cách sắp xếp $n$ quân hậu ($0 \le n \le 8$), mỗi cột một quân ở $n$ cột bên trái nhất, không quân nào tấn công quân nào.
- **Actions:** thêm một quân hậu vào ô bất kỳ của cột trống trái nhất sao cho nó không bị tấn công.
- 8-queens: từ $1.8 \times 10^{14}$ trạng thái giảm xuống chỉ còn **2,057** trạng thái; 100-queens: từ $10^{400}$ xuống khoảng $10^{52}$ trạng thái.
- Một cải thiện lớn, nhưng vẫn chưa đủ để bài toán trở nên khả thi (tractable) (S23).

> [!important] Bài học chính
> *Cùng một* bài toán có thể có state space với kích thước rất khác nhau tùy cách phát biểu. Đưa ràng buộc vào trạng thái và hành động thường là cách tối ưu hóa rẻ nhất.

### 2.5 Bài toán "số 4" của Knuth (1964)

Bắt đầu từ số 4, một chuỗi các phép giai thừa (factorial), căn bậc hai (square root) và làm tròn xuống (floor) có thể đạt tới bất kỳ số nguyên dương nào (S24).

- **States:** các số dương — một state space **vô hạn**.
- **Initial state:** 4.
- **Actions:** áp dụng factorial (chỉ với số nguyên), square root, hoặc floor.
- **Transition model:** định nghĩa toán học của các phép toán.
- **Goal states:** số nguyên dương mong muốn.
- **Action cost:** mỗi hành động tốn 1.

State space vô hạn xuất hiện trong các bài toán như sinh biểu thức toán học, mạch điện, chứng minh và chương trình (S24).

> [!example] Bổ sung — đi từ 4 đến 5
> $$
> \left\lfloor \sqrt{\sqrt{\sqrt{\sqrt{\sqrt{(4!)!}}}}} \right\rfloor = 5
> $$
> Ở đây $4! = 24$ và $(4!)! = 24! = 620{,}448{,}401{,}733{,}239{,}439{,}360{,}000$ — chính là con số lớn trên slide 24. Lấy căn bậc hai năm lần cho $24!^{1/32} \approx 5.54$, làm tròn xuống được 5. Lời giải dùng 8 hành động: hai lần factorial, năm lần square root, một lần floor.

### 2.6 Bài toán thực tế

**Tìm đường: du lịch bằng máy bay** (S25), như bài toán mà một website lập kế hoạch du lịch giải quyết:

- **States:** một vị trí (sân bay) *và* thời điểm hiện tại, cộng thêm thông tin "lịch sử" như các chặng trước, loại giá vé (fare base), và trạng thái nội địa/quốc tế.
- **Initial state:** sân bay nhà của người dùng.
- **Actions:** đi bất kỳ chuyến bay nào từ vị trí hiện tại, ở bất kỳ hạng ghế nào, khởi hành sau thời điểm hiện tại và còn đủ thời gian để chuyển tiếp trong sân bay.
- **Transition model:** vị trí mới là điểm đến của chuyến bay và thời điểm mới là giờ đến.
- **Goal states:** một thành phố đích.
- **Action cost:** kết hợp tiền vé, thời gian chờ, thời gian bay, thủ tục hải quan và xuất nhập cảnh, chất lượng ghế, thời điểm trong ngày, loại máy bay, v.v.

**Touring problem** (bài toán du hành) (S26) yêu cầu đi qua một *tập* địa điểm thay vì đến một đích duy nhất. Trong **traveling salesperson problem (TSP)**, mỗi thành phố phải được đi qua đúng một lần, và hành trình ngắn nhất (nếu yêu cầu). TSP là NP-hard. Ứng dụng gồm bố trí cấp hàng cho máy móc trong xưởng và lập lộ trình cho máy khoan bảng mạch tự động.

**Robot navigation** (điều hướng robot) (S27) tổng quát hóa bài toán tìm đường. Một robot tròn di chuyển trên mặt phẳng có search space về cơ bản hai chiều; robot có tay và chân thì có mỗi chiều cho một góc khớp (joint angle). Cần kỹ thuật nâng cao chỉ để biến search space liên tục thành hữu hạn, và robot thật còn phải xử lý sai số cảm biến và động cơ, partial observability và các agent khác.

> [!note] Bổ sung — vì sao trạng thái của bài toán máy bay cần thời gian
> Nếu trạng thái chỉ là "sân bay hiện tại", thì hai lần đến cùng một sân bay lúc 08:00 và 23:00 sẽ là cùng một trạng thái, dù chúng cho phép các chuyến bay tiếp theo khác nhau. Một trạng thái phải chứa mọi thông tin quyết định hành động nào khả dụng và chi phí của chúng. Đây là yêu cầu *Markov* đối với trạng thái.

### 2.7 Bài tập: phát biểu bài toán Tháp Hà Nội (Quiz 01, S28)

Slide yêu cầu phát biểu bài toán Tower of Hanoi (Tháp Hà Nội) với **ba cọc và ba đĩa**. Slide cho sẵn mô tả hành động — lấy đĩa trên cùng ở một cọc và đặt sang cọc khác, không bao giờ đặt đĩa lên đĩa nhỏ hơn — và chi phí 1 cho mỗi bước, phần còn lại để người học điền.

> [!example]- Bổ sung — một cách phát biểu (mở ra sau khi đã tự làm)
> Đánh số đĩa từ 1 (nhỏ nhất) đến 3 (lớn nhất) và các cọc là A, B, C.
> - **States:** bộ $(p_1, p_2, p_3)$ với $p_i \in \{A, B, C\}$ là cọc chứa đĩa $i$. Vì các đĩa trên một cọc phải xếp theo kích thước, cọc của từng đĩa xác định hoàn toàn cấu hình, nên có $3^3 = 27$ trạng thái.
> - **Initial state:** $(A, A, A)$.
> - **Actions:** "chuyển đĩa trên cùng của cọc $X$ sang cọc $Y$" với $X \ne Y$ (tối đa 6), chỉ hợp lệ khi $X$ không rỗng và đĩa trên cùng của $X$ nhỏ hơn đĩa trên cùng của $Y$ (hoặc $Y$ rỗng).
> - **Transition model:** đĩa $i$ được chuyển có $p_i = Y$; các đĩa khác giữ nguyên.
> - **Goal state:** $(C, C, C)$ — mọi đĩa ở cọc đích.
> - **Action cost:** 1 cho mỗi lần chuyển. Lời giải tối ưu có $2^3 - 1 = 7$ bước.

> [!question]- Tự kiểm tra — các bài toán ví dụ
> - Thế giới máy hút bụi hai ô có bao nhiêu trạng thái? *2 vị trí của agent × 2 × 2 trạng thái bụi = 8.*
> - 8-puzzle có bao nhiêu trạng thái đạt tới được? *9!/2 = 181.440 (S19–S20).*
> - Vì sao cách phát biểu thứ hai của bài toán 8 quân hậu giúp ích? *Đặt hậu theo từng cột và chỉ vào ô không bị tấn công làm không gian giảm từ khoảng 1,8 × 10¹⁴ chuỗi xuống 2.057 trạng thái (S21–S23).*

## 3. Tìm kiếm lời giải

### 3.1 Search algorithm và search tree

Một **search algorithm** nhận vào một search problem và trả về một lời giải hoặc báo thất bại (failure) (S30). Nó xây dựng một **search tree** (cây tìm kiếm) gồm các đường đi xuất phát từ initial state, nhằm tìm một đường đến goal state. Trong cây, mỗi **node** ứng với một trạng thái, mỗi **edge** ứng với một hành động, và **root** ứng với initial state (S30).

**State space và search tree** (S31):

| State space | Search tree |
| --- | --- |
| Tập các trạng thái của thế giới và các hành động chuyển giữa chúng. | Các đường đi giữa những trạng thái này, phát triển dần về phía mục tiêu. |
| Mỗi trạng thái xuất hiện một lần. | Cùng một trạng thái có thể xuất hiện ở nhiều node (mỗi đường đi tới nó một node). |
| Có thể có chu trình (cycle). | Mỗi node có **duy nhất một đường đi về root**. |

Ví dụ trên slide 30 làm rõ điều này: một đồ thị nhỏ với các trạng thái S, A, B, C, G được "trải" thành một cây, trong đó C và G xuất hiện nhiều lần.

### 3.2 Mở rộng node: frontier và reached

(S32–S33)

- Một node được **expanded** (mở rộng) khi ta áp dụng các hành động khả dụng lên trạng thái của nó, qua đó **generate** (sinh ra) các node con (successor).
- Các successor được sinh ra sẽ được thêm vào **frontier** (biên): tập các node sẵn sàng để mở rộng tại mỗi thời điểm.
- Một trạng thái được coi là **reached** (đã đạt tới) khi đã có một node được sinh ra cho nó. Reached nodes = expanded nodes + frontier nodes.

Trên slide 32, với bài toán tìm đường từ Arad: node đã mở rộng tô màu tím nhạt, node thuộc frontier tô màu xanh lá, và các node có thể được sinh ra tiếp theo vẽ bằng nét đứt mờ.

**Loopy path** (đường đi có vòng lặp) (S34–S35). Mở rộng Sibiu sinh ra node con Arad — đường đi Arad → Sibiu → Arad quay lại một trạng thái đã có trên đường đi. Loopy path không bao giờ là một phần của lời giải tối ưu (vì chi phí dương), nên không nên tìm kiếm tiếp từ đó. Slide 35 cho thấy một graph search trên bài toán Romania: ở mỗi giai đoạn, mọi node trong frontier đều được mở rộng nhưng không bao giờ sinh ra trạng thái đã reached.

### 3.3 Tính chất phân tách (separation property) của graph search

Frontier **phân tách** đồ thị state space thành hai vùng (S36–S37):

- **interior** (vùng trong): các trạng thái đã được mở rộng;
- **exterior** (vùng ngoài): các trạng thái chưa được reached.

Mọi đường đi từ initial state đến một trạng thái chưa reached đều phải đi qua frontier. Vì vậy thuật toán xét các trạng thái một cách có hệ thống cho đến khi tìm ra lời giải. Slide 37 minh họa trên một lưới chữ nhật: đầu tiên chỉ root được mở rộng, sau đó là node trên cùng của frontier, rồi các successor còn lại của root theo chiều kim đồng hồ.

### 3.4 Best-first search

**Best-first search** là một cách tiếp cận tổng quát: lặp lại việc chọn node $n$ trong frontier có **giá trị nhỏ nhất của evaluation function (hàm đánh giá) $f(n)$** (S38). Việc chọn $f$ quyết định chiến lược cụ thể. Thuật toán tổng quát (S39):

```text
function BEST-FIRST-SEARCH(problem, f) returns a solution node or failure
  node ← NODE(STATE=problem.INITIAL)
  frontier ← a priority queue ordered by f, with node as an element
  reached ← a lookup table, with one entry with key problem.INITIAL and value node
  while not IS-EMPTY(frontier) do
    node ← POP(frontier)
    if problem.IS-GOAL(node.STATE) then return node
    for each child in EXPAND(problem, node) do
      s ← child.STATE
      if s is not in reached or child.PATH-COST < reached[s].PATH-COST then
        reached[s] ← child
        add child to frontier
  return failure

function EXPAND(problem, node) yields nodes
  s ← node.STATE
  for each action in problem.ACTIONS(s) do
    s′ ← problem.RESULT(s, action)
    cost ← node.PATH-COST + problem.ACTION-COST(s, action, s′)
    yield NODE(STATE=s′, PARENT=node, ACTION=action, PATH-COST=cost)
```

Những điểm cần chú ý:

1. **Goal test được thực hiện khi node được lấy ra (pop)** khỏi frontier, không phải khi node được sinh ra.
2. Một node con chỉ được thêm vào nếu trạng thái của nó mới, hoặc nếu nó đến một trạng thái đã biết bằng **đường đi rẻ hơn**. Đây là cách best-first search tránh redundant path.
3. Thuật toán không có gì riêng cho Romania: nó chỉ gọi `ACTIONS`, `RESULT`, `ACTION-COST` và `IS-GOAL`, tức là phần phát biểu bài toán ở Mục 1.3.

> [!example] Bổ sung — cài đặt trực tiếp bằng Python
> Đoạn code dưới đây bám sát từng dòng pseudocode. Với $f(n) = $ path cost, nó hoạt động như uniform-cost search (học ở bài sau) và tìm ra lộ trình tối ưu.

```python
import heapq
from itertools import count


class Node:
    """A node in the search tree (slide 40): STATE, PARENT, ACTION, PATH-COST."""

    def __init__(self, state, parent=None, action=None, path_cost=0):
        self.state = state
        self.parent = parent
        self.action = action
        self.path_cost = path_cost


def expand(problem, node):
    """Generate the child nodes of `node` (EXPAND on slide 39)."""
    s = node.state
    for action in problem.actions(s):
        s2 = problem.result(s, action)
        cost = node.path_cost + problem.action_cost(s, action, s2)
        yield Node(s2, parent=node, action=action, path_cost=cost)


def best_first_search(problem, f):
    """BEST-FIRST-SEARCH (slide 39). Returns a goal node, or None for failure."""
    node = Node(problem.initial)
    tie = count()  # tie-breaker: heapq must never compare two Node objects
    frontier = [(f(node), next(tie), node)]  # priority queue ordered by f
    reached = {problem.initial: node}  # lookup table: state -> best node so far
    while frontier:
        _, _, node = heapq.heappop(frontier)
        if problem.is_goal(node.state):
            return node
        for child in expand(problem, node):
            s = child.state
            if s not in reached or child.path_cost < reached[s].path_cost:
                reached[s] = child
                heapq.heappush(frontier, (f(child), next(tie), child))
    return None


def path_states(node):
    """Follow PARENT pointers back to the root (slide 40)."""
    states = []
    while node is not None:
        states.append(node.state)
        node = node.parent
    return states[::-1]


class RouteProblem:
    """Route finding on an undirected road map with distances."""

    def __init__(self, initial, goal, roads):
        self.initial, self.goal = initial, goal
        self.graph = {}
        for (a, b), d in roads.items():
            self.graph.setdefault(a, {})[b] = d
            self.graph.setdefault(b, {})[a] = d

    def actions(self, s):
        return ["To" + city for city in self.graph[s]]

    def result(self, s, action):
        return action[len("To"):]

    def action_cost(self, s, action, s2):
        return self.graph[s][s2]

    def is_goal(self, s):
        return s == self.goal


# Part of the Romania road map (distances in miles).
ROADS = {
    ("Arad", "Zerind"): 75, ("Arad", "Sibiu"): 140, ("Arad", "Timisoara"): 118,
    ("Zerind", "Oradea"): 71, ("Oradea", "Sibiu"): 151,
    ("Sibiu", "Fagaras"): 99, ("Sibiu", "RimnicuVilcea"): 80,
    ("RimnicuVilcea", "Pitesti"): 97, ("RimnicuVilcea", "Craiova"): 146,
    ("Fagaras", "Bucharest"): 211, ("Pitesti", "Bucharest"): 101,
    ("Pitesti", "Craiova"): 138, ("Timisoara", "Lugoj"): 111,
    ("Lugoj", "Mehadia"): 70, ("Mehadia", "Drobeta"): 75,
    ("Drobeta", "Craiova"): 120,
}

problem = RouteProblem("Arad", "Bucharest", ROADS)
goal = best_first_search(problem, f=lambda n: n.path_cost)
print(path_states(goal), goal.path_cost)
# ['Arad', 'Sibiu', 'RimnicuVilcea', 'Pitesti', 'Bucharest'] 418
```

> [!tip] Bổ sung — lần theo các bước đầu (f = path cost)
> 1. Pop Arad (0). Sinh ra Zerind 75, Timisoara 118, Sibiu 140.
> 2. Pop Zerind (75). Sinh ra Oradea 146 (Arad đã reached với chi phí thấp hơn nên bị bỏ qua).
> 3. Pop Timisoara (118). Sinh ra Lugoj 229.
> 4. Pop Sibiu (140). Sinh ra Fagaras 239, Rimnicu Vilcea 220 (bỏ qua Arad và Oradea: không rẻ hơn).
> 5. Pop Oradea (146), rồi Rimnicu Vilcea (220): sinh ra Pitesti 317, Craiova 366.
> 6. … Bucharest được sinh ra lần đầu qua Fagaras với chi phí 450, sau đó được cải thiện thành 418 qua Pitesti. Vì goal test diễn ra lúc **pop**, mục Bucharest 418 rẻ hơn được pop trước và được trả về.

### 3.5 Cấu trúc dữ liệu cho tìm kiếm

Một **node** gồm bốn thành phần (S40):

| Trường | Ý nghĩa |
| --- | --- |
| `node.STATE` | Trạng thái mà node này ứng với. |
| `node.PARENT` | Node trong cây đã sinh ra node này. |
| `node.ACTION` | Hành động đã áp dụng lên trạng thái của node cha để sinh ra node này. |
| `node.PATH-COST` | Chi phí đường đi từ initial state đến node này. |

Lời giải được khôi phục bằng cách lần theo các con trỏ `PARENT` từ goal node ngược về initial node (S40).

**Frontier** là một hàng đợi (queue) mà quy tắc lấy phần tử quyết định chiến lược tìm kiếm (S41):

| Loại hàng đợi | Lấy ra | Chiến lược |
| --- | --- | --- |
| Priority queue (hàng đợi ưu tiên) | $f$ nhỏ nhất | uniform-cost search, A* |
| FIFO queue | node cũ nhất | breadth-first search (BFS) |
| LIFO queue (stack) | node mới nhất | depth-first search (DFS) |

Các trạng thái **reached** được lưu trong một lookup table (ví dụ hash table) với khóa là trạng thái và giá trị là node ứng với trạng thái đó (S41).

### 3.6 Redundant path (đường đi dư thừa)

Một **redundant path** là một **loopy path** hoặc một **suboptimal path** (đường đi chưa tối ưu) tới một trạng thái có thể đến được với chi phí thấp hơn; nhìn chung cả hai đều không thể tránh khỏi (S42). Đi theo chúng có thể biến một bài toán khả thi thành bất khả thi (intractable).

Ví dụ lưới trên slide 42: mỗi trạng thái có bốn successor, nên search tree độ sâu $d$ có $4^d$ lá (có trạng thái lặp), trong khi chỉ có khoảng $2d^2$ trạng thái phân biệt nằm trong phạm vi $d$ bước từ một trạng thái bất kỳ. Với $d = 20$: khoảng một nghìn tỷ node ($4^{20} \approx 1.1 \times 10^{12}$) nhưng chỉ khoảng 800 trạng thái phân biệt.

### 3.7 Ba cách xử lý redundant path

(S43–S44)

| Cách tiếp cận | Làm gì | Khi nào phù hợp | Bộ nhớ |
| --- | --- | --- | --- |
| **Tree search** | Không kiểm tra redundant path. | Các cách phát biểu mà hiếm khi hoặc không thể có hai đường đi tới cùng một trạng thái. | Thấp nhất |
| **Graph search** | Ghi nhớ mọi trạng thái đã reached và chỉ giữ đường đi tốt nhất tới mỗi trạng thái. | Có nhiều redundant path, và bảng reached vừa với bộ nhớ. | Tỉ lệ với số trạng thái đã reached |
| **Cycle checking** | Lần theo chuỗi node cha để xem trạng thái mới đã xuất hiện trên đường đi hiện tại chưa. Một số cài đặt lần hết chuỗi (loại mọi chu trình); số khác chỉ lần vài bước — cha, ông, cụ — và chỉ phát hiện chu trình ngắn. | Một giải pháp dung hòa: loại loopy path nhưng không loại redundant path nói chung. | Không tốn thêm bộ nhớ |

"Tree search" nghĩa là state space được *xem như* một cây, với duy nhất một đường đi từ mỗi node về root; bản thân state space vẫn là cùng một đồ thị dù ta tìm kiếm theo cách nào (S43).

### 3.8 Đánh giá hiệu năng giải quyết vấn đề

Bốn tiêu chí (S45):

- **Completeness** (tính đầy đủ) — thuật toán có luôn tìm ra lời giải nếu lời giải tồn tại (và báo thất bại nếu không) không?
- **Optimality** (cost optimality — tính tối ưu) — thuật toán có luôn tìm ra lời giải có chi phí nhỏ nhất không?
- **Time complexity** (độ phức tạp thời gian) — mất bao lâu để tìm ra lời giải?
- **Space complexity** (độ phức tạp không gian) — việc tìm kiếm cần bao nhiêu bộ nhớ?

Thời gian và bộ nhớ được đo một cách trừu tượng bằng số trạng thái và hành động được xét, thông qua ba đại lượng (S45):

| Ký hiệu | Ý nghĩa |
| --- | --- |
| $b$ | branching factor: số successor của một node cần được xét |
| $d$ | độ sâu: số hành động trong một lời giải tối ưu |
| $m$ | số hành động tối đa trên một đường đi bất kỳ (có thể là $\infty$) |

> [!note] Bổ sung — vì sao dùng $b$, $d$, $m$ thay cho $|V| + |E|$
> Trong tìm kiếm của AI, đồ thị state space thường ở dạng ẩn (được sinh ra bởi `ACTIONS`/`RESULT`) và có thể cực lớn hoặc vô hạn, như bài toán của Knuth. Đo chi phí bằng $b$, $d$ và $m$ mô tả phần đồ thị mà thuật toán thực sự chạm tới. Một cây độ sâu $d$ với branching factor $b$ có $1 + b + b^2 + \cdots + b^d = O(b^d)$ node.

### 3.9 Bài tập: search tree cho Tháp Hà Nội (Quiz 02, S46)

Vẽ hai mức đầu tiên của search tree cho bài toán Tháp Hà Nội với **ba cọc và hai đĩa**; có thể bỏ qua các trạng thái lặp lại giống hệt trên cùng một đường đi.

> [!example]- Bổ sung — một lời giải mẫu (mở ra sau khi đã tự làm)
> Dùng cách phát biểu ở Mục 2.7 với hai đĩa: trạng thái $(p_1, p_2)$, đĩa 1 nhỏ, đĩa 2 lớn, bắt đầu ở $(A, A)$.
> - **Mức 0:** $(A, A)$. Chỉ có đĩa nhỏ nằm trên cùng, nên nó chuyển sang B hoặc C.
> - **Mức 1:** $(B, A)$ và $(C, A)$.
> - **Mức 2:** từ $(B, A)$: chuyển đĩa nhỏ sang C được $(C, A)$; lúc này đĩa lớn có thể chuyển sang C, được $(B, C)$; chuyển đĩa nhỏ về A sẽ tạo lại root nên bỏ qua. Từ $(C, A)$: chuyển đĩa nhỏ sang B được $(B, A)$; chuyển đĩa lớn sang B được $(C, B)$; chuyển đĩa nhỏ về A thì bỏ qua.
>
> ```mermaid
> flowchart TD
>   R["(A,A)"] --> X["(B,A)"]
>   R --> Y["(C,A)"]
>   X --> X1["(C,A)"]
>   X --> X2["(B,C)"]
>   Y --> Y1["(B,A)"]
>   Y --> Y2["(C,B)"]
> ```
>
> Lưu ý $(C, A)$ và $(B, A)$ xuất hiện hai lần trong cây: search tree lặp lại trạng thái dù state space chỉ chứa mỗi trạng thái một lần.

> [!question]- Tự kiểm tra — tìm kiếm
> - Trạng thái và nút khác nhau thế nào? *Trạng thái là một cấu hình của thế giới; nút là một bản ghi trong cây tìm kiếm chứa trạng thái, nút cha, hành động và chi phí đường đi. Nhiều nút có thể cùng một trạng thái.*
> - Reached và expanded khác nhau thế nào? *Reached = expanded ∪ frontier; một nút trong frontier đã được sinh nhưng chưa được mở rộng (S32–S35).*
> - Nêu bốn tiêu chí đánh giá và ý nghĩa của b, d, m. *Tính đầy đủ, tối ưu chi phí, độ phức tạp thời gian và không gian; b = hệ số phân nhánh, d = độ sâu lời giải nông nhất, m = độ sâu tối đa (S45).*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Phát biểu một bài toán** (ví dụ tháp Hà Nội, máy hút bụi, 8-puzzle) với đủ sáu thành phần (S8–S10, S17–S28).
> - **Trừu tượng hóa**: vì sao, và thế nào là hợp lệ, hữu ích (S12–S14).
> - **Kích thước không gian trạng thái** của một cách phát biểu, và cách phát biểu tốt hơn làm nó nhỏ đi thế nào (8 quân hậu) (S19–S23).
> - **Không gian trạng thái và cây tìm kiếm**; **trạng thái và nút**; **expanded, generated, frontier, reached** (S30–S35).
> - **Tìm kiếm best-first**: mã giả, các trường của nút, khi nào kiểm tra đích (S38–S41).
> - **Đường đi dư thừa**: tree search, graph search, kiểm tra chu trình (S42–S44).
> - **Các tiêu chí đánh giá**: đầy đủ, tối ưu chi phí, thời gian, không gian; ý nghĩa của b, d, m (S45).
> - **Vẽ cây tìm kiếm** cho một bài toán nhỏ (Quiz 02, S46).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **State và node.** State là một cấu hình của thế giới; node là cấu trúc ghi chép trong search tree, lưu thêm node cha, hành động và path cost. Nhiều node có thể cùng một state.
- **Solution và optimal solution.** Mọi đường đi tới goal đều là lời giải; chỉ đường đi có chi phí nhỏ nhất mới tối ưu (xem ví dụ 450 và 418 dặm).
- **Cách phát biểu là một mô hình.** Một cách phát biểu kém (8-queens với $1.8 \times 10^{14}$ chuỗi) có thể khiến bài toán vô vọng dù thuật toán tốt.
- **Tree search không có nghĩa là "tìm kiếm trên cây".** Đó là chính sách không kiểm tra trạng thái lặp; state space bên dưới vẫn có thể là đồ thị có chu trình.
- **Reached ≠ expanded.** Reached = expanded ∪ frontier. Node trong frontier đã được sinh ra nhưng chưa được mở rộng.
- **Thời điểm goal test.** Trong BEST-FIRST-SEARCH, goal test được thực hiện khi pop node. Kiểm tra lúc sinh node có thể trả về một đường đi tới goal đắt hơn.
- **Hành động phải áp dụng được.** $\textit{Actions}(s)$ phụ thuộc vào $s$: đi *Left* ở ô trái cùng của vacuum world không có tác dụng, và nước đi Tháp Hà Nội đặt đĩa lên đĩa nhỏ hơn là không hợp lệ.

## Tóm tắt

- Một problem-solving agent đi qua **goal formulation → problem formulation → search → execution**.
- Một search problem = **state space, initial state, goal states, $\textit{Actions}(s)$, $\textit{Result}(s, a)$, $\textit{Action-Cost}(s, a, s')$**; chi phí dương và cộng được.
- Cách phát biểu tốt đến từ **abstraction hợp lệ và hữu ích**; cách phát biểu ảnh hưởng mạnh đến kích thước state space (8-queens: $1.8 \times 10^{14}$ so với 2,057).
- Thuật toán tìm kiếm xây dựng **search tree** trên state space nhờ **frontier** và bảng **reached**; **best-first search** với evaluation function $f$ là khuôn mẫu tổng quát.
- Redundant path được xử lý bằng **tree search**, **graph search** hoặc **cycle checking**.
- Các thuật toán được so sánh theo **completeness, cost optimality, time complexity và space complexity**, biểu diễn qua $b$, $d$ và $m$.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **state** (trạng thái) | một cấu hình có thể có của thế giới |
| **state space** (không gian trạng thái) | mọi trạng thái và các hành động nối chúng (một đồ thị) |
| **initial state / goal state** (trạng thái đầu / đích) | nơi agent bắt đầu / trạng thái mà nhiệm vụ đã xong |
| **Actions(s), Result(s, a)** | các hành động làm được ở s / trạng thái đạt được khi làm a ở s |
| **action cost** (chi phí hành động) | chi phí (dương) của một hành động; chi phí đường đi cộng dồn |
| **abstraction** (trừu tượng hóa) | bỏ chi tiết không liên quan khỏi mô tả bài toán |
| **search tree** (cây tìm kiếm) | cây các đường đi mà thuật toán khám phá từ trạng thái đầu |
| **node** (nút) | bản ghi trong cây tìm kiếm: trạng thái, cha, hành động, chi phí đường đi |
| **frontier** | các nút đã sinh đang chờ được mở rộng |
| **reached** | mọi trạng thái đã được sinh (expanded ∪ frontier) |
| **best-first search** | luôn mở rộng nút frontier có giá trị đánh giá f(n) nhỏ nhất |
| **b, d, m** | hệ số phân nhánh, độ sâu lời giải nông nhất, độ sâu tối đa |

## Câu hỏi ôn tập

1. Nêu sáu thành phần của một search problem và cho ví dụ từng thành phần với vacuum world 2 ô.
2. Abstraction *valid* khác abstraction *useful* ở điểm nào?
3. Vì sao cách phát biểu 8-queens cải tiến làm state space giảm mạnh như vậy, và vì sao nó vẫn chưa đủ cho 100 quân hậu?
4. Giải thích vì sao trạng thái của bài toán tìm đường bằng máy bay phải chứa thời điểm hiện tại.
5. Nêu hai điểm khác nhau giữa state space và search tree.
6. Định nghĩa *expanded*, *generated*, *frontier* và *reached*. Tập nào bằng hợp của hai tập còn lại?
7. Trong BEST-FIRST-SEARCH, vì sao một node con vẫn được thêm vào frontier khi trạng thái của nó đã có trong `reached`?
8. Cấu trúc dữ liệu nào cho frontier tương ứng với BFS, DFS và uniform-cost search?
9. So sánh tree search, graph search và cycle checking về bộ nhớ và loại redundant path mà chúng loại bỏ.
10. $b$, $d$ và $m$ ký hiệu điều gì? Vì sao $m$ có thể vô hạn?

> [!question]- Đáp án ngắn
> 1. States: (vị trí agent, bụi ở ô 1, bụi ở ô 2), 8 trạng thái; initial: bất kỳ; actions: Left, Right, Suck; transition: tác dụng như mong đợi, không tác dụng ở mép và khi hút ô sạch; goal: cả hai ô sạch; cost: 1 mỗi bước.
> 2. Valid: mọi lời giải trừu tượng đều cụ thể hóa được thành lời giải thật. Useful: mỗi hành động trừu tượng dễ thực hiện hơn bài toán gốc.
> 3. Nó không bao giờ sinh trạng thái có quân hậu bị tấn công và cố định mỗi cột một quân, nên loại bỏ phần lớn các chuỗi ($1.8 \times 10^{14} \to 2{,}057$). Với 100 quân hậu, không gian vẫn còn khoảng $10^{52}$ trạng thái.
> 4. Các chuyến bay khả dụng phụ thuộc vào thời điểm; thiếu nó, hai tình huống khác nhau sẽ thành cùng một trạng thái và transition model sẽ sai.
> 5. State space chứa mỗi trạng thái một lần và có thể có chu trình; search tree có thể chứa cùng một trạng thái ở nhiều node, và mỗi node có duy nhất một đường về root.
> 6. Expanded: đã áp dụng hành động để sinh successor. Generated: được tạo ra như một successor. Frontier: đã sinh nhưng chưa mở rộng. Reached: đã có node được sinh cho trạng thái đó; reached = expanded ∪ frontier.
> 7. Vì node con đến trạng thái đó bằng đường đi rẻ hơn; bảng reached được cập nhật để giữ đường đi tốt nhất.
> 8. FIFO queue → BFS; LIFO queue → DFS; priority queue sắp theo path cost → uniform-cost search.
> 9. Tree search: không tốn thêm bộ nhớ, không loại gì. Graph search: tốn bộ nhớ cho mọi trạng thái reached, loại mọi redundant path. Cycle checking: không tốn thêm bộ nhớ, loại loopy path (mọi chu trình hoặc chỉ chu trình ngắn) nhưng không loại các redundant path khác.
> 10. Branching factor, độ sâu của lời giải tối ưu, và độ dài tối đa của đường đi; $m$ vô hạn khi đường đi có thể kéo dài mãi, ví dụ do vòng lặp hoặc state space vô hạn.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture1-P1-Search Problem Formulation (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §4 Course outcomes và §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 3, "Solving Problems by Searching" (§3.1–3.3). Được liệt kê là giáo trình trong đề cương (§8). Hình vẽ và pseudocode trên slide bám theo chương này (nhận xét từ việc đối chiếu hai tài liệu; slide không ghi rõ).

Trang môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations — Artificial Intelligence]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
