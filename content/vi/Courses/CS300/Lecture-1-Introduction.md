---
title: "Bài 1 — Nhập môn Software Engineering"
note_id: cs300-lecture-1
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "1"
order: 1
sources:
  - "LN01 - Introduction.pdf (slides 1–62)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "b41d2f6d1680"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN01 - Introduction.pdf` (S1–S62); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-2-Software-Processes|Bài tiếp]]

## Tổng quan

Bài giảng đi từ giới thiệu môn học (S1–S14) đến ý nghĩa, lịch sử, thách thức và trách nhiệm đạo đức của Software Engineering (S15–S62). Nền tảng được nêu là lập trình và cấu trúc dữ liệu (S4). Ghi chú này tập trung nội dung kỹ thuật; quy định hành chính nằm trong syllabus riêng tư.

**Mục tiêu học tập:** phân biệt software với code; giải thích bốn hoạt động process chung; liên hệ thuộc tính chất lượng với quyết định kỹ thuật; nhận diện trách nhiệm nghề nghiệp.

## 1. Vì sao phần mềm cần engineering

Software Engineering áp dụng lý thuyết, phương pháp và công cụ vào phát triển phần mềm chuyên nghiệp. Thành công là đáp ứng nhu cầu khách hàng với chất lượng, chi phí và thời gian phù hợp, thay vì chỉ tạo ra chương trình chạy được (S17–S20, S36).

Software gồm **chương trình và tài liệu liên quan**: requirements, mô hình thiết kế và hướng dẫn sử dụng. Generic product phục vụ thị trường; bespoke software được xây dựng theo đặc tả của một khách hàng cụ thể. Phát triển có thể là viết code mới, cấu hình sản phẩm sẵn có hoặc tái sử dụng phần mềm (S35).

Biểu đồ lịch sử ở S19 minh họa tỷ trọng chi phí software tăng trong tổng chi phí hệ thống. S20 và S41 nhấn mạnh evolution: hiểu code cũ, sửa lỗi và thích nghi với quy tắc hoặc môi trường mới có thể tốn hơn phát triển ban đầu. Tỷ lệ chi phí development/testing xấp xỉ ở S41 là minh họa trong bài giảng, không phải công thức ngân sách áp dụng mọi nơi.

S21–S22 trình bày biểu đồ CHAOS về kết quả dự án và yếu tố thất bại trong quá khứ. Ý chính: requirements thiếu/thay đổi, thiếu ý kiến người dùng, kỳ vọng thiếu thực tế và mục tiêu không rõ là rủi ro engineering, không chỉ là khó khăn viết code. Các biểu đồ thuộc nghiên cứu lịch sử được slide dẫn lại, không phải kết quả đo của môn học này.

> [!note] Supplementary — chạy đúng vẫn có thể sai nhu cầu
> Công cụ tìm kiếm thư viện có thể trả đúng kết quả nhưng khó dùng trên điện thoại, lộ tài liệu hạn chế hoặc quá tốn chi phí bảo trì. Tính toán cục bộ đúng chưa giải quyết usability, privacy hay lifecycle cost.

## 2. Các cột mốc và feedback loop

Chuỗi slide mô tả quá trình phát triển có cấu trúc hơn và nhận feedback nhanh hơn (S23–S31):

| Giai đoạn trong slide | Ý tưởng chính | Mục đích engineering |
| --- | --- | --- |
| Nền móng | Structured programming, tên gọi Software Engineering, waterfall | Kiểm soát độ phức tạp và tổ chức công việc |
| Cấu trúc và rủi ro | Structured analysis/design, prototyping, Spiral | Khám phá requirements và xử lý bất định |
| Đối tượng và quy trình | Object-oriented development, RUP | Encapsulation; phát triển lặp, lấy architecture làm trung tâm |
| Agile | XP, Scrum, Lean | Giao phần mềm thường xuyên, cộng tác và cải tiến liên tục |
| Continuous delivery | DevOps, CI/CD, DevSecOps/SRE, cloud-native systems | Kết nối phát triển với vận hành và feedback |
| Kỷ nguyên AI | AI-assisted và agentic engineering | Hỗ trợ hoặc điều phối hoạt động trong lifecycle |

Mốc thời gian và khoảng thời lượng feedback là cách khái quát lịch sử của bài giảng. Không nên hiểu rằng mỗi cách tiếp cận mới thay thế hoàn toàn cách cũ.

## 3. Software Engineering, process và method

Computer Science nhấn mạnh lý thuyết và nền tảng; Software Engineering nhấn mạnh phát triển và bàn giao hệ thống hữu ích trong thực tế. Systems Engineering rộng hơn, gồm hardware, software và quy trình vận hành (S37–S38).

**Software process** là tập hợp hoạt động phát triển hoặc tiến hóa phần mềm (S39):

1. **Specification:** xác định dịch vụ và ràng buộc.
2. **Development:** tạo ra hệ thống.
3. **Validation:** kiểm tra hệ thống có đáp ứng nhu cầu khách hàng.
4. **Evolution:** điều chỉnh khi yêu cầu thay đổi.

**Process model** là cách biểu diễn đơn giản hóa process. Workflow view tập trung thứ tự, data-flow view tập trung dòng thông tin, role/action view tập trung trách nhiệm (S40). Method bổ sung mô hình, ký pháp, quy tắc, lời khuyên thiết kế và hướng dẫn quy trình (S50). Các thuật ngữ liên quan nhưng không đồng nghĩa.

> [!note] Supplementary — nối các artifact
> Với tính năng search, requirement mô tả hành vi mong muốn; design xác định component; implementation hiện thực chúng; test cung cấp bằng chứng; thay đổi sau này làm tính năng tiến hóa. Process phối hợp các artifact và người chịu trách nhiệm.

## 4. Xu hướng, chất lượng và thách thức

S42–S49 phân biệt **AI cho Software Engineering** với **Software Engineering cho hệ thống có AI**. Slide bàn về low-code/no-code, artifact sinh tự động và agentic workflow, rồi đặt trợ giúp vào planning, requirements, design, implementation, testing, deployment và maintenance. Danh sách công cụ và nhận định năng suất là ví dụ của bài giảng, không phải so sánh đã kiểm chứng hoặc bảo đảm ít lỗi hơn.

Phần mềm tốt phải cung cấp chức năng cần thiết và hỗ trợ các thuộc tính sau (S51):

- **Maintainability:** thích nghi với nhu cầu thay đổi.
- **Dependability:** hoạt động đáng tin cậy.
- **Efficiency:** dùng tài nguyên hợp lý.
- **Acceptability:** dễ hiểu, dễ dùng và tương thích môi trường người dùng.

Môi trường không đồng nhất, tốc độ bàn giao và niềm tin tương tác với nhau (S52). Tối ưu một chiều chưa chứng minh chất lượng tổng thể.

## 5. Trách nhiệm nghề nghiệp và đạo đức

Năng lực kỹ thuật chỉ là một phần trách nhiệm nghề nghiệp (S53–S56). Cần giữ confidentiality, trung thực về năng lực, bảo vệ intellectual property và tránh lạm dụng máy tính.

Các nguyên tắc ACM/IEEE ở S57–S60 gồm **Public, Client and employer, Product, Judgment, Management, Profession, Colleagues, Self**. Lợi ích công chúng giới hạn nghĩa vụ với khách hàng hoặc tổ chức. Phán đoán độc lập, tuyên bố chất lượng trung thực, hỗ trợ đồng nghiệp và học tập suốt đời quan trọng bên cạnh code.

S61 đặt vấn đề xử lý bất đồng với quản lý hoặc áp lực phát hành phần mềm safety-critical chưa được kiểm thử đầy đủ.

> [!note] Supplementary — suy luận về tình huống an toàn
> Xác định tác hại có thể xảy ra và bằng chứng còn thiếu; ghi lại lo ngại; trao đổi qua kênh có trách nhiệm; yêu cầu đánh giá còn thiếu; tránh khẳng định hệ thống an toàn khi chưa có cơ sở. Đây là khung học tập, không phải tư vấn pháp lý hay tường thuật về một tổ chức thật.

## Các nhầm lẫn và phân biệt quan trọng

- Software rộng hơn executable code.
- Process model mô tả process, không phải chính công việc thực tế.
- Sinh code nhanh hơn không chứng minh requirements đúng hoặc người dùng chấp nhận.
- Trách nhiệm đạo đức vượt ra ngoài tuân thủ quy định pháp luật tối thiểu.

## Tóm tắt

Software Engineering kết nối con người, process và artifact kỹ thuật trong toàn lifecycle. Mục tiêu là phần mềm hữu ích, đáng tin và bảo trì được dưới ràng buộc thực tế. Cả phương pháp lịch sử lẫn công cụ AI mới cần được đánh giá theo mục tiêu đó.

## Câu hỏi ôn tập

1. Bespoke product khác generic product thế nào?
2. Vì sao maintenance thuộc Software Engineering?
3. Phân biệt process, process model và method?
4. Vì sao yêu cầu của tổ chức có thể mâu thuẫn trách nhiệm nghề nghiệp?

> [!question]- Trả lời ngắn
> 1. Bespoke product theo đặc tả khách hàng cụ thể; generic product nhắm thị trường rộng hơn.
> 2. Nhu cầu và môi trường thay đổi; cần hiểu, sửa và điều chỉnh phần mềm đang có.
> 3. Process là công việc; model biểu diễn một số khía cạnh; method hướng dẫn mô hình hóa và phát triển có cấu trúc.
> 4. Nghĩa vụ với công chúng, chất lượng sản phẩm và phán đoán độc lập có thể xung đột áp lực phát hành.

## Tài liệu tham khảo

- `LN01 - Introduction.pdf`, S1–S62 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
