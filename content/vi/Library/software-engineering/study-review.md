---
title: Ôn tập
note_id: software-engineering-study-review
lang: vi
type: article
sources:
  - Introduction (local teaching source)
  - Software Processes (local teaching source)
  - Project Management (local teaching source)
  - Software Requirements (local teaching source)
  - Requirements Engineering (local teaching source)
  - Software Architecture (local teaching source)
  - UML and C4 Introduction (local teaching source)
  - Software Verification and Validation (local teaching source)
  - Software Testing (local teaching source)
  - Agile Methods (local teaching source)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - exam-prep
publish: true
translation_status: current
source_revision: 2c636c11ca09
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Tài liệu học tập, không phải đề thi
> Đây là phần ôn tập bổ sung cho mười bộ slide hiện có. Không có câu hỏi đề thi thật, ngày thi, hình thức, điểm, dự đoán hoặc lời giải assignment/lab. Các phần syllabus thiếu slide riêng (Gen AI cho công nghệ phần mềm và User Interface Design) vẫn chưa được bổ sung; hướng dẫn chính thức xem syllabus riêng tư và tài liệu môn được cho phép. Mọi ghi chú chưa được duyệt.

## Cách sử dụng

Mỗi ghi chú bài giảng kết thúc bằng một khung **Trọng tâm thi**; hãy đọc chúng trước. Sau đó, với mỗi mục, tự giải thích không nhìn tài liệu, cho ví dụ rồi đối chiếu bài được dẫn. Câu trả lời luyện tập là hỗ trợ học tập bổ sung, không mô tả bài đánh giá thật.

[[vi/Library/software-engineering/index|Software Engineering Foundations]]

## LN01 — Nhập môn

[[vi/Library/software-engineering/introduction|Đọc bài giảng]]

- [ ] Định nghĩa software, generic/bespoke product và hoạt động lifecycle.
- [ ] Phân biệt Computer Science, Software Engineering và Systems Engineering.
- [ ] Giải thích thuộc tính chất lượng và tám nguyên tắc đạo đức.

> [!note] Supplementary — câu hỏi luyện tập
> Chương trình đạt functional specification nhưng lộ hồ sơ riêng tư. Đã thành công về engineering chưa?

> [!question]- Supplementary — gợi ý trả lời
> Chưa. Tuân chức năng không chứng minh dependability, acceptability hoặc xử lý thông tin có trách nhiệm (LN01 S51–S60).

## LN02 — Software processes

[[vi/Library/software-engineering/software-processes|Đọc bài giảng]]

- [ ] So sánh waterfall, incremental development, Spiral và RUP theo giả định.
- [ ] Tách phase/workflow RUP và maturity CMMI khỏi giai đoạn lifecycle.
- [ ] Giải thích RACI và vì sao Agile vẫn planning/documentation.

> [!note] Supplementary — câu hỏi luyện tập
> Nhóm chưa hiểu công nghệ integration. Đặc điểm nào của Spiral hữu ích?

> [!question]- Supplementary — gợi ý trả lời
> Khảo sát hướng rủi ro cho phép prototype trước khi cam kết implementation lớn (LN02 S33–S35).

## LN03 — Project management

[[vi/Library/software-engineering/project-management|Đọc bài giảng]]

- [ ] Tách effort, staff, duration, cost; đọc task dependency.
- [ ] Giải thích planning poker và đơn vị estimate nguồn dùng.
- [ ] Tính Risk Exposure với đơn vị rõ; chọn response và monitoring indicator.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao điểm risk matrix không tự động là kỳ vọng thiệt hại tiền?

> [!question]- Supplementary — gợi ý trả lời
> Categorical score giúp xếp hạng, chưa chắc là probability hay loss tiền đã hiệu chuẩn. Chuẩn hóa probability phần trăm khi tính expected loss (LN03 S38–S42).

## LN04 — Software requirements

[[vi/Library/software-engineering/software-requirements|Đọc bài giảng]]

- [ ] Phân loại user/system và functional/non-functional độc lập.
- [ ] Nhận ra giả định domain và requirement mơ hồ/gộp nhiều nghĩa.
- [ ] Giải thích goal, verifiable requirement và vai trò SRS.

> [!note] Supplementary — câu hỏi luyện tập
> User requirement có thể non-functional không?

> [!question]- Supplementary — gợi ý trả lời
> Có. Requirement cho người dùng có thể nêu usability/reliability constraint mà không thành system specification mức thấp (LN04 S7, S15–S18, S24).

## LN05 — Requirements engineering

[[vi/Library/software-engineering/requirements-engineering|Đọc bài giảng]]

- [ ] Lần theo feasibility, discovery, analysis, specification, validation và change management.
- [ ] Chọn interview, questionnaire, observation hoặc persona cùng giới hạn.
- [ ] Phân biệt actor/viewpoint/use case/scenario; áp dụng năm validation check.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao tạo use-case diagram chưa hoàn thành requirements?

> [!question]- Supplementary — gợi ý trả lời
> Vẫn cần textual flow, alternative, quality constraint, stakeholder validation và kiểm soát thay đổi (LN05 S29–S46).

## LN06 — Software architecture

[[vi/Library/software-engineering/software-architecture|Đọc bài giảng]]

- [ ] Mô tả component, connector, quality trade-off và decision rationale.
- [ ] So sánh repository, client–server, layered/MVC, pipeline, broadcast và interrupt-driven style.
- [ ] Giải thích trade-off điều phối và failure của agentic architecture.

> [!note] Supplementary — câu hỏi luyện tập
> Một ứng dụng có thể dùng client–server, layer và MVC cùng lúc không?

> [!question]- Supplementary — gợi ý trả lời
> Có. Chúng lần lượt mô tả distribution, tổ chức dependency bên trong và trách nhiệm presentation; cần nêu view đang bàn (LN06 S28–S36 và giải thích bổ sung).

## LN07 — UML và C4

[[vi/Library/software-engineering/uml-and-c4|Đọc bài giảng]]

- [ ] Đọc include/extend, dependency, generalization, realization và association.
- [ ] Đọc visibility, multiplicity, aggregation và composition.
- [ ] Chọn context/container/component/code view, ghi scope/protocol.

> [!note] Supplementary — câu hỏi luyện tập
> Giả định mọi C4 container là Docker container sai ở đâu?

> [!question]- Supplementary — gợi ý trả lời
> C4 dùng container cho application chạy riêng hoặc data store, không phụ thuộc công nghệ đóng gói cụ thể (LN07 S43).

## LN08 — Verification và validation

[[vi/Library/software-engineering/verification-and-validation|Đọc bài giảng]]

- [ ] Tách tuân specification khỏi đáp ứng nhu cầu thật.
- [ ] Giải thích bước, vai trò inspection và chuẩn bị bằng checklist.
- [ ] Chọn kỹ thuật static/dynamic và nêu giới hạn bằng chứng.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao một dynamic-analysis run pass chưa đủ để bỏ inspection?

> [!question]- Supplementary — gợi ý trả lời
> Nó chỉ bao phủ execution đã quan sát; inspection xét được requirements, design và code chưa chạy mà chưa cần sản phẩm executable (LN08 S5–S6, S23–S26).

## LN09 — Software testing

[[vi/Library/software-engineering/software-testing|Đọc bài giảng]]

- [ ] Tách test level/type; đặc tả precondition, oracle, data và expected/actual result.
- [ ] Áp dụng EP, BVA, decision table, state transition, pairwise và scenario testing.
- [ ] Tính CFG complexity, statement/branch coverage và bộ chứng minh MC/DC.
- [ ] Đánh giá mutation, flakiness, assertion do AI sinh, automation và bằng chứng release.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao branch coverage không chứng minh test mạnh?

> [!question]- Supplementary — gợi ý trả lời
> Outcome đã chạy có thể assertion yếu và thiếu boundary hoặc atomic condition outcome. Mutant và input suy từ specification có thể lộ khoảng trống (LN09 S55–S58, S71–S75).

## LN10 — Agile methods

[[vi/Library/software-engineering/agile-methods|Đọc bài giảng]]

- [ ] Phát biểu bốn cặp giá trị Tuyên ngôn Agile và nối tình huống với mười hai nguyên lý.
- [ ] Giải thích Planning Game của XP, Small Releases, unit vs functional test, đánh đổi Pair Programming, vòng CI và tuần 40 giờ.
- [ ] Phân biệt vai trò Scrum, Product Backlog và Sprint Backlog, Daily Scrum, Sprint Review và Sprint Retrospective.
- [ ] Giải thích bốn nguyên lý Kanban, giới hạn WIP, Cumulative Flow Diagram, cycle time và nơi Agile hiệu quả nhất hay gặp khó.

> [!note] Supplementary — câu hỏi luyện tập
> Vì sao Pair Programming nói giảm cycle time nhưng tăng effort, và vì sao giới hạn WIP trong Kanban rút ngắn cycle time trung bình?

> [!question]- Supplementary — gợi ý trả lời
> Pair Programming dùng giờ–người của hai lập trình viên (tăng effort) nhưng tích hợp review liên tục nên xong tính năng trong ít ngày theo đồng hồ hơn (giảm cycle time, LN10 S16). Giới hạn WIP ngăn làm dở dang nhiều việc cùng lúc, giảm chuyển ngữ cảnh và giúp việc đang chạy chạm Done sớm hơn (LN10 S40, S42).

## Bài tập luyện tập

Đây là các bài tập bổ sung theo kiểu ví dụ trong bài giảng, để làm bằng tay. Đáp án được thu gọn.

1. **Mức phơi nhiễm rủi ro** (LN03 S39–S42). Dùng giá trị của S39, xếp hạng: A (Occasional, Serious), B (Likely, Serious), C (Frequently, Insignificant). Sau đó: một rủi ro có xác suất 30% và tổn thất 4 người–tháng thì tổn thất kỳ vọng là bao nhiêu?
2. **Phân loại yêu cầu** (LN04 S10–S21). (a) "Người dùng có thể xuất báo cáo ra PDF." (b) "Báo cáo phải được tạo trong 3 giây." (c) "Hệ thống phải được phát triển bằng Scrum." (d) "Dữ liệu bệnh nhân phải được xử lý theo luật dữ liệu y tế." (e) "Liều thuốc phải theo giới hạn của dược điển quốc gia."
3. **Yêu cầu kiểm chứng được** (LN04 S17–S18). Viết lại "ứng dụng phải dễ học" thành một yêu cầu kiểm chứng được.
4. **Phân hoạch và giá trị biên** (LN09 S38–S40). Một mã giảm giá phải dài 6–12 ký tự. Nêu các phân hoạch và giá trị biên 2 giá trị và 3 giá trị.
5. **Bảng quyết định** (LN09 S43). "Sinh viên được đăng ký một môn nếu đã đạt môn tiên quyết và lớp chưa đầy. Sinh viên còn nợ học phí thì không được đăng ký trong mọi trường hợp." Lập bảng với các ô không quan tâm.
6. **CFG, V(G) và độ bao phủ** (LN09 S52–S58). Với hàm dưới đây, tính V(G); độ bao phủ câu lệnh và nhánh của các test `fee(30, False)` và `fee(70, True)`; và một test duy nhất cần thêm để đạt 100% cả hai.

   ```python
   def fee(age, student):
       if age < 6:
           return 0
       price = 100
       if student:
           price = 50
       if age >= 65:
           price = 40
       return price
   ```

7. **MC/DC** (LN09 S56). Nêu một bộ test MC/DC cho `if (x > 0 || y > 0)`.
8. **UML** (LN07 S33–S34). (a) Viết bội số cho "một Order có một hoặc nhiều OrderLine; mỗi OrderLine thuộc đúng một Order" và cho biết đó là aggregation hay composition. (b) "In biên lai" chỉ được thực hiện khi khách hàng yêu cầu trong lúc "Thanh toán". Include hay extend, mũi tên chỉ hướng nào?
9. **Mô hình quy trình** (LN02). Mô hình nào phù hợp: (a) một hệ thống an toàn trọng yếu với yêu cầu ổn định, đã biết đầy đủ; (b) một dự án có rủi ro chính là một công nghệ chưa được kiểm chứng; (c) một sản phẩm mà các chức năng giá trị nhất cần tới tay người dùng trước?
10. **Mức nghiêm trọng và độ ưu tiên** (LN09 S103). Phân loại: (a) trang đăng nhập sập với mọi người dùng; (b) sập ở chức năng xuất lưu trữ hằng năm chỉ một quản trị viên dùng; (c) logo công ty bị mất trên trang chủ.

> [!question]- Đáp án
> 1. A = 50 × 75 = 3.750; B = 75 × 75 = 5.625; C = 90 × 25 = 2.250 → B, A, C. Tổn thất kỳ vọng 0,30 × 4 = 1,2 người–tháng.
> 2. (a) chức năng; (b) phi chức năng, sản phẩm (hiệu năng); (c) phi chức năng, tổ chức (quy trình/cài đặt); (d) phi chức năng, bên ngoài (pháp lý, quyền riêng tư); (e) miền.
> 3. Ví dụ: "Sau một hướng dẫn 15 phút, 90% người dùng lần đầu phải hoàn thành ba tác vụ chính mà không cần trợ giúp, mỗi người tối đa một lỗi."
> 4. Phân hoạch: < 6, 6–12, > 12. 2 giá trị: 5, 6, 12, 13. 3 giá trị thêm 7 và 11.
> 5. Điều kiện C1 đạt môn tiên quyết, C2 lớp chưa đầy, C3 nợ học phí. R1: C3 = Y, C1 –, C2 – → từ chối. R2: C3 = N, C1 = N, C2 – → từ chối. R3: C3 = N, C1 = Y, C2 = N → từ chối. R4: C3 = N, C1 = Y, C2 = Y → đăng ký. Bốn quy tắc, bốn test.
> 6. Ba quyết định → V(G) = 4. Hàm có 8 câu lệnh; hai test chạy qua tất cả trừ `return 0`: 7/8 = 87,5%. Kết quả nhánh: quyết định đầu chỉ sai, hai quyết định sau đi cả hai hướng: 5/6 ≈ 83,3%. Thêm `fee(3, False)` cho 100% bao phủ câu lệnh và nhánh.
> 7. X = (x > 0), Y = (y > 0): (F, F) → F; (T, F) → T (X làm đổi kết quả); (F, T) → T (Y làm đổi kết quả). Ba test = n + 1.
> 8. (a) Order `1` ◆— `1..*` OrderLine: composition (một dòng không tồn tại nếu thiếu đơn hàng). (b) Extend; mũi tên từ "In biên lai" tới "Thanh toán".
> 9. (a) Thác nước (hướng kế hoạch, độ đảm bảo cao); (b) xoắn ốc (theo rủi ro, làm bản mẫu trước); (c) tăng dần (yêu cầu ưu tiên cao trước).
> 10. (a) nghiêm trọng cao, ưu tiên cao; (b) nghiêm trọng cao, ưu tiên thấp; (c) nghiêm trọng thấp, ưu tiên cao.

## Các cặp dễ nhầm lẫn

| Cặp | Khác nhau ở đâu | Bài |
| --- | --- | --- |
| kiểm chứng và thẩm định | làm sản phẩm đúng cách (theo đặc tả) và làm đúng sản phẩm (đáp ứng nhu cầu thật) | [[vi/Library/software-engineering/verification-and-validation\|LN08]] |
| hướng kế hoạch và agile | thứ tự định sẵn trong kế hoạch và tài liệu và quy trình nhẹ, thích ứng | [[vi/Library/software-engineering/software-processes\|LN02]] |
| lặp và tăng dần | làm lại và tinh chỉnh và giao chức năng theo từng phần | [[vi/Library/software-engineering/software-processes\|LN02]] |
| quy trình và mô hình quy trình | các hoạt động thật và một mô tả đơn giản hóa | [[vi/Library/software-engineering/introduction\|LN01]] |
| mốc và sản phẩm bàn giao | điểm kết thúc một giai đoạn và một kết quả được giao | [[vi/Library/software-engineering/project-management\|LN03]] |
| né tránh, giảm thiểu và dự phòng | giảm khả năng xảy ra, giảm thiệt hại, và lên kế hoạch cho khi nó xảy ra | [[vi/Library/software-engineering/project-management\|LN03]] |
| yêu cầu người dùng và hệ thống | mức cao cho người dùng và chi tiết cho nhóm phát triển | [[vi/Library/software-engineering/software-requirements\|LN04]] |
| chức năng và phi chức năng | hệ thống làm gì và làm tốt tới đâu / trong giới hạn nào | [[vi/Library/software-engineering/software-requirements\|LN04]] |
| mục tiêu và yêu cầu kiểm chứng được | ý định chung và phát biểu đo được, kiểm thử được | [[vi/Library/software-engineering/software-requirements\|LN04]] |
| use case và kịch bản | một tập chuỗi và một chuỗi cụ thể | [[vi/Library/software-engineering/requirements-engineering\|LN05]] |
| include và extend | luôn được dùng, mũi tên từ gốc và tùy chọn, mũi tên tới gốc | [[vi/Library/software-engineering/uml-and-c4\|LN07]] |
| phụ thuộc và liên kết | dùng tạm thời và mối nối lâu dài | [[vi/Library/software-engineering/uml-and-c4\|LN07]] |
| aggregation và composition | bộ phận dùng chung sống lâu hơn toàn thể và bộ phận sở hữu cùng vòng đời | [[vi/Library/software-engineering/uml-and-c4\|LN07]] |
| container C4 và container Docker | mọi ứng dụng hay kho dữ liệu chạy riêng và một công nghệ đóng gói | [[vi/Library/software-engineering/uml-and-c4\|LN07]] |
| thiết kế kiến trúc và kiến trúc | quá trình và kết quả của nó | [[vi/Library/software-engineering/software-architecture\|LN06]] |
| kiểu kiến trúc và mẫu thiết kế | cấu trúc cả hệ thống và lời giải thiết kế cục bộ | [[vi/Library/software-engineering/software-architecture\|LN06]] |
| thanh tra và kiểm thử | đọc mọi sản phẩm và chạy thứ gì đó chạy được | [[vi/Library/software-engineering/verification-and-validation\|LN08]] |
| phân tích tĩnh và động | mọi đường đi, có cảnh báo nhầm và hành vi thật, chỉ các đường đã chạy | [[vi/Library/software-engineering/verification-and-validation\|LN08]] |
| kiểm thử và gỡ lỗi | cho thấy lỗi tồn tại và định vị, sửa lỗi | [[vi/Library/software-engineering/verification-and-validation\|LN08]] |
| error, fault và failure | sai lầm của người, khiếm khuyết trong sản phẩm, hành vi sai khi chạy | [[vi/Library/software-engineering/software-testing\|LN09]] |
| stub và driver | thay thành phần được gọi và gọi thành phần đang kiểm thử | [[vi/Library/software-engineering/software-testing\|LN09]] |
| smoke, sanity và hồi quy | build kiểm thử được? bản sửa chạy đúng? không có gì khác hỏng? | [[vi/Library/software-engineering/software-testing\|LN09]] |
| hộp đen và hộp trắng | từ đặc tả và từ cấu trúc code | [[vi/Library/software-engineering/software-testing\|LN09]] |
| độ bao phủ và điểm đột biến | những gì đã chạy và những gì test sẽ phát hiện | [[vi/Library/software-engineering/software-testing\|LN09]] |
| TDD và BDD | lập trình viên viết test trước ở mức đơn vị và kịch bản hành vi Given–When–Then | [[vi/Library/software-engineering/software-testing\|LN09]] |
| mức nghiêm trọng và độ ưu tiên | tác động và độ cấp bách | [[vi/Library/software-engineering/software-testing\|LN09]] |
| Product Backlog và Sprint Backlog | yêu cầu sản phẩm ưu tiên và các mục/tác vụ phân cho Sprint hiện tại | [[vi/Library/software-engineering/agile-methods\|LN10]] |
| Sprint Review và Sprint Retrospective | demo sản phẩm trực tiếp với stakeholder và nhìn lại quy trình riêng trong nhóm | [[vi/Library/software-engineering/agile-methods\|LN10]] |
| Scrum và Kanban | các Sprint độ dài cố định cùng vai trò/nghi thức định sẵn và luồng liên tục có giới hạn WIP | [[vi/Library/software-engineering/agile-methods\|LN10]] |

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

- `Software Engineering Foundations syllabus (local source)`, §5, §8.
- `Introduction (local teaching source)`, S1–S62.
- `Software Processes (local teaching source)`, S1–S53.
- `Project Management (local teaching source)`, S1–S57.
- `Software Requirements (local teaching source)`, S1–S36.
- `Requirements Engineering (local teaching source)`, S1–S49.
- `Software Architecture (local teaching source)`, S1–S59.
- `UML and C4 Introduction (local teaching source)`, S1–S52.
- `Software Verification and Validation (local teaching source)`, S1–S28.
- `Software Testing (local teaching source)`, S1–S109.
- `Agile Methods (local teaching source)`, S1–S49.
