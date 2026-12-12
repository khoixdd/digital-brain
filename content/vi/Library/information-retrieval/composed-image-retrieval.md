---
title: Bài 8.1 — Truy xuất ảnh kết hợp (Composed Image Retrieval)
note_id: information-retrieval-composed-image-retrieval
lang: vi
type: article
order: 81
sources:
  - Composed Image Retrieval (local teaching source) (slides 1–95)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 5996f1e71257
tags:
  - information-retrieval
  - composed-image-retrieval
  - multimodal
  - vision-language
  - zero-shot
  - reranking
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Composed Image Retrieval (local teaching source)` (slide 1–95; TS. Lê Trung Nghĩa, Khoa Công nghệ Thông tin, Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM). **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, tính toán mẫu, sơ đồ Mermaid và code Python được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh đề cương.** Chủ đề bổ sung năm 2026 mở rộng nội dung truy xuất ảnh và chỉnh sửa truy vấn (đề cương §5: S10, S13, S14), nối tiếp trực tiếp [[vi/Library/information-retrieval/interactive-search-and-relevance-feedback|Bài 7.2]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Đôi khi cách tốt nhất để nói điều mình muốn là "cái này, nhưng khác đi": ảnh một chiếc váy cộng câu "màu đỏ, tay dài". **Truy xuất ảnh kết hợp (composed image retrieval, CIR)** xử lý đúng kiểu truy vấn này: một **ảnh tham chiếu (reference image)** cộng một **văn bản sửa đổi (modification text)**, và mục tiêu là một ảnh thực hiện thay đổi đó mà vẫn giữ mọi thứ còn lại. Đó là một vòng của phản hồi bằng ngôn ngữ tự nhiên đã gặp ở [[vi/Library/information-retrieval/interactive-search|Bài 7.1]]. Bộ slide dài này (95 slide) định nghĩa bài toán, giải thích các bộ mã hóa thị giác–ngôn ngữ làm nền (bộ mã hóa kép kiểu CLIP và bộ mã hóa hợp nhất), các bộ dữ liệu chuẩn và chỉ số, phương pháp có giám sát, phương pháp zero-shot không cần bộ ba có nhãn, xếp hạng lại có suy luận, và các mở rộng. Khi ôn thi, hãy tập trung vào định nghĩa, hai yêu cầu, sự đánh đổi giữa các bộ mã hóa, các chỉ số và bốn họ zero-shot; nhiều mô hình có tên riêng chỉ là ví dụ.

Tìm kiếm truyền thống yêu cầu người dùng diễn đạt toàn bộ nhu cầu thông tin bằng từ khóa (truy xuất văn bản–ảnh) hoặc bằng một ảnh ví dụ duy nhất (truy xuất ảnh–ảnh). **Truy xuất ảnh kết hợp (Composed Image Retrieval — CIR)** kết hợp cả hai phương thức thành một truy vấn đa phương thức $q = (I_{\text{ref}}, T_{\text{mod}})$: **ảnh tham chiếu (reference image)** neo giữ những gì cần bảo toàn, còn **văn bản chỉnh sửa (modification text)** chỉ định phần phải thay đổi (S1–S4). Vì một điểm số tương đồng duy nhất che giấu hai yêu cầu cạnh tranh nhau—**thỏa mãn chỉnh sửa (edit satisfaction)** và **bảo toàn tham chiếu (reference preservation)**—CIR bộc lộ các giới hạn cốt lõi của bộ mã hóa thị giác–ngôn ngữ dùng chung và thúc đẩy các kiến trúc hiện đại kết hợp lập chỉ mục dual-encoder nhanh với suy luận tinh tế, kiểm chứng ràng buộc và tương tác nhiều lượt (S5, S16, S66).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- hình thức hóa **Composed Image Retrieval (CIR)** dưới dạng xếp hạng theo $q = F(E_I(I_{\text{ref}}), E_T(T_{\text{mod}}))$ và phân rã một truy vấn thành hai yêu cầu **edit satisfaction** và **reference preservation**;
- đối chiếu **dual (bi-)encoder** (như CLIP) với **fusion (cross-)encoder** (như BLIP) về lập chỉ mục, độ trễ và gắn kết chi tiết (fine-grained grounding), đồng thời giải thích các điểm mù của CLIP (như sụp đổ với phủ định);
- lựa chọn **bộ chuẩn đánh giá CIR** phù hợp (FashionIQ, CIRR, CIRCO, LaSCo, MA-CIR, i-CIR, PinPoint, BenchCIR) và tính **$\text{Recall}@K$**, **$\text{Recall}_{\text{subset}}@K$**, **$\text{mAP}@K$** trong khi phát hiện lối tắt chỉ dùng văn bản và âm tính giả;
- so sánh các kiến trúc **CIR có giám sát (supervised CIR)** (TIRG, VAL, CoSMo, CIRPLANT, CLIP4Cir, SRAIN, CASE, ConText-CIR, ConeSep, ReCALL) và giải thích vì sao chi phí gán nhãn cùng nhiễu nhãn thúc đẩy hướng zero-shot;
- phân loại **bốn nhóm phương pháp CIR không cần nhãn bộ ba (zero-shot CIR)** (textual inversion, pipeline LLM không huấn luyện, generative proxy, và dữ liệu tổng hợp/MLLM) cùng sự đánh đổi giữa độ chính xác, độ trễ và khả năng diễn giải;
- mô tả **kiến trúc hai giai đoạn retrieve-then-verify**, các mô hình suy luận chuỗi tư duy và đa tác tử (MCoT-MVS, CIR-CoT, XR, OCTOPUS, FIRE-CIR), cùng các **mở rộng** sang hội thoại nhiều lượt (CoCo-IR/TIE), neo đối tượng/thực thể, video (CoVR/TARA), phác thảo và các miền chuyên biệt (HOMIE).

**Lộ trình.**

1. Bài toán: một ảnh cộng một câu; thỏa mãn chỉnh sửa và giữ nguyên tham chiếu (§1).
2. Nền tảng thị giác–ngôn ngữ: bộ mã hóa kép, bộ mã hóa hợp nhất, mốc đơn giản nhất, điểm mù của CLIP (§2).
3. Bộ dữ liệu và chỉ số: FashionIQ, CIRR, CIRCO, Recall@K, mAP@K, các bẫy (§3).
4. CIR có giám sát (§4).
5. CIR zero-shot: bốn họ (§5).
6. Xếp hạng lại và suy luận chi tiết (§6).
7. Mở rộng: hội thoại, neo theo thực thể, video, phác thảo + văn bản (§7).
8. Quy trình thực nghiệm, vấn đề mở, đạo đức (§8).
9. Mô phỏng Python các mốc so sánh và chỉ số (§9, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/image-encoding|Bài 6]] (CLIP, huấn luyện contrastive), [[vi/Library/information-retrieval/interactive-search|Bài 7.1]] (phản hồi bằng văn bản) và [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]] (recall, AP).

## 1. Động lực và định nghĩa bài toán

### 1.1 Vì sao "một ảnh cộng một câu" là một dạng truy vấn riêng

Một số nhu cầu thông tin thị giác dễ *chỉ ra bằng một ảnh ví dụ* và *điều chỉnh bằng một câu ngắn* hơn nhiều so với việc mô tả toàn bộ từ đầu bằng lời (S2–S3):

- **Chỉnh sửa khung cảnh và điều kiện (TIRG):** bắt đầu từ ảnh chụp Tháp Eiffel ban ngày có người, người dùng yêu cầu *"No people and switch to night-time"* (không có người và chuyển sang ban đêm); hoặc từ cảnh 3D các khối hình trên bàn, *"Add red cylinder to bottom-middle"* (S3).
- **Thuộc tính cụ thể so với tính chất trừu tượng (VAL):** từ một ảnh váy, người dùng có thể yêu cầu sửa thuộc tính cụ thể (*"I want a similar one but change black to pink"*) hoặc tính chất thị giác trừu tượng (*"I want it to has a light floral pattern"*) (S3).

### 1.2 Hình thức hóa và hai yêu cầu ẩn giấu

Về mặt hình thức, một truy vấn CIR là cặp $q = (I_{\text{ref}}, T_{\text{mod}})$ gồm ảnh tham chiếu $I_{\text{ref}}$ và văn bản chỉnh sửa $T_{\text{mod}}$ (S4). Hệ thống mã hóa cả hai đầu vào qua bộ mã hóa ảnh $E_I$ và bộ mã hóa văn bản $E_T$, kết hợp chúng bằng hàm tổng hợp $F$, rồi xếp hạng mọi ảnh $I$ trong kho ảnh $D$ (đã lập chỉ mục ngoại tuyến) theo mức độ thực hiện đúng thay đổi mà vẫn giữ nguyên phần còn lại (S4):

$$
q = F\big(E_I(I_{\text{ref}}),\, E_T(T_{\text{mod}})\big), \qquad I^* = \arg\max_{I \in D} \operatorname{sim}\big(q,\, E_I(I)\big)
$$

Một điểm số tương đồng duy nhất che giấu hai yêu cầu tách biệt (S5):

1. **Thỏa mãn chỉnh sửa (Edit satisfaction):** ảnh ứng viên phải thể hiện thay đổi được yêu cầu (ví dụ chiếc áo khoác nay đã thành màu đen).
2. **Bảo toàn tham chiếu (Reference preservation):** mọi thứ văn bản *không* yêu cầu thay đổi phải giữ nguyên (cùng người đó, chiếc xe đạp và bối cảnh).

Với truy vấn *"Change the jacket to black while keeping the bicycle and background unchanged"*, báo cáo tổng quan CIR (§1, §3.3) phân rã các thành phần ngữ nghĩa như sau (S5):

| Thành phần | Ví dụ | Hệ quả khi truy xuất |
| --- | --- | --- |
| Thực thể · thuộc tính | jacket · colour | Gắn chỉnh sửa vào đúng đối tượng và thuộc tính |
| Giá trị nguồn $\to$ đích | red $\to$ black | Nhận diện trạng thái gốc, yêu cầu trạng thái mới |
| Bảo toàn (Preserve) | bicycle, background | Loại bỏ các ứng viên làm thay đổi chúng |
| Quan hệ (Relation) | person beside bicycle | Giữ nguyên cấu trúc cảnh |

### 1.3 Giải phẫu truy vấn: tính tương đối, thiếu đặc tả và tính đa dạng của chỉnh sửa

Khác với chú thích ảnh (caption) thông thường, văn bản chỉnh sửa trong CIR mang tính **tương đối (relative)** chứ không đứng độc lập (S6):

- **Nghĩa tương đối:** cụm từ như *"Be a same breed dog with his puppy running"* hay *"Two dogs of the same breed on the floor"* chỉ có nghĩa khi đi kèm ảnh tham chiếu cho thấy giống chó cụ thể đó (S6).
- **Thiếu đặc tả (Underspecified):** màu sắc, tư thế và hậu cảnh được để ngầm định, nên nhiều ảnh đích khác nhau đều có thể đúng (S6).
- **Trộn lẫn giữ và đổi:** câu văn hòa trộn phần cần giữ nguyên và phần cần thay đổi mà không đánh dấu rõ từ nào thuộc vai trò nào (S6).

Người dùng viết nhiều kiểu chỉnh sửa khác nhau (S7):

- **Thuộc tính (Attribute):** màu sắc, chất liệu, độ dài tay áo;
- **Đối tượng (Object):** thêm, xóa hoặc thay thế một thực thể;
- **Số lượng (Count):** *"two dogs instead of one"*;
- **Không gian / hậu cảnh (Spatial / background):** *"on the floor"*, *"at sunset"*;
- **Góc nhìn & phong cách (Viewpoint & style):** *"from above"*, *"as a sketch"*;
- **Phủ định (Negation):** *"without the logo"*.

Các phương pháp như **CoSMo** (CVPR 2021) chia các thay đổi này thành chỉnh sửa **nội dung (content — cục bộ)** (ví dụ *"Similar t-shirt but has a different print"*) và **phong cách (style — toàn cục)** (ví dụ *"Similar t-shirt but blue instead of red"*) (S7).

### 1.4 Các tác vụ liên quan, liên hệ với RF/SBIR, lịch sử và ứng dụng

CIR giữ một vị trí riêng giữa các tác vụ truy xuất đa phương thức (S8):

| Tác vụ | Đầu vào | Mục tiêu chính | Quan hệ với CIR |
| --- | --- | --- | --- |
| Truy xuất văn bản–ảnh | Văn bản | Tìm ảnh khớp mô tả | Không có ảnh tham chiếu để bảo toàn |
| Truy xuất ảnh–ảnh | Ảnh tham chiếu | Tìm ảnh tương đồng thị giác | Không có chỉnh sửa tường minh bằng lời |
| **Truy xuất ảnh kết hợp (CIR)** | **Ảnh tham chiếu + văn bản chỉnh sửa** | **Áp dụng chỉnh sửa, giữ nguyên phần còn lại** | **Tác vụ cốt lõi** |
| Truy xuất hội thoại | Ảnh tham chiếu + phản hồi nhiều lượt | Tinh chỉnh dần ảnh đích | Mở rộng tương tác |
| Truy xuất video kết hợp | Video/khung hình tham chiếu + văn bản | Truy xuất video có thay đổi | Mở rộng theo thời gian |
| Truy xuất phác thảo + văn bản | Phác thảo + văn bản | Kết hợp cấu trúc nét vẽ và ngôn ngữ | Tác vụ đa phương thức lân cận |

**Liên hệ với Phản hồi liên quan (Relevance Feedback — RF) và SBIR.** Trong phản hồi liên quan Rocchio cổ điển ([[vi/Library/information-retrieval/interactive-search-and-relevance-feedback|Bài 7.2]]), người dùng đánh dấu kết quả liên quan ($D_{\text{rel}}$) hoặc không liên quan ($D_{\text{nonrel}}$) để dịch chuyển vector truy vấn (S9):

$$
q' = \alpha q + \beta \cdot \operatorname{mean}(D_{\text{rel}}) - \gamma \cdot \operatorname{mean}(D_{\text{nonrel}})
$$

Có thể xem CIR như **một vòng phản hồi** thay thế phán đoán nhị phân bằng **phản hồi tương đối bằng ngôn ngữ tự nhiên** trên một ảnh tham chiếu (ví dụ *"like this one, but with long sleeves"*); lặp lại qua nhiều lượt sẽ thành **CIR hội thoại** (S9). Tương tự Truy xuất ảnh dựa trên phác thảo (SBIR), CIR mang bản chất query-by-example, trong đó văn bản bổ sung thay đổi mong muốn (S9).

**Tiến hóa của lĩnh vực (2017–2026).** Nghiên cứu phát triển qua sáu giai đoạn gối đầu nhau (S10):

1. **2017–2019 (Thao tác thuộc tính, truy xuất tương tác sớm):** *Phản hồi văn bản có thể chỉnh sửa truy vấn thị giác bằng cách nào?*
2. **2020–2021 (Học kết hợp thị giác–ngôn ngữ):** *Nên hợp nhất đặc trưng ảnh và văn bản ra sao?*
3. **2022–2023 (VLM tiền huấn luyện, bộ chuẩn mới):** *Đặc trưng kiểu CLIP có hỗ trợ kết hợp được không?*
4. **2023–2024 (Zero-shot: textual inversion, prompting, dữ liệu tổng hợp):** *CIR có hoạt động được mà không cần bộ ba huấn luyện không?*
5. **2024–2025 (Ngữ nghĩa tinh tế, suy luận LLM, độ bền vững):** *Hệ thống có xử lý tin cậy các chỉnh sửa tinh vi không?*
6. **2025–2026 (Truy xuất đa tác tử, kiểm chứng, thích ứng tại thời điểm kiểm thử):** *Hệ thống truy xuất có thể tự suy luận và kiểm chứng ràng buộc không?*

Đáng chú ý là các ý tưởng cũ không biến mất: kết hợp đặc trưng vẫn là đường cơ sở mạnh và rẻ, còn suy luận giúp tăng độ chính xác nhưng tốn chi phí tính toán hơn (S10).

**Ứng dụng.** CIR hỗ trợ **thương mại điện tử & thời trang** (*"This dress, but in red and knee-length"*, động lực khởi đầu của CIR), **tìm kiếm ảnh sáng tạo & kho ảnh** (tìm biến thể theo mùa, góc chụp hay phong cách khác), **ảnh cá nhân & nhật ký đời sống (lifelogs)** (*"The photo of this dish, but the one we had at night"*), **địa danh & thực thể** (cùng địa điểm vào hoàng hôn, mùa đông hay từ trên cao), **các miền chuyên biệt** (viễn thám, ảnh y khoa, tìm kiếm người/tư thế, di sản văn hóa), và **trợ lý mua sắm/tìm kiếm tương tác** (S11).

> [!question]- Tự kiểm tra — bài toán
> - Một ảnh mục tiêu đúng phải thỏa hai điều gì? *Thực hiện chỉnh sửa được yêu cầu (**thỏa mãn chỉnh sửa**) và giữ phần còn lại của ảnh tham chiếu (**giữ nguyên tham chiếu**) (S4–S5).*
> - Vì sao văn bản sửa đổi không phải là chú thích của ảnh mục tiêu? *Nó mang tính tương đối ("dài hơn", "không có…"), bỏ sót nhiều thứ, và không nói thuộc tính nào cần giữ (S6).*

## 2. Nền tảng thị giác–ngôn ngữ

### 2.1 Bộ mã hóa kép (CLIP) và không gian nhúng chung

Mọi phương pháp CIR hiện đại đều dựa trên các bộ mã hóa thị giác–ngôn ngữ tiền huấn luyện và hàm tương đồng (S12). **CLIP** (huấn luyện trên $\sim 400\text{M}$ cặp ảnh–văn bản từ web) dùng kiến trúc **bộ mã hóa kép (dual-encoder)**: bộ mã hóa ảnh tạo vector nhúng $v_i$ và bộ mã hóa văn bản tạo vector nhúng $t_j$ trong cùng một không gian (S13). Với một batch gồm $N$ cặp ảnh–chú thích, hàm mất mát **InfoNCE** đối xứng kéo các cặp khớp trên đường chéo $(v_i, t_i)$ lại gần nhau và đẩy các mẫu âm trong batch ở ngoài đường chéo ra xa, với tham số nhiệt độ học được $\tau$ (S13):

$$
\mathcal{L} = -\frac{1}{N}\sum_{i=1}^{N} \log \frac{\exp(v_i \cdot t_i / \tau)}{\sum_{j=1}^{N} \exp(v_i \cdot t_j / \tau)}
$$

(Tính đối xứng cho cả hai chiều ảnh $\to$ văn bản và văn bản $\to$ ảnh.) Kết quả là một không gian nhúng thống nhất, nơi ảnh và mô tả của nó nằm gần nhau (S13).

### 2.2 Truy xuất trong không gian chung là tìm kiếm láng giềng gần nhất

Do biểu diễn của kho ảnh $E_I(I)$ nằm trong cùng không gian vector, truy xuất trở thành **tìm kiếm láng giềng gần nhất (nearest-neighbour search)** (S14):

- **Ngoại tuyến (một lần cho cả kho $10^5$–$10^9$ ảnh):** mã hóa từng ảnh trong kho bằng $E_I$ và dựng chỉ mục vector xấp xỉ (ANN) như **FAISS**, **HNSW** hoặc **IVF-PQ** (S14).
- **Trực tuyến (theo từng truy vấn):** mã hóa $(I_{\text{ref}}, T_{\text{mod}})$ và chạy $F$ đúng một lần để thu được $q$, sau đó lấy top-$K$ ứng viên theo độ tương tự cosine $\operatorname{sim}(q, v) = \frac{q \cdot v}{\|q\|\,\|v\|}$ (S14).

Cách này **rất rẻ lúc truy vấn** (một lượt mã hóa cộng tìm kiếm ANN dưới tuyến tính), nhưng có một đánh đổi lớn: **mọi tương tác giữa ảnh và văn bản phải diễn ra bên trong $F$ trước khi tìm kiếm — kho ảnh không bao giờ "nhìn thấy" truy vấn** (S14).

### 2.3 Bộ mã hóa hợp nhất (cross-encoder) so với bi-encoder

**Bộ mã hóa hợp nhất (Fusion / cross-encoder)** (ví dụ **BLIP**, **BLIP-2 Q-Former**, **ViLT**, **VLP transformers**) đưa đồng thời các patch ảnh và token văn bản qua các tầng transformer có self-attention và cross-attention ($\text{text} \leftrightarrow \text{image}$) (S15). Mọi token văn bản đều chú ý được tới mọi patch ảnh, giúp **gắn kết chi tiết (fine-grained grounding)** tốt hơn hẳn (ví dụ *"the left dog"*, *"the sleeve"*), đồng thời cho phép tổng hợp truy vấn từ token ảnh + văn bản trước khi truy xuất (như BLIP-2 Q-Former); tuy nhiên việc chấm điểm chung từng cặp $(\text{query}, \text{candidate})$ quá chậm cho cả kho lớn nên fusion encoder thường đóng vai trò **bộ tái xếp hạng (reranker)** (S15).

| Khía cạnh | Bi-encoder (kép) | Cross-encoder (hợp nhất) |
| --- | --- | --- |
| Tương tác | Chỉ ở tích vô hướng cuối cùng | Mức token, ở mọi tầng |
| Đặc trưng kho ảnh | Tính sẵn một lần, lập chỉ mục được | Tính lại cho từng cặp truy vấn–ứng viên |
| Chi phí mỗi truy vấn | Một lượt chạy + tìm kiếm ANN | Một lượt chạy cho mỗi ứng viên |
| Điểm mạnh | Tốc độ, quy mô, độ phủ (recall) | Độ chính xác, gắn kết vị trí, phủ định |
| Vai trò CIR điển hình | Giai đoạn 1: sinh ứng viên | Giai đoạn 2: kiểm chứng / tái xếp hạng |
| Ví dụ | CLIP, SigLIP, CLIP4Cir | BLIP ITM head, mô hình VQA, bộ chấm MLLM |

Điều này lặp lại bài học kinh điển của IR văn bản (**BM25 $\to$ tái xếp hạng BERT**): truy xuất rẻ ở quy mô lớn, rồi kiểm chứng đắt tiền trên top-$K$ (S16).

### 2.4 Đường cơ sở kết hợp đơn giản nhất và các điểm mù của CLIP

Đường cơ sở CIR không cần huấn luyện đơn giản nhất là trộn tuyến tính hai vector nhúng CLIP đã chuẩn hóa (hoặc nội suy cầu **SLERP** trên mặt cầu đơn vị) (S17):

$$
q = \operatorname{norm}\!\big(\lambda\, e(T_{\text{mod}}) + (1 - \lambda)\, e(I_{\text{ref}})\big)
$$

Trong đó $\lambda = 0$ cho tìm kiếm chỉ bằng ảnh và $\lambda = 1$ cho tìm kiếm chỉ bằng văn bản (S17). Dù đơn giản, phép cộng vector cho kết quả cạnh tranh đáng ngạc nhiên và là **đường cơ sở bắt buộc** trong mọi thực nghiệm CIR (S17). Quan trọng hơn, nghiên cứu *i-CIR* (NeurIPS 2025) quét giá trị $\lambda$ và phát hiện rằng trên **CIRR** và **FashionIQ**, điểm cao nhất đạt được ở $\lambda = 1$ (chỉ dùng văn bản), trong khi chỉ trên **i-CIR** đỉnh mới là một phép trộn thực sự: **nếu một bộ chuẩn giải được chỉ bằng văn bản, nó không kiểm tra khả năng kết hợp** (S17).

Hơn nữa, các VLM tương phản như CLIP có những **điểm mù** nghiêm trọng vì chúng hành xử một phần như **túi từ (bag of words)** (S18). Trên bộ chuẩn lựa chọn đôi **MA-CIR** (ICCV 2025, hạng mục naive-object, mức ngẫu nhiên $= 50\%$) (S18):

- **Phép thêm (Addition)** dễ với mọi phương pháp: **75–95% R@1** (LinCIR $75.3$, Slerp $76.3$, SPRC $79.4$, MagicLens $87.6$, và $>90$ cho E5-V cùng phương pháp của MA-CIR).
- **Phép phủ định (Negation) sụp đổ** dưới ngưỡng ngẫu nhiên $50\%$ ở các phương pháp dựa trên CLIP chuẩn: **Slerp $11.1\%$**, **MagicLens $22.2\%$**, **LinCIR $24.4\%$**, và **SPRC $33.3\%$** (trong khi E5-V đạt $47.4\%$ và phương pháp của MA-CIR đạt $73.0\%$). Phép thay thế (Replacement) cũng rất khó ($21.3$–$34.3\%$ ở các baseline, $52.0\%$ ở MA-CIR).
- Đếm số lượng, quan hệ không gian, trật tự từ và thuộc tính nhỏ cũng rất mong manh: câu *"Remove the dog"* vẫn chứa từ *"dog"*, nên vector truy vấn bị kéo *về phía* các ảnh có chó (S18).

> [!question]- Tự kiểm tra — bộ mã hóa
> - Bộ mã hóa kép và bộ mã hóa hợp nhất khác nhau thế nào? *Bộ mã hóa kép (CLIP) mã hóa ảnh và văn bản riêng, nên ảnh trong cơ sở dữ liệu được lập chỉ mục một lần và tìm nhanh, nhưng không xem được chi tiết của cặp cùng lúc; bộ mã hóa hợp nhất (ví dụ BLIP) đọc ảnh và văn bản cùng nhau, chính xác hơn nhưng phải chạy một lần cho mỗi ứng viên (S12–S16).*
> - Mốc kết hợp đơn giản nhất là gì, và quét $\lambda$ cho thấy điều gì? *$\operatorname{norm}(\lambda e(T) + (1-\lambda) e(I))$; trên CIRR và FashionIQ, chỉ văn bản ($\lambda = 1$) đã gần tốt nhất, nên điểm cao ở đó không chứng minh được sự kết hợp thực sự (S17).*
> - Vì sao "without the dog" thất bại với CLIP? *Bộ mã hóa kép contrastive hành xử phần nào như túi từ: từ "dog" kéo truy vấn về phía chó (S18).*

## 3. Bộ dữ liệu và đánh giá

### 3.1 Toàn cảnh bộ chuẩn và các phép thử giai đoạn đầu

Các bộ chuẩn CIR đã phát triển từ chỉnh sửa thuộc tính theo mẫu trong miền hẹp tới các bộ đa đáp án đúng, mẫu âm khó và kiểm tra độ bền vững trên miền mở (S19–S20):

| Bộ chuẩn | Năm | Miền dữ liệu | Nội dung kiểm tra |
| --- | --- | --- | --- |
| Fashion200K · Shoes | 2017 · 2020 | Danh mục thời trang | Phản hồi mức thuộc tính (sớm, phần nào theo mẫu) |
| MIT-States · CSS | 2015 · 2019 | Trạng thái vật thể · 3D tổng hợp | Kết hợp có kiểm soát |
| FashionIQ | 2021 | Váy, áo sơ mi, áo thun/kiểu | Chú thích tương đối bằng ngôn ngữ tự nhiên |
| CIRR | 2021 | Miền mở (NLVR2) | Khác biệt tinh tế giữa các ảnh tương tự |
| CIRCO | 2023 | Miền mở (COCO) | Nhiều đáp án đúng cho mỗi truy vấn |
| LaSCo | 2024 | Miền mở (VQA2.0) | Bộ ba tự động quy mô lớn |
| MA-CIR | 2025 | Miền mở | Thêm, thay thế, phủ định + mẫu âm khó |
| i-CIR | 2025 | Thực thể đời thực | Cùng một thực thể dưới các thay đổi |
| BenchCIR | 2026 | Biến thể CIRR / FashionIQ | Độ bền vững trước nhiễu ảnh & văn bản |
| PinPoint | 2026 | Đa miền | Nhiều mẫu dương, mẫu âm tường minh, diễn đạt lại |

Các phép thử đầu tiên — **Fashion200K** (mô tả sản phẩm $\to$ sửa thuộc tính), **MIT-States** (*"change state to melted / ancient / weathered / broken"*), và **CSS** (cảnh 2D/3D tổng hợp) — làm thay đổi trở nên tường minh và dễ kiểm soát, nhưng ngôn ngữ còn rập khuôn và bối cảnh đơn giản (S21).

### 3.2 Các bộ chuẩn cốt lõi: FashionIQ, CIRR, CIRCO và LaSCo

- **FashionIQ (CVPR 2021):** gồm ba hạng mục trang phục (**dress**, **shirt**, **top/tee**), với chú thích tương đối do người viết cho các cặp ảnh sản phẩm giống nhau (ví dụ *"is darker colored and has a red design"*, *"no sleeves flapping blouse"*), đánh giá bằng **$\text{Recall}@10$** và **$\text{Recall}@50$** theo từng hạng mục (S22).
- **CIRR (ICCV 2021):** xây dựng từ ảnh đời thực trong **NLVR2**, gom thành các tập con gồm $6$ ảnh tương tự nhau; người gán nhãn viết câu phân biệt ảnh đích trong tập con đó (S23). CIRR báo cáo cả **$\text{Recall}@K$** trên toàn bộ tập kiểm thử lẫn **$\text{Recall}_{\text{subset}}@K$** ($K = 1, 2, 3$) chỉ xét $5$ ảnh gây nhiễu còn lại trong tập con (S23, S31):

| Tập | Số tập con | Số cặp | Số ảnh |
| --- | --- | --- | --- |
| Train | 3,345 | 28,225 | 16,939 |
| Val | 503 | 4,184 | 2,297 |
| Test | 503 | 4,148 | 2,316 |
| **Tổng** | **4,351** | **36,554** | **21,552** |

- **CIRCO (ICCV 2023 / mở rộng trong iSEARLE, TPAMI 2025):** khắc phục hạn chế chỉ có một đáp án đúng của CIRR với **1,020 truy vấn**, mỗi truy vấn có **nhiều đáp án đúng được gán nhãn** trong kho ảnh **COCO 2017** không gán nhãn (nhiễu thực tế), đánh giá bằng **$\text{mAP}@K$** ($K = 5, 10, 25, 50$) (S24).
- **LaSCo (AAAI 2024):** tự động mở rộng quy mô bộ ba từ VQA 2.0 bằng cách ghép hai ảnh tương tự có cùng câu hỏi nhưng khác câu trả lời rồi nhờ GPT-3 viết câu chuyển tiếp, tạo ra **389K+ truy vấn trên 121.5K ảnh** (lớn gấp $\sim 10\times$ các bộ trước đó) kèm đường cơ sở **CASE** (S25). Cần luôn báo cáo khả năng chuyển giao sang bộ chuẩn do người gán nhãn thay vì chỉ báo cáo kết quả trên dữ liệu tổng hợp (S25).

### 3.3 Các bộ chuẩn mới (2025–2026) và hướng dẫn chọn bộ chuẩn

Bốn bộ chuẩn gần đây nhắm vào các điểm mù còn lại (S26–S29):

- **MA-CIR (ICCV 2025):** xem chỉnh sửa như **số học tổ hợp** (thêm, thay thế, phủ định, cùng suy luận không gian và kích thước) trên bảy hạng mục ngữ nghĩa, mỗi truy vấn kèm **mẫu âm khó** chỉ thỏa mãn một phần chỉ dẫn (S26).
- **i-CIR (NeurIPS 2025):** kiểm tra **CIR mức thực thể** — truy xuất đúng công trình hoặc vật thể đó dưới điều kiện mới (*"in an old archival photo"*, *"during sunset"*, *"from an aerial viewpoint"*, *"at night, with full moon"*, *"as a scale model"*) đối đầu với **mẫu âm khó thị giác**, **văn bản** và **kết hợp** để không phương thức đơn lẻ nào đủ giải quyết; đi kèm đường cơ sở không cần huấn luyện **BASIC** (S27).
- **PinPoint (CVPR 2026):** gồm **7,635 truy vấn** và **329K phán đoán** trên **23 hạng mục** với **109,599 ảnh kho**, trung bình $\sim 9$ mẫu dương mỗi truy vấn, kèm **mẫu âm tường minh**, **câu diễn đạt lại (paraphrases)** để đo độ ổn định ngôn ngữ, và **truy vấn đa ảnh** ($13.4\%$ tập PinPoint, ví dụ *"I want this shape nails `<img2>` with colours matching this outfit `<img1>`"*) (S28).
- **BenchCIR (arXiv 2023 / *Pattern Recognition* 2026):** đánh giá **độ bền vững trước nhiễu thị giác và văn bản** qua **CIRR-C** và **FashionIQ-C** (hoán đổi ký tự, lỗi gõ QWERTY, lặp từ, từ đồng âm) và **CIRR-D** (phép dò chẩn đoán cho số đếm và thuộc tính), báo cáo độ chính xác sạch cùng độ bền vững tương đối (S29).

Nên chọn bộ chuẩn theo mục tiêu nghiên cứu và **không bao giờ** lấy trung bình điểm số qua các bộ chuẩn khác nhau về tập ứng viên, quy tắc gán nhãn và độ đo (S30):

| Mục tiêu nghiên cứu | Bộ chuẩn khuyến nghị | Lý do |
| --- | --- | --- |
| CIR miền mở chuẩn mực | CIRR + CIRCO | Nhóm ảnh tương tự + nhiều đáp án đúng |
| Thời trang / sửa thuộc tính | FashionIQ (+ Fashion200K) | Chỉnh sửa thuộc tính do người viết |
| Tiền huấn luyện quy mô lớn | LaSCo $\to$ FashionIQ / CIRR | Quy mô lớn, rồi kiểm chứng chuyển giao sang dữ liệu người |
| Kết hợp tinh tế | MA-CIR + CIRCO | Thêm / thay thế / phủ định, mẫu âm khó |
| Bảo toàn thực thể | i-CIR + CIRR | Đúng vật thể hoặc địa điểm cụ thể đó |
| Độ bền vững | BenchCIR | Nhiễu thị giác và văn bản |
| Mẫu âm, diễn đạt lại, đa ảnh | PinPoint | Mẫu âm tường minh, độ ổn định ngôn ngữ |

### 3.4 Độ đo đánh giá, ví dụ tính tay và hai vấn đề ẩn giấu

Các độ đo chuẩn của CIR (tiếp nối khung đánh giá IR từ [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]]) gồm (S31):

- **$\text{Recall}@K$** (tỷ lệ trúng đích đơn; FashionIQ dùng $K = 10, 50$; CIRR dùng $K = 1, 5, 10, 50$):

$$
R@K = \frac{1}{|Q|}\sum_{q \in Q} \mathbb{1}\!\left[\operatorname{rank}(t_q) \le K\right]
$$

- **$\text{Recall}_{\text{subset}}@K$** (chỉ trên CIRR): xếp hạng ảnh đích trong $5$ ảnh còn lại của tập con $6$ ảnh ($K = 1, 2, 3$), kiểm tra khả năng phân biệt tinh tế (S31).
- **$\text{mAP}@K$** (cho tập nhiều đáp án đúng $G_q$ ở CIRCO và PinPoint, thưởng việc đưa mọi mẫu dương lên đầu danh sách) (S31):

$$
\text{AP}@K = \frac{1}{\min(K, |G_q|)} \sum_{k=1}^{K} P@k \cdot \operatorname{rel}(k), \qquad \text{mAP}@K = \operatorname{mean}_{q \in Q} \text{AP}@K
$$

- **Các độ đo mới hơn:** negative recall (tỷ lệ mẫu âm khó lọt vào top $K$), độ nhạy paraphrase, độ bền vững dưới nhiễu và độ trễ (S31).

**Ví dụ minh họa (độ nhạy khi thiếu nhãn) (S32).** Giả sử một truy vấn có hai mẫu dương được gán nhãn (`B` và `D`), và hệ thống trả về `[A, B, C, D, E]`, trong đó `A` thực chất là ảnh khớp hợp lệ nhưng bị người gán nhãn bỏ sót (âm tính giả trong chuẩn vàng):

| Hạng $k$ | Ảnh | Liên quan? | $\operatorname{rel}(k)$ | $P@k$ nếu liên quan |
| --- | --- | --- | --- | --- |
| 1 | A | không* | 0 | — |
| 2 | B | có | 1 | $1/2$ |
| 3 | C | không | 0 | — |
| 4 | D | có | 1 | $2/4$ |
| 5 | E | không | 0 | — |

Khi chỉ gán nhãn `{B, D}`: $R@1 = 0$, $R@5 = 1$, và $\text{AP}@5 = \frac{1}{2}(\frac{1}{2} + \frac{2}{4}) = 0.50$. Nếu `A` cũng được gán nhãn, *cùng một bảng xếp hạng đó* đạt $R@1 = 1$ và $\text{AP}@5 = \frac{1}{3}(1 + 1 + \frac{3}{4}) \approx 0.92$ — cho thấy một nhãn bị thiếu làm thay đổi mọi độ đo (S32).

**Hai vấn đề ẩn giấu: lối tắt văn bản và âm tính giả (S33).** Luôn báo cáo đường cơ sở chỉ-ảnh và chỉ-văn-bản. Trên **CIRCO** (zero-shot, CLIP ViT-B/32, SEARLE Bảng 3), cả hai đường cơ sở đơn phương thức đều gần bằng không, nên mức tăng phản ánh sự kết hợp thực sự (S33):

| Phương pháp (CLIP ViT-B/32) | mAP@5 | mAP@10 | mAP@25 | mAP@50 |
| --- | --- | --- | --- | --- |
| Chỉ ảnh (Image-only) | 1.34 | 1.60 | 2.12 | 2.41 |
| Chỉ văn bản (Text-only) | 2.56 | 2.67 | 2.98 | 3.18 |
| Ảnh + Văn bản (cộng) | 2.65 | 3.25 | 4.14 | 4.54 |
| Đường cơ sở chú thích ảnh | 5.48 | 5.77 | 6.44 | 6.85 |
| PALAVRA | 4.61 | 5.32 | 6.33 | 6.80 |
| SEARLE-OTI | 7.14 | 7.83 | 8.99 | 9.60 |
| **SEARLE** | **9.35** | **9.94** | **11.13** | **11.84** |

Ngược lại, trên CIRR và FashionIQ đường cơ sở chỉ-văn-bản rất mạnh vì bộ chuẩn làm lộ đáp án qua câu chú thích tương đối, còn nhãn đơn-dương thì đếm thiếu các ảnh đúng không được gán nhãn (S33).

> [!question]- Tự kiểm tra — chỉ số
> Bốn truy vấn có ảnh mục tiêu duy nhất ở thứ hạng 1, 3, 7 và 12. Recall@5 và Recall@10 bằng bao nhiêu? *2/4 = 0.5 và 3/4 = 0.75.* Vì sao CIRCO và các bộ tương tự dùng mAP@K? *Chúng liệt kê nhiều mục tiêu đúng cho mỗi truy vấn; nhãn chỉ một mục tiêu bỏ sót các đáp án hợp lệ (âm tính giả) và hạ điểm một cách không công bằng (S31–S33).*

## 4. CIR có giám sát (Supervised CIR)

### 4.1 Công thức huấn luyện có giám sát

CIR có giám sát huấn luyện hàm kết hợp $f$ trên các bộ ba $(I_r, T_m, I_t)$ theo bốn bước (S34–S35):

1. Mã hóa ảnh tham chiếu $\phi(I_r)$ và văn bản chỉnh sửa $\psi(T_m)$.
2. Kết hợp thành vector truy vấn $q = f(\phi(I_r), \psi(T_m))$.
3. Mã hóa ảnh đích $t = \phi(I_t)$ (thường dùng chung trọng số với bộ mã hóa tham chiếu).
4. Kéo $q_i$ về phía ảnh đích đúng $t_i$ của nó và đẩy xa các ảnh đích khác $t_j$ trong batch kích thước $B$ bằng hàm mất mát phân loại InfoNCE theo batch (với hệ số $\kappa$) (S35):

$$
\mathcal{L} = -\frac{1}{B}\sum_{i=1}^{B} \log \frac{\exp(\kappa \cdot s(q_i, t_i))}{\sum_{j=1}^{B} \exp(\kappa \cdot s(q_i, t_j))}
$$

Các phương pháp có giám sát khác nhau chủ yếu ở hàm $f$ (cổng hóa, attention, điều biến, transformer), kiến trúc nền ($\text{ResNet+LSTM} \to \text{CLIP} \to \text{BLIP} \to \text{MLLM}$), và các **mẫu âm khó** (như ảnh cùng tập con hoặc cùng hạng mục) dùng khi huấn luyện (S35).

### 4.2 Cổng hóa sớm, attention đa mức và điều biến nội dung–phong cách

- **TIRG (CVPR 2019):** kết hợp một **nhánh cổng (gate)** (giữ lại các phần của đặc trưng tham chiếu $\phi_x$ cần bảo toàn) và một **nhánh phần dư (residual)** (cộng thêm thay đổi mà $\phi_t$ yêu cầu) — một dạng mạng nơ-ron của phép "truy vấn + độ dời" kiểu Rocchio (S36):

$$
\phi_{xt} = w_g \cdot f_{\text{gate}}(\phi_x, \phi_t) + w_r \cdot f_{\text{res}}(\phi_x, \phi_t)
$$

$$
f_{\text{gate}} = \sigma\big(\operatorname{MLP}[\phi_x, \phi_t]\big) \odot \phi_x, \qquad f_{\text{res}} = \operatorname{MLP}[\phi_x, \phi_t]
$$

Khi chạy thực tế trên Fashion200K (S37), TIRG xử lý tốt các chỉnh sửa thuộc tính ngắn theo mẫu (*"replace with $\frac{3}{4}$ length"*, *"replace with beige"*) — và nhiều ảnh top đầu không có nhãn cũng trông hoàn toàn hợp lệ — nhưng văn bản tự do trên miền mở vẫn là bài toán chưa giải được cho tới khi CIRR ra đời (S37).
- **VAL (CVPR 2020):** đặt các **composite transformer** (kết hợp attention không gian $A_{\text{sp}}^i$, attention kênh $A_{\text{ch}}^i$, self-attention $A_{\text{sa}}^i$ và joint attention $A_{\text{ja}}^i$) tại các tầng CNN **thấp, trung bình và cao**, đối khớp phân cấp ở mọi độ sâu để giữ nguyên cả màu sắc, kết cấu lẫn ngữ nghĩa (S38).
- **CoSMo (CVPR 2021):** tách **nội dung (content)** khỏi **phong cách (style)** trong bộ tổng hợp $f_{\text{comp}}$: dùng Instance Normalization ($\mu_{x^r}, \sigma_{x^r}$) khử thống kê phong cách gốc, cập nhật nội dung cục bộ theo văn bản qua **Content Modulator**, rồi tái tiêm phong cách điều kiện theo văn bản qua **Style Modulator** kiểu AdaIN trước khi chiếu sang không gian truy xuất (S38).

### 4.3 Mô hình thị giác–ngôn ngữ tiền huấn luyện và hợp nhất nhẹ trên CLIP/BLIP

- **CIRPLANT (ICCV 2021):** ra đời cùng CIRR, đưa đặc trưng ảnh ResNet và token văn bản qua một **transformer thị giác–ngôn ngữ tiền huấn luyện (VLP)** nhiều tầng, đánh dấu bước ngoặt: **tiền huấn luyện trên dữ liệu ảnh–văn bản quy mô lớn quan trọng hơn một khối hợp nhất cầu kỳ** (S39).
- **Kỷ nguyên CLIP & BLIP (2022–2024):** **CLIP4Cir** xuất phát từ đặc trưng CLIP mạnh, tinh chỉnh bộ mã hóa văn bản và học một mạng **Combiner** nhẹ (chiếu, ghép nối, MLP) dự đoán trọng số $\lambda$ riêng cho từng truy vấn (S40):

$$
q = \lambda \cdot t + (1 - \lambda) \cdot v + \operatorname{MLP}([v;\, t])
$$

**BLIP4CIR** và **SPRC** (ICLR 2024, sinh prompt mức câu từ Q-Former) mở rộng hướng này sang nền tảng BLIP, tăng hàng chục điểm Recall trên CIRR so với các mô hình ResNet+LSTM (S40).
- **SRAIN:** giữ phép nội suy đơn giản $q = (1-\alpha)\cdot r + \alpha\cdot t$, nhưng dự đoán trọng số $\alpha^*$ **nhận thức thứ hạng (rank-aware)** theo từng truy vấn: trong mỗi batch, Giai đoạn 1 tìm $\alpha_i^*$ xếp đích thật cao hơn các đích khác (không chỉ gần nhất theo khoảng cách), và Giai đoạn 2 huấn luyện một transformer nhỏ hồi quy $\alpha^*$ dùng các prototype đích trong **memory bank** EMA lúc suy luận — đạt độ chính xác CIRCO tương đương hợp nhất MLLM nhưng nhanh hơn $\sim 24\times$ (S41).
- **V&L transformer hợp nhất sớm:** **FashionVLP** (CVPR 2022) hợp nhất vùng ảnh thời trang, điểm mốc và token BERT ở nhiều mức trong VinVL transformer, còn **CASE** (AAAI 2024) hợp nhất sớm bằng cross-attention trong Shift Encoder (S42).

### 4.4 Các tiến bộ gần đây (2024–2026) và giới hạn của học có giám sát

Các mô hình có giám sát mới tập trung vào ba điểm nghẽn còn lại (S43):

- **Ràng buộc mức khái niệm — ConText-CIR (CVPR 2025):** căn chỉnh từng cụm danh từ trong $T_{\text{mod}}$ với các vùng ảnh để không điều kiện nào bị bỏ sót (ví dụ vừa thêm một con vẹt cầu vồng đậu cạnh nhau trên cành vừa bỏ tán lá nền) (S43).
- **Bộ ba nhiễu — ConeSep (2026):** phát hiện các bộ ba khớp một phần hoặc nhiễu nặng trong tập huấn luyện và chủ động xóa học (unlearn) chúng để tránh triệt tiêu phương thức và hiệu ứng gợn sóng (S43).
- **Bộ truy xuất MLLM — ReCALL (2026):** nhận thấy việc tinh chỉnh MLLM cho truy xuất làm suy giảm năng lực suy luận chi tiết (như gắn kết không gian *"on the floor"*), nên thực hiện tái hiệu chuẩn (S43).

Quan sát kết quả định tính trên CIRR (như *"More dogs and they are more huddled on the white cloth"*, kết hợp đếm số + không gian + bảo toàn) cho thấy nhiều kết quả bị tính là "sai" thực chất là **mẫu dương chưa được gán nhãn** (S44). Tổng kết lại, CIR có giám sát gặp ba giới hạn cấu trúc (S45):

1. **Gán nhãn đắt đỏ:** chú thích tương đối phải viết cho từng *cặp* ảnh, không phải từng ảnh (toàn bộ CIRR chỉ có $36.5\text{K}$ cặp do người gán nhãn).
2. **Mô hình quá khớp với miền dữ liệu:** mô hình FashionIQ không chuyển giao được sang địa danh hay món ăn.
3. **Nhãn nhiễu và không đầy đủ:** các cặp khớp một phần và mẫu dương bị thiếu dạy mô hình tín hiệu sai.

> [!question]- Tự kiểm tra — CIR có giám sát
> CIR có giám sát cần dữ liệu huấn luyện gì, và vì sao đó là vấn đề? *Bộ ba (ảnh tham chiếu, văn bản sửa đổi, ảnh mục tiêu); gán nhãn tốn kém và nhiễu, điều thúc đẩy các phương pháp zero-shot (S34–S35, S43–S45).*

## 5. CIR không cần bộ ba huấn luyện (Zero-shot CIR)

### 5.1 Bốn nhóm phương pháp Zero-shot CIR

Để loại bỏ việc gán nhãn thủ công các bộ ba $(I_r, T_m, I_t)$, zero-shot CIR chia thành **bốn nhóm chính** (S46–S47):

```mermaid
flowchart TD
  ZS["Zero-Shot CIR (no CIR training triplets)"]
  TI["Textual inversion: image to pseudo-word S* (Pic2Word, SEARLE, iSEARLE, LinCIR, KEDs) — images or text only"]
  TF["Training-free LLM: caption -> LLM rewrite -> text search (CIReVL, LDRE, OSrCIR, CoTMR, WISER) — no training"]
  GP["Generative proxy: imagine target image then search (Imagine-and-Seek, CIG, CompoDiff) — diffusion in loop"]
  SM["Synthetic data and MLLM: generate triplets, distil, or embed (MagicLens, DistillCIR, MMRet, E5-V) — zero-shot w.r.t. benchmark"]
  ZS --> TI
  ZS --> TF
  ZS --> GP
  ZS --> SM
```

*(Phỏng theo sơ đồ trên S47; lưu ý nhóm dữ liệu tổng hợp / MLLM chỉ "zero-shot" đối với bộ chuẩn đánh giá chứ không phải hoàn toàn không huấn luyện.)*

### 5.2 Đảo ngữ văn bản (Textual inversion): Pic2Word, SEARLE và các biến thể

- **Pic2Word (CVPR 2023):** huấn luyện một mạng ánh xạ $f_M$ **chỉ dùng ảnh** (giữ đóng băng CLIP). $f_M$ ánh xạ vector ảnh $v$ sang một token giả từ (pseudo-word) $s$; bộ mã hóa văn bản đóng băng đọc `"a photo of [s]"` $\to p$, và mất mát tương phản kéo $p$ về phía $v$ (S48). Lúc kiểm thử, $T_{\text{mod}}$ được nối trực tiếp bằng ngôn ngữ — ví dụ `"a photo of S* in a pool"` hay `"origami of S*"` — để bộ mã hóa văn bản CLIP tự thực hiện kết hợp (S48–S49). Kết quả cho thấy Pic2Word chuyển đổi miền và kết hợp vật thể tốt, trong khi trung bình hóa thô đặc trưng ảnh + văn bản thường giữ nhầm nội dung (S49).
- **SEARLE (ICCV 2023; mở rộng trong iSEARLE, TPAMI 2025):** cải thiện độ biểu đạt và khả năng kết hợp qua hai bước (S50–S51):
  1. **OTI (Đảo ngữ dựa trên tối ưu hóa):** với mỗi ảnh không nhãn, tối ưu token giả từ $v_*$ bằng gradient descent dựa trên độ tương đồng cosine với ảnh cộng **bộ điều chuẩn dựa trên GPT** $\mathcal{L}_{\text{gpt}}$ (so sánh câu hoàn chỉnh từ GPT chứa danh từ thật với câu chứa $S_*$) nhằm giữ $v_*$ gần với ngôn ngữ tự nhiên (S50–S51):

$$
\mathcal{L}_{\text{OTI}} = \mathcal{L}_{\text{cos}}\!\big(\text{image},\, \text{"a photo of } v_*\text{"}\big) + \lambda \cdot \mathcal{L}_{\text{gpt}}
$$

  2. **Chưng cất sang mạng $\phi$:** vì chạy OTI cho từng ảnh lúc kiểm thử rất chậm, SEARLE chưng cất hàng nghìn token OTI $\bar{v}_*$ vào một mạng **đảo ngữ truyền thẳng $\phi$** bằng mất mát chưng cất tương phản $\mathcal{L}_{\text{distil}}$ cùng $\mathcal{L}_{\text{gpt}}$ (S50–S51).
- **Các biến thể của textual inversion (S52):**
  - **LinCIR (CVPR 2024):** **huấn luyện chỉ bằng ngôn ngữ** — phép chiếu tự che mặt nạ (self-masking) học hoàn toàn từ văn bản rồi áp dụng lên vector ảnh CLIP lúc suy luận, đạt độ chính xác cao hơn với thời gian huấn luyện ít hơn nhiều ($\sim 0.5$–$1$ giờ so với $5$–$14$ giờ ở Pic2Word/SEARLE) (S52).
  - **iSEARLE (TPAMI 2025):** cải tiến OTI và chưng cất (như bơm nhiễu) và bổ sung hạng mục ngữ nghĩa cho CIRCO (S52).
  - **KEDs (CVPR 2024):** làm giàu pseudo-word bằng tri thức ảnh–chú thích truy xuất được trong thiết kế hai luồng (S52).

### 5.3 Học trực tiếp phép kết hợp không cần bộ ba: FoCo và FlowCIR

Thay vì ép đặc trưng vào một quy tắc cố định (`"a photo of S*"` hoặc số học vector), **FoCo** và **FlowCIR** học trực tiếp phép kết hợp trên các bộ mã hóa đóng băng (S53):

- **FoCo (*Focus, then Complete*):** dùng Llama-3 tách mỗi chú thích ảnh thành các **chú thích cục bộ** (vật thể/thuộc tính) và một **chú thích ngữ cảnh**. Ở **Bước 1 (Focus)**, cơ chế gom đặc trưng neo văn bản cho các token chú thích cục bộ chú ý vào patch ảnh để chỉ thu thập phần thị giác liên quan; ở **Bước 2 (Complete)**, phần thị giác đã hội tụ được kết hợp với chú thích ngữ cảnh cùng mất mát tương phản chéo-mẫu để chặn lối tắt, đạt **34.5 R@1 trên CIRR** (ViT-L/14) (S53–S54).
- **FlowCIR (*Semantic Transport via Flow Matching*):** không dùng pseudo-word; một mạng đối khớp luồng có điều kiện (CFM) $f_\theta(x_t, x_{I_r}, t)$ học trường vận tốc giữa nội suy vector chỉ dẫn và vector đích $x_t = (1-t)x_{T_r} + t x_{T_t}$ với điều kiện ảnh tham chiếu $I_r$ (chỉ tốn khoảng một GPU-giờ huấn luyện trên VLM đóng băng) (S53, S55). Lúc suy luận nó nhảy tới truy vấn trong **một bước**, được làm sắc nét lúc huấn luyện bằng mất mát truy xuất với top-$K$ mẫu âm khó, và hỗ trợ **Multi-Negative Steering** lúc suy luận cho dạng *"without X"* bằng cách đẩy truy vấn ra xa vector của các khái niệm bị phủ định (S55).

### 5.4 Pipeline LLM không huấn luyện và proxy sinh ảnh

- **Pipeline LLM không huấn luyện ("mô tả, viết lại, tìm kiếm") (S56):** một bộ sinh chú thích (BLIP-2 hoặc MLLM) mô tả $I_{\text{ref}}$, LLM suy luận trên chú thích + $T_{\text{mod}}$ để viết lại chú thích đích, rồi CLIP tìm ảnh bằng văn bản. Cách này không cần huấn luyện, có tính mô-đun và dễ đọc lỗi từng bước, nhưng gặp **nút thắt cổ chai chú thích** (mất kết cấu, bố cục, danh tính và số lượng), **ảo giác của LLM**, và tốn hai mô hình lớn mỗi truy vấn (S56). Các phương pháp tiêu biểu gồm **CIReVL** (ICLR 2024), **LDRE** (SIGIR 2024, tổ hợp nhiều chú thích phân kỳ), **OSrCIR** và **CoTMR** (chuỗi tư duy) (S56).
- **WISER (CVPR 2026):** nâng cấp pipeline không huấn luyện bằng **Wider Search** (chỉnh cả chú thích *lẫn* ảnh và tìm theo cả hai hướng), **Adaptive Fusion** (bộ kiểm chứng chấm điểm ứng viên và hợp nhất theo độ tin cậy), và **Deeper Thinking** (khi chưa chắc chắn, bộ tinh chỉnh giải thích phần còn thiếu và lặp lại) (S57).
- **Proxy sinh ảnh ("tưởng tượng ảnh đích, rồi tìm kiếm") (S58–S60):**
  - **Imagine-and-Seek (CVPR 2025):** LLM lập kế hoạch ảnh đích và bộ sinh có điều khiển vẽ ảnh proxy; truy xuất trộn đặc trưng proxy, truy vấn và văn bản (S58).
  - **Generative ZS-CIR / CIG (CVPR 2025):** mô hình khuếch tán (diffusion) sinh ảnh giả-đích để khôi phục chi tiết thị giác bị mất trong văn bản (S58).
  - **Paracosm (arXiv 2026):** ở phía truy vấn, `Qwen-Image-Edit` vẽ một **"ảnh tưởng tượng (mental image)"** còn `Qwen2.5-VL` viết mô tả ngắn; ở phía kho ảnh (ngoại tuyến), mỗi ảnh có một mô tả chi tiết và một **bản sao tổng hợp (synthetic twin)** để thu hẹp khoảng cách tổng hợp–thực (S59). Kết hợp độ tương đồng ảnh–ảnh và văn bản–ảnh từ CLIP (không huấn luyện) đạt **39.8 mAP@5 trên CIRCO (ViT-G/14)** so với **30.5** của **OSrCIR** chỉ dùng văn bản, đổi lại phải sinh một ảnh mỗi truy vấn và qua một lượt tổng hợp kho ảnh (S59–S60).

### 5.5 Chưng cất ngoại tuyến, bộ nhúng MLLM vạn năng và so sánh các nhóm

- **Chưng cất ngoại tuyến (ICCV 2025):** giữ lại năng lực suy luận của MLLM mà bỏ chi phí suy luận trực tuyến bằng cách dùng LLM ngoại tuyến tạo bộ ba chỉnh sửa kèm các bước suy luận rồi chưng cất đặc trưng của MLLM thầy vào mô hình CLIP hai luồng gọn nhẹ — lúc kiểm thử chỉ tốn **một lượt trích xuất vector nhanh** (S61).
- **Bộ nhúng MLLM vạn năng (2024–2025):** **MM-Embed** (NVIDIA, LLaVA-Next / Mistral-7B), **GME**, **UniME** và **U-MARVEL** biến MLLM thành bộ truy xuất vạn năng nhờ mẫu âm khó nhận thức phương thức, tinh chỉnh theo chỉ dẫn và chưng cất từ reranker (S62). Trên **CIRCO (zero-shot mAP@5)**, bộ truy xuất MLLM vượt CLIP ở truy vấn xen kẽ ảnh+văn bản, và thêm bộ tái xếp hạng MLLM zero-shot giúp tăng thêm **7–12 mAP@5** cho mọi bộ truy xuất (**E5-V:** $19.1 \to 31.0$; **MagicLens:** $24.9 \to 32.4$; **MM-Embed:** $32.3 \to 39.9$) (S63). Tuy nhiên chúng có **thiên lệch phương thức (modality bias)** (trôi về phía tài liệu văn bản ở tác vụ văn bản–ảnh), cần khắc phục bằng mẫu âm khó sai phương thức khi huấn luyện (S63).

**Bảng so sánh tổng hợp các nhóm Zero-shot CIR (S64):**

| Nhóm phương pháp | Yêu cầu | Chi phí lúc kiểm thử | Khả năng diễn giải | Lỗi điển hình |
| --- | --- | --- | --- | --- |
| Đảo ngữ văn bản (Textual inversion) | Ảnh (hoặc văn bản) không nhãn | Thấp: 1 vector nhúng | Thấp | Pseudo-word bỏ sót thực thể cụ thể |
| LLM không huấn luyện | Bộ sinh chú thích + LLM | Cao: 2 mô hình lớn | Cao (văn bản) | Nút thắt chú thích, ảo giác |
| Proxy sinh ảnh | Mô hình diffusion (+ LLM) | Rất cao | Trung bình (ảnh) | Nhiễu ảnh sinh ra, độ trễ |
| Dữ liệu tổng hợp · chưng cất | Tính toán ngoại tuyến lớn | Thấp: 1 vector nhúng | Thấp | Kế thừa thiên lệch của bộ sinh |
| Bộ nhúng MLLM | Multimodal LLM | Trung bình–cao | Thấp | Mất gắn kết chi tiết (grounding) |

> [!question]- Tự kiểm tra — CIR zero-shot
> Nêu bốn họ CIR zero-shot, mỗi họ một ví dụ. *Nghịch đảo văn bản (textual inversion): ánh xạ ảnh tham chiếu thành một từ giả rồi đặt vào câu (Pic2Word, SEARLE); quy trình LLM không huấn luyện: chú thích ảnh, để LLM viết lại chú thích, tìm bằng văn bản (CIReVL); đại diện sinh: tạo ảnh mục tiêu rồi tìm bằng nó; dữ liệu tổng hợp / bộ nhúng MLLM huấn luyện trên các bộ ba được sinh ra (S46–S64).*

## 6. Tái xếp hạng và suy luận chi tiết

### 6.1 Kiến trúc hai giai đoạn và phân rã vai trò KEEP / REMOVE / ADD

Vì một vector đặc trưng đơn lẻ gộp chung mọi ràng buộc lại với nhau, các hệ thống CIR độ chính xác cao thực tế dùng **kiến trúc hai giai đoạn gồm bốn bước: truy xuất rồi kiểm chứng** (S65–S66):

```mermaid
flowchart LR
  U["1. Understand: parse entities, edits, keeps (once per query)"]
  R["2. Retrieve: bi-encoder + ANN -> top-K (whole gallery, ms)"]
  V["3. Verify: VQA, cross-encoder, MLLM (K around 50-250, seconds)"]
  Rk["4. Rank: fuse edit + preserve scores (calibrated fusion)"]
  U --> R --> V --> Rk
```

| Giai đoạn | Đánh đổi chính |
| --- | --- |
| Hiểu truy vấn (Query understanding) | Chi phí phân tích và lan truyền lỗi |
| Sinh ứng viên (Candidate generation) | Độ phủ (Recall) so với độ trễ ($K$ phải chứa ảnh đích) |
| Kiểm chứng ứng viên (Candidate verification) | Độ chính xác so với chi phí tính toán mỗi ứng viên |
| Xếp hạng cuối (Final ranking) | Hiệu chuẩn điểm số giữa các giai đoạn |

*(Phỏng theo báo cáo tổng quan CIR, §3.7, S66.)*

**Đối khớp có cấu trúc (Structured matching) (S67).** Một vector nhúng toàn cục trộn lẫn *"red jacket"* (cần xóa) với *"black jacket"* (cần thêm). Phân rã câu *"Replace the red jacket with a black one; keep the bicycle and the street"* thành các vai trò tường minh giúp kiểm chứng riêng từng đơn vị (S67):

- **KEEP** (`person · bicycle · street`): phải khớp ảnh tham chiếu $\to$ điểm bảo toàn;
- **REMOVE** (`red jacket`): phải vắng mặt trong ảnh đích $\to$ phạt nếu vẫn còn;
- **ADD** (`black jacket`): phải hiện diện trong ảnh đích $\to$ điểm thỏa mãn chỉnh sửa.

Từng đơn vị có thể được kiểm tra bằng VQA (*"Is there a black jacket?"*), gắn kết vùng ảnh, chú thích của ứng viên hoặc đối khớp tập-với-tập, dù cách đánh trọng số và xử lý lỗi phân tích vẫn là câu hỏi mở (S67).

### 6.2 Suy luận bên trong bộ truy xuất: MCoT-MVS và CIR-CoT

- **MCoT-MVS (WWW 2026):** xuất tường minh phân rã **KEEP / REMOVE / ADD** (Retained text, Deleted text, Target text) qua chuỗi tư duy MLLM (`Qwen2.5-VL-32B`), rồi dùng nó chọn lọc thị giác đa mức — chọn patch bằng attention giữ/xóa kết hợp chọn thực thể bằng mặt nạ **Grounded SAM** — đưa vào bộ kết hợp có trọng số tạo $q$ (S68). Phương pháp nâng **CIRR R@1** từ $53.64$ (CIRLVLM) lên **$55.33$**, và **FashionIQ avg R@10** từ $61.97$ (DQU-CIR) lên **$63.24$** (S68).
- **CIR-CoT (arXiv 2025):** huấn luyện đầu-cuối `Qwen2.5-VL-7B` tinh chỉnh LoRA bằng cross-entropy trên chuỗi suy luận ba bước (**1. Caption** $\to$ **2. Reasoning** $\to$ **3. Conclusion**) cộng InfoNCE trên token `<emb>`, dùng dữ liệu suy luận sinh bởi `Qwen2.5-VL-72B` và lọc theo tính nhất quán với ảnh đích thật (S69). Trên **CIRR test R@1**, **CIR-CoT Full** đạt **$55.06$** (so với $53.41$ của CCIN), còn **CIR-CoT Fast** (chỉ sinh phần kết luận) đánh đổi $0.75$ điểm (**$54.31$**) lấy tốc độ (S69).

### 6.3 CIR đa tác tử, kiểm chứng bằng câu hỏi và đánh đổi chính xác–độ trễ

- **XR (WWW 2026):** thiết kế truy xuất không huấn luyện như một **phễu ba tầng tác tử** trong đó các tầng sau đắt hơn nhưng chỉ xét ít ảnh hơn: **Imagination agents** (tổng hợp hình dung đích) $\to$ **Similarity agents** (lọc thô bằng đối khớp lai) $\to$ **Question agents** (kiểm chứng sự kiện tinh tế), đạt mức cải thiện tới **$38\%$** so với các đường cơ sở mạnh trên FashionIQ, CIRR và CIRCO, với thực nghiệm cắt bỏ xác nhận mọi loại tác tử đều cần thiết (S70).
- **OCTOPUS:** phối hợp ba tác tử cho CIR ảnh và video — **Perceiver** (viết và tự phản tư để hoàn thiện chú thích đích), **Creator** (sinh proxy ảnh và văn bản cho chi tiết thiếu/mơ hồ), và **Retriever** (tìm kiếm hai chiều $\text{text}\to\text{visual}$ và $\text{visual}\to\text{text}$ rồi tái xếp hạng) — đạt **$+12.5\%$ avg R@10 trên FashionIQ** không cần huấn luyện (S71).
- **FIRE-CIR (arXiv 2026):** dùng LLM chuyển $T_{\text{mod}}$ thành các câu hỏi có/không (ví dụ *"Is the bottom half black?"*, *"Is the top half gold?"*, *"Are there 2 straps?"*), chấm điểm ứng viên bằng mô hình VQA tinh chỉnh, rồi hợp nhất điểm chuẩn hóa (S72):

$$
s_{\text{final}} = \operatorname{norm}(s_{\text{CIR}}) + \lambda_{\text{VQA}} \cdot \operatorname{norm}(s_{\text{VQA}})
$$

Thử nghiệm cắt bỏ trên FashionIQ (recall trung bình) xác nhận mức tăng ổn định nhưng vừa phải khi thêm đa câu hỏi, tinh chỉnh VQA và trộn điểm (S73):

| Đa câu hỏi | Tinh chỉnh VQA | Trộn điểm | R@10 | R@50 |
| --- | --- | --- | --- | --- |
| – | – | – | 56.44 | 76.78 |
| ✓ | – | – | 57.28 | 77.01 |
| ✓ | ✓ | – | 57.43 | 77.30 |
| ✓ | ✓ | ✓ | **58.16** | **77.35** |

**Độ chính xác trên mỗi giây (S74).** Trên đường cong FashionIQ của FIRE-CIR, recall tăng nhanh tới $K \approx 70$ ($\sim 65.9 \to 67.6$) rồi bão hòa dần, trong khi chi phí suy luận tăng tuyến tính theo $K$ ($\sim 1.8$ tới $\sim 9.5\text{ GPU}\cdot\text{s/query}$ tại $K=250$). Thực tế cần: chỉ tái xếp hạng top-$K$ còn khả năng đổi thứ hạng, kiểm chứng có chọn lọc với truy vấn/đơn vị chưa chắc chắn, lưu đệm (cache) kết quả kiểm chứng theo ứng viên, và luôn báo cáo độ trễ cùng độ chính xác ở nhiều mức $K$ (S74).

### 6.4 Loại bỏ mẫu âm khó và độ bền vững trước nhiễu

- **Loại bỏ mẫu âm khó trên PinPoint (CVPR 2026, Bảng 3) (S75):** PinPoint đo những gì hệ thống *không nên* trả về qua **$\text{NegRecall}@10$** (tỷ lệ mẫu âm khó tường minh trong top 10) và **$\Delta\text{mAP}\%$** (mức sụt giảm tương đối khi thêm mẫu âm khó vào tập ứng viên). Tái xếp hạng đạt đồng thời $\text{mAP}@10$ cao nhất và tỷ lệ nhiễm mẫu âm thấp nhất (S75):

| Phương pháp | mAP@10 $\uparrow$ | $\Delta\text{mAP}\%\,\downarrow$ | NegRecall@10 $\downarrow$ |
| --- | --- | --- | --- |
| Meta CLIP 2 · chỉ ảnh | 0.017 | 77.09 | 0.164 |
| Meta CLIP 2 · chỉ văn bản | 0.031 | 4.95 | 0.018 |
| Pic2Word | 0.046 | 45.63 | 0.153 |
| LinCIR | 0.110 | 23.47 | 0.141 |
| MagicLens-CLIP-L | 0.155 | 14.41 | 0.151 |
| MMRet-MLLM-S1 | 0.224 | 6.38 | 0.091 |
| GPT-5 text · premerge | 0.266 | 6.93 | 0.090 |
| **MMRet-MLLM-S1 + tái xếp hạng** | **0.290** | **2.01** | **0.056** |

- **Độ bền vững trước nhiễu (BenchCIR) (S76):** độ chính xác trên dữ liệu sạch không đồng nghĩa với độ bền vững. Các mô hình tiền huấn luyện mạnh hơn (`CLIP4Cir`, `CIRPLANT`) nhìn chung bền vững hơn `TIRG`, `MAAF` hay `ARTEMIS`, nhưng thứ hạng vẫn đổi qua từng kiểu nhiễu thị giác và văn bản (lỗi chính tả, từ đồng âm phá vỡ đối khớp mức từ). Luôn báo cáo điểm sạch, điểm có nhiễu và độ bền vững tương đối (S76).

> [!question]- Tự kiểm tra — xếp hạng lại
> Hệ thống CIR hai giai đoạn làm gì, và phân rã KEEP / REMOVE / ADD kiểm tra điều gì? *Một bộ mã hóa kép nhanh lấy top-K; một mô hình chậm hơn (bộ mã hóa hợp nhất, MLLM, tác tử) xếp hạng lại. Phân rã kiểm tra, với mỗi ứng viên, các thuộc tính cần giữ còn đó, thuộc tính cần bỏ đã mất, và thuộc tính cần thêm đã xuất hiện (S65–S67).*

## 7. Các hướng mở rộng của CIR

### 7.1 CIR hội thoại: CoCo-IR và TIE

Lặp lại CIR qua nhiều lượt — lấy kết quả lượt trước làm ảnh tham chiếu mới — tạo thành **CIR hội thoại (conversational CIR)**, được nghiên cứu từ Dialog-based Retrieval (NeurIPS 2018) đến FashionNTM (2023), MAI (2025) và CIR đa tác tử (2025) (S77–S78). Hệ thống hội thoại phải lưu toàn bộ **lịch sử ảnh và phản hồi** (không chỉ lượt cuối), biết đặt câu hỏi làm rõ khi yêu cầu mơ hồ, và được đánh giá theo **số lượt tới thành công** cùng công sức người dùng (S78).

**CoCo-IR** chỉ ra rằng tóm tắt lịch sử hội thoại thành một prompt duy nhất cho mô hình CIR một lượt sẽ thất bại khi các lượt sau quy chiếu ngược về ảnh cũ (ví dụ Lượt 3: *"change the scene back to daytime, brighter than the second image"*) (S79). Mô hình **TIE** (*Transformable Image Embedding*, trên nền Gemma3 4B/12B) đọc trực tiếp toàn bộ hội thoại xen kẽ nhờ (S79–S80):

- một **token `<EMB>` chuyên biệt** ở mỗi lượt (thay vì dùng lại token văn bản cuối);
- **attention lai (hybrid attention)**: full attention bên trong từng lượt để hợp nhất ảnh–văn bản, và causal attention giữa các lượt để tôn trọng thứ tự thời gian;
- một **bộ sinh dữ liệu (data engine)** nơi LMM tổng hợp chuỗi nhiều lượt kèm tự phản tư và mẫu âm khó đã kiểm chứng không cần nhãn người.

CoCo-IR đạt **$44.1$ R@1** trên hội thoại 4 lượt (so với $28.2$ của các phương pháp trước) và **$39.4$ mAP@5** trên CIRCO (S79).

### 7.2 CIR neo thực thể, video, đa tham chiếu và phác thảo + văn bản

- **CIR neo theo thực thể và đối tượng (S81):** chuyển từ *"một thứ tương tự"* sang *"chính thứ này"*. Trong **OACIRR / AdaFocal** (arXiv 2026), người dùng đánh dấu đối tượng nào phải giữ nguyên danh tính, đòi hỏi kiểm chứng định danh thực thể vượt trên ngữ nghĩa hạng mục (liên quan tới i-CIR và truy xuất cá nhân hóa) (S81).
- **Truy xuất video kết hợp (CoVR) & truy vấn đa tham chiếu (S82–S83):** mở rộng CIR sang đoạn video (**CoVR / CoVR-2** khai thác tự động từ chú thích video web; **EgoCVR** cho biến đổi hành động góc nhìn thứ nhất; *"Beyond Simple Edits"* cho thay đổi dày đặc theo clip) và truy vấn nhiều ảnh (PinPoint) (S82). Bốn bộ chuẩn video 2025–2026 mở rộng các biên giới mới (S83):

| Bộ chuẩn | Năm | Điểm mới | Số liệu đáng chú ý |
| --- | --- | --- | --- |
| TF-CoVR | 2025 | Chỉnh sửa tinh tế theo thời gian (thể dục, nhảy cầu) | 180K bộ ba (FineGym/FineDiving); $\sim 3.9$ đích/truy vấn; mAP@50 tinh chỉnh $19.83 \to 27.22$, zero-shot $< 8$ |
| OmniCVR | ICLR 2026 | Âm thanh là phương thức hạng nhất | Truy vấn thiên thị giác, âm thanh & tích hợp; đường cơ sở `AudioVLM2Vec` |
| CoVA | 2026 | Chỉnh sửa đổi âm thanh chứ không đổi hình ảnh | *"Same scene, but with applause"* (mô hình chỉ thị giác không thấy được) |
| CoVR-R / CoVRReason | 2026 | Suy luận hệ quả sau chỉnh sửa | *"Make it rain"* kéo theo đường ướt & ô; LMM ưu tiên suy luận |

- **TARA (dùng mẫu âm khó chỉ-văn-bản để dạy sắc thái cho truy xuất video) (S84–S85):** xây dựng **NLI-Nuance** ($8\text{K}$ bộ ba NLI + $12\text{K}$ bộ ba mới = $20\text{K}$ bộ ba văn bản) gồm **Thời gian** (động từ đối nghịch trong Ego4D: *"picks up fruit"* vs. *"puts down fruit"*), **Phủ định** (câu neo phủ định từ NLI), và **Kết hợp** (chú thích nguồn + chỉnh sửa vs. chú thích chưa sửa). Huấn luyện chỉ trên văn bản với prompt *"summarize in one word"* cho MLLM, TARA giữ nguyên cảnh nguồn cho các lệnh như *"Turn into a man"* hay *"Remove the hand"* (trong khi MLLM gốc chỉ bám theo từ khóa như *laptop* hay *grass*), đạt kết quả đầu bảng trên CiA, RTime, NegBench và CoVR (S84–S85).
- **Phác thảo + văn bản (liên kết tới SBIR) (S86):** phác thảo cung cấp hình dáng và tư thế còn văn bản chỉ định màu sắc, chất liệu, ngữ cảnh (ví dụ *"A sculpture of S*"* hay *"A tattoo of S*"*); Pic2Word gặp khó khi chuyển phác thảo sang ảnh thật, thúc đẩy các mô hình chuyên biệt cho cặp phác thảo + văn bản (S86).

### 7.3 Tương đồng có điều kiện (GeneCIS) và CIR theo miền chuyên biệt

- **GeneCIS (CVPR 2023) (S87):** hình thức hóa **độ tương đồng ảnh có điều kiện** qua bốn tác vụ — *tập trung vào* hoặc *thay đổi* một *thuộc tính* hoặc một *đối tượng* — cho thấy khái niệm "giống nhau" phụ thuộc vào văn bản điều kiện (S87).
- **CIR theo miền chuyên biệt (S88):** mở rộng CIR sang **thời trang & sản phẩm**, **viễn thám** (như PatternCom: *"the same area, but with more buildings"*), **người & tư thế** (`Word4Per`, `AutoComPose`), **ảnh y khoa** (*"Same finding, but at a later stage"*, bị giới hạn bởi dữ liệu và quyền riêng tư), **di sản văn hóa** (trang phục, ẩm thực, kiến trúc địa phương nơi VLM phổ thông yếu kiến thức), và **nhật ký đời sống & kính thông minh** (*"the shop we passed, but the one with the red sign"*) (S88).
- **Nghiên cứu điển hình — HOMIE cho bệnh lý học (arXiv 2025) (S89–S90):** biến một MLLM 2B thành bộ nhúng đa phương thức toàn diện cho giải phẫu bệnh (`"Summarize above ... in one word:"`) qua Giai đoạn 1 huấn luyện tương phản chỉ-ngôn-ngữ (căn chỉnh tác vụ) và Giai đoạn 2 tinh chỉnh trên cặp ảnh–văn bản bệnh lý (căn chỉnh miền), kiểm chứng trên bộ chuẩn **PCR** (S89). HOMIE xử lý cả truy vấn ảnh+phóng đại (*"zoom to peripheral glands..."*) lẫn ảnh+câu hỏi chẩn đoán, đạt khoảng cách phương thức nhỏ nhất ($\|\Delta\|_{\text{gap}} = 0.325$ so với $0.393$ của CONCH, $0.571$ của MUSK và $0.874$ của Pathgen-CLIP), vượt qua các MLLM bệnh lý 7B và dual encoder (S90).

## 8. Quy trình thực nghiệm, hướng mở, đạo đức và điểm cốt lõi

### 8.1 Quy trình thực nghiệm khuyến nghị và các hướng nghiên cứu mở

Báo cáo tổng quan CIR (§9) khuyến nghị mọi hệ thống CIR cần được đánh giá với (S91–S92):

- **Các đường cơ sở bắt buộc:** (1) truy xuất chỉ-ảnh và chỉ-văn-bản, (2) kết hợp cộng / SLERP của CLIP, (3) ít nhất một phương pháp có giám sát và một phương pháp zero-shot, và (4) một đường cơ sở hai giai đoạn có tái xếp hạng (S92).
- **Phân tích cắt bỏ và báo cáo cần có:** loại bỏ từng đầu vào và từng thành phần; so sánh mẫu âm ngẫu nhiên với mẫu âm khó theo từng ràng buộc; kiểm tra câu diễn đạt lại, nhiễu và dịch chuyển miền; báo cáo độ trễ và bộ nhớ tại nhiều mức $K$; và đánh giá trong bối cảnh nhiều đáp án đúng cùng mẫu âm tường minh (S92).

Sáu hướng nghiên cứu mở nổi bật gồm (tổng quan §8, S93): **tầm quan trọng ngữ nghĩa** (học phần nào cần giữ và phần nào được đổi mà không cần nhãn dày đặc), **kết hợp nhân quả** (mô hình hóa chỉnh sửa như can thiệp), **học nhận thức mẫu âm** (phân nhóm mẫu âm khó theo kiểu lỗi: sai chỉnh sửa, mất tham chiếu, sai thực thể), **kiểm chứng không cần huấn luyện** với độ trễ chấp nhận được, **thích ứng tại thời điểm kiểm thử**, và **CIR tác tử tương tác** (hỏi làm rõ và phát hiện mâu thuẫn) (S93).

### 8.2 CIR có trách nhiệm và năm điểm cốt lõi

Triển khai CIR đặt ra bốn trách nhiệm đạo đức và quản trị (S94):

1. **Tìm kiếm mức thực thể và quyền riêng tư:** các truy vấn kiểu *"This person, but at night, at another place"* biến CIR thành công cụ theo dõi; khuôn mặt và ảnh cá nhân cần sự đồng thuận và kiểm soát truy cập.
2. **Thiên lệch văn hóa và nhân khẩu học:** các VLM phổ thông hiểu rõ nhất thời trang, ẩm thực và địa danh phương Tây; chỉnh sửa như *"áo dài instead of a dress"* có thể thất bại hoặc rập khuôn.
3. **Dữ liệu tổng hợp và bộ chấm LLM:** bộ ba và phán đoán do LLM sinh kế thừa sai sót và thiên lệch của mô hình, cần kiểm tra thủ công trên mẫu.
4. **Giấy phép và nguồn gốc dữ liệu:** các bộ chuẩn trộn ảnh web với nhiều giấy phép khác nhau; cần rà soát điều khoản trước khi thương mại hóa hay tái phân phối.

**Năm điểm cốt lõi cần ghi nhớ (S95):**
1. $\text{CIR} = \text{edit satisfaction} + \text{reference preservation}$; một điểm tương đồng duy nhất che giấu cả hai.
2. Các mô hình thị giác–ngôn ngữ cung cấp không gian chung, nhưng yếu ở phủ định, đếm số và quan hệ.
3. Các bộ chuẩn có âm tính giả và lối tắt văn bản: luôn chạy đường cơ sở chỉ-ảnh và chỉ-văn-bản.
4. $\text{Supervised} \to \text{zero-shot} \to \text{reasoning}$ đánh đổi giữa dữ liệu, chi phí tính toán và khả năng diễn giải.
5. Hệ thống thực tế truy xuất rẻ ở quy mô lớn, rồi kiểm chứng ràng buộc trên top-$K$.

## 9. Bổ sung (Supplementary) — Mô phỏng Python các mô hình cơ sở, TIRG và độ đo CIR

> [!note] Bổ sung (Supplementary) — Tái hiện Slide 17, Slide 32 và Slide 36 bằng Python thư viện chuẩn
> Đoạn mã dưới đây cài đặt: (1) kiểm chứng chính xác ví dụ minh họa về độ nhạy khi thiếu nhãn ở **S32** (`AP@5` và `Recall@K` từ **S31**), và (2) mô phỏng trên không gian nhúng 4 chiều so sánh chỉ-ảnh, chỉ-văn-bản, trộn tuyến tính, SLERP (**S17**), và kết hợp cổng + phần dư kiểu TIRG (**S36**) cho một chỉnh sửa màu sắc đối nghịch (*"váy đỏ $\to$ váy đen/tối màu"*).

```python
import math


def l2_norm(vec):
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else vec[:]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def sigmoid(x):
    return 1.0 / (1.0 + math.exp(-x))


def linear_compose(img_vec, text_vec, lam):
    """Slide 17 baseline: q = norm(lam * e(T) + (1 - lam) * e(I))."""
    mixed = [lam * t + (1.0 - lam) * i for i, t in zip(img_vec, text_vec)]
    return l2_norm(mixed)


def slerp(img_vec, text_vec, lam):
    """Slide 17 baseline: spherical linear interpolation on unit hypersphere."""
    cos_theta = max(-1.0, min(1.0, dot(img_vec, text_vec)))
    theta = math.acos(cos_theta)
    if theta < 1e-6:
        return img_vec[:]
    sin_theta = math.sin(theta)
    w_i = math.sin((1.0 - lam) * theta) / sin_theta
    w_t = math.sin(lam * theta) / sin_theta
    return l2_norm([w_i * i + w_t * t for i, t in zip(img_vec, text_vec)])


def tirg_compose(phi_x, phi_t, gate_w, res_w, wg=0.8, wr=0.8):
    """Slide 36 TIRG: phi_xt = wg * (sigmoid(MLP[x,t]) * phi_x) + wr * MLP[x,t]."""
    concat = phi_x + phi_t
    f_gate = [sigmoid(dot(row, concat)) * x for row, x in zip(gate_w, phi_x)]
    f_res = [dot(row, concat) for row in res_w]
    return l2_norm([wg * g + wr * r for g, r in zip(f_gate, f_res)])


def recall_at_k(ranked_ids, positives, k):
    return 1.0 if any(item in positives for item in ranked_ids[:k]) else 0.0


def ap_at_k(ranked_ids, positives, k):
    """Slide 31: AP@K = (1 / min(K, |G|)) * sum_{rank=1..K} P@rank * rel(rank)."""
    denom = min(k, len(positives))
    if denom == 0:
        return 0.0
    hits, total = 0, 0.0
    for rank, item in enumerate(ranked_ids[:k], start=1):
        if item in positives:
            hits += 1
            total += hits / rank
    return total / denom


# 1. Verify Slide 32 worked example: ranking [A, B, C, D, E]
ranking = ["A", "B", "C", "D", "E"]
print(
    f"S32 (B,D labelled): R@1={recall_at_k(ranking, {'B', 'D'}, 1):.0f}, "
    f"R@5={recall_at_k(ranking, {'B', 'D'}, 5):.0f}, "
    f"AP@5={ap_at_k(ranking, {'B', 'D'}, 5):.2f}"
)
print(
    f"S32 (A,B,D labelled): R@1={recall_at_k(ranking, {'A', 'B', 'D'}, 1):.0f}, "
    f"AP@5={ap_at_k(ranking, {'A', 'B', 'D'}, 5):.2f}"
)

# 2. Toy 4-D retrieval: dims = [dress_identity, dark_color, night_scene, floral_print]
gallery = {
    "target_dark_dress": l2_norm([0.8, 0.85, 0.0, 0.0]),
    "wrong_red_dress": l2_norm([0.9, -0.8, 0.0, 0.0]),
    "wrong_dark_shirt": l2_norm([-0.7, 0.9, 0.0, 0.0]),
    "wrong_plain_dress": l2_norm([0.95, 0.05, 0.0, 0.0]),
    "wrong_night_street": l2_norm([-0.8, 0.5, 0.9, 0.0]),
}
i_ref = l2_norm([0.6, -0.9, 0.0, 0.0])  # strong red dress
t_mod = l2_norm([0.0, 1.0, 0.0, 0.0])   # "change colour to black/dark"

# Gate keeps identity/scene/print (dims 0,2,3) and suppresses old colour (dim 1)
gate_w = [
    [2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, -4.0, 0.0, 0.0],
    [0.0, 0.0, 2.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0, 0.0],
]
res_w = [
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
]

methods = {
    "Image-only (lam=0.0)": linear_compose(i_ref, t_mod, 0.0),
    "Text-only  (lam=1.0)": linear_compose(i_ref, t_mod, 1.0),
    "Linear mix (lam=0.4)": linear_compose(i_ref, t_mod, 0.4),
    "SLERP      (lam=0.4)": slerp(i_ref, t_mod, 0.4),
    "TIRG gate+residual  ": tirg_compose(i_ref, t_mod, gate_w, res_w),
}
pos = {"target_dark_dress"}
for name, q_vec in methods.items():
    ranked = sorted(gallery, key=lambda k: dot(q_vec, gallery[k]), reverse=True)
    print(
        f"{name} -> top1={ranked[0]:18s} "
        f"R@1={recall_at_k(ranked, pos, 1):.0f} AP@5={ap_at_k(ranked, pos, 5):.2f}"
    )
# S32 (B,D labelled): R@1=0, R@5=1, AP@5=0.50
# S32 (A,B,D labelled): R@1=1, AP@5=0.92
# Image-only (lam=0.0) -> top1=wrong_red_dress    R@1=0 AP@5=0.33
# Text-only  (lam=1.0) -> top1=wrong_dark_shirt   R@1=0 AP@5=0.50
# Linear mix (lam=0.4) -> top1=wrong_plain_dress  R@1=0 AP@5=0.33
# SLERP      (lam=0.4) -> top1=wrong_plain_dress  R@1=0 AP@5=0.33
# TIRG gate+residual   -> top1=target_dark_dress  R@1=1 AP@5=1.00
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Định nghĩa CIR**: $q = F(E_I(I_{\text{ref}}), E_T(T_{\text{mod}}))$; hai yêu cầu; vì sao văn bản mang tính tương đối (S4–S7).
> - **Quan hệ với phản hồi liên quan và truy xuất bằng phác thảo** (S8–S9).
> - **Bộ mã hóa kép và hợp nhất**: lập chỉ mục, tốc độ, gắn kết chi tiết; **điểm mù của CLIP** (phủ định) (S12–S18).
> - **Bộ dữ liệu chuẩn và chỉ số**: FashionIQ, CIRR (Recall@K, Recall_subset@K), CIRCO (mAP@K); tính Recall@K; **các bẫy**: lối tắt chỉ dùng văn bản, âm tính giả (S19–S33).
> - **Công thức có giám sát** và giới hạn của nó (S34–S45).
> - **Bốn họ zero-shot** và các đánh đổi (S46–S64).
> - **Truy xuất rồi kiểm chứng hai giai đoạn**; KEEP / REMOVE / ADD (S65–S74).
> - Dễ nhầm: **zero-shot ≠ không huấn luyện**; **độ chính xác trên dữ liệu sạch ≠ độ bền vững** (S29, S76).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Văn bản chỉnh sửa trong CIR *không* phải là một chú thích đầy đủ của ảnh đích.** Nó mang tính tương đối, thiếu đặc tả và trộn lẫn các thuộc tính cần giữ với các chỉnh sửa mong muốn mà không đánh dấu vai trò (S6).
- **Điểm số cao trên CIRR hay FashionIQ không chứng minh được khả năng kết hợp đa phương thức.** Quét $\lambda$ trong $\operatorname{norm}(\lambda e(T) + (1-\lambda) e(I))$ cho thấy tìm kiếm chỉ-văn-bản ($\lambda = 1$) đã đạt đỉnh trên CIRR và FashionIQ do rò rỉ đáp án qua lời; cần các bộ chuẩn như **CIRCO** và **i-CIR** để kiểm chứng khả năng kết hợp thực sự (S17, S33).
- **Zero-shot CIR không phải lúc nào cũng là không huấn luyện (training-free).** Đảo ngữ văn bản (Pic2Word, SEARLE) huấn luyện trên ảnh không nhãn; LinCIR huấn luyện trên văn bản; nhóm dữ liệu tổng hợp/MLLM huấn luyện trên hàng triệu cặp được sinh ra — chỉ các pipeline LLM/captioning/đa tác tử như CIReVL, WISER hay XR mới hoàn toàn không huấn luyện (S47, S64).
- **Các VLM tương phản thất bại với phép phủ định.** Thêm *"without the dog"* vào truy vấn CLIP vẫn kéo vector truy vấn về phía *"dog"* vì bộ mã hóa kép tương phản hành xử một phần như túi từ (S18).
- **Nhãn đơn-dương đếm thiếu các kết quả đúng.** Các ảnh hợp lệ chưa được gán nhãn (âm tính giả trong chuẩn vàng) làm giảm giả tạo cả $\text{Recall}@K$ lẫn $\text{AP}@K$ (S32–S33, S44).
- **Độ chính xác sạch $\neq$ độ bền vững.** Thứ hạng giữa các mô hình thay đổi dưới nhiễu thị giác và văn bản (lỗi gõ, từ đồng âm) như đo bằng BenchCIR (S29, S76).

## Tóm tắt

- **Bài toán & mục tiêu kép:** CIR truy xuất ảnh đích khớp với $q = (I_{\text{ref}}, T_{\text{mod}})$ bằng cách cân bằng **edit satisfaction** và **reference preservation**; nó liên hệ trực tiếp với một vòng Relevance Feedback bằng ngôn ngữ tự nhiên và SBIR (S4–S9).
- **Kiến trúc nền & đánh đổi:** Dual encoder (CLIP) cho phép lập chỉ mục ANN nhanh ($10^5$–$10^9$ ảnh) nhưng thiếu gắn kết mức token và yếu ở phủ định; fusion encoder và MLLM hỗ trợ suy luận tinh tế với chi phí cao hơn trên mỗi ứng viên, dẫn tới kiến trúc hai giai đoạn **retrieve-then-verify** (S13–S18, S66).
- **Bộ chuẩn & đánh giá:** Đánh giá tiến hóa từ tập theo mẫu (Fashion200K, MIT-States, CSS) và tập đơn-dương (FashionIQ, CIRR) sang đa-dương (CIRCO), tổng hợp quy mô lớn (LaSCo), số học tổ hợp (MA-CIR), mức thực thể (i-CIR), mẫu âm tường minh/diễn đạt lại (PinPoint) và độ bền vững dưới nhiễu (BenchCIR) (S20–S33).
- **Phương pháp:** Nhóm có giám sát phát triển từ cổng + phần dư (TIRG), điều biến đa tầng/nội dung–phong cách (VAL, CoSMo) và VLP transformer (CIRPLANT) tới hợp nhất nhẹ trên CLIP/BLIP (CLIP4Cir, SPRC, SRAIN) và xử lý khái niệm/nhiễu/suy luận (ConText-CIR, ConeSep, ReCALL); nhóm zero-shot gồm textual inversion (Pic2Word, SEARLE, LinCIR), học kết hợp trực tiếp (FoCo, FlowCIR), pipeline LLM không huấn luyện (CIReVL, WISER), proxy sinh ảnh (Imagine-and-Seek, CIG, Paracosm), chưng cất và bộ nhúng MLLM vạn năng (MM-Embed, GME, UniME, U-MARVEL) (S35–S64).
- **Suy luận & mở rộng:** Phân rã KEEP/REMOVE/ADD, chuỗi tư duy (MCoT-MVS, CIR-CoT), phễu tác tử (XR, OCTOPUS) và kiểm chứng VQA (FIRE-CIR) nâng cao độ chính xác trên top-$K$, trong khi các mở rộng bao phủ hội thoại nhiều lượt (CoCo-IR/TIE), neo đối tượng, video/âm thanh/suy luận (CoVR, TF-CoVR, OmniCVR, CoVA, CoVR-R, TARA), phác thảo+văn bản, tương đồng có điều kiện (GeneCIS) và miền chuyên biệt như bệnh lý học (HOMIE) (S67–S95).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **composed image retrieval (CIR)** (truy xuất ảnh kết hợp) | tìm bằng một ảnh tham chiếu cộng văn bản mô tả một thay đổi |
| **reference image / modification text** (ảnh tham chiếu / văn bản sửa đổi) | bức ảnh xuất phát / câu chữ nói cần thay đổi gì |
| **edit satisfaction / reference preservation** (thỏa mãn chỉnh sửa / giữ nguyên tham chiếu) | thay đổi được thực hiện / mọi thứ khác được giữ |
| **dual (bi-) encoder** (bộ mã hóa kép) | mã hóa ảnh và văn bản riêng; lập chỉ mục và tìm nhanh |
| **fusion (cross-) encoder** (bộ mã hóa hợp nhất) | đọc ảnh và văn bản cùng nhau; chính xác nhưng chậm với mỗi ứng viên |
| **Recall@K** | tỉ lệ truy vấn có ảnh mục tiêu nằm trong K kết quả đầu |
| **mAP@K** | trung bình AP trên K kết quả đầu, cho truy vấn có nhiều mục tiêu đúng |
| **false negative (in a benchmark)** (âm tính giả trong bộ chuẩn) | một ảnh đúng nhưng nhãn không đánh dấu là đúng |
| **zero-shot CIR** | CIR không dùng bộ ba (tham chiếu, văn bản, mục tiêu) có nhãn |
| **textual inversion** (nghịch đảo văn bản) | biến một ảnh thành một từ giả mà bộ mã hóa văn bản hiểu được |
| **retrieve-then-verify** (truy xuất rồi kiểm chứng) | truy xuất nhanh các ứng viên, rồi một mô hình chậm hơn kiểm tra chúng |

## Câu hỏi ôn tập

1. Nêu hai yêu cầu ẩn giấu bên trong một điểm số tương đồng CIR và giải thích vì sao văn bản chỉnh sửa tương đối khiến cả hai khó thỏa mãn đồng thời.
2. Đối chiếu **bi-encoder** (ví dụ CLIP) với **cross-encoder** (ví dụ BLIP ITM head) trong CIR, và giải thích vì sao các hệ thống thực tế kết hợp chúng theo hai giai đoạn.
3. Vì sao việc quét $\lambda \in [0, 1]$ trong $q = \operatorname{norm}(\lambda e(T) + (1-\lambda) e(I))$ phơi bày một khiếm khuyết của CIRR và FashionIQ mà không xảy ra trên CIRCO hoặc i-CIR?
4. Trong ví dụ minh họa ở Slide 32, một hệ thống trả về `[A, B, C, D, E]`. Tính $R@1$, $R@5$ và $\text{AP}@5$ khi `{B, D}` được gán nhãn so với khi `{A, B, D}` được gán nhãn.
5. **TIRG** tổng quát hóa phản hồi liên quan Rocchio trong không gian đặc trưng nơ-ron như thế nào, và vì sao nhánh cổng hóa lại quan trọng khi thuộc tính ảnh tham chiếu xung đột với chỉnh sửa yêu cầu?
6. So sánh bốn nhóm **zero-shot CIR** về yêu cầu huấn luyện, độ trễ lúc kiểm thử, khả năng diễn giải và kiểu lỗi điển hình.
7. Giải thích phân rã **KEEP / REMOVE / ADD** trong M6 và cách **MCoT-MVS**, **CIR-CoT**, **FIRE-CIR** hiện thực hóa suy luận tinh tế hoặc kiểm chứng.
8. Vì sao tóm tắt lịch sử hội thoại thành một prompt duy nhất lại thất bại trong CIR nhiều lượt, và **TIE** (CoCo-IR) giải quyết điều đó ra sao?

> [!question]- Đáp án ngắn
> 1. **Thỏa mãn chỉnh sửa (Edit satisfaction)** (ảnh đích thể hiện đúng thay đổi yêu cầu) và **bảo toàn tham chiếu (reference preservation)** (các thực thể, quan hệ và hậu cảnh không nhắc tới vẫn giữ nguyên). Văn bản chỉnh sửa mang tính tương đối, thiếu đặc tả và trộn lẫn dấu hiệu giữ/đổi mà không đánh dấu vai trò (S5–S6).
> 2. Bi-encoder tính sẵn vector nhúng kho ảnh một lần để tìm kiếm ANN dưới tuyến tính, còn cross-encoder phải tính lại cross-attention giữa token và patch cho từng cặp truy vấn–ứng viên. Hệ thống thực tế dùng bi-encoder ở Giai đoạn 1 để đạt độ phủ nhanh và dùng cross-encoder/VQA/MLLM kiểm chứng ở Giai đoạn 2 trên top-$K$ để đạt độ chính xác (S14–S16, S66).
> 3. Trên CIRR và FashionIQ, $\lambda = 1$ (chỉ văn bản) đạt điểm cao nhất vì chú thích làm lộ ảnh đích, trong khi trên CIRCO và i-CIR các đường cơ sở đơn phương thức cho điểm rất thấp và bắt buộc phải kết hợp đa phương thức thực sự (S17, S33).
> 4. Khi gán nhãn `{B, D}`: $R@1 = 0$, $R@5 = 1$, $\text{AP}@5 = \frac{1}{2}(\frac{1}{2} + \frac{2}{4}) = 0.50$. Khi gán nhãn `{A, B, D}`: $R@1 = 1$, $\text{AP}@5 = \frac{1}{3}(1 + 1 + \frac{3}{4}) \approx 0.92$ (S32).
> 5. TIRG tính $w_g \cdot (\sigma(\operatorname{MLP}[\phi_x, \phi_t]) \odot \phi_x) + w_r \cdot \operatorname{MLP}[\phi_x, \phi_t]$, trong đó phần dư đóng vai trò độ dời Rocchio còn cổng sigmoid triệt tiêu các chiều của $\phi_x$ cần thay thế (để thuộc tính gốc xung đột không triệt tiêu chỉnh sửa) (S9, S36).
> 6. **Textual inversion** (ảnh/văn bản không nhãn; 1 vector lúc kiểm thử; diễn giải thấp; sót thực thể cụ thể), **Training-free LLM** (captioner+LLM; độ trễ cao; diễn giải văn bản tốt; nút thắt chú thích/ảo giác), **Generative proxy** (diffusion; độ trễ rất cao; diễn giải ảnh trung bình; nhiễu ảnh sinh), **Synthetic/MLLM** (tính toán ngoại tuyến lớn hoặc MLLM; chi phí kiểm thử thấp tới cao; diễn giải thấp; thiên lệch bộ sinh hoặc yếu gắn kết chi tiết) (S47, S64).
> 7. Phân rã vai trò tách phần cần giữ (KEEP), phần cần xóa (REMOVE, bị phạt nếu còn) và phần cần thêm (ADD). **MCoT-MVS** dùng CoT của MLLM xuất ba vai trò này để dẫn hướng chọn patch/vùng SAM; **CIR-CoT** sinh chuỗi Caption $\to$ Reasoning $\to$ Conclusion trước vector `<emb>`; **FIRE-CIR** chuyển chỉnh sửa thành các câu hỏi VQA có/không và trộn điểm VQA với điểm CIR gốc (S67–S69, S72).
> 8. Tóm tắt thành một prompt làm mất chi tiết thị giác từ các lượt trước khi người dùng quy chiếu ngược (ví dụ *"brighter than the second image"*). **TIE** đưa toàn bộ hội thoại xen kẽ vào MLLM với một token `<EMB>` riêng cho mỗi lượt và cơ chế attention lai (đầy đủ trong từng lượt, nhân quả giữa các lượt) (S79–S80).

## Tài liệu tham khảo

- Slide bài giảng: `Composed Image Retrieval (local teaching source)`, Information Retrieval Nhập môn Truy xuất Thông tin (slide 1–95; TS. Lê Trung Nghĩa; tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (chủ đề bổ sung năm 2026 mở rộng S10, S13, S14; tài liệu riêng tư).
- Báo cáo tổng quan CIR (2026), được trích dẫn xuyên suốt bộ slide (§1, §3.3, §3.7, §4.4, §5, §8, §9).
- Các bài báo tiêu biểu trích dẫn trên slide: Vo et al. (TIRG, CVPR 2019); Chen et al. (VAL, CVPR 2020); Lee et al. (CoSMo, CVPR 2021); Wu et al. (FashionIQ, CVPR 2021); Liu et al. (CIRR/CIRPLANT, ICCV 2021); Baldrati et al. (CLIP4Cir; SEARLE/CIRCO, ICCV 2023); Saito et al. (Pic2Word, CVPR 2023); Vaze et al. (GeneCIS, CVPR 2023); Gu et al. (LinCIR, CVPR 2024); Levy et al. (LaSCo/CASE, AAAI 2024); Agnolucci et al. (iSEARLE, TPAMI 2025); Byun et al. (MA-CIR, ICCV 2025); Psomas et al. (i-CIR, NeurIPS 2025); Mahadev et al. (PinPoint, CVPR 2026); Sun et al. (BenchCIR, *Pattern Recognition* 2026); Lin et al. (MM-Embed, 2024); Ge et al. (MCoT-MVS, WWW 2026); Lin et al. (CIR-CoT, 2025); Yang et al. (XR, WWW 2026); Cheng et al. (OCTOPUS); FIRE-CIR (2026); Cao et al. (CoCo-IR/TIE); Bagad & Zisserman (TARA); Zhou et al. (HOMIE, 2025).

Trước: [[vi/Library/information-retrieval/interactive-search-and-relevance-feedback|Bài 7.2]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
