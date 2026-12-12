---
title: Lecture 1.1 — Search Problem Formulation
note_id: artificial-intelligence-search-problem-formulation
lang: en
type: article
order: 11
sources:
  - Lecture1-P1-Search Problem Formulation (local teaching source) (slides 1–46)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §4–5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 3 (§3.1–3.3)"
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
> **Source.** Lecture slides `Lecture1-P1-Search Problem Formulation (local teaching source)` (Artificial Intelligence Foundations *Artificial Intelligence*, part "Problem Solving by Search"). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** contain explanations, worked solutions and code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Many AI tasks look different on the surface (finding a route between cities, solving the 8-puzzle, placing 8 queens on a chessboard) but share one structure: there are states, actions that move between states, a starting state and a goal. Once a problem is written in this form, the same **search algorithms** can solve all of them. This lecture teaches the first and most important step: **formulating** a problem as a search problem with six components, choosing a good **abstraction**, and understanding how a search algorithm explores it by building a **search tree** with a **frontier** and a **reached** table. Every later search lecture (uninformed, heuristic, local, adversarial search, CSPs) builds on these definitions.

This lecture opens Part I of Artificial Intelligence Foundations, *Problem Solving by Search*. The syllabus lists it as the week-1 topic "Problem solving by Search: Problem Formulation" (syllabus §5). It answers three questions:

1. How does a **problem-solving agent** turn a task into something a computer can search? (S3–S14)
2. What do concrete **search problems** look like, from toy puzzles to real route planning? (S15–S28)
3. What does a **search algorithm** need — search trees, the frontier, the reached table, and performance measures? (S29–S46)

The next lectures reuse every definition introduced here: uninformed and informed (global) search, local search, and heuristic functions.

**Learning objectives.** After this lecture you should be able to:

- formulate a problem as a search problem by naming its six components (syllabus outcome G2.1);
- explain why abstraction is necessary and what makes an abstraction valid and useful;
- distinguish the **state space** from the **search tree**, and *expanded*, *generated*, *frontier* and *reached* nodes;
- trace the generic **best-first search** algorithm and describe the node data structure;
- explain redundant paths and compare tree search, graph search and cycle checking;
- state the four criteria used to evaluate search algorithms and the meaning of $b$, $d$ and $m$.

**Roadmap.**

1. Problem-solving agents: the Romania example, the four phases, the six components, abstraction (§1).
2. Example problems: vacuum world, 8-puzzle, 8-queens, Knuth's "4" problem, real-world problems (§2).
3. Searching for solutions: search trees, frontier and reached, best-first search, redundant paths, performance measures (§3).

**Before you start:** [[Library/artificial-intelligence/introduction-to-ai|Lecture 0]] (agents). You need the idea of a graph (nodes and edges) and of a queue.

## 1. Problem-solving agents

### 1.1 Running example: a touring holiday in Romania

The lecture uses a simplified road map of part of Romania, with road distances in miles (S4). An agent is in the city of **Arad** and must reach **Bucharest**. The agent is assumed to always have access to information about the world through the map (S5).

### 1.2 The four-phase problem-solving process

The agent follows four phases (S5–S7):

```mermaid
flowchart LR
  G[Goal formulation] --> P[Problem formulation] --> S[Search] --> E[Execution]
```

| Phase | What happens | Romania example |
| --- | --- | --- |
| **Goal formulation** | Goals organize behavior by limiting the objectives, and hence the actions to be considered (S6). | Reach Bucharest. |
| **Problem formulation** | The agent devises a description of the states and actions necessary to reach the goal (S6). | Model the action of traveling from one city to an adjacent city. |
| **Search** | The agent *simulates* sequences of actions in its model until it finds a solution — before taking any action in the real world (S7). | Find e.g. Arad → Sibiu → Fagaras → Bucharest. |
| **Execution** | The agent executes the actions of the solution one at a time (S7). | Drive the route. |

A **solution** is a sequence of actions that reaches the goal (S7).

> [!note] Supplementary — "search happens in the head"
> Search is performed entirely inside the agent's model. Because the agent commits to a whole plan before acting, this approach suits environments that are fully observable, deterministic and known, like the map. When the world can surprise the agent, executing a fixed plan blindly is no longer safe; later lectures relax these assumptions.

### 1.3 Formal definition of a search problem

A search problem is defined formally by six components (S8–S10):

| Component | Definition | Romania example |
| --- | --- | --- |
| **State space** | The set of possible states the environment can be in. | The cities $\{\text{Arad}, \text{Zerind}, \dots\}$. |
| **Initial state** | The state the agent starts in. | Arad. |
| **Goal states** | A set of one or more goal states. There can be one goal, several goals, or a goal defined by a property that applies to many (possibly infinitely many) states. | Bucharest. |
| **Actions** | A finite set of actions executable in state $s$, written $\textit{Actions}(s)$. | $\textit{Actions}(\text{Arad}) = \{\textit{ToSibiu}, \textit{ToTimisoara}, \textit{ToZerind}\}$. |
| **Transition model** | $\textit{Result}(s, a)$ returns the state that results from doing action $a$ in state $s$. | $\textit{Result}(\text{Arad}, \textit{ToZerind}) = \text{Zerind}$. |
| **Action cost function** | $\textit{Action-Cost}(s, a, s')$ gives the numeric cost of applying $a$ in $s$ to reach $s'$. It should reflect the agent's performance measure. | Road length in miles, or travel time. |

Action costs are assumed to be **positive and additive** (S10). The cost of a path is the sum of its action costs, and an **optimal solution** has the lowest path cost among all solutions:

$$
\text{PathCost}(s_0, a_1, s_1, \dots, a_k, s_k) = \sum_{i=1}^{k} \textit{Action-Cost}(s_{i-1}, a_i, s_i)
$$

> [!example] Supplementary — a solution is not necessarily optimal
> The solution on slide 7, Arad → Sibiu → Fagaras → Bucharest, costs $140 + 99 + 211 = 450$ miles. The route Arad → Sibiu → Rimnicu Vilcea → Pitesti → Bucharest costs $140 + 80 + 97 + 101 = 418$ miles, so the first solution is valid but not optimal. (Distances are those of the standard Romania map used in the textbook figure on slide 4.)

### 1.4 The state space as a graph

The state space can be represented as a **graph** (S11):

- vertices are states;
- directed edges between them are actions;
- a sequence of actions forms a **path**, and a solution is a path from the initial state to a goal state.

### 1.5 Formulating problems: abstraction

A problem formulation is a **model** — an abstract mathematical description — and not the real thing (S12). A real cross-country trip involves traveling companions, road condition, weather, traffic and much more; the Romania model keeps only the change in location (S12).

- **Abstraction** removes detail from a representation. It creates an approximate, simplified model of the world, which is critical for automated problem solving (S13).
- An abstraction is **valid** if any abstract solution can be turned into a solution in the more detailed world (S13).
- An abstraction is **useful** if carrying out each action in the solution is easier than the original problem (S13).
- A **good** abstraction removes as much detail as possible while staying valid and keeping the abstract actions easy to carry out (S14).

Slide 14 illustrates this with a face drawn with less and less detail: too much abstraction ("that could be anything circular") loses the information needed to recognize the object.

> [!tip] Supplementary — checking validity in practice
> For Romania, the abstract action *ToSibiu* is valid because, from any real location in Arad, there is a real way to drive to some real location in Sibiu. It is useful because driving between two adjacent cities is a far easier problem (for a human driver) than planning the whole trip.

> [!question]- Check yourself — formulation
> - Name the six components of a search problem. *State space, initial state, goal states, Actions(s), Result(s, a), Action-Cost(s, a, s') (S8–S10).*
> - What are the four phases of a problem-solving agent? *Goal formulation, problem formulation, search, execution (S5–S7).*
> - When is an abstraction valid, and when useful? *Valid: every abstract solution can be expanded into a real solution; useful: carrying out the abstract actions is easier than the original problem (S12–S14).*

## 2. Example problems

### 2.1 Standardized vs. real-world problems

| Standardized problems | Real-world problems |
| --- | --- |
| Illustrate or exercise problem-solving methods. | Bring solutions to practical issues. |
| Concise and exact descriptions. | Formulations are idiosyncratic and not standardized. |
| Suitable as benchmarks for comparing algorithms. | |

(S16)

### 2.2 Vacuum-cleaner world

(S17–S18)

- **States:** determined by the agent location and which cells contain dirt. With 2 cells there are $2 \times 2^2 = 8$ world states; with $n$ cells there are $n \times 2^n$.
- **Initial state:** any state.
- **Actions:** *Left*, *Right*, *Suck* (larger models may add *Up* and *Down*).
- **Transition model:** actions have their expected effects, except that moving *Left* in the leftmost cell, *Right* in the rightmost cell, or *Suck* in a clean cell has no effect.
- **Goal states:** every cell is clean.
- **Action cost:** each step costs 1.

> [!example] Supplementary — counting states
> The agent can be in any of the $n$ cells, and each cell is independently clean or dirty ($2^n$ combinations), so there are $n \cdot 2^n$ states. For $n = 3$: $3 \cdot 8 = 24$ states.

### 2.3 The 8-puzzle

(S19–S20)

- **States:** the location of each of the eight tiles.
- **Initial state:** any state.
- **Actions:** move the *blank* — *Left*, *Right*, *Up*, *Down*.
- **Transition model:** maps a state and an action to the resulting state.
- **Goal states:** any state could be designated as the goal.
- **Action cost:** each step costs 1.

The 8-puzzle belongs to the family of sliding-block puzzles, whose general version is NP-complete (S20). Sizes:

| Puzzle | Reachable states | Remark (S20) |
| --- | --- | --- |
| 8-puzzle | $9!/2 = 181{,}440$ | easily solved |
| 15-puzzle | $16!/2$, over 10 trillion | optimally solved in milliseconds |
| 24-puzzle | around $10^{25}$ | optimally solved in several hours |

A **parity** property partitions the state space: any given goal can be reached from exactly half of the possible initial states (S20). This is why the counts are divided by 2.

> [!note] Supplementary — "describe the blank, not the tiles"
> Saying "move the blank left" instead of "move tile 5 right" gives at most 4 actions per state instead of one action per tile–direction pair. Choosing the action set is part of the formulation and changes the branching factor.

### 2.4 The 8-queens problem: two formulations

Place 8 queens on a chessboard so that no queen attacks another. Only the final state matters, so the action/path cost is trivial (S21).

- **Incremental formulation:** start from the empty board and add queens one at a time.
- **Complete-state formulation:** start with all 8 queens on the board and move them around. (Used later in local search.)

**Naive incremental formulation** (S22):

- **States:** any arrangement of 0 to 8 queens on the board.
- **Initial state:** no queens on the board.
- **Actions:** add a queen to any empty square.
- **Transition model:** return the board with the new queen added.
- **Goal states:** 8 queens on the board, none attacked.
- Number of sequences to investigate: $64 \cdot 63 \cdots 57 \approx 1.8 \times 10^{14}$.

**Improved incremental formulation** (S23) — never place a queen on an attacked square:

- **States:** all arrangements of $n$ queens ($0 \le n \le 8$), one per column in the leftmost $n$ columns, with no queen attacking another.
- **Actions:** add a queen to any square in the leftmost empty column such that it is not attacked.
- 8-queens: from $1.8 \times 10^{14}$ states to just **2,057** states; 100-queens: from $10^{400}$ to about $10^{52}$ states.
- A big improvement, yet insufficient to make the problem tractable (S23).

> [!important] Key lesson
> The *same* problem can have state spaces of very different sizes depending on the formulation. Building constraints into the states and actions is often the cheapest optimization available.

### 2.5 Knuth's "4" problem (1964)

Starting with the number 4, a sequence of factorial, square-root and floor operations can reach any desired positive integer (S24).

- **States:** positive numbers — an **infinite** state space.
- **Initial state:** 4.
- **Actions:** apply factorial (integers only), square root, or floor.
- **Transition model:** the operations' mathematical definitions.
- **Goal states:** the desired positive integer.
- **Action cost:** each action costs 1.

Infinite state spaces arise in tasks such as generating mathematical expressions, circuits, proofs and programs (S24).

> [!example] Supplementary — reaching 5 from 4
> $$
> \left\lfloor \sqrt{\sqrt{\sqrt{\sqrt{\sqrt{(4!)!}}}}} \right\rfloor = 5
> $$
> Here $4! = 24$ and $(4!)! = 24! = 620{,}448{,}401{,}733{,}239{,}439{,}360{,}000$ — the large number shown on slide 24. Taking five square roots gives $24!^{1/32} \approx 5.54$, and the floor is 5. The solution uses 8 actions: two factorials, five square roots, one floor.

### 2.6 Real-world problems

**Route finding: airline travel** (S25), as solved by a travel-planning website:

- **States:** a location (airport) *and* the current time, plus "historical" information such as previous segments, fare bases, and domestic/international status.
- **Initial state:** the user's home airport.
- **Actions:** take any flight from the current location, in any seat class, leaving after the current time and with enough time for transfers.
- **Transition model:** the new location is the flight's destination and the new time is its arrival time.
- **Goal states:** a destination city.
- **Action cost:** a combination of money, waiting time, flight time, customs and immigration, seat quality, time of day, type of airplane, and so on.

**Touring problems** (S26) require visiting a *set* of locations rather than reaching one destination. In the **traveling salesperson problem (TSP)** every city must be visited exactly once, with the shortest tour if required. TSP is NP-hard. Applications include stocking machines on shop floors and planning movements of automatic circuit-board drills.

**Robot navigation** (S27) generalizes route finding. A circular robot on a flat surface has an essentially two-dimensional search space; a robot with arms and legs has one dimension per joint angle. Advanced techniques are needed just to make the continuous search space finite, and real robots must also handle sensor and motor errors, partial observability and other agents.

> [!note] Supplementary — why the airline state needs time
> If the state were only "current airport", two arrivals at the same airport at 08:00 and 23:00 would be the same state, yet they allow different next flights. A state must contain everything that determines which actions are available and what they cost. This is the *Markov* requirement on a state.

### 2.7 Exercise: formulate the Tower of Hanoi (Quiz 01, S28)

The slide asks to formulate the Tower of Hanoi with **three pegs and three disks**. It gives the action description — take the upper disk from one peg and slide it onto another peg, never placing a disk on a smaller disk — and an action cost of 1 per step, and leaves the other components to fill in.

> [!example]- Supplementary — one possible formulation (expand after trying it yourself)
> Number the disks 1 (smallest) to 3 (largest) and the pegs A, B, C.
> - **States:** a tuple $(p_1, p_2, p_3)$ where $p_i \in \{A, B, C\}$ is the peg of disk $i$. Because the disks on a peg must be ordered by size, the peg of each disk fully determines the configuration, so there are $3^3 = 27$ states.
> - **Initial state:** $(A, A, A)$.
> - **Actions:** "move the top disk of peg $X$ to peg $Y$" for $X \ne Y$ (at most 6), allowed only if $X$ is non-empty and the top disk of $X$ is smaller than the top disk of $Y$ (or $Y$ is empty).
> - **Transition model:** the moved disk $i$ gets $p_i = Y$; all other disks stay.
> - **Goal state:** $(C, C, C)$ — all disks on the target peg.
> - **Action cost:** 1 per move. The optimal solution has $2^3 - 1 = 7$ moves.

> [!question]- Check yourself — example problems
> - How many states does the two-cell vacuum world have? *2 agent positions × 2 × 2 dirt states = 8.*
> - How many reachable states does the 8-puzzle have? *9!/2 = 181,440 (S19–S20).*
> - Why does the second 8-queens formulation help? *Placing queens column by column only on non-attacked squares shrinks the space from about 1.8 × 10¹⁴ sequences to 2,057 states (S21–S23).*

## 3. Searching for solutions

### 3.1 Search algorithms and search trees

A **search algorithm** takes a search problem as input and returns a solution or an indication of failure (S30). It builds a **search tree** of paths from the initial state, trying to find a path to a goal state. In the tree, a **node** corresponds to a state, an **edge** to an action, and the **root** to the initial state (S30).

**State space vs. search tree** (S31):

| State space | Search tree |
| --- | --- |
| The set of states in the world and the actions that move between them. | The paths between these states, growing towards the goal. |
| A state appears once. | The same state may appear in many nodes (one per path that reaches it). |
| Can contain cycles. | Each node has a **unique path back to the root**. |

The example on slide 30 makes this concrete: a small graph with states S, A, B, C, G unfolds into a tree in which C and G appear several times.

### 3.2 Expanding nodes: frontier and reached

(S32–S33)

- A node is **expanded** when we apply the available actions to its state, which **generates** successor (child) nodes.
- Generated successors are added to the **frontier**: the nodes available for expansion at any point.
- A state is **reached** once a node has been generated for it. Reached nodes = expanded nodes + frontier nodes.

On slide 32, for the search from Arad: expanded nodes are drawn lavender, frontier nodes green, and nodes that could be generated next with faint dashed lines.

**Loopy paths** (S34–S35). Expanding Sibiu generates a child Arad — the path Arad → Sibiu → Arad returns to a state already on the path. A loopy path can never be part of an optimal solution (costs are positive), so search should not continue from it. Slide 35 shows a graph search on Romania that, at each stage, expands every frontier node but never generates a state that has already been reached.

### 3.3 The separation property of graph search

The frontier **separates** the state-space graph into two regions (S36–S37):

- the **interior**: states that have been expanded;
- the **exterior**: states that have not been reached yet.

Every path from the initial state to an unreached state must pass through the frontier. The algorithm therefore examines states systematically until it finds a solution. Slide 37 illustrates this on a rectangular grid: first only the root is expanded, then the top frontier node, then the remaining successors of the root in clockwise order.

### 3.4 Best-first search

**Best-first search** is a general approach: repeatedly choose the frontier node $n$ with the **minimum value of an evaluation function $f(n)$** (S38). The choice of $f$ determines the specific strategy. The generic algorithm (S39):

```text
function BEST-FIRST-SEARCH(problem, f) returns a solution node or failure
  node ← NODE(STATE=problem.INITIAL)
  frontier ← a priority queue ordered by f, with node as an element
  reached ← a lookup table, with one entry with key problem.INITIAL and value node
  while not IS-EMPTY(frontier) do
    node ← POP(frontier)
    if problem.IS-GOAL(node.STATE) then return node
    for each child in EXPAND(problem, node) do
      s ← child.STATE
      if s is not in reached or child.PATH-COST < reached[s].PATH-COST then
        reached[s] ← child
        add child to frontier
  return failure

function EXPAND(problem, node) yields nodes
  s ← node.STATE
  for each action in problem.ACTIONS(s) do
    s′ ← problem.RESULT(s, action)
    cost ← node.PATH-COST + problem.ACTION-COST(s, action, s′)
    yield NODE(STATE=s′, PARENT=node, ACTION=action, PATH-COST=cost)
```

Points to notice:

1. The **goal test is applied when a node is popped** from the frontier, not when it is generated.
2. A child is added only if its state is new, or if it reaches a known state by a **cheaper path**. This is how best-first search avoids redundant paths.
3. Nothing in the algorithm is specific to Romania: it only calls `ACTIONS`, `RESULT`, `ACTION-COST` and `IS-GOAL`, i.e. the problem formulation from Section 1.3.

> [!example] Supplementary — a direct Python implementation
> The code below follows the pseudocode line by line. With $f(n) = $ path cost it behaves as uniform-cost search (covered in the next lecture) and finds the optimal route.

```python
import heapq
from itertools import count


class Node:
    """A node in the search tree (slide 40): STATE, PARENT, ACTION, PATH-COST."""

    def __init__(self, state, parent=None, action=None, path_cost=0):
        self.state = state
        self.parent = parent
        self.action = action
        self.path_cost = path_cost


def expand(problem, node):
    """Generate the child nodes of `node` (EXPAND on slide 39)."""
    s = node.state
    for action in problem.actions(s):
        s2 = problem.result(s, action)
        cost = node.path_cost + problem.action_cost(s, action, s2)
        yield Node(s2, parent=node, action=action, path_cost=cost)


def best_first_search(problem, f):
    """BEST-FIRST-SEARCH (slide 39). Returns a goal node, or None for failure."""
    node = Node(problem.initial)
    tie = count()  # tie-breaker: heapq must never compare two Node objects
    frontier = [(f(node), next(tie), node)]  # priority queue ordered by f
    reached = {problem.initial: node}  # lookup table: state -> best node so far
    while frontier:
        _, _, node = heapq.heappop(frontier)
        if problem.is_goal(node.state):
            return node
        for child in expand(problem, node):
            s = child.state
            if s not in reached or child.path_cost < reached[s].path_cost:
                reached[s] = child
                heapq.heappush(frontier, (f(child), next(tie), child))
    return None


def path_states(node):
    """Follow PARENT pointers back to the root (slide 40)."""
    states = []
    while node is not None:
        states.append(node.state)
        node = node.parent
    return states[::-1]


class RouteProblem:
    """Route finding on an undirected road map with distances."""

    def __init__(self, initial, goal, roads):
        self.initial, self.goal = initial, goal
        self.graph = {}
        for (a, b), d in roads.items():
            self.graph.setdefault(a, {})[b] = d
            self.graph.setdefault(b, {})[a] = d

    def actions(self, s):
        return ["To" + city for city in self.graph[s]]

    def result(self, s, action):
        return action[len("To"):]

    def action_cost(self, s, action, s2):
        return self.graph[s][s2]

    def is_goal(self, s):
        return s == self.goal


# Part of the Romania road map (distances in miles).
ROADS = {
    ("Arad", "Zerind"): 75, ("Arad", "Sibiu"): 140, ("Arad", "Timisoara"): 118,
    ("Zerind", "Oradea"): 71, ("Oradea", "Sibiu"): 151,
    ("Sibiu", "Fagaras"): 99, ("Sibiu", "RimnicuVilcea"): 80,
    ("RimnicuVilcea", "Pitesti"): 97, ("RimnicuVilcea", "Craiova"): 146,
    ("Fagaras", "Bucharest"): 211, ("Pitesti", "Bucharest"): 101,
    ("Pitesti", "Craiova"): 138, ("Timisoara", "Lugoj"): 111,
    ("Lugoj", "Mehadia"): 70, ("Mehadia", "Drobeta"): 75,
    ("Drobeta", "Craiova"): 120,
}

problem = RouteProblem("Arad", "Bucharest", ROADS)
goal = best_first_search(problem, f=lambda n: n.path_cost)
print(path_states(goal), goal.path_cost)
# ['Arad', 'Sibiu', 'RimnicuVilcea', 'Pitesti', 'Bucharest'] 418
```

> [!tip] Supplementary — trace of the first steps (f = path cost)
> 1. Pop Arad (0). Generate Zerind 75, Timisoara 118, Sibiu 140.
> 2. Pop Zerind (75). Generate Oradea 146 (Arad is already reached more cheaply, so it is skipped).
> 3. Pop Timisoara (118). Generate Lugoj 229.
> 4. Pop Sibiu (140). Generate Fagaras 239, Rimnicu Vilcea 220 (Arad and Oradea skipped: not cheaper).
> 5. Pop Oradea (146), then Rimnicu Vilcea (220): generate Pitesti 317, Craiova 366.
> 6. … Bucharest is first generated via Fagaras with cost 450, later improved to 418 via Pitesti. Because the goal test happens at **pop** time, the cheaper 418 entry is popped first and returned.

### 3.5 Search data structures

A **node** has four components (S40):

| Field | Meaning |
| --- | --- |
| `node.STATE` | The state this node corresponds to. |
| `node.PARENT` | The node in the tree that generated this node. |
| `node.ACTION` | The action applied to the parent's state to generate this node. |
| `node.PATH-COST` | The cost of the path from the initial state to this node. |

The solution is recovered by following `PARENT` pointers back from the goal node to the initial node (S40).

The **frontier** is a queue whose discipline defines the strategy (S41):

| Queue type | Pops | Strategy |
| --- | --- | --- |
| Priority queue | minimum $f$ | uniform-cost search, A* |
| FIFO queue | oldest node | breadth-first search (BFS) |
| LIFO queue (stack) | newest node | depth-first search (DFS) |

The **reached** states are stored in a lookup table (e.g. a hash table) whose key is a state and whose value is the node for that state (S41).

### 3.6 Redundant paths

A **redundant path** is either a **loopy path** or a **suboptimal path** to a state that can be reached more cheaply; both are unavoidable in general (S42). Following them can turn a tractable problem into an intractable one.

Slide 42's grid example: each state has four successors, so a search tree of depth $d$ has $4^d$ leaves (with repeated states), yet only about $2d^2$ distinct states lie within $d$ steps of any state. For $d = 20$: about a trillion nodes ($4^{20} \approx 1.1 \times 10^{12}$) but only about 800 distinct states.

### 3.7 Three ways to handle redundant paths

(S43–S44)

| Approach | What it does | When appropriate | Memory |
| --- | --- | --- | --- |
| **Tree search** | No check for redundant paths. | Formulations where it is rare or impossible for two paths to reach the same state. | Lowest |
| **Graph search** | Remember all reached states and keep only the best path to each state. | Many redundant paths, and the reached table fits in memory. | Proportional to the number of reached states |
| **Cycle checking** | Follow the chain of parents to see whether the new state already appears on the current path. Some implementations follow the whole chain (all cycles); others only a few links — parent, grandparent, great-grandparent — and detect only short cycles. | A compromise: removes loopy paths but not redundant paths in general. | No extra memory |

"Tree search" means the state space is *treated* as a tree with a single path from each node back to the root; the state space itself is still the same graph regardless of how we search it (S43).

### 3.8 Measuring problem-solving performance

Four criteria (S45):

- **Completeness** — does the algorithm always find a solution if one exists (and report failure otherwise)?
- **Optimality** (cost optimality) — does it always find a least-cost solution?
- **Time complexity** — how long does it take to find a solution?
- **Space complexity** — how much memory does the search need?

Time and space are measured abstractly by the number of states and actions considered, using three quantities (S45):

| Symbol | Meaning |
| --- | --- |
| $b$ | branching factor: the number of successors of a node that need to be considered |
| $d$ | depth: the number of actions in an optimal solution |
| $m$ | the maximum number of actions in any path (may be $\infty$) |

> [!note] Supplementary — why $b$, $d$, $m$ and not $|V| + |E|$
> In AI search the state-space graph is usually implicit (generated by `ACTIONS`/`RESULT`) and can be enormous or infinite, as in Knuth's problem. Measuring cost in $b$, $d$ and $m$ describes how much of that graph the algorithm actually touches. A tree of depth $d$ with branching factor $b$ has $1 + b + b^2 + \cdots + b^d = O(b^d)$ nodes.

### 3.9 Exercise: search tree for the Tower of Hanoi (Quiz 02, S46)

Draw the first two levels of the search tree for the Tower of Hanoi with **three pegs and two disks**; identical repeated states on a path can be ignored.

> [!example]- Supplementary — a worked answer (expand after trying it yourself)
> Use the formulation of Section 2.7 with two disks: state $(p_1, p_2)$, disk 1 small, disk 2 large, start $(A, A)$.
> - **Level 0:** $(A, A)$. Only the small disk is on top, so it moves to B or C.
> - **Level 1:** $(B, A)$ and $(C, A)$.
> - **Level 2:** from $(B, A)$: small disk to C gives $(C, A)$; the large disk can now move to C giving $(B, C)$; moving the small disk back to A recreates the root and is ignored. From $(C, A)$: small disk to B gives $(B, A)$; large disk to B gives $(C, B)$; small disk back to A is ignored.
>
> ```mermaid
> flowchart TD
>   R["(A,A)"] --> X["(B,A)"]
>   R --> Y["(C,A)"]
>   X --> X1["(C,A)"]
>   X --> X2["(B,C)"]
>   Y --> Y1["(B,A)"]
>   Y --> Y2["(C,B)"]
> ```
>
> Note that $(C, A)$ and $(B, A)$ appear twice in the tree: the search tree repeats states even though the state space contains each state once.

> [!question]- Check yourself — searching
> - State vs node? *A state is a world configuration; a node is a search-tree record holding a state, its parent, the action and the path cost. Many nodes can share a state.*
> - Reached vs expanded? *Reached = expanded ∪ frontier; a frontier node was generated but not yet expanded (S32–S35).*
> - Name the four performance criteria and the symbols b, d, m. *Completeness, cost optimality, time and space complexity; b = branching factor, d = depth of the shallowest solution, m = maximum depth (S45).*

## Exam focus

> [!tip] What an exam is likely to ask
> - **Formulate a problem** (e.g. Tower of Hanoi, vacuum world, 8-puzzle) with all six components (S8–S10, S17–S28).
> - **Abstraction**: why, and what makes it valid and useful (S12–S14).
> - **State-space size** of a formulation, and how a better formulation shrinks it (8-queens) (S19–S23).
> - **State space vs search tree**; **state vs node**; **expanded, generated, frontier, reached** (S30–S35).
> - **Best-first search**: the pseudocode, the node fields, when the goal test happens (S38–S41).
> - **Redundant paths**: tree search, graph search, cycle checking (S42–S44).
> - **Performance criteria**: completeness, cost optimality, time, space; meaning of b, d, m (S45).
> - **Draw a search tree** for a small problem (Quiz 02, S46).

## Common misconceptions and important distinctions

- **State vs. node.** A state is a configuration of the world; a node is a bookkeeping structure in the search tree that also stores parent, action and path cost. Many nodes can share one state.
- **Solution vs. optimal solution.** Any path to a goal is a solution; only a least-cost one is optimal (see the 450 vs. 418 miles example).
- **The formulation is a model.** A poor formulation (8-queens with $1.8 \times 10^{14}$ sequences) can make a problem hopeless even with a good algorithm.
- **Tree search is not "searching a tree".** It is a policy of not checking for repeated states; the underlying state space can still be a graph with cycles.
- **Reached ≠ expanded.** Reached = expanded ∪ frontier. A frontier node has been generated but not yet expanded.
- **Goal test timing.** In BEST-FIRST-SEARCH the goal test is done when a node is popped. Testing at generation time could return a more expensive path to the goal.
- **Actions must be applicable.** $\textit{Actions}(s)$ depends on $s$: moving *Left* in the leftmost vacuum cell has no effect, and a Hanoi move onto a smaller disk is not allowed.

## Summary

- A problem-solving agent goes through **goal formulation → problem formulation → search → execution**.
- A search problem = **state space, initial state, goal states, $\textit{Actions}(s)$, $\textit{Result}(s, a)$, $\textit{Action-Cost}(s, a, s')$**; costs are positive and additive.
- Good formulations come from **valid and useful abstraction**; the formulation strongly affects state-space size (8-queens: $1.8 \times 10^{14}$ vs. 2,057).
- Search algorithms build a **search tree** over the state space using a **frontier** and a **reached** table; **best-first search** with an evaluation function $f$ is the general template.
- Redundant paths are handled by **tree search**, **graph search** or **cycle checking**.
- Algorithms are compared by **completeness, cost optimality, time and space complexity**, expressed in $b$, $d$ and $m$.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **state** | one possible configuration of the world |
| **state space** | all states and the actions linking them (a graph) |
| **initial state / goal state** | where the agent starts / a state where the task is done |
| **Actions(s), Result(s, a)** | actions possible in s / the state reached by doing a in s |
| **action cost** | the (positive) cost of one action; path costs add up |
| **abstraction** | removing irrelevant detail from a problem description |
| **search tree** | the tree of paths an algorithm explores from the initial state |
| **node** | a search-tree record: state, parent, action, path cost |
| **frontier** | generated nodes waiting to be expanded |
| **reached** | all states already generated (expanded ∪ frontier) |
| **best-first search** | always expand the frontier node with the smallest evaluation f(n) |
| **b, d, m** | branching factor, depth of shallowest solution, maximum depth |

## Review questions

1. List the six components of a search problem and give each for the vacuum world with 2 cells.
2. What is the difference between a *valid* abstraction and a *useful* abstraction?
3. Why does the improved 8-queens formulation reduce the state space so drastically, and why is it still not enough for 100 queens?
4. Explain why the airline route-finding state must include the current time.
5. Give two differences between the state space and the search tree.
6. Define *expanded*, *generated*, *frontier* and *reached*. Which set equals the union of two others?
7. In BEST-FIRST-SEARCH, why is a child added to the frontier when its state is already in `reached`?
8. Which data structure for the frontier gives BFS, DFS, and uniform-cost search?
9. Compare tree search, graph search and cycle checking in terms of memory and the redundant paths they remove.
10. What do $b$, $d$ and $m$ denote? Why can $m$ be infinite?

> [!question]- Short answers
> 1. States: (agent position, dirt in cell 1, dirt in cell 2), 8 states; initial: any; actions: Left, Right, Suck; transition: expected effects, with no-ops at the edges and when sucking a clean cell; goal: both cells clean; cost: 1 per step.
> 2. Valid: every abstract solution can be refined into a real solution. Useful: each abstract action is easier to carry out than the original problem.
> 3. It never generates states with attacked queens and fixes one queen per column, which removes most sequences ($1.8 \times 10^{14} \to 2{,}057$). For 100 queens the space still has about $10^{52}$ states.
> 4. Available flights depend on the time; without it, two different situations would be the same state and the transition model would be wrong.
> 5. The state space contains each state once and may have cycles; the search tree can contain the same state in many nodes, and each node has a unique path to the root.
> 6. Expanded: actions applied to generate successors. Generated: created as a successor. Frontier: generated but not yet expanded. Reached: a node has been generated for the state; reached = expanded ∪ frontier.
> 7. Because the child reaches that state by a cheaper path; the reached table is updated to keep the best path.
> 8. FIFO queue → BFS; LIFO queue → DFS; priority queue ordered by path cost → uniform-cost search.
> 9. Tree search: no memory overhead, removes nothing. Graph search: memory for all reached states, removes all redundant paths. Cycle checking: no extra memory, removes loopy paths (all or only short cycles) but not other redundant paths.
> 10. Branching factor, depth of the optimal solution, and maximum path length; $m$ is infinite when paths can be extended forever, e.g. with loops or an infinite state space.

## References

- Lecture slides: `Lecture1-P1-Search Problem Formulation (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations course syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §4 Course outcomes and §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 3, "Solving Problems by Searching" (§3.1–3.3). Listed as a textbook in the syllabus (§8). The slides' figures and pseudocode follow this chapter (observation from comparing the two; not stated on the slides).

Course page: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations — Artificial Intelligence]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
