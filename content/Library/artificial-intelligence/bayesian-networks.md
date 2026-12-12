---
title: Lecture 4.3 — Bayesian Networks
note_id: artificial-intelligence-bayesian-networks
lang: en
type: article
order: 43
sources:
  - Lecture4-P3-Bayesian Network (local teaching source) (slides 1–63)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapters 12–13 (slide 63 cites the 3rd edition)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - probability
  - bayesian-networks
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture4-P3-Bayesian Network (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, checks, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner. **Two numerical issues in the slides** are flagged: the alarm CPT on slides 13/21 (Section 3.2) and the product on slide 57 (Section 5.1).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Logic ([[Library/artificial-intelligence/propositional-logic|Lectures 4.1]]–[[Library/artificial-intelligence/first-order-logic|4.2]]) deals with facts that are simply true or false. Real agents are uncertain: an alarm can ring without a burglary, a symptom can have several causes. **Probability** handles this, but a full table of every combination of n yes/no variables needs $2^n$ numbers. A **Bayesian network** stores the same information compactly: a directed graph says which variables directly influence which, and each node keeps only a small table of probabilities given its parents. This lecture reviews probability, defines Bayesian networks and their meaning, shows how to answer questions such as "what is the probability of a burglary given that both neighbours called?" (**inference by enumeration** and **variable elimination**), and how to build a network from a causal story. Exams ask you to compute a joint probability from the CPTs, answer a query by enumeration, and count parameters.

Logic (Lectures 4.1–4.2) is true/false. Real agents face **uncertainty**: sensors are noisy, causes are hidden. The syllabus places "Bayesian network for uncertain inference" right after the midterm (§5, outcome G2.3: "represent a complex world and perform reasoning using logic and probability"). The lecture covers (S2): a brief review of probability, inference in uncertain domains (Bayesian networks, exact inference by enumeration and variable elimination), and Bayesian network construction.

**Learning objectives.** After this lecture you should be able to:

- compute joint, marginal and conditional probabilities from a full joint distribution;
- read a Bayesian network: DAG, CPTs, the factorization $P(x_1, \dots, x_n) = \prod_i P(x_i \mid parents(X_i))$;
- answer queries by enumeration and explain how variable elimination avoids repeated work;
- explain why exact inference is linear for polytrees and NP-hard in general;
- build a network from a causal story and count the CPT parameters versus the full joint.

**Roadmap.**

1. A brief review of probability (§1).
2. Bayesian networks: structure, CPTs, semantics (§2).
3. Exact inference: enumeration, variable elimination, complexity (§3).
4. Building Bayesian networks (§4).
5. Case study: fire diagnosis (§5).
6. Bayesian networks vs the full joint distribution (§6).
7. Independence at a glance (§7).
8. Python code (§8, supplementary).

**Before you start:** basic probability: $P(A \land B)$, conditional probability $P(A \mid B) = P(A \land B) / P(B)$, the product rule and Bayes' rule.

## 1. A brief review of probability

Let $X = (X_1, \dots, X_n)$ be random variables, partitioned into sets $A$ and $B$ (S4):

$$
P(X) = P(X_1, \dots, X_n), \qquad P(A) = \sum_b P(A, B = b), \qquad P(A \mid B = b) \propto P(A, B = b)
$$

(joint, marginal, conditional distribution).

**Example** (S5): sunshine $S$ and rain $R$, both in $\{0, 1\}$.

| $s$ | $r$ | $P(S = s, R = r)$ |
| --- | --- | --- |
| 0 | 0 | 0.20 |
| 0 | 1 | 0.08 |
| 1 | 0 | 0.70 |
| 1 | 1 | 0.02 |

Marginal (aggregate rows): $P(S = 0) = 0.28$, $P(S = 1) = 0.72$. Conditional (select the rows with $R = 1$, then normalize): $P(S = 0 \mid R = 1) = 0.08 / 0.10 = 0.8$, $P(S = 1 \mid R = 1) = 0.2$.

**Probabilistic inference** determines the distribution of unobserved variables from known information (S6). With variables $(S, R, T, A)$ and observations $T = 1, A = 1$, the query is $P(R \mid T = 1, A = 1)$ — the **query** $R$, the **condition** (evidence) $T = 1, A = 1$, and the hidden variable $S$ is marginalized out.

**Full joint probability distribution (FJPD)** (S7–S8): the probabilities of all possible worlds. Dentist example:

| | toothache, catch | toothache, ¬catch | ¬toothache, catch | ¬toothache, ¬catch |
| --- | --- | --- | --- | --- |
| cavity | 0.108 | 0.012 | 0.072 | 0.008 |
| ¬cavity | 0.016 | 0.064 | 0.144 | 0.576 |

- $P(Toothache) = \langle 0.2, 0.8 \rangle$ (sum of the toothache columns: $0.108 + 0.012 + 0.016 + 0.064 = 0.2$);
- $P(\neg cavity \mid toothache) = \dfrac{0.016 + 0.064}{0.108 + 0.012 + 0.016 + 0.064} = \dfrac{0.08}{0.2} = 0.4$;
- $P(cavity \lor toothache) = 0.108 + 0.012 + 0.072 + 0.008 + 0.016 + 0.064 = 0.28$.

Every question can be answered from the FJPD, since every event is a sum of sample points. But the FJPD grows **exponentially** with the number of variables, and assigning probabilities to whole possible worlds is unnatural. **(Conditional) independence** greatly reduces the number of probabilities needed (S8).

> [!question]- Check yourself — probability
> - Rain R with P(R) = 0.2; wet grass W with P(W | R) = 0.9 and P(W | ¬R) = 0.1. What are P(W) and P(R | W)? *P(W) = 0.2 × 0.9 + 0.8 × 0.1 = 0.26; P(R | W) = 0.18 / 0.26 ≈ 0.69 (Bayes' rule).*
> - Why is the full joint distribution impractical? *It needs $2^n - 1$ numbers for n Boolean variables (S4–S8).*

## 2. Bayesian networks

### 2.1 Structure

A **Bayesian network** (also belief network, probabilistic network, causal network, knowledge map) represents essentially any FJPD, often very concisely (S10). Slide 10 shows a fragment of **Hepar-BN**, a network for diagnosing hepatic disorders.

- It is a **directed acyclic graph (DAG)**; each node $X_i$ is a random variable associated with $P(X_i \mid X_{Parent(i)})$, which quantifies the effect of its parents (S11).
- A link $X \to Y$ makes $X$ a parent of $Y$. In slide 11's example, $X$ and $Y$ are parents of $Z$, $Y$ is the parent of $P$, there is no direct dependency between $Z$ and $P$, and there are no cycles.
- The topology encodes **conditional independence**: $X \to Y$ means $X$ directly influences $Y$, so causes should be parents of effects; a domain expert decides which direct influences exist (S12). In the dentist network, *Weather* is independent of the other three variables, and *Toothache* and *Catch* are conditionally independent given *Cavity* (S12).

**Burglary network** (S13): *Burglary* and *Earthquake* directly affect whether the *Alarm* goes off; whether *JohnCalls* and *MaryCalls* depends only on the alarm. The network therefore assumes John and Mary do not perceive burglaries directly, do not notice minor earthquakes, and do not confer before calling.

```mermaid
flowchart TD
  B[Burglary] --> A[Alarm]
  E[Earthquake] --> A
  A --> J[JohnCalls]
  A --> M[MaryCalls]
```

### 2.2 Conditional probability tables

For discrete variables each node has a **conditional probability table (CPT)**: one row per **conditioning case** (combination of parent values), and each row sums to 1 (S14). A Boolean variable with $k$ Boolean parents needs $2^k$ independently specifiable probabilities — only $P(X = true)$ per row, since $P(X = false) = 1 - p$ (S14).

CPT numbers summarize a potentially infinite set of circumstances (S15): e.g. $P(\neg Alarm \mid Burglary, Earthquake) = 0.3$ covers humidity, power failure, a dead battery, a dead mouse inside the bell…; $P(\neg JohnCalls \mid Alarm) = 0.1$ and $P(\neg MaryCalls \mid Alarm) = 0.3$ cover being on vacation, negligence, a passing helicopter…

### 2.3 Semantics

The joint distribution is the product of the local conditional distributions (S18):

$$
P(X_1 = x_1, \dots, X_n = x_n) = \prod_{i=1}^{n} P(x_i \mid x_{Parent(i)})
$$

where $x_{Parent(i)}$ is the assignment to the parents of $X_i$ (possibly none). Every factor is **locally normalized**: $\sum_{x_i} P(x_i \mid x_{Parent(i)}) = 1$ for each parent assignment (S18).

Two consistency properties:

- **Sub-networks** (S19): marginalizing a **leaf** gives a network without that node and with the same CPTs, e.g. $P(b, e) = \sum_a P(b, e, a) = P(b)P(e)\sum_a P(a \mid b, e) = P(b)P(e)$.
- **Local conditionals are the true conditionals** (S20): the factor $P(d \mid a, b)$ stored at node $D$ equals the conditional probability $P(D = d \mid A = a, B = b)$ computed from the joint.

### 2.4 Exercises: Quizzes 01–02 on modelling (S16–S17)

**Quiz 01 — Snuffles** (S16): two conditions, Sinus congestion (S) and Flu (F); sinus congestion is caused by Allergy (A) or flu; symptoms Headache (H), Runny nose (R), feVer (V). Runny nose and headache are caused directly by sinus congestion only; fever comes from flu only. Which of the four networks on slide 16 is best?

**Quiz 02 — Rainy city** (S17): Kim looks at the sky every morning. If cloudy (C), she brings an umbrella (U) 80% of the time, otherwise 10%. Cloudy mornings give afternoon rain (R) with probability 0.7, clear mornings 0.3. 60% of mornings are cloudy. Walking home she gets wet (W): with rain and umbrella 0.2, with rain and no umbrella 1.0, without rain 0.1 regardless of the umbrella. Construct the network.

> [!example]- Supplementary — worked answers (expand after trying)
> **Quiz 01.** Network **(ii)**: $A \to S \leftarrow F$, $S \to R$, $S \to H$, $F \to V$. (i) draws $S \to F$, but flu causes sinus congestion, not the reverse; (iii) makes Runny nose a child of Allergy directly, although allergies cause runny noses only through congestion; (iv) omits $F \to S$, so flu could not cause congestion.
>
> **Quiz 02.** $C \to U$, $C \to R$, $U \to W$, $R \to W$, with $P(c) = 0.6$; $P(u \mid c) = 0.8$, $P(u \mid \neg c) = 0.1$; $P(r \mid c) = 0.7$, $P(r \mid \neg c) = 0.3$; $P(w \mid r, u) = 0.2$, $P(w \mid r, \neg u) = 1.0$, $P(w \mid \neg r, u) = P(w \mid \neg r, \neg u) = 0.1$. (Supplementary computation with this network: $P(w) \approx 0.308$ and $P(r \mid w) \approx 0.850$.)

> [!question]- Check yourself — the network
> - Write the joint distribution of a Bayesian network. *$P(x_1, \dots, x_n) = \prod_i P(x_i \mid parents(X_i))$ (S18–S20).*
> - How many numbers does a Boolean node with k Boolean parents need? *$2^k$ (one probability per row; each row sums to 1) (S14–S15).*
> - In the burglary network, are JohnCalls and MaryCalls independent? *Not in general, but they are independent given Alarm (S18–S20).*

## 3. Exact inference

### 3.1 Computing with the factorization

**Burglary example** (S21): the probability that the alarm sounded, there was neither a burglary nor an earthquake, and both John and Mary called:

$$
P(j, m, a, \neg b, \neg e) = P(j \mid a)\, P(m \mid a)\, P(a \mid \neg b, \neg e)\, P(\neg b)\, P(\neg e) = 0.90 \times 0.70 \times 0.01 \times 0.999 \times 0.998 = 0.00628
$$

**Wet grass** (S22–S23): $P(R) = 0.2$; *Sprinkler* depends on *Rain*: $P(s \mid r) = 0.01$, $P(s \mid \neg r) = 0.4$; *Grass wet* depends on both: $P(g \mid s, r) = 0.99$, $P(g \mid s, \neg r) = 0.9$, $P(g \mid \neg s, r) = 0.8$, $P(g \mid \neg s, \neg r) = 0$. The probability that it is raining given wet grass:

$$
P(r \mid g) = \frac{\sum_s P(g, s, r)}{\sum_{s, r} P(g, s, r)} = \frac{0.00198 + 0.1584}{0.00198 + 0.288 + 0.1584 + 0} = \frac{891}{2491} \approx 35.77\%
$$

with e.g. $P(g, s, r) = P(g \mid s, r) P(s \mid r) P(r) = 0.99 \times 0.01 \times 0.2 = 0.00198$ and $P(g, s, \neg r) = 0.9 \times 0.4 \times 0.8 = 0.288$ (S23).

### 3.2 Inference by enumeration

Notation (S24): query variable $X$, evidence $\mathbf{E} = \mathbf{e}$, hidden variables $\mathbf{Y}$:

$$
P(X \mid \mathbf{e}) = \alpha\, P(X, \mathbf{e}) = \alpha \sum_{\mathbf{y}} P(X, \mathbf{e}, \mathbf{y})
$$

where $\alpha$ is the normalization constant.

**Example** (S25–S26): $P(Burglary \mid JohnCalls = true, MaryCalls = true)$; the hidden variables are *Earthquake* and *Alarm*:

$$
P(b \mid j, m) = \alpha \sum_e \sum_a P(b)\, P(e)\, P(a \mid b, e)\, P(j \mid a)\, P(m \mid a)
= \alpha\, P(b) \sum_e P(e) \sum_a P(a \mid b, e)\, P(j \mid a)\, P(m \mid a)
$$

Summing out naively costs $O(n 2^n)$ for $n$ Boolean variables (S25). Moving constant factors out of the sums (second form) lets the evaluation proceed top-down through an expression tree, multiplying along paths and adding at "+" nodes (S26).

```text
function ENUMERATION-ASK(X, e, bn) returns a distribution over X
  inputs: X, the query variable, e, observed values for variables E
          bn, a Bayes net with variables vars
  Q(X) ← a distribution over X, initially empty
  for each value xi of X do
    Q(xi) ← ENUMERATE-ALL(vars, e_xi) where e_xi is e extended with X = xi
  return NORMALIZE(Q(X))

function ENUMERATE-ALL(vars, e) returns a real number
  if EMPTY?(vars) then return 1.0
  V ← FIRST(vars)
  if V is an evidence variable with value v in e
    then return P(v | parents(V)) × ENUMERATE-ALL(REST(vars), e)
    else return Σ_v P(v | parents(V)) × ENUMERATE-ALL(REST(vars), e_v)
         where e_v is e extended with V = v
```

(S27) **Complexity** (S28): space linear in the number of variables (the FJPD is never built); time $O(2^n)$ for $n$ Boolean non-evidence variables — better than $O(n 2^n)$ but still grim, because subexpressions repeat: $P(j \mid a)P(m \mid a)$ and $P(j \mid \neg a)P(m \mid \neg a)$ are computed once for each value of $e$.

> [!warning] Supplementary — the alarm CPT on slides 13 and 21
> The slides print $P(a \mid B, E) = 0.70, 0.01, 0.70, 0.01$ for $(b, e), (b, \neg e), (\neg b, e), (\neg b, \neg e)$, and slide 21's product $0.00628$ uses $P(a \mid \neg b, \neg e) = 0.01$ consistently. With this table the alarm **does not depend on burglary at all**: $P(a \mid b, e) = P(a \mid \neg b, e)$ and $P(a \mid b, \neg e) = P(a \mid \neg b, \neg e)$. Consequently $P(b \mid j, m) = P(b) = 0.001$ — the calls tell us nothing about a burglary. The textbook's figure has $0.95, 0.94, 0.29, 0.001$, for which $P(j, m, a, \neg b, \neg e) = 0.000628$ and $P(b \mid j, m) \approx 0.284$. Both results are computed by the code in Section 8. Use the values your exam gives; the method is identical.

### 3.3 Variable elimination

**Idea** (S29): dynamic programming — evaluate the expression right to left (bottom-up), store intermediate results (**factors**), and sum over each variable only in the parts of the expression that depend on it.

```text
function ELIMINATION-ASK(X, e, bn) returns a distribution over X
  inputs: X, the query variable; e, observed values for variables E
          bn, a Bayesian network with variables vars
  factors ← [ ]
  for each V in ORDER(vars) do
    factors ← [MAKE-FACTOR(V, e) | factors]
    if V is a hidden variable then factors ← SUM-OUT(V, factors)
  return NORMALIZE(POINTWISE-PRODUCT(factors))
```

(S29) For the burglary query (S30–S31):

$$
P(B \mid j, m) = \alpha\, \underbrace{P(B)}_{f_1(B)} \sum_e \underbrace{P(e)}_{f_2(E)} \sum_a \underbrace{P(a \mid B, e)}_{f_3(A, B, E)}\, \underbrace{P(j \mid a)}_{f_4(A)}\, \underbrace{P(m \mid a)}_{f_5(A)}
$$

with $f_4(A) = \langle P(j \mid a), P(j \mid \neg a) \rangle = \langle 0.90, 0.05 \rangle$, $f_5(A) = \langle 0.70, 0.01 \rangle$, and $f_3$ a $2 \times 2 \times 2$ table. Then:

1. Sum out $A$: $f_6(B, E) = \sum_a f_3(a, B, E) \times f_4(a) \times f_5(a) = f_3(a, B, E) f_4(a) f_5(a) + f_3(\neg a, B, E) f_4(\neg a) f_5(\neg a)$, leaving $\alpha f_1(B) \times \sum_e f_2(E) \times f_6(B, E)$.
2. Sum out $E$: $f_7(B) = f_2(e) \times f_6(B, e) + f_2(\neg e) \times f_6(B, \neg e)$.
3. $P(B \mid j, m) = \alpha f_1(B) \times f_7(B)$: pointwise product and normalization (S31).

**Operations** (S32–S33):

- **Pointwise product** of $f_1$ and $f_2$: a factor over the **union** of their variables, each entry the product of the matching entries. With $Y_1..Y_k$ shared, $f(X_1..X_j, Y_1..Y_k, Z_1..Z_l) = f_1(X_1..X_j, Y_1..Y_k) \times f_2(Y_1..Y_k, Z_1..Z_l)$; for binary variables $f_1, f_2$ have $2^{j+k}$ and $2^{k+l}$ entries and the product $2^{j+k+l}$.
- **Summing out** a variable adds the sub-tables obtained by fixing it to each value: $f(B, C) = \sum_a f_3(A, B, C) = f_3(a, B, C) + f_3(\neg a, B, C)$. Factors that do not depend on the variable move outside the sum: $\sum_e f_2(E) f_3(A, B, E) f_4(A) f_5(A) = f_4(A) f_5(A) \sum_e f_2(E) f_3(A, B, E)$.

**Ordering** (S34): every elimination order gives a correct result, but different orders create different intermediate factors (summing out $E$ before $A$ is also valid). Heuristic: **every variable that is not an ancestor of a query or evidence variable is irrelevant** and can be removed.

**Example** (S35): chain $A \to B \to C$ and $B \to D$, with $P(a) = 0.5$; $P(b \mid a) = 0.5$, $P(b \mid \neg a) = 0$; $P(c \mid b) = 0.5$, $P(c \mid \neg b) = 0$; $P(d \mid b) = 0.5$, $P(d \mid \neg b) = 0$. Compute $P(B \mid \neg c)$: $D$ is irrelevant; $P(B \mid \neg c) = \alpha\, P(\neg c \mid B) \sum_a P(B \mid a) P(a)$. Sum out $A$: $f_4(B) = \sum_a P(B \mid a)P(a)$; join $f_5(B, \neg c) = f_1(B) \times f_4(B)$; normalize: $P(b \mid \neg c) = f_5(b, \neg c) / (f_5(b, \neg c) + f_5(\neg b, \neg c))$.

> [!example] Supplementary — finishing slide 35's example
> $f_4(b) = 0.5 \times 0.5 + 0 \times 0.5 = 0.25$, $f_4(\neg b) = 0.75$. $f_1(b) = P(\neg c \mid b) = 0.5$, $f_1(\neg b) = P(\neg c \mid \neg b) = 1$. So $f_5(b) = 0.125$, $f_5(\neg b) = 0.75$, and $P(b \mid \neg c) = 0.125 / 0.875 = 1/7 \approx 0.143$.

### 3.4 Complexity of exact inference

(S36–S37) It depends strongly on the network structure:

- **Singly connected networks (polytrees)** — at most one undirected path between any two nodes: time and space **linear** in the network size (number of CPT entries); linear in the number of nodes if the number of parents is bounded.
- **Multiply connected networks**: exponential time and space in the worst case, even with bounded parents. Inference in Bayesian networks is **NP-hard**.

### 3.5 Exercise: Quiz 02 — inference (S38–S39)

A smell of sulfur (S) can be caused by rotten eggs (E) or by the Mayan Apocalypse (M), which also makes the oceans boil (B). CPTs: $P(+e) = 0.4$; $P(+m) = 0.1$; $P(+s \mid E, M)$: $(+e, +m)$ 1.0, $(+e, -m)$ 0.8, $(-e, +m)$ 0.3, $(-e, -m)$ 0.1; $P(+b \mid +m) = 1.0$, $P(+b \mid -m) = 0.1$. Find: the joint factorization; $P(+e, +s, -m, +b)$; $P(+b)$; $P(+m \mid +b)$; $P(+e \mid +m)$; $P(+m \mid +s, +b, +e)$.

> [!example]- Supplementary — worked answer (expand after trying)
> - $P(E, S, M, B) = P(E)\, P(M)\, P(S \mid E, M)\, P(B \mid M)$.
> - $P(+e, +s, -m, +b) = 0.4 \times 0.9 \times 0.8 \times 0.1 = 0.0288$.
> - $P(+b) = P(+b \mid +m)P(+m) + P(+b \mid -m)P(-m) = 1.0 \times 0.1 + 0.1 \times 0.9 = 0.19$.
> - $P(+m \mid +b) = 0.1 / 0.19 \approx 0.526$.
> - $P(+e \mid +m) = P(+e) = 0.4$ — $E$ and $M$ are independent (no path between them except through the common child $S$, which is unobserved).
> - $P(+m \mid +s, +b, +e) = \dfrac{0.1 \times 1.0 \times 1.0}{0.1 \times 1.0 \times 1.0 + 0.9 \times 0.8 \times 0.1} = \dfrac{0.1}{0.172} \approx 0.581$ (the $P(+e)$ factor cancels).
>
> All values computed by enumeration in Section 8.

> [!question]- Check yourself — inference
> - What does inference by enumeration compute, and what is α? *Sum the joint over the hidden variables for each value of the query, then normalize: α makes the values sum to 1 (S24–S28).*
> - How does variable elimination improve on enumeration? *It stores intermediate results as factors and sums out variables once, avoiding repeated work; the answer is the same (S29–S35).*
> - When is exact inference easy? *For polytrees (at most one path between any two nodes) it is linear; in general it is NP-hard (S36–S37).*

## 4. Building Bayesian networks

### 4.1 Learning scenarios

(S41) Following Heckerman's tutorial (cited on the slide):

| Structure | Variables | What to do |
| --- | --- | --- |
| known | all observable | estimate the CPT entries only |
| known | some hidden | gradient descent (greedy hill climbing) on a criterion function |
| unknown | all observable | search the model space to reconstruct the topology |
| unknown | all hidden | no good algorithms known |

### 4.2 Construction from conditional independence

The **chain rule** holds for any variables (S42):

$$
P(x_1, \dots, x_n) = \prod_{i=1}^{n} P(x_i \mid x_{i-1}, \dots, x_1)
$$

A Bayesian network asserts that for every $X_i$, $P(X_i \mid X_{i-1}, \dots, X_1) = P(X_i \mid X_{Parent(i)})$ with $Parent(i) \subseteq \{X_{i-1}, \dots, X_1\}$: each node is conditionally independent of its other predecessors given its parents (S42–S43).

**Procedure** (S43):

1. **Nodes:** choose the variables and an order $X_1, \dots, X_n$. Any order works, but the network is more compact if **causes precede effects**.
2. **Links:** for $i = 1..n$, choose from $X_1..X_{i-1}$ a **minimal** set of parents satisfying the equation above, and add a link from each parent to $X_i$.
3. **CPTs:** write $P(X_i \mid X_{Parent(i)})$.

Intuitively, the parents of $X_i$ are the predecessors that **directly** influence it (S44): *MaryCalls* is influenced by *Burglary* and *Earthquake* only through the *Alarm*, and given the alarm, John's call tells nothing more, so $P(MaryCalls \mid JohnCalls, Alarm, Earthquake, Burglary) = P(MaryCalls \mid Alarm)$ and *Alarm* is its only parent.

Properties (S45): the result is **acyclic** (each node links only to earlier nodes), has **no redundant probabilities**, hence cannot be inconsistent — a domain expert cannot build a network that violates the axioms of probability.

## 5. Case study: fire diagnosis

(S46–S58) Diagnose a fire in a building from noisy reports that everyone is leaving. Variables (S47): *Tampering* (T), *Fire* (F), *Alarm* (A), *Smoke* (S), *Leaving* (L), *Report* (R). Order following the causal sequence: F, T, A, S, L, R (S48). Starting from the chain rule

$$
P(F, T, A, S, L, R) = P(F)\, P(T \mid F)\, P(A \mid F, T)\, P(S \mid F, T, A)\, P(L \mid F, T, A, S)\, P(R \mid F, T, A, S, L)
$$

simplify with the domain knowledge (S49–S53): tampering is independent of fire, $P(T \mid F) = P(T)$; the alarm depends on both fire and tampering; smoke depends only on fire, $P(S \mid F)$; leaving depends only on the alarm, $P(L \mid A)$; the report depends only on leaving, $P(R \mid L)$. Result (S54):

$$
P(F, T, A, S, L, R) = P(F)\, P(T)\, P(A \mid F, T)\, P(S \mid F)\, P(L \mid A)\, P(R \mid L)
$$

```mermaid
flowchart TD
  T[Tampering] --> A[Alarm]
  F[Fire] --> A
  F --> S[Smoke]
  A --> L[Leaving]
  L --> R[Report]
```

**CPTs** (S56): $P(t) = 0.02$; $P(f) = 0.01$; $P(a \mid T, F)$: $(t, f)$ 0.5, $(t, \neg f)$ 0.85, $(\neg t, f)$ 0.99, $(\neg t, \neg f)$ 0.0001; $P(s \mid f) = 0.9$, $P(s \mid \neg f) = 0.01$; $P(l \mid a) = 0.88$, $P(l \mid \neg a) = 0.001$; $P(r \mid l) = 0.75$, $P(r \mid \neg l) = 0.01$.

**Number of parameters** (S55, S58): one each for *Fire* and *Tampering*, four for *Alarm* (one per parent combination), two each for *Smoke*, *Leaving*, *Report*: $1 + 1 + 4 + 2 + 2 + 2 = 12$, versus $2^6 - 1 = 63$ for the FJPD.

### 5.1 A joint probability

(S57) $P(t, \neg f, a, \neg s, l, r) = P(t) \times P(\neg f) \times P(a \mid t, \neg f) \times P(\neg s \mid \neg f) \times P(l \mid a) \times P(r \mid l) = 0.02 \times 0.99 \times 0.85 \times 0.99 \times 0.88 \times 0.75$.

> [!warning] Supplementary — the value on slide 57
> The slide writes the result as $0.126$. The product is $0.02 \times 0.99 = 0.0198$; $\times 0.85 = 0.01683$; $\times 0.99 = 0.016662$; $\times 0.88 = 0.014662$; $\times 0.75 \approx$ **0.0110**. The factors on the slide are right; only the final number is off by about a factor of 11.

> [!example] Supplementary — diagnosis from a report
> By enumeration over the network (Section 8): $P(fire \mid report) \approx 0.231$ and $P(tampering \mid report) \approx 0.399$, up from priors 0.01 and 0.02. A report of people leaving makes tampering more likely than fire, because tampering is more common a priori and triggers the alarm with probability 0.85.

## 6. Bayesian networks vs. the full joint distribution

- A Boolean variable with $k$ Boolean parents has $2^k$ rows; if every variable has at most $k$ parents, the network needs $n 2^k$ numbers — **linear in $n$**, versus $O(2^n)$ for the FJPD (S59).
- Example: 30 Boolean variables with 5 parents each need $30 \times 2^5 = 960$ probabilities, versus $2^{30}$ (over a billion) for the FJPD (S59).
- Hepar-BN (about 60 nodes, at most 4 parents): about $60 \times 2^4 = 960 = 15 \times 2^6$ probabilities instead of $2^{60}$ (S60; Onisko, Druzdzel and Wasyluk, 1999).
- If the network is (nearly) fully connected, $k \approx n$, there is little saving: Bayesian networks pay off in **sparse** (locally structured) domains, where each component interacts with few others; otherwise simplifying assumptions are needed (S61).
- **Where do CPTs come from?** (S62) From experts (tedious, costly, not always reliable) or from data by machine learning — algorithms learn both structure and numbers, although enough data can be hard to get; still usually better than specifying the FJPD.

## 7. Independence at a glance

> [!tip] Supplementary — reading independence from three-node patterns
> | Pattern | Example | $X$ and $Z$ independent? |
> | --- | --- | --- |
> | chain $X \to Y \to Z$ | Burglary → Alarm → JohnCalls | dependent; independent **given** $Y$ |
> | common cause $X \leftarrow Y \to Z$ | JohnCalls ← Alarm → MaryCalls | dependent; independent **given** $Y$ |
> | common effect $X \to Y \leftarrow Z$ | Eggs → Sulfur ← Mayan | **independent**; dependent given $Y$ ("explaining away") |
>
> The last row explains Quiz 02: $P(+e \mid +m) = P(+e)$, but once sulfur is observed, learning about $M$ changes our belief about $E$.

## 8. Supplementary — exact inference by enumeration in Python

```python
from itertools import product


class BayesNet:
    """Boolean Bayesian network: nodes in topological order, CPT[node][parent values] = P(node = True)."""

    def __init__(self, nodes):
        self.nodes = nodes  # list of (name, parents, cpt)

    def p(self, name, value, event):
        _, parents, cpt = next(n for n in self.nodes if n[0] == name)
        pt = cpt[tuple(event[q] for q in parents)]
        return pt if value else 1 - pt

    def joint(self, event):
        """P(x1, ..., xn) = product of P(xi | parents(Xi)) (slide 18)."""
        result = 1.0
        for name, _, _ in self.nodes:
            result *= self.p(name, event[name], event)
        return result

    def enumeration_ask(self, x, evidence):
        """ENUMERATION-ASK (slide 27): P(X = True | e) by summing out the hidden variables."""
        hidden = [n for n, _, _ in self.nodes if n != x and n not in evidence]
        q = {}
        for xv in (True, False):
            q[xv] = sum(self.joint({**evidence, x: xv, **dict(zip(hidden, values))})
                        for values in product((True, False), repeat=len(hidden)))
        return q[True] / (q[True] + q[False])


# Burglary network with the CPTs printed on slides 13 and 21.
burglary = BayesNet([("B", [], {(): 0.001}), ("E", [], {(): 0.002}),
                     ("A", ["B", "E"], {(True, True): 0.70, (True, False): 0.01, (False, True): 0.70, (False, False): 0.01}),
                     ("J", ["A"], {(True,): 0.90, (False,): 0.05}), ("M", ["A"], {(True,): 0.70, (False,): 0.01})])
print(f"P(j, m, a, ~b, ~e) = {burglary.joint({'J': True, 'M': True, 'A': True, 'B': False, 'E': False}):.5f}")
print(f"P(b | j, m) = {burglary.enumeration_ask('B', {'J': True, 'M': True}):.4f}")
# The textbook's alarm CPT (0.95, 0.94, 0.29, 0.001) for comparison.
textbook = BayesNet(burglary.nodes[:2] + [("A", ["B", "E"], {(True, True): 0.95, (True, False): 0.94,
                                                            (False, True): 0.29, (False, False): 0.001})]
                    + burglary.nodes[3:])
print(f"textbook CPT: P(b | j, m) = {textbook.enumeration_ask('B', {'J': True, 'M': True}):.4f}")

# Wet grass (slides 22-23).
grass = BayesNet([("R", [], {(): 0.2}), ("S", ["R"], {(True,): 0.01, (False,): 0.4}),
                  ("G", ["S", "R"], {(True, True): 0.99, (True, False): 0.9, (False, True): 0.8, (False, False): 0.0})])
print(f"P(r | g) = {grass.enumeration_ask('R', {'G': True}):.4f}")

# Slide 35: A -> B -> C, B -> D.
chain = BayesNet([("A", [], {(): 0.5}), ("B", ["A"], {(True,): 0.5, (False,): 0.0}),
                  ("C", ["B"], {(True,): 0.5, (False,): 0.0}), ("D", ["B"], {(True,): 0.5, (False,): 0.0})])
print(f"P(b | ~c) = {chain.enumeration_ask('B', {'C': False}):.4f}")

# Quiz 02 (slides 38-39): rotten eggs, Mayan apocalypse, sulfur, boiling oceans.
mayan = BayesNet([("E", [], {(): 0.4}), ("M", [], {(): 0.1}),
                  ("S", ["E", "M"], {(True, True): 1.0, (True, False): 0.8, (False, True): 0.3, (False, False): 0.1}),
                  ("B", ["M"], {(True,): 1.0, (False,): 0.1})])
print(f"P(+e, +s, -m, +b) = {mayan.joint({'E': True, 'S': True, 'M': False, 'B': True}):.4f}")
p_b = sum(mayan.joint({'E': e, 'S': s, 'M': m, 'B': True}) for e, s, m in product((True, False), repeat=3))
print(f"P(+b) = {p_b:.4f}")
print(f"P(+m | +b) = {mayan.enumeration_ask('M', {'B': True}):.4f}")
print(f"P(+e | +m) = {mayan.enumeration_ask('E', {'M': True}):.4f}")
print(f"P(+m | +s, +b, +e) = {mayan.enumeration_ask('M', {'S': True, 'B': True, 'E': True}):.4f}")

# Fire diagnosis (slides 46-58).
fire = BayesNet([("T", [], {(): 0.02}), ("F", [], {(): 0.01}),
                 ("A", ["T", "F"], {(True, True): 0.5, (True, False): 0.85, (False, True): 0.99, (False, False): 0.0001}),
                 ("S", ["F"], {(True,): 0.9, (False,): 0.01}), ("L", ["A"], {(True,): 0.88, (False,): 0.001}),
                 ("R", ["L"], {(True,): 0.75, (False,): 0.01})])
print(f"P(t, ~f, a, ~s, l, r) = {fire.joint({'T': True, 'F': False, 'A': True, 'S': False, 'L': True, 'R': True}):.4f}")
print(f"P(fire | report) = {fire.enumeration_ask('F', {'R': True}):.4f}, P(tampering | report) = {fire.enumeration_ask('T', {'R': True}):.4f}")

# Quiz 02 "rainy city" (slide 17): C -> U, C -> R, U -> W, R -> W.
rain = BayesNet([("C", [], {(): 0.6}), ("U", ["C"], {(True,): 0.8, (False,): 0.1}),
                 ("R", ["C"], {(True,): 0.7, (False,): 0.3}),
                 ("W", ["R", "U"], {(True, True): 0.2, (True, False): 1.0, (False, True): 0.1, (False, False): 0.1})])
p_w = sum(rain.joint({'C': c, 'U': u, 'R': r, 'W': True}) for c, u, r in product((True, False), repeat=3))
print(f"rainy city: P(wet) = {p_w:.4f}, P(rain | wet) = {rain.enumeration_ask('R', {'W': True}):.4f}")
print("CPT sizes: fire network", 1 + 1 + 4 + 2 + 2 + 2, "vs FJPD", 2 ** 6 - 1, "| 30 nodes, 5 parents:", 30 * 2 ** 5, "vs", 2 ** 30)
# P(j, m, a, ~b, ~e) = 0.00628
# P(b | j, m) = 0.0010
# textbook CPT: P(b | j, m) = 0.2842
# P(r | g) = 0.3577
# P(b | ~c) = 0.1429
# P(+e, +s, -m, +b) = 0.0288
# P(+b) = 0.1900
# P(+m | +b) = 0.5263
# P(+e | +m) = 0.4000
# P(+m | +s, +b, +e) = 0.5814
# P(t, ~f, a, ~s, l, r) = 0.0110
# P(fire | report) = 0.2305, P(tampering | report) = 0.3992
# rainy city: P(wet) = 0.3076, P(rain | wet) = 0.8505
# CPT sizes: fire network 12 vs FJPD 63 | 30 nodes, 5 parents: 960 vs 1073741824
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Compute joint, marginal and conditional probabilities** from a full joint table (S4–S8).
> - **Read a Bayesian network**: nodes, arcs, CPTs; each row sums to 1 (S10–S15).
> - **The factorization** and **compute one joint entry** from the CPTs (S18–S23, S57).
> - **Answer a query by enumeration** and normalize with α (S24–S28, quiz S38–S39).
> - **Variable elimination**: factors, pointwise product, summing out, ordering (S29–S35).
> - **Complexity**: polytrees linear, general NP-hard (S36–S37).
> - **Build a network** from a causal story; **count parameters** vs the full joint (S42–S45, S59–S62).
> - **Independence vs conditional independence** (§7).

## Common misconceptions and important distinctions

- **Arrows are direct influences, not just correlations**; a good network puts causes before effects, which also keeps it compact.
- **Each CPT row sums to 1**, not each column; a Boolean node needs only $P(X = true)$ per row.
- **Independence ≠ conditional independence.** JohnCalls and MaryCalls are dependent, but independent given Alarm; Eggs and Mayan are independent, but dependent given Sulfur.
- **$\alpha$ is applied at the end**: compute unnormalized values for every value of the query, then divide by their sum.
- **Variable elimination is exact**; it only avoids recomputation. The order affects cost, not the answer.
- **Polytrees are easy; general networks are NP-hard.**
- **Check the CPTs you are given**: a CPT that does not vary with a parent removes that parent's influence (slides 13/21).

## Summary

- Probability: joint, marginal and conditional distributions; the FJPD answers every query but grows as $2^n$.
- A Bayesian network is a DAG with CPTs; the joint is $\prod_i P(x_i \mid parents(X_i))$; arcs encode direct influence and conditional independence.
- Exact inference: enumeration ($O(2^n)$ time, linear space) and variable elimination (factors, pointwise product, summing out, ordering, pruning irrelevant variables); linear for polytrees, NP-hard in general.
- Construction: order variables causes-first, choose minimal parents, fill CPTs; the network is acyclic and consistent by construction.
- Networks need $n 2^k$ numbers instead of $2^n$ — e.g. 12 instead of 63 for the fire network — and pay off in sparse domains.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **joint distribution** | probabilities of every combination of variable values |
| **marginal probability** | probability of one variable, summing out the others |
| **conditional probability** | P(A \| B): probability of A once B is known |
| **Bayesian network** | a DAG whose nodes have probability tables given their parents |
| **CPT** | conditional probability table of a node given its parents |
| **conditional independence** | A and B independent once C is known |
| **inference by enumeration** | answer a query by summing the joint over hidden variables |
| **normalization constant α** | the factor that makes the answers sum to 1 |
| **variable elimination** | enumeration that reuses intermediate factors |
| **polytree** | a network with at most one undirected path between any two nodes |

## Review questions

1. From the sunshine/rain table, compute $P(R = 1)$ and $P(R = 1 \mid S = 1)$.
2. Using the dentist FJPD, compute $P(cavity \mid toothache)$.
3. Write the joint factorization of the burglary network.
4. How many independent numbers does a Boolean node with 3 Boolean parents need?
5. Compute $P(\neg r \mid g)$ for the wet-grass network.
6. Why is inference by enumeration $O(2^n)$, and what does variable elimination save?
7. What is a factor? Define the pointwise product and summing out.
8. Which variables are irrelevant to a query, according to slide 34's heuristic?
9. Distinguish polytrees and multiply connected networks in terms of inference cost.
10. Build the fire network's factorization from the chain rule and count its parameters.
11. Why does a Bayesian network built by the construction procedure never violate the probability axioms?
12. When do Bayesian networks fail to save space?

> [!question]- Short answers
> 1. $P(R = 1) = 0.08 + 0.02 = 0.10$; $P(R = 1 \mid S = 1) = 0.02 / 0.72 \approx 0.028$.
> 2. $(0.108 + 0.012) / 0.2 = 0.6$.
> 3. $P(B)\, P(E)\, P(A \mid B, E)\, P(J \mid A)\, P(M \mid A)$.
> 4. $2^3 = 8$.
> 5. $1 - 891/2491 = 1600/2491 \approx 0.642$.
> 6. It sums over all assignments of the hidden variables; VE stores factors so shared subexpressions (e.g. $P(j \mid a)P(m \mid a)$) are computed once.
> 7. A table over some variables; pointwise product multiplies matching entries over the union of variables; summing out adds the sub-tables for each value of the eliminated variable.
> 8. Variables that are neither ancestors of the query nor of the evidence variables.
> 9. Polytrees: linear in the network size; multiply connected: exponential in the worst case (NP-hard).
> 10. $P(F)P(T)P(A \mid F, T)P(S \mid F)P(L \mid A)P(R \mid L)$; $1 + 1 + 4 + 2 + 2 + 2 = 12$.
> 11. Each node is linked only to earlier nodes (no cycles) and every probability is specified exactly once, so there is no redundancy and hence no inconsistency.
> 12. When the network is (nearly) fully connected ($k \approx n$).

## References

- Lecture slides: `Lecture4-P3-Bayesian Network (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Slide 63 acknowledgements: the slides are mainly based on *Artificial Intelligence: A Modern Approach* (3rd edition), with parts adapted from Cristina Conati's CPSC 322 (University of British Columbia) and Charikar & Sadigh's CS221 (Stanford, 2019). In the 4th edition the material is in Chapters 12–13.
- D. Heckerman, "A Tutorial on Learning with Bayesian Networks", in *Learning in Graphical Models*, M. Jordan (ed.), MIT Press, 1999 (cited on slide 41).
- A. Onisko, M. J. Druzdzel and H. Wasyluk, "A Bayesian Network Model for Diagnosis of Liver Disorders", 1999 (cited on slide 60).

Previous: [[Library/artificial-intelligence/first-order-logic|Lecture 4.2]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
