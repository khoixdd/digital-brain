---
title: "Topic 9 — Stacks, Queues, Monotonic Structures, and BFS"
note_id: cs160-topic-9
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T9"
order: 109
sources:
  - "CS160_Topic9_Updated.pdf (slides 1–42)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory, linked data structures, and STL containers); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, stacks, queues, monotonic-stack, bfs, amortized-analysis, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic9_Updated.pdf` (slides 1–42). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked traces, diagrams, and runnable C++17 / Python code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Topic 8]]: text-file I/O and robust input handling (and earlier topics on structs, arrays, pointers, and linked nodes).

## Overview

In the CS160 syllabus (§5), Topic 9 covers **Stack & Queue** (mapped by title to `CS160_Topic9_Updated.pdf`, the updated modern C++ series; this mapping is inferred from the deck title). The deck pairs a **Core** track — implementing bounded **LIFO** (Last-In, First-Out) stacks and **FIFO** (First-In, First-Out) circular ring queues with explicit invariants and failure contracts — with an **Explore / Expert** track covering bracket validation, rollback checkpoints, monotonic stacks, sliding-window maxima with a deque, unweighted BFS vs. 0–1 BFS, and amortized potential-method proofs (S1–S3).

**Learning objectives.** After this lecture you should be able to:

- trace **LIFO** and **FIFO** operations along with their empty/full failure contracts (S2, S4–S5);
- implement bounded array stacks (`push`, `peek`, `pop`) and circular ring queues (`enqueue`, `front`, `dequeue`, `display`) from explicit state invariants, and contrast them with linked implementations and STL containers (`std::stack`, `std::queue`, `std::deque`) (S2, S6–S12, S18, S24–S34);
- apply stacks to nested bracket validation and checkpoint-based rollback, and maintain monotonic candidate structures for Next Greater Value and Sliding-Window Maximum in $O(n)$ total time (S2, S13–S17, S20–S21, S30);
- compare unweighted **BFS** (FIFO queue, mark on enqueue) with **0–1 BFS** (deque pushing weight-0 relaxations to front and weight-1 relaxations to back) (S2, S35–S36);
- prove an $O(n)$ aggregate work bound for monotonic structures and an $O(1)$ amortized bound via the potential function $\Phi$ for a two-stack queue, while distinguishing amortized $O(1)$ from worst-case per-call latency (S2, S21, S37–S38).

## 1. Order, invariants, and bounded stacks

### 1.1 LIFO vs. FIFO removal orders

Consider inserting the sequence `10`, then `20`, then `30` (S4):

- A **stack** removes the **newest** value first (**LIFO**): `30`, then `20`, then `10` (S4).
- A **queue** removes the **oldest** value first (**FIFO**): `10`, then `20`, then `30` (S4).

```mermaid
flowchart LR
  subgraph LIFO["Stack (LIFO): insert 10, 20, 30"]
    S1["Push 10 -> 20 -> 30"] --> S2["Pop order: 30, 20, 10"]
  end
  subgraph FIFO["Queue (FIFO): insert 10, 20, 30"]
    Q1["Enqueue 10 -> 20 -> 30"] --> Q2["Dequeue order: 10, 20, 30"]
  end
```

> [!note] Supplementary — In-class prompt: undo vs. pickup (S4)
> - **Undo** matches a **stack** (LIFO): you always reverse the most recent edit before reversing earlier ones.
> - **Customer pickup** (or print/service counters) matches a **queue** (FIFO): whoever arrived earliest is served first.

### 1.2 Operation and failure contracts

Each bounded container exposes three core operations (S5):

- **Stack:** `push` (insert at top), `peek` (read top without removal), and `pop` (read and remove top).
- **Queue:** `enqueue` (insert at back), `front` (read oldest without removal), and `dequeue` (read and remove oldest).

In our bounded classroom design, operations return a `bool` status (`false` on empty or full) (S5):

1. **Failure leaves both the container and the caller's output variable unchanged.**
2. **Successful removal returns one value and changes `size` by 1.**

> [!note] Supplementary — Why explicit `bool` contracts beat sentinel return values
> Returning `-1` or `0` to signal an empty stack fails whenever `-1` or `0` is a valid payload (e.g., Lab 1 pushes `-1` on slide 11). Separating success (`bool`) from the value (`int& out`) makes every empty or full boundary unambiguous.

### 1.3 Bounded array stack: invariant, push, pop, and trace

A capacity-4 bounded stack stores its elements in a fixed array `data[4]` and an active count `n` (S6):

```cpp
struct Stack {
    int data[4]{};
    int n = 0;
};
```

Its **representation invariant** (S6) is:

- $0 \le n \le 4$;
- the occupied prefix is `data[0]` through `data[n - 1]`;
- the newest value sits at `data[n - 1]` whenever $n > 0$.

Every operation must check the boundary before touching `data` (S7–S8):

```cpp
bool push(Stack& s, int x) {
    if (s.n == 4) return false;
    s.data[s.n] = x;
    ++s.n;
    return true;
}

bool peek(const Stack& s, int& out) {
    if (s.n == 0) return false;
    out = s.data[s.n - 1];
    return true;
}

bool pop(Stack& s, int& out) {
    if (s.n == 0) return false;
    out = s.data[s.n - 1];
    --s.n;
    return true;
}
```

- **`push` (S7):** Checking `s.n == 4` first ensures we never write to `s.data[4]` (out-of-bounds). On a fifth `push` after four successful pushes, `push` returns `false`, `s.n` stays `4`, and all four existing values remain intact.
- **`pop` (S8):** Checking `s.n == 0` first ensures we never read `s.data[-1]`. If `out = 99` before calling `pop` on an empty stack, `pop` returns `false` and `out` remains `99`.

Slide 9 traces explicit success/failure results step by step (S9):

| Step | Operation | Returned status | Value / `out` | Size `n` | Stack `[0 .. n-1]` |
| --- | --- | --- | --- | --- | --- |
| 1 | `push(10)` | `true` | — | `1` | `[10]` |
| 2 | `push(20)` | `true` | — | `2` | `[10, 20]` |
| 3 | `pop(out)` | `true` | `20` | `1` | `[10]` |
| 4 | `push(30)` | `true` | — | `2` | `[10, 30]` |
| 5 | `peek(out)` | `true` | `30` | `2` | `[10, 30]` |
| 6 | `pop(out)` | `true` | `30` | `1` | `[10]` |
| 7 | `pop(out)` | `true` | `10` | `0` | `[]` |
| 8 | `pop(out)` (empty) | `false` | unchanged | `0` | `[]` |

### 1.4 `std::stack` and Lab 1 (bounded stack)

Unlike our classroom `pop(s, out)`, the C++ standard library `std::stack<T>` separates reading (`top()`) from removing (`pop()`, which returns `void`) (S10):

```cpp
std::stack<int> s;
s.push(10);
s.push(20);
if (!s.empty()) {
    int x = s.top();
    s.pop();
    std::cout << x;
}
```

Calling `s.top()` or `s.pop()` on an empty `std::stack` is **undefined behavior**, so checking `!s.empty()` beforehand is mandatory (S10). Here `s.top()` reads `20`, `s.pop()` removes it, and `std::cout << x` prints `20` (S10).

> [!note] Supplementary — Why STL separates `top()` and `pop()`
> In generic C++, if `pop()` returned a copy of `T` by value and the copy constructor threw an exception *after* the element had already been removed from the container, that value would be lost permanently. Separating `top()` (read) from `pop()` (void removal) provides strong exception safety.

**Lab 1: the bounded stack (S11–S12).**

- *Task (15 min):* Implement `push`, `peek`, and `pop` with capacity 4; push `7`, `-1`, `9`; peek, then remove all values; test one empty pop and one full push; optionally compare against an independent `std::stack` model (S11).
- *Expected behavior (S12):* `peek` yields `9` with size still `3`. Popping removes `9`, `-1`, `7` in reverse order. The next `pop` fails (`false`) with size still `0`. After pushing four items, a fifth `push` fails (`false`) with size still `4`. The invariant $0 \le n \le 4$ justifies every array index accessed.

## 2. Stack applications, linked stacks, and the call stack

### 2.1 Bracket validation and Lab 2

Nested delimiter expressions over `(`, `)`, `[`, `]`, `{`, `}` require a stack because each closing bracket must match the **most recently opened** unmatched opening bracket (S13):

1. Push each opening bracket (`(`, `[`, `{`).
2. When seeing a closing bracket (`)`, `]`, `}`), verify the stack is non-empty and the top opener matches its type; then pop.
3. Ignore all other characters (such as identifiers or operators).
4. At end of input, the stack must be **empty** (no unclosed openers remain) (S13).

Examining the five examples on Slide 14 (S14):

- `([]{})` $\Rightarrow$ **VALID**
- `([)]` $\Rightarrow$ **INVALID** (at index 2, `)` arrives while `[` is on top waiting for `]`)
- `)` $\Rightarrow$ **INVALID** (at index 0, closing bracket arrives on an empty stack)
- `((` $\Rightarrow$ **INVALID** (at end of string, pending openers remain on the stack)
- `a[b+c]` $\Rightarrow$ **VALID** (non-bracket characters `a`, `b`, `+`, `c` are ignored)

**Lab 2: bracket validation (S15–S16).** Write `matches(open, close)` and `validate(text)` for the five examples plus `""` (empty input). The **Explore** extension reports the exact failing index, expected closer, and actual character, distinguishing a **mismatched closer** (during the scan) from an **unfinished opener** (at end of input) (S15–S16). Every opener is pushed once and popped at most once, giving $O(\text{length})$ time and $O(\text{length})$ worst-case space (S16).

> [!example] Supplementary — Verified C++17 diagnostic bracket validator
> ```cpp
> #include <iostream>
> #include <stack>
> #include <string>
> #include <utility>
>
> bool matches(char open, char close) {
>     return (open == '(' && close == ')') ||
>            (open == '[' && close == ']') ||
>            (open == '{' && close == '}');
> }
>
> char expectedCloser(char open) {
>     if (open == '(') return ')';
>     if (open == '[') return ']';
>     return '}';
> }
>
> std::string validateBrackets(const std::string& text) {
>     std::stack<std::pair<char, std::size_t>> st;
>     for (std::size_t i = 0; i < text.size(); ++i) {
>         char ch = text[i];
>         if (ch == '(' || ch == '[' || ch == '{') {
>             st.push({ch, i});
>         } else if (ch == ')' || ch == ']' || ch == '}') {
>             if (st.empty()) {
>                 return "INVALID (unexpected '" + std::string(1, ch) +
>                        "' at index " + std::to_string(i) + ")";
>             }
>             if (!matches(st.top().first, ch)) {
>                 return "INVALID (at index " + std::to_string(i) + ": expected '" +
>                        std::string(1, expectedCloser(st.top().first)) + "' but got '" +
>                        std::string(1, ch) + "')";
>             }
>             st.pop();
>         }
>     }
>     if (!st.empty()) {
>         return "INVALID (unclosed '" + std::string(1, st.top().first) +
>                "' from index " + std::to_string(st.top().second) + ")";
>     }
>     return "VALID";
> }
> ```
> Tested outputs on the six Lab 2 inputs:
> - `([]{})` $\Rightarrow$ `VALID`
> - `([)]` $\Rightarrow$ `INVALID (at index 2: expected ']' but got ')')`
> - `)` $\Rightarrow$ `INVALID (unexpected ')' at index 0)`
> - `((` $\Rightarrow$ `INVALID (unclosed '(' from index 1)`
> - `a[b+c]` $\Rightarrow$ `VALID`
> - `""` $\Rightarrow$ `VALID`

### 2.2 Rollback stacks and checkpoints

A **rollback stack** records `(target, old_value)` undo entries before each mutation so state can be restored in reverse order back to a saved **checkpoint** (which simply stores the history stack's size at that moment) (S17):

```cpp
outer = checkpoint(); save(); x = 9; // initially x = 5
inner = checkpoint(); save(); x = 2;
rollback(inner); // x = 9
rollback(outer); // x = 5
```

> [!note] Supplementary — Why repeated writes to the same variable still work
> Suppose inside `inner` we execute `save(x); x = 2;` and then `save(x); x = 7;`. The history stack receives `(x, 9)` followed by `(x, 2)`. When `rollback(inner)` pops in **reverse order**, it first writes `2` back to `x`, then writes `9` back to `x`! Because LIFO pops newest mutations first, the oldest saved value from before the checkpoint is always written last, leaving `x == 9` cleanly restored regardless of how many times `x` was overwritten.

### 2.3 Linked stacks and node ownership

A **singly linked stack** removes fixed capacity limits by pushing and popping at the **head** of a linked list (S18):

- **Push:** Prepare the new node (`new Node{x, head}`) before publishing it (`head = node`).
- **Pop:** Save the successor (`head = old->next`) before deleting `old`.
- **Shutdown:** Walk and delete every remaining node (`clear`) so no memory leaks.
- Both `push` and `pop` run in $O(1)$ time for integer nodes (S18).

```cpp
struct Node {
    int val;
    Node* next;
};

void linkedPush(Node*& head, int x) {
    Node* node = new Node{x, head}; // prepare before publishing
    head = node;
}

bool linkedPop(Node*& head, int& out) {
    if (!head) return false;
    Node* old = head;
    out = old->val;
    head = head->next; // save successor before delete
    delete old;
    return true;
}
```

### 2.4 The call stack vs. a program-managed data stack

Function calls require tracking unfinished work (return addresses, local variables) because nested calls always finish in the **reverse** of their entry order (S19). While the OS/runtime **call stack** manages function activation frames automatically with a fixed OS stack limit, a **data stack** is managed explicitly by our program according to our own element type and capacity contract. Iterative algorithms can replace deep recursion by storing explicit frames on a data stack (S19).

## 3. Monotonic stacks and amortized work bounds

### 3.1 Next greater value with unresolved indices

**Problem (S20):** Given an array $a[0 \dots n-1]$, find for each index $i$ the **next strictly greater value** $a[j]$ with $j > i$ and $a[j] > a[i]$ (or `NONE` if none exists).

**Algorithm (S20):** Maintain a stack of **unresolved indices** whose array values are in **nonincreasing** order from bottom to top:

- When scanning $a[i]$, while the stack is non-empty and $a[\text{top}] < a[i]$, pop that index and record $a[i]$ as its answer.
- Equal values ($a[\text{top}] == a[i]$) are **not** popped; both remain unresolved on the stack.
- Finally, push index $i$.

Fixture `[2, 1, 2, 3]` yields `[3, 2, 3, NONE]` (S20).

> [!example] Supplementary — Traces for `[2, 2, 3]` and the `<` vs. `<=` bug (S20)
> **1. Correct strict `<` trace on `[2, 2, 3]`:**
> - `i=0 (val=2)`: stack `[0]` (values `[2]`).
> - `i=1 (val=2)`: `a[0] < 2` is `2 < 2` (false), so `0` stays; push `1`. Stack `[0, 1]` (values `[2, 2]`, nonincreasing).
> - `i=2 (val=3)`: `a[1]=2 < 3` $\Rightarrow$ `ans[1]=3`, pop `1`; `a[0]=2 < 3` $\Rightarrow$ `ans[0]=3`, pop `0`; push `2`.
> - Remaining index `2` has no greater successor $\Rightarrow$ `ans = [3, 3, NONE]`.
>
> **2. Counterexample if `<` becomes `<=`:**
> On `[2, 2, 3]`, when `i=1 (val=2)` arrives, `a[0] <= 2` would wrongly resolve `ans[0] = 2`! But `2` is **not** strictly greater than `2` — the true next strictly greater value for index `0` is `3`, not `2`.

### 3.2 Proving the $O(n)$ monotonic-stack work bound

Why does a nested `while` loop inside a `for` loop still run in $O(n)$ total time (S21)?

1. **Invariant:** The stack holds unresolved indices with **nonincreasing** values ($a[s_0] \ge a[s_1] \ge \cdots \ge a[s_{m-1}]$), because an older equal value still awaits a strictly greater successor (S21).
2. **Aggregate bound:** Each index $0, 1, \dots, n-1$ is pushed onto the stack **exactly once**, and therefore can be popped **at most once** (S21).
3. Across all $n$ iterations combined, total pushes $= n$ and total successful pops $\le n$, so total stack operations are at most $2n = O(n)$ (S21).
4. **Single-step vs. total cost:** A single iteration (e.g., when a giant element arrives after $n-1$ decreasing elements) can perform $\Theta(n)$ pops in one step, yet the **total** cost across all $n$ iterations remains $O(n)$ (S21).

## 4. Queues and bounded circular ring buffers

### 4.1 Queue order, contracts, and the $O(n^2)$ shifting trap

A **queue** processes the oldest waiting item first (FIFO): `enqueue` adds at the back, `front` reads the oldest item without removal, and `dequeue` removes from the front, with explicit empty/full contracts (S22). Everyday examples include print jobs, pickup orders, and file-processing jobs (S22).

If a naive array implementation keeps the queue front pinned at index `0`, every `dequeue` must shift all remaining elements left by one slot (S23):

- One `dequeue` moves $O(\text{size})$ items.
- Removing $n$ queued items moves $(n-1) + (n-2) + \cdots + 1 = \frac{n(n-1)}{2} = O(n^2)$ items (S23).

A **circular (ring) buffer** eliminates all shifting by advancing `front` modulo capacity (S23).

### 4.2 Circular queue invariant, enqueue, and dequeue

A capacity-4 circular queue stores (S24):

```cpp
struct Queue {
    int data[4]{};
    int front = 0, size = 0;
};
```

Its **representation invariant** (S24) is:

- $0 \le \text{front} < 4$ and $0 \le \text{size} \le 4$;
- logical item $k$ ($0 \le k < \text{size}$) lives at `data[(front + k) % 4]`;
- the next free insertion slot is `(front + size) % 4`.

```cpp
bool enqueue(Queue& q, int x) {
    if (q.size == 4) return false;
    q.data[(q.front + q.size) % 4] = x;
    ++q.size;
    return true;
}

bool queueFront(const Queue& q, int& out) {
    if (q.size == 0) return false;
    out = q.data[q.front];
    return true;
}

bool dequeue(Queue& q, int& out) {
    if (q.size == 0) return false;
    out = q.data[q.front];
    q.front = (q.front + 1) % 4;
    --q.size;
    return true;
}
```

- **Full check first (S25):** `enqueue` checks `q.size == 4` before computing `(q.front + q.size) % 4`, avoiding overwriting the oldest unread element. If `front = 3` and `size = 1`, the next insertion writes to `(3 + 1) % 4 = 0` (S25).
- **Front wraparound (S26):** `dequeue` reads `q.data[q.front]`, wraps `q.front = (q.front + 1) % 4`, and decrements `q.size`. When `size` becomes `0`, **`front` does not need to reset to `0`** — any `front` in `{0, 1, 2, 3}` with `size == 0` is a valid empty state under the invariant (S26).

### 4.3 Wraparound trace and Lab 3 (circular queue)

Slide 27 traces: enqueue `10, 20, 30, 40`, dequeue twice (`10`, `20`), then enqueue `50` and `60` (S27):

```text
Step 1: enqueue 10, 20, 30, 40
  Physical slots: [ 10 | 20 | 30 | 40 ]   front=0, size=4
  Logical order:  [10, 20, 30, 40]

Step 2: dequeue() -> 10, dequeue() -> 20
  Physical slots: [ 10*| 20*| 30 | 40 ]   front=2, size=2   (* = stale/free)
  Logical order:  [30, 40]

Step 3: enqueue 50 at (2+2)%4=0, enqueue 60 at (2+3)%4=1
  Physical slots: [ 50 | 60 | 30 | 40 ]   front=2, size=4
  Logical order:  [30, 40, 50, 60]   (next removal: 30)
```

**Lab 3: the circular queue (S28–S29).**

- *Task (15 min):* Implement `enqueue`, `front`, `dequeue`, and `display` (capacity 4); run the wraparound trace; test empty removal and full insertion; compare with `std::queue` under the same capacity cap (S28).
- *Explanation (S29):* After two removals, `front` points to slot `2`, so `50` and `60` wrap into reused slots `0` and `1`. `display` iterates `k = 0 .. size - 1` printing `data[(front + k) % 4]`, producing `30, 40, 50, 60` without shifting any array element. A full insertion returns `false` and leaves all four values untouched.

## 5. Deques, linked queues, and `std::queue`

### 5.1 Sliding-window maximum with a monotonic deque

**Problem (S30):** Given array $a$ and window size $k$, output the maximum of each contiguous window of length $k$. For $a = [4, 2, 2, 5, 1]$ and $k = 3$, the windows `[4,2,2]`, `[2,2,5]`, `[2,5,1]` have maxima `[4, 5, 5]` (S30).

A **deque** (`std::deque`) supports $O(1)$ insertion and removal at **both** ends. We store **indices** in increasing index order (oldest at front, newest at back) whose array values are **strictly decreasing** (S30):

```cpp
// For each index i from 0 to n - 1:
while (!q.empty() && q.front() <= i - k) q.pop_front();
while (!q.empty() && a[q.back()] <= a[i]) q.pop_back();
q.push_back(i);
if (i >= k - 1) std::cout << a[q.front()] << ' ';
```

- **Expire at front:** Any index $\le i - k$ has fallen outside the current window `[i - k + 1, i]` and is popped from the front.
- **Remove dominated values at back:** Any older element with $a[\text{back}] \le a[i]$ can never win a current or future window because $a[i]$ is at least as large **and** will stay in the window longer.

> [!example] Supplementary — Trace on `[4, 2, 2, 5, 1]`, $k=3$, plus $O(n)$ proof & equal values (S30)
> | `i` | `a[i]` | Window `[i-2..i]` | Pop front? | Pop back? | Deque indices (values) | Output |
> | --- | --- | --- | --- | --- | --- | --- |
> | `0` | `4` | — | — | — | `[0]` (`[4]`) | — |
> | `1` | `2` | — | — | `4 <= 2` false | `[0, 1]` (`[4, 2]`) | — |
> | `2` | `2` | `[4, 2, 2]` | `0 <= -1` false | `a[1]=2 <= 2` pop `1` | `[0, 2]` (`[4, 2]`) | `4` |
> | `3` | `5` | `[2, 2, 5]` | `0 <= 0` pop `0`! | `a[2]=2 <= 5` pop `2` | `[3]` (`[5]`) | `5` |
> | `4` | `1` | `[2, 5, 1]` | `3 <= 1` false | `5 <= 1` false | `[3, 4]` (`[5, 1]`) | `5` |
>
> - **Why `<=` (popping older equal values) is safe:** At `i=2`, `a[1]=2` is popped when `a[2]=2` arrives. Any future window containing `1` also contains `2`, and `2` survives one step longer, so `1` can never be needed once `2` enters.
> - **Why $O(n)$ total time:** Each index `0..n-1` is pushed at the back once and popped (from either front or back) at most once, giving at most $2n$ deque operations overall.

### 5.2 Linked queues with `head` and `tail`, and the final-node bug

A **linked queue** maintains two pointers for $O(1)$ operations at both ends (S31):

- `head` owns the oldest node (front, for `dequeue`);
- `tail` locates the newest node (back, for `enqueue`).

When the **final node** is dequeued, `head` becomes `nullptr`. You **must** also reset `tail = nullptr` (S31–S32):

```cpp
// Queue has one node.
Node* old = head;
head = head->next;
delete old;
if (!head) tail = nullptr;
```

> [!warning] Supplementary — What happens without `if (!head) tail = nullptr;`? (S32)
> If `tail` is left pointing to the deleted `old` node (**dangling pointer**), the next `enqueue` checks `tail` (still non-null!), writes `tail->next = newNode`, and leaves `head == nullptr`. That causes **undefined behavior** (use-after-free heap corruption) and orphans the new node from `head`.

### 5.3 `std::queue` with value copies and Lab 4 (print-job queue)

Like `std::stack`, `std::queue` separates `front()` from `pop()` (which returns `void`) (S33):

```cpp
std::queue<std::string> jobs;
jobs.push("A.txt");
jobs.push("B.txt");
if (!jobs.empty()) {
    std::string name = jobs.front();
    jobs.pop();
    std::cout << name;
}
```

The output is `A.txt`, and `name` remains valid after `jobs.pop()` because `std::string name = jobs.front();` made an **independent value copy** before the node inside `jobs` was destroyed (S33).

**Lab 4: a print-job queue (S34).** Implement a capacity-4 command simulator supporting `ADD name` (reports `FULL` without insertion if full), `RUN` (processes oldest job, or reports `EMPTY` if empty), and `LIST` (prints waiting order). Running `ADD A`, `ADD B`, `RUN`, `ADD C`, `LIST` processes `A` and leaves `[B, C]` waiting (S34). Notice the distinction between a **failed dequeue** (container empty) and **failed processing** (a valid job was dequeued, e.g., printer offline, requiring a retry/error policy) (S34).

## 6. Graph shortest paths: unweighted BFS and 0–1 BFS

### 6.1 Unweighted BFS with a FIFO queue

In an **unweighted graph** (every edge has cost 1), Breadth-First Search (**BFS**) finds shortest hop counts from source `S` using a FIFO queue (S35):

- Mark a vertex **discovered when enqueuing it** (not when dequeuing it).
- FIFO guarantees vertices are dequeued in **nondecreasing distance** order.
- Marking only on dequeue allows the same vertex to be enqueued multiple times (**duplicate pending work**) (S35).

Slide 35 uses the undirected graph with edges `S–A`, `S–B`, `A–T`, `B–T` (S35):

> [!example] Supplementary — Trace on `S–A`, `S–B`, `A–T`, `B–T` (S35)
> - Start: `d[S] = 0`, mark `S` discovered, `q = [S]`.
> - Dequeue `S`: discover `A` (`d[A] = 1`) and `B` (`d[B] = 1`); `q = [A, B]`.
> - Dequeue `A`: `S` already discovered; discover `T` (`d[T] = 2`), `q = [B, T]`.
> - Dequeue `B`: `S` and `T` are **already discovered**, so `T` is **not** pushed a second time! `q = [T]`.
> - Dequeue `T`: done, shortest distance `d[T] = 2`.
>
> Notice what would happen if we marked `T` only on dequeue: when `B` is processed before `T` leaves the queue, `T` would still look unmarked and get pushed twice!

### 6.2 0–1 BFS with a deque: when FIFO order needs repair

When edge weights are $w \in \{0, 1\}$, a plain FIFO queue can violate nondecreasing distance order because a 0-cost path discovered later may be **cheaper** than a 1-cost path discovered earlier (S36). Consider the directed graph `S->A(1)`, `S->B(0)`, `B->A(0)`, `A->T(1)` (S36):

```mermaid
flowchart LR
  S["S (d=0)"] -->|"w = 1"| A["A (first 1, repaired to 0)"]
  S -->|"w = 0"| B["B (d=0)"]
  B -->|"w = 0"| A
  A -->|"w = 1"| T["T (d=1)"]
```

To repair distance order, **0–1 BFS** uses a **deque** and relaxes edges instead of marking "visited once on enqueue" (S36):

```cpp
if (d[v] > d[u] + w) { // relax an edge, w is 0 or 1
    d[v] = d[u] + w;
    if (w == 0) q.push_front(v);
    else q.push_back(v);
}
```

- **Weight-0 edge** keeps distance equal (`d[u] + 0`), so `push_front(v)` places `v` ahead of weight-1 work (`d[u] + 1`).
- **Weight-1 edge** increases distance by 1, so `push_back(v)` places `v` at the back.

> [!example] Supplementary — Trace on `S->A(1)`, `S->B(0)`, `B->A(0)`, `A->T(1)` and why visited-on-enqueue fails (S36)
> **1. Trace of 0–1 BFS:**
> - Init: `d = {S: 0, A: INF, B: INF, T: INF}`, `dq = [S]`.
> - Pop front `S`:
>   - Edge `S->A(1)`: `d[A] = 1`, `w = 1` $\Rightarrow$ `push_back(A)` $\Rightarrow$ `dq = [A]`.
>   - Edge `S->B(0)`: `d[B] = 0`, `w = 0` $\Rightarrow$ `push_front(B)` $\Rightarrow$ `dq = [B, A]`.
> - Pop front `B` (`d[B] = 0`):
>   - Edge `B->A(0)`: `0 + 0 < d[A]=1`, so relax `d[A] = 0`, `w = 0` $\Rightarrow$ `push_front(A)` $\Rightarrow$ `dq = [A, A]`.
> - Pop front `A` (`d[A] = 0`):
>   - Edge `A->T(1)`: `d[T] = 0 + 1 = 1`, `w = 1` $\Rightarrow$ `push_back(T)` $\Rightarrow$ `dq = [A, T]`.
> - Pop remaining `A` (nothing relaxes) and `T` (no outgoing edges).
> - Result: `d[A] = 0`, `d[T] = 1` (matching slide 36).
>
> **2. Why visited-on-enqueue fails:**
> `A` is first discovered along `S->A(1)` with cost `1`. If we locked `A` as "visited" upon that first enqueue, the later zero-cost improvement `S->B(0)->A(0)` could never lower `d[A]` from `1` to `0`, leaving wrong distances `d[A] = 1` and `d[T] = 2`. (In general 0–1 BFS, you can still skip stale duplicate entries by checking `if (d_popped > d[u]) continue;` when popping `(u, d_popped)` or tracking settled vertices upon pop.)

## 7. Two-stack queue, potential-method proof, and system synthesis

### 7.1 Implementing a queue from two stacks

A FIFO queue can be built from two LIFO stacks — an **input stack** (`in`) and an **output stack** (`out`) (S37):

1. `enqueue(x)`: push `x` onto `in`.
2. `dequeue()`: if `out` is empty, pop every item from `in` and push it onto `out` (reversing their order once so the oldest enters `out.top()`). Then pop from `out`.
3. **Critical rule:** Never transfer from `in` to `out` while older items still remain in `out` (doing so would bury older items underneath newer ones!) (S37).

```mermaid
flowchart LR
  IN["Input stack (in): push newest"] -->|"transfer all ONLY when out is empty"| OUT["Output stack (out): pop oldest"]
```

> [!example] Supplementary — Trace: `enqueue 1, 2, 3; dequeue; enqueue 4; dequeue` (S37)
> - `enqueue(1, 2, 3)`: `in = [1, 2, 3]` (top `3`), `out = []`.
> - `dequeue()`: `out` is empty $\Rightarrow$ transfer `3, 2, 1` to `out` $\Rightarrow$ `in = []`, `out = [3, 2, 1]` (top `1`); pop `1`.
> - `enqueue(4)`: `in = [4]`, `out = [3, 2]`.
> - `dequeue()`: `out` is **non-empty**, so do **not** transfer `4`! Pop `2` directly from `out` (`out = [3]`).

### 7.2 Amortized analysis via the potential method

Let $\Phi = 2 \times (\text{number of items in } \text{in})$ be the **potential function** (credit stored in the input stack) (S38):

$$
\hat{c}_i = c_i + \Phi_i - \Phi_{i-1}
$$

- **Enqueue:** Actual cost $c = 1$ (one push onto `in`), potential change $\Delta \Phi = +2$, so **amortized charge** $\hat{c} = 1 + 2 = 3 = O(1)$ (S38).
- **Dequeue without transfer:** Actual cost $c = 1$ (pop `out`), $\Delta \Phi = 0$, so $\hat{c} = 1$.
- **Dequeue transferring $k$ items then popping:** Actual cost $c = 2k + 1$ ($k$ pops from `in`, $k$ pushes onto `out`, plus $1$ pop from `out`), potential change $\Delta \Phi = -2k$, so **amortized charge** is (S38):

$$
\hat{c} = (2k + 1) + (-2k) = 1 = O(1)
$$

Because $\Phi \ge 0$ always and $\Phi_0 = 0$, the total actual cost of any $m$ operations is bounded by the sum of amortized charges, which is at most $3m = O(m)$ (S38).

**Crucial distinction (S38):** A single `dequeue` can still take **linear time** $\Theta(k)$ when a transfer occurs! Therefore, **amortized $O(1)$ bounds average work per operation over a sequence, NOT worst-case latency of every individual call** (S38).

### 7.3 Capacity, backpressure, integration, homework, and exit ticket

- **Capacity and backpressure (S39):** A full bounded queue signals that work must wait or be handled by an explicit policy — **reject** (our classroom contract returns `false` without mutating state), **retry**, or **drop**. Even an "unbounded" linked list still faces finite physical memory, so services must always define what happens to failed jobs (S39).
- **Course synthesis toward Topic 11 (S40):** Later integration combines a **queue** to process `TEXT` and `SCOR` file jobs in FIFO order, a **stack** to undo edits to a report-preview score filter, and **binary files** with declared byte layouts — keeping copied job and history values independent of container nodes (S40).
- **Homework options (S41):**
  - *Core:* bounded stack, circular ring queue, boundary tests, and one application (brackets or pending jobs).
  - *Expert A:* sliding-window maximum verified against a slow $O(nk)$ oracle.
  - *Expert B:* 0–1 BFS verified against an independent shortest-path solver (e.g., Dijkstra), plus an invariant explanation and failing counterexample.
- **Exit ticket and bridge to Topic 10 (S42):** Review LIFO vs. FIFO outputs for `1, 2, 3`; rollback order and full/empty ring states; why an older equal maximum can leave the sliding-window deque; and why amortized $O(1)$ does not guarantee constant latency per call. Topic 10 moves on to **binary encodings and validated file processing** (S42).

## 8. Supplementary — Runnable Python verification

The stdlib-only Python script below exercises the three key structures from this topic: the capacity-4 circular ring queue wraparound trace (S27), monotonic stack Next Greater Value (showing strict `<` vs. buggy `<=`) and Sliding-Window Maximum (S20, S30), and 0–1 BFS vs. unweighted BFS (S35–S36).

```python
from collections import deque


class RingQueue:
    def __init__(self, cap: int = 4) -> None:
        self.cap = cap
        self.data = [0] * cap
        self.front = 0
        self.size = 0

    def enqueue(self, x: int) -> bool:
        if self.size == self.cap:
            return False
        self.data[(self.front + self.size) % self.cap] = x
        self.size += 1
        return True

    def dequeue(self):
        if self.size == 0:
            return False, None
        val = self.data[self.front]
        self.front = (self.front + 1) % self.cap
        self.size -= 1
        return True, val

    def logical(self):
        return [self.data[(self.front + k) % self.cap] for k in range(self.size)]


def next_greater(arr, strict_lt: bool = True):
    ans = [None] * len(arr)
    st = []
    for i, val in enumerate(arr):
        while st and (arr[st[-1]] < val if strict_lt else arr[st[-1]] <= val):
            ans[st.pop()] = val
        st.append(i)
    return ans


def sliding_window_max(arr, k: int):
    dq = deque()
    out = []
    for i, val in enumerate(arr):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and arr[dq[-1]] <= val:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(arr[dq[0]])
    return out


def zero_one_bfs(n: int, edges, start: int):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = [10**9] * n
    dist[start] = 0
    dq = deque([start])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[v] > dist[u] + w:
                dist[v] = dist[u] + w
                if w == 0:
                    dq.appendleft(v)
                else:
                    dq.append(v)
    return dist


# 1. Circular ring queue wraparound trace (S27)
rq = RingQueue(4)
for v in (10, 20, 30, 40):
    rq.enqueue(v)
_, r1 = rq.dequeue()
_, r2 = rq.dequeue()
rq.enqueue(50)
rq.enqueue(60)
full_ok = rq.enqueue(70)
print(f"ring removed={r1},{r2} phys={rq.data} front={rq.front} size={rq.size} logical={rq.logical()} full_ok={full_ok}")

# 2. Monotonic stack Next Greater Value & Sliding-Window Max (S20, S30)
print("nge [2,1,2,3]:", next_greater([2, 1, 2, 3]))
print("nge [2,2,3] strict(<):", next_greater([2, 2, 3], True), "buggy(<=):", next_greater([2, 2, 3], False))
print("swm [4,2,2,5,1] k=3:", sliding_window_max([4, 2, 2, 5, 1], 3))

# 3. 0-1 BFS on S=0, A=1, B=2, T=3 (S36)
edges_01 = [(0, 1, 1), (0, 2, 0), (2, 1, 0), (1, 3, 1)]
d = zero_one_bfs(4, edges_01, 0)
print(f"0-1 BFS S={d[0]} A={d[1]} B={d[2]} T={d[3]}")
# ring removed=10,20 phys=[50, 60, 30, 40] front=2 size=4 logical=[30, 40, 50, 60] full_ok=False
# nge [2,1,2,3]: [3, 2, 3, None]
# nge [2,2,3] strict(<): [3, 3, None] buggy(<=): [2, 3, None]
# swm [4,2,2,5,1] k=3: [4, 5, 5]
# 0-1 BFS S=0 A=0 B=0 T=1
```

## Common misconceptions and important distinctions

- **STL `pop()` does not return a value.** Both `std::stack::pop()` and `std::queue::pop()` return `void`; read `top()` / `front()` first after checking `!empty()` (S10, S33).
- **Circular queue `front` does not reset to `0` when `size` becomes `0`.** Any index `0 <= front < capacity` with `size == 0` satisfies the empty invariant (S26).
- **Next Greater Value uses strict `<`, not `<=`.** Using `<=` would wrongly resolve an older equal element as having found a strictly greater successor (S20–S21).
- **Sliding-window maximum uses `<=` at the back.** Popping older equal elements is safe because the newer index has the same value and expires later (S30).
- **Linked queue removal must clear `tail` when the last node leaves.** Forgetting `if (!head) tail = nullptr;` leaves `tail` dangling and corrupts the next `enqueue` (S32).
- **0–1 BFS cannot use "visited-on-first-enqueue".** A vertex reached via weight-1 can later be improved via weight-0 (`push_front`) (S36).
- **Amortized $O(1)$ is not worst-case $O(1)$ per call.** A single dequeue in a two-stack queue can still take $\Theta(n)$ time during transfer (S38).

## Summary

- **Stacks (LIFO)** and **queues (FIFO)** are defined by removal order and explicit contracts: check bounds before writing or reading, and leave state and `out` unchanged on failure (S4–S9).
- Stacks power **bracket matching** ($O(n)$), **checkpoint rollback**, **call-frame simulation**, and **monotonic unresolved-index stacks** ($O(n)$ total work via push/pop counting) (S13–S21).
- **Circular ring buffers** avoid $O(n^2)$ array shifting by indexing `data[(front + k) % cap]` (S23–S29); **deques** extend this to two-ended operations for $O(n)$ **sliding-window maxima** (S30).
- **Linked stacks/queues** give unbounded $O(1)$ nodes when `head`/`tail` ownership and shutdown cleanup are maintained carefully (S18, S31–S32).
- **Unweighted BFS** uses a FIFO queue with discovery-on-enqueue, whereas **0–1 BFS** uses a deque (`push_front` for weight 0, `push_back` for weight 1) with edge relaxation (S35–S36).
- A **two-stack queue** achieves $O(1)$ amortized cost per operation via $\Phi = 2 \cdot |in|$, while illustrating that amortized bounds describe total sequence cost rather than per-call latency (S37–S38).

## Review questions

1. Given `push(7), push(-1), push(9), peek, pop, pop, pop, pop`, what are the returned status, value, and stack size at each step (capacity 4)?
2. Why does `std::stack` separate `top()` and `pop()`, and what happens if you call `top()` on an empty stack?
3. Trace `([)]` and `((` on the bracket validator and distinguish the two failure causes.
4. In Next Greater Value, trace `[2, 2, 3]` and show the bug if `a[st.top()] < a[i]` is changed to `<=`.
5. Why does a circular queue with `front = 3` and `size = 1` (capacity 4) place the next insertion at index `0`, and why need `front` not reset to `0` when the queue empties?
6. Explain why sliding-window maximum pops older **equal** values (`a[q.back()] <= a[i]`) at the back of the deque, and prove its $O(n)$ runtime.
7. What happens on the next `enqueue` in a linked queue if `dequeue` deletes the sole node without setting `tail = nullptr`?
8. Contrast why unweighted BFS marks vertices discovered **on enqueue** while 0–1 BFS cannot lock a vertex on first enqueue (use `S->A(1), S->B(0), B->A(0), A->T(1)`).
9. Using $\Phi = 2 \cdot |in|$, verify the amortized cost of both `enqueue` and a `dequeue` that transfers $k$ items in a two-stack queue. Does amortized $O(1)$ guarantee constant latency for every individual call?

> [!question]- Short answers
> 1. `push(7)` $\to$ true, size 1; `push(-1)` $\to$ true, size 2; `push(9)` $\to$ true, size 3; `peek` $\to$ true, `9`, size 3; `pop` $\to$ true, `9`, size 2; `pop` $\to$ true, `-1`, size 1; `pop` $\to$ true, `7`, size 0; final `pop` $\to$ false, `out` unchanged, size 0 (S11–S12).
> 2. To prevent losing an element if copying on return throws an exception; calling `top()` on an empty `std::stack` is undefined behavior (S10).
> 3. `([)]` fails during scanning at index `2` because `)` mismatches top opener `[` (mismatched closer); `((` fails at end of input because pending openers remain (unfinished opener) (S14–S16).
> 4. With `<`, `[2, 2, 3]` keeps both `0` and `1` until `3` arrives, giving `[3, 3, NONE]`. With `<=`, index `1` (`2`) prematurely pops index `0` (`2`), falsely reporting `2` as the next strictly greater value for index `0` (S20–S21).
> 5. `(3 + 1) % 4 = 0`. When `size == 0`, there are no logical items, so any `0 <= front < 4` satisfies the invariant (S24–S26).
> 6. The newer index `i` has an equal value and remains inside future windows longer, dominating the older equal index; each index enters and leaves the deque at most once, so total work is $O(n)$ (S30).
> 7. `tail` becomes a dangling pointer to freed memory; the next `enqueue` dereferences `tail->next` (undefined behavior / heap corruption) and fails to update `head` (S32).
> 8. In unweighted BFS, first discovery is already optimal and marking on enqueue avoids duplicate queue entries. In 0–1 BFS, `A` is first reached via `S->A(1)` at cost 1 and later improved via `S->B(0)->A(0)` to cost 0; locking `A` on first enqueue would block that relaxation (S35–S36).
> 9. Enqueue: $1 + 2 = 3$. Transfer-$k$ dequeue: $(2k + 1) - 2k = 1$. No — a single dequeue transferring $k$ elements still takes $\Theta(k)$ worst-case latency (S38).

## References

- Lecture slides: `CS160_Topic9_Updated.pdf` (*Topic 9: Stacks and queues*, slides 1–42), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — dynamic memory, linked structures, and STL container foundations.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — pointers, linked lists, stacks, and queues.

Previous: [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Topic 8]] · Course: [[Courses/CS160/index|CS160]]
