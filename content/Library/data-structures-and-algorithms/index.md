---
title: "Data Structures & Algorithms"
note_id: subject-data-structures-and-algorithms
lang: en
type: subject
subject: data-structures-and-algorithms
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
tags: [data-structures, algorithms, trees, graphs, hashing, sorting]
sources:
  - "dbtien — Data Structures: Introduction (local lecture, slides 1–7)"
  - "Robert L. Kruse & Alexander J. Ryba, Data Structures and Program Design in C++, Prentice Hall (course textbook reference)"
  - "Mark Allen Weiss, Data Structures and Algorithm Analysis in C++ (course reference)"
  - "Nell Dale, C++ Plus Data Structures, 3rd ed. (course reference)"
---

**Data Structures & Algorithms** shifts focus from basic C++ syntax and linear arrays or linked lists to non-linear data organization, structural invariants, recursive decomposition, graph algorithms, and asymptotic algorithm efficiency. Every lesson builds complete C++17 implementations, traces small examples step by step, and compares data-structure trade-offs across lookup speed, structural guarantees, and memory layout.

> [!info] Prerequisites and conventions
> Before starting here, make sure you are comfortable with [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]—especially [[Library/programming-and-algorithms/arrays-and-indexed-data|Arrays and Indexed Data]], [[Library/programming-and-algorithms/linked-lists-and-invariants|Linked Lists and Invariants]], [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Pointers, Dynamic Arrays, and Ownership]], and [[Library/programming-and-algorithms/stacks-and-queues|Stacks and Queues]]. Unless otherwise noted, tree height in this track follows the **1-based node-count convention** used in the lectures (empty tree = `0`, single root node = `1`), while edge-count conventions (`-1` / `0`) are cross-referenced where standard balanced-tree algorithms differ.

## Suggested Reading Order

1. **[[Library/data-structures-and-algorithms/table-adt-and-hashing|1. Table ADT and Hashing]]** — Abstract data types vs implementations, linear Table ADT trade-offs, hash function design, prime modulo sizing, separate chaining, and open addressing (linear, quadratic, double hashing).
2. **[[Library/data-structures-and-algorithms/recursion-and-recursive-lists|2. Recursion and Recursive Linked Lists]]** — Call-stack activation records, Towers of Hanoi, recursive binary search, and recursive insert, traverse, and deletion on singly linked lists.
3. **[[Library/data-structures-and-algorithms/trees-and-binary-search-trees|3. Trees and Binary Search Trees]]** — Tree terminology, linked vs array representations, preorder/inorder/postorder traversals, and BST search, insertion, and degeneration.
4. **[[Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|4. BST Operations and 2-3 Trees]]** — BST 0/1/2-child removal (inorder successor mechanics), height efficiency bounds, balance factor, and bottom-up splitting in 2-3 trees.
5. **[[Library/data-structures-and-algorithms/balanced-search-trees|5. Balanced Search Trees]]** — General B-Trees of degree $m$, AVL single/double rotations, top-down splitting in 2-3-4 trees, and Red-Black tree coloring & transformations.
6. **[[Library/data-structures-and-algorithms/heaps-and-graph-traversal|6. Heaps, Priority Queues, and Graph Traversal]]** — Complete-tree array heaps, priority queue operations, in-place Heapsort, graph ADT representations, DFS, and BFS.
7. **[[Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|7. Spanning Trees, MST, Euler, and Hamilton Graphs]]** — Spanning tree properties, Prim's and Kruskal's MST algorithms, Eulerian trails/circuits via vertex degrees, and Hamiltonian cycles & Ore's theorem.
8. **[[Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|8. Shortest Paths, Planar Graphs, and Bipartite Matching]]** — Dijkstra's greedy shortest-path relaxation, Euler's planar formula & Kuratowski's theorem, graph coloring, and augmenting-path bipartite matching.
9. **[[Library/data-structures-and-algorithms/iterative-and-radix-sorting|9. Iterative and Radix Sorting]]** — Comparison vs movement budgets in Insertion, Selection, and Bubble Sort, diminishing increments in Shell Sort, and non-comparison LSD Radix Sort.
10. **[[Library/data-structures-and-algorithms/mergesort-and-quicksort|10. Mergesort and Quicksort]]** — Divide-and-conquer operation counts, array vs linked-list Mergesort, Quicksort partitioning & pivot worst cases, and sorting algorithm selection.
11. **[[Library/data-structures-and-algorithms/study-review|11. Data Structures & Algorithms — Study Review]]** — Cross-topic synthesis problem, structure selection matrix, easily confused concepts, and one transfer check per lesson.

## Architecture Map

```mermaid
flowchart LR
  ADT["Table ADT & Hashing"] --> Rec["Recursion & LLLs"]
  Rec --> BST["Trees & BST"]
  BST --> TwoThree["BST Delete & 2-3 Trees"]
  TwoThree --> Bal["B-Trees, AVL, 2-3-4 & Red-Black"]
  Bal --> HeapGraph["Heaps & Graph Traversal"]
  HeapGraph --> MST["MST, Euler & Hamilton"]
  MST --> SP["Shortest Paths, Planarity & Matching"]
  ADT --> IterSort["Iterative & Radix Sort"]
  Rec --> DivSort["Mergesort & Quicksort"]
  IterSort --> DivSort
```

## Course Reference Books

- **Primary textbook reference:** Robert L. Kruse & Alexander J. Ryba, *Data Structures and Program Design in C++*, Prentice Hall.
- **Additional references:** Mark Allen Weiss, *Data Structures and Algorithm Analysis in C++*; Nell Dale, *C++ Plus Data Structures*, 3rd ed.
