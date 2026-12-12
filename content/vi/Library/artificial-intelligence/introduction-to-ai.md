---
title: Bài 0 — Giới thiệu Trí tuệ nhân tạo (Introduction to Artificial Intelligence)
note_id: artificial-intelligence-introduction-to-ai
lang: vi
type: article
order: 10
sources:
  - Lecture0-Introduction To AI (local teaching source) (slides 1–38)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §2–5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 1"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 9be9d4b894ad
tags:
  - artificial-intelligence
  - introduction
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture0-Introduction To AI (local teaching source)`. **(S12)** = slide 12. Một số slide là video minh họa (S4, S9, S30–S33); ở đây chỉ nêu tên.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

"Trí tuệ nhân tạo" có nghĩa khác nhau với mỗi người: một chatbot nói chuyện như người, một chương trình chứng minh định lý, một robot lái xe. Trước khi học bất kỳ thuật toán nào, bài này xác định môn học hiểu AI là gì. Nó so sánh bốn cách nhìn về AI (suy nghĩ hay hành động, giống người hay hợp lý), giải thích phép thử Turing và vì sao đó không phải mục tiêu của môn học, và chọn cách nhìn xuyên suốt Artificial Intelligence Foundations: AI là ngành nghiên cứu các **agent hợp lý (rational agent)**, những chương trình quan sát môi trường và chọn hành động có kết quả kỳ vọng tốt nhất. Bài cũng cho thấy AI dựa trên những ngành nào có từ trước, lĩnh vực đã phát triển ra sao, và ba phần của môn học: tìm kiếm, tri thức và suy luận, và học máy.

Tuần đầu của Artificial Intelligence Foundations (đề cương §5, "Introduction to AI", chuẩn đầu ra G1.1–G1.2) trả lời bốn câu hỏi (S2): AI là gì, AI dựa trên những lĩnh vực nào, AI đã phát triển ra sao, và môn học sẽ học những gì. Ý tưởng trung tâm — **AI là ngành nghiên cứu các rational agent** — định hướng toàn bộ môn học (đề cương §2).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phân biệt bốn cách nhìn về AI (suy nghĩ/hành động × như con người/hợp lý) và nêu một định nghĩa và phương pháp tiêu biểu cho mỗi cách;
- giải thích Turing test và các hạn chế của nó;
- định nghĩa agent và rational agent, và phân biệt hành động phản xạ với hành động thông minh;
- kể tên các ngành đã đóng góp cho AI và các giai đoạn chính trong lịch sử của nó;
- nêu khái quát ba phần của Artificial Intelligence Foundations.

**Lộ trình.**

1. AI là gì: động lực, bốn cách nhìn, phép thử Turing, mô hình hóa nhận thức, các quy luật tư duy, agent hợp lý, ưu và nhược điểm (§1).
2. Các ngành làm nền cho AI (§2).
3. Lịch sử ngắn của AI (§3).
4. Artificial Intelligence Foundations học những gì (§4).

**Trước khi bắt đầu:** không cần bài nào trước. Lập trình cơ bản và một chút xác suất sẽ có ích ở phần sau của môn.

## 1. AI là gì?

### 1.1 Động lực

Bài giảng mở đầu bằng các ví dụ về năng lực hiện nay: phân biệt một bức ảnh thật với ảnh do AI tạo ra (S3) và một video do AI tạo ra (S4).

**Trí thông minh (intelligence)** bao gồm năng lực logic, hiểu biết, học tập, suy luận, sáng tạo và giải quyết vấn đề. **Trí tuệ nhân tạo (artificial intelligence)** không chỉ cố gắng *hiểu* mà còn **xây dựng** các thực thể thông minh (S6).

AI là một trong những lĩnh vực khoa học và kỹ thuật mới nhất; công việc bắt đầu thực sự sau Chiến tranh Thế giới thứ hai, và thuật ngữ "AI" được giới thiệu tại **một hội nghị ở Dartmouth College năm 1956** (S7). Slide có hình năm nhà tiên phong: John McCarthy (1927–2011), Marvin Minsky (1927–2016), Allen Newell (1927–1992), Arthur Samuel (1901–1990) và Herbert Simon (1916–2001) (S7).

**Mục tiêu** (S8): xây dựng các thực thể mô phỏng con người ở các khía cạnh

- **suy nghĩ** — học, lập kế hoạch và hoàn thiện tri thức;
- **tri giác** — nhìn, nghe, cảm nhận;
- **giao tiếp** bằng ngôn ngữ tự nhiên;
- **thao tác** và di chuyển đồ vật (S9 giới thiệu robot hình người Atlas).

### 1.2 Bốn cách nhìn về AI

Các định nghĩa về AI khác nhau theo hai chiều (S10–S11): chúng quan tâm đến **quá trình suy nghĩ và suy luận** hay **hành vi**, và thành công được đo theo **hiệu năng của con người** hay theo **tính hợp lý (rationality)** (một chuẩn lý tưởng).

| | Hiệu năng con người | Tính hợp lý |
| --- | --- | --- |
| **Suy nghĩ** | *Thinking humanly* (suy nghĩ như người) — "The exciting new effort to make computers think … machines with minds, in the full and literal sense" (Haugeland, 1985); "[the automation of] activities that we associate with human thinking, … decision-making, problem solving, learning" (Bellman, 1978) | *Thinking rationally* (suy nghĩ hợp lý) — "The study of mental faculties through the use of computational models" (Charniak and McDermott, 1985); "The study of the computations that make it possible to perceive, reason, and act" (Winston, 1992) |
| **Hành vi** | *Acting humanly* (hành động như người) — "The art of creating machines that perform functions that require intelligence when performed by people" (Kurzweil, 1990); "The study of how to make computers do things at which, at the moment, people are better" (Rich and Knight, 1991) | *Acting rationally* (hành động hợp lý) — "Computational Intelligence is the study of the design of intelligent agents" (Poole et al., 1998); "AI … is concerned with intelligent behavior in artifacts" (Nilsson, 1998) |

(Các định nghĩa được trích như trên S10, giữ nguyên tiếng Anh. Slide ghi "Hellman, 1978"; giáo trình ghi trích dẫn này của Bellman, 1978.)

### 1.3 Hành động như người: Turing test

**Turing test** (Alan Turing, 1950) (S12): một máy tính vượt qua bài kiểm tra nếu người thẩm vấn, sau khi đặt một số câu hỏi bằng văn bản, không thể phân biệt câu trả lời đến từ người hay từ máy.

Hạn chế (S13–S14):

- bài kiểm tra chỉ xem máy có cư xử **giống người** hay không, chứ không xem nó có cư xử **thông minh** hay không — hành vi con người có cả hành vi không thông minh, và có những hành vi thông minh mà con người không làm; Turing test chỉ nằm ở phần giao nhau (S13);
- các nhà nghiên cứu AI ít nỗ lực để vượt qua bài kiểm tra này: nghiên cứu **các nguyên lý nền tảng** của trí thông minh quan trọng hơn sao chép một hình mẫu (S14).

> [!note] Bổ sung — phép so sánh với máy bay
> Giáo trình so sánh điều này với việc bay: ngành kỹ thuật hàng không thành công nhờ nghiên cứu khí động học, chứ không phải nhờ chế tạo máy bay giống chim bồ câu đến mức đánh lừa được cả chim bồ câu khác. Tương tự, AI nghiên cứu các nguyên lý của trí thông minh thay vì bắt chước.

### 1.4 Suy nghĩ như người: mô hình hóa nhận thức

- **General Problem Solver** (Newell và Simon, 1961) (S15): một quy trình có hệ thống, lặp đi lặp lại, chia bài toán thành các mục tiêu nhỏ hơn và dùng heuristic để tiến dần đến lời giải. Các tác giả **so sánh vết các bước suy luận của nó với vết của người thật** — mục tiêu là suy nghĩ *giống* người, không chỉ ra đáp án đúng.
- **Khoa học nhận thức (cognitive science)** (S16): ngành nghiên cứu liên ngành về tâm trí và các hệ thống thông minh — thông tin được thu nhận, xử lý và sử dụng như thế nào.

### 1.5 Suy nghĩ hợp lý: "các quy luật của tư duy"

"Suy nghĩ đúng" nghĩa là các quá trình suy luận không thể bác bỏ (S17). **Tam đoạn luận (syllogism)** của Aristotle đưa ra các mẫu lập luận luôn cho kết luận đúng từ tiền đề đúng:

| Ngôn ngữ tự nhiên | Logic |
| --- | --- |
| Mọi người đều phải chết. | $\forall x\ \text{man}(x) \Rightarrow \text{mortal}(x)$ |
| Socrates là người. | $\text{man}(\text{Socrates})$ |
| Vậy Socrates phải chết. | $\text{mortal}(\text{Socrates})$ |

Trở ngại (S17): không phải mọi trí thông minh đều thể hiện qua hành vi logic, và giải một bài toán "về nguyên tắc" khác với giải nó trong thực tế. (Suy luận dựa trên logic là Phần II của môn học.)

### 1.6 Hành động hợp lý: cách tiếp cận rational agent

Hành vi hợp lý nghĩa là **làm điều đúng** — điều được kỳ vọng tối đa hóa việc đạt mục tiêu với thông tin hiện có (S18). Một **agent** là thứ cảm nhận rồi hành động; về mặt trừu tượng, nó là một hàm từ tri giác (percept) sang hành động (S18):

$$
f: \mathcal{P} \rightarrow \mathcal{A}
$$

Một **rational agent** hành động để đạt **kết quả tốt nhất** hoặc, khi có bất định, **kết quả kỳ vọng tốt nhất** (S18). Cách nhìn này bao gồm suy nghĩ và suy luận như một phần của tính hợp lý, nhưng còn hơn thế — ví dụ những hành động không cần suy nghĩ, như phản xạ (S18).

**Hành động phản xạ và hành động thông minh** (S19): một hành vi hoặc là phản xạ hoặc là hành động thông minh. Phản xạ có thể hợp lý hoặc không (rụt tay khỏi bếp nóng là một phản xạ hợp lý); một hành động thông minh, như hai người qua đường ở vạch dành cho người đi bộ, thường là hợp lý và thường có được nhờ **học tập** (S19).

Vì sao môn học chọn cách nhìn này (S20):

- nó **tổng quát hơn** cách tiếp cận "quy luật tư duy" — suy luận đúng chỉ là một phần của tính hợp lý, và đôi khi không có hành động nào đúng một cách chứng minh được, nhưng vẫn phải làm gì đó;
- nó **thuận lợi cho phát triển khoa học** hơn các cách tiếp cận dựa trên hành vi hay tư duy của con người.

> [!note] Bổ sung — tri giác hay chuỗi tri giác
> Trong giáo trình, agent function ánh xạ cả **chuỗi tri giác (percept sequence)** sang hành động, $f: \mathcal{P}^* \rightarrow \mathcal{A}$, vì lựa chọn hợp lý có thể phụ thuộc vào mọi thứ đã cảm nhận được (ví dụ agent hút bụi cần nhớ ô nào đã dọn). Slide viết dạng đơn giản hơn $f: \mathcal{P} \rightarrow \mathcal{A}$.

### 1.7 Ưu và nhược điểm của AI

(S21)

| Ưu điểm | Nhược điểm |
| --- | --- |
| Máy tính mạnh hơn và hữu ích hơn | Chi phí tăng |
| Giao diện mới và tốt hơn | Phát triển phần mềm khó — chậm và tốn kém |
| Giải quyết các bài toán mới | Ít lập trình viên có kinh nghiệm |
| Xử lý thông tin tốt hơn; giảm quá tải thông tin | |
| Chuyển thông tin thành tri thức | |

> [!question]- Tự kiểm tra — bốn cách nhìn và agent hợp lý
> - Điền bảng 2 × 2 các cách nhìn. *Suy nghĩ như người (mô hình hóa nhận thức), suy nghĩ hợp lý (quy luật tư duy), hành động như người (phép thử Turing), hành động hợp lý (agent hợp lý) (S10–S11).*
> - Vì sao vượt qua phép thử Turing không đồng nghĩa với thông minh? *Nó đo mức giống người, kể cả những sai lầm của con người; có những hành vi thông minh không giống người (S12–S14).*
> - Agent hợp lý là gì? *Một agent hành động để đạt kết quả tốt nhất hoặc, khi không chắc chắn, kết quả kỳ vọng tốt nhất (S18).*
> - Một phản xạ có thể hợp lý không? *Có: rụt tay khỏi bếp nóng là một phản xạ hợp lý, không cần suy luận (S19).*

## 2. Nền tảng của AI

AI dựa trên nhiều ngành (S23–S25):

| Ngành | Đóng góp (S24) |
| --- | --- |
| Triết học | Logic, phương pháp suy luận, tâm trí như một hệ thống vật lý, nền tảng của học tập, ngôn ngữ, tính hợp lý |
| Toán học | Biểu diễn hình thức và chứng minh, thuật toán, tính toán, tính (không) quyết định được, tính (không) khả thi, xác suất |
| Kinh tế học | Độ hữu dụng (utility), lý thuyết quyết định, các tác nhân kinh tế hợp lý |
| Khoa học thần kinh | Nơ-ron như các đơn vị xử lý thông tin |
| Tâm lý học / khoa học nhận thức | Con người cư xử, tri giác, xử lý thông tin và biểu diễn tri thức như thế nào |
| Kỹ thuật máy tính | Chế tạo máy tính nhanh |
| Lý thuyết điều khiển (và điều khiển học) | Thiết kế hệ thống tối đa hóa một objective function theo thời gian |
| Ngôn ngữ học | Biểu diễn tri thức, ngữ pháp |

> [!tip] Bổ sung — các ngành này xuất hiện lại ở đâu trong Artificial Intelligence Foundations
> Triết học và toán học → logic và suy luận (Phần II); xác suất → Bayesian network; kinh tế học → utility và kết quả kỳ vọng (rational agent, adversarial search); khoa học thần kinh → neural network (Phần III); lý thuyết điều khiển → tối ưu một mục tiêu (local search, học máy).

## 3. Lược sử AI

(S27–S28)

| Giai đoạn | Diễn biến |
| --- | --- |
| 1940–1950: buổi đầu | 1943 McCulloch & Pitts: mô hình mạch Boolean của bộ não; 1950 Turing, "Computing Machinery and Intelligence" |
| 1950–1970: hào hứng — "Look, Ma, no hands!" | Thập niên 1950, các chương trình đầu tiên: chương trình cờ đam của Samuel, Logic Theorist của Newell & Simon, Geometry Engine của Gelernter; 1956 hội nghị Dartmouth chọn tên "Artificial Intelligence"; 1965 thuật toán suy luận logic đầy đủ của Robinson |
| 1970–1990: các cách tiếp cận dựa trên tri thức | 1969–79 các hệ thống dựa trên tri thức đầu tiên; 1980–88 ngành công nghiệp hệ chuyên gia bùng nổ; 1988–93 sụp đổ — "mùa đông AI (AI winter)" |
| 1990–: các cách tiếp cận thống kê | xác suất trở lại, tập trung vào tính bất định; độ sâu kỹ thuật tăng lên; agent và hệ thống học — một "mùa xuân AI (AI spring)"? |
| 2000–: chúng ta đang ở đâu? | (S28 minh họa việc học hiện đại trên dữ liệu dạng đồ thị) |

**Các cột mốc** (S29–S33): Deep Blue đấu với Garry Kasparov (02/1996 và 05/1997); AlphaGo đấu với Lee Sedol (03/2016); độ phức tạp của cờ vua và cờ vây (video, S30); OpenAI Five (S31); cửa hàng không thu ngân — Amazon Go (S32); Autopilot của Tesla như một tài xế tự động (S33).

> [!note] Bổ sung — lịch sử cho ta bài học gì
> Các giai đoạn luân phiên giữa lạc quan và thất vọng. Hệ chuyên gia dựa trên tri thức không mở rộng được vì luật viết tay dễ gãy và tốn kém để bảo trì; bước ngoặt thống kê thay tri thức thủ công bằng xác suất và học từ dữ liệu. Artificial Intelligence Foundations đi theo cùng mạch đó: tìm kiếm, rồi tri thức dựa trên logic, rồi học máy.

> [!question]- Tự kiểm tra — nền tảng và lịch sử
> - Nêu bốn ngành làm nền cho AI. *Ví dụ triết học, toán học, kinh tế học, thần kinh học (cũng như tâm lý học, kỹ thuật máy tính, lý thuyết điều khiển, ngôn ngữ học) (S24).*
> - Thuật ngữ "AI" ra đời khi nào, ở đâu? *Tại hội nghị Dartmouth năm 1956 (S7).*

## 4. Artificial Intelligence Foundations học những gì

(S35–S38, nhất quán với đề cương §2 và §5)

1. **Giải quyết vấn đề bằng tìm kiếm** (S36): các chiến lược tìm kiếm cho môi trường một agent, adversarial search, constraint satisfaction problem — [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]]–1.4, 2.x và 3.
2. **Tri thức và suy luận** (S37): logic mệnh đề và logic vị từ (bậc một); suy luận bằng forward chaining, backward chaining và resolution; tri thức và suy luận bất định — Bài 4.x.
3. **Học máy** (S38): supervised, unsupervised và reinforcement learning; decision tree và mạng nơ-ron kết nối đầy đủ — Bài 5.x–6.x.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Bốn cách nhìn về AI** trong bảng 2 × 2, mỗi cách một ý tưởng tiêu biểu (S10–S20).
> - **Phép thử Turing**: cách hoạt động và hạn chế (S12–S14).
> - **Agent và agent hợp lý**; kết quả tốt nhất và kết quả **kỳ vọng** tốt nhất; hành động phản xạ và hành động thông minh (S18–S20).
> - **Artificial Intelligence Foundations chọn cách nhìn nào** (hành động hợp lý) và vì sao.
> - **Ưu và nhược điểm của AI** (S21).
> - **Nền tảng** của AI và **các giai đoạn chính** trong lịch sử (S23–S34).
> - **Ba phần** của môn học (S36–S38).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"AI = làm cho máy giống người."** Đó chỉ là một trong bốn cách nhìn. Artificial Intelligence Foundations theo cách nhìn **hành động hợp lý**.
- **Vượt qua Turing test ≠ thông minh.** Bài kiểm tra đo mức giống người, kể cả những sai lầm của con người.
- **Hợp lý ≠ biết tất cả hay luôn thành công.** Một rational agent tối đa hóa kết quả *kỳ vọng* với những gì nó biết; nó vẫn có thể gặp xui.
- **Hợp lý ≠ "suy nghĩ logic".** Phản xạ có thể hợp lý mà không cần suy luận; và đôi khi không tồn tại hành động đúng chứng minh được.
- **Cái tên có từ 1956**, nhưng các nền tảng (logic, xác suất, nơ-ron như đơn vị tính toán, Turing test) có từ trước.

## Tóm tắt

- AI hướng tới hiểu **và xây dựng** các thực thể thông minh; nó bao gồm suy nghĩ, tri giác, giao tiếp và thao tác.
- Bốn cách nhìn: suy nghĩ như người (mô hình hóa nhận thức, GPS), suy nghĩ hợp lý (quy luật tư duy, tam đoạn luận), hành động như người (Turing test), hành động hợp lý (rational agent) — cách nhìn dùng trong môn học này.
- Agent ánh xạ tri giác sang hành động; rational agent chọn hành động có kết quả (kỳ vọng) tốt nhất.
- AI dựa trên triết học, toán học, kinh tế học, khoa học thần kinh, tâm lý học, kỹ thuật máy tính, lý thuyết điều khiển và ngôn ngữ học.
- Lịch sử: buổi đầu (1940s), hào hứng (1950–70), hệ dựa trên tri thức và mùa đông AI (1970–90s), cách tiếp cận thống kê (1990–), các hệ thống học ngày nay.
- Artificial Intelligence Foundations có ba phần: tìm kiếm, tri thức và suy luận, học máy.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **artificial intelligence (AI)** (trí tuệ nhân tạo) | nghiên cứu và xây dựng các thực thể thông minh |
| **Turing test** (phép thử Turing) | thử xem câu trả lời của máy có phân biệt được với của người không |
| **cognitive modelling** (mô hình hóa nhận thức) | xây chương trình suy nghĩ theo cách con người suy nghĩ |
| **laws of thought** (quy luật tư duy) | các quy tắc suy luận đúng dựa trên logic (ví dụ tam đoạn luận) |
| **agent** | thứ quan sát môi trường và hành động lên nó |
| **percept** (tri giác) | những gì agent cảm nhận được tại một thời điểm |
| **rational agent** (agent hợp lý) | agent chọn hành động có kết quả kỳ vọng tốt nhất |
| **reflex action** (hành động phản xạ) | phản ứng tức thì không cần suy luận |

## Câu hỏi ôn tập

1. Xếp các mục sau vào bảng bốn cách nhìn: Turing test, General Problem Solver, tam đoạn luận của Aristotle, rational agent.
2. Vì sao Turing test không phải thước đo tốt cho trí thông minh? Dùng sơ đồ hành vi con người / hành vi thông minh.
3. Định nghĩa agent và rational agent. "Kết quả kỳ vọng tốt nhất" bổ sung điều gì?
4. Cho ví dụ về một hành động phản xạ hợp lý và một hành động thông minh có được nhờ học.
5. Nêu hai lý do Artificial Intelligence Foundations chọn cách nhìn "hành động hợp lý".
6. Ngành nào đóng góp lý thuyết quyết định và utility? Ngành nào đóng góp ý tưởng nơ-ron là đơn vị xử lý thông tin?
7. Theo dòng thời gian, điều gì gây ra "mùa đông AI" cuối thập niên 1980?
8. Viết tam đoạn luận về Socrates bằng logic bậc một.

> [!question]- Đáp án ngắn
> 1. Turing test: hành động như người. GPS: suy nghĩ như người. Tam đoạn luận: suy nghĩ hợp lý. Rational agent: hành động hợp lý.
> 2. Nó kiểm tra hành vi có giống người không, bao gồm cả hành vi không thông minh của con người và loại trừ hành vi thông minh mà con người không làm.
> 3. Agent cảm nhận và hành động ($f: \mathcal{P} \rightarrow \mathcal{A}$). Rational agent hành động để đạt kết quả tốt nhất; khi bất định, nó tối đa hóa kết quả kỳ vọng, vì không thể đảm bảo kết quả thực tế.
> 4. Rụt tay khỏi bếp nóng; qua đường ở vạch dành cho người đi bộ.
> 5. Nó tổng quát hơn quy luật tư duy (suy luận đúng không phải là toàn bộ tính hợp lý; vẫn phải làm gì đó dù không có hành động đúng chứng minh được), và thuận lợi hơn cho phát triển khoa học.
> 6. Kinh tế học; khoa học thần kinh.
> 7. Ngành công nghiệp hệ chuyên gia bùng nổ (1980–88) rồi sụp đổ (1988–93).
> 8. $\forall x\ \text{man}(x) \Rightarrow \text{mortal}(x)$, $\text{man}(\text{Socrates}) \vdash \text{mortal}(\text{Socrates})$.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture0-Introduction To AI (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §2 và §5 (riêng tư).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 1, "Introduction". Bảng bốn cách nhìn ở slide 10 bám theo giáo trình này (nhận xét; slide không ghi rõ).

Bài tiếp theo: [[vi/Library/artificial-intelligence/search-problem-formulation|Bài 1.1]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]]
