---
title: "Bài 7 — Cây khung, Cây khung nhỏ nhất, Đồ thị Euler và Hamilton"
note_id: data-structures-and-algorithms-spanning-trees-euler-and-hamilton
lang: vi
type: article
description: "Làm thế nào để kết nối mọi đỉnh với tổng chi phí nhỏ nhất, và khi nào một hành trình liên tục có thể đi qua mỗi cạnh hoặc mỗi đỉnh đúng một lần?"
subject: data-structures-and-algorithms
order: 7
tags: ["data-structures", "algorithms", "graphs", "mst", "eulerian-graph", "hamiltonian-cycle"]
sources:
  - "dbtien — Data Structures: Spanning Trees, MST, Euler & Hamilton Graphs (local lecture, slides 1–14)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
translation_status: current
source_revision: "09176fed0b43"
---

> [!info] Cách đọc ghi chú này
> **Quy ước đánh số trang** — Ký hiệu như **(S6)** chỉ slide 6 trong bộ bài giảng 14 slide `dbtien — Data Structures: Spanning Trees, MST, Euler & Hamilton Graphs`.
> **Thứ tự đọc** — Đây là Bài 7 trong chuỗi Cấu trúc dữ liệu & Giải thuật, tiếp nối [[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|Heap và Duyệt đồ thị]] và đứng trước [[vi/Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Đường đi ngắn nhất, Tính phẳng và Cặp ghép]].
> **Phạm vi và ranh giới** — Phần văn bản chính diễn giải lại nội dung từ slide. Các mục hoặc hộp **Supplementary** bổ sung chứng minh hình thức (như tính chất lát cắt), làm rõ chi tiết sơ đồ, phân tích trường hợp biên và chương trình C++17 đã chạy kiểm chứng.

> [!abstract] Nguồn và phạm vi
> Ghi chú này trình bày cây khung, Cây khung nhỏ nhất (thuật toán Prim và Kruskal), đường đi và chu trình Euler, chu trình Hamilton, bài toán Người bán hàng (TSP) và định lý Ore (S1–S14). Nội dung đã hoàn chỉnh; việc rà soát của tác giả và rà soát bản quyền đang chờ xử lý.

## Vì sao bài này quan trọng

Hãy hình dung một mạng điện nông thôn gồm máy phát điện tại đỉnh `0` và 11 ngôi làng được đánh số từ `1` đến `11` (S5–S6). Giữa các cặp địa điểm có 29 tuyến dây cáp tiềm năng, mỗi tuyến kèm một chi phí lắp đặt. Ta muốn mọi ngôi làng đều có điện với tổng chi phí thấp nhất. Việc kéo thêm một đoạn cáp tạo thành vòng khép kín không cấp điện thêm cho ngôi làng nào mới mà chỉ gây lãng phí dây dẫn—do đó mạng lưới tối ưu phải là một **cây** bao phủ toàn bộ 12 đỉnh.

Khi mạng lưới đã hình thành, hai bài toán lập lộ trình hoàn toàn khác nhau xuất hiện trên đồ thị, thoạt nhìn có vẻ na ná nhau:

1. **Kiểm tra toàn bộ tuyến dây (Euler, S8–S11):** Một kỹ thuật viên muốn đi qua mỗi đoạn cáp hoặc cây cầu *đúng một lần* không nhấc bút, và lý tưởng nhất là quay về điểm xuất phát.
2. **Thăm toàn bộ địa điểm (Hamilton, S12–S14):** Một xe giao hàng muốn ghé qua mỗi ngôi làng *đúng một lần* rồi quay về kho với tổng quãng đường nhỏ nhất.

Dù cùng hỏi về một hành trình liên tục duy nhất, bài toán thứ nhất được quyết định ngay lập tức bằng cách đếm bậc chẵn lẻ của các đỉnh, trong khi bài toán thứ hai lại thuộc lớp NP-khó trong trường hợp tổng quát. Hiểu *vì sao* một bài toán rút gọn về kiểm tra tính chẵn lẻ cục bộ còn bài toán kia chưa có thuật toán thời gian đa thức chính là trọng tâm của bài học này.

**Lộ trình**

1. Định nghĩa cây, cây khung và ngưỡng $N - 1$ cạnh đối với đồ thị liên thông (S3–S5).
2. Suy ra cơ sở của Cây khung nhỏ nhất qua tính chất lát cắt, rồi theo dõi thuật toán **Prim** và **Kruskal** trên mạng 12 ngôi làng (S4–S7).
3. Đặc trưng hóa **đường đi Euler** và **chu trình Euler** theo tính chẵn lẻ của bậc đỉnh và giải câu đố vẽ một nét trên hình 5 đỉnh (S8–S11).
4. Phân biệt **chu trình Hamilton** và **bài toán Người bán hàng (TSP)** với hành trình Euler, rồi kiểm tra **định lý Ore** ở các trường hợp biên (S12–S14).
5. Chạy một chương trình C++17 hoàn chỉnh để kiểm chứng Prim, Kruskal và thuật toán dựng đường đi Euler trên các đồ thị của bài giảng.

**Trước khi bắt đầu** — [[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|Heap và Duyệt đồ thị]] (min-heap nhị phân / hàng đợi ưu tiên, danh sách kề, thành phần liên thông và duyệt đồ thị) cùng [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] (ký hiệu tiệm cận và thuật ngữ đồ thị).

## 1. Cây khung và bài toán kết nối chi phí nhỏ nhất

*Lý thuyết — S3–S6*

### 1.1 Cây, cây khung và quy tắc $N - 1$ cạnh

Một **cây (tree)** là đồ thị vô hướng, liên thông và **không chứa chu trình** (S3). Cho đồ thị vô hướng liên thông $G = (V, E)$ gồm $N = |V|$ đỉnh, một **cây khung (spanning tree)** $T = (V, E_T)$ là đồ thị con chứa **toàn bộ $N$ đỉnh** của $G$, sử dụng một tập con cạnh $E_T \subseteq E$ và bản thân $T$ là một cây.

Ba nhận xét cấu trúc sau chi phối mọi đồ thị vô hướng liên thông có $N$ đỉnh (S3):

1. **Có ít nhất $N - 1$ cạnh:** Bắt đầu từ $N$ đỉnh cô lập, ta có $N$ thành phần liên thông riêng biệt. Mỗi cạnh được thêm vào chỉ có thể gộp tối đa hai thành phần khác nhau thành một, tức giảm số thành phần đi nhiều nhất là $1$. Để đưa $N$ thành phần về $1$ thành phần liên thông duy nhất, ta cần ít nhất $N - 1$ lần gộp, suy ra phải có ít nhất $N - 1$ cạnh.
2. **Liên thông với đúng $N - 1$ cạnh thì không có chu trình:** Nếu chỉ với $N - 1$ cạnh mà đã gộp được $N$ thành phần về $1$, thì *mỗi cạnh* bắt buộc phải nối hai thành phần chưa liên thông trước đó. Bất kỳ cạnh nào nối hai đỉnh đã nằm trong cùng thành phần sẽ lãng phí một lượt gộp và tạo chu trình, khiến phần còn lại không thể nối hết $N$ đỉnh chỉ trong $N - 1$ cạnh.
3. **Liên thông với nhiều hơn $N - 1$ cạnh thì có ít nhất một chu trình:** Lấy một cây khung $T$ trên $N$ đỉnh; cây này đã dùng $N - 1$ cạnh và tạo ra đúng một đường đi duy nhất giữa mọi cặp đỉnh. Khi thêm dù chỉ một cạnh $(u, v)$ nữa, ta tạo ra đường nối thứ hai giữa $u$ và $v$, khép thành một chu trình cùng với đường đi trên cây từ $u$ đến $v$.

Hãy đối chiếu cây khung hợp lệ với hai trường hợp gần đúng dễ nhầm: một đồ thị 12 đỉnh có 11 cạnh nhưng chứa một tam giác chắc chắn bị ngắt thành ít nhất hai thành phần liên thông (vì cạnh thứ ba của tam giác đã lãng phí một lượt gộp), còn một đồ thị liên thông 12 đỉnh có 12 cạnh thì chắc chắn chứa ít nhất một chu trình.

| Tính chất của đồ thị vô hướng $N$ đỉnh | Số cạnh $\|E\|$ | Liên thông? | Không chu trình? | Là cây khung? |
| --- | --- | --- | --- | --- |
| Rừng không liên thông | $< N - 1$ | Không | Có thể | Không |
| Cây / Cây khung | $= N - 1$ | Có | Có | Có |
| Đồ thị liên thông có đúng 1 chu trình | $= N$ | Có | Không | Không |
| Có chu trình trong $N - 1$ cạnh | $= N - 1$ | Không | Không | Không |

<details>
<summary>Tự kiểm tra — Một đồ thị liên thông có 12 đỉnh có thể chỉ có 10 cạnh không? Còn nếu đồ thị 12 đỉnh có 11 cạnh và chứa một chu trình thì sao?</summary>

1. **12 đỉnh, 10 cạnh:** Không thể liên thông. Bắt đầu từ 12 thành phần, 10 cạnh thực hiện được tối đa 10 phép gộp, nên còn lại ít nhất $12 - 10 = 2$ thành phần rời nhau.
2. **12 đỉnh, 11 cạnh và có chu trình:** Cũng không thể liên thông. Ít nhất một cạnh nằm gọn bên trong một thành phần đã liên thông (tạo chu trình), nên chỉ còn tối đa 10 cạnh thực sự gộp thành phần, để lại ít nhất 2 thành phần rời nhau.

</details>

### 1.2 Cây khung nhỏ nhất và bài toán kéo điện cho các ngôi làng

Khi mỗi cạnh $e \in E$ mang một trọng số số học $w(e)$, một **Cây khung nhỏ nhất (Minimum Spanning Tree — MST)** là cây khung có tổng trọng số các cạnh $\sum_{e \in E_T} w(e)$ nhỏ nhất có thể trong tất cả các cây khung của $G$ (S4).

Slide 4 minh họa một MST trên đồ thị có trọng số 10 đỉnh (nguồn Wikipedia): MST chọn $9$ cạnh in đậm có trọng số `3, 2, 2, 8, 8, 7, 4, 1, 3` (tổng trọng số bằng $38$), và bỏ qua các cạnh nặng hơn tạo chu trình như `6`, `4`, `9`, `18` vì hai đầu của chúng đã được nối qua các đường đi nhẹ hơn.

Ví dụ xuyên suốt chính của bài giảng là bài toán **Kéo điện cho các ngôi làng (Electricity for villages)** (S5–S6): trạm phát điện đặt tại nút `0`, các ngôi làng nằm ở các nút từ `1` đến `11` (tổng cộng $N = 12$ đỉnh), cùng 29 tuyến cáp ứng cử viên kèm chi phí lắp đặt:

| Nhóm đầu mút | Các cạnh ứng cử viên `(u, v, cost)` |
| --- | --- |
| Từ trạm phát `0` | `(0,1,1)`, `(0,2,2)`, `(0,5,3)`, `(0,6,4)` |
| Cụm trên bên trái (`1..4`) | `(1,2,5)`, `(1,5,6)`, `(1,3,7)`, `(2,6,10)`, `(2,4,11)`, `(3,5,8)`, `(4,6,12)` |
| Cầu nối trung tâm (`3..9`) | `(3,7,13)`, `(3,9,14)`, `(5,7,15)`, `(5,6,16)`, `(5,8,17)`, `(6,9,18)`, `(6,8,19)` |
| Các làng vòng ngoài (`4, 7..11`) | `(4,10,20)`, `(4,11,21)`, `(7,8,22)`, `(7,9,23)`, `(8,11,24)`, `(9,10,25)`, `(10,11,26)`, `(7,10,27)`, `(8,10,28)`, `(5,10,29)`, `(6,11,31)` |

> [!note] Supplementary — Làm rõ nhãn cạnh `(6, 9)` trong hình vẽ của slide
> Trong hình minh họa ở slide S6, đoạn nối chéo giữa làng `6` và làng `9` bị in chồng hai con số `18` và `30` (và trọng số `9` không xuất hiện trên hình). Như quá trình theo dõi và mã C++ kiểm chứng ở Mục 5 cho thấy, làng `9` gia nhập MST qua cạnh `(3, 9)` trọng số `14`, còn `6` đã liên thông với `3` qua đường `6 - 0 - 1 - 3`. Vì vậy cạnh `(6, 9)` tạo chu trình và bị loại bất kể trọng số của nó là `18` hay `30`, đều cho cùng một cây khung nhỏ nhất với tổng chi phí `113`.

Vì sao một thuật toán tham lam có thể xây dựng MST mà không cần quay lui? Cơ sở lý thuyết nằm ở **Tính chất lát cắt (Cut Property)** (Supplementary):

> [!note] Supplementary — Vì sao cạnh nhẹ nhất băng qua lát cắt luôn an toàn
> Phân hoạch tập đỉnh $V$ thành hai tập con khác rỗng $S$ và $V \setminus S$ (gọi là một **lát cắt / cut**). Gọi $e = (u, v)$ là một cạnh có **trọng số nhỏ nhất có thể** trong số tất cả các cạnh có một đầu thuộc $S$ và đầu kia thuộc $V \setminus S$. Khi đó luôn tồn tại một MST chứa $e$.
>
> **Chứng minh bằng phép thế:** Giả sử có một MST $T^*$ *không* chứa $e$. Vì $T^*$ là cây khung nên trong $T^*$ đã có một đường đi duy nhất $P$ nối $u \in S$ tới $v \in V \setminus S$. Do $P$ xuất phát bên trong $S$ và kết thúc ngoài $S$, ít nhất một cạnh $e'$ trên $P$ phải băng qua lát cắt giữa $S$ và $V \setminus S$. Xóa $e'$ làm $T^*$ tách thành hai cây, và thêm $e$ sẽ nối lại thành một cây khung mới $T' = (T^* \setminus \{e'\}) \cup \{e\}$. Vì $e$ nhẹ nhất qua lát cắt nên $w(e) \le w(e')$, suy ra:
>
> $$w(T') = w(T^*) - w(e') + w(e) \le w(T^*)$$
>
> Vì $T^*$ đã đạt cực tiểu nên $T'$ cũng là một MST và có chứa $e$.

<details>
<summary>Tự kiểm tra — Điều gì xảy ra với tính duy nhất nếu hai cạnh trong đồ thị có cùng trọng số?</summary>

Nếu trọng số các cạnh có thể bằng nhau, **tổng trọng số nhỏ nhất** của MST vẫn là duy nhất tuyệt đối, vì mọi MST đều tối thiểu hóa cùng một tổng mục tiêu. Tuy nhiên, **tập hợp các cạnh được chọn** có thể không còn duy nhất: ví dụ trong một tam giác có ba cạnh trọng số `5, 5, 5`, chọn bất kỳ hai cạnh nào đều tạo thành một MST hợp lệ với tổng chi phí bằng `10`.

</details>

## 2. Thuật toán Prim và thuật toán Kruskal

*Lý thuyết — S6–S7*

Cả thuật toán Prim lẫn thuật toán Kruskal đều khai thác Tính chất lát cắt, nhưng cách tổ chức tìm kiếm khác nhau: Prim nuôi lớn **một cây liên thông duy nhất** từ một đỉnh gốc, còn Kruskal duyệt **các cạnh theo thứ tự tăng dần toàn cục** và gộp dần một rừng các thành phần.

### 2.1 Thuật toán Prim: mở rộng từ trạm phát điện

Thuật toán Prim bắt đầu từ một đỉnh gốc tùy ý—ở đây là trạm phát điện tại đỉnh `0` (S6). Duy trì tập $S$ gồm các đỉnh đã có điện. Ở mỗi bước:

1. Xét mọi cạnh băng qua lát cắt $(S, V \setminus S)$—tức các cạnh có một đầu đã có điện trong $S$ và đầu kia chưa có điện ngoài $S$.
2. Chọn một cạnh băng qua lát cắt có trọng số nhỏ nhất $(u, v)$ với $u \in S$ và $v \notin S$.
3. Thêm cạnh $(u, v)$ vào MST và đưa đỉnh $v$ vào $S$.
4. Lặp lại cho đến khi $|S| = N$ (đủ $N - 1$ đoạn cáp).

Vì sao Prim đúng? Tại mỗi vòng lặp, $(S, V \setminus S)$ là một lát cắt hợp lệ, và Prim chọn cạnh rẻ nhất băng qua nó. Theo Tính chất lát cắt, mọi cạnh được chọn đều an toàn cho một MST; và vì mỗi bước chỉ nạp đúng một đỉnh mới vào $S$, chu trình không bao giờ xuất hiện và thuật toán dừng sau $N - 1$ lần thêm cạnh.

> [!example] Ví dụ — Theo dõi Prim trên mạng lưới 12 ngôi làng (S6)
> Khởi tạo $S = \{0\}$, tổng chi phí $= 0$. Ở mỗi bước, ta chọn cạnh rẻ nhất nối từ $S$ tới một đỉnh trong $V \setminus S$:
>
> | Bước | Cạnh được chọn | Trọng số | Đỉnh mới thêm | Các cạnh nhẹ/bằng bị bỏ qua trong heap | Tổng chi phí tích lũy |
> | --- | --- | --- | --- | --- | --- |
> | 1 | `(0, 1)` | `1` | `1` | — | `1` |
> | 2 | `(0, 2)` | `2` | `2` | — | `3` |
> | 3 | `(0, 5)` | `3` | `5` | — | `6` |
> | 4 | `(0, 6)` | `4` | `6` | — | `10` |
> | 5 | `(1, 3)` | `7` | `3` | `(1,2)=5`, `(1,5)=6` (hai đầu đều đã trong $S$) | `17` |
> | 6 | `(2, 4)` | `11` | `4` | `(3,5)=8`, `(2,6)=10` (hai đầu đều đã trong $S$) | `28` |
> | 7 | `(3, 7)` | `13` | `7` | `(4,6)=12` (`4, 6` đều đã trong $S$) | `41` |
> | 8 | `(3, 9)` | `14` | `9` | — | `55` |
> | 9 | `(5, 8)` | `17` | `8` | `(5,7)=15`, `(5,6)=16` (hai đầu đều trong $S$) | `72` |
> | 10 | `(4, 10)` | `20` | `10` | `(6,9)=18`, `(6,8)=19` (hai đầu đều trong $S$) | `92` |
> | 11 | `(4, 11)` | `21` | `11` | — | `113` |
>
> Toàn bộ 12 đỉnh (`0..11`) đã được cấp điện bằng 11 đoạn cáp với tổng chi phí bằng **113**.

Về mặt cài đặt, nếu đồ thị lưu bằng ma trận kề `a[n][n]` (S5) và ta duy trì mảng `min_edge[v]` lưu chi phí nối rẻ nhất từ $S$ tới từng đỉnh chưa thăm $v$, Prim chạy trong thời gian $O(V^2)$. Khi dùng danh sách kề kết hợp min-heap nhị phân (đã học ở [[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|Heap và Duyệt đồ thị]]), mỗi đỉnh và cạnh chỉ phát sinh thao tác heap tốn tối đa $O(\log V)$, cho độ phức tạp $O((V + E)\log V)$—tức $O(E \log V)$ trên đồ thị liên thông.

### 2.2 Thuật toán Kruskal: sắp xếp cạnh và loại chu trình

Thuật toán Kruskal tiếp cận theo góc nhìn toàn cục dựa trên cạnh (S7):

1. **Sắp xếp** toàn bộ $E$ cạnh của đồ thị theo thứ tự trọng số không giảm (tăng dần).
2. **Duyệt** lần lượt từng cạnh đã sắp xếp. Chấp nhận cạnh $(u, v)$ vào MST **khi và chỉ khi** việc thêm nó không tạo thành chu trình—tương đương với việc $u$ và $v$ hiện thuộc **hai thành phần liên thông khác nhau**.
3. **Dừng** ngay khi đã chọn đủ $N - 1$ cạnh (hoàn tất MST), hoặc khi đã duyệt hết mọi cạnh mà số cạnh chọn được vẫn nhỏ hơn $N - 1$ (nghĩa là đồ thị ban đầu không liên thông và không tồn tại cây khung).

Vì sao Kruskal đúng? Giả sử cạnh $(u, v)$ được chấp nhận vì $u$ nằm trong thành phần $C_u$ và $v$ nằm trong thành phần khác biệt $C_v$. Xét lát cắt $(C_u, V \setminus C_u)$. Không thể có cạnh nào nhẹ hơn hẳn $w(u, v)$ băng qua lát cắt này—nếu có, cạnh đó đã được duyệt trước và hoặc đã được chấp nhận (gộp $C_u$ với phía bên kia) hoặc đã bị loại vì hai đầu cùng nằm trong $C_u$. Vậy $(u, v)$ là cạnh nhẹ nhất băng qua lát cắt $(C_u, V \setminus C_u)$, và Tính chất lát cắt bảo đảm cạnh này an toàn.

> [!note] Supplementary — Vì sao Kruskal dùng Disjoint-Set Union (Union-Find)
> Nếu kiểm tra chu trình cho mỗi cạnh bằng cách chạy BFS hoặc DFS từ $u$ trên rừng hiện tại, mỗi lần tốn $O(V)$ và đẩy Kruskal lên $O(E \cdot V)$. Thay vào đó, cấu trúc **Disjoint-Set Union (DSU)** duy trì mỗi thành phần liên thông như một tập hợp rời nhau với hai phép toán:
> - `find(x)`: trả về phần tử đại diện của thành phần chứa $x$ (kèm **nén đường đi / path compression** để làm phẳng cây truy vấn).
> - `unite(a, b)`: gộp hai thành phần của `a` và `b` nếu `find(a) != find(b)` (kèm **gộp theo hạng / union by rank** để giữ cây nông).
>
> Kết hợp cả hai kỹ thuật, mỗi thao tác `find`/`unite` chỉ tốn thời gian khấu hao $O(\alpha(V))$ (gần như hằng số với mọi kích thước đồ thị thực tế), nên tổng thời gian của Kruskal là $O(E \log E)$—bị chi phối bởi bước sắp xếp cạnh.

> [!example] Ví dụ — Theo dõi Kruskal trên mạng lưới 12 ngôi làng (S6–S7)
> Sắp xếp 29 cạnh ứng cử viên theo trọng số tăng dần rồi xét từ nhỏ tới lớn:
>
> | Cạnh đã sắp xếp | Trọng số | Đã cùng thành phần trước khi xét? | Quyết định | Số thành phần / số cạnh |
> | --- | --- | --- | --- | --- |
> | `(0, 1)` | `1` | Chưa (`{0}`, `{1}`) | **Chọn** (#1) | 11 thành phần |
> | `(0, 2)` | `2` | Chưa (`{0,1}`, `{2}`) | **Chọn** (#2) | 10 thành phần |
> | `(0, 5)` | `3` | Chưa (`{0,1,2}`, `{5}`) | **Chọn** (#3) | 9 thành phần |
> | `(0, 6)` | `4` | Chưa (`{0,1,2,5}`, `{6}`) | **Chọn** (#4) | 8 thành phần |
> | `(1, 2)` | `5` | Rồi (cùng `{0,1,2,5,6}`) | Loại (chu trình `0-1-2`) | 8 thành phần |
> | `(1, 5)` | `6` | Rồi (cùng `{0,1,2,5,6}`) | Loại (chu trình `0-1-5`) | 8 thành phần |
> | `(1, 3)` | `7` | Chưa (`{0,1,2,5,6}`, `{3}`) | **Chọn** (#5) | 7 thành phần |
> | `(3, 5)` | `8` | Rồi (đường đi `3-1-0-5`) | Loại (chu trình) | 7 thành phần |
> | `(2, 6)` | `10` | Rồi (đường đi `2-0-6`) | Loại (chu trình) | 7 thành phần |
> | `(2, 4)` | `11` | Chưa (`{0,1,2,3,5,6}`, `{4}`) | **Chọn** (#6) | 6 thành phần |
> | `(4, 6)` | `12` | Rồi (đường đi `4-2-0-6`) | Loại (chu trình) | 6 thành phần |
> | `(3, 7)` | `13` | Chưa (nạp `7`) | **Chọn** (#7) | 5 thành phần |
> | `(3, 9)` | `14` | Chưa (nạp `9`) | **Chọn** (#8) | 4 thành phần |
> | `(5, 7)` | `15` | Rồi (đường đi `5-0-1-3-7`) | Loại (chu trình) | 4 thành phần |
> | `(5, 6)` | `16` | Rồi (đường đi `5-0-6`) | Loại (chu trình) | 4 thành phần |
> | `(5, 8)` | `17` | Chưa (nạp `8`) | **Chọn** (#9) | 3 thành phần |
> | `(6, 9)` | `18` | Rồi (đường đi `6-0-1-3-9`) | Loại (chu trình) | 3 thành phần |
> | `(6, 8)` | `19` | Rồi (đường đi `6-0-5-8`) | Loại (chu trình) | 3 thành phần |
> | `(4, 10)` | `20` | Chưa (nạp `10`) | **Chọn** (#10) | 2 thành phần |
> | `(4, 11)` | `21` | Chưa (nạp `11`) | **Chọn** (#11) | 1 thành phần — **DỪNG** |
>
> 9 cạnh còn lại (`w = 22..31`) không cần xét nữa vì 11 cạnh đã nối thông cả 12 đỉnh. Lưu ý rằng Kruskal chọn **đúng 11 cạnh y hệt Prim** và đạt cùng tổng chi phí tối thiểu bằng **113**.

Cây khung nhỏ nhất thu được cho 12 ngôi làng có cấu trúc như sơ đồ sau:

```mermaid
graph TD
  V0["0 (Generator)"] ---|"1"| V1["1"]
  V0 ---|"2"| V2["2"]
  V0 ---|"3"| V5["5"]
  V0 ---|"4"| V6["6"]
  V1 ---|"7"| V3["3"]
  V2 ---|"11"| V4["4"]
  V3 ---|"13"| V7["7"]
  V3 ---|"14"| V9["9"]
  V5 ---|"17"| V8["8"]
  V4 ---|"20"| V10["10"]
  V4 ---|"21"| V11["11"]
```

Đọc sơ đồ từ trạm phát `0` đi xuống: `0` chia trực tiếp bốn nhánh (`1`, `2`, `5`, `6`), `1` nối tiếp tới `3` (rồi rẽ nhánh sang `7` và `9`), `2` nối tới `4` (rồi rẽ nhánh sang `10` và `11`), còn `5` nối tới `8`. Mỗi ngôi làng xuất hiện đúng một lần, có đúng $11$ đoạn nối vô hướng và không có chu trình nào.

### 2.3 So sánh Prim và Kruskal

| Tiêu chí | Thuật toán Prim | Thuật toán Kruskal |
| --- | --- | --- |
| Chiến lược cốt lõi | Nuôi lớn một cây từ đỉnh xuất phát | Sắp xếp mọi cạnh; gộp các thành phần không tạo chu trình |
| Trạng thái trung gian | Luôn là một cây liên thông duy nhất | Một rừng gồm nhiều cây rời nhau hợp nhất dần |
| Cấu trúc dữ liệu chính | Min-heap hoặc mảng `min_edge` | Danh sách cạnh đã sắp xếp + Disjoint-Set Union (DSU) |
| Độ phức tạp thời gian | $O(V^2)$ (ma trận) hoặc $O(E \log V)$ (min-heap + danh sách kề) | $O(E \log E)$ (chi phối bởi bước sắp xếp) |
| Phù hợp theo mật độ đồ thị | Đồ thị dày ($E \approx V^2$, dùng bản $O(V^2)$) | Đồ thị thưa ($E \ll V^2$), hoặc khi cạnh đã được sắp xếp sẵn |
| Khi đồ thị không liên thông | Chỉ tìm MST cho thành phần chứa đỉnh gốc | Tìm rừng khung nhỏ nhất; tự phát hiện số cạnh $< N - 1$ |

<details>
<summary>Tự kiểm tra — Chuyện gì xảy ra nếu chạy Prim bắt đầu từ làng 11 thay vì trạm phát 0 trên cùng đồ thị 12 ngôi làng?</summary>

Khi xuất phát từ `11`, Prim vẫn dựng ra một MST có tổng chi phí bằng **113**. Thực chất, vì cả 29 trọng số (với `(6,9)=18`) đều đôi một phân biệt nên MST là **duy nhất**, do đó Prim từ `11` chọn đúng 11 cạnh giống hệt—chỉ khác thứ tự kết nạp (`(4,11)=21` đầu tiên, kế tiếp là `(2,4)=11`, `(0,2)=2`, `(0,1)=1`, `(0,5)=3`, `(0,6)=4`, `(1,3)=7`, `(3,7)=13`, `(3,9)=14`, `(5,8)=17`, `(4,10)=20`).

</details>

## 3. Đường đi và chu trình Euler

*Lý thuyết — S8–S11*

### 3.1 Bài toán vẽ một nét và Bảy cây cầu Königsberg

Slide 8 đặt ra câu đố quen thuộc: xuất phát từ một nút bất kỳ, **vẽ mọi đoạn thẳng đúng một lần không nhấc bút**, và **kết thúc tại chính nút xuất phát**. Về mặt lịch sử, đây chính là bài toán **Bảy cây cầu ở Königsberg** mà Leonhard Euler đã giải năm 1736 (S11): mỗi vùng đất trở thành một đỉnh, mỗi cây cầu trở thành một cạnh, và người dân hỏi liệu có thể đi qua mỗi cây cầu đúng một lần rồi quay về chỗ cũ hay không.

Xét một đồ thị vô hướng $G$ mà mọi cạnh của nó đều nằm trong một thành phần liên thông duy nhất (các đỉnh cô lập có bậc $0$ có thể bỏ qua vì không chạm cạnh nào):

- **Đường đi Euler (Eulerian trail / path)** là một hành trình đi qua **mỗi cạnh** của $G$ **đúng một lần** (các đỉnh có thể được đi qua nhiều lần).
- **Chu trình Euler (Eulerian circuit / cycle)** là một đường đi Euler **khép kín**—tức bắt đầu và kết thúc tại **cùng một** đỉnh.
- **Đồ thị Euler (Eulerian graph)** (S11) là đồ thị liên thông có chứa một chu trình Euler.
- **Đồ thị nửa Euler (semi-Eulerian graph)** (S11) là đồ thị liên thông có chứa một đường đi Euler, nhưng không có chu trình Euler.

### 3.2 Vì sao tính chẵn lẻ của bậc quyết định sự tồn tại

Tại sao thông tin cục bộ về bậc của từng đỉnh lại quyết định được tính chất toàn cục của cả đồ thị?

Hãy theo dõi đầu bút mỗi khi nó đi xuyên qua một **đỉnh trung gian** $v$ (nghĩa là $v$ không phải điểm xuất phát cũng không phải điểm kết thúc):

- Đầu bút đi vào $v$ qua một cạnh chưa dùng.
- Vì $v$ chưa phải điểm dừng cuối cùng, đầu bút buộc phải rời khỏi $v$ qua một cạnh chưa dùng *khác*.

Do đó, mỗi lần ghé qua đỉnh trung gian $v$ tiêu thụ đúng **2 cạnh** liên thuộc với $v$ (một cạnh đi vào, một cạnh đi ra). Bây giờ hãy so sánh hai loại hành trình:

1. **Chu trình Euler (đầu $=$ cuối):** Tại đỉnh đầu/cuối chung $s$, bước đầu tiên đi ra khỏi $s$ (1 cạnh) và bước cuối cùng quay trở về $s$ (1 cạnh), ghép thành thêm một cặp nữa! Mọi đỉnh—kể cả $s$—đều có toàn bộ các cạnh kề ghép thành từng đôi, nên **mọi đỉnh bắt buộc phải có bậc chẵn** (S11).
2. **Đường đi Euler hở (đầu $\ne$ cuối):** Đỉnh xuất phát $s$ khởi đầu bằng 1 bước đi ra chưa ghép cặp (cộng thêm 2 cạnh cho mỗi lần quay lại sau đó), nên $s$ có **bậc lẻ**. Tương ứng, đỉnh kết thúc $t$ khép lại bằng 1 bước đi vào chưa ghép cặp, nên $t$ có **bậc lẻ**. Mọi đỉnh trung gian khác đều có bậc chẵn. Vậy đường đi Euler hở đòi hỏi **đúng 2 đỉnh bậc lẻ**, và hành trình **bắt buộc** phải xuất phát tại một đỉnh bậc lẻ rồi kết thúc tại đỉnh bậc lẻ còn lại (S10).

Ở chiều ngược lại, định lý Euler khẳng định rằng khi mọi cạnh nằm trên cùng một thành phần liên thông, các điều kiện chẵn lẻ trên cũng là **điều kiện đủ**:

- **0 đỉnh bậc lẻ** $\iff$ Tồn tại chu trình Euler (có thể xuất phát từ bất kỳ đỉnh nào có cạnh, và sẽ quay lại đúng đỉnh đó).
- **2 đỉnh bậc lẻ** $\iff$ Tồn tại đường đi Euler (bắt buộc xuất phát tại một đỉnh bậc lẻ và kết thúc tại đỉnh bậc lẻ kia; không có chu trình Euler).
- **Nhiều hơn 2 đỉnh bậc lẻ** $\iff$ Không tồn tại cả chu trình lẫn đường đi Euler. (Lưu ý theo Bổ đề bắt tay $\sum_{v \in V} \deg(v) = 2|E|$, số đỉnh bậc lẻ trong mọi đồ thị vô hướng hữu hạn luôn là số chẵn, nên trường hợp 1 hoặc 3 đỉnh bậc lẻ không bao giờ xảy ra.)

### 3.3 Theo dõi từng bước: thử thách vẽ hình 5 đỉnh (S8–S10)

Xét hình 5 đỉnh ở S8–S10: một tam giác `1-2-3` ở phía trên ghép với hình vuông `2-3-4-5` kèm hai đường chéo `2-5` và `3-4` bên trong (tổng cộng 8 cạnh):

```mermaid
graph TD
  N1["1 (deg 2)"] --- N2["2 (deg 4)"]
  N1 --- N3["3 (deg 4)"]
  N2 --- N3
  N2 --- N4["4 (deg 3, ODD)"]
  N2 --- N5["5 (deg 3, ODD)"]
  N3 --- N4
  N3 --- N5
  N4 --- N5
```

Đếm số cạnh kề tại từng nút (tái hiện đúng bảng trên S9):

| Nút | Các cạnh liên thuộc | Bậc | Lẻ? |
| --- | --- | --- | --- |
| `1` | `{1-2, 1-3}` | `2` | Không |
| `2` | `{1-2, 2-3, 2-4, 2-5}` | `4` | Không |
| `3` | `{1-3, 2-3, 3-4, 3-5}` | `4` | Không |
| `4` | `{2-4, 3-4, 4-5}` | `3` | **CÓ** |
| `5` | `{2-5, 3-5, 4-5}` | `3` | **CÓ** |

Vì sao việc quay trở lại nút xuất phát là bất khả thi (S9)? Bởi vì có **2 đỉnh bậc lẻ (`4` và `5`)**! Nếu bạn xuất phát ở `1`, `2` hoặc `3` (bậc chẵn), nét vẽ không thể đi hết các cạnh quanh cả `4` lẫn `5` mà không bị kẹt ở một trong hai nút đó. Ngay cả khi xuất phát tại `4`, cạnh lẻ không ghép cặp buộc nét vẽ phải kết thúc ở `5` (hoặc ngược lại). Do đó đây là đồ thị **nửa Euler**: nó **không có chu trình Euler**, nhưng **có** một đường đi Euler nối từ `4` đến `5` (S10).

> [!example] Ví dụ — Dò một đường đi Euler từ 4 đến 5 (S9–S10)
> Xuất phát từ đỉnh bậc lẻ `4` và gạch bỏ từng cạnh trong 8 cạnh vô hướng khi đi qua:
>
> 1. `4 -> 2` (dùng cạnh `{2, 4}`; tại `2` còn 3 cạnh)
> 2. `2 -> 1` (dùng cạnh `{1, 2}`)
> 3. `1 -> 3` (dùng cạnh `{1, 3}`; nút `1` đã dùng hết cạnh)
> 4. `3 -> 2` (dùng cạnh `{2, 3}`)
> 5. `2 -> 5` (dùng cạnh `{2, 5}`; nút `2` đã dùng hết cạnh)
> 6. `5 -> 3` (dùng cạnh `{3, 5}`)
> 7. `3 -> 4` (dùng cạnh `{3, 4}`; nút `3` đã dùng hết cạnh)
> 8. `4 -> 5` (dùng cạnh `{4, 5}`; toàn bộ 8 cạnh đã dùng hết, kết thúc tại đỉnh bậc lẻ còn lại `5`!)
>
> Đường đi Euler đã kiểm chứng hoàn chỉnh: `4 -> 2 -> 1 -> 3 -> 2 -> 5 -> 3 -> 4 -> 5`.

<details>
<summary>Tự kiểm tra — Điều gì xảy ra nếu mọi đỉnh của đồ thị đều có bậc chẵn, nhưng đồ thị gồm hai tam giác rời nhau {1,2,3} và {4,5,6}?</summary>

Mọi đỉnh đều có bậc `2` (chẵn), **nhưng đồ thị không liên thông**. Bạn không thể vẽ cả hai tam giác chỉ bằng một nét bút liên tục mà không nhấc bút nhảy từ `{1,2,3}` sang `{4,5,6}`. Điều kiện mọi bậc đều chẵn chỉ đủ **khi mọi cạnh nằm trong cùng một thành phần liên thông**.

</details>

## 4. Chu trình Hamilton, bài toán TSP và định lý Ore

*Lý thuyết — S12–S14*

### 4.1 Đi qua mỗi đỉnh một lần so với đi qua mỗi cạnh một lần

"Euler quan tâm đến cạnh; Hamilton quan tâm đến đỉnh" (S12).

- **Đường đi Hamilton (Hamiltonian path)** đi qua **mỗi đỉnh** của $G$ **đúng một lần**.
- **Chu trình Hamilton (Hamiltonian cycle)** xuất phát từ một đỉnh, đi qua mọi đỉnh khác **đúng một lần**, rồi quay về đỉnh xuất phát—tạo thành một chu trình đơn có độ dài $N$ (S12).

Dù phát biểu nghe gần giống chu trình Euler, hai bài toán lại nằm ở hai thế giới độ phức tạp hoàn toàn đối lập:

| Tiêu chí | Chu trình Euler | Chu trình Hamilton |
| --- | --- | --- |
| Đối tượng phải đi qua đúng 1 lần? | Mỗi **cạnh** | Mỗi **đỉnh** (trừ đầu = cuối) |
| Có được lặp lại không? | Đỉnh có thể đi qua nhiều lần | Cạnh có thể bỏ qua; đỉnh không được lặp |
| Có tiêu chuẩn cục bộ chính xác không? | Có (liên thông + mọi bậc đều chẵn) | **Không** có tiêu chuẩn cục bộ đơn giản |
| Độ phức tạp tính toán | Thời gian đa thức / tuyến tính $O(V + E)$ | Quyết định **NP-đầy đủ** / tối ưu **NP-khó** (S13) |

Khi các cạnh mang trọng số—ví dụ khoảng cách di chuyển giữa các thành phố—**bài toán Người bán hàng (Travelling Salesman Problem — TSP)** yêu cầu tìm một chu trình Hamilton có **tổng trọng số nhỏ nhất** (S13). Hãy lưu ý sự khác biệt giữa TSP và bài toán MST ở Mục 1:

- Một MST cho phép đỉnh trung tâm như trạm phát `0` có bậc `4` (`0-1`, `0-2`, `0-5`, `0-6`), không cần khép vòng, và tìm được trong thời gian $O(E \log V)$.
- Một hành trình TSP ép **mọi** đỉnh đều phải có bậc `2` trên một vòng khép kín duy nhất, và hiện chưa có thuật toán chính xác chạy trong thời gian đa thức cho đồ thị tùy ý (với giả thiết $\text{P} \ne \text{NP}$).

### 4.2 Định lý Ore: điều kiện đủ và các ranh giới

Vì bài toán quyết định tính Hamilton nói chung là khó, lý thuyết đồ thị đưa ra các **điều kiện đủ** bảo đảm tồn tại chu trình Hamilton khi đồ thị có đủ mật độ cạnh. Slide 14 giới thiệu **Định lý Ore (1960)**:

> [!note] Định lý — Định lý Ore (1960, S14)
> Cho $G$ là một **đồ thị đơn** vô hướng hữu hạn (không có khuyên và không có cạnh song song) với $n \ge 3$ đỉnh. Nếu
>
> $$\deg(v) + \deg(w) \ge n$$
>
> với **mọi cặp hai đỉnh phân biệt không kề nhau** $v$ và $w$ của $G$, thì $G$ là đồ thị Hamilton (chứa một chu trình Hamilton).

Trực giác đằng sau định lý là gì? Khi các đỉnh không kề nhau đều có nhiều hàng xóm, tập láng giềng của chúng chồng lấn mạnh hoặc hướng ngược chiều nhau dọc theo một đường đi dài nhất, cho phép ta "lật" hai cạnh để khép thành một chu trình dài hơn cho đến khi gom đủ toàn bộ $n$ đỉnh.

Hãy kiểm tra các giả thiết và ranh giới của định lý Ore trên những đồ thị nhỏ cụ thể:

1. **Mọi cặp đều kề nhau (đúng hiển nhiên):** Trong đồ thị đầy đủ $K_n$ ($n \ge 3$), *không có* cặp đỉnh nào không kề nhau, nên điều kiện Ore thỏa một cách hiển nhiên và $K_n$ là đồ thị Hamilton.
2. **Đúng ngay ranh giới dấu bằng ($C_4$):** Trong chu trình 4 đỉnh `1 - 2 - 3 - 4 - 1`, $n = 4$ và mỗi đỉnh có bậc $2$. Hai cặp không kề nhau là `(1, 3)` và `(2, 4)`, cả hai đều cho $\deg(v) + \deg(w) = 2 + 2 = 4 \ge 4$. Định lý Ore áp dụng được và xác nhận $C_4$ là Hamilton.
3. **Áp dụng định lý Ore cho hình 5 đỉnh ở câu đố vẽ một nét (S8):** Hãy quay lại đồ thị 5 đỉnh ở Mục 3 (`1..5`, 8 cạnh). Đồ thị này không có chu trình Euler! Nhưng nó có chu trình Hamilton không? Hai cặp đỉnh duy nhất không kề nhau là `(1, 4)` và `(1, 5)`:
   - $\deg(1) + \deg(4) = 2 + 3 = 5 \ge 5$
   - $\deg(1) + \deg(5) = 2 + 3 = 5 \ge 5$
   Mọi cặp không kề nhau đều thỏa $\deg(v) + \deg(w) \ge 5$, nên định lý Ore **bảo đảm** tồn tại chu trình Hamilton—chẳng hạn `1 -> 2 -> 4 -> 5 -> 3 -> 1`!
4. **Điều kiện đủ KHÔNG phải điều kiện cần ($C_5$):** Xét chu trình 5 đỉnh `1 - 2 - 3 - 4 - 5 - 1` ($n = 5$). Mọi đỉnh đều có bậc $2$. Lấy cặp không kề nhau `(1, 3)`:
   $$\deg(1) + \deg(3) = 2 + 2 = 4 < 5$$
   Điều kiện Ore **không thỏa** trên $C_5$, **nhưng bản thân $C_5$ chính là một chu trình Hamilton**! Tuyệt đối không đọc ngược định lý Ore: không thỏa bất đẳng thức tổng bậc *không* chứng minh được rằng đồ thị vô nghiệm Hamilton.

<details>
<summary>Tự kiểm tra — Có chu trình Euler thì có suy ra có chu trình Hamilton không, hoặc ngược lại?</summary>

**Không chiều nào suy ra chiều kia.**
- **Có Hamilton, KHÔNG có Euler:** Đồ thị 5 đỉnh ở S8 có chu trình Hamilton `1 -> 2 -> 4 -> 5 -> 3 -> 1`, nhưng có hai đỉnh bậc lẻ (`4` và `5`) nên **không có** chu trình Euler.
- **Có Euler, KHÔNG có Hamilton:** Ghép hai tam giác `{1, 2, 3}` và `{3, 4, 5}` chung nhau đúng một đỉnh `3` (đồ thị hình nơ). Bậc các đỉnh lần lượt là `2, 2, 4, 2, 2` (đều chẵn và liên thông $\implies$ **có chu trình Euler** `3 -> 1 -> 2 -> 3 -> 4 -> 5 -> 3`), nhưng mọi chu trình đi qua cả hai bên đều phải ghé đỉnh `3` hai lần, nên **không có chu trình Hamilton**.

</details>

## 5. Thực hành — Cài đặt C++17 đã kiểm chứng

*Nguồn thực hành — Cài đặt C++17 bổ sung tái dựng bài toán MST 12 ngôi làng (S5–S7) và thử thách Euler 5 đỉnh (S8–S10)*

Chương trình C++17 hoàn chỉnh dưới đây cài đặt:
- **Thuật toán Prim** xuất phát từ trạm phát `0` dùng min-heap nhị phân (`std::priority_queue`).
- **Thuật toán Kruskal** dùng danh sách cạnh đã sắp xếp và cấu trúc `DisjointSet` có nén đường đi cùng gộp theo hạng.
- **Kiểm tra độ bền** bằng cách đổi trọng số `(6, 9)` từ `18` thành `30` (xử lý điểm mờ thị giác trên slide S6).
- **Bộ kiểm tra bậc Euler và dựng đường đi Hierholzer** trên bài toán vẽ hình 5 đỉnh (`1..5`).

Khi biên dịch và chạy bằng `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` (không có cảnh báo biên dịch, không có lỗi sanitizer), chương trình khớp hoàn toàn với kết quả tính tay ở Mục 2 và Mục 3:

```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <queue>
#include <stack>
#include <tuple>
#include <utility>
#include <vector>

struct Edge {
    int u;
    int v;
    int w;
};

class DisjointSet {
public:
    explicit DisjointSet(int n) : parent_(n), rank_(n, 0) {
        std::iota(parent_.begin(), parent_.end(), 0);
    }

    int find(int x) {
        if (parent_[x] != x) {
            parent_[x] = find(parent_[x]);  // path compression
        }
        return parent_[x];
    }

    bool unite(int a, int b) {
        int ra = find(a);
        int rb = find(b);
        if (ra == rb) return false;
        if (rank_[ra] < rank_[rb]) std::swap(ra, rb);
        parent_[rb] = ra;
        if (rank_[ra] == rank_[rb]) ++rank_[ra];
        return true;
    }

private:
    std::vector<int> parent_;
    std::vector<int> rank_;
};

std::pair<int, std::vector<Edge>> prim_mst(int n, int start,
                                           const std::vector<Edge>& edges) {
    std::vector<std::vector<std::pair<int, int>>> adj(n);
    for (const auto& e : edges) {
        adj[e.u].push_back({e.v, e.w});
        adj[e.v].push_back({e.u, e.w});
    }

    std::vector<bool> in_mst(n, false);
    using State = std::tuple<int, int, int>;  // (weight, from, to)
    std::priority_queue<State, std::vector<State>, std::greater<State>> pq;

    in_mst[start] = true;
    for (auto [nxt, w] : adj[start]) {
        pq.push({w, start, nxt});
    }

    int total_cost = 0;
    std::vector<Edge> chosen;
    while (!pq.empty() && static_cast<int>(chosen.size()) < n - 1) {
        auto [w, u, v] = pq.top();
        pq.pop();
        if (in_mst[v]) continue;  // edge would close a cycle in the MST
        in_mst[v] = true;
        chosen.push_back({u, v, w});
        total_cost += w;
        for (auto [nxt, nw] : adj[v]) {
            if (!in_mst[nxt]) {
                pq.push({nw, v, nxt});
            }
        }
    }
    return {total_cost, chosen};
}

std::pair<int, std::vector<Edge>> kruskal_mst(int n, std::vector<Edge> edges) {
    std::sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {
        if (a.w != b.w) return a.w < b.w;
        if (a.u != b.u) return a.u < b.u;
        return a.v < b.v;
    });

    DisjointSet dsu(n);
    int total_cost = 0;
    std::vector<Edge> chosen;
    for (const auto& e : edges) {
        if (dsu.unite(e.u, e.v)) {
            chosen.push_back(e);
            total_cost += e.w;
            if (static_cast<int>(chosen.size()) == n - 1) break;
        }
    }
    return {total_cost, chosen};
}

std::vector<int> find_euler_trail(int n_nodes,
                                  const std::vector<std::pair<int, int>>& edges) {
    // 1-indexed vertices 1..n_nodes
    std::vector<std::vector<std::pair<int, int>>> adj(n_nodes + 1);
    for (int i = 0; i < static_cast<int>(edges.size()); ++i) {
        auto [u, v] = edges[i];
        adj[u].push_back({v, i});
        adj[v].push_back({u, i});
    }
    for (int u = 1; u <= n_nodes; ++u) {
        std::sort(adj[u].begin(), adj[u].end());
    }

    std::vector<int> odd_vertices;
    for (int u = 1; u <= n_nodes; ++u) {
        if (adj[u].size() % 2 == 1) odd_vertices.push_back(u);
    }

    int start = odd_vertices.empty() ? 1 : odd_vertices.front();
    std::vector<bool> used_edge(edges.size(), false);
    std::vector<std::size_t> next_idx(n_nodes + 1, 0);
    std::stack<int> st;
    std::vector<int> trail;
    st.push(start);

    while (!st.empty()) {
        int u = st.top();
        while (next_idx[u] < adj[u].size() && used_edge[adj[u][next_idx[u]].second]) {
            ++next_idx[u];
        }
        if (next_idx[u] < adj[u].size()) {
            auto [v, eid] = adj[u][next_idx[u]++];
            used_edge[eid] = true;
            st.push(v);
        } else {
            trail.push_back(u);
            st.pop();
        }
    }
    std::reverse(trail.begin(), trail.end());
    return trail;
}

int main() {
    const int n = 12;
    const std::vector<Edge> villages = {
        {0, 1, 1},  {0, 2, 2},  {0, 5, 3},  {0, 6, 4},  {1, 2, 5},  {1, 5, 6},
        {1, 3, 7},  {2, 6, 10}, {2, 4, 11}, {3, 5, 8},  {3, 7, 13}, {3, 9, 14},
        {4, 6, 12}, {4, 10, 20},{4, 11, 21},{5, 6, 16}, {5, 7, 15}, {5, 8, 17},
        {5, 10, 29},{6, 8, 19}, {6, 9, 18}, {6, 11, 31},{7, 8, 22}, {7, 9, 23},
        {7, 10, 27},{8, 10, 28},{8, 11, 24},{9, 10, 25},{10, 11, 26}
    };

    auto [prim_cost, prim_edges] = prim_mst(n, 0, villages);
    auto [kruskal_cost, kruskal_edges] = kruskal_mst(n, villages);

    std::cout << "Prim MST (from generator 0): total cost = " << prim_cost
              << ", edges = " << prim_edges.size() << "\n";
    for (const auto& e : prim_edges) {
        std::cout << "  (" << e.u << " - " << e.v << ", w=" << e.w << ")\n";
    }

    std::cout << "Kruskal MST: total cost = " << kruskal_cost
              << ", edges = " << kruskal_edges.size() << "\n";
    for (const auto& e : kruskal_edges) {
        std::cout << "  (" << e.u << " - " << e.v << ", w=" << e.w << ")\n";
    }

    std::vector<Edge> villages_alt = villages;
    for (auto& e : villages_alt) {
        if (e.u == 6 && e.v == 9) e.w = 30;
    }
    auto [alt_cost, alt_edges] = kruskal_mst(n, villages_alt);
    std::cout << "Check with (6,9)=30: total cost = " << alt_cost << "\n";

    const int euler_n = 5;
    const std::vector<std::pair<int, int>> drawing_edges = {
        {1, 2}, {1, 3}, {2, 3}, {2, 4}, {2, 5}, {3, 4}, {3, 5}, {4, 5}
    };
    std::vector<int> deg(euler_n + 1, 0);
    for (auto [u, v] : drawing_edges) {
        ++deg[u];
        ++deg[v];
    }
    int odd_count = 0;
    std::cout << "Eulerian degree check (nodes 1..5):\n";
    for (int u = 1; u <= euler_n; ++u) {
        bool is_odd = (deg[u] % 2 == 1);
        if (is_odd) ++odd_count;
        std::cout << "  Node " << u << ": deg=" << deg[u]
                  << " (odd=" << (is_odd ? "YES" : "No") << ")\n";
    }
    std::cout << "Odd-degree vertices = " << odd_count << " -> ";
    if (odd_count == 0) {
        std::cout << "Euler circuit exists\n";
    } else if (odd_count == 2) {
        std::cout << "Euler trail exists (no Euler circuit)\n";
    } else {
        std::cout << "Neither Euler circuit nor Euler trail exists\n";
    }

    auto trail = find_euler_trail(euler_n, drawing_edges);
    std::cout << "Verified Euler trail: ";
    for (std::size_t i = 0; i < trail.size(); ++i) {
        if (i > 0) std::cout << " -> ";
        std::cout << trail[i];
    }
    std::cout << "\n";
    return 0;
}

/* Verified stdout (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Prim MST (from generator 0): total cost = 113, edges = 11
  (0 - 1, w=1)
  (0 - 2, w=2)
  (0 - 5, w=3)
  (0 - 6, w=4)
  (1 - 3, w=7)
  (2 - 4, w=11)
  (3 - 7, w=13)
  (3 - 9, w=14)
  (5 - 8, w=17)
  (4 - 10, w=20)
  (4 - 11, w=21)
Kruskal MST: total cost = 113, edges = 11
  (0 - 1, w=1)
  (0 - 2, w=2)
  (0 - 5, w=3)
  (0 - 6, w=4)
  (1 - 3, w=7)
  (2 - 4, w=11)
  (3 - 7, w=13)
  (3 - 9, w=14)
  (5 - 8, w=17)
  (4 - 10, w=20)
  (4 - 11, w=21)
Check with (6,9)=30: total cost = 113
Eulerian degree check (nodes 1..5):
  Node 1: deg=2 (odd=No)
  Node 2: deg=4 (odd=No)
  Node 3: deg=4 (odd=No)
  Node 4: deg=3 (odd=YES)
  Node 5: deg=3 (odd=YES)
Odd-degree vertices = 2 -> Euler trail exists (no Euler circuit)
Verified Euler trail: 4 -> 2 -> 1 -> 3 -> 2 -> 5 -> 3 -> 4 -> 5
*/
```

Đối chiếu trực tiếp kết quả đầu ra với Mục 2 và Mục 3: Prim và Kruskal khớp nhau trên cả 11 tuyến cáp (`total cost = 113`), việc thay `(6, 9)` thành `30` giữ nguyên chi phí `113`, và bộ kiểm tra Euler xác nhận `odd_count = 2` (tại nút `4` và `5`) cùng đường đi 8 cạnh chính xác `4 -> 2 -> 1 -> 3 -> 2 -> 5 -> 3 -> 4 -> 5`.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **MST khác với cây đường đi ngắn nhất** — MST tối thiểu hóa *tổng trọng số mọi cạnh trong cây*, trong khi cây đường đi ngắn nhất xuất phát từ `0` (xem ở Bài 8) tối thiểu hóa khoảng cách từ `0` đến từng đỉnh riêng lẻ. Chẳng hạn trong đồ thị 12 ngôi làng, đường từ `0` tới `10` trong MST là `0-2-4-10` dài $2 + 11 + 20 = 33$, còn đường trực tiếp `0-5-10` chỉ dài $3 + 29 = 32$—nhưng `(5, 10)` vẫn *không* nằm trong MST vì chọn `(4, 10)=20` giúp tổng chi phí toàn mạng lưới nhỏ hơn!
- **Tưởng rằng có $N - 1$ cạnh là tự động thành cây khung** — Có $N - 1$ cạnh chỉ là điều kiện *cần* của cây, chưa đủ: nếu $N - 1$ cạnh đó chứa chu trình thì đồ thị sẽ bị mất liên thông. Cần đồng thời cả liên thông lẫn không chu trình (hoặc bất kỳ hai trong ba tính chất: liên thông, không chu trình, $N - 1$ cạnh).
- **Nhầm lẫn hành trình Euler với hành trình Hamilton** — Euler đi qua mỗi **cạnh** đúng một lần và cho phép lặp đỉnh; Hamilton đi qua mỗi **đỉnh** đúng một lần và có thể bỏ qua cạnh. Kiểm tra Euler chỉ mất $O(V + E)$ dựa trên bậc đỉnh; quyết định Hamilton là bài toán NP-đầy đủ.
- **Đọc ngược định lý Ore** — Điều kiện Ore ($\deg(v) + \deg(w) \ge n$ với mọi cặp không kề nhau) là **điều kiện đủ**, không phải điều kiện cần. Việc không thỏa mãn điều kiện Ore (như ở $C_5$) *không* chứng minh đồ thị vô nghiệm Hamilton.
- **Quên điều kiện liên thông khi kiểm tra bậc Euler** — Một đồ thị mà mọi đỉnh đều có bậc chẵn vẫn không thể có chu trình Euler nếu các cạnh của nó tách thành hai thành phần không liên thông với nhau.

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| Một cây khung trên $N$ đỉnh có bao nhiêu cạnh? | Đúng $N - 1$ cạnh | Đồ thị vô hướng, liên thông |
| Vì sao các thuật toán MST tham lam không cần quay lui? | Tính chất lát cắt: cạnh nhẹ nhất băng qua lát cắt $(S, V \setminus S)$ luôn thuộc một MST | Đồ thị vô hướng, liên thông, có trọng số |
| Prim và Kruskal khác nhau thế nào? | Prim mở rộng 1 cây từ đỉnh gốc ($O(E \log V)$ / $O(V^2)$); Kruskal sắp xếp cạnh và gộp qua DSU ($O(E \log E)$) | Cả hai cho cùng tổng chi phí; Kruskal hợp đồ thị thưa và tự phát hiện mất liên thông |
| Khi nào đồ thị liên thông có chu trình hay đường đi Euler? | Chu trình $\iff 0$ đỉnh bậc lẻ; đường đi hở $\iff 2$ đỉnh bậc lẻ (làm hai đầu mút) | Mọi cạnh nằm trong cùng một thành phần liên thông |
| Ta phân tích chu trình Hamilton và TSP ra sao? | Thăm mọi đỉnh một lần là NP-đầy đủ (TSP là NP-khó); định lý Ore ($\deg(v)+\deg(w) \ge n$) là điều kiện đủ | Đồ thị đơn với $n \ge 3$; không thỏa Ore vẫn có thể có chu trình |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Tree | Đồ thị vô hướng, liên thông và không chứa chu trình |
| Spanning tree | Đồ thị con gồm toàn bộ $N$ đỉnh với $N - 1$ cạnh và không có chu trình |
| Minimum Spanning Tree (MST) | Cây khung có tổng trọng số các cạnh nhỏ nhất có thể |
| Cut Property | Mọi cạnh nhẹ nhất băng qua một phân hoạch đỉnh $(S, V \setminus S)$ đều an toàn cho một MST |
| Prim's algorithm | Thuật toán tham lam tìm MST bằng cách mở rộng một cây liên thông từ đỉnh gốc |
| Kruskal's algorithm | Thuật toán tham lam tìm MST bằng cách sắp xếp cạnh tăng dần và chọn cạnh không tạo chu trình qua DSU |
| Eulerian circuit / graph | Hành trình khép kín đi qua mỗi cạnh một lần; tồn tại khi và chỉ khi liên thông và mọi bậc đều chẵn |
| Eulerian trail / semi-Eulerian | Hành trình đi qua mỗi cạnh một lần có đầu cuối khác nhau; tồn tại khi liên thông và có đúng 2 đỉnh bậc lẻ |
| Hamiltonian cycle | Chu trình đơn đi qua mỗi đỉnh của đồ thị đúng một lần |
| Travelling Salesman Problem (TSP) | Tìm chu trình Hamilton có tổng trọng số nhỏ nhất trên đồ thị có trọng số (NP-khó) |
| Ore's theorem | Điều kiện đủ: đồ thị đơn ($n \ge 3$) có $\deg(v)+\deg(w) \ge n$ với mọi cặp không kề nhau $v, w$ thì là đồ thị Hamilton |

## Câu hỏi ôn tập

1. Giải thích vì sao một đồ thị vô hướng liên thông có $15$ đỉnh và $14$ cạnh không thể chứa chu trình, trong khi thêm cạnh thứ $15$ chắc chắn tạo ra ít nhất một chu trình.
2. Điểm khác biệt giữa **cây khung** và **Cây khung nhỏ nhất (MST)** là gì, và một đồ thị liên thông có trọng số có thể có nhiều hơn một MST hay không?
3. Trong bảng theo dõi Kruskal trên đồ thị 12 ngôi làng (Mục 2.2), vì sao cạnh `(3, 5)` trọng số `8` bị loại dù `3` và `5` chưa hề có cạnh trực tiếp nào nối với nhau trong các cạnh đã chọn?
4. Giả sử chi phí cáp trên cạnh `(4, 10)` của đồ thị 12 ngôi làng giảm từ `20` xuống `15`, còn `(5, 7)` vẫn là `15`. Những cạnh nào trong MST thay đổi và tổng chi phí mới bằng bao nhiêu?
5. Khi nào bạn nên ưu tiên thuật toán Prim dùng mảng độ phức tạp $O(V^2)$ hơn thuật toán Kruskal $O(E \log E)$?
6. Một bảo tàng có 6 phòng trưng bày nối nhau bằng các hành lang sao cho sơ đồ là liên thông và bậc các phòng là `2, 4, 4, 2, 3, 3`. Nhân viên bảo vệ có thể đi qua mỗi hành lang đúng một lần và quay lại đúng cửa vào ban đầu không? Nếu không, người đó phải xuất phát và kết thúc ở đâu?
7. Giả sử một cài đặt Kruskal trong C++ bỏ qua bước kiểm tra `find(u) != find(v)` và chỉ dừng khi chọn đủ $N - 1$ cạnh nhẹ nhất. Hãy dựng một phản ví dụ 4 đỉnh chỉ ra bước đầu tiên mà lỗi này tạo ra cây không hợp lệ.
8. Một đồ thị có 6 đỉnh với bậc `2, 2, 2, 2, 2, 2` nhưng vẫn không có chu trình Euler. Làm sao điều đó xảy ra được?
9. Áp dụng định lý Ore cho đồ thị lưỡng phân đầy đủ $K_{3,3}$ (hai nhóm 3 đỉnh, mọi đỉnh nhóm A nối với mọi đỉnh nhóm B, không có cạnh trong cùng nhóm). Điều kiện Ore có thỏa không? Còn $K_{2,4}$ thì sao?
10. Một flycam cần kiểm tra mọi đoạn đường dây điện trong lưới làng đúng một lần (không bay lặp đoạn nào), trong khi một xe sửa chữa cần ghé thăm mọi trạm biến áp đúng một lần với tổng quãng đường ngắn nhất. Hãy ghép từng nhiệm vụ với bài toán Euler hay Hamilton/TSP và so sánh độ khó thuật toán của chúng.

<details>
<summary>Supplementary — đáp án gợi ý</summary>

1. Bắt đầu từ $15$ thành phần cô lập, mỗi cạnh gộp tối đa hai thành phần thành một. Để nối thông cả $15$ đỉnh chỉ bằng $14$ cạnh, mọi cạnh đều phải gộp hai thành phần khác nhau—không dư cạnh nào để nối hai đỉnh đã chung thành phần, nên không thể có chu trình. Khi thêm cạnh thứ $15$ $(u, v)$, nó nối hai đỉnh vốn đã có đường đi trên cây khung, khép thành một chu trình.
2. Mọi cây phủ hết $N$ đỉnh đều là cây khung; MST là cây khung có tổng trọng số nhỏ nhất. Có thể có nhiều tập cạnh MST khác nhau (cùng đạt chung tổng trọng số nhỏ nhất) khi các trọng số cạnh bị trùng nhau qua một lát cắt hoặc chu trình.
3. Trước khi xét `(3, 5)` (`w = 8`), Kruskal đã chọn `(0, 1)=1`, `(0, 5)=3` và `(1, 3)=7`. Do đó `3` và `5` đã thuộc cùng một thành phần liên thông qua đường đi `3 - 1 - 0 - 5`. Chọn thêm `(3, 5)` sẽ khép thành chu trình `3 - 1 - 0 - 5 - 3`.
4. Làng `10` vốn đã vào MST qua cạnh `(4, 10)` chi phí `20`. Hạ `(4, 10)` từ `20` xuống `15` không tạo ra đường nối rẻ hơn tới bất kỳ đỉnh nào khác (mọi cạnh khác kề `10` đều có trọng số $\ge 25$), nên tập cạnh của MST giữ nguyên và tổng chi phí giảm đi $5$, từ `113` xuống còn `108`.
5. Khi đồ thị **dày** ($E \approx V^2$) và được lưu bằng ma trận kề `a[n][n]`: Prim $O(V^2)$ tránh được việc sắp xếp $\Theta(V^2)$ cạnh tốn $O(V^2 \log V)$ và tránh chi phí phụ của heap.
6. Không, người bảo vệ không thể quay về đúng cửa xuất phát vì có **hai** phòng bậc lẻ (`deg = 3`). Một đường đi Euler hở **có** tồn tại, và nó bắt buộc phải xuất phát tại một phòng bậc 3 rồi kết thúc tại phòng bậc 3 còn lại.
7. Xét 4 đỉnh `{0, 1, 2, 3}` với các cạnh `(0,1,1), (1,2,2), (0,2,3), (2,3,10)`. Thứ tự sắp xếp là `1, 2, 3, 10`. Nếu không kiểm tra chu trình, đoạn mã lỗi sẽ nhận `(0,1)=1`, `(1,2)=2` và `(0,2)=3`—dừng ngay khi đủ $N - 1 = 3$ cạnh nhưng lại tạo tam giác `0-1-2` và bỏ cô lập đỉnh `3`!
8. Đồ thị gồm **hai tam giác rời nhau** `{1, 2, 3}` và `{4, 5, 6}`: mọi đỉnh đều có bậc chẵn bằng `2`, nhưng không có hành trình đơn lẻ nào đi qua được cả hai thành phần rời nhau.
9. Trong $K_{3,3}$, $n = 6$ và mọi đỉnh đều có bậc $3$. Mọi cặp không kề nhau $(v, w)$ đều nằm trong cùng một phía, nên $\deg(v) + \deg(w) = 3 + 3 = 6 \ge 6$: định lý Ore **thỏa** và bảo đảm có chu trình Hamilton. Trong $K_{2,4}$ ($n = 6$), các đỉnh ở nhóm 4 đỉnh có bậc $2$; hai đỉnh không kề nhau trong nhóm đó có $\deg(v) + \deg(w) = 2 + 2 = 4 < 6$, nên điều kiện Ore **không thỏa** (và quả thực $K_{2,4}$ *không* có chu trình Hamilton vì mọi chu trình phải đi xen kẽ hai nhóm nên chỉ thăm được tối đa 2 đỉnh của nhóm lớn hơn).
10. Kiểm tra mọi *đoạn dây* (cạnh) đúng một lần là bài toán **đường đi / chu trình Euler**, giải được trong thời gian tuyến tính $O(V + E)$ bằng tính chẵn lẻ của bậc và thuật toán Hierholzer. Thăm mọi *trạm biến áp* (đỉnh) đúng một lần với tổng quãng đường nhỏ nhất là **bài toán Người bán hàng (TSP)**, một bài toán tối ưu NP-khó trên chu trình Hamilton chưa có thuật toán chính xác thời gian đa thức cho đồ thị tổng quát.

</details>

## Tài liệu tham khảo

- dbtien — *Data Structures: Spanning Trees, MST, Euler & Hamilton Graphs*, local lecture, slides 1–14.

[[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|Trước · Heap và Duyệt đồ thị]] · [[vi/Library/data-structures-and-algorithms/index|Cấu trúc dữ liệu & Giải thuật]] · [[vi/Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Tiếp · Đường đi ngắn nhất, Tính phẳng và Cặp ghép]]
