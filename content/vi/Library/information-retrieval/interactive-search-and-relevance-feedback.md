---
title: Bài 7.2 — Tìm kiếm tương tác & Phản hồi liên quan cho truy xuất đa phương tiện (Interactive Search & Relevance Feedback for Multimedia Retrieval)
note_id: information-retrieval-interactive-search-and-relevance-feedback
lang: vi
type: article
order: 72
sources:
  - Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source) (slides 1–85)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 9 (Relevance Feedback & Query Expansion)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 9d278b9539db
tags:
  - information-retrieval
  - ir
  - interactive-search
  - relevance-feedback
  - multimedia-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source)` (slide 1–85; TS. Lê Trung Nghĩa, Khoa CNTT, ĐH KHTN, ĐHQG-HCM) **(S1)**. Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 10) là phần giải thích, lời giải mẫu và code Python được thêm vào để hỗ trợ việc học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh đề cương.** Buổi học S13–S14 ("Query Operations; Interactive Search", đề cương §5; bộ slide mở rộng năm 2026), tiếp nối [[vi/Library/information-retrieval/interactive-search|Bài 7.1]].
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Bộ slide dài này (85 slide) quay lại tìm kiếm tương tác sâu hơn nhiều so với [[vi/Library/information-retrieval/interactive-search|Bài 7.1]]. Ý tưởng trung tâm vẫn vậy: con người **nhận ra** một kết quả tốt dễ hơn nhiều so với **mô tả** nó, nên hệ thống nên học từ phản ứng của họ. Bài đi theo ý tưởng đó qua chín phần: các công thức kinh điển (Rocchio, Ide) trong không gian văn bản và không gian nhúng; các phương pháp truy xuất ảnh theo nội dung cũ hơn (dời truy vấn, đánh lại trọng số đặc trưng, học một bộ phân loại, tìm mục tiêu kiểu Bayes, học chủ động); phản hồi tự động và xếp hạng lại thị giác; làm một vòng phản hồi đủ nhanh; phản hồi phong phú hơn bằng thuộc tính, phác thảo và văn bản; tìm kiếm hội thoại và tác tử với mô hình ngôn ngữ lớn; tìm kiếm video và nhật ký đời sống; sinh dữ liệu và RAG; và cuối cùng là cách đánh giá hệ thống tương tác một cách trung thực. Khi ôn thi, hãy tập trung vào định nghĩa, công thức và các phép so sánh; nhiều hệ thống có tên riêng chỉ là ví dụ của từng họ.

Tìm kiếm một lần (single-shot search) xem truy xuất như một phép tra cứu tĩnh: người dùng viết một truy vấn, nhận một danh sách xếp hạng, rồi phải làm lại từ đầu nếu kết quả chưa đúng ý. Trong truy xuất đa phương tiện — nơi truy vấn vốn mơ hồ, cảm nhận thị giác mang tính chủ quan, và các đặc trưng hay embedding bậc thấp hiếm khi khớp trực tiếp với hình dung trong đầu người dùng — truy xuất hiệu quả hơn khi trở thành một **cuộc đối thoại nhiều lượt (multi-pass dialogue)** **(S3–S4)**. Bài giảng mở rộng năm 2026 này theo dõi toàn bộ tiến trình của **tìm kiếm tương tác và phản hồi liên quan (interactive search & relevance feedback — RF)** từ biến đổi truy vấn không gian vector cổ điển đến các hệ thống đa phương thức, đối thoại, tìm kiếm video/lifelog, sinh ảnh và tìm kiếm tác tử (agentic retrieval) hiện đại **(S1–S85)**.

Bài giảng được chia thành chín phần (Phần 00–08): **(00)** nền tảng vòng lặp RF, biến đổi truy vấn và các quy tắc cập nhật Rocchio/Ide **(S2–S24)**; **(01)** RF cổ điển cho truy xuất dựa trên nội dung (CBIR) — tái đánh trọng số đặc trưng, học độ đo (metric learning), phân loại, tìm kiếm mục tiêu Bayes và học chủ động (active learning) **(S25–S34)**; **(02)** phản hồi giả (pseudo feedback) và xếp hạng lại thị giác — kiểm chứng hình học, AQE, $\alpha$QE, DBA, LAttQE, diffusion và xếp hạng lại $k$-reciprocal **(S35–S39)**; **(03)** ràng buộc độ trễ và tính tương thích với chỉ mục lân cận gần đúng (ANN) **(S40–S43)**; **(04)** các phương thức phản hồi giàu thông tin hơn — thuộc tính tương đối (relative attributes), nét vẽ tức thời (on-the-fly sketches), giải thích theo vùng và truy xuất ảnh kết hợp (CIR) **(S44–S54)**; **(05)** truy xuất hội thoại và tác tử — trình quản lý hội thoại, LLM đặt câu hỏi và tác tử tìm kiếm VLM **(S55–S63)**; **(06)** tìm kiếm video tương tác, lifelog và trí nhớ góc nhìn thứ nhất (egocentric memory) **(S64–S71)**; **(07)** truy xuất hay sinh ảnh, RAG đa phương thức, VQA dựa trên tri thức và phản hồi ngầm từ lượt nhấp quy mô lớn **(S72–S77)**; và **(08)** đánh giá phần dư (residual evaluation), người dùng mô phỏng vs. người dùng thật, khuếch đại thiên kiến thuật toán và quyền riêng tư / machine unlearning **(S78–S85)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vòng lặp phản hồi liên quan và phân biệt phản hồi tường minh (explicit), ngầm định (implicit), giả (pseudo) và tác tử (agentic);
- thiết lập và áp dụng các quy tắc biến đổi truy vấn — Rocchio (trong không gian văn bản và embedding chuẩn hóa), Ide Regular và Ide Dec-Hi — đồng thời giải thích vì sao bất đối xứng dương/âm ưu tiên giữ neo $q_0$ và hạn chế đẩy lùi từ mẫu âm;
- so sánh bốn họ phương pháp RF cổ điển trong CBIR (dịch chuyển điểm truy vấn, tái đánh trọng số / học độ đo MARS & MindReader, phân loại nhị phân/một lớp/tuyến tính, và tìm kiếm mục tiêu Bayes PicHunter) cùng SVM-Active và đánh đổi khám phá–khai thác (exploration–exploitation);
- giải thích các kỹ thuật phản hồi giả và xếp hạng lại thị giác (kiểm chứng hình học Total Recall, AQE, $\alpha$QE, DBA, diffusion và $k$-reciprocal re-ranking) và nhận diện hiện tượng trôi truy vấn (query drift);
- đánh giá phương pháp RF nào chạy trực tiếp trên chỉ mục vector ANN (IVF, PQ, HNSW) và phương pháp nào cần kiến trúc hai giai đoạn (shortlist + re-ranking);
- định vị các mô hình tương tác giàu ngữ nghĩa — thuộc tính tương đối, SBIR theo từng nét vẽ, bản đồ độ nổi bật tương đồng (similarity saliency), CIR, đối thoại nhiều lượt, vòng lặp LMM tác tử và tìm kiếm video VBS/LSC/egocentric — trên thang bậc phản hồi;
- đánh giá đúng hệ thống tương tác bằng tập phần dư (residual collection), các độ đo theo lượt và nghiên cứu người dùng thật vs. mô phỏng, đồng thời tính đến bong bóng lọc (filter bubbles), khuếch đại định kiến và machine unlearning.

**Lộ trình.**

1. Nền tảng: vòng lặp phản hồi, các loại phản hồi, Rocchio và Ide (§1).
2. Phản hồi kinh điển cho truy xuất ảnh: bốn họ, MARS, MindReader, PicHunter, SVM-Active (§2).
3. Phản hồi giả và xếp hạng lại thị giác: Total Recall, AQE, αQE, DBA, khuếch tán, k-reciprocal (§3).
4. Tốc độ: phương pháp nào chạy được trên chỉ mục láng giềng gần nhất xấp xỉ (§4).
5. Phản hồi phong phú hơn: thuộc tính, phác thảo, vùng ảnh, văn bản và truy xuất ảnh kết hợp (§5).
6. Truy xuất hội thoại và tác tử (§6).
7. Tìm kiếm video, nhật ký đời sống và góc nhìn thứ nhất tương tác (§7).
8. Vượt ra ngoài truy xuất: sinh dữ liệu, RAG, phản hồi ngầm (§8).
9. Đánh giá, thiên lệch và quyền riêng tư; tổng kết (§9).
10. Code Python cho các thuật toán chính (§10, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/interactive-search|Bài 7.1]] (Rocchio, phản hồi giả), [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4]] (precision, recall, MAP) và [[vi/Library/information-retrieval/image-encoding|Bài 6]] (vectơ nhúng CLIP, FAISS).

## 1. Nền tảng phản hồi liên quan (Phần 00)

### 1.1 Định nghĩa và động lực

**Phản hồi liên quan (Relevance feedback — RF)** là mọi thông tin về việc các mục được truy xuất nào đáp ứng (hoặc không đáp ứng) nhu cầu của người dùng, được gửi ngược về hệ thống để sửa truy vấn hoặc bảng xếp hạng và tìm kiếm lại **(S3)**. RF biến truy xuất từ tra cứu một lần thành một vòng lặp: **truy vấn $\to$ kết quả $\to$ đánh giá $\to$ truy vấn tốt hơn $\to$ kết quả tốt hơn** **(S3)**. Điểm mấu chốt là RF không đòi hỏi người dùng phải biết cách *mô tả* mục tiêu, mà chỉ cần *nhận ra* nó khi nhìn thấy **(S3)**.

Slide phân loại RF theo **chủ thể cung cấp phản hồi** **(S3)**:

| Loại phản hồi | Ai cung cấp | Ví dụ |
| --- | --- | --- |
| **Tường minh (Explicit)** | Người dùng trực tiếp đánh giá | Nhấp "liên quan" / "không liên quan" trên ảnh thu nhỏ |
| **Ngầm định (Implicit)** | Suy ra từ hành vi | Lượt nhấp, thời gian dừng (dwell time), tải về, bỏ qua |
| **Giả (Pseudo)** | Hệ thống tự giả định | Coi top-$k$ kết quả đầu là liên quan (Phần 02) |
| **Tác tử (Agentic)** | Mô hình tự đánh giá | Một VLM kiểm tra kết quả và tự truy vấn lại (Phần 05) |

Các hình thức phản hồi ngày càng giàu thông tin hơn theo thang bậc: **nhị phân $\to$ điểm đánh giá theo mức $\to$ thuộc tính tương đối $\to$ nét vẽ và vùng ảnh $\to$ văn bản $\to$ hội thoại** **(S3)**.

Sáu động lực giải thích vì sao cần RF (dẫn Salton & Buckley, *JASIS* 1990; Tong & Chang, *ACM MM* 2001) **(S4)**:

1. **Truy vấn khó viết:** người dùng biết mình muốn gì nhưng không biết từ khóa hay đặc trưng nào truy xuất được nó; truy vấn đầu tiên chỉ là phỏng đoán sơ bộ.
2. **Truy vấn mơ hồ:** một từ khóa như `"jaguar"`, `"apple"`, hay `"bank"` tương ứng với nhiều nghĩa thị giác khác nhau; phản hồi giúp xác định nghĩa nào đang được tìm.
3. **Khoảng cách ngữ nghĩa và từ vựng (Semantic & vocabulary gap):** chú thích, thẻ và embedding hiếm khi khớp với hình dung trong đầu người dùng (ví dụ `"cosy"`, `"vintage"`, `"like my grandmother's house"`).
4. **Ý định mang tính cá nhân:** cùng một truy vấn mang ý nghĩa khác nhau với từng người dùng, thậm chí thay đổi với cùng một người qua các phiên tìm kiếm.
5. **Nhận diện rất dễ:** đánh giá một ảnh thu nhỏ chỉ mất khoảng một giây, nên phản hồi rất rẻ so với việc viết lại truy vấn.
6. **Thực sự hiệu quả:** các nghiên cứu kinh điển cho thấy cải thiện rõ rệt ngay sau một vòng phản hồi; trong CBIR, SVM-Active vượt qua tinh chỉnh truy vấn thông thường chỉ sau 3–4 vòng.

### 1.2 Vòng lặp RF, ví dụ text-to-image và các hạn chế

Phản hồi liên quan là một **cuộc đối thoại nhiều lượt** với hệ thống: sau khi kết quả đầu tiên hiển thị, người dùng đánh dấu một số mục là liên quan hoặc không liên quan, hệ thống biến đổi truy vấn và tìm lại, rồi lặp cho đến khi người dùng hài lòng hoặc dừng lại **(S5)**. Chuyển dịch tư duy cốt lõi là **truy vấn đầu tiên chỉ là phép chạy thử** nhằm kéo về một vài mục hữu ích để hệ thống học từ đó **(S5)**.

```mermaid
flowchart LR
    U["User"] -->|"1. Query (text, image, sketch)"| Q0["Initial query q0"]
    Q0 --> S["Retrieval system (similarity + index)"]
    DB[("Image collection")] --> S
    S -->|"2. Rank top-K"| R["Ranked results"]
    R -->|"3. Judge (mark check / cross)"| F["User feedback (Dr, Dn)"]
    F -->|"4. Reformulate"| RF["Query reformulation (Rocchio / classifier / Bayes)"]
    RF -->|"5. Revised query q1, q2, ... (anchor q0)"| S
    S -->|"6. Re-rank (repeat from 3)"| RR["Re-ranked results"]
```

Slide 7 hệ thống hóa **năm bước** và phân công vai trò giữa người dùng với hệ thống, cùng ký hiệu dùng xuyên suốt bài giảng **(S7)**:

| Bước | Diễn biến | Người dùng | Hệ thống |
| --- | --- | --- | --- |
| **1** | Truy vấn ban đầu $q_0 \to$ danh sách xếp hạng | Đưa từ khóa, ảnh mẫu, nét vẽ… | Tính độ tương đồng, trả về top-$K$ |
| **2** | Đánh giá kết quả | Đánh dấu dương / âm (có thể bỏ qua nhiều mục) | Lưu hai tập $D_r$ và $D_n$ |
| **3** | Học từ phản hồi | — | Cập nhật truy vấn, trọng số hoặc mô hình |
| **4** | Truy vấn lại với $q_1$ | — | Xếp hạng lại toàn bộ bộ sưu tập |
| **5** | Lặp lại hoặc dừng | Quyết định kết quả đã đủ tốt chưa | Có thể gợi ý dừng hoặc đặt câu hỏi |

**Ký hiệu (S7):** $q_0$ = truy vấn ban đầu; $q_t$ = truy vấn sau $t$ vòng; $\varphi(\cdot)$ = biểu diễn đặc trưng/embedding (TF-IDF, BoVW, CLIP…); $D_r, D_n$ = tập mục được đánh dấu liên quan / không liên quan ở vòng hiện tại; $C_r$ = tập toàn bộ các mục liên quan trong kho (chưa biết); $N$ = kích thước bộ sưu tập.

Trong **truy xuất ảnh với RF**, người dùng trở thành một phần của vòng lặp: hệ thống đề xuất, người dùng phán đoán, hệ thống học, qua đó kết nối đặc trưng bậc thấp với khái niệm bậc cao của người dùng **(S8)**. Về mặt hình học trong không gian đặc trưng, truy vấn "bước dần" qua từng vòng từ $q_0$ tiến vào cụm ảnh liên quan (`○`) và tránh xa các ảnh không liên quan (`×`) **(S8–S9)**:

- **Vòng 0 (truy vấn ban đầu):** vùng nét đứt top-10 quanh $q_0$ chứa **2** ảnh liên quan. Người dùng đánh dấu 2 ảnh đó là liên quan (`○`) và các ảnh sai gần nhất là không liên quan (`×`) **(S9)**.
- **Vòng 1 (sau phản hồi):** truy vấn dịch chuyển sang $q_1$ về phía các điểm dương đã chọn; top-10 lúc này chứa **5** ảnh liên quan **(S9)**.
- **Vòng 2 (sau phản hồi):** $q_2$ nằm gọn trong cụm liên quan, đạt **10/10** ảnh liên quan, và người dùng dừng lại **(S9)**.

Như vậy $\text{Precision}@10$ tăng từ $2/10 \to 5/10 \to 10/10$ mà người dùng không bao giờ cần phải mô tả bằng lời—tuy nhiên như Slide 9 lưu ý, nếu đo bằng **tập phần dư (residual collection)** thì mức tăng thực sự sẽ nhỏ hơn (xem Mục 9.1) **(S9)**.

**Ví dụ minh họa — RF text-to-image trong không gian CLIP (S10–S12):**
Giả sử người dùng nhập truy vấn văn bản `"a red vintage car parked by the sea"` trong hệ thống tìm kiếm ảnh từ văn bản dùng CLIP và xem top-8 ảnh thu nhỏ **(S10)**:

- **Vòng 0 (S10):** Top-8 gồm: (1) xe thể thao đỏ, đường phố (`không liên quan`); (2) xe cổ đỏ, đường ven biển (`liên quan`); (3) thuyền đỏ trong cảng (`không liên quan`); (4) xe cổ đỏ, bảo tàng (chưa đánh dấu); (5) xe cổ xanh dương bên biển (chưa đánh dấu); (6) xe cổ xám, ga-ra (chưa đánh dấu); (7) đám đông mặc áo đỏ trên bãi biển (`không liên quan`); (8) xe cổ đỏ, vách đá ven biển (`liên quan`). Ở đây $P@8 = 2/8$: CLIP bắt đúng từng từ rời rạc (`"red"`, `"sea"`, `"car"`) nhưng chưa bắt được tổ hợp của chúng. Người dùng đánh dấu 2 ảnh liên quan, 3 ảnh không liên quan và để trống 3 ảnh **(S10)**.
- **Vòng 1 (S11):** Biến đổi $q_0$ bằng Rocchio trong không gian CLIP cho ra top-8 mới: (1) xe cổ đỏ, đường ven biển (`liên quan`); (2) xe cổ đỏ, vách đá ven biển (`liên quan`); (3) xe mui trần cổ đỏ, bãi biển (`liên quan`); (4) xe cổ đỏ, cầu tàu lúc hoàng hôn (`liên quan`); (5) xe cũ đỏ, bãi đỗ ven biển (`liên quan`); (6) xe cổ xanh dương bên biển (chưa đánh dấu); (7) xe cổ đỏ, bảo tàng (chưa đánh dấu); (8) xe cổ đỏ, đường xuyên rừng (`không liên quan`). Lúc này $P@8$ tăng từ $2/8$ lên $5/8$ (phần dư: **3 ảnh liên quan mới**); thuyền và đám đông biến mất, và người dùng có thể làm thêm một vòng nữa bằng cách đánh dấu ảnh đường rừng là không liên quan **(S11)**.
- **Bên trong không gian CLIP (S12):** Ban đầu $q_0$ (văn bản) nằm *giữa* nhiều cụm khác nhau (`red boats`, `crowds in red`, `sports cars in the city`, và `vintage red cars by the sea`). Áp dụng Rocchio có chuẩn hóa:

$$
q_1 = \operatorname{normalize}\!\left(1\cdot q_0 + 0.75\cdot \operatorname{mean}(\varphi(D_r)) - 0.15\cdot \operatorname{mean}(\varphi(D_n))\right)
$$

kéo $q_1$ vào đúng cụm `vintage red cars by the sea` đồng thời đẩy ra khỏi thuyền, đám đông và xe thể thao thành phố. Vì văn bản và ảnh cùng chia sẻ một không gian embedding, **phản hồi bằng ảnh trực tiếp hiệu chỉnh được một truy vấn văn bản** **(S12)**.

Slide 13 tổng hợp **tám hạn chế của phản hồi liên quan** và chỉ ra phần nào trong bài giảng giải quyết từng hạn chế **(S13)**:

| Hạn chế | Nguyên nhân | Cách khắc phục (phần trong bài) |
| --- | --- | --- |
| **Công sức & mỏi mệt của người dùng** | Đánh dấu tốn thời gian; nhiều người bỏ qua | Phản hồi ngầm hoặc giả; đặt câu hỏi ít hơn, thông minh hơn (Phần 2, 5, 7) |
| **Khởi đầu lạnh (Cold start)** | Trang đầu không có ảnh liên quan: chỉ có mẫu âm | Truy vấn đầu tốt hơn (văn bản, nét vẽ, ảnh mẫu); trang đầu đa dạng |
| **Ít nhãn và nhiễu nhãn** | Một nắm nhãn trong không gian nhiều chiều; người dùng thiếu nhất quán | Chính quy hóa (regularisation), giữ neo $q_0$, cập nhật Bayes (Phần 1) |
| **Trôi truy vấn & hội tụ cục bộ** | Truy vấn chạy theo các mục sai lệch; kết quả đơn điệu | Kiểm chứng trước khi mở rộng, trọng số $\alpha$QE, đa dạng hóa (Phần 1–2) |
| **Nhãn nhị phân nói được rất ít** | "Liên quan" không cho biết *khía cạnh nào* đúng | Thuộc tính, vùng ảnh, văn bản, hội thoại (Phần 4–5) |
| **Độ trễ (Latency)** | Mỗi vòng phải truy vấn lại toàn bộ kho | Chỉ mục ANN, xếp hạng lại hai giai đoạn (Phần 3) |
| **Tính mờ đục (Opacity)** | Người dùng không hiểu vì sao kết quả đổi | Bản đồ nổi bật tương đồng, lời giải thích (Phần 4) |
| **Thổi phồng đánh giá & riêng tư** | Mục đã đánh dấu làm tăng giả precision; nhật ký mang tính cá nhân | Đánh giá phần dư; ghi nhật ký bảo vệ riêng tư (Phần 8) |

Ảnh phù hợp với RF hơn nhiều so với văn bản vì đánh giá một ảnh thu nhỏ chỉ mất ~1 giây thay vì nhiều phút đọc tài liệu: một màn hình **20–50 ảnh thu nhỏ** cho phép thu thập nhiều phán đoán với chi phí thấp, và cảm nhận thị giác vốn chủ quan—minh họa qua nghiên cứu của Rui et al. (*IEEE TCSVT* 1998), nơi việc chọn kết cấu `(b)` hay `(c)` "gần" `(a)` hơn phụ thuộc vào từng người dùng—nên một độ đo cố định không thể làm hài lòng tất cả **(S14)**.

### 1.3 Biến đổi truy vấn: văn bản, bag of visual words và dense embeddings

Biến đổi truy vấn gồm hai phép toán cơ bản **(S15)**:

1. **Tái đánh trọng số từ khóa (Term reweighting):** tăng trọng số thành phần xuất hiện nhiều trong các mục liên quan; giảm trọng số thành phần xuất hiện nhiều trong các mục không liên quan.
2. **Mở rộng truy vấn (Query expansion):** bổ sung các thành phần chưa có trong $q_0$ nhưng xuất hiện trong các mục liên quan.

Đại số vector thực hiện đồng thời cả hai: cộng các vector liên quan và trừ các vector không liên quan **(S15)**. Slide 15 trích dẫn minh họa 2 chiều của Salton & Buckley (*JASIS* 1990, Fig. 1): dịch chuyển $Q_0 = \text{"retrieval of information"} = (0.7, 0.3)$ một nửa chặng về phía $D_1 = \text{"information science"} = (0.2, 0.8)$ cho $Q' = \frac{1}{2}Q_0 + \frac{1}{2}D_1 = (0.45, 0.55)$, còn tiến về phía $D_2 = \text{"retrieval systems"} = (0.9, 0.1)$ cho $Q'' = \frac{1}{2}Q_0 + \frac{1}{2}D_2 = (0.80, 0.20)$ **(S15)**.

**Ví dụ văn bản — `"jaguar"`, chiếc xe hơi (S16):**
Trên từ vựng 4 từ $[\text{jaguar}, \text{car}, \text{speed}, \text{animal}]$ với truy vấn ban đầu $q_0 = (1, 0, 0, 0)$ **(S16)**:

| Vector | `jaguar` | `car` | `speed` | `animal` | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| $q_0$ | $1$ | $0$ | $0$ | $0$ | Truy vấn gốc |
| $d_1$ (liên quan) | $0.5$ | $0.8$ | $0.3$ | $0$ | Bài viết về xe Jaguar |
| $d_2$ (không liên quan) | $0.6$ | $0$ | $0.2$ | $0.9$ | Bài viết về loài báo đốm |
| $q_0 + d_1 - d_2$ | $0.9$ | $0.8$ | $0.1$ | $-0.9$ | Truy vấn mới |

Ở đây `"jaguar"` giảm nhẹ trọng số ($1 \to 0.9$), `"car"` ($0 \to 0.8$) và `"speed"` ($0 \to 0.1$) được mở rộng thêm vào truy vấn, còn `"animal"` thành $-0.9$—trong truy xuất văn bản, các trọng số âm thường bị cắt về $0$ **(S16)**.

**Phiên bản Bag of Visual Words (BoVW) (S17):** Khi mỗi ảnh là một histogram TF-IDF trên các từ thị giác (các cụm bộ mô tả cục bộ như SIFT), hai phép toán tương tự vẫn giữ nguyên: *tái đánh trọng số* nâng trọng số các từ thị giác ổn định qua nhiều ảnh liên quan (ví dụ góc cửa sổ của cùng một tòa nhà) và hạ các từ nền (bầu trời, tán lá); *mở rộng truy vấn thị giác* bổ sung từ thị giác từ các ảnh liên quan, bao gồm cả phần đối tượng khuất hoặc góc nhìn mới chưa thấy ở truy vấn gốc (một mặt tiền khác; Chum et al., *Total Recall*, *ICCV* 2007, Phần 02) **(S17)**.

**Phiên bản Dense Embedding (CNN / CLIP) (S18):** Với dense embedding, biến đổi truy vấn trở thành hình học **(S18)**:

| Phép toán | Văn bản (TF-IDF) | Ảnh (CNN / CLIP embedding) |
| --- | --- | --- |
| **Tái đánh trọng số** | Đổi trọng số từng từ | Đánh trọng số từng chiều hoặc học độ đo mới (MARS, MindReader) |
| **Mở rộng** | Thêm từ mới vào truy vấn | Dịch chuyển vector truy vấn về phía ảnh liên quan (Rocchio, $\alpha$QE) |
| **Đa truy vấn (Multi-query)** | OR nhiều truy vấn | Giữ $q_0$ và mọi ảnh dương làm các truy vấn riêng; gộp điểm bằng `max` hoặc `mean` |

Slide 18 nhấn mạnh một phân biệt quan trọng: **lấy trung bình không giống với gộp điểm (fusing)** **(S18)**. Nếu người dùng chọn cả `"beach at sunset"` lẫn `"beach with a boat"`, vector trung bình có thể rơi vào vùng trống không khớp loại nào, trong khi **gộp kiểu `max` (max-fusion)** vẫn tìm được cả hai dạng và nên dùng khi tập mẫu dương có nhiều mode **(S18)**.

### 1.4 Truy vấn tối ưu, Rocchio và các biến thể Ide

Nếu biết trước toàn bộ tập tài liệu liên quan $C_r$, **truy vấn tối ưu** (tối đa hóa khoảng cách giữa tâm cụm liên quan và không liên quan) là hiệu của hai tâm cụm **(S19)**:

$$
q_{\text{opt}} = \frac{1}{|C_r|} \sum_{d \in C_r} \varphi(d) - \frac{1}{N - |C_r|} \sum_{d \notin C_r} \varphi(d)
$$

Công thức này chỉ mang tính lý thuyết vì $C_r$ chính là tập ta đang đi tìm, đồng thời ngầm giả định các mục liên quan tụ quanh một điểm duy nhất—điều thường sai với ảnh do có nhiều mode và tập âm rất đa dạng **(S19)**. Các công thức thực tế xấp xỉ $q_{\text{opt}}$ từ vài ảnh được đánh dấu $D_r, D_n$ và luôn giữ $q_0$ làm neo **(S19)**.

**Rocchio chuẩn (S20; Manning, Raghavan & Schütze, Ch. 9):**

$$
q_m = \alpha q_0 + \beta \frac{1}{|D_r|} \sum_{d \in D_r} \varphi(d) - \gamma \frac{1}{|D_n|} \sum_{d \in D_n} \varphi(d)
$$

- $\alpha$ điều khiển độ tin cậy vào truy vấn gốc $q_0$ (giữ lớn khi ít ảnh được đánh dấu) **(S20)**;
- $\beta$ điều khiển lực kéo về tâm cụm liên quan (tăng khi có nhiều mẫu dương tin cậy) **(S20)**;
- $\gamma$ điều khiển lực đẩy khỏi tâm cụm không liên quan (thường nhỏ hơn $\beta$ nhiều; một số hệ thống đặt $\gamma = 0$) **(S20)**.

Giá trị khởi đầu hợp lý là $\alpha = 1$, $\beta = 0.75$, $\gamma = 0.15$; phản hồi dương có giá trị hơn phản hồi âm rất nhiều, và trong văn bản các trọng số âm được đặt về $0$ **(S20)**.

**Rocchio cho không gian embedding ảnh (S21):**

$$
q' = \alpha q_0 + \beta\,\operatorname{mean}(\varphi(D_r)) - \gamma\,\operatorname{mean}(\varphi(D_n)), \qquad q' \leftarrow \frac{q'}{\|q'\|}
$$

Bốn điểm khác biệt cần lưu ý trong không gian dense embedding **(S21)**:
1. **Chuẩn hóa (Normalise):** với độ tương tự cosine chỉ có hướng là quan trọng, nên $\alpha, \beta, \gamma$ điều khiển *góc xoay* của truy vấn trên mặt cầu đơn vị.
2. **Không cắt âm (No clipping):** embedding có sẵn các thành phần âm nên quy tắc "đặt số âm về 0" của văn bản không áp dụng.
3. **Đa phương thức (Cross-modal):** trong CLIP, $q_0$ có thể là câu văn bản trong khi $D_r, D_n$ là ảnh.
4. **Bộ phân loại tuyến tính:** $\operatorname{score}(x) = q' \cdot x$ chính là bộ phân loại tâm gần nhất (nearest-centroid classifier), nối sang ý tưởng "RF như bài toán phân loại" ở Phần 01.

**Các biến thể của Ide (S22; Salton & Buckley, *JASIS* 1990, Table 3):** Thay vì lấy trung bình trên $D_r$ và $D_n$, Ide dùng **tổng**:

- **Ide Regular:**

$$
q_m = \alpha q_0 + \beta \sum_{d \in D_r} \varphi(d) - \gamma \sum_{d \in D_n} \varphi(d)
$$

Vì dùng tổng thay vì trung bình, đánh dấu càng nhiều ảnh thì truy vấn dịch chuyển càng xa—hiệu quả khi phản hồi dồi dào và tin cậy, nhưng rủi ro nếu có mẫu âm đánh dấu cẩu thả **(S22)**.

- **Ide Dec-Hi:**

$$
q_m = \alpha q_0 + \beta \sum_{d \in D_r} \varphi(d) - \gamma \varphi(d_{\text{top-nonrel}})
$$

Toàn bộ mẫu dương được cộng vào, nhưng **chỉ trừ đi mục không liên quan đứng hạng cao nhất** $d_{\text{top-nonrel}}$ **(S22)**.

**Vì sao chỉ trừ một mẫu âm? (S23):** Các mục liên quan giống nhau theo cùng một kiểu, còn các mục không liên quan lại khác biệt theo vô số kiểu nên vector trung bình của chúng rất nhiễu và không chỉ về đâu cả **(S23)**. Mẫu âm đứng hạng cao nhất là **sai lầm tệ nhất của hệ thống** (tương đồng cao nhất với truy vấn mà vẫn sai), nên đẩy khỏi nó mang lại lợi ích lớn nhất. Một số nghiên cứu thấy Ide Dec-Hi hiệu quả nhất—hoặc ít nhất ổn định nhất—dù nhiều phép so sánh chưa ngã ngũ; đối với ảnh, sự bất đối xứng dương/âm này còn rõ nét hơn nữa **(S23)**.

Cuối cùng, Slide 24 đối chiếu ba phản đối kinh điển đối với RF (người dùng ngại phản hồi, truy vấn dài tốn tính toán, thiếu minh bạch) với câu trả lời từ đa phương tiện ở các phần sau: nhấp ảnh rẻ / phản hồi ngầm / phản hồi giả (Phần 2, 7), embedding kích thước cố định + chỉ mục ANN (Phần 3), và bản đồ nổi bật tương đồng / giải thích bằng VLM (Phần 4) **(S24)**.

> [!question]- Tự kiểm tra — nền tảng
> - Nêu bốn loại phản hồi. *Tường minh (người dùng đánh dấu kết quả), ngầm (lượt nhấp, thời gian xem), giả (giả định các kết quả đầu là liên quan), tác tử (một mô hình đưa ra phản hồi) (S3–S7).*
> - Vì sao Ide Dec-Hi chỉ trừ một mẫu âm? *Các mục không liên quan nằm rải rác theo nhiều hướng, nên trung bình của chúng ít ý nghĩa; lỗi tệ nhất (mẫu âm xếp hạng cao nhất) mang nhiều thông tin nhất (S19–S24).*
> - Vì sao lấy trung bình hai ví dụ dương khác nhau là rủi ro? *Nếu chúng thuộc hai "kiểu" khác nhau (bãi biển lúc hoàng hôn, bãi biển có thuyền), trung bình có thể rơi vào giữa, không gần cái nào; gộp bằng max hai truy vấn giữ được cả hai (S18).*

## 2. Phản hồi liên quan cổ điển cho truy xuất dựa trên nội dung (Phần 01)

### 2.1 Động lực và bốn họ phương pháp RF

Đa phương tiện cần phản hồi liên quan vì **khoảng cách ngữ nghĩa** (đặc trưng màu sắc, kết cấu, embedding bậc thấp so với khái niệm bậc cao trong đầu người dùng), **tính chủ quan** (người quan tâm màu nước, người quan tâm bố cục), **khó diễn đạt truy vấn** (ví dụ của MindReader: người dùng muốn ảnh hoàng hôn nhưng hệ thống kiểu QBIC bắt họ chỉnh tay trọng số màu, hình dạng, kết cấu), và **phản hồi rẻ** qua nhiều lượt **(S26)** (dẫn Rui et al., *IEEE TCSVT* 1998; Ishikawa, Subramanya & Faloutsos, *VLDB* 1998; Zhou & Huang, *Multimedia Systems* 2003).

Slide 27 chia các phương pháp RF cổ điển trong CBIR thành **bốn họ** **(S27)**:

| Họ phương pháp | Ý tưởng | Ví dụ |
| --- | --- | --- |
| **Dịch chuyển điểm truy vấn (Query point movement)** | Kéo truy vấn về phía mẫu dương, đẩy khỏi mẫu âm | Rocchio, Ide (Phần 00) |
| **Tái đánh trọng số / học độ đo (Re-weighting / metric learning)** | Đổi khoảng cách: các chiều ổn định trên mẫu dương quan trọng hơn | MARS, MindReader |
| **RF như bài toán phân loại (RF as classification)** | Học mô hình liên quan / không liên quan từ vài nhãn | SVM, one-class, hồi quy logistic trên CLIP |
| **Xác suất / Bayes (Probabilistic / Bayesian)** | Theo dõi $P(\text{target} \mid \text{history})$ (xác suất ảnh là mục tiêu khi biết lịch sử); cập nhật sau mỗi lượt nhấp | PicHunter |

Nói gọn lại: dịch chuyển điểm $\cdot$ biến dạng vùng lân cận (hình cầu $\to$ elip) $\cdot$ thay độ đo bằng mô hình $\cdot$ đổi câu hỏi từ "tương đồng nhất" sang "mục tiêu có xác suất cao nhất" **(S27)**.

### 2.2 Tái đánh trọng số đặc trưng và học độ đo: MARS và MindReader

**MARS (Rui et al., *IEEE TCSVT* 1998, Fig. 2) (S28):** Đặc trưng được tổ chức phân cấp theo **đối tượng $\to$ loại đặc trưng (màu, kết cấu, hình dạng) $\to$ biểu diễn $\to$ thành phần**, mỗi thành phần có trọng số riêng. Từ các mẫu dương, MARS đặt trọng số tỉ lệ nghịch với độ lệch chuẩn trên tập mẫu dương:

$$
w_i \propto \frac{1}{\sigma_i}
$$

trong đó $\sigma_i$ là độ lệch chuẩn của thành phần $i$ trên các ảnh dương **(S28)**. Ví dụ, nếu năm ảnh dương đều hơi đỏ nhưng hình dạng khác nhau, phương sai màu nhỏ nên trọng số màu tăng lên trong khi trọng số hình dạng giảm xuống—hệ thống suy ra người dùng đang quan tâm màu sắc **(S28)**.

**MindReader (Ishikawa, Subramanya & Faloutsos, *VLDB* 1998) (S29):** Người dùng cung cấp nhiều ví dụ (tùy chọn kèm điểm "độ tốt"), và MindReader học cả thuộc tính nào quan trọng lẫn cách chúng tương quan nhau thông qua khoảng cách bậc hai (dạng Mahalanobis):

$$
d(x, q) = (x - q)^\top M (x - q)
$$

- **Khoảng cách Euclid** ứng với $M = I$ (**hình cầu**) **(S29)**;
- **MARS** ứng với **ma trận $M$ đường chéo** (**hình elip song song trục tọa độ**) **(S29)**;
- **MindReader** học **ma trận $M$ đầy đủ** (**hình elip xoay**), xử lý được các truy vấn "chéo" có tương quan như *hơi thừa cân* (tỉ lệ cân nặng / chiều cao)—trở thành tiền thân trực tiếp của học độ đo sâu (deep metric learning) **(S29)**.

### 2.3 RF như phân loại và tìm kiếm mục tiêu Bayes (PicHunter)

Xem mỗi vòng phản hồi như một bài toán học có giám sát cỡ nhỏ cho ba lựa chọn **(S30)**:

1. **Phân loại hai lớp (Two-class):** huấn luyện SVM hoặc hồi quy logistic với $D_r$ dương và $D_n$ âm, xếp hạng theo giá trị hàm quyết định.
2. **Phân loại một lớp (One-class):** chỉ mô hình hóa vùng của các mẫu dương (one-class SVM hoặc phân phối Gauss), coi mọi thứ bên ngoài là không liên quan—khớp với thực tế là mẫu âm không có cấu trúc chung.
3. **Linear probe hiện đại trên CLIP:** hồi quy logistic chuẩn hóa $L_2$ trên vài chục ảnh gán nhãn chạy mạnh, huấn luyện trong vài mili-giây và vẫn thân thiện với ANN vì $\operatorname{score}(x) = w^\top x$. Rocchio chỉ là trường hợp đặc biệt khi $w$ là hiệu có trọng số của hai tâm cụm, còn bộ phân loại thì *học* trực tiếp $w$ **(S30)**.

**PicHunter: tìm kiếm mục tiêu Bayes (Cox et al., *ICPR* 1996 / *IEEE TIP* 2000) (S31):** Thay vì tìm vùng quanh vector truy vấn, PicHunter duy trì phân phối hậu nghiệm xem ảnh $x$ nào trong kho là mục tiêu ẩn $T$ của người dùng, dựa trên toàn bộ lịch sử $H_t$ gồm các màn hình đã hiển thị $D_1, \dots, D_t$ và hành động người dùng $A_1, \dots, A_t$:

$$
P(T = x \mid H_t) \propto P(A_t \mid T = x, D_t) \cdot P(T = x \mid H_{t-1})
$$

Để tính hàm hợp lý $P(A_t \mid T = x, D_t)$ ("nếu mục tiêu là $x$, người dùng sẽ chọn ảnh nào trên màn hình $D$?"), phiên bản giảng dạy đơn giản dùng hàm **softmin theo khoảng cách** **(S31)**:

$$
P(\text{pick } d_i \mid T = x, D) = \frac{\exp(-\operatorname{dist}(d_i, x) / \sigma)}{\sum_j \exp(-\operatorname{dist}(d_j, x) / \sigma)}
$$

Các tính chất chính của PicHunter **(S31)**:
- tận dụng **toàn bộ lịch sử**, không chỉ vòng gần nhất;
- sai sót của người dùng chỉ **làm giảm** xác suất chứ không xóa vĩnh viễn ảnh ứng viên;
- hoạt động như trò chơi **"20 câu hỏi"** khi phân phối thu hẹp dần qua từng vòng;
- hệ thống cũng phải quyết định *hiển thị gì*: những ảnh có xác suất cao nhất, hay những ảnh giàu thông tin nhất.

> [!note] Bổ sung (Supplementary) — Lựa chọn hiển thị của PicHunter và nhiệt độ softmin $\sigma$
> Trong mô hình softmin, tham số $\sigma > 0$ biểu diễn mức nhiễu của người dùng: $\sigma$ nhỏ khiến người dùng gần như tất định (chọn đúng ảnh hiển thị gần $x$ nhất), còn $\sigma$ lớn cho phép dung sai khi nhấp nhầm mà không làm xác suất sụp về 0. Hiển thị các ảnh *giàu thông tin nhất* (giảm entropy kỳ vọng của phân phối hậu nghiệm nhiều nhất) mở đường cho học chủ động (Mục 2.4) và chọn câu hỏi hội thoại (Mục 6.4).

### 2.4 Học chủ động (SVM-Active) và căng thẳng khám phá–khai thác

**SVM-Active (Tong & Chang, *ACM MM* 2001) (S32):** Thay vì thụ động chờ nhãn trên các kết quả đầu bảng, SVM-Active hỏi người dùng về những ảnh mà mô hình **kém chắc chắn nhất** **(S32)**:

1. Huấn luyện một SVM trên tập ảnh đã gán nhãn.
2. Hiển thị $K$ ảnh chưa gán nhãn **gần siêu phẳng phân cách nhất** để người dùng gán nhãn.
3. Bổ sung nhãn mới, huấn luyện lại và lặp lại.
4. Khi người dùng dừng, trả về các ảnh nằm **xa nhất về phía dương** của siêu phẳng.

Về mặt hình học, mỗi nhãn mới cắt bớt **không gian phiên bản (version space)** (tập các bộ phân loại nhất quán với toàn bộ nhãn đã có), và nghiệm SVM nằm tại tâm hình cầu nội tiếp lớn nhất **(S32)**. Nhãn gần biên thu hẹp không gian phiên bản nhanh nhất, trong khi một mẫu chắc chắn dương gần như không dạy thêm điều gì; tác giả báo cáo độ chính xác vượt trội tinh chỉnh truy vấn truyền thống chỉ sau 3–4 vòng **(S32)**.

**Khám phá vs. khai thác (Exploration vs. exploitation) (S33):** Học chủ động phơi bày một mâu thuẫn giao diện căn bản:

- **Khám phá (Exploration):** hiển thị ảnh mập mờ gần biên—mô hình học rất nhanh, *nhưng màn hình trông như "sai hết" trong mắt người dùng* **(S33)**.
- **Khai thác (Exploitation):** hiển thị ảnh tốt nhất—người dùng hài lòng, *nhưng mô hình học được rất ít* **(S33)**.

Giải pháp dung hòa phổ biến là **chia đôi màn hình**: một phần kết quả tốt nhất (khai thác), một phần câu hỏi gợi thông tin (khám phá)—căng thẳng khám phá–khai thác này quay lại ở Phần 05 (nên hỏi câu gì) và Phần 06 (bản đồ SOM của SOM-Hunter) **(S33)**.

Cuối cùng, Zhou & Huang (*Multimedia Systems* 2003) nêu **ba khó khăn cố hữu** của RF trên ảnh **(S34)**:
1. **Mẫu nhỏ (Small sample):** vài nhãn trong không gian hàng trăm hoặc hàng nghìn chiều rất dễ quá khớp (khắc phục: chính quy hóa mạnh, mô hình tuyến tính, giữ $q_0$ làm tiên nghiệm qua $\alpha$).
2. **Bất đối xứng (Asymmetry):** mẫu dương giống nhau còn mẫu âm tản mát mọi hướng nên không thể xem mẫu âm là một cụm đặc (do đó có Ide Dec-Hi và mô hình một lớp).
3. **Mất cân bằng & dài hạn (Imbalance & long-term):** số mẫu dương ít hơn mẫu âm nhiều đòi hỏi đánh trọng số lớp; ngoài ra nhật ký qua nhiều phiên có thể được tích lũy vì các ảnh thường được đánh dấu chung với nhau nhiều khả năng có liên hệ.

> [!question]- Tự kiểm tra — phản hồi CBIR kinh điển
> Ghép mỗi họ với ý tưởng của nó: dời điểm truy vấn, MARS / MindReader, phân loại (SVM), PicHunter. *Dời truy vấn về phía các mẫu dương; đánh lại trọng số đặc trưng / học một ma trận khoảng cách (đường chéo với MARS, đầy đủ với MindReader); huấn luyện bộ phân loại tách mẫu dương khỏi mẫu âm; giữ xác suất mỗi ảnh là mục tiêu và cập nhật bằng quy tắc Bayes sau mỗi câu trả lời (S26–S31).* SVM-Active cho người dùng xem gì? *Những ảnh gần ranh giới quyết định nhất, nơi một câu trả lời dạy được nhiều nhất (khám phá), thay vì những ảnh tốt nhất hiện tại (S32–S34).*

## 3. Phản hồi giả và xếp hạng lại thị giác (Phần 02)

### 3.1 Phản hồi giả / phản hồi mù và Total Recall

**Phản hồi giả hay phản hồi mù (Pseudo / blind feedback)** giả định top-$m$ kết quả đầu là dương và tự biến đổi truy vấn *mà không cần bất kỳ tác động nào của người dùng* **(S36)**. Trong IR văn bản, phương pháp này cải thiện truy xuất ad-hoc trên TREC và hiệu quả hơn khi các tài liệu đầu còn phải thỏa mãn thêm ràng buộc phụ; rủi ro lớn nhất là **trôi truy vấn (query drift)** (ví dụ truy vấn `"copper mines"` khi các kết quả đầu đều nói về Chile khiến truy vấn bị kéo lệch sang Chile) **(S36)**.

Trong truy xuất thị giác, Slide 36 liệt kê bốn hướng tiến triển **(S36)**:
1. Ràng buộc bổ sung $\to$ **kiểm chứng không gian (spatial verification)**;
2. Lấy trung bình top kết quả $\to$ **AQE, $\alpha$QE, DBA**;
3. Tổng hợp có học $\to$ **LAttQE**;
4. Cấu trúc đồ thị/đa tạp toàn cục $\to$ **diffusion, $k$-reciprocal re-ranking**.

**Total Recall (Chum, Philbin, Sivic, Isard & Zisserman, *ICCV* 2007, Fig. 1) (S37):** Total Recall mở rộng truy vấn kèm **kiểm chứng hình học** trên histogram BoVW **(S37)**:
1. Truy vấn bằng một vùng ảnh và xếp hạng theo TF-IDF trên từ thị giác.
2. **Kiểm chứng không gian:** ước lượng phép biến đổi hình học (bằng RANSAC) giữa truy vấn và từng kết quả đầu, chỉ giữ lại những kết quả đủ điểm nội (inliers).
3. Tạo truy vấn mở rộng từ các kết quả **đã kiểm chứng** (average QE, bao đóng bắc cầu, đa độ phân giải) rồi truy vấn lại.

Ở đây, hình học đóng đúng vai trò "ràng buộc bổ sung" trước khi mở rộng **(S37)**.

### 3.2 AQE, $\alpha$QE, DBA và cách chặn trôi truy vấn

Trên các embedding CNN toàn cục (như bộ mô tả GeM pooling huấn luyện bằng contrastive loss không cần nhãn người; Radenović, Tolias & Chum, *TPAMI* 2019), mở rộng truy vấn lấy trung bình các vector top-$k$ **(S38)**:

- **Average Query Expansion (AQE):**

$$
q' = \operatorname{normalise}\!\left(q + \sum_{i=1}^{k} x_i\right)
$$

- **$\alpha$-weighted Query Expansion ($\alpha$QE):** đánh trọng số từng láng giềng top-$k$ theo lũy thừa bậc $\alpha$ của độ tương đồng để các ảnh gần như trùng khớp được tin cậy hơn các kết quả mờ nhạt **(S38)**:

$$
q' = \operatorname{normalise}\!\left(q + \sum_{i=1}^{k} \operatorname{sim}(q, x_i)^{\alpha} \cdot x_i\right)
$$

Khi $\alpha = 0$, ta thu lại AQE; $\alpha$QE thực chất là Rocchio với hệ số $\beta$ tự động và $\gamma = 0$ **(S38)**.

- **Database-side Augmentation (DBA):** áp dụng phép lấy trung bình có trọng số tương tự cho *mọi vector trong cơ sở dữ liệu* cùng các láng giềng của nó **ngoại tuyến (offline)** trước khi có truy vấn **(S38)**.

Slide 39 (đánh số `2.5` trên slide; mục `2.4` bị bỏ qua trong đánh số của bộ slide) nêu năm biện pháp chống **trôi truy vấn thị giác**—chẳng hạn khi truy vấn một tòa nhà cổ mà 3 trong 5 ảnh đầu có chung bầu trời xanh và góc máy nhưng là tòa nhà khác, khiến truy vấn sau mở rộng bị kéo về `"ảnh trời xanh"` và vòng kế tiếp càng thêm nhiều bầu trời, làm trôi truy vấn tự khuếch đại **(S39)**:

| Biện pháp khắc phục | Ý tưởng |
| --- | --- |
| **Kiểm chứng trước khi mở rộng** | Kiểm chứng không gian, ngưỡng độ tương đồng, hoặc kiểm tra bằng VLM |
| **Đánh trọng số theo độ tin cậy** | $\alpha$QE: kết quả tương đồng yếu đóng góp rất ít |
| **Giữ neo $q_0$** | Luôn giữ hạng tử $q_0$ lớn (như $\alpha$ trong Rocchio) |
| **Dùng cấu trúc hai chiều** | Chỉ mở rộng bằng các ảnh có quan hệ $k$-reciprocal với truy vấn |
| **Thêm phản hồi thật** | Một vài lượt nhấp của người dùng kéo truy vấn trở lại đúng hướng |

Slide 39 kết lại bằng một đối chiếu súc tích: **QE thay đổi truy vấn; DBA thay đổi cơ sở dữ liệu; diffusion và $k$-reciprocal thay đổi độ đo tương đồng** **(S39)**.

> [!note] Bổ sung (Supplementary) — LAttQE, diffusion và xếp hạng lại $k$-reciprocal (được nhắc ở S35–S36, S39, S43, S84)
> Dù bộ slide chỉ nhắc tên **LAttQE**, **diffusion** và **$k$-reciprocal re-ranking** trong lộ trình Phần 02 và các bảng tổng hợp mà không có slide công thức riêng, định nghĩa chuẩn của chúng giải thích vì sao chúng khác QE/DBA:
> - **LAttQE (Learned Attention Query Expansion):** thay vì trọng số kinh nghiệm cố định $\operatorname{sim}(q, x_i)^\alpha$, một mô-đun self-attention nhẹ học cách tổng hợp truy vấn và top-$k$ láng giềng thành biểu diễn tinh chỉnh.
> - **Diffusion:** dựng trước đồ thị ái lực $k$-NN trên toàn kho và lan truyền độ tương đồng theo đường đi trên đồ thị (random walk / manifold ranking), giúp hai ảnh cùng đối tượng đạt điểm cao qua các ảnh cầu nối trung gian ngay cả khi cosine trực tiếp không lớn.
> - **Xếp hạng lại $k$-reciprocal:** chỉ xem $x$ là láng giềng đáng tin của $q$ nếu cả hai cùng nằm trong top-$k$ của nhau ($x \in \text{NN}_k(q)$ và $q \in \text{NN}_k(x)$), rồi so sánh độ chồng lấp Jaccard của tập láng giềng tương hỗ mở rộng. Cách này loại bỏ các "nút trục" (hub) một chiều thường gây trôi truy vấn.

> [!question]- Tự kiểm tra — phản hồi giả và xếp hạng lại
> Mỗi phương pháp thay đổi cái gì: mở rộng truy vấn (AQE / αQE), DBA, khuếch tán / k-reciprocal? *QE thay đổi **truy vấn** (lấy trung bình với các kết quả đầu; αQE đánh trọng số theo độ tương tự); DBA thay đổi **vectơ trong cơ sở dữ liệu** từ trước (offline); khuếch tán và k-reciprocal thay đổi **độ tương tự** nhờ một đồ thị láng giềng (S36–S40).* Làm sao ngăn trôi truy vấn? *Kiểm chứng hình học các kết quả đầu trước khi dùng (Total Recall), dùng ít láng giềng và đánh trọng số hợp lý (S36–S40).*

## 4. Tốc độ: vòng lặp phải khép lại dưới một giây (Phần 03)

Tìm kiếm tương tác thất bại nếu một vòng bị khựng—Slide 43 nhấn mạnh **chỉ một vòng chậm 5 giây là mất người dùng**, nên cần đo **độ trễ p95** **(S43)**. Các chỉ mục tìm kiếm lân cận gần đúng (ANN) giúp mỗi vòng phản hồi chạy nhanh **(S41)**:

| Họ chỉ mục | Ý tưởng | Tham số chính |
| --- | --- | --- |
| **IVF (tệp đảo ngược)** | Gom cụm $k$-means thô; chỉ tìm kiếm trong vài cụm gần nhất | `#clusters`, `nprobe` |
| **PQ (lượng tử hóa tích)** | Chia vector thành $m$ vector con, lượng tử hóa mỗi phần bằng codebook nhỏ; tính khoảng cách qua bảng tra cứu | $m$, số bit mỗi vector con |
| **HNSW** | Đồ thị lân cận nhiều tầng giống skip list; tìm kiếm tham lam từ tầng trên xuống | $M$, `efConstruction`, `efSearch` |
| **GPU (FAISS)** | Chọn top-$k$ song song, brute force và IVF-PQ trên GPU | Bộ nhớ GPU |

Về quy mô, FAISS dựng đồ thị $k$-NN độ chính xác cao trên **95 triệu ảnh YFCC100M trong 35 phút trên 4 GPU** (Johnson, Douze & Jégou, 2017) **(S41)**. Slide 42 trình bày sơ đồ HNSW của Malkov & Yashunin: tìm kiếm tham lam đi xuống từ tầng thưa trên cùng với bán kính đặc trưng giảm dần tới tầng đáy (`Layer=0`), còn heuristic chọn láng giềng giữ các liên kết xa giữa các cụm (`Cluster 1` sang `Cluster 2`) để đồ thị không bị cô lập **(S42)**.

**Hệ quả thiết kế cho thuật toán phản hồi (S43):** Không phải phương pháp RF nào cũng chạy trực tiếp được trên chỉ mục ANN **(S43)**:

| Phương pháp RF | Tạo ra một vector? | Chạy ANN trực tiếp? | Ghi chú |
| --- | --- | --- | --- |
| **Rocchio / Ide / $\alpha$QE** | Có | Có | Mỗi vòng là một truy vấn ANN mới |
| **Bộ phân loại tuyến tính ($w^\top x + b$)** | Có ($w$) | Có: tìm tích vô hướng cực đại (MIPS) | Phù hợp nhất cho RF hiện đại |
| **Tái đánh trọng số ($M$ đường chéo)** | Có, sau khi co giãn trục | Nếu co giãn cả truy vấn và dữ liệu; không thì xếp hạng lại | Ma trận $M$ đầy đủ cần phép biến đổi tuyến tính |
| **Kernel SVM, mô hình phi tuyến** | Không | Không | Chỉ áp dụng cho vài trăm mục đầu |
| **Diffusion, $k$-reciprocal** | Không | Không | Đồ thị tính sẵn; xếp hạng lại danh sách ngắn |
| **PicHunter (Bayes)** | Không | Không | Cập nhật niềm tin trên tập ứng viên thu hẹp dần |

Từ đó rút ra ba nguyên tắc kỹ thuật **(S43)**:
1. **Hai giai đoạn (Two stages):** ANN truy xuất vài nghìn ứng viên; các mô hình phi tuyến hoặc đồ thị tốn kém chỉ xếp hạng lại danh sách ngắn đó.
2. **Thu hẹp (Shrink):** giữ lại các ứng viên của vòng trước và hợp nhất với kết quả ANN mới.
3. **Đo p95:** thiết kế hệ thống bảo đảm độ trễ đuôi dưới 1 giây.

```mermaid
flowchart LR
    Q["Updated query q_t or linear weights w"] --> ANN["Stage 1: ANN index (IVF-PQ / HNSW / MIPS)"]
    ANN -->|"Top-K shortlist (e.g., 1,000 items)"| MERGE["Merge with previous round candidates"]
    MERGE --> RERANK["Stage 2: Expensive re-ranker (Kernel SVM / Diffusion / k-reciprocal / Bayes)"]
    RERANK -->|"Top 20–50 thumbnails (< 1s p95)"| UI["User display"]
```

> [!question]- Tự kiểm tra — tốc độ
> Phương pháp phản hồi nào chạy trực tiếp trên chỉ mục ANN (IVF, PQ, HNSW), phương pháp nào cần danh sách ứng viên hai giai đoạn? *Phương pháp cho ra một vectơ truy vấn (Rocchio, αQE, bộ dò tuyến tính) chạy trực tiếp trên chỉ mục; SVM phi tuyến, khuếch tán, k-reciprocal và PicHunter cần một danh sách ứng viên rồi xếp hạng lại (S41–S43).*

## 5. Phản hồi giàu thông tin hơn: thuộc tính, nét vẽ, vùng ảnh và văn bản (Phần 04)

Một bit nhị phân trên mỗi ảnh mang quá ít thông tin; người dùng muốn nói *"giống cái này, nhưng…"* **(S44)**. Slide 45 xếp các phương thức phản hồi theo thang biểu đạt: **Nhị phân (liên quan/không) $\to$ Thuộc tính tương đối $\to$ Nét vẽ $\to$ Vùng quan tâm $\to$ Văn bản tự do (CIR) $\to$ Hội thoại (Phần 05)** **(S45)**.

### 5.1 Thuộc tính tương đối, nét vẽ và giải thích theo vùng

- **Thuộc tính tương đối — WhittleSearch (Kovashka, Parikh & Grauman, *CVPR* 2012, Fig. 1) (S46):** Học một hàm xếp hạng $r_m(x) = w_m^\top x$ cho mỗi thuộc tính $m$ bằng RankSVM trên các cặp có thứ tự. Phản hồi dạng *"trang trọng hơn đôi này"* hoặc *"bóng hơn đôi này"* trở thành ràng buộc bất đẳng thức $r_m(x) > r_m(x_{\text{ref}})$ **(S46)**. Ảnh được xếp hạng theo số ràng buộc thỏa mãn, gọt dần tập ứng viên qua từng vòng—cho tốc độ và độ chính xác cao hơn phản hồi nhị phân, đồng thời gợi ra hướng học chủ động trên các cặp `(ảnh, thuộc tính)` **(S46)**.
- **Phản hồi nét vẽ tức thời (On-the-fly sketch feedback; Bhunia et al., *CVPR* 2020, Figs. 1–2) (S47–S48):** Thay vì đợi vẽ xong toàn bộ phác thảo, hệ thống truy vấn **ngay sau mỗi nét vẽ** nhằm đưa ảnh đúng vào top đầu với ít nét nhất, huấn luyện bằng học tăng cường (RL) với phần thưởng dựa trên thứ hạng xuyên suốt cả phiên vẽ **(S47)**. Khác với SBIR tĩnh, việc vẽ trở thành một quá trình tương tác: ở Fig. 1, khi mới hoàn thành **55% nét vẽ**, mô hình đã đưa ảnh giày mục tiêu vào top-5; Fig. 2 cho thấy thứ hạng đúng giảm rất nhanh theo tiến độ vẽ ($44 \to 11 \to 2 \to 3 \to 2 \to 1$ so với baseline $97 \to 79 \to 36 \to 27 \to 31 \to 18 \to 8 \to 3 \to 1$), nâng mạnh các đường cong `1/Rank` và `Ranking Percentile` ngay từ sớm **(S47–S48)**.
- **Vùng ảnh và giải thích độ tương đồng (Stylianou, Souvenir & Pless, *WACV* 2019, Fig. 1) (S49):** Với embedding gộp (pooled), độ tương đồng tổng thể phân rã được thành đóng góp từ các cặp vị trí không gian, tạo **bản đồ nhiệt (heat map)** chỉ rõ *vùng nào* quyết định sự trùng khớp và hỗ trợ truy vấn theo đối tượng/vùng **(S49)**. Các lựa chọn hiện đại dùng bản đồ chú ý CLIP/BLIP hoặc VLM giải thích bằng lời—giúp người dùng phản hồi trúng đích khi thấy chỗ hệ thống hiểu sai, trả lời trực tiếp phản đối thứ ba ở Phần 00 **(S49)**.

### 5.2 Phản hồi văn bản và Truy xuất ảnh kết hợp (CIR)

**Truy xuất ảnh kết hợp (Composed image retrieval — CIR)** nén phản hồi liên quan thành một câu duy nhất: $\text{Query} = (I_{\text{ref}}, T_{\text{mod}}) \to I_{\text{target}}$ **(S50)**. Ảnh tham chiếu $I_{\text{ref}}$ đóng vai trò *mẫu dương xấp xỉ*, còn văn bản chỉnh sửa $T_{\text{mod}}$ (ví dụ *"Make it red, remove the collar"* trong Fashion IQ, Wu et al., *CVPR* 2021) nêu rõ **hướng thay đổi** mà Rocchio vốn phải đoán mò từ các mẫu dương/âm **(S50)**.

Slide 51 tóm tắt năm họ phương pháp CIR chính **(S51)**:

| Họ phương pháp | Ý tưởng | Ví dụ |
| --- | --- | --- |
| **Kết hợp có học (có giám sát)** | Học $f(I_{\text{ref}}, T_{\text{mod}})$ gần embedding đích | **TIRG** (Vo et al., *CVPR* 2019): văn bản biến đổi đặc trưng ảnh qua phần dư có cổng |
| **Kết hợp trên CLIP** | Tinh chỉnh CLIP theo tác vụ, rồi dùng Combiner có học | **CLIP4Cir** (Baldrati et al., *CVPRW* 2022) |
| **Zero-shot: nghịch đảo văn bản** | Ánh xạ ảnh tham chiếu thành pseudo-word rồi điền vào câu | **Pic2Word** (Saito et al., *CVPR* 2023), **SEARLE** (Baldrati et al., *ICCV* 2023) |
| **Không cần huấn luyện qua ngôn ngữ** | VLM sinh chú thích $\to$ LLM sửa chú thích $\to$ tìm kiếm text-to-image | **CIReVL** (Karthik et al., *ICLR* 2024) |
| **Khuếch tán trong không gian embedding** | Xem CIR là chỉnh sửa có điều kiện embedding tham chiếu | **CompoDiff** (Gu et al., *TMLR* 2024) |

Ba phương pháp tiêu biểu được phân tích trực quan **(S52–S54)**:

- **Pic2Word (Saito et al., *CVPR* 2023, Fig. 2) (S52):** Một mạng ánh xạ $f_M$ được huấn luyện **chỉ bằng ảnh** (dùng contrastive loss giữa đặc trưng ảnh đóng băng $v$ và đặc trưng văn bản đóng băng $p$ của mẫu `"A photo of [s]"`). Khi truy vấn, pseudo-token được điền vào câu `"a photo of [token], in a pool"` qua bộ mã hóa văn bản đóng băng để tìm trong chỉ mục ảnh **(S52)**.
- **CIReVL (Karthik, Roth, Mancini & Akata, *ICLR* 2024, Fig. 1) (S53):** Bộ sinh chú thích tạo $c_q = \Psi_C(Q)$ (*"There are two teddy bears sitting on the sidewalk"*), một LLM chỉnh sửa theo prompt $p$ và câu điều chỉnh $t$ thành $c_q^t = \Psi_R(p \circ c_q \circ t)$ (*"One teddy bear, bigger in size, sits next to a trash can on the sidewalk"*), và bộ truy xuất CLIP đóng băng trả về:

$$
I_q^t = \arg\max_{I \in \mathcal{D}} \frac{\Psi_I(I)^\top \Psi_T(c_q^t)}{\|\Psi_I(I)\| \cdot \|\Psi_T(c_q^t)\|}
$$

Mọi bước trung gian đều là văn bản đọc hiểu được và từng mô-đun có thể thay thế mà không cần huấn luyện lại, nhưng nếu bộ sinh chú thích bỏ sót chi tiết thì LLM không thể sửa được **(S53)**.
- **CompoDiff (Gu et al., *TMLR* 2024, Fig. 1) (S54):** Xem CIR như chỉnh sửa embedding tham chiếu bằng mô hình khuếch tán ẩn huấn luyện trên **SynthTriplets18M** (18,8 triệu bộ ba tổng hợp). Điểm nổi bật là hỗ trợ **văn bản phủ định** (ví dụ `-"France"`, `-"Multiple Balloon"`) và **mặt nạ không gian** $c_M$, biểu đạt được cả *"muốn"* lẫn *"không muốn"* theo đúng tinh thần RF **(S54)**.

## 6. Truy xuất hội thoại và tác tử (Phần 05)

### 6.1 Truy xuất dựa trên hội thoại và Drill-down

**Truy xuất ảnh tương tác dựa trên hội thoại (Dialog-based Interactive Image Retrieval; Guo et al., *NeurIPS* 2018, Figs. 1–2) (S56–S57):** So với RF 1-bit (`Negative`/`Positive`) hay thuộc tính từ vựng cố định (`More open`), phản hồi hội thoại cho phép người dùng diễn đạt bằng ngôn ngữ tự nhiên (ví dụ *"Unlike the provided image, the one I want has an open back design with suede texture"*) **(S56)**. Bên trong trình quản lý hội thoại **(S57)**:
- **Response Encoder** gộp ảnh ứng viên $a_t$ (CNN + MLP) và câu của người dùng $o_t$ (bộ mã hóa văn bản) thành vector $x_t$;
- **State Tracker** (GRU + MLP) tích hợp các lượt thành vector trạng thái truy vấn $s_t$;
- **Candidate Generator** lấy láng giềng gần nhất ($K$-NN) bằng lấy mẫu ngẫu nhiên (khi huấn luyện) hoặc tham lam (khi kiểm thử), huấn luyện đầu-cuối bằng **học tăng cường** thưởng theo mức cải thiện thứ hạng với sự hỗ trợ của **trình mô phỏng người dùng** (bộ sinh chú thích tương đối) nhằm tránh tốn kém hội thoại người thật **(S57)**.

**Drill-down (Tan et al., *NeurIPS* 2019, Fig. 1) (S58):** Với cảnh phức tạp, mỗi lượt bổ sung một cụm từ mô tả một vùng hoặc một đối tượng ($U_1$: *"A group of people posing in the pic"*, $U_2$: *"They are standing in a park"*, $U_3$: *"There is a bride among them"*). Thay vì lấy trung bình mọi lượt thành một vector—làm mất thông tin đa mode như cảnh báo ở Phần 00—Drill-down duy trì **nhiều vector trạng thái**, mỗi vector tự do theo dõi một phần của khung cảnh **(S58)**.

### 6.2 LLM đóng vai người hỏi: ChatIR, PlugIR và các câu hỏi thiết kế

- **ChatIR (Levy, Ben-Ari, Darshan & Lischinski, *NeurIPS* 2023, Fig. 1) (S59):** Đảo chiều chủ động để **hệ thống hỏi** và người dùng trả lời: một LLM **Questioner** $G$ sinh câu hỏi làm rõ (ví dụ *"what color is the light?"*, *"what time of day?"*, *"how many lanes?"*) dựa trên lịch sử hội thoại, còn bộ truy xuất ảnh $F$ cập nhật kết quả. Thử nghiệm với một VLM trả lời (được nhìn ảnh đích), ChatIR đạt **tỉ lệ thành công trên 78% sau 5 vòng trong tập 50K ảnh** **(S59)**.
- **PlugIR (Lee et al., *ACL* 2024, Fig. 1) (S60):** Hoạt động **không cần tinh chỉnh (no fine-tuning)**: một **Reconstructor** viết lại ngữ cảnh hội thoại $C_t$ thành truy vấn giống chú thích $D_t$ cho bộ truy xuất có sẵn; cặp **Questioner + Filter** trích xuất thông tin các ứng viên hiện tại để hỏi câu bám sát ứng viên và lọc bỏ câu dư thừa; và độ đo **BRI** đánh giá chất lượng xếp hạng tích phân trên toàn bộ cuộc hội thoại nhiều lượt **(S60)**.

Slide 61 đặt ra ba **câu hỏi thiết kế** cốt lõi cho truy xuất hội thoại **(S61)**:

$$
Q^* = \arg\max_Q \left[ H(T) - \sum_a P(a \mid Q) \cdot H(T \mid Q, a) \right]
$$

1. **Hỏi gì (What to ask):** chọn câu hỏi $Q^*$ tối đa hóa **lượng thông tin thu được kỳ vọng (expected information gain)** về mục tiêu $T$—chia đôi tập ứng viên đều nhau giống trò "20 câu hỏi" và giống SVM-Active chọn ảnh gần biên **(S61)**.
2. **Hiển thị gì (What to show):** cân bằng giữa ảnh tốt nhất và ảnh đa dạng (tính đa dạng giúp lộ ra chỗ hệ thống hiểu sai) **(S61)**.
3. **Khi nào dừng (When to stop):** dừng khi thông tin kỳ vọng của câu hỏi kế tiếp không đáng công sức người dùng bỏ ra **(S61)**.

Rủi ro gồm việc hệ thống hỏi những câu người dùng không thể trả lời (*"logo có bao nhiêu chữ cái?"*) và trình mô phỏng dùng VLM vốn kiên nhẫn hơn người thật rất nhiều **(S61)**.

### 6.3 Tìm kiếm tác tử (Agentic search): MMSearch

**MMSearch (Jiang et al., *ICLR* 2025, Figs. 1–2) (S62–S63):** Đánh giá các mô hình đa phương thức lớn (LMM) như công cụ tìm kiếm bằng **300 truy vấn thu thập thủ công trên 14 lĩnh vực con** thuộc hai nhóm **tin tức mới nhất** và **tri thức hiếm** (tránh trùng lặp với dữ liệu huấn luyện) **(S62)**. GPT-4o cùng quy trình `MMSearch-Engine` đạt kết quả cao nhất, vượt Perplexity Pro đầu-cuối, dù phân tích lỗi cho thấy LMM vẫn còn gặp nhiều khó khăn **(S62)**. Điểm đáng chú ý là tác tử tự vận hành vòng lặp phản hồi liên quan qua ba vòng **(S63)**:

| Bước trong quy trình | Tác tử LMM làm gì | Khái niệm tương ứng trong bài |
| --- | --- | --- |
| **Vòng 1: Requery** | Xem ảnh/truy vấn đầu vào + ảnh chụp Google Lens, viết truy vấn tìm kiếm mới | Biến đổi truy vấn (Phần 00) |
| **Vòng 2: Rerank** | Đọc top-$K$ đoạn trích/ảnh thu nhỏ và chọn `<Website 2>` | Xếp hạng lại (Phần 02) |
| **Vòng 3: Summarization** | Thu thập nội dung gọn và tổng hợp câu trả lời cuối | Phản hồi giả, do mô hình tự đánh giá |

## 7. Tìm kiếm video tương tác, lifelog và trí nhớ góc nhìn thứ nhất (Phần 06)

Với video, tính tương tác là bắt buộc: mỗi giờ có **hàng nghìn cảnh quay (shots)** nên một truy vấn đơn lẻ hầu như không thể đưa đúng khoảnh khắc lên hạng 1; trí nhớ con người vốn **rời rạc** (*"Một người đàn ông mặc áo đỏ, rồi cảnh chuyển ra bãi biển"*); và các cuộc thi trực tiếp đo đồng thời độ chính xác lẫn thời gian với con người điều khiển trực tiếp **(S65)**.

- **Video Browser Showdown (VBS) (S66):** Thi đấu ba tác vụ chạy đua thời gian: **Visual KIS** (chiếu một đoạn ngắn $\to$ tìm lại đúng phân đoạn thật nhanh), **Textual KIS** (mô tả được hé lộ dần $\to$ tìm phân đoạn mà không hề được xem), và **AVS** (tìm kiếm video ad-hoc $\to$ tìm càng nhiều cảnh khớp chủ đề càng tốt). Bài học từ kỳ VBS thứ 11 (Lokoč et al., *Multimedia Systems* 2023) là dù embedding liên kết như CLIP kết hợp giao diện tương tác rất mạnh, **người dùng và cách họ đặt truy vấn vẫn làm thay đổi kết quả**—chỉ có mô hình tốt thôi là chưa đủ **(S66)**.
- **Lifelog Search Challenge (LSC) (S67–S68):** Tìm kiếm khoảnh khắc trong nhiều tháng ảnh từ camera đeo người kèm siêu dữ liệu từng phút (sinh trắc học, vị trí, hoạt động), khái niệm thị giác và OCR trên các tác vụ KIS, ad-hoc và hỏi đáp; xu hướng 2018–2024 chuyển từ quy trình khái niệm–siêu dữ liệu sang embedding và LLM, nhấn mạnh vai trò thiết kế giao diện (Gurrin et al., 2019; Tran et al., *IEEE Access* 2025) **(S67)**. Slide 68 dẫn Bảng 1 (tác vụ LSC'20 Task 1): trong giới hạn **300 giây** (nộp sai bị trừ điểm), cứ mỗi **30 giây** lại thêm một gợi ý (`0s` lắp máy tính sáng thứ Sáu $\to$ `30s` tại bàn $\to$ `60s` nền xanh dương $\to$ `90s` sách hướng dẫn $\to$ `120s` áp phích chữ Hán $\to$ `150s` Đại học Thành phố Dublin năm 2015)—giống hệt các vòng phản hồi văn bản liên tiếp từ người giao nhiệm vụ **(S68)**.
- **Kiến trúc chung của hệ thống tìm kiếm video tương tác (S69):** Gồm năm giai đoạn:
  1. **Lập chỉ mục ngoại tuyến:** phát hiện ranh giới cảnh, khung hình khóa (keyframes), embedding CLIP, OCR, ASR, thẻ đối tượng/màu sắc, chỉ mục ANN và văn bản;
  2. **Truy vấn ban đầu:** văn bản, ảnh mẫu, nét vẽ, bộ lọc siêu dữ liệu (ngày, kênh, chữ trên màn hình);
  3. **Truy vấn theo thời gian (Temporal query):** *"Sự kiện A, rồi đến sự kiện B"* (được ghi chú ở S69);
  4. **Duyệt & phản hồi:** lưới kết quả, bản đồ SOM, ngữ cảnh video quanh khung hình khóa, với các mẫu dương cập nhật truy vấn qua Rocchio, Bayes hoặc *"tìm thêm ảnh giống thế này"*;
  5. **Nộp kết quả & ghi nhật ký:** lưu nhật ký tương tác để phân tích hậu kiểm và cải thiện hệ thống **(S69)**.

> [!note] Bổ sung (Supplementary) — SOM-Hunter và truy vấn theo thời gian (được nhắc ở S33, S69, S84)
> Dù slide tiếp theo ngay sau S69 chuyển sang Ego4D mà không có slide riêng về truy vấn thời gian, các hệ thống VBS/LSC tiêu biểu như **SOM-Hunter** và **Vortex** (liệt kê ở S33 và S84) kết hợp cập nhật niềm tin Bayes trên các cảnh quay (tương tự PicHunter) với **bản đồ tự tổ chức (Self-Organizing Map — SOM)** sắp xếp các ứng viên đa dạng về thị giác lên lưới 2-D—giải quyết trực tiếp căng thẳng khám phá–khai thác. Truy vấn thời gian (*"Sự kiện A, rồi sự kiện B"*) đối chiếu các cặp khung hình khóa theo đúng thứ tự trong một khoảng thời gian giới hạn $\Delta t$.

- **Trí nhớ góc nhìn thứ nhất và trí nhớ sự kiện (S70–S71):** **Ego4D** (Grauman et al., *CVPR* 2022) thu thập **3.670 giờ** video đời sống liên tục từ 931 người tham gia tại 74 địa điểm thuộc 9 quốc gia **(S70)**. Bài toán trí nhớ sự kiện (*"Tôi nhìn thấy chìa khóa lần cuối ở đâu?"*) gồm ba dạng truy vấn **(S71)**:

| Loại truy vấn | Đầu vào $\to$ đầu ra |
| --- | --- |
| **Truy vấn ngôn ngữ tự nhiên (NLQ)** | *"Cái kéo ở đâu lần cuối?"* $\to$ khoảng thời gian trả lời câu hỏi |
| **Truy vấn thị giác (VQ)** | Ảnh một đồ vật $\to$ lần xuất hiện gần nhất, định vị trong không gian 2-D / 3-D |
| **Truy vấn khoảnh khắc (MQ)** | Tên một hoạt động $\to$ mọi phân đoạn diễn ra hoạt động đó |

Các bộ chuẩn luồng dữ liệu mới hơn như **S-EMBER** truy xuất trên dòng video liên tục gần với trợ lý kính thông minh thực tế, nơi bài toán định vị thời gian (temporal grounding) vẫn là hướng nghiên cứu mở **(S71)**.

## 8. Vượt ra ngoài truy xuất: sinh ảnh, RAG và hệ gợi ý (Phần 07)

### 8.1 Truy xuất hay sinh ảnh, RAG đa phương thức và VQA dựa trên tri thức

Slide 73 đối chiếu khi nào nên **truy xuất** và khi nào nên **sinh ảnh** **(S73)**:

| Tình huống | Truy xuất hay sinh ảnh? |
| --- | --- |
| Cần ảnh thật làm bằng chứng (tin tức, pháp lý, y tế) | **Truy xuất:** ảnh sinh ra không phải bằng chứng |
| Ảnh cá nhân (album, lifelog) | **Truy xuất:** không mô hình nào biết ảnh riêng của bạn |
| Một sản phẩm thật để mua | **Truy xuất:** phải trỏ tới thứ có thật |
| Bản quyền và nguồn gốc | **Truy xuất:** biết rõ tác giả và giấy phép |
| Minh họa một ý tưởng chưa từng tồn tại | **Sinh ảnh** |
| Thực thể hiếm, chi tiết văn hóa | **Cả hai:** truy xuất ảnh tham chiếu, rồi mới sinh |

Truy xuất giúp quá trình sinh trở nên trung thực, và chỉnh sửa ảnh trở thành một dạng phản hồi **(S74)**:
- **Re-Imagen** (Chen, Hu, Saharia & Cohen, *ICLR* 2023) truy xuất các cặp `(ảnh, văn bản)` liên quan từ kho tri thức đa phương thức làm tư liệu tham chiếu và điều khiển quá trình sinh bằng classifier-free guidance xen kẽ—đặc biệt hữu ích cho thực thể hiếm và chi tiết văn hóa bản địa (ví dụ sinh món ăn hay trang phục truyền thống Việt Nam chính xác cần ảnh tham chiếu thật) **(S74)**.
- **Sinh trước – truy xuất sau (Generate-then-retrieve):** sinh một ảnh "tưởng tượng" từ mô tả rồi dùng chính ảnh đó làm truy vấn ảnh (như CompoDiff thực hiện ở mức embedding) **(S74)**.
- **Chỉnh sửa như phản hồi:** tô sửa (inpaint) hoặc chỉnh thuộc tính trên ảnh vừa sinh thay cho việc chọn ảnh có sẵn chính là RF trong không gian sinh **(S74)**.

**VQA dựa trên tri thức và Encyclopedic VQA (S75–S76):**
- **InfoSeek** (Chen et al., *EMNLP* 2023) tập trung các câu hỏi tìm kiếm thông tin mà kiến thức thông thường không trả lời được (ví dụ *"Ai thiết kế tòa nhà này?"* $\to$ Antonio Barluzzi, *"Tòa nhà này xây năm nào?"* $\to$ 1955). Trong khi **70,8%** câu hỏi OK-VQA có thể được người trưởng thành trả lời không cần công cụ tìm kiếm, tỉ lệ này tụt xuống **4,4%** trên InfoSeek, và các mô hình mạnh (PaLI-X, BLIP-2) gặp khó nếu thiếu tinh chỉnh/truy xuất **(S75)**.
- **Encyclopedic VQA** (Mensink et al., *ICCV* 2023; 221 nghìn cặp hỏi–đáp, ~1 triệu mẫu VQA, kho tri thức Wikipedia) chứng minh **chất lượng truy xuất là nút thắt cổ chai** **(S76)**:
  - **13,0%** độ chính xác: PaLI, không truy xuất;
  - **48,8%** độ chính xác: nguyên mẫu tăng cường truy xuất tự động;
  - **87,0%** độ chính xác: truy xuất hoàn hảo giả định (oracle), một bước (single-hop).

### 8.2 Phản hồi ngầm ở quy mô Web

Ở quy mô Web, lượt nhấp chuột đóng vai trò phản hồi ngầm liên tục **(S77)**:
- **Clickture** (Hua et al., *ACM MM* 2013) lưu lại một năm nhật ký của công cụ tìm kiếm ảnh thương mại (**40 triệu ảnh**, **73,6 triệu truy vấn khác nhau**), xem số lượt nhấp trên cặp `(truy vấn, ảnh)` là gợi ý liên quan—hiện không còn được phân phối theo chính sách lưu giữ dữ liệu người dùng **(S77)**.
- **Lượt nhấp $\neq$ tính liên quan:** lượt nhấp chịu **thiên kiến vị trí** (góc trên bên trái lưới ảnh), ảnh thu nhỏ bắt mắt và độ phổ biến, do đó các **mô hình lượt nhấp (click models)** phải tách biệt giữa *"đã nhìn thấy"* và *"đánh giá là liên quan"* **(S77)**.
- **Luồng video ngắn (Short-video feeds):** lướt bỏ qua, thời gian dừng xem, xem lại và lưu là vòng lặp RF không bao giờ dứt; vì hệ thống chỉ học từ chính những gì nó đã chọn hiển thị, nó tạo ra **bong bóng lọc (filter bubbles)**—phiên bản quy mô lớn của hiện tượng hội tụ cục bộ ở Phần 00 **(S77)**.

## 9. Đánh giá, trách nhiệm và tổng kết (Phần 08)

### 9.1 Cái bẫy đánh giá, các độ đo và nghiên cứu người dùng

**Cái bẫy đánh giá (S79):** Sau phản hồi, những ảnh người dùng vừa đánh dấu liên quan đương nhiên nhảy lên đầu bảng, khiến precision thô trông cao hơn dù hệ thống không hề tìm thêm được gì mới **(S79)**. Quy tắc **tập phần dư (residual collection)** của Salton & Buckley (*JASIS* 1990) loại bỏ toàn bộ các mục đã được đánh giá trước khi tính điểm để thấy lợi ích thực sự của phản hồi—và quy tắc này vẫn giữ nguyên giá trị cho ảnh **(S79)**.

> [!example]- Bổ sung (Supplementary) — Lời giải mục "Check yourself" ở Slide 79 (tính $P$ phần dư cho ví dụ CLIP ở Phần 00)
> Slide 79 hỏi: *"Trong ví dụ minh họa ở Phần 1 [chỉ ví dụ Vòng 0 / Vòng 1 ở Phần 00, **S10–S11**], hãy tính lại precision sau khi loại bỏ các ảnh đã đánh dấu. Bao nhiêu 'mức tăng' còn lại?"*
> - **Vòng 0 (S10):** Người dùng xem 8 ảnh và đánh dấu 5 ảnh (2 dương: #2 đường ven biển, #8 vách đá ven biển; 3 âm: #1 đường phố, #3 thuyền đỏ, #7 đám đông bãi biển), để trống 3 ảnh (không ảnh nào là xe cổ đỏ bên biển: bảo tàng, xe xanh dương, xe xám). Precision thô $P@8 = 2/8 = 0{,}25$.
> - **Vòng 1 (S11):** Top-8 thô có 5 ảnh liên quan ($P@8 = 5/8 = 0{,}625$, mức tăng bề ngoài $+0{,}375$). Khi loại bỏ 5 ảnh đã đánh dấu ở Vòng 0, trong top-8 Vòng 1 còn lại 6 ảnh chưa từng đánh giá (#3 xe mui trần bãi biển, #4 cầu tàu hoàng hôn, #5 bãi đỗ ven biển, #6 xe xanh dương, #7 bảo tàng, #8 đường rừng), trong đó có **3** ảnh liên quan mới phát hiện (#3, #4, #5). Vậy **precision phần dư $P@6 = 3/6 = 0{,}50$** (tăng thực chất so với $0/3 = 0{,}00$ của nhóm chưa đánh dấu ở Vòng 0, chứng minh Rocchio thật sự khám phá thêm ảnh liên quan mới chứ không chỉ đẩy 2 ảnh dương đã biết lên hạng 1–2!).

Slide 80 tổng hợp **cách đo lường hệ thống tương tác** **(S80)**:

| Độ đo / phương pháp | Đo lường cái gì | Ghi chú |
| --- | --- | --- |
| **Precision@K, mAP mỗi vòng (phần dư)** | Chất lượng sau từng vòng phản hồi | Loại bỏ ảnh đã đánh dấu |
| **Hits@K / thứ hạng mục tiêu mỗi lượt** | Mục tiêu đã lọt vào top-$K$ chưa? | Dùng trong ChatIR |
| **BRI** | Chất lượng xếp hạng tích phân trên toàn cuộc hội thoại | Đề xuất trong PlugIR; thưởng cho việc tìm thấy sớm |
| **Recall@K, Recall_subset, mAP@K** | Chất lượng CIR một lần | CIRR, CIRCO |
| **Thời gian tìm thấy, số thao tác** | Chi phí người dùng thực tế | Độ đo chính của VBS, LSC, AIC |
| **Điểm thi đấu (Competition score)** | Tốc độ và độ chính xác; nộp sai bị phạt | Gắn chặt với thiết kế giao diện |

**Người dùng mô phỏng vs. người dùng thật (S81):**

| Khía cạnh | Người dùng mô phỏng | Nghiên cứu người dùng thật |
| --- | --- | --- |
| **Điểm mạnh** | Rẻ, lặp lại được, chạy hàng nghìn phiên | Hành vi thật: mệt mỏi, sai sót, chiến lược cá nhân |
| **Điểm yếu** | Có thể quá kiên nhẫn hoặc biết quá nhiều; phụ thuộc chất lượng mô phỏng | Tốn kém, ít mẫu, khó lặp lại y nguyên |
| **Dùng khi** | Phát triển và so sánh nhanh | Kiểm chứng cuối cùng, các cuộc thi |

Slide 81 nêu một câu hỏi tự kiểm quan trọng: *nếu cùng một VLM đóng vai trò vừa là người trả lời mô phỏng vừa là một phần của hệ thống truy xuất, ta có thể tin kết quả đánh giá đó không?* **(S81)**

### 9.2 Thiên kiến thuật toán, quyền riêng tư và bảng tổng kết

- **Khuếch đại thiên kiến (Kay, Matuszek & Munson, *CHI* 2015) (S82):** Khi đối chiếu kết quả tìm kiếm ảnh nghề nghiệp với thống kê lao động của Cục Thống kê Lao động Hoa Kỳ (BLS), nhóm tác giả phát hiện **sự phóng đại định kiến** và **thiếu hụt đại diện nữ giới có hệ thống**. Người xem đánh giá các kết quả hợp định kiến cao hơn, và việc thay đổi tỉ lệ giới tính trong kết quả tìm kiếm làm dịch chuyển nhận thức của người xem về thực tế **(S82)**. Nếu người dùng nhấp vào ảnh mang định kiến nhiều hơn, hệ thống chạy bằng phản hồi sẽ học và **khuếch đại** thiên kiến đó; đa dạng hóa kết quả giúp cả khám phá lẫn công bằng **(S82)**.
- **Quyền riêng tư và quyền được lãng quên (S83):** Dữ liệu lifelog và video góc nhìn thứ nhất cực kỳ nhạy cảm (người lạ trong khung hình, vị trí, thói quen, sức khỏe; Ego4D là ví dụ thu thập có đồng thuận và khử định danh), còn nhật ký nhấp chuột như Clickture bị ngừng phát hành theo chính sách lưu trữ dữ liệu. Xóa một ảnh khỏi chỉ mục thì dễ, nhưng xóa những gì mô hình đã học từ ảnh đó (trong DBA, tinh chỉnh trọng số hay mô hình RF dài hạn) lại rất khó và đòi hỏi **machine unlearning** **(S83)**.

Slide 84 đúc kết toàn bộ bài giảng trong **một bảng tổng hợp** **(S84)**:

| Hình thức phản hồi | Cơ chế | Ví dụ |
| --- | --- | --- |
| **Nhị phân** | Dịch chuyển truy vấn, tái đánh trọng số, phân loại, Bayes, học chủ động | Rocchio, Ide, MARS, MindReader, SVM-Active, PicHunter |
| **Không phản hồi (giả)** | Mở rộng truy vấn, xếp hạng lại trên đồ thị | Total Recall, $\alpha$QE, DBA, LAttQE, diffusion, $k$-reciprocal |
| **Thuộc tính tương đối** | Ràng buộc thứ tự | WhittleSearch |
| **Nét vẽ / vùng ảnh** | Truy vấn tăng dần, độ nổi bật tương đồng | On-the-fly SBIR, similarity saliency |
| **Một câu văn bản** | Truy xuất kết hợp (CIR) | TIRG, CLIP4Cir, Pic2Word, SEARLE, CIReVL, CompoDiff |
| **Hội thoại** | Trình mô phỏng người dùng, LLM đặt câu hỏi | Dialog IIR, Drill-down, ChatIR, PlugIR |
| **Tương tác video** | Bayes + hiển thị SOM, truy vấn theo thời gian | SOM-Hunter, Vortex, các hệ thống VBS / LSC / AIC |
| **Hành vi ngầm** | Mô hình lượt nhấp, hệ gợi ý | Clickture, luồng video ngắn |
| **Tác tử (Agent)** | Truy vấn lại, xếp hạng lại, tóm tắt | MMSearch |

**Thông điệp cốt lõi (S85):** *Phản hồi liên quan không biến mất. Nó dịch chuyển từ cú nhấp chuột của người dùng sang ngôn ngữ, sang hành vi, và sang các tác tử.* **(S85)**

> [!question]- Tự kiểm tra — đánh giá
> Vì sao precision sau phản hồi gây hiểu lầm, và sửa thế nào? *Những ảnh người dùng đã đánh dấu liên quan tự động lên đầu; hãy đo trên **tập còn lại (residual collection)**, loại bỏ các mục đã được đánh giá (S9, S79).* Nêu một rủi ro khi đánh giá bằng người dùng mô phỏng. *Một mô hình thị giác–ngôn ngữ đóng vai người dùng có thể kiên nhẫn một cách phi thực tế, và nếu cùng họ mô hình với hệ thống thì việc đánh giá thành vòng lặp tự xác nhận (S81).*

## 10. Bổ sung (Supplementary) — Thuật toán RF tương tác bằng Python

Đoạn mã Python độc lập dưới đây chỉ dùng thư viện chuẩn (`math`) để minh họa năm cơ chế cốt lõi trong bài giảng trên các ví dụ thử nghiệm tất định: (1) biến đổi Rocchio trên văn bản và cắt ngưỡng âm **(S16)**, (2) Rocchio trên embedding chuẩn hóa so với Ide Dec-Hi **(S21–S22)** kèm đánh giá phần dư **(S79)**, (3) hiện tượng trôi truy vấn khi dùng phản hồi giả AQE và $\alpha$QE **(S38–S39)**, (4) kiểm tra láng giềng $k$-reciprocal hai chiều **(S39)**, và (5) cập nhật hậu nghiệm Bayes của PicHunter với mô hình người dùng softmin **(S31)**.

```python
import math


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def normalize(a):
    n = math.sqrt(dot(a, a))
    return [x / n for x in a] if n > 0 else list(a)


def add(a, b, scale=1.0):
    return [x + scale * y for x, y in zip(a, b)]


def mean_vec(vecs):
    return [sum(v[i] for v in vecs) / len(vecs) for i in range(len(vecs[0]))]


# 1. Text Rocchio example (slide 16): [jaguar, car, speed, animal]
q0_txt = [1.0, 0.0, 0.0, 0.0]
d1_rel = [0.5, 0.8, 0.3, 0.0]
d2_non = [0.6, 0.0, 0.2, 0.9]
q1_raw = [q0_txt[i] + d1_rel[i] - d2_non[i] for i in range(4)]
q1_clip = [max(0.0, x) for x in q1_raw]
print("Text q0+d1-d2:", [round(x, 2) for x in q1_raw], "clipped:", [round(x, 2) for x in q1_clip])

# 2. Embedding Rocchio vs Ide Dec-Hi + Residual Eval (slides 10-12, 21-22, 79)
# Semantic axes: [red, vintage_car, sea, boat_or_crowd]
docs = {
    "sea_car_1": normalize([0.85, 0.90, 0.80, 0.00]),
    "sea_car_2": normalize([0.75, 0.95, 0.70, 0.00]),
    "sea_car_3": normalize([0.65, 1.00, 0.65, 0.00]),
    "red_boat": normalize([0.95, 0.00, 0.90, 0.80]),
    "crowd_red": normalize([0.95, 0.05, 0.85, 0.70]),
    "city_car": normalize([0.85, 0.60, 0.00, 0.00]),
}
q0 = normalize([0.90, 0.35, 0.85, 0.25])  # ambiguous text query ("red", "sea", "car")
rank0 = sorted(docs, key=lambda k: dot(q0, docs[k]), reverse=True)

relevant = {"sea_car_1", "sea_car_2", "sea_car_3"}
non_rel = {"red_boat", "crowd_red", "city_car"}
marked_r0 = {"sea_car_1", "red_boat", "crowd_red"}

Dr = [docs["sea_car_1"]]
Dn = [docs["red_boat"], docs["crowd_red"]]
q_roc = normalize(add(add(q0, mean_vec(Dr), 0.75), mean_vec(Dn), -0.15))
top_nonrel = next(k for k in rank0 if k in non_rel)
q_ide = normalize(add(add(q0, docs["sea_car_1"], 1.0), docs[top_nonrel], -1.0))

rank_roc = sorted(docs, key=lambda k: dot(q_roc, docs[k]), reverse=True)
rank_ide = sorted(docs, key=lambda k: dot(q_ide, docs[k]), reverse=True)

raw_p3_r0 = sum(k in relevant for k in rank0[:3]) / 3
raw_p3_roc = sum(k in relevant for k in rank_roc[:3]) / 3
res_roc = [k for k in rank_roc if k not in marked_r0]
res_p2_roc = sum(k in relevant for k in res_roc[:2]) / 2
print("Round 0 top-3:", rank0[:3], f"P@3={raw_p3_r0:.2f}")
print("Rocchio top-3:", rank_roc[:3], f"raw P@3={raw_p3_roc:.2f} | residual P@2={res_p2_roc:.2f}")
print("Ide Dec-Hi top-3 (sub", top_nonrel + "):", rank_ide[:3])

# 3. Pseudo feedback (AQE vs alpha-QE, alpha=3) drifts when top-3 is mostly wrong (slides 38-39)
top3 = rank0[:3]
q_aqe = q0[:]
q_aqe3 = q0[:]
for k in top3:
    sim = max(0.0, dot(q0, docs[k]))
    q_aqe = add(q_aqe, docs[k], 1.0)
    q_aqe3 = add(q_aqe3, docs[k], sim ** 3.0)
q_aqe = normalize(q_aqe)
q_aqe3 = normalize(q_aqe3)
print("AQE top-3:", sorted(docs, key=lambda k: dot(q_aqe, docs[k]), reverse=True)[:3])
print("alphaQE(3) top-3:", sorted(docs, key=lambda k: dot(q_aqe3, docs[k]), reverse=True)[:3])


# 4. Two-way k-reciprocal neighbor check (slide 39)
def nn_k(name, k=2):
    return [o for o in sorted(docs, key=lambda o: dot(docs[name], docs[o]), reverse=True) if o != name][:k]


for src in ("sea_car_1", "city_car"):
    nns = nn_k(src, 2)
    rec = [x for x in nns if src in nn_k(x, 2)]
    print(f"NN_2({src})={nns} | reciprocal={rec}")

# 5. PicHunter Bayesian update (slide 31) with softmin user model
sigma = 0.4
names = list(docs.keys())
post = {k: 1.0 / len(names) for k in names}
for rnd, display in enumerate([["red_boat", "sea_car_1", "city_car"], ["sea_car_2", "sea_car_3", "crowd_red"]], 1):
    picked = min(
        display,
        key=lambda d: math.sqrt(dot(add(docs[d], docs["sea_car_3"], -1.0), add(docs[d], docs["sea_car_3"], -1.0))),
    )
    for x in names:
        exps = {
            d: math.exp(-math.sqrt(dot(add(docs[d], docs[x], -1.0), add(docs[d], docs[x], -1.0))) / sigma)
            for d in display
        }
        post[x] *= exps[picked] / sum(exps.values())
    z = sum(post.values())
    post = {x: p / z for x, p in post.items()}
    best = max(post, key=post.get)
    print(f"PicHunter R{rnd} picked={picked} -> MAP={best} (P={post[best]:.3f})")
# Text q0+d1-d2: [0.9, 0.8, 0.1, -0.9] clipped: [0.9, 0.8, 0.1, 0.0]
# Round 0 top-3: ['crowd_red', 'sea_car_1', 'red_boat'] P@3=0.33
# Rocchio top-3: ['sea_car_1', 'sea_car_2', 'sea_car_3'] raw P@3=1.00 | residual P@2=1.00
# Ide Dec-Hi top-3 (sub crowd_red): ['sea_car_2', 'sea_car_3', 'sea_car_1']
# AQE top-3: ['crowd_red', 'red_boat', 'sea_car_1']
# alphaQE(3) top-3: ['crowd_red', 'red_boat', 'sea_car_1']
# NN_2(sea_car_1)=['sea_car_2', 'sea_car_3'] | reciprocal=['sea_car_2', 'sea_car_3']
# NN_2(city_car)=['sea_car_2', 'sea_car_1'] | reciprocal=[]
# PicHunter R1 picked=sea_car_1 -> MAP=sea_car_1 (P=0.292)
# PicHunter R2 picked=sea_car_3 -> MAP=sea_car_3 (P=0.338)
```

Kết quả đầu ra minh họa rõ hai bài học: (1) khi top-3 Vòng 0 chứa hai kết quả nhiễu (`crowd_red`, `red_boat`), phản hồi giả mù (`AQE` và `alphaQE(3)`) bị trôi về phía sai lầm đó, trong khi một vòng Rocchio hoặc Ide Dec-Hi từ người dùng kéo truy vấn trở lại đúng cụm mục tiêu; và (2) `city_car` có `sea_car_2`, `sea_car_1` trong top-2 láng giềng nhưng cả hai đều không có `city_car` trong top-2 của chúng (`reciprocal=[]`), cho thấy cách kiểm tra $k$-reciprocal loại bỏ liên kết giả một chiều.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Nhận ra và mô tả**; **bốn loại phản hồi** (S3–S7).
> - **Rocchio, Ide Regular, Ide Dec-Hi**: công thức, khác biệt, và vì sao giữ $q_0$ và hạn chế lực đẩy âm; cắt trọng số âm với TF-IDF và chuẩn hóa với vectơ nhúng (S15–S24).
> - **Bốn họ CBIR kinh điển** và **SVM-Active** (khám phá và khai thác) (S26–S34).
> - **Phản hồi giả và xếp hạng lại**: Total Recall, AQE, αQE, DBA, khuếch tán, k-reciprocal; mỗi phương pháp sửa đổi cái gì; **trôi truy vấn** (S36–S40).
> - **Tương thích với chỉ mục**: chạy trực tiếp trên ANN hay xếp hạng lại hai giai đoạn (S41–S43).
> - **Phản hồi phong phú hơn**: thuộc tính tương đối, phác thảo, truy xuất ảnh kết hợp; **tìm kiếm hội thoại và tác tử** (S44–S63).
> - **Đánh giá**: tập còn lại, chỉ số theo lượt, người dùng mô phỏng và thật; **thiên lệch và quyền riêng tư** (bong bóng lọc, machine unlearning) (S77–S85).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Cắt trọng số âm về 0 chỉ áp dụng cho TF-IDF văn bản, không áp dụng cho dense embedding.** Trọng số từ trong văn bản không thể âm nên bị cắt về $0$, còn embedding CNN/CLIP vốn có sẵn tọa độ âm và được chuẩn hóa $\ell_2$ trên mặt cầu đơn vị **(S16, S21)**.
- **Lấy trung bình nhiều mẫu dương $\neq$ gộp điểm cực đại đa truy vấn (max-fusion).** Trung bình cộng hai mode khác nhau (ví dụ *"bãi biển lúc hoàng hôn"* và *"bãi biển có thuyền"*) có thể rơi vào khoảng trống không khớp mode nào; gộp `max` theo điểm vẫn giữ được cả hai **(S18)**.
- **Rocchio vs. Ide Regular vs. Ide Dec-Hi.** Rocchio dùng *trung bình* của $D_r$ và $D_n$ (bước nhảy có chặn); Ide Regular dùng *tổng* (dịch chuyển tỉ lệ theo số mẫu đánh dấu); Ide Dec-Hi cộng toàn bộ mẫu dương nhưng chỉ trừ *duy nhất mẫu âm đứng hạng cao nhất* vì tập âm không tụ thành một cụm chung **(S20, S22–S23)**.
- **QE vs. DBA vs. Diffusion / $k$-reciprocal.** Mở rộng truy vấn (QE) sửa **truy vấn** lúc truy vấn; DBA sửa các vector **cơ sở dữ liệu** ngoại tuyến; còn diffusion và xếp hạng lại $k$-reciprocal sửa **độ đo tương đồng** trên đồ thị hoặc danh sách ngắn **(S38–S39, S43)**.
- **Không phải phương pháp RF nào cũng chạy trực tiếp trên chỉ mục ANN.** Các phương pháp sinh ra một vector truy vấn/trọng số duy nhất (Rocchio, $\alpha$QE, linear probe qua MIPS) chạy thẳng trên IVF/HNSW; còn SVM nhân phi tuyến, diffusion, $k$-reciprocal và PicHunter phải chạy ở giai đoạn xếp hạng lại danh sách ngắn hoặc tập ứng viên thu hẹp **(S43)**.
- **Precision thô sau phản hồi bị thổi phồng về mặt thiết kế.** Việc xếp hạng lại chắc chắn đưa các ảnh dương vừa đánh dấu lên đầu; lợi ích thật của phản hồi phải được đo trên **tập phần dư (residual collection)** đã loại bỏ các mục từng đánh giá **(S9, S79)**.
- **Lượt nhấp $\neq$ tính liên quan, và trình mô phỏng VLM $\neq$ con người.** Nhật ký nhấp mang thiên kiến vị trí và ảnh bắt mắt; người trả lời bằng VLM có thể quá kiên nhẫn và gây vòng đánh giá khép kín nếu dùng chung họ VLM với hệ thống truy xuất **(S77, S81)**.

## Tóm tắt

- Phản hồi liên quan chuyển truy xuất từ tra cứu một lần thành vòng lặp tương tác dựa trên *nhận diện* thay vì *mô tả*, gồm bốn nguồn: tường minh, ngầm định, giả và tác tử **(S3–S7)**.
- Trong không gian vector và CLIP, Rocchio dịch chuyển $q$ về phía $\operatorname{mean}(\varphi(D_r))$ và ra xa $\operatorname{mean}(\varphi(D_n))$ đồng thời giữ neo $q_0$; Ide Dec-Hi chỉ trừ mẫu âm sai lầm nhất vì tập không liên quan rất đa dạng **(S10–S12, S20–S23)**.
- CBIR cổ điển phát triển bốn họ RF: dịch chuyển điểm truy vấn, tái đánh trọng số / học độ đo ($M$ đường chéo của MARS, $M$ đầy đủ của MindReader), phân loại (SVM, một lớp, linear probe trên CLIP) và tìm kiếm mục tiêu Bayes (PicHunter), bổ trợ bởi SVM-Active dưới căng thẳng khám phá–khai thác **(S27–S34)**.
- Phản hồi giả (kiểm chứng hình học Total Recall, AQE, $\alpha$QE, DBA, LAttQE, diffusion, $k$-reciprocal) tăng recall không cần người dùng nhấp nhưng phải kiểm soát trôi truy vấn; các phương pháp một vector tích hợp thẳng vào ANN trong khi mô hình đồ thị/phi tuyến xếp hạng lại shortlist **(S36–S43)**.
- Truy xuất tương tác hiện đại mở rộng sang thuộc tính tương đối (WhittleSearch), nét vẽ tức thời, bản đồ nổi bật tương đồng, CIR một câu (Pic2Word, CIReVL, CompoDiff), hội thoại LLM nhiều lượt (ChatIR, PlugIR), vòng lặp LMM tác tử (MMSearch), tìm kiếm video/lifelog trực tiếp (VBS, LSC, Ego4D), RAG/VQA đa phương thức và tín hiệu nhấp/feed ngầm—đòi hỏi đánh giá phần dư, giảm thiểu thiên kiến và machine unlearning **(S45–S85)**.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **explicit / implicit feedback** (phản hồi tường minh / ngầm) | người dùng đánh dấu kết quả / hệ thống suy ra từ lượt nhấp và thời gian xem |
| **pseudo feedback** (phản hồi giả) | giả định các kết quả đầu là liên quan, không hỏi ai |
| **agentic feedback** (phản hồi tác tử) | một mô hình (ví dụ mô hình đa phương thức lớn) đánh giá kết quả và tinh chỉnh tìm kiếm |
| **query point movement** (dời điểm truy vấn) | dời vectơ truy vấn về phía các ví dụ dương |
| **metric re-weighting (MARS, MindReader)** (đánh lại trọng số độ đo) | học đặc trưng nào quan trọng bằng cách thay đổi hàm khoảng cách |
| **Bayesian target search (PicHunter)** (tìm mục tiêu kiểu Bayes) | cập nhật xác suất mỗi ảnh là mục tiêu sau mỗi câu trả lời |
| **active learning (SVM-Active)** (học chủ động) | hỏi về những mục mang nhiều thông tin nhất, không phải những mục trông tốt nhất |
| **AQE / αQE** | mở rộng truy vấn bằng trung bình / như trên, đánh trọng số láng giềng theo độ tương tự |
| **DBA** | tăng cường phía cơ sở dữ liệu: làm mượt vectơ dữ liệu bằng láng giềng của chúng, từ trước |
| **k-reciprocal re-ranking** | tin một láng giềng hơn khi mỗi bên đều nằm trong top-k của bên kia |
| **ANN index (IVF, PQ, HNSW)** (chỉ mục ANN) | cấu trúc dữ liệu tìm láng giềng gần nhất xấp xỉ |
| **residual collection** (tập còn lại) | bộ sưu tập trừ đi các mục người dùng đã đánh giá, dùng để đánh giá công bằng |

## Câu hỏi ôn tập

1. Giải thích vì sao phản hồi liên quan thường dễ thực hiện với ảnh hơn với văn bản, và vì sao quy tắc cắt trọng số âm về 0 của văn bản lại sai trên CLIP embedding.
2. So sánh Rocchio chuẩn, Ide Regular và Ide Dec-Hi. Dưới giả thiết hình học nào về mẫu âm thì Ide Dec-Hi tốt hơn việc trừ trung bình toàn bộ mẫu âm?
3. Phân biệt hình học khoảng cách của Euclid, MARS và MindReader thông qua ma trận $M$ trong $d(x, q) = (x - q)^\top M (x - q)$.
4. Vì sao SVM-Active chọn các ảnh chưa gán nhãn gần siêu phẳng nhất thay vì những ảnh có điểm dương cao nhất, và điều này tạo ra căng thẳng giao diện gì?
5. Đối chiếu mở rộng truy vấn ($\alpha$QE), tăng cường phía cơ sở dữ liệu (DBA) và xếp hạng lại $k$-reciprocal theo hai tiêu chí: (a) mỗi phương pháp biến đổi thành phần nào và (b) có chạy trực tiếp trên chỉ mục ANN không?
6. Với tập mẫu dương đa mode (*"bãi biển lúc hoàng hôn"* và *"bãi biển có thuyền"*), vì sao lấy trung bình vector lại rủi ro so với gộp điểm cực đại đa truy vấn? Phương pháp hội thoại nào ở Phần 05 áp dụng cùng bài học này?
7. Trong một minh họa phản hồi mà Vòng 0 có 2 mẫu dương và 3 mẫu âm được đánh dấu trong top-8, còn Vòng 1 trả về 2 mẫu dương đó cùng 3 mẫu dương mới và 3 ảnh khác trong top-8, hãy tính cả $P@8$ thô lẫn precision phần dư sau khi loại bỏ 5 mục đã đánh giá ở Vòng 0.
8. Nêu hai lý do vì sao nhật ký nhấp chuột (như Clickture) không thể xem là nhãn liên quan chuẩn, và giải thích vì sao chỉ xóa ảnh khỏi chỉ mục là chưa đủ cho "quyền được lãng quên" trong hệ thống RF hiện đại.

> [!question]- Đáp án ngắn
> 1. Đánh giá một ảnh thu nhỏ chỉ mất ~1 giây so với nhiều phút đọc tài liệu văn bản, và cảm nhận thị giác mang tính chủ quan **(S14)**. Dense embedding như CLIP tự nhiên chứa các tọa độ âm nên cắt về $0$ sẽ phá hỏng biểu diễn; thay vào đó các vector được chuẩn hóa $\ell_2$ trên mặt cầu đơn vị **(S21)**.
> 2. Rocchio lấy trung bình $D_r$ và $D_n$; Ide Regular lấy tổng; Ide Dec-Hi cộng tổng $D_r$ và chỉ trừ mục không liên quan đứng hạng cao nhất **(S20, S22)**. Mẫu âm phân tán khắp nhiều chủ đề khác nhau nên trung bình của chúng rất nhiễu, trong khi mẫu âm hạng cao nhất là sai lầm tệ nhất của hệ thống ngay sát truy vấn **(S23)**.
> 3. Euclid dùng $M = I$ (hình cầu); MARS dùng $M$ đường chéo (elip song song trục, đánh trọng số từng đặc trưng theo $1/\sigma_i$); MindReader học $M$ đối xứng đầy đủ (elip xoay nắm bắt tương quan giữa các đặc trưng) **(S28–S29)**.
> 4. Các điểm sát biên cắt đôi và thu hẹp không gian phiên bản nhanh nhất, trong khi các điểm chắc chắn dương dạy rất ít **(S32)**. Điều này tạo căng thẳng khám phá–khai thác: ảnh mập mờ giúp mô hình học nhanh nhưng làm màn hình trông như "sai" đối với người dùng **(S33)**.
> 5. $\alpha$QE thay đổi truy vấn lúc truy vấn và chạy thẳng trên ANN; DBA sửa các vector kho dữ liệu ngoại tuyến (cũng tương thích ANN); còn xếp hạng lại $k$-reciprocal thay đổi độ đo tương đồng bằng đồ thị láng giềng hai chiều nên cần quy trình shortlist hai giai đoạn thay vì ANN một vector trực tiếp **(S38–S39, S43)**.
> 6. Trung bình của hai mode tách biệt có thể rơi vào vùng trống không khớp với mode nào **(S18)**. Ở Phần 05, **Drill-down** cũng tránh gộp các mô tả nhiều lượt thành một vector duy nhất mà duy trì nhiều vector theo từng vùng/đối tượng **(S58)**.
> 7. $P@8$ thô $= 5/8 = 0{,}625$. Loại bỏ 5 mục đã đánh giá ở Vòng 0 (trong đó 2 mẫu dương đã đánh dấu vẫn đứng hạng 1–2 ở top-8 Vòng 1) còn lại 6 mục chưa từng đánh giá trong lát cắt top-8 hiển thị, gồm 3 mẫu dương mới tìm được, cho precision phần dư $P@6 = 3/6 = 0{,}50$ **(S10–S11, S79)**.
> 8. Lượt nhấp phản ánh thiên kiến vị trí, ảnh thu nhỏ bắt mắt và độ phổ biến thay vì chỉ tính liên quan **(S77)**. Xóa ảnh khỏi chỉ mục vẫn để lại dấu vết mô hình đã học từ ảnh đó trong láng giềng DBA, trọng số tinh chỉnh hoặc mô hình RF dài hạn, đòi hỏi **machine unlearning** **(S83)**.

## Tài liệu tham khảo

- Slide bài giảng: `Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source)`, Information Retrieval Truy xuất Thông tin (slide 1–85; TS. Lê Trung Nghĩa, ĐH KHTN, ĐHQG-HCM; tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (Buổi S13–S14; tài liệu riêng tư).
- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chương 9: "Relevance feedback and query expansion".
- Các công trình chính được trích dẫn trên slide: Salton & Buckley (*JASIS* 1990); Cox et al. (*PicHunter*, *ICPR* 1996 / *IEEE TIP* 2000); Rui et al. (*MARS*, *IEEE TCSVT* 1998); Ishikawa, Subramanya & Faloutsos (*MindReader*, *VLDB* 1998); Tong & Chang (*SVM-Active*, *ACM MM* 2001); Zhou & Huang (*Multimedia Systems* 2003); Chum et al. (*Total Recall*, *ICCV* 2007); Hua et al. (*Clickture*, *ACM MM* 2013); Kay, Matuszek & Munson (*CHI* 2015); Johnson, Douze & Jégou (*FAISS*, 2017); Guo et al. (*NeurIPS* 2018); Radenović, Tolias & Chum (*TPAMI* 2019); Stylianou, Souvenir & Pless (*WACV* 2019); Tan et al. (*Drill-down*, *NeurIPS* 2019); Malkov & Yashunin (*HNSW*, *TPAMI*); Bhunia et al. (*CVPR* 2020); Wu et al. (*Fashion IQ*, *CVPR* 2021); Grauman et al. (*Ego4D*, *CVPR* 2022); Kovashka, Parikh & Grauman (*WhittleSearch*, *CVPR* 2012); Saito et al. (*Pic2Word*, *CVPR* 2023); Chen et al. (*Re-Imagen*, *ICLR* 2023; *InfoSeek*, *EMNLP* 2023); Levy et al. (*ChatIR*, *NeurIPS* 2023); Lokoč et al. (*11th VBS*, *Multimedia Systems* 2023); Mensink et al. (*Encyclopedic VQA*, *ICCV* 2023); Karthik et al. (*CIReVL*, *ICLR* 2024); Lee et al. (*PlugIR*, *ACL* 2024); Gu et al. (*CompoDiff*, *TMLR* 2024); Jiang et al. (*MMSearch*, *ICLR* 2025); Tran et al. (*IEEE Access* 2025).

Bài trước: [[vi/Library/information-retrieval/interactive-search|Bài 7.1]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
