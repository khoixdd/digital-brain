---
title: Bài 4 — Đánh giá hệ thống truy xuất thông tin (Evaluation of IR Systems)
note_id: information-retrieval-evaluation-of-ir-systems
lang: vi
type: article
order: 40
sources:
  - w4-Evaluation (local teaching source) (slides 1–38)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 8
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: c06eca73858d
tags:
  - information-retrieval
  - evaluation
  - ir-metrics
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w4-Evaluation (local teaching source)` (slide 1–38; nguồn slide từ C. Manning và P. Nayak, Stanford CS276, và Prasad L10Evaluation). **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu, đối chiếu giáo trình và code được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh đề cương.** Buổi học S08 ("Evaluation of IR Systems", suy luận từ tiêu đề bộ slide; đề cương §5), tiếp nối [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Hai công cụ tìm kiếm trả về hai danh sách khác nhau cho cùng một truy vấn. Cái nào tốt hơn, và tốt hơn bao nhiêu? Nếu không đo được, mọi lựa chọn thiết kế trong môn này (có dùng TF-IDF không, bộ từ vựng thị giác lớn hơn không) chỉ là đoán. Bài này định nghĩa các phép đo chuẩn. **Precision** và **recall** đánh giá một tập kết quả; **đường precision–recall**, **P@k**, **R-precision**, **AP** và **MAP** đánh giá một danh sách đã xếp hạng; **DCG** và **NDCG** xử lý các mức liên quan như "rất tốt / tốt / tạm". Hãy chuẩn bị tính chúng bằng tay: phần lớn chỉ là những tổng ngắn trên một danh sách xếp hạng.

Khi một hệ thống truy xuất thông tin (Information Retrieval — IR) đã có thể lập chỉ mục tài liệu và xếp hạng kết quả bằng mô hình Boolean, không gian vector hay đặc trưng thị giác, ta cần các phương pháp chuẩn xác để đo lường **mức độ tốt** của một bảng xếp hạng và **thiết kế hệ thống nào hoạt động hiệu quả nhất**. Bài giảng này trình bày: bản chất của tính liên quan (relevance) và bộ dữ liệu chuẩn vàng (gold-standard test collections); các độ đo trên tập hợp (precision và recall); đánh giá danh sách xếp hạng qua đường cong Precision–Recall, 11-point interpolated average precision, R-Precision, F-measure và Mean Average Precision (MAP); đánh giá liên quan đa mức (graded relevance) qua Cumulative Gain (CG), Discounted Cumulative Gain (DCG) và Normalized DCG (NDCG); cùng thực tế đánh giá tại các công cụ tìm kiếm lớn, bao gồm tín hiệu clickthrough và marginal relevance.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao đánh giá hệ thống IR lại khó và phân biệt giữa **nhu cầu thông tin (information need)** với **truy vấn (query)**;
- tính **precision**, **recall**, **$F$-measure** (và $E$ có tham số) và **R-Precision** từ ma trận nhầm lẫn hoặc danh sách xếp hạng;
- dựng đường cong **Precision–Recall** thô và **nội suy (interpolated)**, và tính **11-point interpolated average precision**;
- tính **Average Precision (AP)** và **Mean Average Precision (MAP)** trên nhiều truy vấn, kể cả trường hợp có tài liệu liên quan không được truy xuất;
- tính **CG**, **DCG**, **IDCG** và **NDCG** cho đánh giá liên quan đa mức (không nhị phân);
- mô tả các thành phần của một quy trình đánh giá tự động và phân biệt relevance với **marginal relevance** (tính đa dạng và tính mới).

**Lộ trình.**

1. Vì sao cần đánh giá và vì sao khó đánh giá độ liên quan (§1).
2. Precision, recall và sự đánh đổi giữa chúng (§2).
3. Danh sách xếp hạng: các điểm precision–recall, đường răng cưa, nội suy, P@k, precision trung bình 11 điểm (§3).
4. Các chỉ số một con số: R-precision, F-measure, AP và MAP (§4).
5. Độ liên quan nhiều mức: CG, DCG và NDCG (§5).
6. Quy trình đánh giá, tìm kiếm web và tính đa dạng (§6).
7. Code Python tính mọi chỉ số (§7, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] (precision, recall, truy xuất có xếp hạng). Bạn cần phân số, trung bình và $\log_2$.

## 1. Vì sao phải đánh giá hệ thống IR và điều gì khiến việc xác định relevance trở nên khó

### 1.1 Động lực: so sánh các mô hình và thành phần

Việc đánh giá giúp trả lời mô hình, thuật toán hay hệ thống truy xuất nào tốt nhất, và lựa chọn nào tối ưu cho từng thành phần trong hệ thống (S2):

- **Hàm xếp hạng (Ranking function):** tích vô hướng (dot-product), độ tương tự cosine và các quy tắc tính điểm liên quan;
- **Chọn lọc từ khóa (Term selection):** loại bỏ stopword, stemming và các bước chuẩn hóa;
- **Đánh trọng số từ khóa (Term weighting):** TF, TF-IDF và các biến thể.

Từ góc nhìn người dùng, việc đánh giá còn đặt câu hỏi: *người dùng phải duyệt xuống bao xa trong danh sách xếp hạng để tìm thấy một số hoặc toàn bộ tài liệu liên quan?* (S2).

### 1.2 Vì sao phán đoán tính liên quan lại khó

**Hiệu quả (effectiveness)** của hệ thống gắn liền với **tính liên quan (relevancy)** của các mục được truy xuất, điều này kéo theo những thách thức đo lường căn bản (S3–S4):

- Relevancy thường mang tính **liên tục** hơn là nhị phân thuần túy, và ngay cả khi ép về nhị phân, việc phán đoán vẫn rất khó khăn (S3).
- Dưới góc độ con người, relevancy có tính chất (S4):
  - **Chủ quan (Subjective):** phụ thuộc vào phán đoán của từng người dùng cụ thể;
  - **Theo tình huống (Situational):** gắn với nhu cầu hiện tại của người dùng;
  - **Nhận thức (Cognitive):** phụ thuộc vào cảm nhận và hành vi con người;
  - **Động (Dynamic):** thay đổi theo thời gian.

### 1.3 Kho ngữ liệu gán nhãn thủ công (Gold Standard) và nhu cầu thông tin so với truy vấn

Để thực hiện các thí nghiệm có thể lặp lại, IR sử dụng **kho ngữ liệu được con người gán nhãn (gold standard)** xây dựng bằng cách (S5):

1. bắt đầu với một kho tài liệu (corpus);
2. thu thập một tập hợp các truy vấn cho kho tài liệu đó;
3. nhờ một hoặc nhiều chuyên gia con người gán nhãn vét cạn các tài liệu liên quan cho từng truy vấn.

Cách làm này thường giả định **phán đoán liên quan nhị phân** và đòi hỏi **công sức con người rất lớn** đối với các kho tài liệu và tập truy vấn kích thước lớn (S5).

Điểm then chốt là **tính liên quan được đánh giá theo nhu cầu thông tin (information need), *không* phải theo truy vấn (query)** (S6):

- **Information need** được diễn đạt thành một **query**.
- Ví dụ (S6):
  - *Information need:* "I'm looking for information on whether drinking red wine is more effective at reducing heart attack risks than white wine." (Tôi muốn tìm thông tin xem uống rượu vang đỏ có hiệu quả hơn rượu vang trắng trong việc giảm nguy cơ đau tim hay không.)
  - *Query:* `wine red white heart attack effective`
- Người đánh giá phải xét xem tài liệu có **đáp ứng nhu cầu thông tin gốc hay không**, chứ không phải chỉ xem tài liệu có chứa các từ trong truy vấn hay không (S6).

> [!note] Bổ sung (Supplementary) — Nhu cầu thông tin so với khớp từ khóa
> Một tài liệu lặp lại các từ `wine`, `red`, `white`, `heart`, `attack`, `effective` trong ngữ cảnh không liên quan (ví dụ một bài đánh giá nhà hàng nói về "đau tim vì giá rượu vang đỏ và trắng") khớp hết từ khóa truy vấn nhưng vẫn không đáp ứng nhu cầu thông tin. Ngược lại, một bài tóm tắt y khoa so sánh *Cabernet* và *Chardonnay* đối với *nhồi máu cơ tim (myocardial infarction)* lại thỏa mãn nhu cầu thông tin dù không chứa nguyên văn các từ trong query. Đánh giá theo nhu cầu thông tin giúp các độ đo không thưởng cho sự trùng khớp từ khóa bề mặt (Manning et al., Chương 8, §8.1).

## 2. Precision, Recall và sự đánh đổi khi truy xuất

### 2.1 Ma trận nhầm lẫn và định nghĩa

Xét toàn bộ kho tài liệu được chia thành nhóm **relevant (liên quan)** và **irrelevant (không liên quan)**, còn kết quả hệ thống chia thành **retrieved (được truy xuất)** và **not retrieved (không được truy xuất)**, ta có bốn tập con rời nhau (S7):

| | Được truy xuất (Retrieved) | Không được truy xuất (Not retrieved) |
| --- | --- | --- |
| **Không liên quan (Irrelevant)** | Retrieved & irrelevant (dương tính giả — false positives) | Not retrieved & irrelevant (âm tính đúng — true negatives) |
| **Liên quan (Relevant)** | Retrieved & relevant (dương tính đúng — true positives) | Not retrieved but relevant (âm tính giả — false negatives) |

Từ bảng phân phối chéo này, hai độ đo cốt lõi dựa trên tập hợp được định nghĩa là (S7):

$$
\text{recall} = \frac{\text{Number of relevant documents retrieved}}{\text{Total number of relevant documents}}
$$

$$
\text{precision} = \frac{\text{Number of relevant documents retrieved}}{\text{Total number of documents retrieved}}
$$

Một cách trực quan (S8):

- **Precision (Độ chính xác)** đo khả năng truy xuất **các tài liệu ở thứ hạng đầu mà phần lớn đều liên quan** (tỷ lệ tài liệu liên quan trong số các tài liệu được truy xuất).
- **Recall (Độ phủ / Độ hồi tưởng)** đo khả năng tìm kiếm **toàn bộ các mục liên quan trong kho tài liệu** (tỷ lệ tài liệu liên quan được tìm thấy trên tổng số tài liệu liên quan thực có).

> [!note] Bổ sung (Supplementary) — Vì sao IR tránh dùng Accuracy thuần túy
> Slide 37 nhắc đến "Precision/Accuracy, Recall" trong danh mục kiến thức cần nắm. Trong phân loại thông thường, $\text{Accuracy} = (TP + TN) / (TP + FP + FN + TN)$. Ở các kho tài liệu IR, phần lớn tài liệu đều không liên quan ($TN$ chiếm áp đảo): nếu kho có $1{,}000{,}000$ tài liệu và chỉ $50$ tài liệu liên quan, một hệ thống tầm thường **không trả về gì cả** vẫn đạt $99.995\%$ accuracy dù recall bằng $0$! Precision và recall tập trung vào tập liên quan và tập được truy xuất nên $TN$ không thể che lấp sự thất bại của việc tìm kiếm (Manning et al., Chương 8, §8.3).

### 2.2 Vì sao khó đo Recall trong thực tế

Việc tính recall đòi hỏi biết **tổng số mục liên quan** trong toàn bộ kho dữ liệu, điều thường không có sẵn ở các kho lớn (S9). Hai cách xử lý phổ biến được dùng (S9):

- **Lấy mẫu (Sampling):** lấy mẫu trên toàn bộ cơ sở dữ liệu và thực hiện đánh giá liên quan trên các mẫu đó.
- **Gộp kết quả (Pooling):** chạy nhiều thuật toán truy xuất khác nhau trên cùng cơ sở dữ liệu cho cùng một truy vấn, rồi lấy hợp của các tài liệu liên quan tìm được làm tập tổng số tài liệu liên quan.

> [!tip] Bổ sung (Supplementary) — Kỹ thuật Pooling trong TREC
> Ở các bộ chuẩn lớn như TREC, người gán nhãn chỉ chấm điểm hợp của top-$k$ tài liệu (ví dụ top 100) do tất cả các hệ thống tham gia trả về. Các tài liệu ngoài vùng gộp (pool) được coi là không liên quan. Cách này giúp việc so sánh tương đối giữa các hệ thống trở nên khả thi mà không cần gán nhãn hàng triệu tài liệu, dù giá trị recall khi đó là xấp xỉ so với tập pool.

### 2.3 Sự đánh đổi giữa Precision và Recall

Luôn tồn tại sự giằng co căn bản giữa precision và recall (S10–S11):

- Bạn có thể đạt **recall cao** (100%) đơn giản bằng cách truy xuất **toàn bộ** tài liệu cho mọi truy vấn, nhưng cái giá phải trả là **precision rất thấp** (S10).
- **Recall là một hàm không giảm** theo số lượng tài liệu được truy xuất (S10).
- Ở một hệ thống tốt, **precision có xu hướng giảm** khi số tài liệu truy xuất tăng hoặc khi recall tăng — *đây không phải là định lý toán học, mà là kết quả được xác nhận mạnh mẽ qua thực nghiệm* (S10).

Trên đồ thị Precision theo Recall (S11):

- **Góc trên bên trái** (precision cao, recall thấp): trả về các tài liệu liên quan, nhưng bỏ sót nhiều tài liệu hữu ích khác.
- **Góc dưới bên phải** (precision thấp, recall cao): trả về hầu hết tài liệu liên quan, nhưng lẫn rất nhiều rác.
- **Góc trên bên phải** $(1, 1)$: **điểm lý tưởng** (đồng thời đạt precision và recall cao).

> [!question]- Tự kiểm tra — precision và recall
> - Vì sao hệ thống IR không báo cáo độ chính xác (accuracy) thông thường? *Gần như mọi tài liệu đều không liên quan, nên không trả về gì cũng đạt hơn 99,9% accuracy dù chẳng tìm được gì hữu ích (§2.1).*
> - Vì sao khó đo recall trên web? *Không ai biết hết các tài liệu liên quan; recall được ước lượng bằng lấy mẫu hoặc bằng **gộp (pooling)** các kết quả đầu của nhiều hệ thống (S9).*

## 3. Đánh giá kết quả xếp hạng và đường cong Precision–Recall

### 3.1 Tính các điểm Recall/Precision từ danh sách xếp hạng

Đánh giá tập không xếp hạng cố định một tập kết quả duy nhất, trong khi một **hệ thống truy xuất có xếp hạng** có thể cắt ngưỡng tại bất kỳ vị trí $n$ nào (S12, S15). Thay đổi ngưỡng cắt sẽ tạo ra các tập tài liệu truy xuất khác nhau và do đó sinh ra một dãy các cặp $(R, P)$ (S12):

1. Tạo danh sách kết quả xếp hạng cho một truy vấn cho trước.
2. Đánh dấu mỗi tài liệu trong danh sách là liên quan dựa trên chuẩn vàng.
3. Tính một cặp recall/precision tại **mỗi vị trí trong danh sách xếp hạng có chứa một tài liệu liên quan** (S12).

**Ví dụ 1** (S13) — Giả sử tổng số tài liệu liên quan $= 6$. Hệ thống trả về danh sách xếp hạng gồm 14 tài liệu, tìm được 5 trên 6 tài liệu liên quan (bỏ sót một tài liệu nên không bao giờ đạt 100% recall):

| $n$ | Doc # | Liên quan | Recall ($R$) | Precision ($P$) |
| --- | --- | --- | --- | --- |
| 1 | 588 | x | $1/6 = 0.167$ | $1/1 = 1.000$ |
| 2 | 589 | x | $2/6 = 0.333$ | $2/2 = 1.000$ |
| 3 | 576 | | — | — |
| 4 | 590 | x | $3/6 = 0.500$ | $3/4 = 0.750$ |
| 5 | 986 | | — | — |
| 6 | 592 | x | $4/6 = 0.667$ | $4/6 = 0.667$ |
| 7 | 984 | | — | — |
| 8 | 988 | | — | — |
| 9 | 578 | | — | — |
| 10 | 985 | | — | — |
| 11 | 103 | | — | — |
| 12 | 591 | | — | — |
| 13 | 772 | x | $5/6 = 0.833$ | $5/13 \approx 0.38$ |
| 14 | 990 | | — | — |

**Ví dụ 2** (S14) — Giả sử tổng số tài liệu liên quan $= 6$. Bảng xếp hạng này truy xuất đủ cả 6 tài liệu liên quan tại hạng 14, đạt $100\%$ recall:

| $n$ | Doc # | Liên quan | Recall ($R$) | Precision ($P$) |
| --- | --- | --- | --- | --- |
| 1 | 588 | x | $1/6 = 0.167$ | $1/1 = 1.000$ |
| 2 | 576 | | — | — |
| 3 | 589 | x | $2/6 = 0.333$ | $2/3 = 0.667$ |
| 4 | 342 | | — | — |
| 5 | 590 | x | $3/6 = 0.500$ | $3/5 = 0.600$ |
| 6 | 717 | | — | — |
| 7 | 984 | | — | — |
| 8 | 772 | x | $4/6 = 0.667$ | $4/8 = 0.500$ |
| 9 | 321 | x | $5/6 = 0.833$ | $5/9 = 0.556$ |
| 10 | 498 | | — | — |
| 11 | 113 | | — | — |
| 12 | 628 | | — | — |
| 13 | 772 | | — | — |
| 14 | 592 | x | $6/6 = 1.000$ | $6/14 = 0.429$ |

> [!note] Bổ sung (Supplementary) — Ghi chú về bảng Ví dụ 2 (S14)
> Trong bảng trên slide 14, mã tài liệu `772` xuất hiện hai lần: ở hạng 8 (đánh dấu liên quan `x`) và hạng 13 (không đánh dấu `x`). Khi tái lập các giá trị $(R, P)$ của slide, ta bám theo các cờ liên quan nhị phân tại từng hạng. Để ý thêm rằng precision nhảy *tăng* từ $0.500$ ở hạng 8 lên $0.556$ ở hạng 9 vì có hai tài liệu liên quan (`772` và `321`) xuất hiện liên tiếp.

### 3.2 Đường cong răng cưa và Precision nội suy

Khi vẽ precision theo recall qua các thứ hạng liên tiếp, đường cong có **hình răng cưa (saw-tooth shape)** đặc trưng (S16).

> [!note] Bổ sung (Supplementary) — Vì sao đường cong Precision–Recall có hình răng cưa?
> Slide 16 đặt câu hỏi "saw-tooth shape — WHY?". Khi đi xuống danh sách xếp hạng:
> - Mỗi tài liệu **không liên quan** giữ nguyên recall nhưng tăng mẫu số của precision thêm $1$, làm precision tụt xuống.
> - Mỗi tài liệu **liên quan** làm recall tăng thêm $1/R$ và tăng *cả* tử số lẫn mẫu số của precision thêm $1$, kéo precision tăng lên (vì $(a+1)/(b+1) > a/b$ khi $a < b$), tạo thành một **răng cưa** hướng lên.

Để loại bỏ các đoạn giật lên xuống ("răng cưa") và biến đường cong thành đơn điệu không tăng, ta tính **precision nội suy (interpolated precision)** (S17). Precision nội suy tại mức recall $r$ được định nghĩa là giá trị precision cao nhất tìm thấy tại bất kỳ mức recall $r' \ge r$ nào:

$$
P_{\text{interp}}(r) = \max_{r' \ge r} P(r')
$$

(Trên slide 17 được ký hiệu là $P(r) = \max_{r' \ge r} P(r')$.) Về mặt hình học, phép toán này thay thế mọi đoạn trũng trước một đỉnh cao hơn ở phía sau bằng một đường nằm ngang kéo từ đỉnh đó sang trái, tạo ra đường bao bậc thang màu đỏ phủ lên đường răng cưa màu xanh trên slide 16 (S16–S17).

### 3.3 Precision@k, 11-point interpolated average precision và so sánh hệ thống

Đồ thị trực quan rất hữu ích, nhưng người đánh giá thường muốn có **các độ đo tóm tắt (summary measures)** bằng một con số (S18):

- **Precision tại ngưỡng truy xuất cố định (Precision-at-$k$, $P@k$):** precision của top $k$ kết quả đầu tiên (S18).
  - *Ưu điểm:* phù hợp với đa số tìm kiếm Web, nơi người dùng chỉ cần kết quả tốt ở một hoặc hai trang đầu tiên.
  - *Nhược điểm:* **lấy trung bình rất tệ** qua nhiều truy vấn (vì $P@k$ tối đa phụ thuộc vào số lượng tài liệu liên quan thực tế của từng truy vấn) và phụ thuộc vào một **tham số $k$ tùy ý** (S18).
- **11-point interpolated average precision:** độ đo chuẩn trong các kỳ thi TREC thời kỳ đầu (S18).
  - Lấy **precision nội suy** tại 11 mức recall từ $0.0$ đến $1.0$ với bước nhảy $0.1$: $\{0.0, 0.1, 0.2, \dots, 1.0\}$.
  - Lưu ý: **giá trị tại mức $0$ luôn được nội suy** (S18) — tức $P_{\text{interp}}(0) = \max_{r' \ge 0} P(r')$.
  - Lấy trung bình cộng 11 giá trị precision nội suy này; cách làm này đánh giá hiệu năng trên mọi mức recall (S18).

Khi **so sánh hai hay nhiều hệ thống** trên đồ thị Precision–Recall (S19):

- Đường cong **nằm gần góc trên bên phải nhất** cho biết hiệu năng tốt nhất.
- Trong đồ thị trên slide 19 so sánh `Stem` và `NoStem` qua các mức recall từ $0.1$ đến $1.0$, đường `Stem` nằm hoàn toàn phía trên `NoStem` tại mọi mức recall (ví dụ $\approx 0.88$ so với $\approx 0.80$ tại $R = 0.1$, hội tụ gần $\approx 0.21$ so với $\approx 0.20$ tại $R = 1.0$) (S19).

Dù hữu dụng, precision và recall vẫn đối mặt với ba **khó khăn thực tế** (S20):

1. **Cần phán đoán liên quan của con người** — người đánh giá không phải lúc nào cũng đáng tin cậy và nhất quán.
2. **Phán đoán phải mang tính nhị phân** — nhãn nhị phân khó thể hiện được các mức độ liên quan tinh tế.
3. **Bị thiên lệch mạnh theo kho ngữ liệu và tác giả** — kết quả trên một kho hay một miền chủ đề có thể không khái quát sang miền khác.

> [!example] Bổ sung (Supplementary) — 11-point interpolated AP trên Ví dụ 1 và Ví dụ 2
> Áp dụng $P_{\text{interp}}(r) = \max_{r' \ge r} P(r')$ lên các điểm $(R, P)$ từ slide 13–14:
>
> | Mức recall $r$ | $0.0$ | $0.1$ | $0.2$ | $0.3$ | $0.4$ | $0.5$ | $0.6$ | $0.7$ | $0.8$ | $0.9$ | $1.0$ | Trung bình (11 điểm) |
> | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
> | **Ví dụ 1** ($P_{\text{interp}}$) | $1.000$ | $1.000$ | $1.000$ | $1.000$ | $0.750$ | $0.750$ | $0.667$ | $0.385$ | $0.385$ | $0.000$ | $0.000$ | **$0.6305$** |
> | **Ví dụ 2** ($P_{\text{interp}}$) | $1.000$ | $1.000$ | $0.667$ | $0.667$ | $0.600$ | $0.600$ | $0.556$ | $0.556$ | $0.556$ | $0.429$ | $0.429$ | **$0.6416$** |
>
> Ở Ví dụ 1, vì chỉ tìm thấy $5$ trong số $6$ tài liệu liên quan (recall tối đa $5/6 \approx 0.833$), không có điểm nào thỏa $r' \ge 0.9$ hoặc $r' \ge 1.0$, nên $P_{\text{interp}}(0.9) = P_{\text{interp}}(1.0) = 0$. Ở Ví dụ 2, tại $r = 0.6$ ($r' \ge 0.6$), điểm $(R = 5/6 = 0.833, P = 5/9 = 0.556)$ cao hơn $(R = 4/6 = 0.667, P = 0.500)$, nên $P_{\text{interp}}(0.6) = 0.556$.

> [!question]- Tự kiểm tra — danh sách xếp hạng
> Trong danh sách xếp hạng R N R N N R (R = liên quan), P@3 bằng bao nhiêu, và precision được ghi ở những mức recall nào nếu tổng cộng có 3 tài liệu liên quan? *P@3 = 2/3. Precision được ghi tại mỗi tài liệu liên quan: recall 1/3 với precision 1/1, recall 2/3 với precision 2/3, recall 3/3 với precision 3/6 (S12–S15).* Nội suy làm gì? *Tại mỗi mức recall nó lấy precision cao nhất ở mức đó hoặc bất kỳ mức cao hơn, làm mất hình răng cưa (S16–S17).*

## 4. Các độ đo tóm tắt đơn trị cho liên quan nhị phân

### 4.1 R-Precision

**R-Precision** là precision tại **vị trí thứ $R$** trong bảng xếp hạng đối với một truy vấn có tổng cộng **$R$ tài liệu liên quan** (S21).

- Với Ví dụ 1 (S13, S21): tổng số tài liệu liên quan là $R = 6$.
- Cắt danh sách xếp hạng ngay sau hạng $n = 6$ thu được $4$ tài liệu liên quan (`588`, `589`, `590`, `592`) trong top $6$ kết quả.
- Do đó, $\text{R-Precision} = 4 / 6 \approx 0.67$ (S21).

> [!note] Bổ sung (Supplementary) — Vì sao R-Precision hữu ích
> Khác với $P@k$ dùng một ngưỡng $k$ cố định cho mọi truy vấn, R-Precision tự điều chỉnh ngưỡng cắt $R$ theo số tài liệu liên quan của từng truy vấn. Tại hạng $R$, precision và recall có giá trị bằng nhau về mặt số học (vì $\text{TP}/R$ vừa là tỷ lệ liên quan trong top-$R$, vừa là tỷ lệ tìm được trong $R$ tài liệu liên quan), nên R-Precision chính là điểm hòa vốn (break-even point) nơi $P = R$.

### 4.2 F-Measure và F-Measure có tham số

**$F$-measure** kết hợp precision $P$ và recall $R$ thành một giá trị vô hướng duy nhất bằng **trung bình điều hòa (harmonic mean)** (S22):

$$
F = \frac{2PR}{P + R} = \frac{2}{\frac{1}{R} + \frac{1}{P}}
$$

Vì sao dùng trung bình điều hòa thay vì trung bình cộng $\frac{P + R}{2}$? **Cả precision và recall đều phải cao thì trung bình điều hòa mới cao** (S22). Chẳng hạn, truy xuất toàn bộ kho dữ liệu cho $R = 1.0$ và $P \approx 0.01$; trung bình cộng sẽ cho con số đánh lừa $\approx 0.505$, trong khi $F \approx 0.02$.

**$F$-measure có tham số** (ký hiệu $E$ trên slide 23) cho phép gán trọng số ưu tiên giữa precision và recall thông qua tham số $\beta$ (S23):

$$
E = \frac{(1 + \beta^2)PR}{\beta^2 P + R} = \frac{1 + \beta^2}{\frac{\beta^2}{R} + \frac{1}{P}}
$$

Giá trị $\beta$ điều khiển sự đánh đổi (S23):

- $\beta = 1$: đặt trọng số bằng nhau cho precision và recall ($E = F$, tức $F_1$).
- $\beta > 1$: đặt trọng số cho **recall** nhiều hơn.
- $\beta < 1$: đặt trọng số cho **precision** nhiều hơn.

> [!note] Bổ sung (Supplementary) — Ký hiệu $E$ trên slide so với $F_\beta$ trong giáo trình
> Slide 23 dùng trực tiếp ký hiệu $E$ cho F-measure có tham số. Trong Manning et al. (Chương 8, §8.3), công thức này được viết là $F_\beta$, còn độ đo hiệu quả van Rijsbergen $E$ được định nghĩa là $E = 1 - F_\beta$ (nên trong giáo trình $E$ càng nhỏ càng tốt, còn trên slide 23 $E$ càng lớn càng tốt). Cần chú ý quy ước ký hiệu của từng tài liệu.

### 4.3 Average Precision (AP) và Mean Average Precision (MAP)

**Average Precision (AP)** là trung bình cộng các giá trị precision tại những vị trí mà **mỗi tài liệu liên quan được truy xuất** (S24–S25):

- Giả sử một truy vấn có tổng cộng $k$ tài liệu liên quan trong kho.
- Tính precision tại thứ hạng nơi mỗi tài liệu liên quan xuất hiện: $p(1), \dots, p(k)$ (ví dụ, nếu tài liệu liên quan đầu tiên nằm ở hạng $2$, thì $p(1) = 1/2$) (S25).
- Nếu một tài liệu liên quan **không bao giờ được truy xuất**, giá trị precision tương ứng với nó được tính là **bằng 0** (S25).
- Lấy trung bình trên **tất cả $k$ tài liệu liên quan** (S25):

$$
\text{AP} = \frac{p(1) + p(2) + \dots + p(k)}{k}
$$

**Mean Average Precision (MAP)** là trung bình cộng của giá trị Average Precision trên một tập $Q$ các truy vấn (S24, S27):

$$
\text{MAP} = \frac{1}{|Q|} \sum_{q=1}^{|Q|} \text{AP}(q)
$$

Slide 26 minh họa một bài tập tính MAP trên hai truy vấn (S26):

- **Query 1** có $5$ tài liệu liên quan. Bảng xếp hạng #1 (dài 10) đặt các tài liệu liên quan ở hạng **1, 3, 6, 9, 10**.
- **Query 2** có $3$ tài liệu liên quan. Bảng xếp hạng #2 (dài 10) đặt các tài liệu liên quan ở hạng **2, 5, 7**.

> [!example] Bổ sung (Supplementary) — Lời giải tính MAP cho slide 26
> **Query 1 ($k_1 = 5$ tài liệu liên quan):**
>
> | Hạng | Liên quan? | Recall | Precision tại hạng |
> | --- | --- | --- | --- |
> | 1 | Có | $1/5 = 0.200$ | $p(1) = 1/1 = 1.000$ |
> | 3 | Có | $2/5 = 0.400$ | $p(2) = 2/3 \approx 0.667$ |
> | 6 | Có | $3/5 = 0.600$ | $p(3) = 3/6 = 0.500$ |
> | 9 | Có | $4/5 = 0.800$ | $p(4) = 4/9 \approx 0.444$ |
> | 10 | Có | $5/5 = 1.000$ | $p(5) = 5/10 = 0.500$ |
>
> $$
> \text{AP}_1 = \frac{1 + \frac{2}{3} + \frac{1}{2} + \frac{4}{9} + \frac{1}{2}}{5} = \frac{28}{45} \approx 0.6222
> $$
>
> **Query 2 ($k_2 = 3$ tài liệu liên quan):**
>
> | Hạng | Liên quan? | Recall | Precision tại hạng |
> | --- | --- | --- | --- |
> | 2 | Có | $1/3 \approx 0.333$ | $p(1) = 1/2 = 0.500$ |
> | 5 | Có | $2/3 \approx 0.667$ | $p(2) = 2/5 = 0.400$ |
> | 7 | Có | $3/3 = 1.000$ | $p(3) = 3/7 \approx 0.429$ |
>
> $$
> \text{AP}_2 = \frac{\frac{1}{2} + \frac{2}{5} + \frac{3}{7}}{3} = \frac{31}{70} \approx 0.4429
> $$
>
> **Mean Average Precision:**
>
> $$
> \text{MAP} = \frac{\text{AP}_1 + \text{AP}_2}{2} = \frac{28/45 + 31/70}{2} = \frac{671}{1260} \approx 0.5325
> $$

Tính chất và hạn chế của MAP (S27):

- Tóm tắt chất lượng xếp hạng trên nhiều truy vấn.
- Cho ta **average precision (không nội suy)**, nắm bắt cả precision lẫn recall và **nhạy với thứ hạng chính xác** của từng tài liệu liên quan.
- Là độ đo được sử dụng phổ biến nhất trong các bài báo nghiên cứu về IR.
- Giả định người dùng quan tâm đến việc tìm **nhiều** tài liệu liên quan cho mỗi truy vấn.
- Đòi hỏi **nhiều phán đoán liên quan** trong bộ dữ liệu kiểm thử.

> [!question]- Tự kiểm tra — AP, MAP và F
> - Với R N R N N R và tổng cộng 3 tài liệu liên quan, AP bằng bao nhiêu? *(1 + 2/3 + 1/2) / 3 ≈ 0.722.* Nếu bộ sưu tập còn tài liệu liên quan thứ 4 chưa bao giờ được trả về? *(1 + 2/3 + 1/2) / 4 ≈ 0.542: tài liệu bị bỏ sót tính là precision 0 (S24–S25).*
> - $F_1$ bằng bao nhiêu khi $P = 0.5$ và $R = 0.75$? *2 · 0.5 · 0.75 / 1.25 = 0.6 (S22).*
> - MAP là gì? *Trung bình các giá trị AP trên mọi truy vấn (S24–S27).*

## 5. Đánh giá liên quan đa mức và NDCG

### 5.1 Liên quan không nhị phân và Cumulative Gain (CG)

Trên thực tế, tài liệu hiếm khi chỉ hoàn toàn liên quan hoặc hoàn toàn không liên quan (S28). **Đánh giá liên quan đa mức (graded relevance judgments)** (ví dụ theo thang 5 mức hoặc thang liên tục $[0, 1]$) phản ánh các mức độ liên quan khác nhau (S28).

Với thang đo đa mức, mỗi vị trí $i$ đóng góp một **lợi ích (gain)** $rel_i$. **Cumulative Gain (CG)** tại hạng $n$ là tổng gain của $n$ tài liệu đầu tiên (S29):

$$
CG_n = \sum_{i=1}^{n} rel_i
$$

Áp dụng lên ví dụ 14 tài liệu với giá trị liên quan đa mức (S29):

| $n$ | Doc # | $rel_i$ (gain) | $CG_n$ |
| --- | --- | --- | --- |
| 1 | 588 | 1.0 | 1.0 |
| 2 | 589 | 0.6 | 1.6 |
| 3 | 576 | 0.0 | 1.6 |
| 4 | 590 | 0.8 | 2.4 |
| 5 | 986 | 0.0 | 2.4 |
| 6 | 592 | 1.0 | 3.4 |
| 7 | 984 | 0.0 | 3.4 |
| 8 | 988 | 0.0 | 3.4 |
| 9 | 578 | 0.0 | 3.4 |
| 10 | 985 | 0.0 | 3.4 |
| 11 | 103 | 0.0 | 3.4 |
| 12 | 591 | 0.0 | 3.4 |
| 13 | 772 | 0.2 | 3.6 |
| 14 | 990 | 0.0 | 3.6 |

Nhược điểm của $CG_n$: hoán đổi hạng 1 (gain $1.0$) và hạng 2 (gain $0.6$) giữ nguyên $CG_2 = 1.6$, dù người dùng rõ ràng muốn tài liệu có gain cao hơn nằm ở hạng 1.

### 5.2 Discounted Cumulative Gain (DCG)

Người dùng quan tâm nhiều hơn tới các tài liệu ở thứ hạng cao, vì vậy ta **chiết khấu (discount)** kết quả ở hạng $i \ge 2$ theo hệ số $1 / \log_2(\text{rank})$ (S30):

$$
DCG_n = rel_1 + \sum_{i=2}^{n} \frac{rel_i}{\log_2 i}
$$

(Tại hạng $1$, $\log_2 1 = 0$, nên $rel_1$ không bị chia.) Bổ sung cột chiết khấu ($\log_2 n$) và $DCG_n$ vào bảng ví dụ ta được (S30):

| $n$ | Doc # | $rel_i$ (gain) | $CG_n$ | $\log_2 n$ | $DCG_n$ |
| --- | --- | --- | --- | --- | --- |
| 1 | 588 | 1.0 | 1.0 | — (0.00) | 1.00 |
| 2 | 589 | 0.6 | 1.6 | 1.00 | 1.60 |
| 3 | 576 | 0.0 | 1.6 | 1.58 | 1.60 |
| 4 | 590 | 0.8 | 2.4 | 2.00 | 2.00 |
| 5 | 986 | 0.0 | 2.4 | 2.32 | 2.00 |
| 6 | 592 | 1.0 | 3.4 | 2.58 | 2.39 |
| 7 | 984 | 0.0 | 3.4 | 2.81 | 2.39 |
| 8 | 988 | 0.0 | 3.4 | 3.00 | 2.39 |
| 9 | 578 | 0.0 | 3.4 | 3.17 | 2.39 |
| 10 | 985 | 0.0 | 3.4 | 3.32 | 2.39 |
| 11 | 103 | 0.0 | 3.4 | 3.46 | 2.39 |
| 12 | 591 | 0.0 | 3.4 | 3.58 | 2.39 |
| 13 | 772 | 0.2 | 3.6 | 3.70 | 2.44 |
| 14 | 990 | 0.0 | 3.6 | 3.81 | 2.44 |

### 5.3 Normalized Discounted Cumulative Gain (NDCG)

Giá trị $DCG_n$ thô phụ thuộc vào số lượng tài liệu liên quan và thang gain, nên khó so sánh trực tiếp giữa các truy vấn. Để chuẩn hóa, ta tạo **bảng xếp hạng lý tưởng (ideal ranking)** bằng cách sắp xếp các tài liệu theo thứ tự giảm dần của mức độ liên quan (mức cao nhất trước, rồi đến mức cao kế tiếp, v.v.) và tính DCG của nó, gọi là **Ideal DCG ($IDCG_n$)** (S31–S32). Khi đó **NDCG tại hạng $n$** được định nghĩa là (S33):

$$
NDCG_n = \frac{DCG_n}{IDCG_n}
$$

Các tính chất quan trọng của NDCG (S33):

- $NDCG_n \le 1$ tại mọi thứ hạng (bảng xếp hạng lý tưởng đạt đúng $1.0$).
- **Có thể so sánh giữa các truy vấn khác nhau** (khác với DCG chưa chuẩn hóa).
- Rất phổ biến trong đánh giá **tìm kiếm Web**.

**Bảng xếp hạng lý tưởng ($IDCG_n$) và $NDCG_n$ cho ví dụ đang xét** (S32–S33):

| $n$ | Doc # thực tế | $rel_i$ thực tế | $DCG_n$ | Doc # lý tưởng | $rel_i$ lý tưởng | $IDCG_n$ | $NDCG_n$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 588 | 1.0 | 1.00 | 588 | 1.0 | 1.00 | **1.00** |
| 2 | 589 | 0.6 | 1.60 | 592 | 1.0 | 2.00 | **0.80** |
| 3 | 576 | 0.0 | 1.60 | 590 | 0.8 | 2.50 | **0.64** |
| 4 | 590 | 0.8 | 2.00 | 589 | 0.6 | 2.80 | **0.71** |
| 5 | 986 | 0.0 | 2.00 | 772 | 0.2 | 2.89 | **0.69** |
| 6 | 592 | 1.0 | 2.39 | 576 | 0.0 | 2.89 | **0.83** |
| 7 | 984 | 0.0 | 2.39 | 986 | 0.0 | 2.89 | **0.83** |
| 8 | 988 | 0.0 | 2.39 | 984 | 0.0 | 2.89 | **0.83** |
| 9 | 578 | 0.0 | 2.39 | 988 | 0.0 | 2.89 | **0.83** |
| 10 | 985 | 0.0 | 2.39 | 578 | 0.0 | 2.89 | **0.83** |
| 11 | 103 | 0.0 | 2.39 | 985 | 0.0 | 2.89 | **0.83** |
| 12 | 591 | 0.0 | 2.39 | 103 | 0.0 | 2.89 | **0.83** |
| 13 | 772 | 0.2 | 2.44 | 591 | 0.0 | 2.89 | **0.84** |
| 14 | 990 | 0.0 | 2.44 | 990 | 0.0 | 2.89 | **0.84** |

> [!note] Bổ sung (Supplementary) — Biến thể công thức DCG và lỗi sót trên slide 31
> 1. **Biến thể công thức DCG:** Nhiều thư viện hiện đại (và Burges et al.) dùng $DCG_n = \sum_{i=1}^n \frac{2^{rel_i} - 1}{\log_2(i + 1)}$, chiết khấu cả hạng $1$ bằng $\log_2 2 = 1$ và khuếch đại theo hàm mũ các mức liên quan cao. Các slide bài giảng (S30–S33) dùng dạng gain tuyến tính nguyên bản của Järvelin & Kekäläinen là $rel_1 + \sum_{i=2}^n rel_i / \log_2 i$ (cũng được dùng trong Manning et al., Chương 8, §8.4).
> 2. **Lỗi sót trên slide 31:** Ý nhỏ cuối cùng trên slide 31 ("Compute the precision (at rank) where each (new) relevant document is retrieved => p(1),...,p(k), if we have k rel. docs") là phần sao chép sót lại từ slide 25 (MAP) và không thuộc về định nghĩa NDCG.

> [!question]- Tự kiểm tra — DCG và NDCG
> Mức lợi theo thứ hạng là 3, 2, 0, 1. Với $DCG_n = rel_1 + \sum_{i=2}^{n} rel_i / \log_2 i$: $DCG_4 = 3 + 2/1 + 0/\log_2 3 + 1/2 = 5.5$. Thứ tự lý tưởng 3, 2, 1, 0 cho $IDCG_4 = 3 + 2 + 1/\log_2 3 \approx 5.631$, nên $NDCG_4 \approx 0.977$ (S30–S33). Vì sao chia cho DCG lý tưởng? *Để điểm nằm trong [0, 1] và lấy trung bình được giữa các truy vấn có số tài liệu liên quan khác nhau (S31–S33).*

## 6. Quy trình đánh giá, tìm kiếm Web và tính đa dạng

### 6.1 Kiến trúc đánh giá tự động

Một hệ thống đánh giá IR tự động cần bốn thành phần cốt lõi (được khoanh đỏ trên S34): **Query (Truy vấn)**, **Documents (Tài liệu)**, **Relevance Judgments (Phán đoán liên quan)** và **Measure of Effectiveness (Độ đo hiệu quả)** (S34):

```mermaid
flowchart TD
  Q["Query"] --> IR["IR Black Box"]
  D["Documents"] --> IR
  IR --> RL["Ranked List"]
  RL --> EM["Evaluation Module"]
  RJ["Relevance Judgments"] --> EM
  EM --> ME["Measure of Effectiveness"]
```

### 6.2 Đánh giá tại các công cụ tìm kiếm lớn

Việc đánh giá các công cụ tìm kiếm Web quy mô lớn mang những đặc thù riêng (S35):

- **Recall rất khó đo trên Web** (không biết tổng số trang liên quan trong hàng tỷ tài liệu).
- Các công cụ tìm kiếm thường dùng **precision tại top $k$** (ví dụ $k = 10$), hoặc các độ đo thưởng nhiều hơn cho việc xếp đúng hạng $1$ so với hạng $10$, chẳng hạn **NDCG** (S35).
- Các công cụ tìm kiếm cũng sử dụng **những độ đo không dựa trên gán nhãn liên quan**, như **clickthrough trên kết quả đầu tiên**: một lượt click đơn lẻ ít đáng tin cậy, *nhưng thống kê clickthrough trên quy mô tổng hợp lại khá đáng tin cậy* (S35).

### 6.3 Relevance so với Marginal Relevance

Ngay cả khi từng tài liệu riêng lẻ đều liên quan, danh sách xếp hạng vẫn có thể kém hữu ích nếu các tài liệu lặp lại cùng một nội dung (S36):

- **Dư thừa và trùng lặp:** một tài liệu rất liên quan vẫn có thể bị thừa nếu là bản sao hoặc lặp lại cùng một thông tin từ nguồn khác đã xuất hiện ở thứ hạng cao hơn.
- **Marginal relevance (Tính liên quan biên)** đặt câu hỏi: *các tài liệu ở phía sau trong bảng xếp hạng có bổ sung thông tin mới vượt ra ngoài những gì đã có ở các tài liệu phía trên hay không?*
- Do đó việc chọn tập kết quả trả về cần khuyến khích **tính đa dạng (diversity)** và **tính mới (novelty)**, biến marginal relevance thành thước đo hữu ích tốt hơn cho người dùng (S36).

Slide 37 tóm tắt những nội dung cần nắm vững trong bài: Precision/Accuracy, Recall, đường cong Precision–Recall, R-precision, F-measure, MAP, NDCG (với liên quan đa mức), cùng ưu và nhược điểm của từng độ đo (S37).

## 7. Bổ sung (Supplementary) — Cài đặt Python các độ đo đánh giá IR

Chương trình Python chỉ dùng thư viện chuẩn dưới đây cài đặt `precision_at_k`, `recall_at_k`, `f_measure`, `r_precision`, `average_precision`, `mean_average_precision`, `eleven_point_interpolated_pr` và `cg` / `dcg` / `ndcg`, đồng thời kiểm chứng lại các bảng số trong bài giảng từ Ví dụ 1 (S13, S21), Ví dụ 2 (S14), Slide 26 (MAP) và Slide 29–33 (NDCG).

```python
import math


def precision_at_k(relevances, k):
    """Precision of the top-k documents."""
    return sum(relevances[:k]) / k if k > 0 else 0.0


def recall_at_k(relevances, k, total_relevant):
    """Recall at rank k given total_relevant documents in the collection."""
    return sum(relevances[:k]) / total_relevant if total_relevant > 0 else 0.0


def f_measure(precision, recall, beta=1.0):
    """Parameterized F-measure (slide 23: E; beta=1 gives standard F1)."""
    if precision == 0.0 and recall == 0.0:
        return 0.0
    b2 = beta ** 2
    return (1.0 + b2) * precision * recall / (b2 * precision + recall)


def r_precision(relevances, total_relevant):
    """Precision at rank R, where R = total_relevant (slide 21)."""
    return sum(relevances[:total_relevant]) / total_relevant if total_relevant > 0 else 0.0


def average_precision(relevances, total_relevant):
    """Non-interpolated Average Precision (slide 25)."""
    if total_relevant == 0:
        return 0.0
    hits, total = 0, 0.0
    for rank, rel in enumerate(relevances, start=1):
        if rel:
            hits += 1
            total += hits / rank
    return total / total_relevant


def mean_average_precision(queries):
    """Mean Average Precision across a list of (relevances, total_relevant) pairs."""
    return sum(average_precision(r, k) for r, k in queries) / len(queries)


def eleven_point_interpolated_pr(relevances, total_relevant):
    """Interpolated precision at recall levels 0.0, 0.1, ..., 1.0 (slides 17-18)."""
    points, hits = [], 0
    for rank, rel in enumerate(relevances, start=1):
        if rel:
            hits += 1
            points.append((hits / total_relevant, hits / rank))
    result = []
    for step in range(11):
        r_level = step / 10.0
        candidates = [p for r, p in points if r >= r_level - 1e-12]
        result.append(max(candidates) if candidates else 0.0)
    return result


def dcg_at_n(gains, n):
    """Discounted Cumulative Gain using 1 / log2(rank) for rank >= 2 (slide 30)."""
    return sum(g if i == 1 else g / math.log2(i) for i, g in enumerate(gains[:n], start=1))


def ndcg_at_n(gains, all_gains, n):
    """Normalized DCG at rank n (slides 31-33)."""
    idcg = dcg_at_n(sorted(all_gains, reverse=True), n)
    return dcg_at_n(gains, n) / idcg if idcg > 0 else 0.0


# Example 1 (slides 13, 21): 14 docs, total relevant R = 6
ex1 = [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0]
p6, r6 = precision_at_k(ex1, 6), recall_at_k(ex1, 6, 6)
ex1_11pt = eleven_point_interpolated_pr(ex1, 6)
print(f"Ex1 P@6={p6:.3f}, R@6={r6:.3f}, F1@6={f_measure(p6, r6):.3f}, R-Prec={r_precision(ex1, 6):.3f}")
print(f"Ex1 AP={average_precision(ex1, 6):.4f}, 11-pt mean={sum(ex1_11pt) / 11:.4f}")

# Slide 26 MAP exercise (two queries)
q1 = ([1, 0, 1, 0, 0, 1, 0, 0, 1, 1], 5)
q2 = ([0, 1, 0, 0, 1, 0, 1, 0, 0, 0], 3)
print(f"Slide 26 AP1={average_precision(*q1):.4f}, AP2={average_precision(*q2):.4f}, MAP={mean_average_precision([q1, q2]):.4f}")

# Slides 29-33 graded relevance table
gains = [1.0, 0.6, 0.0, 0.8, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.2, 0.0]
for n in (1, 2, 4, 6, 13):
    print(f"n={n:2d}: CG={sum(gains[:n]):.1f}, DCG={dcg_at_n(gains, n):.2f}, NDCG={ndcg_at_n(gains, gains, n):.2f}")
# Ex1 P@6=0.667, R@6=0.667, F1@6=0.667, R-Prec=0.667
# Ex1 AP=0.6335, 11-pt mean=0.6305
# Slide 26 AP1=0.6222, AP2=0.4429, MAP=0.5325
# n= 1: CG=1.0, DCG=1.00, NDCG=1.00
# n= 2: CG=1.6, DCG=1.60, NDCG=0.80
# n= 4: CG=2.4, DCG=2.00, NDCG=0.71
# n= 6: CG=3.4, DCG=2.39, NDCG=0.83
# n=13: CG=3.6, DCG=2.44, NDCG=0.84
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Nhu cầu thông tin và truy vấn**; vì sao đánh giá độ liên quan khó (chủ quan, theo tình huống, theo nhận thức, thay đổi theo thời gian) (S3–S6).
> - **Tính precision, recall, F (và E / $F_\beta$ có trọng số)** từ ma trận nhầm lẫn hoặc danh sách xếp hạng (S7–S8, S22–S23).
> - **Vẽ các điểm precision–recall** của một danh sách xếp hạng và đường **nội suy**; **AP nội suy 11 điểm** (S12–S20).
> - **P@k và R-precision**, và vì sao P@k lấy trung bình giữa các truy vấn kém (S18–S21).
> - **AP và MAP**, kể cả các tài liệu liên quan không bao giờ được trả về (S24–S27).
> - **CG, DCG, IDCG và NDCG** bằng tay; vì sao NDCG có thể giảm ở thứ hạng sâu hơn (S28–S33).
> - **Độ liên quan biên (marginal relevance)**: đa dạng và mới mẻ (S36–S37).
> - Dễ nhầm: **AP nội suy 11 điểm và MAP**; **DCG trên slide và biến thể $2^{rel} - 1$** mà một số bộ công cụ dùng.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Tính liên quan được chấm theo *nhu cầu thông tin*, không phải theo *truy vấn*.** Chứa đủ từ khóa truy vấn không đảm bảo tài liệu liên quan, và thiếu nguyên văn từ khóa cũng không khiến tài liệu thành không liên quan (S6).
- **Accuracy cao $\neq$ hệ thống IR tốt.** Do số tài liệu không liên quan áp đảo, một hệ thống không trả về tài liệu nào vẫn có thể đạt accuracy $>99.9\%$ trong khi hoàn toàn thất bại về recall và precision.
- **Đường cong răng cưa và đường cong đơn điệu.** Các điểm Precision–Recall thô dao động lên xuống (S16); phép **nội suy** ($P(r) = \max_{r' \ge r} P(r')$) làm mượt chúng thành đường không tăng, và mức recall $0$ luôn được nội suy (S17–S18).
- **MAP lấy trung bình trên *toàn bộ* tài liệu liên quan, không chỉ những tài liệu được truy xuất.** Các tài liệu liên quan không được truy xuất đóng góp $0$ vào tử số nhưng vẫn được tính vào mẫu số $k$ (S25).
- **11-point interpolated AP $\neq$ MAP.** 11-point interpolated AP lấy trung bình precision nội suy tại 11 mức recall cố định $\{0.0, 0.1, \dots, 1.0\}$ (S18), trong khi MAP lấy trung bình precision không nội suy tại đúng thứ hạng của từng tài liệu liên quan trên nhiều truy vấn (S24–S27).
- **$P@k$ lấy trung bình kém qua các truy vấn.** Nếu Truy vấn A chỉ có $2$ tài liệu liên quan trong kho, $P@10$ tối đa của nó là $0.20$, trong khi Truy vấn B có $20$ tài liệu liên quan có thể đạt $1.00$. R-Precision và NDCG chuẩn hóa theo độ khó của từng truy vấn (S18, S21, S33).
- **NDCG có thể giảm khi xét xuống hạng sâu hơn.** Khác với $CG_n$ và $DCG_n$ (luôn không giảm), $NDCG_n = DCG_n / IDCG_n$ có thể giảm khi gặp các tài liệu không liên quan trong khi $IDCG_n$ vẫn tiếp tục tăng (ví dụ giảm từ $1.00$ tại $n=1$ xuống $0.64$ tại $n=3$ trên slide 33).

## Tóm tắt

- Đánh giá IR dựa trên bộ dữ liệu chuẩn vàng (tài liệu, truy vấn và phán đoán liên quan của con người đối chiếu theo nhu cầu thông tin gốc), dù phán đoán của con người mang tính chủ quan, theo tình huống, nhận thức và thay đổi theo thời gian (S3–S6).
- **Precision** đo độ tinh khiết của kết quả và **recall** đo độ đầy đủ; recall khó đo trên kho lớn nên được xấp xỉ qua lấy mẫu hoặc gộp kết quả nhiều hệ thống (pooling) (S7–S11).
- Truy xuất có xếp hạng được đánh giá qua **đường cong Precision–Recall** (làm mượt bằng nội suy $P(r) = \max_{r' \ge r} P(r')$) và các độ đo tóm tắt: **$P@k$**, **11-point interpolated AP**, **R-Precision**, **$F$-measure** (trung bình điều hòa, hoặc $E$ có tham số) và **MAP** (S12–S27).
- Với **liên quan không nhị phân (đa mức)**, **CG** cộng dồn gain, **DCG** chiết khấu các hạng thấp bằng $1/\log_2(\text{rank})$, và **NDCG** chuẩn hóa theo DCG của bảng xếp hạng lý tưởng ($IDCG_n$) để điểm nằm trong $[0, 1]$ và so sánh được giữa các truy vấn (S28–S33).
- Đánh giá tìm kiếm thực tế kết hợp các độ đo tự động ($P@10$, NDCG) với hành vi người dùng tổng hợp (clickthrough ở kết quả đầu) và xét đến **marginal relevance** (tính đa dạng và tính mới) vượt ra ngoài tính liên quan của từng tài liệu đơn lẻ (S34–S37).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **gold standard / test collection** (bộ dữ liệu chuẩn) | tài liệu, truy vấn và đánh giá liên quan của con người dùng để chấm hệ thống |
| **pooling** (gộp) | chỉ đánh giá hợp các kết quả đầu của nhiều hệ thống, để ước lượng recall |
| **P@k** | precision trong k kết quả đầu |
| **R-precision** | precision ở thứ hạng R, với R là số tài liệu liên quan |
| **interpolated precision** (precision nội suy) | precision tốt nhất ở mức recall này hoặc bất kỳ mức cao hơn |
| **F-measure** | trung bình điều hòa của precision và recall |
| **AP** | trung bình các precision tại thứ hạng của các tài liệu liên quan |
| **MAP** | trung bình AP trên nhiều truy vấn |
| **graded relevance** (độ liên quan nhiều mức) | độ liên quan theo thang (ví dụ 0–3) thay vì có/không |
| **DCG / NDCG** | mức lợi bị giảm theo thứ hạng; NDCG chia cho DCG tốt nhất có thể |
| **marginal relevance** (độ liên quan biên) | lượng thông tin mới một kết quả thêm vào so với các kết quả phía trên |

## Câu hỏi ôn tập

1. Giải thích sự khác biệt giữa *information need* và *query*, kèm ví dụ trong bài giảng. Vì sao sự phân biệt này quan trọng khi xây dựng bộ chuẩn vàng?
2. Vì sao độ đo accuracy trong phân loại thông thường lại gây hiểu lầm trong đánh giá IR, và vì sao recall khó đo trên Web? Nêu hai cách các bộ chuẩn IR ước lượng tổng tập tài liệu liên quan.
3. Giải thích vì sao đường cong Precision–Recall thô có hình răng cưa, và viết công thức của precision nội suy $P(r)$.
4. Vì sao trung bình điều hòa ($F_1$) được ưa chuộng hơn trung bình cộng khi kết hợp precision và recall? Điều gì xảy ra với độ đo $E$ có tham số khi $\beta > 1$ so với $\beta < 1$?
5. Giả sử một truy vấn có tổng cộng $5$ tài liệu liên quan, và một hệ thống chỉ truy xuất được $3$ trong số đó tại các hạng $1, 4, 5$ (rồi dừng sau hạng 10). Hãy tính R-Precision và Average Precision của bảng xếp hạng này.
6. Vì sao DCG chiết khấu gain bằng $1/\log_2 i$ (với $i \ge 2$), và vì sao cần chuẩn hóa DCG bằng $IDCG_n$ để so sánh giữa các truy vấn?
7. Bốn thành phần cần thiết cho đánh giá IR tự động là gì (slide 34), và *marginal relevance* khắc phục hạn chế nào của các độ đo liên quan truyền thống?

> [!question]- Đáp án ngắn
> 1. *Information need* là mục tiêu thông tin thực sự của người dùng (ví dụ: rượu vang đỏ có giảm nguy cơ đau tim hiệu quả hơn rượu vang trắng không), còn *query* là chuỗi từ khóa diễn đạt lại (`wine red white heart attack effective`). Tính liên quan được chấm theo information need để các trang nhồi từ khóa lạc đề không bị tính là liên quan (S6).
> 2. Tài liệu không liên quan chiếm đa số tuyệt đối nên không trả về gì vẫn đạt accuracy gần 100%; trên Web, tổng số tài liệu liên quan là không biết trước. Các bộ chuẩn ước lượng bằng **lấy mẫu (sampling)** hoặc **gộp kết quả (pooling)** từ nhiều hệ thống truy xuất (S9, S35).
> 3. Tài liệu không liên quan làm giảm precision ở recall không đổi, còn mỗi tài liệu liên quan làm tăng cả recall lẫn precision, tạo ra các đỉnh răng cưa (S16). Precision nội suy là $P(r) = \max_{r' \ge r} P(r')$ (S17).
> 4. Trung bình điều hòa đòi hỏi *cả* $P$ lẫn $R$ đều phải cao (trả về tất cả cho trung bình cộng $\approx 0.5$ nhưng $F_1 \approx 0$). Trong $E$, $\beta > 1$ ưu tiên recall; $\beta < 1$ ưu tiên precision (S22–S23).
> 5. Tại $R = 5$, cả $3$ tài liệu liên quan tìm được đều nằm trong top $5$, nên $\text{R-Precision} = 3/5 = 0.60$. Precision tại hạng $1, 4, 5$ là $1/1, 2/4, 3/5$, và $2$ tài liệu liên quan không được truy xuất đóng góp $0$ mỗi cái, nên $\text{AP} = (1 + 0.5 + 0.6 + 0 + 0)/5 = 2.1/5 = 0.42$ (S21, S25).
> 6. Người dùng quan tâm thứ hạng đầu nhiều hơn nhiều so với các hạng sau nên cần chiết khấu; DCG thô phụ thuộc vào số lượng và thang điểm gain của từng truy vấn nên chia cho $IDCG_n$ giúp $NDCG_n \le 1$ và so sánh được giữa các truy vấn (S30–S33).
> 7. **Query**, **Documents**, **Relevance Judgments** và **Measure of Effectiveness** (S34). **Marginal relevance** xử lý tình trạng trùng lặp/dư thừa bằng cách đo xem tài liệu xuất hiện sau có thêm thông tin *mới* (tính đa dạng và tính mới) so với các tài liệu xếp trên hay không (S36).

## Tài liệu tham khảo

- Slide bài giảng: `w4-Evaluation (local teaching source)`, Information Retrieval Nhập môn Truy xuất Thông tin (slide 1–38; nguồn C. Manning và P. Nayak, Stanford CS276, và Prasad L10Evaluation; tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S08: Evaluation of IR Systems; tài liệu riêng tư).
- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chương 8: "Evaluation in information retrieval".

Bài trước: [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
