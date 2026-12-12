---
title: Lecture 2.2 — Monte Carlo Tree Search
note_id: artificial-intelligence-monte-carlo-tree-search
lang: en
type: article
order: 22
sources:
  - Lecture2-P2-MCTS (local teaching source) (slides 1–40)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 5 (§5.4); Browne et al. (2012), listed on slide 40"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - adversarial-search
  - games
  - mcts
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture2-P2-MCTS (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, checks, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner. **Note:** the slides' worked example (iterations 4–5) contains arithmetic that does not follow its own UCB1 definition; see Section 3.3.
> **Prerequisite.** [[Library/artificial-intelligence/adversarial-search|Lecture 2.1]]: game trees, minimax, expectimax, evaluation functions.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Minimax with alpha-beta ([[Library/artificial-intelligence/adversarial-search|Lecture 2.1]]) needs a good evaluation function and a modest branching factor. Go has about 250 moves per position and no simple way to score a position, so minimax fails. **Monte Carlo tree search (MCTS)** takes a different route: instead of examining every move to a fixed depth, it plays many quick **random games** (playouts) from promising positions and keeps statistics of how often each move led to a win. A formula called **UCB1 / UCT** decides which move to explore next, balancing moves that look good (exploitation) against moves tried too rarely (exploration). MCTS was the core of AlphaGo. Exams ask you to run a few MCTS iterations by hand and compute UCB1 values.

Monte-Carlo tree search (MCTS) completes the adversarial-search part of the syllabus (§5, week 3). Minimax needs the whole game tree or a good evaluation function; MCTS instead **estimates** the value of moves from **random simulations** and grows the tree only where it looks promising. Contents (S2): an introduction to MCTS, a complete walkthrough with an example, and a deeper look at its components.

**Learning objectives.** After this lecture you should be able to:

- explain the limitations of minimax that motivate MCTS;
- describe the four steps of an MCTS iteration — selection, expansion, simulation, backpropagation — and the tree and default policies;
- compute UCB1/UCT values and explain the exploration–exploitation trade-off;
- run a few MCTS iterations by hand, updating $t$ (total reward) and $n$ (visits);
- name the criteria for choosing the final move (max, robust, max-robust, secure child).

**Roadmap.**

1. Why MCTS: limitations of minimax (§1).
2. The MCTS algorithm: selection, expansion, simulation, backpropagation; choosing the final move; UCT (§2).
3. A complete walkthrough with UCB1, iterations 1–5, and exercises (§3).
4. Strengths and weaknesses (§4).
5. Python code (§5, supplementary).

**Before you start:** [[Library/artificial-intelligence/adversarial-search|Lecture 2.1]] (game trees, minimax). You need logarithms and square roots.

## 1. Why Monte Carlo tree search

### 1.1 Game trees and search strategies

A **game tree** represents the hierarchy of moves in a game: each node is a state, and a move is a transition from a node to a successor (S3). Many AI problems are search problems solved by finding the best plan, model or function: best-first search for single-player games, minimax for two-player adversarial games (S4).

### 1.2 Limitations of minimax

(S5)

- Minimax explores **all** nodes, which is infeasible for complex games in a finite amount of time.
- It does not handle **imperfect-information** or **stochastic** games; expectimax generalizes it to stochastic games, but pruning becomes harder because of chance nodes.

## 2. The MCTS algorithm

### 2.1 Idea

MCTS is a **heuristic search** method that combines the **precision of tree search** with the **generality of random sampling** (S7). It finds good decisions by taking random samples in the decision space and using them to grow a search tree (S7).

- The tree is built **incrementally and asymmetrically** (S7), guided by the results of previous exploration (S8).
- It grows toward **more promising moves**; the longer it grows, the more accurate the estimates become (S8).
- Values of moves are estimated by **random simulation**, and the policy is gradually adjusted toward a best-first strategy (S8).

### 2.2 The four steps of an iteration

MCTS repeats iterations until a **computational budget** (time, memory or number of iterations) is used up (S9). Each tree node is a state; each link is an action; each node stores **at least a reward value and a visit count** (S9).

```mermaid
flowchart LR
  A["1. Selection<br/>tree policy from the root"] --> B["2. Expansion<br/>add a child node"]
  B --> C["3. Simulation<br/>default policy to a terminal state"]
  C --> D["4. Backpropagation<br/>update statistics on the path"]
  D --> A
```

1. **Selection** (S10): starting at the root $t_0$, recursively apply a **child-selection (tree) policy** until reaching the most urgent **expandable** node $t_n$.
2. **Expansion** (S11): add one (or more) children: an unvisited action $a$ from state $s$ is chosen and a new leaf $t_l$ (state $s'$) is added.
3. **Simulation** (S12): run a simulated play from the new node with the **default policy** to obtain a reward $\Delta$ — a discrete win/draw/loss, a continuous reward, or a **vector** of rewards, one per agent, in multiagent domains.
4. **Backpropagation** (S13): back $\Delta$ up through the selected nodes: each node's visit count is incremented and its average reward ($Q$-value) updated.

The search stops when the budget is reached or it is interrupted (S13).

**Two policies** (S14):

- **Tree policy** — select or create a leaf in the tree (selection and expansion);
- **Default policy** — play out the domain from a non-terminal state to produce a value estimate (simulation).

The general algorithm (S14):

```text
function MCTSSEARCH(s0)
  create root node v0 with state s0
  while within computational budget do
    vl ← TREEPOLICY(v0)
    Δ ← DEFAULTPOLICY(s(vl))
    BACKUP(vl, Δ)
  return a(BESTCHILD(v0))
```

`a(BESTCHILD(v0))` is the action leading to the best child of the root (S14).

### 2.3 Choosing the final move

When the search stops, an action of the root is chosen by one of these rules (S15):

| Rule | Choose the root child with … |
| --- | --- |
| **Max child** | the highest reward |
| **Robust child** | the most visits |
| **Max-robust child** | both the highest visit count and the highest reward; if none exists, keep searching until an acceptable visit count is reached |
| **Secure child** | the maximum lower confidence bound |

Applications (S16): real-time and nondeterministic games, physics simulations, the bus regulation problem, the traveling salesperson problem.

### 2.4 Simulation (playout)

A **simulation** or **playout** is a sequence of moves from the current node to a terminal node; it approximates the node's value by playing a (somewhat) random game from it (S17).

- The **rollout policy** takes a state $s_i$ and produces the next action $a_i$. By default it is **uniformly random**; in practice it is designed to be **fast** so that many simulations can be played (S18).
- A simulation always produces an evaluation: win, loss or draw in games, but any value is a legitimate result (S18).

**AlphaGo and AlphaZero** (S19). AlphaGo evaluates a leaf $S_L$ as

$$
V(S_L) = (1 - \alpha)\, v_0(S_L) + \alpha\, z_L
$$

where $z_L$ is the result of a fast rollout (policy: a shallow softmax network with hand-crafted features) and $v_0$ is a **value network** — a 13-layer CNN trained on 30 million distinct positions from self-play. AlphaZero drops rollouts: a 19-layer residual CNN rates the node directly, $V(S_L) = f_0(S_L)$, outputting both a position evaluation and a move-probability vector (S19).

### 2.5 Expansion and backpropagation

- A node is **visited** if a playout has started in it (it has been evaluated at least once); it is **fully expanded** if all its children are visited (S20).
- **Backpropagation** carries simulation results up to the root; a node's statistics reflect the simulations started in all its descendants (S21).

Statistics of a node $v$ (S22):

| Statistic | Meaning |
| --- | --- |
| $Q(v)$ | total simulation reward — in the simplest form, the sum of the results of simulations that passed through $v$ |
| $N(v)$ | total number of visits — how many times $v$ has been on a backpropagation path |

$Q(v)$ indicates how **promising** the node is, $N(v)$ how **intensively it has been explored** (S22).

### 2.6 Exploration vs. exploitation: UCT

Nodes with high reward are good candidates to follow (**exploitation**), but rarely visited nodes may be interesting too because they are not well explored (**exploration**) (S23). **Upper Confidence Bound for Trees (UCT)** chooses the next child $v_i$ of a visited node $v$ by (S24):

$$
\text{UCT}(v_i, v) = \frac{Q(v_i)}{N(v_i)} + C \sqrt{\frac{\ln N(v)}{N(v_i)}}
$$

- The first term (average reward) is **exploitation**; the second is **exploration**, larger for children visited rarely relative to their parent.
- $C$ is a tunable bias parameter; $C = 1/\sqrt{2}$ for rewards in $[0, 1]$ (S24).
- The exploration term gives every child a nonzero chance of being selected (S24).

The UCT algorithm (S25) refines the general algorithm:

```text
function UCTSEARCH(s0)
  create root node v0 with state s0
  while within computational budget do
    vl ← TREEPOLICY(v0)
    Δ ← DEFAULTPOLICY(s(vl))
    BACKUP(vl, Δ)
  return a(BESTCHILD(v0, 0))

function TREEPOLICY(v)
  while v is nonterminal do
    if v not fully expanded then
      return EXPAND(v)
    else
      v ← BESTCHILD(v, Cp)
  return v

function EXPAND(v)
  choose a ∈ untried actions from A(s(v))
  add a new child v′ to v with s(v′) = f(s(v), a) and a(v′) = a
  return v′

function BESTCHILD(v, c)
  return argmax over children v′ of v of  Q(v′)/N(v′) + c·sqrt(2 ln N(v) / N(v′))

function DEFAULTPOLICY(s)
  while s is non-terminal do
    choose a ∈ A(s) uniformly at random
    s ← f(s, a)
  return reward for state s

function BACKUP(v, Δ)
  while v is not null do
    N(v) ← N(v) + 1
    Q(v) ← Q(v) + Δ(v, p)
    v ← parent of v
```

> [!note] Supplementary — two ways of writing the constant
> Slide 25 writes the exploration term as $c\sqrt{2 \ln N(v) / N(v')}$, slide 24 as $C\sqrt{\ln N(v) / N(v_i)}$. They are the same family: $c\sqrt{2}\, = C$. With $c = C_p = 1/\sqrt{2}$ in slide 25's form, the term is $\sqrt{\ln N / n}$. Note also that the final move uses `BESTCHILD(v0, 0)` — no exploration — and that $\Delta(v, p)$ is the reward **from the viewpoint of the player $p$ who chose $v$**, so values alternate between players in two-player games.

Slide 26 gives the same algorithm in Python-like pseudocode:

```text
def monte_carlo_tree_search(root):
    while resources_left(time, computational power):
        leaf = traverse(root)              # leaf = unvisited node
        simulation_result = rollout(leaf)
        backpropagate(leaf, simulation_result)
    return best_child(root)

def traverse(node):
    while fully_expanded(node):
        node = best_uct(node)
    return pick_unvisited(node.children) or node   # in case no children are present / node is terminal

def rollout(node):
    while non_terminal(node):
        node = rollout_policy(node)
    return result(node)

def rollout_policy(node):
    return pick_random(node.children)

def backpropagate(node, result):
    if is_root(node) return
    node.stats = update_stats(node, result)
    backpropagate(node.parent)

def best_child(node):
    pick child with highest number of visits
```

> [!question]- Check yourself — the algorithm
> - Name the four steps of one MCTS iteration. *Selection (descend the tree with the tree policy), expansion (add a child), simulation (random playout with the default policy), backpropagation (update Q and N up to the root) (S9–S14).*
> - Tree policy vs default policy? *The tree policy (UCT) chooses moves inside the stored tree; the default policy plays the rollout beyond it, and those moves are not stored (S9–S19).*
> - Which child is usually chosen as the final move? *The most visited one (robust child), with exploration switched off (S15–S16).*

## 3. A complete walkthrough

### 3.1 UCB1 and rollouts

The walkthrough uses **UCB1** as the tree policy (S28):

$$
\text{UCB1}_i = V_i + C \sqrt{\frac{\ln N}{n_i}}
$$

where $V_i$ is the value estimate of node $i$ — the **average reward** of all nodes beneath it —, $N$ the number of visits of the parent, $n_i$ the visits of node $i$, and, in this example, $C = 2$. An unvisited node ($n_i = 0$) has UCB1 $= \infty$.

**Rollout** (S29): from a state, repeatedly pick a random available action and simulate it until a terminal state is reached; return its value.

```text
Loop:
  if Si is a terminal state: return Value(Si)
  Ai = random(available_actions(Si))
  Si = Simulate(Si, Ai)
Until a terminal state is reached.
```

The walkthrough's rule at a leaf: if the leaf has **never been visited**, do a rollout from it; if it **has been visited**, expand it (add a child per action) and roll out from the first new child (S30–S31).

### 3.2 Iterations 1–5

Each node stores $t$ (total reward) and $n$ (visits). Rollout values are invented for the example (S30).

| Iteration | Selection / expansion | Rollout | Statistics after backpropagation |
| --- | --- | --- | --- |
| 1 (S30) | $S_0$ unvisited | from $S_0$: **5** | $S_0$: $t = 5$, $n = 1$ |
| 2 (S31–S33) | $S_0$ visited → expand to $S_1$ ($a_1$), $S_2$ ($a_2$); neither visited, take the first, $S_1$ | from $S_1$: **20** | $S_1$: $t = 20$, $n = 1$; $S_0$: $t = 25$, $n = 2$ |
| 3 (S34) | the slide gives "20 for $S_1$ and infinity for $S_2$" → $S_2$ (any finite value loses to $\infty$) | from $S_2$: **10** | $S_2$: $t = 10$, $n = 1$; $S_0$: $t = 35$, $n = 3$ |
| 4 (S35–S36) | UCB1($S_1$) $= 20 + 2\sqrt{\ln 3 / 1} = 22.1$, UCB1($S_2$) $= 10 + 2\sqrt{\ln 3 / 1} = 12.1$ → $S_1$; $S_1$ visited → expand to $S_3$ ($a_3$), $S_4$ ($a_4$), take $S_3$ | from $S_3$: **0** | $S_3$: $t = 0$, $n = 1$; $S_1$: $t = 20$, $n = 2$; $S_0$: $t = 35$, $n = 4$ |
| 5 (S37) | slide: UCB1($S_1$) $= 20 + 2\sqrt{\ln 4 / 2} = 21.67$, UCB1($S_2$) $= 11.18$ → $S_1$; below $S_1$: $S_3 = 0$, $S_4 = \infty$ → $S_4$ | from $S_4$, then backpropagate | — |

### 3.3 Checking the walkthrough arithmetic

> [!warning] Supplementary — the iteration-5 numbers do not follow slide 28's definition
> - Slide 28 defines $V_i$ as the **average** reward. In iterations 3–4 each child has $n = 1$, so the average equals the total and the numbers 22.1 and 12.1 are correct.
> - In iteration 5, $S_1$ has $t = 20$ after **2** visits, so $V_{S_1} = 10$, not 20. With the definition, UCB1($S_1$) $= 10 + 2\sqrt{\ln 4 / 2} \approx 11.67$.
> - For $S_2$, $10 + 2\sqrt{\ln 4 / 1} \approx 12.35$; the slide's 11.18 equals $10 + \sqrt{\ln 4}$, i.e. the factor $C = 2$ was dropped.
> - Consequence: following slide 28's definition, iteration 5 selects **$S_2$** (12.35 > 11.67), not $S_1$. The slide's choice of $S_1$ results from using the total reward 20.
>
> Lesson for exams: always use the **average** $t_i / n_i$ in the exploitation term, and state your $C$. (Values computed with the Python code in Section 5.)

### 3.4 Exercises: Quizzes 01–02 (S38–S39)

**Quiz 01 — UCB1** (S38). Tic-tac-toe position; the parent has been visited $N = 10$ times. Move A: $n_A = 3$, $t_A = 2$; move B: $n_B = 2$, $t_B = 1$; move C: $n_C = 5$, $t_C = 4$. Exploration constant $C = \sqrt{2} \approx 1.414$. Compute UCB1 for each move; which is selected?

**Quiz 02 — simulation and update** (S39). From the same position, perform one MCTS iteration: any expansion generates two successors, ties are resolved left to right, and the rollout value is 5. Show how the nodes are updated.

> [!example]- Supplementary — worked answers (expand after trying)
> **Quiz 01.** $\ln 10 \approx 2.303$.
>
> | Move | $V = t/n$ | $C\sqrt{\ln N / n}$ | UCB1 |
> | --- | --- | --- | --- |
> | A | $2/3 \approx 0.667$ | $1.414\sqrt{2.303/3} \approx 1.239$ | **1.906** |
> | B | $1/2 = 0.500$ | $1.414\sqrt{2.303/2} \approx 1.517$ | **2.017** |
> | C | $4/5 = 0.800$ | $1.414\sqrt{2.303/5} \approx 0.960$ | **1.760** |
>
> **B** is selected: it has the lowest average but has been explored least. C has the best average but the smallest exploration bonus.
>
> **Quiz 02.** One possible reading, following the walkthrough's rules:
> 1. *Selection:* B has the highest UCB1.
> 2. *Expansion:* B has been visited ($n_B = 2$), so it is expanded into two new children B1, B2 ($t = 0$, $n = 0$); both have UCB1 $= \infty$, and the tie is resolved left to right → B1.
> 3. *Simulation:* rollout from B1 returns **5**.
> 4. *Backpropagation:* B1: $t = 5$, $n = 1$; B: $t = 1 + 5 = 6$, $n = 3$; parent: $n = 11$ and its total reward increases by 5 (its previous total is not given on the slide). A and C are unchanged.
>
> (In a two-player game the reward would be flipped for alternate levels; the slide's example, like the walkthrough, adds the same value at every level.)

> [!question]- Check yourself — UCB1 by hand
> - With $\text{UCB1} = Q/N + C\sqrt{\ln N_{parent}/N}$, $C = 2$ and a parent visited 4 times: child A has total reward 20 in 2 visits, child B total 6 in 1 visit. Which is selected? *A: 10 + 2√(ln 4 / 2) ≈ 11.67; B: 6 + 2√(ln 4 / 1) ≈ 8.35; select A (S23–S31).*
> - What is the UCB1 value of an unvisited child, and why? *Infinity: every child is tried once before any is tried twice.*
> - Why must Q/N (the average) be used, not Q? *Otherwise often-visited children look better just because they were visited more (S28).*

## 4. Strengths and weaknesses

> [!note] Supplementary — when MCTS is a good choice
> - **No evaluation function is needed**: random playouts replace a hand-written Eval, which is why MCTS succeeded in Go, where good evaluation functions were hard to write.
> - **Anytime**: it can be stopped at any moment and returns the best move found so far (S9, S13).
> - **Asymmetric growth**: effort concentrates on promising lines instead of a uniform depth.
> - **Weaknesses**: purely random playouts can be misleading in games with narrow "traps" (a single refutation, as in Lecture 2.1, slide 21); this is why AlphaGo combined MCTS with learned policy and value networks (S19).

## 5. Supplementary — UCB1 checks and MCTS on Nim in Python

The code recomputes the walkthrough and quiz values, then runs MCTS with UCT on **Nim** (take 1–3 stones; whoever takes the last stone wins). From 10 stones the winning move is to take 2, leaving a multiple of 4; MCTS finds it from random playouts alone.

```python
import math
import random

# Walkthrough (slides 30-37) and Quiz 01 (slide 38): UCB1 = V + C * sqrt(ln N / n).
ucb1 = lambda value, n_parent, n_child, c: value + c * math.sqrt(math.log(n_parent) / n_child)
print(f"iteration 4: S1 = {ucb1(20, 3, 1, 2):.2f}, S2 = {ucb1(10, 3, 1, 2):.2f}")
print(f"iteration 5 with averages: S1 = {ucb1(20 / 2, 4, 2, 2):.2f}, S2 = {ucb1(10 / 1, 4, 1, 2):.2f}")
for move, t, n in [("A", 2, 3), ("B", 1, 2), ("C", 4, 5)]:
    print(f"quiz 01 {move}: {t / n:.3f} + {math.sqrt(2) * math.sqrt(math.log(10) / n):.3f} = {ucb1(t / n, 10, n, math.sqrt(2)):.3f}")


# MCTS with UCT (slides 24-26) on Nim: take 1-3 stones, whoever takes the last stone wins.
class Node:
    def __init__(self, stones, parent=None, move=None):
        self.stones, self.parent, self.move = stones, parent, move
        self.children, self.untried = [], [m for m in (1, 2, 3) if m <= stones]
        self.Q, self.N = 0.0, 0  # total reward for the player who moved INTO this node, visits


def best_uct(node, c):
    return max(node.children, key=lambda ch: ch.Q / ch.N + c * math.sqrt(math.log(node.N) / ch.N))


def mcts(stones, iterations, c=math.sqrt(2), rng=random.Random(0)):
    root = Node(stones)
    for _ in range(iterations):
        node = root
        while not node.untried and node.children:          # 1. selection (tree policy)
            node = best_uct(node, c)
        if node.untried:                                    # 2. expansion
            move = node.untried.pop()
            child = Node(node.stones - move, node, move)
            node.children.append(child)
            node = child
        s, mover_wins = node.stones, True                   # 3. simulation (random default policy);
        while s > 0:                                        # if s == 0 the mover took the last stone
            s -= rng.randint(1, min(3, s))
            mover_wins = not mover_wins
        reward = 1.0 if mover_wins else 0.0
        while node is not None:                             # 4. backpropagation
            node.N += 1
            node.Q += reward
            reward = 1.0 - reward                           # alternate viewpoints up the tree
            node = node.parent
    return max(root.children, key=lambda ch: ch.N)          # robust child: most visited


best = mcts(10, 3000)
print("Nim with 10 stones: MCTS takes", best.move, "| visits:", sorted((ch.move, ch.N) for ch in best.parent.children))
# iteration 4: S1 = 22.10, S2 = 12.10
# iteration 5 with averages: S1 = 11.67, S2 = 12.35
# quiz 01 A: 0.667 + 1.239 = 1.906
# quiz 01 B: 0.500 + 1.517 = 2.017
# quiz 01 C: 0.800 + 0.960 = 1.760
# Nim with 10 stones: MCTS takes 2 | visits: [(1, 139), (2, 2812), (3, 49)]
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Why MCTS**: the limitations of minimax (branching factor, evaluation function) (S5).
> - **The four steps** of an iteration and the **tree vs default policy** (S9–S22).
> - **UCB1 / UCT**: the formula, the role of C, exploration vs exploitation; compute values (S23–S31).
> - **Run MCTS iterations by hand**, updating total reward and visits along the path (S30–S39).
> - **Final move criteria**: max, robust, max-robust, secure child (S15–S16).
> - **Strengths and weaknesses** of MCTS vs minimax.

## Common misconceptions and important distinctions

- **MCTS does not search the whole tree**; it samples. Its estimates improve with more iterations and are exact only in the limit.
- **Tree policy ≠ default policy.** The tree policy (UCT) balances exploration and exploitation inside the stored tree; the default policy (random rollout) plays beyond it and is not stored.
- **Use the average reward $Q/N$** in UCB1/UCT, not the total $Q$.
- **An unvisited child has UCB1 = ∞**, so every child is tried once before any is tried twice.
- **The final move is usually the most visited child** (robust child), not the one with the highest UCB1 — exploration is switched off ($c = 0$) for the final choice.
- **Two-player rewards alternate**: a win for the player at one level is a loss for the player above it.

## Summary

- MCTS grows a partial, asymmetric game tree by repeating selection, expansion, simulation and backpropagation within a budget.
- Each node stores total reward $Q$ and visits $N$; UCT/UCB1, $Q/N + C\sqrt{\ln N_{\text{parent}} / N}$, balances exploitation and exploration.
- The default policy plays random (or learned, fast) rollouts to terminal states; AlphaGo mixed rollouts with a value network, AlphaZero uses only the network.
- The final move is chosen by max, robust, max-robust or secure child.
- MCTS needs no evaluation function, is anytime, and scales to huge games such as Go.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Monte Carlo tree search (MCTS)** | build a partial game tree guided by random playouts |
| **selection / expansion / simulation / backpropagation** | the four steps of one MCTS iteration |
| **playout (rollout)** | a quick game played to the end with a simple (often random) policy |
| **tree policy** | how moves are chosen inside the stored tree (e.g. UCT) |
| **default policy** | how moves are chosen during the playout |
| **UCB1 / UCT** | average reward plus an exploration bonus that shrinks with visits |
| **exploration vs exploitation** | trying rarely tested moves vs using the best-looking ones |
| **robust child** | the most visited child, the usual final choice |

## Review questions

1. Give two limitations of minimax that MCTS addresses.
2. Name and describe the four steps of an MCTS iteration. Which belong to the tree policy?
3. What two statistics does each node store, and what does each indicate?
4. Write the UCT formula and explain each term. What is the effect of a larger $C$?
5. Why does an unvisited child have UCB1 $= \infty$?
6. Recompute iteration 4 of the walkthrough. Why did the slide choose $S_1$?
7. What changes in iteration 5 if $V_i$ is computed as an average?
8. Compute UCB1 for the three moves of Quiz 01 and say which is chosen.
9. Compare the max child and robust child rules.
10. How did AlphaGo evaluate a leaf, and how did AlphaZero change this?

> [!question]- Short answers
> 1. Minimax must explore the whole tree (infeasible for complex games) and does not handle imperfect-information or stochastic games well.
> 2. Selection, expansion, simulation, backpropagation (see Section 2.2). Selection and expansion form the tree policy.
> 3. $Q$ (total reward: how promising) and $N$ (visits: how much explored).
> 4. $Q(v_i)/N(v_i) + C\sqrt{\ln N(v) / N(v_i)}$: average reward (exploitation) plus a bonus that shrinks as the child is visited (exploration). Larger $C$ explores more.
> 5. Division by $n_i = 0$; conventionally, untried children are tried first.
> 6. $22.1$ vs. $12.1$: $S_1$ has the higher average (20 vs. 10) and the same exploration bonus.
> 7. $S_1 = 10 + 2\sqrt{\ln 4 / 2} \approx 11.67 < S_2 \approx 12.35$, so $S_2$ is selected.
> 8. A 1.906, B 2.017, C 1.760 → B.
> 9. Max child picks the highest reward; robust child the most visits. Robust is more reliable because a high average with few visits may be noise.
> 10. $V(S_L) = (1-\alpha) v_0(S_L) + \alpha z_L$ (value network + fast rollout). AlphaZero uses only a residual network $f_0(S_L)$ that also outputs move probabilities.

## References

- Lecture slides: `Lecture2-P2-MCTS (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- References listed on slide 40: C. B. Browne et al., "A survey of Monte Carlo tree search methods", *IEEE Transactions on Computational Intelligence and AI in Games* 4(1), 2012, 1–43 (the source of the algorithms on slides 14 and 25); "Introduction to Monte Carlo Tree Search: The Game-Changing Algorithm behind DeepMind's AlphaGo" (Analytics Vidhya, 2019); "Monte Carlo tree search: beginners guide" (int8.io); B. Bouzy, *Monte-Carlo Tree Search (MCTS) for Computer Go*, lecture notes, Université Paris Descartes.
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — §5.4 "Monte Carlo Tree Search" (textbook listed in the syllabus).

Previous: [[Library/artificial-intelligence/adversarial-search|Lecture 2.1]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
