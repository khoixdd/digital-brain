---
title: "Tính convolution và pooling"
note_id: "convolution-arithmetic"
lang: "vi"
type: "article"
description: "Ví dụ độc lập có thể thực thi về filter trượt, pooling và cách tính shape."
created: "2026-12-12"
modified: "2026-12-12"
content_status: "complete"
review_status: "unreviewed"
source_type: "independent"
copyright_review: "cleared"
rights_basis: "New editorial text and original examples written for this library; no restricted source text or figures reproduced."
visibility: "default"
publish: true
subject: "artificial-intelligence"
sources: ["https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html", "https://www.tensorflow.org/api_docs/python/tf/nn/convolution"]
tags: ["artificial-intelligence", "convolution", "worked-example"]
translation_status: current
source_revision: "e9743beb458a"
---

> [!info] Trạng thái rà soát
> Đây là ví dụ mới được viết độc lập. Tác giả chưa hoàn thành rà soát. Output Python đã được kiểm tra; phép kiểm tra đó không chứng nhận mọi ứng dụng có thể có của công thức.

## Vì sao cần hiểu phép tính này?

Convolutional network xử lý nhiều vùng nhỏ bằng cùng một tập trọng số. Trước khi học kiến trúc lớn, nên theo dõi một phép tính nhỏ và phân biệt giá trị output, shape và parameter được học.

**Lộ trình:** 1. Tính bốn phản hồi. 2. So sánh các cách pooling. 3. Đếm kích thước và parameter. 4. Tái hiện bằng Python.

**Trước khi bắt đầu:** cần biết nhân, cộng và bảng số hình chữ nhật. [[vi/Library/artificial-intelligence/index|Tổng quan Artificial Intelligence]] đặt ví dụ này trong hướng đọc rộng hơn.

## Một filter, bốn phản hồi

**Filter** là bảng trọng số nhỏ. Ở mỗi vị trí, nhân cửa sổ input với các trọng số rồi cộng các tích. Lưới kết quả gọi là **feature map**, hay map phản hồi. Ở đây filter được dùng mà không đảo thứ tự phần tử, theo quy ước cross-correlation của convolution trong neural network được tài liệu công khai bên dưới mô tả.

Dùng input `[[0, 1, 2], [3, 4, 5], [6, 7, 8]]` và filter `[[1, -1], [0, 1]]`, với bias 0. **Bias** là hằng số cộng thêm; **stride** là bước giữa các vị trí cửa sổ. Với stride 1 và không thêm giá trị ở biên, tính từng bước như sau:

| Vị trí | Phép tính | Phản hồi |
| --- | --- | --- |
| Trên trái | 0×1 + 1×(−1) + 3×0 + 4×1 | 3 |
| Trên phải | 1×1 + 2×(−1) + 4×0 + 5×1 | 4 |
| Dưới trái | 3×1 + 4×(−1) + 6×0 + 7×1 | 6 |
| Dưới phải | 4×1 + 5×(−1) + 7×0 + 8×1 | 7 |

Cùng bốn trọng số được dùng lại. Map phản hồi là `[[3, 4], [6, 7]]`; nó có bốn giá trị, không phải bốn filter được học riêng.

> [!question]- Tự kiểm tra — đổi ảnh thì thứ gì thay đổi?
> Phản hồi có thể đổi trong khi trọng số filter giữ nguyên. Training filter và áp dụng filter lên input là hai thao tác khác nhau.

## Pooling trả lời câu hỏi khác

**Pooling** tóm tắt một vùng trong map phản hồi. Trên toàn bộ kết quả 2×2, max pooling giữ **7**. Average pooling trả về **5**, vì bốn phản hồi có tổng **20**. Không phép tóm tắt nào học trọng số. Chúng trả lời hai câu hỏi khác nhau: phản hồi mạnh nhất hay phản hồi trung bình.

```mermaid
flowchart TD
  X["Input grid"] --> C["Sliding weighted sum"]
  C --> Y["Response map"]
  Y --> M["Max: strongest response"]
  Y --> A["Average: mean response"]
```

> [!question]- Tự kiểm tra — pooling có tạo filter khác không?
> Không. Max và average thông thường dùng các phản hồi sẵn có, không có parameter được học.

## Shape và số parameter

**Channel** là một luồng giá trị tại mỗi vị trí không gian. Với input có C channel, mỗi filter F×F thông thường trải trên cả C channel. K filter tạo K output channel. Gọi I là độ dài một chiều input, S là stride và P_start/P_end là số giá trị padding ở mỗi phía. Khi lấy cửa sổ đầy đủ, không dilation và có một bias cho mỗi filter:

$$
O=\left\lfloor\frac{I-F+P_{\mathrm{start}}+P_{\mathrm{end}}}{S}\right\rfloor+1.
$$

$$
N=(F^2C+1)K.
$$

Floor bỏ cửa sổ cuối không đầy đủ. Chiều cao và chiều rộng được tính riêng. Quy ước này theo tài liệu Conv2d công khai; chính sách padding khác cần giả định riêng.

Xét ví dụ shape riêng: input 7×7×1, hai filter 3×3, stride 2 và không padding cho phản hồi 3×3×2 cùng **20** parameter được học. Cửa sổ pooling 2×2 với stride 1 tiếp theo cho 2×2×2. Flatten đổi hình dạng thành **8** giá trị. Fully connected classifier hai output có **18** parameter, tính cả bias. Tổng: **38**. Parameter sharing giải thích vì sao số parameter convolution phụ thuộc kích thước filter và channel, thay vì số ô phản hồi.

## Tái hiện phép tính

Đây là chương trình Python hoàn chỉnh chỉ dùng phép toán có sẵn. Comment cuối ghi output đã kiểm tra. Filter được chọn bằng tay; chương trình không training mô hình.

```python
# Original synthetic data for this worked example; no dataset is needed.
x = [[0, 1, 2], [3, 4, 5], [6, 7, 8]]
w = [[1, -1], [0, 1]]
y = [[sum(x[r+u][c+v] * w[u][v] for u in range(2) for v in range(2))
      for c in range(2)] for r in range(2)]
pooled_max = max(value for row in y for value in row)
pooled_mean = sum(map(sum, y)) / 4
side = (7 - 3) // 2 + 1
conv_parameters = (3 * 3 * 1 + 1) * 2
flat = 2 * 2 * 2
classifier_parameters = (flat + 1) * 2
assert y == [[3, 4], [6, 7]]
assert side == 3
assert conv_parameters + classifier_parameters == 38
print("Responses:", y)
print("Max and average:", pooled_max, pooled_mean)
print("Convolution shape:", (side, side, 2))
print("Parameters:", conv_parameters, classifier_parameters, conv_parameters + classifier_parameters)
# Responses: [[3, 4], [6, 7]]
# Max and average: 7 5.0
# Convolution shape: (3, 3, 2)
# Parameters: 20 18 38
```

## Những hiểu lầm thường gặp

- Phản hồi là giá trị được tính; parameter là giá trị được học.
- Di chuyển filter dùng lại trọng số, không tạo trọng số độc lập mới.
- Pooling là phép tóm tắt, không phải activation function hay classifier.
- Công thức shape cần nêu quy ước stride, padding, dilation và bias.

## Tóm tắt

| Đại lượng | Cho biết điều gì? |
| --- | --- |
| Map phản hồi | Giá trị tính được cho input này |
| Output shape | Số vị trí và channel được tạo |
| Số parameter | Số trọng số và bias có thể được học |
| Kết quả pooling | Giá trị lớn nhất hoặc trung bình của các phản hồi sẵn có |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Filter | Bộ lọc: mảng trọng số nhỏ dùng lại qua các vị trí |
| Feature map | Bản đồ phản hồi đối với input |
| Channel | Kênh: một luồng giá trị tại mỗi vị trí không gian |
| Stride | Bước giữa các vị trí cửa sổ |
| Padding | Giá trị đệm thêm ở biên |
| Parameter sharing | Chia sẻ tham số: dùng lại cùng trọng số và bias |

## Câu hỏi ôn tập

1. Vì sao ví dụ đầu tạo map 2×2?
2. Gấp đôi chiều rộng input có gấp đôi số trọng số filter không?
3. Vì sao max và average pooling khác nhau trên map này?

> [!question]- Đáp án
> 1. Cửa sổ 2×2 đầy đủ đặt được ở hai vị trí hàng và hai vị trí cột trên input 3×3 với stride 1.
> 2. Không, khi kích thước filter, số channel và quy ước bias giữ nguyên.
> 3. Max chọn phản hồi lớn nhất; average dùng mọi phản hồi trong vùng.

## Tài liệu tham khảo

- [PyTorch — Conv2d](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html): cross-correlation convention, output geometry and learned filter dimensions.
- [TensorFlow — tf.nn.convolution](https://www.tensorflow.org/api_docs/python/tf/nn/convolution): channel and stride conventions.

The data, calculations, diagram and Python program on this page were written for this example. They do not reproduce a lecture exercise or claim a trained model result.
