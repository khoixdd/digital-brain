---
title: "Lecture 7 — Spanning Trees, Minimum Spanning Trees, Euler and Hamilton Graphs"
note_id: data-structures-and-algorithms-spanning-trees-euler-and-hamilton
lang: en
type: article
description: "How do we connect every vertex at minimum total cost, and when can a single continuous walk visit every edge or every vertex once?"
subject: data-structures-and-algorithms
order: 7
tags: ["data-structures", "algorithms", "graphs", "mst", "eulerian-graph", "hamiltonian-cycle"]
sources:
  - "dbtien — Data Structures: Spanning Trees, MST, Euler & Hamilton Graphs (local lecture, slides 1–14)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

> [!info] How to read this note
> **Page convention** — References like **(S6)** refer to slide 6 of the 14-slide lecture deck `dbtien — Data Structures: Spanning Trees, MST, Euler & Hamilton Graphs`.
> **Reading order** — This is Lecture 7 in the Data Structures & Algorithms sequence, following [[Library/data-structures-and-algorithms/heaps-and-graph-traversal|Heaps and Graph Traversal]] and preceding [[Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Shortest Paths, Planarity, and Matching]].
> **Boundaries** — Normal prose reconstructs and explains the concepts from the deck. Sections or callouts labeled **Supplementary** add formal justifications (such as the cut property), diagram clarifications, edge-case analyses, and verified C++17 implementations.

> [!abstract] Source & scope
> This note covers spanning trees, Minimum Spanning Trees (Prim's and Kruskal's algorithms), Eulerian trails and circuits, Hamiltonian cycles, the Travelling Salesman Problem, and Ore's theorem (S1–S14). Content status is complete; author review and copyright review remain pending.

## Why this lecture matters

Imagine a rural power grid with a generator at node `0` and 11 villages labeled `1` through `11` (S5–S6). Between pairs of locations there are 29 candidate cable routes, each with an installation cost. You want every village to receive electricity for the lowest possible total cost. Adding an extra cable that closes a loop never brings power to a new village—it only wastes wire—so the optimal network must be a **tree** spanning all 12 nodes.

Once the network is built, two completely different route-planning problems appear on graphs, and they look deceptively similar at first glance:

1. **Inspection along every link (Euler, S8–S11):** A technician wants to walk every cable or bridge *once* without lifting the pen and preferably return to the starting point.
2. **Visiting every site (Hamilton, S12–S14):** A delivery truck wants to visit every village *once* and return to the depot at minimum total travel cost.

Even though both ask for a single continuous route, the first problem is decided instantly by counting even and odd vertex degrees, whereas the second is NP-hard in general. Understanding *why* one collapses to a local parity check while the other resists any known polynomial-time algorithm is the core theme of this lecture.

**Roadmap**

1. Define trees, spanning trees, and the $N - 1$ edge threshold for connected graphs (S3–S5).
2. Derive Minimum Spanning Trees via the cut property, then trace **Prim's** and **Kruskal's** algorithms on the 12-village network (S4–S7).
3. Characterize **Eulerian trails** and **Eulerian circuits** by vertex-degree parity and solve the 5-vertex one-stroke drawing puzzle (S8–S11).
4. Contrast **Hamiltonian cycles** and the **Travelling Salesman Problem** with Eulerian walks, then test **Ore's theorem** on boundary cases (S12–S14).
5. Run a complete C++17 program verifying Prim, Kruskal, and Eulerian trail construction on the lecture graphs.

**Prerequisites** — [[Library/data-structures-and-algorithms/heaps-and-graph-traversal|Heaps and Graph Traversal]] (binary min-heaps / priority queues, adjacency lists, connected components, and graph traversal) and [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] (asymptotic notation and graph terminology).

## 1. Spanning trees and minimum-cost connectivity

*Theory — S3–S6*

### 1.1 Trees, spanning trees, and the $N - 1$ edge rule

A **tree** is an undirected, connected graph that contains **no cycles** (S3). Given a connected, undirected graph $G = (V, E)$ with $N = |V|$ vertices, a **spanning tree** $T = (V, E_T)$ is a subgraph that includes **all $N$ vertices** of $G$, uses a subset $E_T \subseteq E$ of edges, and is itself a tree.

Three structural observations govern every connected undirected graph with $N$ vertices (S3):

1. **At least $N - 1$ edges:** Start with $N$ isolated vertices, which form $N$ separate connected components. Each edge you add can merge at most two distinct components into one, reducing the component count by at most $1$. To reach $1$ single connected component from $N$ components, you need at least $N - 1$ merges, hence at least $N - 1$ edges.
2. **Connected with exactly $N - 1$ edges implies acyclic:** If $N - 1$ edges manage to reduce $N$ components down to $1$, then *every single edge* must merge two previously disconnected components. An edge connecting two vertices already in the same component would waste a merge and close a cycle, making it impossible to connect all $N$ vertices in $N - 1$ edges.
3. **Connected with more than $N - 1$ edges implies at least one cycle:** Take a spanning tree $T$ on the $N$ vertices; it already uses $N - 1$ edges and provides a unique path between every pair of vertices. Adding even one more edge $(u, v)$ creates a second route between $u$ and $v$, closing a cycle with the tree path from $u$ to $v$.

Contrast a valid spanning tree with two common near misses: a graph on $12$ vertices with $11$ edges that contains a triangle has at least two disconnected components (because the triangle's third edge wasted a merge), while a connected graph on $12$ vertices with $12$ edges necessarily contains a cycle.

| Property of an undirected graph on $N$ vertices | Edge count $\|E\|$ | Connected? | Acyclic? | Spanning tree? |
| --- | --- | --- | --- | --- |
| Disconnected forest | $< N - 1$ | No | Maybe | No |
| Tree / Spanning tree | $= N - 1$ | Yes | Yes | Yes |
| Unicyclic connected graph | $= N$ | Yes | No | No |
| Cycle inside $N - 1$ edges | $= N - 1$ | No | No | No |

<details>
<summary>Check yourself — Can a connected graph on 12 vertices have 10 edges? What if a graph on 12 vertices has 11 edges and contains a cycle?</summary>

1. **12 vertices, 10 edges:** No, it cannot be connected. Starting from 12 components, 10 edges can perform at most 10 merges, leaving at least $12 - 10 = 2$ disconnected components.
2. **12 vertices, 11 edges, and a cycle:** It cannot be connected either. At least one edge lies inside an already-connected component (closing the cycle), so at most 10 edges actually merge components, leaving at least 2 disconnected components.

</details>

### 1.2 Minimum Spanning Trees and the electricity-for-villages problem

When each edge $e \in E$ carries a numerical weight $w(e)$, a **Minimum Spanning Tree (MST)** is a spanning tree whose total edge weight $\sum_{e \in E_T} w(e)$ is as small as possible among all spanning trees of $G$ (S4).

Slide 4 illustrates an MST on a 10-vertex weighted graph (adapted from Wikipedia): the MST selects $9$ bold edges with weights `3, 2, 2, 8, 8, 7, 4, 1, 3` (total weight $38$), while avoiding heavier cycle-forming edges such as `6`, `4`, `9`, and `18` because their endpoints are already connected through lighter paths.

Our main running example in this lecture is the **Electricity for villages** problem (S5–S6): a power generator sits at node `0`, villages occupy nodes `1` through `11` ($N = 12$ vertices total), and 29 candidate underground or overhead cables carry installation costs:

| Endpoint group | Candidate edges `(u, v, cost)` |
| --- | --- |
| From generator `0` | `(0,1,1)`, `(0,2,2)`, `(0,5,3)`, `(0,6,4)` |
| Upper-left cluster (`1..4`) | `(1,2,5)`, `(1,5,6)`, `(1,3,7)`, `(2,6,10)`, `(2,4,11)`, `(3,5,8)`, `(4,6,12)` |
| Central bridge (`3..9`) | `(3,7,13)`, `(3,9,14)`, `(5,7,15)`, `(5,6,16)`, `(5,8,17)`, `(6,9,18)`, `(6,8,19)` |
| Outer villages (`4, 7..11`) | `(4,10,20)`, `(4,11,21)`, `(7,8,22)`, `(7,9,23)`, `(8,11,24)`, `(9,10,25)`, `(10,11,26)`, `(7,10,27)`, `(8,10,28)`, `(5,10,29)`, `(6,11,31)` |

> [!note] Supplementary — Clarifying edge `(6, 9)` in the lecture diagram
> In the original S6 illustration, the diagonal edge between village `6` and village `9` visually displays overlapping labels `18` and `30` (and the weight `9` does not appear anywhere on the figure). As our trace and C++ verification in Section 5 confirm, village `9` enters the MST via `(3, 9)` of weight `14`, and `6` is already connected to `3` via `6 - 0 - 1 - 3`. Therefore, `(6, 9)` closes a cycle and is rejected regardless of whether its weight is `18` or `30`, yielding the exact same MST and total cost `113`.

Why can a greedy algorithm build an MST without backtracking? The justification comes from the **Cut Property** (Supplementary):

> [!note] Supplementary — Why greedy light edges crossing a cut are always safe
> Partition the vertex set $V$ into any two non-empty subsets $S$ and $V \setminus S$ (called a **cut**). Let $e = (u, v)$ be an edge with the **minimum possible weight** among all edges that have one endpoint in $S$ and the other in $V \setminus S$. Then there exists an MST that contains $e$.
>
> **Proof by exchange:** Suppose some MST $T^*$ does *not* include $e$. Because $T^*$ spans all vertices, it already contains a unique path $P$ connecting $u \in S$ to $v \in V \setminus S$. Since $P$ starts inside $S$ and ends outside $S$, at least one edge $e'$ along $P$ must cross the cut between $S$ and $V \setminus S$. Removing $e'$ splits $T^*$ into two trees, and adding $e$ reconnects them into a new spanning tree $T' = (T^* \setminus \{e'\}) \cup \{e\}$. Because $e$ had minimum weight across the cut, $w(e) \le w(e')$, so:
>
> $$w(T') = w(T^*) - w(e') + w(e) \le w(T^*)$$
>
> Since $T^*$ was already minimum, $T'$ is also an MST containing $e$.

<details>
<summary>Check yourself — What happens to uniqueness if two edges in a graph have the same weight?</summary>

If edge weights can tie, the **minimum total weight** of an MST is still strictly unique, because every MST minimizes the same objective sum. However, the **set of chosen edges** may no longer be unique: for example, in a triangle with edge weights `5, 5, 5`, any two of the three edges form a valid MST of total cost `10`.

</details>

## 2. Prim's and Kruskal's algorithms

*Theory — S6–S7*

Both Prim's algorithm and Kruskal's algorithm exploit the Cut Property, but they organize the search differently: Prim grows **one connected tree** outward from a starting vertex, whereas Kruskal scans **edges in globally sorted order** and merges a forest of components.

### 2.1 Prim's algorithm: growing from the generator

Prim's algorithm starts at an arbitrary root—here, the power generator at vertex `0` (S6). Maintain the set $S$ of vertices already powered. At each step:

1. Inspect all edges crossing the cut $(S, V \setminus S)$—that is, edges with one powered endpoint in $S$ and one unpowered endpoint outside $S$.
2. Pick a minimum-weight crossing edge $(u, v)$ with $u \in S$ and $v \notin S$.
3. Add edge $(u, v)$ to the MST and add vertex $v$ to $S$.
4. Repeat until $|S| = N$ (all $N - 1$ cables have been laid).

Why does Prim work? At every iteration, $(S, V \setminus S)$ is a valid cut, and Prim chooses the cheapest crossing edge. By the Cut Property, every added edge is safe for an MST, and because each step brings exactly one new vertex into $S$, no cycle can ever form and the loop terminates in $N - 1$ additions.

> [!example] Worked example — Prim's trace on the 12-village network (S6)
> Initialize $S = \{0\}$, total cost $= 0$. At each step, we pick the cheapest edge leaving $S$ toward a vertex in $V \setminus S$:
>
> | Step | Chosen edge | Weight | Vertex added | Skipped lighter/equal edges in heap | Cumulative cost |
> | --- | --- | --- | --- | --- | --- |
> | 1 | `(0, 1)` | `1` | `1` | — | `1` |
> | 2 | `(0, 2)` | `2` | `2` | — | `3` |
> | 3 | `(0, 5)` | `3` | `5` | — | `6` |
> | 4 | `(0, 6)` | `4` | `6` | — | `10` |
> | 5 | `(1, 3)` | `7` | `3` | `(1,2)=5`, `(1,5)=6` (both ends already in $S$) | `17` |
> | 6 | `(2, 4)` | `11` | `4` | `(3,5)=8`, `(2,6)=10` (both ends already in $S$) | `28` |
> | 7 | `(3, 7)` | `13` | `7` | `(4,6)=12` (both `4, 6` in $S$) | `41` |
> | 8 | `(3, 9)` | `14` | `9` | — | `55` |
> | 9 | `(5, 8)` | `17` | `8` | `(5,7)=15`, `(5,6)=16` (both ends in $S$) | `72` |
> | 10 | `(4, 10)` | `20` | `10` | `(6,9)=18`, `(6,8)=19` (both ends in $S$) | `92` |
> | 11 | `(4, 11)` | `21` | `11` | — | `113` |
>
> All 12 vertices (`0..11`) are now powered using 11 cables for a total cost of **113**.

In implementation terms, if the graph is stored as an adjacency matrix `a[n][n]` (S5) and we maintain a `min_edge[v]` array tracking the cheapest connection from $S$ to each unvisited vertex $v$, Prim runs in $O(V^2)$ time. With an adjacency list and a binary min-heap (as covered in [[Library/data-structures-and-algorithms/heaps-and-graph-traversal|Heaps and Graph Traversal]]), each vertex and edge triggers at most $O(\log V)$ heap work, giving $O((V + E)\log V)$ time—or $O(E \log V)$ when the graph is connected.

### 2.2 Kruskal's algorithm: sorting edges and rejecting cycles

Kruskal's algorithm takes a global edge-first perspective (S7):

1. **Sort** all $E$ edges of the graph in non-decreasing (ascending) order of weight.
2. **Scan** the sorted edges one by one. Accept edge $(u, v)$ into the MST **if and only if** adding it does not create a cycle—equivalently, if $u$ and $v$ currently belong to **different** connected components.
3. **Stop** as soon as $N - 1$ edges have been accepted (an MST is complete), or when all edges have been scanned with fewer than $N - 1$ edges accepted (meaning the input graph is disconnected, so no spanning tree exists).

Why does Kruskal work? Suppose $(u, v)$ is accepted because $u$ lies in component $C_u$ and $v$ lies in a distinct component $C_v$. Consider the cut $(C_u, V \setminus C_u)$. No edge strictly lighter than $w(u, v)$ can cross this cut—otherwise it would already have been scanned and either accepted (merging $C_u$ with the other side) or rejected because its endpoints were already inside $C_u$. Hence $(u, v)$ is a minimum-weight edge crossing $(C_u, V \setminus C_u)$, and the Cut Property guarantees it is safe.

> [!note] Supplementary — Why Kruskal uses Disjoint-Set Union (Union-Find)
> Checking whether $(u, v)$ creates a cycle by running BFS or DFS from $u$ on the partial forest takes $O(V)$ time per edge, pushing Kruskal to $O(E \cdot V)$. Instead, a **Disjoint-Set Union (DSU)** structure maintains one set per connected component with two operations:
> - `find(x)`: returns the canonical representative of $x$'s component (with **path compression** flattening visited nodes directly toward the root).
> - `unite(a, b)`: merges the components of `a` and `b` if `find(a) != find(b)` (using **union by rank/size** to keep trees shallow).
>
> Together, path compression and union by rank make each `find`/`unite` take amortized $O(\alpha(V))$ time (effectively constant for all realistic graph sizes), so Kruskal's total runtime is $O(E \log E)$—dominated by sorting the edges.

> [!example] Worked example — Kruskal's trace on the 12-village network (S6–S7)
> Sort the 29 candidate edges by weight and scan from lowest to highest:
>
> | Sorted edge | Weight | Same component before edge? | Action | Components / edge count |
> | --- | --- | --- | --- | --- |
> | `(0, 1)` | `1` | No (`{0}`, `{1}`) | **Accept** (#1) | 11 components |
> | `(0, 2)` | `2` | No (`{0,1}`, `{2}`) | **Accept** (#2) | 10 components |
> | `(0, 5)` | `3` | No (`{0,1,2}`, `{5}`) | **Accept** (#3) | 9 components |
> | `(0, 6)` | `4` | No (`{0,1,2,5}`, `{6}`) | **Accept** (#4) | 8 components |
> | `(1, 2)` | `5` | Yes (both in `{0,1,2,5,6}`) | Reject (cycle `0-1-2`) | 8 components |
> | `(1, 5)` | `6` | Yes (both in `{0,1,2,5,6}`) | Reject (cycle `0-1-5`) | 8 components |
> | `(1, 3)` | `7` | No (`{0,1,2,5,6}`, `{3}`) | **Accept** (#5) | 7 components |
> | `(3, 5)` | `8` | Yes (path `3-1-0-5`) | Reject (cycle) | 7 components |
> | `(2, 6)` | `10` | Yes (path `2-0-6`) | Reject (cycle) | 7 components |
> | `(2, 4)` | `11` | No (`{0,1,2,3,5,6}`, `{4}`) | **Accept** (#6) | 6 components |
> | `(4, 6)` | `12` | Yes (path `4-2-0-6`) | Reject (cycle) | 6 components |
> | `(3, 7)` | `13` | No (adds `7`) | **Accept** (#7) | 5 components |
> | `(3, 9)` | `14` | No (adds `9`) | **Accept** (#8) | 4 components |
> | `(5, 7)` | `15` | Yes (path `5-0-1-3-7`) | Reject (cycle) | 4 components |
> | `(5, 6)` | `16` | Yes (path `5-0-6`) | Reject (cycle) | 4 components |
> | `(5, 8)` | `17` | No (adds `8`) | **Accept** (#9) | 3 components |
> | `(6, 9)` | `18` | Yes (path `6-0-1-3-9`) | Reject (cycle) | 3 components |
> | `(6, 8)` | `19` | Yes (path `6-0-5-8`) | Reject (cycle) | 3 components |
> | `(4, 10)` | `20` | No (adds `10`) | **Accept** (#10) | 2 components |
> | `(4, 11)` | `21` | No (adds `11`) | **Accept** (#11) | 1 component — **STOP** |
>
> The remaining 9 edges (`w = 22..31`) never need to be processed because 11 edges already connect all 12 vertices. Notice that Kruskal picks the **exact same 11 edges** as Prim and achieves the exact same minimum cost of **113**.

The resulting Minimum Spanning Tree for the 12 villages looks like this:

```mermaid
graph TD
  V0["0 (Generator)"] ---|"1"| V1["1"]
  V0 ---|"2"| V2["2"]
  V0 ---|"3"| V5["5"]
  V0 ---|"4"| V6["6"]
  V1 ---|"7"| V3["3"]
  V2 ---|"11"| V4["4"]
  V3 ---|"13"| V7["7"]
  V3 ---|"14"| V9["9"]
  V5 ---|"17"| V8["8"]
  V4 ---|"20"| V10["10"]
  V4 ---|"21"| V11["11"]
```

Read the diagram from the generator `0` downward: `0` feeds four branches directly (`1`, `2`, `5`, `6`), `1` extends to `3` (which branches to `7` and `9`), `2` extends to `4` (which branches to `10` and `11`), and `5` extends to `8`. Every village appears once, there are $11$ undirected links, and no cycle exists.

### 2.3 Comparing Prim and Kruskal

| Dimension | Prim's algorithm | Kruskal's algorithm |
| --- | --- | --- |
| Core strategy | Grow one tree from a chosen start vertex | Sort all edges; merge components without cycles |
| Intermediate state | Always a single connected tree | A forest of disconnected trees merging over time |
| Primary data structure | Min-heap or `min_edge` array | Sorted edge list + Disjoint-Set Union (DSU) |
| Time complexity | $O(V^2)$ (matrix) or $O(E \log V)$ (binary heap + adj list) | $O(E \log E)$ (dominated by sorting) |
| Best graph density | Dense graphs ($E \approx V^2$, using $O(V^2)$ Prim) | Sparse graphs ($E \ll V^2$), or when edges are pre-sorted |
| If graph is disconnected | Finds an MST only for the root's component | Finds a minimum spanning forest; detects $< N - 1$ edges |

<details>
<summary>Check yourself — What happens if we run Prim starting from village 11 instead of generator 0 on the same 12-village graph?</summary>

Starting Prim from `11` still builds an MST of total cost **113**. In fact, because all 29 weights (with `(6,9)=18`) are distinct, the MST is **unique**, so Prim from `11` picks the exact same 11 edges—merely in a different order (`(4,11)=21` first, then `(2,4)=11`, `(0,2)=2`, `(0,1)=1`, `(0,5)=3`, `(0,6)=4`, `(1,3)=7`, `(3,7)=13`, `(3,9)=14`, `(5,8)=17`, `(4,10)=20`).

</details>

## 3. Eulerian trails and circuits

*Theory — S8–S11*

### 3.1 One-stroke drawing and the Seven Bridges of Königsberg

Slide 8 poses a classic puzzle: starting from any node, **draw every line exactly once without lifting the pen**, and **finish at the starting node**. Historically, this is the problem Leonhard Euler solved in 1736 for the **Seven Bridges of Königsberg** (S11): each landmass becomes a vertex, each bridge becomes an edge, and a citizen asks whether a walk can cross every bridge once and return home.

Let $G$ be an undirected graph whose edges all lie in a single connected component (isolated vertices with degree $0$ can be ignored because there are no edges touching them):

- An **Eulerian trail** (or Euler path) is a walk that traverses **every edge** of $G$ **exactly once** (vertices may be visited more than once).
- An **Eulerian circuit** (or Euler cycle) is a **closed** Eulerian trail—one that starts and ends at the **same** vertex.
- An **Eulerian graph** (S11) is a connected graph that possesses an Eulerian circuit.
- A **semi-Eulerian graph** (S11) is a connected graph that possesses an Eulerian trail, but no Eulerian circuit.

### 3.2 Why degree parity decides existence

Why does the local degree of each vertex settle a global property about traversing the entire graph?

Follow the pen as it passes through any **intermediate vertex** $v$ (meaning $v$ is neither the starting point nor the ending point of the walk):

- The pen enters $v$ along one unused edge.
- Because $v$ is not the end of the walk, the pen must leave $v$ along a *different* unused edge.

Every intermediate visit to $v$ therefore consumes **2 edges** incident to $v$ (one incoming, one outgoing). Now compare the two kinds of walks:

1. **Eulerian circuit (start $=$ end):** At the shared start/end vertex $s$, the very first step leaves $s$ (1 edge) and the very last step returns to $s$ (1 edge), forming one more pair! Every vertex—including $s$—has all its incident edges paired up, so **every vertex must have even degree** (S11).
2. **Eulerian trail (start $\ne$ end):** The start vertex $s$ begins with 1 unpaired outgoing step (plus 2 edges per later return), giving $s$ an **odd degree**. Symmetrically, the end vertex $t$ finishes with 1 unpaired incoming step, giving $t$ an **odd degree**. Every intermediate vertex still has even degree. Thus an open Eulerian trail requires **exact two vertices of odd degree**, and the trail **must** start at one odd-degree vertex and end at the other (S10).

Conversely, Euler's theorem guarantees that if the edges belong to a single connected component, those parity conditions are also **sufficient**:

- **0 odd-degree vertices** $\iff$ Eulerian circuit exists (can start at any vertex with edges, and will return there).
- **2 odd-degree vertices** $\iff$ Eulerian trail exists (must start at one odd vertex and end at the other; no Eulerian circuit).
- **More than 2 odd-degree vertices** $\iff$ neither exists. (Note that by the Handshaking Lemma $\sum_{v \in V} \deg(v) = 2|E|$, the number of odd-degree vertices in any finite undirected graph is always even, so 1 or 3 odd-degree vertices can never occur.)

### 3.3 Worked trace: the 5-vertex drawing challenge (S8–S10)

Consider the 5-vertex figure from S8–S10: a top triangle `1-2-3` fused onto a square `2-3-4-5` with both diagonals `2-5` and `3-4` drawn inside the square (8 edges total):

```mermaid
graph TD
  N1["1 (deg 2)"] --- N2["2 (deg 4)"]
  N1 --- N3["3 (deg 4)"]
  N2 --- N3
  N2 --- N4["4 (deg 3, ODD)"]
  N2 --- N5["5 (deg 3, ODD)"]
  N3 --- N4
  N3 --- N5
  N4 --- N5
```

Count the edges incident to each node (reproducing S9's exact table):

| Node | Incident edges | Degree | Odd? |
| --- | --- | --- | --- |
| `1` | `{1-2, 1-3}` | `2` | No |
| `2` | `{1-2, 2-3, 2-4, 2-5}` | `4` | No |
| `3` | `{1-3, 2-3, 3-4, 3-5}` | `4` | No |
| `4` | `{2-4, 3-4, 4-5}` | `3` | **YES** |
| `5` | `{2-5, 3-5, 4-5}` | `3` | **YES** |

Why is finishing back at the starting node impossible (S9)? Because **two vertices (`4` and `5`) have odd degree**! If you start at `1`, `2`, or `3` (even degree), your walk can never cover all edges around both `4` and `5` without getting trapped at one of them. Even if you start at `4`, the unpaired edge forces the walk to end at `5` (or vice versa). Thus this graph is **semi-Eulerian**: it has **no Eulerian circuit**, but it **does** have an Eulerian trail between `4` and `5` (S10).

> [!example] Worked example — Tracing an Eulerian trail from 4 to 5 (S9–S10)
> Start at odd vertex `4` and cross off each of the 8 undirected edges as we go:
>
> 1. `4 -> 2` (uses `{2, 4}`; remaining at `2`: 3 edges)
> 2. `2 -> 1` (uses `{1, 2}`)
> 3. `1 -> 3` (uses `{1, 3}`; node `1` is now exhausted)
> 4. `3 -> 2` (uses `{2, 3}`)
> 5. `2 -> 5` (uses `{2, 5}`; node `2` is now exhausted)
> 6. `5 -> 3` (uses `{3, 5}`)
> 7. `3 -> 4` (uses `{3, 4}`; node `3` is now exhausted)
> 8. `4 -> 5` (uses `{4, 5}`; all 8 edges used, finishing at the other odd vertex `5`!)
>
> Complete verified trail: `4 -> 2 -> 1 -> 3 -> 2 -> 5 -> 3 -> 4 -> 5`.

<details>
<summary>Check yourself — What happens if a graph has every vertex of even degree, yet consists of two separate triangles {1,2,3} and {4,5,6}?</summary>

Every vertex has degree `2` (even), **but the graph is not connected**. You cannot draw both triangles in a single continuous stroke without lifting the pen to jump between `{1,2,3}` and `{4,5,6}`. Even-degree parity is only sufficient **provided all edges lie in a single connected component**.

</details>

## 4. Hamiltonian cycles, TSP, and Ore's theorem

*Theory — S12–S14*

### 4.1 Visiting every vertex once vs. every edge once

"Euler is about edges; Hamilton is about vertices" (S12).

- A **Hamiltonian path** visits **every vertex** of $G$ **exactly once**.
- A **Hamiltonian cycle** starts at a vertex, visits every other vertex **exactly once**, and returns to the starting vertex—forming a single simple cycle of length $N$ (S12).

Despite sounding similar to an Eulerian circuit, the two problems sit in completely different computational worlds:

| Criterion | Eulerian circuit | Hamiltonian cycle |
| --- | --- | --- |
| What must be visited once? | Every **edge** | Every **vertex** (except start=end) |
| Repeats allowed? | Vertices may repeat | Edges may be skipped; vertices may not repeat |
| Exact local characterization? | Yes (connected + all degrees even) | **No** known simple local characterization |
| Computational complexity | Polynomial / linear time $O(V + E)$ | **NP-complete** decision / **NP-hard** optimization (S13) |

When edges carry weights—for example, travel distances between cities—the **Travelling Salesman Problem (TSP)** asks for a Hamiltonian cycle of **minimum total weight** (S13). Notice how TSP differs from the MST problem in Section 1:

- An MST allows a hub vertex like generator `0` to have degree `4` (`0-1`, `0-2`, `0-5`, `0-6`), does not need to close a loop, and takes $O(E \log V)$ time.
- A TSP tour forces **every** vertex to have degree `2` inside a single giant loop, and no polynomial-time exact algorithm is known for arbitrary graphs (assuming $\text{P} \ne \text{NP}$).

### 4.2 Ore's theorem: a sufficient condition and its boundaries

Because deciding Hamiltonicity is hard in general, graph theory offers **sufficient conditions** that guarantee a Hamiltonian cycle when a graph has enough edges. Slide 14 presents **Ore's Theorem (1960)**:

> [!note] Theorem — Ore's Theorem (1960, S14)
> Let $G$ be a finite **simple** undirected graph (no self-loops and no parallel edges) with $n \ge 3$ vertices. If
>
> $$\deg(v) + \deg(w) \ge n$$
>
> for **every pair of distinct non-adjacent vertices** $v$ and $w$ of $G$, then $G$ is Hamiltonian (it contains a Hamiltonian cycle).

Why does this work intuitively? If non-adjacent vertices have many neighbors, their neighborhoods overlap heavily or point in opposite directions along a longest path, allowing us to splice two edges and close a longer cycle until all $n$ vertices lie on one cycle.

Let us test the conditions and boundaries of Ore's theorem on concrete small graphs:

1. **All pairs adjacent (vacuously true):** In a complete graph $K_n$ ($n \ge 3$), there are *no* non-adjacent pairs, so Ore's condition holds vacuously and $K_n$ is Hamiltonian.
2. **Right on the equality boundary ($C_4$):** In the 4-cycle `1 - 2 - 3 - 4 - 1`, $n = 4$ and every vertex has degree $2$. The non-adjacent pairs are `(1, 3)` and `(2, 4)`, and both give $\deg(v) + \deg(w) = 2 + 2 = 4 \ge 4$. Ore's theorem applies and confirms $C_4$ is Hamiltonian.
3. **Applying Ore's theorem to the 5-vertex drawing graph (S8):** Look back at the 5-vertex graph from Section 3 (`1..5`, 8 edges). It failed to have an Eulerian circuit! Does it have a Hamiltonian cycle? Its only non-adjacent pairs are `(1, 4)` and `(1, 5)`:
   - $\deg(1) + \deg(4) = 2 + 3 = 5 \ge 5$
   - $\deg(1) + \deg(5) = 2 + 3 = 5 \ge 5$
   Every non-adjacent pair satisfies $\deg(v) + \deg(w) \ge 5$, so Ore's theorem **guarantees** a Hamiltonian cycle—for instance, `1 -> 2 -> 4 -> 5 -> 3 -> 1`!
4. **Sufficient does NOT mean necessary ($C_5$):** Consider the 5-cycle `1 - 2 - 3 - 4 - 5 - 1` ($n = 5$). Every vertex has degree $2$. Take the non-adjacent pair `(1, 3)`:
   $$\deg(1) + \deg(3) = 2 + 2 = 4 < 5$$
   Ore's condition **fails** on $C_5$, **yet $C_5$ itself is a Hamiltonian cycle**! Never read Ore's theorem backward: failing the degree-sum condition does *not* prove a graph has no Hamiltonian cycle.

<details>
<summary>Check yourself — Does being Eulerian guarantee being Hamiltonian, or vice versa?</summary>

**Neither implies the other.**
- **Hamiltonian, NOT Eulerian:** The 5-vertex drawing graph from S8 has the Hamiltonian cycle `1 -> 2 -> 4 -> 5 -> 3 -> 1`, yet has two odd-degree vertices (`4` and `5`), so it has **no** Eulerian circuit.
- **Eulerian, NOT Hamiltonian:** Join two triangles `{1, 2, 3}` and `{3, 4, 5}` at the single shared vertex `3` (a "bowtie" graph). Degrees are `2, 2, 4, 2, 2` (all even, connected $\implies$ **Eulerian circuit** `3 -> 1 -> 2 -> 3 -> 4 -> 5 -> 3`), yet any cycle visiting both sides must pass through vertex `3` twice, so **no Hamiltonian cycle** exists.

</details>

## 5. Practice — Verified C++17 implementation

*Practice source — Supplementary C++17 implementation reconstructing the 12-village MST (S5–S7) and 5-vertex Eulerian challenge (S8–S10)*

The complete C++17 program below implements:
- **Prim's algorithm** starting from generator `0` using a binary min-heap (`std::priority_queue`).
- **Kruskal's algorithm** using sorted edges and a `DisjointSet` structure with path compression and union by rank.
- **A robustness check** replacing `(6, 9)` weight `18` with `30` (addressing the visual ambiguity in S6).
- **An Eulerian degree checker and Hierholzer trail builder** on the 5-vertex drawing challenge (`1..5`).

Compiled and executed with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` (zero warnings, zero sanitizer errors), the program reproduces the exact hand traces from Sections 2 and 3:

```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <queue>
#include <stack>
#include <tuple>
#include <utility>
#include <vector>

struct Edge {
    int u;
    int v;
    int w;
};

class DisjointSet {
public:
    explicit DisjointSet(int n) : parent_(n), rank_(n, 0) {
        std::iota(parent_.begin(), parent_.end(), 0);
    }

    int find(int x) {
        if (parent_[x] != x) {
            parent_[x] = find(parent_[x]);  // path compression
        }
        return parent_[x];
    }

    bool unite(int a, int b) {
        int ra = find(a);
        int rb = find(b);
        if (ra == rb) return false;
        if (rank_[ra] < rank_[rb]) std::swap(ra, rb);
        parent_[rb] = ra;
        if (rank_[ra] == rank_[rb]) ++rank_[ra];
        return true;
    }

private:
    std::vector<int> parent_;
    std::vector<int> rank_;
};

std::pair<int, std::vector<Edge>> prim_mst(int n, int start,
                                           const std::vector<Edge>& edges) {
    std::vector<std::vector<std::pair<int, int>>> adj(n);
    for (const auto& e : edges) {
        adj[e.u].push_back({e.v, e.w});
        adj[e.v].push_back({e.u, e.w});
    }

    std::vector<bool> in_mst(n, false);
    using State = std::tuple<int, int, int>;  // (weight, from, to)
    std::priority_queue<State, std::vector<State>, std::greater<State>> pq;

    in_mst[start] = true;
    for (auto [nxt, w] : adj[start]) {
        pq.push({w, start, nxt});
    }

    int total_cost = 0;
    std::vector<Edge> chosen;
    while (!pq.empty() && static_cast<int>(chosen.size()) < n - 1) {
        auto [w, u, v] = pq.top();
        pq.pop();
        if (in_mst[v]) continue;  // edge would close a cycle in the MST
        in_mst[v] = true;
        chosen.push_back({u, v, w});
        total_cost += w;
        for (auto [nxt, nw] : adj[v]) {
            if (!in_mst[nxt]) {
                pq.push({nw, v, nxt});
            }
        }
    }
    return {total_cost, chosen};
}

std::pair<int, std::vector<Edge>> kruskal_mst(int n, std::vector<Edge> edges) {
    std::sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {
        if (a.w != b.w) return a.w < b.w;
        if (a.u != b.u) return a.u < b.u;
        return a.v < b.v;
    });

    DisjointSet dsu(n);
    int total_cost = 0;
    std::vector<Edge> chosen;
    for (const auto& e : edges) {
        if (dsu.unite(e.u, e.v)) {
            chosen.push_back(e);
            total_cost += e.w;
            if (static_cast<int>(chosen.size()) == n - 1) break;
        }
    }
    return {total_cost, chosen};
}

std::vector<int> find_euler_trail(int n_nodes,
                                  const std::vector<std::pair<int, int>>& edges) {
    // 1-indexed vertices 1..n_nodes
    std::vector<std::vector<std::pair<int, int>>> adj(n_nodes + 1);
    for (int i = 0; i < static_cast<int>(edges.size()); ++i) {
        auto [u, v] = edges[i];
        adj[u].push_back({v, i});
        adj[v].push_back({u, i});
    }
    for (int u = 1; u <= n_nodes; ++u) {
        std::sort(adj[u].begin(), adj[u].end());
    }

    std::vector<int> odd_vertices;
    for (int u = 1; u <= n_nodes; ++u) {
        if (adj[u].size() % 2 == 1) odd_vertices.push_back(u);
    }

    int start = odd_vertices.empty() ? 1 : odd_vertices.front();
    std::vector<bool> used_edge(edges.size(), false);
    std::vector<std::size_t> next_idx(n_nodes + 1, 0);
    std::stack<int> st;
    std::vector<int> trail;
    st.push(start);

    while (!st.empty()) {
        int u = st.top();
        while (next_idx[u] < adj[u].size() && used_edge[adj[u][next_idx[u]].second]) {
            ++next_idx[u];
        }
        if (next_idx[u] < adj[u].size()) {
            auto [v, eid] = adj[u][next_idx[u]++];
            used_edge[eid] = true;
            st.push(v);
        } else {
            trail.push_back(u);
            st.pop();
        }
    }
    std::reverse(trail.begin(), trail.end());
    return trail;
}

int main() {
    const int n = 12;
    const std::vector<Edge> villages = {
        {0, 1, 1},  {0, 2, 2},  {0, 5, 3},  {0, 6, 4},  {1, 2, 5},  {1, 5, 6},
        {1, 3, 7},  {2, 6, 10}, {2, 4, 11}, {3, 5, 8},  {3, 7, 13}, {3, 9, 14},
        {4, 6, 12}, {4, 10, 20},{4, 11, 21},{5, 6, 16}, {5, 7, 15}, {5, 8, 17},
        {5, 10, 29},{6, 8, 19}, {6, 9, 18}, {6, 11, 31},{7, 8, 22}, {7, 9, 23},
        {7, 10, 27},{8, 10, 28},{8, 11, 24},{9, 10, 25},{10, 11, 26}
    };

    auto [prim_cost, prim_edges] = prim_mst(n, 0, villages);
    auto [kruskal_cost, kruskal_edges] = kruskal_mst(n, villages);

    std::cout << "Prim MST (from generator 0): total cost = " << prim_cost
              << ", edges = " << prim_edges.size() << "\n";
    for (const auto& e : prim_edges) {
        std::cout << "  (" << e.u << " - " << e.v << ", w=" << e.w << ")\n";
    }

    std::cout << "Kruskal MST: total cost = " << kruskal_cost
              << ", edges = " << kruskal_edges.size() << "\n";
    for (const auto& e : kruskal_edges) {
        std::cout << "  (" << e.u << " - " << e.v << ", w=" << e.w << ")\n";
    }

    std::vector<Edge> villages_alt = villages;
    for (auto& e : villages_alt) {
        if (e.u == 6 && e.v == 9) e.w = 30;
    }
    auto [alt_cost, alt_edges] = kruskal_mst(n, villages_alt);
    std::cout << "Check with (6,9)=30: total cost = " << alt_cost << "\n";

    const int euler_n = 5;
    const std::vector<std::pair<int, int>> drawing_edges = {
        {1, 2}, {1, 3}, {2, 3}, {2, 4}, {2, 5}, {3, 4}, {3, 5}, {4, 5}
    };
    std::vector<int> deg(euler_n + 1, 0);
    for (auto [u, v] : drawing_edges) {
        ++deg[u];
        ++deg[v];
    }
    int odd_count = 0;
    std::cout << "Eulerian degree check (nodes 1..5):\n";
    for (int u = 1; u <= euler_n; ++u) {
        bool is_odd = (deg[u] % 2 == 1);
        if (is_odd) ++odd_count;
        std::cout << "  Node " << u << ": deg=" << deg[u]
                  << " (odd=" << (is_odd ? "YES" : "No") << ")\n";
    }
    std::cout << "Odd-degree vertices = " << odd_count << " -> ";
    if (odd_count == 0) {
        std::cout << "Euler circuit exists\n";
    } else if (odd_count == 2) {
        std::cout << "Euler trail exists (no Euler circuit)\n";
    } else {
        std::cout << "Neither Euler circuit nor Euler trail exists\n";
    }

    auto trail = find_euler_trail(euler_n, drawing_edges);
    std::cout << "Verified Euler trail: ";
    for (std::size_t i = 0; i < trail.size(); ++i) {
        if (i > 0) std::cout << " -> ";
        std::cout << trail[i];
    }
    std::cout << "\n";
    return 0;
}

/* Verified stdout (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Prim MST (from generator 0): total cost = 113, edges = 11
  (0 - 1, w=1)
  (0 - 2, w=2)
  (0 - 5, w=3)
  (0 - 6, w=4)
  (1 - 3, w=7)
  (2 - 4, w=11)
  (3 - 7, w=13)
  (3 - 9, w=14)
  (5 - 8, w=17)
  (4 - 10, w=20)
  (4 - 11, w=21)
Kruskal MST: total cost = 113, edges = 11
  (0 - 1, w=1)
  (0 - 2, w=2)
  (0 - 5, w=3)
  (0 - 6, w=4)
  (1 - 3, w=7)
  (2 - 4, w=11)
  (3 - 7, w=13)
  (3 - 9, w=14)
  (5 - 8, w=17)
  (4 - 10, w=20)
  (4 - 11, w=21)
Check with (6,9)=30: total cost = 113
Eulerian degree check (nodes 1..5):
  Node 1: deg=2 (odd=No)
  Node 2: deg=4 (odd=No)
  Node 3: deg=4 (odd=No)
  Node 4: deg=3 (odd=YES)
  Node 5: deg=3 (odd=YES)
Odd-degree vertices = 2 -> Euler trail exists (no Euler circuit)
Verified Euler trail: 4 -> 2 -> 1 -> 3 -> 2 -> 5 -> 3 -> 4 -> 5
*/
```

Compare the program's output directly against Sections 2 and 3: Prim and Kruskal agree on all 11 cables (`total cost = 113`), changing `(6, 9)` to `30` leaves the cost at `113`, and the Eulerian checker confirms `odd_count = 2` (nodes `4` and `5`) along with the exact 8-edge trail `4 -> 2 -> 1 -> 3 -> 2 -> 5 -> 3 -> 4 -> 5`.

## Common misconceptions and important distinctions

- **MST vs. shortest-path tree** — An MST minimizes the *sum of all edges in the tree*, whereas a shortest-path tree from `0` (studied in Lecture 8) minimizes the distance from `0` to each individual vertex. For instance, in our 12-village graph, reaching village `10` directly from `0` via `0-2-4-10` costs $2 + 11 + 20 = 33$, whereas `0-5-10` costs $3 + 29 = 32$—yet `0-5-10` is *not* in the MST because adding `(4, 10)=20` keeps total network cost smaller!
- **Assuming $N - 1$ edges automatically guarantees a spanning tree** — Having $N - 1$ edges is *necessary* for a tree, not sufficient by itself: if the $N - 1$ edges contain a cycle, the graph is disconnected. Both connectivity and acyclicity (or any two of: connected, acyclic, $N - 1$ edges) are needed.
- **Confusing Eulerian and Hamiltonian walks** — Euler visits every **edge** once and allows repeated vertices; Hamilton visits every **vertex** once and may skip edges. Checking Eulerian existence takes $O(V + E)$ time via degrees; deciding Hamiltonicity is NP-complete.
- **Reading Ore's theorem backward** — Ore's condition ($\deg(v) + \deg(w) \ge n$ for all non-adjacent pairs) is **sufficient**, not necessary. Failing Ore's condition (as in $C_5$) does *not* imply a graph has no Hamiltonian cycle.
- **Forgetting connectivity in Euler's degree test** — A graph where every vertex has even degree still lacks an Eulerian circuit if its edges split across two disconnected components.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How many edges are in a spanning tree of $N$ vertices? | Exactly $N - 1$ edges | Connected, undirected graph |
| Why do greedy MST algorithms avoid backtracking? | The Cut Property: a min-weight edge crossing any cut $(S, V \setminus S)$ belongs to an MST | Connected, undirected, edge-weighted graph |
| How do Prim and Kruskal differ? | Prim grows one component from a root ($O(E \log V)$ / $O(V^2)$); Kruskal sorts all edges and merges via DSU ($O(E \log E)$) | Both give same min cost; Kruskal handles sparse graphs and detects disconnection naturally |
| When does a connected graph have an Eulerian circuit vs. trail? | Circuit $\iff 0$ odd-degree vertices; open trail $\iff 2$ odd-degree vertices (starting/ending at them) | All edges lie in one connected component |
| How do we analyze Hamiltonian cycles and TSP? | Visiting every vertex once is NP-complete (TSP is NP-hard); Ore's theorem ($\deg(v)+\deg(w) \ge n$) gives a sufficient test | Simple graphs with $n \ge 3$; failing Ore does not rule out a cycle |

## Key terms

| Term | Meaning |
| --- | --- |
| Tree | An undirected, connected, acyclic graph |
| Spanning tree | A subgraph containing all $N$ vertices using $N - 1$ edges with no cycles |
| Minimum Spanning Tree (MST) | A spanning tree of minimum possible total edge weight |
| Cut Property | Any minimum-weight edge crossing a vertex partition $(S, V \setminus S)$ is safe for an MST |
| Prim's algorithm | Greedy MST algorithm expanding a single connected tree from a starting vertex |
| Kruskal's algorithm | Greedy MST algorithm sorting edges ascending and accepting cycle-free edges via DSU |
| Eulerian circuit / graph | A closed walk using every edge once; exists iff connected and all degrees are even |
| Eulerian trail / semi-Eulerian | A walk using every edge once with distinct endpoints; exists iff connected with 2 odd-degree vertices |
| Hamiltonian cycle | A simple cycle visiting every vertex of the graph exactly once |
| Travelling Salesman Problem (TSP) | Finding a minimum-weight Hamiltonian cycle in a weighted graph (NP-hard) |
| Ore's theorem | Sufficient condition: simple graph ($n \ge 3$) with $\deg(v)+\deg(w) \ge n$ for all non-adjacent $v, w$ is Hamiltonian |

## Review questions

1. Explain why a connected undirected graph with $15$ vertices and $14$ edges cannot contain a cycle, whereas adding a $15$-th edge must create at least one cycle.
2. What distinguishes a **spanning tree** from a **Minimum Spanning Tree**, and can a connected weighted graph have more than one MST?
3. In Kruskal's trace on the 12-village graph (Section 2.2), why is edge `(3, 5)` of weight `8` rejected even though `3` and `5` are not directly connected by any accepted edge?
4. Suppose the cable cost on `(4, 10)` in the 12-village graph drops from `20` to `15`, and `(5, 7)` stays `15`. Which edges change in the MST, and what is the new total cost?
5. When would you prefer $O(V^2)$ array-based Prim's algorithm over $O(E \log E)$ Kruskal's algorithm?
6. A museum has 6 galleries connected by hallways such that the gallery degrees are `2, 4, 4, 2, 3, 3` and the layout is connected. Can a guard walk every hallway once and finish back at the entrance? If not, where must the guard start and finish?
7. Suppose a proposed C++ implementation of Kruskal skips the `find(u) != find(v)` check and simply stops once $N - 1$ lightest edges are selected. Construct a 4-vertex counterexample showing the first step where this bug produces an invalid tree.
8. A graph has 6 vertices with degrees `2, 2, 2, 2, 2, 2`, yet no Eulerian circuit exists. How is that possible?
9. Apply Ore's theorem to the complete bipartite graph $K_{3,3}$ (two groups of 3 vertices, every vertex in group A connected to every vertex in group B, no edges inside either group). Does Ore's condition hold? What about $K_{2,4}$?
10. A drone must inspect every power line in a village grid once (without repeating lines), while a repair truck must visit every substation once at minimum distance. Match each task to Eulerian vs. Hamiltonian/TSP and compare their algorithmic tractability.

<details>
<summary>Supplementary — suggested answers</summary>

1. Starting with $15$ isolated components, each edge merges at most two components into one. Connecting all $15$ vertices using only $14$ edges requires every edge to merge two distinct components—leaving no room for any edge inside an already-connected component, so no cycle can exist. Adding a $15$-th edge $(u, v)$ connects two vertices that already have a path between them in the tree, closing a cycle.
2. Any tree on all $N$ vertices is a spanning tree; an MST specifically minimizes the sum of edge weights. Yes, a graph can have multiple distinct MST edge sets (all sharing the exact same minimum total weight) whenever edge weights tie across a cut or cycle.
3. Before `(3, 5)` (`w = 8`) is tested, Kruskal has already accepted `(0, 1)=1`, `(0, 5)=3`, and `(1, 3)=7`. Vertices `3` and `5` therefore already lie in the same connected component via the path `3 - 1 - 0 - 5`. Accepting `(3, 5)` would close the cycle `3 - 1 - 0 - 5 - 3`.
4. Village `10` still enters via `(4, 10)`, which was already in the MST at cost `20`. Lowering `(4, 10)` from `20` to `15` does not create a cheaper path to any other vertex (all edges incident to `10` other than `(4, 10)` are $\ge 25$), so the MST edge set stays identical and the total cost drops by $5$, from `113` to `108`.
5. When the graph is **dense** ($E \approx V^2$) and stored as an adjacency matrix `a[n][n]`: $O(V^2)$ Prim avoids sorting $\Theta(V^2)$ edges in $O(V^2 \log V)$ time and avoids heap overhead.
6. No, the guard cannot finish back at the entrance because there are **two** odd-degree galleries (`deg = 3`). An open Eulerian trail **does** exist, and it must start at one of the degree-3 galleries and finish at the other degree-3 gallery.
7. Take 4 vertices `{0, 1, 2, 3}` with edges `(0,1,1), (1,2,2), (0,2,3), (2,3,10)`. Sorted edges are `1, 2, 3, 10`. Without cycle checking, the buggy code accepts `(0,1)=1`, `(1,2)=2`, and `(0,2)=3`—reaching $N - 1 = 3$ edges while forming triangle `0-1-2` and leaving vertex `3` completely disconnected!
8. The graph consists of **two disconnected triangles** `{1, 2, 3}` and `{4, 5, 6}`: every vertex has even degree `2`, yet no single walk can traverse edges in both disconnected components.
9. In $K_{3,3}$, $n = 6$ and every vertex has degree $3$. Every non-adjacent pair $(v, w)$ lies in the same part, so $\deg(v) + \deg(w) = 3 + 3 = 6 \ge 6$: Ore's theorem **holds** and guarantees a Hamiltonian cycle. In $K_{2,4}$ ($n = 6$), the 4-vertex part has vertices of degree $2$; two non-adjacent vertices in that part give $\deg(v) + \deg(w) = 2 + 2 = 4 < 6$, so Ore's condition **fails** (and indeed $K_{2,4}$ is *not* Hamiltonian because any cycle must alternate parts and can visit at most 2 vertices of the larger part).
10. Inspecting every *line* (edge) once is an **Eulerian trail/circuit** problem, solvable in $O(V + E)$ linear time using vertex-degree parity and Hierholzer's algorithm. Visiting every *substation* (vertex) once at minimum total distance is the **Travelling Salesman Problem (TSP)**, an NP-hard optimization problem on Hamiltonian cycles with no known polynomial-time exact algorithm for arbitrary graphs.

</details>

## References

- dbtien — *Data Structures: Spanning Trees, MST, Euler & Hamilton Graphs*, local lecture, slides 1–14.

[[Library/data-structures-and-algorithms/heaps-and-graph-traversal|Previous · Heaps and Graph Traversal]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Next · Shortest Paths, Planarity, and Matching]]
