---
title: "Bài 7 — UML và C4"
note_id: cs300-lecture-7
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "7"
order: 7
sources:
  - "LN07 - UML and C4 Introduction.pdf (slides 1–52)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "f4e0ce0f36d9"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN07 - UML and C4 Introduction.pdf` (S1–S52); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-6-Software-Architecture|Bài trước]] · [[vi/Courses/CS300/Lecture-8-Verification-and-Validation|Bài tiếp]]

## Tổng quan

Bài giảng giới thiệu UML, sau đó use-case diagram, class diagram và góc nhìn architecture C4 (S1–S52). Nó làm requirements/architecture ở Bài 5–6 đủ chính xác để trao đổi và kiểm tra.

**Mục tiêu học tập:** phân biệt modeling language với process; đọc mũi tên use case, class relationship và multiplicity; chọn mức zoom C4 theo đối tượng đọc.

## 1. UML và lý do mô hình hóa

UML thống nhất các cách tiếp cận hướng đối tượng của Booch, Rumbaugh và Jacobson. Lịch sử ở S4 đi từ công việc tại Rational tới OMG tiếp nhận và các lần sửa sau. UML là **ngôn ngữ** trực quan đa dụng, không phải process phát triển; dùng được cùng waterfall, iterative hay Agile (S4–S6).

Model đơn giản hóa thực tế theo một góc nhìn. Model hỗ trợ hiểu chung, requirements chính xác, design rationale, traceability, artifact tái sử dụng và khảo sát alternative (S7–S8).

S9 nhóm khái niệm UML thành building block, rule và common mechanism. Building block gồm structural/behavioral/grouping/annotational thing, relationship và diagram. Rule chi phối name, scope, visibility, integrity và execution. Mechanism gồm specification, adornment, phân biệt abstraction/instance và extensibility.

S10–S11 tách structure diagram (class, object, component, deployment, package, composite structure, profile) khỏi behavior diagram (use case, activity, state machine và interaction diagram như sequence/communication/timing/interaction overview). Class diagram mô tả quan hệ tĩnh; sequence diagram mô tả message theo thời gian. Câu hỏi khác cần góc nhìn khác.

## 2. Use-case diagram và textual flow

System boundary tách hệ thống khỏi actor bên ngoài. Actor là vai trò do người, hệ thống, device hoặc process đóng. Use case là tập tương tác tạo kết quả quan sát được có giá trị, đặt tên bằng cụm động từ (S13–S17).

Diagram xác định hành vi và sự tham gia; specification đi kèm cung cấp precondition, main flow, alternative/exception và outcome. Scenario là một chuỗi cụ thể, tương tự instance của class (S18–S19).

| Relationship | Ý nghĩa | Hướng/ký pháp ở S20–S22 |
| --- | --- | --- |
| Association | Actor tham gia use case | Đường actor–use case |
| Generalization | Actor/use case chuyên biệt là một loại của phần tổng quát | Tam giác rỗng trỏ về phần tổng quát |
| `«include»` | Base kết hợp hành vi tái sử dụng | Mũi tên nét đứt từ base đến included use case |
| `«extend»` | Hành vi tùy chọn/có điều kiện mở rộng base tại extension point | Mũi tên nét đứt từ extending use case đến base |

Ví dụ nguồn: Checkout order include Payment; Verify shipping address extend Checkout order. Diagram tốt nhóm hành vi liên quan, giới hạn chi tiết theo mục đích và giảm đường giao nhau (S23).

> [!note] Supplementary — đọc kỹ hàng “stands alone”
> S21 bàn included/extending behavior có độc lập hay không. Khi suy luận về `extend`, cần kiểm tra **base** có ý nghĩa khi không có extension; vẫn phải nêu insertion point và điều kiện extension. Không suy ra mọi extending use case là mục tiêu người dùng chạy độc lập được. Với `include`, base kết hợp tường minh hành vi tái sử dụng cần thiết khi execution đến điểm include. Mũi tên biểu diễn dependency, không phải thứ tự thời gian.

## 3. Class, operation và interface

Class mô tả các object chung attribute, operation, relationship và ngữ nghĩa (S25–S27). Các ngăn ghi name, data và operation. Ký pháp attribute là `visibility name : Type [= default]`, operation là `visibility name(parameter : Type) : ReturnType`.

Visibility dùng **`+` public, `-` private, `#` protected, `~` package**. Abstract class/operation có thể dùng chữ nghiêng hoặc `«abstract»`. Interface đặt tên cho operation contract không kèm implementation; realization nối class hiện thực với interface. Interface box và lollipop là hai ký pháp thay thế (S28).

S29–S32 phân biệt:

- **Dependency:** một element dùng element khác; supplier đổi có thể ảnh hưởng client. Mũi tên nét đứt trỏ tới element được dùng.
- **Generalization:** class cụ thể là một loại class tổng quát; tam giác rỗng trỏ superclass.
- **Association:** các instance được liên kết; name và role label làm rõ nghĩa.

## 4. Multiplicity và whole–part relationship

Multiplicity ghi ở đầu association, ràng buộc số instance tại đầu đó được nối với **một instance ở đầu đối diện** (S33). Giá trị thường gặp: `1`, `0..1`, `0..*`, `1..*`, `m..n`.

Diagram Person–Company có `1..*` ở Person và `0..*` ở Company: một company có ít nhất một person; một person có thể làm cho không hoặc nhiều company. Đọc riêng từng đầu.

**Aggregation** có hình thoi rỗng ở whole, cho phép quan hệ whole–part yếu và chia sẻ. **Composition** có hình thoi đặc ở whole, với ownership/lifecycle dependency mạnh hơn. Nguồn mô hình University–Faculty bằng composition và Faculty–Lecturer bằng aggregation (S34). Đây là giả định của ví dụ, không phải sự thật phổ quát về đại học.

> [!note] Supplementary — class model nhỏ
>
> ```mermaid
> classDiagram
>   class ReadingList {
>     +add(reference)
>   }
>   class Entry {
>     +title: String
>   }
>   class Reference {
>     +url: String
>   }
>   ReadingList "1" *-- "0..*" Entry : owns
>   Entry "0..*" --> "1" Reference : describes
> ```
>
> Mỗi Entry thuộc một ReadingList và mô tả một Reference. List có thể rỗng; nhiều entry có thể mô tả cùng reference. Chỉ ownership của Entry là composition; xóa list entry không làm reference bị hủy theo.

## 5. Common mechanism và class model hữu ích

S35–S36 giải thích specification văn bản sau element đồ họa, adornment như visibility, abstraction so với instance và interface so với implementation. Extensibility dùng **stereotype** (`«interface»`), **tagged value** (`{tag=value}`) và **constraint** (`{rule}`).

Hospital model kết hợp Person specialization, Employee subclass, Patient–Visit multiplicity, Hospital aggregation và dependency vào Prescription (S37). Để model hữu ích, tìm abstraction quan trọng, giao trách nhiệm, suy ra attribute/operation rồi refine lặp. Nhóm class liên quan thành package và bỏ chi tiết không phục vụ câu hỏi hiện tại (S38–S39).

## 6. C4: zoom từ context đến code

C4 dùng abstraction phân cấp để diagram architecture dễ hiểu mà không cần toàn bộ UML notation (S40–S44):

| Level | Scope | Người đọc/câu hỏi |
| --- | --- | --- |
| System context | Một system, người và system bên ngoài | Mọi người: hệ thống nằm ở đâu? |
| Container | Application/data store bên trong system | Người kỹ thuật: cái gì chạy và giao tiếp? |
| Component | Trách nhiệm bên trong một container | Architect/developer: được phân rã thế nào? |
| Code | Class/interface/function trong component | Developer: phần đó được hiện thực ra sao? |

**C4 container** là application chạy riêng hoặc data store, không nhất thiết là Docker container. Component nằm trong container. C4 không buộc notation nhưng vẫn cần tên, loại và ý nghĩa rõ.

Context bệnh viện S45 có patient/doctor/clerk cùng insurance/pharmacy/email system. S46 zoom vào Flutter mobile app, React web app, Java/Spring API và PostgreSQL database. S47 zoom vào API component như Appointments, Billing, Prescriptions, Notifications. S48 dùng class trong Prescriptions ở mức code. Các công nghệ thuộc ví dụ nguồn, không phải stack bắt buộc.

S44 xem ba mức đầu hữu ích cho đa số hệ thống, code diagram chọn lọc/sinh từ công cụ. Chọn chi tiết theo người đọc thay vì điền diagram máy móc.

## 7. Chất lượng diagram và các view bổ trợ

Mỗi diagram cần title/scope; element cần name/type/technology/responsibility; relationship có hướng và label; ghi protocol giữa container; có legend và giải nghĩa thuật ngữ (S49).

C4 thêm **system landscape** (nhiều system), **dynamic** (cộng tác runtime) và **deployment** (ánh xạ container lên hạ tầng) view (S50). UML cung cấp class/behavior diagram chính xác; C4 giải thích bức tranh architecture lớn. Hai bên dùng cùng nhau được (S51–S52).

> [!note] Supplementary — kiểm tra mũi tên trước khi thêm box
> Nếu mũi tên chỉ ghi “uses”, hỏi ai khởi tạo, trao đổi gì, đây là call, data dependency hay deployment relationship. Diagram nhỏ có nghĩa rõ hữu ích hơn chi tiết không được giải thích.

## Các nhầm lẫn và phân biệt quan trọng

- UML là language, không phải lifecycle methodology.
- Scenario là đường đi cụ thể, không đồng nghĩa toàn use case.
- Mũi tên include/extend không phải workflow arrow.
- Multiplicity đọc ở đầu xa so với một object đầu gần.
- C4 component không tự động là service deploy riêng; C4 container không đồng nghĩa Docker.

## Tóm tắt

Use-case model giải thích hành vi có giá trị nhìn từ ngoài; class model mô tả cấu trúc tĩnh; C4 truyền đạt architecture qua mức zoom tăng dần. Notation, scope và giải thích văn bản phải khớp nhau.

## Câu hỏi ôn tập

1. Mũi tên include và extend hướng về đâu?
2. Company có `0..*` ở đầu của nó thì nói gì về một Person?
3. Diagram C4 nào mô tả phần bên trong một API application?
4. Vì sao phối hợp C4 với UML?

> [!question]- Trả lời ngắn
> 1. Base → included behavior; extending behavior → base.
> 2. Person đó có thể nối không hoặc nhiều company.
> 3. Component diagram; API application là container được mở rộng.
> 4. C4 truyền đạt context/architecture; UML thêm chi tiết structural/behavioral chính xác khi cần.

## Tài liệu tham khảo

- `LN07 - UML and C4 Introduction.pdf`, S1–S52 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- J. Rumbaugh, I. Jacobson, G. Booch, *The Unified Modeling Language Reference Manual*, 2nd ed., 2004 (credited on S10).
