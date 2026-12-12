---
title: Seminar Multi-Hop QA — Truy xuất và Tích hợp Bằng chứng cho Hỏi đáp Đa bước (Multi-Hop QA)
note_id: natural-language-processing-research-seminars-retrieval-evidence-multi-hop-qa
lang: vi
type: article
order: 202
sources:
  - Retrieval and evidence integration for multi-hop question answering (local teaching source) (slides 1–20)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 601c6c35f728
tags:
  - natural-language-processing
  - seminar
  - nlp
  - rag
  - multi-hop-qa
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bài thuyết trình seminar của nhóm `Retrieval and evidence integration for multi-hop question answering (local teaching source)` (20 slide), tóm tắt mô hình **CIRAG** (Wei et al., ACL 2026) và đề xuất kế hoạch dự án về tinh chỉnh bằng chứng có chọn lọc (selective evidence refinement). Ký hiệu như **(S12)** dẫn đến slide 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài thuyết trình theo đúng thứ tự slide, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** chứa phần giải thích thêm, định nghĩa chính thức các độ đo, bối cảnh so sánh và mã nguồn chạy được để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide seminar, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Bài seminar (`Multi-Hop QA`) khảo sát bài toán truy xuất và tích hợp bằng chứng cho **hỏi đáp đa bước (multi-hop question answering — QA)**, tập trung vào framework **CIRAG** (Wei et al., ACL 2026) và một đề xuất dự án tiếp nối về **tinh chỉnh bằng chứng có chọn lọc (selective evidence refinement)** **(S1)**. Bài trình bày mở đầu bằng một câu hỏi gợi mở cụ thể: *"Where was the writer An's mother born?"* (`An --mother--> ? --born in--> ?`), đặt vấn đề điều gì xảy ra khi không có một đoạn văn đơn lẻ nào trong kho tài liệu chứa toàn bộ câu trả lời **(S1)**. Xuyên suốt năm phần — **Vấn đề (Problem)** **(S2–S4)**, **Các hướng tiếp cận (Approaches)** **(S5–S8)**, **Dữ liệu (Data)** **(S9–S10)**, **CIRAG** **(S11–S15)**, và **Kế hoạch dự án (Project plan)** **(S16–S20)** — bộ slide chẩn đoán vì sao truy xuất một lần (one-shot) và truy xuất bộ ba tham lam gặp khó khăn trên câu hỏi nhiều nhánh hoặc có điều kiện thời gian, giải thích cách CIRAG kết hợp xây dựng–tích hợp lặp với cơ chế lùi đa độ mịn (multi-granularity fallback), đồng thời đề xuất nghiên cứu thực nghiệm về việc chỉ mở rộng những sự kiện còn mơ hồ thay vì mở rộng toàn bộ tập bằng chứng.

**Mục tiêu học tập.** Sau khi học xong ghi chú này, bạn có thể:

- Giải thích vì sao mô hình ngôn ngữ cần truy xuất tri thức ngoài và phân biệt câu hỏi **đơn bước (single-hop)**, **đa bước bắc cầu (multi-hop bridge)** và **đa bước so sánh (multi-hop comparison)** **(S2–S3)**.
- Đối chiếu **one-shot RAG**, **RAG lặp theo đoạn văn (iterative passage-based RAG)** (IRCoT, Iter-RetGen) và **RAG lặp dựa trên bộ ba (triple-based iterative RAG)** (KiRAG), đồng thời phân tích hai nút thắt: **mở rộng đơn đường tham lam (greedy single-path expansion)** và **lệch pha giữa độ mịn và nhu cầu ngữ cảnh (granularity-demand mismatch)** **(S5–S8)**.
- Mô tả ba bộ benchmark đánh giá (**HotpotQA**, **2WikiMultiHopQA**, **MuSiQue-Ans**) cùng cách chấm điểm câu trả lời và đoạn văn hỗ trợ **(S9–S10)**.
- Theo dõi toàn bộ pipeline của **CIRAG**: **Iterative Construction–Integration (ICI)** có lưu nguồn gốc (provenance), **Adaptive Cascaded Multi-Granularity Generation (ACMG)**, và **Trajectory Distillation (TD)** **(S11–S15)**.
- Trình bày giả thuyết **mở rộng sự kiện có chọn lọc (selective fact expansion)**, thiết lập đánh giá có kiểm soát (`EM`, token `F1`, `Recall@3/5`, tokens/calls, độ trễ), phân loại lỗi và liên hệ với **MEGRAG** và **GroundRAG** **(S16–S19)**.

## 1. Phát biểu bài toán và Động lực

### 1.1 Vì sao mô hình ngôn ngữ cần truy xuất?

Mô hình ngôn ngữ lưu trữ tri thức trong tham số từ quá trình tiền huấn luyện, nhưng bằng chứng bên ngoài giúp chúng trả lời các câu hỏi vượt quá bộ nhớ của mô hình **(S2)**:

- **Tri thức tham số (Parametric knowledge):** Các sự kiện đã học nằm trong trọng số mô hình có thể **không đầy đủ** hoặc **lỗi thời** **(S2)**.
- **Tri thức bên ngoài (External knowledge):** Bằng chứng truy xuất từ kho tài liệu ngoài có thể được **cập nhật** và **kiểm tra** trực tiếp **(S2)**.

Multi-hop QA đặc biệt quan trọng trong các lĩnh vực đòi hỏi nhiều tri thức nơi một mẩu thông tin đơn lẻ là chưa đủ **(S2)**:

- **Nghiên cứu:** Kết nối các phát hiện nằm rải rác ở nhiều bài báo.
- **Hỏi đáp pháp lý (Legal QA):** Kết hợp quy định chung và các ngoại lệ.
- **Trợ lý tri thức:** Liên kết chính sách nội bộ với các báo cáo.

Do đó, thách thức cốt lõi là **tìm đúng và kết hợp đúng bằng chứng** xuyên suốt nhiều tài liệu (Lewis et al., 2020; Wei et al., 2026, §1) **(S2)**.

### 1.2 Hỏi đáp Đơn bước và Đa bước

Các câu hỏi khác nhau ở chỗ chúng cần một sự kiện trực tiếp, một chuỗi suy luận nối tiếp hay nhiều nhánh bằng chứng song song **(S3)**:

| Dạng bài toán | Câu hỏi minh họa | Cấu trúc bằng chứng | Đáp án |
| :--- | :--- | :--- | :--- |
| **Single-hop (Đơn bước)** | Who is An's mother? | `An --mother--> Binh` | Binh |
| **Multi-hop / Bridge (Bắc cầu)** | Where was An's mother born? | `An --mother--> Binh --born in--> Hue` | Hue |
| **Multi-hop / Comparison (So sánh)** | Were An's and Mai's mothers born in the same city? | Nhánh 1: `An --mother--> Binh --born in--> Hue`; Nhánh 2: `Mai --mother--> Lan --born in--> Hanoi` | No |

Điểm then chốt là **một bước suy luận (reasoning hop) không nhất thiết tương ứng với một vòng truy xuất (retrieval round)** (Trivedi et al., 2023; Wei et al., 2026, §1) **(S3)**. Hai sự kiện có thể tình cờ nằm trong cùng một đoạn văn (chỉ cần một vòng truy xuất cho hai bước suy luận), hoặc một bước suy luận có thể cần nhiều lần truy xuất nếu truy vấn ban đầu chưa tìm ra đúng tài liệu.

### 1.3 Định nghĩa bài toán chính thức và Phạm vi

Seminar định nghĩa multi-hop QA trong bối cảnh **truy xuất miền mở có kiểm soát (controlled, open-domain retrieval setting)** (Wei et al., 2026, §3.1) **(S4)**:

- **Đầu vào:** Một câu hỏi ngôn ngữ tự nhiên $q$ và một kho tài liệu tĩnh $D$ **(S4)**.
- **Đầu ra:** Một câu trả lời thực tế ngắn $\hat{a}$ do hệ thống QA sinh ra **(S4)**:

$$\hat{a} = f(q, D)$$

Trong ví dụ minh họa, với $q = \text{``Where was An's mother born?''}$ và các đoạn văn trong kho *"An's mother is Binh."* và *"Binh was born in Hue."*, đầu ra mong muốn là $\hat{a} = \text{``Hue''}$ **(S4)**.

**Phạm vi dự án đề xuất** cố định bốn giới hạn **(S4)**:

- Chỉ xử lý **văn bản tiếng Anh**.
- **Bằng chứng đa tài liệu** (các sự kiện nằm rải rác ở nhiều đoạn).
- **Câu trả lời thực tế ngắn** (cho phép chấm điểm chuẩn hóa bằng Exact Match và token F1).
- **Không tìm kiếm web trực tiếp hay QA đa phương thức** (kho tài liệu $D$ cố định và khép kín khi đánh giá).

## 2. Các hướng tiếp cận hiện có và Nút thắt

### 2.1 One-Shot RAG

**One-shot RAG** (truy xuất một lần rồi trả lời; Lewis et al., 2020) đưa câu hỏi gốc $q$ vào bộ truy xuất để lấy top-$k$ đoạn văn, sau đó đưa $q$ cùng các đoạn văn đó cho LLM để sinh câu trả lời ngắn **(S5)**.

Xét $q = \text{``Where was An's mother born?''}$ với hai đoạn văn then chốt **(S5)**:

- **Đoạn A (dễ được truy xuất):** *"An's mother is Binh."* — chia sẻ các từ khóa và tín hiệu ngữ nghĩa (`An`, `mother`) với $q$.
- **Đoạn B (có thể bị bỏ sót):** *"Binh was born in Hue."* — **có thể bị bỏ sót vì truy vấn gốc không hề nhắc tới Binh** **(S5)**.

Do **thực thể bắc cầu (bridge entity)** trung gian (`Binh`) chưa được biết tại thời điểm truy xuất, một lượt tìm kiếm duy nhất theo $q$ thường bỏ lỡ tài liệu của bước thứ hai (Trivedi et al., 2023) **(S5)**.

### 2.2 Iterative RAG (IRCoT và Iter-RetGen)

**Iterative RAG** giải quyết vấn đề thiếu thực thể bắc cầu bằng vòng lặp **truy xuất–suy luận–lặp lại (retrieve–reason–repeat)**, trong đó các sự kiện mới phát hiện sẽ dẫn đường cho vòng truy xuất tiếp theo **(S6)**:

1. Truy vấn ban đầu (`An's mother's birthplace`) $\to$ **Truy xuất** các đoạn về `An`.
2. **Suy luận** từ văn bản vừa lấy $\to$ rút ra `Mother = Binh`.
3. Tạo truy vấn kế tiếp (`Binh's birthplace`) $\to$ **Truy xuất** các đoạn mới $\to$ **Suy luận lại** với ngữ cảnh đã tích lũy **(S6)**.

Hai phương pháp tiêu biểu được trích dẫn gồm **(S6)**:

- **IRCoT** (Trivedi et al., 2023): đan xen truy xuất với suy luận chuỗi tư duy (chain-of-thought), dùng từng câu suy luận sinh ra làm truy vấn truy xuất tiếp theo.
- **Iter-RetGen** (Shao et al., 2023): dùng phản hồi sinh ra ở vòng trước của mô hình để định hình truy vấn truy xuất kế tiếp.

Mặc dù RAG lặp **khôi phục được các sự kiện bị thiếu**, hạn chế chính của nó là **các đoạn văn không liên quan có thể tích tụ dần** qua nhiều vòng, làm nhiễu cửa sổ ngữ cảnh của LLM bởi thông tin gây xao nhãng (Wei et al., 2026, §2.1) **(S6)**.

### 2.3 Triple-Based Iterative RAG (KiRAG)

**RAG lặp dựa trên bộ ba (triple-based iterative RAG)**, tiêu biểu là **KiRAG** (Fang et al., 2025; Wei et al., 2026, §2.2), biểu diễn tường minh các quan hệ và lọc bớt ngữ cảnh gây nhiễu trước khi suy luận **(S7)**.

Với đoạn văn nguồn *"An is a writer. His mother is Binh. An received award X."*, bước trích xuất phân rã câu thành các bộ ba `(subject, relation, object)` **(S7)**:

- `(An, has mother, Binh)` — **được chọn** vì liên quan đến câu hỏi.
- `(An, works as, writer)` — bị lọc bỏ vì gây nhiễu.
- `(An, received, award X)` — bị lọc bỏ vì gây nhiễu.

Từ bộ ba được chọn, KiRAG dựng **chuỗi tri thức (knowledge chain)** `An --mother--> Binh --born in--> ?`, phát hành truy vấn nhắm tới thực thể đuôi còn thiếu và hoàn tất chuỗi `An --mother--> Binh --born in--> Hue` **(S7)**. Như vậy, **trích xuất tạo ra các bộ ba, còn chọn lọc giữ lại những sự kiện liên quan tới câu hỏi** **(S7)**.

### 2.4 Hai thách thức cốt lõi trong truy xuất đa bước

Dù các phương pháp lặp và dựa trên bộ ba đã tiến bộ đáng kể, Wei et al. (2026, §1, Fig. 1, §3.4) chỉ ra hai dạng lỗi nghiêm trọng **(S8)**:

1. **Mở rộng đơn đường tham lam (Greedy single-path expansion):** Trên câu hỏi so sánh (*"Same birthplace for both mothers?"*), việc chỉ mở rộng một chuỗi suy luận (`An --mother--> Binh --born in--> Hue`) mà bỏ qua hoặc cắt tỉa nhánh song song (`Mai --mother--> Lan --born in--> ?`) dẫn đến **nguy cơ so sánh không đầy đủ** **(S8)**.
2. **Lệch pha độ mịn–nhu cầu (Granularity-demand mismatch):** Khi trả lời *"Where did Binh live before 2010?"*, câu nguồn *"Binh lived in Hanoi before 2010, then moved to Hue."* có thể bị nén thành hai bộ ba trần `(Binh, lived in, Hanoi)` và `(Binh, lived in, Hue)`. Dù bộ ba *có thể* mã hóa thời gian, **quá trình trích xuất trong ví dụ này đã làm rơi mất điều kiện thời gian đó**, khiến hai đáp án ứng viên không thể phân biệt ở mức bộ ba **(S8)**.

> [!note] Bổ sung (Supplementary) — Vì sao hai thách thức này tương tác với nhau
> Mở rộng đường đi tham lam là lỗi **độ phủ / lập kế hoạch (recall/planning)** (bỏ sót một nhánh khi truy xuất), trong khi lệch pha độ mịn–nhu cầu là lỗi **biểu diễn / điều kiện (representation/conditioning)** (làm mất các từ bổ nghĩa như mốc thời gian, phủ định hoặc số lượng khi nén văn xuôi thành bộ ba `(s, r, o)`). Chỉ khắc phục một phía sẽ khiến hệ thống vẫn mong manh trên các benchmark đa bước phức tạp như MuSiQue và 2WikiMultiHopQA.

## 3. Bộ dữ liệu Benchmark và Đánh giá

### 3.1 HotpotQA, 2WikiMultiHopQA và MuSiQue-Ans

Bài seminar đánh giá trên **1.000 câu hỏi tập dev tiếng Anh cho mỗi benchmark**, lấy từ các tập con đánh giá của **HippoRAG 2** (Yang et al., 2018; Ho et al., 2020; Trivedi et al., 2022) **(S9)**:

| Benchmark | Kho văn bản nguồn | Dạng câu hỏi | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| **HotpotQA** | Wikipedia | Câu hỏi bắc cầu và so sánh | Tìm thực thể trung gian hoặc so sánh hai nhánh bằng chứng |
| **2WikiMultiHopQA** | Wikipedia và Wikidata | Suy luận qua nhiều quan hệ và câu hỏi so sánh | Kết nối sự kiện qua nhiều thực thể trước khi trả lời hoặc so sánh |
| **MuSiQue-Ans** | Wikipedia | Câu hỏi hai, ba và bốn bước | Nghiên cứu lỗi khi số bước suy luận tăng lên |

Trên cả ba benchmark, **các đoạn văn gây nhiễu (distractor passages) và thực thể mơ hồ** khiến việc tìm đúng bằng chứng trở nên khó khăn, và **mỗi bộ dữ liệu đều cung cấp đáp án tham chiếu cùng nhãn cho các đoạn văn hỗ trợ** để đánh giá đồng thời cả truy xuất lẫn QA **(S9)**.

### 3.2 Cấu trúc bên trong một ví dụ HotpotQA

Để minh họa cấu trúc dữ liệu và cách chấm điểm, seminar phân tích một mẫu câu hỏi so sánh (đã diễn giải lại) từ HotpotQA **(S10)**:

- **Câu hỏi:** *"Was Press for Truth released before Chasing Coral?"*
- **Các đoạn văn trong mẫu dữ liệu (tổng cộng 10 đoạn, gồm 8 đoạn gây nhiễu):**
  - *Press for Truth:* *"A documentary film from 2006."*
  - *Chasing Coral:* *"Released in 2017."*
- **Nhãn tham chiếu:**
  - **Đáp án tham chiếu:** `Yes`
  - **Các đoạn văn hỗ trợ:** `Press for Truth`, `Chasing Coral`

Quá trình đánh giá chấm cả **câu trả lời cuối cùng** (EM / token F1) lẫn **việc bộ truy xuất có tìm đủ cả hai đoạn hỗ trợ hay không** (Recall@k) **(S10)**.

> [!note] Bổ sung (Supplementary) — Vai trò của 8 đoạn gây nhiễu trong thiết lập distractor và open-domain
> Trong thiết lập distractor nguyên bản của HotpotQA, 2 đoạn văn đúng (gold paragraphs) được trộn cùng 8 đoạn gây nhiễu có độ trùng lặp từ vựng cao. Ở thiết lập truy xuất miền mở mà HippoRAG 2 và CIRAG sử dụng, bộ truy xuất tìm kiếm trên một kho đoạn văn hợp nhất lớn dựng từ các tài liệu đó — do vậy độ trùng từ vựng từ các thực thể gây nhiễu (ví dụ các phim tài liệu khác hoặc những người khác tên Binh) dễ tạo ra nhiều dương tính giả nếu việc liên kết và lọc đa bước không chính xác.

## 4. Kiến trúc CIRAG

### 4.1 Tổng quan cấp cao: Vì sao chọn CIRAG

Seminar chọn **CIRAG** (Wei et al., 2026, Fig. 2, §§3.2–3.5) làm điểm xuất phát vì CIRAG **giữ được sự kiện từ nhiều nhánh** và **truy vết mỗi sự kiện đã chọn về lại đúng nguồn gốc của nó** **(S11)**. Kiến trúc gồm hai giai đoạn chính **(S11)**:

1. **ICI (Iterative Construction–Integration):** Luân phiên giữa **Construction** (xây dựng tập bộ ba ứng viên từ các đoạn văn truy xuất được) và **Integration** (chọn các bộ ba cốt lõi trên nhiều nhánh và lập kế hoạch truy vấn kế tiếp) cho đến khi truy vấn kế tiếp rỗng hoặc đạt giới hạn số vòng.
2. **ACMG (Adaptive Cascaded Multi-Granularity Generation):** Sinh câu trả lời cuối cùng từ các vùng bằng chứng liên kết được sắp xếp từ mức mịn đến thô: **Triples $\to$ Sentences $\to$ Passages**.

Đối với kế hoạch nghiên cứu của nhóm, thiết kế mô-đun này rất thuận lợi vì **có thể giữ cố định tập sự kiện do ICI chọn để khảo sát xem khi nào bộ sinh ở hạ nguồn thực sự cần thêm ngữ cảnh** **(S11)**.

```mermaid
flowchart LR
  Q["Question / Next Query"] --> C["ICI Construction: Retrieve Top-K, Extract Triples, Rerank Top-N"]
  C --> I["ICI Integration: Discriminator Selects Core Triples + Next Query"]
  I -->|"Next query (up to 4 rounds)"| Q
  I -->|"Empty query or max rounds"| T["ACMG Level 1: Triples"]
  T -->|"Refusal"| S["ACMG Level 2: Sentences"]
  S -->|"Refusal"| P["ACMG Level 3: Passages"]
  T -->|"Answer"| A["Final Answer"]
  S -->|"Answer"| A
  P -->|"Answer or fallback"| A
```

### 4.2 Iterative Construction–Integration (ICI): Giai đoạn Construction

Ở mỗi vòng truy xuất, giai đoạn **Construction** xây dựng tập bộ ba ứng viên gọn nhẹ đồng thời bảo toàn đầy đủ **nguồn gốc (provenance)** (Wei et al., 2026, §3.3, App. A.1, B.4, §5.5) **(S12)**:

1. **Retrieve (Truy xuất):** Lấy **top-$K$ đoạn văn** cho truy vấn hiện tại ($K = 10$ trong bài báo).
2. **Split & extract (Tách & trích xuất):** Tách đoạn văn thành các câu, nhận diện thực thể và trích xuất các bộ ba `(subject, relation, object)`.
3. **Rerank (Xếp hạng lại):** Chấm điểm các bộ ba theo **độ tương đồng với truy vấn**.
4. **Select (Chọn lọc):** Giữ lại **top-$N$ bộ ba ứng viên** ($N = 30$ trong bài báo).

Ví dụ, từ câu *"An is a writer. His mother is Binh."*, hệ thống thu được các bộ ba ứng viên `(An, has mother, Binh)` và `(An, works as, writer)`. Quan trọng hơn cả, CIRAG duy trì ánh xạ nguồn gốc hai chiều **triple $\leftrightarrow$ source sentence $\leftrightarrow$ source passage**, cho phép mở rộng ngữ cảnh chính xác về sau khi sinh câu trả lời **(S12)**.

### 4.3 Iterative Construction–Integration (ICI): Giai đoạn Integration

Giai đoạn **Integration** đưa **câu hỏi gốc + các bộ ba ứng viên hiện tại + lịch sử tích hợp** vào một **Knowledge Discriminator** (Wei et al., 2026, §3.3, Eqs. 1–4, Fig. 11) **(S13)**.

Xét câu hỏi so sánh *"Were An's and Mai's mothers born in the same city?"* **(S13)**:

- **Vòng 1 (Giữ cả hai nhánh):** Thay vì tham lam chỉ mở rộng nhánh của `An`, bộ tích hợp giữ lại cả `An --mother--> Binh` lẫn `Mai --mother--> Lan`, rồi phát sinh truy vấn gộp tiếp theo: *"Where were Binh and Lan born?"*
- **Vòng 2 (Tích hợp với lịch sử):** Từ các ứng viên mới xây dựng, hệ thống ghép `Binh --born in--> Hue` và `Lan --born in--> Hanoi` với lịch sử Vòng 1. Vì `Hue != Hanoi`, bằng chứng đã đủ và quá trình truy xuất dừng lại.

Tại mỗi bước, Knowledge Discriminator xuất ra ba thành phần có cấu trúc: một **chuỗi suy luận (reasoning trace)**, tập **sự kiện cốt lõi (core facts)** cập nhật, và **truy vấn tiếp theo (next query)**. Vòng lặp dừng khi **truy vấn tiếp theo rỗng** hoặc sau tối đa **4 vòng** **(S13)**.

### 4.4 Adaptive Cascaded Multi-Granularity Generation (ACMG)

Sau khi ICI kết thúc, **ACMG** xử lý tình trạng lệch pha độ mịn–nhu cầu bằng một chuỗi lùi ba tầng (Wei et al., 2026, §3.4, Eqs. 5–6, Fig. 12) **(S14)**:

$$\text{Triples (Compact facts)} \xrightarrow{\text{Refusal}} \text{Sentences (Local context)} \xrightarrow{\text{Refusal}} \text{Passages (Broader context)}$$

Với câu hỏi *"Where did Binh live before 2010?"*, kho bộ ba chứa `(Binh, lived in, Hanoi)` và `(Binh, lived in, Hue)`, vốn làm mất điều kiện thời gian. Nhận thấy các bộ ba chưa đủ căn cứ, mô hình phát ra một **tín hiệu từ chối (refusal)**, kích hoạt mở rộng sang **tập câu liên kết** (*"Binh lived in Hanoi before 2010, then moved to Hue."*), từ đó trả lời đúng là `Hanoi` **(S14)**.

Quy tắc quyết định của ACMG **(S14)**:

- Sử dụng **tập nguồn liên kết** (từ provenance của ICI) ở từng cấp độ.
- **Trả về câu trả lời đầu tiên không phải là từ chối (non-refusal).**
- **Nếu mọi cấp độ đều từ chối, trả về đầu ra ở mức đoạn văn (passage-level output).**
- Lưu ý quan trọng trên slide: **nếu mô hình trả lời quá sớm** (không từ chối ở mức bộ ba dù thiếu điều kiện ràng buộc), **nó có thể trả về câu trả lời thiếu điều kiện hoặc sai** **(S14)**.

### 4.5 Chưng cất quỹ đạo (Trajectory Distillation — TD)

Để một LLM cục bộ cỡ vừa có thể đóng vai trò Knowledge Discriminator chính xác mà không phụ thuộc mô hình đám mây lớn khi suy luận, CIRAG áp dụng **Trajectory Distillation** (Wei et al., 2026, §§3.5, 4.3; Tables 1–2) **(S15)**:

- **Mô hình giáo viên (Teacher):** `Qwen-max` sinh **3.000 quỹ đạo (trajectories)** ghi lại các **quyết định và quan sát** theo từng bước.
- **Mô hình học sinh (Student):** `Qwen2.5-7B + LoRA` được tinh chỉnh trên tập quỹ đạo đó.
- **Mục tiêu học:**
  1. Chuỗi suy luận (Reasoning trace)
  2. Tập bộ ba cốt lõi (Core triple set)
  3. Truy vấn bước tiếp theo (Next-hop query)
- **Kết quả công bố trong bài báo (MuSiQue F1 với Qwen2.5-7B):** Tăng từ **33.1** (không có TD) lên **40.9** (CIRAG đầy đủ), tức tăng **+7.8 điểm** **(S15)**.

Từ đây nảy sinh câu hỏi mở trung tâm của bài seminar: *một khi bộ tích hợp đã chọn xong các sự kiện, làm thế nào để biết chính xác sự kiện nào cần thêm ngữ cảnh?* **(S15)**

## 5. Đề xuất tinh chỉnh bằng chứng và Kế hoạch dự án

### 5.1 Câu hỏi nghiên cứu: Mở rộng sự kiện có chọn lọc

Thay vì nâng cấp *toàn bộ* các sự kiện đã chọn từ bộ ba lên câu hoặc đoạn văn mỗi khi ACMG từ chối, dự án đề xuất **tinh chỉnh bằng chứng có chọn lọc (selective evidence refinement)**: kiểm tra xem việc mở rộng **chỉ một phần còn mơ hồ** trong bằng chứng đã chọn có thể giải quyết nhập nhằng với chi phí token thấp hơn hay không **(S16)**.

Xét câu hỏi *"Where did An's mother live before 2010?"* **(S16)**:

1. **Các sự kiện đã chọn (bằng chứng gọn nhẹ):**
   - `An -> mother -> Binh`
   - `Binh -> lived in -> Hanoi`
   - `Binh -> lived in -> Hue`
2. **Chi tiết còn thiếu:** Cả `Hanoi` lẫn `Hue` đều phù hợp với các bộ ba; điều kiện `before 2010` bị thiếu.
3. **Bước tiếp theo khả dĩ:** **Giữ nguyên** `An -> mother -> Binh` ở dạng bộ ba gọn nhẹ (vì không hề mơ hồ), và **chỉ mở rộng các sự kiện `lived in` đang mơ hồ** về câu nguồn liên kết của chúng (*"Binh lived in Hanoi before 2010, then moved to Hue."*) $\to$ Đáp án: `Hanoi` **(S16)**.

```mermaid
flowchart LR
  SF["Selected Triples + Provenance"] --> AMB{"Multiple answers still possible?"}
  AMB -->|"No (e.g. An -> mother -> Binh)"| KEEP["Keep Compact Triple"]
  AMB -->|"Yes (e.g. Hanoi vs. Hue before 2010)"| EXP["Expand Only Ambiguous Fact to Source Sentence"]
  KEEP --> GEN["Generate Grounded Answer"]
  EXP --> GEN
```

Đề xuất tổ chức hướng nghiên cứu quanh ba câu hỏi mở: **Thiếu thông tin gì? (What is missing?)** $\to$ **Nguồn nào có thể bổ sung? (Which source can help?)** $\to$ **Khi nào có thể dừng? (When can we stop?)**. Một tín hiệu kích hoạt tiềm năng để khảo sát là **liệu tập sự kiện hiện tại vẫn cho phép từ hai câu trả lời khác nhau trở lên hay không** — đồng thời nhấn mạnh rõ rằng **quy tắc quyết định cụ thể vẫn là bài toán mở** (dựa trên Wei et al., 2026, §3.4) **(S16)**.

### 5.2 Kế hoạch thực nghiệm, Baseline và Độ đo

Kế hoạch thực nghiệm đặt câu hỏi: *"Liệu có thể dùng ít ngữ cảnh hơn mà vẫn bảo toàn chất lượng câu trả lời?"* **(S17)**

**Các phương pháp so sánh** **(S17)**:

- **NativeRAG / IRCoT:** RAG một lượt và IRCoT giản lược làm baseline.
- **CIRAG (ACMG):** Chuỗi lùi đa độ mịn tham chiếu.
- **Fixed context:** Chỉ dùng bộ ba (cận dưới về chi phí ngữ cảnh).
- **Possible extension:** Mở rộng có chọn lọc — chỉ mở rộng ngữ cảnh cho các sự kiện được chọn/mơ hồ.

**Các độ đo đánh giá và lý do** **(S17)**:

| Độ đo | Ý nghĩa đánh giá |
| :--- | :--- |
| **EM / token F1** | Khớp chính xác chuẩn hóa và độ trùng lặp token câu trả lời |
| **Recall@3/5** | Tỷ lệ đoạn văn hỗ trợ chuẩn (gold passages) được truy xuất |
| **Tokens / calls** | Tải tính toán LLM trực tuyến (phải tính cả mọi bước kiểm tra và lời gọi thêm) |
| **Latency** | Thời gian xử lý trực tuyến trên mỗi câu hỏi |

**Thiết lập thực nghiệm có kiểm soát** (dựa trên Wei et al., 2026, §4) **(S17)**:

- **Biến kiểm soát:** So sánh khâu truy xuất bằng `Recall@3/5`; **tái sử dụng nguyên trạng đầu ra của ICI** cho cả ba biến thể sinh (`CIRAG (ACMG)`, `Fixed context`, `Possible extension`) để tách biệt tác động của khâu sinh khỏi dao động truy xuất; giữ cố định câu hỏi, kho văn bản và mô hình; tính **mọi bước kiểm tra và lời gọi LLM phát sinh** vào chi phí trực tuyến.
- **Kỷ luật chia dữ liệu:** Đánh giá trên các câu hỏi dev cố định (1.000 câu mỗi benchmark từ HippoRAG 2) với tập huấn luyện tách biệt; các tập test chính thức được giữ kín (held out).
- **Phần cứng và mô hình dự kiến:** `Qwen2.5-7B-Instruct-AWQ`, `BGE-small-en-v1.5`, chạy trên GPU `Kaggle 2xT4` **(S17)**.

> [!note] Bổ sung (Supplementary) — Định nghĩa chuẩn của EM, Token F1 và Recall@k
> Theo quy ước đánh giá chuẩn trong QA đa bước (HotpotQA / SQuAD):
> 1. **Chuẩn hóa văn bản:** Chuyển chữ thường, bỏ dấu câu, loại bỏ mạo từ tiếng Anh (`a`, `an`, `the`) và gộp khoảng trắng thừa.
> 2. **Exact Match (EM):** Bằng $1$ nếu $\text{norm}(\hat{a}) = \text{norm}(a^*)$, ngược lại bằng $0$.
> 3. **Token F1:** Gọi $P$ và $T$ là đa tập (multisets) các token của $\text{norm}(\hat{a})$ và $\text{norm}(a^*)$. Khi đó:
>
> $$\text{Recall}@k = \frac{|R_k \cap G|}{|G|}, \qquad \text{Precision} = \frac{|P \cap T|}{|P|}, \qquad \text{Recall} = \frac{|P \cap T|}{|T|}, \qquad F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$$
>
> trong đó $R_k$ là tập top-$k$ đoạn văn được truy xuất và $G$ là tập các đoạn văn hỗ trợ chuẩn (gold supporting passages).

### 5.3 Kế hoạch phân tích lỗi và quy kết nguyên nhân

Để tránh tinh chỉnh mù quáng, kế hoạch yêu cầu **kiểm tra các lỗi của CIRAG trước, sau đó mới thử nghiệm xem việc thêm ngữ cảnh có giải quyết được các lỗi phổ biến nhất hay không** **(S18)**:

- **Phân tích định lượng:**
  - **Chất lượng:** `EM` và `F1` phân rã theo bộ dữ liệu và loại câu hỏi (bridge vs. comparison, 2/3/4 bước).
  - **Hiệu năng:** Số token, số lời gọi LLM và độ trễ trên mỗi câu hỏi.
  - **Ablation:** So sánh chỉ dùng bộ ba với ACMG trên cùng tập sự kiện do ICI chọn.
- **Phân tích định tính (truy vết thất bại):**
  - **Thiếu bằng chứng (Missing evidence):** Lỗi ở khâu truy xuất hoặc trích xuất bộ ba (bộ sinh ở sau không thể sửa điều chưa từng được lấy lên).
  - **Ngộ nhận đủ bằng chứng (False sufficiency):** Mô hình chấp nhận một câu trả lời thiếu căn cứ hoặc thiếu điều kiện ngay ở mức bộ ba mà không phát tín hiệu từ chối.
  - **Ngữ cảnh thừa (Extra context):** Việc mở rộng độ mịn tiêu tốn thêm token nhưng không cải thiện chất lượng câu trả lời.

Mỗi câu trả lời — cả đúng lẫn sai — đều sẽ được truy vết ngược về **các đoạn văn đã truy xuất, các sự kiện đã chọn và ngữ cảnh đã sử dụng**, đặc biệt kiểm tra cả những trường hợp mô hình **trả lời đúng dù bằng chứng không đầy đủ** (đoán theo trí nhớ tham số hoặc ăn may) **(S18)**.

### 5.4 Các bước tiếp theo và Công trình liên quan (MEGRAG và GroundRAG)

Các mẫu lỗi quan sát được sẽ quyết định trực tiếp bước kỹ thuật tiếp theo **(S19)**:

- Nếu **thiếu đoạn văn nguồn** $\to$ kiểm tra và cải thiện truy xuất trước khi sửa khâu sinh.
- Nếu **một sự kiện mất điều kiện thời gian** $\to$ thử mở rộng *chỉ riêng sự kiện đó* ra câu nguồn.
- Nếu **mô hình chấp nhận một câu trả lời yếu** $\to$ nghiên cứu cách phát hiện bằng chứng chưa đủ.

Seminar đặt câu hỏi mở của mình (*"khi nào nên mở rộng một sự kiện"*) bên cạnh hai hệ thống đồng thời năm 2026 **(S19)**:

- **MEGRAG** (Bao et al., 2026): Bổ sung ngữ cảnh đa độ mịn **ngay trong mỗi bước truy xuất** (ở thượng nguồn khi tìm kiếm, thay vì chỉ ở khâu sinh cuối cùng).
- **GroundRAG** (Hao et al., 2026): **Kiểm tra và sửa chữa các bước suy luận** trong quá trình suy diễn.

Nhóm sẽ dựa trên kết quả phân rã lỗi thực tế để quyết định xem hướng mở rộng có chọn lọc có đáng theo đuổi sâu hơn hay không **(S19)**.

## 6. Bổ sung (Supplementary) — Mô phỏng Truy xuất Đa bước, Tinh chỉnh Chọn lọc và Chấm điểm

> [!note] Bổ sung (Supplementary) — Mô phỏng Python độc lập bằng thư viện chuẩn
> Đoạn mã dưới đây mô phỏng các ví dụ xuyên suốt của bài seminar (`An`, `Binh`, `Mai`, `Lan`) chỉ sử dụng thư viện chuẩn Python. Chương trình đối chiếu:
> 1. **Truy xuất một lần (one-shot)** với **ICI đa nhánh** trên câu hỏi so sánh (`Recall@k` và độ phủ nhánh).
> 2. **Chỉ dùng bộ ba (triples-only)**, **chuỗi lùi đầy đủ ACMG** và **mở rộng sự kiện có chọn lọc** trên ví dụ nhập nhằng thời gian (*"Where did An's mother live before 2010?"*), theo dõi số từ ngữ cảnh và số lần gọi LLM.
> 3. Cách tính **EM** và **token F1** chuẩn hóa.

```python
import re
from collections import Counter

# Corpus of passages with sentence-level and triple-level provenance
PASSAGES = {
    "p1": {
        "sentences": ["An is a writer.", "An's mother is Binh.", "An received award X."],
        "triples": [
            ("An", "works as", "writer", "An is a writer."),
            ("An", "has mother", "Binh", "An's mother is Binh."),
            ("An", "received", "award X", "An received award X."),
        ],
    },
    "p2": {
        "sentences": ["Mai is a pianist.", "Mai's mother is Lan."],
        "triples": [
            ("Mai", "works as", "pianist", "Mai is a pianist."),
            ("Mai", "has mother", "Lan", "Mai's mother is Lan."),
        ],
    },
    "p3": {
        "sentences": ["Binh was born in Hue.", "Binh lived in Hanoi before 2010, then moved to Hue."],
        "triples": [
            ("Binh", "born in", "Hue", "Binh was born in Hue."),
            ("Binh", "lived in", "Hanoi", "Binh lived in Hanoi before 2010, then moved to Hue."),
            ("Binh", "lived in", "Hue", "Binh lived in Hanoi before 2010, then moved to Hue."),
        ],
    },
    "p4": {
        "sentences": ["Lan was born in Hanoi."],
        "triples": [
            ("Lan", "born in", "Hanoi", "Lan was born in Hanoi."),
        ],
    },
}

def tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())

def normalize_answer(text: str) -> str:
    tokens = [t for t in tokenize(text) if t not in {"a", "an", "the"}]
    return " ".join(tokens)

def exact_match(pred: str, gold: str) -> float:
    return 1.0 if normalize_answer(pred) == normalize_answer(gold) else 0.0

def token_f1(pred: str, gold: str) -> float:
    p_toks = normalize_answer(pred).split()
    g_toks = normalize_answer(gold).split()
    if not p_toks and not g_toks:
        return 1.0
    if not p_toks or not g_toks:
        return 0.0
    common = sum((Counter(p_toks) & Counter(g_toks)).values())
    if common == 0:
        return 0.0
    prec = common / len(p_toks)
    rec = common / len(g_toks)
    return 2 * prec * rec / (prec + rec)

def retrieve_top_k(query: str, k: int = 2) -> list[str]:
    q_toks = set(tokenize(query))
    scored = []
    for pid, pdata in PASSAGES.items():
        p_toks = set(tokenize(" ".join(pdata["sentences"])))
        overlap = len(q_toks & p_toks)
        scored.append((overlap, pid))
    scored.sort(key=lambda x: (-x[0], x[1]))
    return [pid for _, pid in scored[:k]]

def recall_at_k(retrieved: list[str], gold: set[str]) -> float:
    return len(set(retrieved) & gold) / len(gold)

# 1. One-shot vs. Multi-branch ICI on Comparison QA:
# "Were An's and Mai's mothers born in the same city?" (gold passages: p1, p2, p3, p4)
comp_q = "Were An's and Mai's mothers born in the same city?"
gold_comp = {"p1", "p2", "p3", "p4"}
one_shot = retrieve_top_k(comp_q, k=2)

# Round 1 retrieves p1, p2 -> ICI integrates both branches (Binh, Lan) -> Round 2 query
round1 = retrieve_top_k(comp_q, k=2)
round2 = retrieve_top_k("Where were Binh and Lan born?", k=2)
ici_retrieved = list(dict.fromkeys(round1 + round2))

print(f"Comparison One-shot Recall@2: {recall_at_k(one_shot, gold_comp):.2f} ({one_shot})")
print(f"Comparison ICI Recall (2 rounds): {recall_at_k(ici_retrieved, gold_comp):.2f} ({ici_retrieved})")

# 2. Granularity comparison on "Where did An's mother live before 2010?"
selected_triples = [
    ("An", "has mother", "Binh", "An's mother is Binh."),
    ("Binh", "lived in", "Hanoi", "Binh lived in Hanoi before 2010, then moved to Hue."),
    ("Binh", "lived in", "Hue", "Binh lived in Hanoi before 2010, then moved to Hue."),
]

def format_triple(t: tuple[str, str, str, str]) -> str:
    return f"({t[0]}, {t[1]}, {t[2]})"

# Triples-only: ambiguous between Hanoi and Hue (picks first or fails temporal check)
triples_ctx = " ".join(format_triple(t) for t in selected_triples)
triples_pred = "Hanoi or Hue"  # under-conditioned

# ACMG full cascade: Refusal at triples -> expand ALL selected facts to source sentences
acmg_ctx = " ".join(dict.fromkeys(t[3] for t in selected_triples))
acmg_pred = "Hanoi"
acmg_calls = 2  # 1 refusal check at triples + 1 generation at sentences

# Selective expansion: keep unambiguous bridge triple, expand only conflicting 'lived in' facts
ambiguous_rel = "lived in"
sel_parts = []
for t in selected_triples:
    if t[1] == ambiguous_rel:
        if t[3] not in sel_parts:
            sel_parts.append(t[3])
    else:
        sel_parts.append(format_triple(t))
sel_ctx = " ".join(sel_parts)
sel_pred = "Hanoi"
sel_calls = 2  # 1 ambiguity check + 1 selective generation

gold_ans = "Hanoi"
print(f"Triples-only -> pred='{triples_pred}', EM={exact_match(triples_pred, gold_ans):.1f}, F1={token_f1(triples_pred, gold_ans):.2f}, words={len(triples_ctx.split())}")
print(f"ACMG cascade -> pred='{acmg_pred}', EM={exact_match(acmg_pred, gold_ans):.1f}, F1={token_f1(acmg_pred, gold_ans):.2f}, words={len(acmg_ctx.split())}, calls={acmg_calls}")
print(f"Selective    -> pred='{sel_pred}', EM={exact_match(sel_pred, gold_ans):.1f}, F1={token_f1(sel_pred, gold_ans):.2f}, words={len(sel_ctx.split())}, calls={sel_calls}")

# Comparison One-shot Recall@2: 0.50 (['p1', 'p2'])
# Comparison ICI Recall (2 rounds): 1.00 (['p1', 'p2', 'p3', 'p4'])
# Triples-only -> pred='Hanoi or Hue', EM=0.0, F1=0.50, words=12
# ACMG cascade -> pred='Hanoi', EM=1.0, F1=1.00, words=14, calls=2
# Selective    -> pred='Hanoi', EM=1.0, F1=1.00, words=14, calls=2
```

> [!note] Bổ sung (Supplementary) — Diễn giải kết quả mô phỏng
> Lưu ý rằng trong ví dụ đồ chơi nhỏ này, câu `An's mother is Binh.` (4 từ) tình cờ có độ dài bằng `(An, has mother, Binh)` (4 token tách theo khoảng trắng), nên cả `ACMG cascade` và `Selective` đều cho `14 words`; trên các câu Wikipedia thực tế (thường dài 20–40 token với nhiều mệnh đề phụ không liên quan), việc giữ nguyên các sự kiện bắc cầu không mơ hồ ở dạng bộ ba giúp tránh kéo cả câu hoặc cả đoạn văn nguồn vào prompt. Đồng thời, việc **đếm cả các lời gọi LLM bổ sung** (`calls=2` cho bước kiểm tra nhập nhằng và bước sinh) phản ánh đúng nguyên tắc hạch toán chặt chẽ của seminar **(S17)**: mọi phép kiểm tra đều phải tính vào chi phí trực tuyến!

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Bước suy luận $\neq$ vòng truy xuất:** Một câu hỏi hai bước suy luận không phải lúc nào cũng cần hai vòng truy xuất (hai sự kiện có thể nằm trong cùng một đoạn văn), và một bước suy luận đôi khi cần nhiều lần truy vấn nếu lượt tìm đầu thất bại **(S3)**.
- **Bộ ba không hề bất lực về mặt biểu diễn thời gian:** Như **(S8)** lưu ý, bộ ba tri thức *có thể* mã hóa điều kiện thời gian (ví dụ bộ ba có định ngữ / hyper-relational), nhưng các bộ trích xuất `(subject, relation, object)` tiêu chuẩn thường làm rơi mất điều kiện như *"before 2010"*, gây ra lệch pha độ mịn–nhu cầu.
- **Từ chối trong ACMG tiềm ẩn rủi ro nếu kích hoạt thiếu:** ACMG chỉ nâng cấp từ bộ ba lên câu hoặc đoạn văn khi xuất hiện **từ chối (refusal)**. Nếu bộ sinh đoán vội câu trả lời từ tập bộ ba thiếu điều kiện (false sufficiency), ACMG sẽ không bao giờ mở rộng ngữ cảnh **(S14, S18)**.
- **Đáp án đúng $\neq$ lập luận có căn cứ từ bằng chứng:** Mô hình có thể xuất ra đúng câu trả lời ngắn nhờ trí nhớ tham số hoặc đoán may dù bằng chứng bị thiếu — đó là lý do kế hoạch phân tích lỗi kiểm tra cả các trường hợp *trả lời đúng với bằng chứng chưa đầy đủ* bên cạnh các ca sai **(S18)**.
- **Thời điểm chèn ngữ cảnh giữa MEGRAG và CIRAG / mở rộng chọn lọc:** MEGRAG thêm ngữ cảnh đa độ mịn **trong từng bước truy xuất**, trong khi ACMG của CIRAG và hướng mở rộng có chọn lọc tinh chỉnh độ mịn **sau khi ICI đã chọn xong các sự kiện cốt lõi** **(S11, S16, S19)**.

## Tóm tắt

- **Động lực và bài toán:** Multi-hop QA đòi hỏi kết hợp bằng chứng qua nhiều tài liệu (`q, D -> a^`) vì tri thức tham số có thể thiếu/lỗi thời và truy xuất một lần dễ bỏ sót thực thể bắc cầu **(S2–S5)**.
- **Nút thắt các hướng cũ:** RAG lặp theo đoạn văn (IRCoT, Iter-RetGen) tích tụ nhiễu, còn RAG dựa trên bộ ba (KiRAG) dễ vướng **mở rộng đơn đường tham lam** trên câu hỏi so sánh và **lệch pha độ mịn–nhu cầu** khi bộ ba làm rơi mất điều kiện như mốc thời gian **(S6–S8)**.
- **Giải pháp CIRAG:** **ICI** duy trì nhiều nhánh cùng nguồn gốc (`triple <-> sentence <-> passage`) qua `Construct` ($K=10$, $N=30$) và `Integrate` (Knowledge Discriminator, tối đa 4 vòng), **ACMG** lùi theo tầng `Triples -> Sentences -> Passages` khi từ chối, còn **Trajectory Distillation** (`Qwen-max` $\to$ `Qwen2.5-7B + LoRA` trên 3.000 quỹ đạo) nâng F1 trên MuSiQue từ `33.1` lên `40.9` **(S11–S15)**.
- **Hướng mở rộng đề xuất:** Giữ cố định đầu ra ICI trên 1.000 câu dev cho mỗi bộ HotpotQA, 2WikiMultiHopQA và MuSiQue-Ans (tập con HippoRAG 2) để kiểm tra xem việc **chỉ mở rộng các sự kiện mơ hồ** có giữ nguyên chất lượng (`EM`, `F1`) với chi phí token và độ trễ thấp hơn ACMG hay không **(S9–S10, S16–S19)**.

## Câu hỏi ôn tập và câu hỏi vấn đáp dự kiến

1. Vì sao one-shot RAG thất bại trên các câu hỏi bắc cầu như *"Where was An's mother born?"*, và vì sao một bước suy luận (reasoning hop) không tương đương với một vòng truy xuất (retrieval round)?
2. So sánh **IRCoT / Iter-RetGen** với **KiRAG**. Việc trích xuất bộ ba giải quyết được vấn đề cụ thể nào, và Wei et al. (2026) chỉ ra hai điểm yếu mới nào?
3. Giải thích **mở rộng đơn đường tham lam (greedy single-path expansion)** và **lệch pha độ mịn–nhu cầu (granularity-demand mismatch)** bằng các ví dụ cụ thể trong seminar. Mỗi lỗi biểu hiện ra đáp án cuối cùng như thế nào?
4. Trong **ICI Construction**, điều gì diễn ra giữa bước lấy top-$K$ đoạn văn ($K=10$) và bước chọn top-$N$ ứng viên ($N=30$), và vì sao **provenance hai chiều** (`triple <-> sentence <-> passage`) thiết yếu cho khâu sinh ở hạ nguồn?
5. Trình bày quá trình **ICI Integration** trên câu hỏi so sánh hai nhánh (*"Were An's and Mai's mothers born in the same city?"*). Knowledge Discriminator nhận những đầu vào nào, sinh ra ba đầu ra nào, và dừng theo điều kiện gì?
6. **ACMG** quyết định chuyển từ bộ ba sang câu hoặc đoạn văn dựa trên cơ chế nào, điều gì xảy ra nếu *mọi* cấp độ đều từ chối, và lỗi gì phát sinh nếu mô hình ở mức bộ ba không chịu từ chối?
7. **Trajectory Distillation** trong CIRAG là gì? Nêu rõ mô hình giáo viên, mô hình học sinh, kích thước dữ liệu huấn luyện, các mục tiêu học và mức cải thiện thực nghiệm trên MuSiQue F1.
8. Trình bày giả thuyết **tinh chỉnh bằng chứng có chọn lọc (selective evidence refinement)**. Vì sao chỉ mở rộng các sự kiện mơ hồ có thể tối ưu hơn chuỗi lùi ACMG đầy đủ, và tín hiệu nhận diện nhập nhằng nào được đề xuất khảo sát?
9. Vì sao kế hoạch thực nghiệm **tái sử dụng đầu ra ICI** giữa các biến thể sinh và yêu cầu tính **mọi bước kiểm tra cũng như lời gọi LLM phát sinh** vào chi phí trực tuyến? Nếu bỏ qua hai kiểm soát này thì kết luận có thể bị sai lệch ra sao?
10. Phân biệt ba dạng lỗi truy vết định tính (**missing evidence**, **false sufficiency**, **extra context**), giải thích vì sao kế hoạch vẫn kiểm tra cả những câu trả lời *đúng* nhưng thiếu bằng chứng, và đối chiếu **MEGRAG** cùng **GroundRAG** với trọng tâm của nhóm seminar.

> [!question]- Đáp án ngắn
> 1. One-shot RAG chỉ mã hóa hoặc khớp dựa trên câu hỏi gốc vốn chỉ nhắc tới `An` và `mother` mà không hề nhắc tới thực thể bắc cầu `Binh`, khiến đoạn *"Binh was born in Hue."* có độ tương đồng thấp với truy vấn ban đầu và bị bỏ sót **(S5)**. Một bước suy luận là một bước logic giữa các sự kiện, còn một vòng truy xuất là một lần gọi tìm kiếm trên kho văn bản; hai bước suy luận có thể giải quyết trong một vòng truy xuất nếu cả hai sự kiện nằm chung một đoạn văn, hoặc một bước suy luận có thể cần nhiều vòng truy xuất nếu phải viết lại truy vấn **(S3)**.
> 2. **IRCoT** (truy xuất dẫn đường bằng câu suy luận chain-of-thought) và **Iter-RetGen** (truy xuất dẫn đường bằng phản hồi trước đó) giúp tìm lại thực thể bắc cầu bị thiếu qua nhiều vòng, nhưng các đoạn văn thô tích tụ dần và làm ngập ngữ cảnh bằng câu gây nhiễu **(S6)**. **KiRAG** trích xuất bộ ba `(subject, relation, object)` và lọc bỏ nhiễu (chẳng hạn giữ `(An, has mother, Binh)` và loại `(An, works as, writer)`) **(S7)**. Tuy vậy, Wei et al. (2026) chỉ ra rằng pipeline dựa trên bộ ba vẫn gặp lỗi **mở rộng đơn đường tham lam** (bỏ sót một nhánh trong câu hỏi so sánh) và **lệch pha độ mịn–nhu cầu** (làm mất điều kiện như mốc thời gian khi nén câu thành bộ ba) **(S8)**.
> 3. Trong **mở rộng đơn đường tham lam**, việc tìm dọc theo `An -> Binh -> Hue` mà bỏ quên `Mai -> Lan -> ?` dẫn đến phép so sánh thiếu dữ liệu **(S8)**. Trong **lệch pha độ mịn–nhu cầu**, việc nén *"Binh lived in Hanoi before 2010, then moved to Hue."* thành `(Binh, lived in, Hanoi)` và `(Binh, lived in, Hue)` làm mất ràng buộc `"before 2010"`, khiến đáp án trở nên nhập nhằng giữa `Hanoi` và `Hue` **(S8)**.
> 4. Giai đoạn Construction truy xuất top-$K$ ($10$) đoạn văn, tách thành câu và trích xuất các bộ ba `(s, r, o)` từ thực thể, xếp hạng lại các bộ ba theo độ tương đồng với truy vấn hiện tại, rồi chọn top-$N$ ($30$) ứng viên **(S12)**. Provenance hai chiều (`triple <-> source sentence <-> source passage`) bảo đảm bất kỳ bộ ba nào được ICI chọn đều có thể truy ngược về đúng câu nguồn hoặc đoạn văn nguồn mà không cần truy xuất lại từ đầu **(S11–S12)**.
> 5. Knowledge Discriminator nhận **câu hỏi gốc + các bộ ba ứng viên + lịch sử tích hợp** **(S13)**. Ở Vòng 1, nó giữ cả hai nhánh (`An -> Binh` và `Mai -> Lan`) và phát ra truy vấn nối tiếp chung (*"Where were Binh and Lan born?"*); ở Vòng 2, nó ghép `Binh -> Hue` và `Lan -> Hanoi` vào lịch sử và dừng vì `Hue != Hanoi` **(S13)**. Mỗi bước xuất ra **reasoning trace**, **core facts** và **next query**, dừng khi **next query rỗng** hoặc sau tối đa **4 vòng** **(S13)**.
> 6. ACMG vận hành chuỗi lùi tuần tự: **Triples $\to$ Sentences $\to$ Passages** **(S14)**. Nó chỉ mở rộng lên cấp kế tiếp khi cấp hiện tại phát ra tín hiệu **từ chối (refusal)**; hệ thống trả về câu trả lời đầu tiên không phải từ chối, và nếu mọi cấp đều từ chối thì trả về **đầu ra ở mức đoạn văn** **(S14)**. Nếu mô hình ở mức bộ ba trả lời quá sớm thay vì từ chối (chẳng hạn đoán `Hanoi` hoặc `Hue` dù thiếu điều kiện `before 2010`), ACMG sẽ kết thúc sớm với lỗi thiếu điều kiện **(S14)**.
> 7. **Trajectory Distillation** chuyển giao năng lực tích hợp đa bước từ mô hình giáo viên mạnh (**`Qwen-max`**) sinh **3.000 quỹ đạo** (quyết định + quan sát) sang mô hình học sinh gọn nhẹ (**`Qwen2.5-7B + LoRA`**) **(S15)**. Học sinh học cách dự đoán **reasoning trace**, **core triple set** và **next-hop query**, giúp F1 trên MuSiQue tăng từ **33.1** (không TD) lên **40.9** (**+7.8 điểm**) **(S15)**.
> 8. Thay vì đẩy toàn bộ các sự kiện đã chọn lên mức câu hoặc đoạn văn khi gặp từ chối, **tinh chỉnh có chọn lọc** giữ nguyên các sự kiện rõ ràng (như `An -> mother -> Binh`) ở dạng bộ ba gọn nhẹ và *chỉ* mở rộng những sự kiện đang thiếu chi tiết then chốt (như `Binh -> lived in -> Hanoi/Hue`) ra câu nguồn của chúng **(S16)**. Mục tiêu là bảo toàn chất lượng (`EM`/`F1`) với ít token đầu vào hơn. Một tín hiệu ứng viên là **liệu tập sự kiện đã chọn hiện tại vẫn cho phép hai hoặc nhiều câu trả lời khác nhau hay không**, dù quy tắc quyết định chính xác vẫn đang để mở **(S16)**.
> 9. Việc tái sử dụng nguyên trạng **đầu ra ICI** tách biệt tác động của khâu sinh/độ mịn khỏi sự ngẫu nhiên của truy xuất ở thượng nguồn; nếu không, chênh lệch `EM`/`F1` có thể chỉ do truy xuất may mắn khác nhau **(S17)**. Việc đếm **mọi bước kiểm tra và lời gọi LLM phát sinh** đảm bảo so sánh hiệu năng công bằng: một chiến lược chọn lọc tiết kiệm 100 token ngữ cảnh nhưng gọi thêm 3 lượt LLM kiểm tra thực chất có thể làm *tăng* độ trễ và tổng chi phí **(S17)**.
> 10. **Missing evidence** là lỗi ở khâu truy xuất hoặc trích xuất thượng nguồn; **false sufficiency** xảy ra khi bộ sinh chấp nhận đáp án thiếu căn cứ thay vì từ chối; **extra context** xảy ra khi mở rộng tốn thêm token mà không tăng chất lượng đáp án **(S18)**. Việc kiểm tra các câu trả lời *đúng* với bằng chứng chưa đầy đủ giúp phát hiện **ghi nhớ tham số hoặc đoán trúng ngẫu nhiên**, tránh che lấp lỗi của khâu truy xuất/tích hợp **(S18)**. **MEGRAG** (Bao et al., 2026) thêm ngữ cảnh ngay trong mỗi bước truy xuất, còn **GroundRAG** (Hao et al., 2026) kiểm tra và sửa chữa các bước suy luận, trong khi seminar tập trung vào câu hỏi **khi nào cần mở rộng một sự kiện đã chọn** sau ICI **(S19)**.

## Tài liệu tham khảo

- Slide seminar: `Retrieval and evidence integration for multi-hop question answering (local teaching source)` (các slide 1–20; tài liệu môn học riêng tư, không xuất bản).
- **CIRAG:** Wei et al. (2026), *CIRAG*, ACL 2026 (1203) **(S20)**.
- **RAG:** Lewis et al. (2020), *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*, NeurIPS 2020 **(S20)**.
- **IRCoT:** Trivedi et al. (2023), *Interleaving Retrieval with Chain-of-Thought Reasoning for Knowledge-Intensive Multi-Step Questions*, ACL 2023 (557) **(S20)**.
- **Iter-RetGen:** Shao et al. (2023), *Enhancing Retrieval-Augmented Large Language Models with Iterative Retrieval-Generation Synergy*, Findings of EMNLP 2023 **(S20)**.
- **KiRAG:** Fang et al. (2025), *KiRAG*, ACL 2025 (929) **(S20)**.
- **Công trình 2026 & kỹ thuật thích nghi liên quan:** Bao et al. (2026), *MEGRAG* (`arXiv:2608.02195`); Hao et al. (2026), *GroundRAG*, Findings of EMNLP 2026 (336); Hu et al. (2022), *LoRA*, ICLR 2022 **(S20)**.
- **Bộ dữ liệu benchmark & tập con đánh giá:** Yang et al. (2018), *HotpotQA*; Ho et al. (2020), *2WikiMultiHopQA*; Trivedi et al. (2022), *MuSiQue*; các tập dev từ HippoRAG 2 **(S9, S20)**.
- **Mô hình & công cụ dự kiến:** `Qwen2.5-7B-Instruct-AWQ`, `BGE-small-en-v1.5`, mã nguồn chính thức của CIRAG **(S17, S20)**.

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] hoặc [[vi/Library/natural-language-processing/index|Natural Language Processing]].
