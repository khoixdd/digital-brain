---
title: "Lecture 5 — Balanced Search Trees: B-Trees, AVL, 2-3-4 & Red-Black Trees"
note_id: "data-structures-and-algorithms-balanced-search-trees"
lang: en
type: article
description: "How B-Trees, AVL trees, 2-3-4 trees, and Red-Black trees preserve O(log n) height under dynamic insertions and deletions."
subject: "data-structures-and-algorithms"
order: 5
tags: ["data-structures", "algorithms", "balanced-trees", "b-trees", "avl-trees", "red-black-trees"]
sources:
  - "dbtien — Data Structures: Balanced Search Trees — B-Trees, AVL, 2-3-4 & Red-Black Trees (local lecture, slides 1–55)"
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
> - **Source & notation** — This note follows the Week 5 lecture slides (`dbtien — Data Structures: Balanced Search Trees — B-Trees, AVL, 2-3-4 & Red-Black Trees`, slides 1–55). References like **(S17)** cite slide 17, counting the title slide as S1.
> - **Reading order** — Read after [[Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Lecture 4 — BST Operations and 2-3 Trees]], which introduces binary search trees (BSTs) and bottom-up 2-3 tree splitting. Each mechanism is explained in visible prose before the collapsed check answers and worked C++17 code.
> - **Supplementary notes** — Clarifications labeled **Supplementary** reconcile textbook conventions (such as Knuth degree $m$ vs. CLRS minimum degree $t$) and note a label typo in the slide 35 double-rotation sketch. Author review is pending.

> [!abstract] Source & scope
> Covered topics: evaluating 2-3 trees vs. balanced BSTs, why brute-force array rebuilding fails for dynamic workloads, degree-$m$ B-Trees (disk motivation, insertion split trace, inorder traversal, deletion overview), AVL trees (balance factor $\text{BF} = H_R - H_L$, LL/RR/LR/RL rotations, slide 36 traces), top-down 2-3-4 trees, and Red-Black trees as a binary encoding of 2-3-4 trees (MMead diagrams as cited in lecture).

## Why this lecture matters

Suppose you insert the sorted keys `10, 20, 30, 40, 50, 60, 70, 80` into an ordinary binary search tree. Every key goes to the right of the previous one, collapsing the tree into a linked list of height $8$. Searching then takes $O(n)$ steps instead of $O(\log n)$. Conversely, imagine storing millions of index records on disk: even a perfectly balanced binary tree of $10^7$ keys has height $\approx 23$, and if each node visit requires a disk read, $23$ slow I/O trips per lookup is still too expensive.

Balanced search trees solve both problems through two complementary ideas: **widening nodes** so disk-backed trees stay extremely shallow (B-Trees), or **restructuring links locally** via rotations or color flips so in-memory binary trees stay $O(\log n)$ tall without full rebuilds (AVL, 2-3-4, and Red-Black trees).

**Roadmap**

1. Why multi-way trees and rotations outperform brute-force rebuilding (S3–S8, S23–S27).
2. B-Trees of degree $m$: block-I/O motivation, invariants, and tracing a cascading split (S9–S22).
3. AVL trees: height-balance invariants, single and double rotations, and slide traces (S28–S37).
4. 2-3-4 trees and Red-Black trees: single-pass top-down splitting via color flips and rotations (S38–S55).
5. Practice: verified C++17 implementations for degree-5 B-Tree insertion and AVL rotation/invariant checking.

**Prerequisites** — [[Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Lecture 4 — BST Operations and 2-3 Trees]] (BST ordering invariant, inorder traversal, and bottom-up 2-3 splitting) · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]]

## 1. Why multi-way and rotated trees?

*Theory — Slides 3–8, 23–27*

### 1.1 Evaluating 2-3 trees and the binary-vs-multiway trade-off

A 2-3 tree is always perfectly balanced—every leaf sits at the same depth—so searches run in $O(\log n)$ time regardless of insertion order (S3). Even though splitting and merging nodes during updates looks like extra work, mathematical analysis shows that this structural maintenance is asymptotically bounded by the time required to locate the position (S4).

However, a subtle point separates **in-memory** trees from **disk-based** trees (S5–S8):

- A 2-3 tree is *shorter* than a balanced binary search tree, yet **height alone does not make RAM search faster** (S6). Inside a 3-node with two keys, a search may perform up to two comparisons instead of one to choose among three branches, offsetting the smaller height.
- A perfectly balanced BST actually minimizes total CPU comparisons for in-memory table operations (S6), but keeping a plain BST balanced under arbitrary insertions and deletions is tricky. Thus, a 2-3 tree is a **structural compromise**: easy to keep balanced (S7).
- Allowing nodes to hold even more than 3 children would *hurt* in-memory speed because of extra in-node comparisons—**except on external storage** (disk or SSD pages), where reading each node requires an expensive I/O access (S8).

### 1.2 Why brute-force rebuilding falls short

Before turning to rotations, the lecture examines two broad strategies for keeping a binary tree balanced (S23–S27):

1. **Continuous local balancing** — adjust the tree immediately during each insertion or deletion (used by AVL and Red-Black trees) (S24).
2. **Brute-force periodic rebuild** — traverse an unbalanced BST inorder to collect sorted keys into an array `data[]`, then recursively insert the midpoint of each subarray (S25–S26):

$$
\text{mid} = \left\lfloor \frac{\text{first} + \text{last}}{2} \right\rfloor, \quad \text{insert}(\text{data}[\text{mid}]), \quad \text{recurse on } [\text{first}, \text{mid}-1] \text{ and } [\text{mid}+1, \text{last}]
$$

This midpoint recursion produces a minimum-height BST, **but fails as a general dynamic data structure** (S27):

- It requires copying all elements (or pointers to them) into an array before rebuilding, creating fixed-size or reallocation overhead.
- If data arrives directly from a stream rather than an existing BST, you must sort the array first.
- Under frequent insertions and deletions, repeatedly rebuilding the entire tree costs $\Theta(n)$ per rebuild instead of $O(\log n)$ per operation.

<details>
<summary>Check yourself — Why does reducing tree height from 2-way to 3-way nodes NOT automatically speed up search in RAM?</summary>

Inside main memory, every key comparison costs roughly the same. While a 3-way node reduces tree height by a factor of $\log_2 3 \approx 1.585$, branching among 3 children requires up to 2 key comparisons per node instead of 1, so total comparisons stay $O(\log_2 n)$. Multi-way nodes only yield a dramatic win when **node fetches** (such as disk block reads) dominate CPU comparisons.

</details>

## 2. B-Trees: generalizing 2-3 trees for external storage

*Theory — Slides 9–22*

### 2.1 Disk-block motivation and degree-m definition

When a table is stored on external storage (disk), reading a single node transfers an entire page/block into memory (S9–S10). Once that block is in RAM, scanning dozens or hundreds of keys inside the node is orders of magnitude faster than fetching another block from disk. Therefore, external search trees maximize **fanout**—packing as many keys and child pointers as fit in one allocated node—to minimize tree height (S10–S11).

Like BSTs (1 key, 2 children) and 2-3 trees (2 keys, 3 children), an internal B-Tree node with $k$ sorted keys acts as a set of **separators** dividing $k+1$ child subtrees (S12–S13):

- Subtree $C_0$ holds keys $< K_0$.
- Each middle subtree $C_i$ ($1 \le i < k$) holds keys between $K_{i-1}$ and $K_i$.
- Subtree $C_k$ holds keys $\ge K_{k-1}$ (or $> K_{k-1}$ for distinct keys).

Ideally every node would always stay completely full ($m$ children, $m-1$ keys), but maintaining exact fullness under updates is impractical (S14). Instead, a **B-Tree of degree $m$** (Knuth convention, S15–S16) relaxes occupancy to a bounded range while keeping **all leaves at the exact same level**:

| Property | Non-root internal node | Leaf node | Root node (exception) |
| --- | --- | --- | --- |
| Number of keys $k$ | $\lfloor m/2 \rfloor \le k \le m - 1$ | $\lfloor m/2 \rfloor \le k \le m - 1$ | $1 \le k \le m - 1$ |
| Number of children | $k + 1$ (between $\lfloor m/2 \rfloor + 1$ and $m$) | $0$ | $2 \le c \le m$ (or $0$ if root is a leaf) |
| Concrete values for $m = 5$ | $2$ to $4$ keys, $3$ to $5$ children | $2$ to $4$ keys | $1$ to $4$ keys, $2$ to $5$ children |

Notice two key consequences (S16–S17, S22):

1. **A 2-3 tree is a B-Tree of degree $m = 3$**: $\lfloor 3/2 \rfloor = 1$ minimum key ($2$ children) and $3 - 1 = 2$ maximum keys ($3$ children).
2. **Why the root exception exists**: whenever the root overflows and splits, a brand-new root is created containing just **1 promoted key** and **2 children** (S22). Requiring $\lfloor m/2 \rfloor$ keys at the root would make height growth impossible for $m \ge 4$.

> [!note] Supplementary — Knuth degree $m$ vs. CLRS minimum degree $t$
> The lecture uses Knuth's **degree (order) $m$**, where $m$ is the *maximum* number of children per node (S15–S16). For $m = 5$, non-root nodes hold between $\lfloor 5/2 \rfloor = 2$ and $4$ keys. By contrast, *Introduction to Algorithms* (CLRS) defines B-Trees using a **minimum degree $t \ge 2$**, where every non-root node holds between $t - 1$ and $2t - 1$ keys (and between $t$ and $2t$ children), which matches Knuth's convention only for *even* order $m = 2t$. Always check which parameter ($m$ vs. $t$) a textbook or problem statement uses.

### 2.2 Worked trace: inserting 55 into a degree-5 B-Tree

For a degree-5 B-Tree ($m = 5$), every node holds at most $4$ keys ($5$ children), and every non-root node holds at least $\lfloor 5/2 \rfloor = 2$ keys ($3$ children). Slides 17–21 show a three-level tree where the root holds `[20, 30]`, its third child is the full internal node `[35, 48, 60, 68]`, and the middle child between `48` and `60` is the full leaf `[50, 56, 57, 58]`. To make the full 3-level structure concrete and runnable, the diagram below pairs those exact slide nodes with valid degree-5 sibling leaves (`[5, 10]`, `[22, 25]`, `[31, 32]`, `[40, 45]`, `[62, 65]`, `[70, 75]`):

```mermaid
flowchart TD
    R["[20, 30]"] --> L1A["[5, 10]"]
    R --> L1B["[22, 25]"]
    R --> N1["[35, 48, 60, 68]"]
    N1 --> G0["[31, 32]"]
    N1 --> G1["[40, 45]"]
    N1 --> G2["[50, 56, 57, 58]"]
    N1 --> G3["[62, 65]"]
    N1 --> G4["[70, 75]"]
```

*How to read the diagram:* Keys inside brackets sit in the same node; arrows from `[20, 30]` point left-to-right to keys $<20$, $[20,30]$, and $>30$. Similarly, the middle arrow out of `[35, 48, 60, 68]` points to leaf `[50, 56, 57, 58]` whose keys all lie strictly between `48` and `60`.

Now trace **inserting `55`** step by step (S18–S21):

1. **Locate the target leaf (S18)**: At root `[20, 30]`, $55 > 30$, so descend to the 3rd child `[35, 48, 60, 68]`. Because $48 < 55 < 60$, descend to its 3rd child, leaf `[50, 56, 57, 58]`.
2. **Insert and detect leaf overflow (S18)**: Placing `55` in sorted order yields `[50, 55, 56, 57, 58]`—$5$ keys, violating the $m - 1 = 4$ limit.
3. **Split the leaf (S18–S19)**: Promote the middle key **`56`** to the parent. The left leaf keeps the two smaller keys `[50, 55]`, and the new right leaf keeps the two larger keys `[57, 58]`. Both satisfy the minimum of $2$ keys.
4. **Parent overflows with 5 keys and 6 children (S19–S20)**: Inserting `56` into `[35, 48, 60, 68]` creates `[35, 48, 56, 60, 68]`, which now has $5$ keys and $6$ child pointers: `[31, 32]`, `[40, 45]`, `[50, 55]`, `[57, 58]`, `[62, 65]`, `[70, 75]`.
5. **Split the internal node and redistribute children (S20–S21)**: Promote the middle key **`56`** upward. Because this is an *internal* node, we must split its $6$ child pointers cleanly alongside its keys (S20):
   - Left node `[35, 48]` keeps the first $3$ children: `[31, 32]`, `[40, 45]`, `[50, 55]`.
   - Right node `[60, 68]` keeps the last $3$ children: `[57, 58]`, `[62, 65]`, `[70, 75]`.
6. **Root absorbs `56` (S20–S21)**: The root `[20, 30]` becomes `[20, 30, 56]` ($3 \le 4$ keys) with $4$ children: `[5, 10]`, `[22, 25]`, `[35, 48]`, and `[60, 68]`. The split stops without increasing tree height!

```mermaid
flowchart TD
    R["[20, 30, 56]"] --> L1A["[5, 10]"]
    R --> L1B["[22, 25]"]
    R --> N1L["[35, 48]"]
    R --> N1R["[60, 68]"]
    N1L --> G0["[31, 32]"]
    N1L --> G1["[40, 45]"]
    N1L --> G2A["[50, 55]"]
    N1R --> G2B["[57, 58]"]
    N1R --> G3["[62, 65]"]
    N1R --> G4["[70, 75]"]
```

<details>
<summary>Check yourself — What would happen if the root had already contained [10, 20, 30, 40] when 56 was promoted?</summary>

Adding `56` would give the root 5 keys `[10, 20, 30, 40, 56]` and 6 children, overflowing it. Splitting the root promotes `30` into a **brand-new root `[30]`** (1 key, 2 children—valid under the root exception), with `[10, 20]` (3 children) on the left and `[40, 56]` (3 children) on the right, increasing the height of every leaf simultaneously from 3 to 4.

</details>

### 2.3 Inorder traversal and deletion overview

To list all keys in sorted order, a B-Tree uses a direct generalization of **inorder traversal** (S22): for a node with keys $K_0, \dots, K_{k-1}$ and children $C_0, \dots, C_k$, recursively traverse $C_0$, visit $K_0$, traverse $C_1$, visit $K_1$, $\dots$, visit $K_{k-1}$, and finally traverse $C_k$.

Deletion mirrors insertion in reverse (S17):

1. If the target key sits in an internal node, swap it with its inorder predecessor (largest key in its left subtree) or inorder successor (smallest key in its right subtree) so removal always occurs at a **leaf**.
2. If removing the key leaves a non-root node with fewer than $\lfloor m/2 \rfloor$ keys (**underflow**), first try to **borrow (redistribute)** a key from an adjacent sibling that has $> \lfloor m/2 \rfloor$ keys by rotating a separator key through the parent.
3. If neither adjacent sibling can spare a key (both sit at $\lfloor m/2 \rfloor$), **merge** the underflowing node, a sibling, and the separating parent key into one node of $2\lfloor m/2 \rfloor$ keys (which is $\le m - 1$). Merging can propagate upward; if the root drops to $0$ keys, its sole merged child becomes the new root and tree height shrinks by $1$.

## 3. AVL Trees: local height balance via rotations

*Theory — Slides 28–37*

### 3.1 Height invariant and balance factor

Proposed by Adelson-Velskii and Landis (originally called an *admissible tree*, S28), an **AVL tree** keeps a binary search tree balanced *locally* after every update rather than waiting for a global rebuild. Its invariant is simple:

> At every node $u$, the heights of its left and right subtrees differ by at most $1$.

Following the lecture's convention (S29), define the height of a `nullptr` child as $H(\text{null}) = 0$ and a leaf's height as $1$. Then each node's **balance factor** is:

$$
\text{BF}(u) = H(u.\text{right}) - H(u.\text{left}) \in \{-1, 0, +1\}
$$

Under this convention, $\text{BF}(u) > 0$ means node $u$ is **right-heavy**, $\text{BF}(u) < 0$ means **left-heavy**, and $\text{BF}(u) = 0$ means equal subtree heights.

Unlike a 2-3 tree, an AVL tree is **not** required to be *perfectly* balanced (leaves may sit at slightly different depths, S30). Even so, bounding $|\text{BF}| \le 1$ guarantees that a tree of $n$ nodes has height $h < 1.44 \log_2(n + 2)$, keeping search $O(\log n)$—nearly as fast as a minimum-height BST (S30). Furthermore, rebalancing is only triggered when $|\text{BF}|$ reaches $2$; as cited in the lecture (S32), roughly $53\%$ of insertions and $78\%$ of deletions leave all balance factors within $\{-1, 0, +1\}$ and require zero rotations.

### 3.2 Single rotations (LL, RR) and double rotations (LR, RL)

When an insertion pushes some ancestor to $\text{BF} = \pm 2$, walk back up the recursion path from the newly inserted leaf, updating heights until you hit the **lowest** imbalanced ancestor $z$ (S34). To preserve the BST ordering invariant while reducing the tall side's height, rotate from the **heavy** side toward the **light** side (S31, S34).

Look first at the lecture's **single left rotation (RR)** example (S33–S34): after inserting `20, 10, 40, 30, 50`, all nodes satisfy $|\text{BF}| \le 1$. Inserting `60` as `50.right` raises the right subtree of `20` to height $3$ while its left subtree (`10`) has height $1$, so $\text{BF}(20) = 3 - 1 = +2$. Because `40` has $\text{BF}(40) = 2 - 1 = +1$ (same sign: **Right-Right**), a **single left rotation at `20`** restores balance:

- `40` rotates up to become the new root of the subtree.
- `20` drops down as `40.left`.
- Crucially, **`20` inherits `40`'s old left child (`30`) as `20.right`** (S34). Why is this always BST-valid? Because every key in `40`'s original left subtree was $> 20$ and $< 40$, which is the exact key range for `20.right`!

When the imbalanced node $z$ and its heavy child $y$ lean in **opposite** directions (a "zig-zag" path), a single rotation fails because it merely flips the lean without shortening the deepest branch (S35). A **double rotation** first straightens the heavy child $y$ so the long path moves to the outside, then rotates $z$ in the opposite direction:

| Case | Condition at lowest $\lvert \text{BF}(z) \rvert = 2$ | Shape | Fix |
| --- | --- | --- | --- |
| **LL** | $\text{BF}(z) = -2$ and $\text{BF}(z.\text{left}) \le 0$ | Left-left outer line | Single **right** rotation at $z$ |
| **RR** | $\text{BF}(z) = +2$ and $\text{BF}(z.\text{right}) \ge 0$ | Right-right outer line | Single **left** rotation at $z$ |
| **LR** | $\text{BF}(z) = -2$ and $\text{BF}(z.\text{left}) > 0$ | Left then right zig-zag | Left rotation at $z.\text{left}$, then right rotation at $z$ |
| **RL** | $\text{BF}(z) = +2$ and $\text{BF}(z.\text{right}) < 0$ | Right then left zig-zag | Right rotation at $z.\text{right}$, then left rotation at $z$ |

Notice that during **deletion**, a heavy child $y$ can have $\text{BF}(y) = 0$; the $\le 0$ and $\ge 0$ conditions in the table handle that case cleanly via a single rotation (whereas after an insertion, $\text{BF}(y)$ is always $+1$ or $-1$).

```mermaid
flowchart LR
    subgraph Before["1. Imbalanced LR (BF=-2 at 40)"]
        A40["40"] --> A20["20"]
        A40 --> AN["null"]
        A20 --> AN2["null"]
        A20 --> A30["30"]
    end
    subgraph Step1["2. After rotate_left(20) -> LL"]
        B40["40"] --> B30["30"]
        B40 --> BN["null"]
        B30 --> B20["20"]
        B30 --> BN2["null"]
    end
    subgraph Step2["3. After rotate_right(40) -> Balanced"]
        C30["30"] --> C20["20"]
        C30 --> C40["40"]
    end
    Before --> Step1 --> Step2
```

*How to read the diagram:* Subtree `Before` shows an LR zig-zag (`40 -> left 20 -> right 30`). Step 1 (`rotate_left(20)`) converts it into a straight LL line (`40 -> left 30 -> left 20`), and Step 2 (`rotate_right(40)`) lifts the middle key `30` to the root.

> [!note] Supplementary — Clarifying the Slide 35 double-rotation label
> Slide 35 illustrates a double rotation with three circles labeled `40`, `20`, and `60`. If placed in the shape `40 -> left 20 -> right 60`, that configuration would violate the BST invariant because $60 > 40$ cannot reside in `40`'s left subtree. A valid LR zig-zag using `{20, 40, 60}` has root `60`, left child `20`, and right grandchild `40` (or root `40`, left `20`, right grandchild `30`, as drawn above), so rotating left at `20` then right at the root always promotes the median value to the top.

<details>
<summary>Check yourself — Why can a single right rotation at 40 NOT fix the LR zig-zag (40 -> left 20 -> right 30)?</summary>

A single right rotation at `40` lifts `20` to the root with `40` as `20.right`, and `20`'s old right child (`30`) becomes `40.left`. That leaves `20` with left height $0$ and right height $2$ ($\text{BF}(20) = +2$)—merely flipping the imbalance from left-heavy to right-heavy! Straightening `20 -> right 30` into `30 -> left 20` first moves the middle key `30` to the pivot position so the second rotation balances both sides.

</details>

### 3.3 Worked traces from the lecture

Slide 36 asks us to trace two insertion sequences by hand and compare them with plain BSTs and 2-3 trees.

**Trace 1 (worst-case sorted input):** `10, 20, 30, 40, 50, 60, 70, 80`

In a plain BST, this produces a right-skewed chain of height $8$. In an AVL tree, four single left rotations (**RR**) keep the final height at $4$:

1. Insert `10, 20, 30`: `10` hits $\text{BF}=+2$ ($\text{BF}(20)=+1$) $\implies$ `rotate_left(10)`. Tree root is `20` (`10`, `30`).
2. Insert `40`: `30.right = 40` ($\text{BF}(20)=+1$, valid).
3. Insert `50`: `30` hits $\text{BF}=+2$ ($\text{BF}(40)=+1$) $\implies$ `rotate_left(30)`. Now `20.right = 40` (`30`, `50`).
4. Insert `60`: `50.right = 60` raises `20` to $\text{BF}=+2$ (left height $1$, right height $3$; `40` has $\text{BF}=+1$) $\implies$ **`rotate_left(20)`**. Root becomes `40`; `20` inherits `40`'s old left child `30` as `20.right`!
5. Insert `70`: `60.right = 70` pushes `50` to $\text{BF}=+2$ $\implies$ `rotate_left(50)`.
6. Insert `80`: `70.right = 80` leaves `60` at $\text{BF}=+1$ and root `40` at $\text{BF}=+1$ (`h_left = 2`, `h_right = 3`). Final preorder: `40, 20, 10, 30, 60, 50, 70, 80` (height $4$).

**Trace 2 (naturally balanced insertion order):** `50, 60, 30, 70, 55, 20, 52, 65, 40`

| Step | Inserted key | Path & attachment | Any node with $\lvert \text{BF} \rvert = 2$? |
| --- | --- | --- | --- |
| 1–3 | `50, 60, 30` | `50` with `30` (left) and `60` (right) | No ($\text{BF}(50) = 0$) |
| 4–5 | `70, 55` | `60.right = 70`, `60.left = 55` | No ($\text{BF}(60) = 0, \text{BF}(50) = +1$) |
| 6 | `20` | `30.left = 20` | No ($\text{BF}(30) = -1, \text{BF}(50) = 0$) |
| 7 | `52` | `55.left = 52` | No ($\text{BF}(55) = -1, \text{BF}(60) = -1, \text{BF}(50) = +1$) |
| 8 | `65` | `70.left = 65` | No ($\text{BF}(70) = -1, \text{BF}(60) = 0, \text{BF}(50) = +1$) |
| 9 | `40` | `30.right = 40` | No ($\text{BF}(30) = 0, \text{BF}(50) = +1$) |

Result: **zero rotations** occur across all 9 insertions! This illustrates Slide 32 directly: AVL rotations only fire when an insertion actually creates a height difference of $2$.

Still, maintaining height fields and checking rotations on the way back up leads to an important design question (S37): *can we guarantee $O(\log n)$ balance in a single downward pass without storing heights or backtracking?* That question motivates **2-3-4 trees** and **Red-Black trees**.

## 4. 2-3-4 Trees and Red-Black Trees: single-pass top-down balancing

*Theory — Slides 38–55*

### 4.1 2-3-4 trees and top-down insertion

In a 2-3 tree, bottom-up insertion can trigger a **cascading chain of splits** all the way back to the root whenever every node on the search path is already a full 3-node (S38). A **2-3-4 tree** (equivalent to a B-Tree of degree $m = 4$) eliminates that backward cascade by allowing **4-nodes** alongside 2-nodes and 3-nodes (S39–S40):

- **2-node**: $1$ key, $2$ children (or leaf).
- **3-node**: $2$ keys, $3$ children (or leaf).
- **4-node**: $3$ keys, $4$ children (or leaf).
- All leaves remain at the **same depth** (S40).

The crucial algorithmic payoff is **top-down (single-pass) insertion** (S41–S42):

1. As you walk **down** from the root toward the target leaf, **whenever you encounter a 4-node `[a, b, c]`, split it immediately BEFORE descending further** (promoting middle key `b` up into its parent and leaving `[a]` and `[c]` as 2-nodes).
2. Notice that this split uses only the three keys already in the 4-node—you have not inserted the new key yet (S41).
3. **Why can the split never cascade upward?** Because you split every 4-node on the way down, the parent of the current 4-node is **guaranteed not to be a 4-node** (had it been a 4-node, you would have split it one step earlier!) (S42). Likewise, when you finally reach the leaf to insert the new key, the leaf itself is guaranteed to have at most $2$ keys and room to absorb it!

Thus 2-3-4 insertion requires **one downward pass** with zero backtracking splits (S43). The downside is **memory overhead**: reserving space for 3 keys and 4 child pointers in every node wastes substantial memory when most nodes are 2-nodes (S43–S44).

### 4.2 Mapping 2-3-4 trees to Red-Black trees

A **Red-Black tree** captures the single-pass balance of a 2-3-4 tree inside a standard **binary search tree**, storing only 1 key, 2 child pointers, and a 1-bit color (`RED` or `BLACK`) per node—eliminating unused key/child slots (S44–S45).

Using the MMead representation cited in the lecture (S46–S47), **black edges** connect separate 2-3-4 nodes (incrementing 2-3-4 depth), while **red edges** glue keys together *inside* the same 2-3-4 node:

- **2-node `[a]`** $\longleftrightarrow$ black node `a`.
- **3-node `[a, b]`** $\longleftrightarrow$ black `b` with **red** left child `a`, **or** black `a` with **red** right child `b`.
- **4-node `[a, b, c]`** $\longleftrightarrow$ black `b` with **red** left child `a` and **red** right child `c`.

```mermaid
flowchart TD
    subgraph N2["2-node [a]"]
        A["a (B)"]
    end
    subgraph N3L["3-node [a, b] (opt 1)"]
        B1["b (B)"] --> A1["a (R)"]
        B1 --> E1["..."]
    end
    subgraph N3R["3-node [a, b] (opt 2)"]
        A2["a (B)"] --> E2["..."]
        A2 --> B2["b (R)"]
    end
    subgraph N4["4-node [a, b, c]"]
        B3["b (B)"] --> A3["a (R)"]
        B3 --> C3["c (R)"]
    end
```

*How to read the diagram:* `(B)` marks a black node and `(R)` marks a red node (red link from its black parent). All subtrees hanging off `(B)` or `(R)` nodes along `...` correspond to the original 2-3-4 child pointers.

This exact structural correspondence (**isometry**) gives the four classic **Red-Black tree invariants**:

1. Every node is either **red** or **black** (and `nullptr` external leaves are treated as black).
2. The **root is black**.
3. **No two consecutive red nodes** (if a node is red, both its children are black)—because in the 2-3-4 mapping, red nodes only ever sit directly beneath the black center of a 3-node or 4-node!
4. **Equal black-height**: every root-to-null path contains the **exact same number of black nodes**, because each black node represents one 2-3-4 tree node and every leaf in a 2-3-4 tree sits at the exact same depth.

Because no path can have two reds in a row, the longest root-to-null path (alternating black-red-black-red) has at most twice as many nodes as the shortest path (all black), guaranteeing height $h \le 2 \log_2(n + 1) = O(\log n)$.

### 4.3 Top-down 4-node splits as color flips and rotations

Under this mapping, what does splitting a 4-node `[a, b, c]` on the way down look like in a Red-Black tree (S48–S53, MMead diagrams as cited in lecture)?

First, perform a **color flip**: black `b` turns **red**, while red `a` and red `c` turn **black**. Notice that `a` and `c` are now black roots of two 2-nodes, and `b` is pushed upward to join its parent! Four parent contexts arise:

1. **4-node at the root (S48)**: Flip `b` to red and `a, c` to black, then immediately recolor root `b` back to **black**. Every root-to-null path gains one black node, preserving equal black-height.
2. **4-node attached to a 2-node parent `p` (S49–S50)**: Since `p` is black, turning `b` red creates **no red-red violation**! Regardless of whether the 4-node was `p.left` or `p.right`, `p` (black) + `b` (red) immediately forms a valid 3-node representation with zero rotations.
3. **4-node attached to a 3-node parent `[p, q]` (S51–S53)**: Suppose the 3-node is represented with black `q` and red left child `p` (the mirror image with black `p` and red right `q` is symmetric). Three attachment slots exist:
   - **Attached to the black key `q` (`q.right`)**: Turning `b` red under black `q` creates **no red-red conflict**—a color flip alone turns `[p, q]` into the valid 4-node `[p, q, b]` (black `q` with red `p` and red `b`)!
   - **Outer child of the red key (`p.left`, LL red-red chain)**: Now both `p` and `b` are red under black `q`. Perform a **single right rotation at `q`** and recolor `p` black and `q` red. Now `p` is black with red children `b` and `q`—the valid 4-node `[b, p, q]`.
   - **Inner child of the red key (`p.right`, LR red-red zig-zag)**: Now `q` (black) $\to$ `p` (red) $\to$ `b` (red) forms a zig-zag. Perform a **double rotation** (`rotate_left(p)`, then `rotate_right(q)`) and recolor `b` black and `q` red. Now `b` is black with red children `p` and `q`—the valid 4-node `[p, b, q]`.

<details>
<summary>Check yourself — Why can a top-down color flip at a 4-node NEVER encounter a 4-node parent in a Red-Black tree?</summary>

Because the top-down traversal checks and splits any 4-node (`black` node with *two* `red` children) **before** descending into one of its children. Therefore, when you reach a 4-node lower down, its parent was already visited one step earlier and cannot have two red children—it can only be a 2-node (black with black/null sibling) or a 3-node (black with one red child).

</details>

### 4.4 Comparing balanced search trees

| Structure | Keys / children per node | Balance rule | Worst-case height | Insertion pass | Extra per-node cost | Typical sweet spot |
| --- | --- | --- | --- | --- | --- | --- |
| **Plain BST** | 1 key, 2 children | None | $O(n)$ | Single pass down | None | Unordered/random-only toy data |
| **AVL Tree** | 1 key, 2 children | $\lvert H_R - H_L \rvert \le 1$ | $< 1.44 \log_2(n+2)$ | Down + up rotations | Height or 2-bit BF | Lookup-heavy RAM dictionaries |
| **2-3 Tree** | 1–2 keys, 2–3 children | All leaves same depth | $\le \log_2(n+1)$ | Down + bottom-up splits | Extra key/child slots | Teaching multi-way balance |
| **B-Tree (degree $m$)** | $\lfloor m/2 \rfloor$–$(m-1)$ keys (non-root) | All leaves same depth | $O(\log_m n)$ | Down + splits (or preemptive) | Array of keys/ptrs per block | Disk/SSD databases & filesystems |
| **2-3-4 Tree** | 1–3 keys, 2–4 children | All leaves same depth | $\le \log_2(n+1)$ | Single pass top-down splits | 3 keys, 4 pointers per node | Conceptual model for Red-Black |
| **Red-Black Tree** | 1 key, 2 children | Black root, no R-R, equal black-height | $\le 2 \log_2(n+1)$ | Single pass top-down (or 2-rotation fix) | 1 color bit | General RAM maps/sets (`std::map`) |

## 5. Practice — Verified C++17 implementations and traces

*Practice source — Adapted from Slides 17–22 (degree-5 B-Tree insertion) and Slides 33–36 (AVL rotation and sequence exercises)*

### 5.1 Degree-5 B-Tree split trace in C++17

The program below constructs the exact degree-5 B-Tree state from Slides 17–22 (root `[20, 30]`, internal child `[35, 48, 60, 68]`, target leaf `[50, 56, 57, 58]`, plus valid degree-5 sibling leaves), inserts `55`, prints the resulting levels, and verifies sorted inorder traversal. Compile with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` to confirm zero leaks and zero undefined behavior.

```cpp
#include <algorithm>
#include <cassert>
#include <iostream>
#include <vector>

struct BTreeNode {
    bool is_leaf;
    std::vector<int> keys;
    std::vector<BTreeNode*> children;

    explicit BTreeNode(bool leaf) : is_leaf(leaf) {}
};

void free_btree(BTreeNode* node) {
    if (!node) return;
    for (BTreeNode* child : node->children) {
        free_btree(child);
    }
    delete node;
}

void inorder_btree(const BTreeNode* node, std::vector<int>& out) {
    if (!node) return;
    for (std::size_t i = 0; i < node->keys.size(); ++i) {
        if (!node->is_leaf) inorder_btree(node->children[i], out);
        out.push_back(node->keys[i]);
    }
    if (!node->is_leaf) inorder_btree(node->children.back(), out);
}

void print_btree(const BTreeNode* node, int depth = 0) {
    if (!node) return;
    std::cout << "  level " << depth << " [";
    for (std::size_t i = 0; i < node->keys.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << node->keys[i];
    }
    std::cout << "]\n";
    for (const BTreeNode* child : node->children) {
        print_btree(child, depth + 1);
    }
}

struct SplitResult {
    bool did_split = false;
    int promoted_key = 0;
    BTreeNode* right_node = nullptr;
};

template <int M>
SplitResult insert_rec(BTreeNode* node, int key) {
    std::size_t idx = 0;
    while (idx < node->keys.size() && key > node->keys[idx]) {
        ++idx;
    }
    if (node->is_leaf) {
        node->keys.insert(node->keys.begin() + static_cast<std::ptrdiff_t>(idx), key);
    } else {
        SplitResult res = insert_rec<M>(node->children[idx], key);
        if (!res.did_split) return {};
        node->keys.insert(node->keys.begin() + static_cast<std::ptrdiff_t>(idx), res.promoted_key);
        node->children.insert(node->children.begin() + static_cast<std::ptrdiff_t>(idx) + 1,
                              res.right_node);
    }

    if (static_cast<int>(node->keys.size()) <= M - 1) return {};

    // Overflow (M keys): split around middle index M / 2.
    const std::size_t mid = node->keys.size() / 2;
    int promoted = node->keys[mid];
    auto* right = new BTreeNode(node->is_leaf);
    right->keys.assign(node->keys.begin() + static_cast<std::ptrdiff_t>(mid) + 1, node->keys.end());
    node->keys.resize(mid);
    if (!node->is_leaf) {
        right->children.assign(node->children.begin() + static_cast<std::ptrdiff_t>(mid) + 1,
                               node->children.end());
        node->children.resize(mid + 1);
    }
    return {true, promoted, right};
}

template <int M>
void insert_btree(BTreeNode*& root, int key) {
    if (!root) {
        root = new BTreeNode(true);
        root->keys.push_back(key);
        return;
    }
    SplitResult res = insert_rec<M>(root, key);
    if (res.did_split) {
        auto* new_root = new BTreeNode(false);
        new_root->keys.push_back(res.promoted_key);
        new_root->children.push_back(root);
        new_root->children.push_back(res.right_node);
        root = new_root;
    }
}

int main() {
    // Reconstruct the degree-5 B-Tree state before inserting 55 (slides 17-22).
    auto* root = new BTreeNode(false);
    root->keys = {20, 30};

    auto* c0 = new BTreeNode(true);  c0->keys = {5, 10};
    auto* c1 = new BTreeNode(true);  c1->keys = {22, 25};
    auto* c2 = new BTreeNode(false); c2->keys = {35, 48, 60, 68};

    auto* g0 = new BTreeNode(true); g0->keys = {31, 32};
    auto* g1 = new BTreeNode(true); g1->keys = {40, 45};
    auto* g2 = new BTreeNode(true); g2->keys = {50, 56, 57, 58};
    auto* g3 = new BTreeNode(true); g3->keys = {62, 65};
    auto* g4 = new BTreeNode(true); g4->keys = {70, 75};
    c2->children = {g0, g1, g2, g3, g4};
    root->children = {c0, c1, c2};

    insert_btree<5>(root, 55);
    std::cout << "After inserting 55:\n";
    print_btree(root);

    std::vector<int> sorted;
    inorder_btree(root, sorted);
    assert(std::is_sorted(sorted.begin(), sorted.end()));
    std::cout << "Inorder (" << sorted.size() << " keys):";
    for (int k : sorted) std::cout << ' ' << k;
    std::cout << '\n';

    free_btree(root);
    return 0;
}

/* Verified output (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
After inserting 55:
  level 0 [20, 30, 56]
  level 1 [5, 10]
  level 1 [22, 25]
  level 1 [35, 48]
  level 2 [31, 32]
  level 2 [40, 45]
  level 2 [50, 55]
  level 1 [60, 68]
  level 2 [57, 58]
  level 2 [62, 65]
  level 2 [70, 75]
Inorder (23 keys): 5 10 20 22 25 30 31 32 35 40 45 48 50 55 56 57 58 60 62 65 68 70 75
*/
```

Compare the printed levels directly against Section 2.2: level 0 becomes `[20, 30, 56]`, level 1 splits `[35, 48, 60, 68]` into `[35, 48]` and `[60, 68]`, and the split leaves `[50, 55]` and `[57, 58]` sit under their exact respective parents.

### 5.2 AVL Tree with rotations and invariant verifier in C++17

The second program implements an AVL tree using the lecture's balance-factor sign convention ($\text{BF} = H_R - H_L$), logs every `LL`, `RR`, `LR`, and `RL` rotation, and runs `verify_avl` after **every single insertion** to assert strict BST key bounds, accurate node heights, and $\text{BF} \in \{-1, 0, +1\}$. It tests both Slide 36 sequences plus an added third sequence (`40, 20, 30, 60, 50, 45, 10, 5`) designed to exercise `LR`, `RL`, and `LL`.

```cpp
#include <algorithm>
#include <cassert>
#include <iostream>

struct AVLNode {
    int key;
    int height;
    AVLNode* left;
    AVLNode* right;

    explicit AVLNode(int k) : key(k), height(1), left(nullptr), right(nullptr) {}
};

int height_of(const AVLNode* n) { return n ? n->height : 0; }

// Lecture convention (slide 29): BF = height(right) - height(left)
int balance_factor(const AVLNode* n) {
    return n ? height_of(n->right) - height_of(n->left) : 0;
}

void update_height(AVLNode* n) {
    if (n) n->height = 1 + std::max(height_of(n->left), height_of(n->right));
}

AVLNode* rotate_right(AVLNode* y) {
    AVLNode* x = y->left;
    AVLNode* t2 = x->right;
    x->right = y;
    y->left = t2;
    update_height(y);
    update_height(x);
    return x;
}

AVLNode* rotate_left(AVLNode* x) {
    AVLNode* y = x->right;
    AVLNode* t2 = y->left;
    y->left = x;
    x->right = t2;
    update_height(x);
    update_height(y);
    return y;
}

AVLNode* insert_avl(AVLNode* node, int key, bool log = false) {
    if (!node) return new AVLNode(key);
    if (key < node->key) node->left = insert_avl(node->left, key, log);
    else if (key > node->key) node->right = insert_avl(node->right, key, log);
    else return node;

    update_height(node);
    int bf = balance_factor(node);

    if (bf < -1) {
        if (balance_factor(node->left) <= 0) {
            if (log) std::cout << "  LL -> rotate_right(" << node->key << ")\n";
            return rotate_right(node);
        }
        if (log) {
            std::cout << "  LR -> rotate_left(" << node->left->key
                      << "), rotate_right(" << node->key << ")\n";
        }
        node->left = rotate_left(node->left);
        return rotate_right(node);
    }
    if (bf > 1) {
        if (balance_factor(node->right) >= 0) {
            if (log) std::cout << "  RR -> rotate_left(" << node->key << ")\n";
            return rotate_left(node);
        }
        if (log) {
            std::cout << "  RL -> rotate_right(" << node->right->key
                      << "), rotate_left(" << node->key << ")\n";
        }
        node->right = rotate_right(node->right);
        return rotate_left(node);
    }
    return node;
}

void verify_avl(const AVLNode* node, const int* min_k = nullptr, const int* max_k = nullptr) {
    if (!node) return;
    if (min_k) assert(node->key > *min_k);
    if (max_k) assert(node->key < *max_k);
    verify_avl(node->left, min_k, &node->key);
    verify_avl(node->right, &node->key, max_k);
    int hl = height_of(node->left);
    int hr = height_of(node->right);
    assert(node->height == 1 + std::max(hl, hr));
    int bf = hr - hl;
    assert(bf >= -1 && bf <= 1);
}

void print_preorder(const AVLNode* node) {
    if (!node) return;
    std::cout << node->key << "(bf=" << balance_factor(node) << ") ";
    print_preorder(node->left);
    print_preorder(node->right);
}

void free_avl(AVLNode* node) {
    if (!node) return;
    free_avl(node->left);
    free_avl(node->right);
    delete node;
}

int main() {
    auto run_trace = [](const char* label, std::initializer_list<int> keys) {
        std::cout << label << '\n';
        AVLNode* root = nullptr;
        for (int k : keys) {
            root = insert_avl(root, k, true);
            verify_avl(root);
        }
        std::cout << "  preorder: ";
        print_preorder(root);
        std::cout << "\n  height=" << height_of(root) << '\n';
        free_avl(root);
    };

    run_trace("Trace 1 (10..80):", {10, 20, 30, 40, 50, 60, 70, 80});
    run_trace("Trace 2 (50,60,30,70,55,20,52,65,40):", {50, 60, 30, 70, 55, 20, 52, 65, 40});
    run_trace("Trace 3 (double rotations LR/RL/LL check):", {40, 20, 30, 60, 50, 45, 10, 5});
    return 0;
}

/* Verified output (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Trace 1 (10..80):
  RR -> rotate_left(10)
  RR -> rotate_left(30)
  RR -> rotate_left(20)
  RR -> rotate_left(50)
  preorder: 40(bf=1) 20(bf=0) 10(bf=0) 30(bf=0) 60(bf=1) 50(bf=0) 70(bf=1) 80(bf=0)
  height=4
Trace 2 (50,60,30,70,55,20,52,65,40):
  preorder: 50(bf=1) 30(bf=0) 20(bf=0) 40(bf=0) 60(bf=0) 55(bf=-1) 52(bf=0) 70(bf=-1) 65(bf=0)
  height=4
Trace 3 (double rotations LR/RL/LL check):
  LR -> rotate_left(20), rotate_right(40)
  RL -> rotate_right(60), rotate_left(40)
  RL -> rotate_right(50), rotate_left(30)
  LL -> rotate_right(30)
  preorder: 40(bf=-1) 20(bf=-1) 10(bf=-1) 5(bf=0) 30(bf=0) 50(bf=0) 45(bf=0) 60(bf=0)
  height=4
*/
```

Notice that Trace 1 and Trace 2 match the hand traces in Section 3.3 down to every rotation and final balance factor, and `verify_avl` passes on every step with zero memory leaks under AddressSanitizer.

## Common misconceptions and important distinctions

- **"2-3 trees and B-Trees are always faster than balanced BSTs because they are shorter."** — False in main memory (S5–S7). Shorter height means fewer node steps, but each multi-way node requires more comparisons to pick a branch. Wide B-Trees win specifically on *external/disk storage* where fetching a node costs a slow block read.
- **"In a B-Tree of degree $m$, the root must also have at least $\lfloor m/2 \rfloor$ keys."** — False (S16, S22). Only *non-root* nodes obey the $\lfloor m/2 \rfloor$ minimum; the root may hold as few as $1$ key ($2$ children), because splitting a full root creates a 1-key root.
- **"Every B-Tree definition uses degree $m$ the same way."** — False. The lecture defines $m$ as maximum children (Knuth order: $\lfloor m/2 \rfloor$ to $m - 1$ keys), whereas CLRS defines minimum degree $t$ ($t - 1$ to $2t - 1$ keys). Always verify which convention a problem states.
- **"An AVL tree keeps all leaves at the same depth / rotates on every insert."** — False (S30, S32). AVL only requires $|\text{BF}| \le 1$, so leaf depths can differ (e.g., Trace 1 ends with leaf `50` at depth $3$ and `80` at depth $4$), and roughly half of insertions require no rotation at all (as in Trace 2).
- **"Top-down 2-3-4 splitting uses the newly inserted key to pick the median."** — False (S41). You split every 4-node *already on the path* using its existing 3 keys *before* descending toward the leaf, ensuring the leaf and every ancestor above it can absorb a key without cascading upward.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| Why use B-Trees instead of 2-3 trees on disk? | Pack $m-1$ keys per disk block to minimize slow I/O hops | External storage where block reads dominate CPU |
| How does a degree-$m$ B-Tree handle overflow? | Insert into leaf; if $m$ keys, split and promote median upward | Bottom-up insertion ($m-1$ max, $\lfloor m/2 \rfloor$ min non-root) |
| When does an AVL tree rotate? | At lowest ancestor where $\lvert H_R - H_L \rvert = 2$ | Dynamic in-memory lookup-heavy trees |
| How do you pick single vs. double AVL rotation? | Same-sign $\text{BF}$ (LL/RR) $\to$ 1 rotation; opposite-sign (LR/RL) $\to$ 2 rotations | Restoring $\text{BF} \in \{-1, 0, +1\}$ and BST order |
| Why do 2-3-4 trees need only one pass on insert? | Splitting 4-nodes on the way down keeps parents below capacity | Top-down 2-3-4 insertion without upward cascades |
| How does a Red-Black tree encode a 2-3-4 tree? | Black links = node boundaries; red links = keys inside a 3- or 4-node | Standard BST memory layout with 1 color bit |

## Key terms

| Term | Meaning |
| --- | --- |
| **B-Tree of degree $m$** | Balanced multi-way search tree where non-root nodes hold $\lfloor m/2 \rfloor$ to $m - 1$ keys and all leaves share the same depth |
| **Root exception** | Rule permitting a B-Tree root to contain as few as $1$ key and $2$ children (or $0$ if leaf) |
| **Balance factor (BF)** | $H(\text{right}) - H(\text{left})$ under lecture convention; valid AVL nodes satisfy $\text{BF} \in \{-1, 0, +1\}$ |
| **Single rotation (LL / RR)** | One link pivot lifting an outer heavy child to fix a same-sign imbalance while preserving BST order |
| **Double rotation (LR / RL)** | Two pivots straightening a zig-zag path first, then lifting the middle key to balance the root |
| **2-3-4 tree** | Degree-4 balanced search tree allowing 2-, 3-, and 4-nodes with single-pass top-down 4-node splitting |
| **Red-Black tree** | Binary search tree representation of a 2-3-4 tree using a 1-bit color (`RED`/`BLACK`) per node |
| **Color flip** | Recoloring a black node with two red children (`RED` parent, `BLACK` children) to split a 4-node in a Red-Black tree |
| **Black-height** | Number of black nodes on any path from a node down to a null leaf; invariant across all paths in a Red-Black tree |

## Review questions

1. *(Recall)* Why does the lecture describe a 2-3 tree as a "compromise" rather than claiming it is faster than a balanced BST in RAM?
2. *(Recall)* State the minimum and maximum number of keys and children for (a) a non-root internal node and (b) the root in a B-Tree of degree $m = 7$ (Knuth convention).
3. *(Application)* In the degree-5 B-Tree example from Section 2.2, suppose after inserting `55` we next insert `59` and then `54`. Does either insertion trigger a node split? Explain why.
4. *(Application)* Trace inserting `30, 10, 20` into an empty AVL tree using $\text{BF} = H_R - H_L$. Identify the imbalanced node, its BF, its heavy child's BF, the rotation type, and the final tree.
5. *(Application)* In an AVL rotation `rotate_left(20)` from Slide 34 (where `20` has left child `10` and right child `40`, and `40` has children `30` and `50 -> 60`), why must `30` become `20.right` rather than staying attached to `40`?
6. *(Debugging)* A classmate writes an AVL `update_height` helper that sets `height = 1 + min(hl, hr)` instead of `max(hl, hr)`. What happens to the balance factor invariant, and on which smallest tree does it first fail?
7. *(Debugging)* Suppose someone implements top-down 2-3-4 insertion by splitting a 4-node only *after* returning from the recursive child call. What guarantee of 2-3-4 trees breaks, and what failure can happen?
8. *(Application)* Convert the 2-3-4 tree with root `[30, 60]` and three leaf children `[10, 20]`, `[40, 50, 55]`, `[70]` into a valid Red-Black tree using the MMead mapping. Verify all four Red-Black invariants.
9. *(Transfer)* Now simulate inserting `45` top-down into the Red-Black tree from Question 8: what happens when the downward search hits `[40, 50, 55]`? Does splitting it require a color flip only, a single rotation, or a double rotation? Explain which 3-node orientation (`30` black vs. `60` black) changes the answer!
10. *(Transfer)* An embedded sensor logs $10{,}000$ sorted readings per second in RAM and performs occasional lookups, whereas a database index stores $50$ million keys on NVMe SSD pages. Which balanced tree family suits each workload, and why?

<details>
<summary>Supplementary — Suggested answers</summary>

1. In RAM, although a 2-3 tree has smaller height than a balanced BST, each 3-node requires up to two key comparisons to pick among three branches, offsetting the height reduction (S5–S7). Its real benefit is simple balance maintenance compared to keeping an arbitrary BST balanced.
2. For $m = 7$: $\lfloor 7/2 \rfloor = 3$ and $m - 1 = 6$. (a) Non-root internal node: $3$ to $6$ keys and $4$ to $7$ children. (b) Root (if not a leaf): $1$ to $6$ keys and $2$ to $7$ children.
3. After `55`, `[50, 55]` sits under `[35, 48]` and `[57, 58]` sits under `[60, 68]`. Inserting `59` goes into `[57, 58]` $\to$ `[57, 58, 59]` ($3 \le 4$ keys, no split). Inserting `54` goes into `[50, 55]` $\to$ `[50, 54, 55]` ($3 \le 4$ keys, no split).
4. After inserting `20` as `10.right`: `30` has $\text{BF}(30) = 0 - 2 = -2$, and its heavy left child `10` has $\text{BF}(10) = 1 - 0 = +1$. Opposite signs $\implies$ **LR double rotation**: `rotate_left(10)` gives `30 -> left 20 -> left 10`, then `rotate_right(30)` yields root `20` with left `10` and right `30` (all BFs $0$).
5. After `40` lifts to become root and `20` becomes `40.left`, `40` can have only two children (`left` and `right`), and `40.left` is now `20`. Because every key in `40`'s old left subtree (`30`) satisfies $20 < 30 < 40$, attaching `30` as `20.right` keeps both BST order and node pointers intact.
6. Using `min` makes any node with one `nullptr` child compute height $1 + \min(0, h_{\text{child}}) = 1$, hiding deep single-child chains! It fails immediately on a 3-node chain `10 -> right 20 -> right 30`: `20` reports height $1 + \min(0, 1) = 1$, so `10` computes $\text{BF}(10) = 1 - 0 = +1$ instead of $+2$ and never rotates.
7. Splitting only on the way back up turns top-down 2-3-4 insertion into bottom-up splitting: the leaf you reach might already be a full 4-node, and its parent might also be a 4-node, forcing cascading splits back up the tree instead of a single downward pass.
8. One valid encoding: root `60` (BLACK) with red left child `30` (RED). Left of `30`: `[10, 20]` $\to$ `20` (BLACK) with red left `10` (RED). Right of `30`: `[40, 50, 55]` $\to$ `50` (BLACK) with red `40` (RED) and red `55` (RED). Right of `60`: `70` (BLACK). Check invariants: root `60` is black; no red node has a red child (`30`'s children `20` and `50` are black); every root-to-null path has black-height $2$ (e.g., `60(B)->30(R)->20(B)->10(R)->null` has 2 blacks; `60(B)->70(B)->null` has 2 blacks).
9. When descending to `50` (BLACK with two red children `40` and `55`), we trigger a **color flip**: `50` becomes RED, `40` and `55` become BLACK. Notice how the 3-node orientation matters! Under the encoding `60(B) -> 30(R) -> 50(R)` (inner child of the red key `30`), `30(R)` and `50(R)` form an **LR red-red zig-zag**, requiring a **double rotation** (`rotate_left(30)`, `rotate_right(60)`) + recolor (`50` BLACK, `60` RED)! Conversely, if `[30, 60]` had been encoded as `30(B)` with red right child `60(R)`, then `50` (`60.left`) is *still* an inner RL zig-zag under `60(R)`, also requiring a double rotation—whereas if a 4-node (say `[10, 15, 20]`) were attached directly to the *black* key of the 3-node (`30.left` under `30(B)`), a color flip alone would suffice with zero rotations! After fixing the split, `45` inserts smoothly as a red right child of black `40`.
10. The RAM sensor logging stream favors a **Red-Black tree** (or **AVL tree** if lookups vastly outnumber inserts, since AVL has slightly tighter height $1.44\log_2 n$ vs. $2\log_2 n$ while Red-Black minimizes worst-case rotations on frequent inserts). The $50$-million-key NVMe index strongly favors a high-degree **B-Tree** (or B+ Tree), because matching node size to SSD page size cuts tree height to a handful of I/O reads.

</details>

## References

- dbtien, *Data Structures: Balanced Search Trees — B-Trees, AVL, 2-3-4 & Red-Black Trees*, local lecture, slides 1–55 (including 2-3-4 to Red-Black conversion diagrams credited to MMead on slides 46–53).

[[Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Previous · BST Operations and 2-3 Trees]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/heaps-and-graph-traversal|Next · Heaps and Graph Traversal]]
