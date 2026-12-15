---
title: "Bài 10 — Sắp xếp chia để trị: Mergesort và Quicksort"
note_id: data-structures-and-algorithms-mergesort-and-quicksort
lang: vi
type: article
description: "Vì sao Mergesort và Quicksort phá vỡ ngưỡng so sánh bậc hai, và khi nào mỗi thuật toán chiếm ưu thế?"
subject: data-structures-and-algorithms
order: 10
tags: ["data-structures", "algorithms", "sorting", "mergesort", "quicksort", "divide-and-conquer"]
sources:
  - "dbtien — Data Structures: Divide-and-Conquer Sorting — Mergesort & Quicksort (local lecture, slides 1–32)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "0268c49990c5"
---

> [!info] Cách đọc ghi chú này
> **Nguồn và phạm vi** — Dựa trên bài giảng *dbtien — Data Structures: Divide-and-Conquer Sorting — Mergesort & Quicksort* (slide 1–32, ký hiệu **S1**–**S32**). Các mục *Supplementary* làm rõ thêm những điểm tế nhị như số phép so sánh trung bình so với trường hợp xấu nhất khi trộn, công thức tính `mid` tránh tràn số nguyên, và hành vi tự hoán đổi khi chạy Quicksort chọn phần tử đầu trên mảng giảm dần. Tình trạng rà soát nội dung và bản quyền đang chờ tác giả xác nhận.
> **Thứ tự đọc** — Đây là Bài 10 trong [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]], ngay sau [[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|Sắp xếp lặp và Radix Sort]]. Bài học vận dụng kỹ thuật phân rã đệ quy từ [[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|Đệ quy và danh sách liên kết đệ quy]] cho cả mảng và danh sách liên kết đơn.

## Vì sao bài này quan trọng

Insertion Sort, Selection Sort và Bubble Sort đều vấp phải bức tường $O(N^2)$ phép so sánh trên dữ liệu tổng quát hoặc sắp xếp ngược. Với danh sách kích thước lớn, tốc độ tăng bậc hai biến tác vụ đáng lẽ chỉ mất vài giây thành hàng chục phút chạy CPU (**S9**). Liệu việc chia đôi danh sách có thể phá vỡ rào cản bậc hai đó xuống còn $O(N \log_2 N)$ hay không?

Cả **Mergesort** lẫn **Quicksort** đều làm được điều này nhờ chiến lược **chia để trị** (*divide and conquer*), nhưng cách chúng sử dụng bộ nhớ và phản ứng với dữ liệu đầu vào lại rất khác nhau:

- **Mergesort** đảm bảo độ phức tạp $\Theta(N \log_2 N)$ bất kể thứ tự dữ liệu ban đầu, hoạt động tự nhiên trên danh sách liên kết và tệp ngoài, đồng thời giữ nguyên thứ tự tương đối của các khóa bằng nhau (*stable*)—đổi lại cần thêm một mảng tạm $O(N)$ khi sắp xếp mảng liên tiếp.
- **Quicksort** sắp xếp mảng **tại chỗ** (*in-place*) không cần mảng phụ $O(N)$ và thường chạy nhanh hơn trong thực tế nhờ tận dụng bộ nhớ đệm (*cache locality*) và hằng số ẩn nhỏ—nhưng chọn `pivot` kém trên dữ liệu đã có thứ tự có thể khiến thuật toán sụp đổ trở lại $O(N^2)$.

**Lộ trình**

1. Vì sao chia để trị vượt qua ngưỡng $O(N^2)$ và sự đối xứng nơi đặt khối lượng công việc giữa Mergesort và Quicksort (**S1–4, S21**).
2. Mergesort: tách đệ quy, theo dõi từng bước mảng `[38, 16, 27, 39, 12, 27]`, suy dẫn chính xác công thức $3m - 1$ phép toán và so sánh mảng với danh sách liên kết (**S3–15**).
3. Quicksort: chọn `pivot`, bất biến của vòng lặp `partition`, theo dõi từng bước mảng `[29, 10, 14, 37, 13, 12, 30, 20]`, và vì sao `median-of-three` hay chọn ngẫu nhiên ngăn chặn suy biến $O(N^2)$ (**S16–32**).
4. Bảng đối chiếu trực diện các thuật toán sắp xếp theo thời gian, bộ nhớ phụ, tính ổn định, tính chất cache/tại chỗ và mức độ thân thiện với danh sách liên kết (**S8–9, S25–26, S32**).
5. Thực hành: cài đặt C++17 hoàn chỉnh cho Mergesort trên mảng, Mergesort trên danh sách liên kết và Quicksort (chọn phần tử đầu so với `median-of-three`), biên dịch và chạy kiểm chứng với AddressSanitizer và UndefinedBehaviorSanitizer.

**Trước khi bắt đầu** — [[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|Đệ quy và danh sách liên kết đệ quy]] (khung ngăn xếp lời gọi, điều kiện dừng và nối lại con trỏ trong danh sách liên kết đơn) · [[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|Sắp xếp lặp và Radix Sort]] (đếm phép so sánh so với dịch chuyển dữ liệu, tính ổn định và các thuật toán nền $O(N^2)$) · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]].

---

## 1. Phá vỡ ngưỡng bậc hai bằng chiến lược chia để trị

*Lý thuyết — S1–4, S21*

### 1.1 Vì sao chia đôi đánh bại cách sắp xếp từng phần tử một

Các thuật toán sắp xếp lặp bậc hai chỉ thu hẹp phần chưa sắp xếp thêm **một phần tử** sau mỗi lượt: Insertion Sort dịch phần tử sang trái qua tiền tố đã sắp xếp, còn Selection Sort quét toàn bộ phần đuôi để tìm một giá trị nhỏ nhất. Cộng dồn $1 + 2 + \dots + (N - 1)$ cho ra $N(N - 1)/2 = \Theta(N^2)$ phép so sánh.

Một thuật toán sắp xếp **chia để trị** tách mảng hoặc danh sách kích thước $N$ thành hai bài toán con nhỏ hơn, gọi đệ quy sắp xếp từng nửa cho đến khi gặp bài toán cơ sở có kích thước $0$ hoặc $1$ (`first >= last`), rồi đảm bảo hai phần ghép lại thành dãy có thứ tự toàn cục (**S3–5, S16–17**). Vì việc chia đôi liên tiếp đưa $N$ về $1$ chỉ trong xấp xỉ $\log_2 N$ tầng thay vì $N$ lượt, nếu giữ chi phí mỗi tầng ở mức $O(N)$ thì tổng khối lượng công việc giảm từ $O(N^2)$ xuống $O(N \log_2 N)$.

### 1.2 Công việc nặng nằm ở đâu: sau đệ quy hay trước đệ quy

Dù cùng đệ quy chia đôi bài toán sắp xếp, **Mergesort** và **Quicksort** nằm ở hai thái cực đối xứng nhau về cấu trúc (**S21**):

| Tiêu chí | Mergesort | Quicksort |
| --- | --- | --- |
| Bước chia (trước đệ quy) | Tầm thường: tính `mid = (first + last) / 2` | Nặng: `partition` dịch chuyển phần tử quanh `pivot` |
| Thời điểm làm việc chính | **Sau** các lời gọi đệ quy (`merge`) | **Trước** các lời gọi đệ quy (`partition`) |
| Bước ghép (sau đệ quy) | Nặng: trộn hai nửa đã sắp qua mảng phụ $O(N)$ (hoặc nối lại con trỏ) | Tầm thường: `S1`, `pivot` và `S2` đã đúng thứ tự tương đối |
| Phụ thuộc dữ liệu khi chia | Chỉ phụ thuộc chỉ số, không phụ thuộc giá trị | Phụ thuộc trực tiếp vào giá trị phần tử và `pivot` |

> [!question]- Tự kiểm tra — vì sao Quicksort không cần bước ghép sau khi hai lời gọi đệ quy kết thúc?
> Vì `partition` đảm bảo mọi phần tử trong nửa trái `S1` đều nhỏ hơn hẳn `pivot`, bản thân `pivot` đã đứng đúng vị trí cuối cùng sau khi sắp xếp, và mọi phần tử trong `S2` đều lớn hơn hoặc bằng `pivot`. Khi `S1` và `S2` tự sắp xếp xong bên trong khoảng chỉ số riêng của chúng, toàn bộ đoạn mảng đã tự động có thứ tự mà không cần đụng tới phần tử qua lại giữa hai bên.

---

## 2. Mergesort: đảm bảo $O(N \log_2 N)$ trên mọi thứ tự đầu vào

*Lý thuyết — S3–15*

### 2.1 Cấu trúc thuật toán và bất biến bước trộn

Thoạt nhìn, Mergesort gần như không giống một thuật toán sắp xếp vì không hề có phép so sánh phần tử nào trong quá trình chia từ trên xuống (**S3–5**). Với hai cận chỉ số `first` và `last`:

```text
Mergesort(list, first, last):
    if first < last:
        mid = (first + last) / 2
        Mergesort(list, first, mid)
        Mergesort(list, mid + 1, last)
        Merge(list, first, mid, last)
```

- **Trường hợp cơ sở (`first >= last`):** Đoạn có $0$ hoặc $1$ phần tử mặc nhiên đã được sắp xếp nên đệ quy dừng ngay.
- **Lời gọi đệ quy:** Sắp xếp nửa trái `list[first..mid]` và nửa phải `list[mid+1..last]`.
- **Bất biến khi trộn (`Merge`):** Khi `Merge` bắt đầu, hai nửa đều đã có thứ tự tăng dần. Ta giữ hai con trỏ đọc `i` (từ `first`) và `j` (từ `mid + 1`), cùng một con trỏ ghi `k` vào mảng tạm `temp`. Ở mỗi phép so sánh, chọn phần tử nhỏ hơn giữa `list[i]` và `list[j]` chép sang `temp[k]` rồi tăng con trỏ tương ứng (**S4**). Khi một nửa đã hết, chép thẳng phần còn lại của nửa kia vào `temp`, sau đó chép toàn bộ `temp[first..last]` ngược lại vào `list[first..last]`.

Dùng điều kiện `list[i] <= list[j]` (ưu tiên lấy từ nửa trái khi bằng nhau) giúp giữ nguyên thứ tự trước-sau ban đầu của các khóa bằng nhau, làm cho Mergesort có tính **ổn định** (*stable*).

> [!note] Supplementary — công thức tính `mid` tránh tràn số nguyên
> Mã giả bài giảng (**S5**) viết `mid = (first + last) / 2`, hoàn toàn chính xác với chỉ số nhỏ. Trong mã C++ thực tế, nên viết `int mid = first + (last - first) / 2;` để tránh tràn kiểu `int` có dấu khi `first + last` vượt quá `INT_MAX`.

### 2.2 Theo dõi từng bước mảng `[38, 16, 27, 39, 12, 27]`

Ta mô phỏng chính xác mảng từ **S6**: `[38, 16, 27, 39, 12, 27]` ($N = 6$, chỉ số `0..5`). Lưu ý có hai số `27`: số thứ nhất ở chỉ số `2` (ký hiệu $27_a$) và số thứ hai ở chỉ số `5` ($27_b$).

```mermaid
flowchart TD
  D0["Original: [38, 16, 27, 39, 12, 27]"] --> D1L["[38, 16, 27]"]
  D0 --> D1R["[39, 12, 27]"]
  D1L --> D2L1["[38, 16]"]
  D1L --> D2L2["[27]"]
  D1R --> D2R1["[39, 12]"]
  D1R --> D2R2["[27]"]
  D2L1 --> D3L1["[38]"]
  D2L1 --> D3L2["[16]"]
  D2R1 --> D3R1["[39]"]
  D2R1 --> D3R2["[12]"]
  D3L1 --> M1L["Merge: [16, 38]"]
  D3L2 --> M1L
  D3R1 --> M1R["Merge: [12, 39]"]
  D3R2 --> M1R
  M1L --> M2L["Merge: [16, 27, 38]"]
  D2L2 --> M2L
  M1R --> M2R["Merge: [12, 27, 39]"]
  D2R2 --> M2R
  M2L --> M3["Final Sorted: [12, 16, 27, 27, 38, 39]"]
  M2R --> M3
```

**Cách đọc sơ đồ:** Đi theo các mũi tên hướng xuống từ gốc để theo dõi pha **chia** (*divide*) cho đến khi mọi lá chỉ còn mảng con 1 phần tử. Sau đó đi ngược theo các mũi tên hướng lên để theo dõi pha **trộn** (*merge*) theo thứ tự duyệt hậu tự (post-order): trên ngăn xếp lời gọi C++ đơn luồng, toàn bộ nhánh trái chạy xong trước khi nhánh phải bắt đầu, và phép trộn ở gốc thực hiện cuối cùng.

Năm bước trộn diễn ra theo đúng trình tự sau:

| Bước | Nửa trái | Nửa phải | $m$ | Phép so sánh | Dịch chuyển (vào `temp` + trả về) | Kết quả sau trộn |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `[38]` | `[16]` | $2$ | $1$ (`38 <= 16` sai) | $2 + 2 = 4$ | `[16, 38]` |
| 2 | `[16, 38]` | `[27_a]` | $3$ | $2$ (`16 <= 27`, `38 <= 27`) | $3 + 3 = 6$ | `[16, 27_a, 38]` |
| 3 | `[39]` | `[12]` | $2$ | $1$ (`39 <= 12` sai) | $2 + 2 = 4$ | `[12, 39]` |
| 4 | `[12, 39]` | `[27_b]` | $3$ | $2$ (`12 <= 27`, `39 <= 27`) | $3 + 3 = 6$ | `[12, 27_b, 39]` |
| 5 | `[16, 27_a, 38]` | `[12, 27_b, 39]` | $6$ | $5$ (`16>12`, `16<=27_b`, `27_a<=27_b`, `38>27_b`, `38<=39`) | $6 + 6 = 12$ | `[12, 16, 27_a, 27_b, 38, 39]` |

Cộng cả năm bước ta thu được **$11$ phép so sánh** và **$32$ lần dịch chuyển phần tử** (tổng $43$ phép toán chính). Hãy chú ý tại Bước 5 khi so sánh `27_a` và `27_b`: vì `27_a <= 27_b` cho kết quả đúng, `27_a` được ghi trước `27_b`, chứng minh tính ổn định trên khóa trùng lặp.

> [!question]- Tự kiểm tra — số lần dịch chuyển và số phép so sánh thay đổi thế nào nếu truyền mảng đã sắp xếp sẵn `[12, 16, 27, 27, 38, 39]` vào Mergesort?
> **Số lần dịch chuyển giữ nguyên hoàn toàn ($32$ lần)** vì Mergesort luôn chép toàn bộ đoạn dài $m$ sang `temp` rồi chép ngược lại bất kể dữ liệu đầu vào ra sao. Số phép so sánh giảm nhẹ từ $11$ xuống $8$: tại Bước 5, khi trộn `[12, 16, 27]` với `[27, 38, 39]`, nửa trái cạn ngay sau $3$ phép so sánh (`12<=27`, `16<=27`, `27<=27`), rồi `[27, 38, 39]` được chép thẳng mà không cần so sánh tiếp.

### 2.3 Đếm phép toán và độ phức tạp không phụ thuộc thứ tự

Vì sao Mergesort đạt $O(N \log_2 N)$ trong cả **trường hợp tốt nhất, trung bình và xấu nhất** (**S4, S10–14**)?

Trước hết, đếm các phép toán chính bên trong một lần gọi `Merge` trên tổng cộng $m$ phần tử (**S7, S11**):

- **Phép so sánh:** Tối đa **$m - 1$** phép so sánh (chẳng hạn $m = 6$ cần tối đa $5$ phép so sánh, vì mỗi phép so sánh đẩy được một con trỏ tiến lên và chốt một phần tử vào `temp`; khi một nửa vừa hết thì phần tử cuối—hoặc đoạn đuôi còn lại—không cần so sánh nữa).
- **Dịch chuyển dữ liệu:** **$m$** lượt chép từ mảng gốc vào `temp`, cộng **$m$** lượt chép từ `temp` trả về mảng gốc, tổng cộng **$2m$** lượt dịch chuyển.
- **Tổng phép toán chính mỗi bước trộn:** $(m - 1) + 2m = 3m - 1$.

> [!note] Supplementary — số phép so sánh xấu nhất so với tốt nhất trong một bước trộn
> Các slide **S7** và **S11** ghi rằng trộn $m$ phần tử "cần $m - 1$ phép so sánh". Chính xác hơn, $m - 1$ là **cận trên xấu nhất** khi trộn hai nửa đã sắp (xảy ra khi hai nửa đan xen tới sát phần tử cuối cùng, như ở Bước 5 phía trên). Trong trường hợp tốt nhất—khi mọi phần tử của nửa này đều nhỏ hơn phần tử đầu tiên của nửa kia—bước trộn chỉ cần $\min(m_1, m_2) \approx m / 2$ phép so sánh. Dù vậy, $2m$ lượt chép dữ liệu vẫn luôn thực hiện đủ, nên mỗi bước trộn luôn tốn từ $\frac{5}{2}m$ đến $3m - 1$ phép toán chính, giữ nguyên bậc $\Theta(m)$.

Tiếp theo, đếm số tầng đệ quy (**S12–14**). Bắt đầu từ $N$ phần tử và chia đôi ở mỗi tầng tới khi còn kích thước $1$ sẽ tạo ra:

- $\log_2 N$ tầng trộn khi $N$ là lũy thừa của $2$, hoặc
- $1 + \lfloor \log_2 N \rfloor = \lceil \log_2 N \rceil$ tầng trộn khi $N$ không phải lũy thừa của $2$ (với $N = 6$, $\lfloor \log_2 6 \rfloor = 2$, cho ra $1 + 2 = 3$ tầng trộn: cỡ $1+1 \to 2$, $2+1 \to 3$, và $3+3 \to 6$).

> [!note] Supplementary — ký hiệu phần nguyên dưới ở Slide 12
> Slide **S12** viết `1 + log2 N` khi $N$ không phải lũy thừa của $2$ mà lược bỏ dấu ngoặc phần nguyên dưới. Công thức số nguyên chính xác cho số tầng trộn với mọi $N \ge 2$ là $\lceil \log_2 N \rceil$ (bằng $\log_2 N$ nếu $N$ là lũy thừa của $2$ và bằng $1 + \lfloor \log_2 N \rfloor$ trong trường hợp còn lại).

Tại tầng trộn thứ $d$ (với $d = 0$ là bước trộn gốc cỡ $N$, $d = 1$ có $2$ bước trộn cỡ $N/2$, và tầng $d$ có $2^d$ bước trộn cỡ $N / 2^d$ khi $N = 2^k$), tổng công việc trên toàn bộ tầng $d$ là (**S13–14**):

$$2^d \left( 3 \cdot \frac{N}{2^d} - 1 \right) = 3N - 2^d$$

Cộng gộp qua toàn bộ $\log_2 N$ tầng trộn cho ta dạng đóng:

$$\sum_{d=0}^{\log_2 N - 1} \left(3N - 2^d\right) = 3N \log_2 N - (N - 1) \approx 3N \log_2 N - N = \Theta(N \log_2 N)$$

Vì điểm chia `mid = (first + last) / 2` chỉ phụ thuộc vào **cận chỉ số** mà hoàn toàn độc lập với giá trị dữ liệu, không một đầu vào đối kháng nào có thể làm lệch cây đệ quy. Mọi hoán vị đầu vào đều tạo ra cùng hình dạng cây và độ phức tạp $\Theta(N \log_2 N)$.

### 2.4 Mảng so với danh sách liên kết: đổi mảng phụ $O(N)$ lấy nối con trỏ

Trên mảng, Mergesort có một nhược điểm lớn (**S8, S15**): thuật toán đòi hỏi mảng tạm kích thước bằng đúng $N$. Nếu cố trộn hai đoạn mảng liên tiếp *tại chỗ* bằng cách dịch chuyển phần tử trong mảng gốc, mỗi bước trộn lại tốn $O(m^2)$ và kéo cả thuật toán về độ phức tạp bậc hai (**S8**).

Trên **danh sách liên kết đơn**, nhược điểm đó biến mất (**S9**):

1. **Không cần dịch chuyển liên tiếp hay mảng tạm:** Việc chia đôi danh sách dùng cặp con trỏ nhanh/chậm để cắt đúng một liên kết `next` (`slow->next = nullptr`), còn bước trộn chỉ nối lại các con trỏ `next` sẵn có theo thứ tự tăng dần thông qua một nút giả trên stack (`Node dummy{0, nullptr}`).
2. **Không sao chép dữ liệu phần tử:** Dù bản ghi bên trong nút lớn đến đâu cũng không bao giờ bị sao chép hay hoán đổi—chỉ các con trỏ được gán lại, tức $0$ lượt dịch chuyển giá trị.
3. **Bộ nhớ phụ giảm từ $O(N)$ xuống $O(\log_2 N)$:** Không cấp phát mảng $O(N)$ trên heap; chỉ còn $O(\log_2 N)$ khung ngăn xếp đệ quy (thậm chí giảm xuống $O(1)$ nếu dùng vòng lặp trộn từ dưới lên).

> [!question]- Tự kiểm tra — vì sao các thư viện chuẩn (như `std::list::sort`) chọn Mergesort cho danh sách liên kết thay vì Quicksort hay Heapsort?
> Danh sách liên kết không hỗ trợ truy cập ngẫu nhiên theo chỉ số trong $O(1)$. Heapsort phụ thuộc phép tính chỉ số cha/con (`2i + 1`) nên không thể dùng trực tiếp trên con trỏ, còn các biến thể Quicksort hiệu năng cao dựa vào tính cục bộ bộ nhớ đệm và duyệt hai đầu trên mảng liên tiếp. Ngược lại, Mergesort chỉ duyệt tuần tự từ đầu mỗi danh sách con, cắt đôi gọn gàng bằng con trỏ nhanh/chậm và trộn tại chỗ bằng cách nối lại con trỏ với $0$ lần chép dữ liệu và đảm bảo $\Theta(N \log_2 N)$.

---

## 3. Quicksort: phân hoạch tại chỗ và độ nhạy với pivot

*Lý thuyết — S16–32*

### 3.1 Phân hoạch quanh pivot và bất biến vùng dữ liệu

**Quicksort** loại bỏ mảng tạm $O(N)$ của Mergesort bằng cách sắp xếp trực tiếp **tại chỗ** trên mảng gốc (**S21**). Thay vì chia đôi mù quáng tại `mid` rồi mới sửa thứ tự sau, Quicksort chọn một giá trị **pivot** và sắp xếp tương đối các phần tử **trước** khi gọi đệ quy (**S16–18**):

1. **Chọn một pivot** trong `arr[first..last]` và hoán đổi nó về `arr[first]` nếu nó chưa nằm ở đầu đoạn (**S19**).
2. **Phân hoạch** (*partition*) `arr[first..last]` thành hai vùng quanh `pivot` (**S16, S20**):
   - $S_1$: các phần tử nhỏ hơn hẳn `< pivot`
   - $S_2$: các phần tử lớn hơn hoặc bằng `>= pivot`
3. **Chốt vị trí pivot:** Hoán đổi `arr[first]` (`pivot`) với phần tử cuối cùng của $S_1$ (`arr[lastS1]`). Lúc này `pivot` đã đứng đúng vị trí cố định `pivotIdx = lastS1`.
4. **Gọi đệ quy** trên `arr[first .. pivotIdx - 1]` ($S_1$) và `arr[pivotIdx + 1 .. last]` ($S_2$), loại trừ chính `pivot` (**S17**).

Slide **S20** mô tả vòng quét một chiều ("chia thành hai đống") thông qua bất biến duy trì bốn vùng liên tiếp trên `arr[first..last]`:

```mermaid
flowchart LR
  P["first: pivot"] --> S1["first+1 .. lastS1: S1 (< pivot)"]
  S1 --> S2["lastS1+1 .. firstUnknown-1: S2 (>= pivot)"]
  S2 --> U["firstUnknown .. last: Unknown"]
```

**Cách đọc sơ đồ:** Khi vòng lặp bắt đầu, `lastS1 = first` (vùng $S_1$ rỗng), `firstUnknown = first + 1` (vùng $S_2$ rỗng), và toàn bộ phần sau `first` nằm trong vùng `Unknown`. Ở mỗi bước lặp, ta kiểm tra `arr[firstUnknown]`:
- Nếu `arr[firstUnknown] < pivot`, tăng `lastS1` (mở rộng $S_1$ sang phần tử đầu tiên của $S_2$) rồi hoán đổi `arr[firstUnknown]` với `arr[lastS1]`, sau đó tăng `firstUnknown`.
- Nếu `arr[firstUnknown] >= pivot`, chỉ cần tăng `firstUnknown`—phần tử đó tự động gia nhập cuối vùng $S_2$ mà không tốn phép hoán đổi nào.

### 3.2 Theo dõi từng bước mảng `[29, 10, 14, 37, 13, 12, 30, 20]`

Ta mô phỏng chính xác mảng từ **S21**: `[29, 10, 14, 37, 13, 12, 30, 20]` ($N = 8$, chỉ số `0..7`), chọn phần tử đầu `29` làm pivot trong lần gọi `partition(arr, 0, 7)` đầu tiên (`lastS1 = 0`):

| `firstUnknown` | Phần tử đang xét | `< 29`? | Hành động | Trạng thái mảng (`pivot | S1 | S2 | Unknown`) |
| --- | --- | --- | --- | --- |
| khởi tạo | — | — | `pivot = 29`, `lastS1 = 0` | `[29 | | | 10, 14, 37, 13, 12, 30, 20]` |
| `1` | `10` | Có | `lastS1 = 1`, đổi `(1,1)` (tự hoán đổi) | `[29 | 10 | | 14, 37, 13, 12, 30, 20]` |
| `2` | `14` | Có | `lastS1 = 2`, đổi `(2,2)` (tự hoán đổi) | `[29 | 10, 14 | | 37, 13, 12, 30, 20]` |
| `3` | `37` | Không | Mở rộng `S2` | `[29 | 10, 14 | 37 | 13, 12, 30, 20]` |
| `4` | `13` | Có | `lastS1 = 3`, đổi `arr[4]` (`13`) & `arr[3]` (`37`) | `[29 | 10, 14, 13 | 37 | 12, 30, 20]` |
| `5` | `12` | Có | `lastS1 = 4`, đổi `arr[5]` (`12`) & `arr[4]` (`37`) | `[29 | 10, 14, 13, 12 | 37 | 30, 20]` |
| `6` | `30` | Không | Mở rộng `S2` | `[29 | 10, 14, 13, 12 | 37, 30 | 20]` |
| `7` | `20` | Có | `lastS1 = 5`, đổi `arr[7]` (`20`) & `arr[5]` (`37`) | `[29 | 10, 14, 13, 12, 20 | 30, 37 | ]` |
| kết thúc | — | — | Đổi `arr[0]` (`29`) & `arr[5]` (`20`) | `[20, 10, 14, 13, 12, 29, 30, 37]` (`pivotIdx = 5`) |

Sau bước phân hoạch đầu tiên này, `29` yên vị tại chỉ số `5`. Quicksort tiếp tục đệ quy trên `S1 = [20, 10, 14, 13, 12]` (`0..4`) và `S2 = [30, 37]` (`6..7`):

1. `partition [0..4]`, `pivot = 20` $\to$ `[12, 10, 14, 13, 20]` (`pivotIdx = 4`, trái `[0..3]`, phải rỗng)
2. `partition [0..3]`, `pivot = 12` $\to$ `[10, 12, 14, 13]` (`pivotIdx = 1`, trái `[0..0]` dừng, phải `[2..3]`)
3. `partition [2..3]`, `pivot = 14` $\to$ `[13, 14]` (`pivotIdx = 3`, trái `[2..2]` dừng, phải rỗng)
4. `partition [6..7]`, `pivot = 30` $\to$ `[30, 37]` (`pivotIdx = 6`, trái rỗng, phải `[7..7]` dừng)

Qua toàn bộ 5 lần phân hoạch, Quicksort chọn phần tử đầu sắp xếp xong `[10, 12, 13, 14, 20, 29, 30, 37]` với **16 phép so sánh** và **21 lần dịch chuyển phần tử** (7 lần hoán đổi thực sự $\times$ 3 lượt gán). Để đối chiếu, trên đúng mảng 8 phần tử này, Mergesort luôn chia đều `[0..3]` và `[4..7]` rồi thực hiện đúng $3$ tầng trộn ($4$ phép trộn cỡ $2$, $2$ phép trộn cỡ $4$, $1$ phép trộn cỡ $8$, tổng cộng $48$ lượt dịch chuyển bất kể giá trị phần tử).

> [!question]- Tự kiểm tra — sau khi bước 1 đưa `29` về chỉ số 5, `29` có còn tham gia bất kỳ phép so sánh hay hoán đổi nào nữa không?
> Không. Quicksort chỉ gọi đệ quy trên `0..4` và `6..7` (**S17**). Mọi phần tử trong `0..4` đều `< 29` và mọi phần tử trong `6..7` đều `>= 29`, nên `29` đã nằm đúng vị trí cuối cùng của mình.

### 3.3 Trường hợp tốt/trung bình $O(N \log_2 N)$ so với trường hợp xấu nhất $O(N^2)$

Tốc độ của Quicksort phụ thuộc hoàn toàn vào mức độ cân bằng khi pivot chia đôi từng mảng con (**S22–32**):

- **Chia cân bằng (trường hợp tốt và trung bình, S31–32):** Khi các pivot xấp xỉ chia đôi mảng con, cây đệ quy chỉ cao $\log_2 N$ (hoặc $1 + \lfloor \log_2 N \rfloor$) tầng. Trên mỗi tầng, tổng số phần tử thuộc mọi mảng con không vượt quá $N$, nên mỗi tầng tốn $\le N$ phép so sánh và tối đa $N$ lần hoán đổi. Tổng chi phí là **$O(N \log_2 N)$**. Nhờ chạy tại chỗ, quét tuần tự và vòng lặp gọn nhẹ, trung bình Quicksort thường vượt Mergesort về hằng số thực thi trên mảng (**S26, S32**).
- **Chia lệch hoàn toàn (trường hợp xấu nhất, S22–24, S27–29):** Khi pivot luôn là phần tử **nhỏ nhất** hoặc **lớn nhất** trong mảng con, một vùng ($S_1$ hoặc $S_2$) luôn rỗng và kích thước bài toán chỉ giảm đi $1$ (chính là pivot). Với mảng $N$ phần tử, đệ quy kéo dài $N - 1$ tầng với số phép so sánh giảm dần từ $N - 1$, $N - 2$, tới $1$:

$$\sum_{k=1}^{N-1} k = \frac{N(N - 1)}{2} = \Theta(N^2)$$

Con số này trùng khớp với trường hợp xấu nhất của Insertion Sort (**S25, S29**)—đồng thời đẩy độ sâu ngăn xếp lời gọi của Quicksort từ $O(\log_2 N)$ lên **$O(N)$ khung ngăn xếp**, tiềm ẩn nguy cơ tràn stack trên đầu vào lớn.

Xét hai trạng thái đầu vào cực đoan khi luôn chọn một cực trị làm pivot (**S24, S28–29**):

- **Mảng đã tăng dần + pivot là phần tử nhỏ nhất (ví dụ chọn phần tử đầu):** Điều kiện `arr[firstUnknown] < pivot` luôn sai nên thuật toán thực hiện $N(N - 1)/2$ phép so sánh và **$0$ lần hoán đổi** (nếu bỏ qua tự hoán đổi khi `lastS1 == first`).
- **Mảng giảm dần + pivot luôn là phần tử lớn nhất:** Mọi phần tử đều nhỏ hơn pivot, kéo theo tới $N(N - 1)/2$ phép so sánh **lẫn** tối đa $N(N - 1)/2$ lần hoán đổi (mỗi hoán đổi mất $3$ lượt dịch chuyển dữ liệu).

> [!note] Supplementary — hành vi thực tế của quy tắc chọn phần tử đầu trên mảng giảm dần
> Cần phân biệt giữa "pivot *luôn luôn* là phần tử lớn nhất" (**S29**) với "chọn `arr[first]` trên mảng giảm dần". Nếu `partition` dùng `arr[first]` trên `[5, 4, 3, 2, 1]`, lần gọi đầu tiên (`pivot = 5`) đẩy `5` về cuối và đổi `1` lên chỉ số `0`, tạo ra `[1, 4, 3, 2, 5]`. Sang lần gọi thứ hai `[1, 4, 3, 2]`, `arr[first]` lúc này lại là `1` (phần tử *nhỏ nhất*!), nên không hoán đổi gì và để lại `[4, 3, 2]`. Sự luân phiên giữa cực đại và cực tiểu vẫn khiến một bên luôn rỗng ở mọi tầng ($N(N-1)/2$ phép so sánh), nhưng số lần hoán đổi khác tự thân chỉ còn $O(N)$ thay vì $O(N^2)$. Ngược lại, chọn phần tử *cuối* trên mảng tăng dần (hoặc thực hiện cả tự hoán đổi trên mảng giảm dần) sẽ kích hoạt đầy đủ $\Theta(N^2)$ lần hoán đổi.

### 3.4 Chọn pivot tốt hơn: phần tử giữa, median-of-three và ngẫu nhiên

Vì dữ liệu thực tế thường xuyên đã có thứ tự hoặc gần như có thứ tự, **không bao giờ nên mặc định lấy `arr[first]` làm pivot** (**S19–20, S27**). Thay vào đó, chọn một pivot tốt hơn rồi hoán đổi nó về `arr[first]` trước khi chạy đúng vòng lặp `partition` như cũ (**S19**):

1. **Phần tử chính giữa (`mid = first + (last - first) / 2`):** Tránh được cái bẫy $O(N^2)$ trên dữ liệu tăng dần và giảm dần mà không tốn thêm phép so sánh nào (**S20**).
2. **Median-of-three (trung vị ba điểm):** Xét bộ ba `arr[first]`, `arr[mid]`, `arr[last]`, sắp xếp nhẹ ba phần tử này tại chỗ rồi chọn `arr[mid]` làm pivot. Pivot chắc chắn không phải giá trị nhỏ nhất hay lớn nhất trong ba điểm mút, đảm bảo chia cân bằng trên dữ liệu tăng dần, giảm dần và gần như đã sắp—đồng thời cho hằng số thực thi rất nhỏ.
3. **Pivot ngẫu nhiên (*randomized pivot*):** Chọn đều ngẫu nhiên một chỉ số $r \in [\text{first}, \text{last}]$ rồi hoán đổi `arr[r]` với `arr[first]` (**S18**). Không một mảng đầu vào cố định nào có thể ép thuật toán rơi vào trường hợp xấu nhất một cách tất định, đảm bảo kỳ vọng $O(N \log_2 N)$ trên *mọi* dữ liệu.

> [!question]- Tự kiểm tra — `median-of-three` có loại bỏ hoàn toàn trường hợp xấu nhất $O(N^2)$ của Quicksort không?
> Không. Bất kỳ quy tắc chọn pivot tất định nào chỉ lấy $O(1)$ mẫu (kể cả `median-of-three`) vẫn tồn tại trường hợp xấu nhất $O(N^2)$—kẻ đối kháng có thể dựng một hoán vị đặc biệt ("median-of-three killer") khiến ba giá trị được lấy mẫu luôn nằm trong nhóm nhỏ nhất. Tuy nhiên, `median-of-three` triệt tiêu hoàn toàn các bẫy tự nhiên như mảng tăng/giảm dần, còn chọn ngẫu nhiên hoặc **Introsort** (chuyển sang Heapsort khi độ sâu đệ quy vượt quá $2 \lfloor \log_2 N \rfloor$) sẽ loại bỏ hẳn nguy cơ đầu vào đối kháng tất định.

---

## 4. So sánh trực diện: chia để trị và các thuật toán sắp xếp trước

*Lý thuyết & tổng hợp — S8–9, S25–26, S32 + Bài 9*

Việc chọn thuật toán sắp xếp phụ thuộc vào kiểu khóa, yêu cầu độ trễ xấu nhất, ngân sách bộ nhớ phụ, tính ổn định và dữ liệu nằm trong mảng liên tiếp hay danh sách liên kết:

| Thuật toán | Tốt nhất | Trung bình | Xấu nhất | Bộ nhớ phụ | Ổn định? | Cache / Tại chỗ | Thân thiện danh sách liên kết? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Mergesort (Mảng)** | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | Mảng tạm $O(N)$ + stack $O(\log N)$ | **Có** (với `<=`) | Tuần tự, không tại chỗ | Không áp dụng (biến thể mảng) |
| **Mergesort (Danh sách liên kết)** | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | Stack $O(\log N)$ ($O(1)$ heap) | **Có** (với `<=`) | Nhiều con trỏ, không cần mảng $O(N)$ | **Rất tốt** ($0$ chép giá trị) |
| **Quicksort (Phần tử đầu)** | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $\Theta(N^2)$ (đã sắp) | Stack $O(\log N)$ TB / $O(N)$ xấu nhất | Không | **Tại chỗ**, locality rất cao | Kém (cần truy cập hai đầu/chỉ số) |
| **Quicksort (Median-3 / Ngẫu nhiên)** | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $\Theta(N^2)$ (tất định) / $O(N \log N)$ kỳ vọng | Stack $O(\log N)$ TB / $O(N)$ xấu nhất | Không | **Tại chỗ**, nhanh nhất thực tế cho mảng | Kém |
| **Heapsort** | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $O(1)$ | Không | **Tại chỗ**, cache kém hơn (`2i+1`) | Kém (phụ thuộc chỉ số mảng) |
| **Insertion Sort** | $\Theta(N)$ (đã sắp) | $\Theta(N^2)$ | $\Theta(N^2)$ | $O(1)$ | **Có** | **Tại chỗ**, tốt cho mảng rất nhỏ / gần sắp | Tốt |
| **Shell Sort** | $O(N \log N)$ (tùy gap) | $\approx O(N^{1.25})$–$O(N^{1.5})$ | $O(N^{1.5})$–$O(N^2)$ | $O(1)$ | Không | **Tại chỗ**, chi phí điều khiển thấp | Kém (phụ thuộc bước nhảy chỉ số) |
| **LSD Radix Sort** | $\Theta(d(N + k))$ | $\Theta(d(N + k))$ | $\Theta(d(N + k))$ | $O(N + k)$ | **Có** | Không so sánh; cần khóa cố định độ dài | Tốt (hàng đợi theo xô) |

**Kết luận thực dụng:**
- Cần **đảm bảo trường hợp xấu nhất $O(N \log_2 N)$ + tính ổn định**, hoặc sắp xếp **danh sách liên kết / tệp ngoài**? Chọn **Mergesort**.
- Sắp xếp **mảng lớn trong bộ nhớ** khi cần tốc độ trung bình cao nhất và không muốn cấp phát heap $O(N)$? Chọn **Quicksort** với **`median-of-three`** hoặc **pivot ngẫu nhiên** (và giới hạn độ sâu nếu lo dữ liệu đối kháng).
- Dữ liệu **rất nhỏ** ($N \le 16$) hoặc **gần như đã sắp**? **Insertion Sort** thắng cả Mergesort lẫn Quicksort về hằng số—đó là lý do các thuật toán lai thực tế kết hợp Quicksort/Mergesort với Insertion Sort ở các mảng con nhỏ.
- Sắp xếp **số nguyên hoặc chuỗi cố định độ rộng**? **Radix Sort** từ [[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|Sắp xếp lặp và Radix Sort]] vượt qua chặn dưới $\Omega(N \log N)$ của mọi thuật toán dựa trên so sánh.

---

## 5. Thực hành — Cài đặt C++17 và đối chiếu thực nghiệm

*Thực hành — kiểm chứng cục bộ bằng `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`*

Trước khi xem kết quả chạy chương trình bên dưới, hãy tự dự đoán hai con số dựa trên phân tích lý thuyết:
1. Trên `[38, 16, 27, 39, 12, 27]`, `mergeSortArray` sẽ báo cáo bao nhiêu phép so sánh và bao nhiêu lượt dịch chuyển phần tử so với `mergeSortList`?
2. Trên mảng đã sắp tăng dần gồm $N = 1{,}000$ số nguyên (`1..1000`), `quickSort` chọn phần tử đầu sẽ thực hiện bao nhiêu phép so sánh so với `quickSort` dùng `median-of-three`, và số lượt dịch chuyển của `mergeSortArray` qua ba thứ tự tăng dần, giảm dần, ngẫu nhiên sẽ thay đổi thế nào?

```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <random>
#include <utility>
#include <vector>

struct Stats {
    long long comparisons = 0;
    long long moves = 0;
};

// ---------------- 1. Array Mergesort ----------------
void mergeArrays(std::vector<int>& arr, int first, int mid, int last,
                 std::vector<int>& temp, Stats& st, bool trace) {
    int i = first;
    int j = mid + 1;
    int k = first;

    while (i <= mid && j <= last) {
        ++st.comparisons;
        if (arr[i] <= arr[j]) {
            temp[k++] = arr[i++];
        } else {
            temp[k++] = arr[j++];
        }
        ++st.moves;
    }
    while (i <= mid) {
        temp[k++] = arr[i++];
        ++st.moves;
    }
    while (j <= last) {
        temp[k++] = arr[j++];
        ++st.moves;
    }
    for (int idx = first; idx <= last; ++idx) {
        arr[idx] = temp[idx];
        ++st.moves;
    }

    if (trace) {
        std::cout << "  merge [" << first << ".." << mid << "] + ["
                  << (mid + 1) << ".." << last << "] -> [";
        for (int idx = first; idx <= last; ++idx) {
            std::cout << arr[idx] << (idx < last ? ", " : "");
        }
        std::cout << "]\n";
    }
}

void mergeSortArrayRec(std::vector<int>& arr, int first, int last,
                       std::vector<int>& temp, Stats& st, bool trace) {
    if (first < last) {
        int mid = first + (last - first) / 2;
        mergeSortArrayRec(arr, first, mid, temp, st, trace);
        mergeSortArrayRec(arr, mid + 1, last, temp, st, trace);
        mergeArrays(arr, first, mid, last, temp, st, trace);
    }
}

Stats mergeSortArray(std::vector<int>& arr, bool trace = false) {
    Stats st;
    if (arr.size() <= 1) return st;
    std::vector<int> temp(arr.size());
    mergeSortArrayRec(arr, 0, static_cast<int>(arr.size()) - 1, temp, st, trace);
    return st;
}

// ---------------- 2. Linked-List Mergesort ----------------
struct Node {
    int data;
    Node* next;
};

Node* buildList(const std::vector<int>& vals) {
    Node dummy{0, nullptr};
    Node* tail = &dummy;
    for (int v : vals) {
        tail->next = new Node{v, nullptr};
        tail = tail->next;
    }
    return dummy.next;
}

void freeList(Node* head) {
    while (head != nullptr) {
        Node* nxt = head->next;
        delete head;
        head = nxt;
    }
}

void printList(const Node* head) {
    std::cout << "[";
    while (head != nullptr) {
        std::cout << head->data << (head->next ? " -> " : "");
        head = head->next;
    }
    std::cout << "]";
}

Node* splitMiddle(Node* head) {
    Node* slow = head;
    Node* fast = head->next;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    Node* right = slow->next;
    slow->next = nullptr;
    return right;
}

Node* mergeLists(Node* a, Node* b, Stats& st) {
    Node dummy{0, nullptr};
    Node* tail = &dummy;
    while (a != nullptr && b != nullptr) {
        ++st.comparisons;
        if (a->data <= b->data) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = (a != nullptr) ? a : b;
    return dummy.next;
}

Node* mergeSortList(Node* head, Stats& st) {
    if (head == nullptr || head->next == nullptr) {
        return head;
    }
    Node* right = splitMiddle(head);
    Node* leftSorted = mergeSortList(head, st);
    Node* rightSorted = mergeSortList(right, st);
    return mergeLists(leftSorted, rightSorted, st);
}

// ---------------- 3. Quicksort ----------------
void swapCounted(int& a, int& b, Stats& st) {
    if (&a == &b) return;
    int tmp = a;
    a = b;
    b = tmp;
    st.moves += 3;
}

int medianOfThreeIndex(std::vector<int>& arr, int first, int last, Stats& st) {
    int mid = first + (last - first) / 2;
    ++st.comparisons;
    if (arr[mid] < arr[first]) swapCounted(arr[mid], arr[first], st);
    ++st.comparisons;
    if (arr[last] < arr[first]) swapCounted(arr[last], arr[first], st);
    ++st.comparisons;
    if (arr[last] < arr[mid]) swapCounted(arr[last], arr[mid], st);
    return mid;
}

int partitionFirstPivot(std::vector<int>& arr, int first, int last,
                        bool useMedian3, Stats& st, bool trace) {
    if (useMedian3 && last - first >= 2) {
        int med = medianOfThreeIndex(arr, first, last, st);
        swapCounted(arr[first], arr[med], st);
    }
    int pivot = arr[first];
    int lastS1 = first;
    for (int firstUnknown = first + 1; firstUnknown <= last; ++firstUnknown) {
        ++st.comparisons;
        if (arr[firstUnknown] < pivot) {
            ++lastS1;
            swapCounted(arr[firstUnknown], arr[lastS1], st);
        }
    }
    swapCounted(arr[first], arr[lastS1], st);

    if (trace) {
        std::cout << "  partition [" << first << ".." << last << "] pivot="
                  << pivot << " -> pivotIdx=" << lastS1 << " state=[";
        for (int idx = first; idx <= last; ++idx) {
            std::cout << arr[idx] << (idx < last ? ", " : "");
        }
        std::cout << "]\n";
    }
    return lastS1;
}

void quickSortRec(std::vector<int>& arr, int first, int last,
                  bool useMedian3, Stats& st, bool trace) {
    if (first < last) {
        int pivotIdx = partitionFirstPivot(arr, first, last, useMedian3, st, trace);
        quickSortRec(arr, first, pivotIdx - 1, useMedian3, st, trace);
        quickSortRec(arr, pivotIdx + 1, last, useMedian3, st, trace);
    }
}

Stats quickSort(std::vector<int>& arr, bool useMedian3, bool trace = false) {
    Stats st;
    if (arr.size() <= 1) return st;
    quickSortRec(arr, 0, static_cast<int>(arr.size()) - 1, useMedian3, st, trace);
    return st;
}

int main() {
    std::cout << "=== 1. Array Mergesort on [38, 16, 27, 39, 12, 27] ===\n";
    std::vector<int> a1{38, 16, 27, 39, 12, 27};
    Stats ms1 = mergeSortArray(a1, true);
    std::cout << "Sorted: [";
    for (size_t i = 0; i < a1.size(); ++i) std::cout << a1[i] << (i + 1 < a1.size() ? ", " : "");
    std::cout << "] | comparisons=" << ms1.comparisons << ", moves=" << ms1.moves << "\n\n";

    std::cout << "=== 2. Linked-List Mergesort on [38, 16, 27, 39, 12, 27] ===\n";
    Node* head = buildList({38, 16, 27, 39, 12, 27});
    Stats lms;
    head = mergeSortList(head, lms);
    std::cout << "Sorted list: ";
    printList(head);
    std::cout << " | comparisons=" << lms.comparisons << ", dataMoves=" << lms.moves << "\n\n";
    freeList(head);

    std::cout << "=== 3. Quicksort (first-pivot) on [29, 10, 14, 37, 13, 12, 30, 20] ===\n";
    std::vector<int> q1{29, 10, 14, 37, 13, 12, 30, 20};
    Stats qs1 = quickSort(q1, false, true);
    std::cout << "Sorted: [";
    for (size_t i = 0; i < q1.size(); ++i) std::cout << q1[i] << (i + 1 < q1.size() ? ", " : "");
    std::cout << "] | comparisons=" << qs1.comparisons << ", moves=" << qs1.moves << "\n\n";

    std::cout << "=== 4. Scaling check (N = 1000): First-pivot vs Median-of-three vs Mergesort ===\n";
    const int N = 1000;
    std::vector<int> asc(N), desc(N), rnd(N);
    std::iota(asc.begin(), asc.end(), 1);
    desc = asc;
    std::reverse(desc.begin(), desc.end());
    rnd = asc;
    std::mt19937 rng(42);
    std::shuffle(rnd.begin(), rnd.end(), rng);

    auto runCase = [](const char* label, const std::vector<int>& base) {
        auto vFirst = base;
        auto vMed = base;
        auto vMerge = base;
        Stats sFirst = quickSort(vFirst, false, false);
        Stats sMed = quickSort(vMed, true, false);
        Stats sMerge = mergeSortArray(vMerge, false);
        bool ok = std::is_sorted(vFirst.begin(), vFirst.end()) &&
                  std::is_sorted(vMed.begin(), vMed.end()) &&
                  std::is_sorted(vMerge.begin(), vMerge.end());
        std::cout << label << " (sorted=" << (ok ? "ok" : "FAIL") << "):\n"
                  << "  Quicksort (first)   : comparisons=" << sFirst.comparisons << ", moves=" << sFirst.moves << "\n"
                  << "  Quicksort (median-3): comparisons=" << sMed.comparisons << ", moves=" << sMed.moves << "\n"
                  << "  Mergesort (array)   : comparisons=" << sMerge.comparisons << ", moves=" << sMerge.moves << "\n";
    };

    runCase("Ascending (N=1000)", asc);
    runCase("Descending (N=1000)", desc);
    runCase("Random seed=42 (N=1000)", rnd);
    return 0;
}
```

Kết quả đầu ra quan sát được (biên dịch sạch với `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` và không rò rỉ bộ nhớ):

```text
=== 1. Array Mergesort on [38, 16, 27, 39, 12, 27] ===
  merge [0..0] + [1..1] -> [16, 38]
  merge [0..1] + [2..2] -> [16, 27, 38]
  merge [3..3] + [4..4] -> [12, 39]
  merge [3..4] + [5..5] -> [12, 27, 39]
  merge [0..2] + [3..5] -> [12, 16, 27, 27, 38, 39]
Sorted: [12, 16, 27, 27, 38, 39] | comparisons=11, moves=32

=== 2. Linked-List Mergesort on [38, 16, 27, 39, 12, 27] ===
Sorted list: [12 -> 16 -> 27 -> 27 -> 38 -> 39] | comparisons=11, dataMoves=0

=== 3. Quicksort (first-pivot) on [29, 10, 14, 37, 13, 12, 30, 20] ===
  partition [0..7] pivot=29 -> pivotIdx=5 state=[20, 10, 14, 13, 12, 29, 30, 37]
  partition [0..4] pivot=20 -> pivotIdx=4 state=[12, 10, 14, 13, 20]
  partition [0..3] pivot=12 -> pivotIdx=1 state=[10, 12, 14, 13]
  partition [2..3] pivot=14 -> pivotIdx=3 state=[13, 14]
  partition [6..7] pivot=30 -> pivotIdx=6 state=[30, 37]
Sorted: [10, 12, 13, 14, 20, 29, 30, 37] | comparisons=16, moves=21

=== 4. Scaling check (N = 1000): First-pivot vs Median-of-three vs Mergesort ===
Ascending (N=1000) (sorted=ok):
  Quicksort (first)   : comparisons=499500, moves=0
  Quicksort (median-3): comparisons=9451, moves=2928
  Mergesort (array)   : comparisons=5044, moves=19952
Descending (N=1000) (sorted=ok):
  Quicksort (first)   : comparisons=499500, moves=1500
  Quicksort (median-3): comparisons=15151, moves=13830
  Mergesort (array)   : comparisons=4932, moves=19952
Random seed=42 (N=1000) (sorted=ok):
  Quicksort (first)   : comparisons=11357, moves=14631
  Quicksort (median-3): comparisons=10823, moves=19263
  Mergesort (array)   : comparisons=8707, moves=19952
```

Mọi con số thực nghiệm đều khớp chặt chẽ với phân tích lý thuyết:
- **Tính bất biến theo thứ tự của Mergesort:** Trên cả ba hoán vị $N=1{,}000$, `moves` cố định chính xác ở `19952`, còn `comparisons` luôn nằm gọn trong dải $O(N \log_2 N)$ (`4932`–`8707`). Mergesort trên danh sách liên kết dùng đúng `11` phép so sánh trên `[38, 16, 27, 39, 12, 27]` với `0` lượt dịch chuyển dữ liệu và không rò rỉ bộ nhớ.
- **Suy biến và phục hồi của Quicksort:** Trên mảng tăng dần $N=1{,}000$, chọn phần tử đầu chạm đúng $1000 \times 999 / 2 = 499{,}500$ phép so sánh (`0` dịch chuyển), trong khi `median-of-three` cắt giảm số phép so sánh hơn $52\times$ xuống còn `9451`. Trên dữ liệu ngẫu nhiên, cả hai biến thể Quicksort đều đạt số phép so sánh ngang tầm Mergesort trong khi xử lý toàn bộ ngay trên mảng gốc.

---

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **Nghĩ rằng Mergesort "tại chỗ" vì không tạo vector mới trong mỗi lời gọi đệ quy** — Tái sử dụng một mảng đệm `temp` cỡ $N$ cấp phát trước giúp tránh nhiều lần gọi cấp phát heap, nhưng Mergesort trên mảng vẫn tiêu tốn **$O(N)$ bộ nhớ phụ**; nếu bỏ mảng đệm mà dịch phần tử tại chỗ để trộn, độ phức tạp thời gian sụp xuống $O(N^2)$ (**S8**).
- **Cho rằng Quicksort luôn chạy $O(N \log_2 N)$** — Đó chỉ là trường hợp *tốt nhất* và *trung bình*. Nếu pivot liên tục rơi vào cực trị (như chọn phần tử đầu trên mảng đã có thứ tự), Quicksort thoái hóa thành $\Theta(N^2)$ phép so sánh và $O(N)$ độ sâu ngăn xếp (**S22–24, S27–29**).
- **Nhầm rằng Quicksort dùng $O(1)$ tổng bộ nhớ phụ** — Quicksort dùng $O(1)$ bộ nhớ *heap* phụ (không cần mảng tạm), nhưng **không** phải $O(1)$ tổng bộ nhớ: ngăn xếp lời gọi đệ quy cần $O(\log_2 N)$ khung ở trường hợp trung bình và tới $O(N)$ khung khi chia lệch hoàn toàn.
- **Nghĩ rằng Quicksort chọn phần tử đầu luôn hoán đổi $N(N-1)/2$ lần trên mảng giảm dần** — Nó luôn so sánh $N(N-1)/2$ lần khi mỗi bước đều chọn cực trị; nhưng $N(N-1)/2$ lần *hoán đổi* chỉ xảy ra khi pivot *luôn* là phần tử lớn nhất (hoặc khi đếm cả tự hoán đổi). Với `arr[first]` trên mảng giảm dần, cực tiểu và cực đại xen kẽ mỗi hai tầng nên $N = 1{,}000$ cho $499{,}500$ phép so sánh nhưng chỉ `1500` lượt dịch chuyển ($500$ lần hoán đổi khác tự thân).
- **Nghĩ rằng mọi bước trộn Mergesort luôn thực hiện đúng $m - 1$ phép so sánh** — $m - 1$ là **trường hợp xấu nhất** khi trộn $m$ phần tử (**S7, S11**); khi toàn bộ nửa này nhỏ hơn nửa kia, số phép so sánh chỉ còn $\min(m_1, m_2)$.

---

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Mergesort và Quicksort khác nhau thế nào về cấu trúc? | Mergesort chia tầm thường (`mid`) và làm việc nặng *sau* đệ quy (`merge`); Quicksort làm việc nặng *trước* đệ quy (`partition`) và không cần bước ghép. | Mọi trường hợp (**S21**) |
| Mergesort trên mảng thực hiện bao nhiêu phép toán chính? | Tối đa $3m - 1$ mỗi bước trộn ($m-1$ so sánh, $2m$ dịch chuyển) qua $\lceil \log_2 N \rceil$ tầng, tổng $\approx 3N \log_2 N - N = \Theta(N \log_2 N)$. | Mọi thứ tự đầu vào (**S4, S11–14**) |
| Làm sao bỏ mảng phụ $O(N)$ của Mergesort? | Dùng danh sách liên kết, chia đôi bằng con trỏ nhanh/chậm và trộn bằng cách nối lại con trỏ `next` ($0$ chép giá trị, stack $O(\log N)$). | Danh sách liên kết đơn (**S9**) |
| Khi nào Quicksort rơi về $\Theta(N^2)$? | Khi mọi bước phân hoạch để lại một bên rỗng ($N-1$ tầng cộng thành $N(N-1)/2$ phép so sánh). | Pivot cực trị trên mảng đã sắp / giảm dần / đối kháng (**S22–29**) |
| Làm sao tránh sụp đổ hiệu năng của Quicksort trên dữ liệu đã sắp? | Chọn pivot **`median-of-three`** hoặc **ngẫu nhiên** rồi hoán đổi về `first` trước khi phân hoạch. | Sắp xếp mảng tổng quát (**S18–20**) |

---

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| **Divide and conquer** | Chiến lược giải bài toán bằng cách chia đệ quy thành các bài toán con độc lập nhỏ hơn tới khi tầm thường rồi ghép nghiệm. |
| **Merge step** | Bước ghép hai nửa đã có thứ tự `[first..mid]` và `[mid+1..last]` thành một dãy có thứ tự với tối đa $m - 1$ phép so sánh. |
| **Order-independent complexity** | Độ phức tạp không đổi theo trật tự dữ liệu đầu vào ($\Theta(N \log_2 N)$ của Mergesort như nhau trên mảng tăng, giảm hay ngẫu nhiên). |
| **Pivot** | Phần tử chốt mà `partition` dùng làm ranh giới để tách mảng con thành hai phần `< pivot` và `>= pivot`. |
| **Partition invariant** | Bất biến phân vùng duy trì cấu trúc `[pivot | S1 (< pivot) | S2 (>= pivot) | Unknown]` ở mọi vòng lặp quét. |
| **Median-of-three pivot** | Chọn trung vị của bộ ba `arr[first]`, `arr[mid]`, `arr[last]` làm pivot để tránh phân hoạch rỗng trên dữ liệu đã có thứ tự. |
| **In-place sort** | Sắp xếp trực tiếp trong mảng gốc mà không cần mảng đệm $O(N)$ (Quicksort vẫn cần trung bình $O(\log N)$ khung stack). |
| **Stable sort** | Thuật toán bảo toàn thứ tự tương đối ban đầu giữa các phần tử có khóa bằng nhau (Mergesort dùng `<=`; Quicksort chuẩn không ổn định). |

---

## Câu hỏi ôn tập

1. Giải thích vì sao độ phức tạp tiệm cận của Mergesort luôn là $\Theta(N \log_2 N)$ trong *mọi* trường hợp (tốt nhất, trung bình, xấu nhất), trong khi Quicksort dao động giữa $O(N \log_2 N)$ và $\Theta(N^2)$.
2. Thời điểm thực hiện công việc chính (trước hay sau các lời gọi đệ quy) khác nhau như thế nào giữa Quicksort và Mergesort?
3. Vẽ và theo dõi cây chia–trộn của Mergesort trên `[29, 10, 14, 37, 13, 12, 30, 20]`. Có bao nhiêu tầng trộn và có tổng cộng bao nhiêu lượt dịch chuyển phần tử ở bản cài đặt trên mảng?
4. Dùng công thức $3m - 1$ phép toán chính mỗi bước trộn trên slide, chứng minh vì sao một tầng đệ quy của Mergesort tốn $O(N)$ phép toán khi $N = 16$.
5. Theo dõi từng bước lần gọi `partition` đầu tiên (lấy phần tử đầu làm pivot và dùng bất biến `S1` / `S2` / `Unknown`) trên `[15, 22, 8, 19, 3, 15, 11]`. Chỉ số `pivotIdx` và mảng kết quả là gì?
6. Giả sử sắp xếp một mảng tăng ngặt gồm $N = 200$ số nguyên bằng Quicksort chọn phần tử đầu. Tính chính xác số phép so sánh phần tử và số lần hoán đổi khác tự thân.
7. Một sinh viên cài đặt Mergesort trên mảng bằng cách tạo mới `std::vector<int> temp(last - first + 1)` bên trong mỗi lời gọi đệ quy và quên chép `temp` ngược lại vào `arr`. Hai lỗi nào (một lỗi đúng đắn, một lỗi hiệu năng/bộ nhớ) xảy ra?
8. Vì sao việc thay `mid = (first + last) / 2` bằng `mid = first + (last - first) / 2` lại quan trọng trong C++, dù hai biểu thức bằng nhau về mặt đại số?
9. Vì sao Mergesort trên danh sách liên kết vẫn giữ được độ phức tạp $\Theta(N \log_2 N)$ dù việc tìm trung điểm bằng cặp con trỏ nhanh/chậm mất $O(m)$ bước duyệt mỗi lần gọi?
10. Một hệ thống thu thập dữ liệu nhận các mốc thời gian đã sắp xếp sẵn 98%, lưu trong `std::vector<long long>` liên tiếp với RAM hạn chế và không cần tính ổn định. Hãy so sánh Quicksort chọn phần tử đầu, Quicksort `median-of-three`, Mergesort trên mảng và Insertion Sort cho bài toán này.

> [!question]- Supplementary — đáp án gợi ý
> 1. Mergesort luôn tách tại `mid = (first + last) / 2` vốn chỉ phụ thuộc số lượng chỉ số, đảm bảo $\lceil \log_2 N \rceil$ tầng cân bằng với $O(N)$ việc mỗi tầng bất kể giá trị phần tử. Quicksort tách theo hạng của `pivot`: khi `pivot` cân bằng thì độ sâu là $O(\log_2 N)$, còn khi `pivot` là cực trị sẽ tạo phân vùng rỗng và $N - 1$ tầng tốn $N(N-1)/2 = \Theta(N^2)$.
> 2. Quicksort làm phần việc nặng (`partition`) **trước** hai lời gọi đệ quy nên không cần bước ghép sau đó. Mergesort chia tầm thường tại `mid` và làm phần việc nặng (`merge`) **sau** khi hai lời gọi đệ quy hoàn tất (**S21**).
> 3. Với $N = 8$ (`0..7`), có $\log_2 8 = 3$ tầng trộn: tầng 2 trộn `[10, 29]`, `[14, 37]`, `[12, 13]`, `[20, 30]` ($4 \times 4 = 16$ lượt dịch chuyển); tầng 1 trộn `[10, 14, 29, 37]` và `[12, 13, 20, 30]` ($2 \times 8 = 16$ lượt); tầng 0 trộn `[10, 12, 13, 14, 20, 29, 30, 37]` ($16$ lượt). Tổng lượt dịch chuyển: $16 \times 3 = 48$ ($2N \log_2 N$).
> 4. Ở tầng $d$ (ví dụ $d = 2$), có $2^2 = 4$ lời gọi trộn mỗi lần cỡ $m = 16 / 4 = 4$. Tổng phép toán chính ở tầng đó là $4 \cdot (3(4) - 1) = 44 = 3(16) - 4 = O(N)$. Cộng cả $4$ tầng ($d = 0..3$) được $(48 - 1) + (48 - 2) + (48 - 4) + (48 - 8) = 177 \approx 3(16)\log_2(16) - 16 + 1$.
> 5. `pivot = 15`, `lastS1 = 0`. `22 >= 15` (`S2=[22]`); `8 < 15` (`lastS1=1`, đổi `8` & `22` $\to$ `[15 | 8 | 22 | 19, 3, 15, 11]`); `19 >= 15` (`S2=[22,19]`); `3 < 15` (`lastS1=2`, đổi `3` & `22` $\to$ `[15 | 8, 3 | 19, 22 | 15, 11]`); `15 >= 15` (`S2=[19,22,15]`); `11 < 15` (`lastS1=3`, đổi `11` & `19` $\to$ `[15 | 8, 3, 11 | 22, 15, 19]`). Đổi cuối `arr[0]` & `arr[3]`: `[11, 8, 3, 15, 22, 15, 19]`, `pivotIdx = 3`.
> 6. Số phép so sánh: $200 \times 199 / 2 = 19{,}900$. Số lần hoán đổi khác tự thân: $0$ (vì `arr[firstUnknown] < pivot` luôn sai và `lastS1 == first` ở cuối mỗi lần phân hoạch).
> 7. Lỗi đúng đắn: không chép `temp` ngược về `arr[first..last]` khiến lời gọi cha đọc lại dữ liệu chưa trộn và làm mất toàn bộ kết quả trộn. Lỗi hiệu năng/bộ nhớ: cấp phát lặp lại trong từng lời gọi đệ quy gây lãng phí $O(N \log N)$ thao tác cấp phát bộ nhớ thay vì dùng chung một mảng đệm $O(N)$ duy nhất tạo trước khi đệ quy.
> 8. Khi `first` và `last` vượt quá `INT_MAX / 2` (chẳng hạn trong tìm kiếm nhị phân hoặc mảng cực lớn), `first + last` gây tràn số nguyên có dấu (hành vi không xác định trong C++), lật thành số âm và truy cập ngoài biên mảng. Biểu thức `first + (last - first) / 2` tránh tràn số mà vẫn giữ nguyên kết quả.
> 9. Ở mỗi tầng của Mergesort trên danh sách liên kết, tách đoạn dài $m$ bằng hai con trỏ mất $m/2$ bước và trộn mất tối đa $m - 1$ phép so sánh cùng $m$ lần nối con trỏ—vẫn chỉ là $O(m)$ cho mỗi lời gọi, nên mỗi tầng vẫn tổng cộng $O(N)$ qua $\lceil \log_2 N \rceil$ tầng, bảo toàn $\Theta(N \log_2 N)$.
> 10. **Quicksort `median-of-three`** (hoặc Insertion Sort nếu $N$ nhỏ hoặc độ lệch chỉ mang tính cục bộ) phù hợp nhất. Quicksort chọn phần tử đầu sẽ sụp về $\Theta(N^2)$ trên dữ liệu sắp sẵn 98%; Mergesort trên mảng đòi hỏi thêm bộ nhớ đệm $O(N)$ vi phạm ràng buộc RAM; Insertion Sort chạy trong $O(N + d)$ nếu 2% phần tử lệch chỉ dịch cục bộ ($d$ là số nghịch thế), còn nếu 2% phần tử nằm rải rác khắp mảng thì Quicksort `median-of-three` cho tốc độ $O(N \log N)$ tại chỗ rất nhanh mà không cần mảng phụ $O(N)$.

---

## Tài liệu tham khảo

- dbtien — *Data Structures: Divide-and-Conquer Sorting — Mergesort & Quicksort*, local lecture, slides 1–32.

[[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|Bài trước · Bài 9 — Sắp xếp lặp và Radix Sort]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/study-review|Bài tiếp · Ôn tập tổng hợp]]
