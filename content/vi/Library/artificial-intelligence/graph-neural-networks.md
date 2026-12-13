---
title: "Bài 7.2: Graph Neural Networks"
note_id: artificial-intelligence-graph-neural-networks
lang: vi
type: article
order: 72
sources:
  - Graph Neural Network (local lecture, pp. 4–60)
created: 2026-12-12
modified: 2026-12-13
content_status: complete
review_status: unreviewed
tags: [artificial-intelligence, lecture, gnn, deep-learning]
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "87ca7fbd2224"
---

> [!info] Cách đọc ghi chú này
> **Nguồn** — *Graph Neural Network*, Nguyễn Ngọc Thảo và Nguyễn Hải Minh. S12 là trang 12 của PDF. Bài giảng gồm biểu diễn đồ thị (S3–S18), GNN (S19–S47) và embedding (S48–S59). S60 ghi nguồn bài viết trên Distill ở cuối ghi chú.
> **Thứ tự đọc** — 7.2 là số thứ tự trên website, ngay sau [[vi/Library/artificial-intelligence/convolutional-neural-networks|CNN]]. Bạn có thể đọc thêm [[vi/Library/artificial-intelligence/project-theory/graph-neural-networks|lý thuyết GNN cho đồ án]] ở trang riêng.
> **Phạm vi** — Mạng đường sắt, các phép tính, sơ đồ, code và câu hỏi đều được soạn bổ sung. Tác giả chưa duyệt ghi chú này.

## Vì sao bài này quan trọng

Ba ga A–B–C nằm trên cùng một tuyến. Ga A báo trễ tàu, còn cảm biến ở B và C vẫn báo bình thường. Nếu chỉ đọc cảm biến tại C, mô hình phân loại sẽ thấy sáng nay giống hệt một buổi sáng đúng giờ. Graph Neural Network (GNN) có thể truyền tín hiệu dọc theo các đoạn đường ray.

GNN học cách biến đổi các đặc trưng trên đồ thị mà vẫn tôn trọng tính đối xứng của đồ thị (S20). Mô hình phải nhạy với việc thay đổi đường ray, nhưng chỉ đổi thứ tự liệt kê các ga thì dự đoán cho từng ga phải giữ nguyên. Ta sẽ kiểm tra cả hai yêu cầu trên cùng một mạng nhỏ.

**Lộ trình**

1. Biểu diễn đối tượng và quan hệ bằng tensor, chọn đối tượng dự đoán (S4–S18).
2. So sánh biến đổi độc lập, pooling và message passing (S20–S38).
3. Tính qua hai layer, sau đó đưa đặc trưng cạnh và ngữ cảnh toàn cục vào mô hình (S37–S47).
4. Chọn thông tin cần giữ trong embedding, tính xác suất bước đi có thiên lệch và kiểm tra bằng code (S49–S59).

**Trước khi bắt đầu** — Ôn vector, nhân ma trận và forward pass của [[vi/Library/artificial-intelligence/multi-layer-perceptron|MLP]]. Phần cuối cần biết cách chuẩn hóa các trọng số dương thành xác suất.

## 1. Đưa dữ liệu gì vào đồ thị?

### 1.1 Cấu trúc và đặc trưng (S4–S10)

Trong đồ thị $G=(V,E)$, mỗi node là một ga. Mỗi edge nối hai ga liền tuyến. Với tuyến một chiều, dùng cạnh có hướng và quy định rõ mỗi ga nhận tin theo cạnh đi vào hay đi ra. Độ trễ là đặc trưng của node, thời gian di chuyển thuộc về edge, còn thứ trong tuần là thông tin chung của cả mạng.

Ma trận kề ghi lại các kết nối. Quy ước ở đây là hàng nhận, cột gửi, nên $A_{vu}=1$ nghĩa là $u$ gửi được tin đến $v$. Một số tài liệu dùng quy ước chuyển vị. Tuyến hai chiều có ma trận đối xứng, nên thường phải đến khi gặp tuyến một chiều ta mới phát hiện mình đọc ngược.

> [!example]- Supplementary — mã hóa ba ga
> Xếp ga theo thứ tự A, B, C. Mỗi hàng của $X$ ghi số phút trễ và số sân ga đang mở. Hai đoạn ray hai chiều tạo ra bốn hướng gửi tin.
>
> $$
> A=\begin{bmatrix}0&1&0\\1&0&1\\0&1&0\end{bmatrix},\qquad
> X=\begin{bmatrix}6&2\\0&3\\0&1\end{bmatrix},\qquad
> AX=\begin{bmatrix}0&3\\6&3\\0&3\end{bmatrix}.
> $$
>
> Đọc hàng B của $AX$ theo phép tính $1(6,2)+0(0,3)+1(0,1)=(6,3)$. Số 3 ở đây đến từ A và C. Ba sân ga của chính B chưa được tính.

Với đồ thị thưa, cấp một ô cho mọi cặp đỉnh sẽ tốn bộ nhớ. Edge list chỉ lưu đỉnh gửi và đỉnh nhận của các cạnh thực sự tồn tại. Mỗi cạnh có một hàng đặc trưng đi kèm. Nếu sắp xếp lại hai đầu cạnh mà quên đổi vị trí thời gian di chuyển, kích thước các mảng vẫn đúng nhưng dữ liệu đã sai.

> [!question]- Tự kiểm tra — đổi đoạn cuối thành đường một chiều
> Giữ B → C và bỏ C → B. Ô nào đổi? Đặt hàng B, cột C bằng 0. B chỉ còn nhận vector từ A, còn C vẫn nhận từ B.

### 1.2 Một đồ thị có thể phục vụ nhiều bài toán (S11–S18)

Đối tượng cần dự đoán quyết định kích thước đầu ra. Từ các nguyên tử và liên kết, ta có thể gán một nhãn cho cả phân tử. Với mạng xã hội, ta có thể gán nhãn cho từng tài khoản hoặc chấm điểm từng cặp có khả năng kết bạn. **Prediction head** là hàm cuối cùng chuyển biểu diễn đã chọn thành đầu ra đó.

| Mức dự đoán | Câu hỏi | Đầu vào của lớp dự đoán |
| --- | --- | --- |
| Node | Ga C có đông khách không? | Vector đã cập nhật của C |
| Edge | Đoạn B–C có bị đóng không? | Hai đầu mút và đặc trưng của đoạn đường |
| Graph | Cả mạng có đạt chỉ tiêu đúng giờ không? | Một vector tổng hợp cho mỗi mạng |

> [!note] Supplementary — cặp chưa có cạnh vẫn là một ứng viên
> Dự đoán thời gian đi từ B đến C dùng một cạnh đã có. Dự đoán khả năng mở tuyến A–C đòi hỏi chấm điểm cả cặp chưa nối. Khi giấu một cạnh vô hướng để đánh giá, hãy bỏ cả hai chiều trước khi tính embedding. Nếu giữ chiều ngược lại, mô hình có thể nhận được đáp án qua thông điệp.

## 2. Từ các MLP độc lập đến pooling

### 2.1 Layer nhận và trả về đồ thị (S20–S25)

Gọi $h_v$ là đặc trưng đỉnh $v$, $e_{uv}$ là đặc trưng cạnh và $g$ là thông tin chung của mạng. Mô hình cơ sở dùng một hàm cho mọi đỉnh, một hàm khác cho mọi cạnh và hàm thứ ba cho vector toàn cục. Ba hàm có thể có tham số riêng. Mọi ga đều dùng chung hàm cập nhật đỉnh.

$$
h'_v=f_V(h_v),\quad e'_{uv}=f_E(e_{uv}),\quad g'=f_G(g).
$$

Nếu thay B–C bằng A–C và giữ nguyên đặc trưng từng ga thì $h'_C$ vẫn như cũ. Đầu vào của $f_V$ chưa có gì cho biết C nối với ai. Tăng số neuron của MLP này cũng không bổ sung được dữ liệu còn thiếu. Ta cần quyết định sẽ gộp thông tin ở bước nào.

### 2.2 Pooling đưa thông tin về đúng đối tượng (S26–S32)

**Pooling** gộp một số lượng vector thay đổi thành một vector có số chiều cố định. Nhờ vậy ga chỉ có một hàng xóm và ga trung chuyển có hai mươi hàng xóm vẫn dùng được cùng layer tiếp theo. **Readout** tạo biểu diễn phục vụ dự đoán, thường bằng pooling.

- **Cạnh → đỉnh.** Nhóm cạnh theo ga nhận. Nếu hai tàu sẽ đến B sau 4 và 10 phút, min cho thời gian đợi chuyến gần nhất, còn mean cho 7 phút.
- **Đỉnh → cạnh.** Kết hợp hai vector đầu mút. Ghép theo thứ tự giữ được chiều đi. Với nhãn vô hướng, có thể dùng tổ hợp đối xứng như tổng và trị tuyệt đối của hiệu.
- **Đỉnh → đồ thị.** Gộp riêng từng đồ thị. Tuyến đang xét có tổng cộng 6 sân ga mở, trung bình 2 sân ga mỗi ga. Nếu gộp mọi hàng của cả batch, ta sẽ trộn nhiều mạng thành một mẫu.

> [!question]- Mean có phân biệt hai hàng xóm cùng giá trị 3 với bốn hàng xóm cùng giá trị 3 không?
> Cả hai trung bình đều là 3. Tổng lần lượt là 6 và 12. Nếu số lượng quan trọng, có thể thêm bậc của node làm đặc trưng.

## 3. Message passing bên trong layer (S33–S38)

Nếu chỉ pooling ở cuối, ta có thể dự đoán cho toàn đồ thị nhưng các đỉnh ở layer trung gian vẫn chưa biết gì về hàng xóm. Đưa bước gộp vào trong layer giúp layer kế tiếp dùng được cả thông tin mà hàng xóm vừa thu nhận.

### 3.1 Thu thập, gộp và cập nhật

Dùng chung một MLP cho từng ga giúp chia sẻ tham số, nhưng mỗi ga vẫn chỉ biết dữ liệu của mình. Với mỗi ga $u$ có cạnh đi tới $v$, ta **tạo** thông điệp từ trạng thái hai ga và đặc trưng cạnh, **gộp** các thông điệp theo thứ tự bất kỳ, rồi **cập nhật** ga nhận dựa trên trạng thái cũ và kết quả vừa gộp.

$$
m_{uv}=\phi(h_u,h_v,e_{uv}),\qquad
h'_v=\psi\left(h_v,\sum_{u\in N(v)}m_{uv}\right).
$$

Có thể học hai hàm $\phi$ và $\psi$, lần lượt dùng chung cho các cạnh và các đỉnh. Đổi thứ tự hai hàng xóm không làm thay đổi tổng. Nếu đổi tên tất cả các ga một cách nhất quán, đầu ra từng ga đổi tên tương ứng (equivariance). Tổng các đầu ra vẫn giữ nguyên (invariance).

```mermaid
flowchart TD
  A["A at layer k"] --> M1["Message A to B"]
  C["C at layer k"] --> M2["Message C to B"]
  M1 --> P["Sum, mean or max"]
  M2 --> P
  P --> U["Shared update"]
  B["B at layer k"] --> U
  U --> H["B at layer k + 1"]
```

Các mũi tên mô tả một lần cập nhật B. A và C cũng thực hiện phép tính tương tự với cùng tham số. Nếu đỉnh không có cạnh đi vào, tổng có thể trả về vector 0. Với trung bình, ta phải quy định cách xử lý, chẳng hạn thêm self-loop. Nếu hàm cập nhật đã dùng trạng thái cũ, self-loop tạo thêm một đường để trạng thái đó đi vào kết quả.

### 3.2 Hai vòng cập nhật đồng bộ

Dùng cạnh vô hướng và một số cho mỗi ga. Tại mỗi vòng, lấy trung bình của chính ga đó và các ga kề. Quy tắc cố định này giúp ta quan sát đường đi của thông tin. Toàn bộ một hàng phải được tính từ hàng ngay trước đó.

| Vòng | A | B | C |
| --- | --- | --- | --- |
| 0 | 6 | 0 | 0 |
| 1 | (6+0)/2 = 3 | (6+0+0)/3 = 2 | (0+0)/2 = 0 |
| 2 | (3+2)/2 = 2.5 | (3+2+0)/3 = 5/3 | (2+0)/2 = 1 |

Đến vòng hai C mới nhận tín hiệu khác 0. Nếu ghi đè B rồi dùng ngay giá trị mới để tính C, ta đã cho thông tin đi hai cạnh trong một vòng. Giá trị 1 là một đặc trưng. Muốn diễn giải thành số phút trễ dự báo, ta còn cần huấn luyện mô hình cho mục tiêu đó.

> [!example]- Supplementary — tính lại bằng ma trận
> Đặt $\tilde A=A+I$ rồi đưa tổng từng hàng lên đường chéo của $\tilde D$. Nhân bên trái với $\tilde D^{-1}$ để chia từng hàng cho số phần tử được gộp.
>
> $$
> P=\tilde D^{-1}\tilde A=
> \begin{bmatrix}1/2&1/2&0\\1/3&1/3&1/3\\0&1/2&1/2\end{bmatrix}.
> $$
>
> Trong $P^2$, phần tử hàng C cột A bằng $(1/2)(1/3)=1/6$. Chỉ đường qua B đóng góp vào ô này. Nhân 6 ban đầu với hệ số ấy giải thích vì sao C nhận đúng 1. Đây là trung bình theo hàng. Chuẩn hóa đối xứng theo bậc sẽ cho hệ số khác.

> [!question]- Tự kiểm tra — bỏ self-loop
> Nếu chỉ lấy trung bình các ga kề, vòng đầu cho $(0,3,0)$ và vòng sau cho $(3,0,3)$. Tín hiệu vẫn truyền đi được, nhưng một đỉnh có thể mất thông tin của chính mình sau một bước.

## 4. Mạng học những gì?

### 4.1 Hàm cập nhật có tham số và lớp dự đoán

Phép lấy trung bình vừa rồi chưa có trọng số cần học. Ta mở rộng ý tưởng ở S25 và S34 bằng cách tách thông tin của chính đỉnh khỏi thông tin hàng xóm. Với vector hàng có $d$ chiều, cả hai ma trận trọng số dưới đây có kích thước $d\times f$ và bias có $f$ phần tử.

$$
h'_v=\operatorname{ReLU}(h_vW_s+\bar h_{N(v)}W_n+b).
$$

> [!example]- Supplementary — từ đầu vào đến loss tại B
> 1. Dùng cả hai cột của $X$. Tại B, vector của chính ga là $(0,3)$ và trung bình hai ga kề là $(3,1.5)$.
> 2. Chọn $W_s=(1,-1)^\top$, $W_n=(2,0)^\top$, $b=-1$. Tổng trước activation là $-3+6-1=2$. ReLU giữ nguyên 2.
> 3. Lớp phân loại nhị phân có logit $h'_B-1$ cho $\sigma(1)\approx0.7311$. Với nhãn 1, loss là $-\ln\sigma(1)\approx0.3133$.
> 4. Giả sử chỉ B có nhãn huấn luyện. Loss tại B vẫn phụ thuộc A và C qua trung bình. Backpropagation cập nhật trọng số dùng chung. Đặc trưng của ga chưa có nhãn vẫn hữu ích dù ta không tính loss riêng cho nó.

> [!question]- Tự kiểm tra — 100 ga cần bao nhiêu tham số?
> Với $d=2,f=1$, bước cập nhật có $2df+f=5$ tham số, chưa kể lớp dự đoán. Thêm ga làm tăng số activation và thông điệp, còn năm tham số này vẫn dùng chung.

### 4.2 Kiểm tra tính đối xứng (S20, S38)

Gọi $S$ là ma trận hoán vị thứ tự ga. Ta phải hoán vị các hàng của $X$ và cả hai trục của $A$. Từ $S^\top S=I$ suy ra $(SAS^\top)(SX)=SAX$. Đây là cách kiểm tra lỗi rất tiện. Nếu chỉ đảo các hàng của $X$, ta đã gán số đo cho ga khác nên dự đoán hoàn toàn có thể thay đổi.

> [!question]- Đổi tên A và C có làm thay đổi dự đoán cho toàn mạng không?
> Không, nếu đổi tên nhất quán cả cạnh lẫn đặc trưng và dùng readout bất biến với hoán vị.

## 5. Receptive field và chi phí khi tăng độ sâu (S21, S37–S40)

Trong [[vi/Library/artificial-intelligence/convolutional-neural-networks|CNN]], vị trí tương đối của pixel nằm trên lưới đều. Mỗi ga lại có số hàng xóm khác nhau. Nếu chỉ cập nhật cục bộ, $k$ layer truyền tin xa nhất $k$ cạnh. Quanh một ga trung chuyển lớn, số ga cần xét có thể tăng rất nhanh. Lấy mẫu hàng xóm giảm chi phí nhưng có thể bỏ sót đúng chuyến tàu trễ.

Một hop là một lần đi qua cạnh. Độ sâu đếm số lần cập nhật nối tiếp, còn bậc đếm số hàng xóm trực tiếp trong đồ thị vô hướng. Đỉnh bậc 100 có thể nhận 100 thông điệp ngay trong một layer. Đỉnh cách ba cạnh có thể cần ba layer dù đồ thị rất nhỏ. Có đường truyền chỉ có nghĩa tín hiệu *có thể* đến nơi. Trọng số bằng 0 vẫn có thể triệt tiêu nó.

| Dấu hiệu | Cơ chế | Cách kiểm tra |
| --- | --- | --- |
| Neighborhood explosion | Khi truy ngược phép tính, ta phải xét quá nhiều đỉnh hoặc cạnh. | Đếm cạnh được lấy mẫu ở từng layer rồi so sánh bộ nhớ. |
| Over-squashing | Nhiều tín hiệu độc lập phải qua một nút thắt có vector kích thước cố định. | Thay đổi đầu vào ở xa rồi đo mức thay đổi tại đỉnh đích. |
| Over-smoothing | Trộn lặp lại khiến biểu diễn của các đỉnh ngày càng khó phân biệt. | Theo dõi khoảng cách giữa các vector đỉnh khi tăng độ sâu. |

> [!example]- Supplementary — ba hiện tượng, ba cách quan sát
> Nếu mỗi bước mở rộng có mười hàng xóm mới và không trùng nhau, ba hop cần xét $1+10+100+1000=1111$ đỉnh. Lấy mẫu hai nhánh mỗi bước giảm cây còn 15 đỉnh. Nếu mọi nhánh đều phải qua một tổng vô hướng, hai đầu vào $(1,5)$ và $(3,3)$ trở nên không phân biệt được tại nút thắt. Trên tuyến ba ga, khoảng cách giữa giá trị lớn nhất và nhỏ nhất giảm từ 6 xuống 3 rồi 1.5 qua hai lần lấy trung bình. Ngay đồ thị nhỏ này cũng có hiện tượng làm trơn.

> [!question]- Tự kiểm tra — lấy mẫu có giải quyết cả ba vấn đề?
> Lấy mẫu trực tiếp giới hạn số nhánh mở rộng nhưng có thể bỏ sót một nhánh hữu ích. Nó không bảo đảm kênh truyền đủ rộng hay các vector cuối còn khác nhau.

## 6. Thông điệp trên cạnh và ngữ cảnh toàn cục (S41–S47)

Khi cập nhật cạnh, ta có thể kết hợp trạng thái cũ của đoạn đường với hai ga ở hai đầu. Gộp các vector cạnh và đỉnh vừa cập nhật thành một vector toàn cục rồi đưa trở lại layer sau. Khi đó, ngay cả hai ga thuộc hai thành phần rời nhau cũng chia sẻ được ngữ cảnh. Đếm số cạnh cục bộ không còn đủ để mô tả mọi đường truyền tin.

**Context vector** tóm tắt cả đồ thị. Một cách thực hiện là cập nhật cạnh trước, tiếp đến đỉnh, cuối cùng là ngữ cảnh. Thứ tự này có ý nghĩa. Nếu ga nhận ngữ cảnh cũ thì nó chưa thấy thay đổi chỉ được đưa vào ngữ cảnh mới ở cuối khối.

```mermaid
flowchart TD
  N["Old endpoints"] --> E["Update each edge"]
  F["Track attributes"] --> E
  E --> P["Pool by destination"]
  P --> V["Update each station"]
  G["Old global context"] --> V
  N --> V
  V --> R["Pool within one graph"]
  E --> R
  R --> U["New global context"]
```

> [!example]- Supplementary — khi đường ray đóng cần chặn tín hiệu
> Gán mỗi cạnh đi vào một hệ số khả dụng $w_{uv}$. Dùng thông điệp $w_{uv}h_u$. Nếu tàu trễ ở A không thể đến B, đặt $w_{AB}=0$. Tổng tại B giảm từ 6 về 0. Nếu chỉ thêm đặc trưng “đóng”, mạng phải tự học quy tắc này. Dùng mask cố định sẽ áp đặt quy tắc ngay trong phép tính.

> [!question]- Tự kiểm tra — chỉ có readout thì hai ga đã trao đổi tin được chưa?
> Readout cuối gộp tín hiệu để dự đoán cho đồ thị. Muốn một ga dùng thông tin của ga kia, phải đưa vector đã gộp trở lại bước cập nhật đỉnh hoặc có đường truyền khác.

## 7. Học embedding (S49–S53)

### 7.1 Chọn quan hệ cần khôi phục

**Embedding** là vector biểu diễn một đối tượng. Đối tượng có thể là đỉnh, cạnh hoặc toàn đồ thị. Trong knowledge graph, loại quan hệ cũng có thể có vector riêng. Chất lượng embedding phụ thuộc thông tin ta cần khôi phục. Hai ga trung chuyển ở xa vẫn có thể giữ vai trò tương tự dù không có tàu chạy trực tiếp giữa chúng.

Encoder biến một node thành vector $z_v$. Decoder có thể chấm điểm một liên kết bằng $z_u^\top z_v$. Tích vô hướng đối xứng nên không phân biệt được hai chiều của tuyến một chiều. Một cách khắc phục là học riêng embedding cho vai trò ga đi và ga đến.

> [!example]- Supplementary — so sánh hai liên kết ứng viên
> Với $z_A=(1,2)$, $z_B=(2,1)$ và $z_C=(1,-1)$, điểm A–B là 4 còn A–C là −1. Sigmoid đưa chúng về khoảng 0.9820 và 0.2689. Thứ tự xếp hạng được giữ nguyên. Ta vẫn cần đối chiếu với tần suất thực tế để đánh giá độ hiệu chuẩn.

### 7.2 Nhìn phép phân rã ma trận từ phía decoder

Chọn ma trận tương đồng $M$. Ta cần hai bảng vector $d$ chiều sao cho tích vô hướng xấp xỉ từng phần tử của ma trận. Hàng ứng với ga $u$ trong $Z$ mô tả vai trò nguồn. Hàng ứng với $v$ trong $C$ mô tả vai trò ngữ cảnh.

$$
M\approx ZC^\top,\qquad \hat M_{uv}=\sum_{j=1}^{d}Z_{uj}C_{vj}.
$$

Với 100 đỉnh và $d=4$, hai bảng chứa 800 số so với 10.000 ô của ma trận đặc. So sánh này chỉ xét bảng điểm đặc. Danh sách cạnh của đồ thị thưa có thể còn nhỏ hơn. Phân rã ma trận kề ưu tiên khôi phục liên kết trực tiếp. Phân rã ma trận đồng xuất hiện lại hướng tới một quan hệ khác.

> [!question]- Tự kiểm tra — nếu dùng chung hai bảng thì sao?
> Khi $C=Z$, ma trận khôi phục đối xứng. Cách này không thể biểu diễn chính xác một quan hệ có điểm chiều đi khác chiều về.

## 8. Random walk và encoder học từ dữ liệu (S54–S59)

### 8.1 DeepWalk tạo cặp huấn luyện từ đường đi

Random walk có giới hạn bắt đầu từ một đỉnh, liên tục lấy mẫu một đỉnh kề rồi dừng sau số bước quy định. DeepWalk coi chuỗi đỉnh vừa tạo như các từ trong câu. Mô hình skip-gram học dự đoán đỉnh ngữ cảnh khi biết đỉnh trung tâm. Cặp huấn luyện phụ thuộc cả đường đi lẫn độ rộng cửa sổ ngữ cảnh.

> [!example]- Supplementary — trượt cửa sổ ngữ cảnh
> Trong chuỗi A, B, C, B, A, đặt tâm tại C. Bán kính 1 cho hai cặp (C,B). Bán kính 2 cho thêm hai cặp (C,A). Hai lần xuất hiện của B mang thông tin về tần suất. Xóa trùng sẽ thay đổi phân phối huấn luyện. C và A có thể đồng xuất hiện dù không kề nhau.

### 8.2 node2vec nhớ bước đi trước

Giả sử ta vừa đi từ $t$ sang $v$. Trong đồ thị vô hướng, ứng viên $x$ kề $v$ cách $t$ không, một hoặc hai cạnh. Nhân trọng số cạnh với hệ số dưới đây rồi chuẩn hóa trên mọi ứng viên. Xem Grover và Leskovec, §3.2.

$$
\alpha_{pq}(t,x)=
\begin{cases}
1/p & d(t,x)=0\\
1 & d(t,x)=1\\
1/q & d(t,x)=2
\end{cases}
\qquad
P(x\mid t,v)=\frac{w_{vx}\alpha_{pq}(t,x)}
{\sum_{y\in N(v)}w_{vy}\alpha_{pq}(t,y)}.
$$

> [!example]- Supplementary — tính cả ba xác suất
> Thêm ga D nối với cả A lẫn B. Mọi cạnh có trọng số 1. Sau bước A → B, ta có thể chọn A (quay lại), D (cũng kề A) hoặc C (cách A hai cạnh). Đặt $p=2,q=1/2$.
>
> 1. Trọng số theo thứ tự A, D, C là $1/2,1,2$.
> 2. Tổng là $7/2$. Chia từng số cho tổng được $1/7,2/7,4/7$.
> 3. Tăng $p$ làm giảm xu hướng quay về. Giảm $q$ ưu tiên đi xa. Đây là thiên lệch xác suất. Ta vẫn có thể thăm lại đỉnh và không phải duy trì queue của BFS hay stack của DFS.

> [!question]- Tự kiểm tra — $p=q=1$ có luôn cho xác suất bằng nhau?
> Khi đó hết thiên lệch do hai tham số, nhưng trọng số cạnh khác nhau vẫn dẫn tới xác suất khác nhau.

### 8.3 Khi có thêm một ga mới thì sao?

Bảng tra học trên một tập mã đỉnh cố định là cách làm **transductive**. Ga mới chưa có hàng đã huấn luyện. Encoder **inductive** học quy tắc áp dụng được cho ga chưa gặp nếu có đặc trưng và hàng xóm phù hợp. GraphSAGE là một ví dụ. GNN phụ thuộc vào vector mã riêng của từng ga vẫn có thể gặp vấn đề của bảng tra.

S59 còn phân biệt đồ thị tĩnh với dữ liệu thay đổi theo thời gian. Lượng khách có thể thay đổi trên mạng cố định, hoặc chính đoạn đường ray có thể đóng. Để dự đoán tương lai, chỉ tạo walk, đặc trưng và cạnh bằng thông tin đã có tại thời điểm dự đoán. Liên kết xuất hiện về sau có thể vô tình tiết lộ nhãn đã tách ra để đánh giá.

## 9. Supplementary — kiểm tra forward pass bằng Python

Hãy dự đoán hai giá trị của C trước khi chạy đoạn đầu. List comprehension đọc xong toàn bộ vector cũ rồi mới gán vector mới.

```python
neighbors = [[1], [0, 2], [1]]
h = [6, 0, 0]
for _ in range(2):
    h = [(h[v] + sum(h[u] for u in ns)) / (1 + len(ns))
         for v, ns in enumerate(neighbors)]
    print([round(x, 3) for x in h])
# [3.0, 2.0, 0.0]
# [2.5, 1.667, 1.0]
```

> [!example]- Supplementary — kiểm tra layer có trọng số, hoán vị và bước đi có thiên lệch
> Ta cố định trọng số cho forward pass này. Hãy thử đảo riêng đầu vào nhưng giữ nguyên chỉ số hàng xóm. Phép kiểm tra equivariance được thiết kế để bắt lỗi đó.
>
> ```python
> from math import exp, log
> from fractions import Fraction
>
> x = [(6, 2), (0, 3), (0, 1)]
> adj = [[1], [0, 2], [1]]
>
> def layer(rows, neighbors):
>     out = []
>     for (delay, platforms), ns in zip(rows, neighbors):
>         mean = sum(rows[j][0] for j in ns) / len(ns) if ns else 0
>         out.append(max(0, delay - platforms + 2 * mean - 1))
>     return out
>
> y = layer(x, adj)
> prob = 1 / (1 + exp(-(y[1] - 1)))
> print(y, round(prob, 4), round(-log(prob), 4))
> order = [2, 0, 1]
> new_id = {old: new for new, old in enumerate(order)}
> edges = [[new_id[j] for j in adj[i]] for i in order]
> reordered = layer([x[i] for i in order], edges)
> assert reordered == [y[i] for i in order]
> assert sum(reordered) == sum(y)
> print(reordered, sum(y))
>
> p, q = Fraction(2), Fraction(1, 2)
> weights = [1 / p, Fraction(1), 1 / q]
> print([str(w / sum(weights)) for w in weights])
> # [3.0, 2.0, 0] 0.7311 0.3133
> # [0, 3.0, 2.0] 5.0
> # ['1/7', '2/7', '4/7']
> ```

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- Chỉ số đỉnh cho biết vị trí trong mảng. Dùng nó như đại lượng số sẽ vô tình gán thứ tự cho các ga.
- Sau hai layer cục bộ, đỉnh cách hai cạnh thuộc receptive field. Thông tin của nó vẫn có thể mất khi lấy trung bình.
- Embedding gần nhau có thể phản ánh ngữ cảnh giống nhau, vai trò tương tự hoặc khả năng có liên kết. Cần xem decoder và mục tiêu huấn luyện trước khi diễn giải khoảng cách.

## Tóm tắt

| Thao tác | Câu hỏi cần trả lời |
| --- | --- |
| Message passing | Ga nào ảnh hưởng được tới C? |
| Readout | Làm sao dự đoán cho cả mạng? |
| Mục tiêu học embedding | Cần khôi phục được quan hệ nào? |
| Lấy mẫu hàng xóm | Chi phí tính toán cho mỗi đỉnh đích là bao nhiêu? |
| Đánh giá inductive | Encoder xử lý được đỉnh chưa từng gặp không? |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Attribute | Đặc trưng gắn với đỉnh, cạnh hoặc đồ thị |
| Message | Thông tin gửi qua một kết nối |
| Aggregation | Gộp số lượng thông điệp thay đổi |
| Equivariance | Đầu ra từng đỉnh đổi vị trí theo phép đổi nhãn |
| Invariance | Đầu ra toàn đồ thị giữ nguyên khi đổi nhãn |
| Readout | Tổng hợp biểu diễn cho đối tượng dự đoán |
| Embedding | Vector học được để giữ quan hệ có ích |
| Skip-gram | Dự đoán ngữ cảnh từ phần tử trung tâm |

## Câu hỏi ôn tập

1. Khi đổi thứ tự ga, cần đổi trục nào?
2. MLP dùng chung cho từng đỉnh có phát hiện cạnh mới khi đặc trưng giữ nguyên không?
3. Nếu A ban đầu là 9 thay vì 6 thì sau một vòng lấy trung bình B bằng bao nhiêu?
4. Vì sao mọi đỉnh phải đọc cùng một bản trạng thái?
5. Phép pooling nào phản ánh số lượng vector giống nhau và khác 0?
6. Over-smoothing khác over-squashing thế nào?
7. Vector toàn cục rút ngắn đường truyền bằng cách nào?
8. Vì sao DeepWalk liên hệ được hai đỉnh không kề?
9. Trong ví dụ bốn ga, đặt $p=q=2$ thì xác suất thay đổi ra sao?
10. Kiểm tra khả năng tổng quát hóa sang ga mới thế nào?

> [!question]- Supplementary — đáp án gợi ý
> 1. Hàng của $X$, cả hai trục của $A$ và hàng đầu ra tương ứng.
> 2. Không. Đầu vào trước và sau thay đổi giống hệt nhau.
> 3. $(9+0+0)/3=3$ nếu có self-loop.
> 4. Ghi đè tại chỗ có thể khiến tin đi nhiều cạnh tùy thứ tự duyệt.
> 5. Tổng tăng theo số lần xuất hiện. Mean và max giữ nguyên.
> 6. Smoothing làm mất khác biệt. Squashing giới hạn lượng thông tin riêng biệt đi qua nút thắt.
> 7. Gộp toàn cục rồi truyền kết quả vào bước cập nhật đỉnh sau đó.
> 8. Cửa sổ ngữ cảnh có thể trải qua nhiều bước.
> 9. Trọng số $(1/2,1,1/2)$ cho xác suất $(1/4,1/2,1/4)$ với A, D, C.
> 10. Loại hẳn một số ga khỏi quá trình huấn luyện và chỉ dùng thông tin sẵn có lúc suy luận.

## Tài liệu tham khảo

- Nguyễn Ngọc Thảo & Nguyễn Hải Minh, *Graph Neural Network*, local lecture, pp. 4–59, acknowledgements p. 60.
- Sánchez-Lengeling et al., [A Gentle Introduction to Graph Neural Networks](https://distill.pub/2021/gnn-intro/), Distill, 2021.
- Grover & Leskovec, [node2vec](https://arxiv.org/abs/1607.00653), 2016.
- Perozzi, Al-Rfou & Skiena, [DeepWalk](https://arxiv.org/abs/1403.6652), 2014, §4.
- Hamilton, Ying & Leskovec, [Inductive Representation Learning on Large Graphs](https://arxiv.org/abs/1706.02216), 2017, §3.

[[vi/Library/artificial-intelligence/convolutional-neural-networks|Trước · CNN]] · [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · [[vi/Library/artificial-intelligence/study-review|Ôn tập]] · [[vi/Library/artificial-intelligence/reinforcement-learning|Tiếp · RL]]
