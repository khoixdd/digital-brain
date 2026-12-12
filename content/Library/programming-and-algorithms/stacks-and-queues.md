---
title: Topic 9 — Stacks, Queues, Monotonic Structures, and BFS
note_id: programming-and-algorithms-stacks-and-queues
lang: en
type: article
order: 109
sources:
  - "Programming: topic 9, updated (local source) (slides 1–42)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory, linked data structures, and STL containers); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - stacks
  - queues
  - monotonic-stack
  - bfs
  - amortized-analysis
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 9, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/stack-and-queue|Lecture 9]] with array-based and circular implementations; read that lecture first.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

Lecture 9 built a stack and a queue from linked lists. This topic builds them from **fixed arrays**, which is what most exam questions trace, with exact contracts for the empty and full cases. A **circular queue** removes the cost of shifting. Then the same two structures solve real problems: matching brackets, undo, the "next greater value", the maximum of a sliding window, and shortest paths in a graph.

The learning targets (S2): trace LIFO and FIFO operations and their failure cases; implement bounded stacks and circular queues; apply rollback and monotonic structures; compare BFS with 0–1 BFS; prove a work bound or a state invariant. Core: bounded LIFO and FIFO containers; Explore: monotonic stacks and amortized analysis (S1). The agenda (S3): stacks and rollback; bracket lab and monotonic stacks; ring queue and sliding-window maxima; BFS, 0–1 BFS and amortized proofs; review.

**Before you start:** [[Library/programming-and-algorithms/stack-and-queue|Lecture 9]] (LIFO, FIFO, linked implementations).

## 1. Stacks

### 1.1 Two removal orders and their contracts

Insert 10, then 20, then 30 (S4): a **stack** removes the **newest** first (30, 20, 10); a **queue** removes the **oldest** first (10, 20, 30). Undo matches a stack; a pickup counter matches a queue.

Contracts (S5): stack `push`, `peek`, `pop`; queue `enqueue`, `front`, `dequeue`. Our **bounded** versions return `false` when empty or full; **a failure leaves the container and the output value unchanged**; a successful removal returns one value and changes the size.

### 1.2 An array stack

**Invariant** (S6): `0 ≤ n ≤ 4`; the occupied part is `data[0]` … `data[n−1]`; the newest value is at `n − 1` when n > 0.

```cpp
struct Stack {
   int data[4]{};
   int n=0;
};

bool push(Stack& s, int x) {
  if (s.n == 4) return false;    // capacity check before any write (S7)
  s.data[s.n] = x;
  ++s.n;
  return true;
}

bool pop(Stack& s, int& out) {
  if (s.n == 0) return false;    // empty: do not touch data[n-1] (S8)
  out = s.data[s.n - 1];
  --s.n;
  return true;
}
```

Trace (S9): push 10, push 20, pop → true, 20; push 30, peek → true, 30; pop, pop → 30, 10; one more pop → false; final size 0.

> [!question]- Check yourself (S7–S8, S10–S12)
> - **A fifth push** after four successful pushes returns false; the stack and n = 4 are unchanged.
> - **`out = 99`, then pop an empty stack**: pop returns false and `out` is still **99**.
> - **`std::stack`** (S10): `pop()` removes and returns **nothing**; `top()` reads. Pushing 10, 20 then `x = s.top(); s.pop();` prints **20**.
> - **Lab 1** (S11–S12): push 7, −1, 9; peek gives 9 and size stays 3; removal order 9, −1, 7; then a pop fails with size 0; a fifth push fails with size 4.

### 1.3 Matching brackets

Validate `( ) [ ] { }` (S13): **push** every opener; a closer must match the **most recent** opener; ignore other characters; at the end the stack must be **empty**.

| Input | Result | Why |
| --- | --- | --- |
| `([]{})` | VALID | every closer matches the latest opener |
| `([)]` | INVALID | at index 2, `)` arrives but the latest opener is `[` |
| `)` | INVALID | at index 0, a closer with nothing to match |
| `((` | INVALID | at the end, two openers remain |
| `a[b+c]` | VALID | other characters are ignored |

(S14) The empty string is valid (S16). Each opener is pushed once and popped at most once, so time is O(length) and space at worst O(length) (S16). A **mismatched closer** fails during the scan; an **unfinished opener** fails only at the end (S15).

### 1.4 Rollback with checkpoints

A **checkpoint** remembers the current history size; every update first records the **old value**; rollback restores changes in **reverse order** (S17):

```cpp
outer=checkpoint(); save(); x=9;     // initially x=5
inner=checkpoint(); save(); x=2;
rollback(inner); // x=9
rollback(outer); // x=5
```

Because each `save()` stores the old value, repeated writes to the same variable are restored correctly by undoing them newest first.

### 1.5 Linked stacks and the call stack

A **linked stack** pushes and pops at the **head**: prepare the new node before linking it; when popping, save the successor before deleting the old head; clear the list at shutdown; both operations are O(1) (S18). The program's **call stack** behaves the same way: nested calls finish in the reverse order of their start; our data stack is a separate structure that we manage, and a recursive algorithm can sometimes be rewritten with an explicit stack of "frames" (S19).

### 1.6 Next greater value (Explore)

For each element, find the next **strictly** greater value to its right. Keep a stack of **unresolved indices**; a new value **resolves** every smaller value on top; **equal values stay unresolved** (S20). For `[2,1,2,3]` the answers are `[3,2,3,NONE]`.

**Work bound** (S21): each index is pushed once and popped at most once, so all the pops together are at most n: **O(n) in total**, even though one single iteration can pop many indices.

> [!question]- Check yourself (S20)
> **Trace `[2,2,3]`**: push 0; value 2 does not resolve the equal 2, push 1; value 3 resolves 1 then 0 (both answer 3); push 2. Answers `[3,3,NONE]`. **Bug with "smaller or equal"**: index 0 would be resolved by the equal 2 at index 1, giving the wrong answer 2 instead of 3.

## 2. Queues

### 2.1 Why a circular array

A queue processes the **oldest** waiting item first (S22). If an array keeps its front at index 0, **every dequeue shifts** the remaining items: one removal moves O(size) values, and n removals O(n²) (S23). A **circular** representation avoids shifting.

**Invariant** (S24): `0 ≤ front < 4` and `0 ≤ size ≤ 4`; logical item k is `data[(front + k) % 4]`; the next insertion goes to `(front + size) % 4`.

```cpp
struct Queue {
   int data[4]{};
   int front=0, size=0;
};

bool enqueue(Queue& q, int x) {
  if (q.size == 4) return false;                 // full check first (S25)
  q.data[(q.front + q.size) % 4] = x;
  ++q.size;
  return true;
}

bool dequeue(Queue& q, int& out) {
  if (q.size == 0) return false;
  out = q.data[q.front];
  q.front = (q.front + 1) % 4;                   // advance only after reading (S26)
  --q.size; return true;
}
```

> [!question]- Check yourself (S25–S26)
> With front = 3 and size = 1, the next value goes to `(3 + 1) % 4 = 0`. When size becomes 0, front does **not** have to return to 0: size = 0 alone means "empty".

**Wraparound trace** (S27, S29): enqueue 10, 20, 30, 40; remove 10 and 20; enqueue 50 and 60.

| | Slots 0–3 | front | size | Logical order |
| --- | --- | --- | --- | --- |
| after 4 enqueues | 10 20 30 40 | 0 | 4 | 10 20 30 40 |
| after 2 dequeues | (10 20) 30 40 | 2 | 2 | 30 40 |
| after 50, 60 | 50 60 30 40 | 2 | 4 | 30 40 50 60 |

50 and 60 reuse slots 0 and 1; the next removal is 30; no value was shifted (S29).

### 2.2 Sliding-window maximum (Explore)

With window size 3 on `[4,2,2,5,1]`, the maxima are `[4,5,5]` (S30). A **deque** (double-ended queue) allows insertion and removal at both ends. Keep candidate **indices** whose values **decrease** from front to back: expire indices that left the window at the **front**, remove values that can never be a maximum (smaller or equal to the new value) at the **back**:

```cpp
while (!q.empty() && q.front()<=i-k) q.pop_front();
while (!q.empty() && a[q.back()]<=a[i]) q.pop_back();
q.push_back(i);
if (i>=k-1) std::cout << a[q.front()] << ' ';
```

> [!question]- Check yourself (S30)
> | i | a[i] | candidates after the step | output |
> | --- | --- | --- | --- |
> | 0 | 4 | [0] | |
> | 1 | 2 | [0, 1] | |
> | 2 | 2 | [0, 2] (index 1 removed: 2 ≤ 2) | 4 |
> | 3 | 5 | [3] (0 expired; 2 removed) | 5 |
> | 4 | 1 | [3, 4] | 5 |
>
> **Equal values**: removing an **older** equal value is safe, because the newer one is just as large and stays in the window longer. Each index enters and leaves the deque at most once: O(n).

### 2.3 Linked queues and `std::queue`

A **linked queue** keeps `head` (oldest) and `tail` (newest): enqueue links a prepared node after `tail`; dequeue removes `head`; when the last node leaves, set **both** to null. Both operations are O(1) (S31). Without the final line below, the `tail` would still point to the deleted node (S32):

```cpp
// Queue has one node.
Node* old = head;
head = head->next;
delete old;
if (!head) tail = nullptr;
```

> [!question]- Check yourself (S32–S34)
> - **Without `tail = nullptr`**: the next enqueue would do `tail->next = p` on a deleted node (use after free), and `head` would stay null, so the new item is lost.
> - **`std::queue`** (S33): pushing `A.txt`, `B.txt`, then `name = jobs.front(); jobs.pop();` prints **A.txt**; `name` is a **copy**, so it remains usable after `pop`.
> - **Lab 4** (S34): ADD A, ADD B, RUN (processes A), ADD C, LIST shows **B, C**.

## 3. Graphs and amortized analysis (Explore)

### 3.1 BFS and 0–1 BFS

In an **unweighted** graph, **BFS** (breadth-first search) uses a FIFO queue; vertices are processed in **nondecreasing distance**. **Mark a vertex as discovered when it is enqueued**; marking only when dequeued lets it enter the queue several times (S35).

> [!question]- Check yourself (S35): graph S–A, S–B, A–T, B–T
> Queue [S]; take S, discover A and B (distance 1): [A, B]; take A, discover T (distance 2): [B, T]; take B: T is already discovered; take T. **Distance to T = 2.**

With edge costs **0 or 1**, plain FIFO order is not enough. **0–1 BFS** uses a deque: when an edge improves a distance, push to the **front** for cost 0 and to the **back** for cost 1 (S36):

```cpp
if (d[v] > d[u]+w) { // relax an edge, w is 0 or 1
  d[v]=d[u]+w;
  if (w==0) q.push_front(v);
  else q.push_back(v);
}
```

> [!question]- Check yourself (S36): S→A(1), S→B(0), B→A(0), A→T(1)
> Start d[S] = 0, deque [S]. Take S: A gets 1 (back), B gets 0 (front): [B, A]. Take B: A improves to 0 (front): [A, A]. Take A: T gets 1 (back). The old copy of A improves nothing; take T. Result **d[A] = 0, d[T] = 1**. Marking A "visited" when it was first enqueued with distance 1 would have blocked the cheaper path S → B → A.

### 3.2 A queue from two stacks

Push new items onto an **input** stack; to remove, if the **output** stack is empty, move **all** input items to it (which reverses their order once), then pop from the output; never move items while older ones remain in the output (S37).

> [!question]- Check yourself (S37)
> Enqueue 1, 2, 3: input [1, 2, 3]. Dequeue: output is empty, move everything: output top is 1 → returns **1**. Enqueue 4: input [4]. Dequeue: output still holds 2, 3 → returns **2**.

**Amortized analysis** (S38): with $\Phi$ = 2 × (items in the input stack), an enqueue costs 1 and raises Φ by 2 (charge 3); a transfer of k items plus a pop costs 2k + 1 and lowers Φ by 2k (charge 1). So any sequence of n operations costs O(n), **but a single dequeue can still take linear time**: amortized O(1) does **not** guarantee constant latency for every call.

### 3.3 Capacity and backpressure

A full bounded queue reports that work must **wait**; rejecting, retrying and dropping are different policies; our classroom queue **rejects without changing state**. An unbounded list still faces finite memory, and a service must define what happens to failed jobs (S39). Later topics combine both structures: a queue of file jobs and a stack of undo steps (S40).

## 4. Review

Homework (S41): core: a bounded stack, a ring queue and boundary tests, applied to brackets or pending jobs; expert: sliding-window maximum or 0–1 BFS checked against a slow, obviously correct version.

> [!question]- Exit ticket (S42)
> 1. **LIFO and FIFO outputs for 1, 2, 3**: stack 3, 2, 1; queue 1, 2, 3.
> 2. **Rollback order**: newest change undone first. **Full / empty ring**: size == 4 / size == 0 (front alone cannot tell).
> 3. **Why an older equal maximum can leave the deque**: the newer equal value is as large and stays in the window longer.
> 4. **Does amortized O(1) bound every call's latency?** No; one call can take linear time.

Next: binary encodings and validated file processing.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Trace a mixed sequence** of push/pop or enqueue/dequeue: values returned, failures, final contents (S4, S9, S12).
> - **Write bounded `push` / `pop` / `enqueue` / `dequeue`** with the empty and full checks before any array access; failure leaves everything unchanged (S5–S8, S25–S26).
> - **Circular queue**: next slot `(front + size) % cap`; trace wraparound; physical slots vs logical order (S24–S29).
> - **Bracket matching** with a stack, and the first failing position (S13–S16).
> - **Why shifting queues are O(n²)** for n removals (S23).
> - **Linked queue edge case**: reset `tail` when the last node leaves (S31–S32).
> - **`std::stack::pop` / `std::queue::pop` return nothing**; read `top` / `front` first (S10, S33).
> - **Explore**: next greater value, sliding-window maximum, BFS / 0–1 BFS traces, two-stack queue (S20–S21, S30, S35–S38).

## Common misconceptions and important distinctions

- **"A failed pop returns garbage."** In our contract it returns false and leaves `out` unchanged (S5, S8).
- **"`s.pop()` returns the top."** In the STL it returns nothing (S10).
- **"Front must reset to 0 when the queue empties."** size == 0 is enough (S26).
- **"A queue in an array must shift."** A circular array does not (S23–S24).
- **"Mark BFS vertices when they are dequeued."** Mark them when enqueued (S35).
- **"Amortized O(1) means every call is fast."** Only the average over a sequence (S38).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| LIFO / FIFO | 10, 20, 30 → stack 30 20 10; queue 10 20 30 | S4 |
| Bounded contract | return false on empty/full; no change on failure | S5 |
| Array stack | `0 ≤ n ≤ cap`; top at `n − 1` | S6–S9 |
| Brackets | push openers; closer matches the latest; empty at the end | S13–S16 |
| Rollback | save old values; undo newest first | S17 |
| Next greater | stack of unresolved indices; O(n) total | S20–S21 |
| Circular queue | `data[(front + k) % cap]`; insert at `(front + size) % cap` | S24–S29 |
| Sliding max | deque of decreasing candidates | S30 |
| Linked queue | head and tail; reset both when empty | S31–S32 |
| BFS / 0–1 BFS | mark on enqueue; deque front for 0, back for 1 | S35–S36 |
| Two stacks | transfer only when output is empty; amortized O(1) | S37–S38 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **bounded container** | a container with a fixed maximum capacity |
| **peek / top / front** | read the next value without removing it |
| **circular (ring) queue** | an array queue whose indices wrap around with `%` |
| **deque** | a double-ended queue: add and remove at both ends |
| **checkpoint / rollback** | a saved point in history / undoing changes back to it |
| **monotonic stack** | a stack whose values stay in increasing or decreasing order |
| **BFS** | breadth-first search: explore a graph level by level with a queue |
| **0–1 BFS** | shortest paths with edge costs 0 or 1 using a deque |
| **amortized cost** | the average cost per operation over a long sequence |
| **backpressure** | telling producers to wait because a queue is full |

## Review questions

1. What do a stack and a queue return after inserting 10, 20, 30?
2. Write the bounded `push` and `pop` of the array stack. What happens to `out` on a failed pop?
3. Which inputs are invalid among `([]{})`, `([)]`, `)`, `((`, and where do they fail?
4. Where does the next enqueue go when front = 3 and size = 1 (capacity 4)?
5. Trace the wraparound example and give the physical slots and logical order.
6. Why must `tail` be set to null when the last node of a linked queue is removed?
7. What does `std::stack::pop()` return?
8. Trace the two-stack queue for enqueue 1, 2, 3; dequeue; enqueue 4; dequeue.

> [!question]- Short answers
> 1. Stack 30, 20, 10; queue 10, 20, 30 (S4).
> 2. See section 1.2; `out` keeps its old value (S7–S8).
> 3. `([)]` at index 2; `)` at index 0; `((` at the end (S14).
> 4. Slot (3 + 1) % 4 = 0 (S25).
> 5. Slots 50 60 30 40, front 2, size 4; logical 30 40 50 60 (S27).
> 6. Otherwise `tail` dangles and the next enqueue writes through it (S32).
> 7. Nothing (`void`); read `top()` first (S10).
> 8. Returns 1, then 2 (S37).

## References

- Topic slides: `Programming: topic 9, updated (local source)` (*Topic 9: order, invariants, and safe operations*, slides 1–42), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on dynamic memory, linked structures and STL containers.
- Walter Savitch, *Absolute C++*: chapters on linked lists, stacks and queues.

Previous: [[Library/programming-and-algorithms/stack-and-queue|Lecture 9]] · Next: [[Library/programming-and-algorithms/binary-files|Lecture 10]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
