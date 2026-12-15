---
title: "Lecture 4 — BST Operations and 2-3 Trees"
note_id: data-structures-and-algorithms-bst-operations-and-2-3-trees
lang: en
type: article
description: "Delete nodes from a binary search tree without breaking order, analyze why height governs efficiency, and keep height logarithmic with 2-3 trees."
subject: data-structures-and-algorithms
order: 4
tags: ["data-structures", "algorithms", "binary-search-trees", "2-3-trees", "balanced-trees"]
sources:
  - "dbtien — Data Structures: BST Operations & 2-3 Trees (local lecture, slides 1–51)"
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
> - **Theory & convention.** Based on the lecture deck *BST Operations & 2-3 Trees* (`S1–S51`, counting from the title slide `S1`). All tree heights $H$ follow the deck's **1-based node-count convention** (an empty tree has $H = 0$, a single root has $H = 1$) unless noted otherwise.
> - **Reading order.** Lesson 4 builds on BST definitions, search, and traversals from Lesson 3 and prepares the motivation for AVL, 2-3-4, and Red-Black trees in Lesson 5.
> - **Slide claims vs. Supplementary.** Normal prose reconstructs the lecture mechanisms and worked examples. Callouts marked **Supplementary** clarify shorthand formulas, convention differences, and a conceptual outline of 2-3 deletion. Author review is pending (`review_status: unreviewed`).

> [!abstract] Source & scope
> Covers recursive BST insertion (`S3–S12`), all five cases of BST deletion including the two-child inorder-successor edge cases (`S13–S23`), tree efficiency bounds and balance factors (`S24–S32`), and 2-3 search tree invariants, lookup, traversal, and bottom-up splitting (`S33–S51`), paired with a complete AddressSanitizer-verified C++17 implementation.

## Why this lecture matters

Inserting keys into a binary search tree (BST) looks clean because every new key lands at a leaf. Yet two hidden problems break naive implementations in practice. First, **insertion order dictates shape**: inserting 1,000 already-sorted keys turns a BST into a singly linked list of height $1{,}000$, slowing every lookup from logarithmic to $O(N)$ (`S12`, `S30–S32`). Second, **deletion cannot stay at a leaf**: removing an internal node with two children leaves two detached subtrees where the parent only has one pointer slot (`S13`, `S17`).

To keep a search tree fast and valid under arbitrary updates, you need to answer three questions: how to rewire BST pointers safely during deletion without breaking sorted order, how to measure when a binary tree loses efficiency, and how **2-3 trees** eliminate degeneration altogether by allowing nodes to hold one or two keys and split from the bottom up.

**Roadmap**

1. Connect recursive BST insertion to pointer mutability and tree shape (`S3–S12`).
2. Handle all five BST deletion cases, including two-child replacement and the right-child special case (`S13–S23`).
3. Derive height-to-node bounds, balance factors, and why unbalanced BSTs degrade to $O(N)$ (`S24–S32`).
4. Enforce logarithmic height with 2-3 trees via 2-nodes, 3-nodes, and bottom-up splitting (`S33–S51`).
5. Verify the hand traces with a runnable C++17 BST and 2-3 tree simulator.

**Prerequisites** — [[Library/data-structures-and-algorithms/trees-and-binary-search-trees|Trees and Binary Search Trees]] (BST ordering invariant, search, and inorder traversal) · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/programming-and-algorithms/linked-lists-and-invariants|Linked Lists and Structural Invariants]] (pass-by-reference pointer mutation and heap ownership).

## 1. Recursive BST Insertion and Pointer Mechanics

*Theory — S3–S12*

### 1.1 Why insertion lands at a leaf and how pointers connect

Every BST insertion follows a single root-to-leaf search path until it hits a `nullptr` child link, allocates a new node there, and attaches it (`S3`, `S8`). Unlike inserting into the middle of a linear linked list (LLL), BST insertion never splices a new node between two existing nodes (`S3`). Compared with appending to the tail of an LLL—which always visits all $N$ nodes in $O(N)$ time (`S4–S5`)—a well-shaped BST discards half the remaining subtrees at each comparison.

In C++, recursive insertion must mutate the parent's `left` or `right` pointer (or `root` itself when the tree is empty). The slides contrast two valid signatures (`S9–S10`):

1. **Pass pointer by reference (`void insert(Node*& root, int key)`)** (`S9`): `root` is an alias for the caller's pointer variable (`head`, `parent->left`, or `parent->right`). Assigning `root = new Node(key)` when `!root` directly updates the parent's pointer slot.
2. **Return updated subtree root (`Node* insert(Node* root, int key)`)** (`S10`): `root` is a local copy of the pointer, so the caller must capture the return value (`root->left = insert(root->left, key); return root;`).

| Signature | How parent link updates | Stack copy cost | Risk if written carelessly |
| --- | --- | --- | --- |
| `void insert(Node*& root, int key)` | Mutates caller's pointer directly via reference | Passes address of pointer; no return assignment needed | Dropping `&` turns `root` into a local copy and leaks the new node |
| `Node* insert(Node* root, int key)` | Reassigns `root->left` or `root->right` on unwind | Copies pointer value on each frame and returns pointer | Forgetting `root->left = ...` discards the new leaf |

Both approaches enforce a consistent duplicate policy (`S8`): keys strictly smaller go left, keys strictly larger go right, and equal keys follow one fixed convention (rejecting duplicates, or consistently routing them to one side). Neither approach ever dereferences `nullptr`, because `!root` is checked before accessing `root->key` (`S7`).

However, insertion alone makes no promise about tree balance (`S12`). Inserting `10, 20, 30, 40, 50, 60, 70` in sorted order attaches every node along `right` pointers, producing a linear chain of height 7. Inserting keys in a mixed order such as `40, 20, 60, 10, 30, 50, 70` yields a balanced tree of height 3 (`S31`).

<details>
<summary>Check yourself — What happens if you omit & in void insert(Node* root, int key)?</summary>

The function still traverses to the `nullptr` base case and allocates a `new Node(key)` on the heap, then stores its address into the local parameter `root`. When that stack frame returns, the local copy vanishes without modifying the caller's `root_` or `parent->left`/`parent->right` pointer. The tree remains unchanged and the allocated node is leaked.

</details>

## 2. BST Deletion: All Five Cases and Pointer Rewiring

*Theory — S13–S23*

### 2.1 The five cases and why two-child removal cannot bypass

Unlike insertion, deletion can target any node in the tree (`S13`). Before touching any pointers, classify the situation into one of five mutually exclusive cases (`S14`):

1. **Empty tree (`root == nullptr`)**: nothing to delete; return immediately without dereferencing null.
2. **Key not found**: search reaches `nullptr`; return without modifying the tree.
3. **Leaf (0 children)**: both `left` and `right` are `nullptr`. Set the parent's incoming link to `nullptr` and free the node (`S15`).
4. **One child**: either `left == nullptr` or `right == nullptr`. Let the parent **adopt** the single non-null child—whether it was a left or right child makes no difference because every key in that subtree already lies on the same side of the parent as the deleted node (`S15`).
5. **Two children**: both `left` and `right` are non-null (`S17`).

Why can't the parent simply bypass a two-child node? Because a BST node has only **one** pointer slot leading into that subtree (`parent->left` or `parent->right`). That single slot cannot point to both `del->left` and `del->right` simultaneously, and attaching one child under the other arbitrarily would violate the BST invariant or skew the tree (`S17`).

### 2.2 Inorder successor replacement, the `prev` pointer, and the right-child edge case

Instead of structurally deleting the two-child node `del`, we **keep the node in place and overwrite its key** with a replacement key that sits immediately adjacent to `del->key` in sorted order (`S18–S19`):

- **Inorder successor**: the smallest key in `del->right` (found by taking one step right, then walking `left` until `succ->left == nullptr`) (`S19–S20`).
- **Inorder predecessor**: the symmetric alternative—the largest key in `del->left` (one step left, then walking `right` until `pred->right == nullptr`).

Why does replacing `del->key` with `succ->key` preserve the BST invariant everywhere? Every key in `del->left` was strictly smaller than `del->key`, and `del->key < succ->key`, so every key in `del->left` remains strictly smaller than `succ->key`. Meanwhile, `succ` is the minimum of `del->right`, so every remaining key in `del->right` is strictly greater than `succ->key`.

Even better, why is `succ` guaranteed to be easy to delete? Because `succ` has **no left child** (`succ->left == nullptr`); otherwise `succ->left` would be smaller than `succ`, contradicting that `succ` is the leftmost node of `del->right` (`S20`). Thus `succ` has **at most one child**—its right subtree `succ->right`, which may be `nullptr` or non-null (`S22`)!

To remove `succ` cleanly after copying `del->key = succ->key`, we descend recursively to locate `del`, then loop **iteratively** to find `succ` while tracking a **`prev` pointer** (`S21–S22`):

```cpp
Node* prev = del;
Node* succ = del->right;
while (succ->left != nullptr) {
    prev = succ;
    succ = succ->left;
}
del->key = succ->key;
if (prev == del) {
    prev->right = succ->right; // Special case: del->right has no left child
} else {
    prev->left = succ->right;  // General case: succ was a left child of prev
}
delete succ;
```

Watch the two details emphasized in the slides (`S21–S22`):

1. **`prev` pointer vs. look-ahead**: Tracking `prev` performs one pointer follow per step (`prev = succ; succ = succ->left`). A look-ahead loop (`while (cur->left->left != nullptr)`) dereferences two levels per iteration and still needs a separate guard when `del->right->left == nullptr`, making `prev` cleaner and more efficient (`S22`).
2. **Special case (`del->right->left == nullptr`)**: When `del->right` has no left child, the `while` loop runs zero times, so `succ == del->right` and `prev == del` (`S21`). Here `succ` hangs off `prev->right`, NOT `prev->left`. Updating `prev->left = succ->right` instead of `prev->right = succ->right` would catastrophically overwrite `del->left` and leak `succ`!

### 2.3 Step-by-step trace on the Slide 16 and Slide 23 trees

Consider the Slide 16 BST formed by inserting `{60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 90}` (`S16`):

```mermaid
flowchart TD
    n60["60"] -->|L| n20["20"]
    n60 -->|R| n70["70"]
    n20 -->|L| n10["10"]
    n20 -->|R| n40["40"]
    n10 -->|L| n5["5"]
    n10 -->|R| n15["15"]
    n40 -->|L| n30["30"]
    n40 -->|R| n45["45"]
    n70 -->|L| n65["65"]
    n70 -->|R| n85["85"]
    n85 -->|R| n90["90"]
```

*How to read the diagram:* `L` and `R` labels on directed edges denote `left` and `right` child pointers. Reading keys in inorder gives `5, 10, 15, 20, 30, 40, 45, 60, 65, 70, 85, 90`.

Let us trace deleting `45`, `85`, `20`, and `60` in sequence:

> [!example] Worked example — Sequential deletions on the Slide 16 tree (`S16–S22`)
> 1. **Delete `45` (Case 1 — leaf)**: Search `60 -> 20 -> 40 -> 45`. Both children of `45` are `nullptr`. Set `40->right = nullptr` and `delete 45`.
> 2. **Delete `85` (Case 2 — one child)**: Search `60 -> 70 -> 85`. Node `85` has `left == nullptr` and `right == 90`. Parent `70` adopts `90` (`70->right = 90`), and `85` is freed.
> 3. **Delete `20` (Case 3 — two children)**: Search `60 -> 20`. Initialize `prev = 20`, `succ = 40`. Loop once: `prev = 40`, `succ = 30`. Now `succ->left == nullptr`. Copy `20->key = 30`. Since `prev != del`, set `40->left = succ->right` (`nullptr`) and `delete 30`.
> 4. **Delete `60` (Case 3 — root with two children)**: `del = 60`. Initialize `prev = 60`, `succ = 70`. Loop once: `prev = 70`, `succ = 65`. Copy `60->key = 65`. Since `prev != del`, set `70->left = succ->right` (`nullptr`) and `delete 65`.

After all four deletions, the tree has 8 nodes with inorder sequence `5, 10, 15, 30, 40, 65, 70, 90`:

```mermaid
flowchart TD
    n65["65"] -->|L| n30["30"]
    n65 -->|R| n70["70"]
    n30 -->|L| n10["10"]
    n30 -->|R| n40["40"]
    n10 -->|L| n5["5"]
    n10 -->|R| n15["15"]
    n70 -->|R| n90["90"]
```

Notice what happens next if you now delete `65` from this resulting tree: `del = 65`, `prev = 65`, `succ = 70`. Because `70->left == nullptr`, the `while` loop never executes (`prev == del`). Copying `65->key = 70` and executing `prev->right = succ->right` attaches `90` directly as the right child of the new root `70`.

Now check **Slide 23's variant** (`S23`), which adds `35` as the right child of `30` (`40->left` is `30`, and `30->right` is `35`) before deleting `20`:

| Step / Tree | Deleted key | Case | `prev` | `succ` | Pointer rewired | Resulting inorder |
| --- | --- | --- | --- | --- | --- | --- |
| Slide 16 step 1 | `45` | Leaf | `40` | `—` | `40->right = nullptr` | `5 10 15 20 30 40 60 65 70 85 90` |
| Slide 16 step 2 | `85` | 1 child | `70` | `—` | `70->right = 90` | `5 10 15 20 30 40 60 65 70 90` |
| Slide 16 step 3 | `20` | 2 children | `40` | `30` | `40->left = nullptr` | `5 10 15 30 40 60 65 70 90` |
| Slide 16 step 4 | `60` | 2 children | `70` | `65` | `70->left = nullptr` | `5 10 15 30 40 65 70 90` |
| Slide 23 variant | `20` | 2 children | `40` | `30` | `40->left = 35` | `5 10 15 30 35 40 45 60 65 70 85` |

In Slide 23, `succ = 30` is NOT a leaf—it carries right child `35`. Setting `prev->left = succ->right` seamlessly promotes `35` into `40->left`, preserving `30 < 35 < 40`.

<details>
<summary>Check yourself — What breaks if you delete 20 in Slide 23 without saving succ->right?</summary>

If you simply set `40->left = nullptr` instead of `40->left = succ->right` before deleting `30`, node `35` (and any subtree attached beneath `35`) is disconnected from the tree and leaked from heap memory.

</details>

## 3. Tree Efficiency, Height Bounds, and Balance Factors

*Theory — S24–S32*

### 3.1 Height bounds and node counts

Because every BST search, insertion, and deletion follows one path from the root downward, performing one key comparison per node visited, **the worst-case number of comparisons equals the height $H$ of the tree** (`S27`, `S30–S31`). Using the deck's **1-based node-count height** ($H = 0$ for empty, $H = 1$ for a single root):

1. **Minimum nodes for height $H$**: To reach height $H$ with as few nodes as possible, place exactly one node at each level (`S24`, `S26`):
   $$N_{\min}(H) = H$$
   This is a **skewed chain** (a linear linked list in disguise), yielding $O(N)$ worst-case search (`S24`, `S32`).
2. **Maximum nodes for height $H$**: A **full binary tree** packs every level $k \in \{1, 2, \dots, H\}$ completely with $2^{k-1}$ nodes (`S24–S25`):
   - Level 1: $2^1 - 1 = 1$ total node
   - Level 2: $2^2 - 1 = 3$ total nodes
   - Level 3: $2^3 - 1 = 7$ total nodes
   In general, $\sum_{k=1}^{H} 2^{k-1} = 2^H - 1$:
   $$N_{\max}(H) = 2^H - 1$$
3. **Minimum height for $N \ge 1$ nodes**: Since $N$ nodes must fit within $N_{\max}(H) = 2^H - 1$, we need $2^H - 1 \ge N$, i.e., $2^H \ge N + 1$. Taking $\log_2$ and enforcing an integer height gives:
   $$H_{\min}(N) = \lceil \log_2(N + 1) \rceil = \lfloor \log_2 N \rfloor + 1$$
   Meanwhile, the maximum height for $N$ nodes is $H_{\max}(N) = N$ (`S26`).

> [!note] Supplementary — Slide shorthand "log2 N + 1" and height conventions (`S24–S26`)
> Slide 26 prints the minimum height for $N$ nodes informally as `log2 N + 1` without floor brackets. Because tree height is an integer, the exact value is $\lfloor \log_2 N \rfloor + 1$ (equivalently $\lceil \log_2(N+1) \rceil$). For example, with $N = 6$, $\log_2 6 + 1 \approx 3.585$, whereas the true minimum height is $\lfloor \log_2 6 \rfloor + 1 = 2 + 1 = 3$ (a height-3 binary tree holds up to $2^3 - 1 = 7$ nodes, so 6 nodes easily fit in 3 levels). Note also that textbooks defining height by **edge count** ($h_{\text{edge}} = H - 1$) write $N_{\max} = 2^{h_{\text{edge}}+1} - 1$ and $h_{\text{edge, min}} = \lfloor \log_2 N \rfloor$.

Slide 31 illustrates this contrast concretely with the same 7 keys $\{10, 20, 30, 40, 50, 60, 70\}$ (`S31`): arranged with root `40` (`20 -> 10, 30` and `60 -> 50, 70`), the height is $H = 3$, matching binary search ($\le 3$ comparisons). Inserted in ascending order (`10 -> 20 -> 30 -> 40 -> 50 -> 60 -> 70`), the height is $H = 7$, requiring up to 7 comparisons.

### 3.2 Balance factors and why standard BSTs degenerate

To quantify whether a binary tree is drifting toward linear cost, compute the **balance factor (BF)** of each node $u$ as the height difference between its left and right subtrees (`S27`):

$$\text{BF}(u) = H_L(u) - H_R(u)$$

*(Note: some texts define $\text{BF}(u) = H_R - H_L$; the sign flips, but the magnitude condition $|\text{BF}(u)| \le 1$ is identical.)*

- **Strict balance (`BF = 0` everywhere)** (`S28`): Every node has equal left and right heights. This only occurs when $N = 2^H - 1$, making it impossible for arbitrary sizes like $N = 4$ or $N = 6$.
- **Height-balanced (relaxed definition)** (`S28`): A binary tree is balanced if **at every node** $u$, $\text{BF}(u) \in \{-1, 0, +1\}$ (equivalently, left and right subtree heights differ by at most 1) AND both subtrees are themselves balanced.

Why does a standard BST lose balance over time? Sorted or nearly sorted inserts always extend the deepest spine, driving $|\text{BF}|$ arbitrarily high (`S12`). Worse, even on an initially balanced tree, long sequences of deletions that consistently replace two-child nodes with the **inorder successor** bias shrinking toward right subtrees, gradually skewing the tree toward $O(N)$ height. Rather than periodically rebuilding a standard BST, we turn to **self-balancing search trees**: **2-3 trees**, **2-3-4 trees**, **Red-Black trees**, and **AVL trees** (`S32`).

<details>
<summary>Check yourself — Compute H_min(1000) and the balance factor of root 60 in Slide 16's initial tree</summary>

1. For $N = 1{,}000$ nodes, $H_{\min}(1000) = \lfloor \log_2 1000 \rfloor + 1 = 9 + 1 = 10$ (since $2^9 = 512 \le 1000 < 1024 = 2^{10}$). By contrast, sorted insertion creates $H = 1000$.
2. In Slide 16's initial tree, root `60`'s left subtree (`20 -> {10, 40} -> {5, 15, 30, 45}`) has height $H_L = 3$, and its right subtree (`70 -> {65, 85 -> 90}`) also has height $H_R = 3$. Therefore $\text{BF}(60) = 3 - 3 = 0$. However, node `85` has $H_L = 0, H_R = 1$, giving $\text{BF}(85) = -1$ (still within $\{-1, 0, +1\}$).

</details>

## 4. 2-3 Trees: Perfect Height Balance via Multi-Key Nodes

*Theory — S33–S51*

### 4.1 Node types, ordering invariants, and equal leaf depth

Instead of restricting every node to 1 key and at most 2 children, a **2-3 search tree** lets nodes store **1 or 2 keys** and internal nodes branch **2 or 3 ways** (`S33–S35`):

- **2-node**: holds **1 key** $k$, and is either a **leaf** (0 children) or an internal node with **2 children** (`left`, `right`) satisfying (`S35`, `S37`):
  $$\text{keys}(\text{left}) < k < \text{keys}(\text{right})$$
- **3-node**: holds **2 sorted keys** $k_1 < k_2$, and is either a **leaf** (0 children) or an internal node with **3 children** (`left`, `middle`, `right`) satisfying (`S35`, `S38`):
  $$\text{keys}(\text{left}) < k_1 < \text{keys}(\text{middle}) < k_2 < \text{keys}(\text{right})$$
- **Perfect height balance**: **every leaf lies at the exact same depth from the root** (`S32–S33`). There are no "half-empty" internal nodes with 1 child; every internal node has full 2-way or 3-way branching.

Because every level has at least a branching factor of 2 and at most 3, a 2-3 tree of $N$ keys has height $H$ bounded strictly between $\lceil \log_3(N+1) \rceil$ and $\lfloor \log_2(N+1) \rfloor$ (with up to 2 keys per node, even fewer levels can hold $N$ keys). Searching compares at most 2 keys per node down one root-to-leaf path, guaranteeing **$O(\log N)$ worst-case lookup** (`S33–S34`).

Look at Slide 36's 16-key 2-3 tree (`S36`):

```mermaid
flowchart TD
    r["50 | 90"] -->|L| n20["20"]
    r -->|M| n70["70"]
    r -->|R| n120_150["120 | 150"]
    n20 -->|L| n10["10"]
    n20 -->|R| n30_40["30 | 40"]
    n70 -->|L| n60["60"]
    n70 -->|R| n80["80"]
    n120_150 -->|L| n100_110["100 | 110"]
    n120_150 -->|M| n130_140["130 | 140"]
    n120_150 -->|R| n160["160"]
```

*How to read the diagram:* Boxes with `a | b` are 3-nodes ($k_1 = a, k_2 = b$); edge labels `L`, `M`, `R` indicate left, middle, and right subtrees. Every leaf (`10`, `30 | 40`, `60`, `80`, `100 | 110`, `130 | 140`, `160`) sits at level 3.

- **Searching** `135`: At root `[50 | 90]`, $135 > 90 \implies$ follow `R` to `[120 | 150]`. Since $120 < 135 < 150 \implies$ follow `M` to `[130 | 140]`. Neither key equals `135` at this leaf, so `135` is absent.
- **Inorder traversal**: At a 2-node, visit `left`, $k$, `right`. At a 3-node, visit `left`, $k_1$, `middle`, $k_2$, `right`. On Slide 36's tree, this yields `10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160` in sorted order.

### 4.2 Bottom-up insertion and node splitting

How does a 2-3 tree insert new keys while keeping every leaf at identical depth? Every insertion **starts at a leaf**, then repairs overflows **from the bottom up** (`S40`, `S46–S51`):

1. **Locate the target leaf**: Search for the new key $x$ down to the leaf where search terminates (`S46`). (Ignore if $x$ already exists.)
2. **Leaf has 1 key (2-node)**: Absorb $x$ in sorted order; the leaf becomes a 3-node and we are done (`S40`, `S46`).
3. **Leaf has 2 keys (3-node) — Split the leaf**: Adding $x$ temporarily forms 3 sorted keys $(a < b < c)$. A 2-3 node cannot hold 3 keys (`S41`, `S46`). Split the leaf into two 2-nodes holding $[a]$ and $[c]$, and **promote** the middle key $b$ upward to the parent (`S47`).
   - If the parent is a 2-node (1 key), it absorbs $b$ and attaches $[a]$ and $[c]$ cleanly as two of its three children. Done (`S47`).
4. **Parent also has 2 keys (3-node) — Split an internal node**: Pushing $b$ into a 3-node parent temporarily creates 3 sorted keys $(p_1 < p_2 < p_3)$ and **4 children** $(C_0, C_1, C_2, C_3)$ (`S48`). Split the parent into two 2-nodes (`S49`):
   - Left internal 2-node $[p_1]$ inherits the two leftmost children $(C_0, C_1)$.
   - Right internal 2-node $[p_3]$ inherits the two rightmost children $(C_2, C_3)$.
   - Middle key $p_2$ is promoted upward to the grandparent recursively (`S49–S50`).
5. **Cascading to the root — Height grows from the top**: If every ancestor along the root-to-leaf path was a 3-node, splitting reaches the root (`S50–S51`). Split the root into two 2-node children $[r_1]$ and $[r_3]$, and create a **new 2-node root** $[r_2]$ above them (`S51`). Because a new root sits above *all* existing leaves equally, **every leaf's depth increases by 1 simultaneously**, preserving perfect balance (`S50`).

### 4.3 Step-by-step insertion trace (lecture sequence and standalone sequence)

Trace the lecture example (`S39–S45`), starting from the base tree with root `[30]` and leaves `[10 | 20]` and `[40]`, then inserting `39`, `38`, `37`, `36`:

> [!example] Worked example — Lecture insertion trace (`S39–S45`)
> 1. **Insert `39`**: Search goes right from `30` to leaf `[40]`. Since `[40]` has 1 key, it absorbs `39` $\to$ `[39 | 40]`.
> 2. **Insert `38`**: Search reaches `[39 | 40]`, temporarily forming `(38, 39, 40)`. Split into leaves `[38]` and `[40]`, and promote `39` to parent `[30]`. Parent becomes 3-node `[30 | 39]` with children `[10 | 20]`, `[38]`, `[40]` (`S41–S42`).
> 3. **Insert `37`**: Search at `[30 | 39]` takes `M` (`30 < 37 < 39`) to `[38]`. Leaf `[38]` absorbs `37` $\to$ `[37 | 38]` (`S43`).
> 4. **Insert `36`**: Search takes `M` to `[37 | 38]`, temporarily forming `(36, 37, 38)`. Split into leaves `[36]` and `[38]`, and promote `37` to root `[30 | 39]` (`S44`). Now the root temporarily holds `(30, 37, 39)` with 4 children `([10 | 20], [36], [38], [40])` (`S45`). Split the root: new root `[37]`, left child `[30]` (taking `[10 | 20]` and `[36]`), right child `[39]` (taking `[38]` and `[40]`). Height increases from 2 to 3 uniformly!

Before `36` (after `39, 38, 37`) vs. after `36` splits the root:

```mermaid
flowchart TD
    subgraph Before36["Before inserting 36 (height 2)"]
        b_r["30 | 39"] -->|L| b_l["10 | 20"]
        b_r -->|M| b_m["37 | 38"]
        b_r -->|R| b_rt["40"]
    end
    subgraph After36["After inserting 36 (height 3)"]
        a_r["37"] -->|L| a_30["30"]
        a_r -->|R| a_39["39"]
        a_30 -->|L| a_1020["10 | 20"]
        a_30 -->|R| a_36["36"]
        a_39 -->|L| a_38["38"]
        a_39 -->|R| a_40["40"]
    end
```

*How to read the diagram:* On the left (`Before36`), root `30 | 39` is a 3-node with three leaves at depth 2. On the right (`After36`), promoting `37` splits the root into `[37]`, pushing `[30]` and `[39]` down to level 2 and all four leaves to level 3.

> [!note] Supplementary — Slide 39's initial diagram and standalone `39, 40, 38, 37, 36`
> Slide 39 says *"try to insert 39 and 40 into the following tree"*, while `40` is already drawn in the left-hand diagram (`[30]` with children `[10 | 20]` and `[40]`). In code, inserting `{10, 30, 40, 20}` into an empty 2-3 tree reproduces Slide 39's exact base tree, after which inserting `39, 38, 37, 36` matches `S39–S45` identically.
>
> If instead you insert `39, 40, 38, 37, 36` into a **brand-new empty** 2-3 tree: `39` $\to$ `[39]`; `40` $\to$ `[39 | 40]`; `38` overflows `[38, 39, 40]` into root `[39]` with `[38]` and `[40]`; `37` joins `[38]` $\to$ `[37 | 38]`; `36` overflows `[36, 37, 38]` and promotes `37` into `[39]`, finishing as root `[37 | 39]` with three leaves `[36]`, `[38]`, `[40]` (height 2).

### 4.4 Conceptual outline of 2-3 tree deletion

*(Supplementary expansion of `S33`)*

Just as insertion splits full nodes upward so height only grows at the root, deletion prevents any leaf from vanishing at a shallow depth so height only **shrinks** at the root:

1. **Swap internal targets to a leaf**: If the target key lies in an internal node, swap it with its inorder successor (leftmost key in the subtree immediately to its right), reducing every deletion to removing a key from a **leaf** (mirroring BST deletion!).
2. **Delete from a 3-node leaf**: Removing one key leaves a valid 2-node leaf. Done.
3. **Delete from a 2-node leaf (underflow)**: Removing its sole key leaves an empty node, violating equal leaf depth. Repair underflow from the parent and an adjacent sibling:
   - **Borrow (redistribute)**: If an adjacent sibling is a 3-node, rotate the parent's separating key down into the empty node and move the nearest key from the 3-node sibling up to replace the parent separator. All leaf depths remain intact.
   - **Merge**: If adjacent siblings are 2-nodes, pull the parent's separating key down and merge it with the 2-node sibling into a single 3-node. This removes one key (and one child slot) from the parent; if the parent was a 2-node, underflow propagates upward. If underflow empties the root, its sole merged child becomes the new root—shrinking the height of the entire tree by 1 uniformly.

<details>
<summary>Check yourself — When does a 2-3 tree increase or decrease in height?</summary>

A 2-3 tree increases height by 1 **only** when a split cascades all the way to a 3-node root, creating a new 2-node root above the two split halves (`S51`). Symmetrically, it decreases height by 1 **only** when underflow merges cascade all the way to a 2-node root, making the merged child the new root.

</details>

## 5. Practice — Runnable C++17 BST Deletion & 2-3 Tree Simulator

*Practice — Verified standalone C++17 implementation matching `S9`, `S16–S23`, and `S39–S45`*

The program below implements both structures cleanly with RAII destructors (no leaked nodes):

1. `BST` implements pass-by-reference recursive insertion (`S9`) and 5-case removal with the iterative `prev` + `succ` loop (`S14–S22`), including the `prev == del` (`succ == del->right`) special case. It reproduces Slide 16's deletion sequence (`45, 85, 20, 60`) and Slide 23's `35`-child variant.
2. `TwoThreeTree` implements recursive bottom-up insertion with 2-node absorption and 3-node leaf/internal/root splitting (`S46–S51`), verifying both the lecture trace (`S39–S45`) and the standalone `39, 40, 38, 37, 36` sequence.

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

// ---------------- Binary Search Tree ----------------
struct BSTNode {
    int key;
    BSTNode* left = nullptr;
    BSTNode* right = nullptr;
    explicit BSTNode(int k) : key(k) {}
};

class BST {
public:
    ~BST() { destroy(root_); }

    void insert(int key) { insertRec(root_, key); }
    bool remove(int key) { return removeRec(root_, key); }

    int height() const { return heightRec(root_); }

    void printInorder(const char* label) const {
        std::cout << label << " (h=" << height() << "): ";
        inorderRec(root_);
        std::cout << "\n";
    }

private:
    BSTNode* root_ = nullptr;

    static void destroy(BSTNode* node) {
        if (!node) return;
        destroy(node->left);
        destroy(node->right);
        delete node;
    }

    // Pass-by-reference mutates parent's child link (or root_) directly.
    static void insertRec(BSTNode*& node, int key) {
        if (!node) {
            node = new BSTNode(key);
            return;
        }
        if (key < node->key) insertRec(node->left, key);
        else if (key > node->key) insertRec(node->right, key);
    }

    static bool removeRec(BSTNode*& node, int key) {
        if (!node) return false;
        if (key < node->key) return removeRec(node->left, key);
        if (key > node->key) return removeRec(node->right, key);

        // Found target node
        if (!node->left && !node->right) {
            // Case 1: leaf
            delete node;
            node = nullptr;
        } else if (!node->left || !node->right) {
            // Case 2: one child (parent adopts child)
            BSTNode* child = node->left ? node->left : node->right;
            delete node;
            node = child;
        } else {
            // Case 3: two children -> iterative inorder successor with prev pointer
            BSTNode* prev = node;
            BSTNode* succ = node->right;
            while (succ->left) {
                prev = succ;
                succ = succ->left;
            }
            node->key = succ->key;
            // Special case: right child itself is the inorder successor
            if (prev == node) {
                prev->right = succ->right;
            } else {
                prev->left = succ->right;
            }
            delete succ;
        }
        return true;
    }

    static int heightRec(const BSTNode* node) {
        if (!node) return 0; // 1-based node-count height
        return 1 + std::max(heightRec(node->left), heightRec(node->right));
    }

    static void inorderRec(const BSTNode* node) {
        if (!node) return;
        inorderRec(node->left);
        std::cout << node->key << ' ';
        inorderRec(node->right);
    }
};

// ---------------- 2-3 Search Tree ----------------
struct TTNode {
    int count = 0;                 // 1 (2-node) or 2 (3-node)
    int keys[3] = {0, 0, 0};       // 3rd slot used temporarily during split
    TTNode* child[4] = {nullptr, nullptr, nullptr, nullptr};

    bool isLeaf() const { return child[0] == nullptr; }
};

class TwoThreeTree {
public:
    ~TwoThreeTree() { destroy(root_); }

    bool search(int key) const {
        TTNode* cur = root_;
        while (cur) {
            if (key == cur->keys[0] || (cur->count == 2 && key == cur->keys[1])) {
                return true;
            }
            if (key < cur->keys[0]) cur = cur->child[0];
            else if (cur->count == 1 || key < cur->keys[1]) cur = cur->child[1];
            else cur = cur->child[2];
        }
        return false;
    }

    void insert(int key) {
        if (!root_) {
            root_ = new TTNode;
            root_->count = 1;
            root_->keys[0] = key;
            return;
        }
        int promoted = 0;
        TTNode* rightSplit = nullptr;
        if (insertRec(root_, key, promoted, rightSplit)) {
            // Root overflowed -> create new root above (height grows from top)
            TTNode* newRoot = new TTNode;
            newRoot->count = 1;
            newRoot->keys[0] = promoted;
            newRoot->child[0] = root_;
            newRoot->child[1] = rightSplit;
            root_ = newRoot;
        }
    }

    void printInorder(const char* label) const {
        std::cout << label << ": ";
        inorderRec(root_);
        std::cout << "\n";
    }

    void printLevels(const char* label) const {
        std::cout << label << ":\n";
        if (!root_) {
            std::cout << "  (empty)\n";
            return;
        }
        std::queue<TTNode*> q;
        q.push(root_);
        int level = 1;
        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            std::cout << "  L" << level++ << ": ";
            for (int i = 0; i < sz; ++i) {
                TTNode* n = q.front();
                q.pop();
                std::cout << "[" << n->keys[0];
                if (n->count == 2) std::cout << " " << n->keys[1];
                std::cout << "] ";
                if (!n->isLeaf()) {
                    for (int c = 0; c <= n->count; ++c) q.push(n->child[c]);
                }
            }
            std::cout << "\n";
        }
    }

private:
    TTNode* root_ = nullptr;

    static void destroy(TTNode* node) {
        if (!node) return;
        for (int i = 0; i < 4; ++i) destroy(node->child[i]);
        delete node;
    }

    static bool insertRec(TTNode* node, int key, int& promoted, TTNode*& rightSplit) {
        // Ignore duplicate keys
        if (key == node->keys[0] || (node->count == 2 && key == node->keys[1])) {
            return false;
        }

        if (node->isLeaf()) {
            return addAndMaybeSplit(node, key, nullptr, 0, promoted, rightSplit);
        }

        int idx = 0;
        if (key < node->keys[0]) idx = 0;
        else if (node->count == 1 || key < node->keys[1]) idx = 1;
        else idx = 2;

        int childPromoted = 0;
        TTNode* childRight = nullptr;
        if (!insertRec(node->child[idx], key, childPromoted, childRight)) {
            return false;
        }
        return addAndMaybeSplit(node, childPromoted, childRight, idx + 1, promoted, rightSplit);
    }

    static bool addAndMaybeSplit(
        TTNode* node, int key, TTNode* newChild, int childPos,
        int& promoted, TTNode*& rightSplit
    ) {
        // Find insertion slot among existing 1 or 2 keys
        int pos = node->count;
        while (pos > 0 && key < node->keys[pos - 1]) {
            node->keys[pos] = node->keys[pos - 1];
            --pos;
        }
        node->keys[pos] = key;

        // Shift child pointers if inserting into an internal node
        if (!node->isLeaf()) {
            for (int i = node->count + 1; i > childPos; --i) {
                node->child[i] = node->child[i - 1];
            }
            node->child[childPos] = newChild;
        }

        if (node->count == 1) {
            node->count = 2;
            return false; // Absorbed cleanly
        }

        // Node now temporarily holds 3 keys (and 4 children if internal): split!
        promoted = node->keys[1];

        TTNode* right = new TTNode;
        right->count = 1;
        right->keys[0] = node->keys[2];
        if (!node->isLeaf()) {
            right->child[0] = node->child[2];
            right->child[1] = node->child[3];
        }

        node->count = 1;
        node->keys[1] = 0;
        node->keys[2] = 0;
        node->child[2] = nullptr;
        node->child[3] = nullptr;

        rightSplit = right;
        return true;
    }

    static void inorderRec(const TTNode* node) {
        if (!node) return;
        if (node->isLeaf()) {
            std::cout << node->keys[0] << ' ';
            if (node->count == 2) std::cout << node->keys[1] << ' ';
            return;
        }
        inorderRec(node->child[0]);
        std::cout << node->keys[0] << ' ';
        inorderRec(node->child[1]);
        if (node->count == 2) {
            std::cout << node->keys[1] << ' ';
            inorderRec(node->child[2]);
        }
    }
};

int main() {
    std::cout << "=== 1. BST Deletions (Slide 16 tree) ===\n";
    BST bst;
    for (int x : {60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 90}) bst.insert(x);
    bst.printInorder("Initial");
    bst.remove(45);
    bst.printInorder("After remove 45 (leaf)");
    bst.remove(85);
    bst.printInorder("After remove 85 (1-child)");
    bst.remove(20);
    bst.printInorder("After remove 20 (2-child)");
    bst.remove(60);
    bst.printInorder("After remove 60 (root, 2-child)");

    std::cout << "\n=== 2. BST 2-child edge cases (Slide 23 & succ==right) ===\n";
    BST bst2;
    for (int x : {60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 35}) bst2.insert(x);
    bst2.printInorder("Slide 23 initial");
    bst2.remove(20); // succ is 30, which has right child 35
    bst2.printInorder("After remove 20 (succ 30 had right child 35)");
    bst2.remove(65);
    bst2.remove(60); // succ is 70 == root->right
    bst2.printInorder("After remove 65, then 60 (succ == del->right)");

    std::cout << "\n=== 3. 2-3 Tree Lecture Trace (base {10,30,40,20} + 39,38,37,36) ===\n";
    TwoThreeTree ttLecture;
    for (int x : {10, 30, 40, 20}) ttLecture.insert(x);
    ttLecture.printLevels("Base tree");
    for (int x : {39, 38, 37, 36}) {
        ttLecture.insert(x);
        std::cout << "-- Insert " << x << " --\n";
        ttLecture.printLevels("Levels");
    }
    ttLecture.printInorder("Sorted inorder");

    std::cout << "\n=== 4. 2-3 Tree Standalone Sequence (39, 40, 38, 37, 36) ===\n";
    TwoThreeTree ttFresh;
    for (int x : {39, 40, 38, 37, 36}) ttFresh.insert(x);
    ttFresh.printLevels("Final levels");
    ttFresh.printInorder("Sorted inorder");
    std::cout << "Search 37: " << ttFresh.search(37)
              << ", Search 35: " << ttFresh.search(35) << "\n";
    return 0;
}
```

Compiled with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`, the program exits with code `0`, zero compiler warnings, and zero AddressSanitizer/UBSan memory leaks or errors:

```text
=== 1. BST Deletions (Slide 16 tree) ===
Initial (h=4): 5 10 15 20 30 40 45 60 65 70 85 90 
After remove 45 (leaf) (h=4): 5 10 15 20 30 40 60 65 70 85 90 
After remove 85 (1-child) (h=4): 5 10 15 20 30 40 60 65 70 90 
After remove 20 (2-child) (h=4): 5 10 15 30 40 60 65 70 90 
After remove 60 (root, 2-child) (h=4): 5 10 15 30 40 65 70 90 

=== 2. BST 2-child edge cases (Slide 23 & succ==right) ===
Slide 23 initial (h=5): 5 10 15 20 30 35 40 45 60 65 70 85 
After remove 20 (succ 30 had right child 35) (h=4): 5 10 15 30 35 40 45 60 65 70 85 
After remove 65, then 60 (succ == del->right) (h=4): 5 10 15 30 35 40 45 70 85 

=== 3. 2-3 Tree Lecture Trace (base {10,30,40,20} + 39,38,37,36) ===
Base tree:
  L1: [30] 
  L2: [10 20] [40] 
-- Insert 39 --
Levels:
  L1: [30] 
  L2: [10 20] [39 40] 
-- Insert 38 --
Levels:
  L1: [30 39] 
  L2: [10 20] [38] [40] 
-- Insert 37 --
Levels:
  L1: [30 39] 
  L2: [10 20] [37 38] [40] 
-- Insert 36 --
Levels:
  L1: [37] 
  L2: [30] [39] 
  L3: [10 20] [36] [38] [40] 
Sorted inorder: 10 20 30 36 37 38 39 40 

=== 4. 2-3 Tree Standalone Sequence (39, 40, 38, 37, 36) ===
Final levels:
  L1: [37 39] 
  L2: [36] [38] [40] 
Sorted inorder: 36 37 38 39 40 
Search 37: 1, Search 35: 0
```

Notice how the output matches every hand trace: in section 1, `h=4` holds throughout `45, 85, 20, 60`; in section 2, removing `20` from Slide 23 drops height from `5` to `4` because `35` moves up into `30`'s old level (`40->left = 35`); and in section 3, inserting `36` triggers the cascading split that turns `[30 39]` into root `[37]` above `[30]` and `[39]`.

## Common misconceptions and important distinctions

- **Assuming the inorder successor is always a leaf** — The inorder successor has no *left* child, because otherwise a smaller node would exist in the right subtree (`S20`). However, it can have a **right child** (as node `30` has child `35` in `S23`). Setting `prev->left = nullptr` instead of `prev->left = succ->right` drops that subtree.
- **Forgetting the `succ == del->right` branch** — When `del->right->left == nullptr`, `prev` stays equal to `del` (`S21`). Rewiring `prev->left` instead of `prev->right` overwrites `del->left` and breaks the tree.
- **Passing `Node*` by value in recursive insert/delete** — Writing `void insert(Node* root, int key)` modifies only a local stack copy of the pointer; either use `Node*&` or return `Node*` and assign `root->left = ...` (`S9–S10`).
- **Confusing 1-based and 0-based tree height** — Under the deck's 1-based height (`S24–S26`), a single root has $H = 1$ and $N_{\max} = 2^H - 1$. Under 0-based edge height, $h = 0$ for a single root and $N_{\max} = 2^{h+1} - 1$. Never mix the two in the same balance-factor or bound calculation.
- **Thinking a 2-3 tree adds leaves at the bottom on overflow** — Splitting pushes the middle key *upward* while keeping the two halves at the current level (`S47–S51`). Only a **root split** increases height, which preserves equal depth across every leaf.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How does recursive BST insert attach a new leaf? | Mutate the `nullptr` link via `Node*&` or return `Node*` to assign `parent->left`/`right` | Every BST insertion (`S8–S10`) |
| How are 0-, 1-, and 2-child BST deletions handled? | Leaf $\to$ `nullptr`; 1 child $\to$ adopt child; 2 children $\to$ copy inorder successor (or predecessor) and rewire `succ->right` | Deleting any existing BST key (`S14–S22`) |
| What bounds BST height and comparisons? | $H_{\min} = \lfloor \log_2 N \rfloor + 1$ (up to $2^H - 1$ nodes); $H_{\max} = N$ (skewed chain, $O(N)$) | 1-based node-count height (`S24–S31`) |
| When is a binary tree height-balanced? | At every node $u$, $\text{BF}(u) = H_L(u) - H_R(u) \in \{-1, 0, +1\}$ recursively | Relaxed BST balance definition (`S27–S28`) |
| How do 2-3 trees stay perfectly balanced? | 2-nodes (1 key, 2 children) and 3-nodes (2 keys, 3 children) split bottom-up; height grows only at root split | Arbitrary insertion sequences (`S33–S51`) |

## Key terms

| Term | Meaning |
| --- | --- |
| Inorder successor | The smallest key strictly greater than a node's key; in a BST with two children, the leftmost node of its right subtree (`S19–S20`). |
| `prev` pointer | Trailing parent pointer updated alongside the search cursor (`prev = succ; succ = succ->left`) to rewire `succ`'s parent link in one pass (`S22`). |
| Skewed (degenerate) tree | A BST where nodes form a single chain ($N = H$), reducing search/insert/delete to $O(N)$ like a linear linked list (`S12`, `S24`, `S32`). |
| Full binary tree | A binary tree of height $H$ containing the maximum $2^H - 1$ nodes, with every level completely filled (`S24–S25`). |
| Balance factor (`BF`) | $H_L - H_R$ at a node; relaxed height balance requires $\text{BF} \in \{-1, 0, +1\}$ at every node (`S27–S28`). |
| 2-node | A 2-3 tree node holding 1 key and either 0 children (leaf) or 2 children (`left < key < right`) (`S35`, `S37`). |
| 3-node | A 2-3 tree node holding 2 keys ($k_1 < k_2$) and either 0 children (leaf) or 3 children (`left < k_1 < middle < k_2 < right`) (`S35`, `S38`). |
| Node splitting | Resolving a 3-key overflow $(a, b, c)$ in a 2-3 tree by creating two 2-nodes $[a]$ and $[c]$ and promoting middle key $b$ upward (`S47–S51`). |

## Review questions

1. Explain why BST insertion never rearranges pointers in the middle of the tree, whereas BST deletion can require pointer rewiring at internal nodes.
2. Contrast `void insert(Node*& root, int key)` with `Node* insert(Node* root, int key)`: how does each update the parent's child pointer when a new leaf is created?
3. Why can a node with two children in a BST *not* simply be bypassed by linking both of its subtrees directly to its parent?
4. Prove that the inorder successor of a two-child BST node always has zero left children, and explain why it can still have a right child.
5. Starting from Slide 16's initial tree (`{60, 20, 70, 10, 40, 65, 85, 5, 15, 30, 45, 90}`), trace deleting `40` directly (before any other deletions). Which special case of two-child deletion is triggered?
6. Spot the bug in the following C++ snippet for two-child BST deletion:
   ```cpp
   Node* prev = del;
   Node* succ = del->right;
   while (succ->left) { prev = succ; succ = succ->left; }
   del->key = succ->key;
   prev->left = succ->right;
   delete succ;
   ```
7. A binary tree has 1-based height $H = 5$. What are the minimum and maximum numbers of nodes it can contain? What is the minimum 1-based height for $N = 20$ nodes?
8. Compute the balance factor $\text{BF}(u) = H_L(u) - H_R(u)$ of node `20` and node `70` in Slide 16's initial tree. Is the entire initial tree height-balanced under the $\{-1, 0, +1\}$ rule?
9. Using Slide 36's 16-key 2-3 tree, trace inserting `125` and then inserting `122`. Which node splits, and what happens to the parent?
10. Suppose you insert keys `1, 2, 3, 4, 5, 6, 7` in strictly ascending order into (a) a standard BST and (b) an initially empty 2-3 tree. Compare the resulting heights and explain why their search costs diverge as $N$ grows.

<details>
<summary>Supplementary — suggested answers</summary>

1. Insertion searches until it hits a `nullptr` child pointer, so the new node always becomes a leaf with no children below it (`S3`). Deletion can target an internal node that already owns one or two subtrees, so its parent's pointer and/or its replacement node's child links must be rewired to keep those subtrees connected in sorted order (`S13–S22`).
2. `Node*& root` passes an alias to the caller's pointer (`root_` or `parent->left`/`right`), so assigning `root = new Node(key)` modifies that pointer in place. `Node* insert(Node* root, int key)` passes a copy by value and returns the subtree root, so the caller mutates its pointer explicitly via `root->left = insert(root->left, key)` (`S9–S10`).
3. A parent node has only a single pointer slot (`left` or `right`) for the deleted node's position. It cannot hold references to both subtrees, and attaching one subtree arbitrarily beneath the other violates binary structure or the BST key-ordering invariant (`S17`).
4. If `succ` had a left child `L`, then `L` would lie in `del->right` and satisfy `L->key < succ->key`, contradicting that `succ` is the leftmost (minimum) node of `del->right` (`S20`). Nothing prevents `succ` from having keys greater than `succ->key` and smaller than `succ`'s parent, so `succ->right` can be non-null (`S22`).
5. Node `40` has two children (`30` and `45`). Its right child `45` has `left == nullptr`, so `succ == 45 == del->right` (`prev == del`, triggering the `S21` special case). `40->key` becomes `45`, `40->right` is set to `45->right` (`nullptr`), and `45` is freed.
6. When `del->right->left == nullptr`, the `while` loop never executes, so `prev == del`. The line `prev->left = succ->right;` overwrites `del->left` instead of `del->right`, losing the entire left subtree of `del` and leaving `del->right` dangling after `delete succ`. Fix it by branching on `if (prev == del) prev->right = succ->right; else prev->left = succ->right;`.
7. Minimum nodes for $H = 5$: $N_{\min} = 5$. Maximum nodes: $N_{\max} = 2^5 - 1 = 31$. For $N = 20$ nodes, $H_{\min}(20) = \lfloor \log_2 20 \rfloor + 1 = 4 + 1 = 5$ (since $2^4 - 1 = 15 < 20 \le 31 = 2^5 - 1$).
8. At `20`, $H_L = 2$ (`10 -> {5, 15}`) and $H_R = 2$ (`40 -> {30, 45}`), so $\text{BF}(20) = 0$. At `70`, $H_L = 1$ (`65`) and $H_R = 2$ (`85 -> 90`), so $\text{BF}(70) = 1 - 2 = -1$. Every other node also has $\text{BF} \in \{-1, 0, +1\}$, so the initial Slide 16 tree is height-balanced.
9. In Slide 36's tree, `125` routes `R` (`[120 | 150]`) $\to$ `M` (`[130 | 140]`), overflowing `[130 | 140]` into `(125, 130, 140)`. It splits into `[125]` and `[140]` and promotes `130` to `[120 | 150]`. Next, `[120 | 150]` overflows into `(120, 130, 150)` with 4 children (`[100 | 110], [125], [140], [160]`), splitting into `[120]` (`[100 | 110], [125]`) and `[150]` (`[140], [160]`) and promoting `130` to root `[50 | 90]`. Because root `[50 | 90]` is also a 3-node, it overflows into `(50, 90, 130)` and splits into a new root `[90]` above `[50]` (children `[20]`, `[70]`) and `[130]` (children `[120]`, `[150]`), increasing tree height from 3 to 4. Afterward, `122` lands directly in leaf `[125]` $\to$ `[122 | 125]` with no split.
10. (a) Standard BST forms a right-skewed chain of height $H = 7$ ($O(N)$ search). (b) Inserting `1..7` into a 2-3 tree yields a perfectly balanced height-3 tree: root `[4]`, internal nodes `[2]` and `[6]`, leaves `[1]`, `[3]`, `[5]`, `[7]`. As $N$ grows, BST height grows linearly as $N$, whereas 2-3 tree height stays at $\Theta(\log N)$.

</details>

## References

- **dbtien** — *Data Structures: BST Operations & 2-3 Trees*, local lecture, slides 1–51 (`S1–S51`).

[[Library/data-structures-and-algorithms/trees-and-binary-search-trees|Previous · Trees and Binary Search Trees]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/balanced-search-trees|Next · Balanced Search Trees]]
