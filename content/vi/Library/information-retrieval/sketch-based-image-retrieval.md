---
title: Bài 8.2 — Truy vấn ảnh dựa trên phác thảo (Sketch-Based Image Retrieval)
note_id: information-retrieval-sketch-based-image-retrieval
lang: vi
type: article
order: 82
sources:
  - Sketch-Based Image Retrieval (local teaching source) (slides 1–31)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 3036dfa78c10
tags:
  - information-retrieval
  - ir
  - image-retrieval
  - sketch-based-image-retrieval
  - metric-learning
  - zero-shot
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Sketch-Based Image Retrieval (local teaching source)` (slide 1–31; TS. Lê Trung Nghĩa, Khoa CNTT, Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM, **S1**). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, ví dụ minh họa và code Python chạy được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh.** Chủ đề mở rộng năm 2026 phát triển tiếp phần truy vấn thị giác ngoài buổi S10 chuẩn trong đề cương (`Information Retrieval syllabus (local source)`, §5) và nối tiếp [[vi/Library/information-retrieval/composed-image-retrieval|Bài 8.1]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Có những thứ vẽ ra dễ hơn mô tả: hình dáng chính xác của một chiếc giày, một cái ghế, đường nét một tòa nhà. **Truy xuất ảnh bằng phác thảo (sketch-based image retrieval, SBIR)** cho người dùng vẽ nhanh một bản phác thảo rồi tìm các ảnh chụp khớp với nó. Cái khó là bản phác thảo và ảnh chụp trông chẳng giống nhau: vài nét vẽ so với kết cấu và màu sắc, mỗi người lại vẽ một kiểu. Bài này cho thấy lĩnh vực đã giải quyết điều đó từng bước: đặc trưng cạnh thủ công được xử lý như văn bản, rồi mạng nơ-ron huấn luyện với hàm mất mát triplet để đặt phác thảo và ảnh vào **một không gian vectơ chung**, rồi các phương pháp **zero-shot** cho những lớp chưa từng thấy khi huấn luyện, các phương pháp cần ít dữ liệu cặp hơn, và cuối cùng là các mô hình huấn luyện sẵn lớn (CLIP, diffusion, DINO) cùng các truy vấn mức cảnh hoặc phác thảo kèm văn bản.

Trong lộ trình học phần Information Retrieval, bài giảng nâng cao năm 2026 này tiếp nối các bài truy vấn thị giác cổ điển (SIFT/BoVW) và truy vấn đa phương thức ([[vi/Library/information-retrieval/composed-image-retrieval|Bài 8.1]]) để đi sâu vào **Truy vấn ảnh dựa trên phác thảo (Sketch-Based Image Retrieval — SBIR)**: dùng một nét vẽ tay tự do làm câu truy vấn để tìm kiếm trong thư viện ảnh chụp tự nhiên (S1–S4). Bộ slide mở đầu bằng bức tranh tổng quan các bộ dữ liệu phác thảo từ đối tượng đơn lẻ đến toàn cảnh — *TU-Berlin*, *QuickDraw*, *The Sketchy Database*, *Sketch Me That Shoe*, *SketchyScene*, và *CMPlaces* (Liu et al., *SceneSketcher-v2*, **S1**) — rồi lần theo bốn kỷ nguyên phát triển từ quy trình BoVW trên bản đồ cạnh thủ công qua học khoảng cách triplet sâu, chuyển giao zero-shot, khớp chi tiết tức thời và tiết kiệm dữ liệu, thích nghi các mô hình nền tảng (CLIP, Stable Diffusion, DINO), cho đến truy vấn toàn cảnh và truy vấn kết hợp (S2–S31).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- lý giải động lực của truy vấn bằng phác thảo so với truy vấn văn bản và truy vấn bằng ảnh mẫu, đồng thời phát biểu SBIR như bài toán xếp hạng liên phương thức (cross-modal ranking) trong không gian nhúng chung với lập chỉ mục ngoại tuyến và mã hóa truy vấn trực tuyến;
- phân tích bốn khoảng cách (gaps) giữa nét vẽ và ảnh chụp (khoảng cách miền dữ liệu, mức độ trừu tượng, biến thiên phong cách vẽ và sự khan hiếm dữ liệu cặp);
- đối chiếu SBIR thủ công dựa trên BoVW/bản đồ cạnh với học khoảng cách triplet sâu, cơ chế chú ý không gian–ngữ nghĩa và băm chuỗi nét vẽ;
- giải thích SBIR zero-shot (ZS-SBIR và ZS-SBIR tổng quát), đối nghịch miền kết hợp tái tạo ngữ nghĩa (*Doodle to Search*), bảo toàn tri thức (*SAKE*) và so khớp token có thể giải thích (*ZSE*);
- mô tả truy vấn tức thời dùng học tăng cường (*Sketch Less for More*) và các phương pháp tiết kiệm dữ liệu nhờ tiền huấn luyện ghép hình đa phương thức hoặc sinh phác thảo giả;
- so sánh các hướng thích nghi mô hình nền tảng (học prompt thị giác trên CLIP đóng băng, đặc trưng U-Net đa tỉ lệ của mô hình khuếch tán, và truy vấn không cần cặp / dựa trên DINOv2–v3);
- phân biệt SBIR cấp độ toàn cảnh (đồ thị đối tượng và vận chuyển tối ưu theo vùng) với truy vấn kết hợp phác thảo + văn bản, đồng thời đọc đúng các bảng kết quả SBIR theo bộ dữ liệu, giao thức chia tập và độ đo đánh giá.

**Lộ trình.**

1. Vì sao truy vấn bằng phác thảo; bài toán là xếp hạng đa phương thức; bốn khoảng cách (§1).
2. Nền tảng: đặc trưng thủ công, xếp hạng triplet, cơ chế chú ý, băm (§2).
3. SBIR zero-shot (§3).
4. SBIR chi tiết bền vững và tiết kiệm dữ liệu (§4).
5. Mô hình nền tảng trong SBIR (§5).
6. Truy vấn mức cảnh và phác thảo + văn bản (§6).
7. Đánh giá, bốn thời kỳ, vấn đề mở (§7).
8. Mô phỏng Python việc căn chỉnh triplet và các chỉ số (§8, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/image-encoding|Bài 6]] (vectơ nhúng, hàm mất mát triplet, CLIP) và [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] (túi từ thị giác, tệp chỉ mục ngược).

## 1. Bài toán và động lực

### 1.1 Vì sao truy vấn bằng phác thảo?

(S2–S3)

Mục 01 đặt câu hỏi: truy vấn phác thảo là gì, vì sao người dùng cần đến nó, và điều gì khiến việc khớp một nét vẽ với ảnh chụp trở nên khó đến vậy (S2). So sánh ba cách diễn đạt ý định tìm kiếm thị giác làm rõ vai trò riêng của phác thảo (S3):

- **Truy vấn văn bản (Text query)**: hiệu quả cho danh mục và thuộc tính, nhưng yếu khi mô tả chính xác hình dáng, tư thế và bố cục không gian (S3).
- **Truy vấn bằng ảnh mẫu (Query by example)**: đòi hỏi bạn phải có sẵn một bức ảnh chụp thứ bạn muốn tìm, điều mà người dùng thường không có (S3).
- **Truy vấn bằng phác thảo (Query by sketch)**: nhanh, không phụ thuộc ngôn ngữ, và tự nhiên mang tính chi tiết cao — nắm bắt trực tiếp hình dáng, bộ phận, tư thế và bố cục (S3).

Các ứng dụng thực tế tiêu biểu gồm tìm kiếm sản phẩm thương mại điện tử, phác thảo pháp y $\to$ ảnh nhận diện khuôn mặt (mugshot), tìm kiếm nhãn hiệu và bằng sáng chế, phác thảo $\to$ hình khối 3D, và công cụ thiết kế (S3). Như Yu et al. (*Sketch Me That Shoe*, CVPR 2016, Fig. 1) nhấn mạnh ở S3 — minh họa qua người dùng phác thảo một chiếc bốt đen có khóa cài để truy hồi đúng đôi bốt đó giữa nhiều mẫu giày — *"Free-hand sketch is ideal for fine-grained instance-level image retrieval."* (S3)

### 1.2 Phát biểu bài toán và kiến trúc hệ thống IR

(S4–S5)

**Phát biểu xếp hạng liên phương thức** (S4). Cho phác thảo truy vấn $s$ và thư viện ảnh $G = \{p_1, \dots, p_N\}$, SBIR học hai bộ mã hóa (encoders) chiếu cả hai phương thức vào cùng một không gian nhúng chung:

$$z_s = f_s(s), \qquad z_p = f_p(p)$$

Các ảnh trong thư viện được xếp hạng theo khoảng cách (hoặc tương đương là độ tương đồng cosine) tới vector nhúng của phác thảo truy vấn (S4):

$$\mathrm{rank}(p_i) \propto d(z_s, z_{p_i})$$

Như minh họa từ Liu et al. (*Deep Sketch Hashing*, CVPR 2017, Fig. 1) trên S4, một phác thảo truy vấn (như gấu bông hoặc chó) truy hồi các ảnh khớp từ một thư viện đa dạng. Khái niệm **liên quan (relevant)** phụ thuộc vào độ chi tiết của bài toán (S4):

- **SBIR cấp danh mục (Category-level SBIR)**: ảnh thư viện được xem là phù hợp nếu thuộc cùng danh mục đối tượng với phác thảo (S4).
- **SBIR chi tiết cấp thực thể (Fine-grained SBIR — FG-SBIR)**: ảnh thư viện chỉ được xem là phù hợp nếu thể hiện đúng cùng một đối tượng cụ thể đó (S4).

**Lập chỉ mục ngoại tuyến, truy vấn trực tuyến** (S5). Ở góc độ hệ thống, SBIR mang cùng kiến trúc vận hành với hệ thống IR văn bản (S5):

```mermaid
flowchart LR
    PG["Photo gallery (millions of images)"] --> FP["Photo encoder f_p (run once)"]
    FP --> IDX["Index (vectors, ANN, hash codes)"]
    IDX -.-> SRCH["Search (k-NN / Hamming distance)"]
    QS["Query sketch (raster or strokes)"] --> FS["Sketch encoder f_s (per query)"]
    FS --> SRCH
    SRCH --> RL["Ranked list (top-K photos)"]
    RL -. "optional: keep drawing / relevance feedback" .-> QS
```

- **Ngoại tuyến (Offline)**: thư viện ảnh (có thể lên tới hàng triệu ảnh) đi qua $f_p$ một lần duy nhất để xây dựng **Index** lưu vector dày đặc, cấu trúc láng giềng gần xấp xỉ (ANN) hoặc mã băm nhị phân gọn nhẹ (S5).
- **Trực tuyến (Online)**: mỗi phác thảo truy vấn (dạng ảnh raster hoặc chuỗi nét vẽ vector) được mã hóa theo từng truy vấn bởi $f_s$ và tìm kiếm qua $k$-NN hoặc khoảng cách Hamming trên chỉ mục để trả về danh sách top-$K$ ảnh xếp hạng, có thể kèm vòng lặp tương tác (*vẽ tiếp* hoặc *phản hồi liên quan — relevance feedback*) (S5).
- **Ràng buộc IR**: đặc trưng của thư viện bắt buộc phải **tính trước được (precomputable)**; độ trễ, bộ nhớ và chi phí cập nhật chỉ mục quan trọng ngang với độ chính xác (S5).

### 1.3 Vì sao SBIR khó: bốn khoảng cách

(S6)

Khớp một bức vẽ tay tự do với ảnh chụp tự nhiên gặp khó khăn do **bốn khoảng cách nền tảng** (S6):

1. **Khoảng cách miền dữ liệu (Domain gap)**: phác thảo chỉ gồm các nét nhị phân thưa thớt trên nền trắng, trong khi ảnh chụp chứa màu sắc, ánh sáng và kết cấu dày đặc (S6).
2. **Tính trừu tượng (Abstraction)**: người vẽ thường bỏ sót, phóng đại hoặc đặt lệch vị trí các bộ phận. Như minh họa của Dey et al. (CVPR 2019, Fig. 1) cho các lớp *Fish, Frog, Crab, Owl,* và *Sea-turtle*, mức độ trừu tượng tăng rõ rệt từ *Sketchy* $\to$ *TU-Berlin* $\to$ *QuickDraw* (S6).
3. **Biến thiên phong cách (Style variance)**: kỹ năng và thói quen vẽ khác nhau rất lớn giữa các người dùng. Sain et al. (*StyleMeUp*, CVPR 2021, Fig. 1) cho thấy cùng một đôi giày được ba người vẽ theo ba phong cách khác nhau; mô hình thông thường truy hồi sai đôi giày cho Người dùng 2 và 3, trong khi mô hình bền vững theo phong cách đưa cả ba về đúng đôi giày mục tiêu (S6).
4. **Khan hiếm dữ liệu (Data scarcity)**: việc thu thập bộ dữ liệu cặp phác thảo–ảnh khớp từng thực thể rất tốn kém và chậm chạp (S6).

> [!note] Bổ sung (Supplementary) — Vì sao ràng buộc "tính trước đặc trưng thư viện" loại bỏ cross-encoder ngây thơ ở quy mô lớn
> Hãy chú ý ràng buộc kiến trúc ở S5: $f_p(p)$ phải chạy *ngoại tuyến, một lần cho mỗi ảnh thư viện*, độc lập với mọi phác thảo truy vấn $s$ trong tương lai. Nếu một mô hình phụ thuộc nặng vào cross-attention sớm giữa các mảnh phác thảo thô và điểm ảnh thô của từng ứng viên trong thư viện hàng triệu ảnh, độ trễ truy vấn sẽ tăng tuyến tính theo $N$. Vì vậy, các mô hình cross-attention hoặc so khớp vùng có độ chính xác cao hiện đại thường chỉ đóng vai trò **bộ tái xếp hạng giai đoạn hai (re-ranker)** trên danh sách rút gọn từ ANN/mã băm, hoặc nén tương tác thành phép hợp nhất muộn trên các vector/token thư viện đã tính sẵn.

> [!question]- Tự kiểm tra — bài toán
> - SBIR được dựng thành một hệ thống truy xuất thế nào? *Hai bộ mã hóa ánh xạ phác thảo và ảnh chụp vào một không gian; vectơ ảnh được tính và lập chỉ mục từ trước; lúc truy vấn chỉ mã hóa bản phác thảo và trả về các ảnh gần nhất (S4–S5).*
> - Nêu bốn khoảng cách giữa phác thảo và ảnh chụp. *Khoảng cách miền (nét vẽ và điểm ảnh), mức trừu tượng (bản vẽ đơn giản hóa tới đâu), khác biệt phong cách giữa người vẽ, và sự khan hiếm dữ liệu cặp (S6).*

## 2. Nền tảng: từ đặc trưng thủ công đến học khoảng cách sâu và băm

Mục 02 trình bày quá trình chuyển dịch từ bản đồ cạnh và Bag of Visual Words (BoVW) sang mạng triplet sâu, cơ chế chú ý không gian và băm nhị phân chuỗi nét vẽ (S7–S11).

### 2.1 Kỷ nguyên cổ điển (~2010–2015): SBIR thủ công như IR văn bản

(S8)

Trước kỷ nguyên học biểu diễn sâu, SBIR áp dụng trực tiếp quy trình IR văn bản / BoVW (S8):

```mermaid
flowchart LR
    P["Photo -> edge map"] --> LF["Local features (HOG, GF-HOG)"]
    SK["Sketch (strokes as-is)"] --> LF
    LF --> CB["Codebook (k-means words)"]
    CB --> BOW["BoVW histogram (tf-idf weighting)"]
    BOW --> INV["Inverted index"]
```

- **Ánh xạ sang IR**: từ thị giác (visual word) = thuật ngữ (term), ảnh = tài liệu (document), histogram = vector TF-IDF, độ đo = điểm cosine, và tệp đảo (inverted index) mang lại tốc độ truy vấn nhanh (S8).
- **Thu hẹp khoảng cách miền**: ảnh chụp được chuyển thành **bản đồ cạnh (edge map)** bằng các bộ phát hiện biên để cả ảnh và phác thảo đều trở thành hình nét trước khi trích xuất đặc trưng gradient như **HOG** hoặc **GF-HOG** (Gradient Field HOG) và lượng tử hóa thành các từ thị giác bằng $k$-means (S8).
- **Hạn chế**: đặc trưng thủ công rất nhạy với biến dạng hình học và nhiễu cạnh nền; thiếu hiểu biết ngữ nghĩa nên thất bại trước phác thảo trừu tượng; và bản đồ cạnh trích từ ảnh chụp khác hẳn về bản chất so với nét vẽ của con người (S8).

### 2.2 Học khoảng cách sâu (2016): xếp hạng triplet

(S9)

Yu et al. (*Sketch Me That Shoe*, CVPR 2016, Fig. 3) thay thế đặc trưng thủ công bằng **xếp hạng triplet (triplet ranking)** đầu–cuối để học trực tiếp không gian nhúng chung (S9):

```mermaid
flowchart LR
    S["Anchor sketch s"] --> SB["Sketch Branch f_theta(s)"]
    PP["Positive photo p+"] --> PB1["Photo Branch f_theta(p+)"]
    PM["Negative photo p-"] --> PB2["Photo Branch f_theta(p-)"]
    SB --> TL["Triplet loss"]
    PB1 --> TL
    PB2 --> TL
```

Với các bộ ba mini-batch $(s, p^+, p^-)$, **hàm mất mát xếp hạng triplet (triplet ranking loss)** có dạng (S9):

$$L = \max\bigl(0,\; m + d(s, p^+) - d(s, p^-)\bigr)$$

trong đó $d(\cdot, \cdot)$ là khoảng cách trong không gian nhúng đã học (S9).

- **Mục tiêu xếp hạng**: hàm mất mát kéo ảnh khớp $p^+$ lại gần $s$ hơn mọi ảnh không khớp $p^-$ ít nhất một biên $m$ (S9).
- **Mẫu âm khó (Hard negatives)**: yếu tố quyết định khả năng phân biệt chi tiết — ví dụ các đôi giày khác thuộc *cùng* danh mục, chỉ khác nhau ở khóa cài, mũi giày hay gót giày (S9).
- **Tập chuẩn FG-SBIR đầu tiên**: Yu et al. công bố 1,432 cặp phác thảo–ảnh cùng 32K chú thích triplet (S9).
- **Hạn chế**: đòi hỏi dữ liệu ghép cặp theo từng thực thể và dễ quá khớp (overfit) trên các tập dữ liệu nhỏ (S9).

### 2.3 Khớp chi tiết tinh (ICCV 2017): chú ý không gian–ngữ nghĩa

(S10)

Song et al. (*Deep Spatial-Semantic Attention for FG-SBIR*, ICCV 2017, Figs. 2, 4) nâng cao hiệu quả khớp cấp thực thể qua ba cải tiến kiến trúc và hàm mất mát (S10):

1. **Chú ý không gian (Spatial attention)**: một nhánh chú ý sau các tầng tích chập trung gian (conv5/pool5) sinh ra mặt nạ chú ý không gian (nhân từng phần tử với bản đồ đặc trưng) để tập trung vào các chi tiết cục bộ phân biệt (bản đồ nhiệt trên giày, ghế và túi xách làm nổi bật khóa cài, tay vịn, quai túi và gót giày) (S10).
2. **Hợp nhất lối tắt (Shortcut fusion)**: kết nối cộng từng phần tử (element-wise sum) giúp giữ lại ngữ cảnh thô bên cạnh chi tiết mịn trước khi ghép nối ở FC6/FC7 (S10).
3. **Hàm mất mát HOLEF** (Higher-Order Learnable Energy Function): mô hình hóa tương quan đặc trưng bậc cao, giúp việc so khớp bền vững trước sự lệch vị trí giữa phác thảo tay và ảnh chụp (S10).

### 2.4 Truy vấn hiệu quả (CVPR 2018): băm chuỗi nét vẽ SketchMate

(S11)

Để mở rộng truy vấn lên quy mô hàng triệu phác thảo đồng thời tận dụng tín hiệu thời gian khi vẽ, Xu et al. (*SketchMate: Deep Hashing for Million-Scale Human Sketch Retrieval*, CVPR 2018, Fig. 2) đề xuất khung băm sâu hai nhánh (S11):

- **Phác thảo $\neq$ ảnh thông thường**: con người vẽ phác thảo tuần tự theo thời gian; thứ tự nét vẽ mang thông tin cấu trúc mà ảnh raster tĩnh làm mất đi (S11).
- **Kiến trúc hai nhánh**: **Nhánh CNN** mã hóa diện mạo ảnh raster ("Picture"), trong khi **Nhánh RNN** xử lý **Chuỗi nét vẽ (Stroke Sequence)** $s_1 = [x_1, y_1, 1, 0], \dots, s_T = [x_T, y_T, 0, 1]$ (tọa độ kèm cờ trạng thái bút). Hai biểu diễn hợp nhất tại tầng **Quantization-Encoding Layer** để tạo mã băm nhị phân, được huấn luyện đồng thời bằng Cross-Entropy Loss, Sketch Center Loss và Hashing Quantization Loss (S11).
- **Đánh giá quy mô triệu mẫu**: được huấn luyện và kiểm thử trên **QuickDraw-3.8M** với các hàm mất mát băm chuyên biệt cho phác thảo (S11).
- **Lưu ý**: yêu cầu dữ liệu nét vẽ vector, trong khi nhiều bộ dữ liệu phía ảnh chụp hoặc dữ liệu cũ chỉ có ảnh raster (S11).

> [!question]- Tự kiểm tra — nền tảng
> SBIR đã chuyển từ phương pháp thủ công sang học sâu ra sao? *Phương pháp cổ điển biến ảnh thành bản đồ cạnh và dùng túi từ thị giác với TF-IDF và tệp chỉ mục ngược (S8); phương pháp học sâu huấn luyện mạng triplet để một bản phác thảo gần ảnh của chính nó hơn các ảnh khác, dùng mẫu âm khó (S9); cơ chế chú ý tập trung vào chi tiết nhỏ (S10); băm cho mã nhị phân gọn để tìm nhanh (S11).*

## 3. SBIR Zero-Shot (ZS-SBIR)

Người dùng thực tế chắc chắn sẽ vẽ những thứ mà mô hình chưa từng gặp khi huấn luyện. Mục 03 phân tích cách chuyển giao khả năng khớp liên phương thức sang các lớp chưa từng thấy (unseen categories) (S12–S16).

### 3.1 Thiết lập zero-shot và ZS-SBIR tổng quát

(S13)

Theo đối chiếu của Shen et al. (*Zero-Shot Sketch-Image Hashing (ZSIH)*, CVPR 2018, Fig. 1) ở S13:

- **SBIR truyền thống**: truy vấn huấn luyện và kiểm thử cùng thuộc một tập lớp (ví dụ huấn luyện trên lớp A, B và kiểm thử trên các mẫu mới của lớp A, B) (S13).
- **Zero-Shot SBIR (ZS-SBIR)**: tập lớp được chia rời rạc thành lớp **đã thấy (seen — train)** và **chưa thấy (unseen — test)**; khi kiểm thử, cả truy vấn lẫn thư viện chỉ chứa các lớp chưa thấy (S13).
- **ZS-SBIR tổng quát (Generalized ZS-SBIR — GZS-SBIR)**: thư viện kiểm thử trộn lẫn *cả* lớp đã thấy và chưa thấy. Thiết lập này khó hơn nhiều vì mô hình có xu hướng trôi dạt về phía các lớp quen thuộc đã thấy (S13).
- **Thành phần then chốt**: **thông tin phụ trợ (side information)** liên kết các lớp với nhau — như vector từ (word vectors), thuộc tính ngữ nghĩa, phân cấp lớp, hoặc (ở các mô hình mới hơn) vector văn bản của CLIP (S13).

### 3.2 ZS-SBIR thực tế (CVPR 2019): Doodle to Search

(S14)

Dey et al. (*Doodle to Search: Practical Zero-Shot SBIR*, CVPR 2019, Fig. 3, Table 1) đề xuất cả kiến trúc căn chỉnh đa mục tiêu lẫn một bộ chuẩn thực tế quy mô lớn (S14):

- **Ba hàm mất mát** (S14): nhánh ảnh $\phi(\cdot)$ (CNN + Attention) và nhánh phác thảo $\psi(\cdot)$ (CNN + Attention) chiếu ảnh $\mathcal{X}^s$ và phác thảo $\mathcal{Y}^s$ vào không gian nhúng liên phương thức được tối ưu bởi:
  1. **Triplet Loss**: kéo phác thảo neo về gần ảnh dương và đẩy xa ảnh âm;
  2. **Domain Loss qua GRL ($\lambda_d$)**: tầng đảo ngược gradient (Gradient Reversal Layer) nối tới Bộ phân loại miền $f(\cdot)$ (phân biệt ảnh chụp và phác thảo) để ép đặc trưng bất biến miền;
  3. **Semantic Loss qua GRL ($\lambda_s$)**: đầu tái tạo ngữ nghĩa $g(\cdot)$ căn chỉnh đặc trưng khớp với vector nhúng lớp `word2vec` (ví dụ `"Giraffe"`) (S14).
- **Bộ chuẩn QuickDraw-Extended** (S14):

| Thuộc tính bộ chuẩn | QuickDraw-Extended |
| --- | --- |
| Số phác thảo (Sketches) | 330K |
| Số ảnh chụp (Photos) | 204K |
| Số lớp (Classes) | 110 |
| Số phép so sánh kiểm thử | ~166M |

Vì QuickDraw-Extended gồm các hình vẽ nguệch ngoạc nghiệp dư từ trò chơi *Quick, Draw!*, phác thảo của nó trừu tượng hơn nhiều so với *Sketchy* hay *TU-Berlin* (S14).

### 3.3 Bảo toàn tri thức (ICCV 2019): SAKE

(S15)

Liu et al. (*Semantic-Aware Knowledge Preservation for ZS-SBIR (SAKE)*, ICCV 2019, Fig. 1) chỉ ra một lỗi tinh vi trong chuyển giao zero-shot (S15):

- **Quên thảm họa (Catastrophic forgetting)**: khi tinh chỉnh (fine-tune) một mạng CNN tiền huấn luyện trên ImageNet (vốn phân biệt được các lớp tinh như *Taxi, Truck, Minibus, Limousine, Ambulance*) trên các cặp phác thảo–ảnh của các lớp phổ quát đã thấy (ví dụ *car*), mạng sẽ xóa mất các phân biệt thị giác tinh tế (S15).
- **Vì sao điều này hại cho lớp chưa thấy**: chính những phân biệt bị mất đó (như *SUV* so với *race car*) lại là thứ cần thiết để tách biệt các lớp chưa thấy ở giai đoạn kiểm thử (S15).
- **Giải pháp của SAKE**: giữ nguyên mô hình ImageNet gốc làm **giáo viên (teacher)** đóng băng và huấn luyện **học sinh (student)** tiếp tục dự đoán nhãn của giáo viên trên ảnh chụp, dưới sự dẫn hướng của các quan hệ ngữ nghĩa giữa các lớp (S15).
- **Bài học**: chuyển giao zero-shot một phần là nghệ thuật **biết giữ lại những gì không được quên** (S15).

### 3.4 So khớp Transformer (CVPR 2023): Zero-Shot Everything (ZSE)

(S16)

Lin et al. (*Zero-Shot Everything SBIR, and in Explainable Style (ZSE)*, CVPR 2023, Figs. 2, 6) chuyển từ vector CNN toàn cục sang so khớp các token cục bộ của Vision Transformer (S16). Quy trình bốn giai đoạn của ZSE gồm (S16):

1. **(a) Tokenization**: biến phác thảo và ảnh thành các token mảnh cục bộ bảo toàn cấu trúc (qua Conv+ReLU / tầng tuyến tính) cùng một token truy vấn học được (`Ret`) (S16).
2. **(b) Self Attention**: các khối Transformer xếp chồng ($\times N$) giữ lại các token thị giác giàu thông tin và loại bỏ các token nền / ít thông tin (S16).
3. **(c) Cross Attention**: một khối Transformer liên phương thức ($\times 1$) trao đổi ngữ cảnh giữa các token phác thảo và ảnh đã được giữ lại (S16).
4. **(d) Token-Level Relation**: các token truy vấn `Ret` chịu giám sát của Triplet Loss, trong khi các token cục bộ được giữ lại lập thành Ma trận tương đồng Cosine / Kernel đưa vào Relation Network (Relation Score + Matching Loss) (S16).

Hai đặc tính nổi bật của ZSE (S16):

- **Một mô hình cho mọi thiết lập**: hỗ trợ truy vấn zero-shot liên danh mục, nội danh mục (chi tiết tinh) và liên bộ dữ liệu mà không cần vector từ bên ngoài (S16).
- **Có thể giải thích (Explainable)**: các cặp tương ứng giữa các mảnh (patch correspondences) cho thấy trực quan nét phác thảo nào đã khớp với vùng ảnh chụp nào (S16).

> [!question]- Tự kiểm tra — SBIR zero-shot
> ZS-SBIR và ZS-SBIR tổng quát khác nhau thế nào? *Trong ZS-SBIR, kho ảnh kiểm thử chỉ có các lớp chưa thấy; ở bản tổng quát, kho trộn cả lớp đã thấy và chưa thấy, và mô hình có xu hướng thiên về lớp đã thấy (S13).* SAKE giải quyết vấn đề gì? *Quên thảm khốc: tinh chỉnh trên phác thảo khiến mạng quên những gì đã học trên ImageNet, làm hại các lớp chưa thấy (S15).*

## 4. FG-SBIR bền vững và tiết kiệm dữ liệu

Trong thực tế, người dùng vẽ dở dang, mang nhiều phong cách và mức độ trừu tượng khác nhau, trong khi dữ liệu cặp cấp thực thể rất khan hiếm. Mục 04 trình bày truy vấn tức thời khi đang vẽ và huấn luyện khi thiếu dữ liệu cặp (S17–S19).

### 4.1 Truy vấn tức thời khi đang vẽ (CVPR 2020): Sketch Less for More

(S18)

Bhunia et al. (*Sketch Less for More: On-the-Fly FG-SBIR*, CVPR 2020, Figs. 1, 3) cho phép truy vấn *ngay trong lúc người dùng vẫn đang vẽ* (S18):

- **Huấn luyện hai giai đoạn** (S18):
  - **(a) Tiền huấn luyện trên phác thảo hoàn chỉnh**: huấn luyện triplet chuẩn qua xương sống $f_\theta$, chú ý $f_{\text{att}}$ và phép chiếu $g_\phi$.
  - **(b) Học tăng cường (RL) trên toàn bộ tập vẽ**: tại từng bước nét vẽ tích lũy $t = 1, 2, \dots, T$, một đầu chính sách ($g_\mu \to \mu_t, \Sigma$) điều chỉnh biểu diễn phác thảo ($a_t = \mu_t + \xi \cdot \Sigma$) đối chiếu với thư viện $\hat{G}$ để cực đại hóa **Phần thưởng (Reward)** dựa trên **thứ hạng của ảnh đúng tại mọi bước nét vẽ** (S18).
- **Lợi ích**: tối ưu thứ hạng qua mọi bước vẽ dở dang buộc các nét đầu tiên phải đẩy ảnh đích lên hạng cao (ví dụ tìm ra đôi giày đích ngay khi mới vẽ 55% phác thảo) và dạy mô hình bỏ qua các nét muộn gây nhiễu — nhờ đó người dùng có thể dừng vẽ ngay khi thấy kết quả đúng (S18).

### 4.2 Tiết kiệm dữ liệu (CVPR 2020, 2021): tự giám sát và phác thảo giả

(S19)

Hai hướng bổ trợ giúp giảm phụ thuộc vào phác thảo tay có cặp đắt đỏ (S19):

- **Tiền huấn luyện ghép hình đa phương thức (Pang et al., CVPR 2020, Fig. 2)**: các mảnh ô từ ảnh chụp và bản đồ cạnh của nó được xáo trộn thành một câu đố ghép hình hỗn hợp; giải bài toán hoán vị bằng các vòng lặp **Sinkhorn** khả vi dạy mạng hiểu cấu trúc liên phương thức và thay thế tiền huấn luyện ImageNet cho FG-SBIR trước khi tinh chỉnh triplet (S19).
- **More Photos Are All You Need (Bhunia et al., CVPR 2021, Fig. 2)**: một Mô hình sinh phác thảo từ ảnh (CNN Encoder + 2D Attention + LSTM Decoder dự đoán độ dịch chuyển nét $(\Delta x_t, \Delta y_t)$ + Rasterization) tạo ra phác thảo giả cho **các ảnh chưa gán nhãn** để hình thành cặp phác thảo–ảnh tổng hợp. **Gán trọng số bằng bộ phân biệt (Discriminator weighting)** (điểm chắc chắn) và **chưng cất tri thức (distillation)** từ mô hình giáo viên FG-SBIR tiền huấn luyện giúp kiểm soát nhiễu ở các cặp giả, đồng thời bộ sinh và bộ truy vấn được huấn luyện đồng thời qua phần thưởng policy-gradient (S19).

> [!question]- Tự kiểm tra — truy xuất khi đang vẽ
> "Sketch Less for More" nhắm tới điều gì? *Tìm đúng ảnh ngay khi người dùng còn đang vẽ, với càng ít nét càng tốt, huấn luyện bằng học tăng cường trên các bản phác thảo dở dang (S18).*

## 5. Mô hình nền tảng trong SBIR (2023–2026)

Thay vì huấn luyện các bộ mã hóa từ đầu, SBIR gần đây thích nghi các mô hình nền tảng quy mô lớn — CLIP, Stable Diffusion và DINO — bằng prompt nhẹ, đặc trưng trung gian và phác thảo giả (S20–S23).

### 5.1 Thích nghi CLIP (CVPR 2023): CLIP for All Things

(S21)

Sain et al. (*CLIP for All Things Zero-Shot SBIR, Fine-Grained or Not*, CVPR 2023, Figs. 1–3) thích nghi xương sống **CLIP đóng băng** bằng học prompt (S21):

- **Thích nghi tiết kiệm tham số**: giữ nguyên bộ mã hóa ảnh ViT và bộ mã hóa văn bản của CLIP (nhận `"a photo of a [category (c_i)]"`); chỉ huấn luyện các **prompt thị giác (visual prompts)** dùng chung ($P \in \mathbb{R}^{k \times d}$) và một vài tầng LayerNorm (S21).
- **Bốn hàm mất mát huấn luyện** (S21):
  1. **Classification Loss** (tích vô hướng với vector văn bản CLIP),
  2. **Hard Triplet Loss** (các bộ ba khó trong cùng danh mục cho mở rộng chi tiết tinh),
  3. **$f$-Divergence Loss** (cân bằng biên nhúng giữa các danh mục),
  4. **Patch Shuffling Loss ($\mathcal{L}_{PS}$)** (áp dụng cùng một phép hoán vị mảnh ngẫu nhiên $\gamma_1$ lên cả phác thảo $s^{\gamma_1}$ và ảnh $p^{\gamma_1}$ đối chiếu với hoán vị lệch $\gamma_2$ để ép căn chỉnh cấu trúc cục bộ).
- **Kết quả**: trên bài toán FG-ZS-SBIR liên danh mục trên *Sketchy*, Acc@1 đạt **28.68** so với **22.6** của phương pháp tốt nhất trước đó được báo cáo ở Fig. 1 của bài báo (S21).

### 5.2 Xương sống sinh ảnh (CVPR 2024): đặc trưng khuếch tán làm cầu nối

(S22)

Koley et al. (*Text-to-Image Diffusion Models are Great Sketch-Photo Matchmakers*, CVPR 2024, Figs. 1–2, Tables 1–2) so sánh bốn họ xương sống — VGG có giám sát (ImageNet-1000), ViT tự giám sát, CLIP tương phản (CLIP-V/CLIP-T), và mô hình sinh văn bản–sang–ảnh **Diffusion** — và chứng minh các đặc trưng trung gian của mạng khử nhiễu U-Net $\mathcal{F}_\theta$ bắc cầu tự nhiên giữa phác thảo và ảnh (S22):

- **Trích xuất đặc trưng**: ảnh hoặc phác thảo đầu vào $x$ đi qua $\mathcal{E}(\cdot)$ thành $z_0$, khuếch tán thuận thành $z_t$ tại bước thời gian $t$, rồi qua U-Net $\mathcal{F}_\theta$ (được điều kiện hóa theo $t$ và prompt văn bản $T(p) \in \mathbb{R}^{77 \times d}$) để trích xuất các bản đồ đặc trưng trung gian đa tỉ lệ $f_u^1, f_u^2, f_u^3, f_u^4$ (S22).
- **Bằng chứng thực nghiệm**: trực quan hóa PCA của đặc trưng U-Net ($n=1..4, t=273$) cho thấy ảnh chụp con vịt và phác thảo con vịt ánh xạ tới cùng các vùng màu ngữ nghĩa tương ứng trên các tỉ lệ (S22).

Kết quả ZS-SBIR được báo cáo từ Koley et al. (CVPR 2024, S22):

| Bộ chuẩn (ZS-SBIR) | Độ đo | Kết quả báo cáo |
| --- | --- | --- |
| Sketchy $\cdot$ category | mAP@200 / P@200 | 0.746 / 0.747 |
| TU-Berlin $\cdot$ category | mAP@all / P@100 | 0.680 / 0.744 |
| QuickDraw $\cdot$ category | mAP@all / P@200 | 0.231 / 0.397 |
| Sketchy $\cdot$ cross-category FG | Acc@1 / Acc@5 | 31.94 / 65.81 |

### 5.3 Vượt ra ngoài dữ liệu cặp (2023–2026): SBIR không cặp và dựa trên DINO

(S23)

Các nghiên cứu mới tiến thêm một bước theo hướng loại bỏ hoàn toàn giám sát từ cặp phác thảo–ảnh thật (S23):

- **Data-Free SBIR (Chaudhuri et al., CVPR 2023, Fig. 1)**: đối chiếu SBIR phụ thuộc dữ liệu truyền thống với quy trình không cần dữ liệu cặp, chưng cất không gian biểu diễn liên phương thức từ các bộ phân loại phác thảo và ảnh chụp được *huấn luyện độc lập* rồi nghịch đảo qua phân phối ước lượng căn chỉnh theo lớp — đòi hỏi **0 cặp dữ liệu huấn luyện** (S23).
- **S3BIR-DINOv2 (Saavedra et al., *Pattern Recognition Letters*, 2025)**: tạo phác thảo giả từ ảnh và huấn luyện một bộ mã hóa **DINOv2** duy nhất kèm các vector học được bằng học tương phản, đạt **mAP 61.10%** trên *Flickr15K* và **44.37%** trên *eCommerce* (S23).
- **skDINO (Saavedra et al., *CVIU*, 2026)**: khai thác **DINOv3** cùng tự giám sát làm bộ mã hóa chung cho phác thảo–ảnh trên cả SBIR zero-shot danh mục và FG-SBIR zero-shot (S23).

## 6. Toàn cảnh và truy vấn đa phương thức

Mục 06 mở rộng theo hai trục: từ một đối tượng đơn lẻ sang **toàn cảnh (scene)** nhiều đối tượng, và từ chỉ một phác thảo sang truy vấn kết hợp **phác thảo + văn bản** (S24–S26).

### 6.1 FG-SBIR cấp toàn cảnh (2020–2022)

(S25)

Khớp một phác thảo toàn cảnh với các ảnh cảnh chụp đòi hỏi mô hình hóa **bố cục không gian**, **quan hệ giữa các đối tượng**, và **đầu vào không đầy đủ** (S25):

- **SceneSketcher / SceneSketcher-v2 (Liu et al., ECCV 2020 / TIP 2022, Fig. 2)**: bộ sinh đồ thị (Graph Generator) chuyển cả phác thảo truy vấn và ảnh ứng viên thành **đồ thị đối tượng**; bộ mã hóa đồ thị dùng mạng tích chập đồ thị (**GCN**) tính vector nhúng; và mạng Triplet kết hợp **Độ tương đồng đồ thị (Graph Similarity)** với **Điểm IoU theo danh mục (Category-wise IoU Score)** để khớp cảnh đa phương thức (S25).
- **Partially Does It (Chowdhury et al., CVPR 2022, Fig. 2, Table 1)**: thay gộp trung bình toàn cục ($g_u, g_v$) bằng **vận chuyển tối ưu theo vùng (region-wise optimal transport)** ($\mathcal{L}_{\text{trip}}^R$) kết hợp **so sánh ma trận kề** ($\mathcal{A}^u, \mathcal{A}^v$ có trọng số $\omega_{i,j}^{(u,v)}$ trong $\mathcal{L}^G$) để xử lý tường minh các vùng trống bị thiếu trong phác thảo cảnh chưa hoàn chỉnh (S25).

Ngay cả với vận chuyển tối ưu, phác thảo thiếu vẫn gây suy giảm mạnh — Acc@10 trên *SketchyScene* giảm nhanh khi che bớt nét (S25):

| Đầu vào phác thảo | Hoàn chỉnh | Che 30% | Che 50% |
| --- | --- | --- | --- |
| Partially Does It (OT) | 75.1 | 49.2 | 29.9 |

### 6.2 Truy vấn kết hợp (ECCV 2022, CVPR 2024): phác thảo + văn bản

(S26)

Như đã tìm hiểu kỹ ở [[vi/Library/information-retrieval/composed-image-retrieval|Bài 8.1]], phác thảo và văn bản bổ trợ chặt chẽ cho nhau: **phác thảo đặc tả hình dáng, tư thế và bố cục; văn bản đặc tả màu sắc, chất liệu và thuộc tính mà nét vẽ không nói được** (S26):

- **TASK-former (Sangkloy et al., *A Sketch Is Worth a Thousand Words*, ECCV 2022, Fig. 1)**: bộ mã hóa kép hợp nhất muộn (late-fusion dual encoder), thư viện chỉ cần lập chỉ mục một lần. Ngay cả một phác thảo nguệch ngoạc khi ghép với văn bản (ví dụ *"This flower is red and wavy"* hoặc *"A pink flower"* / *"A sunflower"*) vẫn cải thiện độ phủ (recall) so với chỉ dùng văn bản trên 5,000 phác thảo của tập COCO (S26).
- **Sketch + text duet (Koley et al., *You'll Never Walk Alone*, CVPR 2024, Fig. 1)**: cơ chế kết hợp truy vấn dựa trên CLIP hỗ trợ truy vấn chi tiết (như phác thảo giày + *"in shiny red"*, phác thảo ghế bành + *"in blue velvet"*), truy vấn cảnh (phác thảo mèo + *"is holding a shoe"*, phác thảo ngựa + *"with a woman riding"*), và chuyển giao thuộc tính khi thay đổi văn bản mô tả hoặc thay đổi hình dáng phác thảo (S26).

> [!question]- Tự kiểm tra — mô hình nền tảng và cảnh
> Vì sao đặc trưng CLIP hay DINO cố định giúp ích cho SBIR, và chúng có thể bỏ sót gì? *Chúng mang kiến thức về lớp rất mạnh, hữu ích cho lớp chưa thấy, nhưng có thể bỏ sót hình học nét vẽ chi tiết vốn phân biệt hai thực thể cùng lớp (S20–S23).* SBIR mức cảnh thêm vào điều gì? *Nhiều vật thể và bố cục của chúng, so khớp bằng đồ thị vật thể hoặc vận chuyển tối ưu theo vùng (S25).*

## 7. Đánh giá, tổng hợp và các bài toán mở

Mục 07 tổng hợp cách đánh giá hệ thống SBIR, sự tiến hóa qua bốn kỷ nguyên và các khoảng trống còn bỏ ngỏ (S27–S31).

### 7.1 Bộ chuẩn và kỷ luật đánh giá

(S28, S31)

Mọi bảng kết quả SBIR đều dựa trên những bộ dữ liệu và cách chia tập cụ thể (S28):

| Bộ dữ liệu | Quy mô | Ứng dụng điển hình |
| --- | --- | --- |
| Sketchy / Sketchy-Ext | 75,471 phác thảo $\cdot$ 12,500 ảnh $\cdot$ 125 lớp | Danh mục, ZS, FG liên danh mục |
| TU-Berlin / TU-Berlin-Ext | 20,000 phác thảo $\cdot$ 250 lớp | Danh mục, ZS (nhiều lớp) |
| QuickDraw-Ext | 330K phác thảo $\cdot$ 204K ảnh $\cdot$ 110 lớp | Hình vẽ trừu tượng, độ bền vững |
| QMUL-ShoeV2 | 2,000 ảnh $\cdot$ 6,730 phác thảo | FG-SBIR, nhiều người vẽ mỗi ảnh |
| QMUL-ChairV2 | 400 ảnh $\cdot$ 1,275 phác thảo | FG-SBIR |
| Flickr15K $\cdot$ eCommerce | Thư viện ảnh tự nhiên / sản phẩm lớn | Quy mô lớn, SBIR tự giám sát |
| SketchyScene $\cdot$ FS-COCO | Phác thảo cảnh nhiều đối tượng | Truy vấn cấp toàn cảnh |

Ba nguyên tắc khi đọc và báo cáo số liệu SBIR (S28, S31):

1. **Độ chi tiết quyết định độ đo**: SBIR cấp danh mục dùng **mAP** và **Precision@K (P@K)**, còn SBIR chi tiết cấp thực thể dùng **Accuracy@K (Acc@K)** (S31).
2. **Luôn nêu rõ cách chia lớp zero-shot**: các bài báo chia tập ZS khác nhau — ví dụ *Sketchy-Ext* có cả hai cách chia **104/21** và **100/25** lớp đã thấy/chưa thấy — nên chỉ được phép so sánh số liệu trong cùng một giao thức (S28, S31).
3. **Báo cáo cả chỉ số hệ thống bên cạnh độ chính xác**: luôn đặt câu hỏi về độ trễ truy vấn, bộ nhớ chỉ mục và chi phí cập nhật thư viện thay vì chỉ nhìn độ chính xác (S5, S30–S31).

### 7.2 Tổng hợp: bốn kỷ nguyên của SBIR

(S29)

Bài giảng tóm tắt một thập kỷ SBIR sâu qua bốn kỷ nguyên gối đầu nhau (S29):

1. **2016–2018 — Học không gian chung (Learn a common space)**: CNN Siamese/triplet, cơ chế chú ý cho chi tiết mịn và băm nhị phân để tăng tốc (*Sketch Me That Shoe*, *DSSA*, *DSH*, *SketchMate*) (S29).
2. **2018–2021 — Chuyển giao & tổng quát hóa (Transfer & generalise)**: ngữ nghĩa vector từ, căn chỉnh bằng GRL / chu trình, bảo toàn tri thức và tách rời phong cách (*ZSIH*, *Doodle to Search*, *SAKE*, *SEM-PCYC*, *PCMSN*, *StyleMeUp*) (S29).
3. **2020–2023 — Cấu trúc & dữ liệu (Structure & data)**: token cục bộ, so khớp vận chuyển tối ưu (OT), tiền huấn luyện ghép hình, phác thảo giả, huấn luyện tại thời điểm kiểm thử, đồ thị cảnh và đầu vào thiếu (*Sketch Less for More*, *Sketch3T*, *ZSE*, *Partially Does It*) (S29).
4. **2023–2026 — Mô hình nền tảng (Foundation models)**: prompt thị giác/văn bản trên CLIP, đặc trưng U-Net của diffusion, DINOv2/v3 + phác thảo giả, và kết hợp phác thảo + văn bản (*CLIP for All*, *SpLIP*, *Diffusion Matchmakers*, *S3BIR-DINOv2*, *skDINO*) (S29).

### 7.3 Sáu bài toán mở và năm điểm cốt lõi

(S30–S31)

Sáu khoảng trống vẫn chưa được giải quyết triệt để trong nghiên cứu SBIR (S30):

1. **Ngữ nghĩa so với hình học (Semantics vs geometry)**: CLIP và DINO nắm bắt tốt danh mục ngữ nghĩa nhưng có thể bỏ qua cấu trúc nét, tỉ lệ và tô-pô giúp nhận diện đúng một thực thể cụ thể (S30).
2. **Độ bền vững với con người (Robustness to people)**: lớp chưa thấy không đồng nghĩa với người vẽ, phong cách hay mức độ trừu tượng chưa thấy; rất ít bộ chuẩn kiểm thử đồng thời mọi yếu tố này (S30).
3. **Cảnh có cấu trúc ghép nối (Compositional scenes)**: vector nhúng toàn cục thường trả về đúng đối tượng nhưng sai bố cục không gian; quan hệ giữa các vật thể và truy vấn thiếu nét vẫn còn khó (S30).
4. **Dữ liệu cặp yếu hoặc không có cặp (Weak or no paired data)**: phác thảo giả giúp giảm chi phí gán nhãn, nhưng khoảng cách giữa nét tổng hợp và nét người vẽ vẫn tồn tại (S30).
5. **Truy vấn mơ hồ (Ambiguous queries)**: thiếu hỗ trợ ước lượng độ bất định, phản hồi liên quan hay tương tác nhiều lượt; đánh giá trên người dùng thật còn rất ít (S30).
6. **Chi phí triển khai (Deployment cost)**: các bài báo thường xuyên báo cáo độ chính xác, nhưng hiếm khi đo độ trễ, bộ nhớ và chi phí cập nhật thư viện, đặc biệt với các mô hình nền tảng nặng (S30).

**Năm điều cần ghi nhớ** (S31):

1. SBIR là bài toán xếp hạng liên phương thức: hai bộ mã hóa, một không gian nhúng, tìm kiếm láng giềng gần nhất (S31).
2. Khoảng cách miền (nét thưa, trừu tượng, mang dấu ấn cá nhân so với ảnh chụp) định hình mọi phương pháp (S31).
3. Độ chi tiết rất quan trọng: cấp danh mục dùng mAP / P@K, cấp thực thể dùng Acc@K (S31).
4. Lĩnh vực đã chuyển từ huấn luyện từ đầu sang thích nghi tri thức sẵn có của CLIP, diffusion và DINO (S31).
5. Chỉ so sánh số liệu trong cùng một giao thức, và luôn hỏi về độ trễ cùng bộ nhớ (S31).

## 8. Bổ sung (Supplementary) — Mô phỏng căn chỉnh triplet liên phương thức và độ đo SBIR bằng Python

> [!example] Bổ sung (Supplementary) — Căn chỉnh biên triplet qua khoảng cách miền giả lập
> Đoạn mã Python độc lập dưới đây (chỉ dùng thư viện chuẩn) mô phỏng một thư viện nhỏ gồm bốn vector ảnh đã tính trước thuộc hai danh mục (`shoe`, `chair`) cùng bốn truy vấn phác thảo ban đầu bị lệch do **khoảng cách miền** liên phương thức (lệch tịnh tiến và tỉ lệ). Việc huấn luyện một bộ thích nghi tuyến tính $z_s = W s + b$ bằng hàm mất mát triplet $L = \max(0, m + d(z_s, p^+) - d(z_s, p^-))$ với cả **mẫu âm khó cùng danh mục** (ví dụ bốt có khóa cài so với giày sneaker cổ thấp, **S9**) lẫn mẫu âm khác danh mục giúp thu hẹp khoảng cách và cải thiện cả độ đo chi tiết (`Acc@1`) lẫn độ đo cấp danh mục (`P@2`, `mAP`).

```python
def sq_dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def mat_vec(W, x, b):
    return [sum(w * xi for w, xi in zip(row, x)) + bi for row, bi in zip(W, b)]


def rank_gallery(z_s, gallery):
    scored = [(sq_dist(z_s, p["vec"]), p["id"], p["cat"]) for p in gallery]
    scored.sort(key=lambda item: item[0])
    return scored


def eval_metrics(queries, gallery, W, b, k_prec=2):
    acc1 = 0
    prec_k_sum = 0.0
    ap_sum = 0.0
    for q in queries:
        z_s = mat_vec(W, q["vec"], b)
        ranked = rank_gallery(z_s, gallery)
        # Fine-grained metric: exact instance match at rank 1 (Acc@1)
        if ranked[0][1] == q["pos_id"]:
            acc1 += 1
        # Category-level metrics: Precision@K and Average Precision
        rels = [1 if cat == q["cat"] else 0 for _, _, cat in ranked]
        prec_k_sum += sum(rels[:k_prec]) / k_prec
        hits = 0
        ap = 0.0
        for rank, r in enumerate(rels, start=1):
            if r:
                hits += 1
                ap += hits / rank
        ap_sum += ap / sum(rels)
    n = len(queries)
    return acc1 / n, prec_k_sum / n, ap_sum / n


gallery = [
    {"id": "boot_buckled", "cat": "shoe",  "vec": [1.0, 0.2, 0.9]},
    {"id": "sneaker_low",  "cat": "shoe",  "vec": [0.9, 0.1, 0.1]},
    {"id": "armchair",     "cat": "chair", "vec": [0.1, 1.0, 0.8]},
    {"id": "bar_stool",    "cat": "chair", "vec": [0.2, 0.9, 0.1]},
]

queries = [
    {"id": "s_boot",    "cat": "shoe",  "pos_id": "boot_buckled", "vec": [0.2, 0.9, 0.5]},
    {"id": "s_sneaker", "cat": "shoe",  "pos_id": "sneaker_low",  "vec": [0.1, 0.8, 0.0]},
    {"id": "s_arm",     "cat": "chair", "pos_id": "armchair",     "vec": [-0.6, 1.6, 0.4]},
    {"id": "s_stool",   "cat": "chair", "pos_id": "bar_stool",    "vec": [-0.5, 1.5, 0.0]},
]

# Triplets combine hard intra-category negatives and cross-category negatives
triplets = [
    (queries[0], gallery[0], gallery[1]),
    (queries[0], gallery[0], gallery[2]),
    (queries[1], gallery[1], gallery[0]),
    (queries[1], gallery[1], gallery[3]),
    (queries[2], gallery[2], gallery[3]),
    (queries[2], gallery[2], gallery[0]),
    (queries[3], gallery[3], gallery[2]),
    (queries[3], gallery[3], gallery[1]),
]

W = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]
b = [0.0, 0.0, 0.0]
margin = 0.5
lr = 0.05

acc1, pk, map_score = eval_metrics(queries, gallery, W, b)
print(f"Before alignment -> Acc@1: {acc1:.3f}, P@2: {pk:.3f}, mAP: {map_score:.3f}")

for epoch in range(40):
    total_loss = 0.0
    for q, p_pos, p_neg in triplets:
        s = q["vec"]
        z_s = mat_vec(W, s, b)
        d_pos = sq_dist(z_s, p_pos["vec"])
        d_neg = sq_dist(z_s, p_neg["vec"])
        loss = max(0.0, margin + d_pos - d_neg)
        total_loss += loss
        if loss > 0.0:
            grad_z = [2.0 * (pn - pp) for pn, pp in zip(p_neg["vec"], p_pos["vec"])]
            for i in range(3):
                b[i] -= lr * grad_z[i]
                for j in range(3):
                    W[i][j] -= lr * grad_z[i] * s[j]
    if epoch in (0, 39):
        print(f"Epoch {epoch + 1:2d} -> total triplet loss: {total_loss:.4f}")

acc1, pk, map_score = eval_metrics(queries, gallery, W, b)
print(f"After alignment  -> Acc@1: {acc1:.3f}, P@2: {pk:.3f}, mAP: {map_score:.3f}")
# Before alignment -> Acc@1: 0.500, P@2: 0.500, mAP: 0.708
# Epoch  1 -> total triplet loss: 4.0684
# Epoch 40 -> total triplet loss: 0.0000
# After alignment  -> Acc@1: 1.000, P@2: 0.875, mAP: 0.958
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Vì sao dùng phác thảo** làm truy vấn; **SBIR là xếp hạng đa phương thức** với lập chỉ mục từ trước và mã hóa trực tuyến (S2–S5).
> - **Bốn khoảng cách** (S6).
> - **SBIR cổ điển và học sâu**: bản đồ cạnh + BoVW; xếp hạng triplet với mẫu âm khó; cơ chế chú ý; băm (S8–S11).
> - **ZS-SBIR và ZS-SBIR tổng quát**; ý tưởng của Doodle to Search, SAKE và ZSE (S12–S16).
> - **SBIR mức lớp và mức chi tiết** cùng chỉ số tương ứng (mAP, P@K và Acc@K) (S4, S31).
> - **Các mô hình nền tảng**: học prompt trên CLIP, đặc trưng diffusion, không cần cặp / DINO (S20–S23).
> - Dễ nhầm: **bản đồ cạnh ≠ phác thảo của người**; kết quả chỉ so được khi **cùng cách chia dữ liệu và giao thức** (S8, S28, S31).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Bản đồ cạnh không phải là phác thảo của con người.** SBIR cổ điển biến ảnh thành bản đồ cạnh để khớp các đường nét thưa (S8), nhưng nét vẽ tay của con người lược bỏ kết cấu, phóng đại các bộ phận đặc trưng và biến thiên mạnh theo mức trừu tượng cũng như phong cách cá nhân — đó là lý do BoVW dựa trên bản đồ cạnh thất bại với các nét vẽ nguệch ngoạc trừu tượng (S6, S8).
- **ZS-SBIR và Generalized ZS-SBIR.** Ở ZS-SBIR chuẩn, thư viện kiểm thử chỉ chứa các lớp chưa thấy; ở Generalized ZS-SBIR, thư viện trộn lẫn cả lớp đã thấy và chưa thấy, khiến mô hình dễ thiên lệch kết quả về phía các lớp đã thấy nếu không có cơ chế điều chuẩn phù hợp (S13).
- **Độ chính xác zero-shot phụ thuộc chặt chẽ vào cách chia tập.** Việc so sánh `mAP` hoặc `Acc@1` giữa các bài báo mà không kiểm tra tỷ lệ chia lớp đã thấy / chưa thấy (ví dụ Sketchy-Ext 104/21 so với 100/25) là không hợp lệ (S28, S31).
- **Độ đo cấp danh mục và cấp thực thể.** SBIR cấp danh mục đánh giá chất lượng xếp hạng toàn bộ ảnh cùng loại bằng `mAP` và `P@K`, trong khi FG-SBIR tìm đúng một thực thể duy nhất nên báo cáo bằng `Acc@K` (S4, S31).
- **Tri thức ngữ nghĩa nền tảng và độ trung thực hình học.** Đóng băng hoặc dùng prompt cho CLIP/DINO mang lại ngữ nghĩa danh mục zero-shot rất mạnh, nhưng các xương sống này vẫn có thể bỏ sót cấu trúc nét tinh tế, tỉ lệ và tô-pô bộ phận cần thiết để phân biệt hai thực thể trong cùng một lớp (S30).

## Tóm tắt

- **Phát biểu & hệ thống IR**: SBIR ánh xạ phác thảo $s$ và ảnh $p$ qua $f_s, f_p$ vào không gian chung và xếp hạng theo khoảng cách $d(z_s, z_{p_i})$, đòi hỏi chỉ mục thư viện tính trước ngoại tuyến ($k$-NN / ANN / mã băm) và mã hóa truy vấn trực tuyến nhanh (S4–S5).
- **Bốn thách thức cốt lõi**: khoảng cách miền, mức độ trừu tượng (Sketchy $\to$ TU-Berlin $\to$ QuickDraw), biến thiên phong cách giữa người dùng và sự khan hiếm dữ liệu cặp định hình mọi kiến trúc SBIR (S6).
- **Từ nền tảng cổ điển đến học sâu**: BoVW trên bản đồ cạnh + tệp đảo TF-IDF nhường chỗ cho xếp hạng triplet với mẫu âm khó (*Sketch Me That Shoe*), chú ý không gian–ngữ nghĩa + HOLEF (*DSSA*), và băm nhị phân CNN+RNN theo chuỗi nét (*SketchMate*) (S8–S11).
- **Chuyển giao zero-shot & tiết kiệm dữ liệu**: *Doodle to Search* kết hợp triplet, mất mát miền GRL và tái tạo ngữ nghĩa; *SAKE* chống quên thảm họa các phân biệt ImageNet; *ZSE* khớp token Transformer cục bộ một cách giải thích được; *Sketch Less for More* dùng RL trên chuỗi bước vẽ; tiền huấn luyện ghép hình và phác thảo giả giảm phụ thuộc vào cặp vẽ tay (S13–S19).
- **Mô hình nền tảng, toàn cảnh & kết hợp**: học prompt thị giác trên CLIP đóng băng, đặc trưng U-Net đa tỉ lệ của diffusion, mô hình không cần cặp / DINOv2–v3, khớp đồ thị đối tượng / OT cho toàn cảnh, và kết hợp phác thảo + văn bản (*TASK-former*, *Sketch + text duet*) định hình giai đoạn 2022–2026, trong khi hình học vs. ngữ nghĩa, độ bền vững với người dùng, bố cục ghép nối và chi phí triển khai vẫn là những bài toán mở (S21–S31).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **SBIR** (truy xuất ảnh bằng phác thảo) | tìm ảnh chụp khớp với một bản vẽ |
| **cross-modal retrieval** (truy xuất đa phương thức) | truy vấn và kết quả là hai loại dữ liệu khác nhau (phác thảo và ảnh) |
| **shared embedding space** (không gian nhúng chung) | một không gian vectơ nơi phác thảo và ảnh so sánh được với nhau |
| **domain gap** (khoảng cách miền) | khác biệt về diện mạo giữa phác thảo và ảnh chụp |
| **category-level vs fine-grained SBIR** (mức lớp và mức chi tiết) | tìm bất kỳ ảnh nào của lớp / tìm đúng thực thể được vẽ |
| **hard negative** (mẫu âm khó) | một ảnh sai nhưng trông rất giống ảnh đúng |
| **hashing** (băm) | biến vectơ thành mã nhị phân ngắn để tìm nhanh |
| **zero-shot SBIR** | truy xuất các lớp chưa từng xuất hiện khi huấn luyện |
| **catastrophic forgetting** (quên thảm khốc) | mất kiến thức cũ khi tinh chỉnh mạng trên dữ liệu mới |
| **Acc@K** | tỉ lệ truy vấn có đúng ảnh mục tiêu trong top K |

## Câu hỏi ôn tập

1. Vì sao cả truy vấn văn bản lẫn truy vấn bằng ảnh mẫu đều không thể thay thế truy vấn phác thảo tay trong tìm kiếm thị giác chi tiết (S3)?
2. Giải thích hai giai đoạn ngoại tuyến và trực tuyến của một hệ thống SBIR, và vì sao đặc trưng thư viện phải tính trước được (S5)?
3. Liệt kê bốn khoảng cách giữa nét vẽ và ảnh chụp, đồng thời nêu chuỗi bộ dữ liệu thể hiện mức độ trừu tượng tăng dần (S6).
4. Viết hàm mất mát xếp hạng triplet của Yu et al. (2016) và giải thích vai trò của mẫu âm khó (hard negatives) trong FG-SBIR (S9).
5. Hiện tượng quên thảm họa (catastrophic forgetting) trong ZS-SBIR là gì, và SAKE ngăn chặn nó bằng cách nào (S15)?
6. *Sketch Less for More* huấn luyện bộ truy vấn tức thời như thế nào để đưa ảnh đích lên đầu trước khi người dùng vẽ xong (S18)?
7. Vì sao không bao giờ được so sánh hai kết quả ZS-SBIR trên Sketchy-Ext mà không kiểm tra cách chia tập, và những độ đo nào tương ứng với SBIR cấp danh mục so với SBIR chi tiết (S28, S31)?

> [!question]- Đáp án ngắn
> 1. Văn bản yếu trong việc diễn đạt chính xác hình dáng, tư thế và bố cục; truy vấn bằng ảnh mẫu đòi hỏi phải có sẵn ảnh đích; phác thảo tay nhanh, không phụ thuộc ngôn ngữ và biểu đạt tự nhiên hình dáng, bộ phận, tư thế và bố cục.
> 2. Ngoại tuyến, $f_p$ mã hóa toàn bộ thư viện ảnh một lần vào chỉ mục gồm các vector, cấu trúc ANN hoặc mã băm; trực tuyến, $f_s$ chỉ mã hóa phác thảo truy vấn hiện tại rồi tìm $k$-NN hoặc khoảng cách Hamming trên chỉ mục tính sẵn để giữ độ trễ thấp.
> 3. Khoảng cách miền (nét thưa so với màu/kết cấu dày đặc), tính trừu tượng (phóng đại/thiếu/lệch bộ phận, tăng từ Sketchy $\to$ TU-Berlin $\to$ QuickDraw), biến thiên phong cách giữa người dùng và sự khan hiếm dữ liệu cặp.
> 4. $L = \max(0, m + d(s, p^+) - d(s, p^-))$. Mẫu âm khó là các thực thể khác thuộc *cùng* danh mục (ví dụ những đôi giày chỉ khác ở khóa cài, mũi hoặc gót), buộc mạng phải học các chi tiết phân biệt tinh tế.
> 5. Tinh chỉnh CNN tiền huấn luyện ImageNet trên các lớp phác thảo–ảnh rộng đã thấy làm mất các phân biệt thị giác tinh cần cho lớp chưa thấy (như SUV vs. race car); SAKE bảo toàn chúng bằng cách chưng cất dự đoán ImageNet từ mô hình giáo viên đóng băng gốc trên ảnh chụp, dưới sự dẫn hướng của quan hệ ngữ nghĩa lớp.
> 6. Sau khi tiền huấn luyện triplet trên phác thảo hoàn chỉnh, mô hình dùng học tăng cường trên toàn bộ tập vẽ với phần thưởng tại mọi bước nét vẽ phụ thuộc vào thứ hạng của ảnh thật, khuyến khích thứ hạng cao sớm và bỏ qua các nét nhiễu.
> 7. Các bài báo dùng những tỷ lệ chia lớp đã thấy / chưa thấy khác nhau trên Sketchy-Ext (ví dụ 104/21 so với 100/25), nên so sánh chéo không hợp lệ. SBIR cấp danh mục dùng `mAP` và `P@K`, còn FG-SBIR cấp thực thể dùng `Acc@K`.

## Tài liệu tham khảo

- Slide bài giảng: `Sketch-Based Image Retrieval (local teaching source)` (slide 1–31), Information Retrieval Nhập môn Truy vấn thông tin (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (chủ đề bổ sung năm 2026 mở rộng Buổi S10; riêng tư).
- Qian Yu, Feng Liu, Yi-Zhe Song, Tao Xiang, Timothy M. Hospedales, và Chen Change Loy, "Sketch Me That Shoe", *CVPR* 2016 (trích dẫn ở S3, S9).
- Li Liu, Fumin Shen, Yuming Shen, Xianglong Liu, và Ling Shao, "Deep Sketch Hashing: Fast Free-Hand Sketch-Based Image Retrieval", *CVPR* 2017 (trích dẫn ở S4).
- Jifei Song, Qian Yu, Yi-Zhe Song, Tao Xiang, và Timothy M. Hospedales, "Deep Spatial-Semantic Attention for Fine-Grained Sketch-Based Image Retrieval", *ICCV* 2017 (trích dẫn ở S10).
- Peng Xu, Yongye Huang, Tongtong Yuan, Kaiyue Pang, Yi-Zhe Song, Tao Xiang, Timothy M. Hospedales, Zhanyu Ma, và Jun Guo, "SketchMate: Deep Hashing for Million-Scale Human Sketch Retrieval", *CVPR* 2018 (trích dẫn ở S11).
- Yuming Shen, Li Liu, Fumin Shen, và Ling Shao, "Zero-Shot Sketch-Image Hashing", *CVPR* 2018 (trích dẫn ở S13).
- Sounak Dey, Pau Riba, Anjan Dutta, Josep Lladós, và Yi-Zhe Song, "Doodle to Search: Practical Zero-Shot Sketch-Based Image Retrieval", *CVPR* 2019 (trích dẫn ở S6, S14).
- Qing Liu, Lingxi Xie, Huiyu Wang, và Alan L. Yuille, "Semantic-Aware Knowledge Preservation for Zero-Shot Sketch-Based Image Retrieval", *ICCV* 2019 (trích dẫn ở S15).
- Ayan Kumar Bhunia, Yongxin Yang, Timothy M. Hospedales, Tao Xiang, và Yi-Zhe Song, "Sketch Less for More: On-the-Fly Fine-Grained Sketch-Based Image Retrieval", *CVPR* 2020 (trích dẫn ở S18).
- Kaiyue Pang, Yongxin Yang, Timothy M. Hospedales, Tao Xiang, và Yi-Zhe Song, "Solving Mixed-Modal Jigsaw Puzzle for Fine-Grained Sketch-Based Image Retrieval", *CVPR* 2020 (trích dẫn ở S19).
- Ayan Kumar Bhunia, Pinaki Nath Chowdhury, Aneeshan Sain, Yongxin Yang, Tao Xiang, và Yi-Zhe Song, "More Photos Are All You Need: Semi-Supervised Learning for Fine-Grained Sketch Based Image Retrieval", *CVPR* 2021 (trích dẫn ở S19).
- Aneeshan Sain, Ayan Kumar Bhunia, Yongxin Yang, Tao Xiang, và Yi-Zhe Song, "StyleMeUp: Towards Style-Agnostic Sketch-Based Image Retrieval", *CVPR* 2021 (trích dẫn ở S6).
- Fang Liu, Changqing Zou, Xiaoming Deng, Ran Zuo, Yu-Kun Lai, Cuixia Ma, Yong-Jin Liu, và Hongan Wang, "SceneSketcher: Fine-Grained Image Retrieval with Scene Sketches", *ECCV* 2020, và *SceneSketcher-v2*, *IEEE TIP* 2022 (trích dẫn ở S1, S25).
- Pinaki Nath Chowdhury, Ayan Kumar Bhunia, Viswanatha Reddy Gajjala, Aneeshan Sain, Tao Xiang, và Yi-Zhe Song, "Partially Does It: Towards Scene-Level FG-SBIR With Partial Input", *CVPR* 2022 (trích dẫn ở S25).
- Patsorn Sangkloy, Wittawat Jitkrittum, Diyi Yang, và James Hays, "A Sketch Is Worth a Thousand Words: Image Retrieval with Text and Sketch", *ECCV* 2022 (trích dẫn ở S26).
- Fengyin Lin, Mingkang Li, Da Li, Timothy M. Hospedales, Yi-Zhe Song, và Yonggang Qi, "Zero-Shot Everything Sketch-Based Image Retrieval, and in Explainable Style", *CVPR* 2023 (trích dẫn ở S16).
- Aneeshan Sain, Ayan Kumar Bhunia, Pinaki Nath Chowdhury, Subhadeep Koley, Tao Xiang, và Yi-Zhe Song, "CLIP for All Things Zero-Shot Sketch-Based Image Retrieval, Fine-Grained or Not", *CVPR* 2023 (trích dẫn ở S21).
- Abhra Chaudhuri, Massimiliano Mancini, Zeynep Akata, và Anjan Dutta, "Data-Free Sketch-Based Image Retrieval", *CVPR* 2023 (trích dẫn ở S23).
- Subhadeep Koley, Ayan Kumar Bhunia, Aneeshan Sain, Pinaki Nath Chowdhury, Tao Xiang, và Yi-Zhe Song, "Text-to-Image Diffusion Models are Great Sketch-Photo Matchmakers", *CVPR* 2024 (trích dẫn ở S22).
- Subhadeep Koley, Ayan Kumar Bhunia, Deeptanshu Sekhri, Aneeshan Sain, Pinaki Nath Chowdhury, Tao Xiang, và Yi-Zhe Song, "You'll Never Walk Alone: Sketch and Text Duet for Fine-Grained Image Retrieval", *CVPR* 2024 (trích dẫn ở S26).
- Jose M. Saavedra et al., *S3BIR-DINOv2*, *Pattern Recognition Letters* 2025, và *skDINO*, *CVIU* 2026 (trích dẫn ở S23).

Bài trước: [[vi/Library/information-retrieval/composed-image-retrieval|Bài 8.1]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
