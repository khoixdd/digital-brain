---
title: Lecture 6.1 — Multi-Layer Perceptron
note_id: artificial-intelligence-multi-layer-perceptron
lang: en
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

> [!info] How to read this note
> **Source.** Lecture slides `Lecture6-P1-MLP (local teaching source)`. **(S12)** = slide 12. Many slides are figures (network drawings, learning curves, error surfaces); they are described in words or redrawn.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked numbers and code that are not on the slides.
> **Sign conventions.** The slides mix two equivalent conventions for the error: $e = Y - Y_d$ with "$w \leftarrow w - \Delta w$" (S15, S25–S34), and the textbook convention $e = Y_d - Y$ with "$w \leftarrow w + \Delta w$" (the tables of S16 and S35, and the momentum rule of S47). This note keeps the slide formulas and points out where the convention changes.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Decision trees ([[Library/artificial-intelligence/id3-decision-tree|Lecture 5.2]]) split the input space with simple yes/no questions. **Neural networks** learn smoother, more flexible functions by combining many simple units, each computing a weighted sum of its inputs followed by an activation function; what the network knows is stored in its **weights**. This lecture starts with a single **perceptron**, shows what it can learn (AND, OR) and what it cannot (XOR), then stacks units into a **multi-layer perceptron (MLP)** that can, and derives **back-propagation**, the chain-rule procedure that computes how to change every weight to reduce the error. It ends with gradient descent's pitfalls and tricks that speed up training. Exams ask you to compute a perceptron's output and one learning-rule update, explain why XOR needs a hidden layer, and carry out one forward pass and one back-propagation step by hand.

This lecture completes syllabus outcome G2.5, "illustrate ID3 decision trees and multi-layer perceptrons on prepared datasets" (syllabus §4, §5); Lecture 5.2 covered ID3. The lecture has four parts:

1. **Artificial neural networks** (S3–S11): the biological motivation and the vocabulary of neurons, weights and layers.
2. **The perceptron** (S12–S19): a single neuron with a hard limiter, its learning rule, and why it can learn AND and OR but not XOR.
3. **The multi-layer perceptron (MLP)** and **back-propagation** (S20–S38): stacking sigmoid neurons into layers and deriving the gradient of the error with the chain rule.
4. **Gradient descent** and ways to **accelerate learning** (S39–S52): local minima, plateaus and saddle points; tanh, momentum and adaptive learning rates.

Three quizzes on a small 3-2-3 network close the lecture (S53–S55).

**Learning objectives.** After this lecture you should be able to:

- map the parts of a biological neuron to an artificial neuron and explain what the weights store;
- compute a perceptron's output, apply the perceptron learning rule, and explain why a single perceptron cannot learn XOR;
- run a forward pass through an MLP with sigmoid units;
- derive and apply the back-propagation updates $\delta_k = (a_k - t_k)\,g_k'(z_k)$, $\delta_j = g_j'(z_j)\sum_k \delta_k w_{jk}$ and $\partial E/\partial w = \delta \cdot a$;
- explain the limits of gradient descent and how tanh, momentum and an adaptive learning rate speed up training.

**Roadmap.**

1. Artificial neural networks and the biological analogy (§1).
2. The perceptron: output, learning rule, linear separability (§2).
3. The multi-layer perceptron and the forward pass (§3).
4. Back-propagation (§4).
5. Back-propagation in practice: epochs, the XOR example (§5).
6. Gradient descent and its pitfalls (§6).
7. Accelerating learning: tanh, momentum, adaptive learning rate (§7).
8. Quizzes on a 3-2-3 network (§8).
9. Python code (§9, supplementary).

**Before you start:** [[Library/artificial-intelligence/machine-learning-basics|Lecture 5.1]] (supervised learning). You need weighted sums, the derivative and the chain rule; $e^x$ for the sigmoid.

## 1. Artificial neural networks

**The biological model** (S3). A biological neural network is a reasoning model based on the human brain:

- It has approximately **86 billion neurons**. Estimates of the connections in an adult range from **100 to 500 trillion**.
- It is a highly complex, nonlinear and parallel information-processing system.
- **Learning through experience** is essential. Through **plasticity**, connections leading to the "right answer" are strengthened and those leading to the "wrong answer" are weakened.

**Artificial neural networks (ANNs)** (S4) emulate the biological network in a computer. They resemble its **learning mechanisms, not its architecture**. Modern networks are very large: Megatron-Turing NLG has 530 billion parameters and GPT-3 has 175 billion (S4).

**Architecture** (S5). An ANN has many neurons arranged in a **hierarchy of layers**: an input layer, middle (hidden) layers and an output layer. Each neuron is an **elementary information-processing unit**. ANNs improve their performance through experience and generalization. Slide 6 shows applications: time-series prediction, cell detection in microscope images, speech translation and object detection in street scenes.

**Neurons and signals** (S7). Each neuron receives several input signals through its connections and produces **at most a single output signal**. Each connection has a **weight** $w_i$ expressing the strength of its input. The neuron sums the weighted inputs ($\Sigma$) and passes the sum through an **activation function** $f$. **The set of weights is the long-term memory of an ANN**, and learning iteratively adjusts the weights.

| Biological neuron (S8) | Artificial neuron |
| --- | --- |
| Soma | Neuron |
| Dendrite | Input |
| Axon | Output |
| Synapse | Weight |

Slides 9–10 show a chart of network types (perceptron, feed-forward, RBF, RNN, LSTM, GRU, autoencoders, Hopfield and Boltzmann machines, convolutional and generative adversarial networks, and others; source: The Asimov Institute).

**How to build an ANN** (S11):

1. Decide the **network architecture**: how many neurons, and how they are connected.
2. Choose the **learning algorithm**: supervised, semi-supervised, unsupervised or reinforcement learning.
3. **Train** the network: decide how to initialize the weights and how to update them from the training examples.

## 2. The perceptron

**Model** (S13). The **perceptron** (Frank Rosenblatt, 1958) has a **single neuron** with adjustable synaptic weights and a **hard limiter**. In the two-input case, the inputs $x_1, x_2$ are weighted by $w_1, w_2$ and summed by a **linear combiner**. The sum is compared with a **threshold** $\theta$, and the hard limiter outputs $Y$.

```mermaid
flowchart LR
  X1["x1"] -->|w1| S(("Σ"))
  X2["x2"] -->|w2| S
  B["bias b = −θ"] --> S
  S --> L["hard limiter (step)"] --> Y["Y"]
```

**Decision boundary** (S14). A perceptron divides the $n$-dimensional input space into **two decision regions** with a **hyperplane** defined by the linearly separable function
$$y = \sum_{i=1}^{n} w_i x_i - \theta$$
The bias is $b = -\theta$. With two inputs the boundary is the line $w_1x_1 + w_2x_2 - \theta = 0$, which separates class $A_1$ from class $A_2$. With three inputs it is the plane $w_1x_1 + w_2x_2 + w_3x_3 - \theta = 0$.

**Perceptron learning rule** (S15):

1. **Initialization.** Assign small random values to the weights $w_1, \ldots, w_n$ and the bias $b$, usually in $[-0.5, 0.5]$. The bias is treated like a weight $w_0$ on an extra constant input 1.
2. **Activation.** At iteration $p$, apply the $p$-th example, with inputs $x_1(p), \ldots, x_n(p)$ and desired output $Y_d(p)$, and compute the actual output
$$Y(p) = \sigma\Big(\sum_{i=1}^{n} w_i(p)\,x_i(p) + (1)\,b\Big), \qquad \sigma(x) = \begin{cases} 1 & \text{if } x \ge 0 \\ 0 & \text{if } x < 0 \end{cases}$$
where $\sigma$ is the step activation function.
3. **Weight training.** Update $w_i(p+1) = w_i(p) - \Delta w_i(p)$, where the **delta rule** gives the correction
$$\Delta w_i(p) = \eta \cdot x_i(p) \cdot e(p), \qquad e(p) = Y(p) - Y_d(p),$$
and $\eta$ is the **learning rate** ($0 < \eta < 1$).
4. **Iteration.** Increase $p$ by one, go back to Step 2, and repeat until convergence.

**Learning AND** (S16). A single-layer perceptron can learn AND and OR. Slide 16 trains AND with initial weights $w_1 = 0.3$, $w_2 = -0.1$, bias $b = -0.2$ (held fixed) and $\eta = 0.1$. Recomputed with the S15 rule, the weights at the end of each epoch are:

| Epoch | $w_1$ | $w_2$ | Misclassified examples |
| --- | --- | --- | --- |
| 1 | 0.3 | 0.0 | 2 |
| 2 | 0.2 | 0.0 | 1 |
| 3 | 0.2 | 0.1 | 2 |
| 4 | 0.1 | 0.1 | 1 |
| 5 | 0.1 | 0.1 | 0 |

In epoch 5 every example is classified correctly, so learning has **converged**: $Y = \text{step}(0.1x_1 + 0.1x_2 - 0.2)$ is 1 only for $(1, 1)$.

> [!example]- Supplementary — the first epoch step by step
> Start from $w = (0.3, -0.1)$, $b = -0.2$, $\eta = 0.1$.
>
> | $x_1$ | $x_2$ | $Y_d$ | weighted sum + $b$ | $Y$ | $e = Y - Y_d$ | new $w$ |
> | --- | --- | --- | --- | --- | --- | --- |
> | 0 | 0 | 0 | $-0.2$ | 0 | 0 | $(0.3, -0.1)$ |
> | 0 | 1 | 0 | $-0.3$ | 0 | 0 | $(0.3, -0.1)$ |
> | 1 | 0 | 0 | $0.1$ | 1 | $+1$ | $(0.2, -0.1)$ |
> | 1 | 1 | 1 | $-0.1$ | 0 | $-1$ | $(0.3, 0.0)$ |
>
> The slide's table prints the error column with the textbook sign ($e = Y_d - Y$), so its signs are the opposite of this table. The weights are identical, because the textbook adds $\eta x e$ where S15 subtracts it.

**XOR** (S17). A perceptron **cannot** be trained to compute Exclusive-OR. In the $(x_1, x_2)$ plane, AND and OR can each be separated by one straight line, but no single line separates XOR's $(0,1), (1,0)$ from $(0,0), (1,1)$. In general, a perceptron can classify only **linearly separable** patterns, whatever activation function it uses (Shynk, 1990; Shynk and Bershad, 1992).

**An example: going to an exhibition** (S18). Suppose you are deciding whether to go to a high-tech exhibition. Three binary inputs matter:

- $x_1$: the weather is good;
- $x_2$: your friend wants to go with you;
- $x_3$: the exhibition is near public transit (you have no car).

The weights are $w_1 = 6$, $w_2 = 2$, $w_3 = 2$: the weather matters much more than your friend or the transit.

- With $b = -5$, the decision depends **only on the weather**: $6 - 5 \ge 0$, but even $2 + 2 - 5 < 0$.
- With $b = -3$, you go **whenever the weather is good, or when the exhibition is near transit and your friend wants to go**: $2 + 2 - 3 \ge 0$, but $2 - 3 < 0$.

**Quiz 03: Perceptron** (S19). A network receives binary inputs $x_1, x_2$ and has three step neurons:

- **A** receives $x_1$ and $x_2$ with weights 1 and 1, and has bias $-1.5$.
- **B** receives $x_1$ and $x_2$ with weights 1 and 1, and has bias $-0.5$.
- **C** receives A's output with weight $-1$ and B's output with weight 1, and has bias $-0.5$. C produces the output.

What are the outputs of A, B and C for each $(x_1, x_2)$?

> [!example]- Supplementary — worked answer
> | $x_1$ | $x_2$ | A = step$(x_1 + x_2 - 1.5)$ | B = step$(x_1 + x_2 - 0.5)$ | C = step$(-A + B - 0.5)$ |
> | --- | --- | --- | --- | --- |
> | 0 | 0 | 0 | 0 | 0 |
> | 0 | 1 | 0 | 1 | 1 |
> | 1 | 0 | 0 | 1 | 1 |
> | 1 | 1 | 1 | 1 | 0 |
>
> - A computes AND.
> - B computes OR.
> - C fires when B is on and A is off, so C computes **XOR**.
>
> One hidden layer of two perceptrons solves the problem that a single perceptron cannot (S17). This is the motivation for the multi-layer perceptron.

> [!question]- Check yourself — the perceptron
> - A perceptron with weights (0.3, 0.2), threshold θ = 0.4 and a step activation: what does it output for (1, 0) and (1, 1)? Which function could it be? *0.3 − 0.4 < 0 → 0; 0.5 − 0.4 > 0 → 1; consistent with AND (S13–S17).*
> - Apply the perceptron rule $\Delta w_i = \eta x_i e$ with η = 0.1, input (1, 1), desired 1, actual 0. *e = 1 − 0 = 1, so Δw = (0.1, 0.1) (S15–S16).*
> - Why can no single perceptron learn XOR? *It draws one straight line (hyperplane), and XOR's positive and negative points are not linearly separable; the activation does not matter (S17–S19).*

## 3. The multi-layer perceptron

**Structure** (S21). A **multi-layer perceptron** is a **fully connected feedforward network** with **at least three layers**: an input layer, one or more hidden layers and an output layer. The idea is to map inputs to a target value by a **cascade of nonlinear transformations**.

**Back-propagation** (S22). This is the learning algorithm for an MLP. Training alternates two passes:

- the **input signals** are propagated **forward**, layer by layer;
- the **error signals** are propagated **backward**, from the output layer to the input layer.

**Notation** (S23–S24). The derivation uses an MLP with one hidden layer:

| Symbol | Meaning |
| --- | --- |
| $a_i$ | output of node $i$ in the input layer |
| $z_j$ | input value to node $j$ in layer $h$ (the weighted sum) |
| $g_j$ | activation function of node $j$, applied to $z_j$ |
| $a_j = g_j(z_j)$ | output of node $j$ in layer $h$ |
| $b_j$ | bias (offset) of unit $j$ in layer $h$ |
| $w_{ij}$ | weight from node $i$ in layer $h-1$ to node $j$ in layer $h$ |
| $t_k$ | target value of output node $k$ |

Indices $i$, $j$ and $k$ run over the input, hidden and output layers. The whole forward pass is
$$a_k = g_k\Big(b_k + \sum_j g_j\big(b_j + \sum_i a_i w_{ij}\big)\, w_{jk}\Big)$$

## 4. Back-propagation

**The error function** (S25). Training finds the parameters $\theta = \{\mathbf{W}, \mathbf{b}\}$ that minimize the error. The error is usually the **sum of squared errors** between the targets and the network outputs:
$$E = \frac{1}{2}\sum_{k=1}^{l} (a_k - t_k)^2$$
Here $l$ is the dimensionality of the target for one observation. The problem is solved with **gradient descent**, which requires $\partial E / \partial \theta$ for every parameter.

**Output-layer weights** (S26–S28). Apply the chain rule. The target $t_k$ does not depend on $w_{jk}$, and $a_k = g_k(z_k)$:
$$\frac{\partial E}{\partial w_{jk}} = (a_k - t_k)\frac{\partial a_k}{\partial w_{jk}} = (a_k - t_k)\, g_k'(z_k) \frac{\partial z_k}{\partial w_{jk}}$$
Since $z_k = b_k + \sum_j g_j(z_j)\, w_{jk}$, we have $\partial z_k / \partial w_{jk} = g_j(z_j) = a_j$. Therefore
$$\frac{\partial E}{\partial w_{jk}} = (a_k - t_k)\, g_k'(z_k)\, a_j$$
The three factors are:

- the difference between the network output and the target;
- the derivative of the activation function at $z_k$;
- the output of hidden node $j$ that feeds output node $k$.

The common activation is the **sigmoid** (S27):
$$g(z) = \frac{1}{1 + e^{-z}}, \qquad g'(z) = g(z)\big(1 - g(z)\big)$$

Define the **error signal** after back-propagating through the output activation (S28):
$$\delta_k = (a_k - t_k)\, g_k'(z_k)$$
Then $\partial E / \partial w_{jk} = \delta_k a_j$, and the gradient-descent update with learning rate $\eta$ is
$$w_{jk} \leftarrow w_{jk} - \eta\, \delta_k a_j = w_{jk} - \eta\, (a_k - t_k)\, g_k(z_k)\big(1 - g_k(z_k)\big)\, a_j$$

**Output-layer biases** (S29). Because $\partial z_k / \partial b_k = 1$,
$$\frac{\partial E}{\partial b_k} = (a_k - t_k)\, g_k'(z_k)\,(1) = \delta_k, \qquad b_k \leftarrow b_k - \eta\, \delta_k$$
A bias is a weight on an activation that is always 1. Its gradient therefore depends only on the error, not on the feed-forward signal.

**Hidden-layer weights** (S30–S33). Now a weight $w_{ij}$ affects **every** output, so the sum over $k$ stays:
$$\frac{\partial E}{\partial w_{ij}} = \sum_k (a_k - t_k)\, g_k'(z_k)\, \frac{\partial z_k}{\partial w_{ij}}$$
Expand $z_k = b_k + \sum_j g_j\big(b_j + \sum_i a_i w_{ij}\big) w_{jk}$ and apply the chain rule again:
$$\frac{\partial z_k}{\partial w_{ij}} = w_{jk}\, g_j'(z_j)\, a_i$$
Hence
$$\frac{\partial E}{\partial w_{ij}} = \sum_k \delta_k\, w_{jk}\, g_j'(z_j)\, a_i$$
Define the error signal at hidden node $j$ (S32):
$$\delta_j = g_j'(z_j) \sum_k \delta_k w_{jk}$$
Then
$$\frac{\partial E}{\partial w_{ij}} = \delta_j a_i, \qquad w_{ij} \leftarrow w_{ij} - \eta\, \delta_j a_i$$
With sigmoids, the full hidden update is
$$w_{ij} \leftarrow w_{ij} - \eta \sum_k (a_k - t_k)\, g_k(z_k)\big(1 - g_k(z_k)\big)\, w_{jk}\; g_j(z_j)\big(1 - g_j(z_j)\big)\, a_i$$
(S33).

The general pattern (S32): to get the weight gradients at any layer $l$, compute the back-propagated error signal $\delta$ that reaches layer $l$ from the later layers, and multiply it by the feed-forward signal from layer $l-1$.

**Hidden-layer biases** (S34). By the same steps, with $\partial z_k / \partial b_j = w_{jk}\, g_j'(z_j)\,(1)$:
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

> [!note] Supplementary — why compute $\delta_j$ before changing $w_{jk}$
> $\delta_j$ uses the output weights $w_{jk}$. The derivation differentiates one error $E$ at one point in weight space, so every $\delta$ must use the **old** weights. Compute all the deltas first, then apply all the updates. Updating $w_{jk}$ before computing $\delta_j$ mixes two different points and is no longer the gradient.

## 5. Back-propagation in practice

**XOR with back-propagation** (S35). A network with two inputs, two hidden neurons (3 and 4) and one output neuron (5) learns XOR. Each neuron has a threshold $\theta$ on a constant input of $-1$. Training took **224 epochs, or 896 iterations** ($224 \times 4$ examples).

| $x_1$ | $x_2$ | Desired $y_d$ | Actual $y_5$ | Error $e$ |
| --- | --- | --- | --- | --- |
| 1 | 1 | 0 | 0.0155 | −0.0155 |
| 0 | 1 | 1 | 0.9849 | 0.0151 |
| 1 | 0 | 1 | 0.9849 | 0.0151 |
| 0 | 0 | 0 | 0.0175 | −0.0175 |

The final sum of squared errors is 0.0010. (Here $e = y_d - y_5$, the textbook convention.)

**Convergence** (S36). When the **sum of squared errors (SSE)** over an entire pass through the training set is **sufficiently small**, the network is deemed to have **converged**. The XOR learning curve falls from about 1 to the goal of $10^{-3}$ in 224 epochs. It stays nearly flat for the first 100 or so epochs, then drops quickly.

**Sigmoid neuron vs. perceptron** (S37). A sigmoid is a smoothed-out step function. A sigmoid neuron better reflects the fact that **small changes in the weights and bias cause only small changes in the output**. That is what makes gradient-based learning possible.

**Remarks on back-propagation** (S38):

- Different random initial weights and thresholds lead to **different solutions**: different final weights and different numbers of iterations, though the problem is always solved.
- Back-propagation is **not** an emulation of brain-like learning: biological neurons do not work backward to adjust their synapses.
- Training is **slow** because of the extensive calculations. Improvements are proposed by Caudill (1991), Jacobs (1988) and Stubbs (1990).

> [!example]- Supplementary — one back-propagation step by hand
> Take the 3-2-3 network of the quizzes (Section 8): sigmoid units, zero biases, input $x = (1, 2, 3)$ and target $t = (1, 1, 1)$.
>
> **Forward pass.**
> - Hidden: $z_{H1} = -2 + 4 - 6 = -4$, so $y_1 = 0.0180$; $z_{H2} = 1 + 2 - 3 = 0$, so $y_2 = 0.5$.
> - Output: $z = (-1.732, -0.591, 0.3054)$, so the outputs are $(0.1503, 0.3564, 0.5758)$ and $E = 0.6581$.
>
> **Output deltas.** $\delta_k = (a_k - t_k)\, a_k (1 - a_k) = (-0.1085, -0.1476, -0.1036)$.
>
> **Hidden delta of $H_2$.**
> $$\delta_{H2} = 0.5 \times 0.5 \times \big[(-0.1085)(-3.5) + (-0.1476)(-1.2) + (-0.1036)(0.6)\big] = 0.25 \times 0.4947 = 0.1237$$
> Similarly, $\delta_{H1} = -0.0038$.
>
> **Two updates with $\eta = 0.5$.**
> - The weight from $H_2$ to $I_3$ has gradient $\delta_{I3}\, y_2 = -0.0518$, so it becomes $0.6 + 0.0259 = 0.6259$.
> - The weight from $x_3$ to $H_2$ has gradient $\delta_{H2}\, x_3 = 0.3711$, so it becomes $-1.0 - 0.1856 = -1.1856$.
>
> All outputs are below their targets, so every output delta is negative. The weights from a positive hidden activation therefore increase, which pushes the outputs up.

> [!question]- Check yourself — back-propagation
> - For the sigmoid $g(z) = 1/(1 + e^{-z})$, what is $g'(z)$, and its value at z = 0? *$g'(z) = g(z)(1 - g(z))$; 0.5 × 0.5 = 0.25 (S25–S34).*
> - An output unit has activation 0.8 and target 1. Compute $\delta_k = (a_k - t_k)\,g'(z_k)$. *(0.8 − 1) × 0.8 × 0.2 = −0.032.*
> - If the hidden unit feeding it has activation 0.5, what is ∂E/∂w for that weight, and which way does w move with $w \leftarrow w - \eta\,\partial E/\partial w$? *−0.032 × 0.5 = −0.016; w increases, pushing the output towards the target (S25–S34).*
> - How is a hidden unit's delta computed without a target? *$\delta_j = g'(z_j) \sum_k \delta_k w_{jk}$: the output deltas are sent back through the weights (S32).*

## 6. Gradient descent

**Idea** (S40). Start from a point supposedly close to a solution, and use an iterative algorithm to approach gradually the point where $f'(x) = 0$.

**In an MLP** (S41–S42). Consider two parameters $w_1, w_2$ and the **error surface** $f(\theta)$ over them:

1. Pick a random starting point $\theta^0$.
2. Compute the negative gradient $-\nabla f(\theta^0)$, where $\nabla f(\theta^0) = \big(\partial f(\theta^0)/\partial w_1,\; \partial f(\theta^0)/\partial w_2\big)^T$.
3. Multiply by the learning rate and move: $\theta^1 = \theta^0 - \eta \nabla f(\theta^0)$.
4. Repeat from $\theta^1$, $\theta^2$, … until a minimum is reached.

**Optimality** (S43–S44):

- Gradient descent **never guarantees a global minimum**. Different initial points $\theta^0$ reach different minima, and so give different results (S43).
- It is **very slow on a plateau**, where $\nabla f(\theta) \approx 0$.
- It gets **stuck at a saddle point** or **a local minimum**, where $\nabla f(\theta) = 0$ (S44).

> [!note] Supplementary — gradient descent in the textbook
> Russell & Norvig introduce the same update, $w_i \leftarrow w_i - \alpha\, \partial \textit{Loss}(\mathbf{w}) / \partial w_i$, in §19.6.2 with $\alpha$ for the learning rate (the slides use $\eta$). Updating after each example, as the slides' iterations do, is **stochastic gradient descent**; updating after a full pass over the training set is batch gradient descent. The XOR example counts both: 224 epochs (passes) = 896 iterations (single-example updates).

## 7. Accelerating MLP learning

**1. Use tanh instead of sigmoid** (S46). A hyperbolic tangent models the sigmoidal function:
$$Y^{\tanh} = \frac{2a}{1 + e^{-bX}} - a, \qquad a = 1.716,\; b = 0.667 \quad \text{(Guyon, 1991)}$$
The slide asks: why is tanh better than sigmoid in an MLP?

> [!warning] Erratum on slide 46 and the tanh question
> **Erratum.** S46 prints the denominator as $1 - e^{-bX}$. That expression is undefined at $X = 0$ and is not sigmoidal. The correct denominator is $1 + e^{-bX}$: then $Y(0) = 0$ and $Y \to \pm a$ as $X \to \pm\infty$. In fact $\frac{2a}{1 + e^{-bX}} - a = a \tanh(bX/2)$. The plot on S46 shows the standard $\tanh$ with range $(-1, 1)$, not the scaled version with range $(-1.716, 1.716)$.
>
> **Supplementary answer to "why tanh".** Tanh outputs are **centered on zero** (range $(-a, a)$), while sigmoid outputs are always positive. With all-positive inputs to the next layer, every weight into a given neuron gets a gradient of the same sign, so the weights must zigzag toward the solution. Tanh also has a larger slope near 0: $\tanh'(0) = 1$ versus $g'(0) = 0.25$ for the sigmoid. Both effects tend to speed up training.

**2. Generalized delta rule, with momentum** (S47–S48). The delta rule gets a **momentum** term (Rumelhart et al., 1986):
$$\Delta w_{jk}(p) = \beta \cdot \Delta w_{jk}(p-1) + \eta \cdot y_j(p) \cdot \delta_k(p)$$
Here $\Delta w_{jk}$ is the correction applied to $w_{jk}$, and $\beta = 0.95$ is the **momentum constant** ($0 \le \beta \le 1$). Like a ball rolling downhill, each movement combines the negative gradient with the previous movement (S48). Momentum can carry the weights across a plateau and over small bumps where the gradient is 0. It still does **not guarantee** reaching the global minimum, "but gives some hope" (S48).

> [!note] Supplementary — the sign in the momentum rule
> S47 follows the textbook convention: $\delta_k = y_k(1 - y_k)(t_k - y_k)$ and $w \leftarrow w + \Delta w$. With the slides' own $\delta_k = (a_k - t_k)g'(z_k)$ from S28, the same rule reads $\Delta w_{jk}(p) = \beta\, \Delta w_{jk}(p-1) - \eta\, a_j \delta_k$, again applied as $w_{jk} \leftarrow w_{jk} + \Delta w_{jk}(p)$. Both forms describe the same movement.

**3. Adaptive learning rate** (S49). Adjust $\eta$ during training:

- A **small** $\eta$ gives small weight changes and a smooth learning curve.
- A **large** $\eta$ speeds up training with larger changes, but may make learning unstable and oscillating.

Two heuristics:

- If the algebraic sign of the change in SSE **stays the same** for several consecutive epochs, **increase** $\eta$.
- If it **alternates** for several consecutive epochs, **decrease** $\eta$.

This is one of the most effective means of acceleration.

**Effect on XOR** (S36, S50–S52):

| Method | Epochs to reach SSE $10^{-3}$ |
| --- | --- |
| Plain back-propagation (S36) | 224 |
| Momentum only (S50) | 126 |
| Adaptive $\eta$ only (S51) | 103 |
| Adaptive $\eta$ and momentum (S52) | 85 |

With an adaptive rate (S51, S52), the learning-rate curve first rises steadily while the error changes in one direction. It then drops sharply when the error starts to oscillate, and keeps adjusting at a lower level until convergence.

> [!question]- Check yourself — training
> - Epoch vs iteration? *An epoch is one pass over all training examples; an iteration is one weight update (S35).*
> - Name three places where gradient descent can get stuck or slow. *Local minima, saddle points, plateaus; the result also depends on the initial weights (S40–S44).*
> - Which tricks sped up XOR training on the slides? *Tanh activation, momentum and an adaptive learning rate: 224 epochs fell to 126, 103 and 85 (S45–S52).*

## 8. Quizzes on a 3-2-3 network

All three quizzes use the network of S53–S54:

- three inputs $x_1, x_2, x_3$;
- two hidden sigmoid units $H_1, H_2$ with outputs $y_1, y_2$;
- three output sigmoid units $I_1, I_2, I_3$ with outputs $z_1, z_2, z_3$;
- all biases are zero.

The weight vectors are
$$v_1 = \begin{bmatrix} -2.0 \\ 2.0 \\ -2.0 \end{bmatrix}, \quad v_2 = \begin{bmatrix} 1.0 \\ 1.0 \\ -1.0 \end{bmatrix}, \quad w_1 = \begin{bmatrix} 1.0 \\ -3.5 \end{bmatrix}, \quad w_2 = \begin{bmatrix} 0.5 \\ -1.2 \end{bmatrix}, \quad w_3 = \begin{bmatrix} 0.3 \\ 0.6 \end{bmatrix}$$
Here $v_j$ holds the weights from the three inputs into $H_j$, and $w_k$ holds the weights from $H_1$ and $H_2$ into $I_k$. For example, $w_{12} = -3.5$ connects $H_2$ to $I_1$.

> [!warning] Index order in the quizzes
> The quizzes write $w_{kj}$, with the output index first ($w_{12}$: from $H_2$ to $I_1$). The derivation in Section 4 writes $w_{jk}$, with the source first. The numbers are the same; only the subscript order differs.

**Quiz 01** (S53). For the input $x = (1.0, 2.0, 3.0)$, what is the activation $H_1$ of the first hidden neuron, and the activation $I_3$ of the third output neuron?

**Quiz 02** (S54). Forward the input signals: compute $y = (y_1, y_2)^T$ and $z = (z_1, z_2, z_3)^T$.

**Quiz 03** (S55). Part of the same network is shown: $H_2$ connects to $I_1$, $I_2$, $I_3$ with weights $w_{12} = -3.5$, $w_{22} = -1.2$ and $w_{32} = 0.6$. A new input pattern gives the actual outputs $z = (0.15, 0.36, 0.57)^T$, and the targets are $t = (1.0, 1.0, 1.0)^T$. What is the error for each output unit?

> [!example]- Supplementary — worked answers (recomputed)
> **Quiz 01 and 02.**
> - $H_1 = \sigma(-2 \cdot 1 + 2 \cdot 2 - 2 \cdot 3) = \sigma(-4) = 0.0180$.
> - $H_2 = \sigma(1 + 2 - 3) = \sigma(0) = 0.5$.
> - $I_1 = \sigma(1.0 \cdot 0.0180 - 3.5 \cdot 0.5) = \sigma(-1.732) = 0.1503$.
> - $I_2 = \sigma(0.5 \cdot 0.0180 - 1.2 \cdot 0.5) = \sigma(-0.591) = 0.3564$.
> - $I_3 = \sigma(0.3 \cdot 0.0180 + 0.6 \cdot 0.5) = \sigma(0.3054) = 0.5758$.
>
> So $y = (0.0180, 0.5)^T$ and $z = (0.1503, 0.3564, 0.5758)^T$; the two values Quiz 01 asks for are $H_1 = 0.0180$ and $I_3 = 0.5758$.
>
> **Quiz 03.**
>
> | Unit | $z_k$ | raw error $t_k - z_k$ | $\delta_k = (z_k - t_k)\, z_k(1 - z_k)$ |
> | --- | --- | --- | --- |
> | $I_1$ | 0.15 | 0.85 | −0.1084 |
> | $I_2$ | 0.36 | 0.64 | −0.1475 |
> | $I_3$ | 0.57 | 0.43 | −0.1054 |
>
> In the textbook convention, $\delta_k = z_k(1 - z_k)(t_k - z_k)$ gives the same magnitudes with a positive sign: 0.1084, 0.1475, 0.1054. To go one step further back, $\delta_{H2} = y_2(1 - y_2)\sum_k \delta_k w_{k2}$. That needs $y_2$ for the new pattern, which the quiz does not give.
>
> The outputs in Quiz 03 are very close to those of Quiz 02 rounded to two decimals.

## 9. Supplementary — perceptron and back-propagation in Python

The first program reproduces the following:

- the AND training of S16, using exact fractions so that a weighted sum of exactly 0 is not lost to rounding;
- the failure on XOR;
- Quiz 03 (perceptron);
- the exhibition example.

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

The second program does three things:

- It recomputes the quizzes of Section 8.
- It checks one back-propagated gradient against a finite difference.
- It trains a 2-2-1 sigmoid network on XOR with the update rules of Section 4 ($\eta = 0.5$, one example at a time, stopping at SSE < 0.001 as on S36).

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

Reading the output:

- The back-propagated derivative equals the numerical one, which confirms the formulas of S26–S34.
- With seed 1 the network learns XOR. Its outputs (0.0156, 0.985, 0.985, 0.0174) are close to those on S35, but it needs about 11,000 epochs instead of 224, because the initial weights, the learning rate and the threshold inputs differ.
- With seed 4 the same algorithm gets **stuck**: the SSE stays at about 0.5 with two of the four XOR outputs near 0.5. This is the local-minimum behavior of S43–S44, and the "different initial conditions, different results" remark of S38.

## Exam focus

> [!tip] What an exam is likely to ask
> - **Biological vs artificial neuron**; what the weights store (S3–S11).
> - **Perceptron**: output with a step activation, the **learning rule**, the decision boundary $\sum_i w_i x_i - \theta = 0$; AND and OR yes, **XOR no** (S13–S19).
> - **MLP forward pass** with sigmoid units on a small network (S21–S24).
> - **Back-propagation**: output deltas, hidden deltas, gradients for weights and biases; **one full update by hand** (S25–S34, quizzes S53–S55).
> - **Epochs vs iterations**; the XOR training example (S35–S38).
> - **Gradient descent pitfalls** and **acceleration** (tanh, momentum, adaptive learning rate) (S40–S52).
> - Watch the **sign convention** of the error ($e = Y_d - Y$ vs $Y - Y_d$).

## Common misconceptions and important distinctions

- **Perceptron vs. sigmoid neuron.** The perceptron uses a step function: it has no useful derivative, so it is trained with the perceptron rule. MLP units use a differentiable activation (sigmoid, tanh) so that back-propagation can compute gradients (S37).
- **"A perceptron fails on XOR because of its activation."** No: any single neuron with a linear combiner draws one hyperplane, whatever the activation (S17). The fix is a hidden layer, not a different activation.
- **Weights are the memory.** What a network "knows" is stored in its weights (S7); training only changes weights and biases, never the architecture.
- **The bias is just a weight** on a constant input of 1, or of $-1$ when it is written as a threshold $\theta$ (S15, S29, S35).
- **$\delta_k$ vs. $\delta_j$.** An output delta uses the target directly. A hidden delta has no target: it collects the output deltas back through the weights $w_{jk}$ (S32).
- **Sign conventions.** $e = Y - Y_d$ with $w \leftarrow w - \Delta w$ and $e = Y_d - Y$ with $w \leftarrow w + \Delta w$ describe the same update. Check which one a formula uses before plugging in numbers.
- **Epoch vs. iteration.** An epoch is one pass through all training examples; an iteration is one weight update (S35: 224 epochs = 896 iterations for 4 examples).
- **Converged is not the same as globally optimal.** Gradient descent can stop at a local minimum, a saddle point or a plateau (S43–S44).
- **Back-propagation is not how the brain learns** (S38). ANNs borrow the learning idea, not the mechanism (S4).

## Summary

- An ANN is a layered network of simple units. Each unit sums weighted inputs and applies an activation function, and the weights store what the network has learned.
- A perceptron is one neuron with a hard limiter. It separates the input space with a hyperplane $\sum_i w_i x_i - \theta = 0$, learns with $\Delta w_i = \eta x_i e$, can learn AND and OR, and cannot learn XOR or any other non-linearly-separable function.
- An MLP stacks sigmoid units in at least three layers, and a hidden layer makes XOR learnable.
- Back-propagation is the chain rule applied layer by layer:
  - $\delta_k = (a_k - t_k)\,g_k'(z_k)$ at the outputs;
  - $\delta_j = g_j'(z_j)\sum_k \delta_k w_{jk}$ at hidden units;
  - every weight gets $\partial E/\partial w = \delta \times (\text{input it carries})$, and every bias gets $\partial E/\partial b = \delta$.
- Gradient descent follows $-\eta \nabla f$. It can be slow or stuck on plateaus, saddle points and local minima, and the result depends on the initial weights.
- Tanh, momentum and an adaptive learning rate speed up training: on XOR, 224 epochs fall to 126, 103 and 85.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **artificial neuron** | computes a weighted sum of inputs plus bias, then an activation |
| **weight / bias** | strength of a connection / a weight on a constant input |
| **activation function** | the function applied to the sum: step, sigmoid, tanh |
| **perceptron** | a single neuron with a step activation |
| **linearly separable** | the classes can be split by one straight line (hyperplane) |
| **multi-layer perceptron (MLP)** | layers of neurons: input, hidden, output |
| **forward pass** | computing outputs layer by layer from the inputs |
| **back-propagation** | computing every weight's error gradient backwards with the chain rule |
| **delta δ** | a unit's error signal used to compute its weights' gradients |
| **learning rate η** | the step size of each weight update |
| **epoch** | one pass through all training examples |
| **momentum** | adding part of the previous update to smooth and speed up descent |

## Review questions

1. Which parts of an artificial neuron correspond to the soma, dendrites, axon and synapses?
2. Write the perceptron's output and its weight update. What does the bias do geometrically?
3. Why can a single perceptron learn OR but not XOR?
4. In the exhibition example, which decision rule does $b = -3$ implement?
5. Define $\delta_k$ for an output unit and $\delta_j$ for a hidden unit, and give the gradient of $E$ with respect to $w_{jk}$, $w_{ij}$, $b_k$ and $b_j$.
6. Show that $g'(z) = g(z)(1 - g(z))$ for the sigmoid, and compute $g'(0)$.
7. Why is the bias gradient equal to the error signal $\delta$?
8. What three situations make gradient descent slow or stuck?
9. What does the momentum term add to the delta rule, and what does $\beta$ control?
10. When should an adaptive scheme increase the learning rate, and when should it decrease it?
11. How many iterations are 50 epochs on the four XOR examples?

> [!question]- Short answers
> 1. Soma → neuron (the summing unit), dendrites → inputs, axon → output, synapses → weights (S8).
> 2. $Y = \text{step}\big(\sum_i w_i x_i + b\big)$ and $w_i \leftarrow w_i - \eta\, x_i\,(Y - Y_d)$. The bias shifts the separating hyperplane away from the origin; $b = -\theta$.
> 3. OR's positive and negative points can be separated by one line; XOR's cannot, and a perceptron can only draw one hyperplane (S17).
> 4. Go if the weather is good, or if your friend wants to go and the exhibition is near transit (weights 6, 2, 2; $2 + 2 - 3 \ge 0$, $2 - 3 < 0$).
> 5. $\delta_k = (a_k - t_k)g_k'(z_k)$ and $\delta_j = g_j'(z_j)\sum_k \delta_k w_{jk}$. The gradients are $\partial E/\partial w_{jk} = \delta_k a_j$, $\partial E/\partial w_{ij} = \delta_j a_i$, $\partial E/\partial b_k = \delta_k$ and $\partial E/\partial b_j = \delta_j$.
> 6. $g'(z) = e^{-z}/(1 + e^{-z})^2 = g(z)\cdot\frac{e^{-z}}{1 + e^{-z}} = g(z)(1 - g(z))$, so $g'(0) = 0.5 \times 0.5 = 0.25$.
> 7. The bias multiplies a constant input of 1, so $\partial z/\partial b = 1$ and the chain rule leaves only $\delta$ (S29, S34).
> 8. A plateau ($\nabla f \approx 0$: very slow), a saddle point and a local minimum ($\nabla f = 0$: stuck) (S44).
> 9. A fraction $\beta$ of the previous weight change is added to the current one, so movement keeps going through flat regions and small bumps. $\beta$ ($0 \le \beta \le 1$, e.g. 0.95) sets how much of the past movement is kept.
> 10. Increase $\eta$ when the sign of the SSE change stays the same for several epochs; decrease it when the sign alternates (S49).
> 11. $50 \times 4 = 200$ iterations.

## References

- Lecture slides: `Lecture6-P1-MLP (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §4 (outcome G2.5) and §5 (private).
- Michael Negnevitsky, *Artificial Intelligence: A Guide to Intelligent Systems*, Pearson, 2005, Chapter 6. The slides acknowledge this chapter (S56); the AND and XOR tables and learning curves come from it.
- "Derivation: Error Backpropagation & Gradient Descent for Neural Networks" (a github.io article acknowledged on S56 as the source of the derivation on S23–S34).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 (textbook listed in the syllabus). Relevant sections:
  - §19.6.2 "Gradient descent";
  - §19.6.4 "Linear classifiers with a hard threshold" (the perceptron learning rule);
  - §21.1 "Simple Feedforward Networks", including §21.1.2 "Gradients and learning".
- Works cited on the slides as further reading: Shynk (1990), Shynk and Bershad (1992), Caudill (1991), Jacobs (1988), Stubbs (1990), Guyon (1991), Rumelhart et al. (1986).

Previous: [[Library/artificial-intelligence/id3-decision-tree|Lecture 5.2]] · Next: [[Library/artificial-intelligence/convolutional-neural-networks|CNN]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
