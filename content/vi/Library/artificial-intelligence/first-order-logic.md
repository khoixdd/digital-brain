---
title: Bài 4.2 — Logic vị từ bậc một và suy luận bậc một (First-Order Logic and Inference)
note_id: artificial-intelligence-first-order-logic
lang: vi
type: article
order: 42
sources:
  - Lecture4-P2-FOL-based Logical Agents (local teaching source) (slides 1–84)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapters 8–9"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 541c5d3ecd75
tags:
  - artificial-intelligence
  - logic
  - first-order-logic
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture4-P2-FOL-based Logical Agents (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1]]: model, entailment, CNF, resolution, forward và backward chaining trong logic mệnh đề.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Logic mệnh đề ([[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1]]) cần một ký hiệu riêng cho mỗi sự kiện: "có hố ở ô 1,2", "có hố ở ô 1,3", v.v., và không có cách nói "mọi ô kề một cái hố đều có gió" trong một câu. **Logic vị từ bậc nhất (first-order logic, FOL)** thêm **đối tượng**, **quan hệ**, **hàm** và các lượng từ **với mọi (∀)** và **tồn tại (∃)**, nên các luật tổng quát chỉ cần viết một lần. Bài này nói về cú pháp và ngữ nghĩa của FOL, cách dịch câu tiếng Anh sang FOL cho đúng, và cách suy luận với nó: thế lượng từ, **hợp nhất (unification)** (tìm phép thế làm hai biểu thức khớp nhau), **Modus Ponens tổng quát** cho suy diễn tiến và lùi, và **hợp giải** sau khi đổi sang CNF với **Skolem hóa**. Các câu thi hay gặp: dịch câu sang FOL, tìm bộ hợp nhất tổng quát nhất, và chứng minh một mục tiêu bằng suy diễn tiến hay hợp giải (ví dụ tội phạm, "Did Curiosity kill the cat?").

Đề cương ghép bài này với Bài 4.1 trong chủ đề "Logical inference with propositional logic and first-order logic" (§5, tuần 5). Logic mệnh đề cần một câu cho mỗi ô để nói "các ô cạnh hố thì có gió". **Logic vị từ bậc một (first-order logic, FOL)** nói về **đối tượng và quan hệ** và có thể nói điều đó một lần, nhờ biến và lượng từ. Bài giảng gồm (S2): nhìn lại biểu diễn; cú pháp và ngữ nghĩa FOL; viết câu FOL; suy luận bậc một (instantiation, propositionalization); unification và lifting; forward và backward chaining; resolution.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao FOL biểu đạt mạnh hơn logic mệnh đề, và model, interpretation trong FOL là gì;
- viết câu FOL với cặp lượng từ/phép nối đúng ($\forall$ đi với $\Rightarrow$, $\exists$ đi với $\land$);
- áp dụng Universal và Existential Instantiation, giải thích propositionalization và giới hạn của nó;
- tính most general unifier, kể cả trường hợp thất bại do occur check;
- áp dụng Generalized Modus Ponens trong forward và backward chaining;
- chuyển câu FOL sang CNF (với Skolem hóa) và chứng minh mục tiêu bằng resolution refutation.

**Lộ trình.**

1. Vì sao cần một cách biểu diễn phong phú hơn (§1).
2. Cú pháp và ngữ nghĩa: mô hình, diễn giải, hạng thức, lượng từ (§2).
3. Viết câu FOL: các tình huống mẫu (§3).
4. Suy diễn bậc nhất: thế lượng từ với mọi và tồn tại, mệnh đề hóa (§4).
5. Hợp nhất và nâng (§5).
6. Suy diễn tiến và lùi với Modus Ponens tổng quát (§6).
7. Hợp giải: CNF với Skolem hóa, luật hợp giải, một chứng minh đầy đủ (§7).
8. Code Python (§8, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1]] (hệ quả logic, CNF, hợp giải, suy diễn tiến và lùi).

## 1. Nhìn lại biểu diễn

**Ngôn ngữ lập trình** (S4) lưu sự kiện trong cấu trúc dữ liệu (ví dụ `World[2,2] ← Pit`) và dùng thủ tục riêng cho từng miền để cập nhật chúng. Chúng thiếu cơ chế tổng quát để **suy ra sự kiện mới** và khó biểu diễn **thông tin không đầy đủ**: để nói "có hố ở [2,2] hoặc [3,1]", chương trình chỉ có thể đánh dấu một giá trị là "chưa biết", còn logic mệnh đề viết $P_{2,2} \lor P_{3,1}$.

**Logic mệnh đề** (S5) tách tri thức khỏi suy luận độc lập với miền và có **tính hợp thành (compositional)** (nghĩa của $S_{1,4} \land S_{1,2}$ đến từ nghĩa của các phần), nhưng **khả năng biểu đạt hạn chế**: "các ô kề hố thì có gió" cần một câu cho mỗi ô, ví dụ $B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1})$, $B_{2,2} \Leftrightarrow (P_{1,2} \lor P_{2,1} \lor P_{3,2} \lor P_{2,3})$, …

**Logic bậc một** (S6–S7) xây dựng quanh:

| Thành phần | Được nói tới bằng | Ví dụ |
| --- | --- | --- |
| **Đối tượng (object)** | danh từ, cụm danh từ | con người, số, màu, Joe, trò chơi |
| **Quan hệ (relation)** | động từ, cụm động từ | một ngôi (tính chất): đỏ, nguyên tố; $n$ ngôi: anh em của, nằm giữa |
| **Hàm (function)** | quan hệ có đúng một giá trị cho mỗi đầu vào | cha của, bạn thân nhất, tổng của |

Ví dụ (S7): "Một cộng hai bằng ba" — đối tượng một, hai, ba, một cộng hai; quan hệ *bằng*; hàm *cộng*. "Các ô cạnh Wumpus thì có mùi" — đối tượng các ô, Wumpus; quan hệ *kề cạnh*; tính chất *có mùi*. "Vua John độc ác cai trị nước Anh năm 1200" — đối tượng John, nước Anh, 1200; quan hệ *cai trị trong*; tính chất *độc ác*, *là vua*.

**Các loại logic** (S8):

| Ngôn ngữ | Cam kết bản thể (cái gì tồn tại) | Cam kết nhận thức (agent tin gì) |
| --- | --- | --- |
| Logic mệnh đề | sự kiện | đúng / sai / chưa biết |
| Logic bậc một | sự kiện, đối tượng, quan hệ | đúng / sai / chưa biết |
| Logic thời gian | sự kiện, đối tượng, quan hệ, thời gian | đúng / sai / chưa biết |
| Lý thuyết xác suất | sự kiện | độ tin $\in [0, 1]$ |
| Logic mờ | sự kiện với độ đúng $\in [0, 1]$ | giá trị khoảng đã biết |

## 2. Cú pháp và ngữ nghĩa của FOL

### 2.1 Model và interpretation

Một **model** FOL là một tập đối tượng (**miền — domain**) cùng các quan hệ và hàm trên chúng; entailment và validity được định nghĩa trên các model như trước (S10). Số model là không bị chặn — có 137,506,194,466 model với sáu đối tượng trở xuống cho một bộ từ vựng nhỏ — nên **kiểm tra entailment bằng liệt kê model là bất khả thi** (S10).

**Một model cụ thể** (S11–S13): 5 đối tượng — Richard Tim Sư Tử (vua Anh 1189–1199), vua John (1199–1215), chân trái của Richard, chân trái của John, một vương miện; 2 quan hệ hai ngôi — *anh em* $\{\langle Richard, John \rangle, \langle John, Richard \rangle\}$ và *đội trên đầu* $\{\langle vương miện, John \rangle\}$; 3 quan hệ một ngôi — *người*, *vua*, *vương miện*; 1 hàm một ngôi — *chân trái* (Richard → chân trái của Richard, John → chân trái của John).

**Ký hiệu** (S14): ký hiệu **hằng (constant)** đặt tên đối tượng (*Richard*, *John*); ký hiệu **vị từ (predicate)** đặt tên quan hệ (*Brother*, *OnHead*, *Person*, *King*, *Crown*); ký hiệu **hàm (function)** đặt tên hàm (*LeftLeg*). Mỗi ký hiệu vị từ và hàm có một **số ngôi (arity)** (*Brother(x, y)* hai ngôi, *LeftLeg(x)* một ngôi); theo quy ước các ký hiệu này bắt đầu bằng chữ hoa.

Một **interpretation** (diễn giải) xác định chính xác ký hiệu nào chỉ đối tượng, quan hệ và hàm nào; mỗi model đi kèm một diễn giải dự định, ví dụ *Richard* → Richard Tim Sư Tử, *OnHead* → quan hệ đội trên đầu, *LeftLeg* → hàm chân trái (S15).

### 2.2 Term và câu

- Một **term** chỉ một đối tượng: một hằng, một biến, hoặc một **term phức** $f(t_1, \dots, t_n)$ — ví dụ *John*, *LeftLeg(John)*. Term không chứa biến là **term nền (ground term)** (S17). Nếu $f$ chỉ hàm $F$ và $t_1..t_n$ chỉ các đối tượng $d_1..d_n$, thì $f(t_1..t_n)$ chỉ $F(d_1..d_n)$: *LeftLeg(John)* là chân trái của vua John (S18).
- Một **câu nguyên tử (atomic sentence)** là một vị từ áp dụng lên các term, ví dụ *Brother(Richard, John)*, *Married(Father(Richard), Mother(John))*. Nó đúng nếu quan hệ thỏa giữa các đối tượng được chỉ tới (S19).
- **Câu phức** dùng các phép nối: $\neg Brother(LeftLeg(Richard), John)$, $Brother(Richard, John) \land Brother(John, Richard)$, $King(Richard) \lor King(John)$, $\neg King(Richard) \Rightarrow King(John)$. Câu đúng hay sai là tương đối theo một model và một diễn giải (S20).

### 2.3 Lượng từ (quantifier)

**Lượng từ với mọi** $\forall x\, P$ (S21): đúng trong model $m$ khi và chỉ khi $P$ đúng với $x$ là **mỗi** đối tượng của model — một hội của mọi phép thế. Phép nối chính tự nhiên là $\Rightarrow$: $\forall x\, Student(x, FIT) \Rightarrow Smart(x)$ chỉ khẳng định về sinh viên FIT. Lỗi thường gặp: dùng $\land$ — $\forall x\, Student(x, FIT) \land Smart(x)$ nghĩa là "**mọi người** đều là sinh viên FIT và mọi người đều thông minh" (quá mạnh).

**Lượng từ tồn tại** $\exists x\, P$ (S22): đúng khi và chỉ khi $P$ đúng với **một** đối tượng nào đó — một tuyển của các phép thế. Phép nối tự nhiên là $\land$: $\exists x\, Student(x, FIT) \land Smart(x)$. Lỗi thường gặp: dùng $\Rightarrow$ — $\exists x\, Student(x, FIT) \Rightarrow Smart(x)$ đã đúng nếu có ai đó **không** ở FIT (quá yếu).

**Lượng từ lồng nhau** (S23): thứ tự rất quan trọng — $\forall x \exists y\, Loves(x, y)$ "ai cũng yêu một người nào đó" khác $\exists x \forall y\, Loves(y, x)$ "có một người được mọi người yêu". Dùng lại tên biến gây nhầm lẫn: trong $\forall x\, (Crown(x) \lor \exists x\, Brother(Richard, x))$, $x$ bên trong thuộc về lượng từ trong cùng; hãy dùng tên khác, $\exists z\, Brother(Richard, z)$.

**Tính đối ngẫu** (S24) — luật De Morgan cho lượng từ:

$$
\forall x\, \neg P \equiv \neg \exists x\, P \qquad
\neg \forall x\, P \equiv \exists x\, \neg P \qquad
\forall x\, P \equiv \neg \exists x\, \neg P \qquad
\exists x\, P \equiv \neg \forall x\, \neg P
$$

Ví dụ $\forall x\, Likes(x, IceCream) \equiv \neg \exists x\, \neg Likes(x, IceCream)$ và $\exists x\, Likes(x, Broccoli) \equiv \neg \forall x\, \neg Likes(x, Broccoli)$ (S24).

> [!note] Bổ sung — một lỗi nhỏ ở slide 24
> Slide 24 viết vế phải của ví dụ thứ hai với *IceCream*; theo tính đối ngẫu, $\exists x\, Likes(x, Broccoli)$ tương đương với $\neg \forall x\, \neg Likes(x, Broccoli)$ — đối tượng phải giữ nguyên.

**Đẳng thức** (S25): $term_1 = term_2$ đúng khi và chỉ khi hai term chỉ cùng một đối tượng, ví dụ $Father(John) = Henry$. Phủ định của nó khẳng định hai đối tượng khác nhau: "Richard có ít nhất hai anh em" là $\exists x, y\; Brother(x, Richard) \land Brother(y, Richard) \land \neg(x = y)$.

## 3. Viết câu FOL: các tình huống

**Quan hệ họ hàng** (S27–S29): vị từ một ngôi *Male*, *Female*; vị từ hai ngôi *Parent*, *Sibling*, *Brother*, *Sister*, *Child*, *Daughter*, *Son*, *Spouse*, *Wife*, *Husband*, *Grandparent*, *Grandchild*, *Cousin*, *Aunt*, *Uncle*; hàm *Mother*, *Father*. Các tiên đề:

$$
\begin{aligned}
&\forall m, c\;\; Mother(c) = m \Leftrightarrow Female(m) \land Parent(m, c) \\
&\forall w, h\;\; Husband(h, w) \Leftrightarrow Male(h) \land Spouse(h, w) \\
&\forall x\;\; Male(x) \Leftrightarrow \neg Female(x) \\
&\forall p, c\;\; Parent(p, c) \Leftrightarrow Child(c, p) \\
&\forall g, c\;\; Grandparent(g, c) \Leftrightarrow \exists p\; Parent(g, p) \land Parent(p, c) \\
&\forall x, y\;\; Sibling(x, y) \Leftrightarrow \neg(x = y) \land \exists p\; Parent(p, x) \land Parent(p, y)
\end{aligned}
$$

**Định lý (theorem)** là các câu được entail bởi tiên đề, ví dụ $\forall x, y\; Sibling(x, y) \Leftrightarrow Sibling(y, x)$. Về mặt logic chúng không thêm kết luận mới, nhưng trong thực tế giúp tiết kiệm công sức (S29).

**Tập hợp** (S30–S31): một tập là tập rỗng hoặc là kết quả thêm một phần tử vào một tập, $\forall s\; Set(s) \Leftrightarrow (s = \{\}) \lor (\exists x, s_2\; Set(s_2) \land s = \{x | s_2\})$; không thể thêm phần tử để được tập rỗng, $\neg \exists x, s\; \{x | s\} = \{\}$; thêm một phần tử đã có không có tác dụng, $\forall x, s\; x \in s \Leftrightarrow s = \{x | s\}$; các thành viên chính là các phần tử đã được thêm vào, $\forall x, s\; x \in s \Leftrightarrow \exists y, s_2\; (s = \{y | s_2\} \land (x = y \lor x \in s_2))$. Slide 31 yêu cầu diễn giải định nghĩa tập con ($s_1 \sqsubseteq s_2 \Leftrightarrow \forall x\, (x \in s_1 \Rightarrow x \in s_2)$), tập bằng nhau (là tập con của nhau), giao ($x \in s_1 \cap s_2 \Leftrightarrow x \in s_1 \land x \in s_2$) và hợp ($x \in s_1 \cup s_2 \Leftrightarrow x \in s_1 \lor x \in s_2$).

**Thế giới Wumpus bằng FOL** (S32–S34):

- Percept mang theo bước thời gian: $Percept([Stench, Breeze, Glitter, None, None], 5)$; hành động $Turn(Right)$, $Turn(Left)$, $Forward$, $Shoot$, $Grab$, $Release$, $Climb$. Để hành động, agent hỏi $ASKVARS(\exists a\; BestAction(a, 5))$, trả về một phép gán biến như $\{a/Grab\}$ (S32).
- Tri giác: $\forall t, s, g, m, c\;\; Percept([s, Breeze, g, m, c], t) \Rightarrow Breeze(t)$, và tương tự với *Glitter*; phản xạ: $\forall t\; Glitter(t) \Rightarrow BestAction(Grab, t)$; kề cạnh: $\forall x, y, a, b\;\; Adjacent([x, y], [a, b]) \Leftrightarrow (x = a \land (y = b - 1 \lor y = b + 1)) \lor (y = b \land (x = a - 1 \lor x = a + 1))$ (S33).
- Tính chất ẩn: $\forall s, t\;\; At(Agent, s, t) \land Breeze(t) \Rightarrow Breezy(s)$. **Luật chẩn đoán (diagnostic)** (suy nguyên nhân từ kết quả): $\forall s\; Breezy(s) \Leftrightarrow \exists r\; Adjacent(r, s) \land Pit(r)$. **Luật nhân quả (causal)** (suy kết quả từ nguyên nhân): $\forall r\; Pit(r) \Rightarrow [\forall s\; Adjacent(r, s) \Rightarrow Breezy(s)]$ (S34). Giờ một câu bao quát mọi ô.

### 3.1 Bài tập: Quiz 01 — viết câu FOL (S35)

Vị từ: $Pet(x)$, $Dog(x)$, $Cat(x)$, $Larger(x, y)$. Hãy viết: (1) Nếu Bingo là chó thì Bingo không phải mèo. (2) Mọi thú cưng đều là chó hoặc mèo. (3) Không con chó nào là mèo. (4) Có một con chó lớn hơn mọi con mèo. (5) Mọi con chó đều lớn hơn một con mèo nào đó. (6) Bingo là một con chó lớn hơn ít nhất hai con mèo.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> 1. $Dog(Bingo) \Rightarrow \neg Cat(Bingo)$
> 2. $\forall x\; Pet(x) \Rightarrow Dog(x) \lor Cat(x)$
> 3. $\forall x\; Dog(x) \Rightarrow \neg Cat(x)$ (tương đương $\neg \exists x\; Dog(x) \land Cat(x)$)
> 4. $\exists x\; Dog(x) \land \forall y\; (Cat(y) \Rightarrow Larger(x, y))$
> 5. $\forall x\; Dog(x) \Rightarrow \exists y\; (Cat(y) \land Larger(x, y))$
> 6. $Dog(Bingo) \land \exists x, y\; Cat(x) \land Cat(y) \land \neg(x = y) \land Larger(Bingo, x) \land Larger(Bingo, y)$
>
> Lưu ý các mẫu: $\forall$ … $\Rightarrow$ và $\exists$ … $\land$; "ít nhất hai" cần đến đẳng thức.

> [!question]- Tự kiểm tra — viết câu FOL
> - Dịch "mọi sinh viên học AI đều giỏi" và "có một sinh viên trượt". *∀x Student(x) ∧ Takes(x, AI) ⇒ Smart(x); ∃x Student(x) ∧ Failed(x) (S21–S25).*
> - ∀x Student(x) ∧ Smart(x) sai ở đâu? *Nó nói mọi thứ đều là sinh viên giỏi; ∀ đi với ⇒ (S21–S22).*
> - ∀x ∃y Loves(x, y) có giống ∃y ∀x Loves(x, y) không? *Không: câu đầu nói ai cũng yêu một người nào đó; câu sau nói có một người được mọi người yêu (S23–S25).*

## 4. Suy luận bậc một

### 4.1 Universal và existential instantiation

$SUBST(\theta, \alpha)$ áp dụng phép thế $\theta$ lên câu $\alpha$ (S37).

$$
\frac{\forall v\; \alpha}{SUBST(\{v/g\}, \alpha)} \ \text{(UI, for any ground term } g\text{)}
\qquad
\frac{\exists v\; \alpha}{SUBST(\{v/k\}, \alpha)} \ \text{(EI, } k \text{ a new constant)}
$$

- **Universal Instantiation** (UI, với một ground term $g$ bất kỳ) có thể áp dụng nhiều lần: từ $\forall x\; King(x) \land Greedy(x) \Rightarrow Evil(x)$ suy ra các thể hiện với $\{x/John\}$, $\{x/Richard\}$, $\{x/Father(John)\}$, … (S38–S39).
- **Existential Instantiation** (EI) chỉ áp dụng **một lần**, với một **hằng Skolem** $k$ chưa xuất hiện ở đâu trong KB: từ $\exists x\; Crown(x) \land OnHead(x, John)$ suy ra $Crown(C_1) \land OnHead(C_1, John)$, rồi bỏ câu tồn tại — ví dụ sau khi thêm $Kill(Murderer, Victim)$ thì bỏ $\exists x\; Kill(x, Victim)$ (S38–S39). KB mới không tương đương logic với KB cũ, nhưng **tương đương về suy luận (inferentially equivalent)**: nó thỏa được đúng khi KB cũ thỏa được (S39).

### 4.2 Quy về suy luận mệnh đề

**Propositionalization** (mệnh đề hóa) (S40–S41): thay thế mọi câu với lượng từ với mọi bằng mọi ground term; các câu nguyên tử nền khi đó đóng vai trò ký hiệu mệnh đề. Một câu nền được entail bởi KB mới khi và chỉ khi nó được entail bởi KB gốc (S40). Ví dụ: với $\forall x\; King(x) \land Greedy(x) \Rightarrow Evil(x)$, $King(John)$, $Greedy(John)$, $Brother(Richard, John)$, UI với $\{x/John\}$ và $\{x/Richard\}$ cho hai luật mệnh đề (S41).

Vấn đề:

- Với **ký hiệu hàm** có vô hạn ground term: $Father(Father(Father(John)))$, … (S42). **Định lý Herbrand** (1930): nếu $KB \models \alpha$, thì $\alpha$ được entail bởi một tập con **hữu hạn** của KB đã mệnh đề hóa. Vậy: với $n = 0, 1, 2, \dots$, thay thế bằng các term độ sâu $n$ ($n = 0$: *Richard, John*; $n = 1$: *Father(Richard), Father(John)*; …) và kiểm tra entailment (S42).
- Cách này dùng được nếu $\alpha$ được entail nhưng **lặp mãi** nếu không. **Turing và Church (1936):** entailment trong FOL là **nửa quyết định được (semidecidable)** — có thuật toán trả lời "có" cho mọi câu được entail, nhưng không thuật toán nào trả lời "không" cho mọi câu không được entail (S43).

## 5. Unification và lifting

### 5.1 Unification (hợp nhất)

$UNIFY(p, q) = \theta$ sao cho $SUBST(\theta, p) = SUBST(\theta, q)$ (S45):

| $p$ | $q$ | $\theta$ |
| --- | --- | --- |
| $Knows(John, x)$ | $Knows(John, Jane)$ | $\{x/Jane\}$ |
| $Knows(John, x)$ | $Knows(y, Steve)$ | $\{x/Steve, y/John\}$ |
| $Knows(John, x)$ | $Knows(y, Mother(y))$ | $\{y/John, x/Mother(John)\}$ |
| $Knows(John, x)$ | $Knows(x, Steve)$ | fail |

Thất bại cuối chỉ là do dùng $x$ ở cả hai câu; **standardizing apart** (đổi tên, ví dụ $Knows(z, Steve)$) loại bỏ sự trùng lặp này (S45).

**Most general unifier** (S46): $UNIFY(Knows(John, x), Knows(y, z))$ có thể trả về $\{y/John, x/z\}$ hoặc $\{y/John, x/John, z/John\}$; cái đầu **tổng quát hơn**. Có một **MGU** duy nhất, sai khác nhau chỉ ở việc đổi tên biến: $\{y/John, x/z\}$.

Thêm ví dụ (S47):

| $\omega_1$ | $\omega_2$ | MGU |
| --- | --- | --- |
| $A(B, C)$ | $A(x, y)$ | $\{x/B, y/C\}$ |
| $A(x, f(D, x))$ | $A(E, f(D, y))$ | $\{x/E, y/E\}$ |
| $A(x, y)$ | $A(f(C, y), z)$ | $\{x/f(C, y), y/z\}$ |
| $P(A, x, f(g(y)))$ | $P(y, f(z), f(z))$ | $\{y/A, x/f(z), z/g(A)\}$ |
| $P(x, g(f(A)), f(x))$ | $P(f(y), z, y)$ | không có MGU |
| $P(x, f(y))$ | $P(z, g(w))$ | không có MGU |

> [!note] Bổ sung — phép thế dạng hợp thành và dạng đã áp dụng đầy đủ
> Slide viết $\{x/f(C, y), y/z\}$; áp dụng các phép gán lên nhau cho dạng tương đương đã áp dụng đầy đủ $\{x/f(C, z), y/z\}$. Tương tự $\{y/A, x/f(z), z/g(A)\}$ là $\{y/A, x/f(g(A)), z/g(A)\}$ khi áp dụng đầy đủ — dạng mà code ở Mục 8 in ra. Dòng thứ năm thất bại do **occur check**: $x = f(y)$ và $y = f(x)$ đòi hỏi $x = f(f(x))$; dòng thứ sáu thất bại vì $f \ne g$.

**Thuật toán** (S48–S49):

```text
function UNIFY(x, y, θ) returns a substitution to make x and y identical
  inputs: x, a variable, constant, list, or compound expression
          y, a variable, constant, list, or compound expression
          θ, the substitution built up so far (optional, defaults to empty)
  if θ = failure then return failure
  else if x = y then return θ
  else if VARIABLE?(x) then return UNIFY-VAR(x, y, θ)
  else if VARIABLE?(y) then return UNIFY-VAR(y, x, θ)
  else if COMPOUND?(x) and COMPOUND?(y) then
    return UNIFY(x.ARGS, y.ARGS, UNIFY(x.OP, y.OP, θ))
  else if LIST?(x) and LIST?(y) then
    return UNIFY(x.REST, y.REST, UNIFY(x.FIRST, y.FIRST, θ))
  else return failure

function UNIFY-VAR(var, x, θ) returns a substitution
  if {var/val} ∈ θ then return UNIFY(val, x, θ)
  else if {x/val} ∈ θ then return UNIFY(var, val, θ)
  else if OCCUR-CHECK?(var, x) then return failure
  else return add {var/x} to θ
```

Slide 50–51 chạy thuật toán trên $P(a, x, f(g(y)))$ và $P(z, f(z), f(w))$ với $a$ là hằng: $z$ gán với $a$, rồi $x$ với $f(a)$, rồi $w$ với $g(y)$, cho $\{z/a, x/f(a), w/g(y)\}$.

### 5.2 Bài tập: Quiz 02 — tìm MGU (S52)

(1) $P(f(A), g(x))$, $P(y, y)$; (2) $P(A, x, h(g(z)))$, $P(z, h(y), h(y))$; (3) $P(x, f(x), z)$, $P(g(y), f(g(B)), y)$; (4) $P(x, f(x))$, $P(f(y), y)$; (5) $P(x, f(z))$, $P(f(y), y)$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> 1. $y = f(A)$ và $y = g(x)$ đòi hỏi $f(A) = g(x)$: khác ký hiệu hàm → **fail**.
> 2. $z = A$; $x = h(y)$; $h(g(z)) = h(y)$ cho $y = g(A)$: **$\{z/A, y/g(A), x/h(g(A))\}$**.
> 3. $x = g(y)$; $f(g(y)) = f(g(B))$ cho $y = B$; $z = y = B$: **$\{x/g(B), y/B, z/B\}$**.
> 4. $x = f(y)$ và $f(x) = y$ cho $y = f(f(y))$ → **fail (occur check)**.
> 5. $x = f(y)$; $f(z) = y$: **$\{y/f(z), x/f(f(z))\}$**.
>
> Cả năm đã được kiểm tra bằng code UNIFY ở Mục 8.

> [!question]- Tự kiểm tra — thế lượng từ và hợp nhất
> - Thế lượng từ với mọi và tồn tại được áp dụng bao nhiêu lần? *UI bao nhiêu lần cũng được với bất kỳ hạng thức nền nào; EI một lần, với một hằng Skolem mới (S37–S39).*
> - Tìm MGU của Knows(John, x) và Knows(y, Mother(y)). *{y/John, x/Mother(John)} (S45–S49).*
> - Vì sao Knows(John, x) với Knows(x, Elizabeth) thất bại, và sửa thế nào? *x phải vừa là John vừa là Elizabeth; tách biến (đổi tên x thứ hai) để được {x/Elizabeth, x₂/John} (S45–S49).*

## 6. Forward và backward chaining

### 6.1 Generalized Modus Ponens

Nếu có phép thế $\theta$ làm mỗi thành phần của tiền đề trùng với một câu đã có trong KB, thì kết luận (sau khi áp dụng $\theta$) có thể được khẳng định (S54). KB ví dụ: $\forall x\; King(x) \land Greedy(x) \Rightarrow Evil(x)$, $\forall y\; Greedy(y)$, $King(John)$, $Brother(Richard, John)$. Phép thế $\{x/John, y/John\}$ làm $King(x), Greedy(x)$ trùng với $King(John), Greedy(y)$, nên suy ra $Evil(John)$ (S54).

$$
\frac{p_1', p_2', \dots, p_n', \quad (p_1 \land p_2 \land \dots \land p_n \Rightarrow q)}{SUBST(\theta, q)} \qquad \text{where } SUBST(\theta, p_i') = SUBST(\theta, p_i) \text{ for all } i
$$

(S55) Với $p_1' = King(John)$, $p_2' = Greedy(y)$, $p_1 = King(x)$, $p_2 = Greedy(x)$, $q = Evil(x)$, $\theta = \{x/John, y/John\}$: $SUBST(\theta, q) = Evil(John)$. Mọi biến đều được hiểu với lượng từ với mọi. GMP là phiên bản **nâng (lifted)** của Modus Ponens và là **sound** (S55).

**Definite clause bậc một** (S56): đúng một literal dương — một nguyên tử, hoặc một phép kéo theo với tiền đề là hội các literal dương và kết luận là một literal dương, ví dụ $King(x) \land Greedy(x) \Rightarrow Evil(x)$, $King(John)$, $Greedy(y)$. Các biến được hiểu với lượng từ với mọi. Không phải KB nào cũng viết được dưới dạng này.

### 6.2 Ví dụ về tội phạm

"Luật pháp quy định người Mỹ bán vũ khí cho quốc gia thù địch là phạm tội. Quốc gia Nono, kẻ thù của Mỹ, có một số tên lửa, và mọi tên lửa của nó đều do Đại tá West, một người Mỹ, bán cho." (S57)

$$
\begin{aligned}
&American(x) \land Weapon(y) \land Sells(x, y, z) \land Hostile(z) \Rightarrow Criminal(x) \\
&\exists x\; Owns(Nono, x) \land Missile(x) \quad\leadsto\quad Owns(Nono, M_1),\ Missile(M_1) \ \text{(EI)} \\
&Missile(x) \land Owns(Nono, x) \Rightarrow Sells(West, x, Nono) \\
&Missile(x) \Rightarrow Weapon(x) \\
&Enemy(x, America) \Rightarrow Hostile(x) \\
&American(West), \quad Enemy(Nono, America)
\end{aligned}
$$

```text
function FOL-FC-ASK(KB, α) returns a substitution or false
  inputs: KB, the knowledge base, a set of first-order definite clauses
          α, the query, an atomic sentence
  local variables: new, the new sentences inferred on each iteration
  repeat until new is empty
    new ← { }
    for each rule in KB do
      (p1 ∧ ⋯ ∧ pn ⇒ q) ← STANDARDIZE-VARIABLES(rule)
      for each θ such that SUBST(θ, p1 ∧ ⋯ ∧ pn) = SUBST(θ, p1′ ∧ ⋯ ∧ pn′)
                 for some p1′, …, pn′ in KB
        q′ ← SUBST(θ, q)
        if q′ does not unify with some sentence already in KB or new then
          add q′ to new
          φ ← UNIFY(q′, α)
          if φ is not fail then return φ
    add new to KB
  return false
```

(S58) Sau khi đổi tên biến cho các luật ($x_1, \dots, x_4$) (S59), **lần lặp đầu** suy ra $Weapon(M_1)$, $Sells(West, M_1, Nono)$ và $Hostile(Nono)$ với $\theta = \{x_3/M_1, x_2/M_1, x_4/Nono\}$ (S61); **lần thứ hai** suy ra $Criminal(West)$ với $\{x_1/West, y/M_1, z/Nono\}$, sau đó không còn sự kiện mới — một **điểm bất động (fixed point)** (S62).

**Tính chất** (S63–S66):

- **Sound** (mỗi bước là GMP) và **complete** với KB definite clause: trả lời mọi truy vấn được entail.
- Với **Datalog** (definite clause không có ký hiệu hàm), thuật toán dừng sau hữu hạn lần lặp. Nói chung, entailment với definite clause là **nửa quyết định được**; forward chaining có thể không dừng nếu $\alpha$ không được entail.
- Một sự kiện không "mới" nếu nó chỉ là **đổi tên** của một sự kiện đã biết, ví dụ $Likes(x, IceCream)$ và $Likes(y, IceCream)$ (S64).
- Với ký hiệu hàm, suy luận có thể bùng nổ: $Even(x) \Rightarrow Even(plus(x, 2))$, $Integer(x) \Rightarrow Even(times(2, x))$, $Even(x) \Rightarrow Integer(x)$, $Even(2)$ sinh ra sự kiện mãi mãi (S65).
- **Hiệu quả** (S66): **incremental forward chaining** — ở lần lặp $k$ chỉ đối khớp các luật có tiền đề chứa literal được thêm ở lần lặp $k - 1$; **đánh chỉ mục cơ sở dữ liệu (indexing)** lấy sự kiện đã biết trong $O(1)$ (truy vấn $Missile(x)$ lấy được $Missile(M_1)$); được dùng rộng rãi trong cơ sở dữ liệu suy diễn.

### 6.3 Bài tập: Quiz 03 — forward chaining (S67)

KB: (1) $Parent(x, y) \land Male(x) \Rightarrow Father(x, y)$; (2) $Father(x, y) \land Father(x, z) \Rightarrow Sibling(y, z)$; (3) $Parent(Tom, John)$; (4) $Male(Tom)$; (5) $Parent(Tom, Fred)$. Chạy forward chaining đến điểm bất động.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - **Lần lặp 1:** luật 1 với $\{x/Tom, y/John\}$ và $\{x/Tom, y/Fred\}$: $Father(Tom, John)$, $Father(Tom, Fred)$.
> - **Lần lặp 2:** luật 2 với mọi cặp: $Sibling(John, John)$, $Sibling(John, Fred)$, $Sibling(Fred, John)$, $Sibling(Fred, Fred)$.
> - **Lần lặp 3:** không có gì mới — điểm bất động.
>
> Lưu ý luật 2 khiến mỗi người là anh em của chính mình, vì thiếu $\neg(y = z)$ (so sánh với tiên đề họ hàng ở slide 28). Đã kiểm tra bằng chương trình.

### 6.4 Backward chaining

```text
function FOL-BC-ASK(KB, query) returns a generator of substitutions
  return FOL-BC-OR(KB, query, { })

generator FOL-BC-OR(KB, goal, θ) yields a substitution
  for each rule (lhs ⇒ rhs) in FETCH-RULES-FOR-GOAL(KB, goal) do
    (lhs, rhs) ← STANDARDIZE-VARIABLES((lhs, rhs))
    for each θ′ in FOL-BC-AND(KB, lhs, UNIFY(rhs, goal, θ)) do
      yield θ′

generator FOL-BC-AND(KB, goals, θ) yields a substitution
  if θ = failure then return
  else if LENGTH(goals) = 0 then yield θ
  else do
    first, rest ← FIRST(goals), REST(goals)
    for each θ′ in FOL-BC-OR(KB, SUBST(θ, first), θ) do
      for each θ″ in FOL-BC-AND(KB, rest, θ′) do
        yield θ″
```

(S69) **OR** trên các luật có thể kết luận một mục tiêu; **AND** trên các tiền đề của luật được chọn. Trên KB tội phạm, chứng minh $Criminal(West)$ cho $\theta = \{x_1/West, y/x_3, x_3/M_1, z/x_2, x_2/Nono, x_4/Nono\}$ (S70).

**Tính chất** (S71): tìm chứng minh đệ quy theo chiều sâu; bộ nhớ tuyến tính theo kích thước chứng minh; **không complete** do vòng lặp vô hạn (khắc phục: so mục tiêu hiện tại với mọi mục tiêu trên ngăn xếp); kém hiệu quả do mục tiêu con lặp lại (khắc phục: lưu đệm các kết quả thành công và thất bại trước đó); được dùng rộng rãi trong **lập trình logic**.

### 6.5 Bài tập: Quiz 04 — backward chaining (S72–S73)

Cùng KB với Quiz 03. Tìm mọi lời giải của $Parent(Tom, x)$, $Father(f, s)$, $Father(Tom, s)$, $Sibling(a, b)$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - $Parent(Tom, x)$: $\{x/John\}$, $\{x/Fred\}$ (sự kiện 3 và 5) — như ở slide 73.
> - $Father(Tom, s)$: luật 1 cho các mục tiêu con $Parent(Tom, s) \land Male(Tom)$; $s = John$ hoặc $Fred$, và $Male(Tom)$ đúng: $\{s/John\}$, $\{s/Fred\}$ (S73).
> - $Father(f, s)$: cùng luật với $f$ tự do: $\{f/Tom, s/John\}$, $\{f/Tom, s/Fred\}$.
> - $Sibling(a, b)$: luật 2 cần $Father(x, a) \land Father(x, b)$; cả hai thỏa với $x = Tom$ và $a, b \in \{John, Fred\}$: bốn lời giải, kể cả $Sibling(John, John)$ và $Sibling(Fred, Fred)$ không mong muốn.

> [!question]- Tự kiểm tra — suy diễn tiến và lùi
> - Phát biểu Modus Ponens tổng quát. *Từ p₁', …, pₙ' và (p₁ ∧ … ∧ pₙ ⇒ q), với một phép thế θ sao cho SUBST(θ, pᵢ') = SUBST(θ, pᵢ) với mọi i, suy ra SUBST(θ, q) (S54–S56).*
> - Khi nào suy diễn tiến dừng? *Luôn dừng với Datalog (không có ký hiệu hàm); có hàm thì có thể chạy mãi với truy vấn không phải hệ quả (S57–S67).*

## 7. Resolution

### 7.1 CNF cho logic bậc một

Resolution cần CNF: ví dụ $\forall x\; American(x) \land Weapon(y) \land Sells(x, y, z) \land Hostile(z) \Rightarrow Criminal(x)$ trở thành $\neg American(x) \lor \neg Weapon(y) \lor \neg Sells(x, y, z) \lor \neg Hostile(z) \lor Criminal(x)$ (S75). Mọi câu FOL đều chuyển được thành một câu CNF **tương đương về suy luận**, không thỏa được đúng khi câu gốc không thỏa được — nên chứng minh phản chứng vẫn dùng được (S75).

**Chuyển đổi** (S76–S78), với "Ai yêu mọi con vật thì được một người nào đó yêu": $\forall x\; [\forall y\; Animal(y) \Rightarrow Loves(x, y)] \Rightarrow [\exists y\; Loves(y, x)]$.

1. **Khử phép kéo theo:** $\forall x\; [\neg \forall y\; \neg Animal(y) \lor Loves(x, y)] \lor [\exists y\; Loves(y, x)]$.
2. **Đưa $\neg$ vào trong** ($\neg \forall x\, p \equiv \exists x\, \neg p$, $\neg \exists x\, p \equiv \forall x\, \neg p$): $\forall x\; [\exists y\; Animal(y) \land \neg Loves(x, y)] \lor [\exists y\; Loves(y, x)]$.
3. **Chuẩn hóa biến** — mỗi lượng từ một biến riêng: $\forall x\; [\exists y\; Animal(y) \land \neg Loves(x, y)] \lor [\exists z\; Loves(z, x)]$.
4. **Skolem hóa** — bỏ $\exists$. Thay bằng hằng, $\forall x\; [Animal(A) \land \neg Loves(x, A)] \lor Loves(B, x)$, mang nghĩa hoàn toàn khác (một con vật, một người yêu cho tất cả). Đối số của **hàm Skolem** là mọi biến với lượng từ với mọi mà $\exists$ nằm trong phạm vi của chúng: $\forall x\; [Animal(F(x)) \land \neg Loves(x, F(x))] \lor Loves(G(x), x)$.
5. **Bỏ lượng từ với mọi:** $[Animal(F(x)) \land \neg Loves(x, F(x))] \lor Loves(G(x), x)$.
6. **Phân phối $\lor$ đối với $\land$:** $[Animal(F(x)) \lor Loves(G(x), x)] \land [\neg Loves(x, F(x)) \lor Loves(G(x), x)]$.

### 7.2 Luật resolution

Phiên bản nâng của resolution mệnh đề (S79):

$$
\frac{l_1 \lor \dots \lor l_k \qquad m_1 \lor \dots \lor m_n}{SUBST(\theta,\ l_1 \lor \dots \lor l_{i-1} \lor l_{i+1} \lor \dots \lor l_k \lor m_1 \lor \dots \lor m_{j-1} \lor m_{j+1} \lor \dots \lor m_n)} \qquad UNIFY(l_i, \neg m_j) = \theta
$$

Ví dụ: $[Animal(F(x)) \lor Loves(G(x), x)]$ và $[\neg Loves(u, v) \lor \neg Kills(u, v)]$ với $\theta = \{u/G(x), v/x\}$ hợp giải thành $[Animal(F(x)) \lor \neg Kills(G(x), x)]$ (S79).

**Ví dụ tội phạm** (S80): thêm mục tiêu đã phủ định $\neg Criminal(West)$; hợp giải lần lượt với $\neg American(x) \lor \neg Weapon(y) \lor \neg Sells(x, y, z) \lor \neg Hostile(z) \lor Criminal(x)$, $American(West)$, $\neg Missile(x) \lor Weapon(x)$, $Missile(M_1)$, $\neg Missile(x) \lor \neg Owns(Nono, x) \lor Sells(West, x, Nono)$, $Missile(M_1)$, $Owns(Nono, M_1)$, $\neg Enemy(x, America) \lor Hostile(x)$ và $Enemy(Nono, America)$ rút gọn mệnh đề mục tiêu từng literal một cho đến **mệnh đề rỗng**.

### 7.3 "Curiosity có giết con mèo không?"

(S81–S83) Ai yêu mọi con vật thì được một người nào đó yêu. Ai giết một con vật thì không được ai yêu. Jack yêu mọi con vật. Hoặc Jack hoặc Curiosity đã giết con mèo tên là Tuna. Curiosity có giết con mèo không?

| | FOL | CNF |
| --- | --- | --- |
| A | $\forall x\; [\forall y\; Animal(y) \Rightarrow Loves(x, y)] \Rightarrow [\exists y\; Loves(y, x)]$ | $Animal(F(x)) \lor Loves(G(x), x)$; $\neg Loves(x, F(x)) \lor Loves(G(x), x)$ |
| B | $\forall x\; [\exists z\; Animal(z) \land Kills(x, z)] \Rightarrow [\forall y\; \neg Loves(y, x)]$ | $\neg Loves(y, x) \lor \neg Animal(z) \lor \neg Kills(x, z)$ |
| C | $\forall x\; Animal(x) \Rightarrow Loves(Jack, x)$ | $\neg Animal(x) \lor Loves(Jack, x)$ |
| D | $Kills(Jack, Tuna) \lor Kills(Curiosity, Tuna)$ | như trên |
| E | $Cat(Tuna)$ | như trên |
| F | $\forall x\; Cat(x) \Rightarrow Animal(x)$ | $\neg Cat(x) \lor Animal(x)$ |
| G | mục tiêu đã phủ định: $\neg Kills(Curiosity, Tuna)$ | như trên |

Chứng minh bằng lời (S83): giả sử Curiosity không giết Tuna. Hoặc Jack hoặc Curiosity đã giết, nên Jack đã giết. Tuna là mèo và mèo là con vật, nên Tuna là con vật. Ai giết con vật thì không được ai yêu, nên không ai yêu Jack. Nhưng Jack yêu mọi con vật, nên có người yêu Jack — mâu thuẫn. Vậy Curiosity đã giết con mèo.

> [!example] Bổ sung — cùng chứng minh đó dưới dạng các bước resolution
> 1. D + G: $Kills(Jack, Tuna)$.
> 2. E + F: $Animal(Tuna)$.
> 3. B + bước 1 $\{x/Jack, z/Tuna\}$, rồi bước 2: $\neg Loves(y, Jack)$ — không ai yêu Jack.
> 4. A2 ($\neg Loves(x, F(x)) \lor Loves(G(x), x)$) + C ($\neg Animal(x') \lor Loves(Jack, x')$) với $\{x/Jack, x'/F(Jack)\}$: $\neg Animal(F(Jack)) \lor Loves(G(Jack), Jack)$.
> 5. Bước 4 + A1 ($Animal(F(x)) \lor Loves(G(x), x)$, $x/Jack$): $Loves(G(Jack), Jack)$ (gộp literal trùng — factoring) — có người yêu Jack.
> 6. Bước 5 + bước 3 $\{y/G(Jack)\}$: **mệnh đề rỗng**.

### 7.4 Bài tập: Quiz 05 — resolution refutation (S84)

KB: Ai được Mary yêu thì là ngôi sao bóng đá. Sinh viên nào không đậu thì không chơi. John là sinh viên. Sinh viên nào không học thì không đậu. Ai không chơi thì không phải ngôi sao bóng đá. Chứng minh: nếu John không học thì Mary không yêu John. Vị từ: $Loves(x, y)$, $Star(x)$, $Student(x)$, $Pass(x)$, $Play(x)$, $Study(x)$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> **FOL:** (1) $\forall x\; Loves(Mary, x) \Rightarrow Star(x)$; (2) $\forall x\; Student(x) \land \neg Pass(x) \Rightarrow \neg Play(x)$; (3) $Student(John)$; (4) $\forall x\; Student(x) \land \neg Study(x) \Rightarrow \neg Pass(x)$; (5) $\forall x\; \neg Play(x) \Rightarrow \neg Star(x)$. Mục tiêu: $\neg Study(John) \Rightarrow \neg Loves(Mary, John)$.
>
> **Mệnh đề:** (1) $\neg Loves(Mary, x) \lor Star(x)$; (2) $\neg Student(x) \lor Pass(x) \lor \neg Play(x)$; (3) $Student(John)$; (4) $\neg Student(x) \lor Study(x) \lor \neg Pass(x)$; (5) $Play(x) \lor \neg Star(x)$. Mục tiêu đã phủ định: (6) $\neg Study(John)$, (7) $Loves(Mary, John)$.
>
> **Resolution:** 7 + 1 $\{x/John\}$ → $Star(John)$; + 5 → $Play(John)$; + 2 → $\neg Student(John) \lor Pass(John)$; + 3 → $Pass(John)$; + 4 → $\neg Student(John) \lor Study(John)$; + 3 → $Study(John)$; + 6 → **mệnh đề rỗng**. Vậy mục tiêu được entail.

> [!question]- Tự kiểm tra — hợp giải
> - Skolem hóa ∀x ∃y Loves(y, x). *∀x Loves(F(x), x): nhân chứng phụ thuộc x, nên là hàm Skolem, không phải hằng (S75–S78).*
> - Các bước đổi FOL sang CNF là gì? *Khử ⇔ và ⇒, đưa ¬ vào trong, chuẩn hóa biến, Skolem hóa, bỏ ∀, phân phối ∨ qua ∧ (S75–S78).*

## 8. Bổ sung — unification và chaining bằng Python

Code cài đặt UNIFY với occur check, forward chaining đến điểm bất động và backward chaining dưới dạng generator, và tái hiện các bảng trên slide cùng Quiz 02–04.

```python
# Terms: variables are lowercase strings, constants are capitalised strings,
# compound terms and atoms are tuples (functor, arg1, ..., argn); functors are never variables.
is_var = lambda t: isinstance(t, str) and t[:1].islower()


def substitute(theta, t):
    if is_var(t):
        return substitute(theta, theta[t]) if t in theta else t
    if isinstance(t, tuple):
        return (t[0],) + tuple(substitute(theta, a) for a in t[1:])
    return t


def occurs(var, t, theta):
    t = substitute(theta, t)
    return t == var or (isinstance(t, tuple) and any(occurs(var, a, theta) for a in t[1:]))


def unify(x, y, theta=None):
    """UNIFY (slides 48-49) with occur check; returns a substitution dict or None."""
    theta = {} if theta is None else theta
    x, y = substitute(theta, x), substitute(theta, y)
    if x == y:
        return theta
    if is_var(x):
        return None if occurs(x, y, theta) else {**theta, x: y}
    if is_var(y):
        return unify(y, x, theta)
    if isinstance(x, tuple) and isinstance(y, tuple) and x[0] == y[0] and len(x) == len(y):
        for a, b in zip(x[1:], y[1:]):
            theta = unify(a, b, theta)
            if theta is None:
                return None
        return theta
    return None


def show(theta):
    if theta is None:
        return "fail"
    return "{" + ", ".join(f"{v}/{fmt(substitute(theta, v))}" for v in theta) + "}"


fmt = lambda t: t if not isinstance(t, tuple) else f"{t[0]}({', '.join(map(fmt, t[1:]))})"

tests = [  # slide 45, slide 47, quiz 02 (slide 52); "A" in slide 50 is the constant a
    (("Knows", "John", "x"), ("Knows", "John", "Jane")),
    (("Knows", "John", "x"), ("Knows", "y", "Steve")),
    (("Knows", "John", "x"), ("Knows", "y", ("Mother", "y"))),
    (("Knows", "John", "x"), ("Knows", "x", "Steve")),
    (("A", "B", "C"), ("A", "x", "y")),
    (("A", "x", ("f", "D", "x")), ("A", "E", ("f", "D", "y"))),
    (("A", "x", "y"), ("A", ("f", "C", "y"), "z")),
    (("P", "A", "x", ("f", ("g", "y"))), ("P", "y", ("f", "z"), ("f", "z"))),
    (("P", "x", ("g", ("f", "A")), ("f", "x")), ("P", ("f", "y"), "z", "y")),
    (("P", "x", ("f", "y")), ("P", "z", ("g", "w"))),
    (("P", "A", "x", ("f", ("g", "y"))), ("P", "z", ("f", "z"), ("f", "w"))),
    (("P", ("f", "A"), ("g", "x")), ("P", "y", "y")),
    (("P", "A", "x", ("h", ("g", "z"))), ("P", "z", ("h", "y"), ("h", "y"))),
    (("P", "x", ("f", "x"), "z"), ("P", ("g", "y"), ("f", ("g", "B")), "y")),
    (("P", "x", ("f", "x")), ("P", ("f", "y"), "y")),
    (("P", "x", ("f", "z")), ("P", ("f", "y"), "y")),
]
for p, q in tests:
    print(f"UNIFY({fmt(p)}, {fmt(q)}) = {show(unify(p, q))}")


def rename(rule, k):
    """STANDARDIZE-VARIABLES: give every variable of a rule a fresh suffix."""
    ren = lambda t: (t + f"_{k}") if is_var(t) else ((t[0],) + tuple(ren(a) for a in t[1:]) if isinstance(t, tuple) else t)
    premises, conclusion = rule
    return [ren(p) for p in premises], ren(conclusion)


def fol_fc(rules, facts):
    """FOL-FC-ASK (slide 58) run to a fixed point; returns all derived facts in order."""
    known, k = list(facts), 0
    while True:
        new = []
        for rule in rules:
            k += 1
            premises, conclusion = rename(rule, k)
            thetas = [{}]
            for p in premises:
                thetas = [t2 for t in thetas for f in known if (t2 := unify(p, f, t)) is not None]
            for theta in thetas:
                q = substitute(theta, conclusion)
                if q not in known and q not in new:
                    new.append(q)
        if not new:
            return known
        known += new


crime_rules = [
    ([("American", "x"), ("Weapon", "y"), ("Sells", "x", "y", "z"), ("Hostile", "z")], ("Criminal", "x")),
    ([("Missile", "x"), ("Owns", "Nono", "x")], ("Sells", "West", "x", "Nono")),
    ([("Missile", "x")], ("Weapon", "x")),
    ([("Enemy", "x", "America")], ("Hostile", "x")),
]
crime_facts = [("Owns", "Nono", "M1"), ("Missile", "M1"), ("American", "West"), ("Enemy", "Nono", "America")]
print("crime FC:", [fmt(f) for f in fol_fc(crime_rules, crime_facts)[len(crime_facts):]])

kin_rules = [([("Parent", "x", "y"), ("Male", "x")], ("Father", "x", "y")),
             ([("Father", "x", "y"), ("Father", "x", "z")], ("Sibling", "y", "z"))]
kin_facts = [("Parent", "Tom", "John"), ("Male", "Tom"), ("Parent", "Tom", "Fred")]
print("quiz 03 FC:", [fmt(f) for f in fol_fc(kin_rules, kin_facts)[len(kin_facts):]])


def fol_bc(rules, facts, goals, theta, depth=0):
    """FOL-BC-ASK (slide 69) as a generator of substitutions (depth-first, facts are rules with no body)."""
    if not goals:
        yield theta
        return
    first, rest = substitute(theta, goals[0]), goals[1:]
    for i, (premises, conclusion) in enumerate([([], f) for f in facts] + rules):
        premises, conclusion = rename((premises, conclusion), f"{depth}_{i}")
        t = unify(conclusion, first, dict(theta))
        if t is not None:
            for t2 in fol_bc(rules, facts, premises, t, depth + 1):
                yield from fol_bc(rules, facts, rest, t2, depth + 1)


for query in [("Parent", "Tom", "x"), ("Father", "f", "s"), ("Father", "Tom", "s"), ("Sibling", "a", "b")]:
    answers = [{v: fmt(substitute(t, v)) for v in query[1:] if is_var(v)} for t in fol_bc(kin_rules, kin_facts, [query], {})]
    print(f"BC {fmt(query)}:", answers)
# UNIFY(Knows(John, x), Knows(John, Jane)) = {x/Jane}
# UNIFY(Knows(John, x), Knows(y, Steve)) = {y/John, x/Steve}
# UNIFY(Knows(John, x), Knows(y, Mother(y))) = {y/John, x/Mother(John)}
# UNIFY(Knows(John, x), Knows(x, Steve)) = fail
# UNIFY(A(B, C), A(x, y)) = {x/B, y/C}
# UNIFY(A(x, f(D, x)), A(E, f(D, y))) = {x/E, y/E}
# UNIFY(A(x, y), A(f(C, y), z)) = {x/f(C, z), y/z}
# UNIFY(P(A, x, f(g(y))), P(y, f(z), f(z))) = {y/A, x/f(g(A)), z/g(A)}
# UNIFY(P(x, g(f(A)), f(x)), P(f(y), z, y)) = fail
# UNIFY(P(x, f(y)), P(z, g(w))) = fail
# UNIFY(P(A, x, f(g(y))), P(z, f(z), f(w))) = {z/A, x/f(A), w/g(y)}
# UNIFY(P(f(A), g(x)), P(y, y)) = fail
# UNIFY(P(A, x, h(g(z))), P(z, h(y), h(y))) = {z/A, x/h(g(A)), y/g(A)}
# UNIFY(P(x, f(x), z), P(g(y), f(g(B)), y)) = {x/g(B), y/B, z/B}
# UNIFY(P(x, f(x)), P(f(y), y)) = fail
# UNIFY(P(x, f(z)), P(f(y), y)) = {x/f(f(z)), y/f(z)}
# crime FC: ['Sells(West, M1, Nono)', 'Weapon(M1)', 'Hostile(Nono)', 'Criminal(West)']
# quiz 03 FC: ['Father(Tom, John)', 'Father(Tom, Fred)', 'Sibling(John, John)', 'Sibling(John, Fred)', 'Sibling(Fred, John)', 'Sibling(Fred, Fred)']
# BC Parent(Tom, x): [{'x': 'John'}, {'x': 'Fred'}]
# BC Father(f, s): [{'f': 'Tom', 's': 'John'}, {'f': 'Tom', 's': 'Fred'}]
# BC Father(Tom, s): [{'s': 'John'}, {'s': 'Fred'}]
# BC Sibling(a, b): [{'a': 'John', 'b': 'John'}, {'a': 'John', 'b': 'Fred'}, {'a': 'Fred', 'b': 'John'}, {'a': 'Fred', 'b': 'Fred'}]
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Vì sao cần FOL**: đối tượng, quan hệ, hàm, lượng từ so với logic mệnh đề (S4–S8).
> - **Mô hình và diễn giải**; hạng thức, câu nguyên tử và câu phức (S10–S20).
> - **Dịch câu sang FOL** với ∀ ⇒ và ∃ ∧, thứ tự lượng từ, phép bằng (S21–S35).
> - **UI và EI**; mệnh đề hóa và tính nửa quyết định (S37–S43).
> - **Tìm MGU**, tách biến; kiểm tra xuất hiện (occur check) (S45–S52).
> - **Modus Ponens tổng quát**; **suy diễn tiến và lùi** trên ví dụ tội phạm (S54–S73).
> - **Đổi sang CNF với Skolem hóa** và **chứng minh bằng hợp giải bác bỏ** (S75–S84).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **$\forall$ đi với $\Rightarrow$, $\exists$ đi với $\land$.** Đổi chỗ chúng cho ra các câu quá mạnh hoặc quá yếu (S21–S22).
- **Thứ tự lượng từ quan trọng**: $\forall x \exists y$ ≠ $\exists y \forall x$.
- **UI dùng được nhiều lần; EI chỉ một lần, với một hằng Skolem mới.**
- **Dùng hàm Skolem, không dùng hằng, khi nằm trong phạm vi một $\forall$**: đối tượng chứng nhận có thể phụ thuộc vào các biến với lượng từ với mọi.
- **Đổi tên biến trước khi hợp nhất**; nếu không, một tên biến dùng chung gây ra thất bại giả.
- **Occur check** là điều làm $x = f(x)$ thất bại; nếu không có nó, unification sẽ tạo ra term vô hạn.
- **Entailment FOL là nửa quyết định được**: các thủ tục complete cuối cùng sẽ trả lời "có" với câu được entail nhưng có thể chạy mãi trong trường hợp ngược lại.
- **Forward chaining dừng với Datalog**, không nhất thiết dừng khi có ký hiệu hàm.

## Tóm tắt

- FOL biểu diễn đối tượng, quan hệ và hàm; model có miền và diễn giải; lượng từ $\forall$, $\exists$ và đẳng thức làm nó biểu đạt mạnh hơn nhiều so với logic mệnh đề.
- Mô hình hóa FOL tốt dùng $\forall \Rightarrow$ và $\exists \land$, tên biến khác nhau, và đẳng thức để đếm.
- Suy luận: UI và EI; mệnh đề hóa dùng được (Herbrand) nhưng không thực tế và chỉ nửa quyết định được.
- Unification tìm phép thế tổng quát nhất làm hai biểu thức trùng nhau; Generalized Modus Ponens nâng Modus Ponens lên FOL.
- Forward chaining (hướng dữ liệu, complete với definite clause, dừng với Datalog) và backward chaining (hướng mục tiêu, theo chiều sâu, nền tảng của lập trình logic) làm việc trên definite clause bậc một.
- Resolution cùng chuyển đổi CNF (kể cả Skolem hóa) là phương pháp bác bỏ complete cho FOL.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **first-order logic (FOL)** (logic vị từ bậc nhất) | logic có đối tượng, quan hệ, hàm và lượng từ |
| **constant / predicate / function** (hằng / vị từ / hàm) | gọi tên một đối tượng / phát biểu một quan hệ / ánh xạ các đối tượng tới một đối tượng |
| **term / atomic sentence** (hạng thức / câu nguyên tử) | biểu thức chỉ một đối tượng / một vị từ áp dụng lên các hạng thức |
| **∀ / ∃** | với mọi / tồn tại |
| **interpretation** (diễn giải) | các ký hiệu chỉ tới đối tượng, quan hệ và hàm nào |
| **Universal / Existential Instantiation** (thế lượng từ với mọi / tồn tại) | thay biến ∀ bằng một hạng thức nền bất kỳ / thay biến ∃ bằng một hằng mới |
| **unifier / MGU** (bộ hợp nhất / bộ hợp nhất tổng quát nhất) | phép thế làm hai biểu thức giống nhau / phép thế tổng quát nhất |
| **standardizing apart** (tách biến) | đổi tên biến để hai câu không có biến chung |
| **Generalized Modus Ponens** (Modus Ponens tổng quát) | Modus Ponens có hợp nhất |
| **Skolemization** (Skolem hóa) | thay biến ∃ bằng hằng hoặc hàm mới |

## Câu hỏi ôn tập

1. Nêu hai hạn chế của logic mệnh đề mà FOL khắc phục.
2. Xác định đối tượng, quan hệ và hàm trong "Vua John độc ác cai trị nước Anh năm 1200".
3. $\forall x\; Student(x) \land Smart(x)$ và $\exists x\; Student(x) \Rightarrow Smart(x)$ sai ở đâu khi dùng làm bản dịch?
4. Viết "Ai cũng yêu một người nào đó" và "Có một người được mọi người yêu".
5. Biểu diễn "Richard có ít nhất hai anh em".
6. Universal và Existential Instantiation cho ra gì từ $\forall x\; P(x)$ và $\exists x\; Q(x)$?
7. Vì sao entailment FOL chỉ nửa quyết định được?
8. Tính $UNIFY(Knows(John, x), Knows(y, Mother(y)))$ và $UNIFY(P(x, f(x)), P(f(y), y))$.
9. Phát biểu Generalized Modus Ponens và áp dụng nó cho ví dụ King/Greedy.
10. Chạy forward chaining trên KB tội phạm: mỗi lần lặp thêm những sự kiện nào?
11. Vì sao lượng từ tồn tại trong "Ai yêu mọi con vật thì được một người nào đó yêu" phải thành hàm Skolem chứ không phải hằng?
12. Chứng minh $Criminal(West)$ bằng resolution: kết quả hợp giải đầu tiên là gì?

> [!question]- Đáp án ngắn
> 1. Nó không phát biểu gọn được các luật tổng quát trên nhiều đối tượng (một câu cho mỗi ô) và không có đối tượng hay quan hệ.
> 2. Đối tượng John, nước Anh, 1200; quan hệ "cai trị trong"; tính chất độc ác, là vua. (Không có hàm.)
> 3. Câu đầu nói mọi người đều là sinh viên thông minh; câu sau đúng ngay khi có một đối tượng không phải sinh viên.
> 4. $\forall x \exists y\; Loves(x, y)$; $\exists y \forall x\; Loves(x, y)$.
> 5. $\exists x, y\; Brother(x, Richard) \land Brother(y, Richard) \land \neg(x = y)$.
> 6. UI: $P(g)$ với ground term $g$ bất kỳ, bao nhiêu lần cũng được; EI: $Q(k)$ một lần, $k$ là hằng mới.
> 7. Tìm chứng minh có thể xác nhận câu được entail trong thời gian hữu hạn, nhưng với câu không được entail, tập vô hạn các ground term có thể không bao giờ được duyệt hết (Turing, Church 1936).
> 8. $\{y/John, x/Mother(John)\}$; thất bại do occur check.
> 9. Từ $p_i'$ và $p_1 \land \dots \land p_n \Rightarrow q$ với $SUBST(\theta, p_i') = SUBST(\theta, p_i)$, suy ra $SUBST(\theta, q)$: $King(John)$, $Greedy(y)$, $\theta = \{x/John, y/John\}$ ⊢ $Evil(John)$.
> 10. Lần 1: $Weapon(M_1)$, $Sells(West, M_1, Nono)$, $Hostile(Nono)$; lần 2: $Criminal(West)$; sau đó là điểm bất động.
> 11. Người yêu có thể khác nhau với mỗi $x$; một hằng sẽ khẳng định chỉ một người yêu tất cả những ai yêu mọi con vật.
> 12. $\neg Criminal(West)$ với luật tội phạm cho $\neg American(West) \lor \neg Weapon(y) \lor \neg Sells(West, y, z) \lor \neg Hostile(z)$.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture4-P2-FOL-based Logical Agents (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 8, "First-Order Logic", và Chương 9, "Inference in First-Order Logic". Các ví dụ trên slide (vua John, họ hàng, tội phạm, Curiosity) và pseudocode bám theo các chương này (nhận xét; slide không ghi rõ).

Bài trước: [[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
