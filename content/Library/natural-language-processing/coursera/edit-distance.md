---
title: Coursera 1.3 — Minimum Edit Distance and Alignment
note_id: natural-language-processing-coursera-edit-distance
lang: en
type: article
order: 13
sources:
  - slides 01-03-define Min Edit (local teaching source) (L1, slides 1–11)
  - slides 01-03-computingmineditdistance (local teaching source) (L2, slides 1–8)
  - slides 01-03-backtrace (local teaching source) (L3, slides 1–9)
  - slides 01-03-weighted (local teaching source) (L4, slides 1–7)
  - slides 01-03-combio (local teaching source) (L5, slides 1–17)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - nlp
  - edit-distance
  - dynamic-programming
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Sources.** Compiled from Dan Jurafsky's Coursera NLP Week 1 module on Minimum Edit Distance (five sub-lessons: **L1** defining minimum edit distance, **L2** computing minimum edit distance, **L3** backtrace for computing alignments, **L4** weighted minimum edit distance, and **L5** minimum edit distance in computational biology) and their video transcripts. Inline citations such as **(L2 S3)** refer to sub-lesson 2, slide 3.
> **Original vs. supplementary.** Standard paragraphs restate the lecture slides and spoken explanations with inline slide references. Callouts and subsections titled **Supplementary** add clarifications, mathematical corrections to slide notation, worked checks, and runnable Python implementations that are not part of the original slides.
> **Review status.** Generated from the source decks and transcripts; not yet reviewed by the note owner.

## Overview

Minimum edit distance provides a principled, quantitative way to answer a fundamental question across natural language processing and computational biology: **how similar are two strings?** **(L1 S2)**. Rather than comparing strings only by exact equality, edit distance measures the minimum total cost of elementary character-level (or word-level) edits needed to transform one sequence into another **(L1 S3, L1 S7)**. This lecture develops the formal definition of edit distance, the bottom-up dynamic programming (DP) algorithm for computing it, the backtrace procedure for recovering optimal character alignments, weighted extensions informed by error confusion matrices, and the closely related similarity-maximization algorithms used in computational biology (**Needleman-Wunsch**, overlap detection, and **Smith-Waterman**) **(L1–L5)**.

**Learning objectives.** After studying this lecture, you should be able to:

- Define minimum edit distance in terms of insertion, deletion, and substitution operations, and distinguish unit-cost edit distance from Levenshtein distance (cost 1/1/2) **(L1 S3–S5)**.
- Formulate string transformation as a shortest-path search problem and define the prefix subproblem $D(i, j)$ **(L1 S8–S10)**.
- Fill a bottom-up dynamic programming table using the Levenshtein initialization, recurrence, and termination rules **(L2 S2–S7)**.
- Maintain and follow backtrace pointers (`LEFT`, `DOWN`, `DIAG`) to extract an optimal alignment in $O(nm)$ time and $O(nm)$ space **(L3 S2–S8)**.
- Generalize the DP recurrence to character-specific weighted edit costs using confusion matrices **(L4 S2–S5)**.
- Contrast NLP distance minimization with biological similarity maximization across Needleman-Wunsch global alignment, overlap detection, and Smith-Waterman local alignment **(L5 S4–S16)**.

## 1. Defining Minimum Edit Distance

### 1.1 String similarity and NLP/biology applications

String similarity arises across many tasks **(L1 S2, L1 S7)**:

- **Spell correction.** If a user types `"graffe"`, which candidate word—`graf`, `graft`, `grail`, or `giraffe`—is closest to what they typed? **(L1 S2)**.
- **Computational biology.** Given two sequences of nucleotide bases (`A`, `C`, `G`, `T`), such as `AGGCTATCACCTGACCTCCAGGCCGATGCCC` and `TAGCTATCACGACCGCGGTCGATTTGCCCGAC`, we seek a character-level alignment that pairs each letter to a letter or a gap (`-`):

```text
-AGGCTATCACCTGACCTCCAGGCCGA--TGCCC---
TAG-CTATCAC--GACCGC--GGTCGATTTGCCCGAC
```

**(L1 S2, L1 S6)**.
- **Machine translation (MT) and speech recognition evaluation.** Word-level edit distance compares a system hypothesis $H$ against a human reference $R$ by counting word substitutions (`S`), insertions (`I`), and deletions (`D`) **(L1 S7)**:

```text
R: Spokesman confirms     senior government adviser was shot
H: Spokesman said     the senior            adviser was shot dead
             S        I              D                        I
```

**(L1 S7)**.
- **Named entity extraction and entity coreference.** Word-level edit distance helps recognize that surface variants such as `IBM Inc.` vs. `IBM`, or `Stanford President John Hennessy` vs. `Stanford University President John Hennessy`, differ by only one word and likely refer to the same entity **(L1 S7)**.

### 1.2 Edit operations, alignment, and Levenshtein cost

The **minimum edit distance** between two strings is the minimum number (or total cost) of editing operations—**insertion**, **deletion**, and **substitution**—needed to transform one string into the other **(L1 S3)**. While more complex operations such as transpositions or long-distance movements exist, standard edit distance restricts attention to these three elementary operations **(L1 S3 transcript)**.

Consider transforming `"intention"` into `"execution"` via the following alignment, where `*` denotes a gap (a deletion from the source when appearing in the target row, or an insertion into the source when appearing in the source row) **(L1 S4–S5)**:

```text
I N T E * N T I O N
| | | | | | | | | |
* E X E C U T I O N
d s s   i s
```

Reading left to right **(L1 S4–S5)**:

1. Delete `I` (`d`).
2. Substitute `N` with `E` (`s`).
3. Substitute `T` with `X` (`s`).
4. Match `E` with `E` (zero edits).
5. Insert `C` (`i`).
6. Substitute `N` with `U` (`s`).
7. Match `T`, `I`, `O`, `N` with `T`, `I`, `O`, `N` (zero edits).

Under different cost models **(L1 S5)**:

- **Unit cost (1/1/1).** If insertion, deletion, and substitution each have cost $1$, the edit distance is $1 + 1 + 1 + 1 + 1 = 5$ **(L1 S5)**.
- **Levenshtein distance (1/1/2).** In the Levenshtein weighting used throughout this lecture, insertion and deletion each cost $1$, whereas substitution costs $2$ (reflecting a deletion followed by an insertion). With three substitutions, one deletion, and one insertion, the distance is $1 + 2 + 2 + 1 + 2 = 8$ **(L1 S5)**.

### 1.3 Minimum edit distance as search and formal prefix definition

Finding the minimum edit distance can be viewed as a graph search problem **(L1 S8)**:

- **Initial state:** the source word we are transforming (e.g., `"intention"`).
- **Operators:** delete, insert, substitute.
- **Goal state:** the target word we want to reach (e.g., `"execution"`).
- **Path cost:** the cumulative cost of edits, which we seek to minimize.

```mermaid
flowchart TD
    S["intention"] -->|Del| A["ntention"]
    S -->|Ins| B["eintention"]
    S -->|Sub| C["entention"]
```

**(L1 S8)**.

However, the space of all possible edit sequences is enormous, so naive search (such as exploring all paths in a tree) is intractable **(L1 S9)**. Crucially, many distinct sequences of edits arrive at the exact same intermediate state; we do not need to keep every path to a revisited state, only the **shortest path** reaching it **(L1 S9)**.

To formalize this state space, for two strings $X$ of length $n$ and $Y$ of length $m$, define $D(i, j)$ to be the edit distance between the prefix $X[1..i]$ (the first $i$ characters of $X$) and the prefix $Y[1..j]$ (the first $j$ characters of $Y$) **(L1 S10)**. The edit distance between the full strings $X$ and $Y$ is then $D(n, m)$ **(L1 S10)**.

## 2. Computing Minimum Edit Distance via Dynamic Programming

### 2.1 Bottom-up tabular computation and Levenshtein recurrence

**Dynamic programming (DP)** computes $D(n, m)$ in a table by combining solutions to smaller subproblems bottom-up: we compute $D(i, j)$ for small prefixes $i, j$ first and use those stored values to compute larger $D(i, j)$ **(L2 S2)**.

For Levenshtein distance (insertion cost $1$, deletion cost $1$, substitution cost $2$) **(L2 S3)**:

- **Initialization (base cases):** transforming a length-$i$ prefix of $X$ to the empty string requires $i$ deletions, and transforming the empty string to a length-$j$ prefix of $Y$ requires $j$ insertions:

$$
D(i, 0) = i, \qquad D(0, j) = j
$$

**(L2 S3)**.

- **Recurrence relation:** for each $i = 1, \dots, N$ and $j = 1, \dots, M$:

$$
D(i, j) = \min \begin{cases}
D(i - 1, j) + 1 \\
D(i, j - 1) + 1 \\
D(i - 1, j - 1) + \begin{cases} 2 & \text{if } X(i) \neq Y(j) \\ 0 & \text{if } X(i) = Y(j) \end{cases}
\end{cases}
$$

**(L2 S3)**.

- **Termination:** $D(N, M)$ is the minimum edit distance between $X$ and $Y$ **(L2 S3)**.

> [!note] Supplementary — Indexing and loop-bound notation
> Notice two minor notational inconsistencies across the slides:
> 1. **Swapped loop bounds:** **(L1 S10)** defines $X$ of length $n$ and $Y$ of length $m$ with answer $D(n, m)$, whereas the pseudocode in **(L2 S3)** and **(L3 S5)** writes `For each i = 1...M` and `For each j = 1...N` while still terminating at `D(N, M)`. In the `"intention"` $\to$ `"execution"` table both strings have length $9$, so $N = M = 9$ hides the swap. When implementing DP for unequal string lengths, loop $i = 1 \dots |X|$ (rows, $N$) and $j = 1 \dots |Y|$ (columns, $M$), and return $D(N, M)$.
> 2. **Origin orientation:** In the NLP slides **(L2 S4–S7, L3 S3–S4)**, row $i$ increases **upward** from `#` ($i = 0$) at the bottom-left to `N` ($i = 9$) at the top, and column $j$ increases **rightward** from `#` ($j = 0$) to `N` ($j = 9$). Thus `D(i-1, j)` (deletion from $X$) lies directly **below** `D(i, j)`, and `D(i, j-1)` (insertion from $Y$) lies directly to the **left**—which explains why the backtrace pointer for deletion is called `DOWN` in **(L3 S5)**!

### 2.2 Step-by-step table walkthrough: `intention` to `execution`

In **(L2 S4–S6)**, the table is initialized with $D(0,0) = 0$ at the bottom-left (`#`, `#`), the column $j = 0$ filled from $1$ to $9$ for `INTENTION`, and the row $i = 0$ filled from $1$ to $9$ for `EXECUTION`.

- **Cell $(1, 1)$ (`I` $\to$ `E`):** We take the minimum of deleting `I` ($D(0, 1) + 1 = 1 + 1 = 2$), inserting `E` ($D(1, 0) + 1 = 1 + 1 = 2$), or substituting `I` $\to$ `E` ($D(0, 0) + 2 = 0 + 2 = 2$), giving $D(1, 1) = 2$ **(L2 S5 transcript)**.
- **Cell $(2, 1)$ (`IN` $\to$ `E`):** Minimum of $D(1, 1) + 1 = 3$, $D(2, 0) + 1 = 3$, and $D(1, 0) + 2 = 3$, giving $D(2, 1) = 3$ **(L2 S5 transcript)**.
- **Cell $(4, 3)$ (`INTE` $\to$ `EXE`):** Because `X(4) = 'E'` matches `Y(3) = 'E'`, the diagonal transition adds $0$: $D(3, 2) + 0 = 5$, which beats deletion ($D(3, 3) + 1 = 7$) and ties with insertion ($D(4, 2) + 1 = 5$) **(L2 S7, L3 S4)**.

Continuing across all rows and columns yields the complete DP table **(L2 S7)** (with bold values marking the optimal path highlighted in **(L2 S7)**):

| $X \backslash Y$ | `#` | `E` | `X` | `E` | `C` | `U` | `T` | `I` | `O` | `N` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `N` | 9 | 8 | 9 | 10 | 11 | 12 | 11 | 10 | 9 | **8** |
| `O` | 8 | 7 | 8 | 9 | 10 | 11 | 10 | 9 | **8** | 9 |
| `I` | 7 | 6 | 7 | 8 | 9 | 10 | 9 | **8** | 9 | 10 |
| `T` | 6 | 5 | 6 | 7 | 8 | 9 | **8** | 9 | 10 | 11 |
| `N` | 5 | 4 | 5 | 6 | 7 | **8** | 9 | 10 | 11 | 10 |
| `E` | 4 | 3 | 4 | **5** | **6** | 7 | 8 | 9 | 10 | 9 |
| `T` | 3 | 4 | **5** | 6 | 7 | 8 | 7 | 8 | 9 | 8 |
| `N` | 2 | **3** | 4 | 5 | 6 | 7 | 8 | 7 | 8 | 7 |
| `I` | **1** | 2 | 3 | 4 | 5 | 6 | 7 | 6 | 7 | 8 |
| `#` | **0** | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |

The upper-right corner gives $D(9, 9) = 8$, confirming that the Levenshtein edit distance between `"intention"` and `"execution"` is $8$ **(L2 S7)**.

## 3. Backtrace for Computing Alignments

### 3.1 Backtrace pointers and optimal substructure

Knowing only the scalar edit distance is often insufficient; applications from spell checking to MT and computational biology need the **character-level alignment** showing which symbol in $X$ corresponds to which symbol in $Y$ **(L3 S2)**. We recover this alignment by maintaining a **backtrace** pointer $\text{ptr}(i, j)$ every time we fill a cell $(i, j)$, recording which predecessor cell(s) achieved the minimum **(L3 S2, L3 S5)**:

$$
\text{ptr}(i, j) = \begin{cases}
\text{LEFT} & \text{if } D(i, j) = D(i, j - 1) + 1 \quad (\text{insertion}) \\
\text{DOWN} & \text{if } D(i, j) = D(i - 1, j) + 1 \quad (\text{deletion}) \\
\text{DIAG} & \text{if } D(i, j) = D(i - 1, j - 1) + c(i, j) \quad (\text{substitution / match})
\end{cases}
$$

where $c(i, j) = 2$ if $X(i) \neq Y(j)$ and $0$ if $X(i) = Y(j)$ **(L3 S5)**.

In **(L3 S4)**, multiple arrows often tie for the minimum in a single cell (for example, `D(1, 1) = 2` has `↙ ← ↓`, whereas `D(4, 1) = 3` (`INTE` $\to$ `E`) comes strictly from `↙` because matching `E == E` costs $0$). Tracing back from the upper-right cell $(9, 9) = 8$ along the shaded path `(9,9) → (8,8) → (7,7) → (6,6) → (5,5) → (4,4) → (4,3) → (3,2) → (2,1) → (1,0) → (0,0)` yields the alignment in **(L3 S7)**:

- `(0, 0) → (1, 0)`: delete `I` (cost $+1$)
- `(1, 0) → (2, 1)`: substitute `N → E` (cost $+2$)
- `(2, 1) → (3, 2)`: substitute `T → X` (cost $+2$)
- `(3, 2) → (4, 3)`: match `E == E` (cost $+0$)
- `(4, 3) → (4, 4)`: insert `C` (cost $+1$)
- `(4, 4) → (5, 5)`: substitute `N → U` (cost $+2$)
- `(5, 5) → (9, 9)`: match `T, I, O, N` (cost $+0$)

Geometrically, every non-decreasing path from $(0, 0)$ to $(N, M)$ in the distance matrix corresponds to a valid alignment of the two sequences, and DP succeeds because **an optimal alignment is composed of optimal subalignments** (optimal substructure) **(L3 S6)**.

### 3.2 Complexity analysis

For strings of length $n$ and $m$ **(L3 S8)**:

- **Time complexity:** $O(nm)$, since the $(n+1) \times (m+1)$ matrix has $O(nm)$ cells and each cell is computed in $O(1)$ time.
- **Space complexity:** $O(nm)$ to store the distance matrix and backtrace pointers.
- **Backtrace time:** $O(n + m)$, since each step decreases $i$, $j$, or both by $1$; at most $n$ deletions and $m$ insertions can occur along any alignment path.

### 3.3 Supplementary — Python implementation of Levenshtein DP and backtrace

> [!example] Supplementary — Executable DP and backtrace in standard-library Python
> The following self-contained script implements Levenshtein minimum edit distance (costs `ins=1`, `del=1`, `sub=2`) with backtrace pointers, and reproduces both the distance $8$ and the exact lecture alignment for `"intention"` $\to$ `"execution"`.
>
> ```python
> def levenshtein_align(source: str, target: str, ins_cost=1, del_cost=1, sub_cost=2):
>     n, m = len(source), len(target)
>     D = [[0] * (m + 1) for _ in range(n + 1)]
>     ptr = [[""] * (m + 1) for _ in range(n + 1)]
>     for i in range(1, n + 1):
>         D[i][0] = D[i - 1][0] + del_cost
>         ptr[i][0] = "DOWN"
>     for j in range(1, m + 1):
>         D[0][j] = D[0][j - 1] + ins_cost
>         ptr[0][j] = "LEFT"
> 
>     for i in range(1, n + 1):
>         for j in range(1, m + 1):
>             diag_cost = 0 if source[i - 1] == target[j - 1] else sub_cost
>             # Tie-breaking order (DIAG, LEFT, DOWN) recovers the lecture alignment.
>             candidates = [
>                 (D[i - 1][j - 1] + diag_cost, "DIAG"),
>                 (D[i][j - 1] + ins_cost, "LEFT"),
>                 (D[i - 1][j] + del_cost, "DOWN"),
>             ]
>             D[i][j], ptr[i][j] = min(candidates, key=lambda item: item[0])
> 
>     src_aln, tgt_aln, ops = [], [], []
>     i, j = n, m
>     while i > 0 or j > 0:
>         move = ptr[i][j]
>         if move == "DIAG":
>             src_aln.append(source[i - 1])
>             tgt_aln.append(target[j - 1])
>             ops.append(" " if source[i - 1] == target[j - 1] else "s")
>             i -= 1
>             j -= 1
>         elif move == "LEFT":
>             src_aln.append("*")
>             tgt_aln.append(target[j - 1])
>             ops.append("i")
>             j -= 1
>         else:
>             src_aln.append(source[i - 1])
>             tgt_aln.append("*")
>             ops.append("d")
>             i -= 1
> 
>     return (
>         D[n][m],
>         "".join(reversed(src_aln)),
>         "".join(reversed(tgt_aln)),
>         "".join(reversed(ops)),
>     )
> 
> 
> dist, s_aln, t_aln, ops = levenshtein_align("intention", "execution")
> print("Levenshtein distance:", dist)
> print("Source:", " ".join(s_aln))
> print("Target:", " ".join(t_aln))
> print("Ops:   ", " ".join(ops).rstrip())
> # Levenshtein distance: 8
> # Source: i n t e * n t i o n
> # Target: * e x e c u t i o n
> # Ops:    d s s   i s
> ```

## 4. Weighted Minimum Edit Distance

### 4.1 Motivation and spelling confusion matrices

Uniform costs are often unrealistic **(L4 S2)**:

- **In spell correction**, some letters are far more likely to be mistyped or substituted for one another than others—due to vowel confusions, nearby keys on a keyboard, or homologous fingers on opposite hands **(L4 S2, L4 S3 transcript)**.
- **In computational biology**, certain insertions, deletions, or nucleotide/amino-acid substitutions occur much more frequently than others due to biochemical and evolutionary constraints **(L4 S2)**.

To capture empirical error frequencies in spelling, **(L4 S3)** shows a **confusion matrix for spelling errors** (`sub[X, Y]` = empirical count of substituting incorrect letter $X$ for correct letter $Y$): for example, `e` is frequently confused with `a` (`388` times when `e` is typed for `a`, `342` times when `a` is typed for `e`), `i` (`146`), and `o` (`116`), whereas `a` and `b` are almost never confused (`0`) **(L4 S3)**.

### 4.2 Weighted recurrence and origin of the term "dynamic programming"

Weighted minimum edit distance replaces constant costs with lookup tables `del[x(i)]`, `ins[y(j)]`, and `sub[x(i), y(j)]` **(L4 S5)**:

- **Initialization:**

$$
D(0, 0) = 0, \qquad D(i, 0) = D(i - 1, 0) + \text{del}[x(i)], \qquad D(0, j) = D(0, j - 1) + \text{ins}[y(j)]
$$

- **Recurrence relation:**

$$
D(i, j) = \min \begin{cases}
D(i - 1, j) + \text{del}[x(i)] \\
D(i, j - 1) + \text{ins}[y(j)] \\
D(i - 1, j - 1) + \text{sub}[x(i), y(j)]
\end{cases}
$$

- **Termination:** $D(N, M)$ is the weighted edit distance **(L4 S5)**.

> [!note] Supplementary — Index bounds in weighted initialization
> On **(L4 S5)**, the initialization constraints are printed as `1 < i <= N` and `1 < j <= M`; mathematically, they must apply for $1 \le i \le N$ and $1 \le j \le M$ so that $D(1, 0)$ and $D(0, 1)$ are defined from $D(0, 0) = 0$. Also, for identical characters $x(i) = y(j)$, $\text{sub}[x(i), y(j)] = 0$ under standard distance conventions.

As historical context, Richard Bellman explained in his 1984 autobiography (*Eye of the Hurricane*) that he coined the term **"dynamic programming"** in the 1950s as a branding choice: the Secretary of Defense disliked the word "research," whereas "dynamic" captured the multistage nature of the method and carried no pejorative connotation **(L4 S6)**.

## 5. Minimum Edit Distance in Computational Biology

### 5.1 Similarity maximization and Needleman-Wunsch global alignment

In computational biology, sequence alignment is used to compare genes across species (to find conserved regions, infer function, and uncover evolutionary forces), assemble DNA sequencing fragments, and compare individuals to detect mutations **(L5 S2–S3)**.

A key convention shift separates the two fields **(L5 S4)**:

- **NLP** generally minimizes **distance** (penalties/weights).
- **Computational biology** generally maximizes **similarity** (scores: positive score for matches, penalty for mismatches and gaps).

The biological counterpart of global weighted edit distance is the **Needleman-Wunsch algorithm** **(L5 S5)**:

- **Initialization:** $D(i, 0) = -i \cdot d$ and $D(0, j) = -j \cdot d$, where $d > 0$ is the linear gap penalty **(L5 S5)**.
- **Recurrence relation:**

$$
D(i, j) = \max \begin{cases}
D(i - 1, j) - d \\
D(i, j - 1) - d \\
D(i - 1, j - 1) + s[x(i), y(j)]
\end{cases}
$$

where $s[x(i), y(j)]$ is the substitution/match score **(L5 S5)**.
- **Termination:** $D(N, M)$ gives the optimal global alignment score **(L5 S5)** (note that the slide says "is distance" by analogy with L2/L4, though Needleman-Wunsch maximizes similarity score).
- **Matrix orientation:** Unlike the bottom-left NLP tables in **(L2–L3)**, the Needleman-Wunsch matrix places the origin $(0, 0)$ at the **upper left** **(L5 S6)**.

### 5.2 Overlap detection (semi-global alignment)

In DNA sequencing assembly (aligning two overlapping reads where one begins before the other and ends earlier) or searching for a short gene (e.g., a mouse gene) inside a much longer sequence (e.g., a human chromosome), we want **free gaps at the beginning and end** of the alignment **(L5 S7–S8)**:

```text
----------CTATCACCTGACCTCCAGGCCGATGCCCCTTCCGGC
GCGAGTTCATCTATCAC--GACCGC--GGTCG--------------
```

**(L5 S7)**.

The **overlap detection variant** makes two minimal changes to Needleman-Wunsch **(L5 S9)**:

1. **Initialization:** set $F(i, 0) = 0$ and $F(0, j) = 0$ for all $i, j$, so starting an alignment partway into either sequence incurs zero gap penalty **(L5 S9)**.
2. **Termination:** instead of taking $F(M, N)$, take the maximum over the entire final row and final column so trailing gaps are unpenalized:

$$
F_{\text{OPT}} = \max \left( \max_i F(i, N), \; \max_j F(M, j) \right)
$$

and trace back from that maximizing boundary cell **(L5 S9)**.

### 5.3 Smith-Waterman local alignment

Even more generally, **local alignment** seeks two substrings $x'$ of $x = x_1 \dots x_M$ and $y'$ of $y = y_1 \dots y_N$ whose optimal global alignment score is maximum—for instance, locating `cccggg` shared between `aaaacccccggggtta` and `ttcccgggaaccaacc` while ignoring poorly aligning flanking regions **(L5 S10–S11)**.

The **Smith-Waterman algorithm** modifies Needleman-Wunsch as follows **(L5 S11–S12)**:

- **Initialization:** $F(0, j) = 0$ and $F(i, 0) = 0$ **(L5 S11)**.
- **Recurrence (iteration):** add $0$ to the $\max$, resetting negative-scoring prefixes to zero so the alignment can restart anywhere inside the matrix **(L5 S11)**:

$$
F(i, j) = \max \begin{cases}
0 \\
F(i - 1, j) - d \\
F(i, j - 1) - d \\
F(i - 1, j - 1) + s(x_i, y_j)
\end{cases}
$$

- **Termination:**
  1. For the single **best local alignment**, compute $F_{\text{OPT}} = \max_{i,j} F(i, j)$ across the entire matrix and trace back from that cell until hitting a $0$ **(L5 S12)**.
  2. Finding **all local alignments scoring $> t$** by tracing back from every cell with $F(i, j) > t$ is complicated by **overlapping local alignments** that merge into shared paths during backtrace **(L5 S12)**.

**(L5 S13–S16)** work through $X = \text{ATCAT}$ and $Y = \text{ATTATC}$ with match score $+1$ and mismatch/gap penalty $d = 1$ ($-1$ for deletion, insertion, or substitution). Two cells attain the maximum score $F_{\text{OPT}} = 3$ **(L5 S14–S16)**:

1. Cell $(5, 5)$ traces back along `(5,5) → (4,4) → (3,3) → (2,2) → (1,1) → (0,0)`, aligning `ATCAT` with `ATTAT` (four matches and one `C`/`T` mismatch: $4 - 1 = 3$) **(L5 S15)**.
2. Cell $(3, 6)$ traces back along `(3,6) → (2,5) → (1,4) → (0,3)`, aligning `ATC` with `ATC` (three exact matches: $3$) **(L5 S16)**.

> [!note] Supplementary — Verifying the Smith-Waterman table in Python
> Running the exact Smith-Waterman recurrence on $X = \text{ATCAT}$ and $Y = \text{ATTATC}$ (with `match = +1`, `penalty = -1`) confirms both optimal endpoints `(3, 6)` and `(5, 5)` with score `3`, and reveals two minor manual arithmetic slips in the slide matrix **(L5 S14–S16)**: $F(2, 6)$ should be $1$ (from $F(2, 5) - 1 = 2 - 1 = 1$, printed as `0` on the slide) and $F(5, 3)$ should be $1$ (from matching `T` with `T` at $F(4, 2) + 1 = 0 + 1 = 1$, or $F(5, 2) - 1 = 1$, printed as `0` on the slide). Neither affects the optimal score-3 alignments.
>
> ```python
> def smith_waterman(x: str, y: str, match: int = 1, penalty: int = 1):
>     n, m = len(x), len(y)
>     F = [[0] * (m + 1) for _ in range(n + 1)]
>     for i in range(1, n + 1):
>         for j in range(1, m + 1):
>             sub_score = match if x[i - 1] == y[j - 1] else -penalty
>             F[i][j] = max(
>                 0,
>                 F[i - 1][j] - penalty,
>                 F[i][j - 1] - penalty,
>                 F[i - 1][j - 1] + sub_score,
>             )
>     best = max(F[i][j] for i in range(n + 1) for j in range(m + 1))
>     opt_cells = [(i, j) for i in range(n + 1) for j in range(m + 1) if F[i][j] == best]
>     return F, best, opt_cells
> 
> 
> F, best, opt_cells = smith_waterman("ATCAT", "ATTATC")
> print("Best local score:", best)
> print("Optimal endpoints:", opt_cells)
> print("F(2,6), F(5,3):", F[2][6], F[5][3])
> # Best local score: 3
> # Optimal endpoints: [(3, 6), (5, 5)]
> # F(2,6), F(5,3): 1 1
> ```

## Common misconceptions and important distinctions

- **Unit-cost edit distance vs. Levenshtein distance.** In **(L1 S5)**, unit cost (1 for insertion, deletion, substitution) gives distance `5` for `"intention"` $\to$ `"execution"`, whereas Levenshtein distance (substitution cost `2`, insertion/deletion cost `1`) gives `8`. Always verify which substitution weight is intended.
- **Uniqueness of distance vs. non-uniqueness of optimal alignments.** The minimum edit distance $D(n, m)$ is unique, but multiple backtrace paths can achieve that minimum when ties occur (seen in cells with multiple arrows in **(L3 S4)** and in the two score-3 local alignments in **(L5 S15–S16)**).
- **Table orientation (`DOWN` vs. `UP`).** In **(L2–L3)**, $i$ increases upward from the bottom-left origin, so moving from $(i, j)$ back to $(i - 1, j)$ points `DOWN` (deletion). In Needleman-Wunsch **(L5 S6)** and standard matrix indexing, $(0, 0)$ is at the upper left, so $(i - 1, j)$ is `UP`. Do not confuse arrow direction names with row/column index decrements.
- **Global, overlap, and local alignment differences.** Only three small changes distinguish them in **(L5)**:
  - **Global (Needleman-Wunsch):** boundary initialized to $-i\cdot d, -j\cdot d$; no `0` floor in recurrence; terminates at $(N, M)$.
  - **Overlap detection:** boundary initialized to `0`; no `0` floor in recurrence; terminates at $\max$ along final row or column.
  - **Local (Smith-Waterman):** boundary initialized to `0`; `0` floor added inside the $\max$ recurrence; terminates at $\max_{i,j} F(i, j)$ anywhere in the matrix.

## Summary

- Minimum edit distance quantifies string similarity as the minimum cost of insertions, deletions, and substitutions transforming source $X$ into target $Y$ **(L1 S3–S5)**, with applications in spelling correction, MT/speech evaluation, coreference, and sequence alignment **(L1 S2, S7)**.
- Dynamic programming avoids exponential naive search by storing shortest prefix distances $D(i, j)$ in an $(n+1)\times(m+1)$ table in $O(nm)$ time and $O(nm)$ space **(L1 S9–S10, L2 S2–S3, L3 S8)**.
- Backtrace pointers (`LEFT`, `DOWN`, `DIAG`) reconstruct an optimal alignment in $O(n + m)$ steps **(L3 S2–S8)**.
- Weighted minimum edit distance incorporates domain-specific costs such as empirical keyboard/vowel confusion matrices **(L4 S2–S5)**.
- Computational biology adapts the same DP framework to maximize similarity scores via Needleman-Wunsch (global), overlap detection (free end gaps), and Smith-Waterman (local substring alignment with zero-clamping) **(L5 S4–S16)**.

## Review questions

1. Why is the Levenshtein distance between `"intention"` and `"execution"` equal to $8$, whereas the unit-cost edit distance is $5$?
2. Why can dynamic programming compute $D(n, m)$ in $O(nm)$ time instead of searching all edit sequences exponentially?
3. How do backtrace pointers (`LEFT`, `DOWN`, `DIAG`) map to edit operations when reconstructing an alignment, and what is the worst-case length of a backtrace path?
4. When would you use weighted minimum edit distance instead of uniform 1/1/2 costs? Give one NLP example and one biology example from the lecture.
5. Compare Needleman-Wunsch, overlap detection, and Smith-Waterman in terms of (a) matrix initialization, (b) recurrence relation, and (c) termination cell.
6. In the Smith-Waterman example (`X = ATCAT`, `Y = ATTATC`, match $+1$, mismatch/gap $-1$), why does `ATCAT` vs. `ATTAT` achieve score $3$ even though `C` and `T` mismatch in the middle?

> [!question]- Short answers
> 1. Under the alignment `INTE*NTION` / `*EXECUTION`, there are 1 deletion, 1 insertion, and 3 substitutions (plus 4 matches). At unit cost $(1,1,1)$ the sum is $1+1+3(1)=5$; under Levenshtein costs $(1,1,2)$ substitutions cost $2$, giving $1+1+3(2)=8$.
> 2. Many distinct edit sequences reach the same prefix pair $(X[1..i], Y[1..j])$. By optimal substructure, only the minimum cost $D(i, j)$ to reach each state matters, reducing the state space to $(n+1)(m+1)$ table entries filled in $O(1)$ per cell.
> 3. `LEFT` ($(i,j) \to (i,j-1)$) corresponds to inserting $Y(j)$; `DOWN` ($(i,j) \to (i-1,j)$) corresponds to deleting $X(i)$; `DIAG` ($(i,j) \to (i-1,j-1)$) corresponds to matching or substituting $X(i)$ and $Y(j)$. Since every step reduces $i+j$ by at least $1$, backtrace takes $O(n+m)$ steps.
> 4. In NLP spell correction, a confusion matrix captures frequent vowel or adjacent-key typos (e.g., `e` $\leftrightarrow$ `a`) so plausible typos cost less than unlikely ones. In biology, certain mutations or gap events are evolutionarily more likely than others.
> 5. **Needleman-Wunsch:** initializes boundaries to $-i\cdot d, -j\cdot d$, maximizes over 3 predecessors, terminates at $(N,M)$. **Overlap detection:** initializes boundaries to $0$, maximizes over 3 predecessors, terminates at $\max$ over the last row or last column. **Smith-Waterman:** initializes boundaries to $0$, adds $0$ to the $\max$ recurrence to drop negative prefixes, terminates at $\max_{i,j} F(i,j)$ anywhere in the matrix.
> 6. `A=A` ($+1$), `T=T` ($+1$), `C!=T` ($-1$, bringing score from $2$ to $1 > 0$, so the alignment is not reset to $0$), `A=A` ($+1 \to 2$), `T=T` ($+1 \to 3$). Thus 4 matches minus 1 mismatch yields $3$.

## References

- Course slides and transcripts: `slides 01-03-define Min Edit (local teaching source)`, `slides 01-03-computingmineditdistance (local teaching source)`, `slides 01-03-backtrace (local teaching source)`, `slides 01-03-weighted (local teaching source)`, `slides 01-03-combio (local teaching source)` (Dan Jurafsky, Stanford CS124 / Coursera NLP, Week 1 — private archive, not published).
- Dan Jurafsky & James H. Martin, *Speech and Language Processing*, Chapter 2 (Minimum Edit Distance).
- Serafim Batzoglou, sequence alignment slides (Needleman-Wunsch, overlap detection, Smith-Waterman), adapted in L3 and L5.
- Richard Bellman, *Eye of the Hurricane: An Autobiography* (1984), quoted in L4 S6.

---

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
