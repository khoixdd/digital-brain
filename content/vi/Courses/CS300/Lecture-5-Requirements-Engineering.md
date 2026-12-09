---
title: "Bài 5 — Quy trình Requirements Engineering"
note_id: cs300-lecture-5
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "5"
order: 5
sources:
  - "LN05 - Requirements Engineering.pdf (slides 1–49)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "034f561cc6ab"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN05 - Requirements Engineering.pdf` (S1–S49); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-4-Software-Requirements|Bài trước]] · [[vi/Courses/CS300/Lecture-6-Software-Architecture|Bài tiếp]]

## Tổng quan

Bài 4 mô tả requirements như artifact; bài này theo quy trình tạo và thay đổi chúng: feasibility, elicitation/analysis, specification, validation và management (S3–S6). Các hoạt động feedback lẫn nhau, không phải pipeline một chiều từ phỏng vấn sang tài liệu.

**Mục tiêu học tập:** phân tích feasibility và stakeholder viewpoint; chọn kỹ thuật discovery; phân biệt actor, use case và scenario; validate requirements và kiểm soát thay đổi.

## 1. Feasibility và RE process lặp

Process tạo feasibility report, system model, user/system requirements và requirements document. Spiral view làm rõ business need thành user requirement rồi system requirement qua elicitation, specification/modeling và validation (S4–S6).

Feasibility study hỏi hệ thống có đáng xây không: có hỗ trợ mục tiêu tổ chức, phù hợp công nghệ/kỹ năng, tích hợp hệ thống sẵn có, nằm trong nguồn lực và cạnh tranh với lựa chọn khác? Information assessment, collection và report writing trả lời về vấn đề hiện tại và hậu quả nếu không xây hệ thống (S8–S9).

> [!note] Supplementary — feasibility là quyết định, không chỉ danh sách feature
> Sản phẩm khả thi kỹ thuật vẫn có thể thiếu business case hữu ích hoặc cách integration thực tế. Ghi giả định và bằng chứng để giải thích quyết định “làm”, “đổi scope” hoặc “không làm”.

## 2. Stakeholder và viewpoint

Elicitation có khách hàng, người dùng, quản lý, engineer, maintainer, operator và domain expert (S11). Khó khăn gồm nhu cầu chưa rõ, từ vựng stakeholder, yêu cầu xung đột, ảnh hưởng chính trị và thay đổi trong lúc analysis (S12).

Sau discovery là classification/organization, prioritization/negotiation và documentation, có lặp giữa hoạt động (S13). Nguồn gồm hệ thống cũ, specification, procedure, report và observation (S14).

**Viewpoint** tổ chức requirements theo một góc nhìn; không góc nhìn đơn lẻ nào đủ (S16–S19):

| Loại | Ý nghĩa | Ví dụ ATM ở S17 |
| --- | --- | --- |
| Interactor | Dùng hoặc tương tác trực tiếp với hệ thống | Customer hoặc account database |
| Indirect | Ảnh hưởng requirements nhưng không trực tiếp dùng | Management/security staff |
| Domain | Quy tắc và ràng buộc domain ứng dụng | Chuẩn giao tiếp liên ngân hàng |

Cây LIBSYS tách vai trò indirect, users/library staff và quy tắc domain (S19). Viewpoint không nhất thiết là actor con người.

## 3. Discovery technique và user analysis

- **Interview:** closed, open hoặc mixed. Kết hợp câu hỏi chuẩn bị với follow-up; cởi mở, hiểu vai trò và gợi trao đổi cụ thể thay vì chỉ hỏi “bạn muốn gì?” (S20–S21).
- **Questionnaire:** tiếp cận số đông, dễ thu thập/phân tích nhưng sampling, trả lời lặp và chậm/không phản hồi có thể làm lệch dữ liệu (S22–S23).
- **Observation:** quan sát trực tiếp công việc hoặc xem log, di chuyển và timing. Think-aloud bộc lộ suy luận nhưng có thể đổi performance, tương tự probe question (S24).
- **User analysis:** mô tả kinh nghiệm domain/computer, ngôn ngữ, khả năng, tần suất dùng, mục tiêu, môi trường, vai trò, sở thích và quan hệ (S25–S26).
- **Persona:** đại diện bán hư cấu nhưng dựa trên dữ liệu/insight thật, tóm tắt goal, frustration, behavior; không thay thế việc thu bằng chứng (S27–S28).

> [!note] Supplementary — phỏng vấn từ task thực tế
> Hỏi “Lần gần nhất không tải được bài báo, bạn đang làm gì, chuyện gì xảy ra và bạn làm gì tiếp?” Hỏi tiếp ngoại lệ và hệ quả. Đây là gợi ý học tập làm rõ hướng dẫn interview, không phải phản hồi người dùng thật.

## 4. Use case, actor và scenario

Use-case model trình bày hành vi hệ thống nhìn từ ngoài cho user, analyst và tester, thường kết hợp diagram với textual specification (S29). **Actor** là vai trò, người, process hoặc hệ thống bên ngoài. Một người có thể giữ nhiều vai trò; nhiều người dùng chung một actor. Actor generalization biểu diễn vai trò cụ thể hơn, như Doctor là một loại Employee (S30).

**Use case** nhóm chuỗi hành động mang lại kết quả quan sát được và có giá trị. Nó mô tả **what** ở biên hệ thống, giấu implementation bên trong (S31–S32). **Main flow** là tương tác thành công thông thường; alternative gồm variant, odd case và exception (S33).

**Scenario** là một đường đi cụ thể trong use case, gồm trạng thái đầu, sự kiện bình thường, lỗi có thể xảy ra, hoạt động đồng thời và trạng thái cuối (S34–S35). Với Checkout order, thanh toán thành công và thất bại là hai scenario của cùng use case.

S36 giới thiệu association, generalization, `«include»` và `«extend»`. Diagram hướng include từ base sang hành vi tái sử dụng, extend từ hành vi bổ sung sang base. Bài 7 phát triển ký pháp và các phân biệt này.

> [!note] Supplementary — textual use case ngắn
> **Hệ thống minh họa:** reading list công khai, không phải lời giải project môn học.
> **Use case:** Save a reference. **Actor:** Reader. **Precondition:** reader đã mở reference.
> **Main flow:** yêu cầu Save → hệ thống kiểm tra đã lưu chưa → lưu entry mới → hiện xác nhận.
> **Alternative:** đã lưu → hiện entry cũ, không tạo trùng.
> **Postcondition:** reference xuất hiện đúng một lần trong list. Scenario bổ sung dữ liệu reference cụ thể cho một flow.

## 5. Validation: requirements có đúng nhu cầu không?

Lỗi requirements lan sang design, code và test nên sửa muộn đắt hơn (S39). Validation xét năm thuộc tính (S40):

1. **Validity:** dịch vụ hỗ trợ nhu cầu khách hàng thật.
2. **Consistency:** requirements không xung đột.
3. **Completeness:** có đủ chức năng cần thiết.
4. **Realism:** phù hợp công nghệ, nguồn lực và ngân sách.
5. **Verifiability:** có cách kiểm tra requirement được đáp ứng hay chưa.

Kỹ thuật gồm review, prototype chạy được và sinh test case để phát hiện requirement không test được. Analyst, designer, developer và tester nên tham gia review formal/informal lặp lại (S41–S42).

> [!note] Supplementary — dùng test design để review requirement
> Nếu reviewer không xác định được expected result của “hiện bài báo liên quan nhanh”, vấn đề đã có trước code. Hỏi relevance criterion, workload và timing threshold mà stakeholder muốn. Prototype có thể lộ vấn đề usability nhưng không chứng minh mọi requirement đúng.

## 6. Quản lý thay đổi tất yếu

Business need, hiểu biết, ưu tiên và môi trường kỹ thuật thay đổi. Requirements cũng có thể chưa đầy đủ/nhất quán từ đầu (S44–S45).

Change process chạy suốt dự án (S46): **request → phân tích impact/cost → approve/reject → hiện thực thay đổi được duyệt**. Implementation bao gồm requirement, tài liệu liên quan, design, code và test, không chỉ sửa một dòng SRS.

> [!note] Supplementary — lần theo hệ quả
> Nếu reading list đổi chính sách duplicate, xác định requirement ID, use-case alternative, quy tắc persistence và test phụ thuộc chính sách cũ. Lưu quyết định và cập nhật các artifact bị ảnh hưởng cùng nhau.

## Các nhầm lẫn và phân biệt quan trọng

- Elicitation là khám phá và thương lượng nhu cầu, không phải ghi chép nguyên lời.
- Persona dựa trên bằng chứng dù danh tính hư cấu.
- Actor là vai trò; viewpoint rộng hơn actor.
- Use-case diagram không tự đặc tả flow chi tiết.
- Validation không đồng nghĩa chấp nhận nguyên trạng mọi request của stakeholder.

## Tóm tắt

RE biến nhiều góc nhìn thành requirements có thể review, đã thương lượng, rồi duy trì khi hiểu biết đổi. Discovery, modeling, validation và change control hỗ trợ lẫn nhau.

## Câu hỏi ôn tập

1. Vì sao account database có thể là stakeholder viewpoint?
2. Observation có thể gây bias nào?
3. Scenario liên hệ use case ra sao?
4. Artifact nào có thể đổi sau requirement change được duyệt?

> [!question]- Trả lời ngắn
> 1. Nó tương tác trực tiếp với ATM và đặt yêu cầu interface/service.
> 2. Bị quan sát, think-aloud hay trả lời probe có thể làm đổi hành vi.
> 3. Scenario là chuỗi sự kiện cụ thể theo một flow của use case.
> 4. Requirements, model, tài liệu, design, implementation và test bị ảnh hưởng.

## Tài liệu tham khảo

- `LN05 - Requirements Engineering.pdf`, S1–S49 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
