---
title: "Topic 2 — Decisions, Boolean Logic, Policy Rules, and Tests"
note_id: cs160-topic-2
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T2"
order: 102
sources:
  - "CS160_Topic2_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 (\"Branching Statements and Logical Operators\"); Walter Savitch, Absolute C++, 6th ed., Chapter 2"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, boolean-logic, conditionals, testing, cpp, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic2_Updated.pdf` (slides 1–43). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 6) add worked answers to in-class prompts, formal reasoning, verified C++ programs, and runnable Python checks that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-1-Values-Types-and-Representation|Topic 1]]: values, types, integers, floating-point representation, and expressions.

## Overview

In the CS160 syllabus teaching plan (§5), Topic 3 introduces **selective execution** (conditional branching and operator precedence). This deck (`CS160_Topic2_Updated.pdf`, inferred from its title to correspond to the selective-execution portion of Topic 3 in the updated modern C++ series) approaches conditional logic through two tracks — **Core** (implement a complete decision) and **Explore** (prove coverage and equivalence) **(S1)**.

Rather than treating `if`/`else` as isolated syntax, the lecture connects Boolean algebra, operator precedence, short-circuit evaluation, input validation, decision tables, independent-influence testing, and monotonicity properties into one engineering workflow **(S2–S4)**. It opens with a motivating puzzle where 100% line execution still fails to catch a broken Boolean expression **(S3)**, and closes by preparing for Topic 3 on loops and invariants **(S43)**.

**Learning objectives.** After this lecture you should be able to **(S2)**:

- translate natural-language policy rules into explicit, unambiguous Boolean conditions;
- trace `if`/`else` branches, operator precedence (`!` vs. `&&` vs. `||`), and short-circuit evaluation;
- build decision tables and boundary/independent-influence test suites that expose defects beyond line coverage;
- determine whether two Boolean implementations agree for all inputs, or construct a minimal counterexample and prove branch completeness.

## 1. Conditions, branches, and short-circuit evaluation

### 1.1 Decisions as specifications and comparison expressions

The lecture opens with a provocation **(S3)**: consider the function

```cpp
bool grant(bool A, bool B, bool C) {
  if (A && (B || C)) return true;
  return false;
}
```

Two tests, `(1, 1, 0)` and `(0, 0, 0)`, execute **both** `return` statements (100% line coverage). Yet if `B || C` is mutated to `B` (giving `A && B`), both tests still pass **(S3)**. Finding a third test that exposes the defect — resolved in Section 3 — motivates why decisions must be treated as formal specifications tested systematically **(S3–S4)**.

> [!example] Supplementary — quick answer to the Slide 3 provocation
> To distinguish `A && (B || C)` from the mutant `A && B`, we need `A == true`, `B == false`, and `C == true`, i.e., **`(1, 0, 1)`**: the specification returns `true` (`1`), while the mutant returns `false` (`0`).

Before writing any code, a **decision is a specification** **(S5)**:

- Natural-language rules are frequently incomplete or contradictory.
- Valid input domains and desired outcomes must be defined before coding.
- Automated tests check code against a specification, but **a test cannot decide an unstated policy for you** **(S5)**.

> [!note] Supplementary — inclusive vs. exclusive "or" (Slide 5)
> The in-class prompt asks what `"high GPA or an award"` means when both are present **(S5)**. In English, "or" can be **exclusive** (one or the other, not both) or **inclusive** (at least one, including both). In C++, `||` is always **inclusive OR**, so if a scholarship policy intends "either route qualifies, and having both still qualifies", `highGPA || award` matches; if having both were somehow disallowed, the code would have to state `(highGPA != award)` or `(highGPA || award) && !(highGPA && award)`.

In C++, **comparison expressions** produce a `bool` value **(S6)**:

- `==` compares two values for equality, whereas `=` assigns a new value;
- `<`, `<=`, `>`, `>=` define relational boundaries;
- a comparison expression evaluates to `bool` (`true` prints as `1` and `false` prints as `0` by default on `std::cout` unless `std::boolalpha` is set) **(S6)**.

```cpp
int age = 18;
std::cout << (age >= 18);
```

> [!example] Supplementary — predicting Slide 6 output
> When `age = 18`, `age >= 18` is `true`, so `std::cout << (age >= 18);` prints `1`. Changing `age` to `17` makes `age >= 18` `false`, printing `0`. Notice the parentheses around `(age >= 18)`: without them, `std::cout << age >= 18;` would fail to compile or misparse because `<<` has higher precedence than `>=`!

### 1.2 Branch structure and boundary prediction

The `if` statement selects a branch when its condition is `true`, while `else` handles the remaining cases **(S7)**. Wrapping branch bodies in braces `{ }` clarifies scope and prevents accidental mis-grouping (such as a second statement running unconditionally after an unbraced `if`, or an `else` binding to the wrong `if`) **(S7)**.

```cpp
if (score >= 50) {
  std::cout << "pass";
} else {
  std::cout << "retry";
}
```

Off-by-one boundary defects are among the most common branching bugs **(S8)**:

- Policy rule: pass if $\text{score} \ge 50$.
- Test values around the boundary: **`49`**, **`50`**, and **`51`** (just below, on, and just above the threshold).
- Writing `score > 50` instead of `score >= 50` produces the exact same output on `49` (`retry`) and `51` (`pass`), but silently fails at the boundary **`50`** (`retry` instead of `pass`) **(S8)**.

### 1.3 Logical operators, precedence, and short-circuit evaluation

C++ provides three core logical operators **(S9)**:

- `&&` (logical AND): requires **both** conditions to be `true`;
- `||` (logical OR): requires **at least one** condition to be `true`;
- `!` (logical NOT): negates a Boolean value.

```cpp
bool eligible = gpa >= 8.5 && conductGood;
```

> [!note] Supplementary — two-input truth table (Slide 9)
> | $P$ | $Q$ | `!P` | `P && Q` | `P || Q` |
> | :---: | :---: | :---: | :---: | :---: |
> | `false` | `false` | `true` | `false` | `false` |
> | `false` | `true` | `true` | `false` | `true` |
> | `true` | `false` | `false` | `false` | `true` |
> | `true` | `true` | `false` | `true` | `true` |

**Precedence can obscure intent** **(S10)**. In C++, relational operators (`>=`, `<`, `==`) bind tighter than `&&`, and **`&&` binds more tightly than `||`** (`!` binds tightest among the three logical operators). Because relying on readers to memorize precedence tables invites policy bugs, **parentheses should explicitly show the policy grouping** **(S10)**:

```cpp
bool ok = award || gpa >= 9 && conductGood;
```

> [!example] Supplementary — comparing groupings on Slide 10
> Without extra parentheses, `award || gpa >= 9 && conductGood` is parsed by C++ as `award || ((gpa >= 9) && conductGood)`. Compare that with `(award || gpa >= 9) && conductGood`:
> - If `award == true`, `gpa == 6.0`, and `conductGood == false`: the unparenthesized expression evaluates to `true || false` = **`true`**, letting an award holder with bad conduct qualify! The parenthesized version evaluates to `(true || false) && false` = **`false`**, enforcing good conduct for everyone.

**Short-circuit evaluation** defines left-to-right operand skipping **(S11)**:

- For `lhs && rhs`: if `lhs` is `false`, the whole `&&` must be `false`, so `rhs` is **not evaluated**.
- For `lhs || rhs`: if `lhs` is `true`, the whole `||` must be `true`, so `rhs` is **not evaluated**.
- Use short-circuit evaluation to **guard an operation that requires a precondition** **(S11)**:

```cpp
if (denominator != 0 && numerator / denominator > 2) {
  // safe division here
}
```

**Boolean reordering can break a precondition** **(S12)**. Although $P \land Q \equiv Q \land P$ in pure mathematical logic, C++ evaluation is sequential and short-circuiting:

```cpp
bool safe = (n != 0 && total / n > 2);
// Do not evaluate this for n == 0:
bool unsafe = (total / n > 2 && n != 0);
```

When $n \neq 0$, both expressions yield the same `bool`. When $n = 0$, `safe` short-circuits to `false` without dividing, whereas `unsafe` evaluates `total / n` first and triggers **integer division by zero** (undefined behavior in C++ — typically crashing with `SIGFPE` or producing garbage) **(S12)**. Always place the validity check **before** the operation it guards **(S12)**.

```mermaid
flowchart LR
    Start["Evaluate: n != 0 && total / n > 2"] --> Check{"n != 0?"}
    Check -- "false (n == 0)" --> ShortCircuit["Short-circuit: result = false (division skipped)"]
    Check -- "true (n != 0)" --> Divide["Evaluate: total / n > 2"]
```

Finally, **avoid assignment in a condition** **(S13)**. Because C++ treats `0` as `false` and any non-zero integer as `true`, an assignment expression `x = 0` is syntactically valid inside `if (...)` **(S13)**:

```cpp
int x = 1;
if (x = 0) { /* ... */ }
```

> [!example] Supplementary — tracing Slide 13 and compiler diagnostics
> In `if (x = 0)`, `0` is assigned to `x`, and the assignment expression evaluates to the assigned value `0` (`false`). Thus the `if` branch is **skipped** (an `else` branch, if present, runs), and after evaluation **`x` is `0`**, not `1`! Compiling with `-Wall` (e.g. `g++ -std=c++17 -Wall`) triggers `-Wparentheses` (`suggest parentheses around assignment used as truth value`). Use `==` for equality; only if an assignment inside a condition is genuinely intentional (such as reading a stream) should it be wrapped in extra parentheses `if ((x = ...))` **(S13)**.

## 2. Policy design, the core lab, and branch ordering

### 2.1 Translating the scholarship policy into Boolean logic

The lecture uses a concrete **scholarship policy** as a running case study **(S14)**:

> Award a grant when conduct is good **AND** either $\text{GPA} \ge 9.0$, **OR** a national award with $\text{GPA} \ge 8.0$. An applicant with a discipline flag is ineligible.

To formalize this rule without ambiguity **(S15)**:

- Let $C$ = good conduct, $D$ = discipline flag,
- $G$ = $(\text{GPA} \ge 9.0)$,
- $A$ = $(\text{award} \land \text{GPA} \ge 8.0)$.

Then:

$$
\text{Eligible} = C \land \neg D \land (G \lor A)
$$

In C++ **(S15)**:

```cpp
bool eligible = conductGood && !discipline &&
                (gpa >= 9.0 || (nationalAward && gpa >= 8.0));
```

> [!example] Supplementary — checking Slide 15 cases
> Assuming `conductGood == true` and `discipline == false`:
> - GPA `8.0` with `nationalAward == true`: `gpa >= 9.0` is `false`, `nationalAward && gpa >= 8.0` is `true`, so `eligible == true`.
> - GPA `9.0` with `nationalAward == false`: `gpa >= 9.0` is `true`, so `(true || false)` is `true`, and `eligible == true`.

### 2.2 Core lab: validation, boundary review, and branch architecture

The **Core lab** specifies a complete CLI decision program **(S16)**:

- Inputs: GPA, conduct flag, discipline flag, award flag.
- Domain validation: $\text{GPA} \in [0, 10]$.
- Outputs: `Eligible`, `Ineligible`, or `Invalid input`.
- Practice: write **four tests before writing the condition** **(S16)**.

Slide 17 reviews four essential test cases and the requirement each verifies **(S17)**:

1. GPA `7.99` with award $\to$ `Ineligible` (just below the `8.00` award-route threshold).
2. GPA `8.00` with award $\to$ `Eligible` (inclusive `>= 8.0` boundary on the award route).
3. GPA `9.00` without award $\to$ `Eligible` (inclusive `>= 9.0` boundary on the high-GPA route).
4. Any qualifying applicant with discipline flag set $\to$ `Ineligible` (discipline overrides both academic routes).

**Branch ordering matters** **(S18)**. A broad condition placed too early can hide a narrower condition. Always place invalid-input checks **before** eligibility checks, and use an `if / else if / else` chain when categories are mutually exclusive **(S18)**:

```cpp
if (gpa < 0 || gpa > 10) { /* invalid */ }
else if (eligible) { /* grant */ }
else { /* no grant */ }
```

> [!tip] Supplementary — why order matters on Slide 18
> Notice that a GPA of `12.0` satisfies `gpa >= 9.0`! If `if (eligible)` were checked before `gpa < 0 || gpa > 10`, an out-of-range GPA of `12.0` would wrongly receive a scholarship instead of `"Invalid input"`.

For **nested decisions and readability**, deeply nested `if` blocks can mirror a policy tree, yet repeated conditions obscure intent **(S19)**. Instead, **name important intermediate decisions** and keep one final decision clearly visible **(S19)**:

```cpp
bool hasAcademicRoute = gpa >= 9.0 ||
                        (nationalAward && gpa >= 8.0);
bool eligible = valid && conductGood &&
                !discipline && hasAcademicRoute;
```

## 3. Decision tables, coverage, and independent influence

### 3.1 Decision tables and beyond line coverage

A **decision table** turns a Boolean policy into a structured matrix **(S20)**:

- Columns represent independent conditions (plus the expected Result).
- Rows represent selected combinations and their expected outcomes.
- Building the table exposes missing combinations and overlapping rules **(S20)**.

Partial example from **(S20)**:

| GPA route | Award route | Conduct | Discipline | Result |
| :---: | :---: | :---: | :---: | :---: |
| `true` | `false` | `true` | `false` | `yes` |
| `false` | `true` | `true` | `false` | `yes` |
| `true` | `true` | `true` | `true` | `no` |

Crucially, **coverage is more than line execution** **(S21)**:

- A test suite can execute every line of a function without exposing a wrong relational or Boolean operator (as seen in Slide 3).
- For **each condition**, seek a pair of tests where changing that condition alone flips the decision.
- Numeric **boundaries need values on both sides** (and on the boundary itself) **(S21)**.

> [!example] Supplementary — distinguishing `>= 8` from `> 8` (Slide 21)
> Test with GPA `8.0` (with `nationalAward == true, conductGood == true, discipline == false`) and GPA `7.99` (or `8.1`). Specifically, **GPA `8.0`** yields `Eligible` under `>= 8.0` and `Ineligible` under `> 8.0`, distinguishing the two operators immediately. Testing `7.9` and `8.1` alone would miss the bug!

### 3.2 Modified condition thinking and independent influence

**Modified condition thinking** (corresponding in software engineering to **MC/DC — Modified Condition/Decision Coverage**, though the slide calls it "modified condition thinking") works by isolating each Boolean factor **(S22)**:

- Choose test pairs where **only one Boolean factor changes**.
- Observe whether the overall decision changes.
- Watch out for **masking**: other `true` factors (in `||`) or `false` factors (in `&&`) can hide the factor you are trying to test **(S22)**.

> [!example] Supplementary — isolating the discipline flag (Slide 22)
> To show that the `discipline` flag independently controls eligibility, hold `conductGood == true` and `hasAcademicRoute == true` (e.g., GPA `9.0` with `award == false`) fixed, and test:
> - `(C=1, D=0, G=1, A=0) -> Eligible`
> - `(C=1, D=1, G=1, A=0) -> Ineligible`
> Only `D` changed, and the final decision flipped. If `C` had been `false`, `D` would have been masked (`Ineligible` in both cases).

Slides 23–24 return to the opening puzzle **$D = A \land (B \lor C)$** as a test-design challenge **(S23–S24)**: build pairs of tests for each of $A$, $B$, and $C$ such that changing only that condition flips $D$, using only **four tests** total.

One valid four-test solution **(S24)**:

| Test # | $A$ | $B$ | $C$ | $D = A \land (B \lor C)$ |
| :---: | :---: | :---: | :---: | :---: |
| 1 | `1` | `1` | `0` | `1` |
| 2 | `0` | `1` | `0` | `0` |
| 3 | `1` | `0` | `0` | `0` |
| 4 | `1` | `0` | `1` | `1` |

How the pairs prove independent influence **(S24)**:

- **$A$ changes** between rows **1 and 2** (`110 -> 1` vs. `010 -> 0`, holding $B=1, C=0$).
- **$B$ changes** between rows **1 and 3** (`110 -> 1` vs. `100 -> 0`, holding $A=1, C=0$).
- **$C$ changes** between rows **3 and 4** (`100 -> 0` vs. `101 -> 1`, holding $A=1, B=0$).

Ordinary line coverage (`(1,1,0)` and `(0,0,0)`) never isolated $C$ — so the Slide 3 mutation `B || C -> B` slipped past it. Row 4 (`1, 0, 1`) in this four-test suite exposes and kills that mutation immediately **(S3, S24)**.

### 3.3 Truth table lab for the scholarship policy

The **Truth table lab** applies this method to the 4-factor scholarship decision `Eligible = C && !D && (G || A)` **(S25)**:

- **Core:** cover each acceptance route ($G$ alone, $A$ alone, both) and each exclusion ($!C$, $D$, neither academic route).
- **Explore:** minimize the test set while retaining **independent condition influence** for every variable $C, D, G, A$ **(S25)**.

> [!example] Supplementary — full 16-row table and minimal 5-test suite (Slide 25)
> Note first that all $2^4 = 16$ Boolean combinations of `(C, D, G, A)` are physically realizable with real inputs (for instance, `G=1, A=0` occurs at GPA `9.5` with `nationalAward == false`, whereas `G=0, A=1` occurs at GPA `8.5` with `nationalAward == true`). Only **3 of the 16** combinations evaluate to `Eligible = 1`: `(1, 0, 1, 0)`, `(1, 0, 0, 1)`, and `(1, 0, 1, 1)`.
>
> For $n = 4$ independent conditions, the theoretical minimum number of tests for independent influence is $n + 1 = 5$. One minimal 5-test set is:
>
> | Test # | $C$ | $D$ | $G$ | $A$ | `Eligible` | Independent-influence pairs |
> | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
> | T1 | `1` | `0` | `1` | `0` | `1` | Baseline |
> | T2 | `0` | `0` | `1` | `0` | `0` | T1 vs. T2 isolates $C$ |
> | T3 | `1` | `1` | `1` | `0` | `0` | T1 vs. T3 isolates $D$ |
> | T4 | `1` | `0` | `0` | `0` | `0` | T1 vs. T4 isolates $G$ |
> | T5 | `1` | `0` | `0` | `1` | `1` | T4 vs. T5 isolates $A$ |
>
> Notice how T4 (`1, 0, 0, 0 -> 0`) serves as the bridge for both $G$ (paired with T1) and $A$ (paired with T5). The Python script in Section 6 verifies both the 16-row table and this 5-test suite.

## 4. Equivalence, robust implementation, and completeness proofs

### 4.1 Equivalence challenges and De Morgan's law

Two Boolean expressions are **equivalent** only if they produce the same output for **every** possible input combination **(S26)**. Consider:

```cpp
bool p = good && (highGPA || award);
bool q = (good && highGPA) || award;
```

Are `p` and `q` equivalent? **No** **(S26)**: `&&` does not distribute over `||` in the sense of moving parentheses across different operators (`(A && B) || C` is not `A && (B || C)`).

> [!example] Supplementary — counterexample for Slide 26
> Let `good = false`, `highGPA = false`, `award = true`. Then:
> - `p = false && (false || true) = false`
> - `q = (false && false) || true = true`
> Thus `p != q` on `(false, false, true)` (and also on `(false, true, true)`).

**De Morgan's laws** provide systematic, sound rewrites between negated conjunctions and disjunctions **(S27)**:

$$
\neg (P \land Q) \equiv \neg P \lor \neg Q, \qquad \neg (P \lor Q) \equiv \neg P \land \neg Q
$$

Applied to conduct and discipline **(S27)**:

```cpp
bool reject = !conductGood || discipline;
bool accept = conductGood && !discipline;
```

Truth-table proof that `accept == !reject` for all 4 input pairs **(S27)**:

| `conductGood` | `discipline` | `reject = !conductGood \|\| discipline` | `!reject` | `accept = conductGood && !discipline` | `accept == !reject` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `false` | `false` | `true` | `false` | `false` | `true` |
| `false` | `true` | `true` | `false` | `false` | `true` |
| `true` | `false` | `false` | `true` | `true` | `true` |
| `true` | `true` | `true` | `false` | `false` | `true` |

### 4.2 Floating-point thresholds, input validation, and side effects

Three practical hazards arise when Boolean conditions meet real C++ I/O and floating-point data **(S28–S30)**:

1. **Floating-point thresholds need an explicit rounding policy (S28).** GPA rules assume a defined scale and rounding rule. A displayed `8.00` (for example, via `std::fixed << std::setprecision(2)`) can come from a raw stored value just below `8`, such as `7.995`. The policy specification must state whether comparisons use the **raw stored value** (`gpa >= 8.0`, which is `false` for `7.995`) or the **rounded display value** (`std::round(gpa * 100.0) / 100.0 >= 8.0`, which is `true` for `7.995`). (Recall from [[Courses/CS160/Topic-1-Values-Types-and-Representation|Topic 1]] that binary IEEE 754 representation can also introduce tiny representation differences for decimal fractions.)
2. **Input validity is a separate decision (S29).** Stream extraction (`std::cin >> ...`) may fail before any business rule applies (e.g., non-numeric input). Reject impossible GPA values or invalid `0`/`1` flags, and **never let a default-initialized variable silently count as a user response** if extraction failed **(S29)**:

```cpp
if (!(std::cin >> gpa >> c >> d >> a)) {
  std::cout << "Invalid input\n";
  return 1;
}
```

3. **Condition evaluation can be costly or have side effects (S30).** Short-circuit evaluation skips expensive right-hand checks when the left-hand check already determines the result:

```cpp
if (isValid(input) && expensiveCheck(input)) {
  // expensiveCheck is skipped for invalid input
}
```

However, if functions called inside a Boolean expression modify global state (or perform I/O), **evaluation order becomes part of observable behavior** **(S30)**. Policy predicates should be pure (no side effects) so reordering or refactoring conditions cannot silently alter program state.

### 4.3 Bug Court, evidence vs. proof, and policy properties

**Bug Court** examines a faulty policy implementation **(S31)**:

```cpp
#include <iostream>
bool ok(bool good, bool award, bool disciplined) {
  return good && !disciplined || award;
}
```

The bug report: *"The code allows a disciplined applicant with an award"* **(S31)**. Because `&&` binds tighter than `||`, C++ parses the return expression as `(good && !disciplined) || award`. Whenever `award == true`, the function returns `true` regardless of `disciplined` (and even regardless of `good`)!

> [!example] Supplementary — smallest counterexample and fix (Slide 31)
> - **Counterexample:** `good = false, award = true, disciplined = true` (or `good = true, award = true, disciplined = true`, if considering an otherwise-qualified applicant who is disciplined): `ok` returns `true` even though `disciplined == true`.
> - **Fix:** Add explicit parentheses matching the intended policy — for instance, `(good || award) && !disciplined` if an award can substitute for `good` conduct while discipline always disqualifies, or `good && award && !disciplined` if all three conditions are required. As noted in Section 1.3, compiling with `-Wall` flags `good && !disciplined || award` with `-Wparentheses`.

This motivates a sharp distinction between **testing** and **proving** **(S32)**:

- A **failing test** is a concrete counterexample that establishes a defect for at least one case.
- A **passing test suite** provides evidence and confidence *within its coverage*, but cannot prove absence of bugs across unexercised inputs.
- A **proof** requires a logical argument covering **all** allowed inputs **(S32)**.

One powerful bridge between single-input tests and general proofs is testing **policy properties** (domain invariants) **(S33)**. Suppose a policy obeys **monotonicity**: *"higher GPA must never remove eligibility"* (holding all other applicant attributes fixed). Check:

```cpp
bool eligible(double gpa) {
  return gpa >= 8.0 && gpa < 9.0;
}
```

Testing GPA `8.5` gives `true`, while raising GPA to `9.0` gives `false` — immediately violating monotonicity and catching the upper-bound bug `< 9.0` **(S33)**.

### 4.4 Lab 2: two-offer admissions decision and branch completeness

**Lab 2** extends single-eligibility decisions to a **multi-offer admissions policy** **(S34)**:

- **Offer A:** $\text{GPA} \ge 9$ **or** national award.
- **Offer B:** $\text{GPA} \ge 8$ **and** English score $\ge 7$.
- Outcomes: applicant may receive **`A`**, **`B`**, **`both`**, or **`neither`**; invalid input ranges must be rejected **(S34)**.

**Branching architecture** **(S35)**: validate inputs first, compute `hasA` and `hasB` once, and branch over the four combinations so the first true branch never hides `"both"`:

```cpp
if (hasA && hasB) { /* both */ }
else if (hasA) { /* A */ }
else if (hasB) { /* B */ }
else { /* neither */ }
```

In **Lab 2 adversarial review**, one team writes five test cases and another team runs them against the implementation; every reported bug must record **input**, **expected output**, **actual output**, and the policy rule under test **(S36)**.

This structure yields a **compact proof of branch completeness** **(S37)**:

1. Input validation runs first, rejecting out-of-range inputs before reaching the offer branches.
2. For any valid pair `(hasA, hasB)`, **exactly one** of the four Boolean combinations `(T, T)`, `(T, F)`, `(F, T)`, `(F, F)` holds.
3. The `if / else if / else` chain checks `(hasA && hasB)` first, then `(hasA)` (which now guarantees `!hasB`), then `(hasB)` (guaranteeing `!hasA`), and `else` (guaranteeing `!hasA && !hasB`) — selecting the unique matching category **(S37)**.

> [!warning] Supplementary — why changing branch order breaks the proof (Slide 37)
> If `if (hasA)` is placed before `if (hasA && hasB)`, then any applicant with `(hasA = true, hasB = true)` enters the `hasA` branch and receives only Offer A, making the `"both"` branch unreachable dead code!

Finally, **readability is part of correctness** **(S38)**: descriptive predicates (`hasA`, `hasAcademicRoute`) expose policy assumptions, explicit parentheses make grouping reviewable by peers, and compressing logic into a clever one-liner does not make it clearer or safer **(S38)**.

## 5. Synthesis, ambiguity, minimal counterexamples, and next steps

### 5.1 Exit ticket and ambiguous policy workshop

Slide 39 poses a 4-item **Exit ticket** synthesizing the core skills of the topic **(S39)**:

1. Give a test that distinguishes `>=` from `>`.
2. Explain short-circuit behavior for `&&`.
3. Find a counterexample to `A && (B || C) == (A && B) || C`.
4. State one ambiguity in a real policy.

*(Worked answers to all four items appear in the Review questions section below.)*

Slide 40 runs an **Ambiguous policy workshop** on the natural-language rule **(S40)**:

> *"Students with a medal or GPA above 9 and good conduct qualify"*

Two plausible Boolean groupings produce different decisions, so a stakeholder — not the programmer guessing — must choose the intended interpretation **(S40)**:

```cpp
bool a = medal || (gpa > 9 && good);
bool b = (medal || gpa > 9) && good;
```

> [!example] Supplementary — disagreement case for Slide 40
> Consider a student with `medal == true`, GPA `7.0`, and `good == false`:
> - Under `a` (which also matches C++ default precedence without parentheses!), `a = true || (false && false) = true`.
> - Under `b`, `b = (true || false) && false = false`.
> The two interpretations disagree whenever `medal == true` and `good == false`.

### 5.2 Minimal counterexamples, synthesis challenge, and Topic 3 preview

When disproving universal equivalence between two Boolean expressions, present a **minimal counterexample** **(S41)**:

- A single counterexample disproves universal equivalence.
- Simplify inputs until only the deciding factor remains, and **report a complete assignment of all input variables** **(S41)**.

```cpp
bool p = x && (y || z);
bool q = (x && y) || z;
```

> [!example] Supplementary — minimal counterexample with fewest `true` variables (Slide 41)
> Exhaustively testing all $2^3 = 8$ assignments of `(x, y, z)` reveals two disagreements: `(false, false, true)` and `(false, true, true)`. The minimal counterexample with the **fewest `true` variables** (only one `true`) is **`(x = false, y = false, z = true)`**, where `p = false && (false || true) = false` while `q = (false && false) || true = true`.

The **Topic 2 synthesis challenge** asks you to design a three-outcome decision function returning an `enum class` **(S42)**:

```cpp
enum class Result { Invalid, Accepted, Rejected };
```

State the input domain and all policy thresholds clearly, implement clean branches (Core), and propose six purposeful tests showing condition influence and boundary coverage (Explore) **(S42)**.

**Preparation for Topic 3** **(S43)**: review `for` and `while` loop syntax and bring an example of a process that repeats until a stopping condition; Topic 3 covers **loops, invariants, termination, and empirical tests** **(S43)**.

## 6. Supplementary — Verified C++ implementation and Python decision-table verification

> [!note] Supplementary — verified C++17 synthesis & Lab 2 program
> The C++17 program below implements the three-outcome scholarship evaluator using `enum class Result` **(S14–S19, S42)**, the Lab 2 two-offer admissions evaluator **(S34–S37)**, the Bug Court precedence comparison **(S31)**, and a short-circuit division guard **(S11–S12)**. Compiled with `g++ -std=c++17 -Wall -Wextra -Werror`, all assertions pass and its exact stdout matches the trailing comment.

```cpp
#include <cassert>
#include <iostream>
#include <string>

enum class Result { Invalid, Accepted, Rejected };

std::string to_string(Result r) {
    switch (r) {
        case Result::Invalid:  return "Invalid";
        case Result::Accepted: return "Accepted";
        case Result::Rejected: return "Rejected";
    }
    return "Unknown";
}

// Scholarship policy (Slides 14-19, 42)
Result evaluateScholarship(double gpa, bool conductGood, bool discipline, bool nationalAward) {
    if (gpa < 0.0 || gpa > 10.0) {
        return Result::Invalid;
    }
    bool hasAcademicRoute = (gpa >= 9.0) || (nationalAward && gpa >= 8.0);
    bool eligible = conductGood && !discipline && hasAcademicRoute;
    return eligible ? Result::Accepted : Result::Rejected;
}

// Lab 2: Two-offer admissions decision (Slides 34-37)
std::string evaluateAdmissions(double gpa, double english, bool nationalAward) {
    if (gpa < 0.0 || gpa > 10.0 || english < 0.0 || english > 10.0) {
        return "Invalid input";
    }
    bool hasA = (gpa >= 9.0) || nationalAward;
    bool hasB = (gpa >= 8.0) && (english >= 7.0);
    if (hasA && hasB) {
        return "Both A and B";
    } else if (hasA) {
        return "Offer A";
    } else if (hasB) {
        return "Offer B";
    } else {
        return "Neither";
    }
}

int main() {
    // Six purposeful tests for the 3-outcome scholarship function (Slides 17, 42)
    assert(evaluateScholarship(-0.1, true, false, true) == Result::Invalid);   // 1. invalid domain
    assert(evaluateScholarship(7.99, true, false, true) == Result::Rejected);  // 2. below 8.00 boundary
    assert(evaluateScholarship(8.00, true, false, true) == Result::Accepted);  // 3. on 8.00 award boundary
    assert(evaluateScholarship(9.00, true, false, false) == Result::Accepted); // 4. on 9.00 GPA boundary
    assert(evaluateScholarship(9.50, true, true, true) == Result::Rejected);   // 5. discipline exclusion
    assert(evaluateScholarship(9.50, false, false, true) == Result::Rejected); // 6. bad conduct exclusion

    std::cout << "Scholarship (8.00, award): "
              << to_string(evaluateScholarship(8.00, true, false, true)) << "\n";
    std::cout << "Admissions (9.2, 7.5, no award): "
              << evaluateAdmissions(9.2, 7.5, false) << "\n";
    std::cout << "Admissions (9.2, 6.5, no award): "
              << evaluateAdmissions(9.2, 6.5, false) << "\n";

    bool good = false, award = true, disciplined = true;
    bool buggy = (good && !disciplined) || award; // exact precedence of: good && !disciplined || award
    bool fixed = (good || award) && !disciplined;
    std::cout << std::boolalpha
              << "Bug Court (good=F, award=T, disc=T) -> buggy=" << buggy
              << ", fixed=" << fixed << "\n";

    int n = 0, total = 10;
    bool safe = (n != 0 && total / n > 2);
    std::cout << "Safe guard when n=0: " << safe << "\n";
    return 0;
}
/* Verified stdout:
Scholarship (8.00, award): Accepted
Admissions (9.2, 7.5, no award): Both A and B
Admissions (9.2, 6.5, no award): Offer A
Bug Court (good=F, award=T, disc=T) -> buggy=true, fixed=false
Safe guard when n=0: false
*/
```

> [!note] Supplementary — Python exhaustive $2^n$ decision-table and mutation verifier
> The standard-library Python script below checks four claims from the slides across every possible Boolean input: (1) Slide 3's mutant `A && B` passes `(1,1,0)` and `(0,0,0)` yet fails `(1,0,1)`, and Slide 24's 4-test suite achieves independent influence for all three variables; (2) Slide 25's 16-row scholarship table has 3 eligible combinations and admits a minimal 5-test independent-influence suite; (3) Slide 26/41's `x && (y || z)` vs. `(x && y) || z` disagrees on 2 of 8 inputs with minimal counterexample `(0, 0, 1)`, while Slide 27's De Morgan rewrite holds on all 4 inputs; and (4) Slide 35/37's Lab 2 chain hits all 4 outcomes whereas misordered `hasA` before `hasA && hasB` collapses to 3 outcomes.

```python
from itertools import product

# 1. Mutation exposure and 4-test independent influence (Slides 3, 23-24)
def spec_grant(a, b, c):
    return a and (b or c)

def mutant_grant(a, b, c):
    return a and b

initial_tests = [(True, True, False), (False, False, False)]
initial_agree = all(spec_grant(*t) == mutant_grant(*t) for t in initial_tests)
exposing = [
    tuple(int(v) for v in bits)
    for bits in product([False, True], repeat=3)
    if spec_grant(*bits) != mutant_grant(*bits)
]
print("S3 initial 2 tests pass mutant:", initial_agree)
print("S3 defect-exposing inputs:", exposing)

mcdc_s24 = [(1, 1, 0), (0, 1, 0), (1, 0, 0), (1, 0, 1)]
def has_independent_influence(suite, fn):
    n = len(suite[0])
    covered = []
    for i in range(n):
        found = any(
            all(r1[j] == r2[j] for j in range(n) if j != i)
            and r1[i] != r2[i]
            and fn(*[bool(x) for x in r1]) != fn(*[bool(x) for x in r2])
            for r1 in suite for r2 in suite
        )
        covered.append(found)
    return all(covered)

print("S24 4-test independent influence (A,B,C):", has_independent_influence(mcdc_s24, spec_grant))

# 2. Scholarship policy 2^4 exhaustive table & minimal n+1=5 MC/DC suite (Slides 15, 25)
def scholarship(c, d, g, a):
    return c and (not d) and (g or a)

eligible_rows = [
    tuple(int(v) for v in bits)
    for bits in product([False, True], repeat=4)
    if scholarship(*bits)
]
suite_s25 = [
    (1, 0, 1, 0),  # baseline: C=1, D=0, G=1, A=0 -> 1
    (0, 0, 1, 0),  # flips C -> 0
    (1, 1, 1, 0),  # flips D -> 0
    (1, 0, 0, 0),  # flips G -> 0
    (1, 0, 0, 1),  # pairs with (1,0,0,0) to flip A -> 1
]
print("S25 eligible rows (out of 16):", len(eligible_rows), eligible_rows)
print("S25 5-test independent influence (C,D,G,A):", has_independent_influence(suite_s25, scholarship))

# 3. Equivalence challenges & De Morgan's law (Slides 26, 27, 41)
disagree = [
    tuple(int(v) for v in (x, y, z))
    for x, y, z in product([False, True], repeat=3)
    if (x and (y or z)) != ((x and y) or z)
]
minimal_ce = min(disagree, key=sum)
print("S41 disagreements:", disagree, "minimal (fewest 1s):", minimal_ce)

demorgan_ok = all(
    (c and not d) == (not ((not c) or d))
    for c, d in product([False, True], repeat=2)
)
print("S27 De Morgan equivalence (all 4 rows):", demorgan_ok)

# 4. Lab 2 branch completeness vs wrong order (Slides 35, 37)
def lab2_correct(has_a, has_b):
    if has_a and has_b:
        return "Both"
    elif has_a:
        return "A"
    elif has_b:
        return "B"
    return "Neither"

def lab2_broken(has_a, has_b):
    if has_a:
        return "A"
    elif has_a and has_b:
        return "Both"
    elif has_b:
        return "B"
    return "Neither"

pairs = list(product([False, True], repeat=2))
print("S37 correct distinct outcomes:", len({lab2_correct(a, b) for a, b in pairs}))
print("S37 broken distinct outcomes:", len({lab2_broken(a, b) for a, b in pairs}))
# S3 initial 2 tests pass mutant: True
# S3 defect-exposing inputs: [(1, 0, 1)]
# S24 4-test independent influence (A,B,C): True
# S25 eligible rows (out of 16): 3 [(1, 0, 0, 1), (1, 0, 1, 0), (1, 0, 1, 1)]
# S25 5-test independent influence (C,D,G,A): True
# S41 disagreements: [(0, 0, 1), (0, 1, 1)] minimal (fewest 1s): (0, 0, 1)
# S27 De Morgan equivalence (all 4 rows): True
# S37 correct distinct outcomes: 4
# S37 broken distinct outcomes: 3
```

## Common misconceptions and important distinctions

- **100% line coverage $\neq$ bug-free code:** executing every `return` or `if` branch can still miss operator mutations (`B || C` vs. `B`) or boundary errors (`>= 50` vs. `> 50`). You must test boundaries on both sides and check independent influence of every condition **(S3, S8, S21, S24)**.
- **`&&` binds tighter than `||`, and `=` is not `==`:** omitting parentheses in mixed `&&` / `||` policies silently groups `&&` first (e.g., `good && !disciplined || award`), while writing `if (x = 0)` mutates `x` and evaluates to `false` **(S6, S10, S13, S31)**.
- **Short-circuit reordering breaks preconditions:** `A && B` is not behaviorally commutative in C++ when `A` guards `B` against invalid operations such as division by zero (`n != 0 && total / n > 2`) or when conditions have side effects **(S11–S12, S30)**.
- **Parentheses cannot be slid freely between `&&` and `||`:** `x && (y || z)` and `(x && y) || z` are *not* equivalent; `(false, false, true)` separates them **(S26, S41)**.
- **Input validation must precede policy branches:** checking `gpa >= 9.0` before `gpa < 0 || gpa > 10` accepts out-of-range inputs like `12.0`; likewise, checking `hasA` before `hasA && hasB` hides the `"both"` outcome **(S18, S29, S35, S37)**.
- **Passing tests are evidence, not a proof:** a test suite only establishes behavior on the tested inputs; universal correctness requires proving completeness/equivalence over the entire allowed input domain, while property checks (like GPA monotonicity) catch entire classes of defects **(S32–S33, S37)**.

## Summary

- **Specifications and comparisons (S5–S8):** resolve natural-language ambiguities before coding; use `==`, relational bounds, and braces `{ }`, and test below, on, and above every boundary.
- **Logical operators and short-circuiting (S9–S13):** parenthesize `&&` and `||` explicitly, place precondition guards on the left of `&&`, and keep assignments out of `if` conditions.
- **Policy implementation (S14–S19, S28–S30):** validate stream parsing and numeric domains first, specify rounding rules for floating-point thresholds, avoid side effects in predicates, and name intermediate Boolean predicates (`hasAcademicRoute`) for readability.
- **Decision tables and condition influence (S20–S25):** enumerate conditions in decision tables and pair tests where a single Boolean factor flips the outcome (`110`, `010`, `100`, `101` for $A \land (B \lor C)$).
- **Equivalence, completeness, and synthesis (S26–S27, S31–S42):** use truth tables, De Morgan's laws, minimal counterexamples, monotonicity properties, and mutually exclusive `if / else if / else` chains (`enum class Result`) to build and justify correct multi-outcome decisions.

## Review questions

1. For `bool grant(bool A, bool B, bool C)` returning `A && (B || C)`, why do `(1, 1, 0)` and `(0, 0, 0)` fail to detect the mutation `B || C -> B`, and which test exposes it **(S3, S24)**?
2. Give a pair of test values that distinguishes `gpa >= 8.0` from `gpa > 8.0`, and explain why `7.9` and `8.1` alone are insufficient **(S8, S21)**.
3. Compare `n != 0 && total / n > 2` with `total / n > 2 && n != 0` when `n == 0` **(S11–S12)**.
4. In `int x = 1; if (x = 0) { ... } else { ... }`, which branch runs and what is `x` afterward **(S13)**?
5. Find a minimal counterexample (with the fewest `true` variables) proving `x && (y || z)` is not equivalent to `(x && y) || z` **(S26, S41)**.
6. Use De Morgan's law to show why `accept = conductGood && !discipline` equals `!reject` for `reject = !conductGood || discipline` **(S27)**.
7. In `bool ok(bool good, bool award, bool disciplined) { return good && !disciplined || award; }`, why does a disciplined applicant with an award pass, and how do parentheses fix it **(S31)**?
8. What policy property does `bool eligible(double gpa) { return gpa >= 8.0 && gpa < 9.0; }` violate, and which pair of GPA inputs witnesses the violation **(S33)**?
9. In Lab 2's admissions decision (`hasA`, `hasB`), why must `if (hasA && hasB)` come before `else if (hasA)` in the completeness proof **(S35, S37)**?

> [!question]- Short answers
> 1. Both `(1, 1, 0)` and `(0, 0, 0)` evaluate identically under `A && (B || C)` and `A && B` (`true` and `false`, achieving 100% line coverage) because `C` is `0` in both tests. Test `(1, 0, 1)` returns `true` for the specification and `false` for the mutant, exposing the defect.
> 2. Testing GPA `8.0` (with `award == true, conduct == true, discipline == false`) produces `Eligible` for `>= 8.0` and `Ineligible` for `> 8.0` (paired with `7.99` on the other side of the boundary). Testing `7.9` and `8.1` gives identical results under both operators.
> 3. The first expression checks `n != 0` (`false`) and short-circuits, safely yielding `false` without dividing. The second evaluates `total / 0` first, causing undefined behavior (integer division by zero).
> 4. The `else` branch runs because `x = 0` assigns `0` (`false`) to `x`; afterward `x == 0`.
> 5. `(x = false, y = false, z = true)`: `x && (y || z)` evaluates to `false`, whereas `(x && y) || z` evaluates to `true`. Only one variable is `true`.
> 6. By De Morgan's law, `!( !conductGood || discipline )` is `!!conductGood && !discipline`, which simplifies to `conductGood && !discipline == accept`.
> 7. Operator precedence groups `&&` tighter than `||`: `(good && !disciplined) || award`, so `award == true` bypasses `!disciplined`. With explicit grouping (e.g., `(good || award) && !disciplined`, or `good && award && !disciplined` depending on policy), `disciplined == true` always returns `false`.
> 8. It violates **monotonicity** ("higher GPA must never remove eligibility"): `eligible(8.5)` is `true`, whereas `eligible(9.0)` is `false`.
> 9. Because `(T, T)` satisfies both `hasA && hasB` and `hasA`. Placing `if (hasA)` first intercepts `(T, T)` and prevents the `"both"` branch from ever executing, breaking branch completeness.

## References

- Lecture slides: `CS160_Topic2_Updated.pdf` ("Decisions in C++: Boolean logic, branches, policy rules, and tests", slides 1–43, private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 3: Selective execution) and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, 6th ed., SAMS, 2011 — Chapter 6, "Branching Statements and Logical Operators" (covering `if`, `if else`, logical operators `&&`, `||`, `!`, and operator precedence; observation matching syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chapter 2, "Flow of Control" (boolean expressions, branching, and short-circuit evaluation; observation matching syllabus §7).

Previous: [[Courses/CS160/Topic-1-Values-Types-and-Representation|Topic 1]] · Course: [[Courses/CS160/index|CS160]]
