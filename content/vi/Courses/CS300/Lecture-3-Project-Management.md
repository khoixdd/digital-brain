---
title: "Bài 3 — Project Management"
note_id: cs300-lecture-3
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "3"
order: 3
sources:
  - "LN03 - Project Management.pdf (slides 1–57)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "a47edd3b3dd4"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN03 - Project Management.pdf` (S1–S57); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-2-Software-Processes|Bài trước]] · [[vi/Courses/CS300/Lecture-4-Software-Requirements|Bài tiếp]]

## Tổng quan

Project management phối hợp scope, con người, thời gian, chi phí, chất lượng và rủi ro (S3–S11). Bài giảng lần lượt phát triển planning, scheduling, estimation, risk management và lãnh đạo nhóm. Nền tảng là bộ từ vựng process của Bài 2.

**Mục tiêu học tập:** phân biệt effort với duration; giải thích phụ thuộc task; tính và diễn giải Risk Exposure; chọn hành động giảm thiểu/giám sát; phân biệt xây dựng nhóm với quản lý nhóm.

## 1. Project manager làm gì

PM dẫn dắt nhóm đạt mục tiêu và làm việc với khách hàng, người dùng, sponsor, supplier cùng các bộ phận tổ chức. Khả năng ảnh hưởng thường dựa trên thương lượng thay vì quyền chỉ huy trực tiếp (S4–S5).

Các nhóm kỹ năng là technical project management, leadership và strategic/business management. Chúng nối quyết định domain/process, động lực con người và business value. Công việc thường gặp gồm proposal, estimation, planning, scheduling, xây nhóm, giám sát, quan hệ khách hàng và báo cáo (S6–S10).

Software vô hình, linh hoạt; process có thể thay đổi và kết quả phụ thuộc nhiều vào con người (S11). Vì vậy cần bằng chứng về tiến độ, không chỉ thông báo trạng thái đầy tự tin.

## 2. Planning là hoạt động liên tục

Planning xác định việc gì, ai làm, khi nào và bằng cách nào. Kế hoạch được sửa xuyên suốt dự án (S13–S19). Input gồm proposal, chính sách tổ chức, process chuẩn và bài học lịch sử; kỹ thuật gồm expert judgment, tailoring, prioritization, brainstorming, checklist, interview và meeting.

Software Development Plan kết hợp ước lượng effort/cost/staff, phase và iteration, lựa chọn process, vai trò, đào tạo và rủi ro. Các plan khác xử lý testing, deployment, configuration, quality, staffing và acceptance (S17–S18). Infographic ở S19 đưa trình tự hữu ích: xác định scope, tạo plan, tổ chức task, lập lịch, ước lượng, giám sát và điều chỉnh.

> [!note] Supplementary — ít chi tiết ban đầu vẫn là planning
> Nhóm thích nghi có thể lập chi tiết iteration gần nhất và để phần xa ở mức khái quát. Cam kết nhờ đó phản ứng theo bằng chứng; không có nghĩa bỏ trách nhiệm với tài nguyên, rủi ro hay mục tiêu.

## 3. Scheduling, milestone và estimation

Chia việc thành task, ước lượng tài nguyên/thời lượng, cho phần độc lập chạy song song, kiểm soát dependency và cân bằng workload (S21). Milestone đánh dấu điểm kết thúc; deliverable là output bàn giao khách hàng hoặc người dùng (S23).

Thanh Gantt biểu diễn thời lượng, người được giao và tiến độ. S24 phân biệt ràng buộc **finish-to-start, start-to-start, finish-to-finish và start-to-finish**. Chúng nối các sự kiện, không nhất thiết buộc hai task có cùng thời lượng.

S25 tách **effort** (tổng person-time), **staff** (số người), **duration** (thời gian trôi qua) và **cost** (tiền). Năng suất không tỷ lệ thuận headcount: người mới cần đào tạo/giao tiếp, dependency giới hạn song song. Contingency dành cho việc bất ngờ (S22).

> [!note] Supplementary — lập lịch chuỗi phụ thuộc nhỏ
> A mất 2 ngày. Sau A, B mất 3 ngày và C mất 4 ngày chạy song song. D mất 1 ngày sau cả hai. Giả sử tài nguyên độc lập và không chậm trễ, kết thúc sớm nhất là $2 + \max(3,4) + 1 = 7$ ngày; tổng effort là $2 + 3 + 4 + 1 = 10$ person-days. Đây là hai đại lượng khác nhau.

Các cách ước lượng gồm expert judgment, analogy, work breakdown bottom-up, top-down, parametric model, size-based model và group consensus (S26). Planning poker chọn feature chuẩn, ước lượng độc lập, thảo luận chênh lệch rồi ước lượng lại đến khi đồng thuận. Bộ slide dùng ideal hours và lựa chọn Fibonacci (S27–S28); không tự đổi đơn vị thành story point theo quy ước nhóm khác.

## 4. Risk assessment và control

Risk là sự kiện bất lợi chưa chắc xảy ra; có thể tác động giao dự án, chất lượng sản phẩm hoặc business (S32–S37). Identification xét technology, people, organization, requirements và estimation. Ví dụ: thiếu chuyên môn, requirements thay đổi, database bị giới hạn, ước lượng thiếu việc.

**Assessment:** identify → analyze → prioritize. **Control:** lập response → xử lý/giảm thiểu → monitor (S34–S35). S38 định nghĩa:

$$
RE = P(\text{adverse event}) \times L.
$$

Nếu probability là phân số và loss tính person-month thì RE có đơn vị person-month. Bảng categorical ở S39 ánh xạ hai trục thành điểm 10, 25, 50, 75, 90. Tích ở S41 là **điểm xếp hạng**, không phải kỳ vọng tiền tệ đã hiệu chuẩn: $25\times90=2250$, $75\times90=6750$, $50\times75=3750$, $75\times75=5625$.

S42 lại ghi probability bằng phần trăm và loss bằng person-month. Các tích 40, 30, 20, 15 trên slide giữ thứ tự ưu tiên nhưng chưa chuẩn hóa phần trăm.

> [!note] Supplementary — kiểm tra đơn vị trước khi hiểu con số
> Với probability 20% và loss 2 person-month, expected loss là $0.20\times2=0.40$ person-month, không phải 40 person-month. Đoạn sau tính lại điểm S41 và chuẩn hóa bốn hàng S42. Đây là kiểm tra số học, không phải dữ liệu dự án.
>
> ```python
> scores = [(25, 90), (75, 90), (50, 75), (75, 75)]
> print([p * loss for p, loss in scores])
> expected = [(20, 2), (15, 2), (10, 2), (5, 3)]
> print([round(p / 100 * loss, 2) for p, loss in expected])
> print(2 + max(3, 4) + 1, 2 + 3 + 4 + 1)
> # [2250, 6750, 3750, 5625]
> # [0.4, 0.3, 0.2, 0.15]
> # 7 10
> ```

## 5. Response và monitoring

S43–S45 phân biệt avoidance, giảm probability/impact, contingency plan, transfer và mua thông tin. Response cần nhắm rủi ro cụ thể: cross-training giảm lệ thuộc một người; traceability giúp đánh giá thay đổi requirement; prototype kiểm tra giả định công nghệ.

Theo dõi chỉ báo như công nghệ giao trễ, tinh thần thấp, tổ chức đổi, nhiều change request hoặc defect tồn đọng. Đánh giá lại probability/impact và thảo luận rủi ro ưu tiên cao thường xuyên (S46–S47). Risk register chỉ hữu ích khi ownership, hành động và bằng chứng dẫn đến quyết định.

## 6. Xây dựng và quản lý nhóm

S50 minh họa cơ cấu management, analysis, design và development; không phải thành viên nhóm môn học. Xây nhóm phát triển niềm tin, kỹ năng, gắn kết và giải quyết vấn đề chung. Kỹ thuật gồm giao tiếp hiệu quả, xử lý conflict tích cực, đào tạo, ghi nhận và quyết định cộng tác (S51–S53).

Quản lý nhóm theo dõi hiệu suất, feedback và giải quyết issue, conflict, risk. Trình tự giải quyết vấn đề là identify → investigate/analyze → solve → validate (S54–S55). Sai lầm thường gặp: đánh giá thấp độ phức tạp, giao tiếp đứt đoạn, scope mơ hồ, lịch kém và bỏ quên rủi ro (S56).

## Các nhầm lẫn và phân biệt quan trọng

- Person-days effort không phải số ngày lịch của duration.
- Thêm người không tự động chữa trễ tiến độ.
- Điểm probability và probability đã hiệu chuẩn có cách diễn giải khác nhau.
- Contingency plan là hành động chuẩn bị khi risk xảy ra, không chỉ mô tả lại risk.

## Tóm tắt

Plan và estimate là giả thuyết được cập nhật theo bằng chứng. Scheduling làm rõ dependency; risk management ưu tiên bất định và response; leadership giúp công việc phối hợp được thực hiện.

## Câu hỏi ôn tập

1. Vì sao thêm người có thể làm dự án chậm hơn?
2. RE chuẩn hóa có đơn vị gì nếu loss tính person-month?
3. Mitigation khác contingency thế nào?
4. Vì sao phải lặp lại risk assessment?

> [!question]- Trả lời ngắn
> 1. Đào tạo, overhead giao tiếp và dependency có thể lấn át năng lực bổ sung.
> 2. Person-month vì probability không có đơn vị.
> 3. Mitigation giảm probability/impact; contingency nêu cách làm nếu sự kiện xảy ra.
> 4. Bằng chứng và điều kiện thay đổi khiến thứ tự ưu tiên ban đầu có thể sai lệch.

## Tài liệu tham khảo

- `LN03 - Project Management.pdf`, S1–S57 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
