---
title: Lecture 1.4 — Heuristic Functions
note_id: artificial-intelligence-heuristic-functions
lang: en
type: article
order: 14
sources:
  - Lecture1-P4-Heuristic Functions (local teaching source) (slides 1–21)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 3 (§3.6)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - search
  - heuristics
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture1-P4-Heuristic Functions (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Library/artificial-intelligence/global-search|Lecture 1.2]]: A*, admissible and consistent heuristics, $h_1$ (misplaced tiles) and $h_2$ (Manhattan distance) for the 8-puzzle.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

[[Library/artificial-intelligence/global-search|Lecture 1.2]] showed that A\* is only as good as its heuristic: a weak heuristic makes it expand almost as many nodes as blind search, a strong one makes it fast. This short lecture answers three practical questions using the 8-puzzle. How do we **measure** a heuristic's quality (the effective branching factor $b^*$)? When is one heuristic **better** than another (dominance)? And how do we **invent** good admissible heuristics (relaxed problems, combining heuristics with max, pattern databases, and learning)? Exams usually ask for $h_1$ and $h_2$ on a given 8-puzzle board, an explanation of dominance, and the relaxed problems behind each heuristic.

Lecture 1.2 showed that A* is only as good as its heuristic. This lecture, the last part of "Problem solving by Search" in the syllabus teaching plan (§5), asks **how to measure** the quality of a heuristic and **how to invent** good ones. It uses the 8-puzzle throughout and covers: the effective branching factor, dominance, relaxed problems, composite heuristics, pattern databases, and learning to search.

**Learning objectives.** After this lecture you should be able to:

- compute and interpret the effective branching factor $b^*$;
- define dominance and explain why a dominating consistent heuristic never makes A* expand more nodes;
- derive admissible heuristics from relaxed problems, and explain why they are consistent;
- build composite heuristics with $\max$, and explain traditional vs. disjoint pattern databases;
- describe how a search agent can learn heuristics or better search strategies from experience.

**Roadmap.**

1. The 8-puzzle as a test bed: misplaced tiles $h_1$ and Manhattan distance $h_2$ (§1).
2. Measuring quality: the effective branching factor (§2).
3. Dominance (§3).
4. Inventing heuristics: relaxed problems, composite heuristics, pattern databases (§4).
5. Learning to search better and learning heuristics (§5).
6. Python code (§6, supplementary).

**Before you start:** [[Library/artificial-intelligence/global-search|Lecture 1.2]] (A\*, admissible and consistent heuristics).

## 1. The 8-puzzle as a test bed

(S2–S3)

- A typical instance, the start state `7 2 4 / 5 _ 6 / 8 3 1` with goal `_ 1 2 / 3 4 5 / 6 7 8`, has a **26-step** solution (S2).
- The **average solution cost** for random 8-puzzle instances is about **22 steps**, with a **branching factor of about 3** (S2).
- Larger versions: the 15-puzzle has $16!/2$ — over 10 trillion — states; the 24-puzzle about $10^{25}$ (S2).
- The two admissible heuristics from Lecture 1.2 (S3): $h_1$ = number of misplaced tiles ($= 8$ for the start state) and $h_2$ = sum of Manhattan distances ($= 18$); neither exceeds the true cost 26.

> [!note] Supplementary — why a branching factor of about 3
> The blank has 2 moves in a corner, 3 on an edge and 4 in the centre; averaged over the nine positions this is $(4 \cdot 2 + 4 \cdot 3 + 1 \cdot 4)/9 \approx 2.7$, i.e. "about 3". An exhaustive tree search to depth 22 with branching factor 3 would visit about $3^{22} \approx 3.1 \times 10^{10}$ nodes, which is why a good heuristic matters.

## 2. Measuring heuristic quality: the effective branching factor

If A* generates $N$ nodes in total for a problem whose solution depth is $d$, the **effective branching factor** $b^*$ is the branching factor that a **uniform tree of depth $d$** would need in order to contain $N + 1$ nodes (S4):

$$
N + 1 = 1 + b^* + (b^*)^2 + \cdots + (b^*)^d
$$

Example (S4): A* finds a solution at depth 5 using 52 nodes, so $b^* = 1.92$.

- $b^*$ can vary between instances but is fairly **constant across nontrivial instances** of a domain, so experiments on a small set of problems give a good guide to a heuristic's usefulness (S5).
- A well-designed heuristic has $b^*$ **close to 1**, so large problems can be solved at reasonable cost (S5).

> [!example] Supplementary — solving for $b^*$
> The equation has no closed form for $d > 2$; solve it numerically. For $N = 52$, $d = 5$: at $b = 1.92$ the right side is $1 + 1.92 + 3.69 + 7.08 + 13.59 + 26.09 \approx 53.4 \approx N + 1 = 53$. The Python code in Section 6 finds $b^* \approx 1.92$ by bisection.

**Search cost vs. branching factor** (S6) — 8-puzzle, averaged over 100 instances for each solution length:

| $d$ | BFS nodes | A*($h_1$) nodes | A*($h_2$) nodes | $b^*$ BFS | $b^*$ A*($h_1$) | $b^*$ A*($h_2$) |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | 128 | 24 | 19 | 2.01 | 1.42 | 1.34 |
| 8 | 368 | 48 | 31 | 1.91 | 1.40 | 1.30 |
| 10 | 1,033 | 116 | 48 | 1.85 | 1.43 | 1.27 |
| 12 | 2,672 | 279 | 84 | 1.80 | 1.45 | 1.28 |
| 14 | 6,783 | 678 | 174 | 1.77 | 1.47 | 1.31 |
| 16 | 17,270 | 1,683 | 364 | 1.74 | 1.48 | 1.32 |
| 18 | 41,558 | 4,102 | 751 | 1.72 | 1.49 | 1.34 |
| 20 | 91,493 | 9,905 | 1,318 | 1.69 | 1.50 | 1.34 |
| 22 | 175,921 | 22,955 | 2,548 | 1.66 | 1.50 | 1.34 |
| 24 | 290,082 | 53,039 | 5,733 | 1.62 | 1.50 | 1.36 |
| 26 | 395,355 | 110,372 | 10,080 | 1.58 | 1.50 | 1.35 |
| 28 | 463,234 | 202,565 | 22,055 | 1.53 | 1.49 | 1.36 |

> [!tip] Supplementary — reading the table
> - At every depth $h_2$ beats $h_1$, and both beat BFS by orders of magnitude: at $d = 28$, A*($h_2$) generates about 21 times fewer nodes than BFS and 9 times fewer than A*($h_1$).
> - $b^*$ is almost constant for each A* column (about 1.5 for $h_1$, 1.3 for $h_2$), as slide 5 claims, while the node counts grow exponentially with $d$.
> - Recomputing $b^*$ from the averaged $N$ gives slightly different values (for $d = 16$, $N = 364$ gives 1.33 instead of 1.32) because the table averages $b^*$ per instance rather than computing it from the average $N$.

## 3. Dominance

$h_2$ **dominates** $h_1$ if $h_2(n) \ge h_1(n)$ for all $n$ (S7). Then **A\* using $h_2$ never expands more nodes than A\* using $h_1$** (S7). Argument, for consistent $h_1$ and $h_2$:

1. With a consistent heuristic, A* surely expands every node with $f(n) < C^\ast$, i.e. with $h(n) < C^\ast - g(n)$ (Lecture 1.2).
2. If a node is surely expanded with $h_2$, then $h_1(n) \le h_2(n) < C^\ast - g(n)$, so it is also surely expanded with $h_1$.
3. $h_1$ may cause additional nodes to be expanded.

So a heuristic with **higher values is more useful**, provided it is **consistent** (or at least admissible) and **not too slow to compute** (S7). For the 8-puzzle, $h_2$ dominates $h_1$: a misplaced tile is at Manhattan distance at least 1.

> [!question]- Check yourself — quality and dominance
> - A\* finds a depth-5 solution after generating 52 nodes. What does $b^* \approx 1.92$ mean? *A uniform tree of depth 5 with branching factor 1.92 would have 53 nodes; the closer $b^*$ is to 1, the better the heuristic (S4).*
> - When does $h_2$ dominate $h_1$, and why does it help? *When $h_2(n) \ge h_1(n)$ for every n (both admissible); with consistent heuristics A\* using $h_2$ never expands more nodes (S7).*
> - Why is a perfect heuristic $h = h^*$ not always worth using? *Computing it can be as hard as solving the problem itself.*

## 4. Inventing heuristics

### 4.1 Relaxed problems

A **relaxed problem** has fewer restrictions on the actions (S8). Its state-space graph is a **supergraph** of the original one: every original action still exists, and new shortcuts are added. Therefore:

> The cost of an optimal solution to a relaxed problem is an admissible — indeed **consistent** — heuristic for the original problem (S8).

**Relaxing the 8-puzzle** (S9). The real rule: *a tile can move from square A to square B if A is horizontally or vertically adjacent to B **and** B is blank.* Removing one or both conditions gives:

| Relaxed rule | Optimal cost of the relaxed problem |
| --- | --- |
| A tile can move from A to B if A is adjacent to B | $h_2$, Manhattan distance |
| A tile can move from A to B if B is blank | (Gaschnig's heuristic; not named on the slide) |
| A tile can move from A to B | $h_1$, misplaced tiles |

Requirements (S10):

- the relaxed problem must be solvable **essentially without search** — e.g. the relaxed 8-puzzle decomposes into **eight independent subproblems, one per tile**;
- if the relaxed problem is itself hard, its heuristic values are expensive to compute.

> [!note] Supplementary — why relaxed costs are admissible and consistent
> *Admissible:* the optimal original solution is also a solution of the relaxed problem (all its actions are still allowed), so the relaxed optimum cannot be larger. *Consistent:* the relaxed optimal cost is an exact distance in the supergraph, and exact distances satisfy the triangle inequality $h(n) \le c(n, a, n') + h(n')$ because the original action $a$ is an edge of the supergraph.

### 4.2 Composite heuristics

Given admissible heuristics $h_1, \dots, h_m$, none clearly better than the others, take their maximum (S11):

$$
h(n) = \max\{h_1(n), h_2(n), \dots, h_m(n)\}
$$

- $h$ is **admissible** and **dominates** every component; if all $h_i$ are consistent, $h$ is consistent too (S11).
- Drawback: it takes longer to compute. Alternatives: pick one heuristic at random for each evaluation, or use a machine-learning model to predict which heuristic will be best. These can produce an **inconsistent** heuristic but often solve problems faster in practice (S11).

### 4.3 Heuristics from subproblems: pattern databases

The solution cost of a **subproblem** is a lower bound on the cost of the whole problem, so it is admissible — and in some cases more accurate than Manhattan distance (S12). Slide 12's subproblem: get tiles 1, 2, 3, 4 and the blank to their goal positions, ignoring where the other tiles (shown as `*`) end up.

**Pattern databases (PDBs)** store the exact solution cost of **every** subproblem instance (S13):

- for the 1-2-3-4 + blank pattern there are $9 \times 8 \times 7 \times 6 \times 5 = 15{,}120$ patterns — every arrangement of four tiles and the blank;
- the database is built by searching **backwards from the goal** and recording the cost of each new pattern;
- the construction cost is **amortized** over many later problem instances, so PDBs pay off when many problems are solved;
- during search, $h(n)$ is a **table look-up** of the pattern of $n$.

> [!example] Supplementary — the slide-12 instance in numbers
> Building this PDB by breadth-first search from the goal (Section 6) gives exactly 15,120 patterns. For the start state `7 2 4 / 5 _ 6 / 8 3 1`, the PDB value is **18**, while the Manhattan distance of tiles 1–4 is only 8 — the subproblem cost captures interactions between tiles that Manhattan distance ignores. (The true cost of the full puzzle is 26.)

The slide lists the original publications (S14): Culberson and Schaeffer, "Pattern databases", *Computational Intelligence* 14(3), 1998; Korf and Felner, "Disjoint pattern database heuristics", *Artificial Intelligence* 134(1–2), 2002; Felner, Korf and Hanan, "Additive pattern database heuristics", *JAIR* 22, 2004.

**Traditional PDBs** (S15) are combined by taking the **maximum**; each additional database gives diminishing returns and costs more memory and computation. In the 15-puzzle example of slide 15, 31 moves solve the red tiles and 22 the blue tiles, so the heuristic is $\max(31, 22) = 31$.

**Disjoint PDBs** (S16–S17): if no tile belongs to more than one pattern, record **only the moves of the pattern's own tiles** (not the total cost of solving the subproblem). Then the values of different patterns can be **added** and the sum is still a lower bound. In slide 17's example, 20 moves of red tiles plus 25 moves of blue tiles give $20 + 25 = 45$.

> [!note] Supplementary — why max for traditional, sum for disjoint
> A traditional PDB value counts *all* moves, including moves of tiles from other patterns, so two values can count the same move twice; adding them may overestimate, and only the maximum is safe. A disjoint PDB counts each move for exactly one pattern (the pattern of the tile that moves), so the sum never counts a move twice.

**Scale** (S18): two disjoint PDBs for the 15-puzzle hold 58 million and 519 million entries. With IDA*, they give about a **2,000×** speed-up over Manhattan distance and solve 15-puzzles optimally in **30 ms**. For the 24-puzzle, 4 databases of 128 million entries each give about a **12 million×** speed-up; IDA* solves random instances in about **2 days**, versus an estimated **65,000 years** with Manhattan distance alone.

> [!question]- Check yourself — inventing heuristics
> - Which relaxations of the 8-puzzle give $h_1$ and $h_2$? *A tile can move anywhere → number of misplaced tiles ($h_1$); a tile can move to any adjacent square, even occupied → Manhattan distance ($h_2$) (S8–S10).*
> - Why is the cost of a relaxed problem admissible? *The relaxed problem keeps the states and adds actions, so its optimal cost cannot exceed the real optimal cost.*
> - How do you combine several admissible heuristics? *Take their max; only disjoint pattern databases may be added (S11–S18).*

## 5. Learning to search better and learning heuristics

**Metalevel learning** (S19–S20). An agent can learn to search better. In the **metalevel state space**, each state is the internal state of a search program — its current search tree — and each action is a computation step that changes it, e.g. expanding a leaf. Slide 20 shows a metalevel path on Romania in which expanding Fagaras turned out not to help; harder problems contain more such missteps. A metalevel learner uses these experiences to avoid unpromising subtrees — this is **reinforcement learning** (S20).

**Learning heuristics from experience** (S21). Experience means solving many instances (e.g. many 8-puzzles). Each optimal solution gives training examples: for each state on the solution path, its true cost-to-goal. A learning algorithm — neural networks, decision trees, inductive learning, … — then learns $h(n)$ from them.

> [!note] Supplementary — learned heuristics and admissibility
> A learned $h$ approximates $h^*$ and can overestimate on some states, so A* with it is not guaranteed optimal; it trades optimality for speed, like weighted A*. Learning usually uses **features** of the state (e.g. the number of misplaced tiles, or the number of pairs of adjacent tiles that are not adjacent in the goal state) rather than the raw state.

## 6. Supplementary — effective branching factor and a pattern database in Python

```python
from collections import deque


def effective_branching_factor(n_generated, depth, tol=1e-6):
    """Solve N + 1 = 1 + b + b^2 + ... + b^d for b (slide 4) by bisection."""
    total = lambda b: sum(b ** i for i in range(depth + 1))
    lo, hi = 1.0, float(n_generated)
    while hi - lo > tol:
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if total(mid) < n_generated + 1 else (lo, mid)
    return (lo + hi) / 2


print(f"N=52, d=5 -> b* = {effective_branching_factor(52, 5):.2f}")
print(f"N=364, d=16 -> b* = {effective_branching_factor(364, 16):.2f}")      # slide 6, A*(h2)
print(f"N=1683, d=16 -> b* = {effective_branching_factor(1683, 16):.2f}")    # slide 6, A*(h1)

# Pattern database for tiles 1-4 and the blank (slides 12-13). Board squares 0..8, row by row.
GOAL = (0, 1, 2, 3, 4, 5, 6, 7, 8)          # 0 = blank: "_ 1 2 / 3 4 5 / 6 7 8"
START = (7, 2, 4, 5, 0, 6, 8, 3, 1)         # "7 2 4 / 5 _ 6 / 8 3 1"
PATTERN = (0, 1, 2, 3, 4)                   # the blank and tiles 1-4; others are "*"


def abstract(board):
    """Positions of the blank and tiles 1-4: one of 9*8*7*6*5 patterns."""
    return tuple(board.index(t) for t in PATTERN)


def moves(pattern):
    """Slide the blank to an adjacent square; a pattern tile there moves into the blank."""
    blank = pattern[0]
    r, c = divmod(blank, 3)
    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        if 0 <= r + dr < 3 and 0 <= c + dc < 3:
            target = (r + dr) * 3 + c + dc
            yield tuple(blank if p == target else (target if i == 0 else p)
                        for i, p in enumerate(pattern))


def build_pdb():
    """Breadth-first search backwards from the goal pattern; moves are reversible."""
    start = abstract(GOAL)
    cost, queue = {start: 0}, deque([start])
    while queue:
        p = queue.popleft()
        for q in moves(p):
            if q not in cost:
                cost[q] = cost[p] + 1
                queue.append(q)
    return cost


pdb = build_pdb()
manhattan_1_to_4 = sum(abs(START.index(t) // 3 - GOAL.index(t) // 3) + abs(START.index(t) % 3 - GOAL.index(t) % 3)
                       for t in (1, 2, 3, 4))
print("patterns:", len(pdb), "| PDB value:", pdb[abstract(START)], "| Manhattan of tiles 1-4:", manhattan_1_to_4)
# N=52, d=5 -> b* = 1.92
# N=364, d=16 -> b* = 1.33
# N=1683, d=16 -> b* = 1.48
# patterns: 15120 | PDB value: 18 | Manhattan of tiles 1-4: 8
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Compute $h_1$ (misplaced tiles) and $h_2$ (Manhattan distance)** for an 8-puzzle board (S2–S3).
> - **Effective branching factor**: the equation $N + 1 = \sum_{i=0}^{d} (b^*)^i$ and its meaning (S4–S6).
> - **Dominance**: definition, and why the dominating consistent heuristic expands no more nodes (S7).
> - **Relaxed problems**: which relaxation gives which heuristic; why relaxed costs are admissible and consistent (S8–S10).
> - **Composite heuristics** with max; **traditional vs disjoint pattern databases** (max vs sum) (S11–S18).
> - **Learning heuristics** from experience, and why learned heuristics are usually not admissible (S19–S21).

## Common misconceptions and important distinctions

- **A bigger heuristic is not automatically better.** It must stay admissible (for optimality), and it must be cheap enough to compute; a perfect $h = h^*$ is useless if computing it is as hard as solving the problem.
- **Dominance is pointwise.** $h_2$ dominates $h_1$ only if $h_2(n) \ge h_1(n)$ for **every** $n$; being larger on average is not enough.
- **Relaxed ≠ simplified state.** A relaxed problem keeps the same states but **adds** actions; its optimal cost is a lower bound.
- **Max vs. sum.** Traditional PDBs (and any admissible heuristics) are combined with $\max$; only **disjoint** PDBs may be added.
- **$b^*$ close to 1 is good**; BFS on the 8-puzzle has $b^* \approx 1.5$–2, A*($h_2$) about 1.3 — a small difference in $b^*$ becomes a huge difference in nodes at depth 28.
- **Learned heuristics** are usually not admissible.

## Summary

- Heuristic quality is measured by the effective branching factor $b^*$, defined by $N + 1 = \sum_{i=0}^{d} (b^*)^i$; good heuristics have $b^*$ near 1.
- If $h_2 \ge h_1$ everywhere (dominance) and both are consistent, A* with $h_2$ never expands more nodes.
- Admissible, consistent heuristics come from optimal costs of **relaxed problems** (8-puzzle: misplaced tiles, Manhattan distance) and from **subproblems** stored in **pattern databases**.
- Combine admissible heuristics with $\max$; disjoint PDBs can be summed. PDBs give speed-ups of thousands to millions on the 15- and 24-puzzles.
- Agents can learn better search strategies (metalevel reinforcement learning) and learn $h$ from solved instances.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **misplaced tiles h₁** | number of tiles not in their goal position |
| **Manhattan distance h₂** | sum of horizontal plus vertical distances of tiles from their goals |
| **effective branching factor b\*** | branching factor of a uniform tree with the same number of nodes as A\* generated |
| **dominance** | h₂ ≥ h₁ at every node |
| **relaxed problem** | the same problem with fewer restrictions on actions |
| **composite heuristic** | max of several admissible heuristics |
| **pattern database (PDB)** | a stored table of exact costs for a subproblem (some tiles only) |
| **disjoint PDBs** | PDBs on separate tile sets whose costs can be added |

## Review questions

1. Define the effective branching factor. If A* generates 52 nodes for a solution at depth 5, why is $b^* \approx 1.92$?
2. Using the table on slide 6, compare A*($h_1$) and A*($h_2$) at $d = 24$. What does the difference in $b^*$ mean?
3. Define dominance and explain why A* with a dominating consistent heuristic never expands more nodes.
4. What is a relaxed problem? Derive $h_1$ and $h_2$ for the 8-puzzle by relaxing its move rule.
5. Why must a relaxed problem be solvable essentially without search?
6. Is $\max(h_1, h_2)$ admissible? Is $h_1 + h_2$ admissible for the 8-puzzle?
7. How many patterns does a PDB for tiles 1–4 plus the blank contain, and how is it built?
8. Why can disjoint PDB values be added while traditional PDB values cannot?
9. What is the metalevel state space, and what kind of learning improves search in it?
10. Why is a heuristic learned from solved instances usually not admissible?

> [!question]- Short answers
> 1. The branching factor of a uniform depth-$d$ tree with $N + 1$ nodes; $1 + b + \dots + b^5 = 53$ gives $b \approx 1.92$.
> 2. 53,039 vs. 5,733 nodes; $b^*$ 1.50 vs. 1.36 — $h_2$ prunes more at every level, and the gap compounds exponentially with depth.
> 3. $h_2(n) \ge h_1(n)$ for all $n$. Every node surely expanded with $h_2$ satisfies $h_1(n) \le h_2(n) < C^\ast - g(n)$, so it is also surely expanded with $h_1$.
> 4. A problem with fewer action restrictions. "Move to any adjacent square" gives Manhattan distance ($h_2$); "move anywhere" gives misplaced tiles ($h_1$).
> 5. Otherwise computing $h(n)$ at every node would itself be an expensive search.
> 6. Yes, the maximum of admissible heuristics is admissible (it equals $h_2$ here). No: $h_1 + h_2$ can exceed $h^*$, e.g. a state one move from the goal has $h_1 + h_2 = 2 > 1$.
> 7. $9 \times 8 \times 7 \times 6 \times 5 = 15{,}120$; by searching backwards from the goal pattern and recording the cost of each pattern reached.
> 8. Disjoint PDBs count only moves of their own tiles, so no move is counted twice; traditional PDB values include moves of other tiles and may overlap.
> 9. States are the internal states of a search program (its search tree), actions are computation steps; reinforcement learning teaches which expansions are worth making.
> 10. The model approximates $h^*$ from data and can overestimate on some states.

## References

- Lecture slides: `Lecture1-P4-Heuristic Functions (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 3, §3.6 "Heuristic Functions". The slides' table and examples follow this section (observation; not stated on the slides).
- Pattern-database publications as listed on slide 14 (Culberson & Schaeffer 1998; Korf & Felner 2002; Felner, Korf & Hanan 2004). Slides 15 and 17 credit their figures to a "CSE473 course".

Previous: [[Library/artificial-intelligence/local-search|Lecture 1.3]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
