---
title: Bài 4 — Yêu cầu phần mềm (Software Requirements)
note_id: software-engineering-software-requirements
lang: vi
type: article
order: 4
sources:
  - Software Requirements (local teaching source) (slides 1–36)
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
source_revision: 0c8fea2e4e48
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Software Requirements (local teaching source)` (36 slide). **(S17)** nghĩa là "slide 17". Slide 3 là tranh minh họa và được đọc dưới dạng ảnh. Bài tập nhóm (S35) được mô tả nhưng không giải.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/project-management|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/requirements-engineering|Bài tiếp]]

## Vì sao bài này quan trọng

Bài 1 cho thấy các nguyên nhân hàng đầu khiến dự án thất bại là thiếu đóng góp của người dùng và yêu cầu không đầy đủ hoặc thay đổi. Một **yêu cầu (requirement)** nói hệ thống phải làm gì hoặc phải tôn trọng những giới hạn nào. Nếu yêu cầu mơ hồ ("hệ thống phải nhanh"), không ai xây dựng hay kiểm thử theo nó được; nếu thiếu yêu cầu, nhóm làm ra thứ sai. Bài giảng mở đầu bằng bức tranh nổi tiếng về chiếc xích đu trên cây: khách hàng giải thích thế nào, trưởng dự án hiểu thế nào, kỹ sư thiết kế thế nào, lập trình viên viết thế nào, … và thứ khách hàng thật sự cần chỉ là một chiếc xích đu bằng lốp xe (S3). Bài này cho bạn từ vựng để tránh điều đó: yêu cầu **chức năng**, **phi chức năng** và **miền**, yêu cầu **người dùng** và **hệ thống**, cách biến một mục tiêu mơ hồ thành yêu cầu **kiểm chứng được**, và những gì có trong một **tài liệu yêu cầu**. Đề thi rất hay yêu cầu phân loại một yêu cầu hoặc viết lại một yêu cầu mơ hồ.

**Lộ trình.**

1. Yêu cầu và kỹ thuật yêu cầu là gì (§1).
2. Yêu cầu chức năng, phi chức năng và miền (§2).
3. Yêu cầu người dùng và cách viết (§3).
4. Yêu cầu hệ thống và các ký pháp đặc tả (§4).
5. Tài liệu yêu cầu phần mềm (§5).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/introduction|Bài 1]] (đặc tả là hoạt động đầu tiên của quy trình) và [[vi/Library/software-engineering/software-processes|Bài 2]] (SRS trong mô hình thác nước).

## 1. Yêu cầu và kỹ thuật yêu cầu

**Kỹ thuật yêu cầu (requirements engineering, RE)** là quá trình xác lập các **dịch vụ** mà hệ thống cung cấp và các **ràng buộc** lên việc vận hành và phát triển nó (S5). Bản thân các yêu cầu là mô tả của những dịch vụ và ràng buộc đó, được tạo ra trong quá trình RE; chúng đến chủ yếu từ khách hàng (S5).

Một yêu cầu có thể từ một **phát biểu trừu tượng mức cao** về một dịch vụ hay ràng buộc tới một **đặc tả chức năng chi tiết** (S6). Vì vậy yêu cầu có **hai chức năng** (S6): làm cơ sở cho **đấu thầu hoặc hợp đồng** (mức cao, để nhiều công ty đề xuất giải pháp) và làm cơ sở cho **nhóm phát triển** (chi tiết).

Có hai mức (S7):

| | Yêu cầu người dùng | Yêu cầu hệ thống |
| --- | --- | --- |
| Mức | mức cao | mức thấp, chi tiết |
| Viết bằng | ngôn ngữ tự nhiên cộng sơ đồ | tài liệu có cấu trúc |
| Góc nhìn | của người dùng | kỹ thuật |
| Mục đích | để các bên liên quan hiểu | làm cơ sở cài đặt |

Ví dụ xuyên suốt là **LIBSYS**, một hệ thống thư viện cung cấp một giao diện duy nhất tới các cơ sở dữ liệu bài báo ở nhiều thư viện; người dùng tìm, tải và in bài báo để học tập cá nhân (S8). Một yêu cầu người dùng và các yêu cầu hệ thống của nó (S9):

> **User requirement 1.** The software must provide a means of representing and accessing external files created by other tools.
>
> **1.1** The user should be provided with facilities to define the type of external files.
> **1.2** Each external file type may have an associated tool which may be applied to the file.
> **1.3** Each external file type may be represented as a specific icon on the user's display.
> **1.4** Facilities should be provided for the icon representing an external file type to be defined by the user.

(Yêu cầu người dùng: phần mềm phải cho phép biểu diễn và truy cập các tệp ngoài do công cụ khác tạo ra; các yêu cầu hệ thống 1.1–1.4 chi tiết hóa: định nghĩa loại tệp, gắn công cụ cho mỗi loại, biểu diễn bằng biểu tượng, cho người dùng tự định nghĩa biểu tượng.)

> [!question]- Tự kiểm tra — hai mức
> Vì sao hợp đồng thường dùng yêu cầu mức cao, còn lập trình viên cần yêu cầu chi tiết? *Yêu cầu mức cao để các bên dự thầu tự đề xuất giải pháp; yêu cầu chi tiết cho nhóm biết chính xác phải làm gì (S6).*

## 2. Yêu cầu chức năng, phi chức năng và miền

Ba loại (S10):

| Loại | Phát biểu | Ví dụ |
| --- | --- | --- |
| **Chức năng (functional)** | hệ thống phản ứng thế nào với từng đầu vào và hành xử thế nào trong từng tình huống (các dịch vụ) | tìm kiếm, tải về, xem tài liệu |
| **Phi chức năng (non-functional)** | ràng buộc lên các dịch vụ hay chức năng: thời gian, quy trình phát triển, tiêu chuẩn | thời gian phản hồi, độ tin cậy, ngôn ngữ bắt buộc |
| **Miền (domain)** | yêu cầu xuất phát từ miền ứng dụng và phản ánh đặc điểm của nó | tiêu chuẩn thư viện, quy định bản quyền |

### 2.1 Yêu cầu chức năng

Yêu cầu chức năng mô tả chức năng hay dịch vụ của hệ thống (S11). **Yêu cầu chức năng mức người dùng** là phát biểu mức cao về việc hệ thống phải làm; **yêu cầu chức năng mức hệ thống** mô tả chi tiết các dịch vụ (S11). Ví dụ của LIBSYS (S12):

- "The user shall be able to search either all of the initial set of databases or select a subset from it." (người dùng có thể tìm trong toàn bộ hoặc một tập con các cơ sở dữ liệu)
- "The system shall provide appropriate viewers for the user to read documents in the document store." (hệ thống cung cấp trình xem phù hợp để đọc tài liệu)

Về nguyên tắc, yêu cầu phải **đầy đủ (complete)** (mô tả mọi chức năng cần có) và **nhất quán (consistent)** (không mâu thuẫn); trên thực tế **không thể** tạo ra một tập yêu cầu vừa đầy đủ vừa nhất quán (S13).

### 2.2 Yêu cầu phi chức năng

Yêu cầu phi chức năng xác định **thuộc tính và ràng buộc của hệ thống**: độ tin cậy, hiệu năng, lưu trữ, tính dễ dùng (S15). Chúng có thể **quan trọng hơn** yêu cầu chức năng: một hệ thống làm được mọi việc nhưng quá chậm hay không an toàn có thể vô dụng. Chúng cũng có thể ràng buộc **quy trình**, ví dụ bắt buộc một ngôn ngữ lập trình hay một phương pháp phát triển (S15).

Ba loại (S16):

| Loại | Loại con |
| --- | --- |
| **Yêu cầu sản phẩm (product)** | tính dễ dùng; hiệu quả (hiệu năng, không gian); độ tin cậy; tính khả chuyển |
| **Yêu cầu tổ chức (organisational)** | bàn giao; cài đặt; tiêu chuẩn |
| **Yêu cầu bên ngoài (external)** | khả năng liên tác; đạo đức; pháp lý (quyền riêng tư, an toàn) |

**Mục tiêu và yêu cầu kiểm chứng được** (S17–S18). Yêu cầu phi chức năng khó phát biểu chính xác, nên người ta hay viết **mục tiêu (goal)**: một ý định chung như "dễ dùng". Mục tiêu giúp lập trình viên hiểu ý định của người dùng, nhưng yêu cầu thiếu chính xác thì khó **kiểm chứng**. Một yêu cầu phi chức năng **kiểm chứng được (verifiable)** dùng một **thước đo kiểm tra được một cách khách quan** (S17).

| Mục tiêu hệ thống (S18) | Yêu cầu phi chức năng kiểm chứng được (S18) |
| --- | --- |
| "The system should be easy to use by experienced controllers and should be organized in such a way that user errors are minimised." | "Experienced controllers shall be able to use all the system functions after a total of two hours training. After this training, the average number of errors made by experienced users shall not exceed two per day." |

(Mục tiêu: hệ thống dễ dùng với điều phối viên có kinh nghiệm và giảm thiểu lỗi; yêu cầu kiểm chứng được: sau tổng cộng hai giờ đào tạo, điều phối viên dùng được mọi chức năng, và trung bình không quá hai lỗi mỗi ngày.)

> [!note] Bổ sung — các thước đo làm yêu cầu kiểm thử được
> Các thước đo thường gặp: tốc độ (số giao dịch mỗi giây, thời gian phản hồi), kích thước (megabyte), tính dễ dùng (thời gian đào tạo, số lỗi mỗi ngày), độ tin cậy (thời gian trung bình giữa hai lần hỏng, độ sẵn sàng như 99,9%), độ bền vững (thời gian khởi động lại sau sự cố), tính khả chuyển (số hệ thống đích). "Kết quả tìm kiếm phải hiện trong 2 giây với 95% truy vấn" kiểm thử được; "tìm kiếm phải nhanh" thì không.

### 2.3 Yêu cầu miền

Yêu cầu miền được rút ra từ **miền ứng dụng**. Chúng mô tả các đặc điểm phản ánh miền đó, và có thể thêm yêu cầu chức năng mới, ràng buộc yêu cầu sẵn có, hoặc quy định các phép tính cụ thể (S20). Ví dụ của LIBSYS (S21):

- **Tiêu chuẩn:** "There shall be a standard user interface to all databases which shall be based on the Z39.50 standard." (giao diện chuẩn tới mọi cơ sở dữ liệu theo tiêu chuẩn Z39.50)
- **Bản quyền:** "Because of copyright restrictions, some documents must be deleted immediately on arrival." (một số tài liệu phải bị xóa ngay khi đến vì lý do bản quyền)

Hai vấn đề (S22): **khó hiểu (understandability)** (chúng được viết bằng ngôn ngữ của miền, kỹ sư phần mềm thường không hiểu) và **ngầm định (implicitness)** (chuyên gia miền quá quen nên quên không nói ra).

> [!question]- Tự kiểm tra — phân loại
> Phân loại: (a) "Người dùng có thể đặt trước một cuốn sách." (b) "Hệ thống phải phản hồi trong 2 giây." (c) "Hệ thống phải được viết bằng Java." (d) "Dữ liệu cá nhân phải được xử lý theo luật bảo vệ dữ liệu." (e) "Một số tài liệu phải bị xóa khi đến vì lý do bản quyền." *(a) chức năng; (b) phi chức năng, sản phẩm (hiệu năng); (c) phi chức năng, tổ chức (cài đặt); (d) phi chức năng, bên ngoài (pháp lý, quyền riêng tư); (e) miền (S10, S16, S21).*
>
> Viết lại "ứng dụng phải thân thiện với người dùng" thành một yêu cầu kiểm chứng được. *Ví dụ: "Người dùng mới phải hoàn tất một lần mua hàng trong 3 phút mà không cần trợ giúp, và nhiều nhất 1 trên 20 người dùng thử cần hỗ trợ" (theo kiểu của S18).*

## 3. Yêu cầu người dùng

Yêu cầu người dùng mô tả yêu cầu chức năng và phi chức năng **sao cho người dùng hệ thống hiểu được**, bằng ngôn ngữ tự nhiên, bảng và sơ đồ (S24).

**Vấn đề của ngôn ngữ tự nhiên** (S25):

1. **Thiếu rõ ràng**: khó chính xác mà không làm văn bản khó đọc.
2. **Lẫn lộn yêu cầu**: yêu cầu chức năng và phi chức năng bị trộn vào nhau.
3. **Gộp yêu cầu**: nhiều yêu cầu được viết chung thành một.

**Hướng dẫn viết yêu cầu** (S26):

1. Dùng một **định dạng chuẩn** cho mọi yêu cầu.
2. Dùng **ngôn ngữ nhất quán**: "**shall**" cho yêu cầu bắt buộc, "**should**" cho yêu cầu mong muốn.
3. **Làm nổi bật** phần then chốt của yêu cầu.
4. **Tránh thuật ngữ máy tính**: viết bằng ngôn ngữ thường mà mọi bên liên quan hiểu được.

> [!note] Bổ sung — tách một yêu cầu bị gộp
> "Hệ thống phải cho bạn đọc tìm và mượn sách nhanh chóng và phải an toàn" trộn hai chức năng và hai thuộc tính phi chức năng. Hãy tách: (1) "Bạn đọc phải tìm được sách theo tên, tác giả hoặc ISBN." (2) "Bạn đọc phải mượn được một cuốn sách còn sẵn." (3) "Kết quả tìm kiếm phải hiện trong 2 giây." (4) "Chỉ bạn đọc đã đăng nhập mới được mượn sách."

## 4. Yêu cầu hệ thống

**Yêu cầu hệ thống** là đặc tả **chi tiết** các chức năng và ràng buộc, viết từ góc nhìn **kỹ thuật** của người thiết kế, lập trình viên và kiểm thử viên, thường minh họa bằng **mô hình hệ thống** (use case, mô hình luồng dữ liệu), và là **cơ sở cho thiết kế và phát triển** (S28).

**Yêu cầu và thiết kế** (S29). Về nguyên tắc, yêu cầu nói hệ thống phải làm **gì** còn thiết kế nói làm **thế nào**. Trên thực tế chúng **không tách rời**: kiến trúc có thể được thiết kế để tổ chức các yêu cầu, và một hệ thống liên tác với hệ thống khác sinh ra các yêu cầu thiết kế (S29).

Các cách thay cho ngôn ngữ tự nhiên thuần túy (S30):

| Ký pháp | Mô tả |
| --- | --- |
| **Ngôn ngữ tự nhiên có cấu trúc** | biểu mẫu hay khuôn mẫu chuẩn cho mỗi yêu cầu |
| **Ngôn ngữ mô tả thiết kế** | ngôn ngữ giống lập trình nhưng trừu tượng hơn, định nghĩa một mô hình vận hành; nay ít dùng, nhưng hữu ích cho đặc tả giao diện |
| **Ký pháp đồ họa** | sơ đồ có chú thích văn bản (trước đây: SADT; nay: mô tả use case và sơ đồ tuần tự) |
| **Đặc tả toán học** | ký pháp dựa trên máy trạng thái hữu hạn hay tập hợp; không mơ hồ, giảm tranh cãi giữa khách hàng và nhà thầu, nhưng phần lớn khách hàng không hiểu và ngần ngại ký nó làm hợp đồng |

> [!question]- Tự kiểm tra — ký pháp
> Ký pháp nào không mơ hồ nhưng khó được khách hàng chấp nhận, và vì sao? *Đặc tả toán học (hình thức): khách hàng không hiểu, nên ngần ngại chấp nhận nó làm hợp đồng (S30).*

## 5. Tài liệu yêu cầu phần mềm

**Tài liệu yêu cầu phần mềm** (thường gọi là **SRS**) là **phát biểu chính thức** về những gì được yêu cầu ở nhóm phát triển (S32). Nó gồm cả định nghĩa **yêu cầu người dùng** và đặc tả **yêu cầu hệ thống**, và nên nói hệ thống làm **gì** thay vì làm **thế nào** (S32).

Tiêu chuẩn **IEEE / ISO/IEC/IEEE 29148** định nghĩa một cấu trúc chung cho tài liệu yêu cầu, cần được cụ thể hóa cho từng hệ thống; bài giảng chỉ tới một SRS mẫu theo tiêu chuẩn đó (S33).

Trên thực tế (S34):

| RUP | Agile (Scrum, XP) |
| --- | --- |
| tài liệu tầm nhìn (yêu cầu người dùng) và đặc tả use case (yêu cầu hệ thống) | tài liệu tầm nhìn hoặc mục tiêu và **user story** |

Điểm chính (S36): yêu cầu nói hệ thống phải làm gì và ràng buộc việc vận hành, cài đặt; yêu cầu chức năng là các dịch vụ; yêu cầu phi chức năng ràng buộc hệ thống hoặc quy trình; yêu cầu người dùng ở mức cao, viết bằng ngôn ngữ tự nhiên, bảng và sơ đồ.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Định nghĩa kỹ thuật yêu cầu** và yêu cầu; **hai chức năng** của yêu cầu (S5–S6).
> - **Yêu cầu người dùng và hệ thống**: mức, ngôn ngữ, đối tượng, kèm ví dụ (S7–S9).
> - **Phân loại yêu cầu**: chức năng, phi chức năng (sản phẩm / tổ chức / bên ngoài) hay miền (S10, S15–S16, S20–S21).
> - **Biến một mục tiêu thành yêu cầu phi chức năng kiểm chứng được** với giá trị đo được (S17–S18).
> - **Đầy đủ và nhất quán**: định nghĩa, và vì sao không đạt được trên thực tế (S13).
> - **Vấn đề của yêu cầu miền**: khó hiểu, ngầm định (S22).
> - **Vấn đề của ngôn ngữ tự nhiên** và bốn **hướng dẫn viết** ("shall" và "should") (S25–S26).
> - **Yêu cầu và thiết kế**; bốn **ký pháp đặc tả** và đánh đổi của chúng (S29–S30).
> - **Tài liệu yêu cầu**: nội dung, tiêu chuẩn IEEE/ISO 29148, thực hành trong RUP và agile (S32–S34).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Phi chức năng ≠ kém quan trọng**: yêu cầu phi chức năng có thể quan trọng hơn yêu cầu chức năng (S15).
- **Mục tiêu không phải yêu cầu kiểm thử được**: hãy thêm thước đo (S17–S18).
- **"Shall" và "should"**: bắt buộc và mong muốn (S26).
- **Yêu cầu người dùng và hệ thống**: cùng một nhu cầu ở hai mức chi tiết, cho hai đối tượng (S7, S9).
- **Yêu cầu nói làm gì, thiết kế nói làm thế nào**, dù trên thực tế chúng tác động lẫn nhau (S29, S32).
- **Yêu cầu miền hay bị thiếu** vì chuyên gia coi chúng là hiển nhiên (S22).
- **Đầy đủ và nhất quán là lý tưởng, không phải thực tế** (S13).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Kỹ thuật yêu cầu | xác lập dịch vụ và ràng buộc | S5 |
| Hai chức năng | cơ sở cho hợp đồng (mức cao) và cho nhóm phát triển (chi tiết) | S6 |
| Người dùng và hệ thống | ngôn ngữ tự nhiên mức cao và đặc tả kỹ thuật chi tiết | S7–S9 |
| Chức năng | dịch vụ: phản ứng với đầu vào và tình huống | S10–S12 |
| Phi chức năng | thuộc tính và ràng buộc; sản phẩm, tổ chức, bên ngoài | S15–S16 |
| Kiểm chứng được | mục tiêu + thước đo = yêu cầu kiểm thử được | S17–S18 |
| Miền | từ miền ứng dụng; khó hiểu, ngầm định | S20–S22 |
| Cách viết | định dạng chuẩn, shall/should, làm nổi bật, không dùng thuật ngữ | S25–S26 |
| Ký pháp | NL có cấu trúc, ngôn ngữ thiết kế, đồ họa, toán học | S30 |
| Tài liệu | phát biểu chính thức về làm gì (không phải làm thế nào); ISO/IEC/IEEE 29148 | S32–S34 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **requirement** (yêu cầu) | phát biểu về một dịch vụ của hệ thống hoặc một ràng buộc lên nó |
| **requirements engineering** (kỹ thuật yêu cầu) | tìm, viết và kiểm tra yêu cầu |
| **user requirement** (yêu cầu người dùng) | phát biểu mức cao cho người dùng và khách hàng |
| **system requirement** (yêu cầu hệ thống) | phát biểu chi tiết, kỹ thuật cho nhóm phát triển |
| **functional requirement** (yêu cầu chức năng) | hệ thống làm gì |
| **non-functional requirement** (yêu cầu phi chức năng) | làm tốt tới đâu, hay trong những giới hạn nào |
| **domain requirement** (yêu cầu miền) | yêu cầu do lĩnh vực ứng dụng đặt ra (luật, tiêu chuẩn, quy tắc) |
| **verifiable requirement** (yêu cầu kiểm chứng được) | yêu cầu có thước đo kiểm tra được một cách khách quan |
| **completeness / consistency** (đầy đủ / nhất quán) | không thiếu / không mâu thuẫn |
| **SRS** | đặc tả yêu cầu phần mềm: tài liệu yêu cầu chính thức |
| **user story** | mô tả ngắn kiểu agile về một chức năng từ góc nhìn người dùng |

## Câu hỏi ôn tập

1. Định nghĩa kỹ thuật yêu cầu. Yêu cầu đến từ đâu?
2. Giải thích hai chức năng của yêu cầu.
3. So sánh yêu cầu người dùng và yêu cầu hệ thống, dùng ví dụ LIBSYS.
4. Định nghĩa yêu cầu chức năng, phi chức năng và miền, mỗi loại một ví dụ.
5. Nêu ba loại yêu cầu phi chức năng và hai loại con của mỗi loại.
6. Vì sao yêu cầu phi chức năng hay được viết thành mục tiêu? Làm sao để nó kiểm chứng được?
7. Đầy đủ và nhất quán nghĩa là gì, và có đạt được một tập yêu cầu vừa đầy đủ vừa nhất quán không?
8. Nêu ba vấn đề của ngôn ngữ tự nhiên và bốn hướng dẫn viết.
9. So sánh bốn cách thay cho đặc tả bằng ngôn ngữ tự nhiên.
10. Tài liệu yêu cầu phần mềm chứa gì, và nên tránh điều gì?

> [!question]- Đáp án ngắn
> 1. Quá trình xác lập các dịch vụ hệ thống cung cấp và các ràng buộc của nó; chủ yếu từ khách hàng (S5).
> 2. Cơ sở mức cao cho đấu thầu hoặc hợp đồng, và cơ sở chi tiết cho nhóm phát triển (S6).
> 3. Người dùng: mức cao, ngôn ngữ tự nhiên, cho các bên liên quan (yêu cầu 1 trên S9); hệ thống: chi tiết, kỹ thuật, làm cơ sở cài đặt (1.1–1.4) (S7, S9).
> 4. Chức năng: dịch vụ ("tìm trong một tập con cơ sở dữ liệu"); phi chức năng: ràng buộc ("phản hồi trong 2 giây"); miền: từ lĩnh vực ("giao diện Z39.50") (S10, S12, S21).
> 5. Sản phẩm (dễ dùng, hiệu quả, tin cậy, khả chuyển); tổ chức (bàn giao, cài đặt, tiêu chuẩn); bên ngoài (liên tác, đạo đức, pháp lý) (S16).
> 6. Chúng khó phát biểu chính xác; thêm một thước đo khách quan, ví dụ "hai giờ đào tạo, tối đa hai lỗi mỗi ngày" (S17–S18).
> 7. Đầy đủ: mô tả mọi chức năng cần có; nhất quán: không mâu thuẫn; trên thực tế là không thể (S13).
> 8. Thiếu rõ ràng, lẫn lộn, gộp (S25); định dạng chuẩn, shall/should nhất quán, làm nổi bật phần then chốt, tránh thuật ngữ (S26).
> 9. NL có cấu trúc (khuôn mẫu), ngôn ngữ mô tả thiết kế (mô hình vận hành, ít dùng), đồ họa (use case, sơ đồ tuần tự), toán học (không mơ hồ nhưng khó với khách hàng) (S30).
> 10. Yêu cầu người dùng và hệ thống; nó nói hệ thống làm gì, không nói làm thế nào (S32).

## Tài liệu tham khảo

- Slide bài giảng: `Software Requirements (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 4.
- ISO/IEC/IEEE 29148, *Systems and software engineering — Life cycle processes — Requirements engineering*.

[[vi/Library/software-engineering/project-management|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/requirements-engineering|Bài tiếp]]
