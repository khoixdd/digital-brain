---
title: "Bài 1 — Kiểu dữ liệu trừu tượng Bảng và Băm (Table ADT & Hashing)"
note_id: data-structures-and-algorithms-table-adt-and-hashing
lang: vi
type: article
description: "Mô hình hóa kiểu dữ liệu trừu tượng Bảng theo giá trị, so sánh cài đặt tuyến tính với bảng băm và xử lý đụng độ bằng dây chuyền liên kết và định địa chỉ mở."
subject: data-structures-and-algorithms
order: 1
tags: ["data-structures", "algorithms", "table-adt", "hashing", "collision-resolution", "lecture"]
sources:
  - "dbtien — Data Structures: Abstract Data Types & Hashing (local lecture, slides 1–61)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "c2793b56ad18"
---

> [!info] Cách đọc ghi chú này
> - **Lý thuyết & nguồn.** Dựa trên `dbtien — Data Structures: Abstract Data Types & Hashing (local lecture, slides 1–61)`. Các ký hiệu **(S14)** hay **(S45–S48)** chỉ số trang slide trong bộ bài giảng 61 trang đó.
> - **Thứ tự đọc.** Đây là Bài 1 của môn Cấu trúc dữ liệu & Giải thuật, nối tiếp từ các cấu trúc tuyến tính (mảng và danh sách liên kết) sang cấu trúc lập chỉ mục phi tuyến.
> - **Phạm vi & ranh giới.** Văn bản thường tái hiện định nghĩa, đánh đổi thiết kế và các phép tính minh họa trong slide. Các khối **Bổ sung (Supplementary)** thêm phân tích độ phức tạp, lưu ý trường hợp biên (như xóa lười dùng tombstone và điều kiện nửa đầy của dò bậc hai), cùng mã kiểm chứng C++17 và Python chạy được. Tài liệu chưa qua duyệt lại bởi chủ trang.

## Vì sao bài này quan trọng

Giả sử bạn quản lý hồ sơ nhân viên và cần tra cứu nhanh theo mã nhân viên 9 chữ số như `566-99-3411`, xóa nhân viên nghỉ việc, thêm nhân viên mới, và thỉnh thoảng in báo cáo đã sắp xếp. Nếu dùng mảng hoặc danh sách liên kết **chưa sắp xếp**, thao tác chèn rất nhanh ($O(1)$ ở cuối mảng hoặc đầu danh sách), nhưng mọi lần tra cứu phải quét tối đa $N$ phần tử. Nếu dùng mảng **đã sắp xếp**, tìm kiếm nhị phân rút chi phí tra cứu xuống $O(\log N)$, nhưng mỗi lần chèn hoặc xóa lại phải dời tối đa $N$ phần tử trong bộ nhớ; còn với danh sách liên kết **đã sắp xếp**, ta mất luôn khả năng truy cập ngẫu nhiên $O(\log N)$.

Liệu có thể tra cứu, chèn và xóa theo **giá trị khóa** trong thời gian kỳ vọng $O(1)$ mà không cần cấp phát một mảng một tỷ ô nhớ? **Bảng băm (hash table)** giải quyết thế kẹt này bằng cách tính trực tiếp chỉ số mảng từ khóa tìm kiếm thông qua **hàm băm (hash function)**, kết hợp tốc độ truy cập mảng $O(1)$ với các cơ chế xử lý đụng độ như **dây chuyền liên kết riêng (separate chaining)** và **định địa chỉ mở (open addressing)**.

**Lộ trình**

1. Phân biệt Kiểu dữ liệu trừu tượng (ADT) với cấu trúc dữ liệu và đặc tả **Table ADT** định hướng theo giá trị (S1–S9).
2. So sánh các cài đặt tuyến tính (mảng chưa/đã sắp xếp với danh sách liên kết tuyến tính chưa/đã sắp xếp) và chỉ ra nút thắt tìm kiếm so với cập nhật (S10–S22).
3. Thiết kế hàm băm: tách bước chuyển khóa thành số nguyên khỏi bước nén theo phép chia lấy dư, và lý giải vì sao kích thước bảng $M$ nên là số nguyên tố (S23–S37, S51–S54).
4. Giải quyết đụng độ bằng **separate chaining** và **open addressing** (dò tuyến tính, dò bậc hai, băm kép) (S38–S50, S55–S58).
5. Kiểm chứng cả hai thiết kế bằng chương trình C++17 sạch rò rỉ bộ nhớ và đoạn mã Python.

**Trước khi bắt đầu** — [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Mảng và Dữ liệu đánh chỉ mục]] (chỉ số bắt đầu từ 0, chi phí dời phần tử, tìm kiếm nhị phân) · [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Danh sách liên kết và Bất biến cấu trúc]] (con trỏ `head`/`next`, quyền sở hữu nút trên heap) · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] (tổng quan môn học).

## 1. Kiểu dữ liệu trừu tượng so với Cấu trúc dữ liệu, và Table ADT

*Lý thuyết — slides 1–9*

### 1.1 ADT theo vị trí so với ADT theo giá trị

Một **Kiểu dữ liệu trừu tượng (Abstract Data Type — ADT)** là bản đặc tả ở mức bài toán về *những giá trị nào* được lưu trữ và *những phép toán nào* được phép thực hiện, tách biệt khỏi cách bố trí bộ nhớ. Một **cấu trúc dữ liệu (data structure)** là cài đặt cụ thể của ADT (như mảng tĩnh, mảng động hay danh sách liên kết tuyến tính), quyết định *cách* các byte và con trỏ được tổ chức trong bộ nhớ (S2–S4). Việc tách giao diện khỏi biểu diễn bên trong giúp mã gọi có thể đổi cấu trúc lưu trữ—ví dụ từ mảng đã sắp xếp sang bảng băm—mà không phải sửa logic ứng dụng.

Các ADT tuyến tính quen thuộc như **Ordered List**, **Stack** hay **Queue** đều **định hướng theo vị trí (position-oriented)** (S3):

- Bạn chèn dữ liệu tại vị trí thứ $i$, ở đỉnh ngăn xếp (`top`), hoặc ở cuối hàng đợi (`rear`).
- Bạn xóa dữ liệu tại vị trí thứ $i$, ở đỉnh ngăn xếp (`top`), hoặc ở đầu hàng đợi (`front`).

Ngược lại, **Table ADT** (còn gọi là từ điển hay bảng kết hợp) lại **định hướng theo giá trị (value-oriented)** (S4–S6): phía gọi không biết và không cần quan tâm số thứ tự ô nhớ. Họ chỉ cung cấp một **khóa tìm kiếm (search key)**—một trường dữ liệu định danh trong bản ghi nhiều trường, chẳng hạn mã nhân viên, tên thành phố hoặc tên liên hệ—rồi yêu cầu bảng chèn, truy xuất hoặc xóa bản ghi khớp với khóa đó.

| Tiêu chí so sánh | ADT theo vị trí (Stack, Queue, List) | ADT theo giá trị (Table) |
| --- | --- | --- |
| Đầu mối thao tác | Chỉ số $i$, `top`, `front`, hoặc `rear` | Khóa tìm kiếm $k$ (giá trị trường dữ liệu) |
| Nhận thức thứ tự từ phía gọi | Tường minh (LIFO, FIFO hoặc chỉ số vị trí) | Ẩn đi; phía gọi truy vấn theo khóa |
| Truy vấn tiêu biểu | `pop()`, `dequeue()`, `get(i)` | `retrieve(key)`, `remove(key)` |
| Lưu trữ nền bên dưới | Mảng hoặc danh sách liên kết tuyến tính | Mảng, LLL, bảng băm hoặc cây |

### 1.2 Các phép toán của Table ADT và lựa chọn thiết kế

Theo S7–S9, một **Table ADT** tối thiểu gồm bốn phép toán cốt lõi cùng một phép duyệt tùy chọn:

1. `Create(Table)` — khởi tạo một bảng rỗng.
2. `Insert(Table, NewItem)` — lưu một bản ghi có chứa khóa tìm kiếm.
3. `Delete(Table, Key)` — xóa bản ghi khớp với `Key` (trả về cờ thành công nếu tìm thấy).
4. `Retrieve(Table, Key, ReturnedData)` — tra cứu `Key` và sao chép hoặc trả về bản ghi khớp cùng cờ boolean báo thành công hay thất bại (S7, S20).
5. `Traverse(Table, VisitOrder)` — đi qua mọi phần tử trong bảng, thường kỳ vọng theo thứ tự khóa tăng dần ngay cả khi cấu trúc bên trong không lưu dữ liệu theo thứ tự (S9).

Các ứng dụng cũng khác nhau ở quy ước hợp đồng (S8, S18): có cho phép khóa trùng lặp hay không, `Insert` ghi đè khóa đã tồn tại (ngữ nghĩa *replace*) hay từ chối khóa trùng, và một bản ghi có cần được tìm kiếm theo **nhiều khóa khác nhau** hay không (ví dụ tra theo cả mã nhân viên *lẫn* tên nhân viên).

> [!question]- Tự kiểm tra — vì sao `Traverse` phải che giấu biểu diễn nội bộ?
> Vì hợp đồng của ADT là định hướng theo giá trị nên phía gọi không được phụ thuộc vào vị trí vật lý của bản ghi trong bộ nhớ (S9). Nếu ứng dụng cần xuất dữ liệu đã sắp xếp từ một mảng chưa sắp xếp hoặc một bảng băm, phần cài đặt phải tự sắp xếp khi cần (hoặc duy trì cấu trúc phụ có thứ tự) mà không để lộ chỉ số nội bộ ra ngoài.

## 2. Các cài đặt tuyến tính của Table ADT

*Lý thuyết — slides 10–22*

### 2.1 Mảng và danh sách liên kết tuyến tính: chưa sắp xếp và đã sắp xếp

Trước khi chuyển sang cấu trúc phi tuyến, hãy xét bốn cách cài đặt **tuyến tính** cho Table ADT có $N$ phần tử (S10–S15):

- **Mảng chưa sắp xếp (unsorted array):** `Insert` nối vào cuối tại chỉ số $N$ trong thời gian $O(1)$ (khi còn sức chứa). `Retrieve` và `Delete` cần tìm kiếm tuần tự mất $O(N)$ trong trường hợp xấu nhất; sau `Delete`, hoặc phải dời các phần tử phía sau sang trái, hoặc hoán đổi phần tử cuối lên chỗ trống.
- **Danh sách liên kết tuyến tính chưa sắp xếp (unsorted LLL):** `Insert` chèn vào `head` trong $O(1)$ và không bị giới hạn sức chứa cố định. `Retrieve` và `Delete` vẫn cần duyệt tuần tự $O(N)$. Đổi lại, mỗi nút tốn thêm bộ nhớ cho con trỏ `next` so với mảng (S12).
- **Mảng đã sắp xếp (sorted array):** `Retrieve` tăng tốc lên $O(\log N)$ nhờ **tìm kiếm nhị phân**. Tuy nhiên, việc giữ thứ tự buộc `Insert` và `Delete` phải dời tối đa $N$ phần tử trong bộ nhớ—tốn $O(N)$—và vẫn đòi hỏi ước lượng sức chứa tối đa từ đầu trừ khi cấp phát lại (S13–S15).
- **LLL đã sắp xếp (sorted LLL):** `Insert` và `Delete` không phải dời khối bộ nhớ một khi đã đứng đúng chỗ và kích thước vẫn mở rộng động được. Nhưng để tìm đúng vị trí chèn hoặc tra cứu, thuật toán vẫn phải duyệt tuần tự từ `head`, nên `Retrieve`, `Insert` và `Delete` đều là $O(N)$ (S14–S15, S22).

| Cài đặt | Insert (trung bình / xấu nhất) | Retrieve | Delete | `Traverse` có thứ tự | Kích thước động |
| --- | --- | --- | --- | --- | --- |
| Mảng chưa sắp xếp | $O(1)$ (nếu còn chỗ) | $O(N)$ | $O(N)$ | $O(N \log N)$ (phải sắp xếp trước) | Cố định trừ khi cấp phát lại |
| LLL chưa sắp xếp | $O(1)$ (tại `head`) | $O(N)$ | $O(N)$ | $O(N \log N)$ (phải sắp xếp trước) | Có (thêm con trỏ mỗi nút) |
| Mảng đã sắp xếp | $O(N)$ (dời phần tử) | $O(\log N)$ (tìm nhị phân) | $O(N)$ (dời phần tử) | $O(N)$ | Cố định trừ khi cấp phát lại |
| LLL đã sắp xếp | $O(N)$ (duyệt tìm vị trí) | $O(N)$ (không truy cập ngẫu nhiên) | $O(N)$ | $O(N)$ | Có (thêm con trỏ mỗi nút) |

### 2.2 Vì sao tìm kiếm nhị phân đòi hỏi mảng và nút thắt tuyến tính

Tìm kiếm tuần tự kiểm tra từng phần tử từ đầu đến cuối: trường hợp tốt nhất là $O(1)$ khi phần tử đầu tiên khớp ngay, còn trường hợp xấu nhất là $O(N)$ khi khóa nằm ở cuối hoặc không tồn tại (S20). **Tìm kiếm nhị phân (binary search)** chia đôi khoảng tìm kiếm ở mỗi bước để đạt $O(\log_2 N)$ phép so sánh, **chỉ khi thỏa đồng thời hai điều kiện tiên quyết** (S21–S22):

1. Tập dữ liệu đã được lưu theo **thứ tự sắp xếp** theo khóa tìm kiếm.
2. Cấu trúc dữ liệu hỗ trợ **truy cập ngẫu nhiên $O(1)$** để nhảy thẳng tới chỉ số chính giữa `(low + high) / 2`.

Danh sách liên kết tuyến tính vi phạm điều kiện thứ 2: muốn đi tới điểm giữa của $N$ nút phải lần theo xấp xỉ $N/2$ con trỏ `next`, khiến tìm kiếm nhị phân trên LLL suy biến thành $\Omega(N)$ bước nhảy con trỏ (S22).

> [!note] Supplementary — bẫy đánh đổi của cấu trúc tuyến tính (S15)
> Slide 15 chỉ rõ thế tiến thoái lưỡng nan của cách làm tuyến tính: kích thước động cần con trỏ (LLL), tìm kiếm nhanh cần mảng truy cập ngẫu nhiên, còn cập nhật thường xuyên lại đánh vào các cấu trúc đã sắp xếp thông qua dời mảng hoặc duyệt tuần tự trên LLL. Khi ứng dụng cần **cả** tra cứu nhanh lẫn chèn/xóa thường xuyên mà không lãng phí bộ nhớ tĩnh, bố cục tuyến tính không còn phù hợp—đây chính là động lực dẫn tới **bảng băm** (phần sau) và **cây tìm kiếm nhị phân** (các bài tiếp theo).

> [!question]- Tự kiểm tra — có thể chạy tìm kiếm nhị phân $O(\log N)$ trên danh sách liên kết đôi đã sắp xếp không?
> Không thể đạt $O(\log N)$. Dù có cả con trỏ `prev` lẫn `next`, việc nhảy tới điểm giữa của một đoạn bất kỳ vẫn đòi hỏi đi qua từng con trỏ theo tuyến tính, nên thời gian tìm kiếm vẫn là $\Omega(N)$ chứ không phải $O(\log N)$.

## 3. Bảng băm và thiết kế hàm băm

*Lý thuyết — slides 23–37, 51–54*

### 3.1 Mô hình "máy tính địa chỉ" và đụng độ

Vì phía gọi Table ADT không quy định thứ tự vật lý trong bộ nhớ, ta có thể bỏ qua thứ tự tuyến tính và xem thao tác tra cứu như một **"máy tính địa chỉ" (address calculator)**—một hộp đen gọi là **hàm băm (hash function)** $h(k)$ ánh xạ trực tiếp khóa tìm kiếm $k$ thành một chỉ số mảng hợp lệ trong $\{0, 1, \dots, M-1\}$ (S23–S27):

$$\text{index} = h(\text{key}) \in \{0, 1, \dots, M - 1\}$$

Khi không có đụng độ, `Insert`, `Retrieve` và `Delete` chỉ việc tính `idx = h(key)` rồi truy cập ngay `table[idx]` trong $O(1)$ mà không cần quét bảng (S25–S27).

Tại sao không loại bỏ hoàn toàn đụng độ bằng cách cấp cho *mọi* khóa có thể một ô riêng trong mảng (tạo **bảng địa chỉ trực tiếp** hay **hàm băm hoàn hảo** tầm thường)? Hãy xét mã nhân viên 9 chữ số từ `000-00-0000` đến `999-99-9999` (S28–S29; lưu ý S29 minh họa dạng `###-##-###` trong khi S32–S36 dùng ví dụ 9 chữ số `566-99-3411`). Ngay cả khi công ty chỉ có $100$ nhân viên, việc giữ chỗ cho $10^9$ ô nhớ sẽ lãng phí hơn 99,9999% bộ nhớ! Bất cứ khi nào tập không gian khóa $U$ lớn hơn nhiều so với sức chứa bảng $M$ ($|U| \gg M$), **nguyên lý chuồng bồ câu** khẳng định chắc chắn tồn tại ít nhất hai khóa khác nhau cùng ánh xạ vào một chỉ số—đó gọi là **đụng độ (collision)** (S28, S37).

### 3.2 Tách bước chuyển khóa thành số nguyên khỏi bước nén chỉ số

Khóa thực tế thường là chuỗi ký tự (họ tên, tên đăng nhập, mã sách) chứ không phải số nguyên. Vì vậy thiết kế hàm băm tách làm **hai công đoạn rõ ràng** (S30):

1. **Chuyển khóa thành số nguyên (hash code):** biến đổi tất định một khóa không phải số nguyên (ký tự, chuỗi, cấu trúc) thành một số nguyên bằng cách tham gia *toàn bộ* khóa (S54).
   - *Cạm bẫy:* Nếu chỉ cộng mã ASCII các ký tự, mọi hoán vị chữ cái (ví dụ `"listen"` và `"silent"`) sẽ cho cùng một tổng. Cách chuẩn dùng **băm đa thức trượt (polynomial rolling hash)** tính $\sum_{j=0}^{L-1} c_j \cdot b^{L-1-j}$ (chẳng hạn với cơ số lẻ/nguyên tố $b = 131$ trên số nguyên không dấu) để thứ tự ký tự làm thay đổi kết quả.
2. **Nén chỉ số về $[0, M-1]$:** đưa số nguyên $k$ vừa thu được về đúng miền chỉ số hợp lệ của bảng.

Slide 31–36 đánh giá ba cách ánh xạ trên khóa 9 chữ số `566-99-3411` với $M = 101$:

- **Chọn chữ số (digit selection, S31):** lấy chữ số thứ 4 và chữ số cuối của `566-99-3411` được chỉ số `91`. *Nguy cơ:* nếu bạn chọn các chữ số mang ý nghĩa phân nhóm—như 3 chữ số đầu đại diện cho bang hoặc vùng địa lý—toàn bộ nhân viên cùng vùng sẽ dồn chung vào một ô!
- **Gấp khóa (folding, S32–S33):** cộng các phần của khóa lại.
  - Cộng từng chữ số của `566-99-3411` cho $5+6+6+9+9+3+4+1+1 = 44$. Vì tổng 9 chữ số luôn nằm trong $[0, 81]$, các ô $82\text{--}100$ **không bao giờ được dùng**, chắc chắn gây đụng độ nếu có $100$ nhân viên (S32).
  - Gom từng nhóm 3 chữ số cho $566 + 993 + 411 = 1970 \in [0, 2997]$, vẫn vượt quá $[0, 100]$ nên bắt buộc phải thêm một bước nén nữa (S33).
- **Phép chia lấy dư (modulo arithmetic, S34–S36):** lấy phần dư khi chia cho kích thước bảng $M$:

$$h(k) = k \bmod M$$

Với `566993411` và $M = 101$, ta có $566993411 \bmod 101 = 15$, kết quả luôn rơi gọn trong $[0, 100]$ và có sự đóng góp của **mọi chữ số** trong khóa (S34, S54).

> [!note] Supplementary — số nguyên âm với toán tử `%` trong C++
> Trong C++, toán tử `%` trả về phần dư âm nếu toán hạng trái âm (chẳng hạn `-5 % 11 == -5`). Hãy luôn chuẩn hóa giá trị băm có dấu bằng `((k % M) + M) % M`, hoặc dùng kiểu không dấu `uint64_t` / `size_t` trước khi lấy `% M`, để tránh truy cập ngoài biên mảng với chỉ số âm.

### 3.3 Chọn kích thước bảng M: vì sao số nguyên tố quan trọng

Giả sử $M$ là lũy thừa của $10$ (như $M = 100$ hay $1000$) hoặc lũy thừa của $2$ (như $M = 64$ hay $1024$). Phép chia dư $k \bmod 10^d$ bỏ qua toàn bộ các chữ số cao và chỉ giữ $d$ chữ số cuối, còn $k \bmod 2^b$ chỉ nhìn vào $b$ bit thấp nhất (S35). Nếu các khóa tìm kiếm có quy luật ở phần đuôi—chẳng hạn các mã nhân viên hoặc địa chỉ bộ nhớ đều là bội của $10$ hay $8$—tất cả khóa sẽ tụ lại vào một phần rất nhỏ của bảng!

Việc chọn kích thước bảng $M$ là **số nguyên tố** (như $101$, $997$ hoặc $1009$ thay cho $100$ hay $1000$) bảo đảm $\gcd(k_{\text{step}}, M) = 1$ với mọi bước nhảy phổ biến không phải bội của $M$, nhờ đó trải đều các khóa có quy luật ra toàn bộ $M$ giỏ (S35, S54). Ngay cả khi $M$ nguyên tố, đụng độ vẫn xảy ra nếu hai khóa lệch nhau một bội số của $M$: ở S37, `123445678` và `123445779` chênh nhau đúng $101$, nên cả hai đều cho phần dư `44` theo modulo $101$.

> [!question]- Tự kiểm tra — nếu các khóa là `10, 20, 30, ..., 1000`, có bao nhiêu giỏ được dùng khi $M=100$ so với $M=101$?
> Với $M = 100$, mọi khóa đều tận cùng bằng `0`, nên chỉ có **10** giỏ $\{0, 10, 20, \dots, 90\}$ nhận dữ liệu (10 khóa mỗi giỏ, 90 giỏ bỏ trống). Với số nguyên tố $M = 101$, vì $\gcd(10, 101) = 1$ nên toàn bộ **100** khóa rơi vào **100 giỏ phân biệt**, không có đụng độ nào.

## 4. Giải quyết đụng độ: dây chuyền liên kết riêng và định địa chỉ mở

*Lý thuyết — slides 38–58*

Khi $h(k_1) = h(k_2)$ với hai khóa phân biệt $k_1 \neq k_2$, ta cần một quy tắc **giải quyết đụng độ (collision resolution)** tất định để cả hai bản ghi cùng tồn tại và đều tra cứu lại được. Có hai họ phương pháp lớn: **dây chuyền liên kết riêng (separate chaining)** (lưu các phần tử đụng độ trong danh sách liên kết ở từng giỏ ngoài mảng) và **định địa chỉ mở (open addressing)** (dò tìm một ô trống khác ngay bên trong chính mảng đó).

### 4.1 Dây chuyền liên kết riêng (mảng các con trỏ đầu danh sách)

Trong **separate chaining**, bảng băm là một mảng cấp phát động gồm $M$ con trỏ đầu `Node*`, tất cả được khởi tạo thành `nullptr` trong hàm dựng (S41–S43):

```cpp
Node** hash_table = new Node*[tbl_size];
for (int i = 0; i < tbl_size; ++i) {
    hash_table[i] = nullptr;
}
```

Mỗi phần tử `hash_table[i]` trỏ tới đầu một danh sách liên kết tuyến tính (một **chain** hay **bucket**) chứa mọi bản ghi có khóa băm vào vị trí `i`.

```mermaid
flowchart LR
  subgraph HT["Hash table array (M = 11)"]
    B0["[0] -> null"]
    B4["[4]"]
    B6["[6]"]
    B10["[10] -> null"]
  end
  N37["(37: Cleo)"]
  N15["(15: Ada)"]
  N17["(17: Dan)"]
  B4 --> N37 --> N15 --> NULL4["null"]
  B6 --> N17 --> NULL6["null"]
```

*Cách đọc sơ đồ:* `hash_table` là mảng gồm $M = 11$ con trỏ đầu. Các giỏ trống (`[0]`, `[10]`) giữ giá trị `null`. Hai khóa `15` và `37` cùng thỏa $k \bmod 11 = 4$, nên giỏ `[4]` trỏ tới một LLL gồm 2 nút (`(37: Cleo)` được chèn đầu danh sách sau `(15: Ada)`). Khóa `17` băm vào $17 \bmod 11 = 6$, tạo một dây chuyền 1 nút ở giỏ `[6]`.

Cách vận hành từng phép toán (S44–S47):

- **Insert:** Tính `idx = h(key)`. Nếu bảng không cho phép trùng khóa hoặc cần cập nhật giá trị, quét ngắn dây chuyền tại `hash_table[idx]` trước; ngược lại (hoặc sau khi xác nhận chưa có), cấp phát `Node` mới rồi chèn ngay vào **đầu danh sách** (`new_node->next = hash_table[idx]; hash_table[idx] = new_node`) trong $O(1)$ mà không phải duyệt tới cuối (S44).
- **Retrieve / Delete:** Tính `idx = h(key)` và chỉ duyệt tuyến tính *duy nhất* dây chuyền ở `hash_table[idx]` cho tới khi khớp `key` hoặc gặp `nullptr` (S45).
- **Mở rộng động & chi phí:** Tổng số phần tử $N$ có thể vượt quá $M$ mà không bị đầy bảng hay phải dời mảng (S46–S47). Định nghĩa **hệ số tải (load factor)** là

$$\alpha = \frac{N}{M}$$

Dưới hàm băm phân bố đều, độ dài trung bình của mỗi dây chuyền đúng bằng $\alpha$ (S53), nên `Insert`, `Retrieve` và `Delete` chạy trong thời gian kỳ vọng $O(1 + \alpha)$. Ở trường hợp xấu nhất bệnh lý khi mọi khóa đều băm vào cùng một giỏ, bảng suy biến thành một LLL dài $N$ (tra cứu $O(N)$). Theo dõi độ dài dây chuyền và **băm lại (rehash)** sang một bảng nguyên tố $M$ lớn hơn giúp giữ $\alpha$ nhỏ (ví dụ $\alpha \le 1$) (S47, S50).

### 4.2 Định địa chỉ mở: dò tuyến tính và xóa lười (tombstone)

Trong **open addressing**, mọi bản ghi nằm trực tiếp trong chính mảng bảng có kích thước $M$ (nên luôn có $N \le M$). Khi `h(key)` đã có phần tử, ta lần theo một **dãy dò (probe sequence)** tất định $h_0(k), h_1(k), h_2(k), \dots$ cho đến khi gặp khóa cần tìm hoặc một ô trống.

**Dò tuyến tính (linear probing)** bước lần lượt thêm $+1$ và quay vòng modulo $M$ (S38–S40, S56):

$$h_i(k) = (h(k) + i) \bmod M, \quad i = 0, 1, 2, \dots, M - 1$$

Dò tuyến tính vấp phải hai điểm yếu hiệu năng rõ rệt (S40):

1. **Tụ cụm sơ cấp (primary clustering):** Các ô đã chiếm gộp lại thành từng dải dài liên tiếp. Mọi khóa mới băm vào bất kỳ đâu trong dải đều phải đi hết tới *cuối* dải mới tìm được ô trống, làm dải ngày càng dài thêm.
2. **Tìm kiếm thất bại tốn kém:** Một lần tra cứu không thấy phải dò tiếp cho tới khi đụng một ô thật sự trống, khiến tìm kiếm thất bại chậm hơn tìm kiếm thành công khi $\alpha \to 1$.

> [!note] Supplementary — vì sao xóa ngây thơ làm đứt mạch dò tuyến tính (tombstone)
> Giả sử $M = 11$, `15` nằm ở ô $4$ ($15 \bmod 11 = 4$), `26` băm ra $4$ nên dò tuyến tính sang ô $5$, và `37` băm ra $4$ nên dò sang ô $6$. Nếu xóa `26` rồi đặt ngay ô $5$ thành `EMPTY`, lần gọi `Retrieve(37)` tiếp theo bắt đầu ở $4$, dò sang $5$, thấy `EMPTY` và kết luận sai rằng `37` không có trong bảng dù `37` vẫn nằm ở ô $6$!
>
> **Cách sửa (xóa lười — lazy deletion):** Gán cho mỗi ô ba trạng thái: `EMPTY` (chưa từng dùng), `OCCUPIED` (đang chứa dữ liệu sống), và `DELETED` (một **tombstone / bia mộ**). Phép tìm kiếm chỉ dừng khi gặp `EMPTY` (hoặc tìm thấy khóa), đi xuyên qua các ô `DELETED`; phép `Insert` có thể tái sử dụng ô `DELETED` đầu tiên gặp được *sau khi* đã kiểm tra chắc chắn khóa đó chưa nằm ở phía sau trên đường dò.

### 4.3 Dò bậc hai và băm kép

Để loại bỏ tụ cụm sơ cấp mà vẫn giữ dữ liệu trong mảng, ta nới rộng bước dò (S55–S58):

- **Dò bậc hai (quadratic probing, S55–S56):** cộng các bình phương tăng dần vào chỉ số băm gốc:

$$h_i(k) = (h(k) + i^2) \bmod M, \quad i = 0, 1, 2, \dots$$

Một biến thể gọi là **Quadratic Residue Search** đổi dấu luân phiên $+i^2$ và $-i^2$ (S57). Vì các khóa có giá trị băm đầu *khác nhau* sẽ đi theo những độ lệch khác nhau thay vì nhập chung thành một dải liền mạch, dò bậc hai tránh được **tụ cụm sơ cấp**. Tuy vậy, hai khóa có *cùng* $h(k)$ vẫn đi chung đúng một dãy dò—gọi là **tụ cụm thứ cấp (secondary clustering)**—và dò bậc hai **không** thăm hết mọi ô trong bảng (ví dụ nếu $M$ là lũy thừa của $2$, chỉ một tỷ lệ nhỏ vị trí được chạm tới, S55).

> [!note] Supplementary — điều kiện nửa đầy với M nguyên tố cho dò bậc hai
> Nếu $M$ là **số nguyên tố** và bảng luôn giữ ít hơn một nửa sức chứa ($N < M/2$, tức $\alpha < 0.5$), thì $\lceil M/2 \rceil$ bước dò bậc hai đầu tiên $(h(k) + i^2) \bmod M$ với $0 \le i < \lceil M/2 \rceil$ bảo đảm rơi vào các ô phân biệt, nên phép chèn chắc chắn thành công. Phác thảo chứng minh: nếu $i^2 \equiv j^2 \pmod M$ với $0 \le j < i \le (M-1)/2$, thì $M \mid (i-j)(i+j)$, điều vô lý vì cả $0 < i-j < M$ lẫn $0 < i+j < M$ trong khi $M$ nguyên tố.

- **Băm kép (double hashing, S58):** loại bỏ cả tụ cụm sơ cấp lẫn thứ cấp bằng cách tính bước nhảy từ một **hàm băm thứ hai** $h_2(k)$:

$$h_i(k) = (h_1(k) + i \cdot h_2(k)) \bmod M$$

Như công thức trên S58, một lựa chọn chuẩn khi $M$ nguyên tố là chọn số nguyên tố nhỏ hơn $P < M$ và đặt:

$$h_2(k) = P - (k \bmod P)$$

Vì sao công thức này hợp lý? Vì $k \bmod P \in \{0, 1, \dots, P-1\}$, ta luôn có $1 \le h_2(k) \le P < M$. Do đó $h_2(k)$ **không bao giờ bằng 0** (tránh lặp vô hạn tại $h_1(k)$) và **nguyên tố cùng nhau với $M$** ($\gcd(h_2(k), M) = 1$), bảo đảm dãy dò đi qua toàn bộ $M$ ô trước khi lặp lại.

> [!example] Ví dụ — lần vết từng bước băm kép với $M = 11$, $P = 7$
> Cho $h_1(k) = k \bmod 11$ và $h_2(k) = 7 - (k \bmod 7)$. Chèn lần lượt các khóa `15, 26, 37, 17`, rồi xóa `26`, tra cứu `17`, và chèn `50`:
> 1. `15`: $h_1(15) = 4$ (trống) $\to$ đặt vào ô **4**.
> 2. `26`: $h_1(26) = 4$ (đang chứa `15`). Tính $h_2(26) = 7 - (26 \bmod 7) = 7 - 5 = 2$. Dò $i=1$: $(4 + 1\cdot 2) \bmod 11 = 6$ (trống) $\to$ đặt vào ô **6**.
> 3. `37`: $h_1(37) = 4$ (đang chứa `15`). Tính $h_2(37) = 7 - (37 \bmod 7) = 7 - 2 = 5$. Dò $i=1$: $(4 + 1\cdot 5) \bmod 11 = 9$ (trống) $\to$ đặt vào ô **9**. Lưu ý `26` và `37` đụng độ tại ô 4 nhưng có bước nhảy khác nhau (2 so với 5) — không còn tụ cụm thứ cấp!
> 4. `17`: $h_1(17) = 6$ (đang chứa `26`). Tính $h_2(17) = 7 - (17 \bmod 7) = 7 - 3 = 4$. Dò $i=1$: $(6 + 1\cdot 4) \bmod 11 = 10$ (trống) $\to$ đặt vào ô **10**.
> 5. `Remove(26)`: đánh dấu ô **6** là `DELETED` (tombstone).
> 6. `Retrieve(17)`: dò ô **6** (`DELETED`, tiếp tục dò!) $\to$ dò ô **10** (`OCCUPIED`, tìm thấy khóa `17` sau 2 lần dò!).
> 7. `Insert(50)`: $h_1(50) = 6$ (`DELETED` — ghi nhớ ô 6 là `firstDeleted`), $h_2(50) = 7 - (50 \bmod 7) = 6$. Dò $i=1$: $(6+6) \bmod 11 = 1$ (`EMPTY` — chứng tỏ `50` chưa có trong bảng!). Đặt `50` vào ô tombstone đã nhớ ở vị trí **6**.

### 4.4 Nhiều khóa tìm kiếm và giới hạn khi duyệt có thứ tự

Nếu ứng dụng cần tra cứu nhanh theo **hai** khóa khác nhau—chẳng hạn `employee_id` *và* `name` (S48)—thì sao? Lưu hai bản sao đầy đủ của bản ghi sẽ tốn gấp đôi bộ nhớ và dễ lệch dữ liệu khi cập nhật. Thay vào đó, giữ **một** bản ghi vật lý dùng chung (cấp phát một lần) và dựng **hai bảng băm riêng**—một bảng băm theo `employee_id`, một bảng băm theo `name`—trong đó mỗi nút chỉ lưu con trỏ trỏ tới bản ghi chung đó (S48).

Cuối cùng, hãy nhớ giới hạn bản chất của bảng băm (S51–S52): vì hàm băm cố ý phân tán khóa gần như ngẫu nhiên trên $[0, M-1]$, các ô nằm cạnh nhau trong mảng **không mang quan hệ thứ tự khóa**. Muốn thực hiện `Traverse` theo thứ tự sắp xếp trên bảng băm, bạn buộc phải trích xuất toàn bộ $N$ bản ghi rồi sắp xếp lại trong $O(N \log N)$. Khi truy vấn khoảng hoặc duyệt có thứ tự diễn ra thường xuyên, **cây tìm kiếm nhị phân** (học ở các bài sau) phù hợp hơn.

> [!question]- Tự kiểm tra — vì sao `Insert` không được ghi đè ngay vào ô `DELETED` đầu tiên vừa gặp?
> Vì chính khóa đó có thể đang nằm ở phía sau trên dãy dò! Nếu ghi đè ngay lập tức mà không quét tiếp tới `EMPTY` (hoặc hết $M$ ô), bảng có thể bị lưu **hai bản sao** của cùng một khóa.

## 5. Thực hành — Kiểm chứng bằng C++17 và Python chạy được

*Nguồn thực hành — cài đặt C++17 và Python tự xây dựng để kiểm chứng các dấu vết chaining, kích thước nguyên tố và băm kép trong bài giảng*

Chương trình C++17 dưới đây cài đặt cả **separate chaining** (mảng con trỏ đầu `Node**` cấp phát thủ công, chèn đầu danh sách, hàm hủy giải phóng sạch bộ nhớ) lẫn **băm kép open addressing** ($M=11$, $P=7$, ba trạng thái `EMPTY`/`OCCUPIED`/`DELETED`) trên đúng ví dụ của Mục 4.3, kèm hàm băm đa thức trượt cho chuỗi (`"listen"` so với `"silent"`). Hãy tự dự đoán số lần dò của `Retrieve(17)` và trạng thái cuối của từng ô trước khi xem phần đầu ra.

```cpp
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>

// Polynomial rolling hash: maps string -> non-negative 64-bit integer
// Uses base 131 so anagrams like "listen" and "silent" produce different hashes.
uint64_t hashString(const std::string& s) {
    uint64_t h = 0;
    for (unsigned char ch : s) {
        h = h * 131ULL + ch;
    }
    return h;
}

// 1. Separate Chaining Hash Table (array of head pointers to singly linked lists)
class ChainedTable {
private:
    struct Node {
        int key;
        std::string value;
        Node* next;
    };

    Node** buckets;
    int cap;
    int count;

    int hash(int key) const {
        int r = key % cap;
        return r < 0 ? r + cap : r;
    }

public:
    explicit ChainedTable(int tableSize) : cap(tableSize), count(0) {
        buckets = new Node*[cap];
        for (int i = 0; i < cap; ++i) {
            buckets[i] = nullptr;
        }
    }

    ~ChainedTable() {
        for (int i = 0; i < cap; ++i) {
            Node* cur = buckets[i];
            while (cur != nullptr) {
                Node* nxt = cur->next;
                delete cur;
                cur = nxt;
            }
        }
        delete[] buckets;
    }

    ChainedTable(const ChainedTable&) = delete;
    ChainedTable& operator=(const ChainedTable&) = delete;

    // Insert or update: scans bucket to preserve unique keys, else inserts at head in O(1)
    void insert(int key, const std::string& val) {
        int idx = hash(key);
        for (Node* cur = buckets[idx]; cur != nullptr; cur = cur->next) {
            if (cur->key == key) {
                cur->value = val;
                return;
            }
        }
        buckets[idx] = new Node{key, val, buckets[idx]};
        ++count;
    }

    bool retrieve(int key, std::string& out) const {
        int idx = hash(key);
        for (Node* cur = buckets[idx]; cur != nullptr; cur = cur->next) {
            if (cur->key == key) {
                out = cur->value;
                return true;
            }
        }
        return false;
    }

    bool remove(int key) {
        int idx = hash(key);
        Node* prev = nullptr;
        Node* cur = buckets[idx];
        while (cur != nullptr) {
            if (cur->key == key) {
                if (prev == nullptr) {
                    buckets[idx] = cur->next;
                } else {
                    prev->next = cur->next;
                }
                delete cur;
                --count;
                return true;
            }
            prev = cur;
            cur = cur->next;
        }
        return false;
    }

    void printBuckets() const {
        std::cout << "ChainedTable (size=" << count << ", M=" << cap << "):\n";
        for (int i = 0; i < cap; ++i) {
            if (buckets[i] != nullptr) {
                std::cout << "  [" << i << "]: ";
                for (Node* cur = buckets[i]; cur != nullptr; cur = cur->next) {
                    std::cout << "(" << cur->key << ":" << cur->value << ")";
                    if (cur->next != nullptr) std::cout << " -> ";
                }
                std::cout << "\n";
            }
        }
    }
};

// 2. Open-Addressing Hash Table with Double Hashing and Tombstones
class DoubleHashTable {
private:
    enum class SlotState { EMPTY, OCCUPIED, DELETED };

    struct Slot {
        int key = 0;
        std::string value;
        SlotState state = SlotState::EMPTY;
    };

    std::vector<Slot> table;
    int cap;     // Prime M
    int primeP;  // Prime P < M for h2(k) = P - (k % P)

    int h1(int key) const {
        int r = key % cap;
        return r < 0 ? r + cap : r;
    }

    int h2(int key) const {
        int r = key % primeP;
        if (r < 0) r += primeP;
        return primeP - r;  // Always in [1, primeP]
    }

public:
    DoubleHashTable(int tableSize, int secondaryPrime)
        : table(tableSize), cap(tableSize), primeP(secondaryPrime) {}

    bool insert(int key, const std::string& val) {
        int start = h1(key);
        int step = h2(key);
        int firstDeleted = -1;

        for (int i = 0; i < cap; ++i) {
            int idx = (start + i * step) % cap;
            if (table[idx].state == SlotState::OCCUPIED) {
                if (table[idx].key == key) {
                    table[idx].value = val;
                    return true;
                }
            } else if (table[idx].state == SlotState::DELETED) {
                if (firstDeleted == -1) firstDeleted = idx;
            } else {  // EMPTY
                int target = (firstDeleted != -1) ? firstDeleted : idx;
                table[target] = {key, val, SlotState::OCCUPIED};
                return true;
            }
        }
        if (firstDeleted != -1) {
            table[firstDeleted] = {key, val, SlotState::OCCUPIED};
            return true;
        }
        return false;  // Table full
    }

    bool retrieve(int key, std::string& out, int& probes) const {
        int start = h1(key);
        int step = h2(key);
        probes = 0;

        for (int i = 0; i < cap; ++i) {
            int idx = (start + i * step) % cap;
            ++probes;
            if (table[idx].state == SlotState::EMPTY) {
                return false;
            }
            if (table[idx].state == SlotState::OCCUPIED && table[idx].key == key) {
                out = table[idx].value;
                return true;
            }
        }
        return false;
    }

    bool remove(int key) {
        int start = h1(key);
        int step = h2(key);

        for (int i = 0; i < cap; ++i) {
            int idx = (start + i * step) % cap;
            if (table[idx].state == SlotState::EMPTY) {
                return false;
            }
            if (table[idx].state == SlotState::OCCUPIED && table[idx].key == key) {
                table[idx].state = SlotState::DELETED;  // Lazy deletion tombstone
                table[idx].value.clear();
                return true;
            }
        }
        return false;
    }

    void printSlots() const {
        std::cout << "DoubleHashTable (M=" << cap << ", P=" << primeP << "):\n";
        for (int i = 0; i < cap; ++i) {
            std::cout << "  [" << i << "]: ";
            if (table[i].state == SlotState::EMPTY) {
                std::cout << "EMPTY\n";
            } else if (table[i].state == SlotState::DELETED) {
                std::cout << "DELETED\n";
            } else {
                std::cout << "(" << table[i].key << ":" << table[i].value << ")\n";
            }
        }
    }
};

int main() {
    std::cout << "hashString(\"listen\") % 101 = " << (hashString("listen") % 101) << "\n";
    std::cout << "hashString(\"silent\") % 101 = " << (hashString("silent") % 101) << "\n\n";

    ChainedTable chained(11);
    chained.insert(15, "Ada");
    chained.insert(26, "Bob");
    chained.insert(37, "Cleo");
    chained.insert(17, "Dan");
    chained.remove(26);
    chained.printBuckets();

    std::string out;
    std::cout << "Chained retrieve(17): " << (chained.retrieve(17, out) ? out : "MISS") << "\n\n";

    DoubleHashTable dbl(11, 7);
    dbl.insert(15, "Ada");
    dbl.insert(26, "Bob");
    dbl.insert(37, "Cleo");
    dbl.insert(17, "Dan");
    dbl.remove(26);

    int probes = 0;
    bool found17 = dbl.retrieve(17, out, probes);
    std::cout << "DoubleHash retrieve(17) after removing 26: "
              << (found17 ? out : "MISS") << " (probes=" << probes << ")\n";

    dbl.insert(50, "Eve");  // 50 % 11 == 6, reuses tombstone at slot 6
    dbl.printSlots();
    return 0;
}

/* Compiled with: g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined
Actual stdout:
hashString("listen") % 101 = 96
hashString("silent") % 101 = 15

ChainedTable (size=3, M=11):
  [4]: (37:Cleo) -> (15:Ada)
  [6]: (17:Dan)
Chained retrieve(17): Dan

DoubleHash retrieve(17) after removing 26: Dan (probes=2)
DoubleHashTable (M=11, P=7):
  [0]: EMPTY
  [1]: EMPTY
  [2]: EMPTY
  [3]: EMPTY
  [4]: (15:Ada)
  [5]: EMPTY
  [6]: (50:Eve)
  [7]: EMPTY
  [8]: EMPTY
  [9]: (37:Cleo)
  [10]: (17:Dan)
*/
```

Đoạn mã Python dưới đây kiểm chứng các phép chia dư trong slide (`566993411 % 101`, `123445678 % 101`, `123445779 % 101`) và đo độ phân tán của 100 khóa có quy luật (`10, 20, ..., 1000`) giữa hợp số $M=100$ và số nguyên tố $M=101$:

```python
keys = [10 * i for i in range(1, 101)]
used_100 = len({k % 100 for k in keys})
used_101 = len({k % 101 for k in keys})
print("566993411 % 101 =", 566993411 % 101)
print("123445678 % 101 =", 123445678 % 101)
print("123445779 % 101 =", 123445779 % 101)
print("distinct buckets for 100 multiples of 10 (M=100):", used_100)
print("distinct buckets for 100 multiples of 10 (M=101):", used_101)
# 566993411 % 101 = 15
# 123445678 % 101 = 44
# 123445779 % 101 = 44
# distinct buckets for 100 multiples of 10 (M=100): 10
# distinct buckets for 100 multiples of 10 (M=101): 100
```

Kết quả chạy C++ khớp từng bước với phép lần vết bằng tay: `(37:Cleo)` đứng trước `(15:Ada)` ở giỏ `[4]` do chèn đầu danh sách, `DoubleHashTable` tìm được `17` sau 2 lần dò xuyên qua tombstone ở ô 6, và phép chèn `50` tái sử dụng đúng ô 6 mà không hề rò rỉ bộ nhớ dưới AddressSanitizer và UndefinedBehaviorSanitizer.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **ADT với cấu trúc dữ liệu** — ADT quy định *hành vi và các phép toán theo hợp đồng* (Table ADT: chèn/xóa/truy xuất theo khóa), còn cấu trúc dữ liệu quyết định *tổ chức bộ nhớ* (mảng đã sắp xếp, LLL đã sắp xếp, bảng băm dây chuyền). Nói "bảng băm là một ADT" là nhầm giao diện với cài đặt (S2, S23).
- **Tìm kiếm nhị phân trên LLL đã sắp xếp** — Sắp xếp một danh sách liên kết **không** mang lại tìm kiếm nhị phân $O(\log N)$. Không có truy cập ngẫu nhiên $O(1)$ tới điểm giữa, tìm kiếm nhị phân trên LLL suy biến thành $\Omega(N)$ bước duyệt con trỏ (S22).
- **Đặt ô bị xóa trong open addressing về `EMPTY`** — Ở dò tuyến tính, dò bậc hai hay băm kép, đặt ô vừa xóa về `EMPTY` sẽ làm đứt mạch dò cho các khóa đứng phía sau. Luôn phải dùng trạng thái `DELETED` (tombstone).
- **Tưởng rằng băm hỗ trợ duyệt có thứ tự nhanh** — Băm phân tán khóa không theo thứ tự; muốn in toàn bộ $N$ phần tử theo thứ tự khóa tăng dần vẫn phải sắp xếp mất $O(N \log N)$, khác với mảng đã sắp xếp hay cây tìm kiếm nhị phân (S51–S52).
- **Chọn $M = 100$ hoặc $1024$ khi băm chia dư** — Lũy thừa của $10$ hoặc $2$ chỉ xét vài chữ số hay vài bit cuối, làm tụ cụm nặng với các khóa có quy luật. Kích thước nguyên tố ($101, 997, 1009$) tránh trùng ước chung với bước nhảy của dữ liệu (S35, S54).

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Table ADT khác Stack/Queue/List ở điểm nào? | Table là **định hướng theo giá trị** (truy cập qua search key); Stack/Queue/List là **định hướng theo vị trí**. | Bất cứ khi nào truy vấn bản ghi theo mã số, tên hoặc trường khóa. |
| Vì sao các cài đặt bảng tuyến tính bị nghẽn cổ chai? | Chưa sắp xếp: chèn $O(1)$ nhưng tìm $O(N)$; mảng đã sắp xếp: tìm $O(\log N)$ nhưng chèn/xóa $O(N)$; LLL đã sắp xếp: cả ba đều $O(N)$. | Mọi tải công việc trộn lẫn tìm kiếm nhanh và cập nhật thường xuyên. |
| Cần thiết kế hàm băm như thế nào? | Chuyển khóa thành số nguyên bằng *toàn bộ* khóa (ví dụ rolling hash cho chuỗi), rồi nén qua $k \bmod M$ với $M$ nguyên tố. | Khi ánh xạ chuỗi, mã định danh hoặc số nguyên về $[0, M-1]$. |
| Separate chaining xử lý đụng độ ra sao? | Mảng $M$ con trỏ đầu `Node*`; chèn đầu $O(1)$, tìm/xóa quét một dây chuyền trong kỳ vọng $O(1 + \alpha)$ với $\alpha = N/M$. | Khi $N$ có thể vượt $M$ hoặc thao tác xóa diễn ra thường xuyên. |
| Các phương pháp open addressing khác nhau thế nào? | Tuyến tính ($+i$) gây tụ cụm sơ cấp; bậc hai ($+i^2$) gây tụ cụm thứ cấp và cần $\alpha < 0.5$ với $M$ nguyên tố; băm kép ($+i\cdot h_2(k)$) tránh cả hai. | Bảng sức chứa cố định dùng trạng thái `DELETED` (xóa lười). |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Abstract Data Type (ADT) | Bản đặc tả dữ liệu và phép toán độc lập với cách cài đặt bộ nhớ. |
| Table ADT | ADT định hướng theo giá trị hỗ trợ `Create`, `Insert`, `Delete`, `Retrieve` và tùy chọn `Traverse` theo search key. |
| Search key | Trường dữ liệu (hoặc tổ hợp trường) dùng để nhận diện và tra cứu bản ghi trong bảng. |
| Hash function | Hàm tất định ánh xạ khóa tìm kiếm thành chỉ số mảng thuộc $\{0, \dots, M-1\}$. |
| Collision | Hiện tượng hai khóa phân biệt cùng ánh xạ về một chỉ số trong bảng băm. |
| Load factor ($\alpha$) | Tỉ số $N / M$ giữa số phần tử $N$ và sức chứa bảng $M$; đúng bằng độ dài dây chuyền trung bình trong separate chaining. |
| Separate chaining | Cách xử lý đụng độ lưu các mục trùng giỏ trong danh sách liên kết riêng đặt tại mảng con trỏ đầu. |
| Open addressing | Cách xử lý đụng độ lưu mọi phần tử ngay trong mảng bảng bằng cách lần theo một dãy dò. |
| Primary clustering | Các dải ô chiếm chỗ liên tiếp hình thành khi dò tuyến tính, làm chậm cả tra cứu trúng lẫn trượt. |
| Secondary clustering | Hiện tượng các khóa có chung $h(k)$ ban đầu đi theo cùng một dãy dò (gặp ở dò bậc hai). |
| Tombstone (`DELETED`) | Nhãn đặt vào ô vừa xóa trong open addressing để phép tìm kiếm không dừng sớm trước các khóa ở phía sau. |
| Double hashing | Định địa chỉ mở dùng $h_i(k) = (h_1(k) + i \cdot h_2(k)) \bmod M$, thường chọn $h_2(k) = P - (k \bmod P)$. |

## Câu hỏi ôn tập

1. Phân biệt **Abstract Data Type** với **data structure**, và nêu hai phép toán cho thấy Table ADT định hướng theo giá trị thay vì theo vị trí.
2. So sánh **mảng đã sắp xếp** và **danh sách liên kết tuyến tính đã sắp xếp** khi cài đặt Table ADT qua các phép `Insert`, `Retrieve`, `Delete` và `Traverse` có thứ tự.
3. Vì sao việc cấp phát bảng địa chỉ trực tiếp cho mã nhân viên 9 chữ số (`000-00-0000` đến `999-99-9999`) bất khả thi khi chỉ lưu $100$ nhân viên, và bảng băm giải quyết điều đó như thế nào?
4. Tính chỉ số giỏ của mã `566-99-3411` theo: (a) gấp từng chữ số, (b) gấp theo nhóm 3 chữ số, và (c) băm chia dư với $M = 101$. Giải thích vì sao cách (a) không an toàn khi có $100$ nhân viên.
5. Vì sao $M = 1009$ là kích thước bảng băm an toàn hơn $M = 1000$ khi khóa là mã nhân viên hoặc các bội số của $10$?
6. Giả sử ta chèn `15, 26, 37, 17` vào bảng **separate chaining** kích thước $M = 11$ bằng phép chèn đầu danh sách với $h(k) = k \bmod 11$. Liệt kê nội dung mọi giỏ khác rỗng trước và sau lệnh `remove(26)`.
7. Trong bảng dò tuyến tính với $M = 7$ và $h(k) = k \bmod 7$, hãy chèn `8, 15, 22` rồi xóa `15`. Chỉ ra chính xác vì sao đặt ô của `15` về `EMPTY` làm hỏng `Retrieve(22)`, và giải thích cách `DELETED` khắc phục.
8. Vì sao hàm băm phụ $h_2(k) = P - (k \bmod P)$ trong băm kép (với $P < M$ nguyên tố và $M$ nguyên tố) không bao giờ bước $0$ ô hay bỏ sót một nửa bảng?
9. Một sinh viên viết hàm hủy `~ChainedTable()` chỉ chạy `delete[] buckets;` mà không duyệt giải phóng từng danh sách liên kết. Chỉ ra lỗi chính xác và cách AddressSanitizer phát hiện lỗi đó.
10. Một ứng dụng lưu $50.000$ hồ sơ người dùng, cần tra cứu trung bình $O(1)$ theo `user_id`, tra cứu trung bình $O(1)$ theo `email`, và mỗi năm một lần xuất báo cáo sắp xếp theo `user_id`. Hãy thiết kế cấu trúc bằng kiến thức bài này và giải thích chi phí từng thao tác.

> [!question]- Supplementary — đáp án gợi ý
> 1. ADT đặc tả hành vi logic và các phép toán, còn cấu trúc dữ liệu chọn cách bố trí bộ nhớ cụ thể (mảng hay con trỏ). `Retrieve(Table, Key, Out)` và `Delete(Table, Key)` nhận diện phần tử qua giá trị khóa chứ không qua chỉ số vị trí hay hai đầu stack/queue.
> 2. Mảng đã sắp xếp: `Retrieve` mất $O(\log N)$ nhờ tìm nhị phân, `Insert`/`Delete` tốn $O(N)$ do dời mảng, `Traverse` tốn $O(N)$. LLL đã sắp xếp: cả `Retrieve`, `Insert`, `Delete` và `Traverse` đều tốn $O(N)$ vì không có truy cập $O(1)$ tới điểm giữa, bù lại kích thước mở rộng động.
> 3. Đánh chỉ số trực tiếp cần $10^9$ ô nhớ, lãng phí $>99{,}9999\%$. Băm nén không gian khóa khổng lồ về bảng kích thước $M$ tỉ lệ với $N$ và xử lý đụng độ bằng thuật toán.
> 4. (a) $5+6+6+9+9+3+4+1+1 = 44$ (tổng lớn nhất chỉ là $81$, nên các ô $82\text{--}100$ không bao giờ chạm tới—chắc chắn có ít nhất $19$ đụng độ với $100$ khóa). (b) $566+993+411 = 1970$ (miền $0\text{--}2997$, vẫn cần nén theo modulo). (c) $566993411 \bmod 101 = 15$ (dùng mọi chữ số và rơi gọn trong $[0, 100]$).
> 5. Vì $1000 = 10^3$, $k \bmod 1000$ chỉ phụ thuộc ba chữ số cuối, dồn các bội số của $10$ vào vỏn vẹn $100$ giỏ. Số nguyên tố $1009$ nguyên tố cùng nhau với $10$, phân tán các khóa có quy luật ra khắp toàn bảng.
> 6. Trước `remove(26)`: `[4]: 37 -> 26 -> 15`, `[6]: 17`. Sau `remove(26)`: `[4]: 37 -> 15`, `[6]: 17`.
> 7. `8` $\to$ ô 1; `15` $\to$ đụng độ tại 1, sang ô 2; `22` $\to$ đụng độ tại 1 và 2, sang ô 3. Nếu ô 2 của `15` chuyển thành `EMPTY`, `Retrieve(22)` kiểm tra ô 1 (`8`), sang ô 2 thấy `EMPTY` và dừng sớm trả về `false`. Đánh dấu ô 2 là `DELETED` giúp `Retrieve(22)` tiếp tục dò tới ô 3.
> 8. Vì $0 \le k \bmod P \le P-1$ nên $1 \le h_2(k) \le P < M$. Do đó $h_2(k) \neq 0$, và vì $M$ nguyên tố với $h_2(k) < M$, ta có $\gcd(h_2(k), M) = 1$, nên các bội của $h_2(k)$ đi qua toàn bộ $M$ ô theo modulo $M$.
> 9. `delete[] buckets` chỉ giải phóng mảng con trỏ `Node*`, làm rò rỉ toàn bộ các `Node` cấp phát động nằm trong từng dây chuyền. LeakSanitizer của AddressSanitizer sẽ báo lỗi rò rỉ bộ nhớ cấp phát từ `new Node` khi chương trình kết thúc.
> 10. Cấp phát mỗi bản ghi hồ sơ đúng một lần và duy trì hai bảng băm separate chaining (một bảng theo khóa `user_id`, một bảng theo khóa `email`) có các nút trỏ tới bản ghi dùng chung đó (S48). Cả hai phép tra cứu đều đạt thời gian kỳ vọng $O(1 + \alpha)$; với báo cáo sắp xếp mỗi năm một lần, trích xuất $50.000$ con trỏ/bản ghi rồi sắp xếp trong $O(N \log N)$.

## Tài liệu tham khảo

- dbtien, *Data Structures: Abstract Data Types & Hashing*, local lecture, slides 1–61.

[[vi/Library/data-structures-and-algorithms/index|Trước · Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|Tiếp · Đệ quy và Danh sách liên kết đệ quy]]
