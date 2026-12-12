---
title: Bài 6 — Mã hóa ảnh (Image Encoding)
note_id: information-retrieval-image-encoding
lang: vi
type: article
order: 60
sources:
  - Image Encoding (local teaching source) (slides 1–29)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: d0f1d2d2ce2d
tags:
  - information-retrieval
  - ir
  - image-encoding
  - deep-learning
  - contrastive-learning
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Image Encoding (local teaching source)` (slide 1–29; biên soạn và điều chỉnh từ tài liệu của Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản 2, 2022, **S2**). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, tính toán minh họa và code được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] (Bag of Visual Words và Spatial Pyramid Matching) và [[vi/Library/information-retrieval/landmark-retrieval|Bài 5.2]] (truy vấn địa danh cổ điển).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Để tìm ảnh nhanh, mỗi ảnh phải trở thành **một vectơ** sao cho các ảnh giống nhau có vectơ gần nhau. Bài 3.2 tạo vectơ đó thủ công (túi từ thị giác). Bài này nói về các vectơ được **học** bởi mạng nơ-ron: một CNN huấn luyện để phân loại, một autoencoder, và đặc biệt là **mạng Siamese (Siamese network)** huấn luyện với hàm mất mát **contrastive** hay **triplet** để kéo các ảnh khớp lại gần và đẩy các ảnh khác ra xa. Bài cũng giới thiệu **CLIP**, đặt ảnh và văn bản vào cùng một không gian vectơ (để một câu có thể tìm ra một bức ảnh), **FAISS** để tìm trong hàng triệu vectơ, và các phương pháp tự giám sát (SimCLR, Barlow Twins, BYOL, DINO) học mà không cần nhãn. Các bài sau về truy xuất ảnh kết hợp và truy xuất bằng phác thảo xây dựng trên các bộ mã hóa này.

Trong kế hoạch giảng dạy của đề cương (§5), Buổi S11 ("Image encoding", suy ra từ tên tệp `Image Encoding (local teaching source)`) đánh dấu bước chuyển từ các vector mô tả cục bộ thủ công và Bag of Visual Words ([[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]]) sang **mã hóa ảnh bằng học sâu (deep image encoding)** và **học biểu diễn theo độ đo / tương phản (metric/contrastive representation learning)** cho truy vấn dựa trên nội dung.

Bài giảng khảo sát bức tranh tổng thể về mã hóa đặc trưng, đối chiếu mạng CNN phân loại và autoencoder với kiến trúc hai bộ mã hóa (dual-encoder) cùng chỉ mục FAISS, xem xét các bộ mã hóa đa phương thức và chuyên biệt (CLIP, truy vấn vật thể 3D đa góc nhìn, truy vấn ảnh theo nét vẽ phác thảo, tìm kiếm bản sao ảnh chỉnh sửa với AugLy), sau đó đi sâu vào hàm mất mát mạng Siamese có giám sát và các phương pháp học tự giám sát hiện đại (SimCLR, Barlow Twins, VICReg, BYOL, DINO, SimSiam, và embedding mức đối tượng).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phân biệt mã hóa đặc trưng ảnh phi học sâu (BoVW, Spatial Pyramid) với mã hóa bằng học sâu (CNN, Autoencoder, Siamese network);
- giải thích quy trình huấn luyện và truy vấn hai bộ mã hóa cho truy vấn dựa trên nội dung, lý do độ đo khoảng cách phải nhất quán giữa lúc huấn luyện và lúc truy vấn, và lý do cần chuẩn hóa vector đặc trưng trước khi lập chỉ mục FAISS;
- mô tả cách CLIP thực hiện tiền huấn luyện tương phản ngôn ngữ–ảnh và phân loại zero-shot, cũng như cách mở rộng sang truy vấn ảnh, vật thể 3D và phác thảo;
- viết công thức contrastive loss và triplet loss cho mạng Siamese có giám sát, đồng thời so sánh với các phương pháp tự giám sát tương phản, giảm dư thừa (Barlow Twins, VICReg) và tự chưng cất (BYOL, DINO, SimSiam);
- giải thích cách embedding mức đối tượng (`OE-NET`) hỗ trợ truy vấn ảnh cắt ghép thông qua khoảng cách $L_2^2$ nhỏ nhất theo từng cặp đối tượng.

**Lộ trình.**

1. Các kiểu mã hóa ảnh: thủ công và học sâu (CNN, autoencoder) (§1).
2. Kiến trúc truy xuất dựa trên nội dung: bộ mã hóa truy vấn và tham chiếu, FAISS (§2).
3. Bộ mã hóa đa phương thức: CLIP, vật thể 3D, phác thảo, phát hiện ảnh sao chép (§3).
4. Mạng Siamese: hàm mất mát contrastive và triplet (§4).
5. Học tự giám sát: SimCLR, Barlow Twins, VICReg, BYOL, DINO, SimSiam; truy xuất mức vật thể (§5).
6. Code minh họa cho kim tự tháp không gian và các hàm mất mát (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] (vectơ ảnh thủ công) và [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] (độ tương tự cosine). Có thể xem mạng nơ-ron như một hàm với các trọng số điều chỉnh được, được huấn luyện để làm nhỏ một hàm mất mát.

## 1. Phân loại mã hóa đặc trưng và các bộ mã hóa học sâu ban đầu

### 1.1 Mã hóa đặc trưng phi học sâu và học sâu

(S3)

Slide 3 định nghĩa **mã hóa đặc trưng (feature encoding)** chính là **trích xuất đặc trưng (feature extraction)** và phân chia thành hai nhóm:

- **Mã hóa đặc trưng ảnh phi học sâu (Non-deep-learning)** (S3):
  - **Bag of visual words** (BoVW)
  - **Spatial pyramid representation** (Lazebnik et al., 2006) — xem [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] để biết cách histogram trên lưới đa tỷ lệ bảo toàn bố cục không gian thô.
- **Mã hóa bằng học sâu (Deep-learning encoding)** (S3):
  - **Convolutional neural network** (CNN)
  - **Autoencoder**
  - **Siamese network**

### 1.2 Mã hóa đặc trưng dựa trên phân loại (CNN)

(S4)

Slide 4 minh họa một **Convolutional Neural Network (CNN)** chuẩn được huấn luyện cho bài toán phân loại ảnh (với ảnh đầu vào là con ngựa vằn):

1. **Feature Extraction (Trích xuất đặc trưng)** (S4): ảnh đầu vào đi qua các tầng **Convolution + ReLU** (sử dụng các kernel không gian học được) xen kẽ với các tầng **Pooling**, tạo ra các **Feature Maps** nhỏ dần và sâu dần, rồi qua một **Flatten Layer** để trải phẳng.
2. **Classification (Phân loại)** (S4): một hoặc nhiều tầng **Fully-Connected (FC) Layer** kết hợp các đặc trưng đã trải phẳng.
3. **Probabilistic Distribution (Phân phối xác suất)** (S4): hàm kích hoạt **SoftMax** biến đổi giá trị đầu ra thành xác suất các lớp (minh họa: Horse: $0.2$, Zebra: $0.7$, Dog: $0.1$).

> [!note] Bổ sung (Supplementary) — dùng CNN phân loại làm bộ mã hóa ảnh
> Khi một CNN được huấn luyện để phân loại, tầng đầu ra SoftMax gắn chặt với tập nhãn huấn luyện, nhưng các bản đồ đặc trưng ở giai đoạn **Feature Extraction** hoặc vector kích hoạt của tầng **Fully-Connected** áp chót lại mã hóa ngữ nghĩa thị giác tái sử dụng được. Cắt bỏ tầng SoftMax biến mạng thành bộ mã hóa đặc trưng có độ dài cố định cho truy vấn—tuy nhiên các đặc trưng chỉ tối ưu cho ranh giới phân loại tập đóng thường không giữ được độ tương đồng tinh ở mức cá thể tốt bằng các bộ mã hóa học độ đo (metric learning).

### 1.3 Autoencoder

(S5)

Slide 5 mô tả kiến trúc **Autoencoder** tái tạo lại một ảnh đầu vào (chiếc ghế gỗ):

- **Encoder** (S5): chuỗi các tầng nén dần ảnh đầu vào xuống một tầng thắt cổ chai chiều thấp (**bottleneck layer**).
- **Decoder** (S5): chuỗi tầng đối xứng mở rộng biểu diễn tại bottleneck ngược trở lại thành ảnh tái tạo khớp với ảnh gốc.

> [!note] Bổ sung (Supplementary) — ưu điểm và hạn chế của autoencoder cho truy vấn
> Autoencoder học biểu diễn bottleneck mà không cần nhãn lớp bằng cách cực tiểu hóa sai số tái tạo mức pixel (ví dụ MSE giữa đầu vào và đầu ra). Dù nắm bắt được cấu trúc toàn cục gọn nhẹ, mục tiêu tái tạo pixel buộc bottleneck phải giữ lại cả các chi tiết nhiễu (màu nền, ánh sáng, góc chụp cụ thể) thay vì tạo tính bất biến theo góc nhìn hay chỉnh sửa—đây là động lực dẫn tới các bộ mã hóa học độ đo và học tương phản ở phần sau.

> [!question]- Tự kiểm tra — bộ mã hóa
> CNN phân loại dùng làm bộ mã hóa khác autoencoder ở đâu? *CNN được huấn luyện bằng nhãn để dự đoán lớp, và một lớp bên trong được dùng lại làm đặc trưng; autoencoder được huấn luyện không cần nhãn để tái tạo đầu vào, và tầng nút cổ chai là đặc trưng (S4–S5).*

## 2. Kiến trúc truy vấn dựa trên nội dung và tìm kiếm độ tương đồng

### 2.1 Huấn luyện và truy vấn hai bộ mã hóa

(S6–S8)

Các slide 6–8 khái quát hóa bài toán truy vấn cho nhiều dạng thức truy vấn và cơ sở dữ liệu bằng một **Query Encoder** và một **Reference Encoder**:

- **Đầu vào** (S6):
  - **Query** có thể là **Text** (văn bản), **Image** (ảnh), hoặc **Sketch** (nét vẽ phác thảo).
  - **Reference** (mục trong cơ sở dữ liệu) có thể là **Text**, **Image**, hoặc **3D model** (mô hình 3D).
- **Training (Huấn luyện)** (S6): Query Encoder sinh ra embedding $f_Q$ và Reference Encoder sinh ra embedding $f_R$; quá trình huấn luyện **cực tiểu hóa $D(f_Q, f_R)$** đối với các cặp truy vấn–tham chiếu khớp nhau.
- **Retrieval (Truy vấn)** (S7–S8): mã hóa $K$ truy vấn $f_Q^1, \dots, f_Q^K$ và $N$ tham chiếu cơ sở dữ liệu $f_R^1, \dots, f_R^N$; phép tìm kiếm chọn tham chiếu gần nhất theo (S8):

$$
\arg\min_{j \in \{1, \dots, N\}} D(f_Q^i, f_R^j)
$$

- **Yêu cầu nhất quán độ đo** (S7): *"Make sure that distance metric between training and retrieval is consistent: $L_1$, $L_2$, cosine similarity."* (Phải đảm bảo độ đo khoảng cách giữa lúc huấn luyện và lúc truy vấn là nhất quán).

```mermaid
flowchart LR
    Q["Query (Text / Image / Sketch)"] --> QE["Query Encoder"]
    QE --> FQ["Query Embedding f_Q"]
    R["Reference (Text / Image / 3D Model)"] --> RE["Reference Encoder"]
    RE --> FR["Reference Embedding f_R"]
    FQ --> OBJ["Train: Minimize D(f_Q, f_R) | Search: argmin D(f_Q^i, f_R^j)"]
    FR --> OBJ
```

### 2.2 Tìm kiếm độ tương đồng quy mô lớn với FAISS

(S9)

Khi tìm kiếm trên các bộ sưu tập lớn, **Facebook AI Similarity Search (FAISS)** (Johnson et al., 2019, **S9**) cung cấp khả năng tìm kiếm vector tốc độ cao:

- **Tính năng chính** (S9):
  - trả về nhiều kết quả tương tự ($k$-láng giềng gần nhất);
  - tự do tối ưu đánh đổi giữa **độ chính xác (precision/accuracy) và tốc độ**;
  - hỗ trợ **xử lý theo lô (batch processing)**.
- **Quy trình lập chỉ mục** (S9): các vector mô tả media $y_1, y_2, \dots, y_n \in \mathbb{R}^d$ của bộ sưu tập được lập chỉ mục trong RAM; với vector truy vấn $x \in \mathbb{R}^d$, FAISS trả về:

$$
k\text{-}\arg\min_{i = 1, \dots, n} \|x - y_i\|_2^2
$$

- **Lưu ý quan trọng** (S9): *"Normalize features before searching."* (Chuẩn hóa đặc trưng trước khi tìm kiếm).

> [!note] Bổ sung (Supplementary) — vì sao chuẩn hóa $L_2$ đồng nhất tìm kiếm cosine và Euclidean
> Với mọi cặp vector đã chuẩn hóa $L_2$ là $x, y \in \mathbb{R}^d$ thỏa $\|x\|_2 = \|y\|_2 = 1$, bình phương khoảng cách Euclid và tích vô hướng (độ tương đồng cosine) là hàm biến đổi đơn điệu chặt của nhau:
> $$
> \|x - y\|_2^2 = \|x\|_2^2 + \|y\|_2^2 - 2\,x^\top y = 2\,(1 - x^\top y)
> $$
> Do đó, cực tiểu hóa $\|x - y\|_2^2$ trong FAISS tương đương hoàn toàn với cực đại hóa độ tương đồng cosine $x^\top y$. Nếu không chuẩn hóa, sự chênh lệch về độ lớn vector có thể làm sai lệch thứ hạng cả theo khoảng cách Euclid lẫn tích vô hướng.

### 2.3 Huấn luyện bộ mã hóa theo dữ liệu và theo tác vụ

(S10)

Slide 10 đặt câu hỏi trọng tâm cho Content-Based Image Retrieval — *"How to train encoder?"* — và nêu hai hướng tiếp cận:

- **Data-driven (hướng dữ liệu)** (S10): học biểu diễn gióng hàng đa dụng trực tiếp từ các tập dữ liệu lớn gồm các cặp hoặc các góc nhìn tăng cường dữ liệu (ví dụ các cặp ảnh–văn bản quy mô lớn hoặc các góc nhìn tự giám sát của ảnh).
- **Task-driven (hướng tác vụ)** (S10): tối ưu Query Encoder ($f_Q$) và Reference Encoder ($f_R$) chuyên biệt cho một tác vụ truy vấn đích (như khớp phác thảo với ảnh hoặc phát hiện ảnh chỉnh sửa) bằng cách cực tiểu hóa $D(f_Q, f_R)$.

> [!question]- Tự kiểm tra — kiến trúc truy xuất
> - Vì sao khoảng cách dùng khi tìm kiếm phải trùng với khoảng cách dùng khi huấn luyện? *Bộ mã hóa đã học để làm cho chính khoảng cách đó có ý nghĩa; một độ đo khác có thể xếp hạng sai (S7).*
> - Vì sao chuẩn hóa vectơ trước khi đưa vào FAISS? *Với vectơ độ dài đơn vị, tích vô hướng bằng độ tương tự cosine, nên chỉ mục xếp hạng theo đúng độ tương tự đã huấn luyện (S9).*

## 3. Bộ mã hóa đa phương thức và bộ mã hóa truy vấn chuyên biệt

### 3.1 Contrastive Language-Image Pre-Training (CLIP)

(S11–S12)

Slide 11 giới thiệu **CLIP** (OpenAI) và **OpenCLIP** (bản cài đặt mã nguồn mở của CLIP) qua sơ đồ ba giai đoạn từ Radford et al. (2021):

1. **(1) Contrastive pre-training (Tiền huấn luyện tương phản)** (S11): với một batch gồm $N$ cặp `(image, text)` (ví dụ ảnh ghép với câu `"Pepper the aussie pup"`), **Text Encoder** tạo các embedding văn bản $T_1, T_2, \dots, T_N$ và **Image Encoder** tạo các embedding ảnh $I_1, I_2, \dots, I_N$. Ma trận $N \times N$ các tích vô hướng $I_i \cdot T_j$ được tính; quá trình huấn luyện cực đại hóa độ tương đồng của $N$ cặp đúng trên đường chéo ($I_i \cdot T_i$) và cực tiểu hóa $N^2 - N$ cặp ngoài đường chéo.
2. **(2) Create dataset classifier from label text (Tạo bộ phân loại từ văn bản nhãn)** (S11): từng tên lớp (`plane`, `car`, `dog`, ..., `bird`) được đưa vào mẫu câu `"A photo of a {object}."` và đi qua Text Encoder để tạo các vector đại diện lớp $T_1, T_2, \dots, T_N$.
3. **(3) Use for zero-shot prediction (Dự đoán zero-shot)** (S11): ảnh kiểm thử được mã hóa thành $I_1$ và tính độ tương đồng $I_1 \cdot T_1, \dots, I_1 \cdot T_N$; mẫu câu cho điểm cao nhất (ví dụ `"A photo of a dog."`) là nhãn dự đoán mà không cần huấn luyện riêng cho tập dữ liệu đích.

> [!note] Bổ sung (Supplementary) — hàm mất mát InfoNCE đối xứng trong CLIP
> Ở giai đoạn (1), CLIP xem ma trận độ tương đồng cosine có hệ số tỷ lệ $S_{ij} = \tau^{-1}(I_i \cdot T_j)$ (với $I_i, T_j$ đã chuẩn hóa đơn vị) như các logit cho hai bài toán cross-entropy $N$-lớp: dự đoán văn bản khớp với từng ảnh (theo hàng) và dự đoán ảnh khớp với từng văn bản (theo cột), rồi lấy trung bình hai mất mát cross-entropy đó.

Slide 12 áp dụng trực tiếp **đặc trưng CLIP tiền huấn luyện** cho truy vấn ảnh bằng văn bản:

- Truy vấn văn bản đi qua **CLIP Text Encoder** để thu được $f_Q$ (S12).
- Các ảnh tham chiếu trong cơ sở dữ liệu đi qua **CLIP Image Encoder** để thu được $f_R^1, \dots, f_R^N$ (S12).
- Cả hai được đưa vào **FAISS** $\bigl(f_Q;\; (f_R^1, \dots, f_R^N)\bigr)$ để tìm kiếm tương đồng (S12).

Sau đó Slide 12 đặt câu hỏi: *"What if not image?"* (Nếu đối tượng không phải ảnh thì sao?) — mở đường cho truy vấn vật thể 3D và nét vẽ phác thảo.

### 3.2 Truy vấn vật thể 3D bằng đặc trưng CLIP

(S13–S14)

Khi các mục tham chiếu trong cơ sở dữ liệu là **mô hình 3D** thay vì ảnh 2D:

- **Truy vấn zero-shot** (S13): **chuyển đối tượng 3D thành ảnh** bằng cách kết xuất đa góc nhìn (**2D View Representation**: một **View Set** hoặc các vòng **View Rings** trên mặt cầu quanh vật thể 3D), đưa các ảnh kết xuất qua **CLIP Image Encoder** để thu được $f_R^1, \dots, f_R^N$, rồi tìm kiếm với truy vấn văn bản $f_Q$ trong **FAISS**.
- **Liệu có hiệu quả? — Tinh chỉnh qua huấn luyện** (S13–S14): các góc nhìn kết xuất 3D zero-shot có thể lệch miền phân phối so với ảnh chụp tự nhiên, nên Slide 14 bổ sung một **Visual Encoder** có thể huấn luyện được (với CLIP Image Encoder đánh dấu **Optional**) trên nhánh tham chiếu và huấn luyện để cực tiểu hóa $D(f_Q, f_R^i)$ so với đầu ra $f_Q$ của CLIP Text Encoder.

### 3.3 Truy vấn ảnh theo nét vẽ phác thảo (SBIR)

(S15–S16)

Trong **Sketch-based Image Retrieval (SBIR)**, truy vấn là một **nét vẽ tay tự do (free-hand sketch)** còn cơ sở dữ liệu là ảnh chụp thật (S15–S16). Vì phác thảo chỉ gồm các nét đen trắng thưa thớt, khoảng cách miền (domain gap) giữa phác thảo và ảnh rất lớn. Các slide 15–16 trình bày ba kiến trúc huấn luyện:

1. **Dịch Sketch-to-Image** (S15, trên): chuyển đổi phác thảo truy vấn qua mô-đun **Sketch-to-Image** trước khi đưa cả hai nhánh vào **Image Encoder** dùng chung, cực tiểu hóa $D(f_Q, f_R)$.
2. **Dịch Image-to-Sketch** (S15, dưới): chuyển đổi từng ảnh tham chiếu qua mô-đun **Image-to-sketch** trước khi đưa cả hai nhánh vào **Sketch Encoder** dùng chung, cực tiểu hóa $D(f_Q, f_R)$.
3. **Dual-encoder / gióng hàng dựa trên phân loại** (S16): đưa phác thảo vào **Sketch Encoder** ($f_Q$) và ảnh vào **Image Encoder** ($f_R$) trực tiếp rồi cực tiểu hóa $D(f_Q, f_R)$. Như ghi chú cuối slide S16 (`=> Classification-based image retrieval`), các bộ dữ liệu phác thảo tự do (minh họa bằng lưới 4×4 các hình vẽ tay như cua, xương rồng, kem ốc quế, máy bay, xe cứu thương, cốc, ngôi nhà, bông hoa, con heo) thường dùng chung nhãn lớp ngữ nghĩa với ảnh, cho phép gióng hàng dựa trên phân loại.

### 3.4 Tìm kiếm tương đồng ảnh/video và AugLy (FAIR)

(S17–S19)

Các slide 17–19 giới thiệu bài toán **Image/Video Similarity Search (FAIR)** nhằm truy vết nguồn gốc và phát hiện bản sao: cho trước một **ảnh đã bị chỉnh sửa** (truy vấn), tìm **ảnh gốc thật** trong cơ sở dữ liệu quy mô lớn (S17).

- **Tạo dữ liệu (Data creation)** (S17): các cặp huấn luyện được tạo bằng cách áp dụng các biến đổi thực tế lên ảnh gốc—minh họa qua ảnh chiếc ô tô bị sửa bằng công cụ trực tuyến miễn phí (thay nền) hoặc phần mềm trả phí (chèn chữ đỏ `"Deudeuche Forever"`), ảnh gấu koala ghép mặt hoạt hình, cùng năm nhóm biến đổi: `ROTATE`, `HORIZONTAL FLIP + IG FILTER`, `DEEPFAKE + TEXT + AI FILTER`, `BLUR + TEXT AND BACKGROUND OVERLAY`, và `GRAYSCALE + DEGRADE QUALITY + TEXT AND IMAGE OVERLAY`.
- **Huấn luyện (Training)** (S18): từ một ảnh gốc tạo ra nhiều **Views** tăng cường khác nhau (ví dụ bản đen trắng và bản cắt/tăng sáng), đưa qua hai nhánh **Encoder** để **Match** (kéo gần) các embedding của cùng một ảnh nguồn.
- **AugLy** (`https://github.com/facebookresearch/AugLy/`, **S19**): thư viện tăng cường dữ liệu mã nguồn mở của FAIR mô phỏng các thao tác chỉnh sửa phổ biến trên mạng xã hội, gồm `SCREENSHOTS`, `OVERLAY TEXT`, `SATURATION`, `CROP`, `ROTATE`, `BRIGHTNESS`, và `BLUR`.

> [!question]- Tự kiểm tra — CLIP
> CLIP được huấn luyện thế nào, và phân loại mà không cần huấn luyện riêng cho tác vụ ra sao? *Một bộ mã hóa ảnh và một bộ mã hóa văn bản được huấn luyện để các cặp ảnh–chú thích khớp nhau trong một batch có độ tương tự cao, các cặp còn lại thấp. Để phân loại zero-shot, mỗi tên lớp được viết thành một câu ("a photo of a dog"), và lớp có vectơ văn bản gần vectơ ảnh nhất thắng (S11–S12).*

## 4. Mạng Siamese và học độ đo có giám sát

### 4.1 Kiến trúc cặp và contrastive loss

(S20)

Slide 20 giới thiệu **Siamese Network (Supervised Learning)**, trong đó hai đầu vào $x_1, x_2$ đi qua cùng một bộ mã hóa chia sẻ trọng số $f$ (ví dụ CNN dùng chung) để tạo ra hai embedding $h_1, h_2$.

- **Hướng binary cross-entropy bị gạch bỏ** (S20): cách gộp $h_1, h_2$ thành vector $z$ rồi qua các tầng Dense và hàm Sigmoid (`sim(x_1, x_2)`) với **~~Binary cross-entropy loss~~** bị gạch bỏ trên slide để nhường chỗ cho các hàm mất mát học độ đo trực tiếp trong không gian embedding.
- **Contrastive loss** (S20): cho khoảng cách Euclid theo cặp $D_w = \|f(x_1) - f(x_2)\|_2$, nhãn $Y = 0$ đối với cặp giống nhau (anchor–positive) và $Y = 1$ đối với cặp khác nhau (anchor–negative), cùng ngưỡng biên (margin) $m > 0$:

$$
L_{\text{contrastive}} = (1 - Y)\frac{1}{2}(D_w)^2 + (Y)\frac{1}{2}\max(0, m - D_w)^2
$$

- Khi $Y = 0$ (cặp dương), số hạng $\frac{1}{2}D_w^2$ kéo embedding của anchor và positive lại gần nhau (S20).
- Khi $Y = 1$ (cặp âm), số hạng $\frac{1}{2}\max(0, m - D_w)^2$ đẩy anchor và negative ra xa nhau cho đến khi khoảng cách đạt tối thiểu $m$; những cặp âm đã cách xa hơn $m$ có mất mát bằng $0$ (S20).

### 4.2 Triplet loss

(S20)

Thay vì xét từng cặp riêng lẻ theo một ngưỡng tuyệt đối $m$, **Triplet loss** (S20) so sánh đồng thời một **anchor** ($A$), một **positive** ($P$, cùng lớp/danh tính), và một **negative** ($N$, khác lớp/danh tính):

$$
L(A, P, N) = \max\left(\|f(A) - f(P)\|^2 - \|f(A) - f(N)\|^2 + \alpha,\; 0\right)
$$

trong đó $\alpha > 0$ là biên (margin) bắt buộc bình phương khoảng cách anchor–positive phải nhỏ hơn bình phương khoảng cách anchor–negative ít nhất một lượng $\alpha$ (S20).

> [!example] Bổ sung (Supplementary) — tính toán mẫu contrastive loss và triplet loss
> Xét các embedding đã chuẩn hóa $L_2$: $f(A) = (0.6, 0.8, 0.0)$, $f(P) = (0.562, 0.824, 0.040)$, và $f(N) = (-0.267, 0.535, 0.802)$.
> 1. **Khoảng cách theo cặp.** $\|f(A) - f(P)\|_2^2 \approx 0.0036$ ($D_{AP} \approx 0.060$), và $\|f(A) - f(N)\|_2^2 \approx 1.4681$ ($D_{AN} \approx 1.212$).
> 2. **Contrastive loss (S20).** Với cặp dương ($Y=0$), $L = \frac{1}{2}(0.0036) = 0.0018$. Với cặp âm ($Y=1$) và $m = 1.5$, $\max(0, 1.5 - 1.212) = 0.288$, nên $L = \frac{1}{2}(0.288)^2 \approx 0.0415$. (Nếu $m = 1.0$, $1.0 - 1.212 < 0$, cặp âm đã vượt quá biên nên $L = 0$.)
> 3. **Triplet loss (S20).** Với $\alpha = 0.3$: $\max(0.0036 - 1.4681 + 0.3, 0) = 0$ (đã thỏa mãn). Với biên chặt $\alpha = 1.5$: $\max(0.0036 - 1.4681 + 1.5, 0) = 0.0355 > 0$, sinh ra gradient kéo $P$ lại gần $A$ và đẩy $N$ ra xa $A$.

> [!question]- Tự kiểm tra — các hàm mất mát
> - Hàm mất mát contrastive ở S20 với $Y = 1$ (cặp **không giống nhau**), lề $m = 1$ và khoảng cách $D_w = 0.4$: $\frac{1}{2}\max(0, 1 - 0.4)^2 = 0.18$. Với $D_w = 1.2$ mất mát bằng 0: cặp đã đủ xa.
> - Hàm mất mát triplet $\max(\|f(A)-f(P)\|^2 - \|f(A)-f(N)\|^2 + \alpha, 0)$ với khoảng cách bình phương 0.5 và 0.6 và $\alpha = 0.3$: $\max(0.5 - 0.6 + 0.3, 0) = 0.2$. Mẫu âm chưa đủ xa hơn mẫu dương (S20).

## 5. Mạng Siamese và học tương phản tự giám sát

### 5.1 Học Siamese tự giám sát và SimCLR

(S21–S22)

Slide 21 chuyển sang **Siamese Network (Self-Supervised Learning)**: không cần nhãn thủ công, một ảnh đầu vào $x$ được biến đổi thành hai góc nhìn $v$ và $v'$ (ví dụ qua cắt ảnh và biến đổi màu sắc, **S18, S21**), đưa qua cùng bộ mã hóa $f_\theta$ để thu được $y$ và $y'$, rồi huấn luyện với **Contrastive loss** truyền gradient đối xứng về cả hai nhánh.

Slide 22 trình bày **SimCLR [ICML 2020]** (*A Simple Framework for Contrastive Learning of Visual Representations*, Chen et al.) qua Thuật toán 1:

1. Lấy mẫu minibatch $\{x_k\}_{k=1}^N$ gồm $N$ ảnh, hằng số nhiệt độ $\tau$, bộ mã hóa $f(\cdot)$, đầu chiếu (projection head) $g(\cdot)$, và họ phép tăng cường $\mathcal{T}$ (S22).
2. Với mỗi $k \in \{1, \dots, N\}$, rút ngẫu nhiên hai phép tăng cường $t, t' \sim \mathcal{T}$ để tạo $2N$ góc nhìn (S22):
   - $\tilde{x}_{2k-1} = t(x_k)$, biểu diễn $h_{2k-1} = f(\tilde{x}_{2k-1})$, vector chiếu $z_{2k-1} = g(h_{2k-1})$;
   - $\tilde{x}_{2k} = t'(x_k)$, biểu diễn $h_{2k} = f(\tilde{x}_{2k})$, vector chiếu $z_{2k} = g(h_{2k})$.
3. Tính toàn bộ độ tương đồng cosine theo cặp và mất mát tương phản NT-Xent trên $2N$ góc nhìn (S22):

$$
s_{i,j} = \frac{z_i^\top z_j}{\|z_i\|\,\|z_j\|}, \qquad \ell(i, j) = -\log \frac{\exp(s_{i,j}/\tau)}{\sum_{k=1}^{2N} \mathbb{1}_{[k \ne i]} \exp(s_{i,k}/\tau)}, \qquad \mathcal{L} = \frac{1}{2N} \sum_{k=1}^{N} \bigl[\ell(2k-1, 2k) + \ell(2k, 2k-1)\bigr]
$$

4. Cập nhật $f$ và $g$ để cực tiểu hóa $\mathcal{L}$, sau đó **trả về bộ mã hóa $f(\cdot)$ và bỏ đi đầu chiếu $g(\cdot)$** (S22).

> [!note] Bổ sung (Supplementary) — vì sao SimCLR bỏ đi $g(\cdot)$ sau huấn luyện
> Tính bất biến với biến đổi màu sắc hay cắt ghép mạnh được ép trực tiếp lên $z = g(h)$, điều này có thể loại bỏ các thông tin (như màu sắc hoặc hướng chính xác) mà các tác vụ hạ nguồn vẫn cần. Nhờ $g(\cdot)$ hấp thụ phần bất biến gây mất thông tin đó, biểu diễn trung gian $h = f(\tilde{x})$ giữ lại được đặc trưng thị giác tổng quát giàu thông tin hơn cho chuyển giao và truy vấn.

### 5.2 Giảm dư thừa: Barlow Twins và VICReg

(S23–S24)

Cả **Barlow Twins** và **VICReg** đều loại bỏ nhu cầu về các cặp âm tường minh (cũng như kích thước batch cực lớn) bằng cách điều chuẩn trực tiếp các chiều đặc trưng trên toàn batch.

**Barlow Twins [ICML 2021]** (*Self-Supervised Learning via Redundancy Reduction*, **S23**):

- Tạo hai góc nhìn biến dạng $Y^A, Y^B$ từ batch $X$ qua $T \sim \mathcal{T}$ và đưa qua encoder + projector dùng chung $f_\theta$ để thu được các embedding kích thước $N \times D$ là $Z^A, Z^B$ (S23).
- Chuẩn hóa từng nhánh dọc theo chiều batch (`z_norm = (z - z.mean(0)) / z.std(0)`) thành $\tilde{Z}_A, \tilde{Z}_B$, tính **ma trận tương quan chéo (cross-correlation matrix)** thực nghiệm $\mathcal{C}$ kích thước $D \times D$, và kéo $\mathcal{C}$ về gần ma trận đơn vị $\mathcal{I}$ (S23):

$$
\mathcal{C} = \frac{1}{N} \tilde{Z}_A^\top \tilde{Z}_B, \qquad \mathcal{L}_{\mathcal{BT}} = \sum_{i} (1 - \mathcal{C}_{ii})^2 + \lambda \sum_{i} \sum_{j \ne i} \mathcal{C}_{ij}^2
$$

- **Tác dụng** (S23): các phần tử đường chéo ($\mathcal{C}_{ii} \to 1$) giúp embedding bất biến trước biến dạng; các phần tử ngoài đường chéo ($\mathcal{C}_{ij} \to 0$) giảm dư thừa giữa các chiều đặc trưng, tự nhiên tránh sụp đổ biểu diễn (embedding hằng số tầm thường) và ít nhạy với kích thước batch.

**VICReg [ICLR 2022]** (*Variance-Invariance-Covariance Regularization*, **S24**):

- Đưa hai góc nhìn $X, X'$ qua hai bộ mã hóa $f_\theta, f'_{\theta'}$ (không nhất thiết phải chia sẻ trọng số hay cùng kiến trúc, dù thực nghiệm dùng backbone Siamese ResNet-50 đầu ra 2048 chiều) và hai bộ mở rộng (expander) MLP 3 tầng $h_\phi, h'_{\phi'}$ (đầu ra 8192 chiều) để thu được embedding $Z, Z'$ (S24).
- Kết hợp ba thành phần điều chuẩn tường minh với trọng số $\lambda, \mu, \nu$ (S24):

$$
\mathcal{L}_{\text{VICReg}} = \lambda\, s(Z, Z') + \mu\,\bigl[v(Z) + v(Z')\bigr] + \nu\,\bigl[c(Z) + c(Z')\bigr]
$$

  1. **Invariance (Bất biến)** $s(Z, Z')$: MSE giữa embedding của hai góc nhìn (`mse_loss(z_a, z_b)`) (S24).
  2. **Variance (Phương sai)** $v(Z)$: hinge loss ép độ lệch chuẩn theo từng chiều trên batch $\sqrt{\operatorname{Var}(Z_j) + 10^{-4}}$ lớn hơn $1$ (`mean(relu(1 - std_z))`) để chống sụp đổ biểu diễn (S24).
  3. **Covariance (Hiệp phương sai)** $c(Z)$: tổng bình phương các phần tử ngoài đường chéo của ma trận hiệp phương sai $D \times D$ chia cho $D$, giúp khử tương quan giữa các chiều embedding (S24).

### 5.3 Tự chưng cất không cần cặp âm: BYOL, DINO và SimSiam

(S25–S27)

Các slide 25–27 cho thấy cách kiến trúc bất đối xứng và **stop-gradient (`sg`)** ngăn sụp đổ biểu diễn mà không cần cặp âm hay các số hạng hiệp phương sai trên toàn batch:

```mermaid
flowchart LR
    X["Input Image x"] --> V1["View 1 (t ~ T)"]
    X --> V2["View 2 (t' ~ T)"]
    V1 --> E1["Online / Shared Encoder"]
    V2 --> E2["Shared / Target Encoder"]
    E1 --> L["Contrastive / Redundancy-Reduction / Asymmetric Loss"]
    E2 --> SG["Optional Stop-Gradient / EMA"]
    SG --> L
```

**BYOL [NeurIPS 2020]** (*Bootstrap Your Own Latent*, **S25**):

- **Nhánh online** (trọng số $\theta$): xử lý góc nhìn $v$ qua bộ mã hóa $f_\theta$, bộ chiếu $g_\theta$, và bộ dự đoán (predictor) $q_\theta$ để xuất $q_\theta(z_\theta)$ (S25).
- **Nhánh target** (trọng số $\xi$): xử lý góc nhìn $v'$ qua $f_\xi$ và $g_\xi$ để xuất $z'_\xi$, bọc bởi **stop-gradient** $\operatorname{sg}(z'_\xi)$; quá trình huấn luyện cực tiểu hóa độ sai khác giữa $q_\theta(z_\theta)$ và $\operatorname{sg}(z'_\xi)$, và khi kết thúc chỉ giữ lại $f_\theta$ (xuất $y_\theta$) làm biểu diễn ảnh (S25).
- **Cập nhật nhánh target (Polyak / trung bình trượt hàm mũ EMA)** (S25): lấy cảm hứng từ trung bình Polyak $\theta_t = \frac{1}{t}\sum_i \theta_i$, trọng số $\xi$ bám theo $\theta$ qua EMA với lịch động lượng cosine $\tau_i$:

$$
\xi_i \leftarrow \tau_i \xi_{i-1} + (1 - \tau_i)\theta_i, \qquad \tau_i \leftarrow 1 - \frac{(1 - \tau_0)\left(\cos\frac{i\pi}{n} + 1\right)}{2}
$$

  với $\tau_0(n=200) = 0.97$ và $\tau_0(n=1000) = 0.996$ (S25). Như biểu đồ đánh giá tuyến tính trên STL10 ở S25 cho thấy, nếu bỏ Batch Normalization khỏi MLP (`BYOL w/o MLP Batch Norm`), độ chính xác dậm chân gần mức ngẫu nhiên (~28%), trong khi BYOL đầy đủ tăng đều vượt 55% sau 10 epoch.

**DINO [ICCV 2021]** (*Emerging Properties in Self-Supervised Vision Transformers*, **S26**):

- **Tự chưng cất Student–Teacher** (S26): mạng học sinh $g_{\theta_s}$ và mạng giáo viên $g_{\theta_t}$ nhận các góc nhìn tăng cường $x_1, x_2$ và xuất phân phối $K$ chiều sau softmax.
- **Định tâm và làm sắc (Centering + sharpening)** (S26): logit của giáo viên được trừ đi tâm chạy $C$ và làm sắc với nhiệt độ thấp $\tau_{pt}$ dưới stop-gradient (`t.detach()`), trong khi logit của học sinh dùng nhiệt độ $\tau_{ps}$:

$$
H(t, s) = -\sum p_2 \log p_1, \qquad \mathcal{L}_{\text{DINO}} = \frac{1}{2}H(t_1, s_2) + \frac{1}{2}H(t_2, s_1)
$$

- **Cập nhật** (S26): $\theta_s$ của học sinh cập nhật bằng SGD; $\theta_t$ của giáo viên là EMA của $\theta_s$ (`gt.params = l * gt.params + (1 - l) * gs.params`); và tâm $C$ là EMA của trung bình đầu ra giáo viên (`C = m * C + (1 - m) * cat([t1, t2]).mean(dim=0)`).
- **Huấn luyện đa vùng cắt (Multi-crop training)** (S26): *"input to teacher network is complete image while student network takes in complete image as well as random crops of whole image."* (mạng giáo viên nhận ảnh đầy đủ trong khi mạng học sinh nhận cả ảnh đầy đủ lẫn các vùng cắt ngẫu nhiên).

**SimSiam [CVPR 2021]** (*Exploring Simple Siamese Representation Learning*, Chen et al., **S27**):

- Không cần **cặp âm, không cần batch lớn, và không cần bộ mã hóa momentum** (S27).
- Cả hai góc nhìn $x_1, x_2$ đi qua **cùng một bộ mã hóa $f$** (backbone + projection MLP) cho ra $z_1, z_2$; một **prediction MLP $h$** ánh xạ $p_1 = h(z_1), p_2 = h(z_2)$, rồi cực tiểu hóa độ tương đồng cosine âm đối xứng có **stop-gradient** trên nhánh đích $z$ (S27):

$$
\mathcal{L} = \frac{1}{2}\mathcal{D}\bigl(p_1, \operatorname{stopgrad}(z_2)\bigr) + \frac{1}{2}\mathcal{D}\bigl(p_2, \operatorname{stopgrad}(z_1)\bigr), \qquad \mathcal{D}(p, z) = -\frac{p}{\|p\|_2} \cdot \frac{z}{\|z\|_2}
$$

### 5.4 Ứng dụng học tương phản và truy vấn mức đối tượng

(S28–S29)

Slide 28 tóm tắt **cách sử dụng học tương phản** trong thực tế:

1. **Tiền huấn luyện (Pre-training)** (S28): huấn luyện bộ mã hóa $E$ trên ảnh không nhãn với tác vụ tương phản (kéo các góc nhìn $\hat{X}_i, \tilde{X}_i$ sinh bởi $\hat{t}, \tilde{t} \sim T$ như cắt ảnh và đổi màu lại gần nhau thành $\hat{z}_i, \tilde{z}_i$, đồng thời đẩy các ảnh âm khác $\bar{X}_i$ ra xa thành $\bar{z}_i$ trong không gian biểu diễn).
2. **Tinh chỉnh với ít nhãn (Fine-tuning with limited annotations)** (S28): gắn thêm đầu dự đoán/giải mã $D$ vào sau bộ mã hóa đã tiền huấn luyện $E$ và tinh chỉnh trên tác vụ đích chỉ với số lượng mẫu có nhãn hạn chế.

Slide 29 khép lại với **Đặc trưng mức đối tượng cho truy vấn (Use Object-Level Features for Retrieval)** (B.C. Chen et al., *"Efficient Object Embedding for Spliced Image Retrieval"*, CVPR 2021):

- **Mục tiêu** (S29): truy tìm ảnh gốc thật mà từ đó một đối tượng đã bị cắt ghép vào ảnh truy vấn bị chỉnh sửa, đồng thời định vị vùng cắt ghép.
- **Kiến trúc OE-NET** (S29): ảnh đầu vào $I$ rẽ nhánh qua bộ phát hiện vùng/khung bao $M_o$ tạo tập khung bao $B$ và xương sống trích đặc trưng $M_f$ tạo bản đồ đặc trưng $C$; lớp **ROIAlign** trích xuất một **Object Embedding** cho từng khung bao.
- **Quy trình Offline / Online** (S29): offline, các ảnh gốc trong cơ sở dữ liệu được lập chỉ mục qua `OE-NET` thành **OE Index**; online, các embedding đối tượng của ảnh truy vấn tìm kiếm trên chỉ mục (**Object NN Search**) để trả về ảnh nguồn khớp và hỗ trợ **Image Splicing Localization**.
- **Khoảng cách cặp ảnh** (S29, phương trình 7): cho tập embedding đối tượng của truy vấn $I_q = \{x_1^q, x_2^q, \dots, x_n^q\}$ và tập embedding đối tượng của ảnh cơ sở dữ liệu $I_d = \{x_1^d, x_2^d, \dots, x_m^d\}$, khoảng cách giữa cặp ảnh là bình phương khoảng cách $L_2$ nhỏ nhất theo từng cặp đối tượng:

$$
D(I_q, I_d) = \min_{i, j} \|x_i^q - x_j^d\|_2^2
$$

> [!question]- Tự kiểm tra — học tự giám sát
> SimCLR, Barlow Twins và BYOL tránh "sụp đổ" (mọi ảnh cùng một vectơ) bằng cách nào? *SimCLR dùng các ảnh khác trong batch làm mẫu âm; Barlow Twins đẩy ma trận tương quan chéo của hai góc nhìn về ma trận đơn vị (giảm dư thừa); BYOL dùng mạng online/target bất đối xứng với stop-gradient và không cần mẫu âm (S22–S25).*

## 6. Bổ sung (Supplementary) — Cài đặt minh họa: Spatial Pyramid Matching và các hàm mất mát độ đo

Đoạn mã Python thuần túy (chỉ dùng thư viện chuẩn) dưới đây kiểm chứng năm thành phần định lượng cốt lõi của bài giảng:

1. **Spatial Pyramid Matching (S3)** với $L = 2$ tầng (lưới $1\times 1$, $2\times 2$, $4\times 4$, $K = 3$ từ thị giác, 63 chiều, trọng số Lazebnik $1/4, 1/4, 1/2$, và chuẩn hóa $L_2$).
2. **Đẳng thức khoảng cách trên mặt cầu đơn vị (S9)** kiểm chứng $\|u - v\|_2^2 = 2(1 - u^\top v)$ sau khi chuẩn hóa $L_2$.
3. **Contrastive Loss và Triplet Loss của mạng Siamese có giám sát (S20)**.
4. **SimCLR NT-Xent Loss (S22)** trên batch $N=2$ ($2N=4$ góc nhìn).
5. **Khoảng cách $L_2^2$ nhỏ nhất theo đối tượng (S29)**.

```python
import math


def l2_normalize(vec):
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else list(vec)


def sq_l2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


# 1. Spatial Pyramid Matching (Lazebnik et al., 2006; S3): L=2, K=3 visual words
def build_spm_histogram(keypoints, num_words=3, levels=2):
    # keypoints: list of (x, y, word_id) with x, y in [0, 1)
    # Weights for L=2: w_0 = 1/4, w_1 = 1/4, w_2 = 1/2
    weights = [1.0 / (2 ** levels)] + [1.0 / (2 ** (levels - l + 1)) for l in range(1, levels + 1)]
    total = max(1, len(keypoints))
    spm_vec = []
    for lvl, w in zip(range(levels + 1), weights):
        grid = 2 ** lvl
        cells = [[0.0] * num_words for _ in range(grid * grid)]
        for x, y, wid in keypoints:
            gx = min(grid - 1, int(x * grid))
            gy = min(grid - 1, int(y * grid))
            cells[gy * grid + gx][wid] += 1.0 / total
        for cell in cells:
            spm_vec.extend(w * val for val in cell)
    return l2_normalize(spm_vec)


img_a = [(0.15, 0.20, 0), (0.20, 0.25, 0), (0.80, 0.80, 1), (0.75, 0.20, 2)]
img_b = [(0.18, 0.22, 0), (0.82, 0.82, 1), (0.25, 0.75, 2), (0.85, 0.15, 0)]
spm_a = build_spm_histogram(img_a, num_words=3, levels=2)
spm_b = build_spm_histogram(img_b, num_words=3, levels=2)
print("SPM dim:", len(spm_a), "| cosine(A, B):", round(sum(x * y for x, y in zip(spm_a, spm_b)), 4))

# 2. L2-normalized embedding equivalence: ||u - v||^2 == 2 * (1 - u.v) (S9)
a = l2_normalize([3.0, 4.0, 0.0])
p = l2_normalize([2.8, 4.1, 0.2])
n = l2_normalize([-1.0, 2.0, 3.0])
dot_ap = sum(x * y for x, y in zip(a, p))
print("sq_l2(a,p):", round(sq_l2(a, p), 6), "| 2*(1-dot):", round(2.0 * (1.0 - dot_ap), 6))


# 3. Siamese Contrastive Loss (Y=0 similar, Y=1 dissimilar; S20) and Triplet Loss (S20)
def contrastive_loss(u, v, y_dissimilar, margin=1.0):
    d = math.sqrt(sq_l2(u, v))
    return (1 - y_dissimilar) * 0.5 * (d ** 2) + y_dissimilar * 0.5 * (max(0.0, margin - d) ** 2)


def triplet_loss(anchor, pos, neg, alpha=0.3):
    return max(sq_l2(anchor, pos) - sq_l2(anchor, neg) + alpha, 0.0)


print("Contrastive (pos, Y=0):", round(contrastive_loss(a, p, 0, margin=1.0), 4))
print("Contrastive (neg, Y=1):", round(contrastive_loss(a, n, 1, margin=1.5), 4))
print("Triplet loss (alpha=0.3):", round(triplet_loss(a, p, n, alpha=0.3), 4))
print("Triplet loss (alpha=1.5):", round(triplet_loss(a, p, n, alpha=1.5), 4))


# 4. SimCLR NT-Xent loss for N=2 (2N=4 views: (0,1) and (2,3) are positive pairs; S22)
def nt_xent_loss(zs, tau=0.5):
    zs = [l2_normalize(z) for z in zs]
    n2 = len(zs)

    def ell(i, j):
        sim_ij = sum(x * y for x, y in zip(zs[i], zs[j]))
        denom = sum(
            math.exp(sum(x * y for x, y in zip(zs[i], zs[k])) / tau)
            for k in range(n2) if k != i
        )
        return -math.log(math.exp(sim_ij / tau) / denom)

    total = 0.0
    for k in range(n2 // 2):
        total += ell(2 * k, 2 * k + 1) + ell(2 * k + 1, 2 * k)
    return total / n2


batch_z = [[1.0, 0.1], [0.9, 0.2], [-0.8, 0.5], [-0.7, 0.6]]
print("SimCLR NT-Xent loss:", round(nt_xent_loss(batch_z, tau=0.5), 4))

# 5. Object-level minimum pairwise squared L2 distance (S29)
iq = [[1.0, 0.0], [0.2, 0.9]]
idb = [[0.0, 1.0], [0.9, 0.1], [-0.5, -0.5]]
d_obj = min(sq_l2(xq, xd) for xq in iq for xd in idb)
print("Object-level D(Iq, Id):", round(d_obj, 4))
# SPM dim: 63 | cosine(A, B): 0.6301
# sq_l2(a,p): 0.003584 | 2*(1-dot): 0.003584
# Contrastive (pos, Y=0): 0.0018
# Contrastive (neg, Y=1): 0.0419
# Triplet loss (alpha=0.3): 0.0
# Triplet loss (alpha=1.5): 0.0381
# SimCLR NT-Xent loss: 0.0665
# Object-level D(Iq, Id): 0.02
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Mã hóa không học sâu và học sâu**; đặc trưng CNN và autoencoder (S3–S5).
> - **Truy xuất bằng bộ mã hóa kép**: huấn luyện để cực tiểu $D(f_Q, f_R)$, giữ cùng độ đo, chuẩn hóa trước FAISS (S6–S10).
> - **CLIP**: huấn luyện contrastive ảnh–văn bản, phân loại zero-shot, mở rộng sang vật thể 3D, phác thảo và phát hiện ảnh sao chép (S11–S19).
> - **Hàm mất mát contrastive và triplet**: viết công thức, tính một giá trị, giải thích lề và quy ước nhãn ($Y = 0$ giống, $Y = 1$ khác) (S20).
> - **Các họ tự giám sát**: có mẫu âm (SimCLR), giảm dư thừa (Barlow Twins, VICReg), tự chưng cất (BYOL, DINO, SimSiam) (S21–S27).
> - **Embedding mức vật thể** cho ảnh ghép (S28–S29).
> - Dễ nhầm: **projection head** bị bỏ đi sau huấn luyện; **không phải phương pháp contrastive nào cũng cần mẫu âm**.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Độ đo khoảng cách khi huấn luyện và khi truy vấn phải khớp nhau.** Một dual-encoder được huấn luyện theo khoảng cách cosine có thể xếp hạng kém nếu truy vấn bằng $L_2$ hoặc $L_1$ chưa chuẩn hóa—luôn giữ nhất quán độ đo và chuẩn hóa embedding trước khi lập chỉ mục FAISS (S7, S9).
- **Quy ước nhãn trong contrastive loss.** Trong công thức trên S20, $(1 - Y)\frac{1}{2}D_w^2 + Y\frac{1}{2}\max(0, m - D_w)^2$, **$Y = 0$ ký hiệu cặp giống nhau (positive)** còn **$Y = 1$ ký hiệu cặp khác nhau (negative)**—ngược với quy ước phân loại nhị phân nơi $1$ là dương tính.
- **Đầu chiếu (projection head) so với biểu diễn truy vấn.** Trong SimCLR (S22) và BYOL (S25), mất mát tương phản/tương đồng được áp dụng sau MLP chiếu $g(\cdot)$, và đầu chiếu này được **vứt bỏ sau khi huấn luyện**; đầu ra của backbone $h = f(x)$ (hoặc $y_\theta$) mới được dùng làm biểu diễn ảnh cho tác vụ sau.
- **Học tương phản không nhất thiết phải có cặp âm.** Trong khi SimCLR và CLIP dựa vào các cặp âm trong batch, Barlow Twins (S23) và VICReg (S24) chống sụp đổ bằng điều chuẩn tương quan chéo/phương sai–hiệp phương sai, còn BYOL (S25), DINO (S26) và SimSiam (S27) chống sụp đổ bằng kiến trúc bất đối xứng và **stop-gradient**.
- **Vector toàn ảnh có thể bỏ sót các đối tượng nhỏ bị cắt ghép.** Embedding toàn cục tóm tắt cả khung cảnh; với các bản sao một phần hoặc vùng ghép, việc trích xuất **embedding mức đối tượng** qua ROIAlign rồi lấy khoảng cách nhỏ nhất theo cặp đối tượng $D(I_q, I_d)$ (S29) nhạy hơn nhiều.

## Tóm tắt

- Mã hóa ảnh bao gồm **các phương pháp phi học sâu** (BoVW, Spatial Pyramid) và **các bộ mã hóa học sâu** (CNN, Autoencoder, Siamese network) (S3–S5).
- **Truy vấn dựa trên nội dung** dùng Query Encoder và Reference Encoder được huấn luyện để cực tiểu hóa $D(f_Q, f_R)$, giữ nhất quán độ đo giữa huấn luyện và tìm kiếm và chuẩn hóa đặc trưng trước khi lập chỉ mục **FAISS** (S6–S10).
- **CLIP** gióng hàng embedding ảnh và văn bản theo cơ chế tương phản cho phân loại zero-shot và truy vấn đa phương thức, đồng thời mở rộng sang **vật thể 3D** (qua kết xuất đa góc nhìn 2D), **phác thảo** (SBIR), và **phát hiện bản sao ảnh chỉnh sửa** (FAIR + **AugLy**) (S11–S19).
- **Mạng Siamese có giám sát** dùng **Contrastive loss** và **Triplet loss** thay cho binary cross-entropy để trực tiếp định hình khoảng cách trong không gian độ đo (S20).
- **Các phương pháp tự giám sát** học bộ mã hóa bất biến từ các góc nhìn tăng cường nhờ mẫu âm trong batch (**SimCLR**), giảm dư thừa (**Barlow Twins**, **VICReg**), hoặc tự chưng cất bất đối xứng kèm stop-gradient (**BYOL**, **DINO**, **SimSiam**), trong khi **OE-NET** cho phép truy vấn ảnh cắt ghép ở mức đối tượng (S21–S29).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **encoder / embedding** (bộ mã hóa / vectơ nhúng) | mạng biến một ảnh thành vectơ; chính vectơ đó |
| **autoencoder** | mạng được huấn luyện để tái tạo đầu vào qua một tầng giữa nhỏ |
| **dual encoder** (bộ mã hóa kép) | hai bộ mã hóa riêng cho truy vấn và cho dữ liệu, huấn luyện cùng nhau |
| **FAISS** | thư viện tìm kiếm tương tự nhanh trên hàng triệu vectơ |
| **CLIP** | mô hình ánh xạ ảnh và văn bản vào một không gian vectơ chung |
| **zero-shot classification** (phân loại zero-shot) | phân loại vào những lớp chưa từng huấn luyện, dùng mô tả văn bản của chúng |
| **Siamese network** (mạng Siamese) | hai bản sao của cùng một mạng, chung trọng số, so sánh hai đầu vào |
| **contrastive loss** | khoảng cách nhỏ cho cặp giống, ít nhất bằng lề cho cặp khác |
| **triplet loss** | mẫu neo gần mẫu dương hơn mẫu âm ít nhất một lề |
| **self-supervised learning** (học tự giám sát) | học từ chính dữ liệu (ví dụ hai góc nhìn tăng cường), không cần nhãn |
| **collapse** (sụp đổ) | lỗi khi mọi đầu vào nhận cùng một vectơ |
| **projection head** | một mạng nhỏ chỉ dùng khi huấn luyện rồi bỏ đi |

## Câu hỏi ôn tập

1. Đối chiếu mã hóa CNN dựa trên phân loại (S4) với Autoencoder (S5): mỗi mô hình cần dạng giám sát nào và lấy vector đặc trưng từ tầng nào?
2. Vì sao Slide 7 cảnh báo phải giữ độ đo khoảng cách nhất quán giữa huấn luyện và truy vấn, và vì sao Slide 9 khuyên chuẩn hóa đặc trưng trước khi tìm kiếm bằng FAISS?
3. Giải thích ba phần trong sơ đồ CLIP (S11): tiền huấn luyện tương phản, tạo bộ phân loại từ văn bản nhãn, và dự đoán zero-shot.
4. Đặc trưng CLIP được áp dụng cho truy vấn vật thể 3D như thế nào (S13–S14), và có những cách nào để thu hẹp khoảng cách miền trong Sketch-based Image Retrieval (S15–S16)?
5. Viết công thức Contrastive loss và Triplet loss ở Slide 20. Điều gì xảy ra với gradient khi một cặp âm vượt quá biên $m$, hoặc một bộ ba thỏa $d(A, P)^2 + \alpha < d(A, N)^2$?
6. Trong SimCLR (S22), vai trò của $f(\cdot)$ và $g(\cdot)$ là gì, và vì sao $g(\cdot)$ bị loại bỏ sau huấn luyện?
7. Barlow Twins (S23) và VICReg (S24) tránh sụp đổ biểu diễn mà không cần cặp âm bằng cách nào?
8. So sánh cách BYOL (S25), DINO (S26) và SimSiam (S27) ngăn sụp đổ biểu diễn khi không dùng cặp âm.
9. `OE-NET` (S29) tính khoảng cách giữa ảnh truy vấn và ảnh cơ sở dữ liệu như thế nào trong bài toán truy vấn ảnh cắt ghép?

> [!question]- Đáp án ngắn
> 1. CNN phân loại dùng ảnh có nhãn lớp và lấy đặc trưng ở tầng trải phẳng/FC trước SoftMax; Autoencoder học tái tạo không cần nhãn và lấy vector tại tầng thắt cổ chai (bottleneck).
> 2. Độ đo lệch nhau làm sai lệch thứ hạng láng giềng gần nhất so với hình học đã tối ưu khi huấn luyện. Chuẩn hóa $L_2$ đưa vector lên mặt cầu đơn vị để bình phương khoảng cách Euclid $\|x - y\|_2^2 = 2(1 - x^\top y)$ khớp hoàn toàn với xếp hạng cosine.
> 3. (1) Huấn luyện bộ mã hóa ảnh và văn bản trên $N$ cặp để cực đại hóa các cặp đúng trên đường chéo $I_i \cdot T_i$ và cực tiểu hóa các cặp ngoài đường chéo; (2) mã hóa các mẫu câu nhãn `"A photo of a {object}."`; (3) phân loại ảnh bằng cách chọn mẫu câu có tích vô hướng lớn nhất.
> 4. Kết xuất mô hình 3D thành tập hoặc vòng góc nhìn 2D rồi đưa qua CLIP Image Encoder (có thể thêm Visual Encoder huấn luyện thêm). Với SBIR: dịch Sketch-to-Image, dịch Image-to-Sketch, hoặc dùng hai bộ mã hóa Sketch và Image riêng gióng hàng trong không gian chung/phân loại.
> 5. Contrastive: $(1-Y)\frac{1}{2}D_w^2 + Y\frac{1}{2}\max(0, m - D_w)^2$; Triplet: $\max(\|f(A)-f(P)\|^2 - \|f(A)-f(N)\|^2 + \alpha, 0)$. Khi $D_w \ge m$ (với $Y=1$) hoặc $\|f(A)-f(P)\|^2 + \alpha \le \|f(A)-f(N)\|^2$, mất mát bị kẹp về $0$ và sinh gradient bằng $0$.
> 6. $f(\cdot)$ là bộ mã hóa chính tạo biểu diễn $h$; $g(\cdot)$ là MLP chiếu tạo $z$ để tính mất mát NT-Xent. Bỏ $g(\cdot)$ giúp giữ lại nhiều thông tin hơn trong $h$ mà $g(\cdot)$ có thể đã lược bỏ để đáp ứng tính bất biến theo phép tăng cường.
> 7. Barlow Twins kéo ma trận tương quan chéo về ma trận đơn vị (đường chéo $\to 1$, ngoài đường chéo $\to 0$). VICReg phạt trực tiếp phương sai thấp theo từng chiều (hinge khi độ lệch chuẩn $< 1$) và hiệp phương sai khác $0$ ngoài đường chéo cùng với MSE giữa hai góc nhìn.
> 8. Cả ba đều dùng nhánh bất đối xứng và **stop-gradient**: BYOL thêm predictor online và nhánh target cập nhật EMA (cùng BatchNorm ở MLP); DINO dùng student–teacher EMA kèm định tâm và làm sắc đầu ra; SimSiam dùng chung một encoder, thêm predictor MLP và stop-gradient mà không cần cặp âm lẫn EMA.
> 9. Nó trích xuất các embedding đối tượng theo từng khung bao qua ROIAlign và tính $D(I_q, I_d) = \min_{i,j}\|x_i^q - x_j^d\|_2^2$.

## Tài liệu tham khảo

- Slide bài giảng: `Image Encoding (local teaching source)` (slide 1–29), Information Retrieval Nhập môn Truy vấn thông tin (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S11, ghép theo tên tệp slide; riêng tư).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản 2, 2022 (`https://szeliski.org/Book/`, trích dẫn ở S2).
- Svetlana Lazebnik, Cordelia Schmid và Jean Ponce, "Beyond Bags of Features: Spatial Pyramid Matching for Recognizing Natural Scene Categories", *CVPR* 2006 (trích dẫn ở S3).
- Jeff Johnson, Matthijs Douze và Hervé Jégou, "Billion-scale similarity search with GPUs", *IEEE Transactions on Big Data*, 2019 (FAISS, trích dẫn ở S9).
- Alec Radford et al., "Learning Transferable Visual Models From Natural Language Supervision" (CLIP, trích dẫn ở S11).
- Ting Chen et al., "A Simple Framework for Contrastive Learning of Visual Representations" (SimCLR), *ICML* 2020 (trích dẫn ở S22).
- Jure Zbontar et al., "Barlow Twins: Self-Supervised Learning via Redundancy Reduction", *ICML* 2021 (trích dẫn ở S23).
- Adrien Bardes, Jean Ponce và Yann LeCun, "VICReg: Variance-Invariance-Covariance Regularization for Self-Supervised Learning", *ICLR* 2022 (trích dẫn ở S24).
- Jean-Bastien Grill et al., "Bootstrap Your Own Latent: A New Approach to Self-Supervised Learning" (BYOL), *NeurIPS* 2020 (trích dẫn ở S25).
- Mathilde Caron et al., "Emerging Properties in Self-Supervised Vision Transformers" (DINO), *ICCV* 2021 (trích dẫn ở S26).
- Xinlei Chen và Kaiming He, "Exploring Simple Siamese Representation Learning" (SimSiam), *CVPR* 2021 (trích dẫn ở S27).
- Bor-Chun Chen et al., "Efficient Object Embedding for Spliced Image Retrieval", *CVPR* 2021 (trích dẫn ở S29).

Bài trước: [[vi/Library/information-retrieval/landmark-retrieval|Bài 5.2]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
