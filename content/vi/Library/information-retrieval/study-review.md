---
title: Ôn thi
note_id: information-retrieval-study-review
lang: vi
type: article
sources:
  - Lecture notes of this site (see links below)
created: 2026-12-08
modified: 2026-12-12
content_status: draft
review_status: unreviewed
translation_status: current
source_revision: 6afcbd00d295
tags:
  - information-retrieval
  - exam-prep
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Chưa hoàn thiện
> Trang này bao quát toàn bộ 14 ghi chú bài giảng Information Retrieval đã viết (Bài 1–9). Các buổi theo đề cương không có bộ slide riêng (S02 Web Crawling, S07 Index Construction, S09 Text Retrieval Systems, S12 Interface Design) chưa được đưa vào. Trang chỉ chứa tài liệu ôn tập, không chứa thông tin về lịch thi, hình thức thi hay cách chấm điểm.

## Cách dùng trang này

Mỗi ghi chú bài giảng giờ kết thúc bằng một khung **Trọng tâm thi**; hãy đọc nó trước. Sau đó, với mỗi bài: tự kiểm tra từng mục trong danh sách mà không nhìn ghi chú, sau đó trả lời các câu hỏi luyện tập trên giấy. Theo các liên kết về từng bài giảng để xem dẫn giải đầy đủ và mã Python chạy được.

## Bài 1 — Giới thiệu về Truy xuất thông tin

Ghi chú: [[vi/Library/information-retrieval/introduction|Bài 1]]

**Danh sách kiểm tra**

- [ ] Định nghĩa truy xuất thông tin (information retrieval) và giải thích cách nó giải quyết quá tải thông tin (information overload) và dữ liệu phi cấu trúc.
- [ ] Trình bày các cột mốc chính từ *memex* của Vannevar Bush (1945) qua Cranfield, SMART và TREC đến máy tìm kiếm web.
- [ ] Phát biểu bài toán IR chuẩn (tập tài liệu, chuỗi truy vấn, danh sách xếp hạng) và phân biệt **khoảng cách từ vựng (lexical gap)** với **khoảng cách ngữ nghĩa (semantic gap)**.
- [ ] Giải thích vì sao mức độ liên quan (relevance) mang tính chủ quan và nêu năm yêu cầu đối với máy tìm kiếm hiện đại.
- [ ] So sánh IR với hệ quản trị cơ sở dữ liệu (DB) và xử lý ngôn ngữ tự nhiên (NLP), và giải thích xu hướng hội tụ giữa chúng.

**Câu hỏi luyện tập**

1. Nêu một ví dụ cụ thể cho **lexical gap** và một ví dụ cho **semantic gap** trên cùng một nhu cầu thông tin của người dùng.
2. Vì sao câu lệnh SQL `SELECT ... WHERE` trên bảng quan hệ không đủ cho bài toán tìm kiếm tài liệu tổng quát?

> [!example]- Đáp án
> 1. Lexical gap: truy vấn `"heart attack"` bỏ sót bài báo viết `"myocardial infarction"`. Semantic gap: truy vấn `"apple"` không cho biết người dùng muốn tìm trái cây hay công ty công nghệ nếu thiếu ngữ cảnh/ý định.
> 2. CSDL quan hệ đòi hỏi lược đồ cố định, vị từ Boolean chính xác và tập kết quả tất định; IR tìm kiếm văn bản/đa phương tiện phi cấu trúc với truy vấn mơ hồ và xếp hạng theo ước lượng mức độ liên quan.

## Bài 2 — Truy xuất Boolean và Mô hình Không gian Vector

Ghi chú: [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]]

**Danh sách kiểm tra**

- [ ] Phân biệt **information need** (nhu cầu thông tin) với **query** (truy vấn), và so sánh Boolean Retrieval với Ranked Retrieval.
- [ ] Xây dựng ma trận liên thuộc từ-tài liệu (term-document incidence matrix) và chỉ mục ngược (inverted index: từ điển + postings list có thứ tự kèm document frequency).
- [ ] Chạy tay phép giao (`AND`), hợp (`OR`), phủ định (`NOT`) trên postings và tối ưu thứ tự giao nhiều từ theo tần suất tài liệu tăng dần.
- [ ] Giải thích các bước tách từ (tokenization), gộp chữ hoa/thường, loại stopword, stemming và lemmatization.
- [ ] Tính TF thô, TF logarit ($1 + \log_{10} \text{tf}$), TF chuẩn hóa cực đại, $\text{idf}_t = \log_{10}(N / \text{df}_t)$, $\text{tf-idf}_{t,d}$ và ký hiệu SMART (như `lnc.ltc`).
- [ ] Tính khoảng cách Euclid so với **cosine similarity** giữa vector tài liệu và truy vấn đã chuẩn hóa, và chạy tay bộ tích lũy điểm trên inverted index.

**Câu hỏi luyện tập**

1. Cho hai postings list `p1 = [2, 4, 8, 16]` và `p2 = [1, 4, 5, 16, 20]`, chạy tay từng bước thuật toán hai con trỏ `INTERSECT(p1, p2)`.
2. Trong tập $N = 10{,}000$ tài liệu, từ `retrieval` xuất hiện trong $\text{df} = 100$ tài liệu và xuất hiện $10$ lần trong tài liệu $d$. Tính TF logarit, IDF và trọng số `ltn` chưa chuẩn hóa.
3. Vì sao cosine similarity vượt trội khoảng cách Euclid thô khi so sánh các tài liệu có độ dài khác nhau?

> [!example]- Đáp án
> 1. So sánh `(2,1)` tăng `p2`; `(2,4)` tăng `p1`; `(4,4)` ghi `4`, tăng cả hai; `(8,5)` tăng `p2`; `(8,16)` tăng `p1`; `(16,16)` ghi `16`, tăng cả hai; `p1` hết. Kết quả: `[4, 16]`.
> 2. $\text{wf} = 1 + \log_{10}(10) = 2$, $\text{idf} = \log_{10}(10{,}000 / 100) = 2$, suy ra $\text{tf-idf} = 2 \times 2 = 4$.
> 3. Lặp lại nguyên văn một tài liệu làm gấp đôi mọi tần suất từ và làm tăng khoảng cách Euclid tới truy vấn ngắn, trong khi cosine similarity chuẩn hóa theo độ dài ($\ell_2$ norm) và chỉ đo góc giữa hai phân bố từ.

## Bài 3.1 — Đặc trưng cục bộ

Ghi chú: [[vi/Library/information-retrieval/local-features|Bài 3.1]]

**Danh sách kiểm tra**

- [ ] Tính gradient ảnh rời rạc $I_x, I_y$, độ lớn và hướng gradient.
- [ ] Giải thích vì sao đặc trưng cục bộ vượt trội biểu diễn toàn cục khi bị che khuất, nền rối hoặc đổi góc nhìn, và nêu bốn tính chất của đặc trưng tốt.
- [ ] Dẫn xuất bộ phát hiện góc Harris từ $E(u, v) \approx [u\ v]\,M\,[u\ v]^T$: phân loại vùng phẳng, cạnh và góc theo $(\lambda_1, \lambda_2)$ và $R = \det(M) - \alpha(\operatorname{trace}(M))^2$.
- [ ] Giải thích tính bất biến xoay nhưng không bất biến tỉ lệ của Harris, và cách LoG / **Difference of Gaussians (DoG)** chọn tỉ lệ tự động.
- [ ] Trình bày trọn vẹn quy trình **SIFT**: cực trị trong không gian tỉ lệ ($3\times 3\times 3$ NMS), tinh chỉnh bậc hai 3D + loại điểm tương phản thấp và điểm trên cạnh, gán hướng 36 bin (ngưỡng $0.8\times$ đỉnh), và mô tả 128 chiều ($4\times 4\times 8$) với chuẩn hóa $\ell_2$ – cắt $0.2$ – chuẩn hóa lại.

**Câu hỏi luyện tập**

1. Giả sử ma trận cấu trúc tại một điểm ảnh có trị riêng $\lambda_1 = 500$ và $\lambda_2 = 12$. Với $\alpha = 0.05$, tính $R$ và phân loại vùng này.
2. Vì sao SIFT cắt ngưỡng các thành phần vector mô tả ở $0.2$ rồi chuẩn hóa lại?
3. Trong bước non-maximum suppression 3D của SIFT, mỗi điểm được so sánh với bao nhiêu láng giềng?

> [!example]- Đáp án
> 1. $\det(M) = 6{,}000$, $\operatorname{trace}(M) = 512$, nên $R = 6{,}000 - 0.05 \times 512^2 = 6{,}000 - 13{,}107.2 = -7{,}107.2 < 0$. Giá trị $R$ âm lớn ($\lambda_1 \gg \lambda_2$) cho biết đây là một **cạnh (edge)**.
> 2. Cắt ở $0.2$ làm giảm ảnh hưởng của gradient cực lớn do biến đổi chiếu sáng phi tuyến (như lóa sáng), đồng thời giữ nguyên phân bố hướng tương đối sau khi chuẩn hóa lại.
> 3. $26$ láng giềng: $8$ ở cùng tầng tỉ lệ, $9$ ở tầng trên và $9$ ở tầng dưới ($3\times 3\times 3 - 1 = 26$).

## Bài 3.2 — Túi đặc trưng thị giác

Ghi chú: [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]]

**Danh sách kiểm tra**

- [ ] Phân biệt nhận dạng ảnh (image recognition) với truy vấn ảnh cấp thực thể (instance-level retrieval), và vẽ sơ đồ quy trình shortlist + re-ranking của CBIR.
- [ ] Trình bày bốn bước của **Bag of Visual Features (BoVW)**: trích xuất đặc trưng cục bộ, xây dựng từ điển thị giác bằng $k$-means, lượng tử hóa vector (vector quantization) và mã hóa histogram.
- [ ] Tính trọng số TF-IDF cho từ thị giác và giải thích vì sao **inverted file** giúp BoVW tìm kiếm nhanh.
- [ ] Mô tả **Vocabulary Tree** ($k$-means phân cấp): chi phí tra cứu $O(kL)$ so với phẳng $O(k^L)$, chèn ảnh trực tuyến và trọng số entropy nút $w_i = \log(N / N_i)$.
- [ ] Giải thích vì sao BoVW làm mất bố cục không gian và cách **Spatial Pyramid Matching (SPM)** khôi phục hình học thô với trọng số tầng $1/4, 1/4, 1/2$.

**Câu hỏi luyện tập**

1. Một vocabulary tree có hệ số phân nhánh $k = 10$ và độ sâu $L = 6$. Cây có bao nhiêu từ thị giác ở lá, và mỗi đặc trưng cần so sánh với bao nhiêu tâm cụm?
2. Với spatial pyramid $L = 2$ và $K = 3$ từ thị giác, tổng số chiều của vector mô tả là bao nhiêu?

> [!example]- Đáp án
> 1. $k^L = 10^6 = 1{,}000{,}000$ lá, trong khi đi từ gốc xuống lá chỉ kiểm tra $k \times L = 60$ tâm cụm cho mỗi đặc trưng.
> 2. Tổng số ô qua các mức $0, 1, 2$: $1 + 4 + 16 = 21$ ô; $21 \times 3 = 63$ chiều.

## Bài 4 — Đánh giá hệ thống truy xuất thông tin

Ghi chú: [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]]

**Danh sách kiểm tra**

- [ ] Giải thích vì sao mức liên quan được đánh giá theo **information need** chứ không theo chuỗi truy vấn, và vì sao accuracy thô không phù hợp cho IR.
- [ ] Tính Precision, Recall, $F_\beta$ / $F_1$, độ đo $E$ và R-Precision từ bảng nhầm lẫn hoặc danh sách xếp hạng.
- [ ] Tính **độ chính xác nội suy** $P_{\text{interp}}(r) = \max_{r' \ge r} P(r')$ và trung bình 11 điểm nội suy.
- [ ] Tính **Average Precision (AP)** và **Mean Average Precision (MAP)**, lưu ý chia cho **tổng** số tài liệu liên quan (tài liệu liên quan không được truy xuất đóng góp $0$).
- [ ] Tính **CG**, **DCG**, **IDCG** và **NDCG** cho nhãn liên quan có thứ bậc, và phân biệt relevance với **marginal relevance** (tính đa dạng và mới mẻ).

**Câu hỏi luyện tập**

1. Một truy vấn có tổng cộng $4$ tài liệu liên quan trong bộ sưu tập. Hệ thống trả về $6$ kết quả có nhãn `[1, 0, 1, 0, 0, 1]`. Tính `P@6`, `Recall@6`, `R-Precision` và `AP`.
2. Cho mức liên quan thứ bậc ở hạng 1–4 là `[3, 2, 0, 1]` và thứ tự lý tưởng `[3, 2, 1, 0]`, tính $\text{DCG}@4$ và $\text{NDCG}@4$ theo công thức trên slide ($\text{rel}_1 + \sum_{i=2}^{p} \text{rel}_i / \log_2 i$).

> [!example]- Đáp án
> 1. Truy xuất được $3$ trong $4$ tài liệu liên quan: $P@6 = 3/6 = 0.5$, $\text{Recall}@6 = 3/4 = 0.75$. Vì $R = 4$, top-4 có $2$ tài liệu liên quan nên $\text{R-Precision} = 2/4 = 0.5$. Các tài liệu liên quan ở hạng 1, 3, 6 có precision $1/1, 2/3, 3/6$; $\text{AP} = (1 + 2/3 + 1/2 + 0)/4 = 13/24 \approx 0.5417$.
> 2. $\text{DCG}@4 = 3 + 2/\log_2(2) + 0/\log_2(3) + 1/\log_2(4) = 3 + 2 + 0 + 0.5 = 5.5$. $\text{IDCG}@4 = 3 + 2/\log_2(2) + 1/\log_2(3) + 0 = 5 + 1/1.585 \approx 5.6309$. $\text{NDCG}@4 \approx 5.5 / 5.6309 \approx 0.9768$.

## Bài 5.1 — Khớp đặc trưng

Ghi chú: [[vi/Library/information-retrieval/feature-matching|Bài 5.1]]

**Danh sách kiểm tra**

- [ ] So sánh ngưỡng SSD với **tỉ số khoảng cách láng giềng gần nhất (NNDR)** $d_1 / d_2$ của Lowe và giải thích vì sao NNDR loại bỏ khớp sai trên kết cấu lặp.
- [ ] Diễn giải đường cong ROC (TPR theo FPR) và AUC khi thay đổi ngưỡng khớp.
- [ ] So sánh các cấu trúc tìm láng giềng gần nhất xấp xỉ: K-D tree (suy giảm trên ~20 chiều), Best-Bin-First (BBF), $k$-means phân cấp và FLANN/FAISS.
- [ ] Phát biểu phép biến đổi **homography** 2D ($3\times 3$, 8 bậc tự do) và **Direct Linear Transform (DLT)** qua SVD ($A\mathbf{h} = \mathbf{0}$).
- [ ] Trình bày **RANSAC**: kích thước mẫu tối thiểu $s$, công thức số vòng lặp $k = \lceil \log(1-p) / \log(1 - w^s) \rceil$, đếm tập inlier và ước lượng lại theo bình phương tối thiểu trên toàn bộ inlier.

**Câu hỏi luyện tập**

1. Với homography 2D ($s = 4$ cặp điểm), giả sử tỉ lệ inlier là $w = 0.5$ và ta muốn xác suất thành công $p = 0.99$. Cần bao nhiêu vòng lặp RANSAC $k$?
2. Vì sao một ngưỡng khoảng cách vector mô tả toàn cục vẫn thất bại trên mặt tiền tòa nhà có cửa sổ lặp lại?

> [!example]- Đáp án
> 1. $w^s = 0.5^4 = 0.0625$, $\log_{10}(1 - 0.99) = -2$, $\log_{10}(0.9375) \approx -0.02803$, suy ra $k = \lceil -2 / -0.02803 \rceil = \lceil 71.36 \rceil = 72$ vòng lặp.
> 2. Một góc thật trên cửa sổ lặp có vector mô tả rất giống nhiều cửa sổ lân cận nên $d_1 \approx d_2$ ($d_1/d_2 \approx 1$); ngưỡng SSD đơn thuần dễ chấp nhận nhầm, trong khi NNDR loại bỏ các cặp mơ hồ này.

## Bài 5.2 — Truy vấn địa danh

Ghi chú: [[vi/Library/information-retrieval/landmark-retrieval|Bài 5.2]]

**Danh sách kiểm tra**

- [ ] Giải thích kiến trúc **hai giai đoạn** cho truy vấn địa danh: shortlist toàn cục nhanh (CNN hoặc BoVW) + xếp hạng lại theo xác minh hình học (khớp đặc trưng cục bộ + RANSAC).
- [ ] Tóm tắt các thách thức của Google Landmarks Dataset v2 (GLDv2): phân phối đuôi dài theo thực thể, biến thiên góc nhìn/ánh sáng/thời tiết/mùa, và cặp đa phương thức hoặc trong nhà–ngoài trời.
- [ ] Giải thích vì sao truy vấn thuần dựa trên CNN phân loại có thể bỏ sót địa danh nhỏ hoặc bị che khuất và vì sao kết hợp CNN + xác minh đặc trưng cục bộ đạt hiệu quả cao hơn.

**Câu hỏi luyện tập**

1. Vì sao các hệ thống truy vấn địa danh hiện đại tránh chạy RANSAC trực tiếp trên toàn bộ 5 triệu ảnh cơ sở dữ liệu?
2. Nêu hai tình huống thất bại trên slide khi độ tương đồng toàn cục gặp khó khăn nếu thiếu xác minh hình học cục bộ hoặc ảnh đa góc nhìn.

> [!example]- Đáp án
> 1. Khớp đặc trưng cục bộ kèm RANSAC theo từng cặp trên hàng triệu ảnh tốn chi phí tính toán quá lớn; embedding toàn cục hoặc chỉ mục ngược BoVW thu hẹp ứng viên xuống top-$K$ trong vài mili-giây, rồi RANSAC chỉ kiểm tra $K$ ứng viên đó.
> 2. Che khuất/cắt cúp/đổi góc nhìn mạnh (như Goryokaku nhìn từ trên cao so với mặt đất) và cặp khác phương thức (tranh vẽ/bưu thiếp lịch sử so với ảnh chụp hiện đại, như Teatro Español).

## Bài 6 — Mã hóa ảnh

Ghi chú: [[vi/Library/information-retrieval/image-encoding|Bài 6]]

**Danh sách kiểm tra**

- [ ] Trình bày tiến trình từ mã hóa thủ công (BoVW, Spatial Pyramid) sang mã hóa sâu (CNN phân loại, autoencoder, mạng Siamese, CLIP).
- [ ] Chứng minh tương đương giữa bình phương khoảng cách Euclid sau chuẩn hóa $L_2$ và cosine similarity: $\|u - v\|_2^2 = 2 - 2\langle u, v \rangle$.
- [ ] Phân biệt các hàm mất mát học metric có giám sát (**contrastive loss**, **triplet loss** có lề $m$) với học tự giám sát (**SimCLR** NT-Xent, **Barlow Twins**, **VICReg**, **BYOL**, **DINO**, **SimSiam**).
- [ ] Giải thích quy trình hai giai đoạn tiền huấn luyện + tinh chỉnh theo tác vụ, chuyển giao zero-shot của CLIP và truy vấn ảnh ghép mức đối tượng (`OE-NET`).

**Câu hỏi luyện tập**

1. Một bộ ba $(a, p, n)$ có $d(a, p) = 0.4$, $d(a, n) = 0.7$ và lề $m = 0.5$ (theo bình phương khoảng cách $L_2$). Tính triplet loss $\mathcal{L} = \max(0, d(a, p) - d(a, n) + m)$.
2. Vì sao một CNN phân loại cross-entropy chuẩn cần điều chỉnh hoặc tinh chỉnh metric cho bài toán truy vấn thực thể tập mở (open-set instance retrieval)?

> [!example]- Đáp án
> 1. $\mathcal{L} = \max(0, 0.4 - 0.7 + 0.5) = 0.2 > 0$, nên bộ ba vẫn kích hoạt gradient để đẩy $n$ ra xa $a$ hơn so với $p$.
> 2. Bài toán phân loại học cách tách các lớp huấn luyện biết trước chứ không tách từng thực thể chưa từng thấy lúc kiểm thử; tinh chỉnh bằng contrastive/triplet/metric loss giúp định hình không gian embedding để các ảnh cùng thực thể cụm sát nhau bất kể lớp mới.

## Bài 7.1 — Tìm kiếm tương tác với phản hồi liên quan

Ghi chú: [[vi/Library/information-retrieval/interactive-search|Bài 7.1]]

**Danh sách kiểm tra**

- [ ] Vẽ kiến trúc vòng lặp đóng của relevance feedback (RF) và giải thích vai trò nối liền đặc trưng mức thấp với khái niệm mức cao của người dùng.
- [ ] Viết và so sánh **Optimal Query**, **Standard Rocchio** ($\alpha, \beta, \gamma = 1, 0.75, 0.25$), **Ide Regular** và **Ide "Dec Hi"**.
- [ ] Giải thích **Pseudo / Blind Relevance Feedback**, ràng buộc Boolean và **query drift** (như `copper mines` $\to$ `Chile`).
- [ ] Phân biệt các kiến trúc phản hồi ngôn ngữ tự nhiên cho tìm kiếm thời trang/ảnh (CLIP combiners, CoSMo, FashionVLP) và truy vấn ảnh hội thoại nhiều lượt.

**Câu hỏi luyện tập**

1. Cho $\vec{q} = (1, 0)$, tài liệu liên quan $\vec{d}_1 = (0.8, 0.6)$, $\vec{d}_2 = (0.6, 0.8)$ và tài liệu không liên quan $\vec{d}_3 = (0, 1)$, tính $\vec{q}'$ theo Standard Rocchio ($\alpha=1, \beta=0.75, \gamma=0.25$).
2. Ide "Dec Hi" khác Ide Regular ở điểm nào khi xử lý phản hồi âm?

> [!example]- Đáp án
> 1. $\vec{q}' = (1, 0) + \frac{0.75}{2}(1.4, 1.4) - \frac{0.25}{1}(0, 1) = (1, 0) + (0.525, 0.525) - (0, 0.25) = (1.525, 0.275)$.
> 2. Ide Regular cộng toàn bộ vector không liên quan được đánh dấu (không chia cỡ tập), còn Ide "Dec Hi" chỉ trừ đúng **một** vector không liên quan có thứ hạng cao nhất ($|D^-| = 1$).

## Bài 7.2 — Tìm kiếm tương tác & Phản hồi liên quan cho truy xuất đa phương tiện

Ghi chú: [[vi/Library/information-retrieval/interactive-search-and-relevance-feedback|Bài 7.2]]

**Danh sách kiểm tra**

- [ ] So sánh phản hồi tường minh (explicit), ngầm định (implicit) và giả lập (pseudo) trên embedding văn bản và đa phương tiện.
- [ ] Đối chiếu bốn họ RF CBIR cổ điển: gán trọng số lại (MARS), học metric Mahalanobis (MindReader), **tìm kiếm đích Bayes (PicHunter)** và **SVM Active Learning** (chọn mẫu gần biên).
- [ ] Giải thích pseudo-feedback thị giác và xếp hạng lại trên đồ thị: **AQE**, **$\alpha$QE**, **DBA**, diffusion và **$k$-reciprocal re-ranking**, cùng cách chống query drift (verified QE, inliers).
- [ ] Phân tích ràng buộc vòng lặp dưới một giây với chỉ mục ANN (IVF, PQ, HNSW): phương pháp nào chỉ đổi vector truy vấn so với phương pháp đòi hỏi dựng lại chỉ mục.
- [ ] Giải thích **đánh giá phần dư (residual evaluation)** (loại bỏ các kết quả dương đã thấy) và vì sao đánh giá lại trên các ảnh đã chấm điểm làm phồng kết quả.

**Câu hỏi luyện tập**

1. Vì sao Rocchio và $\alpha$QE có thể chạy ngay trên chỉ mục HNSW/IVF hiện có mà không cần dựng lại chỉ mục, trong khi MindReader hay tinh chỉnh encoder thì không?
2. Trên danh sách top-3 vòng 1 là `[R, N, R]` (trong tập có tổng $4$ ảnh liên quan), danh sách vòng 2 trả về `[R_1, R_2, R_new, N]`. Theo **residual evaluation**, `P@2` ở vòng 2 bằng bao nhiêu?

> [!example]- Đáp án
> 1. Rocchio và $\alpha$QE chỉ cập nhật vector truy vấn $\vec{q}'$ và truy vấn lại trên các vector cơ sở dữ liệu giữ nguyên; MindReader đổi ma trận khoảng cách $M$ còn tinh chỉnh encoder làm thay đổi embedding trong cơ sở dữ liệu, phá vỡ cấu trúc hình học của chỉ mục dựng sẵn.
> 2. Loại bỏ các ảnh dương đã thấy $R_1, R_2$ còn lại `[R_new, N]` trong tập phần dư, nên `P@2` trên các ảnh chưa thấy là $1/2 = 0.5$.

## Bài 8.1 — Truy xuất ảnh kết hợp

Ghi chú: [[vi/Library/information-retrieval/composed-image-retrieval|Bài 8.1]]

**Danh sách kiểm tra**

- [ ] Phát biểu bài toán **Composed Image Retrieval (CIR)**: $q = (I_{\text{ref}}, T_{\text{mod}})$ và giải thích điểm mù khi cộng tuyến tính hay nội suy SLERP trực tiếp trên CLIP (như suy sụp phủ định).
- [ ] So sánh kiến trúc dual-encoder và cross-encoder cho CIR, và tóm tắt các mô hình có giám sát tiêu biểu (**TIRG** gated residual, **VAL**, **CoSMo**, **CLIP4Cir**, **CASE**, **ConeSep**).
- [ ] Phân biệt bốn hướng **zero-shot CIR**: đảo ngược văn bản (**Pic2Word**, **SEARLE**, **LinCIR**), quy trình VLM/LLM không cần huấn luyện (**CIReVL**, **GRB**), dữ liệu bộ ba tổng hợp (**CompoDiff**) và MLLM embedder.
- [ ] So sánh các bộ chuẩn (**FashionIQ**, **CIRR**, **CIRCO**) cùng thước đo (`Recall@K`, `Recall_subset@K`, `mAP@K`), và giải thích hiện tượng âm tính giả làm méo Recall đơn đích.

**Câu hỏi luyện tập**

1. Vì sao **CIRCO** đưa ra `mAP@K` với nhiều ảnh đích đúng được gán nhãn thay vì chỉ dùng `Recall@K` như FashionIQ?
2. Nêu ý tưởng cổng (gating) + phần dư (residual) của **TIRG** và giải thích vì sao phép cộng tuyến tính thuần túy dễ hỏng với các chỉnh sửa nhỏ.

> [!example]- Đáp án
> 1. Bộ sưu tập thực tế thường có nhiều ảnh thỏa mãn $(I_{\text{ref}}, T_{\text{mod}})$; `Recall@K` đơn đích phạt cả khi hệ thống tìm đúng ảnh hợp lệ nhưng không được gán nhãn, còn `mAP@K` đa đích thưởng cho việc đưa mọi ảnh đúng lên đầu.
> 2. TIRG tính $f_{\text{gate}} \odot \phi_x + f_{\text{res}}$, giữ bản sao có cổng của ảnh tham chiếu đồng thời cộng phần thay đổi học được; điều này bảo toàn các chi tiết thị giác không đổi tốt hơn phép cộng không ràng buộc.

## Bài 8.2 — Truy vấn ảnh dựa trên phác thảo

Ghi chú: [[vi/Library/information-retrieval/sketch-based-image-retrieval|Bài 8.2]]

**Danh sách kiểm tra**

- [ ] Phát biểu SBIR như bài toán xếp hạng liên phương thức và nêu bốn thách thức cốt lõi: khoảng cách miền (domain gap), mức trừu tượng, biến thiên phong cách vẽ và khan hiếm dữ liệu.
- [ ] Theo dõi tiến trình từ bản đồ biên + GF-HOG + BoVW đến **FG-SBIR** dùng mạng Siamese/Triplet (*Sketch Me That Shoe*, *DSSA*, *SketchMate*).
- [ ] Định nghĩa **Zero-Shot SBIR (ZS-SBIR)** và Generalized ZS-SBIR, cùng các thiết kế tiêu biểu (*Doodle to Search*, *SAKE* chống quên thảm họa bằng chưng cất tri thức, *ZSE*, *CLIP for All Things*).
- [ ] Phân biệt SBIR mức đối tượng với **SBIR mức cảnh (Scene-Level SBIR)** (*SceneSketcher*, *Partially Does It* với optimal transport) và truy vấn kết hợp phác thảo + văn bản.

**Câu hỏi luyện tập**

1. Trong ZS-SBIR, vì sao tinh chỉnh thuần túy mạng tiền huấn luyện trên các cặp phác thảo–ảnh thuộc lớp đã thấy lại làm giảm mạnh kết quả ở lớp chưa thấy, và *SAKE* khắc phục thế nào?
2. Vì sao SBIR mức cảnh khó hơn SBIR đơn đối tượng?

> [!example]- Đáp án
> 1. Tinh chỉnh thuần túy gây quên thảm họa (catastrophic forgetting) tri thức ngữ nghĩa tổng quát; *SAKE* bảo toàn cấu trúc ngữ nghĩa của mô hình thầy tiền huấn luyện qua knowledge distillation song song với căn chỉnh liên phương thức.
> 2. Cảnh gồm nhiều đối tượng tương tác, ràng buộc bố cục không gian và các nét vẽ dang dở/khuyết thiếu, đòi hỏi khớp đồ thị đối tượng hoặc tương ứng từng vùng thay vì một vector lớp đơn lẻ.

## Bài 8.3 — Đồ thị tri thức & Tạo sinh tăng cường truy xuất

Ghi chú: [[vi/Library/information-retrieval/knowledge-graphs-and-rag|Bài 8.3]]

**Danh sách kiểm tra**

- [ ] Giải thích vì sao LLM đứng độc lập dễ bị ảo giác (hallucination), lỗi thời tri thức và thiếu kiểm soát quyền truy cập, và cách **RAG** khắc phục.
- [ ] Định nghĩa bộ ba đồ thị tri thức $(h, r, t)$, các mô hình embedding (TransE, DistMult, ComplEx, RotatE) và suy luận đa bước (multi-hop).
- [ ] Trình bày quy trình RAG hoàn chỉnh: chia đoạn (chunking), truy xuất từ vựng + vector + lai (**RRF**), xếp hạng lại bằng cross-encoder và dựng prompt có trích dẫn.
- [ ] So sánh Vector RAG, **GraphRAG** (trích xuất thực thể, tóm tắt cộng đồng, duyệt đa bước) và **Multimodal RAG** (truy xuất ảnh trang như ColPali, KB-VQA).
- [ ] Phân biệt thước đo truy xuất (`Recall@K`, `MRR`, `nDCG@K`) với thước đo sinh câu trả lời (faithfulness, answer relevance, context precision/recall).

**Câu hỏi luyện tập**

1. Vì sao **GraphRAG** vượt trội Vector RAG chia đoạn đơn thuần ở các truy vấn tổng hợp toàn cục hoặc suy luận bắc cầu nhiều bước?
2. Tính điểm Reciprocal Rank Fusion ($k = 60$) cho một đoạn văn đứng hạng #2 theo BM25 và hạng #4 theo tìm kiếm vector.

> [!example]- Đáp án
> 1. Truy xuất đoạn văn chỉ khớp độ tương đồng cục bộ độc lập từng đoạn nên khó tổng hợp thông tin rải rác nhiều tài liệu hoặc chuỗi quan hệ nhiều bước; GraphRAG mô hình hóa tường minh quan hệ thực thể và tóm tắt cộng đồng phân cấp.
> 2. $\text{RRF} = \frac{1}{60 + 2} + \frac{1}{60 + 4} = \frac{1}{62} + \frac{1}{64} \approx 0.01613 + 0.01563 = 0.03175$.

## Bài 9 — Tìm kiếm từ vựng và Tìm kiếm vector

Ghi chú: [[vi/Library/information-retrieval/lexical-vs-vector-search|Bài 9]]

**Danh sách kiểm tra**

- [ ] Nhận diện điểm yếu của tìm kiếm từ vựng thuần túy (lệch từ vựng, đồng nghĩa, đa ngôn ngữ) và tìm kiếm vector thuần túy (mã định danh chính xác, số phiên bản như `iPhone 15` vs. `14`, phủ định).
- [ ] Viết công thức **BM25** và giải thích bão hòa tần suất từ ($k_1$) cùng chuẩn hóa độ dài tài liệu ($b$).
- [ ] So sánh các chỉ mục ANN vector: **Flat** (chính xác, tốn RAM/độ trễ), **IVF** (`nlist`, `nprobe`), **PQ** (nén lượng tử hóa tích), và **HNSW** (đồ thị thế giới nhỏ đa tầng, `M`, `efConstruction`, `efSearch`).
- [ ] Phân biệt **Min-Max Convex Combination**, **CombSUM / CombMNZ** và **Reciprocal Rank Fusion (RRF)**, cùng bước xếp hạng lại bằng cross-encoder.

**Câu hỏi luyện tập**

1. Lưu $10^6$ vector float32 $768$ chiều trong chỉ mục Flat tốn bao nhiêu bộ nhớ thô? Nếu PQ chia $768$ chiều thành $m = 64$ không gian con với $256$ tâm cụm ($1$ byte/mã), kích thước vector nén và tỉ lệ nén là bao nhiêu?
2. Vì sao RRF thường được ưa chuộng hơn phép cộng điểm thô khi hợp nhất BM25 và cosine similarity?

> [!example]- Đáp án
> 1. Thô: $10^6 \times 768 \times 4\text{ B} = 3{,}072{,}000{,}000\text{ B} \approx 3.07\text{ GB}$ ($\approx 2.86\text{ GiB}$). PQ chỉ lưu $64\text{ byte}$ mỗi vector thay vì $3{,}072\text{ byte}$ (nén $48\times$, khoảng $64\text{ MB}$ cho $10^6$ mã cộng bảng tâm nhỏ).
> 2. Điểm BM25 không bị chặn trên ($[0, \infty)$) trong khi cosine nằm trong $[-1, 1]$; RRF chỉ phụ thuộc thứ hạng nên bất biến với thang đo khác nhau.

## Các cặp dễ nhầm lẫn

| Cặp | Khác nhau ở đâu | Ghi chú |
| --- | --- | --- |
| IR và cơ sở dữ liệu | văn bản tự do, xếp hạng theo độ liên quan và dữ liệu có cấu trúc, trả lời chính xác | [[vi/Library/information-retrieval/introduction\|B1]] |
| khoảng cách từ vựng và ngữ nghĩa | dạng từ khác nhau và từ khác nhau, nghĩa liên quan | [[vi/Library/information-retrieval/introduction\|B1]] |
| nhu cầu thông tin và truy vấn | điều người dùng muốn và những từ được gõ | [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval\|B2]] |
| precision và recall | tỉ lệ kết quả liên quan và tỉ lệ tài liệu liên quan được tìm thấy | [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval\|B2]] |
| df và TF | số tài liệu chứa term và số lần xuất hiện trong một tài liệu | [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval\|B2]] |
| cosine và khoảng cách Euclid | so hướng và phạt tài liệu dài | [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval\|B2]] |
| bộ dò và bộ mô tả | điểm khóa ở đâu và mảnh ảnh trông thế nào | [[vi/Library/information-retrieval/local-features\|B3.1]] |
| LoG và DoG | bộ dò đốm và xấp xỉ nhanh của nó | [[vi/Library/information-retrieval/local-features\|B3.1]] |
| đặc trưng toàn cục và cục bộ | một vectơ cho cả ảnh và một vectơ cho mỗi điểm khóa | [[vi/Library/information-retrieval/bag-of-visual-features\|B3.2]] |
| AP nội suy 11 điểm và MAP | precision ở các mức recall cố định và precision tại mỗi tài liệu liên quan, lấy trung bình trên các truy vấn | [[vi/Library/information-retrieval/evaluation-of-ir-systems\|B4]] |
| DCG và NDCG | mức lợi có chiết khấu và như trên chia cho DCG lý tưởng | [[vi/Library/information-retrieval/evaluation-of-ir-systems\|B4]] |
| NNDR nhỏ và lớn | cặp khớp đáng tin và cặp khớp mơ hồ | [[vi/Library/information-retrieval/feature-matching\|B5.1]] |
| DLT và RANSAC | khớp homography với mọi cặp và tìm các cặp đồng thuận | [[vi/Library/information-retrieval/feature-matching\|B5.1]] |
| contrastive và triplet loss | cặp có lề và bộ ba neo–dương–âm có lề | [[vi/Library/information-retrieval/image-encoding\|B6]] |
| Rocchio, Ide Regular và Dec-Hi | trung bình, tổng, và chỉ tài liệu không liên quan đứng đầu | [[vi/Library/information-retrieval/interactive-search\|B7.1]] |
| phản hồi tường minh và giả | người dùng đánh dấu và giả định kết quả đầu là liên quan | [[vi/Library/information-retrieval/interactive-search\|B7.1]] |
| bộ mã hóa kép và hợp nhất | riêng rẽ, nhanh, lập chỉ mục được và cùng nhau, chính xác, chậm | [[vi/Library/information-retrieval/composed-image-retrieval\|B8.1]] |
| ZS-SBIR và ZS-SBIR tổng quát | chỉ lớp chưa thấy và trộn lớp đã thấy với chưa thấy | [[vi/Library/information-retrieval/sketch-based-image-retrieval\|B8.2]] |
| tính trung thành và tính đúng | bám theo đoạn văn và thực sự đúng | [[vi/Library/information-retrieval/knowledge-graphs-and-rag\|B8.3]] |
| gộp điểm và RRF | cần điểm đã chuẩn hóa và chỉ dùng thứ hạng | [[vi/Library/information-retrieval/lexical-vs-vector-search\|B9]] |
| chỉ mục và bộ mã hóa | giải quyết bộ nhớ và tốc độ và quyết định thế nào là "giống" | [[vi/Library/information-retrieval/lexical-vs-vector-search\|B9]] |

## Bảng công thức

$$
\text{tf-idf}_{t,d} = (1 + \log_{10} \text{tf}_{t,d}) \cdot \log_{10}\!\left(\frac{N}{\text{df}_t}\right), \qquad \cos(\mathbf{q}, \mathbf{d}) = \frac{\mathbf{q} \cdot \mathbf{d}}{\|\mathbf{q}\|_2 \|\mathbf{d}\|_2}
$$

$$
\text{BM25}(q, d) = \sum_{t \in q} \text{IDF}(t) \cdot \frac{f_{t,d}(k_1 + 1)}{f_{t,d} + k_1 \left(1 - b + b \frac{|d|}{\text{avgdl}}\right)}
$$

$$
R_{\text{Harris}} = \det(M) - \alpha (\operatorname{trace}(M))^2, \qquad k_{\text{RANSAC}} = \left\lceil \frac{\log(1 - p)}{\log(1 - w^s)} \right\rceil
$$

$$
P = \frac{\text{TP}}{\text{TP} + \text{FP}}, \qquad R = \frac{\text{TP}}{\text{TP} + \text{FN}}, \qquad F_1 = \frac{2PR}{P + R}, \qquad \text{AP} = \frac{1}{|R_{\text{total}}|} \sum_{k : d_k \in R} P@k
$$

$$
\text{DCG}@p = \text{rel}_1 + \sum_{i=2}^{p} \frac{\text{rel}_i}{\log_2 i}, \qquad \text{NDCG}@p = \frac{\text{DCG}@p}{\text{IDCG}@p}
$$

$$
\|\mathbf{u} - \mathbf{v}\|_2^2 = 2 - 2\langle \mathbf{u}, \mathbf{v} \rangle \quad (\|\mathbf{u}\|_2 = \|\mathbf{v}\|_2 = 1), \qquad \mathcal{L}_{\text{triplet}} = \max\!\left(0,\, d(a, p) - d(a, n) + m\right)
$$

$$
\vec{q}_{\text{Rocchio}} = \alpha \vec{q}_0 + \frac{\beta}{|D_r|} \sum_{\vec{d}_j \in D_r} \vec{d}_j - \frac{\gamma}{|D_{nr}|} \sum_{\vec{d}_k \in D_{nr}} \vec{d}_k, \qquad \text{RRF}(d) = \sum_{r \in \mathcal{R}} \frac{1}{k + \text{rank}_r(d)}
$$

Quay lại [[vi/Library/information-retrieval/index|Information Retrieval]].
