---
title: "Lecture 8 — Linked Lists: Singly, Doubly, and Circular"
note_id: cs160-lecture-8
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "8"
order: 80
sources:
  - "CS160_Week8.pdf (slides 1–16)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, linked-lists, doubly-linked-list, circular-linked-list, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week8.pdf` (slides 1–16). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, memory diagrams, worked solutions, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Lecture 7.2]]: pointers, dynamic allocation, and singly linked list fundamentals.

## Overview

In the CS160 syllabus (§5), Topic 8 covers **linked lists (singly, doubly, and circular)** (the mapping to `CS160_Week8.pdf` is inferred from the slide title, *Week 8: Linked Lists*, S1). Building on [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Lecture 7.2]], this lecture reviews the singly linked list representation and core node-manipulation exercises, then introduces three additional linked list variants in slide order (S2, S6): **ordered linked lists**, **doubly linked lists**, and **circular linked lists**.

**Learning objectives.** After this lecture you should be able to:

- describe the empty state and node-chain layout of a singly linked list using `pHead`, `pNext`, and `nullptr` (S3–S4);
- implement core singly linked list operations — inserting after/before a node `K`, removing a node `X`, and deduplicating while keeping the first occurrence (S5, Supplementary);
- state the ordering invariant of an ordered linked list and explain how early stopping works in `search4X` (S7–S10);
- define a doubly linked list node with `pPrev` and `pNext`, trace boundary `nullptr` links, and explain how `removeAllXs2` updates neighbor links and `pHead` safely (S11–S13);
- explain the ring topology of a circular linked list (including the 1-node self-loop) and prove why `findX` terminates after one full circle around `pFirst` (S14–S16).

## 1. Review of a singly linked list

### 1.1 Empty list and chain structure

A singly linked list begins as an **empty list**, represented by a null pointer commonly named **`pHead`** (S3):

```text
pHead = nullptr   (empty list)
```

When non-empty, the list forms a linear chain of nodes (S4):

```text
pHead --> [ data | pNext ] --> [ data | pNext ] --> ... --> [ data | nullptr ]
```

- **`pHead`** points to the first `Node` (S4).
- Each node's **`pNext`** points to the next node in the sequence (S4).
- The last node's `pNext` points to **`nullptr`** (S4).

### 1.2 Node definition and popular operations

Slide 5 defines the singly linked list node as:

```cpp
struct Node {
    int val;
    Node* pNext;
};
```

*(Note: Slide 5 names the integer field `val`, whereas Slides 10, 11, 13, and 16 use `data`; both denote the node payload.)*

The lecture poses four popular singly linked list functions to implement (S5):

1. Insert a new node with value `X` **after** node `K` (S5).
2. Insert a new node `X` **before** node `K` (S5).
3. Remove a node `X` (S5).
4. Remove all duplicated nodes while **keeping the first one** of each value (S5).

> [!example] Supplementary — worked design for Slide 5 operations
> Each operation in Slide 5 teaches a specific pointer-update pattern:
>
> 1. **Insert `X` after node `K`.** Locate node `K` (either given as a `Node* k` pointer or by searching for value `K`). Allocate `Node* n = new Node{x, k->pNext};` and update `k->pNext = n;`. Because `k->pNext` is read *before* it is overwritten, the rest of the chain is never lost, and `pHead` never changes.
> 2. **Insert `X` before node `K`.** Unlike inserting after `K`, inserting *before* `K` modifies the pointer that **points to `K`**. If `K == pHead`, that pointer is `pHead` itself (so `pHead` must be passed by reference `Node*& pHead` or indirected via `Node** link = &pHead`). Using `Node** link = &pHead`, advance `while (*link && *link != K) link = &((*link)->pNext);` and splice with `*link = new Node{x, *link};` — this handles both the head case and any interior node uniformly in one branchless update.
> 3. **Remove a node `X`.** Search with `Node** link = &pHead` (or a trailing `prev` pointer) until `*link` points to the target node, save `Node* victim = *link;`, bypass it via `*link = victim->pNext;`, and free it with `delete victim;`.
> 4. **Remove all duplicates, keeping the first occurrence.** With no auxiliary hash table, fix an outer pointer `cur` starting at `pHead`, and sweep an inner pointer `runner = cur` through the suffix while `runner->pNext != nullptr`: whenever `runner->pNext->val == cur->val`, unlink and `delete runner->pNext` without advancing `runner`; otherwise advance `runner = runner->pNext`. This preserves the first occurrence of every value in $O(n^2)$ time and $O(1)$ extra space. Full runnable C++17 code for all four operations is in Section 5.

## 2. Ordered linked lists

### 2.1 Motivation and ordering invariant

Slide 6 introduces three other types of linked lists beyond the basic unsorted singly linked list:

- **Ordered Linked List** (S6)
- **Doubly Linked List** (S6)
- **Circular Linked List** (S6)

In an **ordered linked list**, nodes are arranged in sorted (non-decreasing) order (S7):

```text
pHead --> [ a_1 | ] --> [ a_2 | ] --> [ a_3 | ] --> ... --> [ a_N | nullptr ]
```

where the node values satisfy the ordering invariant (S7):

$$
a_1 \le a_2 \le a_3 \le \cdots \le a_N
$$

Typical operations on an ordered linked list include (S8):

- Create the ordered linked list (S8)
- Find a node with value `X` (S8)
- Insert a new node with value `X` (S8)
- Remove a node with value `X` (S8)
- Remove all nodes with value `X` (S8)
- Merge two ordered lists into one (S8)

### 2.2 Early stopping during traversal and `search4X`

Because node values are arranged in non-decreasing order, searching for a target value `X` does **not** have to scan to `nullptr` when `X` is absent: traversal can stop as soon as the current node's value is already larger than `X` (S9). For instance, in the diagram on Slide 9, `pCur` stops at $a_3$ if $a_3 > X$ (S9):

```text
pHead --> [ a_1 | ] --> [ a_2 | ] --> [ a_3 | ] --> [ a_4 | ] --> ...
                                         ^
                                         |
                                        pCur  (stops if a_3 > X)
```

Slide 10 gives the C++ implementation of early-stopping search:

```cpp
//Search for X, return the pointer to X
//or nullptr if not found
Node* search4X(Node* pHead, int x) {
    while (pHead && pHead->data<x)
        pHead = pHead->pNext;
    if (pHead && pHead->data==x) return pHead;
    else return nullptr;
}
```

> [!note] Supplementary — analyzing `search4X`, ordered insertion, and merging
> Several subtle details make Slide 10's `search4X` concise and safe:
>
> - **Pass-by-value `pHead`:** Because `pHead` is `Node*` (not `Node*&`), reassigning `pHead = pHead->pNext;` inside `search4X` only advances the function's local copy and leaves the caller's `pHead` untouched.
> - **Short-circuit guard:** `pHead && pHead->data < x` checks `pHead != nullptr` *before* dereferencing `pHead->data`, preventing null-pointer dereference on an empty list or when `x` is greater than every element.
> - **Why `pHead->data < x` instead of `!=`:** Stopping at the first node with `data >= x` handles both a match (`data == x`) and an overshoot (`data > x`). The trailing `if (pHead && pHead->data == x)` separates the two outcomes: if we reached `nullptr` or stopped at a value strictly greater than `x`, `search4X` returns `nullptr`.
> - **Worst-case complexity remains $O(n)$:** Unlike a sorted array, a linked list lacks $O(1)$ random access to the middle element, so binary search does not apply directly; early termination cuts the average unsuccessful search cost roughly in half (when targets fall in range) while remaining $O(n)$ in the worst case.
> - **Ordered insert and merge:** To insert `x` while preserving $a_1 \le a_2 \le \cdots \le a_N$, advance until the first node with `data >= x` (keeping `prev` or `Node** link`) and splice the new node just before it. To merge two ordered lists, repeatedly attach the smaller front node using a tail pointer (or dummy head) in $O(n + m)$ time without allocating new nodes.

## 3. Doubly linked lists

### 3.1 Two-link node structure and boundary pointers

In a **doubly linked list**, each `Node` carries **two links**: `pPrev` (pointing backward) and `pNext` (pointing forward) (S11):

```cpp
struct Node {
    int data;
    Node* pNext, *pPrev;
};
```

The boundary invariants are (S11):

- The **`pPrev`** of the first node points to **`nullptr`** (S11).
- The **`pNext`** of the last node points to **`nullptr`** (S11).

```text
pHead --> [ nullptr | a_1 | ] <---> [ | a_2 | ] <---> [ | a_3 | ] <---> ... <---> [ | a_N | nullptr ]
```

Slide 12 lists common doubly linked list operations:

- Create the doubly linked list (S12)
- Insert a new node at the beginning of the list (S12)
- Insert a new node `X` after a node `K` (S12)
- Insert a new node `X` before a node `K` (S12)
- Remove a node with value `X` (S12)
- Remove all nodes with value `X` (S12)

### 3.2 Removing all occurrences of `X`: `removeAllXs2`

Slide 13 demonstrates removing every node whose `data == x` in a doubly linked list:

```cpp
void removeAllXs2(Node* &pHead, int x) {
    Node* cur = pHead;
    while (cur) {
        if (cur->data == x) {
            if (cur->pNext) cur->pNext->pPrev = cur->pPrev;
            if (cur->pPrev) cur->pPrev->pNext = cur->pNext;
            else pHead = cur->pNext;
            Node* tmp = cur;
            cur = cur->pNext;
            delete tmp;
        }
        else cur = cur->pNext;
    }
}
```

The three callout annotations on Slide 13 highlight why each line is written that way (S13):

1. **Single traversal pointer (`while (cur)`):** Thanks to the **double links** (`pPrev` and `pNext`), we can traverse with `cur` alone without maintaining a separate trailing `prev` pointer (S13).
2. **Neighbor null checks (`if (cur->pNext)` and `if (cur->pPrev)`):** Before dereferencing `cur->pNext->pPrev` or `cur->pPrev->pNext`, we verify that the neighbor node exists (is not `nullptr`) (S13).
3. **Updating `pHead` (`else pHead = cur->pNext;`):** When `cur->pPrev` is `nullptr`, `cur` is currently the first node, so removing it requires updating `pHead` (passed by reference `Node* &pHead`) to `cur->pNext` (S13).

> [!note] Supplementary — four-case trace, deletion order, and doubly-linked insertion
> **Why `removeAllXs2` works in all four structural cases:**
>
> | Case for `cur` | `cur->pNext` | `cur->pPrev` | Effect of the three rewiring lines |
> | --- | --- | --- | --- |
> | Interior node | non-null | non-null | Successor's `pPrev` points to predecessor; predecessor's `pNext` points to successor; `pHead` unchanged. |
> | Head node (list size $\ge 2$) | non-null | `nullptr` | New head's `pPrev` becomes `nullptr`; `else` branch updates `pHead` to `cur->pNext`. |
> | Tail node (list size $\ge 2$) | `nullptr` | non-null | First `if` skipped safely; predecessor's `pNext` becomes `nullptr`. |
> | Sole node (list size $= 1$) | `nullptr` | `nullptr` | First `if` skipped safely; `else` branch sets `pHead = nullptr`. |
>
> **Order of advancement and deallocation:** Writing `Node* tmp = cur; cur = cur->pNext; delete tmp;` advances `cur` *before* freeing `tmp`. Reversing those two lines (`delete cur; cur = cur->pNext;`) would read `cur->pNext` from freed memory — undefined behavior (use-after-free).
>
> **Inserting `X` before or after a given node `K` (S12):** In a doubly linked list, given a pointer `K`, inserting *before* `K` takes $O(1)$ time without searching from `pHead`:
>
> ```cpp
> Node* n = new Node{x, K, K->pPrev};
> if (K->pPrev) K->pPrev->pNext = n;
> else pHead = n;
> K->pPrev = n;
> ```
>
> Notice the invariant: update `K->pPrev->pNext` (using the old `K->pPrev`) *before* overwriting `K->pPrev = n`.

## 4. Circular linked lists

### 4.1 Ring topology and the one-node case

A **circular linked list** is a singly linked list in which the **last node points back to the first node** instead of `nullptr` (S14). Slide 14 uses **`pFirst`** to name the entry pointer:

- **Multi-node circular list ($N \ge 2$):** `pFirst` points to $a_1$, which links through $a_2 \to a_3 \to \cdots \to a_N$, and $a_N$'s `pNext` points back to $a_1$ (S14).
- **One-node circular list ($N = 1$):** `pFirst` points to $a_1$, and $a_1$'s `pNext` points to **itself** (`pFirst->pNext == pFirst`) (S14).

```text
One node:   pFirst --> [ a_1 | * ]--+
                         ^          |
                         +----------+

N nodes:    pFirst --> [ a_1 | ] --> [ a_2 | ] --> ... --> [ a_N | * ]
                         ^                                         |
                         +-----------------------------------------+
```

Slide 15 lists common operations on a circular linked list:

- Create the circular linked list (S15)
- Find `X` from the list (S15)
- Insert a new node `X` after a node `K` (S15)
- Insert a new node `X` before a node `K` (S15)
- Remove a node with value `X` (S15)
- Remove all nodes with value `X` (S15)

### 4.2 Full-circle termination in `findX`

Because no node in a non-empty circular linked list has `pNext == nullptr`, a traversal loop like `while (pCur != nullptr)` would loop forever! Therefore, you must **make sure to stop when going around the whole list** (S16). Slide 16 implements `findX` as:

```cpp
Node* findX(Node* pFirst, int x) {
    if (!pFirst || pFirst->data==x) return pFirst;
    Node* pCur = pFirst->pNext;
    while (pCur!=pFirst && pCur->data!=x)
        pCur = pCur->pNext;
    if (pCur->data==x) return pCur;
    return nullptr;
}
```

As Slide 16 annotates: `pCur` **starts from the 2nd node** (`pFirst->pNext`) and **finishes a full circle when meeting `pFirst` again** (`pCur != pFirst`) (S16).

> [!note] Supplementary — tracing `findX` across 0, 1, and $N$ nodes (and circular updates)
> Let us verify every boundary case of Slide 16's `findX`:
>
> 1. **Empty list (`pFirst == nullptr`):** `!pFirst` is true, so `findX` immediately returns `nullptr` without dereferencing anything.
> 2. **Target at `pFirst` (`pFirst->data == x`):** Returns `pFirst` on line 1.
> 3. **1-node list, target absent (`pFirst->pNext == pFirst`, `pFirst->data != x`):** `pCur` is set to `pFirst->pNext`, which equals `pFirst`. The `while (pCur != pFirst && ...)` condition is immediately `false`, so the loop runs 0 times. Then `if (pCur->data == x)` checks `pFirst->data == x` (known `false`), and `findX` returns `nullptr`.
> 4. **Multi-node list ($N \ge 2$), target at $a_k$ ($k \ge 2$):** `pCur` starts at $a_2$ and advances until `pCur->data == x`, exiting the `while` loop with `pCur != pFirst` and returning `pCur`.
> 5. **Multi-node list ($N \ge 2$), target absent:** `pCur` visits $a_2, \dots, a_N$ and returns to `pFirst`, ending the loop. Since `pFirst->data != x` was established on line 1, `if (pCur->data == x)` is `false` and `findX` returns `nullptr`.
>
> **Why not start `pCur = pFirst` with a `while (pCur != pFirst)` loop?** That loop would never execute even once. Starting at `pFirst->pNext` after checking `pFirst` (as Slide 16 does) or using a `do { ... } while (pCur != pFirst);` loop solves this cleanly.
>
> **Tip for circular insertion and deletion:** When inserting before `pFirst` or removing `pFirst` in a singly-linked circular list that only stores `pFirst`, you must also find the last node (the node whose `pNext == pFirst`) so its `pNext` is redirected to the new first node — and if the sole node is removed, set `pFirst = nullptr`. Storing `pTail` instead of `pFirst` (so the first node is `pTail->pNext`) avoids scanning the whole ring for head insertions and removals, making both $O(1)$.

## 5. Supplementary — Complete C++17 implementations and Python simulation

### 5.1 Verified C++17 program (singly, ordered, doubly, and circular lists)

The following self-contained C++17 program implements the Slide 5 singly linked list exercises, Slide 10's `search4X`, Slide 12–13's doubly linked list operations (`insertBeforeDoubly`, `removeAllXs2`), and Slide 16's circular `findX`, and frees all heap allocations cleanly.

```cpp
#include <iostream>
#include <vector>
using namespace std;

// --- 1. Singly / Ordered Linked List ---
struct SNode {
    int data;
    SNode* pNext;
};

SNode* buildSingly(const vector<int>& vals) {
    SNode* pHead = nullptr;
    SNode* pTail = nullptr;
    for (int v : vals) {
        SNode* node = new SNode{v, nullptr};
        if (!pHead) {
            pHead = pTail = node;
        } else {
            pTail->pNext = node;
            pTail = node;
        }
    }
    return pHead;
}

void printSingly(SNode* pHead) {
    cout << "[";
    for (SNode* cur = pHead; cur != nullptr; cur = cur->pNext) {
        cout << cur->data;
        if (cur->pNext) cout << " -> ";
    }
    cout << "]";
}

void freeSingly(SNode*& pHead) {
    while (pHead) {
        SNode* tmp = pHead;
        pHead = pHead->pNext;
        delete tmp;
    }
}

// Slide 5: Insert X after node K (first node with val == K)
bool insertAfterSingly(SNode* pHead, int k, int x) {
    SNode* cur = pHead;
    while (cur && cur->data != k) cur = cur->pNext;
    if (!cur) return false;
    cur->pNext = new SNode{x, cur->pNext};
    return true;
}

// Slide 5: Insert X before node K (first node with val == K)
bool insertBeforeSingly(SNode*& pHead, int k, int x) {
    SNode** link = &pHead;
    while (*link && (*link)->data != k) {
        link = &((*link)->pNext);
    }
    if (!*link) return false;
    *link = new SNode{x, *link};
    return true;
}

// Slide 5: Remove first node with value X
bool removeSingly(SNode*& pHead, int x) {
    SNode** link = &pHead;
    while (*link && (*link)->data != x) {
        link = &((*link)->pNext);
    }
    if (!*link) return false;
    SNode* victim = *link;
    *link = victim->pNext;
    delete victim;
    return true;
}

// Slide 5: Remove all duplicated nodes keeping the first one of each
void removeDuplicatesKeepFirst(SNode* pHead) {
    for (SNode* cur = pHead; cur != nullptr; cur = cur->pNext) {
        SNode* runner = cur;
        while (runner->pNext) {
            if (runner->pNext->data == cur->data) {
                SNode* dup = runner->pNext;
                runner->pNext = dup->pNext;
                delete dup;
            } else {
                runner = runner->pNext;
            }
        }
    }
}

// Slide 10: Search in ordered singly linked list
SNode* search4X(SNode* pHead, int x) {
    while (pHead && pHead->data < x)
        pHead = pHead->pNext;
    if (pHead && pHead->data == x) return pHead;
    else return nullptr;
}

// --- 2. Doubly Linked List ---
struct DNode {
    int data;
    DNode* pNext, *pPrev;
};

DNode* buildDoubly(const vector<int>& vals) {
    DNode* pHead = nullptr;
    DNode* pTail = nullptr;
    for (int v : vals) {
        DNode* node = new DNode{v, nullptr, pTail};
        if (!pHead) {
            pHead = pTail = node;
        } else {
            pTail->pNext = node;
            pTail = node;
        }
    }
    return pHead;
}

void printDoublyForwardBackward(DNode* pHead) {
    cout << "fwd=[";
    DNode* tail = nullptr;
    for (DNode* cur = pHead; cur != nullptr; cur = cur->pNext) {
        cout << cur->data;
        if (cur->pNext) cout << " <-> ";
        tail = cur;
    }
    cout << "] bwd=[";
    for (DNode* cur = tail; cur != nullptr; cur = cur->pPrev) {
        cout << cur->data;
        if (cur->pPrev) cout << " <-> ";
    }
    cout << "]";
}

void freeDoubly(DNode*& pHead) {
    while (pHead) {
        DNode* tmp = pHead;
        pHead = pHead->pNext;
        delete tmp;
    }
}

// Slide 12: Insert X before a given node pointer K in doubly linked list
void insertBeforeDoubly(DNode*& pHead, DNode* K, int x) {
    if (!K) return;
    DNode* node = new DNode{x, K, K->pPrev};
    if (K->pPrev) K->pPrev->pNext = node;
    else pHead = node;
    K->pPrev = node;
}

// Slide 13: Remove all nodes with value x
void removeAllXs2(DNode* &pHead, int x) {
    DNode* cur = pHead;
    while (cur) {
        if (cur->data == x) {
            if (cur->pNext) cur->pNext->pPrev = cur->pPrev;
            if (cur->pPrev) cur->pPrev->pNext = cur->pNext;
            else pHead = cur->pNext;
            DNode* tmp = cur;
            cur = cur->pNext;
            delete tmp;
        }
        else cur = cur->pNext;
    }
}

// --- 3. Circular Linked List ---
struct CNode {
    int data;
    CNode* pNext;
};

CNode* buildCircular(const vector<int>& vals) {
    if (vals.empty()) return nullptr;
    CNode* pFirst = new CNode{vals[0], nullptr};
    CNode* pTail = pFirst;
    for (size_t i = 1; i < vals.size(); ++i) {
        pTail->pNext = new CNode{vals[i], nullptr};
        pTail = pTail->pNext;
    }
    pTail->pNext = pFirst;
    return pFirst;
}

// Slide 16: Find X in a circular linked list
CNode* findX(CNode* pFirst, int x) {
    if (!pFirst || pFirst->data == x) return pFirst;
    CNode* pCur = pFirst->pNext;
    while (pCur != pFirst && pCur->data != x)
        pCur = pCur->pNext;
    if (pCur->data == x) return pCur;
    return nullptr;
}

void printCircular(CNode* pFirst) {
    cout << "(";
    if (pFirst) {
        CNode* cur = pFirst;
        do {
            cout << cur->data;
            cur = cur->pNext;
            if (cur != pFirst) cout << " -> ";
        } while (cur != pFirst);
        cout << " -> back to " << pFirst->data;
    }
    cout << ")";
}

void freeCircular(CNode*& pFirst) {
    if (!pFirst) return;
    CNode* cur = pFirst->pNext;
    while (cur != pFirst) {
        CNode* tmp = cur;
        cur = cur->pNext;
        delete tmp;
    }
    delete pFirst;
    pFirst = nullptr;
}

int main() {
    SNode* s = buildSingly({10, 20, 20, 30, 10});
    insertAfterSingly(s, 20, 25);
    insertBeforeSingly(s, 10, 5);
    removeSingly(s, 30);
    removeDuplicatesKeepFirst(s);
    cout << "Singly after ops: ";
    printSingly(s);
    cout << "\n";
    freeSingly(s);

    SNode* ord = buildSingly({2, 5, 8, 12, 19});
    cout << "search4X(8)=" << (search4X(ord, 8) ? "found" : "nullptr")
         << ", search4X(10)=" << (search4X(ord, 10) ? "found" : "nullptr") << "\n";
    freeSingly(ord);

    DNode* d = buildDoubly({7, 3, 7, 7, 9, 7});
    insertBeforeDoubly(d, d, 1);
    removeAllXs2(d, 7);
    cout << "Doubly after ops: ";
    printDoublyForwardBackward(d);
    cout << "\n";
    freeDoubly(d);

    CNode* c0 = buildCircular({});
    CNode* c1 = buildCircular({42});
    CNode* c4 = buildCircular({10, 20, 30, 40});
    cout << "Circular empty find(42): " << (findX(c0, 42) ? "found" : "nullptr") << "\n";
    cout << "Circular 1-node find(42): " << (findX(c1, 42) ? "found" : "nullptr")
         << ", find(99): " << (findX(c1, 99) ? "found" : "nullptr") << "\n";
    cout << "Circular 4-node ";
    printCircular(c4);
    cout << " find(30): " << (findX(c4, 30) ? "found" : "nullptr")
         << ", find(99): " << (findX(c4, 99) ? "found" : "nullptr") << "\n";
    freeCircular(c0);
    freeCircular(c1);
    freeCircular(c4);
    return 0;
}
```

Verified output (`g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`):

```text
Singly after ops: [5 -> 10 -> 20 -> 25]
search4X(8)=found, search4X(10)=nullptr
Doubly after ops: fwd=[1 <-> 3 <-> 9] bwd=[9 <-> 3 <-> 1]
Circular empty find(42): nullptr
Circular 1-node find(42): found, find(99): nullptr
Circular 4-node (10 -> 20 -> 30 -> 40 -> back to 10) find(30): found, find(99): nullptr
```

### 5.2 Runnable Python simulation of pointer updates and circular termination

The following Python script simulates doubly linked list pointer updates (`removeAllXs2` and `insertBeforeDoubly`, checking `pPrev`/`pNext` symmetry and boundary `None` invariants at every step) and circular linked list traversal termination (`findX` across 0-node, 1-node, and 4-node rings).

```python
from dataclasses import dataclass
from typing import Optional


@dataclass
class DNode:
    data: int
    pNext: Optional["DNode"] = None
    pPrev: Optional["DNode"] = None


def build_doubly(vals: list[int]) -> Optional[DNode]:
    head = tail = None
    for v in vals:
        node = DNode(v, None, tail)
        if head is None:
            head = tail = node
        else:
            tail.pNext = node
            tail = node
    return head


def verify_doubly_invariants(head: Optional[DNode]) -> list[int]:
    if head is None:
        return []
    assert head.pPrev is None
    fwd, cur, tail = [], head, None
    while cur is not None:
        fwd.append(cur.data)
        if cur.pNext is not None:
            assert cur.pNext.pPrev is cur
        tail = cur
        cur = cur.pNext
    assert tail.pNext is None
    bwd = []
    cur = tail
    while cur is not None:
        bwd.append(cur.data)
        cur = cur.pPrev
    assert fwd == list(reversed(bwd))
    return fwd


def insert_before_doubly(head: Optional[DNode], target: Optional[DNode], x: int) -> Optional[DNode]:
    if target is None:
        return head
    node = DNode(x, target, target.pPrev)
    if target.pPrev is not None:
        target.pPrev.pNext = node
    else:
        head = node
    target.pPrev = node
    return head


def remove_all_xs_doubly(head: Optional[DNode], x: int) -> tuple[Optional[DNode], list[str]]:
    cur = head
    steps = []
    while cur is not None:
        if cur.data == x:
            if cur.pNext is not None:
                cur.pNext.pPrev = cur.pPrev
            if cur.pPrev is not None:
                cur.pPrev.pNext = cur.pNext
            else:
                head = cur.pNext
            steps.append(f"del({cur.data})->head={head.data if head else None}")
            cur = cur.pNext
        else:
            cur = cur.pNext
    return head, steps


@dataclass
class CNode:
    data: int
    pNext: Optional["CNode"] = None


def build_circular(vals: list[int]) -> Optional[CNode]:
    if not vals:
        return None
    first = CNode(vals[0])
    tail = first
    for v in vals[1:]:
        tail.pNext = CNode(v)
        tail = tail.pNext
    tail.pNext = first
    return first


def find_x_circular(first: Optional[CNode], x: int) -> tuple[Optional[CNode], list[int]]:
    if first is None:
        return None, []
    visited = [first.data]
    if first.data == x:
        return first, visited
    cur = first.pNext
    while cur is not first and cur.data != x:
        visited.append(cur.data)
        cur = cur.pNext
    if cur is not first:
        visited.append(cur.data)
    if cur.data == x:
        return cur, visited
    return None, visited


d = build_doubly([5, 5, 2, 5, 8, 5])
d = insert_before_doubly(d, d.pNext.pNext, 1)  # insert 1 before 2
print("doubly after insert_before(2, 1):", verify_doubly_invariants(d))
d, trace = remove_all_xs_doubly(d, 5)
print("doubly after removeAllXs2(5):", verify_doubly_invariants(d))
print("doubly trace:", trace)

for label, arr, target in [
    ("empty", [], 10),
    ("1-node-hit", [7], 7),
    ("1-node-miss", [7], 9),
    ("4-node-hit", [10, 20, 30, 40], 30),
    ("4-node-miss", [10, 20, 30, 40], 99),
]:
    c = build_circular(arr)
    node, visited = find_x_circular(c, target)
    print(f"{label} find({target}): found={node.data if node else None}, visited={visited}")
# doubly after insert_before(2, 1): [5, 5, 1, 2, 5, 8, 5]
# doubly after removeAllXs2(5): [1, 2, 8]
# doubly trace: ['del(5)->head=5', 'del(5)->head=1', 'del(5)->head=1', 'del(5)->head=1']
# empty find(10): found=None, visited=[]
# 1-node-hit find(7): found=7, visited=[7]
# 1-node-miss find(9): found=None, visited=[7]
# 4-node-hit find(30): found=30, visited=[10, 20, 30]
# 4-node-miss find(99): found=None, visited=[10, 20, 30, 40]
```

## Common misconceptions and important distinctions

- **Ordered linked list search is still $O(n)$ in the worst case.** Early stopping in `search4X` avoids visiting nodes with `data > x`, so unsuccessful searches for smaller values finish sooner, but you still cannot jump to the middle node in $O(1)$ as in binary search on an array (S9–S10).
- **Doubly linked list operations must guard *both* `cur->pPrev` and `cur->pNext` against `nullptr`.** Omitting `if (cur->pNext)` crashes when deleting the tail node, and omitting `if (cur->pPrev) ... else pHead = cur->pNext;` crashes on the head node or leaves `pHead` dangling (S11, S13).
- **Advance `cur` before `delete` when deleting during traversal.** In `removeAllXs2`, saving `Node* tmp = cur;`, moving `cur = cur->pNext;`, and *then* calling `delete tmp;` prevents reading `cur->pNext` from freed heap memory (S13).
- **A 1-node circular linked list does not have `pNext == nullptr`.** Its sole node points to itself (`pFirst->pNext == pFirst`), and only an empty circular list has `pFirst == nullptr` (S14).
- **Circular traversal must stop on `pCur == pFirst`, not `pCur == nullptr`.** Using a `nullptr` loop condition on a circular list causes an infinite loop; `findX` avoids this by checking `pFirst` first and then walking from `pFirst->pNext` until `pCur == pFirst` (S16).
- **Structural vs. value variations.** "Ordered" describes a **value invariant** ($a_1 \le a_2 \le \cdots \le a_N$), whereas "singly", "doubly", and "circular" describe **pointer topology**; in practice, a doubly or circular list can also be maintained in sorted order (S6–S7, S11, S14).

## Summary

- A **singly linked list** represents an empty list with `pHead = nullptr` and chains nodes via `pNext` until the last node's `nullptr`; common exercises include inserting before/after `K`, removing `X`, and deduplicating while keeping the first occurrence (S3–S5).
- An **ordered linked list** maintains $a_1 \le a_2 \le \cdots \le a_N$, enabling `search4X` to stop early as soon as `pHead->data >= x` (S7–S10).
- A **doubly linked list** adds `pPrev` alongside `pNext` (with `nullptr` at both ends), allowing `removeAllXs2` to unlink matched nodes in a single pass with `cur` while updating neighbor links and `pHead` via null checks (S11–S13).
- A **circular linked list** connects the last node back to `pFirst` (with a 1-node list pointing to itself), so `findX` starts at `pFirst->pNext` after checking `pFirst` and halts after one full circle upon returning to `pFirst` (S14–S16).

## Review questions

1. How is an empty singly linked list represented, and what is the `pNext` value of the last node in a non-empty singly linked list?
2. Why does inserting a new node *before* node `K` in a singly linked list require a `Node*& pHead` parameter (or `Node**`), whereas inserting *after* `K` does not?
3. In Slide 10's `search4X(Node* pHead, int x)`, why does advancing `pHead = pHead->pNext;` inside the loop not corrupt the caller's `pHead` pointer, and why must the `if` statement check `pHead && pHead->data == x` after the loop?
4. What are the boundary pointer values (`pPrev` of the first node and `pNext` of the last node) in a doubly linked list?
5. In Slide 13's `removeAllXs2(Node* &pHead, int x)`, what happens if `cur` is (a) the head node of a 3-node list, (b) the tail node of a 3-node list, and (c) the sole node of a 1-node list?
6. Why must `cur = cur->pNext;` execute *before* `delete tmp;` in `removeAllXs2`?
7. What does `pFirst->pNext` point to in a circular linked list with only **one** node?
8. Trace Slide 16's `findX(pFirst, x)` on a 1-node circular list containing `[42]` when searching for `x = 99`. Why does the `while` loop not run forever?

> [!question]- Short answers
> 1. An empty list is represented by `pHead == nullptr`, and the last node's `pNext` is `nullptr` (S3–S4).
> 2. If `K` is the first node (`pHead`), inserting *before* `K` changes which node is the new head, so the caller's `pHead` must be updated; inserting *after* `K` only modifies `K->pNext` (S5, Supplementary).
> 3. `pHead` is passed by value (`Node*`), so only the local copy moves; after the loop, `pHead` may be `nullptr` or point to a node with `data > x`, so both conditions must be checked to confirm a match (S10).
> 4. The first node's `pPrev` is `nullptr`, and the last node's `pNext` is `nullptr` (S11).
> 5. (a) `cur->pNext->pPrev` becomes `nullptr` and the `else` branch sets `pHead = cur->pNext`; (b) `if (cur->pNext)` is skipped and `cur->pPrev->pNext` becomes `nullptr`; (c) `if (cur->pNext)` is skipped and the `else` branch sets `pHead = nullptr` (S13).
> 6. Once `delete tmp` frees the node, reading `cur->pNext` (when `cur == tmp`) would be a use-after-free undefined behavior bug (S13, Supplementary).
> 7. It points back to `pFirst` itself (`pFirst->pNext == pFirst`) (S14).
> 8. `pFirst->data == 99` is false, so `pCur = pFirst->pNext` sets `pCur = pFirst`; the `while (pCur != pFirst && ...)` condition is immediately false, and `if (pCur->data == 99)` is false, so `findX` returns `nullptr` (S16).

## References

- Lecture slides: `CS160_Week8.pdf` (*Week 8: Linked Lists*, slides 1–16), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 8: Linked lists — singly, doubly, and circular) and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapters on dynamic memory allocation and linked structures.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapter on linked data structures.

Previous: [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Lecture 7.2]] · Course: [[Courses/CS160/index|CS160]]
