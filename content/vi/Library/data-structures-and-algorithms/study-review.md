---
title: "Cấu trúc dữ liệu & Giải thuật — Ôn tập tổng hợp"
note_id: data-structures-and-algorithms-study-review
lang: vi
type: article
description: "Chọn và mô phỏng đúng cấu trúc dữ liệu hoặc giải thuật qua bảng băm, cây cân bằng, heap, đồ thị và sắp xếp."
subject: data-structures-and-algorithms
order: 99
tags: [data-structures, algorithms, study-review]
sources:
  - "dbtien — Data Structures (local lecture series, Topics 1–10; see individual lessons for slide ranges)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "5f7a9bd35e7b"
---

> [!info] Cách dùng tài liệu ôn tập
> Hãy tự dự đoán câu trả lời trước khi mở từng phần `<details>` hoặc xem lời giải từng bước. Trang này kết nối các bất biến xuyên suốt cả mười bài học thay vì nhắc lại cú pháp rời rạc.

## Bài toán tổng hợp: Định tuyến, đánh chỉ mục và xếp lịch đội xe giao hàng

Giả sử một trung tâm điều phối vận chuyển xử lý ba nhóm tác vụ trên cùng tập bản ghi đơn hàng và mạng lưới tuyến đường:

1. **Tra cứu kiện hàng theo mã vận đơn:** Hàng triệu kiện hàng quét qua cổng cần tra cứu, chèn và xóa kỳ vọng $O(1)$ theo khóa nguyên, không cần duyệt theo thứ tự tăng dần.
2. **Hàng đợi điều phối & lưu trữ có thứ tự:** Các đơn đang chờ cần lấy ra theo độ ưu tiên cao nhất, trong khi bảng kê lịch sử vẫn phải duyệt theo khoảng khóa ngay cả khi mã đơn đến theo thứ tự tăng dần.
3. **Kéo cáp và định tuyến giao hàng:** Các trạm `0..5` tạo thành đồ thị vô hướng có trọng số không âm; hệ thống vừa cần (a) tổng chi phí nối mạng thấp nhất kết nối toàn bộ trạm, vừa cần (b) đường đi ngắn nhất từ trạm `0` tới từng kho, sau đó sắp xếp nhật ký trễ `6` phần tử `[38, 16, 27, 39, 12, 27]`.

### 1. Chọn cấu trúc nào để đánh chỉ mục mã đơn so với bảng kê có thứ tự?

Với tra cứu chính xác theo khóa, **Bảng băm (Hash Table)** (dùng kích thước bảng là số nguyên tố $M$ kết hợp nối kết riêng hoặc băm kép) cho tốc độ kỳ vọng $O(1)$, trong khi mảng có thứ tự tốn $O(N)$ thao tác dịch chuyển khi chèn và danh sách liên kết chưa sắp xếp tốn $O(N)$ khi tìm kiếm. Nếu bảng kê lịch sử vừa cần giữ thứ tự khóa vừa phải đảm bảo $O(\log N)$ ngay cả khi dữ liệu đến theo chuỗi tăng dần (`10, 20, 30, ...`), BST thường sẽ suy biến thành chuỗi chiều cao $N$, nên ta phải dùng cây tìm kiếm tự cân bằng (**AVL**, **2-3 / 2-3-4**, **Đỏ-Đen**, hoặc **B-Tree** nếu lưu theo khối đĩa).

### 2. Vì sao hàng đợi điều phối ưu tiên dùng Max-Heap thay vì BST cân bằng?

**Max-Heap** cài đặt trên mảng liên tiếp đảm bảo phần tử lớn nhất luôn ở gốc với thao tác xem đỉnh $O(1)$ và thêm/xóa đỉnh $O(\log N)$ mà không cần lưu con trỏ con hay thực hiện phép xoay cây. Tuy nhiên, nếu người vận hành muốn duyệt toàn bộ đơn theo thứ tự tăng dần hoặc tìm trung vị tùy ý, Heap không phù hợp vì bất biến heap chỉ ràng buộc cha với con chứ không sắp thứ tự giữa nhánh trái và nhánh phải.

### 3. Cây khung nhỏ nhất (MST) có luôn chứa cây đường đi ngắn nhất (Dijkstra) không?

Không nhất thiết. **Cây khung nhỏ nhất** (Prim hoặc Kruskal) tối thiểu hóa *tổng trọng số của toàn bộ các cạnh được chọn* trên cả đồ thị, trong khi **thuật toán Dijkstra** tối thiểu hóa *tổng chi phí tích lũy từ một đỉnh nguồn* `0` tới từng đỉnh đích. Ví dụ: nếu `(0, 1) = 4`, `(1, 2) = 2` và `(0, 2) = 5`, MST chọn `(1, 2) = 2` và `(0, 1) = 4` (tổng chi phí toàn mạng là `6`, rẻ hơn lấy cạnh `5` kết hợp `4` thành `9`), trong khi Dijkstra từ `0` đi thẳng `0 -> 2` với độ dài `5 < 6`.

### 4. Thuật toán sắp xếp $O(N \log N)$ nào đảm bảo cận trên ngay cả trong trường hợp xấu nhất?

Trên mảng, **Mergesort** đảm bảo $\Theta(N \log_2 N)$ phép so sánh với *mọi* hoán vị đầu vào (`[38, 16, 27, 39, 12, 27] -> [12, 16, 27, 27, 38, 39]`) nhưng đổi lại cần mảng phụ $O(N)$ (trên danh sách liên kết đơn thì có thể nối lại con trỏ với bộ nhớ heap phụ $O(1)$). **Quicksort** chạy tại chỗ với ngăn xếp trung bình $O(\log N)$, nhưng suy biến thành $O(N^2)$ nếu chọn chốt kém trên dữ liệu đã sắp hoặc ngược thứ tự; **Heapsort** đảm bảo $O(N \log N)$ trong trường hợp xấu nhất cùng bộ nhớ phụ $O(1)$.

## Bảng tổng hợp độ phức tạp & bất biến

| Cấu trúc / Giải thuật | Tìm kiếm / Truy cập | Chèn | Xóa | Bất biến / Ràng buộc cốt lõi |
| --- | --- | --- | --- | --- |
| Hash Table (Chaining) | $O(1)$ TB / $O(N)$ | $O(1)$ đầu DSLK | $O(1)$ TB | $M$ nguyên tố, giữ hệ số tải $\alpha = N/M$ nhỏ |
| Hash Table (Double Hash) | $O(1)$ TB / $O(N)$ | $O(1)$ TB | Đánh dấu tombstone | $h_2(k) \ne 0$, bảng chưa đầy ($\alpha < 1$) |
| BST thường | $O(\log N)$ TB / $O(N)$ | $O(\log N)$ TB / $O(N)$ | $O(\log N)$ TB / $O(N)$ | `left < key < right`; dữ liệu tăng dần gây lệch |
| Cây AVL | $O(\log N)$ xấu nhất | $O(\log N)$ xấu nhất | $O(\log N)$ xấu nhất | $|H_L - H_R| \le 1$ tại mọi nút |
| 2-3 / 2-3-4 / Đỏ-Đen | $O(\log N)$ xấu nhất | $O(\log N)$ xấu nhất | $O(\log N)$ xấu nhất | Chiều cao đen / độ sâu lá đồng nhất |
| B-Tree (bậc $m$) | $O(\log_m N)$ lần đọc | $O(\log_m N)$ | $O(\log_m N)$ | Nút khác gốc giữ $\lfloor m/2 \rfloor$ đến $m-1$ khóa |
| Binary Max-Heap | $O(1)$ chỉ lấy max | $O(\log N)$ | $O(\log N)$ pop max | Cây nhị phân đầy đủ + `parent >= child` |
| DFS / BFS | $O(V + E)$ (ds kề) | — | — | Cùng tập đỉnh liên thông, khác thứ tự duyệt |
| Prim / Kruskal (MST) | $O(E \log V)$ | — | — | Đồ thị vô hướng liên thông, $V-1$ cạnh |
| Dijkstra | $O((V + E)\log V)$ | — | — | Bắt buộc trọng số cạnh không âm |
| Insertion / Shell ($5,3,1$) | Tốt nhất $O(N)$ / Xấu $O(N^2)$ | — | — | Bước nhảy Shell tránh bội chung lũy thừa của $2$ |
| LSD Radix Sort | $O(d(N + b))$ | — | — | Bắt buộc phân nhóm ổn định qua từng vòng |
| Mergesort / Quicksort | $\Theta(N \log N)$ / TB $O(N \log N)$ | — | — | Mergesort mảng tốn $O(N)$ phụ; Quick xấu nhất $O(N^2)$ |

## Các cặp khái niệm dễ nhầm lẫn

| Cặp khái niệm | Điểm giống nhau | Khác biệt cốt lõi |
| --- | --- | --- |
| **Full vs Complete Binary Tree** | Đều có hình dạng chặt chẽ | **Full** có *mọi* lá nằm ở mức $h$ và nút mức $< h$ đều có 2 con; **Complete** lấp đầy mức $1..h-1$ và lấp mức $h$ liên tục **từ trái sang phải**. |
| **Chu trình Euler vs Chu trình Hamilton** | Đều đi vòng kín trên đồ thị | **Euler** đi qua mỗi **cạnh** đúng một lần (kiểm tra bậc chẵn trong $O(V+E)$); **Hamilton** đi qua mỗi **đỉnh** đúng một lần (NP-khó). |
| **Separate Chaining vs Linear Probing** | Đều xử lý đụng độ băm | **Chaining** móc phần tử đụng độ vào danh sách liên kết ở mỗi bucket; **Linear probing** dò ô trống kế tiếp trong mảng, dễ tụ cụm sơ cấp và cần tombstone khi xóa. |
| **Chèn vào cây 2-3 vs 2-3-4** | Đều giữ mọi lá cùng mức | **Cây 2-3** chèn xuống lá trước rồi tách nút tràn **từ dưới lên**; **Cây 2-3-4** tách trước nút 4 đầy ngay **từ trên xuống**. |
| **DFS vs BFS** | Đều thăm mọi đỉnh liên thông | **DFS** dùng ngăn xếp/đệ quy đi sâu hết nhánh rồi quay lui; **BFS** dùng hàng đợi FIFO loang theo từng lớp khoảng cách bước nhảy. |

## Một bài tập vận dụng cho từng bài học

Hãy tự dự đoán kết quả trước khi mở phần giải thích.

[[vi/Library/data-structures-and-algorithms/table-adt-and-hashing|Bài 1 — Table ADT và bảng băm]]

<details>
<summary>Nếu xóa một khóa khỏi bảng băm đánh địa chỉ mở bằng cách ghi trực tiếp trạng thái EMPTY thay vì tombstone, lỗi gì sẽ xảy ra?</summary>

Các lần tìm kiếm sau đó cho những khóa từng đụng độ và trượt qua ô vừa xóa sẽ dừng sớm khi gặp <code>EMPTY</code> và báo sai là "không tìm thấy", dù khóa cần tìm vẫn đang nằm phía sau trên chuỗi dò.

</details>

[[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|Bài 2 — Đệ quy và danh sách liên kết đệ quy]]

<details>
<summary>Khi xóa phần tử đệ quy trên danh sách liên kết, vì sao tham số con trỏ phải truyền theo tham chiếu (<code>Node*& head</code>) thay vì truyền theo giá trị?</summary>

Khi gặp nút cần xóa, lệnh gán <code>head = nextNode</code> phải sửa trực tiếp con trỏ phía gọi (tức con trỏ gốc bên ngoài hoặc trường `next` của nút đứng ngay trước đó). Truyền `Node*` theo giá trị chỉ đổi bản sao cục bộ và làm con trỏ cũ trỏ vào vùng nhớ đã giải phóng sau lệnh `delete`.

</details>

[[vi/Library/data-structures-and-algorithms/trees-and-binary-search-trees|Bài 3 — Cây và Cây tìm kiếm nhị phân]]

<details>
<summary>Giả sử ta chèn các khóa theo thứ tự tăng dần vào BST thường rồi duyệt inorder so với preorder. Chiều cao cây và chi phí duyệt thay đổi ra sao?</summary>

Mỗi khóa mới đều đi vào con phải, tạo thành chuỗi lệch có chiều cao đếm nút bằng $N$ (tìm kiếm tốn $O(N)$). Khi mọi nhánh trái đều rỗng, thứ tự duyệt inorder trùng hoàn toàn với preorder và hiệu năng từ $O(\log N)$ suy biến thành tuyến tính $O(N)$.

</details>

[[vi/Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Bài 4 — Thao tác BST và Cây 2-3]]

<details>
<summary>Vì sao nút kế nhiệm inorder của một nút bị xóa trong BST không bao giờ có hai con?</summary>

Theo định nghĩa, nút kế nhiệm inorder là nút ngoài cùng bên trái của cây con bên phải. Vì là nút trái nhất nên con trỏ `left` của nó bắt buộc là `nullptr`; do đó nó có tối đa một con (duy nhất nhánh phải), quy bài toán xóa về trường hợp `0` hoặc `1` con.

</details>

[[vi/Library/data-structures-and-algorithms/balanced-search-trees|Bài 5 — Cây tìm kiếm cân bằng]]

<details>
<summary>Chèn dãy <code>10, 20, 30</code> vào cây AVL rỗng cần phép xoay khác với dãy <code>10, 30, 20</code>. Mỗi trường hợp dùng phép xoay nào?</summary>

`10, 20, 30` tạo lệch phải-phải (`RR`) tại `10`, sửa bằng **xoay trái đơn** quanh `10` (đưa `20` lên gốc). `10, 30, 20` tạo đường zíc-zắc phải-trái (`RL`: `10 -> phải 30 -> trái 20`), cần **xoay kép** (xoay phải tại `30`, rồi xoay trái tại `10`, cũng đưa `20` lên làm gốc).

</details>

[[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|Bài 6 — Heap, Hàng đợi ưu tiên và Duyệt đồ thị]]

<details>
<summary>Một Max-Heap bất kỳ có tìm được phần tử nhỏ nhất hoặc kiểm tra sự tồn tại của khóa <code>42</code> trong thời gian $O(\log N)$ không?</summary>

Không. Bất biến Heap chỉ ràng buộc cha với con chứ không xếp thứ tự giữa các lá hay hai nhánh con, nên phần tử nhỏ nhất có thể nằm ở *bất kỳ* nút lá nào ($\lceil N/2 \rceil$ ứng viên) và tìm `42` không thể loại bỏ hoàn toàn một nửa cây—cả hai đều cần $\Theta(N)$ trong trường hợp xấu nhất.

</details>

[[vi/Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Bài 7 — Cây khung nhỏ nhất, Đồ thị Euler và Hamilton]]

<details>
<summary>Một đồ thị liên thông có bậc các đỉnh là <code>[2, 4, 4, 3, 3]</code>. Có thể vẽ qua mỗi cạnh đúng một lần rồi quay về đúng điểm xuất phát không?</summary>

Không. Một **chu trình Euler** quay lại đỉnh đầu đòi hỏi **mọi** đỉnh đều có bậc chẵn. Vì đồ thị có **2** đỉnh bậc lẻ (`3`), ta chỉ có một **đường đi Euler** hở, bắt buộc xuất phát từ một đỉnh bậc lẻ và kết thúc ở đỉnh bậc lẻ còn lại.

</details>

[[vi/Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Bài 8 — Đường đi ngắn nhất, Đồ thị phẳng và Ghép cặp hai phía]]

<details>
<summary>Vì sao chỉ cần một cạnh trọng số âm cũng đủ phá vỡ tính đúng đắn tham lam của Dijkstra dù đồ thị không có chu trình âm?</summary>

Dijkstra giả định rằng khi đã lấy ra đỉnh chưa thăm có khoảng cách nhỏ nhất `v`, mọi đỉnh chưa thăm khác `w` đều có `dist[w] >= dist[v]` nên không thể đi vòng qua `w` để làm ngắn `v` thêm nữa. Một cạnh âm `(w, v)` khiến `dist[w] + w(w, v) < dist[v]` xảy ra *sau khi* `v` đã bị chốt cố định.

</details>

[[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|Bài 9 — Sắp xếp lặp và Radix Sort]]

<details>
<summary>Giả sử LSD Radix Sort phân nhóm các mã 3 chữ cái theo cột 2, cột 1 rồi cột 0 nhưng dùng bucket không ổn định (đảo lộn các khóa hòa). Kết quả cuối có còn đúng thứ tự từ điển không?</summary>

Không. Ở lượt cuối tại cột `0` (chữ cái có trọng số cao nhất), các khóa trùng ký tự đầu cần giữ nguyên thứ tự tương đối ở cột `1` và cột `2` mà các lượt trước đã sắp. Phân nhóm không ổn định sẽ phá vỡ thứ tự đã thiết lập ở các chữ số thấp hơn.

</details>

[[vi/Library/data-structures-and-algorithms/mergesort-and-quicksort|Bài 10 — Mergesort và Quicksort]]

<details>
<summary>Vì sao Mergesort trên danh sách liên kết đơn đạt $O(N \log N)$ mà không cần cấp phát mảng phụ $O(N)$ như Mergesort trên mảng?</summary>

Trên danh sách liên kết, việc trộn hai nửa đã sắp thành một dãy có thứ tự chỉ cần nối lại các con trỏ `next` sẵn có với bộ nhớ heap phụ $O(1)$ (cộng $O(\log N)$ ngăn xếp đệ quy). Trên mảng, việc trộn tại chỗ mà không ghi đè phần tử chưa đọc không thể làm đơn giản trong thời gian tuyến tính nếu thiếu mảng tạm.

</details>

---

**Điều hướng:** [[vi/Library/data-structures-and-algorithms/mergesort-and-quicksort|← Bài trước: Mergesort và Quicksort]] · [[vi/Library/data-structures-and-algorithms/index|Trang chủ môn học]]
