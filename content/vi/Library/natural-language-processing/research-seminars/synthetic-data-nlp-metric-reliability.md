---
title: Seminar Độ tin cậy của độ đo NLP — Đánh giá các độ đo tự động bằng dữ liệu tổng hợp
note_id: natural-language-processing-research-seminars-synthetic-data-nlp-metric-reliability
lang: vi
type: article
order: 208
sources:
  - "Evaluating the Reliability of NLP Metrics Using Synthetic Data (local teaching source) (slides 1–20)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "30486e0a1c33"
tags:
  - natural-language-processing
  - seminar
  - nlp
  - evaluation-metrics
  - meta-evaluation
  - synthetic-data
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bài trình bày seminar `Evaluating the Reliability of NLP Metrics Using Synthetic Data` (tài liệu giảng dạy nội bộ, 20 slide), phân tích giới hạn của các bộ đánh giá do con người chấm và ba cách dùng dữ liệu tổng hợp để kiểm định độ đo — nhiễu có kiểm soát (Sai et al., EMNLP 2021; Karpinska et al., EMNLP 2022), so sánh theo điểm neo (Hu et al., ACL 2025) và kiểm tra chuyển giao xếp hạng meta-judge bằng LLM (Eigler, Libovický & Hurych, ACL SRW 2026) — trước khi đề xuất nghiên cứu đối chiếu với nhãn người **WMT MQM** **(S1–S20)**. **(S9)** nghĩa là "slide 9". Các slide chứa hình minh họa (gồm Slide 9 và Slide 16) đã được kết xuất thành ảnh và kiểm tra trực tiếp. Mã nhóm đã được lược bỏ.
> **Nội dung gốc và phần bổ sung.** Văn bản thường giải thích mạch lạc, từng bước theo đúng slide kèm dẫn chiếu số slide. Các khối **Bổ sung (Supplementary)** diễn giải trực giác công thức và chạy thử bằng Python để kiểm chứng số liệu. **Lưu ý đề xuất:** Các slide 17–18 nêu ba khoảng trống nghiên cứu và mục tiêu thí nghiệm dự kiến, chưa phải kết quả đã thực nghiệm.
> **Trạng thái duyệt.** Được biên soạn từ slide seminar và chưa được chủ sở hữu duyệt lại.

## Tổng quan

Mỗi lần ta cải tiến một mô hình dịch máy hay tóm tắt, ta thường nhìn vào điểm của các độ đo tự động (`Overlap F1`, `BLEU`, `BERTScore`, `BLEURT`, `COMET-QE`) để kết luận mô hình nào tốt hơn. **Nhưng làm sao biết bản thân cái thước đo đó có đáng tin hay không?** **(S1–S3)**

Cách tự nhiên nhất là nhờ con người chấm điểm để đối chiếu, nhưng việc thu thập đánh giá từ con người vừa chậm, vừa đắt, lại dễ đổi kết quả khi chỉ cần bỏ vài hệ thống yếu ra khỏi bảng so sánh **(S4–S6)**. Bài seminar này đặt câu hỏi: **liệu ta có thể tự tạo ra các ca lỗi *tổng hợp (synthetic)* để kiểm tra xem độ đo nào thực sự tinh mắt hay không?** Bài trình bày lần lượt đi qua **ba cách làm chính**, chỉ ra những ca bẫy nơi cả độ đo đếm từ lẫn độ đo học sâu đều bị đánh lừa, và vạch rõ khi nào các bài kiểm thử tổng hợp đó mất tác dụng **(S7–S18)**.

**Mục tiêu học tập.** Sau khi đọc ghi chú này, bạn cần nắm được:

- Hiểu **siêu đánh giá (meta-evaluation)** qua tương quan hạng Spearman và lý do chuẩn người gặp khó vì chi phí cộng dồn lẫn nhạy cảm với hệ thống ngoại lai **(S2–S6)**.
- Phân biệt ba cách thẩm định bằng dữ liệu tổng hợp: **Nhiễu có kiểm soát (Controlled Perturbations)** (`CheckLists` / `DEMETR`), **So sánh theo điểm neo (Anchor Comparisons)** (`Hu et al., ACL 2025`) và **Synthetic Meta-Judge Rankings** (`Eigler et al., ACL SRW 2026`) **(S7–S16)**.
- Thấy rõ vì sao chỉ bỏ một chữ phủ định (`not`) hay đổi một từ (`lost -> won`) đủ đánh lừa cả `Overlap F1` (`0.471 -> 0.941`) lẫn độ đo nơ-ron `COMET-QE` **(S2, S8–S9)**.
- Nêu được ba khoảng trống còn mở (**tính hợp lệ nhãn**, **độ phủ lỗi** và **khả năng chuyển giao**) và cách dùng nhãn thật **WMT MQM** để kiểm chứng **(S17–S18)**.

## 1. Bài toán đánh giá và giới hạn của chuẩn con người

Xét một ví dụ rất trực quan với câu nguồn tiếng Việt *"Bác sĩ khuyên bệnh nhân không nên uống rượu."* và câu tham chiếu tiếng Anh *"The doctor advised the patient not to drink alcohol."*. Hãy so hai câu dịch máy sau **(S2–S3)**:

- **Ứng viên A (diễn đạt khác nhưng đúng hoàn toàn):** *"The physician recommended that the patient avoid alcohol."* Chuyên gia con người chấm câu này **`5/5` về độ đạt nghĩa (Adequacy)** **(S3)** vì lời khuyên kiêng rượu được giữ nguyên vẹn — vậy mà **`Overlap F1` chỉ chấm `0.471`** vì máy dùng *physician*, *recommended*, *avoid* khác từ vựng với câu mẫu **(S2–S3)**.
- **Ứng viên B (đảo ngược hoàn toàn lời khuyên):** *"The doctor advised the patient to drink alcohol."* Chỉ làm rơi đúng chữ *"not"*, bác sĩ từ khuyên kiêng biến thành khuyên... đi uống rượu, thế mà **`Overlap F1` chấm tới `0.941`** — cao gấp đôi — đơn giản vì gần như mọi từ còn lại đều trùng mặt chữ với câu mẫu **(S2)**!

Ví dụ trên cho thấy vì sao ta cần **siêu đánh giá (meta-evaluation)**: tức là *chấm điểm chính các độ đo* xem điểm của chúng có đi cùng chiều với đánh giá của con người trên nhiều câu dịch hay không **(S3)**.

Thước đo đồng thuận hay dùng nhất là **tương quan hạng Spearman** (kiểm tra xem độ đo có xếp thứ tự câu hay nhất tới tệ nhất khớp với thứ tự con người xếp hay không). Slide 4 minh họa trên bốn bản dịch được con người chấm `[5, 4, 2, 1]`:

- **Độ đo A** chấm `[.95, .80, .50, .20]` — thứ tự cao đến thấp khớp 100% với người `[1, 2, 3, 4]`, nên **Spearman = `1.00`** **(S4)**.
- **Độ đo B** chấm `[.45, .85, .30, .70]` — thứ tự nhảy loạn xạ so với người, nên **Spearman = `0.00`** **(S4)**.

### Vì sao chuẩn con người khó mở rộng

Nếu điểm người là chuẩn vàng, sao không nhờ người chấm mãi cho xong? Có ba rào cản lớn **(S5–S6)**:

1. **Chi phí phình to mỗi khi thêm hệ thống** **(S5–S6)**: đánh giá `1.000` câu nguồn qua `10` hệ thống dịch đã tốn `10.000` lượt chấm tay; cứ thêm *một* hệ thống mới lại tốn thêm `1.000` lượt chấm nữa **(S5)**. Trong bài toán tóm tắt, Liu et al. (ACL 2023) phải thu thập tới **22.000** đánh giá RoSE cho `28` hệ thống trên `3` bộ dữ liệu **(S6)**.
2. **Tương quan tụt mạnh chỉ vì bỏ bớt ngoại lai** **(S6)**: Mathur, Baldwin & Cohn (ACL 2020) phát hiện **tương quan của BLEU với đánh giá con người rơi thẳng từ `0.85` xuống `0.58`** ngay sau khi bỏ các hệ thống quá tệ/ngoại lai ra khỏi danh sách so sánh **(S6)**.
3. **Một con số tổng hợp không nói lên *loại lỗi nào* bị bỏ sót** **(S6)**: dù tương quan tổng đạt `0.80`, ta vẫn mù tịt không biết độ đo đó có bắt được lỗi phủ định, sai số liệu hay dịch ngược nghĩa không **(S6)**.

## 2. Ba hướng dùng dữ liệu tổng hợp để thẩm định độ đo

Thay vì thuê người chấm lại từ đầu, giới nghiên cứu đặt câu hỏi: *nếu ta chủ động tạo các ca lỗi nhân tạo đã biết trước bản chất rồi quan sát phản ứng của độ đo thì sao?* Bài seminar so sánh **ba hướng tiếp cận** **(S7–S16)**:

```mermaid
flowchart TB
    Q["Goal: Validate metric reliability"] --> A1["I. Controlled Perturbations<br/>Target edit -> check score drop"]
    Q --> A2["II. Anchor Comparisons<br/>Edit reference -> pairwise compare vs 1-5 human anchors"]
    Q --> A3["III. Synthetic Meta-Judge<br/>Generate damage levels 0..5 -> check metric ranking transfer"]
```

*Chú thích: Ba hướng thẩm định độ tin cậy của độ đo bằng dữ liệu tổng hợp (Slide 7–16): (I) chèn một lỗi có kiểm soát để xem điểm có tụt không; (II) sửa câu mẫu rồi so cặp với các bản neo 1–5 do người chấm; (III) tạo nhiều mức hư hại `0..5` bằng LLM và kiểm tra thứ tự xếp hạng độ đo có giống người không.*

### 2.1 Hướng I — Nhiễu có kiểm soát (Sai et al., 2021; Karpinska et al., 2022)

Hãy hình dung việc kiểm thử máy báo khói bằng cách tự thổi một chút khói vào cảm biến thay vì ngồi chờ cháy nhà thật. **Nhiễu có kiểm soát (controlled perturbation)** lấy một bản dịch đúng, cố tình **chèn đúng một lỗi cụ thể**, dùng cùng một độ đo chấm cả bản gốc lẫn bản vừa làm hỏng, rồi xem điểm có chịu giảm xuống không **(S7)**:

- **Perturbation CheckLists** (Sai et al., EMNLP 2021): so sánh mức giảm điểm của độ đo với mức trừ điểm mà con người chấm cho cùng kiểu lỗi đó **(S7)**.
- **DEMETR** (Karpinska et al., EMNLP 2022): đếm xem trong bao nhiêu phần trăm trường hợp độ đo chấm câu **gốc** cao hơn câu **bị làm lỗi** **(S7)**.

**Ví dụ bóc trần lỗi bất ngờ của độ đo (S8–S9):**

- Quay lại câu lời khuyên y khoa **(S8)**: chỉ thay đúng một từ (`"avoid"` $\rightarrow$ `"drink"`) biến câu *"khuyên tránh uống rượu"* thành *"khuyên uống rượu"* — sai ngược hoàn toàn, nhưng **`Overlap F1` lại nhảy từ `0.471` lên `0.588`**!
- Vậy các độ đo học sâu hiện đại thì sao? Slide 9 (trích DEMETR — Karpinska et al., EMNLP 2022) đưa ra một câu tiếng Đức: *"Murray **verlor** den ersten Satz..."* (Câu chuẩn: *"Murray **lost** the first set..."*). Khi ta sửa `"lost"` thành `"won"` (`Perturbed MT`), hai độ đo có bản tham chiếu là **BLEURT** và **BERTScore** đều chấm đúng (`MT > Perturbed MT`). Thế nhưng độ đo không tham chiếu **`COMET-QE` lại thua bẫy: `COMET-QE (Source, MT) < COMET-QE (Source, Pert)`** — chấm câu dịch sai *"Murray won"* cao điểm hơn câu dịch đúng *"Murray lost"* **(S9)**!

### 2.2 Hướng II — So sánh theo điểm neo (Hu et al., ACL 2025)

Nhiễu có kiểm soát thường chỉ kiểm tra đúng/sai (điểm có giảm hay không). Làm sao ước lượng hẳn một **điểm số thang `1–5`** khớp với thang của con người cho văn bản mới tạo mà không cần người chấm lại? Hu et al. dùng cách giống như chấm một bài luận mới bằng cách đặt cạnh các bài mẫu đã chấm điểm sẵn (**điểm neo — anchors**) **(S10)**:

1. **Tạo một bản tóm tắt mới bằng chỉnh sửa sự kiện có chủ đích** **(S11)**: từ bài báo gốc (*"The company's revenue rose 20% to \$12 million in 2025. The company hired 50 employees."*) và bản tóm tắt chuẩn, tác giả cố ý sửa hai con số (`20% -> 25%` và `50 -> 500`) thành bản tóm tắt tổng hợp: *"Revenue rose 25% to \$12 million in 2025, and the company hired 500 people."*
2. **Dùng LLM so cặp bản tóm tắt mới với từng bản neo đã có điểm của người** **(S12)**:

| Điểm người chấm cho neo | Bản tóm tắt neo sẵn có | Bản mới thắng hay thua? | Slide |
| --- | --- | --- | --- |
| `2/5` | *Revenue fell to \$15m in 2024. It cut 500 jobs.* | **Thắng** (bản neo sai cả chiều tăng/giảm, số tiền, năm lẫn số tuyển) | S12 |
| `3/5` | *Revenue rose 25% in 2024. It hired 500 people.* | **Thắng** (cùng sai 25%/500, nhưng bản mới giữ đúng `$12m` và năm `2025`) | S12 |
| `3/5` | *Revenue rose 25% in 2024. It hired 50 people.* | **Thua** (bản neo giữ đúng `50` nhân sự theo bài gốc, còn bản mới sửa sai thành `500`) | S12 |
| `4/5` | *Revenue rose 20% to \$12m in 2025. It hired 500 people.* | **Thua** (bản neo đúng cả `20%`, `$12m` lẫn `2025`; bản mới sai `20% -> 25%`) | S12 |

Vì bản tóm tắt mới thắng `2/5`, thua `4/5`, và **hòa 1 thắng / 1 thua trước hai bản neo `3/5`**, hệ thống ước lượng điểm của nó trên thang người là **`3/5`** **(S12)**.

### 2.3 Hướng III — Xếp hạng Meta-Judge tổng hợp (Eigler, Libovický & Hurych, ACL SRW 2026)

Bây giờ tới câu hỏi thực tế nhất: giả sử bạn có ba độ đo `A`, `B`, `C` và muốn chọn **độ đo tốt nhất** cho một bài toán mới. **Liệu một bộ dữ liệu lỗi do LLM sinh ra có xếp hạng A, B, C theo *đúng thứ tự* như chuẩn do con người chấm hay không?** **(S13–S15)**

1. Yêu cầu LLM làm hỏng một câu tham chiếu chuẩn theo từng **cấp độ hư hại** định trước (ví dụ cấp `0` = diễn đạt đúng *"avoid alcohol"*; cấp `5` = hư hại nặng *"prescribed alcohol as a treatment"*) **(S14)**.
2. Lấy bảng **xếp hạng các độ đo trên nhãn người thật**, rồi đặt cạnh **xếp hạng của chính các độ đo đó** dựa trên độ khớp với cấp hư hại tổng hợp (cấp hư hại càng thấp độ đo phải chấm càng cao) **(S13)**.
3. Tính **meta-correlation** (tương quan giữa hai bảng xếp hạng độ đo) **(S13, S15)**.

Slide 15 minh họa bằng số rất dễ hiểu: giả sử trên dữ liệu người thật, ba độ đo `A`, `B`, `C` lần lượt đạt `[0.30, 0.65, 0.85]` — tức người bảo **`C > B > A` (`C` tốt nhất)**. Nhưng trên dữ liệu lỗi tổng hợp, chúng đạt `[0.30, 0.90, 0.80]` — tức bộ tổng hợp bảo **`B > C > A` (`B` tốt nhất)**. Hai bên đồng ý mỗi chuyện `A` bét bảng và đảo ngược hai ứng viên dẫn đầu, kéo **meta-correlation tụt xuống chỉ còn `0.50`** **(S15)**.

#### Kết quả công bố: mức chuyển giao biến thiên cực mạnh theo bộ dữ liệu

Khi đem ý tưởng Meta-Judge kiểm thử trên các bộ dữ liệu NLP thật (`Eigler et al., ACL SRW 2026`), kết quả cho thấy một bức tranh rất bất ổn **(S16)**:

| Bộ kiểm chuẩn & Mô hình sinh lỗi | Meta-Correlation (Xếp hạng Người vs. Tổng hợp) | Ý nghĩa thực tế | Slide |
| --- | --- | --- | --- |
| **Czech CUS-QA** (`Qwen 3`, zero-shot) | **`0.956`** | Bộ tổng hợp chọn đúng gần như hệt độ đo con người chọn | S16 |
| **RoSE summarization** (`Llama 3.3`, few-shot) | **`0.043`** | Gần như không có đồng thuận — xếp hạng lệch hoàn toàn | S16 |
| **English → Hausa WMT21** (`Qwen 3`, zero-shot) | **`0.032`** | Gần như không đồng thuận trên dịch máy ít tài nguyên | S16 |

## 3. Khoảng trống nghiên cứu và kế hoạch thí nghiệm đề xuất

Nhìn vào cú rơi từ `0.956` xuống `0.032`, tài liệu nghiên cứu chỉ ra **ba khoảng trống lớn chưa được trả lời** **(S17)**:

1. **Tính hợp lệ của nhãn (Label validity — chỉnh sửa "nhẹ" có thật sự nhẹ?)** **(S17)**: Gọi một phép sửa 1 từ là "lỗi nhẹ" có thể sai bét — xóa đúng chữ `"not"` chỉ đổi 1 token nhưng đảo ngược toàn bộ nghĩa câu.
2. **Độ phủ loại lỗi (Error coverage — lỗi giả có giống lỗi thật của LLM?)** **(S17)**: Các quy tắc thay từ đơn giản thường bỏ sót những lỗi tinh vi có thật ở mô hình mạnh, chẳng hạn biến *"A có liên quan tới B"* thành *"A gây ra B"*.
3. **Khả năng chuyển giao (Transfer — có chọn đúng độ đo không?)** **(S17)**: Một bộ test tổng hợp có dẫn đến cùng quyết định chọn độ đo như khi đánh giá bằng con người trên đầu ra thật hay không?

### Nghiên cứu đề xuất với WMT MQM (Mục tiêu nghiên cứu, S18)

Để trả lời *"Khi nào các bài kiểm thử tổng hợp đủ tin cậy để dẫn hướng việc chọn độ đo?"*, Slide 18 đề xuất đối chiếu trực tiếp hai nguồn bằng chứng **(S18)**:

- **Lỗi tổng hợp có kiểm soát:** dùng chỉnh sửa theo luật kết hợp chỉnh sửa do LLM sinh ra để đo xem mỗi độ đo bắt được chính xác *những loại lỗi dịch nào*.
- **Bản dịch thật có người chấm (`WMT MQM`):** tận dụng các chú thích **WMT Multidimensional Quality Metrics (MQM)** có sẵn — nơi chuyên gia con người khoanh vùng và chấm mức nghiêm trọng của lỗi dịch thật — nhằm kiểm chứng xem kiểm thử tổng hợp có dẫn tới **cùng lựa chọn độ đo** như đánh giá con người hay không **(S18)**.

> [!note] Bổ sung (Supplementary) — kiểm chứng các phép tính Overlap F1 và Spearman trên slide
> Bạn có thể kiểm chứng toàn bộ các con số ở Slide 2, 4, 8 và 15 chỉ bằng vài dòng Python chuẩn (không cần thư viện ngoài):
> - **Overlap F1 (`S2/S8`):** Coi mỗi câu như túi từ viết thường (bỏ dấu chấm cuối câu). Câu chuẩn *"The doctor advised the patient not to drink alcohol"* có `9` từ; mỗi câu ứng viên có `8` từ.
>   - *Câu diễn đạt đúng ("...avoid alcohol")* trùng `4` từ (`the`, `the`, `patient`, `alcohol`) $\rightarrow$ $\text{F1} = \frac{2 \times 4}{9 + 8} = \frac{8}{17} = 0.471$.
>   - *Câu rơi mất `"not"`* trùng `8` từ $\rightarrow$ $\frac{16}{17} = 0.941$.
>   - *Câu sửa `"avoid"` thành `"drink"`* trùng thêm chữ `drink` thành `5` từ $\rightarrow$ $\frac{10}{17} = 0.588$.
> - **Hệ số Spearman (`S4/S15`):** $\rho = 1 - \frac{6\sum d_i^2}{n(n^2-1)}$ cho ra đúng `1.00`, `0.00` và `0.50`.
>
> ```python
> from collections import Counter
>
> def token_f1(ref: str, cand: str) -> float:
>     r_cnt = Counter(ref.lower().rstrip(".").split())
>     c_cnt = Counter(cand.lower().rstrip(".").split())
>     overlap = sum((r_cnt & c_cnt).values())
>     return 2 * overlap / (sum(r_cnt.values()) + sum(c_cnt.values()))
>
> def spearman(xs: list[float], ys: list[float]) -> float:
>     def rank_desc(vals: list[float]) -> list[float]:
>         order = sorted(range(len(vals)), key=lambda i: -vals[i])
>         r = [0.0] * len(vals)
>         for pos, idx in enumerate(order, 1):
>             r[idx] = float(pos)
>         return r
>     rx, ry = rank_desc(xs), rank_desc(ys)
>     n = len(xs)
>     return 1.0 - (6.0 * sum((a - b) ** 2 for a, b in zip(rx, ry))) / (n * (n * n - 1))
>
> ref = "The doctor advised the patient not to drink alcohol."
> cand_a = "The physician recommended that the patient avoid alcohol."
> cand_b = "The doctor advised the patient to drink alcohol."
> cand_edit = "The physician recommended that the patient drink alcohol."
>
> print(f"S2 Overlap F1: valid={token_f1(ref, cand_a):.3f}, reversed={token_f1(ref, cand_b):.3f}")
> print(f"S8 Overlap F1: avoid={token_f1(ref, cand_a):.3f}, drink={token_f1(ref, cand_edit):.3f}")
> print(f"S4 Spearman: A={spearman([5, 4, 2, 1], [0.95, 0.80, 0.50, 0.20]):.2f}, B={spearman([5, 4, 2, 1], [0.45, 0.85, 0.30, 0.70]):.2f}")
> print(f"S15 Meta-correlation: {spearman([0.30, 0.65, 0.85], [0.30, 0.90, 0.80]):.2f}")
> # S2 Overlap F1: valid=0.471, reversed=0.941
> # S8 Overlap F1: avoid=0.471, drink=0.588
> # S4 Spearman: A=1.00, B=0.00
> # S15 Meta-correlation: 0.50
> ```

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Trùng từ cao $\neq$ dịch đúng:** `Overlap F1` vọt từ `0.471` lên `0.941` khi xóa mất `"not"` chỉ vì 8/9 từ vẫn y hệt câu mẫu **(S2–S3)**.
- **Độ đo học sâu cũng có thể sập bẫy đảo nghĩa:** `COMET-QE` dùng mạng nơ-ron đa ngữ nhưng trên DEMETR (Karpinska et al., 2022) vẫn chấm *"Murray won..."* cao điểm hơn *"Murray lost..."* trước câu nguồn tiếng Đức *"Murray verlor..."* **(S9)**.
- **Phân biệt Meta-evaluation và Meta-correlation (`Meta-Judge`):** *Meta-evaluation* hỏi *"Điểm của độ đo có khớp với điểm người chấm từng câu dịch không?"* **(S3–S4)**; còn *meta-correlation* trong Eigler et al. (2026) đứng cao hơn một tầng để hỏi *"Thứ tự chọn độ đo tốt nhất A/B/C trên dữ liệu tổng hợp có khớp với thứ tự chọn độ đo trên dữ liệu người chấm không?"* **(S13, S15)**.
- **Chỉnh sửa ít ký tự $\neq$ lỗi nhẹ:** tính hợp lệ của nhãn sụp đổ mỗi khi đổi/xóa đúng một từ (`not`, `avoid -> drink`, `lost -> won`) lại làm đảo ngược thông điệp **(S8, S17)**.
- **Thành công ở một bộ dữ liệu không bảo chứng cho bộ khác:** mức đồng thuận `0.956` trên Czech CUS-QA đi kèm với sự sụp đổ xuống `0.043` trên RoSE summarization và `0.032` trên En→Hausa WMT21 **(S16)**.

## Tóm tắt

- Chuẩn đánh giá bằng người tốn kém theo tuyến tính (`1.000 × 10 = 10.000` lượt; `22.000` nhãn trong RoSE) và dễ dao động khi bỏ ngoại lai (`BLEU` tụt `0.85 -> 0.58`) **(S4–S6)**.
- Ba hướng kiểm thử tổng hợp soi vào ba góc độ: **Nhiễu có kiểm soát** (`CheckLists`, `DEMETR`) xem độ đo có giảm điểm khi gặp lỗi cố ý **(S7–S9)**; **So sánh điểm neo** quy đổi mẫu mới về thang `1–5` qua so cặp với mẫu người đã chấm **(S10–S12)**; **Meta-Judge** kiểm tra thứ tự chọn độ đo tốt nhất có giữ nguyên không **(S13–S16)**.
- Khoảng cách quá lớn giữa các bộ chuẩn (`0.956` Czech QA so với `0.043` RoSE và `0.032` En→Ha WMT21) thúc đẩy nghiên cứu kiểm chứng **tính hợp lệ nhãn**, **độ phủ lỗi** và **khả năng chuyển giao** đối chiếu với **WMT MQM** **(S16–S18)**.

## Câu hỏi ôn tập và câu hỏi vấn đáp có thể gặp

1. **Ở Slide 2 và Slide 8, vì sao Overlap F1 chấm `0.941` cho bản dịch đảo ngược nghĩa và tăng từ `0.471` lên `0.588` khi thay `avoid` bằng `drink`?**
2. **Siêu đánh giá (meta-evaluation) là gì, và hai nghiên cứu Mathur et al. (ACL 2020) cùng Liu et al. (ACL 2023) chỉ ra những điểm yếu nào của chuẩn đánh giá con người?**
3. **So sánh Perturbation CheckLists (Sai et al., 2021) và DEMETR (Karpinska et al., 2022). Thí nghiệm của DEMETR phát hiện lỗi đáng chú ý nào ở `COMET-QE` so với `BLEURT` và `BERTScore`?**
4. **Lần theo quy trình Hướng II (Hu et al., ACL 2025) trên Slide 11–12 để giải thích vì sao bản tóm tắt doanh thu tổng hợp nhận điểm ước lượng `3/5` mà không cần người chấm trực tiếp thang 1–5.**
5. **Phân biệt hai bảng xếp hạng được đối chiếu bằng "meta-correlation" trong Eigler, Libovický & Hurych (2026) trên Slide 13–15.**
6. **Vì sao Czech CUS-QA (`0.956`) đồng thuận cao còn RoSE (`0.043`) và En→Ha WMT21 (`0.032`) gần như bằng không, và điều này cảnh báo gì khi dùng chuẩn tổng hợp để chọn độ đo?**
7. **Phát biểu ba khoảng trống nghiên cứu ở Slide 17 (*label validity*, *error coverage*, *transfer*) kèm một ví dụ cụ thể cho mỗi mục.**
8. **Vì sao kế hoạch nghiên cứu ở Slide 18 kết hợp chú thích *WMT MQM* có sẵn với các chỉnh sửa do luật và LLM sinh ra?**

> [!question]- Đáp án ngắn
> 1. `Overlap F1` chỉ đếm số từ trùng bề mặt mà không hiểu phủ định hay vai trò ngữ nghĩa: giữ nguyên mọi từ trừ `"not"` cho `8` từ khớp trên trung bình `(9+8)/2`, tức `16/17 = 0.941`; đổi `"avoid"` thành `"drink"` lại khớp thêm từ `"drink"` trong `"not to drink alcohol"`, kéo số từ trùng từ `4` lên `5` (`10/17 = 0.588`) **(S2, S8)**.
> 2. **Siêu đánh giá** đo sự đồng thuận (như tương quan Spearman) giữa độ đo tự động và điểm của người **(S3–S4)**. Liu et al. (2023) cho thấy chi phí khổng lồ (`22.000` nhãn RoSE trên `28` hệ thống), còn Mathur et al. (2020) chứng minh tương quan của BLEU tụt từ **`0.85` xuống `0.58`** khi bỏ hệ thống ngoại lai — và một con số tổng hợp không cho biết độ đo bỏ sót loại lỗi nào **(S6)**.
> 3. **Perturbation CheckLists** đối chiếu mức giảm điểm với mức phạt của người, còn **DEMETR** đo tỷ lệ vượt qua (`score(gốc) > score(nhiễu)`) **(S7)**. Trên Slide 9, khi đảo `"lost"` thành `"won"` so với câu nguồn `"verlor"`, `BLEURT` và `BERTScore` bắt được nhưng **`COMET-QE (Source, Pert) > COMET-QE (Source, MT)`** **(S9)**.
> 4. Hai chỉnh sửa sự kiện (`20% -> 25%`, `50 -> 500`) biến bản tham chiếu thành một bản tóm tắt tổng hợp mới **(S11)**. Đem so cặp bằng LLM với các bản neo có sẵn nhãn người: thắng neo `2/5`, hòa neo `3/5` (1 thắng, 1 thua ở hai neo khác nhau) và thua neo `4/5` → suy ra điểm **`3/5`** **(S12)**.
> 5. Xếp hạng 1 sắp thứ tự **các độ đo đánh giá** dựa trên độ khớp với **nhãn chất lượng con người**; xếp hạng 2 sắp thứ tự **chính các độ đo đó** theo mức khớp với **cấp hư hại tổng hợp (`0..5`)** (càng ít hư hại càng cao điểm). Trên Slide 15, `C > B > A` so với `B > C > A` đảo chỗ hai độ đo đứng đầu nên meta-correlation đạt **`0.50`** **(S13–S15)**.
> 6. Khả năng sinh lỗi tổng hợp không đồng đều giữa các tác vụ, ngôn ngữ và mô hình giám khảo (`0.956` trên Czech CUS-QA đối lập với `0.043` trên RoSE và `0.032` trên En→Ha) **(S16)**. Vì vậy không thể mặc nhiên tin một bộ kiểm thử tổng hợp sẽ giữ nguyên thứ tự chọn độ đo trên bài toán mới nếu chưa kiểm chứng chuyển giao **(S17–S18)**.
> 7. **Label validity:** sửa nhỏ về mặt chữ có thể gây lỗi ngữ nghĩa cực nặng (xóa `"not"` đảo ngược nghĩa). **Error coverage:** nhiễu tổng hợp hay bỏ sót lỗi tinh vi có thật của LLM (như biến tương quan thành nhân quả). **Transfer:** bộ tổng hợp có thể chọn độ đo B thay vì C dù con người ưu tiên C **(S15, S17)**.
> 8. Chỉnh sửa theo luật và LLM kiểm thử có kiểm soát khả năng phát hiện từng loại lỗi, trong khi **WMT MQM** cung cấp lỗi dịch thật được con người gắn nhãn và chấm mức nghiêm trọng — giúp kiểm chứng xem kiểm thử tổng hợp có chọn cùng độ đo như chuẩn người MQM hay không **(S18)**.

## Tài liệu tham khảo

- Slide seminar: `Evaluating the Reliability of NLP Metrics Using Synthetic Data` (tài liệu giảng dạy nội bộ, slide 1–20; tài liệu môn học riêng tư, không công bố).
- Mathur, Baldwin và Cohn (ACL 2020). *Tangled up in BLEU: Reevaluating the Evaluation of Automatic Machine Translation Evaluation Metrics*.
- Sai et al. (EMNLP 2021). *Perturbation CheckLists for Evaluating NLG Evaluation Metrics*.
- Karpinska et al. (EMNLP 2022). *DEMETR: Diagnosing Evaluation Metrics for Translation*.
- Liu et al. (ACL 2023). *Revisiting the Gold Standard: Grounding Summarization Evaluation with Robust Human Evaluation*.
- Hu et al. (ACL 2025). *A Dual-Perspective NLG Meta-Evaluation Framework with Automatic Benchmark and Better Interpretability*.
- Eigler, Libovický và Hurych (ACL SRW 2026). *LLM as a Meta-Judge: Synthetic Data for NLP Evaluation Metric Validation*.

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
