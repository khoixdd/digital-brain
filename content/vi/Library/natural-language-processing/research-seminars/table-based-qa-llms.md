---
title: Seminar Table-Based QA — Hỏi đáp trên bảng trong bối cảnh Mô hình Ngôn ngữ Lớn (Table-Based QA in LLMs)
note_id: natural-language-processing-research-seminars-table-based-qa-llms
lang: vi
type: article
order: 201
sources:
  - Research on Table-Based Question Answering in the Context of Large Language Models (local teaching source) (slides 1–20)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 11367ee0b736
tags:
  - natural-language-processing
  - seminar
  - nlp
  - table-qa
  - llm
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide báo cáo seminar `Research on Table-Based Question Answering in the Context of Large Language Models (local teaching source)` (20 slide), dựa trên bài khảo sát ACL 2026 của Zhou et al. (2026) và năm bài báo hệ thống tiêu biểu. Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại trung thực nội dung slide kèm trích dẫn số slide. Các khối hoặc mục có tiêu đề **Bổ sung (Supplementary)** thêm ngữ cảnh từ bài báo/giáo trình, công thức toán học và mã nguồn kiểm chứng có thể chạy được nhưng không xuất hiện trực tiếp trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Buổi seminar này tổng hợp bức tranh nghiên cứu về **Hỏi đáp trên bảng (Table Question Answering — Table QA / TQA)** trong kỷ nguyên Mô hình Ngôn ngữ Lớn (Large Language Models — LLMs), theo hệ thống phân loại của Zhou et al. (2026) **(S1)**, đồng thời chuyển hóa năm hướng tiếp cận mô hình hóa chính thành một pipeline hỏi đáp báo cáo tài chính tích hợp, được đánh giá trên bộ dữ liệu **TAT-QA** **(S15–S19)**. Trong Xử lý Ngôn ngữ Tự nhiên (NLP), dữ liệu bảng đặt ra những thách thức riêng biệt về cấu trúc, tính toán số học và liên kết bằng chứng so với văn bản thuần túy, bởi ý nghĩa của ô dữ liệu phụ thuộc vào căn chỉnh hai chiều theo hàng/cột, tiêu đề phân cấp đa tầng, siêu dữ liệu đơn vị và phép toán chính xác.

**Mục tiêu học tập.** Sau khi học xong ghi chú này, bạn có thể:

- Định nghĩa bài toán Table QA một cách hình thức và phân loại bất kỳ benchmark TQA nào theo bảy chiều thiết lập tác vụ (biểu diễn, cấu trúc, số lượng bảng, độ phức tạp câu hỏi, định dạng câu trả lời, phương thức dữ liệu và miền bài toán) **(S3–S8)**.
- Giải thích năm thách thức mô hình hóa cốt lõi của LLM trên dữ liệu bảng và cách **Table-LLaVA**, **ReAcTable**, **TableRAG**, **TAT-LLM** và **MACT** giải quyết từng thách thức **(S9–S14)**.
- Lần theo luồng xử lý của pipeline QA tài chính lai thống nhất qua các bước đọc tiêu đề, truy xuất bảng lớn, căn chỉnh bằng chứng đa nguồn, tra cứu định nghĩa ngoài và thực thi công cụ lặp **(S15–S17)**.
- Thiết kế quy trình đánh giá cho chỉ số khớp chính xác cả giá trị lẫn thang đo (answer-plus-scale exact match), độ vững trước biến đổi đơn vị, tính trung thực của giải thích và vòng lặp cải tiến dựa trên lỗi **(S18–S19)**.

## 1. Động lực và Định nghĩa bài toán

Để minh họa lý do việc căn chỉnh cấu trúc đóng vai trò then chốt, bài trình bày mở đầu bằng một bảng tuyển sinh đại học minh họa gồm tám ngành (`Biology`, `Chemistry`, `Computer science`, `Economics`, `Mathematics`, `Physics`, `Statistics`, `Engineering`) qua ba năm (`2022`, `2023`, `2024`), trong đó mỗi năm lại chia thành hai cột con là `Places` (chỉ tiêu) và `Enrolled` (nhập học) **(S2)**. Để trả lời *"Which major enrolled the most students in 2024?"* (Ngành nào tuyển được nhiều sinh viên nhập học nhất năm 2024?), hệ thống phải xác định đúng cột `2024 -> Enrolled` (không nhầm sang `Places` hay các năm trước), quét cả tám hàng, tìm giá trị lớn nhất (`216`) và trả về nhãn hàng `Computer science` **(S2)**.

Một cách hình thức, **Table Question Answering (TQA)** được định nghĩa như sau **(S3)**:

> Cho một câu hỏi ngôn ngữ tự nhiên $q$ và một hoặc nhiều bảng $\mathcal{T}$ (có thể kèm ngữ cảnh bổ trợ như đoạn văn bản), hệ thống TQA trả về một câu trả lời $a$ được dữ liệu chứng minh **(S3)**.

Trong sơ đồ luồng xử lý trích xuất ở Slide 3, hệ thống nhận lát cắt bảng đã lọc (`Computer science: 216`, `Engineering: 209`) cùng câu hỏi *"Which major enrolled the most students in 2024?"*, xử lý cả hai bên trong `TQA system` và xuất ra `Computer science` **(S3)**.

> [!note] Bổ sung (Supplementary) — Vì sao dữ liệu bảng gây khó khăn cho LLM tự hồi quy chuẩn
> Các LLM chuẩn được tiền huấn luyện chủ yếu trên chuỗi token một chiều. Khi một lưới hai chiều bị làm phẳng thành văn bản, ranh giới hàng/cột dễ bị nhòe trên khoảng cách dài, tiêu đề gộp hoặc phân cấp đòi hỏi theo dõi đường dẫn cha–con, và cơ chế dự đoán token kế tiếp tự hồi quy không đáng tin cậy cho tính toán số học nhiều bước (như cộng 50 hàng hoặc tính tỷ lệ phần trăm chính xác) nếu thiếu công cụ thực thi mã bên ngoài.

## 2. Thiết lập tác vụ và Các chiều phân loại

Theo Hình 2 trong Zhou et al. (2026), một thiết lập tác vụ Table QA được đặc trưng theo năm trục chính — trong đó bản thân **Table** được tách thành ba thuộc tính cấu trúc — tạo thành bảy chiều thiết kế cụ thể **(S4)**:

1. **Table — Representation (Biểu diễn)**: Dạng văn bản (text) hoặc hình ảnh (image) **(S4)**.
2. **Table — Structure (Cấu trúc)**: Phẳng (flat) hoặc phân cấp (hierarchical) **(S4)**.
3. **Table — Number (Số lượng bảng)**: Một bảng (single) hoặc nhiều bảng (multiple) **(S4)**.
4. **Question Complexity (Độ phức tạp câu hỏi)**: Truy xuất (retrieval) hoặc suy luận (reasoning) **(S4)**.
5. **Answer Format (Định dạng câu trả lời)**: Đoạn ngắn (short span) hoặc dạng tự do (free form) **(S4)**.
6. **Modality (Phương thức dữ liệu)**: Chỉ bảng (table only), bảng + văn bản (table + text), hoặc bảng + các nguồn khác (table + other sources) **(S4)**.
7. **Domain (Miền bài toán)**: Đóng (closed) hoặc mở (open) **(S4)**.

### 2.1 Biểu diễn, Cấu trúc và Số lượng bảng

- **Representation — Văn bản hoặc hình ảnh** **(S5)**: Cùng một hàng dữ liệu có thể xuất hiện dưới dạng chuỗi văn bản có dấu phân cách (ví dụ `Gaming | 11,386 | 10,353`) hoặc dưới dạng điểm ảnh (pixel) trong ảnh tài liệu/ảnh chụp màn hình. Dự án mục tiêu của seminar tập trung vào **bảng dạng văn bản trích xuất từ báo cáo tài chính** **(S5)**.
- **Structure — Phẳng hoặc phân cấp** **(S5)**: Bảng phẳng chỉ có một hàng tiêu đề và các cột đồng nhất, trong khi bảng phân cấp (minh họa bằng **HiTab**, Cheng et al., 2022) lồng các tiêu đề con dưới tiêu đề cha — ví dụ `All full-time graduate students` (`Total`, `Percent`), `Master's` (`All`, `Percent`), `Doctoral` (`All`, `Percent`), kèm phân cấp hàng thụt lề như `All full-time` $\rightarrow$ `Self-support`. Vì nhãn `Percent` lặp lại ba lần, **tiêu đề cha cho biết hệ thống cần đọc cột `Percent` nào** **(S5)**.
- **Number of tables — Một bảng hoặc nhiều bảng** **(S5)**: QA trên một bảng chỉ thao tác trên bảng đơn lẻ, còn QA đa bảng (minh họa bằng **MultiHiertt**, Zhao et al., 2022) đòi hỏi nối hoặc tổng hợp qua từ hai bảng trở lên — chẳng hạn liên kết bảng `Funded / % Change` với bảng `Sales / Expenses` thông qua tên phân khúc (`Segment`) dùng chung (`Innovation Systems`, `Aerospace Systems`) **(S5)**.

### 2.2 Độ phức tạp câu hỏi và Định dạng câu trả lời

Sử dụng bảng `Gaming revenue ($M)` điều chỉnh từ Zhu et al. (2021) (`2018: 10,353`, `2019: 11,386`), Slide 6 đối chiếu độ phức tạp câu hỏi và định dạng câu trả lời **(S6)**:

- **Question complexity (Độ phức tạp câu hỏi)** **(S6)**:
  - *Retrieval (Truy xuất)*: *"Revenue in 2019?"* chỉ cần đọc một ô mục tiêu duy nhất (`$11,386M`).
  - *Reasoning (Suy luận)*: *"Growth from 2018?"* đòi hỏi so sánh nhiều ô và thực hiện phép tính số học:
    $$\text{Growth rate} = \frac{11{,}386 - 10{,}353}{10{,}353} \times 100\% \approx 9.98\%$$
- **Answer format (Định dạng câu trả lời)** **(S6)**:
  - *Short span / câu trả lời số ngắn*: `9.98%` (ngắn gọn, dễ chấm bằng exact match).
  - *Free-form answer (dạng tự do)*: *"Gaming revenue rose by $1,033 million, or about 9.98%, from 2018 to 2019."* (diễn giải tự nhiên đòi hỏi sự trôi chảy ngôn ngữ lẫn độ chính xác số liệu).

### 2.3 Phương thức bằng chứng và Thiết lập miền

- **Modality — Bằng chứng đến từ đâu?** **(S7)**:
  - *Table only (Chỉ bảng)*: Toàn bộ dữ kiện nằm trong bảng (ví dụ đọc `2019 total = $125,843M` để trả lời *"Total revenue"*).
  - *Table and text (Bảng và văn bản)*: Bằng chứng nằm rải rác giữa bảng và đoạn văn đi kèm (ví dụ bảng cung cấp tổng doanh thu `$125,843M` còn đoạn văn nêu *"The report gives commercial cloud revenue as $38.1 billion in 2019"*, cả hai đều cần thiết để tính *"Cloud share of total revenue"*).
  - *Table and other sources (Bảng và nguồn khác)*: Biểu đồ/hình vẽ (figure), hình ảnh (image) hoặc cơ sở tri thức ngoài (knowledge base — KB) cung cấp thêm dữ kiện còn thiếu **(S7)**.
- **Domain — Bảng liên quan đã có sẵn hay chưa?** **(S8)**:
  - *Closed domain (Miền đóng)*: Người dùng cung cấp trực tiếp bảng mục tiêu cùng câu hỏi.
  - *Open domain (Miền mở)*: Tồn tại một kho dữ liệu lớn (data pool) gồm nhiều bảng/báo cáo; hệ thống phải truy xuất được báo cáo liên quan trước khi bắt đầu hỏi đáp mức ô.
  - Slide 8 nhấn mạnh thông điệp cốt lõi: **tìm đúng bảng là một tác vụ tách biệt với việc tìm đúng ô dữ liệu** **(S8)**.

## 3. Các thách thức mô hình hóa và Phương pháp tiêu biểu

Điều chỉnh từ Hình 3 của Zhou et al. (2026), seminar tổ chức nghiên cứu Table QA dựa trên LLM quanh **năm thách thức mô hình hóa**, ghép mỗi thách thức với một chiều thiết kế và một phương pháp tiêu biểu **(S9)**:

| Mục | Thách thức mô hình hóa | Tương phản / Thiết lập chính | Phương pháp tiêu biểu |
| --- | --- | --- | --- |
| 3.1 | Table Understanding (Hiểu bảng) | Đầu vào hình ảnh hoặc văn bản | **Table-LLaVA** (Zheng et al., 2024) |
| 3.2 | Complex Query (Truy vấn phức tạp) | Tinh chỉnh (tuning-based) hoặc không tinh chỉnh (tuning-free) | **ReAcTable** (Zhang et al., 2024) |
| 3.3 | Large Inputs (Đầu vào lớn) | Một bảng rất lớn hoặc nhiều bảng | **TableRAG** (Chen et al., 2024) |
| 3.4 | Data Heterogeneity (Dữ liệu không đồng nhất) | Kết hợp các nguồn bằng chứng được cung cấp | **TAT-LLM** (Zhu et al., 2024) |
| 3.5 | Knowledge Integration (Tích hợp tri thức) | Bổ sung tri thức còn thiếu | **MACT** (Zhou et al., 2025) |

### 3.1 Hiểu bảng — Table-LLaVA

Khi bảng được cung cấp dưới dạng hình ảnh thay vì văn bản sạch (ví dụ báo cáo scan hoặc biểu đồ bảng), một LLM đa phương thức không phụ thuộc OCR cần nhận thức trực tiếp bố cục thị giác **(S10)**. Sử dụng biểu đồ thân–lá (`Children's weights (lbs)`) từ bộ **TABMWP** (Zheng et al., 2024, §4.1 và Hình 10), Slide 10 minh họa cách **Table-LLaVA** trả lời *"How many children weighed exactly 31 pounds?"* **(S10)**:

1. **Table image (Ảnh bảng)**: Mô hình quan sát lưới thị giác, tập trung vào hàng có `Stem = 3` và `Leaf = 1 1 2 3 9` **(S10)**.
2. **Vision encoder**: Mã hóa các vùng ảnh thành đặc trưng thị giác **(S10)**.
3. **MLP projector**: Chiếu các đặc trưng thị giác vào không gian embedding token của mô hình ngôn ngữ **(S10)**.
4. **Vicuna (LLM backbone)**: Kết hợp embedding thị giác đã chiếu với `Question text` để sinh câu trả lời `2 children`, hiểu rằng **mỗi lá `1` ở hàng `stem = 3` đại diện cho một trẻ khác nhau** ($30 + 1 = 31$ lbs) **(S10)**.

### 3.2 Truy vấn phức tạp — ReAcTable

Các câu hỏi đa bước phức tạp đòi hỏi lọc hàng, tách chuỗi và tổng hợp mà việc nhắc (prompting) một lượt thường giải sai **(S11)**. **ReAcTable** (Zhang et al., 2024, Hình 1) áp dụng vòng lặp sử dụng công cụ kiểu **ReAct** (Reason + Act) không cần tinh chỉnh (tuning-free) để trả lời *"Which country had the most cyclists finish in the top ten?"* qua ba giai đoạn biến đổi bảng trung gian **(S11)**:

1. **Lọc bảng xếp hạng (Filter the rankings)**: Sinh và thực thi truy vấn SQL chỉ giữ lại `Rank` từ 1 đến 10 (thu được các hàng như `Alejandro (ESP) | 1`, `Alexandr (RUS) | 2`, ...) **(S11)**.
2. **Trích xuất mã quốc gia (Extract country codes)**: Sinh và chạy mã Python để tách mã trong ngoặc (`ESP`, `RUS`, `ITA`, ...) thành một cột `Country` riêng **(S11)**.
3. **Đếm theo quốc gia (Count by country)**: Tổng hợp (`COUNT(*)`) theo `Country`, cho ra `ITA | 3` và kết luận *"Italy leads with 3 riders"* **(S11)**.

Điểm mấu chốt là **sau mỗi lần gọi công cụ, mô hình đọc lại bảng trung gian mới tạo ra rồi mới chọn thao tác tiếp theo** **(S11)**. Do đó, **bộ lọc ở bước đầu quyết định tập hàng mà các bước sau được phép đếm** — khiến độ chính xác ở bước sớm mang tính quyết định **(S11)**.

### 3.3 Đầu vào lớn — TableRAG

Bảng tính thực tế và bảng dữ liệu doanh nghiệp có thể chứa hàng triệu token, vượt xa cửa sổ ngữ cảnh của LLM và làm tăng chi phí lẫn nhiễu **(S12)**. **TableRAG** (Chen et al., 2024, Hình 2 và 8) giải quyết vấn đề này bằng **truy xuất lược đồ và ô dữ liệu kết hợp mô hình ngôn ngữ hỗ trợ chương trình (Program-Aided LM)**, minh họa qua câu hỏi *"What is the average price of a wallet?"* **(S12)**:

1. **Tabular Query Expansion (Mở rộng truy vấn bảng)**: Từ `Question` đầu vào, hai nhánh LM sinh nhiều `Schema Queries` (nhắm vào tên cột) và `Cell Queries` (nhắm vào giá trị ô) **(S12)**.
2. **Schema & Cell Retrieval (Truy xuất lược đồ và ô)**: Các truy vấn tìm kiếm trên `Schema DB` và `Cell DB` (lưu các cặp `(cột, ô)` được đánh chỉ mục từ toàn bộ `Table`), trả về các manh mối **Relevant Schema & Cells** cô đọng — ví dụ `price is text` (cho biết định dạng chuỗi tiền tệ) và `Wallet occurs in description` **(S12)**.
3. **Program-Aided LM**: Thay vì nhồi toàn bộ bảng vào prompt, LM chỉ đọc các manh mối lược đồ/ô đã truy xuất, viết một `Program` (ví dụ lọc cột `description` chứa `"Wallet"` và chuyển chuỗi `price` sang số thực), thực thi trực tiếp trên toàn bộ `Table`, rồi xuất ra giá trị trung bình trên toàn bảng: `$442.79 per wallet` **(S12)**.

### 3.4 Dữ liệu không đồng nhất — TAT-LLM

Khi bằng chứng trải dài trên cả bảng có cấu trúc lẫn đoạn văn tự do, hệ thống phải trích xuất dữ kiện liên phương thức và đồng nhất định dạng **(S13)**. **TAT-LLM** (Zhu et al., 2024, Hình 2 và Thuật toán 1) phân tách mô hình thành pipeline chuyên biệt ba giai đoạn — **Extractor $\rightarrow$ Reasoner $\rightarrow$ Executor** — minh họa trên ví dụ tài chính của TAT-QA (*"What share of 2019 revenue came from commercial cloud services?"*) **(S13)**:

1. **Extractor (Bộ trích xuất)**: Đọc `Question` và `Context` (bảng + đoạn văn) để xác định **Supporting Evidence**: `Total, table ($M) = 125,843` và `Cloud, passage ($B) = 38.1` **(S13)**.
2. **Reasoner (Bộ suy luận)**: Nhận diện sự lệch thang đo — **đoạn văn dùng đơn vị tỷ đô (`$B`) còn bảng dùng triệu đô (`$M`)** — và sinh **Logic or Equation** đồng nhất theo đơn vị `$ millions`: `38,100 ÷ 125,843 × 100` **(S13)**.
3. **Executor (Bộ thực thi)**: Tính biểu thức một cách tất định để cho ra câu trả lời cuối cùng `30.28%` **(S13)**.

### 3.5 Tích hợp tri thức — MACT

Bảng thường dùng chữ viết tắt chuyên ngành hoặc thuật ngữ kỹ thuật mà định nghĩa của chúng không có mặt trong bảng lẫn câu hỏi **(S14)**. **MACT** (Zhou et al., 2025, Hình 1 và Bảng 2) kết hợp cộng tác đa tác tử (multi-agent collaboration) với **tra cứu ngoài (external lookup)** và **bộ nhớ tác tử (agent memory)** để lập kế hoạch trực tuyến **(S14)**:

- Với câu hỏi *"How many times did the shooting team recover its own missed shot?"* và bảng thống kê bóng rổ (`Game | OREB | DREB` gồm các hàng `1 | 8 | 25` và `2 | 12 | 30`), **Planning agent** kích hoạt **External lookup (Search)** cho khái niệm chuyên môn **(S14)**.
- Kết quả tra cứu trả về định nghĩa **Offensive rebound**: *"The shooting team gets the ball back after a miss."* **(S14)**
- Tác tử lưu ánh xạ `Use OREB` vào **Agent memory** và quay lại lập kế hoạch hành động tiếp theo trên bảng — cộng các ô `OREB` được đánh dấu: $8 + 12 = 20$ lần thu hồi bóng **(S14)**.

## 4. Đề xuất dự án Hỏi đáp Bảng Tài chính

### 4.1 Phạm vi dự án và Bộ dữ liệu TAT-QA

Dự án đề xuất của nhóm hướng tới **các câu hỏi số học trên báo cáo tài chính tiếng Anh**, trong đó mỗi mẫu cung cấp một bảng tài chính, các đoạn văn báo cáo đi kèm và một câu hỏi ngôn ngữ tự nhiên **(S15)**. Trên ví dụ chuẩn của **TAT-QA** (Zhu et al., 2021, Hình 1):

- **Bảng tài chính**: `2019 revenue (USD millions)` $\rightarrow$ `Total revenue = 125,843` **(S15)**.
- **Đoạn văn báo cáo**: *"Commercial cloud revenue was $38.1 billion in 2019."* **(S15)**
- **Phép tính và đáp án**: $38{,}100\text{ million} \div 125{,}843\text{ million} \times 100 = 30.28\%$ **(S15)**.

Bộ dữ liệu chuẩn **TAT-QA** (Zhu et al., 2021, Bảng 1 và Hình 1) gồm **16.552 câu hỏi** trên **2.757 ngữ cảnh bảng-và-văn bản**, được chia tách theo từng ngữ cảnh sao cho **mọi câu hỏi thuộc cùng một ngữ cảnh đều nằm trong cùng một tập công bố** (ngăn rò rỉ dữ liệu giữa các tập) **(S16)**:

| Tập dữ liệu (Split) | Ngữ cảnh (Contexts) | Câu hỏi (Questions) |
| --- | ---: | ---: |
| Train | 2,201 | 13,215 |
| Dev | 278 | 1,668 |
| Test | 278 | 1,669 |
| **Tổng cộng** | **2,757** | **16,552** |

Như đoạn trích báo cáo tài chính minh họa (*"$38.1 billion, $26.6 billion and $16.2 billion in fiscal years 2019, 2018, and 2017, respectively"*), **bảng và đoạn văn thường trình bày số liệu ở các đơn vị khác nhau**, khiến việc căn chỉnh đơn vị liên nguồn trở thành trọng tâm của bài toán **(S16)**.

### 4.2 Kiến trúc Pipeline Tích hợp

Slide 17 tích hợp cả năm phương pháp thành một kiến trúc thống nhất **Financial Table QA with Evidence and Tool Use** gồm luồng chính cho bảng văn bản và các nhánh rẽ có điều kiện cho các tình huống đặc biệt **(S17)**:

```mermaid
flowchart LR
    In["Input: Question + Context (Table T, Passage P)"] --> S31["3.1 Table Understanding: Read headers (row, col, unit) / Table-LLaVA if image"]
    S31 -- "Main path" --> S34["3.4 Data Heterogeneity (TAT-LLM): Match cells & passages by year/meaning"]
    S31 -. "If report is long" .-> S33["3.3 Large Inputs (TableRAG): Find relevant columns & cells"]
    S33 -.-> S34
    S34 -. "If a term is missing" .-> S35["3.5 Knowledge Integration (MACT): Look up definition"]
    S35 -.-> S34
    S34 --> S32["3.2 Complex Query (ReAcTable): Plan -> Execute -> Tool result"]
    S32 --> Out["Output: Answer + Scale (30.28%) + Supporting sources (T, P)"]
```

Lần theo ví dụ chạy minh họa trên Slide 17 **(S17)**:

1. **3.1 Table Understanding**: Đọc tiêu đề bảng (`row: Total`, `column: 2019`, `unit: $ millions`) trên luồng chính cho bảng văn bản; chỉ rẽ sang **Table-LLaVA** khi đầu vào là ảnh bảng **(S17)**.
2. **3.3 Large Inputs (Có điều kiện)**: Nếu báo cáo dài, **TableRAG** truy xuất các cột và ô liên quan trước khi chuyển sang bước sau **(S17)**.
3. **3.4 Data Heterogeneity (TAT-LLM)**: Đối chiếu ô bảng (`T $125,843M`) và đoạn văn (`P $38.1B`) theo năm (`2019`) và ngữ nghĩa; nếu thiếu định nghĩa thuật ngữ chuyên ngành, hệ thống rẽ có điều kiện sang **3.5 Knowledge Integration (MACT)** để tra cứu định nghĩa **(S17)**.
4. **3.2 Complex Query (ReAcTable)**: Chạy vòng lặp `Plan` $\rightarrow$ `Execute` $\rightarrow$ `Tool result`, quy đổi `38.1B = 38,100M` và tính `38,100 ÷ 125,843 × 100` **(S17)**.
5. **Đầu ra**: Xuất **Answer + scale** (`30.28%`) kèm nguồn chứng minh tường minh **Supporting sources** (ô bảng `T` và đoạn văn `P`) **(S17)**.

### 4.3 Đánh giá, Độ vững và Hướng phát triển dựa trên lỗi

Kế hoạch đánh giá gồm ba phép kiểm tra bổ trợ dựa trên Zhou et al. (2026, §§4.1–4.3) và mã đánh giá chính thức của TAT-QA **(S18)**:

1. **Answer accuracy (Độ chính xác câu trả lời)**: So sánh pipeline đề xuất với câu trả lời trực tiếp từ cùng một LLM trên cùng đầu vào, chấm điểm **cả giá trị trả lời lẫn thang đo (answer and scale)** bằng **TAT-QA exact match** **(S18)**.
2. **Robustness (Độ vững)**: Thực hiện phép viết lại bảo toàn giá trị nhưng đổi thang đo — chẳng hạn viết lại `$38.1 billion` thành `$38,100 million` — và đo tỷ lệ câu trả lời đúng vẫn giữ được kết quả đúng **(S18)**.
3. **Explanation quality (Chất lượng giải thích)**: Kiểm tra tính trung thực bằng cách xác minh các ô bảng và đoạn văn được trích dẫn có thực sự hỗ trợ biểu thức sinh ra hay không, và việc thực thi biểu thức có tái tạo đúng câu trả lời hay không **(S18)**.

Mỗi khi pipeline và đáp án chuẩn (hoặc baseline trả lời trực tiếp) có sai khác, người đánh giá **gắn nhãn lỗi đầu tiên** dọc theo chuỗi nhân quả bốn bước: **evidence (bằng chứng) $\rightarrow$ units (đơn vị) $\rightarrow$ expression (biểu thức) $\rightarrow$ execution (thực thi)** **(S18)**.

Slide 19 chuyển hóa các mẫu lỗi quan sát được trên tập phát triển thành các thí nghiệm kế tiếp cụ thể (Zhou et al., 2026, §5) **(S19)**:

| Mẫu lỗi quan sát được | Thí nghiệm tiếp theo |
| --- | --- |
| Bằng chứng lấy nhầm năm | Truy xuất theo **cả tiêu đề hàng lẫn tiêu đề cột** |
| Giá trị lệch nhau hệ số $1{,}000$ | **Chuẩn hóa đơn vị** trước khi sinh biểu thức |
| Tiêu đề báo cáo hoặc định dạng số thay đổi | Thử nghiệm **tiêu đề song ngữ trên báo cáo tiếng Việt** |

Về mặt phương pháp luận khoa học, **lỗi trên tập phát triển (development set) được dùng để chọn cải tiến phù hợp, sau đó mới đánh giá lại trên các câu hỏi kiểm thử giữ kín (held-out test)** **(S19)**.

## 5. Bổ sung (Supplementary) — Kiểm chứng và Mô phỏng bằng Python

> [!note] Bổ sung (Supplementary) — Vì sao nên mô phỏng pipeline bằng Python thuần?
> Bộ slide nhấn mạnh ba cơ chế dễ phát sinh lỗi: (1) lệch hệ số $1000\times$ giữa đoạn văn dùng `$B` và bảng dùng `$M`, (2) lọc và tổng hợp SQL/Python nhiều bước trong ReAcTable, và (3) các bất biến về chia tập dữ liệu và đánh giá exact match. Đoạn mã Python tự chứa dưới đây (chỉ dùng thư viện chuẩn) kiểm chứng toàn bộ các ví dụ số trong bài trình bày (`S2`, `S11`, `S13/S15/S17`, `S16`, `S18`) và cho thấy việc chuẩn hóa đơn vị tường minh đảm bảo tính bất biến dưới phép viết lại ở Slide 18.

```python
import re
from collections import Counter

# 1. Slide 2: Hierarchical 2-level admissions table lookup (2024 -> Enrolled)
admissions = [
    ("Biology", 135, 128),
    ("Chemistry", 120, 114),
    ("Computer science", 220, 216),
    ("Economics", 200, 197),
    ("Mathematics", 160, 151),
    ("Physics", 115, 108),
    ("Statistics", 170, 164),
    ("Engineering", 215, 209),
]
top_major, _, top_enrolled = max(admissions, key=lambda row: row[2])
print(f"S2 top 2024 enrolled: {top_major} ({top_enrolled})")

# 2. Slide 11: ReAcTable staged execution (filter Rank <= 10 -> extract code -> count)
rankings = [
    ("Alejandro (ESP)", 1), ("Alexandr (RUS)", 2), ("Rider3 (ITA)", 3),
    ("Rider4 (ITA)", 4), ("Rider5 (ITA)", 5), ("Rider6 (FRA)", 6),
    ("Rider7 (ESP)", 7), ("Rider8 (BEL)", 8), ("Rider9 (GBR)", 9),
    ("Rider10 (COL)", 10), ("Rider11 (ITA)", 11), ("Rider12 (ITA)", 12),
]
top_ten = [name for name, rank in rankings if rank <= 10]
countries = [re.search(r"\(([A-Z]{3})\)", name).group(1) for name in top_ten]
top_country, top_count = Counter(countries).most_common(1)[0]
print(f"S11 top country in top-10: {top_country} ({top_count})")

# 3. Slides 13, 15, 17, 18: Unit normalization + robustness check
SCALE_TO_MILLIONS = {"million": 1.0, "millions": 1.0, "M": 1.0, "billion": 1000.0, "B": 1000.0}

def parse_amount_in_millions(text: str) -> float:
    m = re.search(r"\$?([\d,]+(?:\.\d+)?)\s*(billion|million|millions|B|M)\b", text)
    if not m:
        raise ValueError(f"Missing unit in: {text}")
    value = float(m.group(1).replace(",", ""))
    return value * SCALE_TO_MILLIONS[m.group(2)]

total_rev_M = 125843.0  # Table cell in $M
passage_orig = "Commercial cloud revenue was $38.1 billion in 2019."
passage_rewritten = "Commercial cloud revenue was $38,100 million in 2019."

naive_no_unit = round(38.1 / total_rev_M * 100, 4)
share_orig = round(parse_amount_in_millions(passage_orig) / total_rev_M * 100, 2)
share_rewritten = round(parse_amount_in_millions(passage_rewritten) / total_rev_M * 100, 2)
print(f"S19 naive (no unit norm): {naive_no_unit}% | S18 normalized: {share_orig}% == {share_rewritten}%")

# 4. Slide 16: Verify TAT-QA split totals
splits = {"train": (2201, 13215), "dev": (278, 1668), "test": (278, 1669)}
total_ctx = sum(c for c, _ in splits.values())
total_q = sum(q for _, q in splits.values())
print(f"S16 TAT-QA totals: contexts={total_ctx}, questions={total_q}")

# S2 top 2024 enrolled: Computer science (216)
# S11 top country in top-10: ITA (3)
# S19 naive (no unit norm): 0.0303% | S18 normalized: 30.28% == 30.28%
# S16 TAT-QA totals: contexts=2757, questions=16552
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Tra cứu ô miền đóng (closed-domain) khác với truy xuất bảng miền mở (open-domain).** Ở thiết lập miền đóng, bảng mục tiêu đã được cung cấp sẵn; ở thiết lập miền mở, việc tìm đúng bảng từ một kho dữ liệu lớn là bài toán truy xuất độc lập phải thành công trước khi suy luận **(S8)**.
- **Giá trị số khác với cặp `(value, scale)` trong TAT-QA.** Chấm ra `30.28` mà không kiểm tra đúng thang đo `percent` (hoặc xuất `38.1` khi bảng tính bằng triệu) sẽ bị tính sai theo TAT-QA exact match; giá trị và đơn vị/thang đo được đánh giá đồng thời **(S15, S18)**.
- **TableRAG không chạy suy luận neural trực tiếp trên hàng triệu token.** Nó chỉ truy xuất các manh mối lược đồ và ô gọn nhẹ thông qua mở rộng truy vấn, sau đó chạy một chương trình sinh tự động trên toàn bộ bảng thô ở ngoài cửa sổ ngữ cảnh của LLM **(S12)**.
- **Pipeline ReAct không tinh chỉnh dễ bị lan truyền lỗi từ bước đầu.** Trong ReAcTable, nếu bước 1 (`Rank <= 10`) lọc sai cột hoặc sai ngưỡng, các bước Python/SQL phía sau sẽ đếm trên bảng trung gian đã bị sai lệch **(S11)**.
- **Chia tập theo ngữ cảnh (context-level splitting) trong TAT-QA.** Mọi câu hỏi dùng chung một ngữ cảnh báo cáo tài chính đều thuộc cùng một tập (`train`, `dev` hoặc `test`) nhằm tránh việc mô hình ghi nhớ số liệu báo cáo xuyên qua các tập **(S16)**.
- **Phân tích lỗi trên tập dev khác với đánh giá trên tập held-out.** Các mẫu lỗi quan sát trên `dev` chỉ dùng để chọn hướng sửa kiến trúc (ví dụ chuẩn hóa đơn vị), còn kiểm chứng khách quan phải thực hiện trên dữ liệu held-out **(S19)**.

## Tóm tắt

- Table QA ánh xạ `(question, table(s), optional context)` sang câu trả lời được dữ liệu chứng minh trên bảy chiều thiết lập: biểu diễn, cấu trúc, số lượng bảng, độ phức tạp, định dạng câu trả lời, phương thức dữ liệu và miền **(S3–S8)**.
- Năm phương pháp LLM tiêu biểu giải quyết từng nút thắt riêng: **Table-LLaVA** (nhận thức bảng dạng ảnh), **ReAcTable** (thực thi SQL/Python nhiều bước), **TableRAG** (truy xuất lược đồ/ô cho bảng cực lớn), **TAT-LLM** (Extractor–Reasoner–Executor trên bảng+văn bản không đồng nhất), và **MACT** (tra cứu tri thức ngoài kèm bộ nhớ tác tử) **(S9–S14)**.
- Kết hợp chúng thành pipeline tài chính trên TAT-QA giúp gắn kết phân tích tiêu đề, căn chỉnh bằng chứng đa nguồn và thực thi công cụ tất định, được đánh giá theo exact match cả đáp án lẫn thang đo, độ vững khi viết lại đơn vị và tính trung thực của giải thích **(S15–S19)**.

## Câu hỏi ôn tập và câu hỏi vấn đáp tiềm năng

1. **Vì sao tiêu đề phân cấp (như `2024 -> Enrolled` ở Slide 2 hoặc HiTab ở Slide 5) làm hỏng cách làm phẳng bảng ngây thơ?**
2. **Đối chiếu câu hỏi truy xuất (retrieval) với suy luận (reasoning), và câu trả lời đoạn ngắn với dạng tự do. Vì sao cách đánh giá thay đổi theo các thiết lập này?**
3. **Trong Table QA miền mở, vì sao Slide 8 nhấn mạnh rằng tìm đúng bảng là một tác vụ tách biệt với tìm đúng ô?**
4. **Table-LLaVA xử lý ảnh bảng mà không cần pipeline OCR tách rời như thế nào, và vì sao Vicuna không thể dựa vào mẹo xử lý văn bản thuần trong ví dụ biểu đồ thân–lá?**
5. **Trong ReAcTable, ưu điểm của việc xen kẽ SQL và Python so với sinh một câu SQL duy nhất là gì, và rủi ro thất bại chính nằm ở đâu?**
6. **TableRAG xử lý bảng hàng triệu token như thế nào mà không cắt bớt hàng hay làm tràn cửa sổ ngữ cảnh của LLM?**
7. **Lần theo phân rã Extractor $\rightarrow$ Reasoner $\rightarrow$ Executor trong TAT-LLM. Vì sao tách ba vai trò này lại hữu ích cho độ tin cậy tính toán?**
8. **Khi nào cần gọi tra cứu ngoài của MACT trong pipeline QA tài chính đề xuất, và bộ nhớ tác tử đóng vai trò gì?**
9. **Giải thích ba phép kiểm tra trong kế hoạch đánh giá (Slide 18) và bộ nhãn lỗi đầu tiên gồm bốn mức (`evidence`, `units`, `expression`, `execution`). Vì sao chỉ gắn nhãn lỗi *đầu tiên*?**
10. **Nếu triển khai pipeline QA tài chính này trên báo cáo tài chính doanh nghiệp Việt Nam (Slide 19), những chế độ lỗi mới nào sẽ xuất hiện ngoài TAT-QA tiếng Anh?**

> [!question]- Đáp án ngắn
> 1. **Tiêu đề phân cấp:** Khi làm phẳng thành CSV hay Markdown đơn giản, các tiêu đề lá lặp lại như `Enrolled` (qua 2022, 2023, 2024) hoặc `Percent` (qua Total, Master's, Doctoral) trở nên mơ hồ nếu mỗi cột không giữ đầy đủ đường dẫn từ tiêu đề cha tới tiêu đề lá **(S2, S5)**.
> 2. **Độ phức tạp và định dạng:** Truy xuất chỉ đọc một ô (`$11,386M`), còn suy luận đòi hỏi đối chiếu nhiều ô hoặc tính toán (`9.98%`). Câu trả lời số/đoạn ngắn chấm được tất định bằng exact match và F1, còn câu trả lời tự do đòi hỏi kiểm chứng ngữ nghĩa và tính chính xác của cả diễn giải lẫn các con số đi kèm **(S6, S18)**.
> 3. **Tách biệt ở miền mở:** Ở miền mở, bộ truy xuất bảng phải tìm đúng báo cáo/bảng từ một kho lớn (độ liên quan mức tài liệu/bảng); chỉ sau khi chọn đúng bảng ứng viên thì việc định vị hàng/cột/ô và suy luận mới có ý nghĩa. Lỗi ở giai đoạn 1 chắc chắn kéo theo thất bại ở giai đoạn 2 dù bộ đọc có hoàn hảo đến đâu **(S8)**.
> 4. **Table-LLaVA:** Bộ mã hóa thị giác mã hóa các vùng không gian của ảnh bảng và bộ chiếu MLP ánh xạ các embedding thị giác đó vào không gian token của Vicuna **(S10)**. Trong biểu đồ thân–lá, sự căn hàng theo không gian (`Stem = 3`) và lặp lại thị giác của các lá (`1 1`) mã hóa hai đứa trẻ khác nhau nặng 31 lbs — quy ước thị giác này rất dễ bị sai lệch nếu làm phẳng OCR ngây thơ **(S10)**.
> 5. **SQL + Python trong ReAcTable:** SQL mạnh ở lọc hàng khai báo và tổng hợp `GROUP BY`, còn Python xử lý tách chuỗi/regex (`"Alejandro (ESP)"` $\rightarrow$ `ESP`) mà nhiều phương ngữ SQL biểu diễn khá cồng kềnh. Đọc lại bảng trung gian sau mỗi lần gọi công cụ giúp mô hình thích nghi, nhưng **lỗi lọc ở bước đầu sẽ lan truyền không thể đảo ngược** sang các bước đếm về sau **(S11)**.
> 6. **TableRAG:** Hệ thống dùng Tabular Query Expansion để sinh truy vấn lược đồ và truy vấn ô vào `Schema DB` và `Cell DB (Col-Cell Pairs)` đã đánh chỉ mục. LM chỉ nhìn thấy lược đồ rút gọn và các manh mối ô tiêu biểu (ví dụ `price is text`) rồi viết một chương trình chạy trực tiếp trên toàn bộ bảng thô, đạt kích thước prompt $O(1)$ theo số hàng **(S12)**.
> 7. **Phân rã TAT-LLM:** Tách riêng trích xuất (`Supporting Evidence`), lập công thức ký hiệu (`Logic or Equation` với đơn vị đã căn chỉnh) và tính toán tất định (`Executor`) giúp LLM không bị ảo giác số học giữa chừng, cô lập vị trí phát sinh lỗi và đảm bảo đáp án khớp với bằng chứng trích dẫn **(S13)**.
> 8. **MACT trong QA tài chính:** Khi câu hỏi hoặc tiêu đề bảng dùng chỉ số tài chính hay chữ viết tắt lạ (tương tự `OREB` và `DREB` trong bóng rổ), tác tử lập kế hoạch gọi tra cứu định nghĩa bên ngoài, lưu ánh xạ cột/thuật ngữ đã giải nghĩa vào bộ nhớ tác tử rồi trả lại cho bước căn chỉnh bằng chứng **(S14, S17)**.
> 9. **Đánh giá & gắn nhãn lỗi đầu tiên:** Ba phép kiểm tra gồm (i) exact match cả đáp án lẫn thang đo so với baseline LLM trực tiếp, (ii) độ vững dưới phép viết lại đơn vị (`$38.1B` $\rightarrow$ `$38,100M`), và (iii) tính trung thực của giải thích (ô/đoạn trích dẫn hỗ trợ biểu thức, và biểu thức tái tạo lại đáp án). Gắn nhãn lỗi *đầu tiên* theo chuỗi `evidence -> units -> expression -> execution` giúp xác định đúng nút thắt gốc — vì sửa được lỗi nguồn hay lỗi đơn vị ở thượng nguồn sẽ triệt tiêu các lỗi dây chuyền ở hạ nguồn **(S18)**.
> 10. **Báo cáo tài chính tiếng Việt:** Ngoài phạm vi TAT-QA tiếng Anh, báo cáo Việt Nam xuất hiện tiêu đề tiếng Việt hoặc song ngữ, quy ước dấu phân tách số đảo ngược (dùng `,` cho thập phân và `.` cho hàng nghìn thay vì `.` và `,` trong tiếng Anh), thang đơn vị bản địa (`tỷ đồng`, `triệu đồng`), và viết tắt kế toán đặc thù — đây chính là động lực cho thí nghiệm tiêu đề song ngữ ở Slide 19 **(S19)**.

## Tài liệu tham khảo

- Slide seminar: `Research on Table-Based Question Answering in the Context of Large Language Models (local teaching source)` (slides 1–20; tài liệu học phần riêng tư, không xuất bản).
- Zhou et al. (2026). *Table Question Answering in the Era of Large Language Models*. ACL 2026: [aclanthology.org/2026.acl-long.557](https://aclanthology.org/2026.acl-long.557/).
- Zhu et al. (2021). *TAT-QA: A Question Answering Benchmark on a Hybrid of Tabular and Textual Content in Finance*. ACL 2021: [aclanthology.org/2021.acl-long.254](https://aclanthology.org/2021.acl-long.254/).
- Cheng et al. (2022). *HiTab: A Hierarchical Table Dataset for Question Answering and Natural Language Generation*. ACL 2022: [aclanthology.org/2022.acl-long.78](https://aclanthology.org/2022.acl-long.78/).
- Zhao et al. (2022). *MultiHiertt: Numerical Reasoning over Multi Hierarchical Tabular and Textual Data*. ACL 2022: [aclanthology.org/2022.acl-long.454](https://aclanthology.org/2022.acl-long.454/).
- Zheng et al. (2024). *Multimodal Table Understanding* (Table-LLaVA): [arxiv.org/abs/2401.13223](https://arxiv.org/abs/2401.13223).
- Zhang et al. (2024). *ReAcTable: Enhancing ReAct for Table Question Answering*: [arxiv.org/abs/2310.00815](https://arxiv.org/abs/2310.00815).
- Chen et al. (2024). *TableRAG: Million-Token Table Understanding with Language Models*: [arxiv.org/abs/2410.04739](https://arxiv.org/abs/2410.04739).
- Zhu et al. (2024). *TAT-LLM: A Specialized Language Model for Discrete Reasoning over Tabular and Textual Data*. ACL 2024: [aclanthology.org/2024.acl-long.493](https://aclanthology.org/2024.acl-long.493/).
- Zhou et al. (2025). *Efficient Multi-Agent Collaboration with Tool Use for Online Planning in Complex Table Question Answering* (MACT). Findings of NAACL 2025: [aclanthology.org/2025.findings-naacl.54](https://aclanthology.org/2025.findings-naacl.54/).
- Bộ dữ liệu TAT-QA công khai và mã đánh giá chính thức: [dataset_raw](https://github.com/NExTplusplus/TAT-QA/tree/master/dataset_raw) và [tatqa_eval.py](https://github.com/NExTplusplus/TAT-QA/blob/master/tatqa_eval.py).

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
