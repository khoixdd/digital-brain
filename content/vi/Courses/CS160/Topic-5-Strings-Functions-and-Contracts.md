---
title: "Chủ đề 5 — Chuỗi ký tự, Hàm và Hợp đồng giao diện (Strings, Functions, and Contracts)"
note_id: cs160-topic-5
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T5"
order: 105
sources:
  - "CS160_Topic5_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "610ab8fb5caa"
tags: [cs160, strings, functions, contracts, string-view, parsing, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic5_Updated.pdf` (43 slide). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối và mục có tiêu đề **Bổ sung (Supplementary)** chứa phần giải thích, chứng minh, sơ đồ, lời giải mẫu và code đã kiểm chứng nhằm hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Chủ đề 4]]: mảng (arrays), lập chỉ mục và địa chỉ con trỏ.

## Tổng quan

Trong đề cương môn học CS160 (§5), Chủ đề 4 và 5 bao gồm **Hàm (Functions)** và **Làm việc với chuỗi ký tự (Working with character strings)**; việc ánh xạ `CS160_Topic5_Updated.pdf` với hai chủ đề này được suy ra từ tiêu đề bộ slide (*Strings and functions*). Bài giảng C++ cập nhật này kết hợp xử lý văn bản với phân rã hàm (functional decomposition) và hợp đồng giao diện (interface contracts) **(S1, S4)**. Mục tiêu cốt lõi (Core) là phân tích cú pháp (parse) và kiểm tra hợp lệ một bản ghi `ID:score` đơn giản một cách an toàn, trong khi phần mở rộng (Explore) đi sâu vào biểu diễn byte UTF-8, vòng đời `std::string_view` và thiết kế API **(S1–S2)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- đọc trọn vẹn dòng văn bản an toàn và dùng các phép toán `std::string` (`size`, `empty`, lập chỉ mục, `find`, `substr`) mà không mắc lỗi biên hay lỗi `npos` **(S2–S11)**;
- đặc tả và kiểm thử bộ phân tích cú pháp chặt chẽ cho định dạng bản ghi có dấu phân cách (`ID:score`), bao gồm kiểm tra cấp ký tự với `<cctype>` và nhận thức về số byte UTF-8 **(S2, S12–S17, S35)**;
- thiết kế hàm với hợp đồng rõ ràng (tiền điều kiện — preconditions, hậu điều kiện — postconditions, tính thuần khiết — purity, chế độ truyền tham số và gán đầu ra trì hoãn) cũng như giải thích hiện tượng biệt danh tham chiếu (reference aliasing) **(S18–S29)**;
- so sánh xử lý lỗi của `std::stoi` với bộ phân tích số thập phân bị chặn tự cài đặt có chứng minh bất biến, và kiểm thử bộ phân tích độc lập không cần nhập/xuất bàn phím **(S30–S34)**;
- lập luận về vòng đời `std::string_view`, khả năng quan sát biến đổi so với bản sao chuỗi, và chi phí tham số trong API C++ **(S36–S38)**.

## 1. Bẫy thiếu dấu phân cách và các phép toán trên `std::string`

### 1.1 Bẫy mở đầu: vì sao thiếu dấu phân cách lại biến thành vị trí 0

Bài giảng mở đầu bằng một lỗi trông có vẻ hợp lý nhưng sai định dạng **(S3)**:

```cpp
std::string s = "CS101";
auto p = s.find(':');
std::cout << s.substr(0, p) << " / "
          << s.substr(p + 1);
```

Hàm `std::string::find` trả về một vị trí không dấu (`std::size_t`) khi tìm thấy ký tự, hoặc giá trị canh gác (sentinel) `std::string::npos` khi vắng mặt **(S3, S10)**. Vì `p` là kiểu không dấu, việc không kiểm tra `p` trước khi tính `p + 1` tạo ra kết quả nhìn qua tưởng đúng (`CS101 / CS101`) nhưng hoàn toàn vi phạm định dạng `ID:score` kỳ vọng **(S3)**.

> [!example] Bổ sung (Supplementary) — lần vết hiện tượng tràn vòng không dấu của `npos`
> Trong C++, `std::string::npos` được định nghĩa là giá trị lớn nhất của `std::size_t` (tương đương `static_cast<std::size_t>(-1)`, mọi bit đều là `1`). Khi `s = "CS101"` không chứa `':'`:
> 1. `p` nhận giá trị `std::string::npos` (ví dụ $2^{64} - 1$ trên hệ thống 64-bit).
> 2. `s.substr(0, p)` yêu cầu tối đa `npos` ký tự bắt đầu từ chỉ số `0`, và C++ kẹp lại đến cuối `s`, trả về `"CS101"`.
> 3. Phép cộng `p + 1` bị tràn số học không dấu modulo $2^{64}$, **quay vòng (wrap around) về `0`**.
> 4. Do đó `s.substr(p + 1)` thực thi `s.substr(0)`, trả về toàn bộ chuỗi `"CS101"` thêm lần nữa.
>
> Đã kiểm chứng bằng `g++ -std=c++17`: `p == std::string::npos` cho giá trị `true`, `p + 1` bằng `0`, và đoạn code in ra `CS101 / CS101`. Bạn **bắt buộc** phải kiểm tra `p != std::string::npos` trước khi dùng `p` hoặc `p + 1`.

### 1.2 `std::string` như một dãy có chỉ mục và biên của chuỗi rỗng

Một đối tượng `std::string` sở hữu một dãy các giá trị `char` có độ dài thay đổi được **(S5)**:

- `size()` cho biết số lượng phần tử `char` trong chuỗi **(S5)**.
- Truy cập theo chỉ số `s[i]` vẫn đòi hỏi chỉ số hợp lệ $0 \le i < \text{s.size()}$ **(S5)**. Với `std::string s = "FIT";`, `s.size()` là `3`, `s[1]` là `'I'`, nên `std::cout << s.size() << " " << s[1];` in ra `3 I` **(S5)**.
- Chuỗi rỗng có `size() == 0` **(S6)**.
- Gọi `front()` hoặc `back()` đòi hỏi chuỗi không rỗng **(S6)**. Truy cập `s[0]` trên một `std::string` rỗng sẽ đọc ký tự kết thúc null (`'\0'`) chứ không phải một ký tự thông thường **(S6)**. Luôn kiểm tra `!s.empty()` trước khi truy cập `s[0]` **(S6)**:

```cpp
std::string s;
if (!s.empty()) std::cout << s[0];
```

Hai dạng vòng lặp phục vụ những nhiệm vụ khác nhau **(S7)**:

```cpp
for (std::size_t i = 0; i < s.size(); ++i)
    std::cout << s[i];
for (char c : s) std::cout << c;
```

Vòng lặp theo chỉ số làm lộ vị trí ký tự (cần thiết khi báo chỉ số của vị trí khớp), trong khi vòng lặp range-for chỉ làm lộ giá trị ký tự **(S7)**.

> [!note] Bổ sung (Supplementary) — kiểm thử biên trên lớp cho hàm lấy ký tự đầu
> Giả sử một hàm phụ trợ `char firstChar(const std::string& s)` trả về thẳng `s[0]` hoặc `s.front()` mà không kiểm tra `s.empty()`. Truyền vào `""` lập tức làm lộ lỗi: `s.front()` gây hành vi không xác định (undefined behavior) trên chuỗi rỗng, còn `s[0]` âm thầm trả về `'\0'` thay vì báo thiếu ký tự **(S6)**.

### 1.3 Giao thức nhập: `operator>>` so với `std::getline`

Việc đọc văn bản từ `std::cin` hành xử khác nhau tùy thao tác nhập **(S8)**:

- `operator>>` đọc một token được phân cách bởi khoảng trắng và dừng lại ở ký tự khoảng trắng kế tiếp **(S8)**.
- `std::getline(std::cin, name)` đọc toàn bộ ký tự cho đến hết dấu xuống dòng kế tiếp (`'\n'`), lưu dòng văn bản mà không kèm ký tự xuống dòng cuối **(S8)**.
- Khi trộn lẫn hai cách này, ta cần xử lý ký tự xuống dòng còn sót lại trong bộ đệm nhập sau `operator>>` (nếu không `std::getline` sẽ đọc ngay một dòng rỗng) **(S8)**.

Vì một dòng nhập có thể **rỗng (empty)**, **thiếu (missing)** (hết tệp EOF / luồng lỗi), hoặc **sai định dạng (malformed)**, giao thức nhập phải phân biệt rõ các trường hợp này và quy định rõ khoảng trắng được chấp nhận trước khi chuẩn hóa **(S9)**.

> [!tip] Bổ sung (Supplementary) — phân biệt EOF, dòng rỗng và ký tự xuống dòng còn sót
> - Nếu `std::getline(std::cin, line)` trả về `false` (kiểm tra bằng `if (!std::getline(std::cin, line))`), luồng đã chạm EOF hoặc gặp lỗi đọc — không có dòng nào cả.
> - Nếu `std::getline` thành công và `line.empty()` là `true`, người dùng đã nhấn Enter trên một dòng trống; hợp đồng của nơi gọi cần quyết định xem dòng trống bị từ chối hay đóng vai trò dấu kết thúc.
> - Sau `int n; std::cin >> n;`, hãy xóa phần còn lại của dòng đó (ví dụ `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');`) trước khi gọi `std::getline`.

### 1.4 Tìm kiếm và trích xuất đoạn nửa mở bằng `find` và `substr`

Để tách chuỗi quanh một dấu phân cách, hãy kiểm tra kết quả `find` với `std::string::npos` trước khi cắt **(S10–S11)**:

```cpp
auto p = s.find(":");
if (p != std::string::npos) { /* found */ }
```

Với `s = "A:B"`, `p` bằng `1`; với `s = "AB"`, `p` bằng `std::string::npos` **(S10)**.

Sau khi xác nhận `p` hợp lệ, `substr(pos, count)` nhận vào **chỉ số bắt đầu** và **độ dài** (không phải chỉ số kết thúc) **(S11)**:

```cpp
std::string left = s.substr(0, p);
std::string right = s.substr(p + 1);
```

Khi dấu phân cách nằm tại chỉ số `p`, trường bên trái phủ đoạn chỉ số nửa mở $[0, p)$ có độ dài `p`, còn trường bên phải bắt đầu từ `p + 1` đến hết chuỗi **(S11)**. Lần vết `s = "CS101:87"` cho `p = 5`, `left = "CS101"` (5 ký tự tại các chỉ số `0..4`) và `right = "87"` (bắt đầu từ chỉ số `6`) **(S11)**.

## 2. Phân tích bản ghi, An toàn ký tự và Giới hạn định dạng

### 2.1 Lab 1: đặc tả và kiểm thử bộ phân tích `ID:score`

Lab 1 yêu cầu sinh viên phân tích một dòng điểm có dạng `ID:score` (chẳng hạn `CS101:87`) **(S12)**:

- **Core (Cốt lõi):** tách hai trường quanh `:` và kiểm tra cả hai đều không rỗng **(S12)**.
- **Explore (Mở rộng):** từ chối dòng có nhiều dấu phân cách và điểm chứa ký tự không phải chữ số, đồng thời đưa ra thông báo lỗi rõ ràng khi đầu vào sai định dạng **(S12)**.

Bộ ca kiểm thử minh họa quy tắc mà từng trường hợp thực thi **(S13)**:

| Đầu vào kiểm thử | Kết quả kỳ vọng | Quy tắc được thực thi **(S13)** |
| --- | --- | --- |
| `CS101:87` | Hợp lệ | ID không rỗng, đúng một dấu `:`, điểm số hợp lệ |
| `CS101:` | Bị từ chối | Thiếu / rỗng trường điểm sau `:` |
| `:87` | Bị từ chối | Thiếu / rỗng trường ID trước `:` |
| `CS101:8x` | Bị từ chối | Có ký tự không phải chữ số trong trường điểm |
| `CS101:8:7` | Bị từ chối | Có nhiều hơn một dấu phân cách `:` trong bản ghi |

### 2.2 Phân loại ký tự với `<cctype>` và độ dài byte UTF-8

Để kiểm tra chữ số một cách an toàn trong C++, hãy ép kiểu mỗi `char` sang `unsigned char` trước khi truyền vào các hàm phân loại của `<cctype>` **(S14)**:

```cpp
bool digit = std::isdigit(static_cast<unsigned char>(c)) != 0;
```

Truyền trực tiếp một `char` thô có giá trị byte âm (trên các nền tảng mà `char` có dấu) vào `std::isdigit(c)` là đầu vào không an toàn; ngoài ra, các hàm `<cctype>` chỉ phân loại từng byte đơn lẻ và không hiểu ký tự Unicode nhiều byte **(S14)**.

> [!warning] Bổ sung (Supplementary) — vì sao `std::isdigit(c)` gây hành vi không xác định với `char` âm
> Theo chuẩn C và C++, `std::isdigit(int ch)` đòi hỏi `ch` phải biểu diễn được dưới dạng `unsigned char` ($0..255$) hoặc bằng `EOF` (thường là `-1`). Trên hệ thống mà `char` có dấu ($-128..127$), bất kỳ byte UTF-8 ngoài ASCII nào (như `0xC3` hay `0xA1`) khi mở rộng dấu thành `int` sẽ cho số âm khác `EOF`, gây **hành vi không xác định (undefined behavior)** (thường dẫn tới đọc bảng tra ngoài biên hoặc lỗi debug assertion). Ép kiểu qua `static_cast<unsigned char>(c)` đảm bảo giá trị luôn nằm trong $0..255$.

Một `std::string` lưu trữ các byte `char` thô (đơn vị mã — code units), chứ không lưu số lượng chữ cái hiển thị **(S15)**. Một chữ cái tiếng Việt có dấu có thể chiếm nhiều byte UTF-8, nên `s.size()` không nhất thiết bằng số ký tự hiển thị **(S15)**:

```cpp
std::string s = "á";
std::cout << s.size();
```

Trong UTF-8, `'á'` (U+00E1) được mã hóa bằng hai byte (`0xC3 0xA1`), nên `s.size()` in ra `2` dù trên màn hình chỉ hiển thị `1` chữ cái **(S15)**.

### 2.3 Định dạng giới hạn có chủ đích so với CSV có ngoặc kép

Hợp đồng của bộ phân tích phải nêu rõ văn phạm (grammar) chính xác mà nó hỗ trợ trước khi cài đặt **(S16–S17)**:

- Tách chuỗi đơn thuần theo dấu phẩy **chỉ** hoạt động khi không trường nào được phép chứa dấu phẩy **(S16)**.
- Xét hai dòng sau **(S16)**:

```text
2026-09-28,CS101,87
2026-09-28,"Nguyen, An",87
```

Dòng thứ hai đánh bại cách tách ngây thơ tại mọi dấu phẩy vì `"Nguyen, An"` chứa dấu phẩy nằm bên trong ngoặc kép; việc hỗ trợ CSV có ngoặc kép đòi hỏi quy tắc thoát (escaping) và một bộ phân tích thực thụ **(S16)**.

Đóng gói việc phân tích thành một hàm riêng giúp tách biệt bước kiểm tra hợp lệ khỏi phần trình bày kết quả **(S17)**:

```cpp
bool parseScore(const std::string& line, std::string& id, int& score);
```

Bộ phân tích ánh xạ một dòng đầu vào thành bản ghi hợp lệ (`true` kèm các giá trị đầu ra) hoặc lỗi (`false`), và hợp đồng của hàm cần quy định trạng thái của các tham số đầu ra khi thất bại **(S17)**.

## 3. Hàm, Truyền tham số và Hợp đồng giao diện

### 3.1 Đặt tên trách nhiệm, khai báo và định nghĩa

Mỗi hàm đặt tên cho một trách nhiệm nhất quán và gắn kết ba yếu tố: **tham số**, **kết quả trả về** và **hợp đồng hành vi** **(S18)**. Một cái tên rõ ràng như `int countDigits(const std::string& s);` lập tức cho thấy đầu vào (một chuỗi chỉ đọc), đầu ra (số nguyên đếm các chữ số) và việc không có tác dụng phụ **(S18)**.

C++ tách biệt ba vai trò cú pháp **(S19)**:

- **Khai báo (declaration / function prototype)** công bố chữ ký hàm trước khi sử dụng **(S19)**.
- **Định nghĩa (definition)** cung cấp phần thân thực thi **(S19)**.
- **Lời gọi (call)** đánh giá hàm với các đối số cụ thể **(S19)**.

```cpp
int square(int x); //declare >>> func prototype
int main() { return square(4); }
int square(int x) { return x * x; }
```

Trong ví dụ này, `main` tính `square(4)` và trả về `16` cho môi trường chạy **(S19)**.

### 3.2 Truyền theo giá trị, truyền theo tham chiếu và hiện tượng biệt danh (aliasing)

Trong **truyền theo giá trị (pass by value)**, tham số nhận một đối tượng độc lập được khởi tạo bằng bản sao của đối số **(S20)**. Mọi thay đổi bên trong hàm chỉ tác động lên bản sao cục bộ và không làm thay đổi biến ở nơi gọi — lựa chọn tự nhiên cho các kiểu vô hướng nhỏ **(S20)**:

```cpp
void addOne(int x) { ++x; }
int a = 5;
addOne(a);
std::cout << a; // outputs 5
```

Trong **truyền theo tham chiếu (pass by reference)** (`int&`), tham số gắn trực tiếp vào đối tượng của nơi gọi và có thể thay đổi nó **(S21)**. Chỉ dùng tham chiếu không `const` khi sự thay đổi đó là một phần rõ ràng của hợp đồng hàm, tuyệt đối không giấu tác dụng phụ gây bất ngờ **(S21)**:

```cpp
void addOne(int& x) { ++x; }
int a = 5;
addOne(a);
std::cout << a; // outputs 6
```

Vì tham chiếu tạo ra một **biệt danh (alias)** thay vì giá trị mới, hai tham số tham chiếu có thể vô tình trỏ tới **cùng một** biến gốc **(S22)**:

```cpp
void bump(int& x, int& y) { ++x; y += x; }
int a = 2, b = 2;
bump(a, b);
std::cout << a << " " << b << "\n";
int c = 2;
bump(c, c);
std::cout << c;
```

```mermaid
flowchart LR
  subgraph Case1["bump(a, b): distinct objects"]
    A1["a = 2"] --- X1["x (alias to a) -> 3"]
    B1["b = 2"] --- Y1["y (alias to b) -> 2 + 3 = 5"]
  end
  subgraph Case2["bump(c, c): aliased to one object"]
    C1["c = 2"] --- X2["x (alias to c)"]
    C1 --- Y2["y (alias to c)"]
    X2 --> S1["++x makes c = 3"]
    S1 --> S2["y += x computes c += c = 6"]
  end
```

> [!example] Bổ sung (Supplementary) — lần vết `bump(a, b)` so với `bump(c, c)`
> - Trong `bump(a, b)` với `a = 2, b = 2`: `++x` tăng `a` lên `3`; sau đó `y += x` cộng `3` vào `b`, khiến `b = 5`. Dòng xuất thứ nhất là `3 5`.
> - Trong `bump(c, c)` với `c = 2`: cả `x` lẫn `y` đều là biệt danh của `c`. `++x` biến `c` thành `3`. Khi `y += x` chạy, `x` đang là `3` và `y` cũng chính là `3`, nên `c` trở thành $3 + 3 = 6$ (không phải `5`!). Dòng xuất thứ hai là `6`.
> - **Tiền điều kiện chống aliasing:** để `x` và `y` độc lập với nhau, hợp đồng phải quy định tiền điều kiện `&x != &y` (nơi gọi phải truyền hai đối tượng phân biệt).

### 3.3 Tham số chuỗi chỉ đọc với `const std::string&`

Với các đối tượng lớn chỉ đọc như `std::string`, truyền bằng `const std::string&` tránh sao chép chuỗi ký tự đồng thời cấm chỉnh sửa thông qua tham số, và nơi gọi vẫn giữ quyền sở hữu chuỗi **(S23)**:

```cpp
bool hasColon(const std::string& text) {
    return text.find(":") != std::string::npos;
}
```

So với tham chiếu tự do `std::string&`, giao diện `const std::string&` đáng tin cậy hơn vì trình biên dịch đảm bảo `hasColon` không thể sửa văn bản của nơi gọi (đồng thời cho phép truyền chuỗi hằng hoặc giá trị tạm vào `text`) **(S23)**.

### 3.4 Tiền điều kiện, hậu điều kiện và hàm thuần khiết (pure functions)

Mọi giao diện đều dựa trên hai vế của hợp đồng **(S24)**:

- **Tiền điều kiện (precondition)** nêu những gì nơi gọi phải đảm bảo khi gọi hàm **(S24)**.
- **Hậu điều kiện (postcondition)** nêu những gì hàm đảm bảo khi lời gọi kết thúc hợp lệ **(S24)**.
- Cách xử lý đầu vào không hợp lệ (ví dụ: không xác định theo tiền điều kiện hay trả về giá trị báo lỗi) là một quyết định thiết kế giao diện **(S24)**.

Xét `int firstIndex(const int a[], int n, int x);` **(S24)**:

> [!note] Bổ sung (Supplementary) — đặc tả `firstIndex` và các ca biên cho `clampScore`
> - **Hợp đồng cho `firstIndex(const int a[], int n, int x)`** **(S24)**:
>   - *Tiền điều kiện:* `n >= 0`; nếu `n > 0`, `a` phải trỏ tới một mảng hợp lệ gồm ít nhất `n` phần tử `int` đã khởi tạo (`a != nullptr`).
>   - *Hậu điều kiện:* trả về chỉ số nhỏ nhất $i \in [0, n)$ sao cho `a[i] == x`, hoặc `-1` nếu `x` không xuất hiện trong `a[0..n-1]`.
> - **Kiểm thử biên cho `clampScore`** **(S25)**:
>   - `clampScore(-1)` $\to 0$ (ngay dưới cận dưới)
>   - `clampScore(0)` $\to 0$ (cận dưới)
>   - `clampScore(100)` $\to 100$ (cận trên)
>   - `clampScore(101)` $\to 100$ (ngay trên cận trên)

Một **hàm thuần khiết (pure function)** chỉ phụ thuộc vào các đầu vào của nó, không có tác dụng phụ quan sát được (không I/O, không sửa biến toàn cục) và luôn cho cùng kết quả với cùng đối số **(S25)**. Giữ phần nhập/xuất ở `main` trong khi các hàm phụ trợ như `clampScore` thuần khiết giúp việc viết kiểm thử tự động trở nên rất nhẹ nhàng **(S25)**:

```cpp
int clampScore(int x) {
    if (x < 0) return 0;
    if (x > 100) return 100;
    return x;
}
```

### 3.5 Giá trị trả về, tham số đầu ra và phân rã hàm

Một kết quả đơn lẻ thường đọc rõ nhất dưới dạng giá trị trả về, còn nhiều kết quả có thể dùng tham số đầu ra được ghi rõ trong tài liệu hàm **(S26)**:

```cpp
bool parseScore(const std::string& line, std::string& id, int& score);
```

Quan trọng là **tránh làm thay đổi tham số đầu ra khi kiểm tra hợp lệ thất bại** **(S26)**. (Sau này trong C++, trả về một `struct` kết quả hoặc `std::optional` là một hướng mở rộng thay thế **(S26)**.)

Hãy phân rã chương trình sao cho mỗi hàm nhỏ có tên gọi bộc lộ ý định và đảm nhiệm một trách nhiệm riêng — tách biệt **đọc**, **phân tích cú pháp**, **kiểm tra hợp lệ**, **tính toán** và **hiển thị** **(S27)**:

```mermaid
flowchart LR
  R["readLine (I/O in main)"] --> P["parseScore (knows ID:score format)"]
  P -->|"valid record"| C["gradeBand / statistics (pure computation)"]
  C --> D["printSummary (presentation)"]
  P -->|"invalid line"| E["reportError (presentation)"]
```

Chỉ `parseScore` cần biết chính xác định dạng văn bản `ID:score`, nhờ vậy việc phân tích cú pháp có thể được kiểm thử đơn vị mà không cần nhập từ bàn phím **(S27)**.

## 4. Bộ phân tích điểm tái sử dụng, Chuyển đổi bị chặn và Tái cấu trúc

### 4.1 Lab 2: thiết kế bộ phân tích ghi nhận kết quả trì hoãn

Lab 2 hoàn thiện `parseScore` thành một mô-đun tái sử dụng **(S28)**:

- **Core:** từ chối thiếu dấu hai chấm, trường rỗng và điểm ngoài khoảng hợp lệ **(S28)**.
- **Explore:** từ chối dư dấu hai chấm và ký tự không phải chữ số trước khi chuyển đổi thành số; nơi gọi đảm nhiệm việc in bản ghi hợp lệ hoặc thông báo lỗi **(S28)**.

Để giữ ngữ nghĩa khi thất bại thật sạch sẽ, hãy trích xuất các trường ứng viên vào **biến cục bộ**, kiểm tra tất cả điều kiện trước, và **chỉ** gán vào tham số đầu ra `id` và `score` khi mọi kiểm tra đều đạt **(S29)**:

```cpp
bool parseScore(const std::string& line,
                std::string& id, int& score) {
    // local parse and validation
    // commit outputs only on success
}
```

Việc gán trì hoãn đảm bảo khi thất bại, `id` và `score` của nơi gọi vẫn giữ nguyên giá trị cũ — không rò rỉ dữ liệu bị phân tích dở dang **(S29)**.

### 4.2 Chính sách chuyển đổi số: `std::stoi` so với phân tích bị chặn thủ công

Chuyển đổi một chuỗi token thành `int` đòi hỏi một chính sách xử lý lỗi rõ ràng **(S30)**:

1. `std::stoi` có thể ném ngoại lệ (`std::invalid_argument`, `std::out_of_range`) khi đầu vào sai dạng hoặc tràn phạm vi **(S30)**.
2. Mặc định, `std::stoi` còn âm thầm chấp nhận phần **tiền tố số hợp lệ** (chẳng hạn `"87abc"` được phân tích thành `87`) nếu bạn không truyền `&used` và kiểm tra `used == token.size()` **(S30)**:

```cpp
std::size_t used = 0;
int x = std::stoi(token, &used);
if (used != token.size()) { /* reject */ }
```

3. Ngoài ra, với miền giá trị nhỏ bị chặn như điểm trong $[0, 100]$, một **vòng lặp đọc từng chữ số thủ công** giúp tránh hoàn toàn ngoại lệ lẫn tràn số nguyên **(S30–S31)**:

```cpp
int x = 0;
for (char c : token) {
    int d = c - '0';
    if (x > /* missing bound */) return false;
    x = x * 10 + d;
}
```

Slide yêu cầu giả sử `token` không rỗng và chỉ chứa chữ số ASCII, đồng thời chứng minh điều kiện chặn trước phép nhân nhằm bảo toàn bất biến vòng lặp **(S31–S32)**:

$$
\text{Invariant: } x \text{ equals the decimal value of the processed prefix, with } 0 \le x \le 100.
$$

Để đảm bảo giá trị tiền tố kế tiếp thỏa $x' = 10x + d \le 100$ **trước** khi thực hiện phép nhân và phép gán, ta cần:

$$
10x + d \le 100 \iff x \le \frac{100 - d}{10} \quad (\text{using integer floor division, since } x \in \mathbb{Z}).
$$

Do đó, điều kiện chặn chính xác ngay trước `x = x * 10 + d;` là:

$$
x > \lfloor (100 - d) / 10 \rfloor \quad \text{(equivalently, } x > 10 \text{ or } (x = 10 \text{ and } d > 0)\text{)}.
$$

> [!example] Bổ sung (Supplementary) — vì sao `x > (100 - d) / 10` xử lý đúng `100`, `101` và một triệu chữ số `9`
> - Lưu ý vì sao một cận hằng chỉ phụ thuộc `x` (`x > 9` hoặc `x > 10`) không đủ: `x > 9` sẽ từ chối nhầm `"100"` ở chữ số thứ ba (`x = 10, d = 0`), còn `x > 10` sẽ để lọt `"101"` (`x = 10, d = 1`) gán `x = 101` và phá vỡ bất biến!
> - Với `if (x > (100 - d) / 10) return false;`:
>   - **Bước cơ sở:** trước vòng lặp, `x = 0`, thỏa mãn $0 \le x \le 100$ cho tiền tố rỗng.
>   - **Bước quy nạp:** nếu `x` thỏa $0 \le x \le 100$ và điều kiện chặn không kích hoạt, thì $x \le (100 - d) / 10$, suy ra $10x + d \le 100$. Vì $x \ge 0$ và $0 \le d \le 9$, ta cũng có $0 \le 10x + d \le 100$ và không bao giờ xảy ra tràn số `int` có dấu.
>   - **Lần vết:**
>     - `"100"`: các chữ số `1, 0, 0` $\to x = 1 \to x = 10 \to (10 > (100 - 0)/10 = 10$ là `false`$) \to x = 100$. Thành công!
>     - `"101"`: các chữ số `1, 0, 1` $\to x = 1 \to x = 10 \to (10 > (100 - 1)/10 = 9$ là `true`$) \to$ trả về `false` **trước** khi gán!
>     - Chuỗi một triệu chữ số `'9'`: các chữ số `9, 9, 9, ...` $\to x = 9 \to x = 99 \to (99 > (100 - 9)/10 = 9$ là `true`$) \to$ trả về `false` ngay tại **chữ số thứ 3** trong thời gian $O(1)$ và bộ nhớ $O(1)$!
> - **Số 0 đứng đầu (`"000100"`):** theo văn phạm "dãy chữ số ASCII không rỗng có giá trị trong $[0, 100]$", `"000100"` giữ `x = 0` qua các số `0` đầu rồi đạt `100`, nên được chấp nhận. Nếu đặc tả của bạn cấm số `0` dẫn đầu (trừ chính `"0"`), hãy thêm một quy tắc văn phạm tách biệt `if (token.size() > 1 && token[0] == '0') return false;`. Lưu ý rằng kiểm tra tính hợp lệ của ký tự (`std::isdigit`) vẫn là một bước riêng biệt **(S32)**.

### 4.3 Kiểm thử không cần I/O và tái cấu trúc bảo toàn hành vi

Vì `parseScore` nhận `const std::string&` thay vì đọc từ `std::cin`, hàm có thể được kiểm thử trực tiếp với các chuỗi hằng mà không cần lời nhắc hay tệp **(S33)**:

```cpp
std::string id = "keep";
int score = 42;
bool ok = parseScore("bad", id, score);
```

Khi thất bại hứa hẹn giữ nguyên đầu ra, các ca kiểm thử phải khẳng định **cả** `ok == false` lẫn việc `id == "keep"` và `score == 42` không bị thay đổi **(S33)**.

Để tái cấu trúc một hàm `main` dài từ Lab 1 mà không làm thay đổi hành vi quan sát được **(S34)**:

1. Ghi lại bộ ca kiểm thử nền tảng cho chương trình hiện có **(S34)**.
2. Tách dần từng hàm một cách có kiểm soát **(S34)**.
3. Chạy lại đúng bộ ca kiểm thử đó sau mỗi thay đổi **(S34)**.

## 5. Byte, Vòng đời chuỗi và Chi phí giao diện

### 5.1 Độ lệch byte trong UTF-8 và phân tích dấu phân cách ASCII

`find` và `substr` làm việc trên chỉ số `char` (byte) bên trong `std::string` **(S35)**. Cắt chuỗi tại một vị trí byte tùy ý bên trong chuỗi UTF-8 nhiều byte có thể làm đứt đôi một ký tự **(S35)**. Tuy nhiên, bộ phân tích chỉ tìm dấu phân cách ASCII như `':'` vẫn hoạt động an toàn trên byte UTF-8, vì trong UTF-8 mọi byte ASCII (`0x00..0x7F`) đều có bit cao bằng `0`, còn mọi byte thuộc ký tự nhiều byte đều có bit cao bằng `1` (`0x80..0xFF`) — do đó `':'` (`0x3A`) không bao giờ xuất hiện bên trong một chữ cái tiếng Việt nhiều byte **(S35)**. Ngược lại, đếm số chữ cái hiển thị trong UTF-8 đòi hỏi giải mã các điểm mã nhiều byte (và cả cụm ký tự ghép) **(S35)**.

### 5.2 Vòng đời `std::string_view` và quan sát biến đổi so với bản sao

`std::string_view` (C++17) tham chiếu tới một dãy ký tự liên tiếp mà không sao chép hay sở hữu chúng **(S36)**. Vì không sở hữu dữ liệu, việc trả về một `std::string_view` trỏ vào `std::string` cục bộ vốn bị hủy khi hàm kết thúc sẽ tạo ra **con trỏ/view treo (dangling view)** (hành vi không xác định) **(S36)**:

```cpp
std::string_view bad() {
    std::string s = "temporary";
    return s;
}
```

Một bản sao `std::string` giữ một **ảnh chụp độc lập (snapshot)**, trong khi `std::string_view` **quan sát được các thay đổi** trên đối tượng sở hữu gốc (với giả định không có cấp phát lại vùng nhớ) **(S37)**:

```cpp
std::string owner = "cat";
std::string copy = owner;
std::string_view view = owner;
owner[0] = 'b';
std::cout << copy << " " << view;
```

Đoạn code trên in ra `cat bat` **(S37)**. Dù `std::string_view` chỉ cung cấp quyền truy cập đọc (`const`) qua `view`, tính `const` đó chỉ ngăn sửa đổi ký tự *thông qua `view`* — nó không đóng băng chuỗi `owner` gốc **(S37)**.

```mermaid
flowchart LR
  O["owner: 'cat' -> mutated to 'bat'"] -->|"copies characters (snapshot)"| C["copy: 'cat' (independent memory)"]
  O -.->|"non-owning pointer + size"| V["view (string_view): observes 'bat'"]
  L["local string s in bad() (destroyed at return)"] -.->|"dangling pointer!"| D["returned string_view (undefined behavior)"]
```

### 5.3 Chi phí sao chép lặp lại và hướng dẫn thiết kế API

Truyền một `std::string` dài theo giá trị sẽ sao chép toàn bộ ký tự ở mỗi lần gọi, còn `const std::string&` tránh được bản sao khi chỉ đọc **(S38)**. Tuy nhiên, hãy ưu tiên **tính đúng đắn và giao diện rõ ràng trước**, rồi mới đo đạc hiệu năng khi cần tối ưu **(S38)**.

| Kiểu tham số / trả về | Quyền sở hữu & khả năng sửa | Chi phí sao chép | Cách dùng tiêu biểu & quy tắc vòng đời **(S20–S23, S36–S38)** |
| --- | --- | --- | --- |
| `std::string` (theo giá trị) | Hàm nhận bản sao độc lập | Sao chép ký tự (với chuỗi dài) | Khi hàm cần bản sao riêng có thể sửa hoặc lưu trữ lâu dài |
| `const std::string&` | Nơi gọi sở hữu; biệt danh chỉ đọc | Không sao chép | Mặc định cho tham số `std::string` chỉ đọc trong CS160 **(S23, S38)** |
| `std::string&` | Nơi gọi sở hữu; biệt danh có thể ghi | Không sao chép | Tham số đầu ra / vào-ra có tài liệu rõ (cẩn thận aliasing!) **(S21–S22, S26)** |
| `std::string_view` | Góc nhìn chỉ đọc không sở hữu | Không sao chép (con trỏ + độ dài) | Lát cắt chỉ đọc không phụ thuộc `std::string`; **không bao giờ** sống lâu hơn chủ sở hữu **(S36–S37)** |

## 6. Bộ làm sạch bản ghi môn học, Danh sách kiểm tra và Tổng hợp

### 6.1 Dự án nhỏ: bộ làm sạch bản ghi môn học

Chủ đề khép lại bằng dự án nhỏ **course record cleaner (bộ làm sạch bản ghi môn học)** **(S39)**:

- Đọc các dòng theo định dạng giới hạn `ID:score` **(S39)**.
- Phân tích và kiểm tra hợp lệ từng dòng bằng một hàm chuyên trách **(S39)**.
- Tính số bản ghi được chấp nhận và điểm trung bình **(S39)**.
- Báo cáo các dòng bị từ chối kèm lý do rõ ràng (Core: trên danh sách mẫu trong bộ nhớ; Explore: bộ kiểm thử rộng hơn và phân nhóm lỗi rành mạch) **(S39)**.

### 6.2 Danh sách rà soát code, exit ticket và thử thách tổng hợp

Trước khi nghiệm thu bản cài đặt bộ phân tích, hãy đối chiếu bốn câu hỏi rà soát code **(S40)**:

1. Mọi hàm phụ trợ đều có hợp đồng rõ ràng chưa **(S40)**?
2. Chuỗi có được đọc theo đúng quy tắc khoảng trắng dự kiến không **(S40)**?
3. Có chuỗi rỗng hay số sai định dạng nào lọt qua bước kiểm tra hợp lệ không **(S40)**?
4. Mọi phát biểu liên quan tới Unicode đều được giới hạn đúng ở hành vi theo byte chưa **(S40)**?

**Exit ticket** kiểm tra bốn điểm cốt lõi **(S41)**:

1. Khi nào `getline` hành xử khác `operator>>` **(S41)**?
2. `find` trả về gì khi không tìm thấy **(S41)**?
3. Giải thích truyền theo giá trị so với truyền theo tham chiếu **(S41)**?
4. Nêu một ca kiểm thử bắt lỗi đầu vào số từng phần (như `"CS101:8x"` hoặc `"87abc"` khi dùng `std::stoi`) **(S41)**?

Cuối cùng, **thử thách tổng hợp (synthesis challenge)** yêu cầu lấy một hàm nguyên khối của bạn học (vừa đọc, vừa phân tích, vừa tính toán và in), tách riêng `bool parseScore(const std::string& line, std::string& id, int& score);` mà không đổi đầu ra chương trình, đặc tả hành vi khi lỗi và chứng minh tính bảo toàn hành vi bằng các ca kiểm thử mục tiêu **(S42)**.

### 6.3 Chuẩn bị cho Chủ đề 6

Chủ đề 6 chuyển từ bộ đệm cố định và quyền sở hữu của `std::string` sang **mảng có kích thước xác định lúc chạy và quyền sở hữu bộ nhớ động**; hãy ôn lại địa chỉ con trỏ từ [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Chủ đề 4]] và suy nghĩ xem điều gì xảy ra với con trỏ sau `delete[]` **(S43)**.

## 7. Bổ sung (Supplementary) — Cài đặt C++ đã kiểm chứng và Mô phỏng Python

### 7.1 Cài đặt C++17 đã kiểm chứng (`parseScore`, chuyển đổi bị chặn và kiểm thử)

Đã biên dịch và kiểm chứng bằng `g++ -std=c++17 -Wall -Wextra`:

```cpp
#include <cctype>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

void bump(int& x, int& y) {
    ++x;
    y += x;
}

bool isAllAsciiDigits(const std::string& token) {
    if (token.empty()) return false;
    for (char c : token) {
        if (std::isdigit(static_cast<unsigned char>(c)) == 0) {
            return false;
        }
    }
    return true;
}

bool parseBoundedInt(const std::string& token, int minVal, int maxVal, int& out) {
    if (!isAllAsciiDigits(token)) return false;
    int x = 0;
    for (char c : token) {
        int d = c - '0';
        if (x > (maxVal - d) / 10) {
            return false;
        }
        x = x * 10 + d;
    }
    if (x < minVal) return false;
    out = x;
    return true;
}

bool parseScore(const std::string& line, std::string& id, int& score) {
    std::size_t colon = line.find(':');
    if (colon == std::string::npos) return false;
    if (line.find(':', colon + 1) != std::string::npos) return false;

    std::string candidateId = line.substr(0, colon);
    std::string scoreToken = line.substr(colon + 1);
    if (candidateId.empty() || scoreToken.empty()) return false;

    int candidateScore = 0;
    if (!parseBoundedInt(scoreToken, 0, 100, candidateScore)) return false;

    id = candidateId;
    score = candidateScore;
    return true;
}

int main() {
    std::string s = "CS101";
    auto p = s.find(':');
    std::cout << "npos_found=" << (p == std::string::npos)
              << " p_plus_1=" << (p + 1)
              << " substr=" << s.substr(0, p) << " / " << s.substr(p + 1) << "\n";

    std::string utf = "á";
    std::cout << "utf8_bytes=" << utf.size() << "\n";

    int a = 2, b = 2;
    bump(a, b);
    int c = 2;
    bump(c, c);
    std::cout << "bump_distinct=" << a << " " << b << " bump_aliased=" << c << "\n";

    std::string owner = "cat";
    std::string copy = owner;
    std::string_view view = owner;
    owner[0] = 'b';
    std::cout << "copy_view=" << copy << " " << view << "\n";

    std::string tok = "87abc";
    std::size_t used = 0;
    int x = std::stoi(tok, &used);
    std::cout << "stoi_val=" << x << " used=" << used << " size=" << tok.size() << "\n";

    std::string id = "keep";
    int score = 42;
    bool okBad = parseScore("CS101:8x", id, score);
    std::cout << "bad_ok=" << okBad << " preserved=" << id << ":" << score << "\n";

    std::string huge = "CS101:" + std::string(1000000, '9');
    bool okHuge = parseScore(huge, id, score);
    std::cout << "huge_ok=" << okHuge << " preserved=" << id << ":" << score << "\n";

    bool ok100 = parseScore("CS101:100", id, score);
    std::cout << "100_ok=" << ok100 << " parsed=" << id << ":" << score << "\n";

    id = "keep";
    score = 42;
    bool ok101 = parseScore("CS101:101", id, score);
    std::cout << "101_ok=" << ok101 << " preserved=" << id << ":" << score << "\n";

    std::vector<std::string> lines = {
        "CS101:87", "CS101:", ":87", "CS101:8x", "CS101:8:7", "CS102:100", "CS103:73"
    };
    int accepted = 0;
    long long sum = 0;
    for (const std::string& line : lines) {
        std::string recId;
        int recScore = 0;
        if (parseScore(line, recId, recScore)) {
            ++accepted;
            sum += recScore;
        }
    }
    double avg = accepted > 0 ? static_cast<double>(sum) / accepted : 0.0;
    std::cout << std::fixed << std::setprecision(2)
              << "accepted=" << accepted << " avg=" << avg << "\n";
    return 0;
}
```

Kết quả đầu ra đã kiểm chứng:

```text
npos_found=1 p_plus_1=0 substr=CS101 / CS101
utf8_bytes=2
bump_distinct=3 5 bump_aliased=6
copy_view=cat bat
stoi_val=87 used=2 size=5
bad_ok=0 preserved=keep:42
huge_ok=0 preserved=keep:42
100_ok=1 parsed=CS101:100
101_ok=0 preserved=keep:42
accepted=3 avg=86.67
```

### 7.2 Mô phỏng Python chạy trực tiếp cho phân tích bản ghi, tiền điều kiện và các ca biên

Đoạn mã Python chỉ dùng thư viện chuẩn dưới đây mô phỏng hiện tượng tràn vòng không dấu của `npos` trong C++, thực thi hợp đồng `parseScore` với kiểm tra bị chặn trước phép nhân (`x > (100 - d) // 10`), xác minh giữ nguyên đầu ra khi thất bại và phân loại các ca biên trên một lô bản ghi trong bộ nhớ.

```python
# Simulate C++ npos wrap-around, strict ID:score parsing, bounded validation, and record cleaning

UINT64_MOD = 1 << 64
NPOS = UINT64_MOD - 1


def simulate_unchecked_find_bug(s: str, sep: str = ":") -> str:
    idx = s.find(sep)
    p = NPOS if idx == -1 else idx
    p_plus_1 = (p + 1) % UINT64_MOD  # unsigned wrap-around turns NPOS + 1 into 0
    left = s[:p] if p == NPOS else s[0:p]
    right = s[p_plus_1:]
    return f"p_plus_1={p_plus_1} -> {left} / {right}"


def parse_bounded_score(token: str, min_val: int = 0, max_val: int = 100) -> tuple[bool, int | None, str]:
    if not token:
        return False, None, "empty score"
    for ch in token:
        if not ("0" <= ch <= "9"):
            return False, None, "non-digit in score"
    x = 0
    for ch in token:
        d = ord(ch) - ord("0")
        if x > (max_val - d) // 10:
            return False, None, "score out of range"
        x = x * 10 + d
    if x < min_val:
        return False, None, "score below minimum"
    return True, x, "ok"


def parse_score_contract(line: str, state: dict) -> tuple[bool, str]:
    if not isinstance(line, str):
        raise TypeError("precondition violated: line must be str")
    colon = line.find(":")
    if colon == -1:
        return False, "missing colon"
    if line.find(":", colon + 1) != -1:
        return False, "extra colon"

    candidate_id = line[:colon]
    score_token = line[colon + 1 :]
    if not candidate_id:
        return False, "empty id"

    ok, candidate_score, reason = parse_bounded_score(score_token, 0, 100)
    if not ok:
        return False, reason

    # Commit outputs only after all checks succeed
    state["id"] = candidate_id
    state["score"] = candidate_score
    return True, "ok"


print(simulate_unchecked_find_bug("CS101"))

state = {"id": "keep", "score": 42}
edge_cases = [
    "CS101:87",
    "CS101:0",
    "CS101:100",
    "CS101:101",
    "CS101:",
    ":87",
    "CS101",
    "CS101:8x",
    "CS101:8:7",
    "CS101:" + "9" * 1000,
]

accepted_scores = []
for line in edge_cases:
    prev = dict(state)
    ok, reason = parse_score_contract(line, state)
    if ok:
        accepted_scores.append(state["score"])
        print(f"ACCEPT {line!r} -> {state['id']}:{state['score']}")
    else:
        assert state == prev, "output parameters mutated on failure!"
        label = "<1000-nines>" if len(line) > 30 else repr(line)
        print(f"REJECT {label} ({reason}) kept={state['id']}:{state['score']}")

avg = sum(accepted_scores) / len(accepted_scores)
print(f"SUMMARY accepted={len(accepted_scores)} avg={avg:.2f}")
# p_plus_1=0 -> CS101 / CS101
# ACCEPT 'CS101:87' -> CS101:87
# ACCEPT 'CS101:0' -> CS101:0
# ACCEPT 'CS101:100' -> CS101:100
# REJECT 'CS101:101' (score out of range) kept=CS101:100
# REJECT 'CS101:' (empty score) kept=CS101:100
# REJECT ':87' (empty id) kept=CS101:100
# REJECT 'CS101' (missing colon) kept=CS101:100
# REJECT 'CS101:8x' (non-digit in score) kept=CS101:100
# REJECT 'CS101:8:7' (extra colon) kept=CS101:100
# REJECT <1000-nines> (score out of range) kept=CS101:100
# SUMMARY accepted=3 avg=62.33
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Gọi `substr(p + 1)` trước khi kiểm tra `p != std::string::npos`:** vì `npos` là giá trị không dấu toàn bit `1`, `npos + 1` quay vòng về `0` và âm thầm trả về toàn bộ chuỗi **(S3)**.
- **`s[0]` trên chuỗi rỗng so với `s.front()`:** `s[0]` đọc `'\0'` trên `std::string` rỗng, còn `s.front()` gây hành vi không xác định; hãy kiểm tra `!s.empty()` trước **(S6)**.
- **Trộn `operator>>` với `std::getline`:** `operator>>` dừng trước khoảng trắng và để lại `'\n'` trong luồng; lời gọi `std::getline` ngay sau đó sẽ đọc chuỗi rỗng nếu bạn không xử lý ký tự xuống dòng còn sót **(S8)**.
- **Truyền `char` thô vào `<cctype>`:** giá trị `char` âm (như byte tiếp nối UTF-8 trên nền tảng `char` có dấu) gây hành vi không xác định trong `std::isdigit`; hãy ép kiểu qua `static_cast<unsigned char>(c)` **(S14)**.
- **Số byte so với số ký tự hiển thị:** `std::string::size()` đếm số byte `char` (`"á"` có `size() == 2` trong UTF-8), không phải số chữ cái nhìn thấy **(S15, S35)**.
- **Biệt danh tham số tham chiếu (aliasing):** hai tham số tham chiếu không `const` như `bump(c, c)` cùng trỏ tới một biến; `++x` làm thay đổi cả `y` **(S22)**.
- **Dùng `std::stoi(token)` mà không kiểm tra `&used`:** `std::stoi("87abc")` trả về `87` thay vì từ chối phần đuôi không phải số nếu không kiểm tra `used == token.size()` (và bắt ngoại lệ) **(S30)**.
- **Cận trước phép nhân thiếu `d`:** kiểm tra `x > 10` sẽ để `"101"` gán `101`, còn `x > 9` lại từ chối nhầm `"100"`; điều kiện chặn chính xác là `x > (100 - d) / 10` **(S31–S32)**.
- **Tính `const` trong `std::string_view`:** chỉ ngăn sửa đổi *thông qua view*, không ngăn chuỗi `owner` gốc bị biến đổi (và cũng không ngăn view bị treo khi chủ sở hữu bị hủy) **(S36–S37)**.

## Tóm tắt

- Kiểm tra `p != std::string::npos` trước khi cắt `[0, p)` và `p + 1` bằng `substr`, kiểm tra `!s.empty()` trước khi lập chỉ mục, và chọn `operator>>` hay `std::getline` có chủ đích **(S3–S11)**.
- Đặc tả rõ văn phạm chấp nhận và chính sách lỗi ngay từ đầu; ép kiểu byte sang `unsigned char` cho `<cctype>` và phân biệt rạch ròi số byte UTF-8 với ký tự hiển thị **(S12–S17, S35)**.
- Diễn đạt giao diện đơn trách nhiệm với tiền điều kiện, hậu điều kiện rõ ràng, ưu tiên hàm thuần khiết khi có thể, dùng `const std::string&` cho chuỗi chỉ đọc, và chỉ gán tham số đầu ra khi toàn bộ kiểm tra thành công **(S18–S29)**.
- Chặn chuyển đổi thập phân bằng `x > (100 - d) / 10`, kiểm thử bộ phân tích độc lập không cần I/O, tái cấu trúc từng bước dưới bộ kiểm thử hồi quy, và đảm bảo `std::string_view` không bao giờ sống lâu hơn chủ sở hữu **(S30–S42)**.

## Câu hỏi ôn tập

1. Vì sao `s.substr(0, p) << " / " << s.substr(p + 1)` in ra `"CS101 / CS101"` khi `s = "CS101"` và `p = s.find(':')`?
2. Khi trộn `std::cin >> count;` và `std::getline(std::cin, name);`, lỗi gì xảy ra nếu không dọn bộ đệm nhập, và `std::getline` có thể gặp hai tình huống rỗng/thiếu khác nhau nào?
3. Vì sao phải viết `std::isdigit(static_cast<unsigned char>(c))` thay vì `std::isdigit(c)`, và vì sao `std::string{"á"}.size()` bằng `2` trong UTF-8?
4. Lần vết `void bump(int& x, int& y) { ++x; y += x; }` cho `bump(a, b)` (ban đầu là `2, 2`) và `bump(c, c)` (ban đầu là `2`), đồng thời phát biểu một tiền điều kiện chống aliasing.
5. Chứng minh điều kiện chặn trước phép nhân khi phân tích chuỗi chữ số ASCII vào khoảng $[0, 100]$ và giải thích vì sao chỉ kiểm tra `x > 10` bị sai với `"101"`.
6. Vì sao hàm `std::string_view bad()` trả về một `std::string` cục bộ bị lỗi, và vì sao một `std::string_view` quan sát thấy `owner[0] = 'b'` trong khi bản sao `std::string` vẫn in `"cat"`?

> [!question]- Đáp án ngắn
> 1. `find(':')` trả về `std::string::npos`, một giá trị không dấu toàn bit `1`; `s.substr(0, npos)` kẹp về `"CS101"`, còn `p + 1` quay vòng về `0`, khiến `s.substr(p + 1)` lấy `s.substr(0)` = `"CS101"` **(S3, S10–S11)**.
> 2. `operator>>` để lại ký tự xuống dòng `'\n'` trong luồng nên `std::getline` đọc thành dòng rỗng. Phân biệt rõ: `std::getline` trả về `false` nghĩa là EOF/lỗi luồng (thiếu dòng), còn thành công với `name.empty()` nghĩa là dòng rỗng **(S8–S9)**.
> 3. Byte ngoài ASCII trong `char` có dấu trở thành số nguyên âm khác `EOF`, gây hành vi không xác định trong `<cctype>` **(S14)**. Trong UTF-8, `'á'` dùng hai byte (`0xC3 0xA1`), và `size()` đếm số byte `char` chứ không đếm chữ cái hiển thị **(S15)**.
> 4. `bump(a, b)` in `3 5`; `bump(c, c)` in `6` vì `x` và `y` cùng trỏ tới `c`, nên `++x` nâng `c` lên `3` rồi `y += x` tính $3 + 3 = 6$. Tiền điều kiện: `&x != &y` **(S22)**.
> 5. Yêu cầu $10x + d \le 100$ cho điều kiện chặn `x > (100 - d) / 10`. Chỉ kiểm tra `x > 10` sẽ để `"101"` đi qua tại bước `x = 10, d = 1` và gán `x = 101` trước khi thất bại **(S31–S32)**.
> 6. Biến cục bộ `s` bị hủy khi `bad()` kết thúc, khiến `std::string_view` không sở hữu bị treo **(S36)**. Bản sao `std::string` sở hữu ảnh chụp riêng (`"cat"`), còn `view` trỏ vào vùng đệm của `owner` nên nhìn thấy thay đổi (`"bat"`) **(S37)**.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic5_Updated.pdf`, slide 1–43 (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf`, §5 và §7.
- Giáo trình (đề cương §7): Stephen Prata, *C++ Primer Plus*, SAMS; Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

---

Bài trước: [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Chủ đề 4]] | Mục lục môn học: [[vi/Courses/CS160/index|CS160]]
