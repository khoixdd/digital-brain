---
title: Chủ đề 10 — Tệp nhị phân và Định dạng khả chuyển (Binary Files and Portable Formats)
note_id: programming-and-algorithms-binary-files-and-portable-formats
lang: vi
type: article
order: 110
sources:
  - "Programming: topic 10, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 5912637dd7ce
tags:
  - programming-and-algorithms
  - binary-files
  - serialization
  - endianness
  - varint
  - external-sort
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 10, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi sâu hơn vào [[vi/Library/programming-and-algorithms/binary-files|Bài 10]]; hãy đọc bài đó trước.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

[[vi/Library/programming-and-algorithms/binary-files|Bài 10]] đã ghi một `int` vào tệp bằng `write((char*)&n, 4)`. Cách đó chạy được trên máy bạn hôm nay, nhưng tệp có thể không đọc được trên một máy khác, hoặc sau khi bạn đổi struct. Chủ đề này chỉ cách thiết kế một định dạng nhị phân mà **mọi** chương trình đều đọc được: mỗi vị trí byte có một ý nghĩa được khai báo, các số nguyên có một thứ tự byte được khai báo, và bên đọc kiểm tra mọi thứ trước khi tin vào nó.

Câu đố mở đầu (S3):

```cpp
std::string a="A", b(1000,'B');
std::cout << (sizeof(a)==sizeof(b)) << " "
          << a.size() << " " << b.size();
```

in ra `1 1 1000`: hai **đối tượng** chuỗi có cùng kích thước, dù một chuỗi chứa 1 ký tự và chuỗi kia chứa 1000. Đối tượng chỉ giữ phần sổ sách (một con trỏ, một kích thước), còn văn bản nằm ở nơi khác. Ghi `sizeof(s)` byte sẽ lưu phần sổ sách đó, không lưu văn bản; một tệp phải lưu **độ dài và các ký tự**.

Mục tiêu học tập (S2): dùng các thao tác đọc ghi nhị phân có kiểm tra; mã hóa giá trị theo một lược đồ (schema) khả chuyển, có đánh số phiên bản; phân biệt trường cố định với varint chuẩn tắc; so sánh giải mã chặt chẽ với chính sách khôi phục từ nhật ký; giải thích cách trộn ngoài (external merge) tôn trọng giới hạn bộ nhớ. Chương trình (S4): byte, luồng và đọc chính xác; bài thực hành gói tin và định dạng bản ghi cố định SCOR; bộ mã hóa/giải mã, varint và kiểm tra hợp lệ; hư hỏng dữ liệu, khôi phục và nhảy vị trí; chương trình chuyển đổi, trộn ngoài và ôn tập.

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/binary-files|Bài 10]] (`ios::binary`, `read`, `write`, `seekg`).

## 1. Byte, luồng và đọc chính xác

### 1.1 Định dạng cho các byte ý nghĩa

Cùng một byte có thể là một ký tự, một con số hay một phần của phần đầu tệp: **định dạng gán ý nghĩa** cho các vị trí byte (S5). Byte 65 là con số 65 trong một trường số và là chữ `A` trong một trường văn bản. Các ví dụ của chúng ta giả định một byte có 8 bit; hãy ghi rõ điều đó trong code bằng `static_assert(CHAR_BIT==8);` (S5).

`std::ios::binary` chỉ điều khiển việc **vận chuyển**: nó tránh các phép biến đổi của chế độ văn bản, nhưng **không** mã hóa số nguyên, độ dài hay phiên bản giúp bạn; `sizeof(int)` không vì thế mà trở nên khả chuyển (S6).

### 1.2 Ghi và đọc đúng số byte

Chọn tên tệp và một chính sách ghi đè rõ ràng; `ios::trunc` làm rỗng tệp đã có; kiểm tra luồng sau khi mở **và** sau khi ghi (S7):

```cpp
std::ofstream out("bytes.bin",std::ios::binary|std::ios::trunc);
if (!out) { /* report open failure */ }

const unsigned char b[4]{0,127,128,255};
out.write(reinterpret_cast<const char*>(b),4);   // a zero byte is ordinary data
if (!out) { /* report write failure */ }
```

Khi đó `bytes.bin` chứa đúng **4** byte (S8). `read` yêu cầu một số byte chính xác; `gcount()` cho biết thực sự đã nhận được bao nhiêu byte (S9): với các tệp 0, 3 và 4 byte, đọc 4 byte cho gcount lần lượt là 0, 3 và 4.

**Một lần đọc chính xác là một ranh giới của định dạng** (S10): một trường 4 byte chỉ thành công khi nhận đủ cả 4 byte; một tiền tố 3 byte là một **trường bị cụt**. Hãy kiểm tra chính thao tác vừa làm:

```cpp
if (!in.read(reinterpret_cast<char*>(b),4))
  return false;
// Only now decode all four bytes.
```

`while (!in.eof())` vẫn không phù hợp: một lần đọc trọn vẹn ở đúng cuối tệp chưa chắc đã bật eofbit, và chỉ nhìn eof thì không phân biệt được một trường bị cụt (S10).

### 1.3 Bài thực hành 1: gói tin bốn byte

Ghi 0, 127, 128, 255; đọc lại đúng bốn byte và in ra (S11). Các byte mong đợi là `00 7F 80 FF`, kết quả in ra là `0 127 128 255`. Tệp rỗng và tệp ba byte là **gói tin bị cụt**; một byte thứ năm vi phạm hợp đồng "đúng bốn byte"; mở tệp thất bại là một **lỗi I/O**, không phải một gói tin rỗng (S12). Bị cụt và thừa byte là lỗi **định dạng**; thiếu tệp là lỗi **môi trường**.

## 2. Vì sao chép nguyên struct ra tệp không phải là một định dạng

- **Phần đệm (padding)** (S13): tổng kích thước các thành viên không nhất thiết bằng kích thước struct, vì việc căn lề có thể chèn thêm các byte không dùng. Với `struct Item { char tag; std::uint32_t id; };`, `sizeof(Item)` thường là 8 (1 + 3 byte đệm + 4) nhưng không được bảo đảm, nên hứa hẹn 5 hay 8 byte trong tệp đều sai.
- **Sao chép theo byte** (S14): một đối tượng sao chép tầm thường (trivially copyable) có thể được chép từng byte, nhưng đó không phải là một **định dạng tệp dùng chung được**; một **con trỏ** bên trong nó chỉ có nghĩa trong một tiến trình, nên struct như vậy không khả chuyển.
- **Đối tượng sở hữu dữ liệu** (S15): nội dung logic của một chuỗi là **một độ dài cộng các byte của nó**; của một vector là một số lượng cộng các phần tử; một danh sách cần các giá trị và một quy tắc để dựng lại các liên kết. Hãy lưu một danh sách dưới dạng số lượng và các giá trị theo thứ tự, đừng bao giờ lưu địa chỉ `Node*`.

## 3. Định dạng SCOR phiên bản 1

### 3.1 Lược đồ

| Phần | Trường | Số byte |
| --- | --- | --- |
| Phần đầu | magic `SCOR` | 4 |
| | phiên bản = 1 | 1 |
| | số bản ghi | 4 |
| Mỗi bản ghi | ID dạng số | 4 |
| | điểm | 2 |

Mọi số nguyên đều theo **little-endian**; ID phải khác 0, điểm trong khoảng 0–100, và số bản ghi tối đa 1 000 000; tệp phải chứa **đúng** số bản ghi đã khai báo, không có byte thừa ở cuối (S16). Một tệp hai bản ghi dài 9 + 2 × 6 = **21** byte.

### 3.2 Thứ tự byte

Giá trị `0x01020304` có bốn byte. **Little-endian** lưu byte ít quan trọng nhất trước (`04 03 02 01`); **big-endian** lưu byte quan trọng nhất trước (`01 02 03 04`). Bên đọc làm theo **lược đồ**, bất kể thứ tự byte của chính máy tính (S17). Trường hai byte little-endian `64 00` là 0x0064 = **100**.

### 3.3 Bộ mã hóa/giải mã

Mã hóa lấy các byte từ ít quan trọng tới quan trọng nhất (S18):

```cpp
unsigned char b[4];
for (int i=0;i<4;++i)
  b[i]=static_cast<unsigned char>(x>>(8*i));
out.write(reinterpret_cast<const char*>(b),4);
return bool(out);
```

Với x = 0x01020304, các byte là `04 03 02 01`. Giải mã đọc các byte trước, rồi chuyển **mỗi byte sang `uint32_t` trước khi dịch bit** (S19):

```cpp
unsigned char b[4];
if (!in.read(reinterpret_cast<char*>(b),4))
  return false;
std::uint32_t x=0;
for (int i=0;i<4;++i)
  x|=std::uint32_t(b[i])<<(8*i);
value=x; return true;
```

Nếu không ép kiểu, `b[i] << 24` sẽ được tính trong `int` (byte được nâng thành `int` có dấu), và với một byte ≥ 128 kết quả sẽ tràn một `int` có dấu (S19).

Về mặt toán học (S20), mã hóa lưu $b_i = \lfloor x / 256^i \rfloor \bmod 256$ và giải mã tính $x = \sum_{i=0}^{3} b_i \cdot 256^i$; mỗi `uint32_t` có đúng một cách mã hóa như vậy. Một phép **khứ hồi (round trip)** (mã hóa rồi giải mã) chỉ kiểm tra hai hàm có **khớp nhau** không: hai hàm cùng sai theo kiểu big-endian vẫn khứ hồi hoàn hảo, nên bạn còn cần **các byte chuẩn (golden bytes)**, một danh sách byte mong đợi đã biết trước (S20, S36).

### 3.4 Số nguyên độ dài thay đổi (varint, Explore)

Một **varint** lưu 7 bit dữ liệu mỗi byte; bit cao nhất báo "còn một byte nữa phía sau" (S22):

| Các byte | Giá trị |
| --- | --- |
| `00` | 0 |
| `7F` | 127 |
| `80 01` | 128 |
| `AC 02` | 300 (= 44 + 2 × 128) |
| `80 00` | số 0 mã hóa quá dài: từ chối theo quy tắc chuẩn tắc |
| `80 80 80 80 10` | tràn `uint32`: từ chối |

Một cách mã hóa **chuẩn tắc (canonical)** chỉ cho phép **một** dãy byte cho mỗi giá trị, nên `80 00` (số 0 mã hóa quá dài) bị từ chối (S21–S22). SCOR phiên bản 1 vẫn giữ độ rộng cố định (S21).

### 3.5 Ghi và đọc phần đầu và các bản ghi

Ghi các trường của phần đầu theo đúng thứ tự đã khai báo; số lượng đếm **bản ghi**, không phải byte (S23):

```cpp
out.write("SCOR",4);
out.put(char(1));
if (!out || !writeU32LE(out,2))
  return false;
```

Chín byte phần đầu cho hai bản ghi: `53 43 4F 52 01 02 00 00 00`.

**Phần đầu là một ranh giới kiểm tra dữ liệu nhập** (S24): so sánh cả bốn byte magic; **từ chối phiên bản không được hỗ trợ** (magic hợp lệ nhưng phiên bản 2 sẽ bị từ chối trước khi đọc bất kỳ bản ghi nào); giải mã số lượng; áp giới hạn số lượng **trước khi** cấp phát hay lặp.

**Phép kiểm tra độ dài có thể tràn** (S25): trước hết yêu cầu fileSize ≥ 9, rồi count ≤ (fileSize − 9)/6, và để khớp chính xác thì 9 + 6 × count = fileSize. Trong phép tính không dấu 32 bit, 9 + 6 × UINT32_MAX quay vòng thành **3**, vì thế phép kiểm tra dùng phép chia thay vì phép nhân.

**Bản ghi**: kiểm tra trước, rồi mã hóa từng trường riêng; cả phần đệm lẫn `sizeof(Record)` đều không thuộc về tệp (S26). ID 7 với điểm 100 là `07 00 00 00 64 00`. Khi đọc, giải mã vào các biến tạm, kiểm tra (ID, điểm, trùng lặp), và **chỉ ghi nhận sau khi mọi phép kiểm tra đều thành công** (S27); sau một bản ghi cuối bị cụt, tập dữ liệu cũ phải **giữ nguyên**.

> [!question]- Tự kiểm tra (S28): count = 2, kích thước tệp nào hợp lệ?
> | Kích thước | Kết luận |
> | --- | --- |
> | 8 | phần đầu bị cụt (ít hơn 9 byte) |
> | 9 | chỉ có phần đầu: thiếu các bản ghi (bị cụt) |
> | 15 | chỉ có một trong hai bản ghi hoàn chỉnh (bị cụt) |
> | 20 | bản ghi thứ hai thiếu byte cuối (bị cụt) |
> | 21 | **hợp lệ** |
> | 22 | thừa một byte ở cuối (vi phạm khớp chính xác) |

### 3.6 Tệp chuẩn

Phần đầu SCOR, phiên bản 1, số lượng 2; bản ghi 0: ID 7, điểm 100; bản ghi 1: ID 42, điểm 87; tổng cộng **21 byte** (S38):

```text
53 43 4F 52 01 02 00 00 00
07 00 00 00 64 00
2A 00 00 00 57 00
```

Vị trí: magic 0–3, phiên bản 4, số lượng 5–8, bản ghi 0 ở byte 9 (ID 9–12, điểm 13–14), bản ghi 1 ở byte 15 (ID 15–18, điểm 19–20). `2A` = 42 và `57` = 87.

## 4. Hư hỏng dữ liệu, khôi phục và nhảy vị trí

### 4.1 Checksum và nhật ký khôi phục

Một **checksum** giúp **phát hiện** các byte bị thay đổi, nhưng một checksum không có khóa (như CRC) có thể bị **tính lại** bởi chính người sửa dữ liệu, nên nó **không xác thực** được nguồn gốc: một CRC không ngăn được sinh viên sửa điểm đã lưu; điều đó cần một khóa bí mật hay một chữ ký (S29). SCOR v1 không có checksum.

Một **nhật ký khôi phục sau sự cố (crash-recovery log)** (S30) lưu các khung `[length][payload][CRC32]`. Một lần crash có thể để lại một khung cuối không hoàn chỉnh; việc khôi phục chỉ chấp nhận **phần đầu hoàn chỉnh đã được kiểm chứng**: với F1, F2 hoàn chỉnh và F3 dở dang, khôi phục F1 và F2. Một CRC sai **bên trong** F2 nghĩa là hư hỏng ở giữa: dừng lại và báo cáo. Quét tìm một dấu "magic" để đồng bộ lại là không an toàn, vì các byte dữ liệu có thể tình cờ chứa dấu đó.

### 4.2 Truy cập ngẫu nhiên và độ dài thay đổi

Với các bản ghi kích thước cố định, bản ghi i (0 ≤ i < count) bắt đầu ở **headerSize + recordSize × i**; kiểm tra chỉ số trước khi nhảy, và kiểm tra lần đọc sau đó (S31):

```cpp
auto offset=std::streamoff(9) + std::streamoff(6)*i;
in.seekg(offset,std::ios::beg);
if (!in) return false;
```

Bản ghi thứ hai (i = 1) bắt đầu ở byte **15**. Với các bản ghi **độ dài thay đổi** (ví dụ chuỗi), bản ghi i không còn bắt đầu ở 9 + 6i: hãy duyệt qua các độ dài, hoặc lưu một **bảng chỉ mục vị trí** đã được kiểm tra (một bảng các vị trí, không phải con trỏ thô) (S32).

**Văn bản có tiền tố độ dài** giữ được các byte 0 nằm bên trong (S33):

```cpp
std::string s("A\0B",3);
writeU32LE(out,3);
out.write(s.data(),3);
```

ghi ra `03 00 00 00 41 00 42`. Hãy kiểm tra độ dài với một giới hạn **trước khi** cấp phát; nhớ rằng số byte UTF-8 khác với số ký tự nhìn thấy (S33).

### 4.3 Bài thực hành 3 và kiểm thử

Nạp một tệp phiên bản 1 vào một tập dữ liệu **tạm**; kiểm tra phần đầu, các trường, số lượng và đúng điểm kết thúc tệp; từ chối ID trùng; giữ dữ liệu cũ khi có bất kỳ thất bại nào; chỉ tính kết quả sau khi nạp thành công (S34). Ma trận hư hỏng (S35): sai magic hay phiên bản → từ chối phần đầu; số lượng khổng lồ → từ chối trước khi cấp phát; thiếu byte cuối → bị cụt; điểm 101, ID 0 hay ID trùng → dữ liệu không hợp lệ; thừa một byte cuối → dữ liệu thừa.

Ba loại kiểm thử (S36): **khứ hồi** (decode(encode(x)) == x), **byte chuẩn** (khớp với lược đồ bên ngoài), **đột biến (mutation)** (dữ liệu sai bị từ chối và trạng thái không đổi).

**Đánh số phiên bản** (S37): đổi độ rộng một trường làm dịch mọi vị trí phía sau; thêm một dấu thời gian 4 byte cho mỗi bản ghi cần một **phiên bản mới**; một bên đọc cũ có kiểm tra phiên bản sẽ từ chối tệp thay vì đọc sai.

## 5. Hiệu năng và sắp xếp ngoài

**Bộ đệm (buffering)** (S39): nhiều lần ghi nhỏ tốn chi phí gọi hàm; luồng có bộ đệm; gom một bản ghi đã kiểm tra hay một khối dữ liệu giúp giảm số lần gọi. Nhị phân không tự động nhanh hơn: một phép đo so sánh văn bản và nhị phân công bằng phải so các kết quả đầu ra tương đương đầy đủ, cùng dữ liệu, cùng máy và cùng thiết lập.

**Sắp xếp ngoài (external sorting)** (S40): khi dữ liệu không vừa bộ nhớ, sắp xếp từng phần vừa bộ nhớ (các **run**), rồi **trộn dạng dòng chảy** chúng. Với chỗ cho bốn số nguyên và tệp `[9,1,7,3,8,2,6,4]`: các run `[1,3,7,9]` và `[2,4,6,8]`; khi trộn chỉ giữ **một giá trị hiện tại cho mỗi run** trong bộ nhớ: kết quả `1 2 3 4 6 7 8 9`.

> [!question]- Tự kiểm tra (S40, S42)
> - **Sáu giá trị đầu** khi trộn: so 1/2 → 1; 3/2 → 2; 3/4 → 3; 7/4 → 4; 7/6 → 6; 7/8 → 7.
> - **Bộ nhớ cho phép trộn dạng dòng chảy hai run**: một giá trị hiện tại cho mỗi run cộng hai luồng đang mở, không phải cả tệp.
> - **300 dưới dạng uint32 LE cố định**: `2C 01 00 00`; **dưới dạng varint**: `AC 02`.
> - **Vì sao từ chối số 0 mã hóa quá dài**: định dạng chuẩn tắc chỉ cho một cách mã hóa mỗi giá trị, nếu không thì các giá trị bằng nhau có thể bị so sánh thành các chuỗi byte khác nhau.
> - **SCOR chặt chẽ và khôi phục từ nhật ký**: SCOR từ chối cả tệp khi có bất kỳ lỗi nào; nhật ký chấp nhận phần đầu hoàn chỉnh đã kiểm chứng và dừng ở chỗ hư hỏng bên trong.

Dự án nhỏ (S41): một chương trình chuyển văn bản số sang SCOR có kiểm tra, khớp với tệp chuẩn 21 byte và từ chối dữ liệu hỏng. Tiếp theo (S43): dự án tích hợp của môn học; lưu ý một ID dạng văn bản như `SUBJECT-A` không thể trở thành ID số của SCOR, vốn phải là một số nguyên khác 0.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Vì sao ghi `sizeof(std::string)` byte không lưu được văn bản** (S3); vì sao chép nguyên struct ra tệp không phải là một định dạng (phần đệm, con trỏ) (S13–S15).
> - **Mã hóa và giải mã little-endian bằng tay**: `0x01020304` → `04 03 02 01`; `64 00` → 100 (S17–S18).
> - **Tính kích thước và vị trí trong tệp SCOR**: phần đầu 9, bản ghi 6, bản ghi i ở 9 + 6i; phân loại các kích thước tệp (S16, S28, S31, S38).
> - **Viết các byte** của một phần đầu hay một bản ghi (S23, S26, S38).
> - **Varint**: mã hóa 128 và 300; vì sao `80 00` bị từ chối (S22).
> - **Thứ tự kiểm tra**: magic, phiên bản, giới hạn số lượng trước khi cấp phát, đúng điểm kết thúc; chỉ ghi nhận sau khi thành công (S24–S27, S35).
> - **Khứ hồi và byte chuẩn** (S20, S36); **checksum và xác thực** (S29).
> - **Trộn ngoài**: các run, một giá trị hiện tại mỗi run, lần vết phép trộn (S40).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"`ios::binary` làm số nguyên của tôi khả chuyển."** Nó chỉ ngăn các phép biến đổi văn bản (S6).
- **"Ghi struct bằng `sizeof`."** Phần đệm và con trỏ làm cách đó không khả chuyển (S13–S14).
- **"Kiểm thử khứ hồi chứng minh thứ tự byte."** Hai hàm sai giống nhau vẫn khứ hồi được (S20, S36).
- **"CRC ngăn được việc sửa trộm."** Nó có thể bị tính lại (S29).
- **"Tệp có ít bản ghi hơn chỉ là một tập dữ liệu ngắn hơn."** Nó bị cụt nếu phần đầu khai báo khác (S28).
- **"Kiểm tra thẳng `9 + 6 × count == size`."** Phép nhân có thể tràn; hãy kiểm tra bằng phép chia trước (S25).

## Tóm tắt

| Ý chính | Quy tắc | Slide |
| --- | --- | --- |
| Định dạng | ý nghĩa được gán cho các vị trí byte | S5 |
| Chế độ nhị phân | chỉ lo vận chuyển, không mã hóa | S6 |
| Đọc chính xác | kiểm tra mọi lần đọc; bị cụt và thừa byte | S9–S12 |
| Không chép nguyên struct | phần đệm, con trỏ; tuần tự hóa nội dung logic | S13–S15 |
| SCOR v1 | magic, phiên bản, số lượng; bản ghi ID (4) + điểm (2); LE | S16 |
| Thứ tự byte | little-endian = byte ít quan trọng nhất trước | S17–S19 |
| Kiểm thử | khứ hồi + byte chuẩn + đột biến | S20, S36 |
| Varint | 7 bit mỗi byte; chuẩn tắc; từ chối tràn | S22 |
| Kiểm tra | phần đầu trước; giới hạn trước khi cấp phát; ghi nhận sau cùng | S24–S27 |
| Nhảy vị trí | bản ghi i ở 9 + 6i | S31 |
| Khôi phục | phần đầu đã kiểm chứng; dừng ở chỗ hư hỏng bên trong | S30 |
| Trộn ngoài | các run đã sắp xếp, một giá trị mỗi run | S40 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **schema** (lược đồ) | bố cục và ý nghĩa đã khai báo của từng byte |
| **magic number** | các byte cố định ở đầu tệp để nhận diện định dạng (`SCOR`) |
| **endianness** (thứ tự byte) | thứ tự lưu các byte của một con số |
| **padding** (phần đệm) | các byte không dùng mà trình biên dịch chèn vào bên trong struct |
| **serialization** (tuần tự hóa) | biến dữ liệu logic thành một dãy byte và ngược lại |
| **varint** | cách mã hóa số nguyên dùng ít byte hơn cho các giá trị nhỏ |
| **canonical encoding** (mã hóa chuẩn tắc) | đúng một dãy byte được phép cho mỗi giá trị |
| **golden file** (tệp chuẩn) | một tệp biết trước chính xác các byte mong đợi |
| **truncated / trailing data** (dữ liệu bị cụt / thừa) | thiếu byte / thừa byte ở cuối |
| **checksum** | một giá trị tính từ dữ liệu để phát hiện thay đổi ngẫu nhiên |
| **external sort** (sắp xếp ngoài) | sắp xếp dữ liệu lớn hơn bộ nhớ bằng các run đã sắp xếp rồi trộn |

## Câu hỏi ôn tập

1. Vì sao `sizeof(a) == sizeof(b)` đúng với hai chuỗi dài 1 và 1000?
2. `ios::binary` làm gì, và không làm gì?
3. Mã hóa `0x01020304` theo little-endian và big-endian.
4. Một tệp SCOR v1 có 5 bản ghi lớn bao nhiêu? Bản ghi 3 (đếm từ 0) bắt đầu ở đâu?
5. Viết sáu byte cho ID 7, điểm 100.
6. Vì sao bộ giải mã phải ép từng byte sang `uint32_t` trước khi dịch bit?
7. Mã hóa 128 và 300 thành varint. Vì sao `80 00` bị từ chối?
8. Với count = 2, phân loại các kích thước tệp 9, 21 và 22.
9. Vì sao một phép kiểm thử khứ hồi có thể vượt qua dù thứ tự byte sai?
10. Trong ví dụ trộn ngoài, cần giữ gì trong bộ nhớ?

> [!question]- Đáp án ngắn
> 1. Đối tượng chỉ giữ phần sổ sách (con trỏ, kích thước), còn văn bản được lưu ở nơi khác (S3).
> 2. Nó tránh các phép biến đổi byte của chế độ văn bản; nó không mã hóa số nguyên, độ dài hay phiên bản (S6).
> 3. LE `04 03 02 01`; BE `01 02 03 04` (S17).
> 4. 9 + 5 × 6 = 39 byte; bản ghi 3 bắt đầu ở 9 + 18 = 27 (S16, S31).
> 5. `07 00 00 00 64 00` (S26).
> 6. Nếu không, phép dịch diễn ra trong `int` có dấu và có thể tràn với các byte ≥ 128 (S19).
> 7. `80 01` và `AC 02`; đó là cách mã hóa quá dài của số 0, và định dạng chuẩn tắc chỉ cho phép `00` (S22).
> 8. Bị cụt, hợp lệ, thừa một byte (S28).
> 9. Hai hàm có thể sai theo cùng một kiểu, nên chúng vẫn khớp nhau (S20, S36).
> 10. Một giá trị hiện tại cho mỗi run và các luồng nhập đang mở (S40).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 10, updated (local source)` (*Topic 10 · Bytes, encoding, records, and reliable decoding*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: chương về nhập, xuất và tệp.
- Walter Savitch, *Absolute C++*: chương về nhập xuất tệp.

Bài trước: [[vi/Library/programming-and-algorithms/binary-files|Bài 10]] · Bài sau: [[vi/Library/programming-and-algorithms/study-review|Ôn thi]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
