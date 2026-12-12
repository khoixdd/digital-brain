---
title: Lecture 3 — Constraint Satisfaction Problems
note_id: artificial-intelligence-constraint-satisfaction-problems
lang: en
type: article
order: 30
sources:
  - Lecture3-Constraint Satisfaction Problems (local teaching source) (slides 1–59)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 6"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - csp
  - search
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture3-Constraint Satisfaction Problems (local teaching source)`. **(S12)** = slide 12. The slides mark "Local search for CSPs" and "The structure of problems" as **self-study** (S2); they are covered in Sections 5–6.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisites.** [[Library/artificial-intelligence/global-search|Lecture 1.2]] (DFS, backtracking) and [[Library/artificial-intelligence/local-search|Lecture 1.3]] (local search, min-conflicts-style moves).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Many real problems are about **assigning values under rules**: colour a map so that neighbours differ, put exams into time slots so that no student has two at once, fill a Sudoku. Treating each full configuration as an opaque state (as in [[Library/artificial-intelligence/global-search|Lecture 1.2]]) wastes the structure of the rules. A **constraint satisfaction problem (CSP)** describes the problem by its **variables**, their **domains** and the **constraints** between them, which lets general algorithms prune huge parts of the search: **arc consistency (AC-3)** removes impossible values before searching, and **backtracking search** with smart ordering heuristics (MRV, degree, LCV) and inference (forward checking, MAC) finds solutions quickly. Exams typically ask you to formulate a CSP, run AC-3 or forward checking by hand, and apply MRV/LCV on the Australia map.

Week 4 of the syllabus (§5) covers constraint satisfaction problems (CSPs). So far, a state was a **black box** to the search algorithm. A CSP opens the box: a state is a set of **variables with values**, and the goal is described by **constraints**. This lets general-purpose algorithms prune huge parts of the search space (S3–S4, S13). Contents (S2): CSP formulation; constraint propagation (inference); backtracking search; local search for CSPs (self-study); the structure of problems (self-study).

**Learning objectives.** After this lecture you should be able to:

- formulate a problem as a CSP $(X, D, C)$ and draw its constraint graph;
- classify variables (discrete/continuous) and constraints (unary, binary, higher-order, global, preference);
- enforce node and arc consistency and run AC-3 by hand;
- run backtracking search with MRV, degree, LCV, forward checking and MAC;
- apply min-conflicts local search and exploit problem structure (independent subproblems, trees, symmetry).

**Roadmap.**

1. Factored representations: formulation, map colouring, job-shop scheduling, kinds of constraints, cryptarithmetic (§1).
2. Constraint propagation: node and arc consistency, AC-3 (§2).
3. Backtracking search: ordering heuristics and inference (§3).
4. How strong each kind of inference is (§4).
5. Local search for CSPs: min-conflicts (§5, self-study).
6. Problem structure: independent subproblems, trees, cutsets (§6, self-study).
7. Python code (§7, supplementary).

**Before you start:** [[Library/artificial-intelligence/global-search|Lecture 1.2]] (DFS, backtracking idea) and [[Library/artificial-intelligence/local-search|Lecture 1.3]] (local search, for §5).

## 1. From atomic states to factored representations

In state-space search each state is **atomic** (indivisible) and a problem needs domain-specific code for its transition model (S3). A CSP uses a **factored representation**: each state is a set of variables, each with a value; a problem is solved when every variable has a value satisfying all the constraints on it (S4).

### 1.1 Formulation

A CSP has three components (S6):

- $X = \{X_1, \dots, X_n\}$: a set of **variables**;
- $D = \{D_1, \dots, D_n\}$: a **domain** for each variable, $D_i = \{v_1, \dots, v_k\}$ = allowable values of $X_i$;
- $C$: a set of **constraints** $C_j = \langle \textit{scope}, \textit{rel} \rangle$, where *scope* is a tuple of the participating variables and *rel* a relation defining the values they can take together.

Solving a CSP is **NP-complete** in general (S6).

### 1.2 Assignments

(S7)

| Term | Meaning |
| --- | --- |
| Assignment | values given to some variables, $\{X_i = v_i, X_j = v_j, \dots\}$ |
| Consistent | violates no constraint |
| Complete | every variable has a value |
| Partial | some variables unassigned |
| **Solution** | consistent **and** complete assignment |
| Partial solution | consistent partial assignment |

### 1.3 Example: map coloring

Color each region of Australia red, green or blue so that neighboring regions differ (S8–S9). In the **constraint graph**, nodes are variables and arcs are constraints (S8).

- **Variables:** $X = \{WA, NT, Q, NSW, V, SA, T\}$.
- **Domains:** $D_i = \{red, green, blue\}$.
- **Constraints:** $SA \ne WA$, $SA \ne NT$, $SA \ne Q$, $SA \ne NSW$, $SA \ne V$, $WA \ne NT$, $NT \ne Q$, $Q \ne NSW$, $NSW \ne V$. ($SA \ne WA$ abbreviates $\langle (SA, WA), SA \ne WA \rangle$.)
- One of many solutions: $\{WA = red, NT = green, Q = red, NSW = green, V = red, SA = blue, T = red\}$.

```mermaid
flowchart LR
  WA --- NT
  WA --- SA
  NT --- SA
  NT --- Q
  SA --- Q
  SA --- NSW
  SA --- V
  Q --- NSW
  NSW --- V
  T
```

### 1.4 Example: job-shop scheduling

Assembling a car takes 15 tasks: install the front and back axles, affix four wheels, tighten the nuts of each wheel, affix four hubcaps, inspect (S10). Variables are the **start times** of the tasks: $Axle_F, Axle_B, Wheel_{RF}, Wheel_{LF}, Wheel_{RB}, Wheel_{LB}, Nuts_{RF}, \dots, Cap_{RF}, \dots, Inspect$ (S11).

- **Precedence:** if $T_1$ (duration $d_1$) must come before $T_2$: $T_1 + d_1 \le T_2$.
- **Disjunctive:** $T_1$ and $T_2$ must not overlap: $T_1 + d_1 \le T_2$ or $T_2 + d_2 \le T_1$ (S11).

Concrete constraints (S12): axles take 10 minutes and come before wheels ($Axle_F + 10 \le Wheel_{RF}$, …); each wheel takes 1 minute, nuts 2, hubcap 1 ($Wheel_{RF} + 1 \le Nuts_{RF}$, $Nuts_{RF} + 2 \le Cap_{RF}$, …); one shared axle tool ($Axle_F + 10 \le Axle_B$ or $Axle_B + 10 \le Axle_F$); inspection comes last and takes 3 minutes ($X + d_X \le Inspect$ for every other $X$); finishing within 30 minutes restricts every domain to $\{1, 2, \dots, 27\}$.

### 1.5 Why formulate a problem as a CSP?

A CSP solver can **prune large swathes** of the search space that an atomic searcher cannot (S13). After choosing $SA = blue$, its five neighbors each lose blue: atomic search would still consider $3^5 = 243$ assignments of those five, a CSP solver $2^5 = 32$ — **87% fewer**. CSPs also give insight into the problem and are more general than problem-specific heuristics (S13).

### 1.6 Kinds of variables and constraints

**Variables** (S14): discrete finite domains (map coloring, scheduling with a time limit); discrete **infinite** domains (integers; scheduling without a limit); **continuous** domains (e.g. Hubble Space Telescope observation times; linear programming in operations research).

**Constraints** (S15–S16, S19):

| Type | Example |
| --- | --- |
| **Unary** — one variable | "South Australians hate green": $\langle (SA), SA \ne green \rangle$ |
| **Binary** — two variables | $\langle (SA, WA), SA \ne WA \rangle$ |
| **Higher-order** — three or more | $Between(X, Y, Z)$: $\langle (X, Y, Z), X < Y < Z \lor X > Y > Z \rangle$ |
| **Global** — arbitrary number | $Alldiff$: all variables take different values |
| **Preference** (soft) | "Prof. R prefers morning classes" — encoded as costs (afternoon 2 points, morning 1) → a **constraint optimization problem (COP)** |

A **binary CSP** has only unary and binary constraints and can be drawn as a constraint graph; any $n$-ary constraint can be turned into binary ones (S15). The other constraints above are **absolute**: violating them rules out a solution (S19).

### 1.7 Example: cryptarithmetic

$TWO + TWO = FOUR$: each letter is a distinct digit (S17–S18).

- **Variables:** $F, T, U, W, R, O$ and carries $C_1, C_2, C_3$ (columns right to left).
- **Domains:** $\{0, \dots, 9\}$.
- **Constraints:** $Alldiff(F, T, U, W, R, O)$; column additions $O + O = R + 10 C_1$, $C_1 + W + W = U + 10 C_2$, $C_2 + T + T = O + 10 C_3$, $C_3 = F$; no leading zeros, $T \ne 0$, $F \ne 0$.

The **constraint hypergraph** shows the Alldiff constraint and the four column constraints as square nodes connected to their variables (S17).

> [!example] Supplementary — one solution
> $734 + 734 = 1468$: $T = 7$, $W = 3$, $O = 4$, $F = 1$, $U = 6$, $R = 8$. Check: $O + O = 8 = R$, $C_1 = 0$; $W + W = 6 = U$, $C_2 = 0$; $T + T = 14$, so $O = 4$, $C_3 = 1 = F$.

> [!question]- Check yourself — formulation
> - What are the three parts of a CSP, and what is a solution? *Variables X, domains D, constraints C; a solution is a complete and consistent assignment (S6–S7).*
> - Formulate Australia map colouring. *Variables WA, NT, Q, NSW, V, SA, T; domains {red, green, blue}; constraints: neighbouring regions differ, e.g. WA ≠ NT (S8–S9).*
> - Name the kinds of constraints. *Unary, binary, higher-order (global, e.g. Alldiff), and preference constraints (which give a constraint optimization problem) (S14–S19).*

## 2. Constraint propagation: inference in CSPs

**Constraint propagation** uses constraints to reduce the legal values of a variable, which in turn reduces those of others, and so on (S21). It leaves fewer choices for search, can be interleaved with search or run as preprocessing, and sometimes solves the whole problem without search (S21).

**Node consistency** (S22): a variable is node-consistent if every value in its domain satisfies its unary constraints. If South Australians dislike green, $D_{SA} = \{red, blue\}$.

**Arc consistency** (S23): $X_i$ is arc-consistent with $X_j$ if for **every** value in $D_i$ there is **some** value in $D_j$ satisfying the binary constraint on $(X_i, X_j)$.

- Example: $Y = X^2$ over digits reduces $D_X$ to $\{0, 1, 2, 3\}$ and $D_Y$ to $\{0, 1, 4, 9\}$ (S23).
- Arc consistency may do nothing: for $SA \ne WA$ with three colors, every value of $SA$ has a different value of $WA$ available — the relation is $\{(red, green), (red, blue), (green, red), (green, blue), (blue, red), (blue, green)\}$ (S23).

```text
function AC-3(csp) returns false if an inconsistency is found and true otherwise
  queue ← a queue of arcs, initially all the arcs in csp
  while queue is not empty do
    (Xi, Xj) ← POP(queue)
    if REVISE(csp, Xi, Xj) then
      if size of Di = 0 then return false
      for each Xk in Xi.NEIGHBORS - {Xj} do
        add (Xk, Xi) to queue
  return true

function REVISE(csp, Xi, Xj) returns true iff we revise the domain of Xi
  revised ← false
  for each x in Di do
    if no value y in Dj allows (x, y) to satisfy the constraint between Xi and Xj then
      delete x from Di
      revised ← true
  return revised
```

(S24) Worst-case complexity $O(cd^3)$ for $c$ binary constraints (arcs) and domain size $d$.

> [!note] Supplementary — where $O(cd^3)$ comes from
> An arc $(X_k, X_i)$ is re-queued only when $D_i$ loses a value, which happens at most $d$ times, so each of the $2c$ directed arcs is processed $O(d)$ times; one REVISE compares $d \times d$ value pairs. Total $O(c \cdot d \cdot d^2) = O(cd^3)$.

**AC on the map after $WA$ and $Q$ are assigned** (S25–S26). With $WA = red$, $Q = green$, the remaining domains are $NT, SA \in \{blue\}$, $NSW \in \{red, blue\}$, $V \in \{red, green, blue\}$:

1. $SA \to NSW$ is consistent ($SA = blue$, $NSW = red$). $NSW \to SA$: $NSW = red$ is fine, but $NSW = blue$ has no value of $SA$ → remove blue from $NSW$ (S25).
2. If $X$ loses a value, its neighbors must be rechecked: $V \to NSW$ is now inconsistent for $V = red$ → remove red from $V$ (S26).
3. $SA \to NT$: $SA = blue$ is inconsistent with $NT = blue$ → remove blue from $SA$; $D_{SA}$ is **empty** — failure detected (S26).

**Arc consistency detects failure earlier than forward checking** (S26). It can run before search or after each assignment, repeatedly, until no inconsistency remains; it trades overhead for eliminating large inconsistent regions (S27). When a domain shrinks, *incoming* arcs can become inconsistent, while outgoing arcs stay consistent (S27).

### 2.1 Exercise: Quiz 01 — timetable scheduling (S28–S29)

Classes meet Mon/Wed/Fri; each professor teaches one class at a time.

| Class | Time | | Professor | Can teach |
| --- | --- | --- | --- | --- |
| 1 Intro to Programming | 8:00–9:00 | | A | 3, 4 |
| 2 Intro to AI | 8:30–9:30 | | B | 2, 3, 4, 5 |
| 3 Natural Language Processing | 9:00–10:00 | | C | 1, 2, 3, 4, 5 |
| 4 Computer Vision | 9:00–10:00 | | | |
| 5 Machine Learning | 9:30–10:30 | | | |

Formulate a CSP with one variable per class (domains, constraints), draw the constraint graph, show the domains after arc consistency (unary constraints already enforced), and give a solution.

> [!example]- Supplementary — worked answer (expand after trying)
> - **Variables:** $C_1, \dots, C_5$. **Domains** (unary constraints = availability): $C_1 \in \{C\}$, $C_2 \in \{B, C\}$, $C_3 \in \{A, B, C\}$, $C_4 \in \{A, B, C\}$, $C_5 \in \{B, C\}$.
> - **Constraints:** two classes whose times overlap get different professors: $C_1 \ne C_2$, $C_2 \ne C_3$, $C_2 \ne C_4$, $C_3 \ne C_4$, $C_3 \ne C_5$, $C_4 \ne C_5$. (8:00–9:00 and 9:00–10:00 only touch, so $C_1$–$C_3$ is not a constraint; likewise $C_2$–$C_5$.)
> - **Constraint graph:** edges 1–2, 2–3, 2–4, 3–4, 3–5, 4–5.
> - **After arc consistency:** $C_1 = \{C\}$ forces $C_2 = \{B\}$, which removes B from $C_3$ and $C_4$: $C_1 \in \{C\}$, $C_2 \in \{B\}$, $C_3 \in \{A, C\}$, $C_4 \in \{A, C\}$, $C_5 \in \{B, C\}$. Every remaining value has support.
> - **A solution:** $C_1 = C$, $C_2 = B$, $C_3 = A$, $C_4 = C$, $C_5 = B$ (or swap A and C between $C_3$ and $C_4$).
>
> Checked with the AC-3 and backtracking code in Section 7.

### 2.2 Exercise: Quiz 02 — magic square of order 3 (S30)

A magic square of order $n$ arranges $n^2$ distinct positive integers so that all rows, columns and both diagonals have the same sum. Édouard Lucas's formula for order 3, with positive integers $p, q, z$:

| | | |
| --- | --- | --- |
| $p + q - z$ | $p + 2q + z$ | $p$ |
| $p + z$ | $p + q$ | $p + 2q - z$ |
| $p + 2q$ | $p - z$ | $p + q + z$ |

forms a magic square with constant $3(p + q)$ provided $0 < q < z < p$ and $z \ne 2q$ (S30). Formulate this as a CSP over $p, q, z$ with initial domains $\{1, \dots, 9\}$, and solve it for magic constant 15.

> [!example]- Supplementary — worked answer (expand after trying)
> - **Variables:** $p, q, z$; **domains** $\{1, \dots, 9\}$.
> - **Constraints:** $3(p + q) = 15$, i.e. $p + q = 5$; $q < z$; $z < p$; $z \ne 2q$; and every one of the nine cells lies in $\{1, \dots, 9\}$ and all are distinct (an Alldiff over the nine expressions).
> - **Propagation:** $q < z < p$ and $p + q = 5$ give $q \in \{1, 2\}$, $p \in \{3, 4\}$. $q = 2, p = 3$ leaves no $z$ with $2 < z < 3$. So $q = 1$, $p = 4$, and $1 < z < 4$ with $z \ne 2$ gives $z = 3$.
> - **Solution:** $p = 4$, $q = 1$, $z = 3$:
>
> | | | |
> | --- | --- | --- |
> | 2 | 9 | 4 |
> | 7 | 5 | 3 |
> | 6 | 1 | 8 |
>
> Every row, column and diagonal sums to 15 (unique solution, checked by enumeration).

> [!question]- Check yourself — arc consistency
> - When is X → Y arc-consistent? *For every value of X there is some value of Y that satisfies the constraint between them (S21–S27).*
> - Is arc consistency symmetric? *No: SA → NSW can be consistent while NSW → SA is not (S25).*
> - If AC-3 leaves every domain non-empty, is there a solution? *Not necessarily; arc consistency only prunes. An empty domain does prove there is none.*

## 3. Backtracking search for CSPs

### 3.1 CSP as a search problem

(S32) A state is a partial assignment; an action extends it.

- **Initial state:** the empty assignment $\{\}$.
- **Successor function:** assign a value to an unassigned variable, consistent with the current assignment (fail if none).
- **Goal test:** the assignment is complete.

All complete assignments of $n$ variables appear at depth $n$. Naively, the branching factor at depth $l$ is $(n - l)d$, giving $n! \cdot d^n$ leaves for only $d^n$ distinct complete assignments (S32).

**Commutativity** (S33): the order in which assignments are made does not matter ($WA = red$ then $NT = green$ equals $NT = green$ then $WA = red$), so each search-tree node only needs to consider **one variable**. The branching factor becomes $d$ and there are $d^n$ leaves (S33). Slide 34 shows part of the search tree for map coloring with variables assigned in the order WA, NT, Q, ….

```text
function BACKTRACKING-SEARCH(csp) returns a solution or failure
  return BACKTRACK(csp, { })

function BACKTRACK(csp, assignment) returns a solution or failure
  if assignment is complete then return assignment
  var ← SELECT-UNASSIGNED-VARIABLE(csp, assignment)
  for each value in ORDER-DOMAIN-VALUES(csp, var, assignment) do
    if value is consistent with assignment then
      add {var = value} to assignment
      inferences ← INFERENCE(csp, var, assignment)
      if inferences ≠ failure then
        add inferences to csp
        result ← BACKTRACK(csp, assignment)
        if result ≠ failure then return result
        remove inferences from csp
      remove {var = value} from assignment
  return failure
```

(S35) Three design questions: which variable next (SELECT-UNASSIGNED-VARIABLE)? In what order to try its values (ORDER-DOMAIN-VALUES)? What inference to perform (INFERENCE)?

### 3.2 Variable and value ordering

| Heuristic | Rule | Why | Slide |
| --- | --- | --- | --- |
| **Minimum remaining values (MRV)** | choose the variable with the fewest legal values | "fail-first": pick the variable most likely to fail soon, pruning the tree; often better than random/static order, sometimes by orders of magnitude | S36 |
| **Degree heuristic** | choose the variable involved in the most constraints on other unassigned variables | reduces future branching; used as MRV's **tie-breaker** | S37 |
| **Least constraining value (LCV)** | try first the value that rules out the fewest choices for neighbors | "fail-last": leaves maximum flexibility | S38 |

Examples: after $WA = red$, $NT = green$, $SA$ has only one value left, so MRV picks it (S36). At the start, $SA$ has the highest degree (5); the others except $T$ have degree 2 or 3 (S37).

> [!note] Supplementary — why fail-first for variables but fail-last for values (S38's question)
> Every variable must eventually be assigned, so choosing the hardest one first exposes dead ends early, when backtracking is cheap. For values, we only need **one** that works; trying the most promising value first means we are less likely to have to backtrack over this variable at all.

### 3.3 Interleaving search and inference

**Forward checking (FC)** (S39): after assigning $X$, delete from each unassigned neighbor $Y$ the values inconsistent with $X$'s value. MRV + FC works well on many problems. FC makes the neighbors of the current variable arc-consistent with it but **does not look ahead** further, so it misses some inconsistencies.

Slide 40's trace on Australia:

| Step | WA | NT | Q | NSW | V | SA | T |
| --- | --- | --- | --- | --- | --- | --- | --- |
| initial | RGB | RGB | RGB | RGB | RGB | RGB | RGB |
| $WA = red$ | **R** | GB | RGB | RGB | RGB | GB | RGB |
| $Q = green$ | **R** | B | **G** | RB | RGB | B | RGB |
| $V = blue$ | **R** | B | **G** | R | **B** | — (empty) | RGB |

After $Q = green$, NT and SA are both $\{blue\}$ and adjacent — already a dead end, but FC notices only when $V = blue$ empties SA (S40). Arc consistency would have caught it one step earlier (Section 2). With MRV, FC solves the map easily (S41).

**Maintaining arc consistency (MAC)** (S42): after assigning $X_i$, start AC-3 with only the arcs $(X_j, X_i)$ for the unassigned neighbors $X_j$ and propagate as usual; if any domain becomes empty, backtrack immediately. MAC is stronger than FC, because it propagates beyond the immediate neighbors.

### 3.4 Exercises: Quizzes 03–04 (S43–S45)

**Quiz 03** (S43): color the eight regions X1–X8 of the map on slide 43 red, yellow or blue so that neighbors differ.

**Quiz 04** (S44–S45): a binary CSP with constraint graph edges A–B, A–C, A–D, B–C, B–E, C–F; no variable assigned. For each independent scenario, which domains **might** change?

1. A is assigned; forward checking for A.
2. A is assigned and forward-checked; then B is assigned; forward checking for B.
3. A is assigned; arc consistency is enforced.
4. A is assigned and arc consistency is enforced; then B is assigned; arc consistency is enforced.

> [!example]- Supplementary — worked answers (expand after trying)
> **Quiz 03.** Reading the map, the neighbor pairs are X1–X2, X1–X3, X2–X3, X2–X4, X3–X4, X3–X6, X3–X8, X4–X5, X5–X6, X5–X7, X6–X7, X6–X8; X3–X5 and X7–X8 appear to meet only at a corner. The coloring
> X1 = blue, X2 = yellow, X3 = red, X4 = blue, X5 = yellow, X6 = blue, X7 = red, X8 = yellow
> is valid whether or not those two corner contacts count as borders (checked by program with MRV + degree + LCV + forward checking; as SA in Australia, X3 has the highest degree and is colored first).
>
> **Quiz 04.**
> 1. FC for A changes only A's unassigned neighbors: **B, C, D**.
> 2. FC for B (A already assigned): B's unassigned neighbors **C, E**.
> 3. Arc consistency propagates beyond neighbors: **B, C, D, E, F** (E through B, F through C).
> 4. After the assignment to B: **C, E, F** (F through C). D is connected only to the already-assigned A, so it cannot change.

> [!question]- Check yourself — backtracking
> - What do MRV, the degree heuristic and LCV choose? *MRV: the variable with the fewest legal values; degree: break MRV ties by the variable in most constraints with unassigned variables; LCV: try first the value that rules out the fewest values for neighbours (S36–S38).*
> - In Australia map colouring with nothing assigned, which variable does degree choose first? *SA, which has 5 neighbours (S36–S38).*
> - Forward checking vs MAC? *FC removes inconsistent values only from the neighbours of the just-assigned variable; MAC runs full arc consistency after each assignment and detects failure earlier (S39–S42).*

## 4. Summary of inference strength

> [!tip] Supplementary — node consistency ⊂ forward checking ⊂ MAC
> Node consistency looks at one variable; forward checking at the arcs into the just-assigned variable; MAC (AC-3) propagates through the whole graph. More propagation means fewer search nodes but more work per node; MAC is usually worth it on hard problems.

## 5. Local search for CSPs (self-study)

**Complete-state formulation** (S47): start with a value for **every** variable (constraints violated) and change one variable at a time to resolve conflicts. The **min-conflicts** heuristic picks the value that minimizes the number of conflicts with other variables.

```text
function MIN-CONFLICTS(csp, max_steps) returns a solution or failure
  inputs: csp, a constraint satisfaction problem
          max_steps, the number of steps allowed before giving up
  current ← an initial complete assignment for csp
  for i = 1 to max_steps do
    if current is a solution for csp then return current
    var ← a randomly chosen conflicted variable from csp.VARIABLES
    value ← the value v for var that minimizes CONFLICTS(var, v, current, csp)
    set var = value in current
  return failure
```

(S48) Slide 49 shows a two-step min-conflicts solution of 8-queens: each step moves a conflicted queen within its column to the square with the fewest conflicts, breaking ties randomly.

Min-conflicts is surprisingly effective (S47): the **million-queens** problem is solved in about 50 steps; scheduling a week of **Hubble Space Telescope** observations dropped from 3 weeks to about 10 minutes.

Improvements (S50–S51): the min-conflicts landscape has many **plateaus** (millions of assignments one conflict away from a solution), so use **plateau search** (sideways moves), **tabu search** (remember recently visited states and forbid returning to them) or **simulated annealing**. **Constraint weighting**: give each constraint a weight $W_i$, initially 1; at each step change the variable/value pair with the lowest total weight of violated constraints, then increase the weight of every constraint still violated — concentrating the search on hard constraints.

**Online setting** (S52): a weekly airline schedule with thousands of flights and tens of thousands of personnel assignments may be broken by bad weather at one airport. Local search **repairs** it with few changes, starting from the current schedule; backtracking with the new constraints would take longer and might produce a schedule with many changes.

## 6. The structure of problems (self-study)

- **Independent subproblems** (S54): if $S_i$ solves $CSP_i$, then $\bigcup_i S_i$ solves $\bigcup_i CSP_i$ — e.g. Tasmania and the mainland. With $n$ variables split into subproblems of $c$ variables, there are $n/c$ subproblems costing at most $d^c$ each: total $O(d^c \, n/c)$, **linear in $n$**, versus $O(d^n)$ without decomposition.
- **Tree-structured CSPs** (S55–S56): if any two variables are connected by only one path, the CSP can be solved in time **linear in the number of variables**. A CSP is **directed arc-consistent (DAC)** under an order $X_1, \dots, X_n$ iff every $X_i$ is arc-consistent with each $X_j$, $j > i$. Pick a root, order the variables **topologically** (each after its parent), make the arcs directed arc-consistent from the leaves up, then assign values from the root down without backtracking.
- **Reducing graphs to trees** (S57–S58): (a) **cutset conditioning** — assign some variables (e.g. $SA$) and prune the others' domains so the rest forms a tree; (b) **tree decomposition** — split the constraint graph into connected subproblems, solve each independently and combine the solutions.
- **Structure of values** (S59): with $n$ colors, every solution has $n!$ variants obtained by permuting color names ($WA, NT, SA$ need three different colors: $3!$ ways). A **symmetry-breaking constraint**, e.g. $NT < SA < WA$ in alphabetical order of color names, leaves one: $NT = blue$, $SA = green$, $WA = red$.

> [!note] Supplementary — why trees are easy
> On a tree, once a variable's value is fixed, its children only need to be compatible with that one value. Directed arc consistency from the leaves up guarantees each value of a parent has a compatible value in each child, so the downward assignment never needs to backtrack. Total work: $n - 1$ arcs × $O(d^2)$ = $O(nd^2)$.

## 7. Supplementary — AC-3 and backtracking in Python

```python
from collections import deque
from itertools import product


class CSP:
    """Binary CSP: variables, domains and a predicate constraint(Xi, x, Xj, y) for each arc."""

    def __init__(self, domains, neighbors, constraint):
        self.domains = {v: list(d) for v, d in domains.items()}
        self.neighbors, self.constraint = neighbors, constraint


def revise(csp, xi, xj):
    """REVISE (slide 24): drop values of Xi that have no support in Xj."""
    removed = [x for x in csp.domains[xi]
               if not any(csp.constraint(xi, x, xj, y) for y in csp.domains[xj])]
    for x in removed:
        csp.domains[xi].remove(x)
    return bool(removed)


def ac3(csp, queue=None):
    """AC-3 (slide 24). Returns False if some domain becomes empty."""
    queue = deque(queue if queue is not None else [(xi, xj) for xi in csp.neighbors for xj in csp.neighbors[xi]])
    while queue:
        xi, xj = queue.popleft()
        if revise(csp, xi, xj):
            if not csp.domains[xi]:
                return False
            queue.extend((xk, xi) for xk in csp.neighbors[xi] if xk != xj)
    return True


def backtracking_search(csp):
    """BACKTRACK (slide 35) with MRV + degree tie-break, LCV and forward checking."""
    def conflicts_ruled_out(var, value, assignment):
        return sum(1 for n in csp.neighbors[var] if n not in assignment
                   for y in csp.domains[n] if not csp.constraint(var, value, n, y))

    def backtrack(assignment):
        if len(assignment) == len(csp.domains):
            return assignment
        unassigned = [v for v in csp.domains if v not in assignment]
        var = min(unassigned, key=lambda v: (len(csp.domains[v]),                       # MRV
                                             -sum(n not in assignment for n in csp.neighbors[v])))  # degree
        for value in sorted(csp.domains[var], key=lambda x: conflicts_ruled_out(var, x, assignment)):  # LCV
            saved = {v: list(d) for v, d in csp.domains.items()}
            csp.domains[var] = [value]
            assignment[var] = value
            ok = True
            for n in csp.neighbors[var]:                                                   # forward checking
                if n not in assignment:
                    csp.domains[n] = [y for y in csp.domains[n] if csp.constraint(var, value, n, y)]
                    ok = ok and bool(csp.domains[n])
            if ok and (result := backtrack(assignment)) is not None:
                return result
            csp.domains = saved
            del assignment[var]
        return None

    return backtrack({})


different = lambda xi, x, xj, y: x != y

# Australia (slides 8-9).
AUS = {"WA": ["NT", "SA"], "NT": ["WA", "SA", "Q"], "SA": ["WA", "NT", "Q", "NSW", "V"],
       "Q": ["NT", "SA", "NSW"], "NSW": ["Q", "SA", "V"], "V": ["SA", "NSW"], "T": []}
print("Australia:", backtracking_search(CSP({v: ["red", "green", "blue"] for v in AUS}, AUS, different)))

# Arc consistency example (slide 23): Y = X^2 over digits.
xy = CSP({"X": range(10), "Y": range(10)}, {"X": ["Y"], "Y": ["X"]},
         lambda a, x, b, y: (y == x * x) if a == "X" else (x == y * y))
ac3(xy)
print("Y = X^2:", xy.domains)

# Quiz 01 (slides 28-29): classes and professors.
classes = {1: (800, 900), 2: (830, 930), 3: (900, 1000), 4: (900, 1000), 5: (930, 1030)}
overlap = lambda a, b: classes[a][0] < classes[b][1] and classes[b][0] < classes[a][1]
timetable = CSP({1: "C", 2: "BC", 3: "ABC", 4: "ABC", 5: "BC"},        # unary constraints applied
                {c: [d for d in classes if d != c and overlap(c, d)] for c in classes}, different)
print("timetable arcs:", sorted({tuple(sorted((c, d))) for c in classes for d in timetable.neighbors[c]}))
ac3(timetable)
after_ac3 = {v: "".join(d) for v, d in timetable.domains.items()}  # copy: the search below changes domains
print("after AC-3:", after_ac3, "| solution:", backtracking_search(timetable))

# Quiz 02 (slide 30): Lucas' magic square with constant 15.
for p, q, z in product(range(1, 10), repeat=3):
    cells = [p + q - z, p + 2 * q + z, p, p + z, p + q, p + 2 * q - z, p + 2 * q, p - z, p + q + z]
    if 3 * (p + q) == 15 and 0 < q < z < p and z != 2 * q and all(1 <= c <= 9 for c in cells) and len(set(cells)) == 9:
        print("magic square p, q, z =", (p, q, z), "rows:", cells[:3], cells[3:6], cells[6:])

# Quiz 03 (slide 43): eight regions, including the two corner contacts X3-X5 and X7-X8.
edges = [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4), (3, 6), (3, 8), (4, 5), (5, 6), (5, 7), (6, 7), (6, 8), (3, 5), (7, 8)]
MAP = {i: [b for a, b in edges if a == i] + [a for a, b in edges if b == i] for i in range(1, 9)}
coloring = backtracking_search(CSP({i: ["red", "yellow", "blue"] for i in MAP}, MAP, different))
print("map quiz:", coloring, "| valid:", all(coloring[a] != coloring[b] for a, b in edges))

# Slide 13: after SA = blue, the five neighbours have 2 colours each instead of 3.
print("assignments:", 3 ** 5, "->", 2 ** 5, f"({1 - 2 ** 5 / 3 ** 5:.0%} fewer)")
# Australia: {'SA': 'red', 'NT': 'green', 'Q': 'blue', 'NSW': 'green', 'WA': 'blue', 'V': 'blue', 'T': 'red'}
# Y = X^2: {'X': [0, 1, 2, 3], 'Y': [0, 1, 4, 9]}
# timetable arcs: [(1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5)]
# after AC-3: {1: 'C', 2: 'B', 3: 'AC', 4: 'AC', 5: 'BC'} | solution: {2: 'B', 1: 'C', 3: 'A', 4: 'C', 5: 'B'}
# magic square p, q, z = (4, 1, 3) rows: [2, 9, 4] [7, 5, 3] [6, 1, 8]
# map quiz: {3: 'red', 5: 'yellow', 6: 'blue', 4: 'blue', 2: 'yellow', 7: 'red', 1: 'blue', 8: 'yellow'} | valid: True
# assignments: 243 -> 32 (87% fewer)
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Formulate a CSP** (X, D, C) and draw its constraint graph: map colouring, scheduling, cryptarithmetic, Sudoku-like puzzles (S6–S19, quizzes S28–S30).
> - **Classify constraints**: unary, binary, higher-order, global (Alldiff), preference (S14–S19).
> - **Node and arc consistency**; **run AC-3 by hand**; complexity $O(cd^3)$ (S21–S27).
> - **Backtracking search** with **MRV, degree, LCV**; **forward checking** and **MAC**; trace on the Australia map (S32–S45).
> - **Why $d^n$ leaves, not $n! d^n$** (commutativity) (S32–S35).
> - **Min-conflicts** local search (S47–S52).
> - **Structure**: independent subproblems, tree-structured CSPs in $O(nd^2)$, cutset conditioning (S54–S59).

## Common misconceptions and important distinctions

- **Consistent ≠ complete.** A solution needs both.
- **Arc consistency is directional**: $X \to Y$ consistent does not imply $Y \to X$ consistent (slide 25: $SA \to NSW$ fine, $NSW \to SA$ not).
- **Arc consistency does not solve the CSP** in general; it only prunes. Empty domain ⇒ no solution, but non-empty domains do not guarantee one.
- **FC ≠ AC.** Forward checking looks only at the neighbors of the just-assigned variable; MAC propagates further and detects failures earlier.
- **MRV picks variables, LCV orders values**; the degree heuristic is MRV's tie-breaker, not a replacement.
- **Commutativity** is what reduces $n! d^n$ leaves to $d^n$: assign one variable per level.
- **Min-conflicts is incomplete** (local search), yet extremely fast on large, loosely constrained problems.

## Summary

- A CSP is $(X, D, C)$; a solution is a complete, consistent assignment; constraints are unary, binary, higher-order, global or preference (COP).
- Constraint propagation — node consistency, arc consistency (AC-3, $O(cd^3)$) — shrinks domains and can detect failure before search.
- Backtracking search assigns one variable per level ($d^n$ leaves), guided by MRV, degree and LCV, and interleaved with forward checking or MAC.
- Min-conflicts local search, with plateau/tabu search and constraint weighting, solves huge CSPs and repairs schedules online.
- Structure helps: independent subproblems (linear in $n$), tree-structured CSPs ($O(nd^2)$), cutset conditioning, tree decomposition and symmetry breaking.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **CSP (X, D, C)** | variables, their domains, and constraints between them |
| **assignment** | values given to some or all variables |
| **consistent / complete assignment** | breaks no constraint / gives every variable a value |
| **constraint graph** | variables as nodes, binary constraints as edges |
| **global constraint** | a constraint on many variables, e.g. Alldiff |
| **node / arc consistency** | every value satisfies the unary constraints / every value has a support in each neighbour |
| **AC-3** | the standard algorithm that makes all arcs consistent |
| **backtracking search** | DFS that assigns one variable at a time and backs up on failure |
| **MRV / degree / LCV** | fewest values left / most constraints / least constraining value |
| **forward checking / MAC** | prune neighbours of the assigned variable / maintain full arc consistency |
| **min-conflicts** | local search that changes a conflicted variable to its least-conflict value |

## Review questions

1. Formulate 4-queens as a CSP (variables, domains, constraints).
2. Distinguish a partial solution from a solution.
3. Give an example of a unary, a binary, a global and a preference constraint.
4. Make $X \in \{1, 2, 3, 4\}$, $Y \in \{1, 2, 3, 4\}$ arc-consistent under $X < Y$.
5. What does AC-3 do when REVISE($X_i, X_j$) removes a value, and why?
6. Explain why backtracking search assigns a single variable at each level. How many leaves does that give?
7. Define MRV, degree heuristic and LCV, and explain "fail-first" vs. "fail-last".
8. Run forward checking on Australia with $WA = red$, $Q = green$, $V = blue$. When is the failure detected? When would AC detect it?
9. What is the difference between forward checking and MAC?
10. Why can a tree-structured CSP be solved in linear time?
11. Explain min-conflicts and two ways to escape plateaus.
12. How many equivalent solutions does symmetry create in 3-coloring, and how can a constraint remove them?

> [!question]- Short answers
> 1. Variables $Q_1..Q_4$ (row of the queen in each column), domains $\{1, 2, 3, 4\}$, constraints for $i < j$: $Q_i \ne Q_j$ and $|Q_i - Q_j| \ne j - i$.
> 2. A partial solution is consistent but incomplete; a solution is consistent and complete.
> 3. $SA \ne green$; $SA \ne WA$; $Alldiff(F, T, U, W, R, O)$; "Prof. R prefers mornings" with costs.
> 4. $X \in \{1, 2, 3\}$, $Y \in \{2, 3, 4\}$.
> 5. It re-queues arcs $(X_k, X_i)$ for the other neighbors $X_k$, because their values might have depended on the removed value of $X_i$.
> 6. Assignments are commutative, so the order does not matter; $d^n$ leaves instead of $n! d^n$.
> 7. MRV: fewest legal values; degree: most constraints on unassigned variables; LCV: value that rules out fewest neighbor values. All variables must be assigned, so face the hardest first; only one value is needed, so try the most promising first.
> 8. After $V = blue$, SA's domain is empty. AC would detect it right after $Q = green$, since NT and SA are adjacent and both $\{blue\}$.
> 9. FC prunes only the neighbors of the assigned variable; MAC runs AC-3 from those arcs and keeps propagating.
> 10. With a topological order, directed arc consistency from the leaves up guarantees that values can be assigned from the root down without backtracking: $O(nd^2)$.
> 11. Repeatedly pick a conflicted variable and give it the value with fewest conflicts. Plateau search (sideways moves) and tabu search (forbid recent states); also simulated annealing.
> 12. $3! = 6$ for every solution; e.g. require $NT < SA < WA$ in a fixed order of color names.

## References

- Lecture slides: `Lecture3-Constraint Satisfaction Problems (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 6, "Constraint Satisfaction Problems". The slides' examples, figures and pseudocode follow this chapter (observation; not stated on the slides).

Previous: [[Library/artificial-intelligence/monte-carlo-tree-search|Lecture 2.2]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
