---
title: "Chủ đề 3 — Tính toán lặp: Vòng lặp, Bất biến, Điều kiện dừng và Chi phí (Repeated Computation)"
note_id: programming-and-algorithms-repeated-computation-and-invariants
lang: vi
type: article
order: 103
sources:
  - "Programming: topic 3, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 3e064ad64473
tags:
  - programming-and-algorithms
  - loops
  - invariants
  - termination
  - complexity
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 3, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi sâu hơn vào [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]]; hãy đọc bài đó trước.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Viết một vòng lặp chạy được thì dễ; viết một vòng lặp **đáng tin** thì không. Chủ đề này cho bạn ba công cụ để kiểm tra vòng lặp **trên giấy**, đúng thứ mà đề thi viết yêu cầu: một **bảng trạng thái** để lần vết, một **bất biến (invariant)** để giải thích vì sao nó tính đúng, và một **đại lượng giảm (variant)** để giải thích vì sao nó dừng. Chủ đề cũng đếm khối lượng công việc mà các vòng lặp thực hiện.

Mục tiêu học tập (S2): lần vết vòng `for` và `while` bằng bảng trạng thái; chọn biên vòng lặp khớp với yêu cầu; phát biểu bất biến và lập luận về điều kiện dừng; ước lượng số lần lặp và kiểm thử các trường hợp biên. Mỗi phần có mức **Core** (viết và lần vết vòng lặp đáng tin) và mức **Explore** (chứng minh vòng lặp và phân tích cách nó hỏng) (S1).

Chủ đề đi theo chương trình (S4):

1. lặp lại và lần vết (S5–S9, S15–S16);
2. cộng dồn, vòng lặp nhập liệu và biên (S10–S14);
3. bất biến và điều kiện dừng (S17–S25, S28–S30);
4. phân tích chữ số, chi phí và các câu đố sâu hơn (S26–S27, S31–S41);
5. ôn tập (S39, S42–S43).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]] (`while`, `do … while`, `for`).

## 1. Lặp lại và lần vết

### 1.1 Vòng lặp là một chuỗi chuyển trạng thái

Một vòng lặp có một **trạng thái ban đầu**; mỗi lần lặp **biến đổi** trạng thái; một **điều kiện** quyết định có lặp thêm lần nữa hay không (S5).

```cpp
int i = 0;
while (i < 3) {
  std::cout << i << " ";
  ++i;
}
```

Dùng `for` khi **kiểu lặp đã rõ** (đếm), và `while` khi việc dừng phụ thuộc vào **dữ liệu nhập hay một trạng thái đang thay đổi**; dạng nào cũng diễn đạt được cùng một phép tính (S6).

### 1.2 Lần vết trước khi chạy: bảng trạng thái

Một **bảng trạng thái (state table)** tách riêng điều kiện, thân và bước cập nhật; **lần kiểm tra cuối cùng, thất bại, cũng là một phần của lần vết** (S7):

| `i` trước | `i < 3` | in ra | `i` sau |
| --- | --- | --- | --- |
| 0 | true | 0 | 1 |
| 1 | true | 1 | 2 |
| 2 | true | 2 | 3 |
| 3 | **false** | – | – |

Vậy chương trình in `0 1 2` và kết thúc với `i == 3` (S5).

### 1.3 Quy ước đếm và lỗi lệch một

Với `0 ≤ i < n`, thân chạy **n** lần (nếu n ≥ 0); với `1 ≤ i ≤ n`, thân cũng chạy **n** lần; hai dạng này cho **các giá trị chỉ số khác nhau** (S8):

```cpp
for (int i=0; i<n; ++i) { /* 0..n-1 */ }
for (int i=1; i<=n; ++i) { /* 1..n */ }
```

**"Tòa án lỗi"** (S9). Yêu cầu: in các số nguyên từ 1 tới n, kể cả n.

```cpp
for (int i = 1; i < n; ++i)
  std::cout << i << " ";
```

> [!question]- Tự kiểm tra (S8–S9)
> **n = 0, 1, 4** với hai quy ước: 0 lần, 1 lần, 4 lần ở cả hai; dạng đầu in các chỉ số `0 … n−1`, dạng sau in `1 … n`.
>
> **Tòa án lỗi.** Dữ liệu đầu tiên làm lộ giá trị bị thiếu là **n = 1**: yêu cầu nói phải in `1`, nhưng `1 < 1` sai và không có gì được in. Với mọi n ≥ 1, giá trị n đều bị thiếu. Sửa: `i <= n`.

### 1.4 Vòng lặp lồng nhau

**Vòng trong chạy trọn vẹn cho mỗi lần lặp của vòng ngoài**; tổng công việc là **tổng độ dài các vòng trong** (S15). Khi cả hai vòng đều chạy n lần, công việc tăng như $n^2$ (S15). Nếu độ dài vòng trong phụ thuộc vào `i`, như vòng **tam giác**, tổng là $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ (S16):

```cpp
for (int i=1; i<=n; ++i)
  for (int j=1; j<=i; ++j)
    ++count;
```

Câu đố mở đầu (S3) là một vòng **điều hòa (harmonic)**, trong đó biên vòng trong **co lại** khi `i` tăng:

```cpp
long long count=0;
for (int i=1; i<=n; ++i)
  for (int j=1; j<=n/i; ++j)
    ++count;
```

> [!question]- Tự kiểm tra (S3, S15–S16)
> - **Vòng vuông, n = 3**: 3 × 3 = **9**.
> - **Vòng tam giác, n = 4**: 1 + 2 + 3 + 4 = **10** = 4 × 5 / 2.
> - **Vòng điều hòa, n = 8**: độ dài các vòng trong là 8/1, 8/2, …, 8/8 theo phép chia nguyên: **8, 4, 2, 2, 1, 1, 1, 1**, tổng **20**.
> - **Explore: bậc của nó.** Tổng xấp xỉ $n(1 + \frac12 + \frac13 + \dots + \frac1n)$, và tổng điều hòa đó tăng như $\ln n$, nên công việc tăng như $n \log n$: nằm giữa n và $n^2$.

## 2. Cộng dồn, vòng lặp nhập liệu và biên

### 2.1 Biến cộng dồn

**Khởi tạo biến cộng dồn (accumulator) bằng giá trị đơn vị (identity value)** (0 cho tổng, 1 cho tích), cộng phần đóng góp của mỗi lần lặp, và mô tả **những gì đã được xử lý tới lúc đó** (S10):

```cpp
long long sum = 0;
for (int i = 1; i <= n; ++i)
  sum += i;
```

### 2.2 Bài thực hành 1: tổng và trung bình

Đọc n, rồi n số nguyên. Core: đếm và cộng chúng, và in trung bình khi n > 0. Explore: xử lý tràn số và nhập liệu thất bại. Xử lý các giá trị **ngay khi chúng tới**, không dùng mảng (S11). Kiểm thử (S12): n = 0 (không có trung bình, thông báo rõ ràng); n = 1 (trung bình chính là giá trị đó); lẫn số dương và số âm; thiếu một giá trị (lỗi nhập liệu).

> [!example]- Bổ sung — Một bản phác thảo
> ```text
> read n; if it fails or n < 0 → error
> sum = 0 (long long), count = 0
> repeat n times:
>     read x; if it fails → "missing value" error, stop
>     sum += x; count += 1
> if count == 0 → "no values, no average"
> else print (double)sum / count
> ```
> Dùng `long long` cho `sum` và đổi sang `double` trước khi chia giúp tránh cả tràn số (với n hợp lý) lẫn phép chia nguyên.

### 2.3 Giá trị canh và nhập liệu thất bại

Một **giá trị canh (sentinel)** là một giá trị đặc biệt báo chương trình **dừng**; nó **không thuộc dữ liệu**. Nhập liệu **thất bại** là một lý do dừng khác (S13):

```cpp
int x{};
while (std::cin >> x && x != -1) {
  // process x
}
```

Phép tính ngắn mạch làm cho điều này an toàn: vế phải `x != -1` chỉ được tính **sau khi việc đọc đã thành công**, nên một giá trị `x` cũ không bao giờ bị dùng sau một lần đọc thất bại (S14).

> [!question]- Tự kiểm tra (S10, S13)
> **Lần vết vòng tổng với n = 4**: trước i = 1, 2, 3, 4, 5, tổng là 0, 1, 3, 6, 10. Trước mỗi `i`, **`sum` là tổng của 1 … i − 1**.
>
> **Nếu −1 là một giá trị hợp lệ thì sao?** Khi đó nó không thể làm giá trị canh: hãy đọc số lượng trước, dùng một giá trị nằm ngoài miền dữ liệu, hoặc dừng ở cuối dữ liệu nhập.

## 3. Bất biến và điều kiện dừng

### 3.1 Vì sao vòng lặp dừng: đại lượng giảm

Một **đại lượng giảm (variant)** là một **đại lượng không âm giảm đi** sau mỗi lần lặp; vì nó không thể giảm mãi, vòng lặp phải dừng. Với `i` chạy từ 0 tới n, đại lượng giảm là $n - i$ (S17). **Bước cập nhật phải xảy ra trên mọi đường đi tiếp tục vòng lặp** (S17).

Hai kiểu hỏng kinh điển:

- **Đếm ngược với unsigned** (S18): `for (unsigned i=3; i>=0; --i)` không bao giờ dừng. Một `unsigned` luôn ≥ 0, và sau 0 nó **quay vòng** thành 4294967295. Nó in `3 2 1 0 4294967295 …`. Lập luận về điều kiện dừng đã giả định `i` có thể âm, điều không đúng với unsigned.
- **`continue` bỏ qua bước cập nhật** (S19):

```cpp
int i=0;
while (i<n) {
  if (skip(i)) continue;
  ++i;
}
```

> [!question]- Tự kiểm tra (S18–S19)
> **Sửa vòng đếm ngược mà không đổi kiểu**: `for (unsigned i = 4; i-- > 0; )` kiểm tra rồi mới giảm, in ra 3 2 1 0; hoặc thêm `if (i == 0) break;` ở cuối thân.
>
> **Dữ liệu làm kẹt vòng lặp ở S19**: bất kỳ n > 0 nào mà `skip(0)` đúng: `continue` nhảy về phép kiểm tra với `i` vẫn bằng 0, mãi mãi.

### 3.2 Bất biến vòng lặp

Một **bất biến vòng lặp (loop invariant)** là một phát biểu **đúng trước mọi lần kiểm tra điều kiện** (S20). Chứng minh nó gồm ba bước (S20):

1. **khởi tạo (initialization)**: nó đúng trước lần kiểm tra đầu tiên;
2. **duy trì (maintenance)**: nếu nó đúng trước một lần lặp thì vẫn đúng sau lần lặp đó;
3. **kết thúc (termination)**: khi vòng lặp dừng, bất biến **cùng với điều kiện thoát** cho ra kết quả.

**Bất biến của vòng tổng** (S21): trước lần lặp i, `sum = 1 + … + (i − 1)`. Ban đầu i = 1 và sum = 0 (tổng rỗng). Cộng thêm i làm nó đúng cho i + 1. Khi vòng lặp dừng, i = n + 1, nên sum = 1 + … + n.

**Bất biến và mục tiêu** (S24): mục tiêu ("tổng là đúng") chỉ mô tả **lúc thoát**; bất biến mô tả **mọi trạng thái trung gian**, và có ích khi nó **đủ mạnh** để suy ra mục tiêu lúc thoát. "sum là tổng của 1 … i − 1" là một phát biểu như vậy.

> [!question]- Tự kiểm tra (S25)
> ```cpp
> int count=0;
> for (int i=1; i<=n; ++i) {
>   if (i%2==0) ++count;
> }
> ```
> **Bất biến ở đầu vòng lặp:** `count` là số các số chẵn trong 1 … i − 1 (nó **chưa** tính `i` hiện tại). Lúc thoát (i = n + 1): `count` = số các số chẵn trong 1 … n, tức n / 2.

### 3.3 Bình phương lặp (Explore)

```cpp
long long r=1, x=3; unsigned e=13;
while (e) {
  if (e%2) r*=x;
  e/=2;
  if (e) x*=x;
}
std::cout << r;
```

(S22) **Bất biến** (S23): ở mỗi đầu vòng lặp, $r \cdot x^e = 3^{13}$. Nếu e chẵn, $x^e = (x^2)^{e/2}$; nếu e lẻ, một thừa số x được chuyển sang r. Chia đôi một e dương cho lập luận dừng; khi e = 0, bất biến nói rằng $r = 3^{13}$ (S23).

> [!question]- Tự kiểm tra (S22–S23): lần vết
> | Đầu vòng | r | x | e | Số phép nhân tới lúc đó |
> | --- | --- | --- | --- | --- |
> | 1 | 1 | 3 | 13 | 0 |
> | 2 | 3 | 9 | 6 | 2 (r·x, x·x) |
> | 3 | 3 | 81 | 3 | 3 (x·x) |
> | 4 | 243 | 6561 | 1 | 5 (r·x, x·x) |
> | thoát | 1594323 | 6561 | 0 | **6** (r·x) |
>
> Kết quả `1594323` = $3^{13}$ chỉ với 6 phép nhân thay vì 12. **e = 0** phải trả về 1 vì $x^0 = 1$ với mọi cơ số khác 0: thân vòng lặp không chạy lần nào và r vẫn là 1.

### 3.4 Tràn số và các nghĩa vụ chứng minh khác

- Kể cả khi mọi dữ liệu nhập đều vừa một `int`, **tổng cộng dồn có thể không vừa**: hai giá trị 2 147 483 647 đều là `int` hợp lệ, nhưng tổng của chúng 4 294 967 294 thì không (S28). Chứng minh giả định phép tính luôn xác định; hãy kiểm tra một cận hoặc dùng kiểu rộng hơn như `long long` (S28).
- `continue` nhảy sang lần lặp tiếp theo; `break` thoát khỏi vòng lặp. Cả hai đều **thay đổi những gì phải chứng minh** (S29).

```cpp
for (int i=1; i<=n; ++i) {
  if (i%2!=0) continue;
  std::cout << i << " ";
}
```

in `2 4 6` với n = 6 (S29).

**Tìm giá trị lớn nhất không dùng mảng** (S30): xử lý n giá trị như một dòng dữ liệu; bất biến là "trước khi đọc phần tử i, `best` là giá trị lớn nhất trong các phần tử đã đọc"; khởi tạo `best` bằng phần tử **đầu tiên** khi n > 0.

## 4. Chữ số, chi phí và các câu đố sâu hơn

### 4.1 Bài thực hành 2: phân tích chữ số

Đọc một số n không âm; đếm số chữ số và tính tổng các chữ số; **n = 0 có một chữ số** (S26):

```cpp
int digits=0, sum=0;
do {
  sum += n%10;
  ++digits;
  n/=10;
} while (n!=0);
```

Mấu chốt là `do … while`: nó chạy **ít nhất một lần**, nên n = 0 cho 1 chữ số. Kiểm thử (S26): n = 0 → 1 chữ số, tổng 0; n = 7 → 1, 7; n = 1200 → 4 chữ số, tổng 3. **Bất biến** (S27): số ban đầu = phần đã xử lý + vị trí × phần còn lại, trong đó mỗi bước bỏ đi chữ số cuối của `remaining`, và tổng chữ số đã cộng dồn đúng các chữ số đã bị bỏ đi.

### 4.2 Chi phí của công việc lặp lại

Hai vòng lặp cùng đúng có thể có **thời gian chạy rất khác nhau**. **Hãy đếm số lần lặp trước khi đo thời gian**; ký hiệu tiệm cận mô tả **tốc độ tăng**, không phải một tốc độ cố định (S31). Với n = 1000: n lần lặp là 1 000, $n^2$ là 1 000 000.

### 4.3 Biên trong số học hữu hạn (Explore)

- `for (int i=1; i<=n; ++i)` với **n = INT_MAX** không bao giờ dừng đúng: `i <= INT_MAX` luôn đúng, và `++i` vượt quá INT_MAX là tràn số có dấu, tức hành vi không xác định (S32). Hãy nêu một cận thực tế cho dữ liệu nhập, hoặc dùng một dạng lặp khác.
- **Một biên thay đổi** (S33–S34):

```cpp
int n=5;
for (int i=0; i<n; ++i) {
  --n;
}
```

chạy **3** lần: (i, n) đi (0, 5) → (1, 4) → (2, 3) → (3, 2), và `3 < 2` làm nó dừng. Đại lượng giảm n − i giảm 2 sau mỗi lần lặp (5, 3, 1, rồi −1), nên "chạy n lần" là sai (S34).

### 4.4 Thuật toán Euclid

```cpp
unsigned a=144, b=89;
while (b!=0) {
  unsigned r=a%b;
  a=b; b=r;
}
std::cout << a;
```

(S35) Cặp (a, b) thay đổi nhưng **tập ước chung của chúng giữ nguyên**; `b` là một **đại lượng giảm không âm**, vì số dư luôn nhỏ hơn số chia.

> [!question]- Tự kiểm tra (S35)
> Các số dư là 55, 34, 21, 13, 8, 5, 3, 2, 1, 0, và kết quả là **1**: 144 và 89 không có ước chung nào ngoài 1. **Vì sao dùng số Fibonacci?** 144 và 89 là hai số Fibonacci liên tiếp, và mỗi số dư là số Fibonacci liền trước: các số dư giảm **chậm nhất có thể**, nên đây là trường hợp xấu nhất của Euclid.

### 4.5 Kiểm tra số nguyên tố

Với n ≥ 2, tìm một ước d với **2 ≤ d ≤ n/d** (S37):

```cpp
for (int d=2; d<=n/d; ++d) {
  if (n%d==0) return false;
}
return true;
```

**Vì sao như vậy là đủ** (S38): nếu n = a × b với cả a và b lớn hơn √n, thì a × b > n; vậy một hợp số n luôn có một ước **không lớn hơn √n**, và vòng lặp tìm đúng trong khoảng đó. d tăng sau mỗi lần thử không thành công, nên vòng lặp dừng (S41).

> [!question]- Tự kiểm tra (S37–S38, S41)
> - **Vì sao `d <= n/d` thay vì `d*d <= n`?** Với n gần INT_MAX, `d*d` có thể tràn; `n/d` thì không.
> - **n = 2**: `2 <= 2/2 = 1` sai, nên không thử ước nào → nguyên tố. **n = 4**: d = 2 chia hết 4 → hợp số. **n = 9**: d = 2 không, d = 3 chia hết → hợp số. **n = 25**: d = 2, 3, 4 không, d = 5 chia hết → hợp số.
> - **Vì sao n = 1 cần xử lý riêng**: vòng lặp không làm gì và sẽ trả về "nguyên tố", nhưng theo định nghĩa 1 không phải số nguyên tố.

### 4.6 Một công thức thay cho vòng lặp

Tổng 1 + … + n có **công thức đóng (closed form)** (S40):

```cpp
long long sum = 1LL * n * (n + 1) / 2;
```

Nó thay n lần lặp bằng ba phép tính, nhưng các giá trị trung gian vẫn có thể tràn: `n + 1` được tính trong `int`, nên với n = INT_MAX nó tràn **trước** phép nhân (S40).

## 5. Ôn tập

**Phiếu kết thúc buổi học** (S39): phát biểu bất biến cho một vòng tổng; đưa ra lập luận dừng cho một vòng đếm; giải thích trường hợp chữ số n = 0; tìm một lỗi do biên thay đổi gây ra.

**Tổng hợp** (S42): một sinh viên khẳng định đoạn code này đúng với mọi n không âm:

```cpp
int s=0;
for (int i=1; i<=n; ++i) s+=i;
```

> [!question]- Tự kiểm tra (S39, S42)
> - Lần vết: n = 0 → 0; n = 1 → 1; n = 4 → 10.
> - Bất biến: trước lần lặp i, s = 1 + … + (i − 1). Đại lượng giảm: n + 1 − i.
> - **Một khẳng định mà code không bảo đảm được với mọi n kiểu int**: "s = n(n+1)/2". Nó bị tràn khi n(n+1)/2 vượt INT_MAX, tức với n ≥ 65 536; và với n = INT_MAX thì chính vòng lặp làm tràn `i`.
> - Đáp án phiếu kết thúc: bất biến tổng ở trên; "n − i không âm và giảm 1"; n = 0 có một chữ số, cần `do … while` hoặc một trường hợp riêng; vòng lặp có biên co lại ở mục 4.3.

**Tiếp theo** (S43): mảng và dữ liệu đánh chỉ số; hãy mang theo một câu hỏi về chuyện gì xảy ra khi chỉ số vượt ra ngoài mảng.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Điền bảng trạng thái** cho một vòng lặp, kể cả lần kiểm tra thất bại cuối cùng; cho biết kết quả in ra và các giá trị cuối (S5, S7).
> - **Đếm số lần lặp**: `i < n` và `i <= n`; vòng lồng hình vuông ($n^2$), tam giác ($n(n+1)/2$) và điều hòa (S3, S8, S15–S16).
> - **Tìm dữ liệu gây lỗi lệch một** (S9) và **dữ liệu làm vòng lặp chạy mãi** (đếm ngược với unsigned, `continue` bỏ qua cập nhật, `i <= INT_MAX`) (S18–S19, S32).
> - **Phát biểu bất biến** cho vòng tổng, đếm, tìm max hay chữ số, và **ba bước chứng minh** (S20–S27, S30).
> - **Đưa ra đại lượng giảm** (một đại lượng không âm giảm dần) để chứng minh vòng lặp dừng (S17, S34–S35).
> - **Lần vết** bình phương lặp, thuật toán Euclid và kiểm tra số nguyên tố (S22, S35, S37–S38).
> - **Tràn số trong biến cộng dồn và công thức** (S28, S40).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Lần vết kết thúc ở lần chạy thân cuối cùng."** Nó kết thúc ở lần kiểm tra điều kiện thất bại (S7).
- **"`for (unsigned i = n; i >= 0; --i)` đếm ngược về 0."** Nó không bao giờ dừng (S18).
- **"Bất biến là đáp án cuối cùng."** Nó đúng ở mọi đầu vòng lặp; đáp án được suy ra lúc thoát (S20, S24).
- **"Vòng lặp chạy n lần"** là sai khi biên thay đổi bên trong vòng lặp (S33–S34).
- **"Nếu mọi dữ liệu nhập đều vừa thì tổng cũng vừa."** Có thể không (S28).
- **"`d * d <= n` luôn an toàn."** Nó có thể tràn; `d <= n / d` thì không (S37).

## Tóm tắt

| Ý chính | Quy tắc | Slide |
| --- | --- | --- |
| Vòng lặp = chuyển trạng thái | trạng thái đầu, biến đổi, điều kiện | S5–S6 |
| Bảng trạng thái | gồm cả lần kiểm tra thất bại cuối cùng | S7 |
| Đếm | `0..n-1` và `1..n` đều chạy n lần | S8–S9 |
| Biến cộng dồn | bắt đầu bằng giá trị đơn vị | S10 |
| Vòng lặp có giá trị canh | `while (cin >> x && x != -1)` | S13–S14 |
| Công việc lồng nhau | tổng độ dài vòng trong: $n^2$, $n(n+1)/2$, $\approx n \log n$ | S3, S15–S16 |
| Đại lượng giảm | không âm, giảm dần: chứng minh vòng lặp dừng | S17–S19 |
| Bất biến | khởi tạo, duy trì, kết thúc | S20–S25 |
| Bình phương lặp | $r \cdot x^e$ không đổi; $3^{13}$ với 6 phép nhân | S22–S23 |
| Chữ số | `do … while`; n = 0 có một chữ số | S26–S27 |
| Tràn số | biến cộng dồn, `i <= INT_MAX`, `n + 1` | S28, S32, S40 |
| Euclid, số nguyên tố | số dư giảm dần; ước tới √n | S35, S37–S38, S41 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **state table** (bảng trạng thái) | bảng giá trị các biến ở mỗi lần kiểm tra điều kiện |
| **off-by-one** (lệch một) | vòng lặp chạy thừa hoặc thiếu một lần |
| **accumulator** (biến cộng dồn) | biến gom một tổng đang chạy |
| **identity value** (giá trị đơn vị) | giá trị khởi đầu không làm thay đổi gì: 0 cho tổng, 1 cho tích |
| **sentinel** (giá trị canh) | một dữ liệu nhập đặc biệt mang nghĩa "dừng" |
| **variant** (đại lượng giảm) | đại lượng không âm giảm sau mỗi lần lặp, chứng minh vòng lặp dừng |
| **loop invariant** (bất biến vòng lặp) | phát biểu đúng trước mọi lần kiểm tra điều kiện |
| **closed form** (công thức đóng) | công thức cho kết quả mà không cần vòng lặp |

## Câu hỏi ôn tập

1. Viết bảng trạng thái của `int i = 0; while (i < 3) { cout << i; ++i; }`.
2. `for (i = 0; i < n; ++i)` và `for (i = 1; i <= n; ++i)` chạy bao nhiêu lần? `i` nhận những giá trị nào?
3. Với n = 4, các vòng vuông, tam giác và điều hòa tăng biến đếm bao nhiêu lần?
4. Vì sao `for (unsigned i = 3; i >= 0; --i)` không bao giờ dừng?
5. Nêu ba bước của một chứng minh bất biến, và bất biến của vòng tổng.
6. Vì sao chương trình phân tích chữ số dùng `do … while`?
7. Vòng lặp có biên co lại ở slide 33 chạy bao nhiêu lần?
8. Vì sao khi kiểm tra số nguyên tố chỉ cần thử các ước tới √n?

> [!question]- Đáp án ngắn
> 1. (0, true, in 0, 1), (1, true, 1, 2), (2, true, 2, 3), (3, false) (S7).
> 2. Cả hai đều n lần; `0 … n−1` và `1 … n` (S8).
> 3. 16, 10, và 4 + 2 + 1 + 1 = 8.
> 4. Giá trị unsigned không bao giờ âm; sau 0 nó quay vòng (S18).
> 5. Khởi tạo, duy trì, kết thúc; trước lần lặp i, sum = 1 + … + (i − 1) (S20–S21).
> 6. Để n = 0 được xử lý một lần và được tính là một chữ số (S26).
> 7. 3 lần (S33–S34).
> 8. Một hợp số n = a × b không thể có cả hai thừa số đều lớn hơn √n (S38).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 3, updated (local source)` (*Topic 3 · Loops, invariants, termination, and cost*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, chương 5.
- Walter Savitch, *Absolute C++*, 6th ed., chương 2.

Bài trước: [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]] · Bài sau: [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
