---
title: "Chủ đề 8 — Tệp văn bản, Luồng dữ liệu, Kiểm tra hợp lệ và Lưu trữ (Text Files and Robust Input)"
note_id: cs160-topic-8
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T8"
order: 108
sources:
  - "CS160_Topic8_Updated.pdf (slides 1–42)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files); Savitch, Absolute C++, 6th ed., Chapter 12 (Streams and File I/O)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "fce16ae8943a"
tags: [cs160, streams, text-files, validation, persistence, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic8_Updated.pdf` (42 slide). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối và mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, truy vết từng bước, phân tích trường hợp biên, code C++ và mô phỏng Python được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Bài trước.** [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Chủ đề 7]] (danh sách liên kết và bất biến; chủ đề này cũng kế thừa phần mảng, chuỗi và bộ phân tích cú pháp ở Chủ đề 4/5).

## Tổng quan

Trong kế hoạch giảng dạy của đề cương môn CS160 (§5), Chủ đề 2 trình bày *"Inputs and outputs: formatting and text files"*. Trong chuỗi slide C++ hiện đại cập nhật, **Chủ đề 8** (`CS160_Topic8_Updated.pdf`, suy luận từ tiêu đề) mở rộng nội dung đó thành một chuyên đề chặt chẽ về **tệp văn bản (text files), trạng thái luồng (stream states), kiểm tra hợp lệ bản ghi (record validation) và lưu trữ bền vững (persistence)** **(S1)**. Thay vì coi nhập/xuất tệp chỉ là cú pháp mở đóng đơn thuần, bài giảng chia thành hai mức: mục tiêu **cốt lõi (core)** là đọc và ghi một tập dữ liệu văn bản nhỏ, và mục tiêu **mở rộng (explore)** là lập luận về lỗi từng phần (partial failure) và hợp đồng định dạng (format contracts) **(S1)**.

Bài giảng đi qua năm phần **(S4)**:

1. **Luồng dữ liệu và trạng thái tệp** — vì sao tệp văn bản tồn tại sau vòng đời tiến trình, mở `ifstream`/`ofstream`, và cơ chế của `eofbit`, `failbit` cùng chuyển đổi kiểu boolean của luồng **(S3, S5–S7)**.
2. **Đọc dòng và Lab 1** — so sánh `std::getline` với `operator>>`, lỗi kinh điển của vòng lặp `!eof()`, rủi ro khi trộn lẫn hai kiểu đọc, và các tệp kiểm thử đối nghịch với số nguyên **(S8–S14)**.
3. **Phân tích cú pháp và kiểm tra hợp lệ** — hợp đồng bản ghi thu hẹp `ID:score`, tách khâu tách/kiểm tra khỏi khâu ghi nhận (commit), bẫy tiền tố của `istringstream`, chính sách trùng lặp (duplicate policy) và Lab 2 **(S15–S24)**.
4. **Ghi kết quả, lỗi và lưu trữ bền vững** — các vị trí có thể xảy ra lỗi, chính sách commit dung thứ (tolerant) so với nguyên tử (atomic), ghi đè (truncate) so với nối thêm (append), đóng tệp theo tầm vực (scope) so với gọi `close()` tường minh, đẩy bộ đệm (flushing), bảng mã UTF-8 so với độ dài byte, ký tự kết thúc dòng LF/CRLF, trung vị trực tuyến miền hữu hạn (bounded-domain streaming median), và ghi qua tệp tạm để thay thế **(S25–S36)**.
5. **Ôn tập và tổng hợp** — Bug Court, ma trận kiểm thử (test matrix), đồ án nhỏ bảng xếp hạng bền vững, bộ dữ liệu chuẩn tính tay (hand-computed oracle), báo cáo lỗi tái lập được và câu hỏi kiểm tra cuối buổi **(S37–S42)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể **(S2)**:

- mở tệp văn bản bằng `std::ifstream` và `std::ofstream` và kiểm tra trạng thái luồng trước và sau mọi thao tác I/O;
- đọc từng dòng bằng `std::getline` mà không làm mất bản ghi cuối hay lặp thừa bản ghi do lỗi `!eof()`;
- kiểm tra hợp lệ một định dạng bản ghi thu hẹp (`ID:score`) bằng cách rà soát ranh giới trường, quy tắc ký tự, ký tự dư ở cuối và miền giá trị số trước khi ghi nhận trạng thái;
- ghi báo cáo bền vững một cách chuẩn xác, lựa chọn giữa ghi đè và `ios::app`, xử lý ranh giới của `close`/`flush`/thay thế tệp, đồng thời nắm được vấn đề bảng mã, kết thúc dòng và giới hạn bộ nhớ khi xử lý luồng dữ liệu lớn.

## 1. Trạng thái luồng, ngữ nghĩa EOF và mở tệp văn bản

### 1.1 Tình huống dẫn nhập: một lần đọc dòng thành công vẫn có thể chạm EOF

Bài giảng mở đầu bằng một bài toán chẩn đoán: giả sử dòng cuối cùng của nguồn nhập **không có ký tự xuống dòng** **(S3)**. Hãy dự đoán kết quả in ra sau mỗi lần `std::getline` thành công, và xác định xem `eof() == true` có đồng nghĩa với việc phải bỏ qua dòng hiện tại hay không **(S3)**:

```cpp
std::istringstream in("A\nB");
std::string line;
while (std::getline(in,line))
    std::cout << line << ":" << in.eof() << " ";
std::cout << "fail=" << in.fail();
```

> [!example] Bổ sung (Supplementary) — truy vết và kết quả chạy thực tế cho Slide 3
> Khi biên dịch và chạy đoạn code trên bằng C++17, kết quả là:
>
> ```text
> A:0 B:1 fail=1
> ```
>
> Diễn biến trạng thái từng bước:
>
> 1. **Lần gọi `std::getline(in, line)` thứ nhất:** đọc `'A'`, tiêu thụ và loại bỏ `'\n'`, rồi dừng lại. Vì dừng ở dấu phân cách `'\n'` mà chưa chạm cuối luồng, `eofbit = 0`, `failbit = 0`, và `bool(in)` là `true`. Chương trình in `A:0 `.
> 2. **Lần gọi `std::getline(in, line)` thứ hai:** đọc `'B'`, sau đó thử đọc ký tự tiếp theo để tìm `'\n'` và chạm cuối chuỗi `"A\nB"`. Điều đó bật **`eofbit = 1`**, **nhưng** vì đã trích xuất được `'B'`, phép đọc vẫn **thành công** (`failbit = 0`, `bool(in)` vẫn là `true`). Do đó `in.eof()` bằng `1`, **và tuyệt đối không được bỏ qua `"B"`**! Chương trình in `B:1 `.
> 3. **Lần gọi `std::getline(in, line)` thứ ba:** gặp ngay EOF trước khi đọc được ký tự nào, nên `getline` bật **`failbit = 1`** (cùng với `eofbit = 1`). Lúc này `bool(in)` thành `false`, kết thúc vòng `while`, và `in.fail()` bằng `1`, in ra `fail=1`.

### 1.2 Vì sao cần tệp văn bản?

Các biến trong bộ nhớ chính biến mất ngay khi tiến trình kết thúc **(S5)**. Một **tệp (file)** lưu trữ một dãy byte trên bộ nhớ bền vững để một chương trình khác — hoặc một lần chạy sau của chính chương trình đó — có thể đọc lại **(S5)**. Để việc trao đổi dữ liệu hoạt động đúng, **định dạng tệp là một hợp đồng giữa bên ghi và bên đọc**: hai phía phải thống nhất về dấu phân cách, thứ tự trường, kiểu dữ liệu, bảng mã và quy ước kết thúc dòng **(S5)**.

### 1.3 Mở tệp nhập và tệp xuất

- **Mở tệp nhập (`std::ifstream`)** **(S6):** Một đối tượng `ifstream` sở hữu tay nắm tệp (file handle) trong suốt thời gian tệp mở. Việc mở tệp có thể thất bại do đường dẫn không tồn tại hoặc thiếu quyền đọc, vì vậy code phải kiểm tra trạng thái luồng trước khi phân tích dữ liệu **(S6)**:

```cpp
std::ifstream in("scores.txt");
if(!in){
    std::cerr << "Cannot open file\n";
    return 1;
}
```

- **Mở tệp xuất (`std::ofstream`)** **(S7):** Một đối tượng `ofstream` mở đích ghi dữ liệu ra. Ở chế độ mặc định, mở một tệp đã tồn tại bằng `std::ofstream` có thể **cắt cụt (truncate)** toàn bộ nội dung cũ, nên cần chọn đường dẫn và chế độ mở một cách có chủ đích **(S7)**:

```cpp
std::ofstream out("report.txt");
if(!out) return 1;
```

> [!note] Bổ sung (Supplementary) — điều gì xảy ra nếu thiếu `scores.txt` hoặc `report.txt` đã tồn tại?
> - Nếu `scores.txt` không tồn tại (hoặc không có quyền đọc), hàm dựng để `in` ở trạng thái lỗi (`failbit` được bật), nên `!in` là `true`; chương trình in `"Cannot open file\n"` ra `std::cerr` và thoát với mã `1` mà không đụng tới bất kỳ bản ghi nào. Lưu ý rằng `ifstream` **không** tự tạo tệp mới khi tệp thiếu.
> - Nếu `report.txt` đã tồn tại và cho phép ghi, `std::ofstream out("report.txt")` mở tệp với chế độ ngầm định `std::ios::out | std::ios::trunc`, xóa sạch nội dung cũ về 0 byte ngay trước khi câu lệnh `out << ...` đầu tiên chạy. Nếu thư mục đích không tồn tại hoặc bị từ chối quyền ghi, `!out` sẽ là `true`.

## 2. Đọc dòng, trích xuất định dạng và trạng thái luồng

### 2.1 Đọc trọn vẹn từng dòng bằng `std::getline`

`std::getline(in, line)` đọc các ký tự cho đến dấu xuống dòng, **loại bỏ** dấu xuống dòng khỏi luồng mà không đưa vào `line`, rồi trả về tham chiếu luồng **(S8)**. Vì một **dòng trống** (`"\n"`) cho ra chuỗi rỗng `""` như một dòng hợp lệ được trích xuất, nó hoàn toàn khác với EOF **(S8)**. Đặt trực tiếp `std::getline(in, line)` làm điều kiện của `while` sẽ gắn chặt thân vòng lặp với việc đọc thành công **(S8)**:

```cpp
std::string line;
while(std::getline(in, line)){
    // process this line once
}
```

> [!example] Bổ sung (Supplementary) — tệp rỗng so với tệp có một dòng trống
> - **Tệp rỗng (`""`, 0 byte):** Lần gọi `std::getline(in, line)` đầu tiên gặp EOF trước khi đọc được ký tự nào, bật `eofbit` và `failbit`, trả về giá trị `false`, nên thân vòng lặp chạy **0 lần**.
> - **Tệp có một dòng trống (`"\n"`, 1 byte):** Lần `std::getline` đầu tiên tiêu thụ `'\n'`, gán `line = ""`, giữ `failbit = 0`, và đi vào thân vòng lặp **1 lần**. Lần `std::getline` thứ hai gặp EOF ngay lập tức, bật `failbit = 1` và thoát vòng lặp.

### 2.2 Lỗi kinh điển của vòng lặp `!eof()`

`eof()` chỉ trở thành `true` **sau khi** một lần thử đọc thực sự chạm cuối luồng — nó không dự đoán được lần đọc *tiếp theo* có thành công hay không **(S9)**. Kiểm tra `!in.eof()` ở đầu vòng lặp có thể khiến chương trình đi vào thân vòng lặp thêm một lần nữa sau dòng thật cuối cùng, thực thi một lệnh `getline` thất bại và xử lý chuỗi `line` cũ hoặc rỗng như một bản ghi dư thừa **(S9)**:

```cpp
while(!in.eof()){
    std::getline(in,line);
    // buggy: may process an empty line
}
```

Lấy phép trích xuất thành công làm điều kiện vòng lặp (`while(std::getline(in, line))`) sẽ triệt tiêu lỗi này **(S9)**.

> [!example] Bổ sung (Supplementary) — phản ví dụ một dòng đã kiểm chứng (`"A\n"`)
> Giả sử tệp chứa `"A\n"`:
>
> 1. Trước vòng lặp 1: `in.eof()` là `false`, nên `!in.eof()` là `true`. `getline` đọc `"A"` và tiêu thụ `'\n'`. Vì dừng ở `'\n'` mà chưa đọc vượt quá cuối tệp, `in.eof()` **vẫn là `false`**. Bản ghi `"A"` được xử lý.
> 2. Trước vòng lặp 2: `in.eof()` vẫn là `false`! Vòng lặp đi tiếp vào trong, `getline` thử đọc qua EOF, bật `eofbit = 1` và `failbit = 1`, để lại `line` là `""`, và vòng lặp **xử lý nhầm thêm một bản ghi rỗng**.

### 2.3 Trích xuất định dạng (`operator>>`) so với `getline`

`operator>>` bỏ qua khoảng trắng đầu (leading whitespace) và đọc một token, trong khi `std::getline` giữ nguyên các khoảng trắng bên trong một dòng **(S10)**. Bạn cần chọn cách đọc dựa trên văn phạm của bản ghi **(S10)**:

```cpp
std::string id; int score;
while(in >> id >> score){
    // token-based records
}
```

Chẳng hạn, nếu mã định danh (ID) có thể chứa khoảng trắng ở giữa (như `"CS 160"`), `in >> id` sẽ dừng ở khoảng trắng và thất bại khi cố đọc `"160"` hoặc phần còn lại làm trường tiếp theo; `getline` (kết hợp với một dấu phân cách không phải khoảng trắng như `':'`) xử lý khoảng trắng trong trường rất gọn **(S10)**.

### 2.4 Các trạng thái luồng nhập: `goodbit`, `eofbit`, `failbit` và `badbit`

Bốn cờ trạng thái mô tả tình trạng của luồng **(S11)**:

- `goodbit`: không có lỗi, sẵn sàng cho I/O;
- `eofbit`: đã chạm cuối tệp trong quá trình trích xuất;
- `failbit`: lỗi định dạng hoặc trích xuất logic (ví dụ gặp ký tự không phải chữ số khi đọc `int`, hoặc không trích xuất được ký tự nào trước EOF);
- `badbit`: lỗi I/O tầng thấp không thể khôi phục (ví dụ lỗi phần cứng/đọc đĩa).

Một lần đọc thất bại (`!in`) có thể là **EOF bình thường** hoặc **dữ liệu sai định dạng** **(S11)**. Do đó, vòng lặp như `while(in >> score)` tự nó che giấu *lý do* dừng: âm thầm coi một bản ghi sai định dạng giữa tệp là EOF bình thường sẽ làm mất dữ liệu mà không hề có cảnh báo **(S11)**.

> [!note] Bổ sung (Supplementary) — bảng cờ trạng thái và hàm kiểm tra của luồng
> | Truy vấn | Ý nghĩa | Biểu thức theo cờ |
> | --- | --- | --- |
> | `s.good()` | Luồng không bật cờ lỗi nào | `rdstate() == goodbit` |
> | `s.eof()` | Đã chạm cuối tệp | `(rdstate() & eofbit) != 0` |
> | `s.fail()` | Trích xuất thất bại hoặc lỗi I/O tầng thấp | `(rdstate() & (failbit \| badbit)) != 0` |
> | `s.bad()` | Lỗi toàn vẹn luồng tầng thấp | `(rdstate() & badbit) != 0` |
> | `bool(s)` | Thao tác gần nhất thành công (không `fail`) | `!s.fail()` |
>
> Sau khi `while(in >> score)` thoát ra, kiểm tra `if(in.eof() && !in.bad())` so với `else if(in.fail())` giúp phân biệt EOF sạch với dữ liệu hỏng. Cũng lưu ý `bool(s)` kiểm tra `!s.fail()`, **không phải** `s.good()`: ở Slide 3, sau khi đọc `"B"` tại EOF, `eofbit` bật (`good()` là `false`), nhưng `fail()` vẫn là `false` nên `bool(in)` là `true`!

### 2.5 Cẩn trọng khi trộn lẫn hai kiểu trích xuất

Sau khi `operator>>` đọc một số, nó dừng ngay tại ký tự khoảng trắng đứng sau các chữ số — để lại ký tự xuống dòng `'\n'` chưa được đọc trong bộ đệm **(S12)**. Lệnh `std::getline` ngay sau đó sẽ tiêu thụ `'\n'` còn sót lại đó và trả về phần còn lại rỗng của dòng thứ nhất **(S12)**:

```cpp
int n; std::string line;
in >> n;
std::getline(in,line); // remainder of line
```

Nếu tệp bắt đầu bằng `"3\nCS160:87"`, thì `in >> n` gán `n = 3` và để lại `"\nCS160:87"` trong luồng; lệnh `std::getline(in, line)` tiếp theo nuốt `'\n'` và cho `line = ""` (độ dài `0`) thay vì `"CS160:87"` **(S12)**. Hãy quyết định rõ ràng nên bỏ qua phần dư đó (ví dụ gọi `std::getline` bỏ qua hoặc `in.ignore(...)`) hay phân tích toàn bộ đầu vào theo từng dòng **(S12)**.

### 2.6 Lab 1: tóm tắt tệp và các tệp kiểm thử đối nghịch

**Lab 1** yêu cầu đọc mỗi dòng một số nguyên từ tệp văn bản: phần **cốt lõi** đếm số nguyên hợp lệ và tính tổng của chúng, còn phần **mở rộng** báo cáo số dòng của dòng sai định dạng đầu tiên và quy định rõ hành vi với tệp rỗng **(S13)**.

Để kiểm chứng bộ đọc tệp thực sự vững, hãy chuẩn bị các **tệp đối nghịch (adversarial files)** **(S14)**:

- tệp rỗng (0 byte), dòng trống (`"\n"`), và dòng chỉ chứa khoảng trắng (`"   \n"`);
- một số nguyên hợp lệ theo sau bởi ký tự rác (ví dụ `"42abc"`);
- một số nguyên quá lớn vượt quá miền biểu diễn của `int` (tràn số);
- tệp không tồn tại và tệp không có quyền đọc.

## 3. Phân tích bản ghi, kiểm tra hợp lệ và chính sách xử lý

### 3.1 Bản ghi điểm thu hẹp `ID:score`

Để việc kiểm tra hợp lệ rõ ràng và kiểm thử được triệt để, bài giảng định nghĩa một văn phạm bản ghi đơn giản có chủ đích **(S15)**:

- Định dạng: `ID:score`
- Có **đúng một dấu hai chấm** `:` phân tách hai trường
- `ID` **khác rỗng** (không dùng dấu ngoặc trích dẫn, không có dấu hai chấm lồng trong `ID`)
- `score` là số nguyên thập phân trong đoạn đóng $[0, 100]$

Ví dụ hợp lệ: `CS160:87`, `CS163:95` **(S15)**. Ví dụ không hợp lệ: `CS160:8x` (chứa ký tự `'x'` không phải chữ số) **(S15)**.

### 3.2 Đường ống phân tích và đánh số dòng

Mỗi dòng đi qua một đường ống bốn bước nghiêm ngặt **(S16)**:

```mermaid
flowchart LR
    A["1. Read line (getline)"] --> B["2. Split on ':'"]
    B --> C["3. Validate ID and score in [0,100]"]
    C -- "valid" --> D["4. Commit to accepted totals"]
    C -- "invalid" --> E["Reject & log lineNo (totals unchanged)"]
```

- **Lưu tạm cục bộ:** Phân tích và kiểm tra vào **các biến ứng viên cục bộ (local candidate fields)** trước; chỉ cập nhật vào bộ đếm/tập hợp chung khi mọi điều kiện đều đạt, nhờ đó một dòng bị loại không bao giờ làm hỏng tổng kết đã chấp nhận **(S16)**.
- **Đếm số dòng:** Tăng `lineNo` ngay sau mỗi lần `std::getline` thành công, và giữ nguyên bộ đếm ngay cả khi bản ghi bị loại để thông báo lỗi chỉ ra đúng dòng vật lý **(S17)**:

```cpp
std::string line; int lineNo=0;
while(std::getline(in,line)){
    ++lineNo;
    // parse or report lineNo
}
```

### 3.3 Kiểm tra hợp lệ trước khi chuyển đổi và bẫy của `istringstream`

Hãy kiểm tra ranh giới trường và các ký tự của điểm số **trước** hoặc **cùng với** bước chuyển đổi số, vì các hàm chuyển đổi có thể thất bại hoặc chỉ chấp nhận một tiền tố, đồng thời kết quả trả về của bộ phân tích phải phân biệt rạch ròi giữa chấp nhận và từ chối **(S18)**.

- **Dùng `std::istringstream` cẩn thận** **(S19):** Một `istringstream` phân tích độc lập từng dòng/token, và kiểm tra thêm một ký tự phụ giúp phát hiện dữ liệu dư — nhưng chính sách khoảng trắng vẫn phải được quy định tường minh **(S19)**:

```cpp
std::istringstream ss(token);
int score; char extra;
if(!(ss >> score) || (ss >> extra))
    return false;
```

> [!note] Bổ sung (Supplementary) — vì sao `"87 "` vượt qua phép kiểm tra ở Slide 19
> Do `operator>>` mặc định bỏ qua khoảng trắng dẫn đầu, sau khi `ss >> score` đọc `87` từ `"87 "`, phần còn lại trong luồng là `" "`. Khi đó `ss >> extra` bỏ qua dấu cách này, chạm EOF và trả về `false`! Vì vậy `!(ss >> score) || (ss >> extra)` là `false` — nghĩa là `"87 "` **được chấp nhận** bởi đoạn code này, và cả `" 87"` hay `"+87"` cũng vậy. Nếu hợp đồng định dạng cấm khoảng trắng hoặc dấu `+`, chỉ dùng `istringstream` là quá lỏng trừ khi bạn kiểm tra trực tiếp từng ký tự thô hoặc tắt `skipws`.

- **Trích xuất số có thể chỉ khớp một tiền tố** **(S20):** Phép trích xuất dừng ngay khi gặp ký tự không phải chữ số:

```cpp
std::istringstream in("87junk");
int score=0;
in >> score;
std::cout << bool(in) << " " << score;
```

Chạy đoạn code này in ra `1 87`: `in >> score` **thành công** (`bool(in)` là `true`, `score` bằng `87`), bỏ lại `"junk"` chưa đọc trong luồng **(S20)**!

- **Tiêu thụ trọn vẹn và quy tắc khoảng trắng/dấu tường minh** **(S21):** Một bộ phân tích đọc ra `87` từ `"87x"` mà không kiểm tra phần dư sẽ âm thầm bỏ qua `x`. Bộ kiểm tra chặt chẽ phải yêu cầu **tiêu thụ toàn bộ token** khi văn phạm cấm dữ liệu dư ở cuối, và quyết định rõ ràng liệu khoảng trắng đầu/cuối (`" 87 "`) hay dấu (`"+87"`) có được phép hay không **(S20–S21)**.

> [!example] Bổ sung (Supplementary) — hàm phân tích `ID:score` nghiêm ngặt bằng C++17 (đã kiểm chứng)
> Thay vì phụ thuộc vào `operator>>` (vốn chấp nhận `+87`, khoảng trắng đầu, và xử lý tràn số khác nhau), việc quét trực tiếp từng ký tự thực thi chính xác hợp đồng ở Slide 15–21 và ngăn tràn `int` với chuỗi chữ số quá dài:
>
> ```cpp
> bool parseStrictRecord(const std::string& line, std::string& outId, int& outScore) {
>     size_t colonPos = line.find(':');
>     if (colonPos == std::string::npos) return false;
>     if (line.find(':', colonPos + 1) != std::string::npos) return false;
>
>     std::string id = line.substr(0, colonPos);
>     std::string scoreStr = line.substr(colonPos + 1);
>     if (id.empty() || scoreStr.empty()) return false;
>
>     for (unsigned char ch : id) {
>         if (std::isspace(ch)) return false;
>     }
>     for (unsigned char ch : scoreStr) {
>         if (!std::isdigit(ch)) return false;
>     }
>
>     int val = 0;
>     for (unsigned char ch : scoreStr) {
>         val = val * 10 + (ch - '0');
>         if (val > 100) return false;
>     }
>     outId = id;
>     outScore = val;
>     return true;
> }
> ```
>
> Khi kiểm thử bằng `g++ -std=c++17`, hàm chấp nhận `"CS160:87"` và `"CS163:95"`, đồng thời từ chối `"CS160:8x"`, `"CS160:87 "`, `"CS160:+87"`, `":87"`, `"CS160:"`, `"CS160:101"`, `"CS160:999999999999999999"` và `"A:B:80"`.

### 3.4 Khóa trùng lặp, Lab 2 và trường hợp không có dữ liệu hợp lệ

- **Chính sách trùng lặp ID** **(S22):** Khi một `ID` xuất hiện nhiều hơn một lần, bộ nạp phải chọn một quy tắc rõ ràng trước khi tổng hợp:
  1. **Sửa đổi / ghi đè:** giá trị sau thay thế giá trị trước của ID đó;
  2. **Lỗi trùng lặp:** chấp nhận lần đầu và từ chối các lần lặp lại;
  3. **Hai bản ghi độc lập:** giữ cả hai mục riêng biệt.
  Luôn kiểm thử một bản ghi trùng xuất hiện *sau* một bản ghi hợp lệ **(S22)**.
- **Lab 2 (bộ nạp bảng xếp hạng)** **(S23):** Đọc các dòng `ID:score` từ `scores.txt` (dựa trên bộ phân tích ở Chủ đề 5 và mảng ở Chủ đề 4 hoặc danh sách liên kết ở [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Chủ đề 7]]). Mục tiêu **cốt lõi** tính số bản ghi được chấp nhận và điểm trung bình; mục tiêu **mở rộng** phát hiện trùng lặp, báo cáo mọi dòng bị từ chối kèm số dòng và xuất tệp tóm tắt **(S23)**.
- **Trường hợp không có dữ liệu (`no-data`)** **(S24):** Cả tệp rỗng lẫn tệp bị từ chối toàn bộ đều có `accepted == 0`. Cần chặn lỗi **chia cho 0** khi tính trung bình, trong khi vẫn báo cáo số dòng đã đọc và lý do từ chối **(S24)**.

## 4. Ranh giới lỗi, lưu trữ kết quả và bảng mã ký tự

### 4.1 Vị trí lỗi và chính sách commit

Mã xử lý tệp vững chắc phải phân biệt **nơi** xảy ra lỗi **(S25)**:

1. **Trước lần đọc đầu tiên:** mở tệp nhập thất bại.
2. **Giữa chừng khi đọc:** lỗi luồng tầng thấp (`badbit`) khác với việc từ chối một dòng hoàn chỉnh bị sai định dạng.
3. **Sau khi đã xử lý xong dữ liệu nhập:** việc ghi ra tệp xuất hoặc đóng tệp xuất bị lỗi.

**Chính sách commit** **(S26):** Giả sử các dòng 1–100 hợp lệ và dòng 101 sai định dạng:

- **Nạp dung thứ (tolerant import):** giữ lại 100 bản ghi hợp lệ và báo cáo việc từ chối dòng 101.
- **Nạp nguyên tử (atomic import):** phải giữ nguyên tập dữ liệu cũ không thay đổi.

Việc phân tích từng dòng vào biến cục bộ chỉ bảo vệ **riêng dòng đó**; để đạt được **tính nguyên tử cho toàn bộ tệp**, cần gom dữ liệu mới vào một vùng đệm tạm (staging) trước khi commit vào tập dữ liệu chính **(S26)**.

### 4.2 Ghi báo cáo, ghi đè hay nối thêm, đóng tệp và đẩy bộ đệm

- **Ghi báo cáo** **(S27):** Văn bản xuất ra cần nhãn và dấu phân cách ổn định (`key=value`), và code phải kiểm tra luồng *sau khi* ghi vì mở tệp thành công không đảm bảo mọi lần ghi sau đó đều thành công (ví dụ đầy đĩa):

```cpp
out << "accepted=" << accepted << "\n";
out << "rejected=" << rejected << "\n";
if(!out) std::cerr << "Write failed\n";
```

- **Ghi đè (truncate) so với nối thêm (append)** **(S28):** `std::ofstream` mặc định có thể thay thế tệp hiện có, trong khi `std::ios::app` nối thêm vào cuối tệp để làm nhật ký (log):

```cpp
std::ofstream log("errors.txt",std::ios::app);
if(!log) return 1;
```

Lưu ý rằng riêng `ios::app` **không thể tự ngăn các mục trùng lặp** nếu chạy lại chương trình hai lần trên cùng một đầu vào **(S28)**.

- **Tầm vực đóng luồng so với gọi `close()` tường minh** **(S29):** Đối tượng luồng tệp tự giải phóng tay nắm khi bị hủy lúc ra khỏi tầm vực (RAII). Tuy nhiên, gọi tường minh `out.close()` cho phép code kiểm tra **lỗi xảy ra tại thời điểm đóng tệp**:

```cpp
out.close();
if(!out) std::cerr << "Close failed\n";
```

> [!note] Bổ sung (Supplementary) — vì sao lần ghi cuối có vẻ thành công nhưng `close()` lại thất bại?
> Luồng xuất dùng bộ đệm (buffer) trong bộ nhớ người dùng để tối ưu hiệu năng. Các lệnh `out << ...` trước đó có thể chỉ chép byte vào bộ đệm này rồi trả về trạng thái `good()`. Khi `out.close()` chạy, nó đẩy phần byte còn nằm trong bộ đệm xuống hệ điều hành rồi đóng file descriptor; nếu đĩa bị đầy hoặc có lỗi I/O ngay ở lần đẩy cuối cùng đó, `close()` sẽ bật `failbit`/`badbit`! Kiểm tra `if(!out)` sau `out.close()` giúp phát hiện những lỗi trễ này mà hàm hủy (destructor) sẽ âm thầm bỏ qua.

- **Đẩy bộ đệm (`flush`) và hiệu năng** **(S30):** `std::endl` chèn ký tự xuống dòng **đồng thời** đẩy bộ đệm, còn `"\n"` chỉ chèn ký tự xuống dòng mà không ép đẩy bộ đệm:

```cpp
out << value << "\n";
// out << value << std::endl;
```

Ép đẩy bộ đệm liên tục bằng `std::endl` có thể làm chậm đáng kể khi xuất lượng dữ liệu lớn; chỉ nên dùng đẩy bộ đệm tức thời cho giao diện tương tác hoặc nhật ký chẩn đoán quan trọng trước nguy cơ sập chương trình **(S30)**.

### 4.3 Bảng mã (`UTF-8`) và ký tự xuống dòng (`LF` so với `CRLF`)

- **Bảng mã văn bản (encoding)** **(S31):** Tệp văn bản là một dãy byte được diễn giải theo một bảng mã. Các chữ cái tiếng Việt trong UTF-8 (như `'Â'` hay `'ệ'`) chiếm **nhiều byte**, nên `std::string::size()` / `length()` đếm **số byte**, không tự động đếm số ký tự hiển thị **(S31)**. Ví dụ trong UTF-8, `"An"` dài `2` byte nhưng `"Ân"` dài `3` byte dù cả hai đều hiển thị hai chữ cái.
- **Khác biệt ký tự kết thúc dòng** **(S32):** Tệp tạo trên Unix/Linux/macOS thường kết thúc dòng bằng `LF` (`\n`), còn tệp từ Windows hay dùng `CRLF` (`\r\n`). Vì `std::getline` mặc định chỉ gỡ bỏ `\n`, đọc một tệp `CRLF` có thể để lại ký tự về đầu dòng `\r` (giá trị byte `13`) ở cuối `line` **(S32)**. Bộ phân tích cần nêu rõ giả định về ký tự xuống dòng hoặc xử lý loại bỏ `\r` dư ở cuối **(S32)**.

### 4.4 Xử lý luồng cho tệp lớn, trung vị miền hữu hạn và thay thế tệp tạm

- **Xử lý theo luồng (streaming)** **(S33):** Đọc từng dòng một giúp bộ nhớ bị chặn trên bởi độ dài một dòng ($O(L)$), thay vì lưu toàn bộ bản ghi khiến bộ nhớ tăng theo số lượng bản ghi ($O(N)$). Các tác vụ như đếm, tính tổng, trung bình hay giá trị lớn nhất không cần giữ lại bản ghi nào **(S33)**.
- **Trung vị chính xác theo luồng với miền giá trị hữu hạn** **(S34):** Vì điểm hợp lệ là các số nguyên từ $0$ đến $100$ bất kể tệp dài bao nhiêu dòng, ta có thể tính **trung vị dưới (lower median)** chính xác với bộ nhớ $O(1)$ theo $N$ **(S34)**:
  1. Giữ một mảng **101 bộ đếm tần suất** `freq[0..100]` và biến đếm số bản ghi được chấp nhận $n$.
  2. Với $n > 0$, trung vị dưới có hạng (tính từ 1):

$$
k = \left\lfloor \frac{n + 1}{2} \right\rfloor
$$

  3. Quét $s = 0, 1, \dots, 100$ cộng dồn $C = \sum_{j=0}^{s} \text{freq}[j]$; giá trị $s$ đầu tiên đạt $C \ge k$ chính là trung vị dưới **(S34)**.

> [!example] Bổ sung (Supplementary) — truy vết Slide 34 trên dãy `10, 90, 10, 70`
> - Tần suất: `freq[10] = 2`, `freq[70] = 1`, `freq[90] = 1`, tổng $n = 4$.
> - Hạng: $k = \lfloor (4 + 1) / 2 \rfloor = 2$.
> - Cộng dồn: tại $s = 10$, tổng tích lũy $C = 2 \ge 2$, nên trung vị dưới là **`10`** (khớp với dãy đã sắp xếp `[10, 10, 70, 90]`, phần tử thứ 2 là `10`).
> - **Bất biến vòng lặp:** trước khi xét điểm $s$, `cum` đúng bằng tổng số điểm hợp lệ nhỏ hơn hẳn $s$, và mọi điểm trước đó đều có tổng tích lũy $< k$. Do đó giá trị $s$ đầu tiên thỏa `cum >= k` chính là giá trị duy nhất đứng ở hạng $k$ trong thứ tự tăng dần. Bộ nhớ chỉ phụ thuộc vào kích thước miền giá trị ($101$ bộ đếm), không phụ thuộc độ dài tệp.

- **Lỗi ghi dở dang và ranh giới thay thế tệp** **(S35–S36):** Nếu ghi trực tiếp vào `report.txt` bị lỗi giữa chừng, một tệp dở dang có thể còn sót lại **(S35)**. Một phương án thiết kế là ghi toàn bộ báo cáo vào một **tệp tạm** riêng, kiểm tra ghi, đẩy bộ đệm (`flush`) và gọi `close()` tường minh, rồi mới thay thế tệp đích **(S35–S36)**. Ngay cả khi làm vậy, nếu bước thay thế thất bại thì vẫn phải giữ nguyên báo cáo cũ; **tính nguyên tử khi thay thế phụ thuộc vào hệ thống tệp và nền tảng**, và **độ bền khi mất điện/sập nguồn (crash durability)** đòi hỏi các đảm bảo mạnh hơn `flush()` (như `fsync`) **(S36)**.

## 5. Kiểm thử, rà soát và tổng hợp

### 5.1 Bug Court: sửa vòng lặp `!eof()`

Slide 37 đưa lại mẫu vòng lặp lỗi lên "tòa án bug" **(S37)**:

```cpp
std::string line;
while(!in.eof()){
    std::getline(in,line);
    process(line);
}
```

- **Cách sửa:** thay `while(!in.eof())` bằng `while(std::getline(in, line))` và bỏ lệnh `getline` thừa bên trong thân vòng lặp **(S37)**.
- **Phản ví dụ một dòng:** `"A\n"` (hoặc thậm chí tệp rỗng `""`) làm `process(line)` chạy thêm một lần trên chuỗi rỗng sau lần đọc thất bại **(S37)**.

### 5.2 Ma trận kiểm thử, đồ án nhỏ, chuẩn tính tay và phản biện ngang hàng

- **Ma trận kiểm thử cho code tệp** **(S38):** Bao phủ các ca: thiếu tệp; tệp rỗng; một dòng hợp lệ; dòng trống và sai định dạng; ID trùng lặp; khoảng trắng dư ở cuối; điểm quá lớn (tràn số); dòng cuối không có ký tự xuống dòng; và lỗi tại đích ghi kết quả.
- **Đồ án nhỏ (bảng xếp hạng bền vững)** **(S39):** Nạp các bản ghi `ID:score` theo chuẩn thu hẹp, loại bỏ dòng lỗi kèm số dòng, tính điểm trung bình và điểm cao nhất, rồi xuất báo cáo để người đọc kiểm toán được (Cốt lõi: mảng dung lượng cố định; Mở rộng: chính sách trùng lặp, so sánh xử lý theo luồng và lỗi ghi từng phần).
- **Bộ chuẩn tính tay (hand-computed oracle)** **(S40):** Luôn đối chiếu chương trình với một tập dữ liệu nhỏ tính trước trên giấy, chẳng hạn:

```text
CS160:80
CS163:bad
CS202:100
```

Theo văn phạm `ID:score` đã nêu: dòng 1 được chấp nhận (`80`), dòng 2 bị từ chối (`bad` không phải số nguyên thập phân), và dòng 3 được chấp nhận (`100`). Do đó `accepted = 2`, `rejected = 1` (dòng 2), và `average = (80 + 100) / 2 = 90.0` **(S40)**.

- **Phản biện ngang hàng (báo cáo lỗi tái lập được)** **(S41):** Trình bày lỗi kèm (1) tệp nhập cụ thể, báo cáo kỳ vọng và báo cáo thực tế; (2) **dòng đầu tiên** nơi hành vi sai lệch; và (3) quy tắc định dạng hoặc trạng thái luồng cụ thể đã bị vi phạm **(S41)**.

## 6. Bổ sung (Supplementary) — Chương trình C++ đã kiểm chứng và mô phỏng trạng thái luồng bằng Python

### 6.1 Bộ nạp bảng xếp hạng hoàn chỉnh bằng C++17

Đã biên dịch và chạy kiểm chứng với `g++ -std=c++17 -Wall -Wextra`, chương trình hoàn chỉnh dưới đây kết hợp phân tích `ID:score` chặt chẽ ở mức ký tự, chẩn đoán theo số dòng, từ chối trùng lặp ID, bảo vệ chia cho 0 khi không có dữ liệu, và tính trung vị trực tuyến miền hữu hạn với bộ nhớ $O(1)$.

```cpp
#include <cctype>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_set>

bool parseStrictRecord(const std::string& line, std::string& outId, int& outScore) {
    size_t colonPos = line.find(':');
    if (colonPos == std::string::npos) return false;
    if (line.find(':', colonPos + 1) != std::string::npos) return false;

    std::string id = line.substr(0, colonPos);
    std::string scoreStr = line.substr(colonPos + 1);
    if (id.empty() || scoreStr.empty()) return false;

    for (unsigned char ch : id) {
        if (std::isspace(ch)) return false;
    }
    for (unsigned char ch : scoreStr) {
        if (!std::isdigit(ch)) return false;
    }

    int val = 0;
    for (unsigned char ch : scoreStr) {
        val = val * 10 + (ch - '0');
        if (val > 100) return false;
    }
    outId = id;
    outScore = val;
    return true;
}

int main() {
    std::istringstream in(
        "CS160:80\n"
        "CS163:bad\n"
        "CS202:100\n"
        "CS160:95\n"
        "CS204:87 \n"
    );

    int lineNo = 0;
    int accepted = 0;
    int rejected = 0;
    long long sum = 0;
    int highest = -1;
    int freq[101] = {0};
    std::unordered_set<std::string> seenIds;

    std::string line;
    while (std::getline(in, line)) {
        ++lineNo;
        std::string candId;
        int candScore = 0;
        if (!parseStrictRecord(line, candId, candScore)) {
            ++rejected;
            std::cout << "reject line " << lineNo << ": malformed\n";
            continue;
        }
        if (seenIds.count(candId) != 0) {
            ++rejected;
            std::cout << "reject line " << lineNo << ": duplicate ID\n";
            continue;
        }
        seenIds.insert(candId);
        ++accepted;
        sum += candScore;
        if (candScore > highest) highest = candScore;
        ++freq[candScore];
    }

    std::cout << "accepted=" << accepted << " rejected=" << rejected << "\n";
    if (accepted > 0) {
        int rank = (accepted + 1) / 2;
        int cum = 0;
        int median = 0;
        for (int s = 0; s <= 100; ++s) {
            cum += freq[s];
            if (cum >= rank) {
                median = s;
                break;
            }
        }
        double avg = static_cast<double>(sum) / accepted;
        std::cout << std::fixed << std::setprecision(1)
                  << "average=" << avg << " highest=" << highest
                  << " lower_median=" << median << "\n";
    } else {
        std::cout << "no accepted records\n";
    }
    return 0;
}
```

Kết quả chạy:

```text
reject line 2: malformed
reject line 4: duplicate ID
reject line 5: malformed
accepted=2 rejected=3
average=90.0 highest=100 lower_median=80
```

### 6.2 Mã mô phỏng Python chạy được cho trạng thái luồng, kiểm tra hợp lệ và trung vị trực tuyến

Đoạn script dưới đây chỉ dùng thư viện chuẩn Python để mô phỏng các cờ trạng thái của `std::getline` (`eofbit`, `failbit`), lỗi vòng lặp `!eof()`, kiểm tra `ID:score` chặt chẽ trên bộ oracle ở Slide 40, và thuật toán trung vị trực tuyến miền hữu hạn ở Slide 34.

```python
class SimStream:
    """Simulates C++ std::getline stream state flags (eofbit, failbit)."""
    def __init__(self, text: str):
        self.text = text
        self.pos = 0
        self.eofbit = False
        self.failbit = False

    def eof(self) -> bool:
        return self.eofbit

    def fail(self) -> bool:
        return self.failbit

    def getline(self) -> tuple[bool, str]:
        if self.pos >= len(self.text):
            self.eofbit = True
            self.failbit = True
            return False, ""
        nl = self.text.find("\n", self.pos)
        if nl == -1:
            line = self.text[self.pos:]
            self.pos = len(self.text)
            self.eofbit = True
            return True, line
        line = self.text[self.pos:nl]
        self.pos = nl + 1
        return True, line

def parse_strict_record(line: str):
    if line.count(":") != 1:
        return None
    rec_id, score_str = line.split(":", 1)
    if not rec_id or any(ch.isspace() for ch in rec_id):
        return None
    if not score_str or not all("0" <= ch <= "9" for ch in score_str):
        return None
    val = int(score_str)
    if val < 0 or val > 100:
        return None
    return rec_id, val

def load_leaderboard(lines: list[str], dup_policy: str = "reject"):
    seen = {}
    freq = [0] * 101
    accepted = 0
    rejected = 0
    rejected_lines = []
    for line_no, raw in enumerate(lines, start=1):
        parsed = parse_strict_record(raw)
        if parsed is None:
            rejected += 1
            rejected_lines.append((line_no, "malformed"))
            continue
        rec_id, score = parsed
        if rec_id in seen:
            if dup_policy == "reject":
                rejected += 1
                rejected_lines.append((line_no, "duplicate"))
                continue
            elif dup_policy == "overwrite":
                old = seen[rec_id]
                freq[old] -= 1
                seen[rec_id] = score
                freq[score] += 1
                continue
        seen[rec_id] = score
        freq[score] += 1
        accepted += 1

    total = sum(v * c for v, c in enumerate(freq))
    avg = (total / accepted) if accepted > 0 else None
    median = None
    if accepted > 0:
        rank = (accepted + 1) // 2
        cum = 0
        for v, c in enumerate(freq):
            cum += c
            if cum >= rank:
                median = v
                break
    return accepted, rejected, avg, median, rejected_lines

s = SimStream("A\nB")
out = []
while True:
    ok, line = s.getline()
    if not ok:
        break
    out.append(f"{line}:{int(s.eof())}")
print("S3:", " ".join(out), f"fail={int(s.fail())}")

b = SimStream("A\n")
buggy_records = []
while not b.eof():
    ok, line = b.getline()
    buggy_records.append(f"'{line}'(eof={int(b.eof())},fail={int(b.fail())})")
print("Buggy !eof on A\\n:", " -> ".join(buggy_records))

acc, rej, avg, med, rlines = load_leaderboard(["CS160:80", "CS163:bad", "CS202:100"])
print(f"Oracle: accepted={acc} rejected={rej} avg={avg:.1f} median={med} bad={rlines}")

_, _, avg34, med34, _ = load_leaderboard(["A:10", "B:90", "C:10", "D:70"])
print(f"S34 (10,90,10,70): avg={avg34:.1f} lower_median={med34}")
# S3: A:0 B:1 fail=1
# Buggy !eof on A\n: 'A'(eof=0,fail=0) -> ''(eof=1,fail=1)
# Oracle: accepted=2 rejected=1 avg=90.0 median=80 bad=[(2, 'malformed')]
# S34 (10,90,10,70): avg=45.0 lower_median=10
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"`eof() == true` nghĩa là dòng vừa đọc bị lỗi và phải bỏ qua."** Sai: khi dòng cuối không có `'\n'`, `std::getline` vẫn trích xuất dòng đó thành công (`fail() == false`, `bool(in) == true`) **đồng thời** bật `eofbit = 1`. Chỉ lần đọc kế tiếp không lấy được ký tự nào mới bật `failbit = 1` **(S3)**.
- **"`while(!in.eof())` tự dừng sạch sẽ ở dòng cuối."** Sai: `eof()` chỉ bật sau khi một lần đọc thực sự chạm quá cuối tệp. Sau khi đọc `"A\n"`, `eof()` vẫn là `false`, nên vòng lặp đi thêm một vòng và xử lý nhầm một bản ghi rỗng/cũ **(S9, S37)**.
- **"`in >> score` trả về `true` là đã kiểm tra hợp lệ toàn bộ token."** Sai: `in >> score` trên `"87junk"` thành công (`true`, `score = 87`) và chừa lại `"junk"`; tương tự, `ss >> extra` bỏ qua dấu cách cuối, nên `"87 "` vượt qua điều kiện `!(ss >> score) || (ss >> extra)` **(S19–S21)**.
- **"Dòng trống và EOF là giống nhau."** Sai: một dòng trống `"\n"` là chuỗi rỗng hợp lệ được `getline` trích xuất; còn EOF kết thúc vòng lặp đọc **(S8)**.
- **"Mở `std::ofstream` với `ios::app` sẽ tự tránh trùng lặp khi chạy lại."** Sai: `ios::app` chỉ nối thêm vào cuối tệp; chạy lại chương trình trên cùng đầu vào sẽ ghi trùng các dòng nhật ký **(S28)**.
- **"`flush()` hay `std::endl` đảm bảo an toàn khi sập nguồn và thay thế tệp nguyên tử."** Sai: `flush()` chỉ đẩy bộ đệm người dùng xuống hệ điều hành; tính nguyên tử khi thay thế tệp và độ bền sau sự cố phụ thuộc vào nền tảng và hệ thống tệp **(S30, S35–S36)**.
- **"`std::string::size()` bằng số chữ cái tiếng Việt hiển thị."** Sai: `std::string::size()` đếm số byte, còn các ký tự tiếng Việt trong UTF-8 thường chiếm 2–3 byte **(S31)**.

## Tóm tắt

- **Tệp là hợp đồng định dạng:** Tệp văn bản lưu dãy byte vượt qua vòng đời tiến trình; I/O tin cậy đòi hỏi hợp đồng rõ ràng về dấu phân cách, kiểu dữ liệu, quy tắc trùng lặp, bảng mã (UTF-8) và kết thúc dòng (LF so với CRLF) **(S5, S31–S32)**.
- **Kỷ luật trạng thái luồng:** Luôn kiểm tra `!in` / `!out` khi mở tệp, dùng `while(std::getline(in, line))` thay cho `!in.eof()`, phân biệt EOF bình thường với lỗi `failbit`/`badbit`, và kiểm tra `!out` sau khi ghi lẫn sau `out.close()` tường minh **(S6–S11, S27, S29)**.
- **Tách, kiểm tra rồi mới ghi nhận:** Phân tích vào các biến cục bộ, kiểm tra ranh giới trường, từng chữ số thập phân, phần dư và miền `[0, 100]` trước khi cập nhật vào tổng kết; luôn tăng `lineNo` cho mọi dòng vật lý **(S15–S21)**.
- **Chính sách và quy mô dữ liệu:** Bảo vệ trường hợp `accepted == 0` khỏi chia cho 0, chọn rõ ràng chính sách nạp dung thứ hay nguyên tử và quy tắc trùng ID, xử lý theo luồng (như mảng 101 bộ đếm cho trung vị miền hữu hạn) với tệp lớn, và ghi tệp tạm trước khi thay thế **(S22–S26, S33–S36)**.

## Câu hỏi ôn tập

1. **(Câu hỏi cuối buổi 1)** Vì sao vòng lặp đọc dòng nên viết là `while(std::getline(in, line))` thay vì `while(!in.eof())`? Hãy nêu một đầu vào cụ thể làm lộ lỗi **(S9, S37, S42)**.
2. **(Câu hỏi cuối buổi 2)** EOF bình thường và dữ liệu sai định dạng khác nhau thế nào ở trạng thái luồng C++, và vì sao chỉ viết `while(in >> score)` lại che giấu sự khác biệt này **(S11, S42)**?
3. **(Câu hỏi cuối buổi 3)** Mở `std::ofstream` với `std::ios::app` thay đổi điều gì so với chế độ mặc định, và nó *không* giải quyết được vấn đề nào **(S7, S28, S42)**?
4. **(Câu hỏi cuối buổi 4)** Thiết kế bộ kiểm thử chặt chẽ cho việc phân tích `ID:score` (gồm bộ oracle tính tay ở Slide 40 và các ca biên về khoảng trắng, ký tự rác ở cuối, dấu, tràn số và trùng ID) **(S15, S19–S22, S38, S40, S42)**.
5. Vì sao `out.close()` vẫn có thể thất bại ngay cả khi mọi câu lệnh `out << ...` trước đó đều có vẻ thành công **(S29)**?
6. Làm thế nào để tính chính xác trung vị dưới của 10 triệu điểm số nguyên trong `[0, 100]` mà không lưu toàn bộ bản ghi trong bộ nhớ **(S34)**?

> [!question]- Đáp án ngắn
> 1. `std::getline(in, line)` chỉ trả về `true` khi thực sự trích xuất được một dòng, tránh lặp thừa ở EOF. Với đầu vào `"A\n"`, sau khi đọc `"A"`, `eof()` vẫn là `false`, nên `while(!in.eof())` đi thêm một vòng nữa khiến `getline` thất bại và `process(line)` chạy nhầm trên dòng rỗng.
> 2. Ở EOF bình thường, `eofbit` được bật (và `failbit` bật khi một phép đọc thử vượt qua EOF); còn khi dữ liệu sai định dạng, `failbit` bật trong khi `eofbit` vẫn là `false`. Vì `while(in >> score)` chỉ kiểm tra `!fail()`, nó dừng trong cả hai tình huống mà không cho biết đã đọc hết tệp hay gặp lỗi định dạng giữa chừng.
> 3. Mặc định `ofstream` cắt cụt tệp có sẵn (`ios::trunc`), xóa nội dung cũ; còn `ios::app` giữ lại nội dung cũ và nối thêm dữ liệu mới vào cuối. Nó *không* ngăn được các bản ghi trùng lặp nếu chạy lại chương trình nhiều lần trên cùng đầu vào.
> 4. Cần có bản ghi hợp lệ (`CS160:80`, `CS202:100`), điểm sai định dạng (`CS163:bad`), ký tự rác ở cuối (`CS160:87x`), khoảng trắng dư (`CS160:87 `), dấu dương (`CS160:+87`), thiếu dấu hai chấm (`CS16080`), hai dấu hai chấm (`A:B:80`), ID rỗng (`:80`), tràn số (`CS160:999999999999999999`), vượt miền (`CS160:101`), và ID trùng sau một bản ghi hợp lệ. Trên bộ oracle Slide 40 (`CS160:80`, `CS163:bad`, `CS202:100`), `accepted = 2`, `rejected = 1` (dòng 2), `average = 90.0`.
> 5. Dữ liệu xuất ra được đệm trong bộ nhớ; các toán tử `<<` trước đó có thể mới chỉ chép vào bộ đệm. `out.close()` đẩy phần dữ liệu còn lại xuống hệ điều hành/đĩa rồi đóng tệp, nên lỗi đầy đĩa hoặc lỗi I/O ở lần đẩy cuối đó chỉ bộc lộ lúc `close()`.
> 6. Duy trì mảng tần suất 101 phần tử `freq[0..100]` và số bản ghi hợp lệ $n$. Sau một lượt đọc luồng ($O(1)$ bộ nhớ), tính $k = \lfloor (n + 1)/2 \rfloor$ rồi quét $s = 0 \dots 100$ cộng dồn `freq[s]` đến khi tổng tích lũy đạt hoặc vượt $k$.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic8_Updated.pdf` (slide 1–42, tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf` (§5 kế hoạch giảng dạy, Chủ đề 2).
- Stephen Prata, *C++ Primer Plus*, tái bản lần 6, Chương 6 (§6.8 Simple File Input/Output) và Chương 17 (Input, Output, and Files).
- Walter Savitch, *Absolute C++*, tái bản lần 6, Chương 12 (Streams and File I/O).

---

**Bài trước:** [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Chủ đề 7]] · **Môn học:** [[vi/Courses/CS160/index|CS160]]
