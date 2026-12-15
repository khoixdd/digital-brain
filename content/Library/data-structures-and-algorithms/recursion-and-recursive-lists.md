---
title: "Lecture 2 — Recursion and Recursive Linked Lists"
note_id: data-structures-and-algorithms-recursion-and-recursive-lists
lang: en
type: article
description: "How the call stack executes self-referential functions, when recursion beats or loses to loops, and how recursive pointers manipulate singly linked lists."
subject: data-structures-and-algorithms
order: 2
tags: ["data-structures", "algorithms", "recursion", "linked-lists", "call-stack"]
sources:
  - "dbtien — Data Structures: Recursion & Recursive Linked Lists (local lecture, slides 1–32)"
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
> **Theory** — Grounded in the local lecture deck on recursion (`S1–S32`, where `S1` is the title slide). Slide 8 in the deck embeds its C++ snippet as an image; that snippet is transcribed verbatim in Section 1.2.
> **Practice** — Section 4 adapts the lecture's input-reversal, Towers of Hanoi, and recursive linked-list exercises into a deterministic C++17 program compiled and verified with AddressSanitizer and UndefinedBehaviorSanitizer.
> **Reading order** — Lecture 2 follows [[Library/data-structures-and-algorithms/table-adt-and-hashing|Table ADT and Hashing]] and bridges array/linked-list mechanics from [[Library/programming-and-algorithms/linked-lists-and-invariants|Linked Lists and Invariants]] and [[Library/programming-and-algorithms/stacks-and-queues|Stacks and Queues]] into tree-structured data in Lecture 3.
> **Scope** — Covers all topics from `S1–S32` (nature of recursion, call-stack frames, factorial, Towers of Hanoi, recursive binary search, permutations, recursive linked-list operations, and the birthday-party subset selection problem). Explanations of time/space recurrences, tail-call behavior, and the pointer-reconnection fix on `S30` are clearly marked as supplementary analysis. Author review is pending.

## Why this lecture matters

Suppose a program must read an unknown number of non-zero integers from the keyboard until the user types `0`, and then print those integers in **reverse order** without knowing in advance whether the user will enter 3 numbers or 3,000 (`S7–S9`). With only basic loops and a fixed-size array, you would have to guess a maximum capacity or build and manage a dynamic list or explicit stack yourself. Yet a six-line recursive function solves the problem without declaring a single array or list node.

How can a function remember thousands of numbers without a visible container? Every active function call leaves a **stack frame** on the program's **call stack**. Understanding what goes onto that stack—and when putting work on the stack is elegant versus wasteful—is essential before you design algorithms on trees and graphs.

**Roadmap**

1. Understand self-reference, stopping conditions, stack frames, and the `strange()` input-reversal trace (`S3–S16`).
2. Analyze classical recursive patterns: factorial, Towers of Hanoi ($2^n - 1$ moves), recursive binary search ($O(\log_2 N)$), and permutations (`S15–S18`).
3. Trace recursive operations on singly linked lists—forward/reverse display, append by reference vs. return value, node deletion (including `S30`'s pointer-reconnection bug), counting, and full cleanup—plus the birthday-party subset-choice problem (`S19–S32`).
4. Run and verify a complete leak-free C++17 program covering stack reversal, Hanoi, and recursive linked lists.

**Prerequisites** — [[Library/programming-and-algorithms/linked-lists-and-invariants|Linked Lists and Invariants]] · [[Library/programming-and-algorithms/stacks-and-queues|Stacks and Queues]] · [[Library/data-structures-and-algorithms/table-adt-and-hashing|Table ADT and Hashing]] (knowing how pointers link heap nodes and how a LIFO stack pushes and pops frames).

## 1. The nature of recursion and the call stack

*Theory — local lecture, S3–S16*

### 1.1 Self-reference, stopping conditions, and stack overflow

**Recursion** is repetition achieved through self-reference: a function invokes itself directly or indirectly (`S3–S4`). Like a loop, self-invocation repeats forever unless a control structure halts it.

Why not replace every `while` or `for` loop with recursion? The deck highlights efficiency and clarity (`S5–S6`):

- **Iteration** checks a loop condition and jumps back inside the same function frame.
- **Recursion** checks a stopping condition *and* pushes a new **stack frame** onto the program stack on every call, jumping to the function body and later popping that frame when returning.

Therefore, if iteration solves a problem cleanly and maintainably, prefer iteration (`S5–S6`). Recursion pays off when a problem naturally decomposes into smaller identical subproblems—especially when suspended state (like deferred output or multiple branches) would otherwise force you to maintain an explicit stack manually.

Every valid recursive function must satisfy **three requirements** (`S12–S14`):

1. **A stopping control structure** — usually an `if` statement that tests whether a recursive call is still needed.
2. **Reachability of the base state** — every execution path must move toward the stopping state so it is reached on every valid input.
3. **Completion and return discipline** — once the base state is reached, the function finishes its base work and returns the right result; non-`void` callers must actually *use* the returned value (`S14`).

If the base condition is missing, unreachable, or simply requires deeper nesting than system memory allows, the call stack runs out of space and triggers a **stack overflow** (`S16`).

> [!question]- Check yourself — why can a recursive function overflow the stack even when each frame has only one `int`?
> Each call consumes stack memory not only for its local variables and parameters, but also for the saved return address and register/frame bookkeeping. If the base case is never reached (infinite recursion) or the input depth exceeds the OS thread stack limit, pushing frames exhausts the fixed stack region regardless of how small each `int` is (`S11`, `S16`).

### 1.2 Stack frames and tracing `strange()`

When a recursive call executes, the current invocation pauses (`S11`). The runtime saves its **activation record** (stack frame)—the current values of all local variables and the return address (the exact statement after the call where execution must resume)—before starting the inner call. Once the inner call finishes, control jumps back to that saved location and completes the remaining statements.

Slide 8 illustrates this mechanism with the following program (transcribed from the slide image, `S8`):

```cpp
void strange() {
    int t;
    cin >> t;
    if (t != 0) {
        strange();
        cout << t << " ";
    }
}
int main() {
    cout << "Pls input numbers(0-stop)" << endl;
    strange();
    cout << endl;
    return 0;
}
```

Because `cout << t << " ";` sits *after* the recursive call `strange();`, every non-zero input `t` stays trapped inside its own suspended stack frame until the sentinel `0` arrives (`S9`). Suppose the user enters `4 7 2 0`.

```mermaid
flowchart TD
    M["main() calls strange()"] --> F1["Frame 1: t = 4, waits after strange()"]
    F1 -->|"reads 7 != 0"| F2["Frame 2: t = 7, waits after strange()"]
    F2 -->|"reads 2 != 0"| F3["Frame 3: t = 2, waits after strange()"]
    F3 -->|"reads 0 == 0 (base case)"| F4["Frame 4: t = 0, returns immediately"]
    F4 -->|"unwind to Frame 3"| P3["Frame 3 prints 2, returns"]
    P3 -->|"unwind to Frame 2"| P2["Frame 2 prints 7, returns"]
    P2 -->|"unwind to Frame 1"| P1["Frame 1 prints 4, returns to main()"]
```

To read this trace, follow the top four boxes downward during the **winding** phase (each non-zero integer allocates a new frame with its own private `t`). When Frame 4 reads `0`, `t != 0` is false, so it returns without making another call. The bottom three boxes show the **unwinding** phase: frames pop in LIFO (last-in, first-out) order, printing `2 7 4`.

What happens if you swap the two lines inside the `if` block so `cout << t << " ";` runs *before* `strange();` (`S10`)? Then `4` prints immediately before reading `7`, producing `4 7 2`—the function merely echoes the input in order. Because nothing useful happens after the recursive call returns, recursion adds stack overhead for zero benefit, and a plain `while` loop should be used instead (`S10`).

| Question or state | Value / behavior on `4 7 2 0` | Why |
| --- | --- | --- |
| Number of active `strange()` frames at peak | 4 frames (`t=4, 7, 2, 0`) | Frame 4 hits the base case before unwinding begins |
| Output of original `strange()` | `2 7 4 ` | Output happens during LIFO stack unwinding |
| Output if `cout` precedes `strange()` | `4 7 2 ` | Output happens during top-down winding (echo) |
| Input starting with `0` | Prints nothing | First frame hits `t != 0` as false and returns |

> [!question]- Check yourself — what goes wrong if the input stream ends without ever supplying `0`?
> In the original slide snippet `cin >> t;` does not check stream success (`if (!(cin >> t)) return;`). On end-of-file without `0`, `t` stops updating (in C++11+ a failed extraction sets `t` to `0`, which happens to stop, whereas uninitialized pre-failure reads could loop). Always guard stream reads (`if (in >> t && t != 0)`) in production code so EOF acts as a safe stopping condition alongside `0`.

## 2. Classical recursive patterns

*Theory — local lecture, S15, S17–S18*

### 2.1 Factorial and linear recursion

Slide 15 gives the classic linear recursion example:

```cpp
int factorial(int n) {
    if (n < 2)
        return 1;
    else
        return (n * factorial(n - 1));
}
```

Tracing `factorial(4)`:
1. `factorial(4)` suspends to wait for `factorial(3)`.
2. `factorial(3)` suspends to wait for `factorial(2)`.
3. `factorial(2)` suspends to wait for `factorial(1)`.
4. `factorial(1)` hits `n < 2` and returns `1`.
5. Unwinding multiplies on the way back: $2 \times 1 = 2$, then $3 \times 2 = 6$, then $4 \times 6 = 24$.

Comparing with an iterative loop (`S15`): both compute $n!$ in $\Theta(n)$ multiplications, so **iteration is strictly better here**. A `for` loop uses $O(1)$ extra memory and avoids $n$ function-call pushes, whereas `factorial(n)` uses $O(n)$ stack frames because the multiplication `n * ...` still waits after the recursive call returns.

> [!note] Supplementary interpretation — input domain of `if (n < 2)`
> Under the mathematical definition, $0! = 1$ and $1! = 1$, while negative integers have no standard factorial. Writing `if (n < 2) return 1;` handles `0` and `1` cleanly without needing two separate checks, and prevents infinite recursion if someone accidentally passes a negative integer—though a stricter contract might throw or assert `n >= 0`.

### 2.2 Towers of Hanoi: exponential work on a linear stack

The **Towers of Hanoi** puzzle (`S17`) starts with $n$ disks of strictly decreasing size stacked on a source peg `A`, and asks to move the entire tower to destination peg `C` using an auxiliary peg `B`. Only one disk moves at a time, and a larger disk may never sit on top of a smaller disk.

Trying to manage disk sequences iteratively with nested loops gets tangled quickly. Recursively, however, the strategy for $n \ge 1$ is three steps:
1. Move the top $n - 1$ disks from `src` to `spare` (using `dst` as temporary storage).
2. Move the largest disk $n$ directly from `src` to `dst`.
3. Move the $n - 1$ disks from `spare` to `dst` (using `src` as temporary storage).

When $n = 0$, there are zero disks to move, which is the base case. For $n = 3$, the call tree expands as follows:

```mermaid
flowchart TD
    H3["hanoi(3, A->C, spare B)"] --> L2["hanoi(2, A->B, spare C)"]
    H3 --> M4["Move 4: disk 3 A->C"]
    H3 --> R2["hanoi(2, B->C, spare A)"]
    L2 --> L1["hanoi(1, A->C, spare B): Move 1 disk 1 A->C"]
    L2 --> M2["Move 2: disk 2 A->B"]
    L2 --> L1b["hanoi(1, C->B, spare A): Move 3 disk 1 C->B"]
    R2 --> R1["hanoi(1, B->A, spare C): Move 5 disk 1 B->A"]
    R2 --> M6["Move 6: disk 2 B->C"]
    R2 --> R1b["hanoi(1, A->C, spare B): Move 7 disk 1 A->C"]
```

Reading this tree from left to right (an **in-order** traversal: left child, middle move, right child) gives the exact sequence of 7 legal moves.

Let $M(n)$ be the number of disk moves for $n$ disks. Because moving $n$ disks makes two recursive calls of size $n-1$ plus one single-disk move in between:

$$M(0) = 0, \qquad M(n) = 2M(n - 1) + 1 = 2^n - 1$$

Notice a crucial distinction between **time** and **space**:
- **Time complexity** is $\Theta(2^n)$ because every level doubles the total number of moves. For $n=3$, $2^3 - 1 = 7$; for $n=64$, $2^{64} - 1 \approx 1.84 \times 10^{19}$ moves!
- **Space complexity** (call-stack depth) is only $\Theta(n)$. Why isn't the stack exponential? Because the first call `hanoi(n - 1, ...)` completely finishes and pops all its frames *before* the second call `hanoi(n - 1, ...)` is ever invoked. At any moment, only a single root-to-leaf path of length at most $n + 1$ exists on the call stack.

> [!question]- Check yourself — how many moves and how many active stack frames does `hanoi(4, 'A', 'C', 'B')` require?
> **Moves:** $2^4 - 1 = 15$ moves. **Peak stack depth:** at most $4$ non-base frames (`n = 4, 3, 2, 1`, plus `1` brief base call `n = 0`), so $O(n)$ stack space even though $15$ moves occur.

### 2.3 Recursive binary search and permutation generation

**Binary search** (`S17`) locates a `target` inside a **sorted** random-access array `arr[low..high]` by testing the middle element `mid` and discarding half of the remaining range on each comparison.

Two preconditions are mandatory:
1. **Sorted order** — otherwise comparing `target < arr[mid]` gives no guarantee which half could contain `target`.
2. **$O(1)$ random access** — indexing `arr[mid]` must take constant time; running binary search on a singly linked list forces $O(N)$ pointer walks to reach the midpoint, destroying the speedup.

```cpp
int binary_search_rec(const std::vector<int>& arr, int low, int high, int target) {
    if (low > high) {
        return -1;
    }
    int mid = low + (high - low) / 2;
    if (arr[mid] == target) {
        return mid;
    }
    if (target < arr[mid]) {
        return binary_search_rec(arr, low, mid - 1, target);
    }
    return binary_search_rec(arr, mid + 1, high, target);
}
```

Trace on `arr = {3, 8, 12, 19, 25, 31, 44}` ($N = 7$, indices `0..6`):
- **Searching for `19`**: call `(0, 6)` computes `mid = 3`, finds `arr[3] == 19`, returns `3` in 1 step.
- **Searching for `20`**:
  1. `(0, 6)` $\to$ `mid = 3` (`19 < 20`), recurse right `(4, 6)`.
  2. `(4, 6)` $\to$ `mid = 5` (`31 > 20`), recurse left `(4, 4)`.
  3. `(4, 4)` $\to$ `mid = 4` (`25 > 20`), recurse left `(4, 3)`.
  4. `(4, 3)` $\to$ `low > high` (`4 > 3`), hits base case and returns `-1`.

At most one recursive call executes per level and the search interval halves each time, giving recurrence $T(N) = T(N/2) + O(1)$ and time complexity $O(\log_2 N)$ (`S17`).

What about memory? Unoptimized recursion uses $O(\log_2 N)$ stack frames, whereas a `while (low <= high)` loop uses $O(1)$ space. Notice that `binary_search_rec` is **tail-recursive**: the recursive call is the very last operation, and its result is returned directly without extra arithmetic. That makes converting recursive binary search to an iterative loop trivial (`low = mid + 1` or `high = mid - 1`), which is why iterative binary search is preferred in production (`S17`).

Slide 18 also poses **permutation generation**: given $N$, print all permutations of $1 \dots N$ (for $N = 3$: `1 2 3`, `1 3 2`, `2 1 3`, `2 3 1`, `3 1 2`, `3 2 1`). Here recursion shines because each position branches over all unused numbers (choice $N$ for slot 0, $N-1$ for slot 1, and so on—$N!$ leaves total) and **backtracks** upon returning from the recursive call. Writing an arbitrary-$N$ backtracking loop without recursion requires maintaining your own explicit stack of choices.

## 3. Recursive operations on linear linked lists

*Theory — local lecture, S18–S32*

Slides 19–20 emphasize an important pedagogical rule: in production C++, traversing, appending to, or deleting from a linear linked list (LLL) should normally be done **iteratively** so it uses $O(1)$ stack space (`S21`, `S24`, `S29`). Practicing these operations recursively is valuable because a singly linked list is the simplest recursive pointer structure—a node followed by a smaller linked list—preparing you directly for binary trees and recursive search trees.

### 3.1 Forward and reverse display

An empty pointer `pHead == nullptr` represents an empty list (base case: return immediately, `S21`). Compare iterative display (`S22`) with recursive display (`S23`):

```cpp
// Iterative (S22): mutating the local copy pHead does not alter caller's head
void display_iter(Node* pHead) {
    while (pHead) {
        cout << pHead->data->title << endl;
        pHead = pHead->pNext;
    }
}

// Recursive forward (S23): replaces while with if, advancement with call
void display_rec(Node* pHead) {
    if (pHead) {
        cout << pHead->data->title << endl;
        display_rec(pHead->pNext);
    }
}
```

Why is changing `pHead = pHead->pNext;` safe in `display_iter` (`S22`)? Because `pHead` is passed **by value** (`Node* pHead`), so it is a local pointer copy inside `display_iter`; moving it does not move the caller's `head`.

Now answer Slide 18 and Slide 23's challenge: how do you print the list **backwards** recursively? Exactly like `strange()` in Section 1.2, move the output statement **after** the recursive call:

```cpp
void display_backward(Node* pHead) {
    if (pHead) {
        display_backward(pHead->pNext);
        cout << pHead->data->title << endl;
    }
}
```

- In `display_rec`, printing happens *before* the recursive call (a **tail-recursive** shape), producing forward order.
- In `display_backward`, printing waits on the call stack until `pHead->pNext` reaches `nullptr`, then unwinds from the tail node back to the head—printing in reverse without reversing any `pNext` links or allocating an auxiliary array, at the cost of $O(N)$ stack frames. (An iterative version without modifying list links would need an explicit stack or second pass.)

### 3.2 Appending at the tail: pass-by-reference vs. return value

To insert a new node at the end of an LLL recursively, the stopping condition is `!pHead` (`S24`): when we walk off the end of the chain (or start with an empty list), we allocate the new node with `next = nullptr`. Slides 26 and 28 show two contrasting ways to connect that new node back to the list:

```cpp
// Version A (S26): implicit reconnection via pass-by-reference (Node*&)
void append_ref(Node*& pHead, const std::string& title) {
    if (!pHead) {
        pHead = new Node{title, nullptr};
    } else {
        append_ref(pHead->pNext, title);
    }
}

// Version B (S28): explicit reconnection via return value
Node* append_ret(Node* pHead, const std::string& title) {
    if (!pHead) {
        return new Node{title, nullptr};
    }
    pHead->pNext = append_ret(pHead->pNext, title);
    return pHead;
}
```

How does **Version A** (`Node*& pHead`, `S26–S27`) magically wire the predecessor's `pNext`?
- On the top-level call `append_ref(head, "C")`, `pHead` is an **alias** for the caller's variable `head`.
- On each recursive step `append_ref(pHead->pNext, "C")`, the next frame's `pHead` is an **alias** for the previous node's `pNext` pointer field!
- When the base case `!pHead` finally executes `pHead = new Node{...};`, it directly overwrites whichever pointer led to `nullptr`—either the caller's `head` (if the list was empty) or the former tail node's `pNext`.

In **Version B** (`S28`), `pHead` is passed by value, so the base case cannot modify the caller's pointer directly. Instead, it returns the new node's address, and every unwinding frame explicitly writes `pHead->pNext = ...` and returns `pHead`. The caller **must** assign `head = append_ret(head, title);`—forgetting the assignment leaks the new node on an empty list (`S14`, `S28`).

### 3.3 Removing a node, counting, freeing all nodes, and Slide 30's bug

Slide 30 presents a recursive removal attempt and asks two diagnostic questions:

```cpp
// Slide 30 code as shown in lecture (contains a deliberate bug!)
int remove(Node* &pHead, const Video& d) {
    if (!pHead) return 0; //match not found!
    if (strcmp(pHead->data->title, d->title)==0) {
        delete [] pHead->data->title;
        delete pHead->data;
        delete pHead;
        pHead = nullptr;
        return 1;
    }
    return remove(pHead->pNext,d);
}
```

> [!note] Supplementary interpretation — Slide 30 reconnection bug and deletion cases (S30)
> Slide 30 asks: *"Does this reconnect the nodes? How does it handle the special cases of a) empty list, b) deleting the first item, c) deleting elsewhere?"*
>
> **Does it reconnect the nodes?** **No.** Setting `pHead = nullptr;` breaks the list! Because `pHead` is a reference (`Node*&`) to the caller's `head` (at depth 0) or the predecessor's `pNext` (at depth $\ge 1$), assigning `nullptr` truncates the list right after the deleted node and **leaks every node after it** in memory. It only works by coincidence when the deleted node happens to be the very last node (whose `pNext` was already `nullptr`).
>
> **Special cases in the buggy code:**
> - **(a) Empty list:** `!pHead` triggers immediately and safely returns `0`.
> - **(b) Deleting the first item** in `[A, B, C]`: frees `A` and sets caller's `head = nullptr`, losing `B` and `C`!
> - **(c) Deleting a middle item** (`B` in `[A, B, C]`): frees `B` and sets `A->pNext = nullptr`, losing `C`!
>
> *(Note also a minor syntax typo on `S30`: `d` is declared `const Video& d`, so accessing its field should be `d.title`, or `d` should be `const Video*`.)*
>
> **Exact fix:** save `pHead->pNext` *before* calling `delete pHead`, then update the reference `pHead` to that saved successor:
> ```cpp
> Node* next = pHead->pNext;
> delete [] pHead->data->title;
> delete pHead->data;
> delete pHead;
> pHead = next;
> return 1;
> ```
> With `pHead = next;`, case (b) sets caller's `head` to `B`, case (c) sets `A->pNext` to `C`, and deleting the last node sets `pHead` to `nullptr`. Every case preserves the linked-list structural invariants!

Slide 31 wraps up linked-list recursion with three design exercises:

1. **Count nodes recursively:**
   - Base case: `!head` $\to$ `0`.
   - Recursive step: `1 + count_nodes(head->next)`.
2. **Delete all nodes recursively (`remove_all`):**
   - Recurse first (`remove_all(head->next);`), then `delete head; head = nullptr;`.
   - Why delete *after* the recursive call (post-order)? If you wrote `delete head; remove_all(head->next);`, reading `head->next` after `delete head` would be **use-after-free undefined behavior**! (An alternative pre-order recursive delete must first save `Node* next = head->next; delete head; head = nullptr; remove_all(next);`, though post-order or an iterative loop is cleaner.)
3. **Why is recursion NOT proper for `push`, `pop`, `enqueue`, `dequeue` (`S31`)?**
   - Stack and queue operations are specified to run in $O(1)$ time at known endpoints (`top` for a stack; `front` and `rear` for a queue). Using recursion either wraps a constant-time pointer update inside unnecessary stack-frame overhead, or—worse—encourages $O(N)$ traversal to the end of a list instead of maintaining a tail pointer.

> [!question]- Check yourself — in `remove_all`, what happens if you forget `head = nullptr;` after `delete head;`?
> The heap memory is freed, so AddressSanitizer won't report a memory leak, **but** the caller's `head` pointer (and intermediate `next` pointers during unwinding) becomes a **dangling pointer** pointing to freed heap memory. Setting `head = nullptr;` via `Node*&` leaves the caller with a valid empty list.

### 3.4 Decision branching: the birthday-party shopping problem

Slide 32 presents a recursive problem-solving homework task: you are organizing a birthday party with $X$ dollars in your pocket. A supermarket sells $N$ distinct items with prices $p_1, p_2, \dots, p_N$ dollars (no duplicate purchases allowed). You want to **maximize total spending** without exceeding $X$, and print both the selected items and the total cost.

Why does recursion fit naturally here even though greedy sorting fails (for example, with budget $X = 10$ and prices $\{6, 5, 5\}$, picking `6` first leaves 4 dollars unused for total `6`, whereas skipping `6` and picking `5 + 5` hits `10`)?

At each item index $i \in \{1, \dots, N\}$ with remaining budget $r \ge 0$, the decision splits into **two recursive subproblems**:
- **Exclude item $i$:** move to item $i + 1$ with the same remaining budget $r$.
- **Include item $i$** (only if $p_i \le r$): pay $p_i$, record item $i$ in the current candidate selection, and solve from item $i + 1$ with remaining budget $r - p_i$.

Base case: when $i > N$ (no items left) or $r == 0$, compare the accumulated sum against the best sum found so far; if strictly larger, save the current selection as the new best list. Because every item creates up to two branches, the search explores up to $2^N$ subsets while keeping the call-stack depth at $O(N)$—the exact same **binary decision-tree** pattern behind subset-sum and 0–1 knapsack algorithms (and a bridge to memoization/dynamic programming later in algorithms).

## 4. Practice — verified C++17 recursion walkthrough

*Practice source — adapted from local lecture exercises (`S8`, `S17`, `S23`, `S26`, `S30–S31`)*

To verify every pointer mechanic and call-stack trace without interactive keyboard blocking or raw C-string boilerplate, we adapt three lecture tasks into one standalone C++17 program:
- **(a) Stream reversal (`S8`)**: `reverse_until_zero` replaces `std::cin` with a deterministic `std::istringstream("4 7 2 0")` and guards extraction (`if (!(in >> t)) return;`).
- **(b) Towers of Hanoi (`S17`)**: `hanoi(3, 'A', 'C', 'B', moves)` prints each numbered disk move and verifies total moves $= 2^3 - 1 = 7$.
- **(c) Recursive LLL (`S23`, `S26`, `S30–S31`)**: uses `struct Node { std::string title; Node* next; };` to demonstrate `append_recursive` (`Node*&`), `display_forward`, `display_backward`, corrected `remove_first` (testing middle removal `"Stack"`, head removal `"Intro"`, and missing target `"Missing"`), `count_nodes`, and post-order `remove_all`.

Before running, predict: after appending `Intro`, `Stack`, `Tree`, `Graph`, removing `"Stack"` and `"Intro"`, and calling `remove_all`, what will the forward display, backward display, final list, and final count be?

```cpp
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

// (a) Non-interactive equivalent of slide 8's strange():
// Reads non-zero integers until 0 and prints them in reverse order via call stack frames.
void reverse_until_zero(std::istream& in, std::ostream& out) {
    int t = 0;
    if (!(in >> t)) {
        return;
    }
    if (t != 0) {
        reverse_until_zero(in, out);
        out << t << ' ';
    }
}

// (b) Towers of Hanoi: move n disks from src to dst using spare.
void hanoi(int n, char src, char dst, char spare, int& move_count) {
    if (n <= 0) {
        return;
    }
    hanoi(n - 1, src, spare, dst, move_count);
    ++move_count;
    std::cout << "Move " << move_count << ": disk " << n << " from " << src << " to " << dst << '\n';
    hanoi(n - 1, spare, dst, src, move_count);
}

// (c) Recursive singly linked list (LLL) operations
struct Node {
    std::string title;
    Node* next;
};

void display_forward(const Node* head) {
    if (!head) {
        return;
    }
    std::cout << head->title << (head->next ? " -> " : "");
    display_forward(head->next);
}

void display_backward(const Node* head) {
    if (!head) {
        return;
    }
    display_backward(head->next);
    std::cout << head->title << ' ';
}

void append_recursive(Node*& head, const std::string& title) {
    if (!head) {
        head = new Node{title, nullptr};
        return;
    }
    append_recursive(head->next, title);
}

// Corrected slide 30 removal: save successor before deleting head, then reconnect via Node*&.
bool remove_first(Node*& head, const std::string& target) {
    if (!head) {
        return false;
    }
    if (head->title == target) {
        Node* victim = head;
        head = head->next;
        delete victim;
        return true;
    }
    return remove_first(head->next, target);
}

int count_nodes(const Node* head) {
    if (!head) {
        return 0;
    }
    return 1 + count_nodes(head->next);
}

void remove_all(Node*& head) {
    if (!head) {
        return;
    }
    remove_all(head->next);
    delete head;
    head = nullptr;
}

int main() {
    std::cout << "=== (a) Call-stack reversal (input: 4 7 2 0) ===\n";
    std::istringstream input("4 7 2 0");
    reverse_until_zero(input, std::cout);
    std::cout << '\n';

    std::cout << "\n=== (b) Towers of Hanoi (n = 3) ===\n";
    int moves = 0;
    hanoi(3, 'A', 'C', 'B', moves);
    std::cout << "Total moves: " << moves << '\n';

    std::cout << "\n=== (c) Recursive Linked List ===\n";
    Node* head = nullptr;
    append_recursive(head, "Intro");
    append_recursive(head, "Stack");
    append_recursive(head, "Tree");
    append_recursive(head, "Graph");

    std::cout << "Forward (" << count_nodes(head) << " nodes): ";
    display_forward(head);
    std::cout << '\n';

    std::cout << "Backward: ";
    display_backward(head);
    std::cout << '\n';

    std::cout << "Remove \"Stack\": " << (remove_first(head, "Stack") ? "removed" : "not found") << '\n';
    std::cout << "Remove \"Intro\": " << (remove_first(head, "Intro") ? "removed" : "not found") << '\n';
    std::cout << "Remove \"Missing\": " << (remove_first(head, "Missing") ? "removed" : "not found") << '\n';

    std::cout << "After removals (" << count_nodes(head) << " nodes): ";
    display_forward(head);
    std::cout << '\n';

    remove_all(head);
    std::cout << "After remove_all: count = " << count_nodes(head) << '\n';
    return 0;
}
```

Compiled with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`, the binary produced zero compiler warnings, zero memory leaks, and the following exact output:

```text
=== (a) Call-stack reversal (input: 4 7 2 0) ===
2 7 4 

=== (b) Towers of Hanoi (n = 3) ===
Move 1: disk 1 from A to C
Move 2: disk 2 from A to B
Move 3: disk 1 from C to B
Move 4: disk 3 from A to C
Move 5: disk 1 from B to A
Move 6: disk 2 from B to C
Move 7: disk 1 from A to C
Total moves: 7

=== (c) Recursive Linked List ===
Forward (4 nodes): Intro -> Stack -> Tree -> Graph
Backward: Graph Tree Stack Intro 
Remove "Stack": removed
Remove "Intro": removed
Remove "Missing": not found
After removals (2 nodes): Tree -> Graph
After remove_all: count = 0
```

Notice how the observed output matches every hand trace: `2 7 4` unwinds from the stack, Hanoi takes 7 moves, `"Stack"` (middle) and `"Intro"` (head) both reconnect cleanly leaving `Tree -> Graph`, and `remove_all` brings the count back to `0` with zero leaked bytes.

## Common misconceptions and important distinctions

- **Work count vs. peak stack depth** — Towers of Hanoi performs $2^n - 1$ moves (exponential time), yet only holds $O(n)$ frames on the call stack at once because the first `hanoi(n - 1, ...)` subtree finishes before the second starts.
- **Tail position vs. post-call work** — Putting `cout` *before* the recursive call (`display_rec`) processes values top-down; putting `cout` *after* the recursive call (`strange`, `display_backward`) uses the call stack to reverse the order. Only the tail-recursive form converts trivially into a $O(1)$-space loop without an auxiliary stack.
- **`Node*` vs. `Node*&` in recursive list modifiers** — Passing `Node* pHead` by value cannot rewire the caller's `head` or a predecessor's `next` unless the caller explicitly captures the returned pointer (`pHead->next = append_ret(...)`). Passing `Node*&` aliases the link directly.
- **Setting `pHead = nullptr` on deletion (`S30`)** — Zeroing `pHead` instead of `pHead = victim->next;` destroys the chain after the deleted node and leaks all trailing nodes.
- **Binary search preconditions** — $O(\log_2 N)$ recursive binary search requires *both* sorted order and $O(1)$ random access. Applying the same midpoint logic to a singly linked list degrades time to $O(N)$.
- **Recursion on $O(1)$ ADT operations (`S31`)** — `push`, `pop`, `enqueue`, and `dequeue` should never be implemented by recursing down a list; maintaining head/tail pointers keeps them $O(1)$ in time and space.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| What prevents infinite recursion? | A reachable base case (`if`) + progress toward it + returning/using results (`S14`) | Every recursive function |
| Why does `strange()` reverse input without an array? | Post-call `cout` executes during LIFO stack unwinding (`S8–S11`) | Any non-tail work performed after recursion |
| When should iteration replace recursion? | When a simple loop works without manual stack management (`S5–S6`, `S15`) | `factorial`, forward list display, binary search |
| Why is Hanoi $O(2^n)$ time but $O(n)$ space? | Two subcalls run sequentially, never sharing frames concurrently (`S17`) | Multi-branch recursion executed depth-first |
| How does recursive LLL removal preserve links? | Save `victim = head`, advance `head = head->next` via `Node*&`, then `delete victim` (`S30`) | Empty, head, middle, and tail deletion |
| How should a linked list be freed recursively? | Free `head->next` first (post-order), then `delete head; head = nullptr;` (`S31`) | Recursive destructor / full cleanup |

## Key terms

| Term | Meaning |
| --- | --- |
| **Recursion** | Repetition where a function calls itself on a smaller or simpler subproblem (`S3`) |
| **Base case (stopping condition)** | A non-recursive branch (typically an `if` guard) that terminates the call chain (`S12–S14`) |
| **Call stack** | LIFO runtime memory region holding active function calls |
| **Stack frame (activation record)** | Per-call storage holding local variables, parameters, and return location (`S11`) |
| **Stack overflow** | Runtime crash caused when nested calls exceed available call-stack memory (`S16`) |
| **Tail recursion** | A recursive call that is the final action of the function, enabling $O(1)$-space iteration |
| **Pass-by-reference pointer (`Node*&`)** | A pointer alias allowing a recursive step to rewire the caller's `head` or predecessor's `next` (`S26`) |
| **Backtracking** | Exploring recursive branches and undoing/restoring state upon return (permutations, subset choice, `S18`, `S32`) |

## Review questions

1. State the three mandatory requirements every useful recursive function must satisfy (`S14`).
2. Compare iteration and recursion in terms of stack operations when printing numbers in input order vs. reverse order (`S6`, `S8–S10`).
3. Trace `strange()` (`S8`) on the input `9 -3 5 0`. How many frames exist on the call stack at peak, and what is printed?
4. In `factorial(4)` (`S15`), in what order do the multiplications actually occur, and why is this function not tail-recursive?
5. Why does Towers of Hanoi for $n = 5$ require $31$ moves yet use only $O(5)$ stack space?
6. Trace `binary_search_rec` on `{2, 5, 9, 14, 21, 30}` for `target = 21` and `target = 10`, listing `(low, high, mid)` at each call.
7. Find the bug in Slide 30's `remove` function when called on `["A", "B", "C"]` to delete `"B"`. What happens to `"C"` in memory, and what two-line change fixes it?
8. In `remove_all`, why is `delete head; remove_all(head->next);` invalid C++ even if it happens to appear to work in a debugger?
9. Why is recursion unsuitable for `push`, `pop`, `enqueue`, and `dequeue` (`S31`), yet well-suited for printing all permutations of $1 \dots N$ (`S18`)?
10. Apply the birthday-party recursive model (`S32`) to budget $X = 8$ and prices `{5, 4, 4}`. Which greedy choice fails, and how does include/exclude recursion find the optimal purchase?

> [!question]- Supplementary — suggested answers
> 1. (1) A control structure (`if`) that stops further recursion at a certain state; (2) that stopping state must be reachable on every execution; (3) once reached, the function must complete its base work and return (and callers must use) the returned value (`S14`).
> 2. Printing in input order needs no deferred state: a loop simply reads and prints in $O(1)$ space without pushing stack frames. Printing in reverse order needs LIFO storage; `strange()` uses the call stack's stack frames to hold suspended `t` values until `0` arrives (`S6–S10`).
> 3. Four frames exist at peak: `t=9`, `t=-3`, `t=5`, and `t=0` (base case, which returns without recursing). Unwinding prints `5 -3 9 `.
> 4. Multiplications happen during unwinding: `2 * 1 = 2`, `3 * 2 = 6`, `4 * 6 = 24`. It is not tail-recursive because `n * ...` must wait until `factorial(n - 1)` returns.
> 5. Moves satisfy $2^5 - 1 = 31$, but the first `hanoi(n - 1, ...)` subtree completely unwinds before the second `hanoi(n - 1, ...)` begins, so at most 5 active disk frames (plus the `n=0` base call) coexist on the stack.
> 6. For `target = 21`: `(0, 5, mid=2 -> 9 < 21)` $\to$ `(3, 5, mid=4 -> 21 == 21)`, returns `4`. For `target = 10`: `(0, 5, mid=2 -> 9 < 10)` $\to$ `(3, 5, mid=4 -> 21 > 10)` $\to$ `(3, 3, mid=3 -> 14 > 10)` $\to$ `(3, 2)` base case `low > high`, returns `-1`.
> 7. `pHead = nullptr;` overwrites `"A"`'s `next` pointer with `nullptr` instead of `"C"`, severing `"C"` from the list and leaking `"C"`'s heap memory. Fix: save `Node* next = pHead->pNext;` before `delete pHead;`, then assign `pHead = next;`.
> 8. `delete head;` destroys the `Node` object and ends its lifetime; immediately evaluating `head->next` afterward is a **use-after-free** (undefined behavior). Always recurse on `head->next` *before* deleting `head` (or save `next` in a local pointer before `delete head`).
> 9. `push`/`pop`/`enqueue`/`dequeue` must modify only a known endpoint in $O(1)$ time and $O(1)$ space; recursion adds $O(N)$ traversal or pointless frame pushes. Permutation generation branches across $N!$ choices and needs backtracking over choices at every depth, which the call stack handles naturally.
> 10. Picking the largest affordable item `5` first leaves $8 - 5 = 3$, which cannot buy either `4`, giving total `5`. Include/exclude recursion explores skipping `5` and choosing both `4`s, achieving `4 + 4 = 8` (exact budget match).

## References

- dbtien, *Data Structures: Recursion & Recursive Linked Lists*, local lecture, slides 1–32.

[[Library/data-structures-and-algorithms/table-adt-and-hashing|Previous · Lecture 1 — Table ADT and Hashing]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/trees-and-binary-search-trees|Next · Lecture 3 — Trees and Binary Search Trees]]
