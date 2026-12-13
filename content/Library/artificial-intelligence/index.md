---
title: Artificial Intelligence Foundations
note_id: subject-artificial-intelligence
lang: en
type: subject
sources:
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus)
created: 2026-12-08
modified: 2026-12-13
content_status: draft
review_status: unreviewed
tags:
  - artificial-intelligence
  - course
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Published draft
> This note is incomplete; its original status is retained in the owner-requested restoration.


> [!info] Status
> Course structure taken from the course syllabus (`Artificial Intelligence Foundations syllabus (local source)`). Lecture notes are being written in the order of the teaching plan; topics without a link have no notes yet.

## Course overview

Artificial Intelligence Foundations introduces Artificial Intelligence from the perspective of a **rational agent** (syllabus §2). The content is organized in three parts that follow the growth of an agent's capabilities:

- **Part I — Search:** how agents accomplish tasks with search strategies across different environments, including multiple agents and complex state spaces.
- **Part II — Knowledge reasoning:** algorithms such as forward/backward chaining and resolution for reasoning over a logic-based knowledge base; separating knowledge from inference makes the agent adaptable.
- **Part III — Machine learning:** techniques such as decision trees and neural networks that let the agent operate autonomously.

The syllabus lists Data Structures and Algorithms as the prior course, and Python as the programming language for labs and projects (syllabus §1, §6, §8).

## Learning objectives

Course goals (syllabus §3):

- **G1** — Apply AI concepts in the right context and interpret AI from different aspects.
- **G2** — Demonstrate simple AI agents using the approaches introduced in the course.
- **G3** — Manipulate tools and libraries for developing AI agents.
- **G4** — Promote personal aptitudes of logical thinking and communication.

Selected course outcomes (syllabus §4): formulate a problem from the perspective of a search agent (G2.1); appraise search strategies according to the problem formulation (G2.2); represent a complex world and reason with logic and probability (G2.3); explain the fundamental concepts of machine learning (G2.4); illustrate ID3 decision trees and multi-layer perceptrons on prepared datasets (G2.5).

## Table of contents

Topics in the order of the syllabus teaching plan (§5). Slide decks are the files available for each topic.

| # | Topic (syllabus) | Slide deck(s) | Notes |
| --- | --- | --- | --- |
| 0 | Introduction to AI | `Lecture0-Introduction To AI (local teaching source)` | [[Library/artificial-intelligence/introduction-to-ai\|Lecture 0]] |
| 1.1 | Problem solving by search: problem formulation | `Lecture1-P1-Search Problem Formulation (local teaching source)` | [[Library/artificial-intelligence/search-problem-formulation\|Lecture 1.1]] |
| 1.2 | Global search | `Lecture1-P2-Global Search (local teaching source)` | [[Library/artificial-intelligence/global-search\|Lecture 1.2]] |
| 1.3 | Local search | `Lecture1-P3-Local Search (local teaching source)` | [[Library/artificial-intelligence/local-search\|Lecture 1.3]] |
| 1.4 | Heuristic functions | `Lecture1-P4-Heuristic Functions (local teaching source)` | [[Library/artificial-intelligence/heuristic-functions\|Lecture 1.4]] |
| 2.1 | Adversarial search (minimax) | `Lecture2-P1-Minimax (local teaching source)` | [[Library/artificial-intelligence/adversarial-search\|Lecture 2.1]] |
| 2.2 | Monte-Carlo tree search (MCTS) | `Lecture2-P2-MCTS (local teaching source)` | [[Library/artificial-intelligence/monte-carlo-tree-search\|Lecture 2.2]] |
| 3 | Constraint satisfaction problems | `Lecture3-Constraint Satisfaction Problems (local teaching source)` | [[Library/artificial-intelligence/constraint-satisfaction-problems\|Lecture 3]] |
| 4.1 | Logical inference with propositional logic | `Lecture4-P1-PL-based Logical Agents (local teaching source)` | [[Library/artificial-intelligence/propositional-logic\|Lecture 4.1]] |
| 4.2 | Logical inference with first-order logic | `Lecture4-P2-FOL-based Logical Agents (local teaching source)` | [[Library/artificial-intelligence/first-order-logic\|Lecture 4.2]] |
| 4.3 | Bayesian networks for uncertain inference | `Lecture4-P3-Bayesian Network (local teaching source)` | [[Library/artificial-intelligence/bayesian-networks\|Lecture 4.3]] |
| 5.1 | Machine learning: basic concepts | `Lecture5-P1-Machine Learning (local teaching source)` | [[Library/artificial-intelligence/machine-learning-basics\|Lecture 5.1]] |
| 5.2 | ID3 decision tree | `Lecture5-P2-ID3 (local teaching source)` | [[Library/artificial-intelligence/id3-decision-tree\|Lecture 5.2]] |
| 6.1 | Multi-layer perceptron | `Lecture6-P1-MLP (local teaching source)` | [[Library/artificial-intelligence/multi-layer-perceptron\|Lecture 6.1]] |
| 7.1 (site) | Convolutional neural network | `Lecture5-P4-CNN (local teaching source)` | [[Library/artificial-intelligence/convolutional-neural-networks\|CNN]] |
| 7.2 (site) | Graph Neural Networks | Local lecture | [[Library/artificial-intelligence/graph-neural-networks\|GNN]] |
| 8 (site) | Reinforcement Learning | Local lecture | [[Library/artificial-intelligence/reinforcement-learning\|RL]] |
| — | Recent advances in AI; review | no slide deck available | — |

The numbers 7.1, 7.2 and 8 indicate the reading order on this site after MLP.

## Lecture notes

- [[Library/artificial-intelligence/introduction-to-ai|Lecture 0 — Introduction to Artificial Intelligence]]
- [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1 — Search Problem Formulation]]
- [[Library/artificial-intelligence/global-search|Lecture 1.2 — Global Search Strategies]]
- [[Library/artificial-intelligence/local-search|Lecture 1.3 — Local Search Strategies]]
- [[Library/artificial-intelligence/heuristic-functions|Lecture 1.4 — Heuristic Functions]]
- [[Library/artificial-intelligence/adversarial-search|Lecture 2.1 — Adversarial Search: Minimax and Alpha-Beta Pruning]]
- [[Library/artificial-intelligence/monte-carlo-tree-search|Lecture 2.2 — Monte Carlo Tree Search]]
- [[Library/artificial-intelligence/constraint-satisfaction-problems|Lecture 3 — Constraint Satisfaction Problems]]
- [[Library/artificial-intelligence/propositional-logic|Lecture 4.1 — Knowledge-Based Agents and Propositional Inference]]
- [[Library/artificial-intelligence/first-order-logic|Lecture 4.2 — First-Order Logic and First-Order Inference]]
- [[Library/artificial-intelligence/bayesian-networks|Lecture 4.3 — Bayesian Networks]]
- [[Library/artificial-intelligence/machine-learning-basics|Lecture 5.1 — Machine Learning: Basic Concepts]]
- [[Library/artificial-intelligence/id3-decision-tree|Lecture 5.2 — ID3 Decision Tree]]
- [[Library/artificial-intelligence/multi-layer-perceptron|Lecture 6.1 — Multi-Layer Perceptron]]
- [[Library/artificial-intelligence/convolutional-neural-networks|Lecture 7.1 — Convolutional Neural Networks]]
- [[Library/artificial-intelligence/graph-neural-networks|Lecture 7.2 — Graph Neural Networks]]
- [[Library/artificial-intelligence/reinforcement-learning|Lecture 8 — Reinforcement Learning]]

## Exercises and worked examples

Exercises are kept inside each lecture note, next to the material they practise:

- Lecture 1.1: formulating the Tower of Hanoi (Quiz 01) and drawing its search tree (Quiz 02), with worked answers; a Python implementation of best-first search on the Romania map.
- Lecture 1.2: BFS, UCS, DFS, GBFS and A* traces on the slide quiz graph (Quizzes 01–04 and the A* quizzes) with worked answers; admissible heuristics for the 8-puzzle; a runnable Python implementation of all strategies.
- Lecture 1.3: hill climbing on 4-queens (Quiz 01) and fitness-proportional selection (Quiz 02) with worked answers; a Python experiment reproducing the 14% / 94% 8-queens success rates.
- Lecture 1.4: computing the effective branching factor; building a 15,120-entry pattern database for the 8-puzzle in Python.
- Lecture 2.1: minimax and alpha-beta on the 27-leaf quiz tree (Quizzes 01–02), expectimax (Quiz 03) and expectimax pruning, with worked answers and Python code.
- Lecture 2.2: UCB1 calculations (Quiz 01) and one MCTS iteration (Quiz 02) with worked answers; a check of the slide walkthrough; MCTS with UCT on Nim in Python.
- Lecture 3: timetable CSP with arc consistency, Lucas magic square, map coloring, FC vs. AC (Quizzes 01–04) with worked answers; AC-3 and backtracking (MRV, degree, LCV, forward checking) in Python.
- Lecture 4.1: model checking, validity/satisfiability, CNF conversion, resolution refutation, forward/backward chaining and DPLL (Quizzes 01–06) with worked answers and Python code.
- Lecture 4.2: writing FOL sentences, MGUs, forward/backward chaining on the kinship KB, resolution proofs (Quizzes 01–05) with worked answers; unification and chaining in Python.
- Lecture 4.3: network modelling (Snuffles, rainy city), exact inference on the Mayan network (Quizzes 01–02), wet grass, fire diagnosis, variable elimination; enumeration in Python.
- Lecture 5.1: regression, classification and k-means on small datasets in Python.
- Lecture 5.2: entropy and information gain for every restaurant attribute (with corrected slide values), the weather tree level by level, Quiz 01 (virus files), ID3 in Python.
- Lecture 6.1: perceptron training on AND step by step, the XOR network of Quiz 03, forward and backward passes on the 3-2-3 quiz network, a gradient check and XOR training in Python.
- Lecture 7.1 (site label): convolution by hand, the highlighted S8 multi-channel calculation, shape/parameter and receptive-field checks, a complete Python forward pass, and explicit corrections to the ELU, softmax and binary cross-entropy formulas.
- Lecture 7.2 — Trace two message-passing rounds, check permutation equivariance and compute a node loss and node2vec probabilities.
- Lecture 8 — Check Bellman values against trajectory probabilities, derive UCB1 and simulate a ten-arm bandit in Python.

## Projects

Theory notes for the course projects (no solutions): see [[Library/artificial-intelligence/project-theory/index|Artificial Intelligence Foundations projects]].

- [[Library/artificial-intelligence/project-theory/graph-neural-networks|Project 2 — Graph Neural Networks: Theory]]

## Exam preparation

See [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]] for a per-lecture checklist and practice questions.

## References

- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 (textbook, syllabus §8).
- Lê Hoài Bắc and Tô Hoài Việt, *Giáo trình Cơ sở Trí tuệ nhân tạo*, Khoa Công nghệ Thông tin, NXB Khoa học Kỹ thuật, 2014 (textbook, syllabus §8).
- Richard S. Sutton and Andrew G. Barto, *Reinforcement Learning: An Introduction*, 2nd ed., MIT Press, 2018 (other reading, syllabus §8).

## Additional independent example

- [[Library/artificial-intelligence/convolution-arithmetic|Convolution and pooling arithmetic]]
