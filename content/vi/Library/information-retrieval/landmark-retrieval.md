---
title: Bài 5.2 — Truy vấn địa danh (Landmark Retrieval)
note_id: information-retrieval-landmark-retrieval
lang: vi
type: article
order: 52
sources:
  - w5-Landmark Retrieval (local teaching source) (slides 1–12)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: d028a5cdfc49
tags:
  - information-retrieval
  - ir
  - image-retrieval
  - landmark-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w5-Landmark Retrieval (local teaching source)` (slide 1–12; được gợi ý và điều chỉnh từ Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản 2, 2022, **S2**). Ký hiệu **(S4)** nghĩa là slide số 4.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 7) chứa phần giải thích, công thức và code Python chạy được nhằm hỗ trợ việc học; chúng không nằm trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] (CBIR, Bag of Visual Features, tệp đảo và shortlist + re-ranking) và [[vi/Library/information-retrieval/feature-matching|Bài 5.1]] (so khớp đặc trưng cục bộ và kiểm chứng hình học).
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Giả sử bạn chụp một đài phun nước nổi tiếng và muốn tìm mọi bức ảnh khác của chính đài phun nước đó trong một bộ sưu tập hàng triệu ảnh. Bài ngắn này (12 slide) ghép các mảnh trước đó thành một hệ thống **truy xuất địa danh (landmark retrieval)** thực sự. Một giai đoạn đầu nhanh (tra cơ sở dữ liệu, hoặc một CNN huấn luyện trên các địa danh có nhãn) trả về một **danh sách ứng viên (shortlist)** khoảng 100 ảnh; một giai đoạn sau chậm hơn **xếp hạng lại (re-rank)** chúng bằng cách kiểm tra, với phép so khớp đặc trưng cục bộ của [[vi/Library/information-retrieval/feature-matching|Bài 5.1]], xem hình học có thực sự khớp không. Bài cũng cho thấy, qua bộ dữ liệu Google Landmarks Dataset v2, vì sao việc này khó: thay đổi góc nhìn, ngày và đêm, các mùa, tranh vẽ và hội họa, và những góc nhìn rất khác nhau của cùng một nơi.

Trong kế hoạch giảng dạy của đề cương Information Retrieval (§5), Buổi S10 ("Image retrieval systems", ghép theo tên tệp với `w5-Feature Matching (local teaching source)` và `w5-Landmark Retrieval (local teaching source)`) áp dụng các khái niệm truy vấn ảnh và so khớp cục bộ vào một bài toán quy mô lớn cụ thể: **truy vấn địa danh (landmark retrieval)**. Cho một ảnh truy vấn chụp một địa danh, hệ thống phải tìm lại toàn bộ ảnh trong cơ sở dữ liệu chụp cùng địa danh vật lý đó—xuyên qua các biến đổi mạnh về góc nhìn, ánh sáng, mùa, phương thức thể hiện và tỷ lệ—từ hàng triệu ảnh ứng viên.

Bài giảng bắt đầu với kiến trúc tổng quát hai giai đoạn **shortlist + re-ranking** (S3), giới thiệu bộ dữ liệu chuẩn **Google Landmarks Dataset v2 (GLDv2)** (S4), khảo sát các ví dụ thực tế cho thấy vì sao việc khớp địa danh lại khó (S5–S7, S10–S11), và phát triển một thiết kế hệ thống kết hợp mạng **CNN** huấn luyện trên dữ liệu địa danh có nhãn để lấy danh sách rút gọn (S8–S9) cùng **Local Feature Matching** (so khớp đặc trưng cục bộ) để tái xếp hạng hình học (S12).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích quy trình truy vấn ảnh hai giai đoạn **Shortlist $\to$ Re-ranking** và lý do cần tái xếp hạng để tách ảnh đúng khỏi các ảnh gây nhiễu giống về mặt thị giác;
- tóm tắt quy mô, hai bài toán, phân phối lớp đuôi dài (long-tailed) và phân bố địa lý của Google Landmarks Dataset v2 (GLDv2);
- nhận diện các thách thức thị giác cốt lõi trong truy vấn địa danh, gồm thay đổi góc nhìn/hướng ảnh, chênh lệch ánh sáng ngày–đêm, biến đổi theo mùa, khác biệt phương thức (tranh vẽ, hội họa, bản in đơn sắc) và đa dạng nội tại địa danh;
- giải thích cách dữ liệu huấn luyện có nhãn cho phép dùng mạng CNN phân loại/trích xuất đặc trưng để tạo shortlist, và vì sao đặc trưng sâu toàn cục vẫn gặp khó khăn với các ca khớp cấp thực thể;
- giải thích vì sao việc ghép tầng shortlist bằng CNN với **Local Feature Matching** ở tầng tái xếp hạng giúp giải quyết bài toán kiểm chứng thực thể tinh;
- cài đặt một quy trình thu nhỏ hoàn chỉnh gồm tính điểm bằng tệp đảo, tái xếp hạng bằng kiểm chứng hình học và mở rộng truy vấn (query expansion) trong Python.

**Lộ trình.**

1. Hệ thống hai giai đoạn: danh sách ứng viên, rồi xếp hạng lại (§1).
2. Google Landmarks Dataset v2: quy mô, các tác vụ, đuôi dài (§2).
3. Thay đổi về diện mạo: góc nhìn, ánh sáng, ngày và đêm, các mùa (§3).
4. Huấn luyện CNN bằng dữ liệu có nhãn để tạo danh sách ứng viên (§4).
5. Các trường hợp khó vượt ra ngoài diện mạo toàn cục (§5).
6. Thiết kế lai: danh sách ứng viên từ CNN cộng so khớp đặc trưng cục bộ (§6).
7. Một quy trình truy xuất thu nhỏ bằng Python (§7, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]] (danh sách ứng viên và tệp chỉ mục ngược) và [[vi/Library/information-retrieval/feature-matching|Bài 5.1]] (RANSAC, kiểm chứng hình học). Ở đây có thể xem CNN như một hàm biến một bức ảnh thành một vectơ.

## 1. Hệ thống truy vấn ảnh hai giai đoạn

### 1.1 Tạo danh sách rút gọn (shortlist) và tái xếp hạng (re-ranking)

(S1–S3)

Sau slide tiêu đề và lời ghi nhận tham khảo cuốn *Computer Vision: Algorithms and Applications* (ấn bản 2, 2022) của Richard Szeliski (S1–S2), slide 3 minh họa kiến trúc của một **Image Retrieval System** (hệ thống truy vấn ảnh):

```mermaid
flowchart LR
    Q["Query image"] --> DB["Database"]
    DB --> SL["Shortlist (e.g., 100 images)"]
    SL --> RR["Re-ranking"]
    RR --> OUT["Re-ranked results"]
```

- Một **Query image** (ảnh truy vấn chụp một tháp quan sát cao) được gửi vào **Database** (S3).
- Ở giai đoạn đầu, cơ sở dữ liệu trả về một **Shortlist (e.g., 100 images)** chứa các ảnh ứng viên (S3). Trong hình minh họa của slide, shortlist chứa các ảnh đúng của tòa tháp truy vấn (một ảnh lúc hoàng hôn và một ảnh chụp từ xa qua mặt hồ) xen lẫn với các ảnh gây nhiễu (distractor) có dáng kiến trúc tương tự (một ngôi chùa bát giác nhiều tầng và một điện thờ mái tròn).
- Ở giai đoạn hai, **Re-ranking** sắp xếp lại danh sách rút gọn để các ảnh đúng của cùng địa danh tiến lên phía trước các ảnh gây nhiễu (trên slide, ảnh chụp tòa tháp từ xa qua mặt hồ được đẩy lên trước ảnh điện thờ mái tròn) (S3).

> [!note] Bổ sung (Supplementary) — vì sao tách truy vấn thành shortlist + re-ranking?
> Như đã trình bày ở [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2]], việc chạy trực tiếp kiểm chứng không gian hay điểm đặc trưng tốn kém lên toàn bộ bộ sưu tập hàng triệu ảnh là bất khả thi về mặt tính toán. Kiến trúc tầng hai bước giải quyết sự đánh đổi giữa độ trễ và độ chính xác:
> 1. **Giai đoạn 1 (Shortlist):** Một biểu diễn toàn cục gọn nhẹ hoặc tệp đảo quét nhanh hàng triệu ảnh trong cơ sở dữ liệu để đạt *recall* cao trong một ngân sách ứng viên nhỏ (ví dụ top 100 ảnh).
> 2. **Giai đoạn 2 (Re-ranking):** Phép so sánh tinh và tốn kém hơn—như so khớp điểm đặc trưng cục bộ và kiểm chứng hình học từ [[vi/Library/information-retrieval/feature-matching|Bài 5.1]]—chỉ chạy trên shortlist để tối đa hóa *precision* ở các hạng đầu.

## 2. Bộ dữ liệu Google Landmarks Dataset v2 (GLDv2)

### 2.1 Quy mô, bài toán và tập kiểm thử

(S4)

Slide 4 giới thiệu **Google Landmarks Dataset v2 (GLDv2)** làm bộ dữ liệu chuẩn quy mô lớn:

- **Quy mô tập huấn luyện / chỉ mục:** **5 triệu ảnh (5M images)** trải rộng trên **200k nhãn thực thể phân biệt** (200k distinct instance labels) (S4).
- **Tập kiểm thử (Test set):** **118k ảnh** có nhãn chuẩn (ground truth) phục vụ **cả hai bài toán truy vấn (retrieval) và nhận dạng (recognition)** (S4).

### 2.2 Phân phối lớp đuôi dài và thiên lệch địa lý

(S4)

Hai hình vẽ trên slide 4 tóm tắt các đặc tính cấu trúc của GLDv2:

- **Phân phối lớp đuôi dài (`Figure 1`, S4):** Đồ thị số lượng ảnh theo từng lớp đã sắp xếp (trục tung thang log từ $10^0$ đến $10^5$, trục hoành từ lớp $0$ đến $200{,}000$) cho thấy một **phân phối đuôi dài (long-tailed)** rất rõ rệt (S4). Các địa danh nổi tiếng toàn cầu ở phần đầu (slide minh họa Tháp Eiffel, hồ suối nước nóng và Nhà hát Opera Sydney) có khoảng $10^3$–$10^4$ ảnh, trong khi phần lớn các lớp ở phần đuôi (minh họa bằng một tòa nhà gạch, một am đá nhỏ và một thác nước địa phương) có ít hơn $10^1$ ảnh mỗi lớp (S4). Như chú thích hình nêu rõ, bộ dữ liệu gồm đa dạng địa danh tự nhiên và nhân tạo trên khắp thế giới, chứa rất nhiều địa danh địa phương ít người biết đến (S4).
- **Bản đồ nhiệt địa lý (`Figure 2`, S4):** Bản đồ nhiệt thế giới về các địa điểm trong GLDv2 cho thấy mật độ tập trung dày đặc tại châu Âu và Bắc Mỹ, các cụm vừa phải tại một số khu vực Đông/Nam Á và Nam Mỹ, và độ phủ thưa thớt hơn nhiều ở phần lớn châu Phi, Trung Á và Úc (S4).

> [!note] Bổ sung (Supplementary) — retrieval vs. recognition và thách thức đuôi dài
> *(Nhận xét tham khảo bài báo gốc của GLDv2: Weyand et al., CVPR 2020.)*
> - **Nhận dạng địa danh (Landmark recognition)** trả lời câu hỏi: *ảnh truy vấn này thuộc nhãn địa danh nào đã biết (hay là "không phải địa danh")?* Bài toán này dựa trực tiếp vào nhãn phân loại.
> - **Truy vấn địa danh (Landmark retrieval)** trả lời câu hỏi: *cho một ảnh truy vấn, những ảnh nào trong cơ sở dữ liệu chụp đúng cùng một thực thể địa danh đó?* Truy vấn vẫn phải hoạt động ngay cả khi một địa danh chỉ có vài ảnh hoặc hầu như không xuất hiện lúc huấn luyện, khiến bộ phân loại đóng tập (closed-set) thuần túy không đủ cho phần đuôi dài.

> [!question]- Tự kiểm tra — hai giai đoạn
> - Mỗi giai đoạn làm gì, và vì sao cần hai giai đoạn? *Giai đoạn danh sách ứng viên nhanh và trả về khoảng 100 ứng viên; xếp hạng lại chậm hơn nhưng chính xác, đưa các ảnh khớp thật lên trên các ảnh gây nhiễu trông giống. Chạy phép kiểm tra chậm trên cả cơ sở dữ liệu sẽ quá tốn kém (S3).*
> - Nêu hai sự kiện về GLDv2. *Khoảng 5 triệu ảnh và 200.000 nhãn địa danh, cùng một tập kiểm thử 118.000 ảnh cho truy xuất và nhận dạng; phân bố đuôi dài, tập trung ở châu Âu và Bắc Mỹ (S4).*

## 3. Các biến đổi ngoại hình trong truy vấn địa danh

Các slide 5–7 trình bày ba ví dụ địa danh cụ thể cho thấy vì sao khớp *cùng một* thực thể địa danh khó hơn rất nhiều so với khớp ảnh gần trùng lặp.

### 3.1 Góc nhìn, ánh sáng và hướng ảnh (Trevi Fountain)

(S5)

- Slide 5 hiển thị một ảnh **Query** của đài phun nước **Trevi Fountain** cùng 9 ảnh **Relevant index images** với chú thích *"Different viewpoints and lighting conditions"* (S5).
- Trên các ảnh liên quan, cùng một công trình xuất hiện dưới góc nhìn rộng, góc xiên và góc cận cảnh; ánh sáng ban ngày gắt, trời âm u và ánh đèn vàng lúc hoàng hôn/ban đêm; bị đám đông du khách che khuất phía trước; và thậm chí có một **ảnh xoay ngang 90 độ** ở hàng dưới (S5).

### 3.2 Thay đổi ngày–đêm và bản in đơn sắc (Palazzo delle Esposizioni)

(S6)

- Slide 6 hiển thị một ảnh **Query** chụp từ đường phố của **Palazzo delle Esposizioni** (chụp ngược sáng/bóng tối) và 5 ảnh **Relevant index images** với chú thích *"Day and night photos and a monochrome print"* (S6).
- Tập ảnh liên quan bao gồm ảnh ngoại thất ban ngày sáng rõ, ảnh ban đêm ánh sáng vàng bị biển báo đường phố che một phần, góc phố chụp xiên có ô tô đỗ, ảnh cận cảnh mặt tiền có băng-rôn và người đi bộ, và một **bản khắc/bản in kiến trúc đơn sắc** (S6).
- Ngay cả khi thống kê màu sắc và kết cấu thay đổi hoàn toàn (ngày so với đêm, ảnh chụp so với bản in nét mực), hình học kiến trúc nền tảng gồm vòm, cột và trán tường vẫn giữ nguyên (S6).

### 3.3 Biến đổi theo mùa và điều kiện ánh sáng (All Saints church, Sawley)

(S7)

- Slide 7 hiển thị 7 ảnh của nhà thờ **All Saints church (Sawley)** với chú thích *"Images showing the landmark in different seasons and under different lighting conditions"* (S7).
- Tháp nhọn và khối đá của nhà thờ được chụp qua thảm lá xanh mùa xuân/hè bên bờ sông, khung cảnh tuyết phủ đơn sắc mùa đông, hàng cây trụi lá mùa thu/đông dưới trời u ám, bóng dáng ngược sáng lúc hoàng hôn, và cả góc chụp toàn cảnh từ xa lẫn góc gần hơn (S7).

## 4. Tận dụng dữ liệu huấn luyện có nhãn với CNN

### 4.1 Mạng CNN phân loại để tạo danh sách rút gọn

(S8–S9)

Sau khi thấy ngoại hình của một địa danh biến đổi rộng đến mức nào, slide 8 đặt ra câu hỏi thiết kế hệ thống cốt lõi:

> *"We have training set, in which all images in have labels. How to use this information?"* (Ta có tập huấn luyện trong đó mọi ảnh đều có nhãn. Dùng thông tin này như thế nào?) (S8)

Slide 9 trả lời nửa đầu của câu hỏi—cách dùng nhãn để xây dựng tầng **shortlist**:

```mermaid
flowchart LR
    Q["Query"] --> CNN1["CNN"]
    CNN1 --> CAT1["Category"]
    DB["Database"] --> CNN2["CNN"]
    CNN2 --> CAT2["Category"]
    CAT1 --> SL["Shortlist (e.g., 100 images)"]
    CAT2 --> SL
```

- Vì mọi ảnh huấn luyện đều mang nhãn thực thể, ta có thể **huấn luyện một mạng phân loại ảnh (CNN)** (S9).
- Cả ảnh **Query** lẫn ảnh trong **Database** đều đi qua **CNN** để cho ra dự đoán/biểu diễn **Category**, dùng để chọn **Shortlist (e.g., 100 images)** (S9).

### 4.2 Câu hỏi mở: tái xếp hạng bằng cách nào?

(S9)

Ở góc dưới bên phải của slide 9, giảng viên nêu thẳng câu hỏi:

- **"How to re-rank? \_ Use deep features?"** (Tái xếp hạng bằng cách nào? Dùng đặc trưng sâu chăng?) (S9)

Câu hỏi này dẫn sang các slide 10–11 (chỉ ra nơi các biểu diễn sâu toàn cục đơn lẻ bị giới hạn) và slide 12 (giải quyết bước tái xếp hạng bằng so khớp đặc trưng cục bộ).

> [!note] Bổ sung (Supplementary) — mạng CNN phân loại hoạt động như bộ mã hóa truy vấn ra sao
> Trong thực tế, một CNN được huấn luyện phân loại 200k nhãn địa danh học được một vector đặc trưng nút cổ chai $\mathbf{f} \in \mathbb{R}^D$ (thường rút ra qua phép gộp toàn cục như GeM pooling sau khối tích chập cuối rồi chuẩn hóa $L_2$) ngay trước tầng phân loại cuối. Thay vì chỉ khớp ID lớp rời rạc—vốn thất bại khi địa danh truy vấn hiếm hoặc chưa từng gặp—hệ thống truy vấn đánh chỉ mục các **deep embeddings** đã chuẩn hóa $L_2$ và xếp hạng ứng viên theo độ tương đồng cosine:
>
> $$
> \mathrm{sim}(q, d) = \frac{\mathbf{f}_q^\top \mathbf{f}_d}{\|\mathbf{f}_q\|_2 \, \|\mathbf{f}_d\|_2}
> $$
>
> Cách này nhanh và nắm bắt được độ tương đồng ngữ nghĩa/toàn cục, nhưng phép gộp toàn cục làm mất bố cục không gian chính xác—do đó các công trình có dáng giống nhau (như ngôi chùa bát giác và tháp quan sát ở S3/S9) vẫn có thể đứng gần nhau trong không gian embedding.

## 5. Những trường hợp truy vấn khó vượt ngoài ngoại hình toàn cục

Các slide 10–11 khảo sát hai ví dụ địa danh đẩy cả độ tương đồng thị giác toàn cục lẫn phần chồng lấn hình học cục bộ tới giới hạn.

### 5.1 Khác biệt phương thức thể hiện và cảnh nội thất (Teatro Español)

(S10)

- Slide 10 hiển thị một ảnh **Query** ngoại thất ban đêm của **Teatro Español** và 8 ảnh **Relevant index images** với chú thích *"Some relevant images that are difficult to retrieve: Architectural drawing, painting of the inside, historical photograph of audience members"* (S10).
- Bên cạnh các ảnh ngoại thất mặt tiền ban ngày và ban đêm dễ nhận biết, tập ảnh liên quan còn gồm một tranh biếm họa báo chí, một bản vẽ mặt đứng kiến trúc, một bức tranh vẽ khán phòng bên trong và các ảnh chụp đen trắng lịch sử chụp khán giả/người xem (S10).
- Những ảnh này hầu như không chia sẻ mảnh cục bộ hay ngoại hình toàn cục nào với ảnh ngoại thất truy vấn; chỉ siêu dữ liệu thực thể hoặc mối liên hệ học có giám sát mới gắn kết được chúng (S10).

### 5.2 Đa dạng nội tại địa danh: ảnh từ trên cao và chi tiết công viên (Goryokaku)

(S11)

- Slide 11 hiển thị 10 ảnh của **Goryokaku (Hakodate)** với chú thích *"Aerial views and details of a park"* (S11).
- Một số ảnh là **ảnh chụp từ trên cao (aerial views)** pháo đài và hào nước hình ngôi sao đặc trưng (cả mùa đông tuyết trắng lẫn mùa hè xanh mướt), trong khi các ảnh khác chụp **chi tiết cục bộ bên trong công viên**—chim hải âu trên mặt nước, em bé chơi cầu trượt, hàng cây hoa anh đào và ảnh cận cảnh bàn tay cầm một bông hoa anh đào (S11).
- Điều này minh họa sự **đa dạng thị giác nội tại địa danh (intra-landmark visual diversity)** rất cao: một nhãn thực thể duy nhất trong GLDv2 có thể gộp các cảnh chụp ở những tỷ lệ và chủ thể hoàn toàn khác nhau bên trong khuôn viên địa danh (S11).

> [!note] Bổ sung (Supplementary) — bài học từ Slide 10–11 về so khớp toàn cục và cục bộ
> Hãy chú ý tính bổ trợ được nhấn mạnh qua Slide 10–11:
> - **Vì sao huấn luyện CNN có giám sát giúp ích:** Mạng huấn luyện trên các cụm có nhãn của GLDv2 có thể học cách kéo các góc nhìn rất khác nhau của cùng địa điểm (như ảnh chụp từ trên cao mùa tuyết so với mùa hè của Goryokaku, hay ngoại thất ngày và đêm của Teatro Español) lại gần nhau hơn trong không gian embedding so với các mô tả SIFT không giám sát thô.
> - **Giới hạn của cả đặc trưng toàn cục lẫn so khớp cục bộ:** Một ảnh khán giả bên trong rạp hát (S10) hoặc một bông hoa anh đào cận cảnh (S11) không chia sẻ cấu trúc hình học đồng quan sát nào với mặt tiền bên ngoài hay ảnh pháo đài từ trên cao—nghĩa là cả so khớp hình học cục bộ lẫn embedding theo ngoại hình đều không thể tự ghép chúng nếu thiếu ngữ cảnh bổ sung (siêu dữ liệu văn bản, GPS hoặc mở rộng truy vấn qua ảnh trung gian).

> [!question]- Tự kiểm tra — điều gì làm bài toán khó
> Nêu ba loại thay đổi diện mạo trong bài, kèm địa danh minh họa mỗi loại. *Góc nhìn và ánh sáng (Đài phun nước Trevi, S5); ngày–đêm và bản in đơn sắc (Palazzo delle Esposizioni, S6); các mùa (nhà thờ All Saints, S7); tranh vẽ, hội họa và nội thất (Teatro Español, S10); ảnh chụp từ trên cao và chi tiết công viên (Goryokaku, S11).*

## 6. Thiết kế hệ thống lai: Shortlist bằng CNN + So khớp đặc trưng cục bộ

### 6.1 Kiến trúc hai giai đoạn hoàn chỉnh

(S12)

Slide 12 giải đáp câu hỏi mở ở slide 9 bằng cách đưa ra quy trình **Design Landmark Retrieval System** hoàn chỉnh:

```mermaid
flowchart LR
    DB["Database"] --> CNN["CNN"]
    Q["Query"] --> CNN
    CNN --> CAT["Category"]
    CAT --> SL["Shortlist (e.g., 100 images)"]
    Q --> LFM["Local Feature Matching"]
    SL --> LFM
```

- **Giai đoạn 1 (Shortlist dựa trên CNN):** Cả ảnh **Database** lẫn ảnh **Query** được xử lý qua **CNN** (`Category` / biểu diễn sâu toàn cục) để rút nhanh một **Shortlist (e.g., 100 images)** từ hàng triệu ứng viên (S12).
- **Giai đoạn 2 (Tái xếp hạng bằng Local Feature Matching):** Ảnh **Query** và tập **Shortlist** được đưa vào khối **Local Feature Matching** để kiểm chứng tương ứng thị giác tinh và tạo kết quả xếp hạng cuối cùng (S12).

> [!note] Bổ sung (Supplementary) — kiểm chứng hình học và mở rộng truy vấn trong thực tế
> Việc kết hợp truy vấn toàn cục bằng CNN với so khớp đặc trưng cục bộ ([[vi/Library/information-retrieval/feature-matching|Bài 5.1]]) là bản thiết kế kinh điển đứng sau các hệ thống truy vấn địa danh hiện đại (như *DELF*, *DELG*, và quy trình CNN + RANSAC):
> 1. **So khớp điểm đặc trưng cục bộ + kiểm chứng RANSAC:** Giữa ảnh truy vấn và từng ảnh trong shortlist, tập các cặp khớp thử nghiệm $\mathcal{M} = \{(p_i, p'_i)\}$ được lọc bằng cách ước lượng một phép biến đổi hình học 2D $T$ (như phép đồng dạng similarity, affine hoặc homography) qua RANSAC và đếm số điểm khớp nhất quán hình học (**inliers**):
>
> $$
> \begin{bmatrix} x' \\ y' \end{bmatrix}
> =
> \begin{bmatrix} a & -b \\ b & a \end{bmatrix}
> \begin{bmatrix} x \\ y \end{bmatrix}
> +
> \begin{bmatrix} t_x \\ t_y \end{bmatrix},
> \qquad
> \mathrm{inliers}(q, d) = \sum_{(p_i, p'_i) \in \mathcal{M}} \mathbb{I}\!\left(\|T(p_i) - p'_i\|_2 \le \tau\right)
> $$
>
> Ảnh đúng của cùng địa danh (như tháp quan sát chụp từ bên kia hồ ở S3/S12) giữ nguyên bố cục hình học nhất quán nên đạt nhiều inlier, còn các ảnh gây nhiễu giống dáng (như ngôi chùa hay điện thờ mái tròn) chỉ có vài cặp khớp ngẫu nhiên không thỏa mãn cùng một phép biến đổi.
> 2. **Mở rộng truy vấn (Query Expansion — QE):** Khi các ứng viên đầu $\mathcal{V}$ trong shortlist vượt qua bước kiểm chứng hình học, vector biểu diễn của chúng được lấy trung bình cùng vector truy vấn để thực hiện lượt truy vấn thứ hai:
>
> $$
> \mathbf{v}_{\mathrm{QE}} = \frac{\mathbf{v}_q + \sum_{d \in \mathcal{V}} \mathbf{v}_d}{\left\|\mathbf{v}_q + \sum_{d \in \mathcal{V}} \mathbf{v}_d\right\|_2}
> $$
>
> Mở rộng truy vấn giúp bắc cầu qua các biến đổi ngoại hình khó hơn (ví dụ tìm ra ảnh ban đêm hoặc góc nhìn chéo thông qua một ảnh ban ngày đã được kiểm chứng).

> [!question]- Tự kiểm tra — thiết kế lai
> Vì sao kết hợp danh sách ứng viên từ CNN với so khớp đặc trưng cục bộ? *Vectơ toàn cục của CNN nhanh và bền khi tìm ứng viên nhưng có thể nhầm các tòa nhà trông giống nhau; so khớp đặc trưng cục bộ kiểm tra chi tiết nhỏ và hình học, nên xác nhận đúng thực thể (S8–S12).*

## 7. Bổ sung — Quy trình truy vấn địa danh thu nhỏ bằng Python

> [!example] Bổ sung (Supplementary) — shortlist qua tệp đảo + tái xếp hạng hình học + mở rộng truy vấn
> Đoạn script Python dùng hoàn toàn thư viện chuẩn dưới đây minh họa cách một hệ thống truy vấn địa danh nhiều giai đoạn cải thiện so với so khớp một bước:
> 1. **Giai đoạn 1 (Shortlist bằng tệp đảo BoVW):** Xếp hạng ảnh cơ sở dữ liệu theo độ tương đồng cosine TF-IDF. Một ảnh gây nhiễu giống dáng (`img_pagoda`) có các từ kiến trúc lặp lại ban đầu xếp trên một ảnh đúng (`img_tower_lake`) bị loãng điểm bởi các đặc trưng nền nước/trời; còn ảnh không liên quan (`img_park`) không hề bị chấm điểm.
> 2. **Giai đoạn 2 (Tái xếp hạng bằng kiểm chứng hình học):** Khớp giả thuyết biến đổi đồng dạng 2D từ từng 2 cặp điểm chung từ thị giác và đếm số inlier trong ngưỡng sai số $\tau = 2.0$. `img_tower_lake` (thu nhỏ $0.5$ và dịch chuyển $(+40, +30)$) đạt $4$ inlier hình học và vọt lên hạng #1 vượt `img_pagoda` ($2$ inlier).
> 3. **Giai đoạn 3 (Average Query Expansion):** Kết hợp vector truy vấn với ảnh đã được kiểm chứng hình học (`img_tower_lake`, $\ge 3$ inlier) rồi truy vấn lại tệp đảo, đẩy một ảnh chụp buổi tối khó (`img_tower_night`) từ hạng #4 lên hạng #2 vượt cả hai ảnh gây nhiễu.

```python
import math
from collections import Counter, defaultdict

# Each image is a list of (visual_word_id, x, y) local features.
database = {
    "img_pagoda": [
        (0, 10.0, 80.0), (0, 12.0, 40.0), (1, 90.0, 20.0), (2, 20.0, 20.0), (2, 85.0, 75.0), (5, 50.0, 50.0),
    ],
    "img_tower_lake": [
        # Scaled by 0.5 and shifted by (+40, +30) from query's keypoints, plus background words.
        (0, 45.0, 35.0), (1, 45.0, 55.0), (2, 55.0, 45.0), (3, 45.0, 75.0),
        (6, 10.0, 10.0), (7, 80.0, 90.0), (9, 95.0, 5.0), (11, 5.0, 95.0), (12, 15.0, 90.0), (13, 25.0, 85.0), (14, 35.0, 80.0),
    ],
    "img_temple": [
        (0, 30.0, 30.0), (1, 70.0, 70.0), (4, 50.0, 20.0),
    ],
    "img_tower_night": [
        # Shares word 3 with query, and words 6, 7, 9, 11..14 with img_tower_lake.
        (3, 20.0, 85.0), (6, 22.0, 20.0), (7, 92.0, 98.0), (9, 50.0, 50.0), (11, 15.0, 80.0), (12, 60.0, 15.0), (13, 35.0, 75.0), (14, 42.0, 70.0),
    ],
    "img_park": [
        (4, 15.0, 25.0), (8, 60.0, 60.0), (10, 80.0, 10.0),
    ],
}

query = [
    (0, 10.0, 10.0), (1, 10.0, 50.0), (2, 30.0, 30.0), (3, 10.0, 90.0),
]

N = len(database)
df = Counter(w for feats in database.values() for w in {w for w, _, _ in feats})
idf = {w: math.log(N / count) for w, count in df.items()}

def tfidf_vec(feats):
    tf = Counter(w for w, _, _ in feats)
    vec = {w: count * idf.get(w, 0.0) for w, count in tf.items() if idf.get(w, 0.0) > 0}
    norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
    return {w: v / norm for w, v in vec.items()}

doc_vecs = {img_id: tfidf_vec(feats) for img_id, feats in database.items()}
inv_index = defaultdict(list)
for img_id, vec in doc_vecs.items():
    for w, weight in vec.items():
        inv_index[w].append((img_id, weight))

def query_inverted_index(q_vec):
    scores = defaultdict(float)
    for w, qw in q_vec.items():
        for img_id, dw in inv_index.get(w, []):
            scores[img_id] += qw * dw
    return sorted(scores.items(), key=lambda x: (-x[1], x[0]))

q_vec = tfidf_vec(query)
shortlist = query_inverted_index(q_vec)
print("Stage 1 (Inverted-file shortlist):", [(k, round(v, 3)) for k, v in shortlist])

def fit_similarity(p1, p2, q1, q2):
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    denom = dx * dx + dy * dy
    if denom < 1e-9:
        return None
    ux, uy = q2[0] - q1[0], q2[1] - q1[1]
    a = (dx * ux + dy * uy) / denom
    b = (dx * uy - dy * ux) / denom
    tx = q1[0] - (a * p1[0] - b * p1[1])
    ty = q1[1] - (b * p1[0] + a * p1[1])
    return (a, b, tx, ty)

def count_inliers(q_feats, db_feats, tol=2.0):
    db_by_word = defaultdict(list)
    for w, x, y in db_feats:
        db_by_word[w].append((x, y))
    correspondences = [
        ((qx, qy), (dx, dy))
        for w, qx, qy in q_feats
        for dx, dy in db_by_word.get(w, [])
    ]
    if len(correspondences) < 2:
        return len(correspondences)
    best = 0
    for i in range(len(correspondences)):
        for j in range(i + 1, len(correspondences)):
            model = fit_similarity(
                correspondences[i][0], correspondences[j][0],
                correspondences[i][1], correspondences[j][1],
            )
            if model is None:
                continue
            a, b, tx, ty = model
            inliers = sum(
                1 for (px, py), (gx, gy) in correspondences
                if math.hypot(a * px - b * py + tx - gx, b * px + a * py + ty - gy) <= tol
            )
            best = max(best, inliers)
    return best

reranked = []
for img_id, sim in shortlist:
    inliers = count_inliers(query, database[img_id])
    reranked.append((img_id, inliers, round(sim, 3)))
reranked.sort(key=lambda x: (-x[1], -x[2], x[0]))
print("Stage 2 (Geometric re-ranking):", reranked)

verified = [img_id for img_id, inliers, _ in reranked if inliers >= 3]
expanded = Counter(q_vec)
for img_id in verified:
    for w, weight in doc_vecs[img_id].items():
        expanded[w] += weight
exp_norm = math.sqrt(sum(v * v for v in expanded.values())) or 1.0
exp_vec = {w: v / exp_norm for w, v in expanded.items()}
qe_ranked = query_inverted_index(exp_vec)
print("Stage 3 (After Query Expansion):", [(k, round(v, 3)) for k, v in qe_ranked])
# Stage 1 (Inverted-file shortlist): [('img_pagoda', 0.616), ('img_tower_lake', 0.522), ('img_temple', 0.301), ('img_tower_night', 0.218)]
# Stage 2 (Geometric re-ranking): [('img_tower_lake', 4, 0.522), ('img_pagoda', 2, 0.616), ('img_temple', 2, 0.301), ('img_tower_night', 1, 0.218)]
# Stage 3 (After Query Expansion): [('img_tower_lake', 0.872), ('img_tower_night', 0.648), ('img_pagoda', 0.538), ('img_temple', 0.263)]
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Quy trình hai giai đoạn**: giai đoạn danh sách ứng viên và giai đoạn xếp hạng lại làm gì, và vì sao (S3).
> - **Các sự kiện về GLDv2**: quy mô, các tác vụ (truy xuất và nhận dạng), đuôi dài, thiên lệch địa lý (S4).
> - **Các thách thức về diện mạo**, mỗi loại một ví dụ (S5–S7, S10–S11).
> - **Vai trò của dữ liệu có nhãn và CNN** trong giai đoạn danh sách ứng viên; vì sao chỉ đặc trưng toàn cục là chưa đủ để xếp hạng lại (S8–S9).
> - **Thiết kế lai**: danh sách ứng viên từ CNN + so khớp đặc trưng cục bộ (S12).
> - Dễ nhầm: **truy xuất và phân loại**; **cùng địa danh ≠ góc nhìn chồng lấn**.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Truy vấn địa danh không đồng nhất với phân loại ảnh tập đóng.** Dù việc huấn luyện CNN trên các thực thể có nhãn tạo ra đặc trưng rất mạnh (S8–S9), GLDv2 có 200k lớp phân phối đuôi dài trong đó nhiều địa danh địa phương chỉ có vài ảnh (S4). Hệ thống truy vấn phải khớp đúng từng *thực thể* địa danh—kể cả các địa danh hiếm hoặc chưa từng thấy—thay vì chỉ chọn nhãn lớp top-1.
- **Đặc trưng sâu toàn cục đơn lẻ chưa giải quyết triệt để tái xếp hạng tinh.** Slide 9 đặt câu hỏi liệu có thể dùng đặc trưng sâu để tái xếp hạng hay không, và các slide 10–12 cho thấy vì sao biểu diễn toàn cục được bổ trợ bởi **Local Feature Matching** (S12): vector toàn cục dễ nhầm giữa các công trình tương đồng về cấu trúc (như tháp quan sát và ngôi chùa ở S3/S9), trong khi so khớp đặc trưng cục bộ kiểm chứng tương ứng không gian trực tiếp trên shortlist.
- **Cùng nhãn địa danh không đồng nghĩa với có phần chồng lấn hình học trực tiếp.** Như các ví dụ Teatro Español (bản vẽ kiến trúc, tranh vẽ nội thất, ảnh chụp khán giả, S10) và Goryokaku (ảnh pháo đài từ trên cao so với hoa anh đào và cầu trượt công viên, S11), hai ảnh liên quan của cùng một địa danh có thể thuộc các góc cảnh hoặc phương thức hoàn toàn khác nhau khiến cả so khớp cục bộ thô lẫn độ tương đồng toàn cục đơn giản đều không tự giải quyết được.
- **Vì sao 2 inlier là chưa đủ dưới phép kiểm tra đồng dạng 2D.** Bất kỳ hai cặp điểm tương ứng không suy biến nào cũng xác định duy nhất một phép biến đổi đồng dạng 2D với sai số bằng 0 tại đúng hai điểm đó, nên ảnh gây nhiễu có từ 2 cặp trùng từ ngẫu nhiên trở lên luôn đạt ít nhất 2 inlier; kiểm chứng hình học thực tế đòi hỏi ngưỡng inlier tối thiểu cao hơn (ví dụ $\ge 3$ hoặc $\ge 4$).

## Tóm tắt

- Một **Image Retrieval System** dùng quy trình hai giai đoạn: tra cứu **Database** nhanh để lấy **Shortlist (e.g., 100 images)**, sau đó **Re-ranking** đẩy ảnh đúng lên trước các ảnh gây nhiễu giống nhau về ngoại hình (S3).
- **Google Landmarks Dataset v2 (GLDv2)** gồm **5 triệu ảnh** thuộc **200k nhãn thực thể phân biệt**, cùng **tập kiểm thử 118k ảnh** có nhãn chuẩn cho cả truy vấn và nhận dạng, với **phân phối lớp đuôi dài** rõ rệt và độ phủ tập trung mạnh tại châu Âu và Bắc Mỹ (S4).
- Truy vấn địa danh phải đối mặt với biến đổi mạnh về **góc nhìn, ánh sáng và hướng ảnh** (Trevi Fountain, S5), **chênh lệch ngày–đêm và bản in đơn sắc** (Palazzo delle Esposizioni, S6), **biến đổi theo mùa và thời tiết** (All Saints church, S7), **khác biệt phương thức/cảnh nội thất** (Teatro Español, S10) và **đa dạng nội tại cao** (Goryokaku, S11).
- Dữ liệu huấn luyện có nhãn cho phép huấn luyện một mạng **CNN** (`Category` / biểu diễn sâu) để truy xuất shortlist (S8–S9), trong khi **Local Feature Matching** đảm nhiệm tái xếp hạng chính xác ở cấp độ thực thể trên shortlist (S12).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **landmark retrieval** (truy xuất địa danh) | tìm ảnh của cùng tòa nhà hay địa điểm với ảnh truy vấn |
| **instance-level retrieval** (truy xuất mức thực thể) | tìm chính vật thể đó, không chỉ cùng loại vật thể |
| **shortlist** (danh sách ứng viên) | tập nhỏ ứng viên do giai đoạn đầu nhanh trả về |
| **re-ranking** (xếp hạng lại) | sắp xếp lại danh sách ứng viên bằng một phép kiểm tra chậm hơn, chính xác hơn |
| **geometric verification** (kiểm chứng hình học) | kiểm tra các điểm khóa đã khớp có cùng tuân theo một phép biến đổi không (ví dụ RANSAC) |
| **GLDv2** | Google Landmarks Dataset v2: khoảng 5 triệu ảnh, 200 nghìn địa danh |
| **long-tailed distribution** (phân bố đuôi dài) | vài lớp có rất nhiều ảnh, phần lớn lớp có rất ít |
| **distractor** (ảnh gây nhiễu) | ảnh trông giống nhưng chụp nơi khác |
| **global feature (CNN)** (đặc trưng toàn cục) | một vectơ cho cả bức ảnh, do mạng nơ-ron tạo ra |

## Câu hỏi ôn tập

1. Trong sơ đồ Image Retrieval System ở Slide 3, vì sao Shortlist lại chứa các công trình không khớp (ngôi chùa và điện thờ mái tròn), và vai trò của Re-ranking là gì?
2. Nêu các thông số chính của Google Landmarks Dataset v2 (GLDv2): tổng số ảnh, số nhãn thực thể phân biệt, kích thước tập kiểm thử và hai bài toán được hỗ trợ (S4).
3. Hình 1 của GLDv2 cho thấy điều gì về phân phối tần suất lớp, và vì sao điều đó gây khó khăn cho bộ phân loại thông thường (S4)?
4. Hãy nêu ba thách thức thị giác khác nhau được minh họa qua các ví dụ Trevi Fountain (S5), Palazzo delle Esposizioni (S6) và All Saints church (S7).
5. Vì sao Teatro Español (S10) và Goryokaku (S11) đặc biệt khó ngay cả với những hệ thống đã có so khớp đặc trưng cục bộ?
6. Giải thích kiến trúc hai giai đoạn ở Slide 12: CNN làm nhiệm vụ gì, Local Feature Matching làm nhiệm vụ gì, và vì sao không chạy so khớp đặc trưng cục bộ trực tiếp trên toàn bộ 5 triệu ảnh?

> [!question]- Đáp án ngắn
> 1. Tầng truy vấn nhanh đầu tiên chỉ khớp ngoại hình toàn cục thô, nên các công trình dạng tháp tương tự nhau cũng lọt vào shortlist (ví dụ top 100 ảnh). Re-ranking áp dụng phép so sánh tinh hơn (như so khớp đặc trưng cục bộ) để đẩy các ảnh đúng của tòa tháp truy vấn lên trước các ảnh gây nhiễu.
> 2. GLDv2 có **5M ảnh**, **200k nhãn thực thể phân biệt** và **tập kiểm thử 118k ảnh** có nhãn chuẩn cho cả **truy vấn (retrieval)** và **nhận dạng (recognition)**.
> 3. Phân phối mang dạng **đuôi dài (long-tailed)** rất nặng: một số ít địa danh nổi tiếng có $10^3$–$10^4$ ảnh, còn phần lớn trong 200k lớp là địa danh địa phương có ít hơn 10 ảnh. Bộ phân loại thông thường gặp khó với các lớp có quá ít mẫu huấn luyện hoặc thực thể mới lúc kiểm thử.
> 4. Biến đổi góc nhìn, xoay hướng 90 độ và che khuất bởi du khách (Trevi Fountain, S5); thay đổi ánh sáng ngày–đêm và bản in kiến trúc đơn sắc so với ảnh chụp (Palazzo delle Esposizioni, S6); thay đổi mùa lá xanh/tuyết phủ và khoảng cách chụp (All Saints church, S7).
> 5. Teatro Español bao gồm bản vẽ kiến trúc, tranh vẽ nội thất và ảnh chụp khán giả trong lịch sử, còn Goryokaku trộn lẫn ảnh pháo đài từ trên cao với cận cảnh hoa anh đào và cầu trượt công viên—những cặp ảnh hầu như không có bề mặt hình học đồng quan sát để điểm đặc trưng cục bộ ghép cặp.
> 6. **CNN** ánh xạ ảnh truy vấn và ảnh cơ sở dữ liệu sang biểu diễn category/sâu gọn nhẹ để rút nhanh một **Shortlist (e.g., 100 images)**. Sau đó **Local Feature Matching** chỉ kiểm chứng các tương ứng tinh giữa ảnh truy vấn với tập ứng viên rút gọn đó, tránh chi phí khổng lồ nếu chạy trên cả 5 triệu ảnh.

## Tài liệu tham khảo

- Slide bài giảng: `w5-Landmark Retrieval (local teaching source)` (slide 1–12), Information Retrieval Nhập môn Truy vấn thông tin (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S10, ghép theo tên tệp slide; riêng tư).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản 2, 2022 (`https://szeliski.org/Book/`, trích dẫn ở S2).
- Tobias Weyand, Andre Araujo, Bingyi Cao và Jack Sim, "Google Landmarks Dataset v2 — A Large-Scale Benchmark for Instance-Level Recognition and Retrieval", *CVPR* 2020 (bộ dữ liệu chuẩn trình bày ở S4–S7, S10–S11).

Bài trước: [[vi/Library/information-retrieval/feature-matching|Bài 5.1]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
