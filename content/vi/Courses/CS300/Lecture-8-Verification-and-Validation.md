---
title: "Bài 8 — Software Verification và Validation"
note_id: cs300-lecture-8
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "8"
order: 8
sources:
  - "LN08 - Software Verification and Validation.pdf (slides 1–28)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "fd13232e1723"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN08 - Software Verification and Validation.pdf` (S1–S28); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-7-UML-and-C4|Bài trước]] · [[vi/Courses/CS300/Lecture-9-Software-Testing|Bài tiếp]]

## Tổng quan

Verification và Validation (V&V) diễn ra toàn lifecycle, không chỉ là testing cuối dự án. Bài này phân biệt mục tiêu rồi xét inspection, static analysis và dynamic analysis (S1–S28). Bài 9 phát triển testing chạy được chi tiết hơn.

**Mục tiêu học tập:** chọn bằng chứng cho verification/validation; giải thích vai trò và bước inspection; phân biệt static/dynamic analysis; nhận biết giới hạn từng kỹ thuật.

## 1. Verification và validation

**Verification** hỏi sản phẩm có tuân specification: “Are we building the product right?” **Validation** hỏi sản phẩm có đáp ứng nhu cầu thật: “Are we building the right product?” (S3).

V&V trải qua planning, requirements, design và implementation. Mục đích gồm tìm defect, đánh giá usefulness/usability và tạo niềm tin có cơ sở (S4). Specification tự nó có thể sai, nên tuân thủ đặc tả chưa giải quyết giá trị người dùng.

> [!note] Supplementary — hai cách kiểm tra cùng feature
> Kiểm tra search endpoint áp dụng đúng filter theo specification là verification. Quan sát người dùng có tìm được tài liệu cần thiết là validation. Hai cách có thể lộ vấn đề khác dù cùng xét một feature.

## 2. Bằng chứng static và dynamic

**Static V&V** xem representation mà không chạy chương trình. Inspection áp dụng cho requirements, architecture, UI, detailed design và source code. **Dynamic V&V** chạy prototype/program với test data và quan sát hành vi (S5–S8).

Testing có thể phát hiện defect và tạo confidence nhưng mẫu chạy pass không chứng minh không còn lỗi. **Testing** làm lộ failure; **debugging** tìm và sửa defect gốc (S8–S9). Inspection và test bổ trợ nhau (S11–S12).

## 3. Software inspection

Inspection là review có hệ thống để tìm omission, inconsistency, logic error, vi phạm coding standard và vấn đề performance/security tiềm ẩn. Không cần hệ thống chạy được (S11–S13).

Process là **planning → overview → individual preparation → inspection meeting → rework → follow-up** (S14). Chuẩn bị cá nhân quan trọng: đọc artifact trước họp; rework sửa finding; follow-up kiểm tra việc xử lý.

| Vai trò | Trách nhiệm (S15) |
| --- | --- |
| Author | Tạo artifact và sửa defect |
| Inspector | Tìm lỗi, thiếu sót và không nhất quán |
| Reader | Trình bày artifact trong meeting |
| Scribe/recorder | Ghi finding và kết quả |
| Moderator | Tổ chức/điều phối process, báo cáo outcome |

Checklist hướng chú ý vào lỗi hay gặp tùy ngôn ngữ: condition đúng, loop dừng, block khớp, case đầy đủ và break cần thiết (S16).

> [!note] Supplementary — review requirement trước khi chạy code
> “Chỉ registered reader được lưu reference” gợi câu hỏi về đường đi của người chưa đăng ký, session hết hạn và hành vi từ chối mong muốn. Ghi các khoảng trống đó là inspection finding; chưa cần executable implementation.

## 4. Automated static analysis

Static analyzer xử lý program text và đánh dấu điều kiện đáng ngờ. Nó hỗ trợ inspection, không thay phán đoán con người (S18).

S19–S20 phân biệt **control-flow** analysis (unreachable code, loop entry/exit bất thường), **data-use** analysis (giá trị chưa khởi tạo/không dùng), **interface** consistency, dependency **information-flow** và **path** analysis. Hai nhóm sau có thể sinh lượng thông tin lớn cần review chọn lọc.

> [!note] Supplementary — chỗ diễn đạt ở S19
> S19 nhắc biến “written twice without an intervening assignment”. Trong ví dụ thông thường, write đã là assignment. Câu hỏi review hữu ích là giá trị trước có bị ghi đè **trước khi được đọc** không. Đây là làm rõ câu khó hiểu, không phải quy tắc trích nguyên slide.

S21 lập luận rằng kiểm tra của language/compiler thay đổi giá trị từng loại static check. Slide so C với Java/C#; ý là độ trùng với compiler diagnostic, không bảo đảm chương trình strongly typed khỏi cần static analysis.

## 5. Dynamic analysis

Dynamic analysis chạy executable, thường có instrumentation, để quan sát memory, path đã chạy, timing và tương tác thread. Workflow là **instrument → execute → collect → analyze** (S23–S25).

| Kỹ thuật | Bằng chứng | Công cụ/nhóm ví dụ ở S26 |
| --- | --- | --- |
| Coverage | Statement/branch thực sự chạy | gcov, JaCoCo |
| Memory checking | Invalid access, leak, use-after-free | Valgrind, AddressSanitizer |
| Profiling | Chi phí runtime, resource hotspot | gprof, perf |
| Fuzzing | Failure dưới input sinh/biến đổi | AFL, libFuzzer |
| Concurrency checking | Race và deadlock | ThreadSanitizer |
| Runtime assertion | Vi phạm invariant đã xác định | Assertion/contract |

Static check xét code không cần kích hoạt path nhưng có thể false positive hoặc thiếu runtime context. Dynamic check cung cấp bằng chứng execution thật nhưng chỉ bao phủ input, path, environment đã quan sát (S24). Instrumentation có overhead và có thể ảnh hưởng timing (S25).

> [!note] Supplementary — phối hợp bằng chứng
> Static warning về invalid access tiềm năng gợi review. Dynamic failure với một input tạo reproduction cụ thể. Test pass sau sửa xác nhận reproduction đó không còn fail nhưng không chứng minh mọi path liên quan đều an toàn.

## Các nhầm lẫn và phân biệt quan trọng

- Verification không đồng nghĩa static analysis; test cũng verify conformance.
- Validation không giới hạn ở acceptance test cuối cùng.
- Inspection meeting thiếu chuẩn bị đã bỏ một bước quan trọng.
- Warning không tự động là runtime failure đã chứng minh.
- Không thấy failure không phải bằng chứng bao phủ đủ path.

## Tóm tắt

V&V kết hợp review, static check tự động và bằng chứng executable. Chọn kỹ thuật theo câu hỏi nó trả lời được và ghi rõ phần chưa quan sát.

## Câu hỏi ôn tập

1. Sản phẩm pass verification nhưng fail validation được không?
2. Vì sao inspect requirements khi chưa có code?
3. Follow-up sau rework nhằm gì?
4. Vì sao dynamic-analysis run sạch vẫn có phạm vi giới hạn?

> [!question]- Trả lời ngắn
> 1. Có: specification được đáp ứng nhưng chưa phù hợp nhu cầu thật.
> 2. Tìm requirements defect trước khi lan vào design và implementation.
> 3. Xác nhận finding được xử lý đúng.
> 4. Chỉ quan sát input, path, environment đã chạy; instrumentation còn có thể đổi execution.

## Tài liệu tham khảo

- `LN08 - Software Verification and Validation.pdf`, S1–S28 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
