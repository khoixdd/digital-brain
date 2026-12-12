---
title: Coursera 4.1 — Bộ phân loại phân biệt và entropy cực đại (Discriminative and Maximum Entropy Classifiers)
note_id: natural-language-processing-coursera-maximum-entropy-classifiers
lang: vi
type: article
order: 41
sources:
  - slides 04-01-Generative vs Distriminative Models (local teaching source) (L1, slides 1–8) & transcript 8 - 1
  - slides 04-01-Discriminative Model Features (local teaching source) (L2, slides 1–12) & transcript 8 - 2
  - slides 04-01-Feature-based Linear Classifiers (local teaching source) (L3, slides 1–9) & transcript 8 - 3
  - slides 04-01-Building a Maxent Model (local teaching source) (L4, slides 1–4) & transcript 8 - 4
  - slides 04-01 (local teaching source) (L5, Naive Bayes vs. Maxent models, slides 1–6) & transcript 8 - 5
  - slides 04-01-Maximizing the Likelihood (local teaching source) (L6, slides 1–11) & transcript 8 - 6
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: c60131e74fb6
tags:
  - natural-language-processing
  - coursera
  - maxent
  - logistic-regression
  - discriminative-models
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Sáu bài trong thư mục Coursera `[4-1]Week 4 - Discriminative classifiers_Maximum Entropy classifiers` (Christopher Manning): slide và transcript. **(L3 S5)** = bài 3, slide 5.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm phần suy dẫn, số liệu tính lại và code Python chạy được, không có trong bài giảng.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Các tuần trước xây dựng các mô hình **sinh (generative)**: mô hình ngôn ngữ $N$-gram và Naive Bayes. Thư mục này giới thiệu các mô hình **phân biệt (discriminative)** hay mô hình có điều kiện, đặc biệt là mô hình **entropy cực đại (maximum entropy, maxent)**—thực chất là hồi quy logistic đa lớp trong cách trình bày của NLP. Các bài đi theo một mạch thẳng:

1. mô hình đồng thời và mô hình có điều kiện, và vì sao ước lượng có điều kiện đáng giá (L1);
2. một *đặc trưng (feature)* là gì trong maxent (L2);
3. các đặc trưng có trọng số trở thành một bộ phân loại tuyến tính rồi thành xác suất qua softmax như thế nào (L3);
4. quy trình thực tế để xây một mô hình maxent (L4);
5. vì sao Naive Bayes đếm trùng bằng chứng tương quan còn maxent thì không (L5);
6. cách khớp trọng số: gradient của log-khả năng có điều kiện là *số đếm thực nghiệm trừ số đếm dự đoán* (L6).

**Mục tiêu học tập.** Sau thư mục này, bạn có thể:

- phân biệt mô hình đồng thời (sinh) $P(c, d)$ với mô hình có điều kiện (phân biệt) $P(c \mid d)$ và nêu ví dụ cho mỗi loại;
- viết các đặc trưng maxent dưới dạng hàm chỉ báo $f_i(c, d) = [\Phi(d) \wedge c = c_j]$ và tính kỳ vọng thực nghiệm và kỳ vọng theo mô hình của chúng;
- tính tay xác suất các lớp của một mô hình maxent bằng softmax;
- giải thích, bằng ví dụ Asia/Europe, cách Naive Bayes đếm trùng các đặc trưng tương quan;
- suy ra $\partial \log P(C \mid D, \lambda) / \partial \lambda_i = \text{actual count}(f_i) - \text{predicted count}(f_i, \lambda)$ và phát biểu điều gì đúng tại điểm tối ưu.

## 1. Mô hình sinh và mô hình phân biệt (L1)

Đến giờ môn học dùng các **mô hình sinh**: mô hình ngôn ngữ và Naive Bayes (L1 S2). Các mô hình xác suất có điều kiện hay phân biệt hiện được dùng rộng rãi trong NLP, xử lý tiếng nói, truy xuất thông tin và học máy vì (L1 S2):

- chúng cho độ chính xác cao;
- chúng giúp dễ dàng đưa vào nhiều đặc trưng quan trọng về mặt ngôn ngữ;
- chúng cho phép tự động xây dựng các mô-đun NLP độc lập với ngôn ngữ, dễ chuyển sang bài toán khác.

**Mô hình đồng thời và mô hình có điều kiện** (L1 S3–S4). Cho dữ liệu $\{(d, c)\}$ gồm các quan sát $d$ ghép với các lớp ẩn $c$.

| | Đồng thời (sinh) | Có điều kiện (phân biệt) |
| --- | --- | --- |
| Mô hình | $P(c, d)$: xác suất trên cả dữ liệu quan sát lẫn lớp ẩn; dữ liệu được *sinh ra* từ cấu trúc ẩn | $P(c \mid d)$: coi dữ liệu là đã cho; đặt xác suất lên cấu trúc ẩn khi biết dữ liệu |
| Ví dụ | mô hình $n$-gram, Naive Bayes, mô hình Markov ẩn, văn phạm phi ngữ cảnh xác suất, các mô hình dóng hàng dịch máy IBM | hồi quy logistic, mô hình log-tuyến tính có điều kiện hay entropy cực đại, trường ngẫu nhiên có điều kiện (CRF); cả SVM và perceptron (trung bình), là phân biệt nhưng không trực tiếp mang tính xác suất |
| Mục tiêu huấn luyện | khả năng đồng thời; với mô hình phân loại, tối ưu là hiển nhiên: **tần suất tương đối** | khả năng có điều kiện; **khó** tối ưu hơn, nhưng **gắn chặt hơn với lỗi phân loại** |

**Mô hình đồ thị** (L1 S5). Trong sơ đồ mạng Bayes, hình tròn là biến ngẫu nhiên, đường nối là phụ thuộc trực tiếp, một số biến được quan sát và một số ẩn, và mỗi nút là một bộ phân loại nhỏ (bảng xác suất có điều kiện) dựa trên các cung đi vào nó.

```mermaid
flowchart TB
  subgraph NB["Naive Bayes (generative)"]
    C1(("c")) --> A1(("d1"))
    C1 --> A2(("d2"))
    C1 --> A3(("d3"))
  end
  subgraph LR["Logistic regression (discriminative)"]
    B1(("d1")) --> C2(("c"))
    B2(("d2")) --> C2
    B3(("d3")) --> C2
  end
```

Trong Naive Bayes, mũi tên đi từ lớp đến các từ, dù khi phân loại thì các từ mới là thứ ta quan sát được; hồi quy logistic đặt xác suất trực tiếp lên lớp khi biết $d_1, d_2, d_3$ (L1 S5, transcript).

**Mô hình có điều kiện hoạt động tốt** (L1 S7). Klein và Manning (2002) làm khử nhập nhằng nghĩa từ (word sense disambiguation, WSD) trên dữ liệu Senseval-1 với **đúng cùng các đặc trưng và cùng cách làm trơn**, chỉ thay đổi mục tiêu ước lượng:

| Mục tiêu | Độ chính xác huấn luyện | Độ chính xác kiểm thử |
| --- | --- | --- |
| Khả năng đồng thời (Naive Bayes) | 86.8 | 73.6 |
| Khả năng có điều kiện | 98.5 | 76.1 |

Trên dữ liệu kiểm thử, mô hình có điều kiện tốt hơn 2.5 điểm. Bước nhảy trên tập *huấn luyện* cũng là một lời cảnh báo: mô hình có điều kiện rất dễ ghi nhớ dữ liệu huấn luyện và dễ **quá khớp**, điều mà các bài sau kiểm soát bằng chính quy hóa (L1 S7, transcript).

> [!note] Bổ sung — một con số khác nhau giữa slide và transcript
> Slide ghi 86.8 cho mô hình đồng thời trên tập huấn luyện; người giảng nói 86.5. Các số trên tập kiểm thử và mức tăng 2.5 điểm thì khớp nhau.

## 2. Đặc trưng cho mô hình phân biệt (L2)

**Định nghĩa** (L2 S2). Trong maxent, một đặc trưng $f$ là một mẩu bằng chứng cơ bản nối điều ta quan sát ($d$) với một nhóm $c$ ta muốn dự đoán. Về hình thức, đặc trưng là một hàm có giá trị thực bị chặn, $f: C \times D \to \mathbb{R}$.

**Các đặc trưng ví dụ** (L2 S4–S5), cho từ cuối $w$ của các ngữ cảnh ngắn với từ đứng trước $w_{-1}$:

- $f_1(c, d) \equiv [c = \text{LOCATION} \wedge w_{-1} = \text{"in"} \wedge \text{isCapitalized}(w)]$
- $f_2(c, d) \equiv [c = \text{LOCATION} \wedge \text{hasAccentedLatinChar}(w)]$
- $f_3(c, d) \equiv [c = \text{DRUG} \wedge \text{ends}(w, \text{"c"})]$

| Dữ liệu | Lớp | $f_1$ | $f_2$ | $f_3$ |
| --- | --- | --- | --- | --- |
| *in Arcadia* | LOCATION | 1 | 0 | 0 |
| *in Québec* | LOCATION | 1 | 1 | 0 |
| *taking Zantac* | DRUG | 0 | 0 | 1 |
| *saw Sue* | PERSON | 0 | 0 | 0 |

Mô hình gán cho mỗi đặc trưng một **trọng số**: trọng số dương bỏ phiếu rằng cấu hình đó nhiều khả năng đúng, trọng số âm bỏ phiếu rằng nó nhiều khả năng sai (L2 S4). Chẳng hạn, một đặc trưng giống $f_1$ nhưng với $c = \text{DRUG}$ sẽ khớp với *in Arcadia* được gán nhãn là thuốc, và nên nhận trọng số âm (transcript).

**Hai kỳ vọng** (L2 S6) được dùng xuyên suốt:

$$\text{empirical } E(f_i) = \sum_{(c, d) \in \text{observed}(C, D)} f_i(c, d), \qquad E(f_i) = \sum_{(c, d) \in (C, D)} P(c, d)\, f_i(c, d)$$

Số đếm thực nghiệm (empirical) là số lần đặc trưng kích hoạt trên dữ liệu huấn luyện có nhãn; kỳ vọng theo mô hình là số đếm kỳ vọng của nó dưới phân phối của mô hình.

**Dạng thông thường của đặc trưng NLP** (L2 S7–S8). Một đặc trưng kết hợp (1) một hàm chỉ báo—một phép kiểm tra Boolean có/không—trên các thuộc tính của đầu vào và (2) một lớp cụ thể:

$$f_i(c, d) \equiv [\Phi(d) \wedge c = c_j] \qquad \text{(value 0 or 1)}$$

Mỗi đặc trưng chọn ra một tập con dữ liệu và gợi ý một nhãn cho nó. Ta gọi $\Phi(d)$ là một đặc trưng *của dữ liệu*; với mỗi lớp $c_j$, phép hội $\Phi(d) \wedge c = c_j$ là một đặc trưng *của cặp dữ liệu–lớp*. Do đó một $\Phi$ sinh ra một $f$ cho mỗi lớp.

**Mô hình dựa trên đặc trưng** (L2 S9). Quyết định về một điểm dữ liệu chỉ dựa trên các đặc trưng đang kích hoạt tại điểm đó:

| Tác vụ | Dữ liệu | Nhãn | Đặc trưng ví dụ |
| --- | --- | --- | --- |
| Phân loại văn bản | *… stocks hit a yearly low …* | BUSINESS | các từ của văn bản: stocks, hit, a, yearly, low, … |
| Khử nhập nhằng nghĩa từ | *… to restructure bank:MONEY debt.* | MONEY | $w_{-1}$ = restructure, $w_{+1}$ = debt, độ dài câu L = 12, … |
| Gán nhãn từ loại | *The previous fall …* | NN | $w$ = fall, $t_{-1}$ = JJ, $w_{-1}$ = previous |

Transcript bổ sung rằng các hệ thống WSD thường kết hợp đặc trưng túi từ của ngữ cảnh với đặc trưng về các từ kề bên cụ thể, và trong gán nhãn từ loại, nhãn của từ trước có thể là một đặc trưng vì việc gán nhãn tiến hành từ trái sang phải.

**Kết quả phân loại văn bản** (L2 S10). Zhang và Oles (2001) dùng đặc trưng có mặt của từ (sau khi chọn đặc trưng) trên dữ liệu Reuters:

| Bộ phân loại | F1 |
| --- | --- |
| Naive Bayes | 77.0% |
| Hồi quy tuyến tính | 86.0% |
| Hồi quy logistic | 86.4% |
| Máy vector hỗ trợ | 86.5% |

Khoảng cách lớn nằm giữa Naive Bayes và mọi mô hình phân biệt; khác biệt giữa các mô hình phân biệt với nhau là nhỏ, nên **chất lượng đặc trưng quan trọng hơn việc chọn giữa chúng** (transcript). Bài báo cũng nhấn mạnh **chính quy hóa (làm trơn)**, điều mà nhiều công trình NLP/IR ban đầu dùng phương pháp phân biệt đã bỏ qua (L2 S10).

**Các ứng dụng maxent khác** (L2 S11): phát hiện ranh giới câu (dấu chấm là kết thúc câu hay viết tắt?, Mikheev 2000); phân tích cảm xúc với unigram, bigram từ và số đếm từ loại (Pang và Lee 2002); gắn cụm giới từ (PP attachment: gắn vào động từ hay danh từ?, Ratnaparkhi 1998); và các quyết định phân tích cú pháp nói chung (Ratnaparkhi 1997; Johnson et al. 1999).

## 3. Bộ phân loại tuyến tính dựa trên đặc trưng và softmax (L3)

**Phân loại tuyến tính** (L3 S2–S3). Gán trọng số $\lambda_i$ cho mỗi đặc trưng $f_i$. Với một dữ liệu quan sát $d$, xét từng lớp $c$ và tính phiếu bầu của nó

$$\text{vote}(c) = \sum_i \lambda_i f_i(c, d)$$

rồi chọn lớp có phiếu bầu lớn nhất. Với $\lambda_1 = 1.8$, $\lambda_2 = -0.6$, $\lambda_3 = 0.3$ và dữ liệu *in Québec*:

| Lớp | Đặc trưng kích hoạt | Phiếu bầu |
| --- | --- | --- |
| PERSON | không có | 0 |
| LOCATION | $f_1, f_2$ | $1.8 - 0.6 = 1.2$ |
| DRUG | $f_3$ (*Québec* kết thúc bằng *c*) | 0.3 |

LOCATION thắng (L3 S3). Transcript giải thích dấu của các trọng số: $f_2$ được giả định là âm vì, ít nhất với tiếng Anh Mỹ, chữ có dấu thường gặp ở tên người hơn; $f_3$ dương yếu vì khá nhiều tên thuốc kết thúc bằng *c*.

**Các cách chọn trọng số** (L3 S4): **perceptron** tìm một ví dụ đang bị phân loại sai và đẩy nhẹ trọng số về phía phân loại đúng của nó; **các phương pháp dựa trên lề (SVM)** cực đại hóa khoảng cách giữa các lớp.

**Mô hình mũ (log-tuyến tính, maxent, logistic, Gibbs)** (L3 S5) biến phiếu bầu tuyến tính thành xác suất:

$$P(c \mid d, \lambda) = \frac{\exp \sum_i \lambda_i f_i(c, d)}{\sum_{c'} \exp \sum_i \lambda_i f_i(c', d)}$$

Hàm mũ **làm phiếu bầu luôn dương** và mẫu số **chuẩn hóa** chúng. Với *in Québec* (L3 S5):

$$P(\text{LOCATION} \mid \text{in Québec}) = \frac{e^{1.8} e^{-0.6}}{e^{1.8} e^{-0.6} + e^{0.3} + e^{0}} = 0.586, \quad P(\text{DRUG} \mid \cdot) = 0.238, \quad P(\text{PERSON} \mid \cdot) = 0.176$$

Các trọng số là tham số của mô hình xác suất, được kết hợp qua một hàm **softmax**. Vì $e^{\lambda_1 + \lambda_2} = e^{\lambda_1} e^{\lambda_2}$, mỗi đặc trưng kích hoạt đóng góp một thừa số nhân; và vì hàm mũ tăng rất nhanh, các phiếu bầu mạnh nhất chiếm ưu thế—một kiểu cực đại "mềm" (transcript).

**Vì sao cần tính xác suất** (L3 S6). Các tham số $\{\lambda_i\}$ được chọn để **cực đại hóa khả năng có điều kiện** của dữ liệu, nên mô hình không chỉ cho một phân loại mà còn cho **một phân phối xác suất trên các phân loại**. SVM, boosting và perceptron cũng phân biệt tốt, nhưng không dễ đọc như các phân phối trên lớp.

**Ngoài lề: hồi quy logistic** (L3 S7). Mô hình maxent trong NLP về cơ bản là hồi quy logistic đa lớp. Có hai khác biệt trong cách trình bày:

- cách tham số hóa thừa tham số (kém thanh lịch về mặt thống kê) nhưng tiện cho các mô hình NLP với rất nhiều đặc trưng thưa, phần lớn không kích hoạt trên một dữ liệu bất kỳ;
- đặc trưng là hàm của cả lớp lẫn dữ liệu, tổng quát hơn hồi quy logistic đa lớp chuẩn và trở nên hữu ích cho dự đoán có cấu trúc.

**Câu đố** (L3 S8). Cùng ba đặc trưng và trọng số, ba lớp; dữ liệu bây giờ là *by Goéric*. $P(\text{PERSON} \mid \text{by Goéric})$, $P(\text{LOCATION} \mid \text{by Goéric})$ và $P(\text{DRUG} \mid \text{by Goéric})$ bằng bao nhiêu?

> [!example]- Bổ sung — đáp án câu đố L3 S8
> Từ đứng trước là *by*, nên $f_1$ không kích hoạt. *Goéric* có chữ có dấu, nên $f_2$ kích hoạt cho LOCATION, và nó kết thúc bằng *c*, nên $f_3$ kích hoạt cho DRUG. Các phiếu bầu là PERSON $0$, LOCATION $-0.6$, DRUG $0.3$:
> $$Z = e^{0} + e^{-0.6} + e^{0.3} = 1 + 0.5488 + 1.3499 = 2.8987$$
> $$P(\text{PERSON}) = 1/Z = 0.345, \qquad P(\text{LOCATION}) = 0.5488/Z = 0.189, \qquad P(\text{DRUG}) = 1.3499/Z = 0.466$$
> Bây giờ DRUG là lớp có khả năng cao nhất; không có ngữ cảnh "in", đặc trưng chữ có dấu mang trọng số âm đẩy LOCATION xuống dưới PERSON.

## 4. Xây một mô hình maxent: các bước cụ thể (L4)

Quy trình thực tế (L4 S2–S3):

1. **Định nghĩa đặc trưng** dưới dạng hàm chỉ báo trên các điểm dữ liệu: những tập điểm dữ liệu đủ đặc biệt để xứng đáng có một tham số. Các từ, nhưng cũng có những thuộc tính tổng quát hơn như "từ chứa chữ số" hay "từ kết thúc bằng *ing*".
2. **Mã hóa mỗi đặc trưng $\Phi$ thành một chuỗi duy nhất** (ví dụ trong một không gian tên như `word=computer`, `num=decimal`, `end=ing`), để một dữ liệu sinh ra một tập chuỗi—các đặc trưng $\Phi$ đang kích hoạt—và có thể tra trọng số trong một bảng băm (transcript).
3. **Mỗi $f_i(c, d) \equiv [\Phi(d) \wedge c = c_j]$ nhận một trọng số thực.** Ta thiết kế các đặc trưng $\Phi$, nhưng phần toán và code làm việc với các chỉ số $i$ của $f_i$.
4. **Lặp trên dữ liệu phát triển.** Đặc trưng thường được thêm vào trong quá trình phát triển để nhắm vào các lỗi; dễ nghĩ ra nhất là những đặc trưng **đánh dấu các tổ hợp tồi** (ví dụ một đặc trưng nói rằng văn bản gần một biểu tượng mặt cười khó có thể là tên thuốc).
5. Với mọi bộ trọng số, ta phải tính được **khả năng có điều kiện của dữ liệu** và **đạo hàm của nó theo từng trọng số**, vốn dùng đến các kỳ vọng của đặc trưng; sau đó một bộ tối ưu sẽ tìm trọng số tốt nhất (Mục 6).

Transcript giải thích lý do cần đặc trưng tổng quát: các con số như 3.42 hay 7.86 khó xuất hiện lại khi kiểm thử, nên một đặc trưng như "chứa chữ số" hay "là số thực dấu phẩy động" tổng quát hóa được; các đuôi như *-ing* báo hiệu phân từ dù có ngoại lệ (*sting*).

## 5. Naive Bayes và maxent: đếm trùng bằng chứng (L5)

**Dữ liệu huấn luyện** (L5 S2–S4). Tám văn bản và một từ vựng ba từ (Monaco, Hong, Kong):

| Europe | Asia |
| --- | --- |
| Monaco Monaco | Hong Kong Monaco |
| Monaco | Monaco |
| Monaco Monaco | Hong Kong |
| Monaco Hong Kong | Hong Kong |

Mỗi lớp có 8 token. Tiên nghiệm $P(A) = P(E) = 1/2$; $P(M \mid A) = 2/8$, $P(M \mid E) = 6/8$; $P(H \mid A) = P(K \mid A) = 3/8$; $P(H \mid E) = P(K \mid E) = 1/8$ (transcript).

**Ba văn bản kiểm thử** với cùng một mô hình Naive Bayes:

| Văn bản kiểm thử | Điểm đồng thời (tử số) | Hậu nghiệm Naive Bayes | Theo trực giác nên là |
| --- | --- | --- | --- |
| *Monaco* | $A: \tfrac12 \cdot \tfrac14$, $E: \tfrac12 \cdot \tfrac34$ | $P(A \mid M) = 1/4$, $P(E \mid M) = 3/4$ | đúng: Monaco là 3 : 1 nghiêng về Europe |
| *Hong Kong* | $A: \tfrac12 \cdot \tfrac38 \cdot \tfrac38$, $E: \tfrac12 \cdot \tfrac18 \cdot \tfrac18$ → 9 : 1 | $P(A \mid H, K) = 9/10$ | 3/4: Hong Kong là một địa danh, gặp 3 : 1 ở Asia |
| *Hong Kong Monaco* | $A: 9 \cdot 1$, $E: 1 \cdot 3$ → 9 : 3 | $P(A \mid H, K, M) = 3/4$ | khoảng 1/2: bằng chứng Hong Kong và Monaco nên triệt tiêu nhau |

**Chẩn đoán** (L5 S5). Naive Bayes **đếm nhiều lần các bằng chứng tương quan**: mỗi đặc trưng được nhân vào, ngay cả khi nhiều đặc trưng nói cùng một điều. *Hong* và *Kong* là một mẩu bằng chứng bị tách thành hai token, nên hệ số tỉ lệ cược 3 bị áp dụng hai lần. Mô hình entropy cực đại (gần như) giải quyết được điều này—hoàn toàn khi hai mẩu bằng chứng tương quan hoàn toàn—bằng cách **đặt trọng số cho đặc trưng sao cho kỳ vọng theo mô hình khớp với kỳ vọng quan sát (thực nghiệm)** (L5 S5, transcript).

Transcript nhấn mạnh rằng điều này không hiếm trong các bộ phân loại nhiều đặc trưng: với các đặc trưng tiền tố cho một tên thuốc như *Xanax* (`Xana`, `Xan`, `Xa`, …), các tiền tố có thể chỉ kích hoạt trên đúng một từ đó, nên chúng tương quan hoàn toàn và Naive Bayes sẽ đếm một mẩu bằng chứng nhiều lần.

> [!note] Bổ sung — kiểm tra nhận định bằng số
> Code ở Mục 7 khớp cả hai mô hình với tám văn bản hai lần: một lần với *Hong* và *Kong* là hai token riêng và một lần với *HongKong* là một token. Naive Bayes đổi câu trả lời (với văn bản *Hong Kong*, 0.900 so với 0.808), vì tách tên làm bằng chứng tăng gấp đôi. Các dự đoán của maxent **giống hệt nhau** trong cả hai cách mã hóa (0.863), vì một đặc trưng bị nhân bản, tương quan hoàn toàn chỉ chia trọng số của nó cho các bản sao. Các giá trị maxent không phải là "3/4" theo nghĩa trực giác của bài giảng, vì maxent lấy điều kiện trên cả văn bản (vài văn bản chứa cả Monaco lẫn Hong Kong); điểm chính là nó không đếm trùng.

## 6. Cực đại hóa khả năng có điều kiện (L6)

**Hàm mục tiêu** (L6 S2–S3). Với một dạng mô hình cho trước, chọn tham số cực đại hóa khả năng có điều kiện của dữ liệu độc lập cùng phân phối (i.i.d.) $(C, D)$:

$$\log P(C \mid D, \lambda) = \sum_{(c, d) \in (C, D)} \log P(c \mid d, \lambda) = \sum_{(c, d) \in (C, D)} \log \frac{\exp \sum_i \lambda_i f_i(c, d)}{\sum_{c'} \exp \sum_i \lambda_i f_i(c', d)}$$

Đại lượng này dễ tính nếu số lớp vừa phải, vì mẫu số lấy tổng trên các lớp (L6 S3).

**Tách thành hai phần** (L6 S4):

$$\log P(C \mid D, \lambda) = \underbrace{\sum_{(c, d)} \log \exp \sum_i \lambda_i f_i(c, d)}_{N(\lambda)} - \underbrace{\sum_{(c, d)} \log \sum_{c'} \exp \sum_i \lambda_i f_i(c', d)}_{M(\lambda)}$$

**Đạo hàm của tử số** (L6 S5). Log và exp triệt tiêu nhau, và chỉ số hạng chứa $\lambda_i$ còn lại:

$$\frac{\partial N(\lambda)}{\partial \lambda_i} = \sum_{(c, d) \in (C, D)} f_i(c, d) = \text{empirical count}(f_i, c)$$

**Đạo hàm của mẫu số** (L6 S6). Áp dụng quy tắc dây chuyền hai lần (đạo hàm của $\log$, rồi của $\exp$):

$$\frac{\partial M(\lambda)}{\partial \lambda_i} = \sum_{(c, d) \in (C, D)} \sum_{c'} \frac{\exp \sum_j \lambda_j f_j(c', d)}{\sum_{c''} \exp \sum_j \lambda_j f_j(c'', d)}\, f_i(c', d) = \sum_{(c, d) \in (C, D)} \sum_{c'} P(c' \mid d, \lambda)\, f_i(c', d) = \text{predicted count}(f_i, \lambda)$$

**Gradient** (L6 S7):

$$\frac{\partial \log P(C \mid D, \lambda)}{\partial \lambda_i} = \text{actual count}(f_i, C) - \text{predicted count}(f_i, \lambda)$$

Tại điểm tối ưu, **kỳ vọng dự đoán của mỗi đặc trưng bằng kỳ vọng thực nghiệm của nó**. Phân phối tối ưu **luôn duy nhất** (dù tham số có thể không duy nhất) và **luôn tồn tại** nếu số đếm đặc trưng lấy từ dữ liệu thật. Các mô hình này được gọi là mô hình entropy cực đại vì lời giải là phân phối có **entropy cực đại** trong số những phân phối thỏa các ràng buộc $E_p(f_j) = E_{\tilde{p}}(f_j)$ với mọi $j$ (L6 S7).

**Tìm tham số** (L6 S8–S10). Ta cực đại hóa $\text{CLogLik}(D) = \sum_{i=1}^{n} \log P(c_i \mid d_i)$, khi đã biết giá trị và gradient của nó. Slide 9 vẽ một mặt khả năng trên hai tham số: bắt đầu ở đâu đó, tính gradient (hướng dốc lên nhất), bước một chút, và lặp lại cho đến cực đại (transcript). Trong thực tế, người ta dùng một gói tối ưu số, thường **cực tiểu hóa giá trị âm** của CLogLik (L6 S10):

1. hạ gradient (GD) và hạ gradient ngẫu nhiên (SGD), vẫn thường dùng cho các bài toán lớn;
2. khớp tỉ lệ lặp (iterative proportional fitting): Generalized Iterative Scaling (GIS) và Improved Iterative Scaling (IIS), phổ biến trong các công trình ban đầu nhưng nay ít dùng;
3. gradient liên hợp (CG), có thể kèm tiền điều kiện;
4. các phương pháp tựa Newton (quasi-Newton), phương pháp metric biến thiên bộ nhớ giới hạn (LMVM), đặc biệt là **L-BFGS**—lựa chọn thường dùng.

> [!note] Bổ sung — lõm, không phải lồi
> Transcript gọi mặt log-khả năng là "lồi" (convex); nói chặt chẽ, log-khả năng có điều kiện của một mô hình maxent là **lõm (concave)** theo $\lambda$ (có cực đại), còn giá trị âm của nó—đại lượng mà các bộ tối ưu cực tiểu hóa—là lồi. Đó là lý do mọi cực trị địa phương đều là toàn cục và phân phối tối ưu là duy nhất.

```mermaid
flowchart LR
  F["Define Φ features (strings)"] --> X["Expand to f_i = Φ ∧ class"]
  X --> W["Initialize weights λ"]
  W --> P["Compute P(c | d, λ) by softmax"]
  P --> G["Gradient: empirical − predicted counts"]
  G --> U["Update λ (SGD / L-BFGS)"]
  U -->|not converged| P
  U -->|converged| D["Evaluate on dev data, add features for errors"]
```

## 7. Bổ sung — maxent và Naive Bayes bằng Python

Chương trình tính các xác suất softmax ở Mục 3 (kể cả câu đố), rồi khớp Naive Bayes và một mô hình maxent với dữ liệu Asia/Europe ở Mục 5, một lần với *Hong* và *Kong* là token riêng và một lần gộp lại. Mô hình maxent được huấn luyện bằng leo gradient đơn giản với gradient của L6: số đếm thực nghiệm trừ số đếm dự đoán.

```python
import math
from collections import Counter

# L3 S2-S8: three indicator features with weights 1.8, -0.6, 0.3 and the softmax
def features(c, prev, w):
    accented = any(ch in "àâäéèêëîïôöùûüç" for ch in w.lower())
    return [
        c == "LOCATION" and prev == "in" and w[0].isupper(),   # f1
        c == "LOCATION" and accented,                          # f2
        c == "DRUG" and w.endswith("c"),                       # f3
    ]

def maxent_probs(weights, classes, prev, w):
    votes = {c: sum(l * f for l, f in zip(weights, features(c, prev, w))) for c in classes}
    z = sum(math.exp(v) for v in votes.values())
    return {c: round(math.exp(v) / z, 3) for c, v in votes.items()}

classes = ["PERSON", "LOCATION", "DRUG"]
print("in Québec:", maxent_probs([1.8, -0.6, 0.3], classes, "in", "Québec"))
print("by Goéric:", maxent_probs([1.8, -0.6, 0.3], classes, "by", "Goéric"))

# L5 S2-S4: Asia vs Europe; is "Hong Kong" one piece of evidence or two?
train = [("E", "Monaco Monaco"), ("E", "Monaco"), ("E", "Monaco Monaco"), ("E", "Monaco Hong Kong"),
         ("A", "Hong Kong Monaco"), ("A", "Monaco"), ("A", "Hong Kong"), ("A", "Hong Kong")]

def fit_and_predict(merge, tests):
    prep = lambda t: t.replace("Hong Kong", "HongKong") if merge else t
    docs = [(c, Counter(prep(t).split())) for c, t in train]
    vocab = sorted({w for _, d in docs for w in d})
    # Naive Bayes: MLE word probabilities per class, equal priors
    tokens = {c: Counter() for c in "AE"}
    for c, d in docs:
        tokens[c].update(d)
    # MaxEnt: feature (w, c) = count of w in d if the class is c; gradient ascent on
    # conditional log-likelihood, gradient = empirical count - predicted count (L6 S7)
    lam = {(w, c): 0.0 for w in vocab for c in "AE"}
    def scores(d):
        s = {k: sum(lam[(w, k)] * d[w] for w in vocab) for k in "AE"}
        z = sum(math.exp(v) for v in s.values())
        return {k: math.exp(v) / z for k, v in s.items()}
    for _ in range(20000):
        grad = {k: 0.0 for k in lam}
        for c, d in docs:
            p = scores(d)
            for w in vocab:
                grad[(w, c)] += d[w]
                for k in "AE":
                    grad[(w, k)] -= p[k] * d[w]
        for k in lam:
            lam[k] += 0.05 * grad[k]
    out = []
    for t in tests:
        d = Counter(prep(t).split())
        nb = {c: 0.5 * math.prod(tokens[c][w] / sum(tokens[c].values()) for w in d.elements()) for c in "AE"}
        out.append(f"{t}: NB={nb['A'] / (nb['A'] + nb['E']):.3f} MaxEnt={scores(d)['A']:.3f}")
    return out

tests = ["Monaco", "Hong Kong", "Hong Kong Monaco"]
print("P(Asia | doc), Hong and Kong separate ->", "; ".join(fit_and_predict(False, tests)))
print("P(Asia | doc), HongKong as one token ->", "; ".join(fit_and_predict(True, tests)))
# in Québec: {'PERSON': 0.176, 'LOCATION': 0.586, 'DRUG': 0.238}
# by Goéric: {'PERSON': 0.345, 'LOCATION': 0.189, 'DRUG': 0.466}
# P(Asia | doc), Hong and Kong separate -> Monaco: NB=0.250 MaxEnt=0.218; Hong Kong: NB=0.900 MaxEnt=0.863; Hong Kong Monaco: NB=0.750 MaxEnt=0.637
# P(Asia | doc), HongKong as one token -> Monaco: NB=0.318 MaxEnt=0.218; Hong Kong: NB=0.808 MaxEnt=0.863; Hong Kong Monaco: NB=0.662 MaxEnt=0.637
```

Đọc kết quả:

- Hai dòng đầu tái tạo L3 S5 và trả lời câu đố L3 S8.
- Các giá trị Naive Bayes với cách mã hóa tách riêng đúng bằng 1/4, 9/10 và 3/4 của bài giảng.
- Gộp *Hong Kong* thành một token làm thay đổi mọi câu trả lời của Naive Bayes (số token mỗi lớp cũng thay đổi), nhưng giữ nguyên mọi câu trả lời của maxent.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Sinh ≠ "kém hơn", phân biệt ≠ "luôn tốt hơn".** Với cùng các đặc trưng, ước lượng có điều kiện cho độ chính xác kiểm thử cao hơn ở L1 S7, nhưng cũng khớp tập huấn luyện sát hơn nhiều; nếu không chính quy hóa, mô hình phân biệt sẽ quá khớp (L1 S7, L2 S10).
- **Đặc trưng $\Phi$ và đặc trưng $f$.** Ta thiết kế các vị từ trên dữ liệu $\Phi(d)$; tham số của mô hình thuộc về các $f_i = [\Phi(d) \wedge c = c_j]$ riêng cho từng lớp, mỗi lớp một đặc trưng (L2 S7–S8, L4 S2).
- **Giá trị của đặc trưng và trọng số của nó.** Ở đây các đặc trưng là chỉ báo 0/1; con số thực học được cho mỗi đặc trưng là trọng số $\lambda_i$ của nó (L2 S4, transcript).
- **Phiếu bầu không phải là xác suất.** $\sum_i \lambda_i f_i(c, d)$ có thể âm; lấy mũ rồi chuẩn hóa (softmax) biến phiếu bầu thành một phân phối trên các lớp (L3 S5).
- **Kỳ vọng thực nghiệm và kỳ vọng theo mô hình.** Số đếm thực nghiệm đo trên dữ liệu có nhãn; số đếm dự đoán tính từ $P(c' \mid d, \lambda)$ trên mọi lớp. Huấn luyện đưa hiệu của chúng về không (L2 S6, L6 S7).
- **Phân phối duy nhất, không phải tham số duy nhất.** Các đặc trưng bị nhân bản hoặc tương quan có thể chia trọng số theo nhiều cách mà vẫn cho cùng các xác suất—chính vì thế maxent không đếm trùng (L5 S5, L6 S7).

## Tóm tắt

- Mô hình đồng thời $P(c, d)$ (NB, HMM, PCFG) được huấn luyện bằng tần suất tương đối; mô hình có điều kiện $P(c \mid d)$ (maxent/hồi quy logistic, CRF) cực đại hóa khả năng có điều kiện, khó hơn nhưng gần với lỗi phân loại hơn và thường chính xác hơn.
- Một đặc trưng maxent là một chỉ báo $f_i(c, d) = [\Phi(d) \wedge c = c_j]$; mô hình chấm điểm mỗi lớp bằng $\sum_i \lambda_i f_i(c, d)$ và biến điểm thành xác suất bằng softmax.
- Naive Bayes nhân vào mọi đặc trưng, nên các đặc trưng tương quan (Hong + Kong, các tiền tố của *Xanax*) bị đếm trùng; maxent tránh điều này bằng cách cho kỳ vọng theo mô hình khớp với kỳ vọng thực nghiệm.
- Gradient của log-khả năng có điều kiện là số đếm thực trừ số đếm dự đoán của đặc trưng; điểm tối ưu làm chúng bằng nhau, là phân phối entropy cực đại dưới các ràng buộc đó, và được tìm bằng GD/SGD, GIS/IIS, CG hoặc (thường là) L-BFGS.

## Câu hỏi ôn tập

1. Cho hai ví dụ mỗi loại về mô hình đồng thời và mô hình có điều kiện. Vì sao huấn luyện một mô hình đồng thời dạng phân loại là "hiển nhiên"?
2. Trong thí nghiệm WSD của Klein và Manning, điều gì thay đổi giữa hai mô hình và điều gì giữ nguyên? Độ chính xác trên tập huấn luyện cảnh báo điều gì?
3. Viết $f_1$, $f_2$, $f_3$ của bài giảng và cho biết đặc trưng nào kích hoạt cho từng lớp trên *in Arcadia*.
4. Tính $P(\text{LOCATION} \mid \text{in Québec})$ với các trọng số 1.8, −0.6, 0.3.
5. Vì sao Naive Bayes cho $P(\text{Asia} \mid \text{Hong Kong}) = 0.9$ thay vì 0.75 trong ví dụ L5?
6. Suy ra gradient của log-khả năng có điều kiện theo $\lambda_i$ và diễn giải hai số hạng của nó.
7. Điều gì đúng với mô hình maxent tối ưu, và vì sao nó được gọi là "entropy cực đại"?
8. Kể tên các họ phương pháp tối ưu được liệt kê cho huấn luyện maxent và phương pháp thường được ưu tiên.

> [!question]- Đáp án ngắn
> 1. Đồng thời: mô hình $n$-gram, Naive Bayes, HMM, PCFG, các mô hình dóng hàng IBM. Có điều kiện: hồi quy logistic/maxent, CRF (và SVM, perceptron không mang tính xác suất). Cực đại hóa khả năng đồng thời của một mô hình phân loại có lời giải dạng đóng bằng cách đếm và chuẩn hóa (tần suất tương đối).
> 2. Chỉ mục tiêu ước lượng thay đổi (khả năng đồng thời so với có điều kiện); đặc trưng và cách làm trơn giống hệt nhau. Độ chính xác kiểm thử tăng từ 73.6 lên 76.1. Độ chính xác huấn luyện vọt lên 98.5, dấu hiệu cho thấy mô hình có điều kiện có thể ghi nhớ dữ liệu huấn luyện và quá khớp.
> 3. $f_1 = [c = \text{LOCATION} \wedge w_{-1} = \text{in} \wedge \text{isCapitalized}(w)]$, $f_2 = [c = \text{LOCATION} \wedge \text{hasAccentedLatinChar}(w)]$, $f_3 = [c = \text{DRUG} \wedge \text{ends}(w, c)]$. Trên *in Arcadia*: với LOCATION chỉ $f_1$ kích hoạt; với DRUG và PERSON không đặc trưng nào kích hoạt (*Arcadia* không có dấu và không kết thúc bằng *c*).
> 4. Phiếu bầu 1.2 (LOCATION), 0.3 (DRUG), 0 (PERSON); $P = e^{1.2}/(e^{1.2} + e^{0.3} + 1) = 3.320/5.670 = 0.586$.
> 5. Nó coi *Hong* và *Kong* là độc lập, nhân hệ số tỉ lệ cược 3 : 1 hai lần (9 : 1), dù chúng chỉ là một mẩu bằng chứng.
> 6. $\log P = N(\lambda) - M(\lambda)$; $\partial N/\partial \lambda_i = \sum f_i(c, d)$ (số đếm thực nghiệm) và $\partial M/\partial \lambda_i = \sum_{(c,d)} \sum_{c'} P(c' \mid d, \lambda) f_i(c', d)$ (số đếm dự đoán). Gradient là hiệu của chúng: tăng $\lambda_i$ khi mô hình dự đoán thiếu đặc trưng, giảm khi dự đoán thừa.
> 7. Kỳ vọng dự đoán của mọi đặc trưng bằng kỳ vọng thực nghiệm của nó; phân phối tối ưu tồn tại và duy nhất (tham số có thể không). Trong mọi phân phối thỏa các ràng buộc kỳ vọng đó, nó có entropy cực đại.
> 8. Hạ gradient/SGD; các phương pháp co giãn lặp (GIS, IIS); gradient liên hợp; tựa Newton (LMVM), với L-BFGS là lựa chọn thường dùng.

## Tài liệu tham khảo

- Coursera NLP (Christopher Manning), slide Tuần 4.1 `slides 04-01-* (local teaching source)` và transcript `8 - 1` đến `8 - 6` (tài liệu riêng của môn học, không công bố).
- Các công trình được trích trên slide: Klein và Manning (2002), khử nhập nhằng nghĩa từ trên Senseval-1; Zhang và Oles (2001), phân loại văn bản; Mikheev (2000); Pang và Lee (2002); Ratnaparkhi (1997, 1998); Johnson et al. (1999).

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
