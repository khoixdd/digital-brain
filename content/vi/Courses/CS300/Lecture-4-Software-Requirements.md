---
title: "Bài 4 — Software Requirements"
note_id: cs300-lecture-4
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "4"
order: 4
sources:
  - "LN04 - Software Requirements.pdf (slides 1–36)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "6701fe8d1369"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN04 - Software Requirements.pdf` (S1–S36); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-3-Project-Management|Bài trước]] · [[vi/Courses/CS300/Lecture-5-Requirements-Engineering|Bài tiếp]]

## Tổng quan

Requirements Engineering xác lập dịch vụ và ràng buộc hệ thống. Bài này phân loại requirements, giải thích đối tượng đọc và cách diễn đạt/tổ chức chúng (S2–S36). Bài 5 xét quy trình khám phá và duy trì requirements.

**Mục tiêu học tập:** tách mức user/system khỏi loại functional/non-functional; nhận diện ràng buộc domain; đổi goal mơ hồ thành requirement kiểm chứng được; giải thích mục đích requirements document.

## 1. Requirement là gì?

Requirement có thể là mô tả dịch vụ khái quát hoặc đặc tả chức năng chi tiết. Nó phục vụ bid/contract hoặc hướng dẫn phát triển, nên mức chi tiết phụ thuộc mục đích và người đọc (S5–S7).

- **User requirements:** phát biểu mức cao, stakeholder hiểu được, dùng ngôn ngữ tự nhiên, bảng và sơ đồ.
- **System requirements:** dịch vụ/ràng buộc chi tiết cho designer, developer và tester.

Ví dụ external file làm rõ một nhu cầu người dùng thành các phát biểu về file type, công cụ liên quan và icon (S9). Refinement thêm chi tiết nhưng không đổi khả năng mong muốn.

> [!note] Supplementary — hai trục phân loại độc lập
> “User hay system” nói về đối tượng đọc và độ chi tiết. “Functional hay non-functional” nói về loại nghĩa vụ. Yêu cầu usability khái quát vừa là user requirement vừa non-functional; quy tắc search chi tiết vừa là system requirement vừa functional.

## 2. Functional requirements và completeness

Functional requirements mô tả dịch vụ, phản ứng với input và hành vi trong từng tình huống (S10–S13). LIBSYS cho search toàn bộ database bài báo hoặc một tập con, đồng thời cung cấp viewer đọc tài liệu (S8, S12).

**Completeness** là có đủ chức năng cần thiết; **consistency** là không mâu thuẫn. S13 lưu ý đặc tả thực tế hoàn toàn đầy đủ và nhất quán rất khó đạt. Điều này thúc đẩy review và khám phá tiếp, không biện minh việc bỏ qua thiếu sót đã biết.

> [!note] Supplementary — làm lộ dịch vụ mơ hồ
> “Hệ thống hỗ trợ search” chưa nói rõ field được tìm, collection được chọn, hành vi khi không có kết quả và quyền truy cập. Nhận diện câu hỏi trước khi triển khai; không tự bịa câu trả lời thay stakeholder.

## 3. Non-functional requirements và verifiability

Non-functional requirements ràng buộc thuộc tính sản phẩm hoặc process phát triển: reliability, performance, storage, usability, ngôn ngữ hay phương pháp bắt buộc (S15). Chúng có thể quyết định thành công nhiều hơn một feature riêng lẻ.

Cây ở S16 nhóm theo:

| Nguồn gốc | Ví dụ trong bài giảng |
| --- | --- |
| Product | Usability, efficiency/performance/space, reliability, portability |
| Organizational | Delivery, implementation và standards |
| External | Interoperability, ethical/legislative requirements, privacy và safety |

**Goal** nêu ý định; **verifiable requirement** đưa thước đo khách quan (S17). S18 đổi “dễ dùng” thành tiêu chí đào tạo và lỗi: controller có kinh nghiệm dùng được mọi chức năng sau hai giờ đào tạo, rồi trung bình không quá hai lỗi mỗi ngày.

> [!note] Supplementary — đo sao cho lặp lại được
> Tiêu chí vẫn cần thống nhất nhóm người dùng, tập task, khoảng quan sát và định nghĩa lỗi. Đo được cần cả quy trình test lẫn con số. Đây là phân tích bổ sung S18, không phải requirement mới do giảng viên nêu.

## 4. Domain requirements

Domain requirements đến từ quy tắc ứng dụng, phép tính và ràng buộc nghiệp vụ, không chỉ sở thích cá nhân người dùng (S20–S22). Chúng có thể thêm chức năng hoặc giới hạn chức năng hiện có. Ví dụ LIBSYS nhắc Z39.50 cho interoperability và xử lý tài liệu chịu hạn chế copyright (S21); đây là ví dụ của bài giảng, không phải chỉ dẫn cho website này.

Hai khó khăn là **understandability** (engineer chưa quen thuật ngữ domain) và **implicitness** (chuyên gia coi quy tắc quá hiển nhiên nên không nói).

> [!note] Supplementary — hỏi quy tắc bị ẩn
> Khi chuyên gia thư viện nói “gia hạn khoản mượn như bình thường”, hãy hỏi điều kiện được gia hạn và ngoại lệ. Từ quen thuộc có thể che quyết định chính sách mà code lẫn test đều cần.

## 5. Diễn đạt requirements

Ngôn ngữ tự nhiên giúp stakeholder giao tiếp nhưng dễ mơ hồ, trộn functional/non-functional và gộp nhiều nghĩa vụ trong một câu (S24–S25). S26 khuyên dùng format chuẩn, từ bắt buộc/mong muốn nhất quán như **shall/should**, nhấn phần quan trọng và dùng ngôn ngữ người đọc hiểu.

System requirements tăng độ chính xác kỹ thuật, có thể dùng structured natural language, graphical model hoặc formal notation (S28–S30). Đặc tả toán giảm mơ hồ nhưng khách hàng có thể khó hiểu; sơ đồ cần văn bản giải thích.

Requirements chủ yếu nêu **what**, design nêu **how**. Thực tế chúng tương tác: interface bên ngoài hoặc ràng buộc architecture có thể tác động requirements (S29). Không nên biến mọi lựa chọn công nghệ thành nhu cầu người dùng, cũng không giả vờ có thể trì hoãn mọi ràng buộc.

## 6. Requirements document

Requirements document là phát biểu chính thức về những gì developer phải cung cấp, gồm cả user và system requirements (S32). S33 dẫn ví dụ SRS tổ chức theo ISO/IEC/IEEE 29148; bộ slide không chứa toàn bộ standard.

S34 so sánh **Vision document + use-case specifications** trong RUP với **vision/objectives + user stories** trong Agile. Format có thể khác nhưng stakeholder vẫn cần nghĩa vụ được chia sẻ và review được. Không giải bài project ở S35 trong ghi chú này.

> [!note] Supplementary — traceability không cần chép lặp requirement
> Gán ID ổn định cho requirement rồi nối source, refinement và test vào ID đó. Khi phát biểu đổi, đánh giá design/test phụ thuộc. Điều này nối requirements document với change management ở Bài 5 và testing ở Bài 9.

## Các nhầm lẫn và phân biệt quan trọng

- Non-functional không có nghĩa tùy chọn.
- User requirement có thể chứa ràng buộc chất lượng.
- Domain requirement có thể là chức năng hoặc ràng buộc.
- “Nhanh”, “dễ dùng” mới là goal cho đến khi thống nhất nghĩa có thể test.
- Template tài liệu cụ thể không làm nội dung tự động đúng.

## Tóm tắt

Requirements truyền đạt nhu cầu ở các mức chi tiết khác nhau. Đặc tả tốt phân biệt hành vi dịch vụ, ràng buộc quality/process và quy tắc domain, đồng thời làm nghĩa vụ rõ, nhất quán và kiểm chứng được.

## Câu hỏi ôn tập

1. Phân loại “người dùng search một collection được chọn” theo cả hai trục.
2. Vì sao có domain expert chưa bảo đảm requirements đầy đủ?
3. Điều gì đổi usability goal thành verifiable requirement?
4. Vì sao requirements và design ảnh hưởng nhau?

> [!question]- Trả lời ngắn
> 1. Với cách diễn đạt đó, đây là functional user requirement.
> 2. Chuyên gia có thể bỏ kiến thức ngầm hoặc dùng thuật ngữ domain chưa quen với engineer.
> 3. Điều kiện thống nhất, hành vi đo được và quy trình đánh giá lặp lại được.
> 4. Architecture và interface sẵn có có thể đặt ràng buộc thực sự lên dịch vụ khả thi.

## Tài liệu tham khảo

- `LN04 - Software Requirements.pdf`, S1–S36 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
