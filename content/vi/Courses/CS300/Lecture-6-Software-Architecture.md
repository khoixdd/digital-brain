---
title: "Bài 6 — Software Architecture"
note_id: cs300-lecture-6
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "6"
order: 6
sources:
  - "LN06 - Software Architecture.pdf (slides 1–59)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "eb91020a1b1f"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN06 - Software Architecture.pdf` (S1–S59); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-5-Requirements-Engineering|Bài trước]] · [[vi/Courses/CS300/Lecture-7-UML-and-C4|Bài tiếp]]

## Tổng quan

Architecture nối requirements với cấu trúc mức cao: component, thuộc tính nhìn thấy từ ngoài và relationship (S3–S10). Bài giảng đi từ architectural decision đến các style tái sử dụng rồi agentic architecture. Nền tảng chính là requirements và non-functional constraint.

**Mục tiêu học tập:** mô tả component/connector; giải thích decision qua trade-off; so sánh style trong slide; phân biệt điều phối single-agent, vertical, horizontal và hybrid.

## 1. Architecture và architectural design

Component thực hiện một phần tính toán; connector hỗ trợ tương tác. Cách sắp xếp và thuộc tính nhìn thấy tạo cấu trúc hệ thống. Architectural design phân rã hệ thống, chọn component chính/giao tiếp và ghi decision cùng rationale. Architecture description là output của process, không phải chính process (S3–S11).

Ví dụ web ở S12 nối client qua HTTP/HTTPS tới controller, view, model và database, với dịch vụ payment/shipping bên ngoài. Sơ đồ box-and-line chỉ giúp thảo luận/lập kế hoạch khi người đọc hiểu element và relationship có nghĩa gì.

Architecture hỗ trợ giao tiếp stakeholder, phân tích hệ thống và reuse (S14). Nó ảnh hưởng chất lượng (S15–S16):

| Mối quan tâm | Chiến lược trong bài | Trade-off cần xét |
| --- | --- | --- |
| Performance | Đặt gần công việc quan trọng, giảm giao tiếp | Component lớn có thể giảm maintainability |
| Security | Đặt asset quan trọng sau các layer | Thêm boundary ảnh hưởng tương tác |
| Safety | Cô lập hành vi safety-critical | Cô lập có thể cần thêm giao tiếp |
| Availability | Thêm redundancy và fault tolerance | Data sao chép làm security/management phức tạp |
| Maintainability | Component nhỏ, thay thế được | Thêm interface và giao tiếp |

Đây là heuristic thiết kế của bài giảng, không phải bằng chứng tự động rằng architecture đạt requirement.

## 2. Decision và rationale

S18–S22 mô tả decision qua **issue, decision, assumptions, rationale, alternatives và implications**. Câu hỏi gồm distribution, decomposition, control, style phù hợp, evaluation và documentation.

Decision không được ghi có thể là implicit, explicit nhưng chưa lưu, hoặc chủ ý không ghi (S20). Mất rationale làm lần sửa sau khó hơn dù diagram vẫn còn.

> [!note] Supplementary — decision record minh họa
> **Issue:** giữ reading-list application dễ bảo trì. **Decision:** tách presentation, application rule và persistence qua interface. **Assumption:** nhóm nhỏ, traffic vừa phải. **Alternative:** đặt mọi hành vi trong page handler. **Rationale:** tách lý do thay đổi. **Consequence:** cần thêm interface và test. Đây là ví dụ học tập, không phải thiết kế project môn học.
>
> S22 đề xuất lựa chọn object-oriented trong ví dụ maintainability. Rationale phụ thuộc ngữ cảnh: riêng programming paradigm không bảo đảm maintainability.

## 3. Style dữ liệu và phân tán

Architectural style đưa cách sắp xếp tái sử dụng cho một problem/context. Design pattern thường giải bài toán thiết kế nhỏ hơn thay vì cấu trúc toàn hệ thống (S24–S25).

**Repository** tập trung một data model dùng chung cho các subsystem độc lập (S26–S27). Nó thuận tiện chia sẻ dữ liệu lớn và tập trung backup/security, nhưng các bên phải thống nhất model. Schema evolution, distribution và chính sách cục bộ khác nhau trở nên khó.

**Client–server** có client yêu cầu dịch vụ từ server độc lập qua network. S29–S30 vẽ database, web, print server, rồi web/mobile client truy cập web server và database. Thêm/nâng cấp server thuận tiện trong mô hình minh họa, nhưng tổ chức data riêng có thể làm interchange và management khó hơn (S28–S31).

**Layered** architecture cho mỗi layer một tập service (S32–S34). Ví dụ ngân hàng chuyển request qua presentation, business logic, data access và database. Tách biệt hỗ trợ reuse và đổi cục bộ; đi qua layer cứng nhắc có thể tăng overhead.

**MVC** tách Model (state/business rule), View (presentation), Controller (input/routing). Ở S35–S36, client request đến controller, model truy cập/xử lý data rồi view render kết quả. MVC mô tả trách nhiệm, không nhất thiết quy định ba máy riêng.

> [!note] Supplementary — nhiều style có thể cùng tồn tại
> Web client/server mô tả distribution; layer mô tả dependency bên trong; MVC tách vai trò liên quan UI. Các góc nhìn này có thể mô tả nhiều mặt cùng ứng dụng mà không phải nhãn loại trừ nhau.

## 4. Style biến đổi dữ liệu và điều khiển

**Pipes and filters** ghép các phép biến đổi độc lập qua data stream. Pipeline dữ liệu cửa hàng ở S39 extract, clean, đổi tiền và aggregate trước khi load warehouse. Filter tái sử dụng/mở rộng được nhưng cần format tương thích, ít tự nhiên với tương tác hướng sự kiện (S37–S40).

**Main program with subroutines** tập trung control theo cây gọi top-down, hợp xử lý tuần tự (S41–S42).

**Broadcast** cho subsystem subscribe event; event/message handler điều phối thông báo mà không mã hóa chính sách của mọi subscriber. OrderPlaced ở S45 đến email, inventory, shipping và loyalty service. Publisher có thể không biết handler có xử lý hay xong lúc nào (S43–S45).

**Interrupt-driven** gán handler cho interrupt type để phản hồi nhanh. S48 minh họa door switch, timer, keypad qua priority controller tới handler. Phản hồi nhanh đi cùng control/concurrency phức tạp và khó validate (S46–S48).

> [!note] Supplementary — vẽ lại pipeline với ý nghĩa rõ
>
> ```mermaid
> flowchart LR
>   A["Source: records"] -->|batch| B["Filter: validate"]
>   B -->|valid records| C["Filter: aggregate"]
>   C -->|summary| D["Sink: report"]
> ```
>
> Mỗi mũi tên mang data theo format thống nhất. Diagram event bus thay vào đó nhấn thông báo và consumer phản ứng độc lập.

## 5. Agentic architecture style

S49–S56 giới thiệu architecture phối hợp agent hành động theo goal. Bài giảng so sánh tương tác tự chủ, nhiều bước, có state với task prompt-response riêng lẻ. Bảng đó là đối chiếu minh họa, không phải phân loại phổ quát mọi non-agentic software.

| Style | Điều phối | Điểm mạnh trong slide | Điểm yếu trong slide |
| --- | --- | --- | --- |
| Single agent | Một agent làm task | Đơn giản, nhanh, ít coordination cost | Bottleneck, phạm vi hạn chế |
| Vertical multi-agent | Leader giao việc cho agent chuyên môn | Control và delegation rõ | Leader bottleneck/single point of failure |
| Horizontal multi-agent | Peer cộng tác không leader | Song song, giải quyết linh hoạt | Khó phối hợp, chậm đồng thuận |
| Hybrid | Kết hợp phân cấp và peer | Xử lý việc vừa phức tạp vừa sáng tạo | Phức tạp, khó quản lý tài nguyên |

Ví dụ trong slide gồm workflow automation, document generation, brainstorming và complex reasoning. Đây là khả năng kiến trúc, không chứng minh multi-agent luôn tốt hơn.

> [!note] Supplementary — tự chủ không xóa nghĩa vụ engineering
> Làm rõ tool permission, state ownership, stopping condition, failure handling và evaluation. Hệ thống có thể giữ state mà không agentic, và agent không tự động học hoặc tự sửa đúng. Không nên đọc bảng khái quát như bảo đảm safety/reliability.

## Các nhầm lẫn và phân biệt quan trọng

- Architecture rộng hơn danh sách công nghệ.
- Style biểu diễn cấu trúc; decision record giải thích tại sao chọn.
- Layer, deployment tier và MVC role là các khái niệm khác nhau.
- Thông báo broadcast không chứng minh mọi consumer đã xử lý xong.
- Thêm agent tăng nhu cầu điều phối bên cạnh năng lực xử lý.

## Tóm tắt

Architectural design biến requirements thành cấu trúc/trade-off rõ ràng. Repository, client–server, layered/MVC, pipeline và event/control style giải vấn đề khác nhau, có thể phối hợp. Agentic system vẫn cần trách nhiệm và interface rõ.

## Câu hỏi ôn tập

1. Cần ghi gì bên cạnh quyết định thiết kế?
2. Vì sao repository schema evolution tốn kém?
3. Vì sao pipeline ít tự nhiên với tương tác sự kiện bất kỳ?
4. Trade-off chính của leader trong multi-agent là gì?

> [!question]- Trả lời ngắn
> 1. Issue, assumption, rationale, alternative và implication.
> 2. Nhiều bên cùng phụ thuộc data model dùng chung.
> 3. Pipeline kỳ vọng biến đổi theo thứ tự và format thống nhất, thay vì phản ứng được kích hoạt độc lập.
> 4. Delegation/control rõ đổi lấy bottleneck điều phối và single point of failure.

## Tài liệu tham khảo

- `LN06 - Software Architecture.pdf`, S1–S59 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
