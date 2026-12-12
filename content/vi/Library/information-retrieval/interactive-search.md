---
title: Bài 7.1 — Tìm kiếm tương tác với phản hồi liên quan (Interactive Search with Relevance Feedback)
note_id: information-retrieval-interactive-search
lang: vi
type: article
order: 71
sources:
  - w8-Interactive Search (local teaching source) (slides 1–29)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Richard Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022; Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 9"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 48ea2a01856e
tags:
  - information-retrieval
  - interactive-search
  - relevance-feedback
  - rocchio
  - composed-image-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w8-Interactive Search (local teaching source)` (slide 1–29; giảng viên TS. Lê Trung Nghĩa và TS. Nguyễn Vinh Tiệp; tham khảo và điều chỉnh từ giáo trình của Richard Szeliski, *Computer Vision: Algorithms and Applications*, tái bản lần 2, 2022, cùng tài liệu kinh điển về relevance feedback trong IR). **(S12)** = slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải mẫu, đối chiếu giáo trình và code chạy được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh đề cương.** Các buổi học S13–S14 ("Query Operations; Interactive Search", suy luận từ tiêu đề bộ slide; đề cương §5), tiếp nối [[vi/Library/information-retrieval/image-encoding|Bài 6]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Người dùng hiếm khi gõ được truy vấn hoàn hảo ngay lần đầu. **Phản hồi liên quan (relevance feedback)** biến việc tìm kiếm thành một cuộc trò chuyện: hệ thống hiện kết quả, người dùng đánh dấu cái nào liên quan hay không, và hệ thống viết lại truy vấn rồi tìm lại. Trong mô hình không gian vectơ của [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]], việc viết lại chỉ là phép tính đơn giản: dời vectơ truy vấn về phía các tài liệu liên quan và ra xa các tài liệu không liên quan (công thức **Rocchio** và **Ide**). Bài tiếp đó giải thích vì sao công cụ tìm kiếm web ít khi hỏi người dùng việc này, **phản hồi giả (pseudo-relevance feedback)** làm điều đó tự động ra sao (và có thể trôi khỏi chủ đề thế nào), và tìm kiếm ảnh cho người dùng phản hồi bằng **ngôn ngữ tự nhiên** ("giống cái này, nhưng màu đỏ") ra sao, trong một hay nhiều lượt.

Trong mô hình truy xuất một lượt (single-shot retrieval), người dùng gửi một truy vấn duy nhất — chuỗi từ khóa hoặc một ảnh truy vấn — và nhận lại một danh sách xếp hạng tĩnh. Khi truy vấn ban đầu chỉ phản ánh mơ hồ ý định của người dùng, hoặc khi các đặc trưng thị giác mức thấp không nắm bắt được ngữ nghĩa mức cao, kết quả một lượt thường trộn lẫn ảnh/tài liệu liên quan với các kết quả sai dương tính. **Tìm kiếm tương tác (Interactive search)** đưa người dùng vào vòng lặp truy xuất nhiều lượt để hệ thống tinh chỉnh truy vấn từ phản hồi và xếp hạng lại tập dữ liệu (S3–S5).

Bài giảng này trình bày tìm kiếm tương tác qua ba hướng tiếp cận chính:

1. **Phản hồi liên quan tường minh kinh điển trong không gian vector:** vòng lặp phản hồi, đánh trọng số lại từ khóa (term reweighting) và mở rộng truy vấn (query expansion), truy vấn tối ưu (Optimal Query), phương pháp Standard Rocchio, Ide Regular và Ide "Dec Hi" (S3–S15).
2. **Các đánh đổi thực tế và phản hồi liên quan giả/mù (Pseudo/Blind Relevance Feedback — PRF):** vì sao phản hồi tường minh ít được dùng trên công cụ tìm kiếm Web, cách PRF tự động hóa việc mở rộng bằng top-$m$ kết quả đầu, và nguy cơ trôi truy vấn (query drift) (S16–S19).
3. **Truy xuất ảnh hiện đại với phản hồi ngôn ngữ tự nhiên và hội thoại nhiều lượt:** các kiến trúc truy xuất ảnh thời trang kết hợp phản hồi văn bản (CLIP contrastive combiner, Additive Attention Compositional Learning, CoSMo, FashionVLP) và các tác tử tìm kiếm dựa trên hội thoại nhiều lượt (S20–S29).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- vẽ sơ đồ **kiến trúc phản hồi liên quan (relevance feedback architecture)** và giải thích cách phản hồi nhiều lượt thu hẹp khoảng cách giữa đặc trưng mức thấp và khái niệm mức cao;
- thiết lập và đối chiếu các công thức **Optimal Query**, **Standard Rocchio**, **Ide Regular** và **Ide "Dec Hi"**;
- giải thích vì sao phản hồi liên quan tường minh không phổ biến ở các công cụ tìm kiếm quy mô lớn và cách **pseudo/blind relevance feedback** vận hành (kèm hiện tượng **query drift**);
- trình bày vì sao đặc trưng CLIP tiền huấn luyện đơn thuần không đủ cho bài toán **truy xuất ảnh với phản hồi văn bản**, và tóm tắt cách các kiến trúc tổ hợp (**CLIP4Cir**, **Additive Attention**, **CoSMo**, **FashionVLP**) kết hợp ảnh tham chiếu với văn bản chỉnh sửa;
- giải thích cách các hệ thống **truy xuất ảnh tương tác dựa trên hội thoại nhiều lượt** duy trì trạng thái lịch sử qua các lượt tương tác.

**Lộ trình.**

1. Vòng lặp phản hồi liên quan, cho văn bản và ảnh (§1).
2. Viết lại truy vấn trong không gian vectơ: truy vấn tối ưu, Rocchio, Ide (§2).
3. Giới hạn thực tế và phản hồi liên quan giả (mù) (§3).
4. Truy xuất ảnh với phản hồi bằng ngôn ngữ tự nhiên: CLIP4Cir, additive attention, CoSMo, FashionVLP (§4).
5. Truy xuất ảnh nhiều lượt, dạng hội thoại (§5).
6. Code Python cho phản hồi liên quan (§6, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2]] (vectơ truy vấn và tài liệu) và [[vi/Library/information-retrieval/image-encoding|Bài 6]] (CLIP). Bạn cần phép cộng vectơ, nhân vectơ với số và trung bình (trọng tâm) của nhiều vectơ.

## 1. Phản hồi liên quan và vòng lặp truy xuất tương tác

### 1.1 Động lực và kiến trúc

Bài giảng mở đầu bằng phần ghi nhận nguồn tham khảo từ sách *Computer Vision: Algorithms and Applications* (tái bản lần 2, 2022) của Richard Szeliski (S1–S2). Trong truy xuất truyền thống, người dùng gửi truy vấn một lần rồi dừng. **Phản hồi liên quan (Relevance feedback)** biến quá trình tìm kiếm thành một chu trình tương tác nhiều lượt (S3):

1. Sau khi hiển thị kết quả truy xuất ban đầu, hệ thống cho phép người dùng phản hồi về mức độ liên quan của một hoặc nhiều kết quả vừa nhận (S3).
2. Hệ thống sử dụng thông tin phản hồi này để **tái cấu trúc truy vấn (reformulate the query)** (S3).
3. Hệ thống tạo ra **kết quả mới (được xếp hạng lại)** dựa trên truy vấn đã tái cấu trúc (S3).

**Kiến trúc phản hồi liên quan (Relevance Feedback Architecture)** (S4) mô tả vòng lặp khép kín giữa người dùng, hệ thống IR và bộ tái cấu trúc truy vấn:

- Người dùng gửi **Query String** ban đầu tới **IR System**, hệ thống tìm kiếm trên **Document corpus** và xuất ra **Ranked Documents** (minh họa trên S4 là `1. Doc1`, `2. Doc2`, `3. Doc3`, …).
- Người dùng xem danh sách xếp hạng và đánh dấu **Feedback** — ví dụ `1. Doc1` là không liên quan ($\Downarrow$), `2. Doc2` là liên quan ($\Uparrow$), và `3. Doc3` là không liên quan ($\Downarrow$) (S4).
- Khối **Query Reformulation** nhận vào **Query String** gốc, **Ranked Documents** và **Feedback** để tạo ra **Revised Query** (S4).
- **Revised Query** được đưa ngược lại vào **IR System** để sinh **ReRanked Documents** (minh họa trên S4 là `1. Doc2`, `2. Doc4`, `3. Doc5`, …), và chu trình có thể lặp lại (S4).

```mermaid
flowchart LR
  U["User"] -->|"Query String"| IR["IR System"]
  C["Document Corpus"] --> IR
  IR -->|"Ranked Documents (1. Doc1, 2. Doc2, 3. Doc3)"| QR["Query Reformulation"]
  U -->|"Feedback (Doc1 down, Doc2 up, Doc3 down)"| QR
  U -->|"Original Query String"| QR
  QR -->|"Revised Query"| IR
  IR -->|"ReRanked Documents (1. Doc2, 2. Doc4, 3. Doc5)"| OUT["Updated Result List"]
```

### 1.2 Truy xuất ảnh với phản hồi liên quan

Trong truy xuất ảnh dựa trên nội dung (CBIR), người dùng được đưa trực tiếp vào vòng lặp truy xuất ảnh (S5). Cách tiếp cận này mang lại hai lợi thế lớn (S5):

- **Liên kết đặc trưng với khái niệm:** thiết lập mối liên hệ chính xác hơn giữa **đặc trưng mức thấp (low-level features)** (như biểu đồ màu sắc hoặc cường độ sáng) và **khái niệm ngữ nghĩa mức cao (high-level concept)** của người dùng (S5).
- **Hiệu quả truy xuất cao hơn:** cải thiện chất lượng xếp hạng của hệ thống (S5).

Quy trình truy xuất ảnh tương tác gồm 5 bước (S5):

1. Hệ thống cung cấp tập ảnh ban đầu dựa theo truy vấn (S5).
2. Người dùng phản hồi các ảnh tích cực (liên quan) và/hoặc tiêu cực (không liên quan) (S5).
3. Hệ thống học từ phản hồi của người dùng (S5).
4. Hệ thống tinh chỉnh truy vấn gốc (S5).
5. Lặp lại các bước (1)–(4) cho tới khi người dùng hài lòng (S5).

Các slide 6–9 minh họa trực quan trên công cụ **Image Analysis Tool** sử dụng đặc trưng `Color-code + Intensity` với ảnh truy vấn là cảnh núi trời xanh và thung lũng cỏ xanh (`1.jpg`) (S6–S9):

- **Kết quả truy xuất ban đầu (S6):** Khi chưa bật `Relevance Feedback`, 32 ảnh thu nhỏ đầu tiên chứa một số ảnh phong cảnh núi/đồng cỏ đúng ý xen lẫn nhiều ảnh lạc đề có phân bố màu sắc/độ sáng tương tự — như hoa vàng, hoa hồng, cảnh hoàng hôn đỏ cam, ngựa trên đồng cỏ, máy bay trên nền trời xanh, hoa ly trắng, rừng cây mùa thu và một quả táo đỏ trên nền đen (S6). Do phân bố màu sắc và cường độ trùng lặp giữa các cảnh này, độ tương tự mức thấp dễ nhầm lẫn.
- **Lượt phản hồi thứ 1 (S7):** Khi bật `Relevance Feedback`, hộp kiểm `Relevance` xuất hiện dưới mỗi ảnh. Người dùng tích chọn các cảnh núi/thung lũng xanh làm mẫu dương và bỏ trống ngựa, hoa, hoàng hôn, máy bay. Sau khi xếp hạng lại, các ảnh phong cảnh xanh được đẩy lên hai hàng đầu trong khi máy bay và ngựa bị đẩy xuống các hàng dưới (S7).
- **Lượt phản hồi thứ 2 (S8):** Người dùng tiếp tục đánh dấu thêm các ảnh phong cảnh liên quan ở các hàng trên (11 ảnh được chọn ở hai hàng đầu cộng 1 ảnh ở hàng 3). Gần như toàn bộ hai hàng đầu lúc này đều là ảnh núi và đồng cỏ xanh (S8).
- **Lượt phản hồi thứ 3 (S9):** Việc đánh dấu 13 ảnh phong cảnh liên quan ở ba hàng đầu giúp tập trung tối đa các ảnh núi và thung lũng xanh lên đầu bảng xếp hạng, đẩy hoàng hôn, máy bay và vật thể không liên quan xuống cuối (S9).

> [!question]- Tự kiểm tra — vòng lặp phản hồi
> Vì sao phản hồi liên quan đặc biệt hữu ích cho truy xuất ảnh? *Đặc trưng ảnh ở mức thấp (màu, gradient) còn người dùng nghĩ bằng khái niệm mức cao; mỗi vòng phản hồi cho hệ thống biết đặc trưng nào quan trọng với người dùng này (khoảng cách ngữ nghĩa) (S3–S9).*

## 2. Tái cấu trúc truy vấn trong không gian vector

### 2.1 Đánh trọng số lại từ khóa và mở rộng truy vấn

Sau khi thu thập phán đoán dương và âm, hệ thống điều chỉnh truy vấn thông qua hai cơ chế gắn bó mật thiết (S10):

- **Đánh trọng số lại từ khóa (Term Reweighting)** *(trên S10–S11 ghi "Term Reweighing")*: tăng trọng số của các từ khóa (hoặc chiều đặc trưng) xuất hiện trong tài liệu liên quan và giảm trọng số của các từ khóa xuất hiện trong tài liệu không liên quan (S10).
- **Mở rộng truy vấn (Query Expansion):** bổ sung các từ khóa mới vào truy vấn lấy từ những tài liệu liên quan (S10).

Trong **mô hình không gian vector**, cả hai cơ chế đều diễn ra đồng thời bằng **đại số vector** (S11):

- Cộng vector của các tài liệu liên quan vào vector truy vấn (S11).
- Trừ vector của các tài liệu không liên quan khỏi vector truy vấn (S11).

Vì vector tài liệu có giá trị khác $0$ tại cả những từ không nằm trong truy vấn gốc, phép cộng và trừ vector vừa **thêm các từ khóa mang trọng số dương lẫn âm** vào truy vấn (mở rộng truy vấn), vừa **điều chỉnh lại trọng số của các từ khóa ban đầu** (đánh trọng số lại) (S11).

### 2.2 Truy vấn tối ưu (Optimal Query)

Giả sử toàn bộ tập ảnh/tài liệu liên quan $C_r$ đã được biết trước trong tổng số $N$ ảnh/tài liệu của kho dữ liệu (với tập không liên quan $C_{nr}$ có kích thước $|C_{nr}| = N - |C_r|$) (S12). Khi đó, **truy vấn tối ưu** $\vec{q}_{\text{opt}}$ — truy vấn tách biệt tốt nhất các mục liên quan khỏi mục không liên quan để xếp hạng các mục liên quan lên đầu — sẽ cực đại hóa hiệu giữa độ tương tự với tập liên quan và độ tương tự với tập không liên quan (S12):

$$\vec{q}_{\text{opt}} = \arg\max_{\vec{q}} \bigl(\text{sim}(\vec{q}, C_r) - \text{sim}(\vec{q}, C_{nr})\bigr)$$

Với độ đo tương tự cosine trên các vector tài liệu có độ dài đơn vị (chuẩn hóa $L_2$), nghiệm dạng đóng chính là hiệu giữa tâm cụm (centroid) của tập liên quan và tâm cụm của tập không liên quan (S12):

$$\vec{q}_{\text{opt}} = \frac{1}{|C_r|} \sum_{\forall \vec{d}_j \in C_r} \vec{d}_j - \frac{1}{N - |C_r|} \sum_{\forall \vec{d}_j \notin C_r} \vec{d}_j$$

Slide 12 minh họa trực quan điều này trong không gian 2D: các tài liệu liên quan (`o`) tụ thành một cụm, các tài liệu không liên quan (`x`) phân bố ở vùng khác, và mũi tên xanh **Optimal query** hướng thẳng về phía cụm liên quan, tránh xa tâm cụm không liên quan (S12).

> [!note] Bổ sung — Vì sao hiệu hai tâm cụm cực đại hóa độ tách biệt tương tự
> Theo Manning, Raghavan & Schütze (Chương 9, §9.1.1), nếu định nghĩa độ tương tự tới một tập $C$ là trung bình độ tương tự cosine $\frac{1}{|C|}\sum_{\vec{d} \in C} \frac{\vec{q}\cdot\vec{d}}{\|\vec{q}\|}$ với các vector đơn vị $\|\vec{d}\| = 1$, thì theo tính tuyến tính của tích vô hướng:
> $$\text{sim}(\vec{q}, C_r) - \text{sim}(\vec{q}, C_{nr}) = \frac{\vec{q}}{\|\vec{q}\|} \cdot \left(\frac{1}{|C_r|}\sum_{\vec{d}_j \in C_r}\vec{d}_j - \frac{1}{|C_{nr}|}\sum_{\vec{d}_j \in C_{nr}}\vec{d}_j\right).$$
> Vector đơn vị $\vec{q}/\|\vec{q}\|$ đạt tích vô hướng lớn nhất với một vector cố định $\vec{v}$ khi nó cùng hướng với $\vec{v}$, suy ra $\vec{q}_{\text{opt}} = \vec{\mu}(C_r) - \vec{\mu}(C_{nr})$. (Lưu ý slide 12 có một lỗi gõ nhỏ "ranks all and only the relevant queries at the top" — hàm ý thực sự là *relevant documents/images*.)

### 2.3 Phương pháp Standard Rocchio

Trong thực tế tìm kiếm tương tác, tập liên quan đầy đủ $C_r$ là chưa biết — đó chính là lý do người dùng phải tìm kiếm (S13). Thay vào đó, hệ thống chỉ có tập **liên quan đã biết** $D_r$ và tập **không liên quan đã biết** $D_n$ từ phản hồi của người dùng, đồng thời giữ truy vấn ban đầu $\vec{q}$ làm neo (S13).

**Phương pháp Standard Rocchio** *(trên S13 ghi "Standard Rochio Method")* cập nhật truy vấn theo công thức (S13):

$$\vec{q}_m = \alpha \vec{q} + \frac{\beta}{|D_r|} \sum_{\forall \vec{d}_j \in D_r} \vec{d}_j - \frac{\gamma}{|D_n|} \sum_{\forall \vec{d}_j \in D_n} \vec{d}_j$$

trong đó (S13):

- $\alpha$: trọng số điều chỉnh được cho truy vấn ban đầu $\vec{q}$;
- $\beta$: trọng số điều chỉnh được cho tâm cụm các tài liệu liên quan đã biết $D_r$;
- $\gamma$: trọng số điều chỉnh được cho tâm cụm các tài liệu không liên quan đã biết $D_n$.

Slide 13 nêu hai hướng dẫn cấu hình chuẩn (S13):

- **Tham số khuyến nghị:** $(\alpha, \beta, \gamma) = (1, 0.75, 0.25)$.
- **Chỉ có phản hồi dương:** đặt $\gamma = 0$ khi người dùng chỉ đánh dấu các mục liên quan.

> [!note] Bổ sung — Cắt ngưỡng thành phần âm và lý do $\beta > \gamma$
> Hai lưu ý thực hành từ Manning, Raghavan & Schütze (Chương 9, §9.1.1):
> 1. **Cắt ngưỡng thành phần âm (Clipping):** Trong các không gian vector yêu cầu trọng số không âm (như TF-IDF), bất kỳ thành phần nào của $\vec{q}_m$ bị âm sau phép trừ $\frac{\gamma}{|D_n|}\sum \vec{d}_j$ thường được gán về $0$: $q_{m,i} \leftarrow \max(0, q_{m,i})$. Trong không gian tích vô hướng tổng quát hoặc không gian embedding nơ-ron, thành phần âm có dấu vẫn có thể được giữ nguyên.
> 2. **Vì sao $\beta = 0.75 > \gamma = 0.25$:** Các tài liệu liên quan thường tập trung quanh một chủ đề nhất quán, trong khi các tài liệu không liên quan phân tán khắp nhiều chủ đề rời rạc; do đó phản hồi dương mang nhiều thông tin hữu ích hơn phản hồi âm.

### 2.4 Phương pháp Ide Regular và Ide "Dec Hi"

Hai biến thể kinh điển của Ide (1971) thay đổi cách xử lý số lượng phản hồi và mẫu âm (S14–S15):

1. **Phương pháp Ide Regular (S14):** Xuất phát từ lập luận rằng *càng nhiều phản hồi thì mức độ tái cấu trúc truy vấn càng phải mạnh hơn*, Ide Regular **không chuẩn hóa** theo $|D_r|$ hay $|D_n|$ (S14):

$$\vec{q}_m = \alpha \vec{q} + \beta \sum_{\forall \vec{d}_j \in D_r} \vec{d}_j - \gamma \sum_{\forall \vec{d}_j \in D_n} \vec{d}_j$$

trong đó $\alpha, \beta, \gamma$ tiếp tục là các trọng số điều chỉnh được cho truy vấn ban đầu, tài liệu liên quan và tài liệu không liên quan (S14).

2. **Phương pháp Ide "Dec Hi" (S15):** ("Decrease High") Thay vì trừ toàn bộ tập tài liệu không liên quan được đánh dấu, Ide "Dec Hi" thiên về việc loại bỏ **duy nhất tài liệu không liên quan xếp hạng cao nhất** — tức chỉ dùng một ảnh/tài liệu không liên quan được hệ thống IR xếp hạng cao nhất làm phản hồi âm ($|D_n| = 1$) (S15):

$$\vec{q}_m = \alpha \vec{q} + \beta \sum_{\forall \vec{d}_j \in D_r} \vec{d}_j - \gamma \max_{\text{non-relevant}}(\vec{d}_j)$$

trong đó $\alpha, \beta, \gamma$ là các trọng số cho truy vấn ban đầu, tài liệu liên quan và tài liệu không liên quan (S15). Ở đây $\max_{\text{non-relevant}}(\vec{d}_j)$ ký hiệu tài liệu không liên quan có thứ hạng/độ tương tự ban đầu cao nhất, chứ không phải phép lấy cực đại theo từng tọa độ vector.

> [!example] Bổ sung — Ví dụ tính toán so sánh Optimal, Rocchio, Ide Regular và Ide "Dec Hi"
> Giả sử một bộ dữ liệu nhỏ gồm 6 tài liệu đã chuẩn hóa $L_2$ trên tập từ vựng `["mountain", "meadow", "green", "blue_sky", "plane", "sunset"]`, trong đó tập liên quan thực tế là $C_r = \{D_1, D_3, D_4\}$ và không liên quan là $C_{nr} = \{D_2, D_5, D_6\}$:
>
> - $D_1 = \text{norm}([0.8, 0.4, 0.5, 0.6, 0, 0])$ (thung lũng núi),
> - $D_2 = \text{norm}([0, 0, 0, 0.9, 0.8, 0])$ (máy bay trên nền trời xanh),
> - $D_3 = \text{norm}([0.4, 0.8, 0.7, 0.1, 0, 0])$ (đồng cỏ núi xanh),
> - $D_4 = \text{norm}([0.6, 0.6, 0.6, 0, 0, 0])$ (đồng cỏ cao nguyên),
> - $D_5 = \text{norm}([0.1, 0, 0, 0.2, 0, 0.9])$ (hoàng hôn),
> - $D_6 = \text{norm}([0, 0, 0, 0.3, 0.6, 0.7])$ (máy bay lúc hoàng hôn).
>
> Xuất phát từ $\vec{q}_0 = \text{norm}([0.5, 0, 0, 0.8, 0, 0])$, bảng xếp hạng cosine ban đầu là:
> $$D_1\ (0.786) \succ D_2\ (0.634) \succ D_4\ (0.306) \succ D_6\ (0.262) \succ D_3\ (0.260) \succ D_5\ (0.240).$$
> Lưu ý $D_2$ (`plane` + `blue_sky`) đứng hạng #2 cao hơn cả $D_4$ và $D_3$, còn $D_6$ đứng hạng #4 trên $D_3$. Nếu người dùng duyệt top-4 và đánh dấu $D_r = \{D_1, D_4\}$, $D_n = \{D_2, D_6\}$ với $(\alpha, \beta, \gamma) = (1, 0.75, 0.25)$:
>
> | Phương pháp | Hành vi công thức trên $D_r, D_n$ | Top-3 sau xếp hạng lại | Điểm của $D_2$ (sai dương tính đầu) |
> | --- | --- | --- | --- |
> | **Optimal** (oracle $C_r$) | $\mu(C_r) - \mu(C_{nr})$ | $D_4, D_3, D_1$ | $-0.386$ |
> | **Standard Rocchio** | Lấy trung bình $D_r$ ($\div 2$) và $D_n$ ($\div 2$) | $D_1, D_4, D_3$ | $0.393$ |
> | **Ide Regular** | Cộng tổng $D_r$ và $D_n$ (không chia $|D|$) | $D_1, D_4, D_3$ | $0.246$ |
> | **Ide "Dec Hi"** | Cộng tổng $D_r$, chỉ trừ $D_2$ | $D_1, D_4, D_3$ | $0.322$ |
>
> Cả ba phương pháp thực tế đều kéo $D_3$ vào top-3 và đẩy $D_2$ xuống dưới toàn bộ các tài liệu liên quan. Mục 6 kiểm chứng toàn bộ các con số này bằng Python.

> [!question]- Tự kiểm tra — Rocchio
> Truy vấn $\vec q = (1, 0, 0)$; tài liệu liên quan $(0, 1, 0)$ và $(0, 1, 1)$; một tài liệu không liên quan $(1, 0, 1)$. Với $\alpha = 1$, $\beta = 0.75$, $\gamma = 0.25$, Rocchio cho $\vec q' = \vec q + 0.75 \cdot (0, 1, 0.5) - 0.25 \cdot (1, 0, 1) = (0.75, 0.75, 0.125)$ (S13). **Ide Regular** khác gì? *Không chia cho số tài liệu liên quan / không liên quan: dùng trực tiếp các tổng (S14).* Còn **Ide "Dec Hi"**? *Chỉ trừ đúng một tài liệu không liên quan có thứ hạng cao nhất (S15).* Vì sao không dùng trực tiếp truy vấn tối ưu? *Nó cần toàn bộ tập tài liệu liên quan, điều không biết được lúc tìm kiếm (S12).*

## 3. Hạn chế thực tế và phản hồi liên quan giả/mù (Pseudo/Blind Relevance Feedback)

### 3.1 Vì sao phản hồi tường minh ít được sử dụng rộng rãi

Dù có cơ sở toán học chặt chẽ, phản hồi liên quan tường minh không phổ biến trên các công cụ tìm kiếm Web vì ba lý do chính (S16):

1. **Người dùng ngại phản hồi:** người dùng thường không sẵn lòng bỏ thêm thao tác đánh dấu kết quả nào liên quan hay không liên quan (S16).
2. **Chi phí tính toán và độ trễ cao:** tái cấu trúc truy vấn tạo ra **các truy vấn mở rộng rất dài** với nhiều thành phần khác $0$, đòi hỏi tính toán nhiều hơn khi truy xuất, trong khi các công cụ tìm kiếm phải xử lý lượng truy vấn khổng lồ với ngân sách thời gian rất eo hẹp cho mỗi truy vấn (S16).
3. **Khó giải thích kết quả:** việc biến đổi phức tạp các trọng số vector khiến người dùng và kỹ sư khó hiểu vì sao một ảnh hoặc tài liệu cụ thể lại được truy xuất (S16).

### 3.2 Phản hồi liên quan giả/mù và hiện tượng trôi truy vấn (Query Drift)

**Phản hồi liên quan giả (Pseudo-Relevance Feedback — PRF)** — còn gọi là **phản hồi mù (blind feedback)** — sử dụng các phương pháp tái cấu trúc truy vấn **mà không cần đầu vào tường minh từ người dùng** (S17–S18):

- Hệ thống **giả định $m$ ảnh/tài liệu đứng đầu là liên quan** ($D_r = \text{top } m$, không có tập âm $D_n$) và dùng chúng để tái cấu trúc truy vấn (S17).
- Cách này cho phép **mở rộng truy vấn** tự động bằng các từ khóa tương quan với những từ khóa trong truy vấn ban đầu (S17).

Slide 18 trình bày **Kiến trúc Pseudo/Blind Feedback**: giống hệt Kiến trúc Phản hồi liên quan (S4), ngoại trừ tín hiệu phản hồi thủ công từ người dùng được thay bằng khối **Pseudo Feedback** tự động gán nhãn dương ($\Uparrow$) cho các kết quả đầu `1. Doc1`, `2. Doc2`, `3. Doc3`, … để đưa vào **Query Reformulation** (S18).

```mermaid
flowchart LR
  U["User"] -->|"Query String"| IR["IR System"]
  C["Document Corpus"] --> IR
  IR -->|"Ranked Documents (1. Doc1, 2. Doc2, 3. Doc3)"| QR["Query Reformulation"]
  PF["Pseudo Feedback (Top-m assumed relevant)"] -->|"Auto positive labels"| QR
  U -->|"Original Query String"| QR
  QR -->|"Revised Query"| IR
  IR -->|"ReRanked Documents (1. Doc2, 2. Doc4, 3. Doc5)"| OUT["Updated Result List"]
```

Kết quả thực nghiệm và lưu ý (S19):

- PRF được ghi nhận giúp **cải thiện hiệu năng trên bài toán truy xuất ad-hoc tại cuộc thi TREC** (S19).
- Phương pháp hoạt động tốt hơn nữa nếu các tài liệu đầu bảng bắt buộc phải thỏa mãn thêm **các ràng buộc Boolean bổ sung** trước khi được dùng làm phản hồi (S19).
- **Nguy cơ trôi truy vấn (Query drift):** nếu top-$m$ tài liệu ban đầu bị lệch về một nhánh phụ hẹp hoặc chứa kết quả sai dương tính, PRF sẽ khuếch đại độ lệch đó. Chẳng hạn, nếu truy vấn nói về **`copper mines`** (mỏ đồng) và vài tài liệu đầu bảng đều nói về các mỏ ở **Chile**, thì truy vấn mở rộng có thể bị **trôi (drift)** theo hướng các tài liệu về **Chile** thay vì khai thác đồng nói chung (S19).

> [!question]- Tự kiểm tra — phản hồi liên quan giả
> Phản hồi liên quan giả (mù) hoạt động thế nào, và trôi truy vấn (query drift) là gì? *Hệ thống giả định $m$ kết quả đầu là liên quan và mở rộng truy vấn từ chúng, không hỏi người dùng; nếu các kết quả đó lạc đề (ví dụ "mines in Chile" cho "copper mines"), truy vấn mở rộng trôi khỏi nhu cầu thật (S17–S19).* Nêu hai lý do phản hồi tường minh hiếm gặp trong tìm kiếm web. *Người dùng không muốn làm; truy vấn mở rộng dài hơn và chậm hơn; kết quả sau khi viết lại khó giải thích (S16).*

## 4. Truy xuất ảnh với phản hồi ngôn ngữ tự nhiên

### 4.1 Từ nhấp chuột nhị phân đến phản hồi văn bản và truy xuất ảnh thời trang

Phản hồi liên quan cổ điển chỉ cho phép người dùng đánh dấu nhị phân ("liên quan" / "không liên quan") lên từng mục. Truy xuất ảnh tương tác hiện đại — thường gọi là **Truy xuất ảnh tổ hợp (Composed Image Retrieval — CIR)** — cho phép **phản hồi bằng ngôn ngữ tự nhiên** đi kèm một ảnh tham chiếu (S20):

- **Ví dụ minh họa (S20):** Người dùng cung cấp một ảnh tháp Eiffel ban ngày có nhiều người trên bãi cỏ cùng phản hồi văn bản *"No people and switch to night-time"*, và cơ sở dữ liệu trả về các ảnh tháp Eiffel ban đêm không có người (S20).

Hướng nghiên cứu này đặc biệt phát triển trong bài toán **Truy xuất ảnh thời trang với phản hồi văn bản (Fashion Image Retrieval with Text Feedback)**, nơi người dùng muốn giữ lại một phần trang phục nhưng thay đổi một số thuộc tính cụ thể (S21):

- **Chỉnh sửa nội dung (content) so với phong cách (style) (CoSMo, Lee et al., CVPR 2021) (S21):**
  - *(a) Content modification:* ảnh áo thun đen + *"Similar t-shirt but has a different print."* $\to$ các áo thun đen có hình in khác.
  - *(b) Style modification:* ảnh áo sơ mi đỏ + *"Similar t-shirt but blue instead of red."* $\to$ các áo sơ mi màu xanh dương (trơn hoặc kẻ sọc).
- **Chỉnh sửa đơn giản (simple) so với tổ hợp nhiều yêu cầu (compound) (FashionVLP, Sonam et al., CVPR 2022) (S21):**
  - *(a) Simple modification:* áo thun đen in họa tiết + *"I want a lighter graphic design"* $\to$ áo thun có họa tiết nhẹ/nhạt hơn.
  - *(b) Compound modification:* váy ngắn kẻ xám + *"I want orange and less revealing"* $\to$ váy màu cam dáng dài/kín đáo hơn.

Vì sao không thể chỉ cộng trực tiếp embedding ảnh và văn bản từ CLIP tiền huấn luyện? Slide 22 chỉ ra rằng **đặc trưng CLIP tiền huấn luyện đơn thuần có thể không hoạt động ở đây**, do đó cần **huấn luyện các bộ mã hóa thị giác–ngôn ngữ mới** hoặc các mô-đun tổ hợp chuyên biệt (S22). Ví dụ, biến đổi một chiếc váy đen theo yêu cầu *"I want a similar one but change black to pink"* hay *"I want it to has a light floral pattern"* đòi hỏi hệ thống hiểu được **phép chỉnh sửa tương đối** neo trên ảnh tham chiếu, chứ không phải khớp một chú thích tĩnh (S22).

> [!note] Bổ sung — Vì sao CLIP nguyên bản gặp khó với văn bản chỉnh sửa tương đối
> Contrastive Language–Image Pre-training (CLIP) được huấn luyện để căn chỉnh toàn bộ một ảnh với một mô tả tĩnh về những gì *đang có* trong ảnh đó. Trong truy xuất ảnh tổ hợp, văn bản không mô tả ảnh đích từ đầu mà chỉ định một **phần chênh lệch (delta)** (thứ cần thay đổi và thứ cần giữ nguyên, như *"change black to pink"* hay *"no people"*). Cộng trung bình ngây thơ vector CLIP của ảnh và văn bản thường truy xuất ra các ảnh vẫn khớp từ `"black"` hoặc `"people"` thay vì loại bỏ hay thay thế chúng. Bốn kiến trúc ở các mục 4.2–4.5 giải quyết vấn đề này bằng các tầng tổ hợp đa phương thức được huấn luyện riêng.

### 4.2 Bộ tổ hợp dựa trên CLIP và học tương phản

**Alberto et al. (MM Asia 2021)** (*"Conditioned Image Retrieval for Fashion using Contrastive Learning and CLIP-based Features"*, thường gọi là CLIP4Cir) tận dụng các bộ mã hóa CLIP bằng cách chèn một mạng **Combiner** có thể học được (S23):

1. **CLIP Image Encoder** trích xuất `Image Features` từ **Reference Image** (S23).
2. **CLIP Text Encoder** trích xuất `Text Features` từ **Text** mô tả chỉnh sửa (ví dụ *"is red and yellow with polka dots"*, *"has red bottom and business top with a tan jacket with arms"*) (S23).
3. Mạng **Combiner** học cách hợp nhất `Image Features` và `Text Features` thành `Combined Features` (S23).
4. **CLIP Image Encoder** trích xuất `Target Image Features` từ **Target Image** thực tế (S23).
5. **Contrastive Loss** kéo `Combined Features` lại gần `Target Image Features` tương ứng (và đẩy xa các ảnh đích sai trong batch), truyền cập nhật trọng số ngược lại cho **Combiner** (S23).

### 4.3 Học tổ hợp bằng cơ chế chú ý cộng (Additive Attention)

**Tian et al. (WACV 2023)** (*"Fashion Image Retrieval with Text Feedback by Additive Attention Compositional Learning"*) tổ hợp các token đặc trưng không gian của ảnh và token văn bản bằng một khối chú ý gọn nhẹ (S24):

- Ảnh truy vấn $x$ được mã hóa thành chuỗi đặc trưng $\phi_x$, phản hồi văn bản (ví dụ *"Dress is less revealing without side split and it has a wider skirt"*) thành $\phi_t$, và ảnh đích $y$ thành $\phi_y$ (S24).
- **Additive Attention Composition Module** biến đổi $(\phi_x, \phi_t)$ thành biểu diễn tổ hợp $o_{xt}$ để so khớp với $\phi_y$ trong khối **Pool & Loss** (S24).
- Bên trong mô-đun này là một khối kiểu Transformer (`Additive Self-Attention` $\to$ `Linear` $\to$ `Add&Norm` $\to$ `Feed Forward` $\to$ `Add&Norm`) (S24).
- Thay cho cơ chế tự chú ý nhân cặp có độ phức tạp bậc hai, **Additive Self-Attention** chiếu các token $\phi$ qua $F_h$ thành $h$, tính trọng số chú ý $\alpha_1, \dots, \alpha_N$ để tổng hợp thành một vector ngữ cảnh toàn cục $c$, nhân từng phần tử ($\odot$) với đặc trưng giá trị $v$, rồi chiếu qua $F_o$ để thu được $o$ (S24).

### 4.4 Điều biến Nội dung–Phong cách (CoSMo)

**Lee et al. (CVPR 2021)** (*"CoSMo: Content-Style Modulation for Image Retrieval with Text Feedback"*) tách bạch tường minh **nội dung (content)** (bố cục/hình dáng/cấu trúc) khỏi **phong cách (style)** (thống kê màu sắc/kết cấu) bên trong **Compositor** $f_{\text{comp}}$ (S25):

1. Ảnh tham chiếu $I^r$ đi qua Image Encoder $f_{\text{img}}$ cho bản đồ đặc trưng $\mathbf{x}^r$, còn văn bản phản hồi $T$ đi qua Text Encoder $f_{\text{text}}$ cho embedding $\mathbf{t}$ (S25).
2. **Instance Normalization** tách $\mathbf{x}^r$ thành các thống kê phong cách theo kênh $(\mu_{\mathbf{x}^r}, \sigma_{\mathbf{x}^r})$ và đặc trưng nội dung chuẩn hóa $\mathbf{z}^r$ (S25).
3. **Content Modulator** điều chỉnh nội dung không gian $\mathbf{z}^r$ có điều kiện theo văn bản $\mathbf{t}$ để tạo $\mathbf{o}^r$ (S25).
4. **Style Modulator** kết hợp thống kê phong cách gốc $(\mu_{\mathbf{x}^r}, \sigma_{\mathbf{x}^r})$ với văn bản $\mathbf{t}$ để tái điều biến phong cách cho $\mathbf{o}^r$, tạo thành $\mathbf{x}^c$ (S25).
5. **Projector** $f_{\text{proj}}$ ánh xạ $\mathbf{x}^c$ thành vector biểu diễn truy xuất $\mathbf{v}^r$ (S25).

### 4.5 Vision-Language Transformer cho thời trang (FashionVLP)

**Sonam et al. (CVPR 2022)** (*"FashionVLP: Vision Language Transformer for Fashion Retrieval with Feedback"*) đưa biểu diễn ảnh đa mức độ chi tiết vào một Transformer đa phương thức (VinVL) (S26):

- **Nhánh tham chiếu (bên trái):**
  - Phản hồi văn bản (*"is longer in length and lighter in color"*) được tách token bởi **Word Tokenizer (BERT)** có sẵn thành `[CLS] Word Tokens [SEP]` (S26).
  - Bộ phát hiện vật thể có sẵn **Object Detector (`X152-C4`)** trích xuất **Object Tags** và đặc trưng vùng quan tâm $f_{\text{RoI}}$ từ ảnh tham chiếu (S26).
  - Bộ trích xuất đặc trưng **ResNet** được tinh chỉnh (dùng chung trọng số giữa hai nhánh Reference và Target) trích xuất các đặc trưng không gian đa hạt: toàn ảnh ($f^{\text{spat}}_{\text{whole}}$), vùng cắt trang phục ($f^{\text{spat}}_{\text{crop}}$) và các điểm mốc thời trang ($f^{\text{spat}}_{\text{lmk}}$) (S26).
  - Chuỗi `[CLS] Word Tokens [SEP] Object Tags [SEP] Image Representations` được đưa qua **Multilayer Vision-Language Multi-modal Transformer (VinVL)** để tạo embedding tham chiếu $f_{\text{ref}}$ (S26).
- **Nhánh đích (bên phải):**
  - Ảnh đích đi qua cùng ResNet dùng chung để tạo $f^{\text{spat}}_{\text{whole}}, f^{\text{spat}}_{\text{crop}}, f^{\text{spat}}_{\text{lmk}}$ (S26).
  - Các tầng huấn luyện từ đầu (khởi tạo ngẫu nhiên) gồm **Positional Attention** tạo $f^{\text{glob}}_{\text{whole}}, f^{\text{glob}}_{\text{crop}}$, **Landmark Attention** tạo $f^{\text{glob}}_{\text{lmk}}$, và **Contextual Attention** + **Projection** hợp nhất thành $f_{\text{fused}} \to f_{\text{tar}}$ (S26).
- Các ảnh ứng viên được xếp hạng theo **Cosine Similarity** giữa $f_{\text{ref}}$ và $f_{\text{tar}}$ (S26).

> [!question]- Tự kiểm tra — phản hồi bằng văn bản cho ảnh
> Vì sao chỉ CLIP huấn luyện sẵn là chưa đủ cho "chiếc váy này, nhưng tay dài"? *CLIP khớp một ảnh với một mô tả, còn phản hồi mô tả một **thay đổi** so với ảnh tham chiếu; hệ thống phải học cách kết hợp ảnh tham chiếu với văn bản sửa đổi (S22–S26).*

## 5. Truy xuất ảnh tương tác dựa trên hội thoại nhiều lượt

### 5.1 Luồng tinh chỉnh qua nhiều lượt hội thoại

Thường một lượt phản hồi văn bản là chưa đủ để tìm chính xác món đồ mong muốn. **Truy xuất ảnh tương tác nhiều lượt (Multi-turn interactive image retrieval)** mở rộng tìm kiếm tổ hợp thành một chuỗi hội thoại mà mỗi lượt tinh chỉnh dựa trên ảnh ứng viên của lượt trước (S27):

- **Lượt 1:** `Reference image 1` (áo hai dây đen) + *"is not strappy and has sleeves"* $\to$ `Reference image 2` (áo tay lỡ họa tiết hoa) (S27).
- **Lượt 2:** `Reference image 2` + *"darker pattern design shirt and is less bright in color"* $\to$ `Reference image 3` (áo họa tiết tối màu hơn) (S27).
- **Lượt 3:** `Reference image 3` + *"has shorter sleeves and is lighter and a blue and white short sleeved striped shirt"* $\to$ `Reference image 4` (áo kẻ sọc xanh trắng tay ngắn) (S27).
- **Lượt 4:** `Reference image 4` + *"is a larger size and slightly larger in size"* $\to$ **Target image** (S27).

### 5.2 Truy xuất ảnh tương tác dựa trên hội thoại (NeurIPS 2018)

**Xiaoxiao et al. (NeurIPS 2018)** (*"Dialog-based Interactive Image Retrieval"*, Guo et al., 2018) mô hình hóa tìm kiếm nhiều lượt như một tác tử (**Dialog Manager**) liên tục tích hợp phản hồi ngôn ngữ tự nhiên của người dùng để tinh chỉnh kết quả (S28). Slide 28 so sánh ba kiểu phản hồi trên các mẫu giày ứng viên: **Relevance Feedback** nhị phân (Negative/Positive), **Relative Attribute** (*"More open"*, *"Less ornamental"*), và **Dialog Feedback** giàu ngữ nghĩa (*"Unlike the provided image, the one I want has an open back design with suede texture"*) (S28).

**Dialog Manager** gồm ba thành phần (S28):

1. **Response Encoder:** Mã hóa ảnh ứng viên hiện tại $a_t$ (`Image CNN` $\to$ `MLP`) và phản hồi văn bản của người dùng $o_t$ (`Text Encoder`), ghép nối (`Concatenation`) và qua tầng `Linear` để tạo biểu diễn phản hồi $x_t$ (S28).
2. **State Tracker:** Mạng hồi quy **GRU** cập nhật trạng thái ẩn của hội thoại từ $x_t$, đi qua `MLP` để xuất biểu diễn lịch sử $s_t$ tóm tắt toàn bộ các lượt đã qua (S28).
3. **Candidate Generator:** Mọi ảnh trong **Retrieval Database** được mã hóa qua `Image CNN` $\to$ `MLP` (`Image Rep.`). Dùng `K-NNs` quanh vector lịch sử $s_t$, bộ sinh chọn ứng viên tiếp theo $a_{t+1}$ bằng **Stochastic Sampling** khi huấn luyện (học tăng cường) và **Greedy Sampling** khi kiểm thử (S28).

### 5.3 Truy xuất ảnh thời trang hội thoại đa lượt (SIGIR 2021)

**Yuan et al. (SIGIR 2021)** (*"Conversational Fashion Image Retrieval via Multiturn Natural Language Feedback"*) theo dõi tường minh lịch sử từng lượt $\text{Turn}_1, \text{Turn}_2, \dots, \text{Turn}_n$ — mỗi lượt gồm `Reference image_i` (qua `Image Transformation` $\to$ `Image Encoder`) và `Feedback text_i` (qua `Embedding` $\to$ `Text Encoder`) — và chấm điểm mỗi `Candidate image` (với đặc trưng ảnh và các `Attributes` như *Floral, Blue, Short sleeves* được mã hóa bởi Bi-LSTM **Attribute Encoder**) bằng ba mô-đun song song (S29):

1. **Comparative Analysis Module:** So sánh đặc trưng ảnh ứng viên với ảnh tham chiếu ở từng lượt qua `Fusion` $\to$ `Diff` $\to$ `FC` $\to$ `RNN` $\to$ `Pooling` (S29).
2. **Composite Representation Module:** Tổ hợp ảnh tham chiếu và văn bản phản hồi ở mỗi lượt qua `Composite` $\to$ `RNN` $\to$ `Pooling` (S29).
3. **Fashion Attribute Module:** Mã hóa chuỗi văn bản phản hồi bằng các tầng `RNN` và áp dụng **Mutual Attention** với biểu diễn thuộc tính Bi-LSTM của ảnh ứng viên (S29).

Đầu ra của ba mô-đun được kết hợp bằng **Weighted Sum** để cho ra **final matching score** cho từng ảnh ứng viên (S29).

## 6. Bổ sung — Cài đặt Python cho phản hồi liên quan và xếp hạng lại

Đoạn mã Python thuần thư viện chuẩn dưới đây cài đặt **Optimal Query** (S12), **Standard Rocchio** (S13, cả hai trường hợp không cắt ngưỡng và cắt ngưỡng không âm), **Ide Regular** (S14), **Ide "Dec Hi"** (S15) và **Pseudo-Relevance Feedback** (S17–S19) trên bộ 6 tài liệu ở Mục 2.4, qua đó kiểm chứng toàn bộ danh sách xếp hạng lại và điểm số.

```python
import math

TERMS = ["mountain", "meadow", "green", "blue_sky", "plane", "sunset"]


def l2_norm(vec):
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else list(vec)


def cosine(a, b):
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return sum(x * y for x, y in zip(a, b)) / (na * nb) if na > 0 and nb > 0 else 0.0


def add_vecs(a, b):
    return [x + y for x, y in zip(a, b)]


def scale_vec(s, v):
    return [s * x for x in v]


def sum_vecs(vecs):
    acc = [0.0] * len(TERMS)
    for v in vecs:
        acc = add_vecs(acc, v)
    return acc


def rank_docs(q, docs):
    return sorted(docs.keys(), key=lambda d: (-cosine(q, docs[d]), d))


raw_docs = {
    "D1": [0.8, 0.4, 0.5, 0.6, 0.0, 0.0],  # relevant: mountain + sky
    "D2": [0.0, 0.0, 0.0, 0.9, 0.8, 0.0],  # non-relevant: plane in blue sky
    "D3": [0.4, 0.8, 0.7, 0.1, 0.0, 0.0],  # relevant: green meadow
    "D4": [0.6, 0.6, 0.6, 0.0, 0.0, 0.0],  # relevant: highland pasture
    "D5": [0.1, 0.0, 0.0, 0.2, 0.0, 0.9],  # non-relevant: sunset
    "D6": [0.0, 0.0, 0.0, 0.3, 0.6, 0.7],  # non-relevant: plane at sunset
}
docs = {k: l2_norm(v) for k, v in raw_docs.items()}
rel_oracle = {"D1", "D3", "D4"}
q0 = l2_norm([0.5, 0.0, 0.0, 0.8, 0.0, 0.0])

initial = rank_docs(q0, docs)
print("Initial:", " ".join(f"{d}:{cosine(q0, docs[d]):.3f}" for d in initial))

# User inspects top-4 results and marks relevant (Dr) vs non-relevant (Dn)
top4 = initial[:4]
dr = [docs[d] for d in top4 if d in rel_oracle]
dn = [docs[d] for d in top4 if d not in rel_oracle]  # ordered by initial rank

# 1) Optimal query (oracle Cr vs Cnr, S12)
cr = [docs[d] for d in docs if d in rel_oracle]
cnr = [docs[d] for d in docs if d not in rel_oracle]
q_opt = add_vecs(scale_vec(1.0 / len(cr), sum_vecs(cr)), scale_vec(-1.0 / len(cnr), sum_vecs(cnr)))

# 2) Standard Rocchio (S13) with recommended parameters (1, 0.75, 0.25)
alpha, beta, gamma = 1.0, 0.75, 0.25
q_rocchio = add_vecs(
    scale_vec(alpha, q0),
    add_vecs(scale_vec(beta / len(dr), sum_vecs(dr)), scale_vec(-gamma / len(dn), sum_vecs(dn))),
)
q_rocchio_clipped = [max(0.0, x) for x in q_rocchio]

# 3) Ide Regular (S14): unnormalized sums
q_ide_reg = add_vecs(
    scale_vec(alpha, q0),
    add_vecs(scale_vec(beta, sum_vecs(dr)), scale_vec(-gamma, sum_vecs(dn))),
)

# 4) Ide "Dec Hi" (S15): subtract only highest-ranked non-relevant doc (dn[0] = D2)
q_ide_dechi = add_vecs(
    scale_vec(alpha, q0),
    add_vecs(scale_vec(beta, sum_vecs(dr)), scale_vec(-gamma, dn[0])),
)

# 5) Pseudo-Relevance Feedback (m=2, S17): top-2 assumed relevant (shows drift toward D2)
q_prf2 = add_vecs(scale_vec(alpha, q0), scale_vec(beta / 2.0, sum_vecs([docs[d] for d in initial[:2]])))

for label, qv in [
    ("Optimal", q_opt),
    ("Rocchio", q_rocchio),
    ("RocchioClip", q_rocchio_clipped),
    ("IdeRegular", q_ide_reg),
    ("IdeDecHi", q_ide_dechi),
    ("PRF_m2", q_prf2),
]:
    ranked = rank_docs(qv, docs)
    print(f"{label:11s}:", " ".join(f"{d}:{cosine(qv, docs[d]):.3f}" for d in ranked))
# Initial: D1:0.786 D2:0.634 D4:0.306 D6:0.262 D3:0.260 D5:0.240
# Optimal    : D4:0.774 D3:0.735 D1:0.535 D2:-0.386 D5:-0.462 D6:-0.632
# Rocchio    : D1:0.966 D4:0.682 D3:0.620 D2:0.393 D5:0.148 D6:0.080
# RocchioClip: D1:0.974 D4:0.688 D3:0.625 D2:0.470 D5:0.210 D6:0.194
# IdeRegular : D1:0.981 D4:0.813 D3:0.747 D2:0.246 D5:0.093 D6:-0.015
# IdeDecHi   : D1:0.994 D4:0.809 D3:0.746 D2:0.322 D5:0.185 D6:0.106
# PRF_m2     : D1:0.832 D2:0.735 D4:0.393 D3:0.368 D6:0.359 D5:0.235
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Vẽ vòng lặp phản hồi liên quan** và giải thích vì sao nó giúp ích (S3–S9).
> - **Đánh lại trọng số term và mở rộng truy vấn** (S10–S11).
> - **Viết và áp dụng các công thức**: truy vấn tối ưu, Rocchio chuẩn (với $\alpha = 1$, $\beta = 0.75$, $\gamma = 0.25$), Ide Regular, Ide "Dec Hi"; tính một vectơ truy vấn mới (S12–S15).
> - **Vì sao phản hồi tường minh hiếm gặp**; **phản hồi liên quan giả** và **trôi truy vấn** kèm ví dụ (S16–S19).
> - **Truy xuất ảnh với phản hồi văn bản**: vì sao chỉ CLIP là chưa đủ; ý tưởng bộ kết hợp được học (S20–S26).
> - **Một lượt và nhiều lượt** trong truy xuất tương tác; vì sao hệ thống hội thoại phải giữ trạng thái (S27–S29).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Optimal Query không giống Standard Rocchio.** Optimal Query $\vec{q}_{\text{opt}}$ giả định biết trước *toàn bộ* tập liên quan $C_r$ trong kho dữ liệu, điều bất khả thi tại thời điểm tìm kiếm (S12). Standard Rocchio chỉ xấp xỉ nó bằng các tập phản hồi $D_r$ và $D_n$ do người dùng đánh dấu, neo vào truy vấn ban đầu $\vec{q}$ (S13).
- **Standard Rocchio khác Ide Regular ở phép chuẩn hóa.** Rocchio chia cho $|D_r|$ và $|D_n|$ (lấy tâm cụm để độ lớn phản hồi không phình to theo số lượng mẫu), còn Ide Regular cộng trực tiếp không chia để lượng phản hồi càng nhiều thì mức độ dịch chuyển truy vấn càng lớn (S13–S14).
- **Ý nghĩa của $\max_{\text{non-relevant}}(\vec{d}_j)$ trong Ide "Dec Hi".** Biểu thức này *không* lấy giá trị lớn nhất theo từng chiều tọa độ của các vector; nó chọn duy nhất một tài liệu không liên quan được đánh dấu có thứ hạng/độ tương tự ban đầu cao nhất từ hệ thống IR ($|D_n| = 1$) (S15).
- **Pseudo-Relevance Feedback (PRF) không phải lúc nào cũng có lợi.** Giả định top-$m$ kết quả đầu là liên quan giúp cải thiện điểm trung bình trên các bộ chuẩn ad-hoc TREC khi độ chính xác ban đầu khá tốt, nhưng nếu kết quả sai dương tính lọt vào top $m$ (như `mines in Chile` cho truy vấn `copper mines`), PRF sẽ gây ra **query drift** (S17–S19).
- **CLIP tiền huấn luyện đơn thuần không đủ cho truy xuất ảnh bằng phản hồi văn bản.** CLIP chuẩn căn chỉnh toàn bộ ảnh với mô tả tĩnh, trong khi phản hồi văn bản mô tả một *thay đổi tương đối* so với ảnh tham chiếu; do đó cần huấn luyện các bộ tổ hợp hoặc kiến trúc thị giác–ngôn ngữ chuyên dụng (S22–S26).
- **Truy xuất tổ hợp một lượt khác với truy xuất hội thoại nhiều lượt.** Truy xuất tổ hợp một lượt kết hợp một ảnh tham chiếu với một câu chỉ dẫn duy nhất (S20–S26), trong khi tác tử hội thoại nhiều lượt phải duy trì trạng thái lịch sử có nhớ (như qua GRU hoặc RNN theo từng lượt) xuyên suốt nhiều vòng ứng viên–phản hồi (S27–S29).

## Tóm tắt

- **Phản hồi liên quan (Relevance feedback)** biến tìm kiếm một lượt thành vòng lặp tương tác nhiều lượt, dùng phán đoán của người dùng để tái cấu trúc truy vấn nhằm thu hẹp khoảng cách giữa đặc trưng mức thấp và khái niệm mức cao (S3–S9).
- Tái cấu trúc truy vấn trong không gian vector thực hiện đồng thời **term reweighting** và **query expansion** qua tổ hợp tuyến tính của $\vec{q}$, $D_r$ và $D_n$: **Standard Rocchio** dùng tâm cụm với tham số khuyến nghị $(\alpha,\beta,\gamma)=(1,0.75,0.25)$, **Ide Regular** bỏ chuẩn hóa theo $|D_r|, |D_n|$, còn **Ide "Dec Hi"** chỉ trừ tài liệu không liên quan có thứ hạng cao nhất (S10–S15).
- Phản hồi tường minh hiếm gặp trên công cụ tìm kiếm Web do người dùng ngại thao tác, chi phí tính toán truy vấn dài và khó giải thích; **pseudo/blind feedback** tự động hóa bằng top-$m$ kết quả đầu nhưng đối mặt nguy cơ **query drift** (S16–S19).
- **Truy xuất ảnh với phản hồi văn bản** vượt khỏi nhấp chuột nhị phân nhờ học các bộ tổ hợp đa phương thức (**CLIP4Cir Combiner**, **Additive Attention**, điều biến nội dung–phong cách **CoSMo**, **FashionVLP**), trong khi **tìm kiếm tương tác nhiều lượt** bổ sung theo dõi trạng thái hồi quy và so sánh xuyên lượt (**Dialog Manager**, **Conversational Fashion Retrieval**) (S20–S29).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **relevance feedback** (phản hồi liên quan) | người dùng đánh dấu kết quả liên quan hay không, hệ thống cải thiện truy vấn |
| **term reweighting** (đánh lại trọng số term) | thay đổi trọng số các term sẵn có trong truy vấn |
| **query expansion** (mở rộng truy vấn) | thêm term mới vào truy vấn |
| **centroid** (trọng tâm) | trung bình của một tập vectơ |
| **Rocchio** | truy vấn mới = truy vấn cũ + β × trọng tâm liên quan − γ × trọng tâm không liên quan |
| **Ide Regular / Dec Hi** | Rocchio không lấy trung bình / chỉ trừ tài liệu không liên quan đứng đầu |
| **pseudo (blind) relevance feedback** (phản hồi liên quan giả) | giả định các kết quả đầu là liên quan, không hỏi người dùng |
| **query drift** (trôi truy vấn) | truy vấn mở rộng đi xa khỏi điều người dùng muốn |
| **composed image retrieval** (truy xuất ảnh kết hợp) | tìm bằng một ảnh tham chiếu cộng văn bản mô tả một thay đổi |
| **multi-turn retrieval** (truy xuất nhiều lượt) | tinh chỉnh tìm kiếm qua nhiều vòng phản hồi, có lưu lịch sử |

## Câu hỏi ôn tập

1. Trong **Kiến trúc phản hồi liên quan** (S4), ba đầu vào nào đi vào khối **Query Reformulation**, và điểm khác biệt cốt lõi so với **Pseudo/Blind Feedback** (S18) là gì?
2. Giải thích vì sao việc cộng vector tài liệu liên quan và trừ vector tài liệu không liên quan trong không gian vector lại thực hiện *đồng thời* cả **term reweighting** lẫn **query expansion** (S10–S11).
3. So sánh **Standard Rocchio**, **Ide Regular** và **Ide "Dec Hi"** về cách xử lý $|D_r|$ và $|D_n|$. Vì sao Standard Rocchio thường chọn $\beta > \gamma$ (ví dụ $\beta = 0.75, \gamma = 0.25$)?
4. Liệt kê ba lý do khiến phản hồi liên quan tường minh không được sử dụng rộng rãi trên các công cụ tìm kiếm Web (S16).
5. Hiện tượng **query drift** trong pseudo-relevance feedback là gì? Minh họa bằng ví dụ `copper mines` trong bài giảng và nêu một cách giảm thiểu được nhắc trên S19.
6. Vì sao đặc trưng CLIP tiền huấn luyện đơn thuần hoạt động kém ở bài toán truy xuất ảnh thời trang có phản hồi văn bản (S22), và **CoSMo** (S25) cùng **FashionVLP** (S26) giải quyết bài toán tổ hợp chỉnh sửa như thế nào?
7. Trong **Dialog-based Interactive Image Retrieval** (S28), vai trò của **Response Encoder**, **State Tracker** và **Candidate Generator** (khi huấn luyện so với khi kiểm thử) là gì?

> [!question]- Đáp án ngắn
> 1. **Query Reformulation** nhận vào **Query String** gốc, **Ranked Documents** và **Feedback** của người dùng (S4). Trong **Pseudo/Blind Feedback** (S18), phản hồi thủ công của người dùng được thay bằng nhãn dương tự động cho top-$m$ tài liệu xếp đầu (S17–S18).
> 2. Các chiều từ khóa có sẵn trong truy vấn được tăng hoặc giảm trọng số (**term reweighting**), còn các chiều vắng mặt trong truy vấn gốc nhưng xuất hiện ở tài liệu phản hồi được gán trọng số dương hoặc âm khác $0$ (**query expansion**) (S10–S11).
> 3. Standard Rocchio chuẩn hóa tổng theo $|D_r|$ và $|D_n|$ (lấy tâm cụm); Ide Regular bỏ phép chia chuẩn hóa để càng nhiều phản hồi thì truy vấn dịch chuyển càng mạnh; Ide "Dec Hi" đặt $|D_n| = 1$, chỉ dùng tài liệu không liên quan đứng hạng cao nhất (S13–S15). Chọn $\beta > \gamma$ vì tài liệu liên quan tụ cụm chặt chẽ và giàu thông tin hơn các tài liệu không liên quan vốn phân tán nhiều chủ đề.
> 4. (1) Người dùng ngại cung cấp phản hồi tường minh; (2) truy vấn mở rộng dài gây tốn kém tính toán trong ngưỡng độ trễ rất thấp; (3) trọng số vector biến đổi phức tạp làm giảm khả năng giải thích kết quả (S16).
> 5. Query drift xảy ra khi các mẫu sai dương tính hoặc một chủ đề hẹp chi phối top-$m$ tài liệu giả định liên quan — ví dụ `copper mines` trả về các bài đầu đều nói về mỏ ở Chile, kéo truy vấn mở rộng trôi về `Chile` (S19). Yêu cầu top tài liệu phải thỏa mãn thêm các ràng buộc Boolean giúp hạn chế drift (S19).
> 6. CLIP tiền huấn luyện căn chỉnh toàn ảnh với mô tả tĩnh chứ không mã hóa *phép chỉnh sửa tương đối* trên một ảnh tham chiếu (S22). **CoSMo** dùng Instance Normalization kết hợp Content Modulator và Style Modulator điều kiện theo văn bản (S25); **FashionVLP** hợp nhất token văn bản BERT, nhãn/vùng đối tượng từ bộ phát hiện và đặc trưng ResNet đa hạt qua Transformer đa phương thức VinVL (S26).
> 7. **Response Encoder** kết hợp ảnh ứng viên $a_t$ và văn bản phản hồi $o_t$ thành $x_t$; **State Tracker** (GRU + MLP) cập nhật trạng thái lịch sử hội thoại $s_t$; **Candidate Generator** truy vấn `K-NNs` trên biểu diễn ảnh trong kho dữ liệu, dùng **Stochastic Sampling** khi huấn luyện và **Greedy Sampling** khi kiểm thử (S28).

## Tài liệu tham khảo

- Slide bài giảng: `w8-Interactive Search (local teaching source)`, Information Retrieval Nhập môn Truy xuất Thông tin (slide 1–29; giảng viên TS. Lê Trung Nghĩa và TS. Nguyễn Vinh Tiệp; tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S13–S14: Query Operations; Interactive Search; tài liệu riêng tư).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, tái bản lần 2, 2022 (`https://szeliski.org/Book/`).
- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chương 9: "Relevance feedback and query expansion".
- Các bài báo nghiên cứu được trích dẫn trên slide (S21–S29):
  - Alberto et al., "Conditioned Image Retrieval for Fashion using Contrastive Learning and CLIP-based Features", MM Asia 2021 (S23).
  - Lee et al., "CoSMo: Content-Style Modulation for Image Retrieval with Text Feedback", CVPR 2021 (S21, S25).
  - Sonam et al., "FashionVLP: Vision Language Transformer for Fashion Retrieval with Feedback", CVPR 2022 (S21, S26).
  - Tian et al., "Fashion Image Retrieval with Text Feedback by Additive Attention Compositional Learning", WACV 2023 (S24).
  - Xiaoxiao et al. (Guo et al.), "Dialog-based Interactive Image Retrieval", NeurIPS 2018 (S28).
  - Yuan et al., "Conversational Fashion Image Retrieval via Multiturn Natural Language Feedback", SIGIR 2021 (S29).

Bài trước: [[vi/Library/information-retrieval/image-encoding|Bài 6]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
