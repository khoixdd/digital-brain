---
title: Chủ đề 2 — Quyết định, Logic Boolean, Quy tắc chính sách và Kiểm thử (Decisions, Boolean Logic, Policy Rules, and Tests)
note_id: programming-and-algorithms-decisions-and-boolean-logic
lang: vi
type: article
order: 102
sources:
  - "Programming: topic 2, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 ("Branching Statements and Logical Operators"); Walter Savitch, Absolute C++, 6th ed., Chapter 2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: b6bb00057da3
tags:
  - programming-and-algorithms
  - boolean-logic
  - conditionals
  - testing
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 2, updated (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide (đáp án cho các câu hỏi trên lớp, lần vết, chương trình). Các khối **Tìm hiểu thêm (Going further)** là tùy chọn.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; mọi bảng chân trị đều do chương trình tạo ra.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

[[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1]] đã dạy cú pháp của `if`, `else` và `switch`. Chủ đề này nói về việc viết **điều kiện** cho đúng. Quy định ngoài đời ("học bổng cho người có hạnh kiểm tốt và hoặc điểm cao hoặc có giải thưởng") được viết bằng lời, mà lời thì thường mơ hồ. Một chương trình đã chạy qua mọi dòng trong các lần kiểm thử vẫn có thể sai.

Slide mở đầu đúng bằng điều đó (S3). Hàm này phải trả về true khi A đúng và B hoặc C đúng:

```cpp
bool grant(bool A,bool B,bool C){
  if(A && (B || C)) return true;
  return false;
}
```

Hai lần kiểm thử, (A, B, C) = (1, 1, 0) và (0, 0, 0), chạy qua **cả hai** dòng `return`. Thế nhưng một phiên bản viết nhầm thành `A && B` cũng vượt qua cả hai. Lần kiểm thử thứ ba nào làm lộ ra lỗi? Đọc hết mục 3, bạn sẽ trả lời được.

Mỗi phần có mức **Core** (cài đặt một quyết định hoàn chỉnh) và mức **Explore** (chứng minh độ phủ và tính tương đương) (S1). Mục tiêu học tập (S2): chuyển yêu cầu thành điều kiện tường minh; lần vết các nhánh, độ ưu tiên và phép tính ngắn mạch; xây bảng quyết định phủ các trường hợp biên; giải thích hai cách cài đặt có cho cùng kết quả với mọi dữ liệu vào hay không.

Chủ đề đi theo chương trình (S4):

1. điều kiện và lần vết các nhánh (S5–S13);
2. một quy định và bài thực hành cốt lõi (S14–S19);
3. bảng quyết định và kiểm thử (S20–S25);
4. tính tương đương và cài đặt vững chắc (S26–S38);
5. ôn tập và phiếu kết thúc buổi học (S39–S43).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1]] (`if`, `else if`) và [[vi/Library/programming-and-algorithms/values-types-and-representation|Chủ đề 1]] (kiểu, kiểm tra dữ liệu nhập).

## 1. Điều kiện và lần vết các nhánh

### 1.1 Một quyết định là một đặc tả

Quy định viết bằng ngôn ngữ tự nhiên có thể **thiếu sót hoặc mâu thuẫn** (S5). Trước khi code, hãy xác định **dữ liệu vào nào hợp lệ** và **mỗi trường hợp phải cho kết quả gì**. Một lần kiểm thử không thể quyết định thay bạn một quy định chưa được nói ra (S5).

> [!question]- Tự kiểm tra (thảo luận trên lớp, S5)
> Một quy định ghi "GPA cao **hoặc** có giải thưởng". Nếu sinh viên có **cả hai** thì sao?
>
> **Đáp án.** Trong lời nói hằng ngày, "hoặc" đôi khi nghĩa là "cái này hay cái kia nhưng không phải cả hai". Trong chương trình, `||` nghĩa là **ít nhất một**, nên sinh viên có cả hai vẫn đủ điều kiện. Nếu quy định muốn nói khác đi, nó phải ghi rõ: lập trình viên nên hỏi, không nên đoán.

### 1.2 Phép so sánh và các nhánh

`==` **so sánh** giá trị; `=` **gán** một giá trị mới. `<`, `<=`, `>` và `>=` xác định **các biên**. Một phép so sánh cho ra một `bool` (S6):

```cpp
int age = 18;
std::cout << (age >= 18);   // prints 1 (true); with age = 17 it prints 0 (false)
```

`if` chọn một nhánh khi điều kiện đúng; `else` xử lý các trường hợp còn lại; **ngoặc nhọn** làm rõ phạm vi (S7):

```cpp
if (score >= 50) {
  std::cout << "pass";
} else {
  std::cout << "retry";
}
```

### 1.3 Kiểm thử tại biên

Quy định: đậu nếu điểm ≥ 50. Hãy kiểm thử **49, 50 và 51** (S8).

> [!question]- Tự kiểm tra (trên lớp, S8)
> Chuyện gì sai nếu lập trình viên viết `> 50`?
>
> **Đáp án.** Mong đợi: 49 → retry, 50 → pass, 51 → pass. Với `> 50`, điểm **50** cho "retry". Chỉ một lần kiểm thử **đúng tại biên** mới bắt được lỗi này; 49 và 51 cho kết quả như nhau ở cả hai phiên bản.

### 1.4 Toán tử logic và độ ưu tiên

- `&&` (và) cần **cả hai** điều kiện; `||` (hoặc) cần **ít nhất một**; `!` (phủ định) **đảo ngược** giá trị (S9).

```cpp
bool eligible = gpa >= 8.5 && conductGood;
```

> [!question]- Tự kiểm tra (trên lớp, S9): bảng chân trị cho hai đầu vào
> | a | b | `a && b` | `a \|\| b` | `!a` |
> | --- | --- | --- | --- | --- |
> | false | false | false | false | true |
> | false | true | false | true | true |
> | true | false | false | true | false |
> | true | true | true | true | false |

`&&` **gắn chặt hơn** `||`, giống như `*` gắn chặt hơn `+` (S10). Dấu ngoặc nên **thể hiện cách nhóm của quy định**; đừng bao giờ trông chờ người đọc nhớ các quy tắc ưu tiên (S10).

```cpp
bool ok = award || gpa >= 9 && conductGood;
```

> [!question]- Tự kiểm tra (trên lớp, S10)
> So sánh với `(award || gpa >= 9) && conductGood`.
>
> **Đáp án.** Biểu thức đầu nghĩa là `award || (gpa >= 9 && conductGood)`. Hai biểu thức khác nhau khi **có giải thưởng và hạnh kiểm không tốt**: biểu thức đầu cho true, biểu thức sau cho false. (Đã kiểm tra cả 8 tổ hợp: chỉ có hai tổ hợp này khác nhau.) Cái nào đúng tùy vào quy định, vì vậy phải viết rõ dấu ngoặc.

### 1.5 Phép tính ngắn mạch

C++ tính `&&` và `||` **từ trái sang phải và dừng ngay khi đã biết kết quả** (S11):

- với `&&`, vế phải **bị bỏ qua nếu vế trái sai**;
- với `||`, vế phải **bị bỏ qua nếu vế trái đúng**.

Hãy dùng điều này để **canh giữ** một phép toán cần điều kiện tiên quyết (S11):

```cpp
if (denominator != 0 && numerator / denominator > 2) {
  // safe division here
}
```

**Thứ tự là quan trọng** (S12). Hai biểu thức dưới đây trông tương đương khi n ≠ 0, nhưng với n = 0 chỉ biểu thức đầu bảo vệ được phép chia:

```cpp
bool safe=(n!=0 && total/n>2);
// Do not evaluate this for n==0:
bool unsafe=(total/n>2 && n!=0);
```

> [!question]- Tự kiểm tra (trên lớp, S12)
> Biểu thức thứ hai thế nào khi `n` bằng 0?
>
> **Đáp án.** Nó chia cho 0 **trước khi** kiểm tra `n != 0`. Chia số nguyên cho 0 là hành vi không xác định (Chủ đề 1); thường thì chương trình bị crash. Luôn đặt phép kiểm tra hợp lệ **trước** phép toán mà nó canh giữ.

### 1.6 Phép gán bên trong điều kiện

Một phép gán có thể xuất hiện ở chỗ cần một `bool` (S13):

```cpp
int x = 1;
if (x = 0) { /* ... */ }
```

> [!question]- Tự kiểm tra (trên lớp, S13)
> Nhánh nào chạy, và `x` bằng bao nhiêu sau đó?
>
> **Đáp án.** `x = 0` lưu 0 vào `x`, và giá trị của phép gán, 0, nghĩa là sai: thân `if` **bị bỏ qua** (nhánh `else`, nếu có, sẽ chạy), và `x` giờ là **0**. Trình biên dịch cảnh báo ("suggest parentheses around assignment used as truth value"). Hãy dùng `==` để so sánh (S13).

## 2. Một quy định và bài thực hành cốt lõi

### 2.1 Quy định học bổng

Trao học bổng khi **hạnh kiểm tốt VÀ hoặc** GPA ≥ 9.0, **HOẶC** có giải quốc gia và GPA ≥ 8.0. Người nộp đơn **bị kỷ luật thì không đủ điều kiện** (S14).

Đặt tên cho từng phần (S15): C = hạnh kiểm tốt; D = bị kỷ luật; G = GPA ≥ 9; A = có giải và GPA ≥ 8. Khi đó

$$
\text{Eligible} = C \land \lnot D \land (G \lor A)
$$

```cpp
bool eligible = conductGood && !discipline &&
                (gpa >= 9.0 || (nationalAward && gpa >= 8.0));
```

> [!question]- Tự kiểm tra (trên lớp, S15)
> Kiểm tra GPA 8.0 **có** giải, và GPA 9.0 **không có** giải (cả hai đều hạnh kiểm tốt và không bị kỷ luật).
>
> **Đáp án.** Cả hai đều đủ điều kiện. 8.0 có giải: `gpa >= 9.0` sai, nhưng `nationalAward && gpa >= 8.0` đúng. 9.0 không có giải: `gpa >= 9.0` đúng. Cả hai giá trị biên đều được tính vì quy định ghi **≥**.

### 2.2 Bài thực hành cốt lõi: cài đặt quy định

Nhập GPA, cờ hạnh kiểm, cờ kỷ luật và cờ giải thưởng. **Kiểm tra GPA nằm trong [0, 10]**. In `Eligible`, `Ineligible` hoặc `Invalid input` (S16). Viết bốn trường hợp kiểm thử **trước khi** viết điều kiện. Các trường hợp rà soát (S17):

- GPA 7.99 có giải → không đủ điều kiện;
- GPA 8.00 có giải → có thể đủ điều kiện;
- GPA 9.00 không có giải → có thể đủ điều kiện;
- kỷ luật loại **mọi** người nộp đơn.

Hai quy tắc thiết kế cho code (S18–S19):

- **Thứ tự các nhánh là quan trọng**: một nhánh rộng có thể che mất một nhánh hẹp hơn. Đặt **các phép kiểm tra dữ liệu không hợp lệ trước** các phép kiểm tra điều kiện, và dùng chuỗi `else if` khi các loại loại trừ lẫn nhau (S18).
- **Đặt tên cho các quyết định trung gian quan trọng** và giữ một quyết định cuối cùng dễ thấy (S19):

```cpp
bool hasAcademicRoute = gpa >= 9.0 ||
                        (nationalAward && gpa >= 8.0);
bool eligible = valid && conductGood &&
                !discipline && hasAcademicRoute;
```

Tính hợp lệ của dữ liệu nhập là một **quyết định riêng** (S29): việc đọc có thể thất bại trước khi bất kỳ quy tắc nào được áp dụng; hãy từ chối GPA không thể có và các cờ không phải 0 hay 1; đừng bao giờ để một giá trị khởi tạo mặc định âm thầm được tính như câu trả lời của người dùng.

> [!example]- Bổ sung — Một lời giải, kèm các trường hợp kiểm thử (hãy tự làm trước!)
> ```cpp
> #include <iostream>
>
> int main() {
>     double gpa{};
>     int c{}, d{}, a{};               // conduct good? discipline? national award? (1 or 0)
>     std::cout << "GPA, conduct(1/0), discipline(1/0), award(1/0): ";
>     if (!(std::cin >> gpa >> c >> d >> a)) {
>         std::cout << "Invalid input\n";
>         return 1;
>     }
>     bool flagsOk = (c == 0 || c == 1) && (d == 0 || d == 1) && (a == 0 || a == 1);
>     if (gpa < 0 || gpa > 10 || !flagsOk) {          // invalid input first
>         std::cout << "Invalid input\n";
>         return 1;
>     }
>     bool conductGood = (c == 1), discipline = (d == 1), nationalAward = (a == 1);
>
>     bool hasAcademicRoute = gpa >= 9.0 || (nationalAward && gpa >= 8.0);
>     bool eligible = conductGood && !discipline && hasAcademicRoute;
>
>     if (eligible) std::cout << "Eligible\n";
>     else          std::cout << "Ineligible\n";
>     return 0;
> }
> ```
>
> | Dữ liệu (GPA C D A) | Kiểm tra điều gì | Kết quả |
> | --- | --- | --- |
> | `9.0 1 0 0` | đường GPA tại biên | Eligible |
> | `8.0 1 0 1` | đường giải thưởng tại biên | Eligible |
> | `7.99 1 0 1` | ngay dưới đường giải thưởng | Ineligible |
> | `9.5 1 1 1` | kỷ luật loại cả người nộp đơn rất mạnh | Ineligible |
> | `9.5 0 0 0` | bắt buộc hạnh kiểm tốt | Ineligible |
> | `10.5 1 0 0` | GPA ngoài phạm vi | Invalid input |
> | `8.5 1 2 0` | một cờ không phải 0/1 | Invalid input |
> | `abc` | đọc thất bại | Invalid input |
>
> Mọi kết quả đều từ việc chạy chương trình.

## 3. Bảng quyết định và kiểm thử

### 3.1 Bảng quyết định

Trong một **bảng quyết định (decision table)**, các cột là các điều kiện độc lập và các hàng là những tổ hợp được chọn cùng kết quả mong đợi (S20). Bảng làm lộ ra các trường hợp **bị thiếu và chồng chéo** (S20):

| Đường GPA | Đường giải thưởng | Hạnh kiểm | Kỷ luật | Kết quả |
| --- | --- | --- | --- | --- |
| true | false | true | false | yes |
| false | true | true | false | yes |
| true | true | true | true | no |

(S20)

### 3.2 Độ phủ không chỉ là chạy qua mọi dòng

Một bộ kiểm thử có thể **chạy qua mọi dòng** mà không làm lộ ra một **toán tử sai** (S21). Với mỗi điều kiện, hãy tìm một trường hợp mà **đổi điều kiện đó thì kết quả đổi theo**, và kiểm thử các biên **ở cả hai phía** (S21).

> [!question]- Tự kiểm tra (trên lớp, S21)
> Tìm hai trường hợp kiểm thử phân biệt `>= 8` với `> 8`.
>
> **Đáp án.** GPA **8.0** (đủ điều kiện với `>=`, không đủ với `>`) và, để cho thấy phần còn lại của code vẫn đúng, một giá trị ngay dưới như **7.99** (không đủ điều kiện ở cả hai). Giá trị đúng tại ngưỡng mới là giá trị phân biệt được hai toán tử.

### 3.3 Tư duy điều kiện thay đổi

Chọn **các cặp kiểm thử mà chỉ một yếu tố Boolean thay đổi**, rồi xem quyết định chung có đổi theo không (S22). Một số yếu tố bị **che khuất (masked)**: nếu hạnh kiểm không tốt, đổi GPA cũng chẳng thay đổi gì (S22).

> [!question]- Tự kiểm tra (trên lớp, S22)
> Chọn một cặp cho thấy cờ kỷ luật quyết định việc đủ điều kiện.
>
> **Đáp án.** GPA 9.5, hạnh kiểm tốt, không có giải: kỷ luật 0 → Eligible; kỷ luật 1 → Ineligible. Mọi thứ khác giữ nguyên, và kết quả bị lật.

**Thử thách** (S23): với D = A && (B || C), hãy dựng một cặp kiểm thử cho mỗi biến A, B và C, trong đó chỉ biến đó thay đổi và D bị lật. Một bộ bốn trường hợp (S24):

| A | B | C | D | |
| --- | --- | --- | --- | --- |
| 1 | 1 | 0 | 1 | |
| 0 | 1 | 0 | 0 | hàng 1–2: chỉ A đổi |
| 1 | 0 | 0 | 0 | hàng 1–3: chỉ B đổi |
| 1 | 0 | 1 | 1 | hàng 3–4: chỉ C đổi |

(S24) Độ phủ dòng thông thường không thể cho thấy những khác biệt này (S24).

> [!question]- Tự kiểm tra: quay lại câu đố mở đầu (S3)
> Hai trường hợp (1, 1, 0) và (0, 0, 0) không phân biệt được `A && (B || C)` với phiên bản nhầm `A && B`. Trường hợp thứ ba nào làm được?
>
> **Đáp án.** **(1, 0, 1)**: quy tắc đúng cho true (C đúng), phiên bản nhầm cho false. Một chương trình in cả hai phiên bản cho cả 8 đầu vào xác nhận đây là đầu vào **duy nhất** mà chúng khác nhau. Đó chính là cặp "chỉ C đổi" ở slide 24.

**Bài thực hành bảng chân trị** (S25): với các biến Boolean A (giải thưởng), C (hạnh kiểm), D (kỷ luật) và đường GPA cao G, liệt kê các trường hợp hữu ích. Core: phủ mọi đường và mọi điều kiện loại trừ. Explore: dùng càng ít trường hợp càng tốt mà vẫn cho thấy ảnh hưởng của từng điều kiện.

## 4. Tính tương đương và cài đặt vững chắc

### 4.1 Hai quy tắc có như nhau không?

Hai biểu thức này có tương đương với **mọi** dữ liệu vào không (S26)?

```cpp
bool p = good && (highGPA || award);
bool q = (good && highGPA) || award;
```

> [!question]- Tự kiểm tra (trên lớp, S26)
> **Đáp án.** Không. Phản ví dụ: good = false, highGPA = false, award = true. Khi đó p = false (hạnh kiểm không đạt) nhưng q = true (chỉ riêng giải thưởng đã đủ). Một chương trình kiểm tra cả 8 tổ hợp tìm ra hai phản ví dụ, đều có good = false và award = true.

**Định luật De Morgan** cho một cách viết lại có hệ thống (S27): `!(a || b)` là `!a && !b`, và `!(a && b)` là `!a || !b`.

```cpp
bool reject = !conductGood || discipline;
bool accept = conductGood && !discipline;
```

> [!question]- Tự kiểm tra (trên lớp, S27): chứng minh `accept == !reject`
> | conductGood | discipline | reject | accept | !reject |
> | --- | --- | --- | --- | --- |
> | 0 | 0 | 1 | 0 | 0 |
> | 0 | 1 | 1 | 0 | 0 |
> | 1 | 0 | 0 | 1 | 1 |
> | 1 | 1 | 1 | 0 | 0 |
>
> Cột `accept` và cột `!reject` bằng nhau ở mọi hàng, nên chúng tương đương với mọi dữ liệu vào. Đó là một **chứng minh**: bảng liệt kê mọi đầu vào có thể.

### 4.2 Ngưỡng số thực cần một quy định

Phép so sánh GPA giả định một thang điểm và **quy tắc làm tròn** đã được xác định (S28). Một giá trị hiển thị "8.00" có thể đến từ một giá trị lưu trữ hơi nhỏ hơn 8. Quy định phải nói rõ dùng GPA **lưu trữ** hay GPA **đã làm tròn** (S28).

> [!question]- Tự kiểm tra (trên lớp, S28)
> GPA gốc là 7.995 và được hiển thị thành 8.00. Đường giải thưởng (GPA ≥ 8.0) có thỏa không?
>
> **Đáp án.** Không, nếu dùng giá trị lưu trữ: 7.995 < 8.0. Có, nếu quy định ghi "GPA làm tròn tới hai chữ số thập phân". Không đáp án nào sai; điều quan trọng là quy định phải chọn, và code phải làm theo lựa chọn đó một cách tường minh (ví dụ làm tròn trước khi so sánh).

### 4.3 Điều kiện tốn kém và tác dụng phụ

Phép tính ngắn mạch có thể **bỏ qua công việc**: trong `isValid(input) && expensiveCheck(input)`, phép kiểm tra tốn kém được bỏ qua khi dữ liệu không hợp lệ (S30). Nhưng nếu một hàm dùng trong điều kiện **thay đổi thứ gì đó** (một tác dụng phụ, như một biến đếm hay một biến toàn cục), thì thứ tự tính toán trở thành một phần hành vi của chương trình (S30).

> [!question]- Tự kiểm tra (Explore, S30)
> Một hàm kiểm tra quy định (một hàm trả lời có/không) có nên thay đổi trạng thái toàn cục không?
>
> **Đáp án.** Nói chung là không. Nếu có, việc thay đổi đó xảy ra hay không lại phụ thuộc vào phép tính ngắn mạch và thứ tự các điều kiện, khiến code khó suy luận và khó kiểm thử. Hãy giữ các hàm có/không không có tác dụng phụ.

### 4.4 "Tòa án lỗi": code quy định

Code này **cho phép người bị kỷ luật nhưng có giải thưởng** (S31):

```cpp
#include <iostream>
bool ok(bool good, bool award, bool disciplined) {
  return good && !disciplined || award;
}
```

> [!question]- Tự kiểm tra (trên lớp, S31)
> Tìm phản ví dụ nhỏ nhất và sửa lại theo quy định.
>
> **Đáp án.** Vì `&&` gắn chặt hơn, biểu thức này là `(good && !disciplined) || award`: giải thưởng lấn át mọi thứ. `ok(false, true, true)` trả về true cho một người bị kỷ luật và hạnh kiểm không tốt, trong khi quy định ở slide 14 loại mọi người bị kỷ luật và bắt buộc hạnh kiểm tốt. Một phản ví dụ chỉ có một đầu vào đúng: `ok(false, true, false)` cũng trả về true dù hạnh kiểm không tốt. Cách sửa, với `award` đóng vai trò đường học thuật: `return good && !disciplined && award;`, để hạnh kiểm và kỷ luật chặn mọi đường.

### 4.5 Kiểm thử, phản ví dụ và chứng minh

Một **lần kiểm thử thất bại** xác lập lỗi cho một trường hợp; một **bộ kiểm thử vượt qua** cho thêm niềm tin **trong phạm vi nó phủ**; một **chứng minh** cần lập luận trên **mọi** dữ liệu vào được phép (S32).

Một **tính chất (property)** của quy định có thể bắt được lỗi ở biên (S33). Giả sử "GPA cao hơn không bao giờ làm mất điều kiện". Cách cài đặt này có tôn trọng điều đó không?

```cpp
bool eligible(double gpa){
  return gpa>=8.0 && gpa<9.0;
}
```

> [!question]- Tự kiểm tra (trên lớp, S33)
> **Đáp án.** Không. `eligible(8.5)` là true nhưng `eligible(9.0)` là false: tăng GPA lại làm mất điều kiện. Điều kiện thừa `gpa < 9.0` vi phạm tính chất đó; quy tắc mong muốn chỉ là `gpa >= 8.0`.

### 4.6 Bài thực hành 2: quyết định tuyển sinh

- **Suất A**: GPA ≥ 9 **hoặc** có giải quốc gia.
- **Suất B**: GPA ≥ 8 **và** điểm tiếng Anh ≥ 7.
- Một người nộp đơn có thể nhận A, B, **cả hai**, hoặc không suất nào; các khoảng giá trị không hợp lệ phải bị từ chối (S34).

Kiến trúc (S35): **kiểm tra dữ liệu nhập trước**; tính `hasA` và `hasB` **một lần**; chọn một trong bốn tổ hợp, và **đừng để nhánh đúng đầu tiên che mất trường hợp "cả hai"**:

```cpp
if (hasA && hasB) { /* both */ }
else if (hasA) { /* A */ }
else if (hasB) { /* B */ }
else { /* neither */ }
```

Sau đó là phần đánh giá đối kháng (S36): một nhóm viết năm trường hợp kiểm thử, nhóm khác chạy chúng; mỗi lỗi được báo cáo cần **dữ liệu nhập, kết quả mong đợi và kết quả thực tế**, và việc đánh giá phải giữ thái độ tôn trọng.

**Vì sao chuỗi này đầy đủ** (S37): với mọi cặp (hasA, hasB), đúng một trong bốn tổ hợp xảy ra, và chuỗi chọn đúng tổ hợp đó; việc kiểm tra dữ liệu nhập phải đứng trước. Nếu bạn đặt `if (hasA)` **trước** `if (hasA && hasB)`, một người có cả hai suất sẽ khớp `hasA` trước và bị báo là "chỉ A": thứ tự là một phần của chứng minh (S37).

> [!example]- Bổ sung — Một lời giải (hãy tự làm trước!)
> ```cpp
> #include <iostream>
>
> int main() {
>     double gpa{}, english{};
>     int award{};
>     std::cout << "GPA (0-10), English score (0-10), national award (1/0): ";
>     if (!(std::cin >> gpa >> english >> award) ||
>         gpa < 0 || gpa > 10 || english < 0 || english > 10 || (award != 0 && award != 1)) {
>         std::cout << "Invalid input\n";
>         return 1;
>     }
>
>     bool hasA = gpa >= 9 || award == 1;        // Offer A
>     bool hasB = gpa >= 8 && english >= 7;      // Offer B
>
>     if (hasA && hasB)  std::cout << "Offers A and B\n";
>     else if (hasA)     std::cout << "Offer A only\n";
>     else if (hasB)     std::cout << "Offer B only\n";
>     else               std::cout << "No offer\n";
>     return 0;
> }
> ```
>
> | Dữ liệu (GPA tiếng Anh giải) | Kết quả |
> | --- | --- |
> | `9.2 6 0` | Offer A only |
> | `8.5 7 0` | Offer B only |
> | `9.0 8 0` | Offers A and B |
> | `7.5 9 1` | Offer A only |
> | `7.5 9 0` | No offer |
> | `8 11 0` | Invalid input |
>
> Thang "0–10" cho điểm tiếng Anh là giả định của chúng ta; slide chỉ nói các khoảng giá trị không hợp lệ phải bị từ chối.

**Dễ đọc là một phần của tính đúng đắn** (S38): tên hàm kiểm tra mang tính mô tả làm lộ ra các giả định của quy định, dấu ngoặc giúp rà soát cách nhóm, và một biểu thức một dòng không tự động rõ ràng hơn. Hãy tách các điều kiện dài thành các biến `bool` có tên, như `hasAcademicRoute` ở trên.

## 5. Ôn tập

### 5.1 Phiếu kết thúc buổi học

1. Cho một trường hợp kiểm thử phân biệt `>=` với `>`.
2. Giải thích phép tính ngắn mạch của `&&`.
3. Tìm phản ví dụ cho `A&&(B||C)` = `(A&&B)||C`.
4. Nêu một điểm mơ hồ trong một quy định thật.

(S39)

> [!question]- Tự kiểm tra
> 1. Giá trị đúng tại ngưỡng, ví dụ điểm 50 với "≥ 50".
> 2. Nếu vế trái sai thì kết quả là sai, nên vế phải không được tính.
> 3. A = 0, B = 0, C = 1: vế trái sai, vế phải đúng.
> 4. Ví dụ: "GPA trên 9": 9.0 có được tính không? GPA có được làm tròn trước không?

### 5.2 Hội thảo về quy định mơ hồ

"Sinh viên có huy chương hoặc GPA trên 9 và hạnh kiểm tốt thì đủ điều kiện" (S40). Có hai cách nhóm đều hợp lý, và chúng cho các quyết định khác nhau; một **bên liên quan (stakeholder)**, tức người sở hữu quy định, phải chọn:

```cpp
bool a = medal || (gpa > 9 && good);
bool b = (medal || gpa > 9) && good;
```

> [!question]- Tự kiểm tra (trên lớp, S40)
> **Đáp án.** Một sinh viên **có huy chương nhưng hạnh kiểm không tốt**: `a` là true, `b` là false.

### 5.3 Phản ví dụ tối thiểu

Một phản ví dụ bác bỏ tính tương đương trên mọi đầu vào. Hãy đơn giản hóa dữ liệu cho tới khi chỉ còn yếu tố quyết định, và báo cáo **đầy đủ** giá trị của mọi đầu vào (S41):

```cpp
bool p = x && (y || z);
bool q = (x && y) || z;
```

> [!question]- Tự kiểm tra (trên lớp, S41)
> **Đáp án.** x = false, y = false, z = true: p = false, q = true. Chỉ có một biến đúng, là ít nhất có thể (khi tất cả đều sai thì cả hai biểu thức đều sai).

### 5.4 Thử thách tổng hợp

Xây một hàm có ba kết quả, **không hợp lệ, chấp nhận, từ chối**; nêu rõ miền dữ liệu và mọi ngưỡng. Core: cài đặt các nhánh. Explore: cho thấy ảnh hưởng của từng điều kiện bằng các trường hợp kiểm thử (S42).

```cpp
enum class Result { Invalid, Accepted, Rejected };
```

`enum class` định nghĩa một kiểu chỉ có đúng ba giá trị được liệt kê, rõ ràng hơn việc trả về 0, 1 hay 2.

> [!question]- Tự kiểm tra (trên lớp, S42): sáu trường hợp kiểm thử và mục đích của chúng
> Với quy định học bổng dưới dạng một hàm trả về `Result`: (1) GPA 11 → Invalid (miền dữ liệu); (2) GPA 9.0, không có giải → Accepted (biên của đường GPA); (3) GPA 8.0 có giải → Accepted (biên của đường giải thưởng); (4) GPA 7.99 có giải → Rejected (ngay dưới biên); (5) GPA 9.5 bị kỷ luật → Rejected (điều kiện loại trừ); (6) GPA 9.5 hạnh kiểm không tốt → Rejected (bắt buộc hạnh kiểm). Trường hợp 2 và 5 chỉ khác nhau ở kỷ luật, cho thấy ảnh hưởng của nó.

### 5.5 Chuẩn bị cho Chủ đề 3

Ôn lại cú pháp `for` và `while`, và mang theo một quy trình lặp lại cho tới khi gặp một điều kiện dừng. Tiếp theo: vòng lặp, bất biến, điều kiện dừng và kiểm thử thực nghiệm (S43).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Kiểm thử biên**: giá trị đúng tại ngưỡng phân biệt `>=` với `>` (S8, S21).
> - **Độ ưu tiên và dấu ngoặc**: `a || b && c` nghĩa là `a || (b && c)`; tìm một đầu vào mà hai cách nhóm cho kết quả khác nhau (S10, S31, S40).
> - **Tính ngắn mạch**: vì sao `n != 0 && total / n > 2` an toàn còn thứ tự ngược lại thì không (S11–S12).
> - **`if (x = 0)`**: một phép gán, cho giá trị sai, và làm đổi `x` (S13).
> - **Viết một quy định thành một biểu thức Boolean**, với các điều kiện trung gian có tên (S14–S15, S19).
> - **Bảng chân trị và định luật De Morgan**: chứng minh hay bác bỏ hai biểu thức là tương đương; đưa ra phản ví dụ tối thiểu (S26–S27, S41).
> - **Các cặp kiểm thử chỉ đổi một điều kiện** và làm lật kết quả (S22–S24).
> - **Thứ tự các nhánh**: dữ liệu không hợp lệ trước; "cả hai" trước "chỉ A" (S18, S35, S37).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Mọi dòng đã chạy, vậy là đã kiểm thử."** Một toán tử sai vẫn có thể sống sót qua độ phủ dòng đầy đủ (S3, S21).
- **`=` và `==`.** `if (x = 0)` là phép gán và cho giá trị sai (S13).
- **`&&` gắn chặt hơn `||`.** Hãy viết dấu ngoặc mà quy định cần (S10, S31).
- **Thứ tự trong `&&` là quan trọng** khi vế trái canh giữ vế phải (S12).
- **Kiểm thử không phải là chứng minh.** Một phản ví dụ bác bỏ; một bảng chân trị trên mọi đầu vào chứng minh (S32, S27).
- **Thứ tự các nhánh là quan trọng.** Kiểm tra dữ liệu không hợp lệ trước, và kiểm tra "cả hai" trước "chỉ A" (S18, S35).
- **Quy định bằng lời thì mơ hồ.** Hãy hỏi người sở hữu quy định thay vì đoán (S5, S40).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Đặc tả trước | xác định dữ liệu hợp lệ và kết quả cho từng trường hợp | S5 |
| Biên | kiểm thử ngay dưới, tại và ngay trên mỗi ngưỡng | S8, S21 |
| Logic | `&&` cả hai, `\|\|` ít nhất một, `!` phủ định; `&&` trước `\|\|` | S9–S10 |
| Ngắn mạch | `n != 0 && total / n > 2` canh giữ phép chia | S11–S12 |
| Quy định dạng Boolean | `C && !D && (G \|\| A)` với các phần có tên | S14–S15, S19 |
| Kiểm tra hợp lệ trước | dữ liệu không hợp lệ trước điều kiện | S16, S18, S29 |
| Bảng quyết định | điều kiện là cột, trường hợp là hàng | S20 |
| Ảnh hưởng độc lập | các cặp kiểm thử chỉ đổi một yếu tố và lật kết quả | S22–S24 |
| Tương đương | tìm một phản ví dụ, hoặc chứng minh bằng bảng chân trị đầy đủ | S26–S27, S41 |
| Tính chất | ví dụ: GPA cao hơn không bao giờ làm mất điều kiện | S33 |
| Rẽ nhánh đầy đủ | `cả hai` → `A` → `B` → `không` | S35, S37 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **specification** (đặc tả) | phát biểu chính xác đầu vào nào hợp lệ và mỗi đầu vào phải cho kết quả gì |
| **boundary value** (giá trị biên) | giá trị đúng tại, hoặc sát cạnh, một ngưỡng |
| **truth table** (bảng chân trị) | bảng liệt kê mọi tổ hợp đầu vào Boolean và kết quả |
| **short-circuit evaluation** (tính ngắn mạch) | dừng `&&`/`\|\|` ngay khi đã biết kết quả |
| **guard** (điều kiện canh giữ) | điều kiện được kiểm tra trước để một phép toán sau đó an toàn |
| **decision table** (bảng quyết định) | bảng các điều kiện và kết quả mong đợi cho những trường hợp được chọn |
| **coverage** (độ phủ) | các lần kiểm thử chạm tới bao nhiêu phần hành vi của chương trình |
| **masking** (che khuất) | khi các điều kiện khác khiến một điều kiện không ảnh hưởng tới kết quả |
| **equivalent** (tương đương) | cho cùng kết quả với mọi đầu vào có thể |
| **counterexample** (phản ví dụ) | một đầu vào cho thấy một khẳng định là sai |
| **De Morgan's law** (định luật De Morgan) | `!(a \|\| b)` = `!a && !b`, và `!(a && b)` = `!a \|\| !b` |
| **side effect** (tác dụng phụ) | một thay đổi mà hàm gây ra ngoài việc trả về kết quả |
| **property** (tính chất) | một quy tắc chương trình phải luôn tôn trọng, như "GPA cao hơn không bao giờ thiệt" |

## Câu hỏi ôn tập

1. Vì sao 49, 50 và 51 là các trường hợp kiểm thử tốt cho "đậu nếu điểm ≥ 50"?
2. Giải thích khác biệt giữa `award || gpa >= 9 && good` và `(award || gpa >= 9) && good`.
3. Vì sao `n != 0 && total / n > 2` an toàn còn `total / n > 2 && n != 0` thì không?
4. Chuyện gì xảy ra trong `int x = 1; if (x = 0) …`?
5. Viết quy định học bổng thành một biểu thức Boolean.
6. Cho bốn trường hợp kiểm thử của D = A && (B || C) cho thấy ảnh hưởng độc lập của A, B và C.
7. Chứng minh `conductGood && !discipline` bằng `!(!conductGood || discipline)`.
8. Vì sao `return gpa >= 8.0 && gpa < 9.0;` vi phạm "GPA cao hơn không bao giờ làm mất điều kiện"?
9. Trong bài thực hành tuyển sinh, vì sao phải kiểm tra `hasA && hasB` trước `hasA`?

> [!question]- Đáp án ngắn
> 1. 50 là biên, 49 và 51 là hai giá trị kề nó; chỉ 50 phân biệt được `>=` với `>` (S8).
> 2. Biểu thức đầu là `award || (gpa >= 9 && good)`; chúng khác nhau khi có giải và hạnh kiểm không tốt (S10).
> 3. Nhờ tính ngắn mạch: ở biểu thức đầu, phép chia bị bỏ qua khi `n` bằng 0; biểu thức sau thì chia trước (S11–S12).
> 4. `x` thành 0, điều kiện sai, và thân bị bỏ qua (S13).
> 5. `conductGood && !discipline && (gpa >= 9.0 || (nationalAward && gpa >= 8.0))` (S15).
> 6. 110 → 1, 010 → 0, 100 → 0, 101 → 1 (S24).
> 7. Bằng một bảng chân trị trên bốn tổ hợp, hoặc bằng định luật De Morgan (S27).
> 8. 8.5 đủ điều kiện nhưng 9.0 thì không (S33).
> 9. Nếu không, một người có cả hai suất sẽ khớp `hasA` trước và bị báo là "chỉ A" (S35, S37).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 2, updated (local source)` (*Topic 2 · Boolean logic, branches, policy rules, and tests*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, 6th ed., chương 6.
- Walter Savitch, *Absolute C++*, 6th ed., chương 2.

Bài trước: [[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1]] · Bài sau: [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
