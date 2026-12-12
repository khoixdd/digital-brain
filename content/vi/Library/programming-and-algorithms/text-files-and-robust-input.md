---
title: Chủ đề 8 — Tệp văn bản, Luồng dữ liệu, Kiểm tra hợp lệ và Lưu trữ (Text Files and Robust Input)
note_id: programming-and-algorithms-text-files-and-robust-input
lang: vi
type: article
order: 108
sources:
  - "Programming: topic 8, updated (local source) (slides 1–42)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files); Savitch, Absolute C++, 6th ed., Chapter 12 (Streams and File I/O)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: cdae422fc7ff
tags:
  - programming-and-algorithms
  - streams
  - text-files
  - validation
  - persistence
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 8, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi sâu hơn vào [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1]] và dựa trên bộ phân tích của [[vi/Library/programming-and-algorithms/strings-functions-and-contracts|Chủ đề 5]].
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp; các hành vi của luồng được nêu ra đều đã được kiểm chứng bằng cách chạy thử. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Đọc một tệp trông thì dễ cho tới khi gặp tệp thật: dòng cuối không có ký tự xuống dòng, một dòng bị trống, điểm ghi là `8x`, tệp không tồn tại, hay ổ đĩa đầy giữa lúc đang ghi. Chủ đề này nói về việc đọc **mỗi bản ghi đúng một lần**, phân biệt **cuối tệp** với **dữ liệu sai**, kiểm tra một định dạng có giới hạn, và ghi kết quả sao cho phát hiện được khi việc ghi thất bại.

Câu đố mở đầu (S3):

```cpp
std::istringstream in("A\nB");
std::string line;
while (std::getline(in,line))
  std::cout << line << ":" << in.eof() << " ";
std::cout << "fail=" << in.fail();
```

in ra `A:0 B:1 fail=1`. Lần đọc `B` **thành công** và **đồng thời** chạm tới cuối (không có ký tự xuống dòng cuối cùng), nên `eof()` đã đúng trong khi `line` vẫn chứa một bản ghi hợp lệ. Lần `getline` tiếp theo không tìm thấy gì và bật **failbit**, làm vòng lặp dừng. Vậy `eof() == true` **không** có nghĩa là dòng hiện tại phải bị bỏ đi: điều quan trọng là **lần đọc có thành công không**.

Mục tiêu học tập (S2): mở tệp văn bản và kiểm tra trạng thái luồng; đọc các dòng mà không làm mất hay nhân đôi bản ghi; kiểm tra một định dạng bản ghi được giới hạn có chủ ý; ghi kết quả và kiểm tra lỗi. Chương trình (S4): luồng và trạng thái tệp; đọc dòng và bài thực hành đầu tiên; phân tích và kiểm tra hợp lệ; ghi, thất bại và bài thực hành thứ hai; ôn tập.

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1]] (`ifstream`, `ofstream`, `eof`) và [[vi/Library/programming-and-algorithms/strings-functions-and-contracts|Chủ đề 5]] (`parseScore`).

## 1. Luồng và trạng thái tệp

### 1.1 Vì sao cần tệp, và cách mở tệp

Các biến biến mất khi tiến trình kết thúc; một tệp lưu các byte mà một chương trình khác có thể đọc sau này, và **định dạng là hợp đồng** giữa bên ghi và bên đọc (S5). Chương trình thứ hai phải biết thứ tự các trường, ký tự phân cách, kiểu xuống dòng và cách mã hóa.

**Đọc** (S6): một `ifstream` giữ một tay cầm tệp (file handle) khi đang mở; việc mở có thể thất bại (sai đường dẫn, không có quyền), nên **hãy kiểm tra trước khi phân tích**:

```cpp
std::ifstream in("scores.txt");
if(!in){
  std::cerr << "Cannot open file\n";
  return 1;
}
```

Nếu không có `scores.txt`, chương trình in thông báo và dừng với mã 1. **Ghi** (S7): `std::ofstream out("report.txt");` mở với **chế độ mặc định, xóa trắng (truncate)** tệp đã có: `report.txt` cũ bị làm rỗng.

### 1.2 Các trạng thái của luồng

Các bit trạng thái (S11):

| Bit | Ý nghĩa |
| --- | --- |
| `goodbit` | mọi thứ đều ổn |
| `eofbit` | một lần đọc đã chạm tới cuối dữ liệu |
| `failbit` | một lần đọc thất bại (không lấy được gì, hoặc sai định dạng) |
| `badbit` | một lỗi nghiêm trọng, như hỏng thiết bị |

**Phép chuyển sang bool** của luồng (`if (in)`, `while (getline(...))`) cho giá trị đúng khi cả failbit lẫn badbit đều chưa bật. Một lần đọc thất bại có thể nghĩa là **hết tệp bình thường** hoặc **dữ liệu sai định dạng**; chỉ riêng `while (in >> score)` sẽ dừng ở cả hai trường hợp mà không nói là trường hợp nào. Hãy kiểm tra `in.eof()` sau vòng lặp để phân biệt, và đừng bao giờ âm thầm coi một bản ghi sai định dạng là hết tệp bình thường (S11).

## 2. Đọc từng dòng

### 2.1 Vòng lặp đúng

`getline` đọc một dòng **không kèm** ký tự xuống dòng; một **dòng rỗng là một dòng hợp lệ**, khác với cuối tệp; hãy đặt lần đọc **vào điều kiện vòng lặp** (S8):

```cpp
std::string line;
while(std::getline(in, line)){
  // process this line once
}
```

Một tệp rỗng cho 0 lần lặp; một tệp chứa một dòng rỗng cho một lần lặp với `line == ""` (S8).

**Lỗi kinh điển** (S9, S37): `eof()` chỉ đúng **sau khi** một lần đọc chạm tới cuối, nên kiểm tra nó trước sẽ xử lý một lần đọc thất bại như một bản ghi:

```cpp
std::string line;
while(!in.eof()){
  std::getline(in,line);
  process(line);
}
```

> [!question]- Tự kiểm tra (S9, S37)
> **Phản ví dụ**: một tệp một dòng `A` kết thúc bằng ký tự xuống dòng. Vòng lặp xử lý `A`, rồi (eof vẫn sai) gọi `getline` lần nữa, lần này thất bại, và xử lý thêm **một bản ghi rỗng**. Chạy với `"A\n"` cho ra `[A][]`, tức hai bản ghi. **Sửa**: `while (std::getline(in, line)) process(line);`.

### 2.2 Từ và dòng, và việc dùng lẫn hai cách

`>>` bỏ qua khoảng trắng ở đầu và đọc một **từ (token)**; `getline` giữ lại khoảng trắng; hãy chọn theo ngữ pháp của bản ghi (S10). Một ID có thể chứa khoảng trắng thì cần `getline`:

```cpp
std::string id; int score;
while(in >> id >> score){
  // token-based records
}
```

Sau khi `>>` đọc một số, **ký tự xuống dòng vẫn còn** trong dữ liệu nhập, nên lần `getline` tiếp theo trả về phần còn lại rỗng của dòng đó (S12):

```cpp
int n; std::string line;
in >> n;
std::getline(in,line); // remainder of line
```

Với tệp bắt đầu bằng `3\nSUBJECT-A:87`, `n` là 3 và `line` là **rỗng**; một lần `getline` thứ hai mới đọc được `SUBJECT-A:87`. Hãy chủ động bỏ phần còn lại đó (S12).

### 2.3 Bài thực hành 1: tóm tắt tệp

Đọc mỗi dòng một số nguyên; đếm số nguyên hợp lệ và tính tổng của chúng; báo số thứ tự của dòng sai định dạng đầu tiên; quy định hành vi khi tệp rỗng (S13). Các tệp "đối kháng" (S14): tệp rỗng; một dòng trống; chỉ có khoảng trắng; một số nguyên hợp lệ theo sau là ký tự rác; một số nguyên khổng lồ vượt phạm vi `int`; một tệp không tồn tại hoặc không đọc được.

## 3. Phân tích và kiểm tra hợp lệ

### 3.1 Một ngữ pháp có giới hạn và một quy trình xử lý

Định dạng bản ghi (S15): `ID:score`, **đúng một dấu hai chấm**, **ID khác rỗng**, **điểm là số thập phân trong [0, 100]**, không có dấu nháy và không có dấu hai chấm bên trong ID. `SUBJECT-A:8x` là **không hợp lệ**.

```text
SUBJECT-A:87
SUBJECT-B:95
```

Quy trình (S16): **đọc một dòng → tách → kiểm tra → ghi nhận (commit)**. Kiểm tra trên các trường ứng viên **cục bộ**, để một dòng bị từ chối không làm hỏng các tổng đã được chấp nhận. Đếm số dòng sau mỗi lần `getline` thành công, **kể cả dòng bị từ chối**, và dùng con số đó trong thông báo lỗi (S17):

```cpp
std::string line; int lineNo=0;
while(std::getline(in,line)){
  ++lineNo;
  // parse or report lineNo
}
```

### 3.2 Kiểm tra trước khi chuyển đổi

Kiểm tra ranh giới các trường và các ký tự của điểm trước khi chuyển đổi: các hàm chuyển đổi có thể thất bại hoặc chỉ chấp nhận một **tiền tố** (S18). Ba biến thể sai định dạng của `SUBJECT-A:87`: `SUBJECT-A:8x`, `SUBJECT-A87` (không có dấu hai chấm), `SUBJECT-A:87:1` (hai dấu hai chấm); thêm `:87` và `SUBJECT-A:`.

Một `istringstream` có thể phân tích một token, kiểm tra cả việc chuyển đổi thành công lẫn việc **không còn gì** phía sau (S19):

```cpp
std::istringstream ss(token);
int score; char extra;
if(!(ss >> score) || (ss >> extra))
  return false;
```

> [!question]- Tự kiểm tra (S19–S21)
> - **`"87 "` có được chấp nhận không?** Có: `>> extra` bỏ qua khoảng trắng và không tìm thấy gì, nên khoảng trắng ở cuối lọt qua. `" 87 "` và `"+87"` cũng lọt qua; `"87x"` bị từ chối. Nếu ngữ pháp cấm những trường hợp này, hãy tự kiểm tra các ký tự.
> - **`"87junk"` với một lệnh `in >> score` đơn thuần**: phép trích **thành công** (`bool(in)` là 1) với điểm 87, và `junk` vẫn chưa được đọc: một lần đọc thành công **không** chứng minh token là hợp lệ.
> - **Quy tắc chấp nhận** cho một ngữ pháp chặt: `87` chấp nhận; `87junk` từ chối; `87␣␣` từ chối trừ khi khoảng trắng ở cuối được cho phép rõ ràng; `+87` từ chối vì ngữ pháp chỉ cho chữ số thập phân.

### 3.3 Giá trị trùng

Một ID lặp lại có thể nghĩa là một **lần sửa**, một **lỗi trùng lặp**, hoặc **hai bản ghi hợp lệ**; hãy chọn một quy tắc **trước khi** tổng hợp, và kiểm thử một bản ghi trùng đứng sau một bản ghi hợp lệ (S22). Với một bảng xếp hạng cuộc thi, một quy tắc hợp lý là "giữ điểm cao nhất" hoặc "báo bản ghi trùng là lỗi", được ghi rõ trong hợp đồng.

## 4. Ghi, thất bại và bài thực hành thứ hai

### 4.1 Bài thực hành 2: nạp bảng xếp hạng

Đọc các dòng `ID:score`; kiểm tra; tính số bản ghi được chấp nhận và điểm trung bình; phát hiện bản ghi trùng và báo mọi dòng bị từ chối; ghi ra một tệp tóm tắt (S23). Một **tệp rỗng** và một tệp mà **mọi dòng đều bị từ chối** đều có 0 bản ghi được chấp nhận: đừng chia cho 0, nhưng vẫn báo số dòng đã đọc và các lý do (S24).

> [!question]- Tự kiểm tra (S40): một "đáp án mẫu" tính tay
> ```text
> SUBJECT-A:80
> SUBJECT-B:bad
> SUBJECT-C:100
> ```
> Chấp nhận 2, từ chối 1 (dòng 2), trung bình (80 + 100) / 2 = **90**.

### 4.2 Thất bại có thể xảy ra ở đâu, và các chính sách ghi nhận

Thất bại có nhiều vị trí (S25): **mở tệp** có thể thất bại trước khi đọc gì; **đọc** có thể thất bại giữa chừng; **phân tích** có thể từ chối một dòng; **ghi hay đóng tệp** có thể thất bại sau khi dữ liệu hợp lệ đã được xử lý. Với mỗi vị trí, hãy quyết định dừng hay tiếp tục, và báo cáo điều gì.

**Chính sách ghi nhận** (S26): nếu dòng 1–100 hợp lệ và dòng 101 sai định dạng, một lần nhập **khoan dung (tolerant)** giữ các bản ghi hợp lệ và báo dòng bị từ chối; một lần nhập **nguyên tử (atomic)** giữ nguyên tập dữ liệu cũ. Phân tích mỗi dòng vào các biến cục bộ chỉ bảo vệ **dòng đó**; tính nguyên tử cho cả tệp cần một bước **dàn dựng (staging)**: xây tập dữ liệu mới ở một chỗ riêng, rồi mới ghi nhận.

### 4.3 Ghi một bản báo cáo

Dùng nhãn và ký tự phân cách ổn định, và **kiểm tra luồng sau khi ghi**: mở thành công không bảo đảm mọi lần ghi sau đó đều thành công (S27):

```cpp
out << "accepted=" << accepted << "\n";
out << "rejected=" << rejected << "\n";
if(!out) std::cerr << "Write failed\n";
```

- **Xóa trắng và ghi nối** (S28): chế độ mặc định thay thế tệp; `std::ios::app` ghi nối vào cuối, như với tệp nhật ký (log). Ghi nối **không** ngăn được các mục trùng: chạy chương trình hai lần với cùng dữ liệu sẽ ghi cùng các lỗi hai lần.
- **Đóng tệp** (S29): luồng tệp trả lại tay cầm khi bị hủy; một lệnh **`close()` tường minh** cho phép kiểm tra lỗi xảy ra lúc đóng, ví dụ khi dữ liệu trong bộ đệm cuối cùng được ghi xuống một ổ đĩa đã đầy.
- **Đẩy bộ đệm (flush)** (S30): `std::endl` ghi một ký tự xuống dòng **và đẩy bộ đệm**; `"\n"` không ép đẩy bộ đệm. Đẩy bộ đệm thường xuyên làm chậm việc ghi khối lượng lớn; hãy đẩy ngay khi ai đó cần thấy kết quả lập tức, như một thông báo tiến độ hay một dòng log trước khi chương trình có thể bị crash.

### 4.4 Mã hóa, ký tự xuống dòng, tệp lớn

- Tệp văn bản là các byte theo một **cách mã hóa** nào đó; trong UTF-8 một chữ cái tiếng Việt có thể chiếm nhiều byte, nên `size()` không phải là độ dài hiển thị (S31).
- Một dòng có thể kết thúc bằng **LF** hoặc **CRLF**. `getline` chỉ bỏ `'\n'`, nên một trường đọc từ tệp CRLF có thể còn sót `'\r'` ở cuối (S32): hãy nêu rõ giả định về ký tự xuống dòng, hoặc bỏ `'\r'` đi.
- Đọc **từng dòng một** giữ bộ nhớ chỉ ở mức độ dài một dòng; tính tổng không cần lưu bản ghi nào, còn sắp xếp hay phát hiện trùng thì cần (S33).
- **Trung vị của các điểm có giới hạn trong một lần duyệt** (S34): giữ 101 biến đếm (điểm 0–100) và số lượng n; trung vị dưới có thứ hạng k = (n + 1)/2; duyệt các số đếm cộng dồn cho tới khi đạt k. Bộ nhớ phụ thuộc vào **miền giá trị**, không phụ thuộc vào kích thước tệp.

> [!question]- Tự kiểm tra (S34)
> Với 10, 90, 10, 70: n = 4, k = 2. Số đếm cộng dồn đạt 2 ở điểm 10, nên trung vị dưới là **10**. Bất biến: sau khi duyệt các điểm 0 … v, tổng cộng dồn là số bản ghi có điểm ≤ v.

### 4.5 Ghi thất bại giữa chừng (nâng cao)

Nếu việc ghi báo cáo thất bại giữa chừng, một **tệp dở dang** có thể còn lại (S35). Một cách thiết kế: ghi trọn bản báo cáo vào một **tệp tạm**, kiểm tra việc ghi, đẩy bộ đệm và một lệnh `close` tường minh, rồi mới **thay thế** bản báo cáo cũ; một lần thay thế thất bại phải để bản báo cáo cũ còn nguyên (S36). Việc thay thế có nguyên tử hay không tùy vào nền tảng và hệ thống tệp, và để sống sót qua một lần crash cần những bảo đảm mạnh hơn `flush()` (S36).

## 5. Ôn tập

Bảng kiểm thử cho code xử lý tệp (S38): tệp không tồn tại; tệp rỗng; một dòng hợp lệ; dòng trống và dòng sai định dạng; một ID trùng; khoảng trắng ở cuối; một điểm quá lớn; dòng cuối không có ký tự xuống dòng; ghi thất bại. Dự án nhỏ (S39): một bảng xếp hạng lưu trữ lâu dài, nạp các bản ghi theo định dạng giới hạn, từ chối các dòng sai kèm số dòng, tính điểm trung bình và điểm cao nhất, và ghi ra một bản báo cáo mà con người kiểm tra lại được. Đánh giá chéo (S41): đưa ra tệp dữ liệu, bản báo cáo mong đợi và thực tế, dòng đầu tiên mà hai bên khác nhau và quy tắc bị vi phạm.

> [!question]- Phiếu kết thúc buổi học (S42)
> 1. **Vì sao dùng `while (getline(...))`**: thân vòng lặp chỉ chạy khi thật sự đã đọc được một dòng, nên không bản ghi nào bị mất hay bị nhân đôi.
> 2. **Cuối tệp và dữ liệu sai**: cuối tệp là kết thúc bình thường (eofbit bật); dữ liệu sai làm một lần trích thất bại trước khi tới cuối (failbit bật mà không có eofbit), và phải được báo ra.
> 3. **Ghi nối thay đổi điều gì**: việc ghi đi vào cuối tệp thay vì thay thế tệp.
> 4. **Một kiểm thử chặt cho `ID:score`**: `SUBJECT-A:8x` phải bị từ chối (cả `SUBJECT-A:87:1`, `:87`).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Vòng lặp đọc đúng** `while (getline(in, line))` và vì sao `while (!in.eof())` xử lý thừa một bản ghi; đưa ra phản ví dụ một dòng (S8–S9, S37).
> - **Các trạng thái luồng**: goodbit, eofbit, failbit, badbit; cuối tệp và dữ liệu sai (S3, S11).
> - **Lần vết câu đố mở đầu**: `A:0 B:1 fail=1` (S3).
> - **Dùng lẫn `>>` và `getline`**: ký tự xuống dòng còn sót cho ra một dòng rỗng (S12).
> - **`>>` chấp nhận một tiền tố**: `87junk` đọc được 87; hãy kiểm tra phần còn thừa phía sau (S19–S21).
> - **Một ngữ pháp có giới hạn** và quy trình kiểm tra-rồi-ghi-nhận có số dòng (S15–S18).
> - **Ghi**: xóa trắng và `ios::app`; kiểm tra luồng sau khi ghi; `close` tường minh; `endl` và `"\n"` (S27–S30).
> - **Chính sách ghi nhận**: nhập khoan dung và nhập nguyên tử (S26).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"`eof()` đúng nghĩa là dòng vừa đọc không hợp lệ."** Lần đọc dòng cuối có thể thành công và bật eof (S3).
- **"`while (!in.eof())` đọc mỗi dòng đúng một lần."** Nó xử lý thừa một lần đọc thất bại (S9).
- **"Một lần `>>` thất bại nghĩa là tệp đã hết."** Có thể là dữ liệu sai định dạng (S11).
- **"Nếu `>>` thành công thì token là một số hợp lệ."** Nó có thể chỉ đọc một tiền tố (S20–S21).
- **"Mở tệp để ghi thì giữ nội dung cũ."** Chế độ mặc định xóa trắng tệp (S7, S28).
- **"`endl` chỉ là một ký tự xuống dòng."** Nó còn đẩy bộ đệm (S30).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Định dạng = hợp đồng | các trường, ký tự phân cách, ký tự xuống dòng, cách mã hóa | S5, S31–S32 |
| Mở và kiểm tra | `if (!in) { … }`; ghi thì mặc định xóa trắng | S6–S7 |
| Vòng lặp đọc | `while (getline(in, line))`, không bao giờ `while (!eof())` | S8–S9, S37 |
| Trạng thái luồng | good, eof, fail, bad; cuối tệp và dữ liệu sai | S3, S11 |
| Từ và dòng | `>>` và `getline`; ký tự xuống dòng còn sót | S10, S12 |
| Ngữ pháp | `ID:score`, một dấu hai chấm, ID khác rỗng, 0–100 | S15 |
| Quy trình | đọc → tách → kiểm tra → ghi nhận; đếm số dòng | S16–S18 |
| Đọc trọn token | `ss >> score` rồi `!(ss >> extra)` | S19–S21 |
| Chính sách | bản ghi trùng; nhập khoan dung và nguyên tử | S22, S26 |
| Ghi | kiểm tra sau khi ghi và đóng; `ios::app`; `"\n"` và `endl` | S27–S30 |
| Xử lý dạng dòng chảy | từng dòng một; trung vị trên miền giá trị có giới hạn | S33–S34 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **stream state** (trạng thái luồng) | các cờ cho biết những thao tác vừa rồi có thành công không |
| **eofbit / failbit / badbit** | đã tới cuối / trích dữ liệu thất bại / lỗi nghiêm trọng |
| **record** (bản ghi) | một dòng (hay một đơn vị) dữ liệu trong tệp |
| **grammar** (ngữ pháp) | các quy tắc chính xác mà một bản ghi hợp lệ phải tuân theo |
| **commit** (ghi nhận) | chấp nhận dữ liệu đã kiểm tra làm kết quả thật |
| **tolerant / atomic import** (nhập khoan dung / nguyên tử) | giữ các bản ghi hợp lệ / được tất cả hoặc không gì cả |
| **truncate / append** (xóa trắng / ghi nối) | làm rỗng tệp trước / thêm vào cuối tệp |
| **flush** (đẩy bộ đệm) | ép dữ liệu đang chờ trong bộ đệm được ghi ra ngay |
| **CRLF** | ký tự xuống dòng kiểu Windows `\r\n` |
| **streaming** (xử lý dạng dòng chảy) | xử lý dữ liệu nhập từng phần mà không lưu toàn bộ |

## Câu hỏi ôn tập

1. Chương trình mở đầu in ra gì, và nó cho thấy điều gì về `eof()`?
2. Vì sao `while (!in.eof()) { getline(in, line); process(line); }` sai? Cho một phản ví dụ.
3. Một tệp bắt đầu bằng `3\nSUBJECT-A:87`. Sau `in >> n; getline(in, line);`, `n` và `line` là gì?
4. `in >> score` làm gì với dữ liệu `87junk`? Từ chối một token như vậy bằng cách nào?
5. Phát biểu ngữ pháp `ID:score` có giới hạn. `SUBJECT-A:8x` có hợp lệ không?
6. Nhập khoan dung và nhập nguyên tử khác nhau thế nào?
7. Chuyện gì xảy ra với một tệp đã có khi mở bằng `std::ofstream out("report.txt");`? Còn với `std::ios::app`?
8. `std::endl` và `"\n"` khác nhau thế nào?

> [!question]- Đáp án ngắn
> 1. `A:0 B:1 fail=1`; eof có thể được bật bởi một lần đọc thành công dòng cuối (S3).
> 2. eof chỉ đúng sau một lần đọc thất bại, nên một bản ghi thừa (rỗng) bị xử lý; ví dụ một tệp chứa `A` và một ký tự xuống dòng (S9).
> 3. `n = 3`, `line` rỗng (phần còn lại của dòng đầu) (S12).
> 4. Nó đọc được 87 và để lại `junk`; hãy kiểm tra không còn gì sau con số (S19–S20).
> 5. Đúng một dấu hai chấm, ID khác rỗng, điểm thập phân 0–100, không có dấu nháy; `SUBJECT-A:8x` không hợp lệ (S15).
> 6. Khoan dung giữ các bản ghi hợp lệ và báo các dòng bị từ chối; nguyên tử giữ nguyên dữ liệu cũ nếu có bất kỳ lỗi nào (S26).
> 7. Tệp bị xóa trắng; với `ios::app`, dữ liệu mới được thêm vào cuối (S7, S28).
> 8. `endl` còn đẩy bộ đệm của luồng; `"\n"` không ép đẩy bộ đệm (S30).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 8, updated (local source)` (*Topic 8 · Streams, records, validation, and persistence*, slide 1–42), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, 6th ed., §6.8 và chương 17.
- Walter Savitch, *Absolute C++*, 6th ed., chương 12.

Bài trước: [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Chủ đề 7]] · Bài sau: [[vi/Library/programming-and-algorithms/stack-and-queue|Bài 9]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
