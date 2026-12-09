---
title: "CS300 — Ôn tập"
note_id: cs300-exam-preparation
lang: vi
type: exam-prep
course: CS300
semester: 2026-2027-HK1
sources:
  - "LN01 - Introduction.pdf"
  - "LN02 - Software Processes.pdf"
  - "LN03 - Project Management.pdf"
  - "LN04 - Software Requirements.pdf"
  - "LN05 - Requirements Engineering.pdf"
  - "LN06 - Software Architecture.pdf"
  - "LN07 - UML and C4 Introduction.pdf"
  - "LN08 - Software Verification and Validation.pdf"
  - "LN09 - Software Testing.pdf"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, exam-prep]
publish: true
translation_status: current
source_revision: "f362be1f4b46"
---

> [!info] Tài liệu học tập, không phải đề thi
> Đây là phần ôn tập bổ sung cho chín bộ slide hiện có. Không có câu hỏi đề thi thật, ngày thi, hình thức, điểm, dự đoán hoặc lời giải assignment/lab. Chủ đề syllabus thiếu slide riêng vẫn chưa được bổ sung; hướng dẫn chính thức xem syllabus riêng tư và tài liệu môn được cho phép. Mọi ghi chú chưa được duyệt.

## Cách sử dụng

Với mỗi mục, tự giải thích không nhìn tài liệu, cho ví dụ rồi đối chiếu bài được dẫn. Câu trả lời luyện tập là hỗ trợ học tập bổ sung, không mô tả bài đánh giá thật.

[[vi/Courses/CS300/index|CS300]]

## LN01 — Nhập môn

[[vi/Courses/CS300/Lecture-1-Introduction|Đọc bài giảng]]

- [ ] Định nghĩa software, generic/bespoke product và hoạt động lifecycle.
- [ ] Phân biệt Computer Science, Software Engineering và Systems Engineering.
- [ ] Giải thích thuộc tính chất lượng và tám nguyên tắc đạo đức.

> [!note] Supplementary — câu hỏi luyện tập
> Chương trình đạt functional specification nhưng lộ hồ sơ riêng tư. Đã thành công về engineering chưa?

> [!question]- Supplementary — gợi ý trả lời
> Chưa. Tuân chức năng không chứng minh dependability, acceptability hoặc xử lý thông tin có trách nhiệm (LN01 S51–S60).

## LN02 — Software processes

[[vi/Courses/CS300/Lecture-2-Software-Processes|Đọc bài giảng]]

- [ ] So sánh waterfall, incremental development, Spiral và RUP theo giả định.
- [ ] Tách phase/workflow RUP và maturity CMMI khỏi giai đoạn lifecycle.
- [ ] Giải thích RACI và vì sao Agile vẫn planning/documentation.

> [!note] Supplementary — câu hỏi luyện tập
> Nhóm chưa hiểu công nghệ integration. Đặc điểm nào của Spiral hữu ích?

> [!question]- Supplementary — gợi ý trả lời
> Khảo sát hướng rủi ro cho phép prototype trước khi cam kết implementation lớn (LN02 S33–S35).

## LN03 — Project management

[[vi/Courses/CS300/Lecture-3-Project-Management|Đọc bài giảng]]

- [ ] Tách effort, staff, duration, cost; đọc task dependency.
- [ ] Giải thích planning poker và đơn vị estimate nguồn dùng.
- [ ] Tính Risk Exposure với đơn vị rõ; chọn response và monitoring indicator.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao điểm risk matrix không tự động là kỳ vọng thiệt hại tiền?

> [!question]- Supplementary — gợi ý trả lời
> Categorical score giúp xếp hạng, chưa chắc là probability hay loss tiền đã hiệu chuẩn. Chuẩn hóa probability phần trăm khi tính expected loss (LN03 S38–S42).

## LN04 — Software requirements

[[vi/Courses/CS300/Lecture-4-Software-Requirements|Đọc bài giảng]]

- [ ] Phân loại user/system và functional/non-functional độc lập.
- [ ] Nhận ra giả định domain và requirement mơ hồ/gộp nhiều nghĩa.
- [ ] Giải thích goal, verifiable requirement và vai trò SRS.

> [!note] Supplementary — câu hỏi luyện tập
> User requirement có thể non-functional không?

> [!question]- Supplementary — gợi ý trả lời
> Có. Requirement cho người dùng có thể nêu usability/reliability constraint mà không thành system specification mức thấp (LN04 S7, S15–S18, S24).

## LN05 — Requirements engineering

[[vi/Courses/CS300/Lecture-5-Requirements-Engineering|Đọc bài giảng]]

- [ ] Lần theo feasibility, discovery, analysis, specification, validation và change management.
- [ ] Chọn interview, questionnaire, observation hoặc persona cùng giới hạn.
- [ ] Phân biệt actor/viewpoint/use case/scenario; áp dụng năm validation check.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao tạo use-case diagram chưa hoàn thành requirements?

> [!question]- Supplementary — gợi ý trả lời
> Vẫn cần textual flow, alternative, quality constraint, stakeholder validation và kiểm soát thay đổi (LN05 S29–S46).

## LN06 — Software architecture

[[vi/Courses/CS300/Lecture-6-Software-Architecture|Đọc bài giảng]]

- [ ] Mô tả component, connector, quality trade-off và decision rationale.
- [ ] So sánh repository, client–server, layered/MVC, pipeline, broadcast và interrupt-driven style.
- [ ] Giải thích trade-off điều phối và failure của agentic architecture.

> [!note] Supplementary — câu hỏi luyện tập
> Một ứng dụng có thể dùng client–server, layer và MVC cùng lúc không?

> [!question]- Supplementary — gợi ý trả lời
> Có. Chúng lần lượt mô tả distribution, tổ chức dependency bên trong và trách nhiệm presentation; cần nêu view đang bàn (LN06 S28–S36 và giải thích bổ sung).

## LN07 — UML và C4

[[vi/Courses/CS300/Lecture-7-UML-and-C4|Đọc bài giảng]]

- [ ] Đọc include/extend, dependency, generalization, realization và association.
- [ ] Đọc visibility, multiplicity, aggregation và composition.
- [ ] Chọn context/container/component/code view, ghi scope/protocol.

> [!note] Supplementary — câu hỏi luyện tập
> Giả định mọi C4 container là Docker container sai ở đâu?

> [!question]- Supplementary — gợi ý trả lời
> C4 dùng container cho application chạy riêng hoặc data store, không phụ thuộc công nghệ đóng gói cụ thể (LN07 S43).

## LN08 — Verification và validation

[[vi/Courses/CS300/Lecture-8-Verification-and-Validation|Đọc bài giảng]]

- [ ] Tách tuân specification khỏi đáp ứng nhu cầu thật.
- [ ] Giải thích bước, vai trò inspection và chuẩn bị bằng checklist.
- [ ] Chọn kỹ thuật static/dynamic và nêu giới hạn bằng chứng.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao một dynamic-analysis run pass chưa đủ để bỏ inspection?

> [!question]- Supplementary — gợi ý trả lời
> Nó chỉ bao phủ execution đã quan sát; inspection xét được requirements, design và code chưa chạy mà chưa cần sản phẩm executable (LN08 S5–S6, S23–S26).

## LN09 — Software testing

[[vi/Courses/CS300/Lecture-9-Software-Testing|Đọc bài giảng]]

- [ ] Tách test level/type; đặc tả precondition, oracle, data và expected/actual result.
- [ ] Áp dụng EP, BVA, decision table, state transition, pairwise và scenario testing.
- [ ] Tính CFG complexity, statement/branch coverage và bộ chứng minh MC/DC.
- [ ] Đánh giá mutation, flakiness, assertion do AI sinh, automation và bằng chứng release.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao branch coverage không chứng minh test mạnh?

> [!question]- Supplementary — gợi ý trả lời
> Outcome đã chạy có thể assertion yếu và thiếu boundary hoặc atomic condition outcome. Mutant và input suy từ specification có thể lộ khoảng trống (LN09 S55–S58, S71–S75).

## Bảng công thức

$$
RE=pL,\qquad p\in[0,1].
$$

$$
V(G)=E-N+2 \quad\text{(one connected CFG)}.
$$

$$
C_s=\frac{\text{executed statements}}{\text{counted statements}},\qquad
C_b=\frac{\text{executed branch outcomes}}{\text{counted branch outcomes}}.
$$

$$
M=\frac{\text{killed mutants}}{\text{total mutants}-\text{equivalent mutants}}.
$$

Dùng đơn vị tương thích cho risk; nêu mẫu số coverage; chỉ loại equivalent mutant có lý do. Nguồn công thức: LN03 S38–S42 và LN09 S54–S55, S72.

> [!note] Supplementary — lưu ý chênh lệch số học
> LN09 S58 in branch coverage 50% cho input 90 và 60. Chạy hàm cho bốn trong sáu outcome, xấp xỉ 66.7%; ghi chú đã lưu chênh lệch và code kiểm tra. Không học thuộc phần trăm in sẵn khi chưa trace code.

## Tài liệu tham khảo

- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §5, §8.
- `LN01 - Introduction.pdf`, S1–S62.
- `LN02 - Software Processes.pdf`, S1–S53.
- `LN03 - Project Management.pdf`, S1–S57.
- `LN04 - Software Requirements.pdf`, S1–S36.
- `LN05 - Requirements Engineering.pdf`, S1–S49.
- `LN06 - Software Architecture.pdf`, S1–S59.
- `LN07 - UML and C4 Introduction.pdf`, S1–S52.
- `LN08 - Software Verification and Validation.pdf`, S1–S28.
- `LN09 - Software Testing.pdf`, S1–S109.
