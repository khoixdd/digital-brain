---
title: Coursera 4.2 — Nhận dạng thực thể có tên và mô hình chuỗi entropy cực đại (Named Entity Recognition and MaxEnt Sequence Models)
note_id: natural-language-processing-coursera-named-entity-recognition
lang: vi
type: article
order: 42
sources:
  - slides 04-02-Introducing the Tasks-v2 (local teaching source) (L1, slides 1–10) & transcript
  - slides 04-02-Evaluation of Named Entity Recognition-v2 (local teaching source) (L2, slides 1–4) & transcript
  - slides 04-02-Sequence Models for Named Entity Recognition (local teaching source) (L3, slides 1–7) & transcript
  - slides 04-02-Maximum Entropy Sequence Models-v2 (local teaching source) (L4, slides 1–11) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: c37016d9f3a2
tags:
  - natural-language-processing
  - coursera
  - information-extraction
  - ner
  - memm
  - sequence-labeling
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bốn bài trong thư mục Coursera `[4-2]Week 4 - Named entity recognition and Maximum Entropy Sequence Models` (Christopher Manning): slide và transcript. **(L3 S5)** = bài 3, slide 5.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm ví dụ có lời giải và code Python chạy được, không có trong bài giảng.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Thư mục này áp dụng các bộ phân loại maxent của [[vi/Library/natural-language-processing/coursera/maximum-entropy-classifiers|Coursera 4.1]] cho **chuỗi**. Nó giới thiệu trích xuất thông tin và tác vụ con chủ chốt của nó, nhận dạng thực thể có tên (L1); cho thấy precision, recall và $F_1$ được tính theo từng thực thể và vì sao lỗi ranh giới bị phạt hai lần (L2); đặt NER thành bài toán gán nhãn token với mã hóa IO hoặc IOB và các đặc trưng phong phú như chuỗi con ký tự và hình dạng từ (L3); và xây dựng **mô hình Markov entropy cực đại (MEMM)**, giải mã theo kiểu tham lam, với beam hoặc với Viterbi, kết thúc bằng một cái nhìn ngắn về CRF (L4).

**Mục tiêu học tập.** Sau thư mục này, bạn có thể:

- mô tả trích xuất thông tin và nhận dạng thực thể có tên cùng các ứng dụng của chúng;
- tính precision, recall và $F_1$ ở mức thực thể, và giải thích vì sao một lỗi ranh giới được tính vừa là dương giả vừa là âm giả;
- mã hóa thực thể bằng nhãn IO và IOB và nêu sự đánh đổi giữa chúng;
- thiết kế đặc trưng cho NER: từ, ngữ cảnh, nhãn từ loại, nhãn trước đó, chuỗi con ký tự và hình dạng từ;
- giải thích cách một MEMM đưa ra các quyết định maxent cục bộ có điều kiện theo các nhãn trước, và so sánh suy luận tham lam, beam và Viterbi;
- nêu CRF khác MEMM ở điểm nào.

## 1. Trích xuất thông tin và nhận dạng thực thể có tên (L1)

Các hệ thống **trích xuất thông tin (information extraction, IE)** (L1 S2):

- tìm và hiểu những phần liên quan, có giới hạn, của văn bản;
- thu thập thông tin từ nhiều đoạn văn bản;
- tạo ra một biểu diễn có cấu trúc của thông tin liên quan: các **quan hệ (relations)** theo nghĩa cơ sở dữ liệu, còn gọi là một **cơ sở tri thức (knowledge base)**.

Mục tiêu của chúng là (1) tổ chức thông tin sao cho hữu ích với con người và (2) đưa thông tin về một dạng chính xác về ngữ nghĩa, cho phép các thuật toán máy tính suy luận tiếp (L1 S2).

IE trích xuất thông tin rõ ràng, mang tính sự kiện—đại khái, *ai đã làm gì với ai, khi nào?* (L1 S3). Ví dụ, từ báo cáo của công ty, nó thu thập doanh thu, lợi nhuận, thành viên hội đồng quản trị và trụ sở. Câu *"The headquarters of BHP Billiton Limited, and the global headquarters of the combined BHP Billiton Group, are located in Melbourne, Australia."* cho ra quan hệ `headquarters("BHP Biliton Limited", "Melbourne, Australia")`. Một miền khác là học các tương tác thuốc–sản phẩm gen từ tài liệu y khoa (L1 S3).

**IE mức thấp** nay đã phổ biến trong các ứng dụng như Apple Mail hay Google Mail và trong việc đánh chỉ mục web, và thường có vẻ dựa trên biểu thức chính quy và danh sách tên (L1 S4). Ví dụ trong transcript: Apple Mail nhận ra một ngày tháng và đề nghị tạo sự kiện lịch; Google trả lời truy vấn *bhp billiton headquarters* bằng "Best guess for BHP Billiton Ltd. Headquarters is Melbourne, London" (L1 S5)—gần đúng, vì công ty có cấu trúc kép.

**Nhận dạng thực thể có tên (named entity recognition, NER)** là một tác vụ con rất quan trọng: **tìm và phân loại tên trong văn bản** (L1 S6–S8). Trong *"The decision by the independent MP Andrew Wilkie to withdraw his support for the minority Labor government … When, after the 2010 election, Wilkie, Rob Oakeshott, Tony Windsor and the Greens agreed to support Labor …"*, hệ thống trước hết tìm phạm vi của mỗi tên (ví dụ hai token *Andrew Wilkie*) rồi phân loại nó: Person (*Andrew Wilkie*, *Rob Oakeshott*, *Tony Windsor*), Organization (*Labor*, *the Greens*), Date (*2010*), Location (L1 S8).

Transcript giải thích tên gọi: một *thực thể (entity)* vốn là một vật rời rạc trong thế giới, và một thực thể *có tên* là thực thể mang tên (một người, chứ không phải cái ghế họ đang ngồi). Trong thực tế, NER có nghĩa là chọn ra các tên và những mục dễ phân biệt tương tự; **ngày tháng, thời gian và số lượng thường được tính vào**, dù chúng không phải thực thể theo nghĩa ban đầu.

**Ứng dụng** (L1 S9):

- thực thể có tên có thể được đánh chỉ mục, tạo liên kết, …;
- cảm xúc có thể được gán cho công ty hay sản phẩm;
- nhiều quan hệ IE là liên kết giữa các thực thể có tên;
- trong hỏi đáp, câu trả lời thường là thực thể có tên.

Cụ thể, nhiều trang web gắn thẻ thực thể kèm liên kết tới trang tiểu sử hay trang chủ đề; các dịch vụ như OpenCalais của Reuters, Evri, AlchemyAPI và Term Extraction của Yahoo làm việc này; và Apple/Google/Microsoft cung cấp các bộ nhận dạng thông minh cho nội dung văn bản (L1 S9).

## 2. Đánh giá NER (L2)

**Tác vụ** (L2 S2) là dự đoán các thực thể trong văn bản: *Foreign Ministry* (ORG), *spokesman* (O), *Shen Guofang* (PER), *told* (O), *Reuters* (ORG). Thực thể có thể trải trên nhiều token, nên hệ thống phải đúng cả **ranh giới** lẫn **lớp**. Cách đánh giá chuẩn là **theo thực thể, không theo token** (L2 S2).

Trong ví dụ của transcript có ba thực thể chuẩn; nếu hệ thống tìm đúng *Foreign Ministry* và *Reuters* nhưng bỏ sót *Shen Guofang*, nó có 2 dương thật và 1 âm giả: precision 100%, recall 2/3.

**Lỗi ranh giới** (L2 S3). Precision và recall đơn giản khi chỉ có một kích thước đơn vị (văn bản, như trong IR hay phân loại văn bản), nhưng hành xử kỳ lạ với IE/NER, nơi **lỗi ranh giới rất phổ biến**. Trong *First Bank of Chicago announced earnings …*, thực thể chuẩn là *First Bank of Chicago* (ORG), nhưng một hệ thống chỉ gán nhãn *Bank of Chicago* mắc lỗi ranh giới (*First* cũng là một danh từ chung, nên lỗi này dễ hiểu):

- khẳng định chuẩn "ORG trên token 1–4" không được khớp: một **âm giả**;
- khẳng định của hệ thống "ORG trên token 2–4" là sai: một **dương giả**.

Lần trượt suýt đúng này **được tính vừa là dương giả vừa là âm giả**, nên **không chọn gì cả lại tốt hơn** (L2 S3). Các độ đo khác, như **bộ chấm MUC**, cho điểm một phần theo các luật phức tạp; nhưng vì mức điểm một phần nên cho là bao nhiêu thì mang tính tùy ý, phần lớn cộng đồng dùng độ đo $F_1$ thông thường (L2 S3, transcript).

> [!example] Bổ sung — một lần trượt suýt đúng có thể làm giảm $F_1$
> Giả sử một văn bản có bốn thực thể chuẩn và hệ thống tìm đúng chính xác ba. Nếu nó còn xuất ra lần trượt *Bank of Chicago*, nó có 3 TP, 1 FP và 1 FN: $P = R = F_1 = 0.75$. Nếu nó không xuất gì cho thực thể đó, nó có 3 TP, 0 FP và 1 FN: $P = 1$, $R = 0.75$, $F_1 = 0.86$. Đoạn Python ở Mục 5 tính cả hai.

## 3. Mô hình chuỗi cho NER (L3)

**Cách tiếp cận học máy** (L3 S2):

- **Huấn luyện.** (1) Thu thập một tập văn bản huấn luyện đại diện; (2) gán nhãn mỗi token bằng lớp thực thể của nó hoặc "khác" (**O**); (3) thiết kế các bộ trích đặc trưng phù hợp với văn bản và các lớp; (4) huấn luyện một bộ phân loại chuỗi để dự đoán nhãn từ dữ liệu.
- **Kiểm thử.** (1) Nhận một tập văn bản kiểm thử; (2) chạy suy luận của mô hình chuỗi để gán nhãn mỗi token; (3) xuất ra các thực thể đã nhận dạng.

**Mã hóa lớp** (L3 S3). Với *Fred showed Sue Mengqiu Huang 's new painting*:

| Token | Mã hóa IO | Mã hóa IOB |
| --- | --- | --- |
| Fred | PER | B-PER |
| showed | O | O |
| Sue | PER | B-PER |
| Mengqiu | PER | B-PER |
| Huang | PER | I-PER |
| 's | O | O |
| new | O | O |
| painting | O | O |

- **IO (inside–outside)** là cách tự nhiên, nhưng **không tách được các thực thể kề nhau cùng lớp**: *Sue Mengqiu Huang* thành một người thay vì hai.
- **IOB** thêm tiền tố **B** (bắt đầu) hoặc **I** (bên trong) cho mỗi lớp, nên *Sue* và *Mengqiu Huang* được tách riêng.

Cái giá (transcript): với $C$ lớp thực thể, IO cần $C + 1$ nhãn còn IOB cần $2C + 1$. Mô hình chuỗi nâng số nhãn lên theo bậc của mô hình (ít nhất là bình phương), nên IOB chạy chậm hơn đáng kể. Manning tiết lộ rằng **Stanford NER dùng mã hóa IO**, vì nhanh hơn nhiều và hạn chế này hiếm khi gây vấn đề: các thực thể kề nhau thường thuộc *các lớp khác nhau* (IO xử lý được), và ngay cả hệ thống huấn luyện bằng IOB cũng gần như luôn gán nhãn những trường hợp như *Sue Mengqiu Huang* thành một tên ba token, vì nhiều nhãn hơn làm dữ liệu thưa hơn và ranh giới thực sự khó thấy.

**Đặc trưng cho gán nhãn chuỗi** (L3 S4):

- **Từ:** từ hiện tại (về cơ bản như một từ điển học được), từ trước/sau (ngữ cảnh; ví dụ từ đứng sau *at* hay *to* nhiều khả năng là địa điểm).
- **Các phân loại ngôn ngữ suy ra khác:** nhãn từ loại (của từ hiện tại, từ trước và từ sau).
- **Ngữ cảnh nhãn:** nhãn trước (và có thể nhãn sau). Chỉ những đặc trưng này mới làm mô hình thành mô hình **chuỗi**: nếu *John* là tên người, token tiếp theo nhiều khả năng cũng là một phần của tên (transcript).

**Chuỗi con của từ** (L3 S5). Các chuỗi con ký tự giúp ích với từ hiếm và từ chưa thấy. Trong dữ liệu của Joseph Smarr với năm lớp (thuốc, công ty, phim, địa điểm, người; ví dụ *Cotrimoxazole*, *Wethersfield*, *Alien Fury: Countdown to Invasion*):

- một thuật ngữ chứa **oxa** là **thuốc** trong 100% trường hợp (một đặc trưng mang tính phân loại tuyệt đối);
- một thuật ngữ chứa **dấu hai chấm** gần như luôn là **phim**;
- một thuật ngữ kết thúc bằng **field** có thể là địa điểm, người (*David Copperfield*), phim hay công ty, nhưng là **địa điểm** trong hơn hai phần ba trường hợp—vẫn là một đặc trưng rất hữu ích (transcript).

**Hình dạng từ (word shapes)** (L3 S6) ánh xạ từ sang một biểu diễn đơn giản hóa, mã hóa độ dài, chữ hoa, chữ số, chữ Hy Lạp, dấu câu bên trong, … Ý tưởng được ghi nhận cho Michael Collins (transcript). Theo cách được trình bày:

- chữ hoa ánh xạ thành `X`, chữ thường thành `x`, chữ số thành `d`, và dấu câu như `-`, `:`, `.` giữ nguyên;
- từ dài tối đa bốn ký tự được mã hóa đầy đủ, nên độ dài hiện ra (*XP* → `XX`);
- với từ dài hơn, hai ký tự đầu và hai ký tự cuối được mã hóa, còn phần giữa được thay bằng **tập** các loại ký tự xuất hiện trong đó, theo một thứ tự chuẩn cố định (dấu gạch đứng trước `x`).

| Từ | Hình dạng |
| --- | --- |
| Varicella-zoster | `Xx-xxx` |
| mRNA | `xXXX` |
| CPA1 | `XXXd` |

Hình dạng dày đặc hơn nhiều so với từng từ hiếm nhưng vẫn ghi lại các thuộc tính hữu ích: có chữ số không, có viết hoa không, viết hoa toàn bộ, chữ hoa lạ ở cuối (transcript).

## 4. Mô hình chuỗi entropy cực đại (L4)

**Bài toán chuỗi** (L4 S2). Nhiều bài toán NLP có dữ liệu là một chuỗi ký tự, từ, cụm từ, dòng hay câu, và tác vụ có thể xem là **gán nhãn cho từng phần tử**:

| Tác vụ | Phần tử | Nhãn |
| --- | --- | --- |
| Gán nhãn từ loại | *Chasing opportunity in an age of upheaval* | VBG NN IN DT NN IN NN |
| Nhận dạng thực thể có tên | *Murdoch discusses future of News Corp.* | PERS O O O ORG ORG |
| Tách từ (tiếng Trung) | các ký tự | **B** (bắt đầu một từ) / **I** (tiếp tục từ đó) |
| Phân đoạn văn bản (FAQ) | dòng hoặc câu | **Q** (câu hỏi) / **A** (câu trả lời) |

Transcript giải thích các cách mã hóa: với tách từ tiếng Trung, B bắt đầu một từ mới và mỗi I theo sau kéo dài từ đó; với một trang FAQ, mỗi dòng được phân loại là dòng câu hỏi hay dòng trả lời, và các dòng A liên tiếp tạo thành một câu trả lời.

**MEMM** (L4 S3). Trong một **mô hình Markov có điều kiện (conditional Markov model, CMM)**, còn gọi là **mô hình Markov entropy cực đại (maximum entropy Markov model, MEMM)**, bộ phân loại **đưa ra một quyết định tại một thời điểm, có điều kiện theo bằng chứng từ quan sát và các quyết định trước đó**; một không gian chuỗi lớn hơn thường được khám phá bằng tìm kiếm (Ratnaparkhi 1996; Toutanova et al. 2003).

**Ví dụ: gán nhãn từ loại** (L4 S3–S5). Gán nhãn *The Dow fell 22.6 %* từ trái sang phải, với *The/DT Dow/NNP fell/VBD* đã được gán nhãn, điểm quyết định là *22.6*. Ngữ cảnh cục bộ cho các đặc trưng

| Đặc trưng | Giá trị |
| --- | --- |
| $W_0$ | 22.6 |
| $W_{+1}$ | % |
| $W_{-1}$ | fell |
| $T_{-1}$ | VBD |
| $T_{-1}$-$T_{-2}$ | NNP-VBD |
| hasDigit? | true |

Chấm điểm mỗi quyết định gán nhãn **không phức tạp hơn một quyết định phân loại thông thường**: giả định nhãn cho các vị trí trước, rồi dùng đặc trưng của các nhãn đó và của dữ liệu quan sát (từ hiện tại, trước và sau) để dự đoán nhãn hiện tại (L4 S4). Đặc trưng cho gán nhãn từ loại có thể gồm từ hiện tại, từ trước và từ sau riêng lẻ hoặc kết hợp; một, hai hoặc ba nhãn trước; và các đặc trưng bên trong từ như loại từ, hậu tố và dấu gạch (L4 S5). Đặc trưng hasDigit tổng quát hóa trên các con số mà mô hình không biết gì riêng về chúng (transcript).

**Suy luận trong hệ thống** (L4 S6). Ở **mức cục bộ**, mỗi quyết định là một bộ phân loại maxent: dữ liệu cục bộ → trích đặc trưng → đặc trưng và nhãn → tối ưu (gradient liên hợp) với làm trơn (phạt bậc hai). Ở **mức chuỗi**, một thủ tục suy luận của mô hình chuỗi kết hợp các quyết định cục bộ thành một chuỗi nhãn.

**Ba phương pháp suy luận** (L4 S7–S9):

| Phương pháp | Cách hoạt động | Ưu điểm | Nhược điểm |
| --- | --- | --- | --- |
| **Tham lam (greedy)** | bắt đầu từ bên trái; tại mỗi vị trí bộ phân loại gán một nhãn, dùng các nhãn trước và dữ liệu quan sát | nhanh, không tốn thêm bộ nhớ, rất dễ cài đặt; với đặc trưng phong phú gồm cả quan sát bên phải, có thể hoạt động khá tốt | chốt các lỗi không thể sửa lại |
| **Beam** | giữ $k$ chuỗi hoàn chỉnh tốt nhất ở mỗi vị trí; mở rộng mỗi chuỗi theo mọi cách cục bộ; các phần mở rộng cạnh tranh $k$ chỗ ở vị trí tiếp theo | nhanh; beam cỡ 3–5 gần như tốt bằng suy luận chính xác trong nhiều trường hợp; dễ cài (không cần quy hoạch động) | không chính xác: chuỗi tốt nhất toàn cục có thể rơi khỏi beam |
| **Viterbi** | quy hoạch động (ghi nhớ) | chính xác: trả về chuỗi tốt nhất toàn cục | cần một cửa sổ ảnh hưởng trạng thái nhỏ (ví dụ hai trạng thái trước); khó cài đặt tương tác trạng thái–trạng thái ở xa (dù suy luận beam hiếm khi "hồi sinh" các chuỗi ở xa) |

**Trường ngẫu nhiên có điều kiện (CRF)** (L4 S10; Lafferty, Pereira và McCallum 2001). CRF là **một mô hình có điều kiện trên toàn bộ chuỗi, thay vì một chuỗi nối các mô hình cục bộ**. Phương trình của nó trông giống phương trình maxent,

$$P(c \mid d, \lambda) = \frac{\exp \sum_i \lambda_i f_i(c, d)}{\sum_{c'} \exp \sum_i \lambda_i f_i(c', d)},$$

nhưng không gian của $c$ bây giờ là không gian các **chuỗi nhãn**. Nếu các đặc trưng $f_i$ vẫn mang tính cục bộ, khả năng có điều kiện của chuỗi vẫn tính chính xác được bằng quy hoạch động. Huấn luyện chậm hơn, nhưng CRF tránh được **thiên lệch do cạnh tranh nhân quả (causal-competition biases)** của các mô hình cục bộ nối chuỗi. CRF (hoặc một biến thể theo tiêu chí lề cực đại) được xem là phương pháp tốt nhất hiện nay, nhưng trong thực tế thường hoạt động gần như MEMM, nhất là với đặc trưng phong phú dựa trên quan sát cả trước lẫn sau vị trí hiện tại (L4 S10, transcript).

> [!note] Bổ sung — "thiên lệch do cạnh tranh nhân quả" là gì
> Trong một MEMM, mỗi phân phối cục bộ $P(t_i \mid t_{i-1}, \text{observations})$ được chuẩn hóa riêng, nên một trạng thái có ít trạng thái kế tiếp khả dĩ sẽ chuyển gần như toàn bộ khối xác suất của nó đi bất kể quan sát tiếp theo là gì. Hiện tượng này thường được gọi là **bài toán thiên lệch nhãn (label bias problem)** (tên mà Lafferty et al. 2001 dùng). CRF chuẩn hóa một lần trên toàn bộ chuỗi, nên bằng chứng ở cuối câu có thể làm giảm điểm của một bước chuyển ở đầu câu.

## 5. Bổ sung — mã hóa, đánh giá, hình dạng từ và giải mã bằng Python

Chương trình giải mã thực thể từ các cách gán nhãn IO và IOB ở L3 S3; tính điểm mức thực thể cho ví dụ lỗi ranh giới; cài đặt cách mã hóa hình dạng từ ở L3 S6; và so sánh giải mã tham lam, beam và vét cạn (tương đương Viterbi) trên một ví dụ ba từ tự đặt, nơi giải mã tham lam đi sai.

```python
import math
from itertools import product

# L3 S3: IO vs IOB encoding of "Fred showed Sue Mengqiu Huang 's new painting"
tokens = ["Fred", "showed", "Sue", "Mengqiu", "Huang", "'s", "new", "painting"]
io = ["PER", "O", "PER", "PER", "PER", "O", "O", "O"]
iob = ["B-PER", "O", "B-PER", "B-PER", "I-PER", "O", "O", "O"]

def entities(labels):
    spans, start, cls = [], None, None
    for i, lab in enumerate(labels + ["O"]):
        kind = lab.split("-")[-1]
        new = lab.startswith("B-") or kind != cls
        if start is not None and (lab == "O" or new):
            spans.append((" ".join(tokens[start:i]), cls))
            start, cls = None, None
        if lab != "O" and start is None:
            start, cls = i, kind
    return spans

print("IO entities: ", entities(io))
print("IOB entities:", entities(iob))

# L2 S3: entity-level precision/recall/F1 with a boundary error
def prf(gold, guess):
    tp = len(gold & guess)
    p = tp / len(guess) if guess else 0.0
    r = tp / len(gold)
    return round(p, 2), round(r, 2), round(2 * p * r / (p + r), 2) if p + r else 0.0

# gold: four entities; "First Bank of Chicago" spans tokens 1-4, the system guesses 2-4
gold = {(1, 4, "ORG"), (9, 9, "PER"), (15, 16, "LOC"), (20, 21, "ORG")}
right = {(9, 9, "PER"), (15, 16, "LOC"), (20, 21, "ORG")}
print("with boundary error:", prf(gold, right | {(2, 4, "ORG")}), "| leaving it out:", prf(gold, right))

# L3 S6: word shapes (first two and last two characters kept, middle reduced to a set)
def char_class(ch):
    return "X" if ch.isupper() else "x" if ch.islower() else "d" if ch.isdigit() else ch

def shape(word):
    mapped = [char_class(ch) for ch in word]
    if len(word) <= 4:
        return "".join(mapped)
    middle = "".join(sorted(set(mapped[2:-2])))          # canonical order: '-' < 'X' < 'd' < 'x'
    return "".join(mapped[:2]) + middle + "".join(mapped[-2:])

print("shapes:", {w: shape(w) for w in ["Varicella-zoster", "mRNA", "CPA1", "XP", "22.6"]})

# L4 S7-S9: greedy vs beam vs Viterbi with a local model P(tag_i | tag_{i-1}, word_i)
tags = ["N", "V"]
local = {  # toy numbers: N looks best for "time", but the best sequence starts with V
    ("<s>", "time"): {"N": 0.6, "V": 0.4},
    ("N", "flies"): {"N": 0.55, "V": 0.45},
    ("V", "flies"): {"N": 0.9, "V": 0.1},
    ("N", "fast"): {"N": 0.1, "V": 0.9},
    ("V", "fast"): {"N": 0.2, "V": 0.8},
}
words = ["time", "flies", "fast"]

def score(seq):
    prev, s = "<s>", 0.0
    for w, t in zip(words, seq):
        s += math.log(local[(prev, w)][t])
        prev = t
    return s

def greedy():
    prev, seq = "<s>", []
    for w in words:
        t = max(tags, key=lambda x: local[(prev, w)][x])
        seq.append(t)
        prev = t
    return seq

def beam(k):
    hyps = [([], 0.0)]
    for w in words:
        ext = [(s + [t], sc + math.log(local[(s[-1] if s else "<s>", w)][t])) for s, sc in hyps for t in tags]
        hyps = sorted(ext, key=lambda x: -x[1])[:k]
    return hyps[0][0]

best = max(product(tags, repeat=len(words)), key=score)   # exhaustive = what Viterbi finds
for name, seq in [("greedy", greedy()), ("beam k=1", beam(1)), ("beam k=2", beam(2)), ("exact", list(best))]:
    print(f"{name:9s} {' '.join(seq)}  P={math.exp(score(seq)):.3f}")
# IO entities:  [('Fred', 'PER'), ('Sue Mengqiu Huang', 'PER')]
# IOB entities: [('Fred', 'PER'), ('Sue', 'PER'), ('Mengqiu Huang', 'PER')]
# with boundary error: (0.75, 0.75, 0.75) | leaving it out: (1.0, 0.75, 0.86)
# shapes: {'Varicella-zoster': 'Xx-xxx', 'mRNA': 'xXXX', 'CPA1': 'XXXd', 'XP': 'XX', '22.6': 'dd.d'}
# greedy    N N V  P=0.297
# beam k=1  N N V  P=0.297
# beam k=2  V N V  P=0.324
# exact     V N V  P=0.324
```

Đọc kết quả:

- IO gộp *Sue* và *Mengqiu Huang* thành một thực thể; IOB giữ ba thực thể.
- Bỏ lần trượt suýt đúng nâng $F_1$ từ 0.75 lên 0.86.
- Các hình dạng khớp với L3 S6 và ví dụ *XP* trong transcript.
- Giải mã tham lam (= beam cỡ 1) chốt N cho *time* và kết thúc với xác suất 0.297; beam cỡ 2 giữ lại giả thuyết V và tìm được chuỗi tốt nhất chính xác, 0.324. Các xác suất được đặt ra để minh họa.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Đánh giá theo thực thể, không theo token.** NER được chấm trên cả thực thể (ranh giới và lớp); gán đúng ba trong bốn token vẫn là trượt hoàn toàn (L2 S2–S3).
- **Một lỗi ranh giới là hai lỗi.** Nó tạo ra một FP và một FN, nên một câu trả lời thiếu có thể bị chấm thấp hơn không trả lời (L2 S3).
- **IOB biểu đạt tốt hơn, nhưng không nhất thiết tốt hơn.** Nó phân biệt được các thực thể kề nhau cùng lớp, nhưng tốn $2C + 1$ nhãn và hiếm khi giúp ích trong thực tế; Stanford NER dùng IO (L3 S3, transcript).
- **Đặc trưng về nhãn làm nên mô hình chuỗi.** Chỉ riêng đặc trưng từ, ngữ cảnh và từ loại cho ra một bộ phân loại độc lập cho từng token; đặc trưng về các nhãn trước mới tạo nên MEMM (L3 S4, L4 S3).
- **MEMM và CRF.** MEMM nối các quyết định maxent chuẩn hóa cục bộ; CRF chuẩn hóa trên toàn chuỗi. Cả hai đều là mô hình log-tuyến tính có điều kiện và thường hoạt động tương tự (L4 S3, S10).
- **Beam ≠ chính xác.** Một beam nhỏ thường gần với kết quả chính xác, nhưng chỉ Viterbi mới đảm bảo chuỗi tốt nhất—và chỉ khi phụ thuộc giữa các nhãn nằm trong một cửa sổ giới hạn (L4 S8–S9).

## Tóm tắt

- IE biến văn bản thành các quan hệ có cấu trúc; NER tìm và phân loại tên (cùng ngày tháng, thời gian, số lượng) và hỗ trợ đánh chỉ mục, gán cảm xúc, trích xuất quan hệ và hỏi đáp (L1).
- NER được đánh giá bằng precision, recall và $F_1$ mức thực thể; lỗi ranh giới tính là FP + FN, điều mà các bộ chấm cho điểm một phần như MUC cố gắng làm nhẹ đi (L2).
- NER được đặt thành bài toán gán nhãn token với mã hóa IO hoặc IOB, dùng đặc trưng từ, ngữ cảnh, từ loại, nhãn, chuỗi con và hình dạng từ (L3).
- Một MEMM đưa ra các quyết định maxent ở từng vị trí có điều kiện theo các nhãn trước; chuỗi được giải mã theo kiểu tham lam, bằng beam, hoặc chính xác bằng Viterbi. CRF chuẩn hóa trên toàn chuỗi nhưng trong thực tế hoạt động gần như MEMM (L4).

## Câu hỏi ôn tập

1. Hai mục tiêu của trích xuất thông tin là gì? Nêu quan hệ được trích từ câu về BHP Billiton.
2. Vì sao bài giảng nói đánh giá NER là "theo thực thể, không theo token"? Tính precision và recall khi một hệ thống tìm được hai trong ba thực thể chuẩn và không xuất gì khác.
3. Giải thích vì sao gán nhãn *Bank of Chicago* thay vì *First Bank of Chicago* có thể bị chấm thấp hơn không gán gì.
4. Mã hóa *Fred showed Sue Mengqiu Huang* theo IO và IOB. Mỗi cách cần bao nhiêu nhãn cho $C$ lớp, và vì sao Stanford NER vẫn dùng IO?
5. Loại đặc trưng nào biến một mô hình gán nhãn thành mô hình chuỗi? Vì sao đặc trưng chuỗi con và hình dạng từ hữu ích?
6. Trình bày từng bước hình dạng từ của *Varicella-zoster*.
7. So sánh suy luận tham lam, beam và Viterbi.
8. CRF khác MEMM thế nào, và trong thực tế chúng so với nhau ra sao?

> [!question]- Đáp án ngắn
> 1. (1) Tổ chức thông tin để hữu ích với con người; (2) đưa thông tin về dạng chính xác về ngữ nghĩa để máy tính suy luận tiếp. `headquarters("BHP Biliton Limited", "Melbourne, Australia")`.
> 2. Đơn vị quan tâm là thực thể (ranh giới và lớp của nó); nhãn token chỉ là phương tiện. Hai TP, 0 FP, 1 FN: $P = 1$, $R = 2/3$.
> 3. Thực thể chuẩn trở thành một âm giả và đoạn đoán trở thành một dương giả—hai lỗi—trong khi không gán gì chỉ tạo ra âm giả.
> 4. IO: PER O PER PER PER; IOB: B-PER O B-PER B-PER I-PER. IO cần $C + 1$ nhãn, IOB cần $2C + 1$, và mô hình chuỗi còn nhân con số này lên, nên IO nhanh hơn; các thực thể kề nhau cùng lớp hiếm gặp, và hệ thống IOB cũng hiếm khi tách đúng chúng.
> 5. Đặc trưng về nhãn trước (hoặc sau). Chuỗi con (ví dụ *oxa* → thuốc, dấu hai chấm → phim, *-field* → địa điểm) và hình dạng (chữ hoa, chữ số, dấu câu) tổng quát hóa được cho từ hiếm và từ chưa thấy.
> 6. V→`X`, a→`x` (hai ký tự đầu: `Xx`); phần giữa *ricella-zost* chứa chữ thường và một dấu gạch → tập `-x`; hai ký tự cuối *er* → `xx`; kết quả `Xx-xxx`.
> 7. Tham lam: nhanh và đơn giản nhất, nhưng không sửa được lỗi sớm. Beam: giữ $k$ giả thuyết, gần như chính xác với $k$ = 3–5, nhưng có thể mất chuỗi tốt nhất. Viterbi: chính xác nhờ quy hoạch động, nhưng đòi hỏi cửa sổ phụ thuộc nhãn nhỏ và tốn công cài đặt hơn.
> 8. CRF là một mô hình có điều kiện duy nhất trên toàn bộ chuỗi nhãn (chuẩn hóa toàn cục), còn MEMM nối các bộ phân loại cục bộ; CRF huấn luyện chậm hơn và tránh được thiên lệch của chuẩn hóa cục bộ, nhưng với đặc trưng phong phú thì chúng thường hoạt động như nhau.

## Tài liệu tham khảo

- Coursera NLP (Christopher Manning), slide Tuần 4.2 `slides 04-02-* (local teaching source)` và transcript (tài liệu riêng của môn học, không công bố).
- Các công trình được trích trên slide: Ratnaparkhi (1996); Toutanova et al. (2003); Lafferty, Pereira và McCallum (2001), trường ngẫu nhiên có điều kiện.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
