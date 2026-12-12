---
title: Graph Neural Networks — Mạng nơ-ron đồ thị
note_id: artificial-intelligence-graph-neural-networks
lang: vi
type: article
order: 72
sources:
  - Graph Neural Network (local lecture, pp. 4–60)
created: 2026-12-12
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags: [artificial-intelligence, lecture, gnn, deep-learning]
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "8db7732238c4"
---

## Một ga có biết ga cách hai chặng đang trễ tàu?

Ba ga A–B–C nằm trên cùng một tuyến. Ga A báo trễ tàu, còn cảm biến ở B và C vẫn báo bình thường. Nếu chỉ đọc cảm biến tại C, mô hình phân loại sẽ thấy sáng nay giống hệt một buổi sáng đúng giờ. Graph Neural Network (GNN) có thể truyền tín hiệu dọc theo các đoạn đường ray.

Bạn cần biết vector và [[vi/Library/artificial-intelligence/multi-layer-perceptron|MLP]]. Ta sẽ chọn đối tượng cần dự đoán, tính hai vòng message passing rồi xem graph embedding giữ lại thông tin gì. Ví dụ đường sắt và code được viết riêng cho bài này. Số trang dẫn đến slide lưu cục bộ.

## Chọn đối tượng cần dự đoán (tr. 4–18)

Trong đồ thị $G=(V,E)$, mỗi node là một ga. Mỗi edge nối hai ga liền tuyến. Với tuyến một chiều, dùng cạnh có hướng và quy định rõ mỗi ga nhận tin theo cạnh đi vào hay đi ra. Độ trễ là đặc trưng của node, thời gian di chuyển thuộc về edge, còn thứ trong tuần là thông tin chung của cả mạng.

| Mức dự đoán | Câu hỏi | Đầu vào của lớp dự đoán |
| --- | --- | --- |
| Node | Ga C có đông khách không? | Vector đã cập nhật của C |
| Edge | Đoạn B–C có bị đóng không? | Hai đầu mút và đặc trưng của đoạn đường |
| Graph | Cả mạng có đạt chỉ tiêu đúng giờ không? | Một vector tổng hợp cho mỗi mạng |

## Ba bước trong một layer (tr. 20–38)

Dùng chung một MLP cho từng ga giúp chia sẻ tham số, nhưng mỗi ga vẫn chỉ biết dữ liệu của mình. Với mỗi ga $u$ có cạnh đi tới $v$, ta **tạo** thông điệp từ trạng thái hai ga và đặc trưng cạnh, **gộp** các thông điệp theo thứ tự bất kỳ, rồi **cập nhật** ga nhận dựa trên trạng thái cũ và kết quả vừa gộp.

$$
m_{uv}=\phi(h_u,h_v,e_{uv}),\qquad
h'_v=\psi\left(h_v,\sum_{u\in N(v)}m_{uv}\right).
$$

Có thể học hai hàm $\phi$ và $\psi$, lần lượt dùng chung cho các cạnh và các đỉnh. Đổi thứ tự hai hàng xóm không làm thay đổi tổng. Nếu đổi tên tất cả các ga một cách nhất quán, đầu ra từng ga đổi tên tương ứng (equivariance). Tổng các đầu ra vẫn giữ nguyên (invariance).

### Theo dõi tín hiệu bằng tay

Dùng cạnh vô hướng và một số cho mỗi ga. Tại mỗi vòng, lấy trung bình của chính ga đó và các ga kề. Quy tắc cố định này giúp ta quan sát đường đi của thông tin. Toàn bộ một hàng phải được tính từ hàng ngay trước đó.

| Vòng | A | B | C |
| --- | --- | --- | --- |
| 0 | 6 | 0 | 0 |
| 1 | (6+0)/2 = 3 | (6+0+0)/3 = 2 | (0+0)/2 = 0 |
| 2 | (3+2)/2 = 2.5 | (3+2+0)/3 = 5/3 | (2+0)/2 = 1 |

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

Đến vòng hai C mới nhận tín hiệu khác 0. Nếu ghi đè B rồi dùng ngay giá trị mới để tính C, ta đã cho thông tin đi hai cạnh trong một vòng. Giá trị 1 là một đặc trưng. Muốn diễn giải thành số phút trễ dự báo, ta còn cần huấn luyện mô hình cho mục tiêu đó.

## Nên truyền tin bao xa? (tr. 39–47)

Trong [[vi/Library/artificial-intelligence/convolutional-neural-networks|CNN]], vị trí tương đối của pixel nằm trên lưới đều. Mỗi ga lại có số hàng xóm khác nhau. Nếu chỉ cập nhật cục bộ, $k$ layer truyền tin xa nhất $k$ cạnh. Quanh một ga trung chuyển lớn, số ga cần xét có thể tăng rất nhanh. Lấy mẫu hàng xóm giảm chi phí nhưng có thể bỏ sót đúng chuyến tàu trễ.

Khi cập nhật cạnh, ta có thể kết hợp trạng thái cũ của đoạn đường với hai ga ở hai đầu. Gộp các vector cạnh và đỉnh vừa cập nhật thành một vector toàn cục rồi đưa trở lại layer sau. Khi đó, ngay cả hai ga thuộc hai thành phần rời nhau cũng chia sẻ được ngữ cảnh. Đếm số cạnh cục bộ không còn đủ để mô tả mọi đường truyền tin.

## Embedding cần giữ lại điều gì? (tr. 49–59)

Encoder biến một node thành vector $z_v$. Decoder có thể chấm điểm một liên kết bằng $z_u^\top z_v$. Tích vô hướng đối xứng nên không phân biệt được hai chiều của tuyến một chiều. Một cách khắc phục là học riêng embedding cho vai trò ga đi và ga đến.

- **Matrix factorization** xấp xỉ ma trận tương đồng bằng các thừa số ít chiều. Chọn ma trận kề sẽ nhấn mạnh các kết nối trực tiếp.
- **DeepWalk** coi mỗi random walk như một câu và học các node hay xuất hiện trong cùng cửa sổ ngữ cảnh. **node2vec** dùng cả node trước đó để điều chỉnh xác suất bước tiếp theo. Tăng $p$ làm giảm xu hướng quay lại ngay, còn giảm $q$ ưu tiên bước ra xa nếu có đường đi.
- **GNN encoder dùng chung** có thể tạo embedding cho ga mới từ đặc trưng phù hợp và các ga kề mà không cần học riêng vector cho mã ga. Nếu đây là mục tiêu, hãy dành một số ga chưa thấy khi huấn luyện để đánh giá.

## Tóm tắt

| Thao tác | Câu hỏi cần trả lời |
| --- | --- |
| Message passing | Ga nào ảnh hưởng được tới C? |
| Readout | Làm sao dự đoán cho cả mạng? |
| Mục tiêu học embedding | Cần khôi phục được quan hệ nào? |

**Thuật ngữ** · neighborhood · message · aggregation · readout · embedding

## Câu hỏi ôn tập

> [!question]- Mean có phân biệt hai hàng xóm cùng giá trị 3 với bốn hàng xóm cùng giá trị 3 không?
> Cả hai trung bình đều là 3. Tổng lần lượt là 6 và 12. Nếu số lượng quan trọng, có thể thêm bậc của node làm đặc trưng.

> [!question]- Đổi tên A và C có làm thay đổi dự đoán cho toàn mạng không?
> Không, nếu đổi tên nhất quán cả cạnh lẫn đặc trưng và dùng readout bất biến với hoán vị.

Đọc tiếp [[vi/Library/artificial-intelligence/project-theory/graph-neural-networks|lý thuyết dự án GNN]] hoặc [[vi/Library/artificial-intelligence/reinforcement-learning|Reinforcement Learning]].

## Tài liệu tham khảo

- Nguyễn Ngọc Thảo & Nguyễn Hải Minh, *Graph Neural Network*, local lecture, pp. 4–59, acknowledgements p. 60.
- Sánchez-Lengeling et al., [A Gentle Introduction to Graph Neural Networks](https://distill.pub/2021/gnn-intro/), Distill, 2021.
- Grover & Leskovec, [node2vec](https://arxiv.org/abs/1607.00653), 2016.
