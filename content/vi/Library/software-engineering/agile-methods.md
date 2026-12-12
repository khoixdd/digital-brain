---
title: Bài 10 — Các phương pháp Agile (Agile Methods)
note_id: software-engineering-agile-methods
lang: vi
type: article
order: 10
sources:
  - Agile Methods (local teaching source) (slides 1–49)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 3
created: 2026-12-11
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: 6532901a155f
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Agile Methods (local teaching source)` (49 slide, do giảng viên Nguyễn Văn Vũ biên soạn, có điều chỉnh một số tài liệu từ Boehm). **(S25)** nghĩa là "slide 25". Các sơ đồ trực quan ở S11, S18, S25, S26, S28–S31, S36–S37, S40–S41 và S48–S49 đã được kết xuất thành ảnh và kiểm tra.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm giải thích, bảng so sánh hoặc một mô phỏng Python ngắn chạy được không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Giới hạn đồ án.** Các bài tập trên lớp 1–3 (S47–S49) được tóm tắt yêu cầu, không đưa bài nộp hay sản phẩm của nhóm đồ án.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/software-testing|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/study-review|Ôn thi]]

## Vì sao bài này quan trọng

Trong [[vi/Library/software-engineering/software-processes|Bài 2]], ta đã thấy các mô hình hướng kế hoạch (plan-driven) giả định rằng yêu cầu có thể chốt sớm và viết thành tài liệu đầy đủ trước khi bắt đầu lập trình. Trong dự án thật, người dùng thường đổi ý sau khi nhìn thấy màn hình chạy thử, còn độ ưu tiên thị trường thay đổi ngay giữa học kỳ. Các **phương pháp Agile (agile methods)** đáp ứng điều đó bằng cách bàn giao phần mềm chạy được theo các chu kỳ ngắn và đón nhận thay đổi thay vì chống lại nó. Bài giảng này đi sâu vào triết lý chung phía sau các phương pháp đó — **Tuyên ngôn Agile (Agile Manifesto)** (bốn giá trị và mười hai nguyên lý) — rồi tìm hiểu kỹ ba khung làm việc Agile phổ biến: **Extreme Programming (XP)**, **Scrum**, và **Kanban**, trước khi xem xét khi nào Agile phát huy tốt nhất và khi nào gặp khó khăn.

**Lộ trình.**

1. Tuyên ngôn Agile: bốn giá trị và mười hai nguyên lý (§1).
2. Extreme Programming (XP): triết lý và mười hai thực hành (§2).
3. Scrum: vai trò, hiện vật, nghi thức, Sprint Review và Sprint Retrospective (§3).
4. Kanban: nguồn gốc, bảng, nguyên lý, giới hạn WIP và cumulative flow (§4).
5. Điều kiện áp dụng Agile, điểm mạnh/điểm yếu và bài tập trên lớp (§5).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/software-processes|Bài 2]] (hướng kế hoạch và Agile cùng phổ lập kế hoạch của Boehm) và [[vi/Library/software-engineering/software-testing|Bài 9]] (kiểm thử tự động và TDD).

## 1. Tuyên ngôn Agile (Agile Manifesto)

**Tuyên ngôn Agile (Agile Manifesto)** mở đầu bằng: "Chúng tôi đang khám phá những cách tốt hơn để phát triển phần mềm bằng việc tự làm và giúp người khác cùng làm" (S3). Nó nêu **bốn giá trị cốt lõi** theo từng cặp:

| Được coi trọng hơn (vế trái) | Hơn là | Ít ưu tiên hơn (vế phải) |
| --- | --- | --- |
| **Cá nhân và sự tương tác** (*individuals and interactions*) | hơn | quy trình và công cụ (*processes and tools*) |
| **Phần mềm chạy được** (*working software*) | hơn | tài liệu toàn diện (*comprehensive documentation*) |
| **Hợp tác với khách hàng** (*customer collaboration*) | hơn | đàm phán hợp đồng (*contract negotiation*) |
| **Phản ứng với thay đổi** (*responding to change*) | hơn | bám theo kế hoạch (*following a plan*) |

Câu kết quan trọng ở cuối slide (S3): *"Tức là, trong khi những mục bên phải vẫn có giá trị, chúng tôi coi trọng những mục bên trái hơn."* Agile **không** vứt bỏ quy trình, công cụ, tài liệu, hợp đồng hay kế hoạch; nó chỉ không để chúng lấn át phần mềm chạy được và con người khi hai bên xung đột.

### Mười hai nguyên lý

Phía sau bốn giá trị là **mười hai nguyên lý** (S4–S6):

| # | Tên ngắn gọn | Nội dung nguyên lý trên slide | Slide |
| --- | --- | --- | --- |
| 1 | **Làm hài lòng khách hàng** | Ưu tiên cao nhất là làm hài lòng khách hàng thông qua việc bàn giao sớm và liên tục phần mềm có giá trị | S4 |
| 2 | **Đón nhận thay đổi** | Đón nhận yêu cầu thay đổi, kể cả muộn trong quá trình phát triển; quy trình Agile tận dụng thay đổi làm lợi thế cạnh tranh cho khách hàng | S4 |
| 3 | **Bàn giao thường xuyên** | Bàn giao phần mềm chạy được thường xuyên, từ vài tuần tới vài tháng, ưu tiên chu kỳ ngắn hơn | S4 |
| 4 | **Làm việc cùng nhau hằng ngày** | Người làm nghiệp vụ (business people) và lập trình viên phải làm việc cùng nhau hằng ngày suốt dự án | S4 |
| 5 | **Cá nhân có động lực** | Xây dựng dự án quanh những cá nhân có động lực; trao môi trường, hỗ trợ họ cần và tin tưởng họ hoàn thành công việc | S5 |
| 6 | **Trao đổi trực tiếp** | Phương pháp hiệu quả và năng suất nhất để truyền đạt thông tin tới và trong nhóm phát triển là trò chuyện mặt đối mặt | S5 |
| 7 | **Phần mềm chạy được** | Phần mềm chạy được là thước đo tiến độ chính | S5 |
| 8 | **Phát triển bền vững** | Quy trình Agile thúc đẩy phát triển bền vững; nhà tài trợ, lập trình viên và người dùng có thể duy trì nhịp độ ổn định vô thời hạn | S5 |
| 9 | **Chất lượng kỹ thuật xuất sắc** | Sự chú tâm liên tục vào chất lượng kỹ thuật và thiết kế tốt giúp nâng cao tính linh hoạt (agility) | S6 |
| 10 | **Đơn giản** | Sự đơn giản — nghệ thuật tối đa hóa lượng việc không phải làm — là thiết yếu | S6 |
| 11 | **Nhóm tự tổ chức** | Những kiến trúc, yêu cầu và thiết kế tốt nhất nảy sinh từ các nhóm tự tổ chức (self-organizing teams) | S6 |
| 12 | **Chiêm nghiệm và điều chỉnh** | Ở những khoảng đều đặn, nhóm nhìn lại để trở nên hiệu quả hơn, rồi tinh chỉnh và điều chỉnh hành vi tương ứng | S6 |

> [!note] Bổ sung (Supplementary) — đọc các giá trị và nguyên lý gắn với nhau
> Hãy để ý cách các nguyên lý nâng đỡ lẫn nhau: bàn giao thường xuyên (3) chỉ tạo ra phần mềm **chạy được** (7) nếu nhóm giữ chất lượng kỹ thuật cao (9), giữ thiết kế đơn giản (10) và tránh kiệt sức bằng nhịp làm việc bền vững (8). Gọi một bản phát hành vội vã chưa kiểm thử là "Agile" là bỏ sót một nửa các nguyên lý.

> [!question]- Tự kiểm tra — Tuyên ngôn Agile
> - Nếu một hợp đồng khóa cứng mọi tính năng ở tháng thứ 1 và từ chối mọi điều chỉnh giữa dự án, giá trị nào của tuyên ngôn bị đảo ngược? *Phản ứng với thay đổi hơn bám theo kế hoạch, và hợp tác với khách hàng hơn đàm phán hợp đồng (S3).*
> - Trong các dự án Agile, tiến độ thật sự được đo chính yếu bằng gì — tỷ lệ đầu việc Gantt đã xong hay thứ khác? *Bằng phần mềm chạy được (nguyên lý 7, S5).*

## 2. Extreme Programming (XP)

**Extreme Programming (XP)** lấy các thực hành kỹ thuật tốt đã được biết và đẩy chúng "tới mức tối đa" (S8):

- *"Nếu review code là tốt, ta sẽ review code mọi lúc"* → thanh tra liên tục qua lập trình cặp (pair programming).
- *"Nếu kiểm thử là tốt, ta sẽ kiểm thử mọi lúc"* → unit test của lập trình viên và functional test của khách hàng.
- *"Nếu thiết kế là tốt, ta sẽ biến nó thành việc hằng ngày của mọi người"* → thiết kế đơn giản và tái cấu trúc (refactoring) liên tục.

### Mười hai thực hành của XP

XP tổ chức quy trình quanh **12 thực hành** dùng theo lối **khởi sinh (generatively)** — hiểu và vận dụng cùng nhau vì lý do chúng hiệu quả — chứ không phải **áp đặt máy móc (imperatively)** (S9):

1. **The Planning Game** (S10). Dùng các **story** ngắn để truyền đạt tri thức giữa khách hàng và lập trình viên, và chỉ lập kế hoạch xa tới mức tri thức hiện tại cho phép (iteration tới hoặc release tới). Đặt từng quyết định vào tay người hiểu rõ nhất:
   - **Khách hàng (Customer)** đưa ra **quyết định nghiệp vụ** (business decisions: tính năng nào quan trọng, độ ưu tiên, ngày phát hành).
   - **Lập trình viên (Developer)** đưa ra **quyết định phần mềm** (software decisions: ước lượng, kiến trúc kỹ thuật, một story tốn bao lâu).
2. **Small Releases** (S11). Phát hành các phần nhỏ nhanh chóng để nhận phản hồi sớm từ người dùng và giúp khách hàng dễ quản lý dự án hơn. Đo số **story hoàn thành mỗi iteration** tạo nên **tốc độ dự án (project velocity)** (minh họa ở S11 bằng các bản R1–R4). *Đánh đổi:* thay đổi thường xuyên **làm phức tạp việc giữ cảm giác quen thuộc của người dùng** (người dùng phải thích nghi liên tục với giao diện và luồng mới).
3. **Metaphor** (S12). Neo mọi thảo luận của nhóm vào một câu chuyện chung duy nhất về cách cả hệ thống vận hành, tạo cái nhìn tổng thể nối chương trình với quy trình công việc thật.
4. **Simple Design** (S13). Chỉ thiết kế đúng độ phức tạp cần cho các story của iteration hiện tại, không thừa. Thiết kế đơn giản dễ sửa, dễ bảo trì và dễ giải thích hơn, giảm chi phí thay đổi; phần phức tạp thừa được gỡ bỏ ngay khi phát hiện, kết hợp top-down hoặc bottom-up tùy nhu cầu. *Hạn chế:* trọng tâm thiết kế đơn giản của XP **không có khái niệm kiến trúc dòng sản phẩm (product line architecture)** (thiết kế nền tảng dùng chung từ đầu cho cả họ sản phẩm).
5. **Testing** (S14). Mỗi story đi kèm hai loại kiểm thử:
   - **Unit test**: do **lập trình viên** viết để kiểm chứng phần việc của chính mình; kiểm thử liên tục giúp tìm lỗi mới nhanh và dễ hơn.
   - **Functional test**: do **khách hàng** xây dựng để kiểm chứng rằng một story đã hoàn chỉnh; các test này định nghĩa yêu cầu chức năng.
6. **Refactoring** (S15). Quy trình cải thiện thiết kế theo cách lặp và **bảo toàn hành vi (behavior-preserving)** ("thiết kế rất quan trọng — hãy làm mọi lúc; quy trình phát triển phần mềm chính là quy trình thiết kế"). Nó cải thiện giao tiếp giữa các lập trình viên và tăng tính linh hoạt, dù *thiết kế lại sẽ đắt hơn nhiều với các hệ thống lớn*.
7. **Pair Programming** (S16). Toàn bộ code sản phẩm được viết bởi **hai lập trình viên tại cùng một máy**, biến review code thành hoạt động liên tục. Nó tăng truyền đạt tri thức ngầm trong nhóm và *giảm thời gian chu kỳ (cycle time), nhưng tăng tổng công sức (effort)* (hai người cùng ngồi trên một máy).
8. **Collective Ownership** (S17). Mọi người cùng sở hữu toàn bộ mã nguồn: ai cũng có thể sửa bất kỳ file nào ở bất kỳ đâu, không có sở hữu cá nhân theo module ("cũng không phải lập trình vô ngã" — tức mỗi người đều có trách nhiệm nắm toàn bộ phần code mà mình làm việc cùng).
9. **Continuous Integration** (S18). Giữ hệ thống luôn chạy được để luôn có thứ sẵn sàng phát hành. Phản hồi nhanh cho lập trình viên về sự cố và tránh thảm họa tích hợp kiểu **"big bang"** ở cuối dự án.

```mermaid
flowchart LR
    C["Code"] --> B["Build"] --> T["Test"] --> R["Release"] --> O["Operate"] --> C
```

*Chú thích: Vòng lặp tích hợp liên tục (CI loop) trên LN10 S18 (Code → Build → Test → Release → Operate → Code).*

10. **40-hour Week** (S19). *"Không có anh hùng (No heroes)."* Tri thức chỉ có thể được truyền đạt và tiếp thu với tốc độ hữu hạn, nên nhóm làm việc để duy trì tốc độ bền vững thay vì chạy kiệt sức trong một sprint — *"Không bao giờ làm thêm giờ hai tuần liên tiếp."*
11. **On-site Customer** (S20). Có một người dùng thật ngồi cùng nhóm toàn thời gian để giải đáp thắc mắc ngay khi nảy sinh, vì lập trình viên không biết hết quy tắc nghiệp vụ và tri thức nghiệp vụ là chìa khóa thành công của dự án.
12. **Coding Standards** (S21). Vì giao tiếp diễn ra thông qua chính mã nguồn, một chuẩn viết code chung giúp các lập trình viên hiểu code của nhau và giữ sự tập trung cho cả nhóm.

> [!note] Bổ sung (Supplementary) — vì sao "giảm cycle time, tăng effort" ở Pair Programming không mâu thuẫn
> Nhớ lại từ [[vi/Library/software-engineering/project-management|Bài 3]] rằng **thời gian thực hiện / cycle time** (thời gian theo đồng hồ tới khi xong việc) khác với **công sức (effort)** (số giờ–người bỏ ra). Hai kỹ sư lập trình cặp 4 giờ đồng hồ cho một tính năng khó tốn 8 giờ–người công sức, nhưng có thể hoàn thiện và review xong ngay trong một buổi chiều thay vì chờ nhiều ngày qua vòng review bất đồng bộ và sửa lỗi qua lại.

> [!question]- Tự kiểm tra — Extreme Programming
> - Trong Planning Game, ai quyết định một story mất bao lâu để làm, và ai quyết định story nào đưa vào release kế tiếp? *Lập trình viên quyết định về phần mềm (ước lượng); khách hàng quyết định về nghiệp vụ (phạm vi và ưu tiên phát hành) (S10).*
> - Ai viết unit test của XP và ai phát triển functional test của XP? *Lập trình viên viết unit test; khách hàng phát triển functional test (S14).*
> - Nêu ba lưu ý hoặc chi phí được ghi rõ trên các slide XP. *Small Releases làm giảm tính quen thuộc của người dùng (S11); Simple Design thiếu kiến trúc dòng sản phẩm (S13); Refactoring/thiết kế lại đắt đỏ với hệ thống lớn (S15); Pair Programming làm tăng tổng công sức (S16).*

## 3. Scrum

**Scrum** là một phương pháp Agile sử dụng tập hợp các thực hành và quy tắc đơn giản để phát triển sản phẩm theo từng phần tăng dần (S23). Scrum được phát triển bởi **Ken Schwaber và Jeff Sutherland**, lấy tên từ đội hình **Scrum trong môn bóng bầu dục (rugby)** khi cả đội cùng tiến lên (S23).

### Các khái niệm cốt lõi và hiện vật

Scrum xoay quanh sáu khái niệm quen thuộc (S24), được sắp xếp thành **Hiện vật (Artifacts)**, **Vai trò (Roles)** và **Nghi thức (Ceremonies)** (S26–S27):

| Nhóm | Thành phần | Mô tả trên slide | Slide |
| --- | --- | --- | --- |
| **Artifacts** | **Product Backlog** | Danh sách yêu cầu sản phẩm đã được sắp ưu tiên (PBIs); phản ánh đặc tính và sự tiến hóa của sản phẩm | S24, S27 |
| | **Sprint Backlog** | Các yêu cầu / tác vụ lấy từ Product Backlog được giao cho Sprint hiện tại | S24, S27 |
| | **Increment** | Phần mềm chạy được bàn giao ở cuối Sprint ("Potentially Releasable Increment") | S25, S27 |
| | **Burndown Chart** | Biểu đồ hiển thị tiến độ các mục backlog đã hoàn thành / còn lại | S24, S26 |
| | **Impediments Backlog** | Danh sách các vấn đề và trở ngại đang cản trở nhóm | S24, S26 |
| **Chu kỳ** | **Sprint** | Chu kỳ phát triển cố định để tạo sản phẩm (tối đa 1 tháng trên S25) | S24–S25 |

### Các vai trò

LN10 liệt kê **bốn vai trò** trong Scrum (S26, S28):

| Vai trò | Trách nhiệm (S28) |
| --- | --- |
| **Scrum Master** | Điều phối các thực hành Scrum và đảm bảo tuân thủ nguyên lý Scrum; hỗ trợ gỡ bỏ trở ngại (S25, S28) |
| **Product Owner** | Làm cầu nối với các bên liên quan (S25), xây dựng tầm nhìn và yêu cầu, quản lý Product Backlog và lập kế hoạch phát hành (S28) |
| **Team** | Ước lượng và triển khai các mục trong backlog để tạo Increment chạy được (S25, S28) |
| **Manager** | Đảm bảo nguồn lực sẵn sàng và quản lý việc xây dựng đội ngũ (S28) |

> [!note] Bổ sung (Supplementary) — vai trò Manager trong LN10 và trong Scrum Guide chính thức
> Các ấn bản hiện đại của *Scrum Guide* nêu ba trách nhiệm trong Scrum Team (Product Owner, Scrum Master, Developers). Trong môn học này, S26 và S28 theo mô hình tổ chức có bổ sung **Manager** (đảm bảo nguồn lực và xây dựng đội ngũ). Hãy nắm bảng bốn vai trò của S28 khi trả lời quiz và bài thi của môn.

### Luồng quy trình và các nghi thức Scrum

```mermaid
flowchart LR
    PO["Product Owner<br/>maintains Product Backlog"] --> SP["Sprint Planning<br/>goal + forecast PBIs + tasks"]
    SP --> SB["Sprint Backlog"]
    SB --> S["Sprint (max 1 month)<br/>Iterative-incremental build"]
    S <--> DS["Daily Scrum<br/>every day"]
    S --> INC["Potentially Releasable<br/>Increment"]
    INC --> SR["Sprint Review<br/>demo live software + feedback"]
    SR -->|revised Product Backlog| PO
    SR --> RET["Sprint Retrospective<br/>team-only process improvement"]
```

*Chú thích: Chu trình Scrum kết hợp sơ đồ "Scrum at a Glance" ở S25 và các nghi thức ở S29–S31 (Product Owner giữ Product Backlog → Sprint Planning → Sprint Backlog → Sprint tối đa 1 tháng cùng Daily Scrum mỗi ngày → Increment có thể phát hành → Sprint Review demo trực tiếp để cập nhật Product Backlog → Sprint Retrospective riêng trong nhóm).*

S26 và S29–S31 mô tả các **hoạt động / nghi thức (activities / ceremonies)** chính:

1. **Release Planning** (S26, S29): Sắp xếp độ ưu tiên và phân bổ các tính năng vào các đợt phát hành.
2. **Sprint Planning** (S25, S26, S29): Diễn ra đầu Sprint để đặt **Sprint Goal**, dự báo những mục Product Backlog (PBIs) nhóm hoàn thành được, và chia thành các tác vụ trong **Sprint Backlog**.
3. **Daily Scrum** (S24–S26, S29): Họp ngắn **mỗi ngày trong suốt Sprint** để rà soát trạng thái hằng ngày của nhóm.
4. **Sprint Review** (S29–S30): Thanh tra **kết quả sản phẩm** của Sprint và quyết định bước tiếp theo.
   - **Khi nào:** cuối Sprint, ngay trước Retrospective.
   - **Ai tham gia:** Scrum Team **+ các bên liên quan (stakeholders) được mời**.
   - **Khung thời gian (timebox):** $\le 4$ giờ cho Sprint 1 tháng (ngắn hơn nếu Sprint ngắn hơn).
   - **Cách diễn ra (S30):** (1) Product Owner nhắc lại Sprint Goal và các phần "Done" / chưa Done → (2) Nhóm demo Increment chạy được (**phần mềm chạy trực tiếp, không chiếu slide**) → (3) Stakeholders góp ý (câu hỏi, ý tưởng, thay đổi ưu tiên) → (4) Product Owner cập nhật Product Backlog (thêm, bớt, sắp xếp lại).
   - **Đầu ra:** **Product Backlog đã được cập nhật** (*một buổi làm việc tương tác, không phải buổi thuyết trình*).
5. **Sprint Retrospective** (S31): Lập kế hoạch nâng cao **chất lượng và hiệu quả làm việc của nhóm** (con người, quy trình, công cụ, Definition of Done).
   - **Khi nào:** sau Sprint Review; là hoạt động **khép lại Sprint**.
   - **Ai tham gia:** **chỉ Scrum Team**, do Scrum Master điều phối (không có stakeholder bên ngoài).
   - **Khung thời gian:** $\le 3$ giờ cho Sprint 1 tháng (ngắn hơn nếu Sprint ngắn hơn).
   - **Cách diễn ra (S31):** Dùng khung **Start / Stop / Continue** (*Start:* nên bắt đầu làm gì? *Stop:* điều gì không giúp ích? *Continue:* điều gì đang tốt — giữ nguyên). Mọi người ghi chú → gom nhóm & thảo luận → bình chọn → chọn **1–2 hành động kèm người phụ trách** (Bài tập 3 trên S49 yêu cầu các nhóm đồ án chọn 3–4 hành động).
   - **Đầu ra:** các hành động cải tiến cho Sprint tiếp theo (*tập trung vào quy trình, không đổ lỗi cá nhân*).

> [!question]- Tự kiểm tra — Scrum
> - Một stakeholder muốn dự Sprint Retrospective để góp ý phê bình từng lập trình viên. Họ có nên tham gia không? *Không. Stakeholder dự Sprint Review (S30); Sprint Retrospective chỉ dành cho Scrum Team và tập trung cải tiến quy trình, không đổ lỗi (S31).*
> - Đầu ra chính của Sprint Review và Sprint Retrospective khác nhau thế nào? *Sprint Review cho ra Product Backlog cập nhật (S30); Sprint Retrospective cho ra các hành động cải tiến cho Sprint sau (S31).*

## 4. Kanban

**Kanban** bắt nguồn tại **Toyota** trong sản xuất vật tư, do **Taiichi Ohno** khởi xướng nhằm tăng năng suất bằng cách tránh điểm nghẽn — các thẻ vật lý ("kanban") được dùng để báo hiệu chuyển đầu việc giữa các tổ (S33). Khoảng năm **2004**, **David J. Anderson** áp dụng Kanban vào phát triển phần mềm, đưa nó trở thành một phương pháp Agile dựa trên bảng trực quan và luồng công việc đều đặn (S34).

### Khái niệm cốt lõi: bảng, thẻ, luồng

- **Kanban board** (S35): bảng trực quan hóa các hạng mục công việc qua các cột quy trình (ví dụ `Backlog` → `To Do` → `Ongoing` → `Done`, S36).
- **Kanban card** (S36): mỗi thẻ đại diện cho **một hạng mục công việc**; các thẻ di chuyển từ **trái sang phải**.
- **Flow** (S37): các thẻ chảy liên tục từ giai đoạn này sang giai đoạn khác trong hệ thống, và **luồng (flow) phải đều đặn** thay vì dồn ứ thành nút cổ chai.

```mermaid
flowchart LR
    B["Backlog<br/>F, E"] --> TD["To Do (WIP 2)<br/>D"]
    TD --> OG["Ongoing (WIP 2)<br/>B, G"]
    OG --> DN["Done<br/>C"]
```

*Chú thích: Ảnh chụp bảng Kanban có giới hạn WIP ở các cột đang làm, điều chỉnh từ LN10 S37 (Backlog chứa F, E → To Do WIP 2 chứa D → Ongoing WIP 2 chứa B, G → Done chứa C).*

### Bốn nguyên lý của Kanban

Khác với Scrum — vốn thay đổi vai trò và nghi thức ngay từ ngày đầu — Kanban đưa thay đổi vào dần thông qua **bốn nguyên lý** (S38):

1. **Bắt đầu từ những gì bạn đang làm hiện tại** — không ép thay đổi quy trình hiện có ngay lập tức.
2. **Thống nhất theo đuổi thay đổi tăng dần, tiến hóa** — thực hiện từng cải tiến nhỏ theo thời gian.
3. **Tôn trọng vai trò, trách nhiệm và chức danh hiện tại** — không đòi hỏi tái cấu trúc tổ chức ngay lập tức.
4. **Khuyến khích hành động lãnh đạo ở mọi cấp độ** — từ lập trình viên tới quản lý cấp cao.

### Thực hành cốt lõi và lợi ích

Kanban dựa trên ba **thực hành cốt lõi** (S39–S41):

1. **Trực quan hóa luồng công việc (Visualize the flow of work)** (S39): dựng bảng Kanban bằng thẻ/giấy dán và phân màu để mọi người thấy rõ việc nào đang chạy hay bị kẹt.
2. **Giới hạn lượng việc đang làm (Limit Work in Progress — WIP)** (S40): đặt trần số mục tối đa trong một cột (ví dụ `In progress WIP 3`). Khi đang có ba thẻ (`1`, `2`, `3`), thẻ `4` **phải chờ tới khi có một chỗ trống được giải phóng**. Việc đang làm phải hoàn thành trước khi nhận việc mới, dù ngưỡng WIP cụ thể thay đổi tùy nhóm.
3. **Báo cáo và biểu đồ (Reports and charts)** (S41): theo dõi tiến độ trực quan qua các biểu đồ như **Cumulative Flow Diagram (CFD)**, vẽ chồng số lượng hạng mục theo thời gian (`Done`, `In Progress`, `To Do`) để điểm nghẽn lộ rõ qua các dải phình to.

**Lợi ích của Kanban** (S42):

- **Lập kế hoạch đơn giản và linh hoạt**: khi một hạng mục hoàn thành, thêm một hạng mục mới — **không có các iteration cố định như Scrum**.
- **Rút ngắn thời gian chu kỳ (cycle time)**: **cycle time** là thời gian một hạng mục công việc đi từ lúc bắt đầu tới lúc hoàn tất.
- **Ít điểm nghẽn**: giới hạn WIP giúp giảm làm nhiều việc cùng lúc (multi-tasking).

> [!note] Bổ sung (Supplementary) — vì sao giới hạn WIP làm giảm cycle time trung bình (code kiểm tra chạy được)
> Về trực giác, ôm cả bốn việc 3-ngày cùng một lúc (mỗi ngày xoay vòng một chút) không giúp cả bốn xong sớm hơn làm lần lượt một hoặc hai việc — nó chỉ khiến **từng việc đều phải nằm chờ dở dang lâu hơn** trước khi chạm cột `Done`. Đoạn mô phỏng Python ngắn dưới đây minh họa việc đặt trần WIP làm giảm **cycle time** trung bình cho cùng tổng 12 ngày công:
>
> ```python
> def simulate_board(tasks_effort, wip_limit=None):
>     # Each task enters Ongoing when a slot is free; one unit of team effort per day
>     # is split round-robin across all tasks currently in Ongoing.
>     waiting = list(range(len(tasks_effort)))
>     ongoing = []
>     remaining = list(tasks_effort)
>     started_at = {}
>     cycle_times = []
>     day = 0
>     while waiting or ongoing:
>         while waiting and (wip_limit is None or len(ongoing) < wip_limit):
>             idx = waiting.pop(0)
>             started_at[idx] = day
>             ongoing.append(idx)
>         day += 1
>         active = ongoing.pop(0)
>         remaining[active] -= 1
>         if remaining[active] == 0:
>             cycle_times.append(day - started_at[active])
>         else:
>             ongoing.append(active)
>     avg = sum(cycle_times) / len(cycle_times)
>     return cycle_times, avg
>
> for label, limit in [("No WIP limit", None), ("WIP = 2", 2), ("WIP = 1", 1)]:
>     times, avg = simulate_board([3, 3, 3, 3], limit)
>     print(f"{label:12s} | cycle times: {times} | avg: {avg:.2f} days")
> # No WIP limit | cycle times: [9, 10, 11, 12] | avg: 10.50 days
> # WIP = 2      | cycle times: [5, 6, 6, 6] | avg: 5.75 days
> # WIP = 1      | cycle times: [3, 3, 3, 3] | avg: 3.00 days
> ```

> [!question]- Tự kiểm tra — Kanban
> - Cột `In progress` có giới hạn `WIP 3` và đang chứa ba thẻ chưa xong. Một lập trình viên muốn kéo ngay thẻ thứ tư vào làm tiếp. Theo nguyên tắc giới hạn WIP nghiêm ngặt, điều gì phải xảy ra? *Thẻ thứ tư phải đợi cho tới khi một trong ba thẻ đang làm xong và giải phóng chỗ trống (S40).*
> - Cách lập kế hoạch của Kanban khác Scrum ở điểm nào? *Kanban dùng luồng liên tục không có các iteration cố định; khi xong một mục thì kéo thêm một mục mới (S42).*

## 5. Phạm vi phù hợp, điểm mạnh/điểm yếu và bài tập trên lớp

### So sánh XP, Scrum và Kanban

> [!note] Bổ sung (Supplementary) — bảng đối chiếu ba khung làm việc
> | Tiêu chí | Extreme Programming (XP) | Scrum | Kanban |
> | --- | --- | --- | --- |
> | Trọng tâm chính | Thực hành kỹ thuật (code, test, refactoring) | Nhịp bàn giao dự án theo vòng lặp | Luồng liên tục và loại bỏ điểm nghẽn |
> | Nhịp độ | Iteration ngắn và small releases (S10–S11) | Các **Sprint** độ dài cố định (tối đa 1 tháng, S25) | **Không chia iteration**; kéo việc mới khi trống chỗ (S42) |
> | Vai trò cốt lõi | Customer + Developers (S10, S20) | Scrum Master, Product Owner, Team, Manager (S28) | Tôn trọng vai trò và chức danh sẵn có (S38) |
> | Cơ chế đặc trưng | 12 thực hành khởi sinh, vòng CI, tuần 40 giờ | Product/Sprint Backlog, Burndown, Daily Scrum, Review, Retro | Bảng trực quan, **giới hạn WIP**, Cumulative Flow Diagram |

### Khi nào Agile hiệu quả nhất, và khi nào gặp khó khăn

Agile không phù hợp với mọi dự án; các slide chỉ rõ vùng tối ưu (S44) cùng điểm mạnh và điểm yếu (S45):

- **Điều kiện Agile phát huy tốt nhất** (S44):
  - **Nhóm nhỏ:** **2–20 người**.
  - **Iteration ngắn:** **1–2 tuần**.
  - **Nhóm làm việc chung một chỗ (collocated teams):** (**không khuyến nghị cho nhóm phân tán / distributed teams**).
  - **Hệ thống không trọng yếu về an toàn (non safety-critical systems)**.

| Khía cạnh | Nội dung trên slide | Slide |
| --- | --- | --- |
| **Điểm mạnh — Trao quyền cho nhóm** | Agile trao quyền cho nhóm trong các dự án ít phức tạp hơn | S45 |
| **Điểm mạnh — Môi trường biến động** | Agile phát huy mạnh trong môi trường thay đổi nhanh | S45 |
| **Điểm yếu — Dự án lớn** | Agile gặp khó trong các dự án lớn có độ phức tạp cao | S45 |
| **Điểm yếu — Hệ thống an toàn trọng yếu** | Agile thách thức với hệ thống safety-critical do độ phức tạp và yêu cầu đảm bảo | S45 |

### Bài tập trên lớp (S47–S49)

Cuối bài có ba bài tập theo nhóm (chỉ tóm tắt yêu cầu tại đây, không đưa bài nộp của nhóm đồ án):

- **Bài tập 1 — Waterfall và Scrum (S47):** Làm việc nhóm 4–5 sinh viên, thảo luận và so sánh khác biệt giữa Waterfall và Scrum, làm slide và thuyết trình trước lớp.
- **Bài tập 2 — Lập kế hoạch dự án theo Scrum (S48):** Rà soát lại toàn bộ kế hoạch đồ án theo `Sprint 1`, `Sprint 2`, ..., `Sprint N`, phân bổ toàn bộ tác vụ (tasks), lỗi (bugs) và vấn đề (issues) từ đầu tới cuối dự án.
- **Bài tập 3 — Sprint Review và Retrospective (S49):** Tổ chức một buổi **Sprint Review** (~15 phút: nhắc lại Sprint Goal, demo phần mềm chạy được *không dùng slide*, phân loại mục Completed / Partially completed / Issues remaining) nối tiếp bởi một buổi **Sprint Retrospective** (~15 phút: chỉ Scrum Team, Scrum Master điều phối, viết giấy Start/Stop/Continue, gom nhóm/thảo luận/bình chọn, chốt 3–4 hành động cải tiến).

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Tuyên ngôn Agile**: phát biểu chính xác **bốn cặp giá trị** cùng câu lưu ý ("trong khi bên phải vẫn có giá trị...") (S3); nối tình huống thực tế với **12 nguyên lý** (S4–S6).
> - **Extreme Programming (XP)**: triết lý cốt lõi ("đẩy thực hành tốt tới cực điểm", S8) và các thực hành chính — **Planning Game** (Customer = nghiệp vụ vs Developer = kỹ thuật, S10), **Small Releases và velocity** (S11), **Simple Design** (S13), **Unit test và Functional test** (S14), **Refactoring** (S15), **Pair Programming** (giảm cycle time nhưng tăng effort, S16), **Continuous Integration** (S18), **40-hour Week** (S19), **On-site Customer** (S20).
> - **Scrum**: **Product Backlog vs Sprint Backlog** (S24, S27), **4 vai trò** trong môn học (Scrum Master, Product Owner, Team, Manager, S28), **Daily Scrum**, **Sprint Review** (demo phần mềm sống + stakeholders + đầu ra Product Backlog mới, S30) và **Sprint Retrospective** (chỉ nội bộ nhóm + Start/Stop/Continue + hành động cải tiến không đổ lỗi, S31).
> - **Kanban**: nguồn gốc (Toyota / Ohno → Anderson 2004, S33–S34), **4 nguyên lý** (tôn trọng vai trò/quy trình hiện tại, thay đổi tiến hóa, S38), **3 thực hành cốt lõi** (trực quan hóa bảng, **giới hạn WIP**, biểu đồ như CFD, S39–S41), **cycle time** và luồng không chia iteration (S42).
> - **Mức độ phù hợp**: điều kiện Agile chạy tốt nhất (**2–20 người, 1–2 tuần, ngồi cùng chỗ, không phải safety-critical**, S44) và nơi Agile gặp khó (**dự án lớn phức tạp, hệ thống safety-critical, nhóm phân tán**, S44–S45).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Agile ≠ không lập kế hoạch và không viết tài liệu**: Tuyên ngôn chỉ coi trọng phần mềm chạy được và phản ứng với thay đổi *hơn*, chứ không coi quy trình, kế hoạch hay tài liệu bằng không (S3).
- **Waterfall và Agile là một phổ liên tục, không phải hai chiếc hộp tách rời**: như đã học ở [[vi/Library/software-engineering/software-processes|Bài 2]], lựa chọn chu kỳ 1–2 tuần, giới hạn WIP hay quy trình chặt chẽ phụ thuộc vào độ phức tạp và tính an toàn trọng yếu của dự án (S44–S45).
- **Unit test và Functional test trong XP**: lập trình viên viết unit test; khách hàng xây dựng functional test để xác định một story đã xong hay chưa (S14).
- **Product Backlog và Sprint Backlog**: Product Backlog chứa toàn bộ yêu cầu đã sắp ưu tiên cho cả sản phẩm; Sprint Backlog chỉ chứa các mục và tác vụ chọn cho Sprint hiện tại (S24, S27).
- **Sprint Review và Sprint Retrospective**: Review thanh tra **Increment sản phẩm** cùng stakeholder; Retrospective thanh tra **quy trình của nhóm** chỉ với Scrum Team (S30–S31).
- **Scrum và Kanban**: Scrum dùng Sprint có khung thời gian cố định với vai trò và nghi thức định sẵn; Kanban dùng luồng liên tục có giới hạn WIP và giữ nguyên vai trò/quy trình hiện có khi bắt đầu (S25, S38, S42).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Tuyên ngôn Agile | 4 cặp giá trị + 12 nguyên lý đề cao con người, phần mềm chạy được, hợp tác và thích ứng | S3–S6 |
| XP | Đẩy thực hành tốt tới cực điểm; 12 thực hành khởi sinh (Planning Game, CI, Pairing, Testing, Refactoring, 40h/tuần) | S8–S21 |
| Scrum | Các Sprint lặp có timebox; Backlog, Burndown, Impediments; 4 vai trò; Review + Retrospective | S23–S31 |
| Kanban | Toyota → Anderson (2004); trực quan hóa bảng, giới hạn WIP, đo luồng (CFD); luồng liên tục, giảm cycle time | S33–S42 |
| Độ phù hợp | Tốt nhất với 2–20 người cùng chỗ, chu kỳ 1–2 tuần, không safety-critical; khó ở dự án lớn/safety-critical | S44–S45 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **Agile Manifesto** (Tuyên ngôn Agile) | Bốn giá trị và mười hai nguyên lý dẫn đường phát triển phần mềm linh hoạt |
| **Extreme Programming (XP)** | Một phương pháp Agile nhấn mạnh các thực hành kỹ thuật đẩy tới mức liên tục |
| **Planning Game** | Cách lập kế hoạch của XP tách quyết định nghiệp vụ (khách hàng) và kỹ thuật (lập trình viên) |
| **project velocity** (tốc độ dự án) | Lượng công việc (ví dụ số story) hoàn thành mỗi iteration để theo dõi tiến độ |
| **pair programming** (lập trình cặp) | Hai lập trình viên cùng viết code sản phẩm trên một máy trạm |
| **continuous integration (CI)** (tích hợp liên tục) | Tích hợp, build và kiểm thử thường xuyên để hệ thống luôn chạy được |
| **Product Backlog** | Danh sách ưu tiên toàn bộ các yêu cầu mong muốn cho sản phẩm |
| **Sprint Backlog** | Tập con các mục Product Backlog và tác vụ cam kết cho Sprint hiện tại |
| **Sprint Review** | Buổi làm việc cuối Sprint để demo phần mềm chạy thật cho các bên liên quan |
| **Sprint Retrospective** | Buổi nhìn lại cuối Sprint chỉ gồm Scrum Team (ví dụ Start/Stop/Continue) để cải tiến quy trình |
| **Work in Progress (WIP) limit** (giới hạn WIP) | Số hạng mục tối đa được phép nằm trong một cột Kanban tại một thời điểm |
| **cycle time** (thời gian chu kỳ) | Thời gian một hạng mục công việc đi từ lúc bắt đầu tới khi hoàn thành |

## Câu hỏi ôn tập

Các câu 1–7 khớp với phần **Quick Quiz** trên slide (S46); câu 8–10 kiểm tra các phân biệt trọng tâm còn lại.

1. Điều gì được coi trọng hơn: "bám theo kế hoạch" hay "phản ứng với thay đổi"? (S46)
2. Trong Planning Game của XP, ai đưa ra quyết định nghiệp vụ, và ai đưa ra quyết định phần mềm? (S46)
3. Vai trò nào điều phối các thực hành Scrum và đảm bảo tuân thủ các nguyên lý của nó? (S46)
4. Product Backlog khác Sprint Backlog như thế nào? (S46)
5. "Giới hạn việc đang làm (limit WIP)" nghĩa là gì trong thực tế? (S46)
6. Kể hai loại dự án mà các phương pháp Agile gặp khó khăn. (S46)
7. Các đặc điểm chính của XP, Scrum và Kanban là gì? (S46)
8. Trong XP, vì sao Small Releases cảnh báo về "giữ cảm giác quen thuộc của người dùng", và vì sao 40-hour Week nói "không có anh hùng"?
9. Phân biệt **Sprint Review** và **Sprint Retrospective** theo người tham dự, đối tượng được thanh tra và đầu ra của mỗi buổi.
10. Nêu bốn điều kiện tối ưu được liệt kê ở S44 để áp dụng các phương pháp Agile.

> [!question]- Đáp án ngắn
> 1. **Phản ứng với thay đổi** được coi trọng hơn bám theo kế hoạch (dù kế hoạch vẫn có giá trị) (S3, S46).
> 2. **Khách hàng** quyết định nghiệp vụ (phạm vi, độ ưu tiên); **lập trình viên** quyết định phần mềm (ước lượng, thiết kế) (S10, S46).
> 3. **Scrum Master** điều phối thực hành Scrum và đảm bảo tuân thủ nguyên lý Scrum (S28, S46).
> 4. **Product Backlog** là danh sách ưu tiên của tất cả yêu cầu sản phẩm; **Sprint Backlog** chỉ chứa các yêu cầu/tác vụ được phân bổ cho Sprint hiện tại (S24, S27, S46).
> 5. Đặt trần số mục đang làm trong một cột Kanban (ví dụ `WIP 3`): lập trình viên phải hoàn thành việc hiện tại trước khi nhận việc mới, việc mới chờ tới khi có chỗ trống (S40, S46).
> 6. **Các dự án lớn có độ phức tạp cao** và **các hệ thống an toàn trọng yếu (safety-critical)** (ngoài ra **nhóm phân tán** cũng không được khuyến nghị ở S44) (S44–S46).
> 7. **XP:** 12 thực hành kỹ thuật đẩy tới cực điểm (lập trình cặp, CI, unit/functional test, refactoring, thiết kế đơn giản, tuần 40 giờ). **Scrum:** các Sprint có timebox, Product/Sprint Backlog, vai trò và nghi thức rõ ràng (Daily Scrum, Sprint Review, Retrospective). **Kanban:** luồng liên tục không chia iteration, bảng trực quan, giới hạn WIP rõ ràng, cải tiến tiến hóa tôn trọng vai trò sẵn có (S9, S24–S31, S38–S42, S46).
> 8. Phát hành quá thường xuyên buộc người dùng học lại hành vi thay đổi; làm việc đều 40 giờ/tuần tránh kiệt sức vì tốc độ truyền đạt tri thức có giới hạn (S11, S19).
> 9. **Sprint Review:** Scrum Team + stakeholders; thanh tra Increment chạy được trực tiếp; đầu ra là Product Backlog cập nhật (S30). **Sprint Retrospective:** chỉ Scrum Team (Scrum Master điều phối); thanh tra quy trình/công cụ/DoD qua Start/Stop/Continue; đầu ra là hành động cải tiến không đổ lỗi (S31).
> 10. Nhóm nhỏ (2–20 người), iteration ngắn (1–2 tuần), nhóm ngồi cùng một chỗ (không phân tán), và hệ thống không phải safety-critical (S44).

## Tài liệu tham khảo

- Slide bài giảng: `Agile Methods (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 3 (liệt kê trong đề cương §5).

[[vi/Library/software-engineering/software-testing|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/study-review|Ôn thi]]
