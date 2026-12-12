---
title: Bài 3 — Bài toán thỏa mãn ràng buộc (Constraint Satisfaction Problems)
note_id: artificial-intelligence-constraint-satisfaction-problems
lang: vi
type: article
order: 30
sources:
  - Lecture3-Constraint Satisfaction Problems (local teaching source) (slides 1–59)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 6"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 9189a04fbbb9
tags:
  - artificial-intelligence
  - csp
  - search
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture3-Constraint Satisfaction Problems (local teaching source)`. **(S12)** = slide 12. Slide đánh dấu "Local search for CSPs" và "The structure of problems" là phần **tự học** (S2); chúng được trình bày ở Mục 5–6.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] (DFS, backtracking) và [[vi/Library/artificial-intelligence/local-search|Bài 1.3]] (local search, các bước kiểu min-conflicts).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Nhiều bài toán thực tế là **gán giá trị theo các quy tắc**: tô màu bản đồ sao cho các vùng kề nhau khác màu, xếp các môn thi vào khung giờ sao cho không sinh viên nào thi hai môn cùng lúc, điền Sudoku. Xem mỗi cấu hình đầy đủ là một trạng thái "hộp đen" (như ở [[vi/Library/artificial-intelligence/global-search|Bài 1.2]]) sẽ bỏ phí cấu trúc của các quy tắc. Một **bài toán thỏa mãn ràng buộc (CSP)** mô tả bài toán bằng các **biến**, **miền giá trị** của chúng và các **ràng buộc** giữa chúng, cho phép các thuật toán tổng quát cắt bỏ những phần rất lớn của không gian tìm kiếm: **nhất quán cung (AC-3)** loại các giá trị không thể trước khi tìm, và **tìm kiếm quay lui** với các heuristic chọn thứ tự thông minh (MRV, bậc, LCV) cùng suy diễn (forward checking, MAC) nhanh chóng tìm được lời giải. Đề thi thường yêu cầu phát biểu một CSP, chạy tay AC-3 hay forward checking, và áp dụng MRV/LCV trên bản đồ nước Úc.

Tuần 4 của đề cương (§5) học về bài toán thỏa mãn ràng buộc (CSP). Đến giờ, một trạng thái là **hộp đen** đối với thuật toán tìm kiếm. CSP mở chiếc hộp đó ra: một trạng thái là một tập **biến có giá trị**, và mục tiêu được mô tả bằng **ràng buộc**. Nhờ đó các thuật toán tổng quát có thể cắt tỉa những phần rất lớn của không gian tìm kiếm (S3–S4, S13). Nội dung (S2): phát biểu CSP; lan truyền ràng buộc (suy luận); backtracking search; local search cho CSP (tự học); cấu trúc của bài toán (tự học).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phát biểu một bài toán dưới dạng CSP $(X, D, C)$ và vẽ constraint graph của nó;
- phân loại biến (rời rạc/liên tục) và ràng buộc (unary, binary, bậc cao, global, preference);
- thực hiện node consistency và arc consistency, và chạy tay AC-3;
- chạy backtracking search với MRV, degree, LCV, forward checking và MAC;
- áp dụng local search min-conflicts và khai thác cấu trúc bài toán (bài toán con độc lập, cây, tính đối xứng).

**Lộ trình.**

1. Biểu diễn phân rã: phát biểu, tô màu bản đồ, xếp lịch job-shop, các loại ràng buộc, bài toán mật mã số học (§1).
2. Lan truyền ràng buộc: nhất quán nút và nhất quán cung, AC-3 (§2).
3. Tìm kiếm quay lui: heuristic thứ tự và suy diễn (§3).
4. Độ mạnh của từng loại suy diễn (§4).
5. Tìm kiếm cục bộ cho CSP: min-conflicts (§5, tự học).
6. Cấu trúc bài toán: bài toán con độc lập, cây, tập cắt (§6, tự học).
7. Code Python (§7, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/global-search|Bài 1.2]] (DFS, ý tưởng quay lui) và [[vi/Library/artificial-intelligence/local-search|Bài 1.3]] (tìm kiếm cục bộ, cho §5).

## 1. Từ trạng thái nguyên tử đến biểu diễn phân rã

Trong tìm kiếm trên không gian trạng thái, mỗi trạng thái là **nguyên tử** (không chia nhỏ được) và mỗi bài toán cần code riêng cho transition model (S3). CSP dùng **biểu diễn phân rã (factored representation)**: mỗi trạng thái là một tập biến, mỗi biến có một giá trị; bài toán được giải khi mọi biến có giá trị thỏa mọi ràng buộc trên biến đó (S4).

### 1.1 Phát biểu

Một CSP có ba thành phần (S6):

- $X = \{X_1, \dots, X_n\}$: tập các **biến**;
- $D = \{D_1, \dots, D_n\}$: một **miền giá trị (domain)** cho mỗi biến, $D_i = \{v_1, \dots, v_k\}$ = các giá trị cho phép của $X_i$;
- $C$: tập các **ràng buộc** $C_j = \langle \textit{scope}, \textit{rel} \rangle$, trong đó *scope* là bộ các biến tham gia và *rel* là một quan hệ xác định những giá trị chúng có thể nhận cùng nhau.

Giải CSP nói chung là bài toán **NP-complete** (S6).

### 1.2 Phép gán (assignment)

(S7)

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Assignment | giá trị gán cho một số biến, $\{X_i = v_i, X_j = v_j, \dots\}$ |
| Consistent | không vi phạm ràng buộc nào |
| Complete | mọi biến đều có giá trị |
| Partial | còn biến chưa được gán |
| **Solution** (lời giải) | phép gán vừa consistent **vừa** complete |
| Partial solution | phép gán partial nhưng consistent |

### 1.3 Ví dụ: tô màu bản đồ

Tô mỗi vùng của nước Úc màu đỏ, xanh lá hoặc xanh dương sao cho các vùng kề nhau khác màu (S8–S9). Trong **constraint graph**, node là biến và cạnh là ràng buộc (S8).

- **Biến:** $X = \{WA, NT, Q, NSW, V, SA, T\}$.
- **Miền giá trị:** $D_i = \{red, green, blue\}$.
- **Ràng buộc:** $SA \ne WA$, $SA \ne NT$, $SA \ne Q$, $SA \ne NSW$, $SA \ne V$, $WA \ne NT$, $NT \ne Q$, $Q \ne NSW$, $NSW \ne V$. ($SA \ne WA$ là cách viết tắt của $\langle (SA, WA), SA \ne WA \rangle$.)
- Một trong nhiều lời giải: $\{WA = red, NT = green, Q = red, NSW = green, V = red, SA = blue, T = red\}$.

```mermaid
flowchart LR
  WA --- NT
  WA --- SA
  NT --- SA
  NT --- Q
  SA --- Q
  SA --- NSW
  SA --- V
  Q --- NSW
  NSW --- V
  T
```

### 1.4 Ví dụ: lập lịch job-shop

Lắp ráp một chiếc ô tô gồm 15 công việc: lắp trục trước và sau, lắp bốn bánh xe, siết đai ốc từng bánh, gắn bốn nắp chụp bánh xe, kiểm tra (S10). Biến là **thời điểm bắt đầu** của các công việc: $Axle_F, Axle_B, Wheel_{RF}, Wheel_{LF}, Wheel_{RB}, Wheel_{LB}, Nuts_{RF}, \dots, Cap_{RF}, \dots, Inspect$ (S11).

- **Ràng buộc thứ tự (precedence):** nếu $T_1$ (thời lượng $d_1$) phải trước $T_2$: $T_1 + d_1 \le T_2$.
- **Ràng buộc loại trừ (disjunctive):** $T_1$ và $T_2$ không được chồng lấn: $T_1 + d_1 \le T_2$ hoặc $T_2 + d_2 \le T_1$ (S11).

Ràng buộc cụ thể (S12): lắp trục mất 10 phút và phải trước bánh xe ($Axle_F + 10 \le Wheel_{RF}$, …); mỗi bánh mất 1 phút, đai ốc 2, nắp chụp 1 ($Wheel_{RF} + 1 \le Nuts_{RF}$, $Nuts_{RF} + 2 \le Cap_{RF}$, …); một dụng cụ lắp trục dùng chung ($Axle_F + 10 \le Axle_B$ hoặc $Axle_B + 10 \le Axle_F$); kiểm tra là bước cuối và mất 3 phút ($X + d_X \le Inspect$ với mọi $X$ khác); hoàn thành trong 30 phút giới hạn mọi miền giá trị về $\{1, 2, \dots, 27\}$.

### 1.5 Vì sao phát biểu bài toán dưới dạng CSP?

Bộ giải CSP có thể **cắt bỏ những phần rất lớn** của không gian tìm kiếm mà một bộ tìm kiếm nguyên tử không làm được (S13). Sau khi chọn $SA = blue$, năm vùng lân cận của nó đều mất màu xanh dương: tìm kiếm nguyên tử vẫn xét $3^5 = 243$ cách gán cho năm vùng đó, còn bộ giải CSP chỉ $2^5 = 32$ — **ít hơn 87%**. CSP cũng giúp hiểu rõ bài toán và tổng quát hơn các heuristic riêng cho từng bài toán (S13).

### 1.6 Các loại biến và ràng buộc

**Biến** (S14): miền rời rạc hữu hạn (tô màu bản đồ, lập lịch có giới hạn thời gian); miền rời rạc **vô hạn** (số nguyên; lập lịch không giới hạn); miền **liên tục** (ví dụ thời điểm quan sát của kính viễn vọng Hubble; quy hoạch tuyến tính trong vận trù học).

**Ràng buộc** (S15–S16, S19):

| Loại | Ví dụ |
| --- | --- |
| **Unary** (một ngôi) — một biến | "Người Nam Úc ghét màu xanh lá": $\langle (SA), SA \ne green \rangle$ |
| **Binary** (hai ngôi) — hai biến | $\langle (SA, WA), SA \ne WA \rangle$ |
| **Bậc cao (higher-order)** — ba biến trở lên | $Between(X, Y, Z)$: $\langle (X, Y, Z), X < Y < Z \lor X > Y > Z \rangle$ |
| **Global** — số biến tùy ý | $Alldiff$: mọi biến nhận giá trị khác nhau |
| **Preference** (mềm) | "GS R thích dạy buổi sáng" — mã hóa thành chi phí (buổi chiều 2 điểm, buổi sáng 1) → **bài toán tối ưu ràng buộc (COP)** |

Một **binary CSP** chỉ có ràng buộc unary và binary và vẽ được thành constraint graph; mọi ràng buộc $n$ ngôi đều có thể chuyển thành ràng buộc hai ngôi (S15). Các ràng buộc ở trên (trừ preference) là **tuyệt đối (absolute)**: vi phạm chúng thì loại bỏ lời giải (S19).

### 1.7 Ví dụ: cryptarithmetic (phép tính mật mã)

$TWO + TWO = FOUR$: mỗi chữ cái là một chữ số khác nhau (S17–S18).

- **Biến:** $F, T, U, W, R, O$ và các số nhớ $C_1, C_2, C_3$ (các cột từ phải sang trái).
- **Miền giá trị:** $\{0, \dots, 9\}$.
- **Ràng buộc:** $Alldiff(F, T, U, W, R, O)$; phép cộng từng cột $O + O = R + 10 C_1$, $C_1 + W + W = U + 10 C_2$, $C_2 + T + T = O + 10 C_3$, $C_3 = F$; không có số 0 đứng đầu, $T \ne 0$, $F \ne 0$.

**Constraint hypergraph** biểu diễn ràng buộc Alldiff và bốn ràng buộc cột bằng các node hình vuông nối với các biến của chúng (S17).

> [!example] Bổ sung — một lời giải
> $734 + 734 = 1468$: $T = 7$, $W = 3$, $O = 4$, $F = 1$, $U = 6$, $R = 8$. Kiểm tra: $O + O = 8 = R$, $C_1 = 0$; $W + W = 6 = U$, $C_2 = 0$; $T + T = 14$, nên $O = 4$, $C_3 = 1 = F$.

> [!question]- Tự kiểm tra — phát biểu
> - Ba thành phần của một CSP là gì, và thế nào là lời giải? *Biến X, miền D, ràng buộc C; lời giải là một phép gán đầy đủ và nhất quán (S6–S7).*
> - Phát biểu bài toán tô màu bản đồ nước Úc. *Biến WA, NT, Q, NSW, V, SA, T; miền {red, green, blue}; ràng buộc: các vùng kề nhau khác màu, ví dụ WA ≠ NT (S8–S9).*
> - Nêu các loại ràng buộc. *Một ngôi, hai ngôi, bậc cao (toàn cục, ví dụ Alldiff), và ràng buộc ưu tiên (tạo ra bài toán tối ưu ràng buộc) (S14–S19).*

## 2. Lan truyền ràng buộc: suy luận trong CSP

**Lan truyền ràng buộc (constraint propagation)** dùng ràng buộc để giảm số giá trị hợp lệ của một biến, điều này lại làm giảm giá trị của các biến khác, cứ thế tiếp tục (S21). Nó để lại ít lựa chọn hơn cho việc tìm kiếm, có thể xen kẽ với tìm kiếm hoặc chạy như bước tiền xử lý, và đôi khi giải được cả bài toán mà không cần tìm kiếm (S21).

**Node consistency** (S22): một biến là node-consistent nếu mọi giá trị trong miền của nó thỏa các ràng buộc unary của nó. Nếu người Nam Úc không thích màu xanh lá, $D_{SA} = \{red, blue\}$.

**Arc consistency** (S23): $X_i$ là arc-consistent đối với $X_j$ nếu với **mọi** giá trị trong $D_i$ đều có **một** giá trị nào đó trong $D_j$ thỏa ràng buộc hai ngôi trên $(X_i, X_j)$.

- Ví dụ: $Y = X^2$ trên các chữ số thu hẹp $D_X$ còn $\{0, 1, 2, 3\}$ và $D_Y$ còn $\{0, 1, 4, 9\}$ (S23).
- Arc consistency có thể không có tác dụng: với $SA \ne WA$ và ba màu, mọi giá trị của $SA$ đều có một giá trị khác của $WA$ — quan hệ là $\{(red, green), (red, blue), (green, red), (green, blue), (blue, red), (blue, green)\}$ (S23).

```text
function AC-3(csp) returns false if an inconsistency is found and true otherwise
  queue ← a queue of arcs, initially all the arcs in csp
  while queue is not empty do
    (Xi, Xj) ← POP(queue)
    if REVISE(csp, Xi, Xj) then
      if size of Di = 0 then return false
      for each Xk in Xi.NEIGHBORS - {Xj} do
        add (Xk, Xi) to queue
  return true

function REVISE(csp, Xi, Xj) returns true iff we revise the domain of Xi
  revised ← false
  for each x in Di do
    if no value y in Dj allows (x, y) to satisfy the constraint between Xi and Xj then
      delete x from Di
      revised ← true
  return revised
```

(S24) Độ phức tạp trường hợp xấu nhất $O(cd^3)$ với $c$ ràng buộc hai ngôi (cạnh) và kích thước miền $d$.

> [!note] Bổ sung — $O(cd^3)$ đến từ đâu
> Một cạnh $(X_k, X_i)$ chỉ được đưa lại vào hàng đợi khi $D_i$ mất một giá trị, điều xảy ra tối đa $d$ lần, nên mỗi cạnh trong $2c$ cạnh có hướng được xử lý $O(d)$ lần; một lần REVISE so sánh $d \times d$ cặp giá trị. Tổng cộng $O(c \cdot d \cdot d^2) = O(cd^3)$.

**AC trên bản đồ sau khi đã gán $WA$ và $Q$** (S25–S26). Với $WA = red$, $Q = green$, các miền còn lại là $NT, SA \in \{blue\}$, $NSW \in \{red, blue\}$, $V \in \{red, green, blue\}$:

1. $SA \to NSW$ consistent ($SA = blue$, $NSW = red$). $NSW \to SA$: $NSW = red$ ổn, nhưng $NSW = blue$ không có giá trị nào của $SA$ → loại blue khỏi $NSW$ (S25).
2. Nếu $X$ mất một giá trị, các biến lân cận của nó phải được kiểm tra lại: $V \to NSW$ giờ không consistent với $V = red$ → loại red khỏi $V$ (S26).
3. $SA \to NT$: $SA = blue$ không tương thích với $NT = blue$ → loại blue khỏi $SA$; $D_{SA}$ **rỗng** — phát hiện thất bại (S26).

**Arc consistency phát hiện thất bại sớm hơn forward checking** (S26). Nó có thể chạy trước khi tìm kiếm hoặc sau mỗi phép gán, lặp lại cho đến khi không còn mâu thuẫn; nó đánh đổi chi phí phụ để loại bỏ những vùng mâu thuẫn lớn (S27). Khi một miền bị thu hẹp, các cạnh *đi vào* có thể mất tính consistent, còn các cạnh đi ra vẫn consistent (S27).

### 2.1 Bài tập: Quiz 01 — xếp thời khóa biểu (S28–S29)

Các lớp học vào thứ Hai/Tư/Sáu; mỗi giáo sư chỉ dạy một lớp tại một thời điểm.

| Lớp | Giờ | | Giáo sư | Có thể dạy |
| --- | --- | --- | --- | --- |
| 1 Intro to Programming | 8:00–9:00 | | A | 3, 4 |
| 2 Intro to AI | 8:30–9:30 | | B | 2, 3, 4, 5 |
| 3 Natural Language Processing | 9:00–10:00 | | C | 1, 2, 3, 4, 5 |
| 4 Computer Vision | 9:00–10:00 | | | |
| 5 Machine Learning | 9:30–10:30 | | | |

Phát biểu CSP với mỗi lớp là một biến (miền giá trị, ràng buộc), vẽ constraint graph, cho biết miền giá trị sau khi chạy arc consistency (đã áp dụng ràng buộc unary), và đưa ra một lời giải.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - **Biến:** $C_1, \dots, C_5$. **Miền giá trị** (ràng buộc unary = khả năng dạy): $C_1 \in \{C\}$, $C_2 \in \{B, C\}$, $C_3 \in \{A, B, C\}$, $C_4 \in \{A, B, C\}$, $C_5 \in \{B, C\}$.
> - **Ràng buộc:** hai lớp trùng giờ phải có giáo sư khác nhau: $C_1 \ne C_2$, $C_2 \ne C_3$, $C_2 \ne C_4$, $C_3 \ne C_4$, $C_3 \ne C_5$, $C_4 \ne C_5$. (8:00–9:00 và 9:00–10:00 chỉ chạm nhau, nên $C_1$–$C_3$ không phải ràng buộc; tương tự $C_2$–$C_5$.)
> - **Constraint graph:** các cạnh 1–2, 2–3, 2–4, 3–4, 3–5, 4–5.
> - **Sau arc consistency:** $C_1 = \{C\}$ buộc $C_2 = \{B\}$, điều này loại B khỏi $C_3$ và $C_4$: $C_1 \in \{C\}$, $C_2 \in \{B\}$, $C_3 \in \{A, C\}$, $C_4 \in \{A, C\}$, $C_5 \in \{B, C\}$. Mọi giá trị còn lại đều có giá trị hỗ trợ.
> - **Một lời giải:** $C_1 = C$, $C_2 = B$, $C_3 = A$, $C_4 = C$, $C_5 = B$ (hoặc hoán đổi A và C giữa $C_3$ và $C_4$).
>
> Đã kiểm tra bằng code AC-3 và backtracking ở Mục 7.

### 2.2 Bài tập: Quiz 02 — ma phương bậc 3 (S30)

Một ma phương (magic square) bậc $n$ là cách xếp $n^2$ số nguyên dương phân biệt sao cho mọi hàng, cột và hai đường chéo có cùng tổng. Công thức của Édouard Lucas cho bậc 3, với các số nguyên dương $p, q, z$:

| | | |
| --- | --- | --- |
| $p + q - z$ | $p + 2q + z$ | $p$ |
| $p + z$ | $p + q$ | $p + 2q - z$ |
| $p + 2q$ | $p - z$ | $p + q + z$ |

tạo thành ma phương với hằng số $3(p + q)$ khi $0 < q < z < p$ và $z \ne 2q$ (S30). Hãy phát biểu cách xây dựng này thành một CSP trên $p, q, z$ với miền ban đầu $\{1, \dots, 9\}$, và giải nó với hằng số ma phương 15.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - **Biến:** $p, q, z$; **miền giá trị** $\{1, \dots, 9\}$.
> - **Ràng buộc:** $3(p + q) = 15$, tức $p + q = 5$; $q < z$; $z < p$; $z \ne 2q$; và cả chín ô đều thuộc $\{1, \dots, 9\}$ và khác nhau (một ràng buộc Alldiff trên chín biểu thức).
> - **Lan truyền:** $q < z < p$ và $p + q = 5$ cho $q \in \{1, 2\}$, $p \in \{3, 4\}$. $q = 2, p = 3$ không còn $z$ nào thỏa $2 < z < 3$. Vậy $q = 1$, $p = 4$, và $1 < z < 4$ với $z \ne 2$ cho $z = 3$.
> - **Lời giải:** $p = 4$, $q = 1$, $z = 3$:
>
> | | | |
> | --- | --- | --- |
> | 2 | 9 | 4 |
> | 7 | 5 | 3 |
> | 6 | 1 | 8 |
>
> Mọi hàng, cột và đường chéo đều có tổng 15 (lời giải duy nhất, đã kiểm tra bằng cách liệt kê).

> [!question]- Tự kiểm tra — nhất quán cung
> - Khi nào X → Y là nhất quán cung? *Với mỗi giá trị của X đều có một giá trị của Y thỏa ràng buộc giữa chúng (S21–S27).*
> - Nhất quán cung có đối xứng không? *Không: SA → NSW có thể nhất quán trong khi NSW → SA thì không (S25).*
> - Nếu AC-3 để lại mọi miền khác rỗng, có chắc có lời giải không? *Không chắc; nhất quán cung chỉ cắt tỉa. Một miền rỗng thì chứng minh là không có lời giải.*

## 3. Backtracking search cho CSP

### 3.1 CSP như một bài toán tìm kiếm

(S32) Một trạng thái là một phép gán partial; một hành động mở rộng phép gán đó.

- **Trạng thái đầu:** phép gán rỗng $\{\}$.
- **Successor function:** gán giá trị cho một biến chưa gán, tương thích với phép gán hiện tại (thất bại nếu không có).
- **Goal test:** phép gán đã complete.

Mọi phép gán complete của $n$ biến đều xuất hiện ở độ sâu $n$. Nếu làm ngây thơ, branching factor ở độ sâu $l$ là $(n - l)d$, cho ra $n! \cdot d^n$ lá trong khi chỉ có $d^n$ phép gán complete phân biệt (S32).

**Tính giao hoán (commutativity)** (S33): thứ tự thực hiện các phép gán không quan trọng ($WA = red$ rồi $NT = green$ giống $NT = green$ rồi $WA = red$), nên mỗi node của search tree chỉ cần xét **một biến**. Branching factor trở thành $d$ và có $d^n$ lá (S33). Slide 34 cho thấy một phần search tree cho bài toán tô màu với các biến được gán theo thứ tự WA, NT, Q, ….

```text
function BACKTRACKING-SEARCH(csp) returns a solution or failure
  return BACKTRACK(csp, { })

function BACKTRACK(csp, assignment) returns a solution or failure
  if assignment is complete then return assignment
  var ← SELECT-UNASSIGNED-VARIABLE(csp, assignment)
  for each value in ORDER-DOMAIN-VALUES(csp, var, assignment) do
    if value is consistent with assignment then
      add {var = value} to assignment
      inferences ← INFERENCE(csp, var, assignment)
      if inferences ≠ failure then
        add inferences to csp
        result ← BACKTRACK(csp, assignment)
        if result ≠ failure then return result
        remove inferences from csp
      remove {var = value} from assignment
  return failure
```

(S35) Ba câu hỏi thiết kế: biến nào tiếp theo (SELECT-UNASSIGNED-VARIABLE)? Thử các giá trị theo thứ tự nào (ORDER-DOMAIN-VALUES)? Thực hiện suy luận gì (INFERENCE)?

### 3.2 Thứ tự biến và thứ tự giá trị

| Heuristic | Quy tắc | Vì sao | Slide |
| --- | --- | --- | --- |
| **Minimum remaining values (MRV)** | chọn biến có ít giá trị hợp lệ nhất | "fail-first" (thất bại sớm): chọn biến dễ thất bại nhất, giúp cắt tỉa cây; thường tốt hơn thứ tự ngẫu nhiên/cố định, đôi khi hơn nhiều bậc độ lớn | S36 |
| **Degree heuristic** | chọn biến tham gia nhiều ràng buộc nhất với các biến chưa gán | giảm branching factor về sau; dùng làm **tiêu chí phá hòa** cho MRV | S37 |
| **Least constraining value (LCV)** | thử trước giá trị loại bỏ ít lựa chọn nhất của các biến lân cận | "fail-last" (thất bại muộn): để lại nhiều linh hoạt nhất | S38 |

Ví dụ: sau $WA = red$, $NT = green$, $SA$ chỉ còn một giá trị, nên MRV chọn nó (S36). Lúc đầu, $SA$ có degree cao nhất (5); các biến khác trừ $T$ có degree 2 hoặc 3 (S37).

> [!note] Bổ sung — vì sao chọn biến theo fail-first nhưng chọn giá trị theo fail-last (câu hỏi ở S38)
> Mọi biến cuối cùng đều phải được gán, nên chọn biến khó nhất trước giúp lộ ra ngõ cụt sớm, khi quay lui còn rẻ. Với giá trị, ta chỉ cần **một** giá trị dùng được; thử giá trị hứa hẹn nhất trước nghĩa là ít có khả năng phải quay lui ở biến này.

### 3.3 Đan xen tìm kiếm và suy luận

**Forward checking (FC)** (S39): sau khi gán $X$, xóa khỏi miền của mỗi biến lân cận chưa gán $Y$ những giá trị không tương thích với giá trị của $X$. MRV + FC hoạt động tốt trên nhiều bài toán. FC làm cho các biến lân cận arc-consistent với biến hiện tại nhưng **không nhìn xa hơn**, nên bỏ sót một số mâu thuẫn.

Ví dụ ở slide 40 trên bản đồ Úc:

| Bước | WA | NT | Q | NSW | V | SA | T |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ban đầu | RGB | RGB | RGB | RGB | RGB | RGB | RGB |
| $WA = red$ | **R** | GB | RGB | RGB | RGB | GB | RGB |
| $Q = green$ | **R** | B | **G** | RB | RGB | B | RGB |
| $V = blue$ | **R** | B | **G** | R | **B** | — (rỗng) | RGB |

Sau $Q = green$, NT và SA đều là $\{blue\}$ và kề nhau — đã là ngõ cụt, nhưng FC chỉ nhận ra khi $V = blue$ làm SA rỗng (S40). Arc consistency sẽ phát hiện sớm hơn một bước (Mục 2). Kết hợp với MRV, FC giải bài toán tô màu dễ dàng (S41).

**Maintaining arc consistency (MAC)** (S42): sau khi gán $X_i$, khởi động AC-3 chỉ với các cạnh $(X_j, X_i)$ cho các biến lân cận chưa gán $X_j$ và lan truyền như bình thường; nếu miền nào trở nên rỗng thì quay lui ngay. MAC mạnh hơn FC vì nó lan truyền xa hơn các biến lân cận trực tiếp.

### 3.4 Bài tập: Quiz 03–04 (S43–S45)

**Quiz 03** (S43): tô tám vùng X1–X8 của bản đồ ở slide 43 bằng màu đỏ, vàng hoặc xanh dương sao cho các vùng kề nhau khác màu.

**Quiz 04** (S44–S45): một binary CSP có constraint graph với các cạnh A–B, A–C, A–D, B–C, B–E, C–F; chưa biến nào được gán. Với mỗi tình huống độc lập, những miền nào **có thể** thay đổi?

1. A được gán; forward checking cho A.
2. A được gán và forward checking; sau đó B được gán; forward checking cho B.
3. A được gán; thực thi arc consistency.
4. A được gán và thực thi arc consistency; sau đó B được gán; thực thi arc consistency.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> **Quiz 03.** Đọc bản đồ, các cặp kề nhau là X1–X2, X1–X3, X2–X3, X2–X4, X3–X4, X3–X6, X3–X8, X4–X5, X5–X6, X5–X7, X6–X7, X6–X8; X3–X5 và X7–X8 dường như chỉ chạm nhau tại một góc. Cách tô
> X1 = blue, X2 = yellow, X3 = red, X4 = blue, X5 = yellow, X6 = blue, X7 = red, X8 = yellow
> hợp lệ dù hai điểm tiếp xúc ở góc đó có được tính là biên giới hay không (đã kiểm tra bằng chương trình dùng MRV + degree + LCV + forward checking; giống SA ở bản đồ Úc, X3 có degree cao nhất và được tô trước).
>
> **Quiz 04.**
> 1. FC cho A chỉ thay đổi các biến lân cận chưa gán của A: **B, C, D**.
> 2. FC cho B (A đã được gán): các biến lân cận chưa gán của B là **C, E**.
> 3. Arc consistency lan truyền xa hơn các biến lân cận: **B, C, D, E, F** (E qua B, F qua C).
> 4. Sau khi gán B: **C, E, F** (F qua C). D chỉ nối với A đã được gán, nên không thể thay đổi.

> [!question]- Tự kiểm tra — quay lui
> - MRV, heuristic bậc và LCV chọn gì? *MRV: biến còn ít giá trị hợp lệ nhất; bậc: phá thế hòa của MRV bằng biến tham gia nhiều ràng buộc nhất với các biến chưa gán; LCV: thử trước giá trị loại bỏ ít giá trị nhất của các biến kề (S36–S38).*
> - Trong bài toán tô màu nước Úc khi chưa gán gì, heuristic bậc chọn biến nào đầu tiên? *SA, có 5 vùng kề (S36–S38).*
> - Forward checking và MAC khác nhau thế nào? *FC chỉ loại giá trị không nhất quán ở các biến kề với biến vừa gán; MAC chạy nhất quán cung đầy đủ sau mỗi phép gán và phát hiện thất bại sớm hơn (S39–S42).*

## 4. Tóm tắt độ mạnh của suy luận

> [!tip] Bổ sung — node consistency ⊂ forward checking ⊂ MAC
> Node consistency chỉ xét một biến; forward checking xét các cạnh đi vào biến vừa gán; MAC (AC-3) lan truyền qua toàn đồ thị. Lan truyền càng nhiều thì càng ít node tìm kiếm nhưng mỗi node tốn nhiều công hơn; MAC thường đáng giá với các bài toán khó.

## 5. Local search cho CSP (tự học)

**Complete-state formulation** (S47): bắt đầu với giá trị cho **mọi** biến (các ràng buộc bị vi phạm) và mỗi lần thay đổi một biến để giải quyết xung đột. Heuristic **min-conflicts** chọn giá trị làm số xung đột với các biến khác là nhỏ nhất.

```text
function MIN-CONFLICTS(csp, max_steps) returns a solution or failure
  inputs: csp, a constraint satisfaction problem
          max_steps, the number of steps allowed before giving up
  current ← an initial complete assignment for csp
  for i = 1 to max_steps do
    if current is a solution for csp then return current
    var ← a randomly chosen conflicted variable from csp.VARIABLES
    value ← the value v for var that minimizes CONFLICTS(var, v, current, csp)
    set var = value in current
  return failure
```

(S48) Slide 49 cho thấy một lời giải hai bước bằng min-conflicts cho 8-queens: mỗi bước chuyển một quân hậu đang xung đột trong cột của nó sang ô có ít xung đột nhất, hòa thì chọn ngẫu nhiên.

Min-conflicts hiệu quả đến bất ngờ (S47): bài toán **một triệu quân hậu** được giải trong khoảng 50 bước; lập lịch quan sát một tuần cho **kính viễn vọng Hubble** giảm từ 3 tuần xuống khoảng 10 phút.

Cải tiến (S50–S51): landscape của min-conflicts có nhiều **plateau** (hàng triệu phép gán chỉ cách lời giải một xung đột), nên dùng **plateau search** (bước đi ngang), **tabu search** (nhớ các trạng thái vừa thăm và cấm quay lại) hoặc **simulated annealing**. **Đánh trọng số ràng buộc (constraint weighting)**: gán cho mỗi ràng buộc một trọng số $W_i$, ban đầu bằng 1; mỗi bước, thay đổi cặp biến/giá trị có tổng trọng số các ràng buộc bị vi phạm nhỏ nhất, rồi tăng trọng số của mọi ràng buộc vẫn bị vi phạm — tập trung tìm kiếm vào các ràng buộc khó.

**Bối cảnh trực tuyến (online)** (S52): lịch bay hàng tuần với hàng nghìn chuyến bay và hàng chục nghìn phân công nhân sự có thể bị phá vỡ bởi thời tiết xấu tại một sân bay. Local search **sửa** nó với ít thay đổi, bắt đầu từ lịch hiện tại; backtracking với tập ràng buộc mới sẽ lâu hơn và có thể cho ra lịch thay đổi nhiều.

## 6. Cấu trúc của bài toán (tự học)

- **Bài toán con độc lập** (S54): nếu $S_i$ giải $CSP_i$, thì $\bigcup_i S_i$ giải $\bigcup_i CSP_i$ — ví dụ Tasmania và đất liền. Với $n$ biến chia thành các bài toán con $c$ biến, có $n/c$ bài toán con, mỗi bài tốn tối đa $d^c$: tổng $O(d^c \, n/c)$, **tuyến tính theo $n$**, so với $O(d^n)$ nếu không phân rã.
- **CSP có cấu trúc cây** (S55–S56): nếu hai biến bất kỳ chỉ nối với nhau bằng một đường duy nhất, CSP giải được trong thời gian **tuyến tính theo số biến**. Một CSP là **directed arc-consistent (DAC)** theo thứ tự $X_1, \dots, X_n$ khi và chỉ khi mọi $X_i$ arc-consistent với mỗi $X_j$, $j > i$. Chọn một gốc, sắp xếp các biến theo **thứ tự topo** (mỗi biến đứng sau cha của nó), làm cho các cạnh directed arc-consistent từ lá lên, rồi gán giá trị từ gốc xuống mà không cần quay lui.
- **Đưa đồ thị về cây** (S57–S58): (a) **cutset conditioning** — gán giá trị cho một số biến (ví dụ $SA$) và cắt tỉa miền của các biến khác để phần còn lại tạo thành cây; (b) **tree decomposition** — chia constraint graph thành các bài toán con liên thông, giải độc lập từng bài rồi kết hợp lời giải.
- **Cấu trúc của giá trị** (S59): với $n$ màu, mỗi lời giải có $n!$ biến thể bằng cách hoán vị tên màu ($WA, NT, SA$ cần ba màu khác nhau: $3!$ cách). Một **ràng buộc phá đối xứng (symmetry-breaking)**, ví dụ $NT < SA < WA$ theo thứ tự chữ cái của tên màu, chỉ để lại một: $NT = blue$, $SA = green$, $WA = red$.

> [!note] Bổ sung — vì sao cây lại dễ
> Trên một cây, khi giá trị của một biến đã cố định, các node con chỉ cần tương thích với đúng giá trị đó. Directed arc consistency từ lá lên đảm bảo mỗi giá trị của node cha đều có giá trị tương thích ở mỗi node con, nên việc gán từ trên xuống không bao giờ phải quay lui. Tổng công việc: $n - 1$ cạnh × $O(d^2)$ = $O(nd^2)$.

## 7. Bổ sung — AC-3 và backtracking bằng Python

```python
from collections import deque
from itertools import product


class CSP:
    """Binary CSP: variables, domains and a predicate constraint(Xi, x, Xj, y) for each arc."""

    def __init__(self, domains, neighbors, constraint):
        self.domains = {v: list(d) for v, d in domains.items()}
        self.neighbors, self.constraint = neighbors, constraint


def revise(csp, xi, xj):
    """REVISE (slide 24): drop values of Xi that have no support in Xj."""
    removed = [x for x in csp.domains[xi]
               if not any(csp.constraint(xi, x, xj, y) for y in csp.domains[xj])]
    for x in removed:
        csp.domains[xi].remove(x)
    return bool(removed)


def ac3(csp, queue=None):
    """AC-3 (slide 24). Returns False if some domain becomes empty."""
    queue = deque(queue if queue is not None else [(xi, xj) for xi in csp.neighbors for xj in csp.neighbors[xi]])
    while queue:
        xi, xj = queue.popleft()
        if revise(csp, xi, xj):
            if not csp.domains[xi]:
                return False
            queue.extend((xk, xi) for xk in csp.neighbors[xi] if xk != xj)
    return True


def backtracking_search(csp):
    """BACKTRACK (slide 35) with MRV + degree tie-break, LCV and forward checking."""
    def conflicts_ruled_out(var, value, assignment):
        return sum(1 for n in csp.neighbors[var] if n not in assignment
                   for y in csp.domains[n] if not csp.constraint(var, value, n, y))

    def backtrack(assignment):
        if len(assignment) == len(csp.domains):
            return assignment
        unassigned = [v for v in csp.domains if v not in assignment]
        var = min(unassigned, key=lambda v: (len(csp.domains[v]),                       # MRV
                                             -sum(n not in assignment for n in csp.neighbors[v])))  # degree
        for value in sorted(csp.domains[var], key=lambda x: conflicts_ruled_out(var, x, assignment)):  # LCV
            saved = {v: list(d) for v, d in csp.domains.items()}
            csp.domains[var] = [value]
            assignment[var] = value
            ok = True
            for n in csp.neighbors[var]:                                                   # forward checking
                if n not in assignment:
                    csp.domains[n] = [y for y in csp.domains[n] if csp.constraint(var, value, n, y)]
                    ok = ok and bool(csp.domains[n])
            if ok and (result := backtrack(assignment)) is not None:
                return result
            csp.domains = saved
            del assignment[var]
        return None

    return backtrack({})


different = lambda xi, x, xj, y: x != y

# Australia (slides 8-9).
AUS = {"WA": ["NT", "SA"], "NT": ["WA", "SA", "Q"], "SA": ["WA", "NT", "Q", "NSW", "V"],
       "Q": ["NT", "SA", "NSW"], "NSW": ["Q", "SA", "V"], "V": ["SA", "NSW"], "T": []}
print("Australia:", backtracking_search(CSP({v: ["red", "green", "blue"] for v in AUS}, AUS, different)))

# Arc consistency example (slide 23): Y = X^2 over digits.
xy = CSP({"X": range(10), "Y": range(10)}, {"X": ["Y"], "Y": ["X"]},
         lambda a, x, b, y: (y == x * x) if a == "X" else (x == y * y))
ac3(xy)
print("Y = X^2:", xy.domains)

# Quiz 01 (slides 28-29): classes and professors.
classes = {1: (800, 900), 2: (830, 930), 3: (900, 1000), 4: (900, 1000), 5: (930, 1030)}
overlap = lambda a, b: classes[a][0] < classes[b][1] and classes[b][0] < classes[a][1]
timetable = CSP({1: "C", 2: "BC", 3: "ABC", 4: "ABC", 5: "BC"},        # unary constraints applied
                {c: [d for d in classes if d != c and overlap(c, d)] for c in classes}, different)
print("timetable arcs:", sorted({tuple(sorted((c, d))) for c in classes for d in timetable.neighbors[c]}))
ac3(timetable)
after_ac3 = {v: "".join(d) for v, d in timetable.domains.items()}  # copy: the search below changes domains
print("after AC-3:", after_ac3, "| solution:", backtracking_search(timetable))

# Quiz 02 (slide 30): Lucas' magic square with constant 15.
for p, q, z in product(range(1, 10), repeat=3):
    cells = [p + q - z, p + 2 * q + z, p, p + z, p + q, p + 2 * q - z, p + 2 * q, p - z, p + q + z]
    if 3 * (p + q) == 15 and 0 < q < z < p and z != 2 * q and all(1 <= c <= 9 for c in cells) and len(set(cells)) == 9:
        print("magic square p, q, z =", (p, q, z), "rows:", cells[:3], cells[3:6], cells[6:])

# Quiz 03 (slide 43): eight regions, including the two corner contacts X3-X5 and X7-X8.
edges = [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4), (3, 6), (3, 8), (4, 5), (5, 6), (5, 7), (6, 7), (6, 8), (3, 5), (7, 8)]
MAP = {i: [b for a, b in edges if a == i] + [a for a, b in edges if b == i] for i in range(1, 9)}
coloring = backtracking_search(CSP({i: ["red", "yellow", "blue"] for i in MAP}, MAP, different))
print("map quiz:", coloring, "| valid:", all(coloring[a] != coloring[b] for a, b in edges))

# Slide 13: after SA = blue, the five neighbours have 2 colours each instead of 3.
print("assignments:", 3 ** 5, "->", 2 ** 5, f"({1 - 2 ** 5 / 3 ** 5:.0%} fewer)")
# Australia: {'SA': 'red', 'NT': 'green', 'Q': 'blue', 'NSW': 'green', 'WA': 'blue', 'V': 'blue', 'T': 'red'}
# Y = X^2: {'X': [0, 1, 2, 3], 'Y': [0, 1, 4, 9]}
# timetable arcs: [(1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5)]
# after AC-3: {1: 'C', 2: 'B', 3: 'AC', 4: 'AC', 5: 'BC'} | solution: {2: 'B', 1: 'C', 3: 'A', 4: 'C', 5: 'B'}
# magic square p, q, z = (4, 1, 3) rows: [2, 9, 4] [7, 5, 3] [6, 1, 8]
# map quiz: {3: 'red', 5: 'yellow', 6: 'blue', 4: 'blue', 2: 'yellow', 7: 'red', 1: 'blue', 8: 'yellow'} | valid: True
# assignments: 243 -> 32 (87% fewer)
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Phát biểu một CSP** (X, D, C) và vẽ đồ thị ràng buộc: tô màu bản đồ, xếp lịch, mật mã số học, các câu đố kiểu Sudoku (S6–S19, quiz S28–S30).
> - **Phân loại ràng buộc**: một ngôi, hai ngôi, bậc cao, toàn cục (Alldiff), ưu tiên (S14–S19).
> - **Nhất quán nút và cung**; **chạy tay AC-3**; độ phức tạp $O(cd^3)$ (S21–S27).
> - **Tìm kiếm quay lui** với **MRV, bậc, LCV**; **forward checking** và **MAC**; lần vết trên bản đồ nước Úc (S32–S45).
> - **Vì sao có $d^n$ lá chứ không phải $n! d^n$** (tính giao hoán) (S32–S35).
> - Tìm kiếm cục bộ **min-conflicts** (S47–S52).
> - **Cấu trúc**: bài toán con độc lập, CSP dạng cây trong $O(nd^2)$, điều kiện hóa theo tập cắt (S54–S59).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Consistent ≠ complete.** Lời giải cần cả hai.
- **Arc consistency có hướng**: $X \to Y$ consistent không suy ra $Y \to X$ consistent (slide 25: $SA \to NSW$ ổn, $NSW \to SA$ thì không).
- **Arc consistency nói chung không giải được CSP**; nó chỉ cắt tỉa. Miền rỗng ⇒ không có lời giải, nhưng miền không rỗng không đảm bảo có lời giải.
- **FC ≠ AC.** Forward checking chỉ xét các biến lân cận của biến vừa gán; MAC lan truyền xa hơn và phát hiện thất bại sớm hơn.
- **MRV chọn biến, LCV sắp thứ tự giá trị**; degree heuristic là tiêu chí phá hòa của MRV, không thay thế nó.
- **Tính giao hoán** là điều giảm $n! d^n$ lá xuống $d^n$: mỗi mức chỉ gán một biến.
- **Min-conflicts không complete** (là local search), nhưng cực nhanh trên các bài toán lớn, ràng buộc lỏng.

## Tóm tắt

- Một CSP là $(X, D, C)$; lời giải là phép gán complete và consistent; ràng buộc có thể là unary, binary, bậc cao, global hoặc preference (COP).
- Lan truyền ràng buộc — node consistency, arc consistency (AC-3, $O(cd^3)$) — thu hẹp miền giá trị và có thể phát hiện thất bại trước khi tìm kiếm.
- Backtracking search gán một biến mỗi mức ($d^n$ lá), được dẫn dắt bởi MRV, degree và LCV, và đan xen với forward checking hoặc MAC.
- Local search min-conflicts, cùng plateau/tabu search và constraint weighting, giải được các CSP khổng lồ và sửa lịch trực tuyến.
- Cấu trúc giúp ích: bài toán con độc lập (tuyến tính theo $n$), CSP dạng cây ($O(nd^2)$), cutset conditioning, tree decomposition và phá đối xứng.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **CSP (X, D, C)** (bài toán thỏa mãn ràng buộc) | các biến, miền giá trị của chúng, và ràng buộc giữa chúng |
| **assignment** (phép gán) | giá trị được gán cho một số hoặc mọi biến |
| **consistent / complete assignment** (phép gán nhất quán / đầy đủ) | không vi phạm ràng buộc nào / mọi biến đều có giá trị |
| **constraint graph** (đồ thị ràng buộc) | biến là đỉnh, ràng buộc hai ngôi là cạnh |
| **global constraint** (ràng buộc toàn cục) | ràng buộc trên nhiều biến, ví dụ Alldiff |
| **node / arc consistency** (nhất quán nút / cung) | mọi giá trị thỏa ràng buộc một ngôi / mọi giá trị có giá trị hỗ trợ ở mỗi biến kề |
| **AC-3** | thuật toán chuẩn làm cho mọi cung nhất quán |
| **backtracking search** (tìm kiếm quay lui) | DFS gán từng biến một và quay lui khi thất bại |
| **MRV / degree / LCV** | ít giá trị còn lại nhất / nhiều ràng buộc nhất / giá trị ít ràng buộc nhất |
| **forward checking / MAC** | cắt tỉa biến kề của biến vừa gán / duy trì nhất quán cung đầy đủ |
| **min-conflicts** | tìm kiếm cục bộ đổi một biến đang xung đột sang giá trị ít xung đột nhất |

## Câu hỏi ôn tập

1. Phát biểu 4-queens thành một CSP (biến, miền giá trị, ràng buộc).
2. Phân biệt partial solution với solution.
3. Cho ví dụ về ràng buộc unary, binary, global và preference.
4. Làm cho $X \in \{1, 2, 3, 4\}$, $Y \in \{1, 2, 3, 4\}$ arc-consistent với ràng buộc $X < Y$.
5. AC-3 làm gì khi REVISE($X_i, X_j$) loại bỏ một giá trị, và vì sao?
6. Giải thích vì sao backtracking search chỉ gán một biến ở mỗi mức. Khi đó có bao nhiêu lá?
7. Định nghĩa MRV, degree heuristic và LCV, và giải thích "fail-first" so với "fail-last".
8. Chạy forward checking trên bản đồ Úc với $WA = red$, $Q = green$, $V = blue$. Khi nào phát hiện thất bại? AC sẽ phát hiện khi nào?
9. Forward checking và MAC khác nhau thế nào?
10. Vì sao CSP có cấu trúc cây giải được trong thời gian tuyến tính?
11. Giải thích min-conflicts và hai cách thoát khỏi plateau.
12. Tính đối xứng tạo ra bao nhiêu lời giải tương đương khi tô 3 màu, và làm sao một ràng buộc có thể loại bỏ chúng?

> [!question]- Đáp án ngắn
> 1. Biến $Q_1..Q_4$ (hàng của quân hậu ở mỗi cột), miền $\{1, 2, 3, 4\}$, ràng buộc với $i < j$: $Q_i \ne Q_j$ và $|Q_i - Q_j| \ne j - i$.
> 2. Partial solution consistent nhưng chưa complete; solution vừa consistent vừa complete.
> 3. $SA \ne green$; $SA \ne WA$; $Alldiff(F, T, U, W, R, O)$; "GS R thích dạy buổi sáng" kèm chi phí.
> 4. $X \in \{1, 2, 3\}$, $Y \in \{2, 3, 4\}$.
> 5. Nó đưa lại vào hàng đợi các cạnh $(X_k, X_i)$ với các biến lân cận khác $X_k$, vì giá trị của chúng có thể đã dựa vào giá trị vừa bị loại của $X_i$.
> 6. Các phép gán có tính giao hoán nên thứ tự không quan trọng; $d^n$ lá thay vì $n! d^n$.
> 7. MRV: ít giá trị hợp lệ nhất; degree: nhiều ràng buộc nhất với các biến chưa gán; LCV: giá trị loại bỏ ít giá trị của biến lân cận nhất. Mọi biến đều phải được gán nên đối mặt với biến khó nhất trước; chỉ cần một giá trị nên thử giá trị hứa hẹn nhất trước.
> 8. Sau $V = blue$, miền của SA rỗng. AC sẽ phát hiện ngay sau $Q = green$, vì NT và SA kề nhau và cùng là $\{blue\}$.
> 9. FC chỉ cắt tỉa các biến lân cận của biến vừa gán; MAC chạy AC-3 từ các cạnh đó và tiếp tục lan truyền.
> 10. Với thứ tự topo, directed arc consistency từ lá lên đảm bảo có thể gán giá trị từ gốc xuống mà không quay lui: $O(nd^2)$.
> 11. Lặp lại việc chọn một biến đang xung đột và gán cho nó giá trị ít xung đột nhất. Plateau search (bước đi ngang) và tabu search (cấm các trạng thái gần đây); ngoài ra còn simulated annealing.
> 12. $3! = 6$ cho mỗi lời giải; ví dụ yêu cầu $NT < SA < WA$ theo một thứ tự cố định của tên màu.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture3-Constraint Satisfaction Problems (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 6, "Constraint Satisfaction Problems". Các ví dụ, hình vẽ và pseudocode trên slide bám theo chương này (nhận xét; slide không ghi rõ).

Bài trước: [[vi/Library/artificial-intelligence/monte-carlo-tree-search|Bài 2.2]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
