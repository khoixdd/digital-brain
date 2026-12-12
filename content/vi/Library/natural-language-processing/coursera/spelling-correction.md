---
title: Coursera 2.2 — Sửa lỗi Chính tả và Mô hình Kênh Nhiễu (Spelling Correction)
note_id: natural-language-processing-coursera-spelling-correction
lang: vi
type: article
order: 22
sources:
  - slides 02-02-spell Correction Task (local teaching source) (slides 1–8)
  - slides 02-02-noisychannel (local teaching source) (slides 1–23)
  - slides 02-02-real World Spell Correct (local teaching source) (slides 1–11)
  - slides 02-02-Stateofthe Art Systems (local teaching source) (slides 1–8)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 1533fe8098dd
tags:
  - natural-language-processing
  - coursera
  - nlp
  - spelling-correction
  - noisy-channel
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bốn bộ slide bài giảng Coursera của Dan Jurafsky (kèm bản chép lời giảng dạy):
> - **L1:** `slides 02-02-spell Correction Task (local teaching source)` (slide 1–8)
> - **L2:** `slides 02-02-noisychannel (local teaching source)` (slide 1–23)
> - **L3:** `slides 02-02-real World Spell Correct (local teaching source)` (slide 1–11)
> - **L4:** `slides 02-02-Stateofthe Art Systems (local teaching source)` (slide 1–8)
>
> Ký hiệu dạng **(L2 S16)** trỏ tới Bài 2, Slide 16.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung slide và lời giảng kèm tham chiếu slide. Các khối hoặc mục có tiêu đề **Bổ sung (Supplementary)** chứa phần giải thích thêm, code minh họa và ghi chú triển khai phục vụ tự học; chúng không nằm trong slide.
> **Trạng thái duyệt.** Được tạo từ tài liệu bài giảng, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Học phần này trình bày bài toán **phát hiện và sửa lỗi chính tả** như một bài toán xác suất ứng dụng xây dựng trên khoảng cách chỉnh sửa (edit distance) và mô hình ngôn ngữ $n$-gram. Bắt đầu từ sự phân biệt giữa lỗi phi từ (non-word error) và lỗi từ có thật (real-word error) **(L1)**, bài học xây dựng **mô hình kênh nhiễu (noisy channel model)** dựa trên định lý Bayes, sinh ứng viên theo khoảng cách Damerau-Levenshtein, xác suất lỗi từ ma trận nhầm lẫn (confusion matrix), và tiên nghiệm từ mô hình ngôn ngữ unigram/bigram **(L2)**. Tiếp theo, khung kênh nhiễu được mở rộng sang **sửa lỗi từ có thật** thông qua lưới ứng viên ở mức câu và giả định tối đa một lỗi mỗi câu **(L3)**, trước khi giới thiệu các cải tiến **hệ thống hiện đại (state-of-the-art)**: phân tầng giao diện HCI theo độ tin cậy, trọng số hóa mô hình ngôn ngữ ($\lambda$), đối chiếu ngữ âm Metaphone, phép sửa đa ký tự có xét bàn phím, và bộ phân loại theo từng cặp từ dễ nhầm **(L4)**.

**Mục tiêu học tập.** Sau bài học này, bạn có thể:

- Phân biệt **lỗi phi từ (non-word error)** với **lỗi từ có thật (real-word error)** (lỗi gõ phím và lỗi nhận thức/đồng âm) và giải thích vì sao tra từ điển chỉ phát hiện được loại thứ nhất **(L1 S4, S6–S7)**.
- Suy diễn **phương trình kênh nhiễu** $\hat{w} = \arg\max_{w \in V} P(x \mid w) P(w)$ từ định lý Bayes và nêu rõ vai trò của **mô hình kênh (mô hình lỗi)** và **tiên nghiệm mô hình ngôn ngữ** **(L2 S3)**.
- Sinh các từ ứng viên bằng **khoảng cách chỉnh sửa Damerau-Levenshtein** (chèn, xóa, thay thế và hoán vị hai ký tự kề nhau) và tính xác suất kênh đơn lỗi từ ma trận nhầm lẫn **(L2 S7–S9, S13–S16)**.
- Giải thích vì sao tiên nghiệm unigram có thể chọn sai ở ví dụ `acress` (`across` thay vì `actress`) và cách ngữ cảnh bigram giải quyết nhập nhằng này **(L2 S18–S20)**.
- Phát biểu bài toán **sửa lỗi từ có thật** dưới dạng chọn chuỗi với xác suất không lỗi $P(w \mid w)$ theo giả định đơn giản hóa **một lỗi mỗi câu** **(L3 S4–S10)**.
- Mô tả các cải tiến hiện đại: ngưỡng tin cậy HCI, trọng số mũ $P(w)^\lambda$, đối chiếu phát âm Metaphone, phép sửa nhiều ký tự, khoảng cách phím/đối xứng tay trên bàn phím, và bộ phân loại riêng cho cặp từ dễ nhầm **(L4 S2–S8)**.

## 1. Bài toán Sửa lỗi Chính tả (L1)

### 1.1 Ứng dụng và các bài toán con

Sửa lỗi chính tả xuất hiện rộng rãi trong các ứng dụng văn bản tương tác và tìm kiếm **(L1 S2)**:

- **Trình soạn thảo văn bản (word processing):** đánh dấu từ sai không có trong từ điển (ví dụ `"Spell checking is a componant of"` $\rightarrow$ gợi ý `"component"`) và có thể tự động thay thế.
- **Tìm kiếm web (web search):** âm thầm sửa hoặc gợi ý truy vấn đúng cho người dùng (ví dụ `"natural langage processing"` $\rightarrow$ *"Showing results for natural language processing"*).
- **Điện thoại và nhắn tin:** phát hiện và tự động sửa lỗi gõ trên bàn phím cảm ứng nhỏ (ví dụ `"Sorry, running layr"` $\rightarrow$ `"late"`).

Bài toán tổng thể được tách thành hai tác vụ con **(L1 S3)**:

1. **Phát hiện lỗi chính tả (spelling error detection):** quyết định xem một token được gõ (hoặc một từ trong ngữ cảnh) có phải là lỗi hay không.
2. **Sửa lỗi chính tả (spelling error correction):** chọn hoặc đề xuất phương án sửa khi đã xác định có lỗi, với ba chế độ tương tác **(L1 S3)**:
   - **Tự động sửa (autocorrect):** tự thay thế khi độ tin cậy rất cao (ví dụ `hte` $\rightarrow$ `the`).
   - **Gợi ý một phương án sửa (suggest a correction):** đề xuất ứng viên tốt nhất để người dùng xác nhận.
   - **Danh sách gợi ý (suggestion lists):** hiển thị nhiều ứng viên đã xếp hạng để người dùng tự chọn.

### 1.2 Phân loại lỗi và tỷ lệ lỗi thực tế

Lỗi chính tả chia thành hai nhóm chính **(L1 S4)**:

- **Lỗi phi từ (non-word errors):** chuỗi ký tự được gõ không phải là một từ hợp lệ trong từ vựng ngôn ngữ (ví dụ `graffe` $\rightarrow$ `giraffe`).
- **Lỗi từ có thật (real-word errors):** chuỗi được gõ *vẫn là* một từ hợp lệ trong từ điển, khiến việc phát hiện khó hơn nhiều. Nhóm này gồm hai cơ chế **(L1 S4)**:
  - **Lỗi đánh máy (typographical errors):** bấm nhầm phím biến từ đúng này thành một từ có thật khác (ví dụ `three` $\rightarrow$ `there`).
  - **Lỗi nhận thức / đồng âm (cognitive errors / homophones):** người viết nhầm các từ phát âm giống nhau hoặc dễ lẫn về mặt khái niệm (ví dụ `piece` $\rightarrow$ `peace`, `too` $\rightarrow$ `two`).

Tỷ lệ lỗi quan sát được thay đổi mạnh theo môi trường gõ và việc có cho phép dùng phím backspace hay không **(L1 S5)**:

| Tỷ lệ | Ngữ cảnh / tác vụ | Nguồn trích dẫn |
| --- | --- | --- |
| $26\%$ | Truy vấn tìm kiếm web | Wang et al. (2003) |
| $13\%$ | Gõ lại văn bản không dùng backspace (tiếng Anh & tiếng Đức) | Whitelaw et al. |
| $7\%$ | Từ được người dùng tự sửa khi gõ trên thiết bị cầm tay | Soukoreff & MacKenzie (2003) |
| $2\%$ | Từ còn sót lỗi trên thiết bị cầm tay | Soukoreff & MacKenzie (2003) |
| $1\text{--}2\%$ | Gõ lại văn bản trên bàn phím thông thường | Kane & Wobbrock (2007); Grudin et al. (1983) |

### 1.3 Quy trình tổng quát cho lỗi phi từ và lỗi từ có thật

- **Quy trình cho lỗi phi từ (L1 S6):**
  1. *Phát hiện:* mọi từ không có trong từ điển bị xem là lỗi (từ điển càng lớn thì càng ít báo nhầm các từ hiếm hợp lệ).
  2. *Sinh ứng viên:* tìm các từ có thật gần giống chuỗi lỗi.
  3. *Lựa chọn:* chọn ứng viên tốt nhất theo khoảng cách chỉnh sửa có trọng số nhỏ nhất hoặc xác suất kênh nhiễu cao nhất.
- **Quy trình cho lỗi từ có thật (L1 S7):**
  1. Vì bản thân từ sai vẫn nằm trong từ điển nên không thể dùng tra cứu từ điển; thay vào đó, ta sinh tập ứng viên cho **từng từ $w$ trong câu** (các từ có phát âm tương tự, chính tả tương tự, và đặc biệt phải **bao gồm chính $w$**, vì phần lớn từ trong câu là gõ đúng).
  2. Chọn ứng viên tối ưu theo ngữ cảnh bằng **mô hình kênh nhiễu** hoặc **bộ phân loại (classifier)**.

## 2. Mô hình Kênh Nhiễu trong Sửa lỗi Chính tả (L2)

### 2.1 Trực giác và phát biểu Bayes

**Mô hình kênh nhiễu (noisy channel model)** — vốn khởi nguồn từ xử lý tiếng nói và viễn thông — giả định rằng một tín hiệu gốc sạch (từ dự định viết $w$) đi qua một môi trường gây méo (máy đánh chữ, bàn phím, hoặc người gõ) và đầu ra là quan sát bị nhiễu $x$ **(L2 S2)**.

```mermaid
flowchart LR
  W["Original word w"] --> C["Noisy channel (typist / keyboard)"]
  C --> X["Observed misspelling x"]
  X --> D["Decoder: argmax_w P(x|w) P(w)"]
```

Để khôi phục từ gốc, bộ giải mã tìm trên toàn bộ từ vựng $w \in V$ giả thuyết có xác suất hậu nghiệm lớn nhất khi đã quan sát thấy chuỗi sai $x$, rồi áp dụng định lý Bayes **(L2 S3)**:

$$\hat{w} = \arg\max_{w \in V} P(w \mid x) = \arg\max_{w \in V} \frac{P(x \mid w)\, P(w)}{P(x)} = \arg\max_{w \in V} P(x \mid w)\, P(w)$$

Vì $P(x)$ không phụ thuộc vào $w$, bỏ mẫu số không làm thay đổi thứ tự xếp hạng $\arg\max$ **(L2 S3)**. Ta thu được tích của hai thành phần trực quan:

- **Mô hình kênh (channel model / error model / likelihood) $P(x \mid w)$:** xác suất kênh nhiễu làm biến dạng ứng viên đúng $w$ thành quan sát $x$.
- **Mô hình ngôn ngữ (language model / prior) $P(w)$:** xác suất xuất hiện của $w$ trong ngôn ngữ (đứng độc lập hoặc trong ngữ cảnh).

Hướng tiếp cận kênh nhiễu cho sửa lỗi chính tả được đề xuất độc lập vào khoảng năm 1990 tại hai phòng thí nghiệm lớn **(L2 S4)**:

- **AT&T Bell Labs:** Kernighan, Church, và Gale (1990), *"A spelling correction program based on a noisy channel model."*
- **IBM:** Mays, Damerau, và Mercer (1991), *"Context based spelling correction."*

### 2.2 Sinh ứng viên và khoảng cách chỉnh sửa Damerau-Levenshtein

Để tránh duyệt toàn bộ từ vựng $V$, bước sinh ứng viên thu hẹp tập tìm kiếm về những từ có **chính tả tương tự** (khoảng cách chỉnh sửa nhỏ tới $x$) hoặc **phát âm tương tự** (khoảng cách chỉnh sửa nhỏ giữa các dạng phát âm) **(L2 S6)**.

Với độ tương đồng chính tả, khoảng cách Levenshtein chuẩn (chèn, xóa, thay thế) được bổ sung phép **hoán vị hai chữ cái liền kề**, tạo thành **khoảng cách chỉnh sửa Damerau-Levenshtein** — số phép biến đổi đơn ký tự tối thiểu gồm **(L2 S7)**:

1. **Chèn (Insertion)**
2. **Xóa (Deletion)**
3. **Thay thế (Substitution)**
4. **Hoán vị (Transposition)** hai chữ cái đứng cạnh nhau

Xét ví dụ kinh điển của Bell Labs với từ sai `acress` **(L2 S5, S8)**. Tìm mọi từ tiếng Anh hợp lệ có khoảng cách Damerau-Levenshtein bằng $1$ cho ra sáu từ khác nhau và bảy cách biến đổi đơn lỗi (lưu ý `acres` có hai cách sinh vì chèn thêm một chữ `s` ở một trong hai vị trí đều tạo ra `acress`) **(L2 S8)**:

| Lỗi $x$ | Ứng viên $w$ | Chữ đúng | Chữ lỗi | Loại phép sửa |
| --- | --- | --- | --- | --- |
| `acress` | `actress` | `t` | `-` | xóa (deletion) |
| `acress` | `cress` | `-` | `a` | chèn (insertion) |
| `acress` | `caress` | `ca` | `ac` | hoán vị (transposition) |
| `acress` | `access` | `c` | `r` | thay thế (substitution) |
| `acress` | `across` | `o` | `e` | thay thế (substitution) |
| `acress` | `acres` | `-` | `s` | chèn (`s` thứ nhất) |
| `acress` | `acres` | `-` | `s` | chèn (`s` thứ hai) |

Theo thực nghiệm, **$80\%$ lỗi chính tả nằm trong khoảng cách chỉnh sửa $1$**, và hầu như toàn bộ lỗi nằm trong khoảng cách $2$ **(L2 S9)**. Hệ thống thực tế cũng cho phép chèn **dấu cách** hoặc **dấu gạch nối** để tách các lỗi dính chữ như `thisidea` $\rightarrow$ `this idea` hay `inlaw` $\rightarrow$ `in-law` **(L2 S9)**.

### 2.3 Tiên nghiệm mô hình ngôn ngữ (unigram và bigram)

Mọi thuật toán mô hình ngôn ngữ $n$-gram (unigram, bigram, trigram, có làm trơn hoặc backoff; dùng **stupid backoff** ở quy mô web) đều có thể cung cấp $P(w)$ **(L2 S10)**. Với tần suất từ kho ngữ liệu **Corpus of Contemporary American English (COCA)** gồm $404{,}253{,}213$ từ, các ứng viên của `acress` có xác suất tiên nghiệm unigram như sau **(L2 S11)**:

| Ứng viên $w$ | Tần suất COCA | $P(w)$ |
| --- | ---: | ---: |
| `actress` | $9{,}321$ | $0.0000230573$ |
| `cress` | $220$ | $0.0000005442$ |
| `caress` | $686$ | $0.0000016969$ |
| `access` | $37{,}038$ | $0.0000916207$ |
| `across` | $120{,}844$ | $0.0002989314$ |
| `acres` | $12{,}874$ | $0.0000318463$ |

### 2.4 Mô hình kênh và ma trận nhầm lẫn

Theo Kernighan, Church, và Gale (1990), gọi $x = x_1, x_2, \dots, x_m$ là từ gõ sai và $w = w_1, w_2, \dots, w_n$ là từ đúng dự kiến **(L2 S12)**. Giả sử chỉ một phép chỉnh sửa biến $w$ thành $x$, xác suất lỗi $P(x \mid w)$ được ước lượng từ bốn **ma trận nhầm lẫn (confusion matrices)** đếm số lần xảy ra từng kiểu lỗi **(L2 S13)**:

- $\text{del}[x, y]$: $\text{count}(xy \text{ typed as } x)$ — số lần xóa $y$ đứng sau $x$.
- $\text{ins}[x, y]$: $\text{count}(x \text{ typed as } xy)$ — số lần chèn $y$ đứng sau $x$.
- $\text{sub}[x, y]$: $\text{count}(x \text{ typed as } y)$ theo ký hiệu tóm tắt trên slide (trong tiêu đề ma trận gốc ở S14, $\text{sub}[X, Y]$ là số lần gõ nhầm chữ sai $X$ thay cho chữ đúng $Y$).
- $\text{trans}[x, y]$: $\text{count}(xy \text{ typed as } yx)$ — số lần hoán vị cặp kề $xy$ thành $yx$.

Lưu ý cả phép chèn và phép xóa đều được điều kiện hóa theo **ký tự đứng liền trước** (ký hiệu `#` biểu diễn ranh giới đầu từ) **(L2 S13, S17)**. Quan sát ma trận thay thế trích từ Kernighan et al. **(L2 S14)**, nhầm lẫn nguyên âm chiếm tỷ lệ rất lớn (chẳng hạn `a` và `e` có tần suất $342$ và $388$, `i` và `e` có $146$), bên cạnh các phụ âm gần nhau về phát âm hoặc vị trí phím (như `m` và `n` với $180$ và $78$). Trong thực hành, các ma trận này có thể xây dựng từ tập lỗi đã thu thập sẵn như danh sách lỗi và tần suất đơn lỗi của **Peter Norvig** **(L2 S15)**.

Chuẩn hóa tần suất từng phép sửa theo số lần xuất hiện của ký tự (hoặc cặp ký tự) nguồn trong kho ngữ liệu cho ta công thức xác suất kênh của Kernighan, Church, và Gale (1990) **(L2 S16)**:

$$P(x \mid w) = \begin{cases} \dfrac{\text{del}[w_{i-1}, w_i]}{\text{count}[w_{i-1} w_i]}, & \text{if deletion} \\[10pt] \dfrac{\text{ins}[w_{i-1}, x_i]}{\text{count}[w_{i-1}]}, & \text{if insertion} \\[10pt] \dfrac{\text{sub}[x_i, w_i]}{\text{count}[w_i]}, & \text{if substitution} \\[10pt] \dfrac{\text{trans}[w_i, w_{i+1}]}{\text{count}[w_i w_{i+1}]}, & \text{if transposition} \end{cases}$$

### 2.5 Ví dụ hoàn chỉnh cho lỗi phi từ: `acress` với unigram và bigram

Kết hợp xác suất mô hình kênh **(L2 S17)** với tiên nghiệm unigram từ COCA **(L2 S11)** cho bảng điểm kênh nhiễu (nhân $10^9$ để dễ đọc) **(L2 S18–S19)**:

| Ứng viên $w$ | Đúng | Lỗi | $x \mid w$ | $P(x \mid w)$ | $P(w)$ | $10^9 P(x \mid w) P(w)$ |
| --- | --- | --- | --- | ---: | ---: | ---: |
| `actress` | `t` | `-` | `c|ct` | $0.000117$ | $0.0000231$ | $2.7$ |
| `cress` | `-` | `a` | `a|#` | $0.00000144$ | $0.000000544$ | $0.00078$ |
| `caress` | `ca` | `ac` | `ac|ca` | $0.00000164$ | $0.00000170$ | $0.0028$ |
| `access` | `c` | `r` | `r|c` | $0.000000209$ | $0.0000916$ | $0.019$ |
| **`across`** | `o` | `e` | `e|o` | $0.0000093$ | $0.000299$ | **$2.8$** |
| `acres` | `-` | `s` | `es|e` | $0.0000321$ | $0.0000318$ | $1.0$ |
| `acres` | `-` | `s` | `ss|s` | $0.0000342$ | $0.0000318$ | $1.0$ |

Với mô hình ngôn ngữ **unigram**, `across` ($2.8$) nhỉnh hơn `actress` ($2.7$) vì `across` phổ biến gấp khoảng $13$ lần trong tiếng Anh, dù lỗi xóa `t` sau `c` dễ xảy ra hơn nhiều so với thay `o` bằng `e` **(L2 S19)**.

Tuy nhiên, trong câu gốc của Kernighan et al.:

> *"a stellar and versatile **acress** whose combination of sass and glamour..."* **(L2 S20)**

`across` sai cả cú pháp lẫn ngữ nghĩa. Khi chuyển sang **mô hình ngôn ngữ bigram** làm trơn add-1 từ COCA, thứ hạng đảo ngược hoàn toàn **(L2 S20–S21)**:

- $P(\text{actress} \mid \text{versatile}) = 0.000021$, $P(\text{whose} \mid \text{actress}) = 0.0010$ $\implies$ $P(\text{actress} \mid \text{versatile})\, P(\text{whose} \mid \text{actress}) = 210 \times 10^{-10}$.
- $P(\text{across} \mid \text{versatile}) = 0.000021$, $P(\text{whose} \mid \text{across}) = 0.000006$ $\implies$ $P(\text{across} \mid \text{versatile})\, P(\text{whose} \mid \text{across}) \approx 1 \times 10^{-10}$.

Vì `"actress whose"` có xác suất cao hơn `"across whose"` trên $160$ lần (lại cộng thêm xác suất kênh của `actress` cao hơn), mô hình kênh nhiễu dùng bigram chọn đúng **`actress`** **(L2 S20–S21)**.

Các **bộ dữ liệu đánh giá (test sets)** phổ biến cho sửa lỗi chính tả gồm: danh sách lỗi chính tả tiếng Anh thường gặp của Wikipedia, phiên bản đã lọc của Aspell từ danh sách đó, kho ngữ liệu lỗi chính tả Birkbeck, và danh sách lỗi tổng hợp của Peter Norvig **(L2 S22)**.

> [!note] Bổ sung (Supplementary) — Các chi tiết ký hiệu tinh tế trong L2
> 1. **Ký hiệu phép sửa `x|w` và `#`:** Ở **(L2 S17)**, `c|ct` biểu thị chuỗi đúng `ct` bị gõ thành `c` (xóa `t` sau `c`), còn `a|#` biểu thị rỗng ở đầu từ (`#`) bị chèn thêm `a` trước `cress`. Cũng lưu ý phương trình ở **(L2 S16)** viết $\text{sub}[x_i, w_i]$ nhất quán với tiêu đề ma trận ở **(L2 S14)** ($\text{sub}[X, Y]$ = gõ sai $X$ thay cho đúng $Y$), trong khi gạch đầu dòng tóm tắt ở **(L2 S13)** viết $\text{sub}[x, y]: \text{count}(x \text{ typed as } y)$. Khi cài đặt ma trận nhầm lẫn cần cố định rõ chiều quan sát và chiều từ đúng.
> 2. **Cách viết tích bigram:** Ở **(L2 S20)**, slide ghi $P(\text{"versatile actress whose"}) = .000021 \times .0010 = 210 \times 10^{-10}$ (và $1.26 \times 10^{-10} \approx 1 \times 10^{-10}$ cho `across`). Chính xác hơn, tích này lược bỏ tiên nghiệm $P(\text{versatile})$ (và ngữ cảnh sau) vì chúng giống nhau giữa mọi ứng viên ở vị trí giữa.

## 3. Sửa lỗi Từ có thật (Real-Word Spelling Correction, L3)

### 3.1 Mức độ phổ biến và cách xây dựng tập ứng viên

Khoảng **$25\%$ đến $40\%$ tổng số lỗi chính tả là lỗi từ có thật** (Kukich, 1992) **(L3 S2)**. Một số ví dụ điển hình:

- *"...leaving in about fifteen **minuets** to go to her house."* (`minutes`)
- *"The design **an** construction of the system..."* (`and`)
- *"Can they **lave** him my messages?"* (`leave`)
- *"The study was conducted mainly **be** John Black."* (`by`)

Để sửa lỗi từ có thật, ta sinh tập ứng viên cho **từng từ $w_i$** trong câu $w_1, w_2, \dots, w_n$ **(L3 S3–S4)**:

$$\text{Candidate}(w_i) = \{ w_i,\; w'_i,\; w''_i,\; w'''_i,\; \dots \}$$

trong đó mỗi tập ứng viên bao gồm **(L3 S3)**:

- **Chính từ $w_i$** (thiết yếu vì đa số từ trong câu không bị lỗi),
- **Mọi biến thể cách một phép sửa đơn ký tự** của $w_i$ mà là từ tiếng Anh hợp lệ,
- **Các từ đồng âm (homophones)**.

Sau đó ta chọn chuỗi từ $W = (w^*_1, \dots, w^*_n)$ cực đại hóa $P(W \mid X) \propto P(X \mid W) P(W)$ (slide viết gọn là chọn chuỗi $W$ cực đại hóa $P(W)$ trên các đường đi ứng viên) **(L3 S4)**.

### 3.2 Tìm kiếm chuỗi, lưới ứng viên và đơn giản hóa một lỗi mỗi câu

Với cụm từ `"two of thew"`, mỗi vị trí mở rộng thành một cột các ứng viên có thật (`two` $\rightarrow$ `{to, tao, too, two}`; `of` $\rightarrow$ `{off, on, of}`; `thew` $\rightarrow$ `{threw, thew, the, thaw}`), tạo thành một lưới giải mã (decoding lattice) **(L3 S5–S6)**:

```mermaid
flowchart LR
  subgraph Pos1["Observed: two"]
    p1a["to"]
    p1b["tao"]
    p1c["too"]
    p1d["two"]
  end
  subgraph Pos2["Observed: of"]
    p2a["off"]
    p2b["on"]
    p2c["of"]
  end
  subgraph Pos3["Observed: thew"]
    p3a["threw"]
    p3b["thew"]
    p3c["the"]
    p3d["thaw"]
  end
  p1d ==> p2c ==> p3c
  p1a --> p2a --> p3a
  p1c --> p2b --> p3d
```

Chấm điểm mọi đường đi khả dĩ trên lưới độ dài $n$ không ràng buộc có độ phức tạp hàm mũ $O(|C|^n)$. Để tính toán khả thi, các hệ thống sửa lỗi từ có thật thường áp dụng giả định đơn giản hóa **một lỗi mỗi câu (one error per sentence)** **(L3 S7)**:

- Chỉ xét các chuỗi giả thuyết mà trong đó **nhiều nhất một từ** được thay bằng láng giềng chỉnh sửa, còn tất cả các từ khác giữ nguyên như đã gõ (ví dụ `two off thew`, `two of the`, `too of thew`, cùng câu giữ nguyên `two of thew`).
- Nhờ vậy không gian giả thuyết giảm từ hàm mũ xuống **tuyến tính $O(n)$** theo độ dài câu **(L3 S7)**.

### 3.3 Xác suất kênh không lỗi và ví dụ `"thew"` của Peter Norvig

Vì tập ứng viên chứa cả chính từ quan sát được, mô hình kênh cần thêm **xác suất không xảy ra lỗi** $P(w \mid w)$ **(L3 S8–S9)**. Tham số này phụ thuộc trực tiếp vào tỷ lệ lỗi đặc thù của từng ứng dụng **(L3 S9)**:

- $P(w \mid w) = 0.90$ ($1$ lỗi trong $10$ từ)
- $P(w \mid w) = 0.95$ ($1$ lỗi trong $20$ từ)
- $P(w \mid w) = 0.99$ ($1$ lỗi trong $100$ từ)
- $P(w \mid w) = 0.995$ ($1$ lỗi trong $200$ từ)

Giả sử $P(w \mid w) = 0.95$, ví dụ `"thew"` của Peter Norvig (dùng tần suất Google $n$-gram cho $P(w)$) cho kết quả **(L3 S10)**:

| Quan sát $x$ | Ứng viên $w$ | Phép sửa $x \mid w$ | $P(x \mid w)$ | $P(w)$ | $10^9 P(x \mid w) P(w)$ |
| --- | --- | --- | ---: | ---: | ---: |
| `thew` | **`the`** | `ew|e` | $0.000007$ | $0.02$ | **$144$** |
| `thew` | `thew` | *(không)* | $0.95$ | $0.00000009$ | $90$ |
| `thew` | `thaw` | `e|a` | $0.001$ | $0.0000007$ | $0.7$ |
| `thew` | `threw` | `h|hr` | $0.000008$ | $0.000004$ | $0.03$ |
| `thew` | `thwe` | `ew|we` | $0.000003$ | $0.00000004$ | $0.0001$ |

Dù giữ nguyên từ chịu phạt rất nhẹ ($0.95$), `"the"` phổ biến hơn `"thew"` trên $200{,}000$ lần ($0.02$ so với $9 \times 10^{-8}$), đủ bù cho xác suất chèn `ew|e` nhỏ ($7 \times 10^{-6}$) để thắng với điểm $144$ so với $90$ **(L3 S10)**. Bổ sung ngữ cảnh bigram hoặc trigram sẽ nới rộng khoảng cách này hơn nữa **(L3 S10, lời giảng)**.

> [!note] Bổ sung (Supplementary) — Vì sao bảng L3 S10 ghi `144` thay vì `140`
> Nếu nhân trực tiếp các số đã làm tròn $0.000007 \times 0.02 \times 10^9$ ta được $140$ (và $0.95 \times 0.00000009 \times 10^9 = 85.5$). Slide giữ nguyên kết quả gốc của Norvig tính từ tần suất thô chưa làm tròn của các cột trung gian.

## 4. Hệ thống Hiện đại và Các mở rộng Thực tế (L4)

### 4.1 Phân tầng tương tác HCI theo độ tin cậy và mô hình kênh nhiễu có trọng số

Các hệ thống sửa chính tả thực tế điều chỉnh hành vi giao diện (HCI) dựa trên độ tin cậy hậu nghiệm **(L4 S2)**:

- **Rất tự tin:** tự động sửa (autocorrect, ví dụ `hte` $\rightarrow$ `the`).
- **Tự tin vừa:** gợi ý một phương án sửa tốt nhất.
- **Ít tự tin hơn:** đưa ra danh sách các phương án để người dùng chọn.
- **Không tự tin (nhưng nghi có lỗi):** chỉ gạch chân báo lỗi.

Trong thực hành, cả mô hình ngôn ngữ và mô hình kênh đều dựa trên các giả định độc lập mạnh nên thang đo xác suất của hai mô hình **không tương xứng (not commensurate)** — một mô hình dễ lấn át mô hình kia **(L4 S3)**. Thay vì nhân thuần túy $P(x \mid w) P(w)$, hệ thống nâng mô hình ngôn ngữ lên lũy thừa $\lambda$ được học từ tập phát triển (development set) **(L4 S3)**:

$$\hat{w} = \arg\max_{w \in V} P(x \mid w)\, P(w)^{\lambda}$$

### 4.2 Mô hình lỗi ngữ âm (Metaphone) và các đặc trưng kênh phong phú hơn

Khoảng cách chính tả thuần túy bỏ sót nhiều lỗi nhận thức như `graf` $\leftrightarrow$ `graph` hay `fisics` $\leftrightarrow$ `physics`. Các bộ kiểm tra chính tả dựa trên ngữ âm như **GNU Aspell** chuyển từ sang mã phát âm đơn giản hóa theo quy tắc **Metaphone** **(L4 S4)**:

- Bỏ các chữ cái lặp liền kề, trừ chữ `C`.
- Nếu từ bắt đầu bằng `KN`, `GN`, `PN`, `AE`, hoặc `WR`, bỏ chữ cái đầu tiên.
- Bỏ `B` nếu đứng sau `M` ở cuối từ (cùng các quy tắc lược âm câm và chuẩn hóa phụ âm khác).

Hệ thống tìm những từ có mã Metaphone cách mã của từ sai $1\text{--}2$ bước chỉnh sửa rồi xếp hạng bằng tổ hợp hai khoảng cách **(L4 S4)**:

- Khoảng cách chỉnh sửa chính tả có trọng số giữa ứng viên và từ sai, và
- Khoảng cách chỉnh sửa giữa dạng phát âm của ứng viên và của từ sai.

Các cải tiến mô hình kênh khác trong tài liệu nghiên cứu gồm **(L4 S5–S7)**:

- **Phép sửa đa ký tự (Brill & Moore, 2000):** mô hình hóa biến đổi chuỗi con như `ent` $\rightarrow$ `ant`, `ph` $\rightarrow$ `f`, và `le` $\rightarrow$ `al` thay vì chỉ một ký tự **(L4 S5)**.
- **Kết hợp phát âm vào mô hình kênh (Toutanova & Moore, 2002):** đưa trực tiếp độ tương đồng ngữ âm vào $P(x \mid w)$ **(L4 S5)**.
- **Các yếu tố điều kiện hóa khác cho mô hình kênh (L4 S6–S7):** ký tự nguồn, ký tự đích, các ký tự lân cận, vị trí trong từ, **các phím kề nhau trên bàn phím QWERTY** (ví dụ nhầm `E` thành `W` hoặc `R`), **đối xứng tay trên bàn phím (homology)** (gõ nhầm bằng ngón tương ứng của tay đối diện), phát âm, và biến đổi hình vị (morpheme) thường gặp.

### 4.3 Phương pháp dùng bộ phân loại cho lỗi từ có thật

Thay vì chỉ dùng mô hình kênh tổng quát cộng với mô hình ngôn ngữ $n$-gram, sửa lỗi từ có thật có thể mô hình hóa bằng **bộ phân loại có giám sát** huấn luyện riêng cho từng cặp từ hay nhầm (như `whether` và `weather`, `peace` và `piece`) **(L4 S8)**. Với cặp `whether`/`weather`, bộ phân loại kết hợp xác suất LM và kênh cùng nhiều đặc trưng ngữ cảnh phong phú **(L4 S8)**:

- Xuất hiện từ `"cloudy"` trong cửa sổ $\pm 10$ từ (ủng hộ mạnh cho `weather`).
- Ngữ cảnh bên phải có mẫu `___ to VERB` (ủng hộ `whether`, ví dụ *"whether to go"*).
- Ngữ cảnh bên phải có mẫu `___ or not` (ủng hộ `whether`).

## 5. Bổ sung (Supplementary) — Bộ sửa lỗi Chính tả Kênh Nhiễu bằng Python

> [!note] Bổ sung (Supplementary) — Mã nguồn thuần thư viện chuẩn có thể chạy trực tiếp
> Đoạn mã dưới đây cài đặt: (1) **khoảng cách chỉnh sửa Damerau-Levenshtein** giới hạn (OSA) và hàm trích xuất phép sửa đơn lỗi (`del`, `ins`, `sub`, `trans` có biên đầu từ `#`), (2) **bộ sửa lỗi phi từ** tái hiện ví dụ `acress` dưới tiên nghiệm unigram và bigram **(L2 S18–S20)**, và (3) **bộ sửa lỗi từ có thật** theo giả định một lỗi mỗi câu với xác suất không lỗi $P(w \mid w)$ và trọng số $\lambda$ **(L3 S5–S10, L4 S3)**.

```python
def damerau_levenshtein(a: str, b: str) -> int:
    """Optimal String Alignment (restricted Damerau-Levenshtein) distance."""
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,        # deletion
                dp[i][j - 1] + 1,        # insertion
                dp[i - 1][j - 1] + cost, # substitution
            )
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                dp[i][j] = min(dp[i][j], dp[i - 2][j - 2] + cost)  # transposition
    return dp[m][n]


def single_edits(obs: str, cand: str) -> list[tuple[str, str]]:
    """Return all single-edit (type, pattern) pairs turning cand -> obs."""
    if obs == cand:
        return [("none", "")]
    edits = []
    m, n = len(cand), len(obs)
    if m == n + 1:
        for i in range(m):
            if cand[:i] + cand[i + 1 :] == obs:
                prev = "#" if i == 0 else cand[i - 1]
                edits.append(("del", f"{prev}|{prev}{cand[i]}"))
    elif n == m + 1:
        for i in range(n):
            if obs[:i] + obs[i + 1 :] == cand:
                prev = "#" if i == 0 else obs[i - 1]
                edits.append(("ins", f"{prev}{obs[i]}|{prev}"))
    elif m == n:
        diffs = [i for i in range(m) if cand[i] != obs[i]]
        if len(diffs) == 1:
            i = diffs[0]
            edits.append(("sub", f"{obs[i]}|{cand[i]}"))
        elif (
            len(diffs) == 2
            and diffs[1] == diffs[0] + 1
            and cand[diffs[0]] == obs[diffs[1]]
            and cand[diffs[1]] == obs[diffs[0]]
        ):
            i = diffs[0]
            edits.append(("trans", f"{obs[i:i+2]}|{cand[i:i+2]}"))
    return edits


# 1. Non-word spelling correction: "acress" (L2 S17-S20)
unigram_acress = {
    "actress": 0.0000231,
    "cress": 0.000000544,
    "caress": 0.00000170,
    "access": 0.0000916,
    "across": 0.000299,
    "acres": 0.0000318,
}
channel_acress = {
    ("del", "c|ct"): 0.000117,
    ("ins", "#a|#"): 0.00000144,
    ("trans", "ac|ca"): 0.00000164,
    ("sub", "r|c"): 0.000000209,
    ("sub", "e|o"): 0.0000093,
    ("ins", "es|e"): 0.0000321,
    ("ins", "ss|s"): 0.0000342,
}

nonword_ranked = []
for w, pw in unigram_acress.items():
    assert damerau_levenshtein("acress", w) == 1
    for etype, pat in single_edits("acress", w):
        nonword_ranked.append((channel_acress[(etype, pat)] * pw * 1e9, w, pat))
nonword_ranked.sort(reverse=True)
print("Non-word unigram top-2:", [(w, pat, round(s, 2)) for s, w, pat in nonword_ranked[:2]])

bigram_ctx = {"actress": 0.000021 * 0.0010, "across": 0.000021 * 0.000006}
bigram_ranked = sorted(
    ((max(channel_acress[e] for e in single_edits("acress", w)) * p_ctx, w) for w, p_ctx in bigram_ctx.items()),
    reverse=True,
)
print("Non-word bigram winner:", bigram_ranked[0][1])

# 2. Real-word spelling correction: "two of thew" (one-error-per-sentence, L3 S5-S10)
unigram_rw = {
    "two": 0.0015, "to": 0.025, "too": 0.0008, "tao": 0.000005,
    "of": 0.030, "off": 0.0007, "on": 0.0065,
    "the": 0.020, "thew": 0.00000009, "thaw": 0.0000007, "threw": 0.000004, "thwe": 0.00000004,
}
channel_rw = {
    ("ins", "ew|e"): 0.000007,
    ("sub", "e|a"): 0.001,
    ("del", "h|hr"): 0.000008,
    ("trans", "ew|we"): 0.000003,
    ("del", "f|ff"): 0.00002,
    ("sub", "f|n"): 0.000002,
    ("ins", "ow|o"): 0.000005,
    ("sub", "w|o"): 0.00001,
    ("sub", "w|a"): 0.000002,
}
bigram_mle = {
    ("<s>", "two"): 0.012, ("<s>", "to"): 0.020, ("<s>", "too"): 0.003, ("<s>", "tao"): 0.00001,
    ("two", "of"): 0.35, ("two", "off"): 0.001, ("two", "on"): 0.015,
    ("to", "of"): 0.0001, ("too", "of"): 0.002, ("tao", "of"): 0.01,
    ("of", "the"): 0.22, ("of", "thew"): 0.0, ("of", "thaw"): 0.00001, ("of", "threw"): 0.0,
    ("off", "the"): 0.18, ("on", "the"): 0.25,
}


def sent_lm_prob(tokens: list[str]) -> float:
    prob = 1.0
    padded = ["<s>"] + tokens
    for i in range(1, len(padded)):
        p_bi = bigram_mle.get((padded[i - 1], padded[i]), 0.0)
        p_uni = unigram_rw[padded[i]]
        prob *= 0.8 * p_bi + 0.2 * p_uni
    return prob


def real_word_correct(tokens: list[str], p_no_error: float = 0.95, lam: float = 1.0) -> list[str]:
    hypotheses = [tokens[:]]
    for idx, obs in enumerate(tokens):
        for cand in unigram_rw:
            if cand != obs and damerau_levenshtein(obs, cand) == 1:
                new_toks = tokens[:]
                new_toks[idx] = cand
                hypotheses.append(new_toks)
    best_score, best_hyp = -1.0, tokens[:]
    for hyp in hypotheses:
        chan = 1.0
        for obs, cand in zip(tokens, hyp):
            if obs == cand:
                chan *= p_no_error
            else:
                probs = [channel_rw[e] for e in single_edits(obs, cand) if e in channel_rw]
                chan *= max(probs) if probs else 0.0
        score = chan * (sent_lm_prob(hyp) ** lam)
        if score > best_score:
            best_score, best_hyp = score, hyp
    return best_hyp


print("Real-word corrected:", " ".join(real_word_correct(["two", "of", "thew"])))
print("Correct text kept:", " ".join(real_word_correct(["two", "of", "the"])))
# Non-word unigram top-2: [('across', 'e|o', 2.78), ('actress', 'c|ct', 2.7)]
# Non-word bigram winner: actress
# Real-word corrected: two of the
# Correct text kept: two of the
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Phát hiện lỗi phi từ so với lỗi từ có thật:** Tra cứu từ điển hiệu quả cho lỗi phi từ (từ điển càng lớn càng giảm báo nhầm từ hiếm hợp lệ), nhưng **không** phát hiện được lỗi từ có thật vì bản thân lỗi là một từ trong từ điển; khi đó mọi từ trong câu đều phải được xét ứng viên **(L1 S6–S7, L3 S3)**.
- **Khoảng cách Levenshtein so với Damerau-Levenshtein:** Levenshtein chuẩn coi phép hoán vị hai chữ cái liền kề (ví dụ `caress` $\rightarrow$ `acress`) là $2$ phép sửa (một xóa + một chèn, hoặc hai thay thế). Damerau-Levenshtein tính hoán vị liền kề là **khoảng cách $1$**, phản ánh đúng lỗi gõ phím của con người **(L2 S7–S8)**.
- **Chiều điều kiện của mô hình kênh:** Trong $P(x \mid w)$, $w$ là từ **dự định đúng** còn $x$ là chuỗi **quan sát bị sai**. Với phép chèn và phép xóa, xác suất được điều kiện hóa trên ký tự đúng đứng trước ($w_{i-1}$): xóa `t` trong `actress` $\rightarrow$ `acress` dùng $\text{del}[c, t] / \text{count}[ct]$, còn chèn `a` trước `cress` dùng $\text{ins}[\#, a] / \text{count}[\#]$ **(L2 S16–S17)**.
- **Kênh nhiễu không trọng số so với có trọng số:** Dù công thức Bayes viết $P(x \mid w) P(w)$, hệ thống thực tế hầu như không nhân trực tiếp hai xác suất này với trọng số bằng nhau vì giả định độc lập làm thang đo không tương xứng; thay vào đó chúng tối ưu $\hat{w} = \arg\max_w P(x \mid w) P(w)^\lambda$ trên tập phát triển **(L4 S3)**.
- **Giả định một lỗi mỗi câu so với giải mã toàn cục:** Chỉ xét sửa tối đa một từ mỗi câu hạ độ phức tạp sửa lỗi từ có thật từ hàm mũ xuống $O(n)$, nhưng đánh đổi bằng việc bỏ qua câu chứa đồng thời hai lỗi từ có thật **(L3 S7)**.

## Tóm tắt

- Sửa lỗi chính tả gồm hai bước **phát hiện** và **sửa lỗi** (tự động sửa, gợi ý một từ, danh sách gợi ý) trên hai bài toán **lỗi phi từ** và **lỗi từ có thật** ($25\text{--}40\%$ tổng lỗi) **(L1 S3–S4, L3 S2)**.
- **Mô hình kênh nhiễu** chọn $\hat{w} = \arg\max_{w \in V} P(x \mid w) P(w)$, kết hợp mô hình kênh từ ma trận nhầm lẫn với tiên nghiệm mô hình ngôn ngữ $n$-gram **(L2 S3, S10–S16)**.
- **Khoảng cách Damerau-Levenshtein** (khoảng cách $1$ bao phủ $80\%$ lỗi; khoảng cách $2$ bao phủ gần như toàn bộ) giúp sinh ứng viên hiệu quả, và **ngữ cảnh bigram/trigram** giúp phân giải khi unigram thất bại (`acress` $\rightarrow$ `actress` thay vì `across`) **(L2 S7–S9, S19–S20)**.
- **Sửa lỗi từ có thật** đưa chính $w_i$ vào tập ứng viên mỗi từ, thêm tham số $P(w \mid w) \in [0.90, 0.995]$, và thường giới hạn tìm kiếm tối đa một lỗi mỗi câu **(L3 S3–S10)**.
- **Hệ thống hiện đại** bổ sung ngưỡng tự tin HCI, trọng số mũ $\lambda$, khoảng cách phát âm Metaphone, phép sửa nhiều ký tự, hình học/đối xứng bàn phím, và bộ phân loại riêng cho từng cặp từ hay nhầm **(L4 S2–S8)**.

## Câu hỏi ôn tập

1. Vì sao việc bỏ mẫu số $P(x)$ khỏi $\arg\max_{w \in V} \frac{P(x \mid w) P(w)}{P(x)}$ không làm thay đổi thứ hạng ứng viên, trong khi ta *không thể* bỏ $P(w)$?
2. Với cặp `acress` $\rightarrow$ `acres`, vì sao bảng ứng viên ở **(L2 S8, S17)** liệt kê `acres` hai lần với hai xác suất kênh khác nhau ($0.0000321$ so với $0.0000342$)?
3. Dưới tiên nghiệm unigram, `across` thắng `actress` cho lỗi `acress` ($2.8$ so với $2.7 \times 10^{-9}$), nhưng câu `"versatile acress whose"` lại chọn `actress`. Về mặt định lượng, yếu tố nào gây ra sự đảo chiều này?
4. Trong sửa lỗi từ có thật, việc tăng $P(w \mid w)$ từ $0.90$ lên $0.995$ ảnh hưởng thế nào đến độ chính xác (precision) và độ phủ (recall) của việc sửa lỗi?
5. Vì sao các hệ thống kênh nhiễu thực tế cần tinh chỉnh $\lambda$ trong $P(x \mid w) P(w)^\lambda$, và khi nào một bộ phân loại riêng cho cặp từ sẽ vượt trội mô hình kênh nhiễu tổng quát?

> [!question]- Đáp án ngắn
> 1. Với một chuỗi sai cố định $x$, $P(x)$ là hằng số đối với mọi giả thuyết $w \in V$, nên chia cho $P(x) > 0$ không đổi điểm cực đại. Ngược lại, $P(w)$ biến thiên rất mạnh giữa các ứng viên (như `across` và `cress`) và phản ánh độ hợp lý của $w$ trong ngôn ngữ.
> 2. Vì `acres` có hai phép gióng hàng đơn chèn khác nhau tạo ra `acress`: chèn `s` sau `e` (`es|e`, $P = 0.0000321$) hoặc chèn `s` sau `s` (`ss|s`, $P = 0.0000342$). Do xác suất chèn được điều kiện hóa theo ký tự đứng trước, hai vị trí có xác suất khác nhau trong ma trận nhầm lẫn.
> 3. Ngữ cảnh bigram: $P(\text{actress} \mid \text{versatile}) = P(\text{across} \mid \text{versatile}) = 0.000021$, nhưng $P(\text{whose} \mid \text{actress}) = 0.0010$ lớn gấp khoảng $167$ lần $P(\text{whose} \mid \text{across}) = 0.000006$ (cho $210 \times 10^{-10}$ so với $\approx 1 \times 10^{-10}$), đồng thời `actress` còn có xác suất kênh cao hơn ($0.000117$ so với $0.0000093$).
> 4. Tăng $P(w \mid w)$ (ví dụ $0.995$) ưu tiên mạnh việc giữ nguyên từ đã gõ, giúp **tăng precision** (ít sửa nhầm các từ hiếm nhưng đúng) nhưng **giảm recall** (bỏ sót lỗi từ có thật trừ khi từ thay thế vượt trội rất lớn theo mô hình ngôn ngữ). Giảm $P(w \mid w)$ (như $0.90$) cho tác động ngược lại.
> 5. Vì giả định độc lập trong cả hai mô hình (lỗi đơn ký tự độc lập và xấp xỉ Markov $n$-gram) khiến thang đo xác suất không tương xứng; $\lambda$ cân bằng ảnh hưởng của chúng trên tập phát triển. Bộ phân loại riêng cho cặp từ (như `whether`/`weather`) vượt trội với các từ đồng âm/dễ nhầm tần suất cao vì khai thác được tín hiệu ngữ cảnh cửa sổ rộng (`"cloudy"` trong $\pm 10$ từ) và mẫu cú pháp (`___ to VERB`, `___ or not`) mà $n$-gram cục bộ không nắm bắt hết.

## Tài liệu tham khảo

- Slide và bản chép lời bài giảng: `slides 02-02-spell Correction Task (local teaching source)`, `slides 02-02-noisychannel (local teaching source)`, `slides 02-02-real World Spell Correct (local teaching source)`, `slides 02-02-Stateofthe Art Systems (local teaching source)` (Coursera NLP, Tuần 2 — Spelling Correction, Dan Jurafsky; tài liệu môn học riêng tư, không xuất bản).
- Kernighan, M. D., Church, K. W., & Gale, W. A. (1990). *A spelling correction program based on a noisy channel model.* COLING 1990, 205–210.
- Mays, E., Damerau, F. J., & Mercer, R. L. (1991). *Context based spelling correction.* Information Processing & Management, 23(5), 517–522.
- Kukich, K. (1992). *Techniques for automatically correcting words in text.* ACM Computing Surveys, 24(4), 377–439.
- Brill, E., & Moore, R. C. (2000). *An improved error model for noisy channel spelling correction.* ACL 2000.
- Toutanova, K., & Moore, R. C. (2002). *Pronunciation modeling for improved spelling correction.* ACL 2002.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
