---
title: "Lecture 3 — Trees and Binary Search Trees"
note_id: data-structures-and-algorithms-trees-and-binary-search-trees
lang: en
type: article
description: "Why hierarchical trees resolve the Table ADT trade-off between fast search, dynamic updates, and sorted traversal, and how recursive BSTs work in C++17."
subject: data-structures-and-algorithms
order: 3
tags: ["data-structures", "algorithms", "trees", "binary-search-tree", "recursion"]
sources:
  - "dbtien — Data Structures: Trees & Binary Search Trees (local lecture, slides 1–44)"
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
> **Page convention** — References like **(S12)** point to slide 12 of the 44-slide lecture deck.
> **Reading order** — Start with the Table ADT motivation, then learn tree terminology and height conventions before tracing traversals and recursive Binary Search Tree (BST) algorithms. Read the visible explanation of each mechanism before opening the collapsed self-check boxes.
> **Lecture vs. Supplementary** — Main prose reconstructs the lecture's definitions, diagrams, and algorithms. Callouts labeled **Supplementary** clarify textbook convention differences (such as 1-based vs. 0-based height and *full* vs. *perfect* trees) and tighten pseudocode details into safe C++17.

> [!abstract] Source & scope
> Derived from *dbtien — Data Structures: Trees & Binary Search Trees (local lecture, slides 1–44)*. Covers why trees replace linear Table ADT structures, tree terminology, node-count height, full/complete/balanced classes, pointer and array representations, preorder/inorder/postorder traversals, and recursive BST operations (`insert`, `retrieve`, `height`, `destroy`). Deletion and self-balancing 2-3 trees appear in the next lecture. Author review is pending.

## Why this lecture matters

Imagine maintaining a live directory of staff records where users frequently look up a person by name, add new hires, remove departing staff, and occasionally print the entire directory in alphabetical order. A sorted array supports $O(\log N)$ binary search and $O(N)$ sorted printing, yet every insertion or deletion forces up to $N$ elements to shift. A linked list inserts in $O(1)$ once positioned, yet cannot jump to the middle, leaving search at $O(N)$. A hash table retrieves a key in $O(1)$ expected time, yet scatters keys across buckets so producing an alphabetical listing requires copying and sorting everything from scratch **(S2–S3)**.

Trees break this gridlock by arranging nodes in a **hierarchy** rather than a single line. A **Binary Search Tree (BST)** combines pointer-based dynamic allocation (no array shifting) with an ordering invariant across left and right branches (enabling $O(\log N)$ search when balanced and $O(N)$ sorted output via a single inorder walk).

**Roadmap**

1. Understand why linear and hashed Table ADT implementations hit a wall and how trees resolve the trade-off **(S1–S3, S38)**.
2. Master tree vocabulary, the lecture's 1-based height rule, and full/complete/balanced structural classes **(S4–S9, S15–S20)**.
3. Compare pointer-based binary nodes, general child-list trees, and array-indexed trees **(S21–S27)**.
4. Trace preorder, inorder, and postorder traversals and match each order to its classic application **(S28–S37)**.
5. Apply the BST ordering invariant to recursive `retrieve`, `insert`, `height`, and `destroy`, and see why insertion order governs height **(S10–S14, S39–S44)**.
6. Verify every algorithm with a complete, sanitizer-checked C++17 program **(S12, S32–S35, S41–S44)**.

**Prerequisites** — [[Library/data-structures-and-algorithms/recursion-and-recursive-lists|Recursion and Recursive Linked Lists]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] (recursive base cases, call-stack frames, and passing node pointers by reference `Node*&` to modify links cleanly).

## 1. Why trees? Solving the Table ADT dilemma

*Theory — S1–S3, S14, S38*

### 1.1 Comparing linear, hashed, and tree-based tables

An abstract **Table** (or dictionary) stores records indexed by a search key and must support `insert`, `remove`, `retrieve`, and sorted `display`. Every linear or hash-based container optimizes only part of this workload:

| Structure | Search (`retrieve`) | Insert / Remove (at known position) | Sorted traversal (`display`) | Key limitation |
| --- | --- | --- | --- | --- |
| Unsorted array | $O(N)$ | $O(1)$ append / $O(N)$ shift | $O(N \log N)$ (must sort first) | Slow lookup and slow sorted output |
| Unsorted linked list | $O(N)$ | $O(1)$ link update | $O(N \log N)$ (must sort) | No random access to midpoint |
| Sorted array | $O(\log N)$ binary search | $O(N)$ element shifting | $O(N)$ sequential scan | Contiguous shifting on updates |
| Hash table | $O(1)$ expected | $O(1)$ expected | $O(N \log N)$ (buckets unordered) | Destroys key order **(S2)** |
| Balanced BST | $O(\log N)$ | $O(\log N)$ pointer relink | $O(N)$ inorder walk | Requires balance to avoid $O(N)$ chains **(S3, S14)** |

Notice also the engineering caveat on **(S38)**: if $N$ is very small (for instance, a few dozen items), a simple sorted array or linked list can beat a BST in wall-clock speed because it avoids pointer overhead and complex balancing code. Trees earn their complexity when $N$ grows large and dynamic updates coexist with ordered queries.

<details>
<summary>Check yourself — Why can we not run binary search directly on a sorted singly linked list?</summary>

Binary search requires jumping directly to index $\lfloor (\text{low} + \text{high}) / 2 \rfloor$ in $O(1)$ time at each step. A linked list only stores a pointer to the next node, so reaching the middle node takes $\Theta(N)$ pointer hops, collapsing total search time back to $\Theta(N)$ **(S3)**. A BST restores $O(\log N)$ midpoint branching by explicitly storing `left` and `right` child pointers.

</details>

## 2. Tree terminology, height conventions, and structural classes

*Theory — S4–S9, S15–S20*

### 2.1 Core tree vocabulary

A **tree** represents hierarchical parent–child relationships among **nodes** connected by **directed edges** **(S4)**. If a directed edge runs from node $A$ to node $B$, then $A$ is the **parent** of $B$ and $B$ is a **child** of $A$. Unlike general graphs, every node in a tree has **at most one parent** **(S5)**, guaranteeing there are no cycles or multiple paths from the top.

- **Root**: the unique node with no parent **(S5–S6)**.
- **Leaf**: a node with no children **(S6)**. (A node with at least one child is an *internal node*.)
- **Siblings**: two or more nodes that share the same parent **(S5–S6)**.
- **Ancestor of $n$**: any node on the unique path from the root to $n$ **(S6)**.
- **Descendant of $n$**: any node reachable on a downward path from $n$ to a leaf **(S7)**.
- **Empty tree**: a tree containing zero nodes (`root == nullptr`) **(S7)**.
- **Subtree**: in general trees, a subtree of $n$ is the tree formed by a child of $n$ together with all of that child's descendants **(S7)**; when defining recursive binary tree algorithms, a node $u$ together with all of its descendants is also called the subtree rooted at $u$ **(S9)**.
- **Binary tree**: a tree in which every node has at most two children, designated **left child** (rooting the left subtree) and **right child** (rooting the right subtree) **(S8–S9)**.

> [!note] Supplementary — Inclusive vs. proper ancestors and descendants
> Some texts treat every node as an ancestor and descendant of itself (reflexive definition), while others exclude $n$ itself (*proper* ancestor / *proper* descendant). The path phrasing in **(S6–S7)** includes the endpoints unless "proper" is stated explicitly. Whenever a problem asks you to count ancestors, state whether $n$ itself is included.

### 2.2 Level and height: node-count vs. edge-count

How tall is a tree? Intuitively, you might count the edges between the root and the farthest leaf, or you might count the nodes along that path **(S15–S16)**. For the cleanest recursive algorithms, the lecture adopts the **1-based node-count convention** **(S7, S17)**:

1. If a tree is empty, its **height** is $0$.
2. The **root** has **level** $1$.
3. Every non-root node has $\text{level}(u) = \text{level}(\text{parent}(u)) + 1$.
4. The **height** of a non-empty tree is the maximum level among all its nodes—equivalently, the **number of nodes** on the longest path from the root to a leaf.

Written recursively for a binary tree $T$ with left subtree $T_L$ and right subtree $T_R$:

$$
h(T) = \begin{cases} 0 & \text{if } T = \emptyset \\ 1 + \max\bigl(h(T_L),\, h(T_R)\bigr) & \text{otherwise} \end{cases}
$$

Notice why this convention produces clean code: the base case returns `0`, and a single-node tree returns $1 + \max(0, 0) = 1$, matching its single level.

> [!note] Supplementary — Reconciling node-count (1-based) and edge-count (0-based) height
> Many algorithms textbooks (such as Cormen et al., CLRS) define height by **edge count**: an empty tree has height $-1$, a single-node tree has height $0$, and each link adds $1$. Slides **(S16–S17)** highlight this exact difference: two example trees of edge-heights $2$ and $4$ have node-heights $3$ and $5$ respectively. Always check which convention a question uses: $\text{height}_{\text{nodes}} = \text{height}_{\text{edges}} + 1$. Throughout this note, `height` follows the lecture's 1-based node count unless edge count is explicitly noted.

<details>
<summary>Check yourself — Under the lecture's 1-based convention, what are the level of the deepest node and the height of a chain of 5 nodes?</summary>

The root is at level 1, its child at level 2, and so on down to the leaf at level 5. Therefore, the maximum level is **5**, and the tree's node-count height is **5** (whereas its edge-count height would be $5 - 1 = 4$).

</details>

### 2.3 Full, complete, balanced, and skewed binary trees

Even with the exact same number of nodes $N$, binary trees can take drastically different shapes **(S15)**, which directly determines search speed:

- **Full binary tree** **(S8, S18)**: under height $h$ (1-based), all leaves sit at level $h$, and every node at level $< h$ has exactly $2$ children. Every level $k \in \{1, \dots, h\}$ is completely packed with $2^{k-1}$ nodes, so the total node count is:

$$
N_{\text{full}}(h) = \sum_{k=1}^{h} 2^{k-1} = 2^h - 1
$$

- **Complete binary tree** **(S19–S20)**: full up through level $h - 1$, and at the bottom level $h$, all nodes are filled consecutively from **left to right** with no gaps. Every full binary tree is automatically complete, whereas a complete binary tree is not necessarily full **(S20)**.
- **Balanced binary tree**: informally, the left and right subtrees of every node have roughly the same height so that overall height stays $h = \Theta(\log N)$ (specifically, in height-balanced AVL trees covered later, $|h(T_L) - h(T_R)| \le 1$ at every node).
- **Skewed (degenerate) binary tree**: each node has at most one child, forming a linear chain of height $h = N$.

```mermaid
flowchart TD
    subgraph Full["Full Binary Tree (h=3, N=7)"]
        F1((A)) --> F2((B))
        F1 --> F3((C))
        F2 --> F4((D))
        F2 --> F5((E))
        F3 --> F6((F))
        F3 --> F7((G))
    end

    subgraph Complete["Complete Binary Tree (h=4, N=10)"]
        C1((1)) --> C2((2))
        C1 --> C3((3))
        C2 --> C4((4))
        C2 --> C5((5))
        C3 --> C6((6))
        C3 --> C7((7))
        C4 --> C8((8))
        C4 --> C9((9))
        C5 --> C10((10))
    end

    subgraph Skewed["Right-Skewed Tree (h=4, N=4)"]
        S1((10)) --> S2((20))
        S2 --> S3((30))
        S3 --> S4((40))
    end
```

*How to read the diagram*: Left—all four leaves (`D, E, F, G`) sit at level 3 and levels 1–2 are saturated, making it both **full** and **complete**. Middle—levels 1–3 are full (7 nodes), and level 4 fills left-to-right (`8, 9, 10`), making it **complete** but not full. Right—every node has only a right child, collapsing height to $h = N = 4$.

> [!note] Supplementary — "Full" vs. "perfect" in external textbooks
> Outside this lecture series, authors such as Weiss and CLRS reserve **perfect binary tree** for a tree whose levels are all completely filled ($N = 2^h - 1$), and use **full** (or *strictly binary*) for any tree where every node has $0$ or $2$ children regardless of leaf depth. In this course's textbook tradition (Carrano & Henry / Dale), "full" means all leaves at level $h$ and 2 children above **(S18)**. Recognizing both naming conventions prevents confusion when reading external references.

## 3. Representing trees in memory

*Theory — S21–S27*

### 3.1 Pointer-based binary tree nodes and data layouts

The standard dynamic implementation links heap-allocated nodes via `left_child` and `right_child` pointers **(S21, S27)**:

```cpp
struct Node {
    Data value;
    Node* left_child;
    Node* right_child;
};
```

A `BinaryTree` class encapsulates a private `Node* root` initialized to `nullptr` for an empty tree **(S25–S26)**. Depending on how records are shared or grouped, **(S22–S24)** identify three practical node-payload variations:

| Payload field inside `Node` | When to choose it | Source |
| --- | --- | --- |
| `Data value;` | Each key corresponds to one self-contained record owned by the tree. | **(S21)** |
| `Data* ptr_value;` | Multiple trees (e.g., one indexed by name, another by ID) share the exact same underlying records without duplicating them. | **(S22)** |
| `LLLNode* head;` or `Data** array;` | Each search key maps to a collection of matching items (e.g., duplicate keys or category buckets); choose a linked list for dynamic growth or an array for compact indexed access. | **(S23–S24)** |

### 3.2 General trees and array-based binary trees

Not every tree has at most two children per node. For a **general tree** (like a company hierarchy where a manager oversees 3 or more departments), a fixed `left`/`right` pair cannot directly hold an unbounded number of children. Two standard representations solve this:

1. **Linked child list (or dynamic child vector)**: each node holds a pointer to a linked list (or `std::vector<Node*>`) of its children.
2. **First-child / next-sibling binary encoding**: each node stores just two pointers—`first_child` pointing to its leftmost child, and `next_sibling` pointing to the next child of the same parent—turning any general tree into a binary tree structure without wasting unused child slots.

Conversely, a **binary tree** can also be stored inside a contiguous **array** **(S21)** without storing `left`/`right` pointers at all, using index arithmetic to jump between parent and children:

- **0-based array indexing** (root at index `0`): for a node at index $i$, its left child is at $2i + 1$, its right child is at $2i + 2$, and its parent (for $i > 0$) is at $\lfloor (i - 1) / 2 \rfloor$.
- **1-based array indexing** (root at index `1`, index `0` unused): for a node at index $i$, its left child is at $2i$, its right child is at $2i + 1$, and its parent (for $i > 1$) is at $\lfloor i / 2 \rfloor$.

Why do BSTs almost always use pointers instead of arrays? In a **complete** binary tree of $N$ nodes, every slot from `0` to $N - 1$ (0-based) is occupied—zero wasted space, making arrays ideal for binary heaps. In a general BST, however, keys arriving in skewed order can stretch a tree of $N$ nodes to height $h = N$. In the array layout, a right-skewed chain follows indices $0 \to 2 \to 6 \to 14 \to \dots \to 2^N - 2$, demanding an array of size **$2^N - 1$** just to store $N$ nodes! For $N = 30$, that would require over a billion slots for 30 items.

<details>
<summary>Check yourself — In a 0-based array representation, at which indices do the children of the node at index 4 sit, and what happens if the tree is a right-skewed chain of 5 nodes?</summary>

For $i = 4$, the left child is at $2(4) + 1 = 9$ and the right child is at $2(4) + 2 = 10$. For a 5-node right-skewed chain, the nodes occupy indices $0, 2, 6, 14, 30$, forcing an array of length $2^5 - 1 = 31$ even though only 5 entries contain data (26 wasted slots).

</details>

## 4. Binary tree traversals: preorder, inorder, and postorder

*Theory — S28–S37*

### 4.1 Three recursive traversal orders and why recursion fits trees

Why did earlier lessons warn against recursion on long linear linked lists, yet embrace recursion for trees **(S28)**? A linear linked list of $N$ nodes has depth $N$, so a recursive walk allocates $N$ stack frames and risks overflowing the call stack on large inputs. By contrast, a reasonably balanced binary tree of $N$ nodes has height $O(\log N)$: even for $N = 1{,}000{,}000$ nodes, a balanced tree is only around $20$ levels deep, requiring roughly $20$ stack frames. (If a BST degenerates into a skewed chain of height $N$, stack depth falls back to $O(N)$.)

Because every non-empty binary tree consists of a **Node** ($N$), a **Left** subtree ($L$), and a **Right** subtree ($R$) **(S29–S31)**, there are three natural orders in which to process the current node relative to its two subtrees:

| Traversal | Order | Recursive rule (when `cur != nullptr`) | Primary use case |
| --- | --- | --- | --- |
| **Preorder** | `NLR` | Visit `cur` $\to$ Traverse `left` $\to$ Traverse `right` | **Copying / serializing a tree**: inserting keys in preorder reconstructs the exact original tree shape **(S30, S44)** |
| **Inorder** | `LNR` | Traverse `left` $\to$ Visit `cur` $\to$ Traverse `right` | **Sorted output of a BST**: produces all keys in ascending order **(S33–S34)** |
| **Postorder** | `LRN` | Traverse `left` $\to$ Traverse `right` $\to$ Visit `cur` | **Destroying a tree**: children are deallocated before their parent (`delete cur`) **(S35)** |

Slide **(S37)** asks an essential C++ question: *why does `inorder_print(Node* root)` pass `root` by value rather than by reference (`Node*& root`)?* Because traversal only reads the tree! Passing `root` by value gives each recursive call its own local copy of the pointer, so descending to `root->left_child` never mutates the caller's `root` pointer. (By contrast, structural modifiers such as `insert` and `destroy` *do* pass `Node*&` so that assigning `cur = new Node(...)` or `cur = nullptr` updates the parent's `left` or `right` link.)

### 4.2 Tracing both slide examples step by step

Let us trace all three traversals on the two concrete BSTs from the lecture: the 5-node **alphabetical BST** **(S12)** and the 10-node **numeric BST** **(S32, S34, S35)**.

```mermaid
flowchart TD
    subgraph Alpha["Alphabetical BST (S12)"]
        A1["Smith"] --> A2["Davies"]
        A1 --> A3["Taylor"]
        A2 --> A4["Barnes"]
        A2 --> A5["Montgomery"]
    end

    subgraph Num["Numeric BST (S32)"]
        N60((60)) --> N20((20))
        N60 --> N70((70))
        N20 --> N10((10))
        N20 --> N40((40))
        N10 --> N5((5))
        N10 --> N15((15))
        N40 --> N30((30))
        N70 --> N65((65))
        N70 --> N85((85))
    end
```

*How to read the diagram*: In both trees, left branches lead to smaller keys and right branches lead to larger keys. Notice in the numeric tree that `40` has only a left child (`30`) and no right child.

> [!example] Worked trace — Alphabetical BST (S12) & Numeric BST (S32–S35)
> **1. Alphabetical BST (`Smith`, `Davies`, `Taylor`, `Barnes`, `Montgomery`)**
> - **Preorder (`NLR`)**: Start at `Smith` (output `Smith`) $\to$ go left to `Davies` (output `Davies`) $\to$ left to `Barnes` (output `Barnes`, both children null) $\to$ return to `Davies`, go right to `Montgomery` (output `Montgomery`) $\to$ return to `Smith`, go right to `Taylor` (output `Taylor`).
>   Result: `Smith, Davies, Barnes, Montgomery, Taylor`.
> - **Inorder (`LNR`)**: Descend left as far as possible to `Barnes` (output `Barnes`) $\to$ return to `Davies` (output `Davies`) $\to$ go right to `Montgomery` (output `Montgomery`) $\to$ return to `Smith` (output `Smith`) $\to$ go right to `Taylor` (output `Taylor`).
>   Result: `Barnes, Davies, Montgomery, Smith, Taylor` (alphabetical!).
> - **Postorder (`LRN`)**: From `Smith`, finish left subtree of `Davies`: `Barnes`, then `Montgomery`, then `Davies` itself $\to$ finish right subtree `Taylor` $\to$ finally visit `Smith`.
>   Result: `Barnes, Montgomery, Davies, Taylor, Smith`.
>
> **2. Numeric BST (`60` at root)**
> - **Preorder (`NLR`)**: `60, 20, 10, 5, 15, 40, 30, 70, 65, 85` **(S32)**
> - **Inorder (`LNR`)**: `5, 10, 15, 20, 30, 40, 60, 65, 70, 85` **(S34)**
> - **Postorder (`LRN`)**: `5, 15, 10, 30, 40, 20, 65, 85, 70, 60` **(S35)**

To verify a hand trace quickly, notice two invariants: in **preorder**, the root is always **first** (`Smith` or `60`), whereas in **postorder**, the root is always **last** (`Smith` or `60`).

<details>
<summary>Check yourself — What does an inorder traversal print on a binary tree that is NOT a BST, and how would you write an iterative (non-recursive) inorder traversal?</summary>

Inorder traversal (`LNR`) works on **any** binary tree, not just a BST—it simply visits left subtree, node, right subtree. However, it produces **sorted output** *if and only if* the tree satisfies the BST ordering invariant.

To write an iterative inorder traversal **(S37)**, maintain an explicit `std::stack<Node*>`: push nodes while walking left (`cur = cur->left_child`) until reaching `nullptr`, pop the top node, process it, and step to `cur = popped->right_child`, repeating while `cur != nullptr` or the stack is non-empty.

</details>

## 5. Binary Search Trees (BST): invariant, operations, and shape sensitivity

*Theory — S10–S14, S39–S44*

### 5.1 The BST ordering invariant and non-examples

A **Binary Search Tree** is a binary tree whose keys satisfy the **BST invariant** at **every** node $n$ **(S10, S39)**:

- Every key in $n$'s **entire left subtree** is strictly less than $n$'s key.
- Every key in $n$'s **entire right subtree** is strictly greater than $n$'s key.
- Both the left subtree and the right subtree are themselves BSTs.

What about duplicate keys? A BST implementation must pick one explicit policy:
1. **Unique keys**: reject duplicates on `insert` (return `false`), or update the existing record.
2. **Grouped records**: keep unique keys in the BST nodes and attach a list or array of matching records at each node **(S23–S24)**.
3. **Consistent tie-breaking** (e.g., always place equal keys in the right subtree). Never insert duplicates inconsistently, or `retrieve` will miss items!

Slide **(S13)** contrasts the alphabetical BST with an organizational chart labeled **NOT a Binary Search Tree**:

```mermaid
flowchart TD
    P["President"] --> F["VP Finance"]
    P --> O["VP Operations"]
    P --> S["VP Sales"]
    O --> E["Director Eng"]
    O --> M["Director of Manuf."]
    S --> FS["Field Sales"]
    S --> MK["Marketing"]
    S --> PR["Public Relations"]
```

*Why the org chart fails*: First, it is **not even a binary tree**—both `President` and `VP Sales` have **3 children** ($> 2$). Second, its labels are arranged by organizational reporting hierarchy, **not** by a key-ordering invariant across left and right subtrees (`VP Finance`, `VP Operations`, and `VP Sales` have no left/right BST comparison relative to `President`).

Watch out for a subtler trap too: checking only immediate children is **not enough**. Suppose root `20` has left child `10`, and `10` has right child `25`. Locally, $10 < 20$ and $25 > 10$ look fine, yet `25` sits in the **left** subtree of `20` with $25 > 20$! Searching for `25` from `20` goes right (`25 > 20`) and fails to find it.

### 5.2 Recursive search (`retrieve`), `insert`, `height`, and `destroy`

Every core BST algorithm follows the same recursive structure: handle the `nullptr` base case, compare `k` against `cur->key`, and recurse on at most **one** branch (for `search`/`insert`) or **both** branches (for `height`/`destroy`).

- **`retrieve(cur, k, out)`** **(S41–S42)**: If `!cur`, the key is absent (`return false`). If `k == cur->key`, copy the record into `out` and return `true`. If `k < cur->key`, recurse left; otherwise recurse right. Because each step eliminates one entire subtree, search examines at most $h$ nodes, giving $O(h)$ time ($O(\log N)$ when balanced, $O(N)$ when skewed).
- **`insert(cur, k, v)`** **(S44)**: Passes `Node*& cur` by reference. Walks left or right until hitting a `nullptr` leaf slot, then allocates `cur = new Node(k, v)`. Because `cur` is a reference to the parent's `left` or `right` pointer (or `root` itself when empty), the new node attaches cleanly without special-case parent pointers!
- **`height(cur)`** **(S17)**: Returns `0` if `!cur`, else `1 + std::max(height(cur->left), height(cur->right))`. Visits every node once, taking $\Theta(N)$ time.
- **`destroy(cur)`** **(S35)**: Uses **postorder** (`destroy(cur->left); destroy(cur->right); delete cur; cur = nullptr;`). Deleting `cur` *before* recursing (preorder) would read freed memory (`use-after-free`) when accessing `cur->left` and `cur->right`!

> [!note] Supplementary — Tightening the pseudocode in slides (S41–S42)
> In slide **(S42)**, the recursive call writes `retrieve(root->left_child, k, data)` where `data` is the type name instead of the output parameter `value`. In Section 6's C++17 implementation, we pass the output reference `out` consistently, take keys by `const Key&`, and use strict `<` comparisons so any comparable key type works uniformly.

### 5.3 Why insertion order controls BST shape

Unlike a self-balancing tree, a plain BST never rotates or reshuffles existing nodes: every newly inserted key becomes a **new leaf** at the exact null link where search failed. Consequently, the **same set of keys** produces completely different tree heights depending on arrival order:

- Inserting `60, 20, 70, 10, 40, 65, 85, 5, 15, 30` places the median-like `60` at the root and splits the keys cleanly into a tree of **height 4**.
- Inserting the exact same 10 keys in **already sorted order** (`5, 10, 15, 20, 30, 40, 60, 65, 70, 85`) forces every new key onto the rightmost leaf, building a **right-skewed chain of height 10**!

In a skewed BST of $N$ nodes, `retrieve`, `insert`, and `remove` degrade to $O(N)$—no better than a linear linked list, yet paying two pointers per node. This fragility motivates BST deletion strategies and height-balanced **2-3 trees** in the next lecture.

<details>
<summary>Check yourself — What happens if you insert a tree's keys in its own preorder sequence into an empty BST, versus inserting them in its inorder sequence?</summary>

Inserting a BST's keys in **preorder** (`60, 20, 10, ...`) puts each subtree's root before its children, reconstructing the **exact original tree shape** **(S44)**. Inserting the keys in **inorder** (`5, 10, 15, ...`) feeds keys in sorted order, destroying the original shape and collapsing the BST into a maximally skewed chain of height $N$.

</details>

## 6. Complete runnable C++17 demonstration

*Practice — Slide examples (S12, S32–S35) and exercises (S41–S44)*

The following self-contained C++17 program implements `BinarySearchTree<Key, Value>` with recursive `insert` (`Node*&`), `retrieve` (`Node*`), 1-based `height`, all three traversals, and postorder `destroy` inside the destructor. It tests both slide datasets (`Smith/Davies/Taylor/Barnes/Montgomery` and the 10-node numeric tree) plus the sorted-input skewed tree.

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

template <typename Key, typename Value>
class BinarySearchTree {
private:
    struct Node {
        Key key;
        Value value;
        Node* left;
        Node* right;

        Node(const Key& k, const Value& v)
            : key(k), value(v), left(nullptr), right(nullptr) {}
    };

    Node* root = nullptr;

    // Pass root by reference so modifying root updates the caller's pointer.
    bool insert(Node*& cur, const Key& k, const Value& v) {
        if (!cur) {
            cur = new Node(k, v);
            return true;
        }
        if (k < cur->key) {
            return insert(cur->left, k, v);
        }
        if (cur->key < k) {
            return insert(cur->right, k, v);
        }
        // Policy: reject duplicate keys to keep keys unique.
        return false;
    }

    // Pass root by value for read-only search.
    bool retrieve(Node* cur, const Key& k, Value& out) const {
        if (!cur) {
            return false;
        }
        if (k == cur->key) {
            out = cur->value;
            return true;
        }
        if (k < cur->key) {
            return retrieve(cur->left, k, out);
        }
        return retrieve(cur->right, k, out);
    }

    // 1-based node-count height: empty tree = 0, single node = 1.
    int height(Node* cur) const {
        if (!cur) {
            return 0;
        }
        return 1 + std::max(height(cur->left), height(cur->right));
    }

    // Preorder (NLR): visit node, then left, then right.
    void preorder(Node* cur, std::vector<Key>& out) const {
        if (!cur) {
            return;
        }
        out.push_back(cur->key);
        preorder(cur->left, out);
        preorder(cur->right, out);
    }

    // Inorder (LNR): left, then visit node, then right (sorted for BST).
    void inorder(Node* cur, std::vector<Key>& out) const {
        if (!cur) {
            return;
        }
        inorder(cur->left, out);
        out.push_back(cur->key);
        inorder(cur->right, out);
    }

    // Postorder (LRN): left, then right, then visit node.
    void postorder(Node* cur, std::vector<Key>& out) const {
        if (!cur) {
            return;
        }
        postorder(cur->left, out);
        postorder(cur->right, out);
        out.push_back(cur->key);
    }

    // Postorder destruction: children must be deleted before the parent.
    void destroy(Node*& cur) {
        if (!cur) {
            return;
        }
        destroy(cur->left);
        destroy(cur->right);
        delete cur;
        cur = nullptr;
    }

public:
    BinarySearchTree() = default;
    BinarySearchTree(const BinarySearchTree&) = delete;
    BinarySearchTree& operator=(const BinarySearchTree&) = delete;

    ~BinarySearchTree() {
        destroy(root);
    }

    bool insert(const Key& k, const Value& v) {
        return insert(root, k, v);
    }

    bool retrieve(const Key& k, Value& out) const {
        return retrieve(root, k, out);
    }

    int height() const {
        return height(root);
    }

    std::vector<Key> preorder() const {
        std::vector<Key> out;
        preorder(root, out);
        return out;
    }

    std::vector<Key> inorder() const {
        std::vector<Key> out;
        inorder(root, out);
        return out;
    }

    std::vector<Key> postorder() const {
        std::vector<Key> out;
        postorder(root, out);
        return out;
    }
};

template <typename T>
void print_seq(const std::string& label, const std::vector<T>& seq) {
    std::cout << label << ": ";
    for (std::size_t i = 0; i < seq.size(); ++i) {
        if (i > 0) {
            std::cout << ", ";
        }
        std::cout << seq[i];
    }
    std::cout << '\n';
}

int main() {
    // 1. Alphabetical BST from the lecture diagram
    BinarySearchTree<std::string, int> staff_bst;
    const std::vector<std::pair<std::string, int>> staff = {
        {"Smith", 101}, {"Davies", 102}, {"Taylor", 103},
        {"Barnes", 104}, {"Montgomery", 105}
    };
    for (const auto& [name, id] : staff) {
        staff_bst.insert(name, id);
    }

    std::cout << "=== Alphabetical BST ===\n";
    std::cout << "Height (node-count): " << staff_bst.height() << '\n';
    print_seq("Preorder (NLR) ", staff_bst.preorder());
    print_seq("Inorder  (LNR) ", staff_bst.inorder());
    print_seq("Postorder(LRN) ", staff_bst.postorder());

    int found_id = -1;
    std::cout << "Retrieve Montgomery: "
              << (staff_bst.retrieve("Montgomery", found_id)
                      ? "found id=" + std::to_string(found_id)
                      : "not found")
              << '\n';
    std::cout << "Retrieve Adams: "
              << (staff_bst.retrieve("Adams", found_id)
                      ? "found id=" + std::to_string(found_id)
                      : "not found")
              << '\n';

    // 2. Numeric BST from the traversal trace
    BinarySearchTree<int, std::string> num_bst;
    for (int x : {60, 20, 70, 10, 40, 65, 85, 5, 15, 30}) {
        num_bst.insert(x, "n" + std::to_string(x));
    }

    std::cout << "\n=== Numeric BST ===\n";
    std::cout << "Height (node-count): " << num_bst.height() << '\n';
    print_seq("Preorder (NLR) ", num_bst.preorder());
    print_seq("Inorder  (LNR) ", num_bst.inorder());
    print_seq("Postorder(LRN) ", num_bst.postorder());

    std::string val;
    std::cout << "Retrieve 30: "
              << (num_bst.retrieve(30, val) ? "found (" + val + ")" : "not found")
              << '\n';
    std::cout << "Retrieve 50: "
              << (num_bst.retrieve(50, val) ? "found (" + val + ")" : "not found")
              << '\n';

    // 3. Sorted insertion order -> degenerate right-skewed chain
    BinarySearchTree<int, std::string> skewed_bst;
    for (int x : {5, 10, 15, 20, 30, 40, 60, 65, 70, 85}) {
        skewed_bst.insert(x, "n" + std::to_string(x));
    }

    std::cout << "\n=== Sorted-Input Skewed BST ===\n";
    std::cout << "Height (node-count): " << skewed_bst.height() << '\n';
    return 0;
}
```

Compiled and executed with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` (zero compiler warnings, zero memory leaks, and zero undefined behavior):

```text
=== Alphabetical BST ===
Height (node-count): 3
Preorder (NLR) : Smith, Davies, Barnes, Montgomery, Taylor
Inorder  (LNR) : Barnes, Davies, Montgomery, Smith, Taylor
Postorder(LRN) : Barnes, Montgomery, Davies, Taylor, Smith
Retrieve Montgomery: found id=105
Retrieve Adams: not found

=== Numeric BST ===
Height (node-count): 4
Preorder (NLR) : 60, 20, 10, 5, 15, 40, 30, 70, 65, 85
Inorder  (LNR) : 5, 10, 15, 20, 30, 40, 60, 65, 70, 85
Postorder(LRN) : 5, 15, 10, 30, 40, 20, 65, 85, 70, 60
Retrieve 30: found (n30)
Retrieve 50: not found

=== Sorted-Input Skewed BST ===
Height (node-count): 10
```

## Common misconceptions and important distinctions

- **Checking only immediate children for the BST property** — A node's left child being smaller and right child being larger is necessary, not sufficient. Every key in the **entire** left subtree must be smaller than the node, and every key in the **entire** right subtree must be larger.
- **Confusing full vs. complete binary trees** — In a **full** binary tree (lecture convention), all leaves lie at level $h$ and every internal node has 2 children ($N = 2^h - 1$). In a **complete** binary tree, level $h$ may be partially filled, strictly from left to right. Every full tree is complete, not vice versa.
- **Mixing up 1-based node-count height and 0-based edge-count height** — Saying "height is 3" is ambiguous unless the convention is known. Under node count, empty = 0 and root = level 1 (`h(nodes) = h(edges) + 1`).
- **Passing `Node*` by value in `insert` or `destroy`** — Passing by value inside `insert` allocates a `Node` into a local parameter copy and leaks it when the function returns, leaving the tree empty! Only read-only traversals/searches pass `Node*` by value; mutating functions need `Node*&`.
- **Deleting in preorder instead of postorder** — Running `delete cur;` before recursing into `cur->left` and `cur->right` causes immediate use-after-free undefined behavior. Always destroy children first (postorder).
- **Assuming every BST automatically gives $O(\log N)$ search** — A BST has $O(h)$ search, not guaranteed $O(\log N)$. Sorted insertions create a skewed tree with $h = N$, giving $O(N)$ search.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| Why use a BST for Table ADTs? | Combines dynamic updates (no array shifting) with $O(h)$ search and $O(N)$ sorted inorder traversal | Large dynamic tables needing both fast lookup and ordered display **(S2–S3, S38)** |
| How does the lecture define height? | Maximum node level: empty = 0, root = level 1, $h = 1 + \max(h_L, h_R)$ | Throughout this series (add $-1$ to convert to edge-count height) **(S17)** |
| How do full and complete trees differ? | Full: all leaves at level $h$, $N = 2^h - 1$; Complete: full to $h-1$, level $h$ filled left-to-right | Full $\implies$ Complete; array storage is gap-free for complete trees **(S18–S20)** |
| Which traversal matches which task? | Preorder (`NLR`) copies shape; Inorder (`LNR`) sorts a BST; Postorder (`LRN`) deletes safely | Any recursive binary tree algorithm **(S29–S35)** |
| What controls BST performance? | The BST invariant (`left < node < right`) gives $O(h)$ operations, where $h$ depends on insertion order | Balanced: $h = O(\log N)$; sorted input: $h = N$ **(S10, S14, S44)** |

## Key terms

| Term | Meaning |
| --- | --- |
| Root | The single node in a tree with no parent (`root == nullptr` when empty). |
| Leaf | A node with no children (`left == nullptr` and `right == nullptr`). |
| Subtree | A child of a node together with all its descendants (or any node and its descendants). |
| Height (node-count) | Number of nodes on the longest root-to-leaf path (0 for an empty tree). |
| Full binary tree | Binary tree where all leaves sit at level $h$ and every node at level $< h$ has two children. |
| Complete binary tree | Binary tree full up to level $h-1$ with level $h$ filled from left to right. |
| Binary Search Tree (BST) | Binary tree where every node's key exceeds all keys in its left subtree and is smaller than all keys in its right subtree. |
| Preorder (`NLR`) | Traversal visiting the root before its left and right subtrees. |
| Inorder (`LNR`) | Traversal visiting the left subtree, then the root, then the right subtree (sorted in a BST). |
| Postorder (`LRN`) | Traversal visiting both subtrees before the root (required for safe deletion). |

## Review questions

1. Explain why neither a hash table nor a sorted array satisfies all Table ADT operations simultaneously when $N$ is large.
2. Distinguish **ancestor**, **descendant**, **sibling**, and **subtree** on a concrete node in a tree.
3. A binary tree has 12 nodes and is **complete**. What is its height under the lecture's 1-based node-count convention, and what is its edge-count height?
4. Compare pointer-based binary nodes against a 0-based array representation for (a) a complete tree of 1,000 nodes and (b) a right-skewed chain of 25 nodes.
5. Trace **preorder**, **inorder**, and **postorder** on a BST built by inserting `40, 20, 60, 10, 30, 50, 70, 25` in that order.
6. Is the following binary tree a valid BST: root `50`, left `30` (with children `10` and `55`), right `70` (with children `60` and `80`)? Identify the exact node that violates the invariant and explain why search for `55` fails.
7. A student writes `bool insert(Node* cur, int k)` (by value) and wonders why the tree remains empty after calling `insert(root, 42)`. Explain the bug and show the fix.
8. Why does `destroy` require postorder traversal while copying a BST into a second BST can use preorder traversal?
9. What tree height results from inserting `1, 2, 3, 4, 5, 6, 7` in order into an empty BST? Give one permutation of those same 7 numbers that produces a full BST of height 3.
10. Suppose you must index `Employee` records both by `id` and by `last_name` without duplicating large `Employee` objects in memory. Which node payload design from **(S22)** should each BST use, and why?

<details>
<summary>Supplementary — suggested answers</summary>

1. A hash table retrieves in $O(1)$ expected time but stores keys in unordered buckets, so sorted display costs $O(N \log N)$. A sorted array supports $O(\log N)$ binary search and $O(N)$ display, but insertion and deletion require shifting up to $N$ elements in $\Theta(N)$ time.
2. In the alphabetical BST (`Smith -> Davies, Taylor; Davies -> Barnes, Montgomery`): `Smith` and `Davies` are **ancestors** of `Barnes`; `Barnes` and `Montgomery` are **siblings** (same parent `Davies`) and **descendants** of `Smith`; the **subtree** rooted at `Davies` contains `{Davies, Barnes, Montgomery}`.
3. A complete tree of height $h$ holds between $2^{h-1}$ and $2^h - 1$ nodes. Since $2^3 = 8 \le 12 \le 15 = 2^4 - 1$, its 1-based node-count height is **4** (and its edge-count height is $4 - 1 = 3$).
4. For a complete 1,000-node tree, the 0-based array uses exactly 1,000 contiguous slots with zero wasted memory and zero child pointers. For a 25-node right-skewed chain, the array must allocate $2^{25} - 1 = 33{,}554{,}431$ slots for only 25 items, whereas pointers allocate only 25 nodes.
5. Tree structure: root `40`; left `20` (`10`, `30` -> left `25`); right `60` (`50`, `70`).
   - Preorder (`NLR`): `40, 20, 10, 30, 25, 60, 50, 70`
   - Inorder (`LNR`): `10, 20, 25, 30, 40, 50, 60, 70`
   - Postorder (`LRN`): `10, 25, 30, 20, 50, 70, 60, 40`
6. **No.** Node `55` sits in the left subtree of `50`, violating `left_subtree < 50`. Searching for `55` compares $55 > 50$, goes right into the `70` subtree, checks `60` ($55 < 60$), hits `nullptr`, and falsely reports `55` is absent.
7. Because `cur` is passed by value, `cur = new Node(k)` only overwrites the function's local pointer variable; the caller's `root` remains `nullptr`, leaking the allocated node. Changing the parameter to `Node*& cur` binds `cur` directly to `root` (or the parent's `left`/`right` pointer).
8. `destroy` frees heap memory (`delete cur`), so it cannot read `cur->left` or `cur->right` afterward; postorder visits both subtrees first and deletes `cur` last. Copying visits the root first (preorder) so each parent node is allocated and linked before its children are copied recursively—or when inserting keys into an empty BST, preorder preserves the exact original tree shape.
9. Sorted input `1..7` produces a right-skewed chain of height **7** (1-based). Inserting `4, 2, 6, 1, 3, 5, 7` (level-order/preorder of the balanced layout: median `4` first, then subtree medians `2` and `6`, then leaves `1, 3, 5, 7`) creates a full BST of height **3**.
10. Store `Employee* ptr_value` inside each BST node **(S22)**. Both trees allocate their own lightweight index nodes (`key`, `ptr_value`, `left`, `right`) pointing to the same shared `Employee` objects on the heap, avoiding duplicate copies and keeping updates to non-key fields automatically visible through both indexes.

</details>

## References

- dbtien, *Data Structures: Trees & Binary Search Trees*, local lecture, slides 1–44.

[[Library/data-structures-and-algorithms/recursion-and-recursive-lists|Previous · Lecture 2 — Recursion and Recursive Linked Lists]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|Next · Lecture 4 — BST Operations and 2-3 Trees]]
