---
title: Lecture 4.2 — First-Order Logic and First-Order Inference
note_id: artificial-intelligence-first-order-logic
lang: en
type: article
order: 42
sources:
  - Lecture4-P2-FOL-based Logical Agents (local teaching source) (slides 1–84)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapters 8–9"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - logic
  - first-order-logic
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture4-P2-FOL-based Logical Agents (local teaching source)`. **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked answers and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Library/artificial-intelligence/propositional-logic|Lecture 4.1]]: models, entailment, CNF, resolution, forward and backward chaining in propositional logic.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Propositional logic ([[Library/artificial-intelligence/propositional-logic|Lecture 4.1]]) needs a separate symbol for every fact: "pit in square 1,2", "pit in square 1,3", and so on, with no way to say "every square next to a pit is breezy" in one sentence. **First-order logic (FOL)** adds **objects**, **relations**, **functions** and the quantifiers **for all (∀)** and **there exists (∃)**, so general rules can be written once. This lecture covers FOL's syntax and meaning, how to translate English into FOL correctly, and how to reason with it: instantiating quantifiers, **unification** (finding the substitution that makes two expressions match), **Generalized Modus Ponens** for forward and backward chaining, and **resolution** after converting to CNF with **Skolemization**. Exam favourites: translate sentences into FOL, find a most general unifier, and prove a goal by forward chaining or resolution (the crime example, "Did Curiosity kill the cat?").

The syllabus pairs this lecture with Lecture 4.1 under "Logical inference with propositional logic and first-order logic" (§5, week 5). Propositional logic needs one sentence per square to say "squares next to pits are breezy". **First-order logic (FOL)** talks about **objects and relations** and can say it once, with variables and quantifiers. The lecture covers (S2): representation revisited; FOL syntax and semantics; writing FOL sentences; first-order inference (instantiation, propositionalization); unification and lifting; forward and backward chaining; resolution.

**Learning objectives.** After this lecture you should be able to:

- explain why FOL is more expressive than propositional logic, and what models and interpretations are in FOL;
- write FOL sentences with correct quantifier/connective pairs ($\forall$ with $\Rightarrow$, $\exists$ with $\land$);
- apply Universal and Existential Instantiation and explain propositionalization and its limits;
- compute most general unifiers, including failure by occur check;
- apply Generalized Modus Ponens in forward and backward chaining;
- convert FOL sentences to CNF (with Skolemization) and prove goals by resolution refutation.

**Roadmap.**

1. Why a richer representation (§1).
2. Syntax and semantics: models, interpretations, terms, quantifiers (§2).
3. Writing FOL sentences: case studies (§3).
4. First-order inference: universal and existential instantiation, propositionalization (§4).
5. Unification and lifting (§5).
6. Forward and backward chaining with Generalized Modus Ponens (§6).
7. Resolution: CNF with Skolemization, the resolution rule, a full proof (§7).
8. Python code (§8, supplementary).

**Before you start:** [[Library/artificial-intelligence/propositional-logic|Lecture 4.1]] (entailment, CNF, resolution, forward and backward chaining).

## 1. Representation revisited

**Programming languages** (S4) store facts in data structures (e.g. `World[2,2] ← Pit`) and use domain-specific procedures to update them. They lack general mechanisms to **derive new facts** and cannot easily express **partial information**: to say "there is a pit in [2,2] or [3,1]" a program can only mark a value "unknown", while propositional logic writes $P_{2,2} \lor P_{3,1}$.

**Propositional logic** (S5) separates knowledge from domain-independent inference and is **compositional** (the meaning of $S_{1,4} \land S_{1,2}$ comes from the meanings of its parts), but has **limited expressive power**: "squares adjacent to pits are breezy" needs one sentence per square, e.g. $B_{1,1} \Leftrightarrow (P_{1,2} \lor P_{2,1})$, $B_{2,2} \Leftrightarrow (P_{1,2} \lor P_{2,1} \lor P_{3,2} \lor P_{2,3})$, …

**First-order logic** (S6–S7) is built around:

| Element | Referred to by | Examples |
| --- | --- | --- |
| **Objects** | nouns, noun phrases | people, numbers, colors, Joe, games |
| **Relations** | verbs, verb phrases | unary (properties): red, prime; $n$-ary: brother of, comes between |
| **Functions** | relations with exactly one value per input | father of, best friend, sum of |

Examples (S7): "One plus two equals three" — objects one, two, three, one plus two; relation *equals*; function *plus*. "Squares neighboring the Wumpus are smelly" — objects squares, Wumpus; relation *neighboring*; property *smelly*. "Evil King John ruled England in 1200" — objects John, England, 1200; relation *ruled during*; properties *evil*, *king*.

**Types of logics** (S8):

| Language | Ontological commitment (what exists) | Epistemological commitment (what the agent believes) |
| --- | --- | --- |
| Propositional logic | facts | true / false / unknown |
| First-order logic | facts, objects, relations | true / false / unknown |
| Temporal logic | facts, objects, relations, time | true / false / unknown |
| Probability theory | facts | degree of belief $\in [0, 1]$ |
| Fuzzy logic | facts with degree of truth $\in [0, 1]$ | known interval value |

## 2. Syntax and semantics of FOL

### 2.1 Models and interpretations

A FOL **model** is a set of objects (the **domain**) together with relations and functions on them; entailment and validity are defined over models as before (S10). The number of models is unbounded — there are 137,506,194,466 models with six or fewer objects for a small vocabulary — so **entailment by enumerating models is infeasible** (S10).

**Concrete model** (S11–S13): 5 objects — Richard the Lionheart (King of England 1189–1199), King John (1199–1215), Richard's left leg, John's left leg, a crown; 2 binary relations — *brother* $\{\langle Richard, John \rangle, \langle John, Richard \rangle\}$ and *on head* $\{\langle crown, John \rangle\}$; 3 unary relations — *person*, *king*, *crown*; 1 unary function — *left leg* (Richard → Richard's left leg, John → John's left leg).

**Symbols** (S14): **constant** symbols name objects (*Richard*, *John*); **predicate** symbols name relations (*Brother*, *OnHead*, *Person*, *King*, *Crown*); **function** symbols name functions (*LeftLeg*). Each predicate and function symbol has an **arity** (*Brother(x, y)* binary, *LeftLeg(x)* unary); by convention these symbols start with an uppercase letter.

An **interpretation** specifies exactly which objects, relations and functions the symbols refer to; each model comes with an intended interpretation, e.g. *Richard* → Richard the Lionheart, *OnHead* → the on-head relation, *LeftLeg* → the left-leg function (S15).

### 2.2 Terms and sentences

- A **term** refers to an object: a constant, a variable, or a **complex term** $f(t_1, \dots, t_n)$ — e.g. *John*, *LeftLeg(John)*. A term with no variables is a **ground term** (S17). If $f$ refers to function $F$ and $t_1..t_n$ to objects $d_1..d_n$, then $f(t_1..t_n)$ refers to $F(d_1..d_n)$: *LeftLeg(John)* is King John's left leg (S18).
- An **atomic sentence** is a predicate applied to terms, e.g. *Brother(Richard, John)*, *Married(Father(Richard), Mother(John))*. It is true if the relation holds among the referred objects (S19).
- **Complex sentences** use the connectives: $\neg Brother(LeftLeg(Richard), John)$, $Brother(Richard, John) \land Brother(John, Richard)$, $King(Richard) \lor King(John)$, $\neg King(Richard) \Rightarrow King(John)$. Sentences are true relative to a model and an interpretation (S20).

### 2.3 Quantifiers

**Universal** $\forall x\, P$ (S21): true in model $m$ iff $P$ is true with $x$ being **each** object of the model — a conjunction of all instantiations. The natural main connective is $\Rightarrow$: $\forall x\, Student(x, FIT) \Rightarrow Smart(x)$ makes a claim only about FIT students. Common mistake: using $\land$ — $\forall x\, Student(x, FIT) \land Smart(x)$ means "**everyone** is a FIT student and everyone is smart" (too strong).

**Existential** $\exists x\, P$ (S22): true iff $P$ is true for **some** object — a disjunction of instantiations. The natural connective is $\land$: $\exists x\, Student(x, FIT) \land Smart(x)$. Common mistake: using $\Rightarrow$ — $\exists x\, Student(x, FIT) \Rightarrow Smart(x)$ is already true if anyone is **not** at FIT (too weak).

**Nested quantifiers** (S23): order matters — $\forall x \exists y\, Loves(x, y)$ "everybody loves somebody" vs. $\exists x \forall y\, Loves(y, x)$ "there is someone loved by everyone". Reusing a variable name is confusing: in $\forall x\, (Crown(x) \lor \exists x\, Brother(Richard, x))$ the inner $x$ belongs to the innermost quantifier; use a different name, $\exists z\, Brother(Richard, z)$.

**Duality** (S24) — De Morgan rules for quantifiers:

$$
\forall x\, \neg P \equiv \neg \exists x\, P \qquad
\neg \forall x\, P \equiv \exists x\, \neg P \qquad
\forall x\, P \equiv \neg \exists x\, \neg P \qquad
\exists x\, P \equiv \neg \forall x\, \neg P
$$

E.g. $\forall x\, Likes(x, IceCream) \equiv \neg \exists x\, \neg Likes(x, IceCream)$ and $\exists x\, Likes(x, Broccoli) \equiv \neg \forall x\, \neg Likes(x, Broccoli)$ (S24).

> [!note] Supplementary — a slip on slide 24
> Slide 24 writes the second example's right-hand side with *IceCream*; by duality, $\exists x\, Likes(x, Broccoli)$ is equivalent to $\neg \forall x\, \neg Likes(x, Broccoli)$ — the object must stay the same.

**Equality** (S25): $term_1 = term_2$ is true iff both terms refer to the same object, e.g. $Father(John) = Henry$. Its negation insists on distinct objects: "Richard has at least two brothers" is $\exists x, y\; Brother(x, Richard) \land Brother(y, Richard) \land \neg(x = y)$.

## 3. Writing FOL sentences: case studies

**Kinship** (S27–S29): unary predicates *Male*, *Female*; binary predicates *Parent*, *Sibling*, *Brother*, *Sister*, *Child*, *Daughter*, *Son*, *Spouse*, *Wife*, *Husband*, *Grandparent*, *Grandchild*, *Cousin*, *Aunt*, *Uncle*; functions *Mother*, *Father*. Axioms:

$$
\begin{aligned}
&\forall m, c\;\; Mother(c) = m \Leftrightarrow Female(m) \land Parent(m, c) \\
&\forall w, h\;\; Husband(h, w) \Leftrightarrow Male(h) \land Spouse(h, w) \\
&\forall x\;\; Male(x) \Leftrightarrow \neg Female(x) \\
&\forall p, c\;\; Parent(p, c) \Leftrightarrow Child(c, p) \\
&\forall g, c\;\; Grandparent(g, c) \Leftrightarrow \exists p\; Parent(g, p) \land Parent(p, c) \\
&\forall x, y\;\; Sibling(x, y) \Leftrightarrow \neg(x = y) \land \exists p\; Parent(p, x) \land Parent(p, y)
\end{aligned}
$$

**Theorems** are sentences entailed by the axioms, e.g. $\forall x, y\; Sibling(x, y) \Leftrightarrow Sibling(y, x)$. They add no new conclusions logically, but save work in practice (S29).

**Sets** (S30–S31): a set is the empty set or something adjoined to a set, $\forall s\; Set(s) \Leftrightarrow (s = \{\}) \lor (\exists x, s_2\; Set(s_2) \land s = \{x | s_2\})$; nothing can be adjoined to give the empty set, $\neg \exists x, s\; \{x | s\} = \{\}$; adjoining an existing element has no effect, $\forall x, s\; x \in s \Leftrightarrow s = \{x | s\}$; members are exactly the adjoined elements, $\forall x, s\; x \in s \Leftrightarrow \exists y, s_2\; (s = \{y | s_2\} \land (x = y \lor x \in s_2))$. Slide 31 then asks to interpret the definitions of subset ($s_1 \sqsubseteq s_2 \Leftrightarrow \forall x\, (x \in s_1 \Rightarrow x \in s_2)$), set equality (mutual subsets), intersection ($x \in s_1 \cap s_2 \Leftrightarrow x \in s_1 \land x \in s_2$) and union ($x \in s_1 \cup s_2 \Leftrightarrow x \in s_1 \lor x \in s_2$).

**Wumpus world in FOL** (S32–S34):

- Percepts carry a time step: $Percept([Stench, Breeze, Glitter, None, None], 5)$; actions $Turn(Right)$, $Turn(Left)$, $Forward$, $Shoot$, $Grab$, $Release$, $Climb$. To act, the agent asks $ASKVARS(\exists a\; BestAction(a, 5))$, which returns a binding such as $\{a/Grab\}$ (S32).
- Perception: $\forall t, s, g, m, c\;\; Percept([s, Breeze, g, m, c], t) \Rightarrow Breeze(t)$, and similarly for *Glitter*; reflex: $\forall t\; Glitter(t) \Rightarrow BestAction(Grab, t)$; adjacency: $\forall x, y, a, b\;\; Adjacent([x, y], [a, b]) \Leftrightarrow (x = a \land (y = b - 1 \lor y = b + 1)) \lor (y = b \land (x = a - 1 \lor x = a + 1))$ (S33).
- Hidden properties: $\forall s, t\;\; At(Agent, s, t) \land Breeze(t) \Rightarrow Breezy(s)$. **Diagnostic rule** (cause from effect): $\forall s\; Breezy(s) \Leftrightarrow \exists r\; Adjacent(r, s) \land Pit(r)$. **Causal rule** (effect from cause): $\forall r\; Pit(r) \Rightarrow [\forall s\; Adjacent(r, s) \Rightarrow Breezy(s)]$ (S34). One sentence now covers every square.

### 3.1 Exercise: Quiz 01 — writing FOL sentences (S35)

Predicates: $Pet(x)$, $Dog(x)$, $Cat(x)$, $Larger(x, y)$. Write: (1) If Bingo is a dog then Bingo is not a cat. (2) Every pet is a dog or a cat. (3) No dog is a cat. (4) Some dog is larger than every cat. (5) Every dog is larger than some cat. (6) Bingo is a dog who is larger than at least two cats.

> [!example]- Supplementary — worked answer (expand after trying)
> 1. $Dog(Bingo) \Rightarrow \neg Cat(Bingo)$
> 2. $\forall x\; Pet(x) \Rightarrow Dog(x) \lor Cat(x)$
> 3. $\forall x\; Dog(x) \Rightarrow \neg Cat(x)$ (equivalently $\neg \exists x\; Dog(x) \land Cat(x)$)
> 4. $\exists x\; Dog(x) \land \forall y\; (Cat(y) \Rightarrow Larger(x, y))$
> 5. $\forall x\; Dog(x) \Rightarrow \exists y\; (Cat(y) \land Larger(x, y))$
> 6. $Dog(Bingo) \land \exists x, y\; Cat(x) \land Cat(y) \land \neg(x = y) \land Larger(Bingo, x) \land Larger(Bingo, y)$
>
> Note the patterns: $\forall$ … $\Rightarrow$ and $\exists$ … $\land$; "at least two" needs equality.

> [!question]- Check yourself — writing FOL
> - Translate "all students who take AI are smart" and "some student failed". *∀x Student(x) ∧ Takes(x, AI) ⇒ Smart(x); ∃x Student(x) ∧ Failed(x) (S21–S25).*
> - What goes wrong with ∀x Student(x) ∧ Smart(x)? *It says everything is a smart student; ∀ goes with ⇒ (S21–S22).*
> - Is ∀x ∃y Loves(x, y) the same as ∃y ∀x Loves(x, y)? *No: the first says everyone loves someone; the second that there is someone loved by everyone (S23–S25).*

## 4. First-order inference

### 4.1 Universal and existential instantiation

$SUBST(\theta, \alpha)$ applies substitution $\theta$ to sentence $\alpha$ (S37).

$$
\frac{\forall v\; \alpha}{SUBST(\{v/g\}, \alpha)} \ \text{(UI, for any ground term } g\text{)}
\qquad
\frac{\exists v\; \alpha}{SUBST(\{v/k\}, \alpha)} \ \text{(EI, } k \text{ a new constant)}
$$

- **Universal Instantiation** can be applied many times: from $\forall x\; King(x) \land Greedy(x) \Rightarrow Evil(x)$ infer the instances for $\{x/John\}$, $\{x/Richard\}$, $\{x/Father(John)\}$, … (S38–S39).
- **Existential Instantiation** is applied **once**, with a **Skolem constant** $k$ that appears nowhere else in the KB: from $\exists x\; Crown(x) \land OnHead(x, John)$ infer $Crown(C_1) \land OnHead(C_1, John)$, then discard the existential sentence — e.g. after adding $Kill(Murderer, Victim)$, discard $\exists x\; Kill(x, Victim)$ (S38–S39). The new KB is not logically equivalent to the old one, but it is **inferentially equivalent**: it is satisfiable exactly when the old one is (S39).

### 4.2 Reduction to propositional inference

**Propositionalization** (S40–S41): instantiate every universally quantified sentence with all ground terms; the ground atomic sentences then act as proposition symbols. A ground sentence is entailed by the new KB iff it is entailed by the original (S40). Example: with $\forall x\; King(x) \land Greedy(x) \Rightarrow Evil(x)$, $King(John)$, $Greedy(John)$, $Brother(Richard, John)$, UI with $\{x/John\}$ and $\{x/Richard\}$ gives two propositional rules (S41).

Problems:

- With **function symbols** there are infinitely many ground terms: $Father(Father(Father(John)))$, … (S42). **Herbrand's theorem** (1930): if $KB \models \alpha$, then $\alpha$ is entailed by a **finite** subset of the propositionalized KB. So: for $n = 0, 1, 2, \dots$, instantiate with terms of depth $n$ ($n = 0$: *Richard, John*; $n = 1$: *Father(Richard), Father(John)*; …) and check entailment (S42).
- This works if $\alpha$ is entailed but **loops forever** if it is not. **Turing and Church (1936):** entailment in FOL is **semidecidable** — an algorithm can say yes to every entailed sentence, but none can also say no to every non-entailed one (S43).

## 5. Unification and lifting

### 5.1 Unification

$UNIFY(p, q) = \theta$ such that $SUBST(\theta, p) = SUBST(\theta, q)$ (S45):

| $p$ | $q$ | $\theta$ |
| --- | --- | --- |
| $Knows(John, x)$ | $Knows(John, Jane)$ | $\{x/Jane\}$ |
| $Knows(John, x)$ | $Knows(y, Steve)$ | $\{x/Steve, y/John\}$ |
| $Knows(John, x)$ | $Knows(y, Mother(y))$ | $\{y/John, x/Mother(John)\}$ |
| $Knows(John, x)$ | $Knows(x, Steve)$ | fail |

The last failure is only due to using $x$ in both sentences; **standardizing apart** (renaming, e.g. $Knows(z, Steve)$) removes the overlap (S45).

**Most general unifier** (S46): $UNIFY(Knows(John, x), Knows(y, z))$ could return $\{y/John, x/z\}$ or $\{y/John, x/John, z/John\}$; the first is **more general**. There is a single **MGU**, unique up to renaming of variables: $\{y/John, x/z\}$.

More examples (S47):

| $\omega_1$ | $\omega_2$ | MGU |
| --- | --- | --- |
| $A(B, C)$ | $A(x, y)$ | $\{x/B, y/C\}$ |
| $A(x, f(D, x))$ | $A(E, f(D, y))$ | $\{x/E, y/E\}$ |
| $A(x, y)$ | $A(f(C, y), z)$ | $\{x/f(C, y), y/z\}$ |
| $P(A, x, f(g(y)))$ | $P(y, f(z), f(z))$ | $\{y/A, x/f(z), z/g(A)\}$ |
| $P(x, g(f(A)), f(x))$ | $P(f(y), z, y)$ | no MGU |
| $P(x, f(y))$ | $P(z, g(w))$ | no MGU |

> [!note] Supplementary — composed vs. fully applied substitutions
> The slide writes $\{x/f(C, y), y/z\}$; applying the bindings to each other gives the equivalent fully applied form $\{x/f(C, z), y/z\}$. Likewise $\{y/A, x/f(z), z/g(A)\}$ is $\{y/A, x/f(g(A)), z/g(A)\}$ when fully applied — the form the code in Section 8 prints. The fifth row fails by the **occur check**: $x = f(y)$ and $y = f(x)$ would need $x = f(f(x))$; the sixth fails because $f \ne g$.

**Algorithm** (S48–S49):

```text
function UNIFY(x, y, θ) returns a substitution to make x and y identical
  inputs: x, a variable, constant, list, or compound expression
          y, a variable, constant, list, or compound expression
          θ, the substitution built up so far (optional, defaults to empty)
  if θ = failure then return failure
  else if x = y then return θ
  else if VARIABLE?(x) then return UNIFY-VAR(x, y, θ)
  else if VARIABLE?(y) then return UNIFY-VAR(y, x, θ)
  else if COMPOUND?(x) and COMPOUND?(y) then
    return UNIFY(x.ARGS, y.ARGS, UNIFY(x.OP, y.OP, θ))
  else if LIST?(x) and LIST?(y) then
    return UNIFY(x.REST, y.REST, UNIFY(x.FIRST, y.FIRST, θ))
  else return failure

function UNIFY-VAR(var, x, θ) returns a substitution
  if {var/val} ∈ θ then return UNIFY(val, x, θ)
  else if {x/val} ∈ θ then return UNIFY(var, val, θ)
  else if OCCUR-CHECK?(var, x) then return failure
  else return add {var/x} to θ
```

Slides 50–51 trace it on $P(a, x, f(g(y)))$ and $P(z, f(z), f(w))$ with $a$ a constant: $z$ binds to $a$, then $x$ to $f(a)$, then $w$ to $g(y)$, giving $\{z/a, x/f(a), w/g(y)\}$.

### 5.2 Exercise: Quiz 02 — find the MGU (S52)

(1) $P(f(A), g(x))$, $P(y, y)$; (2) $P(A, x, h(g(z)))$, $P(z, h(y), h(y))$; (3) $P(x, f(x), z)$, $P(g(y), f(g(B)), y)$; (4) $P(x, f(x))$, $P(f(y), y)$; (5) $P(x, f(z))$, $P(f(y), y)$.

> [!example]- Supplementary — worked answer (expand after trying)
> 1. $y = f(A)$ and $y = g(x)$ require $f(A) = g(x)$: different function symbols → **fail**.
> 2. $z = A$; $x = h(y)$; $h(g(z)) = h(y)$ gives $y = g(A)$: **$\{z/A, y/g(A), x/h(g(A))\}$**.
> 3. $x = g(y)$; $f(g(y)) = f(g(B))$ gives $y = B$; $z = y = B$: **$\{x/g(B), y/B, z/B\}$**.
> 4. $x = f(y)$ and $f(x) = y$ give $y = f(f(y))$ → **fail (occur check)**.
> 5. $x = f(y)$; $f(z) = y$: **$\{y/f(z), x/f(f(z))\}$**.
>
> All five checked with the UNIFY code in Section 8.

> [!question]- Check yourself — instantiation and unification
> - How often may Universal and Existential Instantiation be applied? *UI any number of times with any ground term; EI once, with a new Skolem constant (S37–S39).*
> - Find the MGU of Knows(John, x) and Knows(y, Mother(y)). *{y/John, x/Mother(John)} (S45–S49).*
> - Why does Knows(John, x) with Knows(x, Elizabeth) fail, and how is it fixed? *x would need to be both John and Elizabeth; standardize apart (rename the second x) to get {x/Elizabeth, x₂/John} (S45–S49).*

## 6. Forward and backward chaining

### 6.1 Generalized Modus Ponens

If some substitution $\theta$ makes each premise conjunct identical to a sentence already in the KB, the conclusion (with $\theta$ applied) can be asserted (S54). Example KB: $\forall x\; King(x) \land Greedy(x) \Rightarrow Evil(x)$, $\forall y\; Greedy(y)$, $King(John)$, $Brother(Richard, John)$. The substitution $\{x/John, y/John\}$ makes $King(x), Greedy(x)$ identical to $King(John), Greedy(y)$, so $Evil(John)$ follows (S54).

$$
\frac{p_1', p_2', \dots, p_n', \quad (p_1 \land p_2 \land \dots \land p_n \Rightarrow q)}{SUBST(\theta, q)} \qquad \text{where } SUBST(\theta, p_i') = SUBST(\theta, p_i) \text{ for all } i
$$

(S55) With $p_1' = King(John)$, $p_2' = Greedy(y)$, $p_1 = King(x)$, $p_2 = Greedy(x)$, $q = Evil(x)$, $\theta = \{x/John, y/John\}$: $SUBST(\theta, q) = Evil(John)$. All variables are universally quantified. GMP is a **lifted** version of Modus Ponens and is **sound** (S55).

**First-order definite clauses** (S56): exactly one positive literal — an atom, or an implication whose antecedent is a conjunction of positive literals and whose consequent is one positive literal, e.g. $King(x) \land Greedy(x) \Rightarrow Evil(x)$, $King(John)$, $Greedy(y)$. Variables are universally quantified. Not every KB can be written this way.

### 6.2 The crime example

"The law says that it is a crime for an American to sell weapons to hostile nations. The country Nono, an enemy of America, has some missiles, and all of its missiles were sold to it by Colonel West, who is American." (S57)

$$
\begin{aligned}
&American(x) \land Weapon(y) \land Sells(x, y, z) \land Hostile(z) \Rightarrow Criminal(x) \\
&\exists x\; Owns(Nono, x) \land Missile(x) \quad\leadsto\quad Owns(Nono, M_1),\ Missile(M_1) \ \text{(EI)} \\
&Missile(x) \land Owns(Nono, x) \Rightarrow Sells(West, x, Nono) \\
&Missile(x) \Rightarrow Weapon(x) \\
&Enemy(x, America) \Rightarrow Hostile(x) \\
&American(West), \quad Enemy(Nono, America)
\end{aligned}
$$

```text
function FOL-FC-ASK(KB, α) returns a substitution or false
  inputs: KB, the knowledge base, a set of first-order definite clauses
          α, the query, an atomic sentence
  local variables: new, the new sentences inferred on each iteration
  repeat until new is empty
    new ← { }
    for each rule in KB do
      (p1 ∧ ⋯ ∧ pn ⇒ q) ← STANDARDIZE-VARIABLES(rule)
      for each θ such that SUBST(θ, p1 ∧ ⋯ ∧ pn) = SUBST(θ, p1′ ∧ ⋯ ∧ pn′)
                 for some p1′, …, pn′ in KB
        q′ ← SUBST(θ, q)
        if q′ does not unify with some sentence already in KB or new then
          add q′ to new
          φ ← UNIFY(q′, α)
          if φ is not fail then return φ
    add new to KB
  return false
```

(S58) After standardizing the rules apart ($x_1, \dots, x_4$) (S59), the **first iteration** infers $Weapon(M_1)$, $Sells(West, M_1, Nono)$ and $Hostile(Nono)$ with $\theta = \{x_3/M_1, x_2/M_1, x_4/Nono\}$ (S61); the **second** infers $Criminal(West)$ with $\{x_1/West, y/M_1, z/Nono\}$, after which no new facts appear — a **fixed point** (S62).

**Properties** (S63–S66):

- **Sound** (every step is GMP) and **complete** for definite-clause KBs: it answers every entailed query.
- For **Datalog** (definite clauses without function symbols) it terminates in finitely many iterations. In general, entailment with definite clauses is **semidecidable**; forward chaining may not terminate if $\alpha$ is not entailed.
- A fact is not "new" if it is only a **renaming** of a known fact, e.g. $Likes(x, IceCream)$ vs. $Likes(y, IceCream)$ (S64).
- With function symbols, inference can explode: $Even(x) \Rightarrow Even(plus(x, 2))$, $Integer(x) \Rightarrow Even(times(2, x))$, $Even(x) \Rightarrow Integer(x)$, $Even(2)$ generate facts forever (S65).
- **Efficiency** (S66): **incremental forward chaining** — on iteration $k$ only match rules whose premises include a literal added on iteration $k - 1$; **database indexing** retrieves known facts in $O(1)$ (query $Missile(x)$ retrieves $Missile(M_1)$); widely used in deductive databases.

### 6.3 Exercise: Quiz 03 — forward chaining (S67)

KB: (1) $Parent(x, y) \land Male(x) \Rightarrow Father(x, y)$; (2) $Father(x, y) \land Father(x, z) \Rightarrow Sibling(y, z)$; (3) $Parent(Tom, John)$; (4) $Male(Tom)$; (5) $Parent(Tom, Fred)$. Run forward chaining to a fixed point.

> [!example]- Supplementary — worked answer (expand after trying)
> - **Iteration 1:** rule 1 with $\{x/Tom, y/John\}$ and $\{x/Tom, y/Fred\}$: $Father(Tom, John)$, $Father(Tom, Fred)$.
> - **Iteration 2:** rule 2 with all pairs of these: $Sibling(John, John)$, $Sibling(John, Fred)$, $Sibling(Fred, John)$, $Sibling(Fred, Fred)$.
> - **Iteration 3:** nothing new — fixed point.
>
> Note that rule 2 makes everyone their own sibling, because it lacks $\neg(y = z)$ (compare the kinship axiom on slide 28). Checked by program.

### 6.4 Backward chaining

```text
function FOL-BC-ASK(KB, query) returns a generator of substitutions
  return FOL-BC-OR(KB, query, { })

generator FOL-BC-OR(KB, goal, θ) yields a substitution
  for each rule (lhs ⇒ rhs) in FETCH-RULES-FOR-GOAL(KB, goal) do
    (lhs, rhs) ← STANDARDIZE-VARIABLES((lhs, rhs))
    for each θ′ in FOL-BC-AND(KB, lhs, UNIFY(rhs, goal, θ)) do
      yield θ′

generator FOL-BC-AND(KB, goals, θ) yields a substitution
  if θ = failure then return
  else if LENGTH(goals) = 0 then yield θ
  else do
    first, rest ← FIRST(goals), REST(goals)
    for each θ′ in FOL-BC-OR(KB, SUBST(θ, first), θ) do
      for each θ″ in FOL-BC-AND(KB, rest, θ′) do
        yield θ″
```

(S69) **OR** over the rules that can conclude a goal; **AND** over the premises of a chosen rule. On the crime KB, proving $Criminal(West)$ yields $\theta = \{x_1/West, y/x_3, x_3/M_1, z/x_2, x_2/Nono, x_4/Nono\}$ (S70).

**Properties** (S71): depth-first recursive proof search; space linear in the size of the proof; **incomplete** because of infinite loops (fix: check the current goal against every goal on the stack); inefficient because of repeated subgoals (fix: cache previous successes and failures); widely used in **logic programming**.

### 6.5 Exercise: Quiz 04 — backward chaining (S72–S73)

Same KB as Quiz 03. Find all solutions of $Parent(Tom, x)$, $Father(f, s)$, $Father(Tom, s)$, $Sibling(a, b)$.

> [!example]- Supplementary — worked answer (expand after trying)
> - $Parent(Tom, x)$: $\{x/John\}$, $\{x/Fred\}$ (facts 3 and 5) — as on slide 73.
> - $Father(Tom, s)$: rule 1 gives subgoals $Parent(Tom, s) \land Male(Tom)$; $s = John$ or $Fred$, and $Male(Tom)$ holds: $\{s/John\}$, $\{s/Fred\}$ (S73).
> - $Father(f, s)$: same rule with $f$ free: $\{f/Tom, s/John\}$, $\{f/Tom, s/Fred\}$.
> - $Sibling(a, b)$: rule 2 needs $Father(x, a) \land Father(x, b)$; both are satisfied with $x = Tom$ and $a, b \in \{John, Fred\}$: four answers, including the unintended $Sibling(John, John)$ and $Sibling(Fred, Fred)$.

> [!question]- Check yourself — chaining
> - State Generalized Modus Ponens. *From p₁', …, pₙ' and (p₁ ∧ … ∧ pₙ ⇒ q), with a substitution θ such that SUBST(θ, pᵢ') = SUBST(θ, pᵢ) for all i, infer SUBST(θ, q) (S54–S56).*
> - When does forward chaining terminate? *Always for Datalog (no function symbols); with functions it may run forever on non-entailed queries (S57–S67).*

## 7. Resolution

### 7.1 CNF for first-order logic

Resolution needs CNF: e.g. $\forall x\; American(x) \land Weapon(y) \land Sells(x, y, z) \land Hostile(z) \Rightarrow Criminal(x)$ becomes $\neg American(x) \lor \neg Weapon(y) \lor \neg Sells(x, y, z) \lor \neg Hostile(z) \lor Criminal(x)$ (S75). Every FOL sentence can be converted to an **inferentially equivalent** CNF sentence, unsatisfiable exactly when the original is — so proofs by contradiction work (S75).

**Conversion** (S76–S78), on "Everyone who loves all animals is loved by someone": $\forall x\; [\forall y\; Animal(y) \Rightarrow Loves(x, y)] \Rightarrow [\exists y\; Loves(y, x)]$.

1. **Eliminate implications:** $\forall x\; [\neg \forall y\; \neg Animal(y) \lor Loves(x, y)] \lor [\exists y\; Loves(y, x)]$.
2. **Move $\neg$ inwards** ($\neg \forall x\, p \equiv \exists x\, \neg p$, $\neg \exists x\, p \equiv \forall x\, \neg p$): $\forall x\; [\exists y\; Animal(y) \land \neg Loves(x, y)] \lor [\exists y\; Loves(y, x)]$.
3. **Standardize variables** — each quantifier its own variable: $\forall x\; [\exists y\; Animal(y) \land \neg Loves(x, y)] \lor [\exists z\; Loves(z, x)]$.
4. **Skolemize** — remove $\exists$. Replacing with constants, $\forall x\; [Animal(A) \land \neg Loves(x, A)] \lor Loves(B, x)$, has an entirely different meaning (one animal, one lover for everybody). The arguments of a **Skolem function** are all universally quantified variables in whose scope the $\exists$ appears: $\forall x\; [Animal(F(x)) \land \neg Loves(x, F(x))] \lor Loves(G(x), x)$.
5. **Drop universal quantifiers:** $[Animal(F(x)) \land \neg Loves(x, F(x))] \lor Loves(G(x), x)$.
6. **Distribute $\lor$ over $\land$:** $[Animal(F(x)) \lor Loves(G(x), x)] \land [\neg Loves(x, F(x)) \lor Loves(G(x), x)]$.

### 7.2 The resolution rule

A lifted version of propositional resolution (S79):

$$
\frac{l_1 \lor \dots \lor l_k \qquad m_1 \lor \dots \lor m_n}{SUBST(\theta,\ l_1 \lor \dots \lor l_{i-1} \lor l_{i+1} \lor \dots \lor l_k \lor m_1 \lor \dots \lor m_{j-1} \lor m_{j+1} \lor \dots \lor m_n)} \qquad UNIFY(l_i, \neg m_j) = \theta
$$

Example: $[Animal(F(x)) \lor Loves(G(x), x)]$ and $[\neg Loves(u, v) \lor \neg Kills(u, v)]$ with $\theta = \{u/G(x), v/x\}$ resolve to $[Animal(F(x)) \lor \neg Kills(G(x), x)]$ (S79).

**Crime example** (S80): add the negated goal $\neg Criminal(West)$; resolving successively with $\neg American(x) \lor \neg Weapon(y) \lor \neg Sells(x, y, z) \lor \neg Hostile(z) \lor Criminal(x)$, $American(West)$, $\neg Missile(x) \lor Weapon(x)$, $Missile(M_1)$, $\neg Missile(x) \lor \neg Owns(Nono, x) \lor Sells(West, x, Nono)$, $Missile(M_1)$, $Owns(Nono, M_1)$, $\neg Enemy(x, America) \lor Hostile(x)$ and $Enemy(Nono, America)$ reduces the goal clause one literal at a time to the **empty clause**.

### 7.3 "Did Curiosity kill the cat?"

(S81–S83) Everyone who loves all animals is loved by someone. Anyone who kills an animal is loved by no one. Jack loves all animals. Either Jack or Curiosity killed the cat, who is named Tuna. Did Curiosity kill the cat?

| | FOL | CNF |
| --- | --- | --- |
| A | $\forall x\; [\forall y\; Animal(y) \Rightarrow Loves(x, y)] \Rightarrow [\exists y\; Loves(y, x)]$ | $Animal(F(x)) \lor Loves(G(x), x)$; $\neg Loves(x, F(x)) \lor Loves(G(x), x)$ |
| B | $\forall x\; [\exists z\; Animal(z) \land Kills(x, z)] \Rightarrow [\forall y\; \neg Loves(y, x)]$ | $\neg Loves(y, x) \lor \neg Animal(z) \lor \neg Kills(x, z)$ |
| C | $\forall x\; Animal(x) \Rightarrow Loves(Jack, x)$ | $\neg Animal(x) \lor Loves(Jack, x)$ |
| D | $Kills(Jack, Tuna) \lor Kills(Curiosity, Tuna)$ | same |
| E | $Cat(Tuna)$ | same |
| F | $\forall x\; Cat(x) \Rightarrow Animal(x)$ | $\neg Cat(x) \lor Animal(x)$ |
| G | negated goal: $\neg Kills(Curiosity, Tuna)$ | same |

The proof in English (S83): suppose Curiosity did not kill Tuna. Either Jack or Curiosity did, so Jack did. Tuna is a cat and cats are animals, so Tuna is an animal. Anyone who kills an animal is loved by no one, so no one loves Jack. But Jack loves all animals, so someone loves him — a contradiction. Therefore Curiosity killed the cat.

> [!example] Supplementary — the same proof as resolution steps
> 1. D + G: $Kills(Jack, Tuna)$.
> 2. E + F: $Animal(Tuna)$.
> 3. B + step 1 $\{x/Jack, z/Tuna\}$, then step 2: $\neg Loves(y, Jack)$ — nobody loves Jack.
> 4. A2 ($\neg Loves(x, F(x)) \lor Loves(G(x), x)$) + C ($\neg Animal(x') \lor Loves(Jack, x')$) with $\{x/Jack, x'/F(Jack)\}$: $\neg Animal(F(Jack)) \lor Loves(G(Jack), Jack)$.
> 5. Step 4 + A1 ($Animal(F(x)) \lor Loves(G(x), x)$, $x/Jack$): $Loves(G(Jack), Jack)$ (factoring the duplicate literal) — somebody loves Jack.
> 6. Step 5 + step 3 $\{y/G(Jack)\}$: **empty clause**.

### 7.4 Exercise: Quiz 05 — resolution refutation (S84)

KB: Anyone whom Mary loves is a football star. Any student who does not pass does not play. John is a student. Any student who does not study does not pass. Anyone who does not play is not a football star. Prove: if John does not study, Mary does not love John. Predicates: $Loves(x, y)$, $Star(x)$, $Student(x)$, $Pass(x)$, $Play(x)$, $Study(x)$.

> [!example]- Supplementary — worked answer (expand after trying)
> **FOL:** (1) $\forall x\; Loves(Mary, x) \Rightarrow Star(x)$; (2) $\forall x\; Student(x) \land \neg Pass(x) \Rightarrow \neg Play(x)$; (3) $Student(John)$; (4) $\forall x\; Student(x) \land \neg Study(x) \Rightarrow \neg Pass(x)$; (5) $\forall x\; \neg Play(x) \Rightarrow \neg Star(x)$. Goal: $\neg Study(John) \Rightarrow \neg Loves(Mary, John)$.
>
> **Clauses:** (1) $\neg Loves(Mary, x) \lor Star(x)$; (2) $\neg Student(x) \lor Pass(x) \lor \neg Play(x)$; (3) $Student(John)$; (4) $\neg Student(x) \lor Study(x) \lor \neg Pass(x)$; (5) $Play(x) \lor \neg Star(x)$. Negated goal: (6) $\neg Study(John)$, (7) $Loves(Mary, John)$.
>
> **Resolution:** 7 + 1 $\{x/John\}$ → $Star(John)$; + 5 → $Play(John)$; + 2 → $\neg Student(John) \lor Pass(John)$; + 3 → $Pass(John)$; + 4 → $\neg Student(John) \lor Study(John)$; + 3 → $Study(John)$; + 6 → **empty clause**. Hence the goal is entailed.

> [!question]- Check yourself — resolution
> - Skolemize ∀x ∃y Loves(y, x). *∀x Loves(F(x), x): the witness depends on x, so it is a Skolem function, not a constant (S75–S78).*
> - What are the steps of converting FOL to CNF? *Eliminate ⇔ and ⇒, move ¬ inwards, standardize variables, Skolemize, drop ∀, distribute ∨ over ∧ (S75–S78).*

## 8. Supplementary — unification and chaining in Python

The code implements UNIFY with the occur check, forward chaining to a fixed point and backward chaining as a generator, and reproduces the slide tables and Quizzes 02–04.

```python
# Terms: variables are lowercase strings, constants are capitalised strings,
# compound terms and atoms are tuples (functor, arg1, ..., argn); functors are never variables.
is_var = lambda t: isinstance(t, str) and t[:1].islower()


def substitute(theta, t):
    if is_var(t):
        return substitute(theta, theta[t]) if t in theta else t
    if isinstance(t, tuple):
        return (t[0],) + tuple(substitute(theta, a) for a in t[1:])
    return t


def occurs(var, t, theta):
    t = substitute(theta, t)
    return t == var or (isinstance(t, tuple) and any(occurs(var, a, theta) for a in t[1:]))


def unify(x, y, theta=None):
    """UNIFY (slides 48-49) with occur check; returns a substitution dict or None."""
    theta = {} if theta is None else theta
    x, y = substitute(theta, x), substitute(theta, y)
    if x == y:
        return theta
    if is_var(x):
        return None if occurs(x, y, theta) else {**theta, x: y}
    if is_var(y):
        return unify(y, x, theta)
    if isinstance(x, tuple) and isinstance(y, tuple) and x[0] == y[0] and len(x) == len(y):
        for a, b in zip(x[1:], y[1:]):
            theta = unify(a, b, theta)
            if theta is None:
                return None
        return theta
    return None


def show(theta):
    if theta is None:
        return "fail"
    return "{" + ", ".join(f"{v}/{fmt(substitute(theta, v))}" for v in theta) + "}"


fmt = lambda t: t if not isinstance(t, tuple) else f"{t[0]}({', '.join(map(fmt, t[1:]))})"

tests = [  # slide 45, slide 47, quiz 02 (slide 52); "A" in slide 50 is the constant a
    (("Knows", "John", "x"), ("Knows", "John", "Jane")),
    (("Knows", "John", "x"), ("Knows", "y", "Steve")),
    (("Knows", "John", "x"), ("Knows", "y", ("Mother", "y"))),
    (("Knows", "John", "x"), ("Knows", "x", "Steve")),
    (("A", "B", "C"), ("A", "x", "y")),
    (("A", "x", ("f", "D", "x")), ("A", "E", ("f", "D", "y"))),
    (("A", "x", "y"), ("A", ("f", "C", "y"), "z")),
    (("P", "A", "x", ("f", ("g", "y"))), ("P", "y", ("f", "z"), ("f", "z"))),
    (("P", "x", ("g", ("f", "A")), ("f", "x")), ("P", ("f", "y"), "z", "y")),
    (("P", "x", ("f", "y")), ("P", "z", ("g", "w"))),
    (("P", "A", "x", ("f", ("g", "y"))), ("P", "z", ("f", "z"), ("f", "w"))),
    (("P", ("f", "A"), ("g", "x")), ("P", "y", "y")),
    (("P", "A", "x", ("h", ("g", "z"))), ("P", "z", ("h", "y"), ("h", "y"))),
    (("P", "x", ("f", "x"), "z"), ("P", ("g", "y"), ("f", ("g", "B")), "y")),
    (("P", "x", ("f", "x")), ("P", ("f", "y"), "y")),
    (("P", "x", ("f", "z")), ("P", ("f", "y"), "y")),
]
for p, q in tests:
    print(f"UNIFY({fmt(p)}, {fmt(q)}) = {show(unify(p, q))}")


def rename(rule, k):
    """STANDARDIZE-VARIABLES: give every variable of a rule a fresh suffix."""
    ren = lambda t: (t + f"_{k}") if is_var(t) else ((t[0],) + tuple(ren(a) for a in t[1:]) if isinstance(t, tuple) else t)
    premises, conclusion = rule
    return [ren(p) for p in premises], ren(conclusion)


def fol_fc(rules, facts):
    """FOL-FC-ASK (slide 58) run to a fixed point; returns all derived facts in order."""
    known, k = list(facts), 0
    while True:
        new = []
        for rule in rules:
            k += 1
            premises, conclusion = rename(rule, k)
            thetas = [{}]
            for p in premises:
                thetas = [t2 for t in thetas for f in known if (t2 := unify(p, f, t)) is not None]
            for theta in thetas:
                q = substitute(theta, conclusion)
                if q not in known and q not in new:
                    new.append(q)
        if not new:
            return known
        known += new


crime_rules = [
    ([("American", "x"), ("Weapon", "y"), ("Sells", "x", "y", "z"), ("Hostile", "z")], ("Criminal", "x")),
    ([("Missile", "x"), ("Owns", "Nono", "x")], ("Sells", "West", "x", "Nono")),
    ([("Missile", "x")], ("Weapon", "x")),
    ([("Enemy", "x", "America")], ("Hostile", "x")),
]
crime_facts = [("Owns", "Nono", "M1"), ("Missile", "M1"), ("American", "West"), ("Enemy", "Nono", "America")]
print("crime FC:", [fmt(f) for f in fol_fc(crime_rules, crime_facts)[len(crime_facts):]])

kin_rules = [([("Parent", "x", "y"), ("Male", "x")], ("Father", "x", "y")),
             ([("Father", "x", "y"), ("Father", "x", "z")], ("Sibling", "y", "z"))]
kin_facts = [("Parent", "Tom", "John"), ("Male", "Tom"), ("Parent", "Tom", "Fred")]
print("quiz 03 FC:", [fmt(f) for f in fol_fc(kin_rules, kin_facts)[len(kin_facts):]])


def fol_bc(rules, facts, goals, theta, depth=0):
    """FOL-BC-ASK (slide 69) as a generator of substitutions (depth-first, facts are rules with no body)."""
    if not goals:
        yield theta
        return
    first, rest = substitute(theta, goals[0]), goals[1:]
    for i, (premises, conclusion) in enumerate([([], f) for f in facts] + rules):
        premises, conclusion = rename((premises, conclusion), f"{depth}_{i}")
        t = unify(conclusion, first, dict(theta))
        if t is not None:
            for t2 in fol_bc(rules, facts, premises, t, depth + 1):
                yield from fol_bc(rules, facts, rest, t2, depth + 1)


for query in [("Parent", "Tom", "x"), ("Father", "f", "s"), ("Father", "Tom", "s"), ("Sibling", "a", "b")]:
    answers = [{v: fmt(substitute(t, v)) for v in query[1:] if is_var(v)} for t in fol_bc(kin_rules, kin_facts, [query], {})]
    print(f"BC {fmt(query)}:", answers)
# UNIFY(Knows(John, x), Knows(John, Jane)) = {x/Jane}
# UNIFY(Knows(John, x), Knows(y, Steve)) = {y/John, x/Steve}
# UNIFY(Knows(John, x), Knows(y, Mother(y))) = {y/John, x/Mother(John)}
# UNIFY(Knows(John, x), Knows(x, Steve)) = fail
# UNIFY(A(B, C), A(x, y)) = {x/B, y/C}
# UNIFY(A(x, f(D, x)), A(E, f(D, y))) = {x/E, y/E}
# UNIFY(A(x, y), A(f(C, y), z)) = {x/f(C, z), y/z}
# UNIFY(P(A, x, f(g(y))), P(y, f(z), f(z))) = {y/A, x/f(g(A)), z/g(A)}
# UNIFY(P(x, g(f(A)), f(x)), P(f(y), z, y)) = fail
# UNIFY(P(x, f(y)), P(z, g(w))) = fail
# UNIFY(P(A, x, f(g(y))), P(z, f(z), f(w))) = {z/A, x/f(A), w/g(y)}
# UNIFY(P(f(A), g(x)), P(y, y)) = fail
# UNIFY(P(A, x, h(g(z))), P(z, h(y), h(y))) = {z/A, x/h(g(A)), y/g(A)}
# UNIFY(P(x, f(x), z), P(g(y), f(g(B)), y)) = {x/g(B), y/B, z/B}
# UNIFY(P(x, f(x)), P(f(y), y)) = fail
# UNIFY(P(x, f(z)), P(f(y), y)) = {x/f(f(z)), y/f(z)}
# crime FC: ['Sells(West, M1, Nono)', 'Weapon(M1)', 'Hostile(Nono)', 'Criminal(West)']
# quiz 03 FC: ['Father(Tom, John)', 'Father(Tom, Fred)', 'Sibling(John, John)', 'Sibling(John, Fred)', 'Sibling(Fred, John)', 'Sibling(Fred, Fred)']
# BC Parent(Tom, x): [{'x': 'John'}, {'x': 'Fred'}]
# BC Father(f, s): [{'f': 'Tom', 's': 'John'}, {'f': 'Tom', 's': 'Fred'}]
# BC Father(Tom, s): [{'s': 'John'}, {'s': 'Fred'}]
# BC Sibling(a, b): [{'a': 'John', 'b': 'John'}, {'a': 'John', 'b': 'Fred'}, {'a': 'Fred', 'b': 'John'}, {'a': 'Fred', 'b': 'Fred'}]
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Why FOL**: objects, relations, functions, quantifiers vs propositional logic (S4–S8).
> - **Models and interpretations**; terms, atomic and complex sentences (S10–S20).
> - **Translate English into FOL** with ∀ ⇒ and ∃ ∧, quantifier order, equality (S21–S35).
> - **UI and EI**; propositionalization and semidecidability (S37–S43).
> - **Find the MGU**, standardizing apart; occur check (S45–S52).
> - **Generalized Modus Ponens**; **forward and backward chaining** on the crime example (S54–S73).
> - **Convert to CNF with Skolemization** and **prove by resolution refutation** (S75–S84).

## Common misconceptions and important distinctions

- **$\forall$ goes with $\Rightarrow$, $\exists$ with $\land$.** Swapping them gives sentences that are far too strong or too weak (S21–S22).
- **Quantifier order matters**: $\forall x \exists y$ ≠ $\exists y \forall x$.
- **UI can be used many times; EI only once, with a fresh Skolem constant.**
- **Skolem functions, not constants, inside a $\forall$**: the witness may depend on the universally quantified variables.
- **Standardize apart before unifying**; otherwise a shared variable name causes spurious failures.
- **The occur check** is what makes $x = f(x)$ fail; without it unification would build infinite terms.
- **FOL entailment is semidecidable**: complete procedures say "yes" eventually for entailed sentences but may run forever otherwise.
- **Forward chaining terminates for Datalog**, not necessarily with function symbols.

## Summary

- FOL represents objects, relations and functions; models have domains and interpretations; quantifiers $\forall$, $\exists$ and equality make it far more expressive than propositional logic.
- Good FOL modelling uses $\forall \Rightarrow$ and $\exists \land$, distinct variable names, and equality for counting.
- Inference: UI and EI; propositionalization works (Herbrand) but is impractical and only semidecidable.
- Unification finds the most general substitution making two expressions identical; Generalized Modus Ponens lifts Modus Ponens to FOL.
- Forward chaining (data-driven, complete for definite clauses, terminates for Datalog) and backward chaining (goal-driven, depth-first, basis of logic programming) operate on first-order definite clauses.
- Resolution with CNF conversion (including Skolemization) is a complete refutation method for FOL.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **first-order logic (FOL)** | logic with objects, relations, functions and quantifiers |
| **constant / predicate / function** | names an object / states a relation / maps objects to an object |
| **term / atomic sentence** | an expression for an object / a predicate applied to terms |
| **∀ / ∃** | for all / there exists |
| **interpretation** | which objects, relations and functions the symbols refer to |
| **Universal / Existential Instantiation** | substitute any ground term for a ∀ variable / a new constant for an ∃ variable |
| **unifier / MGU** | a substitution making two expressions identical / the most general one |
| **standardizing apart** | renaming variables so two sentences share none |
| **Generalized Modus Ponens** | Modus Ponens with unification |
| **Skolemization** | replacing ∃ variables by new constants or functions |

## Review questions

1. Give two limitations of propositional logic that FOL overcomes.
2. Identify the objects, relations and functions in "Evil King John ruled England in 1200".
3. What is wrong with $\forall x\; Student(x) \land Smart(x)$ and $\exists x\; Student(x) \Rightarrow Smart(x)$ as translations?
4. Write "Everybody loves somebody" and "Somebody is loved by everybody".
5. Express "Richard has at least two brothers".
6. What do Universal and Existential Instantiation produce from $\forall x\; P(x)$ and $\exists x\; Q(x)$?
7. Why is FOL entailment only semidecidable?
8. Compute $UNIFY(Knows(John, x), Knows(y, Mother(y)))$ and $UNIFY(P(x, f(x)), P(f(y), y))$.
9. State Generalized Modus Ponens and apply it to the King/Greedy example.
10. Run forward chaining on the crime KB: which facts are added in each iteration?
11. Why must the existential in "Everyone who loves all animals is loved by someone" become a Skolem function and not a constant?
12. Prove $Criminal(West)$ by resolution: what is the first resolvent?

> [!question]- Short answers
> 1. It cannot state general rules over many objects compactly (one sentence per square) and has no objects or relations.
> 2. Objects John, England, 1200; relation "ruled during"; properties evil, king. (No function.)
> 3. The first says everyone is a smart student; the second is true as soon as some object is not a student.
> 4. $\forall x \exists y\; Loves(x, y)$; $\exists y \forall x\; Loves(x, y)$.
> 5. $\exists x, y\; Brother(x, Richard) \land Brother(y, Richard) \land \neg(x = y)$.
> 6. UI: $P(g)$ for any ground term $g$, as often as wanted; EI: $Q(k)$ once, $k$ a new constant.
> 7. Proof search can confirm entailed sentences in finite time, but for non-entailed ones the infinite set of ground terms may never be exhausted (Turing, Church 1936).
> 8. $\{y/John, x/Mother(John)\}$; fail by occur check.
> 9. From $p_i'$ and $p_1 \land \dots \land p_n \Rightarrow q$ with $SUBST(\theta, p_i') = SUBST(\theta, p_i)$, infer $SUBST(\theta, q)$: $King(John)$, $Greedy(y)$, $\theta = \{x/John, y/John\}$ ⊢ $Evil(John)$.
> 10. Iteration 1: $Weapon(M_1)$, $Sells(West, M_1, Nono)$, $Hostile(Nono)$; iteration 2: $Criminal(West)$; then a fixed point.
> 11. The lover may differ for each $x$; a constant would claim a single person loves everybody who loves all animals.
> 12. $\neg Criminal(West)$ with the crime rule gives $\neg American(West) \lor \neg Weapon(y) \lor \neg Sells(West, y, z) \lor \neg Hostile(z)$.

## References

- Lecture slides: `Lecture4-P2-FOL-based Logical Agents (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §5 Teaching plan (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 8, "First-Order Logic", and Chapter 9, "Inference in First-Order Logic". The slides' examples (King John, kinship, crime, Curiosity) and pseudocode follow these chapters (observation; not stated on the slides).

Previous: [[Library/artificial-intelligence/propositional-logic|Lecture 4.1]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
