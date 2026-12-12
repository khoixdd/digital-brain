---
title: Lecture 9 — Stack and Queue
note_id: programming-and-algorithms-stack-and-queue
lang: en
type: article
order: 90
sources:
  - "Programming: weekly slides 9 (local source) (slides 1–14)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on dynamic memory and abstract data types); Walter Savitch, Absolute C++ (chapters on pointers, linked lists, stacks, and queues)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - stack
  - queue
  - lifo
  - fifo
  - linked-list
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 9 (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17 -fsanitize=address,undefined`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

A linked list lets you insert and remove anywhere. Many problems need **less** freedom, and are clearer with it: the "undo" button only ever takes back the **last** action; a printer prints documents in the order they **arrived**. These two disciplines have names: a **stack** (last in, first out) and a **queue** (first in, first out). This lecture defines them and builds both on top of the singly linked list you already know, choosing at which end each operation should happen so that every operation is quick.

The lecture in two parts:

1. the stack: LIFO, push and pop, built with a singly linked list (S3–S8);
2. the queue: FIFO, enqueue and dequeue, built with front and rear pointers (S9–S14).

**Before you start:** [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] (singly linked lists, inserting at the beginning) and [[Library/programming-and-algorithms/linked-lists-doubly-and-circular|Lecture 8]].

## 1. The stack

### 1.1 LIFO: last in, first out

One common use of a list is to represent a **stack** (S3). A stack lets you add and remove data at **only one end**, called the **top** (S3). You **push** data onto the top and **pop** data off the top, so the last item pushed is the first popped: **Last In, First Out (LIFO)** (S3).

Main operations (S4):

- `push(x)`: add element x **on top** of the stack;
- `pop()`: **get and remove** the top element.

```text
   push(4) ↓   ↑ pop() → 4
          | 4 |   <- top
          | 3 |
          | 2 |
          | 1 |
          +---+
```

> [!note] Supplementary — Stacks in everyday life
> A stack of plates: you put a clean plate on top and take the top one off. The browser's Back button and the editor's Undo are stacks: they return the **most recent** page or action first.

### 1.2 A stack built from a singly linked list

The stack is just a head pointer (S5):

```cpp
Node* pStack;
```

with the operations (S5):

```cpp
void push(Node* &pStack, int x);
bool pop(Node* &pStack, int& x);
bool isEmpty(Node* pStack);
```

Notice the signatures: `push` and `pop` change the top, so they take `Node* &pStack`; `pop` returns `bool` (did it succeed?) and gives the value back through the reference `int& x`.

**Push = add at the beginning** of the singly linked list, and **pop = remove at the beginning** (S6). Both are very simple.

**Why not add and remove at the end (tail)?** (S6–S7)

- Pushing at the tail would be as easy and quick as at the head **if** we kept a tail pointer.
- But **popping** at the tail needs the node **before** the tail (the tail − 1 node), so the whole list must be traversed, **with or without** a tail pointer.
- A doubly linked list would fix that, but it is **not the answer**: an extra link in every node for nothing, since the head works perfectly (S7).

> [!example] Supplementary — Push and pop, with a trace
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int val;
>     Node* pNext;
> };
>
> // ---------- stack: push and pop at the head ----------
> void push(Node* &pStack, int x) {
>     Node* p = new Node{x, pStack};     // the new node points to the old top
>     pStack = p;                        // and becomes the top
> }
>
> bool pop(Node* &pStack, int& x) {
>     if (pStack == nullptr) return false;   // empty stack: nothing to pop
>     Node* old = pStack;
>     x = old->val;                      // give the value back through x
>     pStack = old->pNext;
>     delete old;
>     return true;
> }
>
> bool isEmpty(Node* pStack) {
>     return pStack == nullptr;
> }
>
> // ---------- queue: enqueue at the rear, dequeue at the front ----------
> void enqueue(Node* &qQFront, Node* &qQRear, int x) {
>     Node* p = new Node{x, nullptr};
>     if (qQRear == nullptr)             // empty queue: p is both front and rear
>         qQFront = qQRear = p;
>     else {
>         qQRear->pNext = p;
>         qQRear = p;
>     }
> }
>
> bool dequeue(Node* &qQFront, Node* &qQRear, int& x) {
>     if (qQFront == nullptr) return false;
>     Node* old = qQFront;
>     x = old->val;
>     qQFront = old->pNext;
>     if (qQFront == nullptr) qQRear = nullptr;   // the queue became empty
>     delete old;
>     return true;
> }
>
> int main() {
>     Node* pStack = nullptr;
>     for (int x : {1, 2, 3, 4}) push(pStack, x);
>     int x;
>     cout << "stack pops: ";
>     while (pop(pStack, x)) cout << x << " ";
>     cout << "| empty: " << isEmpty(pStack) << endl;
>
>     Node *qQFront = nullptr, *qQRear = nullptr;
>     for (int y : {1, 2, 3, 4}) enqueue(qQFront, qQRear, y);
>     cout << "queue dequeues: ";
>     while (dequeue(qQFront, qQRear, x)) cout << x << " ";
>     cout << endl;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> stack pops: 4 3 2 1 | empty: 1
> queue dequeues: 1 2 3 4 
> ```
>
> The same four values come out of the stack **reversed** (LIFO) and out of the queue **in order** (FIFO). The queue part is explained in section 2.

### 1.3 Data abstraction: a `Stack` type

The slide then groups the head pointer and its operations into one **struct**: a stack **type** (S8). The functions become **member functions**, declared inside the struct and defined outside with `Stack::`:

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

Inside a member function, `pStack` means **this stack's** `pStack`, so it is no longer passed as a parameter. A user writes `s.push(10);` and `s.pop(x);` without knowing that a linked list is inside: that is **data abstraction**.

> [!example]- Supplementary — `Stack` and `Queue` as types (the "your code here" filled in)
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int val;
>     Node* pNext;
> };
>
> struct Stack {
>     Node* pStack = nullptr;
>     void push(int x);
>     bool pop(int& x);
>     bool isEmpty();
> };
>
> void Stack::push(int x) {
>     pStack = new Node{x, pStack};
> }
>
> bool Stack::pop(int& x) {
>     if (pStack == nullptr) return false;
>     Node* old = pStack;
>     x = old->val;
>     pStack = old->pNext;
>     delete old;
>     return true;
> }
>
> bool Stack::isEmpty() {
>     return pStack == nullptr;
> }
>
> struct Queue {
>     Node *qQFront = nullptr, *qQRear = nullptr;   // the slide's "Node* a, Node* b;" does not compile
>     void enqueue(int x);
>     bool dequeue(int& x);
>     bool isEmpty();
> };
>
> void Queue::enqueue(int x) {
>     Node* p = new Node{x, nullptr};
>     if (qQRear == nullptr) qQFront = qQRear = p;
>     else { qQRear->pNext = p; qQRear = p; }
> }
>
> bool Queue::dequeue(int& x) {
>     if (qQFront == nullptr) return false;
>     Node* old = qQFront;
>     x = old->val;
>     qQFront = old->pNext;
>     if (qQFront == nullptr) qQRear = nullptr;
>     delete old;
>     return true;
> }
>
> bool Queue::isEmpty() {
>     return qQFront == nullptr;
> }
>
> int main() {
>     Stack s;
>     Queue q;
>     s.push(10); s.push(20);
>     q.enqueue(10); q.enqueue(20);
>     int x;
>     s.pop(x); cout << "stack top was " << x << endl;
>     q.dequeue(x); cout << "queue front was " << x << endl;
>     s.pop(x); q.dequeue(x);
>     cout << s.isEmpty() << q.isEmpty() << endl;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> stack top was 20
> queue front was 10
> 11
> ```
>
> `= nullptr` after a member gives it a starting value, so a new `Stack` or `Queue` is empty.

## 2. The queue

### 2.1 FIFO: first in, first out

Another common use of a list is a **queue** (S9). A queue adds data at **one end, the rear**, and removes it at **the other end, the front** (S9). You **enqueue** at the rear and **dequeue** at the front, so the first item in is the first out: **First In, First Out (FIFO)** (S9).

Main operations (S10):

- `enqueue(x)`: add x at the **end** of the queue;
- `dequeue()`: **get and remove** the **first** element.

```text
 enqueue(x) →  [ 4 ][ 3 ][ 2 ][ 1 ]  → dequeue() → 1
               rear              front
```

> [!note] Supplementary — Queues in everyday life
> The line at a canteen counter: new people join at the back, the person at the front is served first. Printer jobs and keyboard input are queues.

### 2.2 A queue built from a linked list

The queue keeps **two** pointers (S11):

```cpp
Node* qQFront, *qQRear;
```

```cpp
void enqueue(Node* &qQFront, Node* &qQRear, int x);
bool dequeue(Node* &qQFront, Node* &qQRear, int& x);
bool isEmpty();
```

and, with data abstraction, a `Queue` struct (S12):

```cpp
struct Queue {
    Node* qQFront, *qQRear;
    void enqueue(int x);
    bool dequeue(int& x);
    bool isEmpty();
};
void Queue::enqueue(int x) {
    //your code here
}
```

(The slide writes `Node* qQFront, Node* qQRear;`, which does not compile; inside one declaration the type is written once and each pointer gets its own `*`, as above.)

### 2.3 Which end is the front?

Should the rear point to the first node or the last? Draw both pointer diagrams and see which traverses less (S13). The answer (S14):

- **enqueue at the rear = the tail** (last node);
- **dequeue at the front = the head** (first node).

**Why?** (S14) Adding a node is equally easy at either end, as long as we have a pointer to it. But **removing at the tail** needs the "last − 1" node, so the list must be traversed (a doubly linked list would be overkill). **Removing at the head** is simple and quick. So removals happen at the head, which makes it the front.

> [!example] Supplementary — The two edge cases of a linked queue
> - **Enqueue into an empty queue**: there is no rear node to link from, so the new node becomes **both** the front and the rear.
> - **Dequeue the last node**: the front becomes `nullptr`; the rear must **also** be set to `nullptr`, otherwise it would still point at the deleted node.
>
> Both cases appear in the code of section 1.2. Trace for enqueue 1, 2, 3 then dequeue twice:
>
> | Operation | Queue (front → rear) | `qQFront` | `qQRear` |
> | --- | --- | --- | --- |
> | enqueue 1 | 1 | node 1 | node 1 |
> | enqueue 2 | 1 2 | node 1 | node 2 |
> | enqueue 3 | 1 2 3 | node 1 | node 3 |
> | dequeue → 1 | 2 3 | node 2 | node 3 |
> | dequeue → 2 | 3 | node 3 | node 3 |

> [!question]- Check yourself
> Start with an empty stack and an empty queue. Apply: put 5, put 8, put 2, take one, put 7, take one, take one. What is taken each time, from the stack and from the queue?
>
> **Answer.** Stack (push/pop): pops 2, then 7, then 8; 5 remains. Queue (enqueue/dequeue): dequeues 5, then 8, then 2; 7 remains.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **LIFO vs FIFO**: trace a mixed sequence of push/pop or enqueue/dequeue and write what comes out and what remains.
> - **Which end, and why**: stack push and pop at the **head**; queue enqueue at the **rear (tail)**, dequeue at the **front (head)**; removing at the tail of a singly linked list needs the node before it, hence a traversal.
> - **Write `push`, `pop`, `enqueue`, `dequeue`** with a singly linked list, including the **empty** cases (pop/dequeue on empty returns `false`; enqueue into empty sets both pointers; dequeue of the last node resets the rear).
> - **Why `Node* &` and `int& x`** in the signatures.
> - **Data abstraction**: a struct with member functions defined as `Stack::push`; inside them, the member pointer is used directly.
> - **Everyday examples**: undo, back button (stack); waiting line, printer jobs (queue).

## Common misconceptions and important distinctions

- **"A stack's top is the tail of the list."** It is the head: removing at the tail would need a traversal (S6–S7).
- **"The queue's front is where we add."** We add at the rear and remove at the front (S9, S14).
- **"A doubly linked list is needed to remove at the tail."** We avoid removing at the tail altogether (S7, S14).
- **"After the last dequeue only the front is null."** The rear must be reset too.
- **`Node* a, Node* b;`** is not valid C++; write `Node *a, *b;` (S12).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Stack | add and remove at the top only: LIFO | S3–S4 |
| Stack operations | `push(x)`, `pop()`, `isEmpty()` | S4–S5 |
| Stack with a list | push = insert at head, pop = remove at head | S6 |
| Why not the tail | popping at the tail needs the (tail − 1) node | S7 |
| Data abstraction | `struct Stack { Node* pStack; void push(int); … };` | S8, S12 |
| Queue | add at the rear, remove at the front: FIFO | S9–S10 |
| Queue pointers | `Node *qQFront, *qQRear;` | S11 |
| Which end | enqueue at the tail, dequeue at the head | S13–S14 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **stack** | a list where items are added and removed at one end only |
| **top** | the end of a stack where items are added and removed |
| **push / pop** | add on top / take off the top |
| **LIFO** | last in, first out |
| **queue** | a list where items are added at the rear and removed at the front |
| **front / rear** | the end where items leave / where they join |
| **enqueue / dequeue** | add at the rear / take from the front |
| **FIFO** | first in, first out |
| **data abstraction** | hiding how a type works inside, offering only its operations |
| **member function** | a function declared inside a struct, called as `s.push(x)` |

## Review questions

1. What do LIFO and FIFO mean? Give an everyday example of each.
2. Why are push and pop done at the head of the linked list, not the tail?
3. Write `push` and `pop` for a stack built from a singly linked list.
4. What does `pop` return when the stack is empty, and why does it take `int& x`?
5. At which end does a linked queue enqueue, and at which does it dequeue? Why?
6. What must `enqueue` do when the queue is empty? What must `dequeue` do when it removes the last node?
7. What is wrong with `Node* qQFront, Node* qQRear;`?
8. Trace a stack and a queue for: put 1, put 2, take, put 3, take, take.

> [!question]- Short answers
> 1. LIFO: the last item added leaves first (a stack of plates, Undo). FIFO: the first item added leaves first (a waiting line) (S3, S9).
> 2. Removing at the tail needs the node before the tail, so a traversal, even with a tail pointer (S6–S7).
> 3. `push`: `pStack = new Node{x, pStack};`. `pop`: if empty return false; save the head, copy its value to x, move the head to the next node, delete the old head, return true (S5–S6).
> 4. `false`; `int& x` lets it hand back the popped value while the return value reports success (S5).
> 5. Enqueue at the rear (tail), dequeue at the front (head): removing at the head is quick, removing at the tail needs a traversal (S14).
> 6. Set both front and rear to the new node; set the rear to `nullptr` as well as the front.
> 7. Within one declaration the type is written once: `Node* qQFront, *qQRear;` (S12).
> 8. Stack: takes 2, then 3, then 1. Queue: takes 1, then 2, then 3.

## References

- Lecture slides: `Programming: weekly slides 9 (local source)` (*Week 9: Stack & Queue*, slides 1–14), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on dynamic memory and abstract data types.
- Walter Savitch, *Absolute C++*: chapters on linked lists, stacks and queues.

Previous: [[Library/programming-and-algorithms/text-files-and-robust-input|Topic 8]] · Next: [[Library/programming-and-algorithms/stacks-and-queues|Topic 9]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
