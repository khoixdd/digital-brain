---
title: Seminar Prompt Compression — Nén Prompt cho Hỏi đáp Đa bước (Prompt Compression for Multi-Step QA)
note_id: natural-language-processing-research-seminars-prompt-compression-multi-step-qa
lang: vi
type: article
order: 203
sources:
  - Prompt Compression for Multi-Step QA (local teaching source) (slides 1–19)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 6eb746890778
tags:
  - natural-language-processing
  - seminar
  - prompt-compression
  - multi-hop-qa
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài seminar `Prompt Compression for Multi-Step QA (local teaching source)` (các slide 1–19 kèm ghi chú thuyết trình). Ký hiệu **(S12)** nghĩa là slide số 12. Thông tin sinh viên trình bày và giảng viên hướng dẫn trên slide mở đầu được lược bỏ để đảm bảo quyền riêng tư.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung seminar và kết quả bài báo gốc kèm số slide. Các khối hoặc tiểu mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích thêm, sơ đồ Mermaid và mã Python chạy được nhằm hỗ trợ tự học; chúng không nằm trong slide gốc.
> **Trạng thái duyệt.** Được tạo từ slide và ghi chú thuyết trình, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Các hệ thống Retrieval-Augmented Generation (RAG) hiện nay thường truy xuất 10–20 đoạn văn bản (passages) và đưa toàn bộ vào cùng một prompt, gây ra nút thắt nghiêm trọng về chi phí, độ trễ và sự nhiễu thông tin **(S2)**. Khi câu hỏi đòi hỏi **suy luận đa bước (multi-step / multi-hop reasoning)**, các bộ nén prompt **một lượt (one-pass)** thông thường thất bại vì những câu chứa bằng chứng cho các bước suy luận sau thường ít hoặc không dùng chung từ nào với câu hỏi ban đầu **(S3, S8–S9)**. Seminar này hệ thống hóa bài toán, khảo sát các nhóm phương pháp nén prompt hiện có, phân tích **IterCOMP** (Yun & Kim, ACL 2026) — một phương pháp nén trích xuất lặp không cần huấn luyện lại **(S1, S7, S10–S15)** — và trình bày kế hoạch tái cài đặt bằng Python cùng đánh giá trên các bộ dữ liệu tiếng Anh và bộ dữ liệu tiếng Việt **VIMQA** **(S16–S19)**.

Theo phép ẩn dụ trực quan ở slide mở đầu **(S1)**, nén prompt giống như khi làm bài đọc hiểu kiểu IELTS: người đọc tô sáng (highlight) các câu then chốt và danh từ quan trọng (ví dụ: *"It rises on the Tibetan Plateau in China..."* và *"Scientists warn that the delta may receive less sediment..."*) rồi chỉ giữ lại phần cốt lõi trước khi trả lời.

**Mục tiêu học tập.** Sau khi học xong ghi chú seminar này, bạn có thể:

- Giải thích vì sao việc nhồi 10–20 đoạn văn truy xuất vào prompt RAG làm giảm cả hiệu năng tính toán lẫn độ chính xác suy luận, và vì sao hỏi đáp đa bước tạo ra "cái bẫy manh mối cầu nối" (bridge-clue trap) **(S2–S3)**.
- Phát biểu bài toán nén prompt trích xuất (extractive prompt compression) với reader LLM cố định và cân bằng giữa độ đúng câu trả lời (EM, F1) với độ gọn (compression ratio) **(S4–S6)**.
- Phân loại năm nhóm phương pháp nén prompt và lý giải nguyên nhân các bộ nén một lượt làm rơi bằng chứng ở các bước suy luận sau **(S7–S9)**.
- Theo dõi trọn vẹn vòng lặp của IterCOMP — tách câu, chấm điểm lai bằng `bge-m3` ($0.6 \times \text{semantic} + 0.4 \times \text{keyword}$), bộ đánh giá đủ ý bằng LLM (LLM judge) và sinh câu hỏi tiếp theo (follow-up query) — cùng các kết quả và thực nghiệm loại bỏ thành phần (ablation) từ bài báo gốc **(S10–S15)**.
- Đánh giá thiết kế thực nghiệm so sánh IterCOMP với `One-pass`, `LLMLingua-2`, `LongLLMLingua`, `No compression` và `Oracle` trên HotpotQA, 2WikiMultiHopQA, MuSiQue và VIMQA, bao gồm việc đo chi phí đầu-cuối (end-to-end cost) của vòng lặp **(S16–S19)**.

## 1. Giới thiệu và động lực (S2–S3)

### 1.1 Nút thắt phình prompt trong hệ thống RAG (S2)

Trong một quy trình RAG điển hình, người dùng đặt một câu hỏi ngắn, bộ truy xuất lấy về 10–20 tài liệu, và toàn bộ nội dung đó được ghép nối vào prompt cùng với câu hỏi **(S2)**. Theo ví dụ so sánh trong ghi chú thuyết trình, điều này giống như đi thi mà được phát cả một thư viện thay vì vài trang ghi chú cô đọng **(S2)**.

Việc nhồi toàn bộ tài liệu truy xuất vào prompt gây ra ba vấn đề thực tế **(S2)**:

1. **Tốn kém và chậm:** Chi phí gọi mô hình và thời gian phản hồi tăng trực tiếp theo số lượng token đầu vào mà LLM phải xử lý.
2. **Bị phân tâm bởi nhiễu:** Các câu chứa bằng chứng thật sự bị chôn vùi giữa hàng chục đoạn văn không liên quan hoặc chỉ trùng từ khóa bề mặt.
3. **Vượt quá giới hạn ngữ cảnh (context limit):** Các mô hình nhỏ hoặc triển khai cục bộ có cửa sổ ngữ cảnh hữu hạn, dễ bị tràn khi nhận 10–20 đoạn dài.

Nút thắt này xuất hiện ở hầu hết các ứng dụng RAG thực tế, bao gồm chatbot doanh nghiệp, tìm kiếm web tích hợp AI (như Claude hay ChatGPT bật chế độ tìm kiếm), trợ lý pháp lý và y tế, cũng như các AI agent tự hành **(S2)**.

### 1.2 Hỏi đáp đa bước (Multi-Hop QA) và cái bẫy manh mối cầu nối (S3)

**Hỏi đáp đa bước (multi-step / multi-hop question answering)** bao gồm những câu hỏi không thể trả lời từ một đoạn văn đơn lẻ, mà bắt buộc phải nối nhiều mảnh thông tin rải rác trên nhiều tài liệu khác nhau **(S3)**. Xét ví dụ xuyên suốt hai bước sau **(S3)**:

> *"What is the capital of the country where the Mekong River rises?"* (Thủ đô của quốc gia nơi sông Mê Kông bắt nguồn là gì?)

1. **Bước 1 (Tài liệu A):** *"The Mekong rises in China."* $\rightarrow$ Cho ra **manh mối cầu nối (bridge clue)** `"China"`.
2. **Bước 2 (Tài liệu B):** *"Beijing is the capital of China."* $\rightarrow$ Chỉ có thể tìm đúng sau khi đã biết `"China"`; cho ra đáp án cuối cùng `"Beijing"`.

```mermaid
flowchart LR
    Q["Question: Capital of country where Mekong rises?"] -->|"Step 1: Country?"| A["Doc A: Mekong rises in China"]
    A -->|"Bridge clue: China (not in Q)"| B["Doc B: Beijing is the capital of China"]
    B -->|"Step 2: Capital?"| Ans["Answer: Beijing"]
```

Giống như một thám tử phá án, hệ thống phải tìm được manh mối 1 trước rồi mới có cơ sở truy tìm manh mối 2 **(S3)**. Điểm mấu chốt là thực thể cầu nối `"China"` **không hề xuất hiện trong câu hỏi gốc**, còn Tài liệu B **không bao giờ nhắc tới `"Mekong"`**. Vì vậy, bất kỳ phương pháp truy xuất hay nén prompt nào chỉ chấm điểm theo câu hỏi gốc đều có thể loại bỏ nhầm Tài liệu B ngay từ đầu **(S3)**.

## 2. Phát biểu bài toán, mục tiêu và phạm vi (S4–S6)

### 2.1 Quy trình bốn bước và đánh giá với Reader cố định (S4)

Bài toán được phát biểu ngắn gọn như sau **(S4)**:

> *Cho một câu hỏi và nhiều tài liệu đã truy xuất, hãy chọn ra ít câu nhất mà vẫn giúp AI trả lời chính xác.*

Quy trình đánh giá cô lập bộ nén qua bốn giai đoạn **(S4)**:

1. **Đầu vào (Input):** Một câu hỏi đa bước và 10–20 đoạn văn bản đã được hệ thống RAG truy xuất sẵn.
2. **Bộ nén (Compressor — thành phần nghiên cứu chính):** Giữ lại những câu quan trọng và loại bỏ nhiễu (ví dụ: giữ 2 câu, bỏ hàng chục câu còn lại).
3. **Ngữ cảnh cô đọng (Compact context):** Một tập hợp nhỏ các câu được giữ **nguyên văn (verbatim)**, ngắn hơn nhiều lần so với văn bản gốc.
4. **AI trả lời (Reader LLM):** Một LLM có sẵn (off-the-shelf) đọc ngữ cảnh cô đọng và sinh câu trả lời (ví dụ: `"Beijing"`).

Vì bộ truy xuất và reader LLM được giữ cố định hoàn toàn giữa các phương pháp so sánh, mọi chênh lệch về điểm số đều phản ánh trực tiếp chất lượng của bộ nén **(S4)**.

### 2.2 Hai mục tiêu đối nghịch và phạm vi nghiên cứu (S5)

Bài toán nén prompt phải dung hòa hai mục tiêu trái ngược nhau **(S5)**:

- **Độ chính xác của câu trả lời:** Đo bằng **Exact Match (EM)** và **F1** ở mức token khi so sánh đáp án dự đoán với đáp án chuẩn (gold answer).
- **Độ ngắn gọn:** Đo bằng **tỷ lệ nén (compression ratio)**, tức số token sau nén chia cho số token trước nén (càng nhỏ càng gọn; theo bài báo IterCOMP, ngữ cảnh sau nén chỉ giữ khoảng **14–37%** số token tùy bộ dữ liệu) **(S5–S6)**.

Nếu nén về 0 token thì đạt độ gọn tuyệt đối nhưng không thể trả lời được gì, do đó cần cân bằng giữa độ chính xác và tỷ lệ nén **(S5)**.

| Khía cạnh | Trong phạm vi (In Scope) **(S5)** | Ngoài phạm vi (Out of Scope) **(S5)** |
| --- | --- | --- |
| **Hình thức nén** | Nén trích xuất (extractive), giữ nguyên văn câu gốc | Nén tóm tắt viết lại (trừ khi dùng làm baseline) |
| **Chế độ huấn luyện** | Dùng mô hình có sẵn (off-the-shelf), không huấn luyện thêm | Huấn luyện lại hoặc tinh chỉnh reader LLM |
| **Nguồn tài liệu** | Các đoạn văn đã truy xuất sẵn cho từng câu hỏi | Cải tiến bộ truy xuất ban đầu hoặc tìm kiếm thêm trên Internet |

### 2.3 Ví dụ đầu vào – đầu ra cụ thể (S6)

Giả sử hệ thống nhận câu hỏi *"What is the capital of the country where the Mekong rises?"* cùng 6 câu ứng viên trích từ các đoạn văn truy xuất **(S6)**:

1. *"The Mekong flows through 6 countries."* — **Nhiễu**
2. *"The Mekong rises in Tibet, China."* — **Cần thiết**
3. *"The Mekong Delta is Vietnam's largest rice bowl."* — **Nhiễu**
4. *"Beijing is the capital of China."* — **Cần thiết**
5. *"Shanghai is China's financial center."* — **Nhiễu**
6. *"Vientiane, the capital of Laos, lies on the Mekong."* — **Nhiễu (câu gây nhiễu đánh lừa)**

Câu số 6 đặc biệt dễ gây nhầm lẫn vì nó chứa đồng thời cả `"capital"` và `"Mekong"` như câu hỏi gốc dù nói về một quốc gia khác **(S6)**. Bộ nén lý tưởng tạo ra ngữ cảnh cô đọng $C$:

> *"The Mekong rises in Tibet, China. Beijing is the capital of China."*

Ở đây chỉ có $2/6$ câu ($\approx 33\%$) được giữ lại; reader LLM đọc $C$ và trả lời `"Beijing"` **(S6)**. Trong thực tế với 10–20 đoạn văn, IterCOMP giữ lại khoảng $14\text{--}37\%$ số token **(S6)**.

## 3. Các hướng tiếp cận hiện có và hạn chế của nén một lượt (S7–S9)

### 3.1 Năm nhóm phương pháp nén Prompt (S7)

Các nghiên cứu trước đây cùng phương pháp trọng tâm được chia thành năm nhóm **(S7)**:

| Nhóm phương pháp | Cơ chế cốt lõi | Phương pháp tiêu biểu | Hạn chế chính |
| --- | --- | --- | --- |
| **Xóa token (Token deletion)** | Loại bỏ token ít thông tin bằng LM nhỏ hoặc bộ phân loại token | Selective-Context, LLMLingua, LLMLingua-2 | Không (hoặc hầu như không) xét đến câu hỏi |
| **Có xét câu hỏi (Question-aware)** | Xếp hạng tài liệu/token theo câu hỏi | LongLLMLingua | Chỉ nhìn thấy **câu hỏi gốc** |
| **Trích xuất (Extraction)** | Chọn các câu gần với câu hỏi nhất | RECOMP (extractive) | Bỏ sót các câu ở bước suy luận sau |
| **Tóm tắt (Summarization)** | Viết lại nội dung (hoặc tóm tắt từng đoạn) | RECOMP (abstractive), CompAct | **Cần huấn luyện** |
| **Lặp (Iterative)** | Chọn câu, tự hỏi *"đủ chưa?"*, viết câu hỏi tiếp theo và lọc lại | **IterCOMP (ACL 2026)** | Tốn **thêm lượt gọi LLM** trong vòng lặp |

Điểm phân biệt mang tính quyết định là không một nhóm nào trong bốn nhóm đầu tiên tự viết câu hỏi phụ (follow-up question) để truy tìm tiếp bằng chứng, trong khi IterCOMP làm điều đó **(S7)**.

### 3.2 Nén một lượt (One-Pass Compression) hoạt động thế nào? (S8)

Phần lớn các phương pháp không lặp đều thực hiện **nén một lượt (one-pass compression)**, tức chỉ tham chiếu câu hỏi gốc đúng một lần qua ba bước **(S8)**:

1. **Chấm điểm từng câu:** Đo độ tương đồng giữa từng câu trong tài liệu với câu hỏi gốc.
2. **Giữ nhóm điểm cao nhất:** Xếp hạng theo điểm, giữ lại một số câu đứng đầu và bỏ phần còn lại.
3. **Chuyển cho AI trả lời:** Đưa các câu đã chọn cho reader LLM rồi dừng ngay — không kiểm tra xem bằng chứng đã đủ hay chưa và không quay lại tìm thêm.

Với các câu hỏi **một bước** như *"What is the capital of China?"*, nén một lượt hoạt động tốt vì câu chứa đáp án trông rất giống câu hỏi **(S8)**. Ngược lại, với câu hỏi **đa bước**, các câu phục vụ những bước sau hiếm khi giống câu hỏi ban đầu nên dễ bị loại bỏ — giống như chiếc bút đánh dấu chỉ tô những câu chia sẻ từ với câu hỏi gốc **(S8)**.

### 3.3 Nén một lượt thất bại ở đâu: Phân tích ví dụ minh họa (S9)

Khi áp dụng nén một lượt giữ top-2 câu dựa trên câu hỏi gốc cho ví dụ sông Mê Kông gồm 6 câu, ta thu được thứ hạng minh họa sau **(S9)**:

| Câu văn | Điểm minh họa | Hành động một lượt | Chẩn đoán |
| --- | --- | --- | --- |
| *"Vientiane, capital of Laos, lies on the Mekong."* | `0.82` | **Giữ** (sai hướng) | Trùng cả `"capital"` và `"Mekong"` với câu hỏi |
| *"The Mekong rises in Tibet, China."* | `0.74` | **Giữ** | Bằng chứng đúng cho bước 1 |
| *"The Mekong flows through 6 countries."* | `0.61` | Bỏ | Nhiễu |
| *"Shanghai is China's financial center."* | `0.31` | Bỏ | Nhiễu |
| *"Beijing is the capital of China."* | `0.28` | **Bị bỏ** (rất cần!) | Không hề nhắc tới `"Mekong"` |
| *"The Mekong Delta is Vietnam's rice bowl."* | `0.19` | Bỏ | Nhiễu |

Do câu *"Beijing is the capital of China."* chỉ đạt `0.28` điểm nên bị loại bỏ **(S9)**. Khi chỉ nhận được câu về Viêng Chăn cùng câu về Tây Tạng, reader LLM trả lời **`"Vientiane"`** thay vì **`"Beijing"`**. Muốn tìm được câu về Bắc Kinh, hệ thống phải biết `"China"` từ bước 1 trước — vì vậy cần nén nhiều lượt **(S9)**.

## 4. Phương pháp chính: Nén đa bước IterCOMP (S10–S15)

### 4.1 Ý tưởng cốt lõi: Nén trong vòng lặp tự kiểm tra (S10–S11)

Thay vì chọn một lần rồi dừng, **nén đa lượt (multi-pass compression)** bổ sung bước **Lưu (Save)**, bước **Kiểm tra (Check)** bằng LLM và vòng lặp **Hỏi tiếp (Follow-up)** **(S10)**:

- **Một lượt:** $\text{Question} \rightarrow \text{Filter} \rightarrow \text{Answer}$.
- **Nhiều lượt (IterCOMP):** $\text{Question} \rightarrow \text{Filter} \rightarrow \text{Save} \rightarrow \text{Check}$; nếu bằng chứng chưa đủ, LLM viết một **câu hỏi tiếp theo** mang theo manh mối cầu nối vừa phát hiện rồi quay lại bước **Filter** **(S10)**.

Cụ thể, **IterCOMP** (Yun & Kim, ACL 2026) vận hành một vòng lặp 4 bước không cần huấn luyện với giới hạn **tối đa 5 vòng** **(S11)**:

```mermaid
flowchart LR
    S1["1. Split: Cut each document into sentences"] --> S2["2. Score & filter: Keep top 10-15% via bge-m3"]
    S2 --> S3{"3. LLM judge: Enough to answer?"}
    S3 -->|"Yes"| Out["Output accumulated context -> Reader LLM"]
    S3 -->|"Not yet (max 5 rounds)"| S4["4. Follow-up: LLM names missing info & writes new query"]
    S4 -->|"Follow-up = new query"| S2
```

1. **Tách câu (Split):** Chia nhỏ từng tài liệu truy xuất thành các câu riêng lẻ **(S11)**.
2. **Chấm điểm và lọc (Score & filter):** Dùng `bge-m3` chấm điểm toàn bộ câu theo truy vấn hiện tại và giữ lại nhóm top $10\text{--}15\%$ **(S11)**.
3. **Bộ đánh giá LLM (LLM judge):** Một LLM có sẵn đọc tập câu đã tích lũy qua các vòng để phán đoán xem đã đủ trả lời câu hỏi gốc chưa **(S10–S11)**. Nếu **Đủ (Yes)**, dừng vòng lặp và chuyển ngữ cảnh đã gom cho reader LLM.
4. **Câu hỏi tiếp theo (Follow-up):** Nếu **Chưa đủ (Not yet)**, LLM chỉ ra thông tin còn thiếu và viết một câu hỏi tiếp theo làm **truy vấn mới** cho Bước 2; các câu lọc được ở vòng mới sẽ được cộng dồn vào tập bằng chứng (tối đa 5 vòng) **(S11)**.

Ba đặc tính nổi bật của IterCOMP là **(S11)**:
- **Không cần huấn luyện:** Chỉ ghép `bge-m3` và một LLM có sẵn.
- **Thích ứng theo độ khó:** Câu hỏi dễ dừng sớm, câu hỏi nhiều bước chạy nhiều vòng hơn.
- **Hoạt động như người nghiên cứu:** Tìm kiếm, tự hỏi *"đã đủ chưa?"*, rồi đặt câu hỏi mới để tìm tiếp.

### 4.2 Chấm điểm câu lai ghép với BGE-M3 (S12)

Để bước lọc diễn ra nhanh và rẻ, **chỉ mô hình nhúng `bge-m3` thực hiện chấm điểm câu** — hoàn toàn không gọi LLM ở Bước 2 **(S12)**. Mỗi câu $s$ được chấm theo truy vấn hiện tại $q$ bằng tổ hợp có trọng số của hai thành phần từ `bge-m3` **(S12)**:

1. **Điểm ngữ nghĩa (Semantic score, trọng số $\lambda = 0.6$):** Đo xem câu có cùng ý nghĩa với truy vấn không ngay cả khi dùng từ khác; về mặt kỹ thuật, `bge-m3` biểu diễn $q$ và $s$ thành hai vector dày (dense vectors) và tính **tích vô hướng (inner product)** của chúng.
2. **Điểm từ khóa (Keyword score, trọng số $1 - \lambda = 0.4$):** Đo mức độ trùng khớp các từ quan trọng như tên riêng, con số, ngày tháng; về mặt kỹ thuật, `bge-m3` gán trọng số quan trọng cho từng từ và tính **độ trùng từ có trọng số (weighted word overlap)**.

$$
\text{Score}(q, s) = 0.6 \times \text{Semantic}(q, s) + 0.4 \times \text{Keyword}(q, s)
$$

Ghi chú thuyết trình slide 12 dẫn lại kết quả ablation thành phần điểm trên tập MuSiQue của bài báo để chứng minh cả hai tín hiệu đều cần thiết **(S12)**:
- **Chỉ Semantic:** $\text{F1} = 27.03$
- **Chỉ Keyword:** $\text{F1} = 25.19$
- **Kết hợp ($\lambda = 0.6$):** $\text{F1} = 27.36$

Sau khi chấm điểm, các câu được xếp hạng và lọc theo phân vị (percentile): bài báo giữ **top 10% (phân vị thứ 90)** cho MuSiQue và HotpotQA, và **top 15% (phân vị thứ 85)** cho 2WikiMultiHopQA **(S12)**. Vì truy vấn thay đổi thành câu hỏi tiếp theo qua từng vòng, **toàn bộ các câu đều được chấm điểm lại ở mỗi vòng** **(S12)**.

Ví dụ minh họa cho truy vấn tiếp theo *"What is the capital of China?"* **(S12)**:

| Câu trong tài liệu | Ngữ nghĩa (Semantic) | Từ khóa (Keyword) | Điểm lai ($0.6 S + 0.4 K$) | Quyết định |
| --- | --- | --- | --- | --- |
| *"Beijing is the capital of China."* | `0.92` | `0.90` | `0.91` | **Giữ** |
| *"Shanghai is China's financial center."* | `0.55` | `0.48` | `0.52` | Bỏ |
| *"The Mekong flows through 6 countries."* | `0.15` | `0.08` | `0.12` | Bỏ |

### 4.3 Minh họa chi tiết 4 vòng cho câu hỏi 4 bước (S13–S14)

Slide 13 và 14 theo dõi một câu hỏi gồm 4 bước suy luận **(S13–S14)**:

> *"In what year was the imperial palace in the capital of the country where the Mekong rises completed?"* (Hoàng cung tại thủ đô của quốc gia nơi sông Mê Kông bắt nguồn được hoàn thành vào năm nào?)

Chuỗi suy luận đúng là $\text{Mekong} \rightarrow \text{China} \rightarrow \text{Beijing} \rightarrow \text{Forbidden City} \rightarrow \text{1420}$ **(S13–S14)**.

- **Thất bại của nén một lượt (giữ top-4 câu theo câu hỏi gốc):** Nén một lượt giữ nhầm câu gây nhiễu *"Phnom Penh's Royal Palace, on the Mekong, dates from 1866."* vì câu này có cả `"palace"`, `"Mekong"` và một năm **(S13–S14)**. Trong khi đó, các câu về Bắc Kinh và năm `1420` bị loại bỏ, khiến reader LLM chỉ thấy năm `1866` và trả lời sai là **`1866`** **(S13–S14)**.
- **IterCOMP (4 vòng):** Mỗi vòng bổ sung thêm đúng một mắt xích vào **sổ tay bằng chứng (Evidence Notebook)** **(S13–S14)**:

| Vòng | Truy vấn đang dùng | Câu tốt nhất được lưu thêm | Phán đoán của LLM Judge |
| --- | --- | --- | --- |
| **Vòng 1** | Câu hỏi gốc | *"The Mekong rises in China."* | Chưa đủ $\rightarrow$ *"What is the capital of China?"* |
| **Vòng 2** | *"What is the capital of China?"* | *"Beijing is the capital of China."* | Chưa đủ $\rightarrow$ *"Name of Beijing's imperial palace?"* |
| **Vòng 3** | *"Name of Beijing's imperial palace?"* | *"The Forbidden City is Beijing's imperial palace."* | Chưa đủ $\rightarrow$ *"When was the Forbidden City completed?"* |
| **Vòng 4** | *"When was the Forbidden City completed?"* | *"The Forbidden City was completed in 1420."* | **Đủ (APPROVED), dừng** |

Kết thúc Vòng 4, reader LLM chỉ đọc **đúng 4 câu đã lưu** — tạo thành chuỗi suy luận hoàn chỉnh — và trả lời đúng **`1420`** **(S13–S14)**. Trong thực nghiệm của bài báo trên MuSiQue, số vòng trung bình tự động tăng theo độ phức tạp câu hỏi: khoảng **2 vòng** cho câu hỏi 2 bước và **3 vòng** cho câu hỏi 4 bước **(S14)**.

### 4.4 Kết quả thực nghiệm và Ablation báo cáo trong Yun & Kim (2026) (S15)

Slide 15 tổng hợp kết quả được báo cáo trong bài báo Yun & Kim (2026) với reader **LLaMA-3-8B** đánh giá zero-shot (nhóm seminar chưa chạy tái lập tại thời điểm trình bày) **(S15)**:

| Bộ dữ liệu | Tài liệu thô — F1 (Tỷ lệ token đọc) | IterCOMP — F1 (Tỷ lệ token đọc) | Mức tăng F1 |
| --- | --- | --- | --- |
| **MuSiQue** | `19.92` (`100%`) | **`27.36`** (`14%`) | `+7.44` |
| **2WikiMultiHopQA** | `36.75` (`100%`) | **`39.69`** (`37%`) | `+2.94` |
| **HotpotQA** | `43.63` (`100%`) | **`51.78`** (`19%`) | `+8.15` |

Thông điệp chính là **"đọc ít hơn, trả lời tốt hơn"**: việc lọc bỏ các đoạn nhiễu giúp LLM suy luận chính xác hơn ngay cả khi chỉ đọc **14–37%** lượng token ban đầu **(S15)**.

Nghiên cứu loại bỏ từng thành phần (ablation) trên **MuSiQue** cho thấy thành phần nào đóng vai trò quyết định **(S15)**:

| Biến thể trên MuSiQue | Điểm F1 | Diễn giải |
| --- | --- | --- |
| **Hệ thống IterCOMP đầy đủ** | **`27.36`** | Đủ cả lọc, bộ đánh giá và vòng lặp truy vấn tiếp |
| **Bỏ judge (No judge)** | `23.63` | Mất cơ chế kiểm tra đủ ý / dừng thích ứng |
| **Bỏ lọc (No filter — tương đương không nén)** | `19.92` | Đường cơ sở đọc toàn bộ văn bản nhiễu |
| **Bỏ vòng lặp (No loop — chỉ nén một lượt)** | `17.39` | Tụt **thấp hơn cả khi không nén** |

Việc bỏ vòng lặp khiến F1 sụt giảm mạnh nhất (`27.36` $\rightarrow$ `17.39`), khẳng định **vòng lặp truy vấn tiếp theo là thành phần quan trọng nhất** **(S15)**. Lưu ý quan trọng trên slide 15: tỷ lệ tiết kiệm token `14–37%` chỉ tính số token đưa vào **reader LLM cuối cùng**, **chưa bao gồm chi phí token/API của chính vòng lặp** **(S15)**.

## 5. Dữ liệu và kế hoạch thực nghiệm (S16–S18)

### 5.1 Các bộ dữ liệu Hỏi đáp Đa bước và VIMQA (S16)

Việc đánh giá đòi hỏi các câu hỏi đa bước có sẵn đáp án chuẩn và câu bằng chứng **(S16)**. Mỗi mẫu dữ liệu gồm bốn trường: `question` (1 câu hỏi), `context` (10–20 đoạn văn), `answer` (đáp án chuẩn) và `supporting_facts` (các câu hỗ trợ) **(S16)**.

| Bộ dữ liệu | Ngôn ngữ | Số lượng đánh giá | Số bước suy luận | Số đoạn / câu hỏi | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| **HotpotQA** | Tiếng Anh (Wikipedia) | `7,405` (dev) | `2` bước | `10` đoạn (`2` đoạn chứa đáp án) | Chuẩn 2-hop kinh điển |
| **2WikiMultiHopQA** | Tiếng Anh (Wikipedia + Wikidata) | `12,576` (dev) | `2–4` bước | `10` đoạn | Kết hợp so sánh và cầu nối |
| **MuSiQue** | Tiếng Anh (Câu hỏi ghép) | `2,417` (dev) | `2–4` bước | `20` đoạn | Khó nhất, mật độ nhiễu cao |
| **VIMQA** | **Tiếng Việt** (Wikipedia) | `10,047` (mọi split) | Đa bước | Nhiều đoạn văn | Bộ dữ liệu tiếng Việt cộng điểm; cần ký thỏa thuận truy cập |

Ba lưu ý quan trọng khi làm việc với dữ liệu **(S16)**:

1. **Chấm điểm EM rất nghiêm ngặt:** Chỉ cần sai hoặc dư một từ là EM bằng `0`.
2. **Đánh giá trên tập dev:** Do IterCOMP không cần huấn luyện và các tập test không công bố đáp án chuẩn, toàn bộ đánh giá chạy trên tập `dev`.
3. **Tiếng Việt cần xử lý riêng:** Phải chuẩn hóa dấu thanh/ký tự khi so sánh đáp án và phải sử dụng các mô hình hỗ trợ đa ngôn ngữ.

### 5.2 Hệ thống tái cài đặt và các đường cơ sở (S17)

Do bài báo Yun & Kim (2026) không công bố mã nguồn, nhóm thực hiện tự cài đặt lại từ đầu bằng Python với các mô hình và thư viện mở có sẵn **(S17)**:

- **Bộ chấm điểm (Scorer):** `bge-m3` qua thư viện `FlagEmbedding` (đa ngôn ngữ, hỗ trợ tiếng Việt).
- **Judge LLM & Reader LLM:** `Qwen3-8B` (giấy phép Apache 2.0, hỗ trợ tiếng Việt tốt), dùng chung một mô hình cho cả hai vai trò để chạy vừa trên GPU miễn phí mà vẫn giữ reader hoàn toàn cố định giữa các phương pháp **(S17)**.
- **Thư viện bổ trợ:** `transformers` cho LLM và `llmlingua` cho các phương pháp nén nền.
- **Quy mô mẫu và kiểm tra chéo:** Đánh giá trên mẫu khoảng ~500 câu hỏi mỗi bộ dữ liệu để kiểm soát chi phí tính toán; vì bài báo gốc dùng `LLaMA-3-8B` (và không nêu rõ mô hình judge), điểm số tuyệt đối không thể so trực tiếp với bảng của bài báo, nên nếu còn thời gian nhóm dự kiến chạy kiểm tra chéo với `LLaMA-3.1-8B` trên một bộ dữ liệu tiếng Anh **(S17)**.

Sáu hướng tiếp cận được chấm trên cùng một dữ liệu gồm **(S17–S18)**:

1. **IterCOMP** (bản tái cài đặt của nhóm)
2. **One-pass** (chính hệ thống của nhóm nhưng bỏ vòng lặp — cô lập tác động thuần túy của vòng lặp)
3. **LLMLingua-2** (nén mức token dựa trên bộ phân loại)
4. **LongLLMLingua** (nén mức token có xét câu hỏi)
5. **No compression** (đưa toàn bộ tài liệu — mức sàn cần vượt qua)
6. **Oracle** (chỉ đưa các đoạn chứa đáp án chuẩn — mức trần lý thuyết, không có trong thực tế)

Hai điểm mở rộng vượt ra ngoài bài báo gốc là **(1)** thử nghiệm trên bộ dữ liệu tiếng Việt **VIMQA** và **(2)** đo lường **chi phí của chính vòng lặp** **(S17)**.

### 5.3 Thước đo đánh giá và hai hướng phân tích kết quả (S18)

Mỗi phương pháp được đánh giá qua **4 thước đo** **(S18)**:

1. **Exact Match (EM):** Khớp chính xác tuyệt đối với đáp án chuẩn (`"Beijing"` so với `"Beijing"` được `1` điểm).
2. **Token F1:** Cho điểm một phần theo mức trùng lặp từ. Ví dụ: đáp án chuẩn là `"Beijing"` còn mô hình trả lời `"Beijing, China"` thì $\text{EM} = 0$, nhưng $\text{Precision} = 1/2$, $\text{Recall} = 1/1$ nên $\text{F1} = \frac{2 \times 0.5 \times 1}{0.5 + 1} = 0.67$.
3. **Compression ratio:** $\text{tokens after} / \text{tokens before}$ (số token sau nén chia cho số token trước nén; càng thấp càng tốt).
4. **End-to-end cost (do nhóm bổ sung):** Tổng số lượt gọi LLM và thời gian chạy thực tế, tính cả vòng lặp judge/follow-up mà bài báo gốc bỏ qua.

Kết quả thu được sẽ được phân tích theo hai hướng **(S18)**:

- **Hướng 1 — Phân tích định lượng (số liệu):** So sánh cả sáu phương pháp; thực hiện **ablation** bằng cách bỏ từng thành phần; và tách kết quả theo **số bước suy luận (2, 3 và 4 bước)**.
- **Hướng 2 — Phân tích định tính (soi các ví dụ sai):** Phân nhóm lỗi theo bốn nguyên nhân: **(i)** mô hình dừng quá sớm, **(ii)** câu hỏi tiếp theo đi chệch hướng, **(iii)** bằng chứng không có sẵn trong các tài liệu đã truy xuất, và **(iv)** lỗi đặc thù tiếng Việt như dấu thanh và cách viết tên riêng.

### 5.4 Bổ sung — Mô phỏng Python chạy được cho chấm điểm lai, Một lượt vs. IterCOMP và thước đo QA

> [!note] Bổ sung (Supplementary) — Cài đặt mô phỏng bằng thư viện chuẩn Python
> Slide gốc trình bày phương pháp ở mức khái niệm và không kèm mã nguồn **(S12–S18)**. Đoạn mã độc lập dưới đây dùng Python thuần (TF-IDF cosine + độ trùng từ khóa làm đại diện dễ kiểm chứng cho điểm dense + sparse của `bge-m3`) để minh họa: **(1)** vì sao lọc một lượt top-4 trên ví dụ Tử Cấm Thành 4 bước bỏ sót `1420`, **(2)** cách vòng lặp 4 lượt khôi phục đúng chuỗi 4 câu và tính tỷ lệ nén, và **(3)** cách `EM`, `F1` và chuẩn hóa dấu tiếng Việt hoạt động trên các ví dụ trong slide.

```python
import math
import re
import unicodedata
from collections import Counter

STOPWORDS = {
    "the", "is", "in", "of", "where", "what", "when", "was", "on", "and",
    "a", "an", "through", "from", "called", "for", "name",
}


def tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def content_tokens(text: str) -> list[str]:
    return [t for t in tokenize(text) if t not in STOPWORDS]


def cosine_bow(a: str, b: str, idf: dict[str, float]) -> float:
    va = Counter(content_tokens(a))
    vb = Counter(content_tokens(b))
    dot = sum(va[w] * vb[w] * (idf.get(w, 1.0) ** 2) for w in set(va) & set(vb))
    na = math.sqrt(sum((c * idf.get(w, 1.0)) ** 2 for w, c in va.items()))
    nb = math.sqrt(sum((c * idf.get(w, 1.0)) ** 2 for w, c in vb.items()))
    return dot / (na * nb) if na and nb else 0.0


def keyword_overlap(query: str, sent: str) -> float:
    q_toks = set(content_tokens(query))
    s_toks = set(content_tokens(sent))
    return len(q_toks & s_toks) / len(q_toks) if q_toks else 0.0


def hybrid_score(query: str, sent: str, idf: dict[str, float], lam: float = 0.6) -> float:
    # Surrogate for bge-m3 dense (0.6) + sparse keyword (0.4) scoring
    return lam * cosine_bow(query, sent, idf) + (1.0 - lam) * keyword_overlap(query, sent)


def normalize_answer(text: str, strip_diacritics: bool = False) -> list[str]:
    if strip_diacritics:
        text = text.replace("đ", "d").replace("Đ", "D")
        text = "".join(
            ch for ch in unicodedata.normalize("NFD", text)
            if unicodedata.category(ch) != "Mn"
        )
    return re.findall(r"\w+", text.lower())


def em_and_f1(pred: str, gold: str, strip_diacritics: bool = False) -> tuple[int, float]:
    p_toks = normalize_answer(pred, strip_diacritics)
    g_toks = normalize_answer(gold, strip_diacritics)
    em = int(p_toks == g_toks)
    common = sum((Counter(p_toks) & Counter(g_toks)).values())
    if not p_toks or not g_toks or common == 0:
        return em, float(em)
    prec = common / len(p_toks)
    rec = common / len(g_toks)
    return em, 2 * prec * rec / (prec + rec)


corpus = [
    "The Mekong flows through 6 countries.",
    "The Mekong rises in China.",
    "The Mekong Delta is Vietnam largest rice bowl.",
    "Vientiane, the capital of Laos, lies on the Mekong.",
    "Phnom Penh Royal Palace, on the Mekong, dates from 1866.",
    "Shanghai is China financial center.",
    "Beijing is the capital of China.",
    "The Forbidden City is Beijing imperial palace.",
    "The Forbidden City was completed in 1420.",
]

N = len(corpus)
df = Counter(tok for s in corpus for tok in set(content_tokens(s)))
idf = {w: math.log((N + 1) / (c + 1)) + 1.0 for w, c in df.items()}

question = "In what year was the imperial palace in the capital of the country where the Mekong rises completed?"

# One-pass: keep top-4 sentences scored only against the original question
one_pass_kept = [
    s for _, s in sorted(((hybrid_score(question, s, idf), s) for s in corpus), reverse=True)[:4]
]

# IterCOMP-style multi-pass: simulated judge + follow-up queries
follow_ups = {
    "The Mekong rises in China.": "What is the capital of China?",
    "Beijing is the capital of China.": "What is the imperial palace in Beijing called?",
    "The Forbidden City is Beijing imperial palace.": "When was the Forbidden City completed?",
    "The Forbidden City was completed in 1420.": None,
}
query = question
saved = []
for rnd in range(1, 6):
    candidates = [s for s in corpus if s not in saved]
    best_score, best_sent = max((hybrid_score(query, s, idf), s) for s in candidates)
    saved.append(best_sent)
    next_q = follow_ups.get(best_sent)
    print(f"Round {rnd}: picked={best_sent!r} ({best_score:.3f})")
    if next_q is None:
        break
    query = next_q

total_tokens = sum(len(tokenize(s)) for s in corpus)
kept_tokens = sum(len(tokenize(s)) for s in saved)
print("One-pass has 1420:", any("1420" in s for s in one_pass_kept))
print("IterCOMP has 1420:", any("1420" in s for s in saved))
print(f"Compression ratio: {kept_tokens}/{total_tokens} = {kept_tokens / total_tokens:.3f}")

em1, f1_1 = em_and_f1("Beijing, China", "Beijing")
em2, f1_2 = em_and_f1("Ha Noi", "Hà Nội", strip_diacritics=True)
print(f"Beijing, China vs Beijing -> EM={em1}, F1={f1_1:.2f}")
print(f"Ha Noi vs Ha Noi (diacritics stripped) -> EM={em2}, F1={f1_2:.2f}")
# Round 1: picked='The Mekong rises in China.' (0.360)
# Round 2: picked='Beijing is the capital of China.' (0.879)
# Round 3: picked='The Forbidden City is Beijing imperial palace.' (0.876)
# Round 4: picked='The Forbidden City was completed in 1420.' (0.905)
# One-pass has 1420: False
# IterCOMP has 1420: True
# Compression ratio: 25/63 = 0.397
# Beijing, China vs Beijing -> EM=0, F1=0.67
# Ha Noi vs Ha Noi (diacritics stripped) -> EM=1, F1=1.00
```

## 6. Hướng phát triển tương lai (S19)

Bốn hướng mở rộng xuất phát trực tiếp từ các giới hạn được nêu trong seminar **(S19)**:

1. **Giảm chi phí vòng lặp:** Thay judge LLM 8B bằng một bộ đánh giá nhỏ/nhanh hơn hoặc đặt điều kiện dừng sớm chặt chẽ hơn để chi phí vòng lặp không lấn át phần tiết kiệm ở reader.
2. **Truy xuất lại khi thiếu bằng chứng:** Vì IterCOMP chỉ chọn câu trong 10–20 đoạn đã có sẵn, nếu bộ truy xuất ban đầu bỏ sót một bước thì không thể tự phục hồi; kết hợp câu hỏi tiếp theo để tìm kiếm mới trong kho tài liệu là hướng đi tự nhiên.
3. **Ứng dụng tiếng Việt trong pháp luật và y tế:** Các câu hỏi pháp lý và y khoa thường nối nhiều điều khoản hoặc điều kiện liên hoàn, rất phù hợp với nén đa bước sau khi xử lý tốt độ chính xác và dấu tiếng Việt.
4. **Thử nghiệm với reader LLM lớn hơn:** Kiểm chứng xem việc nén prompt trích xuất có còn giúp tăng độ chính xác (ngoài giảm token) khi reader LLM mạnh và lớn hơn mức 8B hay không.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Tiết kiệm token đầu ra vs. chi phí đầu-cuối (end-to-end cost):** Con số $14\text{--}37\%$ trong Yun & Kim (2026) chỉ đo **số token đưa vào reader LLM ở bước cuối** **(S15)**. Vì IterCOMP có thể gọi judge LLM tới 5 lần để kiểm tra và sinh câu hỏi phụ, tổng số token và độ trễ đầu-cuối vẫn có thể đáng kể nếu không đo riêng **(S15, S17–S18)**.
- **Nén một lượt vs. không nén:** Thoạt nhìn dễ nghĩ giữ top câu điểm cao nhất lúc nào cũng tốt hơn giữ toàn bộ tài liệu nhiễu. Tuy nhiên kết quả ablation trên MuSiQue chứng minh ngược lại: **bỏ vòng lặp (`17.39` F1) còn tệ hơn cả không nén (`19.92` F1)** vì lọc một lượt cắt mất các câu cầu nối ở bước sau **(S9, S15)**.
- **Vai trò của bộ chấm điểm vs. vai trò của LLM trong IterCOMP:** LLM **không** chấm điểm từng câu trên toàn bộ 10–20 tài liệu (vốn quá chậm và đắt). Toàn bộ việc chấm điểm và lọc phân vị do `bge-m3` đảm nhiệm; LLM chỉ kiểm tra đủ ý, sinh câu hỏi tiếp theo và đọc ngữ cảnh đã nén để trả lời **(S11–S13)**.
- **Đường cơ sở Oracle là mức trần chẩn đoán, không phải hệ thống triển khai được:** `Oracle` dựa vào trường `supporting_facts` gán nhãn sẵn trong bộ dữ liệu, vốn không tồn tại khi hệ thống RAG chạy thực tế **(S16–S17)**.
- **Số liệu Qwen3-8B của nhóm vs. số liệu LLaMA-3-8B của bài báo:** Vì nhóm dùng `Qwen3-8B` (để hỗ trợ tiếng Việt và tuân thủ giấy phép Apache 2.0) trên tập mẫu ~500 câu hỏi, điểm số không thể so thẳng với bảng của Yun & Kim (2026) nếu không chạy kiểm tra chéo có kiểm soát (ví dụ `LLaMA-3.1-8B`) **(S17)**.

## Tóm tắt

- **Nút thắt:** Nhồi 10–20 đoạn RAG vào prompt làm tăng chi phí/độ trễ, dễ tràn ngữ cảnh và chôn vùi manh mối thật giữa nhiễu **(S2)**.
- **Vì sao nén một lượt thất bại trên hỏi đáp đa bước:** Bằng chứng bước sau phụ thuộc vào manh mối cầu nối (như `"China"`) không có trong câu hỏi gốc; chấm điểm một lần giữ nhầm câu gây nhiễu (như `"Vientiane"`, `"1866"`) và bỏ rơi bước sau **(S3, S8–S9, S13–S14)**.
- **Giải pháp IterCOMP:** Vòng lặp trích xuất không cần huấn luyện (tối đa 5 vòng), kết hợp chấm điểm lai nhanh bằng `bge-m3` ($0.6 \times \text{semantic} + 0.4 \times \text{keyword}$, giữ top 10–15%) với LLM judge tích lũy bằng chứng và đặt câu hỏi tiếp theo đến khi đủ **(S10–S12)**.
- **Kết quả từ bài báo gốc:** Với LLaMA-3-8B zero-shot, IterCOMP nâng F1 trên MuSiQue (`19.92` $\rightarrow$ `27.36` với `14%` token), 2WikiMultiHopQA (`36.75` $\rightarrow$ `39.69` với `37%` token) và HotpotQA (`43.63` $\rightarrow$ `51.78` với `19%` token), trong đó việc bỏ vòng lặp gây sụt giảm nặng nhất (`17.39`) **(S15)**.
- **Kế hoạch seminar:** Tái cài đặt IterCOMP bằng Python (`bge-m3` + `Qwen3-8B`), so sánh với `One-pass`, `LLMLingua-2`, `LongLLMLingua`, `No compression` và `Oracle` trên HotpotQA, 2WikiMultiHopQA, MuSiQue và **VIMQA**, đồng thời bổ sung đo **chi phí vòng lặp đầu-cuối** cùng phân tích lỗi định lượng và định tính **(S16–S19)**.

## Câu hỏi ôn tập và vấn đáp tiềm năng

1. **Bài toán & động lực:** Vì sao một bộ nén prompt trích xuất lại có thể giúp reader LLM trả lời *chính xác hơn* (`+7.44` F1 trên MuSiQue) thay vì chỉ đánh đổi độ chính xác để lấy ít token hơn?
2. **Cơ chế lỗi một lượt:** Dựa trên ví dụ sông Mê Kông – Tử Cấm Thành, hãy giải thích vì sao chấm điểm theo câu hỏi gốc giữ nhầm câu gây nhiễu *"Phnom Penh's Royal Palace ... 1866"* nhưng lại đánh rớt *"Beijing is the capital of China."* và *"1420"*.
3. **Kiến trúc & phân vai:** Trong IterCOMP, tại sao `bge-m3` được giao nhiệm vụ chấm điểm câu còn LLM chỉ làm nhiệm vụ đánh giá đủ ý và đặt câu hỏi tiếp theo, thay vì để LLM chấm điểm trực tiếp mọi câu?
4. **Công thức chấm điểm lai:** Giải thích hai thành phần trong $\text{Score}(q, s) = 0.6 \times \text{Semantic}(q, s) + 0.4 \times \text{Keyword}(q, s)$ và cho biết kết quả ablation trên MuSiQue (`27.03` vs. `25.19` vs. `27.36`) chứng minh điều gì.
5. **Động lực vòng lặp & chấm lại:** Tại sao IterCOMP bắt buộc phải chấm điểm lại *toàn bộ* tập câu ứng viên ở mỗi vòng thay vì chấm một lần từ đầu rồi lấy dần xuống dưới danh sách?
6. **Diễn giải ablation:** Trên MuSiQue, vì sao `No loop` (`17.39` F1) cho điểm *thấp hơn* cả `No filter` / `No compression` (`19.92` F1), trong khi `No judge` (`23.63` F1) vẫn cao hơn `No compression`?
7. **So sánh công bằng & baselines:** Vì sao `One-pass` (cùng bộ chấm `bge-m3` và reader `Qwen3-8B`, chỉ bỏ vòng lặp) là đường cơ sở quan trọng nhất về mặt khoa học trong ma trận thực nghiệm của nhóm, và `No compression` cùng `Oracle` đóng vai trò gì?
8. **Thước đo & trường hợp biên:** Hãy tính EM và F1 mức token khi đáp án chuẩn là `"Beijing"` và mô hình trả lời `"Beijing, China"`, đồng thời giải thích vì sao đánh giá trên VIMQA cần chuẩn hóa dấu tiếng Việt.
9. **Cảnh báo chi phí ẩn:** Tại sao con số tiết kiệm còn `14–37%` token trong bài báo Yun & Kim (2026) chưa phản ánh đầy đủ hiệu quả vận hành thực tế, và thước đo thứ tư do nhóm bổ sung giải quyết điểm mù này như thế nào?
10. **Giới hạn truy xuất & phân loại lỗi:** Điều gì xảy ra trong IterCOMP nếu một câu bằng chứng cần thiết không hề nằm trong 10–20 đoạn văn được truy xuất ban đầu, và bốn nhóm lỗi định tính mà nhóm dự kiến kiểm tra là gì?

> [!question]- Đáp án ngắn
> 1. **Vì sao nén giúp tăng độ chính xác:** Các đoạn văn truy xuất chứa tỷ lệ nhiễu rất cao (trong HotpotQA chỉ khoảng 2 trên 10 đoạn chứa bằng chứng thật). Loại bỏ nhiễu giúp reader LLM không bị đánh lạc hướng bởi các chi tiết giả, nhờ đó mô hình 8B suy luận ổn định hơn trên chuỗi bằng chứng sạch chỉ còn 14–37% token **(S2, S15–S16)**.
> 2. **Bẫy câu gây nhiễu:** Câu *"Phnom Penh's Royal Palace, on the Mekong, dates from 1866"* chia sẻ hàng loạt khái niệm bề mặt (`palace`, `Mekong`, `year`) với câu hỏi *"In what year was the imperial palace in the capital of the country where the Mekong rises completed?"*. Ngược lại, *"Beijing is the capital of China"* và *"The Forbidden City was completed in 1420"* không chứa từ neo (`Mekong`) nên chỉ được tìm thấy sau khi đã phát hiện các thực thể trung gian (`China`, `Beijing`, `Forbidden City`) **(S3, S9, S13–S14)**.
> 3. **Tách biệt vai trò:** Nếu gọi LLM để chấm từng câu trên 10–20 tài liệu ở mỗi vòng thì chi phí và độ trễ sẽ quá lớn. Mô hình nhúng `bge-m3` tính điểm hàng loạt câu trong tích tắc mà không tốn lượt gọi LLM, nhường LLM cho các tác vụ suy luận cấp cao: kiểm tra đủ ý, đặt câu hỏi tiếp theo và sinh đáp án cuối cùng **(S11–S13)**.
> 4. **Chấm điểm lai:** `Semantic` là tích vô hướng vector dense của `bge-m3` (bắt đồng nghĩa/diễn đạt khác), còn `Keyword` là trùng khớp từ vựng có trọng số tập trung vào tên riêng, con số và ngày tháng. Trên MuSiQue, chỉ dùng một tín hiệu đều thua bản kết hợp (`27.03` chỉ ngữ nghĩa, `25.19` chỉ từ khóa so với `27.36` kết hợp), cho thấy hai tín hiệu bổ trợ lẫn nhau **(S12)**.
> 5. **Lý do phải chấm điểm lại:** Bảng xếp hạng theo câu hỏi gốc đẩy các câu ở bước sau xuống cuối danh sách. Khi Vòng 1 tìm ra `"China"` và LLM judge sinh câu hỏi *"What is the capital of China?"*, truy vấn đổi hoàn toàn; chỉ khi chấm lại theo truy vấn mới thì câu *"Beijing is the capital of China."* mới vươn lên nhóm đầu **(S9–S10, S12)**.
> 6. **Diễn giải ablation trên MuSiQue:** `No loop` (`17.39`) cắt bỏ vĩnh viễn các câu thuộc bước sau ngay từ Vòng 1, khiến reader nhận ngữ cảnh thiếu mắt xích và đoán sai nhiều hơn cả khi đọc văn bản thô nhiễu (`19.92`). Ngược lại, `No judge` (`23.63`) vẫn thực hiện các vòng lặp tiếp theo (chỉ thiếu cơ chế dừng thích ứng) nên vẫn thu thập được nhiều bước hơn lọc một lượt **(S15)**.
> 7. **Đối chứng thực nghiệm:** So sánh `IterCOMP` với `One-pass` giữ cố định bộ chấm (`bge-m3`), reader (`Qwen3-8B`) và toàn bộ mã nguồn, chỉ loại bỏ duy nhất vòng lặp nên cô lập được tác động nhân quả của vòng lặp. `No compression` xác định mức sàn RAG thô, còn `Oracle` (chỉ dùng đoạn chuẩn) xác định ngưỡng trần khi nén hoàn hảo **(S17)**.
> 8. **Tính EM/F1 & chuẩn hóa tiếng Việt:** Với gold `"Beijing"` và dự đoán `"Beijing, China"`, chuỗi không khớp hoàn toàn nên $\text{EM} = 0$; có 1 token trùng trên 2 token dự đoán ($\text{Precision} = 0.5$) và 1 trên 1 token chuẩn ($\text{Recall} = 1.0$), cho $\text{F1} = \frac{2 \cdot 0.5 \cdot 1}{0.5 + 1} = 0.67$. Với tiếng Việt, khác biệt đặt dấu thanh (kiểu cũ/mới) hoặc thiếu dấu sẽ làm EM bị tính 0 oan nếu không chuẩn hóa dấu nhất quán **(S16, S18)**.
> 9. **Chi phí ẩn của vòng lặp:** Tỷ lệ `14–37%` chỉ tính token đi vào reader LLM cuối cùng, bỏ qua tối đa 5 lần gọi judge LLM (mỗi lần phải đọc bằng chứng tích lũy và sinh follow-up). Nhóm bổ sung thước đo **end-to-end cost** (tổng số lượt gọi LLM và thời gian chạy qua toàn bộ vòng lặp) để đánh giá chi phí hệ thống thực tế **(S15, S17–S18)**.
> 10. **Giới hạn truy xuất & phân loại lỗi:** IterCOMP chỉ trích xuất trên 10–20 đoạn đã truy xuất sẵn; nếu bộ truy xuất bỏ sót một bước thì bao nhiêu vòng lặp cũng không tìm thấy (đây là động lực cho hướng truy xuất lại trong tương lai). Bốn nhóm lỗi định tính gồm: **(a)** dừng quá sớm, **(b)** câu hỏi tiếp theo đi chệch hướng, **(c)** bằng chứng không có trong tài liệu đã truy xuất, và **(d)** lỗi đặc thù tiếng Việt về dấu thanh hoặc chính tả tên riêng **(S5, S18–S19)**.

## Tài liệu tham khảo

- Slide bài seminar: `Prompt Compression for Multi-Step QA (local teaching source)` (các slide 1–19; tài liệu môn học riêng tư, không xuất bản).
- Yun & Kim (2026). *IterCOMP: Reasoning-aware Adaptive Prompt Compression for Multi-hop QA*. ACL **(S19)**.
- Le et al. (2022). *VIMQA*. LREC **(S19)**.
- Yang et al. (2018). *HotpotQA*. EMNLP **(S19)**.
- Ho et al. (2020). *2WikiMultiHopQA*. COLING **(S19)**.
- Trivedi et al. (2022). *MuSiQue*. TACL **(S19)**.
- Li et al. (2023). *Selective-Context*. EMNLP **(S19)**.
- Jiang et al. (2023). *LLMLingua*. EMNLP **(S19)**.
- Jiang et al. (2024). *LongLLMLingua*. ACL **(S19)**.
- Pan et al. (2024). *LLMLingua-2*. Findings of ACL **(S19)**.
- Xu et al. (2024). *RECOMP*. ICLR **(S19)**.
- Yoon et al. (2024). *CompAct*. EMNLP **(S19)**.
- Chen et al. (2024). *BGE M3-Embedding*. Findings of ACL **(S19)**.

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
