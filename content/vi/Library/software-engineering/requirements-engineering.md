---
title: Bài 5 — Quy trình kỹ thuật yêu cầu (Requirements Engineering)
note_id: software-engineering-requirements-engineering
lang: vi
type: article
order: 5
sources:
  - Requirements Engineering (local teaching source) (slides 1–49)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 4
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: fed66969cc34
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Requirements Engineering (local teaching source)` (49 slide). **(S40)** nghĩa là "slide 40". Slide 2 và 36 được đọc dưới dạng ảnh. Các bài tập nhóm (S37, S49) được mô tả nhưng không giải.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/software-requirements|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-architecture|Bài tiếp]]

## Vì sao bài này quan trọng

[[vi/Library/software-engineering/software-requirements|Bài 4]] mô tả yêu cầu tốt trông **như thế nào**. Bài này mô tả **cách** có được chúng. Mẩu truyện tranh mở đầu (S2) cho thấy cái khó: kỹ sư hỏi yêu cầu, người dùng đáp rằng họ không nói được mình cần gì cho tới khi biết phần mềm làm được gì. Yêu cầu phải được **khám phá** bằng cách nói chuyện với nhiều người khác nhau, quan sát công việc của họ và xây dựng mô hình, rồi **kiểm tra** với khách hàng, rồi **quản lý** khi chúng thay đổi. Bạn sẽ học quy trình kỹ thuật yêu cầu, nghiên cứu khả thi, các kỹ thuật thu thập (phỏng vấn, bảng hỏi, quan sát, persona, góc nhìn), mô hình hóa bằng use case, các phép kiểm tra thẩm định, và quản lý thay đổi.

**Lộ trình.**

1. Quy trình kỹ thuật yêu cầu (§1).
2. Nghiên cứu khả thi (§2).
3. Thu thập và phân tích: các bên liên quan, góc nhìn, phỏng vấn, bảng hỏi, quan sát, phân tích người dùng, persona (§3).
4. Mô hình hóa yêu cầu bằng use case (§4).
5. Thẩm định yêu cầu (§5).
6. Quản lý yêu cầu và thay đổi (§6).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/software-requirements|Bài 4]] (yêu cầu người dùng và hệ thống, yêu cầu chức năng và phi chức năng, tài liệu yêu cầu).

## 1. Quy trình kỹ thuật yêu cầu

**Quy trình RE** là một tập hoạt động được thực hiện để xác định yêu cầu phần mềm (S4). Các hoạt động thường gặp: **thu thập (elicitation)** (lấy nhu cầu từ các bên liên quan), **phân tích (analysis)** (xem xét và tinh chỉnh), **thẩm định (validation)** (bảo đảm chúng đạt tiêu chí chất lượng) và **quản lý (management)** (duy trì và kiểm soát) (S4).

Một góc nhìn tuần tự (S5):

| Hoạt động | Đầu ra |
| --- | --- |
| 1. Nghiên cứu khả thi | báo cáo khả thi |
| 2. Thu thập và phân tích yêu cầu | các mô hình hệ thống |
| 3. Đặc tả yêu cầu | yêu cầu người dùng và hệ thống |
| 4. Thẩm định yêu cầu | tài liệu yêu cầu |

Mỗi hoạt động phản hồi ngược về các hoạt động trước khi hiểu biết tăng lên, và mọi đầu ra đổ vào tài liệu yêu cầu (S5).

Một **góc nhìn xoắn ốc** (S6): ba hoạt động (thu thập, đặc tả, thẩm định) được **lặp lại** theo các vòng đi dần ra ngoài, từ yêu cầu **nghiệp vụ** tới yêu cầu **người dùng** tới yêu cầu **hệ thống**, kết thúc bằng tài liệu yêu cầu hệ thống. Nghiên cứu khả thi và thu thập yêu cầu người dùng nằm gần tâm, làm bản mẫu và review nằm ở phần thẩm định.

## 2. Nghiên cứu khả thi

Một **nghiên cứu khả thi (feasibility study)** là một nghiên cứu ngắn, tập trung, quyết định hệ thống đề xuất có **đáng làm** không (S8). Nó kiểm tra xem hệ thống:

- có đóng góp vào mục tiêu của tổ chức không;
- có làm được bằng công nghệ hiện có không;
- có tích hợp được với các hệ thống đang dùng không;
- có làm được trong ngân sách và tiến độ không;
- có cạnh tranh được với các hệ thống tương tự không.

Nó gồm ba bước (S9): **đánh giá thông tin** (cần thông tin gì), **thu thập thông tin**, **viết báo cáo**. Các câu hỏi điển hình cho người trong tổ chức: Nếu không làm hệ thống thì sao? Quy trình hiện tại có vấn đề gì? Hệ thống mới sẽ giúp thế nào? Sẽ có vấn đề tích hợp gì? Có cần công nghệ hay kỹ năng mới không? Hệ thống phải hỗ trợ những chức năng nào? Báo cáo khả thi có thể nằm trong tài liệu tầm nhìn (S9).

> [!question]- Tự kiểm tra — quy trình và khả thi
> - Nêu bốn hoạt động của quy trình RE và đầu ra của chúng. *Nghiên cứu khả thi → báo cáo khả thi; thu thập và phân tích → mô hình hệ thống; đặc tả → yêu cầu người dùng và hệ thống; thẩm định → tài liệu yêu cầu (S5).*
> - Nêu ba câu hỏi mà nghiên cứu khả thi trả lời. *Có hỗ trợ mục tiêu tổ chức không? Có làm được bằng công nghệ hiện có, trong ngân sách và tiến độ không? Có tích hợp được với hệ thống sẵn có không? (S8)*

## 3. Thu thập và phân tích

### 3.1 Các bên liên quan và những khó khăn

Trong **thu thập và phân tích** (còn gọi là khám phá yêu cầu), nhân sự kỹ thuật làm việc với khách hàng để hiểu **miền ứng dụng**, các **dịch vụ** hệ thống phải cung cấp và **ràng buộc vận hành** (S11). Nhiều người tham gia, gọi là **các bên liên quan (stakeholder)**: người dùng cuối, khách hàng, quản lý, kỹ sư, người bảo trì, người vận hành, chuyên gia miền (S11). Với một máy ATM, các bên liên quan gồm khách hàng ngân hàng, quản lý ngân hàng, đại diện ngân hàng khác, nhân viên quầy, quản lý an ninh, quản trị cơ sở dữ liệu, phòng marketing, kỹ sư bảo trì và cơ quan quản lý ngân hàng (S15).

Vì sao phân tích khó (S12):

- các bên liên quan **không biết mình thật sự muốn gì**;
- họ diễn đạt yêu cầu **bằng ngôn ngữ của họ**;
- các bên khác nhau có yêu cầu **mâu thuẫn**;
- yếu tố **tổ chức và chính trị** ảnh hưởng tới yêu cầu;
- yêu cầu **thay đổi** trong lúc phân tích; bên liên quan mới xuất hiện và môi trường kinh doanh thay đổi.

Bốn hoạt động, lặp lại (S13):

1. **Khám phá yêu cầu**: tương tác với các bên liên quan để tìm ra yêu cầu.
2. **Phân loại và tổ chức**: gom các yêu cầu liên quan thành những cụm mạch lạc.
3. **Xếp ưu tiên và thương lượng**: xếp hạng yêu cầu và giải quyết mâu thuẫn.
4. **Lập tài liệu yêu cầu**: ghi chúng lại.

Việc khám phá thu thập thông tin về hệ thống đề xuất và hệ thống hiện có từ tài liệu của các hệ thống tương tự, quan sát, quy trình và báo cáo hiện có, và các tài liệu khác (S14).

### 3.2 Góc nhìn

**Góc nhìn (viewpoint)** tổ chức yêu cầu theo quan điểm của các bên liên quan khác nhau; không có cách phân tích yêu cầu nào là duy nhất đúng, nên phân tích đa góc nhìn rất quan trọng (S16). Ba loại (S17):

| Loại | Ai / cái gì | Ví dụ ATM |
| --- | --- | --- |
| **Tương tác (interactor)** | người hay hệ thống tương tác trực tiếp với hệ thống | khách hàng, cơ sở dữ liệu tài khoản |
| **Gián tiếp (indirect)** | bên liên quan không dùng hệ thống nhưng ảnh hưởng tới yêu cầu | ban quản lý, nhân viên an ninh |
| **Miền (domain)** | đặc điểm và ràng buộc của miền | tiêu chuẩn giao tiếp liên ngân hàng |

Góc nhìn được nhận diện từ: bên cung cấp và bên nhận dịch vụ; các hệ thống tương tác trực tiếp; quy định và tiêu chuẩn; nguồn của yêu cầu nghiệp vụ và phi chức năng; kỹ sư phát triển và bảo trì hệ thống; marketing và các góc nhìn kinh doanh khác (S18). Cây góc nhìn của LIBSYS (S19): **gián tiếp** (quản lý thư viện, tài chính, nhà cung cấp bài báo), **tương tác** (người dùng: sinh viên, nhân viên, người dùng bên ngoài; nhân viên thư viện: quản trị hệ thống, người biên mục), **miền** (tiêu chuẩn giao diện, hệ thống phân loại).

### 3.3 Phỏng vấn, bảng hỏi và quan sát

**Phỏng vấn (interview)** (S20–S21): nhóm RE hỏi các bên liên quan về hệ thống hiện có và hệ thống dự kiến. Các kiểu: **đóng / có cấu trúc** (câu hỏi chuẩn bị sẵn), **mở / không cấu trúc** (không có chương trình, khám phá tự do), **kết hợp**. Người phỏng vấn giỏi tránh hỏi "Anh/chị muốn gì?", kết hợp câu hỏi đóng và mở, gợi ý cho người được hỏi bằng các đề xuất, hiểu vai trò của các bên và cách họ tương tác với hệ thống, và giữ tư thế cởi mở, không định kiến, sẵn lòng lắng nghe (S21).

**Bảng hỏi (questionnaire)** (S22–S23) có thể phát trên giấy, qua email hoặc web (ví dụ Google Forms) cho số đông; câu hỏi có thể đóng (dễ phân tích, kể cả bằng máy) hoặc mở. Bảng hỏi trực tuyến: câu trả lời đến nhanh, vào thẳng cơ sở dữ liệu, ít tốn thời gian phân tích, sửa lỗi dễ; vấn đề là chọn mẫu khi không biết quy mô tổng thể, ngăn một người trả lời nhiều lần, và phản hồi chậm (S23).

**Quan sát (observation)** (S24): **trực tiếp** (tại hiện trường hoặc trong môi trường có kiểm soát; giao thức **nói to suy nghĩ (think-aloud)**, người dùng nói mình đang làm gì trong khi làm; người quan sát có thể hỏi thăm dò, dù việc hỏi và nói to đều ảnh hưởng tới kết quả) hoặc **gián tiếp** (theo dõi hoạt động: vị trí và di chuyển, ghi log tương tác, đo thời gian).

### 3.4 Phân tích người dùng và persona

**Phân tích người dùng (user analysis)** nhận diện và mô tả người dùng (S25–S26): đặc điểm (tuổi, giới tính, văn hóa, ngôn ngữ, kinh nghiệm máy tính và chuyên môn, tần suất sử dụng, hạn chế thể chất, học vấn, động lực, môi trường làm việc, vị thế xã hội), môi trường, mục tiêu chính của công việc, vai trò (ví dụ người mua, người bán), sở thích và quan hệ giữa họ.

Một **persona người dùng** là hình mẫu **bán hư cấu** của người dùng mục tiêu, xây dựng từ dữ liệu và hiểu biết thực tế (S27). Nó giúp nhóm đồng cảm với người dùng, hiểu nhu cầu và ra quyết định thiết kế tốt hơn. Nó gồm tên, nhân khẩu học, mục tiêu, nỗi bực bội, hành vi và một bức ảnh (S27). Ví dụ (S28): Thuý Hà, 23 tuổi, tốt nghiệp cao đẳng, thu nhập 18 triệu đồng/tháng; mục tiêu: tiết kiệm thời gian dùng mạng xã hội và tìm mỹ phẩm; hành vi: dùng điện thoại nhiều, thích mua sắm; bực bội: mất quá nhiều thời gian tìm sản phẩm phù hợp.

> [!question]- Tự kiểm tra — thu thập yêu cầu
> - Vì sao người phỏng vấn nên tránh hỏi "Anh/chị muốn gì?" *Các bên liên quan thường không biết, hoặc trả lời bằng ngôn ngữ của họ; câu hỏi cụ thể và đề xuất hiệu quả hơn (S12, S21).*
> - Phân loại cho ATM: quản lý an ninh của ngân hàng; tiêu chuẩn giao tiếp liên ngân hàng; khách hàng. *Gián tiếp; miền; tương tác (S17).*
> - Persona là gì, có phải người thật không? *Một người dùng bán hư cấu xây từ dữ liệu thật; không phải một người thật cụ thể (S27).*

## 4. Mô hình hóa yêu cầu bằng use case

**Mô hình use case** cho thấy hệ thống dưới mắt người dùng cuối, người phân tích và kiểm thử viên; sơ đồ use case thường là một phần của đặc tả yêu cầu, đi kèm **đặc tả use case** (S29). Các phần tử chính: **tác nhân (actor)**, **use case**, **quan hệ** (S29).

Một **tác nhân** đại diện cho một người, tiến trình hay vật bên ngoài tương tác với hệ thống; nó là một **vai trò**, không phải một người: một người có thể đóng nhiều vai, và nhiều người cùng vai là một tác nhân (S30). Tác nhân có thể được tổng quát hóa ("Doctor là một loại Employee") (S30).

Một **use case** mô tả một tập chuỗi hành động do tác nhân thực hiện để tạo ra **kết quả quan sát được, có giá trị** với tác nhân đó (S31), ví dụ "Checkout order" cho khách hàng một xác nhận đơn hàng. Nó nói hệ thống làm **gì**, không nói làm **thế nào**: nó thể hiện hành vi bên ngoài và che giấu cấu trúc bên trong (S32).

Hành vi của use case là một **luồng sự kiện**: một **luồng chính (cơ bản)** cộng các **luồng thay thế**: biến thể thường gặp (thêm sản phẩm), trường hợp lạ (hết hàng) và ngoại lệ (thanh toán thất bại) (S33). Một **kịch bản (scenario)** là một chuỗi sự kiện cụ thể, một **thể hiện** của use case: ví dụ thanh toán bình thường; hết hàng; thanh toán thất bại (S34). Kịch bản có thể mô tả tình huống bắt đầu, luồng bình thường, những gì có thể sai, hoạt động đồng thời và trạng thái kết thúc (S35).

**Các quan hệ** (S36):

| Quan hệ | Giữa | Ví dụ (S36) |
| --- | --- | --- |
| **Liên kết (association)** | tác nhân và use case | Customer — Checkout order |
| **Tổng quát hóa (generalization)** | use case chung và use case cụ thể | Pay by credit card, Pay by cash → Payment |
| **Bao hàm (include)** | các use case; use case gốc **luôn** dùng use case được bao hàm | Checkout order «include» Payment (mũi tên từ gốc tới use case được bao hàm) |
| **Mở rộng (extend)** | các use case; phần mở rộng **có thể** thêm hành vi vào use case gốc | Verify shipping address «extend» Checkout order (mũi tên từ phần mở rộng tới gốc) |

```mermaid
flowchart LR
  C[Customer] --- CO([Checkout order])
  CO -. include .-> P([Payment])
  V([Verify shipping address]) -. extend .-> CO
  CC([Pay by credit card]) --> P
  CA([Pay by cash]) --> P
```

> [!note] Bổ sung — include và extend
> **Include**: use case gốc không hoàn thành được nếu thiếu hành vi được bao hàm; thanh toán đơn hàng luôn cần trả tiền. **Extend**: use case gốc tự hoàn chỉnh; phần mở rộng chỉ thêm hành vi trong một số tình huống, ví dụ chỉ kiểm tra địa chỉ khi đó là địa chỉ mới. Chú ý chiều mũi tên: include đi ra từ use case gốc, extend đi vào use case gốc.

> [!question]- Tự kiểm tra — use case
> - Use case và kịch bản khác nhau thế nào? *Use case là một tập các chuỗi có thể xảy ra; kịch bản là một chuỗi cụ thể, một thể hiện của use case (S34).*
> - "Đăng nhập" là bắt buộc với "Đặt hàng", "Xem lịch sử" và "Sửa hồ sơ". Quan hệ gì? *Include: mỗi use case gốc luôn cần nó (S36).*
> - "Nhập mã giảm giá" chỉ thỉnh thoảng xảy ra khi thanh toán. Quan hệ gì và mũi tên theo chiều nào? *Extend, mũi tên từ "Nhập mã giảm giá" tới "Checkout order" (S36).*

## 5. Thẩm định yêu cầu

**Thẩm định** kiểm tra rằng yêu cầu mô tả đúng những gì khách hàng **thật sự muốn** (S39). Lỗi yêu cầu rất đắt: chúng gây vấn đề ở thiết kế, code và kiểm thử, và sửa một lỗi sau khi bàn giao tốn **nhiều hơn rất nhiều** so với sửa sớm (S39).

Năm phép kiểm tra (S40):

| Phép kiểm tra | Câu hỏi |
| --- | --- |
| **Tính hợp lệ (validity)** | hệ thống có cung cấp các chức năng hỗ trợ tốt nhất nhu cầu khách hàng không? |
| **Tính nhất quán (consistency)** | có yêu cầu nào mâu thuẫn không? |
| **Tính đầy đủ (completeness)** | có đủ mọi chức năng khách hàng cần không? |
| **Tính hiện thực (realism)** | có cài đặt được với ngân sách và công nghệ hiện có không? |
| **Tính kiểm chứng được (verifiability)** | có kiểm tra (kiểm thử) được yêu cầu không? |

Kỹ thuật (S41): **review yêu cầu** (phân tích thủ công có hệ thống, phổ biến nhất), **làm bản mẫu** (một mô hình chạy được để kiểm tra yêu cầu với người dùng) và **sinh ca kiểm thử** (viết test cho yêu cầu để kiểm tra chúng có kiểm thử được không). Review nên được tổ chức thường xuyên trong lúc xác định yêu cầu, có người phân tích, thiết kế, lập trình viên và kiểm thử viên tham gia, có thể chính thức hoặc không chính thức; giao tiếp tốt giải quyết vấn đề từ sớm (S42).

> [!question]- Tự kiểm tra — các phép kiểm tra thẩm định
> Phép kiểm tra nào không đạt? (a) "Báo cáo phải được tạo tức thì." (b) Yêu cầu 3 nói khách vãng lai được đặt chỗ, yêu cầu 9 nói chỉ thành viên được đặt. (c) Khách hàng cần hoàn tiền, nhưng không yêu cầu nào nhắc tới. (d) "Nhận diện mọi khuôn mặt trong kho 10 triệu ảnh trong 1 ms trên điện thoại." *(a) tính kiểm chứng được; (b) tính nhất quán; (c) tính đầy đủ; (d) tính hiện thực (S40).*

## 6. Quản lý yêu cầu

**Quản lý yêu cầu** là quá trình quản lý các yêu cầu **thay đổi** trong suốt dự án (S44). Yêu cầu mới xuất hiện vì nhu cầu kinh doanh thay đổi, yêu cầu chắc chắn không đầy đủ và không nhất quán, và hệ thống được hiểu rõ hơn (S44). Lý do thay đổi (S45): nhu cầu kinh doanh mới hoặc thay đổi; hiểu hệ thống tốt hơn; ưu tiên thay đổi từ các góc nhìn khác nhau; môi trường kinh doanh và kỹ thuật thay đổi trong dự án.

**Quản lý thay đổi**, thực hiện suốt dự án (S46):

```mermaid
flowchart LR
  A[Change request] --> B[Change analysis and costing]
  B --> D{Approved?}
  D -- Yes --> E[Change implementation]
  D -- No --> F[Rejected]
```

1. **Yêu cầu thay đổi**: từ khách hàng, người dùng hoặc nhóm.
2. **Phân tích và tính chi phí thay đổi**: đánh giá ảnh hưởng tới các yêu cầu khác và chi phí.
3. **Thực hiện thay đổi** (nếu được duyệt): sửa yêu cầu và các tài liệu liên quan, rồi thiết kế, code và test.

Điểm chính (S47–S48): quy trình RE gồm khả thi, thu thập và phân tích, đặc tả và quản lý; thu thập là việc lặp; hệ thống có nhiều bên liên quan với yêu cầu khác nhau; yếu tố xã hội và tổ chức có ảnh hưởng; thẩm định kiểm tra tính hợp lệ, nhất quán, đầy đủ, hiện thực và kiểm chứng được; thay đổi kinh doanh khiến yêu cầu chắc chắn thay đổi; quản lý gồm lập kế hoạch và quản lý thay đổi.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Quy trình RE**: hoạt động và đầu ra; góc nhìn xoắn ốc (S4–S6).
> - **Nghiên cứu khả thi**: kiểm tra gì và hỏi gì (S8–S9).
> - **Vì sao thu thập yêu cầu khó** (năm vấn đề) và **bốn hoạt động** của nó (S12–S13).
> - **Các bên liên quan** của một hệ thống cho trước (ví dụ ATM) (S11, S15).
> - **Góc nhìn**: tương tác, gián tiếp, miền, kèm ví dụ; cây góc nhìn (S16–S19).
> - **Phỏng vấn** (đóng, mở, kết hợp; thực hành tốt), **bảng hỏi** (ưu, nhược), **quan sát** (think-aloud) (S20–S24).
> - **Phân tích người dùng và persona** (S25–S28).
> - **Use case**: tác nhân, use case, kịch bản, luồng chính và thay thế; **include, extend và generalization**; vẽ một sơ đồ use case nhỏ (S29–S36).
> - **Năm phép kiểm tra thẩm định** và ba kỹ thuật thẩm định (S40–S42).
> - **Vì sao yêu cầu thay đổi** và các bước **quản lý thay đổi** (S44–S46).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Thu thập yêu cầu không chỉ là hỏi "muốn gì?"**: các bên liên quan thường không nói được (S2, S12, S21).
- **Tác nhân là một vai trò, không phải một người** (S30).
- **Use case ≠ kịch bản**: một tập chuỗi và một chuỗi (S34).
- **Include ≠ extend**: luôn cần và tùy chọn; mũi tên ngược chiều nhau (S36).
- **Thẩm định (đúng yêu cầu) ≠ kiểm chứng được (yêu cầu kiểm thử được)**: kiểm chứng được là một trong năm phép kiểm tra thẩm định (S40).
- **Persona là bán hư cấu**, xây từ dữ liệu thật (S27).
- **Thay đổi yêu cầu là bình thường**, nên cần được quản lý chứ không phải ngăn cấm (S44–S46).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Quy trình RE | khả thi, thu thập và phân tích, đặc tả, thẩm định; quản lý xuyên suốt | S4–S6 |
| Khả thi | hệ thống có đáng làm không? | S8–S9 |
| Thu thập | các bên liên quan; khám phá, phân loại, xếp ưu tiên, lập tài liệu | S11–S15 |
| Góc nhìn | tương tác, gián tiếp, miền | S16–S19 |
| Kỹ thuật | phỏng vấn, bảng hỏi, quan sát, phân tích người dùng, persona | S20–S28 |
| Use case | tác nhân, use case, luồng, kịch bản; association, generalization, include, extend | S29–S36 |
| Thẩm định | hợp lệ, nhất quán, đầy đủ, hiện thực, kiểm chứng được; review, bản mẫu, test | S39–S42 |
| Quản lý | yêu cầu thay đổi → phân tích và tính chi phí → thực hiện | S44–S46 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **feasibility study** (nghiên cứu khả thi) | nghiên cứu ngắn quyết định hệ thống có đáng làm không |
| **elicitation** (thu thập yêu cầu) | khám phá yêu cầu từ các bên liên quan và các nguồn khác |
| **stakeholder** (bên liên quan) | bất kỳ ai bị ảnh hưởng bởi hoặc ảnh hưởng tới hệ thống |
| **viewpoint** (góc nhìn) | quan điểm của một bên liên quan, dùng để tổ chức yêu cầu |
| **think-aloud protocol** (giao thức nói to suy nghĩ) | người dùng nói mình đang làm gì trong khi làm |
| **persona** | hồ sơ người dùng bán hư cấu xây từ dữ liệu thật |
| **actor** (tác nhân) | một vai trò (người, hệ thống, tiến trình) tương tác với hệ thống |
| **use case** | tập chuỗi hành động đem lại cho tác nhân một kết quả có giá trị |
| **scenario** (kịch bản) | một chuỗi sự kiện cụ thể; một thể hiện của use case |
| **include / extend** (bao hàm / mở rộng) | hành vi con luôn được dùng / hành vi thêm vào tùy chọn |
| **requirements validation** (thẩm định yêu cầu) | kiểm tra yêu cầu mô tả đúng điều khách hàng muốn |
| **change management** (quản lý thay đổi) | quy trình có kiểm soát để đề nghị, đánh giá và thực hiện thay đổi |

## Câu hỏi ôn tập

1. Liệt kê các hoạt động của quy trình RE và đầu ra của chúng.
2. Nghiên cứu khả thi kiểm tra gì? Nêu ba câu hỏi nó đặt ra.
3. Vì sao thu thập yêu cầu khó? Nêu bốn lý do.
4. Nêu bốn hoạt động của thu thập và phân tích.
5. Định nghĩa ba loại góc nhìn, kèm ví dụ cho ATM.
6. So sánh phỏng vấn đóng, mở và kết hợp; nêu hai mẹo phỏng vấn hiệu quả.
7. Ưu điểm và vấn đề của bảng hỏi trực tuyến là gì?
8. Định nghĩa tác nhân, use case và kịch bản. Luồng chính và luồng thay thế khác nhau thế nào?
9. Giải thích include và extend, dùng ví dụ của slide.
10. Nêu năm phép kiểm tra thẩm định và ba bước quản lý thay đổi.

> [!question]- Đáp án ngắn
> 1. Nghiên cứu khả thi (báo cáo khả thi), thu thập và phân tích (mô hình hệ thống), đặc tả (yêu cầu người dùng và hệ thống), thẩm định (tài liệu yêu cầu) (S5).
> 2. Hệ thống có đáng làm không: hỗ trợ mục tiêu, dùng công nghệ hiện có, tích hợp được, vừa ngân sách và tiến độ, cạnh tranh được; ví dụ "Nếu không làm thì sao?", "Hiện có vấn đề gì?", "Có cần công nghệ mới không?" (S8–S9).
> 3. Các bên không biết mình muốn gì, dùng ngôn ngữ riêng, mâu thuẫn nhau; yếu tố chính trị; yêu cầu thay đổi (S12).
> 4. Khám phá; phân loại và tổ chức; xếp ưu tiên và thương lượng; lập tài liệu (S13).
> 5. Tương tác (khách hàng, cơ sở dữ liệu tài khoản), gián tiếp (ban quản lý, nhân viên an ninh), miền (tiêu chuẩn liên ngân hàng) (S17).
> 6. Đóng: câu hỏi soạn sẵn; mở: không có chương trình; kết hợp: cả hai. Tránh hỏi "muốn gì?", kết hợp loại câu hỏi, giữ tư thế cởi mở (S20–S21).
> 7. Phản hồi nhanh, vào thẳng cơ sở dữ liệu, phân tích nhanh hơn, dễ sửa lỗi; khó chọn mẫu khi không biết quy mô, trả lời nhiều lần, phản hồi chậm (S23).
> 8. Tác nhân: một vai trò tương tác với hệ thống; use case: các chuỗi hành động đem lại kết quả có giá trị cho tác nhân; kịch bản: một thể hiện. Luồng chính là đường bình thường; luồng thay thế là biến thể, trường hợp lạ và ngoại lệ (S30–S34).
> 9. Include: use case gốc luôn dùng nó (Checkout order bao hàm Payment); extend: phần thêm tùy chọn (Verify shipping address mở rộng Checkout order) (S36).
> 10. Hợp lệ, nhất quán, đầy đủ, hiện thực, kiểm chứng được (S40); yêu cầu thay đổi, phân tích và tính chi phí, thực hiện (S46).

## Tài liệu tham khảo

- Slide bài giảng: `Requirements Engineering (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 4.

[[vi/Library/software-engineering/software-requirements|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-architecture|Bài tiếp]]
