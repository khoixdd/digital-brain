---
title: "Bài 1.4 — Biểu diễn số dấu phẩy động chuẩn IEEE 754 (IEEE 754 Floating-Point Representation)"
note_id: cs160-lecture-1-4
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.4"
order: 14
sources:
  - "week 3-float.pdf (slides 1–18)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Bryant & O'Hallaron, Computer Systems: A Programmer's Perspective, 3rd ed., Chapter 2 (§2.4)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "0a31449213b9"
tags: [cs160, ieee754, floating-point, representation, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bộ slide bổ trợ `week 3-float.pdf` (chuyển thể từ Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective*, ấn bản lần 3). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung** là phần giải thích, ví dụ minh họa và code được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Ngữ cảnh.** Trong thư mục môn CS160, `week 3-float.pdf` là bộ slide bổ trợ được giới thiệu cùng các kiểu dữ liệu cơ bản; đề cương chính thức (§5) không liệt kê số dấu phẩy động IEEE 754 thành một chủ đề đánh số riêng.

## Tổng quan

Ở [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3]], các kiểu dữ liệu C++ cơ bản gồm `float` và `double` dùng cho tính toán số thực. Phần cứng thực sự mã hóa các giá trị không nguyên, rất lớn hoặc rất nhỏ trong các từ nhị phân hữu hạn như thế nào, và vì sao phép tính dấu phẩy động đôi khi cho kết quả bất ngờ?

Bài giảng này trình bày chuẩn **IEEE 754** về biểu diễn và số học dấu phẩy động (floating point). Nội dung gồm: bố cục trường bit `(s, exp, frac)`, độ chính xác đơn/kép/mở rộng, các dạng mã hóa chuẩn hóa (normalized), phi chuẩn hóa (denormalized) và giá trị đặc biệt (`+0`, `-0`, `±∞`, `NaN`), các định dạng thu gọn minh họa dải động và phân bố không đều, làm tròn về số chẵn bằng các bit Guard/Round/Sticky, quy trình nhân và cộng, cùng quy tắc ép kiểu trong C/C++.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích dạng số học IEEE 754 $v = (-1)^s M 2^E$ và vai trò của các trường bit `s`, `exp`, `frac`;
- mã hóa và giải mã giá trị chuẩn hóa, phi chuẩn hóa, vô cực và `NaN` cho độ chính xác đơn, kép và các định dạng mẫu nhỏ;
- giải thích vì sao cần giá trị phi chuẩn hóa, vì sao `+0` và `-0` có mẫu bit khác nhau, và vì sao mật độ số dấu phẩy động dày đặc hơn về phía `0`;
- áp dụng quy tắc làm tròn về số chẵn gần nhất (round-to-even) dựa trên bộ bit Guard, Round và Sticky (`GRS`);
- theo dõi từng bước phép nhân, phép cộng dấu phẩy động, và dự đoán sai số làm tròn hoặc cắt cụt khi ép kiểu giữa `int`, `float` và `double` trong C/C++.

## 1. Chuẩn IEEE 754 và biểu diễn số dấu phẩy động

### 1.1 Bối cảnh và mục tiêu thiết kế

- **Chuẩn IEEE 754** được thiết lập vào năm **1985** làm chuẩn thống nhất cho số học dấu phẩy động, thay thế nhiều định dạng riêng lẻ của từng hãng trước đó **(S1)**.
- Chuẩn này được **mọi CPU lớn hỗ trợ** **(S1)**.
- Thiết kế của chuẩn **xuất phát từ các yêu cầu giải tích số** hơn là sự đơn giản phần cứng **(S1)**:
  - Các chuyên gia giải tích số chiếm ưu thế hơn các kỹ sư thiết kế phần cứng khi định nghĩa chuẩn.
  - Chuẩn quy định rất chặt chẽ cho **làm tròn (rounding)**, **tràn trên (overflow)** và **tràn dưới (underflow)**, dù những quy tắc này khó làm nhanh trong phần cứng **(S1)**.

### 1.2 Dạng số học và mã hóa trường bit

Mọi số dấu phẩy động IEEE biểu diễn giá trị theo dạng số học **(S2)**:

$$
v = (-1)^s \, M \, 2^E
$$

- **Bit dấu (sign bit) $s$** xác định số âm ($s = 1$) hay số dương ($s = 0$) **(S2)**.
- **Phần định trị (significand) $M$** thông thường là một giá trị phân số nhị phân trong nửa khoảng $[1.0, 2.0)$ **(S2)**.
- **Số mũ (exponent) $E$** nhân trọng số cho giá trị bằng lũy thừa của hai **(S2)**.

Ở mức bit, một từ dấu phẩy động được chia thành ba trường từ bit có trọng số lớn nhất (MSB) đến bit có trọng số nhỏ nhất (LSB) **(S2)**:

```text
[  s  |     exp     |            frac            ]
 MSB                                            LSB
```

- MSB `s` lưu trực tiếp bit dấu $s$ **(S2)**.
- Trường `exp` **mã hóa** $E$ (nhưng **không** bằng chính $E$) **(S2)**.
- Trường `frac` **mã hóa** $M$ (nhưng **không** bằng chính $M$) **(S2)**.

### 1.3 Các mức độ chính xác

Slide trình bày ba định dạng độ chính xác của IEEE 754 **(S3)**:

| Định dạng | Tổng số bit | Bit `s` | Bit `exp` ($k$) | Bit `frac` ($n$) |
| --- | --- | --- | --- | --- |
| **Độ chính xác đơn** (`float`) | 32 | 1 | 8 | 23 |
| **Độ chính xác kép** (`double`) | 64 | 1 | 11 | 52 |
| **Độ chính xác mở rộng** (chỉ Intel) | 80 | 1 | 15 | 63 hoặc 64 |

> [!note] Bổ sung — vì sao độ chính xác mở rộng của Intel ghi "63 hoặc 64-bits"
> Định dạng đơn (32-bit) và kép (64-bit) lược bỏ bit `1` đứng đầu của phần định trị chuẩn hóa (*implicit leading bit*), để lại 23 và 52 bit `frac` được lưu trữ nhằm đạt 24 và 53 bit độ chính xác. Định dạng mở rộng 80-bit x87 của Intel lưu tường minh bit nguyên đứng đầu bên trong trường phần định trị 64-bit (1 bit nguyên tường minh + 63 bit lẻ = 64 bit).

## 2. Các dạng mã hóa giá trị: chuẩn hóa, phi chuẩn hóa và giá trị đặc biệt

Tùy theo mẫu bit của trường `exp`, IEEE 754 chia toàn bộ biểu diễn thành ba trường hợp: **chuẩn hóa (normalized)**, **phi chuẩn hóa (denormalized)** và **giá trị đặc biệt (special values)** **(S4–S7)**.

```mermaid
flowchart TD
    Start["Examine exp field (k bits)"] --> CheckZero{"exp == 000...0?"}
    CheckZero -->|Yes| CheckFracZ{"frac == 000...0?"}
    CheckFracZ -->|Yes| Zero["Zero: +0 (s=0) or -0 (s=1)"]
    CheckFracZ -->|No| Denorm["Denormalized: E = 1 - Bias, M = 0.frac"]
    CheckZero -->|No| CheckOnes{"exp == 111...1?"}
    CheckOnes -->|Yes| CheckFracO{"frac == 000...0?"}
    CheckFracO -->|Yes| Inf["Infinity: +inf (s=0) or -inf (s=1)"]
    CheckFracO -->|No| NaN["NaN (Not-a-Number)"]
    CheckOnes -->|No| Norm["Normalized: E = Exp - Bias, M = 1.frac"]
```

### 2.1 Giá trị chuẩn hóa (normalized values)

Một giá trị là **chuẩn hóa** khi `exp` không toàn bit `0` và không toàn bit `1` (`exp != 000...0` và `exp != 111...1`) **(S4)**.

1. **Số mũ lệch (biased exponent).** Số mũ được mã hóa dưới dạng giá trị *có độ lệch* **(S4)**:

$$
E = \text{Exp} - \text{Bias}, \qquad \text{Bias} = 2^{k-1} - 1
$$

   trong đó $\text{Exp}$ là giá trị nguyên không dấu của trường `exp` và $k$ là số bit của `exp` **(S4)**:
   - **Độ chính xác đơn** ($k = 8$): $\text{Bias} = 127$, $\text{Exp} \in [1, 254]$, suy ra $E \in [-126, 127]$ **(S4)**.
   - **Độ chính xác kép** ($k = 11$): $\text{Bias} = 1023$, $\text{Exp} \in [1, 2046]$, suy ra $E \in [-1022, 1023]$ **(S4)**.

2. **Phần định trị với bit `1` ngầm định đứng đầu.** Phần định trị được mã hóa với bit `1` ngầm định trước dấu chấm nhị phân **(S4)**:

$$
M = 1.\text{xxx}\dots\text{x}_2
$$

   trong đó $\text{xxx}\dots\text{x}$ là các bit của trường `frac` **(S4)**:
   - Nhỏ nhất $M = 1.0$ khi `frac = 000...0` **(S4)**.
   - Lớn nhất $M = 2.0 - \varepsilon$ khi `frac = 111...1` **(S4)**.
   - Việc bỏ qua bit `1` đứng đầu giúp có thêm một bit độ chính xác "miễn phí" **(S4)**.

**Ví dụ mẫu trên slide: `float F = 15213.0;`** **(S5)**

1. Đổi $15213_{10}$ sang nhị phân và chuẩn hóa:

$$
15213_{10} = 11101101101101_2 = 1.1101101101101_2 \times 2^{13}
$$

2. Xác định bit dấu: $15213.0 > 0 \implies s = 0$ **(S5)**.
3. Xác định `frac`: bỏ phần `1.` ngầm định khỏi $M = 1.\underline{1101101101101}_2$ và đệm thêm 10 bit `0` vào bên phải 13 bit này cho đủ 23 bit **(S5)**:

   `frac = 11011011011010000000000`

4. Xác định `exp`: $E = 13$ và $\text{Bias} = 127$, nên $\text{Exp} = E + \text{Bias} = 13 + 127 = 140 = 10001100_2$ **(S5)**.
5. Ghép thành mẫu 32-bit (`0x466db400`) **(S5)**:

   `0 | 10001100 | 11011011011010000000000`

> [!example] Bổ sung — mã hóa một phân số âm: `float x = -0.75f;`
> 1. Dấu: số âm, nên $s = 1$.
> 2. Độ lớn ở hệ nhị phân: $0.75_{10} = \frac{1}{2} + \frac{1}{4} = 0.11_2 = 1.1_2 \times 2^{-1}$.
> 3. Số mũ: $E = -1 \implies \text{Exp} = -1 + 127 = 126 = 01111110_2$.
> 4. Phần lẻ: bỏ `1.` ở đầu $1.1_2$, còn lại `1` theo sau bởi 22 bit `0`: `10000000000000000000000`.
> 5. Mẫu 32-bit: `1 | 01111110 | 10000000000000000000000` (`0xbf400000`).

### 2.2 Giá trị phi chuẩn hóa (denormalized values)

Một giá trị là **phi chuẩn hóa** khi trường `exp` toàn bit `0` (`exp = 000...0`) **(S6)**.

- **Giá trị số mũ:** $E = 1 - \text{Bias}$ (lưu ý là $1 - \text{Bias}$, **không phải** $0 - \text{Bias}$) **(S6)**.
- **Phần định trị:** mã hóa với bit **`0` ngầm định đứng đầu**, tức là $M = 0.\text{xxx}\dots\text{x}_2$, với $\text{xxx}\dots\text{x}$ là các bit của `frac` **(S6)**.
- **Hai trường hợp con** **(S6)**:
  1. `exp = 000...0, frac = 000...0`: biểu diễn giá trị **0**. Do có bit dấu $s$, tồn tại hai mẫu bit phân biệt: **`+0`** ($s = 0$) và **`-0`** ($s = 1$) **(S6)**.
  2. `exp = 000...0, frac != 000...0`: biểu diễn các **số gần `0.0` nhất**, và chúng **cách đều nhau** (equispaced) **(S6)**.

> [!note] Bổ sung — giải đáp câu hỏi "(why?)" trên Slide 6 cho `+0`/`-0` và $E = 1 - \text{Bias}$
> - **Vì sao có hai số không (`+0` và `-0`)?** Thứ nhất, mọi mẫu bit đều có bit dấu $s$, nên đặt `exp = 0, frac = 0` tự nhiên tạo ra hai mẫu (`0x00000000` và `0x80000000` ở độ chính xác đơn). Thứ hai, giữ dấu cho số không giúp bảo toàn thông tin dấu khi tràn dưới (chẳng hạn chia một số âm rất nhỏ cho một số dương rất lớn sẽ tràn dưới về `-0`) và phân biệt hướng vô cực khi chia cho 0 (`1.0 / +0.0 = +∞`, còn `1.0 / -0.0 = -∞`). Trong phép so sánh số học, `+0 == -0` trả về `true`.
> - **Vì sao $E = 1 - \text{Bias}$ thay vì $0 - \text{Bias}$?** Đặt $E = 1 - \text{Bias}$ giúp các số phi chuẩn hóa có *cùng* trọng số lũy thừa với các số chuẩn hóa nhỏ nhất (`Exp = 1`, $E = 1 - \text{Bias}$). Nhờ vậy, số phi chuẩn hóa lớn nhất ($0.111\dots 1_2 \times 2^{1-\text{Bias}}$) nằm ngay liền kề dưới số chuẩn hóa nhỏ nhất ($1.000\dots 0_2 \times 2^{1-\text{Bias}}$) đúng một ULP, tránh tạo khoảng trống đột ngột quanh `0` (*gradual underflow*).

### 2.3 Giá trị đặc biệt (special values)

Một giá trị là **đặc biệt** khi trường `exp` toàn bit `1` (`exp = 111...1`) **(S7)**.

- **`exp = 111...1, frac = 000...0` — Vô cực ($\pm\infty$)** **(S7)**:
  - Biểu diễn tràn trên hoặc phép chia cho 0, theo cả chiều dương ($s = 0$) và chiều âm ($s = 1$).
  - Ví dụ: `1.0/0.0 = -1.0/-0.0 = +∞`, `1.0/-0.0 = -∞` **(S7)**.
- **`exp = 111...1, frac != 000...0` — Not-a-Number (`NaN`)** **(S7)**:
  - Biểu diễn trường hợp không thể xác định được giá trị số.
  - Ví dụ: `sqrt(-1)`, `∞ - ∞`, `∞ × 0` **(S7)**.

| Trường hợp | `exp` | `frac` | $E$ | $M$ | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| Số không | `000...0` | `000...0` | $1 - \text{Bias}$ | $0.0$ | `+0` ($s=0$) hoặc `-0` ($s=1$) |
| Phi chuẩn hóa | `000...0` | $\neq$ `000...0` | $1 - \text{Bias}$ | $0.\text{frac}_2$ | Các số sát $0$ |
| Chuẩn hóa | `000...1`–`111...0` | bất kỳ | $\text{Exp} - \text{Bias}$ | $1.\text{frac}_2$ | Các số hữu hạn thông thường |
| Vô cực | `111...1` | `000...0` | n/a | n/a | $+\infty$ ($s=0$) hoặc $-\infty$ ($s=1$) |
| `NaN` | `111...1` | $\neq$ `000...0` | n/a | n/a | Không phải số (Not-a-Number) |

## 3. Ví dụ thu gọn, phân bố giá trị và tính chất mã hóa

Slide 8 hiển thị dàn ý bài giảng và tô đậm mục **Example and properties** **(S8)**. *(Lưu ý: bộ slide `week 3-float.pdf` của CS160 lược bỏ phần mở đầu "Background: Fractional binary numbers" và phần "Summary" cuối bài trong bản gốc CS:APP.)*

### 3.1 Định dạng dấu phẩy động 8-bit và dải động

Để quan sát trực tiếp mọi mẫu bit, xét **định dạng dấu phẩy động kiểu IEEE 8-bit** **(S9)**:

- `s`: 1 bit dấu (MSB)
- `exp`: 4 bit số mũ, với $\text{Bias} = 2^{4-1} - 1 = 7$
- `frac`: 3 bit phần lẻ (LSB)

Định dạng này tuân theo cùng quy tắc chuẩn hóa, phi chuẩn hóa, `0`, `NaN` và vô cực như chuẩn IEEE 754 đầy đủ **(S9)**. Với $s = 0$ (chỉ các giá trị dương), toàn bộ dải động là **(S10)**:

| Nhóm | `s exp frac` | $E$ | Giá trị | Ghi chú trên slide |
| --- | --- | --- | --- | --- |
| Phi chuẩn hóa | `0 0000 000` | $-6$ | $0$ | $+0$ |
| Phi chuẩn hóa | `0 0000 001` | $-6$ | $\frac{1}{8} \cdot \frac{1}{64} = \frac{1}{512}$ | gần 0 nhất (closest to zero) |
| Phi chuẩn hóa | `0 0000 010` | $-6$ | $\frac{2}{8} \cdot \frac{1}{64} = \frac{2}{512}$ | |
| Phi chuẩn hóa | $\dots$ | $-6$ | $\dots$ | |
| Phi chuẩn hóa | `0 0000 110` | $-6$ | $\frac{6}{8} \cdot \frac{1}{64} = \frac{6}{512}$ | |
| Phi chuẩn hóa | `0 0000 111` | $-6$ | $\frac{7}{8} \cdot \frac{1}{64} = \frac{7}{512}$ | phi chuẩn hóa lớn nhất |
| Chuẩn hóa | `0 0001 000` | $-6$ | $\frac{8}{8} \cdot \frac{1}{64} = \frac{8}{512}$ | chuẩn hóa nhỏ nhất |
| Chuẩn hóa | `0 0001 001` | $-6$ | $\frac{9}{8} \cdot \frac{1}{64} = \frac{9}{512}$ | |
| Chuẩn hóa | $\dots$ | $\dots$ | $\dots$ | |
| Chuẩn hóa | `0 0110 110` | $-1$ | $\frac{14}{8} \cdot \frac{1}{2} = \frac{14}{16}$ | |
| Chuẩn hóa | `0 0110 111` | $-1$ | $\frac{15}{8} \cdot \frac{1}{2} = \frac{15}{16}$ | gần 1 nhất phía dưới |
| Chuẩn hóa | `0 0111 000` | $0$ | $\frac{8}{8} \cdot 1 = 1$ | |
| Chuẩn hóa | `0 0111 001` | $0$ | $\frac{9}{8} \cdot 1 = \frac{9}{8}$ | gần 1 nhất phía trên |
| Chuẩn hóa | `0 0111 010` | $0$ | $\frac{10}{8} \cdot 1 = \frac{10}{8}$ | |
| Chuẩn hóa | $\dots$ | $\dots$ | $\dots$ | |
| Chuẩn hóa | `0 1110 110` | $7$ | $\frac{14}{8} \cdot 128 = 224$ | |
| Chuẩn hóa | `0 1110 111` | $7$ | $\frac{15}{8} \cdot 128 = 240$ | chuẩn hóa lớn nhất |
| Đặc biệt | `0 1111 000` | n/a | `inf` | $+\infty$ |

Chú ý bước chuyển mượt mà giữa số phi chuẩn hóa lớn nhất ($\frac{7}{512}$) và số chuẩn hóa nhỏ nhất ($\frac{8}{512}$), đồng thời khoảng cách giữa các số kề nhau tăng gấp đôi mỗi khi $E$ tăng thêm $1$ **(S10)**.

### 3.2 Phân bố giá trị (định dạng kiểu IEEE 6-bit)

Slide 11 và 12 minh họa toàn bộ các số biểu diễn được trong **định dạng kiểu IEEE 6-bit** với $e = 3$ bit số mũ, $f = 2$ bit phần lẻ và $\text{Bias} = 2^{3-1} - 1 = 3$ **(S11–S12)**:

- **Toàn cảnh (`[-15, 15]`):** Các giá trị biểu diễn được **dày đặc hơn rõ rệt về phía 0** và thưa dần khi độ lớn tăng lên **(S11)**. Ở hai đầu, số chuẩn hóa lớn nhất là $\pm \frac{7}{4} \times 2^{6-3} = \pm 14$, còn vô cực được đánh dấu tại $\pm 15$ **(S11)**.
- **Cận cảnh (`[-1, 1]`):** Quanh điểm `0` là **8 mẫu bit phi chuẩn hóa** ($s \in \{0,1\}$, `exp = 000`, `frac` $\in \{00, 01, 10, 11\}$, với $E = 1 - 3 = -2$): $-\frac{3}{16}, -\frac{2}{16}, -\frac{1}{16}, -0, +0, +\frac{1}{16}, +\frac{2}{16}, +\frac{3}{16}$ **(S11–S12)**. Ngay bên ngoài chúng, các giá trị chuẩn hóa nối tiếp mượt mà từ $\pm \frac{1}{4} = \pm \frac{4}{16}$ với bước nhảy đều $\frac{1}{16}$ trên $[\frac{1}{4}, \frac{1}{2})$, bước nhảy $\frac{1}{8}$ trên $[\frac{1}{2}, 1)$, v.v. **(S12)**.

### 3.3 Các tính chất đặc biệt của mã hóa IEEE

1. **Số không dấu phẩy động `+0` trùng với số nguyên `0`:** toàn bộ các bit đều bằng `0` **(S13)**.
2. **Có thể (gần như) dùng phép so sánh số nguyên không dấu** trực tiếp trên biểu diễn bit **(S13)**:
   - Do `exp` nằm ở các bit cao hơn `frac`, và `exp` có độ lệch (tăng đơn điệu như số nguyên không dấu), hai số dương hữu hạn lớn hơn sẽ có mẫu bit không dấu lớn hơn.
   - Ranh giới **phi chuẩn hóa với chuẩn hóa** và **chuẩn hóa với vô cực** đều bảo toàn thứ tự đơn điệu của bit **(S13)**.
   - **Các ngoại lệ cần lưu ý** **(S13)**:
     - Phải **so sánh bit dấu trước** (số dương lớn hơn số âm, và với hai số âm thì thứ tự độ lớn đảo ngược).
     - Phải coi **`-0 == +0`** (dù mẫu bit khác nhau ở MSB).
     - **`NaN` gây rắc rối:** mẫu bit của `NaN` (`exp = 111...1, frac != 0`) lớn hơn mọi số hữu hạn và vô cực nếu xét như số nguyên không dấu, trong khi chuẩn IEEE 754 quy định phép so sánh chứa `NaN` phải hành xử khác **(S13)**.

> [!note] Bổ sung — quy tắc so sánh với `NaN` trong IEEE 754
> Theo IEEE 754, mọi phép so sánh có thứ tự (`<`, `<=`, `>`, `>=`, `==`) mà ít nhất một toán hạng là `NaN` đều trả về **`false`** — ngay cả `x == x` cũng là `false` khi `x` là `NaN`! Chỉ duy nhất `x != x` trả về `true` (đây là cách kinh điển để kiểm tra `NaN`).

## 4. Làm tròn và số học dấu phẩy động

### 4.1 Làm tròn với các bit Guard, Round và Sticky (`GRS`)

Khi kết quả trung gian có nhiều bit hơn sức chứa của trường `frac`, IEEE 754 mặc định dùng chế độ **làm tròn về số chẵn** (round-to-even / round-to-nearest-even) **(S14)**. Để quyết định có cộng thêm `1` vào bit cuối được giữ lại hay không, phần cứng theo dõi ba bit quanh ranh giới cắt trong dạng `1.BBGRXXX` **(S14)**:

- **Guard bit (`G`):** bit có trọng số nhỏ nhất (LSB) của kết quả giữ lại **(S14)**.
- **Round bit (`R`):** bit đầu tiên bị loại bỏ (nằm ngay bên phải `G`) **(S14)**.
- **Sticky bit (`S`):** phép **OR** logic của tất cả các bit còn lại nằm bên phải `R` **(S14)**.

**Điều kiện làm tròn lên** **(S14)**:

- `R = 1, S = 1`: lớn hơn hẳn một nửa khoảng cách ($> 0.5$ ULP) $\rightarrow$ **làm tròn lên** (tăng LSB thêm 1).
- `G = 1, R = 1, S = 0`: đúng điểm giữa ($= 0.5$ ULP) và `G = 1` (số lẻ) $\rightarrow$ **làm tròn về số chẵn** (tăng thêm 1 để LSB mới thành `0`).
- Trong mọi trường hợp còn lại (`R = 0`, hoặc `G = 0, R = 1, S = 0`), **không** tăng.

Sáu ví dụ làm tròn trên Slide 14 (giữ lại 3 bit sau dấu chấm `1.BBG`) **(S14)**:

| Phần phân số | `GRS` | Tăng? | Sau làm tròn | Giải thích |
| --- | --- | --- | --- | --- |
| `1.0000000` | `000` | `N` | `1.000` | $R = 0$ (nhỏ hơn nửa) |
| `1.1010000` | `100` | `N` | `1.101` | $R = 0$ (chính xác, không cần làm tròn) |
| `1.0001000` | `010` | `N` | `1.000` | Đúng điểm giữa ($0.5$), `G = 0` đã chẵn |
| `1.0011000` | `110` | `Y` | `1.010` | Đúng điểm giữa ($0.5$), `G = 1` lẻ $\rightarrow$ làm tròn thành chẵn |
| `1.0001010` | `011` | `Y` | `1.001` | $R = 1, S = 1 \implies > 0.5$ |
| `1.1111100` | `111` | `Y` | `10.000` | $R = 1, S = 1 \implies > 0.5$; nhớ (carry) lan sang trái |

> [!note] Bổ sung — vì sao dùng round-to-even?
> Nếu luôn làm tròn lên tại đúng điểm giữa `.5` ("round half up"), qua nhiều phép tính sẽ tích tụ độ lệch dương có hệ thống. Round-to-nearest-even làm tròn lên một nửa số lần hòa (khi `G = 1`) và làm tròn xuống một nửa số lần hòa (khi `G = 0`), giúp sai số làm tròn kỳ vọng cân bằng quanh `0`. Lưu ý thêm ở dòng cuối (`1.1111100` $\rightarrow$ `10.000`): làm tròn lên có thể đẩy $M$ lên $2.0$, đòi hỏi một bước chuẩn hóa lại (dịch phải $M$ và tăng $E$).

### 4.2 Phép nhân dấu phẩy động

Với hai toán hạng $(-1)^{s_1} M_1 2^{E_1}$ và $(-1)^{s_2} M_2 2^{E_2}$, **kết quả chính xác** là $(-1)^s M 2^E$ trong đó **(S15)**:

$$
s = s_1 \oplus s_2, \qquad M = M_1 \times M_2, \qquad E = E_1 + E_2
$$

**Hiệu chỉnh (chuẩn hóa, tràn số, làm tròn)** **(S15)**:

1. Nếu $M \ge 2$, dịch phải $M$ 1 bit và tăng $E$ thêm $1$ (với hai toán hạng chuẩn hóa $M_1, M_2 \in [1, 2)$, ta có $M_1 M_2 \in [1, 4)$, nên chỉ cần tối đa một lần dịch phải).
2. Nếu $E$ vượt quá miền biểu diễn, xảy ra **tràn trên** (cho $\pm\infty$).
3. **Làm tròn** $M$ cho vừa độ chính xác của `frac`.

Trong triển khai phần cứng, **khâu nặng nhọc nhất là nhân hai phần định trị** **(S15)**.

### 4.3 Phép cộng dấu phẩy động

Với $(-1)^{s_1} M_1 2^{E_1} + (-1)^{s_2} M_2 2^{E_2}$, không mất tính tổng quát giả sử $E_1 > E_2$ **(S16)**.

1. **Căn thẳng dấu chấm nhị phân:** dịch phải $(-1)^{s_2} M_2$ đi $E_1 - E_2$ vị trí bit để hai phần định trị có cùng số mũ $E_1$ **(S16)**.
2. **Cộng có dấu sau khi căn hàng:** cộng hai phần định trị có dấu để được $(-1)^s M$, với số mũ ban đầu $E = E_1$ **(S16)**.
3. **Hiệu chỉnh** **(S16)**:
   - Nếu $M \ge 2$, dịch phải $M$ và tăng $E$.
   - Nếu $M < 1$, dịch trái $M$ đi $k$ vị trí và giảm $E$ đi $k$ (để đưa $M$ trở lại $[1, 2)$).
   - Nếu $E$ vượt miền giá trị, xử lý **tràn số (overflow)**.
   - **Làm tròn** $M$ cho vừa độ chính xác của `frac`.

> [!warning] Bổ sung — tính không kết hợp (non-associativity) của phép cộng dấu phẩy động
> Vì mỗi phép cộng dấu phẩy động đều căn chỉnh số mũ và làm tròn kết quả về độ chính xác hữu hạn, **phép cộng dấu phẩy động không có tính kết hợp**: $(a + b) + c$ không phải lúc nào cũng bằng $a + (b + c)$.
> Ví dụ, trong cả C++ lẫn Python:
> - `(3.14 + 1e20) - 1e20`: khi căn `3.14` theo `1e20`, phần bit của `3.14` bị dịch trôi hoàn toàn khỏi 53 bit (hoặc 24 bit) của phần định trị, nên `3.14 + 1e20` làm tròn thành `1e20`, rồi trừ `1e20` cho kết quả **`0.0`**.
> - `3.14 + (1e20 - 1e20)`: trước tiên `1e20 - 1e20` triệt tiêu thành `0.0`, rồi `3.14 + 0.0` cho kết quả **`3.14`**.
> Tương tự, phép trừ hai số gần bằng nhau gây ra **triệt tiêu thảm khốc (catastrophic cancellation)** ($M \ll 1$, phải dịch trái $k$ bit khiến nhiễu làm tròn trước đó lộ rõ).

## 5. Số dấu phẩy động trong C và C++

Slide 17 chuyển sang mục **Floating point in C** **(S17)** (các đảm bảo và quy tắc chuyển đổi tương tự cũng áp dụng trong C++).

- **Hai mức độ chính xác được đảm bảo** **(S18)**:
  - `float` — độ chính xác đơn (IEEE 754 32-bit trên các nền tảng chuẩn).
  - `double` — độ chính xác kép (IEEE 754 64-bit trên các nền tảng chuẩn).
- **Quy tắc chuyển đổi / ép kiểu (casting)** **(S18)**:
  - Ép kiểu giữa `int`, `float` và `double` **làm thay đổi biểu diễn bit** (khác với ép kiểu giữa số nguyên có dấu và không dấu cùng độ rộng vốn giữ nguyên các bit) **(S18)**.
  - **`double` / `float` $\rightarrow$ `int`:**
    - **Cắt cụt** phần lẻ (tương đương làm tròn về 0) **(S18)**.
    - **Không xác định (undefined)** khi giá trị nằm ngoài miền `int` hoặc là `NaN` — phần cứng thường đặt thành `TMin` (ví dụ `INT_MIN` trên lệnh `cvttss2si` / `cvttsd2si` của x86-64) **(S18)**.
  - **`int` $\rightarrow$ `double`:**
    - **Chuyển đổi chính xác hoàn toàn**, miễn là `int` có độ rộng $\le 53$ bit (nên mọi `int` 32-bit chuyển sang `double` không mất bit nào) **(S18)**.
  - **`int` $\rightarrow$ `float`:**
    - **Sẽ làm tròn** theo chế độ làm tròn hiện hành (vì `float` chỉ có 24 bit độ chính xác phần định trị, các số nguyên có độ lớn $> 2^{24}$ có thể bị mất các bit thấp) **(S18)**.

> [!example] Bổ sung — chương trình C++ kiểm chứng mẫu bit, `NaN`, ép kiểu và tính không kết hợp
> Chương trình C++17 dưới đây tránh hành vi không xác định (undefined behavior) và kiểm chứng trực tiếp các ví dụ trong bài (`g++ -std=c++17`):
>
> ```cpp
> #include <cmath>
> #include <cstdint>
> #include <cstring>
> #include <iomanip>
> #include <iostream>
> 
> uint32_t float_bits(float f) {
>     uint32_t u = 0;
>     std::memcpy(&u, &f, sizeof(u));
>     return u;
> }
> 
> int main() {
>     std::cout << "15213.0f hex = 0x" << std::hex << std::setw(8) << std::setfill('0')
>               << float_bits(15213.0f) << std::dec << "\n";
> 
>     float pz = 0.0f, nz = -0.0f;
>     std::cout << "+0 == -0: " << (pz == nz)
>               << ", bits(+0)=0x" << std::hex << float_bits(pz)
>               << ", bits(-0)=0x" << float_bits(nz) << std::dec << "\n";
>     std::cout << "1.0f / -0.0f = " << (1.0f / nz) << "\n";
> 
>     double nan_val = std::sqrt(-1.0);
>     std::cout << "nan == nan: " << (nan_val == nan_val)
>               << ", nan != nan: " << (nan_val != nan_val) << "\n";
> 
>     // Non-associativity of floating-point addition
>     float a = (3.14f + 1e20f) - 1e20f;
>     float b = 3.14f + (1e20f - 1e20f);
>     std::cout << "(3.14f + 1e20f) - 1e20f = " << a << "\n";
>     std::cout << "3.14f + (1e20f - 1e20f) = " << b << "\n";
> 
>     // int -> float rounding (24-bit significand) vs int -> double (exact for 32-bit int)
>     int x = 16777217; // 2^24 + 1 -> rounds to even (2^24)
>     int y = 16777219; // 2^24 + 3 -> rounds to even (2^24 + 4)
>     std::cout << "(int)(float)16777217 = " << static_cast<int>(static_cast<float>(x)) << "\n";
>     std::cout << "(int)(float)16777219 = " << static_cast<int>(static_cast<float>(y)) << "\n";
>     std::cout << "(int)(double)16777217 = " << static_cast<int>(static_cast<double>(x)) << "\n";
>     std::cout << "(int)-3.9 = " << static_cast<int>(-3.9) << "\n";
>     return 0;
> }
> ```
>
> Kết quả chạy thực tế:
>
> ```text
> 15213.0f hex = 0x466db400
> +0 == -0: 1, bits(+0)=0x0, bits(-0)=0x80000000
> 1.0f / -0.0f = -inf
> nan == nan: 0, nan != nan: 1
> (3.14f + 1e20f) - 1e20f = 0
> 3.14f + (1e20f - 1e20f) = 3.14
> (int)(float)16777217 = 16777216
> (int)(float)16777219 = 16777220
> (int)(double)16777217 = 16777217
> (int)-3.9 = -3
> ```

## 6. Bổ sung — Bộ giải mã trường bit IEEE 754 và tính không kết hợp bằng Python

Đoạn mã Python chỉ dùng thư viện chuẩn dưới đây sử dụng `struct` để giải nén các trường bit IEEE 754 độ chính xác đơn (`>f` $\rightarrow$ `>I`) và kép (`>d` $\rightarrow$ `>Q`) thành `(s, exp, frac)`, tính số mũ thực `E` và phần định trị `M`, phân loại từng giá trị (`zero`, `denormalized`, `normalized`, `inf`, `NaN`), đồng thời minh họa tính không kết hợp của phép cộng.

```python
import struct


def decode_ieee754(x, precision="single"):
    """Decode IEEE 754 single (32-bit) or double (64-bit) bit fields using struct."""
    if precision == "single":
        bits = struct.unpack(">I", struct.pack(">f", x))[0]
        w_exp, w_frac, bias = 8, 23, 127
    elif precision == "double":
        bits = struct.unpack(">Q", struct.pack(">d", x))[0]
        w_exp, w_frac, bias = 11, 52, 1023
    else:
        raise ValueError("precision must be 'single' or 'double'")

    exp_mask = (1 << w_exp) - 1
    frac_mask = (1 << w_frac) - 1
    s = (bits >> (w_exp + w_frac)) & 1
    exp = (bits >> w_frac) & exp_mask
    frac = bits & frac_mask

    if exp == 0:
        kind = "zero" if frac == 0 else "denormalized"
        e_unbiased = 1 - bias
        mantissa = frac / (1 << w_frac)
    elif exp == exp_mask:
        kind = "inf" if frac == 0 else "NaN"
        e_unbiased = None
        mantissa = None
    else:
        kind = "normalized"
        e_unbiased = exp - bias
        mantissa = 1.0 + frac / (1 << w_frac)

    return {
        "s": s,
        "exp_bits": f"{exp:0{w_exp}b}",
        "frac_bits": f"{frac:0{w_frac}b}",
        "exp": exp,
        "E": e_unbiased,
        "M": mantissa,
        "kind": kind,
    }


d1 = decode_ieee754(15213.0, "single")
print(
    f"15213.0f: s={d1['s']} exp={d1['exp_bits']}({d1['exp']}) "
    f"E={d1['E']} M={d1['M']} frac={d1['frac_bits']} [{d1['kind']}]"
)

for label, val in [
    ("-0.0", -0.0),
    ("min_denorm", 2.0**-149),
    ("inf", float("inf")),
    ("nan", float("nan")),
]:
    d = decode_ieee754(val, "single")
    frac_nz = int(d["frac_bits"], 2) != 0
    print(f"{label}: s={d['s']} exp={d['exp_bits']} frac_nz={frac_nz} E={d['E']} [{d['kind']}]")

d64 = decode_ieee754(0.1, "double")
print(f"0.1 (double): s={d64['s']} exp={d64['exp_bits']}({d64['exp']}) E={d64['E']} [{d64['kind']}]")

lhs = (3.14 + 1e20) - 1e20
rhs = 3.14 + (1e20 - 1e20)
print(f"non-assoc: (3.14+1e20)-1e20={lhs}, 3.14+(1e20-1e20)={rhs}")
# 15213.0f: s=0 exp=10001100(140) E=13 M=1.8570556640625 frac=11011011011010000000000 [normalized]
# -0.0: s=1 exp=00000000 frac_nz=False E=-126 [zero]
# min_denorm: s=0 exp=00000000 frac_nz=True E=-126 [denormalized]
# inf: s=0 exp=11111111 frac_nz=False E=None [inf]
# nan: s=0 exp=11111111 frac_nz=True E=None [NaN]
# 0.1 (double): s=0 exp=01111111011(1019) E=-4 [normalized]
# non-assoc: (3.14+1e20)-1e20=0.0, 3.14+(1e20-1e20)=3.14
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Số mũ của số phi chuẩn hóa là $1 - \text{Bias}$, không phải $0 - \text{Bias}$.** Dùng $1 - \text{Bias}$ giúp bậc độ lớn của số phi chuẩn hóa khớp với số mũ nhỏ nhất của số chuẩn hóa, không tạo khoảng nhảy hổng giữa giá trị phi chuẩn hóa lớn nhất và giá trị chuẩn hóa nhỏ nhất.
- **`+0` và `-0` có mẫu bit khác nhau.** Tuy `+0 == -0` là `true`, `-0` có `s = 1`, làm thay đổi kết quả những phép tính như `1.0 / -0.0 = -∞`.
- **Các số dấu phẩy động KHÔNG cách đều nhau.** Khoảng cách giữa hai số liên tiếp nhân đôi qua mỗi lũy thừa của 2; mật độ số dày nhất gần `0` và thưa dần ở giá trị lớn.
- **Phép cộng dấu phẩy động KHÔNG có tính kết hợp.** Do làm tròn sau mỗi phép tính, `(a + b) + c` có thể khác `a + (b + c)`.
- **Ép kiểu `int` $\leftrightarrow$ `float`/`double` làm thay đổi mẫu bit.** Một `int` 32-bit chuyển sang `double` luôn chính xác (phần định trị 53 bit), nhưng chuyển sang `float` (phần định trị 24 bit) sẽ bị làm tròn khi $|x| > 2^{24}$. Đổi `float`/`double` sang `int` sẽ cắt cụt về 0 và không xác định nếu tràn miền hoặc là `NaN`.
- **`NaN` không bằng bất kỳ giá trị nào, kể cả chính nó.** Phép so sánh bit dạng số nguyên không dấu sẽ sai với `NaN` (cũng như với số âm hoặc `-0` nếu không xử lý dấu riêng).

## Tóm tắt

- IEEE 754 mã hóa giá trị dạng $(-1)^s M 2^E$ qua ba trường: bit dấu `s`, số mũ lệch `exp` và phần lẻ `frac`.
- Trường `exp` chia biểu diễn thành **phi chuẩn hóa** (`exp = 000...0`, $E = 1 - \text{Bias}$, $M = 0.\text{frac}$, gồm cả $\pm 0$), **chuẩn hóa** (`0 < Exp < 2^k - 1`, $E = \text{Exp} - \text{Bias}$, $M = 1.\text{frac}$) và **giá trị đặc biệt** (`exp = 111...1`: $\pm\infty$ khi `frac = 0`, `NaN` khi `frac != 0`).
- Độ chính xác đơn dùng `(1, 8, 23)` bit ($\text{Bias} = 127$); độ chính xác kép dùng `(1, 11, 52)` bit ($\text{Bias} = 1023$).
- Chế độ làm tròn mặc định là **round-to-even**, quyết định bằng bộ bit Guard (`G`), Round (`R`), Sticky (`S`): tăng khi `(R=1 và S=1)` hoặc `(G=1, R=1, S=0)`.
- Phép cộng căn chỉnh số mũ trước khi cộng và chuẩn hóa/làm tròn sau đó (làm mất tính kết hợp); phép nhân XOR bit dấu, nhân phần định trị, cộng số mũ rồi chuẩn hóa/làm tròn.
- Trong C/C++, `double`/`float` $\rightarrow$ `int` cắt cụt về 0 (không xác định khi tràn/`NaN`), `int` 32-bit $\rightarrow$ `double` chính xác, còn `int` $\rightarrow$ `float` có thể bị làm tròn.

## Câu hỏi ôn tập

1. Trong chuẩn IEEE 754 độ chính xác đơn, độ rộng bit của `s`, `exp`, `frac` là bao nhiêu và $\text{Bias}$ bằng bao nhiêu?
2. Hãy mã hóa `15213.0` thành `float` IEEE 754 32-bit mà không nhìn lại ví dụ đã giải.
3. Vì sao số mũ của số phi chuẩn hóa được định nghĩa là $E = 1 - \text{Bias}$ thay vì $E = 0 - \text{Bias}$?
4. Phân biệt `exp = 111...1, frac = 000...0` với `exp = 111...1, frac != 000...0` và nêu một phép toán tạo ra từng trường hợp.
5. Trong định dạng mẫu 8-bit (`s=1, exp=4, frac=3, Bias=7`), mẫu bit và giá trị hữu tỷ chính xác của số phi chuẩn hóa lớn nhất và số chuẩn hóa nhỏ nhất là gì?
6. Giải thích vì sao không thể so sánh các số dấu phẩy động thuần túy bằng phép so sánh số nguyên không dấu trên mẫu bit nếu không kiểm tra các trường hợp đặc biệt.
7. Dùng các bit `GRS`, hãy làm tròn `1.0001000`, `1.0011000` và `1.1111100` về 3 bit phần lẻ (`1.BBG`) theo quy tắc round-to-even.
8. Trình bày các bước căn chỉnh và hiệu chỉnh cho phép cộng dấu phẩy động $(-1)^{s_1} M_1 2^{E_1} + (-1)^{s_2} M_2 2^{E_2}$ ($E_1 > E_2$).
9. Vì sao chuyển đổi `int` 32-bit sang `double` luôn chính xác, trong khi chuyển sang `float` có thể mất độ chính xác?
10. Điều gì xảy ra khi ép kiểu `float` hoặc `double` sang `int` trong C/C++, cả với giá trị bình thường như `-3.9` lẫn với `NaN` hoặc giá trị vượt miền?

> [!question]- Đáp án ngắn
> 1. `s`: 1 bit, `exp`: 8 bit, `frac`: 23 bit; $\text{Bias} = 2^{8-1} - 1 = 127$.
> 2. $15213_{10} = 1.1101101101101_2 \times 2^{13}$, nên $s = 0$, $\text{Exp} = 13 + 127 = 140 = 10001100_2$, `frac = 11011011011010000000000`, cho ra `0 10001100 11011011011010000000000` (`0x466db400`).
> 3. Để khớp với số mũ của các số chuẩn hóa nhỏ nhất ($\text{Exp} = 1 \implies E = 1 - \text{Bias}$), giúp giá trị phi chuẩn hóa lớn nhất nằm sát ngay dưới giá trị chuẩn hóa nhỏ nhất mà không có khe hở.
> 4. `frac = 0` là $\pm\infty$ (ví dụ `1.0 / 0.0`); `frac != 0` là `NaN` (ví dụ `sqrt(-1)` hoặc `∞ - ∞`).
> 5. Phi chuẩn hóa lớn nhất: `0 0000 111` $= \frac{7}{8} \cdot 2^{-6} = \frac{7}{512}$; chuẩn hóa nhỏ nhất: `0 0001 000` $= \frac{8}{8} \cdot 2^{-6} = \frac{8}{512}$.
> 6. Cần xử lý bit dấu trước (số âm đảo chiều thứ tự), coi `-0` (`0x80000000`) bằng `+0` (`0x00000000`), và xử lý `NaN` (mẫu bit của `NaN` lớn hơn mọi số hữu hạn và vô cực dù phép so sánh IEEE với `NaN` trả về `false`).
> 7. `1.0001000` (`GRS=010`) $\rightarrow$ `1.000`; `1.0011000` (`GRS=110`) $\rightarrow$ `1.010`; `1.1111100` (`GRS=111`) $\rightarrow$ `10.000`.
> 8. Dịch phải $M_2$ đi $E_1 - E_2$ bit để căn dấu chấm nhị phân, cộng có dấu hai phần định trị với số mũ $E_1$, rồi hiệu chỉnh: dịch phải và tăng $E$ nếu $M \ge 2$, dịch trái $k$ bit và giảm $E$ đi $k$ nếu $M < 1$, kiểm tra tràn và làm tròn $M$.
> 9. `double` có 53 bit độ chính xác phần định trị (1 bit ngầm + 52 bit `frac`), chứa trọn mọi số nguyên 32-bit; `float` chỉ có 24 bit (1 bit ngầm + 23 bit `frac`), nên số nguyên vượt $2^{24}$ phải làm tròn.
> 10. Giá trị bình thường bị cắt cụt về 0 (`(int)-3.9 == -3`); giá trị vượt miền hoặc `NaN` là hành vi không xác định trong C/C++ và thường trả về `TMin` (`INT_MIN`) trên phần cứng.

## Tài liệu tham khảo

- Slide bài giảng: `week 3-float.pdf`, CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản; chuyển thể từ Bryant & O'Hallaron, *CS:APP* ấn bản lần 3).
- Đề cương môn CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (tài liệu riêng tư; lưu ý `week 3-float.pdf` là bộ slide bổ trợ không nằm thành chủ đề riêng trong đề cương).
- Randal E. Bryant and David R. O'Hallaron, *Computer Systems: A Programmer's Perspective*, 3rd ed., Pearson, 2016 — Chapter 2, §2.4 "Floating Point".

Bài trước: [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3]] · Môn học: [[vi/Courses/CS160/index|CS160]]
