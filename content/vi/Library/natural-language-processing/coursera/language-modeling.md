---
title: Coursera 2.1 — Mô hình Ngôn ngữ N-gram và Làm trơn (N-gram Language Modeling and Smoothing)
note_id: natural-language-processing-coursera-language-modeling
lang: vi
type: article
order: 21
sources:
  - slides 02-01-ngram Intro (local teaching source) (slides 1–13) & 4 - 1 - Introduction to N-grams (8_41).txt
  - slides 02-01-estim Ngram Probs (local teaching source) (slides 1–14) & 4 - 2 - Estimating N-gram Probabilities (9_38).txt
  - slides 02-01-Evaland Perplex (local teaching source) (slides 1–10) & 4 - 3 - Evaluation and Perplexity (11_09).txt
  - slides 02-01-generalization (local teaching source) (slides 1–9) & 4 - 4 - Generalization and Zeros (5_15).txt
  - slides 02-01-smoothing Addone (local teaching source) (slides 1–10) & 4 - 5 - Smoothing_ Add-One (6_30).txt
  - slides 02-01-interp Backoff (local teaching source) (slides 1–10) & 4 - 6 - Interpolation (10_25).txt
  - slides 02-01-adv Good Turing Smooth (local teaching source) (slides 1–13) & 4 - 7 - Good-Turing Smoothing (15_35).txt
  - slides 02-01-adv Knes Ney Smooth (local teaching source) (slides 1–9) & 4 - 8 - Kneser-Ney Smoothing (8_59).txt
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 72c6165c54b6
tags:
  - natural-language-processing
  - coursera
  - language-modeling
  - n-grams
  - smoothing
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Tám bộ slide bài con và transcript của Coursera Tuần 2 (`[2-1]Week 2 - Language Modeling`, Dan Jurafsky). Ký hiệu như **(L2 S5)** chỉ Bài 2, Slide 5; các điểm làm rõ từ transcript được trích kèm slide tương ứng.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung và công thức bài giảng một cách trung thực, kèm số slide. Các mục hoặc khối có tiêu đề **Bổ sung (Supplementary)** chứa phần suy dẫn thêm, giải thích, sơ đồ và code Python chạy được, thêm vào để học.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Phần này giới thiệu **mô hình ngôn ngữ xác suất (probabilistic language modeling)** với $N$-gram: cách gán xác suất cho chuỗi từ bằng quy tắc dây chuyền và giả định Markov, cách ước lượng tham số bằng ước lượng hợp lý cực đại (Maximum Likelihood Estimation, MLE), cách đánh giá mô hình bằng **độ hỗn loạn (perplexity)**, vì sao **số đếm bằng không (zero counts)** phá vỡ khả năng tổng quát hóa và perplexity, và cách **làm trơn (smoothing)**, **nội suy (interpolation)**, **lùi (backoff)**, **Good-Turing** và **Kneser-Ney** giải quyết tình trạng dữ liệu thưa.

**Mục tiêu học tập.** Sau phần này, bạn có thể:

- Biểu diễn xác suất của một câu bằng quy tắc dây chuyền và xấp xỉ nó bằng các giả định Markov $N$-gram.
- Tính xác suất bigram MLE từ số đếm trên corpus và chấm điểm câu trong không gian log-xác suất.
- Phân biệt đánh giá ngoại tại (extrinsic, in-vivo) với đánh giá nội tại bằng perplexity, và hiểu perplexity là hệ số phân nhánh tương đương có trọng số.
- Giải thích vì sao $N$-gram chưa thấy gây ra xác suất bằng không và vì sao làm trơn Laplace (add-1) làm méo nghiêm trọng số đếm $N$-gram.
- Phát biểu nội suy tuyến tính, cách xử lý `<UNK>` cho từ vựng mở, Stupid Backoff cho corpus quy mô web, chiết khấu Good-Turing và làm trơn Kneser-Ney nội suy đệ quy.

## 1. Giới thiệu N-gram (L1)

### 1.1 Mô hình ngôn ngữ xác suất và ứng dụng

Mục tiêu cốt lõi của một **mô hình ngôn ngữ (language model, LM)** xác suất là gán một xác suất cho một câu hay một chuỗi từ $W = (w_1, w_2, \dots, w_n)$ **(L1 S2–S3)**. Khả năng này là trung tâm của nhiều tác vụ NLP **(L1 S2)**:

- **Dịch máy:** Ưu tiên cách chọn từ trôi chảy, ví dụ $P(\text{high winds tonite}) > P(\text{large winds tonite})$.
- **Sửa lỗi chính tả:** Giải quyết lỗi từ có thật hoặc lỗi gần đúng dựa vào ngữ cảnh, ví dụ sửa *"The office is about fifteen minuets from my house"* vì $P(\text{about fifteen minutes from}) > P(\text{about fifteen minuets from})$.
- **Nhận dạng tiếng nói:** Phân biệt các chuỗi đồng âm hoặc giống nhau về âm học, ví dụ $P(\text{I saw a van}) \gg P(\text{eyes awe of an})$.
- **Ứng dụng khác:** Tóm tắt văn bản, hỏi đáp và nhiều tác vụ khác **(L1 S2)**.

Về hình thức, một mô hình ngôn ngữ tính hoặc xác suất đồng thời của một chuỗi $P(W) = P(w_1, w_2, \dots, w_n)$, hoặc xác suất có điều kiện liên quan của từ tiếp theo khi biết tiền tố, $P(w_n \mid w_1, w_2, \dots, w_{n-1})$ **(L1 S3)**. Dù "ngữ pháp" (grammar) có vẻ là một cái tên trực quan cho việc đo mức các từ ăn khớp với nhau, "mô hình ngôn ngữ" (LM) mới là thuật ngữ chuẩn **(L1 S3)**.

### 1.2 Quy tắc dây chuyền của xác suất

Để tính một xác suất đồng thời như $P(\text{its, water, is, so, transparent, that})$, ta áp dụng **quy tắc dây chuyền của xác suất (Chain Rule of Probability)** **(L1 S4–S5)**. Xuất phát từ định nghĩa xác suất có điều kiện $P(A \mid B) = P(A, B) / P(B)$, viết lại thành $P(A, B) = P(A \mid B)P(B)$ (hoặc $P(B)P(A \mid B)$), rồi tổng quát cho $n$ biến, ta có **(L1 S5)**:

$$
P(x_1, x_2, \dots, x_n) = P(x_1) P(x_2 \mid x_1) P(x_3 \mid x_1, x_2) \cdots P(x_n \mid x_1, \dots, x_{n-1})
$$

Áp dụng cho các từ của một câu **(L1 S6)**:

$$
P(w_1 w_2 \dots w_n) = \prod_{i} P(w_i \mid w_1 w_2 \dots w_{i-1})
$$

Ví dụ, $P(\text{"its water is so transparent"}) = P(\text{its}) \times P(\text{water} \mid \text{its}) \times P(\text{is} \mid \text{its water}) \times P(\text{so} \mid \text{its water is}) \times P(\text{transparent} \mid \text{its water is so})$ **(L1 S6)**.

Liệu ta có thể ước lượng $P(\text{the} \mid \text{its water is so transparent that})$ trực tiếp bằng cách đếm rồi chia? **(L1 S7)**

$$
P(\text{the} \mid \text{its water is so transparent that}) = \frac{\text{Count}(\text{its water is so transparent that the})}{\text{Count}(\text{its water is so transparent that})}
$$

Không—ngôn ngữ tự nhiên có quá nhiều câu khả dĩ, nên ta sẽ không bao giờ quan sát đủ dữ liệu để ước lượng tin cậy các xác suất có điều kiện trên những lịch sử dài tùy ý **(L1 S7)**.

### 1.3 Giả định Markov và các mô hình unigram/bigram/N-gram

Để vượt qua sự thưa thớt của số đếm trên toàn bộ lịch sử, ta đưa vào **giả định Markov (Markov assumption)** (mang tên Andrei Markov): xấp xỉ xác suất của từ tiếp theo khi biết toàn bộ lịch sử bằng cách chỉ lấy điều kiện trên $k$ từ cuối **(L1 S8–S9)**:

$$
P(w_i \mid w_1 w_2 \dots w_{i-1}) \approx P(w_i \mid w_{i-k} \dots w_{i-1})
$$

$$
P(w_1 w_2 \dots w_n) \approx \prod_{i} P(w_i \mid w_{i-k} \dots w_{i-1})
$$

Chẳng hạn, $P(\text{the} \mid \text{its water is so transparent that})$ được xấp xỉ bằng $P(\text{the} \mid \text{that})$ (bigram) hoặc $P(\text{the} \mid \text{transparent that})$ (trigram) **(L1 S8)**.

- **Mô hình unigram ($N=1$):** Các từ được giả định độc lập, $P(w_1 w_2 \dots w_n) \approx \prod_i P(w_i)$, sinh ra "salad từ" khi lấy mẫu ngẫu nhiên (ví dụ *"fifth, an, of, futures, the, an, incorporated..."*) **(L1 S10)**.
- **Mô hình bigram ($N=2$):** Lấy điều kiện trên đúng một từ đứng trước, $P(w_i \mid w_1 \dots w_{i-1}) \approx P(w_i \mid w_{i-1})$. Các cặp kề nhau trông hợp lý (*"new car parking lot"*), dù cấu trúc toàn câu vẫn hỏng **(L1 S11)**.
- **$N$-gram bậc cao hơn:** Mở rộng lên trigram (3-gram), 4-gram hoặc 5-gram cải thiện tính mạch lạc cục bộ **(L1 S12)**. Tuy nhiên, mô hình $N$-gram về bản chất không đủ để làm một mô hình hoàn chỉnh của ngôn ngữ, vì ngôn ngữ tự nhiên có **phụ thuộc xa (long-distance dependencies)**—ví dụ trong *"The computer which I had just put into the machine room on the fifth floor crashed"*, việc dự đoán *crashed* phụ thuộc vào chủ ngữ ở xa là *computer*, chứ không phải từ đứng trước là *floor* **(L1 S12)**. Dù vậy, ngữ cảnh cục bộ trong trigram và 4-gram thường đủ ràng buộc để hoạt động tốt trong thực tế **(L1 S12)**.

## 2. Ước lượng xác suất N-gram (L2)

### 2.1 Ước lượng hợp lý cực đại (MLE) và ví dụ đồ chơi

Theo **ước lượng hợp lý cực đại (MLE)**, ta ước lượng xác suất bigram bằng cách đếm rồi chuẩn hóa **(L2 S2)**:

$$
P(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i)}{c(w_{i-1})}
$$

Để mô hình hóa ranh giới câu cho gọn, mỗi câu được đệm thêm token bắt đầu và kết thúc `<s>` và `</s>` **(L2 S3)**. Trên corpus đồ chơi ba câu của Dr. Seuss (`<s> I am Sam </s>`, `<s> Sam I am </s>`, `<s> I do not like green eggs and ham </s>`), ta có **(L2 S3)**:

- $P(\text{I} \mid \langle \text{s} \rangle) = 2/3 \approx 0.67$, $P(\text{Sam} \mid \langle \text{s} \rangle) = 1/3 \approx 0.33$
- $P(\text{am} \mid \text{I}) = 2/3 \approx 0.67$, $P(\text{do} \mid \text{I}) = 1/3 \approx 0.33$
- $P(\langle /\text{s} \rangle \mid \text{Sam}) = 1/2 = 0.5$, $P(\text{Sam} \mid \text{am}) = 1/2 = 0.5$

### 2.2 Corpus Berkeley Restaurant: số đếm, xác suất và chấm điểm câu

Chuyển sang một corpus thực tế gồm $9{,}222$ câu của **Berkeley Restaurant Project** (các câu hỏi hội thoại về nhà hàng như *"can you tell me about any good cantonese restaurants close by"* hay *"tell me about chez panisse"*) **(L2 S4–S5)**, ma trận số đếm bigram thô cho tám từ được chọn (`i`, `want`, `to`, `eat`, `chinese`, `food`, `lunch`, `spend`) là **(L2 S5)**:

| $w_{i-1} \backslash w_i$ | i | want | to | eat | chinese | food | lunch | spend |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **i** | 5 | 827 | 0 | 9 | 0 | 0 | 0 | 2 |
| **want** | 2 | 0 | 608 | 1 | 6 | 6 | 5 | 1 |
| **to** | 2 | 0 | 4 | 686 | 2 | 0 | 6 | 211 |
| **eat** | 0 | 0 | 2 | 0 | 16 | 2 | 42 | 0 |
| **chinese** | 1 | 0 | 0 | 0 | 0 | 82 | 1 | 0 |
| **food** | 15 | 0 | 15 | 0 | 1 | 4 | 0 | 0 |
| **lunch** | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| **spend** | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |

Chuẩn hóa mỗi hàng bằng số đếm unigram tương ứng (`i`: $2533$, `want`: $927$, `to`: $2417$, `eat`: $746$, `chinese`: $158$, `food`: $1093$, `lunch`: $341$, `spend`: $278$) cho ra xác suất bigram thô **(L2 S6)**:

| $w_{i-1} \backslash w_i$ | i | want | to | eat | chinese | food | lunch | spend |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **i** | 0.002 | 0.33 | 0 | 0.0036 | 0 | 0 | 0 | 0.00079 |
| **want** | 0.0022 | 0 | 0.66 | 0.0011 | 0.0065 | 0.0065 | 0.0054 | 0.0011 |
| **to** | 0.00083 | 0 | 0.0017 | 0.28 | 0.00083 | 0 | 0.0025 | 0.087 |
| **eat** | 0 | 0 | 0.0027 | 0 | 0.021 | 0.0027 | 0.056 | 0 |
| **chinese** | 0.0063 | 0 | 0 | 0 | 0 | 0.52 | 0.0063 | 0 |
| **food** | 0.014 | 0 | 0.014 | 0 | 0.00092 | 0.0037 | 0 | 0 |
| **lunch** | 0.0059 | 0 | 0 | 0 | 0 | 0.0029 | 0 | 0 |
| **spend** | 0.0036 | 0 | 0.0036 | 0 | 0 | 0 | 0 | 0 |

Hãy chú ý số lượng rất lớn các ô bằng không, ngay cả giữa các từ thông dụng **(L2 S5–S6)**. Nhân các xác suất bigram dọc theo một câu cho ra **(L2 S7)**:

$$
P(\langle \text{s} \rangle\ \text{I want english food}\ \langle /\text{s} \rangle) = P(\text{I} \mid \langle \text{s} \rangle) \times P(\text{want} \mid \text{I}) \times P(\text{english} \mid \text{want}) \times P(\text{food} \mid \text{english}) \times P(\langle /\text{s} \rangle \mid \text{food}) = 0.000031
$$

Các xác suất này mã hóa cả **tri thức về thế giới** lẫn **tri thức ngữ pháp** **(L2 S8 + transcript)**:

- $P(\text{chinese} \mid \text{want}) = 0.0065 > P(\text{english} \mid \text{want}) = 0.0011$ phản ánh sở thích ẩm thực ngoài đời thực, không phải ngữ pháp tiếng Anh.
- $P(\text{to} \mid \text{want}) = 0.66$ và $P(\text{eat} \mid \text{to}) = 0.28$ phản ánh cú pháp tiếng Anh (bổ ngữ động từ nguyên mẫu sau *want*).
- $P(\text{want} \mid \text{spend}) = 0$ là một **số không cấu trúc (structural zero)** (chuỗi hai động từ không thể có về ngữ pháp), còn $P(\text{food} \mid \text{to}) = 0$ là một **số không ngẫu nhiên (contingent zero)** (có thể xảy ra về ngữ pháp trong một số ngữ cảnh, chỉ là không có trong dữ liệu huấn luyện).

### 2.3 Vấn đề thực tế: không gian log, bộ công cụ và corpus web

Trong thực tế, các mô hình ngôn ngữ lưu và tính toán **log-xác suất** thay vì xác suất thô để **(L2 S9)**:

1. **Tránh tràn số dưới (underflow):** Nhân nhiều xác suất nhỏ ($< 1$) trên câu dài nhanh chóng vượt quá độ chính xác của số thực dấu phẩy động.
2. **Tăng tốc tính toán:** Phép cộng nhanh hơn phép nhân:

$$
\log(p_1 \times p_2 \times p_3 \times p_4) = \log p_1 + \log p_2 + \log p_3 + \log p_4
$$

Các bộ công cụ chuẩn gồm **SRILM** (`www.speech.sri.com/projects/srilm/`) **(L2 S10)**. Ở quy mô cực lớn, **Google N-Gram Release (tháng 8/2006)** xử lý $1{,}024{,}908{,}267{,}229$ token, công bố số đếm cho $1{,}176{,}470{,}663$ 5-gram xuất hiện ít nhất 40 lần trên $13{,}588{,}391$ từ khác nhau (ví dụ *serve as the index*: 223, *serve as the independent*: 794, *serve as the indispensible*: 40) **(L2 S11–S12)**, cùng với corpus **Google Books N-grams** trên nhiều ngôn ngữ **(L2 S13)**.

## 3. Đánh giá và perplexity (L3)

### 3.1 Đánh giá ngoại tại và nội tại

Một mô hình ngôn ngữ tốt gán xác suất cao hơn cho các câu thật, thường gặp so với các câu sai ngữ pháp hay hiếm gặp **(L3 S2)**. Tham số mô hình được huấn luyện trên một **tập huấn luyện (training set)** và đánh giá trên một **tập kiểm thử (test set)** hoàn toàn chưa thấy **(L3 S2)**.

- **Đánh giá ngoại tại (extrinsic, in-vivo):** Đặt các LM ứng viên $A$ và $B$ vào một ứng dụng thực tế phía sau (ví dụ sửa lỗi chính tả, nhận dạng tiếng nói hay dịch máy) và so sánh độ chính xác của tác vụ cuối (số từ được sửa hay dịch đúng) **(L3 S3)**. Đây là tiêu chuẩn vàng, nhưng chạy toàn bộ hệ thống có thể mất nhiều ngày hoặc nhiều tuần **(L3 S4)**.
- **Đánh giá nội tại (perplexity):** Đo chất lượng LM độc lập với mọi tác vụ phía sau **(L3 S4)**. Perplexity nhìn chung là một xấp xỉ kém cho hiệu năng ngoại tại, trừ khi phân phối của tập kiểm thử rất gần phân phối huấn luyện, nên tốt nhất là dùng trong các thí nghiệm sơ bộ cùng với đánh giá ngoại tại **(L3 S4)**.

### 3.2 Định nghĩa perplexity và trực giác trò chơi Shannon

Lấy cảm hứng từ trò chơi đoán từ của **Claude Shannon** (*"I always order pizza with cheese and \_\_\_\_"* $\rightarrow$ mushrooms $0.1$, pepperoni $0.1$, anchovies $0.01$, fried rice $0.0001$, và $10^{-100}$), một LM tốt hơn sẽ gán xác suất cao hơn cho từ thực sự xuất hiện **(L3 S5)**.

**Perplexity ($\text{PP}$)** là nghịch đảo xác suất của tập kiểm thử, được chuẩn hóa theo số từ $N$ để có thể so sánh các tập kiểm thử có độ dài khác nhau **(L3 S6)**:

$$
\text{PP}(W) = P(w_1 w_2 \dots w_N)^{-\frac{1}{N}} = \sqrt[N]{\frac{1}{P(w_1 w_2 \dots w_N)}}
$$

Dùng quy tắc dây chuyền và xấp xỉ bigram **(L3 S6)**:

$$
\text{PP}(W) = \sqrt[N]{\prod_{i=1}^{N} \frac{1}{P(w_i \mid w_1 \dots w_{i-1})}}, \qquad \text{PP}_{\text{bigram}}(W) = \sqrt[N]{\prod_{i=1}^{N} \frac{1}{P(w_i \mid w_{i-1})}}
$$

Do lấy nghịch đảo, **cực tiểu hóa perplexity tương đương với cực đại hóa xác suất của tập kiểm thử** **(L3 S6)**.

Perplexity cũng có thể hiểu (theo Josh Goodman) là **hệ số phân nhánh tương đương có trọng số (weighted equivalent branching factor)** **(L3 S7)**:

- Nhận dạng các chữ số ngẫu nhiên đều `0–9` (mỗi số $P = 1/10$) có perplexity $10$, vì $\text{PP}(W) = ((1/10)^N)^{-1/N} = 10$ **(L3 S7–S8)**.
- Nhận dạng $30{,}000$ cái tên đồng khả năng ở Microsoft có perplexity $30{,}000$ **(L3 S7)**.
- Nhận dạng *Operator* ($1/4$), *Sales* ($1/4$), *Technical Support* ($1/4$) và $30{,}000$ cái tên (mỗi tên $1/120{,}000$) cho perplexity $53$ **(L3 S7)**.

Thực nghiệm trên corpus Wall Street Journal ($38\text{M}$ từ huấn luyện, $1.5\text{M}$ từ kiểm thử), perplexity giảm mạnh khi bậc $N$-gram tăng: **Unigram: $962$**, **Bigram: $170$**, **Trigram: $109$** **(L3 S9)**.

## 4. Tổng quát hóa, quá khớp và số không (L4)

### 4.1 Phương pháp trực quan hóa Shannon và tính đặc thù của corpus

Để xem một mô hình $N$-gram đã học được gì, **phương pháp trực quan hóa Shannon (Shannon Visualization Method)** sinh câu ngẫu nhiên bằng cách lấy mẫu `<s>`, rồi lấy mẫu từng từ tiếp theo $w_i$ theo ngữ cảnh trước đó với xác suất $P(w_i \mid \text{context})$ cho đến khi chọn được `</s>` **(L4 S2)**.

Khi áp dụng cho **Shakespeare** ($N = 884{,}647$ token, $V = 29{,}066$ loại từ) **(L4 S3–S4)**:

- Unigram sinh ra chuỗi từ rời rạc (*"Every enter now severally so, let"*).
- Bigram nghe hơi giống Shakespeare (*"Why dost stand forth thy canopy, forsooth..."*).
- Trigram tốt hơn nữa (*"Sweet prince, Falstaff shall die"*).
- **Quadrigram** trông y hệt Shakespeare vì chúng *chính là* câu của Shakespeare—trong số $V^2 \approx 844\text{ million}$ bigram khả dĩ, Shakespeare chỉ dùng $300{,}000$ loại bigram, nghĩa là **$99.96\%$ bigram khả dĩ chưa bao giờ xuất hiện** (số không), và với quadrigram, gần như mọi lịch sử 4-gram đã thấy chỉ có một phần tiếp nối được quan sát **(L4 S4)**.

Sinh từ một mô hình trigram **Wall Street Journal** cho ra văn phong tài chính (*"They also point to ninety nine point six billion dollars..."*) gần như không trùng lặp gì với Shakespeare **(L4 S5)**. Điều này minh họa **nguy cơ quá khớp (overfitting)**: mô hình $N$-gram chỉ dự đoán tốt khi corpus kiểm thử giống corpus huấn luyện **(L4 S6)**.

### 4.2 N-gram xác suất bằng không và sự sụp đổ của perplexity

Một thất bại trung tâm của khả năng tổng quát hóa là **số không (zeros)**: các chuỗi từ chưa từng xuất hiện khi huấn luyện nhưng lại có trong tập kiểm thử **(L4 S6–S7)**. Chẳng hạn, nếu dữ liệu huấn luyện có *denied the allegations*, *denied the reports*, *denied the claims* và *denied the request*, còn dữ liệu kiểm thử có *denied the offer* và *denied the loan*, thì MLE gán $P(\text{offer} \mid \text{denied the}) = 0$ **(L4 S7)**.

$N$-gram có xác suất bằng không gây ra hai hậu quả nghiêm trọng **(L4 S8)**:

1. Mọi câu kiểm thử chứa dù chỉ một $N$-gram chưa thấy đều nhận **xác suất toàn phần bằng không** ($P(\text{test set}) = 0$).
2. **Không thể tính perplexity**, vì chia cho $0$ là không xác định.

## 5. Làm trơn: làm trơn cộng một (Laplace) (L5)

### 5.1 "Lấy bớt" khối xác suất và công thức add-1

Để loại bỏ số không, **làm trơn (smoothing)** "lấy bớt" một ít khối xác suất từ các sự kiện đã quan sát và phân phối lại cho các sự kiện chưa thấy **(L5 S2)**. Trong minh họa của Dan Klein cho $P(w \mid \text{denied the})$, các số đếm thô (`allegations`: 3, `reports`: 2, `claims`: 1, `request`: 1; tổng 7) được gọt bớt một chút (`2.5`, `1.5`, `0.5`, `0.5`) để còn lại `2` đơn vị khối xác suất cho các phần tiếp nối chưa thấy (*attack*, *man*, *outcome*, ...) mà vẫn giữ tổng số đếm là $7$ **(L5 S2)**.

Phương pháp làm trơn đơn giản nhất là **làm trơn cộng một (Add-One, Laplace)**: giả vờ mọi bigram xuất hiện nhiều hơn thực tế một lần **(L5 S3)**:

$$
P_{\text{Add-1}}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) + 1}{c(w_{i-1}) + V}
$$

Ta cộng $V$ (kích thước từ vựng) vào mẫu số vì đã tăng số đếm của mọi từ khả dĩ $w_i \in V$ đứng sau $w_{i-1}$ thêm $1$, nhờ đó giữ $\sum_{w_i} P_{\text{Add-1}}(w_i \mid w_{i-1}) = 1$ **(L5 S3 + transcript)**.

Lưu ý vì sao làm trơn rời xa MLE **(L5 S4)**: một tham số MLE cực đại hóa khả năng (likelihood) của corpus huấn luyện $T$ với mô hình $M$ (ví dụ nếu *bagel* xuất hiện $400$ lần trong $1{,}000{,}000$ từ, MLE gán $400/1{,}000{,}000$; lưu ý L5 S4 in `.004` trong khi $400/1{,}000{,}000 = 0.0004$). Làm trơn cố ý làm giảm likelihood trên tập huấn luyện bằng cách thay đổi số đếm để mô hình tổng quát hóa tốt hơn trên văn bản chưa thấy **(L5 S4)**.

### 5.2 Kết quả trên Berkeley Restaurant, số đếm tái tạo và giới hạn

Áp dụng làm trơn Laplace cho corpus Berkeley Restaurant thay mọi số đếm $0$ bằng $1$ và biến các xác suất $0$ thành số dương nhỏ (ví dụ $P^*(\text{to} \mid \text{i}) = 0.00025$), đồng thời làm co các xác suất có số đếm cao như $P(\text{to} \mid \text{want})$ từ $0.66$ xuống còn $0.26$ **(L5 S5–S6)**.

Để thấy add-1 làm méo số đếm nặng đến mức nào, ta tính **số đếm tái tạo (reconstituted counts)** $c^*(w_{n-1} w_n)$—số đếm hiệu dụng sẽ cho ra các xác suất đã làm trơn nếu dùng MLE **(L5 S7)**:

$$
c^*(w_{n-1} w_n) = \frac{[C(w_{n-1} w_n) + 1] \times C(w_{n-1})}{C(w_{n-1}) + V}
$$

So sánh số đếm thô với số đếm tái tạo của Laplace cho thấy độ méo rất lớn **(L5 S8)**:

- `want to`: $608 \rightarrow 238$ (giảm gần $3\times$).
- `chinese food`: $82 \rightarrow 8.2$ (giảm $10\times$!).
- `i want`: $827 \rightarrow 527$, `to eat`: $686 \rightarrow 430$.

Vì $V$ lớn so với số đếm của từng ngữ cảnh và số bigram chưa thấy là khổng lồ, add-1 lấy đi quá nhiều khối xác suất từ các bigram đã quan sát. **Ước lượng add-1 là một công cụ thô và không được dùng cho mô hình ngôn ngữ $N$-gram**, dù nó vẫn hữu ích trong các mô hình NLP khác như phân loại văn bản, nơi số lượng số không nhỏ hơn nhiều **(L5 S9)**.

## 6. Nội suy, lùi, từ chưa biết và LM quy mô web (L6)

### 6.1 Lùi và nội suy tuyến tính

Khi thiếu bằng chứng tin cậy cho một $N$-gram bậc cao (ví dụ một trigram xuất hiện không hoặc một lần), việc lấy điều kiện trên ít ngữ cảnh hơn sẽ có ích **(L6 S2)**:

- **Lùi (backoff):** Dùng trigram nếu có đủ bằng chứng; nếu không thì lùi về bigram; nếu không nữa thì lùi về unigram **(L6 S2)**.
- **Nội suy (interpolation):** Luôn trộn các ước lượng xác suất unigram, bigram và trigram với nhau **(L6 S2)**. Thực nghiệm cho thấy **nội suy hoạt động tốt hơn lùi** **(L6 S2)**.

Trong **nội suy tuyến tính đơn giản**, ta lấy một tổ hợp lồi của các bậc $N$-gram với trọng số $\sum_i \lambda_i = 1$ **(L6 S3)**:

$$
\hat{P}(w_n \mid w_{n-1} w_{n-2}) = \lambda_1 P(w_n \mid w_{n-1} w_{n-2}) + \lambda_2 P(w_n \mid w_{n-1}) + \lambda_3 P(w_n)
$$

Trong **nội suy phụ thuộc ngữ cảnh**, chính các trọng số $\lambda$ phụ thuộc vào ngữ cảnh $w_{n-2}^{n-1}$ (để những ngữ cảnh có nhiều số đếm trigram có thể gán trọng số cao hơn cho trigram) **(L6 S3)**:

$$
\hat{P}(w_n \mid w_{n-2} w_{n-1}) = \lambda_1(w_{n-2}^{n-1}) P(w_n \mid w_{n-2} w_{n-1}) + \lambda_2(w_{n-2}^{n-1}) P(w_n \mid w_{n-1}) + \lambda_3(w_{n-2}^{n-1}) P(w_n)
$$

Để chọn các siêu tham số $\lambda$, ta chia dữ liệu thành **Dữ liệu huấn luyện**, **Dữ liệu giữ lại (held-out, tập phát triển)** và **Dữ liệu kiểm thử**, cố định các xác suất $N$-gram từ tập huấn luyện, rồi tìm $\lambda_1 \dots \lambda_k$ cực đại hóa log-likelihood của tập giữ lại **(L6 S4)**:

$$
\log P(w_1 \dots w_n \mid M(\lambda_1 \dots \lambda_k)) = \sum_{i} \log P_{M(\lambda_1 \dots \lambda_k)}(w_i \mid w_{i-1})
$$

### 6.2 Từ chưa biết: từ vựng mở và đóng (`<UNK>`)

Nếu mọi từ khả dĩ đều biết trước (một từ vựng cố định $V$), ta có một **tác vụ từ vựng đóng (closed vocabulary task)** **(L6 S5)**. Phổ biến hơn, văn bản kiểm thử chứa các từ **ngoài từ vựng (Out-of-Vocabulary, OOV)** chưa từng thấy khi huấn luyện—một **tác vụ từ vựng mở (open vocabulary task)** **(L6 S5)**. Để mô hình hóa từ OOV bằng token từ chưa biết `<UNK>` **(L6 S5)**:

1. Chọn một bộ từ vựng cố định $L$ kích thước $V$ (ví dụ giữ các từ thường gặp và loại các từ hiếm).
2. Khi chuẩn hóa văn bản corpus huấn luyện, thay mọi từ không thuộc $L$ bằng `<UNK>`.
3. Huấn luyện xác suất $N$-gram của `<UNK>` như mọi từ bình thường.
4. Khi giải mã/kiểm thử, thay mọi từ chưa thấy bằng `<UNK>` và tra xác suất đã huấn luyện của nó.

### 6.3 Hiệu quả ở quy mô web, Stupid Backoff và các LM nâng cao

Xử lý corpus $N$-gram quy mô web (như của Google) đòi hỏi **cắt tỉa (pruning)** mạnh và **hiệu quả kỹ thuật** **(L6 S6)**:

- **Cắt tỉa:** Chỉ lưu các $N$-gram có số đếm trên một ngưỡng (ví dụ bỏ các $N$-gram bậc cao chỉ xuất hiện một lần, vốn chiếm đa số theo định luật Zipf), hoặc dùng **cắt tỉa dựa trên entropy** để bỏ các $N$-gram ít làm thay đổi perplexity trên tập giữ lại **(L6 S6)**.
- **Hiệu quả:** Dùng cây trie, **bộ lọc Bloom (Bloom filter)** xấp xỉ, chỉ số từ dạng số nguyên với **mã Huffman** (đưa từ vựng lớn vào hai byte), và **lượng tử hóa xác suất (probability quantization)** (4–8 bit thay vì số thực 8 byte) **(L6 S6)**.

Để làm trơn LM quy mô web, **Stupid Backoff** (Brants et al., 2007) bỏ hẳn việc chiết khấu và dùng tần suất tương đối chưa chuẩn hóa với hệ số lùi cố định $0.4$ **(L6 S7)**:

$$
S(w_i \mid w_{i-k+1}^{i-1}) = \begin{cases} \dfrac{\text{count}(w_{i-k+1}^i)}{\text{count}(w_{i-k+1}^{i-1})} & \text{if } \text{count}(w_{i-k+1}^i) > 0 \\ 0.4\, S(w_i \mid w_{i-k+2}^{i-1}) & \text{otherwise} \end{cases}, \qquad S(w_i) = \frac{\text{count}(w_i)}{N}
$$

Lưu ý ký hiệu $S(\cdot)$ thay cho $P(\cdot)$: vì không có khối xác suất nào bị chiết khấu khỏi các bậc cao, các giá trị thu được là **điểm số (scores)** không cộng lại bằng $1$, nhưng ở quy mô web khổng lồ, Stupid Backoff cho kết quả ngang các phương pháp làm trơn phức tạp hơn nhiều **(L6 S7 + transcript)**.

Tóm lại các phương pháp làm trơn đến đây: add-1 phù hợp cho phân loại văn bản (không phải LM), **Kneser-Ney nội suy mở rộng (Extended Interpolated Kneser-Ney)** là phương pháp chuẩn cho LM thông thường, và **Stupid Backoff** là chuẩn cho $N$-gram quy mô web **(L6 S8)**. Ngoài $N$-gram chuẩn, các hướng nâng cao gồm **mô hình phân biệt (discriminative models)** (tối ưu trọng số $N$-gram trực tiếp cho tác vụ phía sau), **mô hình dựa trên phân tích cú pháp (parsing-based models)** và **mô hình bộ nhớ đệm (caching models)** tăng xác suất cho các từ vừa xuất hiện gần đây **(L6 S9)**:

$$
P_{\text{CACHE}}(w \mid \text{history}) = \lambda P(w_i \mid w_{i-2} w_{i-1}) + (1 - \lambda) \frac{c(w \in \text{history})}{|\text{history}|}
$$

Tuy nhiên, mô hình bộ nhớ đệm hoạt động rất kém trong nhận dạng tiếng nói (một câu hỏi được đặt ra ở **(L6 S9)**; xem ghi chú Bổ sung bên dưới).

## 7. Làm trơn nâng cao: ước lượng Good-Turing (L7)

### 7.1 Làm trơn add-k và làm trơn với tiên nghiệm unigram

Một tổng quát hóa trực tiếp của add-1 là **làm trơn add-$k$**, thay $1$ bằng một hằng số nhỏ hơn $k$ (hoặc tương đương $m = kV$, cộng $m(1/V)$ vào tử số) **(L7 S3)**:

$$
P_{\text{Add-}k}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) + k}{c(w_{i-1}) + kV} = \frac{c(w_{i-1}, w_i) + m(1/V)}{c(w_{i-1}) + m}
$$

Thay vì kéo về một tiên nghiệm đều $1/V$, **làm trơn với tiên nghiệm unigram (Unigram Prior Smoothing)** cộng thêm $m P(w_i)$—hoạt động như một phép nội suy đơn giản với xác suất unigram—dù vẫn chưa bằng các phương pháp làm trơn LM tốt nhất **(L7 S4 + transcript)**:

$$
P_{\text{UnigramPrior}}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) + m P(w_i)}{c(w_{i-1}) + m}
$$

### 7.2 Tần suất của tần suất và trực giác Good-Turing

Các phương pháp làm trơn nâng cao—**Good-Turing**, **Kneser-Ney** và **Witten-Bell**—có chung một trực giác cốt lõi: **dùng số lượng những thứ đã thấy một lần ($N_1$) để ước lượng xác suất của những thứ chưa bao giờ thấy ($N_0$)** **(L7 S5)**.

Định nghĩa $N_c$ là **tần suất của tần suất $c$ (frequency of frequency)**: số loại từ (hoặc $N$-gram) khác nhau xuất hiện đúng $c$ lần **(L7 S6)**. Ví dụ, trong *"Sam I am I am Sam I do not eat"*, các số đếm là `I`: 3, `sam`: 2, `am`: 2, `do`: 1, `not`: 1, `eat`: 1, cho $N_1 = 3$, $N_2 = 2$, $N_3 = 1$ **(L7 S6)**.

Trong **kịch bản câu cá** của Josh Goodman, giả sử bạn câu được $18$ con cá: $10$ cá chép, $3$ cá rô, $2$ cá trắng, $1$ cá hồi suối, $1$ cá hồi và $1$ con lươn ($N_1 = 3$, $N_2 = 1$) **(L7 S7)**.

- Khả năng con cá tiếp theo thuộc một **loài mới** (cá trê hay cá vược, $c = 0$) là bao nhiêu? Good-Turing dành ra khối xác suất của các loài xuất hiện một lần: $P^*_{GT}(\text{unseen}) = N_1 / N = 3/18$ **(L7 S7–S8)**.
- Vì $3/18$ khối xác suất đã được dành cho các loài chưa thấy, các loài đã quan sát như **cá hồi suối (trout)** ($c = 1$) phải bị chiết khấu xuống dưới $1/18$ **(L7 S7)**.

Good-Turing định nghĩa khối xác suất cho các sự kiện chưa thấy và số đếm điều chỉnh $c^*$ là **(L7 S8)**:

$$
P^*_{GT}(\text{things with zero frequency}) = \frac{N_1}{N}, \qquad c^* = \frac{(c + 1) N_{c+1}}{N_c}
$$

Với cá hồi suối ($c=1$), $c^*(\text{trout}) = 2 \cdot N_2 / N_1 = 2 \cdot 1/3 = 2/3$, nên $P^*_{GT}(\text{trout}) = (2/3)/18 = 1/27 < 1/18$ **(L7 S8)**.

### 7.3 Biện minh bằng bỏ-một-ra, các phức tạp và số đếm thực nghiệm

**Ney, Essen và Kneser (1995)** suy ra Good-Turing bằng **kiểm định bỏ-một-ra (leave-one-out validation)** **(L7 S9–S10)**: với $c$ token huấn luyện, lần lượt bỏ ra từng token để tạo $c$ tập huấn luyện kích thước $c-1$ và $c$ tập giữ lại kích thước $1$.

- Một token giữ lại là chưa thấy trong tập huấn luyện rút gọn của nó đúng khi nó xuất hiện một lần ($c=1$) trong tập gốc; do đó tỉ lệ chưa thấy là $N_1 / c$ **(L7 S10)**.
- Một token giữ lại được thấy $k$ lần trong tập huấn luyện rút gọn của nó đúng khi nó xuất hiện $k+1$ lần trong tập gốc; do đó tổng tỉ lệ token rơi vào ngăn $k$ là $(k+1)N_{k+1} / c$ **(L7 S10)**.
- Chia đều xác suất đó cho $N_k$ loại từ trong ngăn $k$ cho xác suất $(k+1)N_{k+1}/(c N_k)$ mỗi loại, hay số đếm kỳ vọng $k^* = (k+1)N_{k+1}/N_k$ **(L7 S10)**.

Trong thực tế, Good-Turing thực nghiệm bị hỏng với **$k$ lớn** (như *the* với $c = 4417$): $N_k$ trở nên nhiễu và đầy số không ($N_{k+1} = 0$ phá hỏng ước lượng) **(L7 S11)**. **Simple Good-Turing** (Gale và Sampson) giữ $N_k$ thực nghiệm cho các số đếm nhỏ khi $N_k > N_{k+1}$ và thay các số đếm bậc cao không tin cậy bằng một luật lũy thừa khớp tốt nhất **(L7 S11)**.

Trên $22\text{ million}$ từ của AP Newswire (Church và Gale, 1991), Good-Turing cho ra **(L7 S12)**:

| Count $c$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Good-Turing $c^*$** | .0000270 | 0.446 | 1.26 | 2.24 | 3.24 | 4.22 | 5.19 | 6.21 | 7.24 | 8.25 |

Hãy chú ý một quy luật nổi bật với $c \ge 2$: **$c^*$ luôn xấp xỉ $c - 0.75$** **(L7 S12, L8 S2)**!

## 8. Làm trơn nâng cao: chiết khấu tuyệt đối và Kneser-Ney (L8)

### 8.1 Từ Good-Turing đến chiết khấu tuyệt đối

Vì Good-Turing chiết khấu gần như đều khoảng $\approx 0.75$ với $c \ge 2$, **nội suy chiết khấu tuyệt đối (Absolute Discounting Interpolation)** bỏ qua hẳn việc tính các ngăn $N_c$ và trừ đi một lượng chiết khấu cố định $d$ (ví dụ $d = 0.75$, có thể dùng chiết khấu riêng cho số đếm $1$ và $2$) **(L8 S2–S3)**:

$$
P_{\text{AbsoluteDiscounting}}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) - d}{c(w_{i-1})} + \lambda(w_{i-1}) P(w_i)
$$

Tuy nhiên, dùng unigram MLE chuẩn $P(w_i)$ ở đây có một khiếm khuyết tinh tế **(L8 S3–S4)**.

### 8.2 Xác suất tiếp nối và Kneser-Ney bigram

Xét trò chơi Shannon: *"I can't see without my reading \_\_\_\_\_\_\_\_\_?"* **(L8 S4)**. Trong một corpus điển hình, *"Francisco"* có thể có tần suất unigram cao hơn *"glasses"*, nhưng *"Francisco"* là một dự đoán tồi sau *"reading"* vì *"Francisco"* gần như chỉ đứng sau *"San"* **(L8 S4)**. Vì số hạng unigram bậc thấp chỉ quan trọng *đúng khi bigram chưa được thấy*, ta không muốn tần suất từ thô ("$w$ nói chung khả năng xuất hiện ra sao?"), mà muốn **xác suất tiếp nối (continuation probability)**: *$w$ có khả năng xuất hiện như một phần tiếp nối mới trong nhiều ngữ cảnh khác nhau đến mức nào?* **(L8 S4)**.

Mỗi loại bigram duy nhất $(w_{i-1}, w)$ là một phần tiếp nối mới vào lần đầu nó xuất hiện. Do đó, **$P_{\text{CONTINUATION}}(w)$** tỉ lệ với số loại từ đứng trước $w_{i-1}$ khác nhau đứng trước $w$, chuẩn hóa theo tổng số loại bigram **(L8 S5–S6)**:

$$
P_{\text{CONTINUATION}}(w) = \frac{|\{w_{i-1} : c(w_{i-1}, w) > 0\}|}{|\{(w_{j-1}, w_j) : c(w_{j-1}, w_j) > 0\}|} = \frac{|\{w_{i-1} : c(w_{i-1}, w) > 0\}|}{\sum_{w'} |\{w'_{i-1} : c(w'_{i-1}, w') > 0\}|}
$$

Một từ như *Francisco* chỉ xuất hiện trong một ngữ cảnh (*San*) có xác suất tiếp nối rất thấp, còn *glasses* xuất hiện sau nhiều từ thì có xác suất tiếp nối cao **(L8 S6)**.

Kết hợp chiết khấu tuyệt đối với xác suất tiếp nối cho ra **làm trơn Kneser-Ney nội suy cho bigram (Bigram Interpolated Kneser-Ney Smoothing)** **(L8 S7)**:

$$
P_{\text{KN}}(w_i \mid w_{i-1}) = \frac{\max(c(w_{i-1}, w_i) - d, 0)}{c(w_{i-1})} + \lambda(w_{i-1}) P_{\text{CONTINUATION}}(w_i)
$$

trong đó $\lambda(w_{i-1})$ là hằng số chuẩn hóa bằng tổng khối xác suất đã chiết khấu khỏi ngữ cảnh $w_{i-1}$—tức là chiết khấu đã chuẩn hóa $d / c(w_{i-1})$ nhân với số loại từ khác nhau đứng sau $w_{i-1}$ **(L8 S7)**:

$$
\lambda(w_{i-1}) = \frac{d}{c(w_{i-1})} |\{w : c(w_{i-1}, w) > 0\}|
$$

### 8.3 Công thức đệ quy của Kneser-Ney cho N-gram

Với $n$-gram tổng quát, **Kneser-Ney nội suy (Interpolated Kneser-Ney)** được định nghĩa đệ quy **(L8 S8)**:

$$
P_{\text{KN}}(w_i \mid w_{i-n+1}^{i-1}) = \frac{\max\bigl(c_{\text{KN}}(w_{i-n+1}^{i}) - d, 0\bigr)}{c_{\text{KN}}(w_{i-n+1}^{i-1})} + \lambda(w_{i-n+1}^{i-1}) P_{\text{KN}}(w_i \mid w_{i-n+2}^{i-1})
$$

trong đó $c_{\text{KN}}(\cdot)$ dùng số đếm thô của corpus chỉ ở bậc $n$-gram cao nhất, và dùng **số đếm tiếp nối (continuation counts)** (số ngữ cảnh một-từ khác nhau đứng trước $\cdot$) ở mọi bậc thấp hơn **(L8 S8)**:

$$
c_{\text{KN}}(\bullet) = \begin{cases} \text{count}(\bullet) & \text{for the highest order} \\ \text{continuationcount}(\bullet) & \text{for lower order} \end{cases}
$$

## 9. Bổ sung — Cài đặt Python và ghi chú sâu hơn

> [!note] Bổ sung — Vì sao bộ nhớ đệm thất bại trong nhận dạng tiếng nói (L6 S9) và chi tiết về Good-Turing/perplexity
> - **Vì sao bộ nhớ đệm thất bại trong nhận dạng tiếng nói tự động (ASR) (L6 S9):** Khi giải mã ASR, một giả thuyết chứa từ bị nhận dạng sai (lỗi nhận dạng) được đưa vào lịch sử gần đây; LM bộ nhớ đệm khi đó lại tăng xác suất của chính từ sai đó, khiến bộ giải mã lặp lại cùng một lỗi ("lan truyền lỗi / vòng phản hồi dương").
> - **Đồng nhất thức hệ số phân nhánh (L3 S7–S8):** Theo lý thuyết thông tin, perplexity bằng $2^{H(P)}$ với $H(P) = -\sum_x P(x) \log_2 P(x)$ là entropy tính bằng bit. Với ví dụ tổng đài ở L3 S7 ($3$ lệnh mỗi lệnh $1/4$, cộng $30{,}000$ tên mỗi tên $1/120{,}000$): $H = -3 \cdot \frac{1}{4}\log_2(1/4) - 30{,}000 \cdot \frac{1}{120{,}000}\log_2(1/120{,}000) \approx 1.5 + 4.218 = 5.718\text{ bits}$, cho $2^{5.718} \approx 52.64 \approx 53$.
> - **Ghi chú số học ở L5 S4:** Ở L5 S4, $400 / 1{,}000{,}000$ được in thành `.004`, trong khi tính đúng cho $0.0004$.
> - **Kích thước từ vựng Berkeley Restaurant ở L5 S6–S7:** Chia $(608+1)/(927+V) \approx 0.2566 \approx 0.26$ khớp với $V = 1{,}446$ (Jurafsky & Martin Chương 3), cho số đếm tái tạo $c^*(\text{want, to}) = 609 \times 927 / (927 + 1446) \approx 237.9 \approx 238$ và $c^*(\text{chinese, food}) = 83 \times 158 / (158 + 1446) \approx 8.18 \approx 8.2$.

```mermaid
flowchart TD
    A["Raw N-gram MLE (Zeros break test P and PP)"] --> B["Add-1 / Add-k (Distorts frequent counts)"]
    A --> C["Interpolation & Backoff (Mix/fallback to lower orders)"]
    A --> D["Good-Turing (Use N1 to estimate unseen; c* ≈ c - 0.75)"]
    D --> E["Absolute Discounting (Subtract fixed d)"]
    E --> F["Interpolated Kneser-Ney (Discount d + P_continuation)"]
    C --> F
    C --> G["Stupid Backoff (Unnormalized 0.4 scale for web scale)"]
```

> [!example] Bổ sung — Python thư viện chuẩn: bigram MLE, Laplace, perplexity và Kneser-Ney nội suy
> Đoạn script dưới đây xây các mô hình bigram MLE, add-1 (Laplace) và Kneser-Ney nội suy trên một corpus đồ chơi nhỏ, mở rộng các câu Dr. Seuss bằng cặp đối lập *San Francisco* và *reading glasses*, kiểm tra tính chuẩn hóa xác suất ($\sum_w P(w \mid w_{i-1}) = 1$), so sánh `P_continuation` và tính perplexity của câu.

```python
import math
from collections import Counter, defaultdict

train_sentences = [
    "<s> i am sam </s>",
    "<s> sam i am </s>",
    "<s> i do not like green eggs and ham </s>",
    "<s> we visited san francisco </s>",
    "<s> they love san francisco </s>",
    "<s> she lives in san francisco </s>",
    "<s> i need reading glasses </s>",
    "<s> he bought new glasses </s>",
]

tokens_list = [s.split() for s in train_sentences]
unigram = Counter(w for sent in tokens_list for w in sent)
bigram = Counter((sent[i - 1], sent[i]) for sent in tokens_list for i in range(1, len(sent)))
vocab = sorted(unigram.keys())
V = len(vocab)

def p_mle(prev_w, w):
    return bigram[(prev_w, w)] / unigram[prev_w] if unigram[prev_w] > 0 else 0.0

def p_laplace(prev_w, w):
    return (bigram[(prev_w, w)] + 1) / (unigram[prev_w] + V)

preceding_types = defaultdict(set)
following_types = defaultdict(set)
for w_prev, w in bigram:
    preceding_types[w].add(w_prev)
    following_types[w_prev].add(w)
total_bigram_types = len(bigram)

def p_continuation(w):
    return len(preceding_types[w]) / total_bigram_types

def p_kneser_ney(prev_w, w, d=0.75):
    c_prev = unigram[prev_w]
    if c_prev == 0:
        return p_continuation(w)
    discounted = max(bigram[(prev_w, w)] - d, 0.0) / c_prev
    lam = (d / c_prev) * len(following_types[prev_w])
    return discounted + lam * p_continuation(w)

def perplexity(sentence, prob_fn):
    words = sentence.split()
    log_prob = 0.0
    for i in range(1, len(words)):
        p = prob_fn(words[i - 1], words[i])
        if p == 0.0:
            return float("inf")
        log_prob += math.log(p)
    return math.exp(-log_prob / (len(words) - 1))

test_seen = "<s> i am sam </s>"
test_unseen = "<s> i like new glasses </s>"

print(f"V={V} bigram_types={total_bigram_types}")
print(f"SumCheck Laplace={sum(p_laplace('sam', w) for w in vocab):.4f} KN={sum(p_kneser_ney('sam', w) for w in vocab):.4f}")
print(f"P_MLE(i|<s>)={p_mle('<s>', 'i'):.4f} P_Laplace(i|<s>)={p_laplace('<s>', 'i'):.4f}")
print(f"francisco: c={unigram['francisco']} P_cont={p_continuation('francisco'):.4f}")
print(f"glasses:   c={unigram['glasses']} P_cont={p_continuation('glasses'):.4f}")
print(f"P_KN(francisco|reading)={p_kneser_ney('reading', 'francisco'):.4f} P_KN(glasses|reading)={p_kneser_ney('reading', 'glasses'):.4f}")
print(f"Seen PP:   MLE={perplexity(test_seen, p_mle):.2f} Laplace={perplexity(test_seen, p_laplace):.2f} KN={perplexity(test_seen, p_kneser_ney):.2f}")
print(f"Unseen PP: MLE={perplexity(test_unseen, p_mle)} Laplace={perplexity(test_unseen, p_laplace):.2f} KN={perplexity(test_unseen, p_kneser_ney):.2f}")
# V=27 bigram_types=35
# SumCheck Laplace=1.0000 KN=1.0000
# P_MLE(i|<s>)=0.3750 P_Laplace(i|<s>)=0.1143
# francisco: c=3 P_cont=0.0286
# glasses:   c=2 P_cont=0.0571
# P_KN(francisco|reading)=0.0214 P_KN(glasses|reading)=0.2929
# Seen PP:   MLE=2.15 Laplace=11.74 KN=3.97
# Unseen PP: MLE=inf Laplace=15.94 KN=8.58
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Lùi và nội suy:** Lùi chỉ dùng đến mô hình bậc thấp khi số đếm $N$-gram bậc cao bằng không (hoặc dưới ngưỡng), còn nội suy *luôn* trộn mô hình bậc cao và bậc thấp. Nội suy hoạt động tốt hơn trong thực tế **(L6 S2)**.
- **$S(\cdot)$ của Stupid Backoff không phải là một phân phối xác suất:** Vì Stupid Backoff không chiết khấu tần suất tương đối bậc cao trước khi nhân các bậc lùi với $0.4$, $\sum_w S(w \mid \text{context}) \neq 1$. Nó cho ra điểm số tương đối chứ không phải xác suất đã chuẩn hóa **(L6 S7)**.
- **Không so sánh perplexity giữa các bộ từ vựng hay cách tách từ khác nhau:** Perplexity phụ thuộc trực tiếp vào từ vựng và cách tách từ (cũng như cách xử lý `<UNK>`); hơn nữa, perplexity thấp trên corpus cùng miền không đảm bảo độ chính xác ngoại tại tốt nếu miền triển khai thực tế thay đổi **(L3 S4, L4 S6)**.
- **$N_1$ của Good-Turing và $P_{\text{CONTINUATION}}$ của Kneser-Ney:** Good-Turing dùng *số loại xuất hiện một lần* ($N_1$) để dành khối xác suất cho sự kiện chưa thấy, còn Kneser-Ney thay xác suất unigram bậc thấp bằng *số ngữ cảnh bên trái khác nhau* mà một từ đi theo—ngăn các từ tần suất cao nhưng chỉ có một ngữ cảnh như *Francisco* lấn át các ngữ cảnh chưa thấy **(L7 S5, L8 S4–S6)**.
- **Làm trơn add-1 cho N-gram so với cho phân loại:** Dù làm trơn Laplace hoạt động tạm ổn cho phân loại văn bản Naive Bayes (không gian đặc trưng nhỏ hơn hoặc ít số không hơn trên mỗi lớp), nó phá hỏng mô hình ngôn ngữ $N$-gram vì làm méo nặng các số đếm đã quan sát (ví dụ co `chinese food` từ $82$ xuống $8.2$) **(L5 S8–S9)**.

## Tóm tắt

- Mô hình ngôn ngữ tính $P(W)$ qua quy tắc dây chuyền và xấp xỉ lịch sử dài bằng giả định Markov $N$-gram, đánh đổi độ chính xác cục bộ với phụ thuộc xa **(L1)**.
- MLE ước lượng $P(w_i \mid w_{i-1}) = c(w_{i-1}, w_i)/c(w_{i-1})$, tính trong không gian log để tránh tràn số dưới và tăng tốc chấm điểm **(L2)**.
- Đánh giá ngoại tại là lý tưởng nhưng chậm; perplexity $\text{PP}(W) = P(W)^{-1/N}$ là một đại lượng nội tại nhanh, biểu diễn hệ số phân nhánh tương đương có trọng số **(L3)**.
- $N$-gram chưa thấy trong tập kiểm thử (số không) khiến corpus kiểm thử có xác suất $0$ và perplexity không xác định; làm trơn lấy bớt khối xác suất từ các sự kiện đã thấy để bù cho các số không **(L4–L5)**.
- Add-1 làm méo số đếm quá nặng; các LM thực tế dựa vào nội suy tuyến tính với tập giữ lại, `<UNK>` cho từ vựng mở, Stupid Backoff ở quy mô web, Good-Turing ($c^* \approx c - 0.75$) và **Kneser-Ney nội suy** đệ quy dùng xác suất tiếp nối **(L5–L8)**.

## Câu hỏi ôn tập

1. Vì sao ta không thể ước lượng trực tiếp $P(w_n \mid w_1 \dots w_{n-1})$ từ số đếm trên corpus mà không cần giả định Markov?
2. Sự khác nhau giữa *số không cấu trúc* và *số không ngẫu nhiên* trong bảng bigram là gì? Cho một ví dụ từ corpus Berkeley Restaurant.
3. Giải thích vì sao cực tiểu hóa perplexity trên tập kiểm thử về mặt toán học giống hệt cực đại hóa xác suất của tập kiểm thử đó. Vì sao perplexity đôi khi là một độ đo gây hiểu lầm?
4. Dùng số đếm tái tạo, giải thích vì sao làm trơn add-1 (Laplace) bị xem là "công cụ thô" cho mô hình $N$-gram.
5. Trong làm trơn Kneser-Ney, vì sao *glasses* nhận xác suất tiếp nối cao hơn *Francisco* ngay cả khi *Francisco* có số đếm unigram thô cao hơn? $\lambda(w_{i-1})$ đảm bảo phân phối bigram cộng lại bằng $1$ như thế nào?
6. So sánh **Stupid Backoff** với **Kneser-Ney nội suy** về tính chuẩn hóa xác suất, chi phí tính toán và quy mô corpus mục tiêu.

> [!question]- Đáp án ngắn
> 1. Vì ngôn ngữ có tính sản sinh và có quá nhiều câu dài khả dĩ; hầu như mọi chuỗi tiền tố dài + từ cụ thể đều có số đếm $0$ ngay cả trong corpus khổng lồ **(L1 S7)**.
> 2. Số không cấu trúc là không thể có về ngữ pháp (ví dụ $P(\text{want} \mid \text{spend}) = 0$, hai động từ liên tiếp không tương thích), còn số không ngẫu nhiên là hợp ngữ pháp nhưng không có trong mẫu huấn luyện hữu hạn (ví dụ $P(\text{food} \mid \text{to}) = 0$) **(L2 S8 + transcript)**.
> 3. Vì $\text{PP}(W) = P(W)^{-1/N}$ với $N > 0$, $\text{PP}(W)$ giảm ngặt theo $P(W)$, nên cực tiểu hóa $\text{PP}(W)$ là cực đại hóa $P(W)$. Tuy nhiên, perplexity có thể gây hiểu lầm khi dữ liệu kiểm thử khác dữ liệu huấn luyện hoặc không phản ánh lỗi của tác vụ phía sau **(L3 S4, S6)**.
> 4. Số đếm tái tạo $c^* = \frac{(c+1)c(w_{i-1})}{c(w_{i-1})+V}$ co các số đếm quan sát cao lại $3\times$ đến $10\times$ (ví dụ `want to` $608 \rightarrow 238$, `chinese food` $82 \rightarrow 8.2$) vì cộng $1$ cho mỗi từ trong $V$ từ có thể đứng sau chuyển một khối xác suất khổng lồ sang các bigram chưa thấy **(L5 S7–S9)**.
> 5. $P_{\text{CONTINUATION}}(w)$ đếm số loại từ đứng trước khác nhau $|\{w_{i-1} : c(w_{i-1}, w) > 0\}|$ chuẩn hóa theo tổng số loại bigram; *Francisco* hầu như chỉ đứng sau *San*, còn *glasses* đứng sau nhiều từ (*reading*, *new*, …). Đặt $\lambda(w_{i-1}) = \frac{d}{c(w_{i-1})}|\{w : c(w_{i-1}, w) > 0\}|$ bằng đúng tổng khối xác suất đã trừ khỏi mọi phần tiếp nối đã quan sát của $w_{i-1}$, nên nhân với $\sum_w P_{\text{CONTINUATION}}(w) = 1$ sẽ khôi phục tổng về $1$ **(L8 S4–S7)**.
> 6. Kneser-Ney chiết khấu số đếm và chuẩn hóa bằng $\lambda$ để xác suất cộng lại bằng $1$, nên lý tưởng cho LM chuẩn và đánh giá perplexity, dù phải lưu số đếm tiếp nối và các tập loại từ. Stupid Backoff bỏ qua chiết khấu và nhân các bậc thấp với $0.4$, cho ra điểm số chưa chuẩn hóa $S$, nhanh và hiệu quả ở quy mô web **(L6 S7–S8, L8 S7)**.

## Tài liệu tham khảo

- Coursera NLP (Dan Jurafsky), Tuần 2 — Language Modeling (`slides 02-01-ngram Intro (local teaching source)` đến `slides 02-01-adv Knes Ney Smooth (local teaching source)` và transcript `4 - 1` đến `4 - 8`; tài liệu riêng của môn học, không công bố).
- Jurafsky, D., & Martin, J. H., *Speech and Language Processing*, Chương 3 (*N-gram Language Models*).
- Brants, T., Popat, A. C., Xu, P., Och, F. J., & Dean, J. (2007). *Large language models in machine translation* (Stupid Backoff).
- Church, K. W., & Gale, W. A. (1991). *A comparison of the enhanced Good-Turing and deleted estimation methods for estimating probabilities of English bigrams*.
- Ney, H., Essen, U., & Kneser, R. (1995). *On the estimation of 'small' probabilities by leaving-one-out*.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
