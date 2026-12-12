---
title: Bài 9 — Kiểm thử phần mềm (Software Testing)
note_id: software-engineering-software-testing
lang: vi
type: article
order: 9
sources:
  - Software Testing (local teaching source) (slides 1–109)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 8; ISTQB Certified Tester Foundation Level syllabus v4.0
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: 0652205b0a2d
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Software Testing (local teaching source)` (109 slide; chân trang cuối ghi "Lecture 10", tên tệp là LN09). **(S56)** nghĩa là "slide 56". Lab 1 và 2 (S68–S69, S96–S98) và các bài tập đồ án (S107) được mô tả nhưng không giải; bài tập tính độ bao phủ trên lớp (S57) đã được giải trên slide và được thảo luận ở đây.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide; ví dụ Python đã được chạy và kết quả thật được hiển thị. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/verification-and-validation|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/agile-methods|Bài tiếp]]

## Vì sao bài này quan trọng

[[vi/Library/software-engineering/verification-and-validation|Bài 8]] nói rằng kiểm thử có thể cho thấy lỗi tồn tại nhưng không bao giờ chứng minh được lỗi không tồn tại. Vì không thể thử mọi đầu vào (chỉ hai số nguyên 32 bit đã cho khoảng $1.8 \times 10^{19}$ tổ hợp), kỹ năng thật sự là chọn **một ít ca kiểm thử có khả năng tìm ra lỗi cao**. Bài giảng dài này (109 slide, hai buổi) dạy kỹ năng đó: từ vựng (error, fault, failure), các **mức kiểm thử** (đơn vị, tích hợp, hệ thống, chấp nhận) và **loại kiểm thử** (chức năng, phi chức năng, hồi quy), cách viết một **ca kiểm thử (test case)**, các kỹ thuật **hộp đen** (phân hoạch tương đương, giá trị biên, bảng quyết định, chuyển trạng thái, pairwise) và **hộp trắng** (đồ thị luồng điều khiển, độ phức tạp cyclomatic, độ bao phủ câu lệnh/nhánh/MC/DC), rồi các framework kiểm thử đơn vị, TDD và BDD, kiểm thử đột biến, kiểm thử phi chức năng, kiểm thử có AI hỗ trợ, tự động hóa và quản lý kiểm thử. Đề thi thường yêu cầu tìm các phân hoạch và giá trị biên, lập bảng quyết định, vẽ đồ thị luồng điều khiển, tính V(G) và độ bao phủ, và phân loại một ca kiểm thử theo mức hay loại.

**Lộ trình.**

1. Nền tảng: vì sao kiểm thử, error/fault/failure, các nguyên lý, quy trình, kiểm thử trong vòng đời (§1).
2. Các mức và loại kiểm thử (§2).
3. Viết ca kiểm thử (§3).
4. Thiết kế kiểm thử hộp đen (§4).
5. Thiết kế kiểm thử hộp trắng và độ bao phủ (§5).
6. Kiểm thử đơn vị trong thực tế: xUnit, TDD, BDD (§6).
7. Bộ kiểm thử đã đủ tốt chưa? Kiểm thử đột biến, test chập chờn, test smell (§7).
8. Kiểm thử phi chức năng (§8).
9. AI cho kiểm thử phần mềm (§9).
10. Tự động hóa kiểm thử (§10).
11. Quản lý kiểm thử (§11).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/verification-and-validation|Bài 8]] (V&V, tĩnh và động) và [[vi/Library/software-engineering/requirements-engineering|Bài 5]] (use case và các luồng). Ở §5 bạn cần đọc được code `if`/`while` đơn giản.

## 1. Nền tảng

### 1.1 Vì sao kiểm thử, và tìm gì

Lỗi phát hiện muộn rất đắt: các hệ số minh họa trên slide tăng từ 1× (yêu cầu) lên khoảng 100× (vận hành thật); kiểm thử không đầy đủ được ước tính gây thiệt hại 59,5 tỉ USD mỗi năm cho kinh tế Mỹ (NIST, 2002), và chất lượng phần mềm kém là 2,41 nghìn tỉ USD năm 2022 (CISQ) (S4). Bài học: **tìm lỗi sớm**.

Ba từ cần phân biệt (S5):

| Thuật ngữ | Ý nghĩa | Ví dụ (S5) |
| --- | --- | --- |
| **Error (sai lầm)** | một hành động của con người tạo ra kết quả sai | lập trình viên đọc nhầm "từ 18 tuổi trở lên" thành "trên 18 tuổi" |
| **Fault (khiếm khuyết, lỗi, bug)** | một khiếm khuyết trong sản phẩm (code, thiết kế, yêu cầu) | `if (age > 18) allowPurchase();` |
| **Failure (hỏng hóc)** | hệ thống lệch khỏi hành vi mong đợi khi chạy | một khách hàng 18 tuổi bị từ chối khi thanh toán |

Không phải fault nào cũng gây failure: đoạn code lỗi phải được chạy với đầu vào kích hoạt (ở đây, đúng 18). Failure cũng có thể đến từ môi trường (phần cứng, cấu hình, mạng). **Gỡ lỗi** loại bỏ fault; phân tích nguyên nhân gốc tìm error đằng sau nó (S5).

Kiểm chứng hỏi "có làm sản phẩm đúng cách không?" (tuân thủ đặc tả: review, phân tích tĩnh, kiểm thử đơn vị và tích hợp); thẩm định hỏi "có làm đúng sản phẩm không?" (nhu cầu thật: kiểm thử chấp nhận, khả dụng và beta, bản mẫu). Mức độ tin cậy cần có phụ thuộc vào mục đích phần mềm, kỳ vọng người dùng và thị trường (S6).

Hai mục tiêu (S7): **kiểm thử thẩm định** cho thấy phần mềm đáp ứng yêu cầu (ca kiểm thử phản ánh cách dùng mong đợi; thành công = nó chạy đúng); **kiểm thử tìm lỗi** phát hiện fault (ca kiểm thử có thể bất thường; thành công = nó **hỏng**). "Kiểm thử chương trình có thể dùng để cho thấy sự hiện diện của lỗi, nhưng không bao giờ cho thấy sự vắng mặt của chúng" (Dijkstra, 1970) (S7).

### 1.2 Bảy nguyên lý kiểm thử (ISTQB)

| # | Nguyên lý | Ý nghĩa (S8) |
| --- | --- | --- |
| 1 | Kiểm thử cho thấy lỗi tồn tại | nó giảm khả năng còn lỗi chưa phát hiện nhưng không chứng minh được là hết lỗi |
| 2 | Kiểm thử vét cạn là không thể | xếp ưu tiên bằng phân tích rủi ro và kỹ thuật thiết kế kiểm thử |
| 3 | Kiểm thử sớm tiết kiệm thời gian và tiền | shift left: review yêu cầu và code trước khi chạy gì cả |
| 4 | Lỗi tập trung thành cụm | một vài mô-đun thường chứa phần lớn lỗi |
| 5 | Test bị mòn | **nghịch lý thuốc trừ sâu**: lặp lại cùng các test thì tìm được ngày càng ít lỗi mới; hãy làm mới chúng |
| 6 | Kiểm thử phụ thuộc ngữ cảnh | một trò chơi di động và một máy tạo nhịp tim cần kiểm thử rất khác nhau |
| 7 | Ngụy biện không có lỗi | phần mềm không lỗi nhưng không đáp ứng nhu cầu người dùng vẫn là thất bại |

**Kiểm thử vét cạn là không thể** (S9): `int add(int a, int b)` với hai đầu vào 32 bit có $2^{64} \approx 1.8 \times 10^{19}$ tổ hợp; với một tỉ test mỗi giây thì mất khoảng **585 năm**. Vì vậy cần một **chính sách kiểm thử**, ví dụ kiểm thử mọi chức năng trong menu, các tổ hợp chức năng trong cùng menu, và mọi chức năng nhập liệu với đầu vào đúng và sai; cộng thêm ưu tiên theo rủi ro và mục tiêu độ bao phủ như ≥ 80% bao phủ nhánh cho các mô-đun lõi (S9).

### 1.3 Quy trình kiểm thử và vòng đời

Quy trình cơ bản (S10): thiết kế ca kiểm thử → chuẩn bị dữ liệu kiểm thử → chạy chương trình với dữ liệu → so sánh kết quả với ca kiểm thử → báo cáo kiểm thử. Các nhóm hoạt động của ISTQB: **lập kế hoạch**, **giám sát và kiểm soát**, **phân tích** ("kiểm thử cái gì": điều kiện kiểm thử), **thiết kế** ("kiểm thử thế nào": ca kiểm thử), **cài đặt** (dữ liệu, script, môi trường), **thực thi**, **kết thúc** (S10).

**Mô hình chữ V** ghép mỗi giai đoạn phát triển với một mức kiểm thử và kế hoạch của nó (S11):

```mermaid
flowchart LR
  R[Requirements] -. acceptance test plan .-> AT[Acceptance testing]
  SD[System design] -. system test plan .-> ST[System testing]
  AD[Architecture design] -. integration test plan .-> IT[Integration testing]
  MD[Module design] -. unit test design .-> UT[Unit testing]
  R --> SD --> AD --> MD --> C[Coding] --> UT --> IT --> ST --> AT
```

Trong **Agile và DevOps** (S12): **shift left** tìm lỗi sớm hơn (review user story xem có kiểm thử được không, TDD/BDD, phân tích tĩnh trong IDE, kiểm thử đơn vị và API ở mỗi commit); kiểm thử agile là trách nhiệm của cả nhóm trong mỗi sprint, và "xong" bao gồm các test tự động đều qua; **shift right** học từ môi trường thật (giám sát, phát hành canary, feature flag, A/B test, chaos engineering). **Kiểm thử liên tục** (S13) chạy kiểm thử đơn vị và phân tích tĩnh khi phát triển, kiểm thử tích hợp/API, hồi quy và cổng độ bao phủ trong CI, kiểm thử hệ thống/E2E, hiệu năng, bảo mật và UAT ở staging, và smoke test cùng giám sát ở môi trường thật; mỗi mũi tên là một **cổng chất lượng (quality gate)**.

> [!question]- Tự kiểm tra — nền tảng
> - Trong ví dụ S5, đâu là error, đâu là fault, đâu là failure? *Đọc nhầm "từ 18 trở lên" (error); `age > 18` (fault); người 18 tuổi bị từ chối (failure).*
> - Một test tìm lỗi "thành công" khi…? *Nó làm hệ thống hành xử sai, để lộ một fault (S7).*
> - Nghịch lý thuốc trừ sâu là gì? *Lặp lại cùng các test thì tìm được ngày càng ít lỗi mới, nên phải làm mới test (S8).*
> - Mô hình chữ V ghép yêu cầu với mức kiểm thử nào? Thiết kế mô-đun với mức nào? *Kiểm thử chấp nhận; kiểm thử đơn vị (S11).*

## 2. Các mức và loại kiểm thử

### 2.1 Các mức

| Mức | Đối tượng kiểm thử | Cơ sở kiểm thử | Thường do ai | Lỗi điển hình |
| --- | --- | --- | --- | --- |
| **Đơn vị / thành phần** | hàm, phương thức, lớp, mô-đun | thiết kế chi tiết, code | lập trình viên | lỗi logic, tính sai, trường hợp chưa xử lý |
| **Tích hợp** | giao diện và tương tác | kiến trúc, đặc tả giao diện, sơ đồ tuần tự | lập trình viên / kiểm thử viên | giao diện không khớp, sai định dạng dữ liệu, vấn đề thời gian |
| **Hệ thống** | toàn bộ hệ thống đã tích hợp | yêu cầu, use case, đặc tả hệ thống | nhóm kiểm thử độc lập | chức năng thiếu hoặc sai, hỏng phi chức năng |
| **Chấp nhận** | hệ thống trong bối cảnh kinh doanh | nhu cầu người dùng, quy trình nghiệp vụ, hợp đồng, quy định | khách hàng / người dùng | không hợp nhu cầu kinh doanh hay quy định |

Mỗi mức bắt được những lỗi mà các mức khác kém phát hiện (S15).

**Kiểm thử đơn vị** kiểm thử từng thành phần riêng lẻ, thường do chính tác giả làm (S16): từng hàm, lớp đối tượng (kiểm thử mọi thao tác, đặt và kiểm tra mọi thuộc tính, đi qua mọi trạng thái) và thành phần hợp thành (qua giao diện của nó). Test đơn vị tốt thì **cô lập** (test double thay thế phụ thuộc), **lặp lại được**, **tự kiểm tra** (có assertion), **tự động** và **nhanh** (S16).

**Kiểm thử giao diện** kiểm thử một thành phần hợp thành qua các giao diện của nó (S17). Các loại giao diện: tham số, bộ nhớ dùng chung, thủ tục (API), truyền thông điệp. Lỗi giao diện thường gặp: **dùng sai** (sai kiểu, thứ tự hay số lượng tham số), **hiểu sai** (giả định sai về bên được gọi), **thời gian** (bên tạo và bên dùng chạy ở tốc độ khác nhau) (S17).

**Chiến lược tích hợp** (S18–S19):

| Chiến lược | Ý tưởng | + | − |
| --- | --- | --- | --- |
| **Big-bang** | tích hợp mọi thứ một lần rồi kiểm thử | đơn giản; không cần stub hay driver | khó khoanh vùng lỗi; kiểm thử bắt đầu muộn |
| **Từ trên xuống** | dựng khung trước, thêm thành phần cấp dưới | sớm có khung chạy được; kiểm chứng kiến trúc sớm | cần nhiều stub; code cấp thấp được kiểm thử muộn |
| **Từ dưới lên** | tích hợp hạ tầng trước, thêm thành phần chức năng | các tiện ích cấp thấp được kiểm thử kỹ | cần driver; không có cái nhìn hệ thống tới cuối |

Một **stub** đứng thay cho thành phần (cấp dưới) được gọi; một **driver** gọi thành phần đang được kiểm thử (thay cho thành phần cấp trên) (S18). Trong tích hợp tăng dần, các test cũ được chạy lại mỗi khi thêm một thành phần (hồi quy) (S19).

**Kiểm thử hệ thống** tích hợp các thành phần thành một (hệ thống con) và tập trung vào tương tác và hành vi nổi lên, dùng use case và sơ đồ tuần tự; thường là hộp đen, hay do nhóm độc lập làm (S20). **Kiểm thử phát hành** kiểm thử một bản phát hành trước khi phân phối, để bên cung cấp tin rằng yêu cầu đã được đáp ứng; do một nhóm không tham gia phát triển làm (S20).

**Kiểm thử chấp nhận** (S21): **chấp nhận của người dùng (UAT)** (người dùng thật trong môi trường thực tế), **vận hành** (sao lưu, phục hồi, cài đặt, khôi phục thảm họa, quy trình bảo mật), **hợp đồng và quy định** (tiêu chí hợp đồng, luật và tiêu chuẩn), **alpha** (người dùng tại nơi phát triển) và **beta** (bản phát hành sớm trong môi trường của người dùng). Trong Agile, tiêu chí chấp nhận đi kèm user story (S21).

### 2.2 Các loại

**Kiểm thử chức năng** kiểm tra hệ thống làm gì (chức năng, quy tắc nghiệp vụ, kiểm tra đầu vào, API, luồng công việc). **Kiểm thử phi chức năng** kiểm tra nó làm tốt tới đâu (ISO/IEC 25010): hiệu năng, bảo mật, khả dụng, độ tin cậy, tương thích, quyền riêng tư (S22).

| | Hồi quy (regression) | Smoke | Sanity |
| --- | --- | --- | --- |
| Câu hỏi | thay đổi có làm hỏng thứ trước đây chạy được không? | bản build này có đủ ổn định để kiểm thử không? | bản sửa hay chức năng mới có chạy đúng không? |
| Phạm vi | rộng: cả bộ hoặc bộ chọn theo rủi ro | rộng nhưng nông: các đường quan trọng | hẹp: vùng vừa thay đổi |
| Khi nào | sau mỗi thay đổi, merge hay phát hành | mỗi bản build hay lần triển khai mới | sau một thay đổi nhỏ hay một bản sửa |
| Tự động | gần như luôn trong CI | tự động, vài phút | thường thủ công hoặc script nhỏ |

**Kiểm thử xác nhận (re-testing)** kiểm tra một lỗi cụ thể đã được sửa (S23).

> [!question]- Tự kiểm tra — câu hỏi nhanh của S24
> Mức hay loại kiểm thử nào? (1) Lập trình viên kiểm thử `calculateTax()` với cơ sở dữ liệu được thay bằng bản giả. (2) Sau triển khai, QA chạy 6 test đường quan trọng để quyết định có nên kiểm thử sâu hơn không. (3) Sau khi merge một nhánh, CI chạy toàn bộ bộ test tự động. (4) Một bản ứng dụng di động trước phát hành được gửi cho 500 người dùng tình nguyện. (5) Nhóm kiểm tra dịch vụ đơn hàng có gọi API thanh toán đúng không, với một stub cho ngân hàng. *(1) kiểm thử đơn vị với test double; (2) smoke test; (3) kiểm thử hồi quy; (4) kiểm thử beta (chấp nhận); (5) kiểm thử tích hợp / giao diện với stub (S16–S23).*

## 3. Viết ca kiểm thử

Các kỹ thuật thiết kế kiểm thử chia thành ba họ (S26): **hộp đen** (dựa trên đặc tả: phân hoạch tương đương, giá trị biên, bảng quyết định, đồ thị nhân–quả, chuyển trạng thái, pairwise, use case), **hộp trắng** (dựa trên cấu trúc: đồ thị luồng điều khiển, bao phủ câu lệnh/nhánh/điều kiện/MC/DC, kiểm thử đường đi, luồng dữ liệu) và **dựa trên kinh nghiệm** (đoán lỗi, kiểm thử khám phá, kiểm thử theo checklist). Chuỗi: cơ sở kiểm thử → điều kiện kiểm thử → ca kiểm thử → thủ tục/script kiểm thử → bộ kiểm thử (S26).

Một **kịch bản kiểm thử (test scenario)** là một "kiểm thử cái gì" ở mức cao (một mục tiêu người dùng); một **ca kiểm thử (test case)** là một tập cụ thể gồm tiền điều kiện, đầu vào, các bước và kết quả mong đợi để kiểm tra **một** điều kiện kiểm thử. Một kịch bản → nhiều ca kiểm thử; một ca kiểm thử → một kết luận (S27). Ví dụ kịch bản "đăng nhập cửa hàng": thông tin đúng, sai mật khẩu, để trống, tài khoản bị khóa, sai 3 lần (S27).

**Cấu trúc một ca kiểm thử** (S28): ID và tiêu đề, yêu cầu liên quan (truy vết), độ ưu tiên, **tiền điều kiện**, **dữ liệu kiểm thử**, **các bước**, **kết quả mong đợi**, **hậu điều kiện**, kết quả thực tế và trạng thái (pass / fail / blocked, kèm liên kết báo lỗi). **Viết kết quả mong đợi trước khi chạy test** (S28, S31).

Một **test oracle** là nguồn cho kết quả mong đợi (S29): đặc tả, một tham chiếu (phiên bản trước, cài đặt đáng tin, kết quả nền đã ghi), một tính chất hay bất biến (đầu ra đã sắp xếp thì có thứ tự và là hoán vị của đầu vào), oracle ngầm định (sập, ngoại lệ, quá thời gian luôn là failure), chuyên gia con người (chậm, đắt), hoặc một **quan hệ biến hình (metamorphic relation)** giữa các lần chạy (ví dụ sin(x) = sin(π − x)).

**Dữ liệu kiểm thử** (S30): giá trị hợp lệ từ mỗi phân hoạch hợp lệ, giá trị không hợp lệ cho mỗi phân hoạch không hợp lệ, giá trị biên và đặc biệt (0, −1, max, rỗng, null, chuỗi rất dài, Unicode tiếng Việt, emoji), dữ liệu khối lượng lớn, dữ liệu giống thật đã ẩn danh, bộ sinh dữ liệu tổng hợp. Quản lý phiên bản dữ liệu cùng test, đặt lại trạng thái trước mỗi test, giữ các test **độc lập** (S30). Kết luận là pass, fail, blocked hay not run; **hậu điều kiện** mô tả trạng thái mong đợi sau đó cùng việc dọn dẹp (S31).

**Bộ kiểm thử (test suite)** nhóm các ca kiểm thử theo mức, chức năng hay mục đích (smoke, hồi quy, chạy đêm); tag cho CI chọn tập con; fixture dùng chung phần chuẩn bị (S32). **Xếp ưu tiên** chạy trước những test dễ lộ lỗi quan trọng nhất: theo rủi ro (khả năng × tác động), mức quan trọng của yêu cầu, theo độ bao phủ, theo lịch sử, theo thay đổi (S33). **Từ use case tới test** (S34): mọi luồng chính, thay thế và ngoại lệ thành ít nhất một kịch bản; thông điệp cho thao tác, tham số cho đầu vào và đầu ra. Hướng dẫn (S35): ép mọi thông báo lỗi, làm tràn bộ đệm, lặp đầu vào, ép đầu ra không hợp lệ hay quá lớn/nhỏ; với dãy, thử một giá trị, các kích thước khác nhau, phần tử đầu/giữa/cuối và dãy rỗng.

## 4. Thiết kế kiểm thử hộp đen

**Kiểm thử hộp đen** rút ca kiểm thử **chỉ từ đặc tả**; không nhìn thấy code (S37). Mục tiêu là chọn đầu vào dễ rơi vào $I_e$, tập đầu vào gây hành vi bất thường, mà không phải thử mọi thứ (S37).

### 4.1 Phân hoạch tương đương (EP)

Chia đầu vào (và đầu ra) thành các lớp mà chương trình **hành xử như nhau** với mọi phần tử; một đại diện mỗi lớp là đủ (S38). Bao gồm phân hoạch **hợp lệ và không hợp lệ**; kết hợp tự do các phân hoạch hợp lệ, nhưng kiểm thử **từng phân hoạch không hợp lệ riêng** để tránh **che lỗi (fault masking)** (một lỗi che lỗi khác) (S38).

Ví dụ (S38): điểm thi, số nguyên 0–100:

| Phân hoạch | < 0 (không hợp lệ) | 0–49 (Fail) | 50–79 (Pass) | 80–100 (A) | > 100 (không hợp lệ) |
| --- | --- | --- | --- | --- | --- |
| Đại diện | −5 | 30 | 65 | 90 | 150 |

5 phân hoạch → 5 ca kiểm thử. Cũng phân hoạch chuỗi (rỗng, hợp lệ, quá dài), enum (mỗi giá trị cộng một giá trị lạ), boolean và tập hợp (S38).

Ví dụ (S39): một chương trình nhận **4 tới 10** đầu vào, mỗi đầu vào là **số nguyên năm chữ số từ 10.000 tới 99.999**. Phân hoạch số lượng đầu vào: < 4, 4–10, > 10 (giá trị thử 3, 4, 7, 10, 11); phân hoạch mỗi giá trị: < 10.000, 10.000–99.999, > 99.999 (giá trị thử 9.999, 10.000, 50.000, 99.999, 100.000).

### 4.2 Phân tích giá trị biên (BVA)

Lỗi **tập trung ở biên phân hoạch**: lệch một, `<` thay cho `≤`, giới hạn vòng lặp sai (S40). **BVA 2 giá trị** thử mỗi giá trị biên và giá trị gần nhất trong phân hoạch kề; **BVA 3 giá trị** thử giá trị biên và cả hai giá trị kề. BVA chỉ áp dụng cho phân hoạch có thứ tự (số, ngày, độ dài) (S40).

Ví dụ (S40): tuổi từ 18 tới 60 (tính cả hai đầu). 2 giá trị: **17, 18, 60, 61**; 3 giá trị thêm **19, 59**. Đoạn code lỗi `if (age > 18 && age <= 60)` **chỉ** lộ ra với tuổi = 18.

> [!example]- Ví dụ — phân hoạch và ca kiểm thử cho tìm kiếm nhị phân (S41–S42)
> Phân hoạch: tiền điều kiện thỏa hay không × khóa có trong mảng hay không; mảng một phần tử; mảng có số phần tử chẵn và lẻ; khóa ở vị trí đầu, giữa và cuối (S41). Ca kiểm thử (S42):
>
> | # | Mảng | Khóa | Mong đợi (Found, L) | Bao phủ |
> | --- | --- | --- | --- | --- |
> | 1 | 17 | 17 | true, 1 | một phần tử, có khóa |
> | 2 | 17 | 0 | false, ?? | một phần tử, không có khóa |
> | 3 | 17, 21, 23, 29 | 17 | true, 1 | độ dài chẵn, phần tử đầu |
> | 4 | 9, 16, 18, 30, 31, 41, 45 | 45 | true, 7 | độ dài lẻ, phần tử cuối |
> | 5 | 17, 18, 21, 23, 29, 38, 41 | 23 | true, 4 | độ dài lẻ, phần tử giữa |
> | 6 | 17, 18, 21, 23, 29, 33, 38 | 21 | true, 3 | khóa ngay dưới điểm giữa |
> | 7 | 12, 18, 21, 23, 32 | 23 | true, 4 | khóa ngay trên điểm giữa |
> | 8 | 21, 23, 29, 33, 38 | 25 | false, ?? | khóa không có trong mảng nhiều phần tử |
>
> Slide hỏi còn thiếu phân hoạch nào: ví dụ **tiền điều kiện không thỏa** (mảng rỗng), và mảng độ dài chẵn không chứa khóa.

### 4.3 Bảng quyết định và đồ thị nhân–quả

Một **bảng quyết định (decision table)** liệt kê các **điều kiện** (đầu vào) và **hành động** (đầu ra) theo hàng; mỗi cột là một **quy tắc**. $n$ điều kiện nhị phân cho $2^n$ tổ hợp; "–" (không quan tâm) gộp các quy tắc cùng hành động; viết ít nhất một test mỗi quy tắc; bảng còn làm lộ các quy tắc thiếu hay mâu thuẫn (S43).

Xét duyệt khoản vay (S43):

| | R1 | R2 | R3 | R4 | R5 |
| --- | --- | --- | --- | --- | --- |
| C1 Tuổi ≥ 18 | N | Y | Y | Y | Y |
| C2 Thu nhập ≥ 10 triệu/tháng | – | Y | Y | N | N |
| C3 Lịch sử tín dụng xấu | – | N | Y | N | Y |
| A1 Duyệt | | ✓ | | | |
| A2 Xem xét thủ công | | | ✓ | ✓ | |
| A3 Từ chối | ✓ | | | | ✓ |

8 tổ hợp → 5 quy tắc → 5 ca kiểm thử (R1 gộp 4 tổ hợp: dưới 18 tuổi luôn bị từ chối).

**Đồ thị nhân–quả (cause–effect graph)** (S44) vẽ nguyên nhân (điều kiện) và kết quả (hành động) nối bằng AND, OR, NOT, rồi rút ra bảng quyết định. Ví dụ của Myers: ký tự đầu phải là "A" hoặc "D" và ký tự thứ hai là chữ số → cập nhật tệp; ký tự đầu sai → thông báo X12; ký tự thứ hai sai → thông báo X13. Nguyên nhân C1 (đầu = A), C2 (đầu = D), C3 (thứ hai là chữ số); nút 11 = C1 ∨ C2; E1 = 11 ∧ C3; E2 = ¬11; E3 = ¬C3. Năm test: A5, D7 (cập nhật), B3 (X12), AX (X13), BX (X12 và X13).

### 4.4 Kiểm thử chuyển trạng thái

Mô hình hóa hệ thống bằng trạng thái và chuyển tiếp, rồi bao phủ chúng (S45): **mọi trạng thái**, **mọi chuyển tiếp** (mọi mũi tên hợp lệ, "0-switch"), **chuyển tiếp không hợp lệ** (từ bảng trạng thái, ví dụ đưa thẻ vào khi đã được truy cập), **N-switch** (chuỗi N + 1 chuyển tiếp). Ví dụ mã PIN ATM: S1 chờ thẻ → S2 nhập PIN lần 1 → S3 lần 2 → S4 lần 3; PIN đúng từ S2, S3 hay S4 dẫn tới S5 (được truy cập); PIN sai ở lần ba dẫn tới S6 (giữ thẻ). Bốn test bao phủ cả bảy chuyển tiếp: S1→S2→S5; S1→S2→S3→S5; S1→S2→S3→S4→S5; S1→S2→S3→S4→S6 (S45).

```mermaid
stateDiagram-v2
  S1: S1 Waiting for card
  S2: S2 PIN 1st try
  S3: S3 PIN 2nd try
  S4: S4 PIN 3rd try
  S5: S5 Access granted
  S6: S6 Card retained
  S1 --> S2: insert card
  S2 --> S5: valid PIN
  S2 --> S3: invalid PIN
  S3 --> S5: valid PIN
  S3 --> S4: invalid PIN
  S4 --> S5: valid PIN
  S4 --> S6: invalid PIN
```

### 4.5 Pairwise, theo use case và dựa trên kinh nghiệm

**Kiểm thử pairwise** (S46): với Browser {Chrome, Firefox, Edge} × OS {Windows, macOS, Linux} × Language {EN, VI} có 3 × 3 × 2 = **18** tổ hợp, nhưng **9** test là đủ để mọi **cặp** giá trị xuất hiện ít nhất một lần. Mức tiết kiệm tăng nhanh (10 tham số × 3 giá trị = 59.049 tổ hợp, khoảng 15–20 test pairwise). Nghiên cứu của NIST: phần lớn failure liên quan tới 1–2 tham số tương tác, gần như tất cả ≤ 6. Công cụ: PICT, ACTS, allpairspy (S46).

**Kiểm thử theo use case / kịch bản** (S47): luồng chính "Rút tiền" (đưa thẻ, PIN, số tiền, nhả tiền, trả thẻ và biên lai) cộng các luồng thay thế (A1 sai PIN, thử lại tối đa 3 lần; A2 không đủ số dư; A3 ATM hết tiền) và một ngoại lệ (E1 sai PIN ba lần, giữ thẻ) cho các kịch bản như chính; chính + A1; chính + A2; chính + A3; chính + A1 + E1.

**Kỹ thuật dựa trên kinh nghiệm** (S48): **đoán lỗi** (chia cho 0, null, danh sách rỗng, năm nhuận, múi giờ, gửi hai lần; một fault attack dùng danh sách các lỗi hay gặp), **kiểm thử khám phá** (thiết kế và thực thi cùng lúc, dẫn dắt bởi một **charter**, ví dụ "khám phá thanh toán với thẻ hết hạn trong 45 phút"; ghi chú trở thành test có kịch bản), **kiểm thử theo checklist**.

> [!example]- Bổ sung — bài tập trên lớp 1, bộ phân loại tam giác (S49)
> `classify(a, b, c)` nhận ba số nguyên trong 1–200 và trả về "Equilateral", "Isosceles", "Scalene", "Not a triangle", hoặc ném `ValueError` khi có cạnh ngoài 1–200.
>
> - **Phân hoạch**: mỗi cạnh < 1, 1–200, > 200 (thử từng cạnh không hợp lệ một); tam giác hợp lệ: đều, cân (ba vị trí cho cạnh khác), thường; không phải tam giác: a + b < c, a + b = c (và các hoán vị).
> - **BVA trên 1–200**: 0, 1, 2, 199, 200, 201 cho mỗi cạnh.
> - **BVA trên bất đẳng thức tam giác**: (1, 2, 3) → a + b = c → "Not a triangle"; (2, 2, 3) → vừa hợp lệ → "Isosceles"; (1, 2, 4) → "Not a triangle".
> - **Bảng quyết định**, điều kiện: mọi cạnh trong miền? bất đẳng thức tam giác thỏa? có bao nhiêu cặp bằng nhau? → mỗi quy tắc một hành động.
>
> Giá trị mong đợi lấy từ đặc tả, không phải từ việc chạy code.

> [!question]- Tự kiểm tra — hộp đen
> - Mật khẩu phải dài 8–16 ký tự. Nêu các độ dài thử theo BVA 2 giá trị. *7, 8, 16, 17 (S40).*
> - Vì sao kiểm thử riêng từng phân hoạch không hợp lệ? *Nếu ghép hai giá trị không hợp lệ, thông báo lỗi đầu tiên có thể che lỗi thứ hai (che lỗi) (S38).*
> - Ba điều kiện nhị phân: bao nhiêu tổ hợp, và vì sao bảng quyết định có thể cần ít test hơn? *2³ = 8; các ô "không quan tâm" gộp các quy tắc cùng hành động (S43).*
> - Với 4 tham số mỗi tham số 3 giá trị, có bao nhiêu tổ hợp đầy đủ? *3⁴ = 81; pairwise cần ít hơn nhiều (S46).*

## 5. Thiết kế kiểm thử hộp trắng

**Kiểm thử hộp trắng (cấu trúc, glass-box)** rút ca kiểm thử từ cấu trúc chương trình; biết code giúp tìm thêm test; mục tiêu là chạy qua mọi câu lệnh và nhánh, không phải mọi tổ hợp đường đi; dùng chủ yếu ở mức đơn vị và tích hợp, đo bằng công cụ độ bao phủ (coverage.py, JaCoCo, Istanbul) (S51). **Độ bao phủ cho thấy những gì chưa được kiểm thử; nó không bao giờ chứng minh code đúng** (S51).

### 5.1 Đồ thị luồng điều khiển và độ phức tạp cyclomatic

Một **đồ thị luồng điều khiển (CFG)** có **nút** (câu lệnh hoặc khối cơ bản), **cạnh** (khả năng chuyển điều khiển), **nút quyết định** (từ hai cạnh ra trở lên: `if`, `while`, `case`) và **đường đi** (dãy nút từ điểm vào tới điểm ra) (S52).

Ví dụ (S53):

```c
int f(int i, int j) {
    if (i == 10) {          // [1]
        /* code A */        // [2]
    } else {
        if (j == 5) {       // [3]
            /* code B */    // [4]
        } else {
            /* code C */    // [5]
        }
    }
    /* code D */            // [6]
    if (i == 10)
        return j;           // [7]
    else
        return i;           // [8]
    return i + i;           // unreachable!
}                           // [9]
```

CFG có N = 9 nút và E = 11 cạnh (S53).

**Độ phức tạp cyclomatic** $V(G)$ đếm số đường đi độc lập (cơ sở) (S54):

$$
V(G) = E - N + 2 = P + 1
$$

trong đó $P$ là số quyết định nhị phân (nó cũng bằng số miền của đồ thị phẳng). Với `f`: $11 - 9 + 2 = 4$, và $3 + 1 = 4$ (S54).

| Đường | Các nút | Test (i, j) | Khả thi? |
| --- | --- | --- | --- |
| P1 | 1-2-6-7-9 | (10, 0) → 0 | có |
| P2 | 1-3-4-6-8-9 | (1, 5) → 1 | có |
| P3 | 1-3-5-6-8-9 | (1, 0) → 1 | có |
| P4 | 1-2-6-8-9 | — | **không**: `i == 10` được kiểm hai lần, nên không thể đúng rồi lại sai |

Vậy $V(G) = 4$ nhưng chỉ 3 đường khả thi, và `return i + i` là **code chết**, khiến bao phủ câu lệnh 100% là không thể; cả hai đều là phát hiện cho review code (S54). Hướng dẫn rủi ro: V(G) 1–10 đơn giản; 11–20 trung bình; 21–50 phức tạp, rủi ro cao; > 50 không kiểm thử được (S54).

### 5.2 Các tiêu chí bao phủ

| Tiêu chí | Yêu cầu | Cách đo |
| --- | --- | --- |
| **Câu lệnh (statement)** | mọi câu lệnh chạy ít nhất một lần | câu lệnh đã chạy ÷ tổng câu lệnh |
| **Nhánh (branch / decision)** | mọi quyết định nhận cả TRUE và FALSE | số kết quả đã đi ÷ tổng kết quả |
| **Điều kiện (condition)** | mọi điều kiện nguyên tử nhận TRUE và FALSE | kết quả điều kiện ÷ (2 × số điều kiện) |
| **Điều kiện / quyết định** | cả bao phủ điều kiện lẫn nhánh | — |
| **MC/DC** | mỗi điều kiện được chứng minh **độc lập** làm thay đổi quyết định | thường n + 1 test cho n điều kiện |
| **Đường đi (path)** | mọi đường từ vào tới ra | vô hạn khi có vòng lặp; dùng đường cơ sở, V(G) |

Quan hệ bao hàm, từ mạnh tới yếu: đường đi → MC/DC → điều kiện/quyết định → nhánh → câu lệnh; chỉ bao phủ điều kiện **không** kéo theo bao phủ nhánh (S55).

Ví dụ (S56): `if (a > 0 && b > 0) { x = 1; }` với A = (a > 0), B = (b > 0):

| Tiêu chí | Bộ test tối thiểu (a, b) | A, B → quyết định |
| --- | --- | --- |
| Câu lệnh | (1, 1) | T,T → T |
| Nhánh | (1, 1), (0, 1) | T,T → T; F,T → F |
| Điều kiện | (1, 0), (0, 1) | T,F → F; F,T → F — **không có nhánh TRUE!** |
| Điều kiện / quyết định | (1, 1), (0, 0) | T,T → T; F,F → F |
| MC/DC | (1, 1), (0, 1), (1, 0) | A làm đổi kết quả (dòng 1 và 2); B làm đổi kết quả (dòng 1 và 3) |

MC/DC cần $n + 1$ test thay vì $2^n$ (S56).

### 5.3 Tính độ bao phủ bằng tay (S57–S58)

```python
def grade(score):
    if score < 0 or score > 100:   # [1] decision D1
        return "invalid"           # [2]
    if score >= 80:                # [3] decision D3
        return "A"                 # [4]
    elif score >= 50:              # [5] decision D5
        return "Pass"              # [6]
    else:
        return "Fail"              # [7]
```

Với các test sẵn có `grade(90)` và `grade(60)`:

| Test | Câu lệnh | D1 | D3 | D5 |
| --- | --- | --- | --- | --- |
| grade(90) | 1, 3, 4 | F | T | — |
| grade(60) | 1, 3, 5, 6 | F | F | T |

- **Bao phủ câu lệnh**: 5 trên 7 = **71%** (S58).
- **Bao phủ nhánh**: các kết quả D1-F, D3-T, D3-F, D5-T = **4 trên 6 ≈ 67%**.
- Thêm `grade(-5)` (D1-T, câu lệnh 2) và `grade(30)` (D5-F, câu lệnh 7) cho **100%** bao phủ câu lệnh và nhánh (S58).
- **Bao phủ điều kiện** cho dòng [1]: −5 (T, F), 150 (F, T), 90 (F, F) (S58).
- $V(G)$ = 3 quyết định + 1 = **4** (S58).

> [!note] Bổ sung — chỗ chênh lệch về bao phủ nhánh trên S58
> S58 ghi "50% bao phủ nhánh (3 trên 6 kết quả)" cho hai test ban đầu, nhưng chính bảng của nó cho thấy bốn kết quả đã được đi qua (D1 sai, D3 đúng, D3 sai, D5 đúng), tức 4/6 ≈ 66,7%. Con số câu lệnh (71%) và con số cuối 100% là đúng.

**Vòng lặp** (S59): với đồ thị luồng của tìm kiếm nhị phân, $V(G) = 16 - 14 + 2 = 4$ đường độc lập, nhưng có vòng lặp thì số đường đi là không giới hạn; hãy kiểm thử các đường cơ sở, rồi áp dụng **kiểm thử vòng lặp**: 0, 1, 2, số lần điển hình và tối đa.

**Hộp đen và hộp trắng: dùng cả hai** (S60): hộp đen tìm chức năng thiếu hay sai nhưng mù với code ngoài đặc tả và code chết; hộp trắng tìm logic chưa kiểm thử và code chết nhưng không tìm được **yêu cầu bị thiếu** (không thể bao phủ code chưa từng được viết). Quy trình: thiết kế từ đặc tả → chạy và đo độ bao phủ → lấp chỗ trống bằng test hộp trắng và bỏ code chết (S60).

> [!question]- Tự kiểm tra — hộp trắng
> - Một hàm có 4 câu lệnh `if` và không có vòng lặp. V(G) bằng bao nhiêu? *4 + 1 = 5 (S54).*
> - Vì sao bao phủ điều kiện có thể bỏ sót một nhánh? *Trong S56, (1, 0) và (0, 1) làm mỗi điều kiện đúng và sai, nhưng quyết định không bao giờ đúng (S56).*
> - MC/DC cho `A && B && C` thường cần bao nhiêu test? *n + 1 = 4 (S55–S56).*
> - 100% bao phủ nhánh có chứng minh được hàm đúng không? *Không; độ bao phủ cho biết những gì đã chạy, không cho biết kết quả có được kiểm tra không (S51, S71).*

## 6. Kiểm thử đơn vị trong thực tế

**Test bốn pha** (Meszaros) (S63): **chuẩn bị (setup)** (tạo fixture: đối tượng, dữ liệu, test double) → **thực thi (exercise)** (gọi đơn vị) → **kiểm tra (verify)** (assert trên kết quả hay tương tác) → **dọn dẹp (teardown)** (giải phóng tài nguyên, khôi phục trạng thái). Họ **xUnit**: JUnit 5 và TestNG (Java), pytest và unittest (Python), Jest/Vitest/Mocha (JavaScript), xUnit.net/NUnit/MSTest (.NET), GoogleTest/Catch2 (C++), kèm công cụ giả lập, đo độ bao phủ và kiểm thử đột biến (S63).

**Cơ bản về pytest** (S64): `@pytest.fixture` cho phần chuẩn bị tái sử dụng (phạm vi function, module, session); `@pytest.mark.parametrize` cho một test với nhiều dòng dữ liệu; `pytest --cov=… --cov-branch` cho bao phủ nhánh; `pytest -m smoke` để chạy một tập con có tag. **Cơ bản về JUnit 5** (S65): `@Test`, `@BeforeEach`/`@AfterEach`, `@BeforeAll`/`@AfterAll`, `@ParameterizedTest` với `@CsvSource`, `@Tag`, `@Disabled`.

**Phát triển hướng kiểm thử (TDD)** (S66): **đỏ** (viết một test thất bại) → **xanh** (viết vừa đủ code để qua) → **tái cấu trúc** (dọn dẹp trong khi test vẫn xanh). Phát triển giỏ hàng: `test_empty_cart_total_is_zero` → `return 0`; `test_one_item_total` → tổng giá × số lượng; `test_discount_over_1m` → giảm 10% từ 1.000.000 đồng; rồi tái cấu trúc thành `apply_discount()`. Lợi ích: thiết kế dễ kiểm thử, bộ hồi quy có sẵn, các bước nhỏ an toàn; cạm bẫy: bỏ qua tái cấu trúc, kiểm thử chi tiết cài đặt, bước quá lớn (S66).

**Phát triển hướng hành vi (BDD)** (S67) viết kịch bản chấp nhận bằng **Gherkin**, **Given–When–Then**, đọc được bởi bên kinh doanh, lập trình viên và kiểm thử viên:

```gherkin
Feature: Shopping cart discount
  Scenario: Orders of 1,000,000 VND or more get 10% off
    Given an empty shopping cart
    When I add 2 keyboards at 600000 VND each
    Then the total should be 1080000 VND
```

| | TDD | BDD |
| --- | --- | --- |
| Đối tượng | lập trình viên | kinh doanh + lập trình + kiểm thử |
| Mức | đơn vị | chấp nhận / chức năng |
| Ngôn ngữ | code | Gherkin |
| Câu hỏi | code có đúng không? | có đúng hành vi không? |
| Công cụ | xUnit | Cucumber, behave |

Lab 1 (S68–S69) áp dụng EP và BVA cho hàm `shipping_fee` với pytest hoặc JUnit và đo bao phủ nhánh; đây là bài lab và không được giải ở đây.

## 7. Bộ kiểm thử đã đủ tốt chưa?

**Độ bao phủ là cần, không phải đủ** (S71): một test gọi `grade(90)`, `grade(60)`, `grade(-5)`, `grade(30)` **không có assertion** đạt 100% bao phủ nhánh và không bao giờ thất bại. Độ bao phủ cho biết những gì đã **chạy**, không cho biết những gì đã được **kiểm tra**. Các tiêu chí đầy đủ từ yếu tới mạnh: bao phủ yêu cầu → bao phủ code → **điểm đột biến** (S71).

**Kiểm thử đột biến (mutation testing)** (S72): tạo các **đột biến (mutant)** của chương trình P bằng thay đổi nhỏ (toán tử đột biến: quan hệ `<` → `<=`, số học `+` → `−`, logic `and` → `or`, hằng `0` → `1`, giá trị trả về, xóa câu lệnh); chạy bộ test trên mỗi đột biến. Một đột biến bị **giết (killed)** nếu có test thất bại, **sống sót (survived)** nếu mọi test qua, và **tương đương (equivalent)** nếu hành xử y hệt P.

$$
\text{Mutation score} = \frac{\text{killed}}{\text{total} - \text{equivalent}}
$$

Càng cao thì test càng mạnh (S72).

Ví dụ (S73), với bốn test của `grade` (100% bao phủ nhánh, có assertion):

| Đột biến | Thay đổi | Kết quả | Test giết được nó |
| --- | --- | --- | --- |
| M1 | `score < 0` → `score <= 0` | sống sót | `grade(0)` phải là "Fail" |
| M2 | `score >= 80` → `score > 80` | sống sót | `grade(80)` phải là "A" |
| M3 | `score >= 50` → `score >= 51` | sống sót | `grade(50)` phải là "Pass" |
| M4 | `return "A"` → `return ""` | bị giết | bởi `grade(90)` |
| M5 | `or` → `and` (dòng 1) | bị giết | bởi `grade(-5)` |

Điểm đột biến **40%** dù bao phủ nhánh 100%; **100%** sau khi thêm các test biên 0, 50 và 80. Công cụ: mutmut (Python), PIT (Java), Stryker (JS/TS, C#) (S73).

> [!example]- Bổ sung — tính điểm đột biến của S73 (Python)
> ```python
> def grade(score):
>     if score < 0 or score > 100:
>         return "invalid"
>     if score >= 80:
>         return "A"
>     elif score >= 50:
>         return "Pass"
>     else:
>         return "Fail"
>
> # Five mutants from S73, each one small change to grade()
> def m1(s): return "invalid" if s <= 0 or s > 100 else ("A" if s >= 80 else "Pass" if s >= 50 else "Fail")
> def m2(s): return "invalid" if s < 0 or s > 100 else ("A" if s > 80 else "Pass" if s >= 50 else "Fail")
> def m3(s): return "invalid" if s < 0 or s > 100 else ("A" if s >= 80 else "Pass" if s >= 51 else "Fail")
> def m4(s): return "invalid" if s < 0 or s > 100 else ("" if s >= 80 else "Pass" if s >= 50 else "Fail")
> def m5(s): return "invalid" if s < 0 and s > 100 else ("A" if s >= 80 else "Pass" if s >= 50 else "Fail")
> mutants = {"M1": m1, "M2": m2, "M3": m3, "M4": m4, "M5": m5}
>
> def score(tests):
>     killed = [n for n, m in mutants.items() if any(m(x) != grade(x) for x in tests)]
>     return f"killed {killed}, score {len(killed)}/{len(mutants)}"
>
> print(score([90, 60, -5, 30]))
> print(score([90, 60, -5, 30, 0, 50, 80]))
> # killed ['M4', 'M5'], score 2/5
> # killed ['M1', 'M2', 'M3', 'M4', 'M5'], score 5/5
> ```
>
> Các đột biến sống sót M1–M3 đều thay đổi một biên: đúng loại lỗi mà BVA (§4.2) được thiết kế để bắt.

**Test chập chờn (flaky test)** qua rồi lại hỏng trên cùng một code; Google (2016) báo cáo khoảng 16% test của họ có lúc chập chờn (S74). Nguyên nhân và cách sửa: chờ bất đồng bộ và thời gian (`sleep(2)` → chờ một điều kiện), phụ thuộc thứ tự (chuẩn bị độc lập; chạy theo thứ tự ngẫu nhiên), thời gian và ngẫu nhiên (đóng băng thời gian; cố định seed), mạng và dịch vụ ngoài (stub, fake, contract test), đồng thời (cô lập tài nguyên), rò rỉ môi trường (container; dọn dẹp) (S74).

**Test smell** (S75): assertion roulette (nhiều assertion không giải thích), eager test (một test kiểm nhiều hành vi), mystery guest (tệp hay dòng dữ liệu bên ngoài bị ẩn), sleepy test (dùng `sleep` để chờ), logic điều kiện trong test (`if`/`for`/`try` trong test), số ma thuật, test rỗng hoặc trùng lặp.

> [!question]- Tự kiểm tra — mức độ đầy đủ
> - Một bộ test có 100% bao phủ nhánh. Vì sao điểm đột biến vẫn có thể thấp? *Các nhánh có thể được chạy mà kết quả không được kiểm tra, hoặc không thử các biên; đột biến thay đổi biên sẽ sống sót (S71, S73).*
> - Đột biến tương đương là gì, vì sao bị loại khỏi mẫu số? *Một đột biến hành xử y hệt bản gốc; không test nào giết được nó (S72).*

## 8. Kiểm thử phi chức năng

**Kiểm thử hiệu năng** (S77): **tải (load)** (đỉnh dự kiến: có đạt mục tiêu không?), **áp lực (stress)** (vượt công suất: hỏng ở đâu, có hồi phục không?), **đột biến tải (spike)** (tăng vọt bất ngờ, ví dụ flash sale), **ngâm / độ bền (soak)** (tải bình thường trong nhiều giờ: rò rỉ bộ nhớ, cạn tài nguyên), **khả năng mở rộng** (thêm máy chủ có tăng công suất không?). Chỉ số: thời gian phản hồi p50/p95/p99, thông lượng (yêu cầu/giây), tỉ lệ lỗi, số người dùng đồng thời, CPU/bộ nhớ/kết nối cơ sở dữ liệu. Công cụ (S78): **JMeter** (Java, có GUI, nhiều giao thức), **k6** (JavaScript, dòng lệnh, ngưỡng như `p(95)<500` làm cổng pass/fail trong CI), **Locust** (Python).

**Kiểm thử bảo mật** tìm lỗ hổng trước kẻ tấn công, luôn **có sự cho phép** (S79). **OWASP Top 10:2025** (S79): A01 kiểm soát truy cập hỏng; A02 cấu hình bảo mật sai; A03 lỗi chuỗi cung ứng phần mềm (mới); A04 lỗi mật mã; A05 injection; A06 thiết kế không an toàn; A07 lỗi xác thực; A08 lỗi toàn vẹn phần mềm hay dữ liệu; A09 lỗi ghi log và cảnh báo bảo mật; A10 xử lý sai các tình huống ngoại lệ (mới). Dùng hướng dẫn kiểm thử OWASP (WSTG) và ASVS để có ca kiểm thử có hệ thống; tính năng LLM có danh sách OWASP riêng (S79).

| | SAST (tĩnh) | DAST (động) | SCA (thư viện phụ thuộc) |
| --- | --- | --- | --- |
| Phân tích | mã nguồn hay byte code, không chạy | ứng dụng đang chạy, từ bên ngoài | thư viện bên thứ ba và phiên bản |
| Góc nhìn | hộp trắng | hộp đen | danh mục thành phần (SBOM) |
| Khi nào | IDE, mỗi commit | môi trường kiểm thử / staging | mỗi bản build, liên tục |
| Điểm mạnh | sớm; đúng tệp và dòng | lỗi khai thác được thật | CVE đã biết, vấn đề giấy phép |
| Điểm yếu | cảnh báo nhầm; thiếu ngữ cảnh khi chạy | muộn; không chỉ ra vị trí code | chỉ lỗ hổng đã biết |
| Công cụ | SonarQube, Semgrep, CodeQL | ZAP, Burp Suite | Dependabot, OWASP Dependency-Check, Snyk |

(S80)

**Kiểm thử khả năng tiếp cận (WCAG 2.2)** (S81): bốn nguyên tắc: **nhận biết được (perceivable)** (văn bản thay thế, phụ đề, độ tương phản ≥ 4,5 : 1 cho chữ thường ở mức AA), **thao tác được (operable)** (mọi thứ dùng được bằng bàn phím, có tiêu điểm nhìn thấy, không bẫy bàn phím, đủ thời gian), **hiểu được (understandable)** (nhãn và thông báo lỗi rõ, điều hướng dự đoán được, khai báo ngôn ngữ trang), **bền vững (robust)** (HTML ngữ nghĩa hợp lệ và ARIA). Kiểm tra thủ công: chỉ dùng bàn phím, trình đọc màn hình (NVDA, VoiceOver), phóng to 200%; tự động: axe-core, Lighthouse, WAVE (S81).

**Kiểm thử khả dụng (usability)** (S82): lập các tác vụ thực tế → tuyển khoảng **5 người dùng** → quan sát (nói to suy nghĩ; không giúp) → đo (tỉ lệ hoàn thành tác vụ, thời gian, tỉ lệ lỗi, điểm **SUS** 0–100 với khoảng 68 là trung bình) → sửa và thử lại theo các vòng nhỏ. Phương pháp: phiên nói to suy nghĩ có người điều phối, kiểm thử từ xa không điều phối, A/B test, đánh giá theo heuristic (10 heuristic của Nielsen).

## 9. AI cho kiểm thử phần mềm

AI có mặt ở mọi hoạt động kiểm thử (S84): phát hiện yêu cầu mơ hồ, sinh ca kiểm thử và trường hợp biên, sinh code và dữ liệu kiểm thử, bộ định vị tự sửa và khám phá tự động, oracle AI và phân loại lỗi, sửa test hỏng và phát hiện test chập chờn. Mẫu chung: **AI đề xuất; con người và công cụ (trình biên dịch, bộ chạy test, đo bao phủ, đột biến) kiểm chứng** (S84).

Sinh test (S85): trước LLM có sinh ngẫu nhiên (Randoop), dựa trên tìm kiếm (EvoSuite), học tăng cường (Diffblue Cover) và dựa trên mô hình; với LLM, sinh test từ yêu cầu, từ code (Copilot, Qodo, Claude Code, Cursor), từ đặc tả API, và động não các trường hợp biên. Một **quy trình có kiểm chứng** (S86): ngữ cảnh → prompt → LLM → có build và chạy được không? → lọc (qua ổn định qua N lần chạy? tăng bao phủ? giết được đột biến?) → người review giá trị mong đợi → commit. TestGen-LLM của Meta (FSE 2024): 75% test sinh ra build đúng, 57% qua ổn định, 25% tăng độ bao phủ, và 73% đề xuất được kỹ sư chấp nhận; "chính các bộ lọc tự động, không phải mô hình, mới đem lại bảo đảm" (S86).

Ứng dụng khác (S87–S90): bộ định vị tự sửa, viết test bằng ngôn ngữ tự nhiên, AI thị giác, phân tích tác động test, phân loại lỗi; **tác tử kiểm thử tự động** (ví dụ Playwright Test Agents: planner, generator, healer) quan sát, lập kế hoạch, hành động và kiểm tra theo vòng lặp; **oracle dựa trên AI** (LLM làm giám khảo, oracle học được, sinh assertion, kiểm thử biến hình và vi sai, với lưu ý rằng chúng không tất định); kiểm thử GUI dựa trên thị giác và cây khả năng tiếp cận.

**Hạn chế** (S91): ảo giác (API không tồn tại, fixture bịa ra), **khóa chặt lỗi** (test rút ra từ code khẳng định hành vi hiện tại, kể cả lỗi), assertion yếu (bao phủ cao nhưng điểm đột biến thấp, ví dụ `assert result is not None`). Thực hành tốt: chạy test, đối chiếu giá trị mong đợi với **đặc tả**, đo điểm đột biến, giữ người review, cố định phiên bản mô hình và prompt, không bao giờ dán bí mật hay dữ liệu cá nhân (S91–S92).

## 10. Tự động hóa kiểm thử

Tự động hóa giảm thời gian và chi phí kiểm thử lặp lại, cho phép những test không làm thủ công được, và cho phản hồi nhanh mà DevOps cần (S93). **Nên tự động**: bộ hồi quy và smoke; luồng ổn định, rủi ro cao, dùng nhiều; kiểm tra theo dữ liệu; test API. **Giữ thủ công**: kiểm thử khám phá, khả dụng và giao diện, kiểm tra một lần, chức năng có giao diện đổi mỗi sprint (S93).

**Kim tự tháp tự động hóa kiểm thử** (S94): nhiều test **đơn vị** nhanh, rẻ ở đáy; ít hơn test **tích hợp / API** ở giữa; ít test **UI / đầu-cuối** chậm, dễ vỡ ở đỉnh. Phản mẫu là **cây kem ốc quế (ice-cream cone)** (chủ yếu test thủ công và UI, ít test đơn vị: phản hồi chậm, dễ vỡ); sửa bằng cách đẩy các kiểm tra xuống dưới kim tự tháp.

Công cụ UI (S95): **Cypress** (JS/TS, chạy trong trình duyệt, phản hồi nhanh và gỡ lỗi kiểu time-travel), **Katalon Studio** (IDE low-code dựa trên Selenium và Appium, hợp với nhóm QA nhiều trình độ), **Selenium WebDriver** (mọi ngôn ngữ, hệ sinh thái lớn), **Playwright** (Microsoft; tự chờ, chạy song song, test agent). Lab 2 (S96–S98) tự động hóa test đăng nhập, giỏ hàng và thanh toán trên một cửa hàng demo bằng Cypress hoặc Katalon; đây là bài lab và không được giải ở đây.

## 11. Quản lý kiểm thử

Một **kế hoạch kiểm thử (test plan)** (IEEE 829, nay là ISO/IEC/IEEE 29119-3; trong Agile thường là một trang sống gọn nhẹ) trả lời: phạm vi và mục tiêu, các đối tượng và chức năng được kiểm thử, cách tiếp cận (mức, loại, kỹ thuật, tự động hóa), **tiêu chí vào và ra**, môi trường và công cụ, vai trò và trách nhiệm, lịch, rủi ro (S100).

Một **ma trận truy vết yêu cầu (RTM)** ánh xạ mỗi yêu cầu tới các ca kiểm thử và trạng thái (S101): truy vết **xuôi** (mọi yêu cầu đều được kiểm thử), **ngược** (mọi test đều có mục đích), **phân tích tác động** (test nào thay đổi khi một yêu cầu thay đổi) và báo cáo độ bao phủ.

**Vòng đời lỗi** (S102): New → Assigned → Open → Fixed → Retest → Verified → Closed; Retest có thể gửi lỗi về trạng thái **Reopened**; bước phân loại có thể đánh dấu **Rejected** (không phải lỗi, trùng, không tái hiện được) hoặc **Deferred** (có thật, nhưng hoãn lại). Kiểm thử viên tạo, kiểm thử lại, xác nhận hay mở lại, và đóng; trưởng nhóm giao, từ chối hay hoãn; lập trình viên mở và sửa.

Một **báo cáo lỗi** tốt (S103): ID và tiêu đề, môi trường, mức nghiêm trọng và độ ưu tiên, các bước tái hiện, kết quả mong đợi và thực tế, tệp đính kèm; mỗi báo cáo một lỗi; sự thật, không đổ lỗi. **Mức nghiêm trọng (severity) ≠ độ ưu tiên (priority)**:

| | Ưu tiên cao (sửa ngay) | Ưu tiên thấp (xếp lịch) |
| --- | --- | --- |
| **Nghiêm trọng cao** | trang thanh toán sập với mọi người dùng | sập ở một báo cáo cũ hiếm khi dùng |
| **Nghiêm trọng thấp** | tên công ty bị viết sai trên trang chủ | lỗi chính tả trong tooltip phần cài đặt |

**Kiểm thử theo rủi ro** (S104): rủi ro = khả năng hỏng × tác động; chức năng rủi ro cao (ví dụ thanh toán) được kiểm thử trước, bằng nhiều kỹ thuật, độ bao phủ cao, review độc lập và hồi quy tự động; rủi ro trung bình được kiểm thử hộp đen có hệ thống; rủi ro thấp chỉ cần smoke hoặc phiên khám phá. Đánh giá lại mỗi vòng lặp.

**Tiêu chí vào** (S105): môi trường và dữ liệu sẵn sàng, bản build qua smoke test, yêu cầu đã được chốt và review. **Tiêu chí ra** (ví dụ): đã chạy mọi test P1/P2, tỉ lệ qua ≥ 95%, không còn lỗi nghiêm trọng hay lớn đang mở, bao phủ nhánh ≥ 80% ở các mô-đun lõi, các rủi ro còn lại được các bên chấp nhận. **Chỉ số** (S105):

| Chỉ số | Công thức | Cho biết |
| --- | --- | --- |
| Tiến độ thực thi | đã chạy ÷ dự kiến | có đúng tiến độ không? |
| Tỉ lệ qua | qua ÷ đã chạy | chất lượng bản build hiện tại |
| Mật độ lỗi | số lỗi ÷ KLOC (hoặc điểm chức năng) | mô-đun nào yếu nhất? |
| Hiệu quả loại bỏ lỗi (DRE) | tìm thấy trước phát hành ÷ (trước + sau) | kiểm thử hiệu quả tới đâu? |
| Lỗi lọt (defect leakage) | tìm thấy khi vận hành ÷ tổng tìm thấy | điều gì đã lọt tới người dùng? |
| Bao phủ yêu cầu | yêu cầu có test qua ÷ tất cả | điều gì còn chưa được kiểm chứng? |

> [!question]- Tự kiểm tra — quản lý
> - Tìm thấy 90 lỗi trước phát hành và 10 lỗi sau. DRE và tỉ lệ lỗi lọt là bao nhiêu? *90 / (90 + 10) = 90%; 10 / 100 = 10% (S105).*
> - Tên công ty viết sai trên trang chủ: mức nghiêm trọng và độ ưu tiên? *Nghiêm trọng thấp, ưu tiên cao (S103).*
> - Truy vết ngược bảo đảm điều gì? *Mỗi ca kiểm thử truy được về một yêu cầu, tức là có mục đích (S101).*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Error, fault và failure** kèm ví dụ; kiểm thử thẩm định và kiểm thử tìm lỗi; **bảy nguyên lý**; vì sao kiểm thử vét cạn là không thể (S5–S9).
> - **Các cặp trong mô hình chữ V**; shift left và shift right (S11–S13).
> - **Bảng các mức kiểm thử**; **stub và driver**; tích hợp big-bang, từ trên xuống, từ dưới lên; các loại kiểm thử chấp nhận; **hồi quy, smoke và sanity**; phân loại một ca kiểm thử được mô tả (S15–S24).
> - **Cấu trúc ca kiểm thử**, test oracle, kịch bản và ca kiểm thử (S27–S31).
> - **Phân hoạch tương đương và BVA**: tìm phân hoạch và giá trị biên cho một đặc tả (S38–S40).
> - **Bảng quyết định** (quy tắc, không quan tâm) và **đồ thị nhân–quả**; bao phủ **chuyển trạng thái**; số test **pairwise** (S43–S46).
> - **CFG và V(G)**: vẽ CFG cho đoạn code nhỏ, tính V(G) theo hai cách, tìm đường không khả thi và code chết (S52–S54).
> - **Độ bao phủ**: câu lệnh, nhánh, điều kiện, MC/DC; tính độ bao phủ cho các test cho trước; bộ test tối thiểu (S55–S58).
> - **Hộp đen và hộp trắng**: điểm mạnh và điểm mù (S60).
> - **Test bốn pha**, chu trình TDD, BDD Given–When–Then, TDD và BDD (S63–S67).
> - **Kiểm thử đột biến**: bị giết, sống sót, tương đương, điểm đột biến; vì sao độ bao phủ là chưa đủ (S71–S73).
> - **Test chập chờn và test smell**; các loại kiểm thử hiệu năng; OWASP Top 10; **SAST, DAST và SCA**; nguyên tắc WCAG; chỉ số khả dụng (S74–S82).
> - **Test do AI sinh**: rủi ro và quy trình có kiểm chứng (S86, S91).
> - **Kim tự tháp kiểm thử**; RTM; vòng đời lỗi; **mức nghiêm trọng và độ ưu tiên**; kiểm thử theo rủi ro; tiêu chí vào/ra; **DRE và các chỉ số khác** (S94–S105).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Một test tìm lỗi thành công là test làm hệ thống hỏng** (S7).
- **Error, fault và failure là ba thứ khác nhau**, và một fault có thể không bao giờ gây failure (S5).
- **Stub ≠ driver**: stub thay thành phần được gọi, driver gọi thành phần đang kiểm thử (S18).
- **Smoke ≠ sanity ≠ hồi quy**: build ổn định? bản sửa chạy đúng? không có gì khác bị hỏng? (S23).
- **Bao phủ điều kiện không kéo theo bao phủ nhánh** (S56).
- **V(G) đếm đường cơ sở, không phải đường khả thi**; có đường có thể không khả thi (S54).
- **Độ bao phủ cho biết những gì đã chạy, không phải những gì đã được kiểm tra**; dùng kiểm thử đột biến để đánh giá sức mạnh của test (S71–S73).
- **Mức nghiêm trọng ≠ độ ưu tiên** (S103).
- **Test do AI sinh từ code có thể khóa chặt lỗi**; hãy lấy giá trị mong đợi từ đặc tả (S91).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Nền tảng | error → fault → failure; bảy nguyên lý; không thể kiểm thử vét cạn | S4–S9 |
| Vòng đời | mô hình chữ V; shift left / right; cổng chất lượng | S10–S13 |
| Các mức | đơn vị, tích hợp (stub, driver), hệ thống, phát hành, chấp nhận | S15–S21 |
| Các loại | chức năng và phi chức năng; hồi quy, smoke, sanity | S22–S23 |
| Ca kiểm thử | cấu trúc, oracle, dữ liệu, bộ test, xếp ưu tiên | S27–S35 |
| Hộp đen | EP, BVA, bảng quyết định, nhân–quả, chuyển trạng thái, pairwise, use case, kinh nghiệm | S37–S48 |
| Hộp trắng | CFG, V(G) = E − N + 2, bao phủ câu lệnh < nhánh < MC/DC | S51–S60 |
| Kiểm thử đơn vị | test bốn pha, xUnit, TDD (đỏ–xanh–tái cấu trúc), BDD (Given–When–Then) | S63–S67 |
| Mức độ đầy đủ | điểm đột biến; test chập chờn; test smell | S71–S75 |
| Phi chức năng | hiệu năng, bảo mật (OWASP, SAST/DAST/SCA), tiếp cận, khả dụng | S77–S82 |
| AI | AI đề xuất, công cụ và con người kiểm chứng | S84–S92 |
| Tự động hóa | kim tự tháp, không phải cây kem ốc quế | S93–S95 |
| Quản lý | kế hoạch, RTM, vòng đời lỗi, nghiêm trọng và ưu tiên, rủi ro, chỉ số | S100–S105 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **error / fault / failure** | sai lầm của con người / khiếm khuyết trong sản phẩm / hành vi sai khi chạy |
| **test case** (ca kiểm thử) | tiền điều kiện, đầu vào, các bước và kết quả mong đợi cho một điều kiện |
| **test oracle** | nguồn của kết quả mong đợi |
| **unit / integration / system / acceptance testing** | bốn mức kiểm thử, từ một thành phần tới bối cảnh kinh doanh |
| **stub / driver** | thành phần được gọi giả / bên gọi giả |
| **regression / smoke / sanity testing** | không có gì hỏng / build kiểm thử được / bản sửa chạy đúng |
| **equivalence partitioning** (phân hoạch tương đương) | gom các đầu vào mà chương trình xử lý như nhau |
| **boundary value analysis** (phân tích giá trị biên) | thử tại và sát các biên phân hoạch |
| **decision table** (bảng quyết định) | điều kiện × quy tắc → hành động |
| **control flow graph** (đồ thị luồng điều khiển) | nút và cạnh thể hiện thứ tự thực thi có thể |
| **cyclomatic complexity V(G)** (độ phức tạp cyclomatic) | số đường đi độc lập: E − N + 2 |
| **statement / branch / MC/DC coverage** | câu lệnh đã chạy / kết quả quyết định đã đi / mỗi điều kiện được chứng minh có ảnh hưởng |
| **TDD / BDD** | viết test trước rồi code / kịch bản hành vi dạng Given–When–Then |
| **mutation score** (điểm đột biến) | tỉ lệ đột biến không tương đương bị test giết |
| **flaky test** (test chập chờn) | test qua rồi lại hỏng trên cùng một code |
| **SAST / DAST / SCA** | quét code tĩnh / kiểm thử ứng dụng đang chạy / quét thư viện phụ thuộc |
| **RTM** | ma trận truy vết yêu cầu |
| **DRE** | hiệu quả loại bỏ lỗi: tìm thấy trước phát hành ÷ tổng tìm thấy |

## Câu hỏi ôn tập

1. Định nghĩa error, fault và failure, và giải thích vì sao một fault có thể không gây failure.
2. Liệt kê bảy nguyên lý kiểm thử.
3. So sánh tích hợp từ trên xuống và từ dưới lên; định nghĩa stub và driver.
4. Phân biệt kiểm thử hồi quy, smoke và sanity.
5. Một trường nhận số nguyên 1–100. Nêu các phân hoạch và giá trị biên 2 giá trị.
6. Lập bảng quyết định cho: "miễn phí vận chuyển nếu đơn hàng ≥ 500.000 đồng hoặc khách là thành viên; thành viên có đơn ≥ 500.000 đồng được thêm quà".
7. Với đoạn code trên S53, tính V(G) theo hai cách và giải thích vì sao chỉ ba đường cơ sở là khả thi.
8. Với `if (a > 0 && b > 0)`, nêu bộ test tối thiểu cho bao phủ nhánh, điều kiện và MC/DC.
9. Vì sao 100% bao phủ nhánh là chưa đủ? Giải thích điểm đột biến bằng ví dụ `grade()`.
10. So sánh SAST, DAST và SCA, và giải thích mức nghiêm trọng và độ ưu tiên bằng một ví dụ.

> [!question]- Đáp án ngắn
> 1. Error: sai lầm của con người; fault: khiếm khuyết trong sản phẩm; failure: hành vi sai khi chạy. Đoạn code lỗi phải được chạy với đầu vào kích hoạt (S5).
> 2. Kiểm thử cho thấy lỗi tồn tại; không thể kiểm thử vét cạn; kiểm thử sớm tiết kiệm; lỗi tập trung thành cụm; test bị mòn (nghịch lý thuốc trừ sâu); kiểm thử phụ thuộc ngữ cảnh; ngụy biện không có lỗi (S8).
> 3. Từ trên xuống: dựng khung trước, cần stub, kiểm chứng kiến trúc sớm; từ dưới lên: hạ tầng trước, cần driver, không có cái nhìn hệ thống tới cuối. Stub = thay thành phần được gọi; driver = gọi thành phần đang kiểm thử (S18–S19).
> 4. Hồi quy: thứ trước đây chạy được có bị hỏng không? (rộng, sâu); smoke: build có kiểm thử được không? (rộng, nông); sanity: bản sửa này có chạy đúng không? (hẹp) (S23).
> 5. Phân hoạch < 1, 1–100, > 100; giá trị biên 0, 1, 100, 101 (S38–S40).
> 6. Điều kiện C1 đơn ≥ 500.000, C2 thành viên. Quy tắc: (Y, Y) miễn phí vận chuyển + quà; (Y, N) miễn phí vận chuyển; (N, Y) miễn phí vận chuyển; (N, N) không miễn phí, không quà. Bốn quy tắc, bốn test (S43).
> 7. V(G) = 11 − 9 + 2 = 4 = 3 + 1; đường 1-2-6-8-9 cần `i == 10` đúng rồi sai, điều không thể (S53–S54).
> 8. Nhánh: (1, 1), (0, 1); điều kiện: (1, 0), (0, 1); MC/DC: (1, 1), (0, 1), (1, 0) (S56).
> 9. Độ bao phủ cho biết những gì đã chạy, không phải đã kiểm tra; bốn test `grade` đạt 100% bao phủ nhánh nhưng chỉ giết 2 trên 5 đột biến (40%); thêm 0, 50, 80 thì giết hết (S71–S73).
> 10. SAST: code, sớm, có cảnh báo nhầm; DAST: ứng dụng đang chạy, lỗi thật, muộn; SCA: thư viện có lỗ hổng đã biết (S80). Mức nghiêm trọng = tác động, độ ưu tiên = độ cấp bách: tên công ty viết sai trên trang chủ là nghiêm trọng thấp, ưu tiên cao (S103).

## Tài liệu tham khảo

- Slide bài giảng: `Software Testing (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 8.
- ISTQB, *Certified Tester Foundation Level Syllabus*, v4.0.
- P. Ammann and J. Offutt, *Introduction to Software Testing*, 2nd ed., Cambridge University Press, 2016; G. Myers, C. Sandler, T. Badgett, *The Art of Software Testing*, 3rd ed. (được dẫn trên S108).
- N. Alshahwan et al., "Automated Unit Test Improvement using Large Language Models at Meta", FSE 2024 (được dẫn trên S86).
- OWASP Top 10:2025, owasp.org/Top10.

[[vi/Library/software-engineering/verification-and-validation|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/agile-methods|Bài tiếp]]
