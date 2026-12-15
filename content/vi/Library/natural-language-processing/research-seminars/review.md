---
title: Ôn tập Seminar Natural Language Processing — Tất cả bài trình bày của các nhóm (Seminar Review)
note_id: natural-language-processing-research-seminars-review
lang: vi
type: article
created: 2026-12-08
modified: 2026-12-15
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "2342b0222d07"
tags:
  - natural-language-processing
  - seminar
  - review
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
sources:
  - The nine research seminar notes linked below, based on locally held presentations.
---

> [!info] Cách dùng trang này
> Một trang ôn tập cho cả chín bài trình bày seminar của các nhóm, tổng hợp từ các ghi chú seminar đầy đủ (mỗi ghi chú được liên kết bên dưới; số slide nằm trong các ghi chú đó). Trang không chứa thông tin chính thức nào về thi cử. Với mỗi seminar: một câu trả lời trong một phút, các thuật ngữ phải định nghĩa được, và các con số đáng nhớ. Mục cuối đặt các câu hỏi nối nhiều seminar với nhau. Mỗi ghi chú đầy đủ cũng kết thúc bằng danh sách câu hỏi ôn tập và câu hỏi vấn đáp có thể gặp, kèm đáp án ngắn.

## 1. Chín seminar trong một bảng

| Seminar | Tác vụ | Tài liệu cốt lõi | Ý tưởng chính | Cách đánh giá |
| --- | --- | --- | --- | --- |
| [[vi/Library/natural-language-processing/research-seminars/table-based-qa-llms\|Table-Based QA]] | Hỏi đáp trên bảng (+ văn bản) với LLM | Khảo sát của Zhou et al. (2026); TAT-QA | Năm họ phương pháp, mỗi họ cho một điểm nghẽn; một quy trình hỏi đáp tài chính tích hợp | Khớp chính xác đáp án + đơn vị trên TAT-QA, độ bền với đơn vị, độ trung thực của lời giải thích |
| [[vi/Library/natural-language-processing/research-seminars/retrieval-evidence-multi-hop-qa\|Multi-Hop QA]] | Hỏi đáp đa bước: truy xuất và kết hợp bằng chứng từ nhiều văn bản | CIRAG (Wei et al., ACL 2026) | Giữ nhiều nhánh suy luận kèm nguồn gốc; lùi dần từ bộ ba sang câu rồi đoạn văn | EM / F1 trên HotpotQA, 2WikiMultiHopQA, MuSiQue |
| [[vi/Library/natural-language-processing/research-seminars/prompt-compression-multi-step-qa\|Prompt Compression]] | Nén prompt cho hỏi đáp đa bước | IterCOMP (Yun & Kim, ACL 2026) | Nén trích xuất theo vòng lặp: chấm điểm câu, để một LLM giám khảo đặt câu hỏi tiếp theo | F1 và tỉ lệ token được đọc; cộng chi phí vòng lặp |
| [[vi/Library/natural-language-processing/research-seminars/chinese-vietnamese-sentence-alignment\|Chinese–Vietnamese Alignment]] | Dóng hàng câu Hán cổ – Quốc ngữ | AlignAR (2026) | "Ánh xạ dịch" bằng LLM với chỉ số câu `§k§` thay cho embedding + quy hoạch động | Strict F1 trên các cặp dóng hàng (tập Easy và Hard) |
| [[vi/Library/natural-language-processing/research-seminars/vietnamese-sense-tagger\|Vietnamese Sense Tagging]] | Khử nhập nhằng nghĩa từ tiếng Việt | Tiếng Anh làm cầu nối + Princeton WordNet | Dịch → tách từ → gán nhãn từ loại → dóng hàng → gán synset WordNet | Precision, recall, F1 **và độ phủ (coverage)** trên một tập chuẩn |
| [[vi/Library/natural-language-processing/research-seminars/han-nom-ocr-quoc-ngu-alignment\|Hán Nôm]] | Phát hiện ký tự Hán Nôm kết hợp dóng hàng Quốc ngữ trên nhiều bản chứng | Đề xuất nghiên cứu; EpiAgent, Soft Teacher, DINOv2 làm điểm xuất phát | Suy luận chung dựa trên bằng chứng; giữ các phương án; không bao giờ bịa ra mực | Độ đo riêng cho hình học, nhận dạng, dóng hàng, độ tin cậy; thang ablation A0–A6 |
| [[vi/Library/natural-language-processing/research-seminars/llm-hallucination-detection-mt\|Giảm ảo giác MT]] | Phát hiện, giải mã và huấn luyện giảm ảo giác trong dịch máy LLM | Benkirane et al. (2024); Sennrich et al. (2024); Tang et al. (2025) | Phạt token tương phản, Scaled CPO ngoại tuyến, và cổng chọn lọc `Zh -> Vi` đề xuất | MCC nhị phân HalOmi; `chrF2 < 10`, vòng lặp TNG, `chrF++`, `COMET-22`, giám khảo LLM mù |
| [[vi/Library/natural-language-processing/research-seminars/synthetic-data-nlp-metric-reliability\|Độ tin cậy độ đo NLP]] | Thẩm định độ đo tự động NLP bằng dữ liệu tổng hợp | CheckLists (2021); DEMETR (2022); Hu et al. (2025); Eigler et al. (2026) | Nhiễu có kiểm soát, so sánh điểm neo 1–5 và meta-judge theo cấp hư hại | Meta-correlation với chuẩn người và nghiên cứu chuyển giao WMT MQM đề xuất |
| [[vi/Library/natural-language-processing/research-seminars/text-recovery-images-diffusion-models\|Khôi phục chữ (TeReDiff)]] | Khôi phục ảnh khuếch tán nhận thức văn bản | TeReDiff (Min et al., 2025); SA-Text | Đặc trưng U-Net dùng chung + bộ đọc `TESTR`, prompt động ($t \to t-1$), train 3 giai đoạn | F1 đầu–cuối `TESTR` trên `SA-Text` và `Real-Text`, `SSIM`/`LPIPS`, ưu tiên người dùng |

Ba seminar (Table-Based QA, Multi-Hop QA, Prompt Compression) về **hỏi đáp với LLM và truy xuất**; ba seminar (Chinese–Vietnamese Alignment, Vietnamese Sense Tagging, Hán Nôm) về **dóng hàng và tài nguyên ngôn ngữ tiếng Việt / Hán Việt**; hai seminar (Giảm ảo giác MT, Độ tin cậy độ đo NLP) tập trung vào **độ tin cậy, giảm thiểu ảo giác và thẩm định độ đo đánh giá**; và một seminar (Khôi phục chữ với TeReDiff) kết nối **khôi phục ảnh khuếch tán đa phương thức với nhận dạng chữ**.

## 2. Table-Based QA — Hỏi đáp trên bảng với LLM

**Trả lời trong một phút.** Hỏi đáp trên bảng ánh xạ một câu hỏi, một hay nhiều bảng và văn bản kèm theo (nếu có) thành một câu trả lời có dữ liệu hỗ trợ. Bảng khó với LLM vì ý nghĩa phụ thuộc vào việc khớp hàng/cột hai chiều, tiêu đề nhiều tầng, đơn vị và phép tính chính xác. Theo Zhou et al. (2026), tác vụ thay đổi theo bảy chiều (cách biểu diễn, cấu trúc, số bảng, độ phức tạp câu hỏi, dạng câu trả lời, loại bằng chứng, miền). Năm phương pháp tiêu biểu, mỗi phương pháp nhắm vào một điểm nghẽn:

| Điểm nghẽn | Phương pháp | Ý tưởng |
| --- | --- | --- |
| đọc bảng | Table-LLaVA | mô hình đa phương thức đọc trực tiếp ảnh bảng |
| truy vấn phức tạp | ReAcTable | các bước kiểu ReAct chạy SQL / Python |
| đầu vào rất lớn | TableRAG | truy xuất lược đồ và ô thay vì đưa vào cả bảng hàng triệu token |
| bảng + văn bản | TAT-LLM | Extractor → Reasoner → Executor |
| tri thức bên ngoài | MACT | đa tác tử dùng công cụ có bộ nhớ |

Nhóm kết hợp chúng thành một quy trình cho báo cáo tài chính trên **TAT-QA**, với phép tính tất định và các bước kiểm tra bằng chứng, đơn vị, biểu thức và thực thi.

**Cần định nghĩa:** tuyến tính hóa bảng, tiêu đề phân cấp, đơn vị/hệ số (scale), bằng chứng lai (bảng + văn bản), thực thi chương trình, phân loại lỗi đầu tiên.

**Cần nhớ:** số liệu trong báo cáo có thể lệch nhau 1,000 lần (đơn vị); các nhãn lỗi `evidence`, `units`, `expression`, `execution`; hướng phát triển là báo cáo tiếng Việt với tiêu đề song ngữ.

## 3. Multi-Hop QA — Truy xuất và tích hợp bằng chứng cho hỏi đáp đa bước

**Trả lời trong một phút.** Hỏi đáp đa bước cần sự kiện từ nhiều văn bản ("Mẹ của nhà văn An sinh ra ở đâu?": An → mẹ → nơi sinh). RAG một lượt bỏ sót thực thể cầu nối; RAG lặp trên đoạn văn (IRCoT, Iter-RetGen) tích tụ thông tin gây nhiễu; RAG dựa trên bộ ba (KiRAG) có thể đi theo một đường tham lam duy nhất, và bộ ba có thể làm mất điều kiện như ngày tháng. **CIRAG** trả lời bằng ba phần:

- **ICI (Iterative Construction–Integration)** giữ nhiều nhánh kèm nguồn gốc (bộ ba ↔ câu ↔ đoạn văn);
- **ACMG (Adaptive Cascaded Multi-Granularity generation)** trả lời từ bộ ba trước, rồi lùi sang câu, rồi đoạn văn khi mô hình từ chối;
- **Trajectory Distillation** huấn luyện một mô hình nhỏ trên các quỹ đạo suy luận của mô hình lớn.

Nhóm đề xuất **mở rộng có chọn lọc**: chỉ mở rộng các sự kiện còn mơ hồ thay vì nâng cấp toàn bộ bằng chứng, để giữ chất lượng với chi phí token và độ trễ thấp hơn.

**Cần định nghĩa:** thực thể cầu nối, câu hỏi so sánh, lệch giữa mức chi tiết và nhu cầu (granularity–demand mismatch), nguồn gốc (provenance), bộ phân biệt tri thức (knowledge discriminator), chưng cất.

**Cần nhớ:** Construct với $K = 10$, $N = 30$; tối đa 4 vòng tích hợp; chưng cất từ Qwen-max sang Qwen2.5-7B + LoRA trên 3,000 quỹ đạo nâng F1 trên MuSiQue từ 33.1 lên 40.9; kế hoạch dùng 1,000 câu hỏi dev mỗi bộ dữ liệu.

## 4. Prompt Compression — Nén prompt cho hỏi đáp đa bước

**Trả lời trong một phút.** Hệ thống RAG nhồi 10–20 đoạn văn vào một prompt, tốn thời gian và tiền, và vùi lấp các manh mối chính. Các bộ nén một lượt chấm điểm câu theo câu hỏi gốc đúng một lần, nên bỏ mất bằng chứng của các bước sau vốn không chung từ nào với câu hỏi (ví dụ cầu nối "China" cho câu hỏi về sông Mê Kông) và giữ lại các câu gây nhiễu. **IterCOMP** là một bộ nén trích xuất theo vòng lặp, không cần huấn luyện:

1. chấm điểm câu bằng `bge-m3`, $\text{Score} = 0.6 \times \text{semantic} + 0.4 \times \text{keyword}$, và giữ 10–15% câu đứng đầu;
2. một LLM giám khảo kiểm tra bằng chứng đã đủ chưa;
3. nếu chưa, nó đặt một câu hỏi tiếp theo, và các câu được chấm điểm lại (tối đa 5 vòng).

Nhóm dự định cài đặt lại với `Qwen3-8B`, so sánh với one-pass, LLMLingua-2, LongLLMLingua, không nén và oracle, kể cả trên bộ tiếng Việt **VIMQA**, và tính cả chi phí của vòng lặp.

**Cần định nghĩa:** nén trích xuất và nén trừu tượng, nén một lượt và nén lặp, giám khảo (judge), câu hỏi tiếp theo, oracle.

**Cần nhớ:** F1 (và tỉ lệ token được đọc)—MuSiQue 19.92 → 27.36 (14%), 2WikiMultiHopQA 36.75 → 39.69 (37%), HotpotQA 43.63 → 51.78 (19%). Ablation trên MuSiQue: bỏ judge 23.63, bỏ bộ lọc 19.92, bỏ vòng lặp 17.39—vòng lặp quan trọng nhất. Mức tiết kiệm được báo cáo chưa tính chi phí của chính vòng lặp.

## 5. Chinese–Vietnamese Alignment — Dóng hàng câu Hán cổ – Quốc ngữ

**Trả lời trong một phút.** Dóng hàng câu chia hai cuốn sách song song thành các cặp (bead) đơn điệu (1–1, 1–n, n–1, n–m, 1–0, 0–1). Đây là nền tảng dữ liệu cho dịch máy Hán cổ và chuyển tự Hán Nôm. Văn bản song ngữ hiện đại chủ yếu là 1–1, nơi các bộ dóng hàng cổ điển và dựa trên embedding vượt 0.94 F1. Nhưng các bộ sử như *Đại Việt Sử Ký Toàn Thư* có nhiều trường hợp gộp n–1 (khoảng 4.2 : 1), dịch thoáng, lời bình chen giữa và các đoạn không được dịch.

Có bốn thế hệ bộ dóng hàng: dựa trên độ dài (Gale–Church), dựa trên bản dịch (BleuAlign), embedding đa ngôn ngữ + quy hoạch động (VecAlign, BertAlign, SentAlign), và LLM. **AlignAR** yêu cầu một LLM dịch và ánh xạ các câu đã được đánh chỉ số `§k§`, rồi dựng bảng dóng hàng chỉ từ các chỉ số. Để mở rộng cho cả một bộ sử, nhóm đề xuất ba tầng:

1. chia đoạn theo niên đại (80–150 câu mỗi triều/năm);
2. AlignAR "Short-Anchor", chỉ xuất 4–8 ký tự đầu cùng chỉ số, giảm 60–70% token đầu ra;
3. hậu kiểm với tự sửa lỗi (self-reflection) và các mốc từ Hán Việt cùng gốc.

**Cần định nghĩa:** bead, dóng hàng đơn điệu, gộp n–1, "hiệu ứng domino", ánh xạ dịch, Short-Anchor.

**Cần nhớ:** trên tập Hard, strict F1 của VecAlign là 0.761, BertAlign 0.726 và Gemini với AlignAR 0.855; các tập Easy bão hòa ở trên 0.94.

## 6. Vietnamese Sense Tagging — Bộ gán nhãn nghĩa cho tiếng Việt

**Trả lời trong một phút.** Khử nhập nhằng nghĩa từ chọn nghĩa của một lần xuất hiện của từ: *đá* là "stone" trong *Hòn đá nằm bên đường*, "kick" trong *Minh đá quả bóng*, "ice" trong *cà phê đá*. WSD tiếng Việt khó vì ba lý do:

- có ít ví dụ được gán nhãn nghĩa;
- từ nhiều âm tiết được viết cách nhau bằng dấu cách, nên lỗi tách từ làm thay đổi đơn vị được gán nhãn;
- dữ liệu song ngữ thường là phụ đề ngắn, thân mật (OPUS-100, khoảng 6 từ mỗi câu).

Nhóm dùng tiếng Anh làm cầu nối: dịch → tách từ → gán nhãn từ loại → dóng hàng → gán cho từ tiếng Anh tương ứng một synset của Princeton WordNet rồi chiếu ngược lại. Bản dịch tách các nghĩa không liên quan (đồng âm); WordNet tách các nghĩa có liên quan (đa nghĩa). Nghĩa được chọn bằng nghĩa thường gặp nhất, độ tương đồng định nghĩa (gloss) hoặc một mô hình ngữ cảnh. Việc đánh giá báo cáo precision, recall, F1 và độ phủ trên một tập chuẩn cân bằng, kèm phân tích lỗi theo từng bước (dịch → dóng hàng → chọn nghĩa).

**Cần định nghĩa:** đồng âm và đa nghĩa, synset, nghĩa thường gặp nhất, Lesk/trùng lặp định nghĩa, độ phủ, lan truyền lỗi.

**Cần nhớ:** 50,000 cặp câu OPUS-100; Recall = Precision × Coverage, nên một hệ thống thường xuyên từ chối gán nhãn sẽ có recall thấp dù precision cao đến đâu.

## 7. Hán Nôm — Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ

**Trả lời trong một phút.** Các tác phẩm Hán Nôm còn lại trên nhiều *bản chứng* (giấy, tre, gỗ, đá) khác nhau về bố cục, mức hư hại và cả câu chữ. OCR thông thường thất bại theo bốn kiểu:

- bỏ sót ký tự mờ;
- gộp nhiều ký tự vào một hộp;
- chữ bị vỡ thành nhiều hộp;
- khác biệt văn bản thực sự giữa các bản in.

Một quy trình phát hiện → nhận dạng → dóng hàng chốt kết quả sớm và lan truyền các lỗi này. Đề xuất xem bài toán là **suy luận chung dựa trên bằng chứng**. Một **bộ điều phối AI** ở mức đoạn văn giữ các giả thuyết cạnh tranh trong một bản ghi dùng chung, kiểm tra chúng bằng các công cụ có mục tiêu trên điểm ảnh gốc, rồi chấp nhận, thử lại hoặc từ chối trả lời.

Một âm đọc Quốc ngữ chỉ là **ràng buộc mềm**: đồng âm và dị thể khiến âm đọc không xác định được chữ đã viết, và một ký tự được kỳ vọng nhưng vắng mặt phải được báo là **vị trí suy luận**, không bao giờ là một phát hiện. Đề xuất cũng bao gồm học khởi đầu lạnh (phát hiện không phân lớp, phân cụm, dóng hàng yếu, nhãn giả qua cổng chất lượng) và các độ đo riêng cho hình học, nhận dạng, dóng hàng và độ tin cậy. Các câu hỏi nghiên cứu RQ1–RQ4 là giả thuyết, không phải kết quả.

**Cần định nghĩa:** bản chứng (witness), vị trí suy luận (inferred slot), các trạng thái nhận thức (nhìn thấy + có bằng chứng / nhìn thấy + chưa xác định / được kỳ vọng nhưng vắng mặt), lưới ứng viên, gán nhãn giả nhiều thầy, thang ablation A0–A6.

**Cần nhớ:** năm kênh bằng chứng là phát hiện, mực/ranh giới, bố cục, âm đọc và bản chứng; đúng số lượng ký tự không chứng tỏ phân đoạn đúng.

## 8. Giảm ảo giác MT — Phát hiện, giải mã và huấn luyện giảm thiểu ảo giác

**Trả lời trong một phút.** Khác với lược bỏ (rơi ý) hay diễn đạt lại (giữ nguyên nghĩa), ảo giác MT chèn thông tin bịa đặt, vòng lặp dao động (TNG) hoặc chữ nguồn chưa dịch vào câu văn trôi chảy. Ba điểm can thiệp đánh đổi giữa chi phí và độ trễ: **Benkirane et al. (2024)** phát hiện hậu dịch trên HalOmi nhị phân bằng MCC (`Llama3-70B` 0.63 trên HRL, rơi dưới 0.35 trên LRL) nhưng không sửa; **Sennrich et al. (2024)** áp dụng giải mã tương phản theo nguồn và ngôn ngữ tại từng bước token (giảm `67–83%` lỗi nặng và `75–92%` vòng lặp TNG, nhưng chạy song song `3x` và giảm `0.6 chrF2` trên HRL sạch); **Tang et al. (2025)** đẩy khâu khai thác và sửa `Epsilon + LaBSE` (`99,6%` MR trên dev) về ngoại tuyến với **Scaled CPO** (giảm `96%` HR từ `0.127% -> 0.005%` đồng thời trộn `D_alma` để giữ `81,6 COMET`). Quy trình `Zh -> Vi` đề xuất (`VLSP 2022`, `Qwen2.5-3B`) kiểm chứng cổng chọn lọc (`Han leakage OR LaBSE < tau`) + sửa 1 lượt đối chiếu nguồn (`A–D`).

**Cần định nghĩa:** lược bỏ vs. ảo giác vs. diễn đạt lại, MCC nhị phân trên HalOmi, chấm điểm tương phản token, vòng lặp dao động (TNG), Scaled CPO (`L'_P + L_NLL`), cổng chọn lọc (`Han leakage OR LaBSE < tau`).

**Cần nhớ:** `EN -> RU` sạch `96,6%` (lý do thay accuracy bằng MCC); `1` câu tương phản ngẫu nhiên thu được `+1.34 chrF2`; chỉ dùng `L'_P` làm HR tăng ngược (`3.556%` so với `0.005%` đầy đủ); tập `Dev/Test` của `VLSP 2022` mỗi tập `1.000` cặp.

## 9. Độ tin cậy độ đo NLP — Thẩm định độ đo tự động bằng dữ liệu tổng hợp

**Trả lời trong một phút.** Độ đo bề mặt thất bại trước đảo nghĩa (`Overlap F1` nhảy từ `0.471` của câu diễn đạt đúng lên `0.941` khi xóa `"not"`), trong khi chuẩn đánh giá người tốn `1.000 × 10 = 10.000` lượt, cần `22.000` nhãn ở RoSE và khiến tương quan BLEU tụt `0.85 -> 0.58` khi bỏ ngoại lai. Thẩm định bằng dữ liệu tổng hợp có ba hướng: **Nhiễu có kiểm soát** (**CheckLists**, **DEMETR**, nơi ngay cả `COMET-QE` chấm *"Murray won"* cao hơn *"Murray lost"*); **So sánh điểm neo** (`Hu et al., 2025`, ước lượng `3/5` qua so cặp với các neo thang 1–5); và **Synthetic Meta-Judge** (`Eigler et al., 2026`, so sánh thứ tự xếp hạng độ đo theo cấp hư hại `0..5` với chuẩn người). Do độ đồng thuận chuyển giao dao động cực mạnh (`0.956` Czech CUS-QA vs. `0.043` RoSE và `0.032` En→Ha WMT21), nghiên cứu đề xuất ghép chỉnh sửa có kiểm soát với nhãn người **WMT MQM**.

**Cần định nghĩa:** siêu đánh giá (meta-evaluation), tương quan hạng Spearman, nhiễu có kiểm soát (DEMETR), so sánh theo điểm neo, meta-correlation, tính hợp lệ nhãn (label validity), độ phủ lỗi (error coverage), khả năng chuyển giao (transfer).

**Cần nhớ:** `Overlap F1` `0.471` so với `0.941` (bỏ `not`) và `0.588` (`avoid -> drink`); meta-correlation `0.50` khi đổi chỗ hai độ đo đầu; khoảng chuyển giao công bố `0.956` so với `0.043` và `0.032`.

## 10. Khôi phục chữ (TeReDiff) — Phục hồi ảnh nhận thức văn bản bằng mô hình khuếch tán

**Trả lời trong một phút.** Các mô hình khuếch tán phục hồi ảnh thông thường (`DiffBIR`) làm ảnh sắc nét nhưng hay vẽ sai mặt chữ (biến `taxi` thành `126`), làm độ đọc `TESTR` trên ảnh thật tụt dưới cả ảnh mờ gốc (`39.27` so với `47.08`). **TeReDiff** (Min et al., 2025) nối `SwinIR + ControlNet + SD 2.1 U-Net` với bộ đọc **`TESTR`** qua bốn bản đồ đặc trưng decoder U-Net dùng chung ($F \in \mathbb{R}^{9{,}472 \times 256}$), huấn luyện 3 giai đoạn ($L = L_{\text{diff}} + 0.01(L_{\text{enc}} + L_{\text{dec}})$) và dẫn hướng động bằng `Prompter({r^(i)})` từ bước $t$ sang $t-1$ trên bộ **SA-Text** (`105.330` vùng `512x512` lọc qua phát hiện 2 lượt, đồng thuận `Qwen2.5-VL` + `OVIS2` và lọc sắc nét Mức 3). TeReDiff thắng `DiffBIR` ở cả 3 mức `SA-Text` (`+2.68 / +4.75 / +4.31`), vượt **`+10.12` / `+10.34`** F1 trên `Real-Text`, cải thiện `SSIM`/`LPIPS` và đạt `98,5%` phiếu chọn chất lượng chữ.

**Cần định nghĩa:** text–image hallucination, text-aware image restoration (TAIR), lọc 3 bước SA-Text, chia sẻ đặc trưng U-Net đa nhiệm, huấn luyện chung 3 giai đoạn ($\lambda = 0.01$), dẫn hướng prompt động ($t \to t-1$).

**Cần nhớ:** `105.330` mẫu SA-Text; F1 Real-Text `39.27 -> 49.39` (`+10.12`, so với ảnh mờ gốc `47.08`); `SSIM 0.4965 -> 0.5717`, `LPIPS 0.3636 -> 0.2828`; ưu tiên người đánh giá `98,5%` chữ / `89,0%` ảnh (21 người); dư địa dùng từ chuẩn thật ở Giai đoạn 3 `26.39 -> 33.31`.

## 11. Các câu hỏi nối các seminar

1. **Vòng lặp LLM.** Multi-Hop QA (các vòng ICI), Prompt Compression (giám khảo + câu hỏi tiếp theo), Chinese–Vietnamese Alignment (tự sửa lỗi) và Hán Nôm (bộ điều phối) đều lặp. Mỗi vòng lặp quyết định điều gì, khi nào dừng, và tốn chi phí gì?
2. **Mức chi tiết của bằng chứng.** So sánh cách lùi bộ ba → câu → đoạn văn của CIRAG (Multi-Hop QA), việc lọc câu của IterCOMP (Prompt Compression) và việc truy xuất lược đồ/ô của TableRAG (Table-Based QA). Vì sao chọn đúng đơn vị bằng chứng lại quan trọng?
3. **Dóng hàng ở khắp nơi.** Chinese–Vietnamese Alignment dóng hàng câu, Vietnamese Sense Tagging dóng hàng từ giữa hai ngôn ngữ, Hán Nôm dóng hàng ký tự với âm tiết Quốc ngữ. Điều gì làm mỗi loại dóng hàng khó, và loại nào giải được bằng quy hoạch động (như khoảng cách chỉnh sửa tối thiểu, [[vi/Library/natural-language-processing/coursera/edit-distance|Coursera 1.3]])?
4. **Cạm bẫy đánh giá.** Khớp chính xác kèm đơn vị (Table-Based QA), EM/F1 kèm tỉ lệ token (Prompt Compression), strict F1 cho dóng hàng (Chinese–Vietnamese Alignment), độ phủ (Vietnamese Sense Tagging), đúng số lượng so với IoU (Hán Nôm), accuracy so với MCC trên HalOmi (Giảm ảo giác MT) và thất bại của `Overlap F1` / meta-correlation (Độ tin cậy độ đo NLP). Trong mỗi trường hợp, một độ đo ngây thơ che giấu điều gì?
5. **Tiếng Việt và bối cảnh ít tài nguyên.** Mỗi seminar xử lý dữ liệu tiếng Việt hoặc Hán Việt ra sao (VIMQA ở Prompt Compression, báo cáo tiếng Việt ở Table-Based QA, OPUS-100 ở Vietnamese Sense Tagging, bộ sử ở Chinese–Vietnamese Alignment, các bản chứng ở Hán Nôm, VLSP 2022 `Zh -> Vi` ở Giảm ảo giác MT, và ví dụ dịch y khoa Việt–Anh / `En -> Ha` WMT21 ở Độ tin cậy độ đo)?
6. **Không bịa ra bằng chứng.** Prompt Compression trích xuất chứ không viết lại; Hán Nôm cấm bịa ra mực; Table-Based QA thực hiện phép tính tất định; Giảm ảo giác MT đối chiếu bản nháp với câu nguồn. Vì sao mỗi thiết kế tránh để LLM tự sinh ra bằng chứng không căn cứ?
7. **Đánh giá đáng tin cậy và giám khảo LLM.** Nhiều đề xuất (giám khảo của Prompt Compression, giám khảo mù `> 8B` của Giảm ảo giác MT, Anchor Comparisons, Meta-Judge) dùng LLM để chấm hoặc tạo nhãn kiểm thử. Những cơ chế phòng ngừa hay thất bại thẩm định nào xuất hiện giữa các thiết kế này?

> [!question]- Đáp án ngắn
> 1. **ICI** quyết định giữ nhánh và sự kiện nào, tối đa 4 vòng, dùng bộ phân biệt tri thức. **IterCOMP** quyết định bằng chứng đã đủ chưa và hỏi gì tiếp, tối đa 5 vòng; mức tiết kiệm của nó chưa tính chi phí vòng lặp. **Bước tự sửa lỗi của Chinese–Vietnamese Alignment** kiểm tra lại các chỗ dóng hàng đáng ngờ sau khi ánh xạ. **Bộ điều phối Hán Nôm** chọn giả thuyết cần kiểm tra tiếp và dừng khi đủ bằng chứng, không còn bằng chứng mới hoặc hết ngân sách. Trong mọi trường hợp, vòng lặp tốn thêm lời gọi LLM hoặc công cụ.
> 2. **Bộ ba** gọn nhưng có thể làm mất điều kiện như ngày tháng. **Câu** giữ được điều kiện và lọc nhiễu. **Đoạn văn** đầy đủ nhưng nhiều nhiễu. **Ô bảng** phải giữ tiêu đề và đơn vị. Việc chọn đơn vị là đánh đổi giữa độ chính xác của bằng chứng với ngữ cảnh và chi phí.
> 3. **Chinese–Vietnamese Alignment** phải xử lý gộp n–1, dịch thoáng và lời bình không được dịch; dóng hàng là đơn điệu, nên áp dụng được quy hoạch động hoặc ánh xạ chỉ số bằng LLM. **Vietnamese Sense Tagging** chịu ảnh hưởng của lựa chọn khi dịch và của việc tách từ, và dóng hàng từ không đơn điệu. **Hán Nôm** gặp chữ bị mất, bị gộp và dị thể; giải bằng lưới ứng viên và dóng hàng quy hoạch động có chi phí chỉnh sửa.
> 4. **Khớp chính xác không kèm đơn vị** chấp nhận giá trị sai đơn vị. **Chỉ F1** che giấu số token đã đọc và chi phí vòng lặp. **F1 trên tập Easy** che giấu thất bại ở các đoạn n–1 khó. **Precision không kèm độ phủ** che giấu các lần từ chối. **Số lượng ký tự** che giấu lỗi tách/gộp. **Accuracy thô trên HalOmi** che giấu việc bỏ sót toàn bộ ảo giác trên cặp sạch 96,6%. **Overlap F1 và chuẩn tổng hợp chưa kiểm chứng** che giấu lỗi đảo nghĩa (rơi `not`) và sự gãy chuyển giao xếp hạng.
> 5. **Prompt Compression** thử trên VIMQA với một mô hình hỗ trợ tiếng Việt (Qwen3-8B). **Table-Based QA** đưa báo cáo tiếng Việt với tiêu đề song ngữ vào hướng phát triển. **Vietnamese Sense Tagging** dùng tiếng Anh làm cầu nối vì dữ liệu nghĩa tiếng Việt khan hiếm. **Chinese–Vietnamese Alignment và Hán Nôm** xây dựng tài nguyên cho văn bản Hán Việt cổ. **Giảm ảo giác MT** đề xuất cổng chọn lọc trên `VLSP 2022` (`Zh -> Vi`); **Độ tin cậy độ đo** phân tích ví dụ đảo nghĩa Việt–Anh và độ rơi chuyển giao `En -> Ha`.
> 6. Văn bản do LLM sinh ra có thể trông hợp lý nhưng không có căn cứ; giữ bằng chứng ở dạng trích xuất, bám vào điểm ảnh, tính toán tất định hay đối chiếu lại câu nguồn giúp câu trả lời kiểm chứng được và lỗi truy vết được.
> 7. **Prompt Compression** có nguy cơ bỏ sót chi phí vòng lặp khi chấm mức đủ bằng chứng; **Giảm ảo giác MT** bắt buộc dùng giám khảo mù *khác họ* và `> 8B` tham số (tránh thiên vị cùng họ và tránh giám khảo yếu cấp `8B`); **Độ tin cậy độ đo** cho thấy so cặp theo điểm neo người giúp hiệu chuẩn thang 1–5, còn Meta-Judge tổng hợp ngây thơ sụp đổ trên tóm tắt (`0.043`) và dịch ít tài nguyên (`0.032`) nếu thiếu đối chiếu chuyển giao với nhãn thật như **WMT MQM**.

## Tài liệu tham khảo

- Chín ghi chú seminar được liên kết ở Mục 1 (mỗi ghi chú liệt kê slide nguồn và các bài báo).

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
