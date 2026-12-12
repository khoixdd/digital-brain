---
title: "Project 2 — Graph Neural Networks: Theory"
note_id: artificial-intelligence-project-theory-graph-neural-networks
lang: en
type: article
sources:
  - Graph neural networks project 2 (local teaching source) (project specification, pages 1–11)
  - "Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5: graph neural network topic)"
reading: Kipf & Welling (ICLR 2017); Hamilton, Ying & Leskovec (NeurIPS 2017); Veličković et al. (ICLR 2018); Li, Han & Wu (AAAI 2018)
created: 2026-12-09
modified: 2026-12-12
content_status: complete
review_status: unreviewed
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

> [!info] How to read this note
> **Source.** The Project 2 specification `Graph neural networks project 2 (local teaching source)`. A reference such as **(spec §1.2)** points to its section 1.2. The syllabus lists "Graph neural network" as a course topic, but no slide deck is available for it, so this note is the course's GNN theory page.
> **Original vs. supplementary.** Sections 1 and 2 restate what the specification defines and asks. Sections headed **Supplementary** explain the background theory from the papers the specification cites (Kipf & Welling; Hamilton et al.; Veličković et al.) and from standard references; they are not part of the specification.
> **Scope.** This is theory for studying the project, **not a solution**: it contains no project code, results or report text. The two small Python programs run on toy graphs only.
> **Review status.** Generated from the specification and papers; not yet reviewed by the note owner.

## Overview

Project 2 asks one question (spec §1):

> *Does knowing who is connected to whom help us classify better than using node features alone?*

To answer it, you compare a **graph-agnostic** classifier (an MLP that sees only each node's features) with **Graph Convolutional Networks** (GCNs) that also use the edges, on three citation graphs: Cora, CiteSeer and PubMed. The project builds on [[Library/artificial-intelligence/multi-layer-perceptron|Lecture 6.1 — Multi-Layer Perceptron]]: a GCN is an MLP with one extra matrix multiplication per layer.

**Learning objectives.** After this note you should be able to:

- describe a graph by its adjacency, feature and label matrices, and explain the transductive node-classification setting;
- compute the edge homophily ratio and say what it predicts about the usefulness of the graph;
- write the GCN layer in node form and matrix form, compute $\hat A$ for a small graph by hand, and explain each part of it (self-loops, symmetric normalization);
- explain why $\hat A$ must be stored as a sparse matrix and estimate the memory of both storage formats;
- compare GCN, GraphSAGE and GAT;
- explain over-smoothing with the eigenvectors of $\hat A$, and why the graph helps most when labels are scarce;
- read a classification report, a confusion matrix and a t-SNE plot without over-interpreting them.

## 1. The task (spec §1)

### 1.1 Graphs and node classification

A graph $G = (V, E)$ with $n = \lvert V\rvert$ nodes is described by (spec §1.1):

- an **adjacency matrix** $A \in \{0,1\}^{n \times n}$, with $A_{ij} = 1$ if nodes $i$ and $j$ are joined by an edge;
- a **feature matrix** $X \in \mathbb{R}^{n \times d}$, whose row $x_i$ is the feature vector of node $i$;
- a **label vector** $y \in \{1, \dots, C\}^n$, of which only the labels of the training nodes are used for learning.

The project uses the **transductive** setting: the whole graph (all nodes, edges and features, including those of validation and test nodes) is visible during training, but only the labels of training nodes may enter the loss (spec §1.1).

### 1.2 From MLP to GCN

A one-layer MLP transforms each node independently: $h_i' = \sigma(W x_i)$. A GCN layer first lets each node **collect information from its neighbours**, then applies the same transformation (spec §1.2):

$$
h_i' = \sigma\Big(\sum_{j \in \mathcal N(i) \cup \{i\}} \frac{1}{\sqrt{\tilde d_i \tilde d_j}}\, W h_j\Big),
\qquad \tilde d_i = \lvert \mathcal N(i)\rvert + 1 .
$$

In matrix form, with $H^{(0)} = X$:

$$
H^{(\ell+1)} = \sigma\big(\hat A H^{(\ell)} W^{(\ell)}\big), \qquad
\hat A = \tilde D^{-1/2} \tilde A \tilde D^{-1/2}, \qquad
\tilde A = A + I, \qquad
\tilde D_{ii} = \sum_j \tilde A_{ij}.
$$

The two-layer GCN of the project is

$$
Z = \operatorname{softmax}\Big(\hat A\, \operatorname{ReLU}\big(\hat A X W^{(0)}\big)\, W^{(1)}\Big),
$$

trained by minimizing the cross-entropy **over the training nodes only**:

$$
\mathcal L = -\frac{1}{\lvert V_{\text{train}}\rvert} \sum_{i \in V_{\text{train}}} \log Z_{i, y_i}.
$$

If $\hat A$ is replaced by the identity $I$, the GCN becomes exactly a two-layer MLP: **the only difference between the two models is the multiplication by $\hat A$** (spec §1.2). After one layer, $h_i'$ depends on $i$ and its direct neighbours; after two layers it also depends on the neighbours' neighbours. Stacking $L$ layers lets information travel $L$ hops (spec Figure 1).

```mermaid
flowchart LR
    X["X (n × d)<br/>node features"] --> L1["Â X W⁽⁰⁾<br/>mix 1-hop neighbours"]
    L1 --> R["ReLU + dropout<br/>H⁽¹⁾ (n × hidden)"]
    R --> L2["Â H⁽¹⁾ W⁽¹⁾<br/>mix again: 2 hops"]
    L2 --> S["softmax<br/>Z (n × C)"]
    S --> Loss["cross-entropy on<br/>training nodes only"]
```

### 1.3 Datasets

The three graphs come from the Planetoid benchmark (spec §1.3, ref. [2]). A node is a scientific paper, an edge is a citation, the features are a bag-of-words vector and the label is the paper's topic. The underlying collections are older: Cora and CiteSeer come from Sen et al. (2008), PubMed from Namata et al. (2012).

| Dataset | Nodes | Features | Classes | Train | Validation | Test |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cora | 2,708 | 1,433 | 7 | 140 | 500 | 1,000 |
| CiteSeer | 3,327 | 3,703 | 6 | 120 | 500 | 1,000 |
| PubMed | 19,717 | 500 | 3 | 60 | 500 | 1,000 |

The public split has **20 labelled nodes per class** for training. Validation labels are for model selection only, and test labels for the final evaluation only (spec §1.3). Only about 5% of the nodes are labelled for training on Cora (140 of 2,708), and 0.3% on PubMed (60 of 19,717), so this is **semi-supervised** learning.

## 2. What the project asks (spec §2–§3)

Each task is done for each of the three datasets, in Python notebooks (spec §2). Every reported accuracy is **mean ± standard deviation over 10 runs with 10 fixed, reported seeds**, because results on such small training sets vary noticeably between runs (spec §2, "Fair comparison").

| Spec | Task | Theory in this note |
| --- | --- | --- |
| §2.1 | Explore the graph: size, degree distribution, connected components, isolated nodes, a 2-hop subgraph, edge homophily ratio | §3 |
| §2.2 | Baseline: `MLPClassifier` on training-node features only, tuned on validation | §6.3 |
| §2.3 | GCN from scratch: build and store a sparse $\hat A$ from `edge_index`, sanity-check it on a 4-node graph, train with validation-based selection | §4, §5, §6 |
| §2.4 | `GCNConv` with the same configuration (explain any gap above 2 percentage points), one more architecture (GAT or GraphSAGE), hyperparameter tuning on validation | §6.4, §7 |
| §2.5 | Experiment 1: depth $L \in \{1,2,4,8,16\}$ and over-smoothing (cosine similarity of outputs). Experiment 2: $k \in \{1,2,5,10,20\}$ labels per class, MLP vs. GCN | §8, §9 |
| §2.6 | Test-set comparison of all models; classification report, confusion matrix, t-SNE; where the graph helps or hurts; cross-dataset comparison | §10 |

Rules worth remembering: do **not** modify the standard masks (§2.1); the from-scratch GCN must not use `torch_geometric.nn` or any other GNN library (§2.3); the test set must not influence any tuning decision (§2.4); notebooks are submitted with outputs and must run top to bottom (§3.1).

## 3. Supplementary — graph statistics and homophily

### 3.1 Edges, degrees and components

PyTorch Geometric stores an undirected graph as a `2 × m` tensor `edge_index` that lists **each edge in both directions**. The number of undirected edges is therefore $m/2$ (when there are no self-loops or duplicates), and the average degree is

$$
\bar d = \frac{1}{n}\sum_i d_i = \frac{2\lvert E\rvert}{n}.
$$

Count unique unordered pairs $\{i, j\}$ (and drop self-loops) rather than copying a number from a paper. The raw Planetoid files list some citations twice, or in both directions (paper $a$ cites $b$ and $b$ cites $a$), and these collapse into a single undirected edge in PyG. That is why the edge counts in Kipf & Welling's dataset table are slightly higher than what you compute from `edge_index`.

Citation graphs have a **heavy-tailed degree distribution**: most papers have a handful of links and a few are cited very often. On a log–log plot such a distribution looks roughly like a straight line over part of its range; with a linear axis everything is squeezed into the first bin. The usual explanation is **preferential attachment**: a paper that is already well cited is more likely to be cited again (Barabási & Albert, 1999).

Two cautions when you describe the plot:

- A roughly straight line on a log–log plot is **not proof** of a power law; deciding that needs a proper fit and test (Clauset, Shalizi & Newman, 2009). "Heavy-tailed" is the safe word.
- The shape matters for the model. When most nodes have degree 1 or 2, most nodes see only one or two neighbours, and GCNs are measurably less accurate on such low-degree nodes (Tang et al., 2020; see §10.3).

A **connected component** is a maximal set of nodes joined by paths. An **isolated node** has no edge. Information in a GCN moves only along edges, so a node can only be influenced by nodes in its own component, and at most $L$ hops away.

> [!note] Supplementary — an isolated node in a GCN is an MLP
> For an isolated node $i$, $\tilde d_i = 1$ and the only nonzero in row $i$ of $\hat A$ is $\hat A_{ii} = 1$. Each layer therefore computes $h_i' = \sigma(W h_i)$: exactly the MLP computation. The GCN does not "fail" on isolated nodes; it falls back to the features. Its weights, however, were trained on mostly connected nodes whose representations are neighbourhood averages, so an isolated node's input lies somewhat outside the distribution the weights were fitted to.

**The 2-hop picture.** The specification asks for a drawing of one node's 2-hop neighbourhood, coloured by label. That neighbourhood is exactly the receptive field of a 2-layer GCN (§8.1): everything the model can use to classify the centre node. The colours show, for that one node, how much of the field agrees with its label. One node is an anecdote; the edge homophily ratio (§3.2) asks the same question over the whole graph.

### 3.2 Edge homophily

**Homophily** ("love of the same") is the tendency of linked nodes to share a label; the term comes from sociology (McPherson et al., 2001). The **edge homophily ratio** (spec §2.1; Zhu et al., 2020) is the fraction of edges whose endpoints have the same label:

$$
h = \frac{\big\lvert \{(i,j) \in E : y_i = y_j\} \big\rvert}{\lvert E\rvert} \in [0, 1].
$$

It does not matter whether you count each undirected edge once or twice, as long as numerator and denominator count the same way.

How to read it:

- $h$ close to 1: neighbours almost always share the label, so averaging over a neighbourhood mostly averages **same-class evidence**. It reduces noise and the graph should help.
- $h$ low: averaging mixes classes and can **blur** the boundary that the features alone would draw; plain GCNs are known to struggle on such **heterophilous** graphs.
- A useful reference point is the value expected if edges were placed at random: $\sum_c p_c^2$, where $p_c$ is the fraction of nodes in class $c$. Seven equal classes give $1/7 \approx 0.14$, so an $h$ of 0.8 is far above chance.
- **Class imbalance inflates $h$.** The chance level is higher with fewer classes or one dominant class: three equal classes give $1/3 \approx 0.33$. The same $h$ therefore means less on a 3-class graph than on a 7-class one. Lim et al. (2021) propose a class-insensitive homophily measure for this reason; comparing $h$ with $\sum_c p_c^2$ is the simple version of the same correction.

**Per-class homophily** is the same fraction computed only over edges that start at a node of class $c$, one value per class. A class far below the overall $h$ is one whose papers often cite other topics: neighbourhood averaging pulls its nodes toward other classes, so it is a natural place to look when the confusion matrix shows errors (§10.1).

The **node homophily** $h_i$ is the same fraction computed over the neighbours of one node $i$. It helps to explain individual errors (§10.3); it is the measure used by Pei et al. (2020).

Low homophily does not automatically make a GCN fail: Ma et al. (2022) show that a GCN can still do well when nodes of the same class have similar *mixes* of neighbour labels. The Planetoid graphs are homophilous, so this matters only if you are asked about heterophily.

## 4. Supplementary — the GCN layer explained

### 4.1 Why self-loops?

Without $I$, the sum $\sum_{j \in \mathcal N(i)} W h_j$ would **discard the node's own features**. Adding $I$ puts node $i$ in its own neighbourhood, so its features are kept and mixed with those of its neighbours. It also guarantees $\tilde d_i \ge 1$, so the normalization is defined for isolated nodes.

### 4.2 Why normalize, and why symmetrically?

There are three common ways to aggregate neighbours:

| Aggregation | Matrix | Effect |
| --- | --- | --- |
| Sum | $\tilde A$ | The scale of $h_i'$ grows with the degree; repeated layers make high-degree nodes explode. |
| Mean (random walk) | $\tilde D^{-1}\tilde A$ | Row $i$ sums to 1: $h_i'$ is the average of the neighbourhood. |
| Symmetric | $\tilde D^{-1/2}\tilde A\tilde D^{-1/2}$ | The weight of edge $(i,j)$ is $1/\sqrt{\tilde d_i \tilde d_j}$: a neighbour with many links counts less. |

The symmetric form is what Kipf & Welling use. It keeps $\hat A$ **symmetric**, so its eigenvalues are real, and all of them lie in $(-1, 1]$. Multiplying by $\hat A$ again and again therefore neither explodes nor vanishes (§8.2). Its rows do **not** sum to 1 (see the example below). Compared with the mean, it shrinks the messages that come from hubs, which carry less specific information about any one neighbour.

> [!example] Supplementary — computing $\hat A$ by hand
> Take the path graph $a - b - c$. With self-loops, $\tilde d_a = 2$, $\tilde d_b = 3$, $\tilde d_c = 2$, and
> $$
> \tilde A = \begin{pmatrix} 1 & 1 & 0 \\ 1 & 1 & 1 \\ 0 & 1 & 1 \end{pmatrix},
> \qquad
> \hat A_{ij} = \frac{\tilde A_{ij}}{\sqrt{\tilde d_i \tilde d_j}}
> = \begin{pmatrix} \tfrac12 & \tfrac{1}{\sqrt 6} & 0 \\ \tfrac{1}{\sqrt 6} & \tfrac13 & \tfrac{1}{\sqrt 6} \\ 0 & \tfrac{1}{\sqrt 6} & \tfrac12 \end{pmatrix}
> \approx \begin{pmatrix} 0.5000 & 0.4082 & 0 \\ 0.4082 & 0.3333 & 0.4082 \\ 0 & 0.4082 & 0.5000 \end{pmatrix}.
> $$
> Checks you can always do: $\hat A$ is symmetric; the diagonal is $1/\tilde d_i$; a zero in $\tilde A$ stays zero; the row sums (0.908, 1.150, 0.908) are not 1. The vector $(\sqrt 2, \sqrt 3, \sqrt 2) = \tilde D^{1/2}\mathbf 1$ is an eigenvector with eigenvalue 1: for example, row $a$ gives $\tfrac12\sqrt2 + \tfrac{1}{\sqrt6}\sqrt3 = \tfrac{\sqrt2}{2} + \tfrac{\sqrt2}{2} = \sqrt2$.

The same computation in Python, storing only the nonzeros (a dictionary keyed by $(i, j)$ plays the role of a sparse matrix):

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

### 4.3 Where the formula comes from

Kipf & Welling derive the layer from **spectral graph convolution**. A filter on a graph signal $x$ is defined through the eigenvectors of the normalized Laplacian $L = I - D^{-1/2} A D^{-1/2}$ (the graph analogue of the Fourier basis). Such filters are expensive, so they approximate them by a first-order Chebyshev polynomial, assume $\lambda_{\max} \approx 2$, and share one parameter $\theta$:

$$
g_\theta \star x \approx \theta\big(I + D^{-1/2} A D^{-1/2}\big)x.
$$

The matrix $I + D^{-1/2}AD^{-1/2}$ has eigenvalues in $[0, 2]$, so stacking many layers can blow up or kill the signal numerically. The **renormalization trick** replaces it by $\tilde D^{-1/2}\tilde A\tilde D^{-1/2}$, whose eigenvalues lie in $(-1, 1]$. Generalized to $d$ input channels and $F$ filters, this gives $\hat A X W$ with $W \in \mathbb R^{d \times F}$.

Spatially, the same layer is **message passing**: every node sends $W h_j$ to its neighbours, each message is weighted by $1/\sqrt{\tilde d_i\tilde d_j}$, the messages are summed, and a nonlinearity follows. GraphSAGE and GAT (§7) change only how the messages are weighted and combined.

### 4.4 Parameters and cost

The weights $W^{(\ell)}$ are **shared by all nodes**, as a convolution kernel is shared by all pixels. A two-layer GCN therefore has exactly as many weights as a two-layer MLP of the same width ($d \cdot h + h \cdot C$ plus biases), whatever the size of the graph. Computing $\hat A (H W)$ costs $O(\mathrm{nnz}(\hat A)\cdot F)$ with a sparse $\hat A$; multiplying $HW$ first is cheaper because $F$ is smaller than $d$.

## 5. Supplementary — storing $\hat A$ sparsely

A dense $n \times n$ matrix of 32-bit floats needs $4n^2$ bytes. For PubMed (spec §2.3):

$$
19{,}717^2 = 388{,}760{,}089 \text{ entries} \times 4 \text{ bytes} = 1{,}555{,}040{,}356 \text{ bytes} \approx 1.56 \text{ GB} \;(\approx 1.45 \text{ GiB}).
$$

Almost all of these entries are zero. A **COO** (coordinate) sparse tensor such as `torch.sparse_coo_tensor` stores only the nonzeros: two indices (row, column) and one value each. With 64-bit indices and a 32-bit value, that is $8 + 8 + 4 = 20$ bytes per nonzero, and

$$
\mathrm{nnz}(\hat A) = 2\lvert E\rvert + n
$$

(both directions of every edge, plus one self-loop per node, assuming no duplicate edges). For a graph with tens of thousands of edges this is a few megabytes instead of gigabytes. Time matters as much as memory: a dense product costs $O(n^2 F)$, a sparse one $O(\mathrm{nnz}\cdot F)$.

When building $\hat A$ from `edge_index`, watch for **duplicate edges** and **existing self-loops**: both change the degrees and therefore every weight. A sanity check on a small hand-computed graph (the specification asks for one with 4 nodes) catches such mistakes.

## 6. Supplementary — training and evaluating fairly

### 6.1 The reference configuration

Kipf & Welling train the two-layer GCN with 16 hidden units, dropout 0.5, learning rate 0.01, weight decay (L2) $5 \times 10^{-4}$, the Adam optimizer and up to 200 epochs; the specification recommends the same starting point (spec §2.3). Details of the original implementation that affect results:

- **Dropout** is applied to the input of each layer, during training only.
- **Weight decay** is applied to the first layer only.
- Weights use **Glorot (Xavier) initialization**.
- Training stops early if the validation loss does not improve for 10 epochs.
- Bag-of-words features are **row-normalized** (each row sums to 1).

With this setup the paper reports test accuracies of 81.5% (Cora), 70.3% (CiteSeer) and 79.0% (PubMed) on the public split.

### 6.2 Why 10 seeds?

With 20 labels per class, a different weight initialization or dropout pattern can move test accuracy by a percentage point or more. One run cannot tell a real improvement from luck. Reporting **mean ± standard deviation over fixed seeds** makes results comparable and reproducible. Seed every source of randomness (Python, NumPy, PyTorch), and state whether the standard deviation is the population ($\div n$) or sample ($\div (n-1)$) version.

### 6.3 Model selection without touching the test set

The validation set (500 nodes) is for every decision: hyperparameters, the epoch to stop at, which model to report. The test set (1,000 nodes) is evaluated **once** for the selected configuration. Looking at test accuracy while tuning turns the test set into a second validation set and makes the reported number optimistic.

> [!note] Supplementary — a pitfall with `MLPClassifier`
> `sklearn.neural_network.MLPClassifier(early_stopping=True)` holds out a fraction (`validation_fraction`, 10% by default) **of the training data** as its own validation set. With 140 training nodes this removes about 14 of them. Selecting hyperparameters on the official validation mask avoids this. The regularization strength `alpha` is an L2 penalty, the counterpart of weight decay.

### 6.4 Implementation from scratch vs. a library layer

`torch_geometric.nn.GCNConv` implements the same formula: it adds self-loops, applies symmetric normalization, then multiplies by a learned weight and adds a bias. When two implementations of "the same" model differ by several points, the usual causes are differences in **initialization** (Glorot vs. PyTorch's default for `nn.Linear`), **where the bias is added** (before or after propagation), **where dropout is applied**, **which parameters get weight decay**, **feature normalization**, and **duplicate edges or self-loops** in $\hat A$. Comparing the two models with the same seeds and checking each of these in turn usually explains the gap.

## 7. Supplementary — other GNN architectures

**GraphSAGE** (Hamilton et al., 2017) separates the node's own representation from an aggregate of its neighbours:

$$
h_{\mathcal N(i)} = \operatorname{AGG}\big(\{h_j : j \in \mathcal N(i)\}\big), \qquad
h_i' = \sigma\big(W \cdot [\,h_i \,\Vert\, h_{\mathcal N(i)}\,]\big),
$$

where $\Vert$ is concatenation and AGG is the mean, an LSTM or a max-pool. The original method **samples** a fixed number of neighbours per node, which bounds the cost on large graphs, and is designed for the **inductive** setting (new nodes or graphs at test time). PyTorch Geometric's `SAGEConv` with mean aggregation computes $W_1 h_i + W_2 \cdot \operatorname{mean}_{j \in \mathcal N(i)} h_j$ over all neighbours.

**GAT** (Veličković et al., 2018) learns how much each neighbour matters instead of fixing it from degrees:

$$
e_{ij} = \operatorname{LeakyReLU}\big(\mathbf a^\top [\,W h_i \,\Vert\, W h_j\,]\big), \qquad
\alpha_{ij} = \frac{\exp(e_{ij})}{\sum_{k \in \mathcal N(i)\cup\{i\}} \exp(e_{ik})}, \qquad
h_i' = \sigma\Big(\sum_{j \in \mathcal N(i)\cup\{i\}} \alpha_{ij} W h_j\Big).
$$

Several **attention heads** run in parallel; their outputs are concatenated in hidden layers, and averaged (or replaced by a single head) in the output layer. The paper's Cora model uses 8 heads of 8 features and dropout 0.6, a heavier regularization than GCN's because attention adds parameters.

| | GCN | GraphSAGE | GAT |
| --- | --- | --- | --- |
| Neighbour weight | fixed: $1/\sqrt{\tilde d_i\tilde d_j}$ | fixed: mean (or learned pool) | learned: $\alpha_{ij}$ |
| Own features | mixed in through the self-loop | kept separate (concatenation / own weight) | mixed in through the self-loop |
| Designed for | transductive, full graph | inductive, neighbour sampling | both |
| Extra cost | none | sampling, two weight matrices | attention per edge and head |

On homophilous citation graphs with few labels the three usually land within a few points of each other. Which wins depends on tuning and the dataset; this is exactly what the project's comparison measures.

## 8. Supplementary — depth and over-smoothing

### 8.1 The receptive field

With $L$ layers, node $i$'s output depends on every node within $L$ hops (spec Figure 1). In small-world citation graphs the number of nodes within $L$ hops grows very fast, so for moderately large $L$ every node "sees" a large part of its component.

### 8.2 Why deep GCNs make nodes look alike

Ignore the weights and nonlinearities for a moment, so each layer is just a multiplication by $\hat A$. Because $\hat A$ is symmetric with eigenvalues in $(-1, 1]$, write it as $\hat A = \sum_k \lambda_k u_k u_k^\top$. Then

$$
\hat A^{L} X = \sum_k \lambda_k^{L}\, u_k u_k^\top X .
$$

On a **connected** graph the largest eigenvalue $\lambda_1 = 1$ is simple, with eigenvector $u_1 \propto \tilde D^{1/2}\mathbf 1$ (component $i$ is $\sqrt{\tilde d_i}$), and all other $\lvert\lambda_k\rvert < 1$. As $L$ grows, every term but the first vanishes:

$$
\hat A^{L} X \;\longrightarrow\; u_1 u_1^\top X, \qquad \text{so row } i \;\to\; \sqrt{\tilde d_i}\cdot c \text{ for one shared vector } c .
$$

All rows become **parallel**: they differ only in length, by $\sqrt{\tilde d_i}$, and the cosine similarity between any two nodes tends to 1. The features of a node are washed out by the average over its whole component, and the classifier can no longer separate classes. This is **over-smoothing**. Li, Han & Wu (2018) showed that a GCN layer is a form of **Laplacian smoothing**: a little smoothing helps (neighbours in the same class get similar representations), too much makes all nodes indistinguishable.

With several components the limit is per component, so nodes in different components (an isolated node, for example) do not merge. The learned weights and ReLUs change the picture quantitatively but not the trend; in practice, test accuracy usually peaks at two or three layers and then falls, while the average cosine similarity of the outputs rises. Deep GCNs are also harder to optimize (more parameters, vanishing gradients), which adds to the drop.

> [!example] Supplementary — over-smoothing on a toy graph
> Two triangles, $\{0,1,2\}$ (class A) and $\{3,4,5\}$ (class B), joined by the edge $2 - 3$. Six of the seven edges are within a class, so $h = 6/7 \approx 0.857$. Each node has a 2-D feature pointing roughly along its class's axis. The program applies $\hat A$ repeatedly and prints the cosine similarity of two nodes of the same class, two nodes of different classes, and the mean over all pairs.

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

> [!note] Supplementary — reading the output
> One step of smoothing is **good**: the two nodes of class A become identical in direction (0.995 → 1.000), and the nodes of different classes move *apart* (0.293 → 0.200), because each node's noise is averaged with same-class neighbours. From two steps on, information leaks over the bridge edge and the classes merge; by 32 steps every node points the same way and no classifier can separate A from B. This is the trend Experiment 1 measures on real graphs, where a sample of 10,000 random pairs replaces "all pairs" (spec §2.5).

Common remedies, outside the project's scope: residual or skip connections, jumping-knowledge networks that combine all layers, normalization layers such as PairNorm, and propagation schemes that keep a fraction of the original features at every step (APPNP).

## 9. Supplementary — why the graph matters most with few labels

With $k$ labelled nodes per class, the MLP learns a $d$-dimensional decision rule from only $kC$ points: 7 points in 1,433 dimensions when $k = 1$ on Cora. It badly overfits, and the unlabelled nodes contribute nothing.

The GCN also fits the loss on $kC$ nodes, but each labelled node's representation is computed from its 2-hop neighbourhood, and the gradient reaches the weights through the features of all of those neighbours. Conversely, an unlabelled test node is classified from a representation that averages its neighbours. Under homophily this works like **label propagation**: labels effectively spread to nearby nodes of the same class. The fewer the labels, the larger the share of nodes that the MLP has no information about but the graph can still reach, so the gap between GCN and MLP is typically **largest for small $k$** and narrows as $k$ grows and the MLP sees enough examples to learn from features alone.

For the resampled training sets, labelled nodes must come only from nodes outside the validation and test masks, so that validation and test stay identical for every $k$ (spec §2.5). Resampling is another source of randomness; fixing the seed per run keeps the comparison fair.

## 10. Supplementary — interpreting the evaluation

### 10.1 Classification report and confusion matrix

`sklearn.metrics.classification_report` gives, per class, **precision** (of the nodes predicted as $c$, how many are $c$), **recall** (of the nodes in $c$, how many were found), their harmonic mean **F1**, and the **support** (number of true nodes of the class). The **macro average** weights every class equally and exposes weak small classes; the **weighted average** weights by support and stays close to accuracy.

In `sklearn.metrics.confusion_matrix`, rows are **true** classes and columns are **predicted** classes. The diagonal holds correct predictions; a large off-diagonal cell $(a, b)$ means class $a$ is often mistaken for $b$. In citation graphs such confusions are often between neighbouring research topics, which share vocabulary and also cite each other.

### 10.2 t-SNE plots

t-SNE maps high-dimensional vectors to 2-D so that **nearby points stay nearby**. Useful for judging whether classes form separate clusters; misleading if read too literally:

- distances **between** clusters and the **size** of a cluster carry little meaning;
- the picture depends on the perplexity and the random seed (fix `random_state`);
- it is slow for tens of thousands of points (subsample, for example the test nodes).

A GCN's first-layer output usually shows tighter, better-separated class clusters than an MLP's hidden layer, because neighbourhood averaging has already pulled same-class nodes together. Overlapping regions point to the classes the confusion matrix confuses.

### 10.3 For which nodes does the graph help or hurt?

Accuracy averaged over all test nodes hides where the difference comes from. Grouping test nodes and comparing MLP and GCN accuracy per group (after the final evaluation, so no decision is based on it) shows the mechanism:

- **By degree.** Low-degree nodes get little neighbourhood information, so the GCN gains less on them; isolated nodes behave like the MLP (§3.1). High-degree nodes gain the most from averaging, unless their neighbourhoods are mixed.
- **By node homophily $h_i$.** Nodes whose neighbours mostly share their label benefit; nodes whose neighbours mostly have *another* label are pulled toward the wrong class, so the GCN can be **worse** than the MLP on them.
- **By class.** Classes whose nodes link mostly within the class benefit most; small classes that are cited by a larger class can be absorbed by it.

### 10.4 Comparing datasets

The improvement of a GCN over an MLP on a dataset is expected to grow with the **homophily ratio** (averaging helps only if neighbours agree) and to be larger when the **label rate** is lower (the graph replaces missing labels). How informative the features are matters too: if features alone already separate the classes well, there is less left for the graph to add. The specification asks for exactly this relation between improvement, homophily and number of labelled nodes (spec §2.6).

## Common misconceptions and important distinctions

- **"The GCN uses test labels because it sees test nodes."** It uses test **features and edges**, which is allowed in the transductive setting; test **labels** never enter the loss.
- **"A GCN has more parameters than an MLP."** Not with the same widths: the weights are shared across nodes and $\hat A$ is fixed, not learned. The difference is the propagation, not the parameter count.
- **"$\hat A$ averages the neighbours."** Only approximately: symmetric normalization gives rows that do not sum to 1. Row-normalization $\tilde D^{-1}\tilde A$ is the true average.
- **"More layers capture more context, so deeper is better."** More hops also means more smoothing; accuracy usually drops after two or three layers (over-smoothing).
- **"Edges in `edge_index` = undirected edges."** PyG lists each undirected edge twice.
- **"Edge homophily 0.8 means 80% accuracy."** It describes the graph, not a model; it says how much neighbourhood averaging can be trusted.
- **"A straight line on a log–log plot proves a power law."** It is suggestive at best; say heavy-tailed unless you fit and test a distribution.
- **"The same $h$ means the same on every dataset."** Compare it with the chance level $\sum_c p_c^2$, which is higher when there are fewer or unbalanced classes.
- **"A GCN can't classify an isolated node."** It can: with a self-loop it computes the MLP function on that node's features.
- **Validation vs. test.** Every choice (hyperparameters, early stopping, model) uses validation; test is used once.
- **One run vs. mean ± std.** With 20 labels per class, a single run can mislead; compare means over the same fixed seeds.

## Summary

- Node classification on a graph predicts the labels of unlabelled nodes from features, edges and a few labels; in the transductive setting all features and edges are visible, but only training labels enter the loss.
- A GCN layer is $\sigma(\hat A H W)$ with $\hat A = \tilde D^{-1/2}(A + I)\tilde D^{-1/2}$. Replacing $\hat A$ by $I$ gives an MLP, so comparing the two isolates the value of the graph.
- Self-loops keep a node's own features; symmetric normalization keeps the eigenvalues of $\hat A$ in $(-1, 1]$ and down-weights hubs.
- $\hat A$ must be sparse: a dense PubMed matrix takes about 1.56 GB in float32, the sparse one has only $2\lvert E\rvert + n$ nonzeros.
- High edge homophily predicts that neighbourhood averaging helps; heterophilous neighbourhoods are where the graph can hurt.
- Repeated propagation drives all node representations toward the dominant eigenvector of $\hat A$ (over-smoothing), so accuracy falls and cosine similarity rises with depth.
- The graph helps most when labels are scarce, because it lets unlabelled neighbours stand in for missing labels.
- GraphSAGE separates self and neighbour information and samples neighbours; GAT learns the neighbour weights with attention.

## Review questions

1. Why is node classification on the Planetoid split called transductive and semi-supervised?
2. Compute $\hat A$ for the star graph with centre $c$ and leaves $\ell_1, \ell_2, \ell_3$.
3. What happens to the GCN layer if you forget the self-loops? If you forget the normalization?
4. Show that a GCN computes the MLP function on an isolated node.
5. How many bytes does a dense float32 $\hat A$ need for $n = 10{,}000$? How many nonzeros does the sparse $\hat A$ have for a graph with 30,000 undirected edges and no duplicates?
6. A graph has three equal-sized classes and edge homophily 0.35. What do you expect from a GCN compared with an MLP?
7. Explain over-smoothing using the eigenvectors of $\hat A$. Why does the limit depend on $\sqrt{\tilde d_i}$?
8. Why can the GCN–MLP gap be larger at $k = 1$ label per class than at $k = 20$?
9. Name three implementation details that can make a from-scratch GCN differ from `GCNConv`.
10. How do GAT's neighbour weights differ from GCN's?
11. Why should test accuracy not be printed while tuning hyperparameters?
12. In a t-SNE plot, two class clusters are far apart. What can you conclude, and what can you not?
13. Why can the number of undirected edges you compute from PyG differ from the number in a paper's dataset table?
14. Two graphs both have $h = 0.75$. One has two equal classes, the other six. On which does the graph carry more information about the labels?

> [!question]- Short answers
> 1. All nodes, edges and features (including test nodes) are used during training — transductive — while only a small labelled subset (20 per class) supplies the loss and the rest is unlabelled — semi-supervised.
> 2. $\tilde d_c = 4$, $\tilde d_{\ell} = 2$. Diagonal: $\hat A_{cc} = 1/4$, $\hat A_{\ell\ell} = 1/2$. Off-diagonal: $\hat A_{c\ell} = \hat A_{\ell c} = 1/\sqrt{8} \approx 0.354$; leaf–leaf entries are 0.
> 3. Without self-loops a node ignores its own features (and an isolated node gets a zero row and division by zero in $D^{-1/2}$). Without normalization the output scale grows with degree and explodes over layers.
> 4. Row $i$ of $\hat A$ has only $\hat A_{ii} = 1/\sqrt{1\cdot1} = 1$, so $(\hat A H W)_i = h_i W$ and each layer is $\sigma(h_i W)$.
> 5. $4 \times 10^8$ bytes = 400 MB. $2 \times 30{,}000 + 10{,}000 = 70{,}000$ nonzeros.
> 6. Random edges would give $3 \times (1/3)^2 = 0.33$, so 0.35 is barely above chance: neighbourhood averaging mixes classes and a plain GCN may not beat, or may lose to, the MLP.
> 7. $\hat A^L = \sum_k \lambda_k^L u_k u_k^\top$; all $\lvert\lambda_k\rvert < 1$ except $\lambda_1 = 1$, so only $u_1 u_1^\top X$ survives; $u_1 \propto \tilde D^{1/2}\mathbf 1$, hence row $i$ tends to $\sqrt{\tilde d_i}$ times a shared vector and all rows become parallel.
> 8. At $k = 1$ the MLP has $C$ examples in a very high-dimensional space and generalizes poorly; the GCN still benefits from the features of all nodes near each labelled node. At $k = 20$ the MLP has more examples, so the graph adds relatively less.
> 9. Any three of: weight initialization, bias before/after propagation, dropout placement, weight decay on all vs. first layer, feature normalization, duplicate edges or self-loops in $\hat A$.
> 10. GCN fixes them from degrees ($1/\sqrt{\tilde d_i\tilde d_j}$); GAT learns them per edge from the features with attention and a softmax over the neighbourhood.
> 11. Any decision made after seeing test accuracy fits the test set, so the reported test accuracy becomes an optimistic estimate.
> 12. That the classes are locally well separated in the representation. Not that they are "more different" than closer clusters, nor anything from the cluster sizes; t-SNE does not preserve global distances.
> 13. The raw files contain repeated and reciprocal citations; PyG merges each pair into one undirected edge (and stores it in both directions). Count unique unordered pairs without self-loops.
> 14. Chance levels are $2 \times (1/2)^2 = 0.5$ and $6 \times (1/6)^2 \approx 0.17$. An $h$ of 0.75 is only 0.25 above chance on the first graph but about 0.58 above it on the second, so the graph is far more informative on the six-class graph.

## References

- Project specification: `Graph neural networks project 2 (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 (graph neural network topic) (private).
- T. N. Kipf and M. Welling, "Semi-supervised classification with graph convolutional networks," *ICLR*, 2017 (spec ref. [1]).
- Z. Yang, W. W. Cohen and R. Salakhutdinov, "Revisiting semi-supervised learning with graph embeddings," *ICML*, 2016 (spec ref. [2]; the Planetoid datasets and split).
- P. Veličković, G. Cucurull, A. Casanova, A. Romero, P. Liò and Y. Bengio, "Graph attention networks," *ICLR*, 2018 (spec ref. [3]).
- W. L. Hamilton, R. Ying and J. Leskovec, "Inductive representation learning on large graphs," *NeurIPS*, 2017 (spec ref. [4]).
- Q. Li, Z. Han and X.-M. Wu, "Deeper insights into graph convolutional networks for semi-supervised learning," *AAAI*, 2018 (GCN as Laplacian smoothing; over-smoothing).
- P. Sen, G. Namata, M. Bilgic, L. Getoor, B. Gallagher and T. Eliassi-Rad, "Collective classification in network data," *AI Magazine* 29(3), 2008 (origin of Cora and CiteSeer).
- G. Namata, B. London, L. Getoor and B. Huang, "Query-driven active surveying for collective classification," *Workshop on Mining and Learning with Graphs (MLG)*, 2012 (origin of PubMed).
- M. McPherson, L. Smith-Lovin and J. M. Cook, "Birds of a feather: homophily in social networks," *Annual Review of Sociology* 27, 2001.
- A.-L. Barabási and R. Albert, "Emergence of scaling in random networks," *Science* 286(5439), 1999.
- A. Clauset, C. R. Shalizi and M. E. J. Newman, "Power-law distributions in empirical data," *SIAM Review* 51(4), 2009.
- X. Tang et al., "Investigating and mitigating degree-related biases in graph convolutional networks," *CIKM*, 2020.
- J. Zhu, Y. Yan, L. Zhao, M. Heimann, L. Akoglu and D. Koutra, "Beyond homophily in graph neural networks: current limitations and effective designs," *NeurIPS*, 2020 (the edge homophily ratio).
- H. Pei, B. Wei, K. C.-C. Chang, Y. Lei and B. Yang, "Geom-GCN: geometric graph convolutional networks," *ICLR*, 2020 (node homophily).
- D. Lim et al., "Large scale learning on non-homophilous graphs: new benchmarks and strong simple methods," *NeurIPS*, 2021 (class-insensitive homophily).
- Y. Ma, X. Liu, N. Shah and J. Tang, "Is homophily a necessity for graph neural networks?," *ICLR*, 2022.
- L. van der Maaten and G. Hinton, "Visualizing data using t-SNE," *Journal of Machine Learning Research* 9, 2008.
- PyTorch Geometric documentation: `torch_geometric.datasets.Planetoid`, `torch_geometric.nn.GCNConv`, `SAGEConv`, `GATConv`.

Background: [[Library/artificial-intelligence/multi-layer-perceptron|Lecture 6.1 — Multi-Layer Perceptron]] · Projects: [[Library/artificial-intelligence/project-theory/index|Artificial Intelligence Foundations projects]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]]
