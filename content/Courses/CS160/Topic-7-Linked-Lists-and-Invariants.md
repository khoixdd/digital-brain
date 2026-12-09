---
title: "Topic 7 — Linked Lists and Structural Invariants"
note_id: cs160-topic-7
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T7"
order: 107
sources:
  - "Week_7_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, linked-lists, invariants, pointers, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `Week_7_Updated.pdf` (slides 1–43). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add heap diagrams, invariant proofs, worked solutions to in-class prompts, doubly/circular comparisons, and verified code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Topic 6]]: pointers, dynamic heap allocation (`new` / `delete`), ownership, and lifetime.

## Overview

In the CS160 syllabus (§5), Topic 8 covers **linked lists (singly, doubly, and circular)**; by slide title, `Week_7_Updated.pdf` corresponds to this unit in the updated modern C++ slide series (*Topic 7: Linked lists and structural invariants*, inferred from the deck title). Building directly on [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Topic 6]], this deck focuses on singly linked lists — how individual heap-allocated nodes are wired together, how to prove pointer updates preserve structural invariants, and how ownership rules prevent leaks, dangling pointers, and double deletion (S1, S4).

**Learning objectives.** After this lecture you should be able to:

- draw the heap objects and pointer links behind `head`, `tail`, and `next` (S2, S6–S7);
- state and verify structural, traversal, reversal, and `head`–`tail` invariants (S2, S8, S10, S12, S19);
- insert, search, reverse, copy, and erase nodes — including uniform `Node**` erasure and consecutive-match removal — without breaking the chain (S2, S11, S15–S28);
- distinguish owning pointers from borrowed pointers, explain why shallow copies cause double deletion, and implement deep copy safely (S2, S29–S31);
- detect cycles and locate the cycle entry using Floyd's two-pointer algorithm and modular arithmetic (S32–S34);
- compare linked lists with contiguous arrays in operation cost, pointer overhead, and cache locality, and verify pointer code with AddressSanitizer (S2, S35–S37);
- contrast singly linked lists with doubly and circular linked lists from the syllabus perspective (Supplementary).

## 1. Motivation, node representation, and invariants

### 1.1 Opening puzzle: deleting a known node (value vs. identity)

The lecture opens with a contract puzzle (S3): suppose you are given `head` and a pointer `p` to a node inside a singly linked list, with **no predecessor pointer or backward link**. Can you erase **that exact node** in $O(1)$ time in every case? In particular, consider the **final node** and **pointers held by other callers**, and explain why copying the successor's value changes the contract (S3).

> [!note] Supplementary — worked answer to the opening puzzle (S3)
> Suppose the list is `A -> B -> C -> nullptr`, and `p` points to `B`. A classic trick copies `C->value` into `B->value` and deletes `C` (`B->next = C->next; delete C;`). Why does that **fail** to erase the exact node `p` in general?
>
> 1. **The final node has no successor.** If `p` points to `C` (`p->next == nullptr`), there is no next node to copy from. You cannot update the predecessor `B->next = nullptr` in $O(1)$ without a backward link or traversing from `head`.
> 2. **Value vs. identity (aliasing contract).** Even for an interior node `B`, copying `C->value` into `B` destroys node `C` in memory while keeping node `B` alive with `C`'s data. Any caller holding a borrowed pointer `q` to `C` now has a **dangling pointer** (even though `C`'s value is still in the list!), and any caller holding `p` to `B` thinks `B` was deleted yet `p` still points to live memory whose value silently mutated.
>
> Erasing an arbitrary known node by **identity** in $O(1)$ requires either a **predecessor link** (doubly linked list) or access to the incoming link slot (`Node**`).

### 1.2 Why linked lists exist alongside arrays

Inserting near the front of a contiguous array requires shifting all later elements to make room (S5). A **linked list** instead stores separate nodes connected by pointers, so re-linking a known spot does not shift other elements (S5). However, **finding a target position still requires linear traversal** from `head` (S5).

> [!tip] Supplementary — inserting after a known node vs. finding it first (S5)
> - If you **already hold** a pointer `pos` to a live node, `insertAfter(pos, x)` allocates one node and updates two pointers in $O(1)$ time regardless of list length $n$.
> - If you are only given `head` and a **key** or **position index** $k$, locating `pos` takes $O(k)$ (up to $O(n)$) pointer hops before that $O(1)$ link update can happen.

### 1.3 Nodes, `head`, and the empty list

Each node stores a data `value` and a pointer `next` to the successor node, with `nullptr` marking the end of the chain (S6). Crucially, `next` is a pointer stored inside the node — **not** an embedded copy of another node (S6):

```cpp
struct Node {
  int value;
  Node* next;
};
```

A pointer `head` points to the first node when one exists; `head == nullptr` represents an empty list, and no node owns the `head` variable itself (S7):

```cpp
Node* head = nullptr;
head = new Node{8, nullptr};
```

> [!example] Supplementary — heap diagrams for S6 and S7
> **Before and after `head = new Node{8, nullptr};` (S7):**
>
> ```text
> Before:   head ──▶ nullptr
>
> After:    head ──▶ [ value: 8 | next: nullptr ]   (heap node)
> ```
>
> **Three nodes with values `8`, `5`, `12` (S6):**
>
> ```text
> head ──▶ [ 8 | next ] ──▶ [ 5 | next ] ──▶ [ 12 | nullptr ]
> ```
>
> ```mermaid
> flowchart LR
>   H["head"] --> N1["8 | next"]
>   N1 --> N2["5 | next"]
>   N2 --> N3["12 | nullptr"]
> ```

### 1.4 Structural invariants

Slide 8 states the three **structural invariants** of a valid singly linked list (S8):

1. Following `next` from `head` reaches each live list node **once**.
2. The final node has `next == nullptr` (when the list is nonempty).
3. No reachable node is freed while the list still uses it.

> [!note] Supplementary — which invariant does a cycle violate? (S8)
> A cycle violates **both (1) and (2)**:
> - Following `next` from `head` loops infinitely and visits cycle nodes **more than once** (violating "reaches each live list node once").
> - There is **no final node** with `next == nullptr` along that path (violating invariant 2).

## 2. Traversal, in-place reversal, and search

### 2.1 Traversal without losing `head`

To walk the list without overwriting the owner-facing entry point `head`, use a local cursor `cur` (S9):

- check `cur != nullptr` before dereferencing `cur`;
- advance `cur = cur->next` **exactly once** on each continuing iteration (S9).

```cpp
for (Node* cur = head; cur != nullptr; cur = cur->next)
  std::cout << cur->value << " ";
```

Slide 10 formalizes the **traversal invariant** (S10):

- Before each condition check, `cur` points to the **next unvisited node** (or `nullptr`).
- All earlier reachable nodes have already been processed.
- When `cur == nullptr`, every node in the list has been visited.

> [!example] Supplementary — tracing empty, one-node, and three-node lists, plus termination (S9–S10)
> - **Empty (`head == nullptr`):** `cur` starts at `nullptr`; condition `cur != nullptr` is immediately false; 0 iterations, prints nothing.
> - **One node (`[8]`):** iteration 1 prints `8 `, advances `cur = nullptr`, condition fails, stops.
> - **Three nodes (`[8 -> 5 -> 12]`):** prints `8 5 12 `, visits `8`, `5`, `12` in order, then `cur` becomes `nullptr`.
> - **Why it terminates on an acyclic finite list (S10):** let $r(cur)$ be the number of remaining reachable nodes starting at `cur`. Because the list is finite and acyclic, $r(cur) \in \mathbb{N}$ is finite and strictly decreases by $1$ on each step (`cur = cur->next`), so it must reach $0$ (`cur == nullptr`) in $n$ iterations.

### 2.2 In-place reversal and the two-chain invariant

An acyclic list can be reversed **in place** without allocating new nodes (S11):

```cpp
Node* prev = nullptr;
Node* cur = head;
while (cur) {
  Node* next = cur->next;
  cur->next = prev;
  prev = cur;
  cur = next;
}
head = prev;
```

Why must `next` be saved **before** `cur->next` is overwritten? Because assigning `cur->next = prev` destroys the only link to the unprocessed suffix; saving `Node* next = cur->next;` preserves reachability of the remainder (S11).

Slide 12 expresses the **reversal invariant** using two disjoint chains (S12):

- `prev` owns the **reversed processed prefix**.
- `cur` points to the **unprocessed suffix** in original order.
- The two chains are **disjoint** and together contain **every original node**.
- Each iteration moves one node from the front of `cur` to the front of `prev`.
- When `cur == nullptr`, `prev` contains the entire reversed sequence (S12).

> [!example] Supplementary — step-by-step reversal trace of `8 -> 5 -> 12` and double reversal (S11–S12)
> | Step | `prev` chain (reversed prefix) | `cur` chain (remaining suffix) | Total nodes |
> | --- | --- | --- | --- |
> | Init | `nullptr` | `8 -> 5 -> 12 -> nullptr` | 3 |
> | Iter 1 | `8 -> nullptr` | `5 -> 12 -> nullptr` | 3 |
> | Iter 2 | `5 -> 8 -> nullptr` | `12 -> nullptr` | 3 |
> | Iter 3 | `12 -> 5 -> 8 -> nullptr` | `nullptr` | 3 |
>
> After `head = prev;`, `head` points to `12 -> 5 -> 8 -> nullptr`.
> - **Variant (termination measure):** the length of the `cur` chain decreases by $1$ on every iteration from $n$ down to $0$.
> - **Ownership preservation:** no `new` or `delete` occurs, and at every step the union of nodes reachable from `prev` and `cur` equals the exact original node set (disjointness guarantees no node is duplicated or lost).
> - **Double reversal:** reversing `[12, 5, 8]` again produces `[8, 5, 12]`, restoring both the exact value order **and** the exact same node addresses.

### 2.3 Search and the borrowed-pointer contract

Linear search returns a `Node*` to the matching node or `nullptr` if absent (S13):

```cpp
Node* find(Node* head, int x) {
  for (Node* p = head; p; p = p->next)
    if (p->value == x) return p;
  return nullptr;
}
```

Crucially, this returned pointer is **borrowed** (S13):

- The caller must **not** `delete` the returned `Node*`.
- If a later erase operation frees that node, the borrowed pointer becomes **invalid** (dangling) (S13).
- With duplicate values, `find` stops at and returns the **first** matching node encountered from `head` (S13).

## 3. Insertion and Lab 1

### 3.1 Lab 1: building a chain

Lab 1 asks students to read a bounded number of integers and build a chain (S14):

- **Core:** append nodes and print values in input order.
- **Explore:** maintain a `tail` pointer so appending each node takes $O(1)$ time.
- Release every node cleanly when finished (S14).

### 3.2 Prepending a node and why `head` may need `Node*&`

To prepend `x` at the front of the list (S15):

1. Set the new node's `next` to the old `head`.
2. Move `head` to the new node, preserving the old chain behind it.

```cpp
Node* fresh = new Node{x, head};
head = fresh;
```

When placing this inside a helper function `pushFront`, the parameter must be `Node*& head` (**a reference to a pointer**) rather than `Node* head` (S16):

```cpp
void pushFront(Node*& head, int x) {
  head = new Node{x, head};
}
```

Passing `Node*` by value copies only the address into a local parameter, so reassigning `head` inside the function would not update the caller's `head` variable (S16).

> [!example] Supplementary — tracing `pushFront` on empty and two-node lists (S15–S16)
> - **Empty list (`head == nullptr`), `pushFront(head, 8)`:** `new Node{8, nullptr}` allocates `[8 | nullptr]`; `head` becomes that node.
> - **Two-node list (`head -> [5] -> [12]`), `pushFront(head, 8)`:** `new Node{8, head}` sets `fresh->next` to `[5]`, then `head = fresh` produces `head -> [8] -> [5] -> [12]`. Because `head` is passed as `Node*&`, the caller observes the new front node immediately.

### 3.3 Inserting after a known node

Given a pointer `pos` to a live node, `insertAfter` inserts `x` right after `pos` (S17):

```cpp
void insertAfter(Node* pos, int x) {
  Node* fresh = new Node{x, pos->next};
  pos->next = fresh;
}
```

The order of pointer writes is critical (S17): link the new node to `pos->next` (the old successor) **first**, and only **then** update `pos->next = fresh`. Reversing these steps overwrites `pos->next` before reading it, severing the rest of the list and leaking the suffix (see also Bug Court in §7.2) (S17, S38).

### 3.4 Appending with a `tail` pointer and the `head`–`tail` invariant

Maintaining a `tail` pointer makes appending to the end of the list $O(1)$ instead of scanning from `head` (S18):

```cpp
Node* fresh = new Node{x, nullptr};
if (!head) head = tail = fresh;
else { tail->next = fresh; tail = fresh; }
```

- When the list is empty (`!head`), **both** `head` and `tail` must be set to `fresh` (S18).
- When the list is nonempty, first link `tail->next = fresh`, then advance `tail = fresh` (S18).

Slide 19 states the **`head`–`tail` invariant** (S19):

1. **Empty:** `head == nullptr` **and** `tail == nullptr`.
2. **Nonempty:** `tail` is reachable from `head`, and `tail->next == nullptr`.

Every append (and every erase!) must preserve both clauses (S19).

> [!note] Supplementary — proving both append branches preserve the `head`–`tail` invariant, plus Lab 1 peer-challenge counterexample (S19–S20)
> - **Empty branch (`!head`):** by invariant (1), before the call `head == nullptr` and `tail == nullptr`. After `head = tail = fresh;` with `fresh->next == nullptr`, `head != nullptr`, `tail` equals `head` (reachable in 0 steps), and `tail->next == nullptr`. Invariant (2) holds.
> - **Nonempty branch (`head != nullptr`):** by invariant (2), `tail` was reachable from `head` and `tail->next == nullptr`. Setting `tail->next = fresh` extends the path from `head` through the old `tail` to `fresh`, and `tail = fresh` makes the new `tail` reachable from `head` with `tail->next == nullptr`. Invariant (2) holds.
> - **Lab 1 peer-challenge counterexample (S20):** suppose a student omits `tail = fresh;` in the `else` branch after appending `10`, `20`, `30` to an empty list:
>   1. Append `10`: `head = tail = [10]`. (Invariant holds.)
>   2. Append `20`: `tail->next = [20]`, **`tail` stays on `[10]`!** Now `tail->next != nullptr` — **first operation that violates the invariant**.
>   3. Append `30`: `tail->next = [30]` overwrites `[10]->next`, **leaking `[20]`** and leaving `[10 -> 30]`!

## 4. Deletion, uniform `Node**` erasure, and Lab 2

### 4.1 Removing the first node and removing after a predecessor

To remove the first node (`popFront`) (S21):

```cpp
if (head) {
  Node* old = head;
  head = head->next;
  delete old;
}
```

Save `old = head`, advance `head = head->next` **before** calling `delete old`, and never read `old->next` after `delete old` (use-after-free) (S21). On a single-node list, `head->next` is `nullptr`, so `head` becomes `nullptr` cleanly; on an empty list, `if (head)` does nothing (S21).

To erase the node immediately after a predecessor `prev` (S22):

```cpp
Node* victim = prev->next;
prev->next = victim->next;
delete victim;
```

Precondition: **both `prev != nullptr` and `prev->next != nullptr`** must hold; otherwise `prev->next` or `victim->next` dereferences null (S22).

### 4.2 Erasing by value: the `head` special case vs. `Node** link`

When erasing the first node whose value equals `x`, the target might be `head` itself, or it might follow a predecessor (S23). Notice that a **1-element list** exercises both boundary conditions (deleting `head` leaves the list empty, and deleting the last node updates the tail) (S23).

Instead of duplicating special-case logic for `head`, slides 24–25 introduce an elegant indirect-pointer technique: a **pointer to the link slot** (`Node**`) (S24–S25). Every incoming pointer to a node is either the `head` variable itself or some node's `next` field — both have type `Node*`, so `Node**` can hold the address of either location (S24):

```cpp
Node** link = &head;
while (*link && (*link)->value != x)
  link = &((*link)->next);

if (*link) {
  Node* victim = *link;
  *link = victim->next;
  delete victim;
}
```

At each iteration, `*link` designates the pointer slot currently pointing to the candidate node (`head` initially, then `prev->next`, etc.) (S24). Once the loop stops with `*link != nullptr`, `*link` is the exact pointer referencing `victim`. Setting `*link = victim->next;` updates either `head` or `prev->next` uniformly, keeping the suffix reachable, and then `delete victim;` frees the unlinked node once (S25).

> [!example] Supplementary — tracing `Node** link` across first, middle, last, and absent targets (S23–S25)
> Suppose `head -> [8] -> [5] -> [12] -> nullptr`:
> - **Delete `8` (first):** `link = &head`. `(*link)->value == 8`, loop stops immediately. `victim = [8]`, `*link = victim->next` updates `head` directly to `[5]`, `delete [8]`. Result: `head -> [5] -> [12]`.
> - **Delete `5` (middle):** `link` steps from `&head` to `&([8]->next)`. `(*link)->value == 5`. `*link = [12]` rewires `[8]->next` to `[12]`. Result: `head -> [8] -> [12]`.
> - **Delete `12` (last):** `link` steps to `&([5]->next)`. `*link = nullptr` rewires `[5]->next = nullptr`. Result: `head -> [8] -> [5] -> nullptr`.
> - **Delete `99` (absent):** `link` advances to `&([12]->next)`, where `*link == nullptr`. Loop stops, `if (*link)` is false, nothing deleted.
>
> **Why the suffix remains reachable (S25):** before `*link = victim->next;`, the path from `head` reaches the slot `*link`, which points to `victim`, followed by `victim->next` (the suffix). Writing `*link = victim->next` bypasses `victim` and connects the prefix directly to `victim->next`, so every node in the suffix remains reachable in one fewer hop.

### 4.3 Lab 2: erasing all matches and the consecutive-match bug

Lab 2 extends erasure to **remove every node whose value equals `x`**, testing head, middle, last, consecutive matches, and no match, with no leaks or dangling dereferences (S26).

Slide 27 highlights the classic **consecutive-match bug** (S27):

- After deleting a node, the successor shifts into the **same link slot** (`*link`).
- If the loop unconditionally advances `link` (or `prev`/`cur`) immediately after deleting, it **skips inspecting the new node now at that slot**!
- Instead, advance only when the current node is **kept**; when deleting, stay on the current link and inspect the replacement node (S27).
- The loop invariant should track **only nodes already retained** in the prefix before `link` (S26–S27).

> [!example] Supplementary — counterexample `[2, 2, 3, 2]` and correct `Node**` loop (S26–S27)
> **Why a buggy loop fails on `[2, 2, 3, 2]` when removing `2`:**
> Suppose a loop deletes the first `2` (advancing `head` to the second `2`) and then unconditionally advances `prev = cur; cur = cur->next;`. The second `2` is jumped over and remains in the list (`[2, 3]`)!
>
> **Correct `Node**` erase-all implementation:**
> ```cpp
> void eraseAll(Node*& head, int x) {
>   Node** link = &head;
>   while (*link) {
>     if ((*link)->value == x) {
>       Node* victim = *link;
>       *link = victim->next; // stay on same *link to inspect replacement!
>       delete victim;
>     } else {
>       link = &((*link)->next); // advance only when keeping *link
>     }
>   }
> }
> ```
>
> **Loop invariant:** every node strictly before the slot `link` has `value != x`, and `*link` points to the unexamined suffix.
> Trace on `[2, 2, 3, 2]` with `x = 2`:
> 1. `*link` is first `2` $\to$ delete, `head` becomes `[2, 3, 2]`, `link` stays `&head`.
> 2. `*link` is second `2` $\to$ delete, `head` becomes `[3, 2]`, `link` stays `&head`.
> 3. `*link` is `3` ($\neq 2$) $\to$ advance `link = &([3]->next)`.
> 4. `*link` is final `2` $\to$ delete, `[3]->next` becomes `nullptr`, `link` stays `&([3]->next)`.
> 5. `*link == nullptr` $\to$ loop ends; result is `[3]`.

### 4.4 Releasing the whole list

To destroy every node in a list of $n$ nodes (S28):

```cpp
while (head) {
  Node* old = head;
  head = head->next;
  delete old;
}
```

This saves `old = head`, advances `head` while `old` is still readable, and deletes `old`, executing **exactly $n$ `delete` calls** and leaving `head == nullptr` when finished (S28).

## 5. Ownership, copying, and cycle detection

### 5.1 Ownership vs. borrowed pointers

Linked-list bugs often stem from confusing **who owns a node** with **who is temporarily inspecting it** (S29):

- The **list owner** is responsible for allocating and releasing its nodes.
- A search result (like `find(head, x)`) **borrows** a node only while that node remains alive.
- Erasing that node invalidates **all borrowed aliases** pointing to it (S29).

> [!note] Supplementary — owner vs. borrower diagram (S29)
> ```text
> [Owner]    head ──▶ [ 8 | next ] ──▶ [ 5 | next ] ──▶ [ 12 | nullptr ]
>                                           ▲
> [Borrower] Node* hit = find(head, 5); ────┘   (must NOT delete hit;
>                                                becomes dangling if 5 is erased)
> ```

### 5.2 Why shallow copy is dangerous, and safe deep copy (`clone`)

Copying `head` copies **only a memory address**, not the heap nodes behind it (S30):

```cpp
Node* other = head;
// other and head now share the chain
```

Because both `other` and `head` reach the same nodes, two independent `clear` operations will perform **double deletion** (undefined behavior) (S30). To make sharing safe, either enforce **single unique ownership** (e.g., move semantics / disabling copy) or **deep copy** the chain so each owner gets disjoint heap nodes (S30–S31).

Slide 31 outlines the requirements for a **deep copy (`clone`)** (S31):

- Allocate new nodes and preserve the original node order.
- If allocation fails partway through (e.g., `std::bad_alloc`), **release the partial copy** so nothing leaks.
- A value-owning list class must explicitly define or control copy behavior (Rule of Three / Five) (S31).

> [!example] Supplementary — exception-safe `clone(head)` implementation (S31)
> ```cpp
> Node* clone(const Node* head) {
>   Node* copyHead = nullptr;
>   Node** tailLink = &copyHead;
>   try {
>     for (const Node* cur = head; cur != nullptr; cur = cur->next) {
>       *tailLink = new Node{cur->value, nullptr};
>       tailLink = &((*tailLink)->next);
>     }
>   } catch (...) {
>     clearList(copyHead); // free partial copy on allocation failure
>     throw;
>   }
>   return copyHead;
> }
> ```
>
> Using `Node** tailLink` preserves original order in $O(n)$ without a special case for the first node, and the `try`/`catch` block ensures zero leaks if `new` throws partway through.

### 5.3 Cycles and Floyd's tortoise-and-hare detection

If a malformed link creates a **cycle**, following `next` never reaches `nullptr` and simple traversal enters an infinite loop (S32). Cycles can be detected either by tracking visited node addresses or with **fast/slow pointers** (Floyd's algorithm) in $O(1)$ extra space (S32–S33):

```cpp
Node* slow = head;
Node* fast = head;
while (fast && fast->next) {
  slow = slow->next;
  fast = fast->next->next;
  if (slow == fast) { /* cycle found */ break; }
}
```

Why do the two speeds meet? (S33)

- `slow` advances 1 link per step; `fast` advances 2 links per step.
- Reaching a `nullptr` link (`!fast || !fast->next`) proves this path has **no cycle**.
- Once both pointers are inside a cycle of length $\lambda$, `fast` gains 1 step on `slow` per iteration, so their relative gap changes by 1 modulo $\lambda$ each step and must hit $0$ within at most $\lambda$ steps inside the cycle (S33).

### 5.4 Finding the cycle entry from a modular congruence

Slide 34 gives the exact congruence argument for locating the **cycle entry node** (S34):

Let $\mu$ be the prefix length (steps from `head` to the cycle entry), $\lambda$ be the cycle length, and $t$ be the meeting time (number of loop steps until `slow == fast`).

- At meeting time $t$, `slow` has taken $t$ steps and `fast` has taken $2t$ steps.
- Because they are at the same node inside the cycle, their step difference is a multiple of $\lambda$:

$$
2t - t = t \equiv 0 \pmod{\lambda}
$$

- Now reset one pointer to `head` and keep the other at the meeting node, then advance **both one link at a time** (S34).
- Their **first shared node** is the cycle entry (S34).

> [!example] Supplementary — proof for $\mu = 3, \lambda = 4, t = 4$ and the general proof (S34)
> **Concrete trace ($\mu = 3, \lambda = 4$):**
> Number the nodes `0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 3` (prefix `0, 1, 2` of length $\mu = 3$; cycle `3, 4, 5, 6` of length $\lambda = 4$; entry is node `3`):
>
> ```text
> head ──▶ [0] ──▶ [1] ──▶ [2] ──▶ [3] ──▶ [4]
>                                   ▲       │
>                                   │       ▼
>                                  [6] ◀── [5]
> ```
>
> - $t = 0$: `slow = 0`, `fast = 0`
> - $t = 1$: `slow = 1`, `fast = 2`
> - $t = 2$: `slow = 2`, `fast = 4`
> - $t = 3$: `slow = 3`, `fast = 6`
> - $t = 4$: `slow = 4`, `fast = 4` (**meeting!** Notice $t = 4$ is a multiple of $\lambda = 4$, and node `4` is $\mu = 3$ steps shy of node `3` along the cycle: `4 -> 5 -> 6 -> 3`!)
>
> Reset `p1 = head` (node `0`) and keep `p2 = 4`, advancing both by 1:
> - Step 1: `p1 = 1`, `p2 = 5`
> - Step 2: `p1 = 2`, `p2 = 6`
> - Step 3: `p1 = 3`, `p2 = 3` (**meet at entry node `3`!**)
>
> **General proof:** At meeting time $t \ge \mu$, `slow` is at distance $(t - \mu) \bmod \lambda$ past the entry. Since $t = k\lambda$ for some integer $k \ge 1$, taking $\mu$ more steps from the meeting node puts `p2` at distance $(k\lambda - \mu) + \mu = k\lambda \equiv 0 \pmod{\lambda}$ past the entry — i.e., **at the cycle entry**! Meanwhile, `p1` starting from `head` reaches the cycle entry after $\mu$ steps for the first time, so `p1` and `p2` cannot meet earlier (since `p1` is outside the cycle for steps $0, \dots, \mu - 1$) and must first meet at the cycle entry at step $\mu$.

## 6. Performance, memory layout, and AddressSanitizer

### 6.1 Array vs. linked list and cache locality

Slides 35–36 compare contiguous arrays against linked lists across both asymptotic complexity and real hardware behavior (S35–S36):

- **Array:** $O(1)$ direct index access and contiguous storage; inserting near the front shifts later elements ($O(n)$) (S5, S35).
- **Linked list:** $O(1)$ link update **after a known node**, provided you already hold a valid pointer to that position (S35).
- **Search dominates:** finding a position by index or value costs $O(n)$ in an unsorted list (and in an unsorted array), so finding the position often dominates the operation (S35).
- **Locality and memory overhead:** linked list nodes can be scattered across the heap, each node stores an extra pointer (`next`) and incurs per-node dynamic allocation overhead, and poor spatial cache locality means **contiguous array traversal frequently outperforms linked-list traversal** — even enough to beat a linked list whose middle insertion is theoretically $O(1)$ (S36).

> [!note] Supplementary — designing a fair traversal benchmark (S36)
> To benchmark array vs. linked list traversal fairly without fabricating a fixed speedup ratio:
> 1. Use the same element count $n$ and value type (`int`), warm up caches or repeat across many trials, and aggregate with an anti-optimization sink (sum all values).
> 2. Include realistic heap scatter (interleaved allocations or randomized node order) rather than freshly sequentially allocated nodes that happen to sit adjacently in the allocator's arena.
> 3. Measure wall-clock time across several sizes $n$ (fitting in L1/L2 cache vs. exceeding L3 cache) to observe how cache misses grow once nodes no longer sit contiguously.

### 6.2 AddressSanitizer lab

Memory tools catch **use-after-free**, **double delete**, and **memory leaks** on executed code paths (S37). Compile with AddressSanitizer (ASan) enabled and run boundary tests alongside normal cases (S37):

```bash
g++ -std=c++20 -g -O1 \
  -fsanitize=address -fno-omit-frame-pointer \
  main.cpp -o main
```

Remember that **a clean ASan run does not prove all pointer updates correct** — it only verifies the paths actually executed during your tests, and a silent logic error (such as skipping `[2, 2, 3, 2]`'s second `2` without freeing or reading freed memory) will pass ASan cleanly unless assertions check the resulting sequence (S37).

## 7. Doubly and circular linked lists (syllabus §5 Topic 8)

> [!note] Supplementary — doubly and circular linked lists beyond the Week 7 deck
> The CS160 syllabus (§5 Topic 8) lists **singly, doubly, and circular** linked lists together. Although `Week_7_Updated.pdf` focuses on singly linked lists and invariants, extending the same invariant discipline to doubly and circular lists explains how they address limitations seen earlier in the lecture:
>
> | Structure | Node fields | Empty representation | Key structural invariants | Cost of erasing a known node `p` |
> | --- | --- | --- | --- | --- |
> | **Singly linked** | `value`, `next` | `head == nullptr` | Acyclic from `head`; last node has `next == nullptr` | $O(n)$ unless predecessor/link slot known (S3) |
> | **Doubly linked** | `value`, `prev`, `next` | `head == nullptr && tail == nullptr` | `head->prev == nullptr`, `tail->next == nullptr`, and for every adjacent pair `a->next == b` $\iff$ `b->prev == a` | **$O(1)$** (re-link `p->prev` and `p->next` directly) |
> | **Circular singly** | `value`, `next` | `head == nullptr` (or `tail == nullptr`) | Nonempty list forms one cycle of length $n$: `tail->next == head` | $O(n)$ (still needs predecessor) |
>
> **Verified C++17 `DNode` $O(1)$ erasure of any known node (including head or tail):**
> ```cpp
> struct DNode {
>   int value;
>   DNode* prev;
>   DNode* next;
> };
>
> void eraseKnownDNode(DNode*& head, DNode*& tail, DNode* victim) {
>   if (!victim) return;
>   if (victim->prev) victim->prev->next = victim->next;
>   else head = victim->next;
>   if (victim->next) victim->next->prev = victim->prev;
>   else tail = victim->prev;
>   delete victim;
> }
> ```
>
> Notice how `DNode` resolves Slide 3's contract puzzle cleanly without copying values: `victim` itself is unlinked and deleted in $O(1)$ even when `victim == tail`. In a **circular** list, remember that traversal loops must stop when returning to the starting pointer (`do { ... cur = cur->next; } while (cur != head);` after checking `head != nullptr`) rather than checking `cur != nullptr`, because no node has `next == nullptr`.

## 8. Bug Court, sorted insertion, and playlist mini-project

### 8.1 Bug Court: the wrong pointer-update order

Slide 38 presents a buggy insertion snippet (S38):

```cpp
Node* fresh = new Node{x, nullptr};
pos->next = fresh;
fresh->next = pos->next;
```

What happens? First `pos->next` is overwritten with `fresh`, losing the pointer to the old suffix. Then `fresh->next = pos->next;` sets `fresh->next = fresh` — a **1-node self-loop** on `fresh` while the entire original suffix is leaked (S38)! The repair is to read `pos->next` **before** overwriting it (`fresh->next = pos->next; pos->next = fresh;`, or `new Node{x, pos->next}`) (S17, S38).

### 8.2 Sorted insertion challenge

Maintain nondecreasing order (`v_0 <= v_1 <= ...`) after each insertion (S39):

- **Core:** locate the insertion point and preserve all links.
- **Explore:** specify where equal values go and prove sortedness, testing **empty**, **smallest**, **largest**, and **duplicate** inputs (S39).

> [!example] Supplementary — sorted insertion with `Node**` and invariant proof (S39)
> Choosing **insert before the first node strictly greater than `x`** (`(*link)->value <= x` advances past equals, placing equal keys in FIFO stability order; `< x` places `x` before existing equals):
> ```cpp
> void insertSorted(Node*& head, int x) {
>   Node** link = &head;
>   while (*link && (*link)->value <= x)
>     link = &((*link)->next);
>   *link = new Node{x, *link};
> }
> ```
>
> **Proof of sortedness:** before the insertion, the list is nondecreasing. The loop stops at the first `*link` that is either `nullptr` or satisfies `(*link)->value > x`. Every node before `link` satisfies `value <= x`. Inserting `x` right at `*link` yields `... <= prev_val <= x < next_val <= ...`, preserving nondecreasing order across empty, smallest, largest, and duplicate cases.

### 8.3 Mini-project: playlist queue and peer review

The topic concludes with a playlist queue mini-project (S40–S41):

- Append songs represented by integer IDs (`append`).
- Find an ID, remove the first match (`removeFirst`), and print the queue.
- Clear every node on every exit path.
- **Explore:** maintain a `tail` pointer and explicitly test **last-node deletion** (updating `tail` back to `prev`, or `nullptr` if the queue becomes empty!) (S40).

Slide 41 gives a **peer-review checklist** using a heap diagram (S41):

1. Draw the nodes before and after one deletion.
2. Name every pointer whose value changes (e.g., `prev->next` or `head`, plus `tail` if deleting the last node).
3. Show that each remaining node is still reachable.
4. Show that **exactly one** node is released (S41).

### 8.4 Exit ticket and preparation for Topic 8

Slide 42 closes with four exit-ticket questions (S42):

1. What represents an empty list?
2. Why must the suffix link be saved before deletion?
3. When is insertion $O(1)$, and when is search $O(n)$?
4. What does a borrowed `Node*` promise?

Slide 43 previews **Topic 8** on text files and robust parsing (bringing a malformed record a program should reject, to persist and validate a small leaderboard) (S43).

## 9. Supplementary — simulating singly/doubly linked lists and invariant checks in Python

The runnable standard-library Python script below simulates singly linked list operations (with `head`, `tail`, reversal, `erase_all` on `[2, 2, 3, 2]`, and sorted insertion), doubly linked list $O(1)$ node deletion by identity, Floyd's cycle detection with congruence entry recovery ($\mu = 3, \lambda = 4$), and automated structural invariant checks after every operation.

```python
class SNode:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node


class DNode:
    def __init__(self, value, prev_node=None, next_node=None):
        self.value = value
        self.prev = prev_node
        self.next = next_node


def s_to_list(head, limit=50):
    out = []
    cur = head
    while cur is not None:
        out.append(cur.value)
        cur = cur.next
        if len(out) > limit:
            raise RuntimeError("Cycle detected during traversal")
    return out


def check_singly_invariants(head, tail=None, check_tail=False):
    seen = set()
    cur = head
    last = None
    while cur is not None:
        assert id(cur) not in seen, "Cycle violates structural invariant!"
        seen.add(id(cur))
        last = cur
        cur = cur.next
    if check_tail:
        if head is None:
            assert tail is None, "Empty list must have tail is None"
        else:
            assert tail is last and tail.next is None, "tail must be reachable last node"
    return len(seen)


def append_with_tail(head, tail, value):
    fresh = SNode(value)
    if head is None:
        return fresh, fresh
    tail.next = fresh
    return head, fresh


def reverse_singly(head):
    prev, cur = None, head
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev


def erase_all_singly(head, target):
    dummy = SNode(0, head)
    prev = dummy
    while prev.next is not None:
        if prev.next.value == target:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next


def floyd_cycle_entry(head):
    slow = fast = head
    steps = 0
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        steps += 1
        if slow is fast:
            p1, p2 = head, slow
            while p1 is not p2:
                p1 = p1.next
                p2 = p2.next
            return True, steps, p1.value
    return False, steps, None


def check_doubly_invariants(head, tail):
    if head is None:
        assert tail is None
        return []
    assert head.prev is None and tail.next is None
    vals = []
    cur = head
    seen = set()
    while cur is not None:
        assert id(cur) not in seen
        seen.add(id(cur))
        vals.append(cur.value)
        if cur.next is not None:
            assert cur.next.prev is cur
        else:
            assert cur is tail
        cur = cur.next
    return vals


def erase_known_dnode(head, tail, victim):
    if victim.prev is not None:
        victim.prev.next = victim.next
    else:
        head = victim.next
    if victim.next is not None:
        victim.next.prev = victim.prev
    else:
        tail = victim.prev
    return head, tail


# 1. Singly linked list: append with tail, invariant check, reverse
h = t = None
for v in (8, 5, 12):
    h, t = append_with_tail(h, t, v)
    check_singly_invariants(h, t, check_tail=True)
print("Singly built:", s_to_list(h))
h = reverse_singly(h)
check_singly_invariants(h)
print("Reversed:", s_to_list(h))

# 2. Erase all consecutive matches [2, 2, 3, 2]
dh = dt = None
for v in (2, 2, 3, 2):
    dh, dt = append_with_tail(dh, dt, v)
dh = erase_all_singly(dh, 2)
check_singly_invariants(dh)
print("After erase_all(2) on [2,2,3,2]:", s_to_list(dh))

# 3. Floyd cycle detection: mu=3, lambda=4 (0->1->2->3->4->5->6->3)
nodes = [SNode(i) for i in range(7)]
for i in range(6):
    nodes[i].next = nodes[i + 1]
nodes[6].next = nodes[3]
found, meet_t, entry_val = floyd_cycle_entry(nodes[0])
print(f"Floyd: found={found}, t={meet_t}, entry={entry_val}")

# 4. Doubly linked list O(1) erase of tail and head with invariant checks
d1, d2, d3 = DNode(8), DNode(5), DNode(12)
d1.next, d2.prev, d2.next, d3.prev = d2, d1, d3, d2
dhead, dtail = d1, d3
dhead, dtail = erase_known_dnode(dhead, dtail, d3)
print("Doubly after O(1) tail erase:", check_doubly_invariants(dhead, dtail))
# Singly built: [8, 5, 12]
# Reversed: [12, 5, 8]
# After erase_all(2) on [2,2,3,2]: [3]
# Floyd: found=True, t=4, entry=3
# Doubly after O(1) tail erase: [8, 5]
```

## Common misconceptions and important distinctions

- **Copying the successor's value is NOT erasing a known node by identity.** It fails on the last node and breaks pointer aliasing contracts with callers holding pointers to either node (S3).
- **`head` is a variable outside the nodes, not a node itself.** When a list is empty, `head == nullptr`; updating `head` inside a function requires `Node*&` (or `Node**`), because passing `Node*` by value only modifies a local copy (S7, S16).
- **Order of link updates determines reachability.** In `insertAfter`, link `fresh->next = pos->next` *before* `pos->next = fresh` (or pass `pos->next` to `new Node{x, pos->next}`). Reversing them creates a self-loop and leaks the suffix (S17, S38).
- **Deleting a node inside an erase-all loop must NOT advance the cursor past the replacement.** On `[2, 2, 3, 2]`, advancing right after deleting the first `2` skips the second `2` (S27).
- **Shallow copy (`Node* other = head;`) creates shared ownership and double-delete bugs.** Distinct owners must either transfer unique ownership or `clone` new nodes (S30–S31).
- **A borrowed `Node*` from `find` does not confer ownership.** Callers must not `delete` it, and any erase of that node invalidates all aliases (S13, S29).
- **A clean AddressSanitizer run proves no memory errors on executed paths, not functional correctness.** Logical bugs like skipping consecutive matches or failing to preserve sortedness pass ASan if no illegal memory access occurs (S37).
- **$O(1)$ insertion after a known node does not make linked lists faster overall than arrays.** Finding the position takes $O(n)$, and scattered heap nodes suffer poor cache locality compared to contiguous arrays (S35–S36).

## Summary

- A singly linked list stores values in heap `Node` structs linked by `next` pointers, ending in `nullptr`, with `head == nullptr` representing the empty list (S6–S7).
- Core **structural invariants** require `head` traversal to reach every live node once, end at `nullptr`, and never touch freed memory (S8).
- Safe traversal uses a separate cursor `cur` and terminates on finite acyclic lists (S9–S10); in-place reversal maintains two disjoint chains (`prev` reversed prefix, `cur` remaining suffix) by saving `next` before rewiring `cur->next` (S11–S12).
- Appending in $O(1)$ requires maintaining the **`head`–`tail` invariant** across both empty and nonempty branches, as well as during deletions (e.g., playlist queue last-node removal) (S18–S19, S40).
- Using `Node** link` unifies head and interior deletions into one code path and avoids special cases, while erase-all loops advance `link` only when retaining a node (S24–S27).
- Ownership discipline separates owning handles from borrowed search pointers and prevents double deletion via deep copy (`clone`) with partial-failure cleanup (S29–S31).
- Floyd's fast/slow algorithm detects cycles in $O(1)$ extra space and recovers the cycle entry via $2t - t = t \equiv 0 \pmod{\lambda}$ (S32–S34).
- Compared to contiguous arrays, linked lists trade $O(1)$ local re-linking for pointer overhead, allocation cost, and poorer cache locality (S35–S36); doubly and circular lists extend these tradeoffs via `prev` or wrap-around links (Supplementary).

## Review questions

1. Why can you not delete an arbitrary known node `p` in a singly linked list in $O(1)$ time by copying `p->next->value` into `p`? Give two distinct reasons.
2. State the three structural invariants of a valid singly linked list, and explain which ones a cycle breaks.
3. In in-place reversal, why must `Node* next = cur->next;` appear before `cur->next = prev;`? What two chains form the loop invariant?
4. Why does `pushFront(Node*& head, int x)` take `Node*&`, whereas `find(Node* head, int x)` takes `Node*`?
5. State the `head`–`tail` invariant for a singly linked list with a `tail` pointer, and describe what fails if you forget to update `tail` on `append` or on removing the last node.
6. Explain how `Node** link = &head;` eliminates the special case for deleting `head`. What does `*link` refer to before and after `link = &((*link)->next);`?
7. Trace an erase-all loop on `[2, 2, 3, 2]` with target `2`, explaining why advancing the link pointer after a deletion is a bug.
8. Distinguish an owning `Node*` from a borrowed `Node*`. Why does `Node* other = head;` risk double deletion?
9. In Floyd's cycle-finding algorithm, if `mu = 3` and `lambda = 4`, at what step $t > 0$ do `slow` and `fast` first meet, and why does resetting one pointer to `head` and advancing both 1 step at a time find the cycle entry?
10. If linked-list insertion after a known node is $O(1)$, why can an array still beat a linked list in practice?

> [!question]- Short answers
> 1. (a) It fails when `p` is the final node (`p->next == nullptr`); (b) it breaks object identity and invalidates borrowed aliases to `p->next` while silently mutating `p` (S3).
> 2. Following `next` from `head` reaches each live node once, the final node has `next == nullptr`, and no reachable node is freed while used; a cycle violates the first two (nodes visited repeatedly, no `nullptr` end) (S8).
> 3. Rewiring `cur->next = prev` overwrites the only pointer to the unprocessed suffix; `prev` owns the reversed processed prefix and `cur` points to the disjoint unprocessed suffix (S11–S12).
> 4. `pushFront` must modify the caller's `head` variable when prepending a new front node; `find` only reads the chain and does not reassign `head` (S13, S16).
> 5. Empty means `head == nullptr && tail == nullptr`; nonempty means `tail` is reachable from `head` and `tail->next == nullptr`. Forgetting to update `tail` leaves `tail->next != nullptr` (causing later appends to overwrite/leak nodes) or leaves `tail` dangling after removing the last node (S19–S20, S40).
> 6. `link` holds the address of the `Node*` slot pointing to the current node: initially `&head` (so `*link` is `head`), and after stepping it is `&((*link)->next)` (so `*link` is the predecessor's `next` field) (S24–S25).
> 7. After deleting the first `2`, the second `2` shifts into `*link`; advancing immediately skips it and leaves `[2, 3]` instead of `[3]` (S27).
> 8. An owning pointer is responsible for `delete`ing its nodes; a borrowed pointer only reads a live node and is invalidated when the owner frees it. `Node* other = head;` gives two owners to one chain, so clearing both double-deletes every node (S29–S30).
> 9. They meet at $t = 4$ (node 4, 1 step past entry node 3). Since $2t - t = t \equiv 0 \pmod{\lambda}$, advancing from `head` ($\mu$ steps) and from the meeting node ($\mu$ steps) puts both at $(t + \mu) \equiv \mu \pmod{\lambda}$, i.e., first meeting at the cycle entry (S34).
> 10. Finding the insertion point still takes $O(n)$, each node incurs pointer and heap-allocation overhead, and non-contiguous nodes suffer poor CPU cache locality compared to contiguous arrays (S35–S36).

## References

- Lecture slides: `Week_7_Updated.pdf` (*Topic 7: Linked lists and structural invariants*, slides 1–43), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 8: Linked lists — singly, doubly and circular) and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapters on dynamic memory and linked structures.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapter on linked data structures.

Previous: [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Topic 6]] · Course: [[Courses/CS160/index|CS160]]
