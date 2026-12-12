---
title: "Lecture 2.1 — Adversarial Search: Minimax and Alpha-Beta Pruning"
note_id: artificial-intelligence-adversarial-search
lang: en
type: article
order: 21
sources:
  - Lecture2-P1-Minimax (local teaching source) (slides 1–51)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 5 (§5.1–5.3, §5.5)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - adversarial-search
  - games
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture2-P1-Minimax (local teaching source)`. **(S12)** = slide 12. Slide 14 (AlphaGo overview) is a figure and is only named.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisites.** [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] (problem formulation, search trees) and [[Library/artificial-intelligence/global-search|Lecture 1.2]] (DFS, evaluation functions, $b$ and $m$).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

In the search problems so far, the agent was alone: the world changed only when the agent acted. In a game such as chess or tic-tac-toe, an **opponent** moves too, and tries to make you lose. The agent cannot plan a fixed path; it must plan a strategy that works whatever the opponent does. This lecture formulates games as search problems, computes the best move with **minimax** (assume the opponent plays perfectly), speeds it up with **alpha-beta pruning** without changing the answer, handles real time limits with **evaluation functions** and cutoffs, and extends the idea to games with dice using **expectimax**. Hand-computing minimax values and alpha-beta prunes on a small tree is a classic exam question.

Part I so far had a single agent. In week 3 the syllabus turns to **adversarial search** — environments with an opponent whose moves we do not control (syllabus §5, outcomes G2.1–G2.2). The lecture covers (S2): two-player zero-sum games, optimal decisions with **minimax**, **alpha-beta pruning**, heuristic (depth-limited) search with **evaluation functions**, and **stochastic games** with **expectimax**. Monte-Carlo tree search follows in Lecture 2.2.

**Learning objectives.** After this lecture you should be able to:

- formulate a game with $S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL and UTILITY;
- compute minimax values on a game tree and give the best moves for MAX and MIN;
- run alpha-beta pruning by hand, tracking $\alpha$ and $\beta$, and identify pruned branches;
- explain move ordering, evaluation functions, cutoff tests, quiescence search and the horizon effect;
- compute expectimax values and explain when pruning is possible in expectimax.

**Roadmap.**

1. Two-player zero-sum games and their formulation (§1).
2. Minimax (§2).
3. Alpha-beta pruning and move ordering (§3).
4. Imperfect real-time decisions: evaluation functions, cutoffs, quiescence, horizon effect (§4).
5. Stochastic games: expectimax (§5).
6. Python code (§6, supplementary).

**Before you start:** [[Library/artificial-intelligence/global-search|Lecture 1.2]] (search trees, DFS). You need expected value (probability-weighted average) for §5.

## 1. Two-player zero-sum games

### 1.1 Games in AI

Game theory views any multiagent environment as a **game**: the impact of each agent on the others is significant, whether they cooperate or compete, so each agent must consider the others' actions and how they affect its own welfare (S4).

The games most studied in AI are (S5):

- **deterministic**, **fully observable** (perfect information);
- **two-player**, **turn-taking**;
- **zero-sum** — what is good for one player is just as bad for the other; there is no "win-win" outcome.

Terminology changes slightly: **action → move**, **state → position** (S5).

The two players are **MAX** and **MIN**; MAX moves first, they alternate until the game is over, and then points are awarded to the winner and penalties to the loser. Both are **rational**, maximizing their own utility (S6). Rock-paper-scissors is zero-sum; Tetris is not (S6).

### 1.2 Game formulation

(S7)

| Element | Meaning |
| --- | --- |
| $S_0$ | initial state — how the game is set up |
| TO-MOVE$(s)$ | the player whose turn it is in state $s$ |
| ACTIONS$(s)$ | the set of legal moves in $s$ |
| RESULT$(s, a)$ | transition model: the state after move $a$ in $s$ |
| IS-TERMINAL$(s)$ | terminal test: true when the game is over (**terminal states**) |
| UTILITY$(s, p)$ | final numeric value for player $p$ in terminal state $s$ — chess: win $+1$, loss $-1$, draw $0$; backgammon: $[0, 192]$ |

$S_0$, ACTIONS and RESULT define the **state-space graph**. The **complete game tree** is a search tree that follows every sequence of moves to a terminal state; it can be infinite if the state space is unbounded or positions may repeat forever (S8).

**Tic-tac-toe** (S9): MAX uses the game tree to pick its move. There are fewer than $9! = 362{,}880$ terminal nodes, with only **5,478 distinct states**.

### 1.3 Famous game programs

| Game | Complexity (as stated on the slides) | Milestone |
| --- | --- | --- |
| Checkers (S10) | about $10^{18}$ nodes — "100k years" at $10^6$ positions/s | **Chinook** (1989–2007): first program to win a world champion title against humans. 1990: won 2 games vs. world champion Tinsley (final 2–4, 33 draws); 1994: 6 draws. Ran on ordinary PCs, alpha-beta search plus a database of **39 trillion endgame positions** |
| Chess (S11–S12) | $b \approx 35$, $d \approx 100$, about $10^{154}$ nodes | **Deep Blue** beat Kasparov (May 11, 1997) in a 6-game match: 1 win for Kasparov, 2 for Deep Blue, 3 draws. 30 IBM RS/6000 processors running alpha-beta; up to 30 billion positions per move, average depth 14 (up to 40 plies); evaluation function with 8,000 features, about 4,000 opening positions, 700,000 grandmaster games |
| Go (S13) | $19 \times 19$ board, $b \approx 361$, average depth $\approx 200$, about $10^{174}$ board configurations | **AlphaGo** (2016) beat 9-dan professional Lee Sedol 4–1, combining machine learning with Monte-Carlo search guided by a deep **value network** and **policy network**, trained on human games and self-play |

Further remarks from the slides: even at 200 million positions/s, Deep Blue would need $10^{100}$ years to evaluate all chess games, while the universe is only about $10^{10}$ years old (S12); today, algorithmic improvements let programs on standard PCs win computer-chess championships, and pruning heuristics reduce the effective branching factor below 3 (S12); in the future the focus is on letting computers **learn** to play rather than being told how (S11).

> [!note] Supplementary — checking the orders of magnitude
> $35^{100} = 10^{100 \log_{10} 35} \approx 10^{154.4}$, matching slide 11. For checkers, $10^{18}$ nodes at $10^6$ per second is $10^{12}$ s, about 32,000 years — the same order of magnitude as the slide's "100k years". The point stands: exhaustive search is hopeless.

## 2. Optimal decisions: the minimax algorithm

### 2.1 Minimax values

Assume both players play **optimally** from any state to the end (S16). The **minimax value** of a state is the utility (for MAX) of being in that state:

$$
\text{MINIMAX}(s) =
\begin{cases}
\text{UTILITY}(s, \text{MAX}) & \text{if IS-TERMINAL}(s) \\
\max_{a \in \text{ACTIONS}(s)} \text{MINIMAX}(\text{RESULT}(s, a)) & \text{if TO-MOVE}(s) = \text{MAX} \\
\min_{a \in \text{ACTIONS}(s)} \text{MINIMAX}(\text{RESULT}(s, a)) & \text{if TO-MOVE}(s) = \text{MIN}
\end{cases}
$$

MAX prefers a move to a state of maximum value; MIN prefers minimum value (S16). The algorithm recurses all the way down to the leaves and **backs up** the values as the recursion unwinds (S18).

**Two-ply example** (S17, S19): MAX at root A; MIN nodes B, C, D; leaves B: 3, 12, 8; C: 2, 4, 6; D: 14, 5, 2. Then $B = 3$, $C = 2$, $D = 2$, and $A = \max(3, 2, 2) = 3$. MAX's best move is $a_1$ (to B); MIN's best reply there is $b_1$ (leaf 3).

```text
function MINIMAX-SEARCH(game, state) returns an action
  player ← game.TO-MOVE(state)
  value, move ← MAX-VALUE(game, state)
  return move

function MAX-VALUE(game, state) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← –∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MIN-VALUE(game, game.RESULT(state, a))
    if v2 > v then
      v, move ← v2, a
  return v, move

function MIN-VALUE(game, state) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← +∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MAX-VALUE(game, game.RESULT(state, a))
    if v2 < v then
      v, move ← v2, a
  return v, move
```

(S20)

**What if MIN does not play optimally?** (S21) MAX still does at least as well as against an optimal player. But the optimal move is not always the best against a suboptimal opponent: if optimal play leads to a draw, MAX might prefer a risky move after which MIN has 10 reasonable-looking replies, 9 losing for MIN and one losing for MAX — if MIN cannot find the right reply, MAX probably wins.

**Evaluation** (S22) — minimax is a complete depth-first exploration of the game tree:

| Criterion | Minimax |
| --- | --- |
| Complete? | Yes, if the tree is finite |
| Optimal? | Yes, against an optimal opponent |
| Time | $O(b^m)$ — infeasible for practical games |
| Space | $O(bm)$ (depth-first) |

### 2.2 Multiplayer games

With more than two players, UTILITY returns a **vector** of utilities, one per player, and each player picks the child that is best in **its own** component (S23). In slide 23's three-player tree (players A, B, C), the leaves are $(1,2,6), (4,2,3), (6,1,2), (7,4,1), (5,1,1), (0,5,2), (7,7,1), (5,4,5)$:

- C (third component) chooses $(1,2,6)$, $(6,1,2)$, $(0,5,2)$, $(5,4,5)$;
- B (second component) chooses $(1,2,6)$ and $(0,5,2)$;
- A (first component) chooses $(1,2,6)$ — the best move at the root is to the left.

Multiplayer games usually involve **alliances** that are made and broken: if A and B are weak and C is strong, A and B may ally against C; once C is weak, A or B may break the agreement (S24). If the game is not zero-sum, collaboration can occur even with two players (S24).

### 2.3 Exercise: Quiz 01 — minimax (S25)

The tree alternates MAX (root), MIN, MAX, MIN, then 27 leaves. Grouped by their MIN parent (level 4), from left to right:

| Level-2 MIN | Level-3 MAX | Level-4 MIN nodes (leaves) |
| --- | --- | --- |
| left | M1 | (4, 3, 5), (2, 1) |
| left | M2 | (4, 2, 3) |
| left | M3 | (5, 4), (7), (3, 2) |
| right | M4 | (1, 4, 0) |
| right | M5 | (5, 3), (0) |
| right | M6 | (2, 7, 4), (3, 6), (5, 3, 1) |

Compute all minimax values. Which node should MAX and MIN choose?

> [!example]- Supplementary — worked answer (expand after trying)
> - Level-4 MIN: M1 → 3, 1; M2 → 2; M3 → 4, 7, 2; M4 → 0; M5 → 3, 0; M6 → 2, 3, 1.
> - Level-3 MAX: M1 = 3, M2 = 2, M3 = 7, M4 = 0, M5 = 3, M6 = 3.
> - Level-2 MIN: left = $\min(3, 2, 7) = 2$; right = $\min(0, 3, 3) = 0$.
> - Root MAX = $\max(2, 0) = $ **2**.
>
> MAX chooses the **left** MIN node; MIN there chooses **M2** (value 2), whose only reply leads to the MIN node with leaves 4, 2, 3, where MIN picks the leaf **2**. Checked with the Python code in Section 6.

> [!question]- Check yourself — minimax
> - Name the six components of a game formulation. *$S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL, UTILITY (S7–S9).*
> - A MAX root has three MIN children with leaves (3, 12, 8), (2, 4, 6) and (14, 5, 2). What is the minimax value, and which move does MAX choose? *MIN values 3, 2, 2; root value 3; MAX chooses the first move (S16–S22).*
> - What are minimax's time and space complexities? *$O(b^m)$ time, $O(bm)$ space (depth-first).*

## 3. Alpha-beta pruning

### 3.1 Idea

Alpha-beta pruning cuts branches of the game tree that **cannot possibly influence the final decision**; in the worst case it is as good as minimax (S26). If a player, planning to move to node $n$, already has a better choice at the same level (node $m'$) or anywhere higher up the path (node $m$), it will never move to $n$, so $n$'s remaining subtree need not be explored (S26).

Two bounds travel down the path (S27):

- $\alpha$ = the value of the best (highest) choice found so far **for MAX** at any choice point along the path;
- $\beta$ = the value of the best (lowest) choice found so far **for MIN** along the path.

Pruning happens at a node when its value becomes worse than the current $\alpha$ (for MAX) or $\beta$ (for MIN) (S27).

**Example** (S28–S29), on the two-ply tree of Section 2.1: after B = 3, the first leaf of C is 2, so $C \le 2 < 3$ and C's other two leaves $x$, $y$ are pruned:

$$
\text{MINIMAX}(root) = \max(\min(3, 12, 8), \min(2, x, y), \min(14, 5, 2)) = \max(3, z, 2) = 3, \quad z = \min(2, x, y) \le 2
$$

The root value is 3 regardless of $x$ and $y$.

```text
function ALPHA-BETA-SEARCH(game, state) returns an action
  player ← game.TO-MOVE(state)
  value, move ← MAX-VALUE(game, state, –∞, +∞)
  return move

function MAX-VALUE(game, state, α, β) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← –∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MIN-VALUE(game, game.RESULT(state, a), α, β)
    if v2 > v then
      v, move ← v2, a
      α ← MAX(α, v)
    if v ≥ β then return v, move
  return v, move

function MIN-VALUE(game, state, α, β) returns a (utility, move) pair
  if game.IS-TERMINAL(state) then return game.UTILITY(state, player), null
  v ← +∞
  for each a in game.ACTIONS(state) do
    v2, a2 ← MAX-VALUE(game, game.RESULT(state, a), α, β)
    if v2 < v then
      v, move ← v2, a
      β ← MIN(β, v)
    if v ≤ α then return v, move
  return v, move
```

(S30)

> [!tip] Supplementary — how to run alpha-beta by hand
> 1. Go depth-first, left to right, passing $(\alpha, \beta)$ down; start with $(-\infty, +\infty)$.
> 2. At a MAX node, raise $\alpha$ whenever a child returns more; at a MIN node, lower $\beta$.
> 3. As soon as $\alpha \ge \beta$ at a node, skip its remaining children (a MAX node returns when $v \ge \beta$, a MIN node when $v \le \alpha$).
> 4. A pruned node's returned value is only a bound, but the root value is always exact.

### 3.2 Move ordering

Pruning depends on the order in which successors are examined; it pays to examine likely-best successors first — e.g. the successors of node D in the example (S31): if 2 came first, D's other leaves would be pruned too.

- With **perfect ordering**, alpha-beta examines $O(b^{m/2})$ nodes — effective branching factor $\sqrt{b}$ — so it can search **about twice as deep** as minimax in the same time (S31).
- With **random ordering**, about $O(b^{3m/4})$ for moderate $b$ (S31).
- Perfect ordering is impossible, but **dynamic ordering** comes close (S32): try first the moves found best in the past; the **killer move heuristic** (run IDS 1 ply deep, record the best path, then search 1 ply deeper); a **transposition table** caches the values of states reached by different move orders (transpositions) so they are not re-evaluated.

### 3.3 Exercise: Quiz 02 — alpha-beta (S33)

Same tree as Quiz 01. Run alpha-beta from left to right; which leaves are never evaluated?

> [!example]- Supplementary — worked answer (expand after trying)
> 1. M1: first MIN (4, 3, 5) = 3, so $\alpha = 3$ at M1. Second MIN: leaf 2 ≤ $\alpha$ → **prune leaf 1**. M1 = 3; the left MIN now has $\beta = 3$.
> 2. M2: its MIN (4, 2, 3) = 2. M2 = 2 < 3, so the left MIN has $\beta = 2$.
> 3. M3: first MIN (5, 4) = 4 ≥ $\beta = 2$ → **prune the rest of M3** (leaves 7, 3, 2). Left MIN = 2; the root has $\alpha = 2$.
> 4. Right MIN, M4: its MIN sees leaf 1 ≤ $\alpha = 2$ → **prune leaves 4, 0**; M4 = 1, so the right MIN is ≤ 1 ≤ $\alpha$ → **prune M5 and M6 entirely**.
>
> Root value **2**, same decision as minimax. Only 10 of the 27 leaves are evaluated: 4, 3, 5, 2, 4, 2, 3, 5, 4, 1 (checked by program).

> [!question]- Check yourself — alpha-beta
> - In the same tree, which leaves does alpha-beta prune? *After the first MIN node, α = 3. In the second MIN node the first leaf is 2 ≤ α, so leaves 4 and 6 are pruned; the third MIN node must look at all its leaves (14, 5, 2) (S26–S30).*
> - Does alpha-beta ever change the root's value? *No; it only saves work (S26).*
> - What is the best-case time with perfect move ordering? *$O(b^{m/2})$, which roughly doubles the searchable depth (S31–S32).*

## 4. Imperfect real-time decisions

### 4.1 Cutting off search with an evaluation function

Minimax and alpha-beta search to terminal states, which is impractical when moves must be made within minutes (S35). Instead, **cut off** the search at a depth limit and apply an **evaluation function** that estimates the desirability of a position (S35).

A good evaluation function (S36):

- orders **terminal** states like the true utility does — wins above draws above losses;
- is **fast** to compute;
- for nonterminal states, is strongly **correlated with the actual chance of winning**.

For chess it is typically a **weighted linear sum of features** (S37):

$$
\text{Eval}(s) = w_1 f_1(s) + w_2 f_2(s) + \cdots + w_n f_n(s), \qquad \text{e.g. } \text{Eval}(s) = 9q + 5r + 3b + 3n + p
$$

where $f_i$ counts each kind of piece (queens, rooks, bishops, knights, pawns) and $w_i$ are their values. This assumes each feature contributes **independently** of the others — e.g. valuing a bishop at 3 ignores that bishops are stronger in the endgame — which motivates **nonlinear** combinations (S37).

**Heuristic minimax** (S38) is minimax with two changes: IS-TERMINAL is replaced by **IS-CUTOFF**, and UTILITY by **EVAL**:

```text
if IS-CUTOFF(state, depth) then return EVAL(state)
```

How deep can we go? If we can afford $b^m = 10^6$ nodes per move and $b = 35$, then $m = 4$ — and a 4-ply lookahead is a hopeless chess player. Roughly: 4-ply ≈ human novice, 8-ply ≈ typical PC or human master, 12-ply ≈ Deep Blue or Kasparov (S38).

> [!example] Supplementary — evaluating a position
> White has queen, 2 rooks, 1 bishop, 2 knights, 6 pawns; Black has queen, 1 rook, 2 bishops, 2 knights, 7 pawns. Material: White $9 + 10 + 3 + 6 + 6 = 34$, Black $9 + 5 + 6 + 6 + 7 = 33$, so Eval $= 34 - 33 = +1$ from White's view — a small advantage, regardless of position. Quiescence (below) asks whether that number can be trusted.

### 4.2 Better cutoff tests

- **Quiescence search** (S39–S40): cut off only at **quiescent** positions, which are unlikely to swing wildly in value soon; nonquiescent positions (e.g. where a favorable capture is available) are expanded further. Slide 40: two chess positions that differ only in one rook — in (a) Black is ahead by a knight and two pawns and should win; in (b) White captures the queen and should win. A material-only evaluation at the cutoff would score both the same.
- **Horizon effect** (S41): the program faces an unavoidable serious loss and pushes it beyond its search horizon with delaying tactics — slide 41: the black bishop is doomed, but Black can delay by checking the white king with pawns, forcing captures, so the loss disappears from the searched depth.
- **Singular extensions** (S42): a move "clearly better" than all others may be searched deeper; only a few such extensions are allowed.
- **Forward pruning** (S42): prune moves without full search — **beam search** keeps only the $n$ best moves (as most humans consider only a few moves); **PROBCUT** (probabilistic cut, Buro 1995).
- **Search vs. lookup** (S42): use table lookup instead of search for openings and endgames.

## 5. Stochastic games: expectimax

### 5.1 Chance nodes

Outcomes may be controlled by **chance**, not by an adversary (S44): explicit randomness (rolling dice), unpredictable opponents (ghosts that respond randomly), or actions that fail (a robot's wheels slip).

**Expectimax search** (S45) computes values for the **average case** rather than the worst case:

- MAX nodes as in minimax;
- **chance nodes** are like MIN nodes, but the outcome is uncertain: their value is the **expected utility** — the probability-weighted average of the children.

```text
def value(state):
    if the state is a terminal state: return the state's utility
    if the next agent is MAX: return max-value(state)
    if the next agent is EXP: return exp-value(state)

def max-value(state):
    initialize v = -∞
    for each successor of state:
        v = max(v, value(successor))
    return v

def exp-value(state):
    initialize v = 0
    for each successor of state:
        p = probability(successor)
        v += p * value(successor)
    return v
```

(S48)

**Magnitudes matter** (S46). For minimax only the **order** of terminal values matters — any monotonic transformation (better states keep higher values) gives the same decision. For expectimax, **magnitudes must be meaningful** (slide 46's example: a single scoop for sure vs. a double scoop that might fall).

> [!example] Supplementary — a monotonic transformation that changes the expectimax decision
> Option A gives 20 for sure; option B gives 0 or 40 with probability 1/2 each. Expectimax values: A = 20, B = $0.5 \cdot 0 + 0.5 \cdot 40 = 20$ — a tie. Square all utilities (monotonic for nonnegative values): A = 400, B = $0.5 \cdot 0 + 0.5 \cdot 1600 = 800$, so B now wins. A minimax player (taking the worst case) prefers A both before and after squaring.

### 5.2 Exercise: Quiz 03 — expectimax (S47)

The MAX root has three chance nodes, each with outcome probabilities 1/2, 1/4, 1/4: leaves (3, 12, 9), (2, 4, 6), (15, 6, 0).

> [!example]- Supplementary — worked answer (expand after trying)
> - Chance 1: $\tfrac12 \cdot 3 + \tfrac14 \cdot 12 + \tfrac14 \cdot 9 = 1.5 + 3 + 2.25 = 6.75$.
> - Chance 2: $\tfrac12 \cdot 2 + \tfrac14 \cdot 4 + \tfrac14 \cdot 6 = 1 + 1 + 1.5 = 3.5$.
> - Chance 3: $\tfrac12 \cdot 15 + \tfrac14 \cdot 6 + \tfrac14 \cdot 0 = 7.5 + 1.5 + 0 = 9$.
> - Root: $\max(6.75, 3.5, 9) = $ **9** — MAX picks the third action (whose minimax value, the worst case 0, would have been the lowest).

### 5.3 Pruning in expectimax

Can expectimax prune? (S49) Only if the values are known to lie in a **fixed range** (S50). Without bounds, any unseen child could have an arbitrarily large value and change the average.

Slide 50's tree: MAX root A; two chance nodes B (each child with probability 1/2); MIN nodes C; leaves in the range 0–9: left B → C(6, 5), C(7, 9); right B → C(4, 1), C(8).

> [!example]- Supplementary — pruning the slide-50 tree
> 1. Left B: C(6, 5) = 5, C(7, 9) = 7, so B = $\tfrac12 \cdot 5 + \tfrac12 \cdot 7 = 6$. A ≥ 6.
> 2. Right B, first C: leaf 4 gives C ≤ 4, so B ≤ $\tfrac12 \cdot 4 + \tfrac12 \cdot 9 = 6.5$ — not yet below 6, continue. Leaf 1 gives C = 1, so B ≤ $\tfrac12 \cdot 1 + \tfrac12 \cdot 9 = 5 < 6$.
> 3. The right B can no longer beat 6, so its second C (leaf 8) is **pruned**. A = 6. (Without pruning, the right B = $\tfrac12 \cdot 1 + \tfrac12 \cdot 8 = 4.5$, confirming the choice.)

**Depth-limited expectimax** (S51): as with minimax, cut off the search and use an evaluation function; the values at the cutoff (e.g. 400, 300) are **estimates** of the true expectimax values (e.g. 492, 362), which would require a lot of work to compute. Slide 51 illustrates this with Pac-Man and two ghosts as chance layers.

> [!question]- Check yourself — real-time and chance
> - What is the horizon effect, and what does quiescence search do? *A cutoff can hide an unavoidable loss just beyond the search depth; quiescence search keeps expanding "noisy" positions (e.g. pending captures) until they are quiet (S39–S42).*
> - A chance node has outcomes 10 and −2, each with probability 0.5. What is its expectimax value? *0.5 × 10 + 0.5 × (−2) = 4 (S44–S48).*
> - Why does expectimax need meaningful magnitudes while minimax needs only the order? *Expectations average the values, so rescaling them non-linearly can change the decision; min and max only compare (S49–S51).*

## 6. Supplementary — minimax, alpha-beta and expectimax in Python

```python
import math

# A game tree is a number (terminal utility for MAX) or a list of subtrees.
# Levels alternate MAX, MIN, MAX, ... starting with MAX at the root.


def minimax(node, is_max=True):
    """MINIMAX value (slide 20)."""
    if not isinstance(node, list):
        return node
    values = [minimax(child, not is_max) for child in node]
    return max(values) if is_max else min(values)


def alpha_beta(node, is_max=True, alpha=-math.inf, beta=math.inf, seen=None):
    """ALPHA-BETA (slide 30); `seen` collects the leaves that are actually evaluated."""
    if not isinstance(node, list):
        seen.append(node)
        return node
    v = -math.inf if is_max else math.inf
    for child in node:
        v2 = alpha_beta(child, not is_max, alpha, beta, seen)
        if is_max:
            v = max(v, v2)
            alpha = max(alpha, v)
            if v >= beta:
                return v
        else:
            v = min(v, v2)
            beta = min(beta, v)
            if v <= alpha:
                return v
    return v


def expectimax(node):
    """MAX node = list of chance nodes; chance node = list of (probability, value) pairs (slide 48)."""
    return max(sum(p * v for p, v in chance) for chance in node)


# Slide 19: MAX root with MIN children B, C, D.
two_ply = [[3, 12, 8], [2, 4, 6], [14, 5, 2]]
seen = []
print("slide 19:", minimax(two_ply), [minimax(c, False) for c in two_ply],
      "| alpha-beta value:", alpha_beta(two_ply, seen=seen), "evaluated leaves:", seen)

# Quizzes 01 and 02 (slides 25 and 33): MAX - MIN - MAX - MIN - leaves.
quiz = [
    [[[4, 3, 5], [2, 1]], [[4, 2, 3]], [[5, 4], [7], [3, 2]]],
    [[[1, 4, 0]], [[5, 3], [0]], [[2, 7, 4], [3, 6], [5, 3, 1]]],
]
print("quiz root:", minimax(quiz))
print("MIN level:", [minimax(m, False) for m in quiz])
print("MAX level:", [[minimax(x, True) for x in m] for m in quiz])
print("MIN level 4:", [[[minimax(n, False) for n in x] for x in m] for m in quiz])
seen = []
print("alpha-beta value:", alpha_beta(quiz, seen=seen), "| evaluated", len(seen), "of 27 leaves:", seen)

# Quiz 03 (slide 47): expectimax.
quiz3 = [[(1/2, 3), (1/4, 12), (1/4, 9)], [(1/2, 2), (1/4, 4), (1/4, 6)], [(1/2, 15), (1/4, 6), (1/4, 0)]]
print("expectimax:", [sum(p * v for p, v in c) for c in quiz3], "root:", expectimax(quiz3))
# slide 19: 3 [3, 2, 2] | alpha-beta value: 3 evaluated leaves: [3, 12, 8, 2, 14, 5, 2]
# quiz root: 2
# MIN level: [2, 0]
# MAX level: [[3, 2, 7], [0, 3, 3]]
# MIN level 4: [[[3, 1], [2], [4, 7, 2]], [[0], [3, 0], [2, 3, 1]]]
# alpha-beta value: 2 | evaluated 10 of 27 leaves: [4, 3, 5, 2, 4, 2, 3, 5, 4, 1]
# expectimax: [6.75, 3.5, 9.0] root: 9.0
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Formulate a game** with the six components; zero-sum and perfect information (S7–S9).
> - **Compute minimax values** on a tree and state the best move (S16–S22, quiz S25).
> - **Run alpha-beta by hand**: track α and β, mark the pruned branches, give the root value (S26–S30, quiz S33).
> - **Move ordering** and its effect on complexity: $O(b^m)$ worst, $O(b^{m/2})$ best (S31–S32).
> - **Evaluation functions** (weighted feature sums), **cutoff tests**, **quiescence search**, **horizon effect** (S35–S42).
> - **Expectimax** values with chance nodes; when pruning is possible (bounded values) (S44–S51, quiz S47).
> - **Minimax vs expectimax**: worst case vs average case.

## Common misconceptions and important distinctions

- **Minimax values are from MAX's viewpoint** at every node, including MIN nodes.
- **Alpha-beta never changes the result**, only the work: the root value and decision equal minimax's. Values returned by pruned nodes are bounds, not exact.
- **$\alpha$ belongs to MAX, $\beta$ to MIN.** Pruning at a MAX node happens when $v \ge \beta$; at a MIN node when $v \le \alpha$.
- **Move ordering matters only for speed**: best case $O(b^{m/2})$, worst case $O(b^m)$.
- **Evaluation ≠ utility.** Eval estimates the chance of winning at nonterminal states; it must agree with utility on terminal states.
- **Minimax is worst-case, expectimax average-case.** Use expectimax only when the opponent really is random; against an adversary it can be exploited.
- **Expectimax needs meaningful magnitudes and bounded values to prune**; minimax only needs the order.

## Summary

- A game is a search problem with $S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL and UTILITY; two-player zero-sum games are solved by assuming both sides play optimally.
- Minimax backs up max/min values; it is complete and optimal but takes $O(b^m)$ time and $O(bm)$ space.
- Alpha-beta prunes branches that cannot affect the decision, reaching $O(b^{m/2})$ with perfect ordering; killer moves and transposition tables approach that in practice.
- Real games cut off search and use evaluation functions (weighted feature sums), refined by quiescence search, singular extensions, forward pruning and opening/endgame tables; the horizon effect is a known failure mode.
- With chance, expectimax replaces MIN by expectation; magnitudes matter, and pruning needs bounded values.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **zero-sum game** | one player's gain is the other's loss |
| **MAX / MIN** | the player who maximizes / minimizes the utility |
| **utility** | the final score of a terminal state, from MAX's point of view |
| **minimax value** | the utility reached if both players play optimally |
| **alpha (α) / beta (β)** | best value found so far for MAX / for MIN along the path |
| **pruning** | skipping branches that cannot change the decision |
| **evaluation function** | an estimate of a non-terminal position's value |
| **cutoff test** | decides when to stop searching and evaluate |
| **quiescence search** | keep searching unstable positions until they are quiet |
| **horizon effect** | a bad event pushed just beyond the search depth goes unseen |
| **expectimax** | minimax with chance nodes that average over outcomes |

## Review questions

1. Give the six elements of a game formulation and their values for tic-tac-toe in words.
2. What do "zero-sum" and "perfect information" mean? Give one game that is not zero-sum.
3. Compute the minimax values of the slide-19 tree and the best moves.
4. Why might MAX prefer a non-minimax move against a suboptimal opponent?
5. In a three-player game, what does each player maximize?
6. Define $\alpha$ and $\beta$. When does a MAX node stop examining children?
7. On the slide-19 tree, which leaves does alpha-beta skip? What if D's children were ordered (2, 5, 14)?
8. What is the complexity of alpha-beta with perfect and with random ordering? What does "searches twice as deep" mean?
9. Write a material evaluation function for chess and give one weakness.
10. What is a quiescent position? What is the horizon effect?
11. Compute the expectimax value of a chance node with outcomes 10 (p = 0.2), 0 (p = 0.5) and 6 (p = 0.3).
12. Why can minimax prune without knowing value bounds, while expectimax cannot?

> [!question]- Short answers
> 1. $S_0$ = empty board; TO-MOVE alternates X/O; ACTIONS = empty squares; RESULT = board with the mark added; IS-TERMINAL = three in a row or full board; UTILITY = +1 / 0 / −1 for MAX.
> 2. Zero-sum: one player's gain is the other's loss. Perfect information: fully observable. Tetris is not zero-sum.
> 3. B = 3, C = 2, D = 2, root 3; MAX plays $a_1$, MIN replies $b_1$.
> 4. A risky move can win if the opponent is likely to miss the single refutation, whereas the minimax move only guarantees a draw.
> 5. Its own component of the utility vector.
> 6. $\alpha$: best value for MAX on the path; $\beta$: best for MIN. A MAX node stops when its value $v \ge \beta$.
> 7. C's last two leaves (4 and 6). With D ordered (2, 5, 14), after leaf 2 we know D ≤ 2 < 3, so 5 and 14 are pruned too.
> 8. $O(b^{m/2})$ and about $O(b^{3m/4})$. In the time minimax needs for depth $m$, alpha-beta with perfect ordering reaches about depth $2m$.
> 9. $9q + 5r + 3b + 3n + p$ (own minus opponent's). It ignores position, piece interactions and game phase.
> 10. A position unlikely to change value wildly soon (no pending captures). The horizon effect: delaying moves push an unavoidable loss beyond the search depth.
> 11. $0.2 \cdot 10 + 0.5 \cdot 0 + 0.3 \cdot 6 = 3.8$.
> 12. Minimax pruning uses only comparisons with values already found; an expectation can be changed by any unseen child unless its value is bounded.

## References

- Lecture slides: `Lecture2-P1-Minimax (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 5, "Adversarial Search and Games". Slides 7–9, 17–31 and 35–42 follow this chapter (observation; not stated on the slides). Slides 44–51 credit figures to a "CSE 473" course.
- Buro (1995), PROBCUT, cited on slide 42; full reference not given on the slide.

Previous: [[Library/artificial-intelligence/heuristic-functions|Lecture 1.4]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
