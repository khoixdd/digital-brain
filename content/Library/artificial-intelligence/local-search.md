---
title: Lecture 1.3 — Local Search Strategies
note_id: artificial-intelligence-local-search
lang: en
type: article
order: 13
sources:
  - Lecture1-P3-Local Search (local teaching source) (slides 1–30)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 4 (§4.1)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - search
  - local-search
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture1-P3-Local Search (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisites.** [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] (8-queens formulations) and [[Library/artificial-intelligence/global-search|Lecture 1.2]] (systematic search, heuristics, beam search).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

For some problems the path does not matter, only the final state: placing 8 queens so that none attack each other, scheduling exams, designing a circuit layout. The systematic search of [[Library/artificial-intelligence/global-search|Lecture 1.2]] would need far too much memory for such huge spaces. **Local search** keeps only one (or a few) current states and repeatedly moves to a better neighbour. It uses almost no memory and often finds good solutions quickly, but it can get stuck. This lecture covers **hill climbing** and why it gets stuck (local maxima, ridges, plateaus), the remedies (sideways moves, random restarts), **simulated annealing**, **local beam search** and **genetic algorithms**. Typical exam tasks: compute h for a queens board, do one hill-climbing step, apply the annealing acceptance formula, and compute selection probabilities.

The syllabus groups this lecture with global search under "Problem solving by Search: Global search and Local search" (syllabus §5). The global strategies of Lecture 1.2 explore the state space **systematically** and return a **path**. This lecture drops both requirements: when only the final state matters, an algorithm can keep a single current state (or a few) and move to neighbouring states (S2–S4). Contents (S2): local search and optimization problems; local search algorithms (hill climbing and its variants, simulated annealing, local beam search); evolutionary algorithms.

**Learning objectives.** After this lecture you should be able to:

- explain when local search is appropriate and what it gives up compared with systematic search;
- run steepest-ascent hill climbing on an n-queens state, computing $h$ for successors;
- explain local maxima, ridges and plateaus, and the remedies: sideways moves, stochastic, first-choice and random-restart hill climbing;
- state the simulated annealing acceptance rule $e^{\Delta E/T}$ and the role of the schedule;
- describe local beam search, stochastic beam search and the components of a genetic algorithm, and compute fitness-proportional selection probabilities.

**Roadmap.**

1. Local search and optimization problems (§1).
2. Hill climbing, its failure modes and remedies (§2).
3. Simulated annealing (§3).
4. Local beam search (§4).
5. Evolutionary (genetic) algorithms (§5).
6. Python code (§6, supplementary).

**Before you start:** [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] (states, the 8-queens problem). For §3 you need the exponential function $e^x$.

## 1. Local search and optimization problems

**Paths are not always required** (S3). In many applications only the final state matters: integrated-circuit design, factory-floor layout, job-shop scheduling.

**Local search algorithms** (S4) move from a start state to neighbouring states, **without tracking paths or the set of reached states**. They are **not systematic** — they might never explore the part of the space that contains a solution — but they have two key advantages:

- they use **very little memory**;
- they find **reasonable solutions in large or infinite state spaces** where systematic algorithms are unsuitable.

Local search also solves **optimization problems**: find the best state according to an **objective function** (S5). Slide 5 pictures a one-dimensional **state-space landscape**: the horizontal axis is the state, the elevation is the objective value. Maximizing means looking for the highest peak (global maximum); minimizing a cost means looking for the lowest valley (global minimum).

> [!note] Supplementary — maximize value or minimize cost
> The slides switch between both views: hill climbing is written for a VALUE to maximize (S6), while the 8-queens examples minimize $h$ = number of attacking pairs (S7, S9). They are equivalent: maximizing $-h$ is minimizing $h$. "Steepest ascent" for a value is "steepest descent" for a cost.

## 2. Hill climbing

### 2.1 The algorithm

Hill climbing heads in the direction of **steepest ascent** and stops at a **peak** — a state where no neighbour has a higher value (S6):

```text
function HILL-CLIMBING(problem) returns a state that is a local maximum
  current ← problem.INITIAL
  while true do
    neighbor ← a highest-valued successor of current
    if VALUE(neighbor) ≤ VALUE(current) then return current
    current ← neighbor
```

It keeps **only one current state** and, at each iteration, moves to the best neighbour (S6).

### 2.2 Hill climbing for 8-queens

(S7)

- **Complete-state formulation:** all 8 queens on the board, one per column.
- **Successors:** move one queen to another square in its own column, so each state has $8 \times 7 = 56$ successors.
- **Heuristic cost:** $h(n)$ = number of pairs of queens attacking each other (directly or indirectly); the global minimum has $h(n) = 0$.

On slide 7 the current state is $(c_1, \dots, c_8) = (4, 3, 2, 5, 4, 3, 2, 3)$ — $c_i$ is the row of the queen in column $i$ — with $h = 17$. Each square of the board shows the $h$ of the successor obtained by moving that column's queen there. **Eight moves tie for the best value, $h = 12$**; hill climbing picks one of them.

> [!example] Supplementary — counting attacking pairs
> Two queens in columns $i < j$ attack each other when $c_i = c_j$ (same row) or $|c_i - c_j| = j - i$ (same diagonal). For $(4, 3, 2, 5, 4, 3, 2, 3)$: same-row pairs are (1,5), (2,6), (2,8), (6,8), (3,7) — 5 pairs; the remaining 12 come from diagonals, for a total of 17. A program that checks all $\binom{8}{2} = 28$ pairs (Section 6) confirms $h = 17$ and that the best of the 56 successors has $h = 12$, reached by 8 different moves.

### 2.3 Why hill climbing gets stuck

Hill climbing is also called **greedy local search**: it grabs a good neighbour without thinking ahead (S8). It improves a bad state quickly — on 8-queens (about 17 million states, $8^8 = 16{,}777{,}216$) it takes **4 steps on average when it succeeds and 3 when it gets stuck** (S8) — but it can get stuck on (S8–S10):

- **Local maxima** (or minima for a cost): every neighbour is worse. The state $(1, 6, 2, 5, 7, 4, 8, 3)$ has $h = 1$ and every successor has a higher cost, so it is a local minimum (S9).
- **Ridges:** a sequence of local maxima that rises gradually, e.g. a grid of states lying on a ridge rising from left to right; from each local maximum all available actions point downhill (S9).
- **Plateaus:** flat regions where all neighbours have the same value — either a flat local maximum or a **shoulder** from which progress is possible.

Real-world and NP-hard problems typically have an **exponential number** of local maxima (S10).

### 2.4 Overcoming suboptimality

**Sideways moves** (S11): allow moves to a neighbour with the *same* value, so the search can cross a plateau (it does not help on a flat local maximum). The number of consecutive sideways moves must be limited, otherwise the search may wander forever. On 8-queens this raises the fraction of solved instances **from 14% to 94%**, at a cost of roughly **21 steps per success and 64 per failure** (S11).

Three further variants (S12):

| Variant | Idea | When useful |
| --- | --- | --- |
| **Stochastic hill climbing** | choose at random among the uphill moves; the probability may grow with the steepness | converges more slowly but finds better solutions on some landscapes |
| **First-choice hill climbing** | generate successors randomly until one is better than the current state | states with very many (e.g. thousands of) successors |
| **Random-restart hill climbing** | run hill climbing from random initial states until a goal is found | if each run succeeds with probability $p$, the expected number of restarts is $1/p$ |

> [!example] Supplementary — reproducing the 14% and 94%
> The Python code in Section 6 runs steepest-descent hill climbing from 1,000 random 8-queens states (one queen per column, ties broken at random). Without sideways moves it solved 14.1%; with up to 100 consecutive sideways moves it solved 94.4% — matching the slide's 14% and 94%. With $p \approx 0.14$, random restart needs about $1/0.14 \approx 7$ runs on average.

### 2.5 Exercise: Quiz 01 — 4-queens (S13)

The start state has all four queens in the top row. Apply hill climbing with $h$ = number of pairs of queens attacking each other.

> [!example]- Supplementary — a worked answer (expand after trying)
> Number rows 1 (bottom) to 4 (top), so the start is $(4, 4, 4, 4)$ with $h = 6$ (all 6 pairs share a row). Breaking ties by the leftmost column, then the lowest row:
> 1. $(4, 4, 4, 4)$, $h = 6$ → best successor: move queen 2 to row 1 → $(4, 1, 4, 4)$, $h = 3$.
> 2. → move queen 1 to row 3 → $(3, 1, 4, 4)$, $h = 1$.
> 3. → move queen 4 to row 2 → $(3, 1, 4, 2)$, $h = 0$ — a solution.
>
> Exploring every tie-breaking choice, steepest descent from this start always ends in one of the two 4-queens solutions, $(3, 1, 4, 2)$ or $(2, 4, 1, 3)$ (checked by program). Other tie-breaking rules give the same number of steps or a different solution, so state your rule in an exam answer.

> [!question]- Check yourself — hill climbing
> - What does steepest-ascent hill climbing do, and when does it stop? *Move to the best neighbour; stop when no neighbour is better (a peak, which may be only local) (S6).*
> - Plateau vs local maximum? *On a plateau (shoulder) progress is possible further on, so sideways moves help; at a flat local maximum no neighbour is better anywhere nearby (S8–S10).*
> - Why does random-restart hill climbing almost always succeed eventually? *Each restart is an independent try; with success probability p per try, the expected number of tries is 1/p (S11–S12).*

## 3. Simulated annealing

**Idea** (S14): combine hill climbing with a **random walk** to obtain both efficiency and completeness. The name comes from annealing in metallurgy (steel making): a metal is heated and then cooled gradually so it settles into a low-energy structure.

```text
function SIMULATED-ANNEALING(problem, schedule) returns a solution state
  current ← problem.INITIAL
  for t = 1 to ∞ do
    T ← schedule(t)
    if T = 0 then return current
    next ← a randomly selected successor of current
    ΔE ← VALUE(next) – VALUE(current)
    if ΔE > 0 then current ← next
    else current ← next only with probability e^(ΔE/T)
```

(S15) — `schedule` maps time $t$ to a "temperature" $T$.

- An **improving** move ($\Delta E > 0$) is always accepted.
- A **worsening** move ($\Delta E \le 0$) is accepted with probability $e^{\Delta E / T}$, which is smaller when the move is worse (more negative $\Delta E$) and when the temperature is lower.

Slide 16 shows simulated annealing on the traveling salesperson problem.

> [!example] Supplementary — the acceptance probability in numbers
> A move that worsens the value by 2 ($\Delta E = -2$) is accepted with probability $e^{-2/10} \approx 0.819$ at $T = 10$, but only $e^{-2/1} \approx 0.135$ at $T = 1$. Early on (high $T$) the search moves almost freely and can escape local maxima; as $T \to 0$ it behaves like hill climbing. Textbooks add that if $T$ is lowered slowly enough, the global optimum is found with probability approaching 1 (AIMA §4.1.2); the slides do not state this.

## 4. Local beam search

Keeping a single state is an extreme answer to memory limits (S17). **Local beam search** keeps $k$ states:

1. start with $k$ randomly generated states;
2. at each step, generate **all successors of all $k$ states**;
3. if any is a goal, stop; otherwise keep the **$k$ best successors from the complete list** and repeat (S17).

The algorithm quickly abandons unfruitful searches and moves its resources to where the most progress is being made (S18, illustrated with $k = 3$).

- **Difference from random restart** (S19): the $k$ searches are not independent — useful information is passed among the parallel threads, because they compete for the $k$ places.
- **Weakness** (S19): lack of diversity — the $k$ states can cluster in a small region, making the search an expensive hill climbing.
- **Stochastic beam search** (S19) picks the $k$ successors **at random, with probability increasing with their value**, to keep diversity.

> [!note] Supplementary — beam search vs. $k$ random restarts
> With $k$ independent restarts, a run stuck on a poor hill keeps its share of the work. In beam search, if one state produces several excellent successors and another produces only poor ones, the next generation is filled mostly from the first — the search concentrates on promising regions.

> [!question]- Check yourself — annealing and beam search
> - A move worsens the value by ΔE = −2. With the acceptance probability $e^{\Delta E/T}$, what is it at T = 4 and at T = 1? *$e^{-0.5} \approx 0.61$; $e^{-2} \approx 0.14$: bad moves become rarer as T falls (S14–S15).*
> - Is local beam search with k states the same as k random restarts? *No: the k states share one pool of successors, so effort moves to the most promising regions (S17–S19).*

## 5. Evolutionary algorithms

### 5.1 Idea

Evolutionary algorithms are **variants of stochastic beam search** motivated by **natural selection** (S20): a population of individuals (states); the fittest (highest value) individuals produce offspring (successor states) that populate the next generation.

**Genetic algorithm on 8-queens** (S21). Fitness = number of **non-attacking** pairs of queens (maximum $\binom{8}{2} = 28$):

| (a) Initial population | (b) Fitness | Share | (c)–(d) Selection and crossover | (e) After mutation |
| --- | --- | --- | --- | --- |
| 24748552 | 24 | 31% | 327\|52411 × 247\|48552 → 32748552, 24752411 | 32748**1**52, 24752411 |
| 32752411 | 23 | 29% | 32752\|411 × 24415\|124 → 32752124, 24415411 | 32**2**52124, 2441541**7** |
| 24415124 | 20 | 26% | | |
| 32543213 | 11 | 14% | | |

Shares are fitness divided by the total $24 + 23 + 20 + 11 = 78$. In (c), 32752411 is selected twice and 32543213 not at all.

### 5.2 Components

(S22–S27)

- **Representation of an individual** (S22): genetic algorithms use a string over a finite alphabet; genetic programming uses a computer program; evolution strategies use a sequence of real numbers. An 8-queens state can be a digit string `16257483` or a binary string `000 101 001 100 110 011 111 010` (each 3-bit group is a row minus 1).
- **Population size** (S23): start with $k$ randomly generated states.
- **Fitness function** (S23): an objective function rating each state; higher is better.
- **Mixing number $\rho$** (S23): the number of parents that form an offspring. $\rho = 1$ is stochastic beam search; $\rho = 2$ is the most common.
- **Selection** (S24): choose parents, e.g. with probability proportional to fitness — the **roulette-wheel** method. Slide 24's example: five individuals with fitness shares 31%, 5%, 38%, 12%, 14%.
- **Recombination** (S25–S26): choose a random **crossover point**, split both parents and exchange the parts to form two children. Crossover often takes **large steps** in the state space early in the search, when the population is diverse. Slide 26 shows the two 8-queens parents and the first child: columns before the crossover point come from one parent, the rest from the other.
- **Mutation rate** (S27): how often offspring receive random mutations; each bit is flipped with probability equal to the mutation rate.
- **Next generation** (S27): only the new offspring, or also a few top-scoring parents. **Elitism** keeps the best parents, so overall fitness never decreases. **Culling** discards every individual below a threshold, which can speed things up (Baum et al., 1995, cited on the slide).

```text
function GENETIC-ALGORITHM(population, fitness) returns an individual
  repeat
    weights ← WEIGHTED-BY(population, fitness)
    population2 ← empty set
    for i = 1 to SIZE(population) do
      parent1, parent2 ← WEIGHTED-RANDOM-CHOICES(population, weights, 2)
      child ← REPRODUCE(parent1, parent2)
      if (small random probability) then child ← MUTATE(child)
      add child to population2
    population ← population2
  until some individual is fit enough, or enough time has elapsed
  return the best individual in population, according to fitness

function REPRODUCE(parent1, parent2) returns an individual
  n ← LENGTH(parent1)
  c ← random number from 1 to n
  return APPEND(SUBSTRING(parent1, 1, c), SUBSTRING(parent2, c+1, n))
```

(S29)

### 5.3 Evaluation of genetic algorithms

(S30)

- Crossover gives **better random exploration** than local search.
- They rely on **very little domain knowledge**.
- They have **many tunable parameters** (population size, mixing number, selection, crossover, mutation rate, …), and performance is hard to replicate from one problem to another.
- There is a lack of good empirical studies comparing them with simpler methods: they are useful on some (small?) sets of problems, but there is no convincing evidence that GAs are better than **hill climbing with random restarts** in general.

### 5.4 Exercise: Quiz 02 — fitness scores (S28)

4-queens, one queen per column, state = 4 digits giving each queen's row (1–4). $Fit(n)$ = number of non-attacking pairs. Current generation: S1 = 2341, S2 = 2132, S3 = 1232, S4 = 4321. Compute $Fit(n)$ and the selection probabilities.

> [!example]- Supplementary — worked answer (expand after trying)
> There are $\binom{4}{2} = 6$ pairs. Count attacking pairs, then $Fit = 6 - \text{attacking}$:
>
> | State | Attacking pairs (columns) | $Fit$ | $P(\text{selected})$ |
> | --- | --- | --- | --- |
> | S1 = 2341 | (1,2), (1,3), (2,3), (2,4) — all diagonal | 2 | 2/6 ≈ 33.3% |
> | S2 = 2132 | (1,2), (3,4) diagonal; (1,4) same row | 3 | 3/6 = 50.0% |
> | S3 = 1232 | (1,2), (1,3), (2,3), (3,4) diagonal; (2,4) same row | 1 | 1/6 ≈ 16.7% |
> | S4 = 4321 | all 6 pairs — one diagonal | 0 | 0/6 = 0% |
>
> Total fitness $2 + 3 + 1 + 0 = 6$; each probability is $Fit / 6$, so S4 can never be selected. Example check for S1, pair (1,4): rows 2 and 1 differ by 1 but the columns differ by 3, so they do not attack. All values were checked by program.

> [!question]- Check yourself — genetic algorithms
> - Four individuals have fitness 24, 23, 20 and 11. What are their selection probabilities with fitness-proportional selection? *Total 78: about 31%, 29%, 26% and 14% (S22–S29).*
> - For 8 queens, how is GA fitness related to the hill-climbing cost h? *Fitness = number of non-attacking pairs = C(8, 2) − h = 28 − h.*
> - Name the components of a GA. *Population of individuals, fitness function, selection, crossover (recombination), mutation (S22–S29).*

## 6. Supplementary — hill climbing and fitness in Python

```python
import random


def attacking_pairs(state):
    """h(n): pairs of queens attacking each other; state[i] = row of the queen in column i."""
    n = len(state)
    return sum(1 for i in range(n) for j in range(i + 1, n)
               if state[i] == state[j] or abs(state[i] - state[j]) == j - i)


def neighbours(state):
    """Move one queen to another square of its column: n * (n - 1) successors."""
    n = len(state)
    for col in range(n):
        for row in range(1, n + 1):
            if row != state[col]:
                yield state[:col] + (row,) + state[col + 1:]


def hill_climbing(state, max_sideways=0, rng=random):
    """Steepest-descent hill climbing on h (slide 6), optionally with sideways moves (slide 11)."""
    sideways = 0
    while True:
        current = attacking_pairs(state)
        scored = [(attacking_pairs(s), s) for s in neighbours(state)]
        best = min(value for value, _ in scored)
        if best > current or (best == current and sideways >= max_sideways):
            return state, current
        sideways = sideways + 1 if best == current else 0
        state = rng.choice([s for value, s in scored if value == best])  # break ties at random


def fitness(state):
    """Number of non-attacking pairs (slides 21 and 28)."""
    n = len(state)
    return n * (n - 1) // 2 - attacking_pairs(state)


# Slide 7 state: h = 17, best successors have h = 12.
print(attacking_pairs((4, 3, 2, 5, 4, 3, 2, 3)), min(map(attacking_pairs, neighbours((4, 3, 2, 5, 4, 3, 2, 3)))))

# Quiz 02 (slide 28): fitness and selection probabilities.
generation = {"S1": "2341", "S2": "2132", "S3": "1232", "S4": "4321"}
scores = {name: fitness(tuple(map(int, s))) for name, s in generation.items()}
total = sum(scores.values())
print({name: f"{v}/{total}" for name, v in scores.items()})

# Success rate of hill climbing on random 8-queens states (compare slides 8 and 11).
rng = random.Random(0)
for max_sideways in (0, 100):
    solved = sum(hill_climbing(tuple(rng.randint(1, 8) for _ in range(8)), max_sideways, rng)[1] == 0
                 for _ in range(1000))
    print(f"max_sideways={max_sideways}: {solved / 10:.1f}% solved")
# 17 12
# {'S1': '2/6', 'S2': '3/6', 'S3': '1/6', 'S4': '0/6'}
# max_sideways=0: 14.1% solved
# max_sideways=100: 94.4% solved
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **When to use local search**, and what it gives up (completeness, the path) (S3–S5).
> - **Compute h** (attacking pairs) for an n-queens state and its best successor; do a hill-climbing step (S7, quiz S13).
> - **Local maxima, ridges, plateaus**; remedies: sideways moves, stochastic, first-choice, random-restart (S8–S12).
> - **Simulated annealing**: the acceptance rule $e^{\Delta E/T}$, the role of the temperature schedule (S14–S15).
> - **Local beam search vs stochastic beam search** (S17–S19).
> - **Genetic algorithms**: representation, fitness, selection probabilities, crossover point, mutation (S20–S30, quiz S28).
> - Distinguish **fitness (higher is better)** from **cost h (lower is better)**.

## Common misconceptions and important distinctions

- **Local search is not "bad search".** It is the right tool when the path does not matter and the space is huge; it trades completeness for memory and speed.
- **Hill climbing stops at the first peak**, not the highest one. Its result depends on the start state and tie-breaking.
- **Plateau ≠ local maximum.** Sideways moves help on a shoulder (progress is possible further on) but not on a flat local maximum.
- **Simulated annealing accepts bad moves on purpose**, with probability $e^{\Delta E/T}$; good moves are always accepted.
- **Local beam search ≠ $k$ independent restarts.** The $k$ states share one pool of successors, so effort flows to promising regions.
- **Mixing number $\rho = 1$** makes a genetic algorithm a stochastic beam search: without combining parents there is no crossover.
- **Fitness vs. cost.** GA fitness counts *non-attacking* pairs (higher is better); hill-climbing $h$ counts *attacking* pairs (lower is better). For $n$ queens, $Fit = \binom{n}{2} - h$.

## Summary

- Local search keeps one or a few current states, uses little memory and works in huge spaces, but is not systematic; it suits optimization problems where only the final state matters.
- Hill climbing moves to the best neighbour and stops at a peak; it gets stuck at local maxima, ridges and plateaus. Sideways moves, stochastic, first-choice and random-restart variants mitigate this (8-queens: 14% → 94% with sideways moves; random restart needs $1/p$ runs).
- Simulated annealing accepts worsening moves with probability $e^{\Delta E/T}$, with $T$ decreasing over time.
- Local beam search keeps the $k$ best of all successors; stochastic beam search samples them to keep diversity.
- Genetic algorithms add a population, fitness-proportional selection, crossover and mutation; they need little domain knowledge but many parameters, and are not shown to beat random-restart hill climbing in general.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **local search** | keep one or a few current states and move to neighbours |
| **objective function** | the value to maximize (or a cost to minimize) |
| **hill climbing** | always move to the best neighbour; stop at a peak |
| **local maximum** | a state better than all its neighbours but not the best overall |
| **plateau / shoulder / ridge** | flat area / flat area with an uphill exit / narrow rising area hard to follow step by step |
| **random-restart hill climbing** | run hill climbing many times from random starts |
| **simulated annealing** | sometimes accept worse moves, less often as the temperature falls |
| **local beam search** | keep the k best states among all successors |
| **genetic algorithm** | evolve a population with selection, crossover and mutation |
| **fitness** | how good an individual is (higher is better) |

## Review questions

1. Give two advantages and one disadvantage of local search compared with the systematic search of Lecture 1.2.
2. In the complete-state 8-queens formulation, how many successors does a state have, and what is $h$?
3. Compute $h$ for $(4, 3, 2, 5, 4, 3, 2, 3)$ and explain why $(1, 6, 2, 5, 7, 4, 8, 3)$ is a local minimum.
4. Distinguish local maximum, ridge and plateau. Which of them do sideways moves address?
5. If one hill-climbing run succeeds with probability $p = 0.25$, how many runs does random restart need on average?
6. When is first-choice hill climbing preferable to steepest ascent?
7. In simulated annealing, compute the probability of accepting $\Delta E = -3$ at $T = 6$ and at $T = 1$.
8. How does local beam search differ from running $k$ random restarts in parallel? What is stochastic beam search for?
9. Name the components of a genetic algorithm and what the mixing number $\rho$ controls.
10. Perform a crossover of 24748552 and 32752411 at point $c = 4$.
11. Why does crossover take large steps early in the search and smaller steps later?
12. What is the difference between elitism and culling?

> [!question]- Short answers
> 1. Little memory; works in large or infinite spaces. Not systematic: it may miss existing solutions (incomplete), and gives no path.
> 2. $8 \times 7 = 56$; $h$ = number of pairs of queens attacking each other.
> 3. $h = 17$ (5 same-row pairs + 12 diagonal pairs). The second state has $h = 1$ and all 56 successors have $h \ge 2$.
> 4. Local maximum: all neighbours worse. Ridge: a sequence of local maxima rising gradually, hard to climb with single moves. Plateau: flat area (flat local maximum or shoulder). Sideways moves address plateaus (shoulders).
> 5. $1/p = 4$.
> 6. When states have very many successors (thousands), so generating all of them each step is too expensive.
> 7. $e^{-3/6} = e^{-0.5} \approx 0.607$; $e^{-3} \approx 0.050$.
> 8. Beam search keeps the $k$ best among all successors of all states, so information is shared; stochastic beam search samples successors by value to avoid all $k$ states clustering together.
> 9. Representation, population (size $k$), fitness function, mixing number, selection, recombination (crossover), mutation rate, next-generation makeup. $\rho$ is the number of parents of each child.
> 10. 2474\|8552 and 3275\|2411 → 24742411 and 32758552.
> 11. Early on the population is diverse, so the parents differ a lot and the child is far from both; later the population converges and parents are similar.
> 12. Elitism keeps a few top parents in the next generation (fitness never decreases); culling removes all individuals below a threshold.

## References

- Lecture slides: `Lecture1-P3-Local Search (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 4, §4.1 "Local Search and Optimization Problems". The slides' figures, statistics and pseudocode follow this section (observation; not stated on the slides).
- Baum et al. (1995), cited on slide 27 for culling; full reference not given on the slide.

Previous: [[Library/artificial-intelligence/global-search|Lecture 1.2]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
