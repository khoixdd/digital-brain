---
title: Exam Preparation
note_id: artificial-intelligence-study-review
lang: en
type: article
sources:
  - Lecture notes of this site (see links below)
created: 2026-12-08
modified: 2026-12-13
content_status: draft
review_status: unreviewed
tags:
  - artificial-intelligence
  - exam-prep
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Incomplete
> This page grows with the lecture notes. It currently covers Lectures 1.1–1.4, 2.1–2.2, 3, 4.1–4.3, 5.1–5.2, 6.1, CNN (7.1), GNN (7.2) and RL (8). It contains study material, not information about exam dates, formats or grading.

## How to use this page

Start with each note’s summary and review questions, and its **Exam focus** box where present. These are study aids, not predictions about an examination. Then, for each lecture: check every item of the checklist without looking at the notes, then answer the practice questions on paper. Each item links back to the section of the lecture note that explains it.

## Lecture 1.1 — Search Problem Formulation

Notes: [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]]

**Checklist**

- [ ] Name the four phases of problem solving and what each produces.
- [ ] Write the six components of a search problem with correct notation: $\textit{Actions}(s)$, $\textit{Result}(s, a)$, $\textit{Action-Cost}(s, a, s')$.
- [ ] Define *valid* and *useful* abstraction.
- [ ] Formulate the vacuum world, 8-puzzle, 8-queens (both incremental formulations) and Knuth's 4 problem; know the state counts $n \cdot 2^n$, $9!/2$, $1.8 \times 10^{14}$ vs. 2,057.
- [ ] Explain state space vs. search tree, and expanded / generated / frontier / reached.
- [ ] Reproduce BEST-FIRST-SEARCH and EXPAND from memory, including the reached-table update rule.
- [ ] Map frontier data structures to strategies: priority queue, FIFO, LIFO.
- [ ] Compare tree search, graph search and cycle checking.
- [ ] Define completeness, cost optimality, time and space complexity, and $b$, $d$, $m$.

**Practice questions**

1. Formulate the "missionaries and cannibals" or any small puzzle of your choice with all six components, then count its states.
2. Run best-first search with $f(n) = $ path cost by hand on the Romania map from Arad to Bucharest and list the order in which nodes are popped.
3. Give a problem where tree search is a reasonable choice and one where graph search is necessary, and justify both.
4. Explain why the goal test is applied when a node is popped rather than when it is generated in BEST-FIRST-SEARCH.

> [!example]- Answer to question 2
> Popped in order: Arad 0, Zerind 75, Timisoara 118, Sibiu 140, Oradea 146, Rimnicu Vilcea 220, Lugoj 229, Fagaras 239, Mehadia 299, Pitesti 317, Craiova 366, Drobeta 374, Bucharest 418 (using the partial map in the lecture note). This order was checked by running the Python code in the note.

## Lecture 1.2 — Global Search Strategies

Notes: [[Library/artificial-intelligence/global-search|Lecture 1.2]]

**Checklist**

- [ ] Give $f(n)$ or the frontier type for BFS, UCS, DFS, GBFS and A*.
- [ ] Trace BFS, UCS, DFS, GBFS and A* on a small graph with alphabetical tie-breaking; state the expansion order and path.
- [ ] Explain early vs. late goal test and when each is safe.
- [ ] Reproduce the comparison table of uninformed strategies (completeness, optimality, time, space) with its conditions.
- [ ] Compute $N(\text{IDS})$ vs. $N(\text{BFS})$ and the bidirectional saving $b^d$ vs. $2b^{d/2}$.
- [ ] Define admissible and consistent heuristics; decide admissibility of given heuristics; compute $h_1$, $h_2$ for an 8-puzzle state.
- [ ] Explain why A* with an admissible heuristic is cost-optimal and which nodes it expands relative to $C^*$.
- [ ] Explain weighted A* and name the memory-bounded variants.

**Practice questions**

1. On the slide-24 graph, give the UCS frontier after each expansion until G is popped.
2. Change one heuristic value of the quiz graph so that A* returns a suboptimal path, and verify with the trace.
3. Is $h(n) = \max(h_1(n), h_2(n))$ admissible for the 8-puzzle? Is it better than $h_2$?
4. With $b = 10$, how many nodes does BFS generate up to depth 8, and how much memory at 1000 bytes per node?

> [!example]- Answers to questions 3 and 4
> 3. Yes: the maximum of admissible heuristics never exceeds $h^*$. Since $h_1 \le h_2$ always, it equals $h_2$ here — no better.
> 4. About $10^8$ nodes (111,111,110 for levels 1–8, counted as on slide 18); about 103 GB (slide 18 table).

## Lecture 1.3 — Local Search Strategies

Notes: [[Library/artificial-intelligence/local-search|Lecture 1.3]]

**Checklist**

- [ ] Explain when local search is preferred and what it gives up (systematic search, paths).
- [ ] Compute $h$ (attacking pairs) for an n-queens state and the best successor; perform steepest-ascent/descent steps.
- [ ] Define local maximum, ridge, plateau (shoulder); explain sideways moves and their limit.
- [ ] Compare stochastic, first-choice and random-restart hill climbing; expected restarts $1/p$.
- [ ] State the simulated annealing acceptance rule and compute $e^{\Delta E/T}$.
- [ ] Describe local beam search vs. random restart, and stochastic beam search.
- [ ] Compute GA fitness, roulette-wheel probabilities and single-point crossover children.

**Practice questions**

1. Run steepest-descent hill climbing from the 4-queens state $(1, 1, 1, 1)$ with leftmost-column, lowest-row tie-breaking.
2. A population has fitness values 10, 6, 3, 1. Give each roulette-wheel probability.
3. Why can simulated annealing escape a local maximum while hill climbing cannot?

> [!example]- Answer to question 2
> Total 20: 50%, 30%, 15%, 5%.

## Lecture 1.4 — Heuristic Functions

Notes: [[Library/artificial-intelligence/heuristic-functions|Lecture 1.4]]

**Checklist**

- [ ] Define and compute the effective branching factor $b^*$; interpret values near 1.
- [ ] Define dominance and prove that a dominating consistent heuristic never expands more nodes.
- [ ] Derive heuristics from relaxed problems (8-puzzle rule relaxations) and explain admissibility and consistency.
- [ ] Combine heuristics with $\max$; explain when a sum is allowed (disjoint PDBs).
- [ ] Explain how a pattern database is built and used; count its patterns.
- [ ] Describe metalevel learning and learning $h$ from solved instances.

**Practice questions**

1. A* generates 100 nodes for a solution at depth 6. Estimate $b^*$.
2. For the 8-puzzle, is $h(n) = h_2(n) + 1$ admissible? Is $h(n) = \lceil h_2(n) / 2 \rceil$ admissible, and is it dominated by $h_2$?
3. How many patterns would a PDB for tiles 1–3 plus the blank contain?

> [!example]- Answers
> 1. About 1.91 (solve $1 + b + \dots + b^6 = 101$).
> 2. No — at the goal it equals 1 > 0. Yes, and yes: it never exceeds $h_2$.
> 3. $9 \times 8 \times 7 \times 6 = 3{,}024$.

## Lecture 2.1 — Adversarial Search: Minimax and Alpha-Beta

Notes: [[Library/artificial-intelligence/adversarial-search|Lecture 2.1]]

**Checklist**

- [ ] Formulate a game ($S_0$, TO-MOVE, ACTIONS, RESULT, IS-TERMINAL, UTILITY).
- [ ] Compute minimax values bottom-up and name the best moves.
- [ ] Run alpha-beta by hand with $(\alpha, \beta)$ and list pruned leaves; explain the effect of move ordering.
- [ ] Back up utility vectors in a multiplayer tree.
- [ ] Write a weighted linear evaluation function; explain cutoff, quiescence, horizon effect, singular extension, forward pruning.
- [ ] Compute expectimax values; explain why magnitudes matter and when expectimax can prune.

**Practice questions**

1. Reverse the order of every node's children in the quiz tree of slide 25 and run alpha-beta again. How many leaves are evaluated?
2. A chance node has outcomes 4 and 8 with probability 1/2 each; another gives 6 for sure. Which does expectimax prefer, and does the answer change if utilities are cubed?

> [!example]- Answers to questions 1 and 2
> 1. 26 of the 27 leaves (vs. 10 in the original order); the root value is still 2. Ordering changes only the amount of work.
> 2. Both have expectation 6 (tie). Cubed: $0.5 \cdot 64 + 0.5 \cdot 512 = 288$ vs. $216$, so the gamble wins — magnitudes matter.

## Lecture 2.2 — Monte Carlo Tree Search

Notes: [[Library/artificial-intelligence/monte-carlo-tree-search|Lecture 2.2]]

**Checklist**

- [ ] Explain why minimax is impractical for large or stochastic games.
- [ ] Describe selection, expansion, simulation and backpropagation; tree vs. default policy.
- [ ] Compute UCB1/UCT with the **average** reward; explain exploration vs. exploitation and the role of $C$.
- [ ] Run MCTS iterations by hand, updating $t$ and $n$ along the path.
- [ ] Name the final-move rules (max, robust, max-robust, secure child).
- [ ] Describe how AlphaGo and AlphaZero evaluate leaves.

**Practice questions**

1. A parent has $N = 20$; child X has $t = 12$, $n = 15$; child Y has $t = 3$, $n = 4$. With $C = \sqrt{2}$, which child does UCB1 select?
2. Why is the robust child preferred to the max child for the final move?

> [!example]- Answer to question 1
> X: $0.8 + 1.414\sqrt{\ln 20 / 15} \approx 0.8 + 0.632 = 1.432$. Y: $0.75 + 1.414\sqrt{\ln 20 / 4} \approx 0.75 + 1.224 = 1.974$. Y is selected.

## Lecture 3 — Constraint Satisfaction Problems

Notes: [[Library/artificial-intelligence/constraint-satisfaction-problems|Lecture 3]]

**Checklist**

- [ ] Formulate a problem as $(X, D, C)$ and draw the constraint graph; classify constraints.
- [ ] Define consistent, complete, solution, partial solution.
- [ ] Enforce node and arc consistency; run AC-3 and state its complexity $O(cd^3)$.
- [ ] Explain commutativity ($d^n$ vs. $n! d^n$ leaves) and write BACKTRACK.
- [ ] Apply MRV, degree heuristic, LCV; trace forward checking and MAC; say which domains change (Quiz 04 style).
- [ ] Explain min-conflicts, tabu search, constraint weighting (self-study).
- [ ] Explain independent subproblems, tree-structured CSPs, cutset conditioning, symmetry breaking (self-study).

**Practice questions**

1. After $WA = red$ only, run AC-3 on the Australia map. Which domains change?
2. Formulate 8-queens as a CSP and give the size of the naive and the commutative search trees.
3. For the constraint graph of Quiz 04, which variable would the degree heuristic choose first?

> [!example]- Answers
> 1. Only NT and SA lose red (each keeps two colors, so no further propagation): $NT, SA \in \{green, blue\}$.
> 2. Variables $Q_1..Q_8$, domains $\{1..8\}$, pairwise row/diagonal constraints; naive $8! \cdot 8^8 \approx 6.8 \times 10^{11}$ leaves, commutative $8^8 = 16{,}777{,}216$.
> 3. A, B or C (degree 3 each); ties broken arbitrarily.

## Lecture 4.1 — Propositional Inference

Notes: [[Library/artificial-intelligence/propositional-logic|Lecture 4.1]]

**Checklist**

- [ ] Explain knowledge-based agents (KB, TELL/ASK, axioms, inference) and the Wumpus world PEAS.
- [ ] Define model, entailment, sound, complete, valid, satisfiable; state the deduction theorem and refutation principle.
- [ ] Decide entailment with a truth table (TT-ENTAILS).
- [ ] Prove with inference rules (Modus Ponens, And-Elimination, …) and logical equivalences.
- [ ] Convert to CNF in four steps; run resolution refutation to the empty clause.
- [ ] Recognize Horn/definite clauses; run forward and backward chaining.
- [ ] Run DPLL (early termination, pure symbol, unit clause); explain why WalkSAT is incomplete.

**Practice questions**

1. Is $(P \Rightarrow Q) \Rightarrow (\neg Q \Rightarrow \neg P)$ valid?
2. Prove by resolution: $\{A \lor B,\ \neg A \lor C,\ \neg B \lor C\} \models C$.
3. Convert $\neg(A \Rightarrow B) \lor C$ to CNF.

> [!example]- Answers
> 1. Yes — it is contraposition.
> 2. Add $\neg C$: resolve with $\neg A \lor C$ → $\neg A$; with $\neg B \lor C$ → $\neg B$; $A \lor B$ with $\neg A$ → $B$; $B$ with $\neg B$ → empty clause.
> 3. $\neg(\neg A \lor B) \lor C = (A \land \neg B) \lor C = (A \lor C) \land (\neg B \lor C)$.

## Lecture 4.2 — First-Order Logic and Inference

Notes: [[Library/artificial-intelligence/first-order-logic|Lecture 4.2]]

**Checklist**

- [ ] Explain objects, relations, functions, models and interpretations in FOL.
- [ ] Translate English to FOL with $\forall \Rightarrow$, $\exists \land$, nested quantifiers and equality.
- [ ] Apply UI/EI; explain propositionalization, Herbrand's theorem and semidecidability.
- [ ] Compute MGUs, including occur-check failures.
- [ ] Apply GMP; run FOL forward chaining to a fixed point and backward chaining with substitutions.
- [ ] Convert FOL to CNF (six steps, Skolem functions) and prove a goal by resolution refutation.

**Practice questions**

1. Translate "Every student who studies passes some course" using $Student(x)$, $Studies(x)$, $Course(c)$, $Passes(x, c)$.
2. $UNIFY(Q(x, g(x)), Q(h(y), g(h(A))))$?
3. Skolemize $\forall x \exists y \forall z \exists w\; P(x, y, z, w)$.

> [!example]- Answers
> 1. $\forall x\; Student(x) \land Studies(x) \Rightarrow \exists c\; Course(c) \land Passes(x, c)$.
> 2. $\{x/h(A), y/A\}$.
> 3. $\forall x \forall z\; P(x, F(x), z, G(x, z))$.

## Lecture 4.3 — Bayesian Networks

Notes: [[Library/artificial-intelligence/bayesian-networks|Lecture 4.3]]

**Checklist**

- [ ] Compute joint, marginal and conditional probabilities from a table.
- [ ] Draw a network from a causal description and write its factorization and CPTs.
- [ ] Compute a full joint entry as a product of CPT entries.
- [ ] Answer $P(X \mid \mathbf{e})$ by enumeration with normalization $\alpha$.
- [ ] Explain variable elimination: factors, pointwise product, summing out, ordering, irrelevant variables.
- [ ] Count CPT parameters ($n 2^k$) versus the FJPD ($2^n - 1$).
- [ ] Recognize chain, common-cause and common-effect independence patterns.

**Practice questions**

1. In the Mayan network, compute $P(+s)$.
2. In the fire network, how many parameters would be needed if *Alarm* also depended on *Smoke*?
3. Is $E$ independent of $M$ given $S$ in the Mayan network? Compute $P(+e \mid +s, +m)$.

> [!example]- Answers
> 1. $\sum_{e,m} P(e)P(m)P(+s \mid e, m) = 0.4(0.1 \cdot 1.0 + 0.9 \cdot 0.8) + 0.6(0.1 \cdot 0.3 + 0.9 \cdot 0.1) = 0.328 + 0.072 = 0.4$.
> 2. Alarm would have 3 parents: $2^3 = 8$ rows instead of 4, so $12 + 4 = 16$.
> 3. No. $P(+e \mid +s, +m) = \frac{0.4 \cdot 1.0}{0.4 \cdot 1.0 + 0.6 \cdot 0.3} = 0.4 / 0.58 \approx 0.690 \ne 0.4$.

## Lecture 5.1 — Machine Learning: Basic Concepts

Notes: [[Library/artificial-intelligence/machine-learning-basics|Lecture 5.1]]

**Checklist**

- [ ] Define machine learning and give the three reasons for learning agents.
- [ ] Distinguish supervised, unsupervised, semi-supervised and reinforcement learning by their training signal.
- [ ] Distinguish regression vs. classification, binary vs. multi-class, single- vs. multi-label.
- [ ] Name unsupervised tasks (clustering, dimensionality reduction, association analysis, outlier detection).

**Practice question**

1. For each, name the learning family and task: (a) grouping customers by purchase history; (b) predicting a patient's blood pressure from records; (c) a game agent improving from wins and losses; (d) labeling 100 of 10,000 X-ray images and training on all of them.

> [!example]- Answer
> (a) unsupervised, clustering; (b) supervised, regression; (c) reinforcement learning; (d) semi-supervised (classification).

## Lecture 5.2 — ID3 Decision Tree

Notes: [[Library/artificial-intelligence/id3-decision-tree|Lecture 5.2]]

**Checklist**

- [ ] Define hypothesis, hypothesis space, consistency, Ockham's razor and generalization.
- [ ] State the four cases of LEARN-DECISION-TREE and what each returns (case 3 uses the parent's plurality).
- [ ] Compute entropy, average entropy (AE) and information gain (IG); know that the largest IG is the smallest AE at a node.
- [ ] Build an ID3 tree by hand for a dataset of 6–14 examples.

**Practice questions**

1. A node has 4 positive and 4 negative examples. Attribute A splits it into 4+/0− and 0+/4−; attribute B splits it into 3+/1− and 1+/3−. Compute IG for both.
2. In the restaurant data, which attributes tie for the best gain inside Patrons = Full, and what is that gain?

> [!example]- Answers
> 1. $H = 1$. A: AE = 0, IG = 1. B: AE = $\tfrac{4}{8}(0.811) + \tfrac{4}{8}(0.811) = 0.811$, IG = 0.189. A is chosen.
> 2. Hungry, Price, Reservation, Type and WaitEstimate, each with gain $0.918 - \tfrac{4}{6} = 0.252$; taking the first in attribute order gives Hungry, as on S17.

## Lecture 6.1 — Multi-Layer Perceptron

Notes: [[Library/artificial-intelligence/multi-layer-perceptron|Lecture 6.1]]

**Checklist**

- [ ] Map soma, dendrite, axon and synapse to neuron, input, output and weight.
- [ ] Compute a perceptron's output and apply $w_i \leftarrow w_i - \eta x_i (Y - Y_d)$; explain why XOR is not linearly separable.
- [ ] Run a forward pass with sigmoid units, then compute $\delta_k$, $\delta_j$ and the weight and bias gradients.
- [ ] Explain plateaus, saddle points and local minima, and how tanh, momentum and an adaptive learning rate help.

**Practice questions**

1. A perceptron has $w = (0.5, 0.5)$, $b = -0.7$, $\eta = 0.1$. Which Boolean function does it compute? Apply one update for the example $x = (1, 0)$, $Y_d = 1$.
2. A sigmoid output unit has $a_k = 0.8$ and target $t_k = 1$, and receives $a_j = 0.5$ from a hidden unit. Compute $\delta_k$ and $\partial E/\partial w_{jk}$.

> [!example]- Answers
> 1. $0.5 + 0.5 - 0.7 \ge 0$ only for $(1, 1)$: AND. For $x = (1, 0)$: $0.5 - 0.7 < 0$ gives $Y = 0$ and $e = Y - Y_d = -1$, so $w_1 \leftarrow 0.5 - 0.1 \cdot 1 \cdot (-1) = 0.6$ and $w_2$ stays 0.5.
> 2. $\delta_k = (0.8 - 1)(0.8)(0.2) = -0.032$; $\partial E/\partial w_{jk} = \delta_k a_j = -0.016$.

## Lecture 7.1 — Convolutional Neural Networks (site label)

Notes: [[Library/artificial-intelligence/convolutional-neural-networks|CNN]]; source: `Lecture5-P4-CNN (local teaching source)`, S1–S38. The site's “7.1” follows MLP; the source filename uses `5-P4`.

> [!note] Supplementary — self-study scope
> These are practice prompts derived from the lecture, not claims about examination content or requirements. The note separates added examples and corrections from the original slides.

**Checklist**

- [ ] Trace a sliding filter through every position; sum across input channels before adding one bias per filter.
- [ ] Distinguish stride, dilation and padding; calculate spatial output dimensions using a floor for complete windows.
- [ ] Count convolution and FC parameters, and explain why ordinary pooling has none.
- [ ] Trace receptive fields through stacked layers; distinguish filter size from original-input coverage.
- [ ] Explain ReLU, pooling, flatten, softmax and cross-entropy as separate operations; identify the S23–S25 formula corrections.
- [ ] Compare AlexNet, VGG and residual connections, then distinguish frozen feature extraction from fine-tuning.

**Supplementary practice questions**

1. On input 8×8×3, apply four 3×3 filters with stride 1 and no padding, then 2×2 max pooling with stride 2, flatten, and an FC layer with three outputs. Give each shape and the total number of learned parameters, including biases.
2. Compute the receptive field after two 3×3 layers with strides 1 then 1. Repeat with strides 2 then 1.
3. With target y=0 and predicted class-1 probability p=0.25, calculate binary cross-entropy. What is wrong with the printed S24 softmax denominator?

> [!question]- Supplementary — answers
> 1. Conv 6×6×4 with 112 parameters; pooling 3×3×4 with 0; flatten 36 with 0; FC 3 with 111. Total 223. A following softmax adds 0 parameters.
> 2. R=5, then R=7 for the second stride configuration. The first stride-2 layer still sees a 3×3 patch, but neighboring responses are two original-input cells apart.
> 3. $-\ln(0.75)\approx0.287682$. Binary cross-entropy negates both weighted log terms. Softmax must divide by the sum of exponentials, not the sum of raw scores.

## Lecture 7.2 — Graph Neural Networks

[[Library/artificial-intelligence/graph-neural-networks|GNN]] · S20–S47, S49–S59

- [ ] Choose node, edge or graph output before deciding where to pool.
- [ ] Trace two synchronous layers and distinguish over-squashing from over-smoothing.
- [ ] Normalize node2vec weights using distance from the previous node.

**Supplementary practice**

1. On the undirected line A–B–C, start with $(0,6,0)$. Take the mean including self. Find two consecutive output rows.
2. After A → B, set $p=2,q=1$ with equal edge weights. Find the probability of moving to C.

> [!question]- Supplementary — answers
> 1. $(3,2,3)$ then $(5/2,8/3,5/2)$. All nodes read the previous row.
> 2. The return weight is $1/2$ and the outward weight is 1, giving $1/(1+1/2)=2/3$.

## Lecture 8 — Reinforcement Learning

[[Library/artificial-intelligence/reinforcement-learning|RL]] · S14–S35, S40–S54

- [ ] Compute one return, then average over the possible paths under a policy.
- [ ] Distinguish a maximizing action from its value and use the appropriate discount.
- [ ] Compare greedy, ε-greedy and UCB1 on the same observations.

**Supplementary practice**

1. An action costs 2 now. With probability 0.8 it leads to a reward of 10 one step later, otherwise nothing follows. At $\gamma=0.75$, should you prefer it to a certain immediate 5?
2. Two arms have equal sample means with 4 and 16 pulls. Compare their UCB1 bonuses at the same round.

> [!question]- Supplementary — answers
> 1. Choose 5. The alternative has value $-2+0.75(0.8)(10)=4$. The cost applies to both branches.
> 2. The first bonus is $\sqrt{16/4}=2$ times the second. UCB1 chooses the first arm.

## Easily confused pairs

| Pair | The difference | Lecture |
| --- | --- | --- |
| acting humanly vs acting rationally | behave like a person (Turing test) vs do the right thing (rational agent) | [[Library/artificial-intelligence/introduction-to-ai\|L0]] |
| state vs node | a world configuration vs a search-tree record with parent, action, path cost | [[Library/artificial-intelligence/search-problem-formulation\|L1.1]] |
| tree search vs graph search | no repeated-state check vs a reached table | [[Library/artificial-intelligence/search-problem-formulation\|L1.1]] |
| BFS vs UCS | shallowest first (optimal for equal costs) vs cheapest path first | [[Library/artificial-intelligence/global-search\|L1.2]] |
| early vs late goal test | when generated vs when popped (required for UCS and A*) | [[Library/artificial-intelligence/global-search\|L1.2]] |
| GBFS vs A* | f = h (fast, not optimal) vs f = g + h (optimal with admissible h) | [[Library/artificial-intelligence/global-search\|L1.2]] |
| admissible vs consistent | never overestimates vs h(n) ≤ c(n, a, n′) + h(n′); consistent ⇒ admissible | [[Library/artificial-intelligence/global-search\|L1.2]] |
| fitness vs cost h | higher is better vs lower is better | [[Library/artificial-intelligence/local-search\|L1.3]] |
| local beam search vs k restarts | shared successor pool vs independent runs | [[Library/artificial-intelligence/local-search\|L1.3]] |
| relaxed problem vs abstraction | same states, more actions vs fewer details | [[Library/artificial-intelligence/heuristic-functions\|L1.4]] |
| minimax vs expectimax | worst case (adversary) vs average case (chance) | [[Library/artificial-intelligence/adversarial-search\|L2.1]] |
| α vs β | best for MAX so far vs best for MIN so far | [[Library/artificial-intelligence/adversarial-search\|L2.1]] |
| tree policy vs default policy | UCT inside the stored tree vs random rollout beyond it | [[Library/artificial-intelligence/monte-carlo-tree-search\|L2.2]] |
| forward checking vs MAC | prune neighbours of the assigned variable vs full arc consistency | [[Library/artificial-intelligence/constraint-satisfaction-problems\|L3]] |
| MRV vs LCV | which variable next vs which value first | [[Library/artificial-intelligence/constraint-satisfaction-problems\|L3]] |
| entailment vs derivation | true in all models of KB vs produced by a procedure | [[Library/artificial-intelligence/propositional-logic\|L4.1]] |
| valid vs satisfiable | true in all models vs true in some model | [[Library/artificial-intelligence/propositional-logic\|L4.1]] |
| sound vs complete | derives only entailed sentences vs derives all of them | [[Library/artificial-intelligence/propositional-logic\|L4.1]] |
| ∀ with ⇒ vs ∃ with ∧ | universal rule vs existential fact | [[Library/artificial-intelligence/first-order-logic\|L4.2]] |
| Skolem constant vs Skolem function | ∃ outside any ∀ vs ∃ inside a ∀ | [[Library/artificial-intelligence/first-order-logic\|L4.2]] |
| independence vs conditional independence | unconditionally vs given another variable | [[Library/artificial-intelligence/bayesian-networks\|L4.3]] |
| enumeration vs variable elimination | sum everything vs reuse factors; same answer | [[Library/artificial-intelligence/bayesian-networks\|L4.3]] |
| regression vs classification | numeric output vs categorical output | [[Library/artificial-intelligence/machine-learning-basics\|L5.1]] |
| multi-class vs multi-label | one label out of many vs several labels at once | [[Library/artificial-intelligence/machine-learning-basics\|L5.1]] |
| case 3 vs case 4 of ID3 | no examples: parent plurality vs no attributes: current plurality | [[Library/artificial-intelligence/id3-decision-tree\|L5.2]] |
| perceptron vs MLP | one linear boundary vs hidden layers (learns XOR) | [[Library/artificial-intelligence/multi-layer-perceptron\|L6.1]] |
| epoch vs iteration | one pass over the data vs one weight update | [[Library/artificial-intelligence/multi-layer-perceptron\|L6.1]] |
| stride vs dilation | window-position step vs spacing within one filter window | [[Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |
| parameter vs activation | learned shared value vs input-dependent response | [[Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |
| frozen vs fine-tuned | pretrained weights unchanged vs selected pretrained weights updated | [[Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |

## Formula sheet

$$
\text{PathCost} = \sum_{i=1}^{k} \textit{Action-Cost}(s_{i-1}, a_i, s_i)
\qquad
1 + b + b^2 + \cdots + b^d = O(b^d)
$$

$$
f_{\text{UCS}} = g, \quad f_{\text{GBFS}} = h, \quad f_{\text{A*}} = g + h, \quad f_{\text{WA*}} = g + W h
\qquad
h(n) \le h^*(n), \quad h(n) \le c(n, a, n') + h(n')
$$

$$
P(\text{accept}) = e^{\Delta E / T} \ (\Delta E \le 0), \qquad P(\text{select } i) = \frac{Fit(i)}{\sum_j Fit(j)}, \qquad Fit = \binom{n}{2} - h
$$

$$
N + 1 = \sum_{i=0}^{d} (b^*)^i, \qquad h(n) = \max\{h_1(n), \dots, h_m(n)\}
$$

$$
\text{Eval}(s) = \sum_i w_i f_i(s), \qquad \text{EXP}(c) = \sum_{s'} P(s') \, \text{value}(s'), \qquad \text{alpha-beta best case } O(b^{m/2})
$$

$$
\text{UCB1}_i = \frac{t_i}{n_i} + C \sqrt{\frac{\ln N}{n_i}}
$$

$$
\text{AC-3: } O(cd^3), \qquad \text{backtracking leaves: } d^n, \qquad \text{tree CSP: } O(nd^2), \qquad \text{independent subproblems: } O(d^c \, n/c)
$$

$$
\alpha \models \beta \iff M(\alpha) \subseteq M(\beta) \iff (\alpha \Rightarrow \beta) \text{ valid} \iff (\alpha \land \neg\beta) \text{ unsatisfiable}
$$

$$
P(x_1, \dots, x_n) = \prod_i P(x_i \mid parents(X_i)), \qquad P(X \mid \mathbf{e}) = \alpha \sum_{\mathbf{y}} P(X, \mathbf{e}, \mathbf{y})
$$

$$
H(V) = -\sum_k P(v_k)\log_2 P(v_k), \qquad AE(A) = \sum_{v} \frac{|S_v|}{|S|}\, H(S_v), \qquad IG(A) = H(S) - AE(A)
$$

$$
\Delta w_i = \eta\, x_i\, (Y - Y_d), \qquad g'(z) = g(z)\big(1 - g(z)\big), \qquad \delta_k = (a_k - t_k)\, g_k'(z_k), \qquad \delta_j = g_j'(z_j) \sum_k \delta_k w_{jk}, \qquad w \leftarrow w - \eta\, \delta\, a_{\text{in}}
$$

> [!note] Supplementary — CNN calculation reference
> For a non-dilated convolution with complete windows and biases enabled (S18–S21). For dilation, replace F with the effective filter width. The last two formulas correct S24–S25; see the CNN note for the source comparison and ELU correction.
>
> $$
> O=\left\lfloor\frac{I-F+P_{\mathrm{start}}+P_{\mathrm{end}}}{S}\right\rfloor+1,\qquad
> N_{\mathrm{conv}}=(F^2C+1)K,\qquad N_{\mathrm{FC}}=(N_{\mathrm{in}}+1)N_{\mathrm{out}}.
> $$
>
> $$
> R_k=1+\sum_{j=1}^{k}(F_j-1)\prod_{i=0}^{j-1}S_i,\quad S_0=1,\qquad
> p_i=\frac{e^{z_i}}{\sum_j e^{z_j}},\qquad
> L=-\left[y\ln p+(1-y)\ln(1-p)\right].
> $$

Back to [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]].
