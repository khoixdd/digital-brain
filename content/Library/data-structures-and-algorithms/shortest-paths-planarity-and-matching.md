---
title: "Lecture 8 — Shortest Paths, Planar Graphs, and Bipartite Matching"
note_id: data-structures-and-algorithms-shortest-paths-planarity-and-matching
lang: en
type: article
description: "Compute non-negative shortest paths with Dijkstra's algorithm, test graph planarity via Euler's formula and Kuratowski's theorem, and maximize bipartite matchings with augmenting paths."
subject: data-structures-and-algorithms
order: 8
tags:
  - data-structures
  - algorithms
  - shortest-paths
  - dijkstra
  - planar-graphs
  - bipartite-matching
sources:
  - "dbtien — Data Structures: Shortest Paths, Planar Graphs & Bipartite Matching (local lecture, slides 1–16)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Theory** — Grounded in the local lecture deck *dbtien — Data Structures: Shortest Paths, Planar Graphs & Bipartite Matching* (slides 1–16). Notation **S1–S16** counts slides sequentially from the title slide. Where the slides state a rule without full justification (for example, why negative weights break Dijkstra's greedy step, why bipartite graphs obey a tighter edge bound, or why flipping an augmenting path increases matching size by one), those derivations are marked as supplementary reasoning.
> **Practice** — Combines the lecture's Dijkstra homework task (S16) on the 9-vertex graph from S4–S6 with a DFS augmenting-path solver (Kuhn's algorithm) on the dancing-party bipartite graph from S15, compiled and verified under C++17.
> **Reading order** — Follows [[Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Spanning Trees, MST, Euler, and Hamilton Graphs]] (Lecture 7) and precedes sorting algorithms in Lecture 9.
> **Scope** — Covers single-source non-negative shortest paths (Dijkstra) with brief context on Bellman-Ford and Floyd-Warshall (S16), planar embeddings, Euler's formula, Kuratowski's theorem, the Four-Color Theorem, and bipartite matching via augmenting paths. Source and author review are pending.

## Why this lecture matters

Many real graph questions look like simple reachability problems at first glance, yet fail if we ignore edge weights, geometric layout constraints, or conflicting pairings:

1. **Weighted routes:** When driving from home to school, taking a single direct highway with heavy congestion (cost 5) can be slower than taking three short side streets (costs 2, 1, and 1). Unweighted breadth-first search (BFS) counts edges instead of edge weights, so it chooses the wrong route.
2. **Crossing-free layouts:** When laying out traces on a single-layer circuit board or pipes in a plane, adding more connections eventually forces wires to cross. When is a crossing-free layout mathematically impossible, no matter how cleverly we route the curves?
3. **Optimal pairings:** When matching four dancers to four partners based on compatibility, picking the first valid pair we see can leave someone stranded even when a full pairing of all four couples exists.

**Roadmap**

1. Model weighted path cost and trace Dijkstra's greedy relaxation algorithm on the 9-vertex lecture graph. (S3–S6, S16)
2. Characterize planar graphs through Euler's formula, density bounds, Kuratowski's theorem, and 4-coloring. (S7–S12)
3. Define bipartite matchings and increase a matching to maximum size using augmenting paths. (S13–S15)
4. Verify both algorithms in a single runnable C++17 program matching the lecture traces. (S6, S15–S16)

**Prerequisites** — [[Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Spanning Trees, MST, Euler, and Hamilton Graphs]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/programming-and-algorithms/stacks-and-queues|Stacks, Queues, and BFS]] (for unweighted BFS, adjacency representations, and graph traversal).

## 1. Shortest paths and Dijkstra's algorithm

*Theory — S3–S6, S16*

### 1.1 Weighted path cost and edge relaxation

Given a weighted graph $G = (V, E, w)$ and two vertices $s, t \in V$, the **length** (or **total weight**) of a path $P = (v_0, v_1, \dots, v_k)$ is the sum of the weights of its edges:

$$w(P) = \sum_{i=0}^{k-1} w(v_i, v_{i+1})$$

The **shortest path problem** asks for a path from source $s$ to target $t$ whose total weight $w(P)$ is minimum among all paths from $s$ to $t$ (S3). Notice that "shortest" here means *minimum sum of edge weights*, not fewest edges: in an unweighted graph every edge has weight $1$, which reduces the problem to standard BFS.

To compute shortest paths when all edge weights are **non-negative** ($w(u, v) \ge 0$), **Dijkstra's algorithm** (S4–S5) maintains three arrays indexed by vertex $v \in V$:

| Array / symbol | Meaning | Initial value |
| --- | --- | --- |
| `distance[v]` | Best total weight found so far from $s$ to $v$ | `distance[s] = 0`; all other $v$ set to $+\infty$ |
| `visited[v]` | Whether `distance[v]` is finalized | `false` for all $v$ |
| `prev[v]` | Immediate predecessor of $v$ on the best path so far | `-1` (none) |
| `a[v][u]` | Weight of edge $(v, u)$ (or $+\infty$ if absent) | Given by input graph |

At each iteration, the algorithm performs two steps (S5):

1. **Select:** Pick an unvisited vertex $v$ with the minimum value `distance[v]`, and mark `visited[v] = true`. If $v = t$ (when only a single target $t$ is needed), stop.
2. **Relax:** For every adjacent vertex $u$ of $v$ (with $u$ unvisited), check whether routing through $v$ improves the best known path to $u$:
   $$\text{if } \text{distance}[v] + a[v][u] < \text{distance}[u], \quad \text{update } \text{distance}[u] \leftarrow \text{distance}[v] + a[v][u], \ \text{prev}[u] \leftarrow v$$

This update is called **edge relaxation**. Think of `distance[u]` as a stretched elastic bound holding an upper estimate on the true shortest distance; discovering a shorter route via $v$ "relaxes" that upper bound downward.

<details>
<summary>Check yourself — Why does Dijkstra initialize <code>distance[s] = 0</code> and all other vertices to <code>+inf</code> instead of <code>0</code>?</summary>

If non-source vertices started at `0`, the relaxation condition `distance[v] + a[v][u] < distance[u]` could never trigger on non-negative weights (since `0 + w >= 0`), and the selection step could pick an arbitrary unreachable vertex at `0` before exploring from $s$. Setting non-source distances to $+\infty$ marks them as "not yet reached by any finite path" so the first discovered finite path always beats $+\infty$.

</details>

### 1.2 Why greedy finality requires non-negative weights

*Supplementary reasoning supporting S4–S5 and S16*

Dijkstra's algorithm marks a selected vertex $v$ as `visited` permanently—once finalized, `distance[v]` is never reduced again. Why is this safe when all edge weights satisfy $w(e) \ge 0$?

Suppose $v$ is the unvisited vertex with the smallest `distance[v]`, and suppose for contradiction that some unvisited path $Q$ from $s$ to $v$ actually had strictly smaller weight than `distance[v]`. Because $s$ is already visited and $v$ is unvisited, path $Q$ must leave the visited set for the first time via some edge $(p, x)$ where $p$ is visited and $x$ is unvisited. At the moment $p$ was finalized, edge $(p, x)$ was relaxed, so `distance[x]` already accounts for the prefix $s \leadsto p \to x$. Since $v$ was chosen as the minimum unvisited vertex, $\text{distance}[x] \ge \text{distance}[v]$. Every remaining edge on $Q$ from $x$ to $v$ has weight $\ge 0$, so the total weight of $Q$ is at least $\text{distance}[x] \ge \text{distance}[v]$, a contradiction.

Now relax the assumption and allow even one **negative edge weight**:

- **In an undirected graph (S4's setting):** A single negative edge $(u, v)$ with $w(u, v) < 0$ immediately creates a **negative-weight cycle** $u \to v \to u$ of weight $2w(u, v) < 0$. Any walk can loop across $(u, v)$ arbitrarily many times to make its total weight arbitrarily small ($-\infty$), so a finite minimum-weight walk does not exist.
- **In a directed graph without negative cycles:** Greedy finality still fails! Consider 3 vertices $\{1, 2, 3\}$ with directed edges $1 \to 2$ (weight $2$), $1 \to 3$ (weight $4$), and $3 \to 2$ (weight $-5$). Starting from $s = 1$, Dijkstra sees `distance[2] = 2` and `distance[3] = 4`, so it picks $2$ first and marks $2$ finalized at distance $2$. Later it visits $3$ at distance $4$ and discovers $1 \to 3 \to 2$ of total weight $4 + (-5) = -1 < 2$. Because $2$ was already finalized, Dijkstra either ignores the improvement and returns the wrong answer `2`, or must re-open $2$ (losing its polynomial-time guarantee on dense negative graphs).

Because of this limitation, Slide 16 assigns two companion algorithms as further reading:

- **Bellman-Ford algorithm** (single-source shortest paths): Relaxes all $|E|$ edges repeatedly $|V| - 1$ times in $O(|V||E|)$ time. It correctly handles negative edge weights in directed graphs and detects whether a reachable negative-weight cycle exists on a $|V|$-th pass.
- **Floyd-Warshall algorithm** (all-pairs shortest paths): Computes shortest distances between every pair $(i, j)$ in $O(|V|^3)$ time using dynamic programming over allowed intermediate vertices $\{1, \dots, k\}$.

Implementation trade-off for Dijkstra itself: scanning the array for the minimum unvisited vertex (as written in S5) takes $O(|V|)$ per step and $O(|V|^2)$ overall—simple and optimal for dense graphs where $|E| = \Theta(|V|^2)$. Using a binary min-heap (`std::priority_queue`) reduces selection cost and runs in $O((|V| + |E|)\log |V|)$, which is much faster on large sparse graphs.

<details>
<summary>Check yourself — Can Dijkstra handle zero-weight edges ($w = 0$)?</summary>

Yes. Zero-weight edges satisfy $w \ge 0$, so adding a zero-weight edge never makes a path cheaper than the prefix before it: $\text{distance}[x] + 0 \ge \text{distance}[v]$ still holds, preserving greedy finality.

</details>

### 1.3 Tracing the lecture's 9-vertex graph (`1 -> 9`)

Slide 4–6 asks for the shortest path from vertex `1` to vertex `9` in the following undirected weighted graph with 9 vertices and 14 edges:

```mermaid
flowchart LR
    v1(("1")) ---|"2"| v2(("2"))
    v1 ---|"5"| v3(("3"))
    v1 ---|"2"| v4(("4"))
    v2 ---|"3"| v3
    v2 ---|"1"| v5(("5"))
    v3 ---|"3"| v4
    v3 ---|"1"| v5
    v3 ---|"1"| v6(("6"))
    v3 ---|"1"| v8(("8"))
    v4 ---|"2"| v7(("7"))
    v5 ---|"7"| v9(("9"))
    v6 ---|"2"| v7
    v6 ---|"3"| v8
    v8 ---|"1"| v9
```

*How to read the diagram:* Circles represent vertices `1` through `9`; each undirected line shows an edge labeled with its non-negative travel cost. Starting at `1`, we want the path to `9` with the smallest sum of edge labels.

Following S5–S6, when two unvisited vertices tie for the minimum `distance[]`, we break ties by picking the smaller vertex number (e.g., `2` before `4`, `3` before `7`, `6` before `8`). Notice that tie-breaking only alters the order in which equal-distance vertices are finalized; it never changes any final shortest distance.

| Step | Picked $v$ (dist) | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | Relaxations & `prev[]` updates |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `1` (`0`) | **0** | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | From `1`: `dist[2]=2 (prev=1)`, `dist[3]=5 (prev=1)`, `dist[4]=2 (prev=1)` |
| 2 | `2` (`2`) | — | **2** | 5 | 2 | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | From `2`: `2+3=5` (no improve on `3`); `dist[5]=2+1=3 (prev=2)` |
| 3 | `4` (`2`) | — | — | 5 | **2** | 3 | $+\infty$ | $+\infty$ | $+\infty$ | $+\infty$ | From `4`: `2+3=5` (no improve on `3`); `dist[7]=2+2=4 (prev=4)` |
| 4 | `5` (`3`) | — | — | 5 | — | **3** | $+\infty$ | 4 | $+\infty$ | $+\infty$ | From `5`: `dist[3]` drops `5 -> 3+1=4 (prev=5)`; `dist[9]=3+7=10 (prev=5)` |
| 5 | `3` (`4`) | — | — | **4** | — | — | $+\infty$ | 4 | $+\infty$ | 10 | From `3`: `dist[6]=4+1=5 (prev=3)`, `dist[8]=4+1=5 (prev=3)` |
| 6 | `7` (`4`) | — | — | — | — | — | 5 | **4** | 5 | 10 | From `7`: `4+2=6` (no improve on `6`) |
| 7 | `6` (`5`) | — | — | — | — | — | **5** | — | 5 | 10 | From `6`: `5+3=8` (no improve on `8`) |
| 8 | `8` (`5`) | — | — | — | — | — | — | — | **5** | 10 | From `8`: `dist[9]` drops `10 -> 5+1=6 (prev=8)` |
| 9 | `9` (`6`) | — | — | — | — | — | — | — | — | **6** | Target `9` finalized at shortest distance `6` |

Look closely at **Step 4** and **Step 8**:

- At Step 1, `distance[3]` started at `5` via the direct edge `(1, 3)`. It was *not* finalized yet because `2`, `4`, and `5` all had smaller distances (`2`, `2`, `3`). When `5` was picked at Step 4, relaxing `(5, 3)` improved `distance[3]` from `5` down to `4` and overwrote `prev[3] = 5`.
- Similarly, at Step 4 `distance[9]` was provisionally `10` via `(5, 9)`. Only after `3` and `8` were finalized did Step 8 relax `(8, 9)` to reduce `distance[9]` from `10` down to `6` and overwrite `prev[9] = 8`.

Walking `prev[]` backward from `9`:
`prev[9] = 8` $\to$ `prev[8] = 3` $\to$ `prev[3] = 5` $\to$ `prev[5] = 2` $\to$ `prev[2] = 1`.
Reversing this sequence yields the exact shortest path from Slide 6:

$$1 \to 2 \to 5 \to 3 \to 8 \to 9, \qquad \text{total weight} = 2 + 1 + 1 + 1 + 1 = 6$$

**Testing a changed assumption:** Suppose edge `(3, 8)` had weight `6` instead of `1` (all other edges unchanged). Steps 1–7 remain identical (`dist[3] = 4`, `dist[6] = 5`), except Step 5 only sets `dist[8] = 4 + 6 = 10` (with `prev[8] = 3`). Then at Step 7, picking `6` (distance `5`) relaxes `(6, 8)` to `5 + 3 = 8 < 10`, updating `prev[8] = 6`. Finally, picking `8` at distance `8` relaxes `(8, 9)` to `8 + 1 = 9 < 10`, giving a new shortest path `1 -> 2 -> 5 -> 3 -> 6 -> 8 -> 9` of total weight `9` (still beating `1 -> 2 -> 5 -> 9` of weight `10`).

<details>
<summary>Check yourself — In Step 3 above, why did picking <code>4</code> before <code>2</code> not change the final result?</summary>

Both `2` and `4` have `distance = 2`, which is the global minimum among all unvisited vertices after Step 1. Neither can improve the other (there is no edge `(2, 4)` and even if there were, `2 + w >= 2`). Processing `4` first simply discovers `dist[7] = 4` before `dist[5] = 3`, after which `2` is still picked next at distance `2` and relaxes `5` to `3`.

</details>

## 2. Planar graphs, Euler's formula, and graph coloring

*Theory — S7–S12*

### 2.1 Planar embeddings and redrawing $K_4$

A graph $G$ is **planar** if it can be drawn in the 2D plane so that its edges intersect **only at their shared endpoint vertices**—that is, no two edges cross each other (S7). A specific crossing-free drawing of $G$ is called a **planar embedding** (or *plane graph*).

A crucial distinction: a planar graph does not stop being planar just because someone drew it sloppily with crossings! For example, the complete graph $K_4$ (4 vertices, all 6 pairs connected) is commonly drawn as a square with two crossing diagonals. By routing one diagonal outside the square, all crossings disappear, proving $K_4$ is planar (S7):

| Embedding of $K_4$ | Edge `1-3` routing | Crossings | Faces bounded by edges |
| --- | --- | --- | --- |
| Square with two internal diagonals | Inside square (`1-2-3-4` outer cycle) | 1 (`1-3` crosses `2-4`) | Not a planar embedding |
| Planar embedding (S7 redrawing) | Curved outside the outer cycle | **0** | 4 faces: `1-2-4`, `2-3-4`, `1-2-3`, and outer region `1-4-3` |

*How to read the table:* In the planar embedding where `1-2-3-4-1` forms a square with `2-4` inside and `1-3` routed outside around vertex `2`, the plane is partitioned into 4 triangular regions: inner triangle `1-2-4`, inner triangle `2-3-4`, outer-left triangle `1-2-3` (bounded by `1-2`, `2-3`, and curved `1-3`), and the infinite exterior face bounded by `1-4`, `4-3`, and curved `1-3`.

<details>
<summary>Check yourself — If a drawing of a graph has two crossing edges, does that immediately prove the graph is non-planar?</summary>

No. Planarity asks whether *there exists* at least one crossing-free drawing in the plane, not whether a given drawing happens to be crossing-free. $K_4$ is planar even though its standard square-plus-X drawing has one crossing.

</details>

### 2.2 Euler's formula and the edge-density bounds

In any planar embedding of a **finite, connected** graph $G$, the edges divide the plane into regions called **faces**, including the single unbounded exterior region outside the entire drawing (S8). Writing $v = |V|$ for vertices, $e = |E|$ for edges, and $f$ for faces, **Euler's formula** states:

$$v - e + f = 2$$

**Why Euler's formula holds** *(supplementary justification)*: Start with any spanning tree of $G$. A tree on $v$ vertices has $e = v - 1$ edges and no cycles, so it encloses no interior regions—there is only the single exterior face ($f = 1$). At this stage, $v - (v - 1) + 1 = 2$. Now restore the remaining edges of $G$ one by one without crossings. Because the graph is already connected, each added edge connects two vertices on the boundary of an existing face and cuts that face cleanly into two faces: $e$ increases by $1$ and $f$ increases by $1$, so $(v - e + f)$ changes by $-1 + 1 = 0$, staying equal to $2$. For $K_4$, $v = 4, e = 6, f = 4$, and indeed $4 - 6 + 4 = 2$.

From Euler's formula, Slide 9–10 derives two sharp necessary upper bounds on how many edges a **simple, connected** planar graph with $v \ge 3$ vertices can have ("simple" means no self-loops and no parallel edges between the same pair of vertices):

1. **General simple planar bound ($e \le 3v - 6$, S9):**
   Because $G$ is simple and connected with $v \ge 3$, every face is bounded by a closed walk of **at least 3 edges** (2 edges would form parallel edges, and 1 edge would be a self-loop; a single bridge edge visited on both sides still contributes 2 steps, and with $v \ge 3$ at least one other edge connects the rest of the component, giving boundary length $\ge 3$). Summing the boundary lengths over all $f$ faces counts every edge at most twice (twice if it separates two distinct faces, or twice along the walk of one face if it is a bridge). Therefore:
   $$3f \le 2e \implies f \le \frac{2}{3}e$$
   Substituting $f \le \frac{2}{3}e$ into Euler's formula $2 = v - e + f$:
   $$2 \le v - e + \frac{2}{3}e = v - \frac{1}{3}e \implies \frac{1}{3}e \le v - 2 \implies e \le 3v - 6$$

2. **Triangle-free / bipartite planar bound ($e \le 2v - 4$, S10):**
   Suppose further that $G$ contains **no triangles** (cycles of length 3)—for example, any **bipartite graph**, which has no odd cycles at all. Then every face boundary has length **at least 4**:
   $$4f \le 2e \implies f \le \frac{1}{2}e$$
   Substituting into Euler's formula $2 = v - e + f$:
   $$2 \le v - e + \frac{1}{2}e = v - \frac{1}{2}e \implies \frac{1}{2}e \le v - 2 \implies e \le 2v - 4$$

We can now test the two classic non-planar graphs from Slide 10:

- **Testing $K_5$ (complete graph on 5 vertices):** Here $v = 5$ and $e = \binom{5}{2} = 10$. The general bound gives $3v - 6 = 3(5) - 6 = 9$. Since $10 > 9$, **$K_5$ is not planar**.
- **Testing $K_{3,3}$ (complete bipartite graph with 3 + 3 vertices):** Here $v = 6$ and $e = 3 \times 3 = 9$. Notice that $9 \le 3(6) - 6 = 12$, so the general bound **fails to reject $K_{3,3}$**! However, $K_{3,3}$ is bipartite, so it has no triangles and must satisfy the tighter bound $e \le 2v - 4 = 2(6) - 4 = 8$. Since $9 > 8$, **$K_{3,3}$ is not planar**.

*(Note on disconnected graphs — supplementary check: if a planar embedding has $c \ge 1$ connected components, Euler's formula becomes $v - e + f = 1 + c$. However, $e \le 3v - 6$ still holds for any simple planar graph with $v \ge 3$, because adding $c - 1$ edges between components makes it connected without changing $v$ or breaking planarity.)*

<details>
<summary>Check yourself — Is the complete bipartite graph $K_{2,3}$ planar? What do Euler's bounds say?</summary>

$K_{2,3}$ has $v = 5$ and $e = 2 \times 3 = 6$. Since it is bipartite, check $e \le 2v - 4$: $2(5) - 4 = 6$, and $6 \le 6$ passes! Passing the bound alone does not prove planarity, so we draw it: place the 2 left vertices on the y-axis at $(0, 1)$ and $(0, -1)$ and the 3 right vertices on the x-axis at $(-1, 0), (0, 0), (1, 0)$; straight segments connect both left vertices to all three right vertices with zero crossings ($f = 2 - 5 + 6 = 3$ faces of length 4). Thus $K_{2,3}$ is planar.

</details>

### 2.3 Kuratowski's theorem and the Four-Color Theorem

Why are $e \le 3v - 6$ and $e \le 2v - 4$ only **necessary** conditions rather than **sufficient** conditions for planarity? Take $K_5$ ($v = 5, e = 10$) and add 10 isolated vertices. The resulting graph has $v = 15$ and $e = 10 \le 3(15) - 6 = 39$, easily satisfying the edge bound—yet it still contains $K_5$ and cannot be drawn without crossings!

To get a criterion that is both **necessary and sufficient** ("if and only if"), we need **Kuratowski's theorem** (S11). Define an **edge subdivision** as replacing an edge $(u, w)$ by a path $u - x_1 - \dots - x_k - w$ through new degree-2 vertices. Inserting degree-2 bends along an existing wire never creates or removes edge crossings, so subdivisions preserve planarity.

> **Kuratowski's Theorem (S11):** A finite graph $G$ is planar **if and only if** $G$ does not contain a subgraph that is a subdivision of $K_5$ or of $K_{3,3}$.

In other words, $K_5$ and $K_{3,3}$ are the *only* two fundamental topological obstructions to drawing a finite graph without crossings.

Once a graph is known to be planar, **vertex coloring** (S12) assigns a color to each vertex so that no two adjacent vertices (sharing an edge) receive the same color. Think of coloring regions on a political map so no two countries sharing a border have the same color; placing a vertex in each country and an edge across each shared border turns map coloring into planar vertex coloring.

> **Four-Color Theorem (1977, S12):** Every planar graph can be vertex-colored using at most **4 colors** (chromatic number $\chi(G) \le 4$).

Four colors are both sufficient and sometimes necessary: $K_4$ is planar and every vertex is adjacent to the other three, so $K_4$ requires 4 colors. By contrast, $K_5$ requires 5 colors and is non-planar.

<details>
<summary>Check yourself — A connected graph has $v = 10$ vertices and $e = 24$ edges. Can it be non-planar? Can it be planar?</summary>

Here $3v - 6 = 3(10) - 6 = 24$, so $e = 24$ sits right on the boundary. **Yes, it can be planar** (any maximal planar triangulation on 10 vertices has exactly $3(10) - 6 = 24$ edges). **Yes, it can also be non-planar**: take $K_5$ (5 vertices, 10 edges) plus 5 more vertices and 14 edges elsewhere—total $v = 10, e = 24$, still containing $K_5$, so non-planar. Satisfying $e \le 3v - 6$ never guarantees planarity.

</details>

## 3. Bipartite matching and augmenting paths

*Theory — S13–S15*

### 3.1 Matchings, maximum matchings, and perfect matchings

A graph $G = (V, E)$ is **bipartite** if its vertex set $V$ can be partitioned into two disjoint subsets $V_1$ and $V_2$ such that every edge connects one vertex in $V_1$ to one vertex in $V_2$ (there are no edges within $V_1$ or within $V_2$, S13).

- A **matching** $M \subseteq E$ is a subset of edges such that **no two edges in $M$ share a common vertex** (every vertex is incident to at most one edge of $M$).
- A **maximum matching** (maximum cardinality matching) is a matching with the largest possible number of edges $|M|$.
- A **perfect matching** is a matching whose edges cover **every** vertex in $V$ (S13)—which is only possible when $|V_1| = |V_2|$ and $|M| = |V_1| = |V_2|$.

Consider the bipartite graph in Slide 14 with $V_1 = \{A, B, C, D\}$, $V_2 = \{E, F, G, H\}$, and edges `{A-F, B-F, B-G, C-E, C-G, D-G, D-H}`:

- The set $M^* = \{A\text{-}F, \, B\text{-}G, \, C\text{-}E, \, D\text{-}H\}$ covers all 8 vertices with 4 disjoint edges, so $M^*$ is a **perfect matching** (and automatically maximum).
- Why can't we just match greedily? Suppose a greedy pass first picks `B-F`, `C-G`, and `D-H`. Now $A$ is unmatched, and $A$'s *only* neighbor $F$ is already paired with $B$! The greedy matching gets stuck at size 3, even though a size-4 perfect matching exists. To escape this trap, we need a systematic way to reassign existing pairs without breaking them.

<details>
<summary>Check yourself — Can a bipartite graph with $|V_1| = 4$ and $|V_2| = 5$ have a perfect matching? Can it have a maximum matching?</summary>

It **cannot** have a perfect matching because every edge pairs one vertex in $V_1$ with one in $V_2$, so at least one vertex in $V_2$ must remain unmatched ($|M| \le 4$). However, every finite graph **always** has a maximum matching (at least one matching achieves the largest cardinality $|M|$).

</details>

### 3.2 Augmenting paths and Kuhn's DFS/BFS mechanism

Slide 15 illustrates how to escape greedy dead ends on the **dancing-party problem**: male participants $V_1 = \{A, B, C, D\}$ and female participants $V_2 = \{1, 2, 3, 4\}$ are connected by compatibility edges `{A-1, A-3, B-1, C-3, C-4, D-2, D-4}`. We want the maximum number of compatible dance pairs.

Given a current matching $M$, call a vertex **matched** if it belongs to some edge in $M$, and **unmatched** (or **free**) otherwise.

- An **alternating path** with respect to $M$ is a simple path whose edges strictly alternate between **unmatched** edges (not in $M$) and **matched** edges (in $M$).
- An **augmenting path** $P$ is an alternating path that **starts and ends at unmatched (free) vertices** (S15).

```mermaid
flowchart LR
    subgraph V1["Male (V1)"]
        A(("A"))
        B(("B [free]"))
        C(("C"))
        D(("D"))
    end
    subgraph V2["Female (V2)"]
        F1(("1"))
        F2(("2 [free]"))
        F3(("3"))
        F4(("4"))
    end

    B ---|"1. unmatched"| F1
    F1 ===|"2. IN M"| A
    A ---|"3. unmatched"| F3
    F3 ===|"4. IN M"| C
    C ---|"5. unmatched"| F4
    F4 ===|"6. IN M"| D
    D ---|"7. unmatched"| F2
```

*How to read the diagram:* Double lines (`===`) show the initial size-3 matching $M = \{(A, 1), (C, 3), (D, 4)\}$ from Slide 15; single lines (`---`) show compatibility edges not currently in $M$. Vertices `B` and `2` are free. Following the numbered edges from `1.` to `7.` traces the augmenting path:

$$P: \quad B - 1 - A - 3 - C - 4 - D - 2$$

**Why flipping $P$ always increases $|M|$ by $1$** *(supplementary proof of S15)*: Because $P$ starts at a free vertex ($B$), its first edge must be outside $M$; because $P$ ends at a free vertex ($2$), its last edge must also be outside $M$. Strict alternation therefore forces $P$ to contain $k$ matched edges and $k + 1$ unmatched edges (here $k = 3$ matched edges and $k + 1 = 4$ unmatched edges). When we **flip** the status of every edge on $P$ (removing the $k$ edges of $P \cap M$ and adding the $k + 1$ edges of $P \setminus M$, written $M' = M \oplus P$):

1. Every internal vertex of $P$ (here `1, A, 3, C, 4, D`) loses one matched edge on $P$ and gains one new matched edge on $P$, so its matched degree stays $1$.
2. The two endpoints (`B` and `2`) were free outside $P$, so they had degree $0$ in $M$ and now gain degree $1$ in $M'$.
3. All vertices outside $P$ are untouched.

Hence $M'$ is guaranteed to be a valid matching of size $|M| - k + (k + 1) = |M| + 1$. On Slide 15's dancing-party graph, flipping $P$ turns $M = \{(A, 1), (C, 3), (D, 4)\}$ (size 3) into:

$$M' = \{(B, 1), (A, 3), (C, 4), (D, 2)\} \qquad (\text{size } 4, \text{ perfect and maximum})$$

> **Augmenting-path optimality (Berge's Theorem, S15):** A matching $M$ is maximum if and only if there is no augmenting path with respect to $M$.

To find an augmenting path algorithmically (S15), we can run **DFS** (Kuhn's algorithm) or **BFS** starting from each unmatched vertex $u \in V_1$: traverse an unmatched edge $u \to v \in V_2$; if $v$ is free, we immediately found an augmenting path; otherwise $v$ is matched to some $u' = \text{matchR}[v] \in V_1$, so we recursively try to find an augmenting path from $u'$ (tracking `used[v]` so no right-side vertex is revisited within one search). Running one DFS per vertex in $V_1$ takes $O(|V_1| \cdot |E|)$ time overall, and works identically on Slide 14's graph (where the stuck matching `{B-F, C-G, D-H}` is augmented along `A - F - B - G - C - E` to reach size 4).

<details>
<summary>Check yourself — Suppose we start Kuhn's DFS from <code>A</code>, <code>B</code>, <code>C</code>, <code>D</code> in order on Slide 15's graph. Which matching does it build before and after processing <code>B</code>?</summary>

- Processing `A` (edges `1, 3`): matches `A - 1`.
- Processing `B` (edge `1`): `1` is already matched to `A`! DFS follows `1` back to `A`, sees `A`'s other edge `A - 3` goes to free `3`, and flips along the length-3 augmenting path `B - 1 - A - 3` to get `B - 1` and `A - 3` (size 2).
- Processing `C` (edges `3, 4`): `3` is matched to `A` (whose only other neighbor `1` is already matched to `B`), so DFS tries `C - 4` directly and matches `C - 4` (size 3).
- Processing `D` (edges `2, 4`): `2` is free, so `D - 2` matches immediately (size 4: `A-3, B-1, C-4, D-2`).

</details>

## 4. Practice — C++17 implementation of Dijkstra and augmenting-path matching

*Practice source — S4–S6, S15, S16*

Slide 16 asks us to implement Dijkstra's algorithm for an undirected, non-negative-weight graph. The C++17 program below implements both:

1. **Dijkstra's algorithm** (`runDijkstra`) using the exact `distance[]`, `visited[]`, and `prev[]` array-selection formulation from Slide 5 on the 9-vertex graph from Slides 4–6, printing every step and reconstructing `1 -> 2 -> 5 -> 3 -> 8 -> 9` (weight `6`).
2. **Kuhn's DFS augmenting-path matching** (`runBipartiteMatching`) on the dancing-party bipartite graph from Slide 15, printing the maximum matching size (`4`) and the paired couples.

Before running the code, predict two outputs:
- In `runDijkstra`, which vertex is picked in Step 5 after `1, 2, 4, 5`? (Remember both `3` and `7` have `distance = 4` after Step 4!)
- In `runBipartiteMatching`, does `dfsAugment` reach size 4 without hardcoding the initial size-3 matching?

```cpp
#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>

struct Edge {
    int to;
    int weight;
};

void runDijkstra(int n, int source, int target, const std::vector<std::vector<Edge>>& adj) {
    const int INF = std::numeric_limits<int>::max();
    std::vector<int> dist(n + 1, INF);
    std::vector<int> prev(n + 1, -1);
    std::vector<bool> visited(n + 1, false);

    dist[source] = 0;

    for (int step = 1; step <= n; ++step) {
        int v = -1;
        for (int i = 1; i <= n; ++i) {
            if (!visited[i] && dist[i] != INF && (v == -1 || dist[i] < dist[v])) {
                v = i;
            }
        }
        if (v == -1) {
            break;
        }
        visited[v] = true;
        std::cout << "Step " << step << ": pick " << v << " (dist=" << dist[v] << ")";
        if (v == target) {
            std::cout << " [target reached]\n";
            break;
        }
        std::cout << "\n";

        for (const Edge& e : adj[v]) {
            if (!visited[e.to] && dist[v] + e.weight < dist[e.to]) {
                dist[e.to] = dist[v] + e.weight;
                prev[e.to] = v;
            }
        }
    }

    std::cout << "Shortest distances from " << source << ":\n";
    for (int i = 1; i <= n; ++i) {
        std::cout << "  v=" << i << " dist=" << dist[i] << "\n";
    }

    std::vector<int> path;
    for (int cur = target; cur != -1; cur = prev[cur]) {
        path.push_back(cur);
    }
    std::reverse(path.begin(), path.end());

    std::cout << "Shortest path " << source << " -> " << target << " (weight " << dist[target] << "): ";
    for (std::size_t i = 0; i < path.size(); ++i) {
        if (i > 0) std::cout << " -> ";
        std::cout << path[i];
    }
    std::cout << "\n";
}

bool dfsAugment(int u, const std::vector<std::vector<int>>& adj,
                std::vector<int>& matchR, std::vector<bool>& used) {
    for (int v : adj[u]) {
        if (used[v]) continue;
        used[v] = true;
        if (matchR[v] == -1 || dfsAugment(matchR[v], adj, matchR, used)) {
            matchR[v] = u;
            return true;
        }
    }
    return false;
}

void runBipartiteMatching() {
    // Left vertices: 0=A, 1=B, 2=C, 3=D
    // Right vertices: 0='1', 1='2', 2='3', 3='4'
    const char leftNames[4] = {'A', 'B', 'C', 'D'};
    const char rightNames[4] = {'1', '2', '3', '4'};
    std::vector<std::vector<int>> adj(4);
    auto addEdge = [&](int u, int v) {
        adj[u].push_back(v);
    };

    // Edges from Slide 15: A-1, A-3, B-1, C-3, C-4, D-2, D-4
    addEdge(0, 0); // A-1
    addEdge(0, 2); // A-3
    addEdge(1, 0); // B-1
    addEdge(2, 2); // C-3
    addEdge(2, 3); // C-4
    addEdge(3, 1); // D-2
    addEdge(3, 3); // D-4

    std::vector<int> matchR(4, -1);
    int matchedCount = 0;
    for (int u = 0; u < 4; ++u) {
        std::vector<bool> used(4, false);
        if (dfsAugment(u, adj, matchR, used)) {
            ++matchedCount;
        }
    }

    std::cout << "\nMaximum bipartite matching size: " << matchedCount << "\n";
    std::vector<int> matchL(4, -1);
    for (int v = 0; v < 4; ++v) {
        if (matchR[v] != -1) {
            matchL[matchR[v]] = v;
        }
    }
    for (int u = 0; u < 4; ++u) {
        if (matchL[u] != -1) {
            std::cout << "  " << leftNames[u] << " - " << rightNames[matchL[u]] << "\n";
        }
    }
}

int main() {
    const int n = 9;
    std::vector<std::vector<Edge>> adj(n + 1);
    auto addUndirected = [&](int u, int v, int w) {
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    };

    addUndirected(1, 2, 2);
    addUndirected(1, 3, 5);
    addUndirected(1, 4, 2);
    addUndirected(2, 3, 3);
    addUndirected(2, 5, 1);
    addUndirected(3, 4, 3);
    addUndirected(3, 5, 1);
    addUndirected(3, 6, 1);
    addUndirected(3, 8, 1);
    addUndirected(4, 7, 2);
    addUndirected(5, 9, 7);
    addUndirected(6, 7, 2);
    addUndirected(6, 8, 3);
    addUndirected(8, 9, 1);

    runDijkstra(n, 1, 9, adj);
    runBipartiteMatching();
    return 0;
}

/*
Verified stdout (compiled with g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Step 1: pick 1 (dist=0)
Step 2: pick 2 (dist=2)
Step 3: pick 4 (dist=2)
Step 4: pick 5 (dist=3)
Step 5: pick 3 (dist=4)
Step 6: pick 7 (dist=4)
Step 7: pick 6 (dist=5)
Step 8: pick 8 (dist=5)
Step 9: pick 9 (dist=6) [target reached]
Shortest distances from 1:
  v=1 dist=0
  v=2 dist=2
  v=3 dist=4
  v=4 dist=2
  v=5 dist=3
  v=6 dist=5
  v=7 dist=4
  v=8 dist=5
  v=9 dist=6
Shortest path 1 -> 9 (weight 6): 1 -> 2 -> 5 -> 3 -> 8 -> 9

Maximum bipartite matching size: 4
  A - 3
  B - 1
  C - 4
  D - 2
*/
```

Notice how the program output matches both hand calculations line for line: the selection order `1, 2, 4, 5, 3, 7, 6, 8, 9` matches Slide 6's table exactly, and `dfsAugment` finds the size-4 matching `{A-3, B-1, C-4, D-2}` matching Slide 15.

## Common misconceptions and important distinctions

- **BFS vs. Dijkstra vs. Bellman-Ford** — BFS minimizes edge count (hop count), not total weight. Dijkstra minimizes total weight in $O(V^2)$ or $O((V+E)\log V)$ **only when all edge weights are non-negative**. Negative weights require Bellman-Ford (which detects negative cycles in directed graphs).
- **Stopping Dijkstra too early** — Updating `distance[t]` during relaxation does **not** finalize $t$; you may only stop once $t$ itself is *picked* as the minimum unvisited vertex. In Slide 6, `distance[9]` was first updated to `10` at Step 4, but the true shortest distance `6` was only discovered at Step 8.
- **Drawing with crossings vs. non-planarity** — A drawing with crossing edges does not mean the graph is non-planar (e.g., $K_4$ drawn as a square with two diagonals). Planarity means *at least one* crossing-free planar embedding exists.
- **$e \le 3v - 6$ is necessary, not sufficient** — Exceeding $3v - 6$ (or $2v - 4$ when triangle-free) proves non-planarity, but satisfying the bound does **not** guarantee planarity (for instance, $K_5$ padded with isolated vertices satisfies $e \le 3v - 6$, and $K_{3,3}$ satisfies $9 \le 3(6) - 6 = 12$ while failing $2v - 4 = 8$). Only Kuratowski's condition is both necessary and sufficient.
- **Maximal vs. maximum matching** — A *maximal* matching cannot have another single edge added directly (like `{B-F, C-G, D-H}` on Slide 14 or `{(A,1), (C,3), (D,4)}` on Slide 15), yet it may still be smaller than a *maximum* matching. Augmenting paths fix this by flipping existing pairs rather than only adding edges.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How does Dijkstra find shortest paths? | Repeatedly finalize the unvisited vertex $v$ with smallest `distance[v]`, then relax outgoing edges $(v, u)$ and record `prev[u] = v` | Directed or undirected graphs with **non-negative** edge weights ($w \ge 0$) |
| Why do negative edges break Dijkstra? | A later negative edge can lower `distance` through an already-finalized vertex (or create a negative cycle in undirected graphs) | Use Bellman-Ford ($O(VE)$) for directed graphs with negative weights |
| How do we prove a graph is non-planar? | Test $e > 3v - 6$ (general simple connected, $v \ge 3$), $e > 2v - 4$ (triangle-free / bipartite), or find a subdivision of $K_5$ or $K_{3,3}$ | Euler's bounds are necessary only; Kuratowski's theorem is necessary and sufficient |
| How many colors suffice for a planar graph? | At most 4 colors ($\chi(G) \le 4$) | Any simple planar graph (Four-Color Theorem, 1977) |
| How do we maximize a bipartite matching? | Repeatedly find an alternating path between two unmatched vertices (DFS/BFS) and flip edge membership | Any bipartite graph $G = (V_1 \cup V_2, E)$; matching is maximum iff no augmenting path exists |

## Key terms

| Term | Meaning |
| --- | --- |
| Edge relaxation | Checking if `distance[v] + w(v,u) < distance[u]` and lowering `distance[u]` while setting `prev[u] = v` |
| Negative-weight cycle | A closed walk whose edge weights sum to a strictly negative number |
| Planar graph | A graph that admits a 2D drawing where edges meet only at shared endpoint vertices |
| Face | A connected 2D region bounded by edges of a planar embedding, including the outer unbounded region |
| Euler's formula | The identity $v - e + f = 2$ for every finite connected planar embedding |
| Edge subdivision | Replacing an edge $(u,w)$ with a path through one or more new degree-2 vertices |
| Kuratowski's theorem | A finite graph is planar iff it contains no subgraph that is a subdivision of $K_5$ or $K_{3,3}$ |
| Chromatic number ($\chi(G)$) | Minimum number of colors needed to vertex-color $G$ with no adjacent vertices sharing a color |
| Matching | A set of edges $M \subseteq E$ sharing no common endpoints |
| Perfect matching | A matching covering every vertex in the graph |
| Augmenting path | An alternating path (unmatched/matched) starting and ending at unmatched vertices |

## Review questions

1. In Dijkstra's algorithm, what roles do `distance[]`, `visited[]`, and `prev[]` play, and why must `visited[v]` be checked before accepting a shorter path?
2. On the lecture's 9-vertex graph (`1 -> 9`), why is `distance[3]` updated from `5` to `4` in Step 4 even though `3` has a direct edge of weight `5` from `1`?
3. Construct a small 3-vertex directed graph with one negative edge weight (and no negative cycles) where Dijkstra's algorithm returns a suboptimal distance.
4. A connected planar drawing has 8 vertices and 13 edges. How many faces (including the outer face) must it have?
5. Why does the bound $e \le 3v - 6$ fail to prove that $K_{3,3}$ is non-planar, and which property of $K_{3,3}$ gives the sharper bound $e \le 2v - 4$?
6. Suppose a student claims: "This graph has $v = 12$ vertices and $e = 20$ edges. Since $20 \le 3(12) - 6 = 30$, the graph must be planar." Identify the error and give a counterexample with $v = 12, e = 20$.
7. In Slide 14's bipartite graph ($V_1 = \{A,B,C,D\}, V_2 = \{E,F,G,H\}$, edges `A-F, B-F, B-G, C-E, C-G, D-G, D-H`), suppose a greedy run selects `M = {B-F, C-G, D-H}`. Find an augmenting path starting at `A` and apply the edge flip.
8. Why does flipping every edge along an augmenting path always increase the size of the matching by **exactly 1**, without creating any vertex with two matched edges?
9. In `runDijkstra`, what happens if the graph is **disconnected** and vertex `9` is unreachable from `1`? Locate what line in our C++ loop handles that case and what bug would occur if `v == -1` were not checked (or if `INF + e.weight` were computed).
10. Suppose every vertex in a planar simple graph has degree at least $d$. Using $e \le 3v - 6$ and the handshaking lemma ($2e = \sum \deg(v)$), prove that every simple planar graph must have at least one vertex of degree $\le 5$.

<details>
<summary>Suggested answers</summary>

1. `distance[v]` stores the best known weight from $s$ to $v$; `visited[v]` marks vertices whose shortest distance is finalized; `prev[v]` stores the predecessor on that best path for backward path reconstruction. Because non-negative weights guarantee that no future path through remaining unvisited vertices can beat the current minimum unvisited `distance[v]`, marking `visited[v] = true` safely locks `v` in place.
2. Direct edge `(1, 3)` has weight `5`, so Step 1 sets `distance[3] = 5`. However, `1 -> 2 -> 5` reaches `5` with weight `2 + 1 = 3`, and edge `(5, 3)` costs `1`, giving total weight `3 + 1 = 4 < 5`. Because `3` was not finalized yet, Step 4 relaxes `distance[3]` down to `4` and updates `prev[3] = 5`.
3. Vertices $\{1, 2, 3\}$, directed edges $1 \to 2$ (weight `2`), $1 \to 3$ (weight `4`), $3 \to 2$ (weight `-5`). From `1`, Dijkstra picks `2` first (`dist[2] = 2`) and marks `2` finalized, missing `1 -> 3 -> 2` which has total weight `4 - 5 = -1`.
4. By Euler's formula $v - e + f = 2$: $8 - 13 + f = 2 \implies f = 7$ faces (6 bounded interior faces plus 1 outer face).
5. $K_{3,3}$ has $v = 6$ and $e = 9$, and $9 \le 3(6) - 6 = 12$, so the general bound does not produce a contradiction. Because $K_{3,3}$ is bipartite, it contains no odd cycles (no triangles), so every face is bounded by at least 4 edges ($4f \le 2e \implies e \le 2v - 4 = 8 < 9$), proving non-planarity.
6. $e \le 3v - 6$ is only a necessary condition, not sufficient. Counterexample: take $K_5$ (5 vertices, 10 edges) together with a disjoint path or extra component of 7 vertices and 10 edges (e.g., $K_5$ plus $K_4$ plus $K_3$ with one edge added, or $K_5$ plus a 7-vertex graph with 10 edges). Total $v = 12, e = 20 \le 30$, yet the graph contains $K_5$ and is non-planar.
7. Free vertices are `A` and `E`. Alternating path: `A - F` (unmatched), `F - B` (matched), `B - G` (unmatched), `G - C` (matched), `C - E` (unmatched), i.e., `A - F - B - G - C - E`. Flipping turns `M` into `{A-F, B-G, C-E, D-H}` of size 4.
8. An augmenting path starts and ends at unmatched vertices and alternates unmatched and matched edges, so it has $k$ matched edges and $k+1$ unmatched edges. Flipping replaces $k$ edges with $k+1$ edges ($+1$ total). Every interior vertex trades 1 old matched edge in $P$ for 1 new matched edge in $P$, while the two endpoints each go from 0 to 1 matched edges, preserving the matching invariant.
9. If `9` is unreachable, eventually all reachable vertices are visited and every remaining unvisited vertex has `dist[i] == INF`. The loop sets `v = -1` and `if (v == -1) break;` exits cleanly without adding `INF + e.weight` (which would cause signed integer overflow, undefined behavior in C++!). Also in `main`, printing `dist[target]` if unreachable would print `INT_MAX`, so a production version should check `dist[target] == INF` before reconstructing `path`.
10. If every vertex had $\deg(v) \ge 6$, the handshaking lemma gives $2e = \sum_{v \in V} \deg(v) \ge 6v \implies e \ge 3v$. That directly contradicts $e \le 3v - 6$ for any simple planar graph with $v \ge 3$ (and for $v \le 2$, degrees are already $\le 1 \le 5$). Therefore at least one vertex must have degree $\le 5$.

</details>

## References

- **dbtien** — *Data Structures: Shortest Paths, Planar Graphs & Bipartite Matching*, local lecture, slides 1–16.

[[Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Previous · Lecture 7 — Spanning Trees, MST, Euler, and Hamilton Graphs]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/iterative-and-radix-sorting|Next · Lecture 9 — Iterative and Radix Sorting]]
