---
title: Topic 4 — Arrays and Indexed Data
note_id: programming-and-algorithms-arrays-and-indexed-data
lang: en
type: article
order: 104
sources:
  - "Programming: topic 4, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapter 4 (Compound Types); Walter Savitch, Absolute C++, 6th ed., Chapter 5 (Arrays)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - arrays
  - binary-search
  - memory-layout
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 4, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] in more depth; read that lecture first.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

Arrays are where many programs go wrong, because C++ does not check indices: an index one past the end silently reads or writes someone else's memory. This topic trains the habits that prevent that: knowing exactly which indices are valid, keeping a **logical size** separate from the **capacity**, shifting elements in the right direction, and stating an invariant for each loop. It ends with how arrays sit in memory.

The learning targets (S2): declare and initialize a fixed-size array; trace reads and writes at valid indices; write traversal, search and shift loops; explain bounds, memory layout and tests. Core: process a collection correctly; Explore: prove bounds and investigate locality (S1).

The topic follows the agenda (S5):

1. arrays and indices (S6–S11);
2. traversal and the first lab (S12–S15);
3. search, shifting and the second lab (S16–S25, S3–S4);
4. memory, locality and debugging (S26–S38);
5. review (S39–S43).

**Before you start:** [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] (arrays) and [[Library/programming-and-algorithms/repeated-computation-and-invariants|Topic 3]] (loop invariants).

## 1. Arrays and indices

### 1.1 Declaring and initializing

An array collects values of **one type** under one name; a fixed array's size is chosen **at compile time** (S6). The size is **part of the array's type** (S7). Brace initialization sets the omitted elements to **zero**; a local array without an initializer holds garbage and **must not be read** (S7):

```cpp
int a[4]{3, 7};    // 3, 7, 0, 0
int b[4]{};        // four zeros
int c[4];          // elements uninitialized
```

### 1.2 Indices start at zero

A size-n array has valid indices **0 through n − 1**; the last index is **not n** (S8). An index is a **position**, not a guarantee of safety (S8).

```cpp
int a[4]{10,20,30,40};
std::cout << a[0] << " " << a[3];   // 10 40
```

A write changes **one** element; trace the whole array after each statement (S9):

```cpp
int a[3]{2,4,6};
a[1] = a[0] + a[2];
a[0] = a[1] - 1;
```

> [!question]- Check yourself (S7, S9)
> - `a` holds 3, 7, 0, 0 and `b` holds 0, 0, 0, 0. **Every** read of `c` before a write is unsafe.
> - Trace: `{2, 4, 6}` → `a[1] = 2 + 6` → `{2, 8, 6}` → `a[0] = 8 − 1` → `{7, 8, 6}`.

### 1.3 Out-of-range access and loop bounds

Built-in arrays **do not check indices**. An invalid read or write (for `int a[3]`, `a[3]` or `a[-1]`) is **undefined behaviour**, and a successful run **proves nothing** (S10): the access may silently change another variable that happens to sit next to the array.

For n elements in use, visit the indices **[0, n)**: write `i < n`, and check that n does not exceed the capacity (S11):

```cpp
for (int i=0; i<n; ++i)
  std::cout << a[i] << " ";
```

With n = 0 the body never runs; with n = 1 it runs once for index 0; at full capacity the last index visited is capacity − 1 (S11).

## 2. Traversal and the first lab

### 2.1 Lab 1: score statistics

Read n in [0, 100], then n scores into an array. Core: print the sum and the average for n > 0. Explore: reject scores outside [0, 100] and guard the sum. **Say what happens when n = 0** (S12). Test plan (S13): n = 0 must not divide by zero; n = 1 gives an obvious average; n = 100 uses the last valid index; **n = 101 must be rejected before storing anything**.

### 2.2 Sum and maximum

**Sum invariant** (S14): before iteration i, `sum` equals `a[0] + … + a[i−1]`; it starts as the empty sum 0; at i == n, `sum` is the total of all n elements.

```cpp
int sum=0;
for (int i=0; i<n; ++i) sum+=a[i];
```

**Maximum** (S15): do **not** start from 0 when all scores may be negative; for n > 0, start from `a[0]` and scan the rest; decide separately what n = 0 means.

```cpp
int best=a[0];
for (int i=1; i<n; ++i)
  if (a[i]>best) best=a[i];
```

> [!question]- Check yourself (S15)
> Counterexample to `best = 0`: the values −5, −2, −9. The true maximum is −2, but `best` stays 0, a value that is not even in the array.

## 3. Search, shifting and the second lab

### 3.1 Linear search

Inspect items until a match; return the **first** matching index, or −1 (S16):

```cpp
int pos=-1;
for (int i=0; i<n; ++i)
  if (a[i]==target) { pos=i; break; }
```

**Invariant** (S17): before iteration i, no element of `a[0..i−1]` equals target. So a match at i is the **first** match, which justifies `break`; if the loop reaches n, there is no match.

With **duplicates**, "find an element" could mean the first, the last, all of them, or how many; agree on the result **before** choosing to `break` (S18). To **count** occurrences, drop the `break` and increment a counter.

### 3.2 Binary search for the first occurrence (Explore)

For a **sorted** array with duplicates, such as `[2,4,4,4,9]` with target 4, a search that stops on equality may return **any** 4 (S3). This version finds the **first** index whose value is at least target (the "lower bound"):

```cpp
int lo=0, hi=n;
while (lo<hi) {
  int mid=lo+(hi-lo)/2;
  if (a[mid]<target) lo=mid+1;
  else hi=mid;
}
```

**Invariant** (S4): `0 ≤ lo ≤ hi ≤ n`; every index **below lo** holds a value **< target**; every index **at or above hi** holds a value **≥ target**; only `[lo, hi)` is undecided. When `lo == hi`, that position is the answer.

> [!question]- Check yourself (S3–S4)
> **Trace** for `[2,4,4,4,9]`, target 4: (lo, hi, mid) = (0, 5, 2): a[2] = 4 is not < 4 → hi = 2; (0, 2, 1): a[1] = 4 → hi = 1; (0, 1, 0): a[0] = 2 < 4 → lo = 1. Stop at lo = hi = **1**, the first 4.
>
> **Why `hi = mid` keeps a match**: a[mid] ≥ target, so mid itself may be the answer; `hi = mid` keeps it inside the "≥ target" region rather than throwing it away.
>
> **If `lo = mid` replaced `lo = mid + 1`**: with two undecided elements, mid = lo, and when a[mid] < target nothing changes, so the loop **never ends**. `mid = lo + (hi − lo) / 2` is used instead of `(lo + hi) / 2` because the sum can overflow for very large indices.

### 3.3 Inserting and deleting by shifting

**Insert** at index `pos` (requires `0 ≤ pos ≤ n` and `n < capacity`): shift right, **from the end towards pos**, so no value is overwritten before it is copied (S19):

```cpp
for (int i=n; i>pos; --i)
  a[i]=a[i-1];
a[pos]=value; ++n;
```

**Delete** at index `pos` (requires `0 ≤ pos < n`): copy later values one slot **left**, then decrease the logical size (S20):

```cpp
for (int i=pos; i+1<n; ++i)
  a[i]=a[i+1];
--n;
```

**Direction matters** (S21): a right shift going **upwards** (low to high) overwrites data before copying it; a left shift going upwards is safe.

> [!question]- Check yourself (S19–S21)
> - **Insert 15 at pos 1 in `[10,20,30]`**: i = 3: a[3] = 30; i = 2: a[2] = 20; then a[1] = 15 → `[10,15,20,30]`, n = 4.
> - **Delete the first element of `[10,15,20,30]`**: `[15,20,30]`, n = 3. **Delete the last**: the loop does nothing; n becomes 3 and the old last value is simply ignored.
> - **Upward right shift fails**: in `{1,2,3,0}`, making room at index 1 with `for (i = 1; i < 3; ++i) a[i+1] = a[i];` copies 2 into a[2], then that 2 into a[3]: `{1,2,2,2}`. The 3 is lost.

### 3.4 Removing values in one pass (Explore)

Remove every zero while keeping the order of the others (S22):

```cpp
int w=0;
for (int r=0; r<n; ++r) {
  if (a[r]!=0) a[w++]=a[r];
}
n=w;
```

`r` **reads**, `w` **writes** the next kept value. **Invariant** (S23): `0 ≤ w ≤ r ≤ n`; `a[0, w)` is the original `A[0, r)` with every zero removed; the unread part `a[r, n)` is still unchanged. Each write goes to w ≤ r, so it never destroys a value still to be read.

> [!question]- Check yourself (S22–S23)
> For `[0,5,0,7,7,0]`: the array becomes `[5,7,7,7,7,0]` and n = 3, so the logical list is `5 7 7`. **Reading backwards** would break it: writes at the front could then overwrite values not yet read.

### 3.5 Lab 2: ordered scores

Insert a score at a requested position, then erase one position; print the logical array after each operation; prove the capacity and index preconditions (S24). Review cases (S25): insert at position 0 and at n; delete from a one-element array; **reject** an insertion into a full array; **reject** a negative or too-large position.

## 4. Memory, locality and debugging

### 4.1 Contiguous storage and pointer arithmetic

Array elements sit in **adjacent** memory; advancing an `int*` by one moves to the next `int`, `sizeof(int)` bytes later (S26). For a valid i, `a[i]` means `*(a + i)`; that explains the offset but **does not make an invalid i safe** (S27). An array and a pointer are **different types** (S27, S38): an array has a fixed size as part of its type; a pointer stores an address and can later point elsewhere; **assigning to an array name is not allowed** (`a = b;` would try to make the array be somewhere else).

### 4.2 `sizeof` and array decay

In the scope where it is defined, `sizeof a` covers **every element**, so `sizeof(a)/sizeof(a[0])` gives the length (5 for `int a[5]`). But an array **parameter** is adjusted to a **pointer**, so inside `f(int a[])` the same expression computes `sizeof(int*) / sizeof(int)` (2 on a 64-bit machine), not the length. **Pass the size explicitly** (S28).

### 4.3 Two-dimensional arrays

A 2D array is an **array of rows**; the **rightmost index varies fastest** in memory (S29):

```cpp
int m[2][3]{{1,2,3},{4,5,6}};
std::cout << m[1][2];   // 6
```

Memory order: m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2]. **Explore** (S30): `m` converts to a pointer to **one row** (3 ints), while `&m` points to the **whole matrix** (6 ints); so `p + 1` skips a row and `q + 1` skips the whole matrix.

### 4.4 Locality and performance

**Row-first** traversal follows contiguous memory; **column-first** jumps between rows. Both do n × m additions, but row-first is usually faster because it uses the CPU cache well (S31). A fair experiment compares both with the same compiler settings, repeats the measurement and keeps the result used, so the compiler cannot remove the work (S32).

### 4.5 Tools and limits

- **AddressSanitizer** (`-fsanitize=address`) catches many out-of-bounds accesses, but only on the paths that actually run; reasoning and boundary tests remain necessary (S33).
- `int a[n]` with a **run-time** n is not standard C++ (some compilers accept it as an extension); use an upper-bound array for now, and dynamic storage in Topic 6 (S34).
- **Logical size vs capacity** (S35): capacity is the number of slots; size is how many are in use; every operation must keep `0 ≤ size ≤ capacity`. Printing all 100 slots would show values that are not in the list.

> [!question]- Check yourself (S36–S37)
> **Bug court** (S36):
> ```cpp
> int a[100], n;
> std::cin >> n;
> for (int i=0; i<n; ++i) std::cin >> a[i];
> ```
> The missing validation is `0 ≤ n ≤ 100` (and that the read succeeded). Counterexample: **n = 101** writes `a[100]`, outside the array.
>
> **Aliasing** (S37): after `int* p=&a[0]; int* q=p; *q=9;`, `a[0]` is **9**: both pointers name the same element.

## 5. Review

Test matrix for array code (S39): **lengths** 0, 1, capacity and beyond; **positions** first, middle, last and invalid; **values** duplicate, negative if allowed, and boundary values. The mini-project (S40), a contest scoreboard, combines everything: read a bounded list, find the highest score and all tied positions, insert a late score if capacity allows, and display the logical list.

> [!question]- Exit ticket (S42)
> 1. **Valid indices** for size n: 0 to n − 1.
> 2. **Why insertion shifts from high to low**: so each value is copied before its slot is overwritten.
> 3. **What `sizeof(a)` loses in a parameter**: the length; it measures a pointer.
> 4. **A test that exposes a capacity bug**: inserting into a full array, or a count of 101 for capacity 100.

Next: strings and functions (S43).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Initialization results** (`{3, 7}`, `{}`, uninitialized) and **valid indices** (S7–S8).
> - **Trace writes** to an array statement by statement (S9).
> - **Insert / delete by shifting**: the loop direction, the preconditions, and a trace (S19–S21).
> - **Linear search** returning the first index or −1, and its invariant (S16–S17).
> - **Binary search (lower bound)**: trace lo, hi, mid; why `hi = mid` and `lo = mid + 1` (S3–S4).
> - **Compaction** with read/write indices (S22).
> - **`sizeof` in the defining scope vs in a parameter** (S28); **row-major order** of 2D arrays (S29).
> - **Size vs capacity**, and the validation missing in the bug-court code (S35–S36).

## Common misconceptions and important distinctions

- **"The last index is n."** It is n − 1 (S8).
- **"The program ran, so the index was fine."** Out-of-range access is undefined; a run proves nothing (S10).
- **"Start the maximum at 0."** Wrong when all values are negative (S15).
- **"Shift right from low to high."** That overwrites values; go from high to low (S19, S21).
- **"`sizeof(a)/sizeof(a[0])` works everywhere."** Not on an array parameter (S28).
- **"An array is a pointer."** They are different types; you cannot assign to an array (S27, S38).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Declaration | `int a[4]{3, 7};` → 3 7 0 0; uninitialized local = garbage | S6–S7 |
| Indices | 0 … n − 1; out of range = undefined behaviour | S8, S10 |
| Loop bound | `for (i = 0; i < n; ++i)`, n ≤ capacity | S11 |
| Sum / max | invariants; max starts from `a[0]` | S14–S15 |
| Linear search | first index or −1; `break` on the first match | S16–S18 |
| Lower bound | `lo < hi`; `lo = mid + 1` / `hi = mid` | S3–S4 |
| Insert / delete | shift right from the end / shift left from pos | S19–S21 |
| Compaction | read index r, write index w ≤ r | S22–S23 |
| Memory | contiguous; `a[i]` = `*(a + i)`; rows stored one after another | S26–S31 |
| `sizeof` | whole array in its scope; a pointer in a parameter | S28 |
| Size vs capacity | keep 0 ≤ size ≤ capacity | S35 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **capacity** | how many slots an array has |
| **logical size** | how many slots are actually in use |
| **lower bound** | the first position whose value is at least the target |
| **shift** | moving elements one slot left or right to delete or make room |
| **compaction** | removing unwanted elements while keeping the others in order |
| **contiguous** | stored next to each other in memory |
| **array decay** | an array passed to a function becoming a pointer to its first element |
| **row-major order** | 2D elements stored row after row |
| **locality** | accessing memory addresses that are close together, which is faster |
| **alias** | two names (e.g. two pointers) for the same object |

## Review questions

1. What does `int a[4]{3, 7};` contain? What about `int c[4];`?
2. Trace `int a[3]{2,4,6}; a[1] = a[0] + a[2]; a[0] = a[1] - 1;`.
3. Why should the maximum start from `a[0]`, not 0?
4. Write the insertion loop and state its two preconditions.
5. Why does a right shift have to go from high to low?
6. Trace the lower-bound binary search for target 4 in `[2,4,4,4,9]`.
7. What does `sizeof(a)/sizeof(a[0])` give inside `void f(int a[])`, and why?
8. In which order are the elements of `int m[2][3]` stored?

> [!question]- Short answers
> 1. 3, 7, 0, 0; garbage, which must not be read (S7).
> 2. `{2,8,6}` then `{7,8,6}` (S9).
> 3. If all values are negative, 0 would be wrongly reported (S15).
> 4. `for (i = n; i > pos; --i) a[i] = a[i-1]; a[pos] = value; ++n;` with `0 ≤ pos ≤ n` and `n < capacity` (S19).
> 5. Going upwards overwrites a value before it is copied (S21).
> 6. (0,5,2) → hi 2; (0,2,1) → hi 1; (0,1,0) → lo 1; answer 1 (S3).
> 7. The size of a pointer divided by the size of an int (2 on 64-bit), not the length: the parameter is a pointer (S28).
> 8. Row 0 then row 1: m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2] (S29).

## References

- Topic slides: `Programming: topic 4, updated (local source)` (*Topic 4 · Fixed arrays, safe indexing, traversal, and memory*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, chapter 4.
- Walter Savitch, *Absolute C++*, 6th ed., chapter 5.

Previous: [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] · Next: [[Library/programming-and-algorithms/strings-functions-and-contracts|Topic 5]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
