---
title: "Topic 4 — Arrays and Indexed Data"
note_id: cs160-topic-4
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T4"
order: 104
sources:
  - "CS160_Topic4_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapter 4 (Compound Types); Walter Savitch, Absolute C++, 6th ed., Chapter 5 (Arrays)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, arrays, binary-search, memory-layout, cpp, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic4_Updated.pdf` (slides 1–43). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 8) add explanations, invariant proofs, worked solutions, memory diagrams, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Topic 3]]: loop invariants, termination, and repeated computation.

## Overview

In the CS160 syllabus (§5), Topics 5–6 cover **character strings and arrays** (`Arrays of elements`); matching `CS160_Topic4_Updated.pdf` to this unit in the updated modern C++ slide series is inferred from the deck title (*Arrays and indexed data*). Topic 4 frames every array operation at two levels (S1):

- **Core:** process a fixed-size collection correctly using safe indexing, clear specifications, and disciplined loop bounds.
- **Explore:** prove loop invariants and bounds, and investigate contiguous memory layout and cache locality.

Following the opening case study on lower-bound binary search (S3–S4), the lecture agenda covers five stages (S5): arrays and indices (S6–S11); traversal and Lab 1 (S12–S15); linear search, shifting, compaction, and Lab 2 (S16–S25); memory layout, locality, debugging, capacity, and aliasing (S26–S38); and testing, a contest-scoreboard mini-project, peer review, and the exit ticket (S39–S43).

**Learning objectives.** After this lecture you should be able to (S2):

- declare and initialize a fixed-size C++ array, distinguishing zero-filled elements from uninitialized storage;
- trace reads and writes at valid indices $[0, n)$ and explain why out-of-range access causes undefined behavior;
- write and prove invariants for traversal, sum, maximum, linear search, lower-bound binary search, insertion/deletion shifting, and in-place compaction loops;
- distinguish logical `size` from physical `capacity` and enforce preconditions at boundaries;
- explain contiguous 1D and row-major 2D memory layout, array-to-pointer decay in `sizeof` and function parameters, pointer aliasing, and traversal locality;
- design a boundary test matrix and verify array code with AddressSanitizer.

## 1. Opening case study: lower-bound binary search under duplicates

Before introducing basic syntax, the deck opens with a motivating invariant problem (S3–S4): finding the **first occurrence** of a target in a sorted array that may contain duplicates.

- Given sorted input `[2, 4, 4, 4, 9]` and `target = 4`, a standard binary search that stops immediately on `a[mid] == target` may return *any* index holding `4` (S3).
- Instead, we search for the **first index whose value is at least `target`** (the **lower bound**) (S3):

```cpp
int lo = 0, hi = n;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
}
```

Why does this work? Slide 4 states the loop invariant via **discarded regions** (S4):

$$
0 \le \text{lo} \le \text{hi} \le n
$$

- Every index strictly below `lo` (`0 .. lo - 1`) holds a value $< \text{target}$ (S4).
- Every index at or above `hi` (`hi .. n - 1`) holds a value $\ge \text{target}$ (S4).
- Only the half-open interval $[\text{lo}, \text{hi})$ remains undecided (S4).
- When the loop terminates with $\text{lo} = \text{hi}$, the undecided region is empty, so `lo` is the exact lower bound (S4).

> [!note] Supplementary — Visualizing the discarded regions $[\text{lo}, \text{hi})$
> Using a half-open interval $[\text{lo}, \text{hi})$ splits the array `[0, n)` into three disjoint zones at the start of every iteration:
>
> ```mermaid
> flowchart LR
>     L["0 .. lo-1: all values < target"] --> M["lo .. hi-1: undecided [lo, hi)"]
>     M --> R["hi .. n-1: all values >= target"]
> ```
>
> Setting `hi = n` initially makes the right discarded region `[n, n)` empty, while `lo = 0` makes the left discarded region `[0, 0)` empty. Even if every element is smaller than `target`, `lo` can legitimately reach `n` (meaning "past the end").

> [!example]- Supplementary — Worked trace, preservation proof, and why `lo = mid` fails (S3–S4)
> **1. Trace on `a = [2, 4, 4, 4, 9]`, `n = 5`, `target = 4`:**
>
> | Iteration | `lo` | `hi` | `mid = lo + (hi - lo) / 2` | `a[mid]` | Branch taken | New `[lo, hi)` |
> | --- | --- | --- | --- | --- | --- | --- |
> | 1 | `0` | `5` | `2` | `4` | `a[2] >= 4` $\implies$ `hi = 2` | `[0, 2)` |
> | 2 | `0` | `2` | `1` | `4` | `a[1] >= 4` $\implies$ `hi = 1` | `[0, 1)` |
> | 3 | `0` | `1` | `0` | `2` | `a[0] < 4` $\implies$ `lo = 1` | `[1, 1)` |
>
> Loop stops because `lo == hi == 1`. Index `1` is the first `4`.
>
> **2. Why `hi = mid` preserves a match & proof of preservation:**
> Because `lo < hi`, integer division gives $\text{lo} \le \text{mid} < \text{hi}$.
> - If `a[mid] < target`, then by sortedness every index $j \le \text{mid}$ satisfies `a[j] <= a[mid] < target`. Setting `lo = mid + 1` keeps all elements below `lo` strictly $< \text{target}$, and strictly shrinks `hi - lo`.
> - If `a[mid] >= target`, then `mid` itself (and by sortedness every $j \ge \text{mid}$) holds a value $\ge \text{target}$. Setting `hi = mid` never discards `mid` — it moves `mid` into the known $\ge \text{target}$ suffix while strictly shrinking `hi - lo` (since `mid < hi`). Thus the first match, if one exists, stays at or below `hi`, and when `lo == hi`, `lo` is the smallest index with `a[lo] >= target` (or `n` if none exists).
>
> **3. Counterexample when `lo = mid` replaces `lo = mid + 1`:**
> Suppose `a = [2, 4]`, `n = 2`, `target = 4`. Initially `lo = 0, hi = 2`, `mid = 1`, `a[1] = 4 >= 4` $\implies$ `hi = 1`. Next `lo = 0, hi = 1`, `mid = 0 + (1 - 0)/2 = 0`, `a[0] = 2 < 4`. With `lo = mid`, `lo` stays `0`, so `[lo, hi)` remains `[0, 1)` forever — an **infinite loop**!

## 2. Arrays and safe indexing

### 2.1 Collecting values and array declarations

When a program must retain a sequence of values — such as 100 scores — individual scalar variables do not scale; we need one indexed structure where every element has the **same type** (S6). A **fixed array** has a size chosen at compile time (S6):

```cpp
int score[5]{82, 91, 76, 95, 88};
```

In C++, the size is **part of an array's type** (for example, `int[4]` and `int[5]` are distinct types) (S7). Brace initialization `{...}` sets any omitted trailing elements to zero, whereas an uninitialized local `int` array holds indeterminate values and must not be read (S7):

```cpp
int a[4]{3, 7};  // 3, 7, 0, 0
int b[4]{};      // four zeros
int c[4];        // elements uninitialized
```

> [!example]- Supplementary — Answers to S6–S7 prompts
> - **Order matters (S6):** time-series sensor readings, daily temperatures, ranked contest scores, or undo history — swapping two elements changes the meaning of the data.
> - **Predicting `a`, `b`, and unsafe reads of `c` (S7):** `a` holds `{3, 7, 0, 0}`; `b` holds `{0, 0, 0, 0}`; for local `c` inside a function, reading *any* of `c[0]`, `c[1]`, `c[2]`, or `c[3]` before writing to it causes undefined behavior.

### 2.2 Zero-based indexing and tracing writes

A size-$n$ array has valid indices **$0$ through $n - 1$**; the last valid index is $n - 1$, **not** $n$ (S8). Crucially, an index expresses a **position**, not a memory safety guarantee (S8):

```cpp
int a[4]{10, 20, 30, 40};
std::cout << a[0] << " " << a[3];   // prints: 10 40
```

Writing to `a[i]` modifies only that single element while all other elements retain their values; therefore, trace the **entire array** after each assignment statement (S9):

```cpp
int a[3]{2, 4, 6};
a[1] = a[0] + a[2];
a[0] = a[1] - 1;
```

> [!example]- Supplementary — Trace of S8 and S9
> - **S8 layout:** index `0` $\to 10$, index `1` $\to 20$, index `2` $\to 30$, index `3` $\to 40$; output is `10 40`.
> - **S9 state-by-state trace:**
>   1. After `int a[3]{2, 4, 6};`: `[2, 4, 6]`
>   2. After `a[1] = a[0] + a[2];` ($2 + 6 = 8$): `[2, 8, 6]`
>   3. After `a[0] = a[1] - 1;` ($8 - 1 = 7$): `[7, 8, 6]`

### 2.3 Out-of-range access and loop boundaries

C++ built-in arrays do **not** check indices automatically (S10). An invalid read or write — such as `a[3]` or `a[-1]` on `int a[3]{1, 2, 3};` — produces **undefined behavior** (S10):

- Because undefined behavior can silently overwrite adjacent stack memory or appear to "work" on one machine, **a successful run cannot establish that an access was safe** (S10).

To traverse $n$ populated elements safely, visit the half-open index range $[0, n)$ using `< n` as the exclusive upper bound, and always verify that $n$ does not exceed the allocated capacity (S11):

```cpp
for (int i = 0; i < n; ++i)
    std::cout << a[i] << " ";
```

> [!note] Supplementary — Why an invalid access can corrupt another variable and why $n = 0$ is safe (S10–S11)
> - **S10:** On the stack, local variables often sit in memory immediately before or after an array. Writing `a[3] = 99` on `int a[3]` writes one `int` past the end of `a`, which can overwrite an adjacent variable (even `n` or a loop counter!). Even if a test run happens not to crash, another compiler flag, optimization level, or input can fail catastrophically.
> - **S11:** When `n == 0`, `0 < 0` is immediately `false`, so the loop executes $0$ times and never accesses `a[0]`. When `n == 1`, it prints `a[0]`. When `n == capacity`, it visits `0, 1, ..., capacity - 1` and stops before `capacity`.

## 3. Array traversal, invariants, and Lab 1

### 3.1 Lab 1: score statistics and test plan

Lab 1 asks students to read $n \in [0, 100]$ and then read $n$ scores into a fixed array (S12):

- **Core:** print the sum and average when $n > 0$ (S12).
- **Explore:** reject scores outside $[0, 100]$, guard the sum (e.g. against invalid input or overflow), and explicitly specify what happens when $n = 0$ (S12).

Before writing code, design a **test plan** covering every boundary (S13):

| Test case | Purpose | Expected behavior |
| --- | --- | --- |
| $n = 0$ | Empty input boundary | Must **not** divide by zero (S13) |
| $n = 1$ | Single-element boundary | Average equals the single score (S13) |
| $n = 100$ | Full capacity boundary | Exercises the final valid index `99` (S13) |
| $n = 101$ | Beyond capacity | Must be rejected **before** storing values (S13) |

> [!tip] Supplementary — Avoiding integer division in the average
> If `sum` and `n` are both `int`, writing `sum / n` performs truncating integer division. Compute `static_cast<double>(sum) / n` (only after checking `n > 0`) so that scores like `80` and `81` yield `80.5` rather than `80`.

### 3.2 Sum invariant and maximum on non-empty arrays

To verify that an accumulation loop is correct, state its **loop invariant** (S14):

```cpp
int sum = 0;
for (int i = 0; i < n; ++i) sum += a[i];
```

- **Initialization:** before iteration $0$, `sum` is the empty sum $0$, which equals the sum of $a[0 \dots -1]$ (S14).
- **Maintenance:** before iteration $i$, `sum` equals $a[0] + \dots + a[i - 1]$; after adding `a[i]`, the invariant holds for $i + 1$ (S14).
- **Termination:** when the loop terminates at $i = n$, `sum` equals $a[0] + \dots + a[n - 1]$ (S14).

When finding the **maximum** of $n > 0$ elements, **do not initialize `best = 0`** if elements can be negative (S15). Instead, initialize `best` from `a[0]` and scan from index `1`, while deciding separately what $n = 0$ means (S15):

```cpp
int best = a[0];
for (int i = 1; i < n; ++i)
    if (a[i] > best) best = a[i];
```

> [!example]- Supplementary — Counterexample to `best = 0` (S15)
> Suppose $n = 3$ and `a = {-12, -5, -9}`. Initializing `best = 0` produces `0` as the "maximum", even though `0` is not in the array and the true maximum is `-5`. Initializing `best = a[0]` (`-12`) fixes this immediately for any non-empty array ($n > 0$). For $n = 0$, the maximum is undefined, so report an empty-collection message or return a `bool` success flag.

## 4. Linear search, shifting, compaction, and Lab 2

### 4.1 Linear search and duplicate contracts

A **linear search** inspects items sequentially until it finds a match, returning the **first** matching index or `-1` if absent (S16):

```cpp
int pos = -1;
for (int i = 0; i < n; ++i)
    if (a[i] == target) { pos = i; break; }
```

When duplicates may appear, "first" is part of the function's contract (S16). Slide 17 proves this contract via a **search invariant** (S17):

- Before iteration $i$, no element in `a[0..i-1]` equals `target` (S17).
- Therefore, if `a[i] == target`, index $i$ is guaranteed to be the **first** match, justifying `break` (S17).
- If the loop ends at $i = n$ without breaking, no element in `a[0..n-1]` matches, so `pos` stays `-1` (S17).

Duplicates also show why a vague goal like "find an element" is underspecified: it can mean **first** index, **last** index, **all** indices, or **count** of occurrences (S18). Each specification requires a different loop state and stopping condition, so agree on the exact result before choosing whether to `break` (S18).

> [!example]- Supplementary — Counting occurrences and collecting all indices (S18)
> - **Count occurrences:** scan all $n$ elements with no `break`, incrementing `count` whenever `a[i] == target`.
> - **Collect all indices within a fixed output capacity `out_cap`:**
>   ```cpp
>   int out_count = 0;
>   for (int i = 0; i < n && out_count < out_cap; ++i) {
>       if (a[i] == target) {
>           out_idx[out_count++] = i;
>       }
>   }
>   ```
>   Notice we must guard against overflowing `out_idx` when `out_cap < n`!

### 4.2 Insertion and deletion by shifting

To **insert** `value` at index `pos` into a fixed array of logical size `n` and physical `capacity`, require $0 \le \text{pos} \le n$ and $n < \text{capacity}$, shift elements right starting from the end down toward `pos`, write `a[pos] = value`, and increment `n` (S19):

```cpp
for (int i = n; i > pos; --i)
    a[i] = a[i - 1];
a[pos] = value;
++n;
```

To **delete** (erase) the element at `pos`, require $0 \le \text{pos} < n$, copy each later element one slot left from low index to high index, and decrement `n` after shifting (S20):

```cpp
for (int i = pos; i + 1 < n; ++i)
    a[i] = a[i + 1];
--n;
```

Why does shift direction matter (S21)?

- **Right shift (insertion) from low to high** overwrites data *before* copying it (S21).
- **Left shift (deletion) from low to high** reads `a[i + 1]` before `a[i + 1]` is overwritten in the next iteration, so low-to-high is safe for deletion (S21).
- Always trace **values**, not just index arithmetic (S21).

> [!example]- Supplementary — Step-by-step shift traces (S19–S21)
> 1. **Insertion trace (S19):** `[10, 20, 30, _]` (`n = 3`, `capacity = 4`), `pos = 1`, `value = 15`:
>    - `i = 3`: `a[3] = a[2]` (`30`) $\to$ `[10, 20, 30, 30]`
>    - `i = 2`: `a[2] = a[1]` (`20`) $\to$ `[10, 20, 20, 30]`
>    - Loop stops (`i == 1 == pos`). Write `a[1] = 15`, `++n` $\to$ `[10, 15, 20, 30]`, `n = 4`.
> 2. **Upward right-shift failure (S21):** Start with `int a[4]{1, 2, 3, 0};` (`n = 3`), trying to shift indices `1..2` right to make room at `pos = 1` with an upward loop `for (int i = pos + 1; i <= n; ++i) a[i] = a[i - 1];`:
>    - `i = 2`: `a[2] = a[1]` $\to$ `[1, 2, 2, 0]` (`3` is destroyed!)
>    - `i = 3`: `a[3] = a[2]` $\to$ `[1, 2, 2, 2]` — the value `3` was lost completely.
> 3. **Deletion trace (S20):** On `[10, 15, 20, 30]` (`n = 4`):
>    - Deleting the first element (`pos = 0`): copies `a[1]`, `a[2]`, `a[3]` left $\to$ `[15, 20, 30, 30]`, `--n` gives logical array `[15, 20, 30]` (`n = 3`).
>    - Deleting the final element (`pos = n - 1 = 2`): `i + 1 < n` (`2 + 1 < 3`) is `false`, so $0$ shifts occur; `--n` yields `[15, 20]` (`n = 2`). Note that the physical slot `a[2]` still holds `30`, which is outside the logical range `[0, n)`.

### 4.3 Stable removal (compaction) with one forward scan

Suppose we want to remove **every zero** from `[0, 5, 0, 7, 7, 0]` (`n = 6`) while preserving the relative order of all non-zero values (S22). Can a read index `r` and a write index `w` safely share the same array? Yes, with a single forward pass (S22):

```cpp
int w = 0;
for (int r = 0; r < n; ++r) {
    if (a[r] != 0) a[w++] = a[r];
}
n = w;
```

Slide 23 proves why `r` and `w` never collide destructively by introducing a **ghost array** $A$ representing the original input (S23):

$$
0 \le w \le r \le n
$$

Before reading `a[r]` in each iteration (S23):

1. $0 \le w \le r \le n$.
2. The compacted prefix `a[0, w)` equals $A[0, r)$ with every zero removed (S23).
3. The unread suffix `a[r, n)` still equals the original $A[r, n)$ (S23).
4. Because each write writes to index $w \le r$ (and then increments both $w$ and $r$ at the end of the step), **no unread position $\ge r$ is ever overwritten**, preserving all future reads (S23).

> [!example]- Supplementary — Compaction trace and why reversing the read direction breaks it (S22–S23)
> **Trace on `A = [0, 5, 0, 7, 7, 0]`, `n = 6`:**
>
> | Before `r` | `a[r]` | Action | `w` after | Array `a[0..5]` after step |
> | --- | --- | --- | --- | --- |
> | `r=0, w=0` | `0` | skip | `0` | `[0, 5, 0, 7, 7, 0]` |
> | `r=1, w=0` | `5` | `a[0] = 5` | `1` | `[5, 5, 0, 7, 7, 0]` |
> | `r=2, w=1` | `0` | skip | `1` | `[5, 5, 0, 7, 7, 0]` |
> | `r=3, w=1` | `7` | `a[1] = 7` | `2` | `[5, 7, 0, 7, 7, 0]` |
> | `r=4, w=2` | `7` | `a[2] = 7` | `3` | `[5, 7, 7, 7, 7, 0]` |
> | `r=5, w=3` | `0` | skip | `3` | `[5, 7, 7, 7, 7, 0]` |
>
> After `n = w`, the logical array `a[0, 3)` is `[5, 7, 7]`.
> **Why reversing the read direction breaks this version (S23):** If `r` scanned backward from `n - 1` down to `0` while `w` started at `0` (or moved toward `0`), then `w` would quickly cross `r` and overwrite unread elements in `[0, r]`, and writing non-zeros encountered from right to left would also **reverse** the relative order of surviving elements.

### 4.4 Lab 2: ordered scores and boundary review

Lab 2 combines capacity discipline with insertion and deletion (S24):

- Start with $n$ valid scores in a fixed array.
- **Core:** insert a score at a requested position, then erase one position, printing the logical array `[0, n)` after each operation (S24).
- **Explore:** prove capacity and index preconditions ($0 \le \text{pos} \le n$ and $n < \text{capacity}$ for insert; $0 \le \text{pos} < n$ for erase) (S24).

Required boundary review checklist (S25):

- test insertion at `pos = 0` and `pos = n` (including `n = 0`);
- test deletion from a single-element array (`n = 1`);
- reject insertion into a full array (`n == capacity`);
- reject any negative or out-of-range position (`pos < 0`, `pos > n` for insert, `pos >= n` for erase) (S25).

## 5. Memory layout, pointer relationship, and locality

### 5.1 Contiguous storage and pointer arithmetic

Built-in C++ array elements occupy **adjacent (contiguous) storage locations** in memory (S26):

```cpp
int a[3]{5, 6, 7};
std::cout << &a[0] << " " << &a[1];
```

Advancing an `int*` by $1$ points to the next `int` element in memory; the address gap in bytes equals `sizeof(int)` (typically 4 bytes on modern 32/64-bit platforms) (S26). Rather than guessing concrete hexadecimal addresses, sketch addresses symbolically as $B, B + S, B + 2S$, where $B = \text{address of } a[0]$ and $S = \text{sizeof}(\text{int})$ (S26).

For a valid index $i$, the indexing expression `a[i]` designates `*(a + i)` (S27):

```cpp
int a[3]{5, 6, 7};
std::cout << a[1] << " " << *(a + 1);   // prints: 6 6
```

This equivalence explains how the byte offset $B + i \cdot S$ is computed, but it **does not make invalid $i$ safe** — pointer arithmetic beyond one-past-the-end (or dereferencing one-past-the-end `a + n`) is still undefined behavior (S27). Moreover, an array object and a pointer are **distinct types** (S27).

> [!note] Supplementary — Symbolic 1D memory diagram (S26–S27)
> Let $B = \texttt{\&a[0]}$ and $S = \texttt{sizeof(int)}$ (e.g., 4 bytes):
>
> | Element | Value | Symbolic address | Offset expression |
> | --- | --- | --- | --- |
> | `a[0]` | `5` | $B$ | `*(a + 0)` |
> | `a[1]` | `6` | $B + S$ | `*(a + 1)` |
> | `a[2]` | `7` | $B + 2S$ | `*(a + 2)` |
>
> One-past-the-end address `&a[3]` (`a + 3`, at $B + 3S$) may be formed as a pointer boundary, **never** dereferenced.

### 5.2 `sizeof` and array decay

In the scope where `a` is defined as an array, `sizeof(a)` returns the byte size of **every element combined**, so `sizeof(a) / sizeof(a[0])` yields the array's element count (S28):

```cpp
int a[5]{};
std::cout << sizeof(a) / sizeof(a[0]);   // prints: 5
```

However, when an array is passed to a function parameter such as `void f(int a[])`, the array parameter **adjusts (decays) to a pointer** `int*` (S28). Inside `f`, `sizeof(a)` evaluates to `sizeof(int*)` (typically 8 bytes on 64-bit systems, regardless of the caller's array length), so `sizeof(a) / sizeof(a[0])` **fails** as a length computation (S28). Always **pass the logical size explicitly** when a function needs it (S28).

### 5.3 Two-dimensional arrays and pointer types

A built-in 2D array in C++ is an **array of rows** (S29):

```cpp
int m[2][3]{{1, 2, 3}, {4, 5, 6}};
std::cout << m[1][2];   // prints: 6
```

In contiguous **row-major** storage, the **rightmost index varies fastest**: row 0 (`1, 2, 3`) is stored first, immediately followed by row 1 (`4, 5, 6`) (S29). Both dimensions affect the type (and all dimensions after the first must appear in function parameter types, e.g. `int m[][3]`) (S29).

Slide 30 highlights a subtle distinction between `m` and `&m` (S30):

```cpp
int m[2][3]{};
auto p = m;
auto q = &m;
std::cout << sizeof(*p) / sizeof(int)
          << " " << sizeof(*q) / sizeof(int);
```

- `m` decays to a **pointer to one row**: `int (*)[3]`, so `*p` is one row of `3` integers, and `p + 1` skips **1 row (3 `int`s)** (S30).
- `&m` has type **pointer to the entire $2 \times 3$ matrix**: `int (*)[2][3]`, so `*q` is the whole matrix of `6` integers, and `q + 1` skips **6 `int`s** (S30).
- Both `p` and `q` hold the same starting numeric address, yet they have different types and different pointer-arithmetic strides; the output is `3 6` (S30).

### 5.4 Traversal order, spatial locality, and benchmarking

Compare two ways to sum an `n x m` matrix (S31):

```cpp
for (int i = 0; i < rows; ++i)
    for (int j = 0; j < cols; ++j)
        sum += m[i][j];
```

- **Row-first traversal** (`i` outer, `j` inner) accesses elements sequentially in memory order: for a $2 \times 3$ array, it visits `m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2]` (S31).
- **Column-first traversal** (`j` outer, `i` inner) visits `m[0][0], m[1][0], m[0][1], m[1][1], m[0][2], m[1][2]`, jumping across entire rows at every step (S31).
- Both perform the exact same $n \times m$ additions, yet exhibit very different **CPU cache behavior** (spatial locality) on large matrices (S31).

When running a **performance experiment** comparing the two orders (S32):

- test on a **large** matrix (bigger than CPU L1/L2 cache);
- compile both variants with the **same compiler settings**;
- repeat measurements and keep the computed sum observable (e.g. print it or store it in `volatile`) so the optimizer does not eliminate the loop (S32).

> [!note] Supplementary — Why row-first wins in cache and two benchmark confounders (S31–S32)
> - **Cache lines:** CPUs load memory in contiguous blocks (typically 64 bytes, holding 16 `int`s). Row-first traversal uses every `int` already brought into the cache line; column-first traversal with large `cols` can suffer a cache miss on nearly every access.
> - **Two common confounders (S32):** (1) **Dead-code elimination** under `-O2` if `sum` is never printed; (2) **Cache warming / cold start** (the first run pays page-fault and cold-cache costs unless warmed up) or background OS scheduling noise.

## 6. Debugging, capacity discipline, and aliasing

### 6.1 AddressSanitizer and standard C++ array bounds

**AddressSanitizer (ASan)** is a runtime tool that catches many out-of-bounds reads and writes immediately (S33):

```bash
g++ -std=c++20 -g -O1 \
  -fsanitize=address -fno-omit-frame-pointer \
  main.cpp -o main
```

However, ASan only checks **executed paths** for the inputs actually tested — it cannot prove a program bug-free across untested inputs, so invariant reasoning and boundary tests remain essential (S33).

In **standard C++**, built-in array bounds must be **compile-time constants** (S34):

```cpp
int a[100]{};
// int b[n]; // not standard C++ if n is runtime
```

Writing `int b[n];` with a runtime variable `n` is a non-standard compiler extension (variable-length array, VLA) in some modes (S34). For now, allocate a fixed upper-bound array; runtime-sized dynamic storage is covered in Topic 6 (S34).

### 6.2 Logical size vs. capacity and Bug Court

Always separate **capacity** (the physical number of allocated slots) from **size** (the logical number of elements currently in use) (S35):

```cpp
int a[100]{};
int size = 0;
constexpr int capacity = 100;
```

Every insertion must preserve $0 \le \text{size} \le \text{capacity}$, and printing must iterate only over `[0, size)`, because printing all 100 slots mixes trailing placeholder zeros or garbage with real data (S35).

**Bug Court: input count (S36).** Spot the bug in:

```cpp
#include <iostream>
int a[100], n;
std::cin >> n;
for (int i = 0; i < n; ++i) std::cin >> a[i];
```

> [!example]- Supplementary — Bug Court verdict (S36)
> The program reads `n` without checking `0 <= n && n <= 100` (and without checking whether `std::cin >> n` succeeded).
> - **Counterexample:** `n = 150` writes out of bounds into `a[100] .. a[149]` (buffer overflow / undefined behavior). Even `n = -3` skips the loop silently instead of reporting invalid input.
> - **Fix:** `if (!(std::cin >> n) || n < 0 || n > 100) { /* reject */ }`.

### 6.3 Aliasing and why arrays are not pointers

Two pointers can refer to the **same array element**, creating an **alias** (S37):

```cpp
int a[2]{1, 2};
int* p = &a[0];
int* q = p;
*q = 9;
std::cout << a[0];   // prints: 9
```

Writing through `*q` modifies the underlying object `a[0]` seen through both `a[0]` and `*p`; when tracing pointer code, track memory objects and pointer aliases separately (S37).

Finally, remember that an **array and a pointer differ** fundamentally (S38):

- an array object has a **fixed extent as part of its type** (`int[3]`) and occupies a fixed block of storage;
- a pointer variable stores an address and can later be reassigned to point elsewhere;
- **assignment to an array name is not allowed** (S38):

```cpp
int a[3]{};
int b[3]{};
// a = b; // invalid array assignment
```

Writing `a = b;` attempts to overwrite the array object `a` as a whole (or rebind an array name, which is not a modifiable pointer variable), which C++ forbids; copying elements requires an explicit loop (or `std::copy` / `std::array`) (S38).

## 7. Testing, mini-project, and review

### 7.1 Test matrix, contest scoreboard, and peer review

Slide 39 organizes systematic array tests along three axes (S39):

- **Length:** `0`, `1`, `capacity`, and beyond `capacity` (S39).
- **Position:** first (`0`), middle, last (`n - 1` or `n`), and invalid (`-1`, `n`, `n + 1`) (S39).
- **Values:** duplicates, negatives (if domain allows), and boundary values (e.g. `0` and `100` for scores) (S39).

**Mini-project: contest scoreboard (S40).** Combine every Topic 4 skill in one program:

- read a bounded list of scores (`0 <= size <= capacity`);
- find the highest score and **all tied positions**;
- insert a late score at a requested position if capacity permits;
- display the logical list `[0, size)` and summary (S40).

**Peer review protocol (S41).** In pairs, the reviewer states the loop invariant in plain language, the author states valid indices and capacity constraints, and together they identify one boundary test case the implementation must pass (S41).

### 7.2 Exit ticket and preparation for Topic 5

Check understanding against the four exit-ticket questions (S42):

1. What are the valid indices for an array of size $n$?
2. Why does insertion shift from high index to low?
3. What does `sizeof(a)` lose in a function parameter?
4. Give a test that exposes a capacity bug.

> [!example]- Supplementary — Worked exit-ticket answers (S42)
> 1. `0` through `n - 1` (the half-open range `[0, n)`), assuming $n > 0$ (no valid indices exist when $n = 0$).
> 2. Because shifting right from low index to high would overwrite elements before they are copied to their new positions; shifting from `n` down toward `pos + 1` always moves an element into an already-vacated slot.
> 3. An array parameter `int a[]` decays to `int*`, so `sizeof(a)` returns the byte size of a pointer (`sizeof(int*)`) rather than the byte size of the entire array (`n * sizeof(int)`).
> 4. Attempt to insert a new element when `size == capacity` (or input `n = capacity + 1` on startup) and verify the program rejects the operation instead of writing past `a[capacity - 1]`.

**Preparation for Topic 5 (S43).** Next topic covers **strings and functions**: turning array-style loops into reusable, testable functions and handling text input lines that contain spaces or missing fields (S43).

## 8. Supplementary — verified C++ and Python simulations

The C++ program below implements the contest-scoreboard mini-project (S40) together with safe `insert_at` and `erase_at` operations (S19–S20), compiled and verified with `g++ -std=c++17`:

```cpp
#include <iostream>

int main() {
    constexpr int capacity = 6;
    int scores[capacity]{82, 95, 76, 95, 88};
    int size = 5;

    int best = scores[0];
    for (int i = 1; i < size; ++i) {
        if (scores[i] > best) best = scores[i];
    }
    std::cout << "highest=" << best << " tied_indices:";
    for (int i = 0; i < size; ++i) {
        if (scores[i] == best) std::cout << " " << i;
    }
    std::cout << "\n";

    int pos = 2, late_score = 95;
    if (size < capacity && pos >= 0 && pos <= size) {
        for (int i = size; i > pos; --i) scores[i] = scores[i - 1];
        scores[pos] = late_score;
        ++size;
    }
    std::cout << "after insert (" << size << " items):";
    for (int i = 0; i < size; ++i) std::cout << " " << scores[i];
    std::cout << "\n";
    return 0;
}
```

Output observed when compiled and run:

```text
highest=95 tied_indices: 1 3
after insert (6 items): 82 95 95 76 95 88
```

The runnable Python script below traces **lower-bound** (S3–S4) and **upper-bound** binary search under duplicates, along with **insertion right-shift** (S19), **deletion left-shift** (S20), and **in-place compaction** (S22–S23):

```python
def trace_lower_bound(a, target):
    lo, hi = 0, len(a)
    steps = []
    while lo < hi:
        mid = lo + (hi - lo) // 2
        steps.append((lo, hi, mid, a[mid]))
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo, steps


def trace_upper_bound(a, target):
    lo, hi = 0, len(a)
    steps = []
    while lo < hi:
        mid = lo + (hi - lo) // 2
        steps.append((lo, hi, mid, a[mid]))
        if a[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return lo, steps


def insert_shift(arr, n, cap, pos, val):
    assert 0 <= pos <= n and n < cap
    buf = list(arr)
    for i in range(n, pos, -1):
        buf[i] = buf[i - 1]
    buf[pos] = val
    return buf, n + 1


def erase_shift(arr, n, pos):
    assert 0 <= pos < n
    buf = list(arr)
    for i in range(pos, n - 1):
        buf[i] = buf[i + 1]
    return buf, n - 1


def compact_nonzero(arr, n):
    buf = list(arr)
    w = 0
    for r in range(n):
        if buf[r] != 0:
            buf[w] = buf[r]
            w += 1
    return buf[:w], w


arr = [2, 4, 4, 4, 9]
lb, lb_steps = trace_lower_bound(arr, 4)
ub, ub_steps = trace_upper_bound(arr, 4)
print("lb(4):", lb, "steps:", lb_steps)
print("ub(4):", ub, "steps:", ub_steps, "count(4):", ub - lb)
print("lb(5):", trace_lower_bound(arr, 5)[0], "lb(10):", trace_lower_bound(arr, 10)[0])

buf, n = [10, 20, 30, 0, 0], 3
buf, n = insert_shift(buf, n, 5, 1, 15)
print("insert(1,15):", buf[:n], "n=", n)
buf, n = erase_shift(buf, n, 0)
print("erase(0):", buf[:n], "n=", n)
comp, cn = compact_nonzero([0, 5, 0, 7, 7, 0], 6)
print("compact:", comp, "n=", cn)
# lb(4): 1 steps: [(0, 5, 2, 4), (0, 2, 1, 4), (0, 1, 0, 2)]
# ub(4): 4 steps: [(0, 5, 2, 4), (3, 5, 4, 9), (3, 4, 3, 4)] count(4): 3
# lb(5): 4 lb(10): 5
# insert(1,15): [10, 15, 20, 30] n= 4
# erase(0): [15, 20, 30] n= 3
# compact: [5, 7, 7] n= 3
```

## Common misconceptions and important distinctions

- **"It compiled and printed the right answer, so my array access is safe."** Built-in C++ arrays perform no bounds checking; out-of-range access is undefined behavior and can silently appear to work in one run while corrupting variables in another (S10).
- **"Last valid index is `n`."** A size-$n$ array has indices $0 \dots n - 1$; index $n$ is one-past-the-end and cannot be read or written (S8, S11).
- **"Initialize `best = 0` to find the maximum."** If all array elements are negative, `best = 0` returns a bogus `0` not present in the array; always start from `a[0]` when $n > 0$ (S15).
- **"`sizeof(a) / sizeof(a[0])` always gives the array length."** That works only in the array's defining scope; inside `f(int a[])`, `a` has decayed to `int*`, so `sizeof(a)` returns the pointer size (S28).
- **"`int a[n]` with runtime `n` is standard C++."** Runtime-sized built-in arrays (VLAs) are a non-standard compiler extension; standard C++ requires a compile-time constant bound for built-in arrays (S34).
- **"Arrays and pointers are the same thing."** An array has a fixed extent as part of its type and cannot be assigned with `a = b`; a pointer stores an address and can be reassigned (S27, S38).
- **"Row-first vs. column-first only differs in syntax."** Both perform $n \times m$ additions, but row-first follows contiguous row-major storage and exploits CPU cache spatial locality (S29, S31).

## Summary

- **Lower-bound binary search** maintains the half-open undecided region $[\text{lo}, \text{hi})$ with $a[0 \dots \text{lo}-1] < \text{target}$ and $a[\text{hi} \dots n-1] \ge \text{target}$, converging at $\text{lo} = \text{hi}$ to the first index $\ge \text{target}$ (S3–S4).
- **Fixed-size arrays** store homogeneous elements contiguously, index from $0$ to $n - 1$, zero-fill omitted elements under brace initialization, and leave uninitialized locals dangerous to read (S6–S10).
- **Logical `size` vs. physical `capacity`** requires maintaining $0 \le \text{size} \le \text{capacity}$ and validating input counts and positions before indexing (S11–S13, S35–S36).
- **Traversal & mutation invariants:** sum and search invariants justify accumulation and early `break` (S14–S18); insertion shifts right from `n` down to `pos + 1`, deletion shifts left from `pos` up to `n - 2` (S19–S21); and single-pass compaction keeps `w <= r` so unread elements remain intact (S22–S23).
- **Memory, pointers, and locality:** `a[i]` designates `*(a + i)` (S27), array parameters decay to pointers (`sizeof` loses extent) (S28), 2D arrays are row-major arrays of rows where `m` (`int (*)[C]`) and `&m` (`int (*)[R][C]`) have different strides (S29–S30), row-first traversal maximizes spatial locality (S31–S32), and ASan complements — but never replaces — boundary reasoning (S33, S39).

## Review questions

1. In the lower-bound binary search (`lo = 0, hi = n`), what do the two discarded regions `0..lo-1` and `hi..n-1` guarantee, and why does `lo = mid` risk an infinite loop?
2. Given `int a[4]{3, 7}; int b[4]{}; int c[4];` inside `main()`, what values are in `a`, `b`, and `c`?
3. Why is `int best = 0;` wrong for finding the maximum score, and how should $n = 0$ be handled?
4. Why does insertion at `pos` shift elements from `n` down to `pos + 1`, whereas deletion at `pos` shifts from `pos` up to `n - 2`?
5. In the single-pass compaction loop (`for (int r = 0; r < n; ++r) if (a[r] != 0) a[w++] = a[r];`), what invariant guarantees that writing to `a[w]` never corrupts an unread element?
6. Why does `sizeof(a) / sizeof(a[0])` fail inside `void print(int a[])`?
7. For `int m[2][3]{}; auto p = m; auto q = &m;`, what does `sizeof(*p) / sizeof(int)` vs. `sizeof(*q) / sizeof(int)` print, and how many `int`s does `p + 1` vs. `q + 1` skip?
8. Why does row-first traversal outperform column-first traversal on a large 2D array even though both execute $n \times m$ additions?
9. What bug exists in `int a[100], n; std::cin >> n; for (int i = 0; i < n; ++i) std::cin >> a[i];`, and why is `int b[n];` non-standard in C++?
10. If `int a[2]{1, 2}; int* p = &a[0]; int* q = p; *q = 9;`, what does `a[0]` become and why is `a = b` invalid for two arrays `a` and `b`?

> [!question]- Short answers
> 1. Every index $< \text{lo}$ is $< \text{target}$ and every index $\ge \text{hi}$ is $\ge \text{target}$. When `hi == lo + 1`, `mid == lo`, so `lo = mid` leaves `[lo, hi)` unchanged forever if `a[mid] < target`.
> 2. `a` is `{3, 7, 0, 0}`; `b` is `{0, 0, 0, 0}`; `c` has four uninitialized elements (reading them is undefined behavior).
> 3. If all elements are negative, `0` is larger than every element in the array; start at `best = a[0]` for $n > 0$ and handle $n = 0$ separately as an empty case.
> 4. Right-shifting from low to high overwrites elements before they are copied; shifting downward moves into already-copied/free slots. Left-shifting from low to high reads `a[i + 1]` before overwriting it.
> 5. $0 \le w \le r \le n$ and `a[r, n)` still equals the original input $A[r, n)$; writing only to $w \le r$ leaves all unread indices $\ge r$ untouched.
> 6. Because array parameters adjust (decay) to pointers (`int*`), so `sizeof(a)` returns the size of a pointer instead of the size of the whole array.
> 7. It prints `3 6`: `p` points to one row of `3` `int`s (`p + 1` skips 3 `int`s), while `q` points to the entire `2x3` matrix (`q + 1` skips 6 `int`s).
> 8. C++ stores 2D arrays in row-major order, so row-first traversal accesses contiguous memory and hits CPU cache lines sequentially, whereas column-first strides across rows.
> 9. Missing validation that `std::cin >> n` succeeded and `0 <= n <= 100` (e.g., `n = 150` overflows `a`). `int b[n]` with runtime `n` is a non-standard VLA compiler extension; standard C++ built-in array bounds must be compile-time constants.
> 10. `a[0]` becomes `9` because `p` and `q` alias `&a[0]`. `a = b` is invalid because an array is a fixed-extent object, not a reassignable pointer variable.

## References

- Lecture slides: `CS160_Topic4_Updated.pdf` (slides 1–43, private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — Chapter 4, "Compound Types" (arrays and pointers; textbook listed in syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chapter 5, "Arrays" (textbook listed in syllabus §7).

Previous: [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Topic 3]] · Course: [[Courses/CS160/index|CS160]]
