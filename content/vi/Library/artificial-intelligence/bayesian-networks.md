---
title: Bài 4.3 — Mạng Bayes (Bayesian Networks)
note_id: artificial-intelligence-bayesian-networks
lang: vi
type: article
order: 43
sources:
  - Lecture4-P3-Bayesian Network (local teaching source) (slides 1–63)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapters 12–13 (slide 63 cites the 3rd edition)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: cd1cc7ae0e05
tags:
  - artificial-intelligence
  - probability
  - bayesian-networks
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture4-P3-Bayesian Network (local teaching source)`. **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, kiểm tra, lời giải mẫu và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại. **Có hai vấn đề về số liệu trên slide** được đánh dấu: CPT của chuông báo động ở slide 13/21 (Mục 3.2) và tích số ở slide 57 (Mục 5.1).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Logic ([[vi/Library/artificial-intelligence/propositional-logic|Bài 4.1]]–[[vi/Library/artificial-intelligence/first-order-logic|4.2]]) làm việc với các sự kiện chỉ đúng hoặc sai. Agent thực tế thì không chắc chắn: chuông báo động có thể reo mà không có trộm, một triệu chứng có thể do nhiều nguyên nhân. **Xác suất** xử lý điều này, nhưng một bảng đầy đủ mọi tổ hợp của n biến có/không cần $2^n$ con số. Một **mạng Bayes (Bayesian network)** lưu cùng thông tin đó một cách gọn: một đồ thị có hướng cho biết biến nào ảnh hưởng trực tiếp tới biến nào, và mỗi nút chỉ giữ một bảng xác suất nhỏ theo các nút cha. Bài này ôn lại xác suất, định nghĩa mạng Bayes và ý nghĩa của nó, chỉ cách trả lời những câu hỏi như "xác suất có trộm là bao nhiêu khi cả hai hàng xóm đều gọi?" (**suy diễn bằng liệt kê** và **khử biến**), và cách xây một mạng từ một câu chuyện nhân quả. Đề thi yêu cầu tính một xác suất đồng thời từ các CPT, trả lời một truy vấn bằng liệt kê, và đếm số tham số.

Logic (Bài 4.1–4.2) chỉ có đúng/sai. Agent thực tế đối mặt với **tính bất định**: cảm biến có nhiễu, nguyên nhân bị ẩn. Đề cương đặt "Bayesian network for uncertain inference" ngay sau giữa kỳ (§5, chuẩn đầu ra G2.3: "biểu diễn một thế giới phức tạp và suy luận bằng logic và xác suất"). Bài giảng gồm (S2): ôn tập ngắn về xác suất, suy luận trong miền bất định (mạng Bayes, suy luận chính xác bằng liệt kê và khử biến), và xây dựng mạng Bayes.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- tính xác suất đồng thời, biên và có điều kiện từ một phân phối đồng thời đầy đủ;
- đọc một mạng Bayes: DAG, CPT, phân tích $P(x_1, \dots, x_n) = \prod_i P(x_i \mid parents(X_i))$;
- trả lời truy vấn bằng liệt kê và giải thích khử biến (variable elimination) tránh lặp công việc thế nào;
- giải thích vì sao suy luận chính xác là tuyến tính với polytree và NP-hard trong trường hợp tổng quát;
- xây dựng mạng từ một câu chuyện nhân quả và đếm số tham số CPT so với phân phối đồng thời đầy đủ.

**Lộ trình.**

1. Ôn nhanh về xác suất (§1).
2. Mạng Bayes: cấu trúc, CPT, ngữ nghĩa (§2).
3. Suy diễn chính xác: liệt kê, khử biến, độ phức tạp (§3).
4. Xây dựng mạng Bayes (§4).
5. Tình huống mẫu: chẩn đoán hỏa hoạn (§5).
6. Mạng Bayes và phân phối đồng thời đầy đủ (§6).
7. Tóm tắt về độc lập (§7).
8. Code Python (§8, bổ sung).

**Trước khi bắt đầu:** xác suất cơ bản: $P(A \land B)$, xác suất có điều kiện $P(A \mid B) = P(A \land B) / P(B)$, quy tắc nhân và quy tắc Bayes.

## 1. Ôn tập ngắn về xác suất

Cho $X = (X_1, \dots, X_n)$ là các biến ngẫu nhiên, chia thành hai tập $A$ và $B$ (S4):

$$
P(X) = P(X_1, \dots, X_n), \qquad P(A) = \sum_b P(A, B = b), \qquad P(A \mid B = b) \propto P(A, B = b)
$$

(phân phối đồng thời, phân phối biên, phân phối có điều kiện).

**Ví dụ** (S5): nắng $S$ và mưa $R$, cả hai thuộc $\{0, 1\}$.

| $s$ | $r$ | $P(S = s, R = r)$ |
| --- | --- | --- |
| 0 | 0 | 0.20 |
| 0 | 1 | 0.08 |
| 1 | 0 | 0.70 |
| 1 | 1 | 0.02 |

Biên (cộng gộp các dòng): $P(S = 0) = 0.28$, $P(S = 1) = 0.72$. Có điều kiện (chọn các dòng có $R = 1$, rồi chuẩn hóa): $P(S = 0 \mid R = 1) = 0.08 / 0.10 = 0.8$, $P(S = 1 \mid R = 1) = 0.2$.

**Suy luận xác suất** xác định phân phối của các biến chưa quan sát từ thông tin đã biết (S6). Với các biến $(S, R, T, A)$ và quan sát $T = 1, A = 1$, truy vấn là $P(R \mid T = 1, A = 1)$ — **biến truy vấn** $R$, **điều kiện** (bằng chứng) $T = 1, A = 1$, và biến ẩn $S$ được lấy tổng biên (marginalize).

**Phân phối xác suất đồng thời đầy đủ (FJPD)** (S7–S8): xác suất của mọi thế giới khả dĩ. Ví dụ nha sĩ:

| | toothache, catch | toothache, ¬catch | ¬toothache, catch | ¬toothache, ¬catch |
| --- | --- | --- | --- | --- |
| cavity | 0.108 | 0.012 | 0.072 | 0.008 |
| ¬cavity | 0.016 | 0.064 | 0.144 | 0.576 |

- $P(Toothache) = \langle 0.2, 0.8 \rangle$ (tổng các cột có toothache: $0.108 + 0.012 + 0.016 + 0.064 = 0.2$);
- $P(\neg cavity \mid toothache) = \dfrac{0.016 + 0.064}{0.108 + 0.012 + 0.016 + 0.064} = \dfrac{0.08}{0.2} = 0.4$;
- $P(cavity \lor toothache) = 0.108 + 0.012 + 0.072 + 0.008 + 0.016 + 0.064 = 0.28$.

Mọi câu hỏi đều trả lời được từ FJPD, vì mọi biến cố đều là tổng của các điểm mẫu. Nhưng FJPD tăng **theo hàm mũ** với số biến, và gán xác suất cho cả một thế giới khả dĩ là không tự nhiên. **Tính độc lập (có điều kiện)** giúp giảm rất nhiều số xác suất cần có (S8).

> [!question]- Tự kiểm tra — xác suất
> - Mưa R với P(R) = 0,2; cỏ ướt W với P(W | R) = 0,9 và P(W | ¬R) = 0,1. P(W) và P(R | W) bằng bao nhiêu? *P(W) = 0,2 × 0,9 + 0,8 × 0,1 = 0,26; P(R | W) = 0,18 / 0,26 ≈ 0,69 (quy tắc Bayes).*
> - Vì sao phân phối đồng thời đầy đủ không thực tế? *Nó cần $2^n - 1$ con số cho n biến Boolean (S4–S8).*

## 2. Mạng Bayes

### 2.1 Cấu trúc

Một **mạng Bayes (Bayesian network)** (còn gọi là belief network, probabilistic network, causal network, knowledge map) biểu diễn về cơ bản mọi FJPD, thường rất gọn (S10). Slide 10 cho thấy một phần của **Hepar-BN**, mạng chẩn đoán các rối loạn gan.

- Nó là một **đồ thị có hướng không chu trình (DAG)**; mỗi node $X_i$ là một biến ngẫu nhiên gắn với $P(X_i \mid X_{Parent(i)})$, định lượng ảnh hưởng của các node cha lên nó (S11).
- Một cạnh $X \to Y$ khiến $X$ là cha của $Y$. Trong ví dụ ở slide 11, $X$ và $Y$ là cha của $Z$, $Y$ là cha của $P$, không có phụ thuộc trực tiếp giữa $Z$ và $P$, và không có chu trình.
- Cấu trúc mạng mã hóa **tính độc lập có điều kiện**: $X \to Y$ nghĩa là $X$ ảnh hưởng trực tiếp đến $Y$, nên nguyên nhân nên là cha của kết quả; chuyên gia miền quyết định có những ảnh hưởng trực tiếp nào (S12). Trong mạng nha sĩ, *Weather* độc lập với ba biến còn lại, và *Toothache* với *Catch* độc lập có điều kiện khi biết *Cavity* (S12).

**Mạng trộm** (S13): *Burglary* (trộm) và *Earthquake* (động đất) ảnh hưởng trực tiếp đến việc *Alarm* (chuông báo động) reo; việc *JohnCalls* và *MaryCalls* (John, Mary gọi điện) chỉ phụ thuộc vào chuông. Vì vậy mạng giả định John và Mary không trực tiếp nhận biết vụ trộm, không để ý các trận động đất nhỏ, và không bàn với nhau trước khi gọi.

```mermaid
flowchart TD
  B[Burglary] --> A[Alarm]
  E[Earthquake] --> A
  A --> J[JohnCalls]
  A --> M[MaryCalls]
```

### 2.2 Bảng xác suất có điều kiện (CPT)

Với biến rời rạc, mỗi node có một **bảng xác suất có điều kiện (CPT)**: mỗi dòng ứng với một **trường hợp điều kiện** (tổ hợp giá trị của các cha), và mỗi dòng có tổng bằng 1 (S14). Một biến Boolean có $k$ cha Boolean cần $2^k$ xác suất độc lập — mỗi dòng chỉ cần $P(X = true)$, vì $P(X = false) = 1 - p$ (S14).

Các con số trong CPT tóm tắt một tập có thể vô hạn các tình huống (S15): ví dụ $P(\neg Alarm \mid Burglary, Earthquake) = 0.3$ bao gồm độ ẩm, mất điện, pin hết, một con chuột chết kẹt bên trong…; $P(\neg JohnCalls \mid Alarm) = 0.1$ và $P(\neg MaryCalls \mid Alarm) = 0.3$ bao gồm việc đi nghỉ, lơ đễnh, trực thăng bay ngang…

### 2.3 Ngữ nghĩa

Phân phối đồng thời là tích của các phân phối điều kiện cục bộ (S18):

$$
P(X_1 = x_1, \dots, X_n = x_n) = \prod_{i=1}^{n} P(x_i \mid x_{Parent(i)})
$$

trong đó $x_{Parent(i)}$ là phép gán cho các cha của $X_i$ (có thể không có). Mọi thừa số đều **chuẩn hóa cục bộ**: $\sum_{x_i} P(x_i \mid x_{Parent(i)}) = 1$ với mỗi phép gán của cha (S18).

Hai tính chất nhất quán:

- **Mạng con** (S19): lấy tổng biên một **node lá** cho ra mạng không có node đó và giữ nguyên các CPT, ví dụ $P(b, e) = \sum_a P(b, e, a) = P(b)P(e)\sum_a P(a \mid b, e) = P(b)P(e)$.
- **Phân phối điều kiện cục bộ chính là phân phối điều kiện thật** (S20): thừa số $P(d \mid a, b)$ lưu tại node $D$ bằng xác suất có điều kiện $P(D = d \mid A = a, B = b)$ tính từ phân phối đồng thời.

### 2.4 Bài tập: Quiz 01–02 về mô hình hóa (S16–S17)

**Quiz 01 — Snuffles** (S16): hai tình trạng, nghẹt xoang (S) và cúm (F); nghẹt xoang do dị ứng (A) hoặc cúm gây ra; triệu chứng đau đầu (H), sổ mũi (R), sốt (V). Sổ mũi và đau đầu chỉ do nghẹt xoang trực tiếp gây ra; sốt chỉ do cúm. Mạng nào trong bốn mạng ở slide 16 là tốt nhất?

**Quiz 02 — Thành phố mưa** (S17): mỗi sáng Kim nhìn trời. Nếu trời nhiều mây (C), cô mang ô (U) 80% số lần, ngược lại 10%. Sáng nhiều mây thì chiều mưa (R) với xác suất 0.7, sáng quang đãng thì 0.3. 60% số buổi sáng nhiều mây. Trên đường về cô có thể bị ướt (W): mưa và có ô 0.2, mưa và không ô 1.0, không mưa 0.1 bất kể có ô hay không. Hãy xây dựng mạng.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> **Quiz 01.** Mạng **(ii)**: $A \to S \leftarrow F$, $S \to R$, $S \to H$, $F \to V$. (i) vẽ $S \to F$, nhưng cúm gây nghẹt xoang chứ không ngược lại; (iii) cho Sổ mũi là con trực tiếp của Dị ứng, trong khi dị ứng chỉ gây sổ mũi thông qua nghẹt xoang; (iv) thiếu $F \to S$, nên cúm không thể gây nghẹt xoang.
>
> **Quiz 02.** $C \to U$, $C \to R$, $U \to W$, $R \to W$, với $P(c) = 0.6$; $P(u \mid c) = 0.8$, $P(u \mid \neg c) = 0.1$; $P(r \mid c) = 0.7$, $P(r \mid \neg c) = 0.3$; $P(w \mid r, u) = 0.2$, $P(w \mid r, \neg u) = 1.0$, $P(w \mid \neg r, u) = P(w \mid \neg r, \neg u) = 0.1$. (Tính thêm với mạng này: $P(w) \approx 0.308$ và $P(r \mid w) \approx 0.850$.)

> [!question]- Tự kiểm tra — mạng
> - Viết phân phối đồng thời của một mạng Bayes. *$P(x_1, \dots, x_n) = \prod_i P(x_i \mid parents(X_i))$ (S18–S20).*
> - Một nút Boolean có k cha Boolean cần bao nhiêu con số? *$2^k$ (một xác suất mỗi dòng; mỗi dòng có tổng bằng 1) (S14–S15).*
> - Trong mạng báo trộm, JohnCalls và MaryCalls có độc lập không? *Nói chung là không, nhưng chúng độc lập khi biết Alarm (S18–S20).*

## 3. Suy luận chính xác

### 3.1 Tính toán với phép phân tích

**Ví dụ mạng trộm** (S21): xác suất chuông đã reo, không có trộm cũng không có động đất, và cả John lẫn Mary đều gọi:

$$
P(j, m, a, \neg b, \neg e) = P(j \mid a)\, P(m \mid a)\, P(a \mid \neg b, \neg e)\, P(\neg b)\, P(\neg e) = 0.90 \times 0.70 \times 0.01 \times 0.999 \times 0.998 = 0.00628
$$

**Cỏ ướt** (S22–S23): $P(R) = 0.2$; *Sprinkler* (vòi tưới) phụ thuộc *Rain* (mưa): $P(s \mid r) = 0.01$, $P(s \mid \neg r) = 0.4$; *Grass wet* (cỏ ướt) phụ thuộc cả hai: $P(g \mid s, r) = 0.99$, $P(g \mid s, \neg r) = 0.9$, $P(g \mid \neg s, r) = 0.8$, $P(g \mid \neg s, \neg r) = 0$. Xác suất trời mưa khi biết cỏ ướt:

$$
P(r \mid g) = \frac{\sum_s P(g, s, r)}{\sum_{s, r} P(g, s, r)} = \frac{0.00198 + 0.1584}{0.00198 + 0.288 + 0.1584 + 0} = \frac{891}{2491} \approx 35.77\%
$$

với ví dụ $P(g, s, r) = P(g \mid s, r) P(s \mid r) P(r) = 0.99 \times 0.01 \times 0.2 = 0.00198$ và $P(g, s, \neg r) = 0.9 \times 0.4 \times 0.8 = 0.288$ (S23).

### 3.2 Suy luận bằng liệt kê (inference by enumeration)

Ký hiệu (S24): biến truy vấn $X$, bằng chứng $\mathbf{E} = \mathbf{e}$, biến ẩn $\mathbf{Y}$:

$$
P(X \mid \mathbf{e}) = \alpha\, P(X, \mathbf{e}) = \alpha \sum_{\mathbf{y}} P(X, \mathbf{e}, \mathbf{y})
$$

trong đó $\alpha$ là hằng số chuẩn hóa.

**Ví dụ** (S25–S26): $P(Burglary \mid JohnCalls = true, MaryCalls = true)$; các biến ẩn là *Earthquake* và *Alarm*:

$$
P(b \mid j, m) = \alpha \sum_e \sum_a P(b)\, P(e)\, P(a \mid b, e)\, P(j \mid a)\, P(m \mid a)
= \alpha\, P(b) \sum_e P(e) \sum_a P(a \mid b, e)\, P(j \mid a)\, P(m \mid a)
$$

Lấy tổng một cách ngây thơ tốn $O(n 2^n)$ với $n$ biến Boolean (S25). Đưa các thừa số hằng ra ngoài tổng (dạng thứ hai) cho phép đánh giá từ trên xuống qua một cây biểu thức, nhân dọc các đường đi và cộng tại các nút "+" (S26).

```text
function ENUMERATION-ASK(X, e, bn) returns a distribution over X
  inputs: X, the query variable, e, observed values for variables E
          bn, a Bayes net with variables vars
  Q(X) ← a distribution over X, initially empty
  for each value xi of X do
    Q(xi) ← ENUMERATE-ALL(vars, e_xi) where e_xi is e extended with X = xi
  return NORMALIZE(Q(X))

function ENUMERATE-ALL(vars, e) returns a real number
  if EMPTY?(vars) then return 1.0
  V ← FIRST(vars)
  if V is an evidence variable with value v in e
    then return P(v | parents(V)) × ENUMERATE-ALL(REST(vars), e)
    else return Σ_v P(v | parents(V)) × ENUMERATE-ALL(REST(vars), e_v)
         where e_v is e extended with V = v
```

(S27) **Độ phức tạp** (S28): bộ nhớ tuyến tính theo số biến (không bao giờ xây dựng FJPD); thời gian $O(2^n)$ với $n$ biến Boolean không phải bằng chứng — tốt hơn $O(n 2^n)$ nhưng vẫn tệ, vì các biểu thức con lặp lại: $P(j \mid a)P(m \mid a)$ và $P(j \mid \neg a)P(m \mid \neg a)$ được tính một lần cho mỗi giá trị của $e$.

> [!warning] Bổ sung — CPT của chuông báo động ở slide 13 và 21
> Slide in $P(a \mid B, E) = 0.70, 0.01, 0.70, 0.01$ cho $(b, e), (b, \neg e), (\neg b, e), (\neg b, \neg e)$, và tích $0.00628$ ở slide 21 dùng nhất quán $P(a \mid \neg b, \neg e) = 0.01$. Với bảng này, chuông **hoàn toàn không phụ thuộc vào trộm**: $P(a \mid b, e) = P(a \mid \neg b, e)$ và $P(a \mid b, \neg e) = P(a \mid \neg b, \neg e)$. Hệ quả là $P(b \mid j, m) = P(b) = 0.001$ — cuộc gọi không cho biết gì về vụ trộm. Hình trong giáo trình có $0.95, 0.94, 0.29, 0.001$, với các giá trị đó $P(j, m, a, \neg b, \neg e) = 0.000628$ và $P(b \mid j, m) \approx 0.284$. Cả hai kết quả đều được tính bằng code ở Mục 8. Hãy dùng số liệu đề thi cho; phương pháp là như nhau.

### 3.3 Khử biến (variable elimination)

**Ý tưởng** (S29): quy hoạch động — đánh giá biểu thức từ phải sang trái (từ dưới lên), lưu các kết quả trung gian (**factor**), và chỉ lấy tổng theo mỗi biến ở những phần biểu thức phụ thuộc vào biến đó.

```text
function ELIMINATION-ASK(X, e, bn) returns a distribution over X
  inputs: X, the query variable; e, observed values for variables E
          bn, a Bayesian network with variables vars
  factors ← [ ]
  for each V in ORDER(vars) do
    factors ← [MAKE-FACTOR(V, e) | factors]
    if V is a hidden variable then factors ← SUM-OUT(V, factors)
  return NORMALIZE(POINTWISE-PRODUCT(factors))
```

(S29) Với truy vấn mạng trộm (S30–S31):

$$
P(B \mid j, m) = \alpha\, \underbrace{P(B)}_{f_1(B)} \sum_e \underbrace{P(e)}_{f_2(E)} \sum_a \underbrace{P(a \mid B, e)}_{f_3(A, B, E)}\, \underbrace{P(j \mid a)}_{f_4(A)}\, \underbrace{P(m \mid a)}_{f_5(A)}
$$

với $f_4(A) = \langle P(j \mid a), P(j \mid \neg a) \rangle = \langle 0.90, 0.05 \rangle$, $f_5(A) = \langle 0.70, 0.01 \rangle$, và $f_3$ là một bảng $2 \times 2 \times 2$. Sau đó:

1. Lấy tổng theo $A$: $f_6(B, E) = \sum_a f_3(a, B, E) \times f_4(a) \times f_5(a) = f_3(a, B, E) f_4(a) f_5(a) + f_3(\neg a, B, E) f_4(\neg a) f_5(\neg a)$, còn lại $\alpha f_1(B) \times \sum_e f_2(E) \times f_6(B, E)$.
2. Lấy tổng theo $E$: $f_7(B) = f_2(e) \times f_6(B, e) + f_2(\neg e) \times f_6(B, \neg e)$.
3. $P(B \mid j, m) = \alpha f_1(B) \times f_7(B)$: tích từng điểm và chuẩn hóa (S31).

**Các phép toán** (S32–S33):

- **Tích từng điểm (pointwise product)** của $f_1$ và $f_2$: một factor trên **hợp** các biến của chúng, mỗi phần tử là tích của các phần tử tương ứng. Với $Y_1..Y_k$ dùng chung, $f(X_1..X_j, Y_1..Y_k, Z_1..Z_l) = f_1(X_1..X_j, Y_1..Y_k) \times f_2(Y_1..Y_k, Z_1..Z_l)$; với biến nhị phân, $f_1, f_2$ có $2^{j+k}$ và $2^{k+l}$ phần tử còn tích có $2^{j+k+l}$.
- **Lấy tổng theo (sum out)** một biến là cộng các bảng con có được khi cố định biến đó ở từng giá trị: $f(B, C) = \sum_a f_3(A, B, C) = f_3(a, B, C) + f_3(\neg a, B, C)$. Các factor không phụ thuộc vào biến đó được đưa ra ngoài tổng: $\sum_e f_2(E) f_3(A, B, E) f_4(A) f_5(A) = f_4(A) f_5(A) \sum_e f_2(E) f_3(A, B, E)$.

**Thứ tự** (S34): mọi thứ tự khử đều cho kết quả đúng, nhưng thứ tự khác nhau tạo ra các factor trung gian khác nhau (khử $E$ trước $A$ cũng hợp lệ). Heuristic: **mọi biến không phải tổ tiên của biến truy vấn hay biến bằng chứng đều không liên quan** và có thể bỏ đi.

**Ví dụ** (S35): chuỗi $A \to B \to C$ và $B \to D$, với $P(a) = 0.5$; $P(b \mid a) = 0.5$, $P(b \mid \neg a) = 0$; $P(c \mid b) = 0.5$, $P(c \mid \neg b) = 0$; $P(d \mid b) = 0.5$, $P(d \mid \neg b) = 0$. Tính $P(B \mid \neg c)$: $D$ không liên quan; $P(B \mid \neg c) = \alpha\, P(\neg c \mid B) \sum_a P(B \mid a) P(a)$. Lấy tổng theo $A$: $f_4(B) = \sum_a P(B \mid a)P(a)$; kết hợp $f_5(B, \neg c) = f_1(B) \times f_4(B)$; chuẩn hóa: $P(b \mid \neg c) = f_5(b, \neg c) / (f_5(b, \neg c) + f_5(\neg b, \neg c))$.

> [!example] Bổ sung — hoàn thành ví dụ ở slide 35
> $f_4(b) = 0.5 \times 0.5 + 0 \times 0.5 = 0.25$, $f_4(\neg b) = 0.75$. $f_1(b) = P(\neg c \mid b) = 0.5$, $f_1(\neg b) = P(\neg c \mid \neg b) = 1$. Vậy $f_5(b) = 0.125$, $f_5(\neg b) = 0.75$, và $P(b \mid \neg c) = 0.125 / 0.875 = 1/7 \approx 0.143$.

### 3.4 Độ phức tạp của suy luận chính xác

(S36–S37) Nó phụ thuộc mạnh vào cấu trúc mạng:

- **Mạng liên thông đơn (polytree)** — có nhiều nhất một đường đi vô hướng giữa hai node bất kỳ: thời gian và bộ nhớ **tuyến tính** theo kích thước mạng (số phần tử CPT); tuyến tính theo số node nếu số cha bị chặn.
- **Mạng đa liên thông**: thời gian và bộ nhớ hàm mũ trong trường hợp xấu nhất, ngay cả khi số cha bị chặn. Suy luận trong mạng Bayes là **NP-hard**.

### 3.5 Bài tập: Quiz 02 — suy luận (S38–S39)

Mùi lưu huỳnh (S) có thể do trứng thối (E) hoặc do Ngày tận thế Maya (M), vốn cũng làm đại dương sôi (B). CPT: $P(+e) = 0.4$; $P(+m) = 0.1$; $P(+s \mid E, M)$: $(+e, +m)$ 1.0, $(+e, -m)$ 0.8, $(-e, +m)$ 0.3, $(-e, -m)$ 0.1; $P(+b \mid +m) = 1.0$, $P(+b \mid -m) = 0.1$. Tìm: phép phân tích phân phối đồng thời; $P(+e, +s, -m, +b)$; $P(+b)$; $P(+m \mid +b)$; $P(+e \mid +m)$; $P(+m \mid +s, +b, +e)$.

> [!example]- Bổ sung — lời giải mẫu (mở ra sau khi đã tự làm)
> - $P(E, S, M, B) = P(E)\, P(M)\, P(S \mid E, M)\, P(B \mid M)$.
> - $P(+e, +s, -m, +b) = 0.4 \times 0.9 \times 0.8 \times 0.1 = 0.0288$.
> - $P(+b) = P(+b \mid +m)P(+m) + P(+b \mid -m)P(-m) = 1.0 \times 0.1 + 0.1 \times 0.9 = 0.19$.
> - $P(+m \mid +b) = 0.1 / 0.19 \approx 0.526$.
> - $P(+e \mid +m) = P(+e) = 0.4$ — $E$ và $M$ độc lập (không có đường nối nào giữa chúng ngoài qua node con chung $S$, vốn chưa được quan sát).
> - $P(+m \mid +s, +b, +e) = \dfrac{0.1 \times 1.0 \times 1.0}{0.1 \times 1.0 \times 1.0 + 0.9 \times 0.8 \times 0.1} = \dfrac{0.1}{0.172} \approx 0.581$ (thừa số $P(+e)$ triệt tiêu).
>
> Mọi giá trị đều được tính bằng liệt kê ở Mục 8.

> [!question]- Tự kiểm tra — suy diễn
> - Suy diễn bằng liệt kê tính gì, và α là gì? *Lấy tổng xác suất đồng thời theo các biến ẩn cho mỗi giá trị của truy vấn, rồi chuẩn hóa: α làm các giá trị cộng lại bằng 1 (S24–S28).*
> - Khử biến cải tiến liệt kê thế nào? *Nó lưu kết quả trung gian dưới dạng các nhân tử và lấy tổng theo từng biến một lần, tránh tính lặp; đáp án vẫn như cũ (S29–S35).*
> - Khi nào suy diễn chính xác dễ? *Với polytree (giữa hai nút bất kỳ có nhiều nhất một đường đi) thì tuyến tính; nói chung là NP-khó (S36–S37).*

## 4. Xây dựng mạng Bayes

### 4.1 Các kịch bản học

(S41) Theo bài hướng dẫn của Heckerman (được trích trên slide):

| Cấu trúc | Biến | Cần làm |
| --- | --- | --- |
| đã biết | quan sát được hết | chỉ ước lượng các phần tử CPT |
| đã biết | một số bị ẩn | gradient descent (leo đồi tham lam) trên một hàm tiêu chí |
| chưa biết | quan sát được hết | tìm kiếm trong không gian mô hình để dựng lại cấu trúc |
| chưa biết | đều bị ẩn | chưa có thuật toán tốt nào |

### 4.2 Xây dựng từ tính độc lập có điều kiện

**Quy tắc chuỗi (chain rule)** đúng với mọi tập biến (S42):

$$
P(x_1, \dots, x_n) = \prod_{i=1}^{n} P(x_i \mid x_{i-1}, \dots, x_1)
$$

Một mạng Bayes khẳng định rằng với mọi $X_i$, $P(X_i \mid X_{i-1}, \dots, X_1) = P(X_i \mid X_{Parent(i)})$ với $Parent(i) \subseteq \{X_{i-1}, \dots, X_1\}$: mỗi node độc lập có điều kiện với các node đứng trước khác, khi biết các cha của nó (S42–S43).

**Quy trình** (S43):

1. **Node:** chọn các biến và một thứ tự $X_1, \dots, X_n$. Thứ tự nào cũng được, nhưng mạng sẽ gọn hơn nếu **nguyên nhân đứng trước kết quả**.
2. **Cạnh:** với $i = 1..n$, chọn từ $X_1..X_{i-1}$ một tập cha **tối thiểu** thỏa đẳng thức trên, và thêm cạnh từ mỗi cha đến $X_i$.
3. **CPT:** viết $P(X_i \mid X_{Parent(i)})$.

Theo trực giác, cha của $X_i$ là các node đứng trước có ảnh hưởng **trực tiếp** đến nó (S44): *MaryCalls* chịu ảnh hưởng của *Burglary* và *Earthquake* chỉ qua *Alarm*, và khi đã biết chuông, việc John gọi không cho biết thêm gì, nên $P(MaryCalls \mid JohnCalls, Alarm, Earthquake, Burglary) = P(MaryCalls \mid Alarm)$ và *Alarm* là cha duy nhất của nó.

Tính chất (S45): kết quả **không có chu trình** (mỗi node chỉ nối với node đứng trước), **không có xác suất dư thừa**, vì vậy không thể mâu thuẫn — chuyên gia miền không thể xây dựng một mạng vi phạm các tiên đề xác suất.

## 5. Tình huống: chẩn đoán hỏa hoạn

(S46–S58) Chẩn đoán có cháy trong tòa nhà từ các báo cáo có nhiễu rằng mọi người đang rời đi. Biến (S47): *Tampering* (T, chuông bị can thiệp), *Fire* (F, cháy), *Alarm* (A, chuông báo), *Smoke* (S, khói), *Leaving* (L, mọi người rời đi), *Report* (R, cảm biến báo cáo). Thứ tự theo chuỗi nhân quả: F, T, A, S, L, R (S48). Bắt đầu từ quy tắc chuỗi

$$
P(F, T, A, S, L, R) = P(F)\, P(T \mid F)\, P(A \mid F, T)\, P(S \mid F, T, A)\, P(L \mid F, T, A, S)\, P(R \mid F, T, A, S, L)
$$

rồi rút gọn bằng tri thức miền (S49–S53): can thiệp độc lập với cháy, $P(T \mid F) = P(T)$; chuông phụ thuộc cả cháy lẫn can thiệp; khói chỉ phụ thuộc cháy, $P(S \mid F)$; rời đi chỉ phụ thuộc chuông, $P(L \mid A)$; báo cáo chỉ phụ thuộc rời đi, $P(R \mid L)$. Kết quả (S54):

$$
P(F, T, A, S, L, R) = P(F)\, P(T)\, P(A \mid F, T)\, P(S \mid F)\, P(L \mid A)\, P(R \mid L)
$$

```mermaid
flowchart TD
  T[Tampering] --> A[Alarm]
  F[Fire] --> A
  F --> S[Smoke]
  A --> L[Leaving]
  L --> R[Report]
```

**CPT** (S56): $P(t) = 0.02$; $P(f) = 0.01$; $P(a \mid T, F)$: $(t, f)$ 0.5, $(t, \neg f)$ 0.85, $(\neg t, f)$ 0.99, $(\neg t, \neg f)$ 0.0001; $P(s \mid f) = 0.9$, $P(s \mid \neg f) = 0.01$; $P(l \mid a) = 0.88$, $P(l \mid \neg a) = 0.001$; $P(r \mid l) = 0.75$, $P(r \mid \neg l) = 0.01$.

**Số tham số** (S55, S58): một cho mỗi *Fire* và *Tampering*, bốn cho *Alarm* (mỗi tổ hợp cha một số), hai cho mỗi *Smoke*, *Leaving*, *Report*: $1 + 1 + 4 + 2 + 2 + 2 = 12$, so với $2^6 - 1 = 63$ của FJPD.

### 5.1 Một xác suất đồng thời

(S57) $P(t, \neg f, a, \neg s, l, r) = P(t) \times P(\neg f) \times P(a \mid t, \neg f) \times P(\neg s \mid \neg f) \times P(l \mid a) \times P(r \mid l) = 0.02 \times 0.99 \times 0.85 \times 0.99 \times 0.88 \times 0.75$.

> [!warning] Bổ sung — giá trị ở slide 57
> Slide ghi kết quả là $0.126$. Tích số là $0.02 \times 0.99 = 0.0198$; $\times 0.85 = 0.01683$; $\times 0.99 = 0.016662$; $\times 0.88 = 0.014662$; $\times 0.75 \approx$ **0.0110**. Các thừa số trên slide là đúng; chỉ con số cuối cùng sai khoảng 11 lần.

> [!example] Bổ sung — chẩn đoán từ một báo cáo
> Liệt kê trên mạng (Mục 8): $P(fire \mid report) \approx 0.231$ và $P(tampering \mid report) \approx 0.399$, tăng từ xác suất tiên nghiệm 0.01 và 0.02. Một báo cáo mọi người rời đi khiến khả năng chuông bị can thiệp cao hơn khả năng cháy, vì can thiệp phổ biến hơn về tiên nghiệm và làm chuông reo với xác suất 0.85.

## 6. Mạng Bayes so với phân phối đồng thời đầy đủ

- Một biến Boolean có $k$ cha Boolean có $2^k$ dòng; nếu mọi biến có tối đa $k$ cha, mạng cần $n 2^k$ con số — **tuyến tính theo $n$**, so với $O(2^n)$ của FJPD (S59).
- Ví dụ: 30 biến Boolean, mỗi biến 5 cha, cần $30 \times 2^5 = 960$ xác suất, so với $2^{30}$ (hơn một tỷ) của FJPD (S59).
- Hepar-BN (khoảng 60 node, tối đa 4 cha): khoảng $60 \times 2^4 = 960 = 15 \times 2^6$ xác suất thay vì $2^{60}$ (S60; Onisko, Druzdzel và Wasyluk, 1999).
- Nếu mạng (gần như) liên thông đầy đủ, $k \approx n$, thì tiết kiệm không đáng kể: mạng Bayes có lợi trong các miền **thưa** (có cấu trúc cục bộ), nơi mỗi thành phần chỉ tương tác với ít thành phần khác; nếu không thì cần các giả định đơn giản hóa (S61).
- **CPT lấy từ đâu?** (S62) Từ chuyên gia (mất công, tốn kém, không phải lúc nào cũng tin cậy) hoặc từ dữ liệu bằng học máy — có thuật toán học cả cấu trúc lẫn con số, dù có thể khó có đủ dữ liệu; nhưng thường vẫn tốt hơn việc xác định FJPD.

## 7. Tính độc lập trong nháy mắt

> [!tip] Bổ sung — đọc tính độc lập từ các mẫu ba node
> | Mẫu | Ví dụ | $X$ và $Z$ có độc lập không? |
> | --- | --- | --- |
> | chuỗi $X \to Y \to Z$ | Burglary → Alarm → JohnCalls | phụ thuộc; độc lập **khi biết** $Y$ |
> | nguyên nhân chung $X \leftarrow Y \to Z$ | JohnCalls ← Alarm → MaryCalls | phụ thuộc; độc lập **khi biết** $Y$ |
> | kết quả chung $X \to Y \leftarrow Z$ | Eggs → Sulfur ← Mayan | **độc lập**; phụ thuộc khi biết $Y$ ("explaining away") |
>
> Dòng cuối giải thích Quiz 02: $P(+e \mid +m) = P(+e)$, nhưng khi đã quan sát mùi lưu huỳnh, biết thêm về $M$ làm thay đổi niềm tin về $E$.

## 8. Bổ sung — suy luận chính xác bằng liệt kê trong Python

```python
from itertools import product


class BayesNet:
    """Boolean Bayesian network: nodes in topological order, CPT[node][parent values] = P(node = True)."""

    def __init__(self, nodes):
        self.nodes = nodes  # list of (name, parents, cpt)

    def p(self, name, value, event):
        _, parents, cpt = next(n for n in self.nodes if n[0] == name)
        pt = cpt[tuple(event[q] for q in parents)]
        return pt if value else 1 - pt

    def joint(self, event):
        """P(x1, ..., xn) = product of P(xi | parents(Xi)) (slide 18)."""
        result = 1.0
        for name, _, _ in self.nodes:
            result *= self.p(name, event[name], event)
        return result

    def enumeration_ask(self, x, evidence):
        """ENUMERATION-ASK (slide 27): P(X = True | e) by summing out the hidden variables."""
        hidden = [n for n, _, _ in self.nodes if n != x and n not in evidence]
        q = {}
        for xv in (True, False):
            q[xv] = sum(self.joint({**evidence, x: xv, **dict(zip(hidden, values))})
                        for values in product((True, False), repeat=len(hidden)))
        return q[True] / (q[True] + q[False])


# Burglary network with the CPTs printed on slides 13 and 21.
burglary = BayesNet([("B", [], {(): 0.001}), ("E", [], {(): 0.002}),
                     ("A", ["B", "E"], {(True, True): 0.70, (True, False): 0.01, (False, True): 0.70, (False, False): 0.01}),
                     ("J", ["A"], {(True,): 0.90, (False,): 0.05}), ("M", ["A"], {(True,): 0.70, (False,): 0.01})])
print(f"P(j, m, a, ~b, ~e) = {burglary.joint({'J': True, 'M': True, 'A': True, 'B': False, 'E': False}):.5f}")
print(f"P(b | j, m) = {burglary.enumeration_ask('B', {'J': True, 'M': True}):.4f}")
# The textbook's alarm CPT (0.95, 0.94, 0.29, 0.001) for comparison.
textbook = BayesNet(burglary.nodes[:2] + [("A", ["B", "E"], {(True, True): 0.95, (True, False): 0.94,
                                                            (False, True): 0.29, (False, False): 0.001})]
                    + burglary.nodes[3:])
print(f"textbook CPT: P(b | j, m) = {textbook.enumeration_ask('B', {'J': True, 'M': True}):.4f}")

# Wet grass (slides 22-23).
grass = BayesNet([("R", [], {(): 0.2}), ("S", ["R"], {(True,): 0.01, (False,): 0.4}),
                  ("G", ["S", "R"], {(True, True): 0.99, (True, False): 0.9, (False, True): 0.8, (False, False): 0.0})])
print(f"P(r | g) = {grass.enumeration_ask('R', {'G': True}):.4f}")

# Slide 35: A -> B -> C, B -> D.
chain = BayesNet([("A", [], {(): 0.5}), ("B", ["A"], {(True,): 0.5, (False,): 0.0}),
                  ("C", ["B"], {(True,): 0.5, (False,): 0.0}), ("D", ["B"], {(True,): 0.5, (False,): 0.0})])
print(f"P(b | ~c) = {chain.enumeration_ask('B', {'C': False}):.4f}")

# Quiz 02 (slides 38-39): rotten eggs, Mayan apocalypse, sulfur, boiling oceans.
mayan = BayesNet([("E", [], {(): 0.4}), ("M", [], {(): 0.1}),
                  ("S", ["E", "M"], {(True, True): 1.0, (True, False): 0.8, (False, True): 0.3, (False, False): 0.1}),
                  ("B", ["M"], {(True,): 1.0, (False,): 0.1})])
print(f"P(+e, +s, -m, +b) = {mayan.joint({'E': True, 'S': True, 'M': False, 'B': True}):.4f}")
p_b = sum(mayan.joint({'E': e, 'S': s, 'M': m, 'B': True}) for e, s, m in product((True, False), repeat=3))
print(f"P(+b) = {p_b:.4f}")
print(f"P(+m | +b) = {mayan.enumeration_ask('M', {'B': True}):.4f}")
print(f"P(+e | +m) = {mayan.enumeration_ask('E', {'M': True}):.4f}")
print(f"P(+m | +s, +b, +e) = {mayan.enumeration_ask('M', {'S': True, 'B': True, 'E': True}):.4f}")

# Fire diagnosis (slides 46-58).
fire = BayesNet([("T", [], {(): 0.02}), ("F", [], {(): 0.01}),
                 ("A", ["T", "F"], {(True, True): 0.5, (True, False): 0.85, (False, True): 0.99, (False, False): 0.0001}),
                 ("S", ["F"], {(True,): 0.9, (False,): 0.01}), ("L", ["A"], {(True,): 0.88, (False,): 0.001}),
                 ("R", ["L"], {(True,): 0.75, (False,): 0.01})])
print(f"P(t, ~f, a, ~s, l, r) = {fire.joint({'T': True, 'F': False, 'A': True, 'S': False, 'L': True, 'R': True}):.4f}")
print(f"P(fire | report) = {fire.enumeration_ask('F', {'R': True}):.4f}, P(tampering | report) = {fire.enumeration_ask('T', {'R': True}):.4f}")

# Quiz 02 "rainy city" (slide 17): C -> U, C -> R, U -> W, R -> W.
rain = BayesNet([("C", [], {(): 0.6}), ("U", ["C"], {(True,): 0.8, (False,): 0.1}),
                 ("R", ["C"], {(True,): 0.7, (False,): 0.3}),
                 ("W", ["R", "U"], {(True, True): 0.2, (True, False): 1.0, (False, True): 0.1, (False, False): 0.1})])
p_w = sum(rain.joint({'C': c, 'U': u, 'R': r, 'W': True}) for c, u, r in product((True, False), repeat=3))
print(f"rainy city: P(wet) = {p_w:.4f}, P(rain | wet) = {rain.enumeration_ask('R', {'W': True}):.4f}")
print("CPT sizes: fire network", 1 + 1 + 4 + 2 + 2 + 2, "vs FJPD", 2 ** 6 - 1, "| 30 nodes, 5 parents:", 30 * 2 ** 5, "vs", 2 ** 30)
# P(j, m, a, ~b, ~e) = 0.00628
# P(b | j, m) = 0.0010
# textbook CPT: P(b | j, m) = 0.2842
# P(r | g) = 0.3577
# P(b | ~c) = 0.1429
# P(+e, +s, -m, +b) = 0.0288
# P(+b) = 0.1900
# P(+m | +b) = 0.5263
# P(+e | +m) = 0.4000
# P(+m | +s, +b, +e) = 0.5814
# P(t, ~f, a, ~s, l, r) = 0.0110
# P(fire | report) = 0.2305, P(tampering | report) = 0.3992
# rainy city: P(wet) = 0.3076, P(rain | wet) = 0.8505
# CPT sizes: fire network 12 vs FJPD 63 | 30 nodes, 5 parents: 960 vs 1073741824
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Tính xác suất đồng thời, biên và có điều kiện** từ bảng phân phối đầy đủ (S4–S8).
> - **Đọc một mạng Bayes**: nút, cung, CPT; mỗi dòng có tổng bằng 1 (S10–S15).
> - **Công thức phân rã** và **tính một ô xác suất đồng thời** từ các CPT (S18–S23, S57).
> - **Trả lời truy vấn bằng liệt kê** và chuẩn hóa với α (S24–S28, quiz S38–S39).
> - **Khử biến**: nhân tử, tích từng điểm, lấy tổng, thứ tự (S29–S35).
> - **Độ phức tạp**: polytree tuyến tính, tổng quát NP-khó (S36–S37).
> - **Xây một mạng** từ câu chuyện nhân quả; **đếm tham số** so với phân phối đầy đủ (S42–S45, S59–S62).
> - **Độc lập và độc lập có điều kiện** (§7).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Mũi tên là ảnh hưởng trực tiếp, không chỉ là tương quan**; một mạng tốt đặt nguyên nhân trước kết quả, điều đó cũng giúp mạng gọn.
- **Mỗi dòng CPT có tổng bằng 1**, không phải mỗi cột; một node Boolean chỉ cần $P(X = true)$ mỗi dòng.
- **Độc lập ≠ độc lập có điều kiện.** JohnCalls và MaryCalls phụ thuộc nhau, nhưng độc lập khi biết Alarm; Eggs và Mayan độc lập, nhưng phụ thuộc khi biết Sulfur.
- **$\alpha$ được áp dụng ở cuối**: tính giá trị chưa chuẩn hóa cho mọi giá trị của biến truy vấn, rồi chia cho tổng của chúng.
- **Khử biến là chính xác**; nó chỉ tránh tính lại. Thứ tự ảnh hưởng chi phí, không ảnh hưởng đáp án.
- **Polytree thì dễ; mạng tổng quát thì NP-hard.**
- **Kiểm tra các CPT được cho**: một CPT không thay đổi theo một node cha sẽ xóa bỏ ảnh hưởng của node cha đó (slide 13/21).

## Tóm tắt

- Xác suất: phân phối đồng thời, biên và có điều kiện; FJPD trả lời mọi truy vấn nhưng tăng theo $2^n$.
- Mạng Bayes là một DAG cùng các CPT; phân phối đồng thời là $\prod_i P(x_i \mid parents(X_i))$; các cạnh mã hóa ảnh hưởng trực tiếp và tính độc lập có điều kiện.
- Suy luận chính xác: liệt kê (thời gian $O(2^n)$, bộ nhớ tuyến tính) và khử biến (factor, tích từng điểm, lấy tổng theo biến, thứ tự, bỏ biến không liên quan); tuyến tính với polytree, NP-hard trong trường hợp tổng quát.
- Xây dựng: sắp biến theo thứ tự nguyên nhân trước, chọn tập cha tối thiểu, điền CPT; mạng không chu trình và nhất quán theo cách xây dựng.
- Mạng cần $n 2^k$ con số thay vì $2^n$ — ví dụ 12 thay vì 63 với mạng hỏa hoạn — và có lợi trong miền thưa.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **joint distribution** (phân phối đồng thời) | xác suất của mọi tổ hợp giá trị các biến |
| **marginal probability** (xác suất biên) | xác suất của một biến, lấy tổng theo các biến khác |
| **conditional probability** (xác suất có điều kiện) | P(A \| B): xác suất của A khi đã biết B |
| **Bayesian network** (mạng Bayes) | một DAG mà mỗi nút có bảng xác suất theo các nút cha |
| **CPT** | bảng xác suất có điều kiện của một nút theo các nút cha |
| **conditional independence** (độc lập có điều kiện) | A và B độc lập khi đã biết C |
| **inference by enumeration** (suy diễn bằng liệt kê) | trả lời truy vấn bằng tổng xác suất đồng thời theo các biến ẩn |
| **normalization constant α** (hằng chuẩn hóa) | hệ số làm các đáp án cộng lại bằng 1 |
| **variable elimination** (khử biến) | liệt kê có tái sử dụng các nhân tử trung gian |
| **polytree** | mạng có nhiều nhất một đường đi vô hướng giữa hai nút bất kỳ |

## Câu hỏi ôn tập

1. Từ bảng nắng/mưa, tính $P(R = 1)$ và $P(R = 1 \mid S = 1)$.
2. Dùng FJPD nha sĩ, tính $P(cavity \mid toothache)$.
3. Viết phép phân tích phân phối đồng thời của mạng trộm.
4. Một node Boolean có 3 cha Boolean cần bao nhiêu con số độc lập?
5. Tính $P(\neg r \mid g)$ cho mạng cỏ ướt.
6. Vì sao suy luận bằng liệt kê tốn $O(2^n)$, và khử biến tiết kiệm được gì?
7. Factor là gì? Định nghĩa tích từng điểm và lấy tổng theo biến.
8. Theo heuristic ở slide 34, những biến nào không liên quan đến một truy vấn?
9. Phân biệt polytree và mạng đa liên thông về chi phí suy luận.
10. Xây dựng phép phân tích của mạng hỏa hoạn từ quy tắc chuỗi và đếm số tham số.
11. Vì sao một mạng Bayes xây dựng theo quy trình không bao giờ vi phạm các tiên đề xác suất?
12. Khi nào mạng Bayes không tiết kiệm được bộ nhớ?

> [!question]- Đáp án ngắn
> 1. $P(R = 1) = 0.08 + 0.02 = 0.10$; $P(R = 1 \mid S = 1) = 0.02 / 0.72 \approx 0.028$.
> 2. $(0.108 + 0.012) / 0.2 = 0.6$.
> 3. $P(B)\, P(E)\, P(A \mid B, E)\, P(J \mid A)\, P(M \mid A)$.
> 4. $2^3 = 8$.
> 5. $1 - 891/2491 = 1600/2491 \approx 0.642$.
> 6. Nó lấy tổng trên mọi phép gán của biến ẩn; khử biến lưu các factor nên các biểu thức con dùng chung (ví dụ $P(j \mid a)P(m \mid a)$) chỉ được tính một lần.
> 7. Một bảng trên một số biến; tích từng điểm nhân các phần tử tương ứng trên hợp các biến; lấy tổng theo biến cộng các bảng con ứng với mỗi giá trị của biến bị khử.
> 8. Các biến không phải tổ tiên của biến truy vấn hay của biến bằng chứng.
> 9. Polytree: tuyến tính theo kích thước mạng; đa liên thông: hàm mũ trong trường hợp xấu nhất (NP-hard).
> 10. $P(F)P(T)P(A \mid F, T)P(S \mid F)P(L \mid A)P(R \mid L)$; $1 + 1 + 4 + 2 + 2 + 2 = 12$.
> 11. Mỗi node chỉ nối với node đứng trước (không chu trình) và mỗi xác suất chỉ được xác định đúng một lần, nên không có dư thừa và do đó không có mâu thuẫn.
> 12. Khi mạng (gần như) liên thông đầy đủ ($k \approx n$).

## Tài liệu tham khảo

- Slide bài giảng: `Lecture4-P3-Bayesian Network (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (riêng tư).
- Lời cảm ơn ở slide 63: slide chủ yếu dựa trên *Artificial Intelligence: A Modern Approach* (bản thứ 3), một số phần chuyển thể từ CPSC 322 của Cristina Conati (University of British Columbia) và CS221 của Charikar & Sadigh (Stanford, 2019). Trong bản thứ 4, nội dung nằm ở Chương 12–13.
- D. Heckerman, "A Tutorial on Learning with Bayesian Networks", trong *Learning in Graphical Models*, M. Jordan (chủ biên), MIT Press, 1999 (được trích ở slide 41).
- A. Onisko, M. J. Druzdzel và H. Wasyluk, "A Bayesian Network Model for Diagnosis of Liver Disorders", 1999 (được trích ở slide 60).

Bài trước: [[vi/Library/artificial-intelligence/first-order-logic|Bài 4.2]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
