---
title: Bài 3.2 — Túi đặc trưng thị giác (Bag of Visual Features)
note_id: information-retrieval-bag-of-visual-features
lang: vi
type: article
order: 32
sources:
  - w3-Bag of Features (local teaching source) (slides 1–38)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: d77f4286bdab
tags:
  - information-retrieval
  - ir
  - image-retrieval
  - bag-of-features
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w3-Bag of Features (local teaching source)` (slide 1–38; được biên soạn và điều chỉnh từ Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản 2, 2022, và Fei-Fei Li, *Computer Vision: Foundations and Applications*, Đại học Stanford, **S2**). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, tính toán minh họa và code được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/information-retrieval/local-features|Bài 3.1]]: điểm đặc trưng cục bộ (local keypoints) và vector mô tả đặc trưng (feature descriptors, như SIFT, SURF).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

[[vi/Library/information-retrieval/local-features|Bài 3.1]] đã biến mỗi ảnh thành hàng trăm bộ mô tả SIFT. So từng bộ mô tả của ảnh truy vấn với từng bộ mô tả của một triệu ảnh trong cơ sở dữ liệu là quá chậm. Bài này mượn công cụ truy xuất văn bản của [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]]: gom các bộ mô tả giống nhau thành **từ thị giác (visual word)** bằng $k$-means, mô tả mỗi ảnh bằng một **histogram** các từ thị giác (một "túi đặc trưng"), đánh trọng số các từ bằng **TF-IDF**, và tìm ứng viên bằng **tệp chỉ mục ngược (inverted file)**. Sau đó là hai cải tiến: **cây từ vựng (vocabulary tree)** làm cho một bộ từ vựng khổng lồ vẫn nhanh, và **so khớp kim tự tháp không gian (spatial pyramid matching)** đưa lại một phần thông tin bố cục mà cái túi đã bỏ đi.

Trong kế hoạch giảng dạy của đề cương (§5), Buổi S06 ("Bag of visual features", suy ra theo tên tệp slide `w3-Bag of Features (local teaching source)`) nối tiếp trực tiếp phần đặc trưng cục bộ ở [[vi/Library/information-retrieval/local-features|Bài 3.1]] để trả lời câu hỏi: **làm sao biến hàng nghìn vector mô tả cục bộ của mỗi ảnh thành một biểu diễn gọn nhẹ có thể mở rộng cho các bộ sưu tập ảnh lớn?**

Bài giảng đi từ kiến trúc truy vấn ảnh dựa trên nội dung (CBIR) và quy trình bốn bước của Bag of Features (BoF), qua trọng số TF-IDF và tệp đảo (inverted file) để truy vấn nhanh trên biểu diễn thưa, đến cấu trúc phân cấp **Vocabulary Tree** (Nistér et al., 2006) cho từ điển lớn, và cuối cùng là **Spatial Pyramid Matching** (Lazebnik et al., 2006) để khôi phục bố cục không gian.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phân biệt nhận dạng ảnh (image recognition) với truy vấn ảnh dựa trên nội dung (CBIR) và giải thích quy trình shortlist + re-ranking;
- mô tả bốn bước của Bag of Features (BoF / BoVW): trích xuất đặc trưng cục bộ, học từ điển thị giác bằng $k$-means, lượng tử hóa vector (vector quantization), và lập histogram từ thị giác;
- tính trọng số TF-IDF cho các từ thị giác và giải thích cách inverted file khai thác tính thưa của histogram để truy vấn ứng viên mà không cần quét toàn bộ cơ sở dữ liệu;
- giải thích cách Vocabulary Tree ($k$-means phân cấp) giải quyết vấn đề kích thước từ điển và chi phí lượng tử hóa, bao gồm gán trọng số node theo entropy/IDF, tính điểm theo chuẩn $L_1$, và inverted file nhúng;
- giải thích vì sao BoF chuẩn bỏ qua bố cục không gian và cách Spatial Pyramid Matching kết hợp histogram lưới đa phân giải với trọng số pyramid match kernel.

**Lộ trình.**

1. Từ nhận dạng tới truy xuất ảnh dựa trên nội dung (CBIR): danh sách ứng viên, rồi xếp hạng lại (§1).
2. Bag of Features qua bốn bước: trích xuất, học bộ từ vựng, lượng tử hóa, đếm (§2).
3. Trọng số TF-IDF và tệp chỉ mục ngược cho ảnh (§3).
4. Kích thước bộ từ vựng và cây từ vựng (§4).
5. So khớp kim tự tháp không gian (§5).
6. Code Python cho tìm kiếm bằng túi từ thị giác (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] (TF-IDF, chỉ mục ngược, cosine) và [[vi/Library/information-retrieval/local-features|Bài 3.1]] (bộ mô tả SIFT). Sẽ dễ hơn nếu bạn biết $k$-means: lặp lại việc gán mỗi điểm vào tâm gần nhất và dời mỗi tâm về trung bình các điểm của nó.

## 1. Nhận dạng ảnh, truy vấn ảnh và kiến trúc CBIR

### 1.1 Từ nhận dạng ảnh đến truy vấn ảnh

(S3–S5)

- **Nhận dạng ảnh (image recognition)** (S3) gán nhãn ngữ nghĩa hoặc danh tính cho ảnh — ví dụ trên slide gồm nhận dạng khuôn mặt, phát hiện người đi bộ, và phân loại phân cấp chi tiết (như *mammal $\to$ placental $\to$ carnivore $\to$ canine $\to$ dog $\to$ working dog $\to$ husky*, hoặc *vehicle $\to$ craft $\to$ watercraft $\to$ sailing vessel $\to$ sailboat $\to$ trimaran*).
- **Truy vấn ảnh (image retrieval)** (S4) nhận một ảnh truy vấn (ví dụ: máy bay hoặc ngựa) và xếp hạng các ảnh trong cơ sở dữ liệu theo độ tương đồng thị giác; precision tự nhiên giảm dần khi trả về nhiều kết quả hơn (slide minh họa các nhóm kết quả có precision giảm từ 90.00% xuống 44.44% với ảnh máy bay và từ 94.44% xuống 36.11% với ảnh ngựa).
- **Quy trình hệ thống truy vấn ảnh** (S5): **Query image** được đối chiếu với **Database** để tạo ra một **Shortlist** (ví dụ: 100 ảnh ứng viên), sau đó qua bước **Re-ranking** để đẩy những ảnh khớp thật sự lên các vị trí đầu.

### 1.2 Truy vấn ảnh dựa trên nội dung (CBIR)

(S6–S7)

Tìm kiếm một ảnh bằng cách so sánh tuyến tính các đặc trưng cục bộ thô trên một tập dữ liệu khổng lồ chẳng khác nào mò kim đáy bể (S6) — quá chậm cho tìm kiếm tương tác. **Visual search**, hay **Content-Based Image Retrieval (CBIR)**, thay việc quét vét cạn bằng một kiến trúc đánh chỉ mục (S7):

```mermaid
flowchart LR
    Q["Query image"] --> QI["Query Index"]
    DB["Image database"] --> IF["Index File"]
    QI --> CMP["Comparison"]
    IF --> CMP
    CMP --> RES["Result"]
```

- Ngoại tuyến (offline), **Image database** được chuyển đổi thành một **Index File** (S7).
- Trực tuyến (online), **Query image** được chuyển thành **Query Index** và đối chiếu với Index File ở bước **Comparison** để sinh ra **Result** đã xếp hạng (S7).

## 2. Bag of Features (BoF / BoVW)

### 2.1 Ý tưởng cốt lõi và từ thị giác (visual word)

(S8–S11)

**Bag of Features (BoF)**, còn gọi là **Bag of Visual Words (BoVW)**, biểu diễn một ảnh như một **tập hợp không có thứ tự các mảnh ảnh cục bộ (unordered image patches)** (S9) — tương tự như cách biểu diễn văn bản bằng túi từ (bag of words).

- **Visual words không phải các mảnh cắt ngẫu nhiên** (S10): chúng được trích xuất từ các cấu trúc cục bộ có ý nghĩa (slide minh họa các mảnh tương ứng với *face, flowers, building*).
- **Ý tưởng hai pha** (S8, S11):
  1. Lấy một tập ảnh, trích xuất đặc trưng cục bộ rồi gom cụm để xây dựng một **"dictionary"** hoặc **"visual vocabulary"** (từ điển thị giác) — danh sách các đặc trưng phổ biến đại diện.
  2. Với một ảnh mới, trích xuất các đặc trưng cục bộ, tìm **visual word gần nhất** trong từ điển cho mỗi đặc trưng, rồi tóm tắt ảnh bằng một **BoW histogram** đếm tần suất từng từ thị giác.

### 2.2 Bốn bước của Bag of Features

(S12–S15)

1. **Trích xuất đặc trưng (Feature extraction)** (S12): trích xuất đặc trưng cục bộ từ ảnh bằng các bộ phát hiện và mô tả như **SIFT**, **SURF**, v.v. (Xem lại [[vi/Library/information-retrieval/local-features|Bài 3.1]].)
2. **Học từ điển thị giác (Learn visual vocabulary)** (S13): gom cụm các vector mô tả cục bộ trên tập ảnh huấn luyện bằng thuật toán **$k$-means**. $k$ tâm cụm thu được tạo thành **visual vocabulary**.
3. **Lượng tử hóa đặc trưng theo từ điển (Quantize features using the visual vocabulary)** (S14): một bộ **vector quantizer** nhận từng vector mô tả đặc trưng và ánh xạ nó về chỉ số của **codevector** gần nhất trong **codebook**:
   - **Codebook** = visual vocabulary
   - **Codevector** = visual word
4. **Biểu diễn ảnh bằng tần suất của các visual word** (S15): đếm số lần xuất hiện của mỗi visual word trong ảnh để tạo histogram tần suất có độ dài cố định (ví dụ: ảnh khuôn mặt có giá trị cao ở các cột mắt/da, ảnh xe đạp cao ở cột bánh xe/khung xe, ảnh đàn violin cao ở cột gỗ/thân đàn).

> [!note] Bổ sung — lượng tử hóa vector dưới góc nhìn phân hoạch Voronoi
> Cho một codebook $\mathcal{C} = \{c_1, c_2, \dots, c_K\} \subset \mathbb{R}^D$ học được từ $k$-means, việc lượng tử hóa một vector mô tả cục bộ $x \in \mathbb{R}^D$ sẽ gán nó vào chỉ số từ
> $$
> q(x) = \arg\min_{j \in \{1, \dots, K\}} \|x - c_j\|_2.
> $$
> Về mặt hình học, mỗi visual word $c_j$ sở hữu một **ô Voronoi (Voronoi cell)** trong $\mathbb{R}^D$, và mọi vector mô tả rơi vào ô đó sẽ tăng thêm 1 cho cột thứ $j$ trong BoVW histogram $K$ chiều của ảnh. Vì histogram bỏ qua tọa độ không gian của mảnh ảnh, mọi ảnh — bất kể độ phân giải hay số lượng điểm đặc trưng — đều được đưa về các vector có cùng số chiều $K$.

> [!question]- Tự kiểm tra — Bag of Features
> - Nêu bốn bước của Bag of Features. *Trích đặc trưng cục bộ (ví dụ SIFT); học bộ từ vựng thị giác bằng $k$-means; gán mỗi bộ mô tả vào từ thị giác gần nhất (lượng tử hóa vectơ); đếm các từ thành histogram (S12–S15).*
> - Cái gì đóng vai "từ" và cái gì đóng vai "tài liệu"? *Một tâm cụm trong không gian bộ mô tả là một từ; một ảnh là một tài liệu (S8–S11).*

## 3. Trọng số TF-IDF và tệp đảo (inverted file)

### 3.1 Đánh trọng số TF-IDF

(S16)

Thay vì so sánh khoảng cách histogram thô, mỗi visual word $j$ được nhân thêm trọng số **inverse document frequency (IDF)** để giảm trọng số của những từ xuất hiện tràn lan ít thông tin và tăng trọng số cho những từ hiếm, có tính phân biệt cao (S16):

- **Term frequency (TF)** của từ $j$ trong ảnh $I$:

$$
\mathrm{TF}(j, I) = \frac{\text{number of occurrences of } j \text{ in image } I}{\text{number of words in image } I}
$$

- **Inverse document frequency (IDF)** của từ $j$:

$$
\mathrm{IDF}(j) = 1 + \log \frac{\text{number of documents}}{\text{number of documents in which } j \text{ appears}}
$$

- **Giá trị TF-IDF** của cột (bin) $j$ trong ảnh $I$:

$$
\mathrm{TFIDF}(j, I) = \mathrm{TF}(j, I) \cdot \mathrm{IDF}(j)
$$

### 3.2 Tệp đảo (Inverted file / Inverted index)

(S17–S21)

- **Vì sao tính thưa đòi hỏi inverted file** (S17): mỗi ảnh thường có khoảng **1,000** đặc trưng cục bộ, trong khi từ điển thị giác có khoảng **100,000** visual words. Do đó, histogram của mỗi ảnh **cực kỳ thưa** (hầu hết là số 0).
- Một **inverted file** (chỉ mục đảo) là ánh xạ **từ các visual word sang các ảnh (tài liệu) trong cơ sở dữ liệu chứa chúng** (S17–S18). Khi truy vấn, hệ thống chỉ cần xét các ảnh cơ sở dữ liệu có bin khác 0 trùng với ảnh truy vấn, tránh phải quét toàn bộ bộ sưu tập (S17).
- **Liên hệ với MapReduce trên văn bản** (S18):
  - *Map* phát ra các cặp `(word, (doc_id, count))` từ từng tài liệu (`Doc 1: one fish, two fish`; `Doc 2: red fish, blue fish`; `Doc 3: cat in the hat`).
  - *Shuffle and Sort / Reduce* gom danh sách đăng (posting list) theo từng từ (`fish -> (1, 2), (2, 2)`, `blue -> (2, 1)`, v.v.).
  - Một truy vấn (`two`, `red`, `blue`, `fish`) tra danh sách đăng của các từ đó, **gộp (merge)** ứng viên (`Doc 1, Doc 2`), và **xếp hạng lại (re-ranking)** (`Doc 2, Doc 1`, vì `Doc 2` khớp 3 từ truy vấn).
- **Quy trình truy vấn CBIR với inverted file** (S19): một đặc trưng truy vấn $q$ qua bước **near-cluster search** trên các ô Voronoi ($c_k, c_2, \dots$) để chọn các danh sách đăng tương ứng $L_2, \dots, L_k$ trong **Inverted File**, gom thành **Shortlist** kích thước $T$, rồi **re-ranking** để trả về **Top $R$ phần tử theo khoảng cách ước lượng**.
- **Ví dụ đánh chỉ mục và tra cứu ảnh** (S20–S21):
  - Ảnh #1 (cầu) chứa các visual word $w_{23}, w_7, w_7$; Ảnh #2 (cầu) chứa $w_{62}, w_7, w_{91}$; Ảnh #3 (Nhà hát Opera Sydney) chứa $w_{76}, w_8, w_1$. Inverted file lưu `1 -> [3]`, `7 -> [1, 2]`, `8 -> [3]`, `91 -> [2]` (S20).
  - Một ảnh truy vấn mới chụp cây cầu trích xuất được $w_7$, tra dòng `7` trong bảng đảo và lập tức thu được các ảnh ứng viên `1, 2` mà bỏ qua Ảnh #3 (S21).

> [!example] Bổ sung — tính TF-IDF trên cơ sở dữ liệu ở slide 20
> Giả sử cơ sở dữ liệu có $N = 3$ ảnh với $n_1 = 3$, $n_2 = 3$, $n_3 = 3$ visual words như trên slide 20:
> - Từ $w_7$ xuất hiện trong 2 ảnh (Ảnh #1 hai lần, Ảnh #2 một lần): $\mathrm{IDF}(w_7) = 1 + \ln(3/2) \approx 1.405$.
> - Từ $w_{91}$ chỉ xuất hiện trong 1 ảnh (Ảnh #2 một lần): $\mathrm{IDF}(w_{91}) = 1 + \ln(3/1) \approx 2.099$.
> - Trong Ảnh #1, $\mathrm{TF}(w_7, I_1) = 2/3$, nên $\mathrm{TFIDF}(w_7, I_1) = \frac{2}{3} \cdot 1.405 \approx 0.937$.
> - Khi truy vấn bằng $w_7$, inverted file chỉ đọc dòng `7` (`[1, 2]`), hoàn toàn không chạm tới Ảnh #3.

### 3.3 Tìm kiếm ảnh quy mô lớn

(S22–S24)

- **Xây dựng cơ sở dữ liệu quy mô lớn** (S22):
  1. Trích xuất đặc trưng cục bộ từ toàn bộ ảnh trong cơ sở dữ liệu.
  2. Học từ điển thị giác bằng $k$-means ($k$ điển hình: $100{,}000$).
  3. Tính trọng số TF-IDF cho mỗi visual word.
  4. Tạo một inverted file ánh xạ từ visual word sang ảnh.
- **Đánh đổi (Pros & Cons)** (S23):
  - *Nhược điểm*: hiệu năng suy giảm khi cơ sở dữ liệu phình rất lớn.
  - *Ưu điểm*: hoạt động rất tốt cho các vật thể phẳng, giàu kết cấu như **bìa đĩa CD (CD covers)** và **áp phích phim (movie posters)**; có thể đạt tốc độ thời gian thực (cơ sở dữ liệu **40,000 bìa CD** trong Nistér et al., 2006).
- **Ví dụ truy vấn BoF** (S24): truy vấn một ảnh chụp ba cột đền La Mã trả về các ảnh khớp đúng cụm cột đó dưới nhiều góc chụp, điều kiện ánh sáng, phần cắt khung hình và nền trời khác nhau.

> [!question]- Tự kiểm tra — TF-IDF và tệp chỉ mục ngược
> - Vì sao giảm trọng số một từ thị giác xuất hiện trong gần như mọi ảnh? *Nó không giúp phân biệt các ảnh, giống như từ "the" trong văn bản; IDF $= 1 + \log(N/df)$ của nó nhỏ (S16).*
> - Vì sao tệp chỉ mục ngược nhanh với histogram ảnh? *Mỗi histogram có rất ít bin khác 0 (khoảng 1.000 trên 100.000), nên chỉ những ảnh có chung từ với truy vấn mới được duyệt (S17–S21).*

## 4. Vấn đề của từ điển thị giác và Vocabulary Tree

### 4.1 Chọn kích thước từ điển và k-means phân cấp

(S25–S28)

Việc chọn kích thước từ điển thị giác $K$ luôn có sự đánh đổi (S25):

- **Quá nhỏ**: các visual word không đủ đại diện cho mọi mảnh ảnh (các mẫu hình khác nhau bị gộp chung vào một cụm).
- **Quá lớn**: gây **nhiễu lượng tử hóa (quantization artifacts)** (các mảnh gần giống nhau bị tách sang các tâm cụm lân cận) và **quá khớp (overfitting)**, đồng thời tốn chi phí tính toán khi tìm tâm cụm gần nhất trong $K \sim 10^5$–$10^6$ từ.

Để đạt **hiệu quả tính toán**, Nistér et al. (2006) đề xuất **Vocabulary Trees** xây dựng bằng **$k$-means phân cấp (hierarchical $k$-means clustering)** (S25):

1. Bắt đầu với toàn bộ các vector mô tả rút ra từ tập ảnh cơ sở dữ liệu trong không gian đặc trưng (S26).
2. Tại gốc (tầng 0), chạy $k$-means với hệ số phân nhánh nhỏ (minh họa với $k = 3$) để chia không gian thành 3 vùng Voronoi (S27).
3. Chạy $k$-means ($k = 3$) đệ quy bên trong từng vùng để tách thành các vùng con ở tầng 2 (tạo ra $3 \times 3 = 9$ node, S28), lặp lại đến độ sâu $L$.

### 4.2 Chèn ảnh, truy vấn, tính điểm node và inverted file nhúng

(S29–S34)

- **Chèn ảnh và lượng tử hóa trực tuyến** (S29–S30): khi vocabulary tree đã sẵn sàng, để thêm một ảnh mới — hoặc lượng tử hóa ảnh truy vấn — ta tính các vector mô tả của ảnh rồi **thả từng vector từ gốc cây đi xuống** bằng cách chọn tâm cụm con gần nhất ở mỗi tầng, tạo thành một đường đi xuống tới node lá.
- **Các sơ đồ gán trọng số node** (S31): mỗi node $i$ trên cây được gán trọng số $w_i$:
  - *Trọng số hằng số (Constant weighting scheme)*: $w_i = k$.
  - *Trọng số entropy (IDF)*:

$$
w_i = \log\left(\frac{N}{N_i}\right)
$$

  trong đó $N$ là tổng số ảnh trong cơ sở dữ liệu và $N_i$ là số ảnh có ít nhất một vector mô tả đi qua node $i$. Trên slide 31 ($N = 4$), một node trong có $N_i = 2$ ảnh đi qua nhận $w = \log(2)$, còn một node lá đặc hiệu chỉ có $N_i = 1$ ảnh nhận $w = \log(4)$.
- **Vector có trọng số và tính điểm chuẩn $L_1$** (S32):
  - Thành phần vector truy vấn $q_i = m_i w_i$ và vector cơ sở dữ liệu $d_i = n_i w_i$, với $m_i$ (tương ứng $n_i$) là số vector mô tả của ảnh truy vấn (tương ứng ảnh cơ sở dữ liệu) có đường đi qua node $i$. (Ví dụ trên slide 32: với $n_i = 2$, hai node được tô màu đóng góp $S = 2\log(2)$ và $S = 2\log(4)$.)
  - Mỗi ảnh cơ sở dữ liệu được tính điểm mức liên quan dựa trên **hiệu chuẩn hóa $L_1$** giữa vector truy vấn $q$ và vector cơ sở dữ liệu $d$:

$$
s(q, d) = \left\| \frac{q}{\|q\|} - \frac{d}{\|d\|} \right\|
$$

  Ảnh thắng cuộc là ảnh trong cơ sở dữ liệu chia sẻ nhiều thông tin có trọng số chung nhất với ảnh đầu vào (S32, S34).
- **Inverted file nhúng trong vocabulary tree** (S33):
  - Inverted file của một **node trong (inner node)** là phép ghép nối (concatenation) các inverted file của các node con của nó (vì vậy có thể lưu trực tiếp ở các node lá hoặc gộp khi duyệt).
  - Inverted file tại mỗi node lưu **mã ID của ảnh** mà node đó xuất hiện cùng **term frequency** $t_i = \frac{n_{id}}{n_d}$, trong đó $n_{id}$ là số lần visual word $i$ xuất hiện trong tài liệu $d$ và $n_d$ là tổng số visual word trong tài liệu $d$ (S33).

> [!note] Bổ sung — tăng tốc lượng tử hóa và cách hiểu điểm $L_1$
> - **Chi phí lượng tử hóa**: Một codebook phẳng gồm $K = k^L$ từ (ví dụ $k = 10, L = 6 \implies K = 1{,}000{,}000$ visual words) đòi hỏi $k^L = 10^6$ phép so sánh khoảng cách cho mỗi vector mô tả. Một vocabulary tree có hệ số phân nhánh $k$ và độ sâu $L$ chỉ cần $k \cdot L = 60$ phép so sánh cho mỗi vector mô tả — nhanh hơn bốn bậc độ lớn.
> - **Cách hiểu $s(q, d)$**: Vì $s(q, d) = \|\hat{q} - \hat{d}\|_1$ với $\hat{q} = q/\|q\|_1$ và $\hat{d} = d/\|d\|_1$ đo *khoảng cách*, giá trị $s(q, d)$ **càng nhỏ** thì độ tương đồng **càng cao**. Do $\sum_i \hat{q}_i = \sum_i \hat{d}_i = 1$ với các vector không âm, ta có $\|\hat{q} - \hat{d}\|_1 = 2 - 2\sum_i \min(\hat{q}_i, \hat{d}_i)$, nên cực tiểu hóa hiệu $L_1$ tương đương với cực đại hóa phần giao histogram $\sum_i \min(\hat{q}_i, \hat{d}_i)$ trên các node chung — nhờ vậy việc tích lũy điểm chỉ cần duyệt các mục trùng khớp trong inverted file.

> [!question]- Tự kiểm tra — cây từ vựng
> Một cây có hệ số phân nhánh $k = 10$ và độ sâu $L = 6$ có $10^6$ lá (từ thị giác). Lượng tử hóa một bộ mô tả cần bao nhiêu phép tính khoảng cách? *Khoảng $k \cdot L = 60$, thay vì $10^6$ với bộ từ vựng phẳng (S25–S28).* Bộ từ vựng quá lớn thì sao? *Các mảnh gần như giống hệt nhau rơi vào các từ khác nhau (lỗi lượng tử hóa) và mô hình bị quá khớp (S25).*

## 5. Spatial Pyramid Matching

### 5.1 Hạn chế của Bag of Features

(S35)

Vì BoF biểu diễn ảnh như một túi từ thị giác không thứ tự, nó **hoàn toàn bỏ qua bố cục không gian (spatial layout)** của các đặc trưng và không thể tận dụng tính đều đặn trong cấu trúc cảnh hay cách sắp xếp các bộ phận của vật thể (S35) — ví dụ như bầu trời ở trên, mặt đất ở dưới, hoặc mắt nằm phía trên miệng.

### 5.2 Biểu diễn Spatial Pyramid và Spatial Pyramid Matching (Lazebnik et al., 2006)

(S36–S38)

- **Spatial Pyramid Representation** (S36): xây dựng một **biểu diễn phi thứ tự cục bộ (locally orderless representation) ở nhiều mức độ phân giải không gian** bằng cách chia ảnh thành các lưới mịn dần và lập một BoW histogram trong mỗi ô lưới:
  - **Level 0**: $1 \times 1 = 1$ ô (toàn ảnh)
  - **Level 1**: $2 \times 2 = 4$ ô
  - **Level 2**: $4 \times 4 = 16$ ô
- **Spatial Pyramid Matching** (Lazebnik et al., 2006, **S37**): kết hợp các mức không gian bằng **pyramid match kernel**. Với kim tự tháp 3 tầng ($L = 2$) gồm các mức $0, 1, 2$, các mức khớp không gian mịn hơn được gán trọng số cao hơn:
  - Level 0 ($1 \times 1$): trọng số $\times \frac{1}{4}$
  - Level 1 ($2 \times 2$): trọng số $\times \frac{1}{4}$
  - Level 2 ($4 \times 4$): trọng số $\times \frac{1}{2}$
  (Slide 37 minh họa 3 loại visual word trên cả 3 lưới, kèm bảng đếm `5, 3` ở hàng trên và `2, 1` ở hàng dưới cho lưới $2 \times 2$ mức 1 của loại visual word thứ nhất.)
- **Số chiều của biểu diễn** (S38): trên một bản đồ đặc trưng $8 \times 8$ với $M = 3$ visual words (kênh đặc trưng), gộp qua ba tầng kim tự tháp cho ra:
  - Level 0: $3 \times 1 = 3$
  - Level 1: $3 \times 4 = 12$
  - Level 2: $3 \times 16 = 48$
  - Tổng số ô: $1 + 4 + 16 = 21$, tạo thành vector đặc trưng có kích thước $3 \times 21 = 63$.

> [!note] Bổ sung — công thức Pyramid Match Kernel
> Trong Lazebnik et al. (2006), gọi $H_\ell^X$ và $H_\ell^Y$ là các vector ghép histogram từ thị giác của ảnh $X$ và $Y$ ở tầng lưới $\ell \in \{0, \dots, L\}$, và $\mathcal{I}(H_\ell^X, H_\ell^Y) = \sum_{i} \min(H_\ell^X[i], H_\ell^Y[i])$ là phép giao histogram (histogram intersection). Vì những cặp khớp xuất hiện ở tầng mịn $\ell$ cũng đã được đếm ở các tầng thô hơn $\le \ell - 1$, việc gán trọng số $\frac{1}{2^{L-\ell}}$ cho phần khớp *mới* ở tầng $\ell$ dẫn đến spatial pyramid kernel:
> $$
> \kappa^L(X, Y) = \frac{1}{2^L} \mathcal{I}(H_0^X, H_0^Y) + \sum_{\ell=1}^{L} \frac{1}{2^{L - \ell + 1}} \mathcal{I}(H_\ell^X, H_\ell^Y).
> $$
> Thay $L = 2$ ta thu được bộ trọng số $\frac{1}{4}, \frac{1}{4}, \frac{1}{2}$ lần lượt cho các tầng $0, 1, 2$ — khớp hoàn toàn với slide 37. Với codebook kích thước $M$ và $L$ tầng kim tự tháp, tổng số chiều của vector đặc trưng là $M \sum_{\ell=0}^L 4^\ell = M \frac{4^{L+1} - 1}{3}$.

> [!question]- Tự kiểm tra — kim tự tháp không gian
> Túi đặc trưng thông thường đánh mất thông tin gì, và kim tự tháp không gian lấy lại một phần như thế nào? *Vị trí của các đặc trưng; kim tự tháp còn đếm từ trong các lưới 1 × 1, 2 × 2 và 4 × 4 (21 ô) và cho các mức mịn hơn trọng số lớn hơn (1/4, 1/4, 1/2) (S35–S38).*

## 6. Bổ sung — Bag of Visual Features và truy vấn bằng inverted file trong Python

Đoạn Python tự chứa dưới đây cài đặt bước học codebook bằng $k$-means trên các vector mô tả 2D tổng hợp, lượng tử hóa vector, dựng histogram TF-IDF, tính điểm ứng viên qua inverted file, và kiểm tra số chiều Spatial Pyramid từ slide 38:

```python
import math
from collections import Counter, defaultdict


def sq_dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def kmeans(points, k, iters=10):
    pts = sorted(points)
    step = max(1, len(pts) // k)
    centroids = [pts[i * step] for i in range(k)]
    for _ in range(iters):
        clusters = [[] for _ in range(k)]
        for p in points:
            best = min(range(k), key=lambda j: sq_dist(p, centroids[j]))
            clusters[best].append(p)
        for j in range(k):
            if clusters[j]:
                dim = len(points[0])
                centroids[j] = tuple(
                    sum(p[d] for p in clusters[j]) / len(clusters[j]) for d in range(dim)
                )
    return centroids


def quantize(descriptors, codebook):
    return [min(range(len(codebook)), key=lambda j: sq_dist(v, codebook[j])) for v in descriptors]


# Synthetic 2D local descriptors for 4 database images and 1 query image
db_features = {
    "bridge_1": [(0.9, 1.1), (1.1, 0.9), (1.0, 1.0), (5.0, 1.0), (5.1, 0.9)],
    "bridge_2": [(1.0, 1.2), (0.8, 1.0), (5.2, 1.1), (8.9, 5.1)],
    "opera_3":  [(1.1, 4.9), (1.0, 5.2), (9.1, 5.0), (9.0, 4.8)],
    "bike_4":   [(1.2, 5.0), (5.1, 1.2), (8.8, 5.2), (9.2, 4.9)],
}
query_features = [(0.95, 1.05), (1.05, 0.95), (4.95, 1.05)]

all_pts = [p for feats in db_features.values() for p in feats]
codebook = kmeans(all_pts, k=4)
print("Codebook centers:", [tuple(round(c, 2) for c in ctr) for ctr in codebook])

# Quantize database images and build TF-IDF + Inverted File
N = len(db_features)
doc_words = {doc: quantize(feats, codebook) for doc, feats in db_features.items()}
df = Counter()
for words in doc_words.values():
    for w in set(words):
        df[w] += 1
idf = {w: 1.0 + math.log(N / df[w]) for w in range(len(codebook)) if df[w] > 0}

inverted_file = defaultdict(list)
doc_norms = {}
for doc, words in doc_words.items():
    counts = Counter(words)
    total = len(words)
    weights = {w: (cnt / total) * idf[w] for w, cnt in counts.items()}
    doc_norms[doc] = math.sqrt(sum(v * v for v in weights.values()))
    for w, wt in weights.items():
        inverted_file[w].append((doc, wt))

print("Inverted file sizes:", {w: len(lst) for w, lst in sorted(inverted_file.items())})

# Query via inverted file (only visit overlapping visual words; opera_3 is skipped)
q_words = quantize(query_features, codebook)
q_counts = Counter(q_words)
q_weights = {w: (cnt / len(q_words)) * idf.get(w, 0.0) for w, cnt in q_counts.items()}
q_norm = math.sqrt(sum(v * v for v in q_weights.values()))

scores = defaultdict(float)
for w, qw in q_weights.items():
    for doc, dw in inverted_file.get(w, []):
        scores[doc] += qw * dw

ranked = sorted(
    ((doc, dot / (q_norm * doc_norms[doc])) for doc, dot in scores.items()),
    key=lambda x: -x[1],
)
print("Query words:", q_words)
print("Ranked results:", [(doc, round(sim, 3)) for doc, sim in ranked])

# Spatial pyramid dimensionality check (slide 38: L=2, M=3)
M, levels = 3, 2
spm_dims = sum(M * (4 ** lvl) for lvl in range(levels + 1))
print("SPM dimensions (L=2, M=3):", spm_dims)
# Codebook centers: [(0.96, 1.04), (1.1, 5.03), (5.1, 1.05), (9.0, 5.0)]
# Inverted file sizes: {0: 2, 1: 2, 2: 3, 3: 3}
# Query words: [0, 0, 2]
# Ranked results: [('bridge_1', 0.994), ('bridge_2', 0.942), ('bike_4', 0.137)]
# SPM dimensions (L=2, M=3): 63
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Kiến trúc CBIR**: tệp chỉ mục, danh sách ứng viên, xếp hạng lại (S5–S7).
> - **Bốn bước của Bag of Features** và phép tương tự với văn bản (từ thị giác ↔ từ, ảnh ↔ tài liệu) (S8–S15).
> - **TF-IDF cho từ thị giác** và **vì sao tệp chỉ mục ngược hiệu quả** (tính thưa) (S16–S21).
> - **Đánh đổi về kích thước bộ từ vựng**; **cây từ vựng**: $k$-means phân cấp, chi phí $k \cdot L$, trọng số nút $w_i = \log(N/N_i)$, điểm số chuẩn hóa $L_1$ (càng nhỏ càng gần) (S25–S34).
> - **Hạn chế của BoF** (không có bố cục không gian) và **so khớp kim tự tháp không gian**: các lưới, trọng số từng mức (S35–S38).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Visual word là tâm cụm học được, không phải nhãn ngữ nghĩa cố định.** Dù visual word được kỳ vọng mang ý nghĩa cục bộ nhất định (S10), chúng thực chất là các tâm cụm $k$-means trong không gian vector mô tả (ví dụ không gian SIFT 128 chiều), không phải khái niệm gán nhãn thủ công như "mắt" hay "bánh xe".
- **Từ điển càng lớn không phải lúc nào cũng tốt hơn.** Tăng $K$ giúp từ cụ thể hơn, nhưng $K$ quá lớn sẽ gây **nhiễu lượng tử hóa** (những mảnh gần giống nhau bị chia vào các bin khác nhau) và **quá khớp**, đồng thời làm chậm quá trình tìm láng giềng gần nhất phẳng (S25).
- **Inverted file không làm thay đổi định nghĩa độ tương đồng — nó chỉ tránh tính điểm với các ảnh không trùng từ.** Vì BoF histogram chỉ có khoảng 1,000 phần tử khác 0 trên ~100,000 bin (S17), việc duyệt các danh sách đăng của những visual word xuất hiện trong ảnh truy vấn giúp chỉ xét các ảnh cơ sở dữ liệu có bin chồng lấn, nhanh chóng tạo shortlist trước bước re-ranking hình học hoặc không gian (S17, S19).
- **Vocabulary Tree dùng hiệu chuẩn hóa $L_1$, trong đó giá trị càng nhỏ càng giống.** Dù slide 32 gọi $s(q, d) = \|q/\|q\| - d/\|d\|\|$ là "relevance score", đây là khoảng cách giữa hai histogram chuẩn hóa $L_1$: ảnh thắng cuộc là ảnh cực tiểu hóa hiệu này (tức có nhiều thông tin có trọng số chung nhất với truy vấn).
- **Spatial Pyramid Matching chỉ phi thứ tự *cục bộ*, không lưu thứ tự toàn cục.** Bên trong từng ô lưới, các đặc trưng vẫn là một túi từ không thứ tự; thông tin không gian có được nhờ phân chia ảnh thành các ô ở nhiều độ phân giải và gán trọng số cao hơn cho lưới mịn hơn (S36–S37).

## Tóm tắt

- CBIR thay việc so khớp đặc trưng tuyến tính bằng **Index File** và quy trình hai giai đoạn **Shortlist $\to$ Re-ranking** (S5–S7).
- **Bag of Features (BoF / BoVW)** trích xuất đặc trưng cục bộ (SIFT/SURF), học codebook bằng $k$-means, lượng tử hóa vector từng đặc trưng về visual word gần nhất, và biểu diễn mỗi ảnh dưới dạng histogram tần suất (S8–S15).
- **Trọng số TF-IDF** ($\mathrm{TF}(j,I) \cdot (1 + \log(N/\mathrm{df}_j))$) hạ thấp trọng số các từ phổ biến, trong khi **inverted file** khai thác độ thưa ~99% của histogram để truy hồi nhanh các ảnh ứng viên trùng khớp (S16–S24).
- **Vocabulary Trees** (Nistér et al., 2006) dùng $k$-means phân cấp để lượng tử hóa vector mô tả trong $O(kL)$ bước, gán trọng số node theo entropy/IDF $w_i = \log(N/N_i)$, tính điểm bằng hiệu chuẩn hóa $L_1$, và nhúng inverted file ngay trong các node cây (S25–S34).
- **Spatial Pyramid Matching** (Lazebnik et al., 2006) khắc phục điểm mù không gian của BoF bằng cách gộp histogram từ thị giác trên các lưới $1\times 1$, $2\times 2$, $4\times 4$ với trọng số $\frac{1}{4}, \frac{1}{4}, \frac{1}{2}$ (S35–S38).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **CBIR** (truy xuất ảnh dựa trên nội dung) | tìm ảnh bằng chính điểm ảnh, không bằng chú thích |
| **visual word** (từ thị giác) | một tâm cụm các bộ mô tả cục bộ; đóng vai một từ |
| **visual vocabulary / codebook** (bộ từ vựng thị giác) | tập mọi từ thị giác, học bằng $k$-means |
| **vector quantization** (lượng tử hóa vectơ) | thay một bộ mô tả bằng từ thị giác gần nhất |
| **Bag of Features (BoF / BoVW)** (túi đặc trưng) | ảnh là một histogram số lần xuất hiện các từ thị giác, bỏ qua vị trí |
| **inverted file** (tệp chỉ mục ngược) | với mỗi từ thị giác, danh sách các ảnh chứa nó |
| **shortlist / re-ranking** (danh sách ứng viên / xếp hạng lại) | một lượt nhanh để lấy ứng viên, rồi một cách sắp xếp chậm hơn nhưng chính xác hơn |
| **vocabulary tree** (cây từ vựng) | các từ thị giác tổ chức bằng $k$-means phân cấp để tra nhanh |
| **spatial pyramid** (kim tự tháp không gian) | histogram trên các lưới ngày càng mịn, kết hợp bằng trọng số |

## Câu hỏi ôn tập

1. Vì sao một hệ thống truy vấn ảnh thường chia thành bước lấy shortlist rồi mới re-ranking (S5, S19)?
2. Liệt kê bốn bước của quy trình Bag of Features (BoF) và định nghĩa hai thuật ngữ *codebook* và *codevector* (S12–S15).
3. Giả sử ảnh truy vấn có 1,000 vector mô tả cục bộ và từ điển thị giác có $K = 100{,}000$ visual words. Vì sao inverted file đóng vai trò then chốt cho tốc độ truy vấn (S17)?
4. Viết công thức TF-IDF trên slide 16. Điều gì xảy ra với $\mathrm{IDF}(j)$ nếu visual word $j$ xuất hiện trong mọi ảnh của cơ sở dữ liệu?
5. Điều gì xảy ra khi kích thước từ điển thị giác $K$ quá nhỏ so với khi quá lớn (S25)?
6. Một Vocabulary Tree lượng tử hóa một vector mô tả như thế nào, và trọng số node $w_i$ được định nghĩa ra sao theo sơ đồ trọng số entropy (S29, S31)?
7. Giải thích mối quan hệ giữa inverted file nhúng tại một node trong của Vocabulary Tree với inverted file của các node con của nó (S33).
8. Vì sao BoF chuẩn không phân biệt được các cảnh có bố cục không gian khác nhau (S35), và số chiều của một Spatial Pyramid 3 tầng ($1\times 1, 2\times 2, 4\times 4$) trên codebook gồm $M = 3$ visual words là bao nhiêu (S38)?

> [!question]- Đáp án ngắn
> 1. Lấy shortlist (ví dụ 100 ảnh qua tra cứu inverted file nhanh) giúp thu hẹp nhanh hàng triệu ảnh xuống một tập nhỏ; bước re-ranking tốn kém hơn (như kiểm chứng hình học hoặc tính khoảng cách tinh hơn) chỉ cần chạy trên shortlist này.
> 2. (1) Trích xuất đặc trưng cục bộ (SIFT, SURF, ...); (2) học từ điển thị giác bằng $k$-means; (3) lượng tử hóa đặc trưng về codevector gần nhất; (4) biểu diễn ảnh bằng histogram tần suất visual word. *Codebook* = visual vocabulary; *codevector* = visual word.
> 3. Có tối đa 1,000 trong số 100,000 bin là khác 0 (thưa ~99%), nên inverted file bỏ qua toàn bộ các ảnh cơ sở dữ liệu không chia sẻ visual word nào với ảnh truy vấn.
> 4. $\mathrm{TFIDF}(j, I) = \mathrm{TF}(j, I) \cdot \left(1 + \log \frac{N}{\text{df}(j)}\right)$. Nếu từ $j$ xuất hiện ở mọi ảnh ($\text{df}(j) = N$), $\log(N/N) = 0$, nên $\mathrm{IDF}(j) = 1$ (trọng số nhỏ nhất).
> 5. Quá nhỏ: các từ không đại diện hết được các mẫu mảnh khác nhau; quá lớn: gây nhiễu lượng tử hóa, quá khớp và làm chậm tra cứu láng giềng gần nhất phẳng.
> 6. Mỗi vector mô tả bắt đầu từ gốc cây và đi xuống bằng cách chọn tâm cụm con gần nhất trong số $k$ nhánh ở mỗi tầng. Theo sơ đồ entropy, $w_i = \log(N / N_i)$ với $N$ là tổng số ảnh trong cơ sở dữ liệu và $N_i$ là số ảnh có đường đi qua node $i$.
> 7. Inverted file của một node trong là phép ghép nối các inverted file của các node con của nó, lưu mã ID ảnh và tần suất từ $t_i = n_{id}/n_d$.
> 8. BoF bỏ qua hoàn toàn tọa độ không gian của đặc trưng. Với các tầng $0, 1, 2$, có $1 + 4 + 16 = 21$ ô không gian, cho tổng số chiều $3 \times 21 = 63$.

## Tài liệu tham khảo

- Slide bài giảng: `w3-Bag of Features (local teaching source)` (slide 1–38), Information Retrieval Nhập môn Truy vấn thông tin (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S06, ghép theo tên tệp slide; riêng tư).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản 2, 2022 (`https://szeliski.org/Book/`, trích dẫn ở S2).
- Fei-Fei Li, *Computer Vision: Foundations and Applications*, Đại học Stanford (trích dẫn ở S2).
- David Nistér và Henrik Stewénius, "Scalable Recognition with a Vocabulary Tree", *CVPR* 2006 (trích dẫn ở S23, S25, S31, S33, S34).
- Svetlana Lazebnik, Cordelia Schmid và Jean Ponce, "Beyond Bags of Features: Spatial Pyramid Matching for Recognizing Natural Scene Categories", *CVPR* 2006 (trích dẫn ở S37).

Bài trước: [[vi/Library/information-retrieval/local-features|Bài 3.1]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
