---
title: Coursera 1.3 — Khoảng cách Chỉnh sửa Tối thiểu và Dóng hàng (Edit Distance)
note_id: natural-language-processing-coursera-edit-distance
lang: vi
type: article
order: 13
sources:
  - slides 01-03-define Min Edit (local teaching source) (L1, slides 1–11)
  - slides 01-03-computingmineditdistance (local teaching source) (L2, slides 1–8)
  - slides 01-03-backtrace (local teaching source) (L3, slides 1–9)
  - slides 01-03-weighted (local teaching source) (L4, slides 1–7)
  - slides 01-03-combio (local teaching source) (L5, slides 1–17)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: e488a2db30b5
tags:
  - natural-language-processing
  - coursera
  - nlp
  - edit-distance
  - dynamic-programming
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Tổng hợp từ học phần Tuần 1 về Minimum Edit Distance trong khóa Coursera NLP của Dan Jurafsky (năm bài nhỏ: **L1** định nghĩa khoảng cách chỉnh sửa tối thiểu, **L2** tính khoảng cách chỉnh sửa tối thiểu, **L3** truy vết để tính dóng hàng, **L4** khoảng cách chỉnh sửa có trọng số, và **L5** khoảng cách chỉnh sửa trong sinh học tính toán) cùng bản chép lời (transcript) video. Ký hiệu **(L2 S3)** chỉ bài nhỏ 2, slide 3.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung slide bài giảng và phần giảng trên lớp, kèm số slide. Các khối và tiểu mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích thêm, đính chính ký hiệu slide, kiểm tra tính toán và code Python có thể chạy thực tế để hỗ trợ học tập; chúng không có trong slide gốc.
> **Trạng thái duyệt.** Được tạo từ bộ slide và transcript; chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Khoảng cách chỉnh sửa tối thiểu (minimum edit distance) cung cấp một cách tiếp cận định lượng, chặt chẽ để trả lời câu hỏi nền tảng trong xử lý ngôn ngữ tự nhiên (NLP) và sinh học tính toán: **hai chuỗi giống nhau đến mức nào?** **(L1 S2)**. Thay vì chỉ so sánh chuỗi bằng phép bằng chính xác, edit distance đo tổng chi phí nhỏ nhất của các phép chỉnh sửa cơ bản ở mức ký tự (hoặc mức từ) cần thiết để biến đổi một chuỗi thành chuỗi kia **(L1 S3, L1 S7)**. Bài giảng này xây dựng định nghĩa hình thức của edit distance, thuật toán quy hoạch động (dynamic programming, DP) từ dưới lên để tính toán, thủ tục truy vết (backtrace) nhằm khôi phục dóng hàng ký tự tối ưu, phần mở rộng có trọng số dựa trên ma trận nhầm lẫn lỗi (confusion matrix), và các thuật toán cực đại hóa độ tương đồng trong sinh học tính toán (**Needleman-Wunsch**, phát hiện chồng lấp — overlap detection, và **Smith-Waterman**) **(L1–L5)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- Định nghĩa minimum edit distance theo ba phép chèn (insertion), xóa (deletion) và thay thế (substitution), đồng thời phân biệt chi phí đơn vị (1/1/1) với khoảng cách Levenshtein (chi phí 1/1/2) **(L1 S3–S5)**.
- Phát biểu bài toán biến đổi chuỗi dưới dạng tìm kiếm đường đi ngắn nhất và định nghĩa bài toán con tiền tố $D(i, j)$ **(L1 S8–S10)**.
- Điền bảng quy hoạch động từ dưới lên bằng các quy tắc khởi tạo, hệ thức truy hồi và điều kiện dừng Levenshtein **(L2 S2–S7)**.
- Lưu và lần theo con trỏ truy vết (`LEFT`, `DOWN`, `DIAG`) để trích xuất dóng hàng tối ưu trong thời gian $O(nm)$ và không gian $O(nm)$ **(L3 S2–S8)**.
- Tổng quát hóa hệ thức truy hồi DP sang chi phí chỉnh sửa có trọng số theo ký tự bằng ma trận nhầm lẫn **(L4 S2–S5)**.
- Đối chiếu bài toán cực tiểu hóa khoảng cách trong NLP với cực đại hóa độ tương đồng trong sinh học qua Needleman-Wunsch (dóng hàng toàn cục), phát hiện chồng lấp và Smith-Waterman (dóng hàng cục bộ) **(L5 S4–S16)**.

## 1. Định nghĩa Khoảng cách Chỉnh sửa Tối thiểu (Defining Minimum Edit Distance)

### 1.1 Độ tương đồng chuỗi và ứng dụng trong NLP và sinh học

Bài toán đo độ tương đồng chuỗi xuất hiện trong nhiều tác vụ **(L1 S2, L1 S7)**:

- **Sửa lỗi chính tả (Spell correction).** Nếu người dùng gõ `"graffe"`, từ ứng viên nào — `graf`, `graft`, `grail`, hay `giraffe` — gần nhất với chuỗi họ đã gõ? **(L1 S2)**.
- **Sinh học tính toán (Computational biology).** Cho hai chuỗi bazơ nucleotide (`A`, `C`, `G`, `T`), chẳng hạn `AGGCTATCACCTGACCTCCAGGCCGATGCCC` và `TAGCTATCACGACCGCGGTCGATTTGCCCGAC`, ta cần tìm một phép dóng hàng (alignment) ở mức ký tự ghép mỗi chữ cái với một chữ cái hoặc một khoảng trống (gap, `-`):

```text
-AGGCTATCACCTGACCTCCAGGCCGA--TGCCC---
TAG-CTATCAC--GACCGC--GGTCGATTTGCCCGAC
```

**(L1 S2, L1 S6)**.
- **Đánh giá dịch máy (MT) và nhận dạng tiếng nói.** Edit distance ở mức từ so sánh giả thuyết hệ thống $H$ với câu tham chiếu của con người $R$ bằng cách đếm số phép thay thế (`S`), chèn (`I`) và xóa (`D`) từ **(L1 S7)**:

```text
R: Spokesman confirms     senior government adviser was shot
H: Spokesman said     the senior            adviser was shot dead
             S        I              D                        I
```

**(L1 S7)**.
- **Trích xuất thực thể có tên (NER) và đồng tham chiếu thực thể (Entity coreference).** Edit distance mức từ giúp nhận ra các biến thể bề mặt như `IBM Inc.` so với `IBM`, hay `Stanford President John Hennessy` so với `Stanford University President John Hennessy`, chỉ khác nhau đúng một từ và nhiều khả năng cùng chỉ một thực thể **(L1 S7)**.

### 1.2 Phép chỉnh sửa, dóng hàng và chi phí Levenshtein

**Khoảng cách chỉnh sửa tối thiểu (minimum edit distance)** giữa hai chuỗi là số lượng (hoặc tổng chi phí) nhỏ nhất của các phép chỉnh sửa — **chèn (insertion)**, **xóa (deletion)** và **thay thế (substitution)** — cần để biến đổi chuỗi này thành chuỗi kia **(L1 S3)**. Dù có thể xét các phép phức tạp hơn như đảo vị trí (transposition) hay dịch chuyển xa, edit distance chuẩn chỉ giới hạn ở ba phép cơ bản này **(transcript L1 S3)**.

Xét phép biến đổi `"intention"` thành `"execution"` qua dóng hàng sau, trong đó `*` biểu diễn khoảng trống (xóa khỏi chuỗi nguồn nếu nằm ở hàng đích, hoặc chèn vào chuỗi nguồn nếu nằm ở hàng nguồn) **(L1 S4–S5)**:

```text
I N T E * N T I O N
| | | | | | | | | |
* E X E C U T I O N
d s s   i s
```

Đọc từ trái sang phải **(L1 S4–S5)**:

1. Xóa `I` (`d`).
2. Thay thế `N` bằng `E` (`s`).
3. Thay thế `T` bằng `X` (`s`).
4. Khớp `E` với `E` (không tốn phép sửa).
5. Chèn `C` (`i`).
6. Thay thế `N` bằng `U` (`s`).
7. Khớp `T`, `I`, `O`, `N` với `T`, `I`, `O`, `N` (không tốn phép sửa).

Tùy theo mô hình chi phí **(L1 S5)**:

- **Chi phí đơn vị (1/1/1).** Nếu chèn, xóa và thay thế đều có chi phí $1$, khoảng cách chỉnh sửa là $1 + 1 + 1 + 1 + 1 = 5$ **(L1 S5)**.
- **Khoảng cách Levenshtein (1/1/2).** Với trọng số Levenshtein được dùng xuyên suốt bài giảng này, phép chèn và xóa có chi phí $1$, còn phép thay thế có chi phí $2$ (tương ứng một lần xóa rồi một lần chèn). Với ba phép thay thế, một phép xóa và một phép chèn, khoảng cách là $1 + 2 + 2 + 1 + 2 = 8$ **(L1 S5)**.

### 1.3 Minimum edit distance như bài toán tìm kiếm và định nghĩa tiền tố hình thức

Bài toán tìm khoảng cách chỉnh sửa tối thiểu có thể xem như bài toán tìm kiếm trên đồ thị **(L1 S8)**:

- **Trạng thái đầu (initial state):** từ nguồn cần biến đổi (ví dụ: `"intention"`).
- **Toán tử (operators):** xóa, chèn, thay thế.
- **Trạng thái đích (goal state):** từ đích cần đạt tới (ví dụ: `"execution"`).
- **Chi phí đường đi (path cost):** tổng chi phí các phép chỉnh sửa mà ta muốn cực tiểu hóa.

```mermaid
flowchart TD
    S["intention"] -->|Del| A["ntention"]
    S -->|Ins| B["eintention"]
    S -->|Sub| C["entention"]
```

**(L1 S8)**.

Tuy nhiên, không gian mọi dãy chỉnh sửa là khổng lồ nên không thể duyệt một cách ngây thơ **(L1 S9)**. Điểm mấu chốt là rất nhiều dãy chỉnh sửa khác nhau đi tới cùng một trạng thái trung gian; ta không cần lưu tất cả đường đi tới một trạng thái lặp lại, mà chỉ cần giữ **đường đi ngắn nhất** dẫn tới trạng thái đó **(L1 S9)**.

Để hình thức hóa không gian trạng thái này, với hai chuỗi $X$ độ dài $n$ và $Y$ độ dài $m$, ta định nghĩa $D(i, j)$ là khoảng cách chỉnh sửa giữa tiền tố $X[1..i]$ ($i$ ký tự đầu của $X$) và tiền tố $Y[1..j]$ ($j$ ký tự đầu của $Y$) **(L1 S10)**. Khi đó khoảng cách chỉnh sửa giữa toàn bộ $X$ và $Y$ chính là $D(n, m)$ **(L1 S10)**.

## 2. Tính Khoảng cách Chỉnh sửa Tối thiểu bằng Quy hoạch Động

### 2.1 Tính toán dạng bảng từ dưới lên và hệ thức Levenshtein

**Quy hoạch động (Dynamic Programming, DP)** tính $D(n, m)$ trên bảng bằng cách kết hợp lời giải của các bài toán con nhỏ hơn theo hướng từ dưới lên (bottom-up): ta tính $D(i, j)$ cho các tiền tố $i, j$ nhỏ trước, rồi dùng các giá trị đã lưu để tính $D(i, j)$ lớn hơn **(L2 S2)**.

Đối với khoảng cách Levenshtein (chi phí chèn $1$, xóa $1$, thay thế $2$) **(L2 S3)**:

- **Khởi tạo (điều kiện cơ sở):** biến tiền tố độ dài $i$ của $X$ thành chuỗi rỗng cần $i$ phép xóa, và biến chuỗi rỗng thành tiền tố độ dài $j$ của $Y$ cần $j$ phép chèn:

$$
D(i, 0) = i, \qquad D(0, j) = j
$$

**(L2 S3)**.

- **Hệ thức truy hồi (recurrence relation):** với mỗi $i = 1, \dots, N$ và $j = 1, \dots, M$:

$$
D(i, j) = \min \begin{cases}
D(i - 1, j) + 1 \\
D(i, j - 1) + 1 \\
D(i - 1, j - 1) + \begin{cases} 2 & \text{if } X(i) \neq Y(j) \\ 0 & \text{if } X(i) = Y(j) \end{cases}
\end{cases}
$$

**(L2 S3)**.

- **Điều kiện dừng:** $D(N, M)$ là khoảng cách chỉnh sửa tối thiểu giữa $X$ và $Y$ **(L2 S3)**.

> [!note] Bổ sung (Supplementary) — Đính chính chỉ số và cận vòng lặp
> Lưu ý hai điểm nhỏ chưa nhất quán về ký hiệu trong slide:
> 1. **Đổi nhầm cận vòng lặp:** **(L1 S10)** định nghĩa $X$ dài $n$ và $Y$ dài $m$ với kết quả $D(n, m)$, trong khi mã giả ở **(L2 S3)** và **(L3 S5)** lại viết `For each i = 1...M` và `For each j = 1...N` nhưng vẫn kết thúc ở `D(N, M)`. Trong ví dụ `"intention"` $\to$ `"execution"`, cả hai chuỗi đều dài $9$ nên $N = M = 9$ che khuất lỗi này. Khi cài đặt cho hai chuỗi có độ dài khác nhau, cần lặp $i = 1 \dots |X|$ (hàng, $N$) và $j = 1 \dots |Y|$ (cột, $M$), rồi trả về $D(N, M)$.
> 2. **Hướng gốc tọa độ:** Trong các slide NLP **(L2 S4–S7, L3 S3–S4)**, chỉ số hàng $i$ tăng **lên trên** từ `#` ($i = 0$) ở góc dưới-trái lên `N` ($i = 9$) ở trên cùng, còn cột $j$ tăng **sang phải** từ `#` ($j = 0$) tới `N` ($j = 9$). Vì vậy `D(i-1, j)` (xóa từ $X$) nằm ngay **bên dưới** `D(i, j)`, và `D(i, j-1)` (chèn từ $Y$) nằm ngay **bên trái** — điều này giải thích vì sao con trỏ truy vết cho phép xóa được đặt tên là `DOWN` trong **(L3 S5)**.

### 2.2 Đi từng bước trên bảng: `intention` sang `execution`

Trong **(L2 S4–S6)**, bảng được khởi tạo với $D(0,0) = 0$ ở góc dưới-trái (`#`, `#`), cột $j = 0$ điền từ $1$ đến $9$ ứng với `INTENTION`, và hàng $i = 0$ điền từ $1$ đến $9$ ứng với `EXECUTION`.

- **Ô $(1, 1)$ (`I` $\to$ `E`):** Lấy giá trị nhỏ nhất trong ba khả năng: xóa `I` ($D(0, 1) + 1 = 1 + 1 = 2$), chèn `E` ($D(1, 0) + 1 = 1 + 1 = 2$), hoặc thay thế `I` $\to$ `E` ($D(0, 0) + 2 = 0 + 2 = 2$), thu được $D(1, 1) = 2$ **(transcript L2 S5)**.
- **Ô $(2, 1)$ (`IN` $\to$ `E`):** Giá trị nhỏ nhất của $D(1, 1) + 1 = 3$, $D(2, 0) + 1 = 3$, và $D(1, 0) + 2 = 3$, cho $D(2, 1) = 3$ **(transcript L2 S5)**.
- **Ô $(4, 3)$ (`INTE` $\to$ `EXE`):** Vì `X(4) = 'E'` khớp `Y(3) = 'E'`, bước đi chéo cộng thêm $0$: $D(3, 2) + 0 = 5$, tốt hơn xóa ($D(3, 3) + 1 = 7$) và bằng chèn ($D(4, 2) + 1 = 5$) **(L2 S7, L3 S4)**.

Tiếp tục điền toàn bộ các hàng và cột ta thu được bảng DP hoàn chỉnh **(L2 S7)** (các số in đậm đánh dấu đường đi tối ưu được tô nổi bật trong **(L2 S7)**):

| $X \backslash Y$ | `#` | `E` | `X` | `E` | `C` | `U` | `T` | `I` | `O` | `N` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `N` | 9 | 8 | 9 | 10 | 11 | 12 | 11 | 10 | 9 | **8** |
| `O` | 8 | 7 | 8 | 9 | 10 | 11 | 10 | 9 | **8** | 9 |
| `I` | 7 | 6 | 7 | 8 | 9 | 10 | 9 | **8** | 9 | 10 |
| `T` | 6 | 5 | 6 | 7 | 8 | 9 | **8** | 9 | 10 | 11 |
| `N` | 5 | 4 | 5 | 6 | 7 | **8** | 9 | 10 | 11 | 10 |
| `E` | 4 | 3 | 4 | **5** | **6** | 7 | 8 | 9 | 10 | 9 |
| `T` | 3 | 4 | **5** | 6 | 7 | 8 | 7 | 8 | 9 | 8 |
| `N` | 2 | **3** | 4 | 5 | 6 | 7 | 8 | 7 | 8 | 7 |
| `I` | **1** | 2 | 3 | 4 | 5 | 6 | 7 | 6 | 7 | 8 |
| `#` | **0** | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |

Góc trên-phải cho $D(9, 9) = 8$, khẳng định khoảng cách chỉnh sửa Levenshtein giữa `"intention"` và `"execution"` là $8$ **(L2 S7)**.

## 3. Truy vết để Tính Dóng hàng (Backtrace for Computing Alignments)

### 3.1 Con trỏ truy vết và cấu trúc con tối ưu

Chỉ biết con số khoảng cách chỉnh sửa thường là chưa đủ; các ứng dụng từ kiểm tra chính tả đến dịch máy và sinh học tính toán đều cần **dóng hàng mức ký tự** để biết ký hiệu nào trong $X$ tương ứng với ký hiệu nào trong $Y$ **(L3 S2)**. Ta khôi phục dóng hàng bằng cách lưu con trỏ **truy vết (backtrace)** $\text{ptr}(i, j)$ mỗi khi điền ô $(i, j)$, ghi nhận ô tiền nhiệm nào đạt giá trị nhỏ nhất **(L3 S2, L3 S5)**:

$$
\text{ptr}(i, j) = \begin{cases}
\text{LEFT} & \text{if } D(i, j) = D(i, j - 1) + 1 \quad (\text{insertion}) \\
\text{DOWN} & \text{if } D(i, j) = D(i - 1, j) + 1 \quad (\text{deletion}) \\
\text{DIAG} & \text{if } D(i, j) = D(i - 1, j - 1) + c(i, j) \quad (\text{substitution / match})
\end{cases}
$$

trong đó $c(i, j) = 2$ nếu $X(i) \neq Y(j)$ và $0$ nếu $X(i) = Y(j)$ **(L3 S5)**.

Trong **(L3 S4)**, nhiều mũi tên thường hòa nhau ở một ô (ví dụ, `D(1, 1) = 2` có cả `↙ ← ↓`, trong khi `D(4, 1) = 3` (`INTE` $\to$ `E`) chỉ đến từ `↙` vì khớp `E == E` tốn $0$). Truy vết ngược từ góc trên-phải $(9, 9) = 8$ theo đường tô xám `(9,9) → (8,8) → (7,7) → (6,6) → (5,5) → (4,4) → (4,3) → (3,2) → (2,1) → (1,0) → (0,0)` cho ra dóng hàng ở **(L3 S7)**:

- `(0, 0) → (1, 0)`: xóa `I` (chi phí $+1$)
- `(1, 0) → (2, 1)`: thay thế `N → E` (chi phí $+2$)
- `(2, 1) → (3, 2)`: thay thế `T → X` (chi phí $+2$)
- `(3, 2) → (4, 3)`: khớp `E == E` (chi phí $+0$)
- `(4, 3) → (4, 4)`: chèn `C` (chi phí $+1$)
- `(4, 4) → (5, 5)`: thay thế `N → U` (chi phí $+2$)
- `(5, 5) → (9, 9)`: khớp `T, I, O, N` (chi phí $+0$)

Về mặt hình học, mọi đường đi không giảm từ $(0, 0)$ tới $(N, M)$ trong ma trận khoảng cách đều tương ứng với một dóng hàng hợp lệ giữa hai chuỗi, và quy hoạch động hoạt động được vì **một dóng hàng tối ưu được cấu thành từ các dóng hàng con tối ưu** (tính chất cấu trúc con tối ưu — optimal substructure) **(L3 S6)**.

### 3.2 Phân tích độ phức tạp

Với hai chuỗi độ dài $n$ và $m$ **(L3 S8)**:

- **Độ phức tạp thời gian:** $O(nm)$, do ma trận $(n+1) \times (m+1)$ có $O(nm)$ ô và mỗi ô tính trong $O(1)$.
- **Độ phức tạp không gian:** $O(nm)$ để lưu ma trận khoảng cách và bảng con trỏ truy vết.
- **Thời gian truy vết:** $O(n + m)$, vì mỗi bước giảm $i$, $j$, hoặc cả hai đi $1$; nhiều nhất có $n$ phép xóa và $m$ phép chèn dọc theo một đường dóng hàng.

### 3.3 Bổ sung (Supplementary) — Cài đặt Python cho DP Levenshtein và truy vết

> [!example] Bổ sung (Supplementary) — Cài đặt DP và truy vết chạy được bằng thư viện chuẩn Python
> Đoạn mã độc lập sau cài đặt khoảng cách chỉnh sửa tối thiểu Levenshtein (chi phí `ins=1`, `del=1`, `sub=2`) kèm con trỏ truy vết, tái lập chính xác khoảng cách $8$ và dóng hàng trong bài giảng cho `"intention"` $\to$ `"execution"`.
>
> ```python
> def levenshtein_align(source: str, target: str, ins_cost=1, del_cost=1, sub_cost=2):
>     n, m = len(source), len(target)
>     D = [[0] * (m + 1) for _ in range(n + 1)]
>     ptr = [[""] * (m + 1) for _ in range(n + 1)]
>     for i in range(1, n + 1):
>         D[i][0] = D[i - 1][0] + del_cost
>         ptr[i][0] = "DOWN"
>     for j in range(1, m + 1):
>         D[0][j] = D[0][j - 1] + ins_cost
>         ptr[0][j] = "LEFT"
> 
>     for i in range(1, n + 1):
>         for j in range(1, m + 1):
>             diag_cost = 0 if source[i - 1] == target[j - 1] else sub_cost
>             # Tie-breaking order (DIAG, LEFT, DOWN) recovers the lecture alignment.
>             candidates = [
>                 (D[i - 1][j - 1] + diag_cost, "DIAG"),
>                 (D[i][j - 1] + ins_cost, "LEFT"),
>                 (D[i - 1][j] + del_cost, "DOWN"),
>             ]
>             D[i][j], ptr[i][j] = min(candidates, key=lambda item: item[0])
> 
>     src_aln, tgt_aln, ops = [], [], []
>     i, j = n, m
>     while i > 0 or j > 0:
>         move = ptr[i][j]
>         if move == "DIAG":
>             src_aln.append(source[i - 1])
>             tgt_aln.append(target[j - 1])
>             ops.append(" " if source[i - 1] == target[j - 1] else "s")
>             i -= 1
>             j -= 1
>         elif move == "LEFT":
>             src_aln.append("*")
>             tgt_aln.append(target[j - 1])
>             ops.append("i")
>             j -= 1
>         else:
>             src_aln.append(source[i - 1])
>             tgt_aln.append("*")
>             ops.append("d")
>             i -= 1
> 
>     return (
>         D[n][m],
>         "".join(reversed(src_aln)),
>         "".join(reversed(tgt_aln)),
>         "".join(reversed(ops)),
>     )
> 
> 
> dist, s_aln, t_aln, ops = levenshtein_align("intention", "execution")
> print("Levenshtein distance:", dist)
> print("Source:", " ".join(s_aln))
> print("Target:", " ".join(t_aln))
> print("Ops:   ", " ".join(ops).rstrip())
> # Levenshtein distance: 8
> # Source: i n t e * n t i o n
> # Target: * e x e c u t i o n
> # Ops:    d s s   i s
> ```

## 4. Khoảng cách Chỉnh sửa Tối thiểu Có Trọng số (Weighted Minimum Edit Distance)

### 4.1 Động lực và ma trận nhầm lẫn lỗi chính tả

Chi phí đồng nhất thường không phản ánh đúng thực tế **(L4 S2)**:

- **Trong sửa lỗi chính tả**, một số chữ cái dễ bị gõ nhầm hoặc thay thế cho nhau hơn hẳn các chữ cái khác — do nhầm lẫn giữa các nguyên âm, các phím nằm cạnh nhau trên bàn phím, hoặc dùng ngón tay đối xứng ở hai bàn tay **(L4 S2, transcript L4 S3)**.
- **Trong sinh học tính toán**, một số phép chèn, xóa hoặc đột biến thay thế nucleotide/amino-acid xảy ra thường xuyên hơn do ràng buộc sinh hóa và tiến hóa **(L4 S2)**.

Để mô hình hóa tần suất lỗi thực nghiệm trong chính tả, **(L4 S3)** trình bày một **ma trận nhầm lẫn (confusion matrix)** cho lỗi chính tả (`sub[X, Y]` = số lần thực nghiệm gõ nhầm chữ cái sai $X$ thay cho chữ cái đúng $Y$): chẳng hạn, `e` thường bị nhầm với `a` (`388` lần gõ `e` thay `a`, `342` lần gõ `a` thay `e`), `i` (`146`), và `o` (`116`), trong khi `a` và `b` hầu như không bao giờ bị nhầm với nhau (`0`) **(L4 S3)**.

### 4.2 Hệ thức có trọng số và nguồn gốc tên gọi "dynamic programming"

Khoảng cách chỉnh sửa tối thiểu có trọng số thay các hằng số chi phí bằng các bảng tra cứu `del[x(i)]`, `ins[y(j)]` và `sub[x(i), y(j)]` **(L4 S5)**:

- **Khởi tạo:**

$$
D(0, 0) = 0, \qquad D(i, 0) = D(i - 1, 0) + \text{del}[x(i)], \qquad D(0, j) = D(0, j - 1) + \text{ins}[y(j)]
$$

- **Hệ thức truy hồi:**

$$
D(i, j) = \min \begin{cases}
D(i - 1, j) + \text{del}[x(i)] \\
D(i, j - 1) + \text{ins}[y(j)] \\
D(i - 1, j - 1) + \text{sub}[x(i), y(j)]
\end{cases}
$$

- **Điều kiện dừng:** $D(N, M)$ là khoảng cách chỉnh sửa có trọng số **(L4 S5)**.

> [!note] Bổ sung (Supplementary) — Cận chỉ số trong khởi tạo có trọng số
> Trên slide **(L4 S5)**, điều kiện biên được in là `1 < i <= N` và `1 < j <= M`; về mặt toán học phải là $1 \le i \le N$ và $1 \le j \le M$ để $D(1, 0)$ và $D(0, 1)$ được tính từ $D(0, 0) = 0$. Ngoài ra, khi $x(i) = y(j)$, quy ước khoảng cách chuẩn đặt $\text{sub}[x(i), y(j)] = 0$.

Về bối cảnh lịch sử, Richard Bellman kể lại trong cuốn tự truyện năm 1984 (*Eye of the Hurricane*) rằng ông đặt tên **"dynamic programming"** vào thập niên 1950 như một lựa chọn truyền thông: Bộ trưởng Quốc phòng khi đó rất ghét chữ "research" (nghiên cứu), còn chữ "dynamic" diễn tả được tính đa giai đoạn (multistage) của phương pháp và không thể mang sắc thái tiêu cực **(L4 S6)**.

## 5. Khoảng cách Chỉnh sửa Tối thiểu trong Sinh học Tính toán

### 5.1 Cực đại hóa độ tương đồng và dóng hàng toàn cục Needleman-Wunsch

Trong sinh học tính toán, dóng hàng chuỗi được dùng để so sánh gen giữa các loài (tìm vùng bảo tồn, xác định chức năng gen, khám phá động lực tiến hóa), lắp ghép các đoạn đọc DNA trong giải trình tự, và so sánh giữa các cá thể để phát hiện đột biến **(L5 S2–S3)**.

Có một sự chuyển dịch quy ước quan trọng giữa hai lĩnh vực **(L5 S4)**:

- **NLP** thường cực tiểu hóa **khoảng cách (distance)** (dùng phạt/trọng số).
- **Sinh học tính toán** thường cực đại hóa **độ tương đồng (similarity)** (dùng điểm số — score: điểm dương cho khớp và phạt cho không khớp/khoảng trống).

Phiên bản sinh học tương ứng với edit distance có trọng số toàn cục là **thuật toán Needleman-Wunsch** **(L5 S5)**:

- **Khởi tạo:** $D(i, 0) = -i \cdot d$ và $D(0, j) = -j \cdot d$, với $d > 0$ là mức phạt khoảng trống tuyến tính **(L5 S5)**.
- **Hệ thức truy hồi:**

$$
D(i, j) = \max \begin{cases}
D(i - 1, j) - d \\
D(i, j - 1) - d \\
D(i - 1, j - 1) + s[x(i), y(j)]
\end{cases}
$$

trong đó $s[x(i), y(j)]$ là điểm thay thế/khớp **(L5 S5)**.
- **Điều kiện dừng:** $D(N, M)$ là điểm dóng hàng toàn cục tối ưu **(L5 S5)** (lưu ý slide ghi "is distance" do sao chép lại từ L2/L4, dù Needleman-Wunsch thực chất cực đại hóa điểm tương đồng).
- **Hướng ma trận:** Khác với các bảng góc dưới-trái trong NLP **(L2–L3)**, ma trận Needleman-Wunsch đặt gốc tọa độ $(0, 0)$ ở **góc trên-trái** **(L5 S6)**.

### 5.2 Phát hiện chồng lấp (dóng hàng bán toàn cục / overlap detection)

Trong lắp ghép giải trình tự DNA (dóng hàng hai đoạn đọc — reads — chồng lấp nhau ở phần đuôi/đầu) hoặc tìm một gen ngắn (ví dụ gen chuột) nằm lọt bên trong một chuỗi dài hơn nhiều (ví dụ nhiễm sắc thể người), ta muốn **không phạt các khoảng trống ở đầu và cuối** của phép dóng hàng **(L5 S7–S8)**:

```text
----------CTATCACCTGACCTCCAGGCCGATGCCCCTTCCGGC
GCGAGTTCATCTATCAC--GACCGC--GGTCG--------------
```

**(L5 S7)**.

Biến thể **phát hiện chồng lấp (overlap detection)** chỉ sửa hai chỗ nhỏ trong Needleman-Wunsch **(L5 S9)**:

1. **Khởi tạo:** đặt $F(i, 0) = 0$ và $F(0, j) = 0$ với mọi $i, j$, nhờ đó bắt đầu dóng hàng ở giữa một trong hai chuỗi không bị trừ điểm khoảng trống đầu chuỗi **(L5 S9)**.
2. **Điều kiện dừng:** thay vì lấy $F(M, N)$, lấy giá trị lớn nhất trên toàn bộ hàng cuối và cột cuối để khoảng trống ở cuối chuỗi không bị phạt:

$$
F_{\text{OPT}} = \max \left( \max_i F(i, N), \; \max_j F(M, j) \right)
$$

rồi truy vết ngược từ ô biên đạt cực đại đó **(L5 S9)**.

### 5.3 Dóng hàng cục bộ Smith-Waterman

Tổng quát hơn nữa, bài toán **dóng hàng cục bộ (local alignment)** tìm hai chuỗi con $x'$ của $x = x_1 \dots x_M$ và $y'$ của $y = y_1 \dots y_N$ có điểm dóng hàng toàn cục tối ưu cao nhất — chẳng hạn tìm đoạn chung `cccggg` giữa `aaaacccccggggtta` và `ttcccgggaaccaacc` mà bỏ qua các vùng rìa không khớp **(L5 S10–S11)**.

**Thuật toán Smith-Waterman** điều chỉnh Needleman-Wunsch như sau **(L5 S11–S12)**:

- **Khởi tạo:** $F(0, j) = 0$ và $F(i, 0) = 0$ **(L5 S11)**.
- **Hệ thức truy hồi (lặp):** bổ sung hằng số $0$ vào phép $\max$, đặt lại về không bất kỳ tiền tố nào có điểm âm để dóng hàng có thể bắt đầu lại tại bất kỳ vị trí nào trong ma trận **(L5 S11)**:

$$
F(i, j) = \max \begin{cases}
0 \\
F(i - 1, j) - d \\
F(i, j - 1) - d \\
F(i - 1, j - 1) + s(x_i, y_j)
\end{cases}
$$

- **Điều kiện dừng:**
  1. Nếu chỉ muốn **dóng hàng cục bộ tốt nhất**, tính $F_{\text{OPT}} = \max_{i,j} F(i, j)$ trên toàn ma trận và truy vết ngược từ ô đó cho đến khi gặp $0$ **(L5 S12)**.
  2. Nếu muốn tìm **mọi dóng hàng cục bộ có điểm $> t$** bằng cách truy vết từ mọi ô có $F(i, j) > t$, bài toán trở nên phức tạp hơn do các **dóng hàng cục bộ chồng lấp** nhập chung đường đi khi truy vết **(L5 S12)**.

**(L5 S13–S16)** minh họa trên $X = \text{ATCAT}$ và $Y = \text{ATTATC}$ với điểm khớp $+1$ và phạt không khớp/khoảng trống $d = 1$ ($-1$ cho xóa, chèn hoặc thay thế). Có hai ô đạt cực đại $F_{\text{OPT}} = 3$ **(L5 S14–S16)**:

1. Ô $(5, 5)$ truy vết theo `(5,5) → (4,4) → (3,3) → (2,2) → (1,1) → (0,0)`, dóng hàng `ATCAT` với `ATTAT` (4 vị trí khớp và 1 vị trí không khớp `C`/`T`: $4 - 1 = 3$) **(L5 S15)**.
2. Ô $(3, 6)$ truy vết theo `(3,6) → (2,5) → (1,4) → (0,3)`, dóng hàng `ATC` với `ATC` (3 vị trí khớp chính xác: $3$) **(L5 S16)**.

> [!note] Bổ sung (Supplementary) — Kiểm chứng bảng Smith-Waterman bằng Python
> Chạy đúng hệ thức Smith-Waterman trên $X = \text{ATCAT}$ và $Y = \text{ATTATC}$ (với `match = +1`, `penalty = -1`) xác nhận cả hai điểm kết thúc tối ưu `(3, 6)` và `(5, 5)` đều đạt điểm `3`, đồng thời phát hiện hai sai sót tính nhầm nhỏ trong ma trận trên slide **(L5 S14–S16)**: $F(2, 6)$ phải bằng $1$ (từ $F(2, 5) - 1 = 2 - 1 = 1$, trên slide in `0`) và $F(5, 3)$ phải bằng $1$ (từ khớp `T` với `T` ở $F(4, 2) + 1 = 0 + 1 = 1$, hoặc $F(5, 2) - 1 = 1$, trên slide in `0`). Cả hai đều không ảnh hưởng đến hai dóng hàng tối ưu đạt điểm 3.
>
> ```python
> def smith_waterman(x: str, y: str, match: int = 1, penalty: int = 1):
>     n, m = len(x), len(y)
>     F = [[0] * (m + 1) for _ in range(n + 1)]
>     for i in range(1, n + 1):
>         for j in range(1, m + 1):
>             sub_score = match if x[i - 1] == y[j - 1] else -penalty
>             F[i][j] = max(
>                 0,
>                 F[i - 1][j] - penalty,
>                 F[i][j - 1] - penalty,
>                 F[i - 1][j - 1] + sub_score,
>             )
>     best = max(F[i][j] for i in range(n + 1) for j in range(m + 1))
>     opt_cells = [(i, j) for i in range(n + 1) for j in range(m + 1) if F[i][j] == best]
>     return F, best, opt_cells
> 
> 
> F, best, opt_cells = smith_waterman("ATCAT", "ATTATC")
> print("Best local score:", best)
> print("Optimal endpoints:", opt_cells)
> print("F(2,6), F(5,3):", F[2][6], F[5][3])
> # Best local score: 3
> # Optimal endpoints: [(3, 6), (5, 5)]
> # F(2,6), F(5,3): 1 1
> ```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Edit distance chi phí đơn vị với khoảng cách Levenshtein.** Trong **(L1 S5)**, chi phí đơn vị (1 cho chèn, xóa, thay thế) cho khoảng cách `5` cho `"intention"` $\to$ `"execution"`, còn khoảng cách Levenshtein (thay thế tốn `2`, chèn/xóa tốn `1`) cho `8`. Luôn kiểm tra rõ quy ước trọng số thay thế đang dùng.
- **Tính duy nhất của khoảng cách với tính không duy nhất của dóng hàng tối ưu.** Giá trị minimum edit distance $D(n, m)$ là duy nhất, nhưng có thể có nhiều đường truy vết cùng đạt cực tiểu đó khi xuất hiện các ô hòa giá trị (thấy ở những ô có nhiều mũi tên trong **(L3 S4)** và hai dóng hàng cục bộ đều đạt điểm 3 trong **(L5 S15–S16)**).
- **Hướng bảng (`DOWN` với `UP`).** Trong **(L2–L3)**, $i$ tăng lên trên từ gốc dưới-trái, nên đi ngược từ $(i, j)$ về $(i - 1, j)$ hướng xuống dưới (`DOWN`, phép xóa). Trong Needleman-Wunsch **(L5 S6)** và quy ước ma trận thông thường, $(0, 0)$ ở góc trên-trái nên $(i - 1, j)$ nằm phía trên (`UP`). Đừng nhầm tên hướng mũi tên với phép giảm chỉ số hàng/cột.
- **Khác biệt giữa dóng hàng toàn cục, chồng lấp và cục bộ.** Chỉ ba thay đổi nhỏ phân biệt chúng trong **(L5)**:
  - **Toàn cục (Needleman-Wunsch):** khởi tạo biên $-i\cdot d, -j\cdot d$; không có ngưỡng chặn `0` trong truy hồi; dừng tại $(N, M)$.
  - **Phát hiện chồng lấp:** khởi tạo biên bằng `0`; không có ngưỡng chặn `0`; dừng tại $\max$ dọc hàng cuối hoặc cột cuối.
  - **Cục bộ (Smith-Waterman):** khởi tạo biên bằng `0`; thêm `0` vào trong phép $\max$; dừng tại $\max_{i,j} F(i, j)$ ở bất kỳ đâu trong ma trận.

## Tóm tắt

- Khoảng cách chỉnh sửa tối thiểu lượng hóa độ tương đồng chuỗi bằng tổng chi phí nhỏ nhất của các phép chèn, xóa và thay thế biến đổi $X$ thành $Y$ **(L1 S3–S5)**, ứng dụng trong sửa chính tả, đánh giá dịch máy/nhận dạng tiếng nói, đồng tham chiếu và dóng hàng chuỗi sinh học **(L1 S2, S7)**.
- Quy hoạch động tránh tìm kiếm mũ bằng cách lưu các khoảng cách tiền tố ngắn nhất $D(i, j)$ trong bảng $(n+1)\times(m+1)$ với thời gian $O(nm)$ và không gian $O(nm)$ **(L1 S9–S10, L2 S2–S3, L3 S8)**.
- Con trỏ truy vết (`LEFT`, `DOWN`, `DIAG`) khôi phục một dóng hàng tối ưu trong $O(n + m)$ bước **(L3 S2–S8)**.
- Khoảng cách chỉnh sửa có trọng số đưa tri thức miền vào bảng chi phí, như ma trận nhầm lẫn gõ phím/nguyên âm **(L4 S2–S5)**.
- Sinh học tính toán chuyển sang cực đại hóa điểm tương đồng với Needleman-Wunsch (toàn cục), phát hiện chồng lấp (miễn phạt gap hai đầu) và Smith-Waterman (cục bộ có đặt lại về 0) **(L5 S4–S16)**.

## Câu hỏi ôn tập

1. Vì sao khoảng cách Levenshtein giữa `"intention"` và `"execution"` bằng $8$, trong khi khoảng cách chỉnh sửa chi phí đơn vị bằng $5$?
2. Vì sao quy hoạch động tính được $D(n, m)$ trong $O(nm)$ thay vì phải duyệt hàm mũ toàn bộ các dãy chỉnh sửa?
3. Các con trỏ truy vết (`LEFT`, `DOWN`, `DIAG`) tương ứng với phép chỉnh sửa nào khi khôi phục dóng hàng, và độ dài xấu nhất của đường truy vết là bao nhiêu?
4. Khi nào nên dùng weighted minimum edit distance thay cho chi phí đồng nhất 1/1/2? Nêu một ví dụ trong NLP và một ví dụ trong sinh học từ bài giảng.
5. So sánh Needleman-Wunsch, phát hiện chồng lấp và Smith-Waterman theo ba tiêu chí: (a) khởi tạo biên, (b) hệ thức truy hồi, và (c) ô kết thúc.
6. Trong ví dụ Smith-Waterman (`X = ATCAT`, `Y = ATTATC`, khớp $+1$, không khớp/gap $-1$), vì sao `ATCAT` và `ATTAT` vẫn đạt điểm $3$ dù có cặp `C` và `T` không khớp ở giữa?

> [!question]- Đáp án ngắn
> 1. Theo dóng hàng `INTE*NTION` / `*EXECUTION`, có 1 phép xóa, 1 phép chèn và 3 phép thay thế (cùng 4 vị trí khớp). Với chi phí đơn vị $(1,1,1)$ tổng là $1+1+3(1)=5$; theo Levenshtein $(1,1,2)$ mỗi phép thay thế tốn $2$, cho $1+1+3(2)=8$.
> 2. Nhiều dãy chỉnh sửa khác nhau đi tới cùng một cặp tiền tố $(X[1..i], Y[1..j])$. Nhờ tính chất cấu trúc con tối ưu, chỉ cần giữ chi phí nhỏ nhất $D(i, j)$ cho mỗi trạng thái, thu gọn không gian trạng thái còn $(n+1)(m+1)$ ô, mỗi ô tính trong $O(1)$.
> 3. `LEFT` ($(i,j) \to (i,j-1)$) ứng với chèn $Y(j)$; `DOWN` ($(i,j) \to (i-1,j)$) ứng với xóa $X(i)$; `DIAG` ($(i,j) \to (i-1,j-1)$) ứng với khớp hoặc thay thế $X(i)$ và $Y(j)$. Vì mỗi bước làm giảm $i+j$ ít nhất $1$, truy vết mất $O(n+m)$ bước.
> 4. Trong sửa lỗi chính tả NLP, ma trận nhầm lẫn phản ánh các lỗi nguyên âm hoặc phím kề nhau hay gặp (như `e` $\leftrightarrow$ `a`) để lỗi tự nhiên tốn ít chi phí hơn. Trong sinh học, một số đột biến hoặc sự kiện chèn/xóa xảy ra phổ biến hơn theo cơ chế tiến hóa.
> 5. **Needleman-Wunsch:** khởi tạo biên $-i\cdot d, -j\cdot d$, lấy cực đại trên 3 ô trước, kết thúc ở $(N,M)$. **Phát hiện chồng lấp:** khởi tạo biên bằng $0$, lấy cực đại trên 3 ô trước, kết thúc ở $\max$ dọc hàng cuối hoặc cột cuối. **Smith-Waterman:** khởi tạo biên bằng $0$, thêm $0$ vào phép $\max$ để bỏ tiền tố âm, kết thúc ở $\max_{i,j} F(i,j)$ bất kỳ đâu trong ma trận.
> 6. `A=A` ($+1$), `T=T` ($+1$), `C!=T` ($-1$, đưa điểm từ $2$ xuống $1 > 0$ nên chuỗi chưa bị cắt về $0$), tiếp tục `A=A` ($+1 \to 2$) và `T=T` ($+1 \to 3$). Vậy 4 cặp khớp trừ 1 cặp lệch cho điểm $3$.

## Tài liệu tham khảo

- Slide và transcript bài giảng: `slides 01-03-define Min Edit (local teaching source)`, `slides 01-03-computingmineditdistance (local teaching source)`, `slides 01-03-backtrace (local teaching source)`, `slides 01-03-weighted (local teaching source)`, `slides 01-03-combio (local teaching source)` (Dan Jurafsky, Stanford CS124 / Coursera NLP, Tuần 1 — lưu trữ nội bộ, không xuất bản).
- Dan Jurafsky & James H. Martin, *Speech and Language Processing*, Chương 2 (Minimum Edit Distance).
- Serafim Batzoglou, các slide về dóng hàng chuỗi (Needleman-Wunsch, phát hiện chồng lấp, Smith-Waterman), được điều chỉnh dùng trong L3 và L5.
- Richard Bellman, *Eye of the Hurricane: An Autobiography* (1984), trích dẫn trong L4 S6.

---

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
