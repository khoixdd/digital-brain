---
title: Seminar — Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (Hán-Nôm OCR via Quốc Ngữ Alignment)
note_id: natural-language-processing-research-seminars-han-nom-ocr-quoc-ngu-alignment
lang: vi
type: article
order: 204
sources:
  - Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (local teaching source) (slides 1–38)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: d971dbcb6a9c
tags:
  - natural-language-processing
  - seminar
  - nlp
  - ocr
  - han-nom
  - alignment
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bài trình bày seminar `Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (local teaching source)` (tiêu đề trên slide: *Reading across witnesses: Hán Nôm character detection and Quốc ngữ alignment*, 38 slide). Ký hiệu **(S12)** chỉ slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại phương pháp luận của bài trình bày kèm số slide, và giữ nguyên sự phân biệt rõ ràng của nhóm giữa giả thuyết được đề xuất và kết quả đã kiểm chứng **(S1, S36, S38)**. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần hình thức hóa, sơ đồ Mermaid và code Python chạy được, thêm vào để học; chúng không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Seminar này trình bày một bản thiết kế nghiên cứu ở mức khái niệm, thuộc lĩnh vực di sản số và NLP trên tài liệu, cho các bản thảo và văn bia **Hán Nôm** cổ **(S1)**. Thay vì xem OCR là một bộ phân loại hộp đen chạy một lần trên một trang bị hư hại, đề xuất xem việc phát hiện ký tự, suy luận danh tính chữ viết và dóng hàng với **Quốc ngữ** (chữ Việt la-tinh hóa / âm Hán Việt) là **một bài toán suy luận chung, dựa trên bằng chứng, trên nhiều bản chứng vật lý (witness)** **(S1–S3)**.

**Mục tiêu học tập.** Sau khi học ghi chú seminar này, bạn có thể:

- Giải thích vì sao OCR Hán Nôm cổ thất bại khi dùng quy trình một trang, chốt kết quả sớm, và bằng chứng liên bản chứng cùng âm đọc Quốc ngữ giảm nhẹ các thất bại đó như thế nào **(S2–S5)**.
- Mô tả vòng lặp **bộ điều phối AI (AI orchestrator)** ở mức đoạn văn, **Bản ghi đoạn văn dùng chung (Shared Passage Record)**, và cách các giả thuyết cạnh tranh về tách/gộp/thiếu chữ được kiểm tra trên điểm ảnh gốc **(S6–S9)**.
- Phân biệt bốn chiều đầu ra độc lập—**hình học (geometry)**, **danh tính (identity)**, **âm đọc (reading)** và **dóng hàng (alignment)**—và giữ tách bạch về mặt nhận thức giữa bằng chứng quan sát được và các vị trí suy luận **(S3, S24–S25)**.
- Thiết kế một quy trình học khởi đầu lạnh (cold start) và giám sát yếu (đề xuất bố cục, embedding tương phản liên chất liệu, gán nhãn giả nhiều thầy) được bảo vệ bằng các cổng kiểm định chất lượng độc lập **(S10, S26–S32)**.
- Xây dựng các độ đo riêng cho từng tác vụ, một thang ablation (`A0`–`A6`) và các câu hỏi nghiên cứu kiểm chứng được (`RQ1`–`RQ4`) mà không nhập nhằng độ chính xác dóng hàng với độ chính xác phát hiện hay nhận dạng **(S33–S36)**.

## 1. Phát biểu bài toán: bản chứng, các kiểu thất bại và trì hoãn cam kết

### 1.1 Nhiều bản chứng vật lý của cùng một tác phẩm

**Bản chứng (witness)** được định nghĩa là một bản ghi vật lý hoặc văn bản độc lập của một tác phẩm **(S2)**. Các tác phẩm Hán Nôm thường còn lại trên nhiều chất liệu khác nhau—**giấy** (viết tay hoặc in), **tre** (thẻ hoặc thanh hẹp), **gỗ** (ván khắc hoặc bề mặt chạm) và **đá** (văn bia khắc)—trong đó bố cục, mức hư hại vật lý và thậm chí nội dung văn bản có thể khác nhau, dù đoạn văn gốc có liên quan **(S1–S2)**.

Vì vậy, phần văn bản chung giữa các bản chứng là một **nguồn bằng chứng**, chứ không đảm bảo các ký tự giống hệt, bố cục trang giống hệt hay câu chữ giống hệt **(S2)**.

### 1.2 Hai đầu vào chính và ba đầu ra riêng biệt

Khung đề xuất hoạt động mà không giả định có sẵn một mô hình OCR Hán Nôm đã huấn luyện, một từ điển hay một tập huấn luyện có nhãn **(S3)**. Thay vào đó, nó nhận hai đầu vào chính và suy luận đồng thời ba đầu ra riêng biệt **(S3)**:

| Thành phần | Vai trò trong khung | Câu hỏi cốt lõi được trả lời |
| :--- | :--- | :--- |
| **Đầu vào 1: Các bản chứng đã số hóa** | Bằng chứng thị giác trên các bản/chất liệu | Những nét và dấu bố cục nào còn lại trên bề mặt? |
| **Đầu vào 2: Văn bản Quốc ngữ tham chiếu** | Bằng chứng âm đọc theo chuỗi (ví dụ *Thiên địa huyền hoàng*) | Chuỗi âm tiết nào tương ứng với đoạn văn? |
| **Đầu ra 1: Hình học** | Hộp bao của các chữ nhìn thấy được | *Ký tự nhìn thấy được nằm ở đâu?* |
| **Đầu ra 2: Danh tính** | Đúng ký tự Hán Nôm đã được viết | *Thực sự đã viết chữ gì?* |
| **Đầu ra 3: Âm đọc / dóng hàng** | Tương ứng với đoạn tham chiếu | *Đoạn tham chiếu nào tương ứng?* |

Một nguyên tắc trung tâm của đề xuất là **một âm đọc đúng không xác lập được danh tính ký tự và không chứng minh được hộp bao là đúng** **(S3)**—chẳng hạn, nhiều chữ Hán Nôm khác nhau hoặc các dị thể có thể cùng một âm Quốc ngữ, và một âm đọc vẫn có thể tồn tại dù chữ vật lý đã hư hỏng hoặc bị bỏ sót.

### 1.3 Vì sao OCR thông thường thất bại và vì sao quy trình cứng nhắc bị gãy

Tài liệu cổ có bốn kiểu thất bại lặp lại về thị giác, cấu trúc và ngôn ngữ, khiến các bộ phát hiện và nhận dạng OCR chuẩn không xử lý được **(S4)**:

1. **Mất ký tự (missed character):** nét mờ hoặc bị mòn (ví dụ `玄` sau `天`, `地`) khiến bộ phát hiện có độ tin cậy bằng không và chữ biến mất một cách lặng lẽ **(S4)**.
2. **Gộp ký tự (merged characters):** nét chạm nhau hoặc khoảng cách hẹp tạo ra một hộp bao quá lớn trùm hai ký tự (ví dụ `天 地` trong một hộp) **(S4)**.
3. **Chữ bị vỡ (fragmented glyph):** các bộ thủ trái/phải hoặc trên/dưới rời nhau khiến một ký tự (ví dụ `國`) bị tách thành nhiều hộp con **(S4)**.
4. **Lệch văn bản (textual mismatch):** một bản in thực sự bỏ một chữ, thêm một chữ, hoặc thay bằng một dị bản so với văn bản tham chiếu **(S4)**.

Do đó, hệ thống phải **đi tìm những gì có thể đã bỏ sót**, chứ không chỉ chấm điểm những gì bộ phát hiện ban đầu tình cờ tìm thấy **(S4)**.

Các quy trình thông thường chốt kết quả quá sớm ở mọi giai đoạn—**Detect** (chốt hộp) $\to$ **Recognize** (chốt danh tính) $\to$ **Align** (khớp tham chiếu) $\to$ **Review** (sửa ở khâu sau)—nên lỗi hộp hoặc lỗi nhận dạng ban đầu lan truyền không thể đảo ngược **(S5)**. Phương án thay thế được đề xuất trì hoãn cam kết bằng một mô thức suy luận chung bốn bước **(S5)**:

- **Observe (quan sát):** thu thập bằng chứng thị giác và bố cục từ nhiều nguồn.
- **Propose (đề xuất):** giữ đồng thời các hộp bao và nhãn ký tự thay thế.
- **Infer jointly (suy luận chung):** gắn kết hình học $\leftrightarrow$ danh tính $\leftrightarrow$ âm đọc với nhau.
- **Verify (kiểm chứng):** chỉ chốt khi có điểm ảnh gốc hỗ trợ, nếu không thì từ chối trả lời một cách tường minh.

Điều cốt yếu là **bằng chứng đến sau có thể sửa lại giả thuyết trước đó, nhưng không được bịa ra bằng chứng trong ảnh gốc** **(S5)**.

## 2. Kiến trúc hệ thống: bộ điều phối AI mức đoạn văn và khởi đầu lạnh

### 2.1 Vòng lặp suy luận mức đoạn văn và bản ghi dùng chung

Thay vì chạy một lượt tuyến tính cố định, một **bộ điều phối AI** giám sát từng đoạn văn bằng cách đọc **Bản ghi đoạn văn dùng chung** sau mỗi lần thực thi công cụ và chọn câu hỏi mở nào cần điều tra tiếp—hoặc quyết định khi nào dừng **(S6)**. Vòng lặp đi qua bốn pha **(S6)**:

1. **Quan sát:** đánh dấu một khoảng trống hình học, một bất thường tách/gộp, hoặc một xung đột giữa các bản chứng.
2. **Hình thành giả thuyết:** giữ lại các âm đọc cạnh tranh và các phương án phân đoạn khác nhau.
3. **Kiểm tra một dự đoán:** gọi một công cụ chuyên biệt có mục tiêu.
4. **Kiểm chứng và cập nhật:** xem lại vùng cắt ảnh gốc và cập nhật bản ghi dùng chung.

**Bản ghi đoạn văn dùng chung** theo dõi bốn thành phần có cấu trúc **(S6)**:

- **Nguồn (Sources):** các vùng cắt ảnh gốc và đoạn tham chiếu Quốc ngữ tương ứng.
- **Các phương án còn sống (Live alternatives):** các hộp bao ứng viên và các âm đọc cạnh tranh.
- **Lịch sử kiểm tra (Check history):** công cụ nào đã chạy, bằng chứng nào được trả về, và chi phí tính toán.
- **Quyết định (Decision):** chấp nhận, kiểm tra lại, hoặc chuyển lên cho người duyệt.

Mọi lần kiểm tra đều được ghi vào bản ghi, và **mọi ranh giới được đề xuất đều cần sự hỗ trợ từ bản chứng gốc trước khi được chấp nhận** **(S6)**.

> [!note] Bổ sung — Luồng điều khiển của bộ điều phối qua slide S6 và S23
> Vòng lặp mức đoạn văn ở **(S6)** và chính sách dừng vòng kín ở **(S23)** cùng tạo thành một bộ điều khiển chẩn đoán có trạng thái và có ngân sách:
>
> ```mermaid
> flowchart LR
>     Obs["Observe: flag gap or conflict"] --> Hyp["Form hypotheses: keep competing boxes/readings"]
>     Hyp --> Orch["AI orchestrator: read Shared Passage Record"]
>     Orch -->|"Select specialist tool"| Test["Test prediction on source crop"]
>     Test --> Ver["Verify and update record"]
>     Ver -->|"Sufficient evidence"| Acc["Accept supported state"]
>     Ver -->|"Budget left & justified"| Orch
>     Ver -->|"No new evidence / budget exhausted"| Abs["Abstain / send for review"]
> ```

### 2.2 Một nhánh chẩn đoán mẫu: xử lý một hộp có thể bị gộp

Bộ slide minh họa bộ điều phối trên một đoạn văn năm vị trí (`r1`–`r5` trong văn bản tham chiếu Quốc ngữ) được quan sát trên ba bản chứng **(S7)**:

- **Giấy A (Paper A):** 4 hộp đề xuất (`r1`, `r2`, một hộp rộng trùm hai dấu mực, `r5`).
- **Giấy B (Paper B):** 5 hộp đề xuất khớp gọn với `r1`–`r5`.
- **Tre C (Bamboo C):** 2 vùng nhìn thấy được, tiếp theo là một mép bị hư.

Điều này tạo ra hai giả thuyết cạnh tranh tường minh cho Giấy A **(S7)**:

- **H1 (Hai chữ chung một hộp):** một đường cắt dọc qua hộp rộng của Giấy A, tại khoảng cách ký tự cục bộ, sẽ tách được hai cụm mực riêng biệt.
- **H2 (Giấy A có âm đọc ngắn hơn):** một chữ duy nhất giải thích phần mực trong Giấy A, trong khi Giấy B và văn bản tham chiếu Quốc ngữ vẫn có năm vị trí.

Các bản chứng khác giúp *định vị* chỗ tranh chấp, nhưng **chỉ chính Giấy A mới chứng minh được một đường cắt trong Giấy A có chính đáng hay không** **(S7)**. Trong lời giải mẫu gồm 3 lần kiểm tra **(S8)**:

1. **Kiểm tra 1 — Bất đồng:** so sánh đoạn văn đã dóng hàng cho thấy chỗ Giấy B và văn bản tham chiếu chỉ ra một khác biệt ở Giấy A; cả `H1` và `H2` vẫn còn mở.
2. **Kiểm tra 2 — Kiểm tra ranh giới:** xem Giấy A ở độ phân giải đầy đủ cho thấy một khe ít mực giữa hai cụm mực, đúng khoảng cách chữ cục bộ; bộ kiểm chứng chấp nhận hai hộp.
3. **Kiểm tra 3 — Cập nhật đoạn văn:** chạy lại nhận dạng và dóng hàng, hai hộp vừa tách được ánh xạ vào vị trí `r3`–`r4`; nếu các dấu mực vẫn phù hợp với nhiều ký tự, cả hai danh tính được ghi tường minh là **chưa biết (unknown)** thay vì đoán.

Nếu vùng cắt không có một ranh giới ít mực đủ thuyết phục, hệ thống sẽ giữ cả hai phương án và đánh dấu vùng tranh chấp để người duyệt xem lại **(S8)**.

### 2.3 Phép so sánh với diffusion và vận hành khởi đầu lạnh

Slide làm rõ vòng lặp này giống và khác **lấy mẫu diffusion (diffusion sampling)** trong mô hình sinh như thế nào **(S9)**:

- **Lấy mẫu diffusion** bắt đầu từ nhiễu ngẫu nhiên và dùng một quá trình ngược đã học để tổng hợp dần một mẫu đã khử nhiễu.
- **Suy luận trên bản thảo** giữ **điểm ảnh gốc cố định tuyệt đối** và cập nhật dần các *cách diễn giải* cạnh tranh (ví dụ một chữ hay hai chữ $\to$ kiểm tra ranh giới $\to$ hai hộp có bằng chứng) dựa trên kết quả công cụ; khác với diffusion, nó có thể mở lại một giả thuyết trước đó hoặc kết thúc với một âm đọc chưa biết **(S9)**.

Khi **khởi đầu lạnh** (chưa có mô hình OCR Hán Nôm nào), hệ thống dựa trước hết vào hình học và cấu trúc thị giác lặp lại, chỉ đưa giám sát về danh tính vào khi thực sự có **(S10)**:

1. **Normalize** (hướng, tỉ lệ, độ tương phản) $\to$ **2. Propose** (vùng mực, cột, khoảng trống) $\to$ **3. Cluster** (các chữ lặp lại về thị giác) $\to$ **4. Align** (các mốc chuỗi yếu) $\to$ **5. Validate** (chỉ chấp nhận hình học khi có hỗ trợ thị giác) **(S10)**.

Cách làm này tách những gì **học được trực tiếp từ dữ liệu đầu vào** (ranh giới không gian, cụm thị giác, tương ứng tạm thời) khỏi những gì **không xác định duy nhất được** nếu thiếu bằng chứng bên ngoài (đúng danh tính Unicode hoặc âm đọc khi có nhập nhằng). Vì thế, **một bộ phát hiện không phân lớp (class-agnostic) đã có giá trị ngay cả trước khi nhận dạng đúng ký tự là khả thi** **(S10)**.

## 3. Cảm nhận thị giác: chuẩn hóa theo chất liệu, tín hiệu bố cục và đối chiếu

### 3.1 Công cụ quan sát riêng cho từng chất liệu

Vì các hiện vật vật lý làm biến dạng nét chữ theo cách riêng của từng chất liệu, tiền xử lý phải **chuẩn hóa cách biểu diễn, chứ không ghi đè lên bằng chứng vật lý**, và giữ liên kết đảo ngược được tới bản quét thô **(S11)**:

| Chất liệu | Thách thức thị giác điển hình | Công cụ quan sát / chuẩn hóa tương ứng |
| :--- | :--- | :--- |
| **Giấy** | Phai mờ, vết ố, mực thấm sang mặt sau | Ước lượng độ tương phản / nền **(S11)** |
| **Tre** | Bề mặt cong, thẻ hẹp, khe giữa các thẻ | Nắn thẳng từng thẻ; ước lượng thứ tự thẻ **(S11)** |
| **Gỗ** | Vân gỗ, vết nứt, bóng của nét khắc nổi | Khử kết cấu theo hướng **(S11)** |
| **Đá** | Bóng sâu, mòn, chiếu sáng không đều | Chiếu sáng nhiều hướng hoặc tương phản cục bộ **(S11)** |

Tiền xử lý tạo thêm các góc nhìn có thể truy vết, thay vì thay thế ảnh gốc **(S11)**.

### 3.2 Hiểu bố cục và đối chiếu nhiều đề xuất

Ngay cả khi bộ phát hiện bỏ sót một chữ mờ, các phát hiện xung quanh có bằng chứng tốt vẫn cho thấy **đường tâm cột, kích thước chữ và khoảng cách giữa các ký tự** cục bộ **(S12)**. Việc hiểu bố cục dùng các quy luật này để phát ra bốn **tín hiệu bất thường** **(S12)**:

- **Khoảng trống bất thường** (ví dụ thiếu `玄` giữa `地` và `黃` trong một cột dọc).
- **Chiều cao hộp bất thường** (ví dụ hộp quá lớn trùm `文章`).
- **Đề xuất lệch cột** (nhiễu lệch hàng hoặc vết bẩn lạc).
- **Tỉ lệ cục bộ bất thường** (ngoại lai bị vỡ hoặc quá lớn).

Vì **một phát hiện bị bỏ sót có độ tin cậy bằng không**, hình học bố cục cung cấp một lý do độc lập để đi tìm trong một vùng **(S12)**.

Hơn nữa, nhiều bộ phát hiện hoặc heuristic hình học (ví dụ Quan sát A, B và C) thường thấy các tập con khác nhau của các ký tự thật—chẳng hạn A bỏ sót `玄` và gộp `黃宇`, B phát hiện gọn cả năm chữ, còn C tìm lại được `玄` nhưng vẫn gộp `黃宇` **(S13)**. Việc đối chiếu giữa các tập đề xuất phải **giữ lại các phương án tách/gộp**, vì riêng phép triệt tiêu chồng lấp chuẩn (NMS) không giải quyết được xung đột một-nhiều **(S13)**.

### 3.3 Các hành động khôi phục hình học có mục tiêu

Không có quy tắc tiền xử lý hay hậu xử lý đơn lẻ nào sửa được mọi lỗi hình học; mỗi kiểu thất bại ứng với một hành động ứng viên riêng **(S14)**:

- **Chữ mờ / bị bỏ sót** (ví dụ bỏ sót `地` giữa `天` và `玄`) $\to$ **Tìm trong ROI gốc** (vùng quan tâm) để khôi phục một hộp nếu mực còn sót lại.
- **Ký tự bị gộp** (ví dụ `天 地` trong một hộp) $\to$ **Đề xuất tách** thành hai hộp ứng viên.
- **Chữ bị vỡ** (ví dụ phần trái và phần phải của `國` ở hai hộp riêng) $\to$ **Đề xuất gộp** thành một hộp.

Việc khôi phục chỉ được chấp nhận **khi điểm ảnh và hình học hỗ trợ một thể hiện nhìn thấy được**; nếu không, vị trí đó được đánh dấu là **vị trí suy luận (inferred slot)** thay vì một phát hiện **(S14)**.

## 4. Suy luận so sánh: ràng buộc mềm Quốc ngữ, lưới ứng viên và truy xuất thị giác

### 4.1 Quốc ngữ như một ràng buộc mềm và đối khớp đoạn văn liên bản chứng

Dùng câu thơ nổi tiếng *Nam quốc sơn hà Nam đế cư* (`南國山河南帝居`), slide minh họa một âm đọc **Quốc ngữ** tương ứng sát thu hẹp kỳ vọng như thế nào mà không áp đặt đúng danh tính chữ **(S15)**: nếu chữ thứ ba `山` (*sơn*) bị mờ nặng, phép dóng hàng đánh dấu một *chữ có thể bị bỏ sót* giữa `國` (*quốc*) và `河` (*hà*). Điều cốt yếu là **nếu ở vị trí đó không còn bằng chứng thị giác nào, đầu ra phải báo một vị trí suy luận, không phải một phát hiện thị giác** **(S15)**.

Khi đối khớp giữa nhiều bản (**đối khớp liên bản chứng — cross-witness matching**), đơn vị dóng hàng phải là **đoạn văn, không phải trang**, vì ranh giới trang/thẻ và các bản in khác nhau **(S16)**:

- **Bản chứng A (giấy):** `南國山河南帝居` (cả 7 chữ nhìn thấy được).
- **Bản chứng B (tre):** `山` mờ, 6 chữ nhìn rõ.
- **Bản chứng C (đá):** vị trí 5 (`南`) bị mất/hư (ô gạch đứt rỗng).
- **Văn bản tham chiếu Quốc ngữ:** `Nam` – `quốc` – `sơn` – `hà` – `Nam` – `đế` – `cư`.

Một vị trí bị thiếu giữa các bản chứng có thể phản ánh việc biên tập bỏ chữ, một chữ bị hư hại vật lý, hoặc một khác biệt thực sự so với tham chiếu—nên hệ thống giữ cả ba khả năng **(S16)**.

### 4.2 Lưới ứng viên và tối ưu chung trên năm kênh

Để tránh chốt sớm việc tách hay gộp, hệ thống xây một **lưới ứng viên (candidate lattice)** trên các cách cắt ký tự khác nhau dọc một dòng—ví dụ trên `國家天下太平` (*Quốc gia thiên hạ thái bình*) với `天` bị mờ **(S17)**:

- **Giả thuyết A (Gộp):** 5 đoạn (`Cell`, `Cell`, vùng rộng `Merged`, `Cell`, `Cell`).
- **Giả thuyết B (Tách):** 6 đoạn (`Cell`, `Cell`, `Recovered`, `Cell`, `Cell`, `Cell`) khớp một-một với `Quốc` – `gia` – `thiên` – `hạ` – `thái` – `bình`.

Thay vì chấm điểm từng hộp bao riêng lẻ, **tối ưu chung (joint optimization)** đánh giá trọn các đường đi ở mức dòng trên **năm kênh bằng chứng** **(S18)**:

1. **Phát hiện (Detection):** mức hỗ trợ từ bộ phát hiện ứng viên.
2. **Mực / ranh giới (Ink / boundary):** điểm ảnh gốc hỗ trợ bên trong hộp và khe ít mực ở chỗ cắt.
3. **Bố cục (Layout):** phù hợp với kích thước và khoảng cách chữ cục bộ.
4. **Âm đọc (Reading):** tương thích với đoạn tham chiếu Quốc ngữ.
5. **Bản chứng (Witnesses):** tương ứng giữa các bản ở các vị trí đã dóng hàng.

Hàm mục tiêu chọn đường đi có tổng bằng chứng trừ chi phí chỉnh sửa (chèn, xóa, tách, gộp) lớn nhất, cho ra hoặc **một cách diễn giải có bằng chứng, hoặc một sự từ chối tường minh** **(S18)**. Điểm số phải được hiệu chỉnh (calibrate) trên dữ liệu độc lập, và **bằng chứng văn bản một mình không bao giờ được bịa ra mực nhìn thấy được** **(S18)**.

> [!note] Bổ sung — Hình thức hóa hàm mục tiêu đường đi năm kênh trên lưới và mô phỏng suy luận chung
> Theo **(S18)**, gọi $P$ là một đường đi qua lưới phân đoạn–dóng hàng, ánh xạ các đoạn thị giác ứng viên $e \in P$ vào các âm tiết tham chiếu, đồng thời cho phép các thao tác chỉnh sửa $op \in \text{edits}(P)$ (bỏ qua ứng viên, bỏ âm tham chiếu, tách, gộp). Điểm của đường đi là:
>
> $$S(P) = \sum_{e \in P} \bigl(w_{\text{det}}\phi_{\text{det}}(e) + w_{\text{ink}}\phi_{\text{ink}}(e) + w_{\text{lay}}\phi_{\text{lay}}(e) + w_{\text{read}}\phi_{\text{read}}(e) + w_{\text{wit}}\phi_{\text{wit}}(e)\bigr) - \sum_{op \in \text{edits}(P)} c(op)$$
>
> Dưới đây là một mô phỏng Python chỉ dùng thư viện chuẩn, chạy được, trên đoạn văn 7 chữ ở **(S15–S16)** (`南國山河南帝居` / `Nam quoc son ha Nam de cu`). Nó so sánh đầu ra OCR nền có nhiễu (gồm một hộp bị gộp, một chữ mờ bị bỏ sót và một chữ bị vỡ như ở **(S4)**) với việc khôi phục bằng lưới chung + dóng hàng bằng quy hoạch động **(S17–S18)**, tính IoU một chiều, CER **(S33)** và phân tách trạng thái nhận thức theo **(S25)**.
>
> ```python
> def levenshtein(a, b):
>     n, m = len(a), len(b)
>     dp = list(range(m + 1))
>     for i in range(1, n + 1):
>         prev, dp[0] = dp[0], i
>         for j in range(1, m + 1):
>             cost = 0 if a[i - 1] == b[j - 1] else 1
>             prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
>     return dp[m]
>
> def iou_1d(a, b):
>     inter = max(0, min(a[1], b[1]) - max(a[0], b[0]))
>     union = max(a[1], b[1]) - min(a[0], b[0])
>     return inter / union if union > 0 else 0.0
>
> def classify_epistemic_state(ink_score, char_pred, ink_thresh=0.25):
>     if ink_score < ink_thresh:
>         return "inferred_slot"
>     return "visible+supported" if char_pred != "?" else "visible+unidentified"
>
> def best_reading_alignment(candidates, ref_readings, match_lexicon):
>     n, m = len(candidates), len(ref_readings)
>     skip_cand_pen, omit_ref_pen = 0.8, 0.7
>     dp = [[-1e9] * (m + 1) for _ in range(n + 1)]
>     back = [[None] * (m + 1) for _ in range(n + 1)]
>     dp[0][0] = 0.0
>     for i in range(1, n + 1):
>         dp[i][0] = dp[i - 1][0] - skip_cand_pen
>         back[i][0] = ("skip_cand", i - 1, 0)
>     for j in range(1, m + 1):
>         dp[0][j] = dp[0][j - 1] - omit_ref_pen
>         back[0][j] = ("omit_ref", 0, j - 1)
>     for i in range(1, n + 1):
>         _, det_s, ink_s, lay_s, wit_s, top_char = candidates[i - 1]
>         for j in range(1, m + 1):
>             ref = ref_readings[j - 1]
>             read_s = 1.0 if top_char in match_lexicon.get(ref, ()) else (0.3 if top_char == "?" else -1.0)
>             score_match = det_s + ink_s + lay_s + wit_s + read_s
>             opts = [
>                 (dp[i - 1][j - 1] + score_match, ("align", i - 1, j - 1)),
>                 (dp[i - 1][j] - skip_cand_pen, ("skip_cand", i - 1, j)),
>                 (dp[i][j - 1] - omit_ref_pen, ("omit_ref", i, j - 1)),
>             ]
>             dp[i][j], back[i][j] = max(opts, key=lambda x: x[0])
>     path, i, j = [], n, m
>     while i > 0 or j > 0:
>         act, pi, pj = back[i][j]
>         path.append((act, i - 1 if act != "omit_ref" else None, j - 1 if act != "skip_cand" else None))
>         i, j = pi, pj
>     return round(dp[n][m], 2), list(reversed(path))
>
> gt_boxes = [(0, 10), (12, 22), (24, 34), (36, 46), (48, 58), (60, 70), (72, 82)]
> gt_chars = ["南", "國", "山", "河", "南", "帝", "居"]
> ref_qn = ["Nam", "quoc", "son", "ha", "Nam", "de", "cu"]
> lexicon = {"Nam": ("南",), "quoc": ("國",), "son": ("山",), "ha": ("河",), "de": ("帝",), "cu": ("居",)}
>
> base_boxes = [(0, 22), (36, 40), (41, 46), (48, 58), (60, 70), (72, 82)]
> base_chars = ["南", "?", "?", "南", "帝", "居"]
>
> joint_cands = [
>     ((0, 10), 0.7, 0.9, 0.9, 0.9, "南"),
>     ((12, 22), 0.7, 0.9, 0.9, 0.9, "國"),
>     ((24, 34), 0.1, 0.4, 0.9, 0.9, "?"),
>     ((36, 46), 0.7, 0.9, 0.9, 0.9, "河"),
>     ((48, 58), 0.9, 0.9, 0.9, 0.9, "南"),
>     ((60, 70), 0.9, 0.9, 0.9, 0.9, "帝"),
>     ((72, 82), 0.9, 0.9, 0.9, 0.9, "居"),
> ]
>
> best_score, alignment = best_reading_alignment(joint_cands, ref_qn, lexicon)
> base_ious = [max(iou_1d(gb, bb) for bb in base_boxes) for gb in gt_boxes]
> joint_ious = [iou_1d(gb, jc[0]) for gb, jc in zip(gt_boxes, joint_cands)]
> base_cer = levenshtein(base_chars, gt_chars) / len(gt_chars)
> joint_cer = levenshtein([c[5] for c in joint_cands], gt_chars) / len(gt_chars)
>
> print(f"Baseline mean IoU: {sum(base_ious)/len(base_ious):.3f}, CER: {base_cer:.3f}")
> print(f"Joint mean IoU: {sum(joint_ious)/len(joint_ious):.3f}, CER (abstained '?' at pos 3): {joint_cer:.3f}")
> print(f"Joint path score: {best_score}, aligned pairs: {sum(1 for a,_,_ in alignment if a=='align')}/{len(ref_qn)}")
> print("Pos 3 (ink=0.40):", classify_epistemic_state(0.40, "?"), "| Witness C pos 5 (ink=0.05):", classify_epistemic_state(0.05, "?"))
> # Baseline mean IoU: 0.630, CER: 0.429
> # Joint mean IoU: 1.000, CER (abstained '?' at pos 3): 0.143
> # Joint path score: 29.6, aligned pairs: 7/7
> # Pos 3 (ink=0.40): visible+unidentified | Witness C pos 5 (ink=0.05): inferred_slot
> ```

### 4.3 Sinh giả thuyết, truy xuất thị giác và tìm kiếm theo thành phần

Khi có sẵn các bộ phân loại, từ điển hoặc kho chữ (tùy chọn), chúng chỉ nên đóng vai trò **bộ sinh giả thuyết bổ trợ**, không bao giờ là đáp án cuối cùng không qua kiểm tra **(S19)**:

- Bốn nguồn ứng viên—**Cụm thị giác** (các chữ lặp lại), **OCR top-$k$** (mô hình tùy chọn), **Tham chiếu / từ vựng** (ánh xạ danh tính tùy chọn) và **Các bản chứng khác** (các dạng viết thay thế)—đổ vào một **Tập ứng viên chuẩn (canonical candidate pool)** (loại trùng nhưng vẫn giữ các dị thể).
- Một bước **kiểm chứng thị giác độc lập** sau đó xếp hạng các ứng viên hoặc từ chối trả lời.
- Việc đánh giá phải đo **độ phủ ứng viên (candidate recall)** tách riêng với **độ chính xác của lựa chọn cuối cùng** **(S19)**.

Với **truy xuất thị giác** cho một chữ chưa chắc chắn (ví dụ `國` bị hư), việc tìm kiếm đi theo thứ bậc: trước hết trong **cùng bản chứng**, sau đó sang **các bản chứng khác**, đồng thời so sánh các **đối thủ thị giác** (ví dụ `国` với `國` để xem khác biệt nét) và coi **phông chữ tùy chọn** chỉ là phần bổ sung **(S20)**. Truy xuất theo độ giống hình dạng **không bao giờ được đồng nhất hình dạng giống nhau, cùng danh tính chữ viết và cùng âm đọc** **(S20)**.

Khi cả chữ hiếm gặp hoặc lạ (đặc biệt với chữ Nôm), **tìm kiếm theo thành phần (component-aware search)** tách ký tự thành các bộ phận không gian—ví dụ `明` $\to$ thành phần trái `日` + thành phần phải `月`—để truy xuất ứng viên, dù việc xác định chính xác vẫn có thể cần một kho chữ bên ngoài hoặc chuyên gia **(S21)**.

## 5. Khôi phục thích nghi, các chiều bất định và tách bạch nhận thức

### 5.1 Định tuyến từ lỗi sang công cụ và chính sách dừng vòng kín

Để kiểm soát chi phí tính toán, khôi phục thích nghi bắt đầu bằng các thao tác rẻ, có mục tiêu, và chỉ gọi công cụ nặng hơn khi một giả thuyết chưa giải quyết thực sự cần đến **(S22)**:

| Lỗi quan sát được | Hành động khôi phục | Tiêu chí kiểm chứng |
| :--- | :--- | :--- |
| **Khoảng trống / mất ký tự** | Tìm ROI theo hướng dẫn bố cục | Có hỗ trợ từ điểm ảnh gốc **(S22)** |
| **Chữ bị gộp hoặc bị tách** | Chiếu (projection) / phân đoạn | Ranh giới đúng **(S22)** |
| **Chữ mờ hoặc nhiễu** | Góc nhìn tương phản khác | Bằng chứng còn lại sau biến đổi **(S22)** |
| **Danh tính hiếm hoặc nhập nhằng** | Truy xuất thị giác / top-$k$ | Khớp về dạng chữ viết **(S22)** |
| **Lệch bản in** | Dóng hàng lại chuỗi | Giữ nguyên dị bản thực **(S22)** |

Slide nhấn mạnh rằng **một chính sách định tuyến tất định là một baseline mạnh; định tuyến học được hoặc dựa trên LLM phải chứng minh được giá trị của độ phức tạp tăng thêm** **(S22)**.

Theo **chính sách quyết định vòng kín** (**Quan sát / phát hiện bất thường** $\to$ **Chọn và chạy công cụ** $\to$ **Đánh giá đề xuất mới**), mọi đầu ra của công cụ được coi là một quan sát mới, không phải một chỉnh sửa tự động **(S23)**. Vòng lặp kết thúc bằng **Chấp nhận**, **Từ chối trả lời**, hoặc **Thử lại với công cụ khác nếu có lý do**, và dừng khi bằng chứng đã đủ, không còn bằng chứng mới, hoặc hết ngân sách tính toán **(S23)**.

### 5.2 Bất định nhiều chiều và bằng chứng quan sát được so với suy luận

Không thể gộp độ bất định thành một điểm tin cậy vô hướng duy nhất, vì mỗi chiều suy luận có thể thành công hay thất bại độc lập **(S24)**:

- **Hình học:** *Có bằng chứng (Supported)* (ranh giới nhìn thấy được định vị rõ).
- **Danh tính:** *Bất định (Uncertain)* (còn hai ứng viên chữ hợp lý).
- **Âm đọc:** *Có bằng chứng (Supported)* (văn bản tham chiếu Quốc ngữ khớp).
- **Dóng hàng:** *Tạm thời (Provisional)* (có thể có khác biệt bản in).

Vì vậy mọi đầu ra phải báo **độ tin cậy và nguồn gốc (provenance) riêng cho từng chiều**, kèm một trạng thái chưa giải quyết tường minh **(S24)**.

Để trung thực với lịch sử, mọi vị trí trong một bản chứng phải thuộc đúng một trong ba loại nhận thức **(S25)**:

1. **Nhìn thấy + có bằng chứng** (ví dụ `天` rõ ràng) $\to$ hộp ký tự được chấp nhận.
2. **Nhìn thấy + chưa xác định** (ví dụ `地` bị mờ) $\to$ chỉ chấp nhận hộp; danh tính chưa giải quyết.
3. **Được kỳ vọng nhưng vắng mặt** (vùng gạch đứt rỗng) $\to$ vị trí suy luận, **không phải** một phát hiện.

Ngay cả khi dùng phục dựng ảnh bằng mô hình sinh (inpainting) để hình dung một giả thuyết, **nó không bao giờ được trở thành bằng chứng về nét chữ gốc** **(S25)**.

## 6. Học từ giám sát không đồng nhất và vòng quay dữ liệu

### 6.1 Phổ giám sát của các bộ dữ liệu và dóng hàng chuỗi yếu

Các bộ dữ liệu lịch sử hiện có mang mức chi tiết chú thích không đều **(S26)**:

- **Trang / bề mặt thô** $\to$ mô hình hóa bố cục và tự giám sát.
- **Dòng + văn bản Hán Nôm** $\to$ phân đoạn yếu và mô hình hóa chuỗi.
- **Vùng cắt chữ + nhãn** $\to$ nhận dạng và truy xuất.
- **Trang + hộp ký tự** $\to$ phát hiện có giám sát.
- **Các bản chứng song song** $\to$ tương ứng liên chất liệu.
- **Văn bản tham chiếu Quốc ngữ** $\to$ ràng buộc âm đọc và chuỗi.

Mọi nguồn nên được theo dõi trong một **danh mục dữ liệu huấn luyện có phiên bản**, ghi lại mức chi tiết, chất lượng nhãn, nguồn gốc và cách chia tập—không bao giờ bịa nhãn cho các tác vụ không có dữ liệu và **không bao giờ coi các ký tự chưa chú thích là nền** **(S26)**.

Khi chỉ có các cặp ảnh/văn bản, **giám sát yếu (weak supervision)** dùng phép dóng hàng chuỗi đáng tin cậy với một dòng Hán Nôm đã biết hoặc một âm đọc Quốc ngữ tương ứng sát để đề xuất **các hộp ký tự tạm thời** **(S27)**. Vì phép dóng hàng ràng buộc *thứ tự và số lượng* ký tự chứ không ràng buộc ranh giới điểm ảnh chính xác, **kiểm chứng thị giác vẫn là bắt buộc để có phạm vi hộp chính xác** **(S27)**.

### 6.2 Chưng cất nhiều thầy, embedding liên chất liệu và biến thể tổng hợp

Toàn bộ hệ thống suy luận đa kênh quá đắt để triển khai quy mô lớn, nên nó có thể đóng vai trò một **nhóm nhiều thầy (multi-teacher)** (**Hình học** + **Bố cục** + **Liên bản chứng** + **Nhận dạng** tùy chọn) sinh ra **các ứng viên nhãn giả đồng thuận** **(S28)**. Trước khi huấn luyện một **bộ phát hiện học trò (student detector)** nhỏ và nhanh hơn, các ứng viên phải qua một **cổng chất lượng độc lập**, và các tập kiểm thử phải được cách ly tuyệt đối vì **sự đồng thuận giữa các thầy không phải là ground truth** **(S28)**.

Để thu hẹp khoảng cách về chất liệu và mức xuống cấp giữa giấy, tre, gỗ và đá, các chữ đã dóng hàng (ví dụ `國` trên bốn chất liệu) cung cấp các cặp dương ứng viên cho **học biểu diễn thị giác liên chất liệu** **(S29)**. Tuy nhiên, **các vị trí văn bản tương ứng không tự động là các cặp dương cùng danh tính** (do dị thể hoặc chữ bị thay), nên embedding cần **có ý thức về danh tính (identity-aware)** và giữ được khác biệt giữa các dạng viết **(S29)**.

Các **biến thể tổng hợp** có kiểm soát (**Sạch**, **Mờ**, **Vân / kết cấu**, **Biến dạng**) sinh ra từ nguồn chữ tùy chọn hoặc các vùng cắt đã kiểm chứng có thể tăng độ bền vững trong khi vẫn giữ đúng hình học và siêu dữ liệu về loại hư hại—với điều kiện **chất liệu lịch sử thật vẫn là đích đánh giá cuối cùng** **(S30)**.

### 6.3 Mở rộng bộ mã hóa dùng chung và vòng quay dữ liệu có cổng kiểm định

Như một **hướng mở rộng dài hạn**, ảnh trang, vùng cắt chữ và ảnh dòng có thể được đưa vào một **bộ mã hóa thị giác dùng chung (shared visual encoder)** (nắm bắt nét, thành phần, kết cấu và đặc trưng không gian) với các đầu ra riêng cho từng tác vụ (**Phát hiện**, **Nhận dạng**, **Truy xuất**, **Bố cục**, **Chuỗi**), mỗi đầu ra chỉ được huấn luyện trên các mẫu có giám sát hợp lệ cho nó **(S31)**. Tuy nhiên, **các mô hình chuyên biệt phải được đo chuẩn trước; huấn luyện dùng chung phải chứng minh bằng thực nghiệm rằng nó xứng đáng** **(S31)**.

Về lâu dài, một **vòng quay dữ liệu (data flywheel)** (**Dữ liệu hiện có** $\to$ **Huấn luyện mô hình** $\to$ **Suy luận trên tác phẩm mới** $\to$ **Kiểm chứng** qua các cổng độc lập $\to$ **Tuyển chọn** nhãn có phiên bản) cho phép cải tiến liên tục khi có thêm tác phẩm được số hóa—tách bạch tuyệt đối vòng học với các quyết định vận hành, duy trì một **tập đánh giá độc lập bị khóa**, và chỉ đưa mô hình mới vào dùng sau khi được kiểm chứng độc lập **(S32)**.

## 7. Khung đánh giá, thang ablation và lộ trình nghiên cứu

### 7.1 Các độ đo độc lập theo tác vụ

Bộ đánh giá phải đo bốn tác vụ độc lập để cải thiện ở một chiều không che khuất thất bại ở chiều khác **(S33)**:

| Chiều đánh giá | Độ đo cụ thể được đề xuất | Nguyên tắc cốt lõi |
| :--- | :--- | :--- |
| **01 Hình học** | Precision / recall, IoU, mAP, lỗi tách / gộp | Đúng số lượng $\neq$ phân đoạn đúng **(S33)** |
| **02 Nhận dạng** | Độ chính xác ký tự, top-$k$ recall, CER, trung thực dị thể | Giữ dị thể so với dạng đã chuẩn hóa **(S33)** |
| **03 Dóng hàng** | Tương ứng đúng, chèn / thiếu, độ phủ đoạn văn | Tính đến khác biệt bản in thực **(S33)** |
| **04 Độ tin cậy** | Rủi ro–độ phủ (risk–coverage), độ chính xác khôi phục, khối lượng duyệt, chi phí tính toán | Đo chất lượng từ chối trả lời và hiệu quả định tuyến **(S33)** |

> [!note] Bổ sung — Định nghĩa chuẩn của CER và IoU được nhắc đến ở S33
> Ở **(S33)**, **tỉ lệ lỗi ký tự (Character Error Rate, CER)** đo khoảng cách chỉnh sửa chuỗi (thay thế $S$, xóa $D$, chèn $I$) chia cho độ dài tham chiếu $N_{\text{ref}}$, còn **giao trên hợp (Intersection over Union, IoU)** đo độ chồng lấp giữa hộp dự đoán $B_{\text{pred}}$ và hộp ground truth $B_{\text{gt}}$:
>
> $$\text{CER} = \frac{S + D + I}{N_{\text{ref}}}, \qquad \text{IoU}(B_{\text{pred}}, B_{\text{gt}}) = \frac{|B_{\text{pred}} \cap B_{\text{gt}}|}{|B_{\text{pred}} \cup B_{\text{gt}}|}$$
>
> Lưu ý cảnh báo trên slide **(S33)**: một bộ phát hiện dự đoán 6 hộp trên một dòng 6 ký tự có thể đạt 100% độ chính xác về số lượng trong khi mắc lỗi tách/gộp nghiêm trọng (một hộp gộp hai ký tự và một hộp chữ bị vỡ), điều mà IoU và tỉ lệ lỗi tách/gộp sẽ phơi bày ngay.

### 7.2 Thang ablation, lộ trình thực hành và câu hỏi nghiên cứu

Để tách đóng góp của từng thành phần so với các baseline đơn giản và các phương án cùng chi phí tính toán, đề xuất nêu một **thang ablation (ablation ladder)** bảy bậc, được đánh giá trên **các tác phẩm, chất liệu và bản chứng độc lập được giữ lại (held-out)**, báo cáo cả cải thiện lẫn suy giảm **(S34)**:

- `A0`: Baseline chỉ có hình học
- `A1`: + Khôi phục khoảng trống theo bố cục
- `A2`: + Dóng hàng với tham chiếu
- `A3`: + Đối chiếu liên bản chứng
- `A4`: + Tìm kiếm giả thuyết chung
- `A5`: + Khôi phục / kiểm chứng thích nghi
- `A6`: + Huấn luyện với nhãn giả đã kiểm chứng

Việc thực hiện theo một **lộ trình thực hành sáu giai đoạn** bắt đầu từ dữ liệu tối thiểu: **1. Inventory** (chất liệu, liên kết tác phẩm, độ trung thực của tham chiếu) $\to$ **2. Baseline** (bố cục và phát hiện không phân lớp) $\to$ **3. Alignment** (neo đoạn văn) $\to$ **4. Joint inference** (khôi phục khoảng trống, xử lý tách/gộp) $\to$ **5. Verify** (đo chuẩn, hiệu chỉnh, xuất kết quả) $\to$ **6. Learn** (chỉ huấn luyện mô hình chuyên biệt khi dữ liệu cho phép) **(S35)**. Như vậy, **cột mốc đầu tiên là hình học và dóng hàng đáng tin cậy, không phải một mô hình end-to-end khổng lồ** **(S35)**.

Bốn **câu hỏi nghiên cứu** kiểm chứng được định hướng các thí nghiệm tương lai **(S36)**:

- **RQ1 (Dẫn hướng bằng tham chiếu):** Dẫn hướng bằng văn bản tham chiếu Quốc ngữ có cải thiện định vị so với chỉ dùng hình học không?
- **RQ2 (Khôi phục liên bản chứng):** Các bản chứng độc lập có cải thiện việc phát hiện trên các chất liệu không?
- **RQ3 (Suy luận thích nghi):** Định tuyến công cụ thích nghi có giảm lỗi hoặc chi phí tính toán so với xử lý cố định không?
- **RQ4 (Học từ nhãn giả):** Nhãn giả đã kiểm chứng có cải thiện một bộ phát hiện trên các tác phẩm chưa thấy không?

Slide ghi rõ rằng `RQ1`–`RQ4` là **giả thuyết cần điều tra, không phải kết quả đã xác lập hay tuyên bố về tính mới** **(S36)**.

### 7.3 Tầm nhìn nghiên cứu và các tài liệu phương pháp được chọn

Phần tổng hợp cuối cùng hợp nhất **Bằng chứng thị giác** (*Nó ở đâu?*), **Bằng chứng ngôn ngữ** (*Nó được đọc thế nào?*) và **Các bản chứng lịch sử** (*Khác nhau ở đâu?*) thành **Hình học · danh tính · âm đọc có bằng chứng**, theo ba nguyên tắc: *giữ nguyên khác biệt lịch sử, làm cho độ bất định hiện rõ, và chỉ học từ bằng chứng đã kiểm chứng* **(S37)**.

Ba bài báo bên ngoài được trích dẫn làm **điểm xuất phát về phương pháp** (slide ghi rõ các sơ đồ trong bộ slide là các chuyển thể khái niệm của nhóm, không phải bằng chứng về kết quả đã đạt được trên Hán Nôm) **(S38)**:

- **EpiAgent** (Zhu et al., CVPR 2026) — quan sát thích nghi, lập kế hoạch, thực thi công cụ và đánh giá lại.
- **Soft Teacher** (Xu et al., ICCV 2021) — phát hiện đối tượng bán giám sát và gán nhãn giả có trọng số theo chất lượng.
- **DINOv2** (Oquab et al., 2023/2024) — học biểu diễn thị giác tự giám sát.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Dóng hàng Quốc ngữ $\neq$ nhận dạng danh tính ký tự:** Một âm đọc Quốc ngữ ràng buộc các cách phát âm ứng viên và số lượng trong chuỗi, nhưng hiện tượng đồng âm, dị thể và chữ bị thay trong văn bản khiến riêng âm đọc không xác định duy nhất được chữ Hán Nôm đã viết **(S3, S15, S20)**.
- **Vị trí suy luận $\neq$ phát hiện thị giác:** Nếu bố cục và dóng hàng Quốc ngữ kỳ vọng một ký tự ở chỗ không còn mực nhìn thấy được, hệ thống phải xuất ra một *vị trí suy luận* thay vì "tưởng tượng" ra một hộp bao hoặc coi phục dựng bằng mô hình sinh là bằng chứng nét chữ **(S14–S15, S25)**.
- **Đúng số lượng ký tự $\neq$ phân đoạn đúng:** Một hộp gộp hai ký tự cộng với một ký tự bị vỡ thành hai hộp cho ra đúng số lượng ký tự thật nhưng thất bại cả ở IoU lẫn độ đo lỗi tách/gộp **(S13, S33)**.
- **Dóng hàng liên bản chứng $\neq$ ký tự giống hệt:** Dóng hàng Bản chứng A, B và C ở mức đoạn văn không có nghĩa mọi vị trí tương ứng chứa cùng một chữ; dị thể và việc biên tập bỏ chữ thực sự phải được giữ như các dạng viết riêng, không bị gộp thành các cặp dương trong học tương phản **(S2, S16, S29)**.
- **Đồng thuận của các thầy $\neq$ ground truth:** Sự đồng thuận của nhiều thầy về nhãn giả cần một cổng chất lượng độc lập và đánh giá trên tập giữ lại trước khi huấn luyện các bộ phát hiện học trò **(S28, S32)**.
- **Đề xuất khái niệm $\neq$ kết quả thực nghiệm:** Như đã nêu ở **(S1, S36, S38)**, khung này và `RQ1`–`RQ4` là một thiết kế nghiên cứu cần được kiểm chứng thực nghiệm trên các bản chứng Hán Nôm thật.

## Tóm tắt

- Tài liệu Hán Nôm cổ trải trên các bản chứng giấy, tre, gỗ và đá với mức xuống cấp nặng, chữ bị tách, bị gộp và các dị bản biên tập **(S1–S4)**.
- Thay vì một quy trình cứng nhắc Detect $\to$ Recognize $\to$ Align, đề xuất dùng một **bộ điều phối AI** và **Bản ghi đoạn văn dùng chung** để giữ các giả thuyết cạnh tranh cho đến khi được kiểm chứng trên điểm ảnh gốc **(S5–S8)**.
- **Cảm nhận thị giác** kết hợp chuẩn hóa theo chất liệu, phát hiện bất thường bố cục và khôi phục tách/gộp/ROI **(S11–S14)**, còn **suy luận so sánh** tối ưu một hàm mục tiêu trên lưới năm kênh gắn kết phát hiện, mực, bố cục, âm đọc Quốc ngữ và tương ứng liên bản chứng **(S15–S21)**.
- **Khôi phục thích nghi** định tuyến từng loại lỗi tới công cụ rẻ trước và báo trạng thái/nguồn gốc riêng cho hình học, danh tính, âm đọc và dóng hàng **(S22–S25)**.
- **Học từ dữ liệu** tận dụng dóng hàng yếu, nhãn giả nhiều thầy qua cổng chất lượng, embedding liên chất liệu có ý thức về danh tính và các biến thể tổng hợp có kiểm soát trong một vòng quay dữ liệu với bộ đánh giá bị khóa **(S26–S32)**, được đánh giá bằng các độ đo độc lập và thang ablation `A0`–`A6` **(S33–S38)**.

## Câu hỏi ôn tập và câu hỏi vấn đáp có thể gặp

1. **Đặt bài toán và các kiểu thất bại:** Vì sao các quy trình OCR tuần tự thông thường (`Detect -> Recognize -> Align`) thất bại nặng nề trên bản thảo Hán Nôm cổ, và bốn kiểu thất bại cụ thể được minh họa ở **(S4)** là gì?
2. **Tách bạch nhận thức:** Giải thích sự khác nhau giữa *nhìn thấy + có bằng chứng*, *nhìn thấy + chưa xác định* và *được kỳ vọng nhưng vắng mặt (vị trí suy luận)* **(S25)**. Vì sao coi phục dựng ảnh bằng mô hình sinh là bằng chứng nét chữ lại vi phạm tính trung thực lịch sử?
3. **Bộ điều phối so với diffusion:** Suy luận lặp ở mức đoạn văn giống lấy mẫu diffusion theo nghĩa nào, và hai khác biệt cốt lõi về điểm ảnh đầu vào và cách dừng là gì **(S9)**?
4. **Tranh chấp tách/gộp mẫu:** Trong ví dụ Giấy A, Giấy B và Tre C **(S7–S8)**, Giấy B và văn bản tham chiếu Quốc ngữ gợi ý năm vị trí trong khi Giấy A có bốn hộp. Vì sao riêng Giấy B và văn bản tham chiếu *không đủ* để cho phép tách hộp rộng của Giấy A?
5. **Tính khả thi khi khởi đầu lạnh:** Giả sử bạn không có mô hình nhận dạng ký tự Hán Nôm nào có nhãn và không có từ điển. Vẫn học được gì trực tiếp từ ảnh bản chứng thô, và tính xác định duy nhất bị phá vỡ ở đâu **(S10)**?
6. **Quốc ngữ như ràng buộc mềm:** Nêu một lý do NLP cụ thể vì sao dóng hàng Quốc ngữ chỉ là ràng buộc *mềm* đối với danh tính chữ Hán Nôm, ngay cả khi âm đọc của đoạn văn được biết chắc 100% **(S3, S15, S20)**.
7. **Cạm bẫy đánh giá:** Vì sao độ chính xác về số lượng ký tự (hay cả BLEU / độ chính xác âm đọc ở mức đoạn) không đủ để đánh giá phân đoạn OCR Hán Nôm? Bốn nhóm độ đo ở **(S33)** khắc phục điều này thế nào?
8. **Học biểu diễn liên chất liệu:** Vì sao **(S29)** cảnh báo rằng các vị trí văn bản tương ứng trên các bản chứng Giấy, Tre, Gỗ và Đá *không* tự động là cặp dương cho học biểu diễn tương phản?
9. **Nhãn giả và rò rỉ dữ liệu:** Trong thiết kế chưng cất nhiều thầy và vòng quay dữ liệu **(S28, S32)**, những biện pháp nào ngăn thiên lệch xác nhận và nhiễm bẩn tập kiểm thử?
10. **Chính sách định tuyến và ablation:** Vì sao **(S22)** cho rằng một chính sách ánh xạ lỗi sang công cụ tất định là baseline mạnh so với định tuyến bằng LLM, và thang ablation `A0`–`A6` **(S34)** kiểm tra thế nào việc mỗi thành phần thêm vào có thực sự xứng với chi phí tính toán?

> [!question]- Đáp án ngắn
> 1. Quy trình tuần tự chốt cứng hộp bao và nhãn ký tự từ sớm: một nét mờ bị bỏ sót có độ tin cậy bằng không và bị loại vĩnh viễn, một hộp gộp buộc bộ nhận dạng xử lý hai chữ cùng lúc, và một chữ bị vỡ đưa các bộ thủ rời rạc vào bộ nhận dạng. Bốn kiểu thất bại là **(1) mất ký tự** (nét mờ), **(2) gộp ký tự** (hộp chạm nhau/quá lớn), **(3) chữ bị vỡ** (bộ thủ rời bị tách thành các hộp riêng) và **(4) lệch văn bản** (bản in bỏ hoặc thay đổi một chữ) **(S4–S5)**.
> 2. *Nhìn thấy + có bằng chứng* nghĩa là bằng chứng mực hỗ trợ một hộp và danh tính đã xác định; *nhìn thấy + chưa xác định* nghĩa là hộp dựa trên điểm ảnh còn lại, nhưng danh tính Unicode còn nhập nhằng (từ chối thay vì đoán); *được kỳ vọng nhưng vắng mặt* nghĩa là dóng hàng/bố cục dự đoán một vị trí ở chỗ không còn mực—được báo là *vị trí suy luận*, không bao giờ là một phát hiện. Phục dựng bằng mô hình sinh bịa ra các nét trông hợp lý nhưng không được quan sát thực tế, làm hỏng nguồn gốc cổ tự học **(S25)**.
> 3. Cả hai đều tinh chỉnh một trạng thái qua nhiều bước (giống khử nhiễu dần). Tuy nhiên, **(a)** suy luận trên bản thảo giữ **điểm ảnh gốc cố định tuyệt đối** (chỉ cập nhật *cách diễn giải*/giả thuyết, không cập nhật điểm ảnh), và **(b)** bộ điều phối có thể **mở lại** một giả thuyết trước đó hoặc **dừng với một âm đọc chưa biết** thay vì buộc phải sinh ra một mẫu hoàn chỉnh **(S9)**.
> 4. Các bản chứng khác có thể định vị *chỗ* xảy ra khác biệt, và văn bản tham chiếu gợi ý hai vị trí được kỳ vọng (`r3–r4`), nhưng Giấy A có thể thực sự có âm đọc ngắn hơn hoặc bỏ chữ (`H2`). Vì vậy, vùng cắt độ phân giải cao gốc của Giấy A phải cung cấp bằng chứng điểm ảnh trực tiếp (ví dụ một khe ít mực đúng khoảng cách chữ cục bộ) trước khi chấp nhận tách (`H1`) **(S7–S8)**.
> 5. Khi khởi đầu lạnh, hệ thống có thể chuẩn hóa chất liệu, đề xuất các vùng mực/cột/khoảng trống không phân lớp, phân cụm các chữ lặp lại về thị giác và suy ra các tương ứng tạm thời với các mốc chuỗi yếu—khiến một **bộ phát hiện không phân lớp** hữu ích ngay lập tức. Danh tính Unicode chính xác và âm đọc đã khử nhập nhằng vẫn không xác định được nếu thiếu từ điển, kho chữ hoặc nhãn bên ngoài **(S10)**.
> 6. Thứ nhất, Hán Nôm có hiện tượng đồng âm rất phổ biến và ánh xạ âm–chữ một-nhiều (nhiều chữ Hán hoặc Nôm có cùng một âm tiết Quốc ngữ). Thứ hai, dị thể theo người chép/vùng miền và các khác biệt văn bản thực sự khiến bản chứng vật lý có thể viết một chữ khác với bản chuẩn **(S3, S15–S16, S20)**.
> 7. Một dòng có một hộp gộp (`-1`) và một chữ bị tách (`+1`) có đúng số hộp (`0` lỗi ròng) trong khi sai cả hai hộp bao. Tách riêng **(01) Hình học** (IoU, mAP, lỗi tách/gộp), **(02) Nhận dạng** (CER, top-$k$ recall, trung thực dị thể), **(03) Dóng hàng** (tương ứng, chèn/thiếu) và **(04) Độ tin cậy** (rủi ro–độ phủ, chi phí) ngăn một tác vụ che giấu lỗi của tác vụ khác **(S33)**.
> 8. Hai bản chứng được dóng hàng cùng một vị trí văn bản có thể dùng dị thể khác nhau, từ đồng nghĩa hoặc chữ bị người chép thay—hoặc một bản có thể bị hư/lệch. Coi chúng một cách máy móc là cặp dương sẽ kéo các dạng viết khác nhau lại gần nhau trong không gian embedding, xóa mất tính trung thực dị thể **(S29)**.
> 9. Thứ nhất, nhãn giả đồng thuận phải qua một **cổng chất lượng độc lập** (không bao giờ coi sự đồng thuận của các thầy là ground truth). Thứ hai, các ký tự chưa chú thích không được coi là nền âm. Thứ ba, một **tập đánh giá độc lập bị khóa** gồm các tác phẩm, chất liệu và bản chứng giữ lại phải được cách ly tuyệt đối khỏi vòng quay dữ liệu **(S26, S28, S32, S34)**.
> 10. Một bảng quy tắc tất định ánh xạ trực tiếp các bất thường quan sát được (khoảng trống $\to$ tìm ROI, độ rộng bất thường $\to$ tách bằng chiếu, tương phản thấp $\to$ góc nhìn khác) với độ trễ và chi phí không đáng kể, trong khi định tuyến học được/LLM thêm chi phí và độ dao động cần được biện minh so với các baseline cùng chi phí tính toán. Thang `A0`–`A6` thêm từng cơ chế một (bố cục $\to$ dóng hàng $\to$ liên bản chứng $\to$ tìm kiếm chung $\to$ kiểm chứng thích nghi $\to$ huấn luyện nhãn giả) trên các tác phẩm giữ lại để định lượng cả cải thiện lẫn suy giảm **(S22, S34)**.

## Tài liệu tham khảo

- Bài trình bày seminar: `Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (local teaching source)` (slide 1–38, tài liệu riêng của môn học, không công bố).
- Zhu et al. (CVPR 2026). *EpiAgent: Adaptive observation, planning, tool execution and reevaluation* (`https://arxiv.org/abs/2604.09367`) **(S38)**.
- Xu et al. (ICCV 2021). *Soft Teacher: End-to-End Semi-Supervised Object Detection with Soft Teacher* (`https://arxiv.org/abs/2106.09018`) **(S38)**.
- Oquab et al. (2023/2024). *DINOv2: Learning Robust Visual Features without Supervision* (`https://arxiv.org/abs/2304.07193`) **(S38)**.

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
