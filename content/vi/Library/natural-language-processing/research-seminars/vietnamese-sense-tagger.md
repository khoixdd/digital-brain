---
title: Seminar Vietnamese Sense Tagging — Gán nhãn nghĩa từ tiếng Việt qua tiếng Anh và WordNet (Sense Tagger for Vietnamese)
note_id: natural-language-processing-research-seminars-vietnamese-sense-tagger
lang: vi
type: article
order: 206
sources:
  - Sense Tagger (local teaching source) (slides 1–12)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: e121eddde64f
tags:
  - natural-language-processing
  - seminar
  - wsd
  - wordnet
  - vietnamese-nlp
  - cross-lingual
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide thuyết trình seminar nhóm `Sense Tagger (local teaching source)` (12 slide). Ký hiệu **(S4)** chỉ slide số 4.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn, bảng và danh sách thông thường trình bày lại nội dung slide seminar kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích nền tảng, công thức toán học, ví dụ minh họa và code Python chạy được được thêm vào để hỗ trợ học tập; chúng không nằm trong slide gốc.
> **Quyền riêng tư.** Tên và MSSV của sinh viên trên slide tiêu đề được lược bỏ.
> **Trạng thái duyệt.** Được tạo từ slide seminar, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Bài seminar trình bày một kiến trúc đa ngôn ngữ (cross-lingual) cho bài toán **phân giải nghĩa từ tiếng Việt (Vietnamese Word Sense Disambiguation — WSD)** — một bộ **gán nhãn nghĩa từ cho tiếng Việt (Sense Tagger for Vietnamese)** đi theo lộ trình $\text{VI} \rightarrow \text{EN} \rightarrow \text{SYNSET}$ **(S1)**. Thay vì huấn luyện trực tiếp bộ phân loại nghĩa tiếng Việt có giám sát trên các kho ngữ liệu gán nhãn nghĩa tiếng Việt vốn rất khan hiếm, quy trình đề xuất dùng tiếng Anh làm cầu nối ngữ nghĩa (semantic bridge): dịch tiếng Việt sang tiếng Anh, tách từ và gán nhãn từ loại (POS tagging) ở cả hai phía, gióng hàng cặp từ song ngữ, rồi phân giải nghĩa từ tiếng Anh đã gióng hàng bằng tập đồng nghĩa (**synset**) của **Princeton WordNet** trước khi chiếu ngược nhãn synset về token tiếng Việt **(S1, S4–S5)**.

**Mục tiêu học tập.** Sau khi học xong ghi chú seminar này, bạn có thể:

- Định nghĩa bài toán Word Sense Disambiguation (WSD) và giải thích vì sao việc gán nhãn nghĩa từ đặc biệt khó đối với tiếng Việt.
- Phân biệt **từ đồng âm (homonymy)** và **từ nhiều nghĩa (polysemy)**, đồng thời chỉ ra bước nào trong quy trình $\text{VI} \rightarrow \text{EN} \rightarrow \text{SYNSET}$ xử lý từng hiện tượng.
- Theo dõi quy trình gán nhãn năm bước xuyên ngôn ngữ (**Dịch $\rightarrow$ Tách từ $\rightarrow$ Gán nhãn từ loại $\rightarrow$ Gióng hàng $\rightarrow$ Gán nhãn synset**) và nhận diện các công cụ NLP phù hợp cho tiếng Việt và tiếng Anh ở từng bước.
- Phân tích cách lỗi tích lũy theo phép nhân qua các bước của pipeline và tác động của lệch miền dữ liệu (tin tức so với phụ đề) lên độ chính xác từng thành phần.
- So sánh các chiến lược chọn nghĩa (Most Frequent Sense, độ tương đồng gloss, mô hình ngữ cảnh) và đánh giá hệ thống WSD bằng **Precision**, **Recall**, **F1** và **Coverage**.

## 1. Động lực bài toán và thách thức đối với tiếng Việt

### 1.1 Ví dụ mở đầu: Phân giải nghĩa từ "đá"

Một hình thức bề mặt duy nhất trong tiếng Việt có thể mang những nghĩa hoàn toàn khác nhau tùy vào ngữ cảnh **(S2)**:

| Hình thức từ | Câu ví dụ | Nghĩa |
| --- | --- | --- |
| *Đá* | *Hòn đá nằm bên đường.* | `stone` |
| *đá* | *Minh đá quả bóng.* | `kick` |
| *đá* | *Tôi uống cà phê đá.* | `ice` |

Việc tự động chọn đúng nghĩa phù hợp với ngữ cảnh của một lần xuất hiện từ chính là bài toán **Word Sense Disambiguation (WSD)** **(S2)**.

> [!note] Bổ sung (Supplementary) — Vai trò từ loại và cấu trúc từ vựng trong ví dụ "đá"
> Lưu ý rằng ba lần xuất hiện của *đá* thuộc các vai trò ngữ pháp và mẫu kết hợp từ khác nhau: trong *Hòn đá nằm bên đường*, *đá* là danh từ cụ thể; trong *Minh đá quả bóng*, *đá* là ngoại động từ; còn trong *Tôi uống cà phê đá*, *đá* bổ nghĩa cho *cà phê* (tạo thành cụm đa từ chỉ đồ uống với nghĩa nước đá). Chỉ riêng việc phân biệt ba nghĩa này đã cho thấy vì sao cả **nhận diện từ loại (POS)** lẫn **phân định ranh giới từ (word boundary segmentation)** đều đóng vai trò quyết định trước khi tra cứu synset trên WordNet.

### 1.2 Vì sao WSD khó đối với tiếng Việt

Bài seminar chỉ ra ba rào cản cốt lõi đối với WSD tiếng Việt **(S3)**:

1. **Ít ví dụ được gán nhãn (Few tagged examples).** Các kho ngữ liệu tiếng Việt được gán nhãn nghĩa có kích thước nhỏ và mang tính chuyên biệt theo miền, khiến việc huấn luyện có giám sát trực tiếp khó tổng quát hóa sang các miền mở **(S3)**.
2. **Ranh giới từ (Word boundaries).** Tiếng Việt có nhiều từ đa âm tiết được viết cách nhau bằng khoảng trắng giữa các tiếng; lỗi tách từ (tokenization / word segmentation) làm thay đổi trực tiếp đơn vị từ vựng được đưa vào gán nhãn **(S3)**.
3. **Nhập nhằng trong bản dịch (Translation ambiguity).** Dữ liệu song ngữ dùng làm cầu nối thường lấy từ văn phong không trang trọng như phụ đề phim, vốn ngắn gọn, khẩu ngữ và thường lược bỏ ngữ cảnh phân giải nghĩa **(S3)**.

Ở phần minh họa dữ liệu thực nghiệm, slide nêu ví dụ tập **50,000 cặp câu Anh–Việt** trích từ **OPUS-100**, lưu ý rằng kho dữ liệu này chủ yếu gồm **phụ đề** với độ dài trung bình khoảng **$\approx 6$ từ mỗi câu** **(S3)**.

> [!note] Bổ sung (Supplementary) — Vì sao câu phụ đề ngắn làm tăng độ khó của WSD
> Trong OPUS-100, các dòng phụ đề như *"Đi thôi!"* hoặc *"Cho thêm đá."* thiếu hẳn đoạn văn ngữ cảnh xung quanh. Khi mỗi câu chỉ dài trung bình $\approx 6$ từ, các bộ mã hóa ngữ cảnh và bộ gióng hàng từ nhận được rất ít manh mối từ vựng; đồng thời hiện tượng tỉnh lược trong hội thoại (lược chủ ngữ hoặc tân ngữ) có thể khiến mô hình dịch máy sinh từ chung chung hoặc làm mất các sắc thái nghĩa vốn ngầm hiểu theo bối cảnh giao tiếp.

## 2. Hướng tiếp cận cốt lõi: Gán nhãn qua cầu nối tiếng Anh

### 2.1 Giải quyết từ đồng âm (Homonymy) và từ nhiều nghĩa (Polysemy)

Ý tưởng trung tâm của phương pháp là **gán nhãn nghĩa tiếng Việt thông qua tiếng Anh** **(S4)**:

- **Từ đồng âm (Homonymy):** các nghĩa không liên quan nhưng trùng hình thức bề mặt — ví dụ *đường* = `road` hay `sugar` $\rightarrow$ **bước dịch quyết định** từ tiếng Anh tương ứng **(S4)**.
- **Từ nhiều nghĩa (Polysemy):** các nghĩa liên quan của cùng một từ — ví dụ *chạy* = `run` hay `run away` $\rightarrow$ **WordNet quyết định** giữa các synset ứng viên của từ tiếng Anh sau khi dịch **(S4)**.

> [!note] Bổ sung (Supplementary) — Vì sao chỉ dịch sang tiếng Anh vẫn chưa đủ
> Dịch sang tiếng Anh đóng vai trò một bộ lọc nghĩa thô xuyên ngôn ngữ: vì tiếng Anh hiếm khi dùng cùng một từ cho các từ đồng âm không liên quan của tiếng Việt (*đường* giao thông so với *đường* ăn; *đá* cục so với động tác *đá* bóng hay *đá* lạnh), một mô hình dịch máy NMT tốt sẽ tự động tách các từ đồng âm thành những từ gốc (lemma) tiếng Anh khác nhau (*road* so với *sugar*). Tuy nhiên, khi bản thân một lemma tiếng Anh vẫn bảo toàn phổ đa nghĩa (chẳng hạn *run* vừa mang nghĩa chạy bộ, vận hành máy chủ, vừa mang nghĩa bỏ chạy), phép dịch vẫn để lại sự nhập nhằng, nên ta vẫn cần bước phân giải nghĩa trên WordNet ở phía tiếng Anh.

### 2.2 Tổng quan quy trình năm bước

Bài seminar tổ chức luồng xử lý gán nhãn xuyên ngôn ngữ thành năm bước tuần tự **(S4–S5)**:

1. **01 · Translate (Dịch)** — Dịch câu tiếng Việt sang tiếng Anh để tạo cầu nối ngữ nghĩa tiếng Anh **(S4–S5)**.
2. **02 · Tokenize (Tách từ)** — Phân đoạn từ và dấu câu ở cả câu tiếng Việt và câu tiếng Anh **(S4–S5)**.
3. **03 · POS tag (Gán nhãn từ loại)** — Xác định từ loại ở cả hai phía và giữ lại các cặp có từ loại tương thích **(S4–S5)**.
4. **04 · Align (Gióng hàng)** — Nối các cặp từ tương ứng song ngữ giữa câu tiếng Việt và câu tiếng Anh **(S4–S5)**.
5. **05 · Tag / Disambiguate (Gán nhãn / Phân giải nghĩa)** — Phân giải nghĩa của từ tiếng Anh đã gióng hàng bằng cách ánh xạ sang một synset trong WordNet và chiếu ngược nhãn đó về từ tiếng Việt **(S4–S5)**.

```mermaid
flowchart LR
  S1["01. Translate (VI to EN bridge)"] --> S2["02. Tokenize (split VI and EN)"]
  S2 --> S3["03. POS tag (compatible word classes)"]
  S3 --> S4["04. Align (link bilingual pairs)"]
  S4 --> S5["05. Tag (map to WordNet synset)"]
```

## 3. Triển khai từng bước và sự lan truyền lỗi

### 3.1 Bước 1–3: Chuẩn bị văn bản (Dịch, Tách từ, Gán nhãn từ loại)

Slide 6 đối chiếu các thuật toán cổ điển so với hiện đại, công cụ khuyên dùng cho tiếng Việt và mức độ chính xác tham chiếu cho Bước 1–3 **(S6)**:

| Bước | Thuật toán (cũ $\rightarrow$ mới) | Tốt nhất cho tiếng Việt | Độ chính xác |
| --- | --- | --- | --- |
| **1 · Dịch máy** | phrase-based SMT $\rightarrow$ Transformer NMT | multilingual Transformer | $\approx 35\text{ BLEU}$ |
| **2 · Tách từ** | dictionary / CRF $\rightarrow$ neural segmenter | VnCoreNLP / RDRSegmenter | $97\text{–}98\%\text{ F1}$ |
| **3 · Gán nhãn từ loại** | HMM / CRF $\rightarrow$ BiLSTM / Transformer | VnCoreNLP POS | $94\text{–}96\%$ |

Một lưu ý quan trọng là các điểm số trên được đo trên **văn bản báo chí** (**VLSP 2013** / **Penn Treebank**); hiệu năng thực tế dự kiến sẽ **thấp hơn trên dữ liệu phụ đề** do câu ngắn, cấu trúc khẩu ngữ và nhiều cách diễn đạt ngoài miền **(S6)**.

> [!note] Bổ sung (Supplementary) — Vì sao lọc tương thích từ loại (POS) rất quan trọng trước khi gióng hàng
> WordNet chia các synset độc lập theo bốn lớp từ thực: danh từ (`n`), động từ (`v`), tính từ (`a`/`s`) và trạng từ (`r`). Nếu một danh từ tiếng Việt bị gióng hàng nhầm với một động từ hoặc hư từ tiếng Anh do bản dịch diễn giải tự do (ví dụ dịch một cụm động từ sang dạng danh động từ/danh từ hóa), việc tra cứu WordNet bằng sai từ loại sẽ không tìm ra synset hoặc chọn nhầm nghĩa hoàn toàn. Kiểm tra tương thích từ loại ở Bước 3 giúp chặn các phép chiếu chéo từ loại vô nghĩa.

### 3.2 Bước 4–5: Gióng hàng và gán nhãn nghĩa

Slide 7 tổng hợp thuật toán, công cụ phù hợp cho tiếng Việt và dải độ chính xác cho Bước 4–5 **(S7)**:

| Bước | Thuật toán (cũ $\rightarrow$ mới) | Tốt nhất cho tiếng Việt | Độ chính xác |
| --- | --- | --- | --- |
| **4 · Gióng hàng từ** | IBM models $\rightarrow$ neural alignment | `awesome-align` + ngữ cảnh câu | $\approx 85\text{–}90\%\text{ AER quality}$ |
| **5 · WSD tiếng Anh** | Lesk / classifiers $\rightarrow$ contextual LM | Gloss-aware Transformer | $\approx 75\text{–}80\%$ |

Kết luận kiến trúc then chốt là hiện tượng **lỗi nhân theo chuỗi**: *"Errors multiply across steps: final Vietnamese accuracy < English WSD accuracy"* (lỗi tích lũy qua từng bước khiến độ chính xác cuối cùng trên tiếng Việt luôn thấp hơn độ chính xác WSD tiếng Anh) **(S7)**.

> [!note] Bổ sung (Supplementary) — Mô hình toán học cho sự nhân lỗi qua pipeline và chỉ số AER
> Dưới giả định xấp xỉ độc lập cho cận trên, nếu mỗi bước thành công với xác suất $p_i$, xác suất một token tiếng Việt nhận đúng WordNet synset bị chặn trên bởi tích độ tin cậy của từng giai đoạn:
>
> $$P(\text{correct VI sense}) \le P(\text{trans}) \cdot P(\text{tok}) \cdot P(\text{POS}) \cdot P(\text{align}) \cdot P(\text{EN WSD})$$
>
> Ngay cả với các con số lạc quan trên miền báo chí — giả sử $0.90$ cho độ đúng từ vựng khi dịch, $0.975$ F1 tách từ, $0.95$ độ chính xác POS, $0.88$ chất lượng gióng hàng và $0.78$ WSD tiếng Anh — cận trên sau khi nhân là $0.90 \times 0.975 \times 0.95 \times 0.88 \times 0.78 \approx 0.57$, thấp hơn đáng kể so với mức $75\text{–}80\%$ của riêng WSD tiếng Anh.
>
> Ngoài ra, trong bài toán gióng hàng từ (word alignment), **Alignment Error Rate (AER)** được định nghĩa từ tập liên kết dự đoán $A$, tập liên kết chắc chắn $S$ (sure) và tập liên kết khả dĩ $P$ (possible, với $S \subseteq P$):
>
> $$\text{AER}(A; S, P) = 1 - \frac{|A \cap S| + |A \cap P|}{|A| + |S|}$$
>
> Do đó mức "$85\text{–}90\%$ AER quality" tương ứng xấp xỉ $10\text{–}15\%$ AER (tức chất lượng gióng hàng $1 - \text{AER}$). Nhờ khai thác vector biểu diễn đa ngữ theo ngữ cảnh (`awesome-align`), hệ thống xử lý tốt hơn hẳn các liên kết nhiều–nhiều (như từ ghép đa âm tiết tiếng Việt ứng với một từ tiếng Anh) so với các mô hình thống kê IBM Models 1–5 trước đây.

## 4. Lựa chọn nghĩa và phương pháp đánh giá

### 4.1 Các chiến lược lựa chọn nghĩa

Sau khi thu được các synset ứng viên trong WordNet cho token tiếng Anh đã gióng hàng, Slide 8 nêu ba cách chọn nghĩa với mức độ biểu diễn tăng dần **(S8)**:

1. **Most frequent sense (MFS — Nghĩa phổ biến nhất):** Đóng vai trò đường cơ sở (baseline) mạnh bằng cách chọn nghĩa xuất hiện nhiều nhất theo thống kê tần suất WordNet/SemCor **(S8)**.
2. **Gloss similarity (Độ tương đồng định nghĩa):** So sánh ngữ cảnh của câu với phần định nghĩa (gloss) của từng synset trong WordNet **(S8)**.
3. **Contextual model (Mô hình ngữ cảnh):** Dùng mô hình biểu diễn theo ngữ cảnh để xếp hạng các synset ứng viên **(S8)**.

### 4.2 Tập chuẩn vàng, chỉ số đánh giá và phân tích lỗi

Để đánh giá toàn diện bộ gán nhãn nghĩa tiếng Việt đầu–cuối, Slide 8 xác định ba thành phần đánh giá **(S8)**:

- **Tập chuẩn vàng (Gold sample):** Gán nhãn thủ công một tập con cân bằng các câu tiếng Việt **(S8)**.
- **Các chỉ số (Metrics):** Theo dõi **Precision**, **Recall**, **F1** và **Coverage** (độ bao phủ) **(S8)**.
- **Phân tích lỗi (Error analysis):** Truy vết nguồn gốc sai sót theo chuỗi: **Translation $\rightarrow$ alignment $\rightarrow$ sense** (Dịch $\rightarrow$ gióng hàng $\rightarrow$ chọn nghĩa) **(S8)**.

> [!note] Bổ sung (Supplementary) — Định nghĩa hình thức của Coverage, Precision, Recall và F1 trong WSD
> Với các hệ thống WSD có thể bỏ qua không gán nhãn khi gióng hàng thất bại hoặc không tìm thấy synset tương thích, **Coverage** bắt buộc phải được báo cáo song song với **Precision** và **Recall** **(S8, S11–S12)**. Gọi $N_{\text{total}}$ là tổng số token đích trong tập chuẩn vàng, $N_{\text{attempted}}$ là số token mà hệ thống đưa ra được nhãn synset, và $N_{\text{correct}}$ là số token gán đúng:
>
> $$\text{Coverage} = \frac{N_{\text{attempted}}}{N_{\text{total}}}, \qquad \text{Precision} = \frac{N_{\text{correct}}}{N_{\text{attempted}}}, \qquad \text{Recall} = \frac{N_{\text{correct}}}{N_{\text{total}}}$$
>
> $$F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$$
>
> Lưu ý đồng nhất thức $\text{Recall} = \text{Precision} \times \text{Coverage}$. Nếu một hệ thống đạt độ chính xác (Precision) rất cao nhưng từ chối gán nhãn tới $75\%$ số từ, Recall và $F_1$ vẫn sụt giảm nghiêm trọng.
>
> Trong thuật toán **Lesk** rút gọn dựa trên trùng lặp định nghĩa, mỗi synset ứng viên $s$ của lemma $w$ trong ngữ cảnh $C$ được chấm điểm theo độ giao nhau giữa tập từ ngữ cảnh và tập từ trong gloss/ví dụ của $s$:
>
> $$\text{score}_{\text{Lesk}}(s \mid w, C) = \left| \text{tokens}(\text{context}(C)) \cap \text{tokens}(\text{gloss}(s) \cup \text{examples}(s)) \right|$$

> [!example] Bổ sung (Supplementary) — Mô phỏng WSD xuyên ngôn ngữ và đánh giá bằng Python
> Chương trình Python (chỉ dùng thư viện chuẩn) dưới đây mô phỏng luồng ra quyết định cốt lõi của bài seminar: từ các lemma tiếng Anh và ngữ cảnh câu sau cầu nối $\text{VI} \rightarrow \text{EN}$, chương trình đối chiếu chiến lược **Most Frequent Sense (MFS)** với **Lesk gloss similarity**, xử lý trường hợp mất liên kết gióng hàng (`Coverage < 1.0`) và lỗi dịch ở bước thượng nguồn, rồi xuất ra **Coverage**, **Precision**, **Recall**, **F1** cùng phân tích lỗi theo tầng (`trans_err`, `align_miss`, `sense_err`).
>
> ```python
> import re
> from collections import Counter
>
> # Toy English WordNet-style synsets: pos -> lemma -> list of (synset_id, gloss)
> # Ordered from most frequent sense (MFS) to least frequent sense.
> WORDNET = {
>     "n": {
>         "stone": [
>             ("stone.n.01", "a lump or mass of hard mineral rock lying on the ground by the road"),
>             ("stone.n.02", "a precious gem or jewel cut for jewelry"),
>         ],
>         "ice": [
>             ("ice.n.01", "frozen water cubes used to chill cold drinks coffee or beverages"),
>             ("ice.n.02", "a frozen dessert or flavored water"),
>         ],
>         "road": [
>             ("road.n.01", "an open way or paved path for travel vehicles and pedestrians"),
>         ],
>         "sugar": [
>             ("sugar.n.01", "a sweet crystalline substance added to tea coffee or food"),
>         ],
>         "rock": [
>             ("rock.n.01", "material consisting of the aggregate of minerals making up the earth crust"),
>         ],
>     },
>     "v": {
>         "kick": [
>             ("kick.v.01", "strike or propel a ball with the foot in a sport or game"),
>             ("kick.v.02", "give up or quit a habit"),
>         ],
>         "run": [
>             ("run.v.01", "move fast by using one's feet along a track or street"),
>             ("run.v.02", "operate or control a machine engine program or server"),
>             ("run.v.03", "flee or escape quickly from danger"),
>         ],
>     },
> }
>
> STOPWORDS = {"a", "an", "the", "on", "in", "by", "for", "or", "to", "of", "and", "is", "with", "from"}
>
> def tokenize(text):
>     return [w for w in re.findall(r"[a-z]+", text.lower()) if w not in STOPWORDS]
>
> def lesk_disambiguate(lemma, pos, en_context):
>     candidates = WORDNET.get(pos, {}).get(lemma, [])
>     if not candidates:
>         return None
>     ctx_tokens = Counter(tokenize(en_context))
>     best_synset = candidates[0][0]  # tie-breaker: most frequent sense (MFS)
>     best_score = -1
>     for synset_id, gloss in candidates:
>         gloss_tokens = set(tokenize(gloss))
>         overlap = sum(ctx_tokens[w] for w in gloss_tokens if w in ctx_tokens)
>         if overlap > best_score:
>             best_score = overlap
>             best_synset = synset_id
>     return best_synset
>
> def mfs_disambiguate(lemma, pos):
>     candidates = WORDNET.get(pos, {}).get(lemma, [])
>     return candidates[0][0] if candidates else None
>
> # (label, aligned_en_lemma, pos, en_context, gold_synset, upstream_status)
> TEST_CASES = [
>     ("stone (roadside)", "stone", "n", "A stone lies beside the road", "stone.n.01", "ok"),
>     ("kick (ball)", "kick", "v", "Minh kicks the ball with his foot", "kick.v.01", "ok"),
>     ("ice (coffee)", "ice", "n", "I drink coffee with cold ice", "ice.n.01", "ok"),
>     ("road (wide)", "road", "n", "This paved road is very wide for travel", "road.n.01", "ok"),
>     ("sugar (tea)", None, "n", "Add a little sweet substance to tea", "sugar.n.01", "align_miss"),
>     ("run (server)", "run", "v", "He runs the server engine all night", "run.v.02", "ok"),
>     ("run (track)", "run", "v", "She runs fast along the track", "run.v.01", "ok"),
>     ("run (escape)", "run", "v", "The group runs to escape quickly from fire", "run.v.03", "ok"),
>     ("ice -> rock (mistranslated)", "rock", "n", "Cold rock in the coffee glass", "ice.n.01", "trans_err"),
>     ("kick (habit)", "kick", "v", "He wants to quit and kick the habit", "kick.v.02", "ok"),
> ]
>
> def evaluate(mode):
>     total = len(TEST_CASES)
>     attempted = 0
>     correct = 0
>     errors = Counter()
>     for _, en_lemma, pos, en_ctx, gold, stage_note in TEST_CASES:
>         if en_lemma is None:
>             pred = None
>             errors[stage_note] += 1
>         elif mode == "MFS":
>             pred = mfs_disambiguate(en_lemma, pos)
>         else:
>             pred = lesk_disambiguate(en_lemma, pos, en_ctx)
>         if pred is not None:
>             attempted += 1
>             if pred == gold:
>                 correct += 1
>             else:
>                 errors["sense_err" if stage_note == "ok" else stage_note] += 1
>     cov = attempted / total
>     prec = correct / attempted if attempted else 0.0
>     rec = correct / total
>     f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) else 0.0
>     return attempted, total, correct, cov, prec, rec, f1, dict(sorted(errors.items()))
>
> for mode in ("MFS", "Lesk"):
>     att, tot, cor, cov, prec, rec, f1, errs = evaluate(mode)
>     print(f"{mode:4s} | att={att}/{tot} | cor={cor} | cov={cov:.3f} | prec={prec:.3f} | rec={rec:.3f} | f1={f1:.3f} | errs={errs}")
> # MFS  | att=9/10 | cor=5 | cov=0.900 | prec=0.556 | rec=0.500 | f1=0.526 | errs={'align_miss': 1, 'sense_err': 3, 'trans_err': 1}
> # Lesk | att=9/10 | cor=8 | cov=0.900 | prec=0.889 | rec=0.800 | f1=0.842 | errs={'align_miss': 1, 'trans_err': 1}
> ```

## 5. Các nghiên cứu liên quan và giới hạn tài nguyên tiếng Việt

### 5.1 Các hướng tiếp cận trong Word Sense Disambiguation

Slide 9 phân loại các nghiên cứu WSD hiện có thành ba nhóm phương pháp lớn **(S9)**:

| Hướng tiếp cận | Phương pháp tiêu biểu | Điểm mạnh | Hạn chế |
| --- | --- | --- | --- |
| **Dựa trên tri thức (Knowledge-based)** | Lesk và các phương pháp đồ thị | Không cần kho ngữ liệu gán nhãn; quyết định minh bạch | Độ chính xác đỉnh thấp hơn nếu thiếu điều chỉnh theo ngữ cảnh |
| **Có giám sát (Supervised)** | Bộ phân loại nghĩa (sense classifiers) | Độ chính xác cao | Cần dữ liệu được gán nhãn nghĩa |
| **Theo ngữ cảnh (Contextual)** | Transformer + glosses | Khả năng chuyển giao mạnh | Tốn kém tài nguyên tính toán |

Slide nhấn mạnh rằng các hệ thống mạnh hiện đạt khoảng **$80\%$ độ chính xác** — ngang mức **độ đồng thuận giữa con người (human agreement)** — nhưng phụ thuộc vào dữ liệu có gán nhãn (**Bevilacqua et al., 2021**) **(S9)**.

> [!note] Bổ sung (Supplementary) — Vì sao độ đồng thuận của con người ở WSD hạt mịn dừng quanh mức 80%
> Princeton WordNet phân chia nghĩa rất chi tiết (hạt mịn — fine-grained), ví dụ nhiều sắc thái rất gần nhau của các động từ phổ biến như *run* hay *make*. Ngay cả các nhà từ điển học được đào tạo bài bản cũng bất đồng khoảng $15\text{–}20\%$ số trường hợp về ranh giới giữa các nghĩa cận kề, đặt ngưỡng trần đồng thuận thực tế trên các bộ chuẩn WSD tiếng Anh quanh mức $\sim 80\%$. Các mô hình Transformer có nhận thức gloss (gloss-aware, chẳng hạn bi-encoder hoặc cross-encoder đối sánh vector biểu diễn token theo ngữ cảnh với vector biểu diễn gloss trong WordNet) tiệm cận ngưỡng trần này đồng thời tổng quát tốt hơn cho các nghĩa hiếm hoặc chưa từng gặp so với bộ phân loại thuần túy theo từng lemma.

### 5.2 Lịch sử phát triển của WSD dựa trên bản dịch

Slide 10 tóm lược tiến trình bốn thập kỷ tận dụng bản dịch cho WSD **(S10)**:

- **Thập niên 1990 · Kho ngữ liệu song ngữ (Parallel corpora):** Bản dịch làm lộ rõ các phân biệt từ vựng giữa các ngôn ngữ **(S10)**.
- **Thập niên 2000 · Chiếu nhãn nghĩa (Sense projection):** Nhãn nghĩa được chuyển giao qua các liên kết gióng hàng từ **(S10)**.
- **Thập niên 2010 · WSD đa ngữ (Multilingual WSD):** Các không gian biểu diễn dùng chung cải thiện khả năng chuyển giao giữa các ngôn ngữ **(S10)**.
- **Thập niên 2020 · Gióng hàng ngữ cảnh (Contextual alignment):** Các mô hình Transformer kết nối trực tiếp từ trong ngữ cảnh với các định nghĩa (gloss) **(S10)**.

### 5.3 Các dự án WordNet tiếng Việt và giới hạn độ bao phủ

Slide 11 nêu hiện trạng và nút thắt thực tế của tài nguyên từ vựng tiếng Việt **(S11)**:

- **Các dự án WordNet tiếng Việt:** Các sáng kiến Vietnamese WordNet ánh xạ các đơn vị từ vựng bản địa sang **Princeton WordNet** **(S11)**.
- **Khác biệt giữa các phiên bản:** Độ bao phủ và bảng liệt kê nghĩa (sense inventory) thay đổi tùy theo bản phát hành **(S11)**.
- **Khoảng trống còn lại:** Từ vựng chuyên ngành và **biểu thức đa từ (multiword expressions — MWEs)** vẫn rất khó xử lý trọn vẹn **(S11)**.
- **Đánh đổi giữa Precision và Coverage:** Nếu chỉ dựa vào **gán nhãn thuần túy từ bản dịch (translation-based tagging alone)**, hệ thống đạt **$81\%$ precision** nhưng chỉ đạt **$25\%$ coverage** (**Hauer & Kondrak, 2021**) **(S11)**.

> [!note] Bổ sung (Supplementary) — Diễn giải kết quả 81% precision / 25% coverage
> Áp dụng lại công thức ở Mục 4.2, mức $81\%$ precision tại $25\%$ coverage cho Recall chỉ đạt:
>
> $$\text{Recall} = 0.81 \times 0.25 = 0.2025 \quad (20.25\%)$$
>
> và điểm $F_1$ là $\frac{2 \times 0.81 \times 0.2025}{0.81 + 0.2025} \approx 0.324$ ($32.4\%$). Tín hiệu từ phép dịch rất đáng tin cậy khi một phân biệt từ vựng ánh xạ 1–1 rõ ràng qua ngữ liệu song ngữ (vì vậy precision đạt tới $81\%$), nhưng ba phần tư số token vẫn bị bỏ trống do bản thân từ dịch ra vẫn đa nghĩa, từ không gióng hàng được, hoặc thiếu mục từ trong từ điển. Kết hợp chiếu nhãn từ bản dịch với **WSD ngữ cảnh tiếng Anh + WordNet glosses** chính là cách pipeline của bài seminar nâng độ bao phủ lên cao hơn hẳn $25\%$ mà vẫn giữ độ chính xác tốt **(S4–S5, S11–S12)**.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Dịch máy không đồng nghĩa với giải quyết trọn vẹn WSD.** Phép dịch giải quyết *từ đồng âm (homonymy)* khi các nghĩa rời nhau biến thành những từ tiếng Anh khác nhau (*đường* $\rightarrow$ *road* so với *sugar*), nhưng *không* giải quyết *từ nhiều nghĩa (polysemy)* khi bản thân từ tiếng Anh đích vẫn đa nghĩa (*chạy* $\rightarrow$ *run*, vẫn cần WordNet phân giải) **(S4)**.
- **Precision cao đơn lẻ không chứng minh bộ gán nhãn hiệu quả.** Mức $81\%$ precision tại $25\%$ coverage (**Hauer & Kondrak, 2021**) nghĩa là $75\%$ số token không hề được gán nhãn; đánh giá bắt buộc phải theo dõi cả **độ chính xác / F1** lẫn **độ bao phủ (coverage)** **(S8, S11–S12)**.
- **Điểm chuẩn trên văn bản báo chí không phản ánh trực tiếp hiệu năng trên phụ đề.** Độ chính xác tách từ của VnCoreNLP ($97\text{–}98\%$ F1) và POS ($94\text{–}96\%$) đo trên báo chí **VLSP 2013 / Penn Treebank**; phụ đề OPUS-100 ngắn ($\approx 6$ từ) và khẩu ngữ sẽ có tỷ lệ lỗi cao hơn **(S3, S6)**.
- **Độ chính xác tiếng Việt đầu–cuối không thể vượt quá độ chính xác WSD tiếng Anh trong pipeline chiếu thuần túy.** Vì dịch máy, tách từ, gán nhãn POS và gióng hàng đều phát sinh lỗi trước hoặc trong khi chiếu nghĩa, lỗi nhân theo chuỗi qua các bước **(S7)**.
- **Phân biệt Knowledge-based, Supervised và Contextual WSD.** Phương pháp dựa trên tri thức (Lesk, đồ thị) không cần ngữ liệu gán nhãn và minh bạch; bộ phân loại có giám sát đạt độ chính xác cao nhưng đòi hỏi dữ liệu gán nhãn nghĩa; mô hình ngữ cảnh Transformer + gloss chuyển giao mạnh nhưng tốn chi phí tính toán **(S9)**.

## Tóm tắt

- **Tiếng Anh cung cấp một cầu nối ngữ nghĩa thực tế** cho bài toán WSD tiếng Việt ít tài nguyên, tránh được nút thắt thiếu ngữ liệu tiếng Việt gán nhãn nghĩa cỡ lớn **(S3–S4, S12)**.
- **Gióng hàng từ chuyển ngược quyết định về tiếng Việt** thông qua quy trình năm bước: **Dịch $\rightarrow$ Tách từ $\rightarrow$ Gán nhãn từ loại $\rightarrow$ Gióng hàng $\rightarrow$ Gán nhãn synset** **(S4–S5, S12)**.
- **WordNet phân tách các nghĩa liên quan** (từ nhiều nghĩa) sau khi phép dịch đã tách các từ đồng âm không liên quan **(S4, S12)**.
- **Đánh giá hệ thống phải theo dõi đồng thời độ chính xác và độ bao phủ** trên tập chuẩn vàng cân bằng, kết hợp phân tích lỗi theo từng tầng từ dịch máy, gióng hàng đến chọn nghĩa **(S7–S8, S11–S12)**.

## Câu hỏi ôn tập và vấn đáp dự kiến

1. **Định nghĩa bài toán:** Vì sao khó triển khai WSD có giám sát trực tiếp cho tiếng Việt hơn so với tiếng Anh, và những đặc tính cụ thể nào của kho ngữ liệu OPUS-100 khiến bài toán gán nhãn xuyên ngôn ngữ trở nên thách thức?
2. **Từ đồng âm so với từ nhiều nghĩa:** Dùng hai ví dụ *đường* và *chạy* trong bài seminar để giải thích vì sao bộ dịch Việt–Anh giải quyết được từ đồng âm nhưng tự thân nó không giải quyết được từ nhiều nghĩa.
3. **Tác động của lỗi tách từ:** Một lỗi phân định ranh giới từ tiếng Việt (ví dụ tách rời hoặc gộp nhầm một từ đa âm tiết) lan truyền như thế nào qua bước gán nhãn POS, gióng hàng từ và tra cứu WordNet synset? Minh họa bằng cụm *cà phê đá*.
4. **Lọc tương thích từ loại (POS):** Vì sao Bước 3 (gán nhãn POS và giữ lại các lớp từ tương thích) phải đặt *trước* Bước 4 (gióng hàng) và Bước 5 (tra cứu WordNet)? Hãy nêu một kịch bản lỗi cụ thể nếu bỏ qua kiểm tra tương thích từ loại.
5. **So sánh gióng hàng và chỉ số AER:** Đối chiếu các mô hình gióng hàng thống kê IBM với gióng hàng neural theo ngữ cảnh (`awesome-align` + ngữ cảnh câu). Vì sao neural alignment hoạt động tốt hơn trên cặp Việt–Anh, và "$85\text{–}90\%$ AER quality" có ý nghĩa gì?
6. **Lan truyền lỗi và lệch miền (domain shift):** Giải thích phát biểu *"Errors multiply across steps: final Vietnamese accuracy < English WSD accuracy."* Vì sao các con số chuẩn trên VLSP 2013 / Penn Treebank ($97\text{–}98\%$ F1 tách từ, $94\text{–}96\%$ POS) mang tính lạc quan khi áp dụng lên phụ đề OPUS-100?
7. **Đánh đổi giữa các phương pháp chọn nghĩa:** So sánh Most Frequent Sense (MFS), độ tương đồng gloss (Lesk) và Gloss-aware Transformer về yêu cầu dữ liệu, tính minh bạch, chi phí tính toán và khả năng xử lý các nghĩa hiếm.
8. **Bẫy Precision và chỉ số Coverage:** Vì sao chỉ báo cáo Precision là gây hiểu lầm đối với bộ gán nhãn nghĩa xuyên ngôn ngữ? Từ kết quả của Hauer & Kondrak (2021) ($81\%$ precision, $25\%$ coverage), hãy tính Recall và $F_1$, đồng thời giải thích vì sao tập đánh giá chuẩn vàng cần cân bằng.
9. **Tiến trình lịch sử:** Tóm tắt sự phát triển của WSD dựa trên bản dịch từ thập niên 1990 đến thập niên 2020, và giải thích vì sao ngay cả các hệ thống Transformer hiện đại vẫn tiệm cận ngưỡng khoảng $\sim 80\%$ trên các bộ chuẩn WSD tiếng Anh (Bevilacqua et al., 2021).
10. **Giới hạn WordNet tiếng Việt và hướng cải tiến:** Nêu các hạn chế chính của các dự án WordNet tiếng Việt hiện nay, và đề xuất cách thiết kế lại pipeline (ví dụ: dùng N-best translation, mở rộng cửa sổ ngữ cảnh, hay xử lý cụm đa từ MWE) để nâng cả Coverage lẫn $F_1$ đầu–cuối trên dữ liệu phụ đề.

> [!question]- Đáp án ngắn
> 1. **Định nghĩa bài toán:** Kho ngữ liệu tiếng Việt gán nhãn nghĩa có quy mô nhỏ và thiên lệch theo miền **(S3)**; từ đa âm tiết tiếng Việt phụ thuộc mạnh vào tách từ (khác với tiếng Anh tách từ bằng khoảng trắng) **(S3)**; còn 50,000 cặp câu Anh–Việt trong OPUS-100 chủ yếu là phụ đề ngắn ($\approx 6$ từ/câu), văn phong khẩu ngữ và thường lược bỏ ngữ cảnh **(S3)**, làm tăng mạnh cả nhập nhằng dịch thuật lẫn nhập nhằng nghĩa.
> 2. **Từ đồng âm so với từ nhiều nghĩa:** Từ đồng âm là các từ mang nghĩa không liên quan nhưng trùng cách viết (*đường* = `road` hay `sugar`); mô hình NMT dựa vào các từ xung quanh (*nằm bên đường* so với *uống cà phê đường*) để chọn hẳn hai từ tiếng Anh khác nhau ngay ở Bước 1 **(S4)**. Ngược lại, từ nhiều nghĩa có các sắc thái liên quan (*chạy* = `run` hay `run away`); khi dịch sang một động từ tiếng Anh cũng đa nghĩa như *run*, vẫn còn nhiều synset ứng viên trong WordNet nên Bước 5 (phân giải nghĩa trên WordNet) vẫn bắt buộc **(S4)**.
> 3. **Tác động của lỗi tách từ:** Trong *Tôi uống cà phê đá*, *cà phê* là danh từ hai âm tiết (*coffee*) còn *đá* mang nghĩa *ice* (hoặc cả cụm *cà phê đá* tương ứng cụm đa từ *iced coffee*). Nếu bộ tách từ cắt rời *cà* và *phê* hoặc ghép nhầm *phê đá*, đơn vị token tiếng Việt sẽ không khớp đơn vị gióng hàng tiếng Anh (*iced coffee*), dẫn tới mất liên kết gióng hàng (tụt `Coverage`) hoặc chiếu nhầm sang synset sai **(S3, S11)**.
> 4. **Lọc tương thích từ loại:** WordNet tổ chức synset tách biệt theo từng từ loại (danh từ, động từ, tính từ, trạng từ). Bản dịch thường xuyên chuyển đổi cấu trúc cú pháp (ví dụ vị từ tính từ/động từ tiếng Việt dịch thành danh từ hoặc phân từ tiếng Anh). Giữ các lớp từ tương thích ở Bước 3 giúp tránh gióng hàng một động từ tiếng Việt sang hư từ hoặc danh từ lệch loại ở tiếng Anh, ngăn tra cứu WordNet sai loại từ ở Bước 5 **(S5–S6)**.
> 5. **So sánh gióng hàng và chỉ số AER:** Các mô hình IBM dựa vào đồng xuất hiện bề mặt và xác suất đảo vị trí (distortion) mà không có vector ngữ cảnh sâu, nên yếu trước các bản dịch phụ đề tự do và cụm từ ghép đa âm tiết. Neural alignment (`awesome-align`) rút trích liên kết từ biểu diễn Transformer đa ngữ có ngữ cảnh toàn câu **(S7)**. AER (Alignment Error Rate) đo tỷ lệ sai lệch giữa liên kết dự đoán và liên kết chuẩn sure/possible; chất lượng gióng hàng $85\text{–}90\%$ tương đương khoảng $10\text{–}15\%$ AER.
> 6. **Lan truyền lỗi và lệch miền:** Trong pipeline tuần tự không có cơ chế quay lui (backtracking), lỗi từ bước dịch, tách từ, gán nhãn POS hay gióng hàng đều không thể được sửa ở module WSD tiếng Anh, dẫn tới $P(\text{end-to-end correct}) \le \prod_i p_i < p_{\text{EN-WSD}}$ **(S7)**. Dữ liệu báo chí (VLSP 2013 / Penn Treebank) có ngữ pháp chuẩn, chính tả thống nhất và câu dài; phụ đề OPUS-100 dài trung bình $\approx 6$ từ, khẩu ngữ và tỉnh lược, khiến mọi thành phần đều suy giảm độ chính xác **(S3, S6)**.
> 7. **Đánh đổi giữa các phương pháp chọn nghĩa:** MFS không cần tính toán ngữ cảnh và rất mạnh với nghĩa phổ biến nhất, nhưng sai toàn bộ ở các nghĩa thứ cấp. Độ tương đồng gloss (Lesk) không cần ngữ liệu gán nhãn và giải thích được, nhưng nhạy cảm với sự lệch từ vựng giữa ngữ cảnh và định nghĩa. Gloss-aware Transformer xử lý tốt diễn đạt tương đương và đạt khả năng chuyển giao mạnh ($\approx 75\text{–}80\%$ WSD tiếng Anh), đổi lại tiêu tốn tài nguyên GPU/tính toán lớn **(S7–S9)**.
> 8. **Bẫy Precision và chỉ số Coverage:** Một hệ thống bảo thủ có thể từ chối gán nhãn mọi trường hợp khó để đẩy Precision lên cao trong khi bỏ sót đa số từ. Với Hauer & Kondrak (2021), $P = 0.81$ và $\text{Cov} = 0.25$ cho $\text{Recall} = 0.81 \times 0.25 = 0.2025$ ($20.25\%$) và $F_1 = \frac{2(0.81)(0.2025)}{0.81 + 0.2025} \approx 0.324$ ($32.4\%$) **(S8, S11)**. Tập chuẩn vàng cân bằng giúp ngăn nghĩa phổ biến (nơi MFS thắng dễ dàng) che lấp thất bại của hệ thống trên các nghĩa ít gặp **(S8)**.
> 9. **Tiến trình lịch sử:** Thập niên 1990 dùng ngữ liệu song ngữ cho thấy bản dịch làm lộ phân biệt từ vựng $\rightarrow$ thập niên 2000 dùng sense projection truyền nhãn qua gióng hàng từ $\rightarrow$ thập niên 2010 dùng biểu diễn đa ngữ dùng chung $\rightarrow$ thập niên 2020 dùng gióng hàng ngữ cảnh với Transformer kết nối trực tiếp từ và gloss **(S10)**. Các hệ thống hàng đầu vẫn chững lại quanh $\sim 80\%$ (Bevilacqua et al., 2021) vì mức độ đồng thuận của con người trên các ranh giới nghĩa hạt mịn của WordNet cũng chỉ đạt khoảng $\sim 80\%$ **(S9)**.
> 10. **Giới hạn WordNet tiếng Việt và hướng cải tiến:** Các bản WordNet tiếng Việt hiện có khác nhau về độ bao phủ và bảng nghĩa theo từng phiên bản, đồng thời còn yếu ở từ chuyên ngành và cụm đa từ MWE **(S11)**. Hướng cải tiến thực tế gồm: (a) đưa ngữ cảnh nhiều câu liền kề hoặc $k$-best translations vào bộ dịch NMT để giảm nhập nhằng tỉnh lược ở phụ đề; (b) tích hợp từ điển MWE trước bước gióng hàng; (c) kết hợp ràng buộc từ bản dịch (cho Precision cao) với mô hình WSD ngữ cảnh theo gloss làm phương án dự phòng (cho Coverage cao); và (d) phân tích lỗi theo tầng (`Translation -> alignment -> sense`) trên tập chuẩn vàng cân bằng **(S3, S8, S11)**.

## Tài liệu tham khảo

- Slide seminar: `Sense Tagger (local teaching source)` (slide 1–12; tài liệu môn học riêng tư, không xuất bản).
- Bevilacqua, M., Pasini, T., Raganato, A., & Navigli, R. (2021). *Recent trends in word sense disambiguation: A survey*. IJCAI 2021 (trích dẫn trên **S9**).
- Hauer, B., & Kondrak, G. (2021). Kết quả chuẩn precision/coverage của gán nhãn nghĩa dựa trên bản dịch (trích dẫn trên **S11**).
- Kho ngữ liệu song ngữ OPUS-100 (cặp câu phụ đề EN–VI trích dẫn trên **S3**); VnCoreNLP / RDRSegmenter, VLSP 2013, Penn Treebank, `awesome-align`, và Princeton / Vietnamese WordNet (trích dẫn trên **S6–S7, S11**).

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] | [[vi/Library/natural-language-processing/index|Natural Language Processing]].
