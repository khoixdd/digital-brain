---
title: Bài 3.1 — Đặc trưng cục bộ (Local Features)
note_id: information-retrieval-local-features
lang: vi
type: article
order: 31
sources:
  - w3-Local Features (local teaching source) (slides 1–50)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Richard Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022, Chapter 7"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 761c6c31b1d7
tags:
  - information-retrieval
  - local-features
  - harris-corner
  - dog
  - sift
  - image-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w3-Local Features (local teaching source)` (slides 1–50). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** chứa phần giải thích, suy diễn toán học, ví dụ minh họa và code thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Bài trước.** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]]: Truy hồi Boolean và mô hình không gian vector cho tài liệu văn bản.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Cho tới giờ tài liệu là văn bản. Từ bài này môn học chuyển sang **ảnh**: cho một bức ảnh, tìm những ảnh khác chụp cùng vật thể hay cùng địa điểm. So sánh hai ảnh từng điểm ảnh một sẽ thất bại ngay khi máy ảnh dịch chuyển, phóng to hay ánh sáng thay đổi. Ý tưởng của bài là tìm vài trăm điểm nhỏ, đặc trưng trong mỗi ảnh (**điểm khóa, keypoint**, như góc và đốm) và mô tả mỗi điểm bằng một danh sách số ngắn (**bộ mô tả, descriptor**) không đổi khi ảnh bị xoay, co giãn hay sáng lên. Bộ dò **Harris** tìm góc; **LoG/DoG** tìm đốm ở đúng kích thước; **SIFT** kết hợp việc dò và một bộ mô tả 128 số. Các đặc trưng cục bộ này là "từ" của những bài truy xuất ảnh tiếp theo.

Trong kế hoạch giảng dạy của Information Retrieval (đề cương §5), bài giảng này tương ứng với buổi S05 ("Local features", suy ra từ tiêu đề tệp slide `w3-Local Features (local teaching source)`). Sau khi học truy hồi văn bản ở Bài 2, môn học chuyển sang **truy hồi ảnh (image retrieval)** (mục tiêu môn học G2). Thay vì tóm tắt toàn bộ ảnh bằng một mô tả toàn cục duy nhất, các đặc trưng cục bộ phát hiện những vùng đặc biệt và biểu diễn mỗi vùng thành một vector bất biến trước các biến đổi hình học và quang học thường gặp — tạo nền tảng cho khớp ảnh (image matching), ghép ảnh toàn cảnh (panorama stitching), và bài Bag of Visual Features tiếp theo.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- tính độ lớn và hướng của image gradient theo định nghĩa liên tục và sai phân hữu hạn rời rạc;
- phân biệt biểu diễn đặc trưng toàn cục (global) và cục bộ (local), đồng thời nêu bốn tính chất của đặc trưng cục bộ tốt;
- giải thích bộ phát hiện góc Harris (Harris corner detector) từ độ biến thiên cường độ trong cửa sổ, ma trận mô-men bậc hai $M$ và hàm đáp ứng góc $R$, cũng như các tính chất bất biến của nó;
- giải thích lựa chọn tỷ lệ tự động (automatic scale selection) và cách Difference-of-Gaussian (DoG) xấp xỉ Laplacian-of-Gaussian (LoG) để phát hiện đốm (blob) trong không gian tỷ lệ;
- theo dõi toàn bộ pipeline SIFT: phát hiện cực trị DoG trong không gian tỷ lệ, tinh chỉnh và loại bỏ keypoint, chuẩn hóa hướng, xây dựng descriptor 128 chiều với nội suy tam tuyến tính (trilinear interpolation), và chuẩn hóa bất biến chiếu sáng.

**Lộ trình.**

1. Nhắc lại gradient ảnh: độ sáng thay đổi nhanh cỡ nào, theo hướng nào (§1).
2. Đặc trưng toàn cục và cục bộ, và thế nào là một đặc trưng cục bộ tốt (§2).
3. Bộ dò góc Harris (§3).
4. Chọn đúng tỉ lệ: dò đốm bằng LoG và DoG (§4).
5. SIFT: điểm khóa bền với co giãn và xoay, và bộ mô tả 128 chiều (§5).
6. Các đặc trưng cục bộ khác (§6).
7. Code Python cho gradient, Harris và chuẩn hóa SIFT (§7, bổ sung).

**Trước khi bắt đầu:** ảnh xám là một lưới số (độ sáng điểm ảnh). Bạn cần ý niệm đạo hàm (tốc độ thay đổi) và ma trận 2×2 cùng định thức và vết của nó. [[vi/Library/information-retrieval/introduction|Bài 1]] cho bối cảnh truy xuất.

## 1. Nhắc lại: Image gradient

Bộ slide mở đầu bằng lời ghi nhận nguồn cảm hứng và điều chỉnh chương trình từ giáo trình Richard Szeliski, *Computer Vision: Algorithms and Applications*, ấn bản lần 2, 2022 (S2).

**Image gradient** (gradient ảnh) đo sự thay đổi có hướng của cường độ sáng hoặc màu sắc trong ảnh, được định nghĩa là vector đạo hàm riêng của hàm nhiều biến $f(x, y)$ (S3):

$$
\nabla f = \begin{bmatrix} g_x \\ g_y \end{bmatrix} = \begin{bmatrix} \frac{\partial f}{\partial x} \\ \frac{\partial f}{\partial y} \end{bmatrix}
$$

Từ hai thành phần $g_x$ và $g_y$, **hướng (direction)** $\theta$ và **độ lớn (magnitude)** $m$ của gradient là (S3):

$$
\theta = \tan^{-1}\!\left[\frac{g_y}{g_x}\right], \qquad m = \sqrt{g_y^2 + g_x^2}
$$

Trên ảnh tự nhiên (S3), vùng bầu trời phẳng có độ lớn gradient gần như bằng 0, đường viền thẳng đứng của tòa nhà tạo gradient ngang mạnh, còn các cạnh ngang sắc nét như đường chân trời hay cầu cảng tạo gradient dọc mạnh.

Với ảnh rời rạc $A$, các đạo hàm riêng có thể được xấp xỉ bằng **sai phân hữu hạn (finite differences)** (S4):

$$
\frac{df}{dx} \approx f(x+1, y) - f(x, y), \qquad \frac{df}{dy} \approx f(x, y+1) - f(x, y)
$$

Tương đương, slide biểu diễn các đạo hàm rời rạc này dưới dạng phép tích chập (convolution) với các kernel sai phân nhỏ để thu bản đồ biến thiên ngang và dọc (S4):

$$
\frac{\partial f}{\partial x} \approx \begin{bmatrix} -1 & 1 \end{bmatrix} * A = \operatorname{conv}(A, \begin{bmatrix} -1 & 1 \end{bmatrix}), \qquad \frac{\partial f}{\partial y} \approx \begin{bmatrix} -1 \\ 1 \end{bmatrix} * A = \operatorname{conv}\!\left(A, \begin{bmatrix} -1 \\ 1 \end{bmatrix}\right)
$$

> [!note] Bổ sung (Supplementary) — tích chập so với tương quan chéo và hàm `atan2`
> - Trong xử lý tín hiệu, tích chập 1D lật ngược kernel, nên tính tương quan chéo với $[-1, 1]$ (lấy pixel bên phải trừ pixel bên trái, $f(x+1, y) - f(x, y)$) tương ứng với tích chập cùng $[1, -1]$. Nhiều thư viện xử lý ảnh và học sâu cài đặt `conv` theo kiểu tương quan chéo; quy ước dấu nào cũng cho cùng độ lớn gradient và chỉ đảo góc $\theta$ đi $180^\circ$, miễn là bạn dùng nhất quán trong toàn pipeline.
> - Khi cài đặt $\theta$ trong code, hãy dùng hàm hai tham số `atan2(g_y, g_x)` thay vì `atan(g_y / g_x)` để tránh chia cho $0$ khi $g_x = 0$ và giữ nguyên đủ bốn góc phần tư $[-\pi, \pi]$.

## 2. Đặc trưng toàn cục vs. cục bộ và lý do dùng đặc trưng cục bộ

### 2.1 Biểu diễn toàn cục vs. cục bộ và các ứng dụng

- **Biểu diễn đặc trưng toàn cục (global feature representation)** lấy **toàn bộ ảnh** làm đầu vào và tạo ra một vector đặc trưng duy nhất tóm tắt bức ảnh (S5).
- **Biểu diễn đặc trưng cục bộ (local feature representation)** được tạo cho **từng vùng cục bộ** bên trong ảnh, cho ra một tập hợp các vector đặc trưng — mỗi vùng một vector (S5).

Đặc trưng cục bộ giúp phân tích, mô tả và khớp (match) các bức ảnh (S6). Slide 6 minh họa nhiều cấu trúc thị giác cục bộ: các khung vùng có hướng trên ảnh núi, lưới mô tả hình tròn đồng tâm, bản đồ cạnh/gradient và các phân đoạn vùng/biên. Hai ứng dụng tạo động lực chính là (S7–S9):

1. **Khớp ảnh (Image matching)** (S7): Cho hai bức ảnh cùng một địa điểm du lịch (ví dụ đài phun nước Trevi) do hai du khách chụp dưới góc nhìn và ánh sáng khác nhau, làm sao xác nhận chúng chụp cùng một địa danh?
2. **Ghép ảnh toàn cảnh (Panorama stitching)** (S8–S9): Cho hai bức ảnh dãy núi chụp chồng lấn nhau, làm sao ghép chúng thành một ảnh panorama rộng? Quy trình ba bước gồm (S9):
   - **Bước 1:** trích xuất đặc trưng trên từng ảnh;
   - **Bước 2:** khớp đặc trưng giữa hai ảnh;
   - **Bước 3:** căn chỉnh (biến dạng và hòa trộn) hai ảnh dựa trên các cặp tương ứng tìm được.

### 2.2 Thành phần chính và tính chất của đặc trưng tốt

Một hệ thống đặc trưng cục bộ gồm ba thành phần chính (S10):

1. **Phát hiện (Detection):** Tìm một tập các điểm đặc trưng nổi bật (keypoints) trên mỗi ảnh.
2. **Mô tả (Description):** Trích xuất một vector đặc trưng (descriptor) $d$ chiều quanh mỗi điểm quan tâm, ví dụ $\mathbf{x}_1 = [x_1^{(1)}, \dots, x_d^{(1)}]$ và $\mathbf{x}_2 = [x_1^{(2)}, \dots, x_d^{(2)}]$ (minh họa bằng các histogram).
3. **Khớp (Matching):** Tính khoảng cách giữa các vector đặc trưng để tìm các cặp tương ứng thỏa mãn $d(\mathbf{x}_1, \mathbf{x}_2) < T$ với ngưỡng $T$.

```mermaid
flowchart LR
    D["1. Detection: find distinctive keypoints"] --> Desc["2. Description: extract vector x around each point"]
    Desc --> M["3. Matching: find pairs with d(x1, x2) < T"]
```

Đặc trưng cục bộ tốt có bốn tính chất (S11):

- **Tính lặp lại (Repeatability):** Có thể tìm lại đúng đặc trưng đó trên nhiều ảnh khác nhau bất chấp biến đổi hình học và quang học.
- **Tính nổi bật (Saliency):** Mỗi đặc trưng có tính phân biệt cao để tránh khớp nhầm.
- **Tính gọn nhẹ và hiệu quả (Compactness and efficiency):** Số lượng đặc trưng ít hơn rất nhiều so với số pixel, giúp lưu trữ và khớp nhanh.
- **Tính cục bộ (Locality):** Mỗi đặc trưng chỉ chiếm một vùng nhỏ trong ảnh, nhờ đó bền vững trước nền nhiễu (clutter) và che khuất một phần (occlusion).

> [!note] Bổ sung (Supplementary) — vì sao đặc trưng toàn cục gặp khó khi bị che khuất và đổi góc nhìn
> Một histogram màu hoặc cạnh toàn cục trộn lẫn pixel của tiền cảnh và hậu cảnh vào chung một vector. Nếu một nửa công trình bị đám đông che khuất hoặc bị cắt bớt khi chụp gần hơn, vector toàn cục thay đổi mạnh. Do đặc trưng cục bộ mô tả từng mảng nhỏ độc lập, việc khớp ảnh chỉ cần một phần đủ lớn các keypoint không bị che khuất còn tồn tại giữa hai góc chụp.

> [!question]- Tự kiểm tra — đặc trưng cục bộ
> - Nêu bốn tính chất của một đặc trưng cục bộ tốt. *Lặp lại được (repeatability), nổi bật (saliency), gọn và hiệu quả (compactness, efficiency), cục bộ (locality) (S10–S11).*
> - Vì sao đặc trưng cục bộ chịu được che khuất tốt hơn một đặc trưng toàn cục? *Mỗi mảnh được mô tả độc lập, nên che một phần vật thể chỉ làm mất một số đặc trưng; phần còn lại vẫn khớp được (S5–S9).*

## 3. Phát hiện góc và bộ phát hiện góc Harris

### 3.1 Đo độ duy nhất cục bộ và độ biến thiên cường độ trong cửa sổ

Để phát hiện các keypoint có tính lặp lại cao, ta xét thước đo độ duy nhất cục bộ: **một cửa sổ nhỏ thay đổi thế nào khi ta dịch chuyển nó?** (S12).

- **Vùng "phẳng" ("flat"):** Không có thay đổi cường độ theo mọi hướng dịch chuyển.
- **Vùng "cạnh" ("edge"):** Không có thay đổi dọc theo phương của cạnh (chỉ thay đổi vuông góc với cạnh).
- **Vùng "góc" ("corner"):** Thay đổi cường độ đáng kể theo **mọi** hướng dịch chuyển.

Do đó, góc là những vùng có biến thiên cường độ lớn giữa các pixel theo mọi hướng (S13–S14). Với cửa sổ $W$ và độ dịch $(u, v)$, Harris và Stephens (1988) đo **tổng bình phương sai khác cường độ (SSD)** trong cửa sổ (S14):

$$
E(u, v) = \sum_{(x, y) \in W} \left[ I(x + u, y + v) - I(x, y) \right]^2
$$

Ta tìm các cửa sổ mà hàm $E(u, v)$ có giá trị lớn với mọi độ dịch nhỏ $(u, v)$ theo bất kỳ hướng nào (S14). Slide 14 cũng so sánh trực quan các góc phát hiện được bởi Harris và Shi–Tomasi trên ảnh chim đại bàng.

### 3.2 Ma trận mô-men bậc hai và hàm đáp ứng góc Harris

Khi gán trọng số cửa sổ $w(x, y)$ và xấp xỉ bậc hai cục bộ bằng đạo hàm ảnh $I_x, I_y$, dáng điệu của $E(u, v)$ được quyết định bởi **ma trận mô-men bậc hai (second-moment matrix / structure tensor)** kích thước $2 \times 2$ là $M$ (S15):

$$
M = \sum_{x, y} w(x, y) \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix}
$$

Dựa trên hai trị riêng (eigenvalues) $\lambda_1, \lambda_2$ của $M$, Harris định nghĩa **hàm đáp ứng góc (corner response function)** $R$ (S15):

$$
R = \det(M) - \alpha (\operatorname{trace}(M))^2 = \lambda_1 \lambda_2 - \alpha (\lambda_1 + \lambda_2)^2
$$

trong đó $\det(M) = \lambda_1 \lambda_2$, $\operatorname{trace}(M) = \lambda_1 + \lambda_2$, và $\alpha$ là hằng số thực nghiệm, thường nằm trong khoảng $0.04$–$0.06$ (S15).

- **Lợi thế tính toán:** Tuy $R$ chỉ phụ thuộc vào các trị riêng của $M$, việc tính qua $\det(M)$ và $\operatorname{trace}(M)$ giúp không cần giải trị riêng $\lambda_1, \lambda_2$ (không cần phép lấy căn bậc hai nên rất nhanh) (S15).
- **Phân loại trên mặt phẳng $(\lambda_1, \lambda_2)$** (S15):
  - **Góc ("Corner"):** $R > 0$ và lớn (cả $\lambda_1$ và $\lambda_2$ đều lớn).
  - **Cạnh ("Edge"):** $R < 0$ với trị tuyệt đối lớn (một trị riêng lớn, trị riêng kia nhỏ).
  - **Vùng phẳng ("Flat"):** $|R|$ nhỏ (cả $\lambda_1$ và $\lambda_2$ đều nhỏ).

> [!note] Bổ sung (Supplementary) — khai triển Taylor nối $E(u, v)$ với $M$ (Szeliski Ch. 7)
> Với độ dịch nhỏ $(u, v)$, khai triển Taylor bậc nhất cho $I(x + u, y + v) - I(x, y) \approx I_x u + I_y v = \begin{bmatrix} I_x & I_y \end{bmatrix} \begin{bmatrix} u \\ v \end{bmatrix}$. Thay vào tổng có trọng số $E(u, v)$ ta được:
>
> $$
> E(u, v) \approx \begin{bmatrix} u & v \end{bmatrix} \left( \sum_{x, y} w(x, y) \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix} \right) \begin{bmatrix} u \\ v \end{bmatrix} = \begin{bmatrix} u & v \end{bmatrix} M \begin{bmatrix} u \\ v \end{bmatrix}
> $$
>
> Hai trị riêng $\lambda_1, \lambda_2$ của ma trận đối xứng $M$ đo tốc độ biến thiên cường độ theo hai phương trực giao chính. Phương pháp Shi–Tomasi (1994), xuất hiện cạnh Harris trên slide 14, chấm điểm góc trực tiếp bằng $\min(\lambda_1, \lambda_2)$.

### 3.3 Các bước thực hiện và tính chất của Harris corner detector

Viết ma trận mô-men bậc hai đa tỷ lệ là $\mu(\sigma_I, \sigma_D)$ với tỷ lệ vi phân $\sigma_D$ và tỷ lệ tích phân $\sigma_I$ (S16):

$$
\mu(\sigma_I, \sigma_D) = g(\sigma_I) * \begin{bmatrix} I_x^2(\sigma_D) & I_x I_y(\sigma_D) \\ I_x I_y(\sigma_D) & I_y^2(\sigma_D) \end{bmatrix}
$$

năm bước phát hiện góc Harris gồm (S16):

1. **Đạo hàm ảnh (Image derivatives):** Tính $I_x, I_y$ (có thể làm mờ trước), ví dụ bằng bộ lọc Sobel (`cv2.Sobel(img, 1, 0)` và `cv2.Sobel(img, 0, 1)`).
2. **Bình phương đạo hàm (Square of derivatives):** Tính $I_x^2$, $I_y^2$ và $I_x I_y$ (`dx2 = np.square(dx)`, `dy2 = np.square(dy)`, `dxy = dx * dy`).
3. **Bộ lọc Gauss $g(\sigma_I)$:** Làm mượt từng ảnh tích để thu được $g(I_x^2)$, $g(I_y^2)$ và $g(I_x I_y)$.
4. **Hàm độ góc (Cornerness function):** Tính $\operatorname{har}$ nơi cả hai trị riêng đều mạnh, sau đó lọc ngưỡng (`loc = np.where(harris >= threshold)`):

$$
\operatorname{har} = \det[\mu(\sigma_I, \sigma_D)] - \alpha [\operatorname{trace}(\mu(\sigma_I, \sigma_D))]^2 = g(I_x^2) g(I_y^2) - [g(I_x I_y)]^2 - \alpha [g(I_x^2) + g(I_y^2)]^2
$$

5. **Khử cực đại không cục bộ (Non-maxima suppression — NMS):** Chỉ giữ các cực đại cục bộ của bản đồ $\operatorname{har}$.

Slide 17 và 18 minh họa quy trình này trên ảnh flycam (hiển thị Sobel theo X/Y, bình phương gradient sau lọc Gauss và các điểm góc phát hiện được) và trên hai góc chụp dịch chuyển của mặt tiền một tòa nhà nơi các chấm vàng lặp lại ổn định giữa hai ảnh (S17–S18).

**Các tính chất của bộ phát hiện góc Harris** (S19):

- **Bất biến với phép quay ảnh (invariant to image rotation):** Xoay ảnh chỉ xoay các vector riêng của $M$ chứ không làm thay đổi $\lambda_1, \lambda_2$ (nên $R$ giữ nguyên).
- **Bất biến một phần với biến đổi cường độ affine:** Cộng hằng số sáng $I \to I + b$ bị triệt tiêu khi lấy đạo hàm; nhân độ tương phản $I \to aI$ làm $M$ nhân với $a^2$ và $R$ nhân với $a^4$, nên thứ tự tương đối giữ nguyên nhưng một ngưỡng cố định sẽ phụ thuộc độ tương phản.
- **Không bất biến với tỷ lệ (not invariant to scaling):** Như minh họa ở slide 19, một góc nhọn nằm gọn trong cửa sổ nhỏ khi phóng to lên sẽ trở thành đường cong thoai thoải — mọi cửa sổ nhỏ dọc theo biên phóng to đó chỉ thấy **cạnh** chứ không còn thấy góc!

> [!question]- Tự kiểm tra — Harris
> Với $R = \det(M) - \alpha\,(\operatorname{trace} M)^2$ và $\alpha = 0.05$: nếu $M$ có trị riêng 10 và 10, $R = 100 - 0.05 \cdot 400 = 80 > 0$ (một **góc**); với trị riêng 10 và 0, $R = 0 - 0.05 \cdot 100 = -5 < 0$ (một **cạnh**); với cả hai gần 0, $|R|$ nhỏ (vùng **phẳng**) (S15–S16). Harris có bất biến với tỉ lệ không? *Không: khi phóng to, một góc nhìn qua cửa sổ cố định trông như một cạnh (S18–S19).*

## 4. Lựa chọn tỷ lệ và phát hiện đốm (LoG và DoG)

### 4.1 Từ điểm quan tâm đến vùng và lựa chọn tỷ lệ tự động

Các toán tử Harris và Hessian trả về tọa độ điểm quan tâm $(x, y)$, nhưng để xây dựng vector mô tả và so khớp điểm giữa các ảnh, ta cần cả một **vùng xung quanh điểm** chứ không chỉ một tọa độ đơn lẻ (S20). Cách đơn giản nhất là lấy một cửa sổ cố định $16 \times 16$ pixel quanh điểm phát hiện (S21), nhưng cách này thất bại ngay khi hai ảnh có độ phóng đại hoặc khoảng cách chụp khác nhau.

Để xử lý thay đổi tỷ lệ, **lựa chọn tỷ lệ tự động (automatic scale selection)** (Lindeberg et al., 1996) tính giá trị đáp ứng chuẩn hóa theo tỷ lệ qua các mức $\sigma$ tăng dần — gọi là **dấu hiệu tỷ lệ (scale signature)** $f(I_{i_1 \dots i_m}(x, \sigma))$ (S22–S23).

- Khi cùng một vùng cảnh xuất hiện trong Ảnh 1 và Ảnh 2 đã phóng đại/thu nhỏ (ví dụ ở $\text{scale} = \frac{1}{2}$, hoặc trong ví dụ bức tranh graffiti nơi đỉnh đáp ứng rơi vào khoảng $3.89$ so với $10.1$), đường cong scale signature ở mỗi ảnh đều đạt **cực đại cục bộ** tại tỷ lệ đặc trưng riêng ($s_1$ ở Ảnh 1, $s_2$ ở Ảnh 2, với $s_2 = \frac{1}{2} s_1$) (S23–S24).
- **Nguyên tắc quan trọng:** Kích thước vùng bất biến tỷ lệ được tìm **độc lập trên từng ảnh**, sau đó các vùng tìm được phải được **chuẩn hóa (rescale về kích thước cố định)** trước khi trích xuất descriptor (S24).

### 4.2 Laplacian-of-Gaussian (LoG)

Một bộ **phát hiện đốm (blob detector)** nhạy tỷ lệ kinh điển là toán tử **Laplacian-of-Gaussian (LoG)** (S25):

$$
\operatorname{LoG} = -\frac{1}{\pi \sigma^4} \left[ 1 - \frac{x^2 + y^2}{2\sigma^2} \right] e^{-\frac{x^2 + y^2}{2\sigma^2}}
$$

Nhờ tính kết hợp của phép tích chập, LoG bằng bộ lọc Laplacian $\nabla^2 = \frac{\partial^2}{\partial x^2} + \frac{\partial^2}{\partial y^2}$ (mặt nạ rời rạc $3 \times 3$: $\begin{bmatrix} 0 & -1 & 0 \\ -1 & 4 & -1 \\ 0 & -1 & 0 \end{bmatrix}$) áp lên bộ lọc Gauss 2D $G_\sigma = \frac{1}{2\pi\sigma^2} e^{-\frac{x^2 + y^2}{2\sigma^2}}$ (S25). Về hình học, kernel LoG có dạng "mũ Mexico" lật ngược (tâm âm bao quanh bởi vành dương, hoặc ngược lại tùy quy ước dấu), và đáp ứng đạt đỉnh khi tỷ lệ $\sigma$ của kernel khớp với kích thước của đốm tròn trong ảnh (S25).

### 4.3 Difference-of-Gaussian (DoG)

Như ghi chú trên slide 25, LoG rất giống với **Difference-of-Gaussian (DoG)** (một hàm Gauss trừ đi một hàm Gauss khác có độ rộng hơi nhỏ/lớn hơn). DoG xấp xỉ hiệu quả LoG qua ba bước (S26):

1. Làm mờ ảnh với kernel Gauss kích thước $\sigma$.
2. Làm mờ ảnh với kernel Gauss kích thước $k\sigma$.
3. Lấy (1) trừ đi (2).

Để phát hiện blob trong cả **không gian và tỷ lệ**, ta tìm các **cực đại và cực tiểu** của toán tử LoG/DoG (S27):

- **Cực đại (Maxima)** = các đốm tối trên nền sáng (theo quy ước $G_\sigma - G_{k\sigma}$ / tâm dương minh họa ở S27);
- **Cực tiểu (Minima)** = các đốm sáng trên nền tối (ví dụ các đốm trắng trên cánh bướm sẫm màu ở S27).

Trong thực tế, cực trị DoG trong **không gian vị trí–tỷ lệ (position-scale space)** được tìm bằng cách tạo một chồng ảnh làm mờ Gauss ở các tỷ lệ liên tiếp ($\sigma, k\sigma, 2k\sigma, \dots$ trên S28), trừ hai lớp kề nhau để tạo các tầng DoG, rồi so sánh từng pixel với các lân cận $3 \times 3$ ở tầng hiện tại cùng tầng trên và tầng dưới để thu danh sách keypoint ứng viên $(x, y, s)$ (S28). Slide 29 hiển thị các blob phát hiện được dưới dạng các vòng tròn có bán kính tỷ lệ với thang $s$ trên ảnh con bướm.

> [!note] Bổ sung (Supplementary) — vì sao DoG xấp xỉ LoG đã chuẩn hóa tỷ lệ
> Từ phương trình truyền nhiệt (khuếch tán) $\frac{\partial G}{\partial \sigma} = \sigma \nabla^2 G$, sai phân hữu hạn giữa hai tỷ lệ $k\sigma$ và $\sigma$ cho:
>
> $$
> G(x, y, k\sigma) - G(x, y, \sigma) \approx (k - 1) \sigma^2 \nabla^2 G
> $$
>
> Lưu ý thừa số $\sigma^2$! Nhân $\nabla^2 G$ với $\sigma^2$ chính là chuẩn hóa tỷ lệ của Lindeberg, giúp độ lớn đáp ứng so sánh được giữa các tỷ lệ mà không cần chia tường minh cho $\sigma^4$. Nhờ vậy, hiệu giữa hai lớp kề nhau trong tháp Gauss tự động xấp xỉ LoG chuẩn hóa tỷ lệ trong khi tái sử dụng ngay các ảnh đã làm mờ của không gian tỷ lệ Gauss.

> [!question]- Tự kiểm tra — chọn tỉ lệ
> - Tỉ lệ đặc trưng (characteristic scale) của một điểm khóa là gì? *Tỉ lệ mà tại đó đáp ứng (ví dụ LoG chuẩn hóa theo tỉ lệ) đạt cực trị địa phương; nó được chọn độc lập trong từng ảnh (S20–S24).*
> - Vì sao dùng DoG thay vì LoG? *DoG, hiệu của hai ảnh làm mờ Gauss kề nhau, xấp xỉ LoG và tính rẻ hơn nhiều (S26–S28).*

## 5. Đặc trưng cục bộ bất biến và SIFT

### 5.1 Mục tiêu bất biến, histogram và tổng quan SIFT

Mục tiêu của ta là trích xuất các **đặc trưng cục bộ bất biến** ổn định trước (S30):

- **Biến đổi hình học:** tịnh tiến (translation), quay (rotation), và co giãn tỷ lệ (scale);
- **Biến đổi quang học:** thay đổi độ sáng (brightness), độ phơi sáng (exposure), v.v.

Trong khi **histogram toàn cục** biểu diễn phân bố màu sắc, kết cấu hay độ sâu trên toàn bức ảnh (như biểu đồ sáng trên máy ảnh), descriptor cục bộ tính **histogram cục bộ cho từng điểm được phát hiện** (S31). Cụ thể, ta tính histogram cục bộ cho **kết cấu (texture)** hoặc **histogram hướng gradient cục bộ** — nổi bật nhất là **SIFT (Scale Invariant Feature Transform)** (Lowe, 2004; slide ghi nhận ~40k trích dẫn) (S32).

Mỗi đặc trưng SIFT gồm hai phần (S33):

- **Keypoint:** `(Location, Scale, Orientation)` (Vị trí, Tỷ lệ, Hướng).
- **Descriptor:** vector đặc trưng $4 \times 4 \times 8 = 128$ chiều.

**Pipeline của SIFT** gồm bốn giai đoạn (S34–S35):

```mermaid
flowchart LR
    I["Image"] --> Det["Local Feature Detector (DoG extrema + refinement)"]
    Det --> Ori["Orientation Estimation"]
    Ori --> Desc["Feature Descriptor (128-D vector)"]
```

Chi tiết từng giai đoạn (S35):

1. **Phát hiện đặc trưng cục bộ:** Tìm cực trị DoG trong không gian tỷ lệ.
2. **Hậu xử lý:** Nội suy vị trí, loại bỏ các điểm độ tương phản thấp, và loại bỏ các điểm nằm dọc theo cạnh.
3. **Ước lượng hướng:** Gán hướng chính cho từng keypoint.
4. **Trích xuất descriptor:** Động lực — ta muốn có *một chút* nhạy cảm với bố cục không gian nhưng không quá khắt khe (so từng pixel rất dễ hỏng khi lệch nhẹ), nên các khối histogram hướng giải quyết đúng nhu cầu này.

### 5.2 Phát hiện trong không gian tỷ lệ, NMS và tinh chỉnh keypoint

- **Gaussian Scale Space (GSS) và DoG Scale Space (DoGSS)** (S36): GSS được tạo bằng cách tích chập lặp đi lặp lại ảnh với kernel Gauss qua nhiều mức độ phân giải (Level 0 là ảnh gốc, Level 1 độ phân giải $1/2$ qua làm mờ và lấy mẫu giảm, Level 2 là $1/4$, Level 3 là $1/8$, Level 4 là $1/16$). DoGSS được tạo bằng cách lấy hai lớp GSS kề nhau trừ cho nhau.
- **Khử cực đại không cục bộ trong không gian tỷ lệ** (S37): Tìm cực trị cục bộ (cực đại hoặc cực tiểu) trong DoGSS bằng cách so sánh mỗi điểm (`X`) với 26 lân cận ($8$ điểm cùng tầng $+ 9$ điểm tầng trên $+ 9$ điểm tầng dưới) để xác định các keypoint ban đầu.
- **Tinh chỉnh và loại bỏ keypoint** (S38):
  - **Tinh chỉnh (Refine):** Khớp một mặt cong bậc hai 3D theo $(x, y, \text{scale})$ vào các giá trị DoGSS quanh keypoint ban đầu và lấy đỉnh mặt cong làm tọa độ và tỷ lệ tinh chỉnh.
  - **Loại bỏ (Elimination):** Loại các keypoint có **đáp ứng DoG tinh chỉnh thấp** (độ tương phản thấp, dễ nhiễu) và loại các keypoint có **đáp ứng cạnh cao** (định vị kém dọc theo cạnh).

> [!note] Bổ sung (Supplementary) — cách SIFT loại keypoint trên cạnh
> Tương tự Harris loại cạnh khi một trị riêng của $M$ lớn và trị riêng kia nhỏ, SIFT xét ma trận Hessian $2 \times 2$: $H = \begin{bmatrix} D_{xx} & D_{xy} \\ D_{xy} & D_{yy} \end{bmatrix}$ của hàm DoG tại keypoint. Thay vì tính trực tiếp hai trị riêng, SIFT kiểm tra điều kiện $\frac{\operatorname{Tr}(H)^2}{\det(H)} < \frac{(r + 1)^2}{r}$ (thường chọn $r = 10$ trong bài báo của Lowe), loại bỏ những điểm có tỷ số độ cong chính vượt quá $r$.

### 5.3 Chuẩn hóa hướng

Để đạt **bất biến phép quay**, SIFT ước lượng hướng chuẩn cho từng keypoint đã tinh chỉnh (S39–S41):

1. **Tính độ lớn và hướng gradient** trong một cửa sổ nhỏ quanh keypoint trên ảnh đã làm mượt Gauss $L(x, y, \sigma) = G(x, y, \sigma) * I(x, y)$ ứng với tỷ lệ phát hiện của điểm đó (S39):

$$
L(x, y, \sigma) = G(x, y, \sigma) * I(x, y)
$$

$$
m(x, y) = \sqrt{(L(x + 1, y) - L(x - 1, y))^2 + (L(x, y + 1) - L(x, y - 1))^2}
$$

$$
\theta(x, y) = \tan^{-1}\!\left(\frac{L(x, y + 1) - L(x, y - 1)}{L(x + 1, y) - L(x - 1, y)}\right)
$$

2. **Lập histogram hướng** (S39): Chia hướng gradient thành các ngăn (thường dùng **36 bins**, mỗi bin $10^\circ$ phủ đủ $360^\circ$), trong đó mỗi phiếu được gán trọng số bằng độ lớn gradient $m(x, y)$ và một hàm trọng số Gauss đặt tâm tại keypoint.
3. **Chọn hướng** (S40): Gán **hướng trội (dominant orientation)** (đỉnh cao nhất của histogram) làm hướng của keypoint. Nếu có nhiều đỉnh hoặc các ngăn khác có giá trị vượt quá **$0.8 \times$ đỉnh**, tạo một **keypoint/descriptor riêng** cho mỗi hướng đó (tất cả có cùng vị trí $(x, y)$ và tỷ lệ).
4. **Chuẩn hóa tọa độ và tỷ lệ** (S41): Xoay hệ tọa độ và góc gradient về theo hướng chuẩn $\theta_{\text{keypoint}}$, đồng thời co giãn kích thước cửa sổ lấy mẫu theo tỷ lệ $\sigma$ nơi điểm được tìm thấy.

### 5.4 Tạo descriptor, làm mượt và bất biến chiếu sáng

Lúc này mỗi keypoint đã có `(Location, Scale, Orientation)` (S42). Bước tiếp theo là tính một descriptor cho vùng ảnh cục bộ quanh keypoint vừa **có tính phân biệt cao** vừa **bất biến tối đa** trước thay đổi góc nhìn và chiếu sáng (S42):

1. **Lưới ô và histogram hướng** (S43–S44):
   - Lấy cửa sổ cục bộ $16 \times 16$ quanh điểm phát hiện (đã chuẩn hóa tỷ lệ và hướng) và chia thành lưới **$4 \times 4$ ô**, mỗi ô kích thước $4 \times 4$ pixel. *(Lưu ý: slide 43 viết "Divide it into $n \times n$ cells (usually $n = 2$)" khi minh họa bằng lưới $8 \times 8$, còn slide 44 nêu rõ cấu hình SIFT đầy đủ là mảng $4 \times 4$ ô kích thước $4 \times 4$.)*
   - Nhân độ lớn gradient với một **hàm trọng số Gauss** có $\sigma = 0.5$ bề rộng cửa sổ để giảm dần mượt mà ở vùng rìa (S43).
   - Trong mỗi ô của lưới $4 \times 4 = 16$ ô, tính một **histogram hướng gradient 8 bin** tính tương đối so với hướng trội của keypoint (S43–S44).
   - Ghép tất cả $4 \times 4 \times 8$ giá trị thành một **vector đặc trưng 128 chiều** (S44).
2. **Đảm bảo độ mượt bằng nội suy tam tuyến tính (trilinear interpolation)** (S45):
   - Bên cạnh gán trọng số Gauss theo không gian, SIFT dùng **nội suy tam tuyến tính** trên $(x, y, \theta)$: mỗi mẫu gradient đóng góp trọng số vào **8 bin** ($4$ ô không gian lân cận $\times$ $2$ bin hướng lân cận). Điều này tránh nhảy vọt giá trị descriptor khi điểm mẫu dịch chuyển nhẹ qua ranh giới ô hoặc ranh giới bin góc.
3. **Giảm ảnh hưởng của thay đổi chiếu sáng** (S46):
   - Trước khi chuẩn hóa, các giá trị histogram tỷ lệ theo độ lớn gradient nên chưa bất biến với độ sáng/tương phản.
   - **Bước 1 (Chuẩn hóa $\ell_2$):** Chuẩn hóa vector 128 chiều về độ dài đơn vị ($\|\mathbf{v}\|_2 = 1$). Bước này triệt tiêu thay đổi cường độ nhân vô hướng ($I \to cI$).
   - **Bước 2 (Cắt ngưỡng / clamping):** Giới hạn các thành phần $> 0.2$ xuống $0.2$, tránh việc một vài gradient quá lớn (do phản chiếu chói sáng hoặc bão hòa cảm biến phi tuyến) chi phối toàn bộ vector.
   - **Bước 3 (Chuẩn hóa lại):** Chuẩn hóa vector đã cắt ngưỡng về độ dài đơn vị lần nữa.

### 5.5 Đánh giá SIFT và sử dụng trong OpenCV

Để đánh giá descriptor cục bộ, các ảnh dữ liệu được biến đổi có kiểm soát — quay, co giãn tỷ lệ, kéo giãn affine, thay đổi độ sáng/tương phản và thêm nhiễu pixel — rồi kiểm tra độ khớp trước và sau biến đổi theo các tiêu chí (S47):

- độ nhạy với số bin hướng và số vùng con;
- độ ổn định trước nhiễu;
- độ ổn định trước biến đổi affine;
- tính phân biệt của đặc trưng.

Trong ví dụ đánh giá trên slide 48, khi đồng thời quay ($15^\circ$), thu nhỏ ($90\%$), kéo giãn ngang ($110\%$), giảm sáng ($-10\%$), giảm tương phản ($90\%$) và thêm nhiễu pixel, **78%** số keypoint vẫn khớp chính xác (S48).

Slide 49 đưa ra đoạn mã OpenCV minh họa trích xuất SIFT:

```text
img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
sift = cv2.xfeatures2d.SIFT_create()
kp, des = sift.detectAndCompute(img, None)
img = cv2.drawKeypoints(gray, kp, img)

def extract_sift_features(X):
    image_descriptors = []
    sift = cv2.xfeatures2d.SIFT_create()
    for i in range(len(X)):
        _, des = sift.detectAndCompute(X[i], None)
        image_descriptors.append(des)
    return image_descriptors
```

> [!note] Bổ sung (Supplementary) — lưu ý phiên bản OpenCV cho SIFT
> Slide dùng API của OpenCV 3 `cv2.xfeatures2d.SIFT_create()` (thời điểm SIFT còn nằm trong `opencv-contrib` do bản quyền). Sau khi bằng sáng chế SIFT hết hạn năm 2020, các bản OpenCV hiện đại (4.4+) đưa SIFT thẳng vào module chính qua `cv2.SIFT_create()`. Ngoài ra, dòng `drawKeypoints(gray, kp, img)` trên slide giả định biến `gray` đã được tạo sẵn từ ảnh xám.

> [!question]- Tự kiểm tra — SIFT
> - Bộ mô tả SIFT 128 chiều được tạo thế nào? *Một lưới 4 × 4 ô quanh điểm khóa, mỗi ô một histogram hướng gradient 8 bin: 4 × 4 × 8 = 128 (S42–S44).*
> - Vì sao phải xoay mảnh ảnh về hướng chủ đạo trước? *Để cùng một mảnh trong ảnh bị xoay cho ra cùng một bộ mô tả (bất biến với phép xoay) (S39–S41).*
> - Vì sao chuẩn hóa, cắt ở 0.2, rồi chuẩn hóa lại? *Chuẩn hóa loại bỏ thay đổi độ tương phản; cắt ngưỡng hạn chế ảnh hưởng của ánh sáng phi tuyến như chói sáng (S45–S46).*

## 6. Các đặc trưng cục bộ khác

Slide 50 phân nhóm các đặc trưng cục bộ khác thành hai hướng tiếp cận (S50):

- **Đặc trưng thiết kế thủ công (Handcrafted features):** **SURF** (Speeded-Up Robust Features), **BRIEF** (Binary Robust Independent Elementary Features), **BRISK**, **FREAK**, **FRIF**, **DAISY**.
- **Đặc trưng học từ dữ liệu (Learned features):**
  - **Học truyền thống:** **ASR**, **Brown's Descriptor**.
  - **Học sâu (Deep Learning):** **LIFT** (Learned Invariant Feature Transform), **TFeat**.

> [!note] Bổ sung (Supplementary) — vì sao ra đời các descriptor nhị phân và descriptor học sâu
> Vector 128 chiều số thực và tháp DoG của SIFT rất chính xác nhưng khá chậm cho thiết bị di động thời gian thực hoặc kho ảnh cực lớn. Các descriptor nhị phân như BRIEF, BRISK và FREAK so sánh các cặp cường độ điểm ảnh đã làm mượt để tạo chuỗi bit gọn nhẹ, khớp cực nhanh bằng khoảng cách Hamming, còn SURF tăng tốc nhờ ảnh tích phân (integral images). Các descriptor học (từ phép chiếu phân biệt của Brown đến mạng nơ-ron trên patch như LIFT và TFeat) tối ưu trực tiếp bộ phát hiện và biểu diễn từ các cặp patch khớp và không khớp.

## 7. Bổ sung (Supplementary) — tính gradient ảnh, đáp ứng Harris và chuẩn hóa SIFT bằng Python

Đoạn mã Python thuần thư viện chuẩn dưới đây cài đặt: (1) gradient sai phân tiến từ **(S4)**, (2) ma trận mô-men bậc hai $M$, hai trị riêng $(\lambda_1, \lambda_2)$ và hàm đáp ứng Harris $R$ từ **(S15)** trên ba mảng tổng hợp $5 \times 5$ (vùng phẳng, cạnh, góc), và (3) quy trình chuẩn hóa $\ell_2$ – cắt ngưỡng $0.2$ – chuẩn hóa lại của SIFT từ **(S46)**.

```python
import math


def gradients_forward(patch):
    """Forward differences df/dx = f(x+1, y) - f(x, y), df/dy = f(x, y+1) - f(x, y) (S4)."""
    h, w = len(patch), len(patch[0])
    gx = [[0.0] * (w - 1) for _ in range(h - 1)]
    gy = [[0.0] * (w - 1) for _ in range(h - 1)]
    for y in range(h - 1):
        for x in range(w - 1):
            gx[y][x] = float(patch[y][x + 1] - patch[y][x])
            gy[y][x] = float(patch[y + 1][x] - patch[y][x])
    return gx, gy


def harris_metrics(patch, alpha=0.04):
    """Compute structure tensor M, eigenvalues, and Harris response R (S15)."""
    gx, gy = gradients_forward(patch)
    sxx = sum(gx[y][x] ** 2 for y in range(len(gx)) for x in range(len(gx[0])))
    syy = sum(gy[y][x] ** 2 for y in range(len(gy)) for x in range(len(gy[0])))
    sxy = sum(gx[y][x] * gy[y][x] for y in range(len(gx)) for x in range(len(gx[0])))

    det = sxx * syy - sxy * sxy
    trace = sxx + syy
    disc = math.sqrt(max(0.0, (sxx - syy) ** 2 + 4.0 * sxy * sxy))
    lam1 = 0.5 * (trace + disc)
    lam2 = 0.5 * (trace - disc)
    r = det - alpha * (trace ** 2)
    return lam1, lam2, r


flat_patch = [
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
]

edge_patch = [
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
]

corner_patch = [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
]

for name, p in (("flat", flat_patch), ("edge", edge_patch), ("corner", corner_patch)):
    lam1, lam2, r = harris_metrics(p)
    print(f"{name:6s} -> lam1={lam1:10.1f}, lam2={lam2:10.1f}, R={r:12.1f}")


def sift_illumination_norm(vec, clamp=0.2):
    """L2-normalize, clamp > 0.2, and renormalize (S46)."""
    norm1 = math.sqrt(sum(v * v for v in vec))
    v1 = [v / norm1 for v in vec]
    clamped = [min(v, clamp) for v in v1]
    norm2 = math.sqrt(sum(v * v for v in clamped))
    return [round(v / norm2, 4) for v in clamped]


raw = [10.0, 2.0, 2.0, 1.0, 1.0, 1.0, 1.0, 1.0]
scaled = [3.0 * x for x in raw]
print("SIFT norm (raw):   ", sift_illumination_norm(raw))
print("SIFT norm (scaled):", sift_illumination_norm(scaled))
# flat   -> lam1=       0.0, lam2=       0.0, R=         0.0
# edge   -> lam1=   40000.0, lam2=       0.0, R= -64000000.0
# corner -> lam1=   20000.0, lam2=   20000.0, R= 336000000.0
# SIFT norm (raw):    [0.5079, 0.4778, 0.4778, 0.2389, 0.2389, 0.2389, 0.2389, 0.2389]
# SIFT norm (scaled): [0.5079, 0.4778, 0.4778, 0.2389, 0.2389, 0.2389, 0.2389, 0.2389]
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Đặc trưng toàn cục và cục bộ**; **bốn tính chất** của đặc trưng cục bộ tốt (S5–S11).
> - **Harris**: ý tưởng dịch cửa sổ, ma trận $M$, đáp ứng $R$, và cách phân loại góc / cạnh / phẳng từ $R$ hoặc các trị riêng (S12–S16).
> - **Tính bất biến của Harris**: xoay có, cộng độ sáng có, tương phản một phần, **tỉ lệ không** (S17–S19).
> - **Chọn tỉ lệ tự động**; **LoG và DoG** và vì sao dùng DoG (S20–S28).
> - **Các bước của SIFT theo thứ tự**: cực trị DoG → tinh chỉnh và loại điểm yếu/điểm cạnh → hướng (36 bin) → bộ mô tả 4 × 4 × 8 → chuẩn hóa, cắt 0.2, chuẩn hóa lại (S30–S46).
> - **Bộ dò và bộ mô tả**: điểm khóa ở đâu và trông như thế nào.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Phát hiện (detection) vs. mô tả (description):** Bộ phát hiện (như Harris, DoG) chỉ ra keypoint nằm *ở đâu* (và ở tỷ lệ/hướng nào); bộ mô tả (như vector histogram 128 chiều của SIFT) mã hóa *nội dung* của vùng chuẩn hóa quanh keypoint để so khớp.
- **Harris KHÔNG giải trị riêng tường minh:** Dù $R = \lambda_1 \lambda_2 - \alpha(\lambda_1 + \lambda_2)^2$ được giải thích theo hai trị riêng, khi tính thực tế ta dùng trực tiếp $\det(M) - \alpha(\operatorname{trace}(M))^2$ nên không cần phép lấy căn bậc hai.
- **Giới hạn bất biến của Harris:** Harris bất biến với phép quay và bất biến với phép cộng hằng số sáng, chỉ bất biến một phần với nhân độ tương phản (ngưỡng phụ thuộc độ sáng), và **không bất biến với tỷ lệ** — phóng to làm góc biến thành cạnh trong cửa sổ cố định.
- **DoG so với LoG:** DoG không phải thuật toán tách rời hoàn toàn; nó là phép xấp xỉ hiệu quả cho LoG đã chuẩn hóa tỷ lệ bằng cách trừ hai tầng ảnh làm mờ Gauss kề nhau.
- **Histogram hướng của keypoint vs. histogram của descriptor trong SIFT:** Giai đoạn gán hướng dùng **36 bins** ($10^\circ$ mỗi bin) trên cửa sổ quanh keypoint và sinh thêm keypoint cho các đỉnh phụ $\ge 0.8 \times$ đỉnh; giai đoạn tạo descriptor dùng lưới không gian **$4 \times 4$** với các histogram hướng **8 bin** ($4 \times 4 \times 8 = 128$ chiều) đã xoay theo hướng chính.
- **Vì sao cắt ngưỡng SIFT ở $0.2$ rồi chuẩn hóa lại:** Chuẩn hóa $\ell_2$ đơn vị khử phép nhân độ tương phản tuyến tính ($I \to cI$), còn cắt ngưỡng $0.2$ và chuẩn hóa lại giúp kìm hãm các gai gradient phi tuyến (như ánh phản chiếu chói) để phân bố hướng ở các bin còn lại vẫn giữ vai trò quyết định.

## Tóm tắt

- Đặc trưng cục bộ mô tả độc lập từng mảng ảnh nhỏ, hỗ trợ khớp và căn chỉnh bất chấp nền nhiễu, che khuất và đổi góc nhìn; đặc trưng tốt đảm bảo **tính lặp lại, tính nổi bật, tính gọn nhẹ/hiệu quả và tính cục bộ**.
- **Bộ phát hiện góc Harris** tìm các điểm có biến thiên cường độ lớn theo mọi hướng thông qua $R = \det(M) - \alpha(\operatorname{trace}(M))^2$ ($R > 0$ là góc, $R < 0$ là cạnh, $|R|$ nhỏ là vùng phẳng), bất biến với phép quay nhưng **không bất biến với tỷ lệ**.
- **Lựa chọn tỷ lệ tự động** tìm tỷ lệ đặc trưng của từng keypoint độc lập trên mỗi ảnh tại cực trị cục bộ trong không gian tỷ lệ; **DoG** xấp xỉ hiệu quả **LoG** bằng cách trừ các tầng Gauss kề nhau và kiểm tra lân cận $3 \times 3 \times 3$.
- **SIFT** kết hợp phát hiện cực trị DoG trong không gian tỷ lệ, tinh chỉnh bậc hai 3D cùng lọc độ tương phản thấp/cạnh, gán hướng trội bằng histogram 36 bin (giữ thêm đỉnh phụ $\ge 0.8 \times$ đỉnh), và xây dựng descriptor hướng gradient $4 \times 4 \times 8 = 128$ chiều làm mượt bằng trọng số Gauss và nội suy tam tuyến tính, sau đó chuẩn hóa $\ell_2$, cắt ngưỡng $0.2$ và chuẩn hóa lại.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **image gradient** (gradient ảnh) | độ sáng thay đổi nhanh cỡ nào tại một điểm ảnh, theo hướng nào |
| **global feature** (đặc trưng toàn cục) | một mô tả cho cả bức ảnh (ví dụ histogram màu) |
| **local feature** (đặc trưng cục bộ) | mô tả một mảnh nhỏ quanh một điểm khóa |
| **keypoint / interest point** (điểm khóa) | một điểm đặc trưng (góc, đốm) tìm lại được trong ảnh khác |
| **detector** (bộ dò) | phương pháp tìm điểm khóa (Harris, DoG) |
| **descriptor** (bộ mô tả) | vectơ số mô tả mảnh ảnh của một điểm khóa (SIFT: 128 số) |
| **corner** (góc) | điểm mà độ sáng thay đổi mạnh theo mọi hướng |
| **second-moment matrix M** (ma trận mômen bậc hai) | tóm tắt 2×2 các gradient trong một cửa sổ; trị riêng cho biết phẳng / cạnh / góc |
| **scale space** (không gian tỉ lệ) | ảnh được làm mờ ở nhiều mức, để tìm đặc trưng ở mọi kích thước |
| **LoG / DoG** | Laplacian of Gaussian, bộ dò đốm, và Difference of Gaussians, xấp xỉ nhanh của nó |
| **invariance** (tính bất biến) | mô tả không đổi dưới một phép biến đổi (xoay, tỉ lệ, ánh sáng) |
| **SIFT** | Scale-Invariant Feature Transform: điểm khóa DoG cộng histogram gradient 128 chiều |

## Câu hỏi ôn tập

1. Với sai phân hữu hạn rời rạc $g_x = f(x+1, y) - f(x, y)$ và $g_y = f(x, y+1) - f(x, y)$, độ lớn và hướng gradient được tính như thế nào, và các kernel tích chập 1D tương ứng là gì?
2. Liệt kê ba thành phần chính của một pipeline đặc trưng cục bộ và bốn tính chất của đặc trưng tốt.
3. Vì sao bộ phát hiện góc Harris dùng $R = \det(M) - \alpha(\operatorname{trace}(M))^2$ thay vì tính trực tiếp hai trị riêng $\lambda_1, \lambda_2$, và dấu/độ lớn của $R$ biểu thị điều gì cho vùng phẳng, cạnh và góc?
4. Vì sao bộ phát hiện góc Harris không bất biến với phép co giãn tỷ lệ ảnh?
5. Giải thích cách lựa chọn tỷ lệ tự động giúp hai bức ảnh của cùng một vật thể ở hai tỷ lệ khác nhau tạo ra các vùng cục bộ khớp được với nhau.
6. Difference-of-Gaussian (DoG) xấp xỉ Laplacian-of-Gaussian (LoG) bằng cách nào, và các keypoint ứng viên được tìm ra sao trong không gian vị trí–tỷ lệ của DoG?
7. Trong chuẩn hóa hướng SIFT, thường dùng bao nhiêu bin histogram, và khi nào SIFT tạo nhiều descriptor tại cùng một vị trí $(x, y, \sigma)$?
8. Trình bày cách SIFT tạo vector descriptor 128 chiều, lý do dùng nội suy tam tuyến tính (vào 8 bin), và tác dụng của chuỗi chuẩn hóa–cắt ngưỡng($0.2$)–chuẩn hóa lại.

> [!question]- Đáp án ngắn
> 1. Độ lớn $m = \sqrt{g_x^2 + g_y^2}$ và hướng $\theta = \tan^{-1}(g_y / g_x)$; các kernel lần lượt là $[-1 \;\; 1]$ theo phương ngang và $[-1 \;\; 1]^T$ theo phương dọc.
> 2. Thành phần: Detection (Phát hiện), Description (Mô tả), Matching (Khớp). Tính chất: Repeatability (Tính lặp lại), Saliency (Tính nổi bật), Compactness and efficiency (Gọn nhẹ và hiệu quả), Locality (Tính cục bộ).
> 3. Tính $\det(M)$ và $\operatorname{trace}(M)$ tránh được căn bậc hai mà vẫn cho đúng $\lambda_1\lambda_2 - \alpha(\lambda_1+\lambda_2)^2$. $|R|$ nhỏ = vùng phẳng; $R < 0$ (độ lớn lớn) = cạnh; $R > 0$ (lớn) = góc.
> 4. Với kích thước cửa sổ cố định, việc phóng to làm đường cong góc mở rộng ra khiến mọi cửa sổ nhỏ dọc theo biên chỉ nhìn thấy một cạnh thay vì biến thiên cường độ theo mọi hướng.
> 5. Mỗi ảnh tự tìm độc lập tỷ lệ $\sigma$ nơi hàm đáp ứng chuẩn hóa tỷ lệ đạt cực đại cục bộ (đỉnh scale signature), rồi co giãn vùng đó về một kích thước chuẩn cố định.
> 6. Làm mờ ảnh với $\sigma$ và $k\sigma$ rồi trừ nhau; các keypoint ứng viên $(x, y, s)$ là cực trị cục bộ (cực đại hoặc cực tiểu) so với 26 lân cận trong khối vị trí–tỷ lệ $3 \times 3 \times 3$.
> 7. Thường dùng 36 bins ($10^\circ$ mỗi bin). Bất cứ khi nào có đỉnh hướng khác hoặc bin vượt quá $0.8 \times$ đỉnh cao nhất, một descriptor riêng được tạo tại cùng vị trí và tỷ lệ đó.
> 8. Cửa sổ chuẩn hóa $16 \times 16$ chia thành $4 \times 4$ ô với các histogram hướng 8 bin ($4 \times 4 \times 8 = 128$). Nội suy tam tuyến tính chia phiếu cho 4 ô không gian $\times$ 2 bin góc để tránh nhảy bậc ở ranh giới. Chuẩn hóa đơn vị khử co giãn sáng tuyến tính, cắt ngưỡng $> 0.2$ hạn chế điểm chói sáng, và chuẩn hóa lại khôi phục độ dài đơn vị.

## Tài liệu tham khảo

- Slide bài giảng: `w3-Local Features (local teaching source)` (slides 1–50), Information Retrieval Introduction to Information Retrieval (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Teaching plan (riêng tư).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., Springer, 2022 — Chương 7 ("Feature detection and matching"), được trích dẫn trên slide 2 (`https://szeliski.org/Book/`).
- Các công trình nền tảng được nêu trên slide: C. Harris và M. Stephens (1988) cho Harris corner detector (S13); T. Lindeberg et al. (1996) cho lựa chọn tỷ lệ tự động (S22); D. G. Lowe (2004) cho SIFT (S32).

Bài trước: [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
