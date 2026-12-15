---
title: "Lecture 6 — Heaps, Heapsort, and Graph Traversal"
note_id: data-structures-and-algorithms-heaps-and-graph-traversal
lang: en
type: article
description: "Implement priority queues and O(N log N) in-place Heapsort with array-backed binary heaps, and trace DFS and BFS on general graphs."
subject: data-structures-and-algorithms
order: 6
tags: ["data-structures-and-algorithms", "lecture", "heaps", "priority-queues", "heapsort", "graphs", "bfs", "dfs"]
sources:
  - "dbtien — Data Structures: Heaps, Heapsort & Graph Traversal (local lecture, slides 1–33)"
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
> **Source & scope** — Based on *dbtien — Data Structures: Heaps, Heapsort & Graph Traversal (local lecture, slides 1–33)*. Citations written **S1–S33** count slides sequentially from the title slide (**S1**).
> **Supplementary reasoning** — Explicit array index formulas, the floor height bound, the $O(N)$ bottom-up build-heap sum, the extraction phase of Heapsort, adjacency matrix comparisons, iterative vs. recursive DFS ordering, and the complete C++17 verification code are added to make every step self-contained and reproducible.
> **Reading order** — Read Lesson 5 on balanced search trees and the prerequisite notes on stacks and queues first. Author review is pending.

## Why this lecture matters

Suppose a hospital emergency dispatcher or an operating-system scheduler maintains thousands of waiting tasks, each tagged with an urgency score. At every step, the system only asks two questions: *what is the single highest-priority task right now*, and *where does a newly arrived task go*? Sorting the entire array after every insertion wastes $O(N \log N)$ work, while maintaining a balanced search tree requires rotations or node splits even though we never ask for the median or an arbitrary key in the middle. A **binary heap** gives up full sorted order in exchange for a weaker invariant that keeps the maximum at the root and supports both insertion and extraction in $O(\log_2 N)$ time using a plain contiguous array.

In the second half of the lesson, we leave hierarchical trees behind. Road maps, prerequisite dependencies, and communication networks allow cycles, shortcuts, and multiple paths between nodes—relationships that no tree can represent. **Graphs** model arbitrary pairwise connections, and **Depth-First Search (DFS)** and **Breadth-First Search (BFS)** explore every vertex reachable from a chosen start vertex in predictable $O(V + E)$ time.

**Roadmap**

1. Priority Queue ADT, Max-Heap vs. Min-Heap invariants, and array indexing. (S1–S7)
2. `remove_max`, `insert`, the $\lfloor \log_2 N \rfloor$ height bound, and lookup limitations. (S8–S12)
3. Heapsort: $O(N)$ bottom-up heapify vs. $O(N \log N)$ build, plus full in-place sorting. (S13–S17)
4. Graph ADT, structural terminology, adjacency matrices, and adjacency lists. (S18–S26)
5. Graph traversal with DFS (recursion/stack) and BFS (queue) on the lecture graph. (S27–S33)
6. Complete verified C++17 implementation matching every hand trace.

**Prerequisites** — [[Library/programming-and-algorithms/stacks-and-queues|Stacks and Queues]] (LIFO stack, FIFO queue, and BFS level ordering) · [[Library/data-structures-and-algorithms/balanced-search-trees|Balanced Search Trees]] (tree height, rotations, and why full BST ordering is stricter than priority scheduling) · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] (overview of the sequence).

## 1. Priority Queues and Binary Heaps

*Theory — S1–S7*

### 1.1 Priority Queue ADT vs. FIFO queue and BST

A **priority queue** is an Abstract Data Type (ADT) that stores items with associated priority keys and always removes the item with the highest priority next, regardless of arrival time (S5–S7). Think of a to-do list ranked by urgency rather than a ticket line.

Compare three models on the same workload of inserting keys and removing one item at a time:

| Structure | Removal rule | Worst-case `insert` | Worst-case `remove` | Arbitrary search |
| --- | --- | --- | --- | --- |
| FIFO Queue | Oldest arrived item | $O(1)$ | $O(1)$ | $O(N)$ |
| Balanced BST (e.g., AVL) | Any key (or max via rightmost path) | $O(\log N)$ with rotations | $O(\log N)$ with rotations | $O(\log N)$ |
| Binary Max-Heap | Largest priority key at root | $O(\log_2 N)$ | $O(\log_2 N)$ | $O(N)$ |

A FIFO queue ignores priority values altogether. A balanced BST supports priority extraction, yet pays extra structural complexity—rotations or multi-node splits—to maintain a *total* inorder ordering that a priority queue does not need (S12). A heap is a deliberately weaker binary tree: strong enough to keep the maximum at the root, weak enough to stay balanced without pointers or rotations (S3–S4, S7).

### 1.2 The two heap invariants and array index formulas

A **binary heap** is defined by two invariants that must hold after every operation:

1. **Structural invariant (complete binary tree)** (S3): Every level is completely filled except possibly the bottom level, and all nodes on the bottom level are packed as far to the left as possible. There are no gaps inside the tree.
2. **Heap-order invariant** (S4):
   - In a **Max-Heap**, every node's key is greater than or equal to the keys of both its children: $\text{key}(p) \ge \text{key}(c)$. Therefore the largest key always sits at the root.
   - In a **Min-Heap**, the inequality flips: every node's key is less than or equal to both children, $\text{key}(p) \le \text{key}(c)$, placing the smallest key at the root.

Notice what the heap-order invariant does *not* enforce: **there is no ordering relationship between sibling nodes** (S4). The left child can be larger than the right child, or smaller, and nodes in the left subtree can be larger than nodes in the right subtree as long as every parent dominates its own children.

Because the tree is complete with no interior gaps, level-order numbering places all $N$ nodes into contiguous array slots with zero pointer overhead (S3):

| Quantity | 0-based array (`0 .. N - 1`) | 1-based array (`1 .. N`) | Value on `[10, 9, 6, 3, 2, 5]` (0-based, `i = 1`) |
| --- | --- | --- | --- |
| Root | `0` | `1` | `10` at index `0` |
| Left child of `i` | `2 * i + 1` | `2 * i` | `2(1) + 1 = 3` (key `3`) |
| Right child of `i` | `2 * i + 2` | `2 * i + 1` | `2(1) + 2 = 4` (key `2`) |
| Parent of `i` (`i > root`) | `(i - 1) / 2` | `i / 2` | `(1 - 1) / 2 = 0` (key `10`) |
| Last non-leaf node (`N >= 2`) | `N / 2 - 1` | `N / 2` | `6 / 2 - 1 = 2` (key `6`) |

*How to verify the formulas*: at level $0$ there is $1$ node; level $1$ has $2$ nodes; level $k$ has $2^k$ nodes. Stepping from index `i` to its left child skips the remaining nodes on `i`'s level and the children of nodes to the left of `i`, which doubles the index (plus `1` in 0-based indexing).

<details>
<summary>Check yourself — Does the array [12, 8, 10, 9, 5, 7] represent a valid Max-Heap?</summary>

No. Check the heap-order invariant at index `1` (value `8`) in 0-based indexing: its left child is at index `2 * 1 + 1 = 3`, which holds `9`. Since `8 < 9`, parent `8` does not dominate its left child, violating the Max-Heap property—even though `12 >= 8`, `12 >= 10`, and `10 >= 7`.

</details>

## 2. Heap Operations and Height Bounds

*Theory — S8–S12*

### 2.1 Extracting the maximum via trickle-down

In a Max-Heap, the maximum element is always at the root (index `0`) (S8). Removing the root directly would split the tree into two disjoint subheaps and break the structural invariant (S9). To preserve completeness first and restore heap order second:

1. Save `arr[0]` as the return value.
2. Move the **last node** (`arr[N - 1]`, the rightmost node on the bottom level) into index `0` and shrink `N` by `1`. The tree is immediately a complete binary tree again, and only the root may violate heap order.
3. **Trickle down** (also called *sift down* or *heapify down*): while the moved node has at least one child and is smaller than its **larger** child, swap it with that larger child.

Why must we swap with the **larger** of the two children rather than just the first child that is bigger? Because the promoted child becomes the new parent of *both* subtrees. If `left = 9` and `right = 6` and we promoted `6` instead of `9`, the new root `6` would immediately be smaller than its sibling `9`, breaking heap order at the very same level!

Let us trace **S9** step by step on the Max-Heap `[10, 9, 6, 3, 2, 5]`:

1. **Initial heap**: root `10`, left child `9` (children `3, 2`), right child `6` (left child `5`).
2. **Remove root and promote last node**: remove `10`, place the last node `5` (index `5`) at index `0`, leaving `[5, 9, 6, 3, 2]`.
3. **Compare children of `5`**: left child is `9` (index `1`), right child is `6` (index `2`). Larger child is `9 > 5`, so swap `5` and `9` $\to$ `[9, 5, 6, 3, 2]`.
4. **Check new position of `5` (index `1`)**: children are `3` (index `3`) and `2` (index `4`). Both are $\le 5$, so trickle-down terminates.

```mermaid
flowchart TD
  subgraph S9_Before["Before remove_max: [10, 9, 6, 3, 2, 5]"]
    B0["10"] --> B1["9"]
    B0 --> B2["6"]
    B1 --> B3["3"]
    B1 --> B4["2"]
    B2 --> B5["5"]
  end
  subgraph S9_Mid["Move last (5) to root: [5, 9, 6, 3, 2]"]
    M0["5"] --> M1["9"]
    M0 --> M2["6"]
    M1 --> M3["3"]
    M1 --> M4["2"]
  end
  subgraph S9_After["Trickle 5 down (swap with 9): [9, 5, 6, 3, 2]"]
    A0["9"] --> A1["5"]
    A0 --> A2["6"]
    A1 --> A3["3"]
    A1 --> A4["2"]
  end
```

*Reading the diagram*: read left to right across the three snapshots. Only the nodes along the single path `0 -> 1` move; the right subtree rooted at `6` and the leaves `3, 2` stay untouched.

### 2.2 Inserting a key via trickle-up

Insertion reverses the direction (S10):

1. Append the new key at index `N` (the next open position on the bottom level, keeping the tree complete) and increment `N`.
2. **Trickle up** (also called *sift up* or *percolate up*): while the new node is not the root and is strictly greater than its parent `arr[(i - 1) / 2]`, swap it with its parent.

We never need to inspect the sibling during trickle-up: if the new child `x` exceeds its parent `p`, and `p` already dominated `x`'s sibling `s` (`p >= s`), then by transitivity `x > p >= s`, so promoting `x` automatically dominates `s` as well.

Continuing from the **S9** result, trace **S11** inserting `15` into `[9, 5, 6, 3, 2]`:

1. **Append at next complete slot**: index `5` is the left child of `6` (index `2`), giving `[9, 5, 6, 3, 2, 15]`.
2. **First comparison**: parent of index `5` is `(5 - 1) / 2 = 2` (key `6`). Since `15 > 6`, swap them $\to$ `[9, 5, 15, 3, 2, 6]`.
3. **Second comparison**: parent of index `2` is `(2 - 1) / 2 = 0` (key `9`). Since `15 > 9`, swap them $\to$ `[15, 5, 9, 3, 2, 6]`.
4. **Stop**: `15` is now at the root (index `0`).

```mermaid
flowchart TD
  subgraph S11_Start["Insert 15 at index 5: [9, 5, 6, 3, 2, 15]"]
    I0["9"] --> I1["5"]
    I0 --> I2["6"]
    I1 --> I3["3"]
    I1 --> I4["2"]
    I2 --> I5["15"]
  end
  subgraph S11_Step1["Swap 15 and 6: [9, 5, 15, 3, 2, 6]"]
    P0["9"] --> P1["5"]
    P0 --> P2["15"]
    P1 --> P3["3"]
    P1 --> P4["2"]
    P2 --> P5["6"]
  end
  subgraph S11_Done["Swap 15 and 9: [15, 5, 9, 3, 2, 6]"]
    D0["15"] --> D1["5"]
    D0 --> D2["9"]
    D1 --> D3["3"]
    D1 --> D4["2"]
    D2 --> D5["6"]
  end
```

*Reading the diagram*: `15` climbs two parent links (`5 -> 2 -> 0`), performing exactly $2$ swaps—matching the height $h = 2$ of a $6$-node complete binary tree.

### 2.3 Logarithmic height bound and why heaps cannot replace BSTs

In a complete binary tree of $N \ge 1$ nodes, levels $0, 1, \dots, h - 1$ are completely full (holding $1 + 2 + \dots + 2^{h-1} = 2^h - 1$ nodes), and level $h$ holds at least $1$ node and at most $2^h$ nodes. Therefore:

$$
2^h \le N < 2^{h+1} \implies h = \lfloor \log_2 N \rfloor
$$

Both `insert` (trickling up) and `remove_max` (trickling down) walk along at most one root-to-leaf path of length $h$, so each operation makes at most $\lfloor \log_2 N \rfloor$ swaps and $2 \lfloor \log_2 N \rfloor$ comparisons, running in $O(\log_2 N)$ worst-case time.

> [!note] Supplementary — Exact height vs. "approximately log2(N)" (S10)
> Slide 10 describes the worst-case number of swaps as "approximately $\log_2(N)$". More precisely, measuring height as the number of edges on the longest root-to-leaf path gives $h = \lfloor \log_2 N \rfloor$. For $N = 6$, $\lfloor \log_2 6 \rfloor = 2$, which is why inserting `15` into a 5-node heap to reach 6 nodes required at most $2$ swaps.

Why not use a heap for everything a BST does? Because **a heap does not support fast sorted traversal or $O(\log N)$ arbitrary search** (S12):

- **Sorted traversal fails**: an inorder traversal (`left, root, right`) of our final heap `[15, 5, 9, 3, 2, 6]` visits `3, 5, 2, 15, 6, 9`—not sorted at all.
- **Arbitrary search is $O(N)$**: suppose we search for `6` in `[15, 5, 9, 3, 2, 6]`. At root `15`, `6 < 15`, so `6` could live in the left subtree *or* the right subtree. Only when a node's key is already smaller than the target can we prune its subtree; in the worst case, a key smaller than all internal nodes forces inspecting $\Omega(N)$ nodes.

<details>
<summary>Check yourself — What is the maximum number of swaps during one insert into a 1,000-node Max-Heap?</summary>

At most $\lfloor \log_2(1001) \rfloor = 9$ swaps (since $2^9 = 512 \le 1001 < 1024 = 2^{10}$). Even with a thousand items, an insertion climbs at most nine levels.

</details>

## 3. Heapsort: Building a Heap and Sorting In Place

*Theory — S13–S17*

### 3.1 Sequential insertion ($O(N \log N)$) vs. bottom-up heapify ($O(N)$)

**Heapsort** turns an arbitrary array into a sorted array in two phases: first build a Max-Heap from the input array, then repeatedly extract the maximum (S13–S14). There are two ways to build that initial Max-Heap:

1. **Top-down sequential insertion** (S13): start with an empty heap and call `insert` (trickle-up) for indices `1 .. N - 1`. Half of all nodes lie on the bottom level and can trickle up $h = \lfloor \log_2 N \rfloor$ steps, giving worst-case work:

$$
\sum_{k=1}^{N} \lfloor \log_2 k \rfloor = \Theta(N \log N)
$$

2. **Bottom-up heapify (Floyd's algorithm)** (S14): view the raw array `[0 .. N - 1]` as a complete binary tree immediately. Every leaf (indices `N / 2 .. N - 1`) is already a trivial 1-node Max-Heap! Iterate backward from the last non-leaf `i = N / 2 - 1` down to `0` and call `trickle_down(i)`.

Why is bottom-up heapify $O(N)$ instead of $O(N \log N)$? Because most nodes are near the bottom and can trickle down very few levels. At height $k$ above the leaves, there are at most $\lceil N / 2^{k+1} \rceil$ nodes, and each moves at most $k$ steps downward:

$$
\sum_{k=0}^{\lfloor \log_2 N \rfloor} \left\lceil \frac{N}{2^{k+1}} \right\rceil \cdot k \le N \sum_{k=0}^{\infty} \frac{k}{2^{k+1}} = N \cdot 1 = O(N)
$$

Since $\sum_{k=0}^{\infty} k / 2^{k+1} = 1$, building a heap bottom-up takes **linear $O(N)$ time**, even though each individual `trickle_down` can take $O(\log N)$ at the root.

### 3.2 Full Heapsort trace on `[6, 3, 5, 9, 2, 10]`

Let us trace **Slides 15–16** on the exact input array `A = [6, 3, 5, 9, 2, 10]` ($N = 6$).

**Phase 1 — Bottom-up heapify (S15–S16):**
The initial complete tree places `6` at root `0`, `3` and `5` at indices `1` and `2`, `9` and `2` under `3`, and `10` as left child of `5`. The last non-leaf is `6 / 2 - 1 = 2`.

- **Step 1 (`i = 2`, key `5`)**: only child is left child `10` (index `5`). Since `10 > 5`, swap `5` and `10` $\to$ `[6, 3, 10, 9, 2, 5]`.
- **Step 2 (`i = 1`, key `3`)**: children are `9` (index `3`) and `2` (index `4`). Larger child is `9 > 3`, swap `3` and `9` $\to$ `[6, 9, 10, 3, 2, 5]`. (Both subtrees below the root are now valid Max-Heaps—this ends Pass 1 on **S15**.)
- **Step 3 (`i = 0`, key `6`)**: children are `9` (index `1`) and `10` (index `2`). Larger child is `10 > 6`, swap `6` and `10` $\to$ `[10, 9, 6, 3, 2, 5]`. Next check `6` at index `2`: its only child `5` satisfies `6 >= 5`, so trickle-down stops (**S16**).

Notice that `[10, 9, 6, 3, 2, 5]` is the exact starting Max-Heap from **S9**!

```mermaid
flowchart TD
  subgraph HS_Init["Input [6, 3, 5, 9, 2, 10]"]
    R0["6"] --> R1["3"]
    R0 --> R2["5"]
    R1 --> R3["9"]
    R1 --> R4["2"]
    R2 --> R5["10"]
  end
  subgraph HS_Pass1["After i=2 and i=1: [6, 9, 10, 3, 2, 5]"]
    P0["6"] --> P1["9"]
    P0 --> P2["10"]
    P1 --> P3["3"]
    P1 --> P4["2"]
    P2 --> P5["5"]
  end
  subgraph HS_Built["After i=0 (Max-Heap): [10, 9, 6, 3, 2, 5]"]
    H0["10"] --> H1["9"]
    H0 --> H2["6"]
    H1 --> H3["3"]
    H1 --> H4["2"]
    H2 --> H5["5"]
  end
```

*Reading the diagram*: bottom-up heapify fixes subtrees from leaves upward. Once `i = 2` and `i = 1` are valid Max-Heaps, a single trickle-down from `i = 0` produces the final Max-Heap in `HS_Built`.

> [!note] Supplementary — Slide 15–16 scope vs. full Heapsort
> Slides 15–16 stop once `[6, 3, 5, 9, 2, 10]` becomes the Max-Heap `[10, 9, 6, 3, 2, 5]`. To finish sorting in ascending order without allocating a second array, Heapsort runs $N - 1$ max-extractions: each step swaps `A[0]` with the last heap element `A[end]`, shrinks the active heap prefix to `[0 .. end - 1]`, and trickles the new root down inside that prefix.

**Phase 2 — Repeated max-extraction (in-place sorting):**

| Step | Swap `A[0]` with `A[end]` | Active heap size | Trickle-down result (`heap \| sorted suffix`) |
| --- | --- | --- | --- |
| Start | — | `6` | `[10, 9, 6, 3, 2, 5]` |
| `end = 5` | Swap `10` and `5` | `5` | `[5, 9, 6, 3, 2 \| 10]` $\to$ `[9, 5, 6, 3, 2 \| 10]` |
| `end = 4` | Swap `9` and `2` | `4` | `[2, 5, 6, 3 \| 9, 10]` $\to$ `[6, 5, 2, 3 \| 9, 10]` |
| `end = 3` | Swap `6` and `3` | `3` | `[3, 5, 2 \| 6, 9, 10]` $\to$ `[5, 3, 2 \| 6, 9, 10]` |
| `end = 2` | Swap `5` and `2` | `2` | `[2, 3 \| 5, 6, 9, 10]` $\to$ `[3, 2 \| 5, 6, 9, 10]` |
| `end = 1` | Swap `3` and `2` | `1` | `[2 \| 3, 5, 6, 9, 10]` |

The sorted output is **`[2, 3, 5, 6, 9, 10]`**, obtained in $O(N) + O(N \log N) = O(N \log N)$ worst-case time and $O(1)$ auxiliary space.

For extra self-practice on the lecture's insertion and deletion drill (**S17**), take the sequence `{30, 50, 70, 10, 20, 60, 15, 25, 85}` and compare building a Max-Heap via sequential `insert` versus bottom-up heapify, then delete the root and an internal node while preserving both invariants.

<details>
<summary>Check yourself — Why does ascending Heapsort build a Max-Heap instead of a Min-Heap?</summary>

When we swap `A[0]` with `A[end]` at the back of the active prefix, the largest element lands directly at its final sorted position at the right end of the array, leaving `A[0 .. end - 1]` contiguous. If we used a Min-Heap in place, `pop_min` would place the *smallest* element at the back (producing descending order) unless we copied values into a separate output array.

</details>

## 4. Graphs ADT and Representations

*Theory — S18–S26*

### 4.1 From trees to graphs: vertices, edges, paths, cycles, connectivity

Trees represent strictly hierarchical parent-child relationships (S18). Many systems—city road networks, prerequisite graphs, peer-to-peer links—are non-hierarchical: a node can have multiple predecessors, multiple paths to the same destination, or loops back to itself.

A **graph** $G = (V, E)$ consists of a finite set of **vertices** (nodes) $V$ and a set of **edges** $E$ connecting pairs of vertices (S19):

- **Undirected vs. directed**: an undirected edge $\{u, v\}$ allows travel in both directions; a directed edge $(u, v)$ (an arc) points strictly from $u$ to $v$.
- **Weighted graph** (S21): each edge carries a numeric weight or label (such as distance or travel cost between cities).
- **Path and simple path** (S19–S20): a **path** is a sequence of edges from one vertex to another. A general path may revisit vertices, whereas a **simple path** repeats no vertex.
- **Cycle** (S20): a path that starts and ends at the same vertex without repeating any other vertex in between.
- **Connected vs. disconnected** (S20–S21): an undirected graph is **connected** if there is a path between every pair of vertices; otherwise it is **disconnected** and splits into two or more **connected components**.
- **Complete graph** (S21): there is an edge between every pair of distinct vertices. A simple undirected complete graph on $N$ vertices has exactly $N(N - 1)/2$ edges (and a simple directed complete graph without self-loops has $N(N - 1)$ edges).

Core **Graph ADT** operations include creating an empty graph, testing emptiness, inserting or deleting vertices and edges, retrieving or replacing vertex data, and testing whether an edge $(u, v)$ exists (S22).

### 4.2 Adjacency matrix vs. adjacency list

How should we store $G = (V, E)$ in memory, with $|V| = V$ vertices and $|E| = E$ edges? Two standard representations trade space and query speed against each other:

1. **Adjacency matrix**: a $V \times V$ Boolean (or weight) table $M$ where $M[u][v] = 1$ (or weight $w$) iff edge $(u, v) \in E$.
2. **Adjacency list** (S23–S26): an array of $V$ lists (or `std::vector`s), where list `adj[u]` stores every vertex $v$ adjacent to $u$ (for an undirected edge $\{u, v\}$, $v$ appears in `adj[u]` and $u$ appears in `adj[v]`).

| Operation or cost | Adjacency Matrix | Adjacency List (S23–S26) |
| --- | --- | --- |
| Memory space | $\Theta(V^2)$ | $\Theta(V + E)$ |
| Check if edge `(u, v)` exists (S25) | $O(1)$ array lookup `M[u][v]` | $O(\deg(u))$ scan of `adj[u]` |
| Iterate all neighbors of `u` (S26) | $\Theta(V)$ scan across row `u` | $\Theta(\deg(u))$ walk of `adj[u]` |
| Full graph traversal (DFS / BFS) | $\Theta(V^2)$ | $\Theta(V + E)$ |
| Best suited for | Dense graphs ($E \approx V^2$) | Sparse graphs ($E \ll V^2$) |

Notice why the lecture highlights adjacency lists on **S25–S26**: testing a single edge `(u, v)` requires scanning `u`'s list, which is slower than $O(1)$ matrix lookup; however, listing *all* neighbors of `u`—exactly what DFS and BFS do at every visited vertex—touches only the edges actually incident to `u`, keeping total traversal linear in $V + E$ for sparse graphs.

<details>
<summary>Check yourself — A road network has 10,000 intersections and 25,000 road segments. Which representation saves orders of magnitude of memory?</summary>

The **adjacency list**. With $V = 10{,}000$, an adjacency matrix needs $V^2 = 10^8$ entries (mostly zeros), whereas an adjacency list stores $V = 10{,}000$ list headers and $2E = 50{,}000$ neighbor entries—roughly $2{,}000\times$ fewer entries—and runs BFS/DFS in $O(V + E)$ instead of $O(V^2)$.

</details>

## 5. Graph Traversal: DFS and BFS

*Theory — S27–S33*

### 5.1 Reachability vs. tree traversal and neighbor ordering

Unlike tree traversal, which starts at the root and visits every node in a single connected hierarchy, **graph traversal** starts at a chosen vertex $s$ and visits every vertex reachable from $s$ (S27). If the graph is disconnected, a traversal from $s$ visits only $s$'s connected component. Even when the graph is connected, cycles mean we must record a `visited` flag for each vertex so we never loop forever.

Because a vertex's neighbors have no canonical left/right position, neither DFS nor BFS dictates a single universal visit sequence unless neighbor lists are ordered (S30). Following the lecture's convention (**S30–S33**), we sort each adjacency list in **alphabetical order** (`a` before `b`, etc.). Crucially, **if DFS and BFS both start at the same vertex $s$, they visit different orders in general, yet always discover the exact same set of reachable vertices** (S28).

Consider the 9-vertex, 11-edge undirected graph from **S31** and **S33**, with vertices $\{a, b, c, d, e, f, g, h, i\}$ and edges $\{a\text{-}b,\ a\text{-}f,\ a\text{-}i,\ b\text{-}c,\ b\text{-}e,\ c\text{-}d,\ c\text{-}e,\ d\text{-}g,\ d\text{-}h,\ e\text{-}g,\ f\text{-}g\}$:

```mermaid
graph LR
  a((a)) --- b((b))
  a --- f((f))
  a --- i((i))
  b --- c((c))
  b --- e((e))
  c --- d((d))
  c --- e
  d --- g((g))
  d --- h((h))
  e --- g
  f --- g
```

*Reading the graph*: edges are undirected; vertex `i` hangs off `a` alone, `h` hangs off `d` alone, and `a-b-c-d-g-f-a` forms an outer cycle with cross-chords `b-e`, `c-e`, and `e-g`. Its sorted adjacency lists are:
`a: [b, f, i]`, `b: [a, c, e]`, `c: [b, d, e]`, `d: [c, g, h]`, `e: [b, c, g]`, `f: [a, g]`, `g: [d, e, f]`, `h: [d]`, `i: [a]`.

### 5.2 Depth-First Search (DFS) on the lecture graph

**Depth-First Search (DFS)** plunges as deep as possible along unvisited edges before backtracking (**S29–S31**). Every time it lands on an unvisited vertex `u`, it marks `u` visited immediately and recurses on the first unvisited neighbor in `adj[u]`, using the call stack (or an explicit **stack** of vertices) to remember where to backtrack when a dead end is reached.

Let us trace recursive DFS from `a` with sorted adjacency lists (**S31**):

| Step | Action / call | Neighbor check at current vertex | Visited order so far |
| --- | --- | --- | --- |
| 1 | Visit `a` | `adj[a] = [b, f, i]` $\to$ go to `b` | `a` |
| 2 | Visit `b` | `adj[b] = [a, c, e]` (`a` visited) $\to$ go to `c` | `a b` |
| 3 | Visit `c` | `adj[c] = [b, d, e]` (`b` visited) $\to$ go to `d` | `a b c` |
| 4 | Visit `d` | `adj[d] = [c, g, h]` (`c` visited) $\to$ go to `g` | `a b c d` |
| 5 | Visit `g` | `adj[g] = [d, e, f]` (`d` visited) $\to$ go to `e` | `a b c d g` |
| 6 | Visit `e` | `adj[e] = [b, c, g]` (all visited!) $\to$ backtrack to `g` | `a b c d g e` |
| 7 | Resume `g` | Next in `adj[g]` is `f` $\to$ go to `f` | `a b c d g e` |
| 8 | Visit `f` | `adj[f] = [a, g]` (all visited!) $\to$ backtrack to `g`, then `d` | `a b c d g e f` |
| 9 | Resume `d` | Next in `adj[d]` is `h` $\to$ go to `h` | `a b c d g e f` |
| 10 | Visit `h` | `adj[h] = [d]` (visited) $\to$ backtrack `h -> d -> c -> b -> a` | `a b c d g e f h` |
| 11 | Resume `a` | `f` is already visited; next is `i` $\to$ visit `i` (`adj[i] = [a]`) | **`a b c d g e f h i`** |

Notice how `f` was originally a direct neighbor of `a`, yet DFS reached `f` much earlier via the deep path `a -> b -> c -> d -> g -> f`! When DFS eventually unwound all the way back to `a`, `f` was already marked visited, so `a` skipped `f` and went straight to `i`. The result **`a b c d g e f h i`** matches **S31** character for character.

> [!note] Supplementary — Recursive DFS vs. naive iterative stack order
> If you write an iterative loop that pops `u` and pushes `adj[u]` in forward alphabetical order (`b`, then `f`, then `i`), `i` sits on top of the stack and pops *first*, yielding `a i f g e c b d h`—still a valid DFS, but not the S31 order. To reproduce recursive sorted DFS (`a b c d g e f h i`) with an explicit `std::stack`, push unvisited neighbors in **reverse** sorted order (`i`, then `f`, then `b`), so `b` sits on top and is popped next.

### 5.3 Breadth-First Search (BFS) on the lecture graph

**Breadth-First Search (BFS)** follows a *first visited, first explored* policy (**S32–S33**): it visits every neighbor at distance $1$ from `a` before exploring any vertex at distance $2$, then distance $3$, and so on. Because FIFO order explores older discoveries first, BFS uses a **queue**.

Crucial invariant: **mark a vertex `visited` at the moment you enqueue it**, never when you dequeue it. Otherwise the same vertex can be pushed into the queue multiple times by different neighbors on the same level.

Let us trace BFS from `a` on the exact same graph (**S33**):

| Step | Popped vertex | Unvisited neighbors enqueued (sorted) | Queue after step (front $\to$ back) | Visited order so far |
| --- | --- | --- | --- | --- |
| Init | — | Enqueue `a` (dist 0) | `[a]` | — |
| 1 | `a` | `b, f, i` (dist 1) | `[b, f, i]` | `a` |
| 2 | `b` | `c, e` (dist 2; `a` already visited) | `[f, i, c, e]` | `a b` |
| 3 | `f` | `g` (dist 2; `a` already visited) | `[i, c, e, g]` | `a b f` |
| 4 | `i` | none (`a` visited) | `[c, e, g]` | `a b f i` |
| 5 | `c` | `d` (dist 3; `b, e` already visited) | `[e, g, d]` | `a b f i c` |
| 6 | `e` | none (`b, c, g` visited) | `[g, d]` | `a b f i c e` |
| 7 | `g` | none (`d, e, f` visited) | `[d]` | `a b f i c e g` |
| 8 | `d` | `h` (dist 4; `c, g` visited) | `[h]` | `a b f i c e g d` |
| 9 | `h` | none (`d` visited) | `[]` | **`a b f i c e g d h`** |

The traversal **`a b f i c e g d h`** matches **S33** character for character, discovering vertices strictly by hop distance from `a`:
- Distance 0: `a`
- Distance 1: `b, f, i`
- Distance 2: `c, e, g`
- Distance 3: `d`
- Distance 4: `h`

And notice the fundamental theorem from **S28**: DFS visited `{a, b, c, d, g, e, f, h, i}` and BFS visited `{a, b, f, i, c, e, g, d, h}`—two different sequences, **the exact same 9-vertex connected component**! Both algorithms run in $\Theta(V + E)$ time using adjacency lists because each vertex enters the stack/queue at most once ($\Theta(V)$) and each undirected edge is inspected twice, once from each endpoint ($\Theta(E)$).

<details>
<summary>Check yourself — What is the shortest hop distance from a to g, and which path in our BFS trace achieves it?</summary>

Hop distance **2**, via `a -> f -> g` (discovered when popping `f` at distance 1). Note that `a -> b -> e -> g` has length 3, so BFS finds the shorter 2-hop path automatically before `e` is ever popped.

</details>

## 6. Practice — Complete C++17 Implementation and Verification

*Practice — verified C++17 implementation reproducing S9, S11, S15–S16, S31, and S33*

Before running the code below, predict the six lines it prints: the heapified state of `[6, 3, 5, 9, 2, 10]`, the state after `pop_max()` and `insert(15)`, the final `heapsort` array, and the DFS (recursive and iterative stack) and BFS sequences from `'a'` on the lecture graph.

This self-contained C++17 program compiles cleanly with `-std=c++17 -Wall -Wextra -fsanitize=address,undefined` and verifies every hand trace above:

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <stdexcept>
#include <vector>

class MaxHeap {
public:
  MaxHeap() = default;

  explicit MaxHeap(std::vector<int> values) : data_(std::move(values)) {
    // Floyd's O(N) bottom-up heapify from the last non-leaf down to root 0.
    for (int i = static_cast<int>(data_.size()) / 2 - 1; i >= 0; --i) {
      trickle_down(static_cast<std::size_t>(i), data_.size());
    }
  }

  bool empty() const { return data_.empty(); }
  std::size_t size() const { return data_.size(); }

  int peek_max() const {
    if (data_.empty()) throw std::runtime_error("heap is empty");
    return data_[0];
  }

  void insert(int value) {
    data_.push_back(value);
    trickle_up(data_.size() - 1);
  }

  int pop_max() {
    if (data_.empty()) throw std::runtime_error("heap is empty");
    int max_val = data_[0];
    data_[0] = data_.back();
    data_.pop_back();
    if (!data_.empty()) {
      trickle_down(0, data_.size());
    }
    return max_val;
  }

  const std::vector<int>& raw() const { return data_; }

  static void heapsort(std::vector<int>& arr) {
    const std::size_t n = arr.size();
    if (n < 2) return;
    // Phase 1: build max-heap in place in O(N).
    for (int i = static_cast<int>(n) / 2 - 1; i >= 0; --i) {
      trickle_down_vec(arr, static_cast<std::size_t>(i), n);
    }
    // Phase 2: repeatedly move current max to the end and restore heap on [0, end).
    for (std::size_t end = n - 1; end > 0; --end) {
      std::swap(arr[0], arr[end]);
      trickle_down_vec(arr, 0, end);
    }
  }

private:
  std::vector<int> data_;

  void trickle_up(std::size_t idx) {
    while (idx > 0) {
      std::size_t parent = (idx - 1) / 2;
      if (data_[idx] <= data_[parent]) break;
      std::swap(data_[idx], data_[parent]);
      idx = parent;
    }
  }

  void trickle_down(std::size_t idx, std::size_t heap_size) {
    trickle_down_vec(data_, idx, heap_size);
  }

  static void trickle_down_vec(std::vector<int>& arr, std::size_t idx, std::size_t heap_size) {
    while (true) {
      std::size_t left = 2 * idx + 1;
      std::size_t right = 2 * idx + 2;
      std::size_t largest = idx;
      if (left < heap_size && arr[left] > arr[largest]) largest = left;
      if (right < heap_size && arr[right] > arr[largest]) largest = right;
      if (largest == idx) break;
      std::swap(arr[idx], arr[largest]);
      idx = largest;
    }
  }
};

void print_vec(const char* label, const std::vector<int>& v) {
  std::cout << label << "[";
  for (std::size_t i = 0; i < v.size(); ++i) {
    if (i > 0) std::cout << ", ";
    std::cout << v[i];
  }
  std::cout << "]\n";
}

void dfs_recursive(int u, const std::vector<std::vector<int>>& adj,
                   std::vector<bool>& visited, std::vector<char>& order) {
  visited[u] = true;
  order.push_back(static_cast<char>('a' + u));
  for (int v : adj[u]) {
    if (!visited[v]) {
      dfs_recursive(v, adj, visited, order);
    }
  }
}

std::vector<char> dfs_iterative(int start, const std::vector<std::vector<int>>& adj) {
  std::vector<bool> visited(adj.size(), false);
  std::vector<char> order;
  std::stack<int> st;
  st.push(start);
  while (!st.empty()) {
    int u = st.top();
    st.pop();
    if (visited[u]) continue;
    visited[u] = true;
    order.push_back(static_cast<char>('a' + u));
    // Push neighbors in reverse sorted order so the smallest unvisited pops first.
    for (auto it = adj[u].rbegin(); it != adj[u].rend(); ++it) {
      if (!visited[*it]) st.push(*it);
    }
  }
  return order;
}

std::vector<char> bfs(int start, const std::vector<std::vector<int>>& adj) {
  std::vector<bool> visited(adj.size(), false);
  std::vector<char> order;
  std::queue<int> q;
  visited[start] = true;
  q.push(start);
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    order.push_back(static_cast<char>('a' + u));
    for (int v : adj[u]) {
      if (!visited[v]) {
        visited[v] = true;
        q.push(v);
      }
    }
  }
  return order;
}

void print_chars(const char* label, const std::vector<char>& seq) {
  std::cout << label;
  for (std::size_t i = 0; i < seq.size(); ++i) {
    if (i > 0) std::cout << ' ';
    std::cout << seq[i];
  }
  std::cout << '\n';
}

int main() {
  // 1. Heapify + delete + insert trace (S9, S11, S15-S16)
  MaxHeap heap({6, 3, 5, 9, 2, 10});
  print_vec("Heapified [6, 3, 5, 9, 2, 10]: ", heap.raw());

  int removed = heap.pop_max();
  std::cout << "pop_max() -> " << removed << '\n';
  print_vec("After pop_max: ", heap.raw());

  heap.insert(15);
  print_vec("After insert(15): ", heap.raw());

  // 2. In-place Heapsort
  std::vector<int> data = {6, 3, 5, 9, 2, 10};
  MaxHeap::heapsort(data);
  print_vec("Heapsort result: ", data);

  // 3. Graph traversal on S31/S33 undirected graph {a..i}
  const int n = 9; // a=0 .. i=8
  std::vector<std::vector<int>> adj(n);
  auto add_edge = [&](char u, char v) {
    adj[u - 'a'].push_back(v - 'a');
    adj[v - 'a'].push_back(u - 'a');
  };
  add_edge('a', 'b');
  add_edge('a', 'f');
  add_edge('a', 'i');
  add_edge('b', 'c');
  add_edge('b', 'e');
  add_edge('c', 'd');
  add_edge('c', 'e');
  add_edge('d', 'g');
  add_edge('d', 'h');
  add_edge('e', 'g');
  add_edge('f', 'g');
  for (auto& neighbors : adj) {
    std::sort(neighbors.begin(), neighbors.end());
  }

  std::vector<bool> vis(n, false);
  std::vector<char> dfs_rec_order;
  dfs_recursive(0, adj, vis, dfs_rec_order);
  print_chars("DFS (recursive) from a: ", dfs_rec_order);
  print_chars("DFS (stack)     from a: ", dfs_iterative(0, adj));
  print_chars("BFS (queue)     from a: ", bfs(0, adj));
  return 0;
}

/* Verified stdout (compiled with g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Heapified [6, 3, 5, 9, 2, 10]: [10, 9, 6, 3, 2, 5]
pop_max() -> 10
After pop_max: [9, 5, 6, 3, 2]
After insert(15): [15, 5, 9, 3, 2, 6]
Heapsort result: [2, 3, 5, 6, 9, 10]
DFS (recursive) from a: a b c d g e f h i
DFS (stack)     from a: a b c d g e f h i
BFS (queue)     from a: a b f i c e g d h
*/
```

Every output line matches the hand derivations from Sections 2, 3, and 5 with zero compiler warnings and zero AddressSanitizer or UndefinedBehaviorSanitizer findings.

## Common misconceptions and important distinctions

- **Heap vs. Binary Search Tree** — A BST requires `left < root < right` globally, allowing $O(\log N)$ arbitrary lookup and sorted inorder traversal; a Max-Heap only requires `parent >= child` locally, giving $O(1)$ peek-max and $O(\log_2 N)$ insert/extract-max, while arbitrary lookup takes $O(N)$ and inorder traversal is unsorted.
- **Swapping with either child during `trickle_down`** — Swapping with a child larger than the root is *not* enough if the *other* child is even larger; always pick `max(left, right)` so the promoted node dominates both subtrees.
- **Assuming build-heap is $\Theta(N \log N)$** — Calling `insert` $N$ times takes $\Theta(N \log N)$, whereas Floyd's bottom-up `trickle_down` from `N / 2 - 1` down to `0` takes $\Theta(N)$ because most nodes sit near the leaves.
- **Marking BFS vertices visited on dequeue instead of enqueue** — Deferring `visited[v] = true` until `v` is popped lets multiple neighbors enqueue `v` simultaneously, duplicating work and potentially blowing up queue size.
- **Assuming DFS/BFS visit the entire graph** — Unlike tree traversal from a root, graph traversal from `s` visits only `s`'s **connected component**; disconnected graphs require an outer loop over all vertices `0 .. V - 1` to visit every component.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How does a Max-Heap store a complete tree in an array? | Level-order indexing: `left = 2i + 1`, `right = 2i + 2`, `parent = (i - 1) / 2` (0-based) | Whenever the complete binary tree invariant holds |
| How do `insert` and `pop_max` keep $O(\log_2 N)$ time? | `insert` appends at the end and trickles up; `pop_max` moves the last node to root and trickles down via the larger child | Height is $h = \lfloor \log_2 N \rfloor$ for all $N \ge 1$ |
| Why is bottom-up `build_heap` $O(N)$ while Heapsort is $O(N \log N)$? | Bottom-up heapify sums $\sum k / 2^{k+1} = O(N)$; extracting the max $N - 1$ times costs $O(N \log N)$ | In-place sorting with $O(1)$ extra space (not stable) |
| When should you choose an adjacency list over a matrix? | Adjacency list uses $\Theta(V + E)$ space and traverses in $\Theta(V + E)$ time | Sparse graphs ($E \ll V^2$); matrices suit $O(1)$ edge queries on dense graphs |
| How do DFS and BFS differ on the same connected component? | DFS uses recursion/stack (depth-first); BFS uses a queue (level-by-level, shortest hop count) | Both visit the exact same reachable vertex set from start vertex `s` |

## Key terms

| Term | Meaning |
| --- | --- |
| Priority Queue | Abstract Data Type where `remove` always returns the highest-priority item rather than the oldest item |
| Complete binary tree | Binary tree with every level full except possibly the last, which is filled strictly from left to right |
| Max-Heap / Min-Heap | Complete binary tree where every node is $\ge$ (Max) or $\le$ (Min) both of its children |
| Trickle-up / Trickle-down | Restoring heap order by swapping upward toward the root (`insert`) or downward with the larger child (`pop_max`, `heapify`) |
| Floyd's bottom-up heapify | Building a heap in $O(N)$ by calling trickle-down backward from `N / 2 - 1` to `0` |
| Simple path & Cycle | A path with no repeated vertices; a cycle starts and ends at the same vertex with no other repeats |
| Connected / Complete graph | Connected: every pair of vertices has a path; Complete: every pair has a direct edge ($N(N-1)/2$ undirected edges) |
| Adjacency list / matrix | Representations storing only actual neighbors per vertex ($\Theta(V + E)$) vs. a full $V \times V$ table ($\Theta(V^2)$) |
| Depth-First Search (DFS) | Graph traversal exploring as deep as possible via a call stack or explicit stack before backtracking |
| Breadth-First Search (BFS) | Graph traversal exploring vertices in order of hop distance from the source via a FIFO queue |

## Review questions

1. Explain the two invariants every binary Max-Heap must maintain, and show why an arbitrary key lookup still takes $O(N)$ worst-case time.
2. Convert the 0-based index formulas `left = 2i + 1`, `right = 2i + 2`, and `parent = (i - 1) / 2` to 1-based indexing (`root = 1`) and verify both sets on the node holding `9` in `[10, 9, 6, 3, 2, 5]`.
3. Trace `pop_max()` followed by `insert(12)` on the Max-Heap `[15, 5, 9, 3, 2, 6]`, writing the array after each swap.
4. Show the array states after every `trickle_down` step when running Floyd's bottom-up heapify on `[4, 1, 8, 7, 9, 3, 10]`.
5. Why does calling `insert` $N$ times to build a heap take $\Theta(N \log N)$ worst-case time while bottom-up heapify takes $O(N)$?
6. Suppose `pop_max()` replaces `arr[0]` with `arr[N - 1]` and in `trickle_down` swaps `arr[idx]` with `arr[left]` whenever `arr[left] > arr[idx]` without checking `arr[right]`. Construct a small 3-node counterexample where this bug breaks the Max-Heap invariant.
7. An undirected simple graph has $12$ vertices. What is the maximum number of edges it can have, and how many vertices/edges appear in its adjacency matrix versus its adjacency list?
8. Using the lecture graph on `{a..i}`, suppose we delete edge `{b, c}` and add edge `{i, h}`. Give the new sorted DFS traversal and BFS traversal starting from `a`.
9. In `dfs_iterative`, a student writes `for (int v : adj[u])` instead of reverse iteration `adj[u].rbegin() .. adj[u].rend()`, while keeping `adj` sorted alphabetically. What order does it produce on the original lecture graph from `a`, and is that still a valid DFS?
10. You are building a turn-based strategy game on a $500 \times 500$ square grid where each cell connects only to its $4$ orthogonal neighbors (except blocked walls). Should you use BFS or DFS to compute the fewest moves from a unit to a target tile, and would you store the graph explicitly as an adjacency matrix or implicitly/as adjacency lists?

<details>
<summary>Supplementary — suggested answers (1–10)</summary>

1. **Invariants & lookup**: (1) Complete binary tree (all levels packed left-to-right); (2) Heap order ($\text{parent} \ge \text{child}$). Because sibling subtrees have no left-vs-right ordering, any target key smaller than the root could lie in either or both subtrees, forcing $O(N)$ inspection in the worst case.
2. **1-based formulas**: `left = 2i`, `right = 2i + 1`, `parent = i / 2`. Node `9` is at 0-based `i = 1` (`left = 3` (`3`), `right = 4` (`2`), `parent = 0` (`10`)) and 1-based `i = 2` (`left = 4` (`3`), `right = 5` (`2`), `parent = 1` (`10`)).
3. **Trace on `[15, 5, 9, 3, 2, 6]`**: `pop_max()` removes `15`, moves `6` to root $\to$ `[6, 5, 9, 3, 2]`, swaps `6` with larger child `9` $\to$ `[9, 5, 6, 3, 2]`. Next `insert(12)` appends at index `5` $\to$ `[9, 5, 6, 3, 2, 12]`, swaps `12` with parent `6` $\to$ `[9, 5, 12, 3, 2, 6]`, swaps `12` with parent `9` $\to$ `[12, 5, 9, 3, 2, 6]`.
4. **Bottom-up heapify on `[4, 1, 8, 7, 9, 3, 10]`**: Last non-leaf is `7/2 - 1 = 2`. `i = 2` (`8` vs `3, 10`): swap `8` and `10` $\to$ `[4, 1, 10, 7, 9, 3, 8]`. `i = 1` (`1` vs `7, 9`): swap `1` and `9` $\to$ `[4, 9, 10, 7, 1, 3, 8]`. `i = 0` (`4` vs `9, 10`): swap `4` and `10` $\to$ `[10, 9, 4, 7, 1, 3, 8]`, then swap `4` with `8` $\to$ `[10, 9, 8, 7, 1, 3, 4]`.
5. **Build-heap cost**: Sequential insertion trickles *up*, so the $N/2$ leaves at the bottom travel up to $\lfloor \log_2 N \rfloor$ levels each ($\Theta(N \log N)$). Bottom-up heapify trickles *down*, so the $N/2$ leaves travel $0$ steps, $N/4$ nodes travel $\le 1$ step, giving $\le N \sum_{k \ge 0} k / 2^{k+1} = O(N)$.
6. **Buggy `trickle_down` counterexample**: Heap `[10, 5, 9]` after removing `10` and moving `1` (say from `[10, 5, 9, 1]`): root becomes `1` with `left = 5`, `right = 9` (`[1, 5, 9]`). Swapping `1` with `left = 5` produces `[5, 1, 9]`, violating heap order because parent `5 < right child 9`.
7. **Complete graph on 12 vertices**: Maximum edges $= 12 \times 11 / 2 = 66$. An adjacency matrix stores $12 \times 12 = 144$ cells regardless of $E$; an adjacency list stores $12$ lists with $2 \times 66 = 132$ neighbor nodes total (or $2E$ for any $E$).
8. **Modified graph (`-{b, c}`, `+{i, h}`)**: New adjacency lists change `b: [a, e]`, `c: [d, e]`, `h: [d, i]`, `i: [a, h]`. Recursive sorted DFS from `a`: `a -> b -> e -> c -> d -> g -> f` (backtrack to `d`) `-> h -> i` $\to$ **`a b e c d g f h i`**. BFS from `a`: dist 0: `a`; dist 1: `b, f, i`; dist 2: `e` (from `b`), `g` (from `f`), `h` (from `i`); dist 3: `c` (from `e`), `d` (from `g`) $\to$ **`a b f i e g h c d`**.
9. **Forward push stack DFS**: Pop `a`, push `b, f, i` $\to$ pop `i` (push nothing), pop `f`, push `g` $\to$ pop `g`, push `d, e` $\to$ pop `e`, push `b, c` $\to$ pop `c`, push `b, d` $\to$ pop `d`, push `h` $\to$ pop `h` $\to$ pop `b` $\to$ **`a i f g e c d h b`**. Yes, it is still a valid DFS (it follows every path to a dead end before backtracking), just visiting neighbors right-to-left instead of left-to-right.
10. **Grid pathfinding**: Use **BFS** because every move costs 1 step, so BFS guarantees the shortest move count upon first reaching the target (DFS might return a long winding path). Avoid an adjacency matrix ($250{,}000^2 = 6.25 \times 10^{10}$ entries!); instead use an **implicit grid graph** (computing the 4 orthogonal neighbors `(r ± 1, c)` and `(r, c ± 1)` on the fly) or an adjacency list ($\le 4V = 10^6$ edges).

</details>

## References

- **dbtien** — *Data Structures: Heaps, Heapsort & Graph Traversal*, local lecture, slides 1–33.

[[Library/data-structures-and-algorithms/balanced-search-trees|Previous · Balanced Search Trees]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Next · Spanning Trees, Euler, and Hamilton]]
