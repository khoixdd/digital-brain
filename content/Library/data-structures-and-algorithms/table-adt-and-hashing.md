---
title: "Lecture 1 — Table ADT and Hashing"
note_id: data-structures-and-algorithms-table-adt-and-hashing
lang: en
type: article
description: "Model value-oriented Table ADTs, compare linear implementations against hash tables, and resolve collisions with chaining and open addressing."
subject: data-structures-and-algorithms
order: 1
tags: ["data-structures", "algorithms", "table-adt", "hashing", "collision-resolution", "lecture"]
sources:
  - "dbtien — Data Structures: Abstract Data Types & Hashing (local lecture, slides 1–61)"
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
> - **Theory & source.** Based on `dbtien — Data Structures: Abstract Data Types & Hashing (local lecture, slides 1–61)`. Citations like **(S14)** or **(S45–S48)** refer to slide numbers in that 61-slide deck.
> - **Reading order.** This is Lecture 1 of Data Structures & Algorithms, bridging linear containers (arrays and linked lists) to non-linear indexing structures.
> - **Scope & boundaries.** Normal prose reconstructs the slide definitions, trade-offs, and worked arithmetic. Callouts labeled **Supplementary** add formal complexity bounds, edge-case guards (such as lazy-deletion tombstones and half-full quadratic probing guarantees), and runnable C++17/Python verification. Source and author review are pending.

## Why this lecture matters

Suppose you manage employee records and need to look up a record by a 9-digit employee ID such as `566-99-3411`, delete departed employees, insert new hires, and occasionally print a sorted report. With an **unsorted** array or linked list, insertion is fast ($O(1)$ at the end or head), but every lookup scans up to $N$ items. With a **sorted** array, binary search drops lookup time to $O(\log N)$, but inserting or deleting shifts up to $N$ elements in memory; with a **sorted** linked list, you lose $O(\log N)$ random access altogether.

Can we look up, insert, and delete by **value** in $O(1)$ expected time without allocating a billion-entry array? **Hash tables** resolve this tension by computing an array index directly from the search key via a **hash function**, pairing $O(1)$ direct array indexing with collision-resolution strategies such as **separate chaining** (arrays of linked lists) and **open addressing** (probing inside the array).

**Roadmap**

1. Distinguish Abstract Data Types from data structures and specify the value-oriented **Table ADT** (S1–S9).
2. Compare linear implementations (unsorted/sorted arrays vs. unsorted/sorted linear linked lists) and expose the search-vs.-update bottleneck (S10–S22).
3. Design hash functions: separate key-to-integer conversion from modulo compression, and justify prime table sizes $M$ (S23–S37, S51–S54).
4. Resolve collisions with **separate chaining** and **open addressing** (linear probing, quadratic probing, double hashing) (S38–S50, S55–S58).
5. Verify both designs in complete, leak-free C++17 and Python code.

**Prerequisites** — [[Library/programming-and-algorithms/arrays-and-indexed-data|Arrays and Indexed Data]] (zero-based indexing, shifting cost, binary search) · [[Library/programming-and-algorithms/linked-lists-and-invariants|Linked Lists and Invariants]] (head/next pointers, heap node ownership) · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] (subject overview).

## 1. Abstract Data Types vs. Data Structures, and the Table ADT

*Theory — slides 1–9*

### 1.1 Position-oriented vs. value-oriented ADTs

An **Abstract Data Type (ADT)** is a problem-domain specification of *what* data values are stored and *what* operations are allowed, independent of memory layout. A **data structure** is a concrete implementation of an ADT (such as a static array, dynamic array, or linear linked list) that chooses *how* bytes and pointers are arranged in memory (S2–S4). Separating the interface from the representation lets a client swap implementations—say, from a sorted array to a hash table—without changing application logic.

Earlier linear ADTs—an **Ordered List**, **Stack**, or **Queue**—are **position-oriented** (S3):

- You insert at position $i$, at the top of a stack, or at the rear of a queue.
- You delete from position $i$, from the top of a stack, or from the front of a queue.

By contrast, a **Table ADT** (also called a dictionary or associative table) is **value-oriented** (S4–S6): callers do not know or care about slot numbers. They supply a **search key** (a designated field inside a multi-field record, such as an employee ID, city name, or contact name) and ask the table to insert, retrieve, or delete the record matching that key.

| Comparison axis | Position-oriented ADT (Stack, Queue, List) | Value-oriented ADT (Table) |
| --- | --- | --- |
| Primary handle | Index $i$, `top`, `front`, or `rear` | Search key $k$ (field value) |
| Client awareness of order | Explicit (LIFO, FIFO, or positional index) | Hidden; client requests by key |
| Typical queries | `pop()`, `dequeue()`, `get(i)` | `retrieve(key)`, `remove(key)` |
| Underlying storage | Array or linear linked list | Array, LLL, hash table, or tree |

### 1.2 Table ADT operations and design choices

Following S7–S9, a minimal **Table ADT** defines four core operations plus an optional traversal:

1. `Create(Table)` — initialize an empty table.
2. `Insert(Table, NewItem)` — store a record containing its search key.
3. `Delete(Table, Key)` — remove the record matching `Key` (returning a success flag if found).
4. `Retrieve(Table, Key, ReturnedData)` — look up `Key` and copy or return the matching record with a boolean success indicator (S7, S20).
5. `Traverse(Table, VisitOrder)` — visit every item in the table, often expected in sorted key order even when the internal structure does not store keys sorted (S9).

Applications also vary in contract details (S8, S18): whether duplicate keys are allowed, whether `Insert` overwrites an existing key (a *replace* semantic) or rejects duplicates, and whether a single record must be searchable by **multiple search keys** (for example, employee ID *and* employee name).

> [!question]- Check yourself — why must `Traverse` hide internal representation?
> Because the ADT contract is value-oriented, the client should not depend on how records sit in memory (S9). If the application needs sorted output from an unsorted array or a hash table, the implementation must sort on demand (or maintain an auxiliary ordered structure) without exposing internal indices to the caller.

## 2. Linear implementations of the Table ADT

*Theory — slides 10–22*

### 2.1 Unsorted and sorted arrays vs. linear linked lists

Before introducing non-linear structures, consider the four **linear** ways to implement a Table ADT with $N$ items (S10–S15):

- **Unsorted array:** `Insert` appends at index $N$ in $O(1)$ time (assuming spare capacity). `Retrieve` and `Delete` require sequential search in $O(N)$ worst-case time; after `Delete`, either the trailing elements shift left or the last element swaps into the vacated slot.
- **Unsorted linear linked list (LLL):** `Insert` prepends at `head` in $O(1)$ time with no capacity limit. `Retrieve` and `Delete` still take $O(N)$ sequential traversal. Compared with an array, every node pays extra memory for a `next` pointer (S12).
- **Sorted array:** `Retrieve` improves to $O(\log N)$ using **binary search**. However, keeping keys sorted forces `Insert` and `Delete` to shift up to $N$ elements in memory—$O(N)$ time—and still requires estimating a maximum capacity upfront unless resized (S13–S15).
- **Sorted LLL:** `Insert` and `Delete` avoid shifting memory once the insertion point is found, and memory grows dynamically. Yet finding the insertion or lookup position still requires sequential traversal from `head`, so `Retrieve`, `Insert`, and `Delete` are all $O(N)$ (S14–S15, S22).

| Implementation | Insert (average / worst) | Retrieve | Delete | Sorted `Traverse` | Dynamic size |
| --- | --- | --- | --- | --- | --- |
| Unsorted array | $O(1)$ (if capacity remains) | $O(N)$ | $O(N)$ | $O(N \log N)$ (must sort first) | Fixed unless resized |
| Unsorted LLL | $O(1)$ (at `head`) | $O(N)$ | $O(N)$ | $O(N \log N)$ (must sort first) | Yes (extra pointer per node) |
| Sorted array | $O(N)$ (shift elements) | $O(\log N)$ (binary search) | $O(N)$ (shift elements) | $O(N)$ | Fixed unless resized |
| Sorted LLL | $O(N)$ (traverse to spot) | $O(N)$ (no random access) | $O(N)$ | $O(N)$ | Yes (extra pointer per node) |

### 2.2 Why binary search requires arrays, and the linear bottleneck

Sequential search inspects items one by one from start to end: best case is $O(1)$ when the first item matches, and worst case is $O(N)$ when the target is last or absent (S20). **Binary search** divides the remaining search interval in half at each step, achieving $O(\log_2 N)$ comparisons, **only if two preconditions hold** (S21–S22):

1. The collection is stored in **sorted order** by the search key.
2. The structure supports **$O(1)$ random access** to jump directly to the middle index `(low + high) / 2`.

A linear linked list violates precondition 2: reaching the middle of $N$ nodes requires walking $\approx N/2$ `next` pointers, so binary search on an LLL degrades to $\Omega(N)$ pointer hops (S22).

> [!note] Supplementary — the exact trade-off trap (S15)
> Slide 15 summarizes the linear dilemma: dynamic capacity favors pointers (LLLs), fast search favors random-access arrays, and frequent updates hurt sorted structures either via shifting (arrays) or sequential searching (LLLs). When an application needs **both** fast lookups and frequent inserts/deletes without static space waste, linear layouts are the wrong tool—motivating **hash tables** (next) and **binary search trees** (later lectures).

> [!question]- Check yourself — can you run binary search on a sorted doubly linked list?
> No in $O(\log N)$ time. Even with both `prev` and `next` pointers, jumping to the midpoint of an arbitrary sub-range still requires walking pointers linearly, keeping search time $\Omega(N)$ instead of $O(\log N)$.

## 3. Hash tables and hash function design

*Theory — slides 23–37, 51–54*

### 3.1 The address-calculator model and collisions

Because a Table ADT client does not dictate physical ordering, we can abandon linear order and treat lookup as an **"address calculator"**—a black box called a **hash function** $h(k)$ that maps a search key $k$ directly to a valid array index in $\{0, 1, \dots, M-1\}$ (S23–S27):

$$\text{index} = h(\text{key}) \in \{0, 1, \dots, M - 1\}$$

With no collisions, `Insert`, `Retrieve`, and `Delete` simply compute `idx = h(key)` and inspect `table[idx]` in $O(1)$ time—without scanning the collection (S25–S27).

Why not guarantee zero collisions by giving *every* possible key its own array slot (a **direct-address table** or trivial **perfect hash function**)? Consider 9-digit employee IDs from `000-00-0000` to `999-99-9999` (S28–S29; note S29 illustrates `###-##-###` while S32–S36 use 9-digit `566-99-3411`). Even for just $100$ active employees, reserving $10^9$ slots wastes over 99.9999% of memory! Whenever the key universe $U$ is vastly larger than table capacity $M$ ($|U| \gg M$), the **pigeonhole principle** guarantees that at least two distinct keys map to the same index—a **collision** (S28, S37).

### 3.2 Separating key-to-integer conversion from compression

Real keys are often strings (names, usernames, ISBNs) rather than integers. Hash function design therefore splits cleanly into **two stages** (S30):

1. **Key-to-integer conversion (hash code):** deterministically convert a non-integer key (character, string, struct) into an integer using *all* parts of the key (S54).
   - *Pitfall:* Simply summing ASCII codes fails on anagrams (`"listen"` and `"silent"` produce the exact same sum). A standard **polynomial rolling hash** computes $\sum_{j=0}^{L-1} c_j \cdot b^{L-1-j}$ (for example, with odd/prime base $b = 131$ in unsigned arithmetic) so character order changes the integer value.
2. **Compression / mapping into $[0, M-1]$:** map the integer key $k$ into a valid table index.

The slides evaluate three integer mapping ideas on the 9-digit key `566-99-3411` with $M = 101$ (S31–S36):

- **Digit selection (S31):** picking the 4th and last digits of `566-99-3411` yields index `91`. *Danger:* if you pick digits that encode external structure—such as the first 3 digits representing a state or geographic region—everyone from the same region collides into the same slot!
- **Folding (S32–S33):** adding parts of the key.
  - Summing single digits of `566-99-3411` gives $5+6+6+9+9+3+4+1+1 = 44$. Because any 9-digit sum lies in $[0, 81]$, indices $82\text{--}100$ are **never used**, guaranteeing extra collisions if $N = 100$ (S32).
  - Grouping by 3 digits gives $566 + 993 + 411 = 1970 \in [0, 2997]$, which still exceeds $[0, 100]$ and needs a second compression step (S33).
- **Modulo arithmetic (S34–S36):** computing the remainder after division by table size $M$:

$$h(k) = k \bmod M$$

For `566993411` and $M = 101$, $566993411 \bmod 101 = 15$, which always lands cleanly in $[0, 100]$ and involves **every digit** of the key (S34, S54).

> [!note] Supplementary — negative integers in C++ `%`
> In C++, the `%` operator yields a negative remainder when the left operand is negative (for instance, `-5 % 11 == -5`). Always normalize signed hash values via `((k % M) + M) % M`, or operate on `uint64_t` / `size_t` before taking `% M`, to prevent out-of-bounds array indexing.

### 3.3 Choosing table size M: why prime numbers matter

Suppose $M$ is a power of $10$ (such as $M = 100$ or $1000$) or a power of $2$ (such as $M = 64$ or $1024$). Modulo arithmetic $k \bmod 10^d$ discards everything except the last $d$ decimal digits, and $k \bmod 2^b$ discards everything except the low $b$ bits (S35). If search keys share trailing patterns—for example, employee IDs or memory addresses that are all multiples of $10$ or $8$—every key lands in a tiny fraction of the table!

Choosing a **prime** table size $M$ (such as $101$, $997$, or $1009$ instead of $100$ or $1000$) ensures $\gcd(k_{\text{step}}, M) = 1$ for any common stride $k_{\text{step}}$ that is not itself a multiple of $M$, spreading patterned keys evenly across all $M$ buckets (S35, S54). Even with a prime $M$, collisions can still happen whenever two keys differ by a multiple of $M$: in S37, `123445678` and `123445779` differ by $101$, so both compute to remainder `44` modulo $101$.

> [!question]- Check yourself — if keys are `10, 20, 30, ..., 1000`, how many buckets are used when $M=100$ vs. $M=101$?
> With $M = 100$, every key ends in `0`, so only the **10** buckets $\{0, 10, 20, \dots, 90\}$ receive keys (10 keys per bucket, 90 empty buckets). With prime $M = 101$, $\gcd(10, 101) = 1$, so all **100** keys map to **100 distinct** buckets with zero collisions.

## 4. Collision resolution: separate chaining vs. open addressing

*Theory — slides 38–58*

When $h(k_1) = h(k_2)$ for distinct keys $k_1 \neq k_2$, we need a deterministic **collision resolution** rule so both records coexist and remain retrievable. There are two major families: **separate chaining** (store colliding items in per-bucket linked lists outside the array) and **open addressing** (probe for another empty slot inside the array itself).

### 4.1 Separate chaining (array of LLL head pointers)

In **separate chaining**, the hash table is a dynamically allocated array of $M$ `Node*` head pointers, each initialized to `nullptr` in the constructor (S41–S43):

```cpp
Node** hash_table = new Node*[tbl_size];
for (int i = 0; i < tbl_size; ++i) {
    hash_table[i] = nullptr;
}
```

Each entry `hash_table[i]` heads a linear linked list (a **chain** or **bucket**) holding all records whose keys hash to `i`.

```mermaid
flowchart LR
  subgraph HT["Hash table array (M = 11)"]
    B0["[0] -> null"]
    B4["[4]"]
    B6["[6]"]
    B10["[10] -> null"]
  end
  N37["(37: Cleo)"]
  N15["(15: Ada)"]
  N17["(17: Dan)"]
  B4 --> N37 --> N15 --> NULL4["null"]
  B6 --> N17 --> NULL6["null"]
```

*How to read the diagram:* `hash_table` is an array of $M = 11$ head pointers. Empty buckets (`[0]`, `[10]`) hold `null`. Keys `15` and `37` both satisfy $k \bmod 11 = 4$, so bucket `[4]` points to a 2-node LLL (`(37: Cleo)` was head-inserted after `(15: Ada)`). Key `17` hashes to $17 \bmod 11 = 6$, forming a 1-node chain at bucket `[6]`.

How each operation works (S44–S47):

- **Insert:** Compute `idx = h(key)`. If duplicates are disallowed or updates are required, scan the short chain at `hash_table[idx]` first; otherwise (or once verified absent), allocate a new `Node` and insert it directly at the **head** (`new_node->next = hash_table[idx]; hash_table[idx] = new_node`) in $O(1)$ without traversing to the tail (S44).
- **Retrieve / Delete:** Compute `idx = h(key)` and linearly search *only* the chain at `hash_table[idx]` until matching `key` or reaching `nullptr` (S45).
- **Dynamic growth & cost:** Total stored items $N$ can exceed $M$ without failing or shifting elements (S46–S47). Define the **load factor** as

$$\alpha = \frac{N}{M}$$

Under a uniform hash function, the expected chain length is $\alpha$ (S53), so `Insert`, `Retrieve`, and `Delete` run in $O(1 + \alpha)$ expected time. In the pathological worst case where all $N$ keys hash to the same bucket, the table collapses into a single LLL of length $N$ ($O(N)$ search). Monitoring chain lengths and **rehashing** into a larger prime $M$ keeps $\alpha$ small (e.g., $\alpha \le 1$) (S47, S50).

### 4.2 Open addressing: linear probing and lazy deletion

In **open addressing**, every record lives directly inside the table array of size $M$ (so $N \le M$ always holds). When `h(key)` is already occupied, we follow a deterministic **probe sequence** $h_0(k), h_1(k), h_2(k), \dots$ until finding the key or an empty slot.

**Linear probing** steps sequentially by $+1$ with wrap-around modulo $M$ (S38–S40, S56):

$$h_i(k) = (h(k) + i) \bmod M, \quad i = 0, 1, 2, \dots, M - 1$$

Linear probing suffers from two key performance issues (S40):

1. **Primary clustering:** Occupied slots merge into long contiguous blocks. Any key hashing anywhere inside a block must walk to the *end* of the block to find an empty slot, lengthening the block even further.
2. **Costly unsuccessful searches:** A failed lookup must keep probing until it hits a genuinely empty slot, making misses slower than hits as $\alpha \to 1$.

> [!note] Supplementary — why naive deletion breaks linear probing (tombstones)
> Suppose $M = 11$, `15` sits at slot $4$ ($15 \bmod 11 = 4$), `26` hashes to $4$ and linearly probes to slot $5$, and `37` hashes to $4$ and linearly probes to slot $6$. If we delete `26` and simply mark slot $5$ as `EMPTY`, a subsequent `Retrieve(37)` starts at $4$, probes $5$, sees `EMPTY`, and falsely returns `false` even though `37` is still at slot $6$!
>
> **Fix (lazy deletion):** Give every slot three states: `EMPTY` (never used), `OCCUPIED` (holds live data), and `DELETED` (a **tombstone**). Search stops only on `EMPTY` (or finding the key), passing right over `DELETED` tombstones; `Insert` can reuse the first `DELETED` slot encountered *after* confirming the key does not already exist later in the probe chain.

### 4.3 Quadratic probing and double hashing

To eliminate primary clustering without leaving the array, we can widen the probe steps (S55–S58):

- **Quadratic probing (S55–S56):** adds increasing squares to the base hash index:

$$h_i(k) = (h(k) + i^2) \bmod M, \quad i = 0, 1, 2, \dots$$

A variant called **Quadratic Residue Search** alternates $+i^2$ and $-i^2$ (S57). Because keys with *different* initial hashes follow different offsets rather than merging into one sequential block, quadratic probing avoids **primary clustering**. However, two keys with the *same* $h(k)$ still follow the exact same probe sequence—known as **secondary clustering**—and quadratic probing does **not** visit every slot in the table (for example, when $M$ is a power of $2$, only a small fraction of positions are reachable, S55).

> [!note] Supplementary — the half-full prime guarantee for quadratic probing
> If $M$ is **prime** and the table is kept strictly less than half full ($N < M/2$, i.e., $\alpha < 0.5$), the first $\lceil M/2 \rceil$ quadratic probes $(h(k) + i^2) \bmod M$ for $0 \le i < \lceil M/2 \rceil$ are guaranteed to land on distinct slots, so an insertion is guaranteed to succeed. Proof sketch: if $i^2 \equiv j^2 \pmod M$ for $0 \le j < i \le (M-1)/2$, then $M \mid (i-j)(i+j)$, impossible because both $0 < i-j < M$ and $0 < i+j < M$ while $M$ is prime.

- **Double hashing (S58):** eliminates both primary and secondary clustering by computing the probe step size from a **second hash function** $h_2(k)$:

$$h_i(k) = (h_1(k) + i \cdot h_2(k)) \bmod M$$

As given on S58, a standard choice when $M$ is prime is to choose a smaller prime $P < M$ and define:

$$h_2(k) = P - (k \bmod P)$$

Why this formula? Because $k \bmod P \in \{0, 1, \dots, P-1\}$, we always have $1 \le h_2(k) \le P < M$. Therefore $h_2(k)$ is **never zero** (preventing an infinite loop at $h_1(k)$) and is **coprime to prime $M$** ($\gcd(h_2(k), M) = 1$), guaranteeing that the probe sequence visits all $M$ slots before repeating.

> [!example] Worked example — tracing double hashing with $M = 11$, $P = 7$
> Let $h_1(k) = k \bmod 11$ and $h_2(k) = 7 - (k \bmod 7)$. Insert keys `15, 26, 37, 17` in order, then delete `26`, then retrieve `17`, then insert `50`:
> 1. `15`: $h_1(15) = 4$ (empty) $\to$ placed at slot **4**.
> 2. `26`: $h_1(26) = 4$ (occupied by `15`). Compute $h_2(26) = 7 - (26 \bmod 7) = 7 - 5 = 2$. Probe $i=1$: $(4 + 1\cdot 2) \bmod 11 = 6$ (empty) $\to$ placed at slot **6**.
> 3. `37`: $h_1(37) = 4$ (occupied by `15`). Compute $h_2(37) = 7 - (37 \bmod 7) = 7 - 2 = 5$. Probe $i=1$: $(4 + 1\cdot 5) \bmod 11 = 9$ (empty) $\to$ placed at slot **9**. Note `26` and `37` collided at slot 4 yet stepped differently (2 vs. 5) — no secondary clustering!
> 4. `17`: $h_1(17) = 6$ (occupied by `26`). Compute $h_2(17) = 7 - (17 \bmod 7) = 7 - 3 = 4$. Probe $i=1$: $(6 + 1\cdot 4) \bmod 11 = 10$ (empty) $\to$ placed at slot **10**.
> 5. `Remove(26)`: marks slot **6** as `DELETED` (tombstone).
> 6. `Retrieve(17)`: probes slot **6** (`DELETED`, keep going!) $\to$ probes slot **10** (`OCCUPIED`, key `17` found in 2 probes!).
> 7. `Insert(50)`: $h_1(50) = 6$ (`DELETED` — remember slot 6 as `firstDeleted`), $h_2(50) = 7 - (50 \bmod 7) = 6$. Probe $i=1$: $(6+6) \bmod 11 = 1$ (`EMPTY` — so `50` is not already in the table!). Place `50` at the remembered tombstone slot **6**.

### 4.4 Multiple search keys and sorted traversal limits

What if an application needs fast lookups by **two** different search keys—say, `employee_id` *and* `name` (S48)? Storing two copies of the full record wastes memory and risks inconsistency on updates. Instead, keep **one** shared physical record (allocated once) and build **two separate hash tables**—one hashed by `employee_id`, the other by `name`—where each node stores a pointer to that shared record (S48).

Finally, remember hashing's fundamental limitation (S51–S52): because a hash function intentionally scatters keys pseudorandomly across $[0, M-1]$, adjacent array slots have **no sorted key relationship**. Implementing sorted `Traverse` on a hash table requires extracting all $N$ records and sorting them in $O(N \log N)$ time. When sorted range queries or ordered traversals are frequent, **binary search trees** (covered in later lectures) are a better fit.

> [!question]- Check yourself — why can't `Insert` immediately overwrite the first `DELETED` tombstone it sees?
> Because the same key might already exist further down its probe chain! If you overwrite the tombstone without scanning until `EMPTY` (or checking all $M$ slots), you could end up with **two copies** of the same key in the table.

## 5. Practice — Runnable C++17 and Python verification

*Practice — original C++17 and Python implementations verifying the lecture's chaining, prime-size, and double-hashing traces*

The C++17 program below implements both **separate chaining** (manual `Node**` array of head pointers, head insertion, cleanup destructor) and **double-hashing open addressing** ($M=11$, $P=7$, `EMPTY`/`OCCUPIED`/`DELETED` slot states) on the exact worked example from Section 4.3, plus a polynomial rolling hash for strings (`"listen"` vs. `"silent"`). Predict the probe count for `Retrieve(17)` and the final slot layout before inspecting the output comments.

```cpp
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>

// Polynomial rolling hash: maps string -> non-negative 64-bit integer
// Uses base 131 so anagrams like "listen" and "silent" produce different hashes.
uint64_t hashString(const std::string& s) {
    uint64_t h = 0;
    for (unsigned char ch : s) {
        h = h * 131ULL + ch;
    }
    return h;
}

// 1. Separate Chaining Hash Table (array of head pointers to singly linked lists)
class ChainedTable {
private:
    struct Node {
        int key;
        std::string value;
        Node* next;
    };

    Node** buckets;
    int cap;
    int count;

    int hash(int key) const {
        int r = key % cap;
        return r < 0 ? r + cap : r;
    }

public:
    explicit ChainedTable(int tableSize) : cap(tableSize), count(0) {
        buckets = new Node*[cap];
        for (int i = 0; i < cap; ++i) {
            buckets[i] = nullptr;
        }
    }

    ~ChainedTable() {
        for (int i = 0; i < cap; ++i) {
            Node* cur = buckets[i];
            while (cur != nullptr) {
                Node* nxt = cur->next;
                delete cur;
                cur = nxt;
            }
        }
        delete[] buckets;
    }

    ChainedTable(const ChainedTable&) = delete;
    ChainedTable& operator=(const ChainedTable&) = delete;

    // Insert or update: scans bucket to preserve unique keys, else inserts at head in O(1)
    void insert(int key, const std::string& val) {
        int idx = hash(key);
        for (Node* cur = buckets[idx]; cur != nullptr; cur = cur->next) {
            if (cur->key == key) {
                cur->value = val;
                return;
            }
        }
        buckets[idx] = new Node{key, val, buckets[idx]};
        ++count;
    }

    bool retrieve(int key, std::string& out) const {
        int idx = hash(key);
        for (Node* cur = buckets[idx]; cur != nullptr; cur = cur->next) {
            if (cur->key == key) {
                out = cur->value;
                return true;
            }
        }
        return false;
    }

    bool remove(int key) {
        int idx = hash(key);
        Node* prev = nullptr;
        Node* cur = buckets[idx];
        while (cur != nullptr) {
            if (cur->key == key) {
                if (prev == nullptr) {
                    buckets[idx] = cur->next;
                } else {
                    prev->next = cur->next;
                }
                delete cur;
                --count;
                return true;
            }
            prev = cur;
            cur = cur->next;
        }
        return false;
    }

    void printBuckets() const {
        std::cout << "ChainedTable (size=" << count << ", M=" << cap << "):\n";
        for (int i = 0; i < cap; ++i) {
            if (buckets[i] != nullptr) {
                std::cout << "  [" << i << "]: ";
                for (Node* cur = buckets[i]; cur != nullptr; cur = cur->next) {
                    std::cout << "(" << cur->key << ":" << cur->value << ")";
                    if (cur->next != nullptr) std::cout << " -> ";
                }
                std::cout << "\n";
            }
        }
    }
};

// 2. Open-Addressing Hash Table with Double Hashing and Tombstones
class DoubleHashTable {
private:
    enum class SlotState { EMPTY, OCCUPIED, DELETED };

    struct Slot {
        int key = 0;
        std::string value;
        SlotState state = SlotState::EMPTY;
    };

    std::vector<Slot> table;
    int cap;     // Prime M
    int primeP;  // Prime P < M for h2(k) = P - (k % P)

    int h1(int key) const {
        int r = key % cap;
        return r < 0 ? r + cap : r;
    }

    int h2(int key) const {
        int r = key % primeP;
        if (r < 0) r += primeP;
        return primeP - r;  // Always in [1, primeP]
    }

public:
    DoubleHashTable(int tableSize, int secondaryPrime)
        : table(tableSize), cap(tableSize), primeP(secondaryPrime) {}

    bool insert(int key, const std::string& val) {
        int start = h1(key);
        int step = h2(key);
        int firstDeleted = -1;

        for (int i = 0; i < cap; ++i) {
            int idx = (start + i * step) % cap;
            if (table[idx].state == SlotState::OCCUPIED) {
                if (table[idx].key == key) {
                    table[idx].value = val;
                    return true;
                }
            } else if (table[idx].state == SlotState::DELETED) {
                if (firstDeleted == -1) firstDeleted = idx;
            } else {  // EMPTY
                int target = (firstDeleted != -1) ? firstDeleted : idx;
                table[target] = {key, val, SlotState::OCCUPIED};
                return true;
            }
        }
        if (firstDeleted != -1) {
            table[firstDeleted] = {key, val, SlotState::OCCUPIED};
            return true;
        }
        return false;  // Table full
    }

    bool retrieve(int key, std::string& out, int& probes) const {
        int start = h1(key);
        int step = h2(key);
        probes = 0;

        for (int i = 0; i < cap; ++i) {
            int idx = (start + i * step) % cap;
            ++probes;
            if (table[idx].state == SlotState::EMPTY) {
                return false;
            }
            if (table[idx].state == SlotState::OCCUPIED && table[idx].key == key) {
                out = table[idx].value;
                return true;
            }
        }
        return false;
    }

    bool remove(int key) {
        int start = h1(key);
        int step = h2(key);

        for (int i = 0; i < cap; ++i) {
            int idx = (start + i * step) % cap;
            if (table[idx].state == SlotState::EMPTY) {
                return false;
            }
            if (table[idx].state == SlotState::OCCUPIED && table[idx].key == key) {
                table[idx].state = SlotState::DELETED;  // Lazy deletion tombstone
                table[idx].value.clear();
                return true;
            }
        }
        return false;
    }

    void printSlots() const {
        std::cout << "DoubleHashTable (M=" << cap << ", P=" << primeP << "):\n";
        for (int i = 0; i < cap; ++i) {
            std::cout << "  [" << i << "]: ";
            if (table[i].state == SlotState::EMPTY) {
                std::cout << "EMPTY\n";
            } else if (table[i].state == SlotState::DELETED) {
                std::cout << "DELETED\n";
            } else {
                std::cout << "(" << table[i].key << ":" << table[i].value << ")\n";
            }
        }
    }
};

int main() {
    std::cout << "hashString(\"listen\") % 101 = " << (hashString("listen") % 101) << "\n";
    std::cout << "hashString(\"silent\") % 101 = " << (hashString("silent") % 101) << "\n\n";

    ChainedTable chained(11);
    chained.insert(15, "Ada");
    chained.insert(26, "Bob");
    chained.insert(37, "Cleo");
    chained.insert(17, "Dan");
    chained.remove(26);
    chained.printBuckets();

    std::string out;
    std::cout << "Chained retrieve(17): " << (chained.retrieve(17, out) ? out : "MISS") << "\n\n";

    DoubleHashTable dbl(11, 7);
    dbl.insert(15, "Ada");
    dbl.insert(26, "Bob");
    dbl.insert(37, "Cleo");
    dbl.insert(17, "Dan");
    dbl.remove(26);

    int probes = 0;
    bool found17 = dbl.retrieve(17, out, probes);
    std::cout << "DoubleHash retrieve(17) after removing 26: "
              << (found17 ? out : "MISS") << " (probes=" << probes << ")\n";

    dbl.insert(50, "Eve");  // 50 % 11 == 6, reuses tombstone at slot 6
    dbl.printSlots();
    return 0;
}

/* Compiled with: g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined
Actual stdout:
hashString("listen") % 101 = 96
hashString("silent") % 101 = 15

ChainedTable (size=3, M=11):
  [4]: (37:Cleo) -> (15:Ada)
  [6]: (17:Dan)
Chained retrieve(17): Dan

DoubleHash retrieve(17) after removing 26: Dan (probes=2)
DoubleHashTable (M=11, P=7):
  [0]: EMPTY
  [1]: EMPTY
  [2]: EMPTY
  [3]: EMPTY
  [4]: (15:Ada)
  [5]: EMPTY
  [6]: (50:Eve)
  [7]: EMPTY
  [8]: EMPTY
  [9]: (37:Cleo)
  [10]: (17:Dan)
*/
```

The Python check below verifies the slide modulo examples (`566993411 % 101`, `123445678 % 101`, `123445779 % 101`) and measures the bucket spread of 100 patterned keys (`10, 20, ..., 1000`) under composite $M=100$ versus prime $M=101$:

```python
keys = [10 * i for i in range(1, 101)]
used_100 = len({k % 100 for k in keys})
used_101 = len({k % 101 for k in keys})
print("566993411 % 101 =", 566993411 % 101)
print("123445678 % 101 =", 123445678 % 101)
print("123445779 % 101 =", 123445779 % 101)
print("distinct buckets for 100 multiples of 10 (M=100):", used_100)
print("distinct buckets for 100 multiples of 10 (M=101):", used_101)
# 566993411 % 101 = 15
# 123445678 % 101 = 44
# 123445779 % 101 = 44
# distinct buckets for 100 multiples of 10 (M=100): 10
# distinct buckets for 100 multiples of 10 (M=101): 100
```

Notice how the C++ run matches every single step of our hand trace: `(37:Cleo)` sits ahead of `(15:Ada)` in bucket `[4]` due to head insertion, `DoubleHashTable` finds `17` in 2 probes across the tombstone at slot 6, and inserting `50` reuses slot 6 cleanly with zero leaks under AddressSanitizer and UndefinedBehaviorSanitizer.

## Common misconceptions and important distinctions

- **ADT vs. data structure** — An ADT specifies *operations by contract* (Table ADT: insert/delete/retrieve by search key), whereas a data structure specifies *memory organization* (sorted array, sorted LLL, chained hash table). Saying "a hash table is an ADT" confuses interface with implementation (S2, S23).
- **Binary search on a sorted LLL** — Sorting a linked list does **not** enable $O(\log N)$ binary search. Without $O(1)$ random access to the midpoint, binary search on an LLL degrades to $\Omega(N)$ pointer traversals (S22).
- **Resetting deleted open-addressing slots to `EMPTY`** — In linear probing, quadratic probing, or double hashing, marking a deleted slot `EMPTY` breaks probe chains for keys placed past it. Always use a `DELETED` tombstone state.
- **Assuming hashing supports fast sorted traversal** — Hashing scatters keys without order; printing all items in sorted key order still requires sorting the $N$ items ($O(N \log N)$), unlike a sorted array or binary search tree (S51–S52).
- **Choosing $M = 100$ or $1024$ with modulo hashing** — Powers of $10$ or $2$ inspect only low digits or bits, causing heavy clustering on patterned keys. Prime table sizes ($101, 997, 1009$) prevent factor alignment with common strides (S35, S54).

## Summary

| Question | Answer | When it applies |
| --- | --- | --- |
| How does a Table ADT differ from Stack/Queue/List? | Table is **value-oriented** (access by search key); Stack/Queue/List are **position-oriented**. | Whenever records are queried by ID, name, or key field. |
| Why do linear table implementations hit a bottleneck? | Unsorted gives $O(1)$ insert but $O(N)$ search; sorted array gives $O(\log N)$ search but $O(N)$ insert/delete; sorted LLL is $O(N)$ for all three. | Any workload mixing frequent searches and frequent updates. |
| How should a hash function be structured? | Convert key to integer using the *entire* key (e.g., rolling hash for strings), then compress via $k \bmod M$ with prime $M$. | General key types (strings, IDs, integers) mapped into $[0, M-1]$. |
| How does separate chaining handle collisions? | Array of $M$ `Node*` head pointers; head insertion is $O(1)$, search/delete scans one chain in $O(1 + \alpha)$ expected time ($\alpha = N/M$). | When $N$ may exceed $M$ or deletions are frequent. |
| How do open-addressing methods differ? | Linear ($+i$) causes primary clustering; quadratic ($+i^2$) causes secondary clustering and needs $\alpha < 0.5$ with prime $M$; double hashing ($+i\cdot h_2(k)$) avoids both. | Fixed-capacity tables requiring lazy-deletion tombstones. |

## Key terms

| Term | Meaning |
| --- | --- |
| Abstract Data Type (ADT) | A specification of data values and operations independent of memory implementation. |
| Table ADT | A value-oriented ADT supporting `Create`, `Insert`, `Delete`, `Retrieve`, and optional `Traverse` by search key. |
| Search key | The field (or composite field) used to identify and locate a record in a table. |
| Hash function | A deterministic function mapping a search key to an array index in $\{0, \dots, M-1\}$. |
| Collision | Two distinct search keys mapping to the same hash table index. |
| Load factor ($\alpha$) | Ratio $N / M$ of stored items $N$ to table capacity $M$; equals average chain length in separate chaining. |
| Separate chaining | Collision resolution storing colliding entries in per-bucket linked lists headed by an array of pointers. |
| Open addressing | Collision resolution storing all items inside the hash array by following a probe sequence. |
| Primary clustering | Long contiguous runs of occupied slots formed by linear probing, slowing both hits and misses. |
| Secondary clustering | Keys sharing the same initial hash $h(k)$ following identical probe sequences (occurs in quadratic probing). |
| Tombstone (`DELETED`) | Marker placed in an open-addressed slot upon deletion so probe searches continue past it. |
| Double hashing | Open addressing using $h_i(k) = (h_1(k) + i \cdot h_2(k)) \bmod M$, commonly with $h_2(k) = P - (k \bmod P)$. |

## Review questions

1. Distinguish an **Abstract Data Type** from a **data structure**, and give two operations that show why a Table ADT is value-oriented rather than position-oriented.
2. Contrast a **sorted array** and a **sorted linear linked list** for implementing a Table ADT across `Insert`, `Retrieve`, `Delete`, and sorted `Traverse`.
3. Why is reserving a direct-address table for 9-digit employee IDs (`000-00-0000` to `999-99-9999`) impractical when storing $100$ employees, and how does hashing solve this?
4. Compute the bucket index of `566-99-3411` under: (a) single-digit folding, (b) 3-digit group folding, and (c) modulo hashing with $M = 101$. Explain why (a) is unsafe for $100$ employees.
5. Why is $M = 1009$ a safer hash table size than $M = 1000$ when keys are employee IDs or multiples of $10$?
6. Suppose we insert `15, 26, 37, 17` into a **separate-chaining** table of size $M = 11$ using head insertion and $h(k) = k \bmod 11$. Draw or list the contents of every non-empty bucket before and after `remove(26)`.
7. In a linear-probing table with $M = 7$ and $h(k) = k \bmod 7$, insert `8, 15, 22`, then delete `15`. Show exactly why resetting `15`'s slot to `EMPTY` breaks `Retrieve(22)`, and explain how `DELETED` fixes it.
8. Why does the double-hashing secondary function $h_2(k) = P - (k \bmod P)$ (with prime $P < M$ and prime $M$) never fail by stepping $0$ slots or skipping half the table?
9. A student writes a `ChainedTable` destructor that runs `delete[] buckets;` without looping over each bucket's linked list. Identify the exact bug and how AddressSanitizer detects it.
10. An application stores $50,000$ user profiles and needs $O(1)$ average lookup by `user_id`, $O(1)$ average lookup by `email`, and an annual sorted report by `user_id`. Design the structure using concepts from this lecture and explain each cost.

> [!question]- Supplementary — suggested answers
> 1. An ADT specifies logical behavior and operations, while a data structure chooses concrete memory layout (arrays vs. pointers). `Retrieve(Table, Key, Out)` and `Delete(Table, Key)` identify entries by key value rather than positional index or stack/queue ends.
> 2. Sorted array: `Retrieve` is $O(\log N)$ via binary search, `Insert`/`Delete` are $O(N)$ due to shifting, `Traverse` is $O(N)$. Sorted LLL: `Retrieve`, `Insert`, `Delete`, and `Traverse` are all $O(N)$ because there is no $O(1)$ midpoint access, though dynamic growth avoids fixed capacity.
> 3. Direct indexing requires $10^9$ slots, leaving $>99.9999\%$ wasted. Hashing compresses the huge key universe into a table of size $M$ proportional to $N$ and resolves collisions algorithmically.
> 4. (a) $5+6+6+9+9+3+4+1+1 = 44$ (max sum is $81$, so slots $82\text{--}100$ are unreachable—at least $19$ collisions guaranteed for $100$ keys). (b) $566+993+411 = 1970$ (range $0\text{--}2997$, still needs modulo compression). (c) $566993411 \bmod 101 = 15$ (uses every digit and lands in $[0, 100]$).
> 5. Because $1000 = 10^3$, $k \bmod 1000$ depends only on the last three digits, clustering multiples of $10$ into $100$ buckets. Prime $1009$ is coprime to $10$, distributing patterned keys across the entire table.
> 6. Before `remove(26)`: `[4]: 37 -> 26 -> 15`, `[6]: 17`. After `remove(26)`: `[4]: 37 -> 15`, `[6]: 17`.
> 7. `8` $\to$ slot 1; `15` $\to$ collides at 1, lands at slot 2; `22` $\to$ collides at 1 and 2, lands at slot 3. If `15`'s slot 2 becomes `EMPTY`, `Retrieve(22)` checks 1 (`8`), checks 2 (`EMPTY`), and falsely stops returning `false`. Marking slot 2 as `DELETED` keeps `Retrieve(22)` probing to slot 3.
> 8. Since $0 \le k \bmod P \le P-1$, $1 \le h_2(k) \le P < M$. Thus $h_2(k) \neq 0$, and because $M$ is prime and $h_2(k) < M$, $\gcd(h_2(k), M) = 1$, so multiples of $h_2(k)$ visit every slot modulo $M$.
> 9. `delete[] buckets` frees only the array of `Node*` pointers, leaking every heap-allocated `Node` inside the chains. AddressSanitizer's LeakSanitizer reports leaked bytes allocated by `new Node` at program exit.
> 10. Allocate each profile record once and maintain two separate-chaining hash tables (one keyed by `user_id`, one by `email`) whose nodes point to the shared record (S48). Both lookups run in $O(1 + \alpha)$ expected time; for the rare annual sorted report, copy the $50,000$ pointers/records and sort in $O(N \log N)$ time.

## References

- dbtien, *Data Structures: Abstract Data Types & Hashing*, local lecture, slides 1–61.

[[Library/data-structures-and-algorithms/index|Previous · Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/index|Data Structures & Algorithms]] · [[Library/data-structures-and-algorithms/recursion-and-recursive-lists|Next · Recursion and Recursive Linked Lists]]
