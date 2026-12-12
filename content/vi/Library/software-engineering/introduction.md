---
title: Bài 1 — Nhập môn Software Engineering
note_id: software-engineering-introduction
lang: vi
type: article
order: 1
sources:
  - Introduction (local teaching source) (slides 1–62)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 1
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: 1eeb3ca254da
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Introduction (local teaching source)` (62 slide). **(S18)** nghĩa là "slide 18". Slide 1–14 là phần giới thiệu môn học; các thông tin hành chính (giảng viên, cách tính điểm, lịch học) được cố ý lược bỏ.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-processes|Bài tiếp]]

## Vì sao bài này quan trọng

Bạn đã biết viết một chương trình chạy được trên máy của mình. Phần mềm thực tế thì khác: một ứng dụng ngân hàng hay một hệ thống bệnh viện được nhiều người cùng xây dựng, cho những người dùng không phải lập trình viên, trong nhiều tháng hay nhiều năm, với một ngân sách giới hạn, và phải tiếp tục hoạt động khi thế giới xung quanh thay đổi. Phần lớn dự án phần mềm thất bại không phải vì không ai viết được code; chúng thất bại vì yêu cầu không rõ, người dùng không được tham gia, hay kỳ vọng không thực tế. **Software Engineering (công nghệ phần mềm)** là ngành xử lý tất cả những điều đó. Bài đầu tiên này định nghĩa ngành, giải thích vì sao nó quan trọng, kể một lịch sử ngắn, trả lời các "câu hỏi thường gặp" (phần mềm là gì, quy trình là gì, phần mềm tốt là thế nào), xem AI đang thay đổi ngành ra sao, và kết thúc với trách nhiệm nghề nghiệp và đạo đức của một kỹ sư phần mềm.

**Lộ trình.**

1. Môn học bao gồm những gì (§1).
2. Software Engineering là gì, và vì sao dự án thất bại khi thiếu nó (§2).
3. Sáu thời kỳ của Software Engineering trong một bảng (§3).
4. Các câu hỏi thường gặp: phần mềm, quy trình, mô hình quy trình, chi phí, phương pháp (§4).
5. Phần mềm tốt và các thách thức chính (§5).
6. Xu hướng hiện nay: AI trong Software Engineering (§6).
7. Trách nhiệm nghề nghiệp và đạo đức (§7).

**Trước khi bắt đầu:** môn học giả định bạn đã biết lập trình và cấu trúc dữ liệu (S4). Không cần kiến thức Software Engineering nào khác.

## 1. Môn học bao gồm những gì

Software Engineering Foundations là một trong những môn Software Engineering đầu tiên. Môn học giới thiệu các khái niệm, nguyên lý, thực hành, phương pháp, kỹ thuật và công cụ cơ bản để phát triển và bảo trì phần mềm, và áp dụng chúng vào việc xây dựng phần mềm **theo nhóm** (S4). Các chủ đề gồm quản lý phần mềm, quy trình phần mềm, phát triển linh hoạt (agile), kỹ thuật yêu cầu, phân tích và thiết kế, kiểm thử, thiết kế giao diện người dùng và chất lượng phần mềm (S5). Giáo trình chính là *Software Engineering* của Sommerville (ấn bản 10) (S5).

Khi kết thúc, sinh viên cần áp dụng được các khái niệm cơ bản, viết yêu cầu rõ ràng và có cấu trúc, phân tích và thiết kế hệ thống, cài đặt theo thiết kế, kiểm thử (kể cả kiểm thử tự động), dùng một quy trình phần mềm, lập kế hoạch và theo dõi dự án, và làm việc nhóm với công cụ phù hợp (S6).

## 2. Software Engineering là gì

### 2.1 Định nghĩa và mục tiêu

**Software Engineering** là một ngành kỹ thuật liên quan tới lý thuyết, phương pháp và công cụ cho việc phát triển phần mềm **chuyên nghiệp** (S18, S36). Bốn mục tiêu của nó (S18):

- **hiệu quả về chi phí**: trong ngân sách;
- **đúng hạn**;
- **chất lượng cao**;
- **thỏa mãn nhu cầu của khách hàng**.

Vì sao quan trọng: nền kinh tế của mọi quốc gia phát triển đều phụ thuộc vào phần mềm, và ngày càng nhiều hệ thống được điều khiển bằng phần mềm (S17).

### 2.2 Chi phí phần mềm

Một biểu đồ kinh điển (Boehm, 1981) cho thấy tỉ lệ chi phí dành cho phần mềm trong một hệ thống máy tính tăng từ dưới 20% vào giữa thập niên 1950 lên hơn 80% vào giữa thập niên 1980; phần còn lại là phần cứng (S19). Các bài học (S20):

- chi phí phần mềm thường chiếm phần lớn chi phí của cả hệ thống;
- phần mềm trên một máy tính cá nhân thường đắt hơn chính chiếc máy;
- phần mềm tốn **nhiều chi phí bảo trì hơn chi phí phát triển**;
- vì vậy mục tiêu then chốt là phát triển **hiệu quả về chi phí**.

### 2.3 Dự án vẫn thất bại

Các báo cáo CHAOS của Standish Group phân loại dự án CNTT thành **thành công**, **gặp khó khăn** (trễ hạn, vượt ngân sách hoặc thiếu chức năng) hoặc **thất bại** (S21):

| Year | Challenged | Failed | Successful |
| --- | --- | --- | --- |
| 2004 | 51% | 19% | 30% |
| 2009 | 46% | 21% | 33% |
| 2014 | 42% | 19% | 39% |
| 2020 | 46% | 19% | 35% |

Ngay cả năm 2020, khoảng hai trên ba dự án gặp khó khăn hoặc thất bại. Một khảo sát năm 1995 trên 8.000 dự án ở 352 công ty liệt kê nguyên nhân (S22): thiếu đóng góp của người dùng (12,8%), yêu cầu và đặc tả không đầy đủ (12,3%), yêu cầu và đặc tả thay đổi (11,8%), thiếu sự ủng hộ của lãnh đạo (7,5%), năng lực công nghệ kém (7,0%), thiếu nguồn lực (6,4%), kỳ vọng không thực tế (5,9%), mục tiêu không rõ (5,3%), khung thời gian không thực tế (4,3%), công nghệ mới (3,7%), khác (23,0%). Slide làm nổi bật các nguyên nhân liên quan tới yêu cầu và kỳ vọng: phần lớn nguyên nhân hàng đầu là về **xây cái gì** và **ai tham gia**, không phải về lập trình.

> [!question]- Tự kiểm tra — định nghĩa và thất bại
> - Nêu bốn mục tiêu của Software Engineering. *Trong ngân sách, đúng hạn, chất lượng cao, thỏa mãn nhu cầu khách hàng (S18).*
> - Trong vòng đời một hệ thống, phát triển hay bảo trì phần mềm tốn hơn? *Bảo trì (S20).*
> - Nêu ba nguyên nhân thất bại thường gặp nhất trên S22. Chúng có điểm gì chung? *Thiếu đóng góp của người dùng, yêu cầu không đầy đủ, yêu cầu thay đổi: đều về yêu cầu và người dùng, không phải về code.*

## 3. Sáu thời kỳ của Software Engineering

Bài giảng gom mười chín cột mốc thành sáu thời kỳ (S23–S30):

| Thời kỳ | Cột mốc (ví dụ) | Ý chính |
| --- | --- | --- |
| 1960s–70s: nền móng | lập trình có cấu trúc; cái tên "software engineering" (hội nghị NATO, 1968–1970); thác nước (waterfall) | kiểm soát độ phức tạp; đặt tên ngành để đối phó "khủng hoảng phần mềm"; các giai đoạn tuần tự (S24) |
| 1970s–80s: cấu trúc và rủi ro | phân tích và thiết kế có cấu trúc; làm bản mẫu (prototyping); mô hình xoắn ốc (Boehm, 1986) | sơ đồ luồng dữ liệu và phân rã; làm bản mẫu sớm; lặp với quản lý rủi ro tường minh (S25) |
| 1980s–90s: đối tượng | phát triển hướng đối tượng; Rational Unified Process (RUP) | đóng gói, kế thừa, đa hình; lặp, lấy kiến trúc làm trung tâm, dẫn dắt bởi use case (S26) |
| 1999–2000s: agile | Extreme Programming (XP); Tuyên ngôn Agile; Scrum; Lean | vòng lặp ngắn, phát triển hướng kiểm thử, lập trình cặp; sprint và product backlog; loại bỏ lãng phí (S27) |
| 2009–2010s: liên tục | DevOps; chuyển giao/triển khai liên tục; DevSecOps / SRE; microservices cloud-native; kỹ thuật sản phẩm liên tục | tự động hóa build, test và phát hành (CI/CD); tích hợp bảo mật và độ tin cậy; các dịch vụ triển khai độc lập (S28–S29) |
| 2020s–nay: AI | SE có AI hỗ trợ; SE tác tử (agentic) | mô hình ngôn ngữ hỗ trợ yêu cầu, code, test, tài liệu; tác tử tự lập kế hoạch, cài đặt, kiểm thử và sửa lỗi lặp đi lặp lại (S30) |

Sợi chỉ xuyên suốt các thời kỳ (S31): mỗi thời kỳ **rút ngắn vòng phản hồi (feedback loop)**, tức thời gian từ lúc viết phần mềm tới lúc biết nó có chạy đúng không, từ vài tháng tới vài năm (hướng kế hoạch) xuống vài tháng (lặp), vài tuần (agile), vài giờ tới vài ngày (liên tục) và vài phút (có AI hỗ trợ).

> [!question]- Tự kiểm tra — lịch sử
> - Vì sao thuật ngữ "software engineering" ra đời tại các hội nghị NATO? *Để đối phó "khủng hoảng phần mềm": dự án trễ hạn, vượt ngân sách và thiếu tin cậy (S24).*
> - Mô hình xoắn ốc bổ sung điều gì cho việc phát triển lặp? *Quản lý rủi ro tường minh (S25).*
> - Xu hướng chung nào nối sáu thời kỳ? *Vòng phản hồi ngắn dần (S31).*

## 4. Các câu hỏi thường gặp

Bài giảng trả lời một danh sách câu hỏi chuẩn (S33–S34), phần lớn lấy từ Sommerville.

**Phần mềm là gì?** Các chương trình máy tính **cùng tài liệu đi kèm**: yêu cầu, mô hình thiết kế, hướng dẫn sử dụng (S35). Sản phẩm có thể là **đại trà (generic)** (bán cho nhiều khách hàng, ví dụ trình soạn thảo văn bản) hoặc **đặt hàng (custom / bespoke)** (làm theo đặc tả của một khách hàng). Phần mềm có thể được tạo bằng cách viết chương trình mới, cấu hình hệ thống đại trà, hoặc tái sử dụng phần mềm sẵn có (S35).

**Software Engineering khác khoa học máy tính thế nào?** Khoa học máy tính nghiên cứu lý thuyết và nền tảng; Software Engineering quan tâm tới thực tế phát triển và chuyển giao phần mềm hữu ích. Chỉ riêng lý thuyết khoa học máy tính chưa đủ để làm ra phần mềm thành công (S37).

**Software Engineering khác kỹ thuật hệ thống (system engineering) thế nào?** Kỹ thuật hệ thống bao quát mọi khía cạnh xây dựng hệ thống dựa trên máy tính: phần cứng, phần mềm và quy trình. Software Engineering là phần liên quan tới phần mềm (S38).

**Quy trình phần mềm là gì?** Một tập hoạt động nhằm phát triển hoặc tiến hóa phần mềm (S39). Bốn hoạt động chung:

1. **Đặc tả (specification)**: hệ thống phải làm gì, và các ràng buộc.
2. **Phát triển (development)**: làm ra hệ thống.
3. **Thẩm định (validation)**: kiểm tra nó đúng là thứ khách hàng muốn.
4. **Tiến hóa (evolution)**: thay đổi nó khi nhu cầu thay đổi.

**Mô hình quy trình phần mềm là gì?** Một **biểu diễn đơn giản hóa** của quy trình theo một góc nhìn (S40): luồng công việc (thứ tự hoạt động), luồng dữ liệu (dòng thông tin) hoặc vai trò/hành động (ai làm gì). Các mô hình chung: thác nước, phát triển lặp, Software Engineering dựa trên thành phần. [[vi/Library/software-engineering/software-processes|Bài 2]] nghiên cứu các mô hình này.

**Software Engineering tốn bao nhiêu?** Khoảng 60% cho phát triển và 40% cho kiểm thử; với phần mềm đặt hàng, chi phí **tiến hóa** thường vượt chi phí phát triển (hiểu code, sửa lỗi, chức năng mới, quy tắc và môi trường mới). Chi phí phụ thuộc vào yêu cầu, độ phức tạp, con người, nền tảng và công cụ (S41).

**Phương pháp Software Engineering là gì?** Các cách tiếp cận có cấu trúc gồm (S50): **mô tả mô hình** (cần tạo những mô hình đồ họa nào), **quy tắc** (ràng buộc trên các mô hình đó), **khuyến nghị** (lời khuyên thiết kế tốt) và **hướng dẫn quy trình** (theo những hoạt động nào).

> [!note] Bổ sung — đặc tả và thẩm định trong một ví dụ
> Với một ứng dụng thư viện, **đặc tả** ghi lại "một bạn đọc được mượn tối đa 5 cuốn sách"; **thẩm định** kiểm tra, cùng các thủ thư, rằng ứng dụng hoàn chỉnh thực thi đúng điều đó và đó thật sự là điều họ muốn.

> [!question]- Tự kiểm tra — câu hỏi thường gặp
> - Hướng dẫn sử dụng có phải là một phần của phần mềm không? *Có: phần mềm là chương trình cộng tài liệu (S35).*
> - Nêu bốn hoạt động chung của quy trình. *Đặc tả, phát triển, thẩm định, tiến hóa (S39).*
> - Quy trình và mô hình quy trình khác nhau thế nào? *Quy trình là tập hoạt động thật; mô hình là mô tả đơn giản hóa của nó theo một góc nhìn (S39–S40).*

## 5. Phần mềm tốt và các thách thức chính

Phần mềm tốt cung cấp đúng chức năng cần thiết và có bốn thuộc tính thiết yếu (S51):

| Thuộc tính | Ý nghĩa |
| --- | --- |
| **Khả năng bảo trì (maintainability)** | có thể tiến hóa để đáp ứng nhu cầu thay đổi |
| **Độ tin cậy (dependability)** | đáng tin (ổn định, an ninh, an toàn) |
| **Hiệu quả (efficiency)** | không lãng phí tài nguyên hệ thống |
| **Khả năng chấp nhận (acceptability)** | người dùng chấp nhận: dễ hiểu, dễ dùng, tương thích với các hệ thống khác của họ |

Ba thách thức then chốt (S52): **tính không đồng nhất (heterogeneity)** (phần mềm phải chạy trên nhiều nền tảng và môi trường), **chuyển giao (delivery)** (giao nhanh hơn) và **niềm tin (trust)** (chứng minh với người dùng rằng phần mềm đáng tin).

## 6. Xu hướng: AI và Software Engineering

Bốn xu hướng (S42–S45):

1. **Software Engineering thông minh**: áp dụng AI **vào** các phương pháp và công cụ Software Engineering, và Software Engineering **cho** các hệ thống có AI.
2. **Phát triển low-code và no-code**: tạo ứng dụng với rất ít code, có AI hỗ trợ (các nền tảng như WordPress, Wix, Airtable, Salesforce, Shopify, Webflow).
3. **AI tạo sinh cho phát triển phần mềm**: sinh code và test từ văn bản, tự thực hiện tác vụ ("vibe coding").
4. **Hệ thống tác tử (agentic)**: các tác tử AI biết học, hành động và ra quyết định, với mô hình ngôn ngữ ở trung tâm.

Một **vòng đời phát triển phần mềm dựa trên AI** dùng AI để tự động hóa, tăng cường và tăng tốc mọi giai đoạn (S46–S48): trích yêu cầu từ văn bản, gợi ý kiến trúc, sinh 30–50% code trở lên, review tự động có người giám sát, sinh bộ test, quy trình CI/CD tối ưu bằng AI, phát hiện bất thường khi giám sát, và gợi ý bản vá. Hệ quả (S49): giao nhanh hơn và năng suất cao hơn, cần ít kỹ sư hơn cho cùng một hệ thống, chất lượng có thể tốt hơn, và vai trò cũng như kỹ năng thay đổi.

## 7. Trách nhiệm nghề nghiệp và đạo đức

Software Engineering đòi hỏi nhiều hơn kỹ năng kỹ thuật: kỹ sư phải hành xử trung thực và có đạo đức, và **hành xử có đạo đức không chỉ là tuân thủ pháp luật** (S53). Bốn vấn đề trách nhiệm nghề nghiệp (S54–S55):

- **Bảo mật thông tin (confidentiality)**: tôn trọng bí mật của người thuê và khách hàng.
- **Năng lực (competence)**: không khai man năng lực, không cố ý nhận việc vượt quá năng lực.
- **Quyền sở hữu trí tuệ (intellectual property rights)**: hiểu luật về bằng sáng chế và bản quyền; bảo vệ sở hữu trí tuệ của người thuê và khách hàng.
- **Lạm dụng máy tính (computer misuse)**: không dùng kỹ năng của mình để lạm dụng máy tính của người khác.

**Bộ quy tắc đạo đức ACM/IEEE** đưa ra tám nguyên tắc định hướng quyết định (S57–S60):

| Principle | Tóm tắt |
| --- | --- |
| PUBLIC | hành động phù hợp với lợi ích công chúng |
| CLIENT AND EMPLOYER | hành động vì lợi ích tốt nhất của họ, phù hợp với lợi ích công chúng |
| PRODUCT | đạt tiêu chuẩn nghề nghiệp cao nhất có thể |
| JUDGMENT | giữ sự chính trực và độc lập trong phán đoán |
| MANAGEMENT | người quản lý thúc đẩy cách quản lý có đạo đức |
| PROFESSION | nâng cao sự chính trực và uy tín của nghề |
| COLLEAGUES | công bằng và hỗ trợ đồng nghiệp |
| SELF | học tập suốt đời; thúc đẩy thực hành có đạo đức |

Tình huống khó xử về đạo đức nảy sinh, chẳng hạn khi bạn bất đồng về nguyên tắc với lãnh đạo cấp cao, hoặc khi người thuê yêu cầu phát hành một hệ thống an toàn trọng yếu mà chưa kiểm thử kỹ (S61).

> [!question]- Tự kiểm tra — đạo đức
> Quản lý yêu cầu bạn giao phần mềm của một thiết bị y tế trước khi kiểm thử xong. Những nguyên tắc nào bị đặt lên bàn cân? *PUBLIC (an toàn bệnh nhân là trên hết), PRODUCT (tiêu chuẩn nghề nghiệp) và JUDGMENT (phán đoán độc lập); lợi ích của CLIENT AND EMPLOYER phải phù hợp với lợi ích công chúng (S58–S61).*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Định nghĩa Software Engineering** và bốn mục tiêu (S18).
> - **Phần mềm là gì**: chương trình + tài liệu; sản phẩm đại trà và đặt hàng (S35).
> - **SE và khoa học máy tính; SE và kỹ thuật hệ thống** (S37–S38).
> - **Bốn hoạt động chung của quy trình** và **mô hình quy trình là gì** (S39–S40).
> - **Bốn thuộc tính của phần mềm tốt** và **ba thách thức then chốt** (S51–S52).
> - **Các sự kiện về chi phí**: phần mềm chiếm phần lớn chi phí hệ thống; bảo trì/tiến hóa thường tốn hơn phát triển (S19–S20, S41).
> - **Vì sao dự án thất bại** (S21–S22): chủ yếu do yêu cầu và người dùng.
> - **Các thời kỳ và vòng phản hồi** (S23–S31).
> - **Trách nhiệm nghề nghiệp** (bốn vấn đề) và **tám nguyên tắc ACM/IEEE**; lập luận về một tình huống đạo đức (S53–S61).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Phần mềm không chỉ là code**: tài liệu và mô hình cũng là một phần (S35).
- **Mô hình quy trình không phải là quy trình**: nó là một cái nhìn đơn giản hóa theo một góc nhìn (S40).
- **Phát triển không phải phần tốn kém nhất**: với phần mềm đặt hàng, tiến hóa thường tốn hơn (S20, S41).
- **Hợp pháp không đồng nghĩa với có đạo đức** (S53).
- **Sinh code nhanh hơn không bảo đảm làm đúng sản phẩm**: yêu cầu, thẩm định và sự chấp nhận của người dùng vẫn quan trọng (S49, S51).
- **Chỉ lý thuyết khoa học máy tính không làm ra phần mềm thành công** (S37).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Định nghĩa | ngành phát triển phần mềm chuyên nghiệp; ngân sách, thời hạn, chất lượng, nhu cầu khách hàng | S18 |
| Chi phí | phần mềm chiếm phần lớn; bảo trì > phát triển | S19–S20, S41 |
| Thất bại | ~2/3 dự án gặp khó khăn hoặc thất bại; nguyên nhân hàng đầu là yêu cầu và người dùng | S21–S22 |
| Lịch sử | sáu thời kỳ; mỗi thời kỳ rút ngắn vòng phản hồi | S23–S31 |
| Phần mềm | chương trình + tài liệu; đại trà hoặc đặt hàng | S35 |
| Quy trình | đặc tả, phát triển, thẩm định, tiến hóa | S39 |
| Mô hình quy trình | biểu diễn đơn giản hóa theo một góc nhìn | S40 |
| Phần mềm tốt | bảo trì được, tin cậy, hiệu quả, được chấp nhận | S51 |
| Thách thức | không đồng nhất, chuyển giao, niềm tin | S52 |
| Xu hướng | SE có AI hỗ trợ và tác tử, low-code, vòng đời dựa trên AI | S42–S49 |
| Đạo đức | bảo mật, năng lực, sở hữu trí tuệ, lạm dụng; tám nguyên tắc ACM/IEEE | S53–S61 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **software engineering** (công nghệ phần mềm) | ngành kỹ thuật xây dựng phần mềm một cách chuyên nghiệp |
| **generic / custom (bespoke) product** (sản phẩm đại trà / đặt hàng) | bán cho nhiều khách hàng / làm cho một khách hàng |
| **software process** (quy trình phần mềm) | các hoạt động phát triển hoặc tiến hóa phần mềm |
| **process model** (mô hình quy trình) | mô tả đơn giản hóa của một quy trình |
| **specification / validation / evolution** (đặc tả / thẩm định / tiến hóa) | quyết định xây gì / kiểm tra đó là thứ khách hàng muốn / thay đổi về sau |
| **maintainability, dependability, efficiency, acceptability** | bốn thuộc tính của phần mềm tốt |
| **software crisis** (khủng hoảng phần mềm) | vấn đề những năm 1960: phần mềm trễ hạn, vượt ngân sách, thiếu tin cậy |
| **feedback loop** (vòng phản hồi) | thời gian từ lúc viết phần mềm tới lúc biết nó có chạy đúng không |
| **CI/CD** | tích hợp liên tục / chuyển giao liên tục: build, test và phát hành tự động |
| **code of ethics** (bộ quy tắc đạo đức) | các nguyên tắc định hướng quyết định nghề nghiệp (ACM/IEEE) |

## Câu hỏi ôn tập

1. Định nghĩa Software Engineering và liệt kê bốn mục tiêu của nó.
2. Giải thích sự khác nhau giữa phần mềm đại trà và đặt hàng, mỗi loại một ví dụ.
3. Software Engineering khác khoa học máy tính, và khác kỹ thuật hệ thống thế nào?
4. Liệt kê và giải thích bốn hoạt động chung của một quy trình phần mềm.
5. Mô hình quy trình là gì? Nêu ba góc nhìn trên S40.
6. Nêu bốn thuộc tính của phần mềm tốt.
7. Theo S41, với phần mềm đặt hàng, phát triển hay tiến hóa tốn hơn? Vì sao?
8. Dựa vào S21–S22, lập luận rằng thất bại phần mềm phần lớn không phải vấn đề lập trình.
9. Ý tưởng nào nối sáu thời kỳ của Software Engineering?
10. Nêu bốn vấn đề trách nhiệm nghề nghiệp và ba nguyên tắc ACM/IEEE.

> [!question]- Đáp án ngắn
> 1. Một ngành kỹ thuật liên quan tới lý thuyết, phương pháp và công cụ cho việc phát triển phần mềm chuyên nghiệp; hiệu quả chi phí, đúng hạn, chất lượng cao, thỏa mãn nhu cầu khách hàng (S18).
> 2. Đại trà: bán cho nhiều khách hàng (trình soạn thảo văn bản); đặt hàng: làm theo đặc tả của một khách hàng (hệ thống tính lương của một công ty) (S35).
> 3. Khoa học máy tính: lý thuyết và nền tảng; SE: phát triển và chuyển giao thực tế (S37). Kỹ thuật hệ thống bao gồm phần cứng, phần mềm và quy trình; SE là phần phần mềm của nó (S38).
> 4. Đặc tả (xây gì, ràng buộc), phát triển (làm ra), thẩm định (kiểm tra đáp ứng nhu cầu khách hàng), tiến hóa (thay đổi) (S39).
> 5. Biểu diễn đơn giản hóa của quy trình theo một góc nhìn: luồng công việc, luồng dữ liệu, vai trò/hành động (S40).
> 6. Khả năng bảo trì, độ tin cậy, hiệu quả, khả năng chấp nhận (S51).
> 7. Tiến hóa thường vượt phát triển: hiểu code, sửa lỗi, chức năng, quy tắc và môi trường mới (S41).
> 8. Chỉ khoảng một phần ba dự án thành công (S21), và nguyên nhân hàng đầu là thiếu đóng góp của người dùng và yêu cầu thiếu hoặc thay đổi (S22).
> 9. Mỗi thời kỳ rút ngắn vòng phản hồi giữa việc viết phần mềm và việc biết nó có chạy đúng không (S31).
> 10. Bảo mật thông tin, năng lực, quyền sở hữu trí tuệ, lạm dụng máy tính (S54–S55); ví dụ PUBLIC, PRODUCT, JUDGMENT (S58–S59).

## Tài liệu tham khảo

- Slide bài giảng: `Introduction (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 1.
- ACM/IEEE-CS, *Software Engineering Code of Ethics and Professional Practice*.

[[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-processes|Bài tiếp]]
