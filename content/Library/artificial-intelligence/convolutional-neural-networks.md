---
title: "Lecture 7.1: Convolutional Neural Networks"
note_id: artificial-intelligence-convolutional-neural-networks
lang: en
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
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source:** `Lecture5-P4-CNN (local teaching source)`, all 38 PDF pages. **(S12)** means PDF page/slide 12; S37 is acknowledgements and S38 is an outro. No original slides or private contact details are published.
> **Reading order:** read after [[Library/artificial-intelligence/multi-layer-perceptron|MLP]]. “7.1” is this site's organizational label; the supplied filename uses `5-P4`. It is not a claim about an official lecture number.
> **Boundaries:** normal text explains the cited slides. **Supplementary** callouts contain added examples, code and explicit corrections. The note is **unreviewed** by the owner. It contains no assignment, project or lab solution.

## Why this lecture matters

An image is not just a long list of numbers. Nearby pixels often form a useful pattern: an edge, a corner or part of an object. A fully connected network can accept those numbers, but it does not build in the idea that the same small pattern can appear in different places (S26–S27).

A **Convolutional Neural Network (CNN, or ConvNet)** uses small learned filters repeatedly across an input. Earlier layers detect simpler patterns; later layers combine them into more complex features (S3–S4). The familiar neuron calculation—weighted sum, bias, activation—remains. What changes is **which inputs connect** and **which weights are shared**.

**Roadmap, following the deck:**

1. Hierarchical features and the convolution operation (S2–S8).
2. Dilated and 1×1 convolution (S9–S10).
3. Pooling and fully connected layers (S11–S13).
4. Filter dimensions, stride, padding and parameter counts (S14–S20).
5. Receptive fields (S21–S22).
6. Activations, softmax and cross-entropy (S23–S25).
7. Motivation, architecture examples and transfer learning (S26–S36).

**Before you start:** [[Library/artificial-intelligence/machine-learning-basics|Machine Learning Basics]] for supervised learning and overfitting, then [[Library/artificial-intelligence/multi-layer-perceptron|MLP]] for weights, bias, activation, forward propagation and gradient descent. You only need to multiply and add small tables of numbers for the first examples. The optional ELU clarification uses derivatives.

## 1. Learning features in a hierarchy

A **feature** is a useful pattern in the input. A **feature map** is a grid recording a filter's response at different positions. A **filter/kernel** is the small set of weights used to look for a pattern. The filters are learned from data, not all drawn by hand (S3–S6).

The output of one convolutional layer becomes the next layer's input. S4 illustrates composing straight edges into a square or combining a curve and an edge into a semicircle. This is the idea of **hierarchical representation**: later features depend on combinations of earlier ones. It does not mean every learned filter has an easy human-readable name.

S2's historical ImageNet/ILSVRC chart illustrates the impact of deeper visual models. It is historical context, not a current leaderboard or an experiment performed for this note.

> [!note] Supplementary — a map of the computation
> This redraw makes the roles in S3 explicit. A real architecture can repeat convolution/activation/pooling blocks or choose a different classifier.
>
> ```mermaid
> flowchart LR
>   X["Image: height x width x channels"] --> C["Convolution: learned local filters"]
>   C --> R["ReLU: element-wise nonlinearity"]
>   R --> P["Pooling: smaller spatial maps"]
>   P --> F["Flatten / classifier"]
>   F --> S["Scores -> softmax probabilities"]
> ```

> [!question]- Check yourself — feature or feature map?
> A filter's weights are its learned detector. Its feature map contains the responses produced when that detector is applied across one input. Changing the input changes the map without necessarily changing the weights.

## 2. Convolution: the same calculation at many positions

### 2.1 Slide, multiply, sum and add a bias

Imagine placing a small window over part of an image, multiplying each visible value by the corresponding filter weight, and adding the products. Move the window and repeat. That is the local computation shown on S5. The **stride** is how far the window moves each time.

The resulting value at each position is written to the corresponding feature-map position. S6–S7 show different filters emphasizing different orientations in the same photograph. More filters give different response maps; they do not mean repeatedly applying one identical detector.

> [!example]- Supplementary — the smallest complete 2D trace
> Use a single input channel, a 2×2 filter, stride 1, no padding and bias 0. The same four weights are reused at every position.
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
> The result is 2×2 because only four complete windows fit. The filter is fixed for this forward pass; training changes it between passes. The full runnable example in §11 reproduces these numbers.

> [!note] Supplementary — convolution versus cross-correlation
> **Observation from TensorFlow's official convolution documentation:** neural-network “convolution” commonly uses cross-correlation: it slides weights without reversing their order. The numerical examples here use that convention. Mathematical convolution flips the kernel. This distinction changes hand calculations with an asymmetric kernel; it does not change the idea of learning local filters. [TensorFlow reference](https://www.tensorflow.org/api_docs/python/tf/nn/convolution).

> [!question]- Check yourself — what is shared?
> Reusing a filter means every spatial position uses the same weights and bias for that output channel. Each position still computes its own response from a different input window.

### 2.2 Channels and multiple filters

A color image can be represented as height × width × **channels**, for example one channel each for red, green and blue. For an input with C channels, a standard F×F filter in these slides actually has **F×F×C weights**. It sees all input channels at one spatial position (S8, S14).

Multiply and sum within every channel, **sum the channel contributions**, then add **one bias for the filter**. This produces one output number. One filter produces one output map; K filters produce K output channels. The output-channel count is not “K times C.”

S8 shows a 5×5×3 image padded to 7×7×3, two 3×3×3 filters and a 3×3×2 output. The displayed geometry corresponds to stride 2. For the top-left output of the first filter, the three channel contributions are 0, 1 and −2; adding its bias 1 gives 0.

> [!example]- Supplementary — recompute the highlighted S8 value
> These small tables are transcribed from the highlighted patch and first filter, not a new dataset. The channel contributions are checked separately before the bias is added.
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

> [!question]- Check yourself — three channels, four filters
> Four standard filters over a three-channel input produce **four** output channels. Each filter has weights across all three input channels. Do not add a separate output channel for every input-channel/filter pair.

## 3. Dilated convolution and 1×1 convolution

### 3.1 Dilation: leave gaps between sampled positions

A filter can inspect a wider area without learning more weights. **Dilated convolution** spaces its sampling positions apart; S9 draws dilation rates 1, 2 and 3. A **receptive field** is the input region that can influence a response; we calculate it more carefully in §6.

> [!example]- Supplementary — same weights, wider reach
> A 3×3 filter has nine spatial weights. With dilation d=2, the weights sample positions two cells apart, spanning a 5×5 region. The effective width is $F_{\mathrm{eff}}=d(F-1)+1=2(3-1)+1=5$. There are still nine learned spatial weights per input channel; the gaps do not introduce extra learned coefficients. Dilation and stride differ: dilation spaces samples **within** one window; stride spaces **successive window positions**.

> [!question]- Check yourself — dilation or stride?
> Looking at every second input cell inside a filter window is dilation. Moving the entire window by two cells between outputs is stride. Neither operation alone changes the number of filter weights when F, C and K are fixed.

### 3.2 A 1×1 filter still combines channels

A 1×1 convolution examines one spatial position at a time, but that position contains a vector of channel values. Its weights combine that vector. S10 uses D₁ such filters to turn a W×H×D feature block into W×H×D₁ with stride 1 and no padding. D₁ can be larger or smaller than D.

> [!example]- Supplementary — two channels into one
> At one pixel, channels `[2, 3]`, weights `[1, -1]` and bias 0 give $2(1)+3(-1)=-1$. Repeating this channel mixing at every pixel is not merely copying pixels. One 1×1 filter has C weights plus one bias under the convention of S20.

> [!question]- Check yourself — does 1×1 always preserve depth?
> No. It preserves height/width under stride 1 and no padding, but the number of filters sets the new channel count.

## 4. Pooling and the fully connected layer

### 4.1 Pooling: summarize a small region

**Downsampling** means reducing spatial resolution. A **pooling** layer replaces each small region of a feature map with a summary. It operates independently on each channel, so it reduces height/width without mixing channels (S11–S12).

- **Max pooling** keeps the largest response in a region.
- **Average pooling** keeps the arithmetic mean.
- **L2-norm pooling**, also named on S11, summarizes a region using the square root of the sum of squared values.

> [!example]- Supplementary — max and average are different summaries
> Pool the 2×2 response map from §2: `[[4, 3], [1, 7]]`. Max pooling gives **7**; average pooling gives $(4+3+1+7)/4=3.75$. The region contains the same values, but the question differs: strongest response versus mean response.

S11 links pooling to some spatial invariance and controlling overfitting. S20 clarifies that ordinary max/average pooling has **zero learned parameters**.

> [!note] Supplementary — fewer activations is not fewer pooling weights
> Pooling reduces stored responses, called **activations**, and can reduce the parameter count of a later fully connected layer. It does not delete trainable weights from the pooling layer: ordinary max/average pooling has none. A small translation may preserve a region's maximum, but crossing a pooling boundary can still change the result.

> [!question]- Check yourself — 6×6×4 through 2×2 pooling
> With stride 2 and no padding, the output is 3×3×4. Pooling changes the two spatial dimensions, keeps the four channels and learns no parameters.

### 4.2 Flattening and classification

**Flattening** reshapes a feature volume into a vector; it does not learn a transformation. A **fully connected (FC)** layer connects every input number in that vector to each output neuron. Near the end of a CNN, it can produce one score for each class (S13).

> [!example]- Supplementary — keep track of what is learned
> A 3×3×4 volume flattens into 36 numbers. An FC layer with three outputs has 36 weights plus one bias per output: $(36+1)3=111$ parameters. Flatten itself has zero. A class score is not yet a probability; §7 explains softmax.

> [!question]- Check yourself — can flatten change the values?
> Reshaping changes their arrangement, not the values or their count. The following FC layer performs a learned calculation.

## 5. Shapes, stride, padding and parameter counts

### 5.1 Name every dimension before calculating

S14–S20 use the following symbols. For clarity, the table concerns square inputs/filters; apply the same spatial calculation separately to height and width for a rectangle.

| Symbol | Meaning |
| --- | --- |
| I | Input length along one spatial dimension |
| F | Filter width/height, before dilation |
| C | Input-channel count |
| K | Number of output filters/channels |
| S | Stride, the window-position step |
| P_start, P_end | Zero-padding before/after the input along that dimension |
| O | Output length along that dimension |

S15 illustrates stride 2. **Zero-padding** adds zeros around the boundary (S16). Padding changes which windows fit; it does not add learned input values.

S18 writes the output expression without rounding. For complete windows, the calculation consistent with dropping an incomplete final window is:

$$
O=\left\lfloor\frac{I-F+P_{\mathrm{start}}+P_{\mathrm{end}}}{S}\right\rfloor+1.
$$

> [!note] Supplementary — when the floor matters
> If the numerator is divisible by S, this is exactly the printed S18 expression. Otherwise a fractional output size is not a valid number of cells. For I=6, F=3, S=2 and no padding, windows start at 0 and 2, giving O=2. A start at 4 would overrun the input. This is the whole-window convention used in the code; [PyTorch Conv2d](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html) also specifies a floor in its output shape.

### 5.2 Valid, same and full

S17 distinguishes three padding modes:

| Mode | Main idea | Important condition |
| --- | --- | --- |
| Valid | No padding | Only complete windows are used |
| Same | Target output length approximately input/stride, rounded up | With stride 1, preserves spatial size |
| Full | Include positions where the filter overlaps the input edges | For stride 1, pad F−1 on both sides |

> [!example]- Supplementary — derive SAME instead of guessing P
> **Observation from TensorFlow's documented SAME convention:** set $O=\lceil I/S\rceil$, then $P_{\mathrm{total}}=\max((O-1)S+F_{\mathrm{eff}}-I,0)$. Split that total between the two sides. For I=6, F=3, S=2: O=3 and total padding is 1; putting 0 before and 1 after is sufficient. Symmetric padding is not always the minimal choice. For stride 1 and odd F without dilation, symmetric $P=(F-1)/2$ preserves size. “Same” does not mean output equals input size when stride exceeds 1. [TensorFlow reference](https://www.tensorflow.org/api_docs/python/tf/nn/convolution).
>
> For a full-mode example with I=5, F=3 and stride 1, two zeros on each side give O=7. S17 also shows a range of start-padding alignments; this numeric example states its stride and symmetric-padding assumptions explicitly.

>
> With dilation, replace F in the output formula by the effective width $F_{\mathrm{eff}}=d(F-1)+1$ (supplementary extension of S9 and S18).

### 5.3 Count weights, not output cells

The parameter formulas on S20 include a bias:

$$
N_{\mathrm{conv}}=(F^2C+1)K,\qquad
N_{\mathrm{pool}}=0,\qquad
N_{\mathrm{FC}}=(N_{\mathrm{in}}+1)N_{\mathrm{out}}.
$$

Each convolution filter has F²C weights and one shared bias. Reusing it at more positions creates more activations, not more copies of the learned parameters. A pooling layer keeps its input-channel count; an FC layer's output count is chosen for its purpose. The slide's typical choices, such as K=2C or pooling stride equal to its window width, are examples rather than constraints.

> [!example]- Supplementary — a complete shape-and-parameter table
> Take an 8×8×3 input and three output classes. No batch dimension is shown.
>
> | Stage | Output shape | Learned parameters |
> | --- | --- | --- |
> | Conv: F=3, K=4, S=1, no padding | 6×6×4 | $(3^2\cdot3+1)4=112$ |
> | ReLU | 6×6×4 | 0 |
> | Max pool: F=2, S=2 | 3×3×4 | 0 |
> | Flatten | 36 | 0 |
> | FC: three outputs | 3 | $(36+1)3=111$ |
> | Softmax | 3 probabilities | 0 |
>
> Total: **223** learned parameters. The code in §11 recomputes the shapes and counts. This toy network is separate from the single-channel trace used there.

> [!question]- Check yourself — double image width, same filters
> If only the input resolution changes, a convolution with fixed F, C and K keeps the same number of learned parameters. Its output map and computation grow. A following FC layer can gain parameters if its flattened input gets larger.

## 6. Receptive field: how much of the original image is visible?

A response in a deeper layer depends on a region of the **original input**, not just one cell in the preceding map. This is its **receptive field** (S21). Stacking local layers lets a later response combine wider context.

S21 gives, for square filters without dilation:

$$
R_k=1+\sum_{j=1}^{k}(F_j-1)\prod_{i=0}^{j-1}S_i,\qquad S_0=1.
$$

S22 uses two 3×3 layers with stride 1: $R_2=1+2\cdot1+2\cdot1=5$. Think of the first layer's neighboring responses: each already sees a 3×3 patch; combining three adjacent responses extends the total span to five, not nine.

> [!example]- Supplementary — a step-by-step way to use the formula
> Track a field size R and a **jump** J, the spacing between neighboring responses measured in original-input cells. Start with R=1, J=1. At a layer, update $R\leftarrow R+(F-1)J$ using the old J, then $J\leftarrow JS$. Two 3×3/stride-1 layers give R=3 then 5. If the first layer instead has stride 2, its R is still 3 but J becomes 2; the second layer adds 4, so R=7. Use effective filter width when extending this calculation to dilation. At padded borders, part of the nominal region can be padding rather than actual image pixels.

> [!question]- Check yourself — kernel size or receptive field?
> A second 3×3 layer still has 3×3 filters over its immediate input, but after two stride-1 layers a response can depend on a 5×5 region of the original image. These are different measurements.

## 7. Activations, probabilities and loss

### 7.1 ReLU, leaky ReLU and ELU

A convolution first computes weighted sums. An **activation function** then transforms each sum. **ReLU**, Rectified Linear Unit, keeps positive values and replaces negative values by zero. S23 applies it element-wise, introducing nonlinearity without changing the feature-map shape:

$$
g_{\mathrm{ReLU}}(z)=\max(0,z),\qquad
g_{\mathrm{leaky}}(z)=\max(\epsilon z,z),\quad 0<\epsilon\ll1.
$$

> [!example]- Supplementary — follow the numbers
> ReLU maps `[-2, 0, 3]` to `[0, 0, 3]`. Leaky ReLU with epsilon=0.1 maps the same values to `[-0.2, 0, 3]`. The small negative slope allows a gradient on the negative side; it does not change the output shape or add a learned filter.

S23 also presents **ELU**, Exponential Linear Unit, with a negative saturating branch.

> [!note] Supplementary — S23 ELU correction
> The slide prints $\max(\alpha(e^z-1),z)$ and says ELU is differentiable everywhere while taking alpha much smaller than 1. **Observation from the official ELU definition:** use the piecewise function
>
> $$
> g_{\mathrm{ELU}}(z)=\begin{cases}z,&z>0,\\\alpha(e^z-1),&z\le0.\end{cases}
> $$
>
> At z=1, alpha=1, the printed max gives about **1.718282**, but ELU gives **1**. At zero the left derivative is alpha and the right derivative is 1, so differentiability there requires alpha=1. Keep the corrected piecewise definition distinct from the slide's expression. [Official ELU reference](https://docs.pytorch.org/docs/2.15/generated/torch.nn.ELU.html).

> [!question]- Check yourself — why an activation?
> It introduces a nonlinear response after the weighted sum. ReLU does not downsample, mix channels or learn new weights. Pooling and convolution have separate roles.

### 7.2 Softmax: turn scores into a probability vector

An FC layer can output any real-valued **scores**, also called **logits**. **Softmax** converts them to nonnegative class probabilities summing to one (S24).

> [!note] Supplementary — S24 softmax denominator correction
> The printed denominator is $\sum_j x_j$, but the denominator must sum the **exponentials**. With logits z, use
>
> $$
> p_i=\frac{e^{z_i}}{\sum_{j=1}^{n}e^{z_j}}.
> $$
>
> This follows by dividing every positive exponential by the total of all exponentials. For numerical stability, subtract $m=\max_j z_j$ from every logit before exponentiating; the common factor cancels from numerator and denominator. This avoids unnecessarily large exponentials without changing the probabilities.

> [!example]- Supplementary — recompute the three score rows on S24
>
> | Logits | Softmax probabilities, rounded to six decimals |
> | --- | --- |
> | [5, 4, 2] | [0.705385, 0.259496, 0.035119] |
> | [4, 2, 8] | [0.017943, 0.002428, 0.979629] |
> | [4, 4, 1] | [0.487856, 0.487856, 0.024289] |
>
> The slide rounds more coarsely. Rounded entries need not sum to exactly one; compute with unrounded values. Equal logits receive equal probabilities.

> [!question]- Check yourself — scores, probabilities or labels?
> Logits are unrestricted real numbers. Softmax probabilities sum to one before rounding. Choosing the largest probability produces a predicted class label. These are three different objects.

### 7.3 Cross-entropy: penalize probability assigned away from the target

A **loss** is a number minimized during training. S25 defines **cross-entropy/log loss** between a target distribution p(x) and predicted distribution q(x):

$$
H(p,q)=-\sum_x p(x)\log q(x).
$$

For a one-hot class target, only the correct class has target value 1. Its loss is therefore minus the log of the predicted probability for that class. A confident correct prediction has smaller loss than a confident wrong prediction.

> [!note] Supplementary — S25 binary cross-entropy sign correction
> The slide's final formula has a plus before the second term. For target y and predicted probability p of class 1, both log terms must be inside the leading negative:
>
> $$
> L=-\left[y\ln p+(1-y)\ln(1-p)\right].
> $$
>
> At y=0 and p=0.25, this gives $-\ln(0.75)\approx0.287682$. The printed sign would give a negative value instead. This is a direct consequence of the slide's preceding general cross-entropy formula. Natural logarithms are used for all loss values in this note.

> [!note] Supplementary — connect back to MLP training
> A forward pass computes feature maps, logits and a loss. Back-propagation applies the chain rule to that loss; gradient descent changes the convolution and classifier weights. Because a filter is reused, its gradient receives contributions from all positions where it was used. Pooling and ReLU change how signals flow but ordinary max/average pooling and ReLU add no trainable weights. This explains what “learn the filters automatically” means; the tiny forward example below does not claim to train a model.

> [!question]- Check yourself — target probability 1
> With a one-hot target, assigning probability 1 to its correct class gives loss $-\ln1=0$. Reducing that probability increases the loss. The loss depends on the target, whereas softmax itself does not need a target label.

## 8. Why local connectivity and sharing help

S26–S27 return to the motivation after the layer calculations. A **fully connected** unit sees every input; a **locally connected** unit sees a small region. **Parameter sharing** goes further: it reuses one detector at different locations. Local connectivity alone does not imply sharing.

S26's grayscale illustration has a 1000×1000 input and one million hidden units: full connectivity needs about $10^{12}$ weights. Restricting each unit to a 10×10 patch gives $10^8$ weights before considering sharing or biases. These are schematic counts, not a trained architecture's measured performance.

The spatial organization encodes a **prior**: nearby pixels often belong to a related local pattern, and a useful pattern can appear in several places. S27 associates this restriction with fewer parameters and less opportunity to overfit; it is not a guarantee that overfitting disappears.

> [!note] Supplementary — equivariance is not invariance
> **Translation** means shifting an image. Convolution commonly gives translation **equivariance**: away from boundary effects, an aligned shift in the input shifts the response map. **Invariance** would mean the final result stays unchanged. Pooling can reduce sensitivity to some small shifts, but convolution plus pooling does not guarantee exact invariance to every translation. This qualifies the brief “translation invariance” wording on S27.

S27–S28 connect orientation-sensitive filters to visual-cortex observations: different neurons respond to edges with different orientations, and the illustrated hierarchy expands from edges to shapes, objects and faces. This is motivation, not a claim that CNNs reproduce the brain in full.

> [!question]- Check yourself — locally connected versus convolutional
> Both use local input regions. A locally connected layer can use different weights at each position; a convolutional layer in this lecture reuses the same weights across positions within an output channel.

## 9. Architecture examples: AlexNet, VGG and ResNet

S29 compares historical models using accuracy, operations and parameter size. There is more than one axis to compare: adding depth or parameters does not by itself guarantee a better choice.

| Model in the deck | What to notice | Source |
| --- | --- | --- |
| AlexNet (2012) | Repeated convolution/pooling, then dense classification; the drawing also includes local response normalization | S30 |
| VGG16 (2014) | Repeated small convolutions and spatial downsampling, followed by FC layers | S31 |
| ResNet (2016) | Residual/skip paths make much deeper networks easier to optimize | S32–S33 |

S31's spatial sequence is 224 → 112 → 56 → 28 → 14 → 7, while the number of channels grows. S32 names ResNet variants with 34, 50, 101 and 152 layers.

A **residual block** learns a function F(x) that is added to its input x: the diagram on S33 shows **F(x)+x**, followed by ReLU.

> [!note] Supplementary — redraw the residual path
>
> ```mermaid
> flowchart LR
>   X["x"] --> A["Weight layer -> ReLU -> weight layer"]
>   A -->|"F(x)"| ADD(("+"))
>   X -->|identity x| ADD
>   ADD --> R["ReLU"] --> Y["Output"]
> ```
>
> F(x) and x must have compatible shapes for element-wise addition. For a small numeric example, x=[1, 2] and F(x)=[0.1, -0.2] give [1.1, 1.8] before the final activation. The shortcut does not concatenate the vectors.

S33 reports ResNet50 versus VGG as 5.25% versus 7.1% top-5 error, about 25M versus 138M parameters, and 3.8B versus 15.3B FLOPs. Treat these as **the slide's historical comparison**: “superior in all vision tasks” is broader than the evidence of one comparison. They are not new experimental results or a universal ranking.

> [!example]- Going further — Supplementary: do not infer missing AlexNet padding
> S30's drawing labels a 224 input and a 55 first feature-map width. With F=11, S=4 and no padding, the whole-window formula gives 54 for I=224, but 55 for I=227. The figure does not specify all preprocessing/padding details; do not infer a missing convention just from the picture. **Observation:** the [CS231n discussion](https://cs231n.github.io/convolutional-networks/) also points out this historical sizing ambiguity. The general shape rule is the reliable calculation tool.

> [!question]- Check yourself — what does the skip connection add?
> It adds an identity path carrying x around the weight layers, then combines it with F(x). It does not remove the learned residual branch or make every deeper model automatically superior.

## 10. Transfer learning and fine-tuning

Training from scratch can be expensive. **Pretrained weights** are weights already learned on another dataset. **Transfer learning** reuses them for a new task. S34 removes final layers and uses the remaining CNN as a feature extractor for another classifier.

**Freeze** means do not update selected weights during training. **Fine-tuning** means continue training some or all pretrained weights for the new task (S35–S36). The suggested sequence is:

1. Remove/replace the old task's final classifier.
2. Freeze the retained feature-extractor weights.
3. Train the new classifier for a few epochs, where an epoch is one pass over the training set.
4. If appropriate, unfreeze the deepest layers or the whole network.
5. Fine-tune with a smaller learning rate, the size of a weight-update step.

S36 relates the strategy to training-set size: small data often motivates freezing more layers; more data can support adapting more of the network. This is guidance, not a substitute for evaluating the new task.

> [!note] Supplementary — the classifier has weights; softmax alone does not
> S36 informally says “trains weights on softmax.” Read that as training the classifier producing the logits before softmax. Softmax is a fixed normalization, with no weight matrix to train. Frozen layers can still compute features in a forward pass; freezing does not mean deleting them.

> [!question]- Check yourself — feature extraction versus fine-tuning
> With frozen feature extraction, pretrained CNN weights stay fixed and a new classifier is trained. With fine-tuning, selected pretrained weights are updated as well. Replacing the classifier alone does not adapt every earlier filter.

## 11. Supplementary — runnable forward pass and arithmetic checks

> [!example]- Supplementary — complete Python forward pass, no external dependency
> Run this as a whole program. The weights are deliberately chosen for study; no dataset download or training is implied. It follows convolution → ReLU → pooling → linear classifier → softmax → target loss.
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

> [!example]- Supplementary — shapes, receptive fields and corrected formulas
> This independent program recomputes the shape table, receptive-field examples, all three S24 probability rows, and the sign/ELU counterexamples. The expected output is included as trailing comments.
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

## Common misconceptions and important distinctions

- **Input channels versus output filters:** each standard filter spans C input channels; K filters produce K output channels.
- **Parameter versus activation:** shared weights are learned values; feature-map cells are input-dependent responses.
- **Stride versus dilation:** move the window versus space the samples inside it.
- **Padding versus learned data:** added zeros affect geometry, not the number of filter weights.
- **ReLU versus pooling:** element-wise nonlinearity versus spatial downsampling.
- **Softmax versus cross-entropy:** normalize scores versus evaluate them against a target.
- **Freezing versus removing:** keep a layer's computation but stop its weight updates versus take that layer out.
- **Equivariance versus invariance:** shift the feature map versus keep an output unchanged.

## Summary

| Question | Main answer |
| --- | --- |
| What does a CNN learn? | Filters that compose local responses into higher-level features |
| Why does one filter work across the image? | It reuses weights at different spatial positions |
| What sets the output channels? | The number of filters K |
| How do shapes change? | Window size, stride, padding and dilation determine the spatial geometry |
| How many convolution parameters? | $(F^2C+1)K$ with one bias per filter |
| What does pooling learn? | Ordinary max/average pooling learns no weights |
| What does a receptive field measure? | Original-input region influencing a response |
| How do class scores become probabilities? | Softmax with a sum of exponentials in the denominator |
| What is the training objective here? | Cross-entropy, with the corrected negative signs |
| Why reuse a pretrained model? | Reuse learned features; optionally fine-tune them for a new task |

## Key terms

| Term | Plain meaning |
| --- | --- |
| Pixel / channel | A spatial image location / one value stream at each location |
| Filter / kernel | A learned local weight array |
| Feature map / activation | A grid of filter responses / a computed intermediate value |
| Hierarchical features | More complex patterns built from earlier responses |
| Local connectivity | Each response uses only a local spatial input region |
| Parameter sharing | Reusing a filter's weights and bias across positions |
| Stride | Step between window positions |
| Zero-padding | Zeros added around input boundaries |
| Dilation | Spacing between samples within the filter window |
| Receptive field | Original-input region that can influence a response |
| Pooling | Spatial summarization/downsampling of each channel |
| Flatten / FC | Reshape into a vector / a layer connecting every input to each output |
| ReLU / ELU | Nonlinear functions applied to weighted sums |
| Logit / softmax | Unrestricted class score / normalization into probabilities |
| Cross-entropy | Loss penalizing low probability on the target distribution |
| Residual / skip connection | Learned correction / a path bypassing weight layers |
| Transfer learning / fine-tuning | Reusing learned weights / adapting pretrained weights further |

## Review questions

1. Why is a filter applied across positions rather than learned separately everywhere?
2. What are the output shape and parameter count for a 3×3 convolution with C=3, K=4, stride 1 and no padding on an 8×8 input?
3. Why can 1×1 convolution change channel count?
4. What is the difference between stride 2 and dilation 2?
5. What padding is sufficient for TensorFlow-style SAME with I=6, F=3 and S=2?
6. What are the receptive fields after two 3×3 layers when both strides are 1, and when the first stride is 2?
7. Identify the two classification-formula errors in S24–S25.
8. Why is the printed S23 max expression not a general ELU formula?
9. Does a residual block add or concatenate x and F(x)?
10. Which weights change in frozen feature extraction versus fine-tuning?

> [!question]- Supplementary — suggested answers
> 1. Sharing reduces independent parameters and reuses a detector for a pattern appearing in multiple places; it is a useful assumption, not a guarantee for every task.
> 2. 6×6×4, with $(3^2\cdot3+1)4=112$ parameters.
> 3. Each 1×1 filter mixes all input channels at one position, and the number of filters sets the output-channel count.
> 4. Stride spaces output-window positions; dilation spaces the input samples inside one window.
> 5. Output length 3 and total padding 1; 0 before and 1 after is one valid split under that convention.
> 6. R=5 for two stride-1 layers; R=7 if the first layer has stride 2 and the second stride 1.
> 7. Softmax must sum exponentials in its denominator; binary cross-entropy needs a minus on both weighted log terms.
> 8. At z=1 and alpha=1 it produces about 1.718282 instead of 1; use the piecewise definition. Differentiability at zero additionally requires alpha=1.
> 9. Element-wise addition, requiring compatible shapes.
> 10. Frozen feature extraction trains the new classifier only; fine-tuning also updates selected retained pretrained weights.

## References

- Primary lecture: `Lecture5-P4-CNN (local teaching source)`, S1–S38; original kept outside the repository. S37 acknowledges the source materials used by the lecturer.
- Course syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 (MLP and CNN in the teaching plan), §8 (textbooks).
- [Stanford CS231n — Convolutional Neural Networks](https://cs231n.github.io/convolutional-networks/), acknowledged in the lecture; supplementary observations about shared weights and historical sizing.
- [TensorFlow — tf.nn.convolution](https://www.tensorflow.org/api_docs/python/tf/nn/convolution), supplementary cross-correlation, dilation and SAME conventions; accessed 2026-12-12.
- [PyTorch 2.15 — Conv2d](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Conv2d.html), supplementary output-shape convention; accessed 2026-12-12.
- [PyTorch 2.15 — ELU](https://docs.pytorch.org/docs/2.15/generated/torch.nn.ELU.html), supplementary formula comparison; accessed 2026-12-12.
- A. Krizhevsky, I. Sutskever, G. E. Hinton, *ImageNet Classification with Deep Convolutional Neural Networks*, NeurIPS 2012 (credited on S30).
- K. Simonyan, A. Zisserman, *Very Deep Convolutional Networks for Large-Scale Image Recognition*, 2014 (credited on S31).
- K. He, X. Zhang, S. Ren, J. Sun, *Deep Residual Learning for Image Recognition*, CVPR 2016 (credited on S32).

[[Library/artificial-intelligence/multi-layer-perceptron|Previous: MLP]] · [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · [[Library/artificial-intelligence/study-review|Study review]] · [[Library/artificial-intelligence/graph-neural-networks|Next · GNN]]
