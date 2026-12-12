---
title: "Convolution and pooling arithmetic"
note_id: "convolution-arithmetic"
lang: "en"
type: "article"
description: "An independent, executable example of sliding filters, pooling and shape calculations."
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
---

> [!info] Review status
> This is a newly written, independent worked example. Author review is pending. The Python output was checked; that check does not certify every possible application of the formulas.

## Why this matters

A convolutional network processes many small regions with the same weights. Before studying a large architecture, it helps to follow one small calculation and distinguish its output values, shape and learned parameters.

**Roadmap:** 1. Calculate four responses. 2. Compare pooling summaries. 3. Count dimensions and parameters. 4. Reproduce the result in Python.

**Before you start:** you need multiplication, addition and rectangular tables of numbers. The [[Library/artificial-intelligence/index|Artificial Intelligence overview]] places this example in a broader reading sequence.

## One filter, four responses

A **filter** is a small table of weights. At each position, multiply the input window by those weights and add the products. The resulting grid is a **feature map**, or response map. Here the filter is used without reversing its entries, the cross-correlation convention documented for neural-network convolution in the public references below.

Use input `[[0, 1, 2], [3, 4, 5], [6, 7, 8]]` and filter `[[1, -1], [0, 1]]`, with bias 0. **Bias** is an added constant; **stride** is the step between window positions. With stride 1 and no added boundary values, the trace is:

| Position | Calculation | Response |
| --- | --- | --- |
| Top left | 0×1 + 1×(−1) + 3×0 + 4×1 | 3 |
| Top right | 1×1 + 2×(−1) + 4×0 + 5×1 | 4 |
| Bottom left | 3×1 + 4×(−1) + 6×0 + 7×1 | 6 |
| Bottom right | 4×1 + 5×(−1) + 7×0 + 8×1 | 7 |

The same four weights are reused. The response map is `[[3, 4], [6, 7]]`; it has four values, not four separately learned filters.

> [!question]- Check yourself — what changes when the image changes?
> Responses can change while the filter weights stay fixed. Training the filter and applying it to an input are different operations.

## Pooling asks a different question

**Pooling** summarizes a region of a response map. On the entire 2×2 result, max pooling keeps **7**. Average pooling returns **5**, because the four responses sum to **20**. Neither summary learns weights. They answer different questions: the strongest response, or the mean response.

```mermaid
flowchart TD
  X["Input grid"] --> C["Sliding weighted sum"]
  C --> Y["Response map"]
  Y --> M["Max: strongest response"]
  Y --> A["Average: mean response"]
```

> [!question]- Check yourself — does pooling create another filter?
> No. These ordinary max and average operations use the existing responses and have no learned parameters.

## Shape and parameter count

A **channel** is one stream of values at every spatial position. For an input with C channels, each standard F×F filter spans all C channels. K filters produce K output channels. Define I as the length of one input dimension, S as stride, and P_start/P_end as the numbers of padding values on either side. For complete windows without dilation, and one bias per filter:

$$
O=\left\lfloor\frac{I-F+P_{\mathrm{start}}+P_{\mathrm{end}}}{S}\right\rfloor+1.
$$

$$
N=(F^2C+1)K.
$$

The floor discards a final incomplete window. Height and width are calculated separately. This convention follows the public Conv2d reference; other padding policies need their own assumptions.

For a separate shape example, a 7×7×1 input, two 3×3 filters, stride 2 and no padding give 3×3×2 responses and **20** learned parameters. A 2×2 pooling window with stride 1 then gives 2×2×2. Flattening reshapes those responses into **8** values. A fully connected classifier with two outputs has **18** parameters, including biases. Total: **38**. Parameter sharing explains why the convolution parameter count depends on filter dimensions and channels, rather than the number of response cells.

## Reproduce the arithmetic

This is a complete Python program using only built-in operations. The final comments show its checked output. The filters are chosen by hand; the program does not train a model.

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

## Common misconceptions

- A response is a computed value; a parameter is a learned value.
- Moving the filter reuses weights. It does not create new independent weights.
- Pooling is a summary operation, not an activation function or a classifier.
- Shape formulas require stated stride, padding, dilation and bias conventions.

## Summary

| Quantity | What it tells you |
| --- | --- |
| Response map | Values computed for this input |
| Output shape | How many positions and channels are produced |
| Parameter count | How many weights and biases could be learned |
| Pooling summary | A maximum or mean over existing responses |

## Key terms

| Term | Meaning |
| --- | --- |
| Filter | A small weight array reused across positions |
| Feature map | Grid of responses to an input |
| Channel | One value stream per spatial position |
| Stride | Step between window positions |
| Padding | Added boundary values |
| Parameter sharing | Reuse of the same weights and bias |

## Review questions

1. Why does the first example produce a 2×2 map?
2. Does doubling the input width double the number of filter weights?
3. Why do max and average pooling differ on this map?

> [!question]- Answers
> 1. A complete 2×2 window fits at two row and two column positions in a 3×3 input with stride 1.
> 2. No, when filter size, channel counts and bias convention stay fixed.
> 3. Max selects the largest response; average uses every response in the region.

## References

- [PyTorch — Conv2d](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html): cross-correlation convention, output geometry and learned filter dimensions.
- [TensorFlow — tf.nn.convolution](https://www.tensorflow.org/api_docs/python/tf/nn/convolution): channel and stride conventions.

The data, calculations, diagram and Python program on this page were written for this example. They do not reproduce a lecture exercise or claim a trained model result.
