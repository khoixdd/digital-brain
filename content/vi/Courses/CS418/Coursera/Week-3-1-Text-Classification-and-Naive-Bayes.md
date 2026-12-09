---
title: "Coursera 3.1 — Phân loại Văn bản và Naive Bayes (Text Classification and Naive Bayes)"
note_id: cs418-coursera-3-1
lang: vi
type: lecture
course: CS418
semester: 2026-2027-HK1
lecture: "C3.1"
order: 31
sources:
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/1. What is Text Classification/slides_03-01-taskTextClass.pdf (slides 1–12) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/2. Naive Bayes/slides_03-01-NaiveBayes.pdf (slides 1–8) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/3. Formalizing the Naive Bayes Classifier/slides_03-01-FormalizingNB.pdf (slides 1–9) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/4. Naive Bayes - Learning/slides_03-01-NBLearning.pdf (slides 1–8)"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/5. Naive Bayes - Relationship to Language Modeling/slides_03-01-NBRelationLM.pdf (slides 1–6) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/6. Multinomial Naive Bayes - A Worked Example/slides_03-01-MultinomNBexample.pdf (slides 1–5)"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/7. Precision, Recall, and the F measure/slides_03-01-precisionRecallFmeasure.pdf (slides 1–5) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/8. Text Classification - Evaluation/slides_03-01-textClassEval.pdf (slides 1–11) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/9. Practical Issues in Text Classification/slides_03-01-textClassPractical.pdf (slides 1–11)"
reading: "Manning, Raghavan, & Schütze, Introduction to Information Retrieval, Chapters 13–15 (§8.3, §13.2.1, §13.3, §14.5, §15.2.4, §15.3)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "874dd83faa5e"
tags: [cs418, coursera, nlp, text-classification, naive-bayes, evaluation, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Coursera NLP của Stanford, Tuần 3, Học phần 3.1 (*Text Classification and Naïve Bayes*, do Dan Jurafsky giảng), gồm chín bài con (`L1`–`L9`) với các bộ slide (`slides_03-01-*.pdf`) và các transcript hiện có (`L1`–`L3`, `L5`, `L7`, `L8`). Ký hiệu như **(L6 S2)** chỉ Bài 6, Slide 2.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** chứa phần suy dẫn thêm, giải thích và cài đặt Python chạy được, thêm vào để học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Học phần này giới thiệu **phân loại văn bản (text classification)**—gán văn bản vào các nhóm định sẵn—và xây dựng **Naïve Bayes đa thức (Multinomial Naïve Bayes)** như một bộ phân loại xác suất nền tảng **(L1–L6)**. Nó liên hệ Naïve Bayes với mô hình ngôn ngữ unigram **(L5)**, đi qua việc ước lượng tham số với làm trơn Laplace **(L4, L6)**, hình thức hóa việc đánh giá bằng precision, recall, độ đo $F$, ma trận nhầm lẫn và trung bình macro/micro **(L7–L8)**, và kết thúc bằng các lựa chọn kỹ thuật thực tế theo quy mô dữ liệu cùng phép tính trong không gian log **(L9)**.

**Mục tiêu học tập.** Sau học phần này, bạn có thể:

- Phát biểu phân loại văn bản như học có giám sát từ các văn bản có nhãn tới một tập lớp cố định $C = \{c_1, \dots, c_J\}$, và so sánh luật viết tay với bộ phân loại thống kê **(L1)**.
- Suy ra luật quyết định của Naïve Bayes đa thức từ quy tắc Bayes, biểu diễn túi từ và giả định độc lập có điều kiện giữa các đặc trưng **(L2–L3)**.
- Ước lượng xác suất tiên nghiệm của lớp và khả năng (likelihood) của từ bằng hợp lý cực đại và làm trơn Laplace (add-1 / add-$\alpha$), kể cả cách xử lý từ chưa biết và tránh tràn số dưới trong không gian log **(L4, L6, L9)**.
- Giải thích vì sao mỗi lớp trong Naïve Bayes đa thức hoạt động như một mô hình ngôn ngữ unigram có điều kiện theo lớp **(L5)**.
- Đánh giá bộ phân loại đơn nhãn và đa nhãn bằng bảng tiếp liên, precision, recall, $F_\beta$ / $F_1$, ma trận nhầm lẫn, trung bình macro và micro, tập phát triển và kiểm định chéo **(L7–L8)**.
- Chọn chiến lược mô hình hóa và thiết kế đặc trưng phù hợp cho các chế độ không có dữ liệu, ít dữ liệu, dữ liệu vừa phải và dữ liệu khổng lồ **(L9)**.

## 1. Bài toán phân loại văn bản (L1)

### 1.1 Các ứng dụng làm động lực

Phân loại văn bản gán một nhãn phân loại cho một đoạn văn bản trong nhiều tác vụ NLP khác nhau **(L1 S2–S7)**:

- **Phát hiện thư rác:** Nhận diện email không mong muốn hoặc lừa đảo dựa vào các dấu hiệu bề mặt và cấu trúc—ví dụ lỗi chính tả (`"Greats News!"`), dấu câu bất thường ở tiêu đề (`"Important notice!"`), danh sách người nhận ẩn (`undisclosed-recipients:;`), liên kết ngoài không khớp (`123contactform.com` thay vì tên miền của trường đại học), và lời lẽ quảng cáo chung chung (`"exciting"`) **(L1 S2, transcript)**.
- **Xác định tác giả:** Xác định ai đã viết một văn bản ẩn danh hoặc bị tranh chấp. Về lịch sử, 12 bài trong *Federalist Papers* 1787–1788 (do Jay, Madison và Hamilton viết để thuyết phục New York phê chuẩn Hiến pháp Hoa Kỳ) có tác giả bị tranh chấp; Mosteller và Wallace (1963) đã phân định giữa James Madison và Alexander Hamilton bằng các phương pháp Bayes, góp phần khơi gợi Naïve Bayes **(L1 S3, transcript)**.
- **Nhận diện giới tính và độ tuổi:** Dự đoán đặc điểm nhân khẩu học từ phân phối văn phong—ví dụ Argamon et al. (2003) cho thấy tác giả nữ có xu hướng dùng nhiều đại từ hơn (như *she*, *her*) còn tác giả nam có xu hướng dùng nhiều mạo từ/từ hạn định, cụm danh từ và cấu trúc hệ từ mang tính sự kiện hơn, giúp phân biệt các đoạn văn của Anthony Grey và Margaret Drabble **(L1 S4, transcript)**.
- **Phân tích cảm xúc:** Phân loại bài đánh giá phim hay sản phẩm là tích cực hay tiêu cực dựa trên các cụm từ đánh giá như *"unbelievably disappointing"* hay *"pathetic ... worst"* (tiêu cực) so với *"Full of zany characters and richly applied satire"* hay *"greatest screwball comedy ever filmed"* (tích cực) **(L1 S5, transcript)**.
- **Phân loại chủ đề:** Tự động đánh chỉ mục các bài báo khoa học (như các bài trên MEDLINE) vào các hệ phân loại có kiểm soát như **hệ thống phân cấp chủ đề MeSH** (*Antagonists and Inhibitors*, *Blood Supply*, *Chemistry*, *Drug Therapy*, *Embryology*, *Epidemiology*, …) **(L1 S6)**, cũng như **nhận diện ngôn ngữ** **(L1 S7)**.

### 1.2 Định nghĩa hình thức và các cách tiếp cận

Về hình thức, phân loại văn bản nhận **(L1 S8)**:

- **Đầu vào:** một văn bản $d$ và một tập lớp cố định $C = \{c_1, c_2, \dots, c_J\}$.
- **Đầu ra:** một lớp dự đoán $c \in C$.

Có hai mô thức chính **(L1 S9–S11)**:

1. **Luật viết tay:** Tổ hợp Boolean của các từ hoặc đặc trưng siêu dữ liệu, ví dụ `spam: black-list-address OR ("dollars" AND "have been selected")` **(L1 S9)**. Luật được chuyên gia tinh chỉnh có thể đạt độ chính xác cao, nhưng viết và duy trì chúng rất tốn kém **(L1 S9)**.
2. **Học máy có giám sát:** Cho $d$, $C$ và một tập huấn luyện gồm $m$ văn bản gán nhãn tay $\langle d_1, c_1 \rangle, \dots, \langle d_m, c_m \rangle$, học một hàm phân loại $\gamma : d \to c$ **(L1 S10)**. Các bộ phân loại thông dụng gồm Naïve Bayes, hồi quy logistic, máy vector hỗ trợ (SVM) và $k$ láng giềng gần nhất ($k$NN) **(L1 S11)**.

## 2. Trực giác và hình thức hóa Naive Bayes (L2–L3)

### 2.1 Biểu diễn túi từ

Bộ phân loại Naïve Bayes kết hợp quy tắc Bayes với một cách biểu diễn văn bản đơn giản gọi là **túi từ (bag of words)** **(L2 S2)**. Với một bài đánh giá như *"I love this movie! It's sweet, but with satirical humor..."*, ta có thể giữ tất cả các từ hoặc một tập con các từ có tính chỉ báo (ví dụ `love`, `sweet`, `satirical`, `great`, `fun`, `whimsical`, `romantic`, `laughing`, `recommend`, `several`, `happy`, `again`) **(L2 S3–S5, transcript)**.

Điều cốt yếu là mô hình túi từ bỏ qua thứ tự từ, cú pháp, định dạng và kiểu chữ, chỉ biểu diễn văn bản như một ánh xạ từ loại từ sang số lần xuất hiện (ví dụ `great: 2`, `love: 2`, `recommend: 1`, `laugh: 1`, `happy: 1`) **(L2 S6, transcript)**. Với phân loại chủ đề, sự trùng lặp số đếm giữa một văn bản kiểm thử (`parser`, `language`, `label`, `translation`) và từ vựng của các lớp sẽ hướng $\gamma(d)$ về `NLP` thay vì `Machine Learning`, `Garbage Collection`, `Planning` hay `GUI` **(L2 S7)**.

### 2.2 Quy tắc Bayes và phân loại cực đại hậu nghiệm (MAP)

Với một văn bản $d$ và một lớp ứng viên $c$, quy tắc Bayes cho xác suất hậu nghiệm **(L3 S2)**:

$$P(c \mid d) = \frac{P(d \mid c) P(c)}{P(d)}$$

Ta chọn lớp **cực đại hậu nghiệm (maximum a posteriori, MAP)** $c_{\text{MAP}}$, tức là lớp có xác suất cao nhất khi biết $d$ **(L3 S3)**:

$$c_{\text{MAP}} = \arg\max_{c \in C} P(c \mid d) = \arg\max_{c \in C} \frac{P(d \mid c) P(c)}{P(d)} = \arg\max_{c \in C} P(d \mid c) P(c)$$

Bỏ mẫu số $P(d)$ là hợp lệ vì $d$ cố định khi so sánh giữa mọi lớp $c \in C$, nên $P(d)$ chỉ là một hệ số tỉ lệ hằng **(L3 S3, transcript)**. Ở đây $P(d \mid c)$ là **khả năng (likelihood)** và $P(c)$ là xác suất **tiên nghiệm (prior)** của lớp $c$ **(L3 S3, transcript)**.

Biểu diễn văn bản $d$ như một chuỗi đặc trưng $x_1, x_2, \dots, x_n$ cho ta **(L3 S4)**:

$$c_{\text{MAP}} = \arg\max_{c \in C} P(x_1, x_2, \dots, x_n \mid c) P(c)$$

Trong khi tiên nghiệm $P(c)$ dễ ước lượng từ tần suất tương đối của các lớp trong corpus, khả năng đồng thời $P(x_1, \dots, x_n \mid c)$ cần $O(|X|^n \cdot |C|)$ tham số—quá nhiều để ước lượng tin cậy nếu không có một tập huấn luyện lớn khủng khiếp **(L3 S5)**.

### 2.3 Các giả định độc lập của Naïve Bayes đa thức

Để việc ước lượng khả năng trở nên khả thi, **Naïve Bayes đa thức** đưa vào hai giả định đơn giản hóa (và nói chặt chẽ thì sai) **(L3 S6, transcript)**:

1. **Giả định túi từ:** Vị trí của từ trong văn bản không quan trọng (từ xuất hiện ở vị trí 1 hay vị trí 150 đều như nhau).
2. **Độc lập có điều kiện:** Các xác suất đặc trưng $P(x_i \mid c_j)$ độc lập với nhau khi biết lớp $c$:

$$P(x_1, \dots, x_n \mid c) = P(x_1 \mid c) \cdot P(x_2 \mid c) \cdot P(x_3 \mid c) \cdots P(x_n \mid c)$$

Thay phép phân tích này vào luật quyết định MAP cho ra **bộ phân loại Naïve Bayes đa thức** trên mọi vị trí từ $i \in \text{positions}$ trong văn bản kiểm thử **(L3 S7–S8)**:

$$c_{\text{NB}} = \arg\max_{c_j \in C} P(c_j) \prod_{i \in \text{positions}} P(x_i \mid c_j)$$

> [!note] Bổ sung — Naïve Bayes đa thức và Bernoulli
> Slide hình thức hóa cụ thể **Naïve Bayes đa thức** (IIR §13.2), trong đó mỗi vị trí token $i$ trong văn bản đóng góp một thừa số $P(x_i \mid c_j)$—tương đương, loại từ $w$ xuất hiện $f_w$ lần đóng góp $P(w \mid c_j)^{f_w}$, và các xác suất từ $\sum_{w \in V} P(w \mid c_j) = 1$ tạo thành một phân phối đa thức trên từ vựng. Ngược lại, *Naïve Bayes Bernoulli* (IIR §13.3) dùng chỉ báo nhị phân có/không cho mỗi từ trong từ vựng và phạt tường minh các từ vắng mặt qua $(1 - P(w \mid c_j))$.

## 3. Học tham số và làm trơn (L4)

### 3.1 Ước lượng hợp lý cực đại (MLE) và siêu văn bản

Cách đầu tiên để học tham số dùng **ước lượng hợp lý cực đại (MLE)** qua tần suất tương đối trên corpus **(L4 S2–S3)**:

$$\hat{P}(c_j) = \frac{\text{doccount}(C = c_j)}{N_{\text{doc}}}, \qquad \hat{P}(w_i \mid c_j) = \frac{\text{count}(w_i, c_j)}{\sum_{w \in V} \text{count}(w, c_j)}$$

Về mặt thực hiện, với mỗi lớp $c_j$, ta nối mọi văn bản huấn luyện thuộc lớp $c_j$ thành một **siêu văn bản (mega-document)** duy nhất $\text{Text}_j$ và tính tỉ lệ token trong $\text{Text}_j$ bằng $w_i$ **(L4 S3)**.

### 3.2 Bài toán xác suất bằng không và làm trơn Laplace

Nếu một từ như `"fantastic"` chưa bao giờ xuất hiện trong các văn bản huấn luyện có nhãn `positive`, khả năng MLE của nó bằng không **(L4 S4)**:

$$\hat{P}(\text{"fantastic"} \mid \text{positive}) = \frac{\text{count}(\text{"fantastic"}, \text{positive})}{\sum_{w \in V} \text{count}(w, \text{positive})} = 0$$

Vì bộ phân loại nhân các xác suất có điều kiện, chỉ một số không cũng xóa sạch cả tích $\hat{P}(c) \prod_i \hat{P}(x_i \mid c) = 0$—**xác suất bằng không không thể bị bù lại, bất kể mọi bằng chứng khác** **(L4 S4)**.

**Làm trơn Laplace (add-1)** giải quyết điều này bằng cách cộng $1$ vào số đếm của mọi từ trong từ vựng **(L4 S5)**:

$$\hat{P}(w_i \mid c) = \frac{\text{count}(w_i, c) + 1}{\sum_{w \in V} (\text{count}(w, c) + 1)} = \frac{\text{count}(w_i, c) + 1}{\left(\sum_{w \in V} \text{count}(w, c)\right) + |V|}$$

Tổng quát hơn, với tham số làm trơn $\alpha > 0$, **thủ tục học Naïve Bayes đa thức** đầy đủ là **(L4 S6)**:

1. Trích từ vựng $V$ từ corpus huấn luyện.
2. Với mỗi lớp $c_j \in C$:
   - Thu thập $\text{docs}_j \leftarrow$ mọi văn bản huấn luyện thuộc lớp $c_j$, và ước lượng $P(c_j) \leftarrow \frac{|\text{docs}_j|}{N_{\text{doc}}}$.
   - Nối $\text{docs}_j$ thành một siêu văn bản $\text{Text}_j$ có tổng độ dài token $n = \sum_{w \in V} \text{count}(w, c_j)$.
   - Với mỗi từ $w_k \in V$ có số đếm $n_k$ trong $\text{Text}_j$, ước lượng:

$$P(w_k \mid c_j) \leftarrow \frac{n_k + \alpha}{n + \alpha |V|}$$

### 3.3 Xử lý từ chưa biết

Để gán xác suất khác không cho các từ kiểm thử ngoài từ vựng (chưa biết), một cách làm là dành thêm một token $w_u$ ("từ chưa biết") trong từ vựng với số đếm huấn luyện $0$, làm mẫu số tăng từ $|V|$ lên $|V| + 1$ **(L4 S7)**:

$$\hat{P}(w_u \mid c) = \frac{\text{count}(w_u, c) + 1}{\left(\sum_{w \in V} \text{count}(w, c)\right) + |V| + 1} = \frac{1}{\left(\sum_{w \in V} \text{count}(w, c)\right) + |V| + 1}$$

> [!note] Bổ sung — Hai quy ước cho từ chưa biết khi kiểm thử
> Slide **(L4 S7)** mô hình hóa một từ chưa biết tường minh $w_u$ (trên slide viết gọn là $|V+1|$ ở mẫu số, nghĩa là $|V|+1$). Trong các cài đặt phân loại văn bản bằng Naïve Bayes đa thức tiêu chuẩn—như ví dụ mẫu ở **(L6 S2)** và Manning, Raghavan & Schütze §13.2—các từ chưa biết xuất hiện trong văn bản kiểm thử nhưng không có trong từ vựng huấn luyện $V$ đơn giản là **bị bỏ qua** (loại khỏi tích), vì một thừa số hằng gán như nhau cho một từ vắng mặt ở mọi lớp sẽ triệt tiêu trong $\arg\max$, trừ khi tổng độ dài lớp $n_c$ khác nhau. Khi độ dài siêu văn bản $n_c$ của các lớp khác nhau, việc thêm $w_u$ hơi thiên về các lớp ngắn hơn (mẫu số $n_c + |V| + 1$ nhỏ hơn).

## 4. Quan hệ với mô hình ngôn ngữ và ví dụ mẫu (L5–L6)

### 4.1 Mỗi lớp là một mô hình ngôn ngữ unigram

Từ góc nhìn sinh (generative), Naïve Bayes đa thức mô hình hóa một nút lớp (ví dụ $c = \text{China}$) phát sinh độc lập từng token từ $X_1 = \text{Shanghai}, X_2 = \text{and}, X_3 = \text{Shenzhen}, X_4 = \text{issue}, X_5 = \text{bonds}$ **(L5 S2)**. Dù bộ phân loại Naïve Bayes nói chung có thể dùng các đặc trưng tùy ý (URL, tiêu đề email, từ điển, đặc trưng mạng), khi chúng **chỉ dùng đặc trưng từ** và **mọi từ** trong văn bản, **mỗi lớp về mặt toán học đồng nhất với một mô hình ngôn ngữ unigram** có điều kiện theo lớp **(L5 S3–S4)**:

$$P(s \mid c) = \prod_{\text{word} \in s} P(\text{word} \mid c)$$

Với câu kiểm thử $s = \text{"I love this fun film"}$, so sánh hai mô hình unigram có điều kiện theo lớp **(L5 S4–S5)**:

- Với `pos`: $P(\text{I}|\text{pos})=0.1,\ P(\text{love}|\text{pos})=0.1,\ P(\text{this}|\text{pos})=0.01,\ P(\text{fun}|\text{pos})=0.05,\ P(\text{film}|\text{pos})=0.1 \implies P(s \mid \text{pos}) = 0.0000005$.
- Với `neg`: $P(\text{I}|\text{neg})=0.2,\ P(\text{love}|\text{neg})=0.001,\ P(\text{this}|\text{neg})=0.01,\ P(\text{fun}|\text{neg})=0.005,\ P(\text{film}|\text{neg})=0.1 \implies P(s \mid \text{neg}) = 10^{-9}$.

Do đó $P(s \mid \text{pos}) > P(s \mid \text{neg})$, nên bộ phân loại chọn mô hình ngôn ngữ (`pos`) gán khả năng cao hơn (kết hợp với tiên nghiệm) cho câu **(L5 S5, transcript)**.

### 4.2 Ví dụ mẫu: China (`c`) và Japan (`j`)

Xét corpus huấn luyện 4 văn bản và văn bản kiểm thử $d_5$ với làm trơn add-1 **(L6 S2)**:

| Tập | Văn bản | Các từ | Lớp |
| :--- | :--- | :--- | :--- |
| Huấn luyện | $d_1$ | `Chinese Beijing Chinese` | `c` |
| Huấn luyện | $d_2$ | `Chinese Chinese Shanghai` | `c` |
| Huấn luyện | $d_3$ | `Chinese Macao` | `c` |
| Huấn luyện | $d_4$ | `Tokyo Japan Chinese` | `j` |
| Kiểm thử | $d_5$ | `Chinese Chinese Chinese Tokyo Japan` | `?` |

Tính toán từng bước **(L6 S2)**:

1. **Từ vựng:** $V = \{\text{Chinese}, \text{Beijing}, \text{Shanghai}, \text{Macao}, \text{Tokyo}, \text{Japan}\}$, nên $|V| = 6$.
2. **Tiên nghiệm:** $N = 4$, với $\hat{P}(c) = \frac{3}{4}$ và $\hat{P}(j) = \frac{1}{4}$.
3. **Tổng số token mỗi lớp:** $\text{count}(c) = 3 + 3 + 2 = 8$; $\text{count}(j) = 3$.
4. **Xác suất có điều kiện (cho các từ xuất hiện trong $d_5$):**
   - $\hat{P}(\text{Chinese} \mid c) = \frac{5 + 1}{8 + 6} = \frac{6}{14} = \frac{3}{7}$, $\quad \hat{P}(\text{Tokyo} \mid c) = \frac{0 + 1}{8 + 6} = \frac{1}{14}$, $\quad \hat{P}(\text{Japan} \mid c) = \frac{0 + 1}{8 + 6} = \frac{1}{14}$.
   - $\hat{P}(\text{Chinese} \mid j) = \frac{1 + 1}{3 + 6} = \frac{2}{9}$, $\quad \hat{P}(\text{Tokyo} \mid j) = \frac{1 + 1}{3 + 6} = \frac{2}{9}$, $\quad \hat{P}(\text{Japan} \mid j) = \frac{1 + 1}{3 + 6} = \frac{2}{9}$.
5. **Điểm hậu nghiệm cho $d_5$:**

$$P(c \mid d_5) \propto \frac{3}{4} \cdot \left(\frac{3}{7}\right)^3 \cdot \frac{1}{14} \cdot \frac{1}{14} \approx 0.000301, \qquad P(j \mid d_5) \propto \frac{1}{4} \cdot \left(\frac{2}{9}\right)^3 \cdot \frac{2}{9} \cdot \frac{2}{9} \approx 0.000135$$

Vì $0.000301 > 0.000135$, bộ phân loại dự đoán lớp **`c`** (China) **(L6 S2)**.

### 4.3 Lọc thư rác và điểm mạnh của Naïve Bayes

Trong lọc thư rác thực tế (ví dụ Apache **SpamAssassin**), Naïve Bayes kết hợp nhiều đặc trưng thiết kế phong phú ngoài unigram thô: nhắc tới `"Generic Viagra"`, `"Online Pharmacy"`, mẫu `"millions of (dollar)"`, cụm từ như `"impress ... girl"`, địa chỉ `From:` bắt đầu bằng nhiều chữ số, tiêu đề toàn chữ hoa, HTML có tỉ lệ chữ trên ảnh thấp, `"One hundred percent guaranteed"`, lời hứa hủy đăng ký, và `"Prestigious Non-Accredited Universities"` **(L6 S3)**.

Nhìn chung, **Naïve Bayes "không ngây thơ đến thế"** **(L6 S4)**:

- **Tốc độ và bộ nhớ:** Huấn luyện và suy luận rất nhanh, yêu cầu lưu trữ thấp.
- **Bền vững với đặc trưng không liên quan:** Các đặc trưng không liên quan triệt tiêu nhau giữa các lớp mà không làm giảm chất lượng dự đoán.
- **Nhiều đặc trưng quan trọng ngang nhau:** Hoạt động tốt khi bằng chứng trải trên hàng trăm tín hiệu yếu—khác với cây quyết định, vốn bị *phân mảnh* dữ liệu khi dữ liệu khan hiếm.
- **Tính tối ưu:** Bằng bộ phân loại Bayes tối ưu nếu giả định độc lập có điều kiện thực sự đúng.
- **Baseline đáng tin cậy:** Là một baseline mạnh cho phân loại văn bản, dù các bộ phân loại phân biệt thường đạt độ chính xác cao hơn khi có đủ dữ liệu.

## 5. Precision, recall và độ đo F (L7)

### 5.1 Bảng tiếp liên 2×2 và giới hạn của độ chính xác

Việc đánh giá một quyết định nhị phân bắt đầu từ bảng tiếp liên 2×2 **(L7 S2)**:

| Hệ thống \ Thực tế | Đúng (Dương) | Không đúng (Âm) |
| :--- | :---: | :---: |
| **Được chọn (Dự đoán dương)** | $tp$ (dương thật) | $fp$ (dương giả) |
| **Không được chọn (Dự đoán âm)** | $fn$ (âm giả) | $tn$ (âm thật) |

Khi lớp dương và lớp âm tương đối cân bằng, **độ chính xác (accuracy)** $= \frac{tp + tn}{tp + fp + fn + tn}$ là có ý nghĩa **(L7 transcript)**. Tuy nhiên, với các lớp hiếm, nó hoàn toàn sụp đổ **(L7 transcript)**:

- Giả sử ta phát hiện tên thương hiệu giày trong một mẫu $100{,}000$ từ, chỉ có $10$ token thật sự là thương hiệu giày và $99{,}990$ token không phải.
- Một bộ phân loại tầm thường trả về `false` cho mọi token cho $tp = 0, fn = 10, fp = 0, tn = 99{,}990$, đạt độ chính xác $\frac{99{,}990}{100{,}000} = 99.99\%$ trong khi tìm được **không** thương hiệu giày nào.

### 5.2 Precision, recall và sự đánh đổi giữa chúng

Để tập trung vào việc phát hiện các mục dương mà bỏ qua $tn$, ta dùng **(L7 S3, transcript)**:

$$\text{Precision} (P) = \frac{tp}{tp + fp} \quad (\text{fraction of selected items that are correct})$$

$$\text{Recall} (R) = \frac{tp}{tp + fn} \quad (\text{fraction of correct items that are selected})$$

Precision là tỉ lệ các mục được chọn mà đúng; recall là tỉ lệ các mục đúng mà được chọn. Trong ví dụ thương hiệu giày, baseline tầm thường `return false` có $\text{Recall} = 0$ **(L7 transcript)**. Sửa bộ phân loại để trả về 40 token ứng viên bắt được 8 trong 10 lần nhắc thật ($tp = 8, fp = 32, fn = 2$) nâng recall lên $8/10 = 80\%$ với cái giá là precision giảm xuống $8/40 = 20\%$ **(L7 transcript)**. Các ứng dụng khác nhau chọn các điểm vận hành khác nhau trên đường đánh đổi này: khám phá tài liệu pháp lý đòi hỏi **recall** cao để không bỏ sót bằng chứng liên quan, còn các đoạn trích kết quả tìm kiếm web hiển thị cho người dùng ưu tiên **precision** cao **(L7 transcript)**.

### 5.3 Độ đo F kết hợp

Để so sánh hệ thống bằng một con số duy nhất kết hợp precision và recall, ta dùng **độ đo $F$**, định nghĩa là trung bình điều hòa có trọng số của $P$ và $R$ (IIR §8.3) **(L7 S4)**:

$$F = \frac{1}{\alpha \frac{1}{P} + (1 - \alpha)\frac{1}{R}} = \frac{(\beta^2 + 1) P R}{\beta^2 P + R}$$

Vì trung bình điều hòa là một **trung bình bảo thủ** (nằm gần $\min(P, R)$ hơn cả trung bình cộng lẫn trung bình nhân), một hệ thống không thể đạt $F$ cao bằng cách xuất sắc ở một độ đo mà bỏ mặc độ đo kia **(L7 S4, transcript)**. Đặt $\beta = 1$ (tương đương $\alpha = \frac{1}{2}$) cho ra **độ đo $F_1$** cân bằng chuẩn **(L7 S4)**:

$$F_1 = \frac{2 P R}{P + R}$$

> [!note] Bổ sung — Liên hệ giữa $\alpha$ và $\beta$ trong độ đo $F$
> Từ $F = \frac{1}{\alpha / P + (1 - \alpha)/R} = \frac{PR}{\alpha R + (1 - \alpha)P}$, chia cả tử và mẫu cho $(1 - \alpha)$ và định nghĩa $\beta^2 = \frac{1 - \alpha}{\alpha}$ (nên $\alpha = \frac{1}{\beta^2 + 1}$ và $1 - \alpha = \frac{\beta^2}{\beta^2 + 1}$). Thay vào cho $F = \frac{(\beta^2 + 1)PR}{\beta^2 P + R}$: $\beta > 1$ coi trọng recall hơn, $\beta < 1$ coi trọng precision hơn, và $\beta = 1 \iff \alpha = \frac{1}{2}$ cho ra $F_1$.

## 6. Đánh giá đa lớp và phương pháp thực nghiệm (L8)

### 6.1 Bài toán đa nhãn và đa lớp

Ngoài phân loại nhị phân, các bài toán có $|C| > 2$ lớp chia thành hai mô thức (IIR §14.5) **(L8 S2–S3)**:

- **Phân loại "bất kỳ" (any-of, đa giá trị / đa nhãn):** Một văn bản có thể thuộc $0$, $1$ hoặc $>1$ lớp. Ta huấn luyện một bộ phân loại nhị phân $\gamma_c$ cho mỗi lớp $c \in C$ (phân biệt $c$ với mọi lớp khác $c' \in C$) và gán $d$ vào mọi lớp có $\gamma_c(d) = \text{true}$ **(L8 S2)**.
- **Phân loại "một trong" (one-of, đa thức / đa lớp):** Các lớp loại trừ lẫn nhau (mỗi văn bản thuộc đúng một lớp). Ta đánh giá từng $\gamma_c$ trên $d$ và gán $d$ vào lớp duy nhất có điểm cao nhất **(L8 S3)**.

### 6.2 Reuters-21578 và ma trận nhầm lẫn

Một bộ chuẩn kinh điển là **Reuters-21578** (IIR §15.2.4): $21{,}578$ văn bản (trung bình $\sim 90$ loại từ và $\sim 200$ token), với cách chia ModApte/Lewis ($9{,}603$ bài huấn luyện, $3{,}299$ bài kiểm thử) trên $118$ nhóm đa nhãn (trung bình $1.24$ lớp mỗi văn bản có nhãn) **(L8 S4–S5)**. Phân phối lớp rất lệch—chỉ khoảng 10 trong 118 nhóm là lớn, dẫn đầu là *Earn* ($2877$ huấn luyện, $1087$ kiểm thử) và *Acquisitions* ($1650$, $179$), xuống đến *Corn* ($182$, $56$) **(L8 S4)**.

Với phân loại một-trong, một **ma trận nhầm lẫn (confusion matrix)** $c$ ghi lại có bao nhiêu văn bản có lớp thật $i$ bị gán vào lớp $j$ (phần tử $c_{ij}$), chẳng hạn $c_{3,2} = 90$ văn bản `wheat` thật bị phân nhầm thành `poultry` **(L8 S6)**. Các độ đo theo từng lớp và độ chính xác tổng thể suy ra trực tiếp từ tổng hàng, tổng cột và đường chéo **(L8 S7)**:

$$\text{Recall}_i = \frac{c_{ii}}{\sum_j c_{ij}}, \qquad \text{Precision}_i = \frac{c_{ii}}{\sum_j c_{ji}}, \qquad \text{Accuracy} = \frac{\sum_i c_{ii}}{\sum_j \sum_i c_{ij}}$$

### 6.3 Trung bình macro và trung bình micro

Khi gộp precision, recall hoặc $F_1$ của nhiều lớp thành một con số **(L8 S8–S9)**:

- **Trung bình macro (macroaveraging):** Tính độ đo riêng cho từng lớp, rồi lấy trung bình cộng không trọng số giữa các lớp. Mọi lớp đóng góp như nhau, bất kể kích thước.
- **Trung bình micro (microaveraging):** Cộng $tp$, $fp$, $fn$ và $tn$ của mọi lớp thành một bảng tiếp liên gộp duy nhất, rồi tính độ đo một lần từ các số đếm gộp. Mọi quyết định đóng góp như nhau, nên các lớp phổ biến chiếm ưu thế.

Trong ví dụ hai lớp của bài giảng **(L8 S9)**:

| Độ đo / Số đếm | Lớp 1 (dương hiếm) | Lớp 2 (dương phổ biến) | Bảng trung bình micro (cộng lại) |
| :--- | :---: | :---: | :---: |
| Bộ phân loại `yes` / Thực tế `yes` ($tp$) | $10$ | $90$ | $100$ |
| Bộ phân loại `yes` / Thực tế `no` ($fp$) | $10$ | $10$ | $20$ |
| Bộ phân loại `no` / Thực tế `yes` ($fn$) | $10$ | $10$ | $20$ |
| Bộ phân loại `no` / Thực tế `no` ($tn$) | $970$ | $890$ | $1860$ |
| **Precision** | $10 / 20 = 0.50$ | $90 / 100 = 0.90$ | $100 / 120 \approx 0.833$ |

Như vậy **precision trung bình macro** $= \frac{0.5 + 0.9}{2} = 0.70$, còn **precision trung bình micro** $= \frac{100}{120} \approx 0.83$ (bị Lớp 2 chi phối) **(L8 S9)**.

### 6.4 Tập phát triển và kiểm định chéo

Đánh giá đúng cách chia dữ liệu thành **(L8 S10)**:

1. **Tập huấn luyện:** dùng để học tham số mô hình.
2. **Tập kiểm thử phát triển (dev set):** dùng lặp đi lặp lại trong quá trình phát triển để tìm lỗi, thiết kế đặc trưng và tinh chỉnh siêu tham số.
3. **Tập kiểm thử chưa thấy:** giữ lại cho đến khi phát triển xong để tránh quá khớp ("tinh chỉnh theo tập kiểm thử") và cho ra ước lượng hiệu năng không thiên lệch, thận trọng.

Khi bộ dữ liệu nhỏ hoặc có thể không đại diện, **kiểm định chéo (cross-validation)** chia phần dữ liệu không dùng để kiểm thử thành nhiều phần Train / Dev, đánh giá trên từng phần Dev và gộp kết quả qua các phần—trong khi vẫn giữ riêng tập kiểm thử cuối cùng chưa thấy **(L8 S10, transcript)**.

## 7. Các vấn đề thực tế trong phân loại văn bản (L9)

### 7.1 Chọn bộ phân loại theo chế độ dữ liệu

Trong thực tế, phương pháp phù hợp phụ thuộc nhiều vào lượng dữ liệu có nhãn sẵn có (IIR §15.3.1) **(L9 S2–S8)**:

- **Không có dữ liệu huấn luyện:** Viết luật thủ công (ví dụ `If (wheat or grain) and not (whole or bread) then Categorize as grain`) và tinh chỉnh chúng trên dữ liệu phát triển (~2 ngày mỗi lớp) **(L9 S3)**.
- **Rất ít dữ liệu:** Dùng **Naïve Bayes**, một thuật toán **thiên lệch cao (high-bias)** hội tụ nhanh hơn với tập dữ liệu nhỏ (Ng & Jordan 2002); thu thập thêm dữ liệu có nhãn; hoặc áp dụng các phương pháp bán giám sát như bootstrapping và Expectation-Maximization (EM) trên các văn bản chưa gán nhãn **(L9 S4)**.
- **Lượng dữ liệu vừa phải:** Huấn luyện các bộ phân loại phân biệt như **SVM** hoặc **hồi quy logistic có chính quy hóa**, hoặc **cây quyết định** nếu người dùng cần luật dễ hiểu để sửa tay nhanh **(L9 S5)**.
- **Lượng dữ liệu khổng lồ:** SVM (thời gian huấn luyện) và $k$NN (thời gian kiểm thử) có thể trở nên quá tốn kém về tính toán, trong khi hồi quy logistic có chính quy hóa mở rộng tốt hơn và **Naïve Bayes lại phát huy thế mạnh** nhờ huấn luyện và phân loại trong thời gian tuyến tính **(L9 S6)**. Hơn nữa, Banko và Brill (2001) cho thấy trên bài toán sửa lỗi chính tả với tập nhầm lẫn từ $0.1$M đến $1{,}000$M từ rằng **khi có đủ dữ liệu, việc chọn bộ phân loại ít quan trọng hơn nhiều so với kích thước corpus** **(L9 S7)**.
- **Triển khai lai:** Các quy trình vận hành thực tế thường kết hợp phân loại tự động với **người duyệt thủ công** cho các trường hợp chưa chắc chắn, khó hoặc mới lạ **(L9 S8)**.

### 7.2 Tính toán trong không gian log và thiết kế đặc trưng

Nhân nhiều xác suất từ nhỏ $P(x_i \mid c_j)$ gây ra **tràn số dưới dấu phẩy động (floating-point underflow)** **(L9 S9)**. Vì $\log(xy) = \log(x) + \log(y)$ và $\log$ đơn điệu tăng ngặt, ta cộng các log-xác suất thay thế **(L9 S9)**:

$$c_{\text{NB}} = \arg\max_{c_j \in C} \left[ \log P(c_j) + \sum_{i \in \text{positions}} \log P(x_i \mid c_j) \right]$$

Trong không gian log, Naïve Bayes đa thức đơn giản là chọn giá trị lớn nhất của một **tổng các trọng số** (một mô hình tuyến tính theo số đếm từ) **(L9 S9)**.

Cuối cùng, tinh chỉnh theo miền có thể cải thiện rõ rệt độ chính xác thực tế (IIR §15.3.2) **(L9 S10)**:

- Gộp các lớp tương đương như mã linh kiện hay công thức hóa học (trong khi **đưa từ về gốc (stemming) nhìn chung không giúp ích**).
- **Tăng trọng số** cho các từ nổi bật về cấu trúc bằng cách đếm chúng như thể xuất hiện nhiều lần (ví dụ hai lần): từ trong tiêu đề (Cohen & Singer 1996), câu đầu của đoạn (Murata 1999), và các câu chứa từ trong tiêu đề (Ko et al. 2002) **(L9 S10)**.

## 8. Bổ sung — Script Naïve Bayes đa thức và đánh giá chạy được

Cài đặt Python chỉ dùng thư viện chuẩn dưới đây xây dựng một bộ phân loại Naïve Bayes đa thức với làm trơn add-$\alpha$, đánh giá nó cả trong không gian xác suất lẫn không gian log trên ví dụ mẫu ở **(L6 S2)**, và tính precision, recall, $F_1$ theo từng lớp, trung bình macro và trung bình micro trên các bảng đánh giá ở **(L8 S9)**.

> [!example] Bổ sung — Ví dụ mẫu và độ đo macro/micro bằng Python
> ```python
> import math
> from collections import Counter, defaultdict
> 
> 
> class MultinomialNB:
>     def __init__(self, alpha: float = 1.0) -> None:
>         self.alpha = alpha
>         self.classes: list[str] = []
>         self.vocab: set[str] = set()
>         self.priors: dict[str, float] = {}
>         self.word_counts: dict[str, Counter[str]] = defaultdict(Counter)
>         self.total_tokens: dict[str, int] = defaultdict(int)
> 
>     def fit(self, docs: list[tuple[list[str], str]]) -> None:
>         doc_counts: Counter[str] = Counter()
>         for tokens, label in docs:
>             doc_counts[label] += 1
>             self.word_counts[label].update(tokens)
>             self.total_tokens[label] += len(tokens)
>             self.vocab.update(tokens)
>         self.classes = sorted(doc_counts)
>         n_docs = len(docs)
>         self.priors = {c: doc_counts[c] / n_docs for c in self.classes}
> 
>     def cond_prob(self, word: str, label: str) -> float:
>         num = self.word_counts[label][word] + self.alpha
>         den = self.total_tokens[label] + self.alpha * len(self.vocab)
>         return num / den
> 
>     def predict_scores(self, tokens: list[str]) -> tuple[dict[str, float], dict[str, float]]:
>         prob_scores: dict[str, float] = {}
>         log_scores: dict[str, float] = {}
>         for c in self.classes:
>             p = self.priors[c]
>             lp = math.log(p)
>             for w in tokens:
>                 if w in self.vocab:
>                     pw = self.cond_prob(w, c)
>                     p *= pw
>                     lp += math.log(pw)
>             prob_scores[c] = p
>             log_scores[c] = lp
>         return prob_scores, log_scores
> 
> 
> def prf1(tp: int, fp: int, fn: int) -> tuple[float, float, float]:
>     p = tp / (tp + fp)
>     r = tp / (tp + fn)
>     f1 = 2 * p * r / (p + r)
>     return p, r, f1
> 
> 
> def macro_micro_metrics(tables: list[tuple[int, int, int, int]]) -> dict[str, float]:
>     per_class = [prf1(tp, fp, fn) for tp, fp, fn, _ in tables]
>     macro_p = sum(x[0] for x in per_class) / len(per_class)
>     macro_r = sum(x[1] for x in per_class) / len(per_class)
>     macro_f1 = sum(x[2] for x in per_class) / len(per_class)
>     tp_sum = sum(t[0] for t in tables)
>     fp_sum = sum(t[1] for t in tables)
>     fn_sum = sum(t[2] for t in tables)
>     micro_p, micro_r, micro_f1 = prf1(tp_sum, fp_sum, fn_sum)
>     return {
>         "macro_p": macro_p,
>         "macro_r": macro_r,
>         "macro_f1": macro_f1,
>         "micro_p": micro_p,
>         "micro_r": micro_r,
>         "micro_f1": micro_f1,
>     }
> 
> 
> train_docs = [
>     (["Chinese", "Beijing", "Chinese"], "c"),
>     (["Chinese", "Chinese", "Shanghai"], "c"),
>     (["Chinese", "Macao"], "c"),
>     (["Tokyo", "Japan", "Chinese"], "j"),
> ]
> test_doc = ["Chinese", "Chinese", "Chinese", "Tokyo", "Japan"]
> 
> nb = MultinomialNB(alpha=1.0)
> nb.fit(train_docs)
> probs, logs = nb.predict_scores(test_doc)
> pred_prob = max(probs, key=probs.get)
> pred_log = max(logs, key=logs.get)
> 
> print(f"|V|={len(nb.vocab)} P(c)={nb.priors['c']:.4f} P(j)={nb.priors['j']:.4f}")
> print(f"P(Chinese|c)={nb.cond_prob('Chinese', 'c'):.4f} P(Tokyo|c)={nb.cond_prob('Tokyo', 'c'):.4f}")
> print(f"P(Chinese|j)={nb.cond_prob('Chinese', 'j'):.4f} P(Tokyo|j)={nb.cond_prob('Tokyo', 'j'):.4f}")
> print(f"Score(c)={probs['c']:.6f} Score(j)={probs['j']:.6f} pred={pred_prob} log_match={pred_prob == pred_log}")
> 
> eval_tables = [(10, 10, 10, 970), (90, 10, 10, 890)]
> m = macro_micro_metrics(eval_tables)
> print(f"Macro P={m['macro_p']:.4f} F1={m['macro_f1']:.4f} | Micro P={m['micro_p']:.4f} F1={m['micro_f1']:.4f}")
> # |V|=6 P(c)=0.7500 P(j)=0.2500
> # P(Chinese|c)=0.4286 P(Tokyo|c)=0.0714
> # P(Chinese|j)=0.2222 P(Tokyo|j)=0.2222
> # Score(c)=0.000301 Score(j)=0.000135 pred=c log_match=True
> # Macro P=0.7000 F1=0.7000 | Micro P=0.8333 F1=0.8333
> ```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Giả định của Naive Bayes so với độ chính xác thực nghiệm:** Giả định túi từ và độc lập có điều kiện là sai một cách có ý thức đối với ngôn ngữ tự nhiên, nhưng Naïve Bayes đa thức vẫn rất hiệu quả cho phân loại vì sai số trong việc hiệu chỉnh xác suất thường vẫn giữ đúng thứ hạng $\arg\max$ **(L3 S6, L6 S4)**.
- **Bỏ $P(d)$ cho điểm chưa chuẩn hóa, không phải hậu nghiệm đã hiệu chỉnh:** Tính $P(c) \prod_i P(x_i \mid c)$ là đủ để chọn $c_{\text{MAP}}$, vì $P(d)$ là hằng giữa các lớp, nhưng tích thô (hay tổng log) chỉ tỉ lệ với $P(c \mid d)$ **(L3 S3, L6 S2, L9 S9)**.
- **Từ lặp lại trong văn bản kiểm thử được tính ở mọi vị trí:** Trong Naïve Bayes đa thức, `Chinese` xuất hiện ba lần trong $d_5$ đóng góp $(3/7)^3$, không phải $(3/7)^1$; tần suất từ trong văn bản kiểm thử trực tiếp làm tăng trọng số bằng chứng **(L3 S8, L6 S2)**.
- **Độ chính xác cao có thể che giấu một bộ phân loại vô dụng:** Với các tác vụ có lớp dương hiếm (như 10 mục tiêu trong 100,000 token), dự đoán `false` ở mọi nơi cho độ chính xác $99.99\%$ với recall $0\%$; precision, recall và $F_1$ bỏ qua $tn$ nên phơi bày được thất bại này **(L7 S2–S4, transcript)**.
- **Trung bình macro và micro trả lời các câu hỏi khác nhau:** Trung bình macro coi mọi lớp ngang nhau (làm nổi bật thất bại ở các nhóm hiếm như `Class 1` với $P=0.5$), còn trung bình micro coi mọi quyết định phân loại ngang nhau (bị chi phối bởi các nhóm phổ biến như `Class 2` với $P=0.9$) **(L8 S9)**.
- **Tập dev và tập kiểm thử:** Tinh chỉnh siêu tham số hay đặc trưng trên tập kiểm thử cuối cùng gây quá khớp; chỉ một tập kiểm thử chưa đụng tới mới cho ước lượng khả năng tổng quát hóa đáng tin cậy **(L8 S10)**.

## Tóm tắt

- **Phân loại văn bản** ánh xạ một văn bản $d$ sang một lớp $c \in C$ bằng luật viết tay hoặc học có giám sát ($\gamma: d \to c$) **(L1)**.
- **Naïve Bayes đa thức** mô hình hóa văn bản như túi từ với các vị trí từ độc lập có điều kiện khi biết lớp, tương đương với việc gán cho mỗi lớp một mô hình ngôn ngữ unigram riêng **(L2–L3, L5)**.
- **Ước lượng tham số** dùng tỉ lệ văn bản của lớp làm tiên nghiệm và tần suất token đã làm trơn Laplace trên siêu văn bản làm khả năng, ngăn xác suất bằng không xóa sạch mọi bằng chứng khác và tránh tràn số dưới bằng cách cộng trong không gian log **(L4, L6, L9)**.
- **Đánh giá** dựa vào precision, recall và độ đo $F$ dạng trung bình điều hòa bảo thủ ($F_1 = \frac{2PR}{P+R}$), ma trận nhầm lẫn, gộp macro/micro giữa các lớp, và tách bạch Train / Dev / Test cùng kiểm định chéo khi dữ liệu hạn chế **(L7–L8)**.
- **Lựa chọn bộ phân loại trong thực tế** thay đổi theo kích thước dữ liệu: luật thủ công (không có dữ liệu), Naïve Bayes (rất ít dữ liệu hoặc quy mô khổng lồ), SVM / hồi quy logistic có chính quy hóa (dữ liệu vừa phải), cộng thêm thiết kế đặc trưng theo miền và tăng trọng số cho tiêu đề/câu đầu **(L9)**.

## Câu hỏi ôn tập

1. Vì sao bỏ $P(d)$ khi tìm $c_{\text{MAP}}$ là hợp lệ về mặt toán học, và ý nghĩa số học của tích còn lại $P(d \mid c) P(c)$ thay đổi ra sao?
2. Nếu không có giả định độc lập, $P(x_1, \dots, x_n \mid c)$ cần bao nhiêu tham số, và hai giả định nào giảm con số này trong Naïve Bayes đa thức?
3. Vì sao chỉ một từ chưa thấy cũng khiến Naïve Bayes dùng MLE thất bại, và làm trơn Laplace (add-1) sửa cả tử số lẫn mẫu số như thế nào?
4. Trong ví dụ mẫu (huấn luyện `d1`–`d4`, `d5 = "Chinese Chinese Chinese Tokyo Japan"`), điểm MLE chưa làm trơn của lớp `c` sẽ ra sao, và vì sao làm trơn add-1 cho phép lớp `c` thắng dù `Tokyo` và `Japan` chưa bao giờ xuất hiện trong `c`?
5. Vì sao độ đo $F$ được định nghĩa là trung bình điều hòa thay vì trung bình cộng, và khi nào bạn ưu tiên $\beta > 1$ so với $\beta < 1$?
6. Giả sử một bài toán 2 lớp có Lớp A ($tp=2, fp=2, fn=6, tn=990$) và Lớp B ($tp=90, fp=10, fn=10, tn=890$). Giải thích định tính vì sao $F_1$ trung bình micro sẽ gần điểm của Lớp B hơn nhiều so với $F_1$ trung bình macro.
7. Theo Ng & Jordan (2002) và Banko & Brill (2001) như được trích ở L9, người làm thực tế nên chọn bộ phân loại thế nào trong chế độ dữ liệu rất nhỏ và dữ liệu khổng lồ?

> [!question]- Đáp án ngắn
> 1. Với một văn bản kiểm thử cố định $d$, $P(d)$ không phụ thuộc $c$, nên chia cho $P(d)$ giữ nguyên thứ tự các lớp trong $\arg\max_{c \in C}$. Tuy nhiên, bỏ $P(d)$ nghĩa là $P(d \mid c)P(c)$ là một xác suất đồng thời chưa chuẩn hóa, tỉ lệ với $P(c \mid d)$, chứ không phải một xác suất hậu nghiệm thực sự có tổng bằng $1$ trên các lớp.
> 2. Không có giả định, ước lượng phân phối đồng thời trên $n$ đặc trưng cần $O(|X|^n \cdot |C|)$ tham số. Naïve Bayes đa thức áp dụng (i) giả định túi từ (vị trí không quan trọng) và (ii) độc lập có điều kiện của các đặc trưng khi biết lớp: $P(x_1, \dots, x_n \mid c) = \prod_i P(x_i \mid c)$.
> 3. Theo MLE, mọi từ $w$ có $\text{count}(w, c) = 0$ cho $\hat{P}(w \mid c) = 0$, khiến cả tích $\hat{P}(c)\prod_i \hat{P}(x_i \mid c) = 0$ bất kể mọi từ khác trong $d$. Làm trơn add-1 cộng $1$ vào số đếm của mọi từ ở tử số và cộng $|V|$ (một số đếm giả cho mỗi từ trong từ vựng) vào mẫu số $\sum_{w \in V} \text{count}(w, c) + |V|$ để các khả năng đã làm trơn vẫn có tổng bằng $1$.
> 4. Theo MLE chưa làm trơn, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 0$, khiến lớp `c` có điểm $0$ và buộc dự đoán sai thành `j`. Với làm trơn add-1, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 1/14 > 0$, trong khi ba lần xuất hiện của `Chinese` ($(3/7)^3$) và tiên nghiệm lớn hơn ($3/4$) vượt trội bằng chứng `Tokyo` và `Japan` cho `j` ($0.000301 > 0.000135$).
> 5. Trung bình điều hòa là bảo thủ và nằm gần $\min(P, R)$, ngăn một bộ phân loại tầm thường (ví dụ recall $100\%$ với precision gần $0\%$) đạt điểm $50\%$ khá đẹp như trung bình cộng cho phép. Dùng $\beta > 1$ khi recall quan trọng hơn (ví dụ khám phá tài liệu pháp lý) và $\beta < 1$ khi precision quan trọng hơn (ví dụ hiển thị các đoạn trích tìm kiếm hàng đầu).
> 6. Trung bình macro tính $F_1$ cho từng lớp ($F_{1,A} = \frac{2(0.5)(0.25)}{0.75} = 0.333$, $F_{1,B} = 0.90$) rồi lấy trung bình ngang nhau ($0.617$). Trung bình micro cộng các bảng tiếp liên ($TP=92, FP=12, FN=16$), nên 100 mẫu dương của Lớp B lấn át 8 mẫu dương của Lớp A, kéo $F_1$ micro ($0.868$) về gần $0.90$ của Lớp B.
> 7. Với rất ít dữ liệu có nhãn, Naïve Bayes (một mô hình thiên lệch cao) thường tốt hơn các mô hình phân biệt thiên lệch thấp và có thể kết hợp với học bán giám sát (bootstrapping/EM). Với dữ liệu khổng lồ, SVM hay $k$NN trở nên chậm khi huấn luyện/kiểm thử trong khi Naïve Bayes vẫn nhanh; hơn nữa, Banko & Brill (2001) cho thấy ở quy mô rất lớn, thêm dữ liệu quan trọng hơn khác biệt giữa các họ bộ phân loại.

## Tài liệu tham khảo

- Slide và transcript bài giảng: Coursera NLP của Stanford, Tuần 3, Học phần 3.1 (`slides_03-01-taskTextClass.pdf`, `slides_03-01-NaiveBayes.pdf`, `slides_03-01-FormalizingNB.pdf`, `slides_03-01-NBLearning.pdf`, `slides_03-01-NBRelationLM.pdf`, `slides_03-01-MultinomNBexample.pdf`, `slides_03-01-precisionRecallFmeasure.pdf`, `slides_03-01-textClassEval.pdf`, `slides_03-01-textClassPractical.pdf`; tài liệu riêng của môn học, không công bố).
- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — §8.3 (độ đo F), §13.2–13.3 (Naive Bayes và mô hình ngôn ngữ), §14.5 (tập các bộ phân loại nhị phân), §15.2.4 (Reuters-21578 và đánh giá macro/micro), §15.3 (các vấn đề thực tế).
- Các bài báo được trích trong bài giảng: Mosteller & Wallace (1963) về *The Federalist Papers*; Argamon et al. (2003) về giới tính và văn phong; Ng & Jordan (2002) về bộ phân loại phân biệt và sinh; Banko & Brill (2001) về mở rộng lên corpus rất lớn; Cohen & Singer (1996), Murata (1999) và Ko et al. (2002) về tăng trọng số từ.

Quay lại [[vi/Courses/CS418/Coursera/index|CS418 Coursera]] · [[vi/Courses/CS418/index|CS418]].
