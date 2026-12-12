---
title: Lecture 4.1 — Knowledge-Based Agents and Propositional Inference
note_id: artificial-intelligence-propositional-logic
lang: en
type: article
order: 41
sources:
  - Lecture4-P1-PL-based Logical Agents (local teaching source) (slides 1–89)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §2, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 7"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - logic
  - knowledge-representation
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture4-P1-PL-based Logical Agents (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Notation.** $\neg$ not, $\land$ and, $\lor$ or, $\Rightarrow$ implies, $\Leftrightarrow$ if and only if. Precedence (highest first): $\neg, \land, \lor, \Rightarrow, \Leftrightarrow$.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Search agents only know what is encoded in their states and actions. A **knowledge-based agent** stores facts about the world in a **knowledge base** and **reasons** with them to conclude things it has never directly observed: in the Wumpus world, "there is a breeze here, so a pit must be next to me". This lecture introduces the simplest language for such reasoning, **propositional logic**: its syntax and meaning (models, **entailment**), and several ways to decide whether a conclusion follows: checking every model with a truth table, applying inference rules, **resolution** on clauses in **CNF**, **forward and backward chaining** for Horn clauses, and the SAT solvers **DPLL** and **WalkSAT**. Exams usually ask you to convert to CNF, prove entailment by resolution, check validity or satisfiability with a truth table, and run forward or backward chaining.

This lecture opens **Part II — Knowledge reasoning** of Artificial Intelligence Foundations: algorithms such as forward/backward chaining and resolution let an agent reason over a logical knowledge base, separating knowledge from inference (syllabus §2; §5 week 5, "Logical inference with propositional logic"). Contents (S2): knowledge-based agents; the Wumpus world; inference with propositional logic; propositional theorem proving (resolution, forward and backward chaining); effective propositional model checking (DPLL, WalkSAT).

**Learning objectives.** After this lecture you should be able to:

- explain what a knowledge-based agent is and why logic is useful for it;
- write a propositional knowledge base for the Wumpus world;
- define models, entailment, soundness, completeness, validity and satisfiability;
- decide entailment by model checking (truth tables) and by inference rules;
- convert sentences to CNF and prove entailment by resolution refutation;
- run forward and backward chaining on definite clauses, and DPLL/WalkSAT on CNF.

**Roadmap.**

1. Knowledge-based agents (§1).
2. The Wumpus world (§2).
3. Propositional logic: syntax, semantics, models, entailment (§3).
4. Model checking with truth tables (§4).
5. Theorem proving: inference rules, validity and satisfiability, resolution, CNF, refutation (§5).
6. Horn clauses: forward and backward chaining (§6).
7. Efficient model checking: DPLL and WalkSAT (§7).
8. Choosing an inference method (§8).
9. Python code (§9, supplementary).

**Before you start:** [[Library/artificial-intelligence/introduction-to-ai|Lecture 0]] (agents). You need the Boolean connectives AND, OR, NOT and truth tables.

## 1. Knowledge-based agents

**Problem-solving agents know things only in a limited, inflexible sense** (S4): they know the available actions and their results, but not general facts — an 8-puzzle agent does not "know" that two tiles cannot occupy the same space. The factored representation of CSPs already lets parts of an agent work domain-independently (S4).

**Knowledge-based (KB) agents** reason over an internal representation of knowledge to decide what to do (S5). Supported by **logic**, they can combine and recombine information for many purposes, accept new tasks as explicitly described goals, become competent by learning new knowledge, and adapt to changes by updating the relevant knowledge (S5).

- **Knowledge base (KB):** a set of **sentences**, each an assertion about the world; an **axiom** is a sentence not derived from others (S6).
- **Inference:** deriving new sentences from old ones; the agent **TELLs** the KB new sentences and **ASKs** it what is known (S6).

Slide 7's toy example: the agent perceives $A$ and $\neg C$; the KB contains $A \Rightarrow (B \lor C)$; inference derives $B$, which is added to the KB (S7).

## 2. The Wumpus world

**PEAS description** (S9):

- **Environment:** a $4 \times 4$ grid of rooms; the agent starts at $[1,1]$ facing right; gold and the Wumpus are placed at random; each square can be a pit with probability 0.2 (the textbook excludes the start square).
- **Performance measure:** $+1000$ for climbing out with the gold, $-1000$ for death, $-1$ per step, $-10$ for using the arrow; the game ends when the agent dies or climbs out.
- **Actuators:** *Forward*, *TurnLeft*/*TurnRight* by 90°, *Grab*, *Shoot*, *Climb*.
- **Sensors:** *Stench*, *Breeze*, *Glitter*, *Bump*, *Scream*; a percept is a 5-tuple, e.g. $[Stench, Breeze, None, None, None]$.

**Exploring** (S10–S13): at $[1,1]$ there is no breeze or stench, so $[1,2]$ and $[2,1]$ are OK. In $[2,1]$ the agent feels a **breeze**, so there is a pit in $[2,2]$ or $[3,1]$. It goes back and to $[1,2]$, where it smells a **stench** but feels no breeze: the Wumpus must be in $[1,3]$ (not $[1,1]$, not $[2,2]$ since $[2,1]$ had no stench), and $[2,2]$ has no pit, so the pit is in $[3,1]$. It then moves safely to $[2,2]$ and $[2,3]$, where it perceives stench, breeze and **glitter** — the gold (S13).

A propositional Wumpus agent needs a KB of **64 distinct proposition symbols and 155 sentences** (S14), e.g. $\neg P_{1,1}$, $\neg W_{1,1}$, $B_{x,y} \Leftrightarrow (P_{x,y+1} \lor P_{x,y-1} \lor P_{x+1,y} \lor P_{x-1,y})$, $S_{x,y} \Leftrightarrow (W_{x,y+1} \lor \dots)$, "at least one Wumpus" $W_{1,1} \lor W_{1,2} \lor \dots \lor W_{4,4}$, and "at most one Wumpus" $\neg W_{1,1} \lor \neg W_{1,2}$, … for every pair.

> [!note] Supplementary — counting the sentences
> 16 squares × 4 symbol types ($P, W, B, S$) = 64 symbols. Sentences: 2 start facts ($\neg P_{1,1}, \neg W_{1,1}$), 16 breeze and 16 stench biconditionals, 1 "at least one Wumpus", and $\binom{16}{2} = 120$ "at most one Wumpus" clauses: $2 + 16 + 16 + 1 + 120 = 155$.

## 3. Propositional logic

### 3.1 Syntax

Atomic sentences are proposition symbols (and $True$, $False$); complex sentences are built with $\neg, \land, \lor, \Rightarrow, \Leftrightarrow$ and parentheses. A **literal** is an atomic sentence $P$ or a negated atomic sentence $\neg P$ (S16).

### 3.2 Semantics, models and entailment

- A **model** is a mathematical abstraction that fixes the truth value of every relevant sentence — e.g. every assignment of real numbers to $x, y$ for $x + y = 4$. If $\alpha$ is true in model $m$, $m$ **satisfies** $\alpha$ ($m$ is a model of $\alpha$); $M(\alpha)$ is the set of all models of $\alpha$ (S17).
- In propositional logic a model assigns true/false to each symbol: $\{P_{1,2}, P_{2,2}, P_{3,1}\}$ give $2^3 = 8$ models, e.g. $m_1 = \{P_{1,2} = false, P_{2,2} = false, P_{3,1} = true\}$ (S18). Truth is evaluated recursively; in $m_1$: $\neg P_{1,2} \land (P_{2,2} \lor P_{3,1}) = true \land (false \lor true) = true$ (S18).
- **Entailment** (S19): $\alpha \models \beta$ iff $\beta$ is true in every model where $\alpha$ is true, i.e. $M(\alpha) \subseteq M(\beta)$. Example: $x = 0$ entails $xy = 0$ (but not conversely: $xy = 0$ also holds when $y = 0$).
- In the Wumpus world after the first steps, $KB \models \alpha_1$ = "no pit in $[1,2]$", but $KB \not\models \alpha_2$ = "no pit in $[2,2]$" (S20).

**Sound and complete inference** (S21). Write $KB \vdash_i \alpha$ if procedure $i$ derives $\alpha$ from $KB$.

- $i$ is **sound** if $KB \vdash_i \alpha$ implies $KB \models \alpha$ (it derives only entailed sentences).
- $i$ is **complete** if $KB \models \alpha$ implies $KB \vdash_i \alpha$ (it derives every entailed sentence).

Logical reasoning must ensure that new configurations represent aspects of the world that actually follow from those the old configurations represent (S22: "Socrates is a man; all men are mortal; Socrates is mortal").

### 3.3 A simple Wumpus knowledge base

Symbols for each square $[i, j]$: $P_{i,j}$ pit, $W_{i,j}$ Wumpus, $B_{i,j}$ breeze, $S_{i,j}$ stench (S23). After visiting $[1,1]$ and $[2,1]$:

$$
\begin{aligned}
R_1 &: \neg P_{1,1} \\
R_2 &: B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1}) \\
R_3 &: B_{2,1} \Leftrightarrow (P_{1,1} \lor P_{2,2} \lor P_{3,1}) \\
R_4 &: \neg B_{1,1} \\
R_5 &: B_{2,1}
\end{aligned}
$$

Three ways to answer $KB \models \alpha$? (S24): **model checking** (inference by enumeration), **inference rules** (theorem proving), and **resolution refutation** (conversion to an unsatisfiability problem).

> [!question]- Check yourself — entailment
> - What does $KB \models \alpha$ mean? *α is true in every model in which KB is true: $M(KB) \subseteq M(\alpha)$ (S17–S22).*
> - When is $\alpha \Rightarrow \beta$ true? *Whenever α is false or β is true; it is false only for α true, β false.*

## 4. Model checking

Check whether $\alpha$ is true in every model in which $KB$ is true (S25). The KB above has 7 symbols, so $2^7 = 128$ models; a truth table shows "no pit in $[1,2]$" holds in all of them where the KB is true (S25).

```text
function TT-ENTAILS?(KB, α) returns true or false
  inputs: KB, the knowledge base, a sentence in propositional logic
          α, the query, a sentence in propositional logic
  symbols ← a list of the proposition symbols in KB and α
  return TT-CHECK-ALL(KB, α, symbols, { })

function TT-CHECK-ALL(KB, α, symbols, model) returns true or false
  if EMPTY?(symbols) then
    if PL-TRUE?(KB, model) then return PL-TRUE?(α, model)
    else return true      // when KB is false, always return true
  else do
    P ← FIRST(symbols)
    rest ← REST(symbols)
    return (TT-CHECK-ALL(KB, α, rest, model ∪ {P = true})
            and TT-CHECK-ALL(KB, α, rest, model ∪ {P = false}))
```

(S26) Sound and complete; time $O(2^n)$, space $O(n)$ (depth-first).

> [!example] Supplementary — the three models of the Wumpus KB
> Enumerating the 128 models (Section 9), exactly **3** satisfy $R_1 \dots R_5$: in all of them $P_{1,2}$ and $P_{2,1}$ are false (from $R_2, R_4$) and $P_{2,2} \lor P_{3,1}$ holds (from $R_3, R_5$, $R_1$), giving $(P_{2,2}, P_{3,1}) \in \{(T,F), (F,T), (T,T)\}$. So $KB \models \neg P_{1,2}$, but $\neg P_{2,2}$ is false in two of them: $KB \not\models \neg P_{2,2}$.

### 4.1 Exercise: Quiz 01 — model checking (S27)

Rules and facts: R1: IF hot AND smoky THEN fire; R2: IF alarm_beeps THEN smoky; R3: IF fire THEN sprinklers_on; F1: alarm_beeps; F2: hot. With $H$ = hot, $S$ = smoky, $F$ = fire, $A$ = alarm_beeps, $R$ = sprinklers_on, write the KB in propositional logic and answer "Sprinklers_on?" by model checking.

> [!example]- Supplementary — worked answer (expand after trying)
> $KB = (H \land S \Rightarrow F) \land (A \Rightarrow S) \land (F \Rightarrow R) \land A \land H$.
> Of the $2^5 = 32$ models, the facts force $A = H = true$; then $A \Rightarrow S$ forces $S$, $H \land S \Rightarrow F$ forces $F$, and $F \Rightarrow R$ forces $R$. Only **one** model makes the KB true, and $R$ is true in it, so $KB \models R$: the sprinklers are on.

## 5. Propositional theorem proving

### 5.1 Inference rules and logical equivalence

**Theorem proving** applies rules of inference directly to the KB's sentences to build a proof, without enumerating models (S29). It is more efficient when there are many models but the proof is short. Proof with a fixed set of inference rules is **sound** but not necessarily **complete**: if the rules are inadequate, the goal is not reachable (S29).

Two sentences are **logically equivalent** if they are true in the same models: $\alpha \equiv \beta$ iff $\alpha \models \beta$ and $\beta \models \alpha$ (S30). Standard equivalences (S31):

| Equivalence | Name |
| --- | --- |
| $(\alpha \land \beta) \equiv (\beta \land \alpha)$, $(\alpha \lor \beta) \equiv (\beta \lor \alpha)$ | commutativity |
| $((\alpha \land \beta) \land \gamma) \equiv (\alpha \land (\beta \land \gamma))$, same for $\lor$ | associativity |
| $\neg(\neg \alpha) \equiv \alpha$ | double-negation elimination |
| $(\alpha \Rightarrow \beta) \equiv (\neg \beta \Rightarrow \neg \alpha)$ | contraposition |
| $(\alpha \Rightarrow \beta) \equiv (\neg \alpha \lor \beta)$ | implication elimination |
| $(\alpha \Leftrightarrow \beta) \equiv ((\alpha \Rightarrow \beta) \land (\beta \Rightarrow \alpha))$ | biconditional elimination |
| $\neg(\alpha \land \beta) \equiv (\neg \alpha \lor \neg \beta)$, $\neg(\alpha \lor \beta) \equiv (\neg \alpha \land \neg \beta)$ | De Morgan |
| $(\alpha \land (\beta \lor \gamma)) \equiv ((\alpha \land \beta) \lor (\alpha \land \gamma))$ | distributivity of $\land$ over $\lor$ |
| $(\alpha \lor (\beta \land \gamma)) \equiv ((\alpha \lor \beta) \land (\alpha \lor \gamma))$ | distributivity of $\lor$ over $\land$ |

### 5.2 Validity and satisfiability

- **Valid** (tautology): true in all models, e.g. $P \lor \neg P$, $(P \land (P \Rightarrow Q)) \Rightarrow Q$ (S32).
- **Deduction theorem:** $\alpha \models \beta$ iff $\alpha \Rightarrow \beta$ is valid (S32).
- **Satisfiable:** true in some model, e.g. $P \lor Q$, $P$. **Unsatisfiable:** true in no model, e.g. $P \land \neg P$ (S32).
- $\alpha \models \beta$ iff $\alpha \land \neg \beta$ is **unsatisfiable** — the basis of **proof by refutation** (contradiction), a mechanical procedure for automated reasoning (S33).
- The **SAT problem** — is a propositional sentence satisfiable? — is NP-complete and shares ideas with CSPs (S33).

### 5.3 Exercise: Quiz 02 — validity and satisfiability (S34)

Using truth tables, decide validity and satisfiability of: (1) $A \lor B \Rightarrow A \land C$; (2) $A \land B \Rightarrow A \lor C$; (3) $(A \lor B) \land (\neg B \lor C) \Rightarrow A \lor C$; (4) $(A \lor \neg B) \Rightarrow A \land B$.

> [!example]- Supplementary — worked answer (expand after trying)
> | Sentence | Valid? | Satisfiable? | Reason |
> | --- | --- | --- | --- |
> | 1 | no | yes | false for $A = F, B = T$ (premise true, conclusion false); true for $A = B = F$ |
> | 2 | **yes** | yes | whenever $A \land B$ holds, $A$ holds, so $A \lor C$ holds |
> | 3 | **yes** | yes | this is the resolution rule: if $B$ then $C$, else $A$ |
> | 4 | no | yes | false for $A = T, B = F$; true for $A = B = T$ |
>
> Checked over all 8 rows by program (Section 9).

### 5.4 Proofs with inference rules

A **proof** is a chain of conclusions leading to the goal (S35). Sound rules:

| Rule | From | Infer |
| --- | --- | --- |
| Modus Ponens | $\alpha \Rightarrow \beta$, $\alpha$ | $\beta$ |
| Modus Tollens | $\alpha \Rightarrow \beta$, $\neg \beta$ | $\neg \alpha$ |
| And-Introduction | $\alpha$, $\beta$ | $\alpha \land \beta$ |
| And-Elimination | $\alpha \land \beta$ | $\alpha$ |

**Example** (S36): $KB = \{P \land Q,\ P \Rightarrow R,\ Q \land R \Rightarrow S\}$, prove $S$:

| # | Sentence | Explanation |
| --- | --- | --- |
| 1–3 | $P \land Q$; $P \Rightarrow R$; $Q \land R \Rightarrow S$ | from KB |
| 4 | $P$ | 1, And-Elimination |
| 5 | $R$ | 4, 2, Modus Ponens |
| 6 | $Q$ | 1, And-Elimination |
| 7 | $Q \land R$ | 5, 6, And-Introduction |
| 8 | $S$ | 3, 7, Modus Ponens |

**Wumpus proof of $\neg P_{1,2}$** (S37):

1. Biconditional elimination on $R_2$: $R_6: (B_{1,1} \Rightarrow (P_{1,2} \lor P_{2,1})) \land ((P_{1,2} \lor P_{2,1}) \Rightarrow B_{1,1})$.
2. And-Elimination on $R_6$: $R_7: (P_{1,2} \lor P_{2,1}) \Rightarrow B_{1,1}$.
3. Contraposition: $R_8: \neg B_{1,1} \Rightarrow \neg(P_{1,2} \lor P_{2,1})$.
4. Modus Ponens with $R_8$ and the percept $R_4$: $R_9: \neg(P_{1,2} \lor P_{2,1})$.
5. De Morgan: $R_{10}: \neg P_{1,2} \land \neg P_{2,1}$.
6. And-Elimination: $\neg P_{1,2}$.

**Proving by search** (S38): initial state = the KB; actions = apply every inference rule to every matching sentence; result = add the derived sentence; goal = a state containing the sentence to prove. A proof can **ignore irrelevant propositions** — the proof above never mentions $B_{2,1}, P_{1,1}, P_{2,2}, P_{3,1}$ — which can make it far cheaper than enumerating models (S38).

**Monotonicity** (S39): adding information never removes entailed sentences: if $KB \models \alpha$ then $KB \land \beta \models \alpha$.

### 5.5 Resolution

Resolution is a **single** inference rule that gives a **complete** inference algorithm when combined with any complete search algorithm (S40).

$$
\frac{l_1 \lor \dots \lor l_k \qquad m}{l_1 \lor \dots \lor l_{i-1} \lor l_{i+1} \lor \dots \lor l_k} \ \text{(unit resolution)}
\qquad
\frac{l_1 \lor \dots \lor l_k \qquad m_1 \lor \dots \lor m_n}{l_1 \lor \dots \lor l_{i-1} \lor l_{i+1} \lor \dots \lor l_k \lor m_1 \lor \dots \lor m_{j-1} \lor m_{j+1} \lor \dots \lor m_n}
$$

where $l_i$ and $m$ (resp. $m_j$) are **complementary literals** (one is the negation of the other) (S40).

**Wumpus example** (S41–S42): later the agent is in $[1,2]$ with $R_{11}: \neg B_{1,2}$ and $R_{12}: B_{1,2} \Leftrightarrow (P_{1,1} \lor P_{2,2} \lor P_{1,3})$, giving $R_{13}: \neg P_{2,2}$ and $R_{14}: \neg P_{1,3}$. From $R_3, R_5$: $R_{15}: P_{1,1} \lor P_{2,2} \lor P_{3,1}$. Resolving $R_{15}$ with $R_{13}$ ($\neg P_{2,2}$ resolves with $P_{2,2}$): $R_{16}: P_{1,1} \lor P_{3,1}$. Resolving $R_{16}$ with $R_1$ ($\neg P_{1,1}$ with $P_{1,1}$): $R_{17}: P_{3,1}$ — **the pit is in $[3,1]$**.

**Factoring** (S43): a clause keeps only one copy of each literal: resolving $A \lor B$ with $A \lor \neg B$ gives $A \lor A$, reduced to $A$. For any $\alpha, \beta$, a resolution-based prover can **decide** whether $\alpha \models \beta$ (S43).

### 5.6 Conjunctive normal form

Resolution works on **clauses** (disjunctions of literals), so every sentence must be converted to **CNF**, a conjunction of clauses (S44). Example: $B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1})$ becomes

$$
(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land (\neg P_{1,2} \lor B_{1,1}) \land (\neg P_{2,1} \lor B_{1,1})
$$

Conversion steps (S45):

1. Eliminate $\Leftrightarrow$: $\alpha \Leftrightarrow \beta \equiv (\alpha \Rightarrow \beta) \land (\beta \Rightarrow \alpha)$.
2. Eliminate $\Rightarrow$: $\alpha \Rightarrow \beta \equiv \neg \alpha \lor \beta$.
3. Move $\neg$ inwards so it applies only to symbols: $\neg\neg\alpha \equiv \alpha$; De Morgan.
4. Distribute $\lor$ over $\land$: $(\alpha \land \beta) \lor \gamma \equiv (\alpha \lor \gamma) \land (\beta \lor \gamma)$.

> [!example] Supplementary — the four steps on $B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1})$
> 1. $(B_{1,1} \Rightarrow (P_{1,2} \lor P_{2,1})) \land ((P_{1,2} \lor P_{2,1}) \Rightarrow B_{1,1})$
> 2. $(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land (\neg(P_{1,2} \lor P_{2,1}) \lor B_{1,1})$
> 3. $(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land ((\neg P_{1,2} \land \neg P_{2,1}) \lor B_{1,1})$
> 4. $(\neg B_{1,1} \lor P_{1,2} \lor P_{2,1}) \land (\neg P_{1,2} \lor B_{1,1}) \land (\neg P_{2,1} \lor B_{1,1})$

**Quiz 03** (S46): convert to CNF (1) $(A \land B) \Rightarrow (C \Rightarrow D)$; (2) $P \lor Q \Leftrightarrow R \land \neg Q \Rightarrow P$.

> [!example]- Supplementary — worked answer (expand after trying)
> 1. $\neg(A \land B) \lor (\neg C \lor D) \equiv$ **$\neg A \lor \neg B \lor \neg C \lor D$** (one clause).
> 2. With standard precedence the sentence is $(P \lor Q) \Leftrightarrow ((R \land \neg Q) \Rightarrow P)$. The right side is $\neg R \lor Q \lor P$. Writing $X = P \lor Q$, we have $X \Leftrightarrow (X \lor \neg R)$; the direction $X \Rightarrow X \lor \neg R$ is always true, and $(X \lor \neg R) \Rightarrow X \equiv (\neg X \land R) \lor X \equiv X \lor R$. So the CNF is the single clause **$P \lor Q \lor R$**. (Equivalence checked over all 8 models.)

### 5.7 Resolution refutation

To prove $KB \models \alpha$, show that $KB \land \neg \alpha$ is **unsatisfiable**: convert it to clauses and resolve until the **empty clause** (a contradiction) appears (S47).

```text
function PL-RESOLUTION(KB, α) returns true or false
  inputs: KB, the knowledge base, a sentence in propositional logic
          α, the query, a sentence in propositional logic
  clauses ← the set of clauses in the CNF representation of KB ∧ ¬α
  new ← { }
  loop do
    for each pair of clauses Ci, Cj in clauses do
      resolvents ← PL-RESOLVE(Ci, Cj)
      if resolvents contains the empty clause then return true
      new ← new ∪ resolvents
    if new ⊆ clauses then return false
    clauses ← clauses ∪ new
```

(S47) Many resolution steps are pointless: clauses containing two complementary literals are always true and can be discarded, e.g. $B_{1,1} \lor \neg B_{1,1} \lor P_{2,1} \equiv True$ (S48).

**Quiz 04** (S49–S50): "If it rains, Joe brings his umbrella. If Joe brings his umbrella, Joe does not get wet. If it does not rain, Joe does not get wet. Prove that Joe does not get wet." KB: $R \Rightarrow U$, $U \Rightarrow \neg W$, $\neg R \Rightarrow \neg W$.

| # | Clause | Explanation |
| --- | --- | --- |
| 1 | $\neg R \lor U$ | from KB |
| 2 | $\neg U \lor \neg W$ | from KB |
| 3 | $R \lor \neg W$ | from KB |
| 4 | $W$ | negated conclusion |
| 5 | $\neg R \lor \neg W$ | 1 and 2 |
| 6 | $\neg W$ | 3 and 5 |
| 7 | $\square$ (empty) | 4 and 6 |

(S50) The empty clause shows $KB \land W$ is unsatisfiable, so $KB \models \neg W$.

> [!question]- Check yourself — theorem proving
> - Valid vs satisfiable? *Valid: true in all models; satisfiable: true in at least one. $\alpha \models \beta$ iff $\alpha \Rightarrow \beta$ is valid iff $\alpha \land \neg\beta$ is unsatisfiable (S32–S33).*
> - Convert $A \Leftrightarrow B$ to CNF. *$(\neg A \lor B) \land (A \lor \neg B)$ (S44–S46).*
> - Prove Q from KB = {P ⇒ Q, P} by resolution refutation. *Clauses: ¬P ∨ Q, P, and the negated query ¬Q. Resolve P with ¬P ∨ Q → Q; resolve Q with ¬Q → empty clause; so KB ⊨ Q (S47–S50).*
> - Soundness vs completeness? *Sound: derives only entailed sentences; complete: can derive every entailed sentence.*

## 6. Horn clauses, forward and backward chaining

### 6.1 Horn and definite clauses

(S51–S54)

- **Definite clause:** a disjunction with **exactly one** positive literal, e.g. $\neg P \lor \neg Q \lor R$ (but not $\neg P \lor Q \lor R$).
- **Horn clause:** **at most one** positive literal; every definite clause is Horn. A **goal clause** has no positive literal.
- Horn clauses are **closed under resolution**: resolving two Horn clauses gives a Horn clause (S51).
- Every definite clause is an **implication**: body (conjunction of positive literals) ⇒ head (one positive literal), e.g. $\neg P \lor \neg Q \lor R \equiv P \land Q \Rightarrow R$ — easy to read (S53).
- With definite clauses, inference uses **forward** and **backward chaining**, the basis of **logic programming**, and entailment can be decided in **linear time** (S53).
- CNF: conjunction of arbitrary clauses; Horn form: a restricted CNF (S54).

### 6.2 Forward chaining

**Idea** (S55): fire any rule whose premises are all satisfied in the KB, add its conclusion, and repeat until the query is found.

```text
function PL-FC-ENTAILS?(KB, q) returns true or false
  inputs: KB, the knowledge base, a set of propositional definite clauses
          q, the query, a proposition symbol
  count ← a table, where count[c] is the number of symbols in c's premise
  inferred ← a table, where inferred[s] is initially false for all symbols
  agenda ← a queue of symbols, initially symbols known to be true in KB
  while agenda is not empty do
    p ← POP(agenda)
    if p = q then return true
    if inferred[p] = false then
      inferred[p] ← true
      for each clause c in KB where p is in c.PREMISE do
        decrement count[c]
        if count[c] = 0 then add c.CONCLUSION to agenda
  return false
```

(S56) Forward chaining is sound and complete for definite clauses.

**Example** (S55–S64), drawn as an AND–OR graph: $P \Rightarrow Q$; $L \land M \Rightarrow P$; $B \land L \Rightarrow M$; $A \land P \Rightarrow L$; $A \land B \Rightarrow L$; facts $A$, $B$. From $A, B$: $A \land B \Rightarrow L$ fires → $L$; $B \land L \Rightarrow M$ → $M$; $L \land M \Rightarrow P$ → $P$; $P \Rightarrow Q$ → $Q$. Order of inferred symbols: A, B, L, M, P, Q.

**Another example** (S65): $A \land B \Rightarrow C$, $C \land D \Rightarrow E$, $C \land F \Rightarrow G$, $A$, $B$, $D$; prove $E$: from 1, 4, 5 infer $C$; from 2, 6, 7 infer $E$. ($G$ is never derived, since $F$ is unknown.)

### 6.3 Backward chaining

**Idea** (S66): work backwards from the query $q$: if $q$ is known, done; otherwise find a rule concluding $q$ and prove all its premises by backward chaining. **Avoid loops** (is the new subgoal already on the goal stack?) and **repeated work** (has it already been proved or failed?).

Slides 67–76 trace the same KB: $Q?$ needs $P$ ($P \Rightarrow Q$); $P?$ needs $L, M$ ($L \land M \Rightarrow P$); $L?$ via $A \land P \Rightarrow L$ would loop on $P$, so use $A \land B \Rightarrow L$: $A$ ✓, $B$ ✓, so $L$ ✓; $M?$ via $B \land L \Rightarrow M$: $B$ ✓, $L$ ✓ (already proved), so $M$ ✓; hence $P$ ✓ and $Q$ ✓.

Second example (S77): $E?$ needs $C, D$ ($C \land D \Rightarrow E$); $C?$ needs $A, B$ ($A \land B \Rightarrow C$); $A, B, D$ are given — all needed rules are satisfied and the goal is proven. The rule $C \land F \Rightarrow G$ is never touched.

**Forward vs. backward** (S78):

| Forward chaining | Backward chaining |
| --- | --- |
| data-driven, automatic, "unconscious" processing (object recognition, routine decisions) | goal-driven, good for problem solving ("Where are my keys?", "How do I get into a PhD program?") |
| may do much work irrelevant to the goal | complexity can be much **less than linear** in the size of the KB |

**Quiz 05** (S79): answer "Sprinklers_on?" for the Quiz 01 KB with forward and backward chaining.

> [!example]- Supplementary — worked answer (expand after trying)
> Definite clauses: $H \land S \Rightarrow F$, $A \Rightarrow S$, $F \Rightarrow R$; facts $A$, $H$.
> - **Forward:** agenda $[A, H]$. Pop $A$: $A \Rightarrow S$ has count 0 → add $S$. Pop $H$: count of $H \land S \Rightarrow F$ drops to 1. Pop $S$: count 0 → add $F$. Pop $F$: $F \Rightarrow R$ → add $R$. Pop $R$ = query → **true**. Inferred: A, H, S, F, R.
> - **Backward:** $R?$ ← $F \Rightarrow R$: need $F$. $F?$ ← $H \land S \Rightarrow F$: need $H$ (fact ✓) and $S$. $S?$ ← $A \Rightarrow S$: need $A$ (fact ✓), so $S$ ✓, $F$ ✓, $R$ ✓ — **true**.

> [!question]- Check yourself — chaining
> - What is a Horn clause, and a definite clause? *A disjunction with at most one positive literal / exactly one positive literal (e.g. A ∧ B ⇒ C) (S51–S54).*
> - Forward vs backward chaining? *Forward: data-driven, fire rules whose premises are known until the query appears; backward: goal-driven, work back from the query to known facts (S55–S79).*
> - Are they complete for any knowledge base? *Only for definite (Horn) clauses; general KBs need resolution or model checking.*

## 7. Effective propositional model checking

Two families of efficient algorithms for general propositional inference, both based on model checking (S81): **complete backtracking** — DPLL (Davis, Putnam, Logemann, Loveland) — and **incomplete local search** — WalkSAT.

### 7.1 DPLL

DPLL (often called the Davis–Putnam algorithm, 1960) decides whether a CNF sentence is **satisfiable** by a recursive, depth-first enumeration of models, with three improvements over truth tables (S82–S83):

1. **Early termination:** a clause is true if any literal is true; the sentence is false if any clause is false — e.g. $(A \lor B) \land (A \lor C)$ is true once $A$ is true, whatever $B$ and $C$ are.
2. **Pure symbol heuristic:** a pure symbol appears with the same sign in all clauses; set it to make its literals true — this never falsifies a clause. In $(A \lor \neg B), (\neg B \lor \neg C), (A \lor C)$, $A$ and $B$ are pure, $C$ is not.
3. **Unit clause heuristic:** a clause with only one (unassigned) literal forces that literal to be true. **Unit propagation**: if $B = true$, then $\neg B \lor \neg C$ becomes the unit clause $\neg C$, so $C = false$; then $A \lor C$ forces $A = true$.

```text
function DPLL-SATISFIABLE?(s) returns true or false
  inputs: s, a sentence in propositional logic
  clauses ← the set of clauses in the CNF representation of s
  symbols ← a list of the proposition symbols in s
  return DPLL(clauses, symbols, { })

function DPLL(clauses, symbols, model) returns true or false
  if every clause in clauses is true in model then return true
  if some clause in clauses is false in model then return false
  P, value ← FIND-PURE-SYMBOL(symbols, clauses, model)
  if P is non-null then return DPLL(clauses, symbols – P, model ∪ {P = value})
  P, value ← FIND-UNIT-CLAUSE(clauses, model)
  if P is non-null then return DPLL(clauses, symbols – P, model ∪ {P = value})
  P ← FIRST(symbols); rest ← REST(symbols)
  return DPLL(clauses, rest, model ∪ {P = true}) or DPLL(clauses, rest, model ∪ {P = false})
```

(S84)

**The original Davis–Putnam (DP) procedure** (S85–S86) eliminates variables one at a time by resolution: for each symbol, replace all clauses containing it by all their resolvents on that symbol (discarding tautologies); the set is unsatisfiable iff the empty clause appears. DP can cause a **quadratic expansion** of the clause set at every step and exhaust memory; DPLL instead **splits**: assume a literal true, simplify, try to show satisfiability, and otherwise try its negation — never cross-multiplying the clause set (S86).

### 7.2 WalkSAT

WalkSAT is an **incomplete local search** using the **min-conflicts** idea: minimize the number of unsatisfied clauses, balancing greediness and randomness (S87).

```text
function WALKSAT(clauses, p, max_flips) returns a satisfying model or failure
  inputs: clauses, a set of clauses in propositional logic
          p, the probability of choosing to do a "random walk" move, typically around 0.5
          max_flips, number of flips allowed before giving up
  model ← a random assignment of true/false to the symbols in clauses
  for i = 1 to max_flips do
    if model satisfies clauses then return model
    clause ← a randomly selected clause from clauses that is false in model
    with probability p flip the value in model of a randomly selected symbol from clause
    else flip whichever symbol in clause maximizes the number of satisfied clauses
  return failure
```

(S87) If WalkSAT returns a model, the sentence is satisfiable; if it returns failure, the sentence is unsatisfiable **or** more time was needed — it cannot always detect unsatisfiability and is most useful when a solution is expected (S88). A Wumpus agent cannot reliably use it to prove a square safe; it can only say "I thought about it for an hour and couldn't find a world in which the square isn't safe" (S88).

### 7.3 Exercise: Quiz 06 — DPLL or DP (S89)

KB: $A \Rightarrow B \lor C$, $A \Rightarrow D$, $C \land D \Rightarrow \neg F$, $B \Rightarrow F$, $A$. Using DPLL or DP, check whether the KB entails (a) $C$; (b) $B \Rightarrow \neg C$.

> [!example]- Supplementary — worked answer (expand after trying)
> Clauses: $\neg A \lor B \lor C$, $\neg A \lor D$, $\neg C \lor \neg D \lor \neg F$, $\neg B \lor F$, $A$. Entailment = unsatisfiability of $KB \land \neg \alpha$.
> - **(a)** Add $\neg C$. Unit $A$ → $A = T$; unit $\neg A \lor D$ → $D = T$; unit $\neg C$ → $C = F$; then $\neg A \lor B \lor C$ is the unit $B$ → $B = T$; $\neg B \lor F$ → $F = T$; check $\neg C \lor \neg D \lor \neg F$: true since $\neg C$. All clauses satisfied → **satisfiable**, so $KB \not\models C$ (model $A, B, D, F$ true, $C$ false).
> - **(b)** $\neg(B \Rightarrow \neg C) \equiv B \land C$: add $B$ and $C$. Units give $A, D, B, C = T$; then $\neg B \lor F$ → $F = T$, and $\neg C \lor \neg D \lor \neg F$ has all literals false → **unsatisfiable**, so $KB \models B \Rightarrow \neg C$.
>
> Both checked with the DPLL code in Section 9.

## 8. Choosing an inference method

> [!tip] Supplementary — which method when
> | Method | Sound | Complete | Works on | Cost |
> | --- | --- | --- | --- | --- |
> | Truth table (TT-ENTAILS) | yes | yes | any sentences | $O(2^n)$ time |
> | Inference rules + search | yes | depends on the rule set | any sentences | can ignore irrelevant symbols |
> | Resolution refutation | yes | yes | CNF | can blow up in practice |
> | Forward / backward chaining | yes | yes for definite clauses | Horn (definite) KBs | linear (BC often less) |
> | DPLL | yes | yes | CNF (satisfiability) | exponential worst case, fast in practice |
> | WalkSAT | yes (when it finds a model) | no | CNF | fast when solutions exist |

> [!question]- Check yourself — SAT solvers
> - Name DPLL's three improvements over truth-table enumeration. *Early termination, pure-symbol heuristic, unit propagation (unit clauses) (S82–S86).*
> - WalkSAT fails to find a model. Is the sentence unsatisfiable? *Not necessarily: WalkSAT is incomplete; only complete methods (truth tables, resolution, DPLL) can prove unsatisfiability (S87–S88).*

## 9. Supplementary — model checking, resolution, DPLL and forward chaining in Python

```python
from itertools import product

# ---- Model checking (slides 25-26): sentences are Python functions of a model ----
def tt_entails(kb, alpha, symbols):
    """TT-ENTAILS?: alpha is true in every model where kb is true."""
    models = [dict(zip(symbols, values)) for values in product([True, False], repeat=len(symbols))]
    kb_models = [m for m in models if kb(m)]
    return all(alpha(m) for m in kb_models), len(models), len(kb_models)

implies = lambda a, b: (not a) or b
iff = lambda a, b: a == b

wumpus = lambda m: (not m["P11"] and iff(m["B11"], m["P12"] or m["P21"])
                    and iff(m["B21"], m["P11"] or m["P22"] or m["P31"]) and not m["B11"] and m["B21"])
syms = ["P11", "P12", "P21", "P22", "P31", "B11", "B21"]
print("KB |= not P12:", tt_entails(wumpus, lambda m: not m["P12"], syms))
print("KB |= not P22:", tt_entails(wumpus, lambda m: not m["P22"], syms))

# Quizzes 01/05: H and S => F, A => S, F => R, A, H.
sprinkler = lambda m: implies(m["H"] and m["S"], m["F"]) and implies(m["A"], m["S"]) and implies(m["F"], m["R"]) and m["A"] and m["H"]
print("sprinklers on:", tt_entails(sprinkler, lambda m: m["R"], ["H", "S", "F", "A", "R"]))

# Quiz 02: validity / satisfiability.
quiz2 = {"(A v B) => (A ^ C)": lambda A, B, C: implies(A or B, A and C),
         "(A ^ B) => (A v C)": lambda A, B, C: implies(A and B, A or C),
         "((A v B) ^ (~B v C)) => (A v C)": lambda A, B, C: implies((A or B) and (not B or C), A or C),
         "(A v ~B) => (A ^ B)": lambda A, B, C: implies(A or not B, A and B)}
for name, f in quiz2.items():
    values = [f(*v) for v in product([True, False], repeat=3)]
    print(f"{name}: valid={all(values)}, satisfiable={any(values)}")

# Quiz 03: check the CNF answers are equivalent to the originals.
same = lambda f, g, n: all(f(*v) == g(*v) for v in product([True, False], repeat=n))
print("CNF 1:", same(lambda A, B, C, D: implies(A and B, implies(C, D)), lambda A, B, C, D: (not A) or (not B) or (not C) or D, 4))
print("CNF 2:", same(lambda P, Q, R: iff(P or Q, implies(R and not Q, P)), lambda P, Q, R: P or Q or R, 3))

# ---- Clauses for resolution and DPLL: frozensets of literals such as "A" and "~A" ----
neg = lambda lit: lit[1:] if lit.startswith("~") else "~" + lit

def pl_resolution(clauses):
    """PL-RESOLUTION (slide 47) on KB ^ ~alpha already in clause form. True = empty clause derived."""
    clauses = set(map(frozenset, clauses))
    while True:
        new = set()
        for ci in clauses:
            for cj in clauses:
                for lit in ci:
                    if neg(lit) in cj:
                        resolvent = (ci - {lit}) | (cj - {neg(lit)})
                        if not resolvent:
                            return True
                        if not any(neg(l) in resolvent for l in resolvent):   # drop tautologies (slide 48)
                            new.add(frozenset(resolvent))
        if new <= clauses:
            return False
        clauses |= new

# Quiz 04: R => U, U => ~W, ~R => ~W; query ~W, so add its negation W.
print("Joe does not get wet:", pl_resolution([{"~R", "U"}, {"~U", "~W"}, {"R", "~W"}, {"W"}]))

def dpll(clauses, model=None):
    """DPLL (slide 84) with early termination, pure symbols and unit clauses."""
    model = dict(model or {})
    value = lambda lit: (model[lit.lstrip("~")] != lit.startswith("~")) if lit.lstrip("~") in model else None
    if all(any(value(l) for l in c) for c in clauses):
        return True
    if any(all(value(l) is False for l in c) for c in clauses):
        return False
    open_clauses = [c for c in clauses if not any(value(l) for l in c)]
    literals = {l for c in open_clauses for l in c if value(l) is None}
    for lit in literals:                                                   # pure symbol
        if neg(lit) not in literals:
            return dpll(clauses, {**model, lit.lstrip("~"): not lit.startswith("~")})
    for c in open_clauses:                                                 # unit clause
        unassigned = [l for l in c if value(l) is None]
        if len(unassigned) == 1:
            lit = unassigned[0]
            return dpll(clauses, {**model, lit.lstrip("~"): not lit.startswith("~")})
    p = sorted(literals)[0].lstrip("~")
    return dpll(clauses, {**model, p: True}) or dpll(clauses, {**model, p: False})

# Quiz 06: A => B v C, A => D, C ^ D => ~F, B => F, A.
kb6 = [{"~A", "B", "C"}, {"~A", "D"}, {"~C", "~D", "~F"}, {"~B", "F"}, {"A"}]
print("KB |= C:", not dpll(kb6 + [{"~C"}]))
print("KB |= B => ~C:", not dpll(kb6 + [{"B"}, {"C"}]))

# ---- Forward chaining (slide 56) on definite clauses ----
def pl_fc_entails(rules, facts, q):
    count = [len(premise) for premise, _ in rules]
    inferred, agenda, order = set(), list(facts), []
    while agenda:
        p = agenda.pop(0)
        if p == q:
            return True, order + [p]
        if p not in inferred:
            inferred.add(p)
            order.append(p)
            for i, (premise, conclusion) in enumerate(rules):
                if p in premise:
                    count[i] -= 1
                    if count[i] == 0:
                        agenda.append(conclusion)
    return False, order

rules55 = [({"P"}, "Q"), ({"L", "M"}, "P"), ({"B", "L"}, "M"), ({"A", "P"}, "L"), ({"A", "B"}, "L")]
print("FC slide 55:", pl_fc_entails(rules55, ["A", "B"], "Q"))
print("FC quiz 05:", pl_fc_entails([({"H", "S"}, "F"), ({"A"}, "S"), ({"F"}, "R")], ["A", "H"], "R"))
# KB |= not P12: (True, 128, 3)
# KB |= not P22: (False, 128, 3)
# sprinklers on: (True, 32, 1)
# (A v B) => (A ^ C): valid=False, satisfiable=True
# (A ^ B) => (A v C): valid=True, satisfiable=True
# ((A v B) ^ (~B v C)) => (A v C): valid=True, satisfiable=True
# (A v ~B) => (A ^ B): valid=False, satisfiable=True
# CNF 1: True
# CNF 2: True
# Joe does not get wet: True
# KB |= C: False
# KB |= B => ~C: True
# FC slide 55: (True, ['A', 'B', 'L', 'M', 'P', 'Q'])
# FC quiz 05: (True, ['A', 'H', 'S', 'F', 'R'])
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Knowledge-based agents**: TELL and ASK (S4–S7); **Wumpus world** percepts and rules (S9–S14).
> - **Syntax and semantics** of propositional logic; truth tables of the connectives; **models and entailment** (S16–S22).
> - **Model checking** with a truth table to decide entailment (S25–S27).
> - **Valid / satisfiable / unsatisfiable**; the deduction theorem and refutation (S32–S34).
> - **Inference rules and equivalences** (Modus Ponens, And-Elimination, De Morgan…); a short proof (S29–S39).
> - **Convert to CNF** and **prove by resolution refutation** (S40–S50).
> - **Horn and definite clauses**; **forward and backward chaining** traces (S51–S79).
> - **DPLL** (early termination, pure symbols, unit clauses) and **WalkSAT** (S82–S89).
> - **Soundness vs completeness**; which method to choose (§8).

## Common misconceptions and important distinctions

- **Entailment ($\models$) vs. derivation ($\vdash$).** Entailment is semantic (truth in models); derivation is what a procedure produces. Soundness and completeness relate the two.
- **"KB is false in a model" does not refute $\alpha$.** TT-CHECK-ALL returns true for models where the KB is false — only KB-models matter.
- **$\alpha \Rightarrow \beta$ is true whenever $\alpha$ is false.** This is why $(A \lor \neg B) \Rightarrow (A \land B)$ is satisfiable.
- **Resolution refutation proves $KB \models \alpha$ by deriving the empty clause from $KB \land \neg\alpha$** — do not forget to negate the query.
- **Forward/backward chaining are complete only for definite (Horn) clauses**; general KBs need resolution or model checking.
- **WalkSAT failure ≠ unsatisfiable.** Only complete methods (truth tables, resolution, DPLL) can prove unsatisfiability.
- **Monotonicity:** propositional logic never retracts conclusions when facts are added.

## Summary

- Knowledge-based agents TELL a knowledge base facts and ASK it queries; inference derives new sentences.
- Propositional logic: symbols and connectives; models assign truth values; $\alpha \models \beta$ iff $M(\alpha) \subseteq M(\beta)$.
- Model checking (truth tables) is sound and complete but $O(2^n)$; inference rules give short proofs that ignore irrelevant symbols.
- $\alpha \models \beta$ iff $\alpha \Rightarrow \beta$ is valid iff $\alpha \land \neg\beta$ is unsatisfiable; resolution refutation on CNF is a complete method.
- For Horn/definite clauses, forward chaining (data-driven) and backward chaining (goal-driven) decide entailment in linear time.
- DPLL (early termination, pure symbols, unit propagation) is a complete SAT solver; WalkSAT is a fast incomplete local search.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **knowledge base (KB)** | a set of sentences the agent believes |
| **TELL / ASK** | add a sentence to the KB / query what follows from it |
| **model** | an assignment of true/false to every symbol |
| **entailment ⊨** | the conclusion is true in every model of the premises |
| **valid / satisfiable** | true in all models / true in at least one model |
| **sound / complete** | derives only true conclusions / can derive every true conclusion |
| **CNF** | a conjunction of clauses, each a disjunction of literals |
| **resolution** | from (A ∨ B) and (¬B ∨ C) derive (A ∨ C) |
| **refutation** | prove KB ⊨ α by showing KB ∧ ¬α leads to the empty clause |
| **Horn / definite clause** | at most one / exactly one positive literal |
| **forward / backward chaining** | data-driven / goal-driven inference on definite clauses |
| **DPLL / WalkSAT** | complete backtracking SAT solver / incomplete local-search SAT solver |

## Review questions

1. What can a knowledge-based agent do that a problem-solving agent cannot?
2. Give the PEAS description of the Wumpus world.
3. Define model, entailment, soundness and completeness.
4. How many models does the 5-sentence Wumpus KB have, and in how many is it true?
5. State the deduction theorem and the refutation principle.
6. Prove $\neg P_{1,2}$ from $R_1$–$R_5$ with inference rules.
7. Convert $A \Rightarrow (B \Leftrightarrow C)$ to CNF.
8. Show by resolution refutation that $\{P \Rightarrow Q, Q \Rightarrow R, P\} \models R$.
9. Which of these are Horn clauses: $\neg A \lor B$, $A \lor B$, $\neg A \lor \neg B$? Which are definite?
10. Compare forward and backward chaining.
11. Explain the pure-symbol and unit-clause heuristics of DPLL.
12. Why can WalkSAT not prove that a Wumpus square is safe?

> [!question]- Short answers
> 1. Reason over general facts, accept new goals, learn new knowledge and adapt by updating the KB.
> 2. See Section 2: 4×4 grid, ±1000 / −1 / −10 performance, Forward/Turn/Grab/Shoot/Climb, Stench/Breeze/Glitter/Bump/Scream.
> 3. Model: assignment fixing truth values; $\alpha \models \beta$ iff $M(\alpha) \subseteq M(\beta)$; sound: derives only entailed sentences; complete: derives all entailed sentences.
> 4. $2^7 = 128$ models; the KB is true in 3.
> 5. $\alpha \models \beta$ iff $\alpha \Rightarrow \beta$ is valid; $\alpha \models \beta$ iff $\alpha \land \neg\beta$ is unsatisfiable.
> 6. Biconditional elimination, And-Elimination, contraposition, Modus Ponens with $R_4$, De Morgan, And-Elimination (Section 5.4).
> 7. $A \Rightarrow ((B \Rightarrow C) \land (C \Rightarrow B))$ = $(\neg A \lor \neg B \lor C) \land (\neg A \lor \neg C \lor B)$.
> 8. Clauses $\neg P \lor Q$, $\neg Q \lor R$, $P$, $\neg R$: resolve $P$ with $\neg P \lor Q$ → $Q$; with $\neg Q \lor R$ → $R$; with $\neg R$ → empty clause.
> 9. Horn: $\neg A \lor B$ and $\neg A \lor \neg B$; definite: only $\neg A \lor B$. $A \lor B$ has two positive literals.
> 10. Forward: data-driven, derives everything (possibly irrelevant). Backward: goal-driven, touches only relevant rules, often sublinear.
> 11. Pure symbol: same sign everywhere, so set it to satisfy all its clauses. Unit clause: only one unassigned literal left, so it must be true (unit propagation).
> 12. It is incomplete: failing to find a world where the square is unsafe does not prove none exists.

## References

- Lecture slides: `Lecture4-P1-PL-based Logical Agents (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §2 and §5 (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 7, "Logical Agents". The slides' Wumpus world, examples, tables and pseudocode follow this chapter (observation; not stated on the slides). Slide 6 credits a figure to artint.info.

Previous: [[Library/artificial-intelligence/constraint-satisfaction-problems|Lecture 3]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
