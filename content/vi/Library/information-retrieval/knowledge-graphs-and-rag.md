---
title: Bài 8.3 — Đồ thị tri thức & Tạo sinh tăng cường truy xuất (Knowledge Graphs & Retrieval-Augmented Generation)
note_id: information-retrieval-knowledge-graphs-and-rag
lang: vi
type: article
order: 83
sources:
  - Knowledge Graphs Retrieval-Augmented Generation (local teaching source) (slides 1–60)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 42ac215b74da
tags:
  - information-retrieval
  - knowledge-graphs
  - rag
  - graphrag
  - multimodal-rag
  - evaluation
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Knowledge Graphs Retrieval-Augmented Generation (local teaching source)` (slide 1–60). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn và danh sách thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm giải thích, ví dụ minh họa và code Python chạy được để hỗ trợ tự học; chúng không nằm trong slide gốc.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Bài trước.** [[vi/Library/information-retrieval/sketch-based-image-retrieval|Bài 8.2]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Một mô hình ngôn ngữ lớn trả lời trôi chảy, nhưng có thể bịa ra sự kiện (**ảo giác, hallucination**), không biết gì sau ngày huấn luyện, và không tôn trọng được việc ai được xem tài liệu nào. **Sinh có tăng cường truy xuất (retrieval-augmented generation, RAG)** khắc phục điều này bằng chính các công cụ của cả môn học: trước tiên **truy xuất** các đoạn liên quan từ một bộ sưu tập cập nhật, rồi để mô hình **sinh** câu trả lời dựa trên chúng, kèm trích dẫn. Bài này cũng nói về **đồ thị tri thức (knowledge graph)**, lưu sự kiện dưới dạng bộ ba (thực thể, quan hệ, thực thể) và trả lời được những câu hỏi cần nhiều bước nối, và **GraphRAG**, dùng một đồ thị làm chỉ mục truy xuất. Bài kết thúc với RAG đa phương thức (trang tài liệu, ảnh, video) và cách đánh giá riêng phần truy xuất và phần sinh.

Trong kế hoạch giảng dạy của đề cương môn Information Retrieval (§5), Buổi **S09** đề cập đến các hệ thống truy xuất văn bản; bộ slide chuyên đề năm 2026 này mở rộng truy xuất thông tin dạng văn bản, có cấu trúc và đa phương thức sang **Đồ thị tri thức (Knowledge Graphs — KGs)** và **Tạo sinh tăng cường truy xuất (Retrieval-Augmented Generation — RAG)** (S1). Bài giảng đặt câu hỏi làm thế nào các hệ thống tìm kiếm hiện đại kết nối tri thức có cấu trúc, kiểm chứng được và kho tài liệu bên ngoài với các mô hình ngôn ngữ lớn (LLM) và bộ sinh đa phương thức (S1–S2). Nội dung đi từ động lực (Phần 1) và nền tảng đồ thị tri thức (Phần 2) đến pipeline RAG chuẩn (Phần 3), RAG thích nghi và tác tử (Phần 4), GraphRAG (Phần 5), RAG đa phương thức trên tài liệu, KG, ảnh và video (Phần 6), và đánh giá RAG toàn diện (Phần 7).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao mô hình ngôn ngữ đứng một mình gặp phải ảo giác (hallucination), lỗi thời (staleness) và lỗ hổng kiểm soát truy cập, cũng như cách truy xuất ngoài khắc phục chúng;
- định nghĩa đồ thị tri thức $G = (E, R, T)$, mô tả quy trình xây dựng từ văn bản thô, so sánh các mô hình nhúng KG (TransE, DistMult, ComplEx, RotatE, R-GCN/CompGCN), và giải thích vai trò của KG trong tìm kiếm;
- thiết kế pipeline RAG hai giai đoạn chuẩn gồm chia đoạn (chunking), truy xuất thưa/đặc/tương tác trễ, Reciprocal Rank Fusion (RRF), lập chỉ mục ANN (HNSW, IVF-PQ), xếp hạng lại bằng cross-encoder và ghép prompt có trích dẫn;
- phân biệt biến đổi truy vấn trước khi tìm kiếm, truy xuất thích nghi (Self-RAG, CRAG, Adaptive-RAG, FLARE), vòng lặp tác tử (ReAct, Search-R1), và lập chỉ mục phân cấp (RAPTOR);
- so sánh Vector RAG, tìm kiếm trên KG và các họ GraphRAG (Microsoft GraphRAG, LightRAG, HippoRAG, Think-on-Graph, G-Retriever), đồng thời quyết định khi nào nên dùng tìm kiếm lai (hybrid search);
- tóm tắt cách RAG mở rộng sang dữ liệu đa phương thức (ảnh trang tài liệu qua ColPali/M3DocRAG, KG đa phương thức qua M³KG-RAG, KB-VQA, sinh ảnh/chú thích có truy xuất, và video RAG);
- đánh giá hệ thống RAG tách biệt ở tầng truy xuất (Recall@k, MRR, nDCG@k, context precision) và tầng sinh câu trả lời (faithfulness, answer relevance, correctness).

**Lộ trình.**

1. Vì sao mô hình ngôn ngữ cần truy xuất bên ngoài (§1).
2. Đồ thị tri thức: định nghĩa, suy luận nhiều bước, xây dựng, vectơ nhúng (§2).
3. Nền tảng RAG: quy trình, chia đoạn, các bộ truy xuất, tìm kiếm lai với RRF, ANN, xếp hạng lại, ghép prompt (§3).
4. RAG nâng cao: viết lại truy vấn, truy xuất thích ứng, tác tử, chỉ mục phân cấp (§4).
5. GraphRAG và khi nào dùng tìm kiếm vectơ, đồ thị hay lai (§5).
6. RAG đa phương thức và đồ thị tri thức (§6).
7. Đánh giá RAG: chỉ số truy xuất và chỉ số sinh (§7).
8. Code Python cho truy xuất lai, duyệt nhiều bước và đánh giá (§8, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] (truy xuất thưa, TF-IDF), [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]] (recall, nDCG) và [[vi/Library/information-retrieval/image-encoding|Bài 6]] (vectơ nhúng dày, FAISS). Có thể xem mô hình ngôn ngữ như một chương trình viết tiếp một đoạn prompt.

## 1. Động lực: vì sao mô hình ngôn ngữ cần truy xuất ngoài

Một mô hình ngôn ngữ đứng riêng hoạt động như một **chỉ mục đóng băng và mất mát thông tin (lossy, frozen index)** trên dữ liệu tiền huấn luyện, dẫn đến ba hạn chế cốt lõi (S2):

- **Ảo giác (Hallucination — trôi chảy $\neq$ đúng sự thật).** Bộ nhớ tham số (parametric memory) nén tập huấn luyện vào trọng số mạng nơ-ron; các sự kiện hiếm như thực thể đuôi dài (long-tail entities) và con số cụ thể được tái tạo theo xác suất chứ không phải được nhớ chính xác (S2).
- **Lỗi thời (Staleness — giới hạn thời điểm cắt tri thức).** Trọng số dừng lại tại thời điểm huấn luyện, còn việc huấn luyện lại để cập nhật tin tức ngày hôm qua quá chậm và tốn kém (S2).
- **Quyền truy cập (Access — dữ liệu riêng tư và phân quyền).** Wiki nội bộ công ty, hồ sơ y tế và ghi chú môn học không bao giờ có trong dữ liệu tiền huấn luyện, và quyền kiểm soát truy cập (ACL) phải được thực thi động ngay lúc truy vấn (S2).

Câu trả lời của Truy xuất thông tin (IR) là lưu tri thức trong một **kho ngoài có thể cập nhật**—dưới dạng chỉ mục văn bản hoặc đồ thị tri thức—truy xuất phần liên quan cho mỗi truy vấn, và để mô hình suy luận trên bằng chứng đó kèm các trích dẫn mà người dùng có thể kiểm chứng (S2).

> [!question]- Tự kiểm tra — động lực
> Nêu ba điểm yếu của mô hình ngôn ngữ khi dùng một mình, và truy xuất giúp mỗi điểm thế nào. *Ảo giác (câu trả lời dựa trên đoạn được truy xuất và có thể trích dẫn); lỗi thời (bộ sưu tập cập nhật được mà không cần huấn luyện lại); không kiểm soát truy cập (truy xuất lọc tài liệu theo quyền của người dùng lúc truy vấn) (S2).*

## 2. Đồ thị tri thức (Knowledge Graphs)

Đồ thị tri thức chuyển trọng tâm tìm kiếm từ khớp chuỗi ký tự sang biểu diễn **"things, not strings"** (sự vật, không phải chuỗi ký tự): mô hình hóa thế giới thành các thực thể tường minh và quan hệ định kiểu giữa chúng (S3).

### 2.1 Định nghĩa, lược đồ và các đồ thị tri thức nổi tiếng

Về mặt hình thức, một đồ thị tri thức (KG) là một đa đồ thị có hướng, có nhãn (directed, labelled multigraph) $G = (E, R, T)$ gồm (S4):

- $E$: tập các **thực thể** (nút), như con người, địa điểm, khái niệm, sản phẩm;
- $R$: tập các **loại quan hệ** (nhãn cạnh), như `bornIn` hoặc `capitalOf`;
- $T \subseteq E \times R \times E$: tập các **bộ ba (triples)** `(head, relation, tail)`.

Bên cạnh $G$, một KG thường đi kèm **lược đồ / bản thể luận (schema / ontology)** quy định các lớp, ràng buộc kiểu, phân cấp lớp (ví dụ $\text{Physicist} \sqsubseteq \text{Scientist}$), và các thuộc tính giá trị thô (literals) như ngày tháng và con số (S4).

| KG | Ghi chú |
| --- | --- |
| **Wikidata** | Cộng tác mở, giấy phép CC0, hơn 100 triệu mục |
| **DBpedia** | Trích xuất từ các hộp thông tin (infobox) của Wikipedia |
| **YAGO** | Kết hợp Wikidata với phân kiểu `schema.org` |
| **Freebase** | Ngừng hoạt động năm 2016; vẫn được dùng phổ biến trong các bộ chuẩn KBQA |
| **Enterprise KGs** | Google Knowledge Graph, đồ thị sản phẩm Amazon, đồ thị LinkedIn |

*(Các KG nổi tiếng được tóm tắt từ S4.)*

### 2.2 Ví dụ suy luận đa chặng (multi-hop)

Xét một đồ thị nhỏ xoay quanh `Marie Curie` (S5):

- Các bộ ba được liệt kê tường minh: `(Marie_Curie, bornIn, Warsaw)`, `(Marie_Curie, spouse, Pierre_Curie)`, `(Pierre_Curie, award, Nobel_Physics)`, cùng các cạnh có hướng trong sơ đồ nối `Marie Curie` tới `Radium` (`discovered`), `University of Paris` (`employer`), `Nobel Prize (Physics)` (`award`), và `Warsaw` tới `Poland` (`capitalOf`) (S5).
- Một **câu hỏi đa chặng** như *"In which country was the Nobel laureate who discovered radium born?"* được trả lời bằng cách duyệt theo đường đi quan hệ: đi theo $\text{discovered}^{-1}$ từ `Radium` về `Marie_Curie`, rồi `bornIn` tới `Warsaw`, và `capitalOf` tới `Poland` (S5).

> [!note] Bổ sung (Supplementary) — quan hệ nghịch đảo trong đường đi đa chặng
> Với các bộ ba có hướng $(h, r, t)$, việc đi ngược từ thực thể đích đã biết $t$ về thực thể đầu $h$ tương ứng với đi theo quan hệ nghịch đảo $r^{-1}$. Trong ví dụ ở S5, sự kiện được lưu là `(Marie_Curie, discovered, Radium)`, nên khi xuất phát từ `Radium` ta cần bước nghịch đảo $\text{discovered}^{-1}$ để tới `Marie_Curie` trước khi đi tiếp các cạnh xuôi `bornIn` và `capitalOf`.

### 2.3 Xây dựng đồ thị tri thức từ văn bản thô

Quy trình xây dựng KG từ văn bản phi cấu trúc gồm bốn giai đoạn (S6):

1. **Nhận diện thực thể có tên (NER).** Phát hiện các cụm nhắc thực thể trong văn bản, ví dụ `"Curie"`, `"Warsaw"`, `"1903"` (S6).
2. **Liên kết thực thể (Entity linking).** Ánh xạ các cụm nhắc về mã định danh chuẩn trong KG và khử nhập nhằng—chẳng hạn `"Paris"` chỉ thành phố hay tên người (S6).
3. **Trích xuất quan hệ (Relation extraction).** Phân loại quan hệ ngữ nghĩa giữa cặp thực thể, như `bornIn` hoặc `award` (S6).
4. **Chuẩn hóa và hợp nhất (Canonicalise & fuse).** Gộp các nút trùng lặp, căn chỉnh theo ontology, giải quyết xung đột sự kiện và lưu nguồn gốc (provenance) (S6).

Slide đối chiếu hai kỷ nguyên xây dựng KG (S6):

- **Kinh điển (Classical):** dùng mẫu từ vựng viết tay (Hearst patterns), giám sát từ xa (distant supervision), bộ trích xuất có giám sát kiểu BERT, và trích xuất theo cấu trúc trang bán cấu trúc (infobox, bảng biểu).
- **Kỷ nguyên LLM:** tạo prompt cho LLM với một đoạn văn bản và lược đồ để sinh ra các bộ ba JSON. Cách này khởi tạo nhanh và hoạt động miền mở, nhưng vẫn cần phân giải thực thể, kiểm soát lược đồ và kiểm tra chéo để phát hiện các quan hệ do mô hình tự bịa.

### 2.4 Biểu diễn nhúng đồ thị tri thức (Knowledge graph embeddings)

**Nhúng đồ thị tri thức (KGE)** ánh xạ thực thể và quan hệ sang các vector liên tục sao cho hàm chấm điểm $f(h, r, t)$ cho điểm cao với các bộ ba đúng (S7). Các vector này phục vụ **dự đoán liên kết** (hoàn thiện KG), đo độ tương đồng thực thể và làm đặc trưng cho truy xuất (S7).

| Mô hình | Điểm $f(h, r, t)$ | Trực giác |
| --- | --- | --- |
| **TransE** (2013) | $-\|h + r - t\|$ | Quan hệ là phép tịnh tiến vector; gặp khó với quan hệ 1-nhiều ($1$-to-$N$) |
| **DistMult** (2015) | $\langle h, r, t \rangle$ | Song tuyến tính với ma trận quan hệ đường chéo; chỉ mô hình hóa được quan hệ đối xứng |
| **ComplEx** (2016) | $\operatorname{Re}\langle h, r, \bar{t} \rangle$ | Vector số phức nắm bắt được các quan hệ bất đối xứng |
| **RotatE** (2019) | $-\|h \circ r - t\|, \; |r_i| = 1$ | Quan hệ là phép quay từng phần tử trong $\mathbb{C}^d$; mô hình hóa đối xứng, nghịch đảo và hợp thành |
| **R-GCN / CompGCN** | Bộ mã hóa GNN + bộ giải mã ở trên | Tổng hợp cấu trúc lân cận đa quan hệ trước khi chấm điểm |

*(Các hàm chấm điểm và tính chất từ S7.)*

Các mô hình KGE được huấn luyện bằng **lấy mẫu âm (negative sampling)** (làm nhiễu $h$ hoặc $t$ để tạo bộ ba sai) với hàm mất mát lề (margin) hoặc cross-entropy, và đánh giá bằng **filtered MRR** cùng **Hits@k** trên các tập chuẩn như **FB15k-237** và **WN18RR** (S7).

> [!note] Bổ sung (Supplementary) — vì sao dùng MRR có lọc ("filtered") và vì sao 1-nhiều làm khó TransE
> Trong **TransE**, ràng buộc $h + r \approx t$ ép mọi thực thể đích hợp lệ $t_1, t_2, \dots$ ứng với cùng $(h, r)$ (quan hệ $1$-to-$N$ như `(Country, hasCity, City)`) phải co cụm về cùng một điểm $h + r$. Trong **đánh giá có lọc (filtered evaluation)**, khi xếp hạng các đích ứng viên cho $(h, r, ?)$, các bộ ba đúng khác $(h, r, t')$ đã tồn tại trong tập train/valid/test được loại bỏ trước khi tính thứ hạng của $t$ để mô hình không bị phạt vì xếp một đáp án đúng khác lên cao hơn.

### 2.5 Cách công cụ tìm kiếm sử dụng KG và giới hạn thúc đẩy RAG

Các công cụ tìm kiếm triển khai KG theo bốn hướng chính (S8):

1. **Tìm kiếm thực thể (Entity search):** xếp hạng thực thể thay vì tài liệu, vận hành bảng tri thức (knowledge panels) và mục *"mọi người cũng tìm kiếm"*.
2. **Hiểu truy vấn (Query understanding):** liên kết từ khóa truy vấn tới thực thể và kiểu dữ liệu, mở rộng truy vấn bằng bí danh (aliases) và thực thể liên quan.
3. **Câu trả lời trực tiếp (Direct answers):** hỏi đáp trên cơ sở tri thức (KBQA) trả về thẳng sự kiện (ví dụ *"chiều cao của đỉnh Fansipan"*) thay vì mười liên kết xanh.
4. **Gợi ý (Recommendation):** đường đi nối người dùng, sản phẩm và thuộc tính giúp giải thích lý do gợi ý (*"vì bạn đã xem..."*).

Tuy vậy, KG có những **giới hạn thúc đẩy RAG**: chúng chính xác nhưng **không đầy đủ** và bị **trói buộc bởi lược đồ**, trong khi phần lớn tri thức vẫn nằm trong văn bản phi cấu trúc (S8). Truy xuất văn bản có **độ phủ rộng**, còn KG có **cấu trúc rõ ràng**; RAG và GraphRAG hướng tới kết hợp cả hai (S8).

> [!question]- Tự kiểm tra — đồ thị tri thức
> - Đồ thị tri thức $G = (E, R, T)$ là gì? *Một tập thực thể $E$, các loại quan hệ $R$, và các bộ ba $T$ như (Hanoi, capitalOf, Vietnam) (S4).*
> - Trong TransE điểm số là $-\|h + r - t\|$. Điều đó nghĩa là gì, và vì sao nó gặp khó với quan hệ một–nhiều? *Quan hệ là một phép tịnh tiến: đầu + quan hệ phải rơi vào đuôi. Nếu một đầu có nhiều đuôi hợp lệ, tất cả bị ép về cùng một điểm $h + r$ (S7).*

## 3. Nền tảng RAG (RAG Fundamentals)

Tạo sinh tăng cường truy xuất ghép một hệ thống IR và một mô hình ngôn ngữ để hoạt động như một thể thống nhất (S9).

### 3.1 Công thức cốt lõi: bộ nhớ tham số và phi tham số

Lewis và cộng sự (NeurIPS 2020) kết hợp **bộ nhớ tham số** (trọng số LM) với **bộ nhớ phi tham số** (chỉ mục truy xuất đặc trên các đoạn văn bản) bằng cách lấy biên (marginalising) câu trả lời $y$ theo truy vấn $x$ trên top-$k$ đoạn truy xuất được $z$ (S10):

$$
p(y \mid x) \approx \sum_{z \in \text{top-}k(x)} p_\eta(z \mid x) \cdot p_\theta(y \mid x, z)
$$

Trong kiến trúc RAG nguyên bản (S10):

- **Bộ truy xuất (Retriever)** $p_\eta(z \mid x)$: bộ mã hóa đặc DPR lập chỉ mục các đoạn Wikipedia;
- **Bộ sinh (Generator)** $p_\theta(y \mid x, z)$: mô hình chuỗi-sang-chuỗi (BART);
- Hệ thống được huấn luyện đầu-cuối (end-to-end), nhưng chỉ mục tài liệu vẫn **có thể thay thế mà không cần huấn luyện lại**.

Trong **thực tế triển khai hiện nay**, đa số hệ thống ghép một **LLM đóng băng** với bộ truy xuất có sẵn thông qua prompt neo nguồn như *"Chỉ trả lời dựa trên ngữ cảnh dưới đây và trích dẫn nguồn"* (S10). Khi đó, chữ **"R"** trong RAG chính là toàn bộ những gì môn Information Retrieval giảng dạy: lập chỉ mục, xếp hạng, độ liên quan và đánh giá (S10).

### 3.2 Huấn luyện bộ đọc hay chỉ dùng prompt? Atlas và In-Context RALM

Hai hướng tiếp cận tiêu biểu thể hiện sự đánh đổi giữa huấn luyện đồng thời và prompting mô hình đóng băng (S11):

- **Atlas** (Izacard và cộng sự, JMLR 2023) huấn luyện cùng lúc bộ truy xuất và bộ đọc: bộ truy xuất **Contriever** và bộ đọc **Fusion-in-Decoder (FiD) T5** được tiền huấn luyện chung trên tác vụ có truy xuất (điền từ bị che, kiểm chứng sự kiện, QA). Chỉ với 64 ví dụ few-shot trên Natural Questions, Atlas đạt **42%**, vượt qua mô hình 540B tham số với lượng tham số ít hơn $50\times$, trong khi vẫn giữ chỉ mục tài liệu thay thế được mà không cần huấn luyện lại (S11).
- **In-Context RALM** (Ram và cộng sự, TACL 2023) đóng băng hoàn toàn mô hình ngôn ngữ và ghép thẳng văn bản truy xuất vào phần tiền tố đầu vào. Cách này không cần đổi kiến trúc hay huấn luyện LM—tức hoạt động cả với LM chỉ truy cập qua API—và cho thấy **BM25** có sẵn đã giảm perplexity đáng kể, còn một bộ xếp hạng lại nhỏ nhận biết LM giúp cải thiện thêm (S11).

### 3.3 Pipeline RAG chuẩn

Pipeline RAG tiêu chuẩn tách biệt **lập chỉ mục ngoại tuyến (offline indexing)** và **xử lý trực tuyến theo từng truy vấn (online per query)** (S12):

```mermaid
flowchart LR
  subgraph Offline["Offline Indexing"]
    A["Load and Parse (PDF, HTML, OCR, ACL)"] --> B["Chunk (Passages)"]
    B --> C["Encode (BM25 / Dense)"]
    C --> D["Index (Inverted + HNSW / IVF-PQ)"]
  end
  subgraph Online["Online Per Query"]
    E["Query (Rewrite / Decompose)"] --> F["Retrieve (Hybrid Top-50..100)"]
    F --> G["Rerank (Cross-Encoder Top-5..10)"]
    G --> H["Generate (Prompt + Citations)"]
  end
  D --> F
```

- **Lập chỉ mục ngoại tuyến (S12):** (1) **Tải và phân tích (Load & parse)** PDF, HTML, slide (dùng OCR khi cần), giữ lại siêu dữ liệu như nguồn, ngày và ACL; (2) **Chia đoạn (Chunk)** thành các đoạn vài trăm token; (3) **Mã hóa (Encode)** thành biểu diễn thưa (BM25) và/hoặc vector đặc; (4) **Lập chỉ mục (Index)** vào chỉ mục nghịch đảo và chỉ mục vector (HNSW, IVF-PQ).
- **Trực tuyến theo truy vấn (S12):** (1) **Truy vấn (Query)** kèm viết lại hoặc phân rã tùy chọn; (2) **Truy xuất (Retrieve)** top-$k$ ($\approx 50$–$100$) ứng viên bằng tìm kiếm lai; (3) **Xếp hạng lại (Rerank)** bằng cross-encoder giữ lại top $\approx 5$–$10$ đoạn; (4) **Sinh (Generate)** từ prompt gồm chỉ dẫn, ngữ cảnh và câu hỏi để tạo câu trả lời có trích dẫn.

### 3.4 Các chiến lược chia đoạn (Chunking)

Việc chọn đơn vị truy xuất ảnh hưởng trực tiếp tới cả độ hồi đáp lẫn chất lượng sinh câu trả lời (S13):

| Chiến lược | Cách thực hiện | Đánh đổi |
| --- | --- | --- |
| **Kích thước cố định + chồng lấn** | Cắt theo cửa sổ cố định (ví dụ 512 token, chồng lấn 10–20%) | Đơn giản, nhanh; nhưng có thể cắt đôi câu hoặc bảng biểu |
| **Theo cấu trúc (Structure-aware)** | Cắt theo tiêu đề mục, đoạn văn, slide hoặc hàng bảng | Bảo toàn ranh giới ngữ nghĩa; phụ thuộc chất lượng bộ phân tích |
| **Ngữ nghĩa (Semantic)** | Ngắt đoạn tại vị trí độ tương đồng vector giữa các câu liên tiếp giảm mạnh | Các đoạn đồng nhất chủ đề; tốn thêm chi phí tính toán và độ dài không đều |
| **Nhỏ-tới-lớn (Small-to-big)** | Lập chỉ mục ở mức câu, nhưng trả về cả đoạn văn hoặc mục cha | Khớp chính xác ở mức mịn mà vẫn đủ ngữ cảnh rộng |
| **Đoạn có ngữ cảnh (Contextual chunks)** | Ghép thêm một tóm tắt ngắn do LLM viết về tài liệu vào đầu mỗi đoạn trước khi lập chỉ mục | Khắc phục các đoạn mồ côi thiếu chủ ngữ (ví dụ *"công ty tăng trưởng 3%"*); tăng chi phí lập chỉ mục |

*(Các đánh đổi về chunking từ S13.)*

Nguyên tắc kinh nghiệm: đoạn **quá nhỏ** sẽ mất ngữ cảnh; đoạn **quá lớn** làm loãng vector nhúng và lãng phí ngân sách token của prompt. Cần tinh chỉnh kích thước đoạn trên tập đánh giá riêng thay vì dùng một giá trị chung cho mọi bài toán (S13).

### 3.5 Ba họ bộ truy xuất (Retrievers)

RAG hiện đại sử dụng ba họ bộ truy xuất giai đoạn đầu (S14):

1. **Thưa / từ vựng (Sparse / lexical — BM25, SPLADE).** Chấm điểm dựa trên thống kê từ khóa trong chỉ mục nghịch đảo:

$$
\text{score}(q, d) = \sum_{t \in q} \operatorname{IDF}(t) \cdot \text{tf-saturation}(t, d)
$$

   Truy xuất từ vựng rất mạnh ở khớp chính xác (tên riêng, mã sản phẩm, từ hiếm) và BM25 không cần huấn luyện, dù BM25 bỏ sót từ đồng nghĩa; các mô hình thưa học được như **SPLADE** khắc phục điều này nhờ mở rộng từ khóa có học (S14).

2. **Đặc / mã hóa kép (Dense / bi-encoder — DPR, E5, BGE).** Truy vấn và tài liệu được mã hóa độc lập thành hai vector đơn và chấm điểm bằng tích vô hướng hoặc cosine:

$$
\text{score}(q, d) = \langle E_q(q), E_d(d) \rangle
$$

   Biểu diễn một vector mỗi đoạn nắm bắt tốt diễn đạt tương đương (paraphrase) và ngữ nghĩa đa ngôn ngữ, dù yếu hơn với mã định danh chính xác (S14). Bộ truy xuất đặc được huấn luyện tương phản bằng **mất mát InfoNCE** với mẫu âm cùng batch và mẫu âm khó (hard negatives) được khai thác thêm (S14):

$$
\mathcal{L}_{\text{InfoNCE}} = -\log \frac{\exp(s(q, d^+) / \tau)}{\sum_{d} \exp(s(q, d) / \tau)}
$$

3. **Tương tác trễ (Late interaction — ColBERT).** Mỗi token có một vector riêng, và độ liên quan được tính bằng **MaxSim** giữa các token truy vấn $i$ và token tài liệu $j$:

$$
\text{score}(q, d) = \sum_{i} \max_{j} (q_i \cdot d_j)
$$

   Tương tác trễ đạt độ chính xác tiệm cận cross-encoder trong khi vẫn lập chỉ mục trước được, đổi lại chỉ mục vector theo token lớn hơn; cơ chế này là nền tảng cho **ColPali** ở Phần 6 (S14).

### 3.6 Truy xuất lai và hợp nhất thứ hạng (Reciprocal Rank Fusion)

Vì bộ truy xuất thưa và đặc mắc các lỗi khác nhau, kết hợp cả hai là lựa chọn mặc định mạnh và rẻ (S15). **Reciprocal Rank Fusion (RRF)** (Cormack và cộng sự, SIGIR 2009) gộp các danh sách xếp hạng chỉ dựa trên thứ hạng tài liệu, không cần chuẩn hóa thang điểm giữa các hệ thống khác nhau (S15):

$$
\operatorname{RRF}(d) = \sum_{r \in \text{retrievers}} \frac{1}{k + \operatorname{rank}_r(d)}, \quad k \approx 60
$$

Một phương án thay thế là tổng có trọng số các điểm đã chuẩn hóa, $\alpha \cdot \text{dense} + (1 - \alpha) \cdot \text{BM25}$, với $\alpha$ được tinh chỉnh trên tập phát triển (S15).

**Ví dụ minh họa (S15, $k = 60$, điểm nhân $\times 1000$):**

| Tài liệu | Hạng BM25 | Hạng Dense | $\text{RRF} \times 1000$ |
| --- | --- | --- | --- |
| **A** | 1 | 4 | $16.4 + 15.6 = 32.0$ |
| **B** | 3 | 1 | $15.9 + 16.4 = 32.3$ |
| **C** | 2 | — | $16.1$ |

Tài liệu **B** thắng vì đạt hạng tốt ở cả hai bộ truy xuất, trong khi **C**, chỉ được BM25 tìm thấy, tụt xuống (S15).

### 3.7 Tìm kiếm láng giềng gần nhất xấp xỉ ở quy mô lớn

Tìm kiếm chính xác trên $N$ vector $d$ chiều tốn $O(N \cdot d)$ mỗi truy vấn; ở quy mô $10^8$ đoạn, hệ thống đánh đổi một phần nhỏ recall để tăng tốc nhiều bậc độ lớn bằng chỉ mục **láng giềng gần nhất xấp xỉ (ANN)** (S16):

- **HNSW** (Malkov & Yashunin, TPAMI 2018): đồ thị lân cận đa tầng tìm kiếm tham lam từ tầng thô trên cùng xuống tầng đáy dày đặc; đạt recall cao và độ trễ thấp nhưng tốn RAM (S16).
- **IVF + PQ** (Jégou và cộng sự, TPAMI 2011): phân cụm vector thành các danh sách nghịch đảo (chỉ dò `nprobe` cụm gần nhất) và dùng **lượng tử hóa tích (product quantisation — PQ)** nén mỗi vector còn vài byte (S16).
- **Công cụ:** các thư viện như **FAISS** và **ScaNN**, cùng các cơ sở dữ liệu vector như **Milvus**, **Qdrant**, **Weaviate**, **pgvector**, và **Elasticsearch / OpenSearch kNN**, đi kèm bộ lọc siêu dữ liệu cho ACL và ngày tháng (S16).

Các tham số chính cần chỉnh là `M`, `efSearch` (HNSW) và `nlist`, `nprobe` (IVF); thử nghiệm cần luôn báo cáo **recall@k so với tìm kiếm chính xác** song song với độ trễ (S16).

### 3.8 Xếp hạng lại: truy xuất vì recall, xếp hạng lại vì precision

Kiến trúc hai giai đoạn cân bằng giữa tốc độ và đối khớp ngữ nghĩa sâu (S17):

- **Giai đoạn 1 — Bi-encoder:** $s = E(q) \cdot E(d)$. Tài liệu được mã hóa ngoại tuyến để tìm kiếm cỡ mili-giây trên hàng triệu đoạn, nhưng vector truy vấn và tài liệu không tương tác từng token (S17).
- **Giai đoạn 2 — Cross-encoder:** $s = \operatorname{MLP}(\operatorname{BERT}([\text{CLS}]\, q \, [\text{SEP}]\, d))$. Attention đầy đủ giữa truy vấn và đoạn văn cho độ chính xác cao hơn nhiều, nhưng đòi hỏi một lượt lan truyền xuôi cho mỗi cặp `(query, passage)`, nên chỉ áp dụng cho top 50–100 ứng viên (S17).

Các điểm thực hành quan trọng khi rerank (S17):

- Các bộ rerank mã nguồn mở gồm **monoT5**, **BGE-reranker**, các cross-encoder `ms-marco`, và rerank dạng danh sách bằng LLM (kiểu RankGPT).
- Bộ rerank cũng đóng vai trò **bộ lọc**: loại bỏ đoạn có điểm dưới ngưỡng thay vì luôn truyền đủ $k$ đoạn.
- **Đa dạng hóa (MMR)** tránh nhồi vào LLM năm đoạn gần như trùng lặp nhau.

### 3.9 Ghép prompt, neo nguồn và từ chối trả lời

Sau khi chọn xong các đoạn, chúng được định dạng thành prompt có cấu trúc tách rõ quy tắc hệ thống, các đoạn ngữ cảnh đánh số và câu hỏi người dùng (S18):

```text
# system
Answer ONLY from the sources.
Cite each claim as [n].
If the sources are insufficient,
say "I don't know".

# context
[1] (syllabus.pdf, p.3) ...
[2] (faq.html, 2026-09) ...
[3] (lecture7.pptx, slide 12) ...

# user
When is the sample project due?
```

Ba nguyên tắc chi phối bước sinh câu trả lời (S18):

- **Thứ tự rất quan trọng:** LLM khai thác thông tin ở **đầu và cuối** ngữ cảnh dài tốt hơn phần giữa (*"Lost in the Middle"*, Liu và cộng sự, TACL 2024), nên cần đặt các đoạn tốt nhất ở đầu hoặc cuối.
- **Quy nguồn (Attribution):** giữ nguyên ID nguồn xuyên suốt pipeline, hiển thị trích dẫn dạng liên kết, và có thể kiểm tra từng câu sinh ra đối chiếu với đoạn được trích dẫn.
- **Từ chối trả lời (Abstention):** một câu *"không tìm thấy"* trung thực tốt hơn nhiều so với suy đoán trôi chảy nhưng sai, đặc biệt ở các lĩnh vực rủi ro cao.

### 3.10 Chẩn đoán nơi RAG cơ bản gặp lỗi

Khi pipeline RAG thất bại, hãy chẩn đoán **từ trên xuống**: kiểm tra recall truy xuất trước rồi mới xét độ trung thực—vì đa số "lỗi LLM" trong RAG thực chất là lỗi truy xuất (S19):

| Giai đoạn | Dạng lỗi | Cách khắc phục điển hình |
| --- | --- | --- |
| **Truy vấn (Query)** | Truy vấn mơ hồ, nhiều ý hoặc phụ thuộc hội thoại (*"còn năm ngoái thì sao?"*) | Viết lại truy vấn, phân rã, cô đọng lịch sử hội thoại |
| **Truy xuất (Retrieval)** | Đoạn vàng không lọt top-$k$; lệch từ vựng | Tìm kiếm lai, bộ nhúng tốt hơn, tinh chỉnh, HyDE |
| **Xếp hạng (Ranking)** | Đoạn vàng có được truy xuất nhưng xếp hạng thấp, bị chìm giữa nhiễu | Cross-encoder rerank, MMR, bộ lọc siêu dữ liệu |
| **Ngữ cảnh (Context)** | Câu trả lời nằm rải rác ở nhiều đoạn hoặc nhiều tài liệu (đa chặng, toàn cục) | Truy xuất lặp, chỉ mục phân cấp, GraphRAG |
| **Sinh (Generation)** | Bỏ qua ngữ cảnh, quá tin vào một đoạn sai, hoặc thiếu trích dẫn | Prompt chặt chẽ hơn, tự kiểm chứng, truy xuất hiệu chỉnh |

*(Phân loại lỗi từ S19.)*

> [!question]- Tự kiểm tra — quy trình RAG
> - Với RRF và $k = 60$: tài liệu A đứng thứ 1 theo BM25 và thứ 3 theo bộ truy xuất dày; tài liệu B đứng thứ 2 ở cả hai. Tài liệu nào thắng? *A: $1/61 + 1/63 \approx 0.03227$; B: $2/62 \approx 0.03226$; A nhỉnh hơn một chút (S15).*
> - Vì sao dùng RRF thay vì lấy trung bình điểm? *Điểm BM25 và độ tương tự cosine nằm trên các thang khác nhau; RRF chỉ dùng thứ hạng (S15).*
> - Vì sao truy xuất nhiều ứng viên rồi xếp hạng lại bằng cross-encoder? *Bi-encoder nhanh và tìm được ứng viên (recall); cross-encoder đọc truy vấn và đoạn văn cùng nhau, chính xác nhưng quá chậm cho cả bộ sưu tập (precision) (S17).*

## 4. RAG nâng cao (Advanced RAG)

Các kỹ thuật RAG nâng cao thay thế luồng truy xuất một lần tĩnh bằng biến đổi truy vấn, quyết định truy xuất thích nghi, vòng lặp tác tử tìm kiếm và chỉ mục phân cấp (S20).

### 4.1 Biến đổi truy vấn trước khi truy xuất

Trước khi đưa vào chỉ mục, bản thân truy vấn có thể được biến đổi theo bốn cách (S21):

- **Viết lại và cô đọng (Rewriting & condensation):** biến một lượt chat phụ thuộc ngữ cảnh thành truy vấn độc lập (ví dụ *"and last year?"* $\to$ *"Information Retrieval project deadline in 2026"*).
- **Mở rộng đa truy vấn (Multi-query expansion):** yêu cầu LLM sinh nhiều cách diễn đạt tương đương, truy xuất cho từng bản và gộp bằng RRF—phiên bản thời đại LLM của phản hồi giả liên quan (pseudo-relevance feedback).
- **HyDE (Hypothetical Document Embeddings, Gao và cộng sự, ACL 2023):** sinh một *câu trả lời giả định*, nhúng đoạn giả định đó và dùng vector ấy để tìm kiếm, tận dụng việc độ tương đồng câu-trả-lời với câu-trả-lời tốt hơn câu-hỏi với câu-trả-lời.
- **Phân rã (Decomposition):** tách câu hỏi đa chặng thành chuỗi câu hỏi con nối tiếp (ví dụ *"Ai phát hiện ra radium?"* $\to$ *"Bà sinh ra ở đâu?"*).

### 4.2 Truy xuất thích nghi: Self-RAG, CRAG, Adaptive-RAG và FLARE

Thay vì luôn truy xuất cố định ngay đầu tiên, các phương pháp thích nghi xem truy xuất là một **quyết định có chi phí** (S22):

| Phương pháp | Ý tưởng chính |
| --- | --- |
| **Self-RAG** (Asai và cộng sự, ICLR 2024) | Huấn luyện LM phát ra các token phản tư (`retrieve?`, `is this passage relevant?`, `is my sentence supported?`, `is it useful?`) và điều hướng quá trình giải mã theo các đánh giá này |
| **CRAG** (Yan và cộng sự, 2024) | Dùng một bộ đánh giá nhẹ phân loại tài liệu truy xuất là `correct`, `ambiguous` hoặc `incorrect`; kết quả kém kích hoạt tìm kiếm web còn kết quả tốt được tinh lọc thành các dải ý chính |
| **Adaptive-RAG** (Jeong và cộng sự, NAACL 2024) | Bộ phân loại độ phức tạp truy vấn định tuyến từng câu hỏi tới không truy xuất, truy xuất một bước hoặc truy xuất nhiều bước |
| **FLARE** (Jiang và cộng sự, EMNLP 2023) | Sinh đón đầu; khi các token sắp tới có độ tin cậy thấp, dùng chính chúng làm truy vấn để tìm ngữ cảnh mới và sinh lại |

*(Các phương pháp truy xuất thích nghi từ S22.)*

### 4.3 Agentic RAG và Search-R1

**Agentic RAG** biến chính mô hình ngôn ngữ thành một tác tử tìm kiếm theo vòng lặp **ReAct** (`think -> call a tool -> observe -> think...`; Yao và cộng sự, ICLR 2023) (S23). Các công cụ gồm tìm kiếm vector, BM25, SQL, SPARQL/Cypher trên KG, tìm kiếm web và thực thi mã. Giống người tìm kiếm thật, tác tử tự điều chỉnh truy vấn sau khi đọc kết quả trung gian (ví dụ gọi `search("radium discovered by")`, quan sát `Marie and Pierre Curie, 1898`, rồi truy vấn `kg.query(Marie_Curie, bornIn)` $\to$ `Warsaw`, và `kg.query(Warsaw, country)` $\to$ `Poland` để trả lời `Poland [1][2]`) (S23). Các hệ thống "deep research" chạy hàng chục đến hàng trăm bước như vậy để viết báo cáo có trích dẫn, nhưng phải trả giá bằng độ trễ, lượng token tiêu thụ, tích tụ lỗi qua chuỗi dài và việc đánh giá khó hơn (S23).

**Search-R1** (Jin và cộng sự, COLM 2025) tiến xa hơn prompting tác tử bằng cách **học cách tìm kiếm qua học tăng cường (RL)** (PPO hoặc GRPO) với công cụ tìm kiếm chạy trực tiếp trong rollout huấn luyện (S24):

- Trong quá trình suy luận `<think>...</think>`, LLM tự viết các truy vấn `<search>`; kết quả được chèn lại qua thẻ `<information>...</information>` cho tới khi mô hình xuất `<answer>...</answer>` (S24).
- Huấn luyện chỉ dùng **phần thưởng kết quả cuối (outcome reward)** (khớp chính xác đáp án cuối, không cần nhãn từng bước) và **che (mask) các token được truy xuất khỏi hàm mất mát**, nhờ đó mô hình học *cách tìm kiếm* chứ không học vẹt/chép lại đoạn truy xuất (S24).
- Search-R1 đạt **+24%** (Qwen2.5-7B) và **+20%** (3B) so với các baseline RAG trên 7 bộ dữ liệu QA (S24).

### 4.4 Lập chỉ mục phân cấp: RAPTOR

**RAPTOR** (Sarthi và cộng sự, ICLR 2024) xây dựng cây trừu tượng hóa từ dưới lên trên các đoạn văn bản: nhúng các đoạn lá, phân cụm bằng Mô hình Hỗn hợp Gaussian (GMM) trên vector giảm chiều, dùng LLM tóm tắt từng cụm và lặp đệ quy lên tới một nút gốc duy nhất (S25). Khi truy vấn, **truy xuất cây gộp (collapsed-tree retrieval)** tìm kiếm đồng thời tất cả các nút ở mọi tầng để câu hỏi chi tiết khớp vào nút lá còn câu hỏi chủ đề khớp vào nút tóm tắt—cùng trực giác với tóm tắt cộng đồng của GraphRAG ở phần tiếp theo (S25).

> [!question]- Tự kiểm tra — RAG nâng cao
> Truy xuất thích ứng quyết định điều gì, và nêu một phương pháp. *Có truy xuất hay không, và các đoạn truy xuất được có đủ tốt không, trước hoặc trong khi sinh; ví dụ Self-RAG, CRAG, Adaptive-RAG, FLARE (S22).*

## 5. GraphRAG: Đồ thị tri thức làm chỉ mục cho RAG

GraphRAG hợp nhất hai nửa của bài giảng bằng cách dùng đồ thị tri thức làm chỉ mục truy xuất cho quá trình tạo sinh (S26).

### 5.1 Những câu hỏi mà truy xuất đoạn phẳng xử lý kém

Ba nhóm truy vấn cho thấy giới hạn của tìm kiếm tương đồng trên các đoạn rời rạc (S27):

- **Câu hỏi đa chặng (chuỗi sự kiện):** *"Người hướng dẫn của tác giả bài báo X nào cũng từng hướng dẫn một người đoạt giải Turing?"* — mỗi chặng nằm ở một tài liệu khác nhau nên không đoạn đơn lẻ nào khớp đủ cả chuỗi.
- **Câu hỏi toàn cục / tổng hợp chủ đề (Global / sensemaking):** *"Các hướng nghiên cứu chính trong 2.000 bản tóm tắt này là gì?"* — không có một đoạn duy nhất nào chứa bức tranh toàn tập dữ liệu.
- **Truy vấn tổng hợp đếm và so sánh (Aggregation):** *"Có bao nhiêu nhà cung cấp tại Việt Nam cung ứng linh kiện P?"* — đòi hỏi cấu trúc và phép đếm chính xác thay vì độ tương đồng ngữ nghĩa.

Ở góc nhìn đồ thị, thực thể kết nối thông tin xuyên tài liệu, các cộng đồng (communities) tóm tắt chủ đề, và đường đi giúp suy luận trở nên tường minh và giải thích được (S27).

### 5.2 Microsoft GraphRAG: từ cục bộ đến toàn cục

Microsoft **GraphRAG** (Edge và cộng sự, 2024) xây dựng chỉ mục cộng đồng phân cấp từ văn bản thô qua năm bước ngoại tuyến (S28):

1. **Chia đoạn (Chunk):** tách tài liệu nguồn thành các đoạn văn bản.
2. **Trích xuất (Extract):** dùng LLM trích xuất thực thể, quan hệ và khẳng định (claims) kèm mô tả.
3. **Dựng đồ thị (Build graph):** gộp thực thể trùng lặp và gán trọng số cạnh theo tần suất đồng xuất hiện.
4. **Cộng đồng (Communities):** phân hoạch đồ thị theo phân cấp bằng **thuật toán gom cụm Leiden**.
5. **Tóm tắt (Summarise):** sinh báo cáo LLM cho mọi cộng đồng ở mọi tầng phân cấp.

Khi truy vấn, hệ thống hỗ trợ hai chế độ bổ trợ lẫn nhau (S28):

- **Tìm kiếm cục bộ (Local search)** (câu hỏi xoay quanh thực thể): khớp truy vấn tới thực thể rồi gom các nút láng giềng, quan hệ, báo cáo cộng đồng và đoạn nguồn liên quan.
- **Tìm kiếm toàn cục (Global search)** (câu hỏi toàn bộ kho dữ liệu): thực hiện **map-reduce** trên các tóm tắt cộng đồng—sinh câu trả lời cục bộ song song từ từng báo cáo cộng đồng rồi rút gọn (reduce) thành một câu trả lời tổng hợp.

### 5.3 Các họ RAG dựa trên đồ thị

Bên cạnh Microsoft GraphRAG, không gian thiết kế gồm nhiều kiến trúc RAG đồ thị khác nhau (S29):

| Phương pháp | Nguồn và cấu trúc đồ thị | Ý tưởng truy xuất |
| --- | --- | --- |
| **GraphRAG** (Edge và cộng sự, 2024) | Đồ thị thực thể do LLM trích xuất + cụm Leiden | Tìm kiếm thực thể cục bộ; map-reduce toàn cục trên tóm tắt cộng đồng |
| **LightRAG** (Guo và cộng sự, 2024) | Đồ thị thực thể–quan hệ kèm mô tả khóa–giá trị | Từ khóa hai mức (thấp = thực thể, cao = chủ đề); hỗ trợ cập nhật tăng dần |
| **HippoRAG** (Gutiérrez và cộng sự, NeurIPS 2024) | KG từ Open-IE đóng vai trò "chỉ mục hồi hải mã" | Personalized PageRank (PPR) gieo hạt từ thực thể truy vấn để truy xuất đa chặng trong một bước |
| **Think-on-Graph** (Sun và cộng sự, ICLR 2024) | KG có sẵn (Freebase, Wikidata) | LLM thực hiện tìm kiếm chùm (beam search) lặp trên các đường đi KG |
| **G-Retriever** (He và cộng sự, NeurIPS 2024) | Đồ thị có thuộc tính văn bản (textual graphs) | Trích xuất đồ thị con Prize-Collecting Steiner Tree (PCST) đưa vào GNN + LLM |

*(Các họ RAG dựa trên đồ thị từ S29.)*

Ba trục để so sánh các phương pháp: **nguồn gốc đồ thị** (tuyển chọn sẵn hay tự trích xuất), **đối tượng truy xuất** (nút, đường đi, đồ thị con hay tóm tắt), và **cách nạp vào LLM** (văn bản thô, bộ ba tuyến tính hóa hay token GNN) (S29).

### 5.4 Tìm kiếm vector so với tìm kiếm KG và tìm kiếm lai

Các slide S30–S33 đối chiếu hệ thống ba kiến trúc truy xuất:

1. **Tìm kiếm dựa trên vector (S30).** Ngoại tuyến: tài liệu $\to$ nhúng đoạn (E5/BGE) $\to$ chỉ mục vector (HNSW, IVF-PQ, pgvector). Trực tuyến: truy vấn $\to$ nhúng truy vấn $\to$ ANN top-$k$ (cosine/tích vô hướng) $\to$ cross-encoder rerank tùy chọn $\to$ LLM trả lời + trích dẫn.
   - *Ưu điểm:* khớp ngữ nghĩa diễn đạt tương đương/đồng nghĩa; rẻ khi lập chỉ mục và cập nhật (thêm/xóa vector); hệ sinh thái công cụ hoàn thiện, nhanh.
   - *Nhược điểm:* không có quan hệ liên đoạn tường minh; yếu với từ chính xác, ID, con số (cần bổ sung BM25); điểm số tương đồng không phải bằng chứng và nhạy với cách chunk.
   - *Khi nào dùng:* kho văn bản phi cấu trúc lớn, câu hỏi cục bộ/sự kiện trả lời được từ 1–2 đoạn, nguyên mẫu thử nghiệm và dữ liệu thay đổi nhanh.

2. **Tìm kiếm dựa trên KG (S31).** Ngoại tuyến: văn bản nguồn hoặc KG sẵn có $\to$ trích xuất bộ ba (NER, RE, liên kết thực thể) $\to$ kho đồ thị (Neo4j, RDF/SPARQL). Trực tuyến: truy vấn $\to$ liên kết thực thể (nút hạt giống) $\to$ duyệt ($k$-hop, Cypher, PPR) $\to$ tuyến tính hóa bộ ba/đường đi thành văn bản $\to$ LLM trả lời + bằng chứng đường đi.
   - *Ưu điểm:* trả lời câu hỏi đa chặng bằng cách đi theo cạnh; giải thích được qua đường đi và bộ ba; hỗ trợ truy vấn có cấu trúc chính xác (lọc, đếm, so sánh).
   - *Nhược điểm:* tốn kém xây dựng và thiết kế lược đồ; mong manh vì lỗi liên kết thực thể hoặc thiếu cạnh sẽ lan truyền; mất sắc thái văn bản và cần trích xuất lại khi cập nhật.
   - *Khi nào dùng:* miền giàu thực thể (y sinh, pháp lý, danh mục sản phẩm), câu hỏi quan hệ/đa chặng/tổng hợp, và bài toán cần dấu vết kiểm toán (audit trail).

3. **Tìm kiếm lai: tương đồng + quan hệ (S32).** Kết hợp cả hai nhánh qua bộ định tuyến (router) và tầng hợp nhất/liên kết:

```mermaid
flowchart LR
  Q["Query (Natural Language)"] --> R["Router (Classify Query Type)"]
  R --> V["Vector + BM25 (Top-k Chunks)"]
  R --> G["Graph (Entities, k-Hop Paths)"]
  V -. "seed / expand" .- G
  V --> F["Fuse + Link (RRF, Chunk-Entity)"]
  G --> F
  F --> L["LLM (Cited, Path-Aware Answer)"]
```

   - *Ba mẫu phối hợp (S32):* **vector trước** (truy xuất đoạn rồi mở rộng láng giềng trong đồ thị), **đồ thị trước** (duyệt KG rồi lấy đoạn văn bản hậu thuẫn), hoặc **hai nhánh song song + hợp nhất**.
   - *Ưu điểm:* kết hợp độ phủ (recall) của vector/BM25 với độ chính xác quan hệ của đồ thị; xử lý tốt cả tra cứu đơn giản lẫn đa chặng/toàn cục; đường đi giải thích còn đoạn văn cung cấp trích dẫn.
   - *Nhược điểm:* phải dựng, đồng bộ và bảo trì hai chỉ mục; độ trễ cao hơn và nhiều tham số cần chỉnh (router, fusion, $k$); khó gỡ lỗi hơn vì một trong hai nhánh đều có thể hỏng.

| Tiêu chí | Vector RAG | RAG dựa trên đồ thị |
| --- | --- | --- |
| **Tốt nhất cho** | Câu hỏi cục bộ, sự kiện đơn lẻ, nhiều diễn đạt tương đương | Câu hỏi đa chặng, quan hệ, cấp toàn kho dữ liệu |
| **Chi phí lập chỉ mục** | Thấp: một vector nhúng mỗi đoạn | Cao: LLM trích xuất toàn bộ kho tài liệu, phân giải thực thể |
| **Cập nhật** | Dễ: thêm hoặc xóa vector | Khó hơn: trích xuất lại, gộp nút, gom cụm lại |
| **Khả năng giải thích** | Chỉ có điểm tương đồng | Đường đi và thực thể tường minh làm bằng chứng |
| **Rủi ro chính** | Bỏ sót liên kết xuyên giữa các đoạn | Lỗi trích xuất và thiếu cạnh lan truyền |

*(Bảng so sánh từ S33.)*

Trong thực tế, **kiến trúc lai (hybrid)** là lựa chọn chuẩn: Vector + BM25 đảm bảo recall trên văn bản, đồ thị quản lý thực thể và quan hệ, và một bộ định tuyến hoặc tác tử chọn nhánh cho từng truy vấn (S33). Các nghiên cứu đối sánh năm 2025 cho thấy đồ thị giúp ích nhiều nhất ở câu hỏi suy luận phức tạp và có thể kém hơn RAG phẳng trên các câu tra cứu đơn giản (S33).

> [!question]- Tự kiểm tra — GraphRAG
> Truy xuất theo đoạn phẳng xử lý kém những câu hỏi nào, và khi nào RAG dựa trên đồ thị đáng với chi phí? *Câu hỏi nhiều bước, câu hỏi về quan hệ giữa các thực thể, và câu hỏi trên toàn bộ kho ("các chủ đề chính là gì?"); với tra cứu sự kiện đơn giản, RAG vectơ thường đủ và rẻ hơn (S27–S33).*

## 6. RAG đa phương thức và Đồ thị tri thức đa phương thức

Phần 6 mở rộng tạo sinh tăng cường truy xuất ra ngoài văn bản thuần sang trang tài liệu quét, hình ảnh, đồ thị tri thức đa phương thức và video dài (S34).

### 6.1 Toàn cảnh và công thức chung

Trải rộng qua năm mảng đa phương thức—**Tài liệu** (M3DocRAG), **Đồ thị tri thức** (M³KG-RAG), **VQA dựa trên tri thức** (KAT, FLMR, ReflectiVA, Wiki-R1, CogniVerse, MR-RAG), **Tạo sinh** (SmallCap, RA-CM3, Re-Imagen, ImageRAG), và **Video** (Goldfish, VideoRAG KAIST, VideoRAG HKU, Video-RAG, EC-RAG)—công thức nền vẫn thống nhất: **mã hóa truy vấn $\to$ truy xuất bằng chứng ở phương thức phù hợp $\to$ điều kiện hóa bộ sinh (đa phương thức) dựa trên bằng chứng đó** (S35).

Khi tài liệu chứa bố cục trực quan, biểu đồ hoặc ảnh, kỹ sư có ba lựa chọn đầu vào (S36):

- **Lựa chọn A — Chuyển sang văn bản:** chạy OCR, sinh chú thích và phân tích bố cục rồi dùng RAG văn bản thông thường. Đơn giản nhưng biểu đồ, sơ đồ và bố cục dễ bị mất hoặc sai lệch.
- **Lựa chọn B — Nhúng trực tiếp ảnh trang:** **ColPali** (Faysse và cộng sự, ICLR 2025) dùng VLM tạo các vector nhúng mảng ảnh (patch embeddings) cho mỗi trang và đối khớp với token truy vấn theo cơ chế tương tác trễ kiểu ColBERT; **VisRAG** (Yu và cộng sự, ICLR 2025) truy xuất trực tiếp ảnh trang và nạp thẳng vào VLM.
- **Lựa chọn C — Không gian nhúng chung:** các bộ mã hóa kiểu **CLIP / SigLIP** đưa văn bản và ảnh vào cùng một không gian để truy xuất ảnh, khung hình hoặc sản phẩm bằng văn bản trước khi VLM trả lời.

Các ứng dụng tiêu biểu gồm hỏi đáp slide và giáo trình, VQA về di sản văn hóa, tìm kiếm thương mại điện tử, truy xuất khoảnh khắc trong video dài, và trợ lý trí nhớ trên kính thông minh (S36).

### 6.2 RAG cho tài liệu trực quan: M3DocRAG

**M3DocRAG** (Cho và cộng sự, 2024) giải quyết các câu hỏi miền mở trải dài nhiều tệp PDF và nhiều trang, nơi OCR làm mất biểu đồ, bảng biểu và hình minh họa (S37):

1. **Nhúng (Embed):** kết xuất từng trang PDF thành ảnh và mã hóa các mảng ảnh bằng **ColPali**.
2. **Truy xuất (Retrieve):** xếp hạng trang qua tương tác trễ **MaxSim**, tăng tốc bằng chỉ mục xấp xỉ cho bối cảnh miền mở.
3. **Trả lời (Answer):** đưa top-$K$ ảnh trang truy xuất được cùng truy vấn văn bản vào một LM đa phương thức.

Phương pháp được đánh giá trên **M3DocVQA** với câu hỏi miền mở trên **hơn 3.000 tệp PDF** và **hơn 40.000 trang** (S37).

### 6.3 Đồ thị tri thức đa phương thức và M³KG-RAG

Một **KG đa phương thức** gắn ảnh (cùng âm thanh, video) vào thực thể dưới dạng thuộc tính hoặc nút media nối bằng các quan hệ như `depicts` (S38). Các nguồn tài nguyên gồm thuộc tính ảnh Wikidata (`P18`) kết hợp Wikimedia Commons, **IMGpedia**, và **MMKG** (Liu và cộng sự, ESWC 2019), phục vụ liên kết thực thể đa phương thức, hoàn thiện KG đa phương thức và VQA dựa trên tri thức (OK-VQA, A-OKVQA) (S38). Ví dụ, từ một bức ảnh cổng đền, liên kết thực thể thị giác nhận ra **Văn Miếu (Temple of Literature, Hà Nội)**, truy xuất đoạn bài viết và sự kiện KG (`founded 1070`, `dedicatedTo Confucius`), rồi để VLM sinh câu trả lời có trích dẫn (S38). Một bài toán mở quan trọng là các thực thể đuôi dài và đặc thù văn hóa còn thiếu hụt trong cả KG lẫn dữ liệu tiền huấn luyện của VLM, khiến truy xuất càng thiết yếu (S38).

**M³KG-RAG** (Park và cộng sự, CVPR 2026) giải quyết cả khâu xây dựng lẫn truy xuất KG đa phương thức (S39–S40):

- **Xây dựng (pipeline đa tác tử, S39):** (1) **Bộ ba giàu ngữ cảnh**—tác tử Rewriter viết lại chú thích âm thanh/hình ảnh cùng ngữ cảnh ngoài thành văn bản giàu tri thức rồi trích xuất bộ ba `(entity, relation, entity)`; (2) **Neo tri thức (Knowledge grounding)**—chuẩn hóa khái niệm và tìm kiếm trong các KB mở để thu thập mô tả ứng viên (có LLM dự phòng nếu không tìm được); (3) **Tinh lọc mô tả**—tác tử chọn lọc và tinh chỉnh mô tả, được tác tử Inspector chấm điểm và yêu cầu chạy lại nếu không đạt.
- **Truy xuất + GRASP (S40):** thay vì dồn mọi phương thức vào một không gian chung (dẫn tới lỗi trong ví dụ hỏi đáp âm thanh–hình ảnh khi một *còi báo động quay trên mặt đất* bị nhận nhầm thành *"speaker"*), M³KG-RAG thực hiện **truy xuất theo từng phương thức** (âm thanh, hình ảnh, văn bản riêng biệt), mở rộng **đa chặng** trên đồ thị, và áp dụng **GRASP (Grounded Retrieval And Selective Pruning)** để các mô hình neo thị giác/âm thanh xác minh từng thực thể có thực sự xuất hiện trong ảnh/âm thanh hay không, tỉa bỏ bộ ba lạc đề trước khi giao đồ thị con gọn và đã xác thực cho MLLM (S40).

### 6.4 Hỏi đáp trực quan dựa trên tri thức (KB-VQA)

Sáu công trình trong Phần 6 giải quyết các bài toán VQA cần tri thức thế giới hoặc tri thức chuyên ngành ngoài ảnh (S41–S46):

- **KAT** (Gui và cộng sự, NAACL 2022) kết hợp tri thức **tường minh** (bộ truy xuất tương phản tìm thực thể và mô tả từ Wikidata) với tri thức **ngầm ẩn** (GPT-3 được nhắc bằng chú thích ảnh và nhãn đối tượng để đề xuất đáp án cùng bằng chứng), suy luận đồng thời trên cả hai qua kiến trúc encoder-decoder kiểu Fusion-in-Decoder (FiD), đạt **54.4% trên OK-VQA** (+6 điểm so với mức tốt nhất trước đó) (S41).
- **FLMR** (Lin và cộng sự, NeurIPS 2023; tiếp nối bởi **PreFLMR**, ACL 2024) cải tiến RA-VQA (vốn dùng DPR) bằng hai điểm sửa: (1) bổ sung token từ mô hình thị giác (toàn ảnh + vùng cắt) ánh xạ vào không gian của bộ truy xuất văn bản vì chú thích ảnh bỏ sót chi tiết thị giác, và (2) dùng vector nhúng mức token chấm điểm bằng **ColBERT MaxSim** thay cho một vector thô duy nhất, tăng **Recall@5 thêm +8%** và đạt **~61% điểm VQA trên OK-VQA** (S42).
- **ReflectiVA** (Cocchi và cộng sự, CVPR 2025) đưa cơ chế Self-RAG sang MLLM bằng cách huấn luyện mô hình nền LLaVA (qua giám sát hai giai đoạn từ bộ gán nhãn trong bài viết) phát ra token `<RET>`/`<NORET>` (có cần truy xuất không) và `<REL>`/`<NOREL>` (đoạn truy xuất có liên quan không), giữ nguyên kỹ năng VQA thông thường đồng thời đạt kết quả mạnh trên Encyclopedic-VQA và InfoSeek (S43).
- **Wiki-R1** (ICLR 2026) giải quyết hiện tượng RL bị đình trệ trên KB-VQA khi truy xuất có nhiễu (các rollout gần như đúng hết hoặc sai hết nên advantage bằng 0): tác giả đưa ra **giáo trình dữ liệu (data curriculum)** (bắt đầu từ đoạn vàng, sau đó thêm đoạn nhiễu, cuối cùng mới dùng truy xuất nhiễu thật) và **lấy mẫu theo giáo trình** (lan truyền độ khó từ phần thưởng đã quan sát sang mẫu chưa thấy), nâng **EVQA từ 35.5 lên 37.1** và **InfoSeek từ 40.1 lên 44.1** (S44).
- **CogniVerse** (Fang và cộng sự, CVPR 2026) tích hợp ba mô-đun: (1) phản tư nhận thức ($\delta \in \{0, 1\}$ quyết định truy xuất hay trả lời trực tiếp), (2) truy xuất đa phương thức căn chỉnh biểu diễn hình ảnh, văn bản và KG trong **không gian hyperbolic (Riemannian)** với mất mát vận chuyển tối ưu (optimal-transport) cùng tinh lọc đồ thị phổ (spectral refinement), và (3) tạo sinh phân cấp gộp bằng chứng cục bộ và ngữ cảnh toàn cục trên MultiModalQA và WebQA (S45).
- **MR-RAG** (Li và cộng sự, CVPR 2026) nhắm vào VQA y tế trên cặp ảnh X-quang ngực – báo cáo y khoa bằng **MCR** (một adapter hợp nhất độ tương đồng ảnh–ảnh, văn bản–văn bản và xuyên phương thức thay vì dùng một điểm đơn lẻ) và **IFA** (tăng cường attention tại các tầng chọn lọc của LVLM hướng tới tài liệu liên quan nhất để làm loãng nhiễu), tăng độ chính xác tới **+6.4%** trên ba bộ dữ liệu y tế (S46).

### 6.5 Truy xuất cho sinh chú thích và sinh ảnh

Truy xuất cũng giúp các mô hình sinh thị giác tái hiện trung thực các thực thể hiếm và miền dữ liệu mới (S47–S50):

- **SmallCap** (Ramos và cộng sự, CVPR 2023): truy xuất chú thích của các ảnh tương đồng từ kho dữ liệu qua tìm kiếm CLIP ảnh-tới-văn bản và tạo prompt cho GPT-2 (*"Similar images show ... This image shows"*), nối CLIP và GPT-2 đóng băng chỉ bằng **~7M** tham số cross-attention cần huấn luyện; đổi miền chỉ cần thay kho dữ liệu (S47).
- **RA-CM3** (Yasunaga và cộng sự, ICML 2023): truy xuất tài liệu hỗn hợp văn bản/ảnh bằng CLIP và ghép vào trước bộ sinh CM3 Transformer (biểu diễn ảnh dưới dạng token VQGAN), vượt DALL-E và CM3 trong sinh ảnh và chú thích MS-COCO với **$<30\%$ chi phí tính toán huấn luyện của DALL-E**, đồng thời mở khóa khả năng sinh thực thể hiếm chính xác và học ngữ cảnh đa phương thức (S48).
- **Re-Imagen** (Chen và cộng sự, ICLR 2023): khắc phục việc mô hình khuếch tán (diffusion) văn bản-sang-ảnh bịa đặt thực thể hiếm (như giống chó *"Chortai"* hay món *"Picarones"*) bằng cách truy xuất các láng giềng `(image, text)` từ KB đa phương thức và điều kiện hóa UNet của Imagen qua attention với dẫn hướng xen kẽ (interleaved guidance), đạt mức tăng lớn nhất trên nhóm thực thể hiếm nhất trong **EntityDrawBench** (S49).
- **ImageRAG** (Shalev-Arkushin và cộng sự, ICLR 2026): pipeline **không cần huấn luyện thêm (training-free)**—sinh ảnh trước, hỏi VLM xem ảnh có khớp prompt không, dùng Guided CoT liệt kê khái niệm còn thiếu và viết câu chú thích truy xuất, lấy ảnh tham chiếu, rồi sinh lại qua cơ chế điều kiện hóa ảnh có sẵn (OmniGen hoặc IP-Adapter cho SDXL/FLUX) (S50).

### 6.6 Video RAG

Video dài kết hợp diễn biến thời gian, lời thoại, chữ trên màn hình và cảnh quay, dẫn tới năm thiết kế Video RAG tiêu biểu (S51–S56):

- **Goldfish** (Ataallah và cộng sự, ECCV 2024): cắt phim/tập phim dài thành các đoạn ngắn, mô tả từng đoạn bằng MiniGPT4-Video kèm phụ đề, nhúng phần mô tả và chỉ truy xuất top-$K$ đoạn cho QA (*"quên phần còn lại, như cá vàng"*), đạt **41.78% độ chính xác trên TVQA-long** (+14.94 điểm so với các phương pháp trước) (S51).
- **VideoRAG (KAIST)** (Jeong và cộng sự, Findings of ACL 2025): truy xuất nguyên video từ kho bằng đặc trưng LVLM kết hợp tín hiệu hình ảnh và văn bản/ASR, sau đó chọn các khung hình nhiều thông tin nhất để vừa khung ngữ cảnh. Như ví dụ *"Sau khi bắt chéo đầu to của cà vạt thì làm gì tiếp?"*, Text RAG lạc sang lịch sử cà vạt còn Image RAG là ảnh tĩnh thiếu chuyển động, trong khi VideoRAG tìm đúng video hướng dẫn bước tiếp theo (S52).
- **VideoRAG (HKU)** (Ren và cộng sự, KDD 2026): xây dựng chỉ mục **hai kênh** trên hơn 160 video (hơn 134 giờ trong **LongerVideos**)—kênh đồ thị trích xuất thực thể và quan hệ từ chú thích VLM và ASR thành một KG thống nhất xuyên suốt mọi video, cùng kênh vector nhúng hình ảnh của các đoạn clip—sau đó lọc bằng chứng qua LLM và trả lời bằng VLM (ví dụ tổng hợp thông tin về `o1` và `o1 pro` của OpenAI xuyên suốt chuỗi video 12 ngày) (S53).
- **Video-RAG** (Luo và cộng sự, NeurIPS 2025) (S54–S55): đối chiếu các LVLM ngữ cảnh dài tốn kém và tác tử GPT độc quyền với pipeline một lượt **không cần huấn luyện** trích xuất **văn bản phụ trợ** đồng bộ theo video: (1) LVLM phân rã truy vấn thành yêu cầu JSON cho `ASR`, `DET` và `TYPE`; (2) cơ sở dữ liệu Whisper ASR và OCR, lựa chọn khung hình chính bằng CLIP, cùng bộ phát hiện đối tượng từ vựng mở dựng **đồ thị cảnh (scene graph)** (số lượng, vị trí, quan hệ); (3) gộp khung hình + văn bản truy xuất + truy vấn vào bất kỳ LVLM nào—giúp một LVLM mở 72B vượt Gemini-1.5-Pro và GPT-4o trên các bộ chuẩn video dài (S54–S55).
- **EC-RAG** (Qin và cộng sự, 2026): nâng cấp Video-RAG mức khung hình qua bốn giai đoạn—(i) phân rã truy vấn, (ii) chọn khung hình chính theo **CLIP-variance** (kết hợp độ tương đồng thị giác và phương sai khung hình) để trích ASR/OCR/đồ thị cảnh, (iii) nhóm các đơn vị 30 giây thành **chuỗi sự kiện (event chain)** có thứ tự thời gian, và (iv) suy luận trên tóm tắt chuỗi sự kiện và bằng chứng—vượt truy xuất mức khung hình trên Video-MME, MLVU và LongVideoBench mà không cần huấn luyện (S56).

## 7. Đánh giá hệ thống RAG

RAG cần được đo lường ở ba cấp độ: **riêng bộ truy xuất**, **riêng bộ sinh**, và **toàn trình đầu-cuối** (S57).

### 7.1 Các thước đo chất lượng truy xuất

Các thước đo IR kinh điển vẫn là nền tảng để đánh giá tầng truy xuất của RAG (S58):

- **Recall@k:** tỉ lệ các đoạn vàng nằm trong top $k$. Vì LLM không thể sử dụng bằng chứng mà nó chưa từng nhìn thấy, Recall@k là thước đo then chốt nhất của RAG (S58):

$$
\operatorname{Recall}@k = \frac{|\operatorname{Rel} \cap \operatorname{Top}_k|}{|\operatorname{Rel}|}
$$

- **Mean Reciprocal Rank (MRR):** đo mức độ đứng cao của đoạn liên quan đầu tiên trên tập truy vấn $Q$ (S58):

$$
\operatorname{MRR} = \frac{1}{|Q|} \sum_{q \in Q} \frac{1}{\operatorname{rank}_q}
$$

- **nDCG@k:** đánh giá độ liên quan phân cấp $\operatorname{rel}_i$ với chiết khấu theo vị trí thông qua $\operatorname{DCG}@k$ (chuẩn hóa theo $\operatorname{IDCG}@k$ lý tưởng) (S58):

$$
\operatorname{DCG}@k = \sum_{i=1}^{k} \frac{2^{\operatorname{rel}_i} - 1}{\log_2(i + 1)}
$$

- **Context precision:** tỉ lệ các đoạn được đặt vào prompt thực sự liên quan; context precision thấp đưa nhiều nhiễu vào ngữ cảnh và lãng phí token (S58).

Khi chưa có nhãn vàng, có thể tự tạo tập kiểm thử nhỏ bằng cách lấy mẫu các đoạn văn bản, nhờ LLM viết câu hỏi trả lời được từ mỗi đoạn rồi lọc thủ công: **100–200 câu hỏi chất lượng** đã đủ làm lộ phần lớn vấn đề của bộ truy xuất (S58).

### 7.2 Chất lượng bộ sinh: trung thực, liên quan và chính xác

Chất lượng sinh câu trả lời được đánh giá trên ba trục (S59):

- **Độ trung thực (Faithfulness):** mọi khẳng định trong câu trả lời có được ngữ cảnh truy xuất hậu thuẫn không? Đo bằng cách tách câu trả lời thành từng khẳng định đơn rồi kiểm tra từng khẳng định bằng mô hình NLI hoặc LLM giám khảo.
- **Độ liên quan câu trả lời (Answer relevance):** câu trả lời có đi thẳng vào câu hỏi mà không lan man hay độn chữ không?
- **Độ chính xác (Correctness):** mức độ khớp với đáp án chuẩn—đo bằng exact match (EM) và token F1 cho câu trả lời ngắn, hoặc LLM giám khảo / người chấm cho câu trả lời dài.

Các bộ công cụ chuẩn gồm **RAGAS** (Es và cộng sự, EACL 2024 demo), **ARES** và **TruLens**, cùng **ALCE** (Gao và cộng sự, EMNLP 2023) cho citation precision và citation recall (S59). Khi dùng **LLM-as-a-judge**, cần lưu ý thiên lệch vị trí, thiên lệch độ dài và tự ưu ái (self-preference) bằng cách hiệu chuẩn với một mẫu do người gán nhãn, đồng thời luôn báo cáo các chỉ số vận hành: **độ trễ (latency)**, **chi phí mỗi truy vấn** và **tỉ lệ từ chối trả lời (abstention rate)** (S59).

### 7.3 Điểm cốt lõi của bài giảng

Slide kết luận cô đọng bài giảng thành năm nguyên lý (S60):

1. **Đồ thị tri thức** cung cấp cấu trúc, độ chính xác và khả năng giải thích; **văn bản** cung cấp độ phủ.
2. **RAG trước hết là bài toán IR:** đa số thất bại của RAG là lỗi truy xuất, vì vậy hãy đo recall trước khi đổ lỗi cho LLM.
3. **Truy xuất lai + xếp hạng lại** là mặc định vững chắc; bổ sung viết lại truy vấn và cơ chế thích nghi khi cần.
4. **RAG dựa trên đồ thị** phát huy giá trị trên câu hỏi đa chặng và câu hỏi toàn kho dữ liệu, nhưng đi kèm chi phí lập chỉ mục và bảo trì thực sự.
5. **Đánh giá tách biệt:** đo chất lượng truy xuất, độ trung thực và độ chính xác độc lập song song với đánh giá toàn trình.

> [!question]- Tự kiểm tra — đánh giá
> - Đoạn liên quan đầu tiên của ba truy vấn ở thứ hạng 1, 2 và 4. MRR bằng bao nhiêu? *(1 + 1/2 + 1/4) / 3 ≈ 0.583 (S58).*
> - Trung thành nhưng sai: như thế nào? *Câu trả lời bám đúng các đoạn được truy xuất, nhưng các đoạn đó đã cũ hoặc sai. Tính trung thành và tính đúng được đo riêng (S59).*

## 8. Bổ sung (Supplementary) — Cài đặt Python: Truy xuất lai, Duyệt KG đa chặng và Đánh giá

> [!example] Bổ sung (Supplementary) — pipeline RAG lai + KG thu gọn bằng Python thuần
> Đoạn mã độc lập dưới đây (chỉ dùng thư viện chuẩn Python) minh họa bốn ý tưởng cốt lõi của bài giảng:
> 1. Kiểm chứng lại **ví dụ RRF** ở S15 ($k = 60$).
> 2. Chạy **truy xuất đoạn lai** (BM25 có IDF/bão hòa TF + cosine đặc giả lập, hợp nhất qua RRF) trên tập đoạn nhỏ.
> 3. Thực thi **duyệt KG đa chặng** ($\text{discovered}^{-1} \to \text{bornIn} \to \text{capitalOf}$) trên đồ thị Marie Curie ở S5 và ghép thành **prompt neo nguồn** có mã `[1], [2]`.
> 4. Tính các thước đo **Recall@k, MRR và nDCG@k** từ S58.

```python
import math
import re
from collections import Counter, defaultdict

# 1. Verify S15 Reciprocal Rank Fusion (RRF) worked example (k = 60)
def rrf_score(ranks, k=60):
    return sum(1.0 / (k + r) for r in ranks if r is not None)

s15_docs = {"A": [1, 4], "B": [3, 1], "C": [2, None]}
for doc, ranks in s15_docs.items():
    print(f"S15 {doc}: RRF*1000 = {rrf_score(ranks) * 1000:.1f}")

# 2. Mini corpus + sparse (BM25-like) + dense (bag-of-concept proxy) + RRF
chunks = {
    "c1": ("notes.md#p1", "Marie Curie and Pierre Curie discovered radium in 1898."),
    "c2": ("notes.md#p2", "Marie Curie was awarded the Nobel Prize in Physics."),
    "c3": ("geo.md#p1", "Warsaw is the capital city of Poland in Central Europe."),
    "c4": ("bio.md#p1", "Radium is a radioactive chemical element isolated from pitchblende."),
}

def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())

doc_tokens = {cid: tokenize(txt) for cid, (_, txt) in chunks.items()}
N = len(doc_tokens)
avgdl = sum(len(t) for t in doc_tokens.values()) / N
df = Counter(tok for toks in doc_tokens.values() for tok in set(toks))

def bm25_rank(query, k1=1.2, b=0.75):
    q_toks = tokenize(query)
    scores = {}
    for cid, toks in doc_tokens.items():
        tf = Counter(toks)
        s = 0.0
        for t in q_toks:
            if df[t] == 0:
                continue
            idf = math.log((N - df[t] + 0.5) / (df[t] + 0.5) + 1.0)
            denom = tf[t] + k1 * (1 - b + b * len(toks) / avgdl)
            s += idf * (tf[t] * (k1 + 1)) / denom if tf[t] else 0.0
        scores[cid] = s
    ranked = [cid for cid, sc in sorted(scores.items(), key=lambda x: (-x[1], x[0])) if sc > 0]
    return {cid: idx + 1 for idx, cid in enumerate(ranked)}

# Tiny deterministic concept projection to illustrate dense cosine similarity
CONCEPTS = [
    {"marie", "curie", "scientist", "laureate", "nobel"},
    {"radium", "discovered", "element", "radioactive"},
    {"warsaw", "poland", "capital", "country", "born"},
]

def embed(text):
    toks = set(tokenize(text))
    vec = [float(len(toks & c)) for c in CONCEPTS]
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]

def dense_rank(query):
    qv = embed(query)
    scores = {cid: sum(a * b for a, b in zip(qv, embed(txt))) for cid, (_, txt) in chunks.items()}
    ranked = [cid for cid, sc in sorted(scores.items(), key=lambda x: (-x[1], x[0])) if sc > 0]
    return {cid: idx + 1 for idx, cid in enumerate(ranked)}

query = "Which country was the Nobel laureate who discovered radium born in?"
r_bm25 = bm25_rank(query)
r_dense = dense_rank(query)
hybrid = sorted(
    chunks.keys(),
    key=lambda cid: -rrf_score([r_bm25.get(cid), r_dense.get(cid)]),
)
print("Hybrid top-2:", hybrid[:2])

# 3. Mini Knowledge Graph (S5) multi-hop path traversal + grounded prompt
triples = [
    ("Marie_Curie", "bornIn", "Warsaw"),
    ("Marie_Curie", "spouse", "Pierre_Curie"),
    ("Pierre_Curie", "award", "Nobel_Physics"),
    ("Marie_Curie", "award", "Nobel_Physics"),
    ("Marie_Curie", "discovered", "Radium"),
    ("Marie_Curie", "employer", "University_of_Paris"),
    ("Warsaw", "capitalOf", "Poland"),
]

adj = defaultdict(list)
for h, r, t in triples:
    adj[(h, r)].append(t)
    adj[(t, f"{r}^-1")].append(h)

def traverse(start, path_relations):
    paths = [[(start, None, None)]]
    for rel in path_relations:
        next_paths = []
        for p in paths:
            cur = p[-1][2] if p[-1][2] is not None else p[-1][0]
            for nxt in adj.get((cur, rel), []):
                next_paths.append(p + [(cur, rel, nxt)])
        paths = next_paths
    return [p[1:] for p in paths]

kg_paths = traverse("Radium", ["discovered^-1", "bornIn", "capitalOf"])
print("KG answer:", kg_paths[0][-1][2], "via", [rel for _, rel, _ in kg_paths[0]])

# Grounded context assembly (S18)
context_lines = [f"[{i+1}] ({chunks[cid][0]}) {chunks[cid][1]}" for i, cid in enumerate(hybrid[:2])]
path_str = " -> ".join(f"({h}, {r}, {t})" for h, r, t in kg_paths[0])
context_lines.append(f"[3] (KG path) {path_str}")
print("Context entries:", len(context_lines))

# 4. Retrieval metrics (S58): Recall@k, MRR, nDCG@k
def eval_metrics(ranked_ids, graded_rel, k=3):
    rel_set = {d for d, r in graded_rel.items() if r > 0}
    topk = ranked_ids[:k]
    recall = len(rel_set & set(topk)) / len(rel_set)
    rr = next((1.0 / (i + 1) for i, d in enumerate(ranked_ids) if d in rel_set), 0.0)
    dcg = sum((2 ** graded_rel.get(d, 0) - 1) / math.log2(i + 2) for i, d in enumerate(topk))
    ideal = sorted(graded_rel.values(), reverse=True)[:k]
    idcg = sum((2 ** r - 1) / math.log2(i + 2) for i, r in enumerate(ideal))
    ndcg = dcg / idcg if idcg > 0 else 0.0
    return recall, rr, ndcg

rec, mrr, ndcg = eval_metrics(hybrid, {"c1": 2, "c3": 1}, k=2)
print(f"Metrics@2: Recall={rec:.2f}, MRR={mrr:.2f}, nDCG={ndcg:.3f}")
# S15 A: RRF*1000 = 32.0
# S15 B: RRF*1000 = 32.3
# S15 C: RRF*1000 = 16.1
# Hybrid top-2: ['c1', 'c2']
# KG answer: Poland via ['discovered^-1', 'bornIn', 'capitalOf']
# Context entries: 3
# Metrics@2: Recall=0.50, MRR=1.00, nDCG=0.826
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Vì sao cần RAG**: ảo giác, lỗi thời, kiểm soát truy cập (S2).
> - **Đồ thị tri thức**: $G = (E, R, T)$, một ví dụ nhiều bước, xây dựng từ văn bản, ý tưởng vectơ nhúng đồ thị (TransE là phép tịnh tiến) (S3–S8).
> - **Bộ nhớ tham số và phi tham số** (S10).
> - **Quy trình RAG chuẩn**: chia đoạn; bộ truy xuất thưa, dày và tương tác muộn; **RRF** (tính được); ANN (HNSW, IVF-PQ); xếp hạng lại **bi-encoder và cross-encoder**; prompt có căn cứ và từ chối trả lời (S12–S19).
> - **RAG nâng cao**: viết lại truy vấn, HyDE, phân rã; Self-RAG, CRAG, FLARE; ReAct và tìm kiếm tác tử; RAPTOR (S21–S25).
> - **RAG vectơ, tìm kiếm trên đồ thị, GraphRAG và lai** (S27–S33).
> - **Đánh giá**: Recall@k, MRR, nDCG@k, context precision và tính trung thành, độ liên quan của câu trả lời, tính đúng (S58–S60).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Bộ nhớ tham số và bộ nhớ phi tham số:** Tăng kích thước LLM không triệt tiêu ảo giác đối với sự kiện đuôi dài hoặc dữ liệu riêng tư/mới phát sinh, vì trọng số tham số vẫn là bản nén đóng băng và mất mát thông tin của dữ liệu tiền huấn luyện (S2, S10).
- **Bi-encoder và cross-encoder:** Bi-encoder cho phép mã hóa tài liệu ngoại tuyến và tìm kiếm ANN cỡ mili-giây (không có attention chéo truy vấn–tài liệu), còn cross-encoder tính attention đầy đủ giữa truy vấn và đoạn văn theo từng cặp nên chỉ dùng được cho nhóm ứng viên nhỏ (ví dụ top 50–100) (S17).
- **RRF và cộng trung bình điểm:** Reciprocal Rank Fusion chỉ dùng thứ hạng tài liệu nên tránh được bài toán chuẩn hóa các thang điểm không tương thích giữa BM25 và độ tương đồng cosine (S15).
- **Context precision và Recall@k:** Recall@k cao đảm bảo đoạn vàng lọt vào prompt, còn Context precision đo độ sạch của prompt trước các đoạn nhiễu; nhồi nhiều đoạn precision thấp làm giảm chất lượng chú ý ("Lost in the Middle") và tăng chi phí (S18, S58).
- **GraphRAG và Vector RAG:** RAG dựa trên đồ thị không mặc định vượt trội hơn Vector RAG phẳng trong mọi trường hợp; các khảo sát đối sánh năm 2025 cho thấy đồ thị nổi bật ở truy vấn đa chặng, quan hệ và tổng hợp toàn kho, nhưng tốn chi phí lập chỉ mục và dễ lan truyền lỗi trích xuất ở truy vấn tra cứu đơn giản (S33).
- **Độ trung thực (faithfulness) và độ chính xác (correctness):** Một câu trả lời có thể **trung thực** với đoạn truy xuất được nhưng vẫn **sai** nếu bộ truy xuất lấy về tài liệu cũ hoặc sai; ngược lại, LLM có thể đoán đúng từ bộ nhớ tham số dù phớt lờ ngữ cảnh (S19, S59).

## Tóm tắt

- LLM đứng một mình gặp hạn chế ảo giác, lỗi thời và thiếu kiểm soát truy cập theo truy vấn; IR giải quyết bằng kho tri thức ngoài cập nhật được kèm trích dẫn kiểm chứng (S2).
- Đồ thị tri thức $G = (E, R, T)$ biểu diễn thực thể và quan hệ định kiểu, được xây dựng qua pipeline IE kinh điển hoặc bằng LLM và biểu diễn nhúng bằng các hàm điểm như TransE, DistMult, ComplEx, RotatE và GNN (S4–S7).
- RAG chuẩn kết hợp chia đoạn, lập chỉ mục thưa/đặc/tương tác trễ (với chỉ mục ANN HNSW hoặc IVF-PQ) ở pha ngoại tuyến và truy xuất lai (RRF), cross-encoder rerank cùng ghép prompt neo nguồn ở pha trực tuyến (S10–S19).
- RAG nâng cao bổ sung viết lại/HyDE/phân rã truy vấn, truy xuất thích nghi (Self-RAG, CRAG, Adaptive-RAG, FLARE), tìm kiếm tác tử ReAct và học tăng cường (Search-R1), cùng chỉ mục phân cấp (RAPTOR) (S21–S25).
- GraphRAG (Microsoft GraphRAG, LightRAG, HippoRAG, Think-on-Graph, G-Retriever) xử lý câu hỏi đa chặng, toàn cục và tổng hợp; pipeline lai Vector + KG kết hợp recall của văn bản với đường đi quan hệ tường minh (S27–S33).
- RAG đa phương thức mở rộng công thức truy xuất-rồi-sinh sang ảnh trang PDF (ColPali, M3DocRAG), KG đa phương thức (M³KG-RAG), KB-VQA (KAT, FLMR, ReflectiVA, Wiki-R1, CogniVerse, MR-RAG), sinh ảnh/chú thích (SmallCap, RA-CM3, Re-Imagen, ImageRAG) và video (Goldfish, VideoRAG, Video-RAG, EC-RAG) (S35–S56).
- Đánh giá chặt chẽ tách biệt thước đo truy xuất (`Recall@k`, `MRR`, `nDCG@k`, `Context precision`) và thước đo bộ sinh (faithfulness, answer relevance, correctness, citation precision/recall) (S58–S60).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **hallucination** (ảo giác) | câu trả lời trôi chảy nhưng không có căn cứ |
| **RAG** | truy xuất các đoạn văn trước, rồi sinh câu trả lời dựa trên chúng |
| **parametric / non-parametric memory** (bộ nhớ tham số / phi tham số) | kiến thức nằm trong trọng số mô hình / trong một bộ sưu tập bên ngoài cập nhật được |
| **knowledge graph** (đồ thị tri thức) | sự kiện lưu dưới dạng bộ ba (thực thể, quan hệ, thực thể) |
| **multi-hop question** (câu hỏi nhiều bước) | câu hỏi cần nhiều sự kiện nối với nhau |
| **chunking** (chia đoạn) | chia tài liệu thành các đoạn để lập chỉ mục |
| **sparse / dense retriever** (bộ truy xuất thưa / dày) | truy xuất khớp từ (BM25) / truy xuất dựa trên vectơ nhúng |
| **RRF** | Reciprocal Rank Fusion: gộp các bảng xếp hạng bằng tổng 1 / (k + thứ hạng) |
| **bi-encoder / cross-encoder** | mã hóa truy vấn và đoạn văn riêng (nhanh) / đọc cùng nhau (chính xác) |
| **GraphRAG** | RAG dùng đồ thị tri thức xây từ kho tài liệu làm chỉ mục |
| **MRR** | trung bình trên các truy vấn của 1 / (thứ hạng kết quả liên quan đầu tiên) |
| **faithfulness** (tính trung thành) | câu trả lời chỉ nói những gì các đoạn được truy xuất ủng hộ |

## Câu hỏi ôn tập

1. Vì sao hai đoạn văn bản có độ tương đồng cosine cao vẫn có thể thất bại trước câu hỏi đa chặng, và duyệt KG cùng phân rã tác tử giải quyết lỗi đó như thế nào?
2. Trong ví dụ RRF ở S15 ($k = 60$), vì sao tài liệu B thắng tài liệu A dù A đứng hạng 1 ở BM25?
3. Khi nào nên dùng cross-encoder reranking thay vì chỉ dùng bi-encoder, và vì sao cross-encoder không thể thay thế chỉ mục giai đoạn đầu?
4. Phân biệt **local search** và **global search** của Microsoft GraphRAG về dữ liệu đồ thị mà chúng đọc và loại câu hỏi chúng phục vụ.
5. Trong Search-R1, vì sao các token `<information>` truy xuất được lại bị che (mask) khỏi hàm mất mát học tăng cường?
6. Vì sao M³KG-RAG dùng truy xuất theo từng phương thức kết hợp tỉa GRASP thay vì tìm kiếm trên một không gian nhúng chung duy nhất?
7. Giả sử một hệ thống RAG có `Recall@10 = 0.92` và `Context precision = 0.25`, độ trung thực cao (`0.90`) nhưng độ chính xác câu trả lời thấp. Nút thắt cổ chai nhiều khả năng nằm ở đâu?

> [!question]- Đáp án ngắn
> 1. Câu hỏi đa chặng đòi hỏi xâu chuỗi các sự kiện nằm rải rác ở nhiều đoạn mà từng đoạn riêng lẻ không chứa đủ từ khóa truy vấn. Duyệt KG đi theo cạnh thực thể–quan hệ tường minh qua nhiều nút, còn phân rã/tác tử phát các truy vấn con nối tiếp dựa trên kết quả bước trước.
> 2. Cả A và B đều có một hạng 1 và một hạng 3 hoặc 4: cặp hạng $(3, 1)$ của B cho $1/63 + 1/61 \approx 0.0323$ ($32.3 \times 10^{-3}$), lớn hơn cặp $(1, 4)$ của A là $1/61 + 1/64 \approx 0.0320$ ($32.0 \times 10^{-3}$) vì $1/63 > 1/64$.
> 3. Cross-encoder tính attention đầy đủ giữa từng token truy vấn và đoạn văn nên chính xác hơn nhiều cho bước xếp hạng lại top 50–100, nhưng cần một lượt lan truyền xuôi cho mỗi cặp `(query, document)` nên không thể lập chỉ mục trước để tìm ANN trên hàng triệu đoạn.
> 4. **Local search** neo từ các thực thể khớp truy vấn và gom nút láng giềng, quan hệ, báo cáo cộng đồng và đoạn nguồn cho câu hỏi thực thể. **Global search** thực hiện map-reduce song song trên các tóm tắt cộng đồng phân cấp cho câu hỏi chủ đề toàn kho dữ liệu.
> 5. Che các token truy xuất ngăn mô hình chính sách học bắt chước hoặc chép lại văn bản ngoài, tập trung tín hiệu tối ưu hóa vào việc sinh chuỗi suy luận và truy vấn `<search>` tốt hơn.
> 6. Không gian nhúng chung dễ nhập nhằng tín hiệu chéo phương thức (như nhận nhầm còi quay thành *"speaker"*); tìm kiếm theo từng phương thức giữ độ trung thực riêng của từng kênh, còn GRASP dùng mô hình neo xác minh thực thể có thực sự được nhìn hoặc nghe thấy trong đầu vào không.
> 7. Context precision thấp (`0.25`) nghĩa là 75% các đoạn trong prompt là nhiễu, làm loãng bằng chứng đúng (và dễ dính hiệu ứng "Lost in the Middle") dù đoạn vàng có mặt trong top 10. Cần thêm cross-encoder reranking, lọc ngưỡng điểm hoặc giảm $k$.

## Tài liệu tham khảo

- Slide bài giảng: `Knowledge Graphs Retrieval-Augmented Generation (local teaching source)` (slide 1–60; tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `Information Retrieval syllabus (local source)` (§5).
- Các bài báo nền tảng được trích dẫn trong bài giảng: Lewis et al. (NeurIPS 2020, RAG); Cormack et al. (SIGIR 2009, RRF); Malkov & Yashunin (TPAMI 2018, HNSW); Jégou et al. (TPAMI 2011, PQ); Izacard et al. (JMLR 2023, Atlas); Ram et al. (TACL 2023, In-Context RALM); Gao et al. (ACL 2023, HyDE); Liu et al. (TACL 2024, Lost in the Middle); Yao et al. (ICLR 2023, ReAct); Asai et al. (ICLR 2024, Self-RAG); Sarthi et al. (ICLR 2024, RAPTOR); Edge et al. (2024, GraphRAG); Jin et al. (COLM 2025, Search-R1); Faysse et al. (ICLR 2025, ColPali); Cho et al. (2024, M3DocRAG); Park et al. (CVPR 2026, M³KG-RAG); Es et al. (EACL 2024, RAGAS).

---

Bài trước: [[vi/Library/information-retrieval/sketch-based-image-retrieval|Bài 8.2]] | Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
