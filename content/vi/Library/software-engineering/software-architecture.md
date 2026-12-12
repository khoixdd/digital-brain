---
title: Bài 6 — Kiến trúc phần mềm (Software Architecture)
note_id: software-engineering-software-architecture
lang: vi
type: article
order: 6
sources:
  - Software Architecture (local teaching source) (slides 1–59)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 6
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: ce4ef534eba9
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Software Architecture (local teaching source)` (59 slide). **(S15)** nghĩa là "slide 15". Các slide sơ đồ (S5–S7, S26, S29, S33, S35–S36, S39, S45, S48) được đọc dưới dạng ảnh. Các bài tập (S13, S59) được mô tả nhưng không giải.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/requirements-engineering|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/uml-and-c4|Bài tiếp]]

## Vì sao bài này quan trọng

Khi đã biết yêu cầu, câu hỏi thiết kế đầu tiên là: những **khối lớn** của hệ thống là gì và chúng nói chuyện với nhau ra sao? Một cửa hàng trực tuyến có thể gồm ứng dụng di động, máy chủ web, dịch vụ thanh toán và cơ sở dữ liệu; một đường ống dữ liệu có thể là chuỗi các bước, mỗi bước biến đổi dữ liệu. Cấu trúc tầng cao nhất này là **kiến trúc phần mềm (software architecture)**. Nó được quyết định sớm, đổi về sau rất tốn kém, và phần lớn quyết định hệ thống có nhanh, an toàn, sẵn sàng và dễ bảo trì hay không. Bài này định nghĩa kiến trúc, giải thích vì sao nó quan trọng và các quyết định kiến trúc được đưa ra, ghi lại thế nào, rồi lần lượt đi qua các **kiểu kiến trúc (architectural style)** kinh điển (repository, client–server, phân tầng, MVC, pipes and filters, chương trình chính với chương trình con, broadcast, hướng ngắt) và các kiểu **agentic** mới cho tác tử AI.

**Lộ trình.**

1. Kiến trúc phần mềm là gì (§1).
2. Vì sao kiến trúc quan trọng và nó ảnh hưởng yêu cầu phi chức năng thế nào (§2).
3. Quyết định thiết kế kiến trúc (§3).
4. Các kiểu kiến trúc (§4).
5. Các kiểu kiến trúc agentic (§5).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/software-requirements|Bài 4]] (yêu cầu phi chức năng như hiệu năng, bảo mật, độ sẵn sàng) và [[vi/Library/software-engineering/requirements-engineering|Bài 5]].

## 1. Kiến trúc phần mềm là gì

Hai định nghĩa kinh điển (S3):

- "Kiến trúc của một hệ thống phần mềm định nghĩa hệ thống theo các **thành phần tính toán** và **tương tác** giữa các thành phần đó" (Shaw và cộng sự, 1995).
- Nó "là cấu trúc hoặc các cấu trúc của hệ thống, gồm các **phần tử phần mềm**, **các thuộc tính nhìn thấy từ bên ngoài** của chúng, và **quan hệ** giữa chúng" (Bass và cộng sự, 2003).

Nói gọn, kiến trúc là **bản thiết kế tổng thể các thành phần và kết nối giữa chúng** (S5): **Kiến trúc = Thành phần + Bộ kết nối + Cấu trúc liên kết (Components + Connectors + Topology)** (S6), trong đó thành phần là các phần tử tính toán, bộ kết nối là tương tác giữa chúng, và cấu trúc liên kết là cấu trúc, thuộc tính và quan hệ nhìn thấy từ bên ngoài.

Hai khái niệm cần phân biệt (S4): **thiết kế kiến trúc (architectural design)** là **quá trình** thiết kế nhằm xác định các hệ thống con và cách chúng giao tiếp; **kiến trúc phần mềm** (tài liệu) là **kết quả** của quá trình đó.

Thiết kế kiến trúc là **giai đoạn sớm** của thiết kế, nối kỹ thuật yêu cầu với thiết kế (S9–S10). Nó có bốn bước (S8, S10):

1. **Phân rã**: chia hệ thống thành các phần hay hệ thống con.
2. **Nhận diện**: tìm các thành phần chính và cách chúng giao tiếp.
3. **Quyết định**: đưa ra quyết định thiết kế và ghi lại lý do.
4. **Lập tài liệu**: tạo bản mô tả cấu trúc hệ thống.

Cách biểu diễn đơn giản nhất là **sơ đồ khối** gồm hộp và đường nối, hữu ích để trao đổi với các bên liên quan và lập kế hoạch dự án (S11). Ví dụ (S12), cửa hàng "Hailua":

```mermaid
flowchart TD
  W[Web Client] -- HTTP/HTTPS --> C[Controller]
  C --> V[View]
  C --> M[Model]
  C --> S[Shipping]
  C --> P[Payment]
  M --> D[(DB)]
```

## 2. Vì sao kiến trúc quan trọng

Vì sao cần kiến trúc (S14, S7)?

- **Giao tiếp với các bên liên quan**: một tâm điểm thảo luận và một bộ từ vựng chung.
- **Phân tích hệ thống**: kiểm tra hệ thống có đáp ứng được **yêu cầu phi chức năng** không, và chuẩn bị cho mở rộng sau này.
- **Tái sử dụng quy mô lớn**: một kiến trúc có thể dùng lại cho nhiều hệ thống.
- Nó còn giúp quản lý độ phức tạp, định hình các thuộc tính chất lượng, phối hợp các nhóm, và ghi lại **các quyết định sớm vốn tốn kém khi thay đổi** (ví dụ monolith hay microservices) (S7).

**Kiến trúc quyết định yêu cầu phi chức năng** (S15):

| Yêu cầu | Chiến thuật kiến trúc (S15) |
| --- | --- |
| **Hiệu năng** | gom các thao tác quan trọng vào một chỗ, giảm giao tiếp; dùng thành phần lớn thay vì thành phần nhỏ |
| **Bảo mật** | kiến trúc phân tầng với tài sản quan trọng ở các tầng trong cùng |
| **An toàn** | đặt các chức năng an toàn trọng yếu vào một số ít hệ thống con |
| **Độ sẵn sàng** | thành phần dư thừa và cơ chế chịu lỗi |
| **Khả năng bảo trì** | thành phần nhỏ, thay thế được |

Các mục tiêu này **xung đột** nhau (S16):

- thành phần lớn tăng **hiệu năng** nhưng giảm **khả năng bảo trì**;
- dữ liệu dư thừa tăng **độ sẵn sàng** nhưng làm **bảo mật** khó hơn;
- gom các chức năng an toàn thường kéo theo nhiều giao tiếp hơn, nên **hiệu năng** giảm.

> [!question]- Tự kiểm tra — kiến trúc và chất lượng
> - Thiết kế kiến trúc và kiến trúc phần mềm khác nhau thế nào? *Cái đầu là quá trình; cái sau là kết quả của nó (S4).*
> - Một ngân hàng muốn dữ liệu khách hàng khó bị truy cập. Chiến thuật nào? *Kiến trúc phân tầng với tài sản quan trọng ở các tầng trong (S15).*
> - Vì sao không thể tối đa cùng lúc hiệu năng và khả năng bảo trì? *Hiệu năng ưa thành phần lớn, ít giao tiếp; bảo trì ưa thành phần nhỏ, thay thế được (S16).*

## 3. Quyết định thiết kế kiến trúc

Một kiến trúc là **kết quả của các quyết định thiết kế** trong lúc thiết kế kiến trúc: bao nhiêu thành phần, giao tiếp thế nào, bảo mật thế nào, dùng ngôn ngữ nào (S18). Mỗi quyết định có sáu **yếu tố** (S18): **vấn đề (issue)**, **quyết định**, **giả định**, **lý do (rationale)**, **phương án thay thế**, **hệ quả**.

Ví dụ (S19): dùng AngularJS cho giao diện web; React Native cho ứng dụng di động; MySQL cho cơ sở dữ liệu; MVC phía máy chủ; Java cho các thành phần back-end; sao lưu hằng ngày.

**Lý do** thường không được ghi lại. Ba kiểu quyết định không được ghi lại (S20):

1. **ngầm định (implicit)**: kiến trúc sư không nhận ra mình đã ra quyết định;
2. **tường minh nhưng không ghi lại**: có biết, nhưng không ghi;
3. **tường minh và cố ý không ghi lại**: lý do bị che giấu.

Những câu hỏi mọi kiến trúc sư phải trả lời (S21): Có kiến trúc ứng dụng chung nào dùng lại được không? Hệ thống phân tán ra sao? Kiểu kiến trúc nào phù hợp? Phân rã thành mô-đun thế nào? Chiến lược điều khiển nào? Đánh giá thiết kế thế nào? Lập tài liệu ra sao?

Một quyết định mẫu (S22):

| Yếu tố | Nội dung |
| --- | --- |
| Vấn đề | hệ thống phải dễ bảo trì |
| Quyết định | kiến trúc ba tầng, dùng ngôn ngữ hướng đối tượng |
| Lý do | mỗi tầng (ví dụ giao diện, logic) có thể thay đổi mà không ảnh hưởng tầng khác; chương trình OO dễ bảo trì hơn (theo slide) |
| Phương án thay thế | MVC, kiến trúc hướng dịch vụ, n tầng |

> [!question]- Tự kiểm tra — quyết định
> Nêu sáu yếu tố của một quyết định thiết kế. *Vấn đề, quyết định, giả định, lý do, phương án thay thế, hệ quả (S18).*

## 4. Các kiểu kiến trúc

Một **kiểu kiến trúc** là một cách sắp xếp các phần tử kiến trúc có thể tái sử dụng, một lời giải chung cho một vấn đề kiến trúc cụ thể (ví dụ MVC, n tầng, hướng dịch vụ) (S24). Một **mẫu thiết kế (design pattern)** giải quyết một vấn đề thiết kế ở mức thấp hơn ("vi kiến trúc") và **không** quyết định cấu trúc của cả hệ thống; kiểu kiến trúc là thiết kế **mức cao** (S24). Biết các kiểu giúp định nghĩa kiến trúc dễ hơn và tái sử dụng tri thức đã kiểm chứng; mỗi kiểu được mô tả bởi **vấn đề**, **bối cảnh** và **lời giải** (S25).

### 4.1 Repository

Các hệ thống con độc lập dùng chung một **kho dữ liệu trung tâm** (S26). Ví dụ: các công cụ như Eclipse, VS Code, MS Word và MySQL Workbench cùng làm việc trên một repository dự án trên GitHub.

| Ưu điểm (S27) | Nhược điểm (S27) |
| --- | --- |
| chia sẻ lượng dữ liệu lớn hiệu quả | mọi hệ thống con phải đồng ý một mô hình dữ liệu (một sự thỏa hiệp) |
| hệ thống con không cần biết dữ liệu được tạo thế nào | tiến hóa dữ liệu khó và tốn kém |
| quản lý tập trung (sao lưu, bảo mật) | không có chỗ cho chính sách quản lý riêng; khó phân tán hiệu quả |

### 4.2 Client–server

Dữ liệu và xử lý được phân tán qua các thành phần (S28–S30): một tập **máy chủ độc lập** cung cấp dịch vụ cụ thể (in ấn, quản lý dữ liệu, web), một tập **máy khách** gọi các dịch vụ đó, và một **mạng** nối chúng. Một ứng dụng web đơn giản có các máy khách web và di động truy cập máy chủ web và cơ sở dữ liệu qua internet (S30).

| Ưu điểm (S31) | Nhược điểm (S31) |
| --- | --- |
| phân tán dữ liệu đơn giản | không có mô hình dữ liệu chung; hệ thống con tổ chức dữ liệu khác nhau |
| tận dụng tốt hệ thống mạng; có thể cần phần cứng rẻ hơn | trao đổi dữ liệu có thể kém hiệu quả |
| dễ thêm hoặc nâng cấp máy chủ | quản lý lặp lại ở mỗi máy chủ; không có danh bạ tên và dịch vụ trung tâm |

### 4.3 Phân tầng

Hệ thống được tổ chức thành các **tầng (layer)**, mỗi tầng cung cấp dịch vụ cho tầng trên (S32): ví dụ view → logic nghiệp vụ → model → cơ sở dữ liệu. Nó hỗ trợ phát triển tăng dần: khi giao diện của một tầng thay đổi, **chỉ tầng kề** bị ảnh hưởng (S32). Ví dụ (S33), ứng dụng ngân hàng: tầng trình bày (màn hình chuyển tiền) → tầng logic nghiệp vụ (kiểm tra số dư, hạn mức ngày, OTP) → tầng truy cập dữ liệu (repository tài khoản, truy vấn SQL) → tầng cơ sở dữ liệu (bảng tài khoản, giao dịch); yêu cầu đi xuống, phản hồi đi lên.

| Ưu điểm (S34) | Nhược điểm (S34) |
| --- | --- |
| tách biệt mối quan tâm | giao tiếp giữa các tầng kém linh hoạt |
| tái sử dụng | tốn hiệu năng khi đi qua nhiều tầng |
| thay đổi giao diện người dùng ít ảnh hưởng | |

**Model–View–Controller (MVC)** tách phần trình bày khỏi phần xử lý trong ứng dụng web (S35): **Model** xử lý dữ liệu và logic nghiệp vụ; **View** tạo giao diện người dùng từ trạng thái ứng dụng; **Controller** nhận đầu vào của người dùng, biến thành lệnh và cập nhật model, view. Một yêu cầu (S36): (1) người dùng bấm nút; (2) controller nhận yêu cầu HTTP và quyết định phải làm gì; (3) controller yêu cầu model lấy hoặc cập nhật dữ liệu, model truy vấn cơ sở dữ liệu và trả kết quả; (4) controller chuyển dữ liệu cho view, view dựng trang; (5) kết quả của view được gửi về màn hình người dùng.

### 4.4 Pipes and filters

Hệ thống là một chuỗi thành phần tính toán (**bộ lọc, filter**) mỗi cái xử lý dữ liệu độc lập; dữ liệu chảy giữa chúng qua các **ống (pipe)** (S37–S38), từ nguồn (pump) tới đích (sink). Ví dụ (S39): hệ thống cửa hàng (cơ sở dữ liệu đơn hàng, tệp POS) → trích xuất (lấy dòng mới) → làm sạch (bỏ trùng, sửa giá trị rỗng) → đổi tiền tệ (USD sang VND) → tổng hợp (doanh số mỗi cửa hàng mỗi ngày) → kho dữ liệu.

| Ưu điểm (S40) | Nhược điểm (S40) |
| --- | --- |
| tái sử dụng các phép biến đổi | cần một định dạng dữ liệu chung dọc đường ống |
| trực quan với các bên liên quan | khó hỗ trợ tương tác theo sự kiện |
| dễ thêm phép biến đổi; dễ chạy tuần tự hoặc song song | |

### 4.5 Chương trình chính với chương trình con

Một hệ thống con **điều khiển** quản lý việc chạy của các hệ thống con khác theo một cây gọi hàm **từ trên xuống**: điều khiển bắt đầu ở đỉnh và đi xuống (chương trình chính → các routine → các routine con). Nó phù hợp với hệ thống **tuần tự** (S41–S42).

### 4.6 Broadcast (dựa trên sự kiện)

Hiệu quả để tích hợp các hệ thống con trên nhiều máy tính khác nhau (S43). Các hệ thống con **đăng ký quan tâm** tới những sự kiện cụ thể; khi sự kiện xảy ra, điều khiển chuyển tới các hệ thống con xử lý nó; chính sách điều khiển không nằm trong bộ xử lý sự kiện, mỗi hệ thống con tự quyết định sự kiện nào nó quan tâm (S43–S44). Nhược điểm: hệ thống con không biết sự kiện của mình **có được xử lý không và khi nào** (S43). Ví dụ (S45): dịch vụ đơn hàng phát sự kiện "OrderPlaced" lên event bus; các dịch vụ email (gửi biên nhận), kho (trừ tồn kho), vận chuyển (đặt đơn vị giao hàng) và khách hàng thân thiết (cộng điểm) phản ứng.

### 4.7 Hướng ngắt (interrupt-driven)

Dùng trong hệ thống **thời gian thực**, nơi phản hồi nhanh với sự kiện là thiết yếu (S46). Có các loại ngắt, mỗi loại có một bộ xử lý; mỗi loại gắn với một vị trí bộ nhớ và một công tắc phần cứng. Phản hồi nhanh, nhưng khó lập trình và khó thẩm định (S46–S47). Ví dụ (S48), lò vi sóng: công tắc cửa (IRQ 0, ưu tiên cao nhất) → tắt magnetron; bộ định thời (IRQ 1, mỗi giây) → đếm ngược; bàn phím (IRQ 2) → lưu lệnh; một bộ điều khiển ngắt sắp ưu tiên các yêu cầu.

> [!question]- Tự kiểm tra — chọn kiểu kiến trúc
> Kiểu nào phù hợp? (a) Một tác vụ hằng đêm trích xuất, làm sạch, đổi tiền tệ và nạp dữ liệu bán hàng. (b) Nhiều ứng dụng cùng sửa một kho dự án chung. (c) Một ứng dụng web tách giao diện, xử lý yêu cầu và dữ liệu. (d) Bộ điều khiển túi khí ô tô. (e) Các dịch vụ phản ứng độc lập với sự kiện "đã đặt hàng". *(a) pipes and filters (S39); (b) repository (S26); (c) MVC / phân tầng (S35); (d) hướng ngắt (S46); (e) broadcast (S45).*
>
> Kiểu kiến trúc và mẫu thiết kế khác nhau thế nào? *Kiểu kiến trúc là cấu trúc mức cao của cả hệ thống; mẫu thiết kế giải một vấn đề thiết kế nhỏ hơn bên trong nó (S24).*

## 5. Các kiểu kiến trúc agentic

**Kiến trúc agentic** là các mẫu thiết kế và framework để tạo và điều phối **tác tử AI**, những tác tử tự thực hiện công việc cho người dùng hay hệ thống; chúng quan trọng cho ra quyết định phân tán, cộng tác nhiều tác tử và giải quyết vấn đề động (S49).

Agentic và không agentic (S50):

| Khía cạnh | Agentic | Không agentic |
| --- | --- | --- |
| Tự chủ | cao; tự ra quyết định hướng tới mục tiêu | chỉ hành động theo đầu vào trực tiếp |
| Điều phối | framework quản lý các quyết định nhiều bước | các tác vụ đơn lẻ (ví dụ sinh văn bản) |
| Giữ ngữ cảnh | giữ trạng thái qua các tác vụ (bộ nhớ) | giới hạn trong một lần tương tác |
| Thích ứng | học và thích ứng từ phản hồi | logic cố định |
| Môi trường | dùng công cụ và môi trường bên ngoài | phản hồi thụ động với prompt |
| Ví dụ | xe tự lái, bot giao dịch, nhà thông minh | chatbot, tóm tắt văn bản, hỏi đáp cơ bản |

| Kiến trúc | Ý tưởng | Điểm mạnh | Điểm yếu | Ứng dụng |
| --- | --- | --- | --- | --- |
| **Một tác tử** (S51–S52) | một tác tử tự quan sát, quyết định và hành động | đơn giản, dự đoán được, nhanh, rẻ | khó mở rộng, cứng nhắc, hẹp | chatbot đơn giản, gợi ý, nội dung chuyên biệt |
| **Đa tác tử dọc** (S53–S54) | một tác tử trưởng điều khiển các tác tử chuyên biệt | điều khiển tập trung, phân việc rõ | nút thắt cổ chai, điểm hỏng duy nhất | tự động hóa quy trình, sinh tài liệu |
| **Đa tác tử ngang** (S55) | các tác tử ngang hàng cộng tác, không có trưởng | giải quyết vấn đề linh hoạt, song song | khó phối hợp, quyết định chậm hơn | động não, giải quyết vấn đề phức tạp |
| **Lai** (S56) | kết hợp dọc và ngang | xử lý được việc phức tạp lẫn sáng tạo | phức tạp, quản lý tài nguyên | các nhóm tác tử có tổ chức, suy luận và hành động |

Điểm chính (S57–S58): kiến trúc là khung nền tảng để cấu trúc một hệ thống; các quyết định thiết kế tạo ra nó; kiểu kiến trúc được chọn trong thiết kế kiến trúc; kiến trúc agentic là xu hướng mới; các thuộc tính kiến trúc: hiệu năng (gom thao tác vào một chỗ), bảo mật (phân tầng, tài sản quan trọng bên trong), an toàn (cô lập thành phần an toàn trọng yếu), sẵn sàng (dư thừa), bảo trì (thành phần nhỏ, độc lập).

> [!question]- Tự kiểm tra — agentic
> Một hệ thống sinh tài liệu có một tác tử điều phối giao các phần cho các tác tử viết. Kiến trúc nào, rủi ro chính là gì? *Dọc; tác tử trưởng là nút thắt cổ chai và điểm hỏng duy nhất (S54).*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Định nghĩa kiến trúc phần mềm** (Shaw; Bass); thành phần, bộ kết nối, cấu trúc liên kết; **thiết kế kiến trúc và tài liệu kiến trúc** (S3–S6).
> - **Bốn bước** thiết kế kiến trúc và vai trò của sơ đồ khối (S8–S11).
> - **Vì sao kiến trúc quan trọng** (S7, S14).
> - **Kiến trúc và yêu cầu phi chức năng**: chiến thuật cho từng yêu cầu, và **xung đột** giữa chúng (S15–S16).
> - **Quyết định thiết kế**: sáu yếu tố, ví dụ, ba kiểu quyết định không được ghi lại; viết một bản ghi quyết định (S18–S22).
> - **Kiểu kiến trúc và mẫu thiết kế**; vấn đề / bối cảnh / lời giải (S24–S25).
> - **Từng kiểu kiến trúc**: ý tưởng, sơ đồ, ưu, nhược, ví dụ: repository, client–server, phân tầng, MVC, pipes and filters, chương trình chính, broadcast, hướng ngắt (S26–S48).
> - **Chọn kiểu kiến trúc** cho một hệ thống được mô tả.
> - **Agentic và không agentic**; một tác tử, dọc, ngang, lai (S49–S56).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Thiết kế kiến trúc (quá trình) ≠ kiến trúc (kết quả)** (S4).
- **Kiểu kiến trúc ≠ mẫu thiết kế**: cấu trúc cả hệ thống và lời giải cục bộ (S24).
- **Repository và client–server**: một mô hình dữ liệu chung và các máy chủ riêng với dữ liệu riêng (S27, S31).
- **Phân tầng: thay đổi chỉ ảnh hưởng tầng kề**, nhưng mỗi yêu cầu phải trả giá đi qua các tầng (S32, S34).
- **Broadcast: bên phát không biết ai phản ứng hay khi nào** (S43).
- **Cải thiện một thuộc tính chất lượng thường làm hại thuộc tính khác** (S16).
- **Lý do không được ghi lại là vấn đề thật**: người bảo trì sau này không biết vì sao hệ thống được làm như vậy (S20).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Định nghĩa | thành phần + bộ kết nối + cấu trúc liên kết | S3–S6 |
| Quá trình thiết kế | phân rã, nhận diện, quyết định, lập tài liệu | S8–S10 |
| Vì sao | giao tiếp, phân tích yêu cầu phi chức năng, tái sử dụng | S7, S14 |
| Chiến thuật chất lượng | hiệu năng, bảo mật, an toàn, sẵn sàng, bảo trì; xung đột | S15–S16 |
| Quyết định | vấn đề, quyết định, giả định, lý do, phương án, hệ quả | S18–S22 |
| Repository | dữ liệu trung tâm dùng chung | S26–S27 |
| Client–server | máy chủ cung cấp dịch vụ cho máy khách qua mạng | S28–S31 |
| Phân tầng / MVC | các tầng dịch vụ; model, view, controller | S32–S36 |
| Pipes and filters | chuỗi các phép biến đổi | S37–S40 |
| Kiểu điều khiển | chương trình chính (từ trên xuống), broadcast (sự kiện), hướng ngắt (thời gian thực) | S41–S48 |
| Agentic | một tác tử, dọc, ngang, lai | S49–S56 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **software architecture** (kiến trúc phần mềm) | cấu trúc tầng cao nhất: các thành phần, kết nối và thuộc tính nhìn thấy được |
| **component / connector** (thành phần / bộ kết nối) | một phần tính toán / cách các phần tương tác |
| **architectural design** (thiết kế kiến trúc) | quá trình quyết định kiến trúc |
| **design decision rationale** (lý do của quyết định) | vì sao một lựa chọn thiết kế được đưa ra |
| **architectural style** (kiểu kiến trúc) | cách sắp xếp thành phần mức cao, tái sử dụng được |
| **design pattern** (mẫu thiết kế) | lời giải tái sử dụng được cho một vấn đề thiết kế nhỏ, cục bộ |
| **repository** | kho dữ liệu trung tâm mọi hệ thống con cùng dùng |
| **client–server** | máy khách yêu cầu dịch vụ từ máy chủ qua mạng |
| **layered architecture** (kiến trúc phân tầng) | các tầng, mỗi tầng phục vụ tầng trên |
| **MVC** | model (dữ liệu, logic), view (giao diện), controller (xử lý đầu vào) |
| **pipes and filters** | dữ liệu chảy qua một chuỗi phép biến đổi độc lập |
| **broadcast / event-based** (dựa trên sự kiện) | thành phần phản ứng với các sự kiện đã đăng ký |
| **agentic architecture** (kiến trúc agentic) | cấu trúc cho các tác tử AI tự chủ và việc điều phối chúng |

## Câu hỏi ôn tập

1. Nêu hai định nghĩa kiến trúc phần mềm trên S3 và công thức trên S6.
2. Phân biệt thiết kế kiến trúc với tài liệu kiến trúc phần mềm.
3. Liệt kê bốn bước thiết kế kiến trúc.
4. Nêu ba lý do kiến trúc quan trọng.
5. Với hiệu năng, bảo mật, an toàn, độ sẵn sàng và khả năng bảo trì, nêu chiến thuật kiến trúc.
6. Nêu hai xung đột giữa các thuộc tính chất lượng.
7. Liệt kê sáu yếu tố của một quyết định thiết kế và viết một ví dụ.
8. So sánh kiểu repository và client–server (mỗi kiểu hai ưu, hai nhược điểm).
9. Giải thích MVC và năm bước của một yêu cầu.
10. So sánh kiến trúc đa tác tử dọc và ngang.

> [!question]- Đáp án ngắn
> 1. Thành phần và tương tác giữa chúng (Shaw); các cấu trúc gồm phần tử, thuộc tính nhìn thấy từ ngoài và quan hệ (Bass); kiến trúc = thành phần + bộ kết nối + cấu trúc liên kết (S3, S6).
> 2. Thiết kế là quá trình xác định hệ thống con và cách chúng giao tiếp; kiến trúc là bản mô tả kết quả (S4).
> 3. Phân rã, nhận diện, quyết định, lập tài liệu (S8).
> 4. Giao tiếp với các bên liên quan, phân tích hệ thống (yêu cầu phi chức năng), tái sử dụng quy mô lớn (S14).
> 5. Gom thao tác, thành phần lớn; phân tầng với tài sản quan trọng bên trong; ít hệ thống con an toàn trọng yếu; dư thừa; thành phần nhỏ thay thế được (S15).
> 6. Thành phần lớn: hiệu năng và bảo trì; dữ liệu dư thừa: sẵn sàng và bảo mật; gom chức năng an toàn: an toàn và hiệu năng (S16).
> 7. Vấn đề, quyết định, giả định, lý do, phương án thay thế, hệ quả; ví dụ quyết định ba tầng vì khả năng bảo trì ở S22 (S18, S22).
> 8. Repository: chia sẻ hiệu quả, quản lý tập trung / một mô hình dữ liệu thỏa hiệp, khó phân tán. Client–server: phân tán dễ, dễ thêm máy chủ / không có mô hình dữ liệu chung, trao đổi kém hiệu quả (S27, S31).
> 9. Model: dữ liệu và logic; view: giao diện; controller: đầu vào và điều phối. Bấm nút → controller nhận yêu cầu → model lấy/cập nhật dữ liệu → view dựng trang → trang trả về (S35–S36).
> 10. Dọc: một tác tử trưởng điều khiển (điều khiển tập trung, nhưng là nút thắt và điểm hỏng duy nhất); ngang: các tác tử ngang hàng (song song, linh hoạt, nhưng khó phối hợp và quyết định chậm hơn) (S54–S55).

## Tài liệu tham khảo

- Slide bài giảng: `Software Architecture (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 6.
- Shaw et al. (1995) và Bass et al. (2003), như được dẫn trên S3; Bass, Clements and Kazman, *Software Architecture in Practice*, 2nd ed., Addison-Wesley, 2003.

[[vi/Library/software-engineering/requirements-engineering|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/uml-and-c4|Bài tiếp]]
