---
title: Lecture 1.2 — Global Search Strategies
note_id: artificial-intelligence-global-search
lang: en
type: article
order: 12
sources:
  - Lecture1-P2-Global Search (local teaching source) (slides 1–87)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 3 (§3.4–3.6)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - search
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture1-P2-Global Search (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]]: search problems, search trees, frontier, reached table, BEST-FIRST-SEARCH, and the measures $b$, $d$, $m$.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

[[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] turned problems into search problems and gave one general template, best-first search. This lecture fills the template with concrete strategies and compares them. **Uninformed** strategies know nothing about where the goal is: breadth-first, uniform-cost, depth-first, depth-limited, iterative deepening and bidirectional search. **Informed** strategies use a **heuristic**, an estimate of the remaining cost: greedy best-first search and **A\***, the most important algorithm of the course. For each one you must be able to trace it by hand on a small graph, give the expansion order and the returned path, and state whether it is complete and cost-optimal and how much time and memory it needs. These hand traces are the most common exam questions on search.

The syllabus pairs this lecture with local search as the week-2 topic "Problem solving by Search: Global search and Local search" (syllabus §5). Lecture 1.1 gave one template, BEST-FIRST-SEARCH, that repeatedly expands the frontier node with the smallest evaluation value $f(n)$. This lecture shows that most classical search strategies are just **different choices of $f$ or of the frontier data structure** (S2):

| Strategy | Family | Choice | Slides |
| --- | --- | --- | --- |
| Breadth-first search (BFS) | uninformed | $f(n) = \text{depth}(n)$, FIFO queue | S5–S19 |
| Uniform-cost search (UCS) | uninformed | $f(n) = g(n)$ | S20–S37 |
| Depth-first search (DFS) | uninformed | $f(n) = -\text{depth}(n)$, LIFO stack | S38–S46 |
| Depth-limited / iterative deepening | uninformed | DFS with a depth limit | S47–S54 |
| Bidirectional search | uninformed | two frontiers | S55–S57 |
| Greedy best-first search (GBFS) | informed | $f(n) = h(n)$ | S63–S67 |
| A* search | informed | $f(n) = g(n) + h(n)$ | S68–S86 |

**Learning objectives.** After this lecture you should be able to:

- trace BFS, UCS, DFS, DLS, IDS, GBFS and A* by hand on a small graph and give the expansion order and returned path;
- state completeness, cost optimality, time and space complexity of each strategy and explain the conditions (S58);
- explain the early vs. late goal test and why UCS and A* must stop only when the goal is **popped**;
- define heuristic, admissible heuristic and consistent heuristic, and check them on examples;
- explain why A* with an admissible heuristic is cost-optimal, and what weighted A* trades away.

**Roadmap.**

1. Uninformed search: BFS, UCS, DFS, DLS, IDS, bidirectional search, and their comparison (§1).
2. Informed search: heuristics, greedy best-first search, A\*, admissibility and consistency, contours, weighted A\*, memory-bounded search (§2).
3. Python code for all strategies (§3, supplementary).

**Before you start:** [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] (frontier, reached, best-first search, b, d, m). You need queues (FIFO), stacks (LIFO) and priority queues.

## 1. Uninformed search

An **uninformed** (blind) search algorithm has no clue how close a state is to a goal. It can only generate successors and distinguish goal states from non-goal states (S4). Searching for a book in a disorderly stack by examining each book is an example (S4).

### 1.1 Breadth-first search (BFS)

**Idea** (S6): expand the root first, then all its successors, then their successors, and so on — level by level. BFS is appropriate when **all actions have the same cost**. It is BEST-FIRST-SEARCH with

$$
f(n) = \text{depth}(n) \quad \text{(the number of actions taken to reach } n\text{)}
$$

The lecture's implementation (S8):

```text
function BREADTH-FIRST-SEARCH(problem) returns a solution node, or failure
  node ← NODE(problem.INITIAL)
  if problem.IS-GOAL(node.STATE) then return node
  frontier ← a FIFO queue, with node as an element
  reached ← {problem.INITIAL}
  while not IS-EMPTY(frontier) do
    node ← POP(frontier)   /* chooses the shallowest node in frontier */
    for each child in EXPAND(problem, node) do
      s ← child.STATE
      if problem.IS-GOAL(s) then return child
      if s is not in reached then
        add s to reached
        add child to frontier
  return failure
```

Implementation tricks (S9):

- A **FIFO queue** is faster than a priority queue and already gives the right order: new nodes are always deeper than their parents, so they go to the back.
- `reached` can be a **set of states** instead of a state → node map: once a state is reached, no later path to it can be shorter.
- BFS uses the **early goal test** — check a node as soon as it is generated. Generic best-first search uses the **late goal test** — wait until the node is popped.

> [!note] Supplementary — why BFS may test early but UCS may not
> With equal action costs, the first time BFS generates a goal it is at the shallowest depth, so no cheaper solution can appear later. Early testing saves expanding a whole extra level. When costs differ, the first generated goal can be an expensive one; Section 1.2 shows this.

**Example** (S10–S16). The lecture traces BFS on the graph below (directed edges; the numbers are action costs, used later by UCS; BFS ignores them). Ties are broken alphabetically.

```mermaid
flowchart LR
  S((S)) -->|3| d((d))
  S -->|9| e((e))
  S -->|1| p((p))
  d -->|1| b((b))
  d -->|8| c((c))
  d -->|2| e
  b -->|2| a((a))
  c -->|2| a
  e -->|8| h((h))
  e -->|2| r((r))
  h -->|4| p
  h -->|4| q((q))
  p -->|15| q
  r -->|1| f((f))
  f -->|3| c
  f -->|2| G((G))
```

- Expansion order (S10): S, d, e, p, b, c, h, r, q, a, f, G.
- The tree grows one level at a time: depth 1 = {d, e, p}, depth 2 = {b, c, e, h, r, q}, … (S11–S15).
- Path returned (S16): **S → e → r → f → G** — the path with the fewest actions (4), not the cheapest (cost $9 + 2 + 1 + 2 = 14$).

> [!note] Supplementary — early vs. late goal test on this example
> With the early goal test of slide 8, G is generated while expanding f and returned immediately, so G itself is never expanded: the expansions are S, d, e, p, b, c, h, r, q, a, f. Listing G last (S10) corresponds to testing it when popped. The returned path is the same. (Checked by running both variants.)

**Evaluation of BFS** (S17–S18):

| Criterion | BFS |
| --- | --- |
| Complete? | Yes (if $b$ is finite) |
| Cost-optimal? | Yes, when all actions have the same cost |
| Time | $1 + b + b^2 + \cdots + b^d = O(b^d)$ |
| Space | $O(b^d)$ — every generated node stays in memory |

The lecture's experiment (S18) assumes $b = 10$, one million nodes per second and 1000 bytes per node:

| Depth | Nodes | Time | Memory |
| --- | --- | --- | --- |
| 2 | 110 | 0.11 ms | 107 kilobytes |
| 4 | 11,110 | 11 ms | 10.6 megabytes |
| 6 | $10^6$ | 1.1 s | 1 gigabyte |
| 8 | $10^8$ | 2 minutes | 103 gigabytes |
| 10 | $10^{10}$ | 3 hours | 10 terabytes |
| 12 | $10^{12}$ | 13 days | 1 petabyte |
| 14 | $10^{14}$ | 3.5 years | 99 petabytes |
| 16 | $10^{16}$ | 350 years | 10 exabytes |

Two conclusions (S18): **memory is a bigger problem for BFS than time**, and exponential-complexity search problems cannot be solved by uninformed methods for any but the smallest instances.

### 1.2 Uniform-cost search (UCS)

**Idea** (S21): when actions have **different costs**, expand the node with the lowest **path cost** $g(n)$ — the mechanism of Dijkstra's algorithm.

```text
function UNIFORM-COST-SEARCH(problem) returns a solution node or failure
  return BEST-FIRST-SEARCH(problem, PATH-COST)
```

- UCS expands the node $n$ with the lowest $g(n)$ (S22).
- The goal test is applied when a node is **expanded** (late goal test) (S22).
- A node on the frontier may still get a better path later, but no better path is ever found to an **expanded** node (S22).

Slide 23 shows part of Romania: Sibiu–Fagaras 99, Fagaras–Bucharest 211, Sibiu–Rimnicu Vilcea 80, Rimnicu Vilcea–Pitesti 97, Pitesti–Bucharest 101. Checking for the goal when a node is generated, rather than when the lowest-cost node is expanded, would return a higher-cost path (S23).

> [!example] Supplementary — the slide-23 example step by step
> From Sibiu: expand Sibiu → Rimnicu Vilcea 80, Fagaras 99. Expand Rimnicu Vilcea (80) → Pitesti 177. Expand Fagaras (99) → **Bucharest 310** is generated; an early goal test would stop here. Expand Pitesti (177) → Bucharest via Pitesti costs $80 + 97 + 101 = 278 < 310$, so the frontier entry is improved. Bucharest (278) is popped and returned.

**Trace on the example graph** (S24–S34). The frontier is a priority queue (PQ) ordered by $g$:

| Step | Expand | Frontier after the step | Remark |
| --- | --- | --- | --- |
| 0 | — | (S:0) | |
| 1 | S | (p:1), (d:3), (e:9) | |
| 2 | p | (d:3), (e:9), (q:16) | |
| 3 | d | (b:4), (e:5), (c:11), (q:16) | e improved from 9 to 5 via d |
| 4 | b | (e:5), (a:6), (c:11), (q:16) | |
| 5 | e | (a:6), (r:7), (c:11), (h:13), (q:16) | |
| 6 | a | (r:7), (c:11), (h:13), (q:16) | a has no successors |
| 7 | r | (f:8), (c:11), (h:13), (q:16) | |
| 8 | f | (G:10), (c:11), (h:13), (q:16) | c via f costs 11 — not better, not updated |
| 9 | G | (c:11), (h:13), (q:16) | goal **popped** → stop |

Returned path (S34): **S → d → e → r → f → G, cost 10**. When G first enters the frontier with cost 10 (step 8), the slide asks "Should we stop here?" — **no: only stop when the goal is popped off the PQ** (S33–S34).

> [!note] Supplementary — the two expansion orders on slide 24
> The step-by-step PQ trace above expands S, p, d, b, e, a, r, f, G. Slide 24 lists S, p, d, b, e, a, r, f, **e**, G. The second **e** is the node reached directly from S with cost 9: in a *tree-search* version (no reached table, no update), that stale node stays in the frontier and is expanded before G (9 < 10), as the shaded cost contours on slide 24 show. Both versions return the same path.

**Evaluation of UCS** (S35). Let $C^\ast$ be the cost of the optimal solution and $\epsilon > 0$ a lower bound on every action cost.

| Criterion | UCS |
| --- | --- |
| Complete? | Yes (if all action costs are $\ge \epsilon > 0$) |
| Cost-optimal? | Yes |
| Time and space | $O\!\left(b^{1 + \lfloor C^\ast/\epsilon \rfloor}\right)$ |

This can be much larger than $O(b^d)$: UCS may explore large trees of small steps before trying a path with a large but useful action. When all step costs are equal, $O(b^{1+\lfloor C^\ast/\epsilon\rfloor})$ is $O(b^{d+1})$ — UCS needlessly expands the whole depth-$d$ level, while BFS stops as soon as it generates a goal (S35).

**Why UCS is optimal** (S36):

1. *Graph separation property:* every path from the initial state to an unexplored state passes through a frontier state (proved by induction).
2. *Proof by contradiction:* suppose UCS stops at goal $n$ with $g(n) = C$, but another goal $n'$ has $g(n') < C$. Some frontier node $n''$ lies on the optimal path to $n'$, and $g(n'') \le g(n') < g(n)$, so $n''$ would have been expanded before $n$ — contradiction.
3. Hence UCS expands nodes **in order of their optimal path cost**.

### 1.3 Depth-first search (DFS)

**Idea** (S39): always expand the **deepest** frontier node. As BEST-FIRST-SEARCH this is $f(n) = -\text{depth}(n)$, but DFS is usually implemented as a **tree search** with a LIFO stack and **no reached table**.

Slide 40 shows a dozen DFS steps on a binary tree from A to goal M: expanded nodes whose descendants have all been explored can be **discarded** from memory.

On the example graph, DFS expands (S41): **S, d, b, a, c, a, e, h, p, q, q, r, f, c, a, G**. Note the repetitions: a, q and c appear more than once because DFS does not remember reached states. (The returned path is S → d → e → r → f → G; ties are broken alphabetically, with c before G.)

Completeness depends on the state space (S42):

| State space | Tree-search DFS |
| --- | --- |
| Finite, tree-shaped | efficient and complete |
| Acyclic (DAG) | may revisit a state via different paths, but still explores everything |
| Cyclic | can loop forever → needs a cycle check |
| Infinite | can follow an infinite path even without cycles — e.g. applying factorial forever in Knuth's 4 problem |

**Evaluation of tree-search DFS** (S43):

| Criterion | DFS |
| --- | --- |
| Complete? | No |
| Cost-optimal? | No |
| Time | $O(b^m)$ |
| Space | $O(bm)$ — only the current path and the siblings of its nodes |

Because the frontier is tiny and there is no reached table, DFS has been the **workhorse** of constraint satisfaction, propositional satisfiability and logic programming (S43). In practice (S44), tree-search DFS uses the **early goal test** and avoids cycles by following the chain of parents.

**Backtracking search** (S45) saves even more memory, which matters for problems with large state descriptions (e.g. robotic assembly):

- only **one successor** is generated at a time; each partially expanded node remembers which successor comes next;
- successors are made by **modifying** the current state in place instead of allocating a new state;
- the states on the current path are kept in an efficient set, so cycle checking costs $O(1)$ instead of $O(m)$;
- every action must be **undoable**, to backtrack.

> [!tip] Supplementary — memory of DFS vs. backtracking
> DFS keeps $O(bm)$ nodes: up to $b$ siblings at each of $m$ levels. Backtracking keeps one state plus $m$ "next successor" counters, i.e. $O(m)$ — the state itself is changed and restored.

### 1.4 Depth-limited and iterative deepening search

**Depth-limited search (DLS)** (S47) gives DFS a depth limit $l$ so it cannot wander down an infinite path; nodes at depth $l$ are treated as if they had no successors. The limit can come from problem knowledge, such as the **diameter** of the state space, but it is usually unknown (S47). Romania has 20 cities, so $l = 19$ is safe; but any city can reach any other in at most 9 steps, so $l = 9$ is better (S48).

| Criterion | DLS |
| --- | --- |
| Complete? | No — fails if $l < d$ |
| Cost-optimal? | No |
| Time | $O(b^l)$ |
| Space | $O(bl)$ |

```text
function DEPTH-LIMITED-SEARCH(problem, l) returns a node or failure or cutoff
  frontier ← a LIFO queue (stack), with NODE(problem.INITIAL) as an element
  result ← failure
  while not IS-EMPTY(frontier) do
    node ← POP(frontier)
    if problem.IS-GOAL(node.STATE) then return node
    if DEPTH(node) > l then
      result ← cutoff
    else if not IS-CYCLE(node) do
      for each child in EXPAND(problem, node) do
        add child to frontier
  return result
```

DLS returns three kinds of value (S49): a **solution node**; **failure** — every node was examined and no solution exists at any depth; or **cutoff** — a solution might exist deeper than $l$. It keeps no reached table (little memory) and may visit a state many times; if IS-CYCLE does not check all cycles, it can loop.

**Iterative deepening search (IDS)** (S50) calls DLS with limits 0, 1, 2, … until the result is not *cutoff*:

```text
function ITERATIVE-DEEPENING-SEARCH(problem) returns a solution node, or failure
  for depth = 0 to ∞ do
    result ← DEPTH-LIMITED-SEARCH(problem, depth)
    if result ≠ cutoff then return result
```

IDS is the preferred uninformed method when the search space is larger than memory and the solution depth is unknown (S50). Slides 51–52 show four iterations (limits 0–3) on a binary tree with goal M.

**Evaluation of IDS** (S53):

| Criterion | IDS |
| --- | --- |
| Complete? | Yes on finite acyclic state spaces, or any finite state space when cycles are checked all the way up the path |
| Cost-optimal? | Yes when all actions have the same cost |
| Time | $O(b^d)$ with a solution; $O(b^m)$ without |
| Space | $O(bd)$ with a solution; $O(bm)$ on finite spaces without |

Regenerating the upper levels looks wasteful, but most nodes are at the bottom level (S54). Level 1 is generated $d$ times, level 2 $d-1$ times, …, level $d$ once:

$$
N(\text{IDS}) = d\,b + (d-1)\,b^2 + \cdots + 1 \cdot b^d = O(b^d)
$$

With $b = 10$, $d = 5$: $N(\text{IDS}) = 50 + 400 + 3{,}000 + 20{,}000 + 100{,}000 = 123{,}450$, versus $N(\text{BFS}) = 10 + 100 + 1{,}000 + 10{,}000 + 100{,}000 = 111{,}110$ — only about 11% more (S54).

> [!warning] Supplementary — an off-by-one to be aware of
> Read literally, the pseudocode on slide 49 still *expands* a node at depth $l$ (only depth $> l$ is cut off) and goal-tests its children when they are popped. So with limit $l$ it can return a solution at depth $l + 1$, which differs from the sentence "nodes at depth $l$ behave as if they had no successors" (S47). Both readings give a correct IDS; they differ only in the limit at which the solution is found. In the Python code below, which follows the pseudocode, IDS returns the depth-2 path Start → D → Goal during iteration 1.

### 1.5 Bidirectional search

**Idea** (S56): search **forward** from the initial state and **backward** from the goal(s) at the same time, hoping the two searches meet. Motivation (S57):

$$
b^{d/2} + b^{d/2} \ll b^d \qquad \text{e.g. } b = d = 10:\ \frac{10^{10}}{2 \times 10^5} = 50{,}000 \text{ times fewer nodes}
$$

Requirements (S57): two frontiers and two reached tables; the ability to **reason backwards** (if $s'$ is a successor of $s$ forward, we must know $s$ is a successor of $s'$ backward). A solution is found when the frontiers **collide**. Many variants exist, depending on the evaluation function.

### 1.6 Comparison of uninformed strategies

(S58) — $b$ branching factor, $m$ maximum depth, $d$ depth of the shallowest solution (or $m$ if none), $l$ depth limit.

| Criterion | BFS | UCS | DFS | DLS | IDS | Bidirectional |
| --- | --- | --- | --- | --- | --- | --- |
| Complete? | Yes¹ | Yes¹ ² | No | No | Yes¹ | Yes¹ ⁴ |
| Cost-optimal? | Yes³ | Yes | No | No | Yes³ | Yes³ ⁴ |
| Time | $O(b^d)$ | $O(b^{1+\lfloor C^\ast/\epsilon\rfloor})$ | $O(b^m)$ | $O(b^l)$ | $O(b^d)$ | $O(b^{d/2})$ |
| Space | $O(b^d)$ | $O(b^{1+\lfloor C^\ast/\epsilon\rfloor})$ | $O(bm)$ | $O(bl)$ | $O(bd)$ | $O(b^{d/2})$ |

¹ complete if $b$ is finite and the state space has a solution or is finite; ² complete if all action costs are $\ge \epsilon > 0$; ³ cost-optimal if all action costs are identical; ⁴ if both directions are breadth-first or uniform-cost.

### 1.7 Exercises: Quizzes 01–03 (S19, S37, S46)

All three quizzes use the same undirected graph. Give the expansion order and the returned path; ties are broken alphabetically.

```mermaid
flowchart LR
  Start((Start)) ---|2| A((A))
  Start ---|3| B((B))
  Start ---|5| D((D))
  A ---|4| C((C))
  C ---|1| D
  C ---|2| Goal((Goal))
  B ---|4| D
  D ---|5| Goal
```

(BFS and DFS ignore the costs; UCS uses them.)

> [!example]- Supplementary — worked answers (expand after trying)
> **Quiz 01, BFS** (slide 8 algorithm, early goal test): expand Start → generate A, B, D; expand A → C; expand B → (D already reached); expand D → B, C reached, **Goal generated → return**. Expanded: Start, A, B, D. Path: **Start → D → Goal** (2 actions, cost 10). With a late goal test the expansions continue with C, then Goal.
>
> **Quiz 02, UCS**: Start(0) → A 2, B 3, D 5. Pop A(2) → C 6. Pop B(3) → D via B costs 7, not better. Pop D(5) → C via D costs 6, not better; Goal 10. Pop C(6) → Goal via C costs 8 < 10, update. Pop Goal(8). Expanded: Start, A, B, D, C, Goal. Path: **Start → A → C → Goal, cost 8**.
>
> **Quiz 03, DFS** (tree search with a cycle check on the path): from Start the first child is A, then C; C's children are D and Goal. With the early goal test (S44) Goal is found while expanding C: expanded Start, A, C; path **Start → A → C → Goal**. With a late goal test DFS goes deeper first: Start, A, C, D, B, Goal; path Start → A → C → D → Goal.
>
> All answers were checked with the Python code in Section 3.

> [!question]- Check yourself — uninformed search
> - Which frontier does each strategy use? *BFS: FIFO queue; DFS: LIFO stack; UCS: priority queue ordered by path cost g (S6–S45).*
> - Why must UCS stop only when the goal is popped, not when it is generated? *A cheaper path to the goal may still be in the frontier; on the example graph G is first generated with cost 10 while cheaper nodes remain (S33).*
> - Why is IDS not wasteful? *With b = 10, d = 5, BFS generates 111,110 nodes and IDS 123,450: the repeated upper levels add only about 1/b (S47–S54).*
> - Which uninformed strategy uses the least memory, and why can it loop? *DFS, O(bm): it keeps no reached table, so it can revisit states (S39–S45).*

## 2. Informed (heuristic) search

### 2.1 Heuristic functions

An **informed** search algorithm uses domain-specific hints about where the goals are (S60). The hints come as a **heuristic function**:

$$
h(n) = \text{estimated cost of the cheapest path from the state at node } n \text{ to a goal state}
$$

Like a compass, it does not give the exact route but tells you roughly which way to go (S60). In general, a **heuristic** is any practical approach that is good enough for an immediate goal when an optimal solution is impractical; it is not guaranteed to be optimal, perfect, logical or rational, but speeds up finding a satisfactory solution (S61). (Slide 61 illustrates the *representativeness heuristic* from psychology.)

Properties of $h(n)$ (S62):

- it takes a node as input but depends **only on the state** at that node — unlike $g(n)$, which accumulates from the root;
- it is arbitrary, **nonnegative** and problem-specific;
- for a goal node, $h(n) = 0$.

### 2.2 Greedy best-first search (GBFS)

**Idea** (S64): expand the node with the lowest $h(n)$ — the node that *appears* closest to the goal: $f(n) = h(n)$.

For Romania the heuristic is the **straight-line distance** to Bucharest, $h_{SLD}$ (S64):

| City | $h_{SLD}$ | City | $h_{SLD}$ | City | $h_{SLD}$ | City | $h_{SLD}$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arad | 366 | Eforie | 161 | Iasi | 226 | Pitesti | 100 |
| Bucharest | 0 | Fagaras | 176 | Lugoj | 244 | Rimnicu Vilcea | 193 |
| Craiova | 160 | Giurgiu | 77 | Mehadia | 241 | Sibiu | 253 |
| Drobeta | 242 | Hirsova | 151 | Neamt | 234 | Timisoara | 329 |
| | | | | Oradea | 380 | Urziceni | 80 |
| | | | | | | Vaslui | 199 |
| | | | | | | Zerind | 374 |

GBFS from Arad (S65): expand **Arad** (366) → Sibiu 253, Timisoara 329, Zerind 374; expand **Sibiu** (253) → Arad 366, Fagaras 176, Oradea 380, Rimnicu Vilcea 193; expand **Fagaras** (176) → Sibiu 253, Bucharest 0; expand **Bucharest**. Path Arad → Sibiu → Fagaras → Bucharest.

> [!example] Supplementary — cost of the greedy path
> The greedy path costs $140 + 99 + 211 = 450$ miles, 32 miles more than the optimal 418 via Rimnicu Vilcea and Pitesti (Lecture 1.1). GBFS reached the goal after only 4 expansions, but it never considered the cost already paid.

**Evaluation of graph-search GBFS** (S66):

| Criterion | GBFS |
| --- | --- |
| Complete? | Yes in finite state spaces; no in infinite ones |
| Cost-optimal? | No |
| Time | $O(b^m)$, reduced substantially by a good heuristic — on some problems $O(bm)$ |
| Space | $O(b^m)$, all nodes kept in memory |

### 2.3 A* search

A* is the most common informed search algorithm (S69). It calls BEST-FIRST-SEARCH with

$$
f(n) = g(n) + h(n)
$$

where $g(n)$ is the path cost from the initial state to $n$ and $h(n)$ is the estimated cost of the shortest path from $n$ to a goal; $f(n)$ is therefore the **estimated cost of the best solution that goes through $n$** (S69). The three best-first strategies differ only in $f$ (S70): **UCS** $f = g$ (looks back), **GBFS** $f = h$ (looks ahead), **A\*** $f = g + h$ (both).

**A\* on Romania** (S71–S72), each node labelled $f = g + h$ (tree search):

| Stage | Expand | New frontier nodes ($f = g + h$) |
| --- | --- | --- |
| (a) | — | Arad $366 = 0 + 366$ |
| (b) | Arad | Sibiu $393 = 140 + 253$, Timisoara $447 = 118 + 329$, Zerind $449 = 75 + 374$ |
| (c) | Sibiu | Arad $646 = 280 + 366$, Fagaras $415 = 239 + 176$, Oradea $671 = 291 + 380$, Rimnicu Vilcea $413 = 220 + 193$ |
| (d) | Rimnicu Vilcea | Craiova $526 = 366 + 160$, Pitesti $417 = 317 + 100$, Sibiu $553 = 300 + 253$ |
| (e) | Fagaras | Sibiu $591 = 338 + 253$, Bucharest $450 = 450 + 0$ |
| (f) | Pitesti | Bucharest $418 = 418 + 0$, Craiova $615 = 455 + 160$, Rimnicu Vilcea $607 = 414 + 193$ |

At stage (e) a goal node (Bucharest, 450) is already in the frontier, but Pitesti (417) has a lower $f$ and is expanded first. After (f), Bucharest with $f = 418$ is the lowest node, is popped, and is returned: **Arad → Sibiu → Rimnicu Vilcea → Pitesti → Bucharest, cost 418** — optimal.

### 2.4 Completeness, optimality and admissibility

Assume all action costs are at least $\epsilon > 0$ and the state space has a solution or is finite. Then A* is **complete**, but its optimality depends on the heuristic (S73).

**Counterexample** (S73): S→A costs 1, A→G costs 1, S→G costs 3; $h(S) = 7$, $h(A) = 6$, $h(G) = 0$. A* expands S, then has A with $f = 1 + 6 = 7$ and G with $f = 3 + 0 = 3$; it pops G and returns S → G with cost 3, although S → A → G costs 2. The culprit: $h(A) = 6$ overestimates the true remaining cost 1.

An **admissible** heuristic never overestimates the optimal cost to reach a goal (S74). With $h^*(n)$ the true cost from $n$:

$$
h(n) \le h^*(n) \quad \text{for every node } n
$$

Examples:

- the straight-line distance $h_{SLD}$ for route finding — a straight line is never longer than a road (S75);
- for the 8-puzzle (S76), with the start state `7 2 4 / 5 _ 6 / 8 3 1` and goal `_ 1 2 / 3 4 5 / 6 7 8`:
  - $h_1$ = number of misplaced tiles (Hamming distance) $= 8$ — all eight tiles are misplaced;
  - $h_2$ = sum of Manhattan distances of the tiles to their goal positions $= 3 + 1 + 2 + 2 + 2 + 3 + 3 + 2 = 18$;
  - neither overestimates the true solution cost, **26** moves.

> [!note] Supplementary — why $h_1$ and $h_2$ are admissible, and which is better
> Every misplaced tile needs at least one move ($h_1$), and in fact at least as many moves as its Manhattan distance, since each move shifts one tile by one square ($h_2$). So $h_1 \le h_2 \le h^*$. The larger admissible heuristic is more informed: in our A* implementation on this start state, $h_2$ expanded about 4,000 states versus about 45,000 for $h_1$; both found the 26-move optimum. (Counts depend on tie-breaking; the ratio is the point.) Heuristic design is the topic of Lecture 1.4.

### 2.5 Consistency

A heuristic is **consistent** if, for every node $n$ and every successor $n'$ generated by action $a$ (S77):

$$
h(n) \le c(n, a, n') + h(n')
$$

This is a **triangle inequality**: the estimate from $n$ cannot exceed the cost of one step plus the estimate from where that step leads. **Every consistent heuristic is admissible, but not vice versa** (S77).

Why it matters (S78): with a consistent heuristic, the **first time A\* expands a state, it is on an optimal path**, so a state never has to be re-added to the frontier and reached entries never change after expansion. An inconsistent (but admissible) heuristic can create redundant paths to the same state — several nodes with decreasing path costs in the frontier — wasting time and space.

> [!note] Supplementary — consistency implies admissibility in one line
> Along an optimal path $n = n_0, n_1, \dots, n_k$ (a goal), apply the inequality repeatedly: $h(n_0) \le c_1 + h(n_1) \le c_1 + c_2 + h(n_2) \le \cdots \le \sum c_i + h(n_k) = h^*(n) + 0$.

A* may or may not be optimal with an **inadmissible** heuristic. It still returns a cost-optimal solution in two cases (S79):

1. every node on *some* cost-optimal path has an admissible $h$ value, regardless of the values off that path;
2. with optimal cost $C^\ast$ and second-best cost $C_2$, $h$ never overestimates by more than $C_2 - C^\ast$.

### 2.6 Search contours and the efficiency of A*

**Search contours** are concentric bands; contour $i$ contains the nodes with $f = f_i$, where $f_i < f_{i+1}$ (S80). Slide 80 shows Romania contours at $f = 380$, $400$ and $420$ around Arad; nodes inside a contour have $f$ at most the contour value.

- UCS contours ($h = 0$) are "circular" around the start; A* contours with a more accurate heuristic **stretch toward the goal** and narrow around the optimal path (S81).
- A* expands **every** node reachable on a path whose nodes all have $f(n) < C^\ast$; it may expand some nodes on the goal contour $f(n) = C^\ast$; it expands **no** node with $f(n) > C^\ast$ (S82).
- A* is complete, cost-optimal and **optimally efficient** among such algorithms: no other optimal algorithm is guaranteed to expand fewer nodes (S82).

> [!example] Supplementary — contours on Romania
> Run on the full Romania map, UCS expands 13 cities before popping Bucharest, A* with $h_{SLD}$ only 6 (Arad, Sibiu, Rimnicu Vilcea, Fagaras, Pitesti, Bucharest), both returning cost 418. $h_{SLD}$ is admissible and consistent on this map (checked on every road).

### 2.7 Weighted A*

In road engineering, the **detour index** multiplies the straight-line distance to account for curving roads; 1.3 means two cities 10 miles apart by air are 13 miles apart by the best road. Most localities have an index between 1.2 and 1.6 (S83). **Weighted A\*** puts more weight on the heuristic (S83):

$$
f(n) = g(n) + W \times h(n), \qquad 1 < W < \infty
$$

The weighted heuristic may overestimate, so optimality is given up in exchange for speed. On the grid of slide 84, weighted A* with $W = 2$ explores **7 times fewer states** and finds a path only **5% more costly** than A* (S84).

> [!example] Supplementary — weighted A* on Romania
> With $W = 2$, weighted A* expands only Arad, Sibiu, Fagaras, Bucharest and returns the 450-mile route — the same as greedy search on this small map. Large $W$ makes weighted A* behave like GBFS; $W = 1$ gives A*.

### 2.8 Memory-bounded search

A* usually **runs out of space before it runs out of time** (S85). The idea of memory-bounded variants is to behave like DFS without forgetting everything about partially explored branches. The lecture names: **beam search**, **iterative-deepening A\* (IDA\*)**, **recursive best-first search (RBFS)**, **memory-bounded A\* (MA\*)** and **simplified memory-bounded A\* (SMA\*)** (S85). (The slides only list them.)

### 2.9 Exercises: Quiz 04 and the A* quizzes (S67, S86, S87)

Slides 67 and 86 use the quiz graph of Section 1.7 with heuristic values $h(A) = 2$, $h(B) = 5$, $h(C) = 2$, $h(D) = 1$, $h(\text{Goal}) = 0$ ($h(\text{Start})$ is not given; it does not affect the answers).

Slide 87: for the 8-puzzle, which heuristics are admissible? $h_1$ = misplaced tiles, $h_2$ = total Manhattan distance, $h_3 = 0$, $h_4 = 1$, $h_5 = h^*$, $h_6 = \min(2, h^*)$, $h_7 = \max(2, h^*)$.

> [!example]- Supplementary — worked answers (expand after trying)
> **Quiz 04, GBFS** (S67): expand Start → A ($h$ 2), B (5), D (1). Pop D (1) → C (2), Goal (0). Pop **Goal**. Expanded: Start, D, Goal. Path **Start → D → Goal, cost 10** — not optimal.
>
> **Graph-search A\*** (S86): Start → A $f = 2 + 2 = 4$, B $f = 3 + 5 = 8$, D $f = 5 + 1 = 6$. Pop A (4) → C $f = 6 + 2 = 8$. Pop D (6) → C via D has $g = 6$, not better; Goal $f = 10$. Pop B (8; tie with C, B is earlier alphabetically) → nothing better. Pop C (8) → Goal $g = 8$, $f = 8 < 10$, update. Pop Goal (8). Expanded: Start, A, D, B, C, Goal. Path **Start → A → C → Goal, cost 8** — optimal; the heuristic is admissible ($h^*(A) = 6$, $h^*(B) = 7$, $h^*(C) = 2$, $h^*(D) = 3$).
>
> **Admissible heuristics** (S87): $h_1$ yes, $h_2$ yes, $h_3 = 0$ yes (trivially), $h_4 = 1$ **no** (at the goal $h^* = 0 < 1$), $h_5 = h^*$ yes, $h_6 = \min(2, h^*)$ yes (never above $h^*$), $h_7 = \max(2, h^*)$ **no** (at the goal or one move away it exceeds $h^*$).

> [!question]- Check yourself — informed search
> - What do GBFS and A\* minimize? *GBFS: f = h; A\*: f = g + h (S64–S72).*
> - Define admissible and consistent heuristics. *Admissible: h(n) ≤ h\*(n), never overestimates; consistent: h(n) ≤ c(n, a, n') + h(n'); consistent implies admissible (S73–S79).*
> - h(A) = 7, the edge A → B costs 2, h(B) = 4. Consistent? *No: 7 > 2 + 4 = 6.*
> - What does weighted A\* (f = g + W·h, W > 1) trade? *Fewer expanded nodes for a solution that may cost more than optimal (S83–S84).*

## 3. Supplementary — all strategies in Python

> [!example] Supplementary — runnable reference implementation
> The code follows the slide pseudocode: BFS with the early goal test (S8), one BEST-FIRST-SEARCH for UCS, GBFS and A* (late goal test), and DLS/IDS with a stack and a path cycle check (S49–S50). It reproduces every quiz answer above.

```python
import heapq
from collections import deque
from itertools import count

# Quiz graph from slides 19, 37, 46, 67 and 86 (undirected, with action costs).
EDGES = [("Start", "A", 2), ("Start", "B", 3), ("Start", "D", 5), ("A", "C", 4),
         ("C", "D", 1), ("C", "Goal", 2), ("B", "D", 4), ("D", "Goal", 5)]
GRAPH = {}
for u, v, w in EDGES:
    GRAPH.setdefault(u, {})[v] = w
    GRAPH.setdefault(v, {})[u] = w
H = {"Start": 0, "A": 2, "B": 5, "C": 2, "D": 1, "Goal": 0}  # h(Start) is not given; it never matters here


def successors(s):
    """Neighbours in alphabetical order (the slides' tie-breaking rule)."""
    return sorted(GRAPH[s].items(), key=lambda item: item[0].lower())


def path_to(parent, s):
    path = [s]
    while parent[s] is not None:
        s = parent[s]
        path.append(s)
    return path[::-1]


def breadth_first(start, goal):
    """BREADTH-FIRST-SEARCH (slide 8): FIFO frontier, reached set, early goal test."""
    if start == goal:
        return [], [start]
    frontier, reached, parent, expanded = deque([start]), {start}, {start: None}, []
    while frontier:
        s = frontier.popleft()
        expanded.append(s)
        for child, _ in successors(s):
            if child == goal:
                parent[child] = s
                return expanded, path_to(parent, child)
            if child not in reached:
                reached.add(child)
                parent[child] = s
                frontier.append(child)
    return expanded, None


def best_first(start, goal, f):
    """BEST-FIRST-SEARCH (Lecture 1.1, slide 39) with evaluation function f(state, g)."""
    tie = count()
    frontier = [(f(start, 0), start.lower(), next(tie), start)]  # ties: alphabetical
    g, parent, expanded = {start: 0}, {start: None}, []
    while frontier:
        _, _, _, s = heapq.heappop(frontier)
        if s in expanded:  # an older, more expensive entry for an already expanded state
            continue
        expanded.append(s)
        if s == goal:  # late goal test
            return expanded, path_to(parent, s), g[s]
        for child, cost in successors(s):
            new_g = g[s] + cost
            if child not in g or new_g < g[child]:
                g[child], parent[child] = new_g, s
                heapq.heappush(frontier, (f(child, new_g), child.lower(), next(tie), child))
    return expanded, None, None


def depth_limited(start, goal, limit):
    """DEPTH-LIMITED-SEARCH (slide 49): LIFO frontier, cycle check along the path."""
    frontier, result = [[start]], "failure"
    while frontier:
        path = frontier.pop()
        if path[-1] == goal:
            return path
        if len(path) - 1 > limit:  # depth of the node = number of actions
            result = "cutoff"
        else:
            children = [c for c, _ in successors(path[-1]) if c not in path]
            for child in reversed(children):  # earliest letter is popped first
                frontier.append(path + [child])
    return result


def iterative_deepening(start, goal):
    """ITERATIVE-DEEPENING-SEARCH (slide 50)."""
    for depth in count():
        result = depth_limited(start, goal, depth)
        if result != "cutoff":
            return depth, result


print("BFS :", breadth_first("Start", "Goal"))
print("UCS :", best_first("Start", "Goal", lambda s, g: g))
print("GBFS:", best_first("Start", "Goal", lambda s, g: H[s]))
print("A*  :", best_first("Start", "Goal", lambda s, g: g + H[s]))
print("IDS :", iterative_deepening("Start", "Goal"))
# BFS : (['Start', 'A', 'B', 'D'], ['Start', 'D', 'Goal'])
# UCS : (['Start', 'A', 'B', 'D', 'C', 'Goal'], ['Start', 'A', 'C', 'Goal'], 8)
# GBFS: (['Start', 'D', 'Goal'], ['Start', 'D', 'Goal'], 10)
# A*  : (['Start', 'A', 'D', 'B', 'C', 'Goal'], ['Start', 'A', 'C', 'Goal'], 8)
# IDS : (1, ['Start', 'D', 'Goal'])
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Trace BFS, UCS, DFS, DLS, IDS, GBFS and A\*** on a small graph: frontier contents, expansion order, returned path and cost (S6–S87, quizzes S19, S37, S46, S67, S86–S87).
> - **The comparison table**: completeness, cost optimality, time and space for each uninformed strategy, and under which conditions (S58).
> - **Early vs late goal test**; why UCS and A\* stop only when the goal is popped (S33).
> - **Heuristics**: admissible vs consistent; check them on a graph; consistent ⇒ admissible (S60–S79).
> - **Why A\* with an admissible heuristic is cost-optimal**; contours; optimal efficiency (S73–S82).
> - **Dominance**: a larger admissible heuristic expands fewer nodes.
> - **Weighted A\*** and **memory-bounded** variants (IDA\*, RBFS, SMA\*, beam search) (S83–S85).

## Common misconceptions and important distinctions

- **"BFS finds the cheapest path."** Only when all actions cost the same. On the example graph BFS returns S → e → r → f → G (cost 14) while UCS finds cost 10.
- **Stopping UCS/A\* when the goal is generated.** Wrong: stop only when the goal is **popped**. On slide 33 G enters the frontier with cost 10 while cheaper nodes remain; on Romania, Bucharest 450 is in the A* frontier before Bucharest 418 is found.
- **UCS vs. Dijkstra.** Same mechanism, but UCS stops at the goal and works on implicit, possibly infinite graphs; Dijkstra's algorithm computes distances to all vertices of an explicit graph.
- **DFS space $O(bm)$ vs. BFS $O(b^d)$.** DFS saves memory because it has no reached table — which is also why it can repeat states and loop.
- **IDS is not wasteful in practice.** The repeated upper levels add only about $1/b$ extra work (123,450 vs. 111,110 nodes).
- **Greedy ≠ optimal.** GBFS ignores $g(n)$; its Romania path costs 450.
- **Admissible ≠ consistent.** Consistency is the stronger property; it guarantees that an expanded state never needs re-expansion.
- **$h(\text{goal}) = 0$.** Any heuristic with $h(\text{goal}) > 0$ (like $h_4 = 1$) is inadmissible.
- **A larger admissible heuristic is better**, not worse: it stays below $h^*$ and prunes more ($h_2$ vs. $h_1$).

## Summary

- Uninformed strategies are BEST-FIRST-SEARCH with different $f$ or frontiers: BFS (depth, FIFO), UCS ($g$), DFS (−depth, LIFO). DLS and IDS bound DFS; bidirectional search meets in the middle.
- BFS: complete, optimal for equal costs, $O(b^d)$ time **and space**. UCS: complete and optimal for costs $\ge \epsilon > 0$, $O(b^{1+\lfloor C^\ast/\epsilon \rfloor})$. DFS: $O(bm)$ space, neither complete nor optimal. IDS: BFS's guarantees with DFS's memory.
- Informed strategies use a heuristic $h(n)$: GBFS ($f = h$) is fast but not optimal; A* ($f = g + h$) is complete, cost-optimal with an admissible $h$, and optimally efficient.
- Admissible: $h(n) \le h^*(n)$. Consistent: $h(n) \le c(n, a, n') + h(n')$; consistent ⇒ admissible.
- Weighted A* ($f = g + W h$) trades a little solution quality for much less search; memory-bounded variants (IDA*, RBFS, SMA*, beam search) address A*'s memory use.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **uninformed (blind) search** | search with no information about where the goal is |
| **BFS** | expand the shallowest node first (FIFO queue) |
| **UCS** | expand the node with the lowest path cost g(n) first |
| **DFS** | expand the deepest node first (LIFO stack) |
| **DLS / IDS** | DFS with a depth limit / repeated DLS with limits 0, 1, 2, … |
| **bidirectional search** | search forward from the start and backward from the goal until they meet |
| **heuristic h(n)** | an estimate of the cost from n to the nearest goal |
| **GBFS** | expand the node with the smallest h(n) |
| **A\*** | expand the node with the smallest f(n) = g(n) + h(n) |
| **admissible** | never overestimates the true remaining cost |
| **consistent** | h(n) ≤ c(n, a, n') + h(n') for every edge |
| **weighted A\*** | f = g + W·h with W > 1: faster, possibly suboptimal |

## Review questions

1. Write the evaluation function $f(n)$ used by BEST-FIRST-SEARCH to obtain BFS, UCS, DFS, GBFS and A*.
2. Why can BFS apply the goal test when a node is generated, while UCS must wait until the node is expanded?
3. Using the slide-18 assumptions, why does BFS at depth 12 fail in practice — time or memory?
4. Trace UCS on the example graph of slide 24 and explain why the search does not stop when G first enters the frontier.
5. Explain the proof that UCS is cost-optimal.
6. Under which state-space conditions is tree-search DFS complete? Give an example where it never terminates.
7. Compute $N(\text{IDS})$ and $N(\text{BFS})$ for $b = 10$, $d = 5$. Why is the overhead small?
8. What are the three possible results of DEPTH-LIMITED-SEARCH, and what does each mean?
9. Give the two requirements that make bidirectional search harder to implement than BFS.
10. Define admissible and consistent heuristics. Show with slide 73's example how an overestimating heuristic makes A* return a suboptimal solution.
11. Compute $h_1$ and $h_2$ for the 8-puzzle start state of slide 76.
12. Which A* nodes are certainly expanded, possibly expanded, and never expanded, in terms of $C^\ast$?
13. What does weighted A* gain and what does it give up?

> [!question]- Short answers
> 1. BFS: depth; UCS: $g(n)$; DFS: $-\text{depth}$; GBFS: $h(n)$; A*: $g(n) + h(n)$.
> 2. With equal costs the first goal generated is at the shallowest depth, so it is optimal. With different costs a cheaper path may still be found through nodes with lower $g$; only a popped goal is guaranteed cheapest.
> 3. Memory: $10^{12}$ nodes × 1000 bytes = 1 petabyte; the time (13 days) is long but the memory is impossible.
> 4. Expansions S, p, d, b, e, a, r, f, G (Section 1.2). G enters with cost 10 while c (11), h (13), q (16) remain; stopping is safe only when G has the lowest cost in the PQ, i.e. when it is popped.
> 5. If a cheaper goal $n'$ existed, a frontier node $n''$ on its optimal path would have $g(n'') < g(n)$ and would have been expanded before $n$ (graph separation + contradiction).
> 6. Finite tree-shaped spaces (and acyclic finite spaces). It never terminates on Knuth's 4 problem by applying factorial forever, or on cyclic spaces without a cycle check.
> 7. 123,450 vs. 111,110; most nodes are at the deepest level, which is generated only once.
> 8. A solution node; *failure* (no solution at any depth); *cutoff* (a solution may exist below the limit).
> 9. Two frontiers and reached tables, and the ability to compute predecessors (search backwards).
> 10. Admissible: $h \le h^*$. Consistent: $h(n) \le c(n,a,n') + h(n')$. In slide 73, $h(A) = 6 > h^*(A) = 1$, so A gets $f = 7$ while G via the direct edge gets $f = 3$; A* returns cost 3 instead of 2.
> 11. $h_1 = 8$, $h_2 = 18$ (true cost 26).
> 12. Certainly: $f(n) < C^\ast$; possibly: $f(n) = C^\ast$; never: $f(n) > C^\ast$.
> 13. Gains far fewer expansions (7× on slide 84); gives up guaranteed optimality (5% more costly there).

## References

- Lecture slides: `Lecture1-P2-Global Search (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 3, §3.4 (uninformed search), §3.5 (informed search), §3.6 (heuristic functions). Textbook listed in the syllabus. The slides' figures, tables and pseudocode follow this chapter (observation; not stated on the slides). The example graph of slides 10–41 is not from this textbook; its source is not named on the slides.

Previous: [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
