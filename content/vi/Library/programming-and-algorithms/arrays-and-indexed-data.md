---
title: Chủ đề 4 — Mảng và Dữ liệu đánh chỉ mục (Arrays and Indexed Data)
note_id: programming-and-algorithms-arrays-and-indexed-data
lang: vi
type: article
order: 104
sources:
  - "Programming: topic 4, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapter 4 (Compound Types); Walter Savitch, Absolute C++, 6th ed., Chapter 5 (Arrays)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 5f14ec486c3c
tags:
  - programming-and-algorithms
  - arrays
  - binary-search
  - memory-layout
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide chủ đề `Programming: topic 4, updated (local source)`. **(S12)** nghĩa là "slide 12". Chủ đề này đi sâu hơn vào [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]]; hãy đọc bài đó trước.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** chứa đáp án cho các câu hỏi trên lớp. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao chủ đề này quan trọng

Mảng là chỗ rất nhiều chương trình bị sai, vì C++ không kiểm tra chỉ số: một chỉ số vượt quá cuối mảng một đơn vị sẽ âm thầm đọc hay ghi vào vùng nhớ của thứ khác. Chủ đề này rèn các thói quen ngăn điều đó: biết chính xác chỉ số nào hợp lệ, tách **kích thước logic** khỏi **sức chứa**, dời phần tử đúng chiều, và phát biểu bất biến cho mỗi vòng lặp. Chủ đề kết thúc bằng cách mảng nằm trong bộ nhớ.

Mục tiêu học tập (S2): khai báo và khởi tạo mảng kích thước cố định; lần vết việc đọc và ghi ở các chỉ số hợp lệ; viết các vòng lặp duyệt, tìm kiếm và dời phần tử; giải thích biên, bố cục bộ nhớ và kiểm thử. Core: xử lý một tập dữ liệu cho đúng; Explore: chứng minh biên và tìm hiểu tính cục bộ (S1).

Chủ đề đi theo chương trình (S5):

1. mảng và chỉ số (S6–S11);
2. duyệt mảng và bài thực hành đầu tiên (S12–S15);
3. tìm kiếm, dời phần tử và bài thực hành thứ hai (S16–S25, S3–S4);
4. bộ nhớ, tính cục bộ và gỡ lỗi (S26–S38);
5. ôn tập (S39–S43).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]] (mảng) và [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants|Chủ đề 3]] (bất biến vòng lặp).

## 1. Mảng và chỉ số

### 1.1 Khai báo và khởi tạo

Mảng gom các giá trị **cùng một kiểu** dưới một tên; kích thước của mảng cố định được chọn **lúc biên dịch** (S6). Kích thước là **một phần của kiểu mảng** (S7). Khởi tạo bằng ngoặc nhọn đặt các phần tử bị bỏ trống thành **0**; một mảng cục bộ không có giá trị khởi tạo chứa rác và **không được đọc** (S7):

```cpp
int a[4]{3, 7};    // 3, 7, 0, 0
int b[4]{};        // four zeros
int c[4];          // elements uninitialized
```

### 1.2 Chỉ số bắt đầu từ 0

Một mảng kích thước n có chỉ số hợp lệ **từ 0 tới n − 1**; chỉ số cuối **không phải n** (S8). Chỉ số là một **vị trí**, không phải một sự bảo đảm an toàn (S8).

```cpp
int a[4]{10,20,30,40};
std::cout << a[0] << " " << a[3];   // 10 40
```

Một lần ghi chỉ thay đổi **một** phần tử; hãy lần vết cả mảng sau mỗi câu lệnh (S9):

```cpp
int a[3]{2,4,6};
a[1] = a[0] + a[2];
a[0] = a[1] - 1;
```

> [!question]- Tự kiểm tra (S7, S9)
> - `a` chứa 3, 7, 0, 0 và `b` chứa 0, 0, 0, 0. **Mọi** lần đọc `c` trước khi ghi đều không an toàn.
> - Lần vết: `{2, 4, 6}` → `a[1] = 2 + 6` → `{2, 8, 6}` → `a[0] = 8 − 1` → `{7, 8, 6}`.

### 1.3 Truy cập ngoài phạm vi và biên vòng lặp

Mảng dựng sẵn **không kiểm tra chỉ số**. Một lần đọc hay ghi không hợp lệ (với `int a[3]` là `a[3]` hay `a[-1]`) là **hành vi không xác định**, và một lần chạy thành công **không chứng minh được gì** (S10): việc truy cập đó có thể âm thầm làm đổi một biến khác tình cờ nằm cạnh mảng.

Với n phần tử đang dùng, hãy duyệt các chỉ số **[0, n)**: viết `i < n`, và kiểm tra n không vượt quá sức chứa (S11):

```cpp
for (int i=0; i<n; ++i)
  std::cout << a[i] << " ";
```

Với n = 0 thân không chạy lần nào; với n = 1 nó chạy một lần cho chỉ số 0; khi đầy sức chứa, chỉ số cuối được duyệt là sức chứa − 1 (S11).

## 2. Duyệt mảng và bài thực hành đầu tiên

### 2.1 Bài thực hành 1: thống kê điểm

Đọc n trong [0, 100], rồi n điểm vào một mảng. Core: in tổng và trung bình khi n > 0. Explore: từ chối điểm ngoài [0, 100] và chặn tràn cho tổng. **Nói rõ chuyện gì xảy ra khi n = 0** (S12). Kế hoạch kiểm thử (S13): n = 0 không được chia cho 0; n = 1 cho trung bình hiển nhiên; n = 100 dùng tới chỉ số hợp lệ cuối cùng; **n = 101 phải bị từ chối trước khi lưu bất cứ thứ gì**.

### 2.2 Tổng và giá trị lớn nhất

**Bất biến của tổng** (S14): trước lần lặp i, `sum` bằng `a[0] + … + a[i−1]`; nó bắt đầu là tổng rỗng 0; khi i == n, `sum` là tổng của cả n phần tử.

```cpp
int sum=0;
for (int i=0; i<n; ++i) sum+=a[i];
```

**Giá trị lớn nhất** (S15): **đừng** bắt đầu từ 0 khi mọi điểm đều có thể âm; với n > 0, bắt đầu từ `a[0]` và duyệt phần còn lại; quyết định riêng xem n = 0 nghĩa là gì.

```cpp
int best=a[0];
for (int i=1; i<n; ++i)
  if (a[i]>best) best=a[i];
```

> [!question]- Tự kiểm tra (S15)
> Phản ví dụ cho `best = 0`: các giá trị −5, −2, −9. Giá trị lớn nhất thật là −2, nhưng `best` vẫn là 0, một giá trị thậm chí không có trong mảng.

## 3. Tìm kiếm, dời phần tử và bài thực hành thứ hai

### 3.1 Tìm kiếm tuyến tính

Xét từng phần tử cho tới khi khớp; trả về chỉ số khớp **đầu tiên**, hoặc −1 (S16):

```cpp
int pos=-1;
for (int i=0; i<n; ++i)
  if (a[i]==target) { pos=i; break; }
```

**Bất biến** (S17): trước lần lặp i, không phần tử nào trong `a[0..i−1]` bằng target. Vì vậy một lần khớp tại i là lần khớp **đầu tiên**, điều này biện minh cho `break`; nếu vòng lặp đi tới n thì không có phần tử nào khớp.

Khi có **phần tử trùng**, "tìm một phần tử" có thể nghĩa là tìm cái đầu, cái cuối, tất cả, hay đếm số lượng; hãy thống nhất kết quả **trước khi** quyết định dùng `break` (S18). Để **đếm** số lần xuất hiện, bỏ `break` và tăng một biến đếm.

### 3.2 Tìm kiếm nhị phân cho lần xuất hiện đầu tiên (Explore)

Với một mảng **đã sắp xếp** có phần tử trùng, như `[2,4,4,4,9]` với target 4, một phép tìm dừng ngay khi bằng nhau có thể trả về **bất kỳ** số 4 nào (S3). Phiên bản này tìm chỉ số **đầu tiên** có giá trị không nhỏ hơn target (gọi là "cận dưới", lower bound):

```cpp
int lo=0, hi=n;
while (lo<hi) {
  int mid=lo+(hi-lo)/2;
  if (a[mid]<target) lo=mid+1;
  else hi=mid;
}
```

**Bất biến** (S4): `0 ≤ lo ≤ hi ≤ n`; mọi chỉ số **dưới lo** chứa giá trị **< target**; mọi chỉ số **từ hi trở lên** chứa giá trị **≥ target**; chỉ còn `[lo, hi)` là chưa quyết định. Khi `lo == hi`, vị trí đó là đáp án.

> [!question]- Tự kiểm tra (S3–S4)
> **Lần vết** với `[2,4,4,4,9]`, target 4: (lo, hi, mid) = (0, 5, 2): a[2] = 4 không < 4 → hi = 2; (0, 2, 1): a[1] = 4 → hi = 1; (0, 1, 0): a[0] = 2 < 4 → lo = 1. Dừng tại lo = hi = **1**, số 4 đầu tiên.
>
> **Vì sao `hi = mid` giữ được phần tử khớp**: a[mid] ≥ target, nên chính mid có thể là đáp án; `hi = mid` giữ nó ở trong vùng "≥ target" thay vì bỏ đi.
>
> **Nếu thay `lo = mid + 1` bằng `lo = mid`**: khi còn hai phần tử chưa quyết định, mid = lo, và khi a[mid] < target thì không có gì thay đổi, nên vòng lặp **không bao giờ kết thúc**. Dùng `mid = lo + (hi − lo) / 2` thay cho `(lo + hi) / 2` vì tổng có thể tràn với chỉ số rất lớn.

### 3.3 Chèn và xóa bằng cách dời phần tử

**Chèn** tại chỉ số `pos` (cần `0 ≤ pos ≤ n` và `n < capacity`): dời sang phải, **từ cuối về phía pos**, để không giá trị nào bị ghi đè trước khi được chép (S19):

```cpp
for (int i=n; i>pos; --i)
  a[i]=a[i-1];
a[pos]=value; ++n;
```

**Xóa** tại chỉ số `pos` (cần `0 ≤ pos < n`): chép các giá trị phía sau lùi **sang trái** một ô, rồi giảm kích thước logic (S20):

```cpp
for (int i=pos; i+1<n; ++i)
  a[i]=a[i+1];
--n;
```

**Chiều dời là quan trọng** (S21): dời sang phải mà đi **lên** (từ thấp tới cao) sẽ ghi đè dữ liệu trước khi chép nó; dời sang trái mà đi lên thì an toàn.

> [!question]- Tự kiểm tra (S19–S21)
> - **Chèn 15 tại pos 1 vào `[10,20,30]`**: i = 3: a[3] = 30; i = 2: a[2] = 20; rồi a[1] = 15 → `[10,15,20,30]`, n = 4.
> - **Xóa phần tử đầu của `[10,15,20,30]`**: `[15,20,30]`, n = 3. **Xóa phần tử cuối**: vòng lặp không làm gì; n thành 3 và giá trị cuối cũ đơn giản là bị bỏ qua.
> - **Dời phải đi lên thì hỏng**: với `{1,2,3,0}`, tạo chỗ ở chỉ số 1 bằng `for (i = 1; i < 3; ++i) a[i+1] = a[i];` sẽ chép 2 vào a[2], rồi chép tiếp số 2 đó vào a[3]: `{1,2,2,2}`. Số 3 bị mất.

### 3.4 Xóa các giá trị trong một lần duyệt (Explore)

Xóa mọi số 0 mà vẫn giữ thứ tự các số còn lại (S22):

```cpp
int w=0;
for (int r=0; r<n; ++r) {
  if (a[r]!=0) a[w++]=a[r];
}
n=w;
```

`r` để **đọc**, `w` để **ghi** giá trị giữ lại tiếp theo. **Bất biến** (S23): `0 ≤ w ≤ r ≤ n`; `a[0, w)` là `A[0, r)` ban đầu sau khi bỏ mọi số 0; phần chưa đọc `a[r, n)` vẫn chưa bị đổi. Mỗi lần ghi đều vào vị trí w ≤ r, nên không bao giờ phá hủy một giá trị còn cần đọc.

> [!question]- Tự kiểm tra (S22–S23)
> Với `[0,5,0,7,7,0]`: mảng thành `[5,7,7,7,7,0]` và n = 3, nên danh sách logic là `5 7 7`. **Đọc ngược** sẽ làm hỏng nó: khi đó các lần ghi ở phía đầu có thể ghi đè lên những giá trị chưa đọc.

### 3.5 Bài thực hành 2: danh sách điểm có thứ tự

Chèn một điểm vào vị trí được yêu cầu, rồi xóa một vị trí; in mảng logic sau mỗi thao tác; chứng minh các điều kiện tiên quyết về sức chứa và chỉ số (S24). Các trường hợp rà soát (S25): chèn ở vị trí 0 và ở vị trí n; xóa khỏi một mảng có một phần tử; **từ chối** chèn vào mảng đã đầy; **từ chối** vị trí âm hay quá lớn.

## 4. Bộ nhớ, tính cục bộ và gỡ lỗi

### 4.1 Lưu trữ liền kề và số học con trỏ

Các phần tử mảng nằm **liền kề** trong bộ nhớ; tăng một `int*` thêm một sẽ tới `int` kế tiếp, cách `sizeof(int)` byte (S26). Với một i hợp lệ, `a[i]` nghĩa là `*(a + i)`; điều đó giải thích độ dời nhưng **không làm một i không hợp lệ trở nên an toàn** (S27). Mảng và con trỏ là **hai kiểu khác nhau** (S27, S38): mảng có kích thước cố định nằm trong kiểu của nó; con trỏ lưu một địa chỉ và về sau có thể trỏ chỗ khác; **không được gán vào tên mảng** (`a = b;` sẽ cố làm cho mảng nằm ở chỗ khác).

### 4.2 `sizeof` và việc mảng phân rã

Trong phạm vi nơi nó được định nghĩa, `sizeof a` tính **mọi phần tử**, nên `sizeof(a)/sizeof(a[0])` cho ra độ dài (5 với `int a[5]`). Nhưng một **tham số** mảng bị chuyển thành **con trỏ**, nên bên trong `f(int a[])` cùng biểu thức đó tính `sizeof(int*) / sizeof(int)` (bằng 2 trên máy 64 bit), không phải độ dài. **Hãy truyền kích thước một cách tường minh** (S28).

### 4.3 Mảng hai chiều

Mảng 2 chiều là **mảng các hàng**; **chỉ số bên phải thay đổi nhanh nhất** trong bộ nhớ (S29):

```cpp
int m[2][3]{{1,2,3},{4,5,6}};
std::cout << m[1][2];   // 6
```

Thứ tự trong bộ nhớ: m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2]. **Explore** (S30): `m` được chuyển thành con trỏ tới **một hàng** (3 số int), còn `&m` trỏ tới **cả ma trận** (6 số int); vì vậy `p + 1` nhảy qua một hàng còn `q + 1` nhảy qua cả ma trận.

### 4.4 Tính cục bộ và hiệu năng

Duyệt **theo hàng trước** đi theo bộ nhớ liền kề; duyệt **theo cột trước** nhảy giữa các hàng. Cả hai đều làm n × m phép cộng, nhưng duyệt theo hàng thường nhanh hơn vì tận dụng tốt bộ nhớ đệm (cache) của CPU (S31). Một thí nghiệm công bằng so sánh cả hai với cùng thiết lập trình biên dịch, đo lặp lại nhiều lần và có dùng tới kết quả, để trình biên dịch không lược bỏ phần việc (S32).

### 4.5 Công cụ và giới hạn

- **AddressSanitizer** (`-fsanitize=address`) bắt được nhiều lần truy cập ngoài phạm vi, nhưng chỉ trên những đường đi thực sự được chạy; lập luận và kiểm thử biên vẫn cần thiết (S33).
- `int a[n]` với n biết **lúc chạy** không phải C++ chuẩn (một số trình biên dịch chấp nhận như một phần mở rộng); tạm thời hãy dùng mảng có cận trên, còn bộ nhớ động sẽ học ở Chủ đề 6 (S34).
- **Kích thước logic và sức chứa** (S35): sức chứa là số ô; kích thước là số ô đang dùng; mọi thao tác phải giữ `0 ≤ size ≤ capacity`. In cả 100 ô sẽ hiện ra những giá trị không thuộc danh sách.

> [!question]- Tự kiểm tra (S36–S37)
> **Tòa án lỗi** (S36):
> ```cpp
> int a[100], n;
> std::cin >> n;
> for (int i=0; i<n; ++i) std::cin >> a[i];
> ```
> Phép kiểm tra bị thiếu là `0 ≤ n ≤ 100` (và việc đọc có thành công không). Phản ví dụ: **n = 101** ghi vào `a[100]`, nằm ngoài mảng.
>
> **Bí danh (aliasing)** (S37): sau `int* p=&a[0]; int* q=p; *q=9;`, `a[0]` bằng **9**: cả hai con trỏ cùng chỉ một phần tử.

## 5. Ôn tập

Bảng kiểm thử cho code mảng (S39): **độ dài** 0, 1, đầy sức chứa và vượt quá; **vị trí** đầu, giữa, cuối và không hợp lệ; **giá trị** trùng, âm nếu được phép, và giá trị biên. Dự án nhỏ (S40), một bảng điểm cuộc thi, kết hợp tất cả: đọc một danh sách có giới hạn, tìm điểm cao nhất và mọi vị trí đồng hạng, chèn một điểm nộp muộn nếu còn chỗ, và hiển thị danh sách logic.

> [!question]- Phiếu kết thúc buổi học (S42)
> 1. **Chỉ số hợp lệ** với kích thước n: 0 tới n − 1.
> 2. **Vì sao chèn phải dời từ cao xuống thấp**: để mỗi giá trị được chép trước khi ô của nó bị ghi đè.
> 3. **`sizeof(a)` mất gì trong một tham số**: độ dài; nó đo một con trỏ.
> 4. **Một trường hợp kiểm thử làm lộ lỗi sức chứa**: chèn vào mảng đã đầy, hoặc số lượng 101 với sức chứa 100.

Tiếp theo: chuỗi và hàm (S43).

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Kết quả khởi tạo** (`{3, 7}`, `{}`, chưa khởi tạo) và **chỉ số hợp lệ** (S7–S8).
> - **Lần vết các lần ghi** vào mảng theo từng câu lệnh (S9).
> - **Chèn / xóa bằng cách dời phần tử**: chiều vòng lặp, điều kiện tiên quyết, và lần vết (S19–S21).
> - **Tìm kiếm tuyến tính** trả về chỉ số đầu tiên hoặc −1, và bất biến của nó (S16–S17).
> - **Tìm kiếm nhị phân (cận dưới)**: lần vết lo, hi, mid; vì sao `hi = mid` và `lo = mid + 1` (S3–S4).
> - **Nén mảng (compaction)** với chỉ số đọc/ghi (S22).
> - **`sizeof` trong phạm vi định nghĩa và trong tham số** (S28); **thứ tự theo hàng** của mảng 2 chiều (S29).
> - **Kích thước và sức chứa**, và phép kiểm tra bị thiếu trong đoạn code ở "tòa án lỗi" (S35–S36).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Chỉ số cuối là n."** Nó là n − 1 (S8).
- **"Chương trình chạy được nên chỉ số ổn."** Truy cập ngoài phạm vi là không xác định; một lần chạy không chứng minh gì (S10).
- **"Khởi đầu giá trị lớn nhất bằng 0."** Sai khi mọi giá trị đều âm (S15).
- **"Dời phải từ thấp lên cao."** Làm vậy sẽ ghi đè giá trị; hãy đi từ cao xuống thấp (S19, S21).
- **"`sizeof(a)/sizeof(a[0])` dùng được ở mọi nơi."** Không với tham số mảng (S28).
- **"Mảng là con trỏ."** Chúng là hai kiểu khác nhau; không gán được vào mảng (S27, S38).

## Tóm tắt

| Ý chính | Code hoặc quy tắc | Slide |
| --- | --- | --- |
| Khai báo | `int a[4]{3, 7};` → 3 7 0 0; cục bộ chưa khởi tạo = rác | S6–S7 |
| Chỉ số | 0 … n − 1; ngoài phạm vi = hành vi không xác định | S8, S10 |
| Biên vòng lặp | `for (i = 0; i < n; ++i)`, n ≤ sức chứa | S11 |
| Tổng / max | các bất biến; max bắt đầu từ `a[0]` | S14–S15 |
| Tìm tuyến tính | chỉ số đầu tiên hoặc −1; `break` ở lần khớp đầu | S16–S18 |
| Cận dưới | `lo < hi`; `lo = mid + 1` / `hi = mid` | S3–S4 |
| Chèn / xóa | dời phải từ cuối / dời trái từ pos | S19–S21 |
| Nén mảng | chỉ số đọc r, chỉ số ghi w ≤ r | S22–S23 |
| Bộ nhớ | liền kề; `a[i]` = `*(a + i)`; các hàng nối tiếp nhau | S26–S31 |
| `sizeof` | cả mảng trong phạm vi của nó; một con trỏ trong tham số | S28 |
| Kích thước và sức chứa | giữ 0 ≤ size ≤ capacity | S35 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **capacity** (sức chứa) | mảng có bao nhiêu ô |
| **logical size** (kích thước logic) | bao nhiêu ô đang thật sự được dùng |
| **lower bound** (cận dưới) | vị trí đầu tiên có giá trị không nhỏ hơn giá trị cần tìm |
| **shift** (dời) | chuyển các phần tử sang trái hay phải một ô để xóa hay tạo chỗ |
| **compaction** (nén) | xóa các phần tử không cần mà vẫn giữ thứ tự các phần tử còn lại |
| **contiguous** (liền kề) | nằm sát cạnh nhau trong bộ nhớ |
| **array decay** (mảng phân rã) | mảng được truyền vào hàm trở thành con trỏ tới phần tử đầu |
| **row-major order** (thứ tự theo hàng) | các phần tử 2 chiều được lưu hết hàng này tới hàng khác |
| **locality** (tính cục bộ) | truy cập các địa chỉ bộ nhớ gần nhau, nhờ vậy nhanh hơn |
| **alias** (bí danh) | hai tên (ví dụ hai con trỏ) cho cùng một đối tượng |

## Câu hỏi ôn tập

1. `int a[4]{3, 7};` chứa gì? Còn `int c[4];` thì sao?
2. Lần vết `int a[3]{2,4,6}; a[1] = a[0] + a[2]; a[0] = a[1] - 1;`.
3. Vì sao giá trị lớn nhất nên bắt đầu từ `a[0]`, không phải từ 0?
4. Viết vòng lặp chèn và nêu hai điều kiện tiên quyết của nó.
5. Vì sao dời sang phải phải đi từ cao xuống thấp?
6. Lần vết tìm kiếm nhị phân cận dưới với target 4 trong `[2,4,4,4,9]`.
7. `sizeof(a)/sizeof(a[0])` cho ra gì bên trong `void f(int a[])`, và vì sao?
8. Các phần tử của `int m[2][3]` được lưu theo thứ tự nào?

> [!question]- Đáp án ngắn
> 1. 3, 7, 0, 0; rác, không được đọc (S7).
> 2. `{2,8,6}` rồi `{7,8,6}` (S9).
> 3. Nếu mọi giá trị đều âm, 0 sẽ bị báo sai là lớn nhất (S15).
> 4. `for (i = n; i > pos; --i) a[i] = a[i-1]; a[pos] = value; ++n;` với `0 ≤ pos ≤ n` và `n < capacity` (S19).
> 5. Đi lên sẽ ghi đè một giá trị trước khi nó được chép (S21).
> 6. (0,5,2) → hi 2; (0,2,1) → hi 1; (0,1,0) → lo 1; đáp án 1 (S3).
> 7. Kích thước một con trỏ chia cho kích thước một int (bằng 2 trên máy 64 bit), không phải độ dài: tham số là một con trỏ (S28).
> 8. Hàng 0 rồi hàng 1: m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2] (S29).

## Tài liệu tham khảo

- Slide chủ đề: `Programming: topic 4, updated (local source)` (*Topic 4 · Fixed arrays, safe indexing, traversal, and memory*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*, chương 4.
- Walter Savitch, *Absolute C++*, 6th ed., chương 5.

Bài trước: [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]] · Bài sau: [[vi/Library/programming-and-algorithms/strings-functions-and-contracts|Chủ đề 5]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
