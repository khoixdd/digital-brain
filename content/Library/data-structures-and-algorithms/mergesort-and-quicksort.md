---
title: "Lecture 10 — Divide-and-Conquer Sorting: Mergesort & Quicksort"
note_id: data-structures-and-algorithms-mergesort-and-quicksort
lang: en
type: article
description: "Why do Mergesort and Quicksort break the quadratic comparison wall, and when does each win?"
subject: data-structures-and-algorithms
order: 10
tags: ["data-structures", "algorithms", "sorting", "mergesort", "quicksort", "divide-and-conquer"]
sources:
  - "dbtien — Data Structures: Divide-and-Conquer Sorting — Mergesort & Quicksort (local lecture, slides 1–32)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

> [!info] How to read this note
> **Source & scope** — Based on *dbtien — Data Structures: Divide-and-Conquer Sorting — Mergesort & Quicksort* (local lecture, slides 1–32, cited as **S1**–**S32**). Supplementary notes clarify edge cases such as exact vs. worst-case merge comparisons, integer-overflow-safe midpoint formulas, and self-swap behavior in descending-order Quicksort. Author and copyright review are pending.
> **Reading order** — Lecture 10 in [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]], immediately following [[Library/data-structures-and-algorithms/iterative-and-radix-sorting|Iterative and Radix Sorting]]. It applies recursive decomposition from [[Library/data-structures-and-algorithms/recursion-and-recursive-lists|Recursion and Recursive Linked Lists]] to both arrays and singly linked lists.

## Why this lecture matters

Insertion Sort, Selection Sort, and Bubble Sort all share an $O(N^2)$ comparison wall on general or reverse-sorted inputs. On a large list, that quadratic scaling turns a task that should finish in seconds into tens of minutes of CPU work (**S9**). Can splitting a list in two break that quadratic barrier down to $O(N \log_2 N)$?

Both **Mergesort** and **Quicksort** answer yes through **divide and conquer**, yet they behave very differently in memory and on edge-case inputs:

- **Mergesort** guarantees $\Theta(N \log_2 N)$ performance regardless of initial order, works naturally on linked lists and external files, and preserves the relative order of equal keys—at the cost of an $O(N)$ temporary array when sorting contiguous arrays.
- **Quicksort** sorts arrays **in place** without an auxiliary $O(N)$ buffer and is usually faster in practice due to cache locality and smaller constant factors—yet a poor pivot choice on already-sorted data can collapse it right back to $O(N^2)$.

**Roadmap**

1. Why divide-and-conquer breaks the $O(N^2)$ comparison barrier and how Mergesort and Quicksort place their work on opposite sides of recursion (**S1–4, S21**).
2. Mergesort: recursive splitting, tracing `[38, 16, 27, 39, 12, 27]`, exact $3m - 1$ operation-count derivation, and arrays vs. linked lists (**S3–15**).
3. Quicksort: pivot selection, the single-scan `partition` invariant, tracing `[29, 10, 14, 37, 13, 12, 30, 20]`, and why median-of-three or random pivots prevent $O(N^2)$ degradation (**S16–32**).
4. Head-to-head sorting comparison across time, space, stability, cache behavior, and linked-list suitability (**S8–9, S25–26, S32**).
5. Practice: verified C++17 implementations of array Mergesort, linked-list Mergesort, and Quicksort (first-pivot vs. median-of-three) compiled under AddressSanitizer and UndefinedBehaviorSanitizer.

**Prerequisites** — [[Library/data-structures-and-algorithms/recursion-and-recursive-lists|Recursion and Recursive Linked Lists]] (call-stack frames, base cases, and singly linked list pointer relinking) · [[Library/data-structures-and-algorithms/iterative-and-radix-sorting|Iterative and Radix Sorting]] (comparison vs. movement counts, stability, and $O(N^2)$ baselines) · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]].

---

## 1. Breaking the quadratic wall with divide-and-conquer

*Theory — S1–4, S21*

### 1.1 Why halving beats one-item-at-a-time sorting

Iterative quadratic sorts make progress by shrinking the unsorted region by **one element** per pass: Insertion Sort shifts elements across an expanding prefix, while Selection Sort scans the entire remaining suffix to place one minimum. Summing $1 + 2 + \dots + (N - 1)$ yields $N(N - 1)/2 = \Theta(N^2)$ comparisons.

A **divide-and-conquer** sorting algorithm splits an array or list of size $N$ into two smaller subproblems, recursively sorts each subproblem until reaching a base case of size $0$ or $1$ (`first >= last`), and ensures the two pieces combine into a globally sorted sequence (**S3–5, S16–17**). Because repeatedly halving $N$ reaches size $1$ in roughly $\log_2 N$ levels rather than $N$ passes, keeping the work per level at $O(N)$ drops total work from $O(N^2)$ to $O(N \log_2 N)$.

### 1.2 Where the real work happens: post-recursion vs. pre-recursion

Although both algorithms recursively halve the sorting problem, **Mergesort** and **Quicksort** sit at opposite ends of a structural symmetry (**S21**):

| Dimension | Mergesort | Quicksort |
| --- | --- | --- |
| Split step (before recursion) | Trivial: compute `mid = (first + last) / 2` | Heavy: `partition` moves elements around a `pivot` |
| Work timing | **After** recursive calls (`merge`) | **Before** recursive calls (`partition`) |
| Combine step (after recursion) | Heavy: merge two sorted halves via $O(N)$ buffer (or pointer relinks) | Trivial: `S1`, `pivot`, and `S2` are already in final relative order |
| Pivot / midpoint dependency | Depends only on indices, never data values | Depends directly on element values and chosen pivot |

> [!question]- Check yourself — why can Quicksort skip a combine step after its recursive calls finish?
> Because `partition` guarantees every element in the left subarray `S1` is strictly less than `pivot`, `pivot` itself is already at its final sorted index, and every element in `S2` is greater than or equal to `pivot`. Once `S1` and `S2` are sorted independently inside their own index ranges, the whole subarray is automatically sorted without touching elements across the boundary.

---

## 2. Mergesort: guaranteed $O(N \log_2 N)$ across every input order

*Theory — S3–15*

### 2.1 Algorithm structure and the merge invariant

At first glance, Mergesort barely looks like a sorting algorithm because no elements are ever compared during the downward split (**S3–5**). Given index bounds `first` and `last`:

```text
Mergesort(list, first, last):
    if first < last:
        mid = (first + last) / 2
        Mergesort(list, first, mid)
        Mergesort(list, mid + 1, last)
        Merge(list, first, mid, last)
```

- **Base case (`first >= last`):** A segment of length $0$ or $1$ is already sorted, so recursion stops immediately.
- **Recursive calls:** Sort the left half `list[first..mid]` and the right half `list[mid+1..last]`.
- **Merge invariant:** When `Merge` starts, both halves are individually sorted. Maintain two read cursors `i` (starting at `first`) and `j` (starting at `mid + 1`), and one write cursor `k` into a temporary array `temp`. At each comparison, copy the smaller of `list[i]` and `list[j]` into `temp[k]` and advance that half's cursor (**S4**). Once either half is exhausted, copy the remaining tail of the other half directly into `temp`, then copy `temp[first..last]` back into `list[first..last]`.

Using `list[i] <= list[j]` (taking from the left half on ties) preserves the original left-to-right order of equal keys, making Mergesort **stable**.

> [!note] Supplementary — integer-overflow-safe midpoint
> Lecture pseudocode (**S5**) writes `mid = (first + last) / 2`, which is exact for small indices. In C++ production code, write `int mid = first + (last - first) / 2;` so `first + last` cannot overflow signed 32-bit `int` when sorting huge arrays near `INT_MAX / 2`.

### 2.2 Tracing `[38, 16, 27, 39, 12, 27]` step by step

Let us trace the exact array from **S6**: `[38, 16, 27, 39, 12, 27]` ($N = 6$, indices `0..5`). Notice there are two copies of `27`: the first at index `2` (let us track it as $27_a$) and the second at index `5` ($27_b$).

```mermaid
flowchart TD
  D0["Original: [38, 16, 27, 39, 12, 27]"] --> D1L["[38, 16, 27]"]
  D0 --> D1R["[39, 12, 27]"]
  D1L --> D2L1["[38, 16]"]
  D1L --> D2L2["[27]"]
  D1R --> D2R1["[39, 12]"]
  D1R --> D2R2["[27]"]
  D2L1 --> D3L1["[38]"]
  D2L1 --> D3L2["[16]"]
  D2R1 --> D3R1["[39]"]
  D2R1 --> D3R2["[12]"]
  D3L1 --> M1L["Merge: [16, 38]"]
  D3L2 --> M1L
  D3R1 --> M1R["Merge: [12, 39]"]
  D3R2 --> M1R
  M1L --> M2L["Merge: [16, 27, 38]"]
  D2L2 --> M2L
  M1R --> M2R["Merge: [12, 27, 39]"]
  D2R2 --> M2R
  M2L --> M3["Final Sorted: [12, 16, 27, 27, 38, 39]"]
  M2R --> M3
```

**How to read the diagram:** Follow arrows downward from the root to trace the recursive **divide** phase until every leaf holds a 1-element subarray. Then follow arrows upward from the leaves to trace the **merge** phase in post-order: the left subtree completes before the right subtree begins in a single-threaded C++ call stack, and the root merge runs last.

Every merge step executes in this exact sequence:

| Step | Left half | Right half | $m$ | Comparisons | Moves (to `temp` + back) | Merged result |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `[38]` | `[16]` | $2$ | $1$ (`38 <= 16` false) | $2 + 2 = 4$ | `[16, 38]` |
| 2 | `[16, 38]` | `[27_a]` | $3$ | $2$ (`16 <= 27`, `38 <= 27`) | $3 + 3 = 6$ | `[16, 27_a, 38]` |
| 3 | `[39]` | `[12]` | $2$ | $1$ (`39 <= 12` false) | $2 + 2 = 4$ | `[12, 39]` |
| 4 | `[12, 39]` | `[27_b]` | $3$ | $2$ (`12 <= 27`, `39 <= 27`) | $3 + 3 = 6$ | `[12, 27_b, 39]` |
| 5 | `[16, 27_a, 38]` | `[12, 27_b, 39]` | $6$ | $5$ (`16>12`, `16<=27_b`, `27_a<=27_b`, `38>27_b`, `38<=39`) | $6 + 6 = 12$ | `[12, 16, 27_a, 27_b, 38, 39]` |

Summing across all five merges gives **$11$ comparisons** and **$32$ element moves** ($43$ major operations total). Look closely at Step 5 when comparing `27_a` and `27_b`: because `27_a <= 27_b` evaluates to true, `27_a` is written before `27_b`, proving stability on this duplicate key.

> [!question]- Check yourself — what happens to the number of moves and the number of comparisons if `[12, 16, 27, 27, 38, 39]` is passed to Mergesort already sorted?
> The **move count stays identical ($32$ moves)** because Mergesort unconditionally copies every merged segment of length $m$ to `temp` and back regardless of input order. Comparisons drop slightly from $11$ to $8$: in Step 5, merging `[12, 16, 27]` with `[27, 38, 39]` exhausts the left half after $3$ comparisons (`12<=27`, `16<=27`, `27<=27`), then copies `[27, 38, 39]` directly without comparing them.

### 2.3 Operation count and order-independent complexity

Why does Mergesort deliver $O(N \log_2 N)$ in the **best, average, and worst cases** (**S4, S10–14**)?

First, count the major operations inside one `Merge` call over $m$ total items (**S7, S11**):

- **Comparisons:** At most **$m - 1$** comparisons (for example, $m = 6$ uses at most $5$ comparisons, because each comparison advances one cursor and places one item into `temp`; once one half runs out, the final remaining element—or tail—requires no further comparisons).
- **Data moves:** **$m$** moves from the original array into `temp`, plus **$m$** moves back from `temp` into the original array, totaling **$2m$** moves.
- **Total major operations per merge:** $(m - 1) + 2m = 3m - 1$.

> [!note] Supplementary — worst-case vs. best-case comparisons in a single merge
> Slides **S7** and **S11** write that merging $m$ items "requires $m - 1$ comparisons." Strictly speaking, $m - 1$ is the **worst-case upper bound** for merging two sorted halves (achieved when the two halves interleave up to the final element, as in Step 5 above). In the best case—when every element of one half is smaller than the first element of the other—merging takes $\min(m_1, m_2) \approx m / 2$ comparisons. Even then, the $2m$ moves still happen unconditionally, so every merge still costs between $\frac{5}{2}m$ and $3m - 1$ major operations, keeping the asymptotic bound $\Theta(m)$ either way.

Next, count the levels of recursion (**S12–14**). Starting from $N$ elements and halving at each level until every piece has size $1$ produces:

- $\log_2 N$ merge levels when $N$ is a power of $2$, or
- $1 + \lfloor \log_2 N \rfloor = \lceil \log_2 N \rceil$ merge levels when $N$ is not a power of $2$ (for $N = 6$, $\lfloor \log_2 6 \rfloor = 2$, giving $1 + 2 = 3$ merge levels: sizes $1+1 \to 2$, $2+1 \to 3$, and $3+3 \to 6$).

> [!note] Supplementary — floor notation on Slide 12
> Slide **S12** writes `1 + log2 N` when $N$ is not a power of $2$, omitting the floor brackets. The exact integer count of merge levels for any $N \ge 2$ is $\lceil \log_2 N \rceil$ (which equals $\log_2 N$ for powers of $2$ and $1 + \lfloor \log_2 N \rfloor$ otherwise).

At merge level $d$ (where $d = 0$ is the root merge of $N$ elements, $d = 1$ has $2$ merges of $N/2$, and level $d$ has $2^d$ merges of $N / 2^d$ elements each when $N = 2^k$), the total work across level $d$ is (**S13–14**):

$$2^d \left( 3 \cdot \frac{N}{2^d} - 1 \right) = 3N - 2^d$$

Summing across all $\log_2 N$ merge levels gives the closed-form upper bound:

$$\sum_{d=0}^{\log_2 N - 1} \left(3N - 2^d\right) = 3N \log_2 N - (N - 1) \approx 3N \log_2 N - N = \Theta(N \log_2 N)$$

Because the split point `mid = (first + last) / 2` depends **only on the subarray bounds** and never on data values, an adversarial input cannot skew the recursion tree. Every input permutation produces the exact same tree shape and $\Theta(N \log_2 N)$ runtime.

### 2.4 Arrays vs. linked lists: trading $O(N)$ temp space for pointer relinking

For arrays, Mergesort has one major drawback (**S8, S15**): it requires an auxiliary temporary array of size $N$. Attempting to merge two contiguous halves *in place* by shifting elements inside the original array turns each merge into $O(m^2)$ work and drags the whole sort back down to quadratic performance (**S8**).

On **singly linked lists**, that penalty disappears (**S9**):

1. **No contiguous shifting or temp array:** Splitting a list at its midpoint uses fast/slow pointers to cut one `next` link (`slow->next = nullptr`), and merging simply relinks existing `next` pointers in sorted order using a single stack-allocated dummy header (`Node dummy{0, nullptr}`).
2. **Zero data copies:** Large records inside nodes never need to be copied or swapped—only 8-byte pointers change, costing $0$ element-value moves.
3. **Space complexity drops from $O(N)$ to $O(\log_2 N)$:** No $O(N)$ heap array is allocated; only $O(\log_2 N)$ recursion stack frames remain (or $O(1)$ total extra space with a bottom-up iterative list merge).

> [!question]- Check yourself — why is Mergesort the standard library choice for linked lists (such as `std::list::sort`) rather than Quicksort or Heapsort?
> Linked lists lack $O(1)$ random index access. Heapsort relies on parent/child index arithmetic (`2i + 1`), which does not work in $O(1)$ on pointers, and standard Quicksort implementations favor contiguous cache locality and backward scans. Mergesort only advances sequentially from the front of each sublist, splits cleanly with slow/fast pointers, and merges in place via pointer relinking with zero element moves and guaranteed $\Theta(N \log_2 N)$ time.

---

## 3. Quicksort: in-place partitioning and pivot sensitivity

*Theory — S16–32*

### 3.1 Partitioning around a pivot and the region invariant

**Quicksort** eliminates Mergesort's $O(N)$ temporary array by sorting the original array **in place** (**S21**). Instead of splitting blindly at `mid` and fixing the order afterward, Quicksort picks a **pivot** value and rearranges elements **before** recursing (**S16–18**):

1. **Choose a pivot** from `arr[first..last]` and swap it into `arr[first]` if it is not already there (**S19**).
2. **Partition** `arr[first..last]` into two regions around `pivot` (**S16, S20**):
   - $S_1$: elements strictly `< pivot`
   - $S_2$: elements `>= pivot`
3. **Finalize the pivot:** Swap `arr[first]` (`pivot`) with the last element of $S_1$ (`arr[lastS1]`). Now `pivot` sits at its permanent sorted position `pivotIdx = lastS1`.
4. **Recurse** on `arr[first .. pivotIdx - 1]` ($S_1$) and `arr[pivotIdx + 1 .. last]` ($S_2$), excluding `pivot` itself (**S17**).

Slide **S20** frames the single-direction scan ("making piles") as maintaining four contiguous regions across `arr[first..last]`:

```mermaid
flowchart LR
  P["first: pivot"] --> S1["first+1 .. lastS1: S1 (< pivot)"]
  S1 --> S2["lastS1+1 .. firstUnknown-1: S2 (>= pivot)"]
  S2 --> U["firstUnknown .. last: Unknown"]
```

**How to read the diagram:** At the start of the loop, `lastS1 = first` (so $S_1$ is empty), `firstUnknown = first + 1` ($S_2$ is empty), and everything after `first` is `Unknown`. In each iteration, we inspect `arr[firstUnknown]`:
- If `arr[firstUnknown] < pivot`, increment `lastS1` (expanding $S_1$ by one slot, which was previously the first element of $S_2$) and swap `arr[firstUnknown]` with `arr[lastS1]`, then advance `firstUnknown`.
- If `arr[firstUnknown] >= pivot`, simply advance `firstUnknown`—that element automatically joins the right end of $S_2$ with zero swaps.

### 3.2 Tracing `[29, 10, 14, 37, 13, 12, 30, 20]` step by step

Let us trace the exact array from **S21**: `[29, 10, 14, 37, 13, 12, 30, 20]` ($N = 8$, indices `0..7`), choosing the first element `29` as pivot in the initial `partition(arr, 0, 7)` call (`lastS1 = 0`):

| `firstUnknown` | Element inspected | `< 29`? | Action | Array state (`pivot | S1 | S2 | Unknown`) |
| --- | --- | --- | --- | --- |
| init | — | — | `pivot = 29`, `lastS1 = 0` | `[29 | | | 10, 14, 37, 13, 12, 30, 20]` |
| `1` | `10` | Yes | `lastS1 = 1`, swap `(1,1)` (no-op) | `[29 | 10 | | 14, 37, 13, 12, 30, 20]` |
| `2` | `14` | Yes | `lastS1 = 2`, swap `(2,2)` (no-op) | `[29 | 10, 14 | | 37, 13, 12, 30, 20]` |
| `3` | `37` | No | Grow `S2` | `[29 | 10, 14 | 37 | 13, 12, 30, 20]` |
| `4` | `13` | Yes | `lastS1 = 3`, swap `arr[4]` (`13`) & `arr[3]` (`37`) | `[29 | 10, 14, 13 | 37 | 12, 30, 20]` |
| `5` | `12` | Yes | `lastS1 = 4`, swap `arr[5]` (`12`) & `arr[4]` (`37`) | `[29 | 10, 14, 13, 12 | 37 | 30, 20]` |
| `6` | `30` | No | Grow `S2` | `[29 | 10, 14, 13, 12 | 37, 30 | 20]` |
| `7` | `20` | Yes | `lastS1 = 5`, swap `arr[7]` (`20`) & `arr[5]` (`37`) | `[29 | 10, 14, 13, 12, 20 | 30, 37 | ]` |
| end | — | — | Swap `arr[0]` (`29`) & `arr[5]` (`20`) | `[20, 10, 14, 13, 12, 29, 30, 37]` (`pivotIdx = 5`) |

After this first partition, `29` sits permanently at index `5`. Quicksort then recurses on `S1 = [20, 10, 14, 13, 12]` (`0..4`) and `S2 = [30, 37]` (`6..7`):

1. `partition [0..4]`, `pivot = 20` $\to$ `[12, 10, 14, 13, 20]` (`pivotIdx = 4`, left `[0..3]`, right empty)
2. `partition [0..3]`, `pivot = 12` $\to$ `[10, 12, 14, 13]` (`pivotIdx = 1`, left `[0..0]` base case, right `[2..3]`)
3. `partition [2..3]`, `pivot = 14` $\to$ `[13, 14]` (`pivotIdx = 3`, left `[2..2]` base case, right empty)
4. `partition [6..7]`, `pivot = 30` $\to$ `[30, 37]` (`pivotIdx = 6`, left empty, right `[7..7]` base case)

Across all 5 partition calls, first-pivot Quicksort finishes `[10, 12, 13, 14, 20, 29, 30, 37]` in **16 comparisons** and **21 element moves** (7 non-self swaps $\times$ 3 moves each). By comparison, Mergesort on the exact same 8-element input always splits `[0..3]` and `[4..7]` evenly and performs $3$ levels of merges ($4$ merges of $2$, $2$ merges of $4$, $1$ merge of $8$, costing $48$ moves regardless of element values).

> [!question]- Check yourself — after step 1 puts `29` at index 5, does `29` ever participate in another comparison or move?
> No. Quicksort recurses strictly on `0..4` and `6..7` (**S17**). Every element in `0..4` is `< 29` and every element in `6..7` is `>= 29`, so `29` is already in its final sorted slot.

### 3.3 Best/average $O(N \log_2 N)$ vs. quadratic worst-case $O(N^2)$

Quicksort's speed hinges entirely on how evenly the pivot splits each subarray (**S22–32**):

- **Balanced splits (best & average case, S31–32):** When pivots divide each subarray roughly in half, the recursion tree has $\log_2 N$ (or $1 + \lfloor \log_2 N \rfloor$) levels. Across any single level, all subarrays together cover at most $N$ elements, doing $\le N$ comparisons and at most $N$ exchanges per level. Total work is **$O(N \log_2 N)$**. Because Quicksort works in place with sequential array scans and low loop overhead, its average case typically beats Mergesort's constant factor on arrays (**S26, S32**).
- **Degenerate splits (worst case, S22–24, S27–29):** Whenever the pivot is the **smallest** or **largest** element in its subarray, one partition ($S_1$ or $S_2$) stays empty and the subarray size shrinks by only $1$ (the pivot itself). On an array of size $N$, recursion runs for $N - 1$ levels, comparing $N - 1$, then $N - 2$, down to $1$:

$$\sum_{k=1}^{N-1} k = \frac{N(N - 1)}{2} = \Theta(N^2)$$

That matches Insertion Sort's worst-case comparison count (**S25, S29**)—and also expands Quicksort's call stack from $O(\log_2 N)$ frames to **$O(N)$ frames**, risking stack overflow on huge degenerate inputs.

Look closely at the two extreme input orders when always picking an extremum as pivot (**S24, S28–29**):

- **Already sorted ascending + smallest element as pivot (e.g., `first`-pivot):** Every `arr[firstUnknown] < pivot` check is false, so it performs $N(N - 1)/2$ comparisons and **$0$ element exchanges** (if self-swaps are avoided when `lastS1 == first`).
- **Reverse-sorted + largest element as pivot:** Every item is smaller than the pivot, triggering up to $N(N - 1)/2$ comparisons **and** up to $N(N - 1)/2$ exchanges (each swap taking $3$ data moves).

> [!note] Supplementary — exact behavior of `first`-pivot on a reverse-sorted array
> Be careful not to conflate "pivot is *always* the largest element" (**S29**) with "`first`-pivot on a reverse-sorted array." If `partition` uses `first`-pivot on `[5, 4, 3, 2, 1]`, the first call (`pivot = 5`) moves `5` to the end and swaps `1` to index `0`, producing `[1, 4, 3, 2, 5]`. On the second call `[1, 4, 3, 2]`, `first` is now `1` (the *smallest* element!), which triggers $0$ swaps and leaves `[4, 3, 2]`. Alternating maximum and minimum pivots still leaves one partition empty at every single step ($N(N-1)/2$ comparisons), while performing $O(N)$ non-self swaps instead of $O(N^2)$ swaps. By contrast, picking the *last* element as pivot on an ascending array, or using an unguarded self-swap on descending arrays, triggers $\Theta(N^2)$ swaps too.

### 3.4 Choosing better pivots: center, median-of-three, and random

Because real-world datasets are frequently already sorted or nearly sorted, **never blindly use `arr[first]` as the pivot** (**S19–20, S27**). Instead, choose a better pivot and swap it into `arr[first]` before running the exact same partition loop (**S19**):

1. **Middle element (`mid = first + (last - first) / 2`):** Avoids the $O(N^2)$ trap on sorted and reverse-sorted arrays with zero extra comparisons (**S20**).
2. **Median-of-three:** Inspect `arr[first]`, `arr[mid]`, and `arr[last]`, sort those three elements in place, and use `arr[mid]` as the pivot. Now the pivot cannot be the minimum or maximum of the three endpoints, guaranteeing balanced splits on sorted, reverse-sorted, and nearly sorted inputs—and giving near-optimal constant factors.
3. **Randomized pivot:** Pick a uniform random index $r \in [\text{first}, \text{last}]$ and swap `arr[r]` with `arr[first]` (**S18**). No fixed input array can deterministically force worst-case splits, yielding expected $O(N \log_2 N)$ time on *every* input.

> [!question]- Check yourself — does median-of-three make Quicksort's worst case $O(N \log_2 N)$?
> No. Any deterministic $O(1)$-sample pivot rule (including median-of-three) still has a worst-case $O(N^2)$ time bound—an adversary can construct a special "median-of-three killer" permutation where the three sampled values are consistently among the smallest elements. However, median-of-three completely defeats the natural sorted and reverse-sorted pitfalls, and randomized pivot or **Introsort** (switching to Heapsort if recursion depth exceeds $2 \lfloor \log_2 N \rfloor$) removes deterministic killer inputs altogether.

---

## 4. Head-to-head comparison: divide-and-conquer vs. earlier sorts

*Theory & synthesis — S8–9, S25–26, S32 + Lesson 9*

Choosing a sorting algorithm depends on key types, worst-case latency requirements, extra memory budget, stability, and whether data lives in contiguous arrays or linked lists:

| Algorithm | Best time | Average time | Worst time | Extra space | Stable? | Cache / In-place | Linked-list friendly? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Mergesort (Array)** | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $O(N)$ temp array + $O(\log N)$ stack | **Yes** (with `<=`) | Sequential, not in-place | N/A (array variant) |
| **Mergesort (Linked List)** | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $O(\log N)$ stack ($O(1)$ heap) | **Yes** (with `<=`) | Pointer-heavy, no $O(N)$ buffer | **Excellent** ($0$ data moves) |
| **Quicksort (First-pivot)** | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $\Theta(N^2)$ (sorted inputs) | $O(\log N)$ avg / $O(N)$ worst stack | No | **In-place**, high cache locality | Poor (needs random/backward access or extra scans) |
| **Quicksort (Median-3 / Random)** | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $\Theta(N^2)$ (det. killer) / $O(N \log N)$ exp. | $O(\log N)$ avg / $O(N)$ worst stack | No | **In-place**, fastest general array sort in practice | Poor |
| **Heapsort** | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $O(N \log_2 N)$ | $O(1)$ | No | **In-place**, weaker cache locality (`2i+1` jumps) | Poor (relies on array indexing) |
| **Insertion Sort** | $\Theta(N)$ (already sorted) | $\Theta(N^2)$ | $\Theta(N^2)$ | $O(1)$ | **Yes** | **In-place**, great on tiny / nearly sorted arrays | Good |
| **Shell Sort** | $O(N \log N)$ (gap-dep.) | $\approx O(N^{1.25})$–$O(N^{1.5})$ | $O(N^{1.5})$–$O(N^2)$ | $O(1)$ | No | **In-place**, low overhead | Poor (relies on index gaps) |
| **LSD Radix Sort** | $\Theta(d(N + k))$ | $\Theta(d(N + k))$ | $\Theta(d(N + k))$ | $O(N + k)$ | **Yes** | Non-comparison; needs fixed-width digits/keys | Good (bucket queues) |

**Practical takeaways:**
- Need **guaranteed worst-case $O(N \log_2 N)$ + stability**, or sorting **linked lists / external files**? Pick **Mergesort**.
- Sorting **large in-memory arrays** where average speed and $O(1)$ heap memory matter most? Pick **Quicksort** with **median-of-three** or **randomized pivot** (and guard recursion depth if worst-case adversarial inputs are possible).
- Need **tiny-array base-case speed** ($N \le 16$) or **nearly sorted** data? **Insertion Sort** beats both Mergesort and Quicksort on constant factors—which is why industrial hybrid sorts combine Quicksort/Mergesort with Insertion Sort for small subarrays.
- Sorting **fixed-width integers or bounded strings**? **Radix Sort** from [[Library/data-structures-and-algorithms/iterative-and-radix-sorting|Iterative and Radix Sorting]] bypasses the $\Omega(N \log N)$ comparison lower bound altogether.

---

## 5. Practice — verified C++17 implementations and benchmark

*Practice — local verification compiled with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`*

Before running the program below, predict two outcomes from our hand analysis:
1. On `[38, 16, 27, 39, 12, 27]`, how many comparisons and element moves will `mergeSortArray` report compared to `mergeSortList`?
2. On a sorted array of $N = 1{,}000$ integers (`1..1000`), how many comparisons will `quickSort` with first-element pivot perform versus `quickSort` with median-of-three pivot, and how many element moves will `mergeSortArray` make across ascending, descending, and random orders?

```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <random>
#include <utility>
#include <vector>

struct Stats {
    long long comparisons = 0;
    long long moves = 0;
};

// ---------------- 1. Array Mergesort ----------------
void mergeArrays(std::vector<int>& arr, int first, int mid, int last,
                 std::vector<int>& temp, Stats& st, bool trace) {
    int i = first;
    int j = mid + 1;
    int k = first;

    while (i <= mid && j <= last) {
        ++st.comparisons;
        if (arr[i] <= arr[j]) {
            temp[k++] = arr[i++];
        } else {
            temp[k++] = arr[j++];
        }
        ++st.moves;
    }
    while (i <= mid) {
        temp[k++] = arr[i++];
        ++st.moves;
    }
    while (j <= last) {
        temp[k++] = arr[j++];
        ++st.moves;
    }
    for (int idx = first; idx <= last; ++idx) {
        arr[idx] = temp[idx];
        ++st.moves;
    }

    if (trace) {
        std::cout << "  merge [" << first << ".." << mid << "] + ["
                  << (mid + 1) << ".." << last << "] -> [";
        for (int idx = first; idx <= last; ++idx) {
            std::cout << arr[idx] << (idx < last ? ", " : "");
        }
        std::cout << "]\n";
    }
}

void mergeSortArrayRec(std::vector<int>& arr, int first, int last,
                       std::vector<int>& temp, Stats& st, bool trace) {
    if (first < last) {
        int mid = first + (last - first) / 2;
        mergeSortArrayRec(arr, first, mid, temp, st, trace);
        mergeSortArrayRec(arr, mid + 1, last, temp, st, trace);
        mergeArrays(arr, first, mid, last, temp, st, trace);
    }
}

Stats mergeSortArray(std::vector<int>& arr, bool trace = false) {
    Stats st;
    if (arr.size() <= 1) return st;
    std::vector<int> temp(arr.size());
    mergeSortArrayRec(arr, 0, static_cast<int>(arr.size()) - 1, temp, st, trace);
    return st;
}

// ---------------- 2. Linked-List Mergesort ----------------
struct Node {
    int data;
    Node* next;
};

Node* buildList(const std::vector<int>& vals) {
    Node dummy{0, nullptr};
    Node* tail = &dummy;
    for (int v : vals) {
        tail->next = new Node{v, nullptr};
        tail = tail->next;
    }
    return dummy.next;
}

void freeList(Node* head) {
    while (head != nullptr) {
        Node* nxt = head->next;
        delete head;
        head = nxt;
    }
}

void printList(const Node* head) {
    std::cout << "[";
    while (head != nullptr) {
        std::cout << head->data << (head->next ? " -> " : "");
        head = head->next;
    }
    std::cout << "]";
}

Node* splitMiddle(Node* head) {
    Node* slow = head;
    Node* fast = head->next;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    Node* right = slow->next;
    slow->next = nullptr;
    return right;
}

Node* mergeLists(Node* a, Node* b, Stats& st) {
    Node dummy{0, nullptr};
    Node* tail = &dummy;
    while (a != nullptr && b != nullptr) {
        ++st.comparisons;
        if (a->data <= b->data) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = (a != nullptr) ? a : b;
    return dummy.next;
}

Node* mergeSortList(Node* head, Stats& st) {
    if (head == nullptr || head->next == nullptr) {
        return head;
    }
    Node* right = splitMiddle(head);
    Node* leftSorted = mergeSortList(head, st);
    Node* rightSorted = mergeSortList(right, st);
    return mergeLists(leftSorted, rightSorted, st);
}

// ---------------- 3. Quicksort ----------------
void swapCounted(int& a, int& b, Stats& st) {
    if (&a == &b) return;
    int tmp = a;
    a = b;
    b = tmp;
    st.moves += 3;
}

int medianOfThreeIndex(std::vector<int>& arr, int first, int last, Stats& st) {
    int mid = first + (last - first) / 2;
    ++st.comparisons;
    if (arr[mid] < arr[first]) swapCounted(arr[mid], arr[first], st);
    ++st.comparisons;
    if (arr[last] < arr[first]) swapCounted(arr[last], arr[first], st);
    ++st.comparisons;
    if (arr[last] < arr[mid]) swapCounted(arr[last], arr[mid], st);
    return mid;
}

int partitionFirstPivot(std::vector<int>& arr, int first, int last,
                        bool useMedian3, Stats& st, bool trace) {
    if (useMedian3 && last - first >= 2) {
        int med = medianOfThreeIndex(arr, first, last, st);
        swapCounted(arr[first], arr[med], st);
    }
    int pivot = arr[first];
    int lastS1 = first;
    for (int firstUnknown = first + 1; firstUnknown <= last; ++firstUnknown) {
        ++st.comparisons;
        if (arr[firstUnknown] < pivot) {
            ++lastS1;
            swapCounted(arr[firstUnknown], arr[lastS1], st);
        }
    }
    swapCounted(arr[first], arr[lastS1], st);

    if (trace) {
        std::cout << "  partition [" << first << ".." << last << "] pivot="
                  << pivot << " -> pivotIdx=" << lastS1 << " state=[";
        for (int idx = first; idx <= last; ++idx) {
            std::cout << arr[idx] << (idx < last ? ", " : "");
        }
        std::cout << "]\n";
    }
    return lastS1;
}

void quickSortRec(std::vector<int>& arr, int first, int last,
                  bool useMedian3, Stats& st, bool trace) {
    if (first < last) {
        int pivotIdx = partitionFirstPivot(arr, first, last, useMedian3, st, trace);
        quickSortRec(arr, first, pivotIdx - 1, useMedian3, st, trace);
        quickSortRec(arr, pivotIdx + 1, last, useMedian3, st, trace);
    }
}

Stats quickSort(std::vector<int>& arr, bool useMedian3, bool trace = false) {
    Stats st;
    if (arr.size() <= 1) return st;
    quickSortRec(arr, 0, static_cast<int>(arr.size()) - 1, useMedian3, st, trace);
    return st;
}

int main() {
    std::cout << "=== 1. Array Mergesort on [38, 16, 27, 39, 12, 27] ===\n";
    std::vector<int> a1{38, 16, 27, 39, 12, 27};
    Stats ms1 = mergeSortArray(a1, true);
    std::cout << "Sorted: [";
    for (size_t i = 0; i < a1.size(); ++i) std::cout << a1[i] << (i + 1 < a1.size() ? ", " : "");
    std::cout << "] | comparisons=" << ms1.comparisons << ", moves=" << ms1.moves << "\n\n";

    std::cout << "=== 2. Linked-List Mergesort on [38, 16, 27, 39, 12, 27] ===\n";
    Node* head = buildList({38, 16, 27, 39, 12, 27});
    Stats lms;
    head = mergeSortList(head, lms);
    std::cout << "Sorted list: ";
    printList(head);
    std::cout << " | comparisons=" << lms.comparisons << ", dataMoves=" << lms.moves << "\n\n";
    freeList(head);

    std::cout << "=== 3. Quicksort (first-pivot) on [29, 10, 14, 37, 13, 12, 30, 20] ===\n";
    std::vector<int> q1{29, 10, 14, 37, 13, 12, 30, 20};
    Stats qs1 = quickSort(q1, false, true);
    std::cout << "Sorted: [";
    for (size_t i = 0; i < q1.size(); ++i) std::cout << q1[i] << (i + 1 < q1.size() ? ", " : "");
    std::cout << "] | comparisons=" << qs1.comparisons << ", moves=" << qs1.moves << "\n\n";

    std::cout << "=== 4. Scaling check (N = 1000): First-pivot vs Median-of-three vs Mergesort ===\n";
    const int N = 1000;
    std::vector<int> asc(N), desc(N), rnd(N);
    std::iota(asc.begin(), asc.end(), 1);
    desc = asc;
    std::reverse(desc.begin(), desc.end());
    rnd = asc;
    std::mt19937 rng(42);
    std::shuffle(rnd.begin(), rnd.end(), rng);

    auto runCase = [](const char* label, const std::vector<int>& base) {
        auto vFirst = base;
        auto vMed = base;
        auto vMerge = base;
        Stats sFirst = quickSort(vFirst, false, false);
        Stats sMed = quickSort(vMed, true, false);
        Stats sMerge = mergeSortArray(vMerge, false);
        bool ok = std::is_sorted(vFirst.begin(), vFirst.end()) &&
                  std::is_sorted(vMed.begin(), vMed.end()) &&
                  std::is_sorted(vMerge.begin(), vMerge.end());
        std::cout << label << " (sorted=" << (ok ? "ok" : "FAIL") << "):\n"
                  << "  Quicksort (first)   : comparisons=" << sFirst.comparisons << ", moves=" << sFirst.moves << "\n"
                  << "  Quicksort (median-3): comparisons=" << sMed.comparisons << ", moves=" << sMed.moves << "\n"
                  << "  Mergesort (array)   : comparisons=" << sMerge.comparisons << ", moves=" << sMerge.moves << "\n";
    };

    runCase("Ascending (N=1000)", asc);
    runCase("Descending (N=1000)", desc);
    runCase("Random seed=42 (N=1000)", rnd);
    return 0;
}
```

Observed output (compiled cleanly with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` and zero memory leaks):

```text
=== 1. Array Mergesort on [38, 16, 27, 39, 12, 27] ===
  merge [0..0] + [1..1] -> [16, 38]
  merge [0..1] + [2..2] -> [16, 27, 38]
  merge [3..3] + [4..4] -> [12, 39]
  merge [3..4] + [5..5] -> [12, 27, 39]
  merge [0..2] + [3..5] -> [12, 16, 27, 27, 38, 39]
Sorted: [12, 16, 27, 27, 38, 39] | comparisons=11, moves=32

=== 2. Linked-List Mergesort on [38, 16, 27, 39, 12, 27] ===
Sorted list: [12 -> 16 -> 27 -> 27 -> 38 -> 39] | comparisons=11, dataMoves=0

=== 3. Quicksort (first-pivot) on [29, 10, 14, 37, 13, 12, 30, 20] ===
  partition [0..7] pivot=29 -> pivotIdx=5 state=[20, 10, 14, 13, 12, 29, 30, 37]
  partition [0..4] pivot=20 -> pivotIdx=4 state=[12, 10, 14, 13, 20]
  partition [0..3] pivot=12 -> pivotIdx=1 state=[10, 12, 14, 13]
  partition [2..3] pivot=14 -> pivotIdx=3 state=[13, 14]
  partition [6..7] pivot=30 -> pivotIdx=6 state=[30, 37]
Sorted: [10, 12, 13, 14, 20, 29, 30, 37] | comparisons=16, moves=21

=== 4. Scaling check (N = 1000): First-pivot vs Median-of-three vs Mergesort ===
Ascending (N=1000) (sorted=ok):
  Quicksort (first)   : comparisons=499500, moves=0
  Quicksort (median-3): comparisons=9451, moves=2928
  Mergesort (array)   : comparisons=5044, moves=19952
Descending (N=1000) (sorted=ok):
  Quicksort (first)   : comparisons=499500, moves=1500
  Quicksort (median-3): comparisons=15151, moves=13830
  Mergesort (array)   : comparisons=4932, moves=19952
Random seed=42 (N=1000) (sorted=ok):
  Quicksort (first)   : comparisons=11357, moves=14631
  Quicksort (median-3): comparisons=10823, moves=19263
  Mergesort (array)   : comparisons=8707, moves=19952
```

Notice how every empirical count confirms the theoretical derivations:
- **Mergesort order-independence:** Across all three $N=1{,}000$ permutations, `moves` is fixed at exactly `19952`, and `comparisons` stays in the narrow $O(N \log_2 N)$ band (`4932`–`8707`). Linked-list Mergesort uses the exact same `11` comparisons on `[38, 16, 27, 39, 12, 27]` with `0` data moves and zero leaks.
- **Quicksort pivot collapse vs. recovery:** On ascending $N=1{,}000$, first-pivot hits exact $1000 \times 999 / 2 = 499{,}500$ comparisons (`0` moves), whereas median-of-three slashes comparisons by more than $52\times$ down to `9451`. On random order, both Quicksort variants perform comparably to Mergesort in comparisons while doing all work inside the original array.

---

## Common misconceptions and important distinctions

- **Mergesort is "in place" because we do not create a new vector on every recursive call** — Reusing one pre-allocated `temp` buffer of size $N$ saves repeated heap allocations, yet Mergesort on arrays still requires **$O(N)$ extra space**; without that buffer, merging in place by shifting elements degrades time complexity to $O(N^2)$ (**S8**).
- **Quicksort is always $O(N \log_2 N)$** — That is only its *best* and *average* case. If the pivot consistently lands at an extreme (such as `first`-pivot on already-sorted data), Quicksort degrades to $\Theta(N^2)$ comparisons and $O(N)$ recursion stack depth (**S22–24, S27–29**).
- **Quicksort uses `O(1)` total extra space** — Quicksort uses $O(1)$ auxiliary *heap* memory (no temporary array), **not** $O(1)$ total space: its recursion stack requires $O(\log_2 N)$ stack frames on average and $O(N)$ stack frames in the unbalanced worst case.
- **First-pivot Quicksort always does $N(N-1)/2$ swaps on descending input** — It always does $N(N-1)/2$ *comparisons* when each step picks an extremum; `N(N-1)/2` *exchanges* only happen if the pivot is *always* the largest element (or self-swaps are counted). With `first`-pivot on descending input, min and max alternate every two calls, giving $499{,}500$ comparisons and $1{,}500$ moves ($500$ non-self swaps) for $N = 1{,}000$.
- **Mergesort does $m - 1$ comparisons in every merge** — $m - 1$ is the **worst-case** comparison count for merging $m$ items (**S7, S11**); when all keys of one half precede the other, comparisons drop to $\min(m_1, m_2)$.

---

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How do Mergesort and Quicksort differ structurally? | Mergesort does trivial splits (`mid`) and heavy work *after* recursion (`merge`); Quicksort does heavy work *before* recursion (`partition`) and needs no combine step. | Always (**S21**) |
| How many major operations does array Mergesort perform? | At most $3m - 1$ per merge ($m-1$ comparisons, $2m$ moves) across $\lceil \log_2 N \rceil$ levels, totaling $\approx 3N \log_2 N - N = \Theta(N \log_2 N)$. | Every input order (**S4, S11–14**) |
| How do we remove Mergesort's $O(N)$ extra array? | Store elements in a linked list, split with slow/fast pointers, and merge by relinking `next` pointers ($0$ data moves, $O(\log N)$ stack). | Singly linked lists (**S9**) |
| When does Quicksort hit $\Theta(N^2)$? | When every partition leaves one side empty ($N-1$ levels summing to $N(N-1)/2$ comparisons). | Extremum pivots on sorted / reverse / adversarial inputs (**S22–29**) |
| How do we prevent Quicksort's sorted-input collapse? | Pick a **median-of-three** or **randomized** pivot and swap it into `first` before partitioning. | General-purpose array sorting (**S18–20**) |

---

## Key terms

| Term | Meaning |
| --- | --- |
| **Divide and conquer** | Solving a problem by recursively splitting it into smaller independent subproblems until base cases are trivial, then combining results. |
| **Merge step** | Combining two already-sorted halves `[first..mid]` and `[mid+1..last]` into one sorted sequence using at most $m - 1$ comparisons. |
| **Order-independent complexity** | Runtime whose asymptotic bound ($\Theta(N \log_2 N)$ for Mergesort) does not change across sorted, reverse-sorted, or random inputs. |
| **Pivot** | Reference element around which `partition` separates a subarray into `< pivot` and `>= pivot`. |
| **Partition invariant** | The boundary rule maintaining `[pivot | S1 (< pivot) | S2 (>= pivot) | Unknown]` across every iteration of the scan. |
| **Median-of-three pivot** | Choosing the median of `arr[first]`, `arr[mid]`, and `arr[last]` as the pivot to avoid empty partitions on sorted inputs. |
| **In-place sort** | Sorting directly within the input array without an $O(N)$ temporary buffer (Quicksort uses $O(\log N)$ avg stack frames). |
| **Stable sort** | A sorting algorithm that preserves the original relative order of elements with equal keys (Mergesort with `<=`; standard Quicksort is unstable). |

---

## Review questions

1. Explain why Mergesort's asymptotic time complexity is $\Theta(N \log_2 N)$ in *all* cases (best, average, and worst), whereas Quicksort varies between $O(N \log_2 N)$ and $\Theta(N^2)$.
2. How does the timing of real work (before vs. after recursive calls) differ between Quicksort and Mergesort?
3. Trace the divide and merge tree of Mergesort on `[29, 10, 14, 37, 13, 12, 30, 20]`. How many merge levels occur, and how many total element moves occur in the array implementation?
4. Using the slide formula $3m - 1$ per merge step, show why a single recursion level of Mergesort performs $O(N)$ operations when $N = 16$.
5. Trace the first `partition` call (using `first` element as pivot and the `S1` / `S2` / `Unknown` invariant) on `[15, 22, 8, 19, 3, 15, 11]`. What is the final `pivotIdx` and array state?
6. Suppose you sort a strictly ascending array of $N = 200$ integers using `first`-pivot Quicksort. Compute the exact number of element comparisons and non-self element swaps.
7. A classmate implements array Mergesort by allocating `std::vector<int> temp(last - first + 1)` inside every recursive call, and forgets to copy `temp` back into `arr`. What two bugs (one correctness, one performance/memory) does this introduce?
8. Why does replacing `mid = (first + last) / 2` with `mid = first + (last - first) / 2` matter in C++, even though both represent the same algebraic value?
9. Why is linked-list Mergesort still $\Theta(N \log_2 N)$ even though finding the midpoint with slow/fast pointers takes $O(m)$ traversal per call?
10. A streaming analytics pipeline receives timestamps that arrive 98% sorted, stored in a contiguous `std::vector<long long>` with tight RAM limits and no stability requirement. Compare `first`-pivot Quicksort, `median-of-three` Quicksort, array Mergesort, and Insertion Sort for this workload.

> [!question]- Supplementary — suggested answers
> 1. Mergesort always splits at `mid = (first + last) / 2`, which depends only on index count and guarantees $\lceil \log_2 N \rceil$ balanced levels doing $O(N)$ work each regardless of data values. Quicksort splits at the pivot's rank; if pivots are balanced, depth is $O(\log_2 N)$, whereas extremum pivots create empty subarrays and $N - 1$ levels costing $N(N-1)/2 = \Theta(N^2)$.
> 2. Quicksort performs its heavy work (`partition`) **before** making its two recursive calls, leaving nothing to combine afterward. Mergesort splits trivially at `mid` and performs its heavy work (`merge`) **after** the two recursive calls return (**S21**).
> 3. For $N = 8$ (`0..7`), there are $\log_2 8 = 3$ merge levels: level 2 merges `[10, 29]`, `[14, 37]`, `[12, 13]`, `[20, 30]` ($4 \times 4 = 16$ moves); level 1 merges `[10, 14, 29, 37]` and `[12, 13, 20, 30]` ($2 \times 8 = 16$ moves); level 0 merges `[10, 12, 13, 14, 20, 29, 30, 37]` ($16$ moves). Total moves: $16 \times 3 = 48$ ($2N \log_2 N$).
> 4. At level $d$ (e.g., $d = 2$), there are $2^2 = 4$ merge calls of size $m = 16 / 4 = 4$ each. Total major operations at that level: $4 \cdot (3(4) - 1) = 44 = 3(16) - 4 = O(N)$. Across all $4$ levels ($d = 0..3$), total work is $(48 - 1) + (48 - 2) + (48 - 4) + (48 - 8) = 177 \approx 3(16)\log_2(16) - 16 + 1$.
> 5. `pivot = 15`, `lastS1 = 0`. `22 >= 15` (`S2=[22]`); `8 < 15` (`lastS1=1`, swap `8` & `22` $\to$ `[15 | 8 | 22 | 19, 3, 15, 11]`); `19 >= 15` (`S2=[22,19]`); `3 < 15` (`lastS1=2`, swap `3` & `22` $\to$ `[15 | 8, 3 | 19, 22 | 15, 11]`); `15 >= 15` (`S2=[19,22,15]`); `11 < 15` (`lastS1=3`, swap `11` & `19` $\to$ `[15 | 8, 3, 11 | 22, 15, 19]`). Final swap `arr[0]` & `arr[3]`: `[11, 8, 3, 15, 22, 15, 19]`, `pivotIdx = 3`.
> 6. Comparisons: $200 \times 199 / 2 = 19{,}900$. Non-self swaps: $0$ (because `arr[firstUnknown] < pivot` is always false and `lastS1 == first` at the end of every partition).
> 7. Correctness bug: without copying `temp` back into `arr[first..last]`, parent calls read unsorted elements from `arr` and discard the merged work. Performance/memory bug: allocating inside every call wastes $O(N \log N)$ total allocator work instead of reusing a single $O(N)$ temporary buffer allocated once before recursion.
> 8. When `first` and `last` exceed `INT_MAX / 2` (for instance, in binary search or massive arrays), `first + last` overflows signed `int` (undefined behavior in C++), wrapping negative and causing out-of-bounds indexing. Computing `first + (last - first) / 2` avoids overflow while keeping the same result.
> 9. At each level of linked-list Mergesort, splitting a sublist of length $m$ takes $m/2$ pointer steps and merging takes at most $m - 1$ comparisons and $m$ relinks—still $O(m)$ total per call, so each level still sums to $O(N)$ work across $\lceil \log_2 N \rceil$ levels, preserving $\Theta(N \log_2 N)$ time.
> 10. **Median-of-three Quicksort** (or Insertion Sort if $N$ is small / inversions are tightly bounded) is best here. `first`-pivot Quicksort collapses to $\Theta(N^2)$ on 98%-sorted input; array Mergesort requires an extra $O(N)$ buffer, violating the tight RAM constraint; Insertion Sort runs in $O(N + \text{inversions})$ if the remaining 2% disorder is local, whereas if 2% of elements are displaced across the whole array, median-of-three Quicksort guarantees fast in-place $O(N \log N)$ performance without an $O(N)$ buffer.

---

## References

- dbtien — *Data Structures: Divide-and-Conquer Sorting — Mergesort & Quicksort*, local lecture, slides 1–32.

[[Library/data-structures-and-algorithms/iterative-and-radix-sorting|Previous · Lecture 9 — Iterative and Radix Sorting]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/study-review|Next · Study Review]]
