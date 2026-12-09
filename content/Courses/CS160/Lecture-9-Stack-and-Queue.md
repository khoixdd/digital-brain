---
title: "Lecture 9 — Stack and Queue"
note_id: cs160-lecture-9
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "9"
order: 90
sources:
  - "CS160_Week9.pdf (slides 1–14)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on dynamic memory and abstract data types); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, stack, queue, lifo, fifo, linked-list, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week9.pdf` (slides 1–14). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, pointer diagrams, time/space comparisons, and verified C++17 / Python implementations that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Lecture 8]]: linked lists (singly, doubly, and circular), head/tail pointers, and node insertion/removal mechanics.

## Overview

In the CS160 syllabus (§5), Topic 9 covers **Stack & Queue** (mapped by deck title to `CS160_Week9.pdf`, slides 1–14; this mapping is inferred from the title *Week 9: Stack & Queue*) (S1). Building on linked lists from [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Lecture 8]], the lecture introduces two restricted-access linear abstractions — the **Stack** and the **Queue** — and analyzes how to implement both cleanly and efficiently in C++ using singly linked lists and `struct`-based data abstraction (S2).

**Learning objectives.** After this lecture you should be able to:

- distinguish **LIFO** (Last In, First Out) ordering in a stack from **FIFO** (First In, First Out) ordering in a queue, and trace `push`, `pop`, `enqueue`, and `dequeue` operations (S3–S4, S9–S10);
- explain why a singly linked list implements a stack at the **head** (`pStack`) rather than the tail, and why adding a doubly linked list is unnecessary (S5–S7);
- explain why a singly linked list implements a queue by enqueuing at the **rear** (tail) and dequeuing at the **front** (head) instead of the reverse orientation (S11–S14);
- encapsulate stack and queue state and operations inside C++ `struct` types (`Stack` and `Queue`) as well as free-function interfaces (S5, S8, S11–S12);
- contrast linked-list implementations with fixed-capacity array-based stacks and circular queues, and handle boundary cases such as empty structures and single-element removals.

## 1. Stack (LIFO)

### 1.1 Stack abstraction and LIFO behavior

We have worked with lists of data throughout the term, and one common use of a list is to represent a **stack abstraction** (S3). Unlike a general list where elements can be inserted or removed at arbitrary positions, a stack allows adding and removing data at **only one end**, called the **top** (S3):

- **`push(x)`**: add an element `x` to the **top** of the stack (S3–S4).
- **`pop()`**: get and remove the **top** element from the stack (S3–S4).

Because every insertion and removal happens at the same end, elements enter and leave according to **Last In, First Out (LIFO)** order — the most recently pushed item is always the first one popped (S3–S4). Slide 4 illustrates a stack holding `1` (at the bottom), `2`, `3`, and `4` (at the top), with both `push()` and `pop()` arrows acting exclusively at the top (S4):

```mermaid
flowchart LR
  subgraph Stack["Stack (LIFO): top-only access"]
    direction TB
    Top["push(x) enters top / pop() leaves top"] --> N4["4 (top)"]
    N4 --> N3["3"]
    N3 --> N2["2"]
    N2 --> N1["1 (bottom)"]
  end
```

> [!note] Supplementary — Everyday analogies and call stacks
> Think of a stack of plates in a cafeteria or the **Back** history stack in a web browser: you place a new plate on top and lift the topmost plate first; similarly, your own C++ program uses a hardware/runtime **call stack** where each function call pushes a stack frame and each `return` pops the most recent frame.

### 1.2 Stack using a singly linked list

In C++, a linked-list stack can be represented simply by a pointer to its top node (S5):

```cpp
Node* pStack;
```

The procedural operations declared on Slide 5 are (S5):

```cpp
void push(Node* &pStack, int x);
bool pop(Node* &pStack, int& x);
bool isEmpty(Node* pStack);
```

Notice the parameter-passing discipline (S5):

- `push` and `pop` take `Node* &pStack` by **reference** because both operations change which node is at the top of the stack (including transitioning between `nullptr` and a valid `Node*`).
- `pop` returns a `bool` indicating whether a value was available (`true` on success, `false` if the stack was empty) and writes the popped integer into the output reference parameter `int& x`.
- `isEmpty` only inspects `pStack` without modifying the pointer, so pass-by-value `Node* pStack` suffices.

Implementing `push` and `pop` on a singly linked list yields very simple algorithms (S6):

- **`push(pStack, x)`** is identical to **adding a node at the beginning (head)** of a singly linked list (S6).
- **`pop(pStack, x)`** is identical to **removing a node from the beginning (head)** of a singly linked list (S6).

**Why not add and remove at the end (tail) instead?** (S6–S7)

- Pushing at the tail would be just as easy and efficient as pushing at the head **if and only if (`iff`)** we maintained a `tail` pointer (S7).
- However, **popping at the tail** would **require** traversing from the head all the way to the `(tail - 1)` node to update its `next` pointer to `nullptr` — **regardless** of whether a `tail` pointer existed (S7).
- Using a **doubly linked list is *not* the answer** (S7): while a `prev` pointer would let us step backward from `tail` in $O(1)$ time, it adds extra pointer memory per node and extra pointer updates on every operation when a singly linked list operating at the head already gives $O(1)$ `push` and $O(1)$ `pop` cleanly!

> [!tip] Supplementary — Comparing head-top vs. tail-top singly linked stack
> Let $n$ be the number of elements currently in the stack:
>
> | Stack design | `push(x)` cost | `pop(x)` cost | Extra memory per node |
> | --- | --- | --- | --- |
> | Singly linked, **top at head** (`pStack`) | $O(1)$ | $O(1)$ | 1 pointer (`pNext`) |
> | Singly linked, top at tail (head + tail ptr) | $O(1)$ | $O(n)$ (must find `tail - 1`) | 1 pointer (`pNext`) |
> | Doubly linked, top at tail | $O(1)$ | $O(1)$ | 2 pointers (`pNext`, `pPrev`) — overkill |
>
> Operating at the head of a singly linked list achieves optimal $O(1)$ time with minimal memory.

### 1.3 Stack implementation with data abstraction

Rather than passing a raw `Node* pStack` around every function call, Slide 8 groups the state pointer and operations into a C++ `struct Stack` (**data abstraction**) (S8):

```cpp
struct Stack {
    Node* pStack;
    void push(int x);
    bool pop(int& x);
    bool isEmpty();
};

void Stack::push(int x) {
    //your code here
}
```

With `Stack` encapsulating `pStack`, callers write `s.push(x)`, `s.pop(x)`, and `s.isEmpty()` without manually threading `pStack` into every call (S8).

> [!example] Supplementary — Worked trace of `Stack::push` and `Stack::pop`
> Suppose `Stack s;` starts with `s.pStack = nullptr`.
> 1. `s.push(10)`: allocate `Node(10, nullptr)`, point `s.pStack` to it. List: `10 -> nullptr`.
> 2. `s.push(20)`: allocate `Node(20, s.pStack)`, point `s.pStack` to it. List: `20 -> 10 -> nullptr`.
> 3. `s.pop(x)`: save `temp = s.pStack` (the `20` node), set `x = 20`, advance `s.pStack = s.pStack->pNext` (now points to `10`), and `delete temp`. Returns `true`.
> 4. `s.pop(x)`: returns `true` with `x = 10`, leaving `s.pStack == nullptr`.
> 5. `s.pop(x)`: `isEmpty()` is `true`, so it immediately returns `false` without dereferencing `nullptr`.
>
> Note the critical memory-hygiene rule: always initialize `pStack = nullptr` (e.g., via default member initializer `Node* pStack = nullptr;` in C++11+ or an `init()`/constructor) and free remaining nodes when finished so no heap memory leaks. Complete runnable code is in Section 3.1.

## 2. Queue (FIFO)

### 2.1 Queue abstraction and FIFO behavior

Another common use of a list is to represent a **queue abstraction** (S9). Unlike a stack (one active end), a queue separates insertion and removal onto **two opposite ends** (S9):

- Data is added at one end, called the **rear** (the end/tail of the queue) (S9–S10).
- Data is removed from the other end, called the **front** (the start/head of the queue) (S9–S10).

Its two main operations are (S10):

- **`enqueue(x)`**: add an element `x` to the **end (rear)** of the queue (S9–S10).
- **`dequeue()`**: get and remove the **first (front)** element from the queue (S9–S10).

Elements therefore enter and exit in **First In, First Out (FIFO)** order — the oldest element waiting in the queue is served first (S9–S10). Slide 10 shows items `4, 3, 2, 1` inside a horizontal channel, with `enqueue(x)` entering at the left (rear) behind `4` and `dequeue()` exiting at the right (front) starting with `1` (S10):

```mermaid
flowchart LR
  In["enqueue(x) at rear"] --> N4["4"] --> N3["3"] --> N2["2"] --> N1["1"] --> Out["dequeue() at front"]
```

> [!note] Supplementary — Real-world queue intuition
> A checkout line, a printer job spooler, or a Breadth-First Search (BFS) frontier all obey FIFO fairness: whichever item arrived earliest is processed before items that arrived later.

### 2.2 Queue using a linked list and data abstraction

To access both ends of a linked queue without traversing the whole list on every insertion, Slide 11 maintains **two pointers** — one for the front and one for the rear (S11):

```cpp
Node* qQFront, *qQRear;
```

The procedural operations shown on Slide 11 are (S11):

```cpp
void enqueue(Node* &qQFront, Node* &qQRear, int x);
bool dequeue(Node* &qQFront, Node* &qQRear, int& x);
bool isEmpty();
```

*(Note: On Slide 11, `bool isEmpty();` is written with an empty parameter list; as a standalone free function outside a `struct`, it would take `Node* qQFront` — or both `qQFront` and `qQRear` — whereas inside `struct Queue` on Slide 12 it takes zero explicit parameters because it reads the member pointers directly.)*

Slide 12 encapsulates both pointers and the three operations inside `struct Queue` using data abstraction (S12):

```cpp
struct Queue {
    Node* qQFront, Node* qQRear;
    void enqueue(int x);
    bool dequeue(int& x);
    bool isEmpty();
};

void Queue::enqueue(int x) {
    //your code here
}
```

> [!note] Supplementary — Syntax note on Slide 12's member declaration
> Slide 12 writes `Node* qQFront, Node* qQRear;` on one line. In C++, repeating the type `Node*` after a comma is a syntax error: either write `Node *qQFront, *qQRear;` (as on Slide 11, applying `*` to each declarator) or declare them on separate lines (`Node* qQFront = nullptr; Node* qQRear = nullptr;`), which is clearer and less error-prone.

### 2.3 Choosing front vs. rear orientation

Implementing `enqueue` and `dequeue` with a linear linked list is straightforward, **but** Slide 13 asks a crucial design question (S13):

> Should the **`rear`** pointer point to the first or the last node? And should the **`front`** pointer point to the first or the last node? Draw the pointer diagrams for either way and decide which would traverse less (S13).

Consider the two candidate orientations on a singly linked list `A -> B -> C -> nullptr`:

```mermaid
flowchart LR
  subgraph Good["Option A (chosen): front = head, rear = tail"]
    direction LR
    HF["qQFront"] --> GA["A (oldest)"] --> GB["B"] --> GC["C (newest)"] --> GN["nullptr"]
    HR["qQRear"] --> GC
  end
  subgraph Bad["Option B (avoid): front = tail, rear = head"]
    direction LR
    BR["qQRear"] --> BC["C (newest)"] --> BB["B"] --> BA["A (oldest)"] --> BN["nullptr"]
    BF["qQFront"] --> BA
  end
```

Slide 14 states the answer and the exact reasoning (S14):

- **`enqueue`** should add at the **rear — the tail** (S14).
- **`dequeue`** should remove at the **front — the head** (S14).

**Why?** (S14)

1. **Enqueuing** at either the front (head) or the rear (tail, when a `qQRear` pointer is maintained) is **equally easy and efficient** ($O(1)$) (S14).
2. However, **dequeuing at the rear (tail)** requires traversing from the head all the way to the **`last - 1` node** so its `next` pointer can become `nullptr` and `qQFront` can move back one step — and upgrading to a doubly linked list would be **overkill** (S14).
3. Fortunately, **dequeuing at the front (head)** is **simple and efficient** ($O(1)$): just read `qQFront->data`, advance `qQFront = qQFront->pNext`, and delete the old front node (S14).

> [!tip] Supplementary — Two critical edge cases when `front = head` and `rear = tail`
> 1. **Enqueuing into an empty queue (`qQFront == nullptr`):** both `qQFront` and `qQRear` must be set to the new node (`qQFront = qQRear = pNew;`). If you forget this and try `qQRear->pNext = pNew;`, you dereference `nullptr` and crash!
> 2. **Dequeuing the last remaining element (`qQFront` becomes `nullptr`):** after advancing `qQFront = qQFront->pNext`, if `qQFront == nullptr`, you **must also set `qQRear = nullptr;`**. Otherwise `qQRear` becomes a dangling pointer to freed memory, and a subsequent `enqueue` will corrupt the heap.

## 3. Supplementary — Complete implementations and runnable examples

### 3.1 Verified C++17 linked-list Stack and Queue

> [!example] Supplementary — Complete C++17 linked-list `Stack` and `Queue` (compiled and run with `g++ -std=c++17`)
> The program below implements both the free-function stack from Slide 5 and the `struct Stack` / `struct Queue` abstractions from Slides 8 and 11–14, including `nullptr` initialization and `qQRear` cleanup on drain.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int data;
>     Node* pNext;
> };
>
> // --- Procedural (free-function) Stack (S5) ---
> bool isEmpty(Node* pStack) {
>     return pStack == nullptr;
> }
>
> void push(Node*& pStack, int x) {
>     Node* pNew = new Node{x, pStack};
>     pStack = pNew;
> }
>
> bool pop(Node*& pStack, int& x) {
>     if (isEmpty(pStack)) {
>         return false;
>     }
>     Node* pTemp = pStack;
>     x = pTemp->data;
>     pStack = pStack->pNext;
>     delete pTemp;
>     return true;
> }
>
> // --- Data-Abstraction Stack (S8) ---
> struct Stack {
>     Node* pStack = nullptr;
>
>     bool isEmpty() const {
>         return pStack == nullptr;
>     }
>
>     void push(int x);
>     bool pop(int& x);
>
>     void clear() {
>         int dummy;
>         while (pop(dummy)) {}
>     }
> };
>
> void Stack::push(int x) {
>     Node* pNew = new Node{x, pStack};
>     pStack = pNew;
> }
>
> bool Stack::pop(int& x) {
>     if (isEmpty()) {
>         return false;
>     }
>     Node* pTemp = pStack;
>     x = pTemp->data;
>     pStack = pStack->pNext;
>     delete pTemp;
>     return true;
> }
>
> // --- Data-Abstraction Queue (S11-S14) ---
> struct Queue {
>     Node* qQFront = nullptr;
>     Node* qQRear = nullptr;
>
>     bool isEmpty() const {
>         return qQFront == nullptr;
>     }
>
>     void enqueue(int x);
>     bool dequeue(int& x);
>
>     void clear() {
>         int dummy;
>         while (dequeue(dummy)) {}
>     }
> };
>
> void Queue::enqueue(int x) {
>     Node* pNew = new Node{x, nullptr};
>     if (isEmpty()) {
>         qQFront = qQRear = pNew;
>     } else {
>         qQRear->pNext = pNew;
>         qQRear = pNew;
>     }
> }
>
> bool Queue::dequeue(int& x) {
>     if (isEmpty()) {
>         return false;
>     }
>     Node* pTemp = qQFront;
>     x = pTemp->data;
>     qQFront = qQFront->pNext;
>     if (qQFront == nullptr) {
>         qQRear = nullptr;  // keep rear consistent when queue becomes empty
>     }
>     delete pTemp;
>     return true;
> }
>
> int main() {
>     Node* pStack = nullptr;
>     for (int v : {1, 2, 3, 4}) {
>         push(pStack, v);
>     }
>     cout << "Free-function Stack pop order:";
>     int val = 0;
>     while (pop(pStack, val)) {
>         cout << ' ' << val;
>     }
>     cout << "\nPop on empty stack: " << boolalpha << pop(pStack, val) << '\n';
>
>     Stack st;
>     st.push(10);
>     st.push(20);
>     st.push(30);
>     cout << "Struct Stack pop order:";
>     while (st.pop(val)) {
>         cout << ' ' << val;
>     }
>     cout << '\n';
>
>     Queue q;
>     for (int v : {1, 2, 3, 4}) {
>         q.enqueue(v);
>     }
>     cout << "Struct Queue dequeue order:";
>     while (q.dequeue(val)) {
>         cout << ' ' << val;
>     }
>     cout << "\nQueue empty after drain: " << q.isEmpty()
>          << ", qQRear is null: " << (q.qQRear == nullptr) << '\n';
>
>     // Re-enqueue after full drain to confirm qQRear reset worked
>     q.enqueue(99);
>     q.dequeue(val);
>     cout << "Re-enqueued and dequeued: " << val << '\n';
>     return 0;
> }
> ```
>
> Verified output (`g++ -std=c++17 -Wall -Wextra -Werror`):
> ```text
> Free-function Stack pop order: 4 3 2 1
> Pop on empty stack: false
> Struct Stack pop order: 30 20 10
> Struct Queue dequeue order: 1 2 3 4
> Queue empty after drain: true, qQRear is null: true
> Re-enqueued and dequeued: 99
> ```

### 3.2 Verified C++17 array-based Stack and circular Queue

> [!note] Supplementary — Array-based vs. linked-list stacks and queues
> Although `CS160_Week9.pdf` implements stacks and queues with singly linked lists, they can also be built on top of fixed-capacity arrays (or `std::vector`). Let $C$ denote the fixed capacity:
>
> - **Array-based stack:** track `topIdx` starting at `-1`. `push(x)` writes `data[++topIdx] = x` in $O(1)$, and `pop(x)` reads `data[topIdx--]` in $O(1)$, failing cleanly when `isFull()` (`topIdx == C - 1`) or `isEmpty()` (`topIdx == -1`).
> - **Array-based circular queue:** simply shifting elements left on every `dequeue` costs $O(n)$, and incrementing `rearIdx` without wrapping leaves wasted slots behind `frontIdx`. Instead, wrap indices modulo $C$ (a **ring buffer**):
>
> $$
> \text{next}(i) = (i + 1) \bmod C
> $$
>
> Maintaining an explicit `count` cleanly distinguishes empty (`count == 0`) from full (`count == C`) while keeping both `enqueue` and `dequeue` at $O(1)$.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct ArrayStack {
>     static constexpr int CAP = 5;
>     int data[CAP]{};
>     int topIdx = -1;
>
>     bool isEmpty() const { return topIdx == -1; }
>     bool isFull() const { return topIdx == CAP - 1; }
>
>     bool push(int x) {
>         if (isFull()) return false;
>         data[++topIdx] = x;
>         return true;
>     }
>
>     bool pop(int& x) {
>         if (isEmpty()) return false;
>         x = data[topIdx--];
>         return true;
>     }
> };
>
> struct CircularQueue {
>     static constexpr int CAP = 4;
>     int data[CAP]{};
>     int frontIdx = 0;
>     int rearIdx = 0;
>     int count = 0;
>
>     bool isEmpty() const { return count == 0; }
>     bool isFull() const { return count == CAP; }
>
>     bool enqueue(int x) {
>         if (isFull()) return false;
>         data[rearIdx] = x;
>         rearIdx = (rearIdx + 1) % CAP;
>         ++count;
>         return true;
>     }
>
>     bool dequeue(int& x) {
>         if (isEmpty()) return false;
>         x = data[frontIdx];
>         frontIdx = (frontIdx + 1) % CAP;
>         --count;
>         return true;
>     }
> };
>
> int main() {
>     ArrayStack st;
>     for (int v : {10, 20, 30, 40, 50, 60}) {
>         cout << "push(" << v << ") -> " << boolalpha << st.push(v) << '\n';
>     }
>     int x = 0;
>     cout << "ArrayStack pops:";
>     while (st.pop(x)) cout << ' ' << x;
>     cout << '\n';
>
>     CircularQueue q;
>     q.enqueue(1);
>     q.enqueue(2);
>     q.enqueue(3);
>     q.dequeue(x);
>     cout << "Dequeued first: " << x << '\n';
>     q.enqueue(4);
>     q.enqueue(5);  // wraps around to slot 0!
>     cout << "Full after wrap-around: " << q.isFull()
>          << ", extra enqueue(6): " << q.enqueue(6) << '\n';
>     cout << "Remaining FIFO order:";
>     while (q.dequeue(x)) cout << ' ' << x;
>     cout << '\n';
>     return 0;
> }
> ```
>
> Verified output (`g++ -std=c++17 -Wall -Wextra -Werror`):
> ```text
> push(10) -> true
> push(20) -> true
> push(30) -> true
> push(40) -> true
> push(50) -> true
> push(60) -> false
> ArrayStack pops: 50 40 30 20 10
> Dequeued first: 1
> Full after wrap-around: true, extra enqueue(6): false
> Remaining FIFO order: 2 3 4 5
> ```
>
> **Trade-off summary:** array implementations enjoy better cache locality and zero per-node pointer overhead, whereas linked-list implementations grow dynamically without a fixed compile-time capacity limit.

### 3.3 Python simulation: LIFO, FIFO, balanced brackets, and BFS

> [!example] Supplementary — Runnable Python simulation (LIFO, FIFO, bracket matching, and BFS)
> The script below simulates linked LIFO stacks and FIFO queues directly, then applies a LIFO stack to **balanced parentheses/brackets** (`is_balanced`) and a FIFO queue to **Breadth-First Search** (`bfs_order`).
>
> ```python
> from collections import deque
>
>
> class LinkedStack:
>     def __init__(self):
>         self.top = None  # tuple (value, next_node)
>
>     def is_empty(self):
>         return self.top is None
>
>     def push(self, x):
>         self.top = (x, self.top)  # add at head in O(1)
>
>     def pop(self):
>         if self.is_empty():
>             return None
>         val, self.top = self.top  # remove at head in O(1)
>         return val
>
>
> class _Node:
>     def __init__(self, data):
>         self.data = data
>         self.next = None
>
>
> class LinkedQueue:
>     def __init__(self):
>         self.front = None
>         self.rear = None
>
>     def is_empty(self):
>         return self.front is None
>
>     def enqueue(self, x):
>         node = _Node(x)
>         if self.is_empty():
>             self.front = self.rear = node
>         else:
>             self.rear.next = node  # add at rear/tail in O(1)
>             self.rear = node
>
>     def dequeue(self):
>         if self.is_empty():
>             return None
>         val = self.front.data
>         self.front = self.front.next  # remove at front/head in O(1)
>         if self.front is None:
>             self.rear = None
>         return val
>
>
> def is_balanced(expr):
>     pairs = {")": "(", "]": "[", "}": "{"}
>     st = LinkedStack()
>     for ch in expr:
>         if ch in "([{":
>             st.push(ch)
>         elif ch in pairs:
>             if st.is_empty() or st.pop() != pairs[ch]:
>                 return False
>     return st.is_empty()
>
>
> def bfs_order(graph, start):
>     visited = {start}
>     q = deque([start])  # stdlib FIFO queue
>     order = []
>     while q:
>         u = q.popleft()
>         order.append(u)
>         for v in graph[u]:
>             if v not in visited:
>                 visited.add(v)
>                 q.append(v)
>     return order
>
>
> st = LinkedStack()
> for v in [1, 2, 3, 4]:
>     st.push(v)
> pops = []
> while not st.is_empty():
>     pops.append(st.pop())
> print("LIFO stack pops:", pops)
>
> q = LinkedQueue()
> for v in [1, 2, 3, 4]:
>     q.enqueue(v)
> deqs = []
> while not q.is_empty():
>     deqs.append(q.dequeue())
> print("FIFO queue dequeues:", deqs)
>
> print("Balanced '{[()]}':", is_balanced("{[()]}"))
> print("Balanced '([)]':", is_balanced("([)]"))
>
> graph = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"], "D": [], "E": [], "F": []}
> print("BFS from A:", bfs_order(graph, "A"))
> # LIFO stack pops: [4, 3, 2, 1]
> # FIFO queue dequeues: [1, 2, 3, 4]
> # Balanced '{[()]}': True
> # Balanced '([)]': False
> # BFS from A: ['A', 'B', 'C', 'D', 'E', 'F']
> ```

## Common misconceptions and important distinctions

- **LIFO vs. FIFO.** A stack inserts and removes at the **same** end (`top`, Last In First Out), whereas a queue inserts at the **rear** and removes at the **front** (First In First Out) (S3–S4, S9–S10).
- **Keeping a `tail` pointer does NOT make tail-popping $O(1)$ in a singly linked list.** Pushing at the tail becomes $O(1)$ with a `tail` pointer, but popping at the tail still needs the `(tail - 1)` node, forcing an $O(n)$ traversal from the head (S7).
- **Do not reach for a doubly linked list when a singly linked list already works in $O(1)$.** Both stack (head-only) and queue (`front = head`, `rear = tail`) achieve $O(1)$ insertion and removal on a singly linked list; adding `prev` pointers is unnecessary overhead ("not the answer" / "overkill") (S7, S14).
- **Free-function reference parameters vs. `struct` methods.** Free functions need `Node* &pStack` or `Node* &qQFront, Node* &qQRear` so pointer changes persist in the caller, whereas member functions inside `struct Stack` / `struct Queue` directly mutate `this->pStack` or `this->qQFront, this->qQRear` (S5, S8, S11–S12).
- **Forgetting `qQRear = nullptr` when dequeuing the final node.** If `qQFront` becomes `nullptr` after `dequeue` and `qQRear` is not reset to `nullptr`, `qQRear` points to deleted memory and the next `enqueue` will fail.
- **Declaring two pointers on one line in C++.** `Node* qQFront, *qQRear;` (S11) declares two pointers, whereas `Node* qQFront, Node* qQRear;` (S12) is a syntax typo; placing each pointer on its own line (`Node* qQFront = nullptr;` and `Node* qQRear = nullptr;`) is both valid and unambiguous.

## Summary

- A **stack** is a **LIFO** abstraction with `push(x)` and `pop()` acting only at the `top` (S3–S4).
- Implemented on a singly linked list (`Node* pStack`), `push` is **insert at head** and `pop` is **remove at head**, both $O(1)$; operating at the tail would force an $O(n)$ traversal to `(tail - 1)` on every `pop`, and a doubly linked list is not needed (S5–S7).
- A **queue** is a **FIFO** abstraction with `enqueue(x)` at the `rear` and `dequeue()` at the `front` (S9–S10).
- Implemented on a singly linked list with `qQFront` and `qQRear`, `enqueue` adds at the **tail (`qQRear`)** and `dequeue` removes at the **head (`qQFront`)** in $O(1)$ time without needing backward traversal or a doubly linked list (S11–S14).
- Grouping the pointer(s) and operations into `struct Stack` and `struct Queue` provides clean **data abstraction** (S8, S12), while array-based stacks and circular ring queues offer a bounded, cache-friendly alternative when capacity is known in advance.

## Review questions

1. Given an initially empty stack, what values are printed if we execute `push(1)`, `push(2)`, `pop()`, `push(3)`, `push(4)`, `pop()`, `pop()`, `pop()`?
2. Given an initially empty queue, what values are printed if we execute `enqueue(1)`, `enqueue(2)`, `dequeue()`, `enqueue(3)`, `enqueue(4)`, `dequeue()`, `dequeue()`, `dequeue()`?
3. Why does Slide 5 declare `void push(Node* &pStack, int x);` with a reference `&` on `pStack`, while `bool isEmpty(Node* pStack);` omits `&`?
4. Suppose you keep both a `head` pointer and a `tail` pointer on a singly linked list and try to implement a stack by pushing and popping at `tail`. Which operation is $O(1)$ and which is $O(n)$, and why?
5. Why is using a doubly linked list described as "not the answer" for a stack (S7) and "overkill" for a queue (S14)?
6. In `struct Queue`, why should `enqueue` add at `qQRear` (tail) and `dequeue` remove at `qQFront` (head) rather than the reverse (`front = tail`, `rear = head`)?
7. What bug occurs in a linked-list queue if `dequeue` removes the **only** node in the queue without updating `qQRear`?
8. Why does a simple array-based queue use modulo wrap-around `(idx + 1) % CAP` instead of shifting elements left on every `dequeue`?

> [!question]- Short answers
> 1. `2, 4, 3, 1` (LIFO: `push(1), push(2)` then `pop()` yields `2`; `push(3), push(4)` then three `pop()` calls yield `4, 3, 1`) (S3–S4).
> 2. `1, 2, 3, 4` (FIFO: every `dequeue()` removes the oldest element currently waiting in the queue) (S9–S10).
> 3. `push` changes which node `pStack` points to in the caller, so it needs `Node*&`; `isEmpty` only reads whether `pStack == nullptr`, so pass-by-value is sufficient (S5).
> 4. `push` at `tail` is $O(1)$ because `tail` gives direct access to the last node; `pop` at `tail` is $O(n)$ because a singly linked list cannot step backward from `tail` to `(tail - 1)` without traversing from `head` (S7).
> 5. Because a singly linked list already achieves $O(1)$ `push`/`pop` at the head for a stack and $O(1)$ `enqueue` at the tail + `dequeue` at the head for a queue, so storing and maintaining `prev` pointers wastes memory and work (S7, S14).
> 6. Enqueuing at either end is $O(1)$, but dequeuing at the tail would require traversing to `(last - 1)` in $O(n)$ time; dequeuing at the head is $O(1)$ (S13–S14).
> 7. `qQFront` becomes `nullptr`, while `qQRear` remains dangling on the deleted node; the next `enqueue` will either write through a freed pointer or leave `qQFront` disconnected.
> 8. Shifting remaining elements left on `dequeue` costs $O(n)$ per removal, whereas circular wrap-around keeps both `enqueue` and `dequeue` at $O(1)$ without wasting vacated front slots.

## References

- Lecture slides: `CS160_Week9.pdf` (*Week 9: Stack & Queue*, slides 1–14), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapters on dynamic memory allocation and abstract data types (stacks/queues).
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapters on pointers, linked lists, stacks, and queues.

Previous: [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Lecture 8]] · Course: [[Courses/CS160/index|CS160]]
