---
title: "Chủ đề 2 — Quyết định, Logic Boolean, Quy tắc chính sách và Kiểm thử (Decisions, Boolean Logic, Policy Rules, and Tests)"
note_id: cs160-topic-2
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T2"
order: 102
sources:
  - "CS160_Topic2_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 (\"Branching Statements and Logical Operators\"); Walter Savitch, Absolute C++, 6th ed., Chapter 2"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "0f930e81d0ce"
tags: [cs160, boolean-logic, conditionals, testing, cpp, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic2_Updated.pdf` (slide 1–43). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 6) là phần đáp án mẫu cho câu hỏi tại lớp, lập luận chứng minh, chương trình C++ đã kiểm chứng và mã Python kiểm thử được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation|Chủ đề 1]]: giá trị, kiểu dữ liệu, số nguyên, biểu diễn dấu phẩy động và biểu thức.

## Tổng quan

Trong kế hoạch giảng dạy của đề cương CS160 (§5), Chủ đề 3 giới thiệu **rẽ nhánh có điều kiện (selective execution)** (cấu trúc rẽ nhánh và thứ tự ưu tiên toán tử). Bộ slide này (`CS160_Topic2_Updated.pdf`, được suy luận theo tiêu đề là tương ứng với phần rẽ nhánh của Chủ đề 3 trong chuỗi slide C++ hiện đại cập nhật) tiếp cận logic điều kiện qua hai lộ trình — **Core** (cài đặt một quyết định đầy đủ) và **Explore** (chứng minh độ phủ và tính tương đương) **(S1)**.

Thay vì xem `if`/`else` chỉ như cú pháp rời rạc, bài giảng kết nối đại số Boolean, thứ tự ưu tiên toán tử, đánh giá đoản mạch (short-circuit evaluation), kiểm tra hợp lệ đầu vào, bảng quyết định (decision tables), kiểm thử ảnh hưởng độc lập (independent-influence testing) và tính chất đơn điệu thành một quy trình kỹ nghệ thống nhất **(S2–S4)**. Bài học mở đầu bằng một câu đố gợi mở khi độ phủ 100% dòng lệnh vẫn bỏ sót một biểu thức Boolean sai **(S3)**, và khép lại bằng phần chuẩn bị cho Chủ đề 3 về vòng lặp và bất biến **(S43)**.

**Mục tiêu học tập.** Sau bài này, bạn có thể **(S2)**:

- chuyển đổi các quy tắc chính sách bằng ngôn ngữ tự nhiên thành điều kiện Boolean tường minh, không nhập nhằng;
- lần vết các nhánh `if`/`else`, thứ tự ưu tiên toán tử (`!` so với `&&` so với `||`) và hành vi đánh giá đoản mạch;
- xây dựng bảng quyết định cùng bộ ca kiểm thử biên và ảnh hưởng độc lập để phơi bày lỗi vượt xa độ phủ dòng lệnh;
- xác định hai cách cài đặt Boolean có khớp nhau trên mọi đầu vào hay không, hoặc dựng phản ví dụ tối tiểu và chứng minh tính đầy đủ của các nhánh.

## 1. Điều kiện, rẽ nhánh và đánh giá đoản mạch

### 1.1 Quyết định như một đặc tả và biểu thức so sánh

Bài giảng mở đầu bằng một tình huống gợi vấn đề **(S3)**: xét hàm sau

```cpp
bool grant(bool A, bool B, bool C) {
  if (A && (B || C)) return true;
  return false;
}
```

Hai ca kiểm thử `(1, 1, 0)` và `(0, 0, 0)` thực thi **cả hai** câu lệnh `return` (độ phủ dòng lệnh 100%). Tuy nhiên nếu đột biến (mutate) `B || C` thành `B` (tạo thành `A && B`), cả hai ca kiểm thử đó vẫn vượt qua **(S3)**. Việc tìm ca kiểm thử thứ ba làm lộ khiếm khuyết — được giải quyết ở Mục 3 — cho thấy vì sao phải xem các quyết định là đặc tả hình thức và kiểm thử có hệ thống **(S3–S4)**.

> [!example] Bổ sung (Supplementary) — lời giải nhanh cho câu hỏi Slide 3
> Để phân biệt `A && (B || C)` với bản đột biến `A && B`, ta cần `A == true`, `B == false` và `C == true`, tức **`(1, 0, 1)`**: đặc tả trả về `true` (`1`), trong khi bản đột biến trả về `false` (`0`).

Trước khi viết bất kỳ dòng code nào, một **quyết định là một đặc tả (specification)** **(S5)**:

- Quy tắc bằng ngôn ngữ tự nhiên thường thiếu sót hoặc mâu thuẫn nhau.
- Cần xác định miền đầu vào hợp lệ và kết quả mong muốn trước khi lập trình.
- Kiểm thử tự động kiểm tra code theo đặc tả, nhưng **ca kiểm thử không thể tự quyết định giúp bạn một chính sách chưa được nêu rõ** **(S5)**.

> [!note] Bổ sung (Supplementary) — phép "hoặc" bao hàm và loại trừ (Slide 5)
> Câu hỏi tại lớp hỏi `"high GPA or an award"` (GPA cao hoặc có giải thưởng) có nghĩa gì khi cả hai cùng xuất hiện **(S5)**. Trong ngôn ngữ tự nhiên, "hoặc" có thể mang nghĩa **loại trừ** (exclusive OR: chỉ một trong hai, không cả hai) hoặc **bao hàm** (inclusive OR: ít nhất một, kể cả cả hai). Trong C++, `||` luôn là **OR bao hàm**, nên nếu chính sách học bổng hiểu là "đạt một trong hai nhánh hoặc cả hai đều hợp lệ", thì `highGPA || award` phản ánh đúng; nếu thực sự cấm trường hợp có cả hai, code phải viết rõ `(highGPA != award)` hoặc `(highGPA || award) && !(highGPA && award)`.

Trong C++, **biểu thức so sánh** cho ra một giá trị kiểu `bool` **(S6)**:

- `==` so sánh hai giá trị bằng nhau, còn `=` gán giá trị mới;
- `<`, `<=`, `>`, `>=` xác định các ngưỡng biên;
- một biểu thức so sánh trả về `bool` (`true` mặc định in ra `1` và `false` in ra `0` trên `std::cout` nếu không bật `std::boolalpha`) **(S6)**.

```cpp
int age = 18;
std::cout << (age >= 18);
```

> [!example] Bổ sung (Supplementary) — dự đoán kết quả Slide 6
> Khi `age = 18`, `age >= 18` là `true`, nên `std::cout << (age >= 18);` in ra `1`. Đổi `age` thành `17` làm `age >= 18` thành `false`, in ra `0`. Lưu ý cặp ngoặc quanh `(age >= 18)`: thiếu ngoặc, `std::cout << age >= 18;` sẽ lỗi biên dịch hoặc phân tích sai vì `<<` có độ ưu tiên cao hơn `>=`!

### 1.2 Cấu trúc nhánh và dự đoán tại biên

Câu lệnh `if` chọn một nhánh khi điều kiện là `true`, còn `else` xử lý các trường hợp còn lại **(S7)**. Bao thân nhánh trong ngoặc nhọn `{ }` giúp làm rõ phạm vi (scope) và tránh lỗi gộp nhầm câu lệnh (như câu lệnh thứ hai chạy vô điều kiện sau một `if` không ngoặc nhọn, hoặc `else` gắn nhầm `if`) **(S7)**.

```cpp
if (score >= 50) {
  std::cout << "pass";
} else {
  std::cout << "retry";
}
```

Lỗi lệch một đơn vị tại biên (off-by-one) là dạng lỗi rẽ nhánh phổ biến nhất **(S8)**:

- Quy tắc chính sách: đạt nếu $\text{score} \ge 50$.
- Các giá trị kiểm thử quanh biên: **`49`**, **`50`**, và **`51`** (ngay dưới, đúng tại, và ngay trên ngưỡng).
- Viết nhầm `score > 50` thay vì `score >= 50` cho kết quả giống hệt nhau với `49` (`retry`) và `51` (`pass`), nhưng âm thầm sai ngay tại biên **`50`** (`retry` thay vì `pass`) **(S8)**.

### 1.3 Toán tử logic, thứ tự ưu tiên và đánh giá đoản mạch

C++ cung cấp ba toán tử logic cốt lõi **(S9)**:

- `&&` (AND logic): đòi hỏi **cả hai** điều kiện đều `true`;
- `||` (OR logic): đòi hỏi **ít nhất một** điều kiện `true`;
- `!` (NOT logic): phủ định một giá trị Boolean.

```cpp
bool eligible = gpa >= 8.5 && conductGood;
```

> [!note] Bổ sung (Supplementary) — bảng chân trị hai đầu vào (Slide 9)
> | $P$ | $Q$ | `!P` | `P && Q` | `P || Q` |
> | :---: | :---: | :---: | :---: | :---: |
> | `false` | `false` | `true` | `false` | `false` |
> | `false` | `true` | `true` | `false` | `true` |
> | `true` | `false` | `false` | `false` | `true` |
> | `true` | `true` | `false` | `true` | `true` |

**Thứ tự ưu tiên có thể che khuất ý định** **(S10)**. Trong C++, toán tử so sánh (`>=`, `<`, `==`) gắn chặt hơn `&&`, và **`&&` gắn chặt hơn `||`** (`!` gắn chặt nhất trong ba toán tử logic). Vì dựa vào việc người đọc nhớ hết bảng ưu tiên rất dễ sinh lỗi chính sách, **cặp ngoặc đơn phải thể hiện rõ cách gom nhóm của chính sách** **(S10)**:

```cpp
bool ok = award || gpa >= 9 && conductGood;
```

> [!example] Bổ sung (Supplementary) — so sánh hai cách gom nhóm trên Slide 10
> Nếu không có ngoặc đơn thêm, `award || gpa >= 9 && conductGood` được C++ phân tích thành `award || ((gpa >= 9) && conductGood)`. So sánh với `(award || gpa >= 9) && conductGood`:
> - Với `award == true`, `gpa == 6.0`, và `conductGood == false`: biểu thức không ngoặc cho `true || false` = **`true`**, vô tình cho phép người có giải thưởng nhưng hạnh kiểm xấu đạt chuẩn! Phiên bản có ngoặc cho `(true || false) && false` = **`false`**, buộc mọi ứng viên đều phải có hạnh kiểm tốt.

**Đánh giá đoản mạch (short-circuit evaluation)** quy định việc bỏ qua toán hạng phải từ trái sang phải **(S11)**:

- Với `lhs && rhs`: nếu `lhs` là `false`, toàn bộ `&&` chắc chắn `false`, nên `rhs` **không được đánh giá**.
- Với `lhs || rhs`: nếu `lhs` là `true`, toàn bộ `||` chắc chắn `true`, nên `rhs` **không được đánh giá**.
- Hãy tận dụng tính chất này để **bảo vệ một phép toán cần tiền điều kiện (precondition)** **(S11)**:

```cpp
if (denominator != 0 && numerator / denominator > 2) {
  // safe division here
}
```

**Đảo thứ tự điều kiện Boolean có thể phá vỡ tiền điều kiện** **(S12)**. Dù trong logic toán học thuần túy $P \land Q \equiv Q \land P$, việc đánh giá trong C++ diễn ra tuần tự và có đoản mạch:

```cpp
bool safe = (n != 0 && total / n > 2);
// Do not evaluate this for n == 0:
bool unsafe = (total / n > 2 && n != 0);
```

Khi $n \neq 0$, cả hai biểu thức cho cùng giá trị `bool`. Khi $n = 0$, `safe` đoản mạch ra `false` mà không chia, còn `unsafe` tính `total / n` trước và gây **chia cho 0 ở số nguyên** (hành vi không xác định — undefined behavior trong C++, thường làm sập chương trình với `SIGFPE`) **(S12)**. Luôn đặt phép kiểm tra tính hợp lệ **trước** phép toán mà nó bảo vệ **(S12)**.

```mermaid
flowchart LR
    Start["Evaluate: n != 0 && total / n > 2"] --> Check{"n != 0?"}
    Check -- "false (n == 0)" --> ShortCircuit["Short-circuit: result = false (division skipped)"]
    Check -- "true (n != 0)" --> Divide["Evaluate: total / n > 2"]
```

Cuối cùng, **tránh viết phép gán bên trong điều kiện** **(S13)**. Vì C++ xem `0` là `false` và mọi số nguyên khác `0` là `true`, biểu thức gán `x = 0` hoàn toàn hợp lệ về mặt cú pháp bên trong `if (...)` **(S13)**:

```cpp
int x = 1;
if (x = 0) { /* ... */ }
```

> [!example] Bổ sung (Supplementary) — lần vết Slide 13 và cảnh báo trình biên dịch
> Trong `if (x = 0)`, giá trị `0` được gán cho `x`, và biểu thức gán trả về chính giá trị vừa gán `0` (`false`). Do đó nhánh `if` bị **bỏ qua** (nếu có `else` thì nhánh `else` sẽ chạy), và sau khi đánh giá thì **`x` bằng `0`**, không còn là `1`! Khi biên dịch với `-Wall` (ví dụ `g++ -std=c++17 -Wall`), trình biên dịch phát cảnh báo `-Wparentheses` (`suggest parentheses around assignment used as truth value`). Luôn dùng `==` để so sánh bằng; chỉ khi phép gán trong điều kiện là cố ý (như đọc luồng nhập) mới bọc thêm ngoặc đơn `if ((x = ...))` **(S13)**.

## 2. Thiết kế chính sách, bài thực hành cốt lõi và thứ tự nhánh

### 2.1 Chuyển đổi chính sách học bổng sang logic Boolean

Bài giảng dùng một **chính sách học bổng** cụ thể làm ví dụ xuyên suốt **(S14)**:

> Cấp học bổng khi hạnh kiểm tốt **VÀ** hoặc $\text{GPA} \ge 9.0$, **HOẶC** có giải thưởng quốc gia kèm $\text{GPA} \ge 8.0$. Ứng viên có cờ kỷ luật sẽ không đủ điều kiện.

Để hình thức hóa quy tắc này không gây nhập nhằng **(S15)**:

- Đặt $C$ = hạnh kiểm tốt, $D$ = cờ kỷ luật,
- $G$ = $(\text{GPA} \ge 9.0)$,
- $A$ = $(\text{award} \land \text{GPA} \ge 8.0)$.

Khi đó:

$$
\text{Eligible} = C \land \neg D \land (G \lor A)
$$

Trong C++ **(S15)**:

```cpp
bool eligible = conductGood && !discipline &&
                (gpa >= 9.0 || (nationalAward && gpa >= 8.0));
```

> [!example] Bổ sung (Supplementary) — kiểm tra các trường hợp trên Slide 15
> Giả sử `conductGood == true` và `discipline == false`:
> - GPA `8.0` kèm `nationalAward == true`: `gpa >= 9.0` là `false`, `nationalAward && gpa >= 8.0` là `true`, nên `eligible == true`.
> - GPA `9.0` kèm `nationalAward == false`: `gpa >= 9.0` là `true`, nên `(true || false)` là `true`, và `eligible == true`.

### 2.2 Bài thực hành cốt lõi: kiểm tra hợp lệ, rà soát biên và kiến trúc nhánh

**Bài thực hành cốt lõi (Core lab)** yêu cầu xây dựng chương trình dòng lệnh quyết định đầy đủ **(S16)**:

- Đầu vào: GPA, cờ hạnh kiểm, cờ kỷ luật, cờ giải thưởng.
- Kiểm tra miền giá trị: $\text{GPA} \in [0, 10]$.
- Đầu ra: `Eligible`, `Ineligible`, hoặc `Invalid input`.
- Thực hành: viết **bốn ca kiểm thử trước khi viết điều kiện** **(S16)**.

Slide 17 rà soát bốn ca kiểm thử thiết yếu và yêu cầu mà từng ca kiểm tra **(S17)**:

1. GPA `7.99` kèm giải thưởng $\to$ `Ineligible` (ngay dưới ngưỡng `8.00` của nhánh giải thưởng).
2. GPA `8.00` kèm giải thưởng $\to$ `Eligible` (biên bao gồm `>= 8.0` của nhánh giải thưởng).
3. GPA `9.00` không có giải thưởng $\to$ `Eligible` (biên bao gồm `>= 9.0` của nhánh GPA cao).
4. Bất kỳ ứng viên đạt chuẩn học lực nhưng có cờ kỷ luật $\to$ `Ineligible` (kỷ luật loại bỏ cả hai nhánh học lực).

**Thứ tự nhánh rất quan trọng** **(S18)**. Một nhánh quá rộng đặt sớm có thể che khuất nhánh hẹp hơn. Luôn đặt bước kiểm tra đầu vào không hợp lệ **trước** bước kiểm tra điều kiện học bổng, và dùng chuỗi `if / else if / else` khi các phân loại loại trừ lẫn nhau **(S18)**:

```cpp
if (gpa < 0 || gpa > 10) { /* invalid */ }
else if (eligible) { /* grant */ }
else { /* no grant */ }
```

> [!tip] Bổ sung (Supplementary) — vì sao thứ tự trên Slide 18 quyết định tính đúng
> Lưu ý rằng GPA `12.0` thỏa mãn `gpa >= 9.0`! Nếu đặt `if (eligible)` trước `gpa < 0 || gpa > 10`, một GPA ngoài miền như `12.0` sẽ bị cấp nhầm học bổng thay vì báo `"Invalid input"`.

Với **quyết định lồng nhau và khả năng đọc hiểu**, việc lồng `if` sâu có thể phản ánh cây chính sách nhưng lặp điều kiện dễ che mất ý định **(S19)**. Thay vào đó, hãy **đặt tên các quyết định trung gian quan trọng** và giữ một quyết định cuối cùng hiển thị rõ ràng **(S19)**:

```cpp
bool hasAcademicRoute = gpa >= 9.0 ||
                        (nationalAward && gpa >= 8.0);
bool eligible = valid && conductGood &&
                !discipline && hasAcademicRoute;
```

## 3. Bảng quyết định, độ phủ và ảnh hưởng độc lập

### 3.1 Bảng quyết định và vượt ra ngoài độ phủ dòng lệnh

Một **bảng quyết định (decision table)** biến chính sách Boolean thành ma trận có cấu trúc **(S20)**:

- Các cột đại diện cho các điều kiện độc lập (cùng cột Kết quả kỳ vọng).
- Các hàng đại diện cho các tổ hợp được chọn và kết quả tương ứng.
- Việc lập bảng làm lộ các trường hợp bị bỏ sót hoặc chồng lấn **(S20)**.

Ví dụ trích từ **(S20)**:

| GPA route | Award route | Conduct | Discipline | Result |
| :---: | :---: | :---: | :---: | :---: |
| `true` | `false` | `true` | `false` | `yes` |
| `false` | `true` | `true` | `false` | `yes` |
| `true` | `true` | `true` | `true` | `no` |

Điều cốt lõi là **độ phủ không chỉ là thực thi từng dòng lệnh** **(S21)**:

- Một bộ kiểm thử có thể chạy qua mọi dòng code mà vẫn không làm lộ toán tử so sánh hoặc logic bị viết sai (như đã thấy ở Slide 3).
- Với **mỗi điều kiện**, cần tìm một cặp ca kiểm thử mà chỉ thay đổi điều kiện đó đã làm đảo kết quả quyết định.
- Các **biên số học cần giá trị ở cả hai phía** (và ngay tại chính điểm biên) **(S21)**.

> [!example] Bổ sung (Supplementary) — phân biệt `>= 8` với `> 8` (Slide 21)
> Kiểm thử với GPA `8.0` (kèm `nationalAward == true, conductGood == true, discipline == false`) và GPA `7.99` (hoặc `8.1`). Cụ thể, **GPA `8.0`** cho `Eligible` dưới `>= 8.0` và `Ineligible` dưới `> 8.0`, phân biệt ngay hai toán tử. Chỉ thử `7.9` và `8.1` sẽ bỏ sót lỗi này!

### 3.2 Tư duy điều kiện biến đổi và ảnh hưởng độc lập

**Tư duy điều kiện biến đổi (modified condition thinking)** (tương ứng trong kỹ nghệ phần mềm với **MC/DC — Modified Condition/Decision Coverage**, dù slide gọi theo cách trực quan hơn) cô lập từng nhân tố Boolean **(S22)**:

- Chọn các cặp ca kiểm thử chỉ thay đổi **duy nhất một nhân tố Boolean**.
- Quan sát xem kết quả quyết định tổng thể có thay đổi theo hay không.
- Cần cảnh giác hiện tượng **che khuất (masking)**: các nhân tố `true` khác (trong `||`) hoặc `false` khác (trong `&&`) có thể che mất ảnh hưởng của nhân tố bạn đang muốn kiểm tra **(S22)**.

> [!example] Bổ sung (Supplementary) — cô lập cờ kỷ luật (Slide 22)
> Để chứng minh cờ `discipline` kiểm soát độc lập tư cách nhận học bổng, giữ cố định `conductGood == true` và `hasAcademicRoute == true` (chẳng hạn GPA `9.0` kèm `award == false`), rồi kiểm thử:
> - `(C=1, D=0, G=1, A=0) -> Eligible`
> - `(C=1, D=1, G=1, A=0) -> Ineligible`
> Chỉ có `D` thay đổi và quyết định cuối cùng đã đảo ngược. Nếu `C` vốn là `false`, `D` sẽ bị che khuất (`Ineligible` ở cả hai ca).

Slide 23–24 quay lại câu đố mở đầu **$D = A \land (B \lor C)$** dưới dạng thử thách thiết kế kiểm thử **(S23–S24)**: dựng các cặp ca kiểm thử cho mỗi biến $A$, $B$ và $C$ sao cho chỉ thay đổi đúng điều kiện đó làm đảo $D$, chỉ dùng tổng cộng **bốn ca kiểm thử**.

Một bộ bốn ca kiểm thử hợp lệ **(S24)**:

| Ca kiểm thử # | $A$ | $B$ | $C$ | $D = A \land (B \lor C)$ |
| :---: | :---: | :---: | :---: | :---: |
| 1 | `1` | `1` | `0` | `1` |
| 2 | `0` | `1` | `0` | `0` |
| 3 | `1` | `0` | `0` | `0` |
| 4 | `1` | `0` | `1` | `1` |

Cách các cặp chứng minh ảnh hưởng độc lập **(S24)**:

- **$A$ thay đổi** giữa hàng **1 và 2** (`110 -> 1` so với `010 -> 0`, giữ $B=1, C=0$).
- **$B$ thay đổi** giữa hàng **1 và 3** (`110 -> 1` so với `100 -> 0`, giữ $A=1, C=0$).
- **$C$ thay đổi** giữa hàng **3 và 4** (`100 -> 0` so với `101 -> 1`, giữ $A=1, B=0$).

Độ phủ dòng lệnh thông thường (`(1,1,0)` và `(0,0,0)`) chưa từng cô lập $C$ — nên đột biến `B || C -> B` ở Slide 3 lọt qua dễ dàng. Hàng 4 (`1, 0, 1`) trong bộ bốn ca kiểm thử này phơi bày và tiêu diệt đột biến đó ngay lập tức **(S3, S24)**.

### 3.3 Bài thực hành bảng chân trị cho chính sách học bổng

**Bài thực hành bảng chân trị (Truth table lab)** áp dụng phương pháp trên cho quyết định 4 nhân tố `Eligible = C && !D && (G || A)` **(S25)**:

- **Core:** phủ từng nhánh đạt chuẩn (chỉ $G$, chỉ $A$, cả hai) và từng trường hợp bị loại ($!C$, $D$, không đạt nhánh học lực nào).
- **Explore:** tối thiểu hóa số ca kiểm thử mà vẫn giữ **ảnh hưởng độc lập của từng điều kiện** cho cả $C, D, G, A$ **(S25)**.

> [!example] Bổ sung (Supplementary) — bảng đầy đủ 16 hàng và bộ tối tiểu 5 ca (Slide 25)
> Trước hết, lưu ý rằng mọi tổ hợp trong $2^4 = 16$ trạng thái Boolean của `(C, D, G, A)` đều tạo được bằng đầu vào thực tế (chẳng hạn `G=1, A=0` ứng với GPA `9.5` kèm `nationalAward == false`, còn `G=0, A=1` ứng với GPA `8.5` kèm `nationalAward == true`). Chỉ có **3 trên 16** tổ hợp cho `Eligible = 1`: `(1, 0, 1, 0)`, `(1, 0, 0, 1)` và `(1, 0, 1, 1)`.
>
> Với $n = 4$ điều kiện độc lập, cận dưới lý thuyết cho số ca kiểm thử ảnh hưởng độc lập là $n + 1 = 5$. Một bộ 5 ca tối tiểu là:
>
> | Ca # | $C$ | $D$ | $G$ | $A$ | `Eligible` | Cặp ảnh hưởng độc lập |
> | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
> | T1 | `1` | `0` | `1` | `0` | `1` | Ca chuẩn |
> | T2 | `0` | `0` | `1` | `0` | `0` | T1 vs. T2 cô lập $C$ |
> | T3 | `1` | `1` | `1` | `0` | `0` | T1 vs. T3 cô lập $D$ |
> | T4 | `1` | `0` | `0` | `0` | `0` | T1 vs. T4 cô lập $G$ |
> | T5 | `1` | `0` | `0` | `1` | `1` | T4 vs. T5 cô lập $A$ |
>
> Lưu ý T4 (`1, 0, 0, 0 -> 0`) đóng vai trò cầu nối cho cả $G$ (ghép với T1) lẫn $A$ (ghép với T5). Đoạn mã Python ở Mục 6 kiểm chứng cả bảng 16 hàng lẫn bộ 5 ca này.

## 4. Tính tương đương, cài đặt vững chắc và chứng minh đầy đủ

### 4.1 Thử thách tương đương và định luật De Morgan

Hai biểu thức Boolean chỉ **tương đương (equivalent)** nếu chúng cho cùng đầu ra với **mọi** tổ hợp đầu vào có thể **(S26)**. Xét:

```cpp
bool p = good && (highGPA || award);
bool q = (good && highGPA) || award;
```

`p` và `q` có tương đương không? **Không** **(S26)**: `&&` không phân phối qua `||` theo kiểu trượt ngoặc qua hai toán tử khác nhau (`(A && B) || C` khác `A && (B || C)`).

> [!example] Bổ sung (Supplementary) — phản ví dụ cho Slide 26
> Cho `good = false`, `highGPA = false`, `award = true`. Khi đó:
> - `p = false && (false || true) = false`
> - `q = (false && false) || true = true`
> Vậy `p != q` tại `(false, false, true)` (và cũng khác nhau tại `(false, true, true)`).

**Định luật De Morgan** cung cấp phép biến đổi có hệ thống và đúng đắn giữa phủ định của phép hội và phép tuyển **(S27)**:

$$
\neg (P \land Q) \equiv \neg P \lor \neg Q, \qquad \neg (P \lor Q) \equiv \neg P \land \neg Q
$$

Áp dụng cho hạnh kiểm và kỷ luật **(S27)**:

```cpp
bool reject = !conductGood || discipline;
bool accept = conductGood && !discipline;
```

Chứng minh bằng bảng chân trị rằng `accept == !reject` trên cả 4 cặp đầu vào **(S27)**:

| `conductGood` | `discipline` | `reject = !conductGood \|\| discipline` | `!reject` | `accept = conductGood && !discipline` | `accept == !reject` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `false` | `false` | `true` | `false` | `false` | `true` |
| `false` | `true` | `true` | `false` | `false` | `true` |
| `true` | `false` | `false` | `true` | `true` | `true` |
| `true` | `true` | `true` | `false` | `false` | `true` |

### 4.2 Ngưỡng dấu phẩy động, kiểm tra đầu vào và tác dụng phụ

Có ba rủi ro thực tế khi điều kiện Boolean gặp dữ liệu nhập/xuất và số dấu phẩy động trong C++ **(S28–S30)**:

1. **Ngưỡng dấu phẩy động cần chính sách làm tròn rõ ràng (S28).** Quy tắc GPA giả định thang điểm và quy tắc làm tròn xác định. Một giá trị hiển thị `8.00` (ví dụ qua `std::fixed << std::setprecision(2)`) có thể xuất phát từ giá trị lưu trữ ngay dưới `8`, như `7.995`. Đặc tả chính sách phải nêu rõ phép so sánh dùng **giá trị lưu trữ gốc** (`gpa >= 8.0`, cho `false` với `7.995`) hay **giá trị đã làm tròn để hiển thị** (`std::round(gpa * 100.0) / 100.0 >= 8.0`, cho `true` với `7.995`). (Nhớ lại từ [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation|Chủ đề 1]] rằng biểu diễn nhị phân IEEE 754 cũng có thể tạo sai lệch rất nhỏ với các phân số thập phân.)
2. **Kiểm tra hợp lệ đầu vào là một quyết định tách biệt (S29).** Thao tác đọc luồng (`std::cin >> ...`) có thể thất bại trước khi áp dụng bất kỳ quy tắc nghiệp vụ nào (ví dụ người dùng nhập chữ thay vì số). Hãy từ chối GPA bất khả thi hoặc cờ khác `0`/`1`, và **không bao giờ để biến khởi tạo mặc định âm thầm đóng vai phản hồi của người dùng** nếu đọc luồng thất bại **(S29)**:

```cpp
if (!(std::cin >> gpa >> c >> d >> a)) {
  std::cout << "Invalid input\n";
  return 1;
}
```

3. **Đánh giá điều kiện có thể tốn kém hoặc mang tác dụng phụ (S30).** Đánh giá đoản mạch bỏ qua bước kiểm tra tốn kém ở vế phải nếu vế trái đã quyết định kết quả:

```cpp
if (isValid(input) && expensiveCheck(input)) {
  // expensiveCheck is skipped for invalid input
}
```

Tuy nhiên, nếu các hàm gọi trong biểu thức Boolean làm thay đổi trạng thái toàn cục (hoặc thực hiện I/O), **thứ tự đánh giá trở thành một phần của hành vi quan sát được** **(S30)**. Các vị từ chính sách nên thuần túy (pure, không tác dụng phụ) để việc sắp xếp lại hay tái cấu trúc điều kiện không làm biến đổi ngầm trạng thái chương trình.

### 4.3 Tòa án lỗi (Bug Court), bằng chứng so với chứng minh và tính chất chính sách

**Tòa án lỗi (Bug Court)** xét một đoạn code chính sách bị lỗi **(S31)**:

```cpp
#include <iostream>
bool ok(bool good, bool award, bool disciplined) {
  return good && !disciplined || award;
}
```

Báo cáo lỗi: *"Đoạn code cho phép một ứng viên bị kỷ luật nhưng có giải thưởng vẫn đạt"* **(S31)**. Vì `&&` gắn chặt hơn `||`, C++ phân tích biểu thức trả về thành `(good && !disciplined) || award`. Bất cứ khi nào `award == true`, hàm đều trả về `true` bất chấp `disciplined` (và thậm chí bất chấp `good`)!

> [!example] Bổ sung (Supplementary) — phản ví dụ nhỏ nhất và cách sửa (Slide 31)
> - **Phản ví dụ:** `good = false, award = true, disciplined = true` (hoặc `good = true, award = true, disciplined = true` nếu xét ứng viên có hạnh kiểm tốt nhưng bị kỷ luật): `ok` trả về `true` dù `disciplined == true`.
> - **Cách sửa:** Thêm ngoặc đơn tường minh khớp với chính sách mong muốn — chẳng hạn `(good || award) && !disciplined` nếu giải thưởng có thể bù cho `good` nhưng kỷ luật luôn loại, hoặc `good && award && !disciplined` nếu cần cả ba điều kiện. Như đã nêu ở Mục 1.3, biên dịch với `-Wall` sẽ báo lỗi/cảnh báo `-Wparentheses` cho `good && !disciplined || award`.

Tình huống này làm nổi bật sự khác nhau giữa **kiểm thử (testing)** và **chứng minh (proving)** **(S32)**:

- Một **ca kiểm thử thất bại** là phản ví dụ cụ thể khẳng định lỗi tồn tại ít nhất ở một trường hợp.
- Một **bộ kiểm thử vượt qua hết** mang lại bằng chứng và sự tự tin *trong phạm vi độ phủ của nó*, nhưng không chứng minh được chương trình sạch lỗi trên mọi đầu vào chưa thử.
- Một **chứng minh** đòi hỏi lập luận logic bao quát **toàn bộ** tập đầu vào hợp lệ **(S32)**.

Một cầu nối hiệu quả giữa ca kiểm thử đơn lẻ và chứng minh tổng quát là kiểm tra **tính chất chính sách (policy properties)** (các bất biến miền) **(S33)**. Giả sử chính sách thỏa mãn **tính đơn điệu (monotonicity)**: *"GPA cao hơn không bao giờ được làm mất tư cách đủ điều kiện"* (khi giữ nguyên mọi thuộc tính khác của ứng viên). Xét hàm:

```cpp
bool eligible(double gpa) {
  return gpa >= 8.0 && gpa < 9.0;
}
```

Thử GPA `8.5` cho `true`, nhưng tăng GPA lên `9.0` lại cho `false` — vi phạm ngay tính đơn điệu và bắt được lỗi chặn trên `< 9.0` **(S33)**.

### 4.4 Bài thực hành 2: quyết định tuyển sinh hai đề nghị và tính đầy đủ của nhánh

**Bài thực hành 2 (Lab 2)** mở rộng bài toán một kết quả sang **chính sách tuyển sinh nhiều đề nghị** **(S34)**:

- **Đề nghị A (Offer A):** $\text{GPA} \ge 9$ **hoặc** có giải thưởng quốc gia.
- **Đề nghị B (Offer B):** $\text{GPA} \ge 8$ **và** điểm tiếng Anh $\ge 7$.
- Kết quả: ứng viên có thể nhận **`A`**, **`B`**, **`both`** (cả hai), hoặc **`neither`** (không nhận); các giá trị ngoài miền hợp lệ phải bị từ chối **(S34)**.

**Kiến trúc rẽ nhánh** **(S35)**: kiểm tra đầu vào hợp lệ trước, tính `hasA` và `hasB` một lần, rồi rẽ nhánh theo bốn tổ hợp sao cho nhánh đúng đầu tiên không che mất `"both"`:

```cpp
if (hasA && hasB) { /* both */ }
else if (hasA) { /* A */ }
else if (hasB) { /* B */ }
else { /* neither */ }
```

Trong **đánh giá đối kháng (adversarial review)** ở Lab 2, một nhóm viết năm ca kiểm thử và nhóm khác chạy trên cài đặt; mọi báo cáo lỗi phải ghi rõ **đầu vào**, **đầu ra kỳ vọng**, **đầu ra thực tế**, và quy tắc chính sách đang được kiểm tra **(S36)**.

Cấu trúc này cho ta một **chứng minh gọn về tính đầy đủ của nhánh (branch completeness)** **(S37)**:

1. Kiểm tra hợp lệ đầu vào chạy đầu tiên, loại mọi đầu vào ngoài miền trước khi tới các nhánh đề nghị.
2. Với mọi cặp hợp lệ `(hasA, hasB)`, **đúng một** trong bốn tổ hợp Boolean `(T, T)`, `(T, F)`, `(F, T)`, `(F, F)` xảy ra.
3. Chuỗi `if / else if / else` kiểm tra `(hasA && hasB)` trước, kế đến `(hasA)` (lúc này đảm bảo `!hasB`), kế đến `(hasB)` (đảm bảo `!hasA`), và cuối cùng `else` (đảm bảo `!hasA && !hasB`) — chọn ra đúng duy nhất một phân loại tương ứng **(S37)**.

> [!warning] Bổ sung (Supplementary) — vì sao đổi thứ tự nhánh làm gãy chứng minh (Slide 37)
> Nếu đặt `if (hasA)` trước `if (hasA && hasB)`, thì mọi ứng viên có `(hasA = true, hasB = true)` đều rẽ vào nhánh `hasA` và chỉ nhận Đề nghị A, biến nhánh `"both"` thành mã chết (unreachable dead code)!

Cuối cùng, **tính dễ đọc là một phần của tính đúng đắn** **(S38)**: các vị từ đặt tên mô tả (`hasA`, `hasAcademicRoute`) phơi bày giả định của chính sách, ngoặc đơn tường minh giúp đồng đội rà soát nhóm logic dễ dàng, và nén mọi thứ thành một dòng ngắn không tự động làm code rõ ràng hay an toàn hơn **(S38)**.

## 5. Tổng hợp, sự nhập nhằng, phản ví dụ tối tiểu và bước tiếp theo

### 5.1 Vé rời lớp và thực hành chính sách nhập nhằng

Slide 39 đưa ra **Vé rời lớp (Exit ticket)** gồm 4 câu tổng hợp kỹ năng cốt lõi của chủ đề **(S39)**:

1. Đưa ra một ca kiểm thử phân biệt `>=` với `>`.
2. Giải thích hành vi đoản mạch của `&&`.
3. Tìm một phản ví dụ cho `A && (B || C) == (A && B) || C`.
4. Nêu một điểm nhập nhằng trong một chính sách thực tế.

*(Lời giải ngắn cho cả bốn ý được trình bày trong mục Câu hỏi ôn tập bên dưới.)*

Slide 40 tổ chức **Thực hành chính sách nhập nhằng** cho quy tắc bằng ngôn ngữ tự nhiên **(S40)**:

> *"Students with a medal or GPA above 9 and good conduct qualify"* (Sinh viên có huy chương hoặc GPA trên 9 và hạnh kiểm tốt sẽ đủ điều kiện)

Hai cách gom nhóm Boolean hợp lý cho hai quyết định khác nhau, nên chính bên liên quan (stakeholder) — chứ không phải lập trình viên tự đoán — phải chọn cách hiểu đúng **(S40)**:

```cpp
bool a = medal || (gpa > 9 && good);
bool b = (medal || gpa > 9) && good;
```

> [!example] Bổ sung (Supplementary) — trường hợp bất đồng ở Slide 40
> Xét sinh viên có `medal == true`, GPA `7.0`, và `good == false`:
> - Theo `a` (cũng trùng với thứ tự ưu tiên mặc định của C++ khi thiếu ngoặc!), `a = true || (false && false) = true`.
> - Theo `b`, `b = (true || false) && false = false`.
> Hai cách hiểu cho kết quả trái ngược bất cứ khi nào `medal == true` và `good == false`.

### 5.2 Phản ví dụ tối tiểu, thử thách tổng hợp và chuẩn bị cho Chủ đề 3

Khi bác bỏ tính tương đương phổ quát giữa hai biểu thức Boolean, hãy trình bày một **phản ví dụ tối tiểu (minimal counterexample)** **(S41)**:

- Một phản ví dụ duy nhất đủ bác bỏ tính tương đương trên mọi đầu vào.
- Đơn giản hóa đầu vào cho tới khi chỉ còn nhân tố quyết định, và **báo cáo một phép gán đầy đủ cho mọi biến đầu vào** **(S41)**.

```cpp
bool p = x && (y || z);
bool q = (x && y) || z;
```

> [!example] Bổ sung (Supplementary) — phản ví dụ tối tiểu có ít biến `true` nhất (Slide 41)
> Thử vét cạn toàn bộ $2^3 = 8$ phép gán của `(x, y, z)` cho thấy có hai điểm bất đồng: `(false, false, true)` và `(false, true, true)`. Phản ví dụ tối tiểu với **ít biến `true` nhất** (chỉ một biến `true`) là **`(x = false, y = false, z = true)`**, khi đó `p = false && (false || true) = false` còn `q = (false && false) || true = true`.

**Thử thách tổng hợp Chủ đề 2** yêu cầu thiết kế một hàm ba kết quả trả về kiểu `enum class` **(S42)**:

```cpp
enum class Result { Invalid, Accepted, Rejected };
```

Hãy nêu rõ miền đầu vào cùng mọi ngưỡng chính sách, cài đặt các nhánh sạch sẽ (Core), và đề xuất sáu ca kiểm thử có mục đích để chứng minh ảnh hưởng điều kiện và độ phủ biên (Explore) **(S42)**.

**Chuẩn bị cho Chủ đề 3** **(S43)**: ôn lại cú pháp vòng lặp `for` và `while`, và mang theo ví dụ một quá trình lặp lại cho đến khi gặp điều kiện dừng; Chủ đề 3 sẽ học về **vòng lặp, bất biến, tính dừng và kiểm thử thực nghiệm** **(S43)**.

## 6. Bổ sung — Cài đặt C++ đã kiểm chứng và kiểm tra bảng quyết định bằng Python

> [!note] Bổ sung (Supplementary) — chương trình C++17 tổng hợp & Lab 2 đã kiểm chứng
> Chương trình C++17 dưới đây cài đặt hàm đánh giá học bổng ba kết quả dùng `enum class Result` **(S14–S19, S42)**, hàm xét tuyển sinh hai đề nghị của Lab 2 **(S34–S37)**, đối chiếu độ ưu tiên toán tử ở Bug Court **(S31)**, và cơ chế bảo vệ phép chia đoản mạch **(S11–S12)**. Khi biên dịch bằng `g++ -std=c++17 -Wall -Wextra -Werror`, mọi `assert` đều đạt và kết quả xuất chuẩn khớp với phần chú thích cuối đoạn mã.

```cpp
#include <cassert>
#include <iostream>
#include <string>

enum class Result { Invalid, Accepted, Rejected };

std::string to_string(Result r) {
    switch (r) {
        case Result::Invalid:  return "Invalid";
        case Result::Accepted: return "Accepted";
        case Result::Rejected: return "Rejected";
    }
    return "Unknown";
}

// Scholarship policy (Slides 14-19, 42)
Result evaluateScholarship(double gpa, bool conductGood, bool discipline, bool nationalAward) {
    if (gpa < 0.0 || gpa > 10.0) {
        return Result::Invalid;
    }
    bool hasAcademicRoute = (gpa >= 9.0) || (nationalAward && gpa >= 8.0);
    bool eligible = conductGood && !discipline && hasAcademicRoute;
    return eligible ? Result::Accepted : Result::Rejected;
}

// Lab 2: Two-offer admissions decision (Slides 34-37)
std::string evaluateAdmissions(double gpa, double english, bool nationalAward) {
    if (gpa < 0.0 || gpa > 10.0 || english < 0.0 || english > 10.0) {
        return "Invalid input";
    }
    bool hasA = (gpa >= 9.0) || nationalAward;
    bool hasB = (gpa >= 8.0) && (english >= 7.0);
    if (hasA && hasB) {
        return "Both A and B";
    } else if (hasA) {
        return "Offer A";
    } else if (hasB) {
        return "Offer B";
    } else {
        return "Neither";
    }
}

int main() {
    // Six purposeful tests for the 3-outcome scholarship function (Slides 17, 42)
    assert(evaluateScholarship(-0.1, true, false, true) == Result::Invalid);   // 1. invalid domain
    assert(evaluateScholarship(7.99, true, false, true) == Result::Rejected);  // 2. below 8.00 boundary
    assert(evaluateScholarship(8.00, true, false, true) == Result::Accepted);  // 3. on 8.00 award boundary
    assert(evaluateScholarship(9.00, true, false, false) == Result::Accepted); // 4. on 9.00 GPA boundary
    assert(evaluateScholarship(9.50, true, true, true) == Result::Rejected);   // 5. discipline exclusion
    assert(evaluateScholarship(9.50, false, false, true) == Result::Rejected); // 6. bad conduct exclusion

    std::cout << "Scholarship (8.00, award): "
              << to_string(evaluateScholarship(8.00, true, false, true)) << "\n";
    std::cout << "Admissions (9.2, 7.5, no award): "
              << evaluateAdmissions(9.2, 7.5, false) << "\n";
    std::cout << "Admissions (9.2, 6.5, no award): "
              << evaluateAdmissions(9.2, 6.5, false) << "\n";

    bool good = false, award = true, disciplined = true;
    bool buggy = (good && !disciplined) || award; // exact precedence of: good && !disciplined || award
    bool fixed = (good || award) && !disciplined;
    std::cout << std::boolalpha
              << "Bug Court (good=F, award=T, disc=T) -> buggy=" << buggy
              << ", fixed=" << fixed << "\n";

    int n = 0, total = 10;
    bool safe = (n != 0 && total / n > 2);
    std::cout << "Safe guard when n=0: " << safe << "\n";
    return 0;
}
/* Verified stdout:
Scholarship (8.00, award): Accepted
Admissions (9.2, 7.5, no award): Both A and B
Admissions (9.2, 6.5, no award): Offer A
Bug Court (good=F, award=T, disc=T) -> buggy=true, fixed=false
Safe guard when n=0: false
*/
```

> [!note] Bổ sung (Supplementary) — kiểm chứng vét cạn $2^n$ bảng quyết định và đột biến bằng Python
> Đoạn mã Python chỉ dùng thư viện chuẩn dưới đây kiểm tra bốn khẳng định từ slide trên toàn bộ tổ hợp đầu vào Boolean: (1) đột biến `A && B` ở Slide 3 vượt qua `(1,1,0)` và `(0,0,0)` nhưng lộ lỗi tại `(1,0,1)`, và bộ 4 ca ở Slide 24 đạt ảnh hưởng độc lập cho cả ba biến; (2) bảng 16 hàng của chính sách học bổng ở Slide 25 có 3 tổ hợp đạt chuẩn và nhận bộ tối tiểu 5 ca ảnh hưởng độc lập; (3) `x && (y || z)` và `(x && y) || z` ở Slide 26/41 bất đồng trên 2/8 đầu vào với phản ví dụ tối tiểu `(0, 0, 1)`, còn phép biến đổi De Morgan ở Slide 27 khớp trên cả 4 đầu vào; và (4) chuỗi `if / else if` ở Lab 2 (Slide 35/37) đạt đủ 4 kết quả phân biệt, trong khi đổi `hasA` lên trước `hasA && hasB` thu hẹp xuống còn 3 kết quả.

```python
from itertools import product

# 1. Mutation exposure and 4-test independent influence (Slides 3, 23-24)
def spec_grant(a, b, c):
    return a and (b or c)

def mutant_grant(a, b, c):
    return a and b

initial_tests = [(True, True, False), (False, False, False)]
initial_agree = all(spec_grant(*t) == mutant_grant(*t) for t in initial_tests)
exposing = [
    tuple(int(v) for v in bits)
    for bits in product([False, True], repeat=3)
    if spec_grant(*bits) != mutant_grant(*bits)
]
print("S3 initial 2 tests pass mutant:", initial_agree)
print("S3 defect-exposing inputs:", exposing)

mcdc_s24 = [(1, 1, 0), (0, 1, 0), (1, 0, 0), (1, 0, 1)]
def has_independent_influence(suite, fn):
    n = len(suite[0])
    covered = []
    for i in range(n):
        found = any(
            all(r1[j] == r2[j] for j in range(n) if j != i)
            and r1[i] != r2[i]
            and fn(*[bool(x) for x in r1]) != fn(*[bool(x) for x in r2])
            for r1 in suite for r2 in suite
        )
        covered.append(found)
    return all(covered)

print("S24 4-test independent influence (A,B,C):", has_independent_influence(mcdc_s24, spec_grant))

# 2. Scholarship policy 2^4 exhaustive table & minimal n+1=5 MC/DC suite (Slides 15, 25)
def scholarship(c, d, g, a):
    return c and (not d) and (g or a)

eligible_rows = [
    tuple(int(v) for v in bits)
    for bits in product([False, True], repeat=4)
    if scholarship(*bits)
]
suite_s25 = [
    (1, 0, 1, 0),  # baseline: C=1, D=0, G=1, A=0 -> 1
    (0, 0, 1, 0),  # flips C -> 0
    (1, 1, 1, 0),  # flips D -> 0
    (1, 0, 0, 0),  # flips G -> 0
    (1, 0, 0, 1),  # pairs with (1,0,0,0) to flip A -> 1
]
print("S25 eligible rows (out of 16):", len(eligible_rows), eligible_rows)
print("S25 5-test independent influence (C,D,G,A):", has_independent_influence(suite_s25, scholarship))

# 3. Equivalence challenges & De Morgan's law (Slides 26, 27, 41)
disagree = [
    tuple(int(v) for v in (x, y, z))
    for x, y, z in product([False, True], repeat=3)
    if (x and (y or z)) != ((x and y) or z)
]
minimal_ce = min(disagree, key=sum)
print("S41 disagreements:", disagree, "minimal (fewest 1s):", minimal_ce)

demorgan_ok = all(
    (c and not d) == (not ((not c) or d))
    for c, d in product([False, True], repeat=2)
)
print("S27 De Morgan equivalence (all 4 rows):", demorgan_ok)

# 4. Lab 2 branch completeness vs wrong order (Slides 35, 37)
def lab2_correct(has_a, has_b):
    if has_a and has_b:
        return "Both"
    elif has_a:
        return "A"
    elif has_b:
        return "B"
    return "Neither"

def lab2_broken(has_a, has_b):
    if has_a:
        return "A"
    elif has_a and has_b:
        return "Both"
    elif has_b:
        return "B"
    return "Neither"

pairs = list(product([False, True], repeat=2))
print("S37 correct distinct outcomes:", len({lab2_correct(a, b) for a, b in pairs}))
print("S37 broken distinct outcomes:", len({lab2_broken(a, b) for a, b in pairs}))
# S3 initial 2 tests pass mutant: True
# S3 defect-exposing inputs: [(1, 0, 1)]
# S24 4-test independent influence (A,B,C): True
# S25 eligible rows (out of 16): 3 [(1, 0, 0, 1), (1, 0, 1, 0), (1, 0, 1, 1)]
# S25 5-test independent influence (C,D,G,A): True
# S41 disagreements: [(0, 0, 1), (0, 1, 1)] minimal (fewest 1s): (0, 0, 1)
# S27 De Morgan equivalence (all 4 rows): True
# S37 correct distinct outcomes: 4
# S37 broken distinct outcomes: 3
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Độ phủ dòng lệnh 100% $\neq$ code không lỗi:** chạy qua mọi lệnh `return` hay nhánh `if` vẫn có thể bỏ sót đột biến toán tử (`B || C` thành `B`) hoặc lỗi biên (`>= 50` thành `> 50`). Cần kiểm thử cả hai phía của mỗi biên và ảnh hưởng độc lập của từng điều kiện **(S3, S8, S21, S24)**.
- **`&&` gắn chặt hơn `||`, và `=` không phải `==`:** bỏ qua ngoặc đơn trong chính sách trộn `&&` và `||` sẽ âm thầm gom `&&` trước (như `good && !disciplined || award`), còn viết `if (x = 0)` sẽ gán đè `x` và đánh giá thành `false` **(S6, S10, S13, S31)**.
- **Đảo thứ tự đoản mạch làm vỡ tiền điều kiện:** `A && B` không giao hoán về mặt hành vi trong C++ khi `A` bảo vệ `B` khỏi phép toán không hợp lệ như chia cho 0 (`n != 0 && total / n > 2`) hoặc khi điều kiện có tác dụng phụ **(S11–S12, S30)**.
- **Không thể tùy tiện trượt ngoặc giữa `&&` và `||`:** `x && (y || z)` và `(x && y) || z` *không* tương đương; bộ `(false, false, true)` phân tách chúng **(S26, S41)**.
- **Kiểm tra hợp lệ đầu vào phải đi trước nhánh chính sách:** kiểm tra `gpa >= 9.0` trước `gpa < 0 || gpa > 10` sẽ chấp nhận cả đầu vào ngoài miền như `12.0`; tương tự, kiểm tra `hasA` trước `hasA && hasB` sẽ che mất kết quả `"both"` **(S18, S29, S35, S37)**.
- **Ca kiểm thử vượt qua chỉ là bằng chứng, chưa phải chứng minh:** bộ kiểm thử chỉ xác nhận hành vi trên các đầu vào đã thử; tính đúng phổ quát đòi hỏi lập luận đầy đủ/tương đương trên toàn miền đầu vào cho phép, còn kiểm tra tính chất (như tính đơn điệu theo GPA) giúp phát hiện cả lớp lỗi biên **(S32–S33, S37)**.

## Tóm tắt

- **Đặc tả và phép so sánh (S5–S8):** làm rõ các điểm nhập nhằng ngôn ngữ tự nhiên trước khi lập trình; dùng `==`, biên quan hệ và ngoặc nhọn `{ }`, đồng thời kiểm thử dưới, đúng tại và trên mọi ngưỡng biên.
- **Toán tử logic và đoản mạch (S9–S13):** đặt ngoặc đơn tường minh cho `&&` và `||`, đặt điều kiện bảo vệ tiền điều kiện bên trái `&&`, và không gán giá trị bên trong điều kiện `if`.
- **Cài đặt chính sách (S14–S19, S28–S30):** kiểm tra đọc luồng và miền số học trước tiên, quy định rõ quy tắc làm tròn ngưỡng dấu phẩy động, tránh tác dụng phụ trong vị từ, và đặt tên vị từ trung gian (`hasAcademicRoute`) để dễ đọc.
- **Bảng quyết định và ảnh hưởng điều kiện (S20–S25):** liệt kê điều kiện bằng bảng quyết định và ghép cặp ca kiểm thử mà chỉ một nhân tố Boolean đổi giá trị làm đảo đầu ra (`110`, `010`, `100`, `101` cho $A \land (B \lor C)$).
- **Tính tương đương, tính đầy đủ và tổng hợp (S26–S27, S31–S42):** vận dụng bảng chân trị, định luật De Morgan, phản ví dụ tối tiểu, tính chất đơn điệu, và chuỗi `if / else if / else` loại trừ lẫn nhau (`enum class Result`) để xây dựng và bảo vệ các quyết định nhiều kết quả chính xác.

## Câu hỏi ôn tập

1. Với `bool grant(bool A, bool B, bool C)` trả về `A && (B || C)`, tại sao `(1, 1, 0)` và `(0, 0, 0)` không phát hiện được đột biến `B || C -> B`, và ca kiểm thử nào làm lộ lỗi **(S3, S24)**?
2. Đưa ra một cặp giá trị kiểm thử phân biệt `gpa >= 8.0` với `gpa > 8.0`, và giải thích vì sao chỉ thử `7.9` và `8.1` là chưa đủ **(S8, S21)**.
3. So sánh `n != 0 && total / n > 2` với `total / n > 2 && n != 0` khi `n == 0` **(S11–S12)**.
4. Trong `int x = 1; if (x = 0) { ... } else { ... }`, nhánh nào chạy và giá trị của `x` sau đó là bao nhiêu **(S13)**?
5. Tìm một phản ví dụ tối tiểu (có ít biến `true` nhất) chứng minh `x && (y || z)` không tương đương với `(x && y) || z` **(S26, S41)**.
6. Dùng định luật De Morgan để chứng tỏ `accept = conductGood && !discipline` bằng `!reject` với `reject = !conductGood || discipline` **(S27)**.
7. Trong `bool ok(bool good, bool award, bool disciplined) { return good && !disciplined || award; }`, tại sao ứng viên bị kỷ luật nhưng có giải thưởng vẫn đạt, và thêm ngoặc đơn sửa thế nào **(S31)**?
8. Hàm `bool eligible(double gpa) { return gpa >= 8.0 && gpa < 9.0; }` vi phạm tính chất chính sách nào, và cặp giá trị GPA nào làm bằng chứng **(S33)**?
9. Trong quyết định tuyển sinh của Lab 2 (`hasA`, `hasB`), tại sao `if (hasA && hasB)` phải đứng trước `else if (hasA)` trong chứng minh tính đầy đủ nhánh **(S35, S37)**?

> [!question]- Đáp án ngắn
> 1. Cả `(1, 1, 0)` và `(0, 0, 0)` cho kết quả giống hệt nhau dưới `A && (B || C)` và `A && B` (`true` và `false`, đạt độ phủ dòng 100%) vì `C` đều bằng `0`. Ca kiểm thử `(1, 0, 1)` trả về `true` cho đặc tả và `false` cho bản đột biến, làm lộ lỗi.
> 2. Thử GPA `8.0` (với `award == true, conduct == true, discipline == false`) cho `Eligible` với `>= 8.0` và `Ineligible` với `> 8.0` (ghép cặp cùng `7.99` ở phía bên kia biên). Chỉ thử `7.9` và `8.1` cho kết quả giống hệt nhau dưới cả hai toán tử.
> 3. Biểu thức đầu kiểm tra `n != 0` (`false`) rồi đoản mạch, trả về `false` an toàn mà không thực hiện phép chia. Biểu thức sau tính `total / 0` trước, gây hành vi không xác định (chia cho 0 ở số nguyên).
> 4. Nhánh `else` chạy vì `x = 0` gán `0` (`false`) cho `x`; sau đó `x == 0`.
> 5. `(x = false, y = false, z = true)`: `x && (y || z)` cho `false`, còn `(x && y) || z` cho `true`. Chỉ có một biến mang giá trị `true`.
> 6. Theo định luật De Morgan, `!( !conductGood || discipline )` bằng `!!conductGood && !discipline`, rút gọn thành `conductGood && !discipline == accept`.
> 7. Thứ tự ưu tiên nhóm `&&` chặt hơn `||`: `(good && !disciplined) || award`, nên `award == true` bỏ qua `!disciplined`. Khi gom ngoặc rõ ràng (ví dụ `(good || award) && !disciplined`, hoặc `good && award && !disciplined` tùy chính sách), `disciplined == true` luôn trả về `false`.
> 8. Vi phạm **tính đơn điệu** ("GPA cao hơn không bao giờ làm mất tư cách đủ điều kiện"): `eligible(8.5)` là `true`, nhưng `eligible(9.0)` là `false`.
> 9. Vì `(T, T)` thỏa mãn cả `hasA && hasB` lẫn `hasA`. Đặt `if (hasA)` trước sẽ chặn mất `(T, T)` khiến nhánh `"both"` không bao giờ chạy được, phá vỡ tính đầy đủ của các nhánh.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic2_Updated.pdf` ("Decisions in C++: Boolean logic, branches, policy rules, and tests", slide 1–43, tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (Chủ đề 3: Selective execution) và §7 Giáo trình (tài liệu riêng tư).
- Stephen Prata, *C++ Primer Plus*, ấn bản lần 6, SAMS, 2011 — Chương 6, "Branching Statements and Logical Operators" (trình bày `if`, `if else`, toán tử logic `&&`, `||`, `!` và thứ tự ưu tiên; nhận xét đối chiếu với đề cương §7).
- Walter Savitch, *Absolute C++*, ấn bản lần 6, Addison Wesley — Chương 2, "Flow of Control" (biểu thức Boolean, rẽ nhánh và đánh giá đoản mạch; nhận xét đối chiếu với đề cương §7).

Bài trước: [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation|Chủ đề 1]] · Môn học: [[vi/Courses/CS160/index|CS160]]
