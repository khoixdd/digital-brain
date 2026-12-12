---
title: Bài 5.2 — Cây quyết định ID3 (ID3 Decision Tree)
note_id: artificial-intelligence-id3-decision-tree
lang: vi
type: article
order: 52
sources:
  - Lecture5-P2-ID3 (local teaching source) (slides 1–42)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §4, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., §19.2–19.3"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: c078ed1ebe9d
tags:
  - artificial-intelligence
  - machine-learning
  - decision-tree
  - id3
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture5-P2-ID3 (local teaching source)`. **(S12)** = slide 12. Các hình chỉ có dạng ảnh trên slide (S5, S6, S10, S11, S13, S17, S21) được mô tả bằng lời hoặc vẽ lại.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, giá trị tính lại và code không có trên slide.
> **Đính chính.** Khi tính lại, ghi chú phát hiện ba chỗ sai trên slide: hai giá trị của Patrons ở S28 và S32 bị đảo cho nhau, S29 dùng số đếm của Price không khớp với bảng dữ liệu, và S35 có một lỗi đánh máy trong công thức. Mỗi lỗi được ghi chú ngay tại chỗ. Không lỗi nào làm thay đổi thuộc tính được chọn.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

**Cây quyết định (decision tree)** là loại mô hình học được dễ đọc nhất: một lưu đồ các câu hỏi ("Có khách không? Phải chờ lâu không?") kết thúc bằng một quyết định ("chờ" hay "đi"). Bài này làm rõ học có giám sát (tìm một giả thuyết h xấp xỉ hàm chưa biết f từ các ví dụ, và ưu tiên giả thuyết đơn giản nhất mà vẫn tổng quát hóa tốt) và chỉ cách thuật toán **ID3** xây cây từ dữ liệu: ở mỗi nút nó chọn câu hỏi tách các lớp tốt nhất, đo bằng **entropy** và **độ lợi thông tin (information gain)**. Xây tay một cây ID3 nhỏ, với đủ các phép tính entropy, là một trong những câu hỏi thi phổ biến nhất ở phần học máy của môn học.

Đây là thuật toán học đầu tiên của **Phần III — Học máy**. Chuẩn đầu ra G2.5 của đề cương yêu cầu sinh viên "minh họa cây quyết định ID3 và multi-layer perceptron trên các bộ dữ liệu cho trước" (đề cương §4, §5). Bài này phụ trách phần ID3; Bài 6.1 phụ trách multi-layer perceptron.

Bài giảng đi qua ba bước:

1. Làm chính xác bối cảnh học có giám sát từ Bài 5.1: tập huấn luyện, giả thuyết (hypothesis), không gian giả thuyết, tính nhất quán và khả năng tổng quát hóa (S2–S6).
2. Giới thiệu cây quyết định (decision tree) và thuật toán đệ quy **LEARN-DECISION-TREE** trên bài toán chờ bàn ở nhà hàng (S7–S19).
3. Định nghĩa **entropy** và **độ lợi thông tin (information gain)**, hai đại lượng quyết định nên kiểm tra thuộc tính nào tại mỗi nút. Sau đó bài giảng giải trọn vẹn hai ví dụ, chờ bàn ở nhà hàng và thời tiết (S20–S40), và kết thúc bằng một câu đố (S41).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phát biểu bài toán học có giám sát: tìm giả thuyết $h \approx f$ từ các ví dụ $(x_j, y_j)$; giải thích tính nhất quán, dao cạo Ockham và khả năng tổng quát hóa;
- mô tả một cây quyết định và đọc ra quyết định của cây cho một ví dụ;
- lần theo LEARN-DECISION-TREE, kể cả bốn trường hợp của thuật toán;
- tính entropy, entropy trung bình và độ lợi thông tin, rồi dùng chúng để chọn thuộc tính để chia;
- tự tay xây cây ID3 cho một bộ dữ liệu nhỏ (nhà hàng, thời tiết, câu đố).

**Lộ trình.**

1. Học có giám sát một cách chính xác: giả thuyết, tính nhất quán, dao cạo Ockham, tổng quát hóa (§1).
2. Cây quyết định và bài toán nhà hàng (§2).
3. Thuật toán LEARN-DECISION-TREE và bốn trường hợp của nó (§3).
4. Cây thu được và những gì nó cho biết (§4).
5. Entropy và độ lợi thông tin (§5).
6. Chọn gốc cho bài toán nhà hàng (§6).
7. Ví dụ thứ hai: dữ liệu thời tiết, và một quiz (§7).
8. ID3 bằng Python, và giới hạn của ID3 đơn thuần (§8–§9, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/machine-learning-basics|Bài 5.1]] (học có giám sát, phân loại). Bạn cần $\log_2$ và phân số.

## 1. Học có giám sát, phát biểu chính xác

**Huấn luyện** (S2). Cho một tập huấn luyện có nhãn gồm $N$ ví dụ
$$(x_1, y_1), (x_2, y_2), \ldots, (x_N, y_N),$$
trong đó mỗi $y_j$ được sinh ra bởi một **hàm chưa biết** $y = f(x)$. Đầu ra $y_j$ là **ground truth**, tức đáp án đúng mà mô hình phải dự đoán. Quá trình huấn luyện tìm một **giả thuyết** $h$ sao cho $h \approx f$.

**Không gian giả thuyết** (S3). $h$ được lấy từ một **không gian giả thuyết** $H$ gồm các hàm khả dĩ. Ví dụ, $H$ có thể là tập các đa thức bậc 3 hoặc tập các công thức Boolean 3-SAT. Có ba cách chọn $H$:

- dựa vào hiểu biết có sẵn về quá trình sinh ra dữ liệu;
- dùng **phân tích dữ liệu khám phá (exploratory data analysis, EDA)**, tức xem xét dữ liệu bằng kiểm định thống kê và trực quan hóa;
- thử nhiều không gian giả thuyết rồi đánh giá xem cái nào tốt nhất.

**Tính nhất quán và dao cạo Ockham** (S4). Một giả thuyết là **nhất quán (consistent)** nếu nó khớp với $f$ trên mọi quan sát huấn luyện: $\forall x_i\; h(x_i) = y_i$. Với dữ liệu liên tục, ta tìm hàm **khớp tốt nhất (best-fit)**, tức hàm mà mỗi $h(x_i)$ gần với $y_i$. **Dao cạo Ockham (Ockham's razor):** chọn giả thuyết nhất quán **đơn giản nhất**.

Slide 5 minh họa lý do. Bốn không gian giả thuyết (tuyến tính, hình sin, tuyến tính từng khúc, đa thức bậc 12) được khớp với một bộ dữ liệu (hàng trên), rồi với một mẫu hơi khác của cùng hàm $f(x)$ (hàng dưới). Đa thức bậc 12 đi qua mọi điểm nhưng dao động dữ dội giữa các điểm, và hình dạng của nó thay đổi nhiều từ mẫu này sang mẫu kia. Các đường khớp đơn giản hơn thì thay đổi ít.

**Kiểm thử** (S6). Chất lượng của $h$ phụ thuộc vào việc nó dự đoán chính xác đến đâu các quan sát trong **tập kiểm thử (test set)**; đó là **khả năng tổng quát hóa (generalization)**. Tập kiểm thử phải có **cùng phân phối** trên không gian ví dụ với tập huấn luyện. Slide 6 cho một **đường cong học (learning curve)** của thuật toán học cây quyết định trên 100 ví dụ nhà hàng sinh ngẫu nhiên (mỗi điểm là trung bình của 20 lần thử). Tỉ lệ đúng trên tập kiểm thử tăng từ khoảng 0.5 lên trên 0.9 khi tập huấn luyện lớn dần.

> [!note] Bổ sung — vì sao một giả thuyết nhất quán vẫn có thể tệ
> Tính nhất quán chỉ được đo trên dữ liệu huấn luyện; khả năng tổng quát hóa được đo trên dữ liệu chưa thấy. Đa thức bậc 12 ở S5 nhất quán nhưng lại tổng quát hóa kém nhất. Mâu thuẫn này xuất hiện lại ở Mục 4: một cây có một lá cho mỗi ví dụ thì nhất quán hoàn toàn nhưng tổng quát hóa kém (S19).

## 2. Cây quyết định và bài toán nhà hàng

**Cây quyết định** là một thuật toán học có giám sát, dự đoán đầu ra bằng cách học các **luật quyết định** suy ra từ các đặc trưng của dữ liệu (S8). Mỗi nút trong kiểm tra một thuộc tính, mỗi nhánh là một giá trị của thuộc tính đó, và mỗi lá cho một quyết định. Cây quyết định thường là khối xây dựng cho các thuật toán phức tạp hơn như **random forest** và **gradient boosting machine** (S8).

**Ví dụ xuyên suốt: chờ bàn ở nhà hàng** (S9). Bài toán là dự đoán một người có chịu chờ để có bàn hay không. Có mười thuộc tính:

| # | Thuộc tính | Ý nghĩa | Giá trị |
| --- | --- | --- | --- |
| 1 | Alternate | gần đó có nhà hàng khác không? | Yes / No |
| 2 | Bar | có quầy bar thoải mái để chờ không? | Yes / No |
| 3 | Fri/Sat | hôm nay là thứ Sáu hay thứ Bảy? | Yes / No |
| 4 | Hungry | ta có đói không? | Yes / No |
| 5 | Patrons | số khách trong nhà hàng | None, Some, Full |
| 6 | Price | mức giá | `$`, `$$`, `$$$` |
| 7 | Raining | bên ngoài có mưa không? | Yes / No |
| 8 | Reservation | ta đã đặt bàn chưa? | Yes / No |
| 9 | Type | loại nhà hàng | French, Italian, Thai, Burger |
| 10 | WaitEstimate | thời gian chờ ước tính (phút) | 0–10, 10–30, 30–60, >60 |

Slide 10 cho một cây "thật" mà một người có thể dùng. Gốc của nó là Patrons:

- None → No;
- Some → Yes;
- Full → WaitEstimate, sau đó kiểm tra Alternate, Reservation, Bar, Fri/Sat, Hungry và Raining ở các tầng sâu hơn.

**Tập huấn luyện** (S11). Bài giảng dùng mười hai ví dụ $x_1, \ldots, x_{12}$:

| Ví dụ | Alt | Bar | Fri | Hun | Pat | Price | Rain | Res | Type | Est | WillWait |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $x_1$ | Yes | No | No | Yes | Some | `$$$` | No | Yes | French | 0–10 | Yes |
| $x_2$ | Yes | No | No | Yes | Full | `$` | No | No | Thai | 30–60 | No |
| $x_3$ | No | Yes | No | No | Some | `$` | No | No | Burger | 0–10 | Yes |
| $x_4$ | Yes | No | Yes | Yes | Full | `$` | Yes | No | Thai | 10–30 | Yes |
| $x_5$ | Yes | No | Yes | No | Full | `$$$` | No | Yes | French | >60 | No |
| $x_6$ | No | Yes | No | Yes | Some | `$$` | Yes | Yes | Italian | 0–10 | Yes |
| $x_7$ | No | Yes | No | No | None | `$` | Yes | No | Burger | 0–10 | No |
| $x_8$ | No | No | No | Yes | Some | `$$` | Yes | Yes | Thai | 0–10 | Yes |
| $x_9$ | No | Yes | Yes | No | Full | `$` | Yes | No | Burger | >60 | No |
| $x_{10}$ | Yes | Yes | Yes | Yes | Full | `$$$` | No | Yes | Italian | 10–30 | No |
| $x_{11}$ | No | No | No | No | None | `$` | No | No | Thai | 0–10 | No |
| $x_{12}$ | Yes | Yes | Yes | Yes | Full | `$` | No | No | Burger | 30–60 | Yes |

Có 6 ví dụ dương (WillWait = Yes: $x_1, x_3, x_4, x_6, x_8, x_{12}$) và 6 ví dụ âm.

## 3. Học cây quyết định

**Chia để trị (divide and conquer)** (S12):

- Chia dữ liệu thành các tập con ngày càng nhỏ.
- Mỗi lần chia thường chỉ dựa trên **một biến**.
- Sau khi chia, mỗi kết quả là một **bài toán học cây quyết định mới** với ít ví dụ hơn và bớt đi một thuộc tính.

**Phép chia tốt và phép chia tồi** (S13). Slide 13 so sánh hai phép kiểm tra ứng viên cho gốc trên mười hai ví dụ.

- **(a) Type:** mọi nhánh đều còn lẫn đều hai loại. French có $x_1$+ và $x_5$−; Italian có $x_6$+ và $x_{10}$−; Thai có $x_4, x_8$+ và $x_2, x_{11}$−; Burger có $x_3, x_{12}$+ và $x_7, x_9$−. Phép chia này "không đưa ta đến gần hơn" việc tách ví dụ dương khỏi ví dụ âm.
- **(b) Patrons:** None ($x_7, x_{11}$, đều âm) và Some ($x_1, x_3, x_6, x_8$, đều dương) đã thuần nhất. Full có $x_4, x_{12}$+ và $x_2, x_5, x_9, x_{10}$−. Bên trong Full, **Hungry** là phép kiểm tra thứ hai khá tốt: No cho $\{x_5, x_9\}$, đều âm; Yes cho $\{x_4, x_{12}\}$+ và $\{x_2, x_{10}\}$−.

**Thuật toán** (S14–S15). Các số bên phải đánh dấu bốn trường hợp ở S16:

```text
function LEARN-DECISION-TREE(examples, attributes, parent_examples) returns a tree
  if examples is empty then return PLURALITY-VALUE(parent_examples)        -- case 3
  else if all examples have the same classification
       then return the classification                                     -- case 2
  else if attributes is empty then return PLURALITY-VALUE(examples)       -- case 4
  else                                                                     -- case 1
    A <- argmax over a in attributes of IMPORTANCE(a, examples)
    tree <- a new decision tree with root test A
    for each value v of A do
      exs <- { e : e in examples and e.A = v }
      subtree <- LEARN-DECISION-TREE(exs, attributes - A, examples)
      add a branch to tree with label (A = v) and subtree subtree
    return tree
```

PLURALITY-VALUE chọn giá trị đầu ra phổ biến nhất trong một tập ví dụ, **phá hòa ngẫu nhiên** (S14). IMPORTANCE đánh giá mức hữu ích của một thuộc tính cho phép chia (S15); ID3 dùng độ lợi thông tin (Mục 5).

**Bốn trường hợp** (S16):

1. **Còn cả ví dụ dương và ví dụ âm** → chọn thuộc tính tốt nhất và chia theo nó.
2. **Mọi ví dụ còn lại đều dương (hoặc đều âm)** → xong; trả lời Yes hoặc No.
3. **Không còn ví dụ nào** ở một nhánh → trả về một giá trị mặc định. Điều này xảy ra khi chưa quan sát được ví dụ nào cho tổ hợp giá trị thuộc tính đó. Giá trị mặc định là phân loại chiếm đa số (plurality) của các ví dụ đã dùng để xây nút **cha**.
4. **Hết thuộc tính nhưng vẫn còn cả ví dụ dương và âm** → trả về phân loại chiếm đa số của các ví dụ còn lại. Nghĩa là có những ví dụ cùng mô tả nhưng khác phân loại, do lỗi hoặc **nhiễu (noise)** trong dữ liệu, do miền bài toán **không tất định (nondeterministic)**, hoặc do một thuộc tính có thể phân biệt các ví dụ nhưng không được quan sát.

```mermaid
flowchart TD
  S["LEARN-DECISION-TREE(examples, attributes, parent)"] --> E{"examples empty?"}
  E -->|yes| C3["case 3: PLURALITY-VALUE(parent)"]
  E -->|no| P{"all same class?"}
  P -->|yes| C2["case 2: return that class"]
  P -->|no| A{"attributes empty?"}
  A -->|yes| C4["case 4: PLURALITY-VALUE(examples)"]
  A -->|no| C1["case 1: pick A by IMPORTANCE, recurse on each value"]
```

> [!question]- Tự kiểm tra — thuật toán
> - Nêu bốn trường hợp của LEARN-DECISION-TREE. *(1) Ví dụ lẫn lộn và còn thuộc tính: tách theo thuộc tính quan trọng nhất; (2) mọi ví dụ cùng lớp: trả về lớp đó; (3) không còn ví dụ: trả về lớp đa số của nút cha; (4) không còn thuộc tính: trả về lớp đa số hiện tại (S12–S16).*
> - Vì sao ưu tiên cây nhất quán đơn giản nhất? *Dao cạo Ockham: giả thuyết đơn giản hơn thường tổng quát hóa tốt hơn với ví dụ chưa thấy (S2–S7).*

## 4. Cây học được và điều nó cho ta biết

Chạy thuật toán trên mười hai ví dụ cho ra cây ở S17:

```mermaid
flowchart TD
  P{"Patrons?"} -->|None| N1["No"]
  P -->|Some| Y1["Yes"]
  P -->|Full| H{"Hungry?"}
  H -->|No| N2["No"]
  H -->|Yes| T{"Type?"}
  T -->|French| Y2["Yes"]
  T -->|Italian| N3["No"]
  T -->|Thai| F{"Fri/Sat?"}
  T -->|Burger| Y3["Yes"]
  F -->|No| N4["No"]
  F -->|Yes| Y4["Yes"]
```

Nhận xét từ slide (S18):

- Cây học được phân loại đúng mọi ví dụ **mà không cần kiểm tra Raining và Reservation**.
- Cây có thể phát hiện những quy luật thú vị mà trước đó không ai ngờ tới. Ví dụ, khách sẽ chờ để ăn **đồ Thái vào cuối tuần**.
- Cây chắc chắn sẽ sai ở những chỗ nó chưa thấy ví dụ nào. Xét trường hợp thời gian chờ 0–10 phút, nhà hàng đầy và khách không đói. Cây học được trả lời No (Full → Hungry = No). Cây "thật" ở S10 trả lời Yes (Full → WaitEstimate 0–10 → Yes).

**Học quy nạp (inductive learning)** (S19):

- **Đơn giản nhất:** xây một cây có **một lá cho mỗi ví dụ**. Đây là **học dựa trên bộ nhớ (memory-based learning)**, và nó tổng quát hóa kém hơn.
- **Nâng cao:** chia theo từng biến sao cho **độ thuần nhất (purity)** của mỗi phép chia tăng lên, tức mỗi tập con nghiêng dần về chỉ Yes hoặc chỉ No.

> [!note] Bổ sung — lá French đến từ trường hợp 3, và có hòa
> Không có ví dụ huấn luyện nào vừa Full, vừa Hungry, vừa French ($x_1$ là French với Patrons = Some; $x_5$ là French nhưng không đói). Vì vậy nhánh French rỗng, và trường hợp 3 trả về đa số của nút cha, $\{x_2, x_4, x_{10}, x_{12}\}$: 2 Yes và 2 No. Đó là một trường hợp **hòa**, và PLURALITY-VALUE phá hòa ngẫu nhiên (S14). Hình trong giáo trình ở S17 cho Yes; một cách phá hòa khác cho No (như code Python ở Mục 8). Nhánh Italian thì khác: $x_{10}$ thực sự là một ví dụ Full, đói, Italian với đáp án No.

## 5. Entropy và độ lợi thông tin

ID3 cần một con số cho biết một tập ví dụ **thuần nhất** đến đâu. Nó dùng **entropy** từ lý thuyết thông tin (S20). Với biến ngẫu nhiên $V$ có các giá trị $v_k$ với xác suất $P(v_k)$:
$$H(V) = \sum_k P(v_k)\log_2\frac{1}{P(v_k)} = -\sum_k P(v_k)\log_2 P(v_k)$$

Entropy đo **độ bất định** của $V$ (S20):

- Nó **cực đại** khi mọi khả năng đều đồng khả năng (S21). Với hai lớp, giá trị cực đại là 1 bit, tại $p(+) = 0.5$.
- Nó **bằng 0** ở một nút thuần "yes" (hoặc thuần "no") (S21).

Slide 21 vẽ entropy theo $p(+)$: một đường hình vòm, bằng 0 ở hai đầu và bằng 1 ở giữa.

**Độ lợi thông tin (IG)** của một thuộc tính $A$ là mức giảm entropy kỳ vọng từ trước đến sau khi chia dữ liệu theo $A$ (S20). Slide tính nó theo hai bước.

1. Trước hết tính **entropy trung bình (average entropy)** của phép chia. Mỗi nhánh được gán trọng số bằng tỉ lệ ví dụ của nó:
$$AE(A) = \sum_{v} \frac{|S_v|}{|S|}\, H(S_v)$$
2. Sau đó lấy entropy của toàn tập trừ đi nó:
$$IG(A) = H(S) - AE(A)$$

Cây quyết định nhắm tới việc **giảm entropy đồng thời tăng độ lợi thông tin** ở mỗi nút (S21). Vì $H(S)$ như nhau cho mọi thuộc tính ứng viên tại một nút, thuộc tính có **IG lớn nhất** cũng chính là thuộc tính có **AE nhỏ nhất**.

> [!tip] Bổ sung — các giá trị entropy nên nhớ
> Với một nút có $p$ ví dụ dương và $n$ ví dụ âm, ký hiệu $H(p{+}/n{-})$.
>
> | Phép chia | Entropy (bit) |
> | --- | --- |
> | 1+/1−, 2+/2−, 3+/3− | 1 |
> | 1+/2− hoặc 2+/1− | 0.918 |
> | 1+/3− hoặc 3+/1− | 0.811 |
> | 2+/3− hoặc 3+/2− | 0.971 |
> | 3+/4− | 0.985 |
> | 5+/2− | 0.863 |
> | 1+/4− | 0.722 |
> | 6+/2− | 0.811 |
> | 6+/1− | 0.592 |
> | mọi nút thuần nhất | 0 |
>
> Theo quy ước $0 \log_2 0 = 0$, nên một nút thuần nhất không đóng góp gì. Theo ký hiệu của giáo trình, $B(q) = -q\log_2 q - (1-q)\log_2(1-q)$ là entropy của một biến Boolean nhận giá trị đúng với xác suất $q$.

## 6. Ví dụ: chọn gốc cho bài toán nhà hàng

Toàn tập có 6 ví dụ dương và 6 ví dụ âm (S22):
$$H(S) = -\tfrac{6}{12}\log_2\tfrac{6}{12} - \tfrac{6}{12}\log_2\tfrac{6}{12} = 1$$

Các slide 22–31 tính AE và IG cho mọi thuộc tính. Các giá trị dưới đây được tính lại từ bảng ở S11:

| Thuộc tính (slide) | Phép chia (dương Y / âm N) | AE | IG |
| --- | --- | --- | --- |
| Alternate (S22) | Yes 3Y 3N · No 3Y 3N | 1 | 0 |
| Bar (S23) | Yes 3Y 3N · No 3Y 3N | 1 | 0 |
| Fri/Sat (S24) | Yes 2Y 3N · No 4Y 3N | 0.979 | 0.021 |
| Hungry (S25) | Yes 5Y 2N · No 1Y 4N | 0.804 | 0.196 |
| Raining (S26) | Yes 3Y 2N · No 3Y 4N | 0.979 | 0.021 |
| Reservation (S27) | Yes 3Y 2N · No 3Y 4N | 0.979 | 0.021 |
| **Patrons** (S28) | None 2N · Some 4Y · Full 2Y 4N | **0.459** | **0.541** |
| Price (S29) | `$` 3Y 4N · `$$` 2Y · `$$$` 1Y 2N | 0.804 | 0.196 |
| Type (S30) | French 1Y 1N · Italian 1Y 1N · Thai 2Y 2N · Burger 2Y 2N | 1 | 0 |
| WaitEstimate (S31) | 0–10 4Y 2N · 10–30 1Y 1N · 30–60 1Y 1N · >60 2N | 0.792 | 0.208 |

Ví dụ, với Hungry (S25):
$$AE_{Hungry} = \tfrac{7}{12}\Big(-\tfrac{5}{7}\log_2\tfrac{5}{7} - \tfrac{2}{7}\log_2\tfrac{2}{7}\Big) + \tfrac{5}{12}\Big(-\tfrac{1}{5}\log_2\tfrac{1}{5} - \tfrac{4}{5}\log_2\tfrac{4}{5}\Big) = 0.804, \qquad IG = 1 - 0.804 = 0.196$$

và với Patrons (S28):
$$AE_{Patrons} = \tfrac{2}{12}\cdot 0 + \tfrac{4}{12}\cdot 0 + \tfrac{6}{12}\Big(-\tfrac{2}{6}\log_2\tfrac{2}{6} - \tfrac{4}{6}\log_2\tfrac{4}{6}\Big) = 0.5 \times 0.918 = 0.459$$

**Patrons** có độ lợi thông tin lớn nhất nên trở thành gốc (S32). Hai nhánh None và Some đã thuần nhất (2 N và 4 Y). Nhánh Full (2 Y, 4 N) cần thêm một phép kiểm tra "X?". Quy trình sau đó tiếp tục, "luôn làm các nút thuần nhất hơn" (S32).

> [!warning] Đính chính ở slide 28, 29 và 32
> - **S28 và S32 đảo hai giá trị của Patrons.** Slide ghi AE = 0.541 và IG = 0.459. Các số hạng trong ngoặc ở S28 thực ra cộng lại bằng $\tfrac{6}{12}\times 0.918 = 0.459$, nên giá trị đúng là **AE = 0.459 và IG = 0.541**. Russell & Norvig cũng cho Gain(Patrons) ≈ 0.541 bit (§19.3.3). Patrons vẫn là thuộc tính tốt nhất.
> - **S29 dùng số đếm của Price không khớp với dữ liệu.** Slide chia Price thành `$` 3Y 3N, `$$` 2Y và `$$$` 1Y 3N, cho AE = 0.770 và IG = 0.23. Bảng ở S11 có bảy ví dụ `$` ($x_2, x_3, x_4, x_7, x_9, x_{11}, x_{12}$: 3Y 4N) và ba ví dụ `$$$` ($x_1, x_5, x_{10}$: 1Y 2N). Giá trị đúng là **AE = 0.804 và IG = 0.196**. Price hòa với Hungry; không thuộc tính nào vượt Patrons.

> [!example]- Bổ sung — tầng thứ hai của cây nhà hàng
> **Patrons = Full** có $\{x_2, x_4, x_5, x_9, x_{10}, x_{12}\}$: 2 Y và 4 N, nên $H = 0.918$. Năm thuộc tính hòa nhau ở độ lợi lớn nhất, $0.918 - \tfrac{4}{6} = 0.252$: Hungry, Price, Reservation, Type và WaitEstimate. Hungry đứng đầu trong số đó theo thứ tự thuộc tính ở S9, nên lấy giá trị cực đại đầu tiên sẽ tái tạo đúng S17.
>
> **Patrons = Full, Hungry = Yes** có $\{x_2, x_4, x_{10}, x_{12}\}$: 2 Y và 2 N, nên $H = 1$. Các độ lợi là:
>
> | Thuộc tính | Độ lợi |
> | --- | --- |
> | Type (French ∅ · Italian 1N · Thai 1Y 1N · Burger 1Y) | 0.5 |
> | Fri/Sat, Price, Raining, Reservation | 0.311 mỗi thuộc tính |
> | các thuộc tính còn lại | 0 |
>
> Type được chọn.
>
> **Type = Thai** có $\{x_2, x_4\}$. Fri/Sat, Raining và WaitEstimate đều tách hai ví dụ này hoàn toàn. Fri/Sat đứng trước theo thứ tự thuộc tính.
>
> **Patrons = Full, Hungry = No** có $\{x_5, x_9\}$. Cả hai đều âm, nên đây là trường hợp 2 và lá là No.

> [!question]- Tự kiểm tra — entropy và độ lợi thông tin
> - Entropy của một tập có 6 ví dụ dương và 6 âm là bao nhiêu? 4 dương và 0 âm? 9 dương và 5 âm? *1; 0; khoảng 0,940 (S20–S21).*
> - Tập nhà hàng (6+, 6−) được Patrons tách thành None (0+, 2−), Some (4+, 0−), Full (2+, 4−). Tính entropy trung bình và độ lợi thông tin. *AE = 2/12·0 + 4/12·0 + 6/12·H(2, 4) = 0,5 × 0,918 = 0,459; IG = 1 − 0,459 = 0,541 (S22–S32).*
> - IG lớn nhất có luôn ứng với entropy trung bình nhỏ nhất không? *Có, tại cùng một nút: H(S) như nhau với mọi thuộc tính, nên IG = H(S) − AE xếp hạng chúng y hệt.*

## 7. Ví dụ số thứ hai: dữ liệu thời tiết

Bộ dữ liệu thứ hai có 14 ngày với các thuộc tính outlook, temperature, humidity và windy. Lớp là **play** (S34):

| outlook | temperature | humidity | windy | play |
| --- | --- | --- | --- | --- |
| sunny | hot | high | false | no |
| sunny | hot | high | true | no |
| overcast | hot | high | false | yes |
| rainy | mild | high | false | yes |
| rainy | cool | normal | false | yes |
| rainy | cool | normal | true | no |
| overcast | cool | normal | true | yes |
| sunny | mild | high | false | no |
| sunny | cool | normal | false | yes |
| rainy | mild | normal | false | yes |
| sunny | mild | normal | true | yes |
| overcast | mild | high | true | yes |
| overcast | hot | normal | false | yes |
| rainy | mild | high | true | no |

**Chọn gốc** (S35–S36). Các slide này so sánh **entropy trung bình**; AE nhỏ nhất thắng.

| Thuộc tính | Các nhánh | Entropy từng nhánh | AE |
| --- | --- | --- | --- |
| **outlook** | sunny 2+/3− · overcast 4+/0− · rainy 3+/2− | 0.971 · 0 · 0.971 | **0.694** |
| temperature | hot 2+/2− · mild 4+/2− · cool 3+/1− | 1 · 0.918 · 0.811 | 0.911 |
| humidity | high 3+/4− · normal 6+/1− | 0.985 · 0.592 | 0.789 |
| windy | true 3+/3− · false 6+/2− | 1 · 0.811 | 0.892 |

**Outlook** có AE nhỏ nhất nên trở thành gốc (S37). Nhánh overcast (4+/0−) thuần nhất: **yes**. Hai nhánh sunny (2+/3−) và rainy (3+/2−) phải chia tiếp.

> [!note] Bổ sung — cùng lựa chọn đó theo độ lợi thông tin
> Với 9 ví dụ dương và 5 ví dụ âm, $H(S) = 0.940$. Các độ lợi là:
>
> | Thuộc tính | IG |
> | --- | --- |
> | outlook | 0.247 |
> | humidity | 0.152 |
> | windy | 0.048 |
> | temperature | 0.029 |
>
> Thứ hạng giống như khi xếp theo AE. Hai chỗ sai nhỏ trên slide:
> - S35 viết $H_{cool}$ là $-\tfrac{2}{4}\log_2\tfrac{2}{4} - \tfrac{3}{4}\log_2\tfrac{3}{4}$; số hạng đầu phải là $\tfrac{1}{4}$ (cool là 3+/1−). Giá trị 0.811 vẫn đúng.
> - AE của humidity là 0.789 khi dùng các entropy đã làm tròn, và 0.788 khi tính chính xác.

**Tầng thứ hai, outlook = sunny** (S38). Tập con là

| outlook | temperature | humidity | windy | play |
| --- | --- | --- | --- | --- |
| sunny | hot | high | false | no |
| sunny | hot | high | true | no |
| sunny | mild | high | false | no |
| sunny | cool | normal | false | yes |
| sunny | mild | normal | true | yes |

| Thuộc tính | Các nhánh | AE |
| --- | --- | --- |
| temperature | hot 0+/2− · mild 1+/1− · cool 1+/0− | $\tfrac{2}{5}\cdot 1 = 0.4$ |
| **humidity** | high 0+/3− · normal 2+/0− | **0** |
| windy | true 1+/1− · false 1+/2− | $\tfrac{2}{5}\cdot 1 + \tfrac{3}{5}\cdot 0.918 = 0.951$ |

**Humidity** tách các ngày nắng một cách hoàn toàn. (S38 in AE của windy là "3/3 × 0.918"; biểu thức ở trên mới là biểu thức cho ra 0.951.)

**Tầng thứ hai, outlook = rainy** (S39). Tập con là

| outlook | temperature | humidity | windy | play |
| --- | --- | --- | --- | --- |
| rainy | mild | high | false | yes |
| rainy | cool | normal | false | yes |
| rainy | cool | normal | true | no |
| rainy | mild | normal | false | yes |
| rainy | mild | high | true | no |

| Thuộc tính | Các nhánh | AE |
| --- | --- | --- |
| temperature | mild 2+/1− · cool 1+/1− | 0.951 |
| humidity | high 1+/1− · normal 2+/1− | 0.951 |
| **windy** | true 0+/2− · false 3+/0− | **0** |

**Windy** tách các ngày mưa một cách hoàn toàn.

**Cây cuối cùng** (S40):

```mermaid
flowchart TD
  O{"outlook?"} -->|sunny| H{"humidity?"}
  O -->|overcast| Y1["yes"]
  O -->|rainy| W{"windy?"}
  H -->|high| N1["no"]
  H -->|normal| Y2["yes"]
  W -->|true| N2["no"]
  W -->|false| Y3["yes"]
```

Cây cuối cùng không bao giờ kiểm tra temperature. ID3 chỉ kiểm tra những thuộc tính cần thiết, cũng như cây nhà hàng bỏ qua Raining và Reservation (S18).

### Câu đố 01 (S41)

Dữ liệu mô tả các tệp trên một hệ thống máy tính. Lớp là "Infected" (tệp bị nhiễm virus) hoặc "Clean". Hãy xây cây quyết định ID3 để nhận diện virus.

| No. | Writable | Updated | Size | Class |
| --- | --- | --- | --- | --- |
| 1 | Yes | No | Small | Infected |
| 2 | Yes | Yes | Large | Infected |
| 3 | No | Yes | Med | Infected |
| 4 | No | No | Med | Clean |
| 5 | Yes | No | Large | Clean |
| 6 | No | No | Large | Clean |

> [!example]- Bổ sung — lời giải (đã tính lại)
> **Gốc.** Tập có 3 tệp Infected và 3 tệp Clean, nên $H(S) = 1$.
>
> | Thuộc tính | Các nhánh | AE | IG |
> | --- | --- | --- | --- |
> | Writable | Yes 2I/1C · No 1I/2C | 0.918 | 0.082 |
> | **Updated** | Yes 2I/0C · No 1I/3C | $\tfrac{4}{6}\times 0.811 = 0.541$ | **0.459** |
> | Size | Small 1I · Med 1I/1C · Large 1I/2C | $\tfrac{2}{6}\cdot 1 + \tfrac{3}{6}\cdot 0.918 = 0.792$ | 0.208 |
>
> **Updated** là gốc. Updated = Yes (tệp 2 và 3) thuần nhất: **Infected**.
>
> **Updated = No** gồm các tệp 1, 4, 5 và 6: 1I/3C, nên $H = 0.811$.
>
> | Thuộc tính | Các nhánh | IG |
> | --- | --- | --- |
> | Writable | Yes 1I/1C · No 0I/2C | $0.811 - 0.5 = 0.311$ |
> | **Size** | Small 1I · Med 1C · Large 2C | **0.811** |
>
> Size được chọn, và mọi nhánh của Size đều thuần nhất.
>
> ```mermaid
> flowchart TD
>   U{"Updated?"} -->|Yes| I1["Infected"]
>   U -->|No| S{"Size?"}
>   S -->|Small| I2["Infected"]
>   S -->|Med| C1["Clean"]
>   S -->|Large| C2["Clean"]
> ```
>
> Writable không bao giờ được kiểm tra. Cây nhất quán với cả sáu tệp.

## 8. Bổ sung — ID3 bằng Python

Hàm `learn_tree` bám theo LEARN-DECISION-TREE từng dòng. IMPORTANCE là độ lợi thông tin, và khi hòa thì chọn thuộc tính đứng trước theo thứ tự cho sẵn. Code kiểm tra độ lợi ở gốc của bài nhà hàng (Mục 6), entropy trung bình của bài thời tiết (Mục 7) và cả hai cây cuối cùng.

```python
from collections import Counter
from math import log2

def entropy(labels):
    n = len(labels)
    return -sum(c / n * log2(c / n) for c in Counter(labels).values())

def avg_entropy(rows, attr, target):
    n = len(rows)
    groups = Counter(r[attr] for r in rows)
    return sum(k / n * entropy([r[target] for r in rows if r[attr] == v])
               for v, k in groups.items())

def info_gain(rows, attr, target):
    return entropy([r[target] for r in rows]) - avg_entropy(rows, attr, target)

def plurality(rows, target):
    return Counter(r[target] for r in rows).most_common(1)[0][0]

def learn_tree(rows, attrs, parent_rows, target, values):
    if not rows:
        return plurality(parent_rows, target)          # case 3
    labels = {r[target] for r in rows}
    if len(labels) == 1:
        return labels.pop()                            # case 2
    if not attrs:
        return plurality(rows, target)                 # case 4
    a = max(attrs, key=lambda x: info_gain(rows, x, target))  # case 1; ties -> first attribute
    rest = [x for x in attrs if x != a]
    return (a, {v: learn_tree([r for r in rows if r[a] == v], rest, rows, target, values)
                for v in values[a]})

def show(tree, indent=""):
    if not isinstance(tree, tuple):
        return
    a, branches = tree
    for v, sub in branches.items():
        leaf = "" if isinstance(sub, tuple) else f" -> {sub}"
        print(f"{indent}{a} = {v}{leaf}")
        show(sub, indent + "  ")

def build(header, text, target):
    rows = [dict(zip(header, line.split())) for line in text.strip().splitlines()]
    values = {a: list(dict.fromkeys(r[a] for r in rows)) for a in header}
    return rows, [a for a in header if a != target], values

# Restaurant data (S11): Alt Bar Fri Hun Pat Price Rain Res Type Est WillWait
R = ["Alt", "Bar", "Fri", "Hun", "Pat", "Price", "Rain", "Res", "Type", "Est", "Wait"]
rest_rows, rest_attrs, rest_vals = build(R, """
Y N N Y Some $$$ N Y French 0-10 Y
Y N N Y Full $ N N Thai 30-60 N
N Y N N Some $ N N Burger 0-10 Y
Y N Y Y Full $ Y N Thai 10-30 Y
Y N Y N Full $$$ N Y French >60 N
N Y N Y Some $$ Y Y Italian 0-10 Y
N Y N N None $ Y N Burger 0-10 N
N N N Y Some $$ Y Y Thai 0-10 Y
N Y Y N Full $ Y N Burger >60 N
Y Y Y Y Full $$$ N Y Italian 10-30 N
N N N N None $ N N Thai 0-10 N
Y Y Y Y Full $ N N Burger 30-60 Y""", "Wait")
print("restaurant root:", {a: round(info_gain(rest_rows, a, "Wait"), 3) for a in rest_attrs})
show(learn_tree(rest_rows, rest_attrs, rest_rows, "Wait", rest_vals))

# Weather data (S34)
W = ["outlook", "temperature", "humidity", "windy", "play"]
w_rows, w_attrs, w_vals = build(W, """
sunny hot high false no
sunny hot high true no
overcast hot high false yes
rainy mild high false yes
rainy cool normal false yes
rainy cool normal true no
overcast cool normal true yes
sunny mild high false no
sunny cool normal false yes
rainy mild normal false yes
sunny mild normal true yes
overcast mild high true yes
overcast hot normal false yes
rainy mild high true no""", "play")
print("weather AE:", {a: round(avg_entropy(w_rows, a, "play"), 3) for a in w_attrs})
show(learn_tree(w_rows, w_attrs, w_rows, "play", w_vals))
# restaurant root: {'Alt': 0.0, 'Bar': 0.0, 'Fri': 0.021, 'Hun': 0.196, 'Pat': 0.541, 'Price': 0.196, 'Rain': 0.021, 'Res': 0.021, 'Type': 0.0, 'Est': 0.208}
# Pat = Some -> Y
# Pat = Full
#   Hun = Y
#     Type = French -> N
#     Type = Thai
#       Fri = N -> N
#       Fri = Y -> Y
#     Type = Burger -> Y
#     Type = Italian -> N
#   Hun = N -> N
# Pat = None -> N
# weather AE: {'outlook': 0.694, 'temperature': 0.911, 'humidity': 0.788, 'windy': 0.892}
# outlook = sunny
#   humidity = high -> no
#   humidity = normal -> yes
# outlook = overcast -> yes
# outlook = rainy
#   windy = false -> yes
#   windy = true -> no
```

Đọc kết quả:

- Các độ lợi của bài nhà hàng tái tạo đúng bảng đã sửa ở Mục 6 (Patrons 0.541, Price 0.196).
- Cây nhà hàng chính là cây ở S17, trừ lá French. Lá đó là trường hợp hòa của trường hợp 3 đã bàn ở Mục 4; `Counter.most_common` phá hòa theo lần xuất hiện đầu tiên nên cho N.
- Entropy trung bình và cây của bài thời tiết khớp với S35–S40.

## 9. Bổ sung — ngoài slide: giới hạn của ID3 thuần

Các ý sau vượt ra ngoài slide. Chúng dựa theo Russell & Norvig §19.3.4–19.3.5 và phần ghi chú thư mục của Chương 19.

- **Thuộc tính nhiều giá trị.** Độ lợi thông tin ưu tiên các thuộc tính có nhiều giá trị: một thuộc tính duy nhất cho mỗi ví dụ (như mã ID) chia mỗi ví dụ vào một lá thuần nhất riêng. Đó chính là kiểu ghi nhớ "một lá cho mỗi ví dụ" ở S19. **Tỉ số độ lợi (gain ratio)** hiệu chỉnh thiên lệch này.
- **Thuộc tính liên tục.** Một thuộc tính số như giá tiền chính xác hay chiều cao sẽ cần một nhánh cho mỗi giá trị. Các hệ thống thực tế thay vào đó kiểm tra một **điểm chia (split point)** ($x > c$) được chọn để cực đại hóa độ lợi.
- **Quá khớp (overfitting).** Phát triển cây đến khi mọi lá đều thuần nhất có thể khớp cả nhiễu (trường hợp 4 cho thấy nhiễu có tồn tại). **Cắt tỉa (pruning)** loại bỏ các phép kiểm tra có độ lợi không có ý nghĩa thống kê.
- **Lịch sử.** ID3 do Quinlan đề xuất (1979, 1986). Thuật toán kế nhiệm **C4.5** (Quinlan, 1993) bổ sung gain ratio, thuộc tính số, giá trị thiếu và cắt tỉa.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Thuật ngữ học có giám sát**: không gian giả thuyết, tính nhất quán, dao cạo Ockham, tổng quát hóa, tập kiểm thử (S2–S7).
> - **Đọc một cây quyết định** và nêu quyết định cho một ví dụ (S8–S11).
> - **Bốn trường hợp** của LEARN-DECISION-TREE, nhất là trường hợp 3 (đa số của cha) và trường hợp 4 (đa số hiện tại) (S12–S16).
> - **Tính entropy, entropy trung bình và độ lợi thông tin** cho mỗi thuộc tính và **chọn thuộc tính để tách** (S20–S32).
> - **Xây tay một cây ID3 đầy đủ** trên một tập dữ liệu nhỏ (thời tiết, quiz S41) (S33–S41).
> - Vì sao **cây thu được** khác cây "thật", và nó có thể sai thế nào với trường hợp chưa thấy (S17–S19).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **IG lớn nhất = AE nhỏ nhất**, tại cùng một nút: cả hai xếp hạng các thuộc tính như nhau, vì $H(S)$ chung cho tất cả. Slide dùng lúc cái này lúc cái kia (ví dụ nhà hàng báo cả hai, ví dụ thời tiết chỉ báo AE).
- **Entropy tính trên nhãn lớp**, không phải trên giá trị thuộc tính: $H(S_v)$ được tính từ số đếm Yes/No (hoặc +/−) trong nhánh $v$.
- **Trọng số rất quan trọng.** AE gán trọng số $|S_v|/|S|$ cho entropy của mỗi nhánh. Một nhánh thuần nhất nhỏ giúp ít hơn một nhánh thuần nhất lớn.
- **Trường hợp 3 và trường hợp 4.** Trường hợp 3 *không còn ví dụ* và dùng đa số của **nút cha**; trường hợp 4 còn ví dụ nhưng *hết thuộc tính* và dùng đa số **hiện tại**.
- **Cây học được không phải cây "thật".** Nó là cây đơn giản nhất mà ID3 tìm được, nhất quán với mười hai ví dụ (so sánh S10 với S17); nó có thể sai ở những tổ hợp chưa thấy (S18).
- **Nhất quán ≠ tốt.** Một giả thuyết khớp mọi ví dụ huấn luyện vẫn có thể tổng quát hóa kém (S5, S19).
- **Mỗi thuộc tính được dùng nhiều nhất một lần trên một đường đi.** Phép đệ quy loại $A$ khỏi `attributes`, dù cùng một thuộc tính vẫn có thể xuất hiện ở các nhánh khác nhau.

## Tóm tắt

- Học có giám sát tìm một giả thuyết $h \approx f$ trong không gian giả thuyết $H$. Giả thuyết nhất quán đơn giản nhất được ưu tiên (dao cạo Ockham), và chất lượng được đo bằng khả năng tổng quát hóa trên một tập kiểm thử cùng phân phối.
- Cây quyết định kiểm tra một thuộc tính ở mỗi nút và cho một quyết định ở mỗi lá. Cây được học theo kiểu chia để trị: chia, rồi giải đệ quy từng tập con với bớt một thuộc tính.
- LEARN-DECISION-TREE có bốn trường hợp:
  1. chia theo thuộc tính quan trọng nhất;
  2. dừng nếu mọi ví dụ cùng lớp;
  3. dùng đa số của nút cha nếu không còn ví dụ;
  4. dùng đa số hiện tại nếu hết thuộc tính.
- ID3 đo mức quan trọng bằng độ lợi thông tin: $IG(A) = H(S) - \sum_v \frac{|S_v|}{|S|} H(S_v)$, trong đó entropy $H = -\sum_k P(v_k)\log_2 P(v_k)$ bằng 0 ở nút thuần nhất và cực đại khi các lớp trộn đều.
- Gốc của bài nhà hàng là Patrons (IG 0.541). Gốc của bài thời tiết là outlook (AE 0.694), tiếp theo là humidity cho ngày nắng và windy cho ngày mưa.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **hypothesis h** (giả thuyết) | hàm học được, cần xấp xỉ hàm thật f |
| **consistent hypothesis** (giả thuyết nhất quán) | khớp với mọi ví dụ huấn luyện |
| **Ockham's razor** (dao cạo Ockham) | ưu tiên giả thuyết đơn giản nhất nhất quán với dữ liệu |
| **generalization** (tổng quát hóa) | làm tốt trên các ví dụ chưa thấy khi huấn luyện |
| **decision tree** (cây quyết định) | cây các phép kiểm tra thuộc tính, kết thúc bằng quyết định ở lá |
| **plurality value** (giá trị đa số) | lớp phổ biến nhất trong một tập ví dụ |
| **entropy H** | độ bất định của nhãn lớp: 0 khi thuần nhất, 1 khi hai lớp chia đều |
| **average (remaining) entropy** (entropy trung bình còn lại) | entropy có trọng số của các nhánh sau khi tách |
| **information gain** (độ lợi thông tin) | entropy trước khi tách trừ entropy trung bình sau khi tách |
| **ID3** | thuật toán cây quyết định tách theo độ lợi thông tin cao nhất |

## Câu hỏi ôn tập

1. Ground truth $y_j$, hàm chưa biết $f$ và giả thuyết $h$ khác nhau thế nào?
2. Khi nào một giả thuyết là nhất quán, và dao cạo Ockham nói gì về việc chọn giữa các giả thuyết nhất quán?
3. Vì sao tập kiểm thử phải có cùng phân phối với tập huấn luyện?
4. Phát biểu bốn trường hợp của LEARN-DECISION-TREE và giá trị trả về của mỗi trường hợp.
5. Vì sao chia dữ liệu nhà hàng theo Type ở gốc là vô ích?
6. Tính entropy của một nút có 3 ví dụ dương và 1 ví dụ âm.
7. Tính AE và IG của Hungry trên toàn bộ dữ liệu nhà hàng.
8. Vì sao một nhánh rỗng dùng các ví dụ của nút cha thay vì của chính nó?
9. Trong ví dụ thời tiết, thuộc tính nào được chọn dưới outlook = rainy, và vì sao?
10. Nêu một tình huống mà cây học được (S17) và cây thật (S10) cho kết quả khác nhau.
11. Vì sao một thuộc tính "mã ví dụ" lại có độ lợi thông tin cao nhất, và vì sao đó vẫn là một phép chia tồi?

> [!question]- Đáp án ngắn
> 1. $f$ là quá trình chưa biết đã sinh ra dữ liệu; $y_j = f(x_j)$ là đầu ra của nó trên ví dụ huấn luyện $j$ (ground truth); $h$ là xấp xỉ của $f$ học được, chọn từ $H$.
> 2. Khi $h(x_i) = y_i$ với mọi ví dụ huấn luyện. Dao cạo Ockham: ưu tiên giả thuyết nhất quán đơn giản nhất.
> 3. Khả năng tổng quát hóa được đo trên tập kiểm thử. Nếu phân phối khác đi, điểm số không dự báo được hiệu năng trên những trường hợp mô hình sẽ gặp.
> 4. Trường hợp 1, ví dụ còn lẫn lộn: chia theo thuộc tính tốt nhất. Trường hợp 2, cùng một lớp: trả về lớp đó. Trường hợp 3, không còn ví dụ: đa số của nút cha. Trường hợp 4, hết thuộc tính nhưng ví dụ còn lẫn lộn: đa số của các ví dụ.
> 5. Mọi nhánh của Type có số dương và số âm bằng nhau, nên AE = 1 và IG = 0.
> 6. $-\tfrac{3}{4}\log_2\tfrac{3}{4} - \tfrac{1}{4}\log_2\tfrac{1}{4} = 0.811$.
> 7. $AE = \tfrac{7}{12}(0.863) + \tfrac{5}{12}(0.722) = 0.804$; $IG = 1 - 0.804 = 0.196$.
> 8. Khi không có ví dụ, nhánh không có gì để "bỏ phiếu". Các ví dụ của nút cha là bằng chứng gần nhất còn có.
> 9. Windy: các nhánh của nó là true 0+/2− và false 3+/0−, đều thuần nhất, nên AE = 0 (temperature và humidity đều cho 0.951).
> 10. Patrons = Full, WaitEstimate 0–10, không đói: cây học được trả lời No, cây thật trả lời Yes (S18).
> 11. Mỗi giá trị ID chỉ có một ví dụ, nên mọi nhánh đều thuần nhất và AE = 0. Phép chia này ghi nhớ dữ liệu và không thể phân loại một ví dụ mới có ID chưa từng thấy (S19).

## Tài liệu tham khảo

- Slide bài giảng: `Lecture5-P2-ID3 (local teaching source)`, Artificial Intelligence Foundations Trí tuệ nhân tạo (tài liệu riêng của môn học, không công bố).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §4 (chuẩn đầu ra G2.5) và §5 (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020:
  - §19.2 "Supervised Learning", gồm §19.2.1 "Example problem: Restaurant waiting";
  - §19.3 "Learning Decision Trees", gồm §19.3.3 "Choosing attribute tests", §19.3.4 "Generalization and overfitting" và §19.3.5 "Broadening the applicability of decision trees".

  Đây là giáo trình trong đề cương; các hình về nhà hàng và đường cong học trên slide lấy từ chương này.
- J. R. Quinlan, "Induction of decision trees", *Machine Learning* 1, 81–106, 1986 (được trích trong phần ghi chú thư mục của Russell & Norvig; bổ sung).

Bài trước: [[vi/Library/artificial-intelligence/machine-learning-basics|Bài 5.1]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
