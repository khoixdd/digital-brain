---
title: "Chủ đề 4 — Mảng và Dữ liệu đánh chỉ mục (Arrays and Indexed Data)"
note_id: cs160-topic-4
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T4"
order: 104
sources:
  - "CS160_Topic4_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapter 4 (Compound Types); Walter Savitch, Absolute C++, 6th ed., Chapter 5 (Arrays)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "fee5fdc8098f"
tags: [cs160, arrays, binary-search, memory-layout, cpp, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Topic4_Updated.pdf` (slides 1–43). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** (và Mục 8) là phần giải thích, chứng minh bất biến, lời giải mẫu, sơ đồ bộ nhớ và mã nguồn chạy thử được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Chủ đề 3]]: bất biến vòng lặp (loop invariants), điều kiện dừng và tính toán lặp.

## Tổng quan

Trong đề cương môn CS160 (§5), Chủ đề 5–6 đề cập đến **xâu ký tự và mảng** (`Arrays of elements`); việc ghép `CS160_Topic4_Updated.pdf` vào phần này trong loạt slide C++ hiện đại mới được suy luận từ tiêu đề bộ slide (*Arrays and indexed data*). Chủ đề 4 tiếp cận mọi thao tác trên mảng ở hai mức độ (S1):

- **Core (Cốt lõi):** xử lý đúng một tập hợp có kích thước cố định bằng đánh chỉ mục an toàn, đặc tả rõ ràng và giới hạn vòng lặp chặt chẽ.
- **Explore (Mở rộng):** chứng minh các bất biến và cận vòng lặp, đồng thời khảo sát bố cục bộ nhớ liên tiếp (contiguous memory layout) và tính cục bộ cache (cache locality).

Sau ví dụ mở đầu về tìm kiếm nhị phân cận dưới (lower-bound binary search) (S3–S4), nội dung bài giảng gồm năm phần (S5): mảng và chỉ mục (S6–S11); duyệt mảng và Lab 1 (S12–S15); tìm kiếm tuyến tính, dịch chuyển, nén mảng và Lab 2 (S16–S25); bố cục bộ nhớ, tính cục bộ, gỡ lỗi, sức chứa và hiện tượng alias (S26–S38); cùng kiểm thử, tiểu dự án bảng điểm thi đấu, đánh giá chéo và câu hỏi cuối giờ (S39–S43).

**Mục tiêu học tập.** Sau bài này, bạn có thể (S2):

- khai báo và khởi tạo mảng kích thước cố định trong C++, phân biệt phần tử được gán `0` với vùng nhớ chưa khởi tạo;
- lần dấu (trace) thao tác đọc và ghi tại các chỉ mục hợp lệ $[0, n)$ và giải thích vì sao truy cập ngoài biên gây ra hành vi không xác định (undefined behavior);
- viết và chứng minh bất biến cho các vòng lặp duyệt, tính tổng, tìm cực đại, tìm kiếm tuyến tính, tìm kiếm nhị phân cận dưới, dịch chuyển chèn/xóa và nén mảng tại chỗ;
- phân biệt kích thước logic `size` với sức chứa vật lý `capacity` và kiểm tra tiền điều kiện ở các điểm biên;
- giải thích bố cục bộ nhớ liên tiếp 1 chiều và 2 chiều theo thứ tự hàng (row-major), sự suy biến mảng thành con trỏ (array-to-pointer decay) trong `sizeof` và tham số hàm, hiện tượng alias con trỏ và tính cục bộ khi duyệt;
- thiết kế ma trận kiểm thử biên (boundary test matrix) và kiểm tra mã nguồn mảng bằng AddressSanitizer.

## 1. Ví dụ mở đầu: tìm kiếm nhị phân cận dưới khi có phần tử trùng

Trước khi đi vào cú pháp cơ bản, bộ slide mở đầu bằng một bài toán bất biến giàu động lực (S3–S4): tìm **vị trí xuất hiện đầu tiên** của giá trị đích trong mảng đã sắp xếp có thể chứa phần tử trùng lặp.

- Với đầu vào đã sắp xếp `[2, 4, 4, 4, 9]` và `target = 4`, tìm kiếm nhị phân thông thường dừng ngay khi `a[mid] == target` có thể trả về *bất kỳ* chỉ mục nào chứa `4` (S3).
- Thay vào đó, ta tìm **chỉ mục đầu tiên có giá trị lớn hơn hoặc bằng `target`** (**cận dưới** — **lower bound**) (S3):

```cpp
int lo = 0, hi = n;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
}
```

Vì sao thuật toán này đúng? Slide 4 phát biểu bất biến vòng lặp thông qua **các vùng đã loại bỏ** (discarded regions) (S4):

$$
0 \le \text{lo} \le \text{hi} \le n
$$

- Mọi chỉ mục nhỏ hơn hẳn `lo` (`0 .. lo - 1`) đều chứa giá trị $< \text{target}$ (S4).
- Mọi chỉ mục từ `hi` trở lên (`hi .. n - 1`) đều chứa giá trị $\ge \text{target}$ (S4).
- Chỉ khoảng nửa mở $[\text{lo}, \text{hi})$ là vùng chưa quyết định (S4).
- Khi vòng lặp dừng ở $\text{lo} = \text{hi}$, vùng chưa quyết định rỗng nên `lo` chính là cận dưới cần tìm (S4).

> [!note] Bổ sung — Trực quan hóa các vùng bị loại và khoảng nửa mở $[\text{lo}, \text{hi})$
> Việc dùng khoảng nửa mở $[\text{lo}, \text{hi})$ chia mảng `[0, n)` thành ba vùng rời nhau tại đầu mỗi lượt lặp:
>
> ```mermaid
> flowchart LR
>     L["0 .. lo-1: all values < target"] --> M["lo .. hi-1: undecided [lo, hi)"]
>     M --> R["hi .. n-1: all values >= target"]
> ```
>
> Đặt `hi = n` ngay từ đầu làm cho vùng loại bỏ bên phải `[n, n)` rỗng, còn `lo = 0` làm cho vùng loại bỏ bên trái `[0, 0)` rỗng. Ngay cả khi mọi phần tử đều nhỏ hơn `target`, `lo` vẫn có thể tiến tới `n` một cách hợp lệ (nghĩa là "vượt qua phần tử cuối").

> [!example]- Bổ sung — Lần dấu chi tiết, chứng minh bảo toàn và vì sao `lo = mid` bị sai (S3–S4)
> **1. Lần dấu trên `a = [2, 4, 4, 4, 9]`, `n = 5`, `target = 4`:**
>
> | Lượt lặp | `lo` | `hi` | `mid = lo + (hi - lo) / 2` | `a[mid]` | Nhánh thực thi | Khoảng `[lo, hi)` mới |
> | --- | --- | --- | --- | --- | --- | --- |
> | 1 | `0` | `5` | `2` | `4` | `a[2] >= 4` $\implies$ `hi = 2` | `[0, 2)` |
> | 2 | `0` | `2` | `1` | `4` | `a[1] >= 4` $\implies$ `hi = 1` | `[0, 1)` |
> | 3 | `0` | `1` | `0` | `2` | `a[0] < 4` $\implies$ `lo = 1` | `[1, 1)` |
>
> Vòng lặp dừng vì `lo == hi == 1`. Chỉ mục `1` là số `4` đầu tiên.
>
> **2. Vì sao `hi = mid` bảo toàn kết quả và chứng minh tính bảo toàn bất biến:**
> Vì `lo < hi`, phép chia nguyên cho $\text{lo} \le \text{mid} < \text{hi}$.
> - Nếu `a[mid] < target`, thì do mảng đã sắp xếp, mọi chỉ mục $j \le \text{mid}$ đều thỏa `a[j] <= a[mid] < target`. Gán `lo = mid + 1` giữ nguyên tính chất mọi phần tử đứng trước `lo` đều $< \text{target}$, đồng thời thu hẹp chặt `hi - lo`.
> - Nếu `a[mid] >= target`, thì bản thân `mid` (và theo tính sắp xếp, mọi $j \ge \text{mid}$) đều có giá trị $\ge \text{target}$. Gán `hi = mid` không bao giờ loại bỏ `mid` — nó đưa `mid` vào hậu tố đã biết $\ge \text{target}$ mà vẫn thu hẹp chặt `hi - lo` (vì `mid < hi`). Nhờ vậy kết quả khớp đầu tiên (nếu có) luôn nằm ở chỉ mục $\le \text{hi}$, và khi `lo == hi`, `lo` là chỉ mục nhỏ nhất có `a[lo] >= target` (hoặc bằng `n` nếu không có phần tử nào thỏa mãn).
>
> **3. Phản ví dụ khi thay `lo = mid + 1` bằng `lo = mid`:**
> Giả sử `a = [2, 4]`, `n = 2`, `target = 4`. Ban đầu `lo = 0, hi = 2`, `mid = 1`, `a[1] = 4 >= 4` $\implies$ `hi = 1`. Kế tiếp `lo = 0, hi = 1`, `mid = 0 + (1 - 0)/2 = 0`, `a[0] = 2 < 4`. Nếu dùng `lo = mid`, `lo` giữ nguyên `0`, khiến `[lo, hi)` mãi là `[0, 1)` — tạo thành **vòng lặp vô hạn**!

## 2. Mảng và đánh chỉ mục an toàn

### 2.1 Tập hợp giá trị và khai báo mảng

Khi chương trình cần lưu một dãy nhiều giá trị — chẳng hạn 100 điểm số — việc khai báo từng biến rời rạc không khả thi; ta cần một cấu trúc dữ liệu đánh chỉ mục nơi mọi phần tử có **cùng kiểu** (S6). Một **mảng cố định** (fixed array) có kích thước được chọn tại thời điểm biên dịch (compile time) (S6):

```cpp
int score[5]{82, 91, 76, 95, 88};
```

Trong C++, kích thước là **một phần của kiểu mảng** (ví dụ `int[4]` và `int[5]` là hai kiểu khác nhau) (S7). Khởi tạo ngoặc nhọn `{...}` đặt các phần tử bị bỏ sót ở cuối bằng `0`, còn một mảng `int` cục bộ không khởi tạo chứa giá trị bất định và tuyệt đối không được phép đọc (S7):

```cpp
int a[4]{3, 7};  // 3, 7, 0, 0
int b[4]{};      // four zeros
int c[4];        // elements uninitialized
```

> [!example]- Bổ sung — Lời giải cho câu hỏi trên lớp S6–S7
> - **Khi thứ tự có ý nghĩa (S6):** chuỗi số liệu cảm biến theo thời gian, nhiệt độ theo ngày, bảng xếp hạng điểm thi, hoặc lịch sử hoàn tác (undo) — tráo chỗ hai phần tử làm thay đổi ý nghĩa dữ liệu.
> - **Dự đoán `a`, `b` và các phép đọc không an toàn của `c` (S7):** `a` chứa `{3, 7, 0, 0}`; `b` chứa `{0, 0, 0, 0}`; với biến cục bộ `c` trong hàm, đọc *bất kỳ* phần tử nào trong `c[0]`, `c[1]`, `c[2]`, `c[3]` trước khi ghi đều gây hành vi không xác định (undefined behavior).

### 2.2 Đánh chỉ mục bắt đầu từ 0 và lần dấu phép ghi

Một mảng kích thước $n$ có các chỉ mục hợp lệ từ **$0$ đến $n - 1$**; chỉ mục cuối cùng là $n - 1$, **không phải** $n$ (S8). Quan trọng hơn, chỉ mục chỉ biểu diễn một **vị trí**, chứ không phải sự bảo đảm an toàn bộ nhớ (S8):

```cpp
int a[4]{10, 20, 30, 40};
std::cout << a[0] << " " << a[3];   // prints: 10 40
```

Thao tác ghi vào `a[i]` chỉ làm thay đổi đúng phần tử đó, các phần tử khác giữ nguyên giá trị; vì vậy hãy lần dấu **toàn bộ mảng** sau từng câu lệnh gán (S9):

```cpp
int a[3]{2, 4, 6};
a[1] = a[0] + a[2];
a[0] = a[1] - 1;
```

> [!example]- Bổ sung — Lần dấu S8 và S9
> - **Bố cục S8:** chỉ mục `0` $\to 10$, chỉ mục `1` $\to 20$, chỉ mục `2` $\to 30$, chỉ mục `3` $\to 40$; kết quả in ra `10 40`.
> - **Lần dấu từng trạng thái của S9:**
>   1. Sau `int a[3]{2, 4, 6};`: `[2, 4, 6]`
>   2. Sau `a[1] = a[0] + a[2];` ($2 + 6 = 8$): `[2, 8, 6]`
>   3. Sau `a[0] = a[1] - 1;` ($8 - 1 = 7$): `[7, 8, 6]`

### 2.3 Truy cập ngoài biên và giới hạn vòng lặp

Mảng dựng sẵn trong C++ **không** tự động kiểm tra chỉ mục (S10). Một phép đọc hoặc ghi không hợp lệ — như `a[3]` hay `a[-1]` trên `int a[3]{1, 2, 3};` — gây ra **hành vi không xác định** (undefined behavior) (S10):

- Vì hành vi không xác định có thể âm thầm ghi đè lên vùng nhớ ngăn xếp lân cận hoặc trông có vẻ "chạy đúng" trên một máy cụ thể, **một lần chạy thành công không thể chứng minh phép truy cập là an toàn** (S10).

Để duyệt an toàn $n$ phần tử đã điền dữ liệu, hãy duyệt miền chỉ mục nửa mở $[0, n)$ bằng `< n` làm cận trên loại trừ, và luôn kiểm tra $n$ không vượt quá sức chứa đã cấp phát (S11):

```cpp
for (int i = 0; i < n; ++i)
    std::cout << a[i] << " ";
```

> [!note] Bổ sung — Vì sao truy cập sai có thể làm hỏng biến khác và vì sao $n = 0$ an toàn (S10–S11)
> - **S10:** Trên ngăn xếp (stack), các biến cục bộ thường nằm ngay trước hoặc ngay sau mảng trong bộ nhớ. Ghi `a[3] = 99` trên `int a[3]` sẽ ghi vượt quá cuối mảng 1 ô `int`, có thể đè mất giá trị của biến kế bên (thậm chí đè biến `n` hoặc biến đếm vòng lặp!). Dù một lần chạy thử không sập, chỉ cần đổi cờ tối ưu của trình biên dịch hoặc đầu vào khác là lỗi nghiêm trọng sẽ lộ ra.
> - **S11:** Khi `n == 0`, điều kiện `0 < 0` lập tức là `false`, nên vòng lặp chạy $0$ lượt và không bao giờ chạm vào `a[0]`. Khi `n == 1`, nó in `a[0]`. Khi `n == capacity`, nó duyệt `0, 1, ..., capacity - 1` rồi dừng trước `capacity`.

## 3. Duyệt mảng, bất biến vòng lặp và Lab 1

### 3.1 Lab 1: thống kê điểm số và kế hoạch kiểm thử

Lab 1 yêu cầu đọc $n \in [0, 100]$ rồi đọc $n$ điểm vào một mảng cố định (S12):

- **Core:** in tổng và trung bình khi $n > 0$ (S12).
- **Explore:** từ chối các điểm nằm ngoài $[0, 100]$, bảo vệ phép tính tổng (tránh đầu vào sai hoặc tràn số), và đặc tả rõ điều gì xảy ra khi $n = 0$ (S12).

Trước khi lập trình, hãy lập **kế hoạch kiểm thử** (test plan) bao phủ mọi biên (S13):

| Ca kiểm thử | Mục đích | Hành vi kỳ vọng |
| --- | --- | --- |
| $n = 0$ | Biên đầu vào rỗng | Tuyệt đối **không** chia cho `0` (S13) |
| $n = 1$ | Biên một phần tử | Trung bình bằng đúng điểm duy nhất đó (S13) |
| $n = 100$ | Biên đầy sức chứa | Chạm tới chỉ mục hợp lệ cuối cùng `99` (S13) |
| $n = 101$ | Vượt sức chứa | Phải bị từ chối **trước khi** lưu giá trị vào mảng (S13) |

> [!tip] Bổ sung — Tránh chia nguyên khi tính trung bình
> Nếu `sum` và `n` đều có kiểu `int`, biểu thức `sum / n` thực hiện phép chia nguyên bị cắt cụt phần thập phân. Hãy dùng `static_cast<double>(sum) / n` (chỉ sau khi đã kiểm tra `n > 0`) để hai điểm `80` và `81` cho ra `80.5` thay vì `80`.

### 3.2 Bất biến tính tổng và tìm cực đại trên mảng khác rỗng

Để kiểm chứng một vòng lặp cộng dồn là đúng, hãy phát biểu **bất biến vòng lặp** của nó (S14):

```cpp
int sum = 0;
for (int i = 0; i < n; ++i) sum += a[i];
```

- **Khởi tạo:** trước lượt `0`, `sum` bằng tổng rỗng `0`, trùng với tổng của $a[0 \dots -1]$ (S14).
- **Duy trì:** trước lượt `i`, `sum` bằng $a[0] + \dots + a[i - 1]$; sau khi cộng thêm `a[i]`, bất biến tiếp tục đúng cho $i + 1$ (S14).
- **Kết thúc:** khi vòng lặp dừng tại $i = n$, `sum` bằng $a[0] + \dots + a[n - 1]$ (S14).

Khi tìm **giá trị lớn nhất** trong $n > 0$ phần tử, **không được khởi tạo `best = 0`** nếu điểm số hoặc dữ liệu có thể âm (S15). Hãy khởi tạo `best` bằng `a[0]` và duyệt từ chỉ mục `1`, đồng thời xử lý riêng trường hợp $n = 0$ (S15):

```cpp
int best = a[0];
for (int i = 1; i < n; ++i)
    if (a[i] > best) best = a[i];
```

> [!example]- Bổ sung — Phản ví dụ cho `best = 0` (S15)
> Giả sử $n = 3$ và `a = {-12, -5, -9}`. Nếu khởi tạo `best = 0`, kết quả "lớn nhất" sẽ là `0`, dù `0` không hề có mặt trong mảng và giá trị lớn nhất thực sự là `-5`. Khởi tạo `best = a[0]` (`-12`) khắc phục lỗi này cho mọi mảng khác rỗng ($n > 0$). Với $n = 0$, giá trị lớn nhất không xác định, nên cần báo mảng rỗng hoặc trả về cờ `bool`.

## 4. Tìm kiếm tuyến tính, dịch chuyển, nén mảng và Lab 2

### 4.1 Tìm kiếm tuyến tính và đặc tả khi có phần tử trùng

**Tìm kiếm tuyến tính** (linear search) kiểm tra lần lượt từng phần tử đến khi thấy kết quả khớp, trả về chỉ mục khớp **đầu tiên** hoặc `-1` nếu không tìm thấy (S16):

```cpp
int pos = -1;
for (int i = 0; i < n; ++i)
    if (a[i] == target) { pos = i; break; }
```

Khi dữ liệu có thể trùng lặp, chữ "đầu tiên" là một phần của cam kết (contract) (S16). Slide 17 chứng minh cam kết này bằng **bất biến tìm kiếm** (S17):

- Trước lượt `i`, không có phần tử nào trong `a[0..i-1]` bằng `target` (S17).
- Do đó, nếu `a[i] == target`, chỉ mục $i$ chắc chắn là vị trí khớp **đầu tiên**, biện minh cho lệnh `break` (S17).
- Nếu vòng lặp kết thúc tại $i = n$ mà không `break`, không có phần tử nào trong `a[0..n-1]` khớp, nên `pos` giữ nguyên `-1` (S17).

Phần tử trùng lặp cũng cho thấy mục tiêu chung chung "tìm một phần tử" là chưa đủ rõ: nó có thể mang nghĩa vị trí **đầu tiên**, vị trí **cuối cùng**, **tất cả** các vị trí, hoặc **đếm** số lần xuất hiện (S18). Mỗi yêu cầu dẫn tới một trạng thái vòng lặp và điều kiện dừng khác nhau, nên phải thống nhất kết quả trước khi quyết định có dùng `break` hay không (S18).

> [!example]- Bổ sung — Đếm số lần xuất hiện và thu thập mọi chỉ mục (S18)
> - **Đếm số lần xuất hiện:** duyệt hết cả $n$ phần tử không dùng `break`, tăng `count` mỗi khi `a[i] == target`.
> - **Thu thập mọi chỉ mục trong sức chứa đầu ra cố định `out_cap`:**
>   ```cpp
>   int out_count = 0;
>   for (int i = 0; i < n && out_count < out_cap; ++i) {
>       if (a[i] == target) {
>           out_idx[out_count++] = i;
>       }
>   }
>   ```
>   Lưu ý phải kiểm tra `out_count < out_cap` để tránh tràn mảng `out_idx` khi `out_cap < n`.

### 4.2 Chèn và xóa bằng phép dịch chuyển

Để **chèn** `value` vào vị trí `pos` trong mảng cố định có kích thước logic `n` và sức chứa vật lý `capacity`, cần thỏa mãn $0 \le \text{pos} \le n$ và $n < \text{capacity}$, dịch phải các phần tử từ cuối mảng lùi về `pos`, ghi `a[pos] = value`, rồi tăng `n` (S19):

```cpp
for (int i = n; i > pos; --i)
    a[i] = a[i - 1];
a[pos] = value;
++n;
```

Để **xóa** phần tử tại `pos`, cần thỏa mãn $0 \le \text{pos} < n$, chép các phần tử đứng sau sang trái 1 ô theo chiều từ chỉ mục thấp lên cao, rồi giảm `n` sau khi dịch xong (S20):

```cpp
for (int i = pos; i + 1 < n; ++i)
    a[i] = a[i + 1];
--n;
```

Vì sao chiều dịch chuyển lại quan trọng (S21)?

- **Dịch phải (khi chèn) từ thấp lên cao** sẽ ghi đè dữ liệu *trước khi* kịp sao chép nó (S21).
- **Dịch trái (khi xóa) từ thấp lên cao** luôn đọc `a[i + 1]` trước khi chính `a[i + 1]` bị ghi đè ở lượt kế tiếp, nên chiều từ thấp lên cao là an toàn cho thao tác xóa (S21).
- Luôn lần dấu **giá trị thực tế**, không chỉ nhìn công thức chỉ mục (S21).

> [!example]- Bổ sung — Lần dấu từng bước cho các phép dịch chuyển (S19–S21)
> 1. **Lần dấu chèn (S19):** `[10, 20, 30, _]` (`n = 3`, `capacity = 4`), `pos = 1`, `value = 15`:
>    - `i = 3`: `a[3] = a[2]` (`30`) $\to$ `[10, 20, 30, 30]`
>    - `i = 2`: `a[2] = a[1]` (`20`) $\to$ `[10, 20, 20, 30]`
>    - Vòng lặp dừng (`i == 1 == pos`). Ghi `a[1] = 15`, `++n` $\to$ `[10, 15, 20, 30]`, `n = 4`.
> 2. **Lỗi khi dịch phải theo chiều tăng (S21):** Xuất phát từ `int a[4]{1, 2, 3, 0};` (`n = 3`), nếu thử dịch các chỉ mục `1..2` sang phải để chừa chỗ ở `pos = 1` bằng vòng lặp tăng `for (int i = pos + 1; i <= n; ++i) a[i] = a[i - 1];`:
>    - `i = 2`: `a[2] = a[1]` $\to$ `[1, 2, 2, 0]` (giá trị `3` bị phá hủy!)
>    - `i = 3`: `a[3] = a[2]` $\to$ `[1, 2, 2, 2]` — giá trị `3` đã mất hoàn toàn.
> 3. **Lần dấu xóa (S20):** Trên `[10, 15, 20, 30]` (`n = 4`):
>    - Xóa phần tử đầu (`pos = 0`): chép `a[1]`, `a[2]`, `a[3]` sang trái $\to$ `[15, 20, 30, 30]`, `--n` cho dãy logic `[15, 20, 30]` (`n = 3`).
>    - Xóa phần tử cuối (`pos = n - 1 = 2`): `i + 1 < n` (`2 + 1 < 3`) là `false` nên không có phép dịch nào chạy; `--n` cho `[15, 20]` (`n = 2`). Ô vật lý `a[2]` vẫn còn giữ số `30`, nhưng nằm ngoài miền logic `[0, n)`.

### 4.3 Loại bỏ giữ thứ tự (nén mảng) chỉ với một lượt quét xuôi

Giả sử ta cần xóa **mọi số 0** khỏi `[0, 5, 0, 7, 7, 0]` (`n = 6`) mà vẫn giữ nguyên thứ tự tương đối của các giá trị khác `0` (S22). Liệu chỉ mục đọc `r` và chỉ mục ghi `w` có thể dùng chung một mảng một cách an toàn không? Có, bằng một lượt duyệt xuôi duy nhất (S22):

```cpp
int w = 0;
for (int r = 0; r < n; ++r) {
    if (a[r] != 0) a[w++] = a[r];
}
n = w;
```

Slide 23 chứng minh vì sao `r` và `w` không bao giờ đụng độ phá hỏng dữ liệu bằng cách giữ một **mảng bóng** $A$ đại diện cho đầu vào ban đầu (S23):

$$
0 \le w \le r \le n
$$

Trước khi đọc `a[r]` ở mỗi lượt (S23):

1. $0 \le w \le r \le n$.
2. Tiền tố đã nén `a[0, w)` bằng $A[0, r)$ sau khi loại bỏ mọi số `0` (S23).
3. Hậu tố chưa đọc `a[r, n)` vẫn bằng đúng $A[r, n)$ ban đầu (S23).
4. Vì mỗi phép ghi chỉ ghi vào vị trí $w \le r$ (rồi sau đó cả $w$ và $r$ cùng tiến lên ở cuối bước), **không có vị trí chưa đọc $\ge r$ nào bị ghi đè**, bảo toàn toàn bộ các lần đọc sau (S23).

> [!example]- Bổ sung — Lần dấu nén mảng và vì sao đảo ngược chiều đọc làm hỏng thuật toán (S22–S23)
> **Lần dấu trên `A = [0, 5, 0, 7, 7, 0]`, `n = 6`:**
>
> | Trước `r` | `a[r]` | Hành động | `w` sau bước | Mảng `a[0..5]` sau bước |
> | --- | --- | --- | --- | --- |
> | `r=0, w=0` | `0` | bỏ qua | `0` | `[0, 5, 0, 7, 7, 0]` |
> | `r=1, w=0` | `5` | `a[0] = 5` | `1` | `[5, 5, 0, 7, 7, 0]` |
> | `r=2, w=1` | `0` | bỏ qua | `1` | `[5, 5, 0, 7, 7, 0]` |
> | `r=3, w=1` | `7` | `a[1] = 7` | `2` | `[5, 7, 0, 7, 7, 0]` |
> | `r=4, w=2` | `7` | `a[2] = 7` | `3` | `[5, 7, 7, 7, 7, 0]` |
> | `r=5, w=3` | `0` | bỏ qua | `3` | `[5, 7, 7, 7, 7, 0]` |
>
> Sau `n = w`, mảng logic `a[0, 3)` là `[5, 7, 7]`.
> **Vì sao đảo ngược chiều đọc làm hỏng phiên bản này (S23):** Nếu `r` quét ngược từ `n - 1` về `0` trong khi `w` bắt đầu tại `0` (hoặc tiến về `0`), thì `w` sẽ nhanh chóng vượt qua `r` và ghi đè lên các phần tử chưa đọc trong `[0, r]`, đồng thời việc ghi các phần tử khác `0` gặp từ phải sang trái còn làm **đảo ngược** thứ tự tương đối của các phần tử giữ lại.

### 4.4 Lab 2: danh sách điểm có thứ tự và kiểm tra biên

Lab 2 kết hợp kỷ luật sức chứa với chèn và xóa (S24):

- Xuất phát với $n$ điểm hợp lệ trong mảng cố định.
- **Core:** chèn một điểm vào vị trí yêu cầu, sau đó xóa một vị trí, và in dãy logic `[0, n)` sau mỗi thao tác (S24).
- **Explore:** chứng minh các tiền điều kiện sức chứa và chỉ mục ($0 \le \text{pos} \le n$ và $n < \text{capacity}$ khi chèn; $0 \le \text{pos} < n$ khi xóa) (S24).

Danh sách kiểm tra biên bắt buộc (S25):

- thử chèn tại `pos = 0` và `pos = n` (kể cả khi `n = 0`);
- thử xóa khỏi mảng chỉ có một phần tử (`n = 1`);
- từ chối chèn vào mảng đã đầy (`n == capacity`);
- từ chối mọi vị trí âm hoặc quá lớn (`pos < 0`, `pos > n` khi chèn, `pos >= n` khi xóa) (S25).

## 5. Bố cục bộ nhớ, quan hệ với con trỏ và tính cục bộ

### 5.1 Lưu trữ liên tiếp và số học con trỏ

Các phần tử của mảng dựng sẵn trong C++ chiếm các **ô nhớ liền kề nhau** trong bộ nhớ (S26):

```cpp
int a[3]{5, 6, 7};
std::cout << &a[0] << " " << &a[1];
```

Tăng một con trỏ `int*` thêm $1$ sẽ trỏ tới phần tử `int` kế tiếp; khoảng cách địa chỉ theo byte phụ thuộc vào `sizeof(int)` (thường là 4 byte trên các nền tảng 32/64-bit hiện đại) (S26). Thay vì đoán địa chỉ hệ thập lục phân cụ thể, hãy phác thảo địa chỉ một cách ký hiệu hóa là $B, B + S, B + 2S$, với $B$ là địa chỉ của `a[0]` và $S = \text{sizeof}(\text{int})$ (S26).

Với một chỉ mục hợp lệ $i$, biểu thức `a[i]` chỉ định `*(a + i)` (S27):

```cpp
int a[3]{5, 6, 7};
std::cout << a[1] << " " << *(a + 1);   // prints: 6 6
```

Đẳng thức này giải thích cách tính độ lệch byte $B + i \cdot S$, nhưng **không biến chỉ mục $i$ sai thành an toàn** — phép cộng con trỏ vượt quá một vị trí sau phần tử cuối (hoặc giải tham chiếu địa chỉ sau cuối `a + n`) vẫn là hành vi không xác định (S27). Hơn nữa, đối tượng mảng và con trỏ là **hai kiểu khác nhau** (S27).

> [!note] Bổ sung — Sơ đồ bộ nhớ 1 chiều dạng ký hiệu (S26–S27)
> Đặt $B = \texttt{\&a[0]}$ và $S = \texttt{sizeof(int)}$ (ví dụ 4 byte):
>
> | Phần tử | Giá trị | Địa chỉ ký hiệu | Biểu thức độ lệch |
> | --- | --- | --- | --- |
> | `a[0]` | `5` | $B$ | `*(a + 0)` |
> | `a[1]` | `6` | $B + S$ | `*(a + 1)` |
> | `a[2]` | `7` | $B + 2S$ | `*(a + 2)` |
>
> Địa chỉ sau cuối một bước `&a[3]` (`a + 3`, tại $B + 3S$) có thể được tạo ra làm mốc ranh giới con trỏ, nhưng **không bao giờ** được giải tham chiếu.

### 5.2 `sizeof` và sự suy biến mảng thành con trỏ

Trong phạm vi nơi `a` được định nghĩa là mảng, `sizeof(a)` tính tổng kích thước byte của **toàn bộ phần tử**, nên `sizeof(a) / sizeof(a[0])` cho đúng số phần tử của mảng (S28):

```cpp
int a[5]{};
std::cout << sizeof(a) / sizeof(a[0]);   // prints: 5
```

Tuy nhiên, khi truyền mảng vào tham số hàm như `void f(int a[])`, tham số mảng **tự điều chỉnh (suy biến) thành con trỏ** `int*` (S28). Bên trong `f`, `sizeof(a)` trở thành `sizeof(int*)` (thường là 8 byte trên hệ 64-bit bất kể độ dài mảng ở hàm gọi), nên `sizeof(a) / sizeof(a[0])` **thất bại** nếu dùng làm cách đo độ dài (S28). Luôn **truyền kích thước một cách tường minh** khi hàm cần biết độ dài (S28).

### 5.3 Mảng hai chiều và các kiểu con trỏ

Mảng 2 chiều dựng sẵn trong C++ là một **mảng của các hàng** (array of rows) (S29):

```cpp
int m[2][3]{{1, 2, 3}, {4, 5, 6}};
std::cout << m[1][2];   // prints: 6
```

Trong lưu trữ liên tiếp theo **thứ tự hàng (row-major)**, **chỉ mục ngoài cùng bên phải biến thiên nhanh nhất**: hàng 0 (`1, 2, 3`) nằm liền kề trước, ngay sau đó là hàng 1 (`4, 5, 6`) (S29). Cả hai chiều đều ảnh hưởng đến kiểu của mảng (và mọi chiều sau chiều đầu tiên đều phải ghi rõ trong kiểu tham số hàm, ví dụ `int m[][3]`) (S29).

Slide 30 làm nổi bật sự khác biệt tinh tế giữa `m` và `&m` (S30):

```cpp
int m[2][3]{};
auto p = m;
auto q = &m;
std::cout << sizeof(*p) / sizeof(int)
          << " " << sizeof(*q) / sizeof(int);
```

- `m` suy biến thành **con trỏ tới một hàng**: `int (*)[3]`, nên `*p` là một hàng gồm `3` số nguyên, và `p + 1` nhảy qua **1 hàng (3 `int`)** (S30).
- `&m` có kiểu **con trỏ tới toàn bộ ma trận $2 \times 3$**: `int (*)[2][3]`, nên `*q` là cả ma trận gồm `6` số nguyên, và `q + 1` nhảy qua **6 `int`** (S30).
- Cả `p` và `q` mang cùng một địa chỉ số học khởi đầu, nhưng khác kiểu và khác bước nhảy khi cộng con trỏ; kết quả in ra là `3 6` (S30).

### 5.4 Thứ tự duyệt, tính cục bộ không gian và đo hiệu năng

Xét hai cách tính tổng một ma trận `n x m` (S31):

```cpp
for (int i = 0; i < rows; ++i)
    for (int j = 0; j < cols; ++j)
        sum += m[i][j];
```

- **Duyệt theo hàng trước (row-first)** (`i` ngoài, `j` trong) truy cập các phần tử tuần tự đúng theo thứ tự trong bộ nhớ: với mảng $2 \times 3$, thứ tự truy cập là `m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2]` (S31).
- **Duyệt theo cột trước (column-first)** (`j` ngoài, `i` trong) truy cập `m[0][0], m[1][0], m[0][1], m[1][1], m[0][2], m[1][2]`, nhảy cóc qua cả một hàng ở mỗi bước (S31).
- Cả hai thực hiện đúng $n \times m$ phép cộng như nhau nhưng cho **hành vi cache CPU** (tính cục bộ không gian — spatial locality) rất khác nhau trên ma trận lớn (S31).

Khi thiết kế một **thí nghiệm đo hiệu năng** so sánh hai thứ tự này (S32):

- chạy trên một ma trận **lớn** (lớn hơn dung lượng cache L1/L2 của CPU);
- biên dịch cả hai phiên bản với **cùng cấu hình trình biên dịch**;
- lặp lại phép đo nhiều lần và giữ kết quả tổng có thể quan sát được (ví dụ in ra hoặc gán vào `volatile`) để trình tối ưu hóa không xóa bỏ vòng lặp (S32).

> [!note] Bổ sung — Vì sao duyệt theo hàng thắng nhờ cache và hai yếu tố gây nhiễu khi đo (S31–S32)
> - **Đường cache (cache lines):** CPU nạp bộ nhớ theo từng khối liên tiếp (thường 64 byte, chứa 16 số `int`). Duyệt theo hàng tận dụng trọn vẹn mọi `int` đã được nạp sẵn vào cache line; duyệt theo cột với `cols` lớn có thể gặp lỗi trượt cache (cache miss) ở hầu hết mọi bước đọc.
> - **Hai yếu tố gây nhiễu thường gặp (S32):** (1) **Loại bỏ mã chết (dead-code elimination)** dưới cờ `-O2` nếu `sum` không bao giờ được dùng/in ra; (2) **Làm nóng cache / khởi động nguội** (lần chạy đầu chịu chi phí nạp trang và cache rỗng) hoặc nhiễu lập lịch tiến trình nền của hệ điều hành.

## 6. Gỡ lỗi, kỷ luật sức chứa và hiện tượng alias

### 6.1 AddressSanitizer và giới hạn mảng trong C++ chuẩn

**AddressSanitizer (ASan)** là công cụ kiểm tra khi chạy giúp phát hiện ngay nhiều lỗi đọc/ghi ngoài biên (S33):

```bash
g++ -std=c++20 -g -O1 \
  -fsanitize=address -fno-omit-frame-pointer \
  main.cpp -o main
```

Tuy nhiên, ASan chỉ kiểm tra các **nhánh thực thi đã chạy** với bộ dữ liệu thử nghiệm cụ thể — nó không thể chứng minh chương trình sạch lỗi trên mọi đầu vào chưa kiểm thử, nên suy luận bất biến và kiểm thử biên vẫn bắt buộc (S33).

Trong **C++ chuẩn**, kích thước mảng dựng sẵn phải là **hằng số tại thời điểm biên dịch** (S34):

```cpp
int a[100]{};
// int b[n]; // not standard C++ if n is runtime
```

Viết `int b[n];` với biến `n` chỉ có giá trị lúc chạy là một phần mở rộng không chuẩn của một số trình biên dịch (mảng độ dài biến — VLA) (S34). Hiện tại hãy cấp phát mảng với cận trên cố định; bộ nhớ cấp phát động theo kích thước lúc chạy sẽ được học ở Chủ đề 6 (S34).

### 6.2 Kích thước logic so với sức chứa và Phiên tòa lỗi (Bug Court)

Luôn tách biệt **sức chứa (`capacity`)** (số ô vật lý được cấp phát) khỏi **kích thước (`size`)** (số phần tử logic đang sử dụng) (S35):

```cpp
int a[100]{};
int size = 0;
constexpr int capacity = 100;
```

Mọi phép chèn phải bảo toàn $0 \le \text{size} \le \text{capacity}$, và phép in chỉ được duyệt miền `[0, size)`, vì in hết toàn bộ 100 ô sẽ trộn lẫn các số `0` giữ chỗ hoặc giá trị rác ở cuối với dữ liệu thật (S35).

**Phiên tòa lỗi: số lượng đầu vào (S36).** Hãy chỉ ra lỗi trong đoạn mã sau:

```cpp
#include <iostream>
int a[100], n;
std::cin >> n;
for (int i = 0; i < n; ++i) std::cin >> a[i];
```

> [!example]- Bổ sung — Phán quyết cho Bug Court (S36)
> Chương trình đọc `n` mà không kiểm tra `0 <= n && n <= 100` (và không kiểm tra `std::cin >> n` có thành công hay không).
> - **Phản ví dụ:** `n = 150` ghi tràn ra ngoài biên mảng vào `a[100] .. a[149]` (tràn bộ đệm / hành vi không xác định). Ngay cả `n = -3` cũng âm thầm bỏ qua vòng lặp thay vì báo đầu vào sai.
> - **Cách sửa:** `if (!(std::cin >> n) || n < 0 || n > 100) { /* reject */ }`.

### 6.3 Hiện tượng alias và vì sao mảng không phải là con trỏ

Hai con trỏ có thể cùng trỏ tới **một phần tử mảng**, tạo ra **alias (bí danh)** (S37):

```cpp
int a[2]{1, 2};
int* p = &a[0];
int* q = p;
*q = 9;
std::cout << a[0];   // prints: 9
```

Thao tác ghi qua `*q` làm đổi đối tượng gốc `a[0]`, nên giá trị đọc qua `a[0]` và `*p` đều thay đổi theo; khi lần dấu mã nguồn có con trỏ, hãy theo dõi tách biệt các đối tượng bộ nhớ và các con trỏ alias tới chúng (S37).

Cuối cùng, ghi nhớ rằng **mảng và con trỏ khác nhau** về bản chất (S38):

- đối tượng mảng có **kích thước cố định là một phần trong kiểu của nó** (`int[3]`) và chiếm một khối nhớ cố định;
- biến con trỏ lưu một địa chỉ và có thể được gán lại để trỏ sang chỗ khác;
- **phép gán trực tiếp cho tên mảng không được phép** (S38):

```cpp
int a[3]{};
int b[3]{};
// a = b; // invalid array assignment
```

Viết `a = b;` là cố gắng gán đè toàn bộ đối tượng mảng `a` (hoặc gán lại tên mảng, vốn không phải biến con trỏ có thể sửa đổi), điều mà C++ cấm; muốn sao chép phần tử phải dùng vòng lặp (hoặc `std::copy` / `std::array`) (S38).

## 7. Kiểm thử, tiểu dự án và ôn tập

### 7.1 Ma trận kiểm thử, bảng điểm thi đấu và đánh giá chéo

Slide 39 tổ chức các ca kiểm thử mảng một cách hệ thống theo ba trục (S39):

- **Độ dài:** `0`, `1`, `capacity`, và vượt quá `capacity` (S39).
- **Vị trí:** đầu (`0`), giữa, cuối (`n - 1` hoặc `n`), và không hợp lệ (`-1`, `n`, `n + 1`) (S39).
- **Giá trị:** trùng lặp, số âm (nếu miền cho phép), và giá trị biên (ví dụ `0` và `100` đối với điểm thi) (S39).

**Tiểu dự án: bảng điểm thi đấu (S40).** Kết hợp toàn bộ kỹ năng Chủ đề 4 trong một chương trình:

- đọc danh sách điểm có giới hạn sức chứa (`0 <= size <= capacity`);
- tìm điểm cao nhất và **mọi vị trí đồng hạng**;
- chèn thêm một điểm nộp muộn tại vị trí chỉ định nếu còn sức chứa;
- hiển thị danh sách logic `[0, size)` và tóm tắt kết quả (S40).

**Quy trình đánh giá chéo (peer review) (S41).** Theo cặp, người đánh giá phát biểu bất biến vòng lặp bằng ngôn ngữ tự nhiên, tác giả nêu các chỉ mục hợp lệ và ràng buộc sức chứa, rồi cả hai cùng xác định một ca kiểm thử biên mà mã nguồn bắt buộc phải vượt qua (S41).

### 7.2 Câu hỏi cuối giờ và chuẩn bị cho Chủ đề 5

Tự kiểm tra mức độ nắm bài qua bốn câu hỏi cuối giờ (exit ticket) (S42):

1. Các chỉ mục hợp lệ cho một mảng kích thước $n$ là gì?
2. Vì sao phép chèn dịch chuyển từ chỉ mục cao xuống chỉ mục thấp?
3. `sizeof(a)` đánh mất thông tin gì khi nằm trong tham số hàm?
4. Đưa ra một ca kiểm thử làm lộ lỗi sức chứa (capacity bug).

> [!example]- Bổ sung — Đáp án mẫu cho câu hỏi cuối giờ (S42)
> 1. Từ `0` đến `n - 1` (khoảng nửa mở `[0, n)`), với giả sử $n > 0$ (khi $n = 0$ không có chỉ mục hợp lệ nào).
> 2. Vì dịch phải từ chỉ mục thấp lên cao sẽ ghi đè lên các phần tử trước khi kịp chép chúng sang vị trí mới; dịch lùi từ `n` xuống `pos + 1` luôn đưa từng phần tử vào ô đã được dời đi trước đó.
> 3. Tham số mảng `int a[]` suy biến thành `int*`, nên `sizeof(a)` chỉ trả về kích thước byte của một con trỏ (`sizeof(int*)`) chứ không phải tổng kích thước của cả mảng (`n * sizeof(int)`).
> 4. Thử chèn thêm một phần tử mới khi `size == capacity` (hoặc nhập `n = capacity + 1` lúc khởi đầu) và kiểm tra xem chương trình có từ chối thao tác thay vì ghi tràn qua `a[capacity - 1]` hay không.

**Chuẩn bị cho Chủ đề 5 (S43).** Chủ đề kế tiếp là **xâu ký tự và hàm** (strings and functions): biến các vòng lặp kiểu mảng thành những hàm tái sử dụng, kiểm thử được và xử lý dòng dữ liệu văn bản chứa khoảng trắng hoặc thiếu trường thông tin (S43).

## 8. Bổ sung — mã C++ và mô phỏng Python đã kiểm chứng

Chương trình C++ dưới đây cài đặt tiểu dự án bảng điểm thi đấu (S40) cùng thao tác tìm mọi vị trí đồng hạng và chèn giữ thứ tự (S19), đã biên dịch và kiểm chứng bằng `g++ -std=c++17`:

```cpp
#include <iostream>

int main() {
    constexpr int capacity = 6;
    int scores[capacity]{82, 95, 76, 95, 88};
    int size = 5;

    int best = scores[0];
    for (int i = 1; i < size; ++i) {
        if (scores[i] > best) best = scores[i];
    }
    std::cout << "highest=" << best << " tied_indices:";
    for (int i = 0; i < size; ++i) {
        if (scores[i] == best) std::cout << " " << i;
    }
    std::cout << "\n";

    int pos = 2, late_score = 95;
    if (size < capacity && pos >= 0 && pos <= size) {
        for (int i = size; i > pos; --i) scores[i] = scores[i - 1];
        scores[pos] = late_score;
        ++size;
    }
    std::cout << "after insert (" << size << " items):";
    for (int i = 0; i < size; ++i) std::cout << " " << scores[i];
    std::cout << "\n";
    return 0;
}
```

Kết quả quan sát khi biên dịch và chạy:

```text
highest=95 tied_indices: 1 3
after insert (6 items): 82 95 95 76 95 88
```

Đoạn mã Python chạy được dưới đây lần dấu **cận dưới** (`lower_bound`, S3–S4) và **cận trên** (`upper_bound`) của tìm kiếm nhị phân khi có phần tử trùng, cùng phép **dịch phải khi chèn** (S19), **dịch trái khi xóa** (S20) và **nén mảng tại chỗ** (S22–S23):

```python
def trace_lower_bound(a, target):
    lo, hi = 0, len(a)
    steps = []
    while lo < hi:
        mid = lo + (hi - lo) // 2
        steps.append((lo, hi, mid, a[mid]))
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo, steps


def trace_upper_bound(a, target):
    lo, hi = 0, len(a)
    steps = []
    while lo < hi:
        mid = lo + (hi - lo) // 2
        steps.append((lo, hi, mid, a[mid]))
        if a[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return lo, steps


def insert_shift(arr, n, cap, pos, val):
    assert 0 <= pos <= n and n < cap
    buf = list(arr)
    for i in range(n, pos, -1):
        buf[i] = buf[i - 1]
    buf[pos] = val
    return buf, n + 1


def erase_shift(arr, n, pos):
    assert 0 <= pos < n
    buf = list(arr)
    for i in range(pos, n - 1):
        buf[i] = buf[i + 1]
    return buf, n - 1


def compact_nonzero(arr, n):
    buf = list(arr)
    w = 0
    for r in range(n):
        if buf[r] != 0:
            buf[w] = buf[r]
            w += 1
    return buf[:w], w


arr = [2, 4, 4, 4, 9]
lb, lb_steps = trace_lower_bound(arr, 4)
ub, ub_steps = trace_upper_bound(arr, 4)
print("lb(4):", lb, "steps:", lb_steps)
print("ub(4):", ub, "steps:", ub_steps, "count(4):", ub - lb)
print("lb(5):", trace_lower_bound(arr, 5)[0], "lb(10):", trace_lower_bound(arr, 10)[0])

buf, n = [10, 20, 30, 0, 0], 3
buf, n = insert_shift(buf, n, 5, 1, 15)
print("insert(1,15):", buf[:n], "n=", n)
buf, n = erase_shift(buf, n, 0)
print("erase(0):", buf[:n], "n=", n)
comp, cn = compact_nonzero([0, 5, 0, 7, 7, 0], 6)
print("compact:", comp, "n=", cn)
# lb(4): 1 steps: [(0, 5, 2, 4), (0, 2, 1, 4), (0, 1, 0, 2)]
# ub(4): 4 steps: [(0, 5, 2, 4), (3, 5, 4, 9), (3, 4, 3, 4)] count(4): 3
# lb(5): 4 lb(10): 5
# insert(1,15): [10, 15, 20, 30] n= 4
# erase(0): [15, 20, 30] n= 3
# compact: [5, 7, 7] n= 3
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"Biên dịch được và in ra đúng kết quả tức là truy cập mảng đã an toàn."** Mảng dựng sẵn C++ không kiểm tra biên; truy cập ngoài biên là hành vi không xác định và có thể âm thầm chạy trót lọt ở một lần chạy nhưng làm hỏng biến khác ở lần chạy khác (S10).
- **"Chỉ mục hợp lệ cuối cùng là `n`."** Mảng kích thước $n$ chỉ có các chỉ mục $0 \dots n - 1$; chỉ mục `n` nằm ngay sau phần tử cuối và không được đọc hay ghi (S8, S11).
- **"Khởi tạo `best = 0` để tìm giá trị lớn nhất."** Nếu mọi phần tử đều âm, `best = 0` trả về một số `0` không có trong mảng; luôn bắt đầu từ `a[0]` khi $n > 0$ (S15).
- **"`sizeof(a) / sizeof(a[0])` luôn cho ra độ dài mảng."** Công thức này chỉ đúng trong phạm vi khai báo mảng; bên trong `f(int a[])`, `a` đã suy biến thành `int*` nên `sizeof(a)` chỉ là kích thước con trỏ (S28).
- **"`int a[n]` với `n` lúc chạy là C++ chuẩn."** Mảng dựng sẵn kích thước xác định lúc chạy (VLA) là phần mở rộng không chuẩn của trình biên dịch; C++ chuẩn đòi hỏi cận của mảng dựng sẵn phải là hằng số lúc biên dịch (S34).
- **"Mảng và con trỏ là một."** Mảng có kích thước cố định gắn vào kiểu và không thể gán bằng `a = b`; con trỏ chỉ lưu địa chỉ và có thể trỏ sang đối tượng khác (S27, S38).
- **"Duyệt theo hàng và theo cột chỉ khác nhau ở cú pháp."** Cả hai đều thực hiện $n \times m$ phép cộng, nhưng duyệt theo hàng bám sát thứ tự lưu trữ row-major liên tiếp và tận dụng tính cục bộ không gian của cache CPU (S29, S31).

## Tóm tắt

- **Tìm kiếm nhị phân cận dưới** duy trì khoảng chưa quyết định nửa mở $[\text{lo}, \text{hi})$ với $a[0 \dots \text{lo}-1] < \text{target}$ và $a[\text{hi} \dots n-1] \ge \text{target}$, hội tụ tại $\text{lo} = \text{hi}$ về chỉ mục đầu tiên $\ge \text{target}$ (S3–S4).
- **Mảng kích thước cố định** lưu các phần tử đồng kiểu liên tiếp, đánh chỉ mục từ $0$ đến $n - 1$, điền `0` cho phần tử thiếu khi khởi tạo ngoặc nhọn, và để biến cục bộ không khởi tạo ở trạng thái nguy hiểm nếu đọc (S6–S10).
- **Kích thước logic `size` và sức chứa vật lý `capacity`** đòi hỏi luôn giữ $0 \le \text{size} \le \text{capacity}$ và kiểm tra số lượng lẫn vị trí đầu vào trước khi truy cập (S11–S13, S35–S36).
- **Bất biến duyệt và biến đổi:** bất biến tổng và tìm kiếm bảo chứng cho phép cộng dồn và lệnh `break` sớm (S14–S18); chèn dịch phải từ `n` xuống `pos + 1`, xóa dịch trái từ `pos` lên `n - 2` (S19–S21); còn nén mảng một lượt giữ `w <= r` để các phần tử chưa đọc không bị ghi đè (S22–S23).
- **Bộ nhớ, con trỏ và tính cục bộ:** `a[i]` chỉ định `*(a + i)` (S27), tham số mảng suy biến thành con trỏ (`sizeof` mất kích thước mảng) (S28), mảng 2D là mảng các hàng lưu theo row-major nơi `m` (`int (*)[C]`) và `&m` (`int (*)[R][C]`) có bước nhảy khác nhau (S29–S30), duyệt theo hàng tối ưu tính cục bộ không gian (S31–S32), và ASan bổ trợ nhưng không thay thế suy luận biên (S33, S39).

## Câu hỏi ôn tập

1. Trong tìm kiếm nhị phân cận dưới (`lo = 0, hi = n`), hai vùng loại bỏ `0..lo-1` và `hi..n-1` đảm bảo điều gì, và vì sao thay `lo = mid + 1` bằng `lo = mid` có thể gây vòng lặp vô hạn?
2. Cho `int a[4]{3, 7}; int b[4]{}; int c[4];` bên trong `main()`, các mảng `a`, `b`, `c` chứa giá trị gì?
3. Vì sao `int best = 0;` bị sai khi tìm điểm cao nhất, và nên xử lý trường hợp $n = 0$ thế nào?
4. Vì sao chèn tại `pos` phải dịch từ `n` xuống `pos + 1`, còn xóa tại `pos` lại dịch từ `pos` lên `n - 2`?
5. Trong vòng lặp nén mảng một lượt (`for (int r = 0; r < n; ++r) if (a[r] != 0) a[w++] = a[r];`), bất biến nào đảm bảo phép ghi vào `a[w]` không bao giờ làm hỏng phần tử chưa đọc?
6. Vì sao `sizeof(a) / sizeof(a[0])` bị sai bên trong `void print(int a[])`?
7. Với `int m[2][3]{}; auto p = m; auto q = &m;`, biểu thức `sizeof(*p) / sizeof(int)` và `sizeof(*q) / sizeof(int)` in ra bao nhiêu, và `p + 1` so với `q + 1` nhảy qua bao nhiêu `int`?
8. Vì sao duyệt theo hàng trước chạy nhanh hơn duyệt theo cột trước trên mảng 2D lớn dù cả hai đều thực hiện $n \times m$ phép cộng?
9. Lỗi nào nằm trong đoạn `int a[100], n; std::cin >> n; for (int i = 0; i < n; ++i) std::cin >> a[i];`, và vì sao `int b[n];` không phải C++ chuẩn?
10. Nếu `int a[2]{1, 2}; int* p = &a[0]; int* q = p; *q = 9;`, thì `a[0]` mang giá trị gì và vì sao `a = b` không hợp lệ cho hai mảng `a` và `b`?

> [!question]- Đáp án ngắn
> 1. Mọi chỉ mục $< \text{lo}$ đều $< \text{target}$ và mọi chỉ mục $\ge \text{hi}$ đều $\ge \text{target}$. Khi `hi == lo + 1`, `mid == lo`, nên `lo = mid` giữ nguyên `[lo, hi)` mãi mãi nếu `a[mid] < target`.
> 2. `a` là `{3, 7, 0, 0}`; `b` là `{0, 0, 0, 0}`; `c` có bốn phần tử chưa khởi tạo (đọc chúng là hành vi không xác định).
> 3. Nếu mọi phần tử đều âm, `0` lớn hơn toàn bộ mảng; cần bắt đầu từ `best = a[0]` với $n > 0$ và xử lý riêng $n = 0$ như trường hợp rỗng.
> 4. Dịch phải từ thấp lên cao sẽ ghi đè phần tử trước khi kịp sao chép; dịch từ cao xuống thấp luôn chép vào ô đã dời trống. Dịch trái từ thấp lên cao đọc `a[i + 1]` trước khi ghi đè lên nó.
> 5. $0 \le w \le r \le n$ và `a[r, n)` vẫn bằng mảng gốc $A[r, n)$; vì chỉ ghi vào $w \le r$ nên mọi chỉ mục chưa đọc $\ge r$ vẫn nguyên vẹn.
> 6. Vì tham số mảng suy biến thành con trỏ (`int*`), khiến `sizeof(a)` trả về kích thước một con trỏ thay vì kích thước toàn mảng.
> 7. In ra `3 6`: `p` trỏ tới một hàng gồm `3` `int` (`p + 1` nhảy 3 `int`), còn `q` trỏ tới cả ma trận `2x3` (`q + 1` nhảy 6 `int`).
> 8. C++ lưu mảng 2D theo thứ tự hàng (row-major), nên duyệt theo hàng truy cập bộ nhớ liên tiếp và tận dụng tốt các cache line của CPU, còn duyệt theo cột nhảy cóc giữa các hàng.
> 9. Thiếu kiểm tra `std::cin >> n` thành công và `0 <= n <= 100` (ví dụ `n = 150` làm tràn mảng `a`). `int b[n]` với `n` lúc chạy là phần mở rộng VLA không chuẩn; mảng dựng sẵn trong C++ chuẩn phải có cận là hằng biên dịch.
> 10. `a[0]` thành `9` vì `p` và `q` cùng alias tới `&a[0]`. `a = b` không hợp lệ vì mảng là đối tượng có kích thước cố định, không phải biến con trỏ có thể gán lại.

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Topic4_Updated.pdf` (slides 1–43, tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS160: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy (riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS — Chương 4, "Compound Types" (mảng và con trỏ; giáo trình nêu trong đề cương §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chương 5, "Arrays" (giáo trình nêu trong đề cương §7).

Bài trước: [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Chủ đề 3]] · Môn học: [[vi/Courses/CS160/index|CS160]]
