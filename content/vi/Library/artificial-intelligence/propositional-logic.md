---
title: Bài 4.1 — Agent dựa trên tri thức và suy luận mệnh đề (Propositional Inference)
note_id: artificial-intelligence-propositional-logic
lang: vi
type: article
order: 41
sources:
  - Lecture4-P1-PL-based Logical Agents (local teaching source) (slides 1–89)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §2, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 7"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 48d999f447e3
tags:
  - artificial-intelligence
  - logic
  - knowledge-representation
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture4-P1-PL-based Logical Agents (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ký hiệu.** $\neg$ phủ định, $\land$ và, $\lor$ hoặc, $\Rightarrow$ kéo theo, $\Leftrightarrow$ khi và chỉ khi. Độ ưu tiên (cao nhất trước): $\neg, \land, \lor, \Rightarrow, \Leftrightarrow$.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Agent tìm kiếm chỉ biết những gì được mã hóa trong trạng thái và hành động của nó. Một **agent dựa trên tri thức (knowledge-based agent)** lưu các sự kiện về thế giới trong một **cơ sở tri thức (knowledge base)** và **suy luận** với chúng để rút ra những điều nó chưa từng quan sát trực tiếp: trong thế giới Wumpus, "ở đây có gió, vậy phải có một hố bên cạnh". Bài này giới thiệu ngôn ngữ đơn giản nhất cho kiểu suy luận đó, **logic mệnh đề**: cú pháp và ngữ nghĩa (mô hình, **hệ quả logic (entailment)**), và nhiều cách quyết định một kết luận có được suy ra không: kiểm tra mọi mô hình bằng bảng chân trị, áp dụng luật suy diễn, **hợp giải (resolution)** trên các mệnh đề ở dạng **CNF**, **suy diễn tiến và lùi** cho mệnh đề Horn, và các bộ giải SAT **DPLL** và **WalkSAT**. Đề thi thường yêu cầu đổi sang CNF, chứng minh hệ quả bằng hợp giải, kiểm tra tính hằng đúng hay thỏa được bằng bảng chân trị, và chạy suy diễn tiến hay lùi.

Bài này mở đầu **Phần II — Knowledge reasoning** (suy luận tri thức) của Artificial Intelligence Foundations: các thuật toán như forward/backward chaining và resolution cho phép agent suy luận trên một knowledge base dạng logic, tách tri thức khỏi suy luận (đề cương §2; §5 tuần 5, "Logical inference with propositional logic"). Nội dung (S2): agent dựa trên tri thức; thế giới Wumpus; suy luận bằng logic mệnh đề; chứng minh định lý mệnh đề (resolution, forward và backward chaining); kiểm tra mô hình mệnh đề hiệu quả (DPLL, WalkSAT).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích knowledge-based agent là gì và vì sao logic hữu ích cho nó;
- viết một knowledge base mệnh đề cho thế giới Wumpus;
- định nghĩa model, entailment (kéo theo logic), soundness, completeness, validity và satisfiability;
- quyết định entailment bằng model checking (bảng chân trị) và bằng luật suy diễn;
- chuyển câu sang CNF và chứng minh entailment bằng resolution refutation;
- chạy forward và backward chaining trên definite clause, và DPLL/WalkSAT trên CNF.

**Lộ trình.**

1. Agent dựa trên tri thức (§1).
2. Thế giới Wumpus (§2).
3. Logic mệnh đề: cú pháp, ngữ nghĩa, mô hình, hệ quả logic (§3).
4. Kiểm tra mô hình bằng bảng chân trị (§4).
5. Chứng minh định lý: luật suy diễn, hằng đúng và thỏa được, hợp giải, CNF, bác bỏ (§5).
6. Mệnh đề Horn: suy diễn tiến và lùi (§6).
7. Kiểm tra mô hình hiệu quả: DPLL và WalkSAT (§7).
8. Chọn phương pháp suy diễn (§8).
9. Code Python (§9, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/introduction-to-ai|Bài 0]] (agent). Bạn cần các phép nối Boolean AND, OR, NOT và bảng chân trị.

## 1. Knowledge-based agent (agent dựa trên tri thức)

**Problem-solving agent chỉ "biết" theo nghĩa hạn chế, cứng nhắc** (S4): chúng biết các hành động khả dụng và kết quả của chúng, nhưng không biết các sự thật tổng quát — một agent 8-puzzle không "biết" rằng hai ô không thể nằm cùng một chỗ. Biểu diễn phân rã của CSP đã cho phép một phần của agent hoạt động độc lập với miền bài toán (S4).

**Knowledge-based (KB) agent** suy luận trên một biểu diễn tri thức bên trong để quyết định hành động (S5). Được hỗ trợ bởi **logic**, chúng có thể kết hợp và tái kết hợp thông tin cho nhiều mục đích, nhận nhiệm vụ mới dưới dạng mục tiêu mô tả tường minh, trở nên thành thạo nhờ học tri thức mới, và thích nghi với thay đổi bằng cách cập nhật tri thức liên quan (S5).

- **Knowledge base (KB):** một tập **câu (sentence)**, mỗi câu là một khẳng định về thế giới; một **tiên đề (axiom)** là câu không được suy ra từ câu khác (S6).
- **Suy luận (inference):** suy ra câu mới từ các câu cũ; agent **TELL** (nói) cho KB câu mới và **ASK** (hỏi) KB những gì đã biết (S6).

Ví dụ nhỏ ở slide 7: agent cảm nhận $A$ và $\neg C$; KB chứa $A \Rightarrow (B \lor C)$; suy luận cho ra $B$, được thêm vào KB (S7).

## 2. Thế giới Wumpus

**Mô tả PEAS** (S9):

- **Môi trường:** lưới $4 \times 4$ phòng; agent bắt đầu ở $[1,1]$ quay mặt sang phải; vàng và Wumpus được đặt ngẫu nhiên; mỗi ô có thể là hố (pit) với xác suất 0.2 (giáo trình loại trừ ô xuất phát).
- **Thước đo hiệu năng:** $+1000$ khi trèo ra ngoài cùng với vàng, $-1000$ khi chết, $-1$ mỗi bước, $-10$ khi dùng mũi tên; trò chơi kết thúc khi agent chết hoặc trèo ra ngoài.
- **Bộ phận tác động:** *Forward*, *TurnLeft*/*TurnRight* 90°, *Grab*, *Shoot*, *Climb*.
- **Cảm biến:** *Stench* (mùi hôi), *Breeze* (gió), *Glitter* (lấp lánh), *Bump* (va chạm), *Scream* (tiếng hét); một percept là bộ 5, ví dụ $[Stench, Breeze, None, None, None]$.

**Khám phá** (S10–S13): ở $[1,1]$ không có gió hay mùi, nên $[1,2]$ và $[2,1]$ an toàn. Ở $[2,1]$ agent cảm thấy **gió**, nên có hố ở $[2,2]$ hoặc $[3,1]$. Nó quay lại và đến $[1,2]$, nơi nó ngửi thấy **mùi hôi** nhưng không có gió: Wumpus phải ở $[1,3]$ (không ở $[1,1]$, không ở $[2,2]$ vì $[2,1]$ không có mùi), và $[2,2]$ không có hố, nên hố ở $[3,1]$. Sau đó nó đi an toàn đến $[2,2]$ và $[2,3]$, nơi nó cảm nhận mùi, gió và **lấp lánh** — vàng (S13).

Một agent Wumpus dùng logic mệnh đề cần một KB gồm **64 ký hiệu mệnh đề phân biệt và 155 câu** (S14), ví dụ $\neg P_{1,1}$, $\neg W_{1,1}$, $B_{x,y} \Leftrightarrow (P_{x,y+1} \lor P_{x,y-1} \lor P_{x+1,y} \lor P_{x-1,y})$, $S_{x,y} \Leftrightarrow (W_{x,y+1} \lor \dots)$, "có ít nhất một Wumpus" $W_{1,1} \lor W_{1,2} \lor \dots \lor W_{4,4}$, và "có nhiều nhất một Wumpus" $\neg W_{1,1} \lor \neg W_{1,2}$, … cho mọi cặp.

> [!note] Bổ sung — đếm số câu
> 16 ô × 4 loại ký hiệu ($P, W, B, S$) = 64 ký hiệu. Các câu: 2 sự kiện ban đầu ($\neg P_{1,1}, \neg W_{1,1}$), 16 câu tương đương về gió và 16 về mùi, 1 câu "ít nhất một Wumpus", và $\binom{16}{2} = 120$ mệnh đề "nhiều nhất một Wumpus": $2 + 16 + 16 + 1 + 120 = 155$.

## 3. Logic mệnh đề (propositional logic)

### 3.1 Cú pháp

Câu nguyên tử là các ký hiệu mệnh đề (và $True$, $False$); câu phức được tạo bằng $\neg, \land, \lor, \Rightarrow, \Leftrightarrow$ và dấu ngoặc. Một **literal** là câu nguyên tử $P$ hoặc phủ định của nó $\neg P$ (S16).

### 3.2 Ngữ nghĩa, model và entailment

- Một **model** là một trừu tượng toán học xác định giá trị chân lý của mọi câu liên quan — ví dụ mọi cách gán số thực cho $x, y$ với câu $x + y = 4$. Nếu $\alpha$ đúng trong model $m$, ta nói $m$ **thỏa (satisfies)** $\alpha$ ($m$ là một model của $\alpha$); $M(\alpha)$ là tập mọi model của $\alpha$ (S17).
- Trong logic mệnh đề, một model gán đúng/sai cho mỗi ký hiệu: $\{P_{1,2}, P_{2,2}, P_{3,1}\}$ cho $2^3 = 8$ model, ví dụ $m_1 = \{P_{1,2} = false, P_{2,2} = false, P_{3,1} = true\}$ (S18). Giá trị chân lý được tính đệ quy; trong $m_1$: $\neg P_{1,2} \land (P_{2,2} \lor P_{3,1}) = true \land (false \lor true) = true$ (S18).
- **Entailment** (S19): $\alpha \models \beta$ khi và chỉ khi $\beta$ đúng trong mọi model mà $\alpha$ đúng, tức $M(\alpha) \subseteq M(\beta)$. Ví dụ: $x = 0$ kéo theo $xy = 0$ (nhưng không ngược lại: $xy = 0$ cũng đúng khi $y = 0$).
- Trong thế giới Wumpus sau vài bước đầu, $KB \models \alpha_1$ = "không có hố ở $[1,2]$", nhưng $KB \not\models \alpha_2$ = "không có hố ở $[2,2]$" (S20).

**Suy luận sound và complete** (S21). Viết $KB \vdash_i \alpha$ nếu thủ tục $i$ suy ra được $\alpha$ từ $KB$.

- $i$ là **sound** (đúng đắn) nếu $KB \vdash_i \alpha$ kéo theo $KB \models \alpha$ (chỉ suy ra những câu được entail).
- $i$ là **complete** (đầy đủ) nếu $KB \models \alpha$ kéo theo $KB \vdash_i \alpha$ (suy ra được mọi câu được entail).

Suy luận logic phải đảm bảo các cấu hình mới biểu diễn những khía cạnh của thế giới thực sự suy ra từ những gì các cấu hình cũ biểu diễn (S22: "Socrates là người; mọi người đều phải chết; Socrates phải chết").

### 3.3 Một knowledge base Wumpus đơn giản

Ký hiệu cho mỗi ô $[i, j]$: $P_{i,j}$ hố, $W_{i,j}$ Wumpus, $B_{i,j}$ gió, $S_{i,j}$ mùi (S23). Sau khi thăm $[1,1]$ và $[2,1]$:

$$
\begin{aligned}
R_1 &: \neg P_{1,1} \\
R_2 &: B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1}) \\
R_3 &: B_{2,1} \Leftrightarrow (P_{1,1} \lor P_{2,2} \lor P_{3,1}) \\
R_4 &: \neg B_{1,1} \\
R_5 &: B_{2,1}
\end{aligned}
$$

Ba cách trả lời $KB \models \alpha$? (S24): **model checking** (suy luận bằng liệt kê), **luật suy diễn** (chứng minh định lý), và **resolution refutation** (chuyển thành bài toán không thỏa được).

> [!question]- Tự kiểm tra — hệ quả logic
> - $KB \models \alpha$ nghĩa là gì? *α đúng trong mọi mô hình mà KB đúng: $M(KB) \subseteq M(\alpha)$ (S17–S22).*
> - Khi nào $\alpha \Rightarrow \beta$ đúng? *Khi α sai hoặc β đúng; nó chỉ sai khi α đúng, β sai.*

## 4. Model checking (kiểm tra mô hình)

Kiểm tra xem $\alpha$ có đúng trong mọi model mà $KB$ đúng hay không (S25). KB ở trên có 7 ký hiệu, nên có $2^7 = 128$ model; bảng chân trị cho thấy "không có hố ở $[1,2]$" đúng trong mọi model mà KB đúng (S25).

```text
function TT-ENTAILS?(KB, α) returns true or false
  inputs: KB, the knowledge base, a sentence in propositional logic
          α, the query, a sentence in propositional logic
  symbols ← a list of the proposition symbols in KB and α
  return TT-CHECK-ALL(KB, α, symbols, { })

function TT-CHECK-ALL(KB, α, symbols, model) returns true or false
  if EMPTY?(symbols) then
    if PL-TRUE?(KB, model) then return PL-TRUE?(α, model)
    else return true      // when KB is false, always return true
  else do
    P ← FIRST(symbols)
    rest ← REST(symbols)
    return (TT-CHECK-ALL(KB, α, rest, model ∪ {P = true})
            and TT-CHECK-ALL(KB, α, rest, model ∪ {P = false}))
```

(S26) Sound và complete; thời gian $O(2^n)$, bộ nhớ $O(n)$ (theo chiều sâu).

> [!example] Bổ sung — ba model của KB Wumpus
> Liệt kê 128 model (Mục 9), có đúng **3** model thỏa $R_1 \dots R_5$: trong cả ba, $P_{1,2}$ và $P_{2,1}$ đều sai (từ $R_2, R_4$) và $P_{2,2} \lor P_{3,1}$ đúng (từ $R_3, R_5$, $R_1$), cho $(P_{2,2}, P_{3,1}) \in \{(T,F), (F,T), (T,T)\}$. Vậy $KB \models \neg P_{1,2}$, nhưng $\neg P_{2,2}$ sai trong hai model: $KB \not\models \neg P_{2,2}$.

### 4.1 Bài tập: Quiz 01 — model checking (S27)

Luật và sự kiện: R1: IF hot AND smoky THEN fire; R2: IF alarm_beeps THEN smoky; R3: IF fire THEN sprinklers_on; F1: alarm_beeps; F2: hot. Với $H$ = hot, $S$ = smoky, $F$ = fire, $A$ = alarm_beeps, $R$ = sprinklers_on, hãy viết KB bằng logic mệnh đề và trả lời "Sprinklers_on?" bằng model checking.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> $KB = (H \land S \Rightarrow F) \land (A \Rightarrow S) \land (F \Rightarrow R) \land A \land H$.
> Trong $2^5 = 32$ model, các sự kiện buộc $A = H = true$; khi đó $A \Rightarrow S$ buộc $S$, $H \land S \Rightarrow F$ buộc $F$, và $F \Rightarrow R$ buộc $R$. Chỉ **một** model làm KB đúng, và $R$ đúng trong model đó, nên $KB \models R$: hệ thống phun nước đang bật.

## 5. Chứng minh định lý mệnh đề

### 5.1 Luật suy diễn và tương đương logic

**Chứng minh định lý (theorem proving)** áp dụng trực tiếp các luật suy diễn lên các câu của KB để xây dựng một chứng minh, không cần liệt kê model (S29). Cách này hiệu quả hơn khi có nhiều model nhưng chứng minh ngắn. Chứng minh bằng một tập luật cố định là **sound** nhưng không nhất thiết **complete**: nếu tập luật không đủ, mục tiêu có thể không đạt được (S29).

Hai câu **tương đương logic** nếu chúng đúng trong cùng các model: $\alpha \equiv \beta$ khi và chỉ khi $\alpha \models \beta$ và $\beta \models \alpha$ (S30). Các phép tương đương chuẩn (S31):

| Tương đương | Tên |
| --- | --- |
| $(\alpha \land \beta) \equiv (\beta \land \alpha)$, $(\alpha \lor \beta) \equiv (\beta \lor \alpha)$ | tính giao hoán |
| $((\alpha \land \beta) \land \gamma) \equiv (\alpha \land (\beta \land \gamma))$, tương tự với $\lor$ | tính kết hợp |
| $\neg(\neg \alpha) \equiv \alpha$ | khử phủ định kép |
| $(\alpha \Rightarrow \beta) \equiv (\neg \beta \Rightarrow \neg \alpha)$ | phản đảo (contraposition) |
| $(\alpha \Rightarrow \beta) \equiv (\neg \alpha \lor \beta)$ | khử kéo theo |
| $(\alpha \Leftrightarrow \beta) \equiv ((\alpha \Rightarrow \beta) \land (\beta \Rightarrow \alpha))$ | khử tương đương |
| $\neg(\alpha \land \beta) \equiv (\neg \alpha \lor \neg \beta)$, $\neg(\alpha \lor \beta) \equiv (\neg \alpha \land \neg \beta)$ | De Morgan |
| $(\alpha \land (\beta \lor \gamma)) \equiv ((\alpha \land \beta) \lor (\alpha \land \gamma))$ | phân phối $\land$ đối với $\lor$ |
| $(\alpha \lor (\beta \land \gamma)) \equiv ((\alpha \lor \beta) \land (\alpha \lor \gamma))$ | phân phối $\lor$ đối với $\land$ |

### 5.2 Validity và satisfiability

- **Valid** (hằng đúng, tautology): đúng trong mọi model, ví dụ $P \lor \neg P$, $(P \land (P \Rightarrow Q)) \Rightarrow Q$ (S32).
- **Định lý suy diễn (deduction theorem):** $\alpha \models \beta$ khi và chỉ khi $\alpha \Rightarrow \beta$ valid (S32).
- **Satisfiable** (thỏa được): đúng trong một model nào đó, ví dụ $P \lor Q$, $P$. **Unsatisfiable** (không thỏa được): không đúng trong model nào, ví dụ $P \land \neg P$ (S32).
- $\alpha \models \beta$ khi và chỉ khi $\alpha \land \neg \beta$ **unsatisfiable** — cơ sở của **chứng minh bằng bác bỏ (refutation)**, hay phản chứng, một thủ tục máy móc cho suy luận tự động (S33).
- **Bài toán SAT** — một câu mệnh đề có thỏa được không? — là NP-complete và có chung nhiều ý tưởng với CSP (S33).

### 5.3 Bài tập: Quiz 02 — validity và satisfiability (S34)

Dùng bảng chân trị, xét tính valid và satisfiable của: (1) $A \lor B \Rightarrow A \land C$; (2) $A \land B \Rightarrow A \lor C$; (3) $(A \lor B) \land (\neg B \lor C) \Rightarrow A \lor C$; (4) $(A \lor \neg B) \Rightarrow A \land B$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> | Câu | Valid? | Satisfiable? | Lý do |
> | --- | --- | --- | --- |
> | 1 | không | có | sai khi $A = F, B = T$ (tiền đề đúng, kết luận sai); đúng khi $A = B = F$ |
> | 2 | **có** | có | khi $A \land B$ đúng thì $A$ đúng, nên $A \lor C$ đúng |
> | 3 | **có** | có | đây chính là luật resolution: nếu $B$ thì $C$, ngược lại thì $A$ |
> | 4 | không | có | sai khi $A = T, B = F$; đúng khi $A = B = T$ |
>
> Đã kiểm tra trên cả 8 dòng bằng chương trình (Mục 9).

### 5.4 Chứng minh bằng luật suy diễn

Một **chứng minh** là chuỗi kết luận dẫn đến mục tiêu (S35). Các luật sound:

| Luật | Từ | Suy ra |
| --- | --- | --- |
| Modus Ponens | $\alpha \Rightarrow \beta$, $\alpha$ | $\beta$ |
| Modus Tollens | $\alpha \Rightarrow \beta$, $\neg \beta$ | $\neg \alpha$ |
| And-Introduction | $\alpha$, $\beta$ | $\alpha \land \beta$ |
| And-Elimination | $\alpha \land \beta$ | $\alpha$ |

**Ví dụ** (S36): $KB = \{P \land Q,\ P \Rightarrow R,\ Q \land R \Rightarrow S\}$, chứng minh $S$:

| # | Câu | Giải thích |
| --- | --- | --- |
| 1–3 | $P \land Q$; $P \Rightarrow R$; $Q \land R \Rightarrow S$ | từ KB |
| 4 | $P$ | 1, And-Elimination |
| 5 | $R$ | 4, 2, Modus Ponens |
| 6 | $Q$ | 1, And-Elimination |
| 7 | $Q \land R$ | 5, 6, And-Introduction |
| 8 | $S$ | 3, 7, Modus Ponens |

**Chứng minh $\neg P_{1,2}$ trong thế giới Wumpus** (S37):

1. Khử tương đương trên $R_2$: $R_6: (B_{1,1} \Rightarrow (P_{1,2} \lor P_{2,1})) \land ((P_{1,2} \lor P_{2,1}) \Rightarrow B_{1,1})$.
2. And-Elimination trên $R_6$: $R_7: (P_{1,2} \lor P_{2,1}) \Rightarrow B_{1,1}$.
3. Phản đảo: $R_8: \neg B_{1,1} \Rightarrow \neg(P_{1,2} \lor P_{2,1})$.
4. Modus Ponens với $R_8$ và percept $R_4$: $R_9: \neg(P_{1,2} \lor P_{2,1})$.
5. De Morgan: $R_{10}: \neg P_{1,2} \land \neg P_{2,1}$.
6. And-Elimination: $\neg P_{1,2}$.

**Chứng minh bằng tìm kiếm** (S38): trạng thái đầu = KB; hành động = áp dụng mọi luật suy diễn lên mọi câu phù hợp; kết quả = thêm câu vừa suy ra; goal = trạng thái chứa câu cần chứng minh. Một chứng minh có thể **bỏ qua các mệnh đề không liên quan** — chứng minh ở trên không hề nhắc đến $B_{2,1}, P_{1,1}, P_{2,2}, P_{3,1}$ — điều có thể khiến nó rẻ hơn nhiều so với liệt kê model (S38).

**Tính đơn điệu (monotonicity)** (S39): thêm thông tin không bao giờ làm mất các câu đã được entail: nếu $KB \models \alpha$ thì $KB \land \beta \models \alpha$.

### 5.5 Resolution (phép hợp giải)

Resolution là **một** luật suy diễn duy nhất cho ra thuật toán suy luận **complete** khi kết hợp với bất kỳ thuật toán tìm kiếm complete nào (S40).

$$
\frac{l_1 \lor \dots \lor l_k \qquad m}{l_1 \lor \dots \lor l_{i-1} \lor l_{i+1} \lor \dots \lor l_k} \ \text{(unit resolution)}
\qquad
\frac{l_1 \lor \dots \lor l_k \qquad m_1 \lor \dots \lor m_n}{l_1 \lor \dots \lor l_{i-1} \lor l_{i+1} \lor \dots \lor l_k \lor m_1 \lor \dots \lor m_{j-1} \lor m_{j+1} \lor \dots \lor m_n}
$$

trong đó $l_i$ và $m$ (hoặc $m_j$) là các **literal bù nhau (complementary)** (cái này là phủ định của cái kia) (S40).

**Ví dụ Wumpus** (S41–S42): về sau agent ở $[1,2]$ với $R_{11}: \neg B_{1,2}$ và $R_{12}: B_{1,2} \Leftrightarrow (P_{1,1} \lor P_{2,2} \lor P_{1,3})$, cho $R_{13}: \neg P_{2,2}$ và $R_{14}: \neg P_{1,3}$. Từ $R_3, R_5$: $R_{15}: P_{1,1} \lor P_{2,2} \lor P_{3,1}$. Hợp giải $R_{15}$ với $R_{13}$ ($\neg P_{2,2}$ hợp giải với $P_{2,2}$): $R_{16}: P_{1,1} \lor P_{3,1}$. Hợp giải $R_{16}$ với $R_1$ ($\neg P_{1,1}$ với $P_{1,1}$): $R_{17}: P_{3,1}$ — **hố ở $[3,1]$**.

**Factoring** (S43): một mệnh đề chỉ giữ một bản của mỗi literal: hợp giải $A \lor B$ với $A \lor \neg B$ cho $A \lor A$, rút gọn thành $A$. Với mọi $\alpha, \beta$, một bộ chứng minh dựa trên resolution có thể **quyết định** $\alpha \models \beta$ hay không (S43).

### 5.6 Dạng chuẩn hội (CNF)

Resolution làm việc trên **mệnh đề (clause)** (tuyển của các literal), nên mọi câu phải được chuyển sang **CNF**, một hội của các mệnh đề (S44). Ví dụ: $B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1})$ trở thành

$$
(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land (\neg P_{1,2} \lor B_{1,1}) \land (\neg P_{2,1} \lor B_{1,1})
$$

Các bước chuyển đổi (S45):

1. Khử $\Leftrightarrow$: $\alpha \Leftrightarrow \beta \equiv (\alpha \Rightarrow \beta) \land (\beta \Rightarrow \alpha)$.
2. Khử $\Rightarrow$: $\alpha \Rightarrow \beta \equiv \neg \alpha \lor \beta$.
3. Đưa $\neg$ vào trong để nó chỉ áp dụng lên ký hiệu: $\neg\neg\alpha \equiv \alpha$; De Morgan.
4. Phân phối $\lor$ đối với $\land$: $(\alpha \land \beta) \lor \gamma \equiv (\alpha \lor \gamma) \land (\beta \lor \gamma)$.

> [!example] Bổ sung — bốn bước trên $B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1})$
> 1. $(B_{1,1} \Rightarrow (P_{1,2} \lor P_{2,1})) \land ((P_{1,2} \lor P_{2,1}) \Rightarrow B_{1,1})$
> 2. $(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land (\neg(P_{1,2} \lor P_{2,1}) \lor B_{1,1})$
> 3. $(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land ((\neg P_{1,2} \land \neg P_{2,1}) \lor B_{1,1})$
> 4. $(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land (\neg P_{1,2} \lor B_{1,1}) \land (\neg P_{2,1} \lor B_{1,1})$

**Quiz 03** (S46): chuyển sang CNF (1) $(A \land B) \Rightarrow (C \Rightarrow D)$; (2) $P \lor Q \Leftrightarrow R \land \neg Q \Rightarrow P$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> 1. $\neg(A \land B) \lor (\neg C \lor D) \equiv$ **$\neg A \lor \neg B \lor \neg C \lor D$** (một mệnh đề).
> 2. Theo độ ưu tiên chuẩn, câu là $(P \lor Q) \Leftrightarrow ((R \land \neg Q) \Rightarrow P)$. Vế phải là $\neg R \lor Q \lor P$. Đặt $X = P \lor Q$, ta có $X \Leftrightarrow (X \lor \neg R)$; chiều $X \Rightarrow X \lor \neg R$ luôn đúng, và $(X \lor \neg R) \Rightarrow X \equiv (\neg X \land R) \lor X \equiv X \lor R$. Vậy CNF là một mệnh đề duy nhất **$P \lor Q \lor R$**. (Tính tương đương đã kiểm tra trên cả 8 model.)

### 5.7 Resolution refutation (bác bỏ bằng hợp giải)

Để chứng minh $KB \models \alpha$, ta chỉ ra $KB \land \neg \alpha$ **unsatisfiable**: chuyển nó sang dạng mệnh đề và hợp giải cho đến khi xuất hiện **mệnh đề rỗng** (một mâu thuẫn) (S47).

```text
function PL-RESOLUTION(KB, α) returns true or false
  inputs: KB, the knowledge base, a sentence in propositional logic
          α, the query, a sentence in propositional logic
  clauses ← the set of clauses in the CNF representation of KB ∧ ¬α
  new ← { }
  loop do
    for each pair of clauses Ci, Cj in clauses do
      resolvents ← PL-RESOLVE(Ci, Cj)
      if resolvents contains the empty clause then return true
      new ← new ∪ resolvents
    if new ⊆ clauses then return false
    clauses ← clauses ∪ new
```

(S47) Nhiều bước hợp giải là vô ích: mệnh đề chứa hai literal bù nhau luôn đúng và có thể bỏ đi, ví dụ $B_{1,1} \lor \neg B_{1,1} \lor P_{2,1} \equiv True$ (S48).

**Quiz 04** (S49–S50): "Nếu trời mưa, Joe mang ô. Nếu Joe mang ô, Joe không bị ướt. Nếu trời không mưa, Joe không bị ướt. Chứng minh rằng Joe không bị ướt." KB: $R \Rightarrow U$, $U \Rightarrow \neg W$, $\neg R \Rightarrow \neg W$.

| # | Mệnh đề | Giải thích |
| --- | --- | --- |
| 1 | $\neg R \lor U$ | từ KB |
| 2 | $\neg U \lor \neg W$ | từ KB |
| 3 | $R \lor \neg W$ | từ KB |
| 4 | $W$ | phủ định kết luận |
| 5 | $\neg R \lor \neg W$ | 1 và 2 |
| 6 | $\neg W$ | 3 và 5 |
| 7 | $\square$ (rỗng) | 4 và 6 |

(S50) Mệnh đề rỗng cho thấy $KB \land W$ unsatisfiable, nên $KB \models \neg W$.

> [!question]- Tự kiểm tra — chứng minh định lý
> - Hằng đúng và thỏa được khác nhau thế nào? *Hằng đúng: đúng trong mọi mô hình; thỏa được: đúng trong ít nhất một mô hình. $\alpha \models \beta$ khi và chỉ khi $\alpha \Rightarrow \beta$ hằng đúng khi và chỉ khi $\alpha \land \neg\beta$ không thỏa được (S32–S33).*
> - Đổi $A \Leftrightarrow B$ sang CNF. *$(\neg A \lor B) \land (A \lor \neg B)$ (S44–S46).*
> - Chứng minh Q từ KB = {P ⇒ Q, P} bằng hợp giải bác bỏ. *Các mệnh đề: ¬P ∨ Q, P, và truy vấn phủ định ¬Q. Hợp giải P với ¬P ∨ Q → Q; hợp giải Q với ¬Q → mệnh đề rỗng; vậy KB ⊨ Q (S47–S50).*
> - Tính đúng đắn và tính đầy đủ khác nhau thế nào? *Đúng đắn: chỉ suy ra các câu là hệ quả; đầy đủ: suy ra được mọi câu là hệ quả.*

## 6. Horn clause, forward và backward chaining

### 6.1 Horn clause và definite clause

(S51–S54)

- **Definite clause:** tuyển có **đúng một** literal dương, ví dụ $\neg P \lor \neg Q \lor R$ (nhưng không phải $\neg P \lor Q \lor R$).
- **Horn clause:** **nhiều nhất một** literal dương; mọi definite clause đều là Horn. Một **goal clause** không có literal dương nào.
- Horn clause **đóng dưới resolution**: hợp giải hai Horn clause cho ra một Horn clause (S51).
- Mọi definite clause đều là một **phép kéo theo**: thân (hội các literal dương) ⇒ đầu (một literal dương), ví dụ $\neg P \lor \neg Q \lor R \equiv P \land Q \Rightarrow R$ — dễ đọc (S53).
- Với definite clause, suy luận dùng **forward** và **backward chaining**, nền tảng của **lập trình logic (logic programming)**, và entailment có thể quyết định trong **thời gian tuyến tính** (S53).
- CNF: hội của các mệnh đề tùy ý; dạng Horn: một CNF bị hạn chế (S54).

### 6.2 Forward chaining (suy diễn tiến)

**Ý tưởng** (S55): kích hoạt bất kỳ luật nào có mọi tiền đề đã thỏa trong KB, thêm kết luận của nó vào, và lặp lại cho đến khi tìm thấy câu truy vấn.

```text
function PL-FC-ENTAILS?(KB, q) returns true or false
  inputs: KB, the knowledge base, a set of propositional definite clauses
          q, the query, a proposition symbol
  count ← a table, where count[c] is the number of symbols in c's premise
  inferred ← a table, where inferred[s] is initially false for all symbols
  agenda ← a queue of symbols, initially symbols known to be true in KB
  while agenda is not empty do
    p ← POP(agenda)
    if p = q then return true
    if inferred[p] = false then
      inferred[p] ← true
      for each clause c in KB where p is in c.PREMISE do
        decrement count[c]
        if count[c] = 0 then add c.CONCLUSION to agenda
  return false
```

(S56) Forward chaining là sound và complete đối với definite clause.

**Ví dụ** (S55–S64), vẽ dưới dạng đồ thị AND–OR: $P \Rightarrow Q$; $L \land M \Rightarrow P$; $B \land L \Rightarrow M$; $A \land P \Rightarrow L$; $A \land B \Rightarrow L$; sự kiện $A$, $B$. Từ $A, B$: $A \land B \Rightarrow L$ kích hoạt → $L$; $B \land L \Rightarrow M$ → $M$; $L \land M \Rightarrow P$ → $P$; $P \Rightarrow Q$ → $Q$. Thứ tự các ký hiệu được suy ra: A, B, L, M, P, Q.

**Ví dụ khác** (S65): $A \land B \Rightarrow C$, $C \land D \Rightarrow E$, $C \land F \Rightarrow G$, $A$, $B$, $D$; chứng minh $E$: từ 1, 4, 5 suy ra $C$; từ 2, 6, 7 suy ra $E$. ($G$ không bao giờ được suy ra vì chưa biết $F$.)

### 6.3 Backward chaining (suy diễn lùi)

**Ý tưởng** (S66): làm ngược từ câu truy vấn $q$: nếu $q$ đã biết thì xong; nếu không, tìm một luật kết luận $q$ và chứng minh mọi tiền đề của nó bằng backward chaining. **Tránh vòng lặp** (mục tiêu con mới đã nằm trên ngăn xếp mục tiêu chưa?) và **tránh lặp công việc** (nó đã được chứng minh hay đã thất bại chưa?).

Slide 67–76 chạy trên cùng KB: $Q?$ cần $P$ ($P \Rightarrow Q$); $P?$ cần $L, M$ ($L \land M \Rightarrow P$); $L?$ qua $A \land P \Rightarrow L$ sẽ lặp lại $P$, nên dùng $A \land B \Rightarrow L$: $A$ ✓, $B$ ✓, vậy $L$ ✓; $M?$ qua $B \land L \Rightarrow M$: $B$ ✓, $L$ ✓ (đã chứng minh), vậy $M$ ✓; do đó $P$ ✓ và $Q$ ✓.

Ví dụ thứ hai (S77): $E?$ cần $C, D$ ($C \land D \Rightarrow E$); $C?$ cần $A, B$ ($A \land B \Rightarrow C$); $A, B, D$ đã cho — mọi luật cần thiết đều thỏa và mục tiêu được chứng minh. Luật $C \land F \Rightarrow G$ không hề được động đến.

**Tiến và lùi** (S78):

| Forward chaining | Backward chaining |
| --- | --- |
| hướng dữ liệu, tự động, xử lý "vô thức" (nhận dạng đối tượng, quyết định thường ngày) | hướng mục tiêu, tốt cho giải quyết vấn đề ("Chìa khóa của tôi ở đâu?", "Làm sao để vào chương trình tiến sĩ?") |
| có thể làm nhiều việc không liên quan đến mục tiêu | độ phức tạp có thể **nhỏ hơn nhiều so với tuyến tính** theo kích thước KB |

**Quiz 05** (S79): trả lời "Sprinklers_on?" cho KB ở Quiz 01 bằng forward và backward chaining.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> Definite clause: $H \land S \Rightarrow F$, $A \Rightarrow S$, $F \Rightarrow R$; sự kiện $A$, $H$.
> - **Tiến:** agenda $[A, H]$. Lấy $A$: $A \Rightarrow S$ có count 0 → thêm $S$. Lấy $H$: count của $H \land S \Rightarrow F$ giảm còn 1. Lấy $S$: count 0 → thêm $F$. Lấy $F$: $F \Rightarrow R$ → thêm $R$. Lấy $R$ = truy vấn → **true**. Đã suy ra: A, H, S, F, R.
> - **Lùi:** $R?$ ← $F \Rightarrow R$: cần $F$. $F?$ ← $H \land S \Rightarrow F$: cần $H$ (sự kiện ✓) và $S$. $S?$ ← $A \Rightarrow S$: cần $A$ (sự kiện ✓), vậy $S$ ✓, $F$ ✓, $R$ ✓ — **true**.

> [!question]- Tự kiểm tra — suy diễn tiến và lùi
> - Mệnh đề Horn là gì, mệnh đề xác định là gì? *Một phép tuyển có nhiều nhất một literal dương / đúng một literal dương (ví dụ A ∧ B ⇒ C) (S51–S54).*
> - Suy diễn tiến và lùi khác nhau thế nào? *Tiến: theo dữ liệu, kích hoạt các luật có tiền đề đã biết tới khi truy vấn xuất hiện; lùi: theo mục tiêu, đi ngược từ truy vấn về các sự kiện đã biết (S55–S79).*
> - Chúng có đầy đủ với mọi cơ sở tri thức không? *Chỉ với mệnh đề xác định (Horn); KB tổng quát cần hợp giải hoặc kiểm tra mô hình.*

## 7. Kiểm tra mô hình mệnh đề hiệu quả

Hai họ thuật toán hiệu quả cho suy luận mệnh đề tổng quát, đều dựa trên model checking (S81): **backtracking complete** — DPLL (Davis, Putnam, Logemann, Loveland) — và **local search không complete** — WalkSAT.

### 7.1 DPLL

DPLL (thường gọi là thuật toán Davis–Putnam, 1960) quyết định một câu CNF có **thỏa được** hay không bằng cách liệt kê đệ quy, theo chiều sâu các model, với ba cải tiến so với bảng chân trị (S82–S83):

1. **Kết thúc sớm (early termination):** một mệnh đề đúng nếu có literal nào đúng; câu sai nếu có mệnh đề nào sai — ví dụ $(A \lor B) \land (A \lor C)$ đúng ngay khi $A$ đúng, bất kể $B$ và $C$.
2. **Heuristic ký hiệu thuần (pure symbol):** một ký hiệu thuần xuất hiện với cùng một dấu trong mọi mệnh đề; gán nó sao cho các literal của nó đúng — điều này không bao giờ làm sai một mệnh đề nào. Trong $(A \lor \neg B), (\neg B \lor \neg C), (A \lor C)$, $A$ và $B$ thuần, $C$ thì không.
3. **Heuristic mệnh đề đơn vị (unit clause):** một mệnh đề chỉ còn một literal (chưa gán) buộc literal đó phải đúng. **Lan truyền đơn vị (unit propagation)**: nếu $B = true$, thì $\neg B \lor \neg C$ trở thành mệnh đề đơn vị $\neg C$, nên $C = false$; khi đó $A \lor C$ buộc $A = true$.

```text
function DPLL-SATISFIABLE?(s) returns true or false
  inputs: s, a sentence in propositional logic
  clauses ← the set of clauses in the CNF representation of s
  symbols ← a list of the proposition symbols in s
  return DPLL(clauses, symbols, { })

function DPLL(clauses, symbols, model) returns true or false
  if every clause in clauses is true in model then return true
  if some clause in clauses is false in model then return false
  P, value ← FIND-PURE-SYMBOL(symbols, clauses, model)
  if P is non-null then return DPLL(clauses, symbols – P, model ∪ {P = value})
  P, value ← FIND-UNIT-CLAUSE(clauses, model)
  if P is non-null then return DPLL(clauses, symbols – P, model ∪ {P = value})
  P ← FIRST(symbols); rest ← REST(symbols)
  return DPLL(clauses, rest, model ∪ {P = true}) or DPLL(clauses, rest, model ∪ {P = false})
```

(S84)

**Thủ tục Davis–Putnam (DP) gốc** (S85–S86) loại bỏ từng biến bằng resolution: với mỗi ký hiệu, thay mọi mệnh đề chứa nó bằng mọi kết quả hợp giải trên ký hiệu đó (bỏ các tautology); tập mệnh đề unsatisfiable khi và chỉ khi xuất hiện mệnh đề rỗng. DP có thể làm tập mệnh đề **tăng theo bình phương** ở mỗi bước và cạn bộ nhớ; DPLL thay vào đó **tách nhánh**: giả sử một literal đúng, rút gọn, thử chứng minh thỏa được, nếu không thì thử phủ định của nó — không bao giờ nhân chéo tập mệnh đề (S86).

### 7.2 WalkSAT

WalkSAT là một **local search không complete** dùng ý tưởng **min-conflicts**: cực tiểu số mệnh đề không thỏa, cân bằng giữa tham lam và ngẫu nhiên (S87).

```text
function WALKSAT(clauses, p, max_flips) returns a satisfying model or failure
  inputs: clauses, a set of clauses in propositional logic
          p, the probability of choosing to do a "random walk" move, typically around 0.5
          max_flips, number of flips allowed before giving up
  model ← a random assignment of true/false to the symbols in clauses
  for i = 1 to max_flips do
    if model satisfies clauses then return model
    clause ← a randomly selected clause from clauses that is false in model
    with probability p flip the value in model of a randomly selected symbol from clause
    else flip whichever symbol in clause maximizes the number of satisfied clauses
  return failure
```

(S87) Nếu WalkSAT trả về một model thì câu thỏa được; nếu trả về failure thì câu không thỏa được **hoặc** cần thêm thời gian — nó không phải lúc nào cũng phát hiện được tính không thỏa được và hữu ích nhất khi kỳ vọng có lời giải (S88). Một agent Wumpus không thể dùng nó một cách tin cậy để chứng minh một ô là an toàn; nó chỉ có thể nói "Tôi đã nghĩ suốt một giờ và không tìm ra thế giới nào trong đó ô này không an toàn" (S88).

### 7.3 Bài tập: Quiz 06 — DPLL hoặc DP (S89)

KB: $A \Rightarrow B \lor C$, $A \Rightarrow D$, $C \land D \Rightarrow \neg F$, $B \Rightarrow F$, $A$. Dùng DPLL hoặc DP, kiểm tra KB có entail (a) $C$; (b) $B \Rightarrow \neg C$ hay không.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> Các mệnh đề: $\neg A \lor B \lor C$, $\neg A \lor D$, $\neg C \lor \neg D \lor \neg F$, $\neg B \lor F$, $A$. Entailment = $KB \land \neg \alpha$ không thỏa được.
> - **(a)** Thêm $\neg C$. Đơn vị $A$ → $A = T$; đơn vị $\neg A \lor D$ → $D = T$; đơn vị $\neg C$ → $C = F$; khi đó $\neg A \lor B \lor C$ thành đơn vị $B$ → $B = T$; $\neg B \lor F$ → $F = T$; kiểm tra $\neg C \lor \neg D \lor \neg F$: đúng vì $\neg C$. Mọi mệnh đề đều thỏa → **thỏa được**, nên $KB \not\models C$ (model $A, B, D, F$ đúng, $C$ sai).
> - **(b)** $\neg(B \Rightarrow \neg C) \equiv B \land C$: thêm $B$ và $C$. Các mệnh đề đơn vị cho $A, D, B, C = T$; khi đó $\neg B \lor F$ → $F = T$, và $\neg C \lor \neg D \lor \neg F$ có mọi literal sai → **không thỏa được**, nên $KB \models B \Rightarrow \neg C$.
>
> Cả hai đã được kiểm tra bằng code DPLL ở Mục 9.

## 8. Chọn phương pháp suy luận

> [!tip] Bổ sung — dùng phương pháp nào khi nào
> | Phương pháp | Sound | Complete | Áp dụng cho | Chi phí |
> | --- | --- | --- | --- | --- |
> | Bảng chân trị (TT-ENTAILS) | có | có | câu bất kỳ | thời gian $O(2^n)$ |
> | Luật suy diễn + tìm kiếm | có | tùy tập luật | câu bất kỳ | có thể bỏ qua ký hiệu không liên quan |
> | Resolution refutation | có | có | CNF | có thể bùng nổ trong thực tế |
> | Forward / backward chaining | có | có với definite clause | KB dạng Horn (definite) | tuyến tính (BC thường ít hơn) |
> | DPLL | có | có | CNF (tính thỏa được) | hàm mũ trong trường hợp xấu nhất, nhanh trong thực tế |
> | WalkSAT | có (khi tìm được model) | không | CNF | nhanh khi có lời giải |

> [!question]- Tự kiểm tra — bộ giải SAT
> - Nêu ba cải tiến của DPLL so với liệt kê bảng chân trị. *Kết thúc sớm, heuristic ký hiệu thuần, lan truyền đơn vị (mệnh đề đơn vị) (S82–S86).*
> - WalkSAT không tìm được mô hình. Câu đó có chắc là không thỏa được không? *Không chắc: WalkSAT không đầy đủ; chỉ các phương pháp đầy đủ (bảng chân trị, hợp giải, DPLL) mới chứng minh được không thỏa được (S87–S88).*

## 9. Bổ sung — model checking, resolution, DPLL và forward chaining bằng Python

```python
from itertools import product

# ---- Model checking (slides 25-26): sentences are Python functions of a model ----
def tt_entails(kb, alpha, symbols):
    """TT-ENTAILS?: alpha is true in every model where kb is true."""
    models = [dict(zip(symbols, values)) for values in product([True, False], repeat=len(symbols))]
    kb_models = [m for m in models if kb(m)]
    return all(alpha(m) for m in kb_models), len(models), len(kb_models)

implies = lambda a, b: (not a) or b
iff = lambda a, b: a == b

wumpus = lambda m: (not m["P11"] and iff(m["B11"], m["P12"] or m["P21"])
                    and iff(m["B21"], m["P11"] or m["P22"] or m["P31"]) and not m["B11"] and m["B21"])
syms = ["P11", "P12", "P21", "P22", "P31", "B11", "B21"]
print("KB |= not P12:", tt_entails(wumpus, lambda m: not m["P12"], syms))
print("KB |= not P22:", tt_entails(wumpus, lambda m: not m["P22"], syms))

# Quizzes 01/05: H and S => F, A => S, F => R, A, H.
sprinkler = lambda m: implies(m["H"] and m["S"], m["F"]) and implies(m["A"], m["S"]) and implies(m["F"], m["R"]) and m["A"] and m["H"]
print("sprinklers on:", tt_entails(sprinkler, lambda m: m["R"], ["H", "S", "F", "A", "R"]))

# Quiz 02: validity / satisfiability.
quiz2 = {"(A v B) => (A ^ C)": lambda A, B, C: implies(A or B, A and C),
         "(A ^ B) => (A v C)": lambda A, B, C: implies(A and B, A or C),
         "((A v B) ^ (~B v C)) => (A v C)": lambda A, B, C: implies((A or B) and (not B or C), A or C),
         "(A v ~B) => (A ^ B)": lambda A, B, C: implies(A or not B, A and B)}
for name, f in quiz2.items():
    values = [f(*v) for v in product([True, False], repeat=3)]
    print(f"{name}: valid={all(values)}, satisfiable={any(values)}")

# Quiz 03: check the CNF answers are equivalent to the originals.
same = lambda f, g, n: all(f(*v) == g(*v) for v in product([True, False], repeat=n))
print("CNF 1:", same(lambda A, B, C, D: implies(A and B, implies(C, D)), lambda A, B, C, D: (not A) or (not B) or (not C) or D, 4))
print("CNF 2:", same(lambda P, Q, R: iff(P or Q, implies(R and not Q, P)), lambda P, Q, R: P or Q or R, 3))

# ---- Clauses for resolution and DPLL: frozensets of literals such as "A" and "~A" ----
neg = lambda lit: lit[1:] if lit.startswith("~") else "~" + lit

def pl_resolution(clauses):
    """PL-RESOLUTION (slide 47) on KB ^ ~alpha already in clause form. True = empty clause derived."""
    clauses = set(map(frozenset, clauses))
    while True:
        new = set()
        for ci in clauses:
            for cj in clauses:
                for lit in ci:
                    if neg(lit) in cj:
                        resolvent = (ci - {lit}) | (cj - {neg(lit)})
                        if not resolvent:
                            return True
                        if not any(neg(l) in resolvent for l in resolvent):   # drop tautologies (slide 48)
                            new.add(frozenset(resolvent))
        if new <= clauses:
            return False
        clauses |= new

# Quiz 04: R => U, U => ~W, ~R => ~W; query ~W, so add its negation W.
print("Joe does not get wet:", pl_resolution([{"~R", "U"}, {"~U", "~W"}, {"R", "~W"}, {"W"}]))

def dpll(clauses, model=None):
    """DPLL (slide 84) with early termination, pure symbols and unit clauses."""
    model = dict(model or {})
    value = lambda lit: (model[lit.lstrip("~")] != lit.startswith("~")) if lit.lstrip("~") in model else None
    if all(any(value(l) for l in c) for c in clauses):
        return True
    if any(all(value(l) is False for l in c) for c in clauses):
        return False
    open_clauses = [c for c in clauses if not any(value(l) for l in c)]
    literals = {l for c in open_clauses for l in c if value(l) is None}
    for lit in literals:                                                   # pure symbol
        if neg(lit) not in literals:
            return dpll(clauses, {**model, lit.lstrip("~"): not lit.startswith("~")})
    for c in open_clauses:                                                 # unit clause
        unassigned = [l for l in c if value(l) is None]
        if len(unassigned) == 1:
            lit = unassigned[0]
            return dpll(clauses, {**model, lit.lstrip("~"): not lit.startswith("~")})
    p = sorted(literals)[0].lstrip("~")
    return dpll(clauses, {**model, p: True}) or dpll(clauses, {**model, p: False})

# Quiz 06: A => B v C, A => D, C ^ D => ~F, B => F, A.
kb6 = [{"~A", "B", "C"}, {"~A", "D"}, {"~C", "~D", "~F"}, {"~B", "F"}, {"A"}]
print("KB |= C:", not dpll(kb6 + [{"~C"}]))
print("KB |= B => ~C:", not dpll(kb6 + [{"B"}, {"C"}]))

# ---- Forward chaining (slide 56) on definite clauses ----
def pl_fc_entails(rules, facts, q):
    count = [len(premise) for premise, _ in rules]
    inferred, agenda, order = set(), list(facts), []
    while agenda:
        p = agenda.pop(0)
        if p == q:
            return True, order + [p]
        if p not in inferred:
            inferred.add(p)
            order.append(p)
            for i, (premise, conclusion) in enumerate(rules):
                if p in premise:
                    count[i] -= 1
                    if count[i] == 0:
                        agenda.append(conclusion)
    return False, order

rules55 = [({"P"}, "Q"), ({"L", "M"}, "P"), ({"B", "L"}, "M"), ({"A", "P"}, "L"), ({"A", "B"}, "L")]
print("FC slide 55:", pl_fc_entails(rules55, ["A", "B"], "Q"))
print("FC quiz 05:", pl_fc_entails([({"H", "S"}, "F"), ({"A"}, "S"), ({"F"}, "R")], ["A", "H"], "R"))
# KB |= not P12: (True, 128, 3)
# KB |= not P22: (False, 128, 3)
# sprinklers on: (True, 32, 1)
# (A v B) => (A ^ C): valid=False, satisfiable=True
# (A ^ B) => (A v C): valid=True, satisfiable=True
# ((A v B) ^ (~B v C)) => (A v C): valid=True, satisfiable=True
# (A v ~B) => (A ^ B): valid=False, satisfiable=True
# CNF 1: True
# CNF 2: True
# Joe does not get wet: True
# KB |= C: False
# KB |= B => ~C: True
# FC slide 55: (True, ['A', 'B', 'L', 'M', 'P', 'Q'])
# FC quiz 05: (True, ['A', 'H', 'S', 'F', 'R'])
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Agent dựa trên tri thức**: TELL và ASK (S4–S7); tri giác và luật của **thế giới Wumpus** (S9–S14).
> - **Cú pháp và ngữ nghĩa** của logic mệnh đề; bảng chân trị các phép nối; **mô hình và hệ quả logic** (S16–S22).
> - **Kiểm tra mô hình** bằng bảng chân trị để quyết định hệ quả (S25–S27).
> - **Hằng đúng / thỏa được / không thỏa được**; định lý suy diễn và phép bác bỏ (S32–S34).
> - **Luật suy diễn và tương đương** (Modus Ponens, And-Elimination, De Morgan…); một chứng minh ngắn (S29–S39).
> - **Đổi sang CNF** và **chứng minh bằng hợp giải bác bỏ** (S40–S50).
> - **Mệnh đề Horn và xác định**; lần vết **suy diễn tiến và lùi** (S51–S79).
> - **DPLL** (kết thúc sớm, ký hiệu thuần, mệnh đề đơn vị) và **WalkSAT** (S82–S89).
> - **Đúng đắn và đầy đủ**; chọn phương pháp nào (§8).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Entailment ($\models$) và suy ra ($\vdash$).** Entailment mang tính ngữ nghĩa (đúng trong các model); suy ra là thứ một thủ tục tạo ra. Soundness và completeness liên hệ hai khái niệm này.
- **"KB sai trong một model" không bác bỏ $\alpha$.** TT-CHECK-ALL trả về true với các model mà KB sai — chỉ các model của KB là quan trọng.
- **$\alpha \Rightarrow \beta$ đúng mỗi khi $\alpha$ sai.** Đó là lý do $(A \lor \neg B) \Rightarrow (A \land B)$ thỏa được.
- **Resolution refutation chứng minh $KB \models \alpha$ bằng cách suy ra mệnh đề rỗng từ $KB \land \neg\alpha$** — đừng quên phủ định câu truy vấn.
- **Forward/backward chaining chỉ complete với definite (Horn) clause**; KB tổng quát cần resolution hoặc model checking.
- **WalkSAT thất bại ≠ không thỏa được.** Chỉ các phương pháp complete (bảng chân trị, resolution, DPLL) mới chứng minh được tính không thỏa được.
- **Tính đơn điệu:** logic mệnh đề không bao giờ rút lại kết luận khi thêm sự kiện.

## Tóm tắt

- Knowledge-based agent TELL cho knowledge base các sự kiện và ASK nó các câu hỏi; suy luận tạo ra câu mới.
- Logic mệnh đề: ký hiệu và phép nối; model gán giá trị chân lý; $\alpha \models \beta$ khi và chỉ khi $M(\alpha) \subseteq M(\beta)$.
- Model checking (bảng chân trị) sound và complete nhưng $O(2^n)$; luật suy diễn cho chứng minh ngắn và bỏ qua ký hiệu không liên quan.
- $\alpha \models \beta$ khi và chỉ khi $\alpha \Rightarrow \beta$ valid khi và chỉ khi $\alpha \land \neg\beta$ không thỏa được; resolution refutation trên CNF là phương pháp complete.
- Với Horn/definite clause, forward chaining (hướng dữ liệu) và backward chaining (hướng mục tiêu) quyết định entailment trong thời gian tuyến tính.
- DPLL (kết thúc sớm, ký hiệu thuần, lan truyền đơn vị) là bộ giải SAT complete; WalkSAT là local search nhanh nhưng không complete.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **knowledge base (KB)** (cơ sở tri thức) | tập các câu mà agent tin là đúng |
| **TELL / ASK** | thêm một câu vào KB / hỏi điều gì suy ra được từ nó |
| **model** (mô hình) | một phép gán đúng/sai cho mọi ký hiệu |
| **entailment ⊨** (hệ quả logic) | kết luận đúng trong mọi mô hình của các tiền đề |
| **valid / satisfiable** (hằng đúng / thỏa được) | đúng trong mọi mô hình / đúng trong ít nhất một mô hình |
| **sound / complete** (đúng đắn / đầy đủ) | chỉ suy ra kết luận đúng / suy ra được mọi kết luận đúng |
| **CNF** (dạng chuẩn hội) | hội của các mệnh đề, mỗi mệnh đề là tuyển của các literal |
| **resolution** (hợp giải) | từ (A ∨ B) và (¬B ∨ C) suy ra (A ∨ C) |
| **refutation** (bác bỏ) | chứng minh KB ⊨ α bằng cách cho thấy KB ∧ ¬α dẫn tới mệnh đề rỗng |
| **Horn / definite clause** (mệnh đề Horn / xác định) | nhiều nhất một / đúng một literal dương |
| **forward / backward chaining** (suy diễn tiến / lùi) | suy diễn theo dữ liệu / theo mục tiêu trên mệnh đề xác định |
| **DPLL / WalkSAT** | bộ giải SAT quay lui đầy đủ / bộ giải SAT tìm kiếm cục bộ không đầy đủ |

## Câu hỏi ôn tập

1. Knowledge-based agent làm được gì mà problem-solving agent không làm được?
2. Nêu mô tả PEAS của thế giới Wumpus.
3. Định nghĩa model, entailment, soundness và completeness.
4. KB Wumpus gồm 5 câu có bao nhiêu model, và đúng trong bao nhiêu model?
5. Phát biểu định lý suy diễn và nguyên lý bác bỏ.
6. Chứng minh $\neg P_{1,2}$ từ $R_1$–$R_5$ bằng luật suy diễn.
7. Chuyển $A \Rightarrow (B \Leftrightarrow C)$ sang CNF.
8. Dùng resolution refutation chứng minh $\{P \Rightarrow Q, Q \Rightarrow R, P\} \models R$.
9. Mệnh đề nào là Horn clause: $\neg A \lor B$, $A \lor B$, $\neg A \lor \neg B$? Mệnh đề nào là definite?
10. So sánh forward và backward chaining.
11. Giải thích heuristic ký hiệu thuần và mệnh đề đơn vị của DPLL.
12. Vì sao WalkSAT không thể chứng minh một ô trong thế giới Wumpus là an toàn?

> [!question]- Đáp án ngắn
> 1. Suy luận trên các sự thật tổng quát, nhận mục tiêu mới, học tri thức mới và thích nghi bằng cách cập nhật KB.
> 2. Xem Mục 2: lưới 4×4, hiệu năng ±1000 / −1 / −10, Forward/Turn/Grab/Shoot/Climb, Stench/Breeze/Glitter/Bump/Scream.
> 3. Model: phép gán xác định giá trị chân lý; $\alpha \models \beta$ khi và chỉ khi $M(\alpha) \subseteq M(\beta)$; sound: chỉ suy ra câu được entail; complete: suy ra mọi câu được entail.
> 4. $2^7 = 128$ model; KB đúng trong 3.
> 5. $\alpha \models \beta$ khi và chỉ khi $\alpha \Rightarrow \beta$ valid; $\alpha \models \beta$ khi và chỉ khi $\alpha \land \neg\beta$ không thỏa được.
> 6. Khử tương đương, And-Elimination, phản đảo, Modus Ponens với $R_4$, De Morgan, And-Elimination (Mục 5.4).
> 7. $A \Rightarrow ((B \Rightarrow C) \land (C \Rightarrow B))$ = $(\neg A \lor \neg B \lor C) \land (\neg A \lor \neg C \lor B)$.
> 8. Các mệnh đề $\neg P \lor Q$, $\neg Q \lor R$, $P$, $\neg R$: hợp giải $P$ với $\neg P \lor Q$ → $Q$; với $\neg Q \lor R$ → $R$; với $\neg R$ → mệnh đề rỗng.
> 9. Horn: $\neg A \lor B$ và $\neg A \lor \neg B$; definite: chỉ $\neg A \lor B$. $A \lor B$ có hai literal dương.
> 10. Tiến: hướng dữ liệu, suy ra mọi thứ (có thể không liên quan). Lùi: hướng mục tiêu, chỉ động đến luật liên quan, thường dưới tuyến tính.
> 11. Ký hiệu thuần: cùng dấu ở mọi nơi, nên gán nó để thỏa mọi mệnh đề chứa nó. Mệnh đề đơn vị: chỉ còn một literal chưa gán, nên literal đó phải đúng (lan truyền đơn vị).
> 12. Nó không complete: không tìm ra thế giới nào mà ô không an toàn không chứng minh được rằng không tồn tại thế giới như vậy.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture4-P1-PL-based Logical Agents (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §2 và §5 (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 7, "Logical Agents". Thế giới Wumpus, các ví dụ, bảng và pseudocode trên slide bám theo chương này (nhận xét; slide không ghi rõ). Slide 6 ghi nguồn một hình là artint.info.

Bài trước: [[vi/Library/artificial-intelligence/constraint-satisfaction-problems|Bài 3]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
