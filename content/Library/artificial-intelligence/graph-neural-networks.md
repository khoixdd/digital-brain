---
title: "Lecture 7.2: Graph Neural Networks"
note_id: artificial-intelligence-graph-neural-networks
lang: en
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
---

> [!info] How to read this note
> **Source** — *Graph Neural Network*, Nguyễn Ngọc Thảo and Nguyễn Hải Minh. S12 means PDF page 12. The lecture develops graph representations (S3–S18), GNNs (S19–S47) and embeddings (S48–S59). S60 credits the Distill article below.
> **Reading order** — 7.2 follows [[Library/artificial-intelligence/convolutional-neural-networks|CNN]] on this site. The [[Library/artificial-intelligence/project-theory/graph-neural-networks|GNN theory note]] is a separate companion.
> **Scope** — The rail network, numerical traces, diagrams, code and exercises are supplementary examples. The author has not reviewed this note yet.

## Why this lecture matters

Imagine three stations A–B–C. A reports a delay while B and C look normal. A classifier that reads only C's sensors has no way to distinguish this morning from a quiet one. A Graph Neural Network (GNN) can carry the signal along the tracks.

A GNN learns how to transform the attributes attached to a graph while respecting its symmetries (S20). It has to solve two problems at once. It must use connectivity when changing the tracks matters, and it must ignore changes to the order in which we list the stations. We will test both properties on the same small network.

**Roadmap**

1. Turn objects and relations into tensors and choose a prediction target (S4–S18).
2. Compare independent transformations, pooling and message passing (S20–S38).
3. Trace a two-layer update, then add edges and global context (S37–S47).
4. Choose what an embedding should preserve, compute a biased walk and test the implementation (S49–S59).

**Prerequisites** — Review vectors, matrix multiplication and the [[Library/artificial-intelligence/multi-layer-perceptron|MLP]] forward pass. For the last part, recall how to normalize positive weights into probabilities.

## 1. What data goes into a graph?

### 1.1 Structure and attributes (S4–S10)

In a graph $G=(V,E)$ each node represents a station. An edge records a direct connection. For a one-way service, use a directed edge and specify whether messages follow incoming or outgoing links. Node features might include delay, edge features travel time, and a global feature the day of the week.

An adjacency matrix records connectivity. Use rows for receivers and columns for senders, so $A_{vu}=1$ means that $u$ can send a message to $v$. Other texts transpose this convention. A bidirectional line gives a symmetric matrix, so it is easy to overlook the difference until a one-way track appears.

> [!example]- Supplementary — encode the three stations
> Order the stations A, B, C. Each row of $X$ contains delay in minutes and the number of open platforms. The two physical tracks give four directed messages.
>
> $$
> A=\begin{bmatrix}0&1&0\\1&0&1\\0&1&0\end{bmatrix},\qquad
> X=\begin{bmatrix}6&2\\0&3\\0&1\end{bmatrix},\qquad
> AX=\begin{bmatrix}0&3\\6&3\\0&3\end{bmatrix}.
> $$
>
> Read row B of $AX$ as $1(6,2)+0(0,3)+1(0,1)=(6,3)$. B's own platforms have not been counted. The 3 in this row comes from A and C.

For a sparse graph it is usually wasteful to allocate an entry for every possible pair. An edge list stores senders and receivers for the links that exist. Store one aligned row of edge features for each entry. If a sort moves the sender and receiver but leaves travel times behind, the shapes still look correct and the data are wrong.

> [!question]- Check yourself — make the last track one-way
> Keep B → C and remove C → B. Which entry changes? Set row B, column C to zero. B now receives only A's vector, while C still receives B's.

### 1.2 The same graph can support different tasks (S11–S18)

The target determines the shape of the output. In a molecule, atoms and bonds can support a single molecular label. A social graph can support one label per account or one score per candidate friendship. A **prediction head** is the last function mapping the chosen representation to that output.

| Target | Question | Input to the prediction head |
| --- | --- | --- |
| Node | Will C be crowded? | Updated vector at C |
| Edge | Will the B–C segment close? | Both endpoints and segment features |
| Graph | Will the network meet its punctuality goal? | One pooled vector per network |

> [!note] Supplementary — a missing link is a candidate too
> Predicting the travel time of B–C uses an existing edge. Predicting whether a new A–C service will open requires scoring a pair absent from the input. If you hide an undirected connection for evaluation, remove both directions before computing embeddings. Otherwise a message can reveal the answer.

## 2. From independent MLPs to pooling

### 2.1 A graph-in, graph-out layer (S20–S25)

Let $h_v$ describe node $v$, $e_{uv}$ describe a link and $g$ describe the network. A simple baseline applies one function to every node, another to every edge and a third to the global vector. The functions may have different parameters. The same node function is reused at every station.

$$
h'_v=f_V(h_v),\quad e'_{uv}=f_E(e_{uv}),\quad g'=f_G(g).
$$

Changing B–C into A–C while keeping the station features fixed cannot change $h'_C$. No input to $f_V$ tells it who is connected to C. Increasing the width of this MLP cannot supply that missing input. The next design decision is where to combine information.

### 2.2 Pooling routes information to a target (S26–S32)

**Pooling** compresses a variable number of vectors to a fixed width. A station with one neighbor and a hub with twenty can therefore use the same next layer. A **readout** produces the representation used for a prediction, often by pooling.

- **Edge → node.** Group incoming edges by destination. If trains arrive at B after 4 and 10 minutes, min gives time to the next train, while mean gives 7 minutes.
- **Node → edge.** Combine the two endpoint vectors. Ordered concatenation retains direction. For an undirected label, use a symmetric combination such as their sum and absolute difference.
- **Node → graph.** Pool within each graph separately. Summing open platforms gives 6 for our line. Averaging gives 2 per station. Pooling all rows of a batch would merge different networks into one example.

> [!question]- Can a mean tell two neighbors with value 3 from four with value 3?
> Both means equal 3. The sums are 6 and 12. Include degree if the count matters.

## 3. Message passing inside the layer (S33–S38)

Pooling only at the end can produce a graph label, yet leave every intermediate node unaware of its neighbors. Put aggregation inside the layer and the next layer can use what neighbors have already learned.

### 3.1 Gather, aggregate, update

Applying the same MLP separately to every station shares parameters but leaves each station isolated. For each incoming neighbor $u$ of $v$, first **construct** a message using the two node states and edge attributes. **Aggregate** messages in any order, then **update** the receiving node using its old state and the result.

$$
m_{uv}=\phi(h_u,h_v,e_{uv}),\qquad
h'_v=\psi\left(h_v,\sum_{u\in N(v)}m_{uv}\right).
$$

Here $\phi$ and $\psi$ can be learned functions shared across edges and nodes respectively. Swapping two neighbors leaves the sum unchanged. Renaming all stations consistently just renames the corresponding node outputs (equivariance). A sum over all node outputs removes even that ordering (invariance).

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

The arrows describe one update of B. A and C have their own copies of this computation with the same parameters. If a node has no incoming edges, a sum can return a zero vector. A mean needs an explicit convention, such as adding a self-loop. If the update already uses the old node state, adding a self-loop gives that state another route into the result.

### 3.2 Two synchronous rounds

Use undirected tracks, scalar features and a fixed mean over the node itself and its neighbors. This simplifies the layer so we can isolate information flow. Each row is computed entirely from the preceding row.

| Round | A | B | C |
| --- | --- | --- | --- |
| 0 | 6 | 0 | 0 |
| 1 | (6+0)/2 = 3 | (6+0+0)/3 = 2 | (0+0)/2 = 0 |
| 2 | (3+2)/2 = 2.5 | (3+2+0)/3 = 5/3 | (2+0)/2 = 1 |

C receives a nonzero signal only in round two. Overwriting B before reading it for C would create a two-hop shortcut within one round. The final 1 is a feature, not a calibrated forecast of one minute of delay.

> [!example]- Supplementary — recover the same result with a matrix
> Let $\tilde A=A+I$ and put its row sums on the diagonal of $\tilde D$. Left multiplication by $\tilde D^{-1}$ divides each row by its own count.
>
> $$
> P=\tilde D^{-1}\tilde A=
> \begin{bmatrix}1/2&1/2&0\\1/3&1/3&1/3\\0&1/2&1/2\end{bmatrix}.
> $$
>
> In $P^2$, the entry at row C, column A is $(1/2)(1/3)=1/6$. Only the path through B contributes. Multiplying the initial 6 by that coefficient explains exactly why C ends up at 1. This is a row mean. Symmetric degree normalization would use different coefficients.

> [!question]- Check yourself — remove the self-loops
> With neighbor means only, the first row of results is $(0,3,0)$ and the second $(3,0,3)$. Information can travel without self-loops, but a node can lose its own signal after one step.

## 4. What does the network learn?

### 4.1 A trainable update and a prediction head

The previous average has no trainable weights. A simple extension of S25 and S34 keeps self and neighbor contributions separate. For row vectors of width $d$, both weight matrices below have shape $d\times f$ and the bias has $f$ entries.

$$
h'_v=\operatorname{ReLU}(h_vW_s+\bar h_{N(v)}W_n+b).
$$

> [!example]- Supplementary — from inputs to a loss at B
> 1. Use the two columns of $X$. At B, self is $(0,3)$ and the neighbor mean is $(3,1.5)$.
> 2. Take $W_s=(1,-1)^\top$, $W_n=(2,0)^\top$, $b=-1$. The preactivation is $-3+6-1=2$. ReLU leaves 2 unchanged.
> 3. A binary head with logit $h'_B-1$ outputs $\sigma(1)\approx0.7311$. With target 1, the loss is $-\ln\sigma(1)\approx0.3133$.
> 4. Suppose only B has a training label. Its loss still depends on A and C through the mean. Backpropagation updates the shared weights. Unlabeled features are useful even without a separate loss on each neighbor.

> [!question]- Check yourself — how many parameters for 100 stations?
> For $d=2,f=1$ the update has $2df+f=5$ parameters, excluding the head. Adding stations increases the number of activations and messages, while these five weights and biases are reused.

### 4.2 A symmetry test (S20, S38)

Write $S$ for a permutation matrix that reorders the stations. Reorder the rows of $X$ and both axes of $A$. The product $(SAS^\top)(SX)=SAX$ follows because $S^\top S=I$. This gives a quick debugging rule. If you shuffle the rows of $X$ alone, you have reassigned measurements to other stations and the prediction can legitimately change.

> [!question]- If A and C exchange names, should the network prediction change?
> No, provided edges and features follow the renaming and the readout is permutation invariant.

## 5. Receptive fields and the cost of depth (S21, S37–S40)

A [[Library/artificial-intelligence/convolutional-neural-networks|CNN]] has regular pixel offsets. Stations have variable numbers of neighbors. With only local updates, $k$ layers reach at most $k$ hops. A busy hub can make that neighborhood expensive. Sampling a subset saves work but can miss the only delayed train.

A hop is one edge traversal. Depth counts successive updates, whereas degree counts immediate neighbors. A node of degree 100 can receive 100 direct messages in one layer. A node three edges away may require three layers even on a very small graph. Reachability says a signal *can* arrive. A learned weight of zero can still discard it.

| Symptom | Mechanism | Diagnostic experiment |
| --- | --- | --- |
| Neighborhood explosion | Expanding the computation touches too many nodes or edges. | Count sampled edges per layer and compare memory use. |
| Over-squashing | Many independent signals must cross a narrow path through a fixed-width vector. | Vary a distant input and check how much the target changes. |
| Over-smoothing | Repeated mixing makes different nodes hard to distinguish. | Track distances between node vectors as depth increases. |

> [!example]- Supplementary — three failures, three observations
> With ten new neighbors per expansion and no overlaps, three hops involve $1+10+100+1000=1111$ nodes. Sampling two per step reduces that tree to 15. If all branches must pass through one scalar sum, inputs $(1,5)$ and $(3,3)$ become indistinguishable at the bottleneck. Finally, on our three-station line, the range falls from 6 to 3 to 1.5 after successive averages. Even this tiny graph exhibits smoothing.

> [!question]- Check yourself — will sampling cure all three?
> Sampling directly controls expansion. It can also drop a useful branch. It guarantees neither an adequate communication channel nor distinct final vectors.

## 6. Edge messages and global context (S41–S47)

An edge update can combine the previous segment state with the two endpoints. Pool the updated edges and nodes into a global vector and feed it back in the next layer. Now even disconnected stations can share context. The local hop bound no longer describes every path.

A **context vector** summarizes the graph. In one possible schedule, update edges first, then nodes, then the context. The order matters. A station receiving the old context cannot yet see a change that only enters the new context at the end of that block.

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

> [!example]- Supplementary — when a closed track should block a signal
> Give each incoming edge an availability $w_{uv}$. Let the message be $w_{uv}h_u$. If the delayed train at A cannot reach B, choose $w_{AB}=0$. The sum at B drops from 6 to 0. Simply appending the word “closed” as a feature would require the network to learn that rule. A hard mask enforces it by design.

> [!question]- Check yourself — does a graph readout by itself connect two stations?
> A final readout combines their signals for the graph prediction. For one node to use the other's information, a later node update must consume the pooled vector or another path must exist.

## 7. Learning embeddings (S49–S53)

### 7.1 Decide which relation to reconstruct

An **embedding** is a vector representing an object. The object may be a node, an edge or a whole graph. In a knowledge graph a relation type can have its own vector too. The quality of an embedding depends on what you expect to recover. Two distant hubs can play similar roles even though no train connects them directly.

An encoder maps a node to a vector $z_v$. A decoder might score a possible link by $z_u^\top z_v$. This score is symmetric, so it cannot distinguish the two directions of a one-way service. Separate source and destination embeddings are one remedy.

> [!example]- Supplementary — compare two candidate links
> For $z_A=(1,2)$, $z_B=(2,1)$ and $z_C=(1,-1)$, the scores are 4 for A–B and −1 for A–C. A sigmoid maps them to about 0.9820 and 0.2689. This preserves the ranking. Calibration still has to be checked against real frequencies.

### 7.2 Factorization as a decoder

Choose a similarity matrix $M$. Look for two tables of $d$-dimensional vectors whose dot products approximate its entries. The row for station $u$ in $Z$ describes its role as a source. The row for $v$ in $C$ describes its role as a context.

$$
M\approx ZC^\top,\qquad \hat M_{uv}=\sum_{j=1}^{d}Z_{uj}C_{vj}.
$$

For 100 nodes and $d=4$, the two tables hold 800 numbers instead of 10,000 dense entries. This comparison concerns dense scores. An edge list for a sparse graph may be smaller still. Factorizing adjacency rewards recovering direct links. Factorizing co-occurrence scores rewards recovering a different relation.

> [!question]- Check yourself — what if the two tables are tied?
> With $C=Z$, the reconstructed matrix is symmetric. A directed relation with unequal forward and reverse scores cannot be represented exactly that way.

## 8. Random walks and learned encoders (S54–S59)

### 8.1 DeepWalk turns paths into training pairs

A truncated random walk starts at a node, repeatedly samples one adjacent node and stops after a chosen number of steps. DeepWalk treats the resulting node sequence like words in a sentence. A skip-gram model learns to identify likely context nodes given a center node. The training pairs depend on both the walk and the context window.

> [!example]- Supplementary — slide the context window
> In the walk A, B, C, B, A, center the window at C. Radius 1 produces (C,B) twice. Radius 2 also produces (C,A) twice. The two occurrences of B carry frequency information. Removing duplicates changes the training distribution. C and A co-occur without a direct edge.

### 8.2 node2vec remembers the previous step

Suppose the walker just moved from $t$ to $v$. In the undirected setting, a candidate neighbor $x$ of $v$ is zero, one or two edges away from $t$. Multiply the ordinary edge weight by the bias below, then normalize over all candidates. See Grover and Leskovec, §3.2.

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

> [!example]- Supplementary — compute all three probabilities
> Add a station D connected to both A and B. All tracks have unit weight. After A → B, choose among A (return), D (also adjacent to A) and C (two hops from A). Set $p=2,q=1/2$.
>
> 1. Weights in order A, D, C are $1/2,1,2$.
> 2. Their sum is $7/2$. Divide each by that sum to obtain $1/7,2/7,4/7$.
> 3. Larger $p$ discourages returning. Smaller $q$ favors moving outward. These are soft preferences. The walk can revisit nodes and does not maintain a BFS queue or a DFS stack.

> [!question]- Check yourself — does $p=q=1$ always give equal probabilities?
> It removes the bias. Unequal edge weights still give unequal probabilities.

### 8.3 What happens when a new station opens?

A lookup table trained for a fixed set of IDs is **transductive**. A new station has no trained row. An **inductive** encoder learns a rule it can apply to unseen stations, given compatible features and neighborhoods. GraphSAGE is one such example. A GNN that relies on a separate learned ID for every station can still have the lookup problem.

S59 also distinguishes static and time-dependent settings. Passenger counts may vary on fixed tracks, or a track itself may close. For a future prediction, construct walks, features and edges only from information available at the prediction time. Otherwise even an apparently held-out label may be revealed by later connections.

## 9. Supplementary — verify the forward pass in Python

Predict C's two outputs before running the first block. Each list comprehension finishes reading the old vector before assigning the new one.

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

> [!example]- Supplementary — check the learned layer, a permutation and a biased walk
> The weights are fixed for this forward pass. Try reordering only the inputs and leave the neighbor indices unchanged. The equivariance assertion is designed to catch that mistake.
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

## Common misconceptions and important distinctions

- A node index is an address in an array. Feeding it as a magnitude would invent an ordering between stations.
- A node two hops away belongs to the receptive field after two local layers. Its information may already be lost through averaging.
- Similar embeddings can mean similar contexts, similar roles or a likely link. Inspect the decoder and training objective before interpreting distances.

## Summary

| Operation | Question it answers |
| --- | --- |
| Message passing | Which nodes can influence C? |
| Readout | How do we obtain one prediction per network? |
| Embedding objective | Which relationships should be recoverable? |
| Neighborhood sampling | How much computation can we afford per target? |
| Inductive evaluation | Can the encoder handle previously unseen nodes? |

## Key terms

| Term | Meaning |
| --- | --- |
| Attribute | Input attached to a node, edge or graph |
| Message | Information sent along a connection |
| Aggregation | Combining a variable number of messages |
| Equivariance | Node outputs follow a relabeling |
| Invariance | Graph output stays fixed under relabeling |
| Readout | Collecting representations for the target |
| Embedding | Vector learned to retain useful relations |
| Skip-gram | Predict context from a center item |

## Review questions

1. Which axes change when stations are reordered?
2. Can a shared node MLP detect a new track given unchanged features?
3. What is B's delay feature after one mean update if A starts at 9 instead of 6?
4. Why update every node from the same snapshot?
5. Which pooling operation retains the number of identical nonzero vectors?
6. How do over-smoothing and over-squashing differ?
7. How can a global vector shorten a communication path?
8. Why can DeepWalk associate nonadjacent nodes?
9. In the four-station example set $p=q=2$. What changes?
10. How would you test generalization to new stations?

> [!question]- Supplementary — suggested answers
> 1. Rows of $X$, both axes of $A$ and corresponding output rows.
> 2. No. Its inputs are identical before and after the change.
> 3. $(9+0+0)/3=3$ with the self-loop.
> 4. In-place writes can let a message travel multiple hops depending on iteration order.
> 5. Sum scales with multiplicity. Mean and max stay fixed.
> 6. Smoothing erodes differences. Squashing limits how much distinct information can cross a bottleneck.
> 7. Gather globally and feed the result into a later local update.
> 8. A context window can span multiple steps.
> 9. Weights $(1/2,1,1/2)$ give $(1/4,1/2,1/4)$ for A, D, C.
> 10. Hold out entire stations during training and use only features and links available at inference.

## References

- Nguyễn Ngọc Thảo & Nguyễn Hải Minh, *Graph Neural Network*, local lecture, pp. 4–59, acknowledgements p. 60.
- Sánchez-Lengeling et al., [A Gentle Introduction to Graph Neural Networks](https://distill.pub/2021/gnn-intro/), Distill, 2021.
- Grover & Leskovec, [node2vec](https://arxiv.org/abs/1607.00653), 2016.
- Perozzi, Al-Rfou & Skiena, [DeepWalk](https://arxiv.org/abs/1403.6652), 2014, §4.
- Hamilton, Ying & Leskovec, [Inductive Representation Learning on Large Graphs](https://arxiv.org/abs/1706.02216), 2017, §3.

[[Library/artificial-intelligence/convolutional-neural-networks|Previous · CNN]] · [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · [[Library/artificial-intelligence/study-review|Study review]] · [[Library/artificial-intelligence/reinforcement-learning|Next · RL]]
