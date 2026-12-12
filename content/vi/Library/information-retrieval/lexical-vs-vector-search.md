---
title: Bài 9 — Tìm kiếm từ vựng và Tìm kiếm vector (Lexical Search vs. Vector Search)
note_id: information-retrieval-lexical-vs-vector-search
lang: vi
type: article
order: 90
sources:
  - Seminar-Lexical-vs-Vector-Search (local teaching source) (slides 1–44)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapters 6 and 11; Robertson & Zaragoza (2009); Thakur et al. (2021)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 9f4363ff8df3
tags:
  - information-retrieval
  - lexical-search
  - bm25
  - vector-search
  - ann
  - hybrid-search
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide chuyên đề Information Retrieval `Seminar-Lexical-vs-Vector-Search (local teaching source)` (44 slide). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, biến đổi chi tiết và code Python được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]]: chỉ mục đảo (inverted index), truy hồi Boolean, TF-IDF và độ tương đồng cosine.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Buổi seminar này nối các phần của môn học bằng một câu hỏi thực tế: một hệ thống tìm kiếm nên khớp **từ** (tìm kiếm từ vựng, BM25) hay khớp **nghĩa** (tìm kiếm vectơ bằng vectơ nhúng)? Không cách nào thắng ở mọi nơi. Khớp từ không có đối thủ với mã chính xác, tên riêng, số phiên bản và phủ định; tìm kiếm vectơ thắng với từ đồng nghĩa, diễn đạt lại, và tìm kiếm giữa các ngôn ngữ hay giữa văn bản và ảnh. Bài giải thích **BM25**, cải tiến chuẩn của TF-IDF; vì sao so lần lượt từng vectơ sẽ hết bộ nhớ, và các chỉ mục xấp xỉ (**IVF**, **PQ**, **HNSW**) khắc phục điều đó; và cách kết hợp hai loại kết quả (**tìm kiếm lai**) bằng gộp điểm hoặc **Reciprocal Rank Fusion**, có thể thêm một bộ xếp hạng lại cross-encoder. Bài kết thúc bằng một danh sách kiểm tra thiết kế áp dụng được cho mọi dự án tìm kiếm.

Trong kế hoạch giảng dạy của đề cương Information Retrieval (§5), bài seminar này nối liền phần nền tảng truy hồi và lập chỉ mục văn bản (S04/S07/S09) với **tìm kiếm vector** (vector search) hiện đại và **tìm kiếm lai** (hybrid retrieval) (S1–S3). Xuất phát từ câu hỏi ở trang bìa — *vượt ra ngoài TF-IDF và FAISS vét cạn (brute-force)* (S1) — bài giảng đi theo kế hoạch 6 phần: (1) động lực, (2) chọn phương pháp tìm kiếm theo dữ liệu, (3) tìm kiếm từ vựng (TF-IDF, BM25, Elasticsearch), (4) tìm kiếm vector (Flat, IVF, PQ, HNSW, FAISS), (5) tìm kiếm lai và hợp nhất danh sách (hybrid and fusion), và (6) tổng kết thiết kế hệ thống (S2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao không có phương pháp tìm kiếm từ vựng hay embedding nào thắng trên mọi loại truy vấn, và đọc hiểu kết quả chuẩn đánh giá zero-shot từ BEIR;
- tính dung lượng bộ nhớ của chỉ mục `Flat` vét cạn và giải thích vì sao cần tìm kiếm láng giềng gần đúng (ANN) ở quy mô lớn;
- trình bày và diễn giải công thức chấm điểm BM25, đối chiếu cơ chế bão hòa tần suất từ (term-frequency saturation) và chuẩn hóa độ dài tài liệu với TF-IDF thuần;
- phân biệt các hướng mở rộng sau BM25 (BM25F, RM3, doc2query, SPLADE) và giải thích vì sao tiếng Việt cần tách từ (word segmentation) trước khi lập chỉ mục từ vựng;
- so sánh tìm kiếm chính xác `Flat` với `IVF-Flat`, `IVF-PQ` (cùng lượng tử hóa vô hướng/nhị phân), và `HNSW` về bộ nhớ, độ phủ (recall), chi phí dựng chỉ mục và tham số tinh chỉnh;
- kết hợp danh sách xếp hạng từ vựng và vector dày đặc bằng hợp nhất theo điểm (chuẩn hóa min-max, tổ hợp lồi, CombSUM, CombMNZ) hoặc hợp nhất theo hạng (Reciprocal Rank Fusion, RRF), và đặt bước xếp hạng lại bằng cross-encoder hai giai đoạn vào đúng vị trí trong đường ống xử lý.

**Lộ trình.**

1. Vì sao không phương pháp nào thắng tuyệt đối; bằng chứng từ BEIR; khi nào tìm kiếm vectơ vét cạn thất bại (§1).
2. Tìm kiếm từ vựng: TF-IDF, BM25, các mở rộng, tách từ tiếng Việt (§2).
3. Tìm kiếm vectơ: Flat, IVF, lượng tử hóa, HNSW (§3).
4. Tìm kiếm lai: gộp điểm, RRF, xếp hạng lại bằng cross-encoder (§4).
5. Danh sách kiểm tra thiết kế hệ thống (§5).
6. Code Python cho BM25, tìm kiếm vectơ và gộp kết quả (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] (TF-IDF, chỉ mục ngược, cosine) và [[vi/Library/information-retrieval/image-encoding|Bài 6]] (vectơ nhúng, FAISS). [[vi/Library/information-retrieval/knowledge-graphs-and-rag|Bài 8.3]] đã dùng RRF.

## 1. Động lực và lựa chọn theo dữ liệu

### 1.1 Bối cảnh môn học và điểm yếu của từng phương pháp tìm kiếm

Slide 3 kết nối những mảnh ghép đã học trong Information Retrieval và đặt bước tiến hôm nay cho mỗi nhánh (S3):

- **Tìm kiếm văn bản:** Tuần 2 học truy hồi Boolean, TF-IDF và chỉ mục đảo ([[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]]); Bài tập 1 kết hợp Whoosh với Streamlit.
- **Tìm kiếm ảnh:** Tuần 3 học SIFT và Túi từ thị giác (Bag of Visual Words — BoVW); Tuần 5 học láng giềng gần nhất và FLANN; Tuần 7 kết hợp đặc trưng CLIP với FAISS.
- **Xung quanh hệ thống:** Tuần 4 học đánh giá (precision, recall, mAP), và Tuần 8 học phản hồi liên quan (relevance feedback).

Mỗi phương pháp tìm kiếm đều thất bại ở một chỗ nào đó, nên ta cần hiểu cả hai hướng tiếp cận (S4):

| Phương pháp | Tình huống thất bại | Ví dụ trên slide |
| --- | --- | --- |
| **Tìm kiếm embedding (vector)** | Mã lỗi và định danh chính xác | `error 0x80070005` |
| **Tìm kiếm embedding (vector)** | Gần trong không gian embedding, nhưng sai phiên bản/token | `"iPhone 15"` trả về `"iPhone 14"` |
| **Tìm kiếm embedding (vector)** | Phủ định | `"laptop without a dedicated GPU"` |
| **Tìm kiếm từ khóa (lexical)** | Không trùng từ nào | `"movie about a ship that sinks after hitting an iceberg"` |
| **Tìm kiếm từ khóa (lexical)** | Từ đồng nghĩa | `"car"` so với `"automobile"` |
| **Tìm kiếm từ khóa (lexical)** | Truy vấn đa ngôn ngữ | Truy vấn tiếng Việt, tài liệu tiếng Anh |

> [!note] Bổ sung (Supplementary) — vì sao embedding hay vấp ở phủ định và số hiệu phiên bản
> Bộ mã hóa song song (bi-encoder) nén toàn bộ truy vấn thành một vector dày đặc duy nhất. Các cụm như `"iPhone 15"` và `"iPhone 14"` xuất hiện trong ngữ cảnh gần như giống hệt nhau trên tập huấn luyện, nên vector của chúng nằm rất sát nhau. Tương tự, `"without a dedicated GPU"` vẫn kích hoạt vùng ngữ nghĩa `"dedicated GPU"`, khiến các tài liệu nhấn mạnh việc có GPU rời đạt độ tương đồng cosine cao.

### 1.2 Vì sao BM25 vẫn bền vững: chuẩn đánh giá BEIR

Vì sao một công thức từ thập niên 1990 vẫn được dùng rộng rãi trong các hệ thống tìm kiếm thực tế (S5)?

- **BM25** bắt nguồn từ hệ thống Okapi (**TREC-3, năm 1994**) (S5).
- Trên bộ chuẩn đánh giá **BEIR** (Thakur et al., 2021) — đánh giá mô hình truy hồi theo kiểu zero-shot trên nhiều miền dữ liệu mới không qua huấn luyện riêng — BM25 đạt kết quả ngang bằng hoặc vượt nhiều bộ truy hồi dày đặc (dense retriever) (S5).
- Slide 5 trích lại **Bảng 2** từ Thakur et al. (2021), báo cáo chỉ số **nDCG@10** trên MS MARCO (cùng miền) và 18 tập dữ liệu đánh giá (TREC-COVID, BioASQ, NFCorpus, NQ, HotpotQA, FiQA-2018, Signal-1M (RT), TREC-NEWS, Robust04, ArguAna, Touché-2020, CQADupStack, Quora, DBPedia, SCIDOCS, FEVER, Climate-FEVER, SciFact), so sánh Lexical (`BM25`), Sparse (`DeepCT`, `SPARTA`, `docT5query`), Dense (`DPR`, `ANCE`, `TAS-B`, `GenQ`), Late-Interaction (`ColBERT`) và Re-ranking (`BM25+CE`) (S5).
- Ở dòng tổng kết (**Avg. Performance vs. BM25** trên Slide 5), nhiều mô hình neural kém BM25 khi chạy zero-shot (`DPR`: $-47.7\%$, `DeepCT`: $-27.9\%$, `SPARTA`: $-20.3\%$, `ANCE`: $-7.4\%$, `GenQ`: $-3.6\%$, `TAS-B`: $-2.8\%$), trong khi mở rộng tài liệu (`docT5query`: $+1.6\%$), tương tác muộn (`ColBERT`: $+2.5\%$) và xếp hạng lại bằng cross-encoder (`BM25+CE`: $+11\%$) vượt BM25 trên trung bình (S5).
- Vì hai cách tiếp cận bổ trợ lẫn nhau, chúng đang hội tụ ở giữa: các cơ sở dữ liệu vector thêm tìm kiếm từ khóa, còn các bộ máy tìm kiếm văn bản thêm tìm kiếm $k$-NN (S5).

### 1.3 Nơi tìm kiếm vector vét cạn bị vỡ trận

Với chỉ mục `Flat` (vét cạn) lưu $N$ vector số chiều $d = 768$ ở kiểu dấu phẩy động 32-bit (`float32`, 4 byte mỗi phần tử), lượng bộ nhớ thô cho các vector là $N \times 768 \times 4$ byte (S6):

| Quy mô ($N$ vector) | Bộ nhớ `Flat` thô ($N \times 768 \times 4$ B) | Ví dụ |
| --- | --- | --- |
| 1 triệu ($10^6$) | **3 GB** | Tập dữ liệu vừa/nhỏ |
| 100 triệu ($10^8$) | **307 GB** | Chỉ mục lớn trong thực tế |
| 5.85 tỷ ($5.85 \times 10^9$) | **18 TB** | LAION-5B |

Từ đó rút ra hai kết luận (S6):

1. **Bộ nhớ và chi phí bị nghẽn trước, chứ không phải tốc độ.**
2. **Các embedding vốn đã là biểu diễn gần đúng** của ngữ nghĩa, nên đánh đổi một phần nhỏ độ phủ (recall) để tiết kiệm lớn về bộ nhớ và tốc độ thường là hợp lý.

> [!example] Bổ sung (Supplementary) — kiểm chứng các con số bộ nhớ ở Slide 6
> Mỗi vector `float32` 768 chiều chiếm $768 \times 4 = 3{,}072$ byte.
> - $10^6 \times 3{,}072\text{ B} = 3.072 \times 10^9\text{ B} \approx 3.07\text{ GB}$ (hệ thập phân) hay $2.86\text{ GiB}$ (hệ nhị phân), được làm tròn thành **3 GB** trên slide.
> - $10^8 \times 3{,}072\text{ B} = 3.072 \times 10^{11}\text{ B} \approx \mathbf{307\text{ GB}}$.
> - $5.85 \times 10^9 \times 3{,}072\text{ B} = 1.797 \times 10^{13}\text{ B} \approx \mathbf{18\text{ TB}}$.

### 1.4 Lựa chọn theo dữ liệu và sự dịch chuyển từ BoVW sang CLIP

Ghép loại dữ liệu và truy vấn với công cụ truy hồi phù hợp (S7):

| Dữ liệu hoặc truy vấn của bạn có… | Lựa chọn phù hợp |
| --- | --- |
| Token chính xác do người dùng gõ: ID, tên riêng, mã sản phẩm | **Tìm kiếm từ vựng (Lexical search)** |
| Ngữ nghĩa, diễn đạt lại (paraphrase), truy vấn khác ngôn ngữ | **Tìm kiếm vector (Vector search)** |
| Ảnh, âm thanh, video, tìm ảnh bằng văn bản | **Tìm kiếm vector (Vector search)** |
| Điều kiện chính xác: ngày tháng, danh mục, giá | **Bộ lọc có cấu trúc (Structured filter)** |

Truy hồi văn bản đang trải qua đúng sự dịch chuyển kiến trúc đã từng diễn ra trong truy hồi ảnh (S8):

- **Tuần 3 (Bag of Visual Words):** ảnh → đặc trưng điểm chốt → gom cụm thành từ thị giác → biểu đồ BoW → chỉ mục đảo.
- **Tuần 7 (CLIP + FAISS):** ảnh hoặc văn bản → bộ mã hóa (CLIP Text/Image Encoder) → một vector $(f_Q, f_R^1, \dots, f_R^N)$ → láng giềng gần nhất trong FAISS.

> [!question]- Tự kiểm tra — chọn phương pháp
> - Cho một truy vấn mà tìm kiếm từ vựng thắng và một truy vấn mà tìm kiếm vectơ thắng. *Một mã sản phẩm chính xác hay "không phải X" (từ vựng); "cheap flight" so với trang ghi "low-cost airfare", hoặc truy vấn bằng ngôn ngữ khác (vectơ) (S4, S7).*
> - Một chỉ mục Flat cho 1 triệu vectơ float32 768 chiều cần bao nhiêu bộ nhớ? *1.000.000 × 768 × 4 byte ≈ 3,07 GB; với 100 triệu là khoảng 307 GB (S6).*

## 2. Tìm kiếm từ vựng: từ TF-IDF đến BM25 và các mở rộng

### 2.1 Nhắc lại quy trình TF-IDF và hai hạn chế của nó

Phần 1 đi sâu vào tìm kiếm từ vựng từ TF-IDF đến BM25 và các bộ máy tìm kiếm thực tế như Lucene và Elasticsearch (S9). Quy trình cổ điển bạn đã dùng là (S10):

$$\text{Documents} \longrightarrow \text{Tokenize} \longrightarrow \text{Inverted index} \longrightarrow \text{TF-IDF score} \longrightarrow \text{Ranked list}$$

Slide 10 nhắc lại trọng số TF-IDF chuẩn cho từ $x$ trong tài liệu $y$, với $\text{tf}_{x,y}$ là tần suất của $x$ trong $y$, $\text{df}_x$ là số tài liệu chứa $x$, và $N$ là tổng số tài liệu (S10):

$$
w_{x,y} = \text{tf}_{x,y} \times \log\left(\frac{N}{\text{df}_x}\right)
$$

TF-IDF thuần gặp **hai vấn đề cốt lõi** (S11):

1. **TF không có cận trên.** Tần suất thô tăng tuyến tính: xuất hiện 100 lần thì điểm cao gấp 100 lần xuất hiện 1 lần.
2. **Độ dài tài liệu được xử lý thô sơ.** Tài liệu dài tự nhiên có nhiều lần lặp từ hơn và có thể thắng chỉ vì dài.

### 2.2 BM25: công thức và cơ chế bão hòa tần suất từ

Trong Bài tập 1, bộ chấm điểm mặc định của Whoosh không phải TF-IDF thuần mà là **BM25** (S12). Với truy vấn $q$ và tài liệu $d$:

$$
\text{score}(q, d) = \sum_{t \in q} \text{IDF}(t) \cdot \frac{tf_{t,d} \cdot (k_1 + 1)}{tf_{t,d} + k_1 \cdot \left(1 - b + b \cdot \frac{|d|}{\text{avgdl}}\right)}
$$

trong đó $tf_{t,d}$ là số lần xuất hiện của từ $t$ trong tài liệu $d$, $|d|$ là độ dài của $d$, và $\text{avgdl}$ là độ dài tài liệu trung bình toàn tập (S12). Vai trò ba thành phần chính (S12):

- **$k_1$ (thường từ $1.2$ đến $2.0$):** điều khiển tốc độ các từ lặp lại ngừng cộng thêm điểm (bão hòa TF).
- **$b$ (thường là $0.75$):** điều khiển mức độ hiệu chỉnh theo độ dài tài liệu; đặt $b = 0$ sẽ tắt chuẩn hóa độ dài.
- **$\text{IDF}(t)$:** từ hiếm có trọng số cao hơn, tương tự TF-IDF.

Slide 13 vẽ biểu đồ phần điểm đóng góp bởi một từ khi $tf$ tăng từ $1$ đến $10$ (xét $|d| = \text{avgdl}$, tức hệ số độ dài bằng $1$) (S13):

- **Raw TF** tăng tuyến tính không giới hạn ($1, 2, \dots, 10$).
- **Co giãn logarit** ($1 + \ln(\text{TF})$, đã học ở Tuần 2) làm tăng chậm lại, đạt $\approx 3.30$ tại $tf = 10$, nhưng vẫn không có cận trên hữu hạn.
- **BM25 ($k_1 = 1.2$)** bão hòa nghiêm ngặt dưới ngưỡng $k_1 + 1 = 2.2$: khi $tf \to \infty$, $\frac{tf \cdot (k_1 + 1)}{tf + k_1} \to k_1 + 1$. Tại $tf = 10$, thừa số này đã đạt $\frac{10 \times 2.2}{10 + 1.2} \approx 1.96$, nên bản sao thứ 10 của một từ hầu như không cộng thêm gì (S13).

> [!note] Bổ sung (Supplementary) — IDF chuẩn trong BM25 và trực giác chuẩn hóa độ dài
> Dù slide viết gọn $\text{IDF}(t)$, công thức Robertson–Sparck Jones / Okapi thường dùng là $\ln\left(\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5} + 1\right)$ (biến thể $+1$ được dùng trong Lucene và `rank_bm25` để bảo đảm IDF không âm ngay cả khi $\text{df}_t > N/2$). Quan sát hệ số độ dài $1 - b + b \cdot \frac{|d|}{\text{avgdl}}$: nếu $d$ dài gấp đôi trung bình ($|d|/\text{avgdl} = 2$) và $b = 0.75$, hệ số là $1.75$, làm mẫu số phình lên nên cùng một $tf$ sẽ cho điểm thấp hơn so với tài liệu có độ dài trung bình.

### 2.3 Sau BM25: trường dữ liệu, mở rộng và mô hình thưa học được

Slide 14 điểm qua năm bước tiến trong truy hồi từ vựng hiện đại (S14):

1. **BM25:** TF bão hòa kèm hiệu chỉnh độ dài.
2. **BM25F:** gán trọng số riêng cho `title`, `body` và các trường khác.
3. **Mở rộng truy vấn (Query expansion — RM3):** bổ sung từ ngữ từ các kết quả đứng đầu quay lại truy vấn, giống phản hồi Rocchio ở Tuần 8.
4. **Mở rộng tài liệu (Document expansion — doc2query):** một mô hình sinh viết ra các truy vấn có khả năng xảy ra cho từng tài liệu rồi gắn vào tài liệu đó.
5. **Biểu diễn thưa học được (Learned sparse — SPLADE):** mô hình học trọng số của từng từ trên từ điển nhưng vẫn chạy trên chỉ mục đảo truyền thống.

Slide 15 đối chiếu **mở rộng truy vấn** và **mở rộng tài liệu** qua sơ đồ `Doc2query` (Nogueira et al., 2019) (S15):

- **Mở rộng truy vấn (Query expansion)** biến đổi **truy vấn tại thời điểm tìm kiếm** (làm tăng độ trễ mỗi truy vấn).
- **Mở rộng tài liệu (Document expansion)** biến đổi **tài liệu một lần duy nhất, tại thời điểm lập chỉ mục**. Trong hình minh họa của Nogueira et al. (2019) trên Slide 15, một tài liệu đầu vào (*"Researchers are finding that cinnamon reduces blood sugar levels naturally when taken daily..."*) đi qua `Doc2query` để sinh ra truy vấn dự đoán (*"does cinnamon lower blood sugar?"*); ghép hai phần thành *Expanded Doc* rồi lập chỉ mục giúp truy vấn của người dùng (*"foods and supplements to lower blood sugar"*) khớp được các từ vốn không xuất hiện nguyên văn trong đoạn gốc (S15).

### 2.4 Tách từ tiếng Việt và các bộ máy tìm kiếm từ vựng

Xử lý văn bản trong tìm kiếm từ vựng phụ thuộc mạnh vào ngôn ngữ. Slide 16 minh họa vì sao **văn bản tiếng Việt cần tách từ (word segmentation)** (S16):

- Câu đầu vào: *"Học sinh học sinh học"*.
- **Tách theo khoảng trắng:** `Học` | `sinh` | `học` | `sinh` | `học` $\to$ 5 token âm tiết rời rạc, làm mất nghĩa gốc.
- **Có tách từ:** `Học_sinh` (*student*) | `học` (*study*) | `sinh_học` (*biology*) $\to$ 3 từ ghép giữ đúng ngữ nghĩa (S16).
- Công cụ thực tế (S16): các bộ phân tích NLP như `VnCoreNLP`, `underthesea`, `pyvi`. Do **Elasticsearch không có bộ phân tích tiếng Việt tích hợp sẵn**, ta phải tách từ trước khi đưa vào chỉ mục hoặc cài thêm plugin (S16).

Slide 17 phân loại **hệ sinh thái bộ máy tìm kiếm từ vựng** thành bốn nhóm (S17):

| Nhóm | Bộ máy / công cụ |
| --- | --- |
| **Thư viện lõi** | Apache Lucene |
| **Máy chủ tìm kiếm trên Lucene** | Elasticsearch, OpenSearch, Solr |
| **Các bộ máy khác** | Tantivy (Rust), Pyserini (nghiên cứu), Meilisearch, Typesense (ứng dụng nhỏ) |
| **Bên trong cơ sở dữ liệu** | PostgreSQL full-text search, SQLite FTS5 |

Slide 18 đi sâu vào **Elasticsearch** (S18):

- Là máy chủ tìm kiếm phân tán xây trên **Apache Lucene**.
- Tài liệu là JSON; mỗi trường văn bản đi qua một **analyzer** (tách token, chuẩn hóa, từ dừng/stemming) rồi vào **chỉ mục đảo**.
- Cách chấm điểm mặc định là **BM25**.
- Như minh họa trong sơ đồ cụm máy chủ trên Slide 18 (Master Node, Data Node, Ingest Node), một chỉ mục (ví dụ 30 GB) được chia thành các **shard** (ví dụ Shard A, Shard B, Shard C mỗi phần 10 GB) và sao chép sang các **replica** để mở rộng ngang qua nhiều máy (S18).

### 2.5 Tìm kiếm từ vựng: điểm mạnh, giới hạn và Demo 1

Slide 19 tổng hợp các đánh đổi của tìm kiếm từ vựng (S19):

| Điểm mạnh (`+`) | Giới hạn (`–`) |
| --- | --- |
| Khớp chính xác: ID, tên riêng, mã lỗi/sản phẩm | Lệch từ vựng (vocabulary mismatch) |
| Dễ giải thích vì sao một kết quả khớp | Không hiểu ngữ nghĩa |
| Rẻ: chỉ cần CPU, không cần huấn luyện | Xử lý văn bản phụ thuộc ngôn ngữ |
| Dễ thêm và cập nhật tài liệu | Không tìm được xuyên phương thức (cross-modal) |
| Bộ lọc và phép tổng hợp (aggregation) mạnh | |
| Ổn định trên miền dữ liệu mới | |

**Demo 1 (BM25 so với truy hồi dày đặc)** (S20) kiểm chứng sự tương phản này trên tập bài báo đã thu thập ở Tuần 1: **Truy vấn A** (tên riêng hoặc mã chính xác) nghiêng về BM25, còn **Truy vấn B** (cách diễn đạt tương đương — paraphrase) nghiêng về mô hình vector dày đặc (S20).

> [!question]- Tự kiểm tra — BM25
> Với $k_1 = 1.2$ và một tài liệu có độ dài trung bình ($b$ không tác động), hệ số tần suất của BM25 $\frac{tf (k_1 + 1)}{tf + k_1}$ bằng 1 khi $tf = 1$ và $22 / 11.2 \approx 1.96$ khi $tf = 10$; nó không bao giờ đạt $k_1 + 1 = 2.2$. $b$ làm gì? *Chuẩn hóa theo độ dài tài liệu: tài liệu dài bị phạt theo tỉ lệ $|d| / \text{avgdl}$ (S12–S13).* Vì sao văn bản tiếng Việt phải được tách từ trước? *Những từ như "học sinh" gồm hai âm tiết; tách theo dấu cách sẽ trộn chúng với các từ không liên quan như "sinh học" (S16–S18).*

## 3. Tìm kiếm vector: Flat, IVF, PQ và HNSW

### 3.1 Nhắc lại bộ mã hóa, chỉ mục Flat và hai nguồn gốc vấn đề

Phần 2 chuyển từ tìm kiếm vector vét cạn `Flat` sang `IVF`, `PQ`, `HNSW`, `FAISS` và các cơ sở dữ liệu vector (S21). Slide 22 nhắc lại quy trình nền từ Tuần 5 và Tuần 7 (S22):

$$\text{Image or text} \longrightarrow \text{Encoder (CNN, CLIP)} \longrightarrow \text{Vector} \longrightarrow \text{Flat index} \longrightarrow \text{Top-}k\text{ results}$$

- Đặc trưng toàn cục lấy từ CNN hoặc CLIP, và **FAISS** trả về các vector gần nhất (S22).
- Chuẩn hóa độ dài L2 các vector giúp **tích vô hướng (inner product) bằng đúng độ tương đồng cosine** (S22).
- **Chỉ mục Flat** so sánh truy vấn với mọi vector đã lưu: nó **chính xác** (luôn tìm đúng các láng giềng gần nhất thật sự) và làm mốc chuẩn độ phủ cho mọi chỉ mục gần đúng (S22).

Khi hệ thống vector chạy chậm hoặc trả kết quả kém, vấn đề thuộc một trong hai nhóm (S23):

- **Vấn đề ở chỉ mục (Index problems):** thời gian mỗi truy vấn tăng theo $N \times d$ và bộ nhớ tăng theo $N \times d \times 4$ byte $\to$ **cách sửa:** dùng chỉ mục tốt hơn (phần này).
- **Vấn đề ở bộ mã hóa (Encoder problems):** yếu ở phủ định và mã định danh chính xác, chất lượng giảm trên miền mới, và đổi mô hình đồng nghĩa phải nhúng lại toàn bộ dữ liệu $\to$ **cách sửa:** dùng mô hình tốt hơn, hoặc kết hợp tìm kiếm từ vựng (Phần 3).

### 3.2 Láng giềng gần đúng: IVF, lượng tử hóa và HNSW

Tìm kiếm **láng giềng gần đúng (Approximate Nearest Neighbor — ANN)** trả về phần lớn các láng giềng thật với thời gian hoặc bộ nhớ thấp hơn nhiều (S24). Các chỉ mục ANN dựa trên ba chiến lược chính (S24):

1. **Phân hoạch không gian** — **IVF**: chỉ tìm trong một vài vùng.
2. **Nén vector** — **PQ**, lượng tử hóa vô hướng (scalar) và nhị phân (binary).
3. **Xây dựng đồ thị** — **HNSW**: đi từng bước từ láng giềng này sang láng giềng khác.

#### IVF (Inverted File Index)

IVF chỉ tìm kiếm trong một số ít cụm Voronoi thay vì toàn bộ tập dữ liệu (S25):

- Huấn luyện $k$-means để thu được `nlist` tâm cụm (*Coarse Quantizer* trong hình Slide 25); mỗi vector gia nhập danh sách đảo của ô Voronoi gần nhất.
- Khi truy vấn, chỉ quét `nprobe` ô có tâm cụm gần truy vấn nhất.
- Đây chính là phiên bản vector liên tục của tệp đảo cho từ thị giác ở Tuần 3 (S25).
- **Đánh đổi:** tăng `nprobe` cho độ phủ cao hơn nhưng tìm kiếm chậm hơn (S25).

#### PQ (Product Quantization) và lượng tử hóa vô hướng/nhị phân

**Lượng tử hóa tích (Product Quantization — PQ)** (Jégou, Douze & Schmid, 2011) nén từng vector được lưu (S26):

- Chia mỗi vector $d$ chiều thành $m$ phần con.
- Với mỗi phần, gom cụm để học 256 tâm cụm rồi thay phần con đó bằng **ID 1 byte** ($0\dots 255$) của tâm cụm gần nhất.
- **Ví dụ trên slide (S26):** một vector `float32` 768 chiều (**3,072 byte**) được chia thành $m = 64$ phần, mỗi phần gồm $768 / 64 = 12$ số (48 byte). Thay mỗi phần bằng một ID 1 byte (ví dụ `37`, `201`, …, `8`) nén kích thước xuống còn **64 byte** (nhỏ hơn $48\times$!).
- Vì khoảng cách tính trên mã nén chỉ là gần đúng, hệ thống thường **xếp hạng lại (re-rank)** nhóm ứng viên đầu bằng vector gốc (S26).

Slide 27 so sánh ba phương pháp nén (S27):

| Phương pháp nén | Cơ chế | Tỉ lệ nén |
| --- | --- | --- |
| **Lượng tử hóa vô hướng (Scalar)** | `float32` $\to$ `int8` | **$4\times$** |
| **Lượng tử hóa nhị phân (Binary)** | 1 bit mỗi chiều | **$32\times$** |
| **Lượng tử hóa tích (Product)** | $m = 64$ phần trên vector 768 chiều | **$48\times$** |

Mã càng nhỏ càng nhét được nhiều vector vào RAM nhưng làm giảm độ phủ; xếp hạng lại giúp lấy lại một phần độ phủ đó (S27).

#### HNSW (Hierarchical Navigable Small World)

**HNSW** tìm kiếm trên một đồ thị láng giềng phân tầng (S28):

- Mỗi vector là một nút được nối cạnh tới các láng giềng gần nó.
- **Cấu trúc phân tầng:** các tầng trên ($l = 3, 2, \dots$) có ít nút nhưng liên kết tầm xa; tầng đáy ($l = 0$) chứa toàn bộ nút với mật độ cạnh dày hơn (S28).
- **Tìm kiếm:** bắt đầu từ điểm vào ở tầng cao nhất và đi tham lam về phía truy vấn, hạ dần qua các tầng xuống đến $l = 0$ để lấy láng giềng gần nhất (S28).
- **Tham số tinh chỉnh:** `M` (số liên kết tối đa mỗi nút), `efConstruction` (độ rộng chùm khi dựng đồ thị), và `efSearch` (độ rộng chùm khi truy vấn) (S28).
- **Đánh đổi:** rất nhanh và độ phủ cao, nhưng tốn thêm RAM cho cạnh đồ thị, dựng chỉ mục chậm và khó xóa vector khỏi đồ thị (S28).

### 3.3 So sánh các loại chỉ mục, hướng nâng cao và công cụ

Slide 29 tóm tắt bốn loại chỉ mục FAISS chính cho vector 768 chiều (theo quy ước FAISS: IVF cộng thêm ID 8 byte mỗi vector; HNSW cộng thêm $M \times 2 \times 4$ byte liên kết) (S29):

| Chỉ mục | Byte / vector (768-d) | Cần huấn luyện? | Tham số chính | Phù hợp khi |
| --- | --- | --- | --- | --- |
| **Flat (chính xác)** | 3,072 | Không | không có | Dữ liệu nhỏ; làm mốc chuẩn đo recall |
| **IVF-Flat** | khoảng 3,080 | Có ($k$-means) | `nprobe` | Dữ liệu vừa đến lớn; cần dựng nhanh |
| **IVF-PQ** | khoảng 72 ($m = 64$) | Có | `nprobe`, `m` | Dữ liệu rất lớn; RAM hạn chế |
| **HNSW** | khoảng 3,330 ($M = 32$) | Không | `efSearch` | Cần recall và tốc độ tốt nhất khi dữ liệu vừa RAM |

> [!example] Bổ sung (Supplementary) — kiểm tra ước lượng byte mỗi vector ở Slide 29
> - `Flat`: $768 \times 4 = 3{,}072$ byte.
> - `IVF-Flat`: $3{,}072 + 8 = 3{,}080$ byte (cộng thêm ID 8 byte).
> - `IVF-PQ` ($m = 64$): $64 + 8 = 72$ byte.
> - `HNSW` ($M = 32$): $3{,}072 + 32 \times 2 \times 4 = 3{,}072 + 256 = 3{,}328 \approx 3{,}330$ byte (các liên kết ở tầng 0 dùng tối đa $2M$ ID láng giềng 4 byte, cộng thêm phần phụ nhỏ của các tầng trên).

Ngoài tìm kiếm một vector trong RAM trên một máy, Slide 30 điểm qua bốn hướng mở rộng (S30):

- **Trên đĩa (`DiskANN`):** chỉ mục đồ thị lưu trên SSD cho hàng tỷ vector.
- **Trên GPU (`FAISS GPU`, `CAGRA`):** dựng chỉ mục và tìm kiếm theo lô nhanh hơn nhiều.
- **Đa vector (`ColBERT`):** lưu một vector cho mỗi token giúp so khớp chi tiết hơn nhưng tốn bộ nhớ hơn nhiều.
- **Tìm kiếm có lọc (Filtered search):** láng giềng gần nhất kết hợp điều kiện siêu dữ liệu như ngày tháng hoặc danh mục.

Slide 31 phân nhóm các **công cụ tìm kiếm vector hiện nay** (S31):

| Nhóm | Công cụ | Bạn nhận được gì |
| --- | --- | --- |
| **Thư viện (Libraries)** | FAISS, hnswlib, ScaNN, Annoy | Một chỉ mục trong RAM; lưu trữ và phục vụ là việc của bạn. |
| **Cơ sở dữ liệu vector** | Milvus, Qdrant, Weaviate, Pinecone, Chroma | Bổ sung lưu trữ bền vững, cập nhật, bộ lọc, sao lưu phân tán và API. |
| **Phần mở rộng (Extensions)** | pgvector (PostgreSQL), Elasticsearch kNN, OpenSearch kNN | Thêm tìm kiếm vector vào hệ thống bạn đang vận hành sẵn. |

### 3.4 Tìm kiếm vector: điểm mạnh, giới hạn và Demo 2

Slide 32 tóm tắt các đánh đổi của tìm kiếm vector (S32):

| Điểm mạnh (`+`) | Giới hạn (`–`) |
| --- | --- |
| Hiểu ngữ nghĩa và cách diễn đạt lại (paraphrase) | Chất lượng phụ thuộc vào bộ mã hóa |
| Hoạt động xuyên ngôn ngữ | Yếu ở khớp chính xác và phủ định |
| Hoạt động xuyên phương thức (tìm ảnh bằng chữ) | Khó giải thích một kết quả |
| Một quy trình chung cho mọi dữ liệu có bộ mã hóa | Tốn nhiều bộ nhớ |
| | ANN làm mất một phần độ phủ |
| | Khó kết hợp chặt với bộ lọc |

**Demo 2 (Các chỉ mục FAISS trên SIFT1M)** (S33) đo đạc `Flat`, `IVF-Flat`, `HNSW` và `IVF-PQ` trên 1 triệu vector SIFT 128 chiều với 10,000 truy vấn, theo dõi `Recall@10`, `ms / query`, `Memory` và `Build time` trực tiếp khi thay đổi `nprobe` và `efSearch` (bảng trên slide được để trống để điền khi chạy notebook thực tế) (S33).

> [!note] Bổ sung (Supplementary) — vì sao tìm kiếm vector có bộ lọc lại khó
> Nếu bộ lọc siêu dữ liệu chỉ giữ lại $1\%$ số tài liệu, **lọc sau (post-filtering)** (lấy top-$k$ vector trước rồi bỏ phần tử không thỏa điều kiện) có thể trả về gần như rỗng, còn **lọc trước (pre-filtering)** (ẩn các vector không hợp lệ trước khi duyệt đồ thị) có thể làm đứt liên thông của đồ thị HNSW khiến thuật toán tham lam bị kẹt. Các cơ sở dữ liệu vector dùng chiến lược lai như duyệt đồ thị nhận biết bộ lọc hoặc quét IVF theo từng phân vùng.

> [!question]- Tự kiểm tra — chỉ mục ANN
> Ghép mỗi chỉ mục với ý tưởng của nó: IVF, PQ, HNSW. *IVF chia vectơ thành các cụm và chỉ tìm trong vài danh sách gần nhất; PQ nén mỗi vectơ thành mã ngắn để tiết kiệm bộ nhớ; HNSW dựng một đồ thị láng giềng nhiều tầng và đi theo kiểu tham lam, nhanh và chính xác nhưng tốn bộ nhớ (S24–S28).* Các chỉ mục này có sửa được một bộ mã hóa yếu không? *Không; chúng giải quyết bộ nhớ và tốc độ, không giải quyết phủ định hay lệch miền (S23).*

## 4. Tìm kiếm lai (hybrid) và hợp nhất danh sách (fusion)

### 4.1 Khi nào nên dùng tìm kiếm lai và đường ống hybrid

Phần 3 bàn về việc khi nào nên kết hợp truy hồi từ vựng và vector, cũng như cách gộp hai danh sách xếp hạng (S34). Slide 35 đưa ra tiêu chí quyết định (S35):

| Nên dùng hybrid khi | Cần cân nhắc kỹ khi |
| --- | --- |
| Truy vấn trộn lẫn token chính xác và ngữ nghĩa: `"Nike Air Max 270, black, waterproof"` | Một bộ truy hồi quá yếu: hợp nhất có thể kéo chất lượng chung đi xuống |
| Miền dữ liệu mới và không thể tinh chỉnh bộ mã hóa | Ngân sách độ trễ rất eo hẹp |
| Mục dữ liệu vừa có nội dung vừa có văn bản/siêu dữ liệu: chú thích, OCR, thời gian | Không thể duy trì đồng bộ hai chỉ mục |

Slide 36 trình bày **đường ống hybrid** (S36): truy vấn đi song song qua bộ truy hồi từ vựng (BM25 $\to$ danh sách top-$k$) và bộ truy hồi vector (encoder + ANN $\to$ danh sách top-$k$), sau đó bước **Fusion** gộp hai danh sách thành kết quả cuối (có thể thêm bước xếp hạng lại tùy chọn).

```mermaid
flowchart LR
  Q["Query"] --> L["Lexical retriever (BM25)"]
  Q --> V["Vector retriever (encoder + ANN)"]
  L --> LK["Top-k lexical list"]
  V --> VK["Top-k vector list"]
  LK --> F["Fusion"]
  VK --> F
  F --> R["Results (optional: re-rank fused list)"]
```

### 4.2 Hợp nhất theo điểm: chuẩn hóa, tổ hợp lồi, CombSUM và CombMNZ

Slide 37 trình bày **hợp nhất theo điểm (fusion by score)** (S37):

1. **Chuẩn hóa trước khi cộng.** Điểm BM25 thô không có cận trên (ví dụ `23.1, 17.4, 12.9`), trong khi độ tương đồng cosine không bao giờ vượt quá `1` (ví dụ `0.82, 0.79, 0.77`). Nếu cộng thẳng, BM25 sẽ áp đảo hoàn toàn. Chuẩn hóa min-max đưa mỗi danh sách về $[0, 1]$:

$$
s' = \frac{s - \min}{\max - \min}
$$

2. **Tổ hợp lồi (Convex combination):** lấy tổng có trọng số giữa điểm dày đặc và điểm từ vựng đã chuẩn hóa với tham số $\alpha \in [0, 1]$ được tinh chỉnh trên truy vấn có nhãn (S37):

$$
\text{score}(d) = \alpha \cdot s_{\text{dense}}(d) + (1 - \alpha) \cdot s_{\text{lexical}}(d)
$$

3. **CombSUM và CombMNZ** (Fox & Shaw, 1994) (S37):
   - **CombSUM:** cộng trực tiếp các điểm đã chuẩn hóa giữa các danh sách.
   - **CombMNZ:** lấy CombSUM nhân với số danh sách có chứa $d$, thưởng cho tài liệu được nhiều bộ truy hồi cùng tìm thấy.

### 4.3 Hợp nhất theo hạng: Reciprocal Rank Fusion (RRF) và so sánh

**Reciprocal Rank Fusion (RRF)** (Cormack, Clarke & Büttcher, 2009) gộp các danh sách thuần túy theo thứ hạng, tránh hoàn toàn lệch thang điểm và không cần huấn luyện (S38):

$$
\text{RRF}(d) = \sum_{r \in R} \frac{1}{k + \text{rank}_r(d)}, \qquad k = 60
$$

trong đó $R$ là tập các bộ truy hồi có trả về $d$, $\text{rank}_r(d)$ là thứ hạng bắt đầu từ 1 của $d$ trong danh sách $r$, và $k = 60$ là hằng số làm mượt chuẩn giúp các kết quả đứng đầu tuyệt đối không lấn át quá mạnh (S38).

Ví dụ minh họa trên Slide 38 ($k = 60$) (S38):

| Tài liệu | Hạng BM25 | Hạng Dense | Điểm RRF | Hạng cuối |
| --- | --- | --- | --- | --- |
| **A** | 1 | 10 | $1/61 + 1/70 = 0.0307$ | **2** |
| **B** | 3 | 3 | $1/63 + 1/63 = 0.0317$ | **1** |
| **C** | không thấy | 1 | $1/61 = 0.0164$ | **3** |

**Nhận xét then chốt (S38):** Tài liệu **B** không đứng nhất ở bất kỳ danh sách nào, nhưng **cả hai danh sách đều đồng thuận về nó, nên nó thắng**.

Slide 39 so sánh bốn phương pháp hợp nhất (S39):

| Phương pháp | Điểm mạnh | Giới hạn |
| --- | --- | --- |
| **Tổ hợp lồi (Convex combination)** | Tận dụng độ lớn của điểm số; thường tốt nhất khi tinh chỉnh được $\alpha$ | Cần chuẩn hóa điểm và dữ liệu có nhãn |
| **CombSUM / CombMNZ** | Rất đơn giản; MNZ thưởng cho tài liệu xuất hiện ở nhiều hệ thống | Phụ thuộc vào cách chuẩn hóa |
| **RRF** | Không cần chuẩn hóa, không cần huấn luyện; lựa chọn mặc định an toàn | Bỏ qua khoảng cách điểm; phụ thuộc vào $k$ |
| **Borda count** | Dễ giải thích: bỏ phiếu theo hạng | Thường kém hơn RRF |

### 4.4 Truy hồi hai giai đoạn với cross-encoder re-ranking và Demo 3

Để đạt chất lượng cao nhất, Slide 40 đặt bước **xếp hạng lại (re-ranking)** sau truy hồi giai đoạn đầu (S40):

- **Giai đoạn một (nhanh và rộng):** truy hồi top $100$ đến $1{,}000$ ứng viên từ hàng triệu tài liệu bằng BM25 + ANN.
- **Giai đoạn hai (chậm và sâu):** một **cross-encoder** đọc truy vấn và từng tài liệu ứng viên *cùng lúc* (cross-attention đầy đủ) để chọn ra top 10 kết quả cuối.
- Xếp hạng lại bằng cross-encoder thường cho chất lượng cao nhất nhưng làm tăng độ trễ; hợp nhất học được (learning to rank) cũng đòi hỏi dữ liệu huấn luyện có nhãn (S40).

```mermaid
flowchart TD
  ALL["All documents (millions)"] --> RET["Retrieve: BM25 + ANN (top 100 to 1,000)"]
  RET --> RR["Re-rank: cross-encoder (top 10)"]
```

**Demo 3 (RRF so với tổ hợp lồi)** (S41) dùng lại hai danh sách xếp hạng từ Demo 1 (khoảng mười dòng code cho mỗi phương pháp) và thử thay đổi $k$ trong RRF cũng như $\alpha$ trong tổ hợp lồi (S41).

> [!question]- Tự kiểm tra — gộp kết quả
> - Điểm BM25 của ba tài liệu là 23.1, 10 và 5. Chuẩn hóa min-max cho ra gì? *1, (10 − 5)/18.1 ≈ 0.28, 0 (S37).*
> - Vì sao không thể cộng thẳng điểm BM25 với độ tương tự cosine? *Chúng ở các thang khác nhau (không giới hạn và [−1, 1]); hãy chuẩn hóa trước, hoặc dùng RRF vốn chỉ dùng thứ hạng (S37–S39).*
> - Cross-encoder nằm ở đâu? *Sau bước gộp, xếp hạng lại 100–1.000 ứng viên đầu (S40).*

## 5. Danh sách kiểm tra thiết kế hệ thống và tổng kết

Trước khi xây dựng hoặc tối ưu một hệ thống tìm kiếm, Slide 42 đặt ra sáu câu hỏi kiểm tra (S42):

1. **Dữ liệu thuộc loại nào?** Văn bản, ảnh, hay cả hai.
2. **Truy vấn có dạng như thế nào?** Từ khóa, câu hoàn chỉnh, hay ví dụ mẫu.
3. **Quy mô sẽ lớn đến đâu?** Hàng nghìn, hàng triệu, hay hàng tỷ phần tử.
4. **Cần phản hồi nhanh đến mức nào?** Ngân sách độ trễ mỗi truy vấn.
5. **Dữ liệu thay đổi thường xuyên cỡ nào?** Cập nhật, xóa, hay nâng cấp bộ mã hóa mới.
6. **Có cần bộ lọc hay giải thích không?** Điều kiện lọc chính xác, hoặc lý do vì sao kết quả khớp.

Slide 43 khép lại bài giảng với ba điểm rút ra cốt lõi và một nguyên tắc thực hành (S43):

1. **Tìm kiếm từ vựng** chính xác, rẻ và dễ giải thích. Hãy bắt đầu từ **BM25**, đừng dùng TF-IDF thuần.
2. **Tìm kiếm vector** hiểu được ngữ nghĩa. Các chỉ mục **ANN** đánh đổi một chút độ phủ để tiết kiệm thời gian và bộ nhớ.
3. Hai phương pháp thất bại ở những chỗ khác nhau, nên **tìm kiếm lai** với một phép hợp nhất đơn giản như **RRF** là điểm khởi đầu rất mạnh.
4. **Đo đạc trước, tối ưu sau.**

## 6. Bổ sung — Minh họa BM25, tìm kiếm vector cosine và hợp nhất hybrid bằng Python

Đoạn mã thư viện chuẩn dưới đây kiểm chứng ba nội dung từ bài giảng:

1. **Bão hòa TF của BM25 (S13):** so sánh `tf` thô, `1 + ln(tf)` và thừa số TF của BM25 tại $k_1 = 1.2$.
2. **Bảng tính RRF mẫu (S38):** tái lập chính xác các giá trị `0.0307`, `0.0317` và `0.0164`.
3. **Minh họa hybrid trên danh mục 5 tài liệu (lấy cảm hứng từ S35):** với truy vấn `"nike air max 270 waterproof running"`, BM25 xếp một trang bán phụ kiện (`D2`, lặp lại `"nike air max 270 waterproof"`) ở hạng #1, còn cosine dày đặc xếp một trang giày chạy bộ đồng nghĩa (`D3`, `"water resistant cushioned jogging sneakers..."`) ở hạng #1. Cả RRF lẫn tổ hợp lồi min-max đều đưa `D1` (đúng đôi giày chạy bộ Nike Air Max 270 chống nước) lên hạng #1.

```python
import math

# 1. BM25 TF saturation (Slide 13, k1 = 1.2, |d| = avgdl)
k1 = 1.2
for tf in (1, 2, 3, 5, 10):
    print(f"tf={tf:2d} | raw={tf:2d} | 1+ln={1.0 + math.log(tf):.2f} | bm25_tf={tf * (k1 + 1.0) / (tf + k1):.2f}")

# 2. Slide 38 RRF table (k = 60)
def rrf(ranks, k=60):
    return sum(1.0 / (k + r) for r in ranks if r is not None)

for doc, ranks in [("A", (1, 10)), ("B", (3, 3)), ("C", (None, 1))]:
    print(f"Slide38 Doc {doc}: RRF={rrf(ranks):.4f}")

# 3. Hybrid search on a 5-document sneaker catalog (inspired by Slide 35)
docs = {
    "D1": "nike air max 270 waterproof trail running shoes for wet mountain paths in winter",
    "D2": "nike air max 270 waterproof spray and nike air max 270 waterproof cover",
    "D3": "water resistant cushioned jogging sneakers for rainy marathons",
    "D4": "nike air max 90 leather casual sneakers",
    "D5": "gore tex trail footwear for muddy forest paths",
}
query = "nike air max 270 waterproof running"

def tokenize(text):
    return text.lower().split()

N = len(docs)
doc_tokens = {d: tokenize(txt) for d, txt in docs.items()}
avgdl = sum(len(toks) for toks in doc_tokens.values()) / N

def bm25_scores(q, k1=1.2, b=0.75):
    q_terms = tokenize(q)
    scores = {}
    for d, toks in doc_tokens.items():
        score, dl = 0.0, len(toks)
        for t in q_terms:
            tf = toks.count(t)
            if tf == 0:
                continue
            df = sum(1 for dt in doc_tokens.values() if t in dt)
            idf = math.log((N - df + 0.5) / (df + 0.5) + 1.0)
            score += idf * (tf * (k1 + 1.0)) / (tf + k1 * (1.0 - b + b * dl / avgdl))
        scores[d] = score
    return scores

# 4-d semantic vectors: [running_footwear, waterproof, brand_airmax, exact_270]
vec_docs = {
    "D1": (0.85, 0.85, 0.80, 0.30),
    "D2": (0.10, 0.65, 0.70, 0.45),
    "D3": (0.98, 0.98, 0.55, 0.05),
    "D4": (0.45, 0.10, 0.90, 0.10),
    "D5": (0.90, 0.92, 0.15, 0.00),
}
vec_q = (0.95, 0.95, 0.65, 0.20)

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / (
        math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    )

def minmax(scores):
    lo, hi = min(scores.values()), max(scores.values())
    return {d: (s - lo) / (hi - lo) if hi > lo else 0.0 for d, s in scores.items()}

bm25 = bm25_scores(query)
dense = {d: cosine(vec_q, v) for d, v in vec_docs.items()}

bm25_ranked = [d for d, s in sorted(bm25.items(), key=lambda x: -x[1]) if s > 0]
dense_ranked = [d for d, _ in sorted(dense.items(), key=lambda x: -x[1])]
bm25_rank = {d: i + 1 for i, d in enumerate(bm25_ranked)}
dense_rank = {d: i + 1 for i, d in enumerate(dense_ranked)}

rrf_scores = {d: rrf((bm25_rank.get(d), dense_rank.get(d)), k=60) for d in docs}
bm25_norm, dense_norm = minmax(bm25), minmax(dense)
convex_scores = {d: 0.5 * dense_norm[d] + 0.5 * bm25_norm[d] for d in docs}

print("BM25 top-1:", bm25_ranked[0], "| Dense top-1:", dense_ranked[0])
for d in sorted(rrf_scores, key=lambda x: -rrf_scores[x]):
    r_b = bm25_rank.get(d, "-")
    r_d = dense_rank.get(d, "-")
    print(f"{d} | BM25={bm25[d]:.3f} (#{r_b}) | Dense={dense[d]:.3f} (#{r_d}) | RRF={rrf_scores[d]:.4f} | Convex={convex_scores[d]:.3f}")
# tf= 1 | raw= 1 | 1+ln=1.00 | bm25_tf=1.00
# tf= 2 | raw= 2 | 1+ln=1.69 | bm25_tf=1.38
# tf= 3 | raw= 3 | 1+ln=2.10 | bm25_tf=1.57
# tf= 5 | raw= 5 | 1+ln=2.61 | bm25_tf=1.77
# tf=10 | raw=10 | 1+ln=3.30 | bm25_tf=1.96
# Slide38 Doc A: RRF=0.0307
# Slide38 Doc B: RRF=0.0317
# Slide38 Doc C: RRF=0.0164
# BM25 top-1: D2 | Dense top-1: D3
# D1 | BM25=4.086 (#2) | Dense=0.988 (#2) | RRF=0.0323 | Convex=0.970
# D2 | BM25=4.271 (#1) | Dense=0.787 (#4) | RRF=0.0320 | Convex=0.599
# D4 | BM25=1.843 (#3) | Dense=0.737 (#5) | RRF=0.0313 | Convex=0.216
# D3 | BM25=0.000 (#-) | Dense=0.992 (#1) | RRF=0.0164 | Convex=0.500
# D5 | BM25=0.000 (#-) | Dense=0.936 (#3) | RRF=0.0159 | Convex=0.390
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Tìm kiếm từ vựng và tìm kiếm vectơ**: mỗi loại xử lý kiểu truy vấn nào; kết quả BEIR (S4–S7).
> - **Bộ nhớ của chỉ mục Flat**: tính $N \times d \times 4$ byte (S6, S22).
> - **BM25**: viết công thức, giải thích $k_1$ (bão hòa) và $b$ (chuẩn hóa độ dài), so sánh với TF-IDF thô (S11–S13).
> - **Vượt ra ngoài BM25**: BM25F, RM3, doc2query, SPLADE; **tách từ tiếng Việt** (S14–S18).
> - **Chỉ mục ANN**: Flat, IVF-Flat, IVF-PQ, HNSW: bộ nhớ, recall, chi phí xây dựng, tham số (S24–S31).
> - **Tìm kiếm lai**: chuẩn hóa min-max, tổ hợp lồi, CombSUM, CombMNZ, **RRF**; xếp hạng lại hai giai đoạn (S34–S41).
> - Dễ nhầm: **chỉ mục không phải bộ mã hóa**; **HNSW không phải lúc nào cũng tốt hơn IVF-PQ** (bộ nhớ) (S23, S29–S31).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"Tìm kiếm vector đã thay thế BM25 ở mọi nơi."** Sai. Trên các chuẩn đánh giá ngoài miền (zero-shot) như BEIR (S5), BM25 vẫn ngang bằng hoặc vượt nhiều bộ truy hồi dày đặc (`DPR`, `ANCE`, `TAS-B`, `GenQ`), đồng thời vượt trội ở mã định danh, số hiệu phiên bản và phủ định (S4).
- **"TF-IDF thuần và BM25 hành xử giống nhau khi từ lặp lại nhiều."** Sai. TF thô tăng tuyến tính không chặn trên, trong khi thừa số TF của BM25 bão hòa nghiêm ngặt dưới $k_1 + 1$ ($2.2$ khi $k_1 = 1.2$), đồng thời chuẩn hóa theo $|d|/\text{avgdl}$ (S11–S13).
- **"Tách từ tiếng Việt bằng khoảng trắng là đủ cho BM25."** Sai. Tách theo khoảng trắng phá vỡ từ ghép (`Học_sinh` $\to$ `Học` + `sinh`, `sinh_học` $\to$ `sinh` + `học`) và làm sai nghĩa; cần tách từ (`VnCoreNLP`, `underthesea`, `pyvi`) trước khi lập chỉ mục (S16).
- **"IVF và PQ sửa được embedding kém."** Sai. Các cấu trúc chỉ mục (`IVF`, `PQ`, `HNSW`) giải quyết bài toán *bộ nhớ và tốc độ* theo $N \times d$, không sửa được điểm yếu của *bộ mã hóa* như phủ định, mã chính xác hay lệch miền dữ liệu (S23).
- **"Có thể cộng thẳng điểm BM25 thô với độ tương đồng cosine."** Sai. Điểm BM25 không có cận trên (ví dụ $23.1$) còn cosine nằm trong $[-1, 1]$ (ví dụ $0.82$). Hợp nhất theo điểm đòi hỏi chuẩn hóa (như min-max) trước, trong khi RRF né hoàn toàn thang điểm bằng cách hợp nhất theo thứ hạng (S37–S38).
- **"HNSW lúc nào cũng tốt hơn IVF-PQ."** HNSW đạt tốc độ và độ phủ hàng đầu khi vector và đồ thị nằm gọn trong RAM ($\approx 3{,}330$ byte mỗi vector 768 chiều với $M=32$), nhưng dựng chậm, khó xóa phần tử và không thể đạt mức tiết kiệm $\approx 72$ byte/vector như IVF-PQ khi RAM eo hẹp (S28–S29).

## Tóm tắt

- Tìm kiếm từ vựng và tìm kiếm vector thất bại ở những kiểu truy vấn bổ trợ nhau: mã chính xác/phủ định hợp tìm kiếm từ vựng, còn đồng nghĩa, diễn đạt lại và truy vấn đa ngôn ngữ/đa phương thức hợp tìm kiếm vector (S4, S7).
- **BM25** cải tiến TF-IDF nhờ tần suất từ bão hòa (bị chặn bởi $k_1 + 1$) và chuẩn hóa độ dài ($b$); truy hồi thưa hiện đại bổ sung trọng số trường (`BM25F`), mở rộng truy vấn/tài liệu (`RM3`, `doc2query`) và trọng số học được (`SPLADE`), còn tiếng Việt đòi hỏi tách từ (S11–S16).
- Tìm kiếm vector **Flat** chính xác bị nghẽn bộ nhớ trước khi $N$ lớn ($3\text{ GB}$ ở 1M, $307\text{ GB}$ ở 100M, $18\text{ TB}$ ở 5.85B vector 768 chiều) (S6, S22). Chỉ mục **ANN** đánh đổi một ít độ phủ qua phân hoạch không gian (`IVF`), nén vector (`PQ`, lượng tử hóa vô hướng/nhị phân), hoặc đồ thị láng giềng (`HNSW`) (S24–S29).
- **Tìm kiếm lai (Hybrid search)** gộp danh sách BM25 và ANN bằng hợp nhất theo điểm đã chuẩn hóa (**tổ hợp lồi**, **CombSUM/CombMNZ**) hoặc hợp nhất theo hạng (**RRF**, $k=60$), và có thể nối tiếp bằng bước xếp hạng lại bằng **cross-encoder** trên top 100–1,000 ứng viên (S35–S40).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **lexical search** (tìm kiếm từ vựng) | khớp các từ của truy vấn trong tài liệu (ví dụ BM25) |
| **vector (dense) search** (tìm kiếm vectơ) | so sánh vectơ nhúng của truy vấn và tài liệu |
| **BM25** | chấm điểm kiểu TF-IDF với tần suất bão hòa và chuẩn hóa độ dài |
| **saturation ($k_1$)** (bão hòa) | các từ lặp lại cộng thêm điểm ngày càng ít |
| **BEIR** | bộ chuẩn gồm nhiều tập dữ liệu truy xuất, dùng để thử truy xuất zero-shot |
| **word segmentation** (tách từ) | chia văn bản thành từ, cần cho tiếng Việt trước khi lập chỉ mục |
| **Flat index** (chỉ mục Flat) | tìm chính xác: so truy vấn với mọi vectơ đã lưu |
| **IVF / PQ / HNSW** | danh sách theo cụm / mã nén / đồ thị láng giềng nhiều tầng |
| **hybrid search** (tìm kiếm lai) | kết hợp kết quả từ vựng và vectơ |
| **min-max normalization** (chuẩn hóa min-max) | co giãn điểm về [0, 1] bằng điểm nhỏ nhất và lớn nhất |
| **CombSUM / CombMNZ** | tổng các điểm đã chuẩn hóa / như trên nhân với số danh sách tìm thấy mục đó |

## Câu hỏi ôn tập

1. Nêu hai ví dụ truy vấn cụ thể trong bài giảng nơi tìm kiếm embedding thất bại và hai ví dụ nơi tìm kiếm từ khóa thất bại.
2. Chuẩn đánh giá BEIR (Thakur et al., 2021) cho thấy điều gì về BM25 so với các bộ truy hồi dày đặc?
3. Tính dung lượng bộ nhớ thô của chỉ mục `Flat` cho 100 triệu vector `float32` 768 chiều, và giải thích vì sao chỉ mục ANN vẫn khả dụng dù làm mất một phần độ phủ.
4. Trình bày hai nhược điểm của TF-IDF thuần và giải thích cách $k_1$ cùng $b$ trong công thức BM25 khắc phục chúng.
5. Phân biệt mở rộng truy vấn (`RM3`) và mở rộng tài liệu (`doc2query`) về thời điểm thực hiện và tác động lên độ trễ.
6. Vì sao tách câu `"Học sinh học sinh học"` theo khoảng trắng lại gây hại cho tìm kiếm từ vựng tiếng Việt, và cần xử lý ra sao trong Elasticsearch?
7. So sánh `IVF-Flat`, `IVF-PQ` ($m = 64$) và `HNSW` ($M = 32$) trên vector 768 chiều về bộ nhớ mỗi vector, yêu cầu huấn luyện và tham số tinh chỉnh chính.
8. Giải thích vì sao hợp nhất theo điểm cần chuẩn hóa trước khi cộng BM25 với cosine, và tính điểm RRF ($k = 60$) cho một tài liệu đứng hạng 2 ở BM25 và hạng 4 ở tìm kiếm vector.
9. Trong những tình huống nào ta nên cân nhắc *không* triển khai tìm kiếm lai dù truy vấn có tính hỗn hợp?
10. Vai trò của cross-encoder trong đường ống truy hồi hai giai đoạn là gì, và vì sao không chạy nó trên toàn bộ kho tài liệu?

> [!question]- Đáp án ngắn
> 1. Tìm kiếm embedding bỏ sót mã chính xác (`error 0x80070005`), số hiệu phiên bản (`"iPhone 15"` trả `"iPhone 14"`) và phủ định (`"laptop without a dedicated GPU"`). Tìm kiếm từ khóa bỏ sót truy vấn không trùng từ (`"movie about a ship that sinks after hitting an iceberg"`), từ đồng nghĩa (`"car"` vs. `"automobile"`) và truy vấn khác ngôn ngữ (truy vấn tiếng Việt, tài liệu tiếng Anh).
> 2. Trên các tập dữ liệu ngoài miền (zero-shot), BM25 ngang bằng hoặc vượt nhiều bộ truy hồi dày đặc (`DPR`, `ANCE`, `TAS-B`, `GenQ`), trong khi `docT5query`, `ColBERT` và `BM25+CE` cải thiện so với BM25 trên trung bình.
> 3. $10^8 \times 768 \times 4\text{ B} = 307.2\text{ GB}$ (khoảng 307 GB). Bộ nhớ và chi phí bị nghẽn trước tốc độ, và bản thân embedding đã là xấp xỉ ngữ nghĩa nên mất một phần nhỏ độ phủ là chấp nhận được.
> 4. TF-IDF thuần có TF tuyến tính không giới hạn và xử lý độ dài thô sơ. Trong BM25, $k_1$ khiến TF bão hòa dưới ngưỡng $k_1 + 1$, còn $b$ điều chỉnh mức chuẩn hóa độ dài theo $|d|/\text{avgdl}$ ($b = 0$ sẽ tắt).
> 5. Mở rộng truy vấn (`RM3`) viết lại truy vấn lúc tìm kiếm (tăng độ trễ từng truy vấn), còn mở rộng tài liệu (`doc2query`) nối thêm truy vấn dự đoán một lần duy nhất lúc lập chỉ mục.
> 6. Tách theo khoảng trắng tạo 5 âm tiết rời (`Học`, `sinh`, `học`, `sinh`, `học`) và mất ranh giới từ ghép (`Học_sinh`, `sinh_học`). Do Elasticsearch không có bộ phân tích tiếng Việt tích hợp, cần tách từ trước (bằng `VnCoreNLP`, `underthesea`, `pyvi`) hoặc cài plugin.
> 7. `IVF-Flat`: ~3,080 B/vector, huấn luyện k-means, tham số `nprobe`. `IVF-PQ` ($m=64$): ~72 B/vector, huấn luyện k-means + PQ, tham số `nprobe`, `m`. `HNSW` ($M=32$): ~3,330 B/vector, không cần huấn luyện, tham số `efSearch`.
> 8. BM25 không có cận trên (vd. 23.1) trong khi cosine $\le 1$ (vd. 0.82), nên cộng thô sẽ làm lu mờ cosine. Với hạng 2 và 4 tại $k = 60$: $\frac{1}{60 + 2} + \frac{1}{60 + 4} = \frac{1}{62} + \frac{1}{64} \approx 0.03175$.
> 9. Khi một bộ truy hồi yếu hơn hẳn (kéo kết quả hợp nhất đi xuống), khi ngân sách độ trễ quá chặt, hoặc khi không thể duy trì đồng bộ hai chỉ mục riêng biệt.
> 10. Cross-encoder đọc chung truy vấn và tài liệu ứng viên để xếp hạng top-10 chính xác cao; chạy nó trên hàng triệu tài liệu quá chậm nên chỉ dùng để xếp hạng lại top 100–1,000 ứng viên từ BM25 + ANN.

## Tài liệu tham khảo

- Slide bài giảng: `Seminar-Lexical-vs-Vector-Search (local teaching source)` (chuyên đề Information Retrieval, tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (tài liệu riêng tư).
- Thư mục tham khảo trên Slide 44:
  - Manning, Raghavan & Schütze (2008). *Introduction to Information Retrieval*.
  - Robertson & Zaragoza (2009). *The Probabilistic Relevance Framework: BM25 and Beyond*.
  - Thakur et al. (2021). *BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models*. NeurIPS.
  - Nogueira et al. (2019). *Document Expansion by Query Prediction*.
  - Formal et al. (2021). *SPLADE: Sparse Lexical and Expansion Model for First Stage Ranking*. SIGIR.
  - Cormack, Clarke & Büttcher (2009). *Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods*. SIGIR.
  - Fox & Shaw (1994). *Combination of Multiple Searches*. TREC-2.
  - Bruch, Gai & Ingber (2023). *An Analysis of Fusion Functions for Hybrid Retrieval*. ACM TOIS.
  - Jégou, Douze & Schmid (2011). *Product Quantization for Nearest Neighbor Search*. IEEE TPAMI.
  - Malkov & Yashunin (2018). *Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs*. IEEE TPAMI.
  - Johnson, Douze & Jégou (2019). *Billion-scale Similarity Search with GPUs*. IEEE Transactions on Big Data.
  - Subramanya et al. (2019). *DiskANN: Fast Accurate Billion-point Nearest Neighbor Search on a Single Node*. NeurIPS.
  - Aumüller, Bernhardsson & Faithfull (2020). *ANN-Benchmarks*. Information Systems.

Kiến thức nền: [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
