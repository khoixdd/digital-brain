---
title: Chủ đề 5 — Chuỗi ký tự, Hàm và Hợp đồng giao diện (Strings, Functions, and Contracts)
note_id: programming-and-algorithms-strings-functions-and-contracts
lang: vi
type: article
order: 105
sources:
  - "Programming: topic 5, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 6ff8ae8e5654
tags:
  - programming-and-algorithms
  - strings
  - functions
  - contracts
  - string-view
  - parsing
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 5, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi lại [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]] nhưng dùng `std::string`; hãy đọc bài đó trước.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Dữ liệu nhập thật là văn bản, và văn bản thì lộn xộn: thiếu dấu phân cách, một trường bị trống, `8x` ở chỗ lẽ ra là một con số. Chủ đề này dùng lớp `std::string` của C++ để đọc và tách dòng một cách an toàn, rồi biến đoạn code đó thành **các hàm có hợp đồng rõ ràng**: hàm cần gì từ nơi gọi, hứa hẹn gì khi trả về, và làm gì khi dữ liệu nhập sai.

Câu đố mở đầu (S3): với `s = "CS101"`, chuỗi không có dấu hai chấm,

```cpp
std::string s="CS101";
auto p=s.find(':');
std::cout << s.substr(0,p) << " / "
  << s.substr(p+1);
```

in ra `CS101 / CS101`. `find` trả về giá trị đặc biệt `npos` (giá trị `size_t` lớn nhất); `substr(0, npos)` là cả chuỗi, và `npos + 1` quay vòng thành **0**, nên "trường bên phải" cũng là cả chuỗi. Kết quả trông hợp lý nhưng vi phạm định dạng; **phải kiểm tra `p` trước khi tính `p + 1`**.

Mục tiêu học tập (S2): đọc trọn văn bản và dùng các thao tác chuỗi an toàn; đặc tả một bộ phân tích (parser) cho một định dạng bản ghi đơn giản; viết các hàm có đầu vào và kết quả rõ ràng; kiểm thử điều kiện tiên quyết, dữ liệu không hợp lệ và các trường hợp biên. Chương trình (S4): thao tác chuỗi và nhập liệu; phân tích và bài thực hành đầu tiên; hàm và hợp đồng; tái cấu trúc bộ phân tích và bài thực hành thứ hai; ôn tập.

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]] (hàm, truyền tham trị/tham chiếu, chuỗi C).

## 1. Chuỗi và nhập liệu

### 1.1 `std::string` là một dãy ký tự

`std::string` **sở hữu** một dãy `char` có độ dài thay đổi; `size()` cho số phần tử `char`; truy cập theo chỉ số vẫn cần chỉ số **hợp lệ** (S5):

```cpp
std::string s="FIT";
std::cout << s.size() << " " << s[1];   // 3 I  (valid indices: 0, 1, 2)
```

**Chuỗi rỗng** có kích thước 0; `front()` và `back()` cần chuỗi khác rỗng; hãy kiểm tra `empty()` trước khi đọc một ký tự (S6):

```cpp
std::string s;
if (!s.empty()) std::cout << s[0];
```

Duyệt bằng **chỉ số** khi cần vị trí, hoặc bằng **range-for** khi chỉ cần giá trị (S7). Để báo **vị trí** của một chỗ khớp, hãy dùng dạng chỉ số.

### 1.2 `>>` và `getline`

`>>` đọc một **từ (token)** và dừng ở khoảng trắng; `getline` đọc **cả dòng** tới ký tự xuống dòng. Dùng lẫn hai cách cần xử lý **ký tự xuống dòng còn sót** mà `>>` để lại (S8):

```cpp
std::string name;
std::getline(std::cin, name);   // keeps spaces: "Ho Chi Minh City"
```

Một dòng có thể **rỗng, thiếu hay sai định dạng**; hãy quy định khoảng trắng nào được chấp nhận và việc hết dữ liệu nhập được báo hiệu thế nào (S9).

### 1.3 `find`, `npos` và `substr`

`find` trả về một **vị trí** khi tìm thấy, và giá trị canh **`std::string::npos`** khi không có; **hãy kiểm tra trước khi cắt chuỗi** (S10):

```cpp
auto p=s.find(":");
if (p!=std::string::npos) { /* found */ }
```

`substr(pos, count)` nhận **vị trí bắt đầu và độ dài**. Với dấu phân cách ở p, trường bên trái là `[0, p)` và trường bên phải bắt đầu ở `p + 1` (S11):

```cpp
std::string left=s.substr(0,p);
std::string right=s.substr(p+1);
```

> [!question]- Tự kiểm tra (S10–S11)
> - `"A:B".find(":")` là **1**; `"AB".find(":")` là **npos**.
> - Với `s = "CS101:87"`: p = 5, `left = "CS101"`, `right = "87"`.

### 1.4 Bài thực hành 1: phân tích một dòng điểm

Định dạng `ID:score`, như `CS101:87`. Core: tách các trường và kiểm tra cả hai đều khác rỗng. Explore: từ chối nhiều dấu phân cách và điểm có ký tự không phải chữ số; báo lỗi rõ ràng (S12). Kiểm thử (S13): `CS101:87` hợp lệ; `CS101:` thiếu điểm; `:87` thiếu ID; `CS101:8x` và `CS101:8:7` sai định dạng.

### 1.5 Ký tự, byte và định dạng

- Dùng các hàm `<cctype>` sau khi chuyển sang `unsigned char`: `std::isdigit(static_cast<unsigned char>(c))`. Truyền một `char` **âm** (có thể xảy ra với các byte lớn hơn 127 khi `char` có dấu) là hành vi không xác định (S14).
- `std::string` lưu **byte**; một chữ cái tiếng Việt có thể chiếm nhiều byte UTF-8, nên `size()` không nhất thiết bằng số ký tự nhìn thấy (`"á"` có kích thước 2) (S15).
- **Ghi định dạng được hỗ trợ vào hợp đồng** (S16). Tách ở mọi dấu phẩy chỉ đúng khi các trường không bao giờ chứa dấu phẩy; một trường CSV nằm trong dấu nháy và chứa dấu phẩy bên trong, như dòng thứ hai trên slide, sẽ làm hỏng cách tách ngây thơ đó.

## 2. Hàm và hợp đồng

### 2.1 Một hàm gánh một trách nhiệm

Bộ phân tích biến một dòng thành **hoặc một bản ghi hợp lệ, hoặc một lỗi**; hãy tách việc kiểm tra khỏi việc in ra (S17):

```cpp
bool parseScore(const std::string& line, std::string& id, int& score);
```

Một hàm có **tham số, kết quả và một hợp đồng về hành vi**; mỗi hàm nên làm một việc nhất quán, và một cái tên rõ ràng giúp đỡ phải giải thích (S18). Khai báo, định nghĩa, gọi hàm (S19):

```cpp
int square(int x); //declare >>> func prototype
int main(){ return square(4); }
int square(int x){ return x*x; }
```

`main` trả về **16**.

### 2.2 Tham trị, tham chiếu và tham chiếu hằng

```cpp
void addOne(int x){ ++x; }     // by value: the caller's a stays 5   (S20)
void addOne(int& x){ ++x; }    // by reference: the caller's a becomes 6   (S21)
```

Một **tham chiếu** là một **bí danh (alias)**, nên hai tham số tham chiếu có thể cùng chỉ **một** đối tượng (S22):

```cpp
void bump(int& x,int& y){ ++x; y+=x; }
int a=2,b=2; bump(a,b);
std::cout << a << " " << b << "\n";
int c=2; bump(c,c);
std::cout << c;
```

> [!question]- Tự kiểm tra (S22)
> Kết quả: `3 5`, rồi `6`. Trong `bump(a, b)`: a thành 3, rồi b = 2 + 3 = 5. Trong `bump(c, c)`, x và y **đều là** c: c thành 3, rồi c += c cho ra 6. Một hợp đồng làm hai tham số độc lập: "x và y phải chỉ hai đối tượng khác nhau" (một điều kiện tiên quyết).

**`const std::string&`** tránh sao chép một chuỗi lớn và **cấm thay đổi** thông qua tham số; nơi gọi vẫn sở hữu chuỗi (S23):

```cpp
bool hasColon(const std::string& text) {
  return text.find(":")!=std::string::npos;
}
```

Nó đáng tin hơn vì chính chữ ký hàm đã hứa không đổi văn bản của nơi gọi.

### 2.3 Điều kiện tiên quyết, điều kiện sau và hàm thuần

- **Điều kiện tiên quyết (precondition)** nói nơi gọi phải cung cấp gì; **điều kiện sau (postcondition)** nói một lần gọi thành công bảo đảm điều gì; cách xử lý dữ liệu không hợp lệ là một phần của giao diện (S24). Với `int firstIndex(const int a[], int n, int x);`: n ≥ 0, `a` trỏ tới ít nhất n phần tử hợp lệ; trả về chỉ số đầu tiên của x, hoặc −1 nếu không có.
- Một hàm **thuần (pure)** chỉ phụ thuộc vào đầu vào và không có tác dụng phụ nhìn thấy được, nên cùng đầu vào luôn cho cùng kết quả; nó dễ kiểm thử (S25):

```cpp
int clampScore(int x){
  if (x<0) return 0;
  if (x>100) return 100;
  return x;
}
```

Kiểm thử ở các biên (S25): −1 → 0, 0 → 0, 100 → 100, 101 → 100.

### 2.4 Giá trị trả về, tham số đầu ra, chia nhỏ chương trình

Một kết quả thì đọc rõ nhất dưới dạng **giá trị trả về**; nhiều kết quả có thể dùng **tham số đầu ra (output parameter)** có ghi chú rõ; **đừng thay đổi tham số đầu ra khi việc kiểm tra thất bại** (S26). Chia công việc thành **đọc, phân tích, kiểm tra, tính toán, hiển thị**, để có thể kiểm thử việc phân tích mà không cần nhập từ bàn phím; chỉ bộ phân tích mới nên biết chính xác định dạng dữ liệu nhập (S27).

## 3. Một bộ phân tích dùng lại được

### 3.1 Bài thực hành 2: `parseScore`

Core: từ chối thiếu dấu hai chấm, trường rỗng và điểm ngoài phạm vi. Explore: từ chối dấu hai chấm thừa và ký tự không phải chữ số **trước khi** chuyển đổi. Nơi gọi in ra các bản ghi được chấp nhận hoặc thông báo lỗi (S28). Phác thảo (S29): tách các trường ứng viên vào các biến **cục bộ**, kiểm tra mọi thứ, và **chỉ ghi vào tham số đầu ra khi thành công**, điều này làm hành vi khi thất bại trở nên đơn giản: thất bại thì không gì bị thay đổi.

```cpp
bool parseScore(const std::string& line,
                std::string& id, int& score) {
  // local parse and validation
  // commit outputs only on success
}
```

### 3.2 Chuyển văn bản thành số

`std::stoi` có thể **ném ngoại lệ** khi dữ liệu sai định dạng hay ngoài phạm vi, và nó có thể chấp nhận một **tiền tố hợp lệ** trừ khi bạn kiểm tra nó đã dùng bao nhiêu ký tự (S30):

```cpp
std::size_t used=0;
int x=std::stoi(token, &used);
if (used!=token.size()) { /* reject */ }
```

Với `"8x"`, `stoi` trả về 8 với `used = 1`, nên phép kiểm tra từ chối nó. Một vòng lặp chữ số tự viết là lựa chọn khác (S31). Để giữ giá trị trong [0, 100], hãy kiểm tra **trước khi** tính `x*10 + d`:

```cpp
int x=0;
for (char c : token) {
  int d=c-'0';
  if (x > (100 - d) / 10) return false;   // the missing bound
  x=x*10+d;
}
```

> [!question]- Tự kiểm tra (S31–S32)
> **Vì sao cận này đúng**: `x*10 + d ≤ 100` khi và chỉ khi `x ≤ (100 − d)/10` (chia nguyên). Vì vậy bất biến "x là giá trị của các chữ số đã đọc, 0 ≤ x ≤ 100" được giữ, và không thể có tràn số.
>
> Kiểm thử: `100` thành công; `101` thất bại (ở chữ số cuối, x = 10 > (100 − 1)/10 = 9) **trước khi** gán gì vào tham số đầu ra; một chuỗi một triệu chữ số 9 thất bại ở chữ số thứ ba, không tràn số. `000100` được chấp nhận là 100 theo ngữ pháp "chỉ gồm chữ số"; chỉ từ chối nó nếu ngữ pháp của bạn cấm số 0 ở đầu.

### 3.3 Kiểm thử và tái cấu trúc

Gọi bộ phân tích **trực tiếp** với dữ liệu viết sẵn và kiểm tra cả giá trị trả về lẫn các tham số đầu ra (S33). Nếu khi thất bại hàm hứa không đổi tham số đầu ra, thì sau `parseScore("bad", id, score)` với `id = "keep"` và `score = 42`, hãy khẳng định kết quả là false **và** id vẫn là "keep", score vẫn là 42. Để tái cấu trúc an toàn: ghi lại các kiểm thử cho chương trình hiện có, tách từng hàm một, và chạy lại cùng bộ kiểm thử sau mỗi thay đổi (S34).

### 3.4 Byte và vòng đời (phần đào sâu tùy chọn)

- `find` và `substr` làm việc với vị trí **byte**; tìm một ký tự phân cách ASCII như `:` vẫn an toàn kể cả với văn bản UTF-8, nhưng đếm các chữ cái nhìn thấy thì không (S35).
- `std::string_view` tham chiếu tới văn bản **mà không sở hữu nó**. Trả về một view của một chuỗi cục bộ sẽ **treo (dangle)**, vì chuỗi đó bị hủy khi hàm trả về (S36).
- Một **view nhìn thấy thay đổi**, một **bản sao giữ ảnh chụp**: sau `owner[0] = 'b'`, `copy` vẫn là `cat` còn `view` hiện ra `bat` (S37).
- Truyền một chuỗi dài **theo tham trị** sẽ sao chép các ký tự của nó; `const&` tránh việc sao chép khi chỉ đọc. Chỉ đo hiệu năng sau khi code đã đúng và rõ ràng (S38).

## 4. Ôn tập

Dự án nhỏ (S39): một chương trình làm sạch bản ghi môn học, đọc các dòng theo định dạng `ID:score`, kiểm tra mỗi dòng bằng một hàm, tính số bản ghi được chấp nhận và điểm trung bình, và báo các dòng bị từ chối kèm lý do. Danh sách rà soát (S40): mỗi hàm trợ giúp có một hợp đồng; chuỗi được đọc theo đúng quy tắc khoảng trắng mong muốn; chuỗi rỗng và số sai định dạng không lọt qua được phần kiểm tra; các khẳng định về Unicode chỉ giới hạn ở hành vi theo byte.

> [!question]- Phiếu kết thúc buổi học (S41)
> 1. **`getline` và `>>`**: `getline` đọc cả dòng kể cả khoảng trắng; `>>` dừng ở khoảng trắng.
> 2. **`find` khi không tìm thấy**: `std::string::npos`.
> 3. **Tham trị và tham chiếu**: một bản sao không đổi được biến của nơi gọi, và một bí danh thì đổi được.
> 4. **Một kiểm thử cho dữ liệu số chỉ đúng một phần**: `CS101:8x` phải bị từ chối.

Tổng hợp (S42): tách bước phân tích ra khỏi một hàm làm đủ mọi việc, giữ nguyên kết quả in ra; chứng minh bằng cách chạy cùng bộ kiểm thử trước và sau. Tiếp theo: mảng có kích thước lúc chạy và quyền sở hữu (S43).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **`find` trả về `npos` khi không có**; vì sao phải kiểm tra `p` trước `p + 1` (S3, S10).
> - **`substr(pos, count)`**: trường trái `[0, p)` và trường phải từ `p + 1` (S11).
> - **`>>` và `getline`**, và ký tự xuống dòng còn sót (S8).
> - **Lần vết các lời gọi tham trị, tham chiếu và bí danh** như `bump(c, c)` (S20–S22).
> - **Viết một hợp đồng**: điều kiện tiên quyết, điều kiện sau, hành vi khi dữ liệu không hợp lệ (S24, S26, S29).
> - **Kiểm tra trước khi chuyển đổi**; `stoi` và phép kiểm tra `used`; cận `x > (100 − d)/10` (S30–S32).
> - **`const std::string&`** so với truyền tham trị và tham chiếu không hằng (S23, S38).
> - **`size()` đếm byte**, không phải chữ cái nhìn thấy (S15).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"`find` trả về −1 khi không có."** Nó trả về `npos`, một giá trị không dấu rất lớn (S10).
- **"`npos + 1` nằm ngoài phạm vi."** Nó quay vòng thành 0 (S3).
- **"`stoi("8x")` thất bại."** Nó trả về 8 trừ khi bạn kiểm tra `used` (S30).
- **"Tham số tham chiếu là một biến riêng."** Hai tham số tham chiếu có thể là cùng một đối tượng (S22).
- **"Khi thất bại, kết quả dở dang cũng được."** Chỉ ghi kết quả khi thành công (S26, S29).
- **"Một `string_view` giữ cho văn bản còn sống."** Nó không sở hữu văn bản (S36–S37).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| `std::string` | `size()`, chỉ số hợp lệ, `empty()` | S5–S7 |
| Đọc | `>>` một từ; `getline` cả dòng | S8–S9 |
| Tìm kiếm | `find` → vị trí hoặc `npos`; kiểm tra trước | S3, S10 |
| Tách chuỗi | `substr(0, p)` và `substr(p + 1)` | S11 |
| Ký tự | `isdigit((unsigned char)c)`; byte và chữ cái | S14–S15 |
| Hợp đồng | điều kiện tiên quyết, điều kiện sau, cách xử lý dữ liệu sai | S17–S18, S24 |
| Tham số | tham trị, tham chiếu (bí danh), `const&` | S20–S23 |
| Hàm thuần | cùng đầu vào, cùng kết quả; dễ kiểm thử | S25 |
| Tham số đầu ra | chỉ ghi khi thành công | S26, S29 |
| Chuyển đổi | `stoi` + `used`; vòng lặp tự viết có cận | S30–S32 |
| Kiểm thử | gọi hàm trực tiếp; tái cấu trúc với cùng bộ kiểm thử | S33–S34 |
| `string_view` | không sở hữu; có thể treo; thấy được thay đổi | S36–S37 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **`std::string`** | lớp chuỗi của C++; sở hữu các ký tự của nó và tự lớn lên khi cần |
| **`npos`** | giá trị `find` trả về khi không tìm thấy gì |
| **token** (từ) | một mẩu dữ liệu nhập nằm giữa các khoảng trắng |
| **parser** (bộ phân tích) | hàm biến văn bản thành dữ liệu có cấu trúc, hoặc báo lỗi |
| **contract** (hợp đồng) | những gì một hàm đòi hỏi và những gì nó bảo đảm |
| **precondition / postcondition** (điều kiện tiên quyết / điều kiện sau) | điều phải đúng trước lời gọi / điều đúng sau một lời gọi thành công |
| **pure function** (hàm thuần) | hàm có kết quả chỉ phụ thuộc vào đầu vào, không có tác dụng phụ |
| **output parameter** (tham số đầu ra) | tham số tham chiếu mà qua đó hàm trả về một kết quả |
| **alias** (bí danh) | một tên khác cho cùng một đối tượng |
| **`string_view`** | một cái nhìn không sở hữu vào các ký tự được lưu ở nơi khác |

## Câu hỏi ôn tập

1. Chương trình mở đầu (S3) in ra gì, và vì sao điều đó sai?
2. `"A:B".find(":")` và `"AB".find(":")` trả về gì?
3. Tách `"CS101:87"` bằng `find` và `substr`.
4. Khi nào nên dùng `getline` thay vì `>>`?
5. `bump(c, c)` làm gì khi c bằng 2?
6. Vì sao `const std::string&` là kiểu tham số tốt cho một chuỗi chỉ đọc?
7. `parseScore` nên làm gì với các tham số đầu ra khi dữ liệu không hợp lệ?
8. Làm sao phát hiện `stoi` chỉ dùng một phần của token?
9. Trả về một `string_view` của một chuỗi cục bộ thì sai ở đâu?

> [!question]- Đáp án ngắn
> 1. `CS101 / CS101`: `p` là `npos` và `p + 1` quay vòng thành 0 (S3).
> 2. 1 và `npos` (S10).
> 3. p = 5; `substr(0, 5)` = `CS101`, `substr(6)` = `87` (S11).
> 4. Khi dữ liệu nhập có thể chứa khoảng trắng, như một họ tên đầy đủ (S8).
> 5. c thành 3, rồi 6 (S22).
> 6. Không sao chép, và hàm không thể sửa chuỗi của nơi gọi (S23).
> 7. Giữ nguyên chúng và trả về false (S26, S29).
> 8. Truyền `&used` và kiểm tra `used == token.size()` (S30).
> 9. Chuỗi cục bộ bị hủy khi hàm trả về; view khi đó tham chiếu tới vùng nhớ đã giải phóng (S36).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 5, updated (local source)` (*Topic 5 · Text processing, decomposition, and contracts*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*; Walter Savitch, *Absolute C++*, 6th ed. (đề cương §7).

Bài trước: [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Chủ đề 4]] · Bài sau: [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
