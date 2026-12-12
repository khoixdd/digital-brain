---
title: Topic 6 — Dynamic Arrays, Pointers, Lifetime, and Ownership
note_id: programming-and-algorithms-pointers-dynamic-arrays-and-ownership
lang: en
type: article
order: 106
sources:
  - "Programming: topic 6, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on pointers, free store / new[] and delete[]); Walter Savitch, Absolute C++ (chapters on pointers and dynamic arrays)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - pointers
  - dynamic-arrays
  - ownership
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 6, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] and [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] in more depth; read those first.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

With `new[]` you control when an array is born and when it dies. That power comes with three ways to fail, and this topic keeps them apart: a **bounds** error (wrong index), a **lifetime** error (using memory after it was released) and an **ownership** error (nobody, or two parties, responsible for releasing it). It then builds a growable array, explains why doubling the capacity is cheap on average, and shows how `std::vector` and `unique_ptr` take over the bookkeeping.

The opening puzzle (S3): after

```cpp
std::vector<int> v{10,20,30};
int* borrowed=v.data();
v.reserve(v.capacity()+1);
```

the three values survive, but they now live in **new storage**; `borrowed` still holds the **old** address, so reading `*borrowed` is invalid. Repair: take the pointer again after growing (`borrowed = v.data();`), or keep an index instead of a pointer.

The learning targets (S2): explain what a pointer designates; allocate and release a run-time-sized `int` array; tell bounds, lifetime and ownership failures apart; compare raw arrays with `vector` and RAII. The agenda (S4): pointers and dynamic lifetime; allocation and the first lab; resizing by copy and invariants; bugs, tools and safer ownership; review.

**Before you start:** [[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] and [[Library/programming-and-algorithms/arrays-and-indexed-data|Topic 4]] (size vs capacity).

## 1. Pointers and dynamic lifetime

A fixed `int a[100]` reserves one chosen capacity; sometimes the size is known only while the program runs. Dynamic allocation creates an array **whose lifetime we control**; **validate n before allocating** (S5). An unreasonable request is, for example, a negative n or one in the billions.

A **pointer** stores the address of an object; **dereferencing** reaches that object; a **null pointer** designates nothing (S6). Writing through a pointer changes its **pointee**; copying a pointer copies the **address**, not the object, which creates an **alias** (S7).

```cpp
int x=7;
int* p=&x;
*p=9;
std::cout << x;   // 9: the modified object is x
```

## 2. Allocation and the first lab

### 2.1 `new[]`, initialization and `delete[]`

`new int[n]` creates n `int` elements (if the allocation succeeds). **Store the returned pointer and remember n separately** (S8). For n = 0 there is **no** valid index; for n = 5, indices 0 to 4.

```cpp
int* a=new int[n];
// use a[0] through a[n-1] when n>0
delete[] a;
```

`new int[n]` leaves the elements **uninitialized**; `new int[n]{}` sets them to **zero** (S9). An array from `new[]` must be released with **`delete[]`**, a single object from `new` with **`delete`**; a mismatch is undefined behaviour (S10):

```cpp
int* a = new int[n];
delete[] a;
a = nullptr;
```

### 2.2 A pointer does not know its length

An `int*` records **only an address**; a function needs the length separately, and an invalid n makes a valid pointer unsafe (S11):

```cpp
void print(const int* a, int n){
  for(int i=0; i<n; ++i) std::cout<<a[i];
}
```

Precondition: `a` points to at least n live elements (and n ≥ 0).

### 2.3 Bounds and lifetime are different errors

```cpp
int* a=new int[3]{1,2,3};
delete[] a;
// a[0] is invalid after deletion.
```

Index 0 is numerically **in range**, but the storage is **no longer alive**: this is a **lifetime** error, not a bounds error (S12).

### 2.4 Lab 1: run-time statistics

Read n in a stated range, allocate n values and fill them; compute sum, min and max for n > 0; release the storage; define the behaviour for n = 0 (S13). Review cases (S14): n = 0 (no min or max), n = 1 (min = max), input failure halfway through filling, a very large n. Check that **every exit path releases the storage**.

## 3. Bugs and ownership

### 3.1 Dangling pointers, double deletion, leaks

- **Dangling pointer** (S15): after `delete[]` a pointer may still hold the old address; dereferencing it is undefined. Nulling one pointer does not help its **aliases**:

```cpp
int* p=new int[2]{};
int* q=p;
delete[] p; p=nullptr;
// q is still dangling.
```

- **Double deletion** (S16): each allocation is released **once**; two aliases do not mean two allocations, so `delete[] q;` after `delete[] p;` is undefined.
- **Memory leak** (S17): storage becomes unreachable before being released, e.g. by reassigning the only owning pointer:

```cpp
int* p=new int[10];
p=new int[20];
// the first allocation is lost
```

Ownership is lost at the moment `p = new int[20]` overwrites the only address of the first array. A program that ends quickly does not make such a design sound (S17).

### 3.2 Ownership as a contract

**One** component must be responsible for releasing the storage (the **owner**); other pointers may **borrow** access without owning it; document who releases, and when borrowed access expires (S18). In S16, `q` is a **borrower**: it must never be deleted, and it becomes invalid when the owner releases the array.

A shallow copy of a raw pointer creates an alias, not a copy of the elements (S29):

```cpp
int* a=new int[3]{1,2,3};
int* b=a;
b[0]=9;          // a[0] is now 9 too
```

## 4. Growing an array

### 4.1 Grow by copying

Allocate a larger array, **copy** the existing elements, **release** the old one, update the pointer and the capacity; the logical size does not change (S19):

```cpp
int* bigger=new int[newCapacity];
for(int i=0;i<size;++i) bigger[i]=a[i];
delete[] a; a=bigger; capacity=newCapacity;
```

Copying must come **before** deletion: after `delete[] a` the old values are gone.

**Invariant** (S21): at every stable point `0 ≤ size ≤ capacity`; `[0, size)` holds valid data; `[size, capacity)` are free slots, not values.

### 4.2 Lab 2: append with growth

Start at capacity 2 and append; when full, allocate **twice** the capacity and copy (S20).

> [!question]- Check yourself (S20)
> - 1st append: size 1, capacity 2, no copy.
> - 3rd append: the array is full (size 2 = capacity 2), so grow to 4, copy 2 values, then size 3.
> - 5th append: full again (4 = 4), grow to 8, copy 4 values, then size 5.

### 4.3 Why double? (Explore)

Growing by **one** every time copies about 1 + 2 + … + n elements, which grows like $n^2$. **Doubling** spreads the copying over many appends, so the **average** cost per append is constant (S22).

> [!question]- Check yourself (S23): nine appends from capacity 1
> Growth happens at appends 2, 3, 5 and 9, copying 1, 2, 4 and 8 old values: **15 copies** in total, plus the 9 new-value writes: **24 writes**. For any n, the copies are 1 + 2 + 4 + … < 2n, so the total work is less than 3n.

**Potential argument** (S24): with size s, capacity c and $\Phi = 2s - c + 1$, $\Phi \ge 0$ and initially 0. An ordinary append costs 1 and raises Φ by 2; a growth append costs c + 1 and changes Φ by 2 − c. In both cases **cost + change in Φ = 3**, so n appends cost at most 3n in total. This counts **operations in a model**; it is not a statement about seconds (S24).

### 4.4 Failure-safe growth

`new` can throw `std::bad_alloc` **before** returning. So do not discard the old array until the new one exists and the copy is done (S25): with the order of section 4.1, if `new` fails, `a`, `size` and `capacity` are all **unchanged**.

The wrong order (S26):

```cpp
capacity*=2;
int* fresh=new int[capacity];
// copy old elements and commit later
```

If `new` throws here, `capacity` already says "double" while the storage is still the old size. The caller would trust that `capacity` slots exist and write past the end. **Repair**: compute the new capacity in a local variable, allocate, copy, and only then update `a` and `capacity`.

A helper (S27): `void grow(int*& a, int size, int& capacity);`. **Postcondition** on success: `a` points to a new array of the larger capacity whose first `size` elements equal the old ones, and the old array has been released; on failure, nothing changed.

**Edge cases** (S36): capacity 0 needs a positive first capacity; doubling can overflow; the request may exceed the memory available. Guard **before** multiplying (S37):

```cpp
if (capacity==0) next=1;
else {
  if (capacity>limit/2) return false;
  next=capacity*2;
}
```

With limit = 1000: capacity 0 → 1; 500 → 1000; 501 → rejected (S37).

### 4.5 Read-only borrowing

A function can **inspect** an array without owning it: pass the pointer and the size together, and mark it `const` (S28):

```cpp
int sum(const int* a, int size){
  int r=0;
  for(int i=0;i<size;++i) r+=a[i];
  return r;
}
```

Preconditions: `a` points to `size` live elements, and the total fits in an `int`.

## 5. Safer ownership and tools

### 5.1 RAII: `vector` and `unique_ptr`

`std::vector<int>` **owns** its elements and releases them automatically; `push_back` handles growth (S30):

```cpp
std::vector<int> a;
a.push_back(10);
a.push_back(20);
```

This is **RAII** ("resource acquisition is initialization"): the object that holds the resource releases it when it goes out of scope, so no `delete[]` is forgotten. We study raw allocation because it makes lifetime, aliasing and ownership **visible**, and explains bugs that containers hide; production code should normally prefer a standard owner such as `vector` (S31). `std::unique_ptr<int[]>` expresses **exactly one owner** and releases the array automatically; it **cannot be copied** (only moved), so a second owner cannot be created by accident (S32):

```cpp
auto a=std::make_unique<int[]>(n);
a[0]=5;
```

### 5.2 Early returns and sanitizers

A raw owning pointer leaks on an **early return** (S35):

```cpp
int* a=new int[n];
if (!readValues(a,n)) return false;   // leaks a
delete[] a;
```

A local `vector` or `unique_ptr` releases the storage on **every** exit. AddressSanitizer catches many use-after-free and bounds errors and reports leaks, but only on the paths that ran (S33).

> [!question]- Check yourself (S34): Bug court
> ```cpp
> int* a=new int[3];
> a[3]=10;
> delete a;
> std::cout<<a[0];
> ```
> Three faults: `a[3]` is out of bounds (**bounds**); `delete` instead of `delete[]` (**deallocation mismatch**); reading `a[0]` after the release (**lifetime**, use-after-free).

## 6. Review

Test matrix (S38): size 0, 1, capacity and capacity + 1; an append right after growth; several aliases with one owner; input failure during filling. Mini-project (S39): an expandable leaderboard read until a sentinel, growing as needed, releasing storage on every path; then the same with `vector`.

> [!question]- Exit ticket (S41)
> 1. **`delete[]` vs `delete`**: `delete[]` releases an array created by `new[]`, `delete` a single object created by `new`; mixing them is undefined.
> 2. **After a failed `new`**: the old array, size and capacity are still valid (with the safe order).
> 3. **Invariant**: 0 ≤ size ≤ capacity; `[0, size)` are the values.
> 4. **Why `vector` simplifies cleanup**: it owns the storage and releases it automatically on every exit.

Next: linked lists and structural invariants (S43).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Classify an error** as bounds, lifetime (dangling, use-after-free) or ownership (leak, double delete) (S12, S15–S17, S34).
> - **`new` / `delete` vs `new[]` / `delete[]`**, and `new int[n]` vs `new int[n]{}` (S9–S10).
> - **Point to the line where a leak happens** (S17, S35).
> - **Write the grow-by-copy code** in the safe order, and explain why copying precedes `delete[]` and why `capacity` is updated last (S19, S25–S26).
> - **Trace appends** with doubling: size, capacity and copies (S20, S23).
> - **Size–capacity invariant** (S21).
> - **Owner vs borrower**; why `vector` / `unique_ptr` (RAII) prevent leaks (S18, S30–S32).
> - **Pointers into a `vector` become invalid after it grows** (S3).

## Common misconceptions and important distinctions

- **"An index in range is safe."** Not after `delete[]`: that is a lifetime error (S12).
- **"Setting one pointer to `nullptr` makes everything safe."** Its aliases still dangle (S15).
- **"Two pointers, so delete twice."** One allocation, one release (S16).
- **"The program ended, so no leak matters."** The design is still wrong (S17).
- **"Update capacity first, then allocate."** A failed allocation leaves false metadata (S26).
- **"A pointer into a vector stays valid."** Growth may move the elements (S3).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Run-time size | validate n, then `new int[n]` | S5, S8 |
| Initialization | `new int[n]` garbage; `new int[n]{}` zeros | S9 |
| Release | `delete[]` for `new[]`; then `= nullptr` | S10 |
| Length | a pointer does not know it; pass n | S11 |
| Three failures | bounds, lifetime, ownership | S12, S15–S17 |
| Ownership | one owner releases; borrowers never delete | S18, S29 |
| Grow by copy | allocate, copy, delete old, update pointer and capacity | S19, S25 |
| Invariant | 0 ≤ size ≤ capacity | S21 |
| Doubling | average cost per append is constant (≤ 3) | S22–S24 |
| Guards | check before doubling; commit metadata last | S26, S36–S37 |
| RAII | `vector`, `unique_ptr` release automatically | S30–S32, S35 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **pointee** | the object a pointer points to |
| **lifetime** | the time during which an object exists and may be used |
| **dangling pointer** | a pointer to memory that has been released |
| **double deletion** | releasing the same memory twice |
| **memory leak** | memory that can no longer be reached and is never released |
| **owner / borrower** | the party responsible for releasing / a party that only uses |
| **capacity / size** | allocated slots / slots holding values |
| **amortized cost** | the average cost per operation over a long sequence |
| **RAII** | tying a resource to an object that releases it automatically |
| **`unique_ptr`** | a smart pointer that is the single owner of its memory |

## Review questions

1. What is the difference between `new int[n]` and `new int[n]{}`?
2. Why is `a[0]` invalid after `delete[] a`, even though 0 is a valid index?
3. In `int* p = new int[10]; p = new int[20];`, where is the leak?
4. Write the grow-by-copy code. Why must the copy happen before `delete[]`?
5. Starting at capacity 2 and doubling, what are size and capacity after 5 appends? How many values were copied?
6. Why is updating `capacity` before `new` dangerous?
7. What is wrong with the four lines of the bug-court code?
8. How does `std::vector` avoid leaks on early returns?

> [!question]- Short answers
> 1. The first leaves the elements uninitialized; the second sets them to 0 (S9).
> 2. The storage is no longer alive: a lifetime error (S12).
> 3. At `p = new int[20]`: the only pointer to the first array is overwritten (S17).
> 4. Allocate, copy, `delete[]` the old, update pointer and capacity; after `delete[]` the old values are gone (S19).
> 5. Size 5, capacity 8; 2 + 4 = 6 values copied (S20).
> 6. If `new` throws, `capacity` claims slots that do not exist (S26).
> 7. Out-of-bounds write, `delete` instead of `delete[]`, use after release (S34).
> 8. It releases its storage automatically when it goes out of scope, on every exit path (S30, S35).

## References

- Topic slides: `Programming: topic 6, updated (local source)` (*Topic 6 · Runtime size, lifetime, and safe resource management*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on pointers and the free store.
- Walter Savitch, *Absolute C++*: chapters on pointers and dynamic arrays.

Previous: [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] · Next: [[Library/programming-and-algorithms/linked-lists-doubly-and-circular|Lecture 8]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
