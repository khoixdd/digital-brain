---
title: "Chủ đề 10 — Tệp nhị phân và Định dạng khả chuyển (Binary Files and Portable Formats)"
note_id: cs160-topic-10
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T10"
order: 110
sources:
  - "CS160_Topic10_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "f43deabc406a"
tags: [cs160, binary-files, serialization, endianness, varint, external-sort, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic10_Updated.pdf` (slides 1–43). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, lời giải cho câu hỏi trên lớp, sơ đồ byte/bộ nhớ và code C++17, Python đã kiểm chứng để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Courses/CS160/Topic-9-Stacks-and-Queues|Chủ đề 9]]: hàng đợi FIFO (queue) và ngăn xếp hoàn tác (undo stack), hai cấu trúc sẽ kết hợp cùng bản ghi nhị phân `SCOR` trong đồ án tích hợp (S43).

## Tổng quan

Trong đề cương môn học CS160 (§5), Chủ đề 10 bao gồm **Tệp nhị phân; Ôn tập** (*Binary File; Review*, ánh xạ theo tiêu đề tới `CS160_Topic10_Updated.pdf` — bộ slide C++ hiện đại cập nhật về tệp nhị phân và định dạng khả chuyển). Thay vì coi I/O nhị phân là đổ trực tiếp vùng nhớ `struct` xuống đĩa, bài giảng xây dựng một hợp đồng (contract) có kỷ luật và khả chuyển: **byte chỉ mang ý nghĩa thông qua một lược đồ (schema) tường minh**, các bộ mã hóa (codec) little-endian bề rộng cố định và số nguyên độ dài thay đổi chuẩn tắc (canonical varint) mã hóa số một cách tất định, các ranh giới kiểm chứng bảo vệ chương trình trước tình trạng cắt cụt, tràn số hay hỏng dữ liệu, và thuật toán trộn ngoài (external merge) dùng bộ nhớ giới hạn giúp sắp xếp các tệp lớn hơn RAM (S1–S4, S40–S43).

**Mục tiêu học tập.** Sau bài học này, bạn có thể (S2):

- sử dụng các thao tác đọc và ghi ở chế độ nhị phân có kiểm tra lỗi (`std::ios::binary`, `read`, `write`, `gcount`);
- mã hóa dữ liệu bằng một lược đồ khả chuyển, có đánh phiên bản (`SCOR` v1) thay vì ghi thô `sizeof(T)` byte trong bộ nhớ;
- phân biệt các trường cố định (fixed fields) với số nguyên độ dài thay đổi chuẩn tắc (canonical varints);
- so sánh giải mã nghiêm ngặt (strict decoding) với chính sách khôi phục nhật ký (`[length][payload][CRC32]`);
- giải thích cách trộn ngoài $k$ luồng (external $k$-way merge) tuân thủ giới hạn bộ nhớ cho trước.

## 1. Động lực, byte và luồng nhị phân

### 1.1 Tại sao `sizeof(std::string)` không phải là văn bản được lưu

(S1–S4)

Tệp nhị phân cho phép chương trình ghi, đọc và định vị các bản ghi có cấu trúc một cách gọn nhẹ; những định dạng được thiết kế tốt có thể chạy bền vững qua nhiều máy khác nhau và từ chối dữ liệu đầu vào lỗi (S1). Một cái bẫy kinh điển xuất hiện ngay khi cố gắng lưu một đối tượng `std::string` của C++ (S3):

- Hai chuỗi có độ dài rất khác nhau nhưng kiểu đối tượng C++ và giá trị `sizeof` của chúng vẫn hoàn toàn giống nhau (S3):

```cpp
std::string a = "A", b(1000, 'B');
std::cout << (sizeof(a) == sizeof(b)) << " "
          << a.size() << " " << b.size();
```

Ghi `sizeof(s)` byte **không** lưu nội dung văn bản: nó chỉ ghi bộ máy quản lý bên trong của đối tượng `std::string` (như con trỏ, độ dài, sức chứa hoặc bộ đệm chuỗi ngắn), chứ không ghi dãy ký tự nằm trên heap (S3).

> [!example] Bổ sung (Supplementary) — dự đoán kết quả `sizeof(std::string)` (S3)
> Trên thư viện chuẩn 64-bit phổ biến (nơi `sizeof(std::string)` bằng 24 hoặc 32 byte bất kể độ dài chuỗi), đoạn mã trên in ra:
>
> ```text
> 1 1 1000
> ```
>
> Trong đó `1` nghĩa là `sizeof(a) == sizeof(b)` là `true` (cả hai đối tượng đều chiếm 32 byte trong thử nghiệm `g++ -std=c++17` trên Linux x86-64 của chúng ta), trong khi `a.size()` là `1` và `b.size()` là `1000`. Để lưu trữ `b` vào tệp, bạn phải ghi **độ dài logic** (`1000`) kèm **1.000 byte ký tự** — tuyệt đối không ghi `sizeof(b)` byte thô của đối tượng. (Ví dụ thực tế cho câu hỏi ở S2: ảnh PNG, âm thanh MP3, tài liệu PDF và tệp thực thi đều cần bố cục byte nhị phân thay vì văn bản thuần túy.)

### 1.2 Byte, `CHAR_BIT`, và truyền tải so với lược đồ

(S5–S6)

Một byte thô chỉ mang ý nghĩa thông qua một **định dạng (format)** đã thỏa thuận, vốn gán ngữ nghĩa cho vị trí byte và mẫu bit: cùng một giá trị byte có thể biểu diễn ký tự, con số hoặc một phần tiêu đề (header) (S5). Trong toàn bộ chủ đề này, các ví dụ giả định một byte có 8 bit, và yêu cầu nền tảng đó cần được khẳng định tường minh lúc biên dịch (S5):

```cpp
#include <climits>
static_assert(CHAR_BIT == 8);
```

Mở luồng với `std::ios::binary` chỉ điều khiển **phương thức truyền tải (transport)**, không quy định **lược đồ (schema)** (S6):

- `std::ios::binary` yêu cầu xử lý tệp ở chế độ nhị phân và tránh các phép biến đổi của chế độ văn bản trên những hệ điều hành có thực hiện chúng (như chuyển đổi ký tự xuống dòng) (S6).
- Chế độ này **không** tự động mã hóa số nguyên, độ dài chuỗi, thứ tự byte hay phiên bản định dạng cho bạn — hợp đồng byte của từng lần đọc/ghi vẫn là trách nhiệm của người lập trình (S6).

> [!note] Bổ sung (Supplementary) — byte `65` và `sizeof(int)` (S5–S6)
> - **Cách byte `65` (`0x41`) mang nhiều nghĩa khác nhau (S5):** dưới hợp đồng văn bản ASCII, `0x41` là chữ cái `'A'`; trong một trường điểm 1 byte không dấu, `0x41` là số nguyên `65`; còn nếu là byte đầu tiên của một số nguyên little-endian 4 byte `41 00 00 00`, nó là byte có trọng số nhỏ nhất của giá trị `65`.
> - **Chế độ `std::ios::binary` có tự làm `sizeof(int)` trở nên khả chuyển không? (S6):** Không. `std::ios::binary` chỉ tắt các biến đổi văn bản (như `\n` $\leftrightarrow$ `\r\n` trên Windows). Các trình biên dịch và kiến trúc khác nhau vẫn có thể khác nhau về `sizeof(int)` (2 hay 4 byte), thứ tự byte (endianness) và phần đệm (padding) của `struct`.

### 1.3 Mở, ghi và đọc chính xác số lượng byte

(S7–S10)

Khi mở tệp nhị phân để ghi, hãy chọn tên tệp cùng chính sách ghi đè rõ ràng, và luôn kiểm tra xem luồng đã mở thành công chưa trước khi ghi — lưu ý rằng thao tác ghi vẫn có thể thất bại sau khi mở thành công (S7):

```cpp
std::ofstream out("bytes.bin", std::ios::binary | std::ios::trunc);
if (!out) { /* report open failure */ }
```

`ostream::write` nhận một con trỏ `const char*` và một số lượng byte chính xác (S8). Khác với chuỗi kiểu C kết thúc bằng ký tự NUL, byte `0` (`0x00`) nằm trong số lượng byte đó là dữ liệu nhị phân bình thường (S8):

```cpp
const unsigned char b[4]{0, 127, 128, 255};
out.write(reinterpret_cast<const char*>(b), 4);
if (!out) { /* report write failure */ }
```

Tương ứng, `istream::read` yêu cầu đọc đúng số byte chỉ định, và `in.gcount()` cho biết số byte thực tế đã trích xuất được; chỉ được sử dụng vùng đệm trong phạm vi `gcount()` byte đã đọc thành công (S9):

```cpp
unsigned char b[4]{};
in.read(reinterpret_cast<char*>(b), 4);
std::cout << in.gcount();
```

Một thao tác **đọc chính xác (exact read)** đóng vai trò là ranh giới định dạng (S10):

- Một trường 4 byte chỉ thành công khi **đủ cả 4 byte** được đọc; tệp chỉ có 3 byte là một trường bị cắt cụt (truncated field) (S10).
- Một lần đọc trọn vẹn dừng ngay tại cuối tệp vật lý không nhất thiết bật cờ `eofbit` ngay lập tức (S10).
- Do đó, hãy phân loại kết quả của thao tác vừa thực hiện thay vì lặp bằng `while (!in.eof())` (S10):

```cpp
if (!in.read(reinterpret_cast<char*>(b), 4))
    return false;
// Only now decode all four bytes.
```

> [!tip] Bổ sung (Supplementary) — `trunc`, `gcount()` và lý do `while (!in.eof())` sai (S7–S10)
> - **`std::ios::trunc` (S7):** xóa toàn bộ nội dung hiện có của `bytes.bin` khi mở tệp, đưa độ dài tệp về `0` trước khi ghi.
> - **Số byte trong `bytes.bin` (S8):** ghi `b[4] = {0, 127, 128, 255}` tạo ra **đúng 4 byte** (`00 7F 80 FF`); byte `0` ở đầu **không** làm ngắt lệnh `write`.
> - **Dự đoán `gcount()` (S9):** với tệp 0 byte, `gcount()` là `0` (và `failbit`/`eofbit` được bật); với tệp 3 byte, `gcount()` là `3` (và `failbit`/`eofbit` được bật vì đọc thiếu so với yêu cầu 4 byte); với tệp 4 byte, `gcount()` là `4` và `bool(in)` là `true`.
> - **Tại sao `while (!in.eof())` không phù hợp (S10):** `eofbit` chỉ được bật *sau khi* một lệnh đọc cố đọc vượt qua cuối tệp. Ngay sau khi đọc gói tin 4 byte cuối cùng, `in.eof()` vẫn có thể là `false`, khiến vòng lặp chạy thêm một vòng thừa, thất bại ở lần `read` tiếp theo và giải mã nhầm dữ liệu cũ nếu không kiểm tra trực tiếp kết quả của `read`.

### 1.4 Lab 1: gói tin 4 byte và phân loại lỗi

(S11–S12)

Lab 1 thực hành I/O nhị phân chính xác trên gói tin tối giản gồm 4 byte (S11–S12):

- **Phần Core:** ghi bốn byte `0, 127, 128, 255` vào tệp nhị phân, mở lại tệp, đọc đúng 4 byte và in giá trị thập phân, đồng thời kiểm tra kết quả mở, ghi, đọc và đóng tệp (S11).
- **Phần Explore:** từ chối tệp 3 byte (cắt cụt) và tệp 5 byte có byte dư ở cuối (S11).
- **Kết quả kỳ vọng (S12):**
  - Nội dung tệp ở hệ thập lục phân: `00 7F 80 FF`.
  - Kết quả thập phân in ra: `0 127 128 255`.
- **Phân loại lỗi (S12):**
  - Tệp rỗng (0 byte) và tệp 3 byte là **gói tin bị cắt cụt** (lỗi định dạng).
  - Byte thứ 5 vi phạm hợp đồng gói tin đúng 4 byte (lỗi định dạng).
  - Mở tệp thất bại (thiếu đường dẫn, không đủ quyền) là **lỗi I/O (môi trường)**, không phải một gói tin rỗng.

> [!tip] Bổ sung (Supplementary) — phát hiện byte dư mà không đổi kích thước gói tin (S11–S12)
> Sau khi đọc 4 byte bằng `if (!in.read(reinterpret_cast<char*>(b), 4)) return false;`, hãy thử đọc thêm 1 byte (`char extra; if (in.get(extra)) return false;`). Nếu `in.get(extra)` thành công thì tệp có byte thứ 5 (lỗi dữ liệu dư). Chỉ khi `in.get(extra)` thất bại **và** `in.eof()` là `true` (thay vì lỗi phần cứng `badbit`) thì tệp mới chứa đúng một gói tin 4 byte hợp lệ.

## 2. Bố cục bộ nhớ, quyền sở hữu và lược đồ SCOR phiên bản 1

### 2.1 Phần đệm struct và giới hạn của sao chép byte

(S13–S14)

Ghi trực tiếp một `struct` C++ bằng `write(reinterpret_cast<const char*>(&item), sizeof(item))` làm mất tính khả chuyển vì hai lý do độc lập (S13–S14):

1. **Phần đệm căn lề (alignment padding, S13):** tổng kích thước các trường thành viên không phải lúc nào cũng bằng `sizeof(Struct)` vì trình biên dịch chèn các byte đệm không dùng đến giữa hoặc sau các trường. Những byte đệm đó không thuộc lược đồ tệp logic (và còn có thể chứa rác bộ nhớ chưa khởi tạo) (S13):

```cpp
struct Item {
    char tag;
    std::uint32_t id;
};
std::cout << sizeof(Item);
```

2. **Đảm bảo hẹp của `std::is_trivially_copyable` (S14):** các kiểu trivially copyable hỗ trợ sao chép byte như `std::memcpy` bên trong một tiến trình đang chạy, chứ **không** tạo thành một định dạng tệp liên vận hành được (S14):
   - Con trỏ lưu địa chỉ bộ nhớ ảo gắn với tiến trình hiện tại, vô nghĩa ở lần chạy khác hoặc máy khác (S14).
   - Các byte tùy ý đọc từ tệp bên ngoài có thể không phải biểu diễn giá trị hợp lệ của một kiểu dữ liệu C++ (S14).

> [!note] Bổ sung (Supplementary) — tại sao `sizeof(Item)` không được đảm bảo là `5` hay `8` (S13–S14)
> - **Slide 13 (`Item`):** `char` dài 1 byte và `uint32_t` dài 4 byte (tổng = 5). Trên các ABI 32/64-bit phổ biến nơi `uint32_t` căn lề 4 byte, trình biên dịch chèn 3 byte đệm sau `tag`, làm `sizeof(Item) == 8`. Tuy nhiên, chuẩn C++ không cam kết cố định `5` hay `8` trên mọi nền tảng hoặc thiết lập `#pragma pack`, nên bố cục tệp nhị phân không bao giờ được phụ thuộc vào padding của trình biên dịch.
> - **Slide 14 (con trỏ trong một struct trivially copyable):** Một struct như `struct NodeView { int key; int* next; };` *vẫn* là trivially copyable trong C++, nhưng ghi nó xuống đĩa sẽ lưu địa chỉ con trỏ thô `next`, trở thành địa chỉ treo vô nghĩa ngay khi tiến trình kết thúc.

### 2.2 Tuần tự hóa logic các đối tượng sở hữu tài nguyên

(S15)

Các đối tượng sở hữu bộ nhớ heap hoặc các nút liên kết phải được chuyển thành **tuần tự hóa logic (logical serialization)** (S15):

- Một **chuỗi (`std::string`)** được tuần tự hóa thành **độ dài** theo sau bởi **các byte ký tự** (S15).
- Một **vector** được tuần tự hóa thành **số phần tử** theo sau bởi **các phần tử đã mã hóa** (S15).
- Một **danh sách liên kết (linked list)** cần lưu **các giá trị** cùng **quy tắc tái dựng cấu trúc**, tuyệt đối không lưu địa chỉ `Node*` (S15).

Đổ thô bộ máy sở hữu (`size`, `capacity`, con trỏ dữ liệu) không thể tái dựng lại các giá trị đó khi đọc (S15).

> [!example] Bổ sung (Supplementary) — lưu danh sách liên kết mà không lưu địa chỉ `Node*` (S15)
> Duyệt danh sách từ `head` đến `nullptr`: đầu tiên ghi số nguyên `count` (số lượng nút), sau đó ghi lần lượt giá trị (hoặc bản ghi) của từng nút theo đúng thứ tự duyệt. Khi nạp lại, đọc `count`, cấp phát `count` nút mới, điền giá trị cho từng nút và nối lại con trỏ `next` tuần tự (hoặc chèn vào cuối danh sách). Với danh sách liên kết đôi hoặc đồ thị tổng quát, hãy lưu chỉ số nguyên của nút thay vì địa chỉ bộ nhớ.

### 2.3 Định dạng nhị phân SCOR phiên bản 1

(S16)

Để thay thế việc đổ vùng nhớ tùy tiện bằng một hợp đồng khả chuyển, bài giảng định nghĩa định dạng nhị phân **SCOR phiên bản 1** (S16):

- **Tiêu đề (Header — tổng 9 byte):**
  - chuỗi nhận diện (magic) `SCOR` — 4 byte (`53 43 4F 52` ở hệ ASCII/hex);
  - phiên bản (`version`) `1` — 1 byte (`01`);
  - số lượng bản ghi (`count`) — 4 byte (`uint32_t`, little-endian).
- **Mỗi bản ghi (Record — tổng 6 byte):**
  - mã số (`ID`) — 4 byte (`uint32_t`, little-endian);
  - điểm (`score`) — 2 byte (`uint16_t`, little-endian).
- **Mã hóa & các bất biến (invariants):**
  - Mọi trường số nguyên đều dùng mã hóa **little-endian**.
  - `ID` phải **khác 0** (`ID != 0`), `score` nằm trong **`0–100`**, và `count` **tối đa `1,000,000`**.
  - **Đóng khung chính xác (exact framing):** tệp phải chứa **đúng** `count` bản ghi đã khai báo và **không có byte dư** ở cuối (S16).

```mermaid
flowchart LR
    H["Header (9B): 'SCOR' (4B) | version=1 (1B) | count (4B LE)"] --> R0["Record 0 (6B): id (4B LE) | score (2B LE)"]
    R0 --> R1["Record 1 (6B): id (4B LE) | score (2B LE)"]
    R1 --> RN["... Record count-1 (6B)"]
```

> [!example] Bổ sung (Supplementary) — kích thước của tệp SCOR v1 có hai bản ghi (S16)
> Với `count = 2`:
>
> $$
> \text{total size} = 9 + 2 \times 6 = 21\text{ bytes}
> $$
>
> Bố cục 21 byte này chính là tệp mẫu chuẩn (golden file) được kiểm chứng từng byte ở Slide 38.

## 3. Thứ tự byte (Endianness), codec số nguyên tường minh và varint chuẩn tắc

### 3.1 Thứ tự byte: little-endian so với big-endian

(S17)

Một số nguyên nhiều byte như `0x01020304` gồm bốn octet (`0x01`, `0x02`, `0x03`, `0x04`) (S17):

- **Little-endian** đặt **byte có trọng số nhỏ nhất (LSB) trước**: `04 03 02 01` (S17).
- **Big-endian** đặt **byte có trọng số lớn nhất (MSB) trước**: `01 02 03 04` (S17).

Trình đọc khả chuyển luôn giải mã theo đúng **lược đồ của tệp**, bất kể thứ tự byte tự nhiên của CPU máy chủ là gì (S17).

> [!example] Bổ sung (Supplementary) — giải mã `64 00` thành điểm số 2 byte little-endian (S17)
> Theo thứ tự little-endian, byte `0` (`0x64`) nhân với $256^0 = 1$ và byte `1` (`0x00`) nhân với $256^1 = 256$:
>
> $$
> \text{score} = \text{0x64} \times 1 + \text{0x00} \times 256 = (6 \times 16 + 4) = 100
> $$

### 3.2 Các hàm codec tường minh `writeU32LE` và `readU32LE`

(S18–S20)

Viết codec từng byte một cách tường minh đảm bảo bố cục little-endian nhất quán trên mọi CPU (S18–S19):

**Mã hóa số nguyên 32-bit không dấu (`writeU32LE`)** tách bốn octet từ LSB ($i=0$) đến MSB ($i=3$), ghi ra luồng và trả về `bool(out)` (S18):

```cpp
bool writeU32LE(std::ostream& out, std::uint32_t x) {
    unsigned char b[4];
    for (int i = 0; i < 4; ++i)
        b[i] = static_cast<unsigned char>(x >> (8 * i));
    out.write(reinterpret_cast<const char*>(b), 4);
    return bool(out);
}
```

**Giải mã không dính bẫy dịch bit có dấu (`readU32LE`)** đọc 4 byte vào mảng `unsigned char` rồi ép kiểu tường minh sang `std::uint32_t` *trước khi* dịch trái (S19):

```cpp
bool readU32LE(std::istream& in, std::uint32_t& value) {
    unsigned char b[4];
    if (!in.read(reinterpret_cast<char*>(b), 4))
        return false;
    std::uint32_t x = 0;
    for (int i = 0; i < 4; ++i)
        x |= std::uint32_t(b[i]) << (8 * i);
    value = x;
    return true;
}
```

Về mặt toán học, codec này là phép **phân tích cơ số 256** duy nhất (S20):

$$
b_i = \left\lfloor \frac{x}{256^i} \right\rfloor \bmod 256, \qquad x = \sum_{i=0}^{3} b_i \cdot 256^i \quad (i = 0, 1, 2, 3)
$$

Mỗi giá trị `uint32_t` có đúng một biểu diễn 4 byte duy nhất theo công thức này (S20). Lưu ý sự khác biệt kiểm thử ở Slide 20: **kiểm thử khứ hồi (round-trip test)** (`decode(encode(x)) == x`) chỉ kiểm tra sự ăn khớp nội bộ giữa bộ mã hóa và bộ giải mã, còn **byte mẫu chuẩn (golden bytes)** mới kiểm tra đúng thứ tự byte theo đặc tả (S20).

> [!note] Bổ sung (Supplementary) — chạy tay `0x01020304`, UB khi dịch có dấu và lỗi đối xứng (S18–S20)
> - **Chạy tay với `x = 0x01020304` (S18):**
>   - `i = 0`: `(0x01020304 >> 0) & 0xFF = 0x04`
>   - `i = 1`: `(0x01020304 >> 8) & 0xFF = 0x03`
>   - `i = 2`: `(0x01020304 >> 16) & 0xFF = 0x02`
>   - `i = 3`: `(0x01020304 >> 24) & 0xFF = 0x01`
>   Dãy byte xuất ra: `04 03 02 01`.
> - **Tại sao `b[i] << (8 * i)` không ép kiểu lại nguy hiểm (S19):** Trong C++, quy tắc thăng cấp số nguyên (integer promotion) mở rộng `unsigned char` thành `int` (thường là số có dấu 32-bit) trước phép `<<`. Khi `i == 3` và `b[3] >= 0x80` (bit 7 bằng 1), việc dịch bit vào hoặc vượt qua bit dấu của kiểu `int` 32-bit là **hành vi không xác định (undefined behavior)** trong C++17. Ép kiểu `std::uint32_t(b[i])` trước giúp phép dịch hoàn toàn không dấu và hợp lệ.
> - **Hai hàm cùng sai sang big-endian có vượt qua round-trip test không? (S20):** Có! Nếu cả `writeU32LE` và `readU32LE` đều nhầm sang thứ tự big-endian (`01 02 03 04`), `read(write(x))` vẫn trả về đúng `x` với mọi `uint32_t`, dù cả hai đều vi phạm lược đồ little-endian. Chỉ so sánh với dãy byte chuẩn mới bắt được lỗi này.

### 3.3 Lab 2 và số nguyên độ dài thay đổi chuẩn tắc (canonical varints)

(S21–S22)

**Lab 2** gồm hai mức nhiệm vụ (S21):

- **Core:** cài đặt và kiểm thử các hàm phụ trợ `uint32_t` little-endian bằng dãy byte chuẩn, đảm bảo biến đầu ra `value` **không bị thay đổi** khi đọc thiếu byte (short read) (S21).
- **Explore:** mã hóa `0, 127, 128, 300` bằng **varint chuẩn tắc (canonical varint)** và từ chối các varint quá dài (overlong), bị cắt cụt (truncated) hoặc tràn số (overflow) — đồng thời giữ nguyên định dạng cố định của SCOR phiên bản 1 (S21).

Một **varint** (unsigned LEB128) mã hóa số nguyên bằng **7 bit dữ liệu mỗi byte** theo thứ tự nhóm little-endian; bit cao nhất (`0x80`, bit 7) là cờ nối tiếp báo hiệu còn byte tiếp theo (S22):

- Ví dụ, $300 = 44 + 2 \times 128$:
  - 7 bit thấp: $44 = \text{0x2C}$, bật bit nối tiếp `0x80` $\rightarrow$ `0xAC`.
  - 7 bit kế tiếp: $2 = \text{0x02}$, bit nối tiếp `0` $\rightarrow$ `0x02`.
  - Dãy byte mã hóa: `AC 02` (S22).

| Dãy byte | Giá trị giải mã / Trạng thái | Quyết định hợp đồng (`uint32_t` chuẩn tắc) |
| --- | --- | --- |
| `00` | `0` | Hợp lệ (1 byte) (S22) |
| `7F` | `127` | Hợp lệ (1 byte) (S22) |
| `80 01` | `128` | Hợp lệ (2 byte) (S22) |
| `AC 02` | `300` | Hợp lệ (2 byte) (S22) |
| `80 00` | Số 0 viết kéo dài (overlong zero) | **Từ chối** theo hợp đồng chuẩn tắc (S22) |
| `80 80 80 80 10` | $2^{32}$ (tràn `uint32_t`) | **Từ chối** (tràn `uint32`) (S22) |

> [!note] Bổ sung (Supplementary) — tại sao varint chuẩn tắc từ chối `80 00` và giới hạn tối đa 5 byte (S22)
> - **Mã hóa `128`:** $128 = 0 + 1 \times 128$. 7 bit thấp là `0x00` kèm bit nối tiếp `0x80` $\rightarrow$ `0x80`; 7 bit cao là `0x01` với bit nối tiếp `0` $\rightarrow$ `0x01`, tạo thành `80 01`.
> - **Tại sao `80 00` không chuẩn tắc:** Cả `00` lẫn `80 00` đều có giá trị $0 + 0 \times 128 = 0$. Cho phép các byte mang dữ liệu 0 ở cuối (`0x00` khi `byte_index > 0`) sẽ tạo ra vô số biểu diễn (`80 00`, `80 80 00`, ...) cho cùng một số nguyên, phá vỡ tính duy nhất, phép so sánh byte-bằng-byte và giới hạn độ dài. Bộ mã hóa chuẩn tắc không bao giờ phát sinh byte nối tiếp thừa, và bộ giải mã chuẩn tắc từ chối mọi varint nhiều byte kết thúc bằng `0x00`.
> - **Giới hạn độ dài và tràn số cho `uint32_t`:** Vì mỗi byte chứa 7 bit, 4 byte chứa tối đa $28$ bit ($2^{28}-1$) và 5 byte chứa tối đa $35$ bit. Với `uint32_t` (32 bit), varint hợp lệ dài **tối đa 5 byte**, và byte thứ 5 (chứa bit 28–31) phải có bit 7 bằng 0 (`< 0x80`) và phần tải $\le \text{0x0F}$ (`15`, tức 4 bit). Do đó `80 80 80 80 10` biểu diễn $16 \times 2^{28} = 2^{32}$, vượt giới hạn `uint32_t` nên phải bị từ chối.

## 4. Ranh giới tiêu đề, kiểm tra đóng khung và thẩm định bản ghi ứng viên

### 4.1 Ghi và thẩm định tiêu đề SCOR

(S23–S24)

Khi ghi tiêu đề SCOR v1, các trường phải xuất hiện theo đúng thứ tự đặc tả — `"SCOR"`, phiên bản `1`, và `count` (đếm số **bản ghi**, không phải số byte) — đồng thời kiểm tra trạng thái luồng sau từng bước (S23):

```cpp
out.write("SCOR", 4);
out.put(char(1));
if (!out || !writeU32LE(out, 2))
    return false;
```

Ở chiều đọc, tiêu đề đóng vai trò là **ranh giới kiểm chứng đầu vào** (S24):

1. Đọc và đối chiếu đủ cả 4 byte magic (`"SCOR"`).
2. Từ chối phiên bản không được hỗ trợ **trước khi** diễn giải các byte bản ghi.
3. Đọc `count` bằng hàm giải mã `readU32LE`.
4. Áp dụng giới hạn số lượng tối đa (`count <= 1,000,000`) **trước khi** cấp phát bộ nhớ hoặc lặp.
5. Chỉ sau khi vượt qua cả bốn bước trên mới chấp nhận tiêu đề là phiên bản 1 (S24).

> [!example] Bổ sung (Supplementary) — 9 byte tiêu đề và ứng xử với phiên bản `2` (S23–S24)
> - **Các byte tiêu đề khi `count = 2` (S23):** `'S'` (`53`), `'C'` (`43`), `'O'` (`4F`), `'R'` (`52`), phiên bản `1` (`01`), `count = 2` dạng LE 4 byte (`02 00 00 00`) $\rightarrow$ `53 43 4F 52 01 02 00 00 00`.
> - **Magic `SCOR` hợp lệ nhưng byte phiên bản là `2` (S24):** Trình đọc phải lập tức từ chối tệp do phiên bản không được hỗ trợ **mà không** đọc tiếp `count` hay các bản ghi, vì phiên bản 2 có thể thay đổi kích thước tiêu đề, bề rộng bản ghi hoặc cách mã hóa trường.

### 4.2 Kiểm tra độ dài an toàn trước tràn số

(S25)

Trong SCOR v1, kích thước tiêu đề là `9` byte và mỗi bản ghi là `6` byte (S25). Tính trực tiếp `9 + 6 * count` bằng số học không dấu hẹp có thể bị tràn vòng (wrap around) và vô hiệu hóa phép kiểm tra (S25). Thay vào đó, hãy kiểm tra kích thước tệp theo thứ tự an toàn sau:

1. Trước khi trừ, yêu cầu $\text{fileSize} \ge 9$ (tránh tràn ngược số không dấu / underflow).
2. Tiếp theo yêu cầu $\text{count} \le (\text{fileSize} - 9) / 6$ (phép chia tránh tràn số ở phép nhân).
3. Để đóng khung chính xác, yêu cầu tổng kích thước khai báo bằng đúng `fileSize` (tức là $(\text{fileSize} - 9) \bmod 6 = 0$ và $\text{count} = (\text{fileSize} - 9)/6$).
4. Áp dụng ngưỡng lớp học ($\text{count} \le 1{,}000{,}000$), đảm bảo mọi độ dời (offset) kỳ vọng nằm gọn trong phạm vi 32-bit (S25).

> [!note] Bổ sung (Supplementary) — tại sao `9 + 6 * UINT32_MAX` lại thành `3` trong `uint32_t` (S25)
> Trong số học không dấu 32-bit ($\bmod\; 2^{32}$), $\text{UINT32\_MAX} = 2^{32} - 1 \equiv -1 \pmod{2^{32}}$. Do đó:
>
> $$
> 9 + 6 \times (2^{32} - 1) \equiv 9 - 6 = 3 \pmod{2^{32}}
> $$
>
> Một phép kiểm tra ngây thơ `if (fileSize < 9 + 6 * count)` khi `count = UINT32_MAX` sẽ kiểm tra `fileSize < 3` và lọt qua dễ dàng trên một tệp 21 byte — ngay trước khi chương trình tìm cách cấp phát hoặc lặp bốn tỷ lần! Kiểm tra `count <= 1,000,000` và dùng `(fileSize - 9) / 6` loại bỏ hoàn toàn lỗi tràn vòng này.

### 4.3 Ghi, thẩm định và xác nhận bản ghi

(S26–S28)

Mỗi bản ghi logic được ghi tách bạch từng trường — tuyệt đối không ghi phần đệm hay `sizeof(Record)` — và được kiểm tra tính hợp lệ **trước khi** ghi bất kỳ byte nào (S26):

```cpp
if (id == 0 || score > 100) return false;
if (!writeU32LE(out, id)) return false;
if (!writeU16LE(out, score)) return false;
```

Khi đọc, giải mã vào các biến ứng viên tạm thời, kiểm tra `id`, `score` và chính sách trùng lặp `ID`, và chỉ **xác nhận (commit)** vào tập dữ liệu đích sau khi mọi bản ghi khai báo và kiểm tra cuối tệp chính xác đều thành công (S27):

```cpp
std::uint32_t id; std::uint16_t score;
if (!readU32LE(in, id)) return false;
if (!readU16LE(in, score)) return false;
if (id == 0 || score > 100) return false;
// duplicate check, then commit the candidate
```

Slide 28 phân biệt rõ hai lỗi đóng khung khác nhau (S28):

- **Cắt cụt (Truncation):** tiêu đề khai báo 2 bản ghi nhưng chỉ đủ byte cho ít hơn (ví dụ 1 bản ghi hoàn chỉnh) — đây là **tệp bị cắt cụt**, không phải một tập dữ liệu ngắn hơn hợp lệ (S28).
- **Byte dư ở cuối (Trailing bytes):** 2 bản ghi hoàn chỉnh theo sau bởi byte thừa — vi phạm đóng khung chính xác (S28).
- **Lỗi I/O:** một lỗi đọc xảy ra khi chưa tới EOF dự kiến có thể là lỗi thiết bị/luồng bên dưới (S28).

> [!example] Bổ sung (Supplementary) — byte bản ghi, tính giao dịch và phân loại kích thước tệp (S26–S28)
> - **6 byte cho ID `7`, điểm `100` (S26):** `7` dạng U32LE là `07 00 00 00`; `100` (`0x0064`) dạng U16LE là `64 00` $\rightarrow$ `07 00 00 00 64 00`.
> - **Tập dữ liệu cũ sau khi gặp bản ghi cuối bị cắt cụt (S27):** Bằng cách giải mã vào vùng chứa tạm rồi mới hoán đổi khi toàn bộ tệp hợp lệ, tập dữ liệu cũ vẫn được **giữ nguyên vẹn** (cơ chế rollback an toàn).
> - **Phân loại kích thước tệp khi tiêu đề khai báo `count = 2` (kích thước chuẩn = $9 + 2 \times 6 = 21$ byte) (S28):**
>   - `8` byte: tiêu đề bị cắt cụt.
>   - `9` byte: dữ liệu bị cắt cụt (khai báo 2 nhưng có 0 bản ghi).
>   - `15` byte: dữ liệu bị cắt cụt (khai báo 2 nhưng chỉ có 1 bản ghi).
>   - `20` byte: bản ghi cuối bị cắt cụt (thiếu byte cuối của trường điểm ở bản ghi 1).
>   - `21` byte: đóng khung chính xác (kích thước hợp lệ, tiếp tục kiểm tra giá trị trường và trùng lặp).
>   - `22` byte: lỗi dữ liệu dư (thừa 1 byte sau 2 bản ghi đầy đủ).

## 5. Toàn vẹn dữ liệu, khôi phục sau sự cố, tìm kiếm ngẫu nhiên và văn bản độ dài biến đổi

### 5.1 Tổng kiểm tra (Checksum) so với xác thực (Authentication)

(S29)

Một tổng kiểm tra (như CRC32) giúp phát hiện **hỏng byte ngẫu nhiên**, miễn là vị trí trường và vùng byte được phủ bởi checksum được đặc tả rõ ràng (S29). Tuy nhiên, một checksum không dùng khóa bí mật **không có khả năng xác thực**: kẻ tấn công chỉnh sửa điểm số có thể dễ dàng tính lại checksum tương ứng (S29). Tính xác thực thực sự đòi hỏi khóa bí mật tin cậy (như HMAC) hoặc chữ ký số. SCOR phiên bản 1 chủ đích không có trường checksum (S29).

> [!note] Bổ sung (Supplementary) — tại sao CRC32 không ngăn được chỉnh sửa cố ý (S29)
> Nếu một sinh viên mở tệp SCOR bằng trình chỉnh sửa hex, sửa điểm `50` (`32 00`) thành `100` (`64 00`), rồi cập nhật lại CRC32 cuối tệp bằng một công cụ CRC32 công khai, mọi phép kiểm tra CRC đều sẽ báo hợp lệ. CRC chỉ phát hiện lỗi bit ngẫu nhiên của đĩa hay đường truyền, không chống được giả mạo chủ ý.

### 5.2 Khôi phục sau sự cố với hợp đồng nhật ký tường minh

(S30)

Trình đọc SCOR nghiêm ngặt từ chối toàn bộ tệp khi gặp bất kỳ sự cắt cụt nào. Ngược lại, một định dạng mở rộng kiểu **nhật ký ghi nối tiếp (append-only log)** đóng khung từng mục dạng `[length][payload][CRC32]` và định nghĩa hợp đồng khôi phục sau sự cố tường minh (S30):

- Sự cố mất điện hoặc sập chương trình khi đang ghi nối có thể để lại **một khung cuối cùng chưa hoàn chỉnh** (`Complete F1 | Complete F2 | Partial F3`) $\rightarrow$ quá trình khôi phục chấp nhận phần tiền tố hoàn chỉnh đã xác minh **`F1, F2`** (S30).
- **Hỏng dữ liệu ở phần bên trong** (`Bad CRC inside F2`) phải **dừng khôi phục và báo lỗi hỏng dữ liệu** thay vì bỏ qua `F2` để vớt các khung phía sau (S30).

```mermaid
flowchart LR
    F1["F1: [len][payload][CRC32 OK]"] --> F2["F2: [len][payload][CRC32 OK]"]
    F2 --> F3["F3: [len][partial payload...] (crash tail)"]
    F3 --> R["Recover prefix: F1, F2"]
```

> [!note] Bổ sung (Supplementary) — tại sao quét tìm magic byte để khôi phục lại không an toàn (S30)
> Việc quét xuôi sau một lỗi CRC để tìm chuỗi byte magic tiếp theo ("tái đồng bộ") có thể bắt nhầm các byte xuất hiện ngẫu nhiên bên trong payload nhị phân/nén trùng khớp với chuỗi magic, hoặc đọc nhầm khối đĩa cũ chưa xóa từ tệp trước, dựng nên các bản ghi giả mạo với độ dài nhìn có vẻ hợp lý. Thẩm định tuần tự từng khung từ byte 0 đảm bảo mọi byte tiền tố được nhận đều đã được ghi sạch sẽ.

### 5.3 Truy cập ngẫu nhiên trong tệp kích thước cố định so với độ dài biến đổi

(S31–S32)

Bề rộng bản ghi cố định cho phép **truy cập ngẫu nhiên** trong $O(1)$ (S31). Với chỉ số bản ghi bắt đầu từ 0 ($0 \le i < \text{count}$), độ dời byte (offset) trong SCOR v1 là:

$$
\text{offset}(i) = \text{headerSize} + \text{recordSize} \times i = 9 + 6i
$$

Luôn kiểm tra chỉ số $i$ và tính độ dời bằng kiểu `std::streamoff` trước khi gọi `seekg`, kiểm tra xem chính lệnh `seekg` có thành công không, và vẫn phải thực hiện một lệnh đọc bản ghi có kiểm tra sau đó (S31):

```cpp
auto offset = std::streamoff(9) + std::streamoff(6) * i;
in.seekg(offset, std::ios::beg);
if (!in) return false;
```

Khi bản ghi có **độ dài thay đổi** (ví dụ chứa chuỗi độ dài biến đổi), bản ghi thứ $i$ không còn bắt đầu tại $9 + 6i$ nữa (S32). Để định vị bản ghi $i$, ta phải quét tuần tự các trường độ dài từ đầu tệp, hoặc lưu một **bảng chỉ mục độ dời (offset index)** đã được kiểm chứng (mọi độ dời và độ dài đều phải nằm trong kích thước tệp) (S32).

> [!example] Bổ sung (Supplementary) — vị trí bản ghi thứ hai và chỉ mục độ dời khả chuyển (S31–S32)
> - **Bản ghi thứ hai bắt đầu ở đâu? (S31):** Dùng chỉ số từ 0, bản ghi thứ hai là `i = 1`, bắt đầu tại độ dời byte $9 + 6 \times 1 = 15$ (chiếm các byte 15–20).
> - **Tăng tốc tra cứu dữ liệu độ dài biến đổi mà không lưu con trỏ thô (S32):** Lưu một bảng chỉ mục riêng gồm các **độ dời byte trong tệp** có bề rộng cố định 64-bit (hoặc 32-bit) `[off_0, off_1, ..., off_{n-1}]` (tính từ đầu tệp, không phải con trỏ RAM). Mọi mục chỉ mục phải thỏa mãn `dataStart <= off_i < fileSize` (và tăng dần nếu các bản ghi lưu nối tiếp), cho phép tra cứu $O(1)$ bằng cách nhảy tới `indexOffset + 8 * i` rồi nhảy tới `off_i`.

### 5.4 Văn bản gắn tiền tố độ dài với byte 0 nhúng bên trong

(S33)

Để lưu chuỗi một cách khả chuyển — kể cả chuỗi chứa ký tự `'\0'` ở giữa hoặc ký tự UTF-8 nhiều byte — hãy ghi số byte độ dài tường minh theo sau bởi đúng số byte thô đó (S33):

- Số byte UTF-8 (`s.size()`) khác với số ký tự hiển thị nhìn thấy bằng mắt (S33).
- Luôn kiểm tra độ dài giải mã so với giới hạn cho phép trước khi cấp phát bộ nhớ (S33).
- Byte `0` ở giữa **không** kết thúc trường chuỗi dựa trên độ dài này (S33):

```cpp
std::string s("A\0B", 3);
writeU32LE(out, 3);
out.write(s.data(), 3);
```

> [!example] Bổ sung (Supplementary) — dãy byte chính xác cho `std::string s("A\0B", 3)` (S33)
> `writeU32LE(out, 3)` ghi `03 00 00 00`, và `out.write(s.data(), 3)` ghi `'A'` (`41`), `'\0'` (`00`), `'B'` (`42`). Tổng cộng 7 byte:
>
> ```text
> 03 00 00 00 41 00 42
> ```

## 6. Đọc phòng thủ, kiểm thử, đánh phiên bản và trộn ngoài

### 6.1 Lab 3, ma trận lỗi và các khẳng định kiểm thử

(S34–S36)

**Lab 3** yêu cầu xây dựng một trình đọc SCOR v1 theo phong cách lập trình phòng thủ (defensive reader) (S34):

- Nạp dữ liệu vào một tập dữ liệu tạm thời.
- **Core:** thẩm định tiêu đề, giá trị các trường, số lượng `count` và điểm kết thúc tệp chính xác.
- **Explore:** từ chối các `ID` trùng lặp, giữ nguyên dữ liệu cũ trong mọi trường hợp thất bại, và chỉ tính số bản ghi được chấp nhận cùng điểm cao nhất **sau khi** quá trình nạp thành công hoàn toàn (S34).

Slide 35 đưa ra một **ma trận hỏng dữ liệu (corruption matrix)** với kết quả lỗi tất định (S35):

| Dạng hỏng / Đầu vào sai định dạng | Kết quả kỳ vọng từ trình đọc |
| --- | --- |
| Magic sai (`"ABCD"`) hoặc phiên bản không hỗ trợ (`2`) | Từ chối tiêu đề (S35) |
| `count` quá lớn (ví dụ `2,000,000` hoặc `0xFFFFFFFF`) | Từ chối **trước khi** cấp phát bộ nhớ (S35) |
| Thiếu byte cuối của điểm (ví dụ tệp 20 byte khi `count = 2`) | Báo lỗi cắt cụt (S35) |
| Điểm `101`, `ID = 0`, hoặc trùng `ID` | Từ chối dữ liệu không hợp lệ (S35) |
| Dư một byte ở cuối (ví dụ tệp 22 byte khi `count = 2`) | Từ chối dữ liệu dư (S35) |

Slide 36 đối chiếu bốn kỹ thuật kiểm thử, mỗi kỹ thuật chứng minh một điều khác nhau (S36):

- **Khứ hồi (Round trip)** (`decode(encode(x)) == x`): kiểm tra tính nhất quán nội bộ giữa encoder và decoder của bạn (hai lỗi khớp nhau vẫn vượt qua mọi bài test khứ hồi!) (S36).
- **Tệp/byte mẫu chuẩn (Golden bytes)**: kiểm tra sự tuân thủ với đặc tả byte bên ngoài (S36).
- **Đột biến (Mutations)**: kiểm tra việc từ chối dữ liệu lỗi và đảm bảo trạng thái cũ giữ nguyên (S36).
- **Kiểm tra chuẩn tắc (Canonical encoding check)**: xác minh chỉ có **một** biểu diễn byte duy nhất được phép cho mỗi giá trị (S36).

> [!note] Bổ sung (Supplementary) — đột biến từng byte và cặp codec sai vẫn qua round-trip (S35–S36)
> - **Đổi lần lượt từng byte trên tệp mẫu 21 byte (S35):** đổi byte `0` (`'S'` $\rightarrow$ `'X'`) gây lỗi *bad magic*; đổi byte `4` (`01` $\rightarrow$ `02`) gây lỗi *unsupported version*; đổi byte `5` (`02` $\rightarrow$ `FF`) gây lỗi *count/truncation*; đổi byte `9` (`07` $\rightarrow$ `00`) gây lỗi *zero ID*; đổi byte `13` (`64` $\rightarrow$ `65`) gây lỗi *score > 100*; đổi byte `15` (`2A` $\rightarrow$ `07`) gây lỗi *duplicate ID*.
> - **Cặp codec sai vẫn vượt qua round-trip test (S36):** ngoài việc cùng dùng nhầm big-endian, một encoder XOR mọi byte với `0xFF` (hoặc cộng `+1` trước khi mã hóa và trừ `-1` sau khi giải mã) vẫn vượt qua mọi bài kiểm thử khứ hồi nhưng thất bại trước tệp mẫu chuẩn.

### 6.2 Đánh phiên bản lược đồ và tệp mẫu chuẩn 21 byte

(S37–S38)

**Đánh phiên bản (Versioning)** giúp mọi thay đổi bố cục trở nên tường minh (S37):

- Thay đổi bề rộng của bất kỳ trường nào sẽ làm dịch mọi độ dời phía sau.
- Thêm một trường mới đòi hỏi khai báo số phiên bản mới hoặc quy tắc mở rộng rõ ràng.
- Trình đọc cũ phải từ chối mọi phiên bản bố cục mà nó không hiểu, vì tính tương thích phụ thuộc vào cả quy tắc ngữ nghĩa lẫn vị trí byte (S37).

> [!example] Bổ sung (Supplementary) — khi SCOR phiên bản 2 thêm dấu thời gian 4 byte (S37)
> Nếu SCOR v2 thêm một trường dấu thời gian (timestamp) 4 byte vào mỗi bản ghi, kích thước một bản ghi tăng từ 6 byte lên $6 + 4 = 10$ byte, nên bản ghi $i$ bắt đầu tại `headerSize + 10 * i`. Một trình đọc v1 nếu không kiểm tra `version == 1` sẽ đọc nhầm các byte timestamp làm `ID` hoặc `score` của bản ghi tiếp theo và gây hỏng dữ liệu âm thầm.

Slide 38 cung cấp trọn vẹn **tệp mẫu chuẩn 21 byte** cho `count = 2`, Bản ghi 0 `(ID = 7, score = 100)`, và Bản ghi 1 `(ID = 42, score = 87)` (S38):

```text
53 43 4F 52 01 02 00 00 00
07 00 00 00 64 00
2A 00 00 00 57 00
```

> [!example] Bổ sung (Supplementary) — bản đồ độ dời từng byte của tệp mẫu 21 byte (S38)
> | Độ dời byte | Độ dài | Byte hex | Ý nghĩa |
> | --- | --- | --- | --- |
> | `0..3` | 4 | `53 43 4F 52` | Magic `"SCOR"` |
> | `4` | 1 | `01` | Phiên bản định dạng `1` |
> | `5..8` | 4 | `02 00 00 00` | Số lượng bản ghi `2` (U32LE) |
> | `9..12` | 4 | `07 00 00 00` | Bản ghi 0: ID `7` (U32LE) |
> | `13..14` | 2 | `64 00` | Bản ghi 0: điểm `100` (U16LE) |
> | `15..18` | 4 | `2A 00 00 00` | Bản ghi 1: ID `42` (U32LE) |
> | `19..20` | 2 | `57 00` | Bản ghi 1: điểm `87` (U16LE) |

### 6.3 Bộ đệm so với định dạng và trộn ngoài giới hạn bộ nhớ

(S39–S40)

**Bộ đệm (Buffering)** thay đổi chi phí thời gian chạy mà không thay đổi định dạng tệp (S39):

- Gọi quá nhiều lần ghi nhỏ làm tăng chi phí lời gọi hàm/hệ thống; luồng I/O thường đệm dữ liệu trước khi đẩy xuống hệ điều hành, và gom nhóm bản ghi hoặc khối đã kiểm chứng giúp giảm số lần gọi (S39).
- Luôn kiểm tra hai cách cài đặt cho ra **kết quả đầu ra đầy đủ tương đương nhau** trước khi đo thời gian; biểu diễn nhị phân tự thân không đảm bảo xử lý tổng thể nhanh hơn (S39).

**Sắp xếp ngoài (External sorting)** xử lý các tập dữ liệu lớn hơn RAM khả dụng (S40). Trong ví dụ ở Slide 40:

- Ngân sách bộ nhớ (mảng làm việc): **4 số nguyên**; kích thước tệp: **8 số nguyên** `[9, 1, 7, 3, 8, 2, 6, 4]` (S40).
- **Pha 1 (tạo các đoạn đã sắp — runs):** đọc mỗi lần 4 số nguyên, sắp xếp trong RAM và ghi ra các run đã sắp trên đĩa: Run 0 = `[1, 3, 7, 9]` và Run 1 = `[2, 4, 6, 8]` (S40).
- **Pha 2 (trộn theo luồng — stream-merge):** mở đồng thời cả hai luồng nguồn, giữ **một giá trị hiện tại cho mỗi run** trong RAM, lặp lại việc xuất phần tử nhỏ hơn và đọc bù từ run tương ứng, đồng thời kiểm tra mọi lần đọc:
  - Kết quả trộn: `1 2 3 4 6 7 8 9` (S40).

```mermaid
flowchart LR
    In["Input file (8 ints): [9, 1, 7, 3, 8, 2, 6, 4]"] --> R0["Run 0 (RAM sort 4): [1, 3, 7, 9]"]
    In --> R1["Run 1 (RAM sort 4): [2, 4, 6, 8]"]
    R0 --> M["2-way stream merge (1 current value per run)"]
    R1 --> M
    M --> Out["Sorted output: [1, 2, 3, 4, 6, 7, 8, 9]"]
```

> [!note] Bổ sung (Supplementary) — đo chuẩn công bằng, vết 6 phần tử đầu và số lượt trộn $k$ run (S39–S40)
> - **Kiểm soát một phép đo hiệu năng văn bản-vs-nhị phân công bằng (S39):** cả hai phiên bản phải xử lý cùng tập dữ liệu, dùng mức bộ đệm và cờ tối ưu trình biên dịch (`-O2`) tương đương, tính cả chi phí phân tích cú pháp/định dạng và kiểm tra lỗi, làm nóng bộ nhớ đệm đồng đều và kiểm tra sự tương đương tuyệt đối của dữ liệu giải mã.
> - **Vết từng bước của 6 giá trị đầu tiên khi trộn (S40):**
>   1. Đầu hai run `(1, 2)` $\rightarrow$ xuất `1`, đẩy Run 0 lên `3`.
>   2. Đầu hai run `(3, 2)` $\rightarrow$ xuất `2`, đẩy Run 1 lên `4`.
>   3. Đầu hai run `(3, 4)` $\rightarrow$ xuất `3`, đẩy Run 0 lên `7`.
>   4. Đầu hai run `(7, 4)` $\rightarrow$ xuất `4`, đẩy Run 1 lên `6`.
>   5. Đầu hai run `(7, 6)` $\rightarrow$ xuất `6`, đẩy Run 1 lên `8`.
>   6. Đầu hai run `(7, 8)` $\rightarrow$ xuất `7`, đẩy Run 0 lên `9`.
>   Sáu kết quả đầu tiên: `1, 2, 3, 4, 6, 7` (còn lại: `8, 9`).
> - **Số lượt (passes) với trộn $k$ luồng cùng lúc (S40):** Giả sử Pha 1 tạo ra $R = \lceil N / M \rceil$ run đã sắp (với $N$ là tổng số bản ghi và $M$ là sức chứa của RAM). Nếu Pha 2 trộn đồng thời $k$ run bằng bộ nhớ $O(k)$ (một phần tử/bộ đệm hiện tại cho mỗi run mở và một min-heap kích thước $k$), số lượt trộn là $\lceil \log_k R \rceil$, tổng cộng $1 + \lceil \log_k R \rceil$ lượt duyệt qua dữ liệu trên đĩa.

### 6.4 Đồ án nhỏ, câu hỏi kiểm tra nhanh và tích hợp toàn khóa

(S41–S43)

**Đồ án nhỏ: bộ chuyển đổi văn bản sang SCOR (S41):**

- **Core:** cài đặt bộ chuyển đổi văn bản số có kiểm tra sang SCOR v1, khớp chính xác tệp mẫu 21 byte và từ chối dữ liệu lỗi.
- **Expert A:** bổ sung bộ codec varint chuẩn tắc độc lập kèm bộ kiểm thử.
- **Expert B:** trộn theo luồng hai tệp run số nguyên đã sắp, giải thích rõ cách tôn trọng giới hạn bộ nhớ và xử lý lỗi (S41).

**Câu hỏi kiểm tra nhanh cuối giờ (Exit ticket, S42)** (xem Bổ sung bên dưới và Câu hỏi ôn tập để đối chiếu đáp án):

1. Tại sao chế độ nhị phân vẫn để việc mã hóa cho chương trình tự quyết định?
2. Mã hóa `300` dạng `uint32_t` LE cố định và dạng varint.
3. Tại sao phải từ chối số 0 viết kéo dài (overlong zero) theo hợp đồng chuẩn tắc?
4. Đối chiếu sự từ chối nghiêm ngặt của SCOR với khôi phục đuôi nhật ký.
5. Trộn theo luồng hai run cần bao nhiêu bộ nhớ? (S42)

**Lộ trình môn học (S43):** Chủ đề 9 cung cấp hàng đợi FIFO và ngăn xếp hoàn tác; Chủ đề 10 cung cấp bản ghi `SCOR` khả chuyển có kiểm chứng; Chủ đề 11 kết hợp cả hai trong đồ án kết quả văn bản (giữ mã chuỗi ở định dạng văn bản trong khi mã `SCOR` là số nguyên); Chủ đề 12 kiểm thử và tái cấu trúc toàn bộ chương trình (S43).

> [!example] Bổ sung (Supplementary) — đáp án exit ticket và lý do `"CS160"` không thể là ID của SCOR (S42–S43)
> - **Tóm tắt exit ticket (S42):** (1) `std::ios::binary` chỉ tắt biến đổi văn bản; nó không định nghĩa độ rộng số nguyên, thứ tự byte hay cách đóng khung. (2) `300 = 0x0000012C` là `2C 01 00 00` ở dạng U32LE và `AC 02` ở dạng varint chuẩn tắc. (3) Từ chối `80 00` giữ tính song ánh duy nhất 1-1 cho mỗi giá trị và áp đặt chặn trên độ dài. (4) SCOR nghiêm ngặt từ chối cả tệp khi có bất kỳ lỗi/cắt cụt nào; nhật ký khôi phục chấp nhận phần tiền tố hoàn chỉnh xác minh bằng CRC trước một phần đuôi dở dang, nhưng vẫn dừng lại khi có lỗi CRC ở bên trong. (5) Trộn theo luồng hai run chỉ cần bộ nhớ bản ghi $O(1)$ — một phần tử đang xét cho mỗi run (cộng bộ đệm luồng I/O cố định) — độc lập với độ dài tệp.
> - **Tại sao `"CS160"` không thể xuất ra thành mã số SCOR (S43):** SCOR v1 quy định trường `ID` là số nguyên không dấu 4 byte (`uint32_t`, `ID != 0`). `"CS160"` chứa các ký tự chữ `'C'` và `'S'` chứ không phải số nguyên dương hợp lệ, nên bộ xuất văn bản-sang-SCOR phải từ chối các mã không phải số (hoặc ánh xạ chúng sang ID số thông qua một bảng tra cứu riêng).

## 7. Bổ sung (Supplementary) — codec C++17 đã kiểm chứng và mô phỏng Python

Các hàm tham chiếu C++17 dưới đây đã được biên dịch và chạy thử bằng `g++ -std=c++17 -Wall -Wextra` để kiểm chứng `sizeof(std::string)`, `sizeof(Item)`, tệp mẫu SCOR v1 dài 21 byte, tìm kiếm ngẫu nhiên bằng `seekg`, varint `uint32_t` chuẩn tắc (bao gồm từ chối `80 00` và `80 80 80 80 10`), thẩm định ứng viên nghiêm ngặt và trộn hai run theo luồng.

```cpp
#include <climits>
#include <cstdint>
#include <cstring>
#include <iostream>
#include <unordered_set>
#include <vector>

static_assert(CHAR_BIT == 8, "Requires 8-bit bytes");

struct ScorRecord {
    std::uint32_t id;
    std::uint16_t score;
};

bool writeU16LE(std::ostream& out, std::uint16_t x) {
    unsigned char b[2]{
        static_cast<unsigned char>(x & 0xFFu),
        static_cast<unsigned char>((x >> 8) & 0xFFu),
    };
    out.write(reinterpret_cast<const char*>(b), 2);
    return static_cast<bool>(out);
}

bool readU16LE(std::istream& in, std::uint16_t& value) {
    unsigned char b[2];
    if (!in.read(reinterpret_cast<char*>(b), 2)) return false;
    value = static_cast<std::uint16_t>(std::uint16_t(b[0]) | (std::uint16_t(b[1]) << 8));
    return true;
}

bool writeU32LE(std::ostream& out, std::uint32_t x) {
    unsigned char b[4];
    for (int i = 0; i < 4; ++i)
        b[i] = static_cast<unsigned char>(x >> (8 * i));
    out.write(reinterpret_cast<const char*>(b), 4);
    return static_cast<bool>(out);
}

bool readU32LE(std::istream& in, std::uint32_t& value) {
    unsigned char b[4];
    if (!in.read(reinterpret_cast<char*>(b), 4)) return false;
    std::uint32_t x = 0;
    for (int i = 0; i < 4; ++i)
        x |= std::uint32_t(b[i]) << (8 * i);
    value = x;
    return true;
}

bool writeVarintU32(std::ostream& out, std::uint32_t x) {
    do {
        unsigned char byte = static_cast<unsigned char>(x & 0x7Fu);
        x >>= 7;
        if (x != 0) byte |= 0x80u;
        out.put(static_cast<char>(byte));
        if (!out) return false;
    } while (x != 0);
    return true;
}

bool readVarintU32(std::istream& in, std::uint32_t& value) {
    std::uint32_t result = 0;
    int shift = 0;
    for (int count = 0; count < 5; ++count) {
        char ch = 0;
        if (!in.get(ch)) return false;
        unsigned char byte = static_cast<unsigned char>(ch);
        unsigned char payload = byte & 0x7Fu;
        if (count == 4 && (byte & 0x80u) != 0) return false; // > 5 bytes
        if (count == 4 && payload > 0x0Fu) return false;     // uint32 overflow
        if (count > 0 && (byte & 0x80u) == 0 && payload == 0) return false; // non-canonical
        result |= std::uint32_t(payload) << shift;
        if ((byte & 0x80u) == 0) {
            value = result;
            return true;
        }
        shift += 7;
    }
    return false;
}

bool readScorV1(std::istream& in, std::vector<ScorRecord>& dataset) {
    char magic[4]{};
    if (!in.read(magic, 4) || std::memcmp(magic, "SCOR", 4) != 0) return false;
    char verChar = 0;
    if (!in.get(verChar) || static_cast<unsigned char>(verChar) != 1) return false;
    std::uint32_t count = 0;
    if (!readU32LE(in, count) || count > 1000000u) return false;

    std::vector<ScorRecord> temp;
    temp.reserve(count);
    std::unordered_set<std::uint32_t> seen;
    for (std::uint32_t i = 0; i < count; ++i) {
        ScorRecord rec{};
        if (!readU32LE(in, rec.id) || !readU16LE(in, rec.score)) return false;
        if (rec.id == 0 || rec.score > 100 || !seen.insert(rec.id).second) return false;
        temp.push_back(rec);
    }
    char extra = 0;
    if (in.get(extra) || !in.eof()) return false;
    dataset = std::move(temp);
    return true;
}
```

Đoạn mã Python chỉ dùng thư viện chuẩn có thể chạy trực tiếp dưới đây cài đặt mã hóa/giải mã LEB128/varint chuẩn tắc, đóng khung bản ghi nhị phân `SCOR` v1 bằng `struct`, nhảy tới độ dời ngẫu nhiên và trộn ngoài $k$ luồng với bộ nhớ giới hạn (cả vết 2 luồng ở Slide 40 lẫn ví dụ 3 luồng):

```python
import heapq
import io
import struct


def encode_varint_u32(x: int) -> bytes:
    if not (0 <= x <= 0xFFFFFFFF):
        raise ValueError("uint32 out of range")
    out = bytearray()
    while True:
        byte = x & 0x7F
        x >>= 7
        if x:
            byte |= 0x80
        out.append(byte)
        if not x:
            return bytes(out)


def decode_varint_u32(data: bytes) -> int:
    result = 0
    shift = 0
    for count in range(5):
        if count >= len(data):
            raise ValueError("truncated varint")
        byte = data[count]
        payload = byte & 0x7F
        if count == 4 and (byte & 0x80):
            raise ValueError("varint exceeds 5 bytes")
        if count == 4 and payload > 0x0F:
            raise ValueError("varint overflows uint32")
        if count > 0 and (byte & 0x80) == 0 and payload == 0:
            raise ValueError("non-canonical overlong varint")
        result |= payload << shift
        if (byte & 0x80) == 0:
            if count + 1 != len(data):
                raise ValueError("trailing bytes after varint")
            return result
        shift += 7
    raise ValueError("varint too long")


HEADER_FMT = "<4sBI"  # magic (4B), version (1B), count (4B) = 9 bytes
RECORD_FMT = "<IH"   # id (4B), score (2B) = 6 bytes
MAX_COUNT = 1_000_000


def encode_scor_v1(records: list[tuple[int, int]]) -> bytes:
    if len(records) > MAX_COUNT:
        raise ValueError("count exceeds limit")
    buf = bytearray(struct.pack(HEADER_FMT, b"SCOR", 1, len(records)))
    for rec_id, score in records:
        if rec_id == 0 or not (0 <= score <= 100):
            raise ValueError("invalid record field")
        buf.extend(struct.pack(RECORD_FMT, rec_id, score))
    return bytes(buf)


def decode_scor_v1(blob: bytes) -> list[tuple[int, int]]:
    header_size = struct.calcsize(HEADER_FMT)
    record_size = struct.calcsize(RECORD_FMT)
    if len(blob) < header_size:
        raise ValueError("truncated header")
    magic, version, count = struct.unpack_from(HEADER_FMT, blob, 0)
    if magic != b"SCOR":
        raise ValueError("bad magic")
    if version != 1:
        raise ValueError("unsupported version")
    if count > MAX_COUNT:
        raise ValueError("count exceeds limit")
    if count > (len(blob) - header_size) // record_size:
        raise ValueError("truncated records")
    if len(blob) != header_size + count * record_size:
        raise ValueError("trailing bytes")

    seen: set[int] = set()
    out: list[tuple[int, int]] = []
    for i in range(count):
        offset = header_size + i * record_size
        rec_id, score = struct.unpack_from(RECORD_FMT, blob, offset)
        if rec_id == 0 or score > 100:
            raise ValueError("invalid field")
        if rec_id in seen:
            raise ValueError("duplicate id")
        seen.add(rec_id)
        out.append((rec_id, score))
    return out


def k_way_external_merge(run_streams: list[io.BytesIO], out_stream: io.BytesIO) -> int:
    """Merge k sorted binary uint32-LE streams using O(k) heap memory."""
    heap: list[tuple[int, int]] = []
    for run_idx, stream in enumerate(run_streams):
        chunk = stream.read(4)
        if len(chunk) == 4:
            (val,) = struct.unpack("<I", chunk)
            heapq.heappush(heap, (val, run_idx))
        elif len(chunk) != 0:
            raise ValueError("truncated run entry")

    written = 0
    while heap:
        val, run_idx = heapq.heappop(heap)
        out_stream.write(struct.pack("<I", val))
        written += 1
        nxt = run_streams[run_idx].read(4)
        if len(nxt) == 4:
            (nxt_val,) = struct.unpack("<I", nxt)
            heapq.heappush(heap, (nxt_val, run_idx))
        elif len(nxt) != 0:
            raise ValueError("truncated run entry")
    return written


for v in (0, 127, 128, 300):
    enc = encode_varint_u32(v)
    print(f"varint {v}: {enc.hex(' ').upper()} -> {decode_varint_u32(enc)}")
for bad_hex in ("80 00", "80 80 80 80 10", "80"):
    try:
        decode_varint_u32(bytes.fromhex(bad_hex))
    except ValueError as err:
        print(f"rejected [{bad_hex}]: {err}")

golden = encode_scor_v1([(7, 100), (42, 87)])
print(f"SCOR bytes ({len(golden)}): {golden.hex(' ').upper()}")
print(f"SCOR decoded: {decode_scor_v1(golden)}")
rec1_offset = 9 + 6 * 1
print(f"seek record[1] at offset {rec1_offset}: {struct.unpack_from(RECORD_FMT, golden, rec1_offset)}")

for label, raw, budget in (
    ("2-way", [9, 1, 7, 3, 8, 2, 6, 4], 4),
    ("3-way", [9, 1, 7, 3, 8, 2, 6, 4, 5], 3),
):
    runs = [
        io.BytesIO(b"".join(struct.pack("<I", x) for x in sorted(raw[i : i + budget])))
        for i in range(0, len(raw), budget)
    ]
    merged_buf = io.BytesIO()
    n_out = k_way_external_merge(runs, merged_buf)
    merged_vals = [x for (x,) in struct.iter_unpack("<I", merged_buf.getvalue())]
    print(f"external merge {label} ({len(runs)} runs, {n_out} ints): {merged_vals}")

# varint 0: 00 -> 0
# varint 127: 7F -> 127
# varint 128: 80 01 -> 128
# varint 300: AC 02 -> 300
# rejected [80 00]: non-canonical overlong varint
# rejected [80 80 80 80 10]: varint overflows uint32
# rejected [80]: truncated varint
# SCOR bytes (21): 53 43 4F 52 01 02 00 00 00 07 00 00 00 64 00 2A 00 00 00 57 00
# SCOR decoded: [(7, 100), (42, 87)]
# seek record[1] at offset 15: (42, 87)
# external merge 2-way (2 runs, 8 ints): [1, 2, 3, 4, 6, 7, 8, 9]
# external merge 3-way (3 runs, 9 ints): [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"`std::ios::binary` làm cho `write(&obj, sizeof(obj))` trở nên khả chuyển."** Sai: `std::ios::binary` chỉ tắt các biến đổi của chế độ văn bản; nó không loại bỏ phần đệm `struct`, độ rộng `int` phụ thuộc nền tảng, khác biệt endianness hay địa chỉ con trỏ bên trong `std::string` và danh sách liên kết (S3, S6, S13–S15).
- **"`while (!in.eof())` đọc an toàn đến hết tệp."** Sai: cờ `eofbit` không được đảm bảo bật lên ngay sau khi đọc xong trường hợp lệ cuối cùng; luôn kiểm tra kết quả của chính lệnh đọc (`if (!in.read(...))`) và dùng `gcount()` cho các lần đọc thiếu (S9–S10).
- **"Kiểm thử khứ hồi (round-trip) chứng minh codec tuân thủ đúng định dạng."** Sai: hai lỗi đối xứng nhau (như cả hai hàm đều đọc và ghi theo big-endian) vẫn vượt qua `decode(encode(x)) == x`; cần có các vector byte chuẩn (golden bytes) để kiểm chứng biểu diễn thực tế (S20, S36).
- **"CRC32 ngăn chặn được hành vi sửa đổi trái phép."** Sai: một checksum không khóa chỉ phát hiện hỏng dữ liệu ngẫu nhiên, còn kẻ tấn công hoàn toàn có thể tính lại CRC32 hợp lệ sau khi sửa nội dung (S29).
- **"Trình đọc tệp nghiêm ngặt và nhật ký khôi phục sự cố phải xử lý giống nhau khi gặp cắt cụt."** Sai: trình đọc `SCOR` nghiêm ngặt từ chối toàn bộ tệp bị cắt cụt và giữ nguyên dữ liệu cũ, trong khi nhật ký đóng khung (`[length][payload][CRC32]`) có thể khôi phục tiền tố hoàn chỉnh đã xác minh trước một phần đuôi chưa ghi xong — nhưng vẫn phải dừng lại khi hỏng CRC ở bên trong (S28, S30).
- **"`count <= (fileSize - 9) / 6` tương đương với `9 + 6 * count <= fileSize`."** Sai trong số học số nguyên hữu hạn: phép nhân `6 * UINT32_MAX` bị tràn vòng `uint32_t` trước khi phép so sánh kịp bảo vệ chương trình (S25).

## Tóm tắt

- Tệp nhị phân gán ý nghĩa thông qua một **lược đồ tường minh**, tuyệt đối không thông qua `sizeof(std::string)`, phần đệm `struct` hay con trỏ thô (S3, S5, S13–S15).
- Luôn mở luồng với `std::ios::binary`, kiểm tra trạng thái mở/ghi/đọc/đóng, coi `0x00` là dữ liệu bình thường trong phạm vi byte đếm được, và phân loại lỗi `read` ngay lập tức thay vì lặp trên `!in.eof()` (S6–S12).
- **SCOR phiên bản 1** dùng tiêu đề 9 byte (`SCOR`, phiên bản `1`, `count` $\le 1{,}000{,}000$) và bản ghi 6 byte (`ID != 0`, `0 <= score <= 100`) theo thứ tự **little-endian** cơ số 256, đòi hỏi đóng khung chính xác không có byte dư (S16–S20, S23–S28, S38).
- **Varint chuẩn tắc** nén 7 bit mỗi byte kèm bit nối tiếp `0x80` và từ chối các chuỗi bị cắt cụt, viết kéo dài (`80 00`) hoặc tràn số (`80 80 80 80 10`) (S21–S22).
- Ranh giới kiểm chứng đòi hỏi kiểm tra cận trên an toàn trước tràn số trước khi cấp phát, thẩm định ứng viên trước khi xác nhận, từ chối nghiêm ngặt mọi lỗi magic/phiên bản/trường/đóng khung, và đánh phiên bản lược đồ khi tiến hóa định dạng (S24–S28, S34–S37).
- Checksum không khóa phát hiện hỏng dữ liệu nhưng không xác thực; nhật ký đóng khung khôi phục tiền tố hoàn chỉnh đã xác minh và dừng khi gặp hỏng ở giữa; kích thước bản ghi cố định cho phép nhảy $O(1)$ (`9 + 6i`) còn trường độ dài thay đổi cần quét độ dài hoặc dùng chỉ mục độ dời đã thẩm định (S29–S33).
- Thuật toán trộn ngoài $k$ luồng sắp xếp các tệp lớn hơn RAM bằng cách sắp xếp các run vừa RAM trước, rồi đọc/trộn theo luồng với đúng một phần tử hiện tại cho mỗi run đang mở (S39–S40).

## Câu hỏi ôn tập

1. Tại sao `std::string a = "A", b(1000, 'B');` lại cho `sizeof(a) == sizeof(b)`, và một định dạng khả chuyển nên lưu chuỗi có thể chứa `'\0'` như thế nào?
2. Sau khi gọi `in.read(buf, 4)` trên tệp 3 byte và trên tệp 4 byte, giá trị của `in.gcount()`, `bool(in)` và `in.eof()` lần lượt là gì?
3. Tại sao `readU32LE` phải ép kiểu `std::uint32_t(b[i])` trước khi tính `<< (8 * i)`?
4. Hãy mã hóa `128` và `300` thành varint không dấu chuẩn tắc, và giải thích vì sao phải từ chối `80 00` cũng như `80 80 80 80 10`.
5. Trong số học `uint32_t`, tại sao biểu thức `9 + 6 * count <= fileSize` lại mất an toàn khi `count = UINT32_MAX`, và trình đọc SCOR v1 nên kiểm tra kích thước tệp như thế nào?
6. Giả sử tiêu đề SCOR v1 khai báo `count = 2`. Hãy phân loại các kích thước tệp `8`, `15`, `20`, `21` và `22` byte.
7. Đối chiếu cách một trình đọc SCOR v1 nghiêm ngặt và một nhật ký khôi phục `[length][payload][CRC32]` phản ứng trước (a) phần đuôi bị cắt cụt và (b) một byte bị hỏng ở bản ghi/khung thứ 1 trên tổng số 3.
8. Việc truy cập ngẫu nhiên khác nhau như thế nào giữa bản ghi SCOR kích thước cố định và bản ghi chuỗi có độ dài biến đổi?
9. Với ngân sách RAM chứa 4 số nguyên và tệp 8 số nguyên `[9, 1, 7, 3, 8, 2, 6, 4]`, hãy chỉ ra hai run đã sắp và bốn giá trị đầu tiên được xuất ra trong quá trình trộn theo luồng.
10. Tại sao điểm số `100` có thể xuất sang SCOR v1 còn mã môn học `"CS160"` lại không thể dùng trực tiếp làm ID số của SCOR?

> [!question]- Đáp án ngắn
> 1. `sizeof(std::string)` đo đối tượng điều khiển có kích thước cố định (con trỏ/bộ đệm SSO, độ dài, sức chứa), không đo văn bản trên heap. Hãy lưu độ dài byte đã kiểm chứng (ví dụ `writeU32LE`) theo sau bởi `s.size()` byte thô qua `s.data()` (S3, S15, S33).
> 2. Trên tệp 3 byte: `gcount() == 3`, `bool(in) == false`, `in.eof() == true`. Trên tệp 4 byte: `gcount() == 4`, `bool(in) == true`, và `in.eof()` vẫn có thể là `false` cho đến lần đọc tiếp theo vượt qua EOF (S9–S10).
> 3. Nếu không ép kiểu, `unsigned char` được thăng cấp lên `int` có dấu; dịch vào hoặc vượt bit 31 khi `i == 3` và `b[3] >= 0x80` gây hành vi không xác định (UB) trong C++17 (S19).
> 4. `128` mã hóa là `80 01`; `300` mã hóa là `AC 02`. `80 00` là biểu diễn kéo dài không chuẩn tắc của `0`, còn `80 80 80 80 10` biểu diễn $2^{32}$, gây tràn `uint32_t` (S22).
> 5. `9 + 6 * UINT32_MAX` tràn vòng modulo $2^{32}$ thành `3`. Hãy kiểm tra `fileSize >= 9`, ràng buộc `count <= 1000000`, kiểm tra `count <= (fileSize - 9) / 6`, và kiểm tra `(fileSize - 9) % 6 == 0` với `count == (fileSize - 9) / 6` (S25).
> 6. `8` = tiêu đề cắt cụt; `15` = dữ liệu cắt cụt (chỉ có 1 bản ghi); `20` = bản ghi cuối cắt cụt; `21` = đóng khung chính xác; `22` = lỗi dữ liệu dư (S28).
> 7. Với đuôi bị cắt cụt, SCOR nghiêm ngặt từ chối toàn bộ tệp và giữ nguyên dữ liệu cũ, còn nhật ký khôi phục giữ lại tiền tố hoàn chỉnh đã xác minh CRC; với hỏng dữ liệu ở khung/bản ghi thứ 1 bên trong, **cả hai** đều dừng và từ chối/báo hỏng (S27–S28, S30).
> 8. Bản ghi SCOR 6 byte cố định hỗ trợ nhảy $O(1)$ thẳng tới `9 + 6 * i`; bản ghi độ dài biến đổi buộc phải quét tuần tự các độ dài hoặc tra bảng chỉ mục độ dời byte đã thẩm định (S31–S32).
> 9. Hai run đã sắp: `[1, 3, 7, 9]` và `[2, 4, 6, 8]`. Bốn giá trị xuất đầu tiên: `1, 2, 3, 4` (S40).
> 10. SCOR v1 định nghĩa `ID` là số nguyên không dấu 4 byte khác 0 (`uint32_t`); `"CS160"` là chuỗi chữ-số chứ không phải mã số nguyên (S16, S43).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic10_Updated.pdf` (*Binary files and portable formats*, slides 1–43), CS160 Nhập môn Khoa học Máy tính (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 10: Binary File; Review) và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — chương về Input, Output, and Files (chế độ nhị phân, `read`, `write`, truy cập ngẫu nhiên).
- Walter Savitch, *Absolute C++*, ấn bản thứ 6, Addison-Wesley — chương về File I/O (tệp nhị phân và kiểm tra trạng thái luồng).

Bài trước: [[vi/Courses/CS160/Topic-9-Stacks-and-Queues|Chủ đề 9]] · Môn học: [[vi/Courses/CS160/index|CS160]]
