---
title: Graph Neural Networks
note_id: artificial-intelligence-graph-neural-networks
lang: en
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
---

## Can a station see a delay two stops away?

Imagine three stations A–B–C. A reports a delay while B and C look normal. A classifier that reads only C's sensors has no way to distinguish this morning from a quiet one. A Graph Neural Network (GNN) can carry the signal along the tracks.

Start with vectors and an [[Library/artificial-intelligence/multi-layer-perceptron|MLP]]. We will choose a prediction target, trace two rounds of message passing and see what a graph embedding retains. The rail example and code are original illustrations. Page ranges refer to the local lecture.

## Choose the unit of prediction (pp. 4–18)

In a graph $G=(V,E)$ each node represents a station. An edge records a direct connection. For a one-way service, use a directed edge and specify whether messages follow incoming or outgoing links. Node features might include delay, edge features travel time, and a global feature the day of the week.

| Target | Question | Input to the prediction head |
| --- | --- | --- |
| Node | Will C be crowded? | Updated vector at C |
| Edge | Will the B–C segment close? | Both endpoints and segment features |
| Graph | Will the network meet its punctuality goal? | One pooled vector per network |

## One layer, three operations (pp. 20–38)

Applying the same MLP separately to every station shares parameters but leaves each station isolated. For each incoming neighbor $u$ of $v$, first **construct** a message using the two node states and edge attributes. **Aggregate** messages in any order, then **update** the receiving node using its old state and the result.

$$
m_{uv}=\phi(h_u,h_v,e_{uv}),\qquad
h'_v=\psi\left(h_v,\sum_{u\in N(v)}m_{uv}\right).
$$

Here $\phi$ and $\psi$ can be learned functions shared across edges and nodes respectively. Swapping two neighbors leaves the sum unchanged. Renaming all stations consistently just renames the corresponding node outputs (equivariance). A sum over all node outputs removes even that ordering (invariance).

### Trace the signal by hand

Use undirected tracks, scalar features and a fixed mean over the node itself and its neighbors. This simplifies the layer so we can isolate information flow. Each row is computed entirely from the preceding row.

| Round | A | B | C |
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

C receives a nonzero signal only in round two. Overwriting B before reading it for C would create a two-hop shortcut within one round. The final 1 is a feature, not a calibrated forecast of one minute of delay.

## How far should information travel? (pp. 39–47)

A [[Library/artificial-intelligence/convolutional-neural-networks|CNN]] has regular pixel offsets. Stations have variable numbers of neighbors. With only local updates, $k$ layers reach at most $k$ hops. A busy hub can make that neighborhood expensive. Sampling a subset saves work but can miss the only delayed train.

An edge update can combine the previous segment state with the two endpoints. Pool the updated edges and nodes into a global vector and feed it back in the next layer. Now even disconnected stations can share context. The local hop bound no longer describes every path.

## What should an embedding preserve? (pp. 49–59)

An encoder maps a node to a vector $z_v$. A decoder might score a possible link by $z_u^\top z_v$. This score is symmetric, so it cannot distinguish the two directions of a one-way service. Separate source and destination embeddings are one remedy.

- **Matrix factorization** approximates a chosen similarity matrix with low-dimensional factors. Choosing adjacency emphasizes direct links.
- **DeepWalk** treats random walks like sentences and learns which nodes occur in the same context window. **node2vec** biases the next step using the previous node. Increasing $p$ discourages immediate return, while lowering $q$ favors outward moves when available.
- **A shared GNN encoder** can embed a new station from compatible features and neighbors without learning a new ID vector. Evaluate it on held-out stations if that is the intended use.

## Summary

| Operation | Question it answers |
| --- | --- |
| Message passing | Which nodes can influence C? |
| Readout | How do we obtain one prediction per network? |
| Embedding objective | Which relationships should be recoverable? |

**Key terms** · neighborhood · message · aggregation · readout · embedding

## Review questions

> [!question]- Can a mean tell two neighbors with value 3 from four with value 3?
> Both means equal 3. The sums are 6 and 12. Include degree if the count matters.

> [!question]- If A and C exchange names, should the network prediction change?
> No, provided edges and features follow the renaming and the readout is permutation invariant.

Continue with [[Library/artificial-intelligence/project-theory/graph-neural-networks|GNN project theory]] or [[Library/artificial-intelligence/reinforcement-learning|Reinforcement Learning]].

## References

- Nguyễn Ngọc Thảo & Nguyễn Hải Minh, *Graph Neural Network*, local lecture, pp. 4–59, acknowledgements p. 60.
- Sánchez-Lengeling et al., [A Gentle Introduction to Graph Neural Networks](https://distill.pub/2021/gnn-intro/), Distill, 2021.
- Grover & Leskovec, [node2vec](https://arxiv.org/abs/1607.00653), 2016.
