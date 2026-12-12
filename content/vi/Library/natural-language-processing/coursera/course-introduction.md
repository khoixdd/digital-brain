---
title: Coursera 1.1 — Giới thiệu môn Xử lý Ngôn ngữ Tự nhiên (Course Introduction)
note_id: natural-language-processing-coursera-course-introduction
lang: vi
type: article
order: 11
sources:
  - slides intro (local teaching source) (slides 1–14)
  - coursera/[1-1]Week 1 - Course Introduction/Course Introduction/1 - 1 - Course Introduction (14_11).txt
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 5e59a37dc037
tags:
  - natural-language-processing
  - coursera
  - nlp
  - introduction
  - ambiguity
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bài giảng Coursera NLP Tuần 1, Bài 1.1 của Stanford (*Course Introduction*, giảng viên Dan Jurafsky; tệp `slides intro (local teaching source)` và bản ghi lời giảng). Ký hiệu **(S5)** chỉ slide số 5.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung slide và lời giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích thêm, công thức toán và code Python chạy được để hỗ trợ tự học; chúng không có trong slide gốc.
> **Trạng thái duyệt.** Được tạo từ slide và lời giảng, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Bài giảng mở đầu này giới thiệu về **Xử lý Ngôn ngữ Tự nhiên (Natural Language Processing — NLP)**: các hệ thống NLP làm được gì trong thực tế, những bài toán con nào đã gần như được giải quyết so với những bài toán vẫn còn mở, vì sao ngôn ngữ con người về bản chất rất khó đối với máy tính, và vì sao NLP hiện đại dựa vào **các mô hình xác suất (probabilistic models)** học từ dữ liệu ngôn ngữ **(S1–S13)**. Bài giảng cũng điểm qua các phương pháp thống kê, ứng dụng thực tế và nền tảng toán – lập trình cần thiết cho cả khóa học **(S12–S13)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- Nhận diện các ứng dụng NLP cốt lõi — gồm hỏi đáp tự động, trích xuất thông tin, phân tích cảm xúc và dịch máy — cũng như phân loại các bài toán tiêu biểu theo mức độ trưởng thành kỹ thuật.
- Giải thích vì sao tính mơ hồ (từ vựng, cú pháp và đồng tham chiếu) xuất hiện phổ biến trong văn bản thông thường lẫn các tiêu đề báo hài hước kiểu "crash blossom".
- Nhận biết các thách thức thực tế khác trong hiểu ngôn ngữ tự nhiên: tiếng Anh phi chuẩn, phân đoạn từ, thành ngữ, từ mới, tri thức thế giới và tên thực thể dễ gây nhầm lẫn.
- Trình bày lý do NLP thống kê kết hợp tri thức ngôn ngữ và tri thức thế giới thông qua mô hình xác suất trên các đặc trưng văn bản thay vì chỉ dùng luật viết tay cứng nhắc.

## 1. Các ứng dụng thực tế của Xử lý Ngôn ngữ Tự nhiên

Sự bùng nổ dữ liệu trên Web và mạng xã hội đã tạo điều kiện cho các ứng dụng NLP quy mô lớn dựa trên dữ liệu trong bốn lĩnh vực tiêu biểu **(S2–S5, lời giảng)**.

### 1.1 Hỏi đáp tự động (Question Answering)

Một cột mốc tiêu biểu là hệ thống **Watson của IBM**, đã chiến thắng cuộc thi *Jeopardy!* vào ngày 16 tháng 2 năm 2011 **(S2)**. Với gợi ý ngôn ngữ tự nhiên phức tạp — *"William Wilkinson's 'An Account of the Principalities of Wallachia and Moldovia' inspired this author's most famous novel"* — hệ thống phải kết nối dữ kiện lịch sử và văn học để suy ra thực thể đáp án là **Bram Stoker** (tác giả tiểu thuyết *Dracula*) **(S2, lời giảng)**.

### 1.2 Trích xuất thông tin (Information Extraction)

**Trích xuất thông tin (Information Extraction — IE)** tự động chuyển đổi văn bản phi cấu trúc thành bản ghi có cấu trúc **(S3)**. Trong ví dụ tạo lịch hẹn từ email **(S3)**:

- **Email đầu vào:** `Subject: curriculum meeting`, `Date: January 15, 2012`, `To: Dan Jurafsky`, nội dung: *"Hi Dan, we've now scheduled the curriculum meeting. It will be in Gates 159 tomorrow from 10:00-11:30. -Chris"*.
- **Bản ghi cấu trúc trích xuất được:** `Event: Curriculum mtg`, `Date: Jan-16-2012`, `Start: 10:00am`, `End: 11:30am`, `Where: Gates 159`.

Hệ thống không chỉ nhận diện cụm `"Gates 159 tomorrow from 10:00-11:30"`, mà còn phải quy chiếu biểu thức thời gian tương đối (`"tomorrow"` tính từ ngày gửi email January 15, 2012 $\rightarrow$ `Jan-16-2012`) và chuẩn hóa tên sự kiện cùng địa điểm **(S3, lời giảng)**.

### 1.3 Phân tích cảm xúc theo khía cạnh (Sentiment Analysis)

Kết hợp IE và **phân tích cảm xúc (sentiment analysis)**, hệ thống khai thác các bài đánh giá sản phẩm trực tuyến (ví dụ máy ảnh kỹ thuật số) để **(S4, lời giảng)**:

1. **Trích xuất các thuộc tính (attributes)** mà người mua quan tâm (`zoom`, `affordability`, `size and weight`, `flash`, `ease of use`).
2. **Phân loại cảm xúc cấp câu** đối với từng thuộc tính và tổng hợp ý kiến qua nhiều bài đánh giá.

Với thuộc tính **Size and weight** (kích thước và trọng lượng), bài giảng đối chiếu các câu tích cực và tiêu cực **(S4)**:

- Tích cực ($\checkmark$): *"nice and compact to carry!"*
- Tích cực ($\checkmark$): *"since the camera is small and light, I won't need to carry around those heavy, bulky professional cameras either!"*
- Tiêu cực ($\times$): *"the camera feels flimsy, is plastic and very light in weight you have to be very delicate in the handling of this camera"*

> [!note] Bổ sung (Supplementary) — Vì sao phân tích cảm xúc theo khía cạnh khó hơn bắt từ khóa
> Cả câu đánh giá thứ hai và thứ ba đều dùng từ *"light"*. Ở câu thứ hai, *"small and light"* tương phản tích cực với những chiếc máy ảnh *"heavy, bulky"* (nặng, cồng kềnh); còn ở câu thứ ba, *"very light in weight"* đi cùng *"flimsy"* (ọp ẹp), *"plastic"* (nhựa) và *"delicate"* (dễ hỏng), mang nghĩa tiêu cực. Do đó, phân tích cảm xúc chính xác đòi hỏi mô hình hóa ngữ cảnh từ vựng và cách diễn đạt xung quanh thay vì chỉ tra danh sách từ tích cực/tiêu cực cố định.

### 1.4 Dịch máy (Machine Translation)

Dịch máy đảm nhiệm hai vai trò bổ trợ cho nhau **(S5)**:

- **Dịch hoàn toàn tự động (Fully automatic):** Dịch trực tiếp văn bản nguồn sang ngôn ngữ đích — chẳng hạn hệ thống *Phrasal* của Stanford dịch câu tiếng Trung `这不过是一个时间的问题.` thành *"This is only a matter of time."* **(S5)**.
- **Hỗ trợ biên dịch viên (Helping human translators):** Hỗ trợ người dịch bằng cách gợi ý danh sách xếp hạng các từ/cụm từ tiếp theo khi họ gõ. Với một đoạn tin tiếng Ả Rập và phần tiền tố tiếng Anh người dịch đã gõ là `"lebanese "`, giao diện MT đề xuất các gợi ý kế tiếp hợp lý (`president`, `suffered`, `exposed`, `president emile`, `before`, `presented`, `offer`) **(S5, lời giảng)**.

## 2. Thực trạng công nghệ ngôn ngữ (State of the Art)

Các bài toán NLP trải dài từ những thành phần đã tương đối hoàn thiện đến các hướng nghiên cứu mở còn rất thách thức **(S6)**.

| Mức độ trưởng thành | Bài toán | Ví dụ trong bài giảng & ghi chú |
| :--- | :--- | :--- |
| **Gần như đã giải quyết** | Phát hiện thư rác (Spam detection) | `"Let's go to Agra!"` ($\checkmark$) so với `"Buy V1AGRA ..."` ($\times$); bài toán phân loại tương đối dễ **(S6, lời giảng)** |
| **Gần như đã giải quyết** | Gán nhãn từ loại (POS tagging) | `Colorless/ADJ green/ADJ ideas/NOUN sleep/VERB furiously/ADV`; độ chính xác ~97%, đầu vào quan trọng cho phân tích cú pháp **(S6, lời giảng)** |
| **Gần như đã giải quyết** | Nhận diện thực thể tên (NER) | `Einstein/PERSON met with UN/ORG officials in Princeton/LOC` **(S6)** |
| **Đang tiến triển tốt** | Phân tích cảm xúc (Sentiment analysis) | `"Best roast chicken in San Francisco!"` (tích cực) so với `"The waiter ignored us for 20 minutes."` (tiêu cực) **(S6)** |
| **Đang tiến triển tốt** | Giải quyết đồng tham chiếu (Coreference resolution) | `"Carter told Mubarak he shouldn't run again."` — xác định `he` chỉ `Carter` hay `Mubarak` **(S6)** |
| **Đang tiến triển tốt** | Khử nhập nhằng nghĩa từ (WSD) | `"I need new batteries for my mouse."` — chuột máy tính hay động vật gặm nhấm **(S6)** |
| **Đang tiến triển tốt** | Phân tích cú pháp (Parsing) | `"I can see Alcatraz from the window!"` — khôi phục cấu trúc cây cú pháp **(S6)** |
| **Đang tiến triển tốt** | Dịch máy (MT) | Tiêu đề tin tiếng Trung sang *"The 13th Shanghai International Film Festival..."*; dùng được trên Web **(S6, lời giảng)** |
| **Đang tiến triển tốt** | Trích xuất thông tin (IE) | `"You're invited to our dinner party, Friday May 27 at 8:30"` $\rightarrow$ lịch `Party / May 27` **(S6)** |
| **Vẫn còn rất khó** | Hỏi đáp (QA) | Tổng hợp kiến thức mở như *"How effective is ibuprofen in reducing fever in patients with acute febrile illness?"* **(S6)** |
| **Vẫn còn rất khó** | Diễn giải tương đương (Paraphrase) | Phát hiện hai câu đồng nghĩa tổng quát, ví dụ `"XYZ acquired ABC yesterday"` $\leftrightarrow$ `"ABC has been taken over by XYZ"` **(S6)** |
| **Vẫn còn rất khó** | Tóm tắt văn bản (Summarization) | Tổng hợp nhiều sự kiện (`"The Dow Jones is up"`, `"The S&P500 jumped"`, `"Housing prices rose"`) thành `"Economy is good"` **(S6)** |
| **Vẫn còn rất khó** | Hội thoại (Dialog) | Tác vụ hẹp như đặt vé xem phim (`"Where is Citizen Kane playing in SF?"` $\rightarrow$ `"Castro Theatre at 7:30..."`) làm được, nhưng hội thoại người–máy tổng quát vẫn rất khó **(S6, lời giảng)** |

### 2.1 Các bài toán gần như đã giải quyết

Phát hiện thư rác, gán nhãn từ loại (POS tagging) và nhận diện thực thể tên (NER) đã đạt độ chính xác rất cao trên văn bản chuẩn **(S6)**. Dù không bộ lọc nào chặn tuyệt đối 100% thư rác mà không có nhầm lẫn, phân loại nhị phân spam tương đối dễ; trong khi đó POS tagging (~97% độ chính xác) và NER cung cấp đặc trưng nền tảng tin cậy cho các bài toán sâu hơn như phân tích cú pháp **(S6, lời giảng)**.

### 2.2 Các bài toán đang tiến triển tốt

Phân tích cảm xúc, đồng tham chiếu, WSD, phân tích cú pháp, dịch máy trên Web và trích xuất thông tin đã đủ tốt để ứng dụng thương mại rộng rãi, dù vẫn mắc lỗi đáng kể trên đầu vào mơ hồ hoặc ngoài miền dữ liệu **(S6, lời giảng)**. Chẳng hạn, xác định `"he"` trong `"Carter told Mubarak he shouldn't run again"` đòi hỏi tri thức về thế giới và ngữ cảnh diễn ngôn vượt ra ngoài ngữ pháp cục bộ **(S6)**.

### 2.3 Các bài toán vẫn còn rất khó

Suy luận ngữ nghĩa sâu và tổng hợp đa tài liệu — hỏi đáp mở/y sinh, nhận diện diễn giải tương đương tổng quát, tóm tắt trừu tượng nhiều nguồn và hội thoại tự do không ràng buộc — vẫn là những bài toán thực sự khó **(S6, lời giảng)**.

## 3. Vì sao hiểu ngôn ngữ tự nhiên lại khó

### 3.1 Tính mơ hồ (Ambiguity) và "Crash Blossoms"

**Tính mơ hồ (ambiguity)** xảy ra bất cứ khi nào một dạng bề mặt (surface form) có nhiều cách diễn giải hợp lệ **(lời giảng)**. Những tiêu đề báo có thật — được gọi là **"crash blossoms"** — minh họa cách tính mơ hồ cú pháp và từ vựng tạo ra những cách hiểu hài hước ngoài ý muốn **(S7, lời giảng)**:

1. **"Violinist Linked to JAL Crash Blossoms"** (tiêu đề khai sinh tên gọi *crash blossom*):
   - *Cách phân tích sai hài hước:* `linked` bị hiểu là động từ chính, liên kết nghệ sĩ vĩ cầm với một vật thể tên là `"JAL crash blossoms"`.
   - *Cách hiểu đúng theo ý tác giả:* `blossoms` mới là động từ chính ("nở rộ / tỏa sáng"), còn `"linked to JAL crash"` là mệnh đề quan hệ rút gọn bổ nghĩa cho `Violinist` **(lời giảng)**.
2. **"Teacher Strikes Idle Kids"** (mơ hồ từ loại / cú pháp):
   - *Ý định gốc:* `strikes` (danh từ, chủ ngữ) + `idle` (ngoại động từ) + `kids` (tân ngữ) — các cuộc đình công của giáo viên khiến học sinh phải nghỉ học **(lời giảng)**.
   - *Cách hiểu hài hước:* `Teacher` (chủ ngữ) + `strikes` (động từ, "đánh") + `idle kids` (tân ngữ) **(lời giảng)**.
3. **"Red Tape Holds Up New Bridges"** (mơ hồ nghĩa từ & thành ngữ):
   - *Ý định gốc:* thủ tục rườm rà (`red tape`) làm trì hoãn (`holds up` = delays) việc xây cầu mới **(lời giảng)**.
   - *Cách hiểu hài hước:* cuộn băng keo màu đỏ theo nghĩa đen đang chống đỡ (`holds up` = supports) những cây cầu mới **(lời giảng)**.
4. **"Hospitals Are Sued by 7 Foot Doctors"** (mơ hồ phân nhóm cụm danh từ):
   - `[7] [foot doctors]` (bảy bác sĩ chuyên khoa bàn chân) so với `[7-foot] [doctors]` (những bác sĩ cao 7 feet) **(S7)**.
5. **"Juvenile Court to Try Shooting Defendant"** (mơ hồ từ vựng + phân từ):
   - Tòa án xét xử (`try`) bị cáo trong vụ nổ súng (`shooting defendant`) so với việc tòa án định bắn bị cáo **(S7)**.
6. **"Local High School Dropouts Cut in Half"** (mơ hồ thành ngữ so với nghĩa đen):
   - Tỷ lệ bỏ học giảm một nửa so với việc cắt đôi học sinh bỏ học theo nghĩa đen **(S7)**.

### 3.2 Tính mơ hồ cấu trúc phổ biến

Tính mơ hồ không chỉ xuất hiện ở các tiêu đề báo kỳ quặc; nó **phổ biến khắp nơi** ngay cả trong văn phong báo chí nghiêm túc bình thường **(S8, lời giảng)**. Hãy xét tiêu đề *New York Times* (17/05/2000): `"Fed raises interest rates"` (và bản đầy đủ `"Fed raises interest rates 0.5%"`) **(S8)**.

Người đọc nhận ra ngay nghĩa tài chính duy nhất tự nhiên, nhưng bộ phân tích cú pháp lại nhìn thấy nhiều cây phân tích hợp ngữ pháp **(S8, lời giảng)**:

1. **Cách phân tích đúng (ý định gốc)** (`raises` = động từ chính):
   - *Cấu trúc cụm từ (Phrase structure):* `[S [NP Fed] [VP [V raises] [NP interest rates]]]`.
   - *Cấu trúc phụ thuộc (Dependency structure):* `raises` là động từ gốc, có chủ ngữ `Fed` và tân ngữ `rates` (được bổ nghĩa bởi `interest`) **(lời giảng)**.
2. **Cách phân tích thay thế trên tiêu đề ngắn** (`interest` = động từ chính):
   - `[S [NP Fed raises] [VP [V interest] [NP rates]]]` — tức là các đợt tăng lương của Fed (`Fed raises`) làm cho lãi suất thấy hứng thú (`interest rates`) **(lời giảng)**.
3. **Cách phân tích thay thế trên `"Fed raises interest rates 0.5%"`** (`rates` = động từ chính):
   - `[S [NP Fed raises interest] [VP [V rates] [NP 0.5%]]]` — tức là sự quan tâm tới các đợt tăng của Fed (`Fed raises interest`) đánh giá/xếp hạng (`rates`) mức `0.5%` **(lời giảng)**.

```mermaid
flowchart TD
  subgraph "Parse 1 (Intended): raises = root verb"
    R1["raises (VBZ, root)"] -->|subj| F1["Fed (NNP)"]
    R1 -->|obj| RT1["rates (NNS)"]
    RT1 -->|nn| I1["interest (NN)"]
  end
  subgraph "Parse 2 (Implausible): interest = root verb"
    I2["interest (VBP, root)"] -->|subj| RS2["raises (NNS)"]
    RS2 -->|nn| F2["Fed (NNP)"]
    I2 -->|obj| RT2["rates (NNS)"]
  end
  subgraph "Parse 3 (5-word headline): rates = root verb"
    RT3["rates (VBZ, root)"] -->|subj| I3["interest (NN)"]
    I3 -->|nn| RS3["raises (NNS)"]
    RS3 -->|nn| F3["Fed (NNP)"]
    RT3 -->|obj| P3["0.5% (CD)"]
  end
```

Khi câu dài hơn, số lượng cây cú pháp hợp lệ tăng theo tổ hợp, vì vậy bộ phân tích cú pháp phải học các ưu tiên thống kê để loại bỏ những cách hiểu vô lý **(lời giảng)**.

### 3.3 Các thách thức ngôn ngữ và dữ liệu khác

Ngoài tính mơ hồ, bài toán hiểu ngôn ngữ tự nhiên còn đối mặt với sáu rào cản thực tế khác **(S10, lời giảng)**:

- **Tiếng Anh phi chuẩn (Non-standard English):** Các bài đăng mạng xã hội (như tweet *"Great job @justinbieber! Were SOO PROUD of what youve accomplished! U taught us 2 #neversaynever & you yourself should never give up either♥"*) trộn lẫn viết hoa tùy ý, kéo dài ký tự (`SOO`), thiếu dấu nháy đơn (`Were`, `youve`), viết tắt (`U`, `2`), hashtag, tên tài khoản và ký hiệu cảm xúc — làm sụp đổ các bộ gán nhãn/phân tích cú pháp huấn luyện trên văn bản báo chí sạch **(S10, lời giảng)**.
- **Vấn đề phân đoạn (Segmentation issues):** Trong `"the New York-New Haven Railroad"`, bộ tách từ phải nhóm `[New York]` và `[New Haven]` qua dấu gạch nối thay vì tách sai thành `[New] [York-New] [Haven]` (vốn xem `York-New` như một từ ghép có gạch nối kiểu `in-law`) **(S10, lời giảng)**.
- **Thành ngữ (Idioms):** Các cụm không suy được nghĩa từ từng từ thành phần như `dark horse`, `get cold feet`, `lose face`, `throw in the towel` **(S10)**.
- **Từ mới (Neologisms):** Những từ mới xuất hiện như `unfriend`, `Retweet`, `bromance` chưa có trong từ điển cố định **(S10)**.
- **Tri thức thế giới (World knowledge):** Hiểu sự khác biệt giữa *"Mary and Sue are sisters."* (chị em ruột của nhau) và *"Mary and Sue are mothers."* (mỗi người là mẹ của con họ, không phải mẹ của nhau) đòi hỏi tri thức nền về quan hệ gia đình và sinh học **(S10)**.
- **Tên thực thể dễ gây nhầm lẫn (Tricky entity names):** Tên riêng cấu tạo từ các từ tiếng Anh thông dụng — tên phim/bài hát (*"Where is A Bug's Life playing ..."*, *"Let It Be was recorded ..."*) hay tên gen sinh học (*"... a mutation on the for gene ..."*) — khiến việc xác định ranh giới thực thể trở nên khó khăn **(S10, lời giảng)**.

## 4. Mô hình xác suất và lộ trình môn học

### 4.1 Kết hợp tri thức ngôn ngữ và tri thức thế giới bằng xác suất

Để vượt qua tính mơ hồ và nhiễu dữ liệu, hệ thống NLP cần ba thành phần **(S11)**:

1. **Tri thức về ngôn ngữ** (cú pháp, hình thái học, cách dùng từ).
2. **Tri thức về thế giới** (sự kiện thực tế, quan hệ thông thường).
3. **Một cơ chế kết hợp các nguồn tri thức đó.**

NLP thống kê hiện đại thực hiện điều này thông qua **các mô hình xác suất xây dựng từ dữ liệu ngôn ngữ** **(S11)**. Ví dụ, thống kê trên kho ngữ liệu giúp mô hình dịch gán xác suất cao cho phép dịch tự nhiên và xác suất rất thấp cho phép dịch từng từ vô nghĩa **(S11)**:

- $P(\text{"maison"} \rightarrow \text{"house"})$ **cao (high)**.
- $P(\text{"L'avocat général"} \rightarrow \text{"the general avocado"})$ **thấp (low)** (dù đứng riêng, *avocat* vừa có nghĩa "quả bơ" vừa có nghĩa "luật sư", còn *général* có nghĩa "tổng/tướng").

Quan trọng hơn về mặt thực hành, **các đặc trưng văn bản thô sơ thường đã giải quyết được một nửa công việc** — các tín hiệu bề mặt đơn giản và quy luật thống kê mang lại sức mạnh dự đoán rất lớn ngay cả khi chưa hiểu sâu toàn bộ ngữ nghĩa **(S11, lời giảng)**.

> [!note] Bổ sung (Supplementary) — Khử nhập nhằng xác suất dưới dạng bài toán argmax
> Trong nhiều bài toán NLP thống kê (gán nhãn từ loại, phân tích cú pháp, WSD, dịch máy), việc giải quyết tính mơ hồ được phát biểu thành bài toán chọn cách diễn giải $\hat{y}$ có xác suất cao nhất trong tập các phân tích hợp lệ $\mathcal{Y}(x)$ ứng với chuỗi quan sát $x$:
>
> $$\hat{y} = \arg\max_{y \in \mathcal{Y}(x)} P(y \mid x)$$
>
> Nhờ ước lượng $P(y \mid x)$ (hoặc điểm số tuyến tính log trên các đặc trưng ngôn ngữ và ngữ cảnh) từ kho ngữ liệu lớn, mô hình ưu tiên một cách có hệ thống chuỗi `"Fed/NNP raises/VBZ interest/NN rates/NNS"` thay vì `"Fed/NNP raises/NNS interest/VBP rates/NNS"`.

> [!example] Bổ sung (Supplementary) — Minh họa Python: Mô hình dựa trên luật và mô hình xác suất khử nhập nhằng POS
> Đoạn mã Python chỉ dùng thư viện chuẩn dưới đây mô phỏng tính mơ hồ của câu `"Fed raises interest rates"` từ **(S8)**. Trước tiên, bộ phân tích thuần luật liệt kê mọi tổ hợp từ loại thỏa mãn mẫu `Chủ ngữ + Động từ + Tân ngữ` đơn giản. Sau đó, một mô hình xác suất bigram + xác suất phát xạ đơn giản chấm điểm từng ứng viên và chọn ra cách đọc tài chính đúng.
>
> ```python
> import math
>
> words = ["Fed", "raises", "interest", "rates"]
>
> # Ambiguous lexicon: candidate POS tags per word
> lexicon = {
>     "Fed": ["NNP"],
>     "raises": ["VBZ", "NNS"],
>     "interest": ["NN", "VBP"],
>     "rates": ["NNS", "VBZ"],
> }
>
> # Simple syntactic validator: must have exactly one finite verb (VBZ/VBP)
> # preceded by a noun-sequence subject and followed by a noun-sequence object.
> def is_valid_svo(tags):
>     verb_idx = [i for i, t in enumerate(tags) if t in ("VBZ", "VBP")]
>     if len(verb_idx) != 1:
>         return False
>     v = verb_idx[0]
>     # Must have non-empty subject before v and non-empty object after v
>     if v == 0 or v == len(tags) - 1:
>         return False
>     # Agreement check: singular subject head (NNP/NN) -> VBZ; plural (NNS) -> VBP
>     subj_head = tags[v - 1]
>     if subj_head in ("NNP", "NN") and tags[v] != "VBZ":
>         return False
>     if subj_head == "NNS" and tags[v] != "VBP":
>         return False
>     return True
>
> # Enumerate all rule-valid tag sequences
> def generate(idx=0, current=()):
>     if idx == len(words):
>         if is_valid_svo(current):
>             yield current
>         return
>     for tag in lexicon[words[idx]]:
>         yield from generate(idx + 1, current + (tag,))
>
> candidates = list(generate())
>
> # Toy corpus-derived probabilities: P(word | tag) and bigram P(tag_i | tag_{i-1})
> p_emit = {
>     ("Fed", "NNP"): 0.90,
>     ("raises", "VBZ"): 0.75,
>     ("raises", "NNS"): 0.25,
>     ("interest", "NN"): 0.88,
>     ("interest", "VBP"): 0.12,
>     ("rates", "NNS"): 0.85,
>     ("rates", "VBZ"): 0.15,
> }
> p_trans = {
>     ("<s>", "NNP"): 0.70,
>     ("NNP", "VBZ"): 0.55,
>     ("NNP", "NNS"): 0.15,
>     ("VBZ", "NN"): 0.35,
>     ("NNS", "VBP"): 0.30,
>     ("VBP", "NNS"): 0.40,
>     ("NN", "NNS"): 0.45,
> }
>
> def log_prob(tags):
>     prev = "<s>"
>     score = 0.0
>     for w, t in zip(words, tags):
>         score += math.log(p_trans[(prev, t)]) + math.log(p_emit[(w, t)])
>         prev = t
>     return score
>
> scored = sorted(((log_prob(c), c) for c in candidates), reverse=True)
> print(f"Rule-valid parses found: {len(candidates)}")
> for lp, tags in scored:
>     print(f"  {' '.join(f'{w}/{t}' for w, t in zip(words, tags))} -> logP={lp:.3f}")
> print(f"Selected: {scored[0][1]}")
> # Rule-valid parses found: 2
> #   Fed/NNP raises/VBZ interest/NN rates/NNS -> logP=-3.486
> #   Fed/NNP raises/NNS interest/VBP rates/NNS -> logP=-8.148
> # Selected: ('NNP', 'VBZ', 'NN', 'NNS')
> ```

### 4.2 Nội dung, ứng dụng và kiến thức tiên quyết của môn học

Khóa học giảng dạy **lý thuyết và phương pháp cốt lõi của NLP thống kê** cho **các ứng dụng thực tế bền vững** **(S12)**:

- **Phương pháp cốt lõi:** Thuật toán Viterbi, bộ phân loại Naïve Bayes và Maximum Entropy (Maxent), mô hình ngôn ngữ $N$-gram, phân tích cú pháp thống kê, cùng chỉ mục đảo (inverted index), tf-idf và các mô hình vector biểu diễn nghĩa **(S12)**.
- **Ứng dụng trọng tâm:** Trích xuất thông tin, sửa lỗi chính tả, truy hồi thông tin (information retrieval) và phân tích cảm xúc **(S12)**.
- **Yêu cầu tiên quyết & hình thức học:** Đại số tuyến tính cơ bản (vector, ma trận), lý thuyết xác suất cơ bản và lập trình Java hoặc Python cho bài tập lập trình hàng tuần, đi kèm các câu hỏi trắc nghiệm ngắn trong video có thể làm lại **(S9, S13)**.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Hiểu lầm: "Tính mơ hồ chỉ xảy ra trong câu đùa hoặc tiêu đề báo viết ẩu."** Thực tế, tính mơ hồ *phổ biến* ngay cả trong văn bản chuẩn xác nhất (như tiêu đề *The New York Times* `"Fed raises interest rates"`). Con người vô thức loại bỏ cách hiểu vô lý nhờ tri thức thế giới, còn bộ phân tích cú pháp thấy toàn bộ các tổ hợp hợp ngữ pháp **(S8, lời giảng)**.
- **Phân biệt: Độ chính xác của tác vụ thành phần so với hiểu ngôn ngữ toàn phần.** Đạt độ chính xác cao ở một bước trung gian như POS tagging (~97%) hay lọc thư rác không có nghĩa bài toán hiểu ngôn ngữ đã được giải quyết; hỏi đáp mở, diễn giải tương đương, tóm tắt đa văn bản và hội thoại tự do vẫn rất khó **(S6)**.
- **Phân biệt: Tín hiệu từ vựng bề mặt so với cảm xúc theo ngữ cảnh.** Cùng một từ `"light"` có thể thể hiện sự gọn nhẹ tích cực (`"small and light"`) hoặc chất lượng ọp ẹp tiêu cực (`"flimsy, is plastic and very light"`) tùy theo từ xung quanh và thuộc tính đang xét **(S4)**.
- **Phân biệt: Ranh giới phân đoạn từ so với dấu câu.** Dấu gạch nối không luôn nối một từ đơn; `"New York-New Haven"` đòi hỏi nhận ra thực thể đa từ trải qua khoảng trắng và dấu gạch nối thay vì tách máy móc theo khoảng trắng **(S10)**.

## Tóm tắt

- NLP thúc đẩy nhiều ứng dụng thực tiễn như hỏi đáp tự động (IBM Watson), trích xuất thông tin (email sang lịch hẹn, trích xuất thuộc tính), phân tích cảm xúc theo khía cạnh và dịch máy tự động lẫn hỗ trợ người dịch **(S2–S5)**.
- Công nghệ ngôn ngữ chia thành ba nhóm: **gần như đã giải quyết** (lọc spam, POS tagging, NER), **đang tiến triển tốt** (cảm xúc, đồng tham chiếu, WSD, parsing, MT, IE) và **vẫn còn rất khó** (hỏi đáp phức tạp, paraphrase, tóm tắt, hội thoại) **(S6)**.
- NLP khó vì **tính mơ hồ hiện diện khắp nơi** (qua các "crash blossoms" và tiêu đề chuẩn như `"Fed raises interest rates 0.5%"`), đồng thời văn bản thực tế chứa tiếng Anh phi chuẩn, lỗi phân đoạn, thành ngữ, từ mới, phụ thuộc tri thức thế giới và tên thực thể dễ nhầm **(S7–S8, S10)**.
- NLP thống kê giải quyết bài toán bằng cách kết hợp tri thức ngôn ngữ và tri thức thế giới trong **các mô hình xác suất** học từ dữ liệu, nơi ngay cả các đặc trưng văn bản thô sơ cũng thường giải quyết được một nửa vấn đề **(S11–S12)**.

## Câu hỏi ôn tập

1. Hãy nêu một ví dụ trong bài giảng về cách **Trích xuất thông tin (IE)** chuyển văn bản phi cấu trúc thành dữ liệu có cấu trúc, và chỉ ra một suy luận ngầm cần thiết ngoài việc khớp từ khóa.
2. Vì sao bài giảng xếp **lọc spam** và **POS tagging** vào nhóm "gần như đã giải quyết", **dịch máy** và **parsing** vào nhóm "đang tiến triển tốt", còn **tóm tắt** và **hội thoại** vào nhóm "vẫn còn rất khó"?
3. Giải thích hai cách phân tích cú pháp cạnh tranh nhau của tiêu đề *"Teacher Strikes Idle Kids"* và hai cách đọc của *"Fed raises interest rates"*.
4. Kể tên bốn thách thức ngoài tính mơ hồ cú pháp/từ vựng (từ **S10**) làm cho hiểu ngôn ngữ tự nhiên trở nên khó khăn, kèm một ví dụ cụ thể cho mỗi thách thức.
5. Vì sao một bộ phân tích cú pháp thuần luật có thể thất bại trên tiêu đề báo thông thường dù luật ngữ pháp của nó đúng, và mô hình xác suất khắc phục điều này như thế nào?

> [!question]- Đáp án ngắn
> 1. Ở **(S3)**, một email (`"It will be in Gates 159 tomorrow from 10:00-11:30"`) được chuyển thành bản ghi lịch hẹn có cấu trúc (`Event`, `Date`, `Start`, `End`, `Where`). Ngoài việc nhận diện thực thể, hệ thống phải quy chiếu biểu thức thời gian tương đối `"tomorrow"` dựa trên ngày gửi email (`January 15, 2012` $\rightarrow$ `Jan-16-2012`).
> 2. Lọc spam là bài toán phân loại nhị phân tương đối dễ, còn POS tagging đạt ~97% độ chính xác trên văn bản chuẩn. Dịch máy, parsing, đồng tham chiếu, WSD, cảm xúc và IE đủ tốt cho sản phẩm thực tế nhưng vẫn sai trên câu mơ hồ hoặc ngoài miền. Hỏi đáp mở, paraphrase, tóm tắt trừu tượng đa tài liệu và hội thoại tổng quát đòi hỏi suy luận ngữ nghĩa sâu, tổng hợp đa nguồn và tri thức thế giới rộng.
> 3. Trong *"Teacher Strikes Idle Kids"*, `idle` có thể là động từ chính (đình công khiến học sinh nhàn rỗi/nghỉ học) hoặc `strikes` là động từ chính và `idle` là tính từ (giáo viên đánh học sinh lười biếng). Trong *"Fed raises interest rates"*, `raises` có thể là động từ chính (Fed tăng lãi suất) hoặc `interest` là động từ chính (`Fed raises` — các đợt tăng của Fed — làm lãi suất thấy hứng thú).
> 4. Bốn trong sáu thách thức: (a) **Tiếng Anh phi chuẩn** (tweet `"SOO PROUD"`, `"U taught us 2"`, `"#neversaynever"`); (b) **Phân đoạn từ** (`"New York-New Haven"` phải tách thành `New York` và `New Haven`, không phải `York-New`); (c) **Thành ngữ** (`"dark horse"`, `"get cold feet"`); (d) **Từ mới** (`"unfriend"`, `"Retweet"`, `"bromance"`); (e) **Tri thức thế giới** (`"Mary and Sue are sisters"` so với `"Mary and Sue are mothers"`); (f) **Tên thực thể dễ nhầm** (*"A Bug's Life"*, *"Let It Be"*, *"for gene"*).
> 5. Ngữ pháp thuần luật chấp nhận mọi cây cú pháp đúng quy tắc, bao gồm cả các cách hiểu vô lý về mặt ngữ nghĩa (như xem `interest` hoặc `rates` là động từ chính trong `"Fed raises interest rates 0.5%"`). Mô hình xác suất huấn luyện trên kho ngữ liệu gán xác suất cho từ loại, chuyển tiếp cú pháp và ưu tiên ngữ nghĩa, qua đó xếp hạng cách hiểu hợp lý cao hơn hẳn các phương án phi lý.

## Tài liệu tham khảo

- Slide bài giảng: `slides intro (local teaching source)` (slides 1–14, Dan Jurafsky, Stanford NLP).
- Bản ghi lời giảng: `coursera/[1-1]Week 1 - Course Introduction/Course Introduction/1 - 1 - Course Introduction (14_11).txt`.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
