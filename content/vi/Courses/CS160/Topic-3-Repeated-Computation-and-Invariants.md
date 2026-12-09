---
title: "Chủ đề 3 — Tính toán lặp: Vòng lặp, Bất biến, Điều kiện dừng và Chi phí (Repeated Computation)"
note_id: cs160-topic-3
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T3"
order: 103
sources:
  - "CS160_Topic3_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "29f8f7e0816b"
tags: [cs160, loops, invariants, termination, complexity, cpp, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic3_Updated.pdf` (*C++ / Topic 3 — Repeated computation*, slides 1–43). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 6) thêm phần giải thích, lời giải mẫu, phân tích trường hợp biên và code C++/Python chạy được không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức cần có.** [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Chủ đề 2]]: biểu thức Boolean, đánh giá đoản mạch (`&&`, `||`) và rẽ nhánh có điều kiện.

## Tổng quan

Trong kế hoạch giảng dạy của đề cương CS160 (§5), Chủ đề 3 gồm phần *lặp* bên cạnh rẽ nhánh có điều kiện; việc ghép `CS160_Topic3_Updated.pdf` vào phần lặp của Chủ đề 3 trong bộ slide C++ hiện đại mới cập nhật được suy luận từ tiêu đề (S1). Nếu [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Chủ đề 2]] tập trung vào các quyết định đơn lẻ, thì bài này đi từ **viết và theo dõi các vòng lặp tin cậy** (Core) đến **chứng minh tính đúng đắn của vòng lặp và phân tích các dạng lỗi** (Explore) (S1). Theo lộ trình ở Slide 4, bài giảng gồm năm mảng nội dung liên kết chặt chẽ (S4):

1. Tính toán lặp và bảng theo dõi trạng thái (state table), cùng cách chọn biên vòng lặp chính xác (S3–S9);
2. Tích lũy (accumulation), nhập dữ liệu dạng luồng với giá trị canh (sentinel), và vòng lặp lồng nhau / tam giác (S10–S16);
3. Lập luận dừng (biến thể — variant) và chứng minh ba bước bằng bất biến vòng lặp (loop invariant) (S17–S25);
4. Phân tích chữ số, tràn số nguyên trong vòng lặp, `continue`/`break`, và chi phí số bước lặp (S26–S32);
5. Các bài toán nâng cao (biên thay đổi trong khi lặp, thuật toán Euclid), kiểm tra số nguyên tố, công thức đóng và tổng hợp (S33–S43).

**Mục tiêu học tập.** Sau bài này, bạn có thể (S2):

- theo dõi (trace) vòng lặp `for` và `while` bằng bảng trạng thái tách bạch điều kiện kiểm tra, hành động trong thân và bước cập nhật;
- chọn biên vòng lặp (`0 <= i < n` so với `1 <= i <= n`) khớp với yêu cầu bài toán mà không bị lỗi lệch một đơn vị (off-by-one) hay tràn số;
- phát biểu bất biến vòng lặp (loop invariant) và một biến thể (variant) không âm giảm dần để lập luận tính đúng từng phần và tính dừng;
- ước lượng số bước lặp (tuyến tính, bậc hai, logarit và điều hòa) và kiểm thử các trường hợp biên như $n = 0$, $n = 1$, lỗi nhập liệu và `INT_MAX`.

## 1. Lặp lại, theo dõi trạng thái và biên vòng lặp

### 1.1 Bài toán mở đầu: vòng lặp lồng nhau với khối lượng công việc điều hòa

(S3–S4)

Bài giảng mở đầu bằng một câu đố dự đoán cho vòng lặp lồng nhau có cận trên vòng trong `n / i` co lại khi chỉ số vòng ngoài `i` tăng (S3):

```cpp
long long count=0;
for (int i=1; i<=n; ++i)
  for (int j=1; j<=n/i; ++j)
    ++count;
```

Slide 3 đặt ra hai câu hỏi (S3):

- **Core:** Với $n = 8$, dự đoán chính xác số lần tăng biến đếm bằng cách liệt kê tám độ dài của vòng lặp trong.
- **Explore:** Tổng công việc tăng theo $n$, $n \log n$ hay $n^2$? Chứng minh bậc tăng trưởng.

> [!example]- Bổ sung (Supplementary) — lời giải mẫu cho Slide 3 ($n = 8$ và cận tiệm cận)
> **Số lần đếm chính xác với $n = 8$:** Với mỗi giá trị vòng ngoài $i \in \{1, 2, \dots, 8\}$, phép chia nguyên `8 / i` cho $\lfloor 8 / i \rfloor$ lượt lặp ở vòng trong:
>
> | $i$ | `8 / i` | Số lượt vòng trong (`j = 1..8/i`) | `count` tích lũy |
> | --- | --- | --- | --- |
> | $1$ | $8$ | $8$ | $8$ |
> | $2$ | $4$ | $4$ | $12$ |
> | $3$ | $2$ | $2$ | $14$ |
> | $4$ | $2$ | $2$ | $16$ |
> | $5$ | $1$ | $1$ | $17$ |
> | $6$ | $1$ | $1$ | $18$ |
> | $7$ | $1$ | $1$ | $19$ |
> | $8$ | $1$ | $1$ | $20$ |
>
> Do đó với $n = 8$, `count` bằng **$20$**.
>
> **Bậc tăng trưởng ($\Theta(n \log n)$):** Với mọi $n \ge 1$, số lần tăng chính xác là
>
> $$
> T(n) = \sum_{i=1}^{n} \left\lfloor \frac{n}{i} \right\rfloor
> $$
>
> Vì $\frac{n}{i} - 1 < \left\lfloor \frac{n}{i} \right\rfloor \le \frac{n}{i}$, ta kẹp được $T(n)$ theo số điều hòa thứ $n$ là $H_n = \sum_{i=1}^{n} \frac{1}{i}$:
>
> $$
> n H_n - n < T(n) \le n H_n
> $$
>
> Vì $\ln(n + 1) \le H_n \le 1 + \ln n$, tổng số bước tăng theo **$\Theta(n \log n)$** — nhanh hơn hẳn tuyến tính ($n$) nhưng nhỏ hơn rất nhiều so với bậc hai ($n^2$). Mục 6 kiểm chứng các giá trị này bằng Python.

### 1.2 Vòng lặp như phép chuyển trạng thái: `for`, `while` và bảng trạng thái

(S5–S7)

Một vòng lặp hoạt động như một **phép chuyển trạng thái (state transition)** (S5):

- Vòng lặp có một **trạng thái khởi đầu**.
- Mỗi lượt lặp biến đổi trạng thái đó.
- Một điều kiện quyết định xem có diễn ra lượt lặp tiếp theo hay không.

Ví dụ (S5):

```cpp
int i = 0;
while (i < 3) {
  std::cout << i << " ";
  ++i;
}
```

Trên lớp, sinh viên dự đoán kết quả in ra (`0 1 2 `) và giá trị cuối cùng của `i` (`3`) (S5).

Cả `for` và `while` đều có thể diễn đạt cùng một phép tính, dù mỗi dạng hợp với một tình huống khác nhau (S6):

- Dùng **`for`** khi mẫu hình lặp (khởi tạo, điều kiện dừng và bước cập nhật) được nêu rõ ràng (S6).
- Dùng **`while`** khi việc dừng phụ thuộc vào dữ liệu nhập hoặc trạng thái tiến triển dần (S6).

```cpp
for (int i = 0; i < n; ++i) { /* work */ }
int i = 0;
while (i < n) { /* work; ++i; */ }
```

Để kiểm chứng trước khi chạy chương trình, hãy lập **bảng trạng thái (state table)** tách riêng điều kiện, thân vòng lặp và bước cập nhật — đồng thời đưa **lần kiểm tra điều kiện thất bại cuối cùng** làm dòng cuối của bảng theo dõi (S7):

| `i` trước | `i < 3` | giá trị in | `i` sau |
| --- | --- | --- | --- |
| `0` | `true` | `0` | `1` |
| `1` | `true` | `1` | `2` |
| `2` | `true` | `2` | `3` |
| `3` | `false` | `-` | `-` |

*Bảng trạng thái từ Slide 7 (S7).*

> [!note] Bổ sung (Supplementary) — khác biệt tinh tế giữa `for` và `while` trong C++
> Dù Slide 6 nhấn mạnh cả hai dạng đều diễn đạt được cùng phép tính, có hai khác biệt trong C++ cần lưu ý khi chuyển đổi qua lại:
> 1. **Phạm vi biến (variable scope):** Trong `for (int i = 0; i < n; ++i)`, biến `i` chỉ tồn tại trong phạm vi câu lệnh `for`; ở dạng `while` tương đương, `i` vẫn còn trong phạm vi sau khi thoát vòng lặp (cần thiết nếu bạn kiểm tra giá trị cuối của `i` như ở Slide 5).
> 2. **Hành vi của `continue`:** Trong `for`, `continue` nhảy tới biểu thức cập nhật (`++i`) trước khi kiểm tra lại `i < n`; trong `while`, `continue` nhảy thẳng tới bước kiểm tra điều kiện, bỏ qua lệnh cập nhật đặt ở cuối thân vòng lặp (xem Slide 19).

### 1.3 Quy ước đếm và lỗi lệch một đơn vị (off-by-one)

(S8–S9)

Hai quy ước đếm chuẩn đều cho thân vòng lặp chạy $n$ lần khi $n \ge 0$, nhưng sinh ra các dãy chỉ số khác nhau (S8):

```cpp
for (int i=0; i<n; ++i) { /* 0..n-1 */ }
for (int i=1; i<=n; ++i) { /* 1..n */ }
```

- Với $0 \le i < n$, các chỉ số đi qua là $0, 1, \dots, n - 1$ (S8).
- Với $1 \le i \le n$, các chỉ số đi qua là $1, 2, \dots, n$ (S8).

Trong bài **Off-by-one Bug Court** (S9), yêu cầu là in các số nguyên từ $1$ đến $n$ (tính cả hai đầu), nhưng đoạn code lại dùng biên ngặt `<`:

```cpp
for (int i = 1; i < n; ++i)
  std::cout << i << " ";
```

> [!example]- Bổ sung (Supplementary) — theo dõi Slide 8 ($n = 0, 1, 4$) và sửa lỗi Slide 9
> - **Theo dõi Slide 8:**
>   - **$n = 0$:** `0 < 0` cho `false` ($0$ lần chạy); `1 <= 0` cho `false` ($0$ lần chạy). Cả hai đều xử lý miền rỗng đúng.
>   - **$n = 1$:** `0 <= i < 1` đi qua `{0}` ($1$ lần); `1 <= i <= 1` đi qua `{1}` ($1$ lần).
>   - **$n = 4$:** `0 <= i < 4` đi qua `{0, 1, 2, 3}` ($4$ lần); `1 <= i <= 4` đi qua `{1, 2, 3, 4}` ($4$ lần).
> - **Lỗi Slide 9:** Đầu vào dương *nhỏ nhất* làm lộ lỗi là **$n = 1$** — đặc tả đòi hỏi in ra `1`, nhưng `1 < 1` cho `false` ngay lập tức nên không in gì cả (với mọi $n \ge 1$, chính giá trị `n` bị thiếu). Sửa `i < n` thành `i <= n` để khớp với đặc tả bao gồm cả `n`.

## 2. Tích lũy, đầu vào có sentinel và vòng lặp lồng nhau

### 2.1 Tích lũy và Lab 1 (tổng và trung bình)

(S10–S12)

Một vòng lặp **tích lũy (accumulation)** tuân theo ba quy tắc (S10):

1. Khởi tạo biến tích lũy bằng **phần tử đơn vị** (`0` cho phép cộng, `1` cho phép nhân) (S10).
2. Cộng thêm phần đóng góp của mỗi lượt lặp vào biến tích lũy (S10).
3. Phát biểu bất biến mô tả phần dữ liệu đã được xử lý (S10).

```cpp
long long sum = 0;
for (int i = 1; i <= n; ++i)
  sum += i;
```

**Lab 1: tổng và trung bình** yêu cầu đọc $n$ rồi đọc tiếp $n$ số nguyên theo dòng dữ liệu (không lưu vào mảng) (S11):

- **Core:** Đếm và tính tổng $n$ giá trị, sau đó in giá trị trung bình khi $n > 0$ (S11).
- **Explore:** Xử lý tràn số ở biến tổng và lỗi đọc luồng nhập (streaming input failure) (S11).

Các ca kiểm thử bắt buộc (S12):

- $n = 0$: không tính trung bình, in thông báo rõ ràng (tránh chia cho $0$) (S12).
- $n = 1$: trung bình bằng chính giá trị duy nhất đó (S12).
- Hỗn hợp cả số dương và số âm (S12).
- Thiếu giá trị nhập: phát hiện lỗi nhập liệu một cách sạch sẽ (S12).

> [!example]- Bổ sung (Supplementary) — theo dõi Slide 10 ($n = 4$) và lời giải C++ cho Lab 1
> **Theo dõi Slide 10 ($n = 4$):** Trước khi kiểm tra `i <= 4` ở lượt `i`, `sum` bằng $1 + \dots + (i - 1)$:
> - Khởi đầu (`i = 1`): `sum = 0` (tổng rỗng).
> - Sau `i = 1`: `sum = 1`, `i` thành `2`.
> - Sau `i = 2`: `sum = 3`, `i` thành `3`.
> - Sau `i = 3`: `sum = 6`, `i` thành `4`.
> - Sau `i = 4`: `sum = 10`, `i` thành `5` (`5 <= 4` là `false`, thoát với `sum = 10`).
>
> **Lưu ý cho Lab 1:**
> - Dùng `long long sum = 0;` để việc cộng nhiều số `int` lớn không bị tràn số.
> - Dùng `static_cast<double>(sum) / n` để tránh phép chia nguyên làm mất phần thập phân (ví dụ `10 / 4` thành `2` thay vì `2.5`).
> - Kiểm tra `if (!(std::cin >> n) || n < 0)` khi đọc `n`, và `if (!(std::cin >> x))` trong vòng lặp để bắt lỗi thiếu dữ liệu sớm. (Xem hàm C++ đã kiểm chứng ở Mục 6.)

### 2.2 Đầu vào điều khiển bằng sentinel và đánh giá đoản mạch

(S13–S14)

Một **sentinel** (giá trị canh) là giá trị đặc biệt báo hiệu chương trình dừng đọc; sentinel **không** thuộc về dữ liệu, và **lỗi nhập liệu** (như EOF hoặc gặp ký tự không phải số) là một lý do dừng khác (S13):

```cpp
int x{};
while (std::cin >> x && x != -1) {
  // process x
}
```

Vì sao kết hợp lệnh đọc và phép so sánh bằng `&&` lại an toàn? Vì C++ dùng **đánh giá đoản mạch (short-circuit evaluation)** trong điều kiện vòng lặp (S14):

```cpp
while ((std::cin >> x) && x != -1) {
  ++count;
}
```

- Vế trái `(std::cin >> x)` chạy trước và trả về luồng, vốn tự chuyển thành `false` nếu việc trích xuất thất bại (S14).
- Chỉ khi đọc thành công thì vế phải `x != -1` mới được tính, nhờ đó tránh dùng giá trị `x` cũ hoặc chưa cập nhật sau khi luồng bị lỗi (S14).

> [!note] Bổ sung (Supplementary) — nếu `-1` là dữ liệu hợp lệ thì sao?
> Slide 13 hỏi: *Nếu `-1` là một giá trị dữ liệu hợp lệ thì sao?* Một sentinel nằm trong cùng miền giá trị (in-band sentinel) chỉ dùng được khi giá trị đó không bao giờ xuất hiện trong dữ liệu thật. Nếu `-1` là dữ liệu hợp lệ (ví dụ nhiệt độ hay độ chênh cao độ), ta có ba cách thay thế:
> 1. **Đọc đến khi gặp EOF / lỗi nhập** (`while (std::cin >> x)`), để kết thúc tệp hoặc dòng làm dấu hiệu dừng.
> 2. **Đọc trước số lượng phần tử $n$** (như trong Lab 1 ở Slide 11).
> 3. **Dùng sentinel ngoài miền dữ liệu** (ví dụ đọc chuỗi token bằng `std::string` và dừng khi gặp `"DONE"` trước khi đổi sang số).

### 2.3 Vòng lặp lồng nhau và vòng lặp tam giác

(S15–S16)

Trong **vòng lặp lồng nhau (nested loops)**, toàn bộ vòng trong chạy xong trọn vẹn cho mỗi lượt của vòng ngoài, nên tổng công việc bằng **tổng các độ dài của vòng trong** (S15). Khi cả hai vòng đều chạy $n$ lần, khối lượng công việc tăng theo bậc $n^2$ (S15):

```cpp
for (int i=0; i<n; ++i)
  for (int j=0; j<n; ++j)
    ++count;
```

Với $n = 3$, vòng lặp lồng nhau hình chữ nhật này thực hiện $3 \times 3 = 9$ phép tăng (S15).

Trong **vòng lặp tam giác (triangular loop)**, cận của vòng trong phụ thuộc vào chỉ số ngoài `i` (S16):

```cpp
for (int i=1; i<=n; ++i)
  for (int j=1; j<=i; ++j)
    ++count;
```

Tổng số lượt lặp bằng $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ (S16). Với $n = 4$, cộng từng hàng cho $1 + 2 + 3 + 4 = 10$ lần tăng, khớp với $\frac{4 \cdot 5}{2} = 10$ (S16).

## 3. Lập luận dừng và Bất biến vòng lặp

### 3.1 Biến thể (variant) và lý do vòng lặp dừng (hoặc không dừng)

(S17–S19)

Để chứng minh một vòng lặp sẽ kết thúc, ta định nghĩa một **biến thể vòng lặp (loop variant)**: một đại lượng nguyên không âm **giảm ngặt** sau mỗi lượt lặp (S17).

- Với `i` tăng thêm $1$ từ $0$ đến $n$, biến thể $n - i$ khởi đầu không âm (khi $n \ge 0$) và giảm $1$ ở mỗi lượt cho tới khi chạm $0$ (S17).
- Điều cốt yếu là **bước cập nhật phải xảy ra trên mọi nhánh tiếp tục lặp** (S17).

Slide 18 trình bày một lỗi không dừng kinh điển do **tràn dưới ở số không dấu (`unsigned` underflow / wrap-around)** (S18):

```cpp
for (unsigned i=3; i>=0; --i)
  std::cout << i << " ";
```

Vì `i` có kiểu `unsigned`, trừ `1` khỏi `0u` sẽ quay vòng lên `UINT_MAX` thay vì thành số âm, và `i >= 0` luôn là `true` với mọi giá trị `unsigned` (S18).

> [!example]- Bổ sung (Supplementary) — theo dõi và sửa Slide 18 mà không đổi kiểu `unsigned`
> - **Năm giá trị in ra đầu tiên (trên `unsigned` 32-bit):** `3 2 1 0 4294967295`.
> - **Giả thiết dừng nào bị vi phạm?** Cả *tính giảm ngặt hướng về cận dưới* lẫn *khả năng thoát điều kiện* đều hỏng: tại `i = 0`, `--i` nhảy vọt lên $2^{32} - 1$ theo modulo $2^{32}$ thay vì giảm xuống dưới ngưỡng dừng, và `i >= 0` không bao giờ cho kết quả `false`.
> - **Các cách sửa giữ nguyên `unsigned`:**
>   1. Giảm hậu tố ngay trong điều kiện (in `3 2 1 0`):
>      ```cpp
>      for (unsigned i = 4; i-- > 0; )
>        std::cout << i << " ";
>      ```
>   2. Cho `i` chạy từ `3` về `1` và in `i - 1`:
>      ```cpp
>      for (unsigned i = 3; i > 0; --i)
>        std::cout << (i - 1) << " ";
>      ```
>   3. Dùng `if (i == 0) break;` sau khi in `i`.

Slide 19 nêu thêm hai trường hợp khiến tính dừng trở nên mờ mịt hoặc thất bại (S19):

```cpp
int i=0;
while (i<n) {
  if (skip(i)) continue;
  ++i;
}
```

- Các vòng lặp phụ thuộc dữ liệu nhập cần một lập luận tiến triển tường minh (S19).
- Lệnh **`continue` sớm** trong vòng lặp `while` nhảy thẳng về bước kiểm tra điều kiện, **bỏ qua `++i`** (S19). Với bất kỳ $n > 0$ mà `skip(0)` trả về `true` (hoặc `skip(k)` trả về `true` tại một $0 \le k < n$), vòng lặp sẽ kẹt mãi tại `i = k` vì biến thể $n - i$ không còn giảm nữa.
- (Cũng lưu ý rằng một số vòng lặp hệ thống cố ý chờ sự kiện bên ngoài thay vì dừng ngay (S19).)

### 3.2 Bất biến vòng lặp: chứng minh ba bước và bất biến tổng

(S20–S21)

Một **bất biến vòng lặp (loop invariant)** là một khẳng định ("một phát biểu trung thực") luôn đúng **trước mọi lần kiểm tra điều kiện** (S20). Chứng minh tính đúng bằng bất biến gồm ba bước (S20):

1. **Khởi tạo (Initialization):** Bất biến đúng trước lần kiểm tra điều kiện đầu tiên (S20).
2. **Duy trì (Maintenance):** Nếu bất biến đúng trước một lượt lặp và điều kiện lặp là `true`, thì sau khi chạy thân vòng lặp và bước cập nhật, bất biến vẫn đúng trước lần kiểm tra kế tiếp (S20).
3. **Kết thúc (Termination):** Khi thoát vòng lặp, kết hợp bất biến với điều kiện thoát (`!(cond)`) suy ra được hậu điều kiện mong muốn (S20).

**Ví dụ bất biến tổng (S21):**

```cpp
long long sum=0;
for (int i=1; i<=n; ++i)
  sum += i;
```

- **Bất biến** (trước khi kiểm tra `i <= n`): $\text{sum} = 1 + 2 + \dots + (i - 1)$ (S21).
- **Khởi tạo:** Ban đầu $i = 1$ và $\text{sum} = 0$, đúng bằng tổng rỗng $1 + \dots + 0 = 0$ (S21).
- **Duy trì:** Giả sử $\text{sum} = 1 + \dots + (i - 1)$, cộng thêm $i$ cho $\text{sum}' = 1 + \dots + i$, rồi tăng $i$ thành $i' = i + 1$ sẽ khôi phục $\text{sum}' = 1 + \dots + (i' - 1)$ (S21).
- **Kết thúc (với $n \ge 0$):** Vì $i$ bắt đầu từ $1 \le n + 1$ và tăng thêm $1$ mỗi bước, vòng lặp thoát tại đúng $i = n + 1$ (thỏa mãn `!(i <= n)`). Thay $i = n + 1$ vào bất biến ta thu được $\text{sum} = 1 + 2 + \dots + n$ (S21).

### 3.3 Lũy thừa nhị phân và làm mạnh bất biến

(S22–S25)

Các Slide 22–23 tính $3^{13}$ bằng cách chia đôi số mũ liên tiếp (lũy thừa nhị phân — binary exponentiation) (S22–S23):

```cpp
long long r=1, x=3; unsigned e=13;
while (e) {
  if (e%2) r*=x;
  e/=2;
  if (e) x*=x;
}
std::cout << r;
```

Vì sao đoạn code này đúng? Tại đầu mỗi lượt lặp, bất biến sau luôn đúng (S23):

$$
r \times x^e = 3^{13}
$$

- **Khởi tạo:** $r = 1$, $x = 3$, $e = 13 \implies 1 \times 3^{13} = 3^{13}$.
- **Duy trì:**
  - Nếu $e = 2k$ (chẵn): giữ nguyên $r$ và dùng $x^{2k} = (x^2)^k$, nên đặt $e \leftarrow k$ và $x \leftarrow x^2$ bảo toàn tích $r \times x^e$ (S23).
  - Nếu $e = 2k + 1$ (lẻ): $r \times x^{2k+1} = (r \cdot x) \times (x^2)^k$, nên chuyển một thừa số $x$ sang $r$ (`r *= x`), chia đôi $e$ thành $k$, và bình phương $x$ (khi $k > 0$) vẫn bảo toàn $r \times x^e$ (S23).
- **Tính dừng:** Vì `e` là số `unsigned` dương mỗi khi vào thân vòng lặp, phép chia nguyên `e /= 2` làm `e` giảm ngặt về $0$ (S23).
- **Kết luận:** Khi thoát, $e = 0$, bất biến trở thành $r \times x^0 = r = 3^{13}$ (S23). Với mọi cơ số khác $0$ khi đầu vào $e = 0$, vòng lặp chạy $0$ lần và trả về $r = 1$, đúng với $x^0 = 1$ (S23).

> [!example]- Bổ sung (Supplementary) — bảng theo dõi Slide 22 ($3^{13}$ chỉ với 6 phép nhân)
> | Bước | `e` (trước) | `e % 2` | `r` sau `if (e%2)` | `e` sau `/=2` | `x` sau `if (e) x*=x` | Số phép nhân | Kiểm tra $r \cdot x^e$ ở đầu lượt kế |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | Init | `13` | — | `1` | — | `3` | — | $1 \cdot 3^{13} = 1594323$ |
> | 1 | `13` | `1` | `3` (`1*3`) | `6` | `9` (`3*3`) | $2$ | $3 \cdot 9^6 = 1594323$ |
> | 2 | `6` | `0` | `3` | `3` | `81` (`9*9`) | $1$ | $3 \cdot 81^3 = 1594323$ |
> | 3 | `3` | `1` | `243` (`3*81`) | `1` | `6561` (`81*81`) | $2$ | $243 \cdot 6561^1 = 1594323$ |
> | 4 | `1` | `1` | `1594323` (`243*6561`) | `0` | `6561` (bỏ qua) | $1$ | $1594323 \cdot 6561^0 = 1594323$ |
>
> Tổng cộng đúng **$6$ phép nhân** ($2 + 1 + 2 + 1$, so với $12$ hoặc $13$ phép nhân kiểu ngây thơ). Lưu ý điều kiện `if (e) x *= x;` giúp tránh một phép bình phương dư thừa (và nguy cơ tràn số) ở lượt cuối khi `e` đã về `0`.

**Bất biến so với đáp án mong muốn (S24):** Mục tiêu cuối cùng chỉ mô tả trạng thái tại điểm thoát, còn bất biến mô tả mọi trạng thái trung gian và phải **đủ mạnh** để suy ra được mục tiêu khi kết hợp với điều kiện dừng (S24). So sánh `"sum đúng"` với `"sum là tổng từ 1..i-1"` sẽ thấy rõ: `"sum đúng"` không gắn `sum` với biến lặp `i`, nên không thể chứng minh quy nạp qua từng lượt.

**Kiểm tra nhanh (S25):** Trong đoạn code sau, `count` mang ý nghĩa gì ở đầu vòng lặp (trước khi kiểm tra `i <= n`)?

```cpp
int count=0;
for (int i=1; i<=n; ++i) {
  if (i%2==0) ++count;
}
```

Ở đầu vòng lặp, `count` **chưa** tính giá trị `i` hiện tại — nó bằng số lượng số nguyên chẵn đã được xét trong $\{1, 2, \dots, i - 1\}$, tức là $\lfloor (i - 1)/2 \rfloor$ (S25).

## 4. Phân tích chữ số, tràn số, luồng điều khiển và chi phí lặp

### 4.1 Lab 2: bộ phân tích chữ số và bất biến vòng lặp chữ số

(S26–S27)

**Lab 2: digit analyzer** nhận một số nguyên không âm $n$, đếm số chữ số và tính tổng các chữ số của nó (S26):

```cpp
int digits=0, sum=0;
do {
  sum += n%10;
  ++digits;
  n/=10;
} while (n!=0);
```

- Dùng `do...while` xử lý tự nhiên trường hợp đặc biệt **$n = 0$** (có **$1$ chữ số**, `digits = 1`, `sum = 0`), trong khi vòng lặp `while (n != 0)` sẽ bỏ qua thân và báo nhầm `0` chữ số (S26).
- Slide 26 yêu cầu kiểm thử với $n = 0, 7, 1200$ và một giá trị lớn (S26).

Để chứng minh tính đúng, Slide 27 nêu **bất biến vòng lặp chữ số** theo giá trị ban đầu, phần đã xử lý `processed`, hệ số vị trí `place` và phần còn lại `remaining` (biến `n` hiện tại) (S27):

$$
\text{original} = \text{processed} + \text{place} \times \text{remaining}
$$

Mỗi bước tách chữ số thập phân cuối cùng của `remaining` (`remaining % 10`) và cộng nó vào `sum` (S27).

> [!example]- Bổ sung (Supplementary) — biểu diễn `processed` và `place` theo lũy thừa của 10 (S26–S27)
> Gọi $n_0$ là số nguyên không âm ban đầu, và theo dõi $\text{place} = 10^{\text{digits}}$ cùng $\text{processed} = \sum_{k=0}^{\text{digits}-1} d_k \cdot 10^k$ (trong đó $d_k$ là chữ số thứ $k$ được tách từ phải sang trái).
> - **Ngay khi khởi tạo:** $\text{digits} = 0$, $\text{place} = 1$, $\text{processed} = 0$, $\text{remaining} = n_0$, nên $0 + 1 \cdot n_0 = n_0$.
> - **Sau một bước:** Đặt $d = \text{remaining} \bmod 10$ và $\text{remaining}' = \lfloor \text{remaining} / 10 \rfloor$, tức $\text{remaining} = 10 \cdot \text{remaining}' + d$. Với $\text{processed}' = \text{processed} + d \cdot \text{place}$ và $\text{place}' = 10 \cdot \text{place}$, ta có:
>   $$
>   \text{processed}' + \text{place}' \cdot \text{remaining}' = \text{processed} + d \cdot \text{place} + 10 \cdot \text{place} \cdot \text{remaining}' = \text{processed} + \text{place} \cdot \text{remaining} = n_0
>   $$
> - **Khi thoát (`remaining == 0`):** $n_0 = \text{processed}$, và `sum` bằng tổng tất cả các chữ số của $n_0$.
> - **Kết quả kiểm thử** (đã kiểm chứng ở Mục 6; dùng `unsigned long long` cho giá trị lớn vượt `int` 32-bit):
>   - $n = 0 \implies \text{digits} = 1,\ \text{sum} = 0$
>   - $n = 7 \implies \text{digits} = 1,\ \text{sum} = 7$
>   - $n = 1200 \implies \text{digits} = 4,\ \text{sum} = 3$
>   - $n = 9876543210 \implies \text{digits} = 10,\ \text{sum} = 45$

### 4.2 Tràn số nguyên, `continue`/`break`, và tìm cực đại không dùng mảng

(S28–S30)

**Tràn số nguyên trong vòng lặp (S28):** Ngay cả khi từng giá trị đầu vào nằm gọn trong kiểu `int`, tổng hoặc tích tích lũy vẫn có thể tràn (S28). Chứng minh tính đúng của vòng lặp dựa trên giả định các phép toán số học luôn xác định (không tràn số có dấu), vì vậy phải **kiểm tra cận** hoặc **dùng kiểu đủ rộng** (như `long long`) cho miền dữ liệu đã cho (S28). Chẳng hạn, cộng hai giá trị `int` 32-bit hợp lệ là `2000000000` và `2000000000` cho $4{,}000{,}000{,}000 > \text{INT\_MAX} = 2{,}147{,}483{,}647$, gây tràn `int sum`.

**Bỏ qua lượt và thoát sớm (`continue` và `break`) (S29):**

```cpp
for (int i=1; i<=n; ++i) {
  if (i%2!=0) continue;
  std::cout << i << " ";
}
```

- `continue` bỏ qua phần còn lại của lượt hiện tại và nhảy sang lượt tiếp theo — trong vòng `for`, `++i` vẫn chạy trước khi kiểm tra lại điều kiện, nên với $n = 6$ đoạn code in `2 4 6 ` (S29).
- `break` thoát hẳn khỏi vòng lặp (S29).
- Cả hai đều làm thay đổi nghĩa vụ chứng minh: `continue` tạo thêm một nhánh rẽ phải bảo toàn bất biến và làm giảm biến thể, còn `break` tạo thêm một điều kiện thoát phải kết hợp được với bất biến để suy ra kết quả cuối (S29).

**Tìm cực đại trên luồng dữ liệu không dùng mảng (S30):** Khi xử lý một luồng gồm $n$ giá trị ($n > 0$) mà không lưu mảng (S30):

- Khởi tạo `best` bằng phần tử **đầu tiên** (không dùng `0` hay giá trị tùy tiện, vì sẽ sai nếu mọi số đều âm) (S30).
- **Bất biến:** Trước khi đọc phần tử thứ $i$ ($2 \le i \le n + 1$), `best` bằng giá trị lớn nhất trong $i - 1$ phần tử đã đọc (S30).

> [!example]- Bổ sung (Supplementary) — mã giả và chứng minh cho Slide 30 ($n = 1$ và $n > 0$ bất kỳ)
> ```text
> if n <= 0: report empty stream and stop
> read x
> best <- x
> for i from 2 to n:
>     read x
>     if x > best:
>         best <- x
> ```
> - **Với $n = 1$:** Sau khi đọc số đầu tiên, `best` bằng chính phần tử 1. Vòng lặp `2..1` chạy $0$ lần (`2 > 1`), nên `best` lập tức là cực đại của dãy $1$ phần tử.
> - **Với $n \ge 1$ bất kỳ:** Bước khởi tạo thiết lập `best = max(a_1)` trước `i = 2`. Nếu `best = max(a_1, ..., a_{i-1})` trước khi đọc `a_i`, phép cập nhật `best <- max(best, a_i)` cho `max(a_1, ..., a_i)` ở bước `i + 1`. Khi thoát (`i = n + 1`), `best = max(a_1, ..., a_n)`.

### 4.3 Chi phí công việc lặp và biên tinh tế `i <= n`

(S31–S32)

Hai vòng lặp cùng cho đáp án đúng có thể có thời gian chạy chênh lệch rất lớn (S31). Trước khi đo thời gian thực nghiệm, hãy **đếm số lượt lặp**: ký hiệu tiệm cận mô tả **tốc độ tăng trưởng** theo $n$, chứ không phải tốc độ phần cứng cố định (S31). Slide 31 có đồ thị so sánh (*Iteration Growth Comparison (Linear vs. Quadratic)*) đối chiếu $n$ lượt lặp và $n^2$ lượt lặp đến $n = 1{,}000$: tại $n = 1{,}000$, công việc tuyến tính tốn **$1{,}000$ lượt**, còn công việc bậc hai tốn **$1{,}000{,}000$ ($10^6$) lượt** — gấp một nghìn lần (S31).

**Biên tinh tế `i <= n` (S32):**

```cpp
for (int i=1; i<=n; ++i) { /* ... */ }
```

Tuy $1 \le i \le n$ rất tự nhiên về mặt toán học, trong số học `int` 32-bit hữu hạn nếu `n == INT_MAX` ($2{,}147{,}483{,}647$), lượt `i == n` chạy xong rồi `++i` cố tăng `i` vượt quá `INT_MAX` — gây **tràn số nguyên có dấu** (S32). Vì tràn số có dấu là hành vi không xác định (undefined behavior) trong C++, vòng lặp có thể không dừng (ví dụ trình biên dịch tối ưu hóa dựa trên giả định `i` không tràn, hoặc phép quay vòng bù hai đưa `i` về `INT_MIN <= INT_MAX` vốn vẫn `true`) (S32). Cách khắc phục: đặt cận đầu vào thực tế ($n < \text{INT\_MAX}$), dùng kiểu chỉ số rộng hơn (`long long i`), hoặc viết dạng vòng lặp an toàn hơn như `for (int i = 1; ; ++i) { /* ... */ if (i == n) break; }` (S32).

## 5. Các bài toán nâng cao, số nguyên tố, công thức đóng và tổng hợp

### 5.1 Biên co lại khi lặp và thuật toán Euclid

(S33–S35)

**Tiến triển khi biên bị biến đổi (S33–S34):** Chuyện gì xảy ra khi thân vòng lặp sửa chính cận trên của vòng lặp?

```cpp
int n=5;
for (int i=0; i<n; ++i) {
  --n;
}
```

Ở đây `i` tăng $1$ còn `n` giảm $1$ sau mỗi lượt, nên biến thể $n - i$ giảm đi **$2$** sau mỗi lượt lặp (S34). Quy tắc quen thuộc *"chạy $n$ lần"* không còn đúng vì `n` thay đổi (S34). Lập bảng trạng thái cho thấy vòng lặp chạy đúng **$3$ lượt** (S33–S34):

| Lượt | `i` trước | `n` trước | `i < n` | Biến thể `n - i` | `n` sau `--n` | `i` sau `++i` |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `0` | `5` | `true` | `5` | `4` | `1` |
| 2 | `1` | `4` | `true` | `3` | `3` | `2` |
| 3 | `2` | `3` | `true` | `1` | `2` | `3` |
| Thoát | `3` | `2` | `false` | `-1` | `-` | `-` |

Tổng quát, với $n \ge 0$ ban đầu, vòng lặp chạy $\lceil n / 2 \rceil$ lượt ($\lceil 5 / 2 \rceil = 3$).

**Thuật toán Euclid: tiến triển không cần số lượt cố định (S35):**

```cpp
unsigned a=144, b=89;
while (b!=0) {
  unsigned r=a%b;
  a=b; b=r;
}
std::cout << a;
```

- **Bất biến:** Cặp `(a, b)` thay đổi ở mỗi bước, nhưng tập ước chung — và do đó $\gcd(a, b)$ — giữ nguyên vì $\gcd(a, b) = \gcd(b, a \bmod b)$ (S35).
- **Biến thể:** `b` là số nguyên không âm, và theo định nghĩa phép chia dư $0 \le a \bmod b < b$, nên `b` giảm ngặt sau mỗi lượt cho tới khi bằng $0$ (S35).
- **Theo dõi với $(144, 89)$:** Dãy số dư lần lượt là $55, 34, 21, 13, 8, 5, 3, 2, 1, 0$, kết thúc với `a = 1` (S35).
- **Vì sao lại chọn cặp Fibonacci?** Hai số Fibonacci liên tiếp $(F_{k+1}, F_k) = (144, 89)$ là **trường hợp xấu nhất** của thuật toán Euclid với kích thước số đó: mỗi bước đều có thương bằng $1$ ($144 = 1 \cdot 89 + 55$, $89 = 1 \cdot 55 + 34$, v.v.), khiến `b` co lại chậm nhất có thể ($10$ phép chia dư).

### 5.2 Kiểm tra chéo theo cặp và kiểm tra số nguyên tố đến $\sqrt{n}$

(S36–S38)

**Kiểm tra chéo theo cặp (S36):** Để rà soát một vòng lặp và bất biến của nó, hãy thử $n = 0$, $n = 1$ và một giá trị biên bằng bảng theo dõi cụ thể — không chỉ nói chung chung là "lệch 1" (S36).

**Thử thách nhỏ: kiểm tra số nguyên tố (S37–S38):** Với $n \ge 2$, tìm ước $d$ trong khoảng $2 \le d \le n / d$ (S37):

```cpp
for (int d=2; d<=n/d; ++d) {
  if (n%d==0) { /* composite */ }
}
```

- **Vì sao ưu tiên `d <= n / d` hơn `d * d <= n`?** Với các giá trị `int` lớn gần `INT_MAX`, `d * d` có thể tràn `int` có dấu (chẳng hạn $d = 46341 \implies d^2 = 2{,}147{,}488{,}281 > \text{INT\_MAX}$), gây hành vi không xác định, trong khi phép chia nguyên `n / d` không bao giờ tràn với `d` và `n` dương (S37).
- **Phác thảo chứng minh (S38):** Giả sử $n$ là hợp số, tức $n = a \times b$ với các số nguyên $a, b \ge 2$. Nếu cả $a > \sqrt{n}$ và $b > \sqrt{n}$, thì $a \times b > \sqrt{n} \cdot \sqrt{n} = n$, vô lý (S38). Vậy phải tồn tại ít nhất một ước thỏa $2 \le d \le \lfloor \sqrt{n} \rfloor$, tương đương trên số nguyên dương với $d \le \lfloor n / d \rfloor$ (S38).

Kiểm tra các ví dụ ở Slide 38 (S38):

- $n = 2$: kiểm tra `2 <= 2/2` (`2 <= 1`), `false` $\implies 0$ lượt, nguyên tố.
- $n = 4$: `d = 2 <= 4/2`, `4 % 2 == 0` $\implies$ hợp số ngay lượt đầu.
- $n = 9$: `d = 2` (`9 % 2 != 0`), `d = 3 <= 9/3`, `9 % 3 == 0` $\implies$ hợp số.
- $n = 25$: thử `d = 2, 3, 4` (không chia hết), đến `d = 5 <= 25/5`, `25 % 5 == 0` $\implies$ hợp số.

### 5.3 Vé ra lớp, công thức dạng đóng và tổng hợp Chủ đề 3

(S39–S43)

Slide 39 đưa ra **vé ra lớp (exit ticket)** gồm bốn câu hỏi (S39):

1. Phát biểu bất biến cho một vòng lặp tính tổng.
2. Đưa ra lập luận dừng cho một vòng lặp đếm.
3. Giải thích trường hợp $n = 0$ trong bài toán đếm chữ số.
4. Nêu một lỗi do biên vòng lặp bị thay đổi gây ra.

*(Phần trả lời ngắn gọn nằm trong Tóm tắt và Câu hỏi ôn tập bên dưới.)*

**Khi một công thức thắng một vòng lặp (S40):** Tổng $1 + \dots + n$ có công thức dạng đóng rút $O(n)$ lượt lặp về $O(1)$ phép tính số học (S40):

```cpp
long long sum = 1LL * n * (n + 1) / 2;
```

Ngay cả khi bỏ vòng lặp, tràn số trung gian vẫn là mối nguy (S40): nếu `n == INT_MAX`, biểu thức con `(n + 1)` được tính bằng kiểu `int` *trước* khi nhân với `1LL * n`, làm tràn `int` có dấu! Viết `1LL * n * (1LL * n + 1) / 2` (hoặc ép `n` sang `long long` trước, với $n \le 3 \times 10^9$ để $n(n+1)$ vừa trong `long long` 64-bit) sẽ tránh được lỗi tràn `int` ở `(n + 1)`.

**Vòng lặp nguyên tố: tính dừng và độ bao phủ (S41):**

```cpp
for (int d=2; d<=n/d; ++d) {
  if (n%d==0) return false;
}
return true;
```

Vì `d` tăng $1$ sau mỗi phép thử không chia hết và `d <= n / d` quét mọi số nguyên từ $2$ đến $\lfloor \sqrt{n} \rfloor$, vòng lặp dừng khi `d` vượt cận đó (nếu không tìm thấy ước) (S41). Tuy nhiên, **$n = 1$ (và mọi $n < 2$) cần một nhánh kiểm tra riêng** (`if (n < 2) return false;`): với $n = 1$, `2 <= 1/2` cho `false` ngay từ đầu nên vòng lặp chạy $0$ lần và hàm sẽ trả nhầm `true` (S41).

**Thử thách tổng hợp Chủ đề 3 (S42):** Một sinh viên khẳng định vòng lặp sau chạy đúng cho *mọi* `int n` không âm (S42):

```cpp
int s=0;
for (int i=1; i<=n; ++i) s+=i;
```

- **Theo dõi mẫu:** $n = 0 \implies s = 0$ ($0$ lượt); $n = 1 \implies s = 1$ ($1$ lượt); $n = 4 \implies s = 10$ ($4$ lượt) (S42).
- **Bất biến & biến thể:** Trước `i <= n`, $s = 1 + \dots + (i - 1)$; biến thể $n + 1 - i \ge 0$ giảm $1$ mỗi lượt (S42).
- **Khẳng định không thể đảm bảo cho mọi `int n` không âm:** Có hai lỗi rõ rệt với `int n` lớn:
  1. `s` có kiểu `int`, nên với $n \ge 65{,}536$, tổng đúng $65{,}536 \cdot 65{,}537 / 2 = 2{,}147{,}516{,}416 > \text{INT\_MAX} = 2{,}147{,}483{,}647$ bị tràn `int` có dấu (trong khi với $n = 65{,}535$, $s = 2{,}147{,}450{,}880$ vẫn vừa).
  2. Khi $n = \text{INT\_MAX}$, lệnh `++i` sau lượt `i == n` gây tràn `int` có dấu, phá hỏng tính dừng (S32, S42).

**Chuẩn bị cho Chủ đề 4 (S43):** Bài tiếp theo học về **mảng (arrays) và dữ liệu đánh chỉ số**, kết nối thứ tự duyệt vòng lặp với bố cục bộ nhớ, nguy cơ truy cập ngoài biên mảng và hiệu năng (S43).

## 6. Bổ sung (Supplementary) — Kiểm chứng bằng C++ và Python

### 6.1 Cài đặt C++17 đã biên dịch và kiểm chứng

Chương trình C++17 dưới đây tổng hợp các cài đặt chuẩn cho Lab 1 (tổng/trung bình dạng luồng có bảo vệ tràn số và lỗi nhập), sửa lỗi đếm ngược `unsigned` (S18), lũy thừa nhị phân có đếm số phép nhân (S22), Lab 2 (phân tích chữ số, S26), thuật toán Euclid (S35) và kiểm tra số nguyên tố (S41). Đã biên dịch và chạy thử bằng `g++ -std=c++17 -Wall -Wextra`.

```cpp
#include <iostream>
#include <limits>
#include <sstream>

long long harmonic_count(int n) {
    long long count = 0;
    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= n / i; ++j)
            ++count;
    return count;
}

void lab1_sum_avg(std::istream& in, std::ostream& out) {
    int n{};
    if (!(in >> n) || n < 0) {
        out << "Invalid count\n";
        return;
    }
    if (n == 0) {
        out << "Count: 0, no average (empty input)\n";
        return;
    }
    long long sum = 0;
    int count = 0;
    for (int i = 0; i < n; ++i) {
        int x{};
        if (!(in >> x)) {
            out << "Input error after " << count << " value(s)\n";
            return;
        }
        sum += x;
        ++count;
    }
    double avg = static_cast<double>(sum) / count;
    out << "Count: " << count << ", Sum: " << sum << ", Avg: " << avg << "\n";
}

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d <= n / d; ++d) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    std::cout << "harmonic(8)=" << harmonic_count(8) << "\n";

    for (const char* tc : {"0", "1 42", "4 -5 10 -3 8", "3 10 20"}) {
        std::istringstream iss(tc);
        lab1_sum_avg(iss, std::cout);
    }

    std::cout << "countdown:";
    for (unsigned i = 4; i-- > 0; ) std::cout << " " << i;
    std::cout << "\n";

    long long r = 1, x = 3;
    unsigned e = 13;
    int muls = 0;
    while (e) {
        if (e % 2) { r *= x; ++muls; }
        e /= 2;
        if (e) { x *= x; ++muls; }
    }
    std::cout << "3^13 = " << r << " (multiplications: " << muls << ")\n";

    for (unsigned long long val : {0ULL, 7ULL, 1200ULL, 9876543210ULL}) {
        unsigned long long t = val, dsum = 0;
        int digits = 0;
        do {
            dsum += t % 10;
            ++digits;
            t /= 10;
        } while (t != 0);
        std::cout << "n=" << val << " -> digits=" << digits << ", sum=" << dsum << "\n";
    }

    unsigned a = 144, b = 89;
    std::cout << "Euclid(144, 89):";
    while (b != 0) {
        unsigned rem = a % b;
        std::cout << " r=" << rem;
        a = b;
        b = rem;
    }
    std::cout << " -> gcd=" << a << "\n";

    std::cout << "is_prime(1)=" << is_prime(1)
              << ", is_prime(2147483647)=" << is_prime(std::numeric_limits<int>::max()) << "\n";
    return 0;
}
```

Kết quả chạy:

```text
harmonic(8)=20
Count: 0, no average (empty input)
Count: 1, Sum: 42, Avg: 42
Count: 4, Sum: 10, Avg: 2.5
Input error after 2 value(s)
countdown: 3 2 1 0
3^13 = 1594323 (multiplications: 6)
n=0 -> digits=1, sum=0
n=7 -> digits=1, sum=7
n=1200 -> digits=4, sum=3
n=9876543210 -> digits=10, sum=45
Euclid(144, 89): r=55 r=34 r=21 r=13 r=8 r=5 r=3 r=2 r=1 r=0 -> gcd=1
is_prime(1)=0, is_prime(2147483647)=1
```

### 6.2 Script Python kiểm chứng cận điều hòa và bất biến vòng lặp

Đoạn script chỉ dùng thư viện chuẩn dưới đây kiểm chứng số lượt lặp điều hòa của Slide 3 cùng hai cận ($n H_n - n < T(n) \le n H_n$), và kiểm tra khẳng định bất biến lẫn biến thể tại đầu mỗi lượt lặp cho các Slide 21, 22–23, 26–27, 33–34, 35 và 37–41.

```python
import math

def harmonic_loop_count(n: int) -> int:
    count = 0
    for i in range(1, n + 1):
        for j in range(1, (n // i) + 1):
            count += 1
    return count

# 1. Verify Slide 3 harmonic counts and sandwich bounds: n*H_n - n < T(n) <= n*H_n
print("harmonic(8):", harmonic_loop_count(8))
for n in (1, 4, 8, 16, 100):
    cnt = harmonic_loop_count(n)
    h_n = sum(1.0 / i for i in range(1, n + 1))
    assert cnt == sum(n // i for i in range(1, n + 1))
    assert n * h_n - n - 1e-9 < cnt <= n * h_n + 1e-9
print("harmonic bounds ok for n in (1,4,8,16,100)")

# 2. Verify Slide 21 sum invariant and variant
def verify_sum_loop(n: int) -> int:
    total = 0
    i = 1
    prev_variant = None
    while True:
        assert total == (i - 1) * i // 2
        variant = max(0, n + 1 - i)
        if prev_variant is not None:
            assert variant < prev_variant
        prev_variant = variant
        if not (i <= n):
            break
        total += i
        i += 1
    assert total == n * (n + 1) // 2
    return total

print("sum(0), sum(1), sum(4):", verify_sum_loop(0), verify_sum_loop(1), verify_sum_loop(4))

# 3. Verify Slides 22-23 binary exponentiation invariant: r * x^e == base^exp
def verify_bin_exp(base: int, exp: int):
    r, x, e = 1, base, exp
    muls = 0
    target = base ** exp
    while True:
        assert r * (x ** e) == target
        if e == 0:
            break
        old_e = e
        if e % 2 == 1:
            r *= x
            muls += 1
        e //= 2
        assert e < old_e
        if e > 0:
            x *= x
            muls += 1
    assert r == target
    return r, muls

print("3^13, muls:", verify_bin_exp(3, 13))

# 4. Verify Slides 26-27 digit loop invariant: original == processed + place * remaining
def verify_digits(original: int):
    remaining = original
    digits = 0
    digit_sum = 0
    processed = 0
    place = 1
    while True:
        d = remaining % 10
        digit_sum += d
        processed += d * place
        place *= 10
        digits += 1
        remaining //= 10
        assert original == processed + place * remaining
        if remaining == 0:
            break
    assert processed == original
    return digits, digit_sum

print("digits(0), digits(1200):", verify_digits(0), verify_digits(1200))

# 5. Verify Slides 33-34 shrinking-bound loop: variant n - i drops by 2
n, i, iters = 5, 0, 0
while i < n:
    before = n - i
    n -= 1
    i += 1
    iters += 1
    assert (n - i) == before - 2
print("shrinking-bound iters:", iters)

# 6. Verify Slide 35 Euclid's GCD invariant and Slide 41 prime test
a, b = 144, 89
rems = []
while b != 0:
    assert math.gcd(a, b) == 1
    r = a % b
    rems.append(r)
    assert 0 <= r < b
    a, b = b, r
print("euclid(144,89) gcd, steps:", a, len(rems))

def is_prime_py(n: int) -> bool:
    if n < 2:
        return False
    d = 2
    while d <= n // d:
        if n % d == 0:
            return False
        d += 1
    return True

print("primes check:", [is_prime_py(v) for v in (1, 2, 4, 9, 25, 97)])
# harmonic(8): 20
# harmonic bounds ok for n in (1,4,8,16,100)
# sum(0), sum(1), sum(4): 0 1 10
# 3^13, muls: (1594323, 6)
# digits(0), digits(1200): (1, 0) (4, 3)
# shrinking-bound iters: 3
# euclid(144,89) gcd, steps: 1 10
# primes check: [False, True, False, False, False, True]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Bất biến so với mục tiêu cuối (S24).** Hậu điều kiện chỉ mô tả trạng thái tại điểm thoát; bất biến vòng lặp mô tả đầu mọi lượt lặp và phải đủ mạnh để khi kết hợp với `!(condition)` thì suy ra được mục tiêu cuối.
- **Bất biến (invariant) so với biến thể (variant) (S17, S20).** **Bất biến** là vị từ logic luôn giữ nguyên giá trị *đúng* qua các lượt lặp (chứng minh tính đúng từng phần); **biến thể** là đại lượng nguyên không âm *giảm ngặt* sau mỗi lượt lặp (chứng minh tính dừng).
- **Đếm ngược bằng `unsigned` và điều kiện `i >= 0` (S18).** Trừ `1` khỏi `0u` sẽ quay vòng lên `UINT_MAX`; `i >= 0` luôn `true` với kiểu không dấu, tạo thành vòng lặp vô hạn.
- **`continue` trong `for` so với `while` (S19, S29).** Trong `for (init; cond; step)`, `continue` vẫn chạy `step` trước khi kiểm tra lại `cond`; trong `while`, `continue` bỏ qua toàn bộ phần thân phía dưới nó — kể cả bước cập nhật — nên dễ làm biến thể đứng yên.
- **`i <= n` tại `INT_MAX` và `d * d <= n` (S32, S37).** Số học hữu hạn phá vỡ các bất đẳng thức đúng trên toán học khi biến tràn: `++i` vượt `INT_MAX` và `d * d` gần `INT_MAX` đều gây tràn số nguyên có dấu (hành vi không xác định trong C++). Hãy ưu tiên `d <= n / d` khi kiểm tra nguyên tố và giữ `i` trong cận an toàn.
- **Biên thay đổi làm sai giả định số lần lặp cố định (S33–S34).** Vòng lặp `for (int i = 0; i < n; ++i)` *không* chạy `n` lần nếu thân vòng lặp sửa `i` hoặc `n`; hãy đo tiến triển bằng một biến thể như `n - i`.
- **Trường hợp đặc biệt $n = 0$ (chữ số) và $n = 1$ (nguyên tố) (S26, S41).** Số `0` có $1$ chữ số thập phân (được `do...while` xử lý tự nhiên), trong khi `1` *không* phải số nguyên tố (phải loại trước khi vào vòng `d = 2..sqrt(n)`).

## Tóm tắt

- Theo dõi vòng lặp `for` và `while` bằng bảng trạng thái tách riêng kiểm tra điều kiện, kết quả trong thân và bước cập nhật, bao gồm cả dòng kiểm tra thất bại cuối cùng (S5–S7).
- Căn chỉnh biên vòng lặp (`0 <= i < n` so với `1 <= i <= n`) theo đặc tả đóng/mở để tránh lỗi lệch 1 đơn vị, và luôn thử biên $n = 0$, $n = 1$ (S8–S9, S36).
- Trong vòng lặp nhập có sentinel như `while ((std::cin >> x) && x != -1)`, tính đoản mạch của `&&` ngăn không cho đọc `x` cũ khi trích xuất luồng bị lỗi (S13–S14).
- Chứng minh tính đúng bằng bất biến ba bước (khởi tạo, duy trì, kết thúc) và chứng minh tính dừng bằng biến thể không âm giảm ngặt (S17, S20–S23).
- Các thuật toán mẫu: lũy thừa nhị phân bảo toàn $r \cdot x^e = a^b$ trong $O(\log e)$ phép nhân (S22–S23); vòng lặp chữ số bảo toàn $\text{original} = \text{processed} + \text{place} \cdot \text{remaining}$ (S26–S27); thuật toán Euclid bảo toàn $\gcd(a, b)$ khi `b` giảm dần (S35); kiểm tra nguyên tố duyệt $2 \le d \le n / d$ an toàn không tràn số (S37–S38, S41).
- Đếm số lượt lặp trước khi tối ưu: tuyến tính ($\Theta(n)$), điều hòa ($\Theta(n \log n)$), tam giác/lồng nhau ($\Theta(n^2)$) và công thức $O(1)$ khác nhau rất lớn về quy mô, trong khi giới hạn kiểu số nguyên hữu hạn vẫn ràng buộc cả vòng lặp lẫn công thức (S3, S15–S16, S31–S32, S40, S42).

## Câu hỏi ôn tập

1. Trong `for (int i = 1; i < n; ++i) std::cout << i << " ";`, giá trị dương nhỏ nhất của `n` làm lộ lỗi so với yêu cầu "in các số từ 1 đến $n$ bao gồm cả hai đầu" là bao nhiêu?
2. Vì sao `while ((std::cin >> x) && x != -1)` tránh được việc dùng giá trị `x` chưa khởi tạo hoặc giá trị cũ nếu người dùng nhập sai kiểu hay EOF?
3. Vì sao `for (unsigned i = 3; i >= 0; --i)` không dừng, và giả thiết nào trong chứng minh dừng bị vi phạm?
4. Nêu ba nghĩa vụ chứng minh cho một bất biến vòng lặp, và áp dụng cho `long long sum = 0; for (int i = 1; i <= n; ++i) sum += i;` ($n \ge 0$).
5. Với `r = 1, x = 3, e = 13` trong thuật toán lũy thừa nhị phân, bất biến vòng lặp là gì, có bao nhiêu phép nhân được thực hiện, và vì sao `x *= x` được bọc trong `if (e)`?
6. Trong Lab 2 (phân tích chữ số), vì sao ưu tiên `do...while (n != 0)` hơn `while (n != 0)`, và `processed` với `place` liên hệ với `remaining` như thế nào?
7. Đoạn `int n = 5; for (int i = 0; i < n; ++i) { --n; }` chạy bao nhiêu lượt, và vì sao?
8. Vì sao `d <= n / d` an toàn hơn `d * d <= n` khi kiểm tra số nguyên tố cho `int n` lớn, và vì sao phải xử lý riêng `n = 1`?
9. Vì sao `long long sum = 1LL * n * (n + 1) / 2;` vẫn có nguy cơ tràn số khi `n == INT_MAX`?
10. Bậc tăng trưởng của `for (int i=1; i<=n; ++i) for (int j=1; j<=n/i; ++j) ++count;` là gì, và giá trị chính xác của `count` khi $n = 8$ là bao nhiêu?

> [!question]- Đáp án ngắn
> 1. **$n = 1$**: yêu cầu cần in `1`, nhưng `1 < 1` là `false` ngay lập tức nên không có gì được in ra.
> 2. Vì `&&` đánh giá đoản mạch: `std::cin >> x` chạy trước, nếu trích xuất thất bại thì biểu thức này thành `false` và vế `x != -1` không bao giờ được đánh giá.
> 3. `i >= 0` luôn `true` với biến `unsigned`, và khi `i == 0`, `--i` quay vòng modulo $2^{32}$ lên `UINT_MAX` thay vì giảm xuống dưới `0`. Do đó biến thể không giảm ngặt hướng tới điều kiện thoát.
> 4. *Khởi tạo:* tại `i = 1`, `sum = 0` bằng tổng rỗng $1 + \dots + 0$. *Duy trì:* cộng `i` cập nhật $1 + \dots + (i - 1)$ thành $1 + \dots + i$, khớp với `i + 1`. *Kết thúc:* với $n \ge 0$, thoát tại `i = n + 1`, nên `sum` $= 1 + \dots + n$.
> 5. Bất biến: $r \cdot x^e = 3^{13}$. Có đúng **$6$ phép nhân** (`e = 13, 6, 3, 1`). Bọc `x *= x` trong `if (e)` giúp bỏ qua phép bình phương thừa khi `e` đã về `0` (đồng thời tránh tràn `x` không cần thiết).
> 6. `do...while` chạy thân một lần khi $n = 0$, báo $1$ chữ số có tổng $0$ thay vì $0$ chữ số. Suốt vòng lặp luôn có $\text{original} = \text{processed} + \text{place} \times \text{remaining}$ với $\text{place} = 10^{\text{digits}}$.
> 7. **$3$ lượt**: `(i, n)` đi qua `(0, 5) -> (1, 4) -> (2, 3) -> (3, 2)`. Biến thể $n - i$ khởi đầu bằng $5$ và giảm $2$ mỗi lượt (`5 -> 3 -> 1 -> -1`).
> 8. `d * d` tràn `int` có dấu ngay khi $d \ge 46{,}341$ (với `n` gần `INT_MAX`), trong khi `n / d` luôn nằm trong `int`. Với `n = 1`, `2 <= 1 / 2` là `false` nên vòng lặp chạy $0$ lần và sẽ trả nhầm `true` nếu thiếu `if (n < 2) return false;`.
> 9. Vì `(n + 1)` mang kiểu `int`, nên `INT_MAX + 1` tràn `int` có dấu *trước* khi nhân với `1LL * n`. Viết `1LL * n * (1LL * n + 1) / 2` khắc phục lỗi này.
> 10. Tăng trưởng bậc **$\Theta(n \log n)$** (công việc điều hòa $\sum_{i=1}^n \lfloor n/i \rfloor \approx n H_n$); với $n = 8$, các độ dài vòng trong là $8, 4, 2, 2, 1, 1, 1, 1$, tổng bằng **$20$**.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic3_Updated.pdf` (*C++ / Topic 3 — Repeated computation*, slides 1–43, tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — Chương 5, "Loops and Relational Expressions" (giáo trình nêu trong đề cương §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chương 2, "Flow of Control" (vòng lặp, `break`, `continue` và thiết kế vòng lặp; nhận xét dựa trên danh mục giáo trình đề cương §7).

Bài trước: [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Chủ đề 2]] · Môn học: [[vi/Courses/CS160/index|CS160]]
