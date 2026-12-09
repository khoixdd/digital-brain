---
title: "Bài 2 — Software Processes"
note_id: cs300-lecture-2
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "2"
order: 2
sources:
  - "LN02 - Software Processes.pdf (slides 1–53)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "675703b2f78f"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN02 - Software Processes.pdf` (S1–S53); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-1-Introduction|Bài trước]] · [[vi/Courses/CS300/Lecture-3-Project-Management|Bài tiếp]]

## Tổng quan

Process phối hợp hoạt động, artifact, vai trò và công cụ. Bài này so sánh plan-driven với Agile, rồi xét waterfall, incremental development, Spiral, RUP và CMMI (S1–S53). Đây là nền tảng quy trình cho project planning và requirements.

**Mục tiêu học tập:** chọn process theo bất định và ràng buộc; phân biệt iteration với increment; giải thích phát triển hướng rủi ro; phân biệt phase với workflow trong RUP và CMMI với lifecycle dự án.

## 1. Process và phổ mức độ lập kế hoạch

Software process trả lời **làm gì, ai làm, khi nào và thế nào**. Các hoạt động chung là specification, development, validation và evolution (S3–S4). Hoạt động tạo artifact như requirements, design model, code và kết quả test; các vai trò dùng công cụ, kỹ thuật để thực hiện (S13).

Process nên dễ hiểu, nhìn thấy tiến độ qua output, có công cụ hỗ trợ, được kỹ sư chấp nhận, đáng tin và thích nghi được. Lợi ích gồm tính nhất quán, khả năng dự đoán, đảm bảo chất lượng, giao tiếp và cải tiến (S14).

S5–S12 so sánh cách plan-driven thiên tài liệu với Agile nhẹ và thích nghi hơn. Agile ưu tiên con người/tương tác, phần mềm hoạt động, cộng tác khách hàng và phản hồi thay đổi, nhưng vẫn công nhận giá trị của quy trình, tài liệu, hợp đồng và kế hoạch (S7).

Phổ ở S10 đặt các cách risk-driven và milestone-based giữa hai cực. Có thể kết hợp kỷ luật với thích nghi; lựa chọn không đơn giản là “có tài liệu” hoặc “không tài liệu”. Chuỗi planning → requirements → design → implementation → testing → deployment → maintenance ở S15 là bộ từ vựng lifecycle, không buộc mọi mô hình chỉ chạy hoạt động một lần.

## 2. Waterfall: baseline và phase gate

Waterfall tổ chức các giai đoạn tuần tự dựa trên output hoàn thành và được duyệt (S17–S24):

| Giai đoạn | Hoạt động | Deliverable điển hình |
| --- | --- | --- |
| Requirements definition | Khám phá nhu cầu, scope, feasibility và ràng buộc | SRS và requirements được thống nhất |
| System/software design | Phân rã hệ thống; thiết kế data, UI và interface | Tài liệu thiết kế, schema, wireframe, API contract |
| Implementation/unit testing | Cài đặt module, review code, test unit | Source, kết quả unit test, build artifact |
| Integration/system testing | Ghép module; kiểm tra hành vi và chất lượng hệ thống | Báo cáo integration/system, defect log, bằng chứng acceptance |
| Operation/maintenance | Release, đào tạo, giám sát, sửa và mở rộng | Hệ thống vận hành, manual, patch và hồ sơ maintenance |

**Baseline** là phiên bản được chấp nhận để làm mốc tham chiếu. Phase gate kiểm tra exit criteria trước giai đoạn tiếp theo. Slide mô tả mô hình tuần tự chặt nhưng vẫn cho phép quay lại giai đoạn trước (S19).

Ưu điểm là cấu trúc rõ, tài liệu, milestone và quản trị dễ hơn. Hạn chế là phần mềm chạy được xuất hiện muộn, feedback chậm, thay đổi tốn kém và rủi ro integration phát hiện trễ. Requirements ổn định, rõ ràng phù hợp waterfall hơn; bất định làm các giả định đó dễ thất bại (S25–S26).

> [!note] Supplementary — vì sao thay đổi muộn lan rộng
> Thay requirement sau implementation có thể phải sửa specification, design, code và test. Vấn đề là chuỗi phụ thuộc và rework, không phải quy tắc cấm thay đổi.

## 3. Iterative và incremental development

**Iteration** lặp lại hoạt động phát triển để cải thiện hiểu biết hoặc sản phẩm. **Increment** bàn giao thêm một phần chức năng có thể sử dụng (S28–S30). Sơ đồ incremental ưu tiên requirements, phân vào increment, thiết kế architecture, phát triển/validate increment, tích hợp rồi validate hệ thống kết quả.

S31 nhấn mạnh test theo ưu tiên, feedback prototype sớm, giảm rủi ro thất bại và có chức năng sớm. Incremental delivery đưa hành vi ưu tiên cao đến người dùng trước; iteration cho phép xem lại phần đã xây.

> [!note] Supplementary — một tính năng, hai chiều
> Giao search trước rồi bookmarks sau là incremental. Sửa search sau khi quan sát người dùng là iterative. Dự án có thể làm cả hai; chỉ lặp các cuộc họp không tạo ra increment dùng được.

## 4. Spiral: để rủi ro dẫn dắt vòng lặp

Mỗi vòng Spiral có bốn sector (S33–S35): **đặt mục tiêu → đánh giá rủi ro → phát triển và validate → lên kế hoạch vòng sau**. Đánh giá và giảm rủi ro diễn ra liên tục. Prototype giúp giảm bất định trước khi đầu tư giải pháp tốn kém.

Thay vì lặp một chuỗi phase cố định, tập hoạt động thích nghi theo rủi ro. Slide gắn Spiral với phát hiện lỗi sớm, requirements linh hoạt, prototyping và cải thiện lặp.

> [!note] Supplementary — khảo sát phần chưa chắc trước
> Nếu chưa biết response time của search service có đạt yêu cầu, prototype hiệu năng nhỏ giúp chọn architecture trước khi hoàn thiện UI. Prototype trả lời câu hỏi rủi ro; chưa cần là phần mềm production-ready.

## 5. RUP: phase, workflow và iteration

**Rational Unified Process** có góc nhìn dynamic, static và practical (S37–S43):

- Dynamic: **Inception** xác lập business case; **Elaboration** làm rõ domain và architecture; **Construction** xây và test; **Transition** đưa hệ thống vào vận hành (S39).
- Static: workflow mô tả hoạt động theo thời gian: business modeling, requirements, analysis/design, implementation, testing, deployment, configuration/change management, project management và environment.
- Practical: phát triển lặp, quản lý requirements, architecture dựa trên component, visual modeling, kiểm tra chất lượng và kiểm soát thay đổi.

Mỗi phase chứa iteration với entry/exit criteria. Số iteration minh họa ở slide không phải thời lượng bắt buộc của dự án (S40). Requirements và testing là workflow, không phải phase chỉ xuất hiện một lần.

## 6. CMMI và mức trưởng thành quy trình

CMMI được trình bày như framework về process maturity, không phải chuỗi giai đoạn xây phần mềm khác (S45–S49). **Process area** nhóm các practice liên quan; **goal** nêu kết quả bắt buộc; **practice** mô tả cách làm kỳ vọng; work product và sub-practice bổ sung hướng dẫn.

Sơ đồ staged mang tính lịch sử ở S49 ghi các level **Performed, Managed, Defined, Quantitatively Managed, Optimizing**. Level 2 gắn với quản lý; level 3 với định nghĩa toàn tổ chức và engineering practice; level 4 với kiểm soát định lượng; level 5 với cải tiến có hệ thống. Đây là nhãn trong bộ slide, không phải hướng dẫn chứng nhận CMMI đúng cho mọi phiên bản.

Plan-driven hỗ trợ assurance, phối hợp hệ thống lớn và đào tạo người mới, nhưng áp dụng máy móc dễ gây overhead tài liệu và thiếu linh hoạt (S50–S51).

## 7. Trách nhiệm với RACI

S52–S53 giới thiệu **RACI**: Responsible thực hiện; Accountable chịu trách nhiệm kết quả/phê duyệt; Consulted góp ý hai chiều; Informed nhận cập nhật. Mỗi task nên có đúng một Accountable; quá nhiều Consulted dễ làm chậm quyết định.

> [!note] Supplementary — ví dụ vai trò nhỏ
> Với review test plan, tester có thể là Responsible, test lead là Accountable, developer là Consulted và product owner là Informed. Đây là minh họa, không mô tả nhóm sinh viên thật. Một người có thể giữ nhiều vai trò.

## Các nhầm lẫn và phân biệt quan trọng

- Agile không phủ nhận planning hay documentation.
- Iterative không tự động là incremental delivery.
- Spiral hướng rủi ro, không đơn giản là waterfall vẽ thành vòng tròn.
- Phase và workflow là hai chiều khác nhau trong RUP.
- CMMI mô tả capability/maturity quy trình tổ chức, không phải danh sách việc hằng ngày.

## Tóm tắt

Chọn và điều chỉnh process theo bất định, rủi ro, assurance và nhu cầu phối hợp. Waterfall nhấn baseline; increment giao chức năng ưu tiên; Spiral quản lý rủi ro; RUP kết hợp phase với workflow; CMMI hỗ trợ cải tiến process.

## Câu hỏi ôn tập

1. Khi nào waterfall hợp lý?
2. Dự án có thể vừa iterative vừa incremental không?
3. Spiral khác lifecycle lặp cố định ở đâu?
4. Responsible khác Accountable thế nào?

> [!question]- Trả lời ngắn
> 1. Khi requirements ổn định, rõ và output phase chính thức hữu ích.
> 2. Có: giao thêm chức năng đồng thời cải thiện phần đã xây.
> 3. Rủi ro quyết định hoạt động và mức cam kết trong vòng lặp.
> 4. Responsible làm việc; Accountable chịu trách nhiệm kết quả và phê duyệt.

## Tài liệu tham khảo

- `LN02 - Software Processes.pdf`, S1–S53 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
