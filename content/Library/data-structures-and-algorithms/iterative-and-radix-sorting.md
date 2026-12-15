---
title: "Lecture 9 — Iterative and Radix Sorting"
note_id: data-structures-and-algorithms-iterative-and-radix-sorting
lang: en
type: article
description: "Compare key-comparison and data-movement costs across Insertion, Selection, and Bubble Sort, break the quadratic bottleneck with Shell Sort's diminishing increments, and sort fixed-width keys without key comparisons using LSD Radix Sort."
subject: data-structures-and-algorithms
order: 9
tags: ["data-structures", "algorithms", "sorting", "shell-sort", "radix-sort"]
sources:
  - "dbtien — Data Structures: Iterative & Radix Sorting (local lecture, slides 1–44)"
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
> **Page convention** — References like **(S12)** point to slide 12 of the 44-slide lecture deck.
> **Reading order** — Start with the sorting cost model (comparisons vs. data moves), then trace Insertion, Selection, and Bubble Sort on the same 8-element array to see how their trade-offs differ before moving to Shell Sort and LSD Radix Sort. Read the visible explanation of each mechanism before opening the collapsed `<details>` self-check boxes.
> **Lecture vs. Supplementary** — Main prose reconstructs the lecture's definitions, analogies, operation counts, and worked datasets. Callouts labeled **Supplementary** clarify operation-counting conventions (such as array shifts vs. temporary `key` assignments, and the slide's $4 \cdot N(N-1)/2$ combined tally for Bubble Sort), explain stability counterexamples, and analyze how data structures such as linked lists change movement costs.

> [!abstract] Source & scope
> Derived from *dbtien — Data Structures: Iterative & Radix Sorting (local lecture, slides 1–44)*. Covers internal vs. external sorting, sort keys and payloads, key-comparison vs. data-move efficiency, Insertion Sort, Selection Sort (max-to-back), Exchange/Bubble Sort (with early exit), Shell Sort with non-power-of-two increments `(5, 3, 1)`, and Least-Significant-Digit (LSD) Radix Sort on fixed-width strings. Divide-and-conquer $O(N \log N)$ sorts (Mergesort and Quicksort) appear in the next lecture. Author review is pending.

## Why this lecture matters

Suppose a program holds a table of student or customer records in memory and needs to support binary search, detect duplicates, or display records alphabetically **(S3–S5)**. Binary search requires the collection to be ordered by a chosen field—the **sort key**—so picking the right sorting algorithm governs how fast the system responds **(S4–S5)**.

At first glance, all simple iterative sorts look alike because each takes roughly $O(N^2)$ time in the worst case. Yet a single asymptotic label hides critical engineering differences:

- **Selection Sort** makes $\Theta(N^2)$ comparisons even on already-sorted input, yet performs only $O(N)$ data moves—making it attractive when records are huge structs and copying is expensive **(S18–S24)**.
- **Insertion Sort** and early-exit **Bubble Sort** drop to $O(N)$ comparisons on already-sorted data, yet behave very differently on nearly-sorted input and in how many assignments they perform **(S14, S28–S32)**.
- **Shell Sort** keeps Insertion Sort's simple structure while using diminishing gaps to move distant elements rapidly into neighborhood range before a final $h=1$ pass **(S33–S36)**.
- **Radix Sort** steps outside the comparison model altogether: by distributing keys into digit or character buckets from least significant to most significant position, it sorts fixed-width keys with **zero key comparisons** in $O(d(N+b))$ time **(S37–S44)**.

**Roadmap**

1. Frame the sorting problem: sort keys vs. payloads, internal vs. external sorting, and why cost counts both key comparisons and data moves **(S1–S6)**.
2. Trace and analyze Insertion Sort, Selection Sort, and Bubble Sort on `{29, 10, 14, 37, 13, 12, 30, 20}` and compare their best/worst behaviors **(S7–S32)**.
3. Break the one-step shifting bottleneck with Shell Sort, see why power-of-two gaps underperform, and trace `{29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11}` with increments `(5, 3, 1)` **(S33–S36)**.
4. Leave key comparisons behind with LSD Radix Sort, trace `{ABC, XYZ, BWZ, AAC, RLT, JBX, RDT, KLT, AEO, TLJ}`, and understand stability and memory trade-offs **(S37–S44)**.
5. Verify every pass trace and operation count with a sanitizer-checked C++17 program **(S9, S18, S28, S36, S39–S42)**.

**Prerequisites** — [[Library/programming-and-algorithms/arrays-and-indexed-data|Arrays and Indexed Data]] · [[Library/programming-and-algorithms/linked-lists-and-invariants|Linked Lists and Structural Invariants]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] (0-based array indexing, element shifting, pointer relinking, and loop invariants).

## 1. The sorting problem and cost model

*Theory — S1–S6*

### 1.1 Sort keys, payloads, and internal vs. external sorting

**Sorting** arranges a collection of data records into ascending or descending order **(S3)**. Each record typically stores multiple fields (for example, a person's name, ID number, and zip code), while an algorithm orders the entire table according to one designated field called the **sort key** **(S5)**. The remaining fields travel alongside the key as the record's **payload** (or satellite data). Separating key size from payload size matters directly for performance: comparing two short integer keys is cheap, whereas copying a 512-byte payload struct is expensive **(S24)**.

Algorithms also divide into two operational regimes based on where the data resides **(S4)**:

- **Internal sorting** assumes the entire dataset fits inside main memory (RAM), stored in an array or a Linear Linked List (LLL), so any element can be accessed directly in RAM **(S4)**. Every algorithm in this lesson is an internal sort.
- **External sorting** applies when the dataset exceeds available RAM (such as multi-gigabyte database tables) and must be staged in blocks across disk files **(S4)**, where disk I/O replaces RAM accesses as the dominant bottleneck.

> [!note] Supplementary — Stability on equal keys
> A sorting algorithm is **stable** if two records with equal sort keys retain their original relative order after sorting. Stability matters whenever you sort by a secondary key first and then by a primary key—and as Section 4 shows, stability is not merely nice to have for LSD Radix Sort; it is required for correctness.

### 1.2 Two cost axes: key comparisons and data moves

Efficiency in sorting is measured along two independent axes **(S6)**:

1. **Key comparisons ($C$):** how many times the algorithm tests `key_a > key_b` (or `<`) to determine relative order.
2. **Data moves ($M$):** how many times elements are copied, shifted, or swapped in memory.

| Regime | Typical asymptotic growth | Behavior at $N = 10{,}000$ (order of magnitude) | Algorithms in this lesson |
| --- | --- | --- | --- |
| Quadratic comparison | $O(N^2)$ | $\sim 10^8$ operations | Insertion, Selection, Bubble |
| Sub-quadratic gap sort | $O(N^{1.3})$ to $O(N^{1.5})$ (gap-dependent) | $\sim 10^5$–$10^6$ operations | Shell Sort (good gaps) |
| Linearithmic comparison | $O(N \log N)$ | $\sim 1.3 \times 10^5$ operations | Mergesort, Quicksort, Heapsort (next lesson) |
| Non-comparison linear | $O(d(N + b))$ ($O(N)$ for fixed $d, b$) | $\sim d \cdot N$ bucket moves | LSD Radix Sort |

<details>
<summary>Check yourself — Why can an algorithm with fewer comparisons still lose in wall-clock time if payloads are large?</summary>

Suppose each record is a 1 KB struct with a 4-byte integer ID key, and $N = 40$. Comparing two 4-byte integers takes a couple of CPU instructions, while copying a 1 KB struct moves 1,024 bytes across memory. An algorithm that performs 28 comparisons and 5 swaps (15 struct assignments) can beat an algorithm that performs 19 comparisons and 27 struct assignments, because the cost per data move dwarfs the cost per key comparison **(S18, S24)**.

</details>

## 2. Quadratic comparison sorts

*Theory — S7–S32*

All three basic iterative sorts—Insertion Sort, Selection Sort, and Bubble Sort—are traced in the lecture on the exact same 8-element array:

$$\text{Initial array: } [29,\; 10,\; 14,\; 37,\; 13,\; 12,\; 30,\; 20] \qquad (N = 8)$$

Tracing all three on identical input exposes how differently they spend comparisons and data moves **(S9, S18, S28)**.

### 2.1 Insertion Sort: growing a sorted prefix

Think of sorting a hand of playing cards one card at a time **(S7)**: you maintain a **sorted region** on the left and an **unsorted region** on the right **(S8)**. Initially, the first element (`a[0] = 29`) forms a trivially sorted 1-element prefix **(S9)**. In pass $i$ ($i = 1, 2, \dots, N-1$), the algorithm removes `key = a[i]`—the first element of the unsorted region—scans backward through the sorted prefix `a[0..i-1]`, shifts every element strictly greater than `key` one position to the right, and drops `key` into the opened slot **(S8–S12)**.

```cpp
// Right-to-left Insertion Sort: stable, O(N) on already-sorted input
for (int i = 1; i < n; ++i) {
    int key = a[i];
    int j = i - 1;
    while (j >= 0 && a[j] > key) {
        a[j + 1] = a[j]; // shift right by 1
        --j;
    }
    a[j + 1] = key;
}
```

Why does scanning **right-to-left** (starting at `j = i - 1` down toward `0`) matter so much **(S12, S14)**?

- On an **already-sorted** array, `a[i - 1] > key` is immediately `false` on the very first check! Pass $i$ performs **1 comparison** and **0 shifts**, giving $N - 1$ comparisons total—$O(N)$ best case **(S12, S14)**.
- By contrast, if you scanned **left-to-right** from `0` up to `i - 1` to locate the insertion spot on an already-sorted array, every item `a[0..i-1]` would satisfy `a[k] <= key`, forcing $i$ comparisons per pass and degrading even sorted input to $O(N^2)$ comparisons **(S12)**!
- On a **reverse-sorted** array, every element in `a[0..i-1]` is larger than `key`, so pass $i$ makes $i$ comparisons and $i$ shifts **(S10–S11)**. Summing over $i = 1 \dots N-1$ gives:

$$\sum_{k=1}^{N-1} k = \frac{N(N-1)}{2} = \frac{1}{2}N^2 - \frac{1}{2}N = O(N^2)$$

Adding the same $N(N-1)/2$ worst-case element shifts yields $N(N-1) = N^2 - N$ total comparisons plus shifts, still $O(N^2)$ **(S11, S13)**.

> [!note] Supplementary — Array shifts vs. Linear Linked Lists (S12, S14)
> In an array, shifting elements right moves only **1 position at a time**, so inserting a small late value can trigger up to $i$ element copies **(S10)**. In a **Linear Linked List (LLL)**, inserting a node at a known position takes $O(1)$ pointer reassignments with **zero payload movement** **(S14, S24)**. However, a singly linked list lacks backward pointers, so scanning from the front takes $O(i)$ pointer hops unless you maintain a tail shortcut or doubly linked pointers—which is why array Insertion Sort is already fast on small arrays ($N < 50$) and nearly-sorted inputs, whereas linked-list Insertion Sort eliminates expensive payload copies **(S14)**.

Let us trace Insertion Sort on the lecture's 8-element array **(S9)**:

| Pass ($i$) | Inserted `key` | Array state after pass (sorted prefix \| unsorted suffix) | Key comparisons | Element shifts |
| --- | --- | --- | --- | --- |
| Init | — | `[29 \| 10, 14, 37, 13, 12, 30, 20]` | 0 | 0 |
| 1 | `10` | `[10, 29 \| 14, 37, 13, 12, 30, 20]` | 1 (`29>10`) | 1 (`29`) |
| 2 | `14` | `[10, 14, 29 \| 37, 13, 12, 30, 20]` | 2 (`29>14`, `10>14` false) | 1 (`29`) |
| 3 | `37` | `[10, 14, 29, 37 \| 13, 12, 30, 20]` | 1 (`29>37` false) | 0 |
| 4 | `13` | `[10, 13, 14, 29, 37 \| 12, 30, 20]` | 4 (`37,29,14` > `13`; `10`) | 3 (`37,29,14`) |
| 5 | `12` | `[10, 12, 13, 14, 29, 37 \| 30, 20]` | 5 (`37,29,14,13` > `12`; `10`) | 4 (`37,29,14,13`) |
| 6 | `30` | `[10, 12, 13, 14, 29, 30, 37 \| 20]` | 2 (`37>30`; `29`) | 1 (`37`) |
| 7 | `20` | `[10, 12, 13, 14, 20, 29, 30, 37]` | 4 (`37,30,29` > `20`; `14`) | 3 (`37,30,29`) |
| **Total** | — | **Sorted** | **19** | **13** (+14 `key` saves/places = 27 writes) |

Notice **stability**: because the loop stops whenever `a[j] <= key` (using strict `>`), an equal key stops immediately to the right of earlier copies and preserves original relative order.

<details>
<summary>Check yourself — What happens to Insertion Sort's counts if the array is already sorted [10, 12, 13, 14, 20, 29, 30, 37]?</summary>

Each of the $N - 1 = 7$ passes compares `key` against its immediate left neighbor (`a[i - 1] > key`), finds it `false`, performs 0 shifts, and writes `key` back in place (or skips writing if `j + 1 == i`). That gives **7 comparisons** and **0 shifts**—strictly linear $O(N)$ comparisons **(S12, S14)**.

</details>

### 2.2 Selection Sort: minimizing data moves

Instead of inserting one card at a time into a growing prefix, imagine looking across all remaining cards, finding the **largest** key, and swapping it directly into the **last** position of the unsorted prefix **(S15–S17)**. Once placed, that largest item never needs to be inspected or moved again; the next pass searches the prefix of length one smaller (`0..last-1`) until only 1 item remains **(S16–S17)**.

Why is Selection Sort's cost profile completely insensitive to the input's initial order **(S20–S23)**?

- Finding the maximum across `0..last` has no early exit: pass 1 makes $N - 1$ comparisons, pass 2 makes $N - 2$ comparisons, and so on down to $1$, yielding **always** $N(N-1)/2$ key comparisons—even if the array starts completely sorted **(S20, S23)**!
- On the other hand, Selection Sort performs **at most one swap per pass**, for $N - 1$ swaps total **(S21)**. Using a temporary variable, each swap takes 3 assignments (3 data moves), giving at most $3(N - 1)$ moves—strictly $O(N)$ data moves **(S21, S24)**! Adding comparisons and worst-case moves yields **(S22)**:

$$T_{\text{sel}}(N) = \frac{N(N-1)}{2} + 3(N-1) = \frac{1}{2}N^2 + \frac{5}{2}N - 3 = O(N^2)$$

Let us trace Selection Sort (max-to-back) on `{29, 10, 14, 37, 13, 12, 30, 20}` **(S18)**:

| Pass | Unsorted prefix (`0..last`) | Max value & index | Action | Array after pass (unsorted \| sorted suffix) | Comparisons |
| --- | --- | --- | --- | --- | --- |
| Init | `0..7` | — | — | `[29, 10, 14, 37, 13, 12, 30, 20]` | 0 |
| 1 | `0..7` | `37` (idx 3) | swap idx 3 & 7 | `[29, 10, 14, 20, 13, 12, 30 \| 37]` | 7 |
| 2 | `0..6` | `30` (idx 6) | already at idx 6 | `[29, 10, 14, 20, 13, 12 \| 30, 37]` | 6 |
| 3 | `0..5` | `29` (idx 0) | swap idx 0 & 5 | `[12, 10, 14, 20, 13 \| 29, 30, 37]` | 5 |
| 4 | `0..4` | `20` (idx 3) | swap idx 3 & 4 | `[12, 10, 14, 13 \| 20, 29, 30, 37]` | 4 |
| 5 | `0..3` | `14` (idx 2) | swap idx 2 & 3 | `[12, 10, 13 \| 14, 20, 29, 30, 37]` | 3 |
| 6 | `0..2` | `13` (idx 2) | already at idx 2 | `[12, 10 \| 13, 14, 20, 29, 30, 37]` | 2 |
| 7 | `0..1` | `12` (idx 0) | swap idx 0 & 1 | `[10 \| 12, 13, 14, 20, 29, 30, 37]` | 1 |
| **Total** | — | — | **5 swaps** (15 writes) | **Sorted** | **28** |

> [!note] Supplementary — Why array Selection Sort is unstable
> Standard in-place Selection Sort is **unstable** because a long-distance swap can leap an earlier equal key over a later one. Take `[5a, 5b, 4]` under max-to-back Selection Sort (`if (a[j] > a[max_idx])`): Pass 1 sees `max_idx = 0` (`5a`), swaps index `0` with index `2` (`4`), producing `[4, 5b, 5a]`—now `5b` precedes `5a`. (Similarly, min-to-front Selection Sort turns `[5a, 5b, 2]` into `[2, 5b, 5a]`.)

### 2.3 Bubble Sort (Exchange Sort): adjacent swaps and early exit

**Bubble Sort** (also called **Exchange Sort**) repeatedly scans adjacent pairs `(a[j], a[j+1])` and swaps any out-of-order pair **(S25–S26)**. After pass 1, the largest element has "bubbled" up to the end (`a[N-1]`), so pass 2 stops one element earlier, and so on for at most $N - 1$ passes **(S27, S29)**.

Adding an **early-exit flag** (`swapped`) transforms its best case **(S28, S32)**:

- **Best case (already sorted):** Pass 1 compares all $N - 1$ adjacent pairs, makes **0 swaps**, observes `swapped == false`, and terminates immediately in $O(N)$ time **(S28, S32)**.
- **Worst case (reverse sorted):** Pass 1 makes $N - 1$ comparisons and $N - 1$ swaps, pass 2 makes $N - 2$ comparisons and $N - 2$ swaps, and so on, totaling $N(N-1)/2$ comparisons **and** $N(N-1)/2$ swaps **(S30–S31)**. Because each swap performs 3 assignments, total comparisons plus data moves reaches **(S30)**:

$$T_{\text{bub,worst}}(N) = \frac{N(N-1)}{2} + 3 \cdot \frac{N(N-1)}{2} = 2N(N-1) = 2N^2 - 2N = O(N^2)$$

> [!note] Supplementary — Decoding the lecture's `N*(N-1)/2*4` formula (S30)
> Slide 30 writes `N*(N-1)/2*4` (`= 2N*N - 2*N`) when combining comparisons and moves. That factor of `4` equals **1 comparison + 3 data assignments per out-of-order adjacent pair** in the worst case ($1 + 3 = 4$). Unlike Selection Sort ($O(N)$ moves) or Insertion Sort (1 shift per moved element), Bubble Sort pays 3 assignments *per adjacent step*, making it perform up to $3\times$ as many writes as Insertion Sort on reverse-sorted arrays **(S31, S33)**.

Let us trace Bubble Sort with early exit on `{29, 10, 14, 37, 13, 12, 30, 20}` **(S28)**:

| Pass | Unsorted prefix checked | Array state after pass (unsorted \| bubbled suffix) | Comparisons | Swaps |
| --- | --- | --- | --- | --- |
| Init | — | `[29, 10, 14, 37, 13, 12, 30, 20]` | 0 | 0 |
| 1 | pairs `0..6` | `[10, 14, 29, 13, 12, 30, 20 \| 37]` | 7 | 6 |
| 2 | pairs `0..5` | `[10, 14, 13, 12, 29, 20 \| 30, 37]` | 6 | 3 |
| 3 | pairs `0..4` | `[10, 13, 12, 14, 20 \| 29, 30, 37]` | 5 | 3 |
| 4 | pairs `0..3` | `[10, 12, 13, 14 \| 20, 29, 30, 37]` | 4 | 1 |
| 5 | pairs `0..2` | `[10, 12, 13, 14, 20, 29, 30, 37]` (`swapped=false`) | 3 | 0 |
| **Total** | — | **Early exit after pass 5** | **25** | **13** (39 writes) |

### 2.4 Comparing the three quadratic sorts

| Algorithm | Best-case comparisons | Worst-case comparisons | Worst-case data moves (array) | Stable? | When it wins among $O(N^2)$ |
| --- | --- | --- | --- | --- | --- |
| **Insertion Sort** | $N - 1$ ($O(N)$) | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $\frac{N(N-1)}{2}$ shifts ($O(N^2)$) | Yes | Small ($N < 50$) or nearly-sorted inputs; tiny constant factor |
| **Selection Sort** | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $3(N-1)$ assignments ($O(N)$) | No | Large payload structs where writes/swaps dominate key comparisons |
| **Bubble Sort** (early exit) | $N - 1$ ($O(N)$) | $\frac{N(N-1)}{2}$ ($O(N^2)$) | $\frac{3N(N-1)}{2}$ assignments ($O(N^2)$) | Yes | Pedagogical baseline; rarely beats Insertion Sort in practice |

<details>
<summary>Check yourself — On the reversed array [37, 30, 29, 20, 14, 13, 12, 10], which of the three does the fewest element writes, and how many?</summary>

**Selection Sort** does the fewest element writes: with `last` from `7` down to `1`, it swaps `(37,10)`, `(30,12)`, `(29,13)`, and `(20,14)`—just **4 non-trivial swaps = 12 writes** (or at most $3 \times 7 = 21$ if self-swaps are executed). By contrast, Insertion Sort does 28 shifts + 14 `key` saves/places = **42 writes**, and Bubble Sort does 28 swaps $\times 3 =$ **84 writes**, even though all three perform **28 comparisons**!

</details>

## 3. Shell Sort: breaking the one-step bottleneck

*Theory — S33–S36*

### 3.1 Diminishing increments and why powers of two underperform

Look at why the three quadratic sorts stall on large arrays **(S33)**:

- Selection Sort moves items efficiently ($O(N)$), yet always runs $O(N^2)$ redundant comparisons.
- Insertion Sort runs in $O(N)$ when data is already nearly sorted, yet moves out-of-place items **only one position at a time**—so a small key near the end must march left step by step **(S10, S33)**.
- Bubble Sort suffers from both $O(N^2)$ comparisons and heavy adjacent swap traffic **(S33)**.

**Shell Sort** (diminishing increment sort, Donald Shell, 1959) fixes Insertion Sort's one-step bottleneck directly **(S34)**. Instead of immediately comparing adjacent elements ($h = 1$), it chooses a shrinking sequence of **increments** (gaps) $h_1 > h_2 > \dots > h_k = 1$. For each gap $h$, it runs Insertion Sort independently on the $h$ interleaved subsequences `(0, h, 2h, ...)`, `(1, h+1, 2h+1, ...)`, and so on **(S34)**. Early large gaps allow small values stuck near the back to leap dozens of indices in a single move; by the time the **mandatory final increment $h = 1$** runs **(S36)**, the array is already nearly sorted, so plain Insertion Sort finishes quickly!

Why should we **avoid power-of-two increments** such as `(8, 4, 2, 1)` **(S35)**?

Suppose you use `8, 4, 2, 1`. During $h = 8$, $h = 4$, and $h = 2$, every increment is even! Therefore:
- Even indices `{0, 2, 4, 6, ...}` are **only ever compared against even indices**.
- Odd indices `{1, 3, 5, 7, ...}` are **only ever compared against odd indices**.

If all small numbers happen to sit at odd indices and all large numbers at even indices, passes `8`, `4`, and `2` never compare a single small number against a single large number! The two halves stay completely isolated until the final $h = 1$ pass, dumping the entire cross-parity cleanup onto plain Insertion Sort **(S35)**. Choosing increments that are **not multiples of each other** (ideally coprime, such as `(5, 3, 1)` or Knuth/Hibbard/Ciura sequences) mixes different residue classes on every pass so every element receives fresh ordering information before $h = 1$ **(S35)**.

### 3.2 Tracing the 12-element slide example with gaps (5, 3, 1)

The lecture extends the earlier 8-element array to 12 items and applies gaps **`5`, `3`, `1`** **(S36)**:

$$[29,\; 10,\; 14,\; 37,\; 13,\; 12,\; 30,\; 20,\; 50,\; 5,\; 75,\; 11] \qquad (N = 12)$$

Let us trace each gap pass by grouping indices modulo $h$:

1. **Gap $h = 5$ (five interleaved subsequences):**
   - Indices `0, 5, 10`: `[29, 12, 75]` $\to$ `[12, 29, 75]`
   - Indices `1, 6, 11`: `[10, 30, 11]` $\to$ `[10, 11, 30]`
   - Indices `2, 7`: `[14, 20]` $\to$ `[14, 20]`
   - Indices `3, 8`: `[37, 50]` $\to$ `[37, 50]`
   - Indices `4, 9`: `[13, 5]` $\to$ `[5, 13]`
   - **Array after $h = 5$:** `[12, 10, 14, 37, 5, 29, 11, 20, 50, 13, 75, 30]`
   - Notice how `5` jumped 5 spots (index `9` $\to$ `4`), `12` jumped 5 spots (`5` $\to$ `0`), and `11` jumped 5 spots (`11` $\to$ `6`) in just one comparison each!

2. **Gap $h = 3$ (three interleaved subsequences on the 5-sorted array):**
   - Indices `0, 3, 6, 9`: `[12, 37, 11, 13]` $\to$ `[11, 12, 13, 37]`
   - Indices `1, 4, 7, 10`: `[10, 5, 20, 75]` $\to$ `[5, 10, 20, 75]`
   - Indices `2, 5, 8, 11`: `[14, 29, 50, 30]` $\to$ `[14, 29, 30, 50]`
   - **Array after $h = 3$:** `[11, 5, 14, 12, 10, 29, 13, 20, 30, 37, 75, 50]`
   - Every element is now within **at most 2 positions** of its final sorted slot!

3. **Gap $h = 1$ (plain Insertion Sort on the 3-sorted array):**
   - `5` moves left 1 step past `11`; `12` moves left 1 step past `14`; `10` moves left 3 steps past `14, 12, 11`; `13` moves left 2 steps past `29, 14`; `20` moves left 1 step past `29`; `50` moves left 1 step past `75`.
   - **Final sorted array:** `[5, 10, 11, 12, 13, 14, 20, 29, 30, 37, 50, 75]`.

Even on just $N = 12$ items, Shell Sort reduces actual element shifts from **31** (plain Insertion Sort) down to **17**. Once $N$ grows to 200 reversed elements, as Section 5 confirms in C++17, Shell Sort slashes comparisons from **19,900** to **1,381** and shifts from **19,900** to **450**—a $44\times$ drop in element shifts!

<details>
<summary>Check yourself — Why must the final increment in Shell Sort always equal 1, and what happens if you stop at h = 2?</summary>

A pass with increment $h > 1$ only guarantees that every $h$-spaced subsequence is sorted (`a[i] <= a[i + h]`); it says nothing about adjacent elements `a[i]` and `a[i + 1]`. For example, stopping after `h = 3` above leaves `[11, 5, 14, 12, 10, ...]`, where `11 > 5` and `14 > 12`. The final $h = 1$ pass is what makes the entire array globally sorted **(S36)**.

</details>

## 4. Radix Sort: sorting without key comparisons

*Theory — S37–S44*

### 4.1 From playing cards to LSD string buckets

Every comparison-based sort faces an information-theoretic lower bound of $\Omega(N \log N)$ key comparisons in the worst case (examined in the next lecture). **Radix Sort** sidesteps that lower bound completely by never comparing two keys against each other **(S43)**! Instead, it treats each key as a sequence of $d$ digits or characters in some base (radix) $b$, and repeatedly distributes elements into $b$ **buckets** (groups) **(S37–S39)**.

Consider the lecture's two-pass playing-card analogy **(S37–S38)**:

1. **Pass 1 (least significant key: rank):** Deal the cards into **13 rank groups** ordered `2, 3, ..., 10, J, Q, K, A`, then stack the groups face down with `2`s on top and `A`s on the bottom **(S37)**.
2. **Pass 2 (most significant key: suit):** Pick up the deck from top to bottom and deal each card into **4 suit groups** (`clubs`, `diamonds`, `hearts`, `spades`), placing each card **at the back** of its suit group so the rank order built in Pass 1 is preserved **(S38)**.

Collecting the 4 suit stacks produces a completely sorted deck! Notice the two crucial design rules:
- We process positions from **Least Significant Digit/position (LSD)** to **Most Significant Digit/position (MSD)** **(S37–S39)**.
- Each bucket collection **must be stable** (FIFO—first in, first out), preserving the relative order established by earlier passes **(S40–S41)**.

### 4.2 Tracing the 10-string slide example and stability

Let us trace LSD Radix Sort on the lecture's 10 three-letter uppercase strings ($N = 10$, width $d = 3$, radix $b = 26$) **(S39–S42)**:

`ABC, XYZ, BWZ, AAC, RLT, JBX, RDT, KLT, AEO, TLJ`

```mermaid
flowchart TD
  Init["Init: ABC, XYZ, BWZ, AAC, RLT, JBX, RDT, KLT, AEO, TLJ"] --> P2["Pass 1 - Pos 2 (6 buckets): C, J, O, T, X, Z"]
  P2 --> R2["After Pos 2: ABC, AAC, TLJ, AEO, RLT, RDT, KLT, JBX, XYZ, BWZ"]
  R2 --> P1["Pass 2 - Pos 1 (7 buckets): A, B, D, E, L, W, Y"]
  P1 --> R1["After Pos 1: AAC, ABC, JBX, RDT, AEO, TLJ, RLT, KLT, BWZ, XYZ"]
  R1 --> P0["Pass 3 - Pos 0 (7 buckets): A, B, J, K, R, T, X"]
  P0 --> R0["Sorted: AAC, ABC, AEO, BWZ, JBX, KLT, RDT, RLT, TLJ, XYZ"]
```

Let us read the three passes step by step and verify why stability is mandatory at every step:

1. **Pass 1 — Rightmost letter (index 2, LSD) (S39–S40):**
   Six distinct ending letters appear (`C, J, O, T, X, Z`), forming **6 non-empty buckets** **(S39)**:
   - `C`: `ABC, AAC`
   - `J`: `TLJ`
   - `O`: `AEO`
   - `T`: `RLT, RDT, KLT`
   - `X`: `JBX`
   - `Z`: `XYZ, BWZ`
   - **Combined list:** `ABC, AAC, TLJ, AEO, RLT, RDT, KLT, JBX, XYZ, BWZ` **(S40)**

2. **Pass 2 — Middle letter (index 1) (S41):**
   Scan the Pass 1 result from left to right and append each string to the bucket for its middle letter (`A, B, D, E, L, W, Y`—7 non-empty buckets):
   - `A`: `AAC`
   - `B`: `ABC, JBX` (`ABC` preceded `JBX` in Pass 1, so `ABC` stays first!)
   - `D`: `RDT`
   - `E`: `AEO`
   - `L`: `TLJ, RLT, KLT` (notice `TLJ` ended in `J`, while `RLT` and `KLT` ended in `T`, so Pass 1 placed `TLJ` ahead of `RLT` and `KLT`, and stability keeps `TLJ, RLT, KLT` in exact suffix order!)
   - `W`: `BWZ`
   - `Y`: `XYZ`
   - **Combined list:** `AAC, ABC, JBX, RDT, AEO, TLJ, RLT, KLT, BWZ, XYZ` **(S41)**

3. **Pass 3 — First letter (index 0, MSD) (S42):**
   Scan the Pass 2 result from left to right and bucket by the first letter (`A, B, J, K, R, T, X`):
   - `A`: `AAC, ABC, AEO` (already ordered `AA < AB < AE` from Pass 2!)
   - `B`: `BWZ`
   - `J`: `JBX`
   - `K`: `KLT`
   - `R`: `RDT, RLT` (already ordered `RD < RL` from Pass 2!)
   - `T`: `TLJ`
   - `X`: `XYZ`
   - **Final sorted list:** `AAC, ABC, AEO, BWZ, JBX, KLT, RDT, RLT, TLJ, XYZ` **(S42)**

What if strings have **varying lengths** (e.g., `"A"` and `"AB"`)? Treat shorter strings as **right-padded with blanks** (where blank sorts before `'A'`) so every key shares the maximum width $d$ **(S42)**.

<details>
<summary>Check yourself — What breaks if Pass 2 puts strings into each bucket using a LIFO stack instead of a FIFO queue?</summary>

Suppose Pass 2 pushed onto a LIFO stack for bucket `'L'`: `TLJ`, then `RLT`, then `KLT` would come out reversed as `KLT, RLT, TLJ`. Then Pass 3 would keep `'K'`, `'R'`, `'T'` separate, wait—what about bucket `'A'` in Pass 3? If Pass 3 popped `'A'` in LIFO order, `AAC, ABC, AEO` would come out as `AEO, ABC, AAC`—completely unsorted! Stability (FIFO bucket order) is the invariant that carries lower-digit ordering up through higher-digit passes **(S40–S41)**.

</details>

### 4.3 Complexity, data structures, and boundaries

Each of the $d$ passes makes $N$ moves to place all items into the $b$ buckets, iterates over all $b$ buckets, and makes $N$ moves to collect them back into a single sequence **(S43)**:

$$T_{\text{radix}}(N, d, b) = \Theta\bigl(d(N + b)\bigr)$$

Notice three critical consequences **(S43–S44)**:

1. **Zero key comparisons:** Radix Sort achieves $O(N)$ scaling whenever the key width $d$ and radix $b$ are fixed constants (for example, 32-bit integers split into four 8-bit bytes give $d = 4$, $b = 256$) **(S43)**.
2. **Input-independent runtime:** Best case, average case, and worst case all perform the exact same $2 \cdot d \cdot N$ element moves and $d \cdot b$ bucket scans **(S44)**.
3. **Why linked lists suit Radix Sort better than static arrays:** If each of the $b$ buckets is implemented as a fixed-size array, every bucket must reserve space for up to $N$ elements in the worst case (when all $N$ keys share the same digit), costing $O(b \cdot N)$ auxiliary memory **(S44)**! Implementing each bucket as a **linked-list queue** (head + tail pointer) or a dynamically sized counting-sort offset array avoids wasting $O(b \cdot N)$ memory **(S44)**.

> [!note] Supplementary — When Radix Sort stops being $O(N)$
> If keys are arbitrary-length strings whose length $d$ grows with $N$ (for instance, $d = \Omega(\log N)$ for distinct keys of unbounded length, or long URLs), then $O(d(N + b))$ is no longer strictly $O(N)$ and right-padding short strings wastes work on blank positions. Likewise, Radix Sort requires keys to decompose into positional digits or characters—it cannot sort opaque objects that expose only a generic `operator<` comparator.

## 5. Practice — Runnable C++17 verification and cost counts

*Practice source — Lecture worked traces (S9, S18, S28, S36, S39–S42) verified in C++17*

Before running the code below, predict two outcomes:
1. On the 12-item Shell Sort dataset, will Shell Sort (`5, 3, 1`) or plain Insertion Sort perform fewer **element shifts**?
2. On a reversed 200-element array, by roughly what factor will Shell Sort reduce element shifts compared to Insertion Sort?

The following self-contained C++17 program runs Insertion Sort, Selection Sort, Bubble Sort, Shell Sort, and LSD Radix Sort on the exact slide datasets, plus a reversed $N = 200$ stress test comparing Shell Sort against plain Insertion Sort. It compiles cleanly with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`.

```cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Metrics {
    long long comparisons = 0;
    long long shifts_or_swaps = 0; // element shifts (Insertion/Shell) or swaps (Selection/Bubble)
    long long writes = 0;          // total array/temp element assignments
};

void print_ints(const std::vector<int>& a, const std::string& label) {
    std::cout << label << ": [";
    for (std::size_t i = 0; i < a.size(); ++i) {
        std::cout << a[i] << (i + 1 < a.size() ? ", " : "");
    }
    std::cout << "]\n";
}

Metrics insertion_sort(std::vector<int> a, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Insertion init  ");
    for (int i = 1; i < n; ++i) {
        int key = a[i];
        ++m.writes;
        int j = i - 1;
        while (j >= 0) {
            ++m.comparisons;
            if (a[j] > key) {
                a[j + 1] = a[j];
                ++m.shifts_or_swaps;
                ++m.writes;
                --j;
            } else {
                break;
            }
        }
        a[j + 1] = key;
        ++m.writes;
        if (verbose) print_ints(a, "Insertion pass " + std::to_string(i));
    }
    return m;
}

Metrics selection_sort(std::vector<int> a, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Selection init  ");
    for (int last = n - 1; last >= 1; --last) {
        int max_idx = 0;
        for (int j = 1; j <= last; ++j) {
            ++m.comparisons;
            if (a[j] > a[max_idx]) {
                max_idx = j;
            }
        }
        if (max_idx != last) {
            std::swap(a[max_idx], a[last]);
            ++m.shifts_or_swaps;
            m.writes += 3;
        }
        if (verbose) print_ints(a, "Selection pass " + std::to_string(n - last));
    }
    return m;
}

Metrics bubble_sort(std::vector<int> a, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Bubble init     ");
    for (int pass = 0; pass < n - 1; ++pass) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - pass; ++j) {
            ++m.comparisons;
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                ++m.shifts_or_swaps;
                m.writes += 3;
                swapped = true;
            }
        }
        if (verbose) print_ints(a, "Bubble pass " + std::to_string(pass + 1) + "   ");
        if (!swapped) break;
    }
    return m;
}

Metrics shell_sort(std::vector<int> a, const std::vector<int>& gaps, bool verbose) {
    Metrics m;
    const int n = static_cast<int>(a.size());
    if (verbose) print_ints(a, "Shell init ");
    for (int gap : gaps) {
        for (int i = gap; i < n; ++i) {
            int key = a[i];
            ++m.writes;
            int j = i - gap;
            while (j >= 0) {
                ++m.comparisons;
                if (a[j] > key) {
                    a[j + gap] = a[j];
                    ++m.shifts_or_swaps;
                    ++m.writes;
                    j -= gap;
                } else {
                    break;
                }
            }
            a[j + gap] = key;
            ++m.writes;
        }
        if (verbose) print_ints(a, "Shell gap " + std::to_string(gap));
    }
    return m;
}

long long radix_sort_lsd(std::vector<std::string> a, bool verbose) {
    if (a.empty()) return 0;
    const int d = static_cast<int>(a[0].size());
    long long moves = 0;
    for (int pos = d - 1; pos >= 0; --pos) {
        std::vector<std::vector<std::string>> buckets(26);
        int used = 0;
        for (const std::string& s : a) {
            int b = s[pos] - 'A';
            if (buckets[b].empty()) ++used;
            buckets[b].push_back(s);
            ++moves;
        }
        std::size_t idx = 0;
        for (int b = 0; b < 26; ++b) {
            for (const std::string& s : buckets[b]) {
                a[idx++] = s;
                ++moves;
            }
        }
        if (verbose) {
            std::cout << "Radix pos " << pos << " (" << used << " buckets): ";
            for (std::size_t i = 0; i < a.size(); ++i) {
                std::cout << a[i] << (i + 1 < a.size() ? ", " : "");
            }
            std::cout << "\n";
        }
    }
    return moves;
}

int main() {
    const std::vector<int> slide8 = {29, 10, 14, 37, 13, 12, 30, 20};
    auto m_ins = insertion_sort(slide8, true);
    std::cout << "Insertion summary: cmp=" << m_ins.comparisons
              << ", shifts=" << m_ins.shifts_or_swaps << ", writes=" << m_ins.writes << "\n\n";

    auto m_sel = selection_sort(slide8, true);
    std::cout << "Selection summary: cmp=" << m_sel.comparisons
              << ", swaps=" << m_sel.shifts_or_swaps << ", writes=" << m_sel.writes << "\n\n";

    auto m_bub = bubble_sort(slide8, true);
    std::cout << "Bubble summary   : cmp=" << m_bub.comparisons
              << ", swaps=" << m_bub.shifts_or_swaps << ", writes=" << m_bub.writes << "\n\n";

    const std::vector<int> slide12 = {29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11};
    auto m_sh = shell_sort(slide12, {5, 3, 1}, true);
    auto m_in12 = insertion_sort(slide12, false);
    std::cout << "Shell (12 items) : cmp=" << m_sh.comparisons
              << ", shifts=" << m_sh.shifts_or_swaps << ", writes=" << m_sh.writes << "\n";
    std::cout << "Insert (12 items): cmp=" << m_in12.comparisons
              << ", shifts=" << m_in12.shifts_or_swaps << ", writes=" << m_in12.writes << "\n\n";

    std::vector<int> rev200(200);
    for (int i = 0; i < 200; ++i) rev200[i] = 200 - i;
    auto sh200 = shell_sort(rev200, {79, 29, 11, 5, 3, 1}, false);
    auto in200 = insertion_sort(rev200, false);
    std::cout << "Reversed N=200 Shell : cmp=" << sh200.comparisons
              << ", shifts=" << sh200.shifts_or_swaps << "\n";
    std::cout << "Reversed N=200 Insert: cmp=" << in200.comparisons
              << ", shifts=" << in200.shifts_or_swaps << "\n\n";

    const std::vector<std::string> slide_strs = {
        "ABC", "XYZ", "BWZ", "AAC", "RLT", "JBX", "RDT", "KLT", "AEO", "TLJ"
    };
    long long r_moves = radix_sort_lsd(slide_strs, true);
    std::cout << "Radix summary: cmp=0, moves=" << r_moves << "\n";
    return 0;
}

/* Verified stdout (g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined):
Insertion init  : [29, 10, 14, 37, 13, 12, 30, 20]
Insertion pass 1: [10, 29, 14, 37, 13, 12, 30, 20]
Insertion pass 2: [10, 14, 29, 37, 13, 12, 30, 20]
Insertion pass 3: [10, 14, 29, 37, 13, 12, 30, 20]
Insertion pass 4: [10, 13, 14, 29, 37, 12, 30, 20]
Insertion pass 5: [10, 12, 13, 14, 29, 37, 30, 20]
Insertion pass 6: [10, 12, 13, 14, 29, 30, 37, 20]
Insertion pass 7: [10, 12, 13, 14, 20, 29, 30, 37]
Insertion summary: cmp=19, shifts=13, writes=27

Selection init  : [29, 10, 14, 37, 13, 12, 30, 20]
Selection pass 1: [29, 10, 14, 20, 13, 12, 30, 37]
Selection pass 2: [29, 10, 14, 20, 13, 12, 30, 37]
Selection pass 3: [12, 10, 14, 20, 13, 29, 30, 37]
Selection pass 4: [12, 10, 14, 13, 20, 29, 30, 37]
Selection pass 5: [12, 10, 13, 14, 20, 29, 30, 37]
Selection pass 6: [12, 10, 13, 14, 20, 29, 30, 37]
Selection pass 7: [10, 12, 13, 14, 20, 29, 30, 37]
Selection summary: cmp=28, swaps=5, writes=15

Bubble init     : [29, 10, 14, 37, 13, 12, 30, 20]
Bubble pass 1   : [10, 14, 29, 13, 12, 30, 20, 37]
Bubble pass 2   : [10, 14, 13, 12, 29, 20, 30, 37]
Bubble pass 3   : [10, 13, 12, 14, 20, 29, 30, 37]
Bubble pass 4   : [10, 12, 13, 14, 20, 29, 30, 37]
Bubble pass 5   : [10, 12, 13, 14, 20, 29, 30, 37]
Bubble summary   : cmp=25, swaps=13, writes=39

Shell init : [29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11]
Shell gap 5: [12, 10, 14, 37, 5, 29, 11, 20, 50, 13, 75, 30]
Shell gap 3: [11, 5, 14, 12, 10, 29, 13, 20, 30, 37, 75, 50]
Shell gap 1: [5, 10, 11, 12, 13, 14, 20, 29, 30, 37, 50, 75]
Shell (12 items) : cmp=39, shifts=17, writes=71
Insert (12 items): cmp=40, shifts=31, writes=53

Reversed N=200 Shell : cmp=1381, shifts=450
Reversed N=200 Insert: cmp=19900, shifts=19900

Radix pos 2 (6 buckets): ABC, AAC, TLJ, AEO, RLT, RDT, KLT, JBX, XYZ, BWZ
Radix pos 1 (7 buckets): AAC, ABC, JBX, RDT, AEO, TLJ, RLT, KLT, BWZ, XYZ
Radix pos 0 (7 buckets): AAC, ABC, AEO, BWZ, JBX, KLT, RDT, RLT, TLJ, XYZ
Radix summary: cmp=0, moves=60
*/
```

Notice two insights from comparing the program output against our hand analysis:
- On $N = 12$, Shell Sort cuts actual element shifts nearly in half (**17 vs. 31**), though saving/restoring `key` across three outer gap passes makes total `writes` slightly higher (**71 vs. 53**). That confirms **(S14)**: for tiny arrays ($N < 50$), plain Insertion Sort is already competitive, whereas at $N = 200$ reversed elements, Shell Sort's jump from **19,900** shifts down to **450** shifts shows why diminishing increments win decisively as $N$ scales.
- Every single pass array on `{29, 10, 14, 37, 13, 12, 30, 20}`, `{29, 10, 14, 37, 13, 12, 30, 20, 50, 5, 75, 11}`, and `{ABC, ..., TLJ}` matches our hand trace element for element.

## Common misconceptions and important distinctions

- **Confusing comparisons with total cost** — Selection Sort and Insertion Sort both run in $O(N^2)$ worst-case time, yet Selection Sort makes $O(N)$ data moves while Insertion Sort makes $O(N^2)$ shifts; conversely, on already-sorted input Selection Sort still makes $N(N-1)/2$ comparisons while Insertion Sort makes only $N - 1$ **(S14, S20–S24)**.
- **Thinking Bubble Sort is always $O(N^2)$** — Without an early-exit flag, Bubble Sort always runs $N(N-1)/2$ comparisons; with an early-exit `swapped` flag, sorted input takes 1 pass ($N - 1$ comparisons, $O(N)$) **(S28, S32)**.
- **Assuming Selection Sort is stable** — Long-distance swaps in array-based Selection Sort can leap an equal key over another equal key (e.g., `[5a, 5b, 4]` $\to$ `[4, 5b, 5a]`).
- **Using power-of-two gaps in Shell Sort** — Increments such as `(8, 4, 2, 1)` keep even and odd indices segregated until $h = 1$, nullifying much of the preprocessing benefit **(S35)**.
- **Running LSD Radix Sort without stability (or thinking it beats $\Omega(N \log N)$ unconditionally)** — Unstable bucket collection breaks multi-digit tie-breaking, and variable-length keys with $d = \Omega(\log N)$ or opaque comparison-only objects fall outside Radix Sort's $O(N)$ fixed-width regime **(S40–S44)**.

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How do we measure sorting efficiency? | Count both **key comparisons** and **data moves** separately | Always; payload size dictates how costly moves are relative to comparisons |
| When should we prefer **Insertion Sort**? | Stable, $O(N)$ best case via right-to-left scan, tiny constant factor | Small arrays ($N < 50$) or nearly-sorted data |
| When does **Selection Sort** beat Insertion Sort? | Always $O(N^2)$ comparisons, but only $O(N)$ swaps ($3(N-1)$ moves) | Large payload structs where writes are much costlier than comparisons |
| Why does **Shell Sort** outperform quadratic sorts? | $h$-sorting shrinks long inversions quickly before a final $h=1$ pass | Medium-to-large arrays using non-multiple gaps ending in $1$ |
| How does **LSD Radix Sort** sort with 0 key comparisons? | Stable bucket distribution from LSD to MSD in $O(d(N+b))$ time | Fixed-width digit/string keys with small radix $b$ (linked buckets avoid $O(bN)$ waste) |

## Key terms

| Term | Meaning |
| --- | --- |
| **Sort key** | The specific field of each record used to determine ordering (distinct from payload fields) |
| **Internal vs. external sorting** | Sorting entirely in RAM (arrays/linked lists) vs. staging oversized files across disk storage |
| **Stability** | Preserving the original relative order of records that have equal sort keys |
| **Insertion Sort** | Iterative sort growing a sorted prefix by shifting larger items right one slot at a time |
| **Selection Sort** | Iterative sort repeatedly finding the maximum (or minimum) key and swapping once per pass |
| **Exchange (Bubble) Sort** | Iterative sort comparing and swapping adjacent out-of-order pairs, optionally stopping early when a pass makes 0 swaps |
| **Shell Sort** | Diminishing-increment Insertion Sort with non-multiple gaps ending at $h = 1$ |
| **LSD Radix Sort** | Non-comparison sort stably bucketing fixed-width keys from least-significant to most-significant position |

## Review questions

1. Explain the difference between **sort key** and **payload**, and between **internal** and **external** sorting.
2. Why can Selection Sort outperform Insertion Sort on an array of 100 large structs even though Selection Sort performs more key comparisons on typical inputs?
3. Why does right-to-left comparison make Insertion Sort $O(N)$ on an already-sorted array, whereas left-to-right scanning degrades even sorted input to $O(N^2)$ comparisons?
4. Trace **Selection Sort (max-to-back)** on `[18, 42, 7, 42, 15]` (with tie-breaking keeping the first maximum when scanning `>`). Does it preserve the relative order of the two `42`s?
5. Trace **Bubble Sort (with early exit)** on `[10, 20, 15, 30, 40]` and state the exact number of passes, comparisons, and swaps.
6. Compute the exact comparison count and worst-case assignment count for Bubble Sort on a reverse-sorted array of size $N = 10$ using the lecture's formulas.
7. Explain why the Shell Sort gap sequence `(8, 4, 2, 1)` fails to mix elements at indices `0, 2, 4, 6` with elements at indices `1, 3, 5, 7` before the final pass, and trace `[40, 10, 30, 20, 50, 5]` under gaps `(3, 1)`.
8. Trace **LSD Radix Sort** on `[329, 457, 657, 839, 436, 720, 355]` across all three digit passes (units, tens, hundreds).
9. A developer implements LSD Radix Sort on $N = 10{,}000$ 3-character uppercase strings using 26 fixed-capacity arrays of size $10{,}000$ each instead of linked-list queues. How much bucket memory does that allocate, and why did the lecture warn against it?
10. Suppose you must sort 1,000,000 fixed-width 8-byte timestamps vs. 1,000,000 variable-length academic essays compared only by a custom lexicographical function. Which problem fits Radix Sort and which does not?

<details>
<summary>Supplementary — suggested answers</summary>

1. The **sort key** is the single field compared to order records (such as an ID or name), while the **payload** is the rest of the record moved alongside it **(S5)**. **Internal sorting** holds all records in RAM (array or LLL); **external sorting** stages oversized files through disk blocks **(S4)**.
2. Selection Sort performs at most $3(N - 1)$ struct assignments ($O(N)$ moves), whereas Insertion Sort can perform up to $N(N - 1)/2$ shifts ($O(N^2)$ moves). When structs are large, copying bytes dominates CPU time over comparing short keys **(S18, S24)**.
3. With right-to-left comparison (`j = i - 1` down), on a sorted array `a[i - 1] <= key` holds immediately on the first check, stopping the inner loop after 1 comparison per pass ($N - 1$ total). Left-to-right scanning starting from index `0` has to walk past all $i$ smaller elements before discovering `key` belongs at the end, giving $1 + 2 + \dots + (N-1) = O(N^2)$ comparisons **(S12)**.
4. Let the two `42`s be `42a` (index 1) and `42b` (index 3). Init: `[18, 42a, 7, 42b, 15]`. Pass 1 (`0..4`): `max_idx = 1` (`42a`, since `42b > 42a` is false), swap idx 1 & 4 $\to$ `[18, 15, 7, 42b | 42a]`. Notice `42b` is now before `42a`! Pass 2 (`0..3`): `42b` stays at idx 3. Pass 3 (`0..2`): swap `18` & `7` $\to$ `[7, 15 | 18, 42b, 42a]`. Pass 4 (`0..1`): `15` stays. Result: `[7, 15, 18, 42b, 42a]`—unstable!
5. Init: `[10, 20, 15, 30, 40]`. Pass 1 checks `(10,20)` keep, `(20,15)` swap $\to$ `[10,15,20,30,40]`, `(20,30)` keep, `(30,40)` keep: 4 comparisons, 1 swap. Pass 2 checks `(10,15)`, `(15,20)`, `(20,30)`: 3 comparisons, 0 swaps $\to$ early exit! Total: **2 passes, 7 comparisons, 1 swap**.
6. Comparisons $= 10 \times 9 / 2 = 45$. Swaps $= 45$, so data assignments $= 3 \times 45 = 135$. Combined comparisons + assignments $= 2 \times 10 \times 9 = 180$ (matching $2N^2 - 2N = 200 - 20 = 180$) **(S30)**.
7. Every increment in `(8, 4, 2)` is even, so `j` and `j + h` always have the same parity (`even + even = even`, `odd + even = odd`); even positions never compare with odd positions until $h = 1$ **(S35)**. Trace on `[40, 10, 30, 20, 50, 5]` with `(3, 1)`: Gap `3` sorts `(0,3)=[40,20]->[20,40]`, `(1,4)=[10,50]->[10,50]`, `(2,5)=[30,5]->[5,30]`, yielding `[20, 10, 5, 40, 50, 30]`. Gap `1` runs Insertion Sort to `[5, 10, 20, 30, 40, 50]`.
8. Initial: `329, 457, 657, 839, 436, 720, 355`. Units pass (`0, 5, 6, 7, 7, 9, 9`): `720, 355, 436, 457, 657, 329, 839`. Tens pass (`2, 2, 3, 3, 5, 5, 5`): `720, 329, 436, 839, 355, 457, 657`. Hundreds pass (`3, 3, 4, 4, 6, 7, 8`): `329, 355, 436, 457, 657, 720, 839`.
9. It allocates $26 \times 10{,}000 = 260{,}000$ string slots ($O(b \cdot N)$), nearly $26\times$ the actual input size, because any single array bucket could hold all $N$ strings if all keys share the same letter. Linked-list buckets allocate only $N$ nodes total across all buckets **(S44)**.
10. Fixed-width 8-byte timestamps fit LSD Radix Sort cleanly (e.g., $d = 8$ byte passes with $b = 256$, $O(N)$ without key comparisons). Variable-length essays with an opaque comparator do not: keys are neither fixed-width nor decomposed into fixed positional digits, so a comparison sort like Mergesort or Quicksort is required.

</details>

## References

- dbtien — *Data Structures: Iterative & Radix Sorting*, local lecture, slides 1–44.

[[Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|Previous · Shortest Paths, Planarity & Matching]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/mergesort-and-quicksort|Next · Mergesort & Quicksort]]
