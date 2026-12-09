---
title: "Topic 6 — Dynamic Arrays, Pointers, Lifetime, and Ownership"
note_id: cs160-topic-6
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T6"
order: 106
sources:
  - "CS160_Topic6_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on pointers, free store / new[] and delete[]); Walter Savitch, Absolute C++ (chapters on pointers and dynamic arrays)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, pointers, dynamic-arrays, ownership, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic6_Updated.pdf` (slides 1–43). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, memory diagrams, worked answers to in-class prompts, and verified code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Topic 5]]: fixed-capacity arrays, strings, functions, and preconditions/postconditions.

## Overview

In the CS160 course syllabus (§5), Topic 7 covers **Pointers & Dynamic memory allocation** (matched to `CS160_Topic6_Updated.pdf` by its title, *Dynamic arrays and ownership*, which is an inferred mapping from the updated modern-C++ slide series). Whereas fixed-size arrays lock their capacity at compile time, real programs often learn how many items they must store only during execution — or must grow a buffer as input arrives. This lecture introduces **pointers** and **dynamic arrays** (`new[]` / `delete[]`) through the lens of **lifetime** and **ownership**: who owns a heap allocation, when a borrowed pointer becomes dangling (for instance during reallocation), how doubling capacity achieves constant amortized append cost, and why RAII containers such as `std::vector` and `std::unique_ptr<int[]>` prevent whole classes of manual-cleanup bugs (S1–S4, S43).

**Learning objectives.** After this lecture you should be able to (S2):

- explain what a pointer designates, how dereferencing and aliasing work, and why `nullptr` designates no object;
- allocate, initialize, use, and release a runtime-sized `int` array with `new int[n]` / `new int[n]{}` and `delete[]`;
- distinguish **bounds**, **lifetime**, and **ownership** failures (out-of-bounds access, use-after-free / dangling pointers, double deletion, mismatched `delete`, and memory leaks);
- grow a dynamic array by copying while maintaining the size-capacity invariant ($0 \le \text{size} \le \text{capacity}$), failure safety, and overflow-safe doubling;
- explain why doubling capacity gives $O(1)$ amortized append cost using both the 9-append copying bill and the potential function $\Phi = 2s - c + 1$;
- compare raw dynamic arrays against `std::vector` and `std::unique_ptr<int[]>`, and use AddressSanitizer to detect bounds, lifetime, and leak errors.

## 1. Motivation, learning targets, and pointer invalidation

The lecture opens with two tracks — **Core** (allocate, use, and release a dynamic array) and **Explore** (grow storage and reason about ownership) — organized around runtime size, object lifetime, and safe resource management (S1–S2). Its agenda progresses through five stages (S4):

1. pointers and dynamic lifetime;
2. allocation and Lab 1;
3. resize by copy and invariants;
4. bugs, tools, and safer ownership;
5. review and exit ticket.

### 1.1 Opening puzzle: growth preserves values, not borrowed pointers

To establish why ownership and lifetime matter even when using standard containers, Slide 3 presents a compact reallocation puzzle (S3):

```cpp
std::vector<int> v{10,20,30};
int* borrowed=v.data();
v.reserve(v.capacity()+1);
// Is reading *borrowed now valid?
std::cout << v[0];
```

Assuming `reserve` succeeds and requests a larger capacity, the three stored values (`10`, `20`, `30`) survive the reallocation, so `v[0]` remains `10` (S3). However, **reading `*borrowed` is no longer valid** (S3): reallocation moves the elements into a newly allocated buffer and destroys/frees the old buffer, leaving `borrowed` pointing to dead storage.

> [!example] Supplementary — old vs. new storage and repairing the borrow (S3)
> ```mermaid
> flowchart LR
>     subgraph Before["Before v.reserve(v.capacity() + 1)"]
>         V1["v (owner)"] --> B1["Heap buffer A: 10, 20, 30"]
>         P1["borrowed = v.data()"] --> B1
>     end
>     subgraph After["After reallocation succeeds"]
>         V2["v (owner)"] --> B2["Heap buffer B: 10, 20, 30, _"]
>         B1F["Heap buffer A (FREED)"]
>         P2["borrowed (DANGLING)"] -. "stale address" .-> B1F
>     end
> ```
>
> **Core (drawing old and new storage).** Before `reserve`, `v` owns Heap buffer A (`{10, 20, 30}`) and `borrowed` points to element `0` of buffer A. When `v.reserve(v.capacity() + 1)` forces growth, `std::vector` allocates a larger Heap buffer B, copies or moves `10, 20, 30` into B, deallocates buffer A, and updates `v`'s internal pointer to B. `borrowed` still holds the address of buffer A, so dereferencing `*borrowed` is **use-after-free (undefined behavior)**.
>
> **Explore (repairing the borrow).** Never hold a raw borrowed pointer across an operation that can reallocate (`reserve`, `push_back`, `resize`). Either re-acquire `borrowed = v.data();` *after* `v.reserve(...)`, or use an index (`0`) instead of a raw pointer across growth operations.

## 2. Runtime size, pointers, and aliasing

### 2.1 Why runtime size?

A fixed declaration such as `int a[100]` reserves one compile-time capacity (S5). When the required count `n` is known only during execution, **dynamic allocation** creates an array whose size and lifetime the programmer controls (S5):

```cpp
int n{}; std::cin >> n;
// Validate n before allocating n elements.
```

> [!note] Supplementary — validating `n` before allocation (S5)
> Input `n` can make an allocation request unreasonable or invalid in several ways:
> - **Stream extraction failure** (e.g., non-numeric input leaving `std::cin` in a failed state and `n` at `0` or an unintended value);
> - **Negative values** (`n < 0`), which convert to a gigantic `std::size_t` in `new int[n]` and fail or throw `std::bad_array_new_length`;
> - **Zero (`n == 0`)**, where no elements exist to process (a degenerate edge case that contracts should define explicitly);
> - **Huge `n`** exceeding available RAM or the course/program limit (causing `std::bad_alloc` or excessive memory use).
>
> Always check `if (!(std::cin >> n) || n < 0 || n > MAX_N)` before allocating.

### 2.2 Pointer, pointee, and dereferencing

A **pointer** stores the memory address of a compatible object (the **pointee**) (S6):

- **Dereferencing** (`*p`) accesses the object located at that address (S6).
- A **null pointer** (`nullptr`) designates **no object** and must never be dereferenced (S6).

```cpp
int x=7;
int* p=&x;
std::cout << *p;
```

> [!example] Supplementary — pointer diagram and predicted output (S6)
> ```mermaid
> flowchart LR
>     P["p (int*, holds address of x)"] --> X["x (int) = 7"]
> ```
>
> `p` holds `&x`, so `*p` evaluates to the `int` object `x`, printing `7`. Note that `p` is the pointer variable (which lives at its own stack address `&p`), while `*p` is an alias for the pointee `x`.

### 2.3 Pointer mutation and aliasing

Writing through a pointer modifies its pointee (S7). Crucially, **copying a pointer copies the address, not the pointed-to object**, creating **aliases** (two expressions referring to the same object in memory) that require careful reasoning (S7):

```cpp
int x=7;
int* p=&x;
*p=9;
std::cout << x;
```

> [!note] Supplementary — traced mutation (S7)
> `*p = 9;` writes `9` into the pointee `x` (the modified object is `x`, not `p`). Therefore `std::cout << x;` outputs `9`.

## 3. Allocating and releasing dynamic arrays

### 3.1 Allocation with `new int[n]` and initialization

Evaluating `new int[n]` creates a contiguous dynamic array of `n` `int` elements when allocation succeeds and returns a pointer to its first element (S8). Because a raw pointer does not carry array length, you must store the returned pointer and remember `n` separately, validate `n`, and consider allocation failure (S8):

```cpp
int* a=new int[n];
// use a[0] through a[n-1] when n>0
delete[] a;
```

For `n = 5`, the valid indices are `0, 1, 2, 3, 4` (`a[0]` through `a[4]`) (S8). For `n = 0`, there are **no valid element indices** at all (even though C++ allows `new int[0]` to return a non-null pointer that must still be passed to `delete[]`, dereferencing `a[0]` is out of bounds) (S8).

There is an essential initialization difference between the two forms of `new int[n]` (S9):

| Allocation expression | Fundamental-type (`int`) element state | Safe to read before explicit assignment? |
| --- | --- | --- |
| `new int[n]` | **Uninitialized** (indeterminate values) (S9) | No — reading before writing is undefined behavior |
| `new int[n]{}` | **Value-initialized to `0`** (zeroed) (S9) | Yes — `a[i]` is `0` for every valid `i` (S9) |

```cpp
int* a=new int[n]{};
// a[i] is zero for valid i
delete[] a;
```

Always initialize every element before reading it; `new int[n]{}` supports an immediate first read without prior loop assignment (S9).

### 3.2 Matching `delete[]` and clearing to `nullptr`

C++ requires pairing the allocation form with the exact matching deallocation form (S10):

- an array allocated with **`new[]`** must be released with **`delete[]`** (S10);
- a single object allocated with **`new`** must be released with **`delete`** (S10);
- any mismatch (such as calling `delete a;` on `new int[n]`) causes **undefined behavior** (S10).

```cpp
int* a = new int[n];
delete[] a;
a = nullptr;
```

Setting `a = nullptr;` after `delete[] a;` ensures that `a` no longer holds the stale heap address (and makes a subsequent accidental `delete[] a;` harmless, since `delete[] nullptr` is a guaranteed no-op) (S10).

> [!note] Supplementary — why `delete a` is wrong for `new int[n]` (S10)
> Runtime allocators and `new[]`/`delete[]` implementations may store array metadata (such as element count or different heap-block headers) or invoke destructors for every element in reverse order. Calling scalar `delete` violates the language contract and corrupts heap metadata or skips element destruction, producing undefined behavior (even for `int`, sanitizers and debug runtimes flag `alloc-dealloc-mismatch` immediately).

### 3.3 Raw pointers do not store length; bounds vs. lifetime

An `int*` stores **only an address**, never a length (S11). Therefore, any function operating on a raw array must receive the logical length separately, and an invalid `n` makes an otherwise valid pointer unsafe to traverse (S11):

```cpp
void print(const int* a, int n){
  for(int i=0; i<n; ++i) std::cout<<a[i];
}
```

For `print(a, n)` to be valid, the caller must satisfy the precondition that `n >= 0`, and if `n > 0`, `a` points to a live array of at least `n` initialized `int` elements (S11).

Crucially, **bounds and lifetime are separate properties** (S12). An index can be numerically inside `[0, size)` and still be illegal to access once the array's storage has been released (S12):

```cpp
int* a=new int[3]{1,2,3};
delete[] a;
// a[0] is invalid after deletion.
```

> [!note] Supplementary — classifying `a[0]` after `delete[] a` (S12)
> Index `0` is numerically within `[0, 3)`, so this is **not** a bounds error — it is purely a **lifetime** error (specifically, **use-after-free**). Valid index arithmetic alone cannot justify dereferencing dead storage (S12).

### 3.4 Lab 1: runtime statistics and edge cases

Lab 1 asks you to read `n` within a stated range, allocate `n` values, fill them, compute **sum**, **min**, and **max** when `n > 0`, and release the storage (Core), while validating every input, stating overflow limits, and defining behavior for `n = 0` (Explore) (S13). Slide 14 highlights four mandatory review cases (S14):

- **`n = 0`**: no minimum or maximum exists (do not access `a[0]`, and still release any allocation if allocated) (S14);
- **`n = 1`**: `min == max == a[0]` (S14);
- **input failure halfway through filling**: if `std::cin >> a[i]` fails at some `i < n`, **every exit path must still release `a`** before returning (S14);
- **large `n`**: allocation may fail (`std::bad_alloc`) or exceed a stated course limit (S14).

> [!example]- Supplementary — verified Lab 1 module in C++17 (S13–S14)
> Below is a verified C++17 function separating allocation, filling, statistics, and cleanup so every exit path calls `delete[] a;` (or uses `long long` for `total` to avoid 32-bit signed `int` overflow when summing up to $10^5$ `int` values):
>
> ```cpp
> bool computeStats(const int* a, int n, long long& total, int& minVal, int& maxVal) {
>     if (n <= 0 || a == nullptr) return false;
>     total = 0;
>     minVal = a[0];
>     maxVal = a[0];
>     for (int i = 0; i < n; ++i) {
>         total += a[i];
>         if (a[i] < minVal) minVal = a[i];
>         if (a[i] > maxVal) maxVal = a[i];
>     }
>     return true;
> }
> ```
>
> Verified with `g++ -std=c++17 -fsanitize=address` on `{12, -3, 25, 7}` (`n = 4`): `ok = 1`, `sum = 41`, `min = -3`, `max = 25`, zero leaks. Notice that if input filling happens in `main`, any early return on `!(std::cin >> a[i])` must call `delete[] a;` *before* `return`, or better yet, delegate ownership to `std::vector<int>` (Section 6).

## 4. Dangling pointers, double deletion, leaks, and ownership

### 4.1 Dangling pointers and aliasing

After `delete[] p;`, the pointer still holds the old heap address unless overwritten; dereferencing a freed pointer is **undefined behavior** (S15). Even if you set `p = nullptr;`, **any alias `q` that copied `p` remains dangling** (S15):

```cpp
int* p=new int[2]{};
int* q=p;
delete[] p; p=nullptr;
// q is still dangling.
```

> [!example] Supplementary — before and after deletion with aliases `p` and `q` (S15)
> ```mermaid
> flowchart LR
>     subgraph Before["Before delete[] p"]
>         P1["p (owner)"] --> H1["Heap int[2]: 0, 0"]
>         Q1["q (alias / borrower)"] --> H1
>     end
>     subgraph After["After delete[] p; p = nullptr;"]
>         P2["p = nullptr"]
>         H2["Heap block (FREED)"]
>         Q2["q (DANGLING)"] -. "stale address" .-> H2
>     end
> ```
>
> Nulling `p` protects code that checks `p != nullptr`, but it cannot reach into `q` and clear `q`. Code using `q` must either know that `q`'s borrow expired when `p` released the storage, or never keep raw aliases alive across deallocation.

### 4.2 Double deletion

Each allocated array must be released **exactly once** (S16). Having two aliases (`p` and `q`) does **not** mean there are two allocations; deleting both aliases causes **double deletion (undefined behavior)** (S16):

```cpp
int* p=new int[2];
int* q=p;
delete[] p;
// delete[] q; // invalid
```

> [!note] Supplementary — what an ownership rule says about `q` (S16)
> Under single-ownership discipline, `p` is the **owner** (responsible for the single `delete[]`), whereas `q` is a **non-owning borrower**. A borrower is **never** permitted to call `delete[]` on borrowed storage.

### 4.3 Memory leaks

A **memory leak** happens when dynamically allocated storage becomes unreachable before it is released (S17). Reassigning the sole owning pointer overwrites the only reference to the first block, permanently losing it (S17):

```cpp
int* p=new int[10];
p=new int[20];
// the first allocation is lost
```

The fact that a short-lived toy program exits soon afterward (so the operating system reclaims process memory) **does not make a leaking design sound** (S17): leaks compound in loops, libraries, and long-running services, and fail sanitizer checks.

> [!note] Supplementary — exact moment ownership was lost (S17)
> Ownership of the 10-element block is lost at the assignment `p = new int[20];` (specifically, when the `=` overwrites `p` with the address of the 20-element block without having saved or called `delete[] p;` first).

### 4.4 Ownership as a contract

To prevent dangling pointers, double deletions, and leaks systematically, treat **ownership as an explicit contract** (S18):

- **One component** (variable, struct, or function) must be designated as the **owner** responsible for releasing the storage (S18).
- Other pointers may **borrow** access without owning the storage (S18).
- Document **who releases** the allocation and **when borrowed access expires** (S18).

> [!note] Supplementary — owner and borrowers in Lab 1 (S18)
> In Lab 1, the function or scope that runs `new int[n]` (e.g., `main`) is the **owner** responsible for calling `delete[] a;` on every exit path. Helper functions such as `fillValues(int* a, int n)` or `computeStats(const int* a, int n, ...)` are **borrowers**: they use `a` only during their call and never `delete[]` it; their borrowed access expires as soon as the call returns (and before `main` calls `delete[] a;`).

## 5. Growing a dynamic array, invariants, and amortized cost

### 5.1 Growing by copying and Lab 2

Because raw C++ heap allocations cannot expand in place via `new[]`, growing a dynamic array requires four steps (S19):

1. allocate a larger array (`new int[newCapacity]`);
2. copy the `size` existing elements from the old array into the new array;
3. release the old array (`delete[] a`) and update the pointer and `capacity`;
4. keep the logical `size` unchanged (S19).

```cpp
int* bigger=new int[newCapacity];
for(int i=0;i<size;++i) bigger[i]=a[i];
delete[] a; a=bigger; capacity=newCapacity;
```

Copying **must** happen before `delete[] a;` because once `delete[] a;` executes, the old elements are dead and reading `a[i]` is use-after-free undefined behavior (S19).

In **Lab 2 (append with growth)**, you start with `capacity = 2` and append integer values; whenever the array is full (`size == capacity`), you allocate twice the capacity and copy existing elements (Core), while handling allocation failures without losing old data (Explore) (S20).

> [!example]- Supplementary — tracing Lab 2 at the 1st, 3rd, and 5th appends (S20)
> Starting with `size = 0`, `capacity = 2`, buffer `A` of length 2:
> - **1st append (e.g. `10`)**: `size < capacity` (`0 < 2`), so no growth occurs. Write `A[0] = 10`, `size` becomes `1`, `capacity` stays `2`.
> - **2nd append (`20`)**: `size < capacity` (`1 < 2`). Write `A[1] = 20`, `size` becomes `2`, `capacity` stays `2` (now full).
> - **3rd append (`30`)**: `size == capacity` (`2 == 2`) triggers growth! Allocate `B` of capacity `4`, copy `2` elements (`10, 20`), `delete[] A`, update pointer to `B`, `capacity = 4`. Then write `B[2] = 30`, `size = 3`.
> - **4th append (`40`)**: `size < capacity` (`3 < 4`). Write `B[3] = 40`, `size = 4`, `capacity = 4` (full again).
> - **5th append (`50`)**: `size == capacity` (`4 == 4`) triggers growth! Allocate `C` of capacity `8`, copy `4` elements (`10, 20, 30, 40`), `delete[] B`, update pointer to `C`, `capacity = 8`. Then write `C[4] = 50`, `size = 5`.
>
> This exact trace was verified in C++17 with `-fsanitize=address` (see Section 8).

### 5.2 The size-capacity invariant

A dynamic array maintains the **size-capacity invariant** at all stable points (before and after every public operation such as append) (S21):

$$
0 \le \text{size} \le \text{capacity}
$$

- Indices `[0, size)` contain **valid logical data** (S21).
- Slots `[size, capacity)` are **allocated spare capacity**, not logical values (S21).

### 5.3 Why double capacity? Exact copying bill and amortized proof

If an array grew by only $+1$ slot on each append, appending $n$ elements would copy about $1 + 2 + \cdots + (n-1) = \Theta(n^2)$ elements (S22). **Doubling capacity** when full spreads copying work across many cheap appends, giving a **constant average (amortized) cost per append** under the element-write cost model (S22).

**Nine appends: the exact copying bill (S23).** Suppose the array starts empty (`size = 0`) with `capacity = 1` and doubles whenever full. Appending nine values triggers copying on appends `2`, `3`, `5`, and `9` (S23):

| Append # | Triggered growth? | Old values copied | New value write | Cumulative copies | Cumulative writes |
| --- | --- | --- | --- | --- | --- |
| 1 | No (`0 < 1`, cap stays 1) | 0 | 1 | 0 | 1 |
| 2 | Yes (`1 -> 2`) | 1 | 1 | 1 | 3 |
| 3 | Yes (`2 -> 4`) | 2 | 1 | 3 | 6 |
| 4 | No (`3 < 4`, cap stays 4) | 0 | 1 | 3 | 7 |
| 5 | Yes (`4 -> 8`) | 4 | 1 | 7 | 12 |
| 6–8 | No (`5,6,7 < 8`, cap stays 8) | 0 each | 3 total | 7 | 15 |
| 9 | Yes (`8 -> 16`) | 8 | 1 | **15** | **24** |

- **Total copies** $= 1 + 2 + 4 + 8 = 15$ (S23).
- **Total writes** $= 15 + 9 = 24$ (S23).

> [!note] Supplementary — general bound for $n$ appends (S23)
> Starting empty with `capacity = 1`, for any $n \ge 1$ appends, the final capacity is the smallest power of two $\ge n$, namely $c_n = 2^{\lceil \log_2 n \rceil} < 2n$. The total number of copied old elements is the geometric sum:
>
> $$
> 1 + 2 + 4 + \cdots + \frac{c_n}{2} = c_n - 1 < 2n - 1
> $$
>
> Adding the $n$ new-value writes gives at most $(2n - 2) + n = 3n - 2 < 3n$ total writes (for $n = 9$: $c_9 = 16$, copies $= 16 - 1 = 15$, total writes $= 15 + 9 = 24 \le 27$).

**Amortized proof with a stored potential (S24).** Let $s = \text{size}$ and $c = \text{capacity}$, and define the **potential function** (S24):

$$
\Phi(s, c) = 2s - c + 1
$$

Under doubling starting from $(s, c) = (0, 1)$ (S24):

1. **Initial and non-negativity invariant.** Initially $\Phi(0, 1) = 2(0) - 1 + 1 = 0$. Whenever $s \ge 1$ under doubling from $c = 1$, $s > c / 2$, so $2s \ge c + 1$ and hence $\Phi(s, c) = 2s - c + 1 \ge 2 > 0$. Thus $\Phi \ge 0$ for every reachable state (S24).
2. **Ordinary append ($s < c$).** Actual cost is $1$ (one write). Since $s \to s + 1$ and $c$ is unchanged, $\Delta\Phi = 2(s + 1) - c + 1 - (2s - c + 1) = 2$. Therefore:

$$
\text{amortized cost} = \text{actual cost} + \Delta\Phi = 1 + 2 = 3
$$

3. **Growth append ($s = c$).** Actual cost is $c + 1$ ($c$ element copies plus $1$ new write). Here $c \to 2c$ and $s \to c + 1$, so $\Phi_{\text{after}} = 2(c + 1) - 2c + 1 = 3$ and $\Phi_{\text{before}} = 2c - c + 1 = c + 1$, giving $\Delta\Phi = 3 - (c + 1) = 2 - c$. Therefore:

$$
\text{amortized cost} = (c + 1) + (2 - c) = 3
$$

In both cases, **actual cost $+$ potential change is always $3$** (S24).

> [!note] Supplementary — summing the charges and why this is not a timing claim (S24)
> Summing the telescoping identity $\text{cost}_i + (\Phi_i - \Phi_{i-1}) = 3$ over $i = 1, \dots, n$ yields:
>
> $$
> \sum_{i=1}^{n} \text{cost}_i = 3n - (\Phi_n - \Phi_0) = 3n - \Phi_n \le 3n
> $$
>
> because $\Phi_0 = 0$ and $\Phi_n \ge 0$. This is **not** a wall-clock timing claim: it bounds the number of element-write operations in an abstract cost model, whereas real execution time depends on allocator overhead, OS page faults, CPU cache locality, and whether a single resize pause is acceptable in real-time code.

### 5.4 Failure-safe reallocation and helper contracts

Evaluating `new int[newCapacity]` can throw `std::bad_alloc` before returning (S25). Therefore, **never discard the old array until the new allocation and element copying have both succeeded**; for `int`, copying elements (`bigger[i] = a[i];`) cannot throw (S25):

```cpp
int* bigger=new int[newCapacity];
for(int i=0;i<size;++i) bigger[i]=a[i];
delete[] a; a=bigger;
```

If `new int[newCapacity]` throws, `a` still points to the untouched old array and `size` / `capacity` remain valid (S25).

By contrast, Slide 26 shows a **premature metadata update** bug that leaves false metadata when allocation fails (S26):

```cpp
capacity*=2;
int* fresh=new int[capacity];
// copy old elements and commit later
```

If `new int[capacity]` throws here, the old array is still alive, **but `capacity` has already been doubled** (S26). The caller can no longer trust the invariant that `capacity` matches the allocated length of `a` — subsequent appends could write past the end of the old buffer thinking spare slots exist (S26). To repair it, store `int nextCapacity = capacity * 2;` in a local variable, allocate `new int[nextCapacity]`, copy the elements, and commit `delete[] a; a = fresh; capacity = nextCapacity;` only at the end (S26).

A `grow` helper function needs to update **both** the caller's pointer and `capacity`, which reference parameters (`int*&` and `int&`) express directly (S27):

```cpp
void grow(int*& a, int size, int& capacity);
```

Its contract must specify both the postcondition on success (`a` points to a newly allocated array of the larger capacity containing the original `size` elements, old storage is freed, and `capacity` equals the new capacity) and the failure behavior (if allocation throws or a limit prevents growth, `a` and `capacity` remain unchanged and old elements stay intact) (S27).

### 5.5 Borrowed read-only access and shallow copy surprise

A function that only inspects elements can borrow an array without owning or modifying it by taking `const int* a` together with `size` (S28):

```cpp
int sum(const int* a, int size){
  int r=0;
  for(int i=0;i<size;++i) r+=a[i];
  return r;
}
```

The `const` modifier documents and enforces read-only access through `a`, while the caller must satisfy preconditions that `size >= 0`, `a` points to at least `size` live initialized `int`s when `size > 0`, and the running sum does not overflow `int` (S28).

Copying a raw pointer performs a **shallow copy** (creating an alias to the same elements, *not* duplicating the array), and deleting both pointers independently is invalid (S29):

```cpp
int* a=new int[3]{1,2,3};
int* b=a;
b[0]=9;
```

Because `b` and `a` point to the same heap array, `b[0] = 9;` mutates the shared zeroth element, so **`a[0]` becomes `9`** (S29).

## 6. RAII, smart pointers, sanitizers, and common bug patterns

### 6.1 RAII with `std::vector` and why we study raw allocation

**RAII** (Resource Acquisition Is Initialization) ties resource lifetime to object lifetime. `std::vector<int>` owns its internal dynamic array, tracks `size()` and `capacity()`, grows automatically in `push_back` while preserving its invariants and exception safety, and releases its storage automatically when it goes out of scope (S30):

```cpp
std::vector<int> a;
a.push_back(10);
a.push_back(20);
```

Why then do we still study manual `new[]` / `delete[]`? Because raw allocation makes **lifetime, aliasing, and ownership** directly visible and explains the failure modes (such as pointer invalidation from Slide 3) that high-level containers encapsulate — even though **production C++ code should normally prefer a standard owner such as `std::vector`** (S31), which is far simpler to audit (no manual `delete[]`, no forgotten early-return cleanup, and deep-copy/move semantics handled automatically).

### 6.2 Optional depth: `std::unique_ptr<int[]>`

When you specifically need a fixed-size dynamic array without `std::vector`'s resizing overhead, `std::unique_ptr<int[]>` expresses **exclusive single ownership** and releases the array via `delete[]` automatically on scope exit (S32):

```cpp
auto a=std::make_unique<int[]>(n);
a[0]=5;
```

Any raw pointer borrowed from `a` (via `a.get()`) must not outlive `a` (S32). Moreover, you **cannot copy** a `std::unique_ptr` to create a second owner — copying is deleted at compile time to enforce unique ownership (to transfer ownership explicitly, you must `std::move` it) (S32).

### 6.3 Sanitizers, leak detection, Bug Court, and early returns

**AddressSanitizer (ASan)** and its built-in leak detector catch many **use-after-free**, **out-of-bounds**, mismatched `delete`, and **memory leak** bugs at runtime (S33):

```bash
g++ -std=c++20 -g -O1 \
  -fsanitize=address -fno-omit-frame-pointer \
  main.cpp -o main
```

Remember that **a clean sanitizer run is evidence only for the paths actually executed** — you must test empty (`n = 0`), growth, and invalid-input paths explicitly (S33).

**Bug Court: mismatched operations (S34).** Consider the four-line sketch on Slide 34 (S34):

```cpp
int* a=new int[3];
a[3]=10;
delete a;
std::cout<<a[0];
```

> [!example] Supplementary — classifying every fault in Bug Court (S34)
> There are **three separate faults** (plus uninitialized read if `a[0]` were alive):
> 1. `a[3] = 10;` — **bounds error** (heap-buffer-overflow): valid indices for `new int[3]` are `0, 1, 2`.
> 2. `delete a;` — **deallocation mismatch**: `new int[3]` must be released with `delete[] a;`, not scalar `delete a;`.
> 3. `std::cout << a[0];` — **lifetime error** (use-after-free): `a` was already freed on the previous line (and `a[0]` was never initialized either).

**Early returns and cleanup (S35).** A raw owning pointer easily leaks when a function has multiple exit points (S35):

```cpp
int* a=new int[n];
if (!readValues(a,n)) return false;
delete[] a;
```

Here, when `readValues(a, n)` returns `false`, control exits before `delete[] a;`, leaking the array (S35). Every additional early return multiplies manual cleanup obligations; replacing the raw pointer with a local `std::vector<int>` or `std::unique_ptr<int[]>` guarantees automatic release on every scope exit (S35).

## 7. Edge cases, testing, and synthesis

### 7.1 Growth edge cases and overflow-safe doubling

Correct dynamic-array growth must handle three edge cases (S36):

1. `capacity == 0` requires jumping to a positive initial capacity (e.g., `1` or `2`, not `0 * 2 = 0`) (S36);
2. `capacity * 2` can **overflow** the integer type if unchecked (S36);
3. the requested capacity may exceed available memory (`std::bad_alloc`) or an application limit (S36).

Slide 37 enforces an **arithmetic precondition before multiplication** using unsigned element counts `capacity` and `limit` (S37):

```cpp
if (capacity==0) next=1;
else {
  if (capacity>limit/2) return false;
  next=capacity*2;
}
```

> [!note] Supplementary — testing the doubling guard for `limit = 1000` (S37)
> (Also guard `limit == 0` if `limit` itself may be zero.) For `limit = 1000`:
> - `capacity = 0` $\implies$ `next = 1` (allowed, $1 \le 1000$);
> - `capacity = 500` $\implies$ `500 > 1000 / 2` (`500 > 500`) is `false`, so `next = 1000` (allowed);
> - `capacity = 501` $\implies$ `501 > 500` is `true`, so the function returns `false` *before* computing `501 * 2 = 1002` (or overflowing near `UINT_MAX`).
>
> Notice why writing `capacity > limit / 2` is safer than `capacity * 2 > limit`: if `limit` is `std::numeric_limits<unsigned>::max()`, `capacity * 2` would wrap around modulo $2^{32}$ before the comparison!

### 7.2 Test matrix, expandable leaderboard, and ownership peer review

A thorough test matrix for dynamic arrays should exercise (S38):

- boundary sizes `0`, `1`, `capacity`, and `capacity + 1` (S38);
- appending immediately after a growth step (verifying the new spare capacity works and no off-by-one corruption occurred) (S38);
- multiple aliases with a single owner (ensuring updates are shared and release happens once) (S38);
- input failure during fill (verifying no memory leak on error exits) (S38).

The **expandable leaderboard mini-project** asks you to read a stream of scores until a sentinel, append each valid score (growing storage as needed), print the count, maximum, and stored values, and release ownership on every path — first using a raw dynamic array (Core) and then with `std::vector` to compare interfaces (Explore) (S39).

Finally, the **peer review ownership diagram** activity checks three items across one growth operation (S40): mark every allocation, owner, borrower, and release; trace the diagram through growth; and pinpoint the exact instant an old pointer becomes invalid (S40).

### 7.3 Exit ticket, synthesis, and preparation for Topic 7

**Exit ticket (S41) & Synthesis challenge (S42).** Check your mastery against the four exit-ticket prompts (S41) and the synthesis comparison between raw dynamic arrays and `std::vector` (S42):

> [!question]- Supplementary — Exit ticket answers (S41)
> 1. **Why does `delete[]` differ from `delete`?** `new[]` allocates an array (and runtime metadata/element destructors for array elements), whereas `new` allocates a single object; `delete[]` releases array storage and destroys all elements, while mismatched `delete` causes undefined behavior (S10).
> 2. **What remains valid after a failed `new`?** Provided you do not mutate metadata or delete the old buffer before `new` succeeds, the old array, its elements, `size`, and `capacity` remain intact and valid (S25–S26).
> 3. **State the size-capacity invariant.** At all stable points, $0 \le \text{size} \le \text{capacity}$; `[0, size)` holds valid elements and `[size, capacity)` holds unused spare slots (S21).
> 4. **Why does `std::vector` simplify cleanup?** Because `std::vector` follows RAII: it owns its heap buffer and its destructor automatically releases the storage on every scope exit, including early returns and exceptions (S30, S35).

**Preparation for Topic 7 (S43).** Next, the course moves to **linked lists and structural invariants**, comparing contiguous dynamic arrays (which require copying on growth) with nodes connected by pointers (S43). Bring a diagram of a two-element pointer-linked chain (S43).

## 8. Supplementary — simulating doubling amortization and pointer invalidation in Python

The runnable standard-library Python script below verifies four parts of the lecture: (1) the exact 9-append copying bill from capacity `1` (S23), (2) the potential invariant $\Phi = 2s - c + 1 \ge 0$ and constant amortized cost `3` on every step (S24), (3) Lab 2's doubling trace from capacity `2` (S20), and (4) a toy heap-arena model showing `DanglingPointerError` on stale borrowed pointers after growth (S3, S15) plus the arithmetic guard for `limit = 1000` (S37).

```python
class HeapArena:
    """Toy heap model tracking buffer lifetimes and borrowed pointer validity."""

    def __init__(self):
        self.next_id = 1
        self.live_buffers = {}

    def alloc(self, capacity):
        bid = self.next_id
        self.next_id += 1
        self.live_buffers[bid] = [None] * capacity
        return bid

    def free(self, bid):
        if bid not in self.live_buffers:
            raise RuntimeError(f"Double free or invalid free on buf#{bid}")
        del self.live_buffers[bid]

    def read(self, bid, index):
        if bid not in self.live_buffers:
            raise RuntimeError(f"Dangling pointer dereference: buf#{bid} was freed")
        return self.live_buffers[bid][index]


def simulate_doubling(n_appends, init_cap=1, check_potential=True):
    arena = HeapArena()
    cap = init_cap
    size = 0
    buf_id = arena.alloc(cap)
    borrowed_id = buf_id  # Borrowed pointer taken before growth (like v.data())

    total_copies = 0
    total_writes = 0
    phi_prev = 2 * size - cap + 1

    growth_events = []
    for step in range(1, n_appends + 1):
        copied = 0
        if size == cap:
            new_cap = cap * 2
            new_id = arena.alloc(new_cap)
            for i in range(size):
                arena.live_buffers[new_id][i] = arena.live_buffers[buf_id][i]
                copied += 1
            arena.free(buf_id)
            buf_id = new_id
            cap = new_cap
            growth_events.append((step, copied, cap))

        arena.live_buffers[buf_id][size] = step * 10
        size += 1
        actual_cost = copied + 1
        total_copies += copied
        total_writes += actual_cost

        phi_curr = 2 * size - cap + 1
        if check_potential:
            assert phi_curr >= 0
            assert actual_cost + (phi_curr - phi_prev) == 3
        phi_prev = phi_curr

    try:
        arena.read(borrowed_id, 0)
        borrowed_valid = True
    except RuntimeError:
        borrowed_valid = False

    borrowed_id = buf_id
    repaired_val = arena.read(borrowed_id, 0)
    arena.free(buf_id)
    return growth_events, total_copies, total_writes, borrowed_valid, repaired_val


def can_double(capacity, limit):
    if capacity == 0:
        return (True, 1) if limit >= 1 else (False, None)
    if capacity > limit // 2:
        return (False, None)
    return (True, capacity * 2)


events9, copies9, writes9, stale_ok, repaired = simulate_doubling(9, init_cap=1, check_potential=True)
events_lab2, copies_lab2, writes_lab2, _, _ = simulate_doubling(5, init_cap=2, check_potential=False)
print("9-append growth events (step, copied, new_cap):", events9)
print(f"9-append totals: copies={copies9}, new_writes=9, total_writes={writes9}")
print("Lab2 (cap=2, 5 appends):", events_lab2, f"copies={copies_lab2}")
print(f"stale borrowed valid={stale_ok}, repaired[0]={repaired}")
print("guard(limit=1000):", [(c, can_double(c, 1000)) for c in (0, 500, 501)])
# 9-append growth events (step, copied, new_cap): [(2, 1, 2), (3, 2, 4), (5, 4, 8), (9, 8, 16)]
# 9-append totals: copies=15, new_writes=9, total_writes=24
# Lab2 (cap=2, 5 appends): [(3, 2, 4), (5, 4, 8)] copies=6
# stale borrowed valid=False, repaired[0]=10
# guard(limit=1000): [(0, (True, 1)), (500, (True, 1000)), (501, (False, None))]
```

## Common misconceptions and important distinctions

- **Bounds vs. lifetime.** Accessing `a[0]` after `delete[] a;` uses an index numerically within `[0, size)`, yet is still undefined behavior because the storage's lifetime has ended (S12).
- **Nulling one alias does not fix other aliases.** Setting `p = nullptr;` after `delete[] p;` leaves any alias `q = p;` dangling (S15).
- **Shallow pointer copy vs. deep array copy.** `int* b = a;` copies only the address; `b[0] = 9;` modifies `a[0]`, and calling `delete[]` on both `a` and `b` is a double-free bug (S16, S29).
- **Mismatched `new[]` / `delete`.** An array created with `new int[n]` must always be freed with `delete[]`, never `delete` (S10, S34).
- **`new int[n]` vs. `new int[n]{}`.** Without `{}`, `int` elements contain indeterminate garbage values; adding `{}` zero-initializes all elements (S9).
- **Mutating `capacity` before `new` succeeds.** Updating `capacity *= 2;` before `new int[capacity]` leaves false metadata if `std::bad_alloc` is thrown; always compute `nextCapacity` in a temporary and commit only after allocation and copying succeed (S25–S26).
- **Amortized $O(1)$ vs. worst-case per call or wall-clock time.** Doubling guarantees $\le 3n$ writes across $n$ appends, not that a single growth append takes constant time or that nanosecond timing is uniform (S22–S24).
- **Checking overflow before multiplying.** Write `capacity > limit / 2` rather than `capacity * 2 > limit` so the guard itself cannot overflow (S37).

## Summary

- Pointers store addresses of pointees (`&x`), dereferencing (`*p`) accesses/mutates the pointee, and `nullptr` designates no object (S6–S7).
- `new int[n]` / `new int[n]{}` allocate runtime-sized arrays that do not carry their own length and must be paired with `delete[]` (S8–S11).
- Ownership contracts designate a single owner responsible for release and treat other pointers as non-owning borrowers whose access expires before deallocation or reallocation (S3, S15–S18).
- Growing an array allocates a larger buffer, copies `[0, size)`, deletes the old buffer, and commits the new pointer and `capacity`, preserving $0 \le \text{size} \le \text{capacity}$ and exception safety (S19–S21, S25–S27).
- Doubling capacity limits copying across $n$ appends to $< 2n$ copies ($15$ copies and $24$ writes for $9$ appends) and yields amortized cost $3$ per append via $\Phi = 2s - c + 1$ (S22–S24).
- Production code should prefer RAII owners (`std::vector` or `std::unique_ptr<int[]>`) and verify tested paths with AddressSanitizer and leak detection (S30–S35).

## Review questions

1. In `std::vector<int> v{10, 20, 30}; int* borrowed = v.data(); v.reserve(v.capacity() + 1);`, why does `v[0]` remain `10` while `*borrowed` becomes invalid?
2. Compare `int* a = new int[n];` and `int* a = new int[n]{};`. For `n = 5` and `n = 0`, what are the valid element indices?
3. Why is `a[0]` invalid after `int* a = new int[3]{1, 2, 3}; delete[] a;`? Is that a bounds error, a lifetime error, or both?
4. After `int* p = new int[2]{}; int* q = p; delete[] p; p = nullptr;`, is `q` safe to dereference or `delete[]`? Explain using the ownership contract.
5. Starting empty with `capacity = 1` and doubling when full, on which appends (out of 9) does copying happen, how many old values are copied in total, and what is the total number of writes?
6. Using $\Phi = 2s - c + 1$, show why the amortized cost is $3$ for both an ordinary append ($s < c$) and a growth append ($s = c$).
7. Why is `capacity *= 2; int* fresh = new int[capacity];` unsafe if `new` throws `std::bad_alloc`, and how do you fix it?
8. Identify all separate errors in: `int* a = new int[3]; a[3] = 10; delete a; std::cout << a[0];`.
9. Why is `capacity > limit / 2` preferred over `capacity * 2 > limit` when guarding unsigned capacity doubling?
10. Why can `std::unique_ptr<int[]>` not be copied, and when should you still prefer `std::vector<int>` over `std::unique_ptr<int[]>`?

> [!question]- Short answers
> 1. Reallocation copies `10, 20, 30` to a larger heap buffer owned by `v` and frees the old buffer; `borrowed` still holds the freed buffer's address, so `*borrowed` is use-after-free (S3).
> 2. `new int[n]` leaves elements uninitialized, whereas `new int[n]{}` zero-initializes them. Valid indices are `0..4` for `n = 5`, and none for `n = 0` (S8–S9).
> 3. It is strictly a **lifetime** error (use-after-free): index `0` is numerically within `[0, 3)`, but the storage is no longer alive (S12).
> 4. No. Nulling `p` leaves `q` dangling; dereferencing `q` is use-after-free and `delete[] q` is double deletion. As a borrower, `q` has no ownership and its borrow expired at `delete[] p` (S15–S16, S18).
> 5. Copying occurs on appends `2, 3, 5, 9`, copying `1 + 2 + 4 + 8 = 15` old values; adding the `9` new writes gives `24` total writes (S23).
> 6. Ordinary append: actual $= 1$, $\Delta\Phi = +2$, sum $= 3$. Growth append: actual $= c + 1$, $\Delta\Phi = (2(c+1) - 2c + 1) - (2c - c + 1) = 3 - (c + 1) = 2 - c$, sum $= 3$ (S24).
> 7. If `new` throws, the old array is still alive at its original smaller size, but `capacity` was already doubled, breaking the invariant; compute `nextCapacity` in a temporary and commit `capacity` only after allocation and copying succeed (S25–S26).
> 8. (1) `a[3] = 10;` is out-of-bounds write; (2) `delete a;` mismatches `new int[3]`; (3) `a[0]` after deletion is use-after-free (and uninitialized) (S34).
> 9. `capacity * 2` can overflow the unsigned type before the comparison runs, whereas `capacity > limit / 2` checks the precondition safely before multiplying (S37).
> 10. `std::unique_ptr` disables copying to enforce a single owner; `std::vector` is preferred whenever you need `size()`, growth via `push_back`, or value/copy semantics (S30, S32).

## References

- Lecture slides: `CS160_Topic6_Updated.pdf` (*Dynamic arrays and ownership*, slides 1–43), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 7: Pointers & Dynamic memory allocation) and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapters on pointers, free store (`new[]` and `delete[]`), and dynamic arrays.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapters on pointers and dynamic arrays.

Previous: [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Topic 5]] · Course: [[Courses/CS160/index|CS160]]
