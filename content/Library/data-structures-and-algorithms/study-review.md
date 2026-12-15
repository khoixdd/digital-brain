---
title: "Data Structures & Algorithms — Study Review"
note_id: data-structures-and-algorithms-study-review
lang: en
type: article
description: "Choose and trace the right structure or algorithm across hashing, balanced trees, heaps, graphs, and sorting."
subject: data-structures-and-algorithms
order: 99
tags: [data-structures, algorithms, study-review]
sources:
  - "dbtien — Data Structures (local lecture series, Topics 1–10; see individual lessons for slide ranges)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

> [!info] How to use this review
> Try predicting each answer before expanding `<details>` or reading the worked trace. This page connects the invariants across all ten lessons rather than repeating isolated code syntax.

## Integrative Scenario: Routing, Indexing, and Ranking a Delivery Fleet

Suppose a regional logistics hub processes three workloads on the same set of delivery records and road segments:

1. **Parcel lookup by tracking ID:** Millions of scanned parcels must support $O(1)$ expected lookup, insertion, and deletion by integer tracking key, without needing sorted range scans.
2. **Dispatch queue & scheduled time windows:** Active jobs wait for pickup priority (highest urgency first), while historical manifests need ordered key ranges even under sorted arrival streams.
3. **Regional cable & delivery routing:** Hubs `0..5` form a weighted undirected road graph where the company wants both (a) minimum total wiring cost connecting all hubs and (b) the shortest path from hub `0` to every delivery depot under non-negative travel times, then finally sorts the day's `6`-item delay log `[38, 16, 27, 39, 12, 27]`.

### 1. Which structure indexes tracking IDs vs ordered manifests?

For exact-key parcel lookup, a **Hash Table** (with prime modulus $M$ and separate chaining or double hashing) gives $O(1)$ expected access, whereas a sorted linear array costs $O(N)$ shifts on insertion and an unsorted LLL costs $O(N)$ search. If historical manifests must preserve key order *and* remain $O(\log N)$ even when IDs arrive sequentially (`10, 20, 30, ...`), a plain BST degenerates to height $N$, so a self-balancing search tree (**AVL**, **2-3 / 2-3-4**, **Red-Black**, or **B-Tree** for disk blocks) is required.

### 2. Why use a Max-Heap for live dispatch instead of a balanced BST?

A **Max-Heap** stored in a contiguous array guarantees the root is always the highest-priority job in $O(1)$ peek and $O(\log N)$ push/pop without storing child pointers or running tree rotations. However, if operators also ask for arbitrary median/sorted traversal across active jobs, a heap fails because heap order only constrains parent-child pairs, not left-vs-right siblings.

### 3. Does the Minimum Spanning Tree contain the Shortest Path Tree?

Not necessarily. A **Minimum Spanning Tree** (Prim or Kruskal) minimizes the *sum of all chosen edge weights* across the whole graph, whereas **Dijkstra's algorithm** minimizes the *cumulative distance from a single source* `0` to each vertex. For instance, if `(0, 1) = 4`, `(1, 2) = 4`, and `(0, 2) = 5`, the MST picks `(0, 1)` and `(1, 2)`? No—wait: `(0, 1)=4` and `(0, 2)=5` cost `9`, whereas if `(0, 1)=2`, `(1, 2)=2`, `(0, 2)=5`, then both MST and shortest path use `0 -> 1 -> 2`; by contrast, if `(0, 1)=4`, `(1, 2)=2`, `(0, 2)=5`, the MST keeps `(1, 2)=2` + `(0, 1)=4` (total `6`), while Dijkstra from `0` picks `0 -> 2` directly (`5 < 6`).

### 4. Which $O(N \log N)$ sort guarantees $O(N \log N)$ without extra array space?

On arrays, **Mergesort** guarantees $\Theta(N \log_2 N)$ comparisons across *every* initial permutation (`[38, 16, 27, 39, 12, 27] -> [12, 16, 27, 27, 38, 39]`) at the cost of an $O(N)$ temporary buffer (whereas on a singly linked list it merges in $O(1)$ auxiliary heap space by relinking nodes). **Quicksort** runs in-place in $O(\log N)$ average stack space, but degrades to $O(N^2)$ when poor pivot choice encounters sorted or reverse-sorted runs; **Heapsort** guarantees $O(N \log N)$ worst-case in $O(1)$ extra space when strict worst-case memory and time bounds both matter.

## Complexity & Invariant Cheat Sheet

| Structure / Algorithm | Search / Access | Insert | Delete | Key Invariant / Constraint |
| --- | --- | --- | --- | --- |
| Hash Table (Chaining) | $O(1)$ avg / $O(N)$ worst | $O(1)$ head | $O(1)$ avg | Prime $M$, keep load factor $\alpha = N/M$ bounded |
| Hash Table (Double Hash) | $O(1)$ avg / $O(N)$ worst | $O(1)$ avg | Lazy tombstone | $h_2(k) \ne 0$, table not full ($\alpha < 1$) |
| Unbalanced BST | $O(\log N)$ avg / $O(N)$ | $O(\log N)$ avg / $O(N)$ | $O(\log N)$ avg / $O(N)$ | `left < key < right`; sorted inserts skew to chain |
| AVL Tree | $O(\log N)$ worst | $O(\log N)$ worst | $O(\log N)$ worst | $|H_L - H_R| \le 1$ at every node |
| 2-3 / 2-3-4 / Red-Black | $O(\log N)$ worst | $O(\log N)$ worst | $O(\log N)$ worst | Uniform black-height / leaf depth |
| B-Tree (degree $m$) | $O(\log_m N)$ disk reads | $O(\log_m N)$ | $O(\log_m N)$ | Non-root node holds $\lfloor m/2 \rfloor$ to $m-1$ keys |
| Binary Max-Heap | $O(1)$ max only | $O(\log N)$ | $O(\log N)$ pop max | Complete binary tree + `parent >= child` |
| DFS / BFS | $O(V + E)$ (adj list) | — | — | Same reachable component, different order |
| Prim / Kruskal (MST) | $O(E \log V)$ | — | — | Connected undirected weighted graph, $V-1$ edges |
| Dijkstra | $O((V + E)\log V)$ | — | — | Non-negative edge weights required |
| Insertion / Shell ($5,3,1$) | Best $O(N)$ / Worst $O(N^2)$ | — | — | Shell gaps must not share powers of $2$ |
| LSD Radix Sort | $O(d(N + b))$ | — | — | Stability per digit pass is mandatory |
| Mergesort / Quicksort | $\Theta(N \log N)$ / Avg $O(N \log N)$ | — | — | Merge uses $O(N)$ array space; Quick worst $O(N^2)$ |

## Easily Confused Pairs

| Pair | Shared Idea | Key Distinction |
| --- | --- | --- |
| **Full vs Complete Binary Tree** | Rigidly shaped binary trees | **Full** has *every* leaf at level $h$ and 2 children at levels $< h$; **Complete** fills levels $1..h-1$ and fills level $h$ strictly **left-to-right**. |
| **Euler Circuit vs Hamilton Cycle** | Closed graph traversal | **Euler** visits every **edge** once (even degrees, $O(V+E)$ check); **Hamilton** visits every **vertex** once (NP-hard, no simple degree equality). |
| **Separate Chaining vs Linear Probing** | Hash collision resolution | **Chaining** stores colliding keys in external bucket lists; **Linear probing** places them in the next open array slot, causing primary clustering and requiring tombstones on deletion. |
| **2-3 Tree vs 2-3-4 Tree Insertion** | Multi-way leaf alignment | **2-3** inserts first and splits overflowing nodes **bottom-up**; **2-3-4** proactively splits full 4-nodes **top-down** on the way down. |
| **DFS vs BFS** | Visit all reachable vertices | **DFS** uses a stack/recursion and plunges deep before backtracking; **BFS** uses a FIFO queue and finds minimum hop count in unweighted graphs. |

## One Transfer Problem per Lesson

Assume each scenario starts cleanly from its stated setup. Predict your answer before expanding.

[[Library/data-structures-and-algorithms/table-adt-and-hashing|Lesson 1 — Table ADT and Hashing]]

<details>
<summary>If you delete a key from an open-addressed hash table by writing EMPTY instead of a tombstone sentinel, what breaks?</summary>

Subsequent lookups for keys that collided with the deleted key and probed past its slot will stop early at `EMPTY` and falsely report "not found", even though the target key still resides farther along the probe sequence.

</details>

[[Library/data-structures-and-algorithms/recursion-and-recursive-lists|Lesson 2 — Recursion and Recursive Linked Lists]]

<details>
<summary>In recursive linked-list deletion, why must the pointer parameter be passed by reference (<code>Node*& head</code>) rather than by value?</summary>

When the node to remove is matched, assigning <code>head = nextNode</code> must update the caller's pointer (either the outer `root` pointer or the preceding node's `next` link). Passing `Node*` by value only modifies a local copy and leaves the list dangling after `delete`.

</details>

[[Library/data-structures-and-algorithms/trees-and-binary-search-trees|Lesson 3 — Trees and Binary Search Trees]]

<details>
<summary>Suppose you insert keys in sorted ascending order into a standard BST and traverse it inorder vs preorder. What happens to tree height and traversal cost?</summary>

Every new key becomes a right child, creating a skewed chain of node-count height $N$ ($O(N)$ per lookup). Inorder still visits keys in sorted order, matching preorder because left subtrees are all empty, and every operation degrades from logarithmic to linear.

</details>

[[Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Lesson 4 — BST Operations and 2-3 Trees]]

<details>
<summary>Why can a deleted BST node's inorder successor never have two children?</summary>

By definition, the inorder successor is the leftmost node of the deleted node's right subtree. Since it is leftmost, its `left` pointer must be `nullptr`; therefore it has at most one child (a right child), making physical removal simple (`0` or `1` child).

</details>

[[Library/data-structures-and-algorithms/balanced-search-trees|Lesson 5 — Balanced Search Trees]]

<details>
<summary>Inserting <code>10, 20, 30</code> into an empty AVL tree triggers a rotation, whereas inserting <code>10, 30, 20</code> triggers a different one. Which rotation fixes each?</summary>

`10, 20, 30` forms a right-right (`RR`) imbalance at `10`, fixed by a **single left rotation** around `10` (making `20` the root). `10, 30, 20` forms a right-left (`RL`) zig-zag (`10 -> right 30 -> left 20`), fixed by a **double rotation** (right rotation at `30`, then left rotation at `10`, again promoting `20`).

</details>

[[Library/data-structures-and-algorithms/heaps-and-graph-traversal|Lesson 6 — Heaps, Priority Queues, and Graph Traversal]]

<details>
<summary>Can an arbitrary Max-Heap return the smallest element or check membership of key <code>42</code> in $O(\log N)$ time?</summary>

No. The heap invariant only relates parents to children, so the minimum element can sit at *any* leaf ($\lceil N/2 \rceil$ candidates) and searching for `42` cannot prune both subtrees reliably—both require $\Theta(N)$ worst-case inspection.

</details>

[[Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|Lesson 7 — Spanning Trees, MST, Euler, and Hamilton Graphs]]

<details>
<summary>A connected graph has vertex degrees <code>[2, 4, 4, 3, 3]</code>. Can you trace every edge once and return to the start?</summary>

No. An **Euler circuit** returning to the start requires **every** vertex to have even degree. Because vertices with degree `3` form **2** odd-degree vertices, only an open **Euler trail** exists, and it *must* start at one odd vertex and finish at the other.

</details>

[[Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Lesson 8 — Shortest Paths, Planar Graphs, and Bipartite Matching]]

<details>
<summary>Why can a single negative-weight edge break Dijkstra's greedy guarantee even without any negative cycle?</summary>

Dijkstra assumes that once the minimum unvisited vertex `v` is extracted, no later path via other unvisited vertices `w` (`dist[w] >= dist[v]`) can ever shorten `dist[v]`. A negative edge `(w, v)` lets `dist[w] + w(w, v) < dist[v]` happen *after* `v` has already been marked final.

</details>

[[Library/data-structures-and-algorithms/iterative-and-radix-sorting|Lesson 9 — Iterative and Radix Sorting]]

<details>
<summary>Suppose LSD Radix Sort distributes 3-letter codes by column 2, then column 1, then column 0 using unstable buckets (scrambling ties). Will the final output still be sorted?</summary>

No. On pass `0` (most significant letter), keys that tie at column `0` depend on column `1` and `2` staying in the relative order produced by earlier passes. Unstable buckets destroy the ordering already established by less-significant digits.

</details>

[[Library/data-structures-and-algorithms/mergesort-and-quicksort|Lesson 10 — Mergesort and Quicksort]]

<details>
<summary>Why can Mergesort sort a singly linked list in $O(N \log N)$ without allocating an $O(N)$ temporary array, whereas array Mergesort needs one?</summary>

In a linked list, two sorted sublists can be interwoven into sorted order simply by rewiring existing `next` pointers in $O(1)$ heap space (plus $O(\log N)$ recursion stack). In an array, merging in place without overwriting unconsumed elements cannot be done simply in linear time without an auxiliary buffer.

</details>

---

**Navigation:** [[Library/data-structures-and-algorithms/mergesort-and-quicksort|← Previous: Mergesort and Quicksort]] · [[Library/data-structures-and-algorithms/index|Subject Index]]
