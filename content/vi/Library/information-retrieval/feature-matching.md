---
title: Bài 5.1 — Khớp đặc trưng (Feature Matching)
note_id: information-retrieval-feature-matching
lang: vi
type: article
order: 51
sources:
  - w5-Feature Matching (local teaching source) (slides 1–41)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Richard Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: bffbd09a5406
tags:
  - information-retrieval
  - feature-matching
  - nndr
  - homography
  - dlt
  - ransac
  - image-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w5-Feature Matching (local teaching source)` (slide 1–41; giáo trình được truyền cảm hứng và chuyển thể từ Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản lần 2, 2022, **S2**). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, tính toán mẫu, đối chiếu giáo trình và code Python chạy được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh đề cương.** Buổi học S10 ("Image Retrieval Systems", suy luận từ tiêu đề bộ slide; đề cương §5), tiếp nối [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

[[vi/Library/information-retrieval/local-features|Bài 3.1]] đã tìm điểm khóa và bộ mô tả SIFT trong mỗi ảnh. Bài này trả lời câu hỏi tiếp theo: điểm khóa nào trong ảnh A là cùng một điểm vật lý với điểm khóa nào trong ảnh B? Lấy bộ mô tả gần nhất một cách ngây thơ sẽ thất bại với các mẫu lặp như cửa sổ hay gạch lát, nên ta dùng **phép thử tỉ số (NNDR)**; ta đo độ tốt của bộ so khớp bằng **đường ROC**; ta tăng tốc việc tìm kiếm bằng các cấu trúc láng giềng gần nhất xấp xỉ; và, vì luôn còn sót vài cặp khớp sai, ta khớp một mô hình hình học (**phép đồng nhất, homography**) bằng **RANSAC**, chỉ giữ những cặp khớp đồng thuận với nhau. Kết quả là một phép kiểm tra đáng tin rằng hai bức ảnh chụp cùng một vật, được [[vi/Library/information-retrieval/landmark-retrieval|Bài 5.2]] dùng để xếp hạng lại kết quả tìm kiếm.

Khi một hệ thống truy xuất ảnh hoặc thị giác máy tính đã phát hiện được các keypoint cục bộ và trích xuất các descriptor bất biến (như SIFT), bài toán trung tâm tiếp theo là **khớp các đặc trưng giữa hai ảnh (feature matching)** và **kiểm chứng các cặp tương ứng đó có nhất quán về mặt hình học hay không**. Ngay cả những descriptor được thiết kế tốt vẫn tạo ra các cặp khớp mơ hồ trên kết cấu lặp lại và các cặp khớp sai ("outliers" — điểm ngoại lai) khi có thay đổi góc nhìn, ánh sáng hoặc nền cảnh rối.

Bài giảng này trình bày trọn vẹn quy trình khớp đặc trưng và kiểm chứng hình học: động lực dùng đặc trưng cục bộ và phép so khớp vét cạn; khoảng cách Sum of Squared Differences (SSD) so với Nearest Neighbor Distance Ratio (NNDR); đánh giá ngưỡng bằng True/False Positives và đường cong ROC; tìm kiếm láng giềng gần nhất xấp xỉ quy mô lớn (cây K-D, Best-Bin-First, cây $k$-means phân cấp, FLANN và FAISS); mô hình hóa phép biến đổi homography 2D và Direct Linear Transform (DLT); loại bỏ ngoại lai bền vững bằng RANSAC (cho khớp đường thẳng, tịnh tiến 2D và homography, kèm minh họa OpenCV); cùng các ứng dụng thực tế từ tái tạo 3D đến tìm kiếm ảnh trên web dựa trên nội dung.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao các bộ mô tả đặc trưng cục bộ (ví dụ SIFT) cho phép khớp ảnh qua biến đổi góc nhìn và ngoại cảnh, và vì sao khớp SSD vét cạn dễ gặp mơ hồ trên cấu trúc lặp lại;
- tính và diễn giải **Nearest Neighbor Distance Ratio (NNDR)** và giải thích vì sao NNDR nhỏ cho thấy một cặp khớp đáng tin cậy;
- dựng và diễn giải **đường cong ROC** ($\mathrm{TPR}$ theo $\mathrm{FPR}$) khi thay đổi ngưỡng khoảng cách của bộ khớp;
- đối chiếu tìm kiếm **cây K-D** chính xác (và hạn chế ở số chiều $> 20$) với **Best-Bin-First**, **cây $k$-means phân cấp**, **FLANN** và **FAISS**;
- thiết lập phép biến đổi **homography** 2D (ma trận $3 \times 3$) và tính nó từ $\ge 4$ cặp điểm tương ứng bằng **Direct Linear Transform (DLT)** và SVD;
- lần theo từng bước của **RANSAC** cho khớp đường thẳng, căn chỉnh tịnh tiến 2D và ước lượng homography, bao gồm bước tinh chỉnh bình phương tối thiểu cuối cùng trên toàn bộ inliers.

**Lộ trình.**

1. Vì sao dùng đặc trưng cục bộ, và so khớp vét cạn (§1).
2. Đo khoảng cách bộ mô tả: SSD và phép thử tỉ số (§2).
3. Đánh giá bộ so khớp: dương tính thật và giả, đường ROC (§3).
4. Các chiến lược so khớp và tìm láng giềng gần nhất nhanh (§4).
5. Homography và cách tính bằng DLT (§5).
6. Loại các cặp khớp sai bằng RANSAC (§6).
7. Ứng dụng: so khớp vật thể, ảnh toàn cảnh, AR, tìm kiếm ảnh (§7).
8. Code Python cho NNDR, ROC và RANSAC (§8, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/local-features|Bài 3.1]] (điểm khóa và SIFT). Bạn cần khoảng cách bình phương giữa hai vectơ và phép nhân ma trận 3×3 với vectơ.

## 1. Động lực và khớp đặc trưng cục bộ

### 1.1 Vì sao cần đặc trưng cục bộ?

(S1–S5)

Bộ slide mở đầu bằng việc trích dẫn Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 làm tài liệu nền tảng (S1–S2). Bài toán mở đầu là **khớp ảnh (image matching)** (S3):

- Cho hai bức ảnh do hai khách du lịch khác nhau chụp (minh họa bằng hai ảnh Đài phun nước Trevi với góc nhìn, khung cắt và ánh sáng khác nhau), *làm sao khẳng định được hai bức ảnh này chụp cùng một địa điểm du lịch?* (S3).
- Thống kê ảnh toàn cục thất bại khi góc nhìn thay đổi, có che khuất một phần hoặc nhiễu nền, trong khi **đặc trưng cục bộ (local features)** — như **SIFT (Scale Invariant Feature Transform)** — mô tả các vùng lân cận nhỏ, có tính lặp lại quanh các keypoint đã phát hiện (S4).
- Slide 4 minh họa quy trình tạo descriptor SIFT: các keypoint có hướng được phát hiện trên ảnh, cắt thành các mảng ảnh có hướng đã chuẩn hóa, biểu diễn bằng gradient ảnh $16 \times 16$ có trọng số Gauss, rồi tổng hợp thành lưới $4 \times 4$ gồm các histogram hướng 8 ngăn (keypoint descriptor) (S4).
- Slide 5 minh họa trực tiếp việc khớp mảng ảnh cục bộ: một đặc trưng tròn/có hướng trên bìa sách *Multiple View Geometry* khớp đúng với mảng cục bộ tương ứng trên chính cuốn sách đó khi nằm xoay và thu nhỏ trong một cảnh bàn học lộn xộn (S5).

### 1.2 Khớp đặc trưng vét cạn (Exhaustive feature matching)

(S6)

Cho một feature descriptor trong ảnh $I_1$, việc tìm cặp khớp tốt nhất trong ảnh $I_2$ gồm hai bước khái niệm (S6):

1. Định nghĩa một **hàm khoảng cách (distance function)** để so sánh hai descriptor.
2. Kiểm tra **tất cả** các đặc trưng trong $I_2$ và chọn đặc trưng có **khoảng cách nhỏ nhất** (**tìm kiếm vét cạn — exhaustive search**).

Slide 6 minh họa thách thức này qua hàng rào gỗ trắng: một mảng chọn trên một thanh rào ở $I_1$ giống với rất nhiều thanh rào lặp lại (cũng như các cấu trúc chữ nhật khác) trong $I_2$, báo trước lý do độ tương đồng descriptor thô dễ gây mơ hồ (S6).

## 2. Khoảng cách đặc trưng: SSD so với Ratio Distance

(S7–S8)

Làm thế nào để định nghĩa sự khác biệt giữa hai feature descriptor $f_1$ và $f_2$? (S7–S8):

- **Cách đơn giản — $\mathrm{SSD}(f_1, f_2)$** (S7): tính **tổng bình phương sai khác (Sum of Squared Differences)** giữa các thành phần tương ứng của hai vector descriptor. Tuy nhiên, SSD có thể cho điểm thấp (tưởng là "tốt") cho **những cặp khớp rất mơ hồ (sai)** — ví dụ ghép đặc trưng $f_1$ trên một thanh rào ở $I_1$ với nhầm thanh rào $f_2$ ở $I_2$ vì các thanh rào lặp lại trông gần như y hệt nhau (S7).
- **Cách tốt hơn — ratio distance (khoảng cách tỷ lệ)** (S8): so sánh cặp khớp SSD tốt nhất $f_2$ với cặp khớp SSD **tốt thứ hai** $f_2'$ trong $I_2$:

$$
\text{ratio distance} = \frac{\mathrm{SSD}(f_1, f_2)}{\mathrm{SSD}(f_1, f_2')}
$$

trong đó $f_2$ là đặc trưng khớp SSD tốt nhất với $f_1$ trong $I_2$, còn $f_2'$ là đặc trưng khớp SSD tốt thứ hai với $f_1$ trong $I_2$ (S8).

> [!note] Bổ sung (Supplementary) — Làm rõ câu chữ trên Slide 8
> Slide 8 có dòng *"Give small values for ambiguous matches"* (cho giá trị nhỏ với các cặp khớp mơ hồ), đây là một lỗi diễn đạt nhỏ trên slide khi đối chiếu với hình minh họa hàng rào và Slide 12. Về mặt toán học, khi một cặp khớp bị **mơ hồ** (như hai thanh rào gần như giống hệt nhau $f_2$ và $f_2'$), $\mathrm{SSD}(f_1, f_2) \approx \mathrm{SSD}(f_1, f_2')$, nên tỷ lệ này **lớn** (xấp xỉ $1$). Ngược lại, khi láng giềng gần nhất **đặc trưng / rõ ràng (unambiguous)**, $\mathrm{SSD}(f_1, f_2) \ll \mathrm{SSD}(f_1, f_2')$, nên tỷ lệ này **nhỏ**. Slide 12 xác nhận rõ quy tắc chuẩn: *"If NNDR is small, nearest neighbor is a good match."* (Nếu NNDR nhỏ, láng giềng gần nhất là một cặp khớp tốt.)
>
> **Ví dụ số minh họa.** Giả sử descriptor truy vấn $f_1$ có $\mathrm{SSD}(f_1, f_2) = 0.0010$ tới láng giềng gần nhất:
> - Trên một mảng địa danh **đặc trưng**, nơi mảng tốt thứ hai có $\mathrm{SSD}(f_1, f_2') = 0.6100$, tỷ lệ là $0.0010 / 0.6100 \approx 0.002 \ll 0.7$ (được chấp nhận).
> - Trên một thanh rào **lặp lại**, nơi thanh rào tốt thứ hai có $\mathrm{SSD}(f_1, f_2') = 0.0012$, tỷ lệ là $0.0010 / 0.0012 \approx 0.833 \ge 0.7$ (bị loại vì mơ hồ).

> [!question]- Tự kiểm tra — phép thử tỉ số
> Một bộ mô tả truy vấn có SSD 20 tới láng giềng gần nhất và 50 tới láng giềng gần thứ hai. NNDR bằng bao nhiêu, và cặp khớp có được giữ với ngưỡng 0.7 không? *20/50 = 0.4 < 0.7: giữ, vì cặp tốt nhất rõ ràng tốt hơn cặp về nhì. Với 45 và 50 tỉ số là 0.9: loại vì mơ hồ (S8, S12).*

## 3. Đánh giá bộ khớp đặc trưng

### 3.1 Ngưỡng cố định, True Positives và False Positives

(S9–S10)

Để đánh giá hiệu năng của một bộ khớp đặc trưng (S9), xét các cặp tương ứng ứng viên giữa hai ảnh Đài phun nước Trevi được gán nhãn khoảng cách đặc trưng: **$50$**, **$75$**, và **$200$** (S9–S10). Đối chiếu với nhãn chuẩn (ground truth), khoảng cách $50$ và $75$ là các **true matches (khớp đúng)**, trong khi khoảng cách $200$ là một **false match (khớp sai)** nối hai vùng không liên quan (S10).

Việc dùng một ngưỡng khoảng cách cố định tạo ra sự đánh đổi tất yếu (S10):

- **True positives (TP — dương tính đúng):** số cặp khớp phát hiện được là đúng. Tăng ngưỡng khoảng cách giúp tăng TP (thu được nhiều cặp khớp đúng hơn), trong khi hạ ngưỡng có thể bỏ sót cặp khớp đúng.
- **False positives (FP — dương tính giả):** số cặp khớp phát hiện được nhưng sai. Hạ ngưỡng giúp giảm thiểu FP, trong khi tăng ngưỡng sẽ cho lọt các cặp khớp sai như cặp có khoảng cách $200$.

### 3.2 Đường cong ROC

(S11)

Thay vì chọn một ngưỡng tùy ý, hiệu năng bộ khớp trên **mọi** ngưỡng được tóm tắt bằng **đường cong ROC (Receiver Operating Characteristic)** (S11), vẽ hai tỷ lệ đã chuẩn hóa:

$$
\text{true positive rate (TPR)} = \frac{\text{\# true positives}}{\text{\# matching features (positives)}}
$$

$$
\text{false positive rate (FPR)} = \frac{\text{\# false positives}}{\text{\# unmatched features (negatives)}}
$$

Slide 11 trước hết minh họa một điểm làm việc tại $(\mathrm{FPR} = 0.1,\ \mathrm{TPR} = 0.7)$ nằm cao hơn nhiều so với đường chéo $y = x$ (đoán ngẫu nhiên), sau đó vẽ toàn bộ đường cong ROC màu xanh lục nối từ $(0, 0)$ qua $(0.1, 0.7)$ tới $(1, 1)$ khi ngưỡng khoảng cách nới dần từ $0$ đến $\infty$ (S11).

> [!note] Bổ sung (Supplementary) — Đường cong ROC so với Precision–Recall
> Trong [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]], truy xuất văn bản được đánh giá bằng đường cong **Precision–Recall (PR)** thay vì ROC. Cả hai đều thay đổi ngưỡng điểm/khoảng cách:
> - **ROC** vẽ $\mathrm{TPR}$ ($= \text{Recall}$) theo $\mathrm{FPR} = FP / (FP + TN)$, chuẩn hóa khớp đúng và khớp sai theo tổng số phần tử thực sự tương ứng của từng lớp.
> - **Precision–Recall** vẽ $\text{Precision} = TP / (TP + FP)$ theo $\text{Recall} = TP / (TP + FN)$, hoàn toàn bỏ qua $TN$.
>
> Khi đánh giá bộ khớp đặc trưng trên một tập cặp keypoint chuẩn khá cân bằng, ROC là lựa chọn tiêu chuẩn (Szeliski, Chương 7, §7.1.3). Khi số cặp không khớp áp đảo số cặp khớp thật (ví dụ khớp mọi cặp trên kho ảnh lớn), đường cong Precision–Recall thường được ưu tiên hơn vì $TN$ khổng lồ khiến $\mathrm{FPR}$ luôn rất nhỏ ngay cả khi có nhiều khớp sai.
>
> **Bảng quét ngưỡng minh họa.** Mở rộng ví dụ Đài phun nước Trevi (S10) với $4$ khớp đúng ở khoảng cách $\{50, 75, 110, 160\}$ và $3$ cặp không khớp ở $\{130, 200, 240\}$:
> - Tại ngưỡng $t = 110$: $TP = 3, FP = 0 \implies (\mathrm{FPR}, \mathrm{TPR}) = (0.00, 0.75)$.
> - Tại ngưỡng $t = 160$: $TP = 4, FP = 1 \implies (\mathrm{FPR}, \mathrm{TPR}) = (0.33, 1.00)$.
> - Tại ngưỡng $t = 240$: $TP = 4, FP = 3 \implies (\mathrm{FPR}, \mathrm{TPR}) = (1.00, 1.00)$.

> [!question]- Tự kiểm tra — đánh giá bộ so khớp
> Định nghĩa TPR và FPR. Một điểm trên đường ROC biểu diễn gì? *TPR = TP / (TP + FN), tỉ lệ cặp khớp đúng được chấp nhận; FPR = FP / (FP + TN), tỉ lệ cặp khớp sai được chấp nhận. Mỗi điểm ứng với một ngưỡng khoảng cách; quét ngưỡng sẽ vẽ ra đường cong (S9–S11).*

## 4. Chiến lược khớp, tìm kiếm láng giềng nhanh và ngoại lai

### 4.1 Ba chiến lược khớp đặc trưng

(S12)

Slide 12 tổng kết ba chiến lược quyết định để chọn cặp khớp từ khoảng cách descriptor (S12):

1. **Khớp theo ngưỡng (Threshold match):** trả về tất cả vector đặc trưng có khoảng cách nhỏ hơn một ngưỡng cho trước.
2. **Láng giềng gần nhất (Nearest neighbor):** trả về vector đặc trưng duy nhất có khoảng cách nhỏ nhất.
3. **Tỷ lệ khoảng cách láng giềng gần nhất (Nearest neighbor distance ratio — NNDR):**

$$
\mathrm{NNDR} = \frac{\mathrm{SSD}(f_1, f_2)}{\mathrm{SSD}(f_1, f_2')}
$$

Nếu **NNDR nhỏ**, láng giềng gần nhất $f_2$ là một cặp khớp tốt (đặc trưng rõ ràng) (S12).

### 4.2 Tìm kiếm láng giềng gần nhất hiệu quả và các ngoại lai còn sót

(S13–S15)

Tìm kiếm láng giềng gần nhất vét cạn rất tốn chi phí tính toán khi mỗi ảnh có hàng nghìn keypoint (hoặc cơ sở dữ liệu có hàng triệu descriptor) (S13). Bài giảng liệt kê ba nhóm thuật toán/thư viện tăng tốc (S13):

- **Cây tìm kiếm đa chiều (K-D Trees & tìm kiếm Best-Bin-First):** phân hoạch không gian descriptor đệ quy theo các trục tọa độ. Tuy nhiên, slide lưu ý rõ rằng **cây K-D không hiệu quả hơn tìm kiếm vét cạn khi số chiều lớn, ví dụ $> 20$** (S13).
- **Cây $k$-means phân cấp (Hierarchical $k$-means tree):** phân cụm đệ quy các descriptor thành $k$ cây con (S13).
- **Thư viện tìm kiếm láng giềng gần nhất xấp xỉ (ANN):** **FLANN** (Fast Library for Approximate Nearest Neighbors) và **FAISS** (Facebook AI Similarity Search) (S13).

Ngay cả khi đã tìm khớp nhanh và lọc bằng NNDR, vẫn tồn tại mâu thuẫn căn bản giữa **tính phân biệt (distinctiveness) và tính bất biến (invariance)** (S13):

> **Vấn đề:** Ngay cả khi chọn cặp khớp tốt nhất, việc khớp đặc trưng vẫn tạo ra **rất nhiều (vô số) cặp khớp sai — "outliers" (ngoại lai)** (S13).

Các slide 14–15 minh họa điều này trên cặp ảnh hành lang từ hai góc camera (`Camera A`, `Camera B`) (S14–S15):

- **Điểm đỏ (Red points):** các điểm không có cặp khớp "tốt" ở ảnh kia khi đo bằng NNDR (S14–S15).
- **Điểm xanh dương (Blue points):** các điểm *vượt qua* được NNDR (có tỷ lệ được coi là "tốt"), nhưng cặp khớp lại **sai** — nối hai điểm không thực sự tương ứng với nhau trong thế giới 3D (S14–S15).
- **Điểm vàng (Yellow points):** các cặp khớp thực sự **đúng**, giúp ghép hai ảnh hành lang thành một ảnh toàn cảnh khớp nhau (phía dưới S15).

> [!note] Bổ sung (Supplementary) — Vì sao cây K-D suy giảm ở số chiều $> 20$, và các họ ANN khác
> Descriptor SIFT chuẩn có $D = 128$ chiều (lớn hơn nhiều so với $20$). Trong không gian nhiều chiều, khoảng cách từ điểm truy vấn tới láng giềng gần nhất xấp xỉ khoảng cách tới nhiều điểm khác, nên siêu cầu tìm kiếm của cây K-D chính xác cắt qua hầu hết các ô chia theo trục và thoái hóa thành duyệt gần như toàn bộ $O(N)$ điểm.
> - **Best-Bin-First (BBF)** (Beis & Lowe, 1997) cải tiến tìm kiếm trên cây K-D bằng hàng đợi ưu tiên sắp xếp các nhánh chưa thăm theo khoảng cách tới siêu phẳng chia, và dừng sau một ngân sách số lần kiểm tra lá cố định (tương ứng tham số `checks = 50` trong FLANN ở S34).
> - **Cây $k$-means phân cấp** (như trong Vocabulary Trees / FLANN) phân cụm theo phân bố dữ liệu thực tế thay vì ép chia theo trục tọa độ.
> - Trong các hệ thống truy xuất ảnh quy mô lớn, **Locality-Sensitive Hashing (LSH)** và chỉ mục đảo kết hợp lượng tử hóa tích (IVF/PQ, như trong FAISS) là những lựa chọn ANN bổ trợ khi chưa cần khoảng cách chính xác trước bước kiểm chứng hình học.

> [!question]- Tự kiểm tra — tìm kiếm nhanh
> Vì sao không dùng cây K-D chính xác cho bộ mô tả SIFT 128 chiều? *Cây K-D chính xác mất lợi thế khi số chiều vượt khoảng 20; thay vào đó dùng các phương pháp xấp xỉ (Best-Bin-First, cây $k$-means phân cấp, FLANN, FAISS) (S13).*

## 5. Ước lượng Homography và Direct Linear Transform (DLT)

### 5.1 Homography 2D

(S16)

Để tách các cặp tương ứng đúng khỏi các ngoại lai sai ("điểm xanh dương"), ta cần một **mô hình hình học** liên hệ giữa hai góc nhìn (S16). Một **homography** là một phép biến đổi xạ ảnh biểu diễn bằng **ma trận $3 \times 3$** $H$ ánh xạ các điểm trong ảnh này sang các điểm tương ứng trong ảnh kia (S16):

- Về mặt hình học, homography áp dụng khi hai camera quan sát cùng một **bề mặt phẳng** hoặc chỉ **xoay thuần túy** quanh tâm quang học (minh họa trên S16 bằng Camera A, Camera B và lưới vuông nghiêng biến dạng thành tứ giác phối cảnh) (S16).

### 5.2 Direct Linear Transform (DLT)

(S17)

Trong tọa độ thuần nhất (homogeneous coordinates), phép homography liên hệ các điểm tương ứng $x_i = (x_i, y_i, 1)^T$ và $x_i' = (x_i', y_i', 1)^T$ sai khác một hệ số tỷ lệ vô hướng: $x' = H x$ (hay $x' \propto H x$), tương đương điều kiện tích có hướng (S17):

$$
x_i' = H x_i, \quad i \in \{1, \dots, n\} \qquad \Longrightarrow \qquad x_i' \times H x_i = 0
$$

Thuật toán **Direct Linear Transform (DLT)** tính $H$ theo 5 bước (S17):

1. Lấy **ít nhất $4$ cặp điểm tương ứng** giữa hai góc nhìn.
2. Với mỗi cặp điểm $(x_i, y_i) \leftrightarrow (x_i', y_i')$, lập một ma trận thành phần **$A_i$ kích thước $2 \times 9$**.
3. Ghép thành ma trận $A$ kích thước **$8 \times 9$** (với $4$ điểm) hoặc **$2n \times 9$** (với $n \ge 4$ điểm).
4. Áp dụng **Phân tích giá trị kỳ dị (Singular Value Decomposition — SVD)**:

$$
A = U D V^T
$$

5. Giả sử các phần tử trên đường chéo của $D$ được sắp xếp theo thứ tự **giảm dần**, **cột cuối cùng của $V$** chính là vector nghiệm $h$ ($9 \times 1$). Biến đổi hình dạng $h$ thành ma trận $H$ kích thước $3 \times 3$ (S17).

Cụ thể, với $4$ cặp điểm tương ứng, hệ phương trình tuyến tính thuần nhất $A h = 0$ trên Slide 17 được viết là (S17):

$$
\begin{bmatrix}
-x_1 & -y_1 & -1 & 0 & 0 & 0 & x_1 x_1' & y_1 x_1' & x_1' \\
0 & 0 & 0 & -x_1 & -y_1 & -1 & x_1 y_1' & y_1 y_1' & y_1' \\
-x_2 & -y_2 & -1 & 0 & 0 & 0 & x_2 x_2' & y_2 x_2' & x_2' \\
0 & 0 & 0 & -x_2 & -y_2 & -1 & x_2 y_2' & y_2 y_2' & y_2' \\
-x_3 & -y_3 & -1 & 0 & 0 & 0 & x_3 x_3' & y_3 x_3' & x_3' \\
0 & 0 & 0 & -x_3 & -y_3 & -1 & x_3 y_3' & y_3 y_3' & y_3' \\
-x_4 & -y_4 & -1 & 0 & 0 & 0 & x_4 x_4' & y_4 x_4' & x_4' \\
0 & 0 & 0 & -x_4 & -y_4 & -1 & x_4 y_4' & y_4 y_4' & y_4'
\end{bmatrix}
\begin{bmatrix}
h_1 \\ h_2 \\ h_3 \\ h_4 \\ h_5 \\ h_6 \\ h_7 \\ h_8 \\ h_9
\end{bmatrix}
= 0
\quad \Longrightarrow \quad
H =
\begin{bmatrix}
h_1 & h_2 & h_3 \\
h_4 & h_5 & h_6 \\
h_7 & h_8 & h_9
\end{bmatrix}
$$

> [!note] Bổ sung (Supplementary) — Bậc tự do và Normalized DLT
> - **Vì sao cần 4 điểm?** Ma trận $H$ kích thước $3 \times 3$ có $9$ phần tử, nhưng vì $H$ và $\lambda H$ ($\lambda \ne 0$) cho cùng một phép chiếu thuần nhất, $H$ chỉ có **$8$ bậc tự do**. Mỗi cặp điểm tương ứng đóng góp $2$ hàng độc lập tuyến tính vào $A$ (hàng thứ ba từ tích có hướng là tổ hợp tuyến tính của hai hàng đầu), nên **$4$ cặp điểm không thẳng hàng** cho đủ $8$ phương trình — tập tối thiểu để giải $H$ sai khác một hằng số tỷ lệ.
> - **Vì sao SVD cực tiểu hóa sai số đại số:** Khi $n > 4$ và dữ liệu có nhiễu, $A h = 0$ không có nghiệm chính xác tuyệt đối; SVD tìm vector đơn vị $h$ ($\|h\|_2 = 1$) cực tiểu hóa $\|A h\|_2$, đó chính là vector kỳ dị phải ứng với giá trị kỳ dị nhỏ nhất $\sigma_9$ (cột cuối của $V$).
> - **Normalized DLT (Hartley, 1997):** Tọa độ pixel thô (ví dụ $x, y \sim 10^3$) khiến $x_i x_i' \sim 10^6$ trong khi $-1$ chỉ cỡ $O(1)$, làm ma trận $A$ bị điều kiện hóa kém. Trước khi chạy SVD, DLT chuẩn hóa (như trong code ở Mục 8) tịnh tiến và co giãn mỗi tập điểm sao cho trọng tâm tại $(0, 0)$ và khoảng cách trung bình tới gốc bằng $\sqrt{2}$, giải $\tilde{H}$ trên tọa độ đã chuẩn hóa, rồi giải chuẩn hóa bằng $H = T_2^{-1} \tilde{H} T_1$.

### 5.3 Ứng dụng của Homography: hiệu chỉnh phối cảnh và thực tế tăng cường

(S18–S20)

Các slide 18–20 trình bày hai ứng dụng kinh điển của phép biến đổi homography (S18–S20):

- **Loại bỏ / hiệu chỉnh biến dạng phối cảnh (Perspective removal / correction)** (S18, trích nguồn Hartley & Zisserman): ánh xạ bốn góc của mặt tiền tòa nhà gạch bị chụp nghiêng về một hình chữ nhật thẳng đứng giúp chỉnh lại thành góc nhìn trực diện.
- **Ước lượng tư thế camera (Camera pose estimation) từ các điểm đồng phẳng cho Thực tế tăng cường (AR)** (S19–S20): phát hiện các góc bàn cờ đồng phẳng hoặc thẻ đánh dấu (fiducial marker) hình vuông cho phép khôi phục homography/tư thế camera và đặt nhân vật 3D ảo bám chính xác trên mặt thẻ trong video trực tiếp.

> [!question]- Tự kiểm tra — homography
> Homography có bao nhiêu ẩn, và cần bao nhiêu cặp điểm tương ứng? *Một ma trận 3×3 xác định sai khác một hệ số tỉ lệ có 8 bậc tự do; mỗi cặp tương ứng cho 2 phương trình, nên cần ít nhất 4 cặp (S16–S17).* Vì sao chỉ DLT là chưa đủ? *Nó dùng mọi cặp tương ứng, nên chỉ một cặp khớp sai cũng có thể làm hỏng $H$ (S17, S21).*

## 6. Loại bỏ ngoại lai với RANSAC

### 6.1 Loại bỏ ngoại lai trong không gian đặc trưng và nguyên lý bỏ phiếu RANSAC

(S21–S23)

Quay lại ví dụ hành lang (S21): *Ta có thể tính trực tiếp $H$ từ tất cả các điểm vượt qua NNDR ("điểm xanh dương") bằng DLT không?* **Không!** DLT bình phương tối thiểu / SVD rất nhạy với sai số lớn, và vẫn còn quá nhiều điểm ngoại lai (S21).

**RANSAC (RANdom SAmple Consensus)**, do Fischler & Bolles (1981) đề xuất, giải quyết vấn đề này thông qua một **cơ chế bỏ phiếu (voting scheme)** (S22–S23):

- **Ý tưởng cốt lõi:** Không để tất cả các mẫu cùng tham gia ước lượng mô hình ngay từ đầu; thay vào đó, chỉ cho **một tập con ngẫu nhiên tối thiểu các điểm** đề xuất mô hình, rồi để các điểm còn lại bỏ phiếu xem chúng có đồng thuận với mô hình đó hay không (S22).
- **Thuật toán RANSAC tổng quát** (S23):
  1. **Sample (Lấy mẫu):** chọn ngẫu nhiên số điểm tối thiểu cần thiết để khớp mô hình.
  2. **Solve (Giải):** tính các tham số mô hình từ các điểm vừa lấy mẫu.
  3. **Score (Chấm điểm):** tính tỷ lệ/số lượng **inliers (điểm đồng thuận)** nằm trong một ngưỡng sai số định trước quanh mô hình.
  - **Lặp lại** các bước 1–3 cho đến khi tìm được mô hình tốt nhất với độ tin cậy cao (S23).

### 6.2 Minh họa khớp đường thẳng và tịnh tiến 2D

(S24–S32)

Các slide 24–27 minh họa từng bước RANSAC trên bài toán **khớp đường thẳng 2D** (S24–S27):

- **Mẫu tối thiểu (`#=2`):** chọn ngẫu nhiên $2$ điểm (màu xanh lục) (S24).
- **Giải:** dựng đường thẳng đi qua $2$ điểm xanh lục đó (S25).
- **Chấm điểm:** đếm tất cả các điểm nằm trong dải dung sai vuông góc $\pm \delta$ quanh đường thẳng (màu xanh dương); lần lấy mẫu đầu tiên đạt $N_I = 6$ inliers (S26).
- **Lặp lại:** rút một cặp điểm xanh lục khác trùng với cụm điểm thẳng hàng chính làm tăng tập đồng thuận lên $N_I = 14$ inliers (S27).

Các slide 28–32 minh họa cùng nguyên lý đó cho bài toán **căn chỉnh tịnh tiến 2D** trên cặp ảnh tòa nhà ngoài trời (S28–S32):

- Một phép tịnh tiến 2D $(t_x, t_y)$ chỉ cần **một cặp tương ứng** (`#=1`, mũi tên xanh lục) (S28).
- Ở lần thử đầu tiên, mũi tên xanh lục (ngoại lai) chỉ đồng thuận với $1$ vector khác (**$2$ inliers**) (S29).
- Khi lấy trúng một cặp tương ứng đúng trên tòa nhà, ta thu được **$5$ inliers** (mũi tên xanh lục cộng $4$ mũi tên vàng nhất quán) (S30–S31).
- Cuối cùng, các ngoại lai (mũi tên đỏ) bị loại bỏ và hệ thống tính **vector tịnh tiến trung bình trên toàn bộ các inliers** (các mũi tên xanh dương/xanh lục) (S32).

### 6.3 RANSAC ước lượng Homography và quy trình OpenCV

(S33–S35)

Để ước lượng **ma trận homography $3 \times 3$ $H$** bằng RANSAC (S33):

```mermaid
flowchart TD
    A["Candidate matches from NNDR"] --> B["1. Randomly sample 4 feature pairs"]
    B --> C["2. Compute exact H using DLT"]
    C --> D["3. Count inliers: SSD(p'_i, H p_i) < eps"]
    D --> E{"Largest inlier count?"}
    E -- Yes --> F["Update best H and inlier set"]
    E -- No --> G{"More iterations?"}
    F --> G
    G -- Yes --> B
    G -- No --> H["Re-compute least-squares H on all inliers"]
```

1. **Vòng lặp RANSAC** (S33):
   1. Chọn ngẫu nhiên **bốn cặp đặc trưng**.
   2. Tính homography $H$ (chính xác) bằng **Direct Linear Transform (DLT)**.
   3. Tìm các inliers thỏa mãn $\mathrm{SSD}(p_i', H p_i) < \epsilon$.
   4. Giữ lại $H$ nếu nó đạt **số lượng inliers lớn nhất** từ đầu đến giờ.
2. **Tinh chỉnh cuối cùng:** **tính lại ước lượng $H$ theo bình phương tối thiểu trên toàn bộ tập inliers** (S33).

> [!note] Bổ sung (Supplementary) — Chọn số vòng lặp RANSAC
> Giả sử tỷ lệ inliers thực tế trong các cặp ứng viên là $w \in (0, 1)$, và mỗi giả thuyết tối thiểu cần $s$ cặp tương ứng ($s = 1$ cho tịnh tiến, $s = 2$ cho đường thẳng 2D, $s = 4$ cho homography). Xác suất để một lần rút ngẫu nhiên $s$ cặp đều là inlier là $w^s$, do đó xác suất cả $N$ lần thử độc lập đều dính ít nhất một ngoại lai là $(1 - w^s)^N$. Để xác suất thất bại này nhỏ hơn $1 - p$ (với độ tin cậy mong muốn $p$, ví dụ $p = 0.99$), ta cần:
> $$
> N = \left\lceil \frac{\log(1 - p)}{\log(1 - w^s)} \right\rceil
> $$
> Ví dụ, với $50\%$ inliers ($w = 0.5$) và $p = 0.99$: tịnh tiến 2D ($s = 1$) chỉ cần $N = \lceil \log(0.01)/\log(0.5) \rceil = 7$ lần thử, trong khi homography ($s = 4$) cần $N = \lceil \log(0.01)/\log(1 - 0.0625) \rceil = 72$ lần thử. Lưu ý thêm rằng **Biến đổi Hough tổng quát (Generalized Hough Transform)** — gom cụm phiếu bầu vào các ô tham số tỷ lệ, hướng và tịnh tiến (như trong nhận dạng vật thể bằng SIFT của Lowe) — là một cơ chế bỏ phiếu hình học bổ trợ khi có nhiều vật thể hoặc tỷ lệ ngoại lai quá cao khiến lấy mẫu tối thiểu thuần túy tốn kém.

**Minh họa cài đặt trong OpenCV (S34–S35).** Các slide 34–35 trình bày đoạn mã Python/OpenCV hoàn chỉnh kết hợp SIFT, tìm kiếm ANN bằng cây K-D trong FLANN, kiểm tra tỷ lệ NNDR của Lowe và ước lượng homography bằng RANSAC (đoạn mã tham khảo khớp với S34–S35, không chạy độc lập vì cần OpenCV và ảnh đầu vào):

```text
sift = cv2.SIFT_create()
kp1, des1 = sift.detectAndCompute(img1, None)
kp2, des2 = sift.detectAndCompute(img2, None)

FLANN_INDEX_KDTREE = 0
index_params = dict(algorithm=FLANN_INDEX_KDTREE, trees=5)
search_params = dict(checks=50)
flann = cv2.FlannBasedMatcher(index_params, search_params)
matches = flann.knnMatch(des1, des2, k=2)

good = []
for m, n in matches:
    if m.distance < 0.7 * n.distance:
        good.append(m)

MIN_MATCH_COUNT = 10
if len(good) > MIN_MATCH_COUNT:
    src_pts = np.float32([kp1[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst_pts = np.float32([kp2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    M, mask = cv2.findHomography(src_pts, dst_pts, cv.RANSAC, 5.0)
    matchesMask = mask.ravel().tolist()
    h, w = img1.shape
    pts = np.float32([[0, 0], [0, h - 1], [w - 1, h - 1], [w - 1, 0]]).reshape(-1, 1, 2)
    dst = cv2.perspectiveTransform(pts, M)
    img2 = cv2.polylines(img2, [np.int32(dst)], True, 255, 3, cv.LINE_AA)

draw_params = dict(matchColor=(0, 255, 0), singlePointColor=None,
                   matchesMask=matchesMask, flags=2)
img3 = cv2.drawMatches(img1, kp1, img2, kp2, good, None, **draw_params)
```

- **Trích xuất descriptor và khớp ANN (S34):** `cv2.SIFT_create()` phát hiện keypoint và tính descriptor 128 chiều; `FlannBasedMatcher` dùng `trees = 5` cây K-D ngẫu nhiên với `checks = 50` lần thăm lá để tìm $k = 2$ láng giềng gần nhất `(m, n)` cho mỗi descriptor truy vấn; kiểm tra tỷ lệ của Lowe giữ lại các cặp có `m.distance < 0.7 * n.distance`.
- **Kiểm chứng hình học và định vị vật thể (S35):** nếu có ít nhất `MIN_MATCH_COUNT = 10` cặp vượt qua NNDR, `cv2.findHomography(..., cv.RANSAC, 5.0)` ước lượng homography $3 \times 3$ `M` với ngưỡng sai số tái chiếu $5.0$ pixel và trả về mặt nạ nhị phân `mask` cho các inliers. Biến đổi bốn góc của `img1` bằng `cv2.perspectiveTransform` giúp khoanh vùng vật thể tìm được (hộp bánh *Bastoncini*) trong cảnh mục tiêu rối, và `cv2.drawMatches` chỉ vẽ các cặp inliers màu xanh lục (S35).

> [!question]- Tự kiểm tra — RANSAC
> Liệt kê vòng lặp RANSAC. *Chọn ngẫu nhiên một mẫu tối thiểu (2 điểm cho đường thẳng, 1 cặp cho phép tịnh tiến, 4 cặp cho homography); khớp mô hình; đếm các điểm nằm trong (inlier) theo một dung sai; giữ mô hình có nhiều inlier nhất; cuối cùng khớp lại trên mọi inlier của nó bằng bình phương tối thiểu (S21–S35).*

## 7. Khớp vật thể và các ứng dụng thực tế

(S36–S41)

Khi kết hợp khớp descriptor (NNDR) và kiểm chứng hình học (RANSAC), đặc trưng cục bộ là nền tảng cho hàng loạt ứng dụng thị giác và truy xuất ảnh (S36–S41):

- **SIFT khớp từng phần vật thể (SIFT matching object pieces)** (S36): khớp từng mảng ảnh cắt riêng lẻ (các mảnh cam, vàng, đỏ, xanh lục) vào một bức ảnh toàn cảnh rộng giúp định vị chính xác từng phần bằng khung bao có hướng dù có thay đổi tỷ lệ và nền cảnh phức tạp.
- **Tái tạo 3D thành phố mật độ dày / Structure from Motion (SfM)** (S37): khôi phục đám mây điểm 3D và tư thế camera từ bộ sưu tập lớn các ảnh du lịch.
- **Tìm kiếm ảnh web dựa trên nội dung (Content-based web image search)** (S37): tìm kiếm ảnh ngược (minh họa bằng truy vấn ảnh Lạc Sơn Đại Phật để truy xuất các ảnh tương tự về mặt thị giác và thông tin bách khoa).
- **Phát hiện vật thể trong cảnh đông đúc (crowded scenes)** (S38): khớp cơ sở dữ liệu các vật thể đã biết (ví dụ tàu hỏa đồ chơi, ếch đồ chơi, v.v.) vào cảnh bàn làm việc lộn xộn có nhiều che khuất.
- **Theo dõi vật thể thời gian thực ngay cả khi có che khuất và nhòe chuyển động (motion blur)** (S39): minh họa bằng ORB-SLAM2 / ước lượng tư thế hộp bao 3D của một chiếc hộp trên bàn.
- **Ghép ảnh thành ảnh toàn cảnh (panorama mosaicing)** (S40): ghép nối chuỗi khung hình chồng lấn nhau (vận động viên trượt tuyết xuống dốc) thành một bức ảnh toàn cảnh rộng.
- **Thực tế tăng cường di động (Mobile AR) và phát hiện người đi bộ thời gian thực** (S41): gắn nhãn địa điểm lên cảnh đường phố trên điện thoại và phát hiện/ước lượng khoảng cách tới xe cộ, người đi bộ trong cảnh lái xe đô thị.

## 8. Bổ sung (Supplementary) — Chương trình Python chạy thử (NNDR, ROC và RANSAC)

Đoạn mã Python độc lập dưới đây (chỉ dùng thư viện chuẩn) minh họa:

1. **Khớp SSD và NNDR**, so sánh trường hợp cặp khớp rõ ràng với cặp khớp lặp lại mơ hồ kiểu hàng rào (S7–S8, S12, S34);
2. **Tính các điểm đường cong ROC** $(\mathrm{FPR}, \mathrm{TPR})$ khi quét qua các ngưỡng khoảng cách (S10–S11);
3. **RANSAC tịnh tiến 2D** kèm lấy trung bình trên toàn bộ các inliers (S28–S32);
4. **RANSAC + DLT chuẩn hóa ước lượng Homography** kèm tinh chỉnh DLT bình phương tối thiểu trên toàn bộ các inliers (S17, S33).

```python
import math
import random


def ssd(a, b):
    """Sum of squared differences between two vectors (slide 7)."""
    return sum((x - y) ** 2 for x, y in zip(a, b))


def nndr_match(query, gallery, ratio_thresh=0.7):
    """Nearest Neighbor Distance Ratio test (slides 8, 12, 34)."""
    dists = sorted((ssd(query, g), idx) for idx, g in enumerate(gallery))
    d1, best_idx = dists[0]
    d2, _ = dists[1]
    ratio = d1 / d2 if d2 > 0 else 0.0
    return best_idx, d1, d2, ratio, ratio < ratio_thresh


def roc_points(scored_matches):
    """Compute (FPR, TPR) points across sorted score thresholds (slide 11)."""
    positives = sum(1 for _, is_pos in scored_matches if is_pos)
    negatives = len(scored_matches) - positives
    pts = [(0.0, 0.0)]
    for t in sorted({s for s, _ in scored_matches}):
        tp = sum(1 for s, is_pos in scored_matches if is_pos and s <= t)
        fp = sum(1 for s, is_pos in scored_matches if not is_pos and s <= t)
        pts.append((round(fp / negatives, 2), round(tp / positives, 2)))
    return pts


def jacobi_smallest_eigvec(ata):
    """Unit eigenvector of symmetric matrix ata with smallest eigenvalue."""
    n = len(ata)
    a = [row[:] for row in ata]
    v = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    for _ in range(100):
        p, q, max_val = 0, 1, 0.0
        for i in range(n):
            for j in range(i + 1, n):
                if abs(a[i][j]) > max_val:
                    max_val = abs(a[i][j])
                    p, q = i, j
        if max_val < 1e-12:
            break
        diff = a[q][q] - a[p][p]
        theta = math.pi / 4.0 if abs(diff) < 1e-15 else 0.5 * math.atan2(2.0 * a[p][q], diff)
        c, s = math.cos(theta), math.sin(theta)
        app, aqq, apq = a[p][p], a[q][q], a[p][q]
        a[p][p] = c * c * app - 2.0 * s * c * apq + s * s * aqq
        a[q][q] = s * s * app + 2.0 * s * c * apq + c * c * aqq
        a[p][q] = a[q][p] = 0.0
        for k in range(n):
            if k != p and k != q:
                akp, akq = a[k][p], a[k][q]
                a[k][p] = a[p][k] = c * akp - s * akq
                a[k][q] = a[q][k] = s * akp + c * akq
        for k in range(n):
            vkp, vkq = v[k][p], v[k][q]
            v[k][p] = c * vkp - s * vkq
            v[k][q] = s * vkp + c * vkq
    min_col = min(range(n), key=lambda i: a[i][i])
    return [v[r][min_col] for r in range(n)]


def normalize_points(pts):
    mx = sum(x for x, _ in pts) / len(pts)
    my = sum(y for _, y in pts) / len(pts)
    mean_d = sum(math.hypot(x - mx, y - my) for x, y in pts) / len(pts)
    s = math.sqrt(2.0) / mean_d if mean_d > 1e-12 else 1.0
    T = [[s, 0.0, -s * mx], [0.0, s, -s * my], [0.0, 0.0, 1.0]]
    return [(s * (x - mx), s * (y - my)) for x, y in pts], T


def mat_mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]


def dlt_homography(src_pts, dst_pts):
    """Normalized DLT homography solver (slides 17, 33)."""
    s_norm, T1 = normalize_points(src_pts)
    d_norm, T2 = normalize_points(dst_pts)
    rows = []
    for (x, y), (xp, yp) in zip(s_norm, d_norm):
        rows.append([-x, -y, -1.0, 0.0, 0.0, 0.0, x * xp, y * xp, xp])
        rows.append([0.0, 0.0, 0.0, -x, -y, -1.0, x * yp, y * yp, yp])
    ata = [[sum(r[i] * r[j] for r in rows) for j in range(9)] for i in range(9)]
    h = jacobi_smallest_eigvec(ata)
    Hn = [h[0:3], h[3:6], h[6:9]]
    s2 = T2[0][0]
    T2_inv = [[1.0 / s2, 0.0, -T2[0][2] / s2], [0.0, 1.0 / s2, -T2[1][2] / s2], [0.0, 0.0, 1.0]]
    H = mat_mul(mat_mul(T2_inv, Hn), T1)
    if abs(H[2][2]) > 1e-12:
        H = [[v / H[2][2] for v in row] for row in H]
    return H


def project(H, pt):
    x, y = pt
    w = H[2][0] * x + H[2][1] * y + H[2][2]
    if abs(w) < 1e-12:
        return (1e9, 1e9)
    return ((H[0][0] * x + H[0][1] * y + H[0][2]) / w,
            (H[1][0] * x + H[1][1] * y + H[1][2]) / w)


# 1. NNDR comparison: distinctive vs. repetitive fence (slides 7-8, 12, 34)
q = [0.90, 0.10, 0.40, 0.20]
gallery_distinct = [[0.88, 0.12, 0.39, 0.21], [0.20, 0.80, 0.10, 0.70], [0.40, 0.50, 0.20, 0.60]]
gallery_fence = [[0.88, 0.12, 0.39, 0.21], [0.88, 0.12, 0.40, 0.22], [0.10, 0.90, 0.20, 0.80]]
_, d1a, d2a, ra, oka = nndr_match(q, gallery_distinct)
_, d1b, d2b, rb, okb = nndr_match(q, gallery_fence)
print(f"Distinctive: SSD1={d1a:.4f}, SSD2={d2a:.4f}, NNDR={ra:.3f}, accepted={oka}")
print(f"Repetitive : SSD1={d1b:.4f}, SSD2={d2b:.4f}, NNDR={rb:.3f}, accepted={okb}")

# 2. ROC curve sweep (slides 10-11)
scored = [(50, True), (75, True), (110, True), (130, False), (160, True), (200, False), (240, False)]
print("ROC (FPR, TPR):", roc_points(scored))

# 3. 2D translation RANSAC + average over inliers (slides 28-32)
rng = random.Random(42)
inliers_src = [(10, 20), (40, 30), (80, 50), (110, 90), (150, 40)]
trans_pairs = [(p, (p[0] + 120.0 + rng.uniform(-1, 1), p[1] - 15.0 + rng.uniform(-1, 1))) for p in inliers_src]
trans_pairs += [((20, 80), (300, 10)), ((60, 10), (5, 220)), ((130, 70), (20, 40))]
best_t_inl = []
for p1, p2 in trans_pairs:
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    inl = [(a, b) for a, b in trans_pairs if math.hypot((b[0] - a[0]) - dx, (b[1] - a[1]) - dy) < 5.0]
    if len(inl) > len(best_t_inl):
        best_t_inl = inl
avg_dx = sum(b[0] - a[0] for a, b in best_t_inl) / len(best_t_inl)
avg_dy = sum(b[1] - a[1] for a, b in best_t_inl) / len(best_t_inl)
print(f"Translation RANSAC: {len(best_t_inl)}/{len(trans_pairs)} inliers, avg=({avg_dx:.2f}, {avg_dy:.2f})")

# 4. Homography RANSAC + DLT least-squares refit (slides 17, 33)
H_true = [[1.1, 0.08, 25.0], [-0.05, 0.95, 12.0], [0.0005, -0.0003, 1.0]]
src_grid = [(0, 0), (100, 0), (100, 100), (0, 100), (50, 50), (20, 80)]
hom_pairs = [(p, project(H_true, p)) for p in src_grid] + [((10, 90), (310, 5)), ((85, 15), (12, 260)), ((40, 20), (290, 210))]
best_h_inl = []
for _ in range(40):
    sample = rng.sample(hom_pairs, 4)
    H_cand = dlt_homography([a for a, _ in sample], [b for _, b in sample])
    inl = [pair for pair in hom_pairs if ssd(pair[1], project(H_cand, pair[0])) < 4.0]
    if len(inl) > len(best_h_inl):
        best_h_inl = inl
H_est = dlt_homography([a for a, _ in best_h_inl], [b for _, b in best_h_inl])
print(f"Homography RANSAC: {len(best_h_inl)}/{len(hom_pairs)} inliers, row0={[round(v, 3) for v in H_est[0]]}")
# Distinctive: SSD1=0.0010, SSD2=0.6100, NNDR=0.002, accepted=True
# Repetitive : SSD1=0.0010, SSD2=0.0012, NNDR=0.833, accepted=False
# ROC (FPR, TPR): [(0.0, 0.0), (0.0, 0.25), (0.0, 0.5), (0.0, 0.75), (0.33, 0.75), (0.33, 1.0), (0.67, 1.0), (1.0, 1.0)]
# Translation RANSAC: 5/8 inliers, avg=(120.19, -15.58)
# Homography RANSAC: 6/9 inliers, row0=[1.1, 0.08, 25.0]
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Vì sao so khớp bằng SSD mơ hồ** với các cấu trúc lặp, và **phép thử tỉ số (NNDR)**: tính và quyết định giữ hay loại (S6–S8, S12).
> - **TP, FP, TPR, FPR và đường ROC** (S9–S11).
> - **Các chiến lược so khớp** (ngưỡng cố định, láng giềng gần nhất, NNDR) và **tìm kiếm xấp xỉ nhanh** (S12–S13).
> - **Homography**: 3×3, 8 bậc tự do, ít nhất 4 cặp tương ứng; ý tưởng của **DLT** với SVD (S16–S17).
> - **RANSAC từng bước** cho đường thẳng, phép tịnh tiến và homography; kích thước mẫu tối thiểu; khớp lại bằng bình phương tối thiểu (S21–S35).
> - Dễ nhầm: **NNDR nhỏ = đáng tin**; **qua được NNDR ≠ inlier hình học**; **DLT và RANSAC** (DLT khớp, RANSAC loại điểm ngoại lai).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **NNDR nhỏ nghĩa là *đặc trưng rõ ràng*, không phải *mơ hồ*.** Vì $\mathrm{NNDR} = \mathrm{SSD}(f_1, f_2) / \mathrm{SSD}(f_1, f_2')$ chia khoảng cách gần nhất cho khoảng cách gần thứ nhì, một tỷ lệ *nhỏ* (ví dụ $< 0.7$) cho thấy cặp khớp tốt nhất nổi bật hẳn so với các ứng viên kế cận (khớp tin cậy), còn cặp khớp lặp lại mơ hồ sẽ cho tỷ lệ gần $1.0$ (S8, S12, S34).
- **Vượt qua NNDR $\neq$ là điểm đồng thuận hình học (inlier).** Như minh họa ở ví dụ hành lang (S14–S15, S21), các điểm "xanh dương" vượt qua phép kiểm tra NNDR trong không gian đặc trưng nhưng vẫn nối sai vị trí 3D; ta vẫn cần bước kiểm chứng hình học (RANSAC).
- **Cây K-D chính xác không nhanh hơn vét cạn trong không gian SIFT 128 chiều.** Cây K-D chính xác mất lợi thế hiệu năng khi số chiều vượt quá khoảng $20$ (S13), đó là lý do các hệ thống thực tế dùng **Best-Bin-First**, **cây $k$-means phân cấp**, **FLANN** hoặc **FAISS** để tìm láng giềng gần nhất xấp xỉ.
- **Chỉ riêng DLT không thể xử lý ngoại lai.** DLT cực tiểu hóa sai số đại số trên *mọi* cặp điểm đầu vào bằng SVD (S17); chỉ một ngoại lai lớn cũng đủ làm hỏng $H$, nên phải bọc DLT bên trong **RANSAC** rồi mới tính lại bình phương tối thiểu trên tập inliers cuối cùng (S21, S33).
- **Kích thước mẫu tối thiểu của RANSAC phụ thuộc vào mô hình hình học.** Khớp tịnh tiến 2D chỉ cần $1$ cặp tương ứng (S28), đường thẳng 2D cần $2$ điểm (S24), còn homography 2D cần $4$ cặp tương ứng (S17, S33).

## Tóm tắt

- Các descriptor cục bộ như SIFT cho phép khớp ảnh qua biến đổi góc nhìn và ánh sáng, nhưng kết cấu lặp lại khiến việc khớp SSD thô chấp nhận các cặp khớp mơ hồ (S3–S7).
- **NNDR** ($\mathrm{SSD}(f_1, f_2) / \mathrm{SSD}(f_1, f_2')$) loại bỏ các cặp khớp mơ hồ bằng cách đòi hỏi láng giềng gần nhất phải gần hơn rõ rệt so với láng giềng gần thứ nhì (S8, S12).
- Ngưỡng khoảng cách đánh đổi giữa True Positives và False Positives, được tổng hợp qua mọi ngưỡng bằng **đường cong ROC** ($\mathrm{TPR}$ theo $\mathrm{FPR}$) (S9–S11).
- Để mở rộng quy mô lên tập keypoint lớn, cần các cấu trúc tìm láng giềng gần nhất xấp xỉ (cây K-D kèm Best-Bin-First, cây $k$-means phân cấp, FLANN, FAISS), vì cây K-D chính xác kém hiệu quả khi số chiều vượt $\sim 20$ (S13).
- Ngay cả sau NNDR, ngoại lai vẫn còn nhiều (S13–S15). Mô hình hóa các cặp tương ứng trên mặt phẳng hoặc phép xoay bằng **homography** $3 \times 3$ qua **DLT** ($\ge 4$ cặp tương ứng, SVD của $A$) bên trong **RANSAC** giúp cô lập các inliers hình học và tinh chỉnh $H$ bằng bình phương tối thiểu trên toàn bộ inliers (S16–S35), phục vụ phát hiện vật thể, SfM, theo dõi đối tượng, ghép ảnh toàn cảnh, AR và tìm kiếm ảnh web theo nội dung (S36–S41).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **correspondence / match** (cặp tương ứng / cặp khớp) | một cặp điểm khóa được cho là cùng một điểm vật lý |
| **SSD** | tổng bình phương hiệu giữa hai bộ mô tả |
| **NNDR (ratio test)** (phép thử tỉ số) | khoảng cách tới láng giềng gần nhất chia cho khoảng cách tới láng giềng gần thứ hai |
| **TPR / FPR** | tỉ lệ cặp khớp đúng được chấp nhận / tỉ lệ cặp khớp sai được chấp nhận |
| **ROC curve** (đường ROC) | TPR theo FPR khi ngưỡng thay đổi |
| **K-D tree, FLANN, FAISS** | cấu trúc dữ liệu và thư viện tìm láng giềng gần nhất (xấp xỉ) nhanh |
| **homography** (phép đồng nhất) | ma trận 3×3 ánh xạ các điểm của một mặt phẳng từ góc nhìn này sang góc nhìn khác |
| **DLT** | Direct Linear Transform: giải homography từ các cặp tương ứng bằng SVD |
| **outlier / inlier** (điểm ngoại lai / điểm phù hợp) | cặp khớp sai / cặp khớp phù hợp với mô hình đã khớp |
| **RANSAC** | lặp lại việc khớp mô hình trên các mẫu tối thiểu ngẫu nhiên và giữ mô hình có nhiều inlier nhất |

## Câu hỏi ôn tập

1. Vì sao $\mathrm{SSD}(f_1, f_2)$ thô có thể cho điểm số tốt gây hiểu nhầm trên các ảnh có họa tiết lặp lại (như hàng rào gỗ trắng), và NNDR khắc phục điều này như thế nào?
2. Giả sử một bộ khớp đạt $TP = 14$ trên tổng số $20$ cặp đặc trưng thực sự khớp nhau và $FP = 5$ trên tổng số $50$ đặc trưng không khớp tại một ngưỡng khoảng cách. Hãy tính $(\mathrm{FPR}, \mathrm{TPR})$ và giải thích hai tỷ lệ này thay đổi ra sao khi tăng ngưỡng.
3. Vì sao cây K-D chuẩn không hiệu quả cho tìm kiếm láng giềng gần nhất chính xác trên descriptor SIFT 128 chiều, và bài giảng liệt kê những giải pháp thay thế nào?
4. Trong ví dụ khớp ảnh hành lang (S14–S15), hãy phân biệt các điểm **đỏ**, **xanh dương** và **vàng**. Vì sao ta không thể chạy DLT trực tiếp trên toàn bộ các điểm vượt qua NNDR?
5. Trình bày 5 bước của **Direct Linear Transform (DLT)** để ước lượng ma trận homography $3 \times 3$ $H$. Vì sao cần ít nhất $4$ cặp điểm tương ứng?
6. So sánh kích thước mẫu tối thiểu và bước tinh chỉnh cuối cùng trong **RANSAC** cho (a) căn chỉnh tịnh tiến 2D (S28–S32) và (b) ước lượng homography (S33).

> [!question]- Đáp án ngắn
> 1. Trên cấu trúc lặp lại, một mảng truy vấn giống với *nhiều* mảng không tương ứng nên đều có SSD rất nhỏ (S7). NNDR chia SSD tốt nhất cho SSD tốt thứ nhì: với các mảng lặp lại, hai khoảng cách gần bằng nhau nên $\mathrm{NNDR} \approx 1$ (bị loại), còn với cặp khớp đặc trưng rõ ràng, SSD tốt nhất nhỏ hơn nhiều so với vị trí thứ nhì nên NNDR nhỏ (S8, S12).
> 2. $\mathrm{TPR} = 14 / 20 = 0.70$ và $\mathrm{FPR} = 5 / 50 = 0.10$, cho ra điểm làm việc $(0.10, 0.70)$ minh họa trên Slide 11. Khi tăng ngưỡng, số cặp được chấp nhận tăng nên cả $\mathrm{TPR}$ và $\mathrm{FPR}$ đều không giảm và tiến dần về $(1, 1)$ (S10–S11).
> 3. Cây K-D chính xác không hiệu quả hơn tìm kiếm vét cạn khi số chiều lớn (ví dụ $> 20$) (S13). Các phương án thay thế trên S13 gồm **tìm kiếm Best-Bin-First**, **cây $k$-means phân cấp**, và các thư viện tìm láng giềng gần nhất xấp xỉ **FLANN**, **FAISS**.
> 4. **Đỏ** = bị loại bởi NNDR; **xanh dương** = vượt qua NNDR nhưng sai vị trí tương ứng thực tế trong cảnh; **vàng** = cặp khớp đúng (S15). Chạy DLT trực tiếp trên toàn bộ các điểm qua NNDR sẽ thất bại vì các ngoại lai xanh dương làm sai lệch nghiệm SVD bình phương tối thiểu (S21).
> 5. (1) Thu thập $\ge 4$ cặp tương ứng; (2) lập khối $2 \times 9$ $A_i$ cho mỗi cặp; (3) ghép thành ma trận $A$ ($8 \times 9$ hoặc $2n \times 9$); (4) phân tích SVD $A = U D V^T$; (5) lấy cột cuối của $V$ (ứng với giá trị kỳ dị nhỏ nhất) làm $h$ và định dạng lại thành $H$ kích thước $3 \times 3$ (S17). Homography có $8$ bậc tự do ($9$ phần tử sai khác hệ số tỷ lệ) và mỗi cặp điểm cho $2$ phương trình tuyến tính độc lập, nên cần $4$ cặp không thẳng hàng.
> 6. (a) Tịnh tiến 2D lấy mẫu **$1$ cặp tương ứng** mỗi vòng và tinh chỉnh bằng cách **lấy trung bình vector tịnh tiến trên toàn bộ các inliers** (S28–S32). (b) Homography RANSAC lấy mẫu **$4$ cặp tương ứng** mỗi vòng, giải $H$ bằng **DLT**, chấm inliers theo $\mathrm{SSD}(p_i', H p_i) < \epsilon$, và tinh chỉnh bằng cách **tính lại ước lượng $H$ theo bình phương tối thiểu trên toàn bộ inliers** (S33).

## Tài liệu tham khảo

- Slide bài giảng: `w5-Feature Matching (local teaching source)`, Information Retrieval Nhập môn Truy xuất Thông tin (slide 1–41; tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S10: Image Retrieval Systems; tài liệu riêng tư).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản lần 2, Springer, 2022 (`https://szeliski.org/Book/`, trích dẫn trên slide 2; Chương 7: Feature detection and matching, Chương 4/6: Alignment and homographies).

Bài trước: [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
