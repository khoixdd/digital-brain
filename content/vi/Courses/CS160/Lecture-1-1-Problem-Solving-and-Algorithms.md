---
title: "Bài 1.1 — Giới thiệu Hệ thống máy tính, Bộ nhớ và Lưu trữ (Introduction to Computer Systems, Memory, and Storage)"
note_id: cs160-lecture-1-1
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.1"
order: 11
sources:
  - "CS160_Week1.pdf (slides 1–32)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (listed in syllabus §7 and slide 6)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "5d4ee87bc426"
tags: [cs160, introduction, hardware, software, memory, data-representation, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week1.pdf` (slides 1–32). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối và mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, sơ đồ và code đã chạy kiểm chứng được thêm vào để hỗ trợ việc học; chúng không nằm trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Bài giảng mở đầu này (`Week 1: Introduction`, **S1**) tương ứng với phần đầu của **Chủ đề 1 (Topic 1)** trong đề cương môn học (§5: *"Introduction to computer science: problem solving, algorithms, programming with C++"*; ánh xạ được suy ra từ tiêu đề bộ slide). Trước khi viết chương trình C++, bộ slide nêu rõ những kỳ vọng của CS160 vượt ra ngoài cú pháp thuần túy và tổng quan toàn bộ ngăn xếp hệ thống máy tính — phần cứng, biểu diễn dữ liệu, bộ nhớ, phương tiện lưu trữ, mạng, bảo mật, các tầng phần mềm và công nghệ mới nổi — giúp người học hiểu cỗ máy sẽ thực thi thuật toán của mình.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích các mục tiêu giải quyết vấn đề, kỹ thuật phần mềm, cấu trúc môn học và lộ trình 10 chủ đề của CS160;
- phân biệt hardware (phần cứng), software (phần mềm), architecture/configuration (kiến trúc/cấu hình), specifications (thông số kỹ thuật) và các thành phần nhập/xuất/xử lý chính;
- chuyển đổi giữa bit, byte và các đơn vị dung lượng lớn hơn, đồng thời giải thích cách ký tự được mã hóa theo ASCII;
- phân biệt RAM, cache, virtual memory (bộ nhớ ảo), ROM, CMOS và các công nghệ lưu trữ thứ cấp (từ tính, quang học, flash);
- mô tả các khái niệm truyền thông dữ liệu cốt lõi, data bus, các loại mạng, dịch vụ Internet và các mối đe dọa bảo mật phổ biến;
- đối chiếu system software (phần mềm hệ thống) với application software (phần mềm ứng dụng) và tóm tắt các hướng công nghệ mới nổi và AI được giới thiệu trên slide.

## 1. Phạm vi môn học, mục tiêu và lộ trình đề cương

### 1.1 Mô tả môn học và mục tiêu kỹ thuật

CS160 giới thiệu các khái niệm nền tảng của khoa học máy tính: **problem solving** (giải quyết vấn đề), **algorithm and program design** (thiết kế thuật toán và chương trình), **data types** (kiểu dữ liệu), **control structures** (cấu trúc điều khiển), **subprograms** (chương trình con), **dynamic memory management** (quản lý bộ nhớ động), **simple data structures** (cấu trúc dữ liệu đơn giản) và **files** (tệp tin) **(S2)**.

Thay vì xem lập trình chỉ là học thuộc cú pháp rời rạc, môn học nhấn mạnh **(S3–S4)**:

- giới thiệu các khái niệm nền tảng của tin học **(S3)**;
- **giải quyết vấn đề**, thiết kế **thuật toán (algorithms)** cho lời giải và chuyển dịch các thuật toán đã kiểm thử sang ngữ pháp của một ngôn ngữ máy tính bậc cao **(S3)**;
- rèn luyện phong cách lập trình nhất quán và phương pháp tài liệu hóa nội bộ chương trình một cách có hệ thống **(S3)**;
- giới thiệu **vòng đời phần mềm (software life cycle)** cùng các mục tiêu thiết kế hệ thống — đặc biệt chú trọng phát triển chương trình **reliable** (tin cậy), **modifiable** (dễ sửa đổi), **understandable** (dễ hiểu) và **efficient** (hiệu quả) **(S4)**.

Như slide 3 nhấn mạnh trực tiếp: *"This course is not just a programming or C++ class!"* (Môn học này không chỉ là một lớp học lập trình hay học C++!) **(S3)**.

### 1.2 Đánh giá, tài liệu tham khảo và các chủ đề môn học

Bộ slide nêu tỷ trọng đánh giá của môn học **(S5)**:

- Project & Assignments (Đồ án & Bài tập): **35%**
- Mid-term exam (Thi giữa kỳ): **25%**
- Final exam (Thi cuối kỳ): **40%**
- Mọi hành vi đạo văn (plagiarism) đều dẫn đến điểm **0 cho toàn bộ môn học** **(S5)**.

> [!note] Bổ sung (Supplementary) — đối chiếu đề cương §6 và slide 5
> Đề cương chính thức (§6) cho cùng tổng tỷ trọng 35% / 25% / 40% khi tách Đồ án (15%) + Bài tập hàng tuần (20%) = 35%, Giữa kỳ (20%) + phần thực hành/giữa kỳ và Cuối kỳ (Lab Final 15% + Final exam 30% = 45%). Luôn theo dõi thông báo đề cương của học kỳ hiện tại để nắm cơ cấu điểm chi tiết.

Các giáo trình và tài liệu tham khảo chính được liệt kê trên slide **(S6)**:

- *C++ Primer Plus*, Stephen Prata, SAMS
- *Absolute C++*, Walter Savitch, Addison-Wesley
- Tài liệu tham khảo khác: *The C++ Programming Language*, Bjarne Stroustrup

Bài giảng phác thảo 10 chủ đề xuyên suốt học kỳ **(S7)**:

1. Introduction (Giới thiệu)
2. Data types, Input/Output (Kiểu dữ liệu, Nhập/Xuất)
3. Control flow statements (Câu lệnh điều khiển luồng)
4. Function and struct (Hàm và cấu trúc)
5. Array & string (Mảng & chuỗi ký tự)
6. Review & Midterm exam (Ôn tập & Thi giữa kỳ)
7. Pointers & Dynamic memory allocation (Con trỏ & Cấp phát bộ nhớ động)
8. Linked lists (Danh sách liên kết)
9. Stack & Queue (Ngăn xếp & Hàng đợi)
10. Files & Review for the final exam (Tệp tin & Ôn tập cuối kỳ)

## 2. Hệ thống máy tính, phần cứng và thiết bị ngoại vi

### 2.1 Máy tính là gì và các loại máy tính

**Computer** (máy tính) là một thiết bị điện tử thực hiện bốn chức năng **(S8)**:

1. tiếp nhận thông tin và chỉ thị từ người dùng,
2. thao tác/xử lý thông tin theo các chỉ thị đó,
3. hiển thị thông tin theo một cách nào đó, và
4. lưu trữ thông tin để truy xuất về sau.

Slide 8 đưa ra một mẫu quảng cáo máy tính để bàn (*Figure 1: Computer ad*) minh họa các thông số phần cứng và phần mềm cụ thể — chẳng hạn bộ xử lý lõi kép 2.6 GHz, 1 GB DDR2 SDRAM (nâng cấp tối đa 4 GB), ổ cứng 250 GB, ổ DVD+/-RW 16x, hệ điều hành, màn hình phẳng 17 inch, card đồ họa 256 MB, bàn phím công thái học, chuột quang có con lăn, card mạng và các khe mở rộng **(S8)**.

Các **loại máy tính** phổ biến trải dài từ thiết bị cá nhân đến hệ thống quy mô lớn **(S9, Figures 2–4)**:

- Máy tính cá nhân (PCs): máy tính để bàn (desktop), máy tính xách tay (notebook/laptop), máy tính bảng (tablets)
- Điện thoại thông minh (Smartphones)
- Máy tính lớn (Mainframe computers)
- Siêu máy tính (Supercomputers)

### 2.2 Phần cứng, phần mềm, kiến trúc và phần cứng xử lý

Một **computer system** (hệ thống máy tính) bao gồm cả phần cứng và phần mềm **(S10)**:

- **Hardware** (phần cứng) chỉ các thành phần vật lý của máy tính **(S10)**.
- **Software** (phần mềm) chỉ các thành phần phi vật lý của hệ thống máy tính — đặc biệt là các **programs** (chương trình), tức danh sách các chỉ thị mà máy tính cần để thực hiện một tác vụ cụ thể **(S10)**.
- Thiết kế và cấu tạo phần cứng của một máy tính cụ thể được gọi là **architecture** (kiến trúc) hoặc **configuration** (cấu hình) **(S10)**.
- Các chi tiết kỹ thuật của từng thành phần được gọi là **specifications** (thông số kỹ thuật) **(S10)**.

Bên trong thùng máy, **processing hardware** (phần cứng xử lý) xoay quanh **(S11, Figures 5–6)**:

- **Motherboard** (bo mạch chủ): bảng mạch điện tử chính của máy tính **(S11)**.
- **Microprocessor** (bộ vi xử lý): một trong những thành phần xử lý quan trọng nhất trên bo mạch chủ, ngày nay phổ biến là **multi-core CPU** (CPU đa nhân) **(S11)**.
- **Cards** (thẻ/bo mạch mở rộng): các bảng mạch có thể tháo lắp, chẳng hạn **graphics card** (card đồ họa) chứa **GPU** **(S11)**.

### 2.3 Thiết bị nhập và xuất

**Input** (dữ liệu vào) là dữ liệu hoặc chỉ thị người dùng nhập vào máy tính; **output** (kết quả ra) là kết quả của quá trình xử lý dữ liệu đầu vào đó **(S12)**. Các **peripheral devices** (thiết bị ngoại vi) đảm nhiệm chức năng nhập và xuất **(S12)**.

- **Input devices** (thiết bị nhập) cho phép người dùng nhập dữ liệu và ra lệnh **(S13, Figures 7–9)**:
  - **Keyboard** (bàn phím): gồm bố cục truyền thống với vùng phím chính, phím chức năng, phím soạn thảo và bàn phím số, cũng như thiết kế **ergonomic** (công thái học) trong *Figure 7*.
  - **Pointing devices** (thiết bị trỏ): **mouse** (chuột, có con lăn scroll wheel), **trackball** (bi lăn), **touch pad** (bàn di chuột) và **pointing stick** (núm trỏ) (*Figures 8–9*).
  - **Scanner** (máy quét).
- **Output devices** (thiết bị xuất) hiển thị kết quả xử lý dữ liệu **(S14–S15, Figures 10–11)**:
  - **Monitor** (màn hình): **LCD / flat panel** (màn hình phẳng) và **CRT** (*Figure 10*).
  - **Printer** (máy in): **laser**, **inkjet** (in phun) và **dot matrix** (in kim) (*Figure 11*).

> [!note] Bổ sung (Supplementary) — chu trình nhập–xử lý–xuất–lưu trữ
> Kết hợp các slide 8, 11–12, 17 và 19 cho thấy luồng vận hành von Neumann kinh điển mà mọi chương trình C++ trên console đều tuân theo (`cin` để nhập, CPU + RAM để xử lý, `cout` để xuất và tệp trên đĩa để lưu trữ bền vững):
>
> ```mermaid
> flowchart LR
>     In["Input Devices (Keyboard, Mouse, Scanner)"] -->|"Data & instructions"| CPU["Microprocessor (CPU) + RAM"]
>     CPU -->|"Store / retrieve"| Store["Storage Media (SSD, HDD, Optical, Flash)"]
>     Store -->|"Load program & data"| CPU
>     CPU -->|"Processed results"| Out["Output Devices (Monitor, Printer)"]
> ```

## 3. Biểu diễn dữ liệu: Bit, Byte và ASCII

Máy tính biểu diễn dữ liệu dạng số bằng các **binary digits (bits)** (chữ số nhị phân) **(S16)**. Một chuỗi **tám bit** được gọi là một **byte**, và các dung lượng lớn hơn được đo bằng **(S16)**:

- Kilobyte (**KB** hoặc **K**)
- Megabyte (**MB**)
- Gigabyte (**GB**)
- Terabyte (**TB**)

Các ký tự văn bản được biểu diễn bằng số thông qua chuẩn **ASCII** (**American Standard Code for Information Interchange**) **(S16)**. *Figure 13* trên slide 16 đưa ra bảng ví dụ mã ký tự và biểu diễn nhị phân 8 bit tương ứng **(S16)**:

| Ký tự | Mã (thập phân) | Số nhị phân (8 bit) |
| --- | --- | --- |
| `(space)` | 32 | `00100000` |
| `$` | 36 | `00100100` |
| `A` | 65 | `01000001` |
| `B` | 66 | `01000010` |
| `a` | 97 | `01100001` |
| `b` | 98 | `01100010` |
| `?` | 129 | `10000001` |
| `£` | 163 | `10100011` |
| `®` | 217 | `11011001` |
| `é` | 233 | `11101001` |

> [!note] Bổ sung (Supplementary) — tiền tố nhị phân so với thập phân và ASCII 7-bit so với mã mở rộng
> Hai điểm trong thực hành giáo trình giúp làm rõ slide 16:
> 1. **Quy ước KB/MB/GB/TB.** Khi đo dung lượng bộ nhớ (RAM), các tiền tố theo truyền thống dùng lũy thừa của hai:
>
> $$
> 1\text{ byte} = 8\text{ bits}, \qquad 1\text{ KiB} = 2^{10}\text{ bytes} = 1024\text{ bytes}
> $$
>
> Ngược lại, các hãng sản xuất ổ lưu trữ và chuẩn SI dùng lũy thừa của mười ($1\text{ KB} = 10^3 = 1000\text{ bytes}$, $1\text{ MB} = 10^6$, $1\text{ GB} = 10^9$, $1\text{ TB} = 10^{12}$), đó là lý do một ổ đĩa "1 TB" hiển thị số GiB nhỏ hơn trong hệ điều hành.
>
> 2. **ASCII chuẩn so với ký tự mở rộng 8 bit.** ASCII chuẩn là bộ mã **7 bit** phủ các mã `0–127` (bao gồm khoảng trắng `32`, `$` `36`, `A` `65`, `B` `66`, `a` `97`, `b` `98`). Các mã `128–255` trong *Figure 13* (như `129`, `163`, `217`, `233`) bắt nguồn từ các bảng ký tự mở rộng 8 bit cũ (nơi ký hiệu cụ thể phụ thuộc vào code page — ví dụ `129` không được gán trong ISO-8859-1 nên thường hiện thành `?`). Các hệ thống hiện đại dùng **Unicode / UTF-8**, giữ nguyên ASCII 7-bit (`0–127`) dưới dạng 1 byte đồng thời mã hóa nhất quán các ngôn ngữ như tiếng Việt trên mọi nền tảng.

## 4. Bộ nhớ và phương tiện lưu trữ

### 4.1 Bộ nhớ chính, cache, bộ nhớ ảo, ROM và CMOS

Slide 17 giới thiệu ba khái niệm bộ nhớ truy cập nhanh **(S17)**:

- **Random access memory (RAM)**: **volatile memory** (bộ nhớ khả biến — dữ liệu bị mất khi ngắt nguồn), gồm các công nghệ như SDRAM, DDR RAM, DDR2, DDR3 và DDR4 **(S17)**.
- **Cache memory** (bộ nhớ đệm): **RAM cache** hoặc **CPU cache** tốc độ cao **(S17)**.
- **Virtual memory** (bộ nhớ ảo): không gian đĩa cứng do hệ điều hành quản lý để mở rộng dung lượng RAM khả dụng **(S17, Figure 14)**.

*Figure 14* (*How virtual memory works*) minh họa chu trình hoán đổi 4 bước **(S17)**:

1. Máy tính đang chạy một chương trình xử lý văn bản chiếm phần lớn vùng chương trình trong RAM, đồng thời bạn muốn chạy thêm một chương trình bảng tính.
2. Hệ điều hành chuyển phân đoạn ít được sử dụng nhất (least-used segment) của chương trình xử lý văn bản sang bộ nhớ ảo trên đĩa.
3. Chương trình bảng tính được nạp vào vùng RAM vừa được giải phóng đó.
4. Nếu phân đoạn vừa chuyển của chương trình xử lý văn bản cần dùng lại về sau, nó được sao chép từ bộ nhớ ảo trở lại RAM, đồng thời một phân đoạn ít dùng khác sẽ phải được chuyển sang bộ nhớ ảo.

> [!note] Bổ sung (Supplementary) — quy trình hoán đổi bộ nhớ ảo (Figure 14)
> ```mermaid
> flowchart TD
>     A["1. RAM mostly full (Word Processor); user launches Spreadsheet"] --> B["2. OS moves least-used Word Processor segment to virtual memory on disk"]
>     B --> C["3. OS loads Spreadsheet into freed RAM"]
>     C --> D{"4. Is moved segment needed again?"}
>     D -- "No" --> C
>     D -- "Yes" --> E["Copy segment from virtual memory back into RAM; evict another infrequent segment"]
>     E --> C
> ```
>
> Hệ quả thực tiễn khi lập trình: RAM nhanh hơn đĩa rất nhiều, nên giữ tập dữ liệu đang xử lý gọn trong RAM (và CPU cache) giúp tránh thao tác hoán đổi đĩa tốn kém.

Slide 18 trình bày bộ nhớ firmware và cấu hình **(S18)**:

- **Read-only memory (ROM)**: **nonvolatile memory** (bộ nhớ bất biến — giữ dữ liệu ngay cả khi mất điện) và lưu trữ firmware như **BIOS** **(S18)**.
- **CMOS** (**Complementary metal oxide semiconductor memory**): **semipermanent memory** (bộ nhớ bán vĩnh cửu) dùng để lưu thông tin cấu hình phần cứng (nhờ pin nhỏ trên bo mạch chủ) **(S18)**.

### 4.2 Tệp tin và phương tiện lưu trữ thứ cấp

Một **computer file** (tệp máy tính) là một tập hợp dữ liệu được lưu trữ có đặt tên **(S19)**:

- **Executable file** (tệp thực thi) chứa các chỉ thị cho máy tính biết cách thực hiện một tác vụ cụ thể **(S19)**.
- **Data file** (tệp dữ liệu) do người dùng tạo ra **(S19)**.

Như minh họa ở *Figure 15* (*Storage devices and RAM*), thiết bị lưu trữ nhận thông tin từ RAM rồi ghi (**store**) lên phương tiện lưu trữ, và đọc (**retrieve**) dữ liệu đã lưu trở lại RAM **(S19)**.

Bài giảng phân loại phương tiện lưu trữ thành ba nhóm vật lý **(S20–S22)**:

| Nhóm lưu trữ | Ví dụ trên slide | Cơ chế vật lý (*Figures 16–19*) | Slide |
| --- | --- | --- | --- |
| **Magnetic media** (lưu trữ từ) | Ổ đĩa cứng (hard disk), băng từ (tape), đĩa mềm (floppy disk) | Đầu đọc-ghi từ hóa các hạt trên bề mặt từ tính; đảo cực từ tạo ra các mẫu biểu diễn bit | **(S20)** |
| **Optical storage** (lưu trữ quang) | CD, CD-ROM, CD-R, CD-RW, DVD, HD-DVD, Blu-ray (slide ghi *Blueray*) | Tia laser đọc các hố tối (không phản xạ) và vùng phản xạ trên mặt đĩa | **(S21)** |
| **Flash memory** (bộ nhớ flash) | Thẻ nhớ (memory cards), USB flash, Ổ cứng thể rắn (SSD) | Bộ nhớ điện tử thể rắn bất biến (không có đĩa quay hay đầu đọc laser) | **(S22)** |

## 5. Truyền thông dữ liệu, bus dữ liệu, mạng và Internet

### 5.1 Truyền thông dữ liệu và bus dữ liệu

**Data communications** (truyền thông dữ liệu) là việc truyền dữ liệu văn bản, số, âm thanh hoặc video từ máy tính này sang máy tính khác hoặc tới thiết bị ngoại vi **(S23)**. Các thành phần chính gồm **(S23)**:

- **Sender and receiver** (bên gửi và bên nhận)
- **Channel** (kênh truyền)
- **Protocol** (giao thức)
- **Device driver (driver)** (trình điều khiển thiết bị)

Bên trong máy tính, **data bus** (bus dữ liệu) là đường truyền giữa **microprocessor**, **RAM** và các **peripherals** **(S24)**. *Figure 21* cùng sơ đồ cổng kết nối minh họa các cổng mở rộng và đầu nối ngoài như **USB**, nguồn điện, chuột/bàn phím, âm thanh, màn hình, loa/micro, IEEE 1394, cổng mạng và đường dây điện thoại **(S24)**.

### 5.2 Mạng máy tính, viễn thông và Internet

Một **network** (mạng) kết nối một máy tính với các máy tính và thiết bị ngoại vi khác, cho phép chia sẻ dữ liệu và tài nguyên **(S25, Figure 22)**:

- Cần có **Network interface card (NIC)** (card giao diện mạng) **(S25)**.
- Các loại mạng được liệt kê: **LAN** (Local Area Network), **WAN** (Wide Area Network), **WLAN** (Wireless LAN) và **WiMax** **(S25)**.
- *Figure 22* mô tả một cấu hình mạng điển hình kết nối các máy trạm (gồm máy trạm cục bộ), một **server** (máy chủ) và một **printer** (máy in) dùng chung **(S25)**.

**Telecommunications** (viễn thông) là việc truyền thông qua khoảng cách tương đối xa bằng đường dây điện thoại hoặc kênh dẫn dữ liệu khác **(S26)**, gồm:

- **Modem** (chuyển đổi giữa **digital** [tín hiệu số] và **analog signals** [tín hiệu tương tự]) **(S26)**
- **DSL** và **ADSL** **(S26)**

**The Internet** là mạng lớn nhất thế giới, kết nối hàng triệu người **(S27)**, hỗ trợ các dịch vụ như:

- **Electronic mail** (thư điện tử / email) **(S27)**
- **World Wide Web** (WWW): các **web pages** (trang web) tổ chức thành **web sites** (website) (*Figure 23*) **(S27)**

## 6. Mối đe dọa bảo mật máy tính và biện pháp phòng vệ

**Security** (bảo mật) chỉ các bước chủ sở hữu máy tính thực hiện để ngăn chặn việc sử dụng trái phép hoặc gây hư hại cho máy tính **(S28, Figure 24)**:

- **Malware** (phần mềm độc hại): gồm **(S28)**:
  - **Viruses** (vi-rút — được phát hiện và xử lý bằng **antivirus software**, minh họa qua ảnh quét hoàn tất ở *Figure 24*)
  - **Spyware** (phần mềm gián điệp)
  - **Adware** (phần mềm quảng cáo độc hại)
- **Firewall** (tường lửa): rào cản mạng lọc lưu lượng trái phép **(S28)**.
- **Phishing** và **pharming**: các hình thức lừa đảo xã hội và điều hướng truy cập nhằm đánh cắp thông tin nhạy cảm **(S28)**.

## 7. Phần mềm hệ thống, phần mềm ứng dụng và công nghệ mới nổi

### 7.1 Phần mềm hệ thống so với phần mềm ứng dụng

Phần mềm được chia thành hai tầng chính **(S29–S30)**:

- **System software** (phần mềm hệ thống) quản lý các hoạt động nền tảng của máy tính **(S29, Figure 26)**:
  - **Operating system (OS)** (hệ điều hành): quản lý **system resources** (tài nguyên hệ thống) và hỗ trợ **multitasking** (đa nhiệm) **(S29)**.
  - **Utilities** (tiện ích hệ thống) **(S29)**.
  - **Programming languages** (ngôn ngữ lập trình) **(S29)**.
- **Application software** (phần mềm ứng dụng) giúp người dùng thực hiện các tác vụ cụ thể như **soạn thảo văn bản** (document production), **tính toán bảng tính** (spreadsheet calculations) và **quản lý cơ sở dữ liệu** (database management) **(S30, Figure 27)**.

### 7.2 Công nghệ mới nổi và trí tuệ nhân tạo

Hai slide cuối điểm qua các xu hướng điện toán hiện đại vượt ra ngoài hệ thống nhập môn **(S31–S32)**:

- **Emerging technologies** (công nghệ mới nổi) **(S31)**: Artificial intelligence & machine learning, Quantum computing (máy tính lượng tử), Blockchain, Internet of Things (IoT), Augmented Reality & Virtual Reality (AR/VR), Edge computing (điện toán biên) và Web 3.0.
- **Artificial intelligence** (trí tuệ nhân tạo) **(S32)**: Machine learning và Deep learning, Transformer và Large Language Models (LLM), Intelligent agents phát triển thành **Agentic AI**, Physical AI & robotics và Artificial General Intelligence (AGI).

## 8. Bổ sung — Kiểm chứng biểu diễn dữ liệu và bộ nhớ ảo bằng C++ và Python

Vì CS160 hướng tới lập trình C++, chương trình C++17 đã biên dịch và chạy kiểm chứng dưới đây in ra kích thước theo byte và bit của `char` và `int` trên hệ thống Linux 64-bit, đồng thời xác minh các mẫu nhị phân ASCII 8-bit từ *Figure 13* **(S16)**:

```cpp
#include <bitset>
#include <iostream>

int main() {
    char samples[] = {' ', '$', 'A', 'B', 'a', 'b'};
    std::cout << "sizeof(char) = " << sizeof(char) << " byte (" << sizeof(char) * 8 << " bits)\n";
    std::cout << "sizeof(int)  = " << sizeof(int) << " bytes (" << sizeof(int) * 8 << " bits)\n";
    for (char c : samples) {
        unsigned int code = static_cast<unsigned char>(c);
        std::cout << "'" << c << "' -> ASCII " << code
                  << " -> binary " << std::bitset<8>(code) << "\n";
    }
    return 0;
}
```

Khi biên dịch và chạy với `g++ -std=c++17`, kết quả thu được là:

```text
sizeof(char) = 1 byte (8 bits)
sizeof(int)  = 4 bytes (32 bits)
' ' -> ASCII 32 -> binary 00100000
'$' -> ASCII 36 -> binary 00100100
'A' -> ASCII 65 -> binary 01000001
'B' -> ASCII 66 -> binary 01000010
'a' -> ASCII 97 -> binary 01100001
'b' -> ASCII 98 -> binary 01100010
```

Chú ý cách `'a'` (`01100001` = 97) chỉ khác `'A'` (`01000001` = 65) đúng một bit (giá trị $32 = 2^5$).

Đoạn script Python dùng thư viện chuẩn có thể chạy trực tiếp này kiểm tra các hàng ASCII chuẩn trong *Figure 13* **(S16)**, in phép đổi đơn vị byte nhị phân và mô phỏng quy trình 4 bước hoán đổi phân đoạn ít dùng nhất trong bộ nhớ ảo từ *Figure 14* **(S17)**:

```python
from collections import OrderedDict

# 1. Verify Figure 13 standard ASCII entries (decimal code and 8-bit binary)
fig13_samples = [" ", "$", "A", "B", "a", "b"]
for ch in fig13_samples:
    code = ord(ch)
    label = "(space)" if ch == " " else ch
    print(f"{label:7s} -> {code:3d} -> {code:08b}")

# 2. Byte unit conversions (binary 1024-based)
print(f"1 KiB = {1024} bytes | 1 MiB = {1024 ** 2} bytes | 1 GiB = {1024 ** 3} bytes")

# 3. Simulate Figure 14 virtual memory segment swapping (LRU replacement, RAM capacity = 2)
def access_segment(ram, disk, segment, capacity=2):
    if segment in ram:
        ram.move_to_end(segment)
        return f"hit {segment}"
    action = f"load {segment}"
    if segment in disk:
        disk.remove(segment)
        action = f"swap-in {segment}"
    if len(ram) >= capacity:
        evicted, _ = ram.popitem(last=False)  # least-used segment moves to virtual memory
        disk.append(evicted)
        action += f" (evict {evicted} -> disk)"
    ram[segment] = True
    return action

ram, disk = OrderedDict(), []
for seg in ["WordProc_Core", "WordProc_Spell", "Spreadsheet", "WordProc_Core"]:
    event = access_segment(ram, disk, seg)
    print(f"{event} | RAM={list(ram.keys())} | Disk={disk}")
# (space) ->  32 -> 00100000
# $       ->  36 -> 00100100
# A       ->  65 -> 01000001
# B       ->  66 -> 01000010
# a       ->  97 -> 01100001
# b       ->  98 -> 01100010
# 1 KiB = 1024 bytes | 1 MiB = 1048576 bytes | 1 GiB = 1073741824 bytes
# load WordProc_Core | RAM=['WordProc_Core'] | Disk=[]
# load WordProc_Spell | RAM=['WordProc_Core', 'WordProc_Spell'] | Disk=[]
# load Spreadsheet (evict WordProc_Core -> disk) | RAM=['WordProc_Spell', 'Spreadsheet'] | Disk=['WordProc_Core']
# swap-in WordProc_Core (evict WordProc_Spell -> disk) | RAM=['Spreadsheet', 'WordProc_Core'] | Disk=['WordProc_Spell']
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **CS160 không chỉ là học cú pháp C++.** Môn học chú trọng giải quyết vấn đề, thiết kế thuật toán, các phẩm chất kỹ thuật phần mềm (tin cậy, dễ sửa đổi, dễ hiểu, hiệu quả) và tài liệu hóa bên cạnh ngữ pháp C++ **(S3–S4)**.
- **Memory (bộ nhớ) khác với storage (lưu trữ) — khả biến so với bất biến.** RAM là bộ nhớ chính **khả biến** nhanh, mất dữ liệu khi tắt nguồn; lưu trữ thứ cấp (HDD, SSD, quang học, flash) và ROM là **bất biến** **(S17–S22)**.
- **Bộ nhớ ảo (virtual memory) không phải là RAM vật lý bổ sung.** Bộ nhớ ảo dùng không gian đĩa do hệ điều hành quản lý để hoán đổi các phân đoạn chương trình ít dùng khi RAM vật lý đầy **(S17)**.
- **Executable file khác với data file.** Tệp thực thi chứa chỉ thị máy cho một tác vụ, còn tệp dữ liệu chứa dữ liệu do người dùng tạo; cả hai nằm trên bộ nhớ lưu trữ cho đến khi được nạp vào RAM để chạy hoặc chỉnh sửa **(S19)**.
- **ASCII 7-bit khác với các bảng mã mở rộng 8-bit.** ASCII chuẩn định nghĩa các mã `0–127`; các mã `128–255` trong *Figure 13* thuộc về các phần mở rộng 8-bit cũ, trong khi hệ thống hiện đại chuẩn hóa theo Unicode / UTF-8 **(S16)**.
- **Internet khác với World Wide Web.** Internet là hạ tầng mạng vật lý/logic toàn cầu; World Wide Web (web pages và web sites) cùng email là các dịch vụ chạy trên nền hạ tầng đó **(S27)**.
- **System software khác với application software.** Phần mềm hệ thống (OS, tiện ích, ngôn ngữ lập trình) quản lý bản thân máy tính; phần mềm ứng dụng giúp người dùng thực hiện tác vụ đầu cuối như soạn thảo văn bản hay bảng tính **(S29–S30)**.

## Tóm tắt

- CS160 giới thiệu giải quyết vấn đề, thuật toán, thiết kế chương trình, các cấu trúc cơ bản/động trong C++ và tệp tin, gắn với vòng đời phần mềm và các mục tiêu thiết kế kỹ thuật **(S2–S7)**.
- Máy tính tiếp nhận dữ liệu vào, xử lý dữ liệu theo chỉ thị trên phần cứng (bo mạch chủ, CPU đa nhân, GPU), xuất kết quả và lưu trữ dữ liệu **(S8–S15)**.
- Dữ liệu được biểu diễn bằng bit và byte (`1 byte = 8 bits`), trong đó ký tự được mã hóa qua các chuẩn như ASCII **(S16)**.
- Bộ nhớ chính gồm RAM khả biến, CPU/RAM cache, bộ nhớ ảo trên đĩa do hệ điều hành quản lý, ROM bất biến (BIOS) và CMOS bán vĩnh cửu; lưu trữ thứ cấp gồm đĩa từ, đĩa quang và bộ nhớ flash **(S17–S22)**.
- Truyền thông dữ liệu dựa vào bên gửi, bên nhận, kênh truyền, giao thức và trình điều khiển thiết bị; các thành phần bên trong giao tiếp qua data bus, còn các máy tính kết nối qua LAN/WAN/WLAN/WiMax, viễn thông và Internet **(S23–S27)**.
- Bảo mật máy tính chống lại malware (vi-rút, spyware, adware), phishing và pharming bằng các công cụ như phần mềm diệt vi-rút và tường lửa **(S28)**.
- Phần mềm gồm phần mềm hệ thống và phần mềm ứng dụng, trong khi điện toán hiện đại mở rộng sang các lĩnh vực mới nổi như AI, LLM, agentic AI, điện toán lượng tử và IoT **(S29–S32)**.

## Câu hỏi ôn tập

1. Vì sao slide 3 nói CS160 *"not just a programming or C++ class"*? Liệt kê bốn phẩm chất thiết kế hệ thống được nhấn mạnh ở slide 4.
2. Phân biệt **hardware**, **software**, **architecture/configuration** và **specifications**.
3. Dựa vào *Figure 13* **(S16)**, cho biết mã ASCII thập phân và số nhị phân 8 bit của `' '` (khoảng trắng), `'A'` và `'a'`. Một khối 4 byte có bao nhiêu bit?
4. Giải thích sự khác nhau giữa **RAM**, **cache memory**, **virtual memory**, **ROM** và **CMOS**. Loại nào là bộ nhớ khả biến (volatile)?
5. Trình bày bốn bước hoán đổi bộ nhớ ảo minh họa ở *Figure 14* **(S17)**.
6. So sánh phương tiện lưu trữ **từ tính (magnetic)**, **quang học (optical)** và **flash** về cơ chế vật lý và ví dụ trên các slide 20–22.
7. Liệt kê bốn thành phần/khái niệm của **truyền thông dữ liệu** trên slide 23, và định nghĩa **data bus** **(S24)**.
8. Phân biệt **malware** (viruses, spyware, adware), **phishing** và **pharming**, đồng thời nêu hai biện pháp phòng vệ trên slide 28.
9. **System software** và **application software** khác nhau như thế nào? Nêu hai ví dụ cho mỗi loại từ các slide 29–30.

> [!question]- Đáp án ngắn
> 1. Vì CS160 tập trung vào giải quyết vấn đề, thiết kế thuật toán, tài liệu hóa và vòng đời phần mềm — không chỉ học cú pháp C++. Bốn phẩm chất là phát triển chương trình **reliable** (tin cậy), **modifiable** (dễ sửa đổi), **understandable** (dễ hiểu) và **efficient** (hiệu quả).
> 2. **Hardware** = thành phần vật lý; **software** = chương trình/chỉ thị phi vật lý; **architecture/configuration** = thiết kế và cấu tạo phần cứng; **specifications** = chi tiết kỹ thuật của từng thành phần.
> 3. `' '` = 32 (`00100000`), `'A'` = 65 (`01000001`), `'a'` = 97 (`01100001`). 4 byte = $4 \times 8 = 32$ bit.
> 4. **RAM** là bộ nhớ làm việc chính khả biến; **cache** là bộ nhớ đệm siêu nhanh giữa CPU/RAM; **virtual memory** mở rộng RAM bằng không gian đĩa; **ROM** là bộ nhớ firmware bất biến (ví dụ BIOS); **CMOS** là bộ nhớ cấu hình bán vĩnh cửu. Chỉ RAM (và cache) là khả biến.
> 5. (1) RAM gần đầy bởi một chương trình đang chạy (xử lý văn bản) khi mở thêm chương trình khác (bảng tính); (2) hệ điều hành chuyển phân đoạn ít dùng nhất sang bộ nhớ ảo trên đĩa; (3) chương trình mới được nạp vào phần RAM vừa trống; (4) khi cần lại phân đoạn đã chuyển, nó được chép về RAM và một phân đoạn ít dùng khác được đưa ra đĩa.
> 6. **Từ tính** (HDD, băng từ, đĩa mềm): sắp xếp cực từ của các hạt từ tính; **Quang học** (CD, DVD, HD-DVD, Blu-ray): laser đọc hố tối so với bề mặt phản xạ; **Flash** (thẻ nhớ, USB flash, SSD): bộ nhớ điện tử thể rắn bất biến.
> 7. **Sender and receiver** (bên gửi và bên nhận), **channel** (kênh truyền), **protocol** (giao thức) và **device driver** (trình điều khiển thiết bị). **Data bus** là đường truyền nội bộ nối bộ vi xử lý, RAM và các thiết bị ngoại vi.
> 8. **Malware** là phần mềm gây hại chạy trên hệ thống (viruses, spyware, adware); **phishing** và **pharming** lừa hoặc điều hướng người dùng để đánh cắp thông tin. Biện pháp phòng vệ trên slide: **antivirus software** và **firewall**.
> 9. **System software** quản lý hoạt động cốt lõi của máy tính (ví dụ: hệ điều hành, tiện ích, ngôn ngữ lập trình); **application software** thực hiện tác vụ cụ thể cho người dùng (ví dụ: soạn thảo văn bản, bảng tính, quản lý cơ sở dữ liệu).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week1.pdf` (slides 1–32), CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan & §7 Resources (riêng tư).
- Giáo trình liệt kê ở đề cương §7 và slide 6: Stephen Prata, *C++ Primer Plus* (SAMS); Walter Savitch, *Absolute C++* (Addison-Wesley); Bjarne Stroustrup, *The C++ Programming Language*. (Ghi chú: các hình 1–27 trên slide xuất phát từ một giáo trình khái niệm máy tính nhập môn; nhận xét, slide không trích nguồn.)

Môn học: [[vi/Courses/CS160/index|CS160]]
