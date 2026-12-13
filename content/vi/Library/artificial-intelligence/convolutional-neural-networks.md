---
title: "Bài 7.1: Convolutional Neural Networks"
note_id: artificial-intelligence-convolutional-neural-networks
lang: vi
type: article
order: 71
sources:
  - Lecture5-P4-CNN (local teaching source) (slides 1–38)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5, §8)
created: 2026-12-12
modified: 2026-12-13
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - lecture
  - cnn
  - deep-learning
publish: true
translation_status: current
source_revision: "4736d90134aa"
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn:** `Lecture5-P4-CNN (local teaching source)`, đủ 38 trang PDF. **(S12)** là trang PDF/slide 12; S37 là phần cảm ơn và S38 là hình kết thúc. Không đăng slide gốc hay thông tin liên hệ riêng tư.
> **Thứ tự đọc:** đọc sau [[vi/Library/artificial-intelligence/multi-layer-perceptron|MLP]]. “7.1” là nhãn tổ chức bài trên website; tên file được cung cấp dùng `5-P4`. Đây không phải khẳng định về số bài giảng chính thức.
> **Phạm vi:** văn bản thông thường giải thích các slide được dẫn. Callout **Supplementary** chứa ví dụ, code bổ sung và các đính chính được nêu rõ. Chủ sở hữu **chưa duyệt** ghi chú. Bài không chứa lời giải assignment, project hay lab.

## Vì sao bài này quan trọng

Ảnh không chỉ là một danh sách dài các con số. Những pixel gần nhau thường tạo thành mẫu có ích: cạnh, góc hoặc một phần của vật thể. Một mạng fully connected có thể nhận các con số ấy, nhưng không có sẵn giả định rằng cùng một mẫu nhỏ có thể xuất hiện ở nhiều vị trí (S26–S27).

**Convolutional Neural Network (CNN, hay ConvNet)** dùng các filter nhỏ được học để xử lý lặp lại trên input. Các layer đầu phát hiện mẫu đơn giản; các layer sau kết hợp chúng thành feature phức tạp hơn (S3–S4). Phép tính quen thuộc của neuron—tổng có trọng số, bias, activation—vẫn còn. Thay đổi nằm ở **input nào được kết nối** và **những trọng số nào được dùng chung**.

**Lộ trình theo thứ tự slide:**

1. Feature phân cấp và phép convolution (S2–S8).
2. Dilated convolution và 1×1 convolution (S9–S10).
3. Pooling và fully connected layer (S11–S13).
4. Kích thước filter, stride, padding và số parameter (S14–S20).
5. Receptive field (S21–S22).
6. Activation, softmax và cross-entropy (S23–S25).
7. Động cơ thiết kế, các kiến trúc minh họa và transfer learning (S26–S36).

**Trước khi bắt đầu:** đọc [[vi/Library/artificial-intelligence/machine-learning-basics|Machine Learning Basics]] để nhớ supervised learning và overfitting, rồi [[vi/Library/artificial-intelligence/multi-layer-perceptron|MLP]] để ôn weight, bias, activation, forward propagation và gradient descent. Những ví dụ đầu chỉ cần nhân và cộng các bảng số nhỏ. Phần đính chính ELU tùy chọn có dùng đạo hàm.

## 1. Học feature theo từng cấp

**Feature** là một mẫu có ích trong input. **Feature map** là lưới ghi lại phản hồi của một filter tại các vị trí khác nhau. **Filter/kernel** là tập trọng số nhỏ dùng để tìm một mẫu. Các filter được học từ dữ liệu, không phải tất cả đều được vẽ bằng tay (S3–S6).

Output của một convolutional layer trở thành input của layer tiếp theo. S4 minh họa việc ghép các cạnh thẳng thành hình vuông hoặc ghép một đường cong với một cạnh thành nửa hình tròn. Đó là ý tưởng **hierarchical representation**: feature ở cấp sau phụ thuộc vào tổ hợp feature ở cấp trước. Điều này không có nghĩa mọi filter học được đều có một tên dễ hiểu đối với con người.

Biểu đồ ImageNet/ILSVRC trong S2 minh họa tác động của các mô hình thị giác sâu hơn trong lịch sử. Đây là bối cảnh lịch sử, không phải bảng xếp hạng hiện tại hay thí nghiệm được thực hiện cho ghi chú này.

> [!note] Supplementary — sơ đồ luồng tính toán
> Sơ đồ vẽ lại này làm rõ vai trò của các bước trong S3. Kiến trúc thực tế có thể lặp lại các khối convolution/activation/pooling hoặc chọn classifier khác.
>
> ```mermaid
> flowchart LR
>   X["Image: height x width x channels"] --> C["Convolution: learned local filters"]
>   C --> R["ReLU: element-wise nonlinearity"]
>   R --> P["Pooling: smaller spatial maps"]
>   P --> F["Flatten / classifier"]
>   F --> S["Scores -> softmax probabilities"]
> ```

> [!question]- Tự kiểm tra — feature hay feature map?
> Trọng số của filter tạo thành bộ phát hiện đã học. Feature map chứa các phản hồi khi áp dụng bộ phát hiện ấy trên một input. Đổi input làm thay đổi map mà không nhất thiết thay đổi trọng số.

## 2. Convolution: cùng một phép tính tại nhiều vị trí

### 2.1 Trượt cửa sổ, nhân, cộng rồi thêm bias

Hãy đặt một cửa sổ nhỏ lên một phần của ảnh, nhân từng giá trị nhìn thấy với trọng số filter tương ứng, rồi cộng các tích. Di chuyển cửa sổ và lặp lại. Đó là phép tính cục bộ trên S5. **Stride** là khoảng di chuyển của cửa sổ mỗi lần.

Giá trị tính được ở mỗi vị trí được ghi vào ô tương ứng trong feature map. S6–S7 cho thấy các filter khác nhau làm nổi bật các hướng khác nhau trong cùng một bức ảnh. Nhiều filter tạo ra những map phản hồi khác nhau; không có nghĩa áp dụng lặp đi lặp lại cùng một bộ phát hiện giống hệt nhau.

> [!example]- Supplementary — ví dụ 2D nhỏ nhất với đầy đủ từng bước
> Dùng input một channel, filter 2×2, stride 1, không padding và bias 0. Cùng bốn trọng số được dùng lại tại mọi vị trí.
>
> ```text
> Input X             Filter W       Output Z (bias = 0)
> 1  2  0             1  0           4  3
> 0  3  1             0  1           1  7
> 2  1  4
>
> Top-left: 1*1 + 2*0 + 0*0 + 3*1 = 4
> Top-right: 2*1 + 0*0 + 3*0 + 1*1 = 3
> Bottom-left: 0*1 + 3*0 + 2*0 + 1*1 = 1
> Bottom-right: 3*1 + 1*0 + 1*0 + 4*1 = 7
> ```
>
> Kết quả có kích thước 2×2 vì chỉ đặt được bốn cửa sổ đầy đủ. Filter cố định trong forward pass này; quá trình training thay đổi nó giữa các lượt tính. Chương trình hoàn chỉnh ở §11 tái hiện các con số trên.

> [!note] Supplementary — convolution và cross-correlation
> **Đối chiếu tài liệu convolution chính thức của TensorFlow:** “convolution” trong neural network thường dùng cross-correlation: trượt các trọng số mà không đảo thứ tự của chúng. Ví dụ số trong bài dùng quy ước đó. Convolution toán học có lật kernel. Phân biệt này ảnh hưởng phép tính tay với kernel không đối xứng; ý tưởng học filter cục bộ vẫn giữ nguyên. [Tài liệu TensorFlow](https://www.tensorflow.org/api_docs/python/tf/nn/convolution).

> [!question]- Tự kiểm tra — thứ gì được dùng chung?
> Dùng lại filter nghĩa là mọi vị trí không gian dùng cùng trọng số và bias cho output channel đó. Mỗi vị trí vẫn tính phản hồi riêng từ một cửa sổ input khác nhau.

### 2.2 Channel và nhiều filter

Có thể biểu diễn ảnh màu dưới dạng chiều cao × chiều rộng × **channel**, chẳng hạn một channel cho mỗi màu đỏ, lục và lam. Với input có C channel, filter F×F thông thường trong slide thực ra có **F×F×C trọng số**. Nó nhìn thấy tất cả input channel tại một vị trí không gian (S8, S14).

Nhân và cộng trong từng channel, **cộng các đóng góp của channel**, rồi thêm **một bias của filter**. Kết quả là một số output. Một filter tạo một output map; K filter tạo K output channel. Số output channel không phải “K nhân C”.

S8 có ảnh 5×5×3 được padding thành 7×7×3, hai filter 3×3×3 và output 3×3×2. Các kích thước được vẽ tương ứng với stride 2. Với ô output trên cùng bên trái của filter thứ nhất, đóng góp từ ba channel lần lượt là 0, 1 và −2; cộng bias 1 được 0.

> [!example]- Supplementary — tính lại giá trị được tô trên S8
> Các bảng nhỏ này được chép từ patch được tô và filter thứ nhất, không phải một dataset mới. Kiểm tra riêng đóng góp từng channel trước khi cộng bias.
>
> ```python
> # The top-left padded patch and first filter shown on S8, channel by channel.
> patches = [
>     [[0, 0, 0], [0, 1, 1], [0, 1, 0]],
>     [[0, 0, 0], [0, 1, 2], [0, 0, 0]],
>     [[0, 0, 0], [0, 1, 0], [0, 2, 1]],
> ]
> weights = [
>     [[0, 1, 0], [0, 1, -1], [-1, 0, -1]],
>     [[1, -1, -1], [1, -1, 1], [-1, 0, -1]],
>     [[-1, 1, 1], [0, 1, 1], [1, -1, -1]],
> ]
> parts = [sum(p[r][c] * w[r][c] for r in range(3) for c in range(3))
>          for p, w in zip(patches, weights)]
> print("Channel contributions:", parts)
> print("Output with bias 1:", sum(parts) + 1)
> # Channel contributions: [0, 1, -2]
> # Output with bias 1: 0
> ```

> [!question]- Tự kiểm tra — ba channel, bốn filter
> Bốn filter thông thường trên input ba channel tạo **bốn** output channel. Mỗi filter có trọng số trên cả ba input channel. Không tạo thêm một output channel cho mỗi cặp input channel/filter.

## 3. Dilated convolution và 1×1 convolution

### 3.1 Dilation: giãn khoảng cách giữa các vị trí lấy mẫu

Một filter có thể quan sát vùng rộng hơn mà không học thêm trọng số. **Dilated convolution** giãn khoảng cách giữa các vị trí lấy mẫu; S9 vẽ dilation rate 1, 2 và 3. **Receptive field** là vùng input có thể ảnh hưởng đến một phản hồi; §6 sẽ tính vùng này kỹ hơn.

> [!example]- Supplementary — cùng trọng số, nhìn rộng hơn
> Filter 3×3 có chín trọng số không gian. Với dilation d=2, các trọng số lấy mẫu tại những vị trí cách nhau hai ô, trải trên vùng 5×5. Chiều rộng hiệu dụng là $F_{\mathrm{eff}}=d(F-1)+1=2(3-1)+1=5$. Vẫn chỉ có chín trọng số không gian được học trên mỗi input channel; khoảng trống không tạo thêm hệ số được học. Dilation khác stride: dilation giãn các mẫu **bên trong** một cửa sổ; stride giãn **các vị trí đặt cửa sổ liên tiếp**.

> [!question]- Tự kiểm tra — dilation hay stride?
> Lấy cách một ô input bên trong cửa sổ filter là dilation. Di chuyển cả cửa sổ hai ô giữa hai output là stride. Khi F, C và K cố định, riêng mỗi thao tác ấy đều không thay đổi số trọng số của filter.

### 3.2 Filter 1×1 vẫn kết hợp các channel

1×1 convolution xét từng vị trí không gian, nhưng tại đó có một vector giá trị channel. Trọng số của nó kết hợp vector ấy. S10 dùng D₁ filter như vậy để đổi khối feature W×H×D thành W×H×D₁ với stride 1 và không padding. D₁ có thể lớn hơn hoặc nhỏ hơn D.

> [!example]- Supplementary — từ hai channel thành một
> Tại một pixel, channel `[2, 3]`, trọng số `[1, -1]` và bias 0 cho $2(1)+3(-1)=-1$. Lặp lại phép trộn channel ở mọi pixel không chỉ là sao chép pixel. Một filter 1×1 có C trọng số cộng một bias theo quy ước S20.

> [!question]- Tự kiểm tra — 1×1 luôn giữ nguyên depth?
> Không. Nó giữ chiều cao/rộng với stride 1 và không padding, nhưng số filter quyết định số channel mới.

## 4. Pooling và fully connected layer

### 4.1 Pooling: tóm tắt một vùng nhỏ

**Downsampling** nghĩa là giảm độ phân giải không gian. **Pooling** thay mỗi vùng nhỏ của feature map bằng một giá trị tóm tắt. Nó hoạt động độc lập trên từng channel, nên giảm chiều cao/rộng mà không trộn channel (S11–S12).

- **Max pooling** giữ phản hồi lớn nhất trong vùng.
- **Average pooling** giữ trung bình cộng.
- **L2-norm pooling**, cũng được nêu trên S11, tóm tắt vùng bằng căn bậc hai của tổng bình phương các giá trị.

> [!example]- Supplementary — max và average tóm tắt theo hai cách khác nhau
> Pool map phản hồi 2×2 từ §2: `[[4, 3], [1, 7]]`. Max pooling cho **7**; average pooling cho $(4+3+1+7)/4=3.75$. Vùng chứa cùng các giá trị, nhưng câu hỏi khác nhau: phản hồi mạnh nhất hay phản hồi trung bình.

S11 liên hệ pooling với một mức bất biến không gian và kiểm soát overfitting. S20 làm rõ max/average pooling thông thường **không có parameter được học**.

> [!note] Supplementary — ít activation hơn không phải ít trọng số pooling hơn
> Pooling giảm số phản hồi được lưu, gọi là **activation**, và có thể giảm số parameter của fully connected layer phía sau. Nó không xóa trọng số có thể học khỏi pooling layer: max/average pooling thông thường vốn không có trọng số. Dịch chuyển nhỏ có thể giữ nguyên giá trị lớn nhất trong một vùng, nhưng vượt qua ranh giới pooling vẫn có thể đổi kết quả.

> [!question]- Tự kiểm tra — 6×6×4 qua pooling 2×2
> Với stride 2 và không padding, output là 3×3×4. Pooling đổi hai chiều không gian, giữ bốn channel và không học parameter.

### 4.2 Flatten và phân loại

**Flatten** đổi hình dạng một khối feature thành vector; nó không học một phép biến đổi. **Fully connected (FC) layer** nối mọi số input trong vector ấy tới từng output neuron. Ở cuối CNN, nó có thể tạo một score cho mỗi class (S13).

> [!example]- Supplementary — theo dõi phần nào được học
> Khối 3×3×4 được flatten thành 36 số. FC layer có ba output cần 36 trọng số cộng một bias cho mỗi output: $(36+1)3=111$ parameter. Bản thân flatten không có parameter. Class score chưa phải xác suất; §7 giải thích softmax.

> [!question]- Tự kiểm tra — flatten có đổi giá trị không?
> Đổi hình dạng chỉ đổi cách sắp xếp, không đổi giá trị hay số lượng. FC layer tiếp theo mới thực hiện phép tính được học.

## 5. Shape, stride, padding và số parameter

### 5.1 Gọi tên từng chiều trước khi tính

S14–S20 dùng các ký hiệu sau. Để rõ ràng, bảng xét input/filter vuông; với hình chữ nhật, áp dụng cùng phép tính không gian riêng cho chiều cao và chiều rộng.

| Ký hiệu | Ý nghĩa |
| --- | --- |
| I | Độ dài input theo một chiều không gian |
| F | Chiều rộng/cao của filter, trước dilation |
| C | Số input channel |
| K | Số output filter/channel |
| S | Stride, bước di chuyển vị trí cửa sổ |
| P_start, P_end | Zero-padding ở trước/sau input theo chiều đang xét |
| O | Độ dài output theo chiều đang xét |

S15 minh họa stride 2. **Zero-padding** thêm các số 0 quanh biên (S16). Padding thay đổi những cửa sổ có thể đặt; không thêm giá trị input được học.

S18 viết biểu thức output mà không làm tròn. Với các cửa sổ đầy đủ, cách tính phù hợp với việc bỏ cửa sổ cuối không đầy đủ là:

$$
O=\left\lfloor\frac{I-F+P_{\mathrm{start}}+P_{\mathrm{end}}}{S}\right\rfloor+1.
$$

> [!note] Supplementary — khi nào floor có ý nghĩa?
> Nếu tử số chia hết cho S, kết quả đúng bằng biểu thức in trên S18. Nếu không, kích thước output dạng phân số không phải số ô hợp lệ. Với I=6, F=3, S=2 và không padding, cửa sổ bắt đầu ở 0 và 2, cho O=2. Bắt đầu ở 4 sẽ vượt input. Đây là quy ước chỉ lấy cửa sổ đầy đủ mà code dùng; [PyTorch Conv2d](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html) cũng dùng floor trong output shape.

### 5.2 Valid, same và full

S17 phân biệt ba chế độ padding:

| Chế độ | Ý chính | Điều kiện quan trọng |
| --- | --- | --- |
| Valid | Không padding | Chỉ dùng cửa sổ đầy đủ |
| Same | Nhắm đến độ dài output xấp xỉ input/stride, làm tròn lên | Với stride 1, giữ kích thước không gian |
| Full | Bao gồm những vị trí filter chồng lên các mép input | Với stride 1, padding F−1 ở cả hai phía |

> [!example]- Supplementary — suy ra SAME thay vì đoán P
> **Đối chiếu quy ước SAME trong tài liệu TensorFlow:** đặt $O=\lceil I/S\rceil$, rồi $P_{\mathrm{total}}=\max((O-1)S+F_{\mathrm{eff}}-I,0)$. Chia tổng ấy cho hai phía. Với I=6, F=3, S=2: O=3 và tổng padding là 1; đặt 0 ở trước và 1 ở sau là đủ. Padding đối xứng không phải lúc nào cũng là lựa chọn tối thiểu. Với stride 1, F lẻ và không dilation, padding đối xứng $P=(F-1)/2$ giữ kích thước. “Same” không có nghĩa output bằng kích thước input khi stride lớn hơn 1. [Tài liệu TensorFlow](https://www.tensorflow.org/api_docs/python/tf/nn/convolution).
>
> Ví dụ full mode với I=5, F=3 và stride 1: hai số 0 ở mỗi phía cho O=7. S17 cũng cho một dải cách căn chỉnh padding đầu; ví dụ số này nêu rõ giả định stride và padding đối xứng.
>
> Khi có dilation, thay F trong công thức output bằng chiều rộng hiệu dụng $F_{\mathrm{eff}}=d(F-1)+1$ (mở rộng bổ sung từ S9 và S18).

### 5.3 Đếm trọng số, không đếm ô output

Các công thức số parameter trên S20 có tính bias:

$$
N_{\mathrm{conv}}=(F^2C+1)K,\qquad
N_{\mathrm{pool}}=0,\qquad
N_{\mathrm{FC}}=(N_{\mathrm{in}}+1)N_{\mathrm{out}}.
$$

Mỗi convolution filter có F²C trọng số và một bias dùng chung. Dùng lại filter ở nhiều vị trí tạo thêm activation, không tạo thêm bản sao parameter được học. Pooling layer giữ số input channel; số output của FC layer được chọn theo mục đích. Những lựa chọn thường gặp trên slide, như K=2C hoặc pooling stride bằng chiều rộng cửa sổ, là ví dụ chứ không phải ràng buộc.

> [!example]- Supplementary — bảng shape và parameter đầy đủ
> Xét input 8×8×3 và ba output class. Không hiển thị chiều batch.
>
> | Bước | Output shape | Parameter được học |
> | --- | --- | --- |
> | Conv: F=3, K=4, S=1, không padding | 6×6×4 | $(3^2\cdot3+1)4=112$ |
> | ReLU | 6×6×4 | 0 |
> | Max pool: F=2, S=2 | 3×3×4 | 0 |
> | Flatten | 36 | 0 |
> | FC: ba output | 3 | $(36+1)3=111$ |
> | Softmax | 3 xác suất | 0 |
>
> Tổng: **223** parameter được học. Code ở §11 tính lại shape và số lượng. Mạng minh họa này khác với ví dụ một channel được tính từng bước ở đó.

> [!question]- Tự kiểm tra — gấp đôi chiều rộng ảnh, giữ filter
> Nếu chỉ đổi độ phân giải input, convolution với F, C và K cố định giữ nguyên số parameter được học. Output map và lượng tính toán tăng. FC layer theo sau có thể tăng parameter nếu input sau flatten lớn hơn.

## 6. Receptive field: nhìn được bao nhiêu ảnh gốc?

Một phản hồi ở layer sâu hơn phụ thuộc vào một vùng của **input gốc**, không chỉ một ô ở map trước đó. Đó là **receptive field** của nó (S21). Xếp chồng các layer cục bộ giúp phản hồi ở phía sau kết hợp ngữ cảnh rộng hơn.

S21 cho công thức với filter vuông, không dilation:

$$
R_k=1+\sum_{j=1}^{k}(F_j-1)\prod_{i=0}^{j-1}S_i,\qquad S_0=1.
$$

S22 dùng hai layer 3×3 với stride 1: $R_2=1+2\cdot1+2\cdot1=5$. Hãy xét các phản hồi kề nhau ở layer đầu: mỗi phản hồi đã nhìn thấy patch 3×3; kết hợp ba phản hồi liền nhau mở rộng tổng phạm vi lên năm, không phải chín.

> [!example]- Supplementary — dùng công thức từng bước
> Theo dõi kích thước field R và **jump** J, là khoảng cách giữa các phản hồi kề nhau tính bằng ô của input gốc. Bắt đầu R=1, J=1. Tại mỗi layer, cập nhật $R\leftarrow R+(F-1)J$ bằng J cũ, rồi $J\leftarrow JS$. Hai layer 3×3/stride-1 cho R=3 rồi 5. Nếu layer đầu dùng stride 2, R của nó vẫn là 3 nhưng J thành 2; layer thứ hai cộng thêm 4, nên R=7. Dùng chiều rộng filter hiệu dụng khi mở rộng phép tính cho dilation. Tại biên có padding, một phần vùng danh nghĩa có thể là padding thay vì pixel ảnh thật.

> [!question]- Tự kiểm tra — kernel size hay receptive field?
> Layer 3×3 thứ hai vẫn dùng filter 3×3 trên input trực tiếp của nó, nhưng sau hai layer stride-1, một phản hồi có thể phụ thuộc vào vùng 5×5 của ảnh gốc. Đây là hai đại lượng khác nhau.

## 7. Activation, xác suất và loss

### 7.1 ReLU, leaky ReLU và ELU

Convolution trước tiên tính tổng có trọng số. **Activation function** biến đổi từng tổng ấy. **ReLU**, Rectified Linear Unit, giữ giá trị dương và thay giá trị âm bằng 0. S23 áp dụng nó trên từng phần tử, tạo tính phi tuyến mà không đổi shape của feature map:

$$
g_{\mathrm{ReLU}}(z)=\max(0,z),\qquad
g_{\mathrm{leaky}}(z)=\max(\epsilon z,z),\quad 0<\epsilon\ll1.
$$

> [!example]- Supplementary — theo dõi các con số
> ReLU đổi `[-2, 0, 3]` thành `[0, 0, 3]`. Leaky ReLU với epsilon=0.1 đổi cùng các giá trị thành `[-0.2, 0, 3]`. Độ dốc âm nhỏ cho phép có gradient ở phía âm; nó không đổi output shape hay thêm filter được học.

S23 còn trình bày **ELU**, Exponential Linear Unit, có nhánh âm tiến đến giá trị bão hòa.

> [!note] Supplementary — đính chính ELU trên S23
> Slide in $\max(\alpha(e^z-1),z)$ và nói ELU khả vi ở mọi điểm trong khi lấy alpha nhỏ hơn 1 rất nhiều. **Đối chiếu định nghĩa ELU chính thức:** dùng hàm từng đoạn
>
> $$
> g_{\mathrm{ELU}}(z)=\begin{cases}z,&z>0,\\\alpha(e^z-1),&z\le0.\end{cases}
> $$
>
> Tại z=1, alpha=1, biểu thức max được in cho khoảng **1.718282**, nhưng ELU cho **1**. Tại 0, đạo hàm bên trái bằng alpha và bên phải bằng 1, nên khả vi tại đó đòi hỏi alpha=1. Phân biệt định nghĩa từng đoạn đã sửa với biểu thức của slide. [Định nghĩa ELU chính thức](https://docs.pytorch.org/docs/2.15/generated/torch.nn.ELU.html).

> [!question]- Tự kiểm tra — vì sao cần activation?
> Nó tạo phản hồi phi tuyến sau tổng có trọng số. ReLU không downsample, trộn channel hay học trọng số mới. Pooling và convolution có vai trò riêng.

### 7.2 Softmax: đổi score thành vector xác suất

FC layer có thể cho **score** là số thực bất kỳ, còn gọi là **logit**. **Softmax** đổi chúng thành các xác suất class không âm với tổng bằng một (S24).

> [!note] Supplementary — đính chính mẫu số softmax trên S24
> Mẫu số được in là $\sum_j x_j$, nhưng mẫu số phải cộng các **hàm mũ**. Với logit z, dùng
>
> $$
> p_i=\frac{e^{z_i}}{\sum_{j=1}^{n}e^{z_j}}.
> $$
>
> Công thức này xuất phát từ việc chia từng giá trị mũ dương cho tổng của tất cả giá trị mũ. Để ổn định số, trừ $m=\max_j z_j$ khỏi từng logit trước khi lấy hàm mũ; thừa số chung được triệt tiêu ở tử và mẫu. Cách này tránh giá trị mũ quá lớn mà không đổi xác suất.

> [!example]- Supplementary — tính lại ba hàng score trên S24
>
> | Logit | Xác suất softmax, làm tròn sáu chữ số thập phân |
> | --- | --- |
> | [5, 4, 2] | [0.705385, 0.259496, 0.035119] |
> | [4, 2, 8] | [0.017943, 0.002428, 0.979629] |
> | [4, 4, 1] | [0.487856, 0.487856, 0.024289] |
>
> Slide làm tròn ít chữ số hơn. Các giá trị đã làm tròn không nhất thiết có tổng đúng bằng một; hãy tính bằng giá trị chưa làm tròn. Logit bằng nhau nhận xác suất bằng nhau.

> [!question]- Tự kiểm tra — score, xác suất hay nhãn?
> Logit là số thực không bị giới hạn. Các xác suất softmax có tổng bằng một trước khi làm tròn. Chọn xác suất lớn nhất cho nhãn class dự đoán. Đây là ba đối tượng khác nhau.

### 7.3 Cross-entropy: phạt việc phân bổ xác suất xa mục tiêu

**Loss** là một con số được tối thiểu hóa trong training. S25 định nghĩa **cross-entropy/log loss** giữa phân phối mục tiêu p(x) và phân phối dự đoán q(x):

$$
H(p,q)=-\sum_x p(x)\log q(x).
$$

Với mục tiêu class dạng one-hot, chỉ class đúng có giá trị mục tiêu 1. Vì vậy loss bằng âm log của xác suất dự đoán cho class đó. Dự đoán đúng và tự tin có loss nhỏ hơn dự đoán sai và tự tin.

> [!note] Supplementary — đính chính dấu binary cross-entropy trên S25
> Công thức cuối của slide có dấu cộng trước số hạng thứ hai. Với target y và xác suất dự đoán p của class 1, cả hai số hạng log phải nằm trong dấu âm ở ngoài:
>
> $$
> L=-\left[y\ln p+(1-y)\ln(1-p)\right].
> $$
>
> Tại y=0 và p=0.25, kết quả là $-\ln(0.75)\approx0.287682$. Dấu được in sẽ cho giá trị âm. Đây là hệ quả trực tiếp của công thức cross-entropy tổng quát ngay trước đó trên slide. Mọi giá trị loss trong bài dùng logarithm tự nhiên.

> [!note] Supplementary — nối lại với quá trình training MLP
> Forward pass tính feature map, logit và loss. Back-propagation áp dụng chain rule lên loss; gradient descent thay đổi trọng số convolution và classifier. Vì filter được dùng lại, gradient của nó nhận đóng góp từ mọi vị trí đã sử dụng filter. Pooling và ReLU đổi cách tín hiệu truyền qua, nhưng max/average pooling thông thường và ReLU không thêm trọng số có thể học. Đây là ý nghĩa của “tự động học filter”; ví dụ forward nhỏ bên dưới không tuyên bố huấn luyện một mô hình.

> [!question]- Tự kiểm tra — xác suất class đúng bằng 1
> Với target one-hot, gán xác suất 1 cho class đúng cho loss $-\ln1=0$. Giảm xác suất ấy làm tăng loss. Loss phụ thuộc target, còn bản thân softmax không cần nhãn target.

## 8. Vì sao local connectivity và sharing có ích?

S26–S27 quay lại động cơ thiết kế sau các phép tính layer. Neuron **fully connected** nhìn thấy mọi input; neuron **locally connected** chỉ nhìn một vùng nhỏ. **Parameter sharing** đi xa hơn: dùng lại cùng một bộ phát hiện ở những vị trí khác nhau. Chỉ có local connectivity không đồng nghĩa có sharing.

Minh họa ảnh xám trên S26 có input 1000×1000 và một triệu hidden unit: kết nối đầy đủ cần khoảng $10^{12}$ trọng số. Giới hạn mỗi unit vào patch 10×10 cho $10^8$ trọng số trước khi xét sharing hay bias. Đây là số đếm minh họa, không phải kết quả đo hiệu năng của kiến trúc đã training.

Tổ chức không gian mã hóa một **prior**: các pixel gần nhau thường thuộc một mẫu cục bộ có liên hệ, và một mẫu có ích có thể xuất hiện ở nhiều nơi. S27 liên hệ ràng buộc này với ít parameter hơn và ít cơ hội overfit hơn; không bảo đảm overfitting biến mất.

> [!note] Supplementary — equivariance khác invariance
> **Translation** nghĩa là dịch chuyển ảnh. Convolution thường cho translation **equivariance**: ngoài ảnh hưởng biên, dịch input một lượng phù hợp làm map phản hồi dịch theo. **Invariance** nghĩa là kết quả cuối giữ nguyên. Pooling có thể giảm nhạy cảm với một số dịch chuyển nhỏ, nhưng convolution cộng pooling không bảo đảm bất biến chính xác với mọi phép dịch. Điều này làm rõ cách nói ngắn gọn “translation invariance” trên S27.

S27–S28 liên hệ filter nhạy với hướng với quan sát về visual cortex: các neuron khác nhau phản hồi với cạnh theo các hướng khác nhau; hệ phân cấp minh họa mở rộng từ cạnh đến hình, vật thể và khuôn mặt. Đây là động cơ thiết kế, không phải khẳng định CNN tái tạo hoàn toàn bộ não.

> [!question]- Tự kiểm tra — locally connected và convolutional
> Cả hai dùng vùng input cục bộ. Locally connected layer có thể dùng trọng số khác nhau tại mỗi vị trí; convolutional layer trong bài dùng lại cùng trọng số giữa các vị trí trong một output channel.

## 9. Các kiến trúc minh họa: AlexNet, VGG và ResNet

S29 so sánh mô hình trong lịch sử bằng độ chính xác, số phép tính và số parameter. Có nhiều trục để so sánh: chỉ tăng depth hay parameter không tự bảo đảm một lựa chọn tốt hơn.

| Mô hình trong slide | Điểm cần chú ý | Nguồn |
| --- | --- | --- |
| AlexNet (2012) | Lặp convolution/pooling rồi phân loại bằng dense layer; hình còn có local response normalization | S30 |
| VGG16 (2014) | Lặp các convolution nhỏ và downsampling không gian, sau đó là FC layer | S31 |
| ResNet (2016) | Đường residual/skip giúp tối ưu các mạng sâu hơn nhiều | S32–S33 |

Chuỗi kích thước không gian trên S31 là 224 → 112 → 56 → 28 → 14 → 7, trong khi số channel tăng. S32 nêu các biến thể ResNet có 34, 50, 101 và 152 layer.

**Residual block** học hàm F(x) để cộng vào input x: hình trên S33 có **F(x)+x**, sau đó là ReLU.

> [!note] Supplementary — vẽ lại đường residual
>
> ```mermaid
> flowchart LR
>   X["x"] --> A["Weight layer -> ReLU -> weight layer"]
>   A -->|"F(x)"| ADD(("+"))
>   X -->|identity x| ADD
>   ADD --> R["ReLU"] --> Y["Output"]
> ```
>
> F(x) và x phải có shape tương thích để cộng từng phần tử. Ví dụ số nhỏ: x=[1, 2] và F(x)=[0.1, -0.2] cho [1.1, 1.8] trước activation cuối. Shortcut không nối dài hai vector.

S33 báo cáo ResNet50 so với VGG có top-5 error 5.25% so với 7.1%, khoảng 25M so với 138M parameter và 3.8B so với 15.3B FLOP. Xem đây là **so sánh lịch sử của slide**: “tốt hơn trong mọi tác vụ thị giác” rộng hơn bằng chứng của một phép so sánh. Đây không phải kết quả thí nghiệm mới hay thứ hạng phổ quát.

> [!example]- Đi sâu hơn — Supplementary: không suy đoán padding AlexNet còn thiếu
> Hình S30 ghi input 224 và chiều rộng feature map đầu là 55. Với F=11, S=4 và không padding, công thức cửa sổ đầy đủ cho 54 nếu I=224, nhưng 55 nếu I=227. Hình không nêu đủ chi tiết preprocessing/padding; không suy ra một quy ước còn thiếu chỉ từ hình. **Đối chiếu:** [thảo luận CS231n](https://cs231n.github.io/convolutional-networks/) cũng chỉ ra điểm không rõ về kích thước trong lịch sử này. Công thức shape tổng quát là công cụ tính đáng tin cậy.

> [!question]- Tự kiểm tra — skip connection thêm gì?
> Nó thêm đường identity đưa x vòng qua các weight layer, rồi kết hợp với F(x). Nó không xóa nhánh residual được học hay khiến mọi mạng sâu hơn tự động tốt hơn.

## 10. Transfer learning và fine-tuning

Training từ đầu có thể tốn kém. **Pretrained weight** là trọng số đã được học trên dataset khác. **Transfer learning** dùng lại chúng cho tác vụ mới. S34 bỏ các layer cuối và dùng phần CNN còn lại làm feature extractor cho classifier khác.

**Freeze** nghĩa là không cập nhật các trọng số được chọn trong training. **Fine-tuning** nghĩa là tiếp tục training một phần hoặc toàn bộ trọng số pretrained cho tác vụ mới (S35–S36). Trình tự gợi ý là:

1. Bỏ/thay classifier cuối của tác vụ cũ.
2. Freeze trọng số feature extractor được giữ lại.
3. Train classifier mới vài epoch; một epoch là một lượt qua training set.
4. Nếu phù hợp, unfreeze các layer sâu nhất hoặc toàn mạng.
5. Fine-tune với learning rate nhỏ hơn; learning rate là độ lớn bước cập nhật trọng số.

S36 liên hệ chiến lược với kích thước training set: dữ liệu ít thường là lý do freeze nhiều layer hơn; nhiều dữ liệu hơn có thể hỗ trợ điều chỉnh phần lớn hơn của mạng. Đây là hướng dẫn, không thay thế việc đánh giá trên tác vụ mới.

> [!note] Supplementary — classifier có trọng số; riêng softmax thì không
> S36 nói ngắn gọn “trains weights on softmax”. Hiểu là training classifier tạo logit trước softmax. Softmax là phép chuẩn hóa cố định, không có ma trận trọng số để train. Layer bị freeze vẫn có thể tính feature trong forward pass; freeze không có nghĩa xóa layer.

> [!question]- Tự kiểm tra — feature extraction và fine-tuning
> Với frozen feature extraction, trọng số CNN pretrained giữ nguyên và classifier mới được train. Với fine-tuning, các trọng số pretrained được chọn cũng được cập nhật. Chỉ thay classifier không làm mọi filter trước đó thích nghi theo.

## 11. Supplementary — forward pass và kiểm tra số bằng code

> [!example]- Supplementary — forward pass Python hoàn chỉnh, không thư viện ngoài
> Chạy toàn bộ chương trình. Trọng số được chọn có chủ đích để học; không tải dataset hay tuyên bố training. Luồng tính là convolution → ReLU → pooling → linear classifier → softmax → target loss.
>
> ```python
> import math
>
> # A single-channel, 2x2 learned filter, stride 1, no padding.
> x = [[1, 2, 0], [0, 3, 1], [2, 1, 4]]
> w = [[1, 0], [0, 1]]
> bias = 0
> conv = [[sum(x[r+u][c+v] * w[u][v]
>              for u in range(2) for v in range(2)) + bias
>          for c in range(2)] for r in range(2)]
> relu = [[max(0, value) for value in row] for row in conv]
> pooled = max(value for row in relu for value in row)
> logits = [pooled * weight for weight in [0.2, 0.1, 0.0]]
> shift = max(logits)
> exp_values = [math.exp(z - shift) for z in logits]
> probabilities = [value / sum(exp_values) for value in exp_values]
> loss = -math.log(probabilities[0])  # Target is class 0.
> assert conv == [[4, 3], [1, 7]]
> assert math.isclose(sum(probabilities), 1.0)
> print("Convolution:", conv)
> print("Max pool:", pooled)
> print("Logits:", [round(z, 6) for z in logits])
> print("Probabilities:", [round(p, 6) for p in probabilities])
> print("Target loss:", round(loss, 6))
> # Convolution: [[4, 3], [1, 7]]
> # Max pool: 7
> # Logits: [1.4, 0.7, 0.0]
> # Probabilities: [0.573663, 0.284873, 0.141464]
> # Target loss: 0.555712
> ```

> [!example]- Supplementary — shape, receptive field và công thức đã sửa
> Chương trình độc lập này tính lại bảng shape, các ví dụ receptive field, cả ba hàng xác suất S24 và các phản ví dụ dấu/ELU. Output kỳ vọng nằm trong comment cuối chương trình.
>
> ```python
> import math
>
> def output_size(i, f, stride=1, before=0, after=0, dilation=1):
>     effective = dilation * (f - 1) + 1
>     return (i + before + after - effective) // stride + 1
>
> def receptive_field(layers):
>     field, jump = 1, 1
>     for size, stride in layers:
>         field += (size - 1) * jump
>         jump *= stride
>     return field
>
> assert output_size(6, 3, stride=2) == 2
> assert output_size(6, 3, stride=2, after=1) == 3
> assert output_size(7, 3, dilation=2) == 3
> assert output_size(5, 3, before=2, after=2) == 7
> conv_side = output_size(8, 3)
> pool_side = output_size(conv_side, 2, stride=2)
> flat = pool_side**2 * 4
> conv_params, fc_params = (3*3*3 + 1)*4, (flat + 1)*3
> print("Shapes:", (conv_side, conv_side, 4), (pool_side, pool_side, 4), "flat", flat)
> print("Parameters:", conv_params, fc_params, conv_params + fc_params)
> print("Receptive fields:", receptive_field([(3, 1), (3, 1)]),
>       receptive_field([(3, 2), (3, 1)]))
> for row in [(5, 4, 2), (4, 2, 8), (4, 4, 1)]:
>     exp_values = [math.exp(z-max(row)) for z in row]
>     probs = [v/sum(exp_values) for v in exp_values]
>     assert math.isclose(sum(probs), 1.0)
>     print("S24:", [round(p, 6) for p in probs])
> print("Binary loss, y=0, p=0.25:", round(-math.log(0.75), 6))
> print("ELU at z=1: standard vs S23 max:", 1.0, round(max(math.expm1(1), 1), 6))
> # Shapes: (6, 6, 4) (3, 3, 4) flat 36
> # Parameters: 112 111 223
> # Receptive fields: 5 7
> # S24: [0.705385, 0.259496, 0.035119]
> # S24: [0.017943, 0.002428, 0.979629]
> # S24: [0.487856, 0.487856, 0.024289]
> # Binary loss, y=0, p=0.25: 0.287682
> # ELU at z=1: standard vs S23 max: 1.0 1.718282
> ```

## Những hiểu lầm thường gặp và phân biệt quan trọng

- **Input channel và output filter:** mỗi filter thông thường trải trên C input channel; K filter tạo K output channel.
- **Parameter và activation:** trọng số dùng chung là giá trị được học; ô feature map là phản hồi phụ thuộc input.
- **Stride và dilation:** di chuyển cửa sổ và giãn mẫu bên trong cửa sổ.
- **Padding và dữ liệu được học:** các số 0 thêm vào ảnh hưởng hình học, không ảnh hưởng số trọng số filter.
- **ReLU và pooling:** phi tuyến trên từng phần tử và downsampling không gian.
- **Softmax và cross-entropy:** chuẩn hóa score và đánh giá chúng theo target.
- **Freeze và xóa:** giữ phép tính của layer nhưng dừng cập nhật trọng số và bỏ hẳn layer.
- **Equivariance và invariance:** dịch feature map theo và giữ output không đổi.

## Tóm tắt

| Câu hỏi | Ý chính |
| --- | --- |
| CNN học gì? | Các filter kết hợp phản hồi cục bộ thành feature cấp cao hơn |
| Vì sao một filter dùng được trên khắp ảnh? | Dùng lại trọng số ở các vị trí không gian khác nhau |
| Điều gì quyết định số output channel? | Số filter K |
| Shape thay đổi thế nào? | Kích thước cửa sổ, stride, padding và dilation quyết định hình học không gian |
| Có bao nhiêu convolution parameter? | $(F^2C+1)K$ với một bias cho mỗi filter |
| Pooling học gì? | Max/average pooling thông thường không học trọng số |
| Receptive field đo gì? | Vùng input gốc ảnh hưởng đến một phản hồi |
| Class score thành xác suất bằng cách nào? | Softmax với tổng các hàm mũ ở mẫu số |
| Mục tiêu training ở đây là gì? | Cross-entropy với các dấu âm đã đính chính |
| Vì sao dùng lại mô hình pretrained? | Dùng lại feature đã học; có thể fine-tune cho tác vụ mới |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa dễ hiểu |
| --- | --- |
| Pixel / channel | Điểm ảnh / kênh giá trị tại mỗi vị trí |
| Filter / kernel | Bộ lọc: mảng trọng số cục bộ được học |
| Feature map / activation | Bản đồ phản hồi filter / giá trị trung gian được tính |
| Hierarchical features | Đặc trưng phân cấp: mẫu phức tạp hơn được tạo từ phản hồi trước |
| Local connectivity | Kết nối cục bộ: mỗi phản hồi chỉ dùng một vùng input nhỏ |
| Parameter sharing | Chia sẻ tham số: dùng lại trọng số và bias filter giữa các vị trí |
| Stride | Bước di chuyển giữa các vị trí cửa sổ |
| Zero-padding | Đệm các số 0 quanh biên input |
| Dilation | Độ giãn giữa các mẫu bên trong cửa sổ filter |
| Receptive field | Vùng cảm nhận: vùng input gốc có thể ảnh hưởng đến một phản hồi |
| Pooling | Tóm tắt/downsample không gian của từng channel |
| Flatten / FC | Trải thành vector / layer nối mọi input tới từng output |
| ReLU / ELU | Các hàm phi tuyến áp dụng lên tổng có trọng số |
| Logit / softmax | Score class là số thực bất kỳ / chuẩn hóa thành xác suất |
| Cross-entropy | Hàm mất mát phạt việc gán xác suất thấp cho phân phối mục tiêu |
| Residual / skip connection | Phần hiệu chỉnh được học / đường nối bỏ qua weight layer |
| Transfer learning / fine-tuning | Học chuyển giao: dùng lại trọng số / tinh chỉnh trọng số pretrained |

## Câu hỏi ôn tập

1. Vì sao áp dụng filter trên nhiều vị trí thay vì học riêng tại mọi nơi?
2. Output shape và số parameter là bao nhiêu khi convolution 3×3 có C=3, K=4, stride 1 và không padding trên input 8×8?
3. Vì sao 1×1 convolution đổi được số channel?
4. Stride 2 khác dilation 2 thế nào?
5. Padding nào đủ cho SAME theo TensorFlow với I=6, F=3 và S=2?
6. Receptive field sau hai layer 3×3 bằng bao nhiêu khi cả hai stride bằng 1, và khi stride đầu bằng 2?
7. Chỉ ra hai lỗi công thức phân loại trên S24–S25.
8. Vì sao biểu thức max in trên S23 không phải công thức ELU tổng quát?
9. Residual block cộng hay nối dài x và F(x)?
10. Trọng số nào thay đổi khi frozen feature extraction và khi fine-tuning?

> [!question]- Supplementary — gợi ý trả lời
> 1. Sharing giảm số parameter độc lập và dùng lại bộ phát hiện khi một mẫu xuất hiện ở nhiều nơi; đây là giả định có ích, không phải bảo đảm cho mọi tác vụ.
> 2. 6×6×4, với $(3^2\cdot3+1)4=112$ parameter.
> 3. Mỗi filter 1×1 trộn tất cả input channel tại một vị trí; số filter quyết định số output channel.
> 4. Stride giãn các vị trí cửa sổ output; dilation giãn các mẫu input bên trong một cửa sổ.
> 5. Độ dài output 3 và tổng padding 1; 0 ở trước và 1 ở sau là một cách chia hợp lệ theo quy ước đó.
> 6. R=5 cho hai layer stride-1; R=7 nếu layer đầu stride 2 và layer sau stride 1.
> 7. Mẫu số softmax phải cộng các hàm mũ; binary cross-entropy cần dấu âm cho cả hai số hạng log có trọng số.
> 8. Tại z=1 và alpha=1, biểu thức đó cho khoảng 1.718282 thay vì 1; dùng định nghĩa từng đoạn. Muốn khả vi tại 0 còn cần alpha=1.
> 9. Cộng từng phần tử, đòi hỏi shape tương thích.
> 10. Frozen feature extraction chỉ train classifier mới; fine-tuning còn cập nhật các trọng số pretrained được giữ lại và được chọn.

## Tài liệu tham khảo

- Primary lecture: `Lecture5-P4-CNN (local teaching source)`, S1–S38; original kept outside the repository. S37 acknowledges the source materials used by the lecturer.
- Course syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 (MLP and CNN in the teaching plan), §8 (textbooks).
- [Stanford CS231n — Convolutional Neural Networks](https://cs231n.github.io/convolutional-networks/), acknowledged in the lecture; supplementary observations about shared weights and historical sizing.
- [TensorFlow — tf.nn.convolution](https://www.tensorflow.org/api_docs/python/tf/nn/convolution), supplementary cross-correlation, dilation and SAME conventions; accessed 2026-12-12.
- [PyTorch 2.15 — Conv2d](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html), supplementary output-shape convention; accessed 2026-12-12.
- [PyTorch 2.15 — ELU](https://docs.pytorch.org/docs/2.15/generated/torch.nn.ELU.html), supplementary formula comparison; accessed 2026-12-12.
- A. Krizhevsky, I. Sutskever, G. E. Hinton, *ImageNet Classification with Deep Convolutional Neural Networks*, NeurIPS 2012 (credited on S30).
- K. Simonyan, A. Zisserman, *Very Deep Convolutional Networks for Large-Scale Image Recognition*, 2014 (credited on S31).
- K. He, X. Zhang, S. Ren, J. Sun, *Deep Residual Learning for Image Recognition*, CVPR 2016 (credited on S32).

[[vi/Library/artificial-intelligence/multi-layer-perceptron|Trước: MLP]] · [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · [[vi/Library/artificial-intelligence/study-review|Ôn tập]] · [[vi/Library/artificial-intelligence/graph-neural-networks|Tiếp · GNN]]
