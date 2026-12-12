---
title: Seminar Chinese–Vietnamese Alignment — Dóng hàng câu song ngữ Hán cổ – Quốc ngữ (Chinese–Vietnamese Sentence Alignment)
note_id: natural-language-processing-research-seminars-chinese-vietnamese-sentence-alignment
lang: vi
type: article
order: 205
sources:
  - Chinese-Vietnamese Sentence Alignment (Seminar - Final) (local teaching source) (slides 1–15)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: dac7603ad853
tags:
  - natural-language-processing
  - seminar
  - sentence-alignment
  - alignar
  - llm
  - classical-chinese
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bộ slide thuyết trình seminar `Chinese-Vietnamese Sentence Alignment (Seminar - Final) (local teaching source)` (slide 1–15). Ký hiệu **(S9)** nghĩa là slide số 9. Tên và MSSV của sinh viên trên slide mở đầu được lược bỏ.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài thuyết trình kèm số slide. Các khối hoặc mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, sơ đồ, công thức chuẩn hóa và mô phỏng Python được thêm vào để hỗ trợ việc học; chúng không nằm trong slide gốc.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Seminar **Chinese–Vietnamese Alignment** nghiên cứu bài toán **dóng hàng câu song ngữ Hán cổ – Quốc ngữ** (*Classical Chinese – Vietnamese sentence alignment*), trọng tâm là thích nghi mô hình ngôn ngữ lớn dạng sinh (**AlignAR**, 2026) cho bộ sử biên niên siêu dài *Đại Việt Sử Ký Toàn Thư* **(S1)**. Trong khi các ngữ liệu song ngữ hiện đại hay luật pháp chủ yếu gồm các cặp `1–1` khiến hầu hết các phương pháp truyền thống và embedding bão hòa trên mức `0.94` $F_1$, văn bản sử liệu cổ lại chứa dày đặc hiện tượng gộp mệnh đề `n–1`, dịch thoáng ý, chú giải xen kẽ và các đoạn không có bản dịch, làm các thuật toán thống kê và nhúng vector suy giảm mạnh **(S3–S4, S10)**. Bài seminar tổng quan 4 thế hệ dóng hàng câu, phân tích quy trình ánh xạ dịch thuật 3 bước gắn chỉ số `§k§` của AlignAR, chỉ ra các khoảng trống khi áp dụng lên sử liệu dài, và đề xuất kiến trúc 3 tầng kết hợp phân đoạn theo mốc sử liệu, sinh `Short-Anchor` tiết kiệm token và hậu kiểm `Self-Reflection` **(S5–S14)**.

**Mục tiêu học tập.** Sau khi học xong ghi chú seminar này, bạn có thể:

- Định nghĩa hình thức bài toán dóng hàng câu bảo toàn thứ tự qua các mẫu `1–1`, `1–n`, `n–1`, `n–m`, `1–0`, `0–1`, và giải thích vai trò "nhà máy tạo dữ liệu huấn luyện" cho các bài toán xử lý Hán cổ hạ nguồn.
- Chẩn đoán 5 thách thức đặc thù của cặp Hán cổ – Quốc ngữ (tỷ lệ gộp `4.2 : 1`, chú giải trong ngoặc, khoảng cách biểu diễn Văn ngôn cổ – Bạch thoại, hiệu ứng trượt Domino và giới hạn ngữ cảnh của sử liệu dài).
- So sánh 4 thế hệ dóng hàng câu (Gale–Church, BleuAlign, VecAlign, BertAlign, SentAlign và AlignAR) về cơ chế thuật toán, chi phí vận hành và hành vi $F_1$ trên tập Dễ (Easy) so với tập Khó (Hard).
- Giải thích phát hiện cốt lõi tại Mục 4.1 của AlignAR (tại sao bắt LLM chép lại text kèm chỉ số `§k§` cho độ chính xác vượt trội so với chỉ xuất chỉ số, trong khi Bước 3 vẫn đảm bảo không biến dạng chữ).
- Thiết kế kiến trúc 3 tầng mở rộng cho sử liệu dài (Phân đoạn theo mốc sử liệu, Lõi `Short-Anchor` AlignAR, Hậu kiểm & `Self-Reflection`) và đánh giá bằng Strict P/R/F1 theo vi trung bình (micro-averaged) cùng các chỉ số vận hành.

## 1. Bài toán và Động lực

### 1.1 Định nghĩa hình thức và quy trình hạ nguồn

Cho văn bản nguồn chữ Hán $X = (x_1, x_2, \dots, x_N)$ và bản dịch Quốc ngữ $Y = (y_1, y_2, \dots, y_M)$, **dóng hàng câu** (*sentence alignment*) tìm một phân hoạch **bảo toàn thứ tự** (*monotonic alignment*) gồm các cặp cụm câu tương đương nghĩa thuộc 6 dạng quan hệ **(S2)**:

- `1–1`: một câu nguồn tương ứng với một câu đích.
- `1–n` và `n–1`: một câu ở ngôn ngữ này tách thành hoặc gộp từ nhiều câu ở ngôn ngữ kia.
- `n–m`: nhiều câu liên tiếp ở nguồn tương ứng đồng thời với nhiều câu liên tiếp ở đích.
- `1–0` và `0–1`: đoạn nguồn không có bản dịch hoặc đoạn đích được thêm vào không có câu nguồn tương ứng.

Khó khăn cốt lõi là bảo đảm **chính xác ranh giới câu** mà không làm biến dạng hay bỏ sót văn bản gốc **(S2)**.

Seminar đặt Sentence Alignment làm bước tiền đề bắt buộc ("nhà máy tạo dữ liệu huấn luyện") trong quy trình 3 giai đoạn **(S2)**:

1. **Sách song ngữ thô (PDF / OCR).** Bản Hán và bản dịch Quốc ngữ nằm rời rạc ở cấp độ nguyên cuốn — máy không thể học trực tiếp.
2. **Sentence Alignment (Đề tài Chinese–Vietnamese Alignment).** Tách sách thành hàng chục nghìn cặp câu `(Hán, Việt)` sạch.
3. **Huấn luyện các bài toán hạ nguồn.** Cung cấp dữ liệu cho dịch máy cổ văn (`SN06–09`, dịch cổ tịch chưa có bản dịch), phiên âm Hán–Nôm theo ngữ cảnh (`SN10–12`), và dóng hàng cấp từ (*Word Alignment*) / trích xuất từ điển song ngữ.

### 1.2 Năm thách thức đặc thù của cặp Hán cổ – Quốc ngữ

Cặp ngữ liệu Hán cổ – Quốc ngữ đối mặt với 5 thách thức riêng biệt **(S3)**:

1. **Mất cân bằng cấu trúc (`n–1`).** Văn ngôn ngắt mệnh đề cực ngắn bằng dấu `'。'` (`4–8` chữ). Một câu tiếng Việt thường dịch gộp `4–10` mệnh đề Hán (thực tế Giữa kỳ ghi nhận tỷ lệ `4.2 : 1`).
2. **Dịch thoáng ý & Chú giải.** Dịch giả thường giải nghĩa điển cố, niên hiệu hoặc tên địa danh hiện đại ngay trong ngoặc đơn — phá vỡ giả thuyết tỷ lệ độ dài cố định.
3. **Khoảng cách Văn ngôn cổ.** Các mô hình nhúng đa ngôn ngữ (`LaBSE`, `LASER`) chủ yếu học tiếng Trung hiện đại (*Bạch thoại*), nên biểu diễn kém hơn hẳn đối với Hán cổ.
4. **Hiệu ứng trượt Domino (Domino Shift).** Chỉ cần lệch 1 ranh giới câu ở đầu văn bản hoặc gặp 1 đoạn không có bản dịch (`1–0` / `0–1`) có thể kéo sai dây chuyền hàng chục đến hàng trăm câu phía sau.
5. **Văn bản sử liệu siêu dài (*Đại Việt Sử Ký Toàn Thư*).** Bộ sử biên niên kéo dài hàng trăm quyển/trang, vượt xa giới hạn Context Window của LLM, đòi hỏi chiến lược phân đoạn phân cấp thông minh.

### 1.3 Minh họa thực tế 4–1 và hiện tượng bão hòa trên tập 'Dễ'

Slide 4 minh họa một cặp dóng hàng thực tế `4–1` trong cổ văn Hán – Việt, khi 4 mệnh đề Hán ngắn gộp thành 1 câu Quốc ngữ dài kèm giải thích **(S4)**:

- **Nguồn Hán văn (`4` mệnh đề ngắn):**
  - `[H2]` 是心作佛是心是佛。
  - `[H3]` 直指人心者猶當遜其奇特。
  - `[H4]` 卽念念佛卽念成佛。
  - `[H5]` 歷劫修證者益宜挹其高風。
- **Bản dịch Quốc ngữ (`1` câu gộp + giải nghĩa):**
  - `[V2]` *Tâm này làm Phật, tâm này là Phật, pháp trực chỉ nhân tâm còn phải nhường phần kỳ đặc (lạ lùng, đặc biệt), so với cách tu “dùng ngay cái tâm này niệm Phật, niệm niệm thành Phật” thì lợi ích đạt được do trải bao kiếp tu chứng vẫn phải kém hơn.*

Sự khác biệt cấu trúc này lý giải vì sao việc đánh giá trên ngữ liệu hiện đại dễ gây ngộ nhận **(S4)**:

| Nhóm dữ liệu | Đặc điểm ngôn ngữ | Tỷ lệ cặp `1–1` | Hành vi mô hình |
| --- | --- | --- | --- |
| **Easy** (Luật pháp / Hiện đại) | Cấu trúc câu song song chặt chẽ, thuật ngữ nhất quán | `75%–87%` | **Ceiling Effect (Hiệu ứng bão hòa)**: hầu hết mô hình đạt $F_1 > 0.94$, không đủ phân biệt năng lực thật **(S4)** |
| **Hard** (Cổ văn / Văn học / Sử liệu) | Ngôn ngữ cổ, mật độ tu từ cao, dịch không sát từng chữ | `28%–45%` (nhiều `1–n`, `n–1`, `n–m`) | Phân hóa mạnh; *Đại Việt Sử Ký Toàn Thư* thuộc đúng nhóm Hard nên là thước đo chuẩn để kiểm chứng **(S4)** |

## 2. Tổng quan nghiên cứu: 4 thế hệ Sentence Alignment

### 2.1 Tiến trình phát triển 4 thế hệ

Các phương pháp dóng hàng câu phát triển qua 4 thế hệ **(S5)**:

| Thế hệ | Giai đoạn | Đại diện tiêu biểu | Cơ chế cốt lõi | Đánh đổi |
| --- | --- | --- | --- | --- |
| **G1: Thống kê độ dài** | Thập niên 1990 | Gale–Church (1993), Brown et al. (1991) | Quy hoạch động (DP) dựa trên phân phối tỷ lệ độ dài câu | Nhanh nhưng dễ sai khi dịch thoáng ý **(S5)** |
| **G2: Từ điển & MT neo** | 2000s–2010s | Hunalign (2005), BleuAlign (2010) | Dùng từ điển song ngữ hoặc điểm BLEU từ bản dịch máy làm điểm neo cho DP | Phụ thuộc chặt vào chất lượng từ điển / MT **(S5)** |
| **G3: Embedding + DP** | 2019–2023 | VecAlign (2019), BertAlign (2022/2023), SentAlign (2023) | Biểu diễn câu bằng `LASER`/`LaBSE` trong không gian đa ngôn ngữ + `FastDTW` / `FAISS` + DP | SOTA offline truyền thống **(S5)** |
| **G4: Generative LLM** | 2024–2026 | AlignAR (2026), LLM Alignment | Đánh chỉ số câu + Zero-shot Translation Mapping bằng LLM (`Gemini`/`GPT`) + Ladder Building | Vượt trội rõ rệt trên cổ văn Hard **(S5)** |

### 2.2 Phương pháp kinh điển: Gale–Church và BleuAlign

- **Gale–Church (1993) — Quy hoạch động dựa trên độ dài (*Length-based DP*):** Giả định câu dài ở ngôn ngữ nguồn tương ứng với câu dài ở ngôn ngữ đích (tỷ lệ độ dài tuân theo phân phối chuẩn) và dùng DP tìm đường đi có chi phí độ dài nhỏ nhất qua các mẫu `1–1`, `1–2`, `2–1`, `2–2` **(S6)**. Thuật toán cực nhanh, chạy CPU, không cần dữ liệu huấn luyện hay từ điển, nhưng sụp đổ khi bản dịch thêm chú giải, văn biền ngẫu đồng độ dài hoặc có nhiều đoạn thiếu bản dịch **(S6)**.
- **BleuAlign (Sennrich & Volk, 2010) — Neo bằng Dịch máy + DP (*MT-based Anchor + DP*):** Dịch văn bản nguồn sang ngôn ngữ đích bằng hệ thống MT, dùng điểm BLEU tìm các cặp câu neo có độ trùng khớp cao, khóa chúng làm điểm neo cứng rồi chạy DP (kèm độ dài) để điền khoảng trống giữa các neo **(S6)**. Nhờ tín hiệu từ vựng nên kháng nhiễu tốt hơn Gale–Church, nhưng phụ thuộc chặt vào bộ MT: trên tập Hard của AlignAR, $F_1$ tụt từ `0.942` (Easy) xuống `0.477` (Hard) **(S6, S10)**.

### 2.3 Embedding đa ngôn ngữ (1): VecAlign

**VecAlign (Thompson & Koehn, EMNLP 2019)** thay thế từ điển và MT trung gian bằng quy trình 3 bước trong không gian vector **(S7)**:

1. **Biểu diễn câu đa ngôn ngữ:** Mã hóa câu nguồn và câu đích (cùng các ứng viên gộp) bằng `LASER` hoặc `LaBSE` sang cùng không gian vector.
2. **Độ tương đồng chuẩn hóa:** Tính Cosine Similarity và chuẩn hóa theo vùng lân cận để giảm nhiễu từ các câu có ngữ nghĩa gần nhau.
3. **`FastDTW` đệ quy đa tầng:** Dóng hàng đơn điệu hỗ trợ gộp/tách câu với độ phức tạp thời gian và bộ nhớ tuyến tính $O(N + M)$, chạy mượt trên tài liệu hàng chục nghìn câu.

Trên tập Hard của AlignAR, VecAlign đạt $F_1 = 0.761$ — cao hơn cả BertAlign (`0.726`) **(S7, S10)**. Tuy vậy, với cổ văn Hán – Việt, VecAlign vẫn hạn chế do: (i) `LASER`/`LaBSE` yếu trên Văn ngôn cổ, (ii) vector trung bình bị loãng ngữ nghĩa khi gộp `n–1` lớn, và (iii) không suy luận được ngữ cảnh sâu của điển cố lịch sử hoặc câu dịch thoát ý mạnh **(S7)**.

### 2.4 Embedding đa ngôn ngữ (2): BertAlign và SentAlign

- **BertAlign (Liu & Zhu, DSH 2023):** Tối ưu cho cặp ngôn ngữ khác hệ (Trung – Anh) bằng quy trình 2 bước **(S8)**:
  - *Bước 1 (First-pass):* Mã hóa câu bằng `LaBSE` (`109` ngôn ngữ) và dùng `FAISS` tìm Top-$K$ láng giềng gần nhất để tạo đường chéo neo `1–1`, thu hẹp không gian tìm kiếm.
  - *Bước 2 (Second-pass):* Chạy DP `n–m` dọc hành lang neo để mở rộng ghép `1–n`, `n–1`, `n–m`. Tuy nhiên, giới hạn cửa sổ gộp mặc định (`max_align`) nhỏ khiến $F_1$ trên tập Hard của AlignAR giảm từ `0.984` xuống `0.726` **(S8, S10)**.
- **SentAlign (Steingrímsson et al., EMNLP 2023):** Cải thiện khả năng mở rộng trên văn bản cực dài bằng cách thay DP truyền thống bằng thuật toán tìm đường ngắn nhất trên đồ thị (**Dijkstra**) trên ma trận điểm `LaBSE` **(S8)**.

Nhìn chung, nhóm Embedding có chi phí API `$0` (chạy offline), tốc độ cao và rất tốt trên văn bản hiện đại, nhưng gặp "trần năng lực" trước cổ văn dịch thoáng ý **(S8)**.

## 3. Bài báo trọng tâm: AlignAR (OSACT7, 2026)

### 3.1 Quy trình dóng hàng sinh 3 bước và phát hiện ở Mục 4.1

**AlignAR** (Baorong Huang & Ali Asiri, tháng 5/2026) chuyển bài toán dóng hàng thành tác vụ **Translation Mapping** zero-shot độc lập ngôn ngữ gồm 3 bước **(S9)**:

1. **Bước 1 — Sentence Indexing:** Gắn chỉ số tuần tự `§0§`, `§1§`, `§2§`, ... vào đầu từng câu nguồn và từng câu đích (ví dụ: `§0§ Câu nguồn 0...`, `§0§ Câu đích 0...`).
2. **Bước 2 — LLM Translation Mapping:** Yêu cầu LLM (`Gemini` hoặc `GPT`) ghép bản dịch tương ứng và xuất JSON gồm **cả text gốc lẫn chỉ số `§k§`**, ví dụ:
   ```json
   {
     "Source": "§2§ ...",
     "Target": "§2§ ... §3§ ..."
   }
   ```
3. **Bước 3 — Ladder Building:** Bỏ qua phần text LLM sinh ra, **chỉ rút các chỉ số `§k§`** để dựng bảng ánh xạ chuẩn `100%` trên văn bản gốc (ví dụ: `[0]: [0]`, `[1]: [1]`, `[2]: [2, 3, 4, 5]`).

> [!important] Phát hiện kỹ thuật cốt lõi (AlignAR Mục 4.1)
> Nếu chỉ yêu cầu LLM xuất mỗi chỉ số câu thì chất lượng giảm mạnh. Bắt LLM chép lại text kèm chỉ số `§k§` ở Bước 2 (như một dạng suy luận/neo bám ngầm), rồi **vứt bỏ phần text đó và chỉ rút chỉ số ở Bước 3** vừa giữ được độ chính xác cao, vừa tránh hoàn toàn lỗi biến dạng chữ hay ảo giác ký tự **(S9)**.

### 3.2 Kết quả thực nghiệm của AlignAR: Easy vs. Hard

Slide 10 tổng hợp kết quả so sánh của AlignAR trên tập Easy và Hard **(S10)**:

| Phương pháp | Easy $F_1$ | Hard Precision ($P$) | Hard Recall ($R$) | Hard Strict $F_1$ |
| --- | --- | --- | --- | --- |
| BleuAlign | `0.942` | `0.494` | `0.462` | `0.477` |
| BertAlign | `0.984` | `0.696` | `0.757` | `0.726` |
| VecAlign | `0.974` | `0.743` | `0.780` | `0.761` |
| AlignAR (GPT) | `0.992` | `0.729` | `0.809` | `0.767` |
| **AlignAR (Gemini)** | **`0.993`** | **`0.831`** | **`0.831`** | **`0.855`** |

Ba kết luận rút ra từ thực nghiệm **(S10)**:

1. Trên tập Hard (cổ điển/văn học), BertAlign tụt `25.8` điểm $F_1$ (`0.984` $\rightarrow$ `0.726`).
2. AlignAR (`Gemini`) đạt `0.855` Strict $F_1$, vượt BertAlign `+12.9%` và vượt VecAlign `+9.4%`.
3. Việc lựa chọn LLM ảnh hưởng lớn: `Gemini` vượt `GPT` tới `+8.8` điểm $F_1$ trên tập Hard.

> [!note] Bổ sung (Supplementary) — Nhận xét về dòng Hard P / R / F1 của AlignAR (Gemini)
> Trong bảng ở **(S10)**, AlignAR (`Gemini`) ghi nhận Hard $P = 0.831$, Hard $R = 0.831$ và Hard $F_1 = 0.855$. Trên một tập dữ liệu đơn lẻ, trung bình điều hòa của $0.831$ và $0.831$ là $0.831$; trong các benchmark gồm nhiều tập con, sự chênh lệch này thường xuất phát từ cách tính trung bình theo tập con (*macro-average* hoặc báo cáo $F_1$ gộp khác cách lấy trung bình $P, R$) hoặc sai số làm tròn/báo cáo từ bài báo gốc. Khi đối chiếu thực nghiệm trên *Đại Việt Sử Ký Toàn Thư*, cần thống nhất dùng chung một định nghĩa micro-averaged toàn cục.

## 4. Hướng tiếp cận đề xuất và Kiến trúc 3 tầng cho *Đại Việt Sử Ký Toàn Thư*

### 4.1 Khoảng trống nghiên cứu của AlignAR và đối chiếu kinh nghiệm Giữa kỳ

Áp dụng AlignAR nguyên bản lên *Đại Việt Sử Ký Toàn Thư* bộc lộ 4 hạn chế **(S11)**:

1. **Giới hạn Context Window:** Bài báo mới kiểm thử các tệp ngắn (`90–200` câu), chưa giải quyết sách sử dài hàng trăm trang.
2. **Chi phí Output Token lớn:** Bắt LLM chép lại toàn bộ văn bản hai ngôn ngữ trong JSON tốn gấp `4–6` lần output token.
3. **Prompt Zero-shot đơn giản:** Chưa áp dụng cơ chế tự kiểm tra / hậu kiểm (`Self-Reflection`, `Reviewer Agent`), khiến Recall trên tập Hard dừng ở `0.831`.
4. **Chưa tận dụng đặc thù Hán–Việt:** Chưa khai thác kho từ đồng nguyên Hán–Việt và mốc niên hiệu/tên riêng để kiểm chứng neo.

So sánh AlignAR với cách làm Giữa kỳ của nhóm cho thấy sự tương đồng tới `~80%` (đều đánh chỉ số câu $\rightarrow$ gọi `Gemini` xuất JSON $\rightarrow$ chỉ dùng chỉ số để cắt từ văn bản gốc), cùng 3 khác biệt chính **(S11)**:

| Tiêu chí | AlignAR (2026) | Giữa kỳ (Baseline nhóm) |
| --- | --- | --- |
| **Output JSON** | Chép cả text + `§k§` (chính xác, tốn token) | Chỉ số `h_start` (tiết kiệm token) |
| **Xử lý `1–0`** | Cho phép bỏ sót câu không dịch | Ép phủ `100%` đơn điệu khép kín |
| **Sách dài** | Chưa xử lý (`Limitations`) | Chia phân cấp theo Bài / Mục |

### 4.2 Kiến trúc đề xuất 3 tầng

Để khắc phục các khoảng trống trên với *Đại Việt Sử Ký Toàn Thư*, nhóm đề xuất kiến trúc 3 tầng **(S12)**:

- **Tầng 1 — Phân đoạn theo Mốc sử liệu (*Chronological Chunking*):** Tách bộ sử theo Quyển / Triều đại / Niên hiệu / Năm thành các khối `80–150` câu. Cách làm này giải quyết triệt để giới hạn Context Window của AlignAR và chặn đứng hiện tượng trượt Domino xuyên chương **(S12)**.
- **Tầng 2 — Lõi Dóng hàng Sinh thích ứng (*Adaptive AlignAR Core*):** Tái lập chuẩn AlignAR 3 bước (`Indexing → Translation Mapping → Ladder Building`) cho Hán cổ – Việt, đồng thời đề xuất biến thể **`Short-Anchor`** — chỉ trích **`4–8` chữ đầu câu** kèm chỉ số `§k§` nhằm giữ độ chính xác như `Reproduce-text` nhưng tiết kiệm `60–70%` output token **(S12)**.
- **Tầng 3 — Hậu kiểm & Tự sửa lỗi (*Post-Verification & Self-Reflection*):** Kiểm tra tự động chỉ số bị bỏ sót (`omission`), trùng lặp hoặc đảo thứ tự bất thường; khoanh vùng nghi ngờ đưa qua vòng `Reviewer Agent / Self-Reflection` (đúng hướng Future Work của AlignAR và Bo et al., 2024) kết hợp đối chiếu từ đồng nguyên Hán–Việt **(S12, S15)**.

> [!note] Bổ sung (Supplementary) — Luồng xử lý của kiến trúc 3 tầng
> ```mermaid
> flowchart TD
>   A["Raw Chronicle: Dai Viet Su Ky Toan Thu (Hán cổ + Quốc ngữ)"] --> B["Tier 1: Chronological Chunking (80–150 sentences by Quyển / Reign / Year)"]
>   B --> C["Tier 2a: Sentence Indexing (§0§, §1§, ...)"]
>   C --> D["Tier 2b: LLM Translation Mapping (Short-Anchor: 4–8 leading chars + §k§)"]
>   D --> E["Tier 2c: Ladder Building (Extract §k§ indices only)"]
>   E --> F{"Tier 3: Deterministic Checks (Omission / Duplicate / Inversion)"}
>   F -- "Clean" --> G["Verified Parallel Sentence Pairs"]
>   F -- "Flagged span" --> H["Reviewer Agent / Self-Reflection + Sino-Vietnamese Cognate Anchors"]
>   H --> G
> ```

### 4.3 Thiết kế thực nghiệm, nghiên cứu cắt lớp và bộ chỉ số đánh giá

Slide 13 trình bày kế hoạch thực nghiệm trên *Đại Việt Sử Ký Toàn Thư* **(S13)**:

1. **Phân tách dữ liệu:** Chia tập dữ liệu chuẩn thành **Nhóm Easy** (sự kiện biên niên ngắn theo năm, nhiều `1–1`) và **Nhóm Hard** (chiếu chỉ, hịch, lời bàn sử thần với nhiều `n–m`, dịch thoát ý).
2. **So sánh Baselines vs. Đề xuất & Đa mô hình LLM:** Đối chiếu `BleuAlign`, `VecAlign`, `BertAlign`, `AlignAR` gốc với kiến trúc đề xuất; so sánh LLM đóng (`Gemini Flash`) và LLM mã nguồn mở giỏi Hán cổ (`Qwen`) về cả chất lượng lẫn chi phí.
3. **Nghiên cứu cắt lớp (*Ablation Study*):**
   - Cách xuất JSON: `Reproduce-text (AlignAR)` vs. `Index-only` vs. `Short-Anchor`.
   - Cơ chế hậu kiểm: `Single-pass Prompt` vs. vòng hậu kiểm `Self-Reflection`.

Chỉ số chính theo chuẩn AlignAR và Sennrich & Volk (2010) là **Strict P / R / F1 (Micro-Averaged)**: chỉ tính đúng ($\text{TP}$) **khi khớp chính xác `100%` cả tập chỉ số nguồn và đích**, bảo đảm dữ liệu đầu ra sạch tuyệt đối cho huấn luyện dịch máy **(S13)**.

> [!note] Bổ sung (Supplementary) — Công thức Strict P/R/F1 và chỉ số vận hành
> Gọi $\hat{\mathcal{A}}$ là tập các cặp dóng hàng dự đoán $(S, T)$ (các bộ chỉ số khác rỗng) và $\mathcal{A}^*$ là tập cặp chuẩn vàng:
>
> $$P_{\text{strict}} = \frac{|\hat{\mathcal{A}} \cap \mathcal{A}^*|}{|\hat{\mathcal{A}}|}, \qquad R_{\text{strict}} = \frac{|\hat{\mathcal{A}} \cap \mathcal{A}^*|}{|\mathcal{A}^*|}, \qquad F_{1,\text{strict}} = \frac{2 P_{\text{strict}} R_{\text{strict}}}{P_{\text{strict}} + R_{\text{strict}}}$$
>
> Bên cạnh Strict $P/R/F_1$, **(S13)** theo dõi 3 chỉ số vận hành bổ sung:
> - **Omission Rate:** tỷ lệ câu bị LLM bỏ sót không ánh xạ.
> - **Token Cost:** tổng số token tiêu thụ trên `100` câu.
> - **Latency:** thời gian xử lý trung bình (chạy Offline so với gọi API).

### 4.4 Lộ trình triển khai 5 tuần và phân công luồng công việc

Slide 14 phân chia kế hoạch 5 tuần thành 4 luồng công việc song song **(S14)**:

- **Tuần 1–2 (Chuẩn hóa dữ liệu):** Khảo sát *Đại Việt Sử Ký Toàn Thư*, tách câu, xây dựng bộ chia mốc niên hiệu và tập nhãn vàng Easy/Hard (Luồng 1: tiền xử lý & Tầng 1 Chunking).
- **Tuần 2–3 (Tái lập Baselines):** Cài đặt và đánh giá `BleuAlign`, `VecAlign`, `BertAlign` (Luồng 2) cùng `AlignAR` nguyên bản trên `Gemini`/`GPT` và thử nghiệm `Qwen` mở (Luồng 3).
- **Tuần 4 (Cải tiến & Ablation):** Triển khai `Short-Anchor`, vòng hậu kiểm `Self-Reflection` và so sánh đa LLM (Luồng 3 & 4).
- **Tuần 5 (Phân tích & Báo cáo):** Đánh giá Strict $F_1$, phân tích lỗi (*Error Analysis*) trên các ca khó sử liệu, hoàn thiện mã nguồn và báo cáo cuối kỳ (Luồng 4).

## 5. Bổ sung (Supplementary) — Mô phỏng DP Alignment, Hậu kiểm Ladder AlignAR và Strict F1

> [!note] Bổ sung (Supplementary) — Mô phỏng Python chạy được (chỉ dùng thư viện chuẩn)
> Đoạn mã dưới đây mô phỏng 3 khái niệm cốt lõi trên một chuỗi Hán cổ – Quốc ngữ giả lập có đoạn gộp `4–1` (tương tự **(S4)**) và một đoạn bỏ qua `1–0`:
> 1. **DP thuần độ dài (`1–1`..`2–2`)** mô phỏng Gale–Church — thất bại vì không biểu diễn được mẫu `4–1`.
> 2. **DP có điểm neo + mẫu `4–1`** mô phỏng dóng hàng có neo từ vựng/đồng nguyên — khôi phục đúng toàn bộ cặp chuẩn.
> 3. **Dựng bảng Ladder của AlignAR (Bước 3) & Hậu kiểm Tầng 3**, rút chỉ số `§k§` từ JSON, phát hiện bỏ sót/trùng lặp/đảo thứ tự và tính Strict P/R/F1 cùng Omission Rate.
>
> ```python
> """Simulation of DP sentence alignment, AlignAR ladder parsing, and Strict P/R/F1."""
> import math
> import re
> 
> 
> def length_cost(src_len: int, tgt_len: int, mean_ratio: float = 4.2, std_ratio: float = 2.0) -> float:
>     """Quadratic penalty comparing observed target/source length ratio against expected ratio."""
>     if src_len == 0 or tgt_len == 0:
>         return 2.5  # insertion/deletion cost for 1-0 or 0-1
>     expected = src_len * mean_ratio
>     diff = (tgt_len - expected) / max(std_ratio * math.sqrt(src_len), 1.0)
>     return 0.5 * diff * diff
> 
> 
> def dp_align(
>     src_lens: list[int],
>     tgt_lens: list[int],
>     anchors: set[tuple[int, int]] | None = None,
>     patterns: tuple[tuple[int, int], ...] = ((1, 1), (1, 2), (2, 1), (2, 2), (3, 1), (4, 1), (1, 0), (0, 1)),
> ) -> list[tuple[tuple[int, ...], tuple[int, ...]]]:
>     """Monotonic DP sentence aligner minimizing cumulative length + pattern + anchor cost."""
>     n, m = len(src_lens), len(tgt_lens)
>     inf = float("inf")
>     dp = [[inf] * (m + 1) for _ in range(n + 1)]
>     back: list[list[tuple[int, int] | None]] = [[None] * (m + 1) for _ in range(n + 1)]
>     dp[0][0] = 0.0
>     anchors = anchors or set()
> 
>     prior = {(1, 1): 0.0, (1, 2): 0.5, (2, 1): 0.5, (2, 2): 1.0, (3, 1): 1.0, (4, 1): 1.2, (1, 0): 2.0, (0, 1): 2.0}
> 
>     for i in range(n + 1):
>         for j in range(m + 1):
>             if dp[i][j] == inf:
>                 continue
>             for di, dj in patterns:
>                 ni, nj = i + di, j + dj
>                 if ni > n or nj > m:
>                     continue
>                 s_sum = sum(src_lens[i:ni])
>                 t_sum = sum(tgt_lens[j:nj])
>                 cost = length_cost(s_sum, t_sum) + prior.get((di, dj), 2.0)
>                 if di > 0 and dj > 0 and any((si, tj) in anchors for si in range(i, ni) for tj in range(j, nj)):
>                     cost -= 3.5  # strong anchor reward (e.g., reign title or Sino-Vietnamese cognate)
>                 if dp[i][j] + cost < dp[ni][nj]:
>                     dp[ni][nj] = dp[i][j] + cost
>                     back[ni][nj] = (di, dj)
> 
>     path: list[tuple[tuple[int, ...], tuple[int, ...]]] = []
>     i, j = n, m
>     while i > 0 or j > 0:
>         step = back[i][j]
>         assert step is not None
>         di, dj = step
>         path.append((tuple(range(i - di, i)), tuple(range(j - dj, j))))
>         i -= di
>         j -= dj
>     path.reverse()
>     return path
> 
> 
> def strict_prf1(
>     preds: list[tuple[tuple[int, ...], tuple[int, ...]]],
>     golds: list[tuple[tuple[int, ...], tuple[int, ...]]],
> ) -> tuple[float, float, float]:
>     """Micro-averaged Strict Precision, Recall, and F1 (exact source & target index tuple match)."""
>     pred_set = {p for p in preds if p[0] and p[1]}
>     gold_set = {g for g in golds if g[0] and g[1]}
>     tp = len(pred_set & gold_set)
>     p = tp / len(pred_set) if pred_set else 0.0
>     r = tp / len(gold_set) if gold_set else 0.0
>     f1 = (2 * p * r / (p + r)) if (p + r) > 0 else 0.0
>     return p, r, f1
> 
> 
> def extract_ladder_and_verify(
>     llm_json_items: list[dict[str, str]],
>     total_src: int,
>     total_tgt: int,
> ) -> dict[str, object]:
>     """AlignAR Step 3 (Ladder Building) + Tier-3 Post-Verification (omissions, duplicates, inversions)."""
>     tag_re = re.compile(r"§(\d+)§")
>     ladder = []
>     seen_src: list[int] = []
>     seen_tgt: list[int] = []
>     for item in llm_json_items:
>         s_ids = tuple(int(x) for x in tag_re.findall(item["Source"]))
>         t_ids = tuple(int(x) for x in tag_re.findall(item["Target"]))
>         ladder.append((s_ids, t_ids))
>         seen_src.extend(s_ids)
>         seen_tgt.extend(t_ids)
> 
>     missing_src = sorted(set(range(total_src)) - set(seen_src))
>     missing_tgt = sorted(set(range(total_tgt)) - set(seen_tgt))
>     dup_src = sorted({x for x in seen_src if seen_src.count(x) > 1})
>     inversions = sum(1 for a, b in zip(seen_src, seen_src[1:]) if b < a)
>     omission_rate = len(missing_src) / total_src if total_src else 0.0
>     return {
>         "ladder": ladder,
>         "missing_src": missing_src,
>         "missing_tgt": missing_tgt,
>         "dup_src": dup_src,
>         "inversions": inversions,
>         "omission_rate": omission_rate,
>     }
> 
> 
> # Toy Classical Chinese (char lengths) -> Vietnamese (char lengths, ~4.2x expansion + gloss):
> # 0: 1-1 intro, 1..4: 4-1 merged classical passage, 5: 1-0 untranslated note, 6: 1-1 closing
> src_lens = [8, 6, 9, 6, 9, 10, 7]
> tgt_lens = [34, 140, 30]  # 30 Han chars -> 140 Vietnamese chars (4-1 merge + brief gloss)
> gold_alignment = [((0,), (0,)), ((1, 2, 3, 4), (1,)), ((5,), ()), ((6,), (2,))]
> 
> gc_pred = dp_align(src_lens, tgt_lens, patterns=((1, 1), (1, 2), (2, 1), (2, 2), (1, 0), (0, 1)))
> anchor_pred = dp_align(src_lens, tgt_lens, anchors={(0, 0), (1, 1), (6, 2)})
> 
> gc_p, gc_r, gc_f1 = strict_prf1(gc_pred, gold_alignment)
> an_p, an_r, an_f1 = strict_prf1(anchor_pred, gold_alignment)
> print(f"Length-only DP (1-1..2-2): pred={gc_pred} P={gc_p:.3f} R={gc_r:.3f} F1={gc_f1:.3f}")
> print(f"Anchor + 4-1 DP:           pred={anchor_pred} P={an_p:.3f} R={an_r:.3f} F1={an_f1:.3f}")
> 
> sim_json = [
>     {"Source": "§0§ Reign year entry...", "Target": "§0§ Nien hieu..."},
>     {"Source": "§1§ ... §2§ ... §3§ ... §4§ ...", "Target": "§1§ Tam nay lam Phat..."},
>     {"Source": "§6§ Final clause...", "Target": "§2§ Cau ket..."},
> ]
> report = extract_ladder_and_verify(sim_json, total_src=7, total_tgt=3)
> llm_p, llm_r, llm_f1 = strict_prf1(report["ladder"], gold_alignment)  # type: ignore[arg-type]
> print(f"AlignAR Ladder: {report['ladder']}")
> print(f"Verification: missing_src={report['missing_src']} dup_src={report['dup_src']} inversions={report['inversions']} omission_rate={report['omission_rate']:.3f}")
> print(f"AlignAR Strict: P={llm_p:.3f} R={llm_r:.3f} F1={llm_f1:.3f}")
> # Length-only DP (1-1..2-2): pred=[((0,), (0,)), ((), (1,)), ((1,), ()), ((2,), ()), ((3,), ()), ((4,), ()), ((5,), ()), ((6,), (2,))] P=1.000 R=0.667 F1=0.800
> # Anchor + 4-1 DP:           pred=[((0,), (0,)), ((1, 2, 3, 4), (1,)), ((5,), ()), ((6,), (2,))] P=1.000 R=1.000 F1=1.000
> # AlignAR Ladder: [((0,), (0,)), ((1, 2, 3, 4), (1,)), ((6,), (2,))]
> # Verification: missing_src=[5] dup_src=[] inversions=0 omission_rate=0.143
> # AlignAR Strict: P=1.000 R=1.000 F1=1.000
> ```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Điểm $F_1$ cao trên tập Easy không phản ánh năng lực trên Hán cổ:** Vì `75%–87%` cặp câu ở ngữ liệu hiện đại/luật pháp là `1–1`, hầu hết mô hình đều vượt `0.94` $F_1$ (**Ceiling Effect**). Khi chuyển sang tập Hard cổ điển (`28%–45%` `1–1`), BleuAlign tụt xuống `0.477` và BertAlign tụt xuống `0.726` **(S4, S10)**.
- **AlignAR KHÔNG giữ lại phần văn bản do LLM sinh ra:** Dù Bước 2 buộc LLM chép lại text nguồn và đích trong JSON, Bước 3 **bỏ qua toàn bộ phần text sinh ra** và chỉ trích xuất chỉ số `§k§` để cắt đúng văn bản gốc. Việc chép lại văn bản chỉ đóng vai trò neo suy luận ngầm (Mục 4.1) **(S9)**.
- **`VecAlign` so với `BertAlign` trên tập Hard:** Dù BertAlign dùng `LaBSE` + `FAISS` + DP 2 bước và nhỉnh hơn VecAlign trên tập Easy (`0.984` vs. `0.974`), VecAlign lại vượt BertAlign trên tập Hard (`0.761` vs. `0.726`) do giới hạn cửa sổ gộp `max_align` mặc định của BertAlign nhỏ **(S7–S8, S10)**.
- **Ép phủ `100%` đơn điệu khép kín so với cho phép `1–0`:** Ép phủ `100%` (như cách Giữa kỳ) tránh bỏ sót câu nhưng dễ ghép sai khi dịch giả thật sự lược bỏ chú thích; cho phép `1–0` (như AlignAR) bảo vệ Precision nhưng cần hậu kiểm Tầng 3 để không bỏ sót nhầm **(S11–S13)**.

## Tóm tắt

- Dóng hàng câu phân hoạch cặp sách song ngữ $X, Y$ thành các mẫu đơn điệu `1–1`, `1–n`, `n–1`, `n–m`, `1–0`, `0–1`, đóng vai trò "nhà máy tạo dữ liệu huấn luyện" cho dịch máy cổ văn (`SN06–09`), phiên âm Hán–Nôm (`SN10–12`) và dóng hàng từ **(S2)**.
- Ngữ liệu sử liệu Hán cổ – Quốc ngữ làm suy yếu các mô hình thống kê và embedding do tỷ lệ gộp `4.2 : 1`, chú giải trong ngoặc, khoảng cách Văn ngôn – Bạch thoại, hiệu ứng trượt Domino và độ dài hàng trăm quyển **(S3–S4)**.
- AlignAR (2026) chuyển dịch mô hình từ Embedding + DP (`VecAlign` `0.761`, `BertAlign` `0.726`) sang Zero-shot LLM `Translation Mapping` (`Gemini` đạt `0.855` Strict $F_1$ trên tập Hard) bằng cách đánh chỉ số `§k§`, bắt xuất JSON kèm text + chỉ số, rồi rút riêng chỉ số ở Bước 3 **(S9–S10)**.
- Để mở rộng lên *Đại Việt Sử Ký Toàn Thư*, Chinese–Vietnamese Alignment đề xuất kiến trúc 3 tầng: **Tầng 1 Phân đoạn theo Mốc sử liệu** (`80–150` câu theo Quyển/Niên hiệu/Năm), **Tầng 2 `Short-Anchor` AlignAR** (`4–8` chữ đầu + `§k§`, tiết kiệm `60–70%` output token) và **Tầng 3 Hậu kiểm & `Self-Reflection`** kết hợp từ đồng nguyên Hán–Việt **(S12–S13)**.

## Câu hỏi ôn tập và vấn đáp dự kiến

1. Vì sao *Đại Việt Sử Ký Toàn Thư* làm sụp đổ các phương pháp quy hoạch động dựa trên độ dài (`Gale–Church`) ngay cả khi đã hiệu chỉnh tỷ lệ độ dài trung bình?
2. Giải thích **hiệu ứng bão hòa (Ceiling Effect)** trên tập Easy ($F_1 > 0.94$) so với tập Hard (`28%–45%` `1–1`). Tại sao chỉ đánh giá trên tập Easy lại nguy hiểm trước khi huấn luyện dịch máy?
3. Nguyên nhân gây ra **hiệu ứng trượt Domino (Domino Shift)** là gì, và BleuAlign, BertAlign cùng Tầng 1 Phân đoạn theo Mốc sử liệu chặn đứng hiệu ứng này bằng những cơ chế nào khác nhau?
4. Tại sao các bộ dóng hàng dùng nhúng đa ngôn ngữ `LASER`/`LaBSE` (`VecAlign`, `BertAlign`) bị suy giảm trên cặp Hán cổ – Quốc ngữ dù là SOTA offline `$0` trên văn bản hiện đại?
5. Vì sao `VecAlign` (`0.761`) đạt $F_1$ cao hơn `BertAlign` (`0.726`) trên tập Hard của AlignAR, mặc dù trên tập Easy thì `BertAlign` cao hơn (`0.984` vs. `0.974`)?
6. Giải thích phát hiện tại **Mục 4.1 của AlignAR**: tại sao buộc LLM chép lại text kèm chỉ số `§k§` tăng độ chính xác, và tại sao Bước 3 lại vứt bỏ toàn bộ text vừa sinh ra?
7. So sánh `Reproduce-text` (AlignAR), `Index-only` (`h_start` ở Giữa kỳ) và biến thể đề xuất **`Short-Anchor`** (`4–8` chữ đầu câu + `§k§`). Nghiên cứu cắt lớp (Ablation Study) kiểm định giả thuyết nào?
8. So sánh chính sách ép phủ `100%` đơn điệu khép kín (Giữa kỳ) với chính sách cho phép bỏ sót `1–0` (AlignAR) về sự đánh đổi giữa Precision, Recall và độ sạch dữ liệu huấn luyện MT.
9. Tại sao Chinese–Vietnamese Alignment chọn **Strict P/R/F1 (Micro-Averaged, Sennrich & Volk, 2010)** thay vì chấm điểm khớp một phần (*soft/partial overlap*), và 3 chỉ số vận hành bổ sung (`Omission Rate`, `Token Cost`, `Latency`) đo lường những khía cạnh nào?
10. **Tầng 3 (Hậu kiểm & `Self-Reflection`)** kết hợp kiểm tra tất định với vòng phản hồi LLM và từ đồng nguyên Hán–Việt như thế nào để đẩy Hard Recall vượt ngưỡng `0.831`?

> [!question]- Đáp án ngắn
> 1. **Lý do DP theo độ dài sụp đổ:** Văn ngôn ngắt mệnh đề cực ngắn (`4–8` chữ) bằng `'。'`, trong khi tiếng Việt dịch gộp `4–10` mệnh đề vào một câu (tỷ lệ `4.2 : 1`) kèm giải nghĩa điển cố, niên hiệu, địa danh trong ngoặc đơn **(S3–S4)**. Gale–Church chuẩn chỉ xét `1–1`, `1–2`, `2–1`, `2–2` với phân phối chuẩn tỷ lệ độ dài **(S6)**, nên mẫu `4–1` và phần chú giải phá vỡ cả tập mẫu lẫn giả định độ dài; ngoài ra, văn biền ngẫu đồng độ dài cũng dễ gây nhầm lẫn.
> 2. **Ceiling Effect và tập Hard:** Trên tập hiện đại/luật pháp, `75%–87%` cặp là `1–1` với thuật ngữ ổn định, nên hầu hết mô hình đều vượt `0.94` $F_1$ **(S4, S10)**, che lấp điểm yếu cấu trúc. Trên tập Hard cổ điển (`28%–45%` `1–1`), năng lực phân tách rất rõ (`0.477` vs. `0.726` vs. `0.855`), giúp xác định mô hình nào đủ khả năng tạo dữ liệu `n–1`/`n–m` sạch cho dịch máy cổ văn (`SN06–09`) **(S2, S4, S10)**.
> 3. **Cơ chế chặn Domino Shift:** Chỉ một lỗi ranh giới sớm hoặc đoạn `1–0`/`0–1` không xử lý sẽ kéo lệch dây chuyền toàn bộ phần sau **(S3)**. *BleuAlign* dùng các cặp có BLEU cao từ MT làm neo cứng để đặt lại ranh giới giữa các khoảng trống **(S6)**; *BertAlign* dùng `FAISS` Top-$K$ trên `LaBSE` dựng hành lang neo `1–1` **(S8)**; *Tầng 1 Phân đoạn theo Mốc sử liệu* tách *Đại Việt Sử Ký Toàn Thư* theo Quyển/Triều đại/Niên hiệu/Năm thành khối `80–150` câu để lỗi cục bộ không bao giờ lan xuyên chương **(S12)**.
> 4. **Hạn chế của Embedding trên Hán cổ:** Thứ nhất, `LASER`/`LaBSE` học chủ yếu từ tiếng Trung hiện đại (*Bạch thoại*) nên biểu diễn Hán cổ yếu **(S3, S7)**. Thứ hai, khi gộp `n–1` lớn, trung bình vector làm loãng ngữ nghĩa từng mệnh đề **(S7)**. Thứ ba, vector nhúng không suy luận được ngữ cảnh điển cố lịch sử hay câu dịch thoát ý mạnh **(S7–S8)**.
> 5. **VecAlign vs. BertAlign trên tập Hard:** Ở bước 2, BertAlign giới hạn cửa sổ gộp `max_align` mặc định khá nhỏ quanh hành lang `1–1` của `LaBSE` **(S8)**, không bao phủ hết các cụm gộp `n–1` / `n–m` lớn. VecAlign dùng `FastDTW` đệ quy đa tầng trên độ tương đồng chuẩn hóa theo lân cận với độ phức tạp $O(N+M)$, xử lý gộp câu linh hoạt hơn nên đạt `0.761` so với `0.726` **(S7, S10)**.
> 6. **Phát hiện Mục 4.1 của AlignAR:** Chỉ sinh số thứ tự khiến LLM thiếu điểm neo ở mức token để kiểm chứng tương đương nghĩa khi giải mã. Việc ép LLM chép lại cả text nguồn và đích kèm `§k§` hoạt động như bước suy luận ngầm (*grounding*), giúp giữ độ chính xác cao **(S9)**. Sau đó, Bước 3 vứt bỏ phần text sinh ra và chỉ lấy `§k§` để cắt trực tiếp văn bản gốc, loại bỏ hoàn toàn rủi ro sai chính tả, dị tự hay biến dạng chữ **(S9)**.
> 7. **Reproduce-text vs. Index-only vs. Short-Anchor:** `Reproduce-text` chính xác nhưng tốn gấp `4–6` lần output token **(S11)**; `Index-only` (`h_start`) tiết kiệm token nhưng tụt chất lượng theo Mục 4.1 **(S9, S11)**; **`Short-Anchor`** chỉ xuất `4–8` chữ đầu mỗi câu kèm `§k§`, kiểm định giả thuyết rằng tiền tố ngắn đủ để neo quá trình sinh tự hồi quy của LLM trong khi giảm `60–70%` output token **(S12–S13)**.
> 8. **Phủ kín `100%` vs. cho phép `1–0`:** Ép phủ `100%` tăng độ phủ nhưng buộc mô hình ghép bừa các câu nguồn bị lược dịch hoặc chú thích lạc vào cặp câu lân cận, làm bẩn dữ liệu huấn luyện MT. Cho phép `1–0` bảo vệ Strict Precision, đổi lại có nguy cơ LLM bỏ sót quá mức (`Omission Rate`). Hậu kiểm Tầng 3 giải quyết mâu thuẫn này bằng cách rà soát các chỉ số bị bỏ sót và khôi phục lại qua `Self-Reflection` **(S11–S13)**.
> 9. **Strict P/R/F1 và chỉ số vận hành:** Các bài toán hạ nguồn (`SN06–09`, `SN10–12`) cần ranh giới câu sạch tuyệt đối; ghép thiếu dù chỉ 1 mệnh đề trong cụm `4–1` cũng tạo ra mẫu huấn luyện bị cụt nghĩa **(S2, S13)**. Do đó Strict P/R/F1 chỉ tính `TP` khi khớp `100%` cả tập chỉ số nguồn và đích **(S13)**. Ba chỉ số vận hành bổ sung đo lường tính khả thi: `Omission Rate` theo dõi tỷ lệ câu rơi rụng, `Token Cost` / `100` câu đo chi phí so với embedding `$0`, và `Latency` so sánh mô hình mở chạy offline (`Qwen`) với API đám mây (`Gemini Flash`) **(S8, S13)**.
> 10. **Hậu kiểm Tầng 3 & `Self-Reflection`:** Trước hết, bộ kiểm tra tất định phát hiện ngay các chỉ số thiếu (`omission`), trùng lặp hoặc đảo thứ tự từ bảng Ladder của Bước 3 **(S12)**. Chỉ những vùng nghi ngờ mới được gửi vào vòng `Reviewer Agent / Self-Reflection` **(S12, S15)** kết hợp đối chiếu từ đồng nguyên Hán–Việt và mốc niên hiệu **(S11–S12)**, qua đó tăng Recall vượt mốc `0.831` mà không tốn token hậu kiểm cho các đoạn đã sạch.

## Tài liệu tham khảo

1. Huang, B., & Asiri, A. (2026). *AlignAR: Generative Sentence Alignment for Arabic–English Parallel Corpora of Legal and Literary Texts*. OSACT7 (ELRA), pp. 59–65 **(S15)**.
2. Liu, L., & Zhu, M. (2023). *Bertalign: Improved word embedding-based sentence alignment for Chinese–English parallel corpora of literary texts*. Digital Scholarship in the Humanities, 38(2), 621–634 **(S15)**.
3. Thompson, B., & Koehn, P. (2019). *Vecalign: Improved sentence alignment in linear time and space*. EMNLP-IJCNLP 2019, pp. 1342–1348 **(S15)**.
4. Sennrich, R., & Volk, M. (2010). *MT-based sentence alignment for OCR-generated parallel texts (BleuAlign)*. AMTA 2010 **(S15)**.
5. Steingrímsson, S., Loftsson, H., & Way, A. (2023). *SentAlign: Accurate and Scalable Sentence Alignment*. EMNLP 2023 System Demonstrations **(S15)**.
6. Gale, W. A., & Church, K. W. (1993). *A program for aligning sentences in bilingual corpora*. Computational Linguistics, 19(1), 75–102 **(S15)**.
7. Bo, X., et al. (2024). *Reflective multi-agent collaboration based on large language models*. NeurIPS 2024 **(S15)**.
8. Slide thuyết trình seminar: `Chinese-Vietnamese Sentence Alignment (Seminar - Final) (local teaching source)` (slide 1–15, tài liệu môn học riêng tư, không xuất bản).

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
