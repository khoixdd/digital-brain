---
title: Topic 7 — Linked Lists and Structural Invariants
note_id: programming-and-algorithms-linked-lists-and-invariants
lang: en
type: article
order: 107
sources:
  - "Programming: topic 7, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory and linked structures); Walter Savitch, Absolute C++ (chapter on linked data structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - linked-lists
  - invariants
  - pointers
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 7, updated (local source)` (until 2026-12-09 this deck was named `Week 7 Updated (local teaching source)`; the content is the same). **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] and [[Library/programming-and-algorithms/linked-lists-doubly-and-circular|Lecture 8]] in more depth.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

Every linked-list bug comes from changing pointers in the wrong order or forgetting one. This topic gives you a way to be sure: draw the nodes, state the **structural invariants** (what must always be true of the chain), and check that each operation keeps them. You will insert, search, erase and reverse, and learn the ownership rules that prevent leaks and dangling pointers.

The opening question (S3): with `head` and a pointer to some node, but no predecessor, can you erase **that exact node** in constant time? The usual trick copies the successor's value into the node and deletes the successor. It fails for the **last** node (there is no successor), and it changes **identity**: any outside pointer to the successor now dangles, and the node "deleted" is not the one requested. So it changes the contract.

The learning targets (S2): draw the heap objects behind `head` and `next`; insert, search and erase while keeping the chain intact; state list invariants and ownership rules; compare a list with contiguous storage. The agenda (S4): nodes and traversal; insertion and the first lab; deletion and the second lab; invariants, ownership and costs; review.

**Before you start:** [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] (nodes, traversal, insertion at the beginning).

## 1. Nodes and traversal

### 1.1 Nodes, head and invariants

Inserting near the front of an **array** shifts the later values; a **linked list** stores separate nodes connected by pointers, but **finding** a position still needs a traversal (S5).

```cpp
struct Node {
  int value;
  Node* next;
};
```

Each node stores a value and a link to the next node; `nullptr` marks the end (S6). `head` points to the first node; **`head == nullptr` is the empty list** (S7):

```cpp
Node* head=nullptr;
head=new Node{8,nullptr};
```

**Structural invariants** (S8): following `next` from `head` reaches **each live node exactly once**; the final node has `next == nullptr`; **no reachable node is freed** while the list uses it. A **cycle** violates the first two.

### 1.2 Traversal

Move a **cursor**; leave `head` alone; check the cursor before dereferencing; advance exactly once per iteration (S9):

```cpp
for(Node* cur=head;cur!=nullptr;cur=cur->next)
  std::cout << cur->value << " ";
```

**Invariant** (S10): before each check, `cur` points to the next unvisited node and all earlier nodes are processed; at `cur == nullptr`, every node has been visited. For a finite list without cycles, the number of unvisited nodes decreases each time, so the loop ends.

### 1.3 Reversing in place

```cpp
Node* prev=nullptr; Node* cur=head;
while (cur) {
  Node* next=cur->next;
  cur->next=prev;
  prev=cur; cur=next;
}
head=prev;
```

(S11) **Invariant** (S12): `prev` holds the **reversed processed prefix**; `cur` points to the **unprocessed suffix** in the original order; the two chains are disjoint and together hold every node; each step moves one node from `cur` to `prev`.

> [!question]- Check yourself (S11–S12)
> **Trace 8 → 5 → 12.** After the first iteration: `prev` = 8 → null, `cur` = 5 → 12. After the second: `prev` = 5 → 8, `cur` = 12. After the third: `prev` = 12 → 5 → 8, `cur` = null; `head = prev`.
>
> **Why save `next` first**: once `cur->next = prev` runs, the only link to the rest of the list is gone. **Variant**: the number of nodes still in the `cur` chain. **Reversing twice** restores the original order.

### 1.4 Search and its contract

```cpp
Node* find(Node* head,int x){
  for(Node* p=head;p;p=p->next)
    if(p->value==x) return p;
  return nullptr;
}
```

The result is **borrowed**: the caller must not delete it, and if a later erase frees that node, the pointer becomes invalid (S13). With duplicates it returns the **first** match.

## 2. Insertion

### 2.1 Lab 1: build a chain

Read a bounded number of integers; append nodes so they print in input order; for constant-time appends keep a **tail** pointer; release every node at the end (S14).

### 2.2 Prepend, and why `head` needs a reference

Set the new node's `next` to the old head, **then** move `head` (S15):

```cpp
Node* fresh=new Node{x,head};
head=fresh;
```

A function that changes the caller's `head` needs `Node*&`; passing `Node*` by value changes only a copy (S16):

```cpp
void pushFront(Node*& head,int x){
  head=new Node{x,head};
}
```

After the call, the caller's `head` points to the new node.

### 2.3 Insert after a known node

`pos` must be a **live** node. Link the new node to the old successor **first**, then update `pos->next` (S17):

```cpp
void insertAfter(Node* pos,int x){
  Node* fresh=new Node{x,pos->next};
  pos->next=fresh;
}
```

The wrong order (S38):

```cpp
Node* fresh=new Node{x,nullptr};
pos->next=fresh;
fresh->next=pos->next;
```

> [!question]- Check yourself (S17, S38)
> In the bug-court version, after `pos->next = fresh`, the expression `pos->next` **is** `fresh`, so `fresh->next = fresh`: the new node points to itself (a cycle), and the old suffix is unreachable (leaked). Repair: `fresh->next = pos->next;` **before** `pos->next = fresh;`.

### 2.4 Append with a tail pointer

`tail` points to the last node when the list is nonempty. For an empty list, set **both** `head` and `tail`; otherwise link `tail` and then move it (S18):

```cpp
Node* fresh=new Node{x,nullptr};
if(!head) head=tail=fresh;
else { tail->next=fresh; tail=fresh; }
```

**Head–tail invariant** (S19): empty means `head == nullptr` **and** `tail == nullptr`; otherwise `tail` is reachable from `head` and `tail->next == nullptr`. Every operation must keep both. Lab 1 peer challenge (S20): omit a tail update on purpose and find the first operation that breaks the invariant, for example deleting the last node without moving `tail`, then appending.

## 3. Deletion

### 3.1 Removing the first node, or the node after `prev`

```cpp
if(head){
  Node* old=head;
  head=head->next;
  delete old;
}
```

Save the old head, advance `head`, then delete; never read `old` after `delete` (S21). To erase the node **after** `prev` (requires `prev` and `prev->next` to be live nodes) (S22):

```cpp
Node* victim=prev->next;
prev->next=victim->next;
delete victim;
```

**Erasing by value** (S23): the head itself may match; otherwise search for the predecessor. Test first, middle, last and absent values, and a one-element list.

### 3.2 A pointer to the link (Explore)

Every link is either `head` or some node's `next` field; a `Node**` can point to **either**, which removes the special case for the head (S24–S25):

```cpp
Node** link=&head;
while(*link && (*link)->value!=x)
  link=&((*link)->next);

if(*link){
  Node* victim=*link;
  *link=victim->next;
  delete victim;
}
```

At each step, `*link` is the pointer that leads to the node being examined (first `head`, then some `next`). Replacing `*link` with `victim->next` bypasses the victim, so the suffix stays reachable.

### 3.3 Lab 2: erase all matches

Remove **every** node equal to x; test the head, middle, last, **consecutive** matches and no match; no leaks or dangling dereferences (S26). After deleting a node, **examine the node now at that same link**; advancing at once would **skip** a consecutive match (S27).

> [!question]- Check yourself (S27)
> For `[2,2,3,2]` and x = 2, the correct result is `[3]`. A buggy loop that always moves forward after a deletion jumps over the second 2 and leaves `[2,3]`. With the `Node**` version: delete at `head` and stay; delete again and stay; 3 does not match, so move `link` to `3->next`; delete the last 2.

### 3.4 Releasing the whole list

```cpp
while(head){
  Node* old=head;
  head=head->next;
  delete old;
}
```

Save the next node before deleting the current one; a list of n nodes needs exactly **n** deletes, and afterwards `head == nullptr` (S28).

## 4. Ownership, cycles and costs

### 4.1 Ownership

The **list owner** releases its nodes; a search result **borrows** a node while it is alive; erasing that node invalidates every alias to it (S29). **Shallow copy** (S30): `Node* other = head;` copies only an address, so two heads share one chain, and two independent `clear` operations would delete every node twice. The safe rules: only one of them owns (and clears) the chain, or make a **deep copy** (S31): allocate new nodes in the same order, and if an allocation fails halfway, release the partial copy.

### 4.2 Cycles and Floyd's algorithm (Explore)

A **cycle** means following `next` never reaches `nullptr`, so simple traversal loops forever (S32). **Floyd's** method moves `slow` one link and `fast` two links per step; a null link proves there is no cycle; inside a cycle of length λ the gap between them changes by one each step, so they must meet (S33):

```cpp
Node* slow=head; Node* fast=head;
while (fast && fast->next) {
  slow=slow->next;
  fast=fast->next->next;
  if (slow==fast) { /* cycle found */ break; }
}
```

To find the **entry** of the cycle (S34): reset one pointer to `head`, keep the other at the meeting point, and advance both one link at a time; their first common node is the entry.

> [!question]- Check yourself (S33–S34): prefix μ = 3, cycle λ = 4
> Number the nodes 0, 1, 2 (prefix) and 3, 4, 5, 6 (cycle, 6 → 3). Step 1: slow 1, fast 2. Step 2: slow 2, fast 4. Step 3: slow 3, fast 6. Step 4: slow 4, fast 4 (6 → 3 → 4): they **meet at node 4, t = 4**. Then one pointer from node 0 and one from node 4: (1, 5), (2, 6), (3, 3): they meet at **node 3**, the entry, after μ = 3 steps.

### 4.3 Array vs linked list

| | Array | Linked list |
| --- | --- | --- |
| Access by index | direct | sequential from `head` |
| Insert after a **known** node | shift later elements | change two links: O(1) |
| Finding the position | O(n) search (or O(log n) if sorted) | O(n) traversal |
| Memory | contiguous, good locality | scattered nodes, an extra pointer each |

(S35–S36) Insertion is O(1) **only when you already hold a pointer** to the position; finding it usually dominates. Nodes can be far apart in memory, so a theoretically cheap list can still lose to contiguous traversal; measure fairly rather than predict a fixed ratio (S36). AddressSanitizer catches use-after-free, double deletes and leaks on the paths that ran (S37).

## 5. Review

Sorted insertion (S39): keep nondecreasing order; specify where equal values go; test empty, smallest, largest and duplicate inputs. Mini-project (S40): a playlist queue of song IDs: append, find, remove the first match, print, and clear on every exit; with a tail pointer, test deleting the last node. Peer review (S41): draw the nodes before and after a deletion, name every pointer that changes, show that every remaining node is reachable and that exactly one node is released.

> [!question]- Exit ticket (S42)
> 1. **Empty list**: `head == nullptr` (and `tail == nullptr`).
> 2. **Why save the suffix link before deleting**: after `delete`, the node's `next` cannot be read; without the saved link the rest of the list is lost.
> 3. **O(1) vs O(n)**: inserting after a node you already point to is O(1); searching for the position is O(n).
> 4. **A borrowed `Node*` promises**: access while the node is alive, and that the borrower will never delete it.

Next: text files and robust parsing (S43).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Draw the nodes and arrows** before and after insert, erase and reverse; name each pointer that changes.
> - **Order of pointer updates**: link the new node first (`fresh->next = pos->next`), then `pos->next = fresh`; the bug-court version creates a self-loop (S17, S38).
> - **Head cases**: prepend and erasing the head change `head`, so functions take `Node*&` (S15–S16, S21, S23).
> - **Tail invariant**: empty ⇒ both null; otherwise `tail->next == nullptr` (S18–S19).
> - **Trace in-place reversal** and explain why `next` is saved (S11–S12).
> - **Erase all matches** with consecutive matches such as `[2,2,3,2]` (S26–S27).
> - **Ownership**: borrowed search results, shallow copy and double delete, deep copy (S13, S29–S31).
> - **Floyd's cycle detection**: trace slow/fast and the entry rule (S33–S34).
> - **Array vs list** trade-offs (S35–S36).

## Common misconceptions and important distinctions

- **"Copy the successor's value to delete a node in O(1)."** Fails for the last node and changes node identity (S3).
- **"Traverse by moving `head`."** That loses the list; use a cursor (S9).
- **"Insert after: set `pos->next` first."** That loses the suffix (S17, S38).
- **"Advance after every deletion."** It skips consecutive matches (S27).
- **"`Node* other = head;` copies the list."** It only copies an address (S30).
- **"Linked-list insertion is always O(1)."** Only once you hold the position (S35).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Node, empty list | `struct Node { int value; Node* next; };` `head == nullptr` | S6–S7 |
| Invariants | each node reached once; last `next == nullptr`; no freed node reachable | S8 |
| Traversal | cursor `cur`; ends at `nullptr` | S9–S10 |
| Reverse | save `next`, flip the link, advance | S11–S12 |
| Search | returns a borrowed pointer or `nullptr` | S13 |
| Prepend | `head = new Node{x, head};` with `Node*&` | S15–S16 |
| Insert after | link the new node first | S17, S38 |
| Tail append | empty: set both; else link and move `tail` | S18–S19 |
| Erase | save victim, relink, delete; head is special (or use `Node**`) | S21–S25 |
| Erase all | re-examine the same link after a deletion | S26–S27 |
| Clear | n deletes; `head == nullptr` after | S28 |
| Ownership | owner frees; borrowers don't; shallow vs deep copy | S29–S31 |
| Cycles | Floyd: slow/fast meet; reset one to find the entry | S32–S34 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **structural invariant** | a property of the chain that every operation must keep |
| **cursor** | a pointer that walks along the list |
| **predecessor / successor** | the node before / after a given node |
| **tail pointer** | a pointer to the last node, for fast appends |
| **pointer to a link (`Node**`)** | a pointer to either `head` or some node's `next` field |
| **borrowed pointer** | a pointer that may use a node but never deletes it |
| **shallow / deep copy** | copying an address / copying every node |
| **cycle** | a chain of `next` links that returns to an earlier node |
| **Floyd's algorithm** | slow and fast pointers that meet if and only if there is a cycle |

## Review questions

1. State the three structural invariants of a singly linked list.
2. Trace in-place reversal of 8 → 5 → 12.
3. Why does `pushFront` take `Node*& head`?
4. What goes wrong in `pos->next = fresh; fresh->next = pos->next;`?
5. State the head–tail invariant.
6. Why must erase-all re-examine the same link after a deletion? Use `[2,2,3,2]`.
7. Why is `Node* other = head;` dangerous if both are later cleared?
8. When is insertion into a linked list really O(1)?

> [!question]- Short answers
> 1. Each live node is reached once from `head`; the last node's `next` is `nullptr`; no reachable node has been freed (S8).
> 2. prev = 8; prev = 5 → 8; prev = 12 → 5 → 8; head = prev (S11).
> 3. It must change the caller's `head` variable (S16).
> 4. `fresh->next` becomes `fresh` itself; the old suffix is lost (S38).
> 5. Empty ⇔ head and tail are both null; otherwise tail is reachable and `tail->next == nullptr` (S19).
> 6. The next node may also match; advancing would skip it, leaving `[2,3]` instead of `[3]` (S27).
> 7. Both would delete the same nodes: double deletion (S30).
> 8. When you already have a pointer to the node to insert after (S35).

## References

- Topic slides: `Programming: topic 7, updated (local source)` (*Topic 7 · Nodes, links, ownership, and deletion*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on dynamic memory and linked structures.
- Walter Savitch, *Absolute C++*: chapter on linked data structures.

Previous: [[Library/programming-and-algorithms/linked-lists-doubly-and-circular|Lecture 8]] · Next: [[Library/programming-and-algorithms/text-files-and-robust-input|Topic 8]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
