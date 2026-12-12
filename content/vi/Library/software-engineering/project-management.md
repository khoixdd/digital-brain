---
title: Bài 3 — Quản lý dự án (Project Management)
note_id: software-engineering-project-management
lang: vi
type: article
order: 3
sources:
  - Project Management (local teaching source) (slides 1–57)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapters 22–23
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: 277b807b4fa7
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Project Management (local teaching source)` (57 slide). **(S38)** nghĩa là "slide 38". Slide 19 và 40 là sơ đồ và được đọc dưới dạng ảnh. Các bài tập trên lớp (S29–S30, S48) được mô tả nhưng không giải cho một nhóm thật.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ có lời giải không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/software-processes|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-requirements|Bài tiếp]]

## Vì sao bài này quan trọng

Bài 1 cho thấy phần lớn dự án phần mềm trễ hạn, vượt ngân sách hoặc thất bại, và nguyên nhân hiếm khi nằm ở code. **Quản lý dự án (project management)** là công việc giữ cho dự án đi đúng hướng: quyết định làm gì và theo thứ tự nào, ước lượng mất bao lâu, phát hiện những gì có thể hỏng trước khi nó xảy ra, và giữ cho nhóm làm việc tốt với nhau. Bài này nói về vai trò và kỹ năng của người quản lý dự án, **lập kế hoạch**, **lập lịch** (mốc, biểu đồ Gantt), **ước lượng** (kể cả planning poker), **quản lý rủi ro** (với công thức mức phơi nhiễm rủi ro mà bạn cần tính được) và **xây dựng nhóm**.

**Lộ trình.**

1. Người quản lý dự án: mục tiêu, vai trò và kỹ năng (§1).
2. Lập kế hoạch dự án: đầu vào, kỹ thuật, các bản kế hoạch (§2).
3. Lập lịch và ước lượng (§3).
4. Quản lý rủi ro: nhận diện, phân tích, lập kế hoạch, giám sát (§4).
5. Xây dựng và quản lý nhóm (§5).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/software-processes|Bài 2]] (các mô hình quy trình; kế hoạch phụ thuộc vào quy trình được chọn).

## 1. Người quản lý dự án

Mục tiêu của quản lý dự án là giao phần mềm **đúng hạn**, **trong ngân sách**, **đúng yêu cầu**, với **chất lượng cao** và **khách hàng hài lòng** (S3). Nó quyết định thành công của dự án; trách nhiệm thuộc về quản lý dự án, quản lý chương trình, trưởng nhóm, quản lý kiểm thử và những người khác (S3).

**Người quản lý dự án (project manager, PM)** dẫn dắt nhóm đạt mục tiêu dự án và đóng nhiều vai trò, làm việc với các bên liên quan, nhà cung cấp, khách hàng, người dùng cuối, nhà tài trợ, ban chỉ đạo, văn phòng quản lý dự án (PMO) và quản lý nguồn lực (S4). Phạm vi ảnh hưởng của PM gồm bốn cấp (S5): **dự án** (dẫn dắt nhóm; quản lý phạm vi, tiến độ, ngân sách, chất lượng), **tổ chức** (PMO, nhà tài trợ, các ủy ban), **ngành** (thực hành tốt, cộng đồng như PMI và IPMA) và **chuyên môn** (đóng góp tri thức, hướng dẫn người khác). Một điểm then chốt: PM **hiếm khi có quyền trực tiếp** với nguồn lực và phải **gây ảnh hưởng mà không cần quyền lực**, bằng thuyết phục và thương lượng (S5).

Ba nhóm kỹ năng (S6–S9):

| Nhóm kỹ năng | Bao gồm |
| --- | --- |
| **Quản lý dự án kỹ thuật** | tiến độ, vấn đề và rủi ro, chi phí, nguồn lực; quyết định kỹ thuật như quy trình (Scrum hay RUP), ước lượng và xếp ưu tiên (S7) |
| **Quản lý chiến lược và kinh doanh** | giá trị kinh doanh, gắn với chiến lược (ROI, KPI), phân tích chi phí–lợi ích, quản lý thay đổi, tư duy hệ thống, nhận thức danh mục dự án (S8) |
| **Lãnh đạo** | tạo động lực, huấn luyện, hỗ trợ; tầm nhìn, lạc quan, niềm tin, lắng nghe chủ động, trung thực, ghi nhận người khác, quản lý kỳ vọng, học suốt đời (S9) |

Các hoạt động quản lý thường gặp (S10): viết đề xuất, ước lượng và tính chi phí, lập kế hoạch và lịch, xây dựng nhóm, giám sát và kiểm soát, quan hệ với khách hàng và người dùng, báo cáo.

**Vì sao dự án phần mềm khác biệt** (S11): phần mềm **vô hình** (không nhìn thấy tiến độ), **linh hoạt** (dễ thay đổi, nên thay đổi thường xuyên), quy trình phần mềm linh hoạt (không chuẩn hóa), và dự án **phụ thuộc vào yếu tố con người**.

## 2. Lập kế hoạch dự án

**Lập kế hoạch** xác định mục tiêu: làm gì, ai làm, khi nào (và như thế nào) (S13). Nó là việc **liên tục**: bắt đầu sớm, kéo dài tới cuối dự án, và kế hoạch được sửa để phản ánh thực tế. Hoạt động và sản phẩm của nó phụ thuộc vào quy trình được dùng; dự án agile cần ít kế hoạch ban đầu hơn dự án truyền thống (S13).

| Đầu vào (S14–S15) | Công cụ và kỹ thuật (S14, S16) | Đầu ra |
| --- | --- | --- |
| đề xuất dự án (mục tiêu, chi phí và rủi ro ban đầu, nhân sự); chính sách tổ chức; quy trình chuẩn (mẫu, thủ tục, hướng dẫn); dữ liệu lịch sử và bài học kinh nghiệm | đánh giá của chuyên gia (điều chỉnh quy trình, xếp ưu tiên, quyết định nguồn lực và kế hoạch), điều chỉnh quy trình, xếp ưu tiên, động não, danh sách kiểm tra, phỏng vấn, họp | nhiều bản kế hoạch |

Các **bản kế hoạch** (S17): kế hoạch phát triển phần mềm (SDP), ngân sách và tiến độ, kế hoạch nhân sự, kế hoạch đào tạo, kế hoạch quản lý rủi ro, kế hoạch kiểm thử, kế hoạch triển khai, kế hoạch quản lý cấu hình, kế hoạch quản lý chất lượng, giám sát và kiểm soát, kế hoạch nghiệm thu phần mềm.

Sáu hoạt động chính tạo nên **kế hoạch phát triển phần mềm** (S18):

1. ước lượng tổng công sức, chi phí và nhân sự;
2. lập kế hoạch các giai đoạn và vòng lặp;
3. xác định và điều chỉnh quy trình;
4. phân công vai trò và trách nhiệm;
5. lập kế hoạch đào tạo;
6. nhận diện và đánh giá rủi ro.

Lập kế hoạch hiệu quả, dưới dạng bậc thang (S19): xác định phạm vi → xây dựng kế hoạch → tổ chức công việc → lập lịch → áp dụng ước lượng → giám sát và điều chỉnh.

> [!question]- Tự kiểm tra — lập kế hoạch
> - Vì sao nói lập kế hoạch là liên tục? *Nó bắt đầu sớm, kéo dài suốt dự án, và kế hoạch được sửa khi thực tế thay đổi (S13).*
> - Nêu bốn bản kế hoạch ngoài kế hoạch phát triển phần mềm. *Ví dụ quản lý rủi ro, kiểm thử, nhân sự, quản lý cấu hình (S17).*

## 3. Lập lịch và ước lượng

### 3.1 Lập lịch

**Lập lịch (scheduling)** giao đúng người, đúng việc, đúng lúc (S21): chia nhỏ công việc và ước lượng thời gian, nguồn lực; tổ chức công việc chạy song song; giảm phụ thuộc, thời gian chờ và thời gian thừa; cân bằng khối lượng công việc. Nó cần trực giác và kinh nghiệm (S21).

Thách thức (S22):

- ước lượng từng việc rất khó; năng suất **không tỉ lệ thuận** với số người;
- **thêm người vào một dự án đang trễ làm nó trễ hơn** (chi phí giao tiếp, đào tạo thêm, phụ thuộc);
- chuyện bất ngờ luôn xảy ra, nên cần **dự phòng (contingency)**.

Công việc được tổ chức để tạo ra kết quả cụ thể (S23). Một **mốc (milestone)** là điểm kết thúc của một khoảng thời gian, thường được đánh dấu bằng một tập **sản phẩm bàn giao (deliverable)**, tức kết quả giao cho khách hàng hay người dùng. Ví dụ chuỗi phát hành: build 1, build 2, … bản ứng viên phát hành, alpha, beta, bản chính thức (GA) (S23).

**Biểu đồ Gantt** thể hiện công việc bằng các thanh (thời lượng, người thực hiện, tiến độ), có công việc con, mốc và bốn loại phụ thuộc (S24): **kết thúc–bắt đầu (finish-to-start)** (B bắt đầu sau khi A kết thúc, phổ biến nhất), **bắt đầu–bắt đầu**, **kết thúc–kết thúc**, **bắt đầu–kết thúc**.

### 3.2 Ước lượng

PM ước lượng bốn đại lượng (S25): **công sức (effort)** (tổng thời gian–người), **nhân sự (staff)** (số người), **tiến độ / thời gian** (thời lượng) và **chi phí (cost)** (tiền). Các ước lượng phục vụ đấu thầu, phân bổ ngân sách, tuyển dụng, lập lịch và quản lý chung.

Các cách ước lượng (S26):

| Loại | Ví dụ |
| --- | --- |
| Dựa trên kinh nghiệm, từ dưới lên | đánh giá chuyên gia trên cấu trúc phân rã công việc |
| Tương tự (kết hợp) | so với các dự án tương tự trước đây |
| Mô hình tham số (dựa trên mô hình) | COCOMO, SLIM, SEER-SEM, hồi quy |
| Mô hình theo kích thước | điểm chức năng, điểm use case, story point |
| Đồng thuận nhóm | planning poker, wideband Delphi |
| Giá để thắng | đấu thầu |

**Planning poker** ước lượng kích thước công việc bằng giờ lý tưởng, qua thảo luận để đạt đồng thuận (S27). Quy trình (S28):

1. mọi người họp lại;
2. chọn một chức năng làm **chuẩn**;
3. quyết định kích thước của nó (ví dụ 5 giờ lý tưởng);
4. ước lượng từng chức năng khác, lần lượt, **so với chuẩn**: mỗi người chọn một số trong **dãy Fibonacci**; nếu các ước lượng gần nhau thì sang chức năng kế; nếu không thì thảo luận và ước lượng lại.

Lợi ích: đồng thuận thường chính xác, mọi người hiểu công việc, yêu cầu chưa rõ lộ ra (S27).

> [!note] Bổ sung — một vòng planning poker
> Chức năng chuẩn "đăng nhập" là 5 giờ lý tưởng. Với "tìm sản phẩm", ba người chọn 8, 8 và 13; một người chọn 3. Người chọn 3 giải thích rằng mình quên bộ lọc; người chọn 13 giải thích rằng cơ sở dữ liệu chưa có chỉ mục. Sau thảo luận mọi người chọn 8 hoặc 13; một cuộc thảo luận ngắn nữa chốt 13. Bất đồng là hữu ích: nó làm lộ các giả định.

> [!question]- Tự kiểm tra — lập lịch và ước lượng
> - Vì sao thêm người vào một dự án đang trễ làm nó trễ hơn? *Người mới cần đào tạo và tăng chi phí giao tiếp, và nhiều việc không chia nhỏ được (S22).*
> - Mốc và sản phẩm bàn giao khác nhau thế nào? *Mốc là điểm kết thúc của một khoảng thời gian; sản phẩm bàn giao là kết quả giao cho khách hàng hay người dùng, thường đánh dấu một mốc (S23).*
> - Vì sao planning poker dùng dãy Fibonacci? *Slide chỉ quy định dùng số Fibonacci (S28); cách giải thích thường gặp là khoảng cách giữa các số tăng theo kích thước, khớp với độ bất định lớn hơn của việc lớn và tránh sự chính xác giả tạo.*

## 4. Quản lý rủi ro

### 4.1 Rủi ro và các loại rủi ro

Quản lý rủi ro nhằm **giảm thiểu tác động của rủi ro** (S32). Một **rủi ro (risk)** là khả năng một tình huống bất lợi xảy ra (ví dụ có người rời nhóm); nó có thể ảnh hưởng tiến độ hay nguồn lực, chất lượng hay hiệu năng phần mềm, chi phí, v.v. (S32). Rủi ro ảnh hưởng tới **dự án**, **sản phẩm** hoặc **kinh doanh** (S33):

| Rủi ro | Ảnh hưởng | Mô tả (S33) |
| --- | --- | --- |
| nhân sự nghỉ việc | dự án | nhân sự có kinh nghiệm rời đi trước khi xong |
| thay đổi lãnh đạo | dự án | lãnh đạo mới với ưu tiên khác |
| thiếu phần cứng | dự án | phần cứng thiết yếu giao trễ |
| thay đổi yêu cầu | dự án và sản phẩm | nhiều thay đổi yêu cầu hơn dự kiến |
| chậm đặc tả | dự án và sản phẩm | đặc tả giao diện đến trễ |
| ước lượng thiếu kích thước | dự án và sản phẩm | hệ thống lớn hơn ước lượng |
| công cụ CASE kém | sản phẩm | công cụ không hoạt động như kỳ vọng |
| thay đổi công nghệ | kinh doanh | công nghệ bị thay thế |
| cạnh tranh sản phẩm | kinh doanh | đối thủ ra sản phẩm trước |

### 4.2 Quy trình

Hai nhóm, mỗi nhóm ba hoạt động (S34–S35):

- **Đánh giá rủi ro**: **nhận diện** (danh sách kiểm tra, phân tích giả định và phân rã), **phân tích** (mô hình hiệu năng và chi phí, phân tích mạng và quyết định), **xếp ưu tiên** (mức phơi nhiễm rủi ro, đòn bẩy rủi ro, giảm rủi ro kết hợp).
- **Kiểm soát rủi ro**: **lập kế hoạch quản lý** (mua thông tin, né tránh, chuyển giao, giảm thiểu, lập kế hoạch cho từng rủi ro), **giải quyết** (bản mẫu, mô phỏng, đo chuẩn, bố trí nhân sự), **giám sát** (theo dõi mốc, theo dõi top-10, đánh giá lại, hành động khắc phục).

**Nhận diện** tìm năm loại rủi ro (S36–S37):

| Loại | Ví dụ rủi ro (S37) |
| --- | --- |
| Công nghệ | cơ sở dữ liệu không xử lý nổi số giao dịch mỗi giây như kỳ vọng; thành phần tái sử dụng có lỗi |
| Con người | không tuyển được người có kỹ năng cần thiết; nhân sự chủ chốt ốm vào lúc quan trọng; không có khóa đào tạo |
| Tổ chức | tái cấu trúc làm đổi người quản lý phụ trách; khó khăn tài chính làm cắt ngân sách |
| Yêu cầu | thay đổi buộc phải thiết kế lại lớn; khách hàng không hiểu tác động của thay đổi |
| Ước lượng | thời gian phát triển bị ước lượng thiếu; kích thước phần mềm bị ước lượng thiếu |

### 4.3 Phân tích và xếp ưu tiên: mức phơi nhiễm rủi ro

Đánh giá xác suất và mức nghiêm trọng của mỗi rủi ro (S38):

$$
\text{Risk exposure (RE)} = \text{Probability} \times \text{Loss}
$$

Xác suất có thể theo hạng mục (rất thấp … rất cao) hoặc là một số từ 0% tới 100%; tổn thất có thể theo hạng mục (thảm họa, nghiêm trọng, chịu được, không đáng kể) hoặc một con số như chi phí (S38). Để tính với hạng mục, bài giảng đổi chúng thành số (S39):

| Xác suất | Giá trị | Tổn thất | Giá trị |
| --- | --- | --- | --- |
| Unlikely | 10 | Negligible | 10 |
| Seldom | 25 | Insignificant | 25 |
| Occasional | 50 | Moderate | 50 |
| Likely | 75 | Serious | 75 |
| Frequently | 90 | Catastrophic | 90 |

Ma trận rủi ro (S40) tô màu mỗi tổ hợp là Thấp, Trung bình, Cao hoặc Rất cao; ví dụ Likely × Catastrophic và Frequently × Serious là **rất cao**, Occasional × Moderate là **cao**, Seldom × Serious là **trung bình**, và mọi ô Unlikely hay Negligible là **thấp**.

Ví dụ với hạng mục (S41):

| Rủi ro | Xác suất | Tổn thất | RE |
| --- | --- | --- | --- |
| khó khăn tài chính buộc cắt ngân sách | Seldom (25) | Catastrophic (90) | 2,250 |
| không tuyển được người có kỹ năng cần thiết | Likely (75) | Catastrophic (90) | 6,750 |
| nhân sự chủ chốt ốm vào lúc quan trọng | Occasional (50) | Serious (75) | 3,750 |
| thành phần tái sử dụng có lỗi | Occasional (50) | Serious (75) | 3,750 |
| thay đổi yêu cầu buộc thiết kế lại lớn | Occasional (50) | Serious (75) | 3,750 |
| tái cấu trúc làm đổi lãnh đạo | Likely (75) | Serious (75) | 5,625 |

Rủi ro được **xếp hạng theo RE**, cao nhất trước (S42). Với số (S42):

| Hạng | Rủi ro | Xác suất (%) | Tổn thất (người–tháng) | RE |
| --- | --- | --- | --- | --- |
| 1 | ước lượng thiếu nhân sự | 20 | 2 | 40 |
| 2 | nhân sự có kinh nghiệm rời đi | 15 | 2 | 30 |
| 3 | không tuyển kịp nhân sự có kinh nghiệm | 10 | 2 | 20 |
| 4 | khách hàng không hỗ trợ | 5 | 3 | 15 |

> [!note] Bổ sung — đọc đơn vị trên S42
> Trên S42 xác suất được viết dưới dạng phần trăm, nên 20 × 2 = 40 có đơn vị "phần trăm × người–tháng". Thứ hạng là đúng, nhưng **tổn thất kỳ vọng** là 0,20 × 2 = 0,4 người–tháng. Tương tự, các điểm theo hạng mục trên S39–S41 là điểm để xếp hạng, không phải tiền hay thời gian.

> [!question]- Tự kiểm tra — mức phơi nhiễm rủi ro
> - Một rủi ro Occasional với tổn thất Catastrophic. RE theo giá trị của S39 là bao nhiêu? *50 × 90 = 4.500.*
> - Xếp hạng: A (Likely, Moderate) và B (Seldom, Catastrophic). *A: 75 × 50 = 3.750; B: 25 × 90 = 2.250; A đứng trước.*
> - Một rủi ro có xác suất 30% và tổn thất 4 người–tháng. Tổn thất kỳ vọng? *0,30 × 4 = 1,2 người–tháng.*

### 4.4 Lập kế hoạch và giám sát

Các chiến lược cho mỗi rủi ro (S43): **né tránh (avoidance)** (giảm xác suất), **giảm thiểu (minimization)** (giảm tác động), **kế hoạch dự phòng (contingency plan)** (làm theo nếu rủi ro xảy ra), **chuyển giao rủi ro (risk transfer)** (ví dụ cho bên bảo hiểm hay nhà cung cấp) và **mua thông tin (buying information)** (ví dụ làm bản mẫu). Ví dụ (S44–S45):

| Rủi ro | Chiến lược |
| --- | --- |
| khó khăn tài chính / tái cấu trúc tổ chức | báo cáo với lãnh đạo cấp cao về đóng góp của dự án cho mục tiêu kinh doanh |
| khó tuyển dụng | cảnh báo khách hàng về khả năng chậm trễ; cân nhắc mua thành phần |
| nhân sự ốm | tổ chức lại để công việc chồng lấn và mọi người hiểu việc của nhau |
| thành phần có lỗi | thay bằng thành phần mua ngoài có độ tin cậy đã biết |
| thay đổi yêu cầu | giữ thông tin truy vết để đánh giá tác động; tối đa hóa che giấu thông tin trong thiết kế |
| hiệu năng cơ sở dữ liệu | cân nhắc mua cơ sở dữ liệu hiệu năng cao hơn |
| ước lượng thiếu thời gian phát triển | cân nhắc mua thành phần hoặc dùng bộ sinh chương trình |

**Chỉ báo rủi ro (risk indicator)** cảnh báo một rủi ro đang thành hiện thực (S46): công nghệ (phần cứng giao trễ, nhiều sự cố công nghệ), con người (tinh thần thấp, quan hệ kém, có nhiều cơ hội việc làm khác), tổ chức (tin đồn, lãnh đạo không hành động), yêu cầu (nhiều yêu cầu thay đổi, khách hàng phàn nàn), ước lượng (trễ tiến độ đã thỏa thuận, lỗi tồn đọng không được xử lý).

**Giám sát và kiểm soát** (S47): đánh giá lại mỗi rủi ro thường xuyên (xác suất thay đổi); giữ **danh sách top-10 rủi ro**; xem xét các rủi ro ưu tiên cao trong các cuộc họp quản lý và báo cáo hằng tuần; hành động khi vấn đề xảy ra.

## 5. Xây dựng và quản lý nhóm

Một sơ đồ tổ chức nhóm (S50) cho dự án 20 người gồm: quản lý dự án (PM, trưởng nhóm), phân tích nghiệp vụ, thiết kế (kiến trúc sư kỹ thuật, nhà thiết kế, DBA) và phát triển (backend, front-end, full-stack).

**Xây dựng nhóm (team building)** là quá trình làm cho mọi người làm việc cùng nhau và nâng cao hiệu quả của nhóm (S51). Mục tiêu: niềm tin và tinh thần đồng đội, thành tích cao, nâng cao kiến thức và kỹ năng, năng suất, sự gắn kết, trao quyền (S51). Kỹ thuật (S52): giao tiếp cởi mở và hiệu quả, tạo cơ hội gắn kết, xây dựng niềm tin, xử lý xung đột theo hướng xây dựng, cùng giải quyết vấn đề và cùng ra quyết định. Công cụ (S53): ngồi chung chỗ, công nghệ (họp video, nhắn tin), ghi nhận và khen thưởng, đào tạo và huấn luyện, đánh giá cá nhân và nhóm, họp.

**Quản lý nhóm** là theo dõi tiến độ và hiệu suất, phản hồi, giải quyết vấn đề, quản lý xung đột và rủi ro (S54). Công cụ (S55): kỹ năng làm việc nhóm (quản lý xung đột, ra quyết định, trí tuệ cảm xúc, gây ảnh hưởng, lãnh đạo) và chu trình giải quyết vấn đề bốn bước: nhận diện vấn đề → điều tra và phân tích → giải quyết → kiểm chứng giải pháp.

Những sai lầm thường gặp (S56): mục tiêu và phạm vi không rõ; đánh giá thấp độ phức tạp; giao tiếp đổ vỡ và vai trò không rõ; lập lịch và phân bổ nguồn lực kém; bỏ qua quản lý rủi ro.

Điểm chính (S57): quản lý dự án quyết định thành công; các hoạt động chính là xây dựng nhóm, lập kế hoạch, ước lượng, lập lịch, giám sát và kiểm soát; quản lý dự án là **lặp đi lặp lại**, từ đầu tới cuối.

> [!question]- Tự kiểm tra — nhóm
> Nêu bốn bước giải quyết vấn đề trên S55, và hai sai lầm thường gặp trên S56. *Nhận diện, điều tra và phân tích, giải quyết, kiểm chứng; ví dụ phạm vi không rõ, bỏ qua quản lý rủi ro.*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Mục tiêu của quản lý dự án** và **vì sao dự án phần mềm khác biệt** (vô hình, linh hoạt, yếu tố con người) (S3, S11).
> - **Ba nhóm kỹ năng của PM** và "gây ảnh hưởng mà không cần quyền lực" (S5–S9).
> - **Lập kế hoạch**: vì sao liên tục; đầu vào, kỹ thuật, danh sách kế hoạch, sáu hoạt động của SDP (S13–S18).
> - **Lập lịch**: mục tiêu, thách thức ("thêm người vào dự án trễ làm nó trễ hơn"), mốc và sản phẩm bàn giao, các phụ thuộc trong Gantt (S21–S24).
> - **Ước lượng**: công sức, nhân sự, thời gian, chi phí; các cách tiếp cận; các bước **planning poker** (S25–S28).
> - **Quản lý rủi ro**: rủi ro dự án / sản phẩm / kinh doanh; sáu hoạt động; năm loại rủi ro kèm ví dụ (S32–S37).
> - **Tính mức phơi nhiễm rủi ro** với hạng mục hoặc số, và xếp hạng rủi ro (S38–S42).
> - **Chiến lược rủi ro** (né tránh, giảm thiểu, dự phòng, chuyển giao, mua thông tin), chỉ báo, giám sát (S43–S47).
> - **Xây dựng và quản lý nhóm**; các sai lầm (S51–S56).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Nhiều người hơn không có nghĩa là xong sớm hơn**: thêm người khi đã trễ làm trễ thêm (S22).
- **Lập kế hoạch không làm một lần**: kế hoạch được sửa suốt dự án (S13).
- **Mốc ≠ sản phẩm bàn giao**: một thời điểm và một kết quả được giao (S23).
- **Rủi ro ≠ sự cố**: rủi ro là sự kiện có thể xảy ra trong tương lai với một xác suất; khi xảy ra nó thành sự cố được xử lý bằng kế hoạch dự phòng (S32, S43).
- **RE dùng để xếp hạng; nó không tự động là chi phí kỳ vọng**: hãy kiểm tra đơn vị (S39–S42).
- **Né tránh và giảm thiểu**: giảm khả năng xảy ra và giảm thiệt hại (S43).
- **PM hiếm khi ra lệnh trực tiếp cho nguồn lực**: họ gây ảnh hưởng (S5).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| Mục tiêu | đúng hạn, trong ngân sách, đúng yêu cầu, chất lượng, khách hàng hài lòng | S3 |
| Kỹ năng PM | kỹ thuật, chiến lược/kinh doanh, lãnh đạo | S6–S9 |
| Phần mềm khác biệt | vô hình, linh hoạt, phụ thuộc con người | S11 |
| Lập kế hoạch | liên tục; nhiều bản kế hoạch; sáu hoạt động của SDP | S13–S18 |
| Lập lịch | đúng người, đúng việc, đúng lúc; Gantt; mốc | S21–S24 |
| Ước lượng | công sức, nhân sự, thời gian, chi phí; planning poker | S25–S28 |
| Rủi ro | nhận diện, phân tích, xếp ưu tiên; lập kế hoạch, giải quyết, giám sát | S32–S35 |
| Mức phơi nhiễm rủi ro | xác suất × tổn thất; xếp hạng theo RE | S38–S42 |
| Chiến lược | né tránh, giảm thiểu, dự phòng, chuyển giao, mua thông tin | S43–S45 |
| Nhóm | niềm tin, giao tiếp, quản lý xung đột, giải quyết vấn đề | S51–S55 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **project manager (PM)** (quản lý dự án) | người dẫn dắt nhóm đạt mục tiêu dự án |
| **software development plan (SDP)** (kế hoạch phát triển phần mềm) | bản kế hoạch chính: công sức, giai đoạn, quy trình, vai trò, đào tạo, rủi ro |
| **milestone / deliverable** (mốc / sản phẩm bàn giao) | điểm kết thúc một giai đoạn / kết quả giao cho khách hàng hay người dùng |
| **Gantt chart** (biểu đồ Gantt) | biểu đồ thanh các công việc theo thời gian, kèm phụ thuộc |
| **effort** (công sức) | tổng thời gian–người, ví dụ người–tháng |
| **planning poker** | ước lượng theo nhóm bằng cách so các chức năng với một chuẩn, dùng số Fibonacci |
| **COCOMO, function points** | một mô hình ước lượng tham số; một thước đo kích thước chức năng |
| **risk** (rủi ro) | một sự kiện bất lợi có thể xảy ra với một xác suất |
| **risk exposure (RE)** (mức phơi nhiễm rủi ro) | xác suất × tổn thất, dùng để xếp hạng rủi ro |
| **contingency plan** (kế hoạch dự phòng) | phải làm gì nếu rủi ro thực sự xảy ra |
| **risk indicator** (chỉ báo rủi ro) | dấu hiệu sớm cho thấy rủi ro đang thành hiện thực |

## Câu hỏi ôn tập

1. Nêu các mục tiêu của quản lý dự án phần mềm.
2. Nêu ba điểm khác biệt giữa dự án phần mềm và các dự án khác.
3. Liệt kê sáu hoạt động chính tạo nên kế hoạch phát triển phần mềm.
4. Giải thích "thêm người vào một dự án đang trễ làm nó trễ hơn".
5. Mô tả bốn bước của planning poker.
6. Nêu ba loại ảnh hưởng của rủi ro (dự án, sản phẩm, kinh doanh), mỗi loại một ví dụ.
7. Nêu năm loại rủi ro và một ví dụ cho mỗi loại.
8. Tính RE của một rủi ro Likely với tổn thất Serious, và của một rủi ro có xác suất 40% và tổn thất 3 người–tháng.
9. Nêu năm chiến lược rủi ro trên S43.
10. Nêu ba kỹ thuật xây dựng một nhóm thành tích cao.

> [!question]- Đáp án ngắn
> 1. Đúng hạn, trong ngân sách, đúng yêu cầu, chất lượng cao, khách hàng hài lòng (S3).
> 2. Phần mềm vô hình; phần mềm linh hoạt; quy trình phần mềm linh hoạt; dự án phụ thuộc yếu tố con người (S11).
> 3. Ước lượng công sức, chi phí và nhân sự; lập kế hoạch giai đoạn và vòng lặp; xác định và điều chỉnh quy trình; phân công vai trò; lập kế hoạch đào tạo; nhận diện và đánh giá rủi ro (S18).
> 4. Người mới cần đào tạo và tăng chi phí giao tiếp, và các công việc có phụ thuộc, nên năng suất giảm trước khi tăng (S22).
> 5. Họp nhóm; chọn một chức năng chuẩn; định kích thước cho nó; ước lượng từng chức năng khác so với chuẩn bằng số Fibonacci, thảo luận tới khi các ước lượng hội tụ (S28).
> 6. Dự án: nhân sự nghỉ việc; sản phẩm: công cụ CASE kém; kinh doanh: cạnh tranh sản phẩm (S33).
> 7. Công nghệ (cơ sở dữ liệu chậm), con người (không tuyển được), tổ chức (cắt ngân sách), yêu cầu (thay đổi lớn), ước lượng (thiếu thời gian) (S37).
> 8. 75 × 75 = 5.625 (S39, S41); 0,40 × 3 = 1,2 người–tháng tổn thất kỳ vọng (40 × 3 = 120 theo dạng phần trăm của S42).
> 9. Né tránh, giảm thiểu, kế hoạch dự phòng, chuyển giao rủi ro, mua thông tin (S43).
> 10. Giao tiếp cởi mở, xây dựng niềm tin, xử lý xung đột theo hướng xây dựng (cũng như tạo cơ hội gắn kết, cùng giải quyết vấn đề và ra quyết định) (S52).

## Tài liệu tham khảo

- Slide bài giảng: `Project Management (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapters 22 (project management) và 23 (project planning).
- Project Management Institute, *PMBOK Guide* (được dẫn trên S4).

[[vi/Library/software-engineering/software-processes|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-requirements|Bài tiếp]]
