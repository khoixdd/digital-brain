---
title: "Project 2 — Graph Neural Networks: Lý thuyết"
note_id: artificial-intelligence-project-theory-graph-neural-networks
lang: vi
type: article
sources:
  - Graph neural networks project 2 (local teaching source) (project specification, pages 1–11)
  - "Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5: graph neural network topic)"
reading: Kipf & Welling (ICLR 2017); Hamilton, Ying & Leskovec (NeurIPS 2017); Veličković et al. (ICLR 2018); Li, Han & Wu (AAAI 2018)
created: 2026-12-09
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 7373e90f9c3c
tags:
  - artificial-intelligence
  - project
  - graph-neural-network
  - gcn
  - node-classification
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Đề bài Project 2 `Graph neural networks project 2 (local teaching source)`. Ký hiệu **(spec §1.2)** trỏ tới mục 1.2 của đề. Đề cương môn có chủ đề "Graph neural network" nhưng chưa có slide, nên ghi chú này đóng vai trò trang lý thuyết GNN của môn.
> **Nội dung gốc và phần bổ sung.** Mục 1 và 2 trình bày lại những gì đề bài định nghĩa và yêu cầu. Các mục có tiêu đề **Supplementary** (bổ sung) giải thích lý thuyết nền từ các bài báo mà đề trích dẫn (Kipf & Welling; Hamilton et al.; Veličković et al.) và từ tài liệu chuẩn; chúng không thuộc đề bài.
> **Phạm vi.** Đây là lý thuyết để học khi làm đồ án, **không phải lời giải**: không có code, kết quả hay nội dung báo cáo của đồ án. Hai chương trình Python nhỏ chỉ chạy trên đồ thị đồ chơi (toy graph).
> **Trạng thái duyệt.** Viết từ đề bài và các bài báo; chủ ghi chú chưa duyệt lại.

## Tổng quan

Project 2 đặt ra một câu hỏi (spec §1):

> *Does knowing who is connected to whom help us classify better than using node features alone?*
> (Biết node nào nối với node nào có giúp phân loại tốt hơn so với chỉ dùng đặc trưng của từng node không?)

Để trả lời, bạn so sánh một bộ phân loại **không dùng đồ thị** (graph-agnostic: một MLP chỉ thấy feature của từng node) với **Graph Convolutional Network** (GCN) dùng thêm các cạnh, trên ba citation graph (đồ thị trích dẫn): Cora, CiteSeer và PubMed. Đồ án xây trên [[vi/Library/artificial-intelligence/multi-layer-perceptron|Bài 6.1 — Perceptron nhiều lớp]]: mỗi layer của GCN chỉ là một layer MLP cộng thêm một phép nhân ma trận.

**Mục tiêu học tập.** Sau ghi chú này bạn có thể:

- mô tả một đồ thị bằng ma trận kề, ma trận feature và vector nhãn, và giải thích bài toán phân loại node theo kiểu transductive;
- tính edge homophily ratio và nói được nó dự báo gì về mức hữu ích của đồ thị;
- viết GCN layer ở dạng theo từng node và dạng ma trận, tính tay $\hat A$ cho một đồ thị nhỏ, và giải thích từng thành phần (self-loop, chuẩn hóa đối xứng);
- giải thích vì sao $\hat A$ phải lưu dạng sparse và ước lượng bộ nhớ của cả hai cách lưu;
- so sánh GCN, GraphSAGE và GAT;
- giải thích over-smoothing bằng vector riêng của $\hat A$, và vì sao đồ thị giúp nhiều nhất khi có ít nhãn;
- đọc classification report, confusion matrix và biểu đồ t-SNE mà không diễn giải quá đà.

## 1. Bài toán (spec §1)

### 1.1 Đồ thị và phân loại node

Một đồ thị $G = (V, E)$ với $n = \lvert V\rvert$ node được mô tả bởi (spec §1.1):

- **ma trận kề** (adjacency matrix) $A \in \{0,1\}^{n \times n}$, với $A_{ij} = 1$ nếu node $i$ và $j$ có cạnh nối;
- **ma trận đặc trưng** (feature matrix) $X \in \mathbb{R}^{n \times d}$, hàng $x_i$ là vector feature của node $i$;
- **vector nhãn** (label vector) $y \in \{1, \dots, C\}^n$, trong đó chỉ nhãn của các node train được dùng để học.

Đồ án dùng thiết lập **transductive**: toàn bộ đồ thị (mọi node, cạnh và feature, kể cả của node validation và test) đều thấy được khi huấn luyện, nhưng chỉ nhãn của node train được đưa vào hàm loss (spec §1.1).

### 1.2 Từ MLP đến GCN

MLP một layer biến đổi từng node độc lập: $h_i' = \sigma(W x_i)$. Một GCN layer trước hết cho mỗi node **thu thập thông tin từ hàng xóm**, rồi mới áp dụng cùng phép biến đổi đó (spec §1.2):

$$
h_i' = \sigma\Big(\sum_{j \in \mathcal N(i) \cup \{i\}} \frac{1}{\sqrt{\tilde d_i \tilde d_j}}\, W h_j\Big),
\qquad \tilde d_i = \lvert \mathcal N(i)\rvert + 1 .
$$

Ở dạng ma trận, với $H^{(0)} = X$:

$$
H^{(\ell+1)} = \sigma\big(\hat A H^{(\ell)} W^{(\ell)}\big), \qquad
\hat A = \tilde D^{-1/2} \tilde A \tilde D^{-1/2}, \qquad
\tilde A = A + I, \qquad
\tilde D_{ii} = \sum_j \tilde A_{ij}.
$$

GCN hai layer của đồ án là

$$
Z = \operatorname{softmax}\Big(\hat A\, \operatorname{ReLU}\big(\hat A X W^{(0)}\big)\, W^{(1)}\Big),
$$

được huấn luyện bằng cách cực tiểu cross-entropy **chỉ trên các node train**:

$$
\mathcal L = -\frac{1}{\lvert V_{\text{train}}\rvert} \sum_{i \in V_{\text{train}}} \log Z_{i, y_i}.
$$

Nếu thay $\hat A$ bằng ma trận đơn vị $I$, GCN trở thành đúng một MLP hai layer: **khác biệt duy nhất giữa hai mô hình là phép nhân với $\hat A$** (spec §1.2). Sau một layer, $h_i'$ phụ thuộc vào $i$ và các hàng xóm trực tiếp; sau hai layer nó phụ thuộc thêm vào hàng xóm của hàng xóm. Xếp chồng $L$ layer cho phép thông tin đi xa $L$ bước (hop) (spec Figure 1).

```mermaid
flowchart LR
    X["X (n × d)<br/>node features"] --> L1["Â X W⁽⁰⁾<br/>mix 1-hop neighbours"]
    L1 --> R["ReLU + dropout<br/>H⁽¹⁾ (n × hidden)"]
    R --> L2["Â H⁽¹⁾ W⁽¹⁾<br/>mix again: 2 hops"]
    L2 --> S["softmax<br/>Z (n × C)"]
    S --> Loss["cross-entropy on<br/>training nodes only"]
```

### 1.3 Các tập dữ liệu

Ba đồ thị đến từ benchmark Planetoid (spec §1.3, tài liệu [2]). Mỗi node là một bài báo khoa học, mỗi cạnh là một quan hệ trích dẫn, feature là vector bag-of-words và nhãn là chủ đề của bài báo. Các bộ dữ liệu gốc có từ trước: Cora và CiteSeer từ Sen et al. (2008), PubMed từ Namata et al. (2012).

| Dataset | Nodes | Features | Classes | Train | Validation | Test |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cora | 2,708 | 1,433 | 7 | 140 | 500 | 1,000 |
| CiteSeer | 3,327 | 3,703 | 6 | 120 | 500 | 1,000 |
| PubMed | 19,717 | 500 | 3 | 60 | 500 | 1,000 |

Split công khai có **20 node có nhãn mỗi lớp** để train. Nhãn validation chỉ dùng để chọn mô hình, nhãn test chỉ dùng cho đánh giá cuối cùng (spec §1.3). Chỉ khoảng 5% số node có nhãn train trên Cora (140 trên 2,708) và 0.3% trên PubMed (60 trên 19,717), nên đây là học **bán giám sát** (semi-supervised).

## 2. Đồ án yêu cầu gì (spec §2–§3)

Mỗi task được làm cho cả ba dataset, bằng Python notebook (spec §2). Mọi accuracy báo cáo đều là **mean ± độ lệch chuẩn qua 10 lần chạy với 10 seed cố định, có ghi rõ**, vì kết quả trên tập train nhỏ như vậy dao động đáng kể giữa các lần chạy (spec §2, "Fair comparison").

| Spec | Task | Lý thuyết trong ghi chú này |
| --- | --- | --- |
| §2.1 | Khám phá đồ thị: kích thước, phân bố bậc, connected component, node cô lập, subgraph 2-hop, edge homophily ratio | §3 |
| §2.2 | Baseline: `MLPClassifier` chỉ trên feature của node train, tune trên validation | §6.3 |
| §2.3 | GCN tự cài: xây và lưu $\hat A$ dạng sparse từ `edge_index`, sanity check trên đồ thị 4 node, train với chọn mô hình theo validation | §4, §5, §6 |
| §2.4 | `GCNConv` cùng cấu hình (giải thích nếu chênh quá 2 điểm phần trăm), thêm một kiến trúc (GAT hoặc GraphSAGE), tune hyperparameter trên validation | §6.4, §7 |
| §2.5 | Experiment 1: độ sâu $L \in \{1,2,4,8,16\}$ và over-smoothing (cosine similarity của output). Experiment 2: $k \in \{1,2,5,10,20\}$ nhãn mỗi lớp, MLP so với GCN | §8, §9 |
| §2.6 | So sánh mọi mô hình trên tập test; classification report, confusion matrix, t-SNE; đồ thị giúp hay hại ở đâu; so sánh giữa các dataset | §10 |

Các quy tắc cần nhớ: **không** sửa các mask chuẩn (§2.1); GCN tự cài không được dùng `torch_geometric.nn` hay thư viện GNN nào khác (§2.3); tập test không được ảnh hưởng tới bất kỳ quyết định tuning nào (§2.4); notebook nộp kèm output và phải chạy được từ trên xuống dưới (§3.1).

## 3. Supplementary — thống kê đồ thị và homophily

### 3.1 Cạnh, bậc và thành phần liên thông

PyTorch Geometric lưu đồ thị vô hướng bằng tensor `edge_index` kích thước `2 × m`, liệt kê **mỗi cạnh theo cả hai chiều**. Vì vậy số cạnh vô hướng là $m/2$ (khi không có self-loop hay cạnh trùng), và bậc trung bình là

$$
\bar d = \frac{1}{n}\sum_i d_i = \frac{2\lvert E\rvert}{n}.
$$

Hãy đếm các cặp không thứ tự $\{i, j\}$ phân biệt (và bỏ self-loop) thay vì chép một con số từ bài báo. File Planetoid gốc liệt kê một số trích dẫn hai lần, hoặc theo cả hai chiều (bài $a$ trích dẫn $b$ và $b$ trích dẫn $a$), và trong PyG chúng gộp thành một cạnh vô hướng duy nhất. Vì thế số cạnh trong bảng dataset của Kipf & Welling hơi cao hơn số bạn tính được từ `edge_index`.

Citation graph có **phân bố bậc đuôi nặng** (heavy-tailed): phần lớn bài báo chỉ có vài liên kết, một số ít được trích dẫn rất nhiều. Trên biểu đồ log–log, phân bố như vậy trông gần như một đường thẳng trên một phần miền giá trị; với trục tuyến tính thì gần như mọi thứ dồn vào cột đầu tiên. Cách giải thích thường gặp là **preferential attachment** (gắn kết ưu tiên): bài báo đã được trích dẫn nhiều thì càng dễ được trích dẫn tiếp (Barabási & Albert, 1999).

Hai điều cần cẩn thận khi mô tả biểu đồ:

- Một đường gần thẳng trên biểu đồ log–log **không chứng minh** được đó là power law; muốn kết luận phải fit và kiểm định đúng cách (Clauset, Shalizi & Newman, 2009). Nói "đuôi nặng" (heavy-tailed) là an toàn.
- Hình dạng phân bố ảnh hưởng đến mô hình. Khi phần lớn node có bậc 1 hoặc 2, phần lớn node chỉ thấy một hai hàng xóm, và GCN kém chính xác hơn rõ rệt trên các node bậc thấp như vậy (Tang et al., 2020; xem §10.3).

Một **thành phần liên thông** (connected component) là tập node lớn nhất mà giữa hai node bất kỳ đều có đường đi. Một **node cô lập** (isolated node) không có cạnh nào. Trong GCN thông tin chỉ đi theo cạnh, nên một node chỉ bị ảnh hưởng bởi các node cùng thành phần, và cách nó tối đa $L$ hop.

> [!note] Supplementary — với node cô lập, GCN chính là MLP
> Với node cô lập $i$, $\tilde d_i = 1$ và phần tử khác 0 duy nhất ở hàng $i$ của $\hat A$ là $\hat A_{ii} = 1$. Do đó mỗi layer tính $h_i' = \sigma(W h_i)$: đúng phép tính của MLP. GCN không "bó tay" với node cô lập; nó quay về dùng feature. Tuy vậy trọng số được huấn luyện chủ yếu trên các node có liên kết, mà representation của chúng là trung bình theo vùng lân cận, nên đầu vào của một node cô lập nằm hơi lệch so với phân bố mà trọng số đã được fit.

**Hình 2-hop.** Đề bài yêu cầu vẽ vùng lân cận 2-hop của một node, tô màu theo nhãn. Vùng đó chính là receptive field (vùng tiếp nhận) của GCN 2 layer (§8.1): toàn bộ những gì mô hình dùng được để phân loại node trung tâm. Màu sắc cho thấy, với riêng node đó, bao nhiêu phần của vùng này cùng nhãn với nó. Một node chỉ là một ví dụ; edge homophily ratio (§3.2) đặt cùng câu hỏi đó cho toàn bộ đồ thị.

### 3.2 Edge homophily

**Homophily** ("ưa người giống mình") là xu hướng các node có liên kết mang cùng nhãn; thuật ngữ này đến từ xã hội học (McPherson et al., 2001). **Edge homophily ratio** (spec §2.1; Zhu et al., 2020) là tỉ lệ cạnh có hai đầu cùng nhãn:

$$
h = \frac{\big\lvert \{(i,j) \in E : y_i = y_j\} \big\rvert}{\lvert E\rvert} \in [0, 1].
$$

Đếm mỗi cạnh vô hướng một lần hay hai lần đều được, miễn là tử số và mẫu số đếm cùng một cách.

Cách đọc:

- $h$ gần 1: hàng xóm gần như luôn cùng nhãn, nên lấy trung bình trên vùng lân cận chủ yếu là gộp **bằng chứng của cùng một lớp**. Nhiễu giảm và đồ thị sẽ có ích.
- $h$ thấp: lấy trung bình sẽ trộn các lớp và có thể **làm nhòe** ranh giới mà riêng feature đã vẽ được; GCN thuần được biết là gặp khó trên các đồ thị **heterophilous** như vậy.
- Một mốc so sánh hữu ích là giá trị kỳ vọng nếu các cạnh được đặt ngẫu nhiên: $\sum_c p_c^2$, với $p_c$ là tỉ lệ node thuộc lớp $c$. Bảy lớp bằng nhau cho $1/7 \approx 0.14$, nên $h$ bằng 0.8 cao hơn hẳn mức ngẫu nhiên.
- **Mất cân bằng lớp làm $h$ cao lên.** Mức ngẫu nhiên cao hơn khi có ít lớp hoặc có một lớp áp đảo: ba lớp bằng nhau cho $1/3 \approx 0.33$. Vì vậy cùng một giá trị $h$ có ý nghĩa yếu hơn trên đồ thị 3 lớp so với đồ thị 7 lớp. Lim et al. (2021) đề xuất một độ đo homophily không phụ thuộc lớp (class-insensitive) vì lý do này; so sánh $h$ với $\sum_c p_c^2$ là phiên bản đơn giản của cùng phép hiệu chỉnh đó.

**Homophily theo lớp** (per-class homophily) là cùng tỉ lệ đó nhưng chỉ tính trên các cạnh xuất phát từ node thuộc lớp $c$, mỗi lớp một giá trị. Một lớp thấp hơn hẳn $h$ chung là lớp mà các bài báo hay trích dẫn chủ đề khác: phép lấy trung bình theo vùng lân cận kéo các node của nó về phía lớp khác, nên đây là chỗ nên xem khi confusion matrix cho thấy lỗi (§10.1).

**Node homophily** $h_i$ là cùng tỉ lệ đó nhưng tính trên các hàng xóm của một node $i$. Nó giúp giải thích từng lỗi cụ thể (§10.3); đây là độ đo mà Pei et al. (2020) sử dụng.

Homophily thấp không tự động khiến GCN thất bại: Ma et al. (2022) chỉ ra rằng GCN vẫn có thể làm tốt khi các node cùng lớp có *tổ hợp* nhãn hàng xóm giống nhau. Các đồ thị Planetoid có homophily cao, nên điều này chỉ quan trọng nếu bạn bị hỏi về heterophily.

## 4. Supplementary — giải thích GCN layer

### 4.1 Vì sao cần self-loop?

Nếu không có $I$, tổng $\sum_{j \in \mathcal N(i)} W h_j$ sẽ **bỏ mất feature của chính node đó**. Thêm $I$ đưa node $i$ vào vùng lân cận của chính nó, nên feature của nó được giữ lại và trộn với feature của hàng xóm. Nó cũng đảm bảo $\tilde d_i \ge 1$, nên phép chuẩn hóa xác định được cả với node cô lập.

### 4.2 Vì sao phải chuẩn hóa, và vì sao chuẩn hóa đối xứng?

Có ba cách tổng hợp hàng xóm thường gặp:

| Cách tổng hợp | Ma trận | Tác dụng |
| --- | --- | --- |
| Tổng | $\tilde A$ | Độ lớn của $h_i'$ tăng theo bậc; qua nhiều layer, node bậc cao bị bùng nổ giá trị. |
| Trung bình (random walk) | $\tilde D^{-1}\tilde A$ | Hàng $i$ có tổng bằng 1: $h_i'$ là trung bình của vùng lân cận. |
| Đối xứng | $\tilde D^{-1/2}\tilde A\tilde D^{-1/2}$ | Trọng số của cạnh $(i,j)$ là $1/\sqrt{\tilde d_i \tilde d_j}$: hàng xóm có nhiều liên kết được tính ít hơn. |

Dạng đối xứng là dạng Kipf & Welling dùng. Nó giữ $\hat A$ **đối xứng**, nên các trị riêng là số thực, và tất cả nằm trong $(-1, 1]$. Do đó nhân $\hat A$ lặp lại nhiều lần không làm giá trị bùng nổ hay triệt tiêu (§8.2). Tổng mỗi hàng của nó **không** bằng 1 (xem ví dụ bên dưới). So với lấy trung bình, nó thu nhỏ các message đến từ hub, vốn mang ít thông tin đặc thù về từng hàng xóm.

> [!example] Supplementary — tính tay $\hat A$
> Xét đồ thị đường $a - b - c$. Có self-loop thì $\tilde d_a = 2$, $\tilde d_b = 3$, $\tilde d_c = 2$, và
> $$
> \tilde A = \begin{pmatrix} 1 & 1 & 0 \\ 1 & 1 & 1 \\ 0 & 1 & 1 \end{pmatrix},
> \qquad
> \hat A_{ij} = \frac{\tilde A_{ij}}{\sqrt{\tilde d_i \tilde d_j}}
> = \begin{pmatrix} \tfrac12 & \tfrac{1}{\sqrt 6} & 0 \\ \tfrac{1}{\sqrt 6} & \tfrac13 & \tfrac{1}{\sqrt 6} \\ 0 & \tfrac{1}{\sqrt 6} & \tfrac12 \end{pmatrix}
> \approx \begin{pmatrix} 0.5000 & 0.4082 & 0 \\ 0.4082 & 0.3333 & 0.4082 \\ 0 & 0.4082 & 0.5000 \end{pmatrix}.
> $$
> Những phép kiểm tra luôn làm được: $\hat A$ đối xứng; đường chéo bằng $1/\tilde d_i$; số 0 trong $\tilde A$ vẫn là 0; tổng các hàng (0.908, 1.150, 0.908) không bằng 1. Vector $(\sqrt 2, \sqrt 3, \sqrt 2) = \tilde D^{1/2}\mathbf 1$ là vector riêng ứng với trị riêng 1: chẳng hạn hàng $a$ cho $\tfrac12\sqrt2 + \tfrac{1}{\sqrt6}\sqrt3 = \tfrac{\sqrt2}{2} + \tfrac{\sqrt2}{2} = \sqrt2$.

Cùng phép tính đó bằng Python, chỉ lưu các phần tử khác 0 (một dictionary với khóa $(i, j)$ đóng vai trò ma trận sparse):

```python
import math

def normalized_adjacency(n, edges):
    """A_hat = D~^{-1/2} (A + I) D~^{-1/2} as a dict {(i, j): value} (sparse)."""
    nbrs = {i: {i} for i in range(n)}          # self-loops: A~ = A + I
    for u, v in edges:                          # undirected: store both directions
        nbrs[u].add(v)
        nbrs[v].add(u)
    deg = {i: len(nbrs[i]) for i in range(n)}   # d~_i = |N(i)| + 1
    return {(i, j): 1 / math.sqrt(deg[i] * deg[j]) for i in range(n) for j in nbrs[i]}

# Path graph a - b - c  (nodes 0, 1, 2)
A_hat = normalized_adjacency(3, [(0, 1), (1, 2)])
for i in range(3):
    print(" ".join(f"{A_hat.get((i, j), 0.0):.4f}" for j in range(3)))
print("row sums:", " ".join(f"{sum(A_hat.get((i, j), 0) for j in range(3)):.4f}" for i in range(3)))
print("nonzeros:", len(A_hat), "of", 3 * 3)
# 0.5000 0.4082 0.0000
# 0.4082 0.3333 0.4082
# 0.0000 0.4082 0.5000
# row sums: 0.9082 1.1498 0.9082
# nonzeros: 7 of 9
```

### 4.3 Công thức đến từ đâu

Kipf & Welling suy ra layer này từ **spectral graph convolution** (tích chập phổ trên đồ thị). Một bộ lọc trên tín hiệu đồ thị $x$ được định nghĩa qua các vector riêng của Laplacian chuẩn hóa $L = I - D^{-1/2} A D^{-1/2}$ (tương tự cơ sở Fourier trên đồ thị). Các bộ lọc như vậy tốn kém, nên họ xấp xỉ bằng đa thức Chebyshev bậc một, giả sử $\lambda_{\max} \approx 2$, và dùng chung một tham số $\theta$:

$$
g_\theta \star x \approx \theta\big(I + D^{-1/2} A D^{-1/2}\big)x.
$$

Ma trận $I + D^{-1/2}AD^{-1/2}$ có trị riêng trong $[0, 2]$, nên xếp chồng nhiều layer có thể làm tín hiệu bùng nổ hoặc tắt hẳn về mặt số học. **Renormalization trick** thay nó bằng $\tilde D^{-1/2}\tilde A\tilde D^{-1/2}$, có trị riêng trong $(-1, 1]$. Tổng quát hóa cho $d$ kênh đầu vào và $F$ bộ lọc, ta được $\hat A X W$ với $W \in \mathbb R^{d \times F}$.

Nhìn theo không gian (spatial), cùng layer đó là **message passing** (truyền thông điệp): mỗi node gửi $W h_j$ tới hàng xóm, mỗi message được nhân trọng số $1/\sqrt{\tilde d_i\tilde d_j}$, các message được cộng lại, rồi qua một hàm phi tuyến. GraphSAGE và GAT (§7) chỉ thay đổi cách đánh trọng số và kết hợp các message.

### 4.4 Tham số và chi phí

Trọng số $W^{(\ell)}$ được **dùng chung cho mọi node**, giống như kernel tích chập dùng chung cho mọi pixel. Vì vậy GCN hai layer có đúng bằng số trọng số của MLP hai layer cùng độ rộng ($d \cdot h + h \cdot C$ cộng bias), bất kể đồ thị lớn cỡ nào. Tính $\hat A (H W)$ tốn $O(\mathrm{nnz}(\hat A)\cdot F)$ khi $\hat A$ là sparse; nhân $HW$ trước rẻ hơn vì $F$ nhỏ hơn $d$.

## 5. Supplementary — lưu $\hat A$ dạng sparse

Một ma trận dense $n \times n$ gồm số thực 32-bit cần $4n^2$ byte. Với PubMed (spec §2.3):

$$
19{,}717^2 = 388{,}760{,}089 \text{ entries} \times 4 \text{ bytes} = 1{,}555{,}040{,}356 \text{ bytes} \approx 1.56 \text{ GB} \;(\approx 1.45 \text{ GiB}).
$$

Gần như toàn bộ các phần tử này bằng 0. Một sparse tensor dạng **COO** (coordinate) như `torch.sparse_coo_tensor` chỉ lưu các phần tử khác 0: mỗi phần tử gồm hai chỉ số (hàng, cột) và một giá trị. Với chỉ số 64-bit và giá trị 32-bit, mỗi phần tử khác 0 tốn $8 + 8 + 4 = 20$ byte, và

$$
\mathrm{nnz}(\hat A) = 2\lvert E\rvert + n
$$

(cả hai chiều của mỗi cạnh, cộng một self-loop cho mỗi node, giả sử không có cạnh trùng). Với đồ thị vài chục nghìn cạnh, con số này chỉ vài megabyte thay vì vài gigabyte. Thời gian cũng quan trọng như bộ nhớ: phép nhân dense tốn $O(n^2 F)$, phép nhân sparse tốn $O(\mathrm{nnz}\cdot F)$.

Khi xây $\hat A$ từ `edge_index`, cần để ý **cạnh trùng** và **self-loop có sẵn**: cả hai đều làm thay đổi bậc, kéo theo mọi trọng số. Một sanity check trên đồ thị nhỏ tính tay (đề yêu cầu đồ thị 4 node) sẽ bắt được những lỗi này.

## 6. Supplementary — huấn luyện và đánh giá công bằng

### 6.1 Cấu hình tham chiếu

Kipf & Welling huấn luyện GCN hai layer với 16 hidden unit, dropout 0.5, learning rate 0.01, weight decay (L2) $5 \times 10^{-4}$, optimizer Adam và tối đa 200 epoch; đề bài khuyến nghị cùng điểm xuất phát này (spec §2.3). Các chi tiết của bản cài đặt gốc có ảnh hưởng tới kết quả:

- **Dropout** áp dụng lên đầu vào của mỗi layer, chỉ khi train.
- **Weight decay** chỉ áp dụng cho layer đầu tiên.
- Trọng số khởi tạo theo **Glorot (Xavier)**.
- Dừng sớm nếu validation loss không cải thiện trong 10 epoch.
- Feature bag-of-words được **chuẩn hóa theo hàng** (mỗi hàng có tổng bằng 1).

Với thiết lập này, bài báo báo cáo test accuracy 81.5% (Cora), 70.3% (CiteSeer) và 79.0% (PubMed) trên split công khai.

### 6.2 Vì sao cần 10 seed?

Với 20 nhãn mỗi lớp, chỉ cần khởi tạo trọng số hay mẫu dropout khác đi là test accuracy có thể lệch một điểm phần trăm hoặc hơn. Một lần chạy không phân biệt được cải thiện thật với may mắn. Báo cáo **mean ± độ lệch chuẩn qua các seed cố định** giúp kết quả so sánh được và tái lập được. Hãy đặt seed cho mọi nguồn ngẫu nhiên (Python, NumPy, PyTorch), và ghi rõ độ lệch chuẩn là bản tổng thể ($\div n$) hay bản mẫu ($\div (n-1)$).

### 6.3 Chọn mô hình mà không đụng đến tập test

Tập validation (500 node) dùng cho mọi quyết định: hyperparameter, epoch dừng, mô hình nào được báo cáo. Tập test (1,000 node) chỉ được đánh giá **một lần** cho cấu hình đã chọn. Xem test accuracy trong lúc tune sẽ biến tập test thành tập validation thứ hai và làm con số báo cáo lạc quan hơn thực tế.

> [!note] Supplementary — một cái bẫy với `MLPClassifier`
> `sklearn.neural_network.MLPClassifier(early_stopping=True)` giữ lại một phần (`validation_fraction`, mặc định 10%) **của dữ liệu train** làm tập validation riêng. Với 140 node train, việc này lấy mất khoảng 14 node. Chọn hyperparameter trên validation mask chính thức sẽ tránh được điều này. Tham số điều chuẩn `alpha` là phạt L2, tương ứng với weight decay.

### 6.4 Tự cài đặt so với layer của thư viện

`torch_geometric.nn.GCNConv` cài đặt cùng công thức: thêm self-loop, chuẩn hóa đối xứng, rồi nhân với trọng số học được và cộng bias. Khi hai bản cài đặt của "cùng một" mô hình chênh nhau vài điểm, nguyên nhân thường gặp là khác biệt về **khởi tạo** (Glorot so với mặc định của PyTorch cho `nn.Linear`), **chỗ cộng bias** (trước hay sau khi lan truyền), **chỗ áp dụng dropout**, **tham số nào bị weight decay**, **chuẩn hóa feature**, và **cạnh trùng hoặc self-loop** trong $\hat A$. So sánh hai mô hình với cùng seed và kiểm tra lần lượt từng điểm trên thường giải thích được khoảng chênh.

## 7. Supplementary — các kiến trúc GNN khác

**GraphSAGE** (Hamilton et al., 2017) tách representation của chính node khỏi phần tổng hợp từ hàng xóm:

$$
h_{\mathcal N(i)} = \operatorname{AGG}\big(\{h_j : j \in \mathcal N(i)\}\big), \qquad
h_i' = \sigma\big(W \cdot [\,h_i \,\Vert\, h_{\mathcal N(i)}\,]\big),
$$

trong đó $\Vert$ là phép nối vector (concatenation) và AGG là mean, LSTM hoặc max-pool. Phương pháp gốc **lấy mẫu** một số hàng xóm cố định cho mỗi node, giúp giới hạn chi phí trên đồ thị lớn, và được thiết kế cho thiết lập **inductive** (có node hoặc đồ thị mới lúc test). `SAGEConv` của PyTorch Geometric với mean aggregation tính $W_1 h_i + W_2 \cdot \operatorname{mean}_{j \in \mathcal N(i)} h_j$ trên mọi hàng xóm.

**GAT** (Veličković et al., 2018) học mức quan trọng của từng hàng xóm thay vì cố định nó theo bậc:

$$
e_{ij} = \operatorname{LeakyReLU}\big(\mathbf a^\top [\,W h_i \,\Vert\, W h_j\,]\big), \qquad
\alpha_{ij} = \frac{\exp(e_{ij})}{\sum_{k \in \mathcal N(i)\cup\{i\}} \exp(e_{ik})}, \qquad
h_i' = \sigma\Big(\sum_{j \in \mathcal N(i)\cup\{i\}} \alpha_{ij} W h_j\Big).
$$

Nhiều **attention head** chạy song song; output của chúng được nối lại ở các hidden layer, và được lấy trung bình (hoặc chỉ dùng một head) ở output layer. Mô hình Cora trong bài báo dùng 8 head, mỗi head 8 feature, và dropout 0.6, tức điều chuẩn mạnh hơn GCN vì attention thêm tham số.

| | GCN | GraphSAGE | GAT |
| --- | --- | --- | --- |
| Trọng số hàng xóm | cố định: $1/\sqrt{\tilde d_i\tilde d_j}$ | cố định: mean (hoặc pool học được) | học được: $\alpha_{ij}$ |
| Feature của chính node | trộn vào qua self-loop | giữ riêng (nối vector / trọng số riêng) | trộn vào qua self-loop |
| Thiết kế cho | transductive, toàn đồ thị | inductive, lấy mẫu hàng xóm | cả hai |
| Chi phí thêm | không | lấy mẫu, hai ma trận trọng số | attention trên mỗi cạnh và mỗi head |

Trên citation graph homophilous với ít nhãn, ba mô hình thường chỉ cách nhau vài điểm. Mô hình nào thắng phụ thuộc vào tuning và dataset; đó chính là điều phần so sánh của đồ án đo lường.

## 8. Supplementary — độ sâu và over-smoothing

### 8.1 Vùng tiếp nhận (receptive field)

Với $L$ layer, output của node $i$ phụ thuộc vào mọi node trong phạm vi $L$ hop (spec Figure 1). Trong citation graph có tính small-world, số node trong phạm vi $L$ hop tăng rất nhanh, nên với $L$ vừa phải mỗi node đã "nhìn thấy" một phần lớn thành phần liên thông của nó.

### 8.2 Vì sao GCN sâu làm các node trông giống nhau

Tạm bỏ qua trọng số và hàm phi tuyến, để mỗi layer chỉ là một phép nhân với $\hat A$. Vì $\hat A$ đối xứng với trị riêng trong $(-1, 1]$, ta viết $\hat A = \sum_k \lambda_k u_k u_k^\top$. Khi đó

$$
\hat A^{L} X = \sum_k \lambda_k^{L}\, u_k u_k^\top X .
$$

Trên đồ thị **liên thông**, trị riêng lớn nhất $\lambda_1 = 1$ là trị riêng đơn, có vector riêng $u_1 \propto \tilde D^{1/2}\mathbf 1$ (thành phần thứ $i$ là $\sqrt{\tilde d_i}$), và mọi trị riêng khác có $\lvert\lambda_k\rvert < 1$. Khi $L$ tăng, mọi số hạng trừ số hạng đầu đều tiến về 0:

$$
\hat A^{L} X \;\longrightarrow\; u_1 u_1^\top X, \qquad \text{so row } i \;\to\; \sqrt{\tilde d_i}\cdot c \text{ for one shared vector } c .
$$

Mọi hàng trở nên **song song**: chúng chỉ khác nhau về độ dài, theo $\sqrt{\tilde d_i}$, và cosine similarity giữa hai node bất kỳ tiến về 1. Feature của một node bị rửa trôi bởi phép lấy trung bình trên cả thành phần liên thông, và bộ phân loại không còn tách được các lớp. Đó là **over-smoothing**. Li, Han & Wu (2018) chỉ ra rằng một GCN layer là một dạng **Laplacian smoothing** (làm trơn Laplacian): làm trơn một chút thì có lợi (hàng xóm cùng lớp có representation giống nhau), làm trơn quá nhiều thì mọi node không còn phân biệt được.

Khi có nhiều thành phần liên thông, giới hạn được tính riêng cho từng thành phần, nên các node ở thành phần khác nhau (chẳng hạn một node cô lập) không bị trộn vào nhau. Trọng số học được và ReLU làm thay đổi con số cụ thể nhưng không đổi xu hướng; trong thực tế, test accuracy thường đạt đỉnh ở hai hoặc ba layer rồi giảm, trong khi cosine similarity trung bình của output tăng lên. GCN sâu cũng khó tối ưu hơn (nhiều tham số hơn, vanishing gradient), góp phần làm accuracy giảm.

> [!example] Supplementary — over-smoothing trên đồ thị đồ chơi
> Hai tam giác $\{0,1,2\}$ (lớp A) và $\{3,4,5\}$ (lớp B), nối với nhau bằng cạnh $2 - 3$. Sáu trong bảy cạnh nằm trong cùng một lớp, nên $h = 6/7 \approx 0.857$. Mỗi node có feature 2 chiều, hướng gần theo trục của lớp mình. Chương trình nhân $\hat A$ lặp lại và in cosine similarity của hai node cùng lớp, hai node khác lớp, và trung bình trên mọi cặp.

```python
import math

def normalized_adjacency(n, edges):
    nbrs = {i: {i} for i in range(n)}
    for u, v in edges:
        nbrs[u].add(v)
        nbrs[v].add(u)
    deg = {i: len(nbrs[i]) for i in range(n)}
    return nbrs, {(i, j): 1 / math.sqrt(deg[i] * deg[j]) for i in range(n) for j in nbrs[i]}

def propagate(nbrs, A_hat, H):
    """One multiplication A_hat @ H, using only the stored nonzeros."""
    return [[sum(A_hat[i, j] * H[j][f] for j in nbrs[i]) for f in range(len(H[0]))]
            for i in range(len(H))]

def cosine(u, v):
    dot = sum(a * b for a, b in zip(u, v))
    return dot / (math.sqrt(sum(a * a for a in u)) * math.sqrt(sum(b * b for b in v)))

# Two triangles {0,1,2} (class A) and {3,4,5} (class B) joined by the edge 2-3.
edges = [(0, 1), (1, 2), (0, 2), (3, 4), (4, 5), (3, 5), (2, 3)]
labels = [0, 0, 0, 1, 1, 1]
h = sum(labels[u] == labels[v] for u, v in edges) / len(edges)
print(f"edge homophily h = {h:.3f}")

nbrs, A_hat = normalized_adjacency(6, edges)
H = [[1.0, 0.1], [0.9, 0.0], [1.0, 0.2], [0.1, 1.0], [0.0, 0.9], [0.2, 1.0]]  # 2-D features
for k in range(0, 65):
    if k in (0, 1, 2, 4, 8, 16, 32, 64):
        pairs = [(i, j) for i in range(6) for j in range(i + 1, 6)]
        avg = sum(cosine(H[i], H[j]) for i, j in pairs) / len(pairs)
        print(f"k={k:2d}  same class {cosine(H[0], H[1]):.3f}  different class {cosine(H[0], H[5]):.3f}  all pairs {avg:.3f}")
    H = propagate(nbrs, A_hat, H)
# edge homophily h = 0.857
# k= 0  same class 0.995  different class 0.293  all pairs 0.513
# k= 1  same class 1.000  different class 0.200  all pairs 0.612
# k= 2  same class 1.000  different class 0.356  all pairs 0.682
# k= 4  same class 1.000  different class 0.585  all pairs 0.800
# k= 8  same class 1.000  different class 0.854  all pairs 0.931
# k=16  same class 1.000  different class 0.986  all pairs 0.993
# k=32  same class 1.000  different class 1.000  all pairs 1.000
# k=64  same class 1.000  different class 1.000  all pairs 1.000
```

> [!note] Supplementary — đọc kết quả
> Một bước làm trơn là **có lợi**: hai node lớp A trở nên trùng hướng (0.995 → 1.000), còn hai node khác lớp lại *tách xa nhau hơn* (0.293 → 0.200), vì nhiễu của mỗi node được lấy trung bình với hàng xóm cùng lớp. Từ bước thứ hai trở đi, thông tin rò qua cạnh cầu nối và các lớp bắt đầu hòa vào nhau; tới 32 bước thì mọi node cùng một hướng và không bộ phân loại nào tách được A với B. Đây là xu hướng mà Experiment 1 đo trên đồ thị thật, ở đó một mẫu 10,000 cặp ngẫu nhiên thay cho "mọi cặp" (spec §2.5).

Các cách khắc phục phổ biến, nằm ngoài phạm vi đồ án: residual hoặc skip connection, jumping-knowledge network kết hợp mọi layer, các layer chuẩn hóa như PairNorm, và các cơ chế lan truyền giữ lại một phần feature gốc ở mỗi bước (APPNP).

## 9. Supplementary — vì sao đồ thị quan trọng nhất khi có ít nhãn

Với $k$ node có nhãn mỗi lớp, MLP phải học một luật quyết định $d$ chiều chỉ từ $kC$ điểm: 7 điểm trong 1,433 chiều khi $k = 1$ trên Cora. Nó overfit nặng, và các node không nhãn không đóng góp gì.

GCN cũng chỉ fit loss trên $kC$ node, nhưng representation của mỗi node có nhãn được tính từ vùng lân cận 2-hop của nó, và gradient đi tới trọng số thông qua feature của tất cả các hàng xóm đó. Ngược lại, một node test không nhãn được phân loại từ representation lấy trung bình hàng xóm của nó. Khi có homophily, việc này hoạt động giống **label propagation** (lan truyền nhãn): nhãn trên thực tế lan sang các node gần đó cùng lớp. Càng ít nhãn, tỉ lệ node mà MLP không có thông tin gì nhưng đồ thị vẫn chạm tới được càng lớn, nên khoảng cách giữa GCN và MLP thường **lớn nhất khi $k$ nhỏ** và thu hẹp khi $k$ tăng, lúc MLP đã thấy đủ ví dụ để học chỉ từ feature.

Với các tập train được lấy mẫu lại, node có nhãn chỉ được chọn từ các node nằm ngoài validation mask và test mask, để validation và test giống hệt nhau với mọi $k$ (spec §2.5). Việc lấy mẫu lại là thêm một nguồn ngẫu nhiên; cố định seed cho mỗi lần chạy giữ cho phép so sánh công bằng.

## 10. Supplementary — diễn giải kết quả đánh giá

### 10.1 Classification report và confusion matrix

`sklearn.metrics.classification_report` cho mỗi lớp: **precision** (trong các node được dự đoán là $c$, bao nhiêu thật sự là $c$), **recall** (trong các node thuộc $c$, bao nhiêu được tìm ra), trung bình điều hòa của chúng là **F1**, và **support** (số node thật sự thuộc lớp). **Macro average** coi mọi lớp ngang nhau và làm lộ ra các lớp nhỏ yếu; **weighted average** đánh trọng số theo support và gần với accuracy.

Trong `sklearn.metrics.confusion_matrix`, hàng là lớp **thật**, cột là lớp **dự đoán**. Đường chéo chứa các dự đoán đúng; một ô ngoài đường chéo $(a, b)$ lớn nghĩa là lớp $a$ hay bị nhầm thành $b$. Trong citation graph, những nhầm lẫn này thường xảy ra giữa các chủ đề nghiên cứu gần nhau, vốn dùng chung từ vựng và cũng trích dẫn lẫn nhau.

### 10.2 Biểu đồ t-SNE

t-SNE ánh xạ các vector nhiều chiều xuống 2 chiều sao cho **các điểm gần nhau vẫn gần nhau**. Nó hữu ích để xem các lớp có tạo thành cụm tách biệt không; dễ gây hiểu lầm nếu đọc quá sát nghĩa:

- khoảng cách **giữa** các cụm và **kích thước** của một cụm gần như không mang ý nghĩa;
- hình ảnh phụ thuộc vào perplexity và random seed (cố định `random_state`);
- chạy chậm với hàng chục nghìn điểm (hãy lấy mẫu, chẳng hạn các node test).

Output layer đầu tiên của GCN thường cho các cụm lớp chặt hơn và tách biệt hơn so với hidden layer của MLP, vì phép lấy trung bình theo vùng lân cận đã kéo các node cùng lớp lại gần nhau. Các vùng chồng lấn chỉ ra những lớp mà confusion matrix hay nhầm lẫn.

### 10.3 Đồ thị giúp hay hại với những node nào?

Accuracy lấy trung bình trên mọi node test che mất việc khác biệt đến từ đâu. Chia các node test thành nhóm và so accuracy của MLP với GCN theo từng nhóm (sau đánh giá cuối cùng, để không quyết định nào dựa trên nó) cho thấy cơ chế:

- **Theo bậc.** Node bậc thấp nhận ít thông tin từ vùng lân cận, nên GCN cải thiện ít hơn trên chúng; node cô lập hành xử như MLP (§3.1). Node bậc cao được lợi nhiều nhất từ phép lấy trung bình, trừ khi vùng lân cận của chúng bị trộn lẫn.
- **Theo node homophily $h_i$.** Node có hàng xóm phần lớn cùng nhãn được lợi; node có hàng xóm phần lớn mang nhãn *khác* bị kéo về phía lớp sai, nên trên chúng GCN có thể **tệ hơn** MLP.
- **Theo lớp.** Lớp có các node chủ yếu liên kết bên trong lớp được lợi nhiều nhất; lớp nhỏ được một lớp lớn hơn trích dẫn nhiều có thể bị lớp lớn "nuốt" mất.

### 10.4 So sánh giữa các dataset

Mức cải thiện của GCN so với MLP trên một dataset được kỳ vọng tăng theo **homophily ratio** (lấy trung bình chỉ có ích khi hàng xóm đồng thuận) và lớn hơn khi **tỉ lệ có nhãn** thấp hơn (đồ thị bù cho nhãn bị thiếu). Mức độ giàu thông tin của feature cũng quan trọng: nếu riêng feature đã tách các lớp tốt, đồ thị còn ít thứ để bổ sung. Đề bài yêu cầu đúng mối liên hệ này giữa mức cải thiện, homophily và số node có nhãn (spec §2.6).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **"GCN dùng nhãn test vì nó thấy node test."** Nó dùng **feature và cạnh** của node test, điều được phép trong thiết lập transductive; **nhãn** test không bao giờ vào hàm loss.
- **"GCN có nhiều tham số hơn MLP."** Không, nếu cùng độ rộng: trọng số dùng chung cho mọi node và $\hat A$ cố định, không học. Khác biệt nằm ở phép lan truyền, không phải số tham số.
- **"$\hat A$ lấy trung bình các hàng xóm."** Chỉ gần đúng: chuẩn hóa đối xứng cho các hàng có tổng khác 1. Chuẩn hóa theo hàng $\tilde D^{-1}\tilde A$ mới là trung bình thật sự.
- **"Nhiều layer thì thấy nhiều ngữ cảnh hơn, nên càng sâu càng tốt."** Nhiều hop hơn cũng nghĩa là làm trơn nhiều hơn; accuracy thường giảm sau hai hoặc ba layer (over-smoothing).
- **"Số cạnh trong `edge_index` = số cạnh vô hướng."** PyG liệt kê mỗi cạnh vô hướng hai lần.
- **"Edge homophily 0.8 nghĩa là accuracy 80%."** Nó mô tả đồ thị, không phải mô hình; nó cho biết có thể tin vào phép lấy trung bình theo vùng lân cận đến mức nào.
- **"Một đường thẳng trên biểu đồ log–log chứng minh power law."** Nhiều nhất chỉ là gợi ý; hãy nói "đuôi nặng" trừ khi bạn đã fit và kiểm định một phân bố.
- **"Cùng một $h$ có ý nghĩa như nhau trên mọi dataset."** Hãy so với mức ngẫu nhiên $\sum_c p_c^2$, vốn cao hơn khi có ít lớp hoặc các lớp không cân bằng.
- **"GCN không phân loại được node cô lập."** Được: nhờ self-loop, nó tính hàm MLP trên feature của node đó.
- **Validation và test.** Mọi lựa chọn (hyperparameter, dừng sớm, mô hình) dùng validation; test chỉ dùng một lần.
- **Một lần chạy và mean ± std.** Với 20 nhãn mỗi lớp, một lần chạy có thể gây hiểu lầm; hãy so sánh trung bình qua cùng bộ seed cố định.

## Tóm tắt

- Phân loại node trên đồ thị là dự đoán nhãn của các node chưa có nhãn từ feature, cạnh và một ít nhãn; trong thiết lập transductive mọi feature và cạnh đều thấy được, nhưng chỉ nhãn train vào hàm loss.
- Một GCN layer là $\sigma(\hat A H W)$ với $\hat A = \tilde D^{-1/2}(A + I)\tilde D^{-1/2}$. Thay $\hat A$ bằng $I$ thì được MLP, nên so sánh hai mô hình tách riêng được giá trị của đồ thị.
- Self-loop giữ feature của chính node; chuẩn hóa đối xứng giữ trị riêng của $\hat A$ trong $(-1, 1]$ và giảm trọng số của hub.
- $\hat A$ phải là sparse: ma trận dense của PubMed tốn khoảng 1.56 GB ở float32, còn bản sparse chỉ có $2\lvert E\rvert + n$ phần tử khác 0.
- Edge homophily cao dự báo rằng lấy trung bình theo vùng lân cận sẽ có ích; vùng lân cận heterophilous là nơi đồ thị có thể gây hại.
- Lan truyền lặp lại đẩy mọi representation về vector riêng chủ đạo của $\hat A$ (over-smoothing), nên accuracy giảm và cosine similarity tăng theo độ sâu.
- Đồ thị giúp nhiều nhất khi khan hiếm nhãn, vì nó cho các hàng xóm chưa có nhãn bù vào phần nhãn còn thiếu.
- GraphSAGE tách thông tin của chính node và của hàng xóm, và lấy mẫu hàng xóm; GAT học trọng số hàng xóm bằng attention.

## Câu hỏi ôn tập

1. Vì sao phân loại node trên split Planetoid được gọi là transductive và semi-supervised?
2. Tính $\hat A$ cho đồ thị hình sao với tâm $c$ và ba lá $\ell_1, \ell_2, \ell_3$.
3. Điều gì xảy ra với GCN layer nếu quên self-loop? Nếu quên chuẩn hóa?
4. Chứng minh rằng GCN tính đúng hàm MLP trên một node cô lập.
5. Một $\hat A$ dense float32 với $n = 10{,}000$ cần bao nhiêu byte? $\hat A$ sparse có bao nhiêu phần tử khác 0 với đồ thị 30,000 cạnh vô hướng, không có cạnh trùng?
6. Một đồ thị có ba lớp bằng nhau và edge homophily 0.35. Bạn kỳ vọng gì ở GCN so với MLP?
7. Giải thích over-smoothing bằng vector riêng của $\hat A$. Vì sao giới hạn phụ thuộc vào $\sqrt{\tilde d_i}$?
8. Vì sao khoảng cách GCN–MLP có thể lớn hơn khi $k = 1$ nhãn mỗi lớp so với $k = 20$?
9. Nêu ba chi tiết cài đặt có thể làm GCN tự cài khác với `GCNConv`.
10. Trọng số hàng xóm của GAT khác của GCN thế nào?
11. Vì sao không nên in test accuracy trong lúc tune hyperparameter?
12. Trên biểu đồ t-SNE, hai cụm lớp nằm cách xa nhau. Bạn kết luận được gì, và không kết luận được gì?
13. Vì sao số cạnh vô hướng bạn tính từ PyG có thể khác số trong bảng dataset của một bài báo?
14. Hai đồ thị cùng có $h = 0.75$. Một đồ thị có hai lớp bằng nhau, đồ thị kia có sáu. Trên đồ thị nào cấu trúc mang nhiều thông tin về nhãn hơn?

> [!question]- Đáp án ngắn
> 1. Mọi node, cạnh và feature (kể cả node test) đều được dùng khi train — transductive — trong khi chỉ một tập con nhỏ có nhãn (20 mỗi lớp) tạo ra loss, phần còn lại không có nhãn — semi-supervised.
> 2. $\tilde d_c = 4$, $\tilde d_{\ell} = 2$. Đường chéo: $\hat A_{cc} = 1/4$, $\hat A_{\ell\ell} = 1/2$. Ngoài đường chéo: $\hat A_{c\ell} = \hat A_{\ell c} = 1/\sqrt{8} \approx 0.354$; các phần tử lá–lá bằng 0.
> 3. Không có self-loop thì node bỏ qua feature của chính nó (và node cô lập có hàng toàn 0, phép chia cho 0 trong $D^{-1/2}$). Không chuẩn hóa thì độ lớn output tăng theo bậc và bùng nổ qua các layer.
> 4. Hàng $i$ của $\hat A$ chỉ có $\hat A_{ii} = 1/\sqrt{1\cdot1} = 1$, nên $(\hat A H W)_i = h_i W$ và mỗi layer là $\sigma(h_i W)$.
> 5. $4 \times 10^8$ byte = 400 MB. $2 \times 30{,}000 + 10{,}000 = 70{,}000$ phần tử khác 0.
> 6. Cạnh ngẫu nhiên cho $3 \times (1/3)^2 = 0.33$, nên 0.35 chỉ nhỉnh hơn mức ngẫu nhiên: lấy trung bình theo vùng lân cận trộn các lớp và GCN thuần có thể không hơn, thậm chí thua, MLP.
> 7. $\hat A^L = \sum_k \lambda_k^L u_k u_k^\top$; mọi $\lvert\lambda_k\rvert < 1$ trừ $\lambda_1 = 1$, nên chỉ còn $u_1 u_1^\top X$; $u_1 \propto \tilde D^{1/2}\mathbf 1$, do đó hàng $i$ tiến về $\sqrt{\tilde d_i}$ nhân một vector chung và mọi hàng trở nên song song.
> 8. Khi $k = 1$, MLP chỉ có $C$ ví dụ trong không gian rất nhiều chiều nên tổng quát hóa kém; GCN vẫn hưởng lợi từ feature của mọi node gần mỗi node có nhãn. Khi $k = 20$, MLP có nhiều ví dụ hơn nên đồ thị bổ sung tương đối ít hơn.
> 9. Ba trong số: khởi tạo trọng số, bias trước/sau lan truyền, vị trí dropout, weight decay trên mọi layer hay chỉ layer đầu, chuẩn hóa feature, cạnh trùng hoặc self-loop trong $\hat A$.
> 10. GCN cố định chúng theo bậc ($1/\sqrt{\tilde d_i\tilde d_j}$); GAT học chúng cho từng cạnh từ feature bằng attention và softmax trên vùng lân cận.
> 11. Mọi quyết định đưa ra sau khi thấy test accuracy đều fit vào tập test, nên test accuracy báo cáo trở thành ước lượng lạc quan.
> 12. Rằng các lớp tách biệt tốt về mặt cục bộ trong representation. Không thể kết luận chúng "khác nhau hơn" so với các cụm gần nhau, cũng không suy ra gì từ kích thước cụm; t-SNE không bảo toàn khoảng cách toàn cục.
> 13. File gốc chứa các trích dẫn lặp lại và trích dẫn hai chiều; PyG gộp mỗi cặp thành một cạnh vô hướng (và lưu nó theo cả hai chiều). Hãy đếm các cặp không thứ tự phân biệt, không tính self-loop.
> 14. Mức ngẫu nhiên là $2 \times (1/2)^2 = 0.5$ và $6 \times (1/6)^2 \approx 0.17$. $h$ bằng 0.75 chỉ cao hơn mức ngẫu nhiên 0.25 trên đồ thị thứ nhất nhưng khoảng 0.58 trên đồ thị thứ hai, nên đồ thị sáu lớp mang nhiều thông tin hơn hẳn.

## Tài liệu tham khảo

- Đề bài đồ án: `Graph neural networks project 2 (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (tài liệu môn học riêng tư, không công bố).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §5 (chủ đề graph neural network) (riêng tư).
- T. N. Kipf and M. Welling, "Semi-supervised classification with graph convolutional networks," *ICLR*, 2017 (spec ref. [1]).
- Z. Yang, W. W. Cohen and R. Salakhutdinov, "Revisiting semi-supervised learning with graph embeddings," *ICML*, 2016 (spec ref. [2]; các dataset Planetoid và split).
- P. Veličković, G. Cucurull, A. Casanova, A. Romero, P. Liò and Y. Bengio, "Graph attention networks," *ICLR*, 2018 (spec ref. [3]).
- W. L. Hamilton, R. Ying and J. Leskovec, "Inductive representation learning on large graphs," *NeurIPS*, 2017 (spec ref. [4]).
- Q. Li, Z. Han and X.-M. Wu, "Deeper insights into graph convolutional networks for semi-supervised learning," *AAAI*, 2018 (GCN như Laplacian smoothing; over-smoothing).
- P. Sen, G. Namata, M. Bilgic, L. Getoor, B. Gallagher and T. Eliassi-Rad, "Collective classification in network data," *AI Magazine* 29(3), 2008 (nguồn gốc Cora và CiteSeer).
- G. Namata, B. London, L. Getoor and B. Huang, "Query-driven active surveying for collective classification," *Workshop on Mining and Learning with Graphs (MLG)*, 2012 (nguồn gốc PubMed).
- M. McPherson, L. Smith-Lovin and J. M. Cook, "Birds of a feather: homophily in social networks," *Annual Review of Sociology* 27, 2001.
- A.-L. Barabási and R. Albert, "Emergence of scaling in random networks," *Science* 286(5439), 1999.
- A. Clauset, C. R. Shalizi and M. E. J. Newman, "Power-law distributions in empirical data," *SIAM Review* 51(4), 2009.
- X. Tang et al., "Investigating and mitigating degree-related biases in graph convolutional networks," *CIKM*, 2020.
- J. Zhu, Y. Yan, L. Zhao, M. Heimann, L. Akoglu and D. Koutra, "Beyond homophily in graph neural networks: current limitations and effective designs," *NeurIPS*, 2020 (edge homophily ratio).
- H. Pei, B. Wei, K. C.-C. Chang, Y. Lei and B. Yang, "Geom-GCN: geometric graph convolutional networks," *ICLR*, 2020 (node homophily).
- D. Lim et al., "Large scale learning on non-homophilous graphs: new benchmarks and strong simple methods," *NeurIPS*, 2021 (homophily không phụ thuộc lớp).
- Y. Ma, X. Liu, N. Shah and J. Tang, "Is homophily a necessity for graph neural networks?," *ICLR*, 2022.
- L. van der Maaten and G. Hinton, "Visualizing data using t-SNE," *Journal of Machine Learning Research* 9, 2008.
- Tài liệu PyTorch Geometric: `torch_geometric.datasets.Planetoid`, `torch_geometric.nn.GCNConv`, `SAGEConv`, `GATConv`.

Kiến thức nền: [[vi/Library/artificial-intelligence/multi-layer-perceptron|Bài 6.1 — Perceptron nhiều lớp]] · Đồ án: [[vi/Library/artificial-intelligence/project-theory/index|Đồ án Artificial Intelligence Foundations]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]]
