---
title: "Bài 2 — Quy trình phần mềm: các phương pháp hướng kế hoạch (Software Processes)"
note_id: software-engineering-software-processes
lang: vi
type: article
order: 2
sources:
  - Software Processes (local teaching source) (slides 1–53)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: 4ef3be9458f9
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Software Processes (local teaching source)` (53 slide). **(S17)** nghĩa là "slide 17". Slide 31, 34 và 39 là sơ đồ và được đọc dưới dạng ảnh.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/introduction|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/project-management|Bài tiếp]]

## Vì sao bài này quan trọng

Một nhóm năm người làm một ứng dụng cần thống nhất **cách** làm việc: viết hết yêu cầu trước, hay làm một phần nhỏ rồi cho người dùng xem mỗi hai tuần? Ai duyệt bản thiết kế? Khi nào kiểm thử? Một **quy trình phần mềm (software process)** trả lời các câu hỏi đó, và một **mô hình quy trình (process model)** là một "công thức" cho quy trình. Bài này giới thiệu hai họ lớn, **hướng kế hoạch (plan-driven)** (truyền thống, dựa trên tài liệu) và **linh hoạt (agile)** (nhẹ, thích ứng), rồi nghiên cứu kỹ các mô hình hướng kế hoạch: **thác nước (waterfall)**, phát triển **tăng dần (incremental)**, mô hình **xoắn ốc (spiral)**, **Rational Unified Process (RUP)** và khung trưởng thành **CMMI**. Các phương pháp agile được học ở một bài sau. Đề thi thường yêu cầu so sánh các mô hình này và chọn mô hình phù hợp cho một dự án cho trước.

**Lộ trình.**

1. Quy trình phần mềm, mô hình quy trình, và hai cách tiếp cận; Tuyên ngôn Agile (§1).
2. Phổ lập kế hoạch (§2).
3. Các phương pháp hướng kế hoạch và vòng đời phát triển phần mềm (§3).
4. Mô hình thác nước (§4).
5. Phát triển lặp và tăng dần (§5).
6. Mô hình xoắn ốc (§6).
7. Rational Unified Process (§7).
8. CMMI (§8).
9. Ưu và nhược điểm của phương pháp hướng kế hoạch; ma trận RACI (§9).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/introduction|Bài 1]] (bốn hoạt động chung của quy trình và định nghĩa mô hình quy trình).

## 1. Quy trình, mô hình quy trình và hai cách tiếp cận

Một **quy trình phần mềm** là một tập hoạt động nhằm phát triển hoặc tiến hóa phần mềm. Nó trả lời làm **gì**, **ai** làm, **khi nào** và **như thế nào** (S3). Bốn hoạt động chung từ Bài 1 có mặt trong mọi quy trình: **đặc tả**, **phát triển**, **thẩm định**, **tiến hóa** (S3).

Một **mô hình quy trình phần mềm** là một biểu diễn đơn giản hóa của quy trình theo một góc nhìn (S4). Các mô hình phổ biến: thác nước, phát triển lặp, RUP, và các phương pháp agile (Scrum, Kanban, XP, phát triển hướng kiểm thử) (S4).

Có **hai cách tiếp cận** phát triển phần mềm, mỗi cách có ưu và nhược điểm (S5, S8):

| | Hướng kế hoạch (truyền thống) | Agile (hiện đại) |
| --- | --- | --- |
| Phong cách | dựa trên tài liệu, quy trình "nặng" | tri thức ngầm, quy trình "nhẹ" |
| Ví dụ | thác nước, xoắn ốc, RUP, Personal Software Process, CMMI | Extreme Programming (XP), Scrum, Crystal, Feature-Driven Development |

Các định nghĩa chính (S6): một **phương pháp agile** chấp nhận trọn vẹn bốn giá trị và mười hai nguyên tắc của Tuyên ngôn Agile; một **kế hoạch (plan)** là cách để đạt một mục đích (kế hoạch quy trình) hoặc cách sắp xếp có trật tự các phần của một thiết kế (kế hoạch sản phẩm); **hướng kế hoạch** mô tả các phương pháp có kỷ luật mà thứ tự được định sẵn trong kế hoạch.

**Tuyên ngôn Agile (Agile Manifesto)** (S7) coi trọng:

- **cá nhân và sự tương tác** hơn quy trình và công cụ;
- **phần mềm chạy được** hơn tài liệu đầy đủ;
- **cộng tác với khách hàng** hơn đàm phán hợp đồng;
- **phản hồi với thay đổi** hơn làm theo kế hoạch.

"Dù các mục bên phải có giá trị, chúng tôi coi trọng các mục bên trái hơn." Các mục bên phải không bị loại bỏ.

> [!question]- Tự kiểm tra — hai cách tiếp cận
> - Nêu hai phương pháp hướng kế hoạch và hai phương pháp agile. *Thác nước, RUP (hướng kế hoạch); Scrum, XP (agile) (S8).*
> - Tuyên ngôn Agile có nói tài liệu là vô giá trị không? *Không: nó coi trọng phần mềm chạy được **hơn** tài liệu đầy đủ; các mục bên phải vẫn có giá trị (S7).*

## 2. Phổ lập kế hoạch

Boehm đặt các mô hình quy trình trên một **phổ (spectrum)** từ rất ít kế hoạch tới kế hoạch rất cứng nhắc (S10): **hackers** → **XP** → **adaptive software development** → … → **mô hình mốc theo rủi ro (milestone risk-driven)** → **mô hình mốc theo kế hoạch (milestone plan-driven)** → … → **hợp đồng sắt (ironbound contract)**. Các phương pháp agile nằm về bên trái, các phương pháp hướng kế hoạch (kể cả Software CMM và CMMI) nằm về bên phải. Ý chính là "agile hay hướng kế hoạch" là một dải liên tục, không phải hai chiếc hộp tách biệt.

## 3. Phương pháp hướng kế hoạch và vòng đời

**Phương pháp hướng kế hoạch** là các cách tiếp cận có cấu trúc được dẫn dắt bởi kế hoạch; chúng còn được gọi là phương pháp **có kỷ luật** hay **truyền thống**, và dựa vào tài liệu (S12).

Một quy trình có bốn loại thành phần (S13):

| Thành phần | Ví dụ |
| --- | --- |
| Hoạt động | đặc tả, thiết kế, lập trình, thẩm định, tiến hóa |
| Sản phẩm trung gian (artifact) | tài liệu yêu cầu, mô hình thiết kế, mã nguồn, ca kiểm thử, hướng dẫn sử dụng |
| Vai trò | product owner, lập trình viên, kiểm thử viên, kiến trúc sư, quản lý dự án |
| Công cụ và kỹ thuật | IDE, Git, công cụ theo dõi issue, CI/CD, mô hình hóa UML, công cụ review code |

Vì sao quy trình quan trọng (S14): nhất quán (kết quả lặp lại được, dự đoán được), dự đoán được (ước lượng phạm vi, chi phí, tiến độ), đảm bảo chất lượng (kiểm thử có hệ thống, phát hiện lỗi sớm), giao tiếp (từ vựng chung) và cải tiến (đo được, tinh chỉnh được). Một quy trình tốt thì dễ hiểu, dễ quan sát (tạo ra sản phẩm cụ thể), được công cụ hỗ trợ, được kỹ sư chấp nhận, tin cậy (tránh hoặc bắt lỗi sớm) và dễ bảo trì (thích ứng khi yêu cầu thay đổi).

**Vòng đời phát triển phần mềm (SDLC)** có bảy giai đoạn cốt lõi chung cho hầu hết các mô hình (S15):

1. **Lập kế hoạch**: phạm vi, tính khả thi, nguồn lực, tiến độ, rủi ro.
2. **Yêu cầu**: nhu cầu các bên liên quan, yêu cầu chức năng và phi chức năng, đặc tả yêu cầu phần mềm.
3. **Thiết kế**: kiến trúc, mô hình dữ liệu, thiết kế giao diện.
4. **Cài đặt**: mã nguồn, kiểm thử đơn vị, quản lý phiên bản.
5. **Kiểm thử**: kiểm thử đơn vị, hệ thống và chấp nhận.
6. **Triển khai**: phát hành và cài đặt, đào tạo người dùng, vận hành chính thức.
7. **Bảo trì**: sửa lỗi, cải tiến, thay đổi thích ứng.

## 4. Mô hình thác nước

**Mô hình thác nước** chạy năm giai đoạn theo thứ tự **tuyến tính, tuần tự**, có cấu trúc rõ ràng (S17–S18):

```mermaid
flowchart TD
  R[Requirements definition] --> D[System and software design]
  D --> I[Implementation and unit testing]
  I --> T[Integration and system testing]
  T --> O[Operation and maintenance]
```

Các quy tắc (S19):

- hai giai đoạn không thực hiện cùng lúc; việc phát triển không bắt đầu cho tới khi yêu cầu được **chốt (baselined)** (thống nhất và cố định làm cơ sở cho các bước sau);
- mỗi giai đoạn phải xong trước khi sang giai đoạn kế; một giai đoạn hoàn thành khi thỏa một tập tiêu chí, kiểm bằng danh sách kiểm tra;
- có thể quay lại giai đoạn trước (nhưng tốn kém).

Mỗi giai đoạn có hoạt động và sản phẩm riêng (S20–S24):

| Giai đoạn | Hoạt động chính | Sản phẩm chính | Bắt đầu |
| --- | --- | --- | --- |
| Xác định yêu cầu | phỏng vấn và hội thảo, nghiên cứu khả thi, yêu cầu chức năng và phi chức năng | Đặc tả yêu cầu phần mềm (SRS), báo cáo khả thi, use case / user story, chữ ký chấp nhận | khi khởi động dự án |
| Thiết kế hệ thống và phần mềm | kiến trúc, lược đồ cơ sở dữ liệu và mô hình ER, wireframe giao diện, hợp đồng API | Tài liệu thiết kế hệ thống (SDD), lược đồ, wireframe, sơ đồ kiến trúc | sau khi yêu cầu được ký duyệt |
| Cài đặt và kiểm thử đơn vị | lập trình từng mô-đun, review code, kiểm thử đơn vị, quản lý phiên bản và CI | mã nguồn, kết quả kiểm thử đơn vị, báo cáo review, bản build | sau khi thiết kế được duyệt |
| Tích hợp và kiểm thử hệ thống | kiểm thử tích hợp và giao diện, kiểm thử hệ thống và hồi quy, kiểm thử hiệu năng và bảo mật, kiểm thử chấp nhận người dùng (UAT) | báo cáo kiểm thử, nhật ký lỗi, kết quả đo hiệu năng, chữ ký UAT | sau khi kiểm thử đơn vị đạt |
| Vận hành và bảo trì | triển khai, đào tạo người dùng, giám sát và vá lỗi, cải tiến | hệ thống chạy thật, hướng dẫn sử dụng, nhật ký bảo trì, các bản vá | sau khi UAT được ký |

**Ưu điểm và hạn chế** (S25):

| Ưu điểm | Hạn chế |
| --- | --- |
| dễ hiểu và dễ quản lý | chưa có phần mềm chạy được cho tới muộn |
| dấu vết tài liệu đầy đủ (tuân thủ, hướng dẫn người mới) | tốn kém khi có thay đổi; thay đổi muộn phải quay lại nhiều giai đoạn |
| mốc rõ ràng, dễ báo cáo tiến độ | rủi ro dồn về cuối; lỗi tích hợp phát hiện muộn |
| hợp với hợp đồng phạm vi cố định; chi phí và tiến độ dự đoán được | không hợp với yêu cầu chưa chắc chắn |
| dễ quản lý phụ thuộc | khách hàng ít tham gia (chỉ đầu và cuối) |

**Khi nào dùng thác nước:** dự án có **yêu cầu ổn định, rõ ràng** (S26).

> [!note] Bổ sung — vì sao thay đổi muộn lan rộng
> Đổi một yêu cầu sau khi đã cài đặt có thể buộc phải sửa đặc tả, thiết kế, code và test. Vấn đề nằm ở chuỗi phụ thuộc và công làm lại, không phải ở một quy tắc cấm thay đổi.

> [!question]- Tự kiểm tra — thác nước
> - Sắp xếp năm giai đoạn của thác nước theo thứ tự. *Xác định yêu cầu, thiết kế hệ thống và phần mềm, cài đặt và kiểm thử đơn vị, tích hợp và kiểm thử hệ thống, vận hành và bảo trì (S18).*
> - Tài liệu nào kết thúc giai đoạn yêu cầu, tài liệu nào kết thúc giai đoạn thiết kế? *SRS; Tài liệu thiết kế hệ thống (SDD) (S20–S21).*
> - Nêu hai hạn chế của thác nước và tình huống phù hợp với nó. *Có phần mềm chạy được muộn; thay đổi tốn kém; hợp với yêu cầu ổn định, rõ ràng (S25–S26).*

## 5. Phát triển lặp và tăng dần

Trong **phát triển lặp (iterative)**, dự án được chia thành nhiều **vòng lặp (iteration)**, mỗi vòng gồm nhiều hoạt động (S28). Trong **phát triển tăng dần (incremental)**, việc phát triển và bàn giao được chia thành các **phần tăng (increment)**, mỗi phần mang một phần chức năng; yêu cầu được **xếp ưu tiên** và những yêu cầu ưu tiên cao nhất được làm trước (S29). Luồng công việc (S30): xác định và xếp ưu tiên yêu cầu → gán vào các phần tăng → thiết kế kiến trúc hệ thống → với mỗi phần tăng: phát triển, thẩm định, tích hợp, thẩm định hệ thống → sản phẩm cuối.

Ưu điểm, theo cách slide sắp xếp trên lưới tác động/ưu tiên (S31): **kiểm thử theo ưu tiên** (yêu cầu quan trọng được kiểm thử kỹ nhất), **phản hồi sớm từ bản mẫu** (định hình các yêu cầu ưu tiên cao), **sớm có chức năng dùng được** và **giảm rủi ro thất bại dự án**.

> [!note] Bổ sung — một chức năng, hai chiều
> Giao chức năng tìm kiếm trước, đánh dấu (bookmark) sau là **tăng dần**. Sửa lại tìm kiếm sau khi quan sát người dùng thử là **lặp**. Một dự án có thể làm cả hai; chỉ lặp lại các buổi họp thì không tạo ra phần tăng dùng được.

> [!question]- Tự kiểm tra — tăng dần
> Yêu cầu nào đưa vào phần tăng đầu tiên, và vì sao? *Những yêu cầu ưu tiên cao nhất, để chúng được giao sớm và được kiểm thử nhiều nhất (S29, S31).*

## 6. Mô hình xoắn ốc

**Mô hình xoắn ốc** (Boehm) lặp một vòng gồm bốn góc phần tư (S33):

1. **Đặt mục tiêu**: xác định mục tiêu của giai đoạn này.
2. **Đánh giá rủi ro**: nhận diện và giảm thiểu các rủi ro tiềm ẩn.
3. **Phát triển và thẩm định**: phát triển và thẩm định các thành phần hệ thống.
4. **Lập kế hoạch**: xem lại và lập kế hoạch cho vòng sau.

Đặc điểm (S34): **đánh giá rủi ro** ở trung tâm (liên tục đánh giá và giảm thiểu rủi ro), **các giai đoạn lặp** (mỗi vòng xoắn là một giai đoạn dự án) và **cấu trúc linh hoạt** (không có giai đoạn cố định). Ưu điểm (S35): quản lý rủi ro, phát triển lặp (tinh chỉnh yêu cầu và giải pháp), linh hoạt về yêu cầu, phát hiện lỗi sớm, và hỗ trợ làm bản mẫu.

> [!note] Bổ sung — tìm hiểu phần chưa chắc chắn trước
> Nếu thời gian phản hồi của một dịch vụ tìm kiếm chưa chắc chắn, một bản mẫu nhỏ về hiệu năng có thể định hướng kiến trúc trước khi làm toàn bộ giao diện. Bản mẫu trả lời một câu hỏi về rủi ro; nó không cần là phần mềm chạy thật.

## 7. Rational Unified Process (RUP)

**RUP** là một mô hình quy trình của Rational Software (nay là IBM Rational) (S37). Nó được mô tả từ ba **góc nhìn**: **động** (các giai đoạn theo thời gian), **tĩnh** (các hoạt động quy trình, gom thành luồng công việc) và **thực hành** (các thực hành tốt) (S37–S38).

**Bốn giai đoạn** (S38–S39):

| Giai đoạn | Mục tiêu | Số vòng lặp điển hình (S40) |
| --- | --- | --- |
| **Khởi đầu (Inception)** | xác lập lý do kinh doanh cho hệ thống | 1–2 |
| **Làm rõ (Elaboration)** | hiểu miền bài toán và kiến trúc hệ thống | 1–3 |
| **Xây dựng (Construction)** | thiết kế hệ thống, lập trình và kiểm thử | 2–3 |
| **Chuyển giao (Transition)** | triển khai hệ thống vào môi trường vận hành | 2–3 |

Mỗi giai đoạn chia thành các **vòng lặp**; mỗi vòng lặp là một chu trình thác nước nhỏ (yêu cầu, phân tích và thiết kế, cài đặt, kiểm thử, triển khai) có tiêu chí vào và ra (điểm kiểm tra), và hoàn thành khi các điểm kiểm tra được thỏa (S40).

**Luồng công việc (workflow)** (S41–S42): mô hình hóa nghiệp vụ (use case nghiệp vụ), yêu cầu (đặc tả, mô hình use case), phân tích và thiết kế (kiến trúc và các góc nhìn: use case, thiết kế, tiến trình, cài đặt, triển khai), cài đặt, kiểm thử (kiểm chứng và thẩm định theo yêu cầu), triển khai, quản lý cấu hình và thay đổi, quản lý dự án, và môi trường (công cụ, quy trình và phần cứng cho nhóm).

**Thực hành tốt** (S43): phát triển lặp; quản lý yêu cầu; dùng kiến trúc dựa trên thành phần; mô hình hóa trực quan (UML); kiểm chứng chất lượng phần mềm; kiểm soát thay đổi; phát triển dẫn dắt bởi use case; dùng công cụ.

> [!question]- Tự kiểm tra — RUP
> - Nêu bốn giai đoạn của RUP theo thứ tự, mỗi giai đoạn một mục tiêu. *Khởi đầu (lý do kinh doanh), làm rõ (miền bài toán và kiến trúc), xây dựng (thiết kế, code, kiểm thử), chuyển giao (triển khai) (S39).*
> - RUP và thác nước liên hệ thế nào? *Mỗi vòng lặp của RUP giống một chu trình thác nước nhỏ, nhưng RUP lặp nhiều vòng trong mọi giai đoạn (S40).*

## 8. CMMI

**CMMI** (Capability Maturity Model Integration), của Viện Software Engineering thuộc Đại học Carnegie Mellon, là một khung đánh giá **mức độ trưởng thành** của quy trình phần mềm và hệ thống (S45). Nó hướng tới hỗ trợ các xu hướng hiện nay: hệ thống kết nối, yêu cầu thay đổi nhanh, quy trình thích ứng, yêu cầu/kiến trúc/phát triển làm song song, cộng tác (S45).

**Các thành phần mô hình** (S46–S48):

| Thành phần | Tính chất | Ý nghĩa |
| --- | --- | --- |
| Vùng quy trình (process area) | — | một cụm thực hành liên quan cùng thỏa một tập mục tiêu |
| Mục tiêu chung / riêng (generic / specific goal) | bắt buộc (required) | các đặc điểm phải có (cho mọi vùng / cho vùng này) |
| Thực hành chung / riêng (generic / specific practice) | kỳ vọng (expected) | các thực hành được coi là quan trọng để đạt mục tiêu |
| Sản phẩm công việc điển hình, thực hành con, diễn giải | tham khảo (informative) | các sản phẩm tạo ra; hướng dẫn cách thực hiện |

**Các mức trưởng thành** (biểu diễn theo bậc) (S49):

| Mức | Tên | Ví dụ vùng quy trình |
| --- | --- | --- |
| 5 | Tối ưu (Optimizing) | phân tích và giải quyết nguyên nhân; đổi mới và triển khai trong tổ chức |
| 4 | Quản lý định lượng (Quantitatively managed) | quản lý dự án định lượng; hiệu năng quy trình của tổ chức |
| 3 | Được định nghĩa (Defined) | phát triển yêu cầu, giải pháp kỹ thuật, tích hợp sản phẩm, kiểm chứng, thẩm định, quản lý rủi ro, định nghĩa quy trình và đào tạo trong tổ chức, quản lý dự án tích hợp, phân tích quyết định |
| 2 | Được quản lý (Managed) | quản lý yêu cầu, lập kế hoạch dự án, giám sát và kiểm soát dự án, quản lý cấu hình, đảm bảo chất lượng quy trình và sản phẩm, quản lý thỏa thuận nhà cung cấp, đo lường và phân tích |
| 1 | Được thực hiện (Performed) | (không có vùng quy trình) |

> [!question]- Tự kiểm tra — CMMI
> - Thành phần nào của CMMI là bắt buộc, thành phần nào là kỳ vọng? *Mục tiêu là bắt buộc; thực hành là kỳ vọng; sản phẩm công việc và thực hành con chỉ để tham khảo (S46–S48).*
> - Quản lý yêu cầu và lập kế hoạch dự án xuất hiện ở mức nào? Kiểm chứng và thẩm định? *Mức 2 (Được quản lý); mức 3 (Được định nghĩa) (S49).*

## 9. Ưu, nhược điểm và ma trận RACI

**Phương pháp hướng kế hoạch** (S50–S51):

| Ưu điểm | Nhược điểm |
| --- | --- |
| độ đảm bảo cao; hợp với hệ thống an toàn trọng yếu | gánh nặng tài liệu |
| hợp với hệ thống lớn | tài liệu trở nên lỗi thời và vô dụng |
| tài liệu giúp đào tạo nhân sự mới | cứng nhắc với thay đổi |
| quy trình rõ ràng giúp mọi người làm theo cách đã thống nhất | có thể cản trở đổi mới; kỹ sư không thích viết tài liệu |

Một **ma trận RACI** làm rõ ai làm gì cho mỗi công việc hay sản phẩm (S53):

- **R**esponsible (thực hiện): người làm việc đó;
- **A**ccountable (chịu trách nhiệm cuối cùng): sở hữu kết quả và ký duyệt;
- **C**onsulted (được tham vấn): đóng góp ý kiến (giao tiếp hai chiều);
- **I**nformed (được thông báo): được cập nhật (một chiều).

Quy tắc: mỗi công việc có **đúng một** người Accountable; quá nhiều người Consulted làm chậm quyết định. Lợi ích: không nhầm lẫn hay trùng lặp công sức, quyết định và giao tiếp nhanh hơn (S53).

> [!note] Bổ sung — một ví dụ vai trò nhỏ
> Khi review một kế hoạch kiểm thử, kiểm thử viên có thể là Responsible, trưởng nhóm kiểm thử là Accountable, lập trình viên là Consulted và product owner là Informed. Một người có thể giữ nhiều vai trò ở các công việc khác nhau.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Quy trình và mô hình quy trình**; bốn hoạt động chung (S3–S4).
> - **Hướng kế hoạch và agile**: đặc điểm và ví dụ; **bốn giá trị của Tuyên ngôn Agile** (S5–S8).
> - **Phổ lập kế hoạch** (S10).
> - **Bảy giai đoạn SDLC** (S15).
> - **Thác nước**: thứ tự giai đoạn, quy tắc, sản phẩm (SRS, SDD, chữ ký UAT), ưu và hạn chế, khi nào dùng (S17–S26).
> - **Phát triển lặp và tăng dần**, ưu điểm của bàn giao tăng dần (S28–S31).
> - **Xoắn ốc**: bốn góc phần tư, rủi ro ở trung tâm (S33–S35).
> - **RUP**: ba góc nhìn, bốn giai đoạn và mục tiêu, vòng lặp, luồng công việc, thực hành tốt (S37–S43).
> - **CMMI**: các thành phần (bắt buộc / kỳ vọng / tham khảo) và năm mức trưởng thành (S45–S49).
> - **RACI**: bốn vai trò và quy tắc "đúng một Accountable" (S53).
> - Các phép so sánh như **thác nước và xoắn ốc**, **thác nước và RUP** (S52).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Agile không bác bỏ kế hoạch hay tài liệu**; nó coi trọng những thứ khác hơn (S7).
- **Lặp không tự động là tăng dần**: làm lại công việc không giống với giao thêm chức năng dùng được (S28–S29).
- **Thác nước cho phép quay lại**, nhưng thay đổi muộn rất tốn kém (S19, S25).
- **Mô hình xoắn ốc được dẫn dắt bởi rủi ro**, không bởi một chuỗi giai đoạn cố định (S33–S34).
- **RUP không phải thác nước**: nó lặp trong từng giai đoạn trong bốn giai đoạn (S40).
- **Mức CMMI mô tả độ trưởng thành quy trình của tổ chức**, không phải chất lượng của một sản phẩm (S45, S49).
- **Responsible ≠ Accountable**: người Responsible làm việc; người Accountable duy nhất sở hữu kết quả (S53).

## Tóm tắt

| Mô hình | Ý chính | Phù hợp nhất cho | Slide |
| --- | --- | --- | --- |
| Thác nước | các giai đoạn tuyến tính, mỗi giai đoạn làm xong và ký duyệt | yêu cầu ổn định, rõ ràng | S17–S26 |
| Tăng dần | giao từng phần đã xếp ưu tiên | sớm có giá trị, ưu tiên thay đổi | S28–S31 |
| Xoắn ốc | các vòng mục tiêu, rủi ro, phát triển, kế hoạch | dự án rủi ro cao | S33–S35 |
| RUP | bốn giai đoạn có vòng lặp, dẫn dắt bởi use case, lấy kiến trúc làm trung tâm | dự án hướng đối tượng lớn | S37–S43 |
| CMMI | năm mức trưởng thành quy trình | cải tiến quy trình của tổ chức | S45–S49 |
| Agile (xem trước) | bốn giá trị, quy trình nhẹ | yêu cầu chưa chắc chắn, hay thay đổi | S5–S8 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **plan-driven method** (phương pháp hướng kế hoạch) | quy trình có kỷ luật với thứ tự định sẵn trong kế hoạch và tài liệu |
| **agile method** (phương pháp agile) | quy trình nhẹ theo Tuyên ngôn Agile |
| **baseline** (chốt) | phiên bản yêu cầu đã thống nhất, làm cơ sở cho công việc sau |
| **SRS** | Software Requirements Specification: tài liệu đặc tả yêu cầu |
| **SDD** | System Design Document: tài liệu thiết kế hệ thống |
| **UAT** | kiểm thử chấp nhận người dùng: người dùng kiểm tra hệ thống trước khi phát hành |
| **iteration / increment** (vòng lặp / phần tăng) | một chu kỳ công việc lặp lại / một phần chức năng được giao |
| **spiral model** (mô hình xoắn ốc) | vòng lặp theo rủi ro: đặt mục tiêu, đánh giá rủi ro, phát triển, lập kế hoạch |
| **RUP** | Rational Unified Process: khởi đầu, làm rõ, xây dựng, chuyển giao |
| **CMMI** | khung xếp mức trưởng thành quy trình từ 1 tới 5 |
| **RACI** | Responsible, Accountable, Consulted, Informed |

## Câu hỏi ôn tập

1. Một quy trình phần mềm trả lời những câu hỏi nào, và bốn hoạt động chung của nó là gì?
2. Phát biểu bốn giá trị của Tuyên ngôn Agile.
3. Liệt kê các giai đoạn của thác nước và một sản phẩm của mỗi giai đoạn.
4. Nêu ba ưu điểm và ba hạn chế của thác nước. Khi nào nên dùng nó?
5. Giải thích sự khác nhau giữa phát triển lặp và tăng dần.
6. Mô tả bốn góc phần tư của mô hình xoắn ốc. Nó khác thác nước ở đâu?
7. Nêu ba góc nhìn và bốn giai đoạn của RUP. Mỗi giai đoạn thường có bao nhiêu vòng lặp?
8. Thành phần nào của CMMI là bắt buộc, kỳ vọng và tham khảo? Nêu năm mức trưởng thành.
9. Giải thích bốn vai trò RACI và quy tắc về Accountable.
10. So sánh thác nước và RUP.

> [!question]- Đáp án ngắn
> 1. Làm gì, ai làm, khi nào, như thế nào; đặc tả, phát triển, thẩm định, tiến hóa (S3).
> 2. Cá nhân và sự tương tác hơn quy trình và công cụ; phần mềm chạy được hơn tài liệu đầy đủ; cộng tác với khách hàng hơn đàm phán hợp đồng; phản hồi với thay đổi hơn làm theo kế hoạch (S7).
> 3. Yêu cầu (SRS), thiết kế (SDD), cài đặt và kiểm thử đơn vị (mã nguồn, kết quả kiểm thử đơn vị), tích hợp và kiểm thử hệ thống (báo cáo kiểm thử, chữ ký UAT), vận hành và bảo trì (hệ thống chạy thật, bản vá) (S20–S24).
> 4. Ưu: đơn giản, có tài liệu, mốc rõ ràng (cũng như chi phí dự đoán được, dễ quản lý phụ thuộc). Hạn chế: phần mềm chạy được đến muộn, thay đổi tốn kém, rủi ro dồn về cuối (cũng như không hợp với yêu cầu chưa chắc chắn, khách hàng ít tham gia). Dùng khi yêu cầu ổn định, rõ ràng (S25–S26).
> 5. Lặp: lặp lại các chu kỳ hoạt động để tinh chỉnh sản phẩm; tăng dần: giao chức năng theo từng phần, ưu tiên cao trước (S28–S29).
> 6. Đặt mục tiêu, đánh giá rủi ro, phát triển và thẩm định, lập kế hoạch; nó được dẫn dắt bởi rủi ro và không có giai đoạn cố định (S33–S34).
> 7. Động, tĩnh, thực hành; khởi đầu 1–2, làm rõ 1–3, xây dựng 2–3, chuyển giao 2–3 (S37–S40).
> 8. Mục tiêu bắt buộc, thực hành kỳ vọng, sản phẩm công việc và thực hành con tham khảo; 1 Được thực hiện, 2 Được quản lý, 3 Được định nghĩa, 4 Quản lý định lượng, 5 Tối ưu (S46–S49).
> 9. Responsible làm việc, Accountable sở hữu và ký duyệt, Consulted góp ý, Informed được cập nhật; đúng một Accountable cho mỗi công việc (S53).
> 10. Cả hai đều hướng kế hoạch; thác nước chạy mỗi giai đoạn một lần theo thứ tự, còn bốn giai đoạn của RUP mỗi giai đoạn chứa các vòng lặp là những chu trình thác nước nhỏ, nên phản hồi đến sớm hơn (S18, S40).

## Tài liệu tham khảo

- Slide bài giảng: `Software Processes (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 2.
- Barry Boehm, "Get Ready for Agile Methods, with Care", *IEEE Computer*, 2002 (planning spectrum).

[[vi/Library/software-engineering/introduction|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/project-management|Bài tiếp]]
