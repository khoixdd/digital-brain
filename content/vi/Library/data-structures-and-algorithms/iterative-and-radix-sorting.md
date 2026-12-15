---
title: "Bài 9 — Sắp xếp lặp và Sắp xếp theo cơ số (Radix Sort)"
note_id: data-structures-and-algorithms-iterative-and-radix-sorting
lang: vi
type: article
description: "So sánh chi phí so sánh khóa và di chuyển dữ liệu giữa Insertion, Selection và Bubble Sort, vượt nút thắt bậc hai bằng bước nhảy giảm dần trong Shell Sort, và sắp xếp khóa độ dài cố định không cần so sánh với LSD Radix Sort."
subject: data-structures-and-algorithms
order: 9
tags: ["data-structures", "algorithms", "sorting", "shell-sort", "radix-sort"]
sources:
  - "dbtien — Data Structures: Iterative & Radix Sorting (local lecture, slides 1–44)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "ee368711c88a"
---

> [!info] Cách đọc ghi chú này
> **Quy ước đánh số trang** — Ký hiệu như **(S12)** chỉ slide 12 trong bộ bài giảng 44 slide.
> **Thứ tự đọc** — Bắt đầu từ mô hình chi phí sắp xếp (so sánh khóa và di chuyển dữ liệu), sau đó lần vết Insertion, Selection và Bubble Sort trên cùng mảng 8 phần tử để thấy rõ sự đánh đổi trước khi chuyển sang Shell Sort và LSD Radix Sort. Hãy đọc kỹ phần giải thích cơ chế trước khi mở các hộp tự kiểm tra `<details>`.
> **Bài giảng và phần bổ sung** — Văn bản chính tái hiện các định nghĩa, ví dụ trực quan, phép đếm thao tác và bộ dữ liệu mẫu của bài giảng. Các khối **Supplementary** làm rõ quy ước đếm phép tính (như phân biệt phép dịch phần tử với phép gán biến tạm `key`, hay công thức cộng gộp $4 \cdot N(N-1)/2$ của Bubble Sort trên slide), nêu phản ví dụ về tính ổn định và phân tích tác động của danh sách liên kết lên chi phí di chuyển dữ liệu.

> [!abstract] Nguồn và phạm vi
> Biên soạn từ *dbtien — Data Structures: Iterative & Radix Sorting (local lecture, slides 1–44)*. Nội dung bao gồm sắp xếp nội bộ và sắp xếp ngoài, khóa sắp xếp và dữ liệu đi kèm, hiệu năng theo số phép so sánh và số lần di chuyển, Insertion Sort, Selection Sort (chọn lớn nhất đưa về cuối), Exchange/Bubble Sort (có cờ dừng sớm), Shell Sort với dãy bước nhảy không phải lũy thừa của 2 `(5, 3, 1)` và LSD Radix Sort trên chuỗi độ dài cố định. Các thuật toán chia để trị $O(N \log N)$ (Mergesort và Quicksort) được trình bày ở bài tiếp theo. Ghi chú chưa được tác giả kiểm duyệt.

## Vì sao bài này quan trọng

Giả sử một chương trình lưu bảng hồ sơ sinh viên hoặc khách hàng trong bộ nhớ và cần chạy tìm kiếm nhị phân, phát hiện trùng lặp hoặc hiển thị danh sách theo thứ tự chữ cái **(S3–S5)**. Tìm kiếm nhị phân đòi hỏi dữ liệu đã được sắp theo một trường xác định — gọi là **khóa sắp xếp (sort key)** — vì vậy việc chọn đúng thuật toán sắp xếp quyết định trực tiếp tốc độ phản hồi của hệ thống **(S4–S5)**.

Thoạt nhìn, các thuật toán sắp xếp lặp cơ bản trông giống nhau vì đều có độ phức tạp trường hợp xấu nhất là $O(N^2)$. Tuy nhiên, một ký hiệu tiệm cận duy nhất che giấu những khác biệt kỹ thuật rất quan trọng:

- **Selection Sort** luôn thực hiện $\Theta(N^2)$ phép so sánh ngay cả khi mảng đã có thứ tự, nhưng chỉ cần $O(N)$ lần di chuyển dữ liệu — rất hữu ích khi mỗi bản ghi là một `struct` lớn và chi phí sao chép đắt đỏ **(S18–S24)**.
- **Insertion Sort** và **Bubble Sort** (có cờ dừng sớm) giảm xuống còn $O(N)$ phép so sánh khi dữ liệu đã sắp xếp, nhưng hành xử rất khác nhau trên dữ liệu gần đúng thứ tự và ở số lần gán ghi bộ nhớ **(S14, S28–S32)**.
- **Shell Sort** giữ cấu trúc đơn giản của Insertion Sort nhưng dùng các bước nhảy giảm dần để đưa những phần tử nằm xa vị trí đúng nhảy nhanh về vùng lân cận trước lượt cuối $h = 1$ **(S33–S36)**.
- **Radix Sort** bước hẳn ra ngoài mô hình dựa trên phép so sánh: bằng cách phân phối khóa vào các ngăn chứa theo từng chữ số hoặc ký tự từ vị trí ít quan trọng nhất đến quan trọng nhất, nó sắp xếp khóa có độ rộng cố định với **0 phép so sánh khóa** trong thời gian $O(d(N + b))$ **(S37–S44)**.

**Lộ trình**

1. Đặt bài toán sắp xếp: khóa sắp xếp và dữ liệu đi kèm, sắp xếp nội bộ với sắp xếp ngoài, và vì sao phải xét cả phép so sánh lẫn phép di chuyển dữ liệu **(S1–S6)**.
2. Lần vết và phân tích Insertion Sort, Selection Sort và Bubble Sort trên cùng mảng `{29, 10, 14, 37, 13, 12, 30, 20}` rồi đối chiếu trường hợp tốt nhất và xấu nhất **(S7–S32)**.
3. Phá vỡ nút thắt dịch chuyển từng bước bằng Shell Sort, giải thích vì sao bước nhảy lũy thừa của 2 kém hiệu quả và lần vết `{29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11}` với `(5, 3, 1)` **(S33–S36)**.
4. Rời khỏi mô hình so sánh với LSD Radix Sort, lần vết `{ABC, XYZ, BWZ, AAC, RLT, JBX, RDT, KLT, AEO, TLJ}` và phân tích tính ổn định cùng đánh đổi bộ nhớ **(S37–S44)**.
5. Kiểm chứng toàn bộ các bước chạy và số đếm thao tác bằng chương trình C++17 biên dịch với sanitizer **(S9, S18, S28, S36, S39–S42)**.

**Trước khi bắt đầu** — [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Mảng và Dữ liệu đánh chỉ mục]] · [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Danh sách liên kết và Bất biến cấu trúc]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] (đánh chỉ mục mảng từ 0, thao tác dịch chuyển phần tử, nối lại con trỏ và bất biến vòng lặp).

## 1. Bài toán sắp xếp và mô hình chi phí

*Lý thuyết — S1–S6*

### 1.1 Khóa sắp xếp, dữ liệu đi kèm và sắp xếp nội bộ với sắp xếp ngoài

**Sắp xếp (sorting)** là quá trình tổ chức một tập hợp các bản ghi dữ liệu theo thứ tự tăng dần hoặc giảm dần **(S3)**. Mỗi bản ghi thường chứa nhiều trường thông tin (ví dụ: tên, mã định danh, mã bưu chính), nhưng một lượt chạy của thuật toán chỉ sắp xếp toàn bộ bảng dựa trên một trường được chọn gọi là **khóa sắp xếp (sort key)** **(S5)**. Các trường còn lại di chuyển cùng với khóa dưới dạng **dữ liệu đi kèm (payload)**. Việc tách biệt kích thước khóa và kích thước phần dữ liệu đi kèm có ý nghĩa thực tế rất lớn: so sánh hai khóa số nguyên ngắn rất rẻ, trong khi sao chép một `struct` nặng 512 byte lại rất tốn kém **(S24)**.

Dựa trên nơi dữ liệu cư trú, các thuật toán được chia thành hai chế độ hoạt động **(S4)**:

- **Sắp xếp nội bộ (internal sorting)** giả định toàn bộ dữ liệu nằm gọn trong bộ nhớ chính (RAM), dưới dạng mảng hoặc danh sách liên kết tuyến tính (LLL), nhờ đó mọi phần tử có thể được truy cập trực tiếp trong RAM **(S4)**. Toàn bộ các thuật toán trong bài này đều thuộc nhóm sắp xếp nội bộ.
- **Sắp xếp ngoài (external sorting)** được dùng khi tập dữ liệu vượt quá dung lượng RAM (chẳng hạn các bảng cơ sở dữ liệu rất lớn) và phải xử lý qua các tệp trên đĩa **(S4)**, nơi chi phí đọc/ghi đĩa thay thế cho truy cập bộ nhớ chính.

> [!note] Supplementary — Tính ổn định (stability) khi khóa bằng nhau
> Một thuật toán sắp xếp được gọi là **ổn định (stable)** nếu hai bản ghi có khóa bằng nhau luôn giữ nguyên thứ tự tương đối ban đầu sau khi sắp xếp. Tính ổn định quan trọng mỗi khi ta sắp xếp theo khóa phụ trước rồi mới sắp theo khóa chính — và như Mục 4 sẽ chứng minh, với LSD Radix Sort thì tính ổn định không chỉ là ưu điểm mà là điều kiện bắt buộc để thuật toán chạy đúng.

### 1.2 Hai trục chi phí: số phép so sánh khóa và số lần di chuyển dữ liệu

Hiệu năng của thuật toán sắp xếp phụ thuộc vào hai trục chi phí độc lập **(S6)**:

1. **Số phép so sánh khóa ($C$):** số lần thuật toán kiểm tra `key_a > key_b` (hoặc `<`) để xác định thứ tự tương đối.
2. **Số lần di chuyển dữ liệu ($M$):** số lần phần tử được sao chép, dịch chuyển hoặc hoán đổi trong bộ nhớ.

| Nhóm thuật toán | Tăng trưởng tiệm cận điển hình | Quy mô thao tác ở $N = 10{,}000$ | Thuật toán trong bài này |
| --- | --- | --- | --- |
| So sánh bậc hai | $O(N^2)$ | $\sim 10^8$ thao tác | Insertion, Selection, Bubble |
| Bước nhảy dưới bậc hai | $O(N^{1.3})$ đến $O(N^{1.5})$ (tùy bước nhảy) | $\sim 10^5$–$10^6$ thao tác | Shell Sort (bước nhảy tốt) |
| So sánh tuyến tính-logarit | $O(N \log N)$ | $\sim 1.3 \times 10^5$ thao tác | Mergesort, Quicksort, Heapsort (bài sau) |
| Tuyến tính không so sánh | $O(d(N + b))$ ($O(N)$ khi $d, b$ cố định) | $\sim d \cdot N$ lượt chép vào ngăn | LSD Radix Sort |

<details>
<summary>Tự kiểm tra — Vì sao một thuật toán ít phép so sánh hơn vẫn có thể chạy chậm hơn khi bản ghi có payload lớn?</summary>

Giả sử mỗi bản ghi là một `struct` nặng 1 KB có khóa ID số nguyên 4 byte, với $N = 40$. So sánh hai số nguyên 4 byte chỉ tốn vài lệnh CPU, trong khi sao chép một `struct` 1 KB phải di chuyển 1.024 byte trong bộ nhớ. Khi đó, một thuật toán tốn 28 phép so sánh và 5 lần hoán đổi (15 phép gán `struct`) hoàn toàn có thể nhanh hơn thuật toán tốn 19 phép so sánh nhưng thực hiện tới 27 phép gán `struct`, vì chi phí mỗi lần di chuyển dữ liệu áp đảo chi phí mỗi lần so sánh khóa **(S18, S24)**.

</details>

## 2. Các thuật toán sắp xếp so sánh bậc hai

*Lý thuyết — S7–S32*

Cả ba thuật toán lặp cơ bản — Insertion Sort, Selection Sort và Bubble Sort — đều được bài giảng lần vết trên cùng một mảng 8 phần tử:

$$\text{Initial array: } [29,\; 10,\; 14,\; 37,\; 13,\; 12,\; 30,\; 20] \qquad (N = 8)$$

Việc chạy cả ba trên cùng đầu vào giúp phơi bày sự khác biệt rõ rệt về cách mỗi thuật toán tiêu tốn phép so sánh và phép di chuyển dữ liệu **(S9, S18, S28)**.

### 2.1 Insertion Sort: mở rộng phần đầu đã sắp xếp

Hãy hình dung việc xếp một xấp bài tây từng lá một **(S7)**: bạn duy trì một **vùng đã sắp xếp** bên trái và một **vùng chưa sắp xếp** bên phải **(S8)**. Ban đầu, phần tử đầu tiên (`a[0] = 29`) tự nhiên tạo thành phần đầu dài 1 đã có thứ tự **(S9)**. Ở lượt thứ $i$ ($i = 1, 2, \dots, N-1$), thuật toán lấy `key = a[i]` — phần tử đầu tiên của vùng chưa sắp xếp — quét ngược từ phải sang trái qua phần đầu đã sắp `a[0..i-1]`, dịch mọi phần tử lớn hơn hẳn `key` sang phải 1 ô, rồi đặt `key` vào chỗ trống vừa mở **(S8–S12)**.

```cpp
// Right-to-left Insertion Sort: stable, O(N) on already-sorted input
for (int i = 1; i < n; ++i) {
    int key = a[i];
    int j = i - 1;
    while (j >= 0 && a[j] > key) {
        a[j + 1] = a[j]; // shift right by 1
        --j;
    }
    a[j + 1] = key;
}
```

Vì sao chiều quét **từ phải sang trái** (bắt đầu tại `j = i - 1` lùi về `0`) lại tạo khác biệt lớn đến vậy **(S12, S14)**?

- Trên một mảng **đã sắp xếp sẵn**, phép kiểm tra đầu tiên `a[i - 1] > key` lập tức cho kết quả `false`! Lượt thứ $i$ chỉ làm đúng **1 phép so sánh** và **0 lần dịch**, cho tổng cộng $N - 1$ phép so sánh — trường hợp tốt nhất $O(N)$ **(S12, S14)**.
- Ngược lại, nếu bạn quét **từ trái sang phải** bắt đầu từ `0` đến `i - 1` để tìm chỗ chèn trên một mảng đã sắp xếp sẵn, mọi phần tử `a[0..i-1]` đều thỏa `a[k] <= key`, buộc thuật toán làm $i$ phép so sánh ở mỗi lượt và làm ngay cả dữ liệu đã sắp xếp cũng bị thoái hóa về $O(N^2)$ phép so sánh **(S12)**!
- Trên một mảng **xếp ngược hoàn toàn**, mọi phần tử trong `a[0..i-1]` đều lớn hơn `key`, nên lượt $i$ phải làm $i$ phép so sánh và $i$ lần dịch **(S10–S11)**. Cộng từ $i = 1 \dots N-1$ ta thu được:

$$\sum_{k=1}^{N-1} k = \frac{N(N-1)}{2} = \frac{1}{2}N^2 - \frac{1}{2}N = O(N^2)$$

Cộng thêm $N(N-1)/2$ lần dịch phần tử ở trường hợp xấu nhất cho tổng $N(N-1) = N^2 - N$ phép so sánh và dịch chuyển, vẫn là $O(N^2)$ **(S11, S13)**.

> [!note] Supplementary — Dịch chuyển mảng so với Danh sách liên kết tuyến tính (S12, S14)
> Trong mảng, mỗi phần tử chỉ được dịch sang phải **từng vị trí một**, nên chèn một giá trị nhỏ nằm cuối dãy có thể kéo theo tới $i$ lần sao chép **(S10)**. Trong **Danh sách liên kết tuyến tính (LLL)**, thao tác chèn một nút vào vị trí đã xác định chỉ tốn $O(1)$ phép đổi con trỏ mà **không di chuyển payload** **(S14, S24)**. Tuy nhiên, danh sách liên kết đơn không có con trỏ ngược nên việc tìm vị trí từ đầu tốn $O(i)$ bước nhảy con trỏ trừ khi có con trỏ đuôi hoặc liên kết đôi — đó là lý do trên mảng nhỏ ($N < 50$) hoặc gần sắp xếp sẵn thì Insertion Sort rất nhanh, còn trên LLL thì nó triệt tiêu chi phí chép bản ghi lớn **(S14)**.

Hãy theo dõi Insertion Sort trên mảng 8 phần tử của bài giảng **(S9)**:

| Lượt ($i$) | Giá trị chèn `key` | Trạng thái mảng sau lượt (đã sắp \| chưa sắp) | Phép so sánh | Phép dịch phần tử |
| --- | --- | --- | --- | --- |
| Ban đầu | — | `[29 \| 10, 14, 37, 13, 12, 30, 20]` | 0 | 0 |
| 1 | `10` | `[10, 29 \| 14, 37, 13, 12, 30, 20]` | 1 (`29>10`) | 1 (`29`) |
| 2 | `14` | `[10, 14, 29 \| 37, 13, 12, 30, 20]` | 2 (`29>14`, `10>14` sai) | 1 (`29`) |
| 3 | `37` | `[10, 14, 29, 37 \| 13, 12, 30, 20]` | 1 (`29>37` sai) | 0 |
| 4 | `13` | `[10, 13, 14, 29, 37 \| 12, 30, 20]` | 4 (`37,29,14` > `13`; `10`) | 3 (`37,29,14`) |
| 5 | `12` | `[10, 12, 13, 14, 29, 37 \| 30, 20]` | 5 (`37,29,14,13` > `12`; `10`) | 4 (`37,29,14,13`) |
| 6 | `30` | `[10, 12, 13, 14, 29, 30, 37 \| 20]` | 2 (`37>30`; `29`) | 1 (`37`) |
| 7 | `20` | `[10, 12, 13, 14, 20, 29, 30, 37]` | 4 (`37,30,29` > `20`; `14`) | 3 (`37,30,29`) |
| **Tổng** | — | **Đã sắp xếp** | **19** | **13** (+14 lần lưu/đặt `key` = 27 lượt ghi) |

Chú ý **tính ổn định**: vì vòng lặp dừng ngay khi gặp `a[j] <= key` (dùng dấu `>` ngặt), một khóa bằng nhau luôn dừng bên phải các bản sao xuất hiện trước nó và bảo toàn thứ tự ban đầu.

<details>
<summary>Tự kiểm tra — Điều gì xảy ra với số đếm của Insertion Sort nếu đầu vào đã sắp xếp [10, 12, 13, 14, 20, 29, 30, 37]?</summary>

Mỗi lượt trong số $N - 1 = 7$ lượt chỉ so sánh `key` với phần tử liền kề bên trái (`a[i - 1] > key`), thấy kết quả `false`, không dịch phần tử nào và giữ nguyên vị trí. Tổng cộng chỉ có **7 phép so sánh** và **0 lần dịch** — tuyến tính $O(N)$ **(S12, S14)**.

</details>

### 2.2 Selection Sort: tối thiểu hóa số lần di chuyển dữ liệu

Thay vì chèn từng lá bài vào phần đầu đang lớn dần, hãy tưởng tượng bạn nhìn toàn bộ các lá còn lại, tìm lá **lớn nhất** rồi hoán đổi trực tiếp nó về vị trí **cuối cùng** của đoạn chưa sắp xếp **(S15–S17)**. Một khi đã đặt đúng chỗ, phần tử lớn nhất đó không bao giờ phải kiểm tra hay di chuyển nữa; lượt tiếp theo chỉ tìm trên phần đầu ngắn hơn 1 phần tử (`0..last-1`) cho đến khi chỉ còn 1 phần tử **(S16–S17)**.

Vì sao hồ sơ chi phí của Selection Sort hoàn toàn không phụ thuộc vào thứ tự ban đầu của dữ liệu **(S20–S23)**?

- Tìm giá trị lớn nhất trên đoạn `0..last` không thể dừng sớm: lượt 1 luôn cần $N - 1$ phép so sánh, lượt 2 cần $N - 2$, ..., lượt cuối cần $1$, nên **luôn luôn** tốn $N(N - 1)/2$ phép so sánh — kể cả khi mảng đã sắp xếp sẵn **(S20, S23)**!
- Ngược lại, Selection Sort chỉ hoán đổi **tối đa một lần mỗi lượt**, tức tổng cộng tối đa $N - 1$ lần hoán đổi **(S21)**. Dùng một biến tạm, mỗi lần hoán đổi tốn 3 phép gán (3 lần di chuyển dữ liệu), nên tối đa chỉ có $3(N - 1)$ lần di chuyển — strictly $O(N)$ **(S21, S24)**! Cộng số phép so sánh và số lần gán tối đa ta được **(S22)**:

$$T_{\text{sel}}(N) = \frac{N(N-1)}{2} + 3(N-1) = \frac{1}{2}N^2 + \frac{5}{2}N - 3 = O(N^2)$$

Hãy lần vết Selection Sort (chọn lớn nhất đưa về cuối) trên `{29, 10, 14, 37, 13, 12, 30, 20}` **(S18)**:

| Lượt | Đoạn chưa sắp (`0..last`) | Giá trị & chỉ số lớn nhất | Thao tác | Mảng sau lượt (chưa sắp \| đuôi đã sắp) | Phép so sánh |
| --- | --- | --- | --- | --- | --- |
| Ban đầu | `0..7` | — | — | `[29, 10, 14, 37, 13, 12, 30, 20]` | 0 |
| 1 | `0..7` | `37` (chỉ số 3) | đổi 3 & 7 | `[29, 10, 14, 20, 13, 12, 30 \| 37]` | 7 |
| 2 | `0..6` | `30` (chỉ số 6) | đã ở chỉ số 6 | `[29, 10, 14, 20, 13, 12 \| 30, 37]` | 6 |
| 3 | `0..5` | `29` (chỉ số 0) | đổi 0 & 5 | `[12, 10, 14, 20, 13 \| 29, 30, 37]` | 5 |
| 4 | `0..4` | `20` (chỉ số 3) | đổi 3 & 4 | `[12, 10, 14, 13 \| 20, 29, 30, 37]` | 4 |
| 5 | `0..3` | `14` (chỉ số 2) | đổi 2 & 3 | `[12, 10, 13 \| 14, 20, 29, 30, 37]` | 3 |
| 6 | `0..2` | `13` (chỉ số 2) | đã ở chỉ số 2 | `[12, 10 \| 13, 14, 20, 29, 30, 37]` | 2 |
| 7 | `0..1` | `12` (chỉ số 0) | đổi 0 & 1 | `[10 \| 12, 13, 14, 20, 29, 30, 37]` | 1 |
| **Tổng** | — | — | **5 lần đổi** (15 lượt ghi) | **Đã sắp xếp** | **28** |

> [!note] Supplementary — Vì sao Selection Sort trên mảng không ổn định
> Selection Sort tại chỗ (in-place) chuẩn **không ổn định** vì một lần hoán đổi khoảng cách xa có thể nhảy cóc một khóa bằng nhau qua đầu một khóa bằng nhau khác. Xét `[5a, 5b, 4]` với chọn lớn nhất đưa về cuối (`if (a[j] > a[max_idx])`): Lượt 1 ghi nhận `max_idx = 0` (`5a`), hoán đổi chỉ số `0` với chỉ số `2` (`4`) thành `[4, 5b, 5a]` — lúc này `5b` lại đứng trước `5a`. (Tương tự, chọn nhỏ nhất đưa về đầu biến `[5a, 5b, 2]` thành `[2, 5b, 5a]`.)

### 2.3 Bubble Sort (Exchange Sort): hoán đổi kề nhau và dừng sớm

**Bubble Sort** (còn gọi là **Exchange Sort**) duyệt qua các cặp phần tử liền kề `(a[j], a[j+1])` và hoán đổi nếu chúng sai thứ tự **(S25–S26)**. Sau lượt 1, phần tử lớn nhất đã "nổi bọt" (hoặc chìm) về đúng vị trí cuối (`a[N-1]`), nên lượt 2 dừng sớm hơn một phần tử, tiếp tục tối đa $N - 1$ lượt **(S27, S29)**.

Việc thêm **cờ dừng sớm** (`swapped`) thay đổi hẳn trường hợp tốt nhất **(S28, S32)**:

- **Trường hợp tốt nhất (đã sắp xếp sẵn):** Lượt 1 so sánh đủ $N - 1$ cặp kề nhau, thực hiện **0 lần hoán đổi**, thấy `swapped == false` và dừng ngay ở $O(N)$ **(S28, S32)**.
- **Trường hợp xấu nhất (xếp ngược hoàn toàn):** Lượt 1 làm $N - 1$ phép so sánh và $N - 1$ lần hoán đổi, lượt 2 làm $N - 2$ phép so sánh và $N - 2$ lần hoán đổi, ..., tổng cộng $N(N-1)/2$ phép so sánh **và** $N(N-1)/2$ lần hoán đổi **(S30–S31)**. Vì mỗi lần hoán đổi tốn 3 phép gán, tổng số phép so sánh cộng di chuyển dữ liệu đạt **(S30)**:

$$T_{\text{bub,worst}}(N) = \frac{N(N-1)}{2} + 3 \cdot \frac{N(N-1)}{2} = 2N(N-1) = 2N^2 - 2N = O(N^2)$$

> [!note] Supplementary — Giải mã công thức `N*(N-1)/2*4` trên slide (S30)
> Slide 30 viết `N*(N-1)/2*4` (`= 2N*N - 2*N`) khi cộng gộp phép so sánh và di chuyển. Thừa số `4` đó chính là **1 phép so sánh + 3 phép gán cho mỗi cặp liền kề sai thứ tự** trong trường hợp xấu nhất ($1 + 3 = 4$). Khác với Selection Sort ($O(N)$ di chuyển) hay Insertion Sort (chỉ 1 phép dịch cho mỗi phần tử lùi qua), Bubble Sort phải trả tới 3 phép gán *cho từng bước trượt kề nhau*, khiến nó ghi bộ nhớ nhiều gấp $3\times$ Insertion Sort trên mảng xếp ngược **(S31, S33)**.

Hãy lần vết Bubble Sort có dừng sớm trên `{29, 10, 14, 37, 13, 12, 30, 20}` **(S28)**:

| Lượt | Các cặp kề được kiểm | Trạng thái mảng sau lượt (chưa sắp \| đuôi đã nổi) | Phép so sánh | Hoán đổi |
| --- | --- | --- | --- | --- |
| Ban đầu | — | `[29, 10, 14, 37, 13, 12, 30, 20]` | 0 | 0 |
| 1 | cặp `0..6` | `[10, 14, 29, 13, 12, 30, 20 \| 37]` | 7 | 6 |
| 2 | cặp `0..5` | `[10, 14, 13, 12, 29, 20 \| 30, 37]` | 6 | 3 |
| 3 | cặp `0..4` | `[10, 13, 12, 14, 20 \| 29, 30, 37]` | 5 | 3 |
| 4 | cặp `0..3` | `[10, 12, 13, 14 \| 20, 29, 30, 37]` | 4 | 1 |
| 5 | cặp `0..2` | `[10, 12, 13, 14, 20, 29, 30, 37]` (`swapped=false`) | 3 | 0 |
| **Tổng** | — | **Dừng sớm sau lượt 5** | **25** | **13** (39 lượt ghi) |

### 2.4 So sánh ba thuật toán bậc hai

| Thuật toán | So sánh tốt nhất | So sánh xấu nhất | Di chuyển xấu nhất (mảng) | Ổn định? | Khi nào thắng trong nhóm $O(N^2)$ |
| --- | --- | --- | --- | --- | --- |
| **Insertion Sort** | $N - 1$ ($O(N)$) | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $\frac{N(N-1)}{2}$ lần dịch ($O(N^2)$) | Có | Mảng nhỏ ($N < 50$) hoặc gần sắp xếp; hệ số hằng cực nhỏ |
| **Selection Sort** | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $3(N-1)$ phép gán ($O(N)$) | Không | Bản ghi `struct` lớn mà chi phí ghi/hoán đổi đắt hơn so sánh khóa |
| **Bubble Sort** (dừng sớm) | $N - 1$ ($O(N)$) | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $\frac{3N(N-1)}{2}$ phép gán ($O(N^2)$) | Có | Ví dụ minh họa nhập môn; hiếm khi nhanh hơn Insertion Sort |

<details>
<summary>Tự kiểm tra — Trên mảng xếp ngược [37, 30, 29, 20, 14, 13, 12, 10], thuật toán nào ghi vào mảng ít lần nhất và hết bao nhiêu lần?</summary>

**Selection Sort** ghi ít nhất: với `last` đi từ `7` về `1`, nó chỉ hoán đổi `(37,10)`, `(30,12)`, `(29,13)` và `(20,14)` — đúng **4 lần đổi khác chỗ = 12 lượt ghi** (hoặc tối đa $3 \times 7 = 21$ nếu vẫn tự hoán đổi tại chỗ). Ngược lại, Insertion Sort cần 28 lần dịch + 14 lần lưu/đặt `key` = **42 lượt ghi**, còn Bubble Sort cần 28 lần hoán đổi $\times 3 =$ **84 lượt ghi**, dù cả ba đều thực hiện **28 phép so sánh**!

</details>

## 3. Shell Sort: phá vỡ nút thắt dịch chuyển từng bước

*Lý thuyết — S33–S36*

### 3.1 Bước nhảy giảm dần và vì sao lũy thừa của 2 kém hiệu quả

Hãy nhìn lý do khiến cả ba thuật toán bậc hai đều hụt hơi trên mảng lớn **(S33)**:

- Selection Sort di chuyển phần tử rất tiết kiệm ($O(N)$), nhưng luôn làm $O(N^2)$ phép so sánh thừa.
- Insertion Sort đạt $O(N)$ khi dữ liệu gần có thứ tự, nhưng chỉ dịch các phần tử lệch chỗ **từng 1 ô một** — nên một khóa nhỏ nằm ở cuối dãy phải đi bộ từng bước về đầu **(S10, S33)**.
- Bubble Sort chịu cả $O(N^2)$ phép so sánh lẫn mật độ hoán đổi kề nhau rất cao **(S33)**.

**Shell Sort** (sắp xếp theo bước nhảy giảm dần, Donald Shell, 1959) xử lý trực tiếp nút thắt dịch từng bước của Insertion Sort **(S34)**. Thay vì so sánh ngay các phần tử kề nhau ($h = 1$), nó chọn một dãy **bước nhảy (increments/gaps)** giảm dần $h_1 > h_2 > \dots > h_k = 1$. Với mỗi bước nhảy $h$, thuật toán chạy Insertion Sort độc lập trên $h$ dãy con xen kẽ `(0, h, 2h, ...)`, `(1, h+1, 2h+1, ...)`... **(S34)**. Những bước nhảy lớn ban đầu cho phép các giá trị nhỏ nằm cuối mảng nhảy vọt hàng chục vị trí chỉ sau một lần chép; đến khi chạy **bước nhảy cuối bắt buộc $h = 1$** **(S36)**, mảng đã gần như có thứ tự nên Insertion Sort thông thường hoàn tất rất nhanh!

Vì sao cần **tránh dãy bước nhảy là lũy thừa của 2** như `(8, 4, 2, 1)` **(S35)**?

Giả sử bạn chọn `8, 4, 2, 1`. Trong suốt các lượt $h = 8$, $h = 4$ và $h = 2$, mọi bước nhảy đều là số chẵn! Do đó:
- Các chỉ số chẵn `{0, 2, 4, 6, ...}` **chỉ bao giờ so sánh với chỉ số chẵn**.
- Các chỉ số lẻ `{1, 3, 5, 7, ...}` **chỉ bao giờ so sánh với chỉ số lẻ**.

Nếu tất cả các số nhỏ vô tình nằm ở chỉ số lẻ còn tất cả các số lớn nằm ở chỉ số chẵn, ba lượt `8`, `4`, `2` không hề so sánh một số nhỏ nào với một số lớn nào! Hai nửa chẵn-lẻ bị cô lập hoàn toàn cho tới lượt cuối $h = 1$, đẩy toàn bộ gánh nặng trộn hai nửa lên Insertion Sort thường **(S35)**. Việc chọn các bước nhảy **không là bội của nhau** (tốt nhất là nguyên tố cùng nhau, chẳng hạn `(5, 3, 1)` hoặc các dãy Knuth/Hibbard/Ciura) giúp các nhóm chỉ số trộn chéo qua từng lượt để mang lại thông tin thứ tự mới trước khi về $h = 1$ **(S35)**.

### 3.2 Theo dõi ví dụ 12 phần tử trên slide với bước nhảy (5, 3, 1)

Bài giảng mở rộng mảng 8 phần tử trước đó lên 12 phần tử và áp dụng dãy bước nhảy **`5`, `3`, `1`** **(S36)**:

$$[29,\; 10,\; 14,\; 37,\; 13,\; 12,\; 30,\; 20,\; 50,\; 5,\; 75,\; 11] \qquad (N = 12)$$

Hãy lần vết từng lượt bước nhảy bằng cách gom các chỉ số theo đồng dư modulo $h$:

1. **Bước nhảy $h = 5$ (năm dãy con xen kẽ):**
   - Chỉ số `0, 5, 10`: `[29, 12, 75]` $\to$ `[12, 29, 75]`
   - Chỉ số `1, 6, 11`: `[10, 30, 11]` $\to$ `[10, 11, 30]`
   - Chỉ số `2, 7`: `[14, 20]` $\to$ `[14, 20]`
   - Chỉ số `3, 8`: `[37, 50]` $\to$ `[37, 50]`
   - Chỉ số `4, 9`: `[13, 5]` $\to$ `[5, 13]`
   - **Mảng sau $h = 5$:** `[12, 10, 14, 37, 5, 29, 11, 20, 50, 13, 75, 30]`
   - Để ý `5` nhảy 5 ô (chỉ số `9` $\to$ `4`), `12` nhảy 5 ô (`5` $\to$ `0`) và `11` nhảy 5 ô (`11` $\to$ `6`) chỉ qua một phép so sánh mỗi phần tử!

2. **Bước nhảy $h = 3$ (ba dãy con xen kẽ trên mảng đã 5-sort):**
   - Chỉ số `0, 3, 6, 9`: `[12, 37, 11, 13]` $\to$ `[11, 12, 13, 37]`
   - Chỉ số `1, 4, 7, 10`: `[10, 5, 20, 75]` $\to$ `[5, 10, 20, 75]`
   - Chỉ số `2, 5, 8, 11`: `[14, 29, 50, 30]` $\to$ `[14, 29, 30, 50]`
   - **Mảng sau $h = 3$:** `[11, 5, 14, 12, 10, 29, 13, 20, 30, 37, 75, 50]`
   - Mọi phần tử giờ chỉ còn cách vị trí cuối cùng **tối đa 2 ô**!

3. **Bước nhảy $h = 1$ (Insertion Sort thường trên mảng đã 3-sort):**
   - `5` lùi 1 ô qua `11`; `12` lùi 1 ô qua `14`; `10` lùi 3 ô qua `14, 12, 11`; `13` lùi 2 ô qua `29, 14`; `20` lùi 1 ô qua `29`; `50` lùi 1 ô qua `75`.
   - **Mảng kết quả:** `[5, 10, 11, 12, 13, 14, 20, 29, 30, 37, 50, 75]`.

Ngay cả với chỉ $N = 12$ phần tử, Shell Sort đã giảm số lần dịch phần tử thực sự từ **31** (Insertion Sort thường) xuống còn **17**. Khi $N$ tăng lên 200 phần tử xếp ngược như phần C++17 ở Mục 5 kiểm chứng, Shell Sort cắt giảm số phép so sánh từ **19.900** xuống **1.381** và số lần dịch từ **19.900** xuống **450** — giảm $44\times$ số phép dịch!

<details>
<summary>Tự kiểm tra — Vì sao bước nhảy cuối của Shell Sort luôn phải bằng 1, và điều gì xảy ra nếu dừng ở h = 2?</summary>

Một lượt với bước nhảy $h > 1$ chỉ đảm bảo mọi dãy con cách đều $h$ ô đều tăng dần (`a[i] <= a[i + h]`), hoàn toàn không ràng buộc các phần tử kề nhau `a[i]` và `a[i + 1]`. Chẳng hạn dừng sau `h = 3` ở trên để lại `[11, 5, 14, 12, 10, ...]`, trong đó `11 > 5` và `14 > 12`. Lượt cuối $h = 1$ là bước bắt buộc để hợp nhất toàn mảng thành một dãy sắp xếp toàn cục **(S36)**.

</details>

## 4. Radix Sort: sắp xếp không cần so sánh khóa

*Lý thuyết — S37–S44*

### 4.1 Từ bộ bài tây đến các ngăn chứa (bucket) theo chữ số LSD

Mọi thuật toán sắp xếp dựa trên so sánh khóa đều bị chặn dưới bởi $\Omega(N \log N)$ phép so sánh trong trường hợp xấu nhất (sẽ chứng minh ở bài sau). **Radix Sort** vượt qua rào cản đó bằng cách hoàn toàn không so sánh hai khóa với nhau **(S43)**! Thay vào đó, nó xem mỗi khóa như một chuỗi gồm $d$ chữ số hoặc ký tự trong cơ số (radix) $b$, rồi lần lượt phân phối phần tử vào $b$ **ngăn chứa (buckets)** **(S37–S39)**.

Hãy xét ví dụ chia bài tây hai lượt của bài giảng **(S37–S38)**:

1. **Lượt 1 (tiêu chí ít quan trọng hơn — giá trị lá bài):** Chia bài vào **13 nhóm giá trị** theo thứ tự `2, 3, ..., 10, J, Q, K, A`, rồi úp các nhóm chồng lên nhau sao cho nhóm `2` ở trên cùng và nhóm `A` ở dưới cùng **(S37)**.
2. **Lượt 2 (tiêu chí quan trọng nhất — chất bài):** Nhặt bộ bài từ trên xuống dưới và chia vào **4 nhóm chất** (`nhép`, `rô`, `cơ`, `bích`), đặt mỗi lá mới **vào cuối** nhóm chất tương ứng để giữ nguyên thứ tự giá trị đã tạo ở Lượt 1 **(S38)**.

Gộp 4 chồng bài chất lại sẽ cho một bộ bài hoàn toàn có thứ tự! Chú ý hai quy tắc thiết kế then chốt:
- Ta duyệt các vị trí từ **Ít quan trọng nhất (LSD — Least Significant Digit)** đến **Quan trọng nhất (MSD — Most Significant Digit)** **(S37–S39)**.
- Mỗi lượt gom ngăn chứa **bắt buộc phải ổn định** (hàng đợi FIFO — vào trước ra trước), bảo toàn thứ tự tương đối mà các lượt trước đã thiết lập **(S40–S41)**.

### 4.2 Theo dõi ví dụ 10 chuỗi trên slide và vai trò của tính ổn định

Hãy lần vết LSD Radix Sort trên 10 chuỗi 3 chữ cái in hoa của bài giảng ($N = 10$, độ dài $d = 3$, cơ số $b = 26$) **(S39–S42)**:

`ABC, XYZ, BWZ, AAC, RLT, JBX, RDT, KLT, AEO, TLJ`

```mermaid
flowchart TD
  Init["Init: ABC, XYZ, BWZ, AAC, RLT, JBX, RDT, KLT, AEO, TLJ"] --> P2["Pass 1 - Pos 2 (6 buckets): C, J, O, T, X, Z"]
  P2 --> R2["After Pos 2: ABC, AAC, TLJ, AEO, RLT, RDT, KLT, JBX, XYZ, BWZ"]
  R2 --> P1["Pass 2 - Pos 1 (7 buckets): A, B, D, E, L, W, Y"]
  P1 --> R1["After Pos 1: AAC, ABC, JBX, RDT, AEO, TLJ, RLT, KLT, BWZ, XYZ"]
  R1 --> P0["Pass 3 - Pos 0 (7 buckets): A, B, J, K, R, T, X"]
  P0 --> R0["Sorted: AAC, ABC, AEO, BWZ, JBX, KLT, RDT, RLT, TLJ, XYZ"]
```

Hãy đọc kỹ từng lượt và kiểm tra vì sao tính ổn định là bất biến bắt buộc ở mọi bước:

1. **Lượt 1 — Chữ cái ngoài cùng bên phải (chỉ số 2, LSD) (S39–S40):**
   Có sáu chữ cái kết thúc khác nhau (`C, J, O, T, X, Z`), tạo thành **6 ngăn chứa không rỗng** **(S39)**:
   - `C`: `ABC, AAC`
   - `J`: `TLJ`
   - `O`: `AEO`
   - `T`: `RLT, RDT, KLT`
   - `X`: `JBX`
   - `Z`: `XYZ, BWZ`
   - **Danh sách gộp lại:** `ABC, AAC, TLJ, AEO, RLT, RDT, KLT, JBX, XYZ, BWZ` **(S40)**

2. **Lượt 2 — Chữ cái ở giữa (chỉ số 1) (S41):**
   Duyệt kết quả Lượt 1 từ trái sang phải và nối từng chuỗi vào cuối ngăn chứa ứng với chữ cái giữa (`A, B, D, E, L, W, Y` — 7 ngăn không rỗng):
   - `A`: `AAC`
   - `B`: `ABC, JBX` (`ABC` đứng trước `JBX` ở Lượt 1 nên `ABC` vẫn đứng trước!)
   - `D`: `RDT`
   - `E`: `AEO`
   - `L`: `TLJ, RLT, KLT` (chú ý `TLJ` kết thúc bằng `J` còn `RLT, KLT` kết thúc bằng `T`, nên Lượt 1 đã đặt `TLJ` trước `RLT, KLT`, và tính ổn định giữ nguyên thứ tự hậu tố `TLJ, RLT, KLT`!)
   - `W`: `BWZ`
   - `Y`: `XYZ`
   - **Danh sách gộp lại:** `AAC, ABC, JBX, RDT, AEO, TLJ, RLT, KLT, BWZ, XYZ` **(S41)**

3. **Lượt 3 — Chữ cái đầu tiên (chỉ số 0, MSD) (S42):**
   Duyệt kết quả Lượt 2 từ trái sang phải và gom theo chữ cái đầu (`A, B, J, K, R, T, X`):
   - `A`: `AAC, ABC, AEO` (đã có thứ tự `AA < AB < AE` từ Lượt 2!)
   - `B`: `BWZ`
   - `J`: `JBX`
   - `K`: `KLT`
   - `R`: `RDT, RLT` (đã có thứ tự `RD < RL` từ Lượt 2!)
   - `T`: `TLJ`
   - `X`: `XYZ`
   - **Danh sách kết quả cuối:** `AAC, ABC, AEO, BWZ, JBX, KLT, RDT, RLT, TLJ, XYZ` **(S42)**

Khi các chuỗi có **độ dài khác nhau** (ví dụ `"A"` và `"AB"`), ta coi các chuỗi ngắn được **đệm thêm khoảng trắng (blank) ở bên phải** (với quy ước khoảng trắng đứng trước `'A'`) để mọi khóa đều có cùng độ rộng $d$ **(S42)**.

<details>
<summary>Tự kiểm tra — Điều gì bị hỏng nếu Lượt 2 dùng ngăn xếp LIFO (vào sau ra trước) thay cho hàng đợi FIFO?</summary>

Giả sử Lượt 2 đẩy vào ngăn xếp LIFO ở ngăn `'L'`: `TLJ`, rồi `RLT`, rồi `KLT` sẽ bị lấy ra đảo ngược thành `KLT, RLT, TLJ`. Quan trọng hơn, ở Lượt 3 với ngăn `'A'`, nếu Lượt 3 lấy ra theo LIFO thì `AAC, ABC, AEO` bị đảo thành `AEO, ABC, AAC` — hoàn toàn sai thứ tự! Tính ổn định (thứ tự FIFO trong mỗi ngăn) là bất biến giữ thứ tự các chữ số thấp xuyên suốt các lượt chữ số cao hơn **(S40–S41)**.

</details>

### 4.3 Độ phức tạp, cấu trúc dữ liệu và giới hạn áp dụng

Mỗi lượt trong số $d$ lượt thực hiện $N$ lần di chuyển để phân vào $b$ ngăn chứa, duyệt qua tất cả $b$ ngăn, rồi thực hiện $N$ lần di chuyển để gom lại thành một dãy **(S43)**:

$$T_{\text{radix}}(N, d, b) = \Theta\bigl(d(N + b)\bigr)$$

Từ công thức này rút ra ba hệ quả quan trọng **(S43–S44)**:

1. **Không có phép so sánh khóa:** Radix Sort đạt độ phức tạp tuyến tính $O(N)$ bất cứ khi nào độ dài khóa $d$ và cơ số $b$ là hằng số cố định (ví dụ số nguyên 32-bit tách thành bốn byte 8-bit có $d = 4$, $b = 256$) **(S43)**.
2. **Thời gian chạy không phụ thuộc dữ liệu đầu vào:** Trường hợp tốt nhất, trung bình và xấu nhất đều làm đúng $2 \cdot d \cdot N$ lần di chuyển phần tử và $d \cdot b$ lượt quét ngăn **(S44)**.
3. **Vì sao danh sách liên kết phù hợp với Radix Sort hơn mảng tĩnh:** Nếu mỗi ngăn trong số $b$ ngăn dùng một mảng kích thước cố định, mỗi ngăn phải cấp phát đủ chỗ cho cả $N$ phần tử phòng trường hợp xấu nhất (tất cả $N$ khóa có cùng chữ số), làm tốn tới $O(b \cdot N)$ bộ nhớ phụ **(S44)**! Dùng **hàng đợi danh sách liên kết** (con trỏ đầu + đuôi) cho mỗi ngăn hoặc mảng chỉ số đếm (counting-sort offset) giúp tránh lãng phí $O(b \cdot N)$ bộ nhớ **(S44)**.

> [!note] Supplementary — Khi nào Radix Sort không còn là $O(N)$
> Nếu khóa là các chuỗi có độ dài tùy ý tăng theo $N$ (ví dụ $d = \Omega(\log N)$ đối với tập khóa phân biệt độ dài không giới hạn, hoặc các URL rất dài), thì $O(d(N + b))$ không còn là $O(N)$ thuần túy và việc đệm khoảng trắng bên phải gây lãng phí thời gian trên các vị trí trống. Ngoài ra, Radix Sort đòi hỏi khóa tách được theo vị trí chữ số/ký tự — nó không sắp được các đối tượng trừu tượng chỉ cung cấp hàm so sánh `operator<`.

## 5. Thực hành — Chương trình C++17 kiểm chứng và đếm chi phí

*Nguồn thực hành — Các ví dụ lần vết trên slide (S9, S18, S28, S36, S39–S42) được kiểm chứng bằng C++17*

Trước khi xem kết quả chạy, hãy dự đoán hai điểm sau:
1. Trên mảng 12 phần tử của Shell Sort, Shell Sort (`5, 3, 1`) hay Insertion Sort thường có số **lần dịch phần tử (shifts)** ít hơn?
2. Trên một mảng 200 phần tử xếp ngược, Shell Sort giảm số lần dịch khoảng bao nhiêu lần so với Insertion Sort?

Chương trình C++17 độc lập dưới đây chạy Insertion Sort, Selection Sort, Bubble Sort, Shell Sort và LSD Radix Sort trên đúng bộ dữ liệu của slide, kèm một phép thử $N = 200$ xếp ngược để so sánh Shell Sort với Insertion Sort. Mã nguồn biên dịch sạch với `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`.

```cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Metrics {
    long long comparisons = 0;
    long long shifts_or_swaps = 0; // element shifts (Insertion/Shell) or swaps (Selection/Bubble)
    long long writes = 0;          // total array/temp element assignments
};

void print_ints(const std::vector<int>& a, const std::string& label) {
    std::cout << label << ": [";
    for (std::size_t i = 0; i < a.size(); ++i) {
        std::cout << a[i] << (i + 1 < a.size() ? ", " : "");
    }
    std::cout << "]\n";
}

Metrics insertion_sort(std::vector<int> a, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Insertion init  ");
    for (int i = 1; i < n; ++i) {
        int key = a[i];
        ++m.writes;
        int j = i - 1;
        while (j >= 0) {
            ++m.comparisons;
            if (a[j] > key) {
                a[j + 1] = a[j];
                ++m.shifts_or_swaps;
                ++m.writes;
                --j;
            } else {
                break;
            }
        }
        a[j + 1] = key;
        ++m.writes;
        if (verbose) print_ints(a, "Insertion pass " + std::to_string(i));
    }
    return m;
}

Metrics selection_sort(std::vector<int> a, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Selection init  ");
    for (int last = n - 1; last >= 1; --last) {
        int max_idx = 0;
        for (int j = 1; j <= last; ++j) {
            ++m.comparisons;
            if (a[j] > a[max_idx]) {
                max_idx = j;
            }
        }
        if (max_idx != last) {
            std::swap(a[max_idx], a[last]);
            ++m.shifts_or_swaps;
            m.writes += 3;
        }
        if (verbose) print_ints(a, "Selection pass " + std::to_string(n - last));
    }
    return m;
}

Metrics bubble_sort(std::vector<int> a, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Bubble init     ");
    for (int pass = 0; pass < n - 1; ++pass) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - pass; ++j) {
            ++m.comparisons;
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                ++m.shifts_or_swaps;
                m.writes += 3;
                swapped = true;
            }
        }
        if (verbose) print_ints(a, "Bubble pass " + std::to_string(pass + 1) + "   ");
        if (!swapped) break;
    }
    return m;
}

Metrics shell_sort(std::vector<int> a, const std::vector<int>& gaps, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Shell init ");
    for (int gap : gaps) {
        for (int i = gap; i < n; ++i) {
            int key = a[i];
            ++m.writes;
            int j = i - gap;
            while (j >= 0) {
                ++m.comparisons;
                if (a[j] > key) {
                    a[j + gap] = a[j];
                    ++m.shifts_or_swaps;
                    ++m.writes;
                    j -= gap;
                } else {
                    break;
                }
            }
            a[j + gap] = key;
            ++m.writes;
        }
        if (verbose) print_ints(a, "Shell gap " + std::to_string(gap));
    }
    return m;
}

long long radix_sort_lsd(std::vector<std::string> a, bool verbose) {
    if (a.empty()) return 0;
    const int d = static_cast<int>(a[0].size());
    long long moves = 0;
    for (int pos = d - 1; pos >= 0; --pos) {
        std::vector<std::vector<std::string>> buckets(26);
        int used = 0;
        for (const std::string& s : a) {
            int b = s[pos] - 'A';
            if (buckets[b].empty()) ++used;
            buckets[b].push_back(s);
            ++moves;
        }
        std::size_t idx = 0;
        for (int b = 0; b < 26; ++b) {
            for (const std::string& s : buckets[b]) {
                a[idx++] = s;
                ++moves;
            }
        }
        if (verbose) {
            std::cout << "Radix pos " << pos << " (" << used << " buckets): ";
            for (std::size_t i = 0; i < a.size(); ++i) {
                std::cout << a[i] << (i + 1 < a.size() ? ", " : "");
            }
            std::cout << "\n";
        }
    }
    return moves;
}

int main() {
    const std::vector<int> slide8 = {29, 10, 14, 37, 13, 12, 30, 20};
    auto m_ins = insertion_sort(slide8, true);
    std::cout << "Insertion summary: cmp=" << m_ins.comparisons
              << ", shifts=" << m_ins.shifts_or_swaps << ", writes=" << m_ins.writes << "\n\n";

    auto m_sel = selection_sort(slide8, true);
    std::cout << "Selection summary: cmp=" << m_sel.comparisons
              << ", swaps=" << m_sel.shifts_or_swaps << ", writes=" << m_sel.writes << "\n\n";

    auto m_bub = bubble_sort(slide8, true);
    std::cout << "Bubble summary   : cmp=" << m_bub.comparisons
              << ", swaps=" << m_bub.shifts_or_swaps << ", writes=" << m_bub.writes << "\n\n";

    const std::vector<int> slide12 = {29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11};
    auto m_sh = shell_sort(slide12, {5, 3, 1}, true);
    auto m_in12 = insertion_sort(slide12, false);
    std::cout << "Shell (12 items) : cmp=" << m_sh.comparisons
              << ", shifts=" << m_sh.shifts_or_swaps << ", writes=" << m_sh.writes << "\n";
    std::cout << "Insert (12 items): cmp=" << m_in12.comparisons
              << ", shifts=" << m_in12.shifts_or_swaps << ", writes=" << m_in12.writes << "\n\n";

    std::vector<int> rev200(200);
    for (int i = 0; i < 200; ++i) rev200[i] = 200 - i;
    auto sh200 = shell_sort(rev200, {79, 29, 11, 5, 3, 1}, false);
    auto in200 = insertion_sort(rev200, false);
    std::cout << "Reversed N=200 Shell : cmp=" << sh200.comparisons
              << ", shifts=" << sh200.shifts_or_swaps << "\n";
    std::cout << "Reversed N=200 Insert: cmp=" << in200.comparisons
              << ", shifts=" << in200.shifts_or_swaps << "\n\n";

    const std::vector<std::string> slide_strs = {
        "ABC", "XYZ", "BWZ", "AAC", "RLT", "JBX", "RDT", "KLT", "AEO", "TLJ"
    };
    long long r_moves = radix_sort_lsd(slide_strs, true);
    std::cout << "Radix summary: cmp=0, moves=" << r_moves << "\n";
    return 0;
}

/* Verified stdout (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Insertion init  : [29, 10, 14, 37, 13, 12, 30, 20]
Insertion pass 1: [10, 29, 14, 37, 13, 12, 30, 20]
Insertion pass 2: [10, 14, 29, 37, 13, 12, 30, 20]
Insertion pass 3: [10, 14, 29, 37, 13, 12, 30, 20]
Insertion pass 4: [10, 13, 14, 29, 37, 12, 30, 20]
Insertion pass 5: [10, 12, 13, 14, 29, 37, 30, 20]
Insertion pass 6: [10, 12, 13, 14, 29, 30, 37, 20]
Insertion pass 7: [10, 12, 13, 14, 20, 29, 30, 37]
Insertion summary: cmp=19, shifts=13, writes=27

Selection init  : [29, 10, 14, 37, 13, 12, 30, 20]
Selection pass 1: [29, 10, 14, 20, 13, 12, 30, 37]
Selection pass 2: [29, 10, 14, 20, 13, 12, 30, 37]
Selection pass 3: [12, 10, 14, 20, 13, 29, 30, 37]
Selection pass 4: [12, 10, 14, 13, 20, 29, 30, 37]
Selection pass 5: [12, 10, 13, 14, 20, 29, 30, 37]
Selection pass 6: [12, 10, 13, 14, 20, 29, 30, 37]
Selection pass 7: [10, 12, 13, 14, 20, 29, 30, 37]
Selection summary: cmp=28, swaps=5, writes=15

Bubble init     : [29, 10, 14, 37, 13, 12, 30, 20]
Bubble pass 1   : [10, 14, 29, 13, 12, 30, 20, 37]
Bubble pass 2   : [10, 14, 13, 12, 29, 20, 30, 37]
Bubble pass 3   : [10, 13, 12, 14, 20, 29, 30, 37]
Bubble pass 4   : [10, 12, 13, 14, 20, 29, 30, 37]
Bubble pass 5   : [10, 12, 13, 14, 20, 29, 30, 37]
Bubble summary   : cmp=25, swaps=13, writes=39

Shell init : [29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11]
Shell gap 5: [12, 10, 14, 37, 5, 29, 11, 20, 50, 13, 75, 30]
Shell gap 3: [11, 5, 14, 12, 10, 29, 13, 20, 30, 37, 75, 50]
Shell gap 1: [5, 10, 11, 12, 13, 14, 20, 29, 30, 37, 50, 75]
Shell (12 items) : cmp=39, shifts=17, writes=71
Insert (12 items): cmp=40, shifts=31, writes=53

Reversed N=200 Shell : cmp=1381, shifts=450
Reversed N=200 Insert: cmp=19900, shifts=19900

Radix pos 2 (6 buckets): ABC, AAC, TLJ, AEO, RLT, RDT, KLT, JBX, XYZ, BWZ
Radix pos 1 (7 buckets): AAC, ABC, JBX, RDT, AEO, TLJ, RLT, KLT, BWZ, XYZ
Radix pos 0 (7 buckets): AAC, ABC, AEO, BWZ, JBX, KLT, RDT, RLT, TLJ, XYZ
Radix summary: cmp=0, moves=60
*/
```

Đối chiếu đầu ra thực tế với kết quả tính tay cho thấy hai điểm rất đáng chú ý:
- Với $N = 12$, Shell Sort giảm số lần dịch phần tử thực sự xuống gần một nửa (**17 so với 31**), dù thao tác lưu/khôi phục biến `key` qua ba vòng lặp bước nhảy làm tổng số `writes` nhỉnh hơn (**71 so với 53**). Điều này xác nhận **(S14)**: với mảng rất nhỏ ($N < 50$), Insertion Sort thường đã đủ tốt, còn khi $N = 200$ phần tử xếp ngược, việc Shell Sort giảm từ **19.900** lần dịch xuống còn **450** lần dịch chứng minh sức mạnh áp đảo của bước nhảy giảm dần khi dữ liệu lớn lên.
- Mọi trạng thái mảng qua từng lượt trên `{29, 10, 14, 37, 13, 12, 30, 20}`, `{29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11}` và `{ABC, ..., TLJ}` đều khớp từng phần tử với phần lần vết bằng tay.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **Đánh đồng số phép so sánh với tổng chi phí** — Selection Sort và Insertion Sort đều có trường hợp xấu nhất $O(N^2)$, nhưng Selection Sort chỉ cần $O(N)$ lần di chuyển dữ liệu còn Insertion Sort cần $O(N^2)$ lần dịch; ngược lại, trên dữ liệu đã sắp xếp sẵn thì Selection Sort vẫn tốn $N(N - 1)/2$ phép so sánh trong khi Insertion Sort chỉ tốn $N - 1$ **(S14, S20–S24)**.
- **Nghĩ rằng Bubble Sort luôn luôn $O(N^2)$** — Nếu không có cờ dừng sớm, Bubble Sort luôn làm $N(N - 1)/2$ phép so sánh; nhưng khi thêm cờ `swapped`, đầu vào đã sắp xếp chỉ chạy 1 lượt ($N - 1$ phép so sánh, $O(N)$) **(S28, S32)**.
- **Ngộ nhận Selection Sort là thuật toán ổn định** — Các phép hoán đổi xa trên mảng có thể đưa một khóa bằng nhau vượt qua bản sao khác của nó (ví dụ `[5a, 5b, 4]` $\to$ `[4, 5b, 5a]`).
- **Chọn bước nhảy lũy thừa của 2 trong Shell Sort** — Dãy như `(8, 4, 2, 1)` tách riêng các chỉ số chẵn và lẻ cho đến tận lượt $h = 1$, làm mất phần lớn tác dụng tiền xử lý **(S35)**.
- **Chạy LSD Radix Sort thiếu tính ổn định (hoặc nghĩ nó luôn vượt $\Omega(N \log N)$ vô điều kiện)** — Gom ngăn chứa không ổn định làm hỏng thứ tự các chữ số thấp hơn, còn khóa có độ dài biến thiên với $d = \Omega(\log N)$ hoặc đối tượng chỉ có phép so sánh tổng quát sẽ nằm ngoài vùng $O(N)$ cố định của Radix Sort **(S40–S44)**.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Đo hiệu năng sắp xếp như thế nào? | Đếm riêng cả **số phép so sánh khóa** và **số lần di chuyển dữ liệu** | Luôn áp dụng; kích thước payload quyết định mức độ đắt đỏ của di chuyển |
| Khi nào nên ưu tiên **Insertion Sort**? | Ổn định, $O(N)$ tốt nhất nhờ quét phải-sang-trái, hằng số nhỏ | Mảng nhỏ ($N < 50$) hoặc dữ liệu gần như đã có thứ tự |
| Khi nào **Selection Sort** thắng Insertion Sort? | Luôn $O(N^2)$ so sánh, nhưng chỉ $O(N)$ hoán đổi ($3(N-1)$ lần ghi) | Các bản ghi `struct` lớn mà chi phí ghi/sao chép đắt hơn nhiều so với so sánh |
| Vì sao **Shell Sort** vượt các thuật toán bậc hai? | Sắp theo bước nhảy $h$ triệt tiêu nghịch thế xa trước lượt $h = 1$ | Mảng vừa và lớn với dãy bước nhảy không là bội của nhau, kết thúc bằng $1$ |
| Làm sao **LSD Radix Sort** chạy với 0 phép so sánh khóa? | Phân vào ngăn chứa ổn định từ LSD lên MSD trong thời gian $O(d(N+b))$ | Khóa chữ số/chuỗi độ dài cố định, cơ số $b$ nhỏ (dùng ngăn liên kết để tránh $O(bN)$) |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| **Sort key** | Trường cụ thể của bản ghi được dùng để xác định thứ tự (tách biệt với payload đi kèm) |
| **Internal vs. external sorting** | Sắp xếp toàn bộ trong RAM (mảng/LLL) so với xử lý tệp quá lớn qua đĩa |
| **Stability** | Tính chất giữ nguyên thứ tự tương đối ban đầu giữa các bản ghi có khóa bằng nhau |
| **Insertion Sort** | Thuật toán lặp mở rộng phần đầu đã sắp bằng cách dịch các phần tử lớn hơn sang phải 1 ô |
| **Selection Sort** | Thuật toán lặp tìm khóa lớn nhất (hoặc nhỏ nhất) và hoán đổi đúng 1 lần mỗi lượt |
| **Exchange (Bubble) Sort** | Thuật toán lặp so sánh và hoán đổi cặp kề nhau, có thể dừng sớm khi một lượt có 0 lần đổi |
| **Shell Sort** | Insertion Sort theo bước nhảy giảm dần không là bội của nhau và luôn kết thúc ở $h = 1$ |
| **LSD Radix Sort** | Sắp xếp không so sánh, gom ngăn ổn định từ vị trí ít quan trọng nhất đến quan trọng nhất |

## Câu hỏi ôn tập

1. Phân biệt **khóa sắp xếp (sort key)** với **dữ liệu đi kèm (payload)**, và phân biệt **sắp xếp nội bộ** với **sắp xếp ngoài**.
2. Vì sao Selection Sort có thể chạy nhanh hơn Insertion Sort trên mảng gồm 100 `struct` kích thước lớn dù Selection Sort thực hiện nhiều phép so sánh khóa hơn trên đầu vào thông thường?
3. Vì sao quét từ phải sang trái giúp Insertion Sort đạt $O(N)$ trên mảng đã sắp xếp sẵn, còn quét từ trái sang phải lại làm ngay cả mảng đã sắp xếp cũng tốn $O(N^2)$ phép so sánh?
4. Lần vết **Selection Sort (chọn lớn nhất đưa về cuối)** trên `[18, 42, 7, 42, 15]` (giữ phần tử lớn nhất đầu tiên khi dùng `>`). Thuật toán có bảo toàn thứ tự tương đối của hai số `42` không?
5. Lần vết **Bubble Sort (có cờ dừng sớm)** trên `[10, 20, 15, 30, 40]` và cho biết chính xác số lượt, số phép so sánh và số lần hoán đổi.
6. Tính chính xác số phép so sánh và số phép gán dữ liệu trong trường hợp xấu nhất của Bubble Sort trên mảng xếp ngược kích thước $N = 10$ theo công thức của bài giảng.
7. Giải thích vì sao dãy bước nhảy `(8, 4, 2, 1)` trong Shell Sort không trộn các phần tử ở chỉ số `0, 2, 4, 6` với `1, 3, 5, 7` trước lượt cuối, rồi lần vết `[40, 10, 30, 20, 50, 5]` với bước nhảy `(3, 1)`.
8. Lần vết **LSD Radix Sort** trên `[329, 457, 657, 839, 436, 720, 355]` qua đủ ba lượt chữ số (hàng đơn vị, hàng chục, hàng trăm).
9. Một lập trình viên cài đặt LSD Radix Sort cho $N = 10{,}000$ chuỗi 3 ký tự in hoa bằng 26 mảng tĩnh sức chứa $10{,}000$ thay vì hàng đợi danh sách liên kết. Cách đó cấp phát bao nhiêu ô nhớ cho các ngăn chứa và vì sao bài giảng cảnh báo tránh cách này?
10. Giả sử bạn cần sắp xếp 1.000.000 dấu thời gian 8 byte độ rộng cố định so với 1.000.000 bài tiểu luận độ dài thay đổi chỉ so sánh được qua một hàm từ điển tùy chỉnh. Bài toán nào phù hợp với Radix Sort và bài toán nào không?

<details>
<summary>Supplementary — đáp án gợi ý</summary>

1. **Khóa sắp xếp** là trường duy nhất dùng để so sánh thứ tự bản ghi (như mã số hay tên), còn **payload** là phần dữ liệu còn lại đi theo bản ghi đó **(S5)**. **Sắp xếp nội bộ** giữ toàn bộ dữ liệu trong RAM (mảng hoặc LLL); **sắp xếp ngoài** xử lý dữ liệu quá lớn qua tệp trên đĩa **(S4)**.
2. Selection Sort thực hiện tối đa $3(N - 1)$ phép gán `struct` ($O(N)$ lần di chuyển), trong khi Insertion Sort có thể dịch tới $N(N - 1)/2$ lần ($O(N^2)$ lần di chuyển). Khi `struct` lớn, chi phí sao chép byte lấn át chi phí so sánh khóa ngắn **(S18, S24)**.
3. Với cách quét phải-sang-trái (`j = i - 1` lùi xuống), trên mảng đã sắp xếp thì `a[i - 1] <= key` đúng ngay ở phép kiểm đầu tiên, dừng vòng lặp trong sau 1 lần so sánh mỗi lượt ($N - 1$ tổng cộng). Quét trái-sang-phải từ `0` phải đi qua cả $i$ phần tử nhỏ hơn trước khi biết `key` nằm cuối, cho $1 + 2 + \dots + (N-1) = O(N^2)$ phép so sánh **(S12)**.
4. Ký hiệu hai số `42` là `42a` (chỉ số 1) và `42b` (chỉ số 3). Ban đầu: `[18, 42a, 7, 42b, 15]`. Lượt 1 (`0..4`): `max_idx = 1` (`42a`, vì `42b > 42a` sai), đổi chỗ 1 & 4 $\to$ `[18, 15, 7, 42b | 42a]`. Lúc này `42b` đã nhảy lên trước `42a`! Lượt 2 (`0..3`): `42b` giữ nguyên ở 3. Lượt 3 (`0..2`): đổi `18` & `7` $\to$ `[7, 15 | 18, 42b, 42a]`. Lượt 4 (`0..1`): `15` giữ nguyên. Kết quả: `[7, 15, 18, 42b, 42a]` — không ổn định!
5. Ban đầu: `[10, 20, 15, 30, 40]`. Lượt 1 kiểm `(10,20)` giữ, `(20,15)` đổi $\to$ `[10,15,20,30,40]`, `(20,30)` giữ, `(30,40)` giữ: 4 phép so sánh, 1 lần đổi. Lượt 2 kiểm `(10,15)`, `(15,20)`, `(20,30)`: 3 phép so sánh, 0 lần đổi $\to$ dừng sớm! Tổng: **2 lượt, 7 phép so sánh, 1 lần hoán đổi**.
6. Số phép so sánh $= 10 \times 9 / 2 = 45$. Số lần hoán đổi $= 45$, suy ra số phép gán dữ liệu $= 3 \times 45 = 135$. Tổng phép so sánh + phép gán $= 2 \times 10 \times 9 = 180$ (khớp $2N^2 - 2N = 200 - 20 = 180$) **(S30)**.
7. Mọi bước nhảy trong `(8, 4, 2)` đều chẵn nên `j` và `j + h` luôn cùng tính chẵn lẻ (`chẵn + chẵn = chẵn`, `lẻ + chẵn = lẻ`); vị trí chẵn không bao giờ gặp vị trí lẻ trước $h = 1$ **(S35)**. Lần vết `[40, 10, 30, 20, 50, 5]` với `(3, 1)`: Bước `3` sắp `(0,3)=[40,20]->[20,40]`, `(1,4)=[10,50]->[10,50]`, `(2,5)=[30,5]->[5,30]`, được `[20, 10, 5, 40, 50, 30]`. Bước `1` chạy Insertion Sort ra `[5, 10, 20, 30, 40, 50]`.
8. Ban đầu: `329, 457, 657, 839, 436, 720, 355`. Lượt hàng đơn vị (`0, 5, 6, 7, 7, 9, 9`): `720, 355, 436, 457, 657, 329, 839`. Lượt hàng chục (`2, 2, 3, 3, 5, 5, 5`): `720, 329, 436, 839, 355, 457, 657`. Lượt hàng trăm (`3, 3, 4, 4, 6, 7, 8`): `329, 355, 436, 457, 657, 720, 839`.
9. Cách đó cấp phát $26 \times 10{,}000 = 260{,}000$ ô chuỗi ($O(b \cdot N)$), gấp gần $26\times$ kích thước đầu vào vì bất kỳ ngăn mảng nào cũng có thể phải chứa cả $N$ phần tử nếu toàn bộ khóa trùng chữ cái. Các ngăn danh sách liên kết chỉ cấp phát đúng $N$ nút trên toàn bộ các ngăn **(S44)**.
10. Dấu thời gian 8 byte độ rộng cố định rất hợp với LSD Radix Sort (ví dụ $d = 8$ lượt theo từng byte với $b = 256$, $O(N)$ không cần so sánh khóa). Các bài tiểu luận độ dài biến thiên dùng hàm so sánh tùy chỉnh không phù hợp: khóa không cố định độ rộng và không tách thành các chữ số vị trí cố định, nên phải dùng thuật toán so sánh như Mergesort hoặc Quicksort.

</details>

## Tài liệu tham khảo

- dbtien — *Data Structures: Iterative & Radix Sorting*, bài giảng nội bộ, slides 1–44.

[[vi/Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Trước · Đường đi ngắn nhất, Tính phẳng & Cặp ghép]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/mergesort-and-quicksort|Tiếp · Mergesort & Quicksort]]
