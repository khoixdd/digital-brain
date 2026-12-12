---
title: Bài 6.1 — Perceptron nhiều lớp (Multi-Layer Perceptron)
note_id: artificial-intelligence-multi-layer-perceptron
lang: vi
type: article
order: 61
sources:
  - Lecture6-P1-MLP (local teaching source) (slides 1–57)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §4, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., §19.6.2, §19.6.4, §21.1; Negnevitsky, Artificial Intelligence: A Guide to Intelligent Systems, Chapter 6"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 718d3949a91f
tags:
  - artificial-intelligence
  - machine-learning
  - neural-network
  - perceptron
  - backpropagation
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `Lecture6-P1-MLP (local teaching source)`. **(S12)** = slide 12. Nhiều slide là hình vẽ (sơ đồ mạng, đường cong học, mặt lỗi); ở đây chúng được mô tả bằng lời hoặc vẽ lại.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, ví dụ số và code không có trên slide.
> **Quy ước dấu.** Slide dùng lẫn hai quy ước tương đương cho sai số: $e = Y - Y_d$ đi với "$w \leftarrow w - \Delta w$" (S15, S25–S34), và quy ước của giáo trình $e = Y_d - Y$ đi với "$w \leftarrow w + \Delta w$" (các bảng ở S16 và S35, và quy tắc momentum ở S47). Ghi chú này giữ nguyên công thức của slide và chỉ ra chỗ quy ước thay đổi.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Cây quyết định ([[vi/Library/artificial-intelligence/id3-decision-tree|Bài 5.2]]) chia không gian đầu vào bằng các câu hỏi có/không đơn giản. **Mạng nơ-ron** học những hàm mượt và linh hoạt hơn bằng cách kết hợp nhiều đơn vị đơn giản, mỗi đơn vị tính tổng có trọng số của đầu vào rồi áp một hàm kích hoạt; những gì mạng biết được lưu trong các **trọng số**. Bài này bắt đầu với một **perceptron** đơn, cho thấy nó học được gì (AND, OR) và không học được gì (XOR), rồi xếp chồng các đơn vị thành **perceptron nhiều lớp (MLP)** học được XOR, và dẫn ra **lan truyền ngược (back-propagation)**, quy trình dùng quy tắc chuỗi để tính cần đổi mỗi trọng số thế nào cho sai số giảm. Bài kết thúc với các cạm bẫy của gradient descent và các mẹo tăng tốc huấn luyện. Đề thi yêu cầu tính đầu ra của perceptron và một bước cập nhật theo luật học, giải thích vì sao XOR cần lớp ẩn, và thực hiện tay một lượt truyền xuôi và một bước lan truyền ngược.

Bài này hoàn thành chuẩn đầu ra G2.5 của đề cương, "minh họa cây quyết định ID3 và multi-layer perceptron trên các bộ dữ liệu cho trước" (đề cương §4, §5); Bài 5.2 đã trình bày ID3. Bài giảng có bốn phần:

1. **Mạng nơ-ron nhân tạo (artificial neural network)** (S3–S11): động lực sinh học và các khái niệm nơ-ron, trọng số, lớp.
2. **Perceptron** (S12–S19): một nơ-ron với bộ giới hạn cứng (hard limiter), quy tắc học của nó, và lý do nó học được AND và OR nhưng không học được XOR.
3. **Perceptron nhiều lớp (MLP)** và **lan truyền ngược (back-propagation)** (S20–S38): xếp các nơ-ron sigmoid thành lớp và dùng quy tắc dây chuyền (chain rule) để suy ra gradient của hàm lỗi.
4. **Hạ gradient (gradient descent)** và các cách **tăng tốc việc học** (S39–S52): cực tiểu cục bộ, vùng bằng phẳng và điểm yên ngựa; tanh, momentum và tốc độ học thích nghi.

Ba câu đố trên một mạng 3-2-3 nhỏ khép lại bài giảng (S53–S55).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- đối chiếu các bộ phận của nơ-ron sinh học với nơ-ron nhân tạo và giải thích các trọng số lưu giữ điều gì;
- tính đầu ra của perceptron, áp dụng quy tắc học perceptron, và giải thích vì sao một perceptron đơn không học được XOR;
- thực hiện một lượt lan truyền tiến (forward pass) qua một MLP dùng các đơn vị sigmoid;
- suy ra và áp dụng các cập nhật lan truyền ngược $\delta_k = (a_k - t_k)\,g_k'(z_k)$, $\delta_j = g_j'(z_j)\sum_k \delta_k w_{jk}$ và $\partial E/\partial w = \delta \cdot a$;
- giải thích giới hạn của hạ gradient và cách tanh, momentum và tốc độ học thích nghi giúp tăng tốc huấn luyện.

**Lộ trình.**

1. Mạng nơ-ron nhân tạo và phép so sánh với sinh học (§1).
2. Perceptron: đầu ra, luật học, khả tách tuyến tính (§2).
3. Perceptron nhiều lớp và lượt truyền xuôi (§3).
4. Lan truyền ngược (§4).
5. Lan truyền ngược trong thực tế: epoch, ví dụ XOR (§5).
6. Gradient descent và các cạm bẫy (§6).
7. Tăng tốc học: tanh, momentum, tốc độ học thích ứng (§7).
8. Các quiz trên mạng 3-2-3 (§8).
9. Code Python (§9, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/artificial-intelligence/machine-learning-basics|Bài 5.1]] (học có giám sát). Bạn cần tổng có trọng số, đạo hàm và quy tắc chuỗi; $e^x$ cho hàm sigmoid.

## 1. Mạng nơ-ron nhân tạo

**Mô hình sinh học** (S3). Mạng nơ-ron sinh học là một mô hình suy luận dựa trên bộ não người:

- Nó có khoảng **86 tỉ nơ-ron**. Ước tính số kết nối ở người trưởng thành dao động từ **100 đến 500 nghìn tỉ**.
- Nó là một hệ xử lý thông tin rất phức tạp, phi tuyến và song song.
- **Học qua kinh nghiệm** là đặc trưng cốt lõi. Nhờ **tính khả biến (plasticity)**, các kết nối dẫn tới "câu trả lời đúng" được tăng cường, còn các kết nối dẫn tới "câu trả lời sai" bị suy yếu.

**Mạng nơ-ron nhân tạo (ANN)** (S4) mô phỏng mạng sinh học trên máy tính. Chúng giống **cơ chế học, không giống kiến trúc** của mạng sinh học. Các mạng hiện đại rất lớn: Megatron-Turing NLG có 530 tỉ tham số và GPT-3 có 175 tỉ (S4).

**Kiến trúc** (S5). Một ANN có nhiều nơ-ron được sắp thành **một hệ thống phân cấp các lớp**: lớp đầu vào, các lớp giữa (lớp ẩn) và lớp đầu ra. Mỗi nơ-ron là một **đơn vị xử lý thông tin cơ bản**. ANN cải thiện hiệu năng nhờ kinh nghiệm và khả năng tổng quát hóa. Slide 6 cho các ứng dụng: dự báo chuỗi thời gian, phát hiện tế bào trong ảnh hiển vi, dịch tiếng nói và phát hiện đối tượng trong cảnh đường phố.

**Nơ-ron và tín hiệu** (S7). Mỗi nơ-ron nhận nhiều tín hiệu vào qua các kết nối và tạo ra **nhiều nhất một tín hiệu ra**. Mỗi kết nối có một **trọng số** $w_i$ thể hiện độ mạnh của đầu vào đó. Nơ-ron cộng các đầu vào đã nhân trọng số ($\Sigma$) rồi đưa tổng qua một **hàm kích hoạt (activation function)** $f$. **Tập trọng số là bộ nhớ dài hạn của ANN**, và việc học là điều chỉnh các trọng số lặp đi lặp lại.

| Nơ-ron sinh học (S8) | Nơ-ron nhân tạo |
| --- | --- |
| Soma (thân tế bào) | Nơ-ron |
| Dendrite (sợi nhánh) | Đầu vào |
| Axon (sợi trục) | Đầu ra |
| Synapse (khớp thần kinh) | Trọng số |

Slide 9–10 cho một biểu đồ các loại mạng (perceptron, mạng truyền thẳng, RBF, RNN, LSTM, GRU, autoencoder, mạng Hopfield và máy Boltzmann, mạng tích chập và mạng sinh đối nghịch, cùng các loại khác; nguồn: The Asimov Institute).

**Cách xây dựng một ANN** (S11):

1. Quyết định **kiến trúc mạng**: dùng bao nhiêu nơ-ron và nối chúng với nhau như thế nào.
2. Chọn **thuật toán học**: có giám sát, bán giám sát, không giám sát hoặc học tăng cường.
3. **Huấn luyện** mạng: quyết định cách khởi tạo trọng số và cách cập nhật chúng từ các ví dụ huấn luyện.

## 2. Perceptron

**Mô hình** (S13). **Perceptron** (Frank Rosenblatt, 1958) có **một nơ-ron duy nhất** với các trọng số khớp thần kinh điều chỉnh được và một **bộ giới hạn cứng**. Trong trường hợp hai đầu vào, $x_1, x_2$ được nhân với trọng số $w_1, w_2$ và cộng lại bởi một **bộ tổ hợp tuyến tính (linear combiner)**. Tổng được so sánh với một **ngưỡng (threshold)** $\theta$, và bộ giới hạn cứng cho ra $Y$.

```mermaid
flowchart LR
  X1["x1"] -->|w1| S(("Σ"))
  X2["x2"] -->|w2| S
  B["bias b = −θ"] --> S
  S --> L["hard limiter (step)"] --> Y["Y"]
```

**Biên quyết định** (S14). Perceptron chia không gian đầu vào $n$ chiều thành **hai vùng quyết định** bằng một **siêu phẳng (hyperplane)** xác định bởi hàm tách tuyến tính
$$y = \sum_{i=1}^{n} w_i x_i - \theta$$
Bias là $b = -\theta$. Với hai đầu vào, biên là đường thẳng $w_1x_1 + w_2x_2 - \theta = 0$, tách lớp $A_1$ khỏi lớp $A_2$. Với ba đầu vào, biên là mặt phẳng $w_1x_1 + w_2x_2 + w_3x_3 - \theta = 0$.

**Quy tắc học perceptron** (S15):

1. **Khởi tạo.** Gán cho các trọng số $w_1, \ldots, w_n$ và bias $b$ những giá trị ngẫu nhiên nhỏ, thường trong $[-0.5, 0.5]$. Bias được xem như trọng số $w_0$ trên một đầu vào hằng bằng 1.
2. **Kích hoạt.** Ở lần lặp $p$, đưa vào ví dụ thứ $p$, với các đầu vào $x_1(p), \ldots, x_n(p)$ và đầu ra mong muốn $Y_d(p)$, rồi tính đầu ra thực tế
$$Y(p) = \sigma\Big(\sum_{i=1}^{n} w_i(p)\,x_i(p) + (1)\,b\Big), \qquad \sigma(x) = \begin{cases} 1 & \text{if } x \ge 0 \\ 0 & \text{if } x < 0 \end{cases}$$
trong đó $\sigma$ là hàm kích hoạt bậc thang (step).
3. **Huấn luyện trọng số.** Cập nhật $w_i(p+1) = w_i(p) - \Delta w_i(p)$, trong đó **quy tắc delta (delta rule)** cho lượng hiệu chỉnh
$$\Delta w_i(p) = \eta \cdot x_i(p) \cdot e(p), \qquad e(p) = Y(p) - Y_d(p),$$
và $\eta$ là **tốc độ học (learning rate)** ($0 < \eta < 1$).
4. **Lặp.** Tăng $p$ thêm một, quay lại Bước 2, và lặp lại đến khi hội tụ.

**Học hàm AND** (S16). Một perceptron một lớp học được AND và OR. Slide 16 huấn luyện AND với trọng số ban đầu $w_1 = 0.3$, $w_2 = -0.1$, bias $b = -0.2$ (giữ cố định) và $\eta = 0.1$. Tính lại theo quy tắc ở S15, các trọng số ở cuối mỗi epoch là:

| Epoch | $w_1$ | $w_2$ | Số ví dụ phân loại sai |
| --- | --- | --- | --- |
| 1 | 0.3 | 0.0 | 2 |
| 2 | 0.2 | 0.0 | 1 |
| 3 | 0.2 | 0.1 | 2 |
| 4 | 0.1 | 0.1 | 1 |
| 5 | 0.1 | 0.1 | 0 |

Ở epoch 5 mọi ví dụ đều được phân loại đúng, nên việc học đã **hội tụ**: $Y = \text{step}(0.1x_1 + 0.1x_2 - 0.2)$ chỉ bằng 1 với $(1, 1)$.

> [!example]- Bổ sung — epoch đầu tiên từng bước
> Bắt đầu từ $w = (0.3, -0.1)$, $b = -0.2$, $\eta = 0.1$.
>
> | $x_1$ | $x_2$ | $Y_d$ | tổng có trọng số + $b$ | $Y$ | $e = Y - Y_d$ | $w$ mới |
> | --- | --- | --- | --- | --- | --- | --- |
> | 0 | 0 | 0 | $-0.2$ | 0 | 0 | $(0.3, -0.1)$ |
> | 0 | 1 | 0 | $-0.3$ | 0 | 0 | $(0.3, -0.1)$ |
> | 1 | 0 | 0 | $0.1$ | 1 | $+1$ | $(0.2, -0.1)$ |
> | 1 | 1 | 1 | $-0.1$ | 0 | $-1$ | $(0.3, 0.0)$ |
>
> Bảng trên slide in cột sai số theo dấu của giáo trình ($e = Y_d - Y$), nên dấu của nó ngược với bảng này. Các trọng số thì giống hệt, vì giáo trình cộng $\eta x e$ còn S15 trừ đi.

**XOR** (S17). Perceptron **không thể** được huấn luyện để tính Exclusive-OR. Trên mặt phẳng $(x_1, x_2)$, AND và OR mỗi hàm đều tách được bằng một đường thẳng, nhưng không có đường thẳng nào tách được $(0,1), (1,0)$ khỏi $(0,0), (1,1)$ của XOR. Tổng quát, perceptron chỉ phân loại được các mẫu **tách được tuyến tính (linearly separable)**, bất kể dùng hàm kích hoạt nào (Shynk, 1990; Shynk và Bershad, 1992).

**Một ví dụ: có đi xem triển lãm không** (S18). Giả sử bạn đang cân nhắc có đi xem một triển lãm công nghệ cao hay không. Ba đầu vào nhị phân có ảnh hưởng:

- $x_1$: thời tiết tốt;
- $x_2$: bạn của bạn muốn đi cùng;
- $x_3$: triển lãm gần phương tiện công cộng (bạn không có ô tô).

Các trọng số là $w_1 = 6$, $w_2 = 2$, $w_3 = 2$: thời tiết quan trọng hơn nhiều so với người bạn hay phương tiện công cộng.

- Với $b = -5$, quyết định **chỉ phụ thuộc vào thời tiết**: $6 - 5 \ge 0$, nhưng ngay cả $2 + 2 - 5 < 0$.
- Với $b = -3$, bạn đi **mỗi khi thời tiết tốt, hoặc khi triển lãm gần phương tiện công cộng và bạn của bạn muốn đi**: $2 + 2 - 3 \ge 0$, nhưng $2 - 3 < 0$.

**Câu đố 03: Perceptron** (S19). Một mạng nhận các đầu vào nhị phân $x_1, x_2$ và có ba nơ-ron bậc thang:

- **A** nhận $x_1$ và $x_2$ với trọng số 1 và 1, và có bias $-1.5$.
- **B** nhận $x_1$ và $x_2$ với trọng số 1 và 1, và có bias $-0.5$.
- **C** nhận đầu ra của A với trọng số $-1$ và đầu ra của B với trọng số 1, và có bias $-0.5$. C cho ra đầu ra của mạng.

Đầu ra của A, B và C với mỗi $(x_1, x_2)$ là gì?

> [!example]- Bổ sung — lời giải
> | $x_1$ | $x_2$ | A = step$(x_1 + x_2 - 1.5)$ | B = step$(x_1 + x_2 - 0.5)$ | C = step$(-A + B - 0.5)$ |
> | --- | --- | --- | --- | --- |
> | 0 | 0 | 0 | 0 | 0 |
> | 0 | 1 | 0 | 1 | 1 |
> | 1 | 0 | 0 | 1 | 1 |
> | 1 | 1 | 1 | 1 | 0 |
>
> - A tính AND.
> - B tính OR.
> - C kích hoạt khi B bật và A tắt, nên C tính **XOR**.
>
> Một lớp ẩn gồm hai perceptron giải được bài toán mà một perceptron đơn không giải được (S17). Đây chính là động lực cho perceptron nhiều lớp.

> [!question]- Tự kiểm tra — perceptron
> - Một perceptron với trọng số (0,3; 0,2), ngưỡng θ = 0,4 và hàm kích hoạt bậc thang: đầu ra với (1, 0) và (1, 1) là gì? Nó có thể là hàm nào? *0,3 − 0,4 < 0 → 0; 0,5 − 0,4 > 0 → 1; phù hợp với AND (S13–S17).*
> - Áp dụng luật perceptron $\Delta w_i = \eta x_i e$ với η = 0,1, đầu vào (1, 1), mong muốn 1, thực tế 0. *e = 1 − 0 = 1, nên Δw = (0,1; 0,1) (S15–S16).*
> - Vì sao không perceptron đơn nào học được XOR? *Nó chỉ vẽ một đường thẳng (siêu phẳng), và các điểm dương và âm của XOR không khả tách tuyến tính; hàm kích hoạt không quan trọng (S17–S19).*

## 3. Perceptron nhiều lớp

**Cấu trúc** (S21). **Perceptron nhiều lớp** là một **mạng truyền thẳng (feedforward) kết nối đầy đủ** có **ít nhất ba lớp**: lớp đầu vào, một hoặc nhiều lớp ẩn và lớp đầu ra. Ý tưởng là ánh xạ đầu vào tới một giá trị đích bằng **một chuỗi các phép biến đổi phi tuyến**.

**Lan truyền ngược** (S22). Đây là thuật toán học cho MLP. Việc huấn luyện xen kẽ hai lượt:

- các **tín hiệu đầu vào** được lan truyền **tiến**, từng lớp một;
- các **tín hiệu lỗi** được lan truyền **ngược**, từ lớp đầu ra về lớp đầu vào.

**Ký hiệu** (S23–S24). Phần suy dẫn dùng một MLP có một lớp ẩn:

| Ký hiệu | Ý nghĩa |
| --- | --- |
| $a_i$ | đầu ra của nút $i$ ở lớp đầu vào |
| $z_j$ | giá trị vào của nút $j$ ở lớp $h$ (tổng có trọng số) |
| $g_j$ | hàm kích hoạt của nút $j$, áp lên $z_j$ |
| $a_j = g_j(z_j)$ | đầu ra của nút $j$ ở lớp $h$ |
| $b_j$ | bias (độ dời) của đơn vị $j$ ở lớp $h$ |
| $w_{ij}$ | trọng số từ nút $i$ ở lớp $h-1$ tới nút $j$ ở lớp $h$ |
| $t_k$ | giá trị đích của nút đầu ra $k$ |

Các chỉ số $i$, $j$ và $k$ lần lượt chạy trên lớp đầu vào, lớp ẩn và lớp đầu ra. Toàn bộ lượt lan truyền tiến là
$$a_k = g_k\Big(b_k + \sum_j g_j\big(b_j + \sum_i a_i w_{ij}\big)\, w_{jk}\Big)$$

## 4. Lan truyền ngược

**Hàm lỗi** (S25). Huấn luyện là tìm các tham số $\theta = \{\mathbf{W}, \mathbf{b}\}$ làm cực tiểu lỗi. Lỗi thường là **tổng bình phương sai số** giữa giá trị đích và đầu ra của mạng:
$$E = \frac{1}{2}\sum_{k=1}^{l} (a_k - t_k)^2$$
Ở đây $l$ là số chiều của giá trị đích cho một quan sát. Bài toán được giải bằng **hạ gradient**, đòi hỏi tính $\partial E / \partial \theta$ cho mọi tham số.

**Trọng số lớp đầu ra** (S26–S28). Áp dụng quy tắc dây chuyền. Giá trị đích $t_k$ không phụ thuộc $w_{jk}$, và $a_k = g_k(z_k)$:
$$\frac{\partial E}{\partial w_{jk}} = (a_k - t_k)\frac{\partial a_k}{\partial w_{jk}} = (a_k - t_k)\, g_k'(z_k) \frac{\partial z_k}{\partial w_{jk}}$$
Vì $z_k = b_k + \sum_j g_j(z_j)\, w_{jk}$, ta có $\partial z_k / \partial w_{jk} = g_j(z_j) = a_j$. Do đó
$$\frac{\partial E}{\partial w_{jk}} = (a_k - t_k)\, g_k'(z_k)\, a_j$$
Ba thừa số là:

- hiệu giữa đầu ra của mạng và giá trị đích;
- đạo hàm của hàm kích hoạt tại $z_k$;
- đầu ra của nút ẩn $j$ đưa vào nút đầu ra $k$.

Hàm kích hoạt thông dụng là **sigmoid** (S27):
$$g(z) = \frac{1}{1 + e^{-z}}, \qquad g'(z) = g(z)\big(1 - g(z)\big)$$

Định nghĩa **tín hiệu lỗi** sau khi lan truyền ngược qua hàm kích hoạt đầu ra (S28):
$$\delta_k = (a_k - t_k)\, g_k'(z_k)$$
Khi đó $\partial E / \partial w_{jk} = \delta_k a_j$, và cập nhật hạ gradient với tốc độ học $\eta$ là
$$w_{jk} \leftarrow w_{jk} - \eta\, \delta_k a_j = w_{jk} - \eta\, (a_k - t_k)\, g_k(z_k)\big(1 - g_k(z_k)\big)\, a_j$$

**Bias lớp đầu ra** (S29). Vì $\partial z_k / \partial b_k = 1$,
$$\frac{\partial E}{\partial b_k} = (a_k - t_k)\, g_k'(z_k)\,(1) = \delta_k, \qquad b_k \leftarrow b_k - \eta\, \delta_k$$
Bias là trọng số trên một kích hoạt luôn bằng 1. Do đó gradient của nó chỉ phụ thuộc vào lỗi, không phụ thuộc vào tín hiệu truyền tiến.

**Trọng số lớp ẩn** (S30–S33). Lúc này một trọng số $w_{ij}$ ảnh hưởng tới **mọi** đầu ra, nên tổng theo $k$ vẫn còn:
$$\frac{\partial E}{\partial w_{ij}} = \sum_k (a_k - t_k)\, g_k'(z_k)\, \frac{\partial z_k}{\partial w_{ij}}$$
Khai triển $z_k = b_k + \sum_j g_j\big(b_j + \sum_i a_i w_{ij}\big) w_{jk}$ và áp dụng quy tắc dây chuyền một lần nữa:
$$\frac{\partial z_k}{\partial w_{ij}} = w_{jk}\, g_j'(z_j)\, a_i$$
Từ đó
$$\frac{\partial E}{\partial w_{ij}} = \sum_k \delta_k\, w_{jk}\, g_j'(z_j)\, a_i$$
Định nghĩa tín hiệu lỗi tại nút ẩn $j$ (S32):
$$\delta_j = g_j'(z_j) \sum_k \delta_k w_{jk}$$
Khi đó
$$\frac{\partial E}{\partial w_{ij}} = \delta_j a_i, \qquad w_{ij} \leftarrow w_{ij} - \eta\, \delta_j a_i$$
Với sigmoid, cập nhật đầy đủ cho lớp ẩn là
$$w_{ij} \leftarrow w_{ij} - \eta \sum_k (a_k - t_k)\, g_k(z_k)\big(1 - g_k(z_k)\big)\, w_{jk}\; g_j(z_j)\big(1 - g_j(z_j)\big)\, a_i$$
(S33).

Quy luật chung (S32): để có gradient trọng số ở một lớp $l$ bất kỳ, tính tín hiệu lỗi lan truyền ngược $\delta$ đến lớp $l$ từ các lớp phía sau, rồi nhân nó với tín hiệu truyền tiến từ lớp $l-1$.

**Bias lớp ẩn** (S34). Theo cùng các bước, với $\partial z_k / \partial b_j = w_{jk}\, g_j'(z_j)\,(1)$:
$$\frac{\partial E}{\partial b_j} = g_j'(z_j)\sum_k \delta_k w_{jk} = \delta_j, \qquad b_j \leftarrow b_j - \eta\, \delta_j$$

```text
BACK-PROPAGATION for one training example (x, t), one hidden layer, sigmoid units
  forward:  z_j = b_j + sum_i a_i w_ij ;  a_j = g(z_j)        for each hidden node j
            z_k = b_k + sum_j a_j w_jk ;  a_k = g(z_k)        for each output node k
  backward: delta_k = (a_k - t_k) a_k (1 - a_k)               for each output node k
            delta_j = a_j (1 - a_j) sum_k delta_k w_jk        for each hidden node j
  update:   w_jk <- w_jk - eta delta_k a_j ;  b_k <- b_k - eta delta_k
            w_ij <- w_ij - eta delta_j a_i ;  b_j <- b_j - eta delta_j
```

> [!note] Bổ sung — vì sao tính $\delta_j$ trước khi đổi $w_{jk}$
> $\delta_j$ dùng các trọng số đầu ra $w_{jk}$. Phép suy dẫn lấy đạo hàm của một hàm lỗi $E$ tại một điểm trong không gian trọng số, nên mọi $\delta$ phải dùng trọng số **cũ**. Hãy tính tất cả các delta trước, rồi mới áp dụng mọi cập nhật. Cập nhật $w_{jk}$ trước khi tính $\delta_j$ là trộn hai điểm khác nhau và không còn là gradient nữa.

## 5. Lan truyền ngược trong thực tế

**XOR bằng lan truyền ngược** (S35). Một mạng có hai đầu vào, hai nơ-ron ẩn (3 và 4) và một nơ-ron đầu ra (5) học hàm XOR. Mỗi nơ-ron có một ngưỡng $\theta$ trên một đầu vào hằng bằng $-1$. Việc huấn luyện mất **224 epoch, tức 896 lần lặp** ($224 \times 4$ ví dụ).

| $x_1$ | $x_2$ | Mong muốn $y_d$ | Thực tế $y_5$ | Sai số $e$ |
| --- | --- | --- | --- | --- |
| 1 | 1 | 0 | 0.0155 | −0.0155 |
| 0 | 1 | 1 | 0.9849 | 0.0151 |
| 1 | 0 | 1 | 0.9849 | 0.0151 |
| 0 | 0 | 0 | 0.0175 | −0.0175 |

Tổng bình phương sai số cuối cùng là 0.0010. (Ở đây $e = y_d - y_5$, theo quy ước của giáo trình.)

**Hội tụ** (S36). Khi **tổng bình phương sai số (SSE)** trên một lượt đi qua toàn bộ tập huấn luyện **đủ nhỏ**, mạng được xem là đã **hội tụ**. Đường cong học của XOR giảm từ khoảng 1 xuống mục tiêu $10^{-3}$ trong 224 epoch. Nó gần như nằm ngang trong khoảng 100 epoch đầu, rồi giảm nhanh.

**Nơ-ron sigmoid so với perceptron** (S37). Sigmoid là một phiên bản làm trơn của hàm bậc thang. Nơ-ron sigmoid phản ánh tốt hơn thực tế là **thay đổi nhỏ ở trọng số và bias chỉ gây ra thay đổi nhỏ ở đầu ra**. Chính điều đó làm cho việc học dựa trên gradient khả thi.

**Nhận xét về lan truyền ngược** (S38):

- Các trọng số và ngưỡng khởi tạo ngẫu nhiên khác nhau dẫn tới **các lời giải khác nhau**: trọng số cuối cùng khác nhau và số lần lặp khác nhau, dù bài toán luôn được giải.
- Lan truyền ngược **không phải** là mô phỏng cách học của não: nơ-ron sinh học không làm việc ngược chiều để điều chỉnh các khớp thần kinh.
- Huấn luyện **chậm** vì khối lượng tính toán lớn. Các cải tiến được đề xuất bởi Caudill (1991), Jacobs (1988) và Stubbs (1990).

> [!example]- Bổ sung — một bước lan truyền ngược tính tay
> Lấy mạng 3-2-3 của các câu đố (Mục 8): các đơn vị sigmoid, bias bằng 0, đầu vào $x = (1, 2, 3)$ và giá trị đích $t = (1, 1, 1)$.
>
> **Lan truyền tiến.**
> - Lớp ẩn: $z_{H1} = -2 + 4 - 6 = -4$, nên $y_1 = 0.0180$; $z_{H2} = 1 + 2 - 3 = 0$, nên $y_2 = 0.5$.
> - Lớp đầu ra: $z = (-1.732, -0.591, 0.3054)$, nên đầu ra là $(0.1503, 0.3564, 0.5758)$ và $E = 0.6581$.
>
> **Delta đầu ra.** $\delta_k = (a_k - t_k)\, a_k (1 - a_k) = (-0.1085, -0.1476, -0.1036)$.
>
> **Delta ẩn của $H_2$.**
> $$\delta_{H2} = 0.5 \times 0.5 \times \big[(-0.1085)(-3.5) + (-0.1476)(-1.2) + (-0.1036)(0.6)\big] = 0.25 \times 0.4947 = 0.1237$$
> Tương tự, $\delta_{H1} = -0.0038$.
>
> **Hai cập nhật với $\eta = 0.5$.**
> - Trọng số từ $H_2$ tới $I_3$ có gradient $\delta_{I3}\, y_2 = -0.0518$, nên thành $0.6 + 0.0259 = 0.6259$.
> - Trọng số từ $x_3$ tới $H_2$ có gradient $\delta_{H2}\, x_3 = 0.3711$, nên thành $-1.0 - 0.1856 = -1.1856$.
>
> Mọi đầu ra đều thấp hơn giá trị đích, nên mọi delta đầu ra đều âm. Do đó các trọng số đi ra từ một kích hoạt ẩn dương sẽ tăng lên, đẩy các đầu ra lên.

> [!question]- Tự kiểm tra — lan truyền ngược
> - Với sigmoid $g(z) = 1/(1 + e^{-z})$, $g'(z)$ là gì, và giá trị tại z = 0? *$g'(z) = g(z)(1 - g(z))$; 0,5 × 0,5 = 0,25 (S25–S34).*
> - Một đơn vị đầu ra có kích hoạt 0,8 và mục tiêu 1. Tính $\delta_k = (a_k - t_k)\,g'(z_k)$. *(0,8 − 1) × 0,8 × 0,2 = −0,032.*
> - Nếu đơn vị ẩn nối tới nó có kích hoạt 0,5, ∂E/∂w của trọng số đó là bao nhiêu, và w dịch theo hướng nào với $w \leftarrow w - \eta\,\partial E/\partial w$? *−0,032 × 0,5 = −0,016; w tăng, đẩy đầu ra về phía mục tiêu (S25–S34).*
> - Delta của một đơn vị ẩn được tính thế nào khi không có mục tiêu? *$\delta_j = g'(z_j) \sum_k \delta_k w_{jk}$: các delta đầu ra được gửi ngược qua các trọng số (S32).*

## 6. Hạ gradient

**Ý tưởng** (S40). Bắt đầu từ một điểm được cho là gần lời giải, rồi dùng một thuật toán lặp để tiến dần tới điểm có $f'(x) = 0$.

**Trong MLP** (S41–S42). Xét hai tham số $w_1, w_2$ và **mặt lỗi (error surface)** $f(\theta)$ trên chúng:

1. Chọn ngẫu nhiên một điểm xuất phát $\theta^0$.
2. Tính gradient âm $-\nabla f(\theta^0)$, trong đó $\nabla f(\theta^0) = \big(\partial f(\theta^0)/\partial w_1,\; \partial f(\theta^0)/\partial w_2\big)^T$.
3. Nhân với tốc độ học rồi di chuyển: $\theta^1 = \theta^0 - \eta \nabla f(\theta^0)$.
4. Lặp lại từ $\theta^1$, $\theta^2$, … cho đến khi tới một cực tiểu.

**Tính tối ưu** (S43–S44):

- Hạ gradient **không bao giờ đảm bảo cực tiểu toàn cục**. Các điểm xuất phát $\theta^0$ khác nhau dẫn tới các cực tiểu khác nhau, do đó cho kết quả khác nhau (S43).
- Nó **rất chậm ở vùng bằng phẳng (plateau)**, nơi $\nabla f(\theta) \approx 0$.
- Nó **bị kẹt ở điểm yên ngựa (saddle point)** hoặc **cực tiểu cục bộ**, nơi $\nabla f(\theta) = 0$ (S44).

> [!note] Bổ sung — hạ gradient trong giáo trình
> Russell & Norvig trình bày cùng phép cập nhật, $w_i \leftarrow w_i - \alpha\, \partial \textit{Loss}(\mathbf{w}) / \partial w_i$, ở §19.6.2 với $\alpha$ là tốc độ học (slide dùng $\eta$). Cập nhật sau từng ví dụ, như các lần lặp trên slide, là **hạ gradient ngẫu nhiên (stochastic gradient descent)**; cập nhật sau một lượt đầy đủ qua tập huấn luyện là hạ gradient theo lô (batch). Ví dụ XOR đếm cả hai: 224 epoch (số lượt) = 896 lần lặp (số lần cập nhật theo từng ví dụ).

## 7. Tăng tốc việc học của MLP

**1. Dùng tanh thay cho sigmoid** (S46). Hàm tang hyperbolic được dùng để mô hình hóa hàm dạng sigmoid:
$$Y^{\tanh} = \frac{2a}{1 + e^{-bX}} - a, \qquad a = 1.716,\; b = 0.667 \quad \text{(Guyon, 1991)}$$
Slide đặt câu hỏi: vì sao tanh tốt hơn sigmoid trong MLP?

> [!warning] Đính chính ở slide 46 và câu hỏi về tanh
> **Đính chính.** S46 in mẫu số là $1 - e^{-bX}$. Biểu thức đó không xác định tại $X = 0$ và không có dạng sigmoid. Mẫu số đúng là $1 + e^{-bX}$: khi đó $Y(0) = 0$ và $Y \to \pm a$ khi $X \to \pm\infty$. Thực ra $\frac{2a}{1 + e^{-bX}} - a = a \tanh(bX/2)$. Đồ thị ở S46 vẽ hàm $\tanh$ chuẩn với miền giá trị $(-1, 1)$, không phải phiên bản đã co giãn với miền $(-1.716, 1.716)$.
>
> **Bổ sung — trả lời câu hỏi "vì sao tanh".** Đầu ra của tanh **có tâm tại 0** (miền $(-a, a)$), còn đầu ra của sigmoid luôn dương. Khi mọi đầu vào của lớp kế tiếp đều dương, mọi trọng số đi vào cùng một nơ-ron nhận gradient cùng dấu, nên các trọng số phải đi zíc zắc tới lời giải. Tanh cũng có độ dốc lớn hơn gần 0: $\tanh'(0) = 1$ so với $g'(0) = 0.25$ của sigmoid. Cả hai hiệu ứng đều có xu hướng làm huấn luyện nhanh hơn.

**2. Quy tắc delta tổng quát, có momentum** (S47–S48). Quy tắc delta được thêm một số hạng **quán tính (momentum)** (Rumelhart et al., 1986):
$$\Delta w_{jk}(p) = \beta \cdot \Delta w_{jk}(p-1) + \eta \cdot y_j(p) \cdot \delta_k(p)$$
Ở đây $\Delta w_{jk}$ là lượng hiệu chỉnh áp lên $w_{jk}$, và $\beta = 0.95$ là **hằng số momentum** ($0 \le \beta \le 1$). Giống một quả bóng lăn xuống dốc, mỗi bước di chuyển kết hợp gradient âm với bước di chuyển trước đó (S48). Momentum có thể đưa trọng số vượt qua vùng bằng phẳng và các gò nhỏ nơi gradient bằng 0. Nó vẫn **không đảm bảo** tới được cực tiểu toàn cục, "nhưng cho chút hy vọng" (S48).

> [!note] Bổ sung — dấu trong quy tắc momentum
> S47 theo quy ước của giáo trình: $\delta_k = y_k(1 - y_k)(t_k - y_k)$ và $w \leftarrow w + \Delta w$. Với $\delta_k = (a_k - t_k)g'(z_k)$ của chính slide ở S28, quy tắc trên trở thành $\Delta w_{jk}(p) = \beta\, \Delta w_{jk}(p-1) - \eta\, a_j \delta_k$, vẫn áp dụng dưới dạng $w_{jk} \leftarrow w_{jk} + \Delta w_{jk}(p)$. Cả hai dạng mô tả cùng một bước di chuyển.

**3. Tốc độ học thích nghi** (S49). Điều chỉnh $\eta$ trong quá trình huấn luyện:

- $\eta$ **nhỏ** cho thay đổi trọng số nhỏ và đường cong học trơn.
- $\eta$ **lớn** tăng tốc huấn luyện với thay đổi lớn hơn, nhưng có thể làm việc học mất ổn định và dao động.

Hai heuristic:

- Nếu dấu đại số của độ thay đổi SSE **giữ nguyên** qua nhiều epoch liên tiếp, **tăng** $\eta$.
- Nếu nó **đổi dấu luân phiên** qua nhiều epoch liên tiếp, **giảm** $\eta$.

Đây là một trong những cách tăng tốc hiệu quả nhất.

**Hiệu quả trên XOR** (S36, S50–S52):

| Phương pháp | Số epoch để đạt SSE $10^{-3}$ |
| --- | --- |
| Lan truyền ngược thuần (S36) | 224 |
| Chỉ momentum (S50) | 126 |
| Chỉ $\eta$ thích nghi (S51) | 103 |
| $\eta$ thích nghi và momentum (S52) | 85 |

Với tốc độ học thích nghi (S51, S52), đường cong tốc độ học ban đầu tăng đều khi lỗi thay đổi theo một chiều. Sau đó nó giảm đột ngột khi lỗi bắt đầu dao động, và tiếp tục được điều chỉnh ở mức thấp hơn cho đến khi hội tụ.

> [!question]- Tự kiểm tra — huấn luyện
> - Epoch và iteration khác nhau thế nào? *Một epoch là một lượt qua mọi ví dụ huấn luyện; một iteration là một lần cập nhật trọng số (S35).*
> - Nêu ba chỗ gradient descent có thể bị kẹt hay chậm. *Cực tiểu cục bộ, điểm yên ngựa, vùng phẳng; kết quả còn phụ thuộc trọng số khởi tạo (S40–S44).*
> - Những mẹo nào đã tăng tốc huấn luyện XOR trên slide? *Hàm kích hoạt tanh, momentum và tốc độ học thích ứng: 224 epoch giảm còn 126, 103 và 85 (S45–S52).*

## 8. Các câu đố trên mạng 3-2-3

Cả ba câu đố dùng mạng ở S53–S54:

- ba đầu vào $x_1, x_2, x_3$;
- hai đơn vị ẩn sigmoid $H_1, H_2$ với đầu ra $y_1, y_2$;
- ba đơn vị đầu ra sigmoid $I_1, I_2, I_3$ với đầu ra $z_1, z_2, z_3$;
- mọi bias bằng 0.

Các vector trọng số là
$$v_1 = \begin{bmatrix} -2.0 \\ 2.0 \\ -2.0 \end{bmatrix}, \quad v_2 = \begin{bmatrix} 1.0 \\ 1.0 \\ -1.0 \end{bmatrix}, \quad w_1 = \begin{bmatrix} 1.0 \\ -3.5 \end{bmatrix}, \quad w_2 = \begin{bmatrix} 0.5 \\ -1.2 \end{bmatrix}, \quad w_3 = \begin{bmatrix} 0.3 \\ 0.6 \end{bmatrix}$$
Ở đây $v_j$ chứa các trọng số từ ba đầu vào tới $H_j$, và $w_k$ chứa các trọng số từ $H_1$ và $H_2$ tới $I_k$. Ví dụ, $w_{12} = -3.5$ nối $H_2$ với $I_1$.

> [!warning] Thứ tự chỉ số trong các câu đố
> Các câu đố viết $w_{kj}$, với chỉ số đầu ra đứng trước ($w_{12}$: từ $H_2$ tới $I_1$). Phần suy dẫn ở Mục 4 viết $w_{jk}$, với nút nguồn đứng trước. Các con số như nhau; chỉ thứ tự chỉ số là khác.

**Câu đố 01** (S53). Với đầu vào $x = (1.0, 2.0, 3.0)$, kích hoạt $H_1$ của nơ-ron ẩn thứ nhất và kích hoạt $I_3$ của nơ-ron đầu ra thứ ba là bao nhiêu?

**Câu đố 02** (S54). Lan truyền tiến các tín hiệu đầu vào: tính $y = (y_1, y_2)^T$ và $z = (z_1, z_2, z_3)^T$.

**Câu đố 03** (S55). Một phần của cùng mạng đó được vẽ ra: $H_2$ nối tới $I_1$, $I_2$, $I_3$ với các trọng số $w_{12} = -3.5$, $w_{22} = -1.2$ và $w_{32} = 0.6$. Một mẫu đầu vào mới cho đầu ra thực tế $z = (0.15, 0.36, 0.57)^T$, và giá trị đích là $t = (1.0, 1.0, 1.0)^T$. Sai số của mỗi đơn vị đầu ra là bao nhiêu?

> [!example]- Bổ sung — lời giải (đã tính lại)
> **Câu đố 01 và 02.**
> - $H_1 = \sigma(-2 \cdot 1 + 2 \cdot 2 - 2 \cdot 3) = \sigma(-4) = 0.0180$.
> - $H_2 = \sigma(1 + 2 - 3) = \sigma(0) = 0.5$.
> - $I_1 = \sigma(1.0 \cdot 0.0180 - 3.5 \cdot 0.5) = \sigma(-1.732) = 0.1503$.
> - $I_2 = \sigma(0.5 \cdot 0.0180 - 1.2 \cdot 0.5) = \sigma(-0.591) = 0.3564$.
> - $I_3 = \sigma(0.3 \cdot 0.0180 + 0.6 \cdot 0.5) = \sigma(0.3054) = 0.5758$.
>
> Vậy $y = (0.0180, 0.5)^T$ và $z = (0.1503, 0.3564, 0.5758)^T$; hai giá trị Câu đố 01 hỏi là $H_1 = 0.0180$ và $I_3 = 0.5758$.
>
> **Câu đố 03.**
>
> | Đơn vị | $z_k$ | sai số thô $t_k - z_k$ | $\delta_k = (z_k - t_k)\, z_k(1 - z_k)$ |
> | --- | --- | --- | --- |
> | $I_1$ | 0.15 | 0.85 | −0.1084 |
> | $I_2$ | 0.36 | 0.64 | −0.1475 |
> | $I_3$ | 0.57 | 0.43 | −0.1054 |
>
> Theo quy ước của giáo trình, $\delta_k = z_k(1 - z_k)(t_k - z_k)$ cho cùng độ lớn nhưng mang dấu dương: 0.1084, 0.1475, 0.1054. Để lùi thêm một bước, $\delta_{H2} = y_2(1 - y_2)\sum_k \delta_k w_{k2}$. Điều đó cần $y_2$ của mẫu mới, mà câu đố không cho.
>
> Các đầu ra ở Câu đố 03 rất gần với đầu ra của Câu đố 02 làm tròn đến hai chữ số thập phân.

## 9. Bổ sung — perceptron và lan truyền ngược bằng Python

Chương trình thứ nhất tái tạo:

- quá trình huấn luyện AND ở S16, dùng phân số chính xác để một tổng có trọng số đúng bằng 0 không bị sai do làm tròn;
- thất bại trên XOR;
- Câu đố 03 (perceptron);
- ví dụ triển lãm.

```python
from fractions import Fraction as F

def step(x):
    return 1 if x >= 0 else 0

def train_perceptron(data, w, b, eta, max_epochs, verbose=False):
    """S15 rule: e = Y - Yd, w <- w - eta * x * e (bias b kept fixed, as on S16)."""
    for epoch in range(1, max_epochs + 1):
        errors = 0
        for x, yd in data:
            y = step(sum(wi * xi for wi, xi in zip(w, x)) + b)
            e = y - yd
            w = [wi - eta * xi * e for wi, xi in zip(w, x)]
            errors += e != 0
        if verbose:
            print(f"epoch {epoch}: w = {[float(v) for v in w]}, errors = {errors}")
        if errors == 0:
            return epoch
    return None

AND = [((0, 0), 0), ((0, 1), 0), ((1, 0), 0), ((1, 1), 1)]
XOR = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]
init = dict(w=[F("0.3"), F("-0.1")], b=F("-0.2"), eta=F("0.1"))
print("AND converged in epoch", train_perceptron(AND, **init, max_epochs=20, verbose=True))
print("XOR converged in epoch", train_perceptron(XOR, **init, max_epochs=1000))

# Quiz 03 (S19): A and B feed C
for x1, x2 in [(0, 0), (0, 1), (1, 0), (1, 1)]:
    A = step(x1 + x2 - 1.5)
    B = step(x1 + x2 - 0.5)
    C = step(-A + B - 0.5)
    print(f"x = ({x1}, {x2}): A = {A}, B = {B}, C = {C}")

# Exhibition example (S18): weights 6, 2, 2 for weather, friend, transit
cases = [(w, f, t) for w in (0, 1) for f in (0, 1) for t in (0, 1)]
for b in (-5, -3):
    go = [c for c in cases if step(6 * c[0] + 2 * c[1] + 2 * c[2] + b)]
    print(f"b = {b}: go when (weather, friend, transit) in {go}")
# epoch 1: w = [0.3, 0.0], errors = 2
# epoch 2: w = [0.2, 0.0], errors = 1
# epoch 3: w = [0.2, 0.1], errors = 2
# epoch 4: w = [0.1, 0.1], errors = 1
# epoch 5: w = [0.1, 0.1], errors = 0
# AND converged in epoch 5
# XOR converged in epoch None
# x = (0, 0): A = 0, B = 0, C = 0
# x = (0, 1): A = 0, B = 1, C = 1
# x = (1, 0): A = 0, B = 1, C = 1
# x = (1, 1): A = 1, B = 1, C = 0
# b = -5: go when (weather, friend, transit) in [(1, 0, 0), (1, 0, 1), (1, 1, 0), (1, 1, 1)]
# b = -3: go when (weather, friend, transit) in [(0, 1, 1), (1, 0, 0), (1, 0, 1), (1, 1, 0), (1, 1, 1)]
```

Chương trình thứ hai làm ba việc:

- Tính lại các câu đố ở Mục 8.
- Kiểm tra một gradient lan truyền ngược với sai phân hữu hạn.
- Huấn luyện một mạng sigmoid 2-2-1 trên XOR với các quy tắc cập nhật ở Mục 4 ($\eta = 0.5$, từng ví dụ một, dừng khi SSE < 0.001 như ở S36).

```python
import math, random

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

# Quizzes 01-03 (S53-S55): sigmoid units, zero biases
x = [1.0, 2.0, 3.0]
V = [[-2.0, 2.0, -2.0], [1.0, 1.0, -1.0]]          # v1, v2: inputs -> H1, H2
W = [[1.0, -3.5], [0.5, -1.2], [0.3, 0.6]]          # w1, w2, w3: H1, H2 -> I1, I2, I3
y = [sigmoid(sum(v * xi for v, xi in zip(row, x))) for row in V]
z = [sigmoid(sum(w * yj for w, yj in zip(row, y))) for row in W]
print("hidden y =", [round(v, 4) for v in y], " outputs z =", [round(v, 4) for v in z])
z3, t3 = [0.15, 0.36, 0.57], [1.0, 1.0, 1.0]
print("output deltas (a - t) a (1 - a):", [round((a - t) * a * (1 - a), 4) for a, t in zip(z3, t3)])

# Back-propagation (S25-S34) for a 2-2-1 sigmoid network on XOR, one example at a time
def forward(p, x):
    a_h = [sigmoid(p["b1"][j] + sum(p["W1"][i][j] * x[i] for i in range(2))) for j in range(2)]
    a_o = sigmoid(p["b2"] + sum(p["W2"][j] * a_h[j] for j in range(2)))
    return a_h, a_o

def backprop(p, x, t):
    a_h, a_o = forward(p, x)
    d_o = (a_o - t) * a_o * (1 - a_o)                                   # delta_k
    d_h = [a_h[j] * (1 - a_h[j]) * d_o * p["W2"][j] for j in range(2)]  # delta_j
    return {"W2": [d_o * a_h[j] for j in range(2)], "b2": d_o,
            "W1": [[d_h[j] * x[i] for j in range(2)] for i in range(2)], "b1": d_h}

def error(p, data):
    return sum(0.5 * (forward(p, x)[1] - t) ** 2 for x, t in data)

XOR = [((1, 1), 0), ((0, 1), 1), ((1, 0), 1), ((0, 0), 0)]

def init(seed):
    rng = random.Random(seed)
    r = lambda: rng.uniform(-1, 1)
    return {"W1": [[r(), r()], [r(), r()]], "b1": [r(), r()], "W2": [r(), r()], "b2": r()}

# gradient check: the back-propagated gradient equals a finite difference
p, h = init(1), 1e-6
g = backprop(p, (1, 0), 1)
p["W1"][0][1] += h; e_plus = error(p, [((1, 0), 1)])
p["W1"][0][1] -= 2 * h; e_minus = error(p, [((1, 0), 1)])
p["W1"][0][1] += h
print(f"dE/dw_12: backprop {g['W1'][0][1]:.6f}, finite difference {(e_plus - e_minus) / (2 * h):.6f}")

def train(p, data, eta=0.5, max_epochs=20000):
    for epoch in range(1, max_epochs + 1):
        for x, t in data:
            g = backprop(p, x, t)
            p["W2"] = [w - eta * d for w, d in zip(p["W2"], g["W2"])]
            p["b2"] -= eta * g["b2"]
            p["W1"] = [[w - eta * d for w, d in zip(rw, rg)] for rw, rg in zip(p["W1"], g["W1"])]
            p["b1"] = [b - eta * d for b, d in zip(p["b1"], g["b1"])]
        sse = sum((forward(p, x)[1] - t) ** 2 for x, t in data)
        if sse < 0.001:
            return epoch, sse
    return None, sse

for seed in (1, 4):
    p = init(seed)
    epochs, sse = train(p, XOR)
    status = f"converged after {epochs} epochs" if epochs else "no convergence in 20000 epochs"
    print(f"seed {seed}: {status}, SSE = {sse:.4f},",
          "outputs", [round(forward(p, x)[1], 4) for x, t in XOR])
# hidden y = [0.018, 0.5]  outputs z = [0.1503, 0.3564, 0.5758]
# output deltas (a - t) a (1 - a): [-0.1084, -0.1475, -0.1054]
# dE/dw_12: backprop -0.018792, finite difference -0.018792
# seed 1: converged after 11099 epochs, SSE = 0.0010, outputs [0.0156, 0.985, 0.985, 0.0174]
# seed 4: no convergence in 20000 epochs, SSE = 0.5008, outputs [0.5082, 0.9893, 0.5077, 0.0103]
```

Đọc kết quả:

- Đạo hàm tính bằng lan truyền ngược bằng đúng đạo hàm số, xác nhận các công thức ở S26–S34.
- Với seed 1, mạng học được XOR. Các đầu ra (0.0156, 0.985, 0.985, 0.0174) gần với các đầu ra ở S35, nhưng cần khoảng 11,000 epoch thay vì 224, vì trọng số khởi tạo, tốc độ học và các đầu vào ngưỡng khác nhau.
- Với seed 4, cùng thuật toán đó **bị kẹt**: SSE dừng ở khoảng 0.5, với hai trong bốn đầu ra XOR gần 0.5. Đây là hành vi cực tiểu cục bộ ở S43–S44, và cũng là nhận xét "điều kiện ban đầu khác nhau, kết quả khác nhau" ở S38.

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Nơ-ron sinh học và nơ-ron nhân tạo**; trọng số lưu gì (S3–S11).
> - **Perceptron**: đầu ra với hàm bậc thang, **luật học**, biên quyết định $\sum_i w_i x_i - \theta = 0$; AND và OR được, **XOR không** (S13–S19).
> - **Lượt truyền xuôi của MLP** với đơn vị sigmoid trên một mạng nhỏ (S21–S24).
> - **Lan truyền ngược**: delta đầu ra, delta ẩn, gradient cho trọng số và bias; **một bước cập nhật đầy đủ bằng tay** (S25–S34, quiz S53–S55).
> - **Epoch và iteration**; ví dụ huấn luyện XOR (S35–S38).
> - **Cạm bẫy của gradient descent** và **cách tăng tốc** (tanh, momentum, tốc độ học thích ứng) (S40–S52).
> - Chú ý **quy ước dấu** của sai số ($e = Y_d - Y$ hay $Y - Y_d$).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Perceptron và nơ-ron sigmoid.** Perceptron dùng hàm bậc thang: hàm này không có đạo hàm hữu ích, nên perceptron được huấn luyện bằng quy tắc perceptron. Các đơn vị của MLP dùng hàm kích hoạt khả vi (sigmoid, tanh) để lan truyền ngược tính được gradient (S37).
- **"Perceptron thất bại với XOR là do hàm kích hoạt."** Không phải: mọi nơ-ron đơn có bộ tổ hợp tuyến tính đều chỉ vẽ được một siêu phẳng, bất kể hàm kích hoạt (S17). Cách khắc phục là thêm một lớp ẩn, không phải đổi hàm kích hoạt.
- **Trọng số là bộ nhớ.** Những gì mạng "biết" được lưu trong trọng số của nó (S7); huấn luyện chỉ thay đổi trọng số và bias, không bao giờ thay đổi kiến trúc.
- **Bias chỉ là một trọng số** trên một đầu vào hằng bằng 1, hoặc bằng $-1$ khi viết dưới dạng ngưỡng $\theta$ (S15, S29, S35).
- **$\delta_k$ và $\delta_j$.** Delta đầu ra dùng trực tiếp giá trị đích. Delta ẩn không có giá trị đích: nó gom các delta đầu ra ngược về qua các trọng số $w_{jk}$ (S32).
- **Quy ước dấu.** $e = Y - Y_d$ đi với $w \leftarrow w - \Delta w$ và $e = Y_d - Y$ đi với $w \leftarrow w + \Delta w$ mô tả cùng một phép cập nhật. Hãy kiểm tra công thức dùng quy ước nào trước khi thay số.
- **Epoch và lần lặp.** Một epoch là một lượt đi qua toàn bộ ví dụ huấn luyện; một lần lặp là một lần cập nhật trọng số (S35: 224 epoch = 896 lần lặp với 4 ví dụ).
- **Hội tụ không có nghĩa là tối ưu toàn cục.** Hạ gradient có thể dừng ở cực tiểu cục bộ, điểm yên ngựa hoặc vùng bằng phẳng (S43–S44).
- **Lan truyền ngược không phải là cách não học** (S38). ANN mượn ý tưởng học, không mượn cơ chế (S4).

## Tóm tắt

- ANN là một mạng phân lớp gồm các đơn vị đơn giản. Mỗi đơn vị cộng các đầu vào có trọng số rồi áp một hàm kích hoạt, và các trọng số lưu giữ những gì mạng đã học.
- Perceptron là một nơ-ron với bộ giới hạn cứng. Nó tách không gian đầu vào bằng một siêu phẳng $\sum_i w_i x_i - \theta = 0$, học bằng $\Delta w_i = \eta x_i e$, học được AND và OR, và không học được XOR hay bất kỳ hàm nào không tách được tuyến tính.
- MLP xếp các đơn vị sigmoid thành ít nhất ba lớp, và một lớp ẩn làm cho XOR học được.
- Lan truyền ngược là quy tắc dây chuyền áp dụng từng lớp một:
  - $\delta_k = (a_k - t_k)\,g_k'(z_k)$ ở các đầu ra;
  - $\delta_j = g_j'(z_j)\sum_k \delta_k w_{jk}$ ở các đơn vị ẩn;
  - mỗi trọng số nhận $\partial E/\partial w = \delta \times (\text{đầu vào mà nó mang})$, và mỗi bias nhận $\partial E/\partial b = \delta$.
- Hạ gradient đi theo $-\eta \nabla f$. Nó có thể chậm hoặc bị kẹt ở vùng bằng phẳng, điểm yên ngựa và cực tiểu cục bộ, và kết quả phụ thuộc vào trọng số khởi tạo.
- Tanh, momentum và tốc độ học thích nghi giúp tăng tốc huấn luyện: trên XOR, 224 epoch giảm còn 126, 103 và 85.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **artificial neuron** (nơ-ron nhân tạo) | tính tổng có trọng số của đầu vào cộng bias, rồi áp hàm kích hoạt |
| **weight / bias** (trọng số / bias) | độ mạnh của một kết nối / một trọng số trên đầu vào hằng |
| **activation function** (hàm kích hoạt) | hàm áp lên tổng: bậc thang, sigmoid, tanh |
| **perceptron** | một nơ-ron đơn với hàm kích hoạt bậc thang |
| **linearly separable** (khả tách tuyến tính) | các lớp tách được bằng một đường thẳng (siêu phẳng) |
| **multi-layer perceptron (MLP)** (perceptron nhiều lớp) | các lớp nơ-ron: đầu vào, ẩn, đầu ra |
| **forward pass** (truyền xuôi) | tính đầu ra từng lớp một từ đầu vào |
| **back-propagation** (lan truyền ngược) | tính gradient sai số của mọi trọng số theo chiều ngược bằng quy tắc chuỗi |
| **delta δ** | tín hiệu sai số của một đơn vị, dùng để tính gradient các trọng số của nó |
| **learning rate η** (tốc độ học) | độ lớn bước của mỗi lần cập nhật trọng số |
| **epoch** | một lượt qua mọi ví dụ huấn luyện |
| **momentum** | cộng thêm một phần bước cập nhật trước để làm mượt và tăng tốc |

## Câu hỏi ôn tập

1. Bộ phận nào của nơ-ron nhân tạo tương ứng với soma, dendrite, axon và synapse?
2. Viết đầu ra của perceptron và phép cập nhật trọng số của nó. Về mặt hình học, bias làm gì?
3. Vì sao một perceptron đơn học được OR nhưng không học được XOR?
4. Trong ví dụ triển lãm, $b = -3$ thực hiện luật quyết định nào?
5. Định nghĩa $\delta_k$ cho đơn vị đầu ra và $\delta_j$ cho đơn vị ẩn, và cho gradient của $E$ theo $w_{jk}$, $w_{ij}$, $b_k$ và $b_j$.
6. Chứng minh $g'(z) = g(z)(1 - g(z))$ với sigmoid, và tính $g'(0)$.
7. Vì sao gradient của bias bằng tín hiệu lỗi $\delta$?
8. Ba tình huống nào làm hạ gradient chậm hoặc bị kẹt?
9. Số hạng momentum bổ sung gì cho quy tắc delta, và $\beta$ điều khiển điều gì?
10. Khi nào một cơ chế thích nghi nên tăng tốc độ học, và khi nào nên giảm?
11. 50 epoch trên bốn ví dụ XOR là bao nhiêu lần lặp?

> [!question]- Đáp án ngắn
> 1. Soma → nơ-ron (đơn vị cộng), dendrite → đầu vào, axon → đầu ra, synapse → trọng số (S8).
> 2. $Y = \text{step}\big(\sum_i w_i x_i + b\big)$ và $w_i \leftarrow w_i - \eta\, x_i\,(Y - Y_d)$. Bias dời siêu phẳng phân tách ra khỏi gốc tọa độ; $b = -\theta$.
> 3. Các điểm dương và âm của OR tách được bằng một đường thẳng; của XOR thì không, và perceptron chỉ vẽ được một siêu phẳng (S17).
> 4. Đi nếu thời tiết tốt, hoặc nếu bạn của bạn muốn đi và triển lãm gần phương tiện công cộng (trọng số 6, 2, 2; $2 + 2 - 3 \ge 0$, $2 - 3 < 0$).
> 5. $\delta_k = (a_k - t_k)g_k'(z_k)$ và $\delta_j = g_j'(z_j)\sum_k \delta_k w_{jk}$. Các gradient là $\partial E/\partial w_{jk} = \delta_k a_j$, $\partial E/\partial w_{ij} = \delta_j a_i$, $\partial E/\partial b_k = \delta_k$ và $\partial E/\partial b_j = \delta_j$.
> 6. $g'(z) = e^{-z}/(1 + e^{-z})^2 = g(z)\cdot\frac{e^{-z}}{1 + e^{-z}} = g(z)(1 - g(z))$, nên $g'(0) = 0.5 \times 0.5 = 0.25$.
> 7. Bias nhân với một đầu vào hằng bằng 1, nên $\partial z/\partial b = 1$ và quy tắc dây chuyền chỉ còn lại $\delta$ (S29, S34).
> 8. Vùng bằng phẳng ($\nabla f \approx 0$: rất chậm), điểm yên ngựa và cực tiểu cục bộ ($\nabla f = 0$: bị kẹt) (S44).
> 9. Một phần $\beta$ của lượng thay đổi trọng số trước đó được cộng vào lượng thay đổi hiện tại, nên chuyển động tiếp tục qua các vùng phẳng và gò nhỏ. $\beta$ ($0 \le \beta \le 1$, ví dụ 0.95) quyết định giữ lại bao nhiêu phần chuyển động cũ.
> 10. Tăng $\eta$ khi dấu của độ thay đổi SSE giữ nguyên qua nhiều epoch; giảm khi dấu đổi luân phiên (S49).
> 11. $50 \times 4 = 200$ lần lặp.

## Tài liệu tham khảo

- Slide bài giảng: `Lecture6-P1-MLP (local teaching source)`, Artificial Intelligence Foundations Trí tuệ nhân tạo (tài liệu riêng của môn học, không công bố).
- Đề cương Artificial Intelligence Foundations: `Artificial Intelligence Foundations syllabus (local source)`, §4 (chuẩn đầu ra G2.5) và §5 (riêng tư).
- Michael Negnevitsky, *Artificial Intelligence: A Guide to Intelligent Systems*, Pearson, 2005, Chương 6. Slide ghi nhận chương này (S56); các bảng AND và XOR cùng các đường cong học lấy từ đó.
- "Derivation: Error Backpropagation & Gradient Descent for Neural Networks" (một bài viết trên github.io được ghi nhận ở S56 là nguồn của phần suy dẫn ở S23–S34).
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 (giáo trình trong đề cương). Các mục liên quan:
  - §19.6.2 "Gradient descent";
  - §19.6.4 "Linear classifiers with a hard threshold" (quy tắc học perceptron);
  - §21.1 "Simple Feedforward Networks", gồm §21.1.2 "Gradients and learning".
- Các công trình được slide trích dẫn để đọc thêm: Shynk (1990), Shynk và Bershad (1992), Caudill (1991), Jacobs (1988), Stubbs (1990), Guyon (1991), Rumelhart et al. (1986).

Bài trước: [[vi/Library/artificial-intelligence/id3-decision-tree|Bài 5.2]] · Bài tiếp: [[vi/Library/artificial-intelligence/convolutional-neural-networks|CNN]] · Môn học: [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Ôn thi: [[vi/Library/artificial-intelligence/study-review|Ôn thi Artificial Intelligence Foundations]]
