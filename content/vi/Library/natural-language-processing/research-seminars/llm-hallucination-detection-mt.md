---
title: Seminar Giảm thiểu ảo giác trong dịch máy LLM — Phát hiện, giải mã và huấn luyện
note_id: natural-language-processing-research-seminars-llm-hallucination-detection-mt
lang: vi
type: article
order: 207
sources:
  - "Mitigating Hallucinations in LLM Translation (local teaching source) (slides 1–19)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "336a860cb20e"
tags:
  - natural-language-processing
  - seminar
  - nlp
  - machine-translation
  - hallucination
  - llm
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bài trình bày seminar `Mitigating Hallucinations in LLM Translation` (tài liệu giảng dạy nội bộ, 19 slide), tổng hợp ba bài báo nòng cốt — Benkirane et al. (EMNLP 2024 Findings), Sennrich et al. (EACL 2024) và Tang et al. (NAACL 2025) — cùng đề xuất sửa lỗi chọn lọc lúc suy luận cho dịch **Trung → Việt** (`Zh -> Vi`) trên **VLSP 2022** **(S1–S19)**. **(S12)** nghĩa là "slide 12". Các slide có sơ đồ/biểu đồ (S6–S14, S16–S18) đã được kết xuất thành ảnh và kiểm tra trực tiếp. Tên sinh viên và mã môn học đã được lược bỏ.
> **Nội dung gốc và phần bổ sung.** Văn bản thường trình bày rõ ràng, từng bước theo đúng slide kèm dẫn chiếu số slide. Các khối **Bổ sung (Supplementary)** giải thích trực giác và chạy thử bằng Python để kiểm chứng số liệu. **Lưu ý đề xuất:** Các slide 16–18 trình bày kế hoạch thí nghiệm và giả thuyết dự kiến, chưa phải kết quả đã chạy xong.
> **Trạng thái duyệt.** Được biên soạn từ slide seminar và chưa được chủ sở hữu duyệt lại.

## Tổng quan

Khi một Mô hình Ngôn ngữ Lớn (LLM) dịch văn bản, câu chữ đầu ra gần như lúc nào cũng mượt mà — ngay cả khi nó tự bịa ra một sự kiện hoàn toàn không có thật hoặc bị kẹt lặp đi lặp lại một từ vô nghĩa. Chính sự trôi chảy đó che mắt người đọc và biến **ảo giác trong dịch máy (MT hallucinations)** thành lỗi rất khó phát hiện **(S1–S2)**.

Bài seminar này đi qua **ba khâu có thể can thiệp để giảm ảo giác**, từ kiểm tra câu dịch sau khi tạo xong, đến điều chỉnh lúc đang chọn từng từ, rồi tới huấn luyện lại mô hình — trước khi đề xuất một quy trình sửa lỗi chọn lọc cho cặp **Trung → Việt (`Zh -> Vi`)** trên bộ **VLSP 2022** **(S1, S4, S15–S18)**:

1. **Phát hiện sau khi dịch** (gắn cờ bản dịch nghi ngờ mà không cần có sẵn đáp án chuẩn của người).
2. **Can thiệp lúc giải mã** (nắn xác suất từng token lúc sinh câu để chữ sinh ra bám sát câu nguồn và đúng ngôn ngữ đích).
3. **Can thiệp lúc huấn luyện** (thu thập và sửa lỗi ngoại tuyến trước để tạo dữ liệu ưu tiên, giúp khi chạy thật không tốn thêm độ trễ).

**Mục tiêu học tập.** Sau khi đọc ghi chú này, bạn cần nắm được:

- Phân biệt rạch ròi **ảo giác (hallucination)**, **lược bỏ (omission)** và **diễn đạt lại hợp lệ (paraphrase)**, đồng thời phân loại ảo giác theo bốn trục: mức độ, sự tách rời, vòng lặp dao động và sai ngôn ngữ/lọt chữ nguồn **(S2–S3)**.
- Giải thích vì sao bộ **HalOmi** gộp nhãn về nhị phân và dùng **Matthews Correlation Coefficient (MCC)** thay cho accuracy thô, cũng như lý do các bộ phát hiện suy sụp trên ngôn ngữ ít tài nguyên **(S5–S7)**.
- Hiểu trực giác và công thức của **Giải mã tương phản nguồn và ngôn ngữ (Source- and Language-Contrastive Decoding)** cùng sự đánh đổi về tốc độ và chất lượng trên cặp ngôn ngữ giàu tài nguyên **(S8–S10)**.
- Lần theo quy trình ngoại tuyến **khai thác → chấm QE phát hiện → sửa `epsilon + LaBSE` → tối ưu `Scaled CPO`** (`L'_P + L_NLL`) và hiểu vì sao phải trộn thêm dữ liệu `ALMA` tổng quát **(S11–S14)**.
- Đánh giá thiết kế **cổng chọn lọc + sửa 1 lượt** trên `VLSP 2022` theo ba tiêu chí: giảm ảo giác, giữ chất lượng dịch và chi phí tính toán **(S15–S18)**.

## 1. Định nghĩa bài toán và phân loại lỗi

Người mới học rất dễ đánh đồng mọi câu dịch sai là ảo giác. Để tránh nhầm lẫn, slide dùng ngay câu tiếng Trung **会议推迟到周五。** (*"Cuộc họp bị hoãn đến thứ Sáu."*) để tách rạch ròi bốn trường hợp **(S2)**:

| Loại đầu ra | Ví dụ | Bản chất sự khác biệt | Slide |
| --- | --- | --- | --- |
| **Ảo giác (Hallucination)** | *Cuộc họp hoãn đến thứ Sáu **vì mưa lớn**.* | Tự **bịa thêm** chi tiết *"vì mưa lớn"* — câu tiếng Việt rất tự nhiên nhưng câu nguồn không hề nhắc tới mưa. | S2 |
| **Lược bỏ (Omission)** | *Cuộc họp đã được hoãn.* | Làm **rơi mất** chữ *"thứ Sáu"*. Đây là thiếu thông tin, chứ không phải bịa đặt. | S2 |
| **Diễn đạt lại (Paraphrase)** | *Cuộc họp được dời sang thứ Sáu.* | Đổi cách nói (*dời sang*) nhưng giữ nguyên ý gốc. Đây là bản dịch đúng. | S2 |
| **Vòng lặp LLM thực tế** | Nguồn: *"The answer keys will be available on the application portal by February 21, 2024."* (`NewsCrawl En -> Zh`) | Mô hình `ALMA-7B-R` bị kẹt lặp `答案答案答案答案…` (*đáp án, đáp án…*). Sau khi giảm thiểu, câu dịch đúng thành: `答题卡答案将于2024年2月21日…`. | S2 |

Tóm lại: **lược bỏ** là làm mất ý gốc, **diễn đạt lại** là giữ đúng ý bằng từ khác, còn **ảo giác** là chèn thêm **nội dung không có căn cứ hoặc vòng lặp vô nghĩa** vào một câu nghe có vẻ trôi chảy **(S2)**.

Vì mỗi kỹ thuật chỉ trị được một vài kiểu lỗi, bài seminar chia ảo giác MT theo **bốn chiều** **(S3)**:

1. **Mức độ nghiêm trọng (bịa ít hay bịa cả câu)** — Dale et al. (2023) chia thành bốn mức: `No` (không có), `Word-level` (bịa 1–2 từ), `Partial` ($\ge 3$ từ) và `Full` (bịa nguyên cả câu) **(S3)**.
2. **Sự tách rời (mô hình phớt lờ cái gì?)** — Zhang et al. (2026) phân biệt **tách rời khỏi nguồn** (bịa sự kiện không có trong câu gốc) với **tách rời khỏi chỉ dẫn** (quên yêu cầu của prompt hoặc quy tắc ngôn ngữ đích) **(S3)**.
3. **Vòng lặp dao động (bị kẹt lặp từ)** — Raunak et al. (2021) đo các cụm $n$-gram lặp lại (**TNG**) khi bản dịch lặp cụm từ nhiều bất thường so với câu nguồn **(S3)**.
4. **Sai ngôn ngữ / Lộ chữ nguồn** — Sennrich et al. (2024) theo dõi trường hợp bản dịch đứng yên ở ngôn ngữ nguồn/tiếng Anh hoặc làm sót chữ gốc chưa dịch **(S3)**.

### Bản đồ các điểm can thiệp

Trên đường đi từ câu nguồn đến câu dịch hoàn chỉnh, ta có thể can thiệp trước khi dịch (lọc dữ liệu, chỉnh prompt/RAG), sau khi dịch (phát hiện lỗi hoặc chọn bản tốt nhất qua MBR), *ngay lúc* đang sinh từng từ, hoặc lúc huấn luyện mô hình **(S4)**. Nhóm đi sâu vào ba điểm chính:

| Khâu can thiệp | Ý tưởng chính nói ngắn gọn | Bài báo đại diện | Slide |
| --- | --- | --- | --- |
| **1. Phát hiện (Post-MT)** | Kiểm tra cặp `(nguồn, bản dịch)` sau khi dịch xong mà không cần bản mẫu chuẩn | Benkirane et al. (EMNLP 2024 Findings) | S4 |
| **2. Lúc giải mã (Decoding-time)** | Chỉnh điểm xác suất ngay lúc sinh từng token để ép từ bám câu nguồn và đúng ngôn ngữ | Sennrich et al. (EACL 2024) | S4 |
| **3. Lúc huấn luyện (Training-time)** | Gom lỗi hiếm và tạo bản sửa ngoại tuyến, rồi dạy lại mô hình qua `Scaled CPO` | Tang et al. (NAACL 2025) | S4 |

## 2. Phát hiện không cần bản tham chiếu hậu dịch (Benkirane et al., 2024)

Muốn chỉ sửa những câu có vấn đề mà không chạm vào câu tốt, trước tiên phải phát hiện được câu nào có ảo giác — mà ngoài thực tế ta **không có sẵn bản dịch chuẩn của người** (tức phải phát hiện *reference-free*, chỉ nhìn vào câu nguồn $X$ và bản dịch máy $Y$) **(S4–S6)**.

### 2.1 Thiết lập trên HalOmi và độ đo đánh giá

Để kiểm tra các bộ phát hiện trên lỗi thật của mô hình, Benkirane et al. lấy bộ **HalOmi** của Dale et al. (2023) (18 hướng dịch, 2.865 cặp) và lọc bỏ các lỗi giả tạo do người chèn thêm, chỉ giữ **bản dịch tự nhiên**: tập phát triển (dev) **Đức ↔ Anh (`DE <-> EN`)** gồm 301 cặp và **16 hướng kiểm thử** gồm 2.558 cặp (chia đều thành 8 cặp **giàu tài nguyên — HRL** như Anh–Đức và 8 cặp **ít tài nguyên — LRL**) **(S5)**.

Có hai quyết định thiết kế rất quan trọng ở đây **(S5)**:

- **Vì sao gộp thành bài toán nhị phân (`0` và `1`)?** Khi chia theo từng mức độ (`Word-level`, `Partial`, `Full`), số lượng mẫu ở mỗi lớp quá ít để thống kê ổn định, nên nhóm tác giả gộp cả ba mức lỗi thành **`1` (Có ảo giác)** đối lập với **`0` (Không ảo giác)** **(S5)**.
- **Vì sao dùng MCC thay vì Accuracy?** Trên các cặp giàu tài nguyên (HRL), **79–94% số câu hoàn toàn sạch** (riêng hướng **Anh → Nga sạch tới 96,6%**!). Nếu dùng accuracy thô, một bộ kiểm tra lười biếng chỉ cần đoán "sạch" cho mọi câu đã ăn ngay **96,6% accuracy** dù bỏ sót 100% ảo giác. Do đó họ đánh giá bằng **Hệ số tương quan Matthews (MCC)** (chạy từ `-1` đến `+1`), thước đo chỉ cho điểm cao khi bộ phát hiện phân biệt tốt cả hai lớp mất cân bằng **(S5)**.

### 2.2 Ba kiến trúc phát hiện không cần bản tham chiếu

Cả ba hướng đều nhận `(Câu nguồn X, Bản dịch Y)` rồi đưa ra phán quyết `1` (ảo giác) hoặc `0` (sạch) **(S6)**:

1. **SOTA ước lượng chất lượng (`BLASER 2.0-QE`)**: mô hình chuyên chấm chất lượng dịch đa ngữ không cần bản tham chiếu; điểm liên tục thấp sẽ bị đánh dấu là `1` **(S6)**.
2. **Embedding đa ngữ (4 mô hình)**: đưa riêng `X` và `Y` qua cùng một bộ mã hóa câu (`SONAR`, `GPT-3-L`, `Cohere`, `Mistral`) rồi đo độ giống về nghĩa bằng cosine $\cos(X, Y)$. Trực giác rất tự nhiên: nếu bản dịch tự bịa ra *"vì mưa lớn"*, vector nghĩa của `Y` sẽ lệch khỏi vector của `X`. Cứ khi nào $\cos(X, Y) < \tau$, hệ thống báo ảo giác — với **một ngưỡng $\tau$ duy nhất chỉnh trên `DE <-> EN` ($n = 301$)** **(S6)**.
3. **LLM Zero-shot (8 mô hình)**: hỏi thẳng LLM (nhiệt độ `0`, tối đa `15` token) xem bản dịch có ảo giác không (`0 / 1`), không cần tinh chỉnh ngưỡng (`GPT-4/4o`, `Claude`, `Llama3-70B`, `Command-R`, `Mistral`) **(S6)**.

### 2.3 Kết quả và giới hạn trên HRL và LRL

- **Trên nhóm giàu tài nguyên (HRL — 8 hướng)** **(S7)**: `Llama3-70B` dẫn đầu với trung bình **0.63 MCC**, vượt khá xa `BLASER-QE` (**0.46 MCC**). Các mô hình embedding (`GPT emb` và `SONAR` — đạt `0.67` ở chiều `HRL -> EN` trên S7 và `0.65` trên `ZH -> EN` ở S15) cũng thắng `BLASER-QE`. Ở chiều `EN -> HRL`, `Llama3-70B` đạt `0.59` so với `0.37` của `BLASER-QE` **(S7, S15)**.
- **Trên nhóm ít tài nguyên (LRL — 8 hướng)** **(S7)**: **mọi bộ phát hiện đều rơi xuống dưới 0.35 MCC**. `Claude Sonnet` nhỉnh nhất trong nhóm LLM (`+0.03 MCC`, cao nhất `0.35` trên `ES -> LRL`), còn trên `ES <-> YO`, `Opus` đạt **0.28** so với **0.11** của `BLASER-QE` (chiều `LRL -> EN` có `Opus` và `BLASER-QE` cùng đạt `0.28`) **(S7)**.
- **Ba bài học rút ra** **(S7, S15, S18)**:
  1. Một nhãn `0/1` cho cả câu **không chỉ ra cụm từ nào bị bịa** và cũng **không tự sửa** câu dịch.
  2. Chỉnh một ngưỡng $\tau$ cố định trên Đức–Anh (`DE <-> EN`) **không tổng quát hóa sang ngôn ngữ ít tài nguyên**.
  3. Các LLM nhỏ như `Llama3-8B` hoạt động thiếu ổn định và đã bị loại khỏi bảng tin cậy **(S15, S18)**.

## 3. Giảm thiểu lúc giải mã: Contrastive Decoding (Sennrich et al., 2024)

Thay vì đợi dịch xong mới báo lỗi hay tốn công huấn luyện lại, Sennrich et al. can thiệp **ngay trong từng bước chọn token lúc giải mã** **(S8)**.

Hãy hình dung trực giác của phương pháp này:
- Giả sử mô hình đang dịch *"I like apples"* sang tiếng Pháp và phân vân một từ mà... ngay cả khi bạn đưa nó câu nguồn chẳng ăn nhập gì như *"The train is late"*, nó vẫn muốn viết đúng từ đó! Điều này chứng tỏ từ đó sinh ra theo thói quen ngôn ngữ chứ **không bắt nguồn từ câu gốc** — hãy trừ điểm nó đi!
- Tương tự, nếu nó lại định bật ra một từ tiếng Tây Ban Nha khi ta đang yêu cầu dịch sang tiếng Pháp, hãy trừ điểm phần xác suất thuộc về **ngôn ngữ sai** đó!

Để làm được việc này không cần huấn luyện lại, **Source- and Language-Contrastive Decoding** chạy mô hình đóng băng qua **ba lượt song song tại mỗi bước sinh token** **(S8)**:

```mermaid
flowchart LR
    X1["+ True input (X, ly)<br/>'I like apples' -> French"] --> M["Frozen MT / LLM<br/>3 parallel forward passes per step"]
    X2["- Source-contrastive (X')<br/>'The train is late' -> French"] --> M
    X3["- Lang-contrastive (ly')<br/>'I like apples' -> Spanish"] --> M
    M --> CS["Contrastive Token Score<br/>p_true - 0.7*p_src - 0.1*p_lang"]
    CS --> OUT["Source-grounded and on-target output<br/>J'aime les pommes"]
```

*Chú thích: Cơ chế giải mã tương phản theo nguồn và ngôn ngữ trên Slide 8 (Sennrich et al., 2024, Fig. 1) — lấy xác suất từ câu nguồn thật `p_true`, trừ đi phần giống với câu nguồn ngẫu nhiên `p_src` và phần giống với ngôn ngữ sai `p_lang`.*

Công thức chấm điểm cho chuỗi ứng viên $Y$ ứng với câu nguồn $X$ **(S8)**:

$$
s(Y, X) = \sum_{i=1}^{|Y|} -\log \Big[ \, p(y_i \mid y_{<i}, X, l_y) - \lambda_{\text{src}}\, p(y_i \mid y_{<i}, X', l_y) - \sum_{l_{y'} \in L_c} \lambda_{\text{lang}}\, p(y_i \mid y_{<i}, X, l_{y'}) \, \Big]
$$

Đọc từng phần trong ngoặc ở bước token thứ $i$:
- $p(y_i \mid y_{<i}, X, l_y)$ (`p_true`) là xác suất sinh token dưới **câu nguồn thật $X$ và ngôn ngữ đích đúng $l_y$**.
- $-\lambda_{\text{src}}\, p(y_i \mid y_{<i}, X', l_y)$ (`- 0.7 * p_src` ở S8) **trừ đi** xác suất sinh từ đó dưới một **câu nguồn không liên quan $X'$**, trừng phạt việc tách rời câu nguồn.
- $-\sum \lambda_{\text{lang}}\, p(y_i \mid y_{<i}, X, l_{y'})$ (`- 0.1 * p_lang` ở S8) **trừ đi** xác suất sinh từ đó dưới **ngôn ngữ đích sai $l_{y'}$**, trừng phạt lỗi nhảy sang ngôn ngữ khác.

### Kết quả thực nghiệm, ablation và giới hạn thực tế

- **Giảm sâu lỗi nặng trên NMT đa ngữ (`M2M-100 418M` & `SMaLL-100`, 57 hướng Flores-101, beam 5)** **(S9)**:
  - Các lỗi sập hoàn toàn (`chrF2 < 10`) trên `M2M-100` giảm mạnh: nhóm cặp ít tài nguyên chưa thấy lúc train (`LRL X-branch`, 29 hướng) từ **13,0% xuống 2,0%** (`+3.3 chrF2`), nhóm `HLMT` (25 hướng) từ **2,1% xuống 0,5%** (`+0.4 chrF2`), và tính chung cả `57` hướng từ **7,3% xuống 1,2%**.
  - Lỗi nghiêm trọng giảm **83%** (`M2M-100`) và **67%** (`SMaLL-100`), còn vòng lặp dao động (**TNG**) giảm **75–92%** (`-92%` chung) **(S9)**.
  - **Cái giá trên cặp giàu tài nguyên:** trên 4 hướng `High-res` vốn đã `0,0%` lỗi nặng, việc phạt đồng loạt mọi câu kéo chất lượng sạch giảm nhẹ **`-0.6 chrF2`** (**`61.3 -> 60.7 chrF2`**, Table 1) **(S9)**.
- **Cần bao nhiêu câu tương phản $X'$? (`M2M-100`, Table 5)** **(S10)**: `Baseline = 38.97 chrF2 / 16.40 spBLEU`; dùng **chỉ 1 câu ngẫu nhiên (`C_src`) = 40.31 / 16.60**; 2 câu = `40.39 / 16.68`; 3 câu = `40.41 / 16.67`. Nói cách khác, **một câu tương phản ngẫu nhiên duy nhất đã mang lại gần trọn mức tăng `+1.34 chrF2`** **(S10)**.
- **Thử nghiệm trên LLM (`Llama-2 Chat` 7B/13B zero-shot, 4-bit greedy, `En -> De/Fr`, Fig. 2)** **(S10)**: giải mã tương phản ngôn ngữ hạ tỷ lệ dịch nhầm ngôn ngữ từ **~6–9% xuống 0–2%** khi $\lambda_{\text{lang}} \le 0.7$. Nếu đẩy $\lambda > 0.7$, mức phạt quá gắt sẽ làm giảm `chrF2`/`BLEU` **(S10)**.
- **Giới hạn thực tế** **(S10)**: chạy song song nhiều lượt trên **mọi câu** gây lãng phí tính toán cho các câu vốn sạch, làm sụt nhẹ chất lượng HRL, và đòi hỏi phải lấy được xác suất/logit từng token (không áp dụng được với API đóng chỉ trả văn bản) **(S10)**.

## 4. Giảm thiểu lúc huấn luyện: Sửa ngoại tuyến + Scaled CPO (Tang et al., 2025)

Nếu muốn **lúc phục vụ người dùng không phải chạy thêm lượt kiểm tra nào**, ta phải dạy điều đó cho mô hình từ lúc huấn luyện. Khó khăn là ở các LLM dịch mạnh, ảo giác tự nhiên rất hiếm — `ALMA-7B-R` chỉ mắc khoảng **0,13%** — nên các bộ dữ liệu ưu tiên thông thường hầu như không có ví dụ xấu để dạy mô hình né tránh **(S11)**.

Tang et al. giải quyết bằng cách **tự khai thác và sửa lỗi ở bước tiền xử lý ngoại tuyến**, rồi tinh chỉnh bộ chuyển đổi gọn nhẹ **LoRA (rank 16)** **(S11–S12)**:

1. **Khai thác NewsCrawl (§4.3)**: cho `ALMA-7B-R` (`beam 5`) dịch tới 2M–10M câu `En -> X` để thu gom đủ các ca lỗi hiếm gặp **(S11)**.
2. **Phát hiện câu lỗi bằng QE (§2.1)**: chấm từng bản dịch bằng `BLASER 2.0-QE` và đổi sang điểm ảo giác $\text{HS} = 1 - \text{QE}/5$; câu nào có **$\text{HS} \ge 0.5$** bị gắn cờ là bản lỗi ($y_d$) **(S11)**.
3. **Sửa lỗi hậu dịch (§2.2)**: thay vì vứt đi, họ tạo một bản dịch sạch $y_p$ tương ứng với mỗi $y_d$, thu được **16.612 bộ ba huấn luyện** $(x, y_p, y_d)$ **(S11)**. Để tạo được bản sửa $y_p$ chất lượng cao, trên tập dev (S12) họ thử bốn cách:
   - `MCBeam + LaBSE` (beam 5): đạt tỷ lệ sửa trung bình (Avg MR) `67,3%`.
   - `NLLB-3.3B` dự phòng (beam 40): đạt `96,5%`.
   - `Epsilon sampling + MBR (COMET)` ($\varepsilon = 0.02$): đạt `99,2%`.
   - **`Epsilon sampling ($\varepsilon = 0.02$, 40 ứng viên) + xếp hạng lại bằng LaBSE`:** ở mỗi bước token chỉ bỏ các từ quá vô lý ($p < 0.02$) rồi lấy mẫu 40 câu dịch đa dạng từ câu nguồn $x$, sau đó chọn câu có **độ tương đồng LaBSE với câu nguồn cao nhất** — đạt **`99,6%` Avg MR** **(S12)**!
4. **Huấn luyện với Scaled CPO (§3)**: tinh chỉnh `LoRA` (rank 16) trên `16.612` bộ ba sửa lỗi **trộn lẫn với dữ liệu ưu tiên `ALMA` tổng quát ($D_{\text{alma}}$)** **(S11, S13)**.

### Hàm mục tiêu tối ưu (`Scaled CPO`)

Trong tối ưu hóa ưu tiên chuẩn (như DPO/CPO), cặp thắng $y_p$ – thua $y_d$ bị đối xử như nhau bất kể $y_d$ chỉ hơi sạn hay bịa hoàn toàn. **Scaled Contrastive Preference Optimization** giải quyết bằng cách chèn thêm chênh lệch điểm chất lượng ngoài và kết hợp hai thành phần **(S13)**:

$$
L'_P = -\mathbb{E}\left[\log \sigma\left( \beta \log \frac{\pi_\theta(y_p \mid x)}{\pi_\theta(y_d \mid x)} + \beta \log \frac{\varphi(x, y_p)}{\varphi(x, y_d)} \right)\right] \qquad (\text{Eq. 7})
$$

$$
L'_{\text{CPO}} = L'_P + L_{\text{NLL}} \qquad (\text{Eq. 8})
$$

Đọc ý nghĩa trực quan của hai thành phần **(S13)**:

- **$L'_P$ (học cách ưu tiên, Eq. 7):** $\frac{\pi_\theta(y_p \mid x)}{\pi_\theta(y_d \mid x)}$ đẩy mô hình $\pi_\theta$ đặt xác suất cho bản sửa $y_p$ cao hơn hẳn bản bịa $y_d$; phần $\frac{\varphi(x, y_p)}{\varphi(x, y_d)}$ dùng bộ chấm điểm cố định (`HS` hoặc `COMET`, nhân hệ số $\beta$) để những cặp chênh chất lượng lớn tạo tín hiệu học mạnh hơn.
- **$+ L_{\text{NLL}}$ (học cách tự viết bản sửa, Eq. 8):** tăng trực tiếp xác suất sinh các token của bản sửa chuẩn $y_p$ (như học có giám sát), giữ mô hình không bị méo câu chữ chỉ để chạy trốn $y_d$.
- **Vì sao phải trộn thêm $D_{\text{alma}}$?** Nếu chỉ học trên 16.612 bộ ba ảo giác, chất lượng dịch chung bị tụt (`WMT'23 COMET` giảm từ **81,8 xuống 80,8**). Trộn lại dữ liệu ưu tiên `ALMA` tổng quát giúp phục hồi lên **81,6** **(S13)**.

### Kết quả kiểm thử, ablation hàm mất mát và chi phí

| Mô hình / Biến thể | Avg HR (%) (`Dmtest` / `Dmdev`) | `COMET` (`WMT'23`) | Ghi chú chính | Slide |
| --- | --- | --- | --- | --- |
| `NLLB-3.3B` | `1.743%` | `75.9` | Ảo giác nhiều hơn ALMA rõ rệt | S14 |
| `ALMA-7B-R` (Baseline) | `0.127%` | `81.8` | Nền gốc ảo giác hiếm (~0,13%) | S14 |
| Scaled CPO ($M_p$, chỉ bộ ba sửa lỗi) | `0.005%` | `80.8` | Hạ mạnh HR, nhưng `COMET` rơi `1.0` điểm | S14 |
| **Scaled CPO + ALMA ($M_{p+a}$)** | **`0.005%` (−96% tương đối)** | **`81.6`** | **Cân bằng tốt nhất: giảm 96% HR, giữ COMET** | S14 |
| *Thử bỏ thành phần trên `Dmdev`:* chỉ giữ $L'_P$ | `3.556%` | — | **Tệ gấp 28 lần baseline** khi thiếu `L_NLL`! | S14 |
| *Thử bỏ thành phần trên `Dmdev`:* chỉ giữ $L_{\text{NLL}}$ | `0.078%` | — | Có giảm, nhưng thua xa bản ghép đầy đủ | S14 |
| *Bản đầy đủ trên `Dmdev`:* $L'_{\text{CPO}}$ ($M_p$) | `0.005%` | — | Ghép ưu tiên + NLL cho hiệu quả tối đa | S14 |

Vì sao bỏ $L_{\text{NLL}}$ (`chỉ giữ L'_P`) lại khiến HR vọt ngược lên `3,556%`? Vì hàm xếp hạng thuần túy chỉ ép $\pi_\theta(y_p) > \pi_\theta(y_d)$ — mô hình có thể hạ $y_d$ bằng cách đẩy xác suất sang đủ kiểu câu lạc đề khác nếu thiếu lực neo $L_{\text{NLL}}$ kéo về đúng câu sửa $y_p$ **(S13–S14)**.

Dù **lúc chạy thật hoàn toàn không tốn thêm độ trễ**, khâu chuẩn bị dữ liệu ngoại tuyến khá đắt: suy luận khai thác/đánh giá trên `Dmdev/test` tốn khoảng **1.150 giờ GPU V100** (trong khi bản thân lúc fine-tune `LoRA` trên `8x H100` mất chưa tới **1 giờ**). Ngoài ra, bài báo mới kiểm nghiệm trên hướng **`En -> X`** và dùng `BLASER 2.0-QE` ($\text{HS} \ge 0.5$) làm thước đo HR **(S14–S15)**.

## 5. Tổng hợp ba bài báo và đề xuất quy trình Trung → Việt

Đặt ba công trình cạnh nhau giúp ta thấy ngay mảnh ghép nào còn thiếu **(S15)**:

- **Phát hiện (`Benkirane et al., 2024`)** nhận diện được nhiều lỗi HRL (`0.63` MCC cho `Llama3-70B`; `0.65` trên `ZH -> EN` với `SONAR`), nhưng **không** sửa bản dịch và rơi dưới `0.35` trên LRL **(S7, S15)**.
- **Lúc giải mã (`Sennrich et al., 2024`)** không cần train lại, cắt mạnh lỗi nặng (`-67–83%`) và lặp TNG (`-75–92%`), nhưng bắt **mọi câu** phải chạy song song và kéo nhẹ HRL sạch (`-0.6 chrF2`) **(S9–S10, S15)**.
- **Lúc huấn luyện (`Tang et al., 2025`)** giảm `96%` HR và 0 tốn kém lúc chạy thật, nhưng công đoạn khai thác ngoại tuyến tốn tới `~1.150 giờ V100` và mới thử `En -> X` **(S14–S15)**.

### Đề xuất quy trình sửa chọn lọc Trung → Việt (Giả thuyết thí nghiệm, S16–S18)

Để vừa nhẹ chi phí lúc chạy như huấn luyện, vừa tránh sụt chất lượng trên câu vốn sạch như giải mã tương phản, seminar đề xuất kiểm chứng một giả thuyết gọn hơn cho dịch **Trung → Việt (`Zh -> Vi`)** trên **VLSP 2022** **(S16)**:

> **Giả thuyết cốt lõi:** Chỉ gắn cờ những bản nháp $y_0$ có dấu hiệu đáng ngờ, rồi gọi LLM **1 lượt sửa** có bước tự đối chiếu lại câu nguồn tiếng Trung trước khi viết lại. Cách này kỳ vọng giảm ảo giác tốt hơn dịch lại mù mà giữ nguyên chất lượng các câu vốn sạch **(S16)**.

```mermaid
flowchart LR
    D["1. Data<br/>VLSP 2022 Zh->Vi<br/>Dev 1,000 / Test 1,000"] --> M["2. Draft<br/>Qwen2.5-3B 1-pass -> y0"]
    M --> G{"3. Selective Gate<br/>Han leakage OR LaBSE cos(x, y0) < tau"}
    G -->|Clean| K["Keep y0 untouched<br/>0 extra calls"]
    G -->|Flagged| R["4. 1-Call Repair Branches<br/>A Keep | B Retranslate | C Edit | D Source-Guided"]
    K --> E["5. Eval: HR, chrF++, COMET-22, Side Effects"]
    R --> E
```

*Chú thích: Sơ đồ thí nghiệm sửa lỗi chọn lọc lúc suy luận ở Slide 16 (dữ liệu VLSP 2022 → bản nháp Qwen2.5-3B → cổng chọn lọc Han leakage / LaBSE → giữ nguyên bản sạch hoặc thử 4 nhánh sửa A/B/C/D trên bản bị gắn cờ → đánh giá HR, chrF++, COMET-22 và tác dụng phụ).*

Chi tiết năm bước trong bản thiết kế thí nghiệm **(S16–S18)**:

1. **Dữ liệu (`VLSP 2022 Zh -> Vi`)** **(S17)**: dùng `Train = 300.348` cặp (để lấy ví dụ few-shot hoặc thử LoRA/CPO quy mô nhỏ nếu muốn), **`Dev = 1.000`** (chỉnh ngưỡng `LaBSE` $\tau$ và khóa prompt), **`Test = 1.000`** (đánh giá giữ nguyên qua các nhánh). Vì VLSP 2022 chỉ có cặp dịch đúng mà không có nhãn ảo giác, nhóm dùng **giám khảo LLM mù (`> 8B`, khác họ mô hình với `Qwen2.5`)** xuất JSON `{label, span, reason}` **(S16–S18)**.
2. **Dịch nháp 1 lượt (`Qwen2.5-3B`)** **(S16)**: dịch qua một lượt toàn bộ $N$ câu để lấy bản nháp $y_0$.
3. **Cổng chọn lọc (Selective Gate)** **(S16–S17)**: bắt hai dấu hiệu bổ sung cho nhau — **Han leakage** (còn sót chữ Hán trong tiếng Việt) **HOẶC** **độ lệch ngữ nghĩa LaBSE** ($\cos(x, y_0) < \tau$). Những câu qua cổng được giữ nguyên `y0` (`0` lượt gọi thêm) **(S16)**.
4. **So sánh 4 nhánh xử lý trên cùng tập $K$ câu bị gắn cờ** **(S16, S18)**:
   - **A · Baseline:** giữ nguyên $y_0$ (tổng `N` lượt).
   - **B · Retranslate:** bỏ $y_0$, dịch lại từ đầu chỉ nhìn câu nguồn (`N + K` lượt).
   - **C · Direct Edit:** đưa cả câu nguồn lẫn $y_0$ để LLM sửa thẳng (`N + K` lượt).
   - **D · Source-Guided (đề xuất chính):** yêu cầu LLM kiểm tra $y_0$ đối chiếu câu nguồn rồi mới viết lại (`N + K` lượt + 1 dòng xác minh) **(S16, S18)**.
5. **Ba câu hỏi đánh giá (`Q1–Q3`)** **(S18)**:
   - **Q1 (Ảo giác có giảm không?)** Đo `HR ↓`, `Fix Rate ↑`, cùng lỗi phát sinh mới / `CJK%` / `Fallback%` bằng giám khảo mù `> 8B`.
   - **Q2 (Chất lượng dịch có bị tụt không?)** Chấm toàn bộ 1.000 câu test so với bản chuẩn VLSP bằng `chrF++ ↑` và `COMET-22 ↑`, đảm bảo mô hình không "ăn gian" bằng cách xóa bớt ý gốc.
   - **Q3 (Tốn bao nhiêu chi phí?)** Đo số lượt gọi (`N` so với `N + K`), số token phát sinh và độ trễ trên cùng phần cứng `Kaggle 2x T4` **(S18)**.
- **Chốt an toàn trước khi chạy thật (`Dev pilot gate`)** **(S18)**: giống như `ALMA-7B-R` chỉ sai `0,13%`, nếu `Qwen2.5-3B` trên tập Dev sạch quá tốt (`baseline HR < 5%`) thì $K$ quá nhỏ không đủ so sánh các nhánh — khi đó sẽ chuyển sang mô hình yếu hơn (`1.5B` hoặc `NLLB`) hoặc tập con nhiều nhiễu trước khi khóa bộ test **(S18)**.

> [!note] Bổ sung (Supplementary) — kiểm chứng MCC, điểm tương phản, mức giảm HR tương đối và ngân sách lượt gọi
> Đoạn Python ngắn dùng thư viện chuẩn dưới đây minh họa và kiểm chứng bốn con số trong bài:
> 1. Vì sao đoán "toàn bộ đều sạch" đạt **accuracy 95,0%** nhưng **MCC = 0,000** khi dữ liệu mất cân bằng **(S5)**.
> 2. Vì sao công thức giải mã tương phản đánh rớt token vẫn giữ xác suất cao dưới một câu nguồn không liên quan $X'$ **(S8)**.
> 3. Phép tính mức giảm HR tương đối của Tang et al. (`0.127% -> 0.005%` = `-96.1%`) **(S14)**.
> 4. Mức tiết kiệm lượt gọi khi chỉ sửa chọn lọc $K = 80$ câu bị gắn cờ trên $N = 1{,}000$ câu (`1.080` so với `2.000` lượt) **(S18)**.
>
> ```python
> import math
>
> # 1. MCC on an imbalanced dataset (S5): e.g., 95% clean, always predicting clean (0)
> tp, fp, tn, fn = 0, 0, 95, 5
> acc = (tp + tn) / (tp + tn + fp + fn)
> denom = math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn))
> mcc_trivial = 0.0 if denom == 0 else (tp * tn - fp * fn) / denom
> tp2, fp2, tn2, fn2 = 4, 2, 93, 1
> mcc_good = (tp2 * tn2 - fp2 * fn2) / math.sqrt((tp2 + fp2) * (tp2 + fn2) * (tn2 + fp2) * (tn2 + fn2))
> print(f"Always-clean: acc={acc:.2%}, MCC={mcc_trivial:.3f} | Detector: MCC={mcc_good:.3f}")
>
> # 2. Contrastive token score from Sennrich et al. (2024) on S8
> def contrastive_prob(p_true, p_src, p_lang, lam_src=0.7, lam_lang=0.1):
>     return p_true - lam_src * p_src - lam_lang * p_lang
>
> halluc_score = contrastive_prob(0.45, 0.44, 0.05)  # likely even under unrelated source X'
> grounded_score = contrastive_prob(0.40, 0.02, 0.02)  # specific to true source X and target lang
> print(f"Contrastive scores: grounded={grounded_score:.3f} > boilerplate={halluc_score:.3f}")
>
> # 3. Relative HR reduction (S14) and selective repair call count (S18)
> hr_base, hr_cpo = 0.127, 0.005
> rel_drop = (hr_cpo - hr_base) / hr_base * 100
> N, K = 1000, 80
> print(f"Tang et al. HR change: {rel_drop:.1f}% | 1,000-sent selective repair (K={K}): {N + K} vs blind {2 * N} calls")
> # Always-clean: acc=95.00%, MCC=0.000 | Detector: MCC=0.715
> # Contrastive scores: grounded=0.384 > boilerplate=0.137
> # Tang et al. HR change: -96.1% | 1,000-sent selective repair (K=80): 1080 vs blind 2000 calls
> ```

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Ảo giác khác lược bỏ và diễn đạt lại:** rơi mất chữ *thứ Sáu* là **omission**; tự bịa thêm *vì mưa lớn* là **hallucination**; diễn đạt tự nhiên nhưng giữ nguyên nghĩa (*dời sang*) là **paraphrase** **(S2)**.
- **Accuracy cao trên HalOmi dễ đánh lừa:** vì 79–96,6% bản dịch giàu tài nguyên vốn sạch, chỉ số accuracy cao không chứng tỏ bộ phát hiện tìm được lỗi — phải nhìn vào **MCC** **(S5)**.
- **Chỉ giữ mất mát ưu tiên $L'_P$ trong Scaled CPO làm mọi thứ tệ đi:** Bảng 6 trên Slide 14 chứng minh chỉ dùng `L'_P` làm HR vọt lên `3.556%`, phải giữ thêm `L_NLL` mới hạ về `0.005%` **(S14)**.
- **Chi phí tiền xử lý và độ trễ lúc chạy:** `~1.150 giờ V100` cùng bước lấy mẫu `Epsilon + LaBSE` của Tang et al. chạy ngoại tuyến một lần để khi phục vụ thật không tốn thêm lượt gọi **(S11, S14)**; ngược lại giải mã tương phản của Sennrich et al. tốn lượt tính song song ở mọi câu khi chạy thật **(S8, S10)**.
- **Bằng chứng đã công bố vs. kế hoạch đề xuất:** kết quả của Benkirane et al., Sennrich et al. và Tang et al. là thực nghiệm đã công bố; còn quy trình cổng chọn lọc trên `VLSP 2022` (`Qwen2.5-3B`, nhánh `A–D`) ở Slide 16–18 mới là **thiết kế thí nghiệm chưa chạy hoàn chỉnh** **(S15–S18)**.

## Tóm tắt

- Ảo giác dịch máy gồm bốn chiều: **mức độ** (`Word-level`/`Partial`/`Full`), **sự tách rời** (nguồn vs. chỉ dẫn), **vòng lặp dao động** (`TNG`) và **sai ngôn ngữ/lọt chữ gốc** **(S3)**.
- **Phát hiện hậu dịch** (`Benkirane et al., 2024`) đạt trung bình `0.63` MCC trên HRL (`Llama3-70B`), hơn `BLASER-QE` (`0.46`), nhưng tụt xuống `< 0.35` trên LRL và không tự chỉ vị trí hay sửa câu lỗi **(S6–S7)**.
- **Giải mã tương phản** (`Sennrich et al., 2024`) không cần train lại, giảm `67–83%` lỗi nặng và `75–92%` vòng lặp (`+3.3 chrF2` trên LRL), nhưng làm HRL sạch giảm nhẹ `-0.6 chrF2` và bắt buộc chạy song song trên mọi câu **(S8–S10)**.
- **Scaled CPO lúc huấn luyện** (`Tang et al., 2025`) sửa ngoại tuyến `16.612` bộ ba qua `Epsilon + LaBSE` (`99,6%` MR trên dev), trộn `D_alma` giữ `COMET` (`81,6`), và cắt giảm `96%` HR tương đối (`0.127% -> 0.005%`) mà không tăng độ trễ lúc chạy **(S11–S14)**.
- **Quy trình `Zh -> Vi` đề xuất** kết hợp cổng lọc hai nhánh (`Han leakage OR LaBSE < tau`) với 1 lượt sửa có đối chiếu nguồn (`D`) trên `VLSP 2022`, đánh giá đủ cả tỷ lệ ảo giác, chất lượng dịch lẫn chi phí gọi mô hình **(S16–S18)**.

## Câu hỏi ôn tập và câu hỏi vấn đáp có thể gặp

1. **Ảo giác trong dịch máy khác gì với lược bỏ (omission) và diễn đạt lại (paraphrase)? Bốn công trình Dale et al. (2023), Zhang et al. (2026), Raunak et al. (2021) và Sennrich et al. (2024) phân loại ảo giác theo những trục nào?**
2. **Vì sao Benkirane et al. (2024) gộp nhãn HalOmi thành nhị phân và dùng MCC thay cho accuracy? Điều gì xảy ra với LLM zero-shot và cross-lingual embeddings khi chuyển từ cặp HRL sang LRL?**
3. **Giải thích trực giác của công thức Giải mã tương phản nguồn và ngôn ngữ ở Eq. 1–2 (Slide 8). Vì sao chỉ cần 1 câu tương phản ngẫu nhiên đã thu được gần hết mức tăng (`38.97 -> 40.31 chrF2`), nhưng áp dụng đại trà lại làm giảm chất lượng trên HRL sạch?**
4. **Vì sao không thể huấn luyện trực tiếp LLM trên dữ liệu ưu tiên tự nhiên để hết ảo giác, và vì sao chỉ giữ `L'_P` lại làm HR tăng vọt lên `3.556%` trong bảng ablation của Tang et al.?**
5. **Vì sao Tang et al. (2025) phải trộn dữ liệu ưu tiên ALMA tổng quát ($D_{\text{alma}}$) vào tập huấn luyện Scaled CPO?**
6. **So sánh đánh đổi giữa chi phí tính toán và độ trễ lúc triển khai của Sennrich et al. (lúc giải mã), Tang et al. (lúc huấn luyện) và cổng chọn lọc lúc suy luận trong đề xuất của nhóm.**
7. **Trong quy trình `Zh -> Vi` đề xuất, vì sao cổng chọn lọc phải kết hợp kiểm tra lọt chữ Hán (Han leakage) với ngưỡng cosine của LaBSE $\tau$?**
8. **Nhánh D (*đối chiếu nguồn → viết lại*) khác gì nhánh B (*dịch lại*) và nhánh C (*sửa trực tiếp*), và câu hỏi Q2 (`chrF++`, `COMET-22`) giúp bắt được rủi ro nào?**
9. **Trong câu hỏi đánh giá Q1, vì sao giám khảo LLM mù phải thuộc họ mô hình khác và có kích thước `> 8B` tham số? Vì sao loại `Llama3-8B`?**
10. **Cổng thử nghiệm pilot trên tập dev (`baseline HR < 5%`) ở Slide 18 có vai trò gì trước khi chốt đánh giá tập test?**

> [!question]- Đáp án ngắn
> 1. **Lược bỏ** làm rơi nghĩa gốc; **diễn đạt lại** giữ nguyên nghĩa bằng từ ngữ mới; **ảo giác** bịa thêm thông tin không có căn cứ hoặc sinh vòng lặp dao động **(S2)**. Bốn trục phân loại: **mức độ** (`Word-level`/`Partial`/`Full`, Dale et al.), **sự tách rời** (nguồn so với chỉ dẫn, Zhang et al.), **vòng lặp dao động / TNG** (Raunak et al.) và **sai ngôn ngữ / lộ ký tự nguồn** (Sennrich et al.) **(S3)**.
> 2. Số mẫu 4 lớp ban đầu quá thưa nên gộp `Small + Partial + Full` thành `1` so với `0`; các cặp HRL **sạch 79–96,6%** khiến accuracy vô nghĩa nên phải dùng **MCC** **(S5)**. Trên HRL, trung bình MCC đạt tới `0.63` (`Llama3-70B`), nhưng trên **tất cả LRL đều tụt dưới `0.35`** và ngưỡng $\tau$ đơn chỉnh trên `DE <-> EN` ($n = 301$) tổng quát hóa kém **(S6–S7)**.
> 3. Giải mã tương phản trừ đi xác suất token dưới câu nguồn không liên quan $X'$ và ngôn ngữ đích sai $l_{y'}$, trừng phạt từ sáo rỗng, vòng lặp hoặc từ sai ngôn ngữ không phụ thuộc nguồn $X$ **(S8)**. Vì **một câu nguồn sai bất kỳ** đã đủ làm lộ các token thiên vị không gắn với nguồn, `1` câu ngẫu nhiên kéo `38.97 -> 40.31 chrF2` (gần bằng `40.41` của `3` câu), nhưng trừ đồng loạt lại phạt nhầm các từ mượt hợp lệ trong HRL sạch (`61.3 -> 60.7 chrF2`) và nhân ba số lượt chạy xuôi **(S9–S10)**.
> 4. Ảo giác tự nhiên trong LLM dịch mạnh chỉ chiếm khoảng **0,13%** (`ALMA-7B-R`), quá ít mẫu âm để học **(S11)**. Chỉ dùng `L'_P` (`3.556%` HR so với `0.127%` gốc) khiến phân phối trôi khỏi bản dịch lỗi mà không neo xác suất vào bản sửa chuẩn — thêm `L_NLL` kéo HR xuống `0.005%` **(S13–S14)**.
> 5. Huấn luyện riêng trên các bộ ba sửa ảo giác làm `WMT'23 COMET` tụt từ **81,8 xuống 80,8**; trộn thêm cặp ưu tiên ALMA tổng quát kéo lại lên **81,6** trong khi vẫn giữ HR ở **0,005%** **(S13–S14)**.
> 6. **Sennrich et al.** không cần huấn luyện nhưng chạy nhiều lượt song song cho **mọi** câu (`2N`–`3N`); **Tang et al.** đẩy chi phí về ngoại tuyến (`~1.150 giờ V100` cho khai thác/đánh giá, `<1h` LoRA trên `8x H100`) để lúc chạy thật tốn **0** lượt phụ; **cổng chọn lọc** chỉ tốn `N + K` lượt (`K << N` câu nghi vấn) và không đòi hỏi GPU huấn luyện lại **(S10, S14–S16, S18)**.
> 7. Lọt ký tự Hán (**Han leakage**) là lỗi ký tự/ngôn ngữ tất định bắt được ngay bằng kiểm tra bảng mã, còn **bịa đặt ngữ nghĩa trôi chảy** (như thêm *vì mưa lớn*) không chứa chữ Hán mà đòi hỏi so sánh ngữ nghĩa nguồn–đích qua `LaBSE cos(x, y0) < tau` **(S16–S17)**.
> 8. Nhánh **B** bỏ qua bản nháp $y_0$; nhánh **C** sửa trên `nguồn + y0` (dễ bị neo theo bản nháp sai); nhánh **D** chủ động đối chiếu $y_0$ với câu nguồn Trung rồi mới viết lại **(S16)**. **Q2** (`chrF++`, `COMET-22` trên đủ 1.000 câu test) phát hiện trường hợp giảm ảo giác giả bằng cách xóa bớt ý gốc (**omission**) hoặc làm gãy độ trôi chảy **(S18)**.
> 9. Dùng cùng họ mô hình (`Qwen2.5`) làm giám khảo sẽ gây thiên vị cho chính mình, còn mô hình nhỏ (`<= 8B` như `Llama3-8B` từng bị Benkirane et al. loại bỏ) phát hiện ảo giác thiếu tin cậy — vì vậy cần giám khảo mù `> 8B` khác họ xuất JSON `{label, span, reason}` **(S15–S16, S18)**.
> 10. Tương tự mức nền `0.127%` của `ALMA` ở Tang et al., nếu `Qwen2.5-3B` ít sinh ảo giác trên tập sạch `VLSP 2022` (`HR < 5%`), số mẫu bị gắn cờ $K$ quá ít để phân biệt các nhánh sửa — khi đó cần chuyển sang mô hình nháp yếu hơn (`1.5B`/`NLLB`) hoặc tập con nhiều nhiễu trước khi khóa đánh giá test **(S11, S18)**.

## Tài liệu tham khảo

- Slide seminar: `Mitigating Hallucinations in LLM Translation` (tài liệu giảng dạy nội bộ, slide 1–19; tài liệu môn học riêng tư, không công bố).
- Benkirane et al. (EMNLP 2024 Findings). *Machine Translation Hallucination Detection for Low and High Resource Languages using LLMs*.
- Sennrich, Vamvas và Mohammadshahi (EACL 2024). *Mitigating Hallucinations and Off-target MT with Source- and Language-Contrastive Decoding*.
- Tang, Chatterjee và Garg (NAACL 2025). *Mitigating Hallucinated Translations in LLMs with Hallucination-focused Preference Optimization*.
- Dale et al. (EMNLP 2023) (*HalOmi*) và Raunak et al. (NAACL 2021) (*Oscillatory Hallucinations / TNG*).
- VLSP 2022 / 2023 `ViBidirectionMT-Eval` (`Zh <-> Vi`, `arXiv:2501.08621`), `LaBSE` (Feng et al., ACL 2022), `chrF++` (Popović, WMT 2017) và `COMET-22` (Rei et al., WMT 2022).

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
