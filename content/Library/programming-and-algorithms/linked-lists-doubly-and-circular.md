---
title: "Lecture 8 — Linked Lists: Singly, Doubly, and Circular"
note_id: programming-and-algorithms-linked-lists-doubly-and-circular
lang: en
type: article
order: 80
sources:
  - "Programming: weekly slides 8 (local source) (slides 1–16)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - linked-lists
  - doubly-linked-list
  - circular-linked-list
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 8 (local source)`. **(S12)** means "slide 12". The code on slides 10, 13 and 16 is reproduced exactly.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17 -fsanitize=address,undefined` (no leaks, no invalid access); the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

[[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] built a singly linked list: each node knows only the next one. That makes some jobs awkward: you cannot go backwards, removing a node needs the node before it, and searching always walks to the end. This lecture shows three variations, each solving one of these problems by changing **how the nodes are linked** or **what is promised about their order**:

1. a review of singly linked lists and their operations (S3–S5);
2. the **ordered** linked list: values kept in order, so a search can stop early (S6–S10);
3. the **doubly** linked list: each node also knows the previous one (S11–S13);
4. the **circular** linked list: the last node links back to the first (S14–S16).

**Before you start:** [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] (nodes, `pHead`, traversal, inserting at the beginning).

## 1. Review: singly linked lists

A singly linked list starts **empty**, represented by a null pointer, `pHead` (S3). When it has nodes (S4):

- `pHead` points to the **first** node;
- each node's `pNext` points to the **next** node;
- the **last** node's `pNext` is `nullptr`.

```text
  pHead
 [  ●──]──► [ data | ●─]──► [ data | ●─]──► ... ──► [ data | null ]
```

The popular operations (S5), with the node `struct Node { int val; Node* pNext; };`: insert X **after** node K, insert X **before** node K, **remove** node X, and remove all **duplicates** keeping the first of each. They are the exercises of Lecture 7.2; worked solutions are in [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|that note]], section 3.6.

## 2. Ordered linked lists

### 2.1 The idea and its operations

Besides the plain singly linked list, there are **ordered**, **doubly** linked and **circular** linked lists (S6). In an **ordered linked list**, the values are kept in order: $a_1 \le a_2 \le a_3 \le \dots \le a_N$ (S7).

Its operations (S8): create the list; find a node with value X; insert X; remove a node with value X; remove all nodes with value X; **merge** two ordered lists into one; and so on.

### 2.2 Stopping early

When searching for X, you do **not** need to go further once the current value is **already bigger than X**: all later values are bigger still (S9). For example, the search pointer `pCur` can stop at $a_3$ if $a_3 > X$ (S9).

The slide's search (S10), where the node is `struct Node { int data; Node* pNext; };`:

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

> [!example] Supplementary — How `search4X` works
> - The loop moves **while** the current value is **smaller** than x. It stops at the first node with `data >= x`, or at the end (`pHead` becomes `nullptr`).
> - After the loop, the node is either x (found) or bigger than x (x is not in the list), or there is no node at all.
> - `pHead &&` comes **first** in both conditions: short-circuit evaluation (Topic 2) makes sure `pHead->data` is never read through a null pointer.
> - Moving `pHead` here is **safe**: it is a copy (passed by value), so the caller's head does not change. (Compare Lecture 7.2, where moving the real head lost the list.)
>
> **Trace** in the list `1 3 5 9`, searching for 4: 1 < 4 → move; 3 < 4 → move; 5 < 4 is false → stop at 5. 5 ≠ 4, so return `nullptr` after looking at only 3 nodes. Searching for 9 visits all four nodes and finds it.

> [!example]- Supplementary — Inserting in order, and merging two ordered lists
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pNext;
> };
>
> //Search for X, return the pointer to X
> //or nullptr if not found
> Node* search4X(Node* pHead, int x) {
>     while (pHead && pHead->data < x)
>         pHead = pHead->pNext;
>     if (pHead && pHead->data == x) return pHead;
>     else return nullptr;
> }
>
> // Insert x so that the list stays in ascending order.
> void insertOrdered(Node*& pHead, int x) {
>     Node* p = new Node{x, nullptr};
>     if (pHead == nullptr || x <= pHead->data) {   // new first node
>         p->pNext = pHead;
>         pHead = p;
>         return;
>     }
>     Node* prev = pHead;                           // last node with data < x
>     while (prev->pNext != nullptr && prev->pNext->data < x)
>         prev = prev->pNext;
>     p->pNext = prev->pNext;
>     prev->pNext = p;
> }
>
> // Merge two ascending lists into one ascending list (reusing their nodes).
> Node* merge(Node* a, Node* b) {
>     Node dummy{0, nullptr};                       // a helper node in front of the result
>     Node* tail = &dummy;
>     while (a != nullptr && b != nullptr) {
>         if (a->data <= b->data) { tail->pNext = a; a = a->pNext; }
>         else                    { tail->pNext = b; b = b->pNext; }
>         tail = tail->pNext;
>     }
>     tail->pNext = (a != nullptr) ? a : b;         // attach what is left
>     return dummy.pNext;
> }
>
> void print(Node* p) { for (; p; p = p->pNext) cout << p->data << " "; cout << endl; }
> void destroy(Node* p) { while (p) { Node* n = p->pNext; delete p; p = n; } }
>
> int main() {
>     Node* L1 = nullptr;
>     for (int x : {5, 1, 9, 3}) insertOrdered(L1, x);
>     print(L1);
>     cout << (search4X(L1, 9) != nullptr) << (search4X(L1, 4) != nullptr) << endl;
>
>     Node* L2 = nullptr;
>     for (int x : {8, 2, 4}) insertOrdered(L2, x);
>     Node* M = merge(L1, L2);
>     print(M);
>     destroy(M);
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 1 3 5 9 
> 10
> 1 2 3 4 5 8 9 
> ```
>
> **Insert in order**: find the last node whose value is smaller than x, and link the new node after it; inserting before the first node is the special case that changes `pHead`. **Merge**: repeatedly take the smaller front node of the two lists, then attach whatever remains. Each node is visited once, so merging lists of lengths n and m takes about n + m steps.

## 3. Doubly linked lists

### 3.1 Two links per node

In a **doubly linked list**, each node has **two links**: `pPrev` to the previous node and `pNext` to the next (S11). The first node's `pPrev` is `nullptr`, and the last node's `pNext` is `nullptr` (S11).

```text
          null ◄──┐
  pHead          │
 [  ●──]──► [ ● | a1 | ●─]◄─►[ ● | a2 | ●─]◄─► ... ◄─►[ ● | aN | ● ]──► null
```

```cpp
struct Node {
    int data;
    Node* pPrev;
    Node* pNext;
};
```

What this buys: you can go **backwards**, and a node can be removed **without first finding the node before it**, since `cur->pPrev` gives it directly. The price: twice as many links to update on every insertion or removal.

Common operations (S12): create the list; insert at the beginning; insert X **after** node K; insert X **before** node K; remove a node with value X; remove all nodes with value X; and so on.

### 3.2 Removing all nodes with value X

The slide's code (S13):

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

The slide's notes (S13):

- **thanks to the double links**, we just traverse, without worrying about keeping a `prev` pointer;
- **make sure the node is valid** before using it: `if (cur->pNext)` and `if (cur->pPrev)` avoid following a null pointer;
- **update `pHead` when the old first node is removed**: a node with no `pPrev` is the first node, so `pHead` moves to the next one.

> [!example] Supplementary — What the four link updates do
> To remove `cur` between `A` and `B` (`A ◄─► cur ◄─► B`):
>
> 1. `B->pPrev = A` (B now looks back to A);
> 2. `A->pNext = B` (A now looks forward to B);
> 3. remember `cur` in `tmp`, move `cur` to `B` **first**;
> 4. `delete tmp`.
>
> Moving `cur` before `delete` matters: after `delete`, reading `tmp->pNext` would be using freed memory.
>
> The four cases, all handled by the two `if`s: `cur` in the middle (both links exist); `cur` is the last node (`pNext` is null: skip step 1); `cur` is the first node (`pPrev` is null: move `pHead` instead of step 2); `cur` is the only node (both null: `pHead` becomes `nullptr`).

> [!example]- Supplementary — Insert at the beginning, insert after a node, and `removeAllXs2` together
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pPrev;
>     Node* pNext;
> };
>
> void insertAtBeginning(Node*& pHead, int x) {
>     Node* p = new Node{x, nullptr, pHead};
>     if (pHead != nullptr) pHead->pPrev = p;   // the old first node now has a previous
>     pHead = p;
> }
>
> void insertAfter(Node* k, int x) {            // k is a valid node of the list
>     Node* p = new Node{x, k, k->pNext};
>     if (k->pNext != nullptr) k->pNext->pPrev = p;
>     k->pNext = p;
> }
>
> void removeAllXs2(Node* &pHead, int x) {
>     Node* cur = pHead;
>     while (cur) {
>         if (cur->data == x) {
>             if (cur->pNext) cur->pNext->pPrev = cur->pPrev;
>             if (cur->pPrev) cur->pPrev->pNext = cur->pNext;
>             else pHead = cur->pNext;
>             Node* tmp = cur;
>             cur = cur->pNext;
>             delete tmp;
>         }
>         else cur = cur->pNext;
>     }
> }
>
> void print(Node* p) {
>     Node* last = nullptr;
>     for (; p; p = p->pNext) { cout << p->data << " "; last = p; }
>     cout << "| backwards: ";
>     for (; last; last = last->pPrev) cout << last->data << " ";
>     cout << endl;
> }
>
> int main() {
>     Node* pHead = nullptr;
>     for (int x : {2, 7, 2, 2}) insertAtBeginning(pHead, x);   // 2 2 7 2
>     print(pHead);
>     insertAfter(pHead->pNext->pNext, 5);                       // after the 7
>     print(pHead);
>     removeAllXs2(pHead, 2);
>     print(pHead);
>     removeAllXs2(pHead, 7);
>     removeAllXs2(pHead, 5);
>     cout << (pHead == nullptr) << endl;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 2 2 7 2 | backwards: 2 7 2 2 
> 2 2 7 5 2 | backwards: 2 5 7 2 2 
> 7 5 | backwards: 5 7 
> 1
> ```
>
> Printing the list **backwards** checks that every `pPrev` link was updated correctly. Removing all the 2s removed the first node twice in a row, the last node, and nodes in the middle.

## 4. Circular linked lists

### 4.1 The last node links back to the first

A **circular linked list** is a singly linked list whose **last node points to the first** (S14). Its entry pointer is called `pFirst`. A circular list with **only one node** has that node pointing to **itself** (S14).

```text
  pFirst
 [  ●──]──► [ a1 | ●─]──► [ a2 | ●─]──► ... ──► [ aN | ●─]──┐
                ▲                                          │
                └──────────────────────────────────────────┘
```

Operations (S15): create the list; find X; insert X after node K; insert X before node K; remove a node with value X; remove all nodes with value X; and so on.

### 4.2 Finding X: stop after one full circle

There is no `nullptr` at the end, so a loop like `while (p != nullptr)` would **never stop**. **Stop when you have gone around the whole list** (S16). The slide's code (S16):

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

It checks the first node, then **starts from the 2nd node**, and has finished a full circle **when it meets `pFirst` again** (S16).

> [!example] Supplementary — Why the first line is needed
> - `!pFirst`: an **empty** list returns `nullptr` at once (returning `pFirst`, which is null).
> - `pFirst->data==x`: the first node is checked **separately**, because the loop uses "back at `pFirst`" as its stopping condition and would never look at it.
> - After the loop, `pCur` is either the node with x, or `pFirst` again (a full circle without finding x). In the second case `pFirst->data != x` was already checked, so the function returns `nullptr`.
>
> **Trace** in the circle `1 → 2 → 3 → (1)`, searching for 9: 1 ≠ 9; start at 2: 2 ≠ 9 → 3; 3 ≠ 9 → back to 1 = `pFirst` → stop; 1 ≠ 9 → `nullptr`.

> [!example]- Supplementary — Building and freeing a circular list
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pNext;
> };
>
> Node* findX(Node* pFirst, int x) {
>     if (!pFirst || pFirst->data==x) return pFirst;
>     Node* pCur = pFirst->pNext;
>     while (pCur!=pFirst && pCur->data!=x)
>         pCur = pCur->pNext;
>     if (pCur->data==x) return pCur;
>     return nullptr;
> }
>
> // Insert x after node k (k is in the list); with an empty list, x becomes the only node.
> void insertAfter(Node*& pFirst, Node* k, int x) {
>     if (pFirst == nullptr) {
>         pFirst = new Node{x, nullptr};
>         pFirst->pNext = pFirst;            // one node pointing to itself
>         return;
>     }
>     k->pNext = new Node{x, k->pNext};
> }
>
> void print(Node* pFirst) {
>     if (!pFirst) { cout << "(empty)" << endl; return; }
>     Node* p = pFirst;
>     do { cout << p->data << " "; p = p->pNext; } while (p != pFirst);
>     cout << endl;
> }
>
> int main() {
>     Node* pFirst = nullptr;
>     insertAfter(pFirst, nullptr, 1);       // 1 -> itself
>     insertAfter(pFirst, pFirst, 3);        // 1 3
>     insertAfter(pFirst, pFirst, 2);        // 1 2 3
>     print(pFirst);
>     cout << findX(pFirst, 3)->data << " " << (findX(pFirst, 9) == nullptr) << endl;
>
>     // free: break the circle, then delete like a singly linked list
>     Node* p = pFirst->pNext;
>     pFirst->pNext = nullptr;
>     while (p) { Node* n = p->pNext; delete p; p = n; }
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 1 2 3 
> 3 1
> ```
>
> `print` uses `do … while` (Lecture 3.2): the body must run once **before** the "back at `pFirst`" test, otherwise it would stop immediately. To free the list, first **break the circle**, then delete node by node as in a singly linked list.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Compare the four kinds**: singly (one link, ends at `nullptr`), ordered (values sorted, early stop), doubly (`pPrev` and `pNext`), circular (last node → first, no `nullptr`).
> - **Trace `search4X`, `removeAllXs2` and `findX`** on a small list: count the nodes visited; say what is returned.
> - **Why `pHead &&` comes first**: short-circuit evaluation protects against dereferencing `nullptr`.
> - **Doubly linked removal**: write the two link updates and the special case for the first node; move `cur` before `delete`.
> - **Circular traversal**: stop when you return to `pFirst`; check the first node separately; a one-node circle points to itself.
> - **Draw pointer diagrams** before and after each operation, and name every link that changes.
> - **Advantages / costs**: doubly = backwards traversal and easy removal, but more links to maintain; ordered = early stop, but insertion must find the right place.

## Common misconceptions and important distinctions

- **"An ordered list can use binary search."** No: there is no direct access to the middle; you still walk node by node, but you can **stop early** (S9).
- **"Moving `pHead` in `search4X` loses the list."** Not here: `pHead` is a copy (passed by value). It would if passed by reference (S10).
- **"In a doubly linked list you need `prev` to remove a node."** No: `cur->pPrev` gives it (S13).
- **"Deleting `cur` then moving to `cur->pNext`."** That reads freed memory; move first, then delete (S13).
- **"A circular list ends at `nullptr`."** It never does; a `nullptr` test would loop forever (S14, S16).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Singly linked list | `pHead`; each `pNext` → next; last → `nullptr` | S3–S5 |
| Kinds of lists | ordered, doubly linked, circular | S6 |
| Ordered list | values sorted; operations include merge | S7–S8 |
| Early stop | stop once `data >= x` | S9–S10 |
| Doubly linked node | `pPrev`, `pNext`; ends are `nullptr` | S11–S12 |
| Remove all X (doubly) | relink both neighbours; move `pHead` for the first node | S13 |
| Circular list | last → first; one node → itself | S14–S15 |
| Find in a circle | check `pFirst`, then loop until back at `pFirst` | S16 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **ordered linked list** | a linked list whose values are kept in ascending order |
| **early stop** | ending a search as soon as the values pass the target |
| **merge** | combining two ordered lists into one ordered list |
| **doubly linked list** | each node links to both the previous and the next node |
| **`pPrev`** | the link to the previous node |
| **circular linked list** | the last node links back to the first one |
| **`pFirst`** | the entry pointer into a circular list |
| **full circle** | going around a circular list until reaching the start again |

## Review questions

1. How is an empty singly linked list represented? What does the last node point to?
2. Why can a search in an ordered list stop early? Trace `search4X` for x = 6 in `2 4 7 9`.
3. Why is it safe for `search4X` to move `pHead`?
4. Draw a doubly linked node and list. What are `pPrev` of the first node and `pNext` of the last node?
5. In `removeAllXs2`, what happens when the removed node is the first one? The last one?
6. Why must `cur = cur->pNext;` come before `delete tmp;`?
7. What does a circular list with one node look like?
8. Why does `findX` check `pFirst->data` before the loop?
9. Give one advantage and one cost of a doubly linked list compared with a singly linked one.

> [!question]- Short answers
> 1. By `pHead == nullptr`; the last node's `pNext` is `nullptr` (S3–S4).
> 2. All later values are larger, so once a value passes x, x cannot appear. For 6: 2 → 4 → 7 (7 ≥ 6, stop); 7 ≠ 6 → `nullptr` (S9–S10).
> 3. It is a copy of the caller's pointer (passed by value) (S10).
> 4. Each node has `pPrev`, data and `pNext`; the first node's `pPrev` and the last node's `pNext` are `nullptr` (S11).
> 5. First node: it has no `pPrev`, so `pHead` moves to the next node. Last node: it has no `pNext`, so only the previous node's `pNext` is updated (S13).
> 6. After `delete`, the node's memory is no longer ours; reading its `pNext` would use freed memory (S13).
> 7. A single node whose `pNext` points to itself (S14).
> 8. The loop stops when it returns to `pFirst`, so it never examines `pFirst` itself (S16).
> 9. Advantage: backwards traversal, and removing a node without searching for its predecessor. Cost: an extra pointer per node and more links to update (S11–S13).

## References

- Lecture slides: `Programming: weekly slides 8 (local source)` (*Week 8: Linked Lists*, slides 1–16), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on dynamic memory and linked structures.
- Walter Savitch, *Absolute C++*: chapter on linked data structures.

Previous: [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Topic 6]] · Next: [[Library/programming-and-algorithms/linked-lists-and-invariants|Topic 7]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
