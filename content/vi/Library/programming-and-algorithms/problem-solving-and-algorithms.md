---
title: Bài 1.1 — Giới thiệu Hệ thống máy tính, Bộ nhớ và Lưu trữ (Introduction to Computer Systems, Memory, and Storage)
note_id: programming-and-algorithms-problem-solving-and-algorithms
lang: vi
type: article
order: 11
sources:
  - "Programming: weekly slides 1 (local source) (slides 1–32)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (có trong đề cương §7 và slide 6)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: b86e5134b31e
tags:
  - programming-and-algorithms
  - introduction
  - hardware
  - software
  - memory
  - data-representation
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 1 (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. Các khối **Tìm hiểu thêm (Going further)** là tùy chọn; lần đọc đầu có thể bỏ qua.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Trước khi viết chương trình, bạn cần hình dung được cỗ máy sẽ chạy chúng. Bài đầu tiên này giới thiệu môn học, rồi dẫn bạn đi một vòng quanh máy tính: nó gồm những bộ phận nào, lưu thông tin dưới dạng 0 và 1 ra sao, dữ liệu được giữ ở đâu, các máy tính nói chuyện với nhau thế nào, và có những loại phần mềm nào chạy trên đó. Chưa lập trình gì cả. Nhưng những từ bạn gặp ở đây (byte, RAM, hệ điều hành, tệp) sẽ quay lại trong mọi bài sau.

Bài gồm năm phần:

1. môn học này nói về gì (S2–S7);
2. máy tính là gì, và phần cứng của nó (S8–S15);
3. dữ liệu được biểu diễn, ghi nhớ và lưu trữ ra sao (S16–S22);
4. máy tính giao tiếp thế nào, và làm sao để an toàn (S23–S28);
5. phần mềm, và các công nghệ đang nổi lên (S29–S32).

**Trước khi bắt đầu:** không cần gì cả. Đây là bài đầu tiên của môn.

## 1. Về môn học

### 1.1 Programming & Algorithmic Thinking dạy gì

Môn học giới thiệu **các khái niệm nền tảng của khoa học máy tính**: giải quyết vấn đề, thiết kế thuật toán và chương trình, kiểu dữ liệu, cấu trúc điều khiển, chương trình con (hàm), quản lý bộ nhớ động, cấu trúc dữ liệu đơn giản và tệp (S2).

Mục tiêu của môn (S3–S4):

- giới thiệu các khái niệm nền tảng của tính toán;
- nhấn mạnh việc **giải quyết vấn đề**: thiết kế **thuật toán (algorithm)**, tức một cách làm từng bước, cho lời giải, kiểm thử nó, rồi chuyển nó sang một **ngôn ngữ lập trình bậc cao** (ở đây là C++);
- xây dựng **phong cách lập trình nhất quán** và thói quen **ghi chú ngay trong code** (comment);
- giới thiệu **vòng đời phần mềm (software life cycle)** và các mục tiêu của thiết kế hệ thống: chương trình **đáng tin cậy, dễ sửa đổi, dễ hiểu và hiệu quả**.

Slide nói thẳng: **"Môn này không chỉ là một lớp lập trình hay lớp C++!"** (S3). C++ là công cụ; kỹ năng thật sự là suy nghĩ thấu đáo một vấn đề.

> [!note] Bổ sung — Bốn phẩm chất nghĩa là gì
> - **Đáng tin cậy (reliable)**: lần nào cũng cho kết quả đúng, kể cả với dữ liệu bất thường.
> - **Dễ sửa đổi (modifiable)**: dễ thay đổi khi yêu cầu thay đổi.
> - **Dễ hiểu (understandable)**: người khác (hoặc chính bạn ba tháng sau) đọc được.
> - **Hiệu quả (efficient)**: không phí thời gian hay bộ nhớ.

### 1.2 Đánh giá, sách và các chủ đề

Đánh giá (S5): đồ án và bài tập 35%, thi giữa kỳ 25%, thi cuối kỳ 40%. **Phát hiện đạo văn là 0 điểm cả môn.** (Hãy luôn xem thông báo của học kỳ hiện tại để biết chi tiết.)

Sách (S6): *C++ Primer Plus* (Stephen Prata) và *Absolute C++* (Walter Savitch); thêm *The C++ Programming Language* (Bjarne Stroustrup).

Mười chủ đề của học kỳ (S7):

| # | Chủ đề | # | Chủ đề |
| --- | --- | --- | --- |
| 1 | Giới thiệu | 6 | Ôn tập & thi giữa kỳ |
| 2 | Kiểu dữ liệu, nhập/xuất | 7 | Con trỏ & cấp phát bộ nhớ động |
| 3 | Câu lệnh điều khiển luồng | 8 | Danh sách liên kết |
| 4 | Hàm và struct | 9 | Ngăn xếp & hàng đợi |
| 5 | Mảng & chuỗi | 10 | Tệp & ôn thi cuối kỳ |

## 2. Máy tính là gì?

### 2.1 Định nghĩa và các loại máy tính

**Máy tính** là một thiết bị điện tử (S8):

1. **nhận** thông tin và lệnh từ người dùng,
2. **xử lý** thông tin theo các lệnh đó,
3. **hiển thị** thông tin theo một cách nào đó, và
4. **lưu trữ** thông tin để lấy lại sau.

> [!note] Bổ sung — Nhập, xử lý, xuất, lưu trữ
> Bốn động từ này tạo thành một vòng mà bạn sẽ gặp trong mọi chương trình mình viết: đọc **đầu vào (input)**, **xử lý (process)** nó, hiển thị **đầu ra (output)**, và **lưu (store)** những gì cần giữ lại.
>
> ```mermaid
> flowchart LR
>   I["Input<br/>(keyboard, file)"] --> P["Process<br/>(CPU follows instructions)"]
>   P --> O["Output<br/>(screen, printer)"]
>   P <--> S["Storage<br/>(memory, disk)"]
> ```

Các loại máy tính (S9–S10): máy tính cá nhân (PC), máy để bàn, máy xách tay (laptop), máy tính bảng, điện thoại thông minh, máy tính lớn (mainframe) và siêu máy tính.

### 2.2 Phần cứng và phần mềm

Một **hệ thống máy tính** có hai mặt (S11):

- **Phần cứng (hardware)**: các bộ phận **vật lý**, sờ được.
- **Phần mềm (software)**: các thành phần **vô hình**, đặc biệt là các **chương trình**, tức những danh sách lệnh cho máy biết cách làm một việc.

Hai từ nữa trên slide (S11): cách thiết kế và chế tạo phần cứng của một máy tính gọi là **kiến trúc (architecture)** hay **cấu hình (configuration)**, còn các chi tiết kỹ thuật của từng bộ phận gọi là **thông số kỹ thuật (specifications)**.

> [!note] Bổ sung — Một hình ảnh so sánh
> Trong một căn bếp, bếp lò, nồi chảo và dao là **phần cứng**; công thức nấu ăn là **phần mềm**. Cùng một căn bếp có thể nấu nhiều món nhờ làm theo các công thức khác nhau, cũng như một máy tính chạy được nhiều chương trình.

### 2.3 Phần cứng xử lý

Bên trong vỏ máy (S12):

- **bo mạch chủ (motherboard)** là bảng mạch chính; mọi thứ đều nối vào nó;
- **bộ vi xử lý (microprocessor)**, tức **CPU**, nằm trên bo mạch chủ và là một trong những bộ phận quan trọng nhất: nó thực hiện các lệnh. CPU hiện nay là **đa nhân (multi-core)**, nghĩa là có nhiều bộ xử lý trong một con chip;
- **card** là các bảng mạch tháo rời được; **card đồ họa** chứa một **GPU**, bộ xử lý chuyên cho hình ảnh.

### 2.4 Thiết bị nhập và xuất

Dữ liệu và lệnh bạn đưa vào máy là **đầu vào (input)**; kết quả xử lý là **đầu ra (output)**. Các thiết bị làm việc nhập và xuất gọi là **thiết bị ngoại vi (peripheral devices)** (S13).

- **Thiết bị nhập** (S14): bàn phím (kể cả bàn phím công thái học); các thiết bị trỏ như chuột (có con lăn), trackball, touch pad và pointing stick; máy quét (scanner).
- **Thiết bị xuất** (S15): màn hình (LCD hay màn phẳng, và loại CRT cũ hơn); máy in (laser, phun mực và kim).

> [!question]- Tự kiểm tra
> Màn hình cảm ứng là thiết bị nhập hay thiết bị xuất?
>
> **Đáp án.** Cả hai: nó hiển thị đầu ra và nhận các lần chạm làm đầu vào.

## 3. Dữ liệu, bộ nhớ và lưu trữ

### 3.1 Bit, byte và ASCII

Bên trong máy tính, mọi thứ được lưu bằng **chữ số nhị phân (binary digits)**, gọi là **bit**: mỗi bit là 0 hoặc 1 (S16). Một nhóm **8 bit là một byte** (S16). Lượng lớn hơn dùng các đơn vị kilobyte (KB hay K), megabyte (MB), gigabyte (GB) và terabyte (TB) (S16).

Vậy 0 và 1 lưu **chữ** bằng cách nào? Mỗi ký tự được gán một con số, và con số đó được lưu ở dạng nhị phân. Bảng số chuẩn đó là **ASCII**, viết tắt của American Standard Code for Information Interchange (S16). Hình 13 trên slide cho các ví dụ:

| Ký tự | Mã ASCII | Nhị phân (8 bit) |
| --- | --- | --- |
| dấu cách | 32 | `00100000` |
| `$` | 36 | `00100100` |
| `A` | 65 | `01000001` |
| `B` | 66 | `01000010` |
| `a` | 97 | `01100001` |
| `b` | 98 | `01100010` |

(Hình 13 còn liệt kê các mã lớn hơn 127, như 163 và 233; các mã đó thuộc những bảng "mở rộng" cũ và khác nhau giữa các hệ thống.)

> [!note] Bổ sung — Đọc số nhị phân
> Mỗi vị trí trong số nhị phân có giá trị gấp đôi vị trí bên phải nó: từ phải sang trái là 1, 2, 4, 8, 16, 32, 64, 128. Với `01000001`, các chữ số 1 nằm ở vị trí có giá trị 64 và 1, nên giá trị là 64 + 1 = 65, chính là mã của `A`.
>
> Để ý hai quy luật tiện dụng: `B` là `A` + 1, và chữ thường bằng chữ hoa tương ứng + 32 (`a` = 65 + 32 = 97).

> [!example]- Tìm hiểu thêm — Xem trực tiếp bằng C++ (cú pháp này bạn sẽ học ở Bài 1.3)
> Trong C++, một `char` được lưu bằng mã của nó, nên ta có thể in con số và các bit của nó:
>
> ```cpp
> #include <bitset>
> #include <iostream>
> using namespace std;
>
> int main() {
>     char letters[] = {' ', '$', 'A', 'B', 'a', 'b'};
>     for (char c : letters) {
>         int code = c;                      // the number stored for this character
>         bitset<8> bits(code);              // the same number as 8 bits
>         cout << "'" << c << "'  " << code << "  " << bits << '\n';
>     }
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> ' '  32  00100000
> '$'  36  00100100
> 'A'  65  01000001
> 'B'  66  01000010
> 'a'  97  01100001
> 'b'  98  01100010
> ```

> [!example]- Tìm hiểu thêm — 1 KB là 1000 hay 1024 byte?
> Cả hai đều được dùng. Kích thước bộ nhớ thường được tính theo lũy thừa của 2: 1 KB = $2^{10}$ = 1024 byte, 1 MB = $2^{20}$ byte, 1 GB = $2^{30}$ byte. Nhà sản xuất ổ đĩa dùng lũy thừa của 10: 1 TB = $10^{12}$ byte. Vì thế một ổ "1 TB" chỉ hiện khoảng 931 GB trong hệ điều hành tính theo lũy thừa của 2 ($10^{12} / 2^{30} \approx 931.3$).

### 3.2 Bộ nhớ

**Bộ nhớ (memory)** là nơi máy tính giữ những gì nó đang làm ngay lúc này. Slide liệt kê (S17–S18):

- **RAM** (random access memory): bộ nhớ làm việc chính. Nó **khả biến (volatile)**: mọi thứ trong đó mất hết khi tắt nguồn. Các loại gồm SDRAM, DDR RAM, DDR2, DDR3, DDR4 (S17).
- **Bộ nhớ đệm (cache)** (RAM cache hay CPU cache): một bộ nhớ nhỏ và rất nhanh, giữ dữ liệu vừa dùng ở gần CPU (S17).
- **Bộ nhớ ảo (virtual memory)**: khi RAM đầy, hệ điều hành dùng một phần ổ đĩa như thể đó là RAM thêm (S17).
- **ROM** (read-only memory, bộ nhớ chỉ đọc): chứa **BIOS**, các lệnh khởi động máy. Nó **bất biến (nonvolatile)**: giữ nội dung kể cả khi không có điện (S18).
- Bộ nhớ **CMOS** (complementary metal oxide semiconductor): bộ nhớ **bán vĩnh viễn (semipermanent)** cho các thiết lập như ngày giờ và cấu hình phần cứng (S18).

Hình 14 trên slide cho thấy **bộ nhớ ảo hoạt động thế nào** (S17):

1. Bạn đang chạy một trình soạn thảo văn bản chiếm gần hết RAM, và bạn muốn chạy thêm một bảng tính.
2. Hệ điều hành chuyển **phần ít dùng nhất** của trình soạn thảo sang bộ nhớ ảo trên ổ đĩa.
3. Bảng tính được nạp vào phần RAM vừa được giải phóng.
4. Nếu sau này cần lại phần đó của trình soạn thảo, nó được chép trở lại RAM, và một phần ít dùng khác bị chuyển ra bộ nhớ ảo.

> [!note] Bổ sung — Vì sao điều này quan trọng với lập trình viên
> Ổ đĩa chậm hơn RAM rất nhiều. Khi máy liên tục chuyển các phần chương trình qua lại giữa RAM và ổ đĩa, nó sẽ chậm đi. Chương trình dùng bộ nhớ hợp lý sẽ chạy nhanh hơn.

### 3.3 Tệp và phương tiện lưu trữ

Bộ nhớ quên sạch khi mất điện; **lưu trữ (storage)** thì không. Dữ liệu trong lưu trữ được giữ dưới dạng **tệp (file)**. **Tệp** là một tập hợp dữ liệu được lưu và có tên (S19). **Tệp thực thi (executable file)** chứa các lệnh để làm một việc: đó là một chương trình bạn chạy được. **Tệp dữ liệu (data file)** do người dùng tạo ra, chẳng hạn một văn bản hay một bức ảnh (S19).

Phương tiện lưu trữ chia thành ba nhóm (S20–S22):

| Nhóm | Ví dụ | Slide |
| --- | --- | --- |
| **Từ tính (magnetic)** | ổ cứng, băng từ, đĩa mềm | S20 |
| **Quang học (optical)** | CD (CD-ROM, CD-R, CD-RW), DVD, HD-DVD, Blu-ray | S21 |
| **Bộ nhớ flash** | thẻ nhớ, USB flash, ổ thể rắn (SSD) | S22 |

> [!question]- Tự kiểm tra
> Laptop của bạn mất điện khi bạn đang gõ một bài luận chưa hề lưu. Đoạn văn có bị mất không? Loại bộ nhớ nào giải thích điều đó?
>
> **Đáp án.** Có. Văn bản chưa lưu chỉ nằm trong RAM, mà RAM thì **khả biến**. Một tệp đã lưu nằm trong lưu trữ (SSD hay ổ cứng), nơi giữ được dữ liệu khi không có điện.

## 4. Giao tiếp và bảo mật

### 4.1 Truyền dữ liệu và data bus

**Truyền dữ liệu (data communications)** là việc truyền chữ, số, giọng nói hay video từ máy tính này sang máy tính khác, hoặc sang một thiết bị ngoại vi (S23). Nó gồm (S23):

- một **bên gửi (sender)** và một **bên nhận (receiver)**;
- một **kênh (channel)**, đường đi của dữ liệu;
- một **giao thức (protocol)**, các quy tắc mà hai bên cùng tuân theo để hiểu nhau;
- một **trình điều khiển thiết bị (device driver)**, gọi tắt là **driver**: phần mềm giúp máy tính nói chuyện với một thiết bị cụ thể.

Bên trong máy tính, đường nối giữa bộ vi xử lý, RAM và các thiết bị ngoại vi gọi là **data bus** (bus dữ liệu) (S24).

### 4.2 Mạng, viễn thông và Internet

**Mạng (network)** nối các máy tính và thiết bị ngoại vi để mọi người chia sẻ dữ liệu và tài nguyên (S25). Mỗi máy cần một **card mạng (NIC, network interface card)**. Mạng có thể là **LAN** (mạng cục bộ, ví dụ trong một tòa nhà), **WLAN** (LAN không dây), hay **WAN** (mạng diện rộng, trải qua nhiều thành phố hay quốc gia); **WiMax** là một công nghệ không dây tầm xa (S25).

**Viễn thông (telecommunications)** là giao tiếp ở khoảng cách xa qua đường điện thoại hoặc một kênh dữ liệu khác (S26). **Modem** chuyển đổi giữa tín hiệu **số (digital)** của máy tính và tín hiệu **tương tự (analog)** của đường điện thoại; **DSL** và **ADSL** là các công nghệ nhanh hơn dùng đường điện thoại (S26).

**Internet** là mạng lớn nhất thế giới, nối hàng triệu người (S27). Hai dịch vụ nổi tiếng nhất của nó là **thư điện tử (e-mail)** và **World Wide Web**, gồm các **trang web** được gom thành các **website** (S27).

### 4.3 Các mối đe dọa bảo mật

**Bảo mật (security)** là những bước người dùng máy tính thực hiện để ngăn việc sử dụng trái phép hoặc gây hại cho máy (S28):

- **Malware** là phần mềm độc hại: **virus** (chống lại bằng **phần mềm diệt virus**), **spyware** (lén thu thập thông tin) và **adware** (ép bạn xem quảng cáo).
- **Tường lửa (firewall)** chặn lưu lượng mạng không mong muốn.
- **Phishing** lừa bạn, chẳng hạn bằng một e-mail giả, để bạn tiết lộ mật khẩu hay số thẻ; **pharming** âm thầm chuyển hướng bạn tới một website giả.

## 5. Phần mềm và các công nghệ mới nổi

### 5.1 Phần mềm hệ thống và phần mềm ứng dụng

- **Phần mềm hệ thống (system software)** quản lý các hoạt động nền tảng của máy tính (S29). Nó gồm **hệ điều hành** (quản lý **tài nguyên hệ thống** như bộ nhớ và CPU, và cho phép **đa nhiệm (multitasking)**, tức chạy nhiều chương trình cùng lúc), các **tiện ích (utilities)**, và các **ngôn ngữ lập trình**.
- **Phần mềm ứng dụng (application software)** giúp bạn làm những việc cụ thể: soạn văn bản, tính toán bảng tính, quản lý cơ sở dữ liệu (S30).

> [!question]- Tự kiểm tra
> Theo slide 29, trình biên dịch C++ mà tuần sau bạn sẽ cài là phần mềm hệ thống hay phần mềm ứng dụng?
>
> **Đáp án.** Phần mềm hệ thống: slide 29 xếp **ngôn ngữ lập trình** vào phần mềm hệ thống.

### 5.2 Các công nghệ mới nổi

Bài giảng kết thúc bằng các công nghệ đang thay đổi ngành máy tính (S31): trí tuệ nhân tạo và học máy, điện toán lượng tử, blockchain, Internet vạn vật (IoT), thực tế tăng cường và thực tế ảo, điện toán biên (edge computing) và Web 3.0. Riêng về AI (S32): machine learning và deep learning, Transformer và các mô hình ngôn ngữ lớn (LLM), tác tử thông minh (intelligent agents) phát triển thành **agentic AI**, AI vật lý và robot, và AGI (trí tuệ nhân tạo tổng quát).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Định nghĩa trong một câu**: máy tính, phần cứng, phần mềm, kiến trúc, thông số kỹ thuật (S8, S11).
> - **Các loại bộ nhớ**: loại nào khả biến (RAM, cache) và loại nào không (ROM, CMOS); bộ nhớ ảo là gì và bốn bước của Hình 14 (S17–S18).
> - **Đơn vị và mã**: bit, byte, KB/MB/GB/TB; mã ASCII của dấu cách, `A`, `a` và cách đọc số nhị phân 8 bit (S16).
> - **Các nhóm phương tiện lưu trữ**: từ tính, quang học, flash, kèm ví dụ (S20–S22).
> - **Phần mềm hệ thống và phần mềm ứng dụng**, kèm ví dụ (S29–S30).
> - **Thuật ngữ truyền dữ liệu**: bên gửi, bên nhận, kênh, giao thức, driver, data bus; LAN và WAN (S23–S25).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Khoa học máy tính = học C++."** Môn học nói về giải quyết vấn đề và thiết kế thuật toán; C++ là ngôn ngữ dùng để diễn đạt chúng (S3).
- **Bộ nhớ khác lưu trữ.** RAM nhanh nhưng quên hết khi mất điện; lưu trữ (ổ đĩa, SSD, flash) giữ tệp lâu dài (S17, S19).
- **Bộ nhớ ảo không phải RAM thêm.** Nó là không gian ổ đĩa được dùng tạm, chậm hơn, khi RAM đầy (S17).
- **ROM khác RAM.** ROM giữ nội dung khi không có điện (bất biến) và chứa mã khởi động; RAM là bộ nhớ làm việc khả biến (S17–S18).
- **Bit khác byte.** Bit là một số 0 hoặc 1; byte là 8 bit (S16).

## Tóm tắt

| Ý chính | Trong một câu | Slide |
| --- | --- | --- |
| Mục tiêu môn học | giải quyết vấn đề và thiết kế thuật toán, diễn đạt bằng C++ | S2–S4 |
| Máy tính | nhận, xử lý, hiển thị và lưu trữ thông tin | S8 |
| Phần cứng / phần mềm | bộ phận vật lý / chương trình (danh sách lệnh) | S11 |
| CPU | bộ vi xử lý trên bo mạch chủ, thực hiện các lệnh | S12 |
| Thiết bị ngoại vi | thiết bị nhập và xuất | S13–S15 |
| Bit, byte, ASCII | 0/1; 8 bit; mỗi ký tự một con số | S16 |
| Bộ nhớ | RAM (khả biến), cache, bộ nhớ ảo, ROM, CMOS | S17–S18 |
| Lưu trữ | tệp trên phương tiện từ tính, quang học hay flash | S19–S22 |
| Giao tiếp | bên gửi, bên nhận, kênh, giao thức, driver; data bus; mạng; Internet | S23–S27 |
| Bảo mật | malware, tường lửa, phishing, pharming | S28 |
| Phần mềm | phần mềm hệ thống và phần mềm ứng dụng | S29–S30 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **algorithm** (thuật toán) | một cách làm từng bước để giải một vấn đề |
| **hardware** (phần cứng) | các bộ phận vật lý của máy tính |
| **software** (phần mềm) | các chương trình: danh sách lệnh cho máy tính |
| **CPU / microprocessor** (bộ vi xử lý) | con chip thực hiện các lệnh |
| **peripheral device** (thiết bị ngoại vi) | thiết bị nhập hoặc xuất (bàn phím, màn hình, máy in, …) |
| **bit** | một chữ số nhị phân, 0 hoặc 1 |
| **byte** | 8 bit |
| **ASCII** | bảng chuẩn gán cho mỗi ký tự một con số |
| **RAM** | bộ nhớ làm việc chính; khả biến |
| **volatile** (khả biến) | mất nội dung khi tắt nguồn |
| **ROM** | bộ nhớ chỉ đọc, bất biến, chứa mã khởi động (BIOS) |
| **virtual memory** (bộ nhớ ảo) | không gian ổ đĩa dùng làm bộ nhớ thêm khi RAM đầy |
| **file** (tệp) | một tập hợp dữ liệu được lưu và có tên |
| **protocol** (giao thức) | các quy tắc mà hai thiết bị giao tiếp cùng tuân theo |
| **operating system** (hệ điều hành) | phần mềm hệ thống quản lý tài nguyên của máy tính |

## Câu hỏi ôn tập

1. Vì sao slide 3 nhấn mạnh rằng Programming & Algorithmic Thinking "không chỉ là một lớp lập trình hay C++"? Kể bốn phẩm chất của chương trình tốt ở slide 4.
2. Định nghĩa phần cứng, phần mềm, kiến trúc và thông số kỹ thuật (slide 11).
3. Cho mã ASCII và dạng nhị phân 8 bit của dấu cách, `A` và `a`. 4 byte gồm bao nhiêu bit?
4. Trong RAM, cache, bộ nhớ ảo, ROM và CMOS, loại nào khả biến? Mỗi loại dùng để làm gì?
5. Giải thích bốn bước của Hình 14 (bộ nhớ ảo).
6. Kể ba nhóm phương tiện lưu trữ, mỗi nhóm hai ví dụ.
7. Truyền dữ liệu gồm bốn thành phần nào (slide 23)? Data bus là gì?
8. Malware và phishing khác nhau thế nào? Slide nêu hai cách phòng vệ nào?
9. Phần mềm hệ thống và phần mềm ứng dụng khác nhau thế nào? Cho ví dụ mỗi loại.

> [!question]- Đáp án ngắn
> 1. Môn học nói về giải quyết vấn đề, thiết kế thuật toán, phong cách lập trình, ghi chú code và vòng đời phần mềm; C++ chỉ là công cụ (S3). Chương trình phải **đáng tin cậy, dễ sửa đổi, dễ hiểu và hiệu quả** (S4).
> 2. Phần cứng: các bộ phận vật lý. Phần mềm: các thành phần vô hình, đặc biệt là chương trình. Kiến trúc (cấu hình): cách thiết kế và chế tạo phần cứng. Thông số kỹ thuật: chi tiết kỹ thuật của từng bộ phận (S11).
> 3. Dấu cách 32 `00100000`; `A` 65 `01000001`; `a` 97 `01100001` (S16). 4 byte = 4 × 8 = 32 bit.
> 4. RAM khả biến (cache cũng vậy); ROM và CMOS giữ được nội dung. RAM là bộ nhớ làm việc, cache giúp CPU truy cập dữ liệu nhanh hơn, bộ nhớ ảo mở rộng RAM bằng ổ đĩa, ROM chứa BIOS, CMOS chứa các thiết lập (S17–S18).
> 5. Trình soạn thảo chiếm đầy RAM và bạn mở bảng tính; hệ điều hành chuyển phần ít dùng nhất của trình soạn thảo ra ổ đĩa; bảng tính được nạp vào phần RAM trống; nếu cần lại phần đó, nó được chép về và một phần ít dùng khác bị chuyển ra (S17).
> 6. Từ tính: ổ cứng, băng từ, đĩa mềm. Quang học: CD, DVD, HD-DVD, Blu-ray. Flash: thẻ nhớ, USB flash, SSD (S20–S22).
> 7. Bên gửi và bên nhận, kênh, giao thức, trình điều khiển thiết bị (S23). Data bus là đường nối giữa bộ vi xử lý, RAM và thiết bị ngoại vi (S24).
> 8. Malware là phần mềm độc hại chạy trên máy (virus, spyware, adware); phishing lừa con người tiết lộ thông tin. Phòng vệ: phần mềm diệt virus và tường lửa (S28).
> 9. Phần mềm hệ thống vận hành chính chiếc máy (hệ điều hành, tiện ích, ngôn ngữ lập trình); phần mềm ứng dụng làm việc cho người dùng (văn bản, bảng tính, cơ sở dữ liệu) (S29–S30).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 1 (local source)` (*Week 1: Introduction*, slide 1–32), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy và §7 giáo trình.
- Sách được nêu ở slide 6: Stephen Prata, *C++ Primer Plus* (SAMS); Walter Savitch, *Absolute C++* (Addison-Wesley); Bjarne Stroustrup, *The C++ Programming Language*.

Bài sau: [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation|Bài 1.2]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
