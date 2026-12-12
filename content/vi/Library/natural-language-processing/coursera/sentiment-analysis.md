---
title: Coursera 3.2 — Phân tích Cảm xúc (Sentiment Analysis)
note_id: natural-language-processing-coursera-sentiment-analysis
lang: vi
type: article
order: 32
sources:
  - slides 03-02-What Is Sentiment (local teaching source) (L1, slides 1–16)
  - slides 03-02-baseline SA (local teaching source) (L2, slides 1–18)
  - slides 03-02-Sentiment Lexicons (local teaching source) (L3, slides 1–12)
  - slides 03-02-Learning SALexicons (local teaching source) (L4, slides 1–22)
  - slides 03-02-Other Sentiment Tasks (local teaching source) (L5, slides 1–13)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: e47d05d2dfb3
tags:
  - natural-language-processing
  - coursera
  - sentiment-analysis
  - naive-bayes
  - lexicons
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Năm bài con trong Coursera NLP của Dan Jurafsky về Phân tích cảm xúc (`L1`: *What is Sentiment Analysis?*, `L2`: *A Baseline Algorithm*, `L3`: *Sentiment Lexicons*, `L4`: *Learning Sentiment Lexicons*, `L5`: *Other Sentiment Tasks*) cùng các transcript bài giảng đi kèm (lưu ý: L3 không có nội dung transcript, nên L3 dựa vào bộ slide). Các trích dẫn như **(L2 S7)** chỉ Bài 2, Slide 7 (số trang PDF tính từ 1).
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** chứa phần suy dẫn, ví dụ số có lời giải và code Python chạy được, thêm vào để học; chúng không có trên slide gốc.
> **Trạng thái duyệt.** Được tạo từ tài liệu môn học, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Phân tích cảm xúc (sentiment analysis) mở rộng phân loại văn bản từ phân loại theo chủ đề sang phát hiện **thái độ (attitudes)**, ý kiến và cực tính (polarity) trong văn bản **(L1 S2, S13)**. Qua năm bài con của Tuần 3.2, Dan Jurafsky xác định phân tích cảm xúc là gì trong khuôn khổ điện toán cảm xúc (affective computing) **(L1)**, xây một bộ phân loại cực tính có giám sát làm baseline bằng cách tách từ, gắn nhãn phủ định và Naïve Bayes đa thức nhị phân hóa (Boolean) **(L2)**, điểm qua các từ điển cực tính xây tay hiện có và phân phối cực tính của từ theo thực nghiệm **(L3)**, trình bày các thuật toán bán giám sát để quy nạp từ điển cảm xúc riêng cho từng miền (Hatzivassiloglou & McKeown 1997, PMI của Turney 2002 và lan truyền trên WordNet) **(L4)**, và mở rộng phạm vi sang tóm tắt cảm xúc theo khía cạnh, mất cân bằng lớp, thang đánh giá thứ bậc và các trạng thái cảm xúc khác như sự thân thiện **(L5)**.

**Mục tiêu học tập.** Sau khi học năm bài con này, bạn có thể:

- Định nghĩa phân tích cảm xúc theo phân loại các trạng thái cảm xúc của Scherer và bốn thành phần của nó (người nắm giữ, đối tượng, loại thái độ/cực tính, văn bản) **(L1 S11–S13)**.
- Cài đặt quy trình phân loại cảm xúc baseline: tách từ có ý thức về cảm xúc, gắn tiền tố `NOT_` cho phạm vi phủ định, và Naïve Bayes đa thức nhị phân hóa (Boolean) với làm trơn Laplace **(L2 S4–S13)**.
- So sánh các từ điển cực tính chuẩn (General Inquirer, LIWC, MPQA, Bing Liu Opinion Lexicon, SentiWordNet) và diễn giải khả năng đã co giãn $P(w \mid c) / P(w)$ theo số sao đánh giá **(L3 S2–S11)**.
- Suy ra và áp dụng các thuật toán bán giám sát quy nạp từ điển: phân cụm đồ thị liên từ của Hatzivassiloglou & McKeown, mẫu từ loại + chấm điểm cực tính bằng PMI của Turney, và mở rộng theo từ đồng nghĩa/trái nghĩa trên WordNet **(L4 S3–S20)**.
- Thiết kế bộ tóm tắt cảm xúc theo khía cạnh (quy trình của Blair-Goldensohn et al.) và xử lý lớp mất cân bằng, thang nhiều sao có thứ bậc, cùng các tác vụ trạng thái cảm xúc liên quan **(L5 S2–S12)**.

## 1. Phân tích cảm xúc là gì? (L1)

### 1.1 Ứng dụng và thuật ngữ

Ở dạng đơn giản nhất, phân tích cảm xúc quyết định một đoạn văn bản—như một bài đánh giá phim chứa *"unbelievably disappointing"*, *"richly applied satire"*, *"greatest screwball comedy ever filmed"* hay *"It was pathetic. The worst part about it was the boxing scenes."*—thể hiện ý kiến tích cực hay tiêu cực **(L1 S2)**. Ngoài đánh giá phim, các ứng dụng thực tế gồm:

- **Tóm tắt theo khía cạnh sản phẩm:** Google Product Search và Bing Shopping gộp đánh giá của khách hàng theo từng thuộc tính sản phẩm (ví dụ *ease of use*, *value*, *setup*, *customer service*, *print speed*, *connectivity*) và hiển thị tỉ lệ tích cực/tiêu cực cùng các trích dẫn tiêu biểu **(L1 S3–S4)**.
- **Dư luận và niềm tin người tiêu dùng:** O'Connor et al. (2010) cho thấy cảm xúc trên Twitter hằng ngày tương quan mạnh ($r = 0.804$, cửa sổ = 15 ngày) với khảo sát Gallup về niềm tin người tiêu dùng qua các sự kiện kinh tế 2008–2010 **(L1 S5)**.
- **Dự báo thị trường tài chính:** Bollen, Mao và Zeng (2011) trích các chuỗi thời gian tâm trạng đa chiều (*OpinionFinder*, *CALM*, *ALERT*, *SURE*, *VITAL*, *KIND*, *HAPPY*) từ Twitter và cho thấy z-score của **CALM** dự báo biến động của chỉ số Dow Jones Industrial Average (DJIA) 3 ngày sau—một tín hiệu được ít nhất một quỹ phòng hộ áp dụng **(L1 S6–S7)**.
- **Theo dõi cảm xúc về thương hiệu:** Các công cụ như Stanford Twitter Sentiment App (Go, Bhayani & Huang 2009, dùng giám sát xa — distant supervision) phân loại các tweet nhắc tới một truy vấn mục tiêu (ví dụ `"united airlines"`) thành tích cực, tiêu cực hoặc trung tính và tóm tắt phân phối **(L1 S8)**.

Trong tài liệu, phân tích cảm xúc còn được gọi là **trích xuất ý kiến (opinion extraction)**, **khai phá ý kiến (opinion mining)**, **khai phá cảm xúc (sentiment mining)** hay **phân tích tính chủ quan (subjectivity analysis)** **(L1 S9)**. Trên nhiều miền, nó trả lời các câu hỏi như đánh giá tích cực hay tiêu cực, người tiêu dùng nghĩ gì về sản phẩm (như một chiếc iPhone mới), niềm tin hay sự thất vọng của công chúng có đang dịch chuyển, cử tri nhìn nhận các ứng viên hay vấn đề chính trị thế nào, và cảm xúc dự báo bầu cử hay xu hướng thị trường ra sao **(L1 S10)**.

### 1.2 Phân loại của Scherer và phát biểu bài toán

Nhà tâm lý học Klaus Scherer phân biệt năm nhóm **trạng thái cảm xúc (affective states)** **(L1 S11)**:

| Trạng thái cảm xúc | Định nghĩa | Ví dụ |
| :--- | :--- | :--- |
| **Cảm xúc (Emotion)** | Đánh giá ngắn, đồng bộ về mặt cơ thể đối với một sự kiện lớn | *angry, sad, joyful, fearful, ashamed, proud, elated* |
| **Tâm trạng (Mood)** | Thay đổi cảm giác chủ quan lan tỏa, không có nguyên nhân rõ, cường độ thấp, kéo dài | *cheerful, gloomy, irritable, listless, depressed, buoyant* |
| **Thái độ liên cá nhân (Interpersonal stances)** | Lập trường cảm xúc đối với một người khác trong một tương tác cụ thể | *friendly, flirtatious, distant, cold, warm, supportive, contemptuous* |
| **Thái độ (Attitudes)** | Niềm tin hay khuynh hướng bền vững, mang màu sắc cảm xúc đối với sự vật hay con người | *liking, loving, hating, valuing, desiring* |
| **Nét tính cách (Personality traits)** | Khuynh hướng tính cách ổn định và xu hướng hành vi điển hình | *nervous, anxious, reckless, morose, hostile, jealous* |

Phân tích cảm xúc cụ thể là việc phát hiện **thái độ** **(L1 S13)**. Một đặc tả phân tích cảm xúc đầy đủ xác định bốn yếu tố **(L1 S13)**:

1. **Người nắm giữ (nguồn)** của thái độ.
2. **Đối tượng (khía cạnh)** của thái độ.
3. **Loại thái độ**, hoặc theo các nhóm chi tiết (*like, love, hate, value, desire*) hoặc, phổ biến hơn, theo **cực tính** có trọng số đơn giản (*positive, negative, neutral*, kèm độ mạnh).
4. **Văn bản** chứa thái độ (một câu hoặc cả một văn bản).

Các tác vụ tạo thành một thang độ phức tạp: tác vụ đơn giản nhất hỏi thái độ của văn bản là tích cực hay tiêu cực; tác vụ trung bình xếp hạng thái độ trên một thang số/thứ bậc (ví dụ 1 đến 5); tác vụ nâng cao phát hiện đối tượng, người nắm giữ và các loại thái độ phức tạp **(L1 S14–S15)**.

## 2. Một thuật toán baseline cho phân loại cảm xúc (L2)

### 2.1 Tác vụ, bộ dữ liệu và tổng quan quy trình

Theo Pang, Lee và Vaithyanathan (2002) và Pang và Lee (2004), tác vụ baseline là **phát hiện cực tính nhị phân** trên các bài đánh giá phim IMDb (Polarity Data 2.0) **(L2 S2)**. Ngay cả các đoạn trích ngắn cũng cho thấy tín hiệu có thể tinh tế hoặc lẫn lộn—ví dụ một bài đánh giá tích cực kết thúc bằng *"cool."* sau khi mô tả hình ảnh của *Star Wars*, so với một bài đánh giá tiêu cực về *Snake Eyes* khen Brian De Palma và Nicolas Cage (*"gives a bravura performance"*) trước khi kết luận *"this film is hardly worth his talents."* **(L2 S3)**.

Thuật toán baseline gồm ba giai đoạn **(L2 S4)**:

1. **Tách từ (Tokenization)**
2. **Trích xuất đặc trưng (Feature Extraction)**
3. **Phân loại (Classification)** bằng một bộ học có giám sát như Naïve Bayes, Maximum Entropy (MaxEnt / hồi quy logistic) hoặc máy vector hỗ trợ (SVM).

### 2.2 Tách từ có ý thức về cảm xúc

Văn bản mang cảm xúc (đánh giá trên web, mạng xã hội) đặt ra những thách thức tách từ vượt ngoài văn xuôi thông thường **(L2 S5)**:

- Loại bỏ hoặc xử lý thẻ HTML/XML và ký hiệu Twitter (`@usernames`, `#hashtags`).
- Giữ chữ hoa một cách chọn lọc—đặc biệt các từ **VIẾT HOA TOÀN BỘ** dùng để la hét/nhấn mạnh.
- Chuẩn hóa số điện thoại và ngày tháng.
- Nhận diện **biểu tượng cảm xúc (emoticons)** như các token mang cảm xúc thay vì tách rời các dấu câu của chúng. Slide **(L2 S5)** cho mẫu biểu thức chính quy từ bộ tách từ cảm xúc của Christopher Potts (mũ/lông mày tùy chọn, mắt, mũi tùy chọn, miệng theo chiều chuẩn hoặc chiều ngược), và giới thiệu cả bộ tách từ cảm xúc của Christopher Potts lẫn bộ tách từ Twitter của Brendan O'Connor.

```text
[<>]?                     # optional hat/brow
[:;=8]                    # eyes
[\-o\*\']?                # optional nose
[\)\]\(\[dDpP/\:\}\{@\|\\] # mouth
|                         # reverse orientation
[\)\]\(\[dDpP/\:\}\{@\|\\] # mouth
[\-o\*\']?                # optional nose
[:;=8]                    # eyes
[<>]?                     # optional hat/brow
```

### 2.3 Trích xuất đặc trưng: mọi từ và gắn nhãn phủ định

Hai câu hỏi trung tâm về thiết kế đặc trưng xuất hiện **(L2 S6)**:

1. **Nên dùng những từ nào?** Chỉ giới hạn đặc trưng ở tính từ cho kết quả kém hơn dùng **mọi từ** trên bộ dữ liệu đánh giá phim IMDb, vì danh từ, động từ và các từ loại khác cũng mang tín hiệu cảm xúc mạnh **(L2 S6)**.
2. **Xử lý phủ định thế nào?** *"I didn't like this movie!"* có cực tính ngược với *"I really like this movie!"*, nhưng lại chung từ tích cực *like* **(L2 S6)**. Theo Das và Chen (2001) và Pang, Lee và Vaithyanathan (2002), một heuristic đơn giản và được dùng rộng rãi là thêm tiền tố `NOT_` vào mọi từ nằm giữa một từ phủ định và dấu câu tiếp theo **(L2 S7)**:

$$\text{didn't like this movie , but I} \;\longrightarrow\; \text{didn't NOT\_like NOT\_this NOT\_movie but I}$$

Điều này thực chất nhân đôi từ vựng (ghép $w$ với $\text{NOT\_}w$), cho phép bộ phân loại học trọng số cực tính âm cho các token tích cực bị phủ định như `NOT_like` **(L2 S7)**.

### 2.4 Naïve Bayes đa thức nhị phân hóa (đặc trưng Boolean)

Naïve Bayes đa thức (MNB) chuẩn với làm trơn Laplace (add-1) chọn lớp $c_{\text{NB}}$ cực đại hóa tiên nghiệm nhân với tích các khả năng của từ trên mọi vị trí token trong văn bản **(L2 S8)**:

$$c_{\text{NB}} = \underset{c_j \in C}{\operatorname{argmax}} \; P(c_j) \prod_{i \in \text{positions}} P(w_i \mid c_j), \qquad \hat{P}(w \mid c) = \frac{\operatorname{count}(w, c) + 1}{\operatorname{count}(c) + |V|}$$

Tuy nhiên, với phân tích cảm xúc, **một từ có xuất hiện hay không** trong văn bản quan trọng hơn **nó lặp lại bao nhiêu lần**: thấy *fantastic* một lần đã là tín hiệu tích cực mạnh, còn thấy nó năm lần chỉ thêm rất ít bằng chứng **(L2 S9)**. **Naïve Bayes đa thức nhị phân hóa (đặc trưng Boolean)** cắt số đếm từ trong mỗi văn bản ở mức 1 **(L2 S9)**.

**Thủ tục học và suy luận (L2 S10–S11):**

- **Huấn luyện:** Trích `Vocabulary` từ corpus huấn luyện. Tính tiên nghiệm lớp $P(c_j) \leftarrow |\text{docs}_j| / |\text{total \# documents}|$. Với mỗi lớp $c_j$, **loại bỏ các loại từ trùng lặp trong từng văn bản riêng lẻ** (chỉ giữ một lần xuất hiện của mỗi từ $w$ trong mỗi văn bản $\text{doc}_j$), nối các văn bản đã khử trùng thành $\text{Text}_j$, và tính khả năng đã làm trơn với tham số làm trơn $\alpha$ (trong đó $n = \sum_{w \in V} n_k$ là tổng số token trong $\text{Text}_j$) **(L2 S10)**:

$$P(w_k \mid c_j) \leftarrow \frac{n_k + \alpha}{n + \alpha |V|}$$

- **Kiểm thử:** Loại bỏ mọi loại từ trùng lặp khỏi văn bản kiểm thử $d$, rồi áp dụng cùng luật quyết định của Multinomial NB trên các vị trí token đã khử trùng **(L2 S11)**:

$$c_{\text{NB}} = \underset{c_j \in C}{\operatorname{argmax}} \; P(c_j) \prod_{i \in \text{positions}} P(w_i \mid c_j)$$

Slide **(L2 S12)** đối chiếu Multinomial NB thường và Boolean trên một corpus đồ chơi cụ thể:

| Chế độ | Văn bản | Các từ | Lớp |
| :--- | :---: | :--- | :---: |
| Thường (Huấn luyện) | 1 | `Chinese Beijing Chinese` | `c` |
| Thường (Huấn luyện) | 2 | `Chinese Chinese Shanghai` | `c` |
| Thường (Huấn luyện) | 3 | `Chinese Macao` | `c` |
| Thường (Huấn luyện) | 4 | `Tokyo Japan Chinese` | `j` |
| Thường (Kiểm thử) | 5 | `Chinese Chinese Chinese Tokyo Japan` | `?` |
| Boolean (Huấn luyện) | 1 | `Chinese Beijing` | `c` |
| Boolean (Huấn luyện) | 2 | `Chinese Shanghai` | `c` |
| Boolean (Huấn luyện) | 3 | `Chinese Macao` | `c` |
| Boolean (Huấn luyện) | 4 | `Tokyo Japan Chinese` | `j` |
| Boolean (Kiểm thử) | 5 | `Chinese Tokyo Japan` | `?` |

Điều cốt yếu, Jurafsky lưu ý **(L2 S13)**:

- MNB nhị phân hóa luôn tốt hơn dùng toàn bộ số đếm từ trong phân loại cảm xúc (Pang et al. 2002; Metsis et al. 2006; Schneider 2004; Rennie et al. 2003).
- Multinomial NB nhị phân hóa (Boolean) **không** cùng mô hình với **Naïve Bayes Bernoulli đa biến (Multivariate Bernoulli Naïve Bayes, MBNB)**: MBNB mô hình hóa tường minh sự vắng mặt của mọi từ trong từ vựng và hoạt động kém trên phân tích cảm xúc cũng như nhiều tác vụ văn bản khác **(L2 S13)**.
- Một phương án trung gian là co giãn tần suất từ theo hàm dưới tuyến tính như $\log(\operatorname{freq}(w))$ **(L2 S13)**.

> [!example] Bổ sung — So sánh có lời giải giữa MNB thường và Boolean trên Slide L2 S12
> Dùng làm trơn Laplace ($\alpha = 1$) trên từ vựng $V = \{\text{Chinese}, \text{Beijing}, \text{Shanghai}, \text{Macao}, \text{Tokyo}, \text{Japan}\}$ ($|V| = 6$), với tiên nghiệm $P(c) = 3/4$ và $P(j) = 1/4$:
>
> 1. **MNB thường:** Lớp `c` có tổng 8 token (`Chinese` xuất hiện 5 lần); lớp `j` có tổng 3 token (`Chinese`, `Tokyo`, `Japan` mỗi từ một lần).
>    - $\hat{P}(\text{Chinese} \mid c) = (5+1)/(8+6) = 6/14 = 3/7$, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 1/14$.
>    - $\hat{P}(\text{Chinese} \mid j) = \hat{P}(\text{Tokyo} \mid j) = \hat{P}(\text{Japan} \mid j) = (1+1)/(3+6) = 2/9$.
>    - Trên Văn bản 5 (`Chinese` $\times 3$, `Tokyo`, `Japan`):
>      $$\text{Score}(c) = \frac{3}{4}\left(\frac{3}{7}\right)^3\left(\frac{1}{14}\right)^2 \approx 3.01 \times 10^{-4}, \qquad \text{Score}(j) = \frac{1}{4}\left(\frac{2}{9}\right)^5 \approx 1.35 \times 10^{-4}.$$
>      MNB thường dự đoán `c`, do các lần lặp lại của `Chinese` chi phối.
> 2. **MNB Boolean:** Sau khi khử trùng trong từng văn bản, lớp `c` có 6 token (`Chinese` xuất hiện 3 lần, mỗi văn bản một lần); lớp `j` vẫn có 3 token.
>    - $\hat{P}(\text{Chinese} \mid c) = (3+1)/(6+6) = 4/12 = 1/3$, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 1/12$.
>    - Các khả năng của lớp `j` vẫn là $2/9$.
>    - Trên Văn bản 5 đã khử trùng (`Chinese Tokyo Japan`):
>      $$\text{Score}(c) = \frac{3}{4}\left(\frac{1}{3}\right)\left(\frac{1}{12}\right)^2 = \frac{1}{576} \approx 1.74 \times 10^{-3}, \qquad \text{Score}(j) = \frac{1}{4}\left(\frac{2}{9}\right)^3 = \frac{2}{729} \approx 2.74 \times 10^{-3}.$$
>      MNB Boolean lật dự đoán thành `j`, vì `Tokyo` và `Japan` cộng lại nặng hơn một lần xuất hiện đã bị cắt của `Chinese`.

### 2.5 Kiểm định chéo, mô hình phân biệt và các kiểu thất bại

Để đánh giá bộ phân loại một cách tin cậy, **kiểm định chéo 10 phần (10-fold cross-validation)** chia bộ dữ liệu thành 10 phần (phân tầng để mỗi phần có tỉ lệ dương/âm bằng nhau khi dữ liệu cân bằng), lần lượt huấn luyện trên 9 phần, kiểm thử trên phần còn lại, và báo cáo độ chính xác trung bình qua cả 10 lần chạy **(L2 S14)**. Trong thực tế, các bộ phân loại phân biệt—**MaxEnt** và **SVM**—thường tốt hơn Naïve Bayes trong phân loại cảm xúc **(L2 S15)**.

Ngay cả các baseline túi từ mạnh cũng thất bại với hai hiện tượng kinh điển **(L2 S16–S17)**:

- **Sự tinh tế, mỉa mai và tri thức về thế giới:** Một bài đánh giá nước hoa (*"If you are reading this because it is your darling fragrance, please wear it at home exclusively, and tape the windows shut."*) hay lời phê bình Katharine Hepburn của Dorothy Parker (*"She runs the gamut of emotions from A to B"*) thể hiện sự chỉ trích gay gắt mà không có từ mang cực tính âm rõ ràng **(L2 S16)**.
- **Kỳ vọng bị phá vỡ và hiệu ứng thứ tự:** Các bài đánh giá xây dựng kỳ vọng tích cực trước khi đảo ngược ở cuối (*"This film should be brilliant. It sounds like a great plot, the actors are first grade, and the supporting cast is good as well, and Stallone is attempting to deliver a good performance. However, it can't hold up."*; hay *"Well as usual Keanu Reeves is nothing special, but surprisingly, the very talented Laurence Fishburne is not so good either, I was surprised."*) chứa nhiều từ tích cực hơn hẳn từ tiêu cực, đánh lừa các mô hình túi từ không quan tâm thứ tự **(L2 S17)**.

## 3. Từ điển cảm xúc (L3)

### 3.1 Các từ điển cực tính xây tay và bán tự động chính

Một **từ điển cảm xúc (sentiment lexicon)** ánh xạ từ (hoặc synset) sang nhãn hay điểm cực tính. Bài 3 điểm qua năm tài nguyên được dùng rộng rãi **(L3 S2–S6)**:

| Từ điển | Tài liệu | Kích thước & cực tính | Các chiều bổ sung / Ghi chú |
| :--- | :--- | :--- | :--- |
| **The General Inquirer** | Stone et al. (1966) | 1,915 Positiv; 2,291 Negativ | Strong/Weak, Active/Passive, Overstated/Understated, Pleasure, Pain, Virtue, Vice, Cognitive Orientation; miễn phí cho nghiên cứu **(L3 S2)** |
| **LIWC** (*Linguistic Inquiry and Word Count*) | Pennebaker, Booth & Francis (2007) | ~2,300 từ, $>70$ lớp | Quá trình cảm xúc (cảm xúc âm/dương), quá trình nhận thức (ngập ngừng, ức chế), đại từ, phủ định (*no, never*), lượng từ; giấy phép thương mại (phí \$30 hoặc \$90) **(L3 S3)** |
| **MPQA Subjectivity Cues Lexicon** | Wilson, Wiebe & Hoffmann (2005); Riloff & Wiebe (2003) | 6,885 từ (từ 8,221 lemma): 2,718 dương, 4,912 âm | Có chú thích cường độ (**strong**, **weak**); GNU GPL **(L3 S4)** |
| **Bing Liu Opinion Lexicon** | Hu & Liu (2004) | 6,786 từ: 2,006 dương, 4,783 âm | Xây dựng cho khai phá và tóm tắt đánh giá của khách hàng **(L3 S5)** |
| **SentiWordNet 3.0** | Baccianella, Esuli & Sebastiani (2010) | Mọi synset của WordNet | Tự động chú thích theo từng nghĩa bằng bộ ba `(Pos, Neg, Obj)`; ví dụ `[estimable(J,3)]` ("có thể tính được") có `(0, 0, 1)`, còn `[estimable(J,1)]` ("đáng được tôn trọng") có `(0.75, 0, 0.25)` **(L3 S6)** |

### 3.2 Bất đồng giữa các từ điển

Các từ điển không phải lúc nào cũng đồng ý về cực tính của những từ chung. Christopher Potts (2011) đo số bất đồng về cực tính giữa từng cặp trong năm tài nguyên **(L3 S7)**:

| | Opinion Lexicon | General Inquirer | SentiWordNet | LIWC |
| :--- | :---: | :---: | :---: | :---: |
| **MPQA** | 33 / 5,402 (0.6%) | 49 / 2,867 (2%) | 1,127 / 4,214 (27%) | 12 / 363 (3%) |
| **Opinion Lexicon** | — | 32 / 2,411 (1%) | 1,004 / 3,994 (25%) | 9 / 403 (2%) |
| **General Inquirer** | — | — | 520 / 2,306 (23%) | 1 / 204 (0.5%) |
| **SentiWordNet** | — | — | — | 174 / 694 (25%) |

Các tài nguyên tuyển chọn thủ công (MPQA, Opinion Lexicon, General Inquirer, LIWC) chỉ bất đồng ở $0.5\%$–$3\%$ các mục chung, trong khi **SentiWordNet** được chú thích tự động bất đồng với mọi từ điển khác ở $23\%$–$27\%$ các từ chung **(L3 S7)**.

### 3.3 Cực tính của từ trong corpus: khả năng co giãn và phủ định logic

Thay vì chỉ dựa vào các từ điển tĩnh, Potts (2011) phân tích tần suất từ thay đổi thế nào trên các bài đánh giá IMDb từ 1 đến 10 sao **(L3 S8)**. Số đếm thô của *"bad"* cao nhất ở các bài 1 sao ($122,232$) và thấp hơn ở các mức giữa, nhưng các bài 10 sao cũng có $51,778$ lần xuất hiện, đơn giản vì một số nhóm số sao chứa nhiều token hơn hẳn **(L3 S8)**. Để chuẩn hóa theo kích thước lớp và so sánh giữa các từ có tần suất tổng khác nhau, Potts tính **khả năng theo lớp (class likelihood)** và **khả năng co giãn (scaled likelihood)** **(L3 S8)**:

$$P(w \mid c) = \frac{f(w, c)}{\sum_{w' \in c} f(w', c)}, \qquad \text{Scaled likelihood} = \frac{P(w \mid c)}{P(w)}$$

Vẽ khả năng co giãn theo số sao IMDb (1–10) cho thấy những khác biệt thực nghiệm rõ rệt **(L3 S9)**:

- Các tính từ tích cực mạnh (**amazing**, **awesome**, **great**) tăng đơn điệu về phía 10 sao (với *amazing* và *awesome* vọt lên mạnh ở mức 8–10).
- Các tính từ tiêu cực mạnh (**bad**, **terrible**) giảm đơn điệu từ 1 sao đến 10 sao.
- **POS good** (883,417 token) đạt đỉnh nhẹ quanh 6–7 sao (không phải 10 sao, nơi các từ mạnh hơn như *amazing* chiếm ưu thế), trong khi **NEG good** (20,447 token, tức *good* trong ngữ cảnh cực tính âm như *not good*) tập trung chủ yếu ở 1–4 sao. **depress(ed/ing)** (18,498 token) chỉ có độ dốc giảm nhẹ theo số sao **(L3 S9)**.

Potts (2011) cũng kiểm tra xem các từ **phủ định logic** (*not, n't, no, never*) có tương quan với cảm xúc tiêu cực không bằng cách hồi quy số lần phủ định theo điểm đánh giá **(L3 S10)**. Cả trên IMDb (4,073,228 token, 1–10 sao) lẫn trên các bài đánh giá năm sao (846,444 token, 1–5 sao), phủ định logic có khả năng co giãn cao hơn ở các bài điểm thấp (tiêu cực) và giảm xuống dưới mức baseline đều ở các bài điểm cao (tích cực) **(L3 S11)**.

## 4. Học từ điển cảm xúc (L4)

Các từ điển tĩnh trên mạng bỏ sót các cách diễn đạt riêng của từng miền (ví dụ *direct deposit* hay *virtual monopoly* trong ngân hàng) và các thuật ngữ mới xuất hiện **(L4 S19, S21)**. **Học từ điển bán giám sát (semi-supervised lexicon learning)** khởi động từ một tập nhỏ các từ hạt giống đã gán nhãn hoặc các mẫu ngôn ngữ viết tay để xây một từ điển cực tính rộng, thích nghi với miền **(L4 S2)**.

### 4.1 Hatzivassiloglou & McKeown (1997): đồ thị liên từ giữa các tính từ

Hatzivassiloglou và McKeown (1997) khai thác một ràng buộc ngôn ngữ đối với các tính từ được nối với nhau **(L4 S3)**:

- Các tính từ nối bằng **"and"** có xu hướng **cùng cực tính**: *fair and legitimate*, *corrupt and brutal* (còn *\*fair and brutal* hay *\*corrupt and legitimate* nghe bất thường).
- Các tính từ nối bằng **"but"** có xu hướng **ngược cực tính**: *fair but brutal*.

Thuật toán bốn bước của họ quy nạp một từ điển cực tính từ các liên từ trong corpus **(L4 S4–S7)**:

1. **Gán nhãn tập hạt giống:** Gán nhãn tay một tập hạt giống gồm 1,336 tính từ xuất hiện $>20$ lần trong một corpus Wall Street Journal (WSJ) 21 triệu từ—657 tích cực (*adequate, central, clever, famous, intelligent, remarkable, reputed, sensitive, slender, thriving...*) và 679 tiêu cực (*contagious, drunken, ignorant, lanky, listless, primitive, strident, troublesome, unresolved, unsuspecting...*) **(L4 S4)**.
2. **Mở rộng theo liên từ:** Trích các cặp tính từ được nối với tập hạt giống (ví dụ truy vấn `"was nice and"` cho ra *nice and helpful*, *nice and classy*) **(L4 S5)**.
3. **Đồ thị tương đồng cực tính theo cặp:** Huấn luyện một bộ phân loại có giám sát trên số đếm liên từ (`and` so với `but` giữa các cặp từ) để gán trọng số tương đồng "cùng cực tính hay khác cực tính" cho mọi cặp tính từ, tạo thành một đồ thị có dấu/có trọng số (ví dụ các liên kết cùng cực tính màu xanh giữa *helpful–nice–fair–classy* và giữa *brutal–corrupt–irrational*; các liên kết ngược cực tính nét đứt màu đỏ giữa *helpful–brutal* và *fair–corrupt*) **(L4 S6)**.
4. **Phân hoạch đồ thị (phân cụm):** Chia đồ thị thành hai cụm (`+` và `-`), gán cực tính theo cụm nào khớp với hạt giống tích cực hay tiêu cực **(L4 S7)**.

```mermaid
flowchart LR
    S["Seed Adjectives (657+, 679-)"] --> E["Extract Conjoined Pairs (and / but)"]
    E --> C["Pairwise Classifier (Polarity Similarity Graph)"]
    C --> P["2-Way Graph Clustering (+ / - Clusters)"]
    P --> L["Induced Adjective Polarity Lexicon"]
```

Như thấy ở **(L4 S8–S9)**, từ điển quy nạp được nắm bắt nhiều tính từ tích cực thật (*bold, decisive, generous, good, honest, mature, patient, peaceful, proud, witty...*) và tiêu cực thật (*ambiguous, cynical, evasive, harmful, hypocritical, inefficient, irrational, selfish, tedious, wasteful...*), nhưng không tránh khỏi một số lỗi do corpus gây ra—như xếp *disturbing* và *strange* vào danh sách tích cực, và *cautious*, *outspoken*, *pleasant* vào danh sách tiêu cực **(L4 S9)**.

### 4.2 Turney (2002): từ điển cụm từ qua thông tin tương hỗ điểm

Trong khi Hatzivassiloglou & McKeown làm việc trên từng tính từ, Turney (2002) quy nạp cực tính cho **các cụm hai từ** trực tiếp từ bài đánh giá mà không cần bài đánh giá huấn luyện có nhãn **(L4 S10)**:

1. **Trích một từ điển cụm từ từ mỗi bài đánh giá** bằng các mẫu nhãn từ loại (POS).
2. **Học hướng ngữ nghĩa (cực tính) của từng cụm từ** qua đồng xuất hiện trên web với các từ neo `"excellent"` và `"poor"`.
3. **Chấm điểm một bài đánh giá** bằng cực tính trung bình của các cụm từ đã trích.

**Giai đoạn 1 — Các mẫu trích cụm hai từ (L4 S11):** Dùng một bộ gán nhãn từ loại Penn Treebank, trích các chuỗi hai từ `(First Word, Second Word)` thỏa một ràng buộc ngữ cảnh về từ thứ ba (từ thứ ba được kiểm tra nhưng không bị trích):

| Từ thứ nhất | Từ thứ hai | Từ thứ ba (không trích) |
| :--- | :--- | :--- |
| `JJ` | `NN` or `NNS` | anything |
| `RB`, `RBR`, `RBS` | `JJ` | not `NN` nor `NNS` |
| `JJ` | `JJ` | not `NN` or `NNS` |
| `NN` or `NNS` | `JJ` | not `NN` nor `NNS` |
| `RB`, `RBR`, or `RBS` | `VB`, `VBD`, `VBN`, `VBG` | anything |

*(Nhận xét: Ràng buộc "not `NN` or `NNS`" cho từ thứ ba ở các hàng 2–4 ngăn việc trích một cặp trạng từ+tính từ hay tính từ+tính từ chỉ đơn thuần bổ nghĩa cho một danh từ đứng sau, bảo đảm chính cụm từ là vị ngữ đánh giá.)*

**Giai đoạn 2 — Thông tin tương hỗ điểm (PMI) và công thức cực tính (L4 S12–S16):**
Thông tin tương hỗ giữa hai biến ngẫu nhiên rời rạc $X$ và $Y$ là **(L4 S13)**:

$$I(X, Y) = \sum_x \sum_y P(x, y) \log_2 \frac{P(x, y)}{P(x) P(y)}$$

**Thông tin tương hỗ điểm (Pointwise Mutual Information, PMI)** tính tỉ số log này cho một cặp sự kiện cụ thể $(x, y)$—đo hai từ đồng xuất hiện thường xuyên hơn bao nhiêu so với kỳ vọng nếu chúng độc lập **(L4 S13–S14)**:

$$\operatorname{PMI}(\text{word}_1, \text{word}_2) = \log_2 \frac{P(\text{word}_1, \text{word}_2)}{P(\text{word}_1) P(\text{word}_2)}$$

Turney (2002) ước lượng xác suất từ số kết quả (hit) của công cụ tìm kiếm AltaVista với toán tử `NEAR` **(L4 S15)**:

$$P(\text{word}) \approx \frac{\operatorname{hits}(\text{word})}{N}, \qquad P(\text{word}_1, \text{word}_2) \approx \frac{\operatorname{hits}(\text{word}_1 \text{ NEAR } \text{word}_2)}{N^2}$$

*(Lưu ý: Với cách viết trên slide, có $N$ ở mẫu số của xác suất một từ và $N^2$ ở mẫu số của xác suất đồng thời, các thừa số $N^2$ triệt tiêu trực tiếp, cho ra:)*

$$\operatorname{PMI}(\text{word}_1, \text{word}_2) = \log_2 \frac{\operatorname{hits}(\text{word}_1 \text{ NEAR } \text{word}_2)}{\operatorname{hits}(\text{word}_1)\,\operatorname{hits}(\text{word}_2)}$$

Định nghĩa cực tính của một cụm từ là hiệu giữa PMI của nó với `"excellent"` và PMI của nó với `"poor"`, các số hạng $\operatorname{hits}(\text{phrase})$ cũng triệt tiêu **(L4 S16)**:

$$\begin{aligned}
\operatorname{Polarity}(\text{phrase}) &= \operatorname{PMI}(\text{phrase}, \text{"excellent"}) - \operatorname{PMI}(\text{phrase}, \text{"poor"}) \\
&= \log_2 \frac{\operatorname{hits}(\text{phrase NEAR "excellent"})}{\operatorname{hits}(\text{phrase})\,\operatorname{hits}(\text{"excellent"})} - \log_2 \frac{\operatorname{hits}(\text{phrase NEAR "poor"})}{\operatorname{hits}(\text{phrase})\,\operatorname{hits}(\text{"poor"})} \\
&= \log_2 \left( \frac{\operatorname{hits}(\text{phrase NEAR "excellent"})\,\operatorname{hits}(\text{"poor"})}{\operatorname{hits}(\text{phrase NEAR "poor"})\,\operatorname{hits}(\text{"excellent"})} \right)
\end{aligned}$$

**Giai đoạn 3 — Phân loại và đánh giá bài review (L4 S17–S19):**
Trên các bài đánh giá ngân hàng từ Epinions, một bài "thumbs-up" chứa các cụm như *online service* (`JJ NN`, $+2.8$), *online experience* (`JJ NN`, $+2.3$), *direct deposit* (`JJ NN`, $+1.3$), *local branch* (`JJ NN`, $+0.42$) và *low fees* (`JJ NNS`, $+0.33$) cùng một vài cụm tiêu cực (*inconveniently located*, $-1.5$), cho cực tính trung bình dương **$+0.32$** **(L4 S17)**. Một bài "thumbs-down" chứa *virtual monopoly* ($-2.0$), *lesser evil* ($-2.3$), *other problems* ($-2.8$), *low funds* ($-6.8$) và *unethical practices* ($-8.5$), cho trung bình âm **$-1.2$** **(L4 S18)**. Trên 410 bài đánh giá Epinions (240 tích cực / 59%, 170 tiêu cực / 41%), thuật toán không giám sát của Turney đạt **độ chính xác 74%** so với baseline lớp đa số 59%, đồng thời học được cực tính cụm từ riêng của miền **(L4 S19)**.

### 4.3 Dùng từ đồng nghĩa và trái nghĩa trên WordNet

Chiến lược bán giám sát thứ ba (Kim & Hovy 2004; Hu & Liu 2004) lan truyền cực tính trên **WordNet**, một từ điển đồng nghĩa trực tuyến **(L4 S20)**:

1. Khởi tạo các tập hạt giống nhỏ **tích cực** (ví dụ *good*) và **tiêu cực** (ví dụ *terrible*).
2. Mở rộng **Tập tích cực** bằng các từ đồng nghĩa của từ tích cực (ví dụ *well*) và từ trái nghĩa của từ tiêu cực.
3. Mở rộng **Tập tiêu cực** bằng các từ đồng nghĩa của từ tiêu cực (ví dụ *awful*) và từ trái nghĩa của từ tích cực (ví dụ *evil*).
4. Lặp dọc theo các chuỗi đồng nghĩa/trái nghĩa và áp dụng bộ lọc để loại nhiễu do đa nghĩa **(L4 S20)**.

Qua cả ba phương pháp, nguyên lý chung là như nhau: bắt đầu từ một tập hạt giống nhỏ (*good*, *poor*) và lan truyền cực tính qua liên từ (`and`/`but`), đồng xuất hiện trong corpus/trên web (PMI), hoặc quan hệ trong từ điển đồng nghĩa (đồng nghĩa/trái nghĩa) **(L4 S21)**.

## 5. Các tác vụ cảm xúc khác và các trạng thái cảm xúc (L5)

### 5.1 Phân tích cảm xúc mức câu và theo khía cạnh

Cực tính mức văn bản thất bại khi một câu đánh giá nhiều đối tượng theo những cách khác nhau, như trong *"The food was great but the service was awful!"* **(L5 S2)**. **Phân tích cảm xúc theo khía cạnh (đối tượng/thuộc tính)** trích cả cảm xúc lẫn đối tượng cụ thể mà nó áp dụng. Hai phương pháp bổ trợ nhau được dùng để phát hiện khía cạnh **(L5 S3–S4)**:

1. **Cụm từ thường gặp + luật, không giám sát (Hu & Liu 2004; Blair-Goldensohn et al. 2008):** Tìm các cụm danh từ xuất hiện rất thường xuyên trong các bài đánh giá (ví dụ *fish tacos*) rồi lọc theo các luật cú pháp/vị trí, như xuất hiện ngay sau một từ cảm xúc (*"great fish tacos"*). Cách này tự động phát hiện các khía cạnh riêng của miền—như *buffet, pool, resort, beds* cho sòng bạc; *haircut, job, experience, kids* cho tiệm cắt tóc trẻ em; *food, wine, service, appetizer, lamb* cho nhà hàng Hy Lạp; và *selection, department, sales, shop, clothing* cho cửa hàng bách hóa **(L5 S3)**.
2. **Phân loại khía cạnh có giám sát (Blair-Goldensohn et al. 2008):** Khi các khía cạnh đã biết rõ từ trước (ví dụ *food, décor, service, value, NONE* cho nhà hàng/khách sạn) và có thể không được nêu tên tường minh trong câu, gán nhãn tay một corpus nhỏ các câu theo nhóm khía cạnh và huấn luyện một bộ phân loại có giám sát để gán mỗi câu vào khía cạnh của nó **(L5 S4)**.

Blair-Goldensohn et al. (2008) kết hợp các thành phần này thành một **bộ tóm tắt đánh giá dịch vụ địa phương** end-to-end **(L5 S5–S6)**:

```mermaid
flowchart LR
    R["Reviews"] --> TE["Text Extractor"]
    TE --> SP1["Sentences & Phrases"]
    SP1 --> SC["Sentiment Classifier (+ / - / neutral)"]
    SC --> SP2["Labeled Sentences & Phrases"]
    SP2 --> AE["Aspect Extractor"]
    AE --> SP3["Sentiment + Aspect Pairs"]
    SP3 --> AG["Aggregator"]
    AG --> FS["Final Aspect Summary"]
```

Bản tóm tắt thu được nhóm các trích đoạn tích cực và tiêu cực theo từng khía cạnh (ví dụ *Rooms (3/5 stars, 41 comments)*, *Service (3/5 stars, 31 comments)*, *Dining (3/5 stars, 18 comments)*) **(L5 S6)**.

### 5.2 Mất cân bằng lớp và thang nhiều sao có thứ bậc

Bộ phân loại baseline giả định các lớp cân bằng và nhãn nhị phân—hai giả định thường xuyên bị vi phạm trong thực tế **(L5 S7–S8)**:

- **Tần suất lớp mất cân bằng:** Các corpus đánh giá thật thường lệch nặng. Khi mất cân bằng, **độ chính xác (accuracy)** thô gây hiểu lầm, nên đánh giá cần dùng **điểm F** **(L5 S7)**. Vì mất cân bằng nặng cũng làm xấu ranh giới quyết định của bộ phân loại, hai cách khắc phục phổ biến là: (1) **lấy mẫu lại (resampling)** khi huấn luyện (ví dụ lấy mẫu dưới ngẫu nhiên lớp đa số), và (2) **học nhạy chi phí (cost-sensitive learning)** (ví dụ phạt SVM nặng hơn khi phân loại sai lớp hiếm) **(L5 S7)**.
- **Thang đánh giá nhiều mức (ví dụ 5 hoặc 7 sao):** Theo Pang và Lee (2005, *Seeing stars*), đánh giá nhiều sao có thể xử lý bằng cách (1) ánh xạ về nhị phân (ví dụ lấy ngưỡng ở $3.5$ sao hoặc chuẩn hóa z-score), hoặc (2) dự đoán trực tiếp trên thang bằng **hồi quy tuyến tính**, **hồi quy thứ bậc (ordinal regression)** hoặc các mô hình chuyên biệt như **gán nhãn theo độ đo (metric labeling)** **(L5 S8)**.

### 5.3 Ngoài cảm xúc: các trạng thái cảm xúc khác và phát hiện sự thân thiện

Quay lại phân loại của Scherer **(L5 S10)**, cùng một bộ máy đặc trưng từ vựng và âm học mở rộng được từ thái độ (cảm xúc) sang các trạng thái cảm xúc khác **(L5 S11)**:

- **Cảm xúc:** Phát hiện người gọi đang bực bội trong hệ thống hội thoại bằng giọng nói, hoặc học sinh bối rối/nản lòng so với tự tin trong hệ thống dạy học thông minh.
- **Tâm trạng:** Nhận diện người viết bị sang chấn hoặc trầm cảm trong blog hay bài luận.
- **Thái độ liên cá nhân:** Phát hiện sự tán tỉnh hay thân thiện trong các cuộc trò chuyện hẹn hò nhanh (speed-dating).
- **Nét tính cách:** Phát hiện người hướng ngoại và hướng nội để điều chỉnh hành vi của hệ thống hội thoại.

Một ví dụ cụ thể, Ranganath, Jurafsky và McFarland mô hình hóa **phát hiện sự thân thiện** trong hội thoại **(L5 S12)**. Người nói thân thiện có phong cách hội thoại hợp tác, đặc trưng bởi:

- Nhiều **tiếng cười** hơn
- Ít **từ cảm xúc tiêu cực** hơn
- Nhiều biểu hiện **đồng cảm** hơn (*"That's too bad"*, *"I'm sorry to hear that!"*)
- Nhiều **sự đồng tình** hơn (*"I think so too!"*)
- Ít **từ rào đón (hedges)** hơn (*kind of, sort of, a little*)

Cùng với các đặc trưng ngữ điệu/cao độ trong lời nói, những tín hiệu từ vựng này cho phép phân loại chính xác trên toàn bộ phổ ý nghĩa cảm xúc **(L5 S12)**.

## 6. Bổ sung — Minh họa Python chạy được

> [!note] Bổ sung — Gắn tiền tố phạm vi phủ định, MNB nhị phân hóa và chấm điểm PMI của Turney
> Script Python độc lập dưới đây chỉ dùng thư viện chuẩn của Python để kiểm tra:
> 1. **Gắn nhãn phạm vi phủ định (`NOT_`)** từ `(L2 S7)` và **Naïve Bayes đa thức nhị phân hóa (Boolean)** so với **Naïve Bayes đa thức thường** trên cả corpus đồ chơi chính xác của `(L2 S12)` lẫn một ví dụ đánh giá phim thu nhỏ có phủ định.
> 2. **Công thức cực tính cụm từ dựa trên PMI của Turney** từ `(L4 S16)` và phân loại theo cực tính trung bình ở mức văn bản.

```python
import math
import re
from collections import Counter, defaultdict

NEGATION_WORDS = {"not", "no", "never", "didn't", "don't", "wasn't", "isn't", "can't"}
PUNCTUATION = {",", ".", "!", "?", ";", ":"}


def tokenize_with_negation(text: str) -> list[str]:
    """Tokenize text and prepend NOT_ between negation cue and punctuation (L2 S7)."""
    raw_tokens = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[.,!?;:]", text)
    out = []
    negating = False
    for tok in raw_tokens:
        if tok in PUNCTUATION:
            negating = False
            continue
        low = tok.lower()
        if negating:
            out.append(f"NOT_{low}")
        else:
            out.append(low)
        if low in NEGATION_WORDS or low.endswith("n't"):
            negating = True
    return out


class MultinomialNBClassifier:
    """Multinomial Naive Bayes supporting normal counts or boolean (binarized) counts."""

    def __init__(self, boolean: bool = False, alpha: float = 1.0):
        self.boolean = boolean
        self.alpha = alpha
        self.priors: dict[str, float] = {}
        self.token_counts: dict[str, Counter] = defaultdict(Counter)
        self.total_tokens: dict[str, int] = defaultdict(int)
        self.vocab: set[str] = set()

    def _prepare(self, tokens: list[str]) -> list[str]:
        if not self.boolean:
            return tokens
        # Retain first occurrence of each word type while preserving deterministic order.
        return list(dict.fromkeys(tokens))

    def fit(self, docs: list[tuple[list[str], str]]) -> None:
        class_doc_counts: Counter = Counter()
        for tokens, label in docs:
            class_doc_counts[label] += 1
            prepared = self._prepare(tokens)
            for w in prepared:
                self.token_counts[label][w] += 1
                self.total_tokens[label] += 1
                self.vocab.add(w)
        n_docs = len(docs)
        for label, count in class_doc_counts.items():
            self.priors[label] = count / n_docs

    def log_posteriors(self, tokens: list[str]) -> dict[str, float]:
        prepared = self._prepare(tokens)
        v_size = len(self.vocab)
        scores = {}
        for label, prior in self.priors.items():
            score = math.log(prior)
            denom = self.total_tokens[label] + self.alpha * v_size
            for w in prepared:
                if w not in self.vocab:
                    continue
                score += math.log((self.token_counts[label][w] + self.alpha) / denom)
            scores[label] = score
        return scores

    def predict(self, tokens: list[str]) -> str:
        scores = self.log_posteriors(tokens)
        return max(scores, key=scores.get)


# 1. Verify negation-scope tagging (L2 S7)
sample = "didn't like this movie , but I"
print("Negation:", " ".join(tokenize_with_negation(sample)))

# 2. Verify Normal vs. Boolean MNB on Slide L2 S12
toy_train = [
    ("Chinese Beijing Chinese".split(), "c"),
    ("Chinese Chinese Shanghai".split(), "c"),
    ("Chinese Macao".split(), "c"),
    ("Tokyo Japan Chinese".split(), "j"),
]
toy_test = "Chinese Chinese Chinese Tokyo Japan".split()

normal_nb = MultinomialNBClassifier(boolean=False, alpha=1.0)
normal_nb.fit(toy_train)
bool_nb = MultinomialNBClassifier(boolean=True, alpha=1.0)
bool_nb.fit(toy_train)

print(f"L2S12 Normal={normal_nb.predict(toy_test)} Boolean={bool_nb.predict(toy_test)}")

# 3. Boolean MNB with negation tagging on miniature sentiment reviews
sent_train = [
    (tokenize_with_negation("I really like this great movie."), "pos"),
    (tokenize_with_negation("Fantastic plot and great acting."), "pos"),
    (tokenize_with_negation("I didn't like this movie, boring."), "neg"),
    (tokenize_with_negation("Not a good film, terrible ending."), "neg"),
]
sent_nb = MultinomialNBClassifier(boolean=True, alpha=1.0)
sent_nb.fit(sent_train)
query = tokenize_with_negation("I didn't like this fantastic plot, boring.")
print("NegatedReviewPred:", sent_nb.predict(query))


# 4. Turney PMI polarity formula (L4 S16)
def turney_polarity(hits_near_exc: float, hits_near_poor: float, hits_exc: float, hits_poor: float) -> float:
    return math.log2((hits_near_exc * hits_poor) / (hits_near_poor * hits_exc))


hits_excellent = 1_000_000
hits_poor = 400_000
phrases = {
    "online service": turney_polarity(7_000, 400, hits_excellent, hits_poor),
    "direct deposit": turney_polarity(2_500, 400, hits_excellent, hits_poor),
    "inconveniently located": turney_polarity(180, 200, hits_excellent, hits_poor),
}
avg_pol = sum(phrases.values()) / len(phrases)
print(
    f"Turney: online_service={phrases['online service']:.2f} "
    f"inconvenient={phrases['inconveniently located']:.2f} avg={avg_pol:.2f}"
)
# Negation: didn't NOT_like NOT_this NOT_movie but i
# L2S12 Normal=c Boolean=j
# NegatedReviewPred: neg
# Turney: online_service=2.81 inconvenient=-1.47 avg=0.89
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Multinomial NB nhị phân hóa (Boolean) và Multivariate Bernoulli NB (MBNB):** MNB nhị phân hóa cắt số đếm từ ở mức 1 *bên trong* mô hình khả năng của Multinomial NB (chỉ tính trên các từ có mặt trong văn bản), còn MBNB mô hình hóa mỗi từ trong từ vựng như một biến Bernoulli nhị phân, nhân cả *sự vắng mặt* $(1 - P(w_k \mid c))$ vào khả năng. MBNB hoạt động kém trong phân loại cảm xúc, còn MNB nhị phân hóa tốt hơn MNB chuẩn dựa trên số đếm **(L2 S13)**.
- **Chỉ tính từ và mọi từ:** Trực giác gợi ý chỉ dùng tính từ cho phân loại cảm xúc, nhưng Pang et al. (2002) thấy rằng dùng **mọi từ** cho kết quả tốt hơn trên đánh giá phim vì động từ, danh từ và trạng từ cũng mang cảm xúc mạnh **(L2 S6)**.
- **Số đếm thô trong corpus và khả năng co giãn:** Số đếm thô cao của một từ trong một lớp điểm (như *bad* xuất hiện 51,778 lần trong các bài IMDb 10 sao) có thể phản ánh kích thước lớp chứ không phải cực tính; chia khả năng theo lớp $P(w \mid c)$ cho xác suất từ tổng thể $P(w)$ hiệu chỉnh cả kích thước lớp lẫn tần suất tổng của từ **(L3 S8)**.
- **Từ điển xây tay và tự động:** Các từ điển tuyển chọn thủ công (MPQA, Opinion Lexicon, General Inquirer, LIWC) khá đồng thuận (bất đồng $0.5\%$–$3\%$), còn SentiWordNet sinh tự động bất đồng ở $23\%$–$27\%$ các từ chung **(L3 S7)**. Hơn nữa, từ điển tĩnh thường thiếu các cụm từ riêng của miền (ví dụ *direct deposit*), là động lực cho học từ điển bán giám sát **(L4 S19, S21)**.
- **Độ chính xác và điểm F khi mất cân bằng lớp:** Đánh giá baseline trên bộ dữ liệu cân bằng dùng độ chính xác, nhưng các bộ dữ liệu cảm xúc thực tế thường mất cân bằng nặng, khiến độ chính xác gây hiểu lầm và đòi hỏi dùng điểm F cùng lấy mẫu lại hoặc học nhạy chi phí **(L5 S7)**.

## Tóm tắt

- Phân tích cảm xúc phát hiện **thái độ** (người nắm giữ, đối tượng/khía cạnh, cực tính/loại, văn bản) trong phân loại rộng hơn của Scherer về các trạng thái cảm xúc **(L1 S11–S15)**.
- Quy trình có giám sát baseline kết hợp tách từ có ý thức về cảm xúc (giữ từ VIẾT HOA và biểu tượng cảm xúc), gắn tiền tố `NOT_` cho phạm vi phủ định, và **Naïve Bayes đa thức nhị phân hóa**, được đánh giá bằng kiểm định chéo 10 phần; MaxEnt và SVM thường cải thiện so với NB, nhưng sự tinh tế và kỳ vọng bị phá vỡ vẫn khó **(L2 S4–S17)**.
- Các từ điển chuẩn (General Inquirer, LIWC, MPQA, Bing Liu, SentiWordNet) khác nhau về độ phủ, chú thích cường độ/nghĩa và mức đồng thuận; phân tích corpus cho thấy khả năng co giãn $P(w \mid c)/P(w)$ tách được từ cực tính mạnh và yếu, và xác nhận tỉ lệ phủ định cao hơn trong các bài đánh giá tiêu cực **(L3 S2–S11)**.
- Quy nạp từ điển bán giám sát bắt đầu từ hạt giống và mở rộng qua đồ thị liên từ giữa các tính từ (`and`/`but`, Hatzivassiloglou & McKeown 1997), các mẫu từ loại hai từ chấm điểm bằng PMI trên web (`excellent` so với `poor`, Turney 2002), hoặc các chuỗi đồng nghĩa/trái nghĩa trên WordNet **(L4 S2–S21)**.
- Ngoài cực tính nhị phân mức văn bản, các hệ thống thực tế trích **cảm xúc mức khía cạnh** (Blair-Goldensohn et al. 2008), hiệu chỉnh cho mất cân bằng lớp và thang nhiều sao có thứ bậc, và tổng quát hóa sang cảm xúc, tâm trạng, tính cách và thái độ hội thoại như sự thân thiện **(L5 S2–S12)**.

## Câu hỏi ôn tập

1. Vì sao Naïve Bayes đa thức nhị phân hóa (Boolean) tốt hơn Naïve Bayes đa thức dùng toàn bộ số đếm trong phân loại cảm xúc, và nó khác Naïve Bayes Bernoulli đa biến thế nào?
2. Lần theo điều xảy ra với cụm `"didn't like this movie , but I"` theo heuristic phủ định của Das & Chen / Pang et al., và giải thích một hạn chế của heuristic này.
3. Vì sao Christopher Potts (2011) chia $P(w \mid c)$ cho $P(w)$ khi vẽ cực tính của từ trên IMDb, và đường cong của `POS good` khác `amazing` thế nào trên thang 1 đến 10 sao?
4. Trong thuật toán của Turney (2002), suy ra cách $\operatorname{Polarity}(\text{phrase}) = \operatorname{PMI}(\text{phrase}, \text{"excellent"}) - \operatorname{PMI}(\text{phrase}, \text{"poor"})$ rút gọn thành một tỉ số $\log_2$ duy nhất của các số hit. Vì sao $\operatorname{hits}(\text{phrase})$ và $N$ triệt tiêu?
5. So sánh hai cách phát hiện khía cạnh ở Bài 5 (cụm từ thường gặp + luật so với phân loại câu có giám sát) và giải thích khi nào nên ưu tiên mỗi cách.

> [!question]- Đáp án ngắn
> 1. Trong phân tích cảm xúc, việc một từ đánh giá như *fantastic* có xuất hiện hay không mang nhiều thông tin hơn nhiều so với việc nó lặp lại bao nhiêu lần; cắt số đếm trong mỗi văn bản ở mức 1 ngăn các từ lặp lại chi phối tích khả năng. Khác với Multivariate Bernoulli NB, MNB nhị phân hóa **không** nhân các thừa số $(1 - P(w \mid c))$ cho các từ vắng mặt trong từ vựng; nó chỉ chấm điểm các từ có mặt trong văn bản kiểm thử **(L2 S9–S13)**.
> 2. Mọi token nằm giữa `didn't` và dấu phẩy `,` được thêm tiền tố `NOT_`, cho ra `didn't NOT_like NOT_this NOT_movie but I` (dừng ở dấu câu nên `but I` không bị ảnh hưởng). Một hạn chế là nó nhân đôi từ vựng và chỉ dựa vào ranh giới dấu câu thay vì phạm vi cú pháp (ví dụ thất bại khi mệnh đề không có dấu câu hoặc khi từ phủ định nằm trong một cấu trúc mỉa mai/tu từ) **(L2 S7)**.
> 3. Số đếm thô trộn lẫn cực tính của từ với tổng số token trong mỗi nhóm số sao, và khả năng chưa co giãn $P(w \mid c)$ không thể so sánh giữa từ thường gặp và từ hiếm. Chia cho $P(w)$ cho ra khả năng co giãn $P(w \mid c) / P(w)$. Trên IMDb, `amazing` tăng vọt về phía 9–10 sao, còn `POS good` chỉ đạt đỉnh vừa phải quanh 6–7 sao vì các bài 10 sao cực đoan ưa dùng những từ so sánh nhất mạnh hơn **(L3 S8–S9)**.
> 4. Thay $\operatorname{PMI}(w_1, w_2) = \log_2 \frac{\operatorname{hits}(w_1 \text{ NEAR } w_2)}{\operatorname{hits}(w_1)\operatorname{hits}(w_2)}$ (sau khi $N^2$ triệt tiêu giữa tử và mẫu) vào $\operatorname{PMI}(p, \text{"excellent"}) - \operatorname{PMI}(p, \text{"poor"})$ biến phép trừ thành phép chia bên trong $\log_2$, triệt tiêu $\operatorname{hits}(p)$ và còn lại $\log_2 \frac{\operatorname{hits}(p \text{ NEAR "excellent"})\operatorname{hits}(\text{"poor"})}{\operatorname{hits}(p \text{ NEAR "poor"})\operatorname{hits}(\text{"excellent"})}$ **(L4 S15–S16)**.
> 5. Cụm từ thường gặp + luật cú pháp (ví dụ cụm danh từ xuất hiện ngay sau một từ cảm xúc, như *"great fish tacos"*) tự động phát hiện các khía cạnh riêng của miền mà không cần dữ liệu huấn luyện gán nhãn khía cạnh, nhưng bỏ sót các lần nhắc ngầm khi tên khía cạnh không xuất hiện trong câu. Bộ phân loại khía cạnh có giám sát xử lý được các hệ khía cạnh cố định, đã hiểu rõ (ví dụ *food, décor, service, value, NONE* cho nhà hàng) ngay cả khi danh từ chỉ khía cạnh bị lược bỏ, với cái giá là phải gán nhãn tay các câu huấn luyện **(L5 S3–S4)**.

## Tài liệu tham khảo

- Dan Jurafsky, slide và transcript Coursera NLP Tuần 3.2 của Stanford: `slides 03-02-What Is Sentiment (local teaching source)`, `slides 03-02-baseline SA (local teaching source)`, `slides 03-02-Sentiment Lexicons (local teaching source)`, `slides 03-02-Learning SALexicons (local teaching source)`, `slides 03-02-Other Sentiment Tasks (local teaching source)` (tài liệu riêng của môn học, không công bố).
- Pang, B., Lee, L., & Vaithyanathan, S. (2002). *Thumbs up? Sentiment Classification using Machine Learning Techniques*. EMNLP-2002, 79–86.
- Pang, B., & Lee, L. (2005). *Seeing stars: Exploiting class relationships for sentiment categorization with respect to rating scales*. ACL-2005, 115–124.
- Potts, C. (2011). *On the negativity of negation*. SALT 20, 636–659.
- Hatzivassiloglou, V., & McKeown, K. R. (1997). *Predicting the Semantic Orientation of Adjectives*. ACL-1997, 174–181.
- Turney, P. (2002). *Thumbs Up or Thumbs Down? Semantic Orientation Applied to Unsupervised Classification of Reviews*. ACL-2002.
- Blair-Goldensohn, S., Hannan, K., McDonald, R., Neylon, T., Reis, G., & Reynar, J. (2008). *Building a Sentiment Summarizer for Local Service Reviews*. WWW Workshop.
- O'Connor, B., Balasubramanyan, R., Routledge, B. R., & Smith, N. A. (2010). *From Tweets to Polls: Linking Text Sentiment to Public Opinion Time Series*. ICWSM-2010; Bollen, J., Mao, H., & Zeng, X. (2011). *Twitter mood predicts the stock market*. Journal of Computational Science, 2(1), 1–8.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
