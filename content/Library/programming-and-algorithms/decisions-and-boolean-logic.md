---
title: Topic 2 — Decisions, Boolean Logic, Policy Rules, and Tests
note_id: programming-and-algorithms-decisions-and-boolean-logic
lang: en
type: article
order: 102
sources:
  - "Programming: topic 2, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 ("Branching Statements and Logical Operators"); Walter Savitch, Absolute C++, 6th ed., Chapter 2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - boolean-logic
  - conditionals
  - testing
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 2, updated (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides (answers to the in-class questions, traces, programs). Boxes titled **Going further** are optional.
> - **Every program here was compiled and run** with `g++ -std=c++17`; every truth table was produced by a program.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

[[Library/programming-and-algorithms/conditional-statements|Lecture 3.1]] taught the syntax of `if`, `else` and `switch`. This topic is about getting the **condition** right. Real rules ("a scholarship for good conduct and either a high GPA or an award") are written in words, and words are often ambiguous. A program that runs every line in your tests can still be wrong.

The slides open with exactly that (S3). This function should grant when A is true and either B or C is true:

```cpp
bool grant(bool A,bool B,bool C){
  if(A && (B || C)) return true;
  return false;
}
```

Two tests, (A, B, C) = (1, 1, 0) and (0, 0, 0), run **both** `return` lines. Yet a mistaken version that checks `A && B` instead also passes both tests. Which third test exposes it? You will be able to answer by the end of section 3.

Each part has a **Core** depth (implement a complete decision) and an **Explore** depth (prove coverage and equivalence) (S1). The learning targets (S2): translate requirements into explicit conditions; trace branches, precedence and short-circuit behaviour; build a decision table that covers edge cases; explain whether two implementations agree for all inputs.

The topic follows the agenda (S4):

1. conditions and branch tracing (S5–S13);
2. a policy and the core lab (S14–S19);
3. decision tables and testing (S20–S25);
4. equivalence and robust implementation (S26–S38);
5. review and exit ticket (S39–S43).

**Before you start:** [[Library/programming-and-algorithms/conditional-statements|Lecture 3.1]] (`if`, `else if`) and [[Library/programming-and-algorithms/values-types-and-representation|Topic 1]] (types, input checking).

## 1. Conditions and branch tracing

### 1.1 A decision is a specification

Rules written in natural language can be **incomplete or contradictory** (S5). Before coding, define **which inputs are valid** and **what result each should give**. A test cannot decide an unstated policy for you (S5).

> [!question]- Check yourself (in-class discussion, S5)
> A rule says "high GPA **or** an award". What should happen if a student has **both**?
>
> **Answer.** In everyday speech, "or" sometimes means "one or the other but not both". In a program, `||` means **at least one**, so a student with both qualifies. If the policy meant something else, it must say so: the programmer should ask, not guess.

### 1.2 Comparisons and branches

`==` **compares** values; `=` **assigns** a new value. `<`, `<=`, `>` and `>=` define **boundaries**. A comparison produces a `bool` (S6):

```cpp
int age = 18;
std::cout << (age >= 18);   // prints 1 (true); with age = 17 it prints 0 (false)
```

`if` selects a branch when its condition is true; `else` handles the remaining cases; **braces** make the scope clear (S7):

```cpp
if (score >= 50) {
  std::cout << "pass";
} else {
  std::cout << "retry";
}
```

### 1.3 Test the boundary

Rule: pass if score ≥ 50. Test **49, 50 and 51** (S8).

> [!question]- Check yourself (in-class, S8)
> What goes wrong if a programmer writes `> 50`?
>
> **Answer.** Expected: 49 → retry, 50 → pass, 51 → pass. With `> 50`, the score **50** gives "retry". Only a test **exactly at the boundary** catches this; 49 and 51 behave the same with both versions.

### 1.4 Logical operators and precedence

- `&&` (and) requires **both** conditions; `||` (or) requires **at least one**; `!` (not) **negates** (S9).

```cpp
bool eligible = gpa >= 8.5 && conductGood;
```

> [!question]- Check yourself (in-class, S9): truth table for two inputs
> | a | b | `a && b` | `a \|\| b` | `!a` |
> | --- | --- | --- | --- | --- |
> | false | false | false | false | true |
> | false | true | false | true | true |
> | true | false | false | true | false |
> | true | true | true | true | false |

`&&` **binds more tightly** than `||`, just as `*` binds more tightly than `+` (S10). Parentheses should **show the policy's grouping**; never rely on the reader remembering precedence rules (S10).

```cpp
bool ok = award || gpa >= 9 && conductGood;
```

> [!question]- Check yourself (in-class, S10)
> Compare with `(award || gpa >= 9) && conductGood`.
>
> **Answer.** The first means `award || (gpa >= 9 && conductGood)`. The two differ when **award is true and conduct is not good**: the first says true, the second false. (Checked over all 8 combinations: these are the only two that differ.) Which one is right depends on the policy, which is why the parentheses must be written out.

### 1.5 Short-circuit evaluation

C++ evaluates `&&` and `||` **from left to right and stops as soon as the answer is known** (S11):

- for `&&`, the right side is **skipped if the left side is false**;
- for `||`, the right side is **skipped if the left side is true**.

Use this to **guard** an operation that needs a precondition (S11):

```cpp
if (denominator != 0 && numerator / denominator > 2) {
  // safe division here
}
```

**Order matters** (S12). The two expressions below look equivalent when n ≠ 0, but for n = 0 only the first protects the division:

```cpp
bool safe=(n!=0 && total/n>2);
// Do not evaluate this for n==0:
bool unsafe=(total/n>2 && n!=0);
```

> [!question]- Check yourself (in-class, S12)
> What is the second expression when `n` is 0?
>
> **Answer.** It divides by zero **before** checking `n != 0`. Integer division by zero is undefined behaviour (Topic 1); typically the program crashes. Always put the validity check **before** the operation it guards.

### 1.6 Assignment inside a condition

An assignment can appear where a `bool` is expected (S13):

```cpp
int x = 1;
if (x = 0) { /* ... */ }
```

> [!question]- Check yourself (in-class, S13)
> Which branch runs, and what is `x` afterwards?
>
> **Answer.** `x = 0` stores 0 in `x`, and the value of the assignment, 0, means false: the `if` body is **skipped** (the `else`, if any, runs), and `x` is now **0**. Compilers warn ("suggest parentheses around assignment used as truth value"). Use `==` to compare (S13).

## 2. A policy and the core lab

### 2.1 The scholarship policy

Award a grant when **conduct is good AND either** GPA ≥ 9.0, **OR** a national award with GPA ≥ 8.0. An applicant with a **discipline flag is ineligible** (S14).

Give each part a name (S15): C = good conduct; D = discipline flag; G = GPA ≥ 9; A = award and GPA ≥ 8. Then

$$
\text{Eligible} = C \land \lnot D \land (G \lor A)
$$

```cpp
bool eligible = conductGood && !discipline &&
                (gpa >= 9.0 || (nationalAward && gpa >= 8.0));
```

> [!question]- Check yourself (in-class, S15)
> Check GPA 8.0 **with** an award, and GPA 9.0 **without** one (both with good conduct and no discipline).
>
> **Answer.** Both are eligible. 8.0 with award: `gpa >= 9.0` is false, but `nationalAward && gpa >= 8.0` is true. 9.0 without award: `gpa >= 9.0` is true. Both boundary values are included because the rule says **≥**.

### 2.2 Core lab: implement the policy

Input GPA, a conduct flag, a discipline flag and an award flag. **Validate GPA in [0, 10]**. Print `Eligible`, `Ineligible` or `Invalid input` (S16). Write four tests **before** writing the condition. The review cases (S17):

- GPA 7.99 with award → ineligible;
- GPA 8.00 with award → can qualify;
- GPA 9.00 without award → can qualify;
- discipline excludes **every** applicant.

Two design rules for the code (S18–S19):

- **Branch order matters**: a broad branch can hide a narrower one. Put **invalid-input checks before** eligibility checks, and use an `else if` chain when the categories are mutually exclusive (S18).
- **Name important intermediate decisions** and keep one final decision visible (S19):

```cpp
bool hasAcademicRoute = gpa >= 9.0 ||
                        (nationalAward && gpa >= 8.0);
bool eligible = valid && conductGood &&
                !discipline && hasAcademicRoute;
```

Input validity is a **separate decision** (S29): parsing may fail before any rule applies; reject impossible GPAs and flags that are not 0 or 1; never let a default-initialized value silently count as the user's answer.

> [!example]- Supplementary — One solution, with its tests (try first!)
> ```cpp
> #include <iostream>
>
> int main() {
>     double gpa{};
>     int c{}, d{}, a{};               // conduct good? discipline? national award? (1 or 0)
>     std::cout << "GPA, conduct(1/0), discipline(1/0), award(1/0): ";
>     if (!(std::cin >> gpa >> c >> d >> a)) {
>         std::cout << "Invalid input\n";
>         return 1;
>     }
>     bool flagsOk = (c == 0 || c == 1) && (d == 0 || d == 1) && (a == 0 || a == 1);
>     if (gpa < 0 || gpa > 10 || !flagsOk) {          // invalid input first
>         std::cout << "Invalid input\n";
>         return 1;
>     }
>     bool conductGood = (c == 1), discipline = (d == 1), nationalAward = (a == 1);
>
>     bool hasAcademicRoute = gpa >= 9.0 || (nationalAward && gpa >= 8.0);
>     bool eligible = conductGood && !discipline && hasAcademicRoute;
>
>     if (eligible) std::cout << "Eligible\n";
>     else          std::cout << "Ineligible\n";
>     return 0;
> }
> ```
>
> | Input (GPA C D A) | What it tests | Output |
> | --- | --- | --- |
> | `9.0 1 0 0` | GPA route at its boundary | Eligible |
> | `8.0 1 0 1` | award route at its boundary | Eligible |
> | `7.99 1 0 1` | just below the award route | Ineligible |
> | `9.5 1 1 1` | discipline excludes even a strong applicant | Ineligible |
> | `9.5 0 0 0` | conduct is required | Ineligible |
> | `10.5 1 0 0` | GPA out of range | Invalid input |
> | `8.5 1 2 0` | a flag that is not 0/1 | Invalid input |
> | `abc` | parsing failure | Invalid input |
>
> All outputs are from running the program.

## 3. Decision tables and testing

### 3.1 Decision tables

In a **decision table**, columns are the independent conditions and rows are chosen combinations with their expected results (S20). A table reveals **missing and overlapping** cases (S20):

| GPA route | Award route | Conduct | Discipline | Result |
| --- | --- | --- | --- | --- |
| true | false | true | false | yes |
| false | true | true | false | yes |
| true | true | true | true | no |

(S20)

### 3.2 Coverage is more than running every line

A test suite may **execute every line** without exposing a **wrong operator** (S21). For each condition, look for a case where **changing that condition changes the result**, and test boundaries **on both sides** (S21).

> [!question]- Check yourself (in-class, S21)
> Find two tests that distinguish `>= 8` from `> 8`.
>
> **Answer.** GPA **8.0** (eligible with `>=`, not with `>`) and, to show the code is otherwise right, a value just below such as **7.99** (ineligible with both). The value exactly at the threshold is the one that tells the operators apart.

### 3.3 Modified condition thinking

Choose **pairs of tests where only one Boolean factor changes**, and see whether the overall decision changes (S22). Some factors are **masked**: if conduct is bad, changing the GPA changes nothing (S22).

> [!question]- Check yourself (in-class, S22)
> Choose a pair showing that the discipline flag controls eligibility.
>
> **Answer.** GPA 9.5, good conduct, no award: discipline 0 → Eligible; discipline 1 → Ineligible. Everything else is held fixed, and the result flips.

**Challenge** (S23): for D = A && (B || C), build a pair of tests for each of A, B and C, where only that condition changes and D flips. One four-test set (S24):

| A | B | C | D | |
| --- | --- | --- | --- | --- |
| 1 | 1 | 0 | 1 | |
| 0 | 1 | 0 | 0 | rows 1–2: only A changes |
| 1 | 0 | 0 | 0 | rows 1–3: only B changes |
| 1 | 0 | 1 | 1 | rows 3–4: only C changes |

(S24) Ordinary line coverage cannot show these distinctions (S24).

> [!question]- Check yourself: back to the opening puzzle (S3)
> The tests (1, 1, 0) and (0, 0, 0) cannot tell `A && (B || C)` from the mistaken `A && B`. Which third test can?
>
> **Answer.** **(1, 0, 1)**: the correct rule gives true (C is true), the mistaken one gives false. A program that printed both versions for all 8 inputs confirms this is the **only** input where they differ. It is the "C changes" pair from slide 24.

**Truth-table lab** (S25): for Boolean A (award), C (conduct), D (discipline) and a high-GPA route G, enumerate useful cases. Core: cover each route and each exclusion. Explore: use as few cases as possible while still showing each condition's influence.

## 4. Equivalence and robust implementation

### 4.1 Are two rules the same?

Are these equivalent for **all** inputs (S26)?

```cpp
bool p = good && (highGPA || award);
bool q = (good && highGPA) || award;
```

> [!question]- Check yourself (in-class, S26)
> **Answer.** No. Counterexample: good = false, highGPA = false, award = true. Then p = false (conduct fails) but q = true (the award alone qualifies). A program checking all 8 combinations finds two counterexamples, both with good = false and award = true.

**De Morgan's law** gives a systematic rewrite (S27): `!(a || b)` is `!a && !b`, and `!(a && b)` is `!a || !b`.

```cpp
bool reject = !conductGood || discipline;
bool accept = conductGood && !discipline;
```

> [!question]- Check yourself (in-class, S27): prove `accept == !reject`
> | conductGood | discipline | reject | accept | !reject |
> | --- | --- | --- | --- | --- |
> | 0 | 0 | 1 | 0 | 0 |
> | 0 | 1 | 1 | 0 | 0 |
> | 1 | 0 | 0 | 1 | 1 |
> | 1 | 1 | 1 | 0 | 0 |
>
> The `accept` and `!reject` columns are equal in every row, so they are equivalent for all inputs. That is a **proof**: the table lists every possible input.

### 4.2 Floating-point thresholds need a policy

A GPA comparison assumes a defined scale and **rounding rule** (S28). A displayed "8.00" might come from a stored value just below 8. The policy must say whether it uses the **stored** or the **rounded** GPA (S28).

> [!question]- Check yourself (in-class, S28)
> The raw GPA is 7.995 and it is displayed as 8.00. Is the award route (GPA ≥ 8.0) satisfied?
>
> **Answer.** Not with the stored value: 7.995 < 8.0. It is if the policy says "GPA rounded to two decimals". Neither answer is wrong; the point is that the policy must choose, and the code must follow that choice explicitly (for example by rounding before comparing).

### 4.3 Costly conditions and side effects

Short-circuit logic can **skip work**: in `isValid(input) && expensiveCheck(input)`, the expensive check is skipped for invalid input (S30). But if a function used in a condition **changes something** (a side effect, such as a counter or a global variable), then the evaluation order becomes part of the program's behaviour (S30).

> [!question]- Check yourself (Explore, S30)
> Should a policy predicate (a function that answers yes/no) modify global state?
>
> **Answer.** Generally no. If it does, whether the change happens depends on short-circuiting and on the order of the conditions, which makes the code hard to reason about and to test. Keep yes/no functions free of side effects.

### 4.4 Bug Court: policy code

This code **allows a disciplined applicant with an award** (S31):

```cpp
#include <iostream>
bool ok(bool good, bool award, bool disciplined) {
  return good && !disciplined || award;
}
```

> [!question]- Check yourself (in-class, S31)
> Find the smallest counterexample and fix it according to the policy.
>
> **Answer.** Because `&&` binds tighter, this is `(good && !disciplined) || award`: an award overrides everything. `ok(false, true, true)` returns true for a disciplined applicant with bad conduct, but the policy of slide 14 rejects every disciplined applicant and requires good conduct. A counterexample with only one true input: `ok(false, true, false)` also returns true although conduct is not good. Fix, with `award` standing for the academic route: `return good && !disciplined && award;`, so conduct and discipline gate every route.

### 4.5 Tests, counterexamples and proofs

A **failing test** establishes a defect for one case; a **passing suite** supports confidence **within its coverage**; a **proof** needs an argument over **all** allowed inputs (S32).

A **policy property** can catch a boundary bug (S33). Suppose "a higher GPA must never remove eligibility". Does this implementation respect it?

```cpp
bool eligible(double gpa){
  return gpa>=8.0 && gpa<9.0;
}
```

> [!question]- Check yourself (in-class, S33)
> **Answer.** No. `eligible(8.5)` is true but `eligible(9.0)` is false: raising the GPA removed eligibility. The extra condition `gpa < 9.0` violates the property; the intended rule is just `gpa >= 8.0`.

### 4.6 Lab 2: admissions decision

- **Offer A**: GPA ≥ 9 **or** national award.
- **Offer B**: GPA ≥ 8 **and** English score ≥ 7.
- An applicant may receive A, B, **both**, or neither; invalid ranges must be rejected (S34).

Architecture (S35): **validate input first**; compute `hasA` and `hasB` **once**; choose among the four combinations, and **do not let the first true branch hide "both"**:

```cpp
if (hasA && hasB) { /* both */ }
else if (hasA) { /* A */ }
else if (hasB) { /* B */ }
else { /* neither */ }
```

Then an adversarial review (S36): one team writes five test cases, another runs them; each reported bug needs the **input, expected output and actual output**, and the review must stay respectful.

**Why the chain is complete** (S37): for any pair (hasA, hasB), exactly one of the four combinations holds, and the chain selects exactly that one; input validation must come first. If you put `if (hasA)` **before** `if (hasA && hasB)`, an applicant with both offers would match `hasA` first and be told "A only": the order is part of the proof (S37).

> [!example]- Supplementary — One solution (try first!)
> ```cpp
> #include <iostream>
>
> int main() {
>     double gpa{}, english{};
>     int award{};
>     std::cout << "GPA (0-10), English score (0-10), national award (1/0): ";
>     if (!(std::cin >> gpa >> english >> award) ||
>         gpa < 0 || gpa > 10 || english < 0 || english > 10 || (award != 0 && award != 1)) {
>         std::cout << "Invalid input\n";
>         return 1;
>     }
>
>     bool hasA = gpa >= 9 || award == 1;        // Offer A
>     bool hasB = gpa >= 8 && english >= 7;      // Offer B
>
>     if (hasA && hasB)  std::cout << "Offers A and B\n";
>     else if (hasA)     std::cout << "Offer A only\n";
>     else if (hasB)     std::cout << "Offer B only\n";
>     else               std::cout << "No offer\n";
>     return 0;
> }
> ```
>
> | Input (GPA English award) | Output |
> | --- | --- |
> | `9.2 6 0` | Offer A only |
> | `8.5 7 0` | Offer B only |
> | `9.0 8 0` | Offers A and B |
> | `7.5 9 1` | Offer A only |
> | `7.5 9 0` | No offer |
> | `8 11 0` | Invalid input |
>
> The scale "0–10" for the English score is our assumption; the slide only says invalid ranges must be rejected.

**Readability is part of correctness** (S38): descriptive predicate names expose the policy's assumptions, parentheses make grouping reviewable, and a one-line expression is not automatically clearer. Refactor long conditions into named `bool` variables, as with `hasAcademicRoute` above.

## 5. Review

### 5.1 Exit ticket

1. Give a test that distinguishes `>=` from `>`.
2. Explain short-circuit behaviour for `&&`.
3. Find a counterexample to `A&&(B||C)` = `(A&&B)||C`.
4. State one ambiguity in a real policy.

(S39)

> [!question]- Check yourself
> 1. The value exactly at the threshold, e.g. score 50 for "≥ 50".
> 2. If the left side is false, the result is false, so the right side is not evaluated.
> 3. A = 0, B = 0, C = 1: the left side is false, the right side is true.
> 4. For example: "GPA above 9": does 9.0 count? Is the GPA rounded first?

### 5.2 Ambiguous policy workshop

"Students with a medal or GPA above 9 and good conduct qualify" (S40). Two groupings are plausible, and they give different decisions; a **stakeholder** (the person who owns the policy) must choose:

```cpp
bool a = medal || (gpa > 9 && good);
bool b = (medal || gpa > 9) && good;
```

> [!question]- Check yourself (in-class, S40)
> **Answer.** A student **with a medal and bad conduct**: `a` is true, `b` is false.

### 5.3 Minimal counterexamples

A counterexample disproves universal equivalence. Simplify the inputs until only the deciding factor remains, and report a **complete** assignment of all inputs (S41):

```cpp
bool p = x && (y || z);
bool q = (x && y) || z;
```

> [!question]- Check yourself (in-class, S41)
> **Answer.** x = false, y = false, z = true: p = false, q = true. Only one variable is true, which is as few as possible (with all false, both are false).

### 5.4 Synthesis challenge

Build a three-outcome function, **invalid, accepted, rejected**; state the domain and all thresholds. Core: implement the branches. Explore: show each condition's influence with tests (S42).

```cpp
enum class Result { Invalid, Accepted, Rejected };
```

`enum class` defines a type whose only values are the three listed names, which is clearer than returning 0, 1 or 2.

> [!question]- Check yourself (in-class, S42): six tests and their purposes
> For the scholarship policy as a `Result` function: (1) GPA 11 → Invalid (domain); (2) GPA 9.0, no award → Accepted (GPA route boundary); (3) GPA 8.0 with award → Accepted (award route boundary); (4) GPA 7.99 with award → Rejected (just below); (5) GPA 9.5 with discipline → Rejected (exclusion); (6) GPA 9.5 with bad conduct → Rejected (conduct required). Tests 2 and 5 differ only in discipline, showing its influence.

### 5.5 Preparing for Topic 3

Review `for` and `while` syntax and bring a process that repeats until a stopping condition. Next: loops, invariants, termination and empirical tests (S43).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Boundary tests**: the value exactly at a threshold distinguishes `>=` from `>` (S8, S21).
> - **Precedence and parentheses**: `a || b && c` means `a || (b && c)`; find an input where two groupings disagree (S10, S31, S40).
> - **Short-circuit**: why `n != 0 && total / n > 2` is safe and the reverse order is not (S11–S12).
> - **`if (x = 0)`**: an assignment, which is false, and changes `x` (S13).
> - **Write a policy as one Boolean expression**, with named intermediate conditions (S14–S15, S19).
> - **Truth tables and De Morgan's law**: prove or disprove that two expressions are equivalent; give a minimal counterexample (S26–S27, S41).
> - **Pairs of tests where only one condition changes** and the result flips (S22–S24).
> - **Branch order**: invalid input first; "both" before "A only" (S18, S35, S37).

## Common misconceptions and important distinctions

- **"Every line ran, so it is tested."** A wrong operator can survive full line coverage (S3, S21).
- **`=` vs `==`.** `if (x = 0)` assigns and is false (S13).
- **`&&` binds tighter than `||`.** Write the parentheses the policy needs (S10, S31).
- **Order inside `&&` matters** when the left side guards the right (S12).
- **Testing is not proving.** A counterexample disproves; a truth table over all inputs proves (S32, S27).
- **Branch order matters.** Check invalid input first, and test "both" before "A only" (S18, S35).
- **Natural-language rules are ambiguous.** Ask the policy owner rather than guessing (S5, S40).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Specify first | define valid input and the result for each case | S5 |
| Boundaries | test just below, at and just above each threshold | S8, S21 |
| Logic | `&&` both, `\|\|` at least one, `!` not; `&&` before `\|\|` | S9–S10 |
| Short-circuit | `n != 0 && total / n > 2` guards the division | S11–S12 |
| Policy as Boolean | `C && !D && (G \|\| A)` with named parts | S14–S15, S19 |
| Validate first | invalid input before eligibility | S16, S18, S29 |
| Decision table | conditions as columns, cases as rows | S20 |
| Independent influence | test pairs that change one factor and flip the result | S22–S24 |
| Equivalence | find a counterexample, or prove with a full truth table | S26–S27, S41 |
| Properties | e.g. higher GPA never removes eligibility | S33 |
| Complete branching | `both` → `A` → `B` → `neither` | S35, S37 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **specification** | a precise statement of which inputs are valid and what each should produce |
| **boundary value** | a value exactly at, or right next to, a threshold |
| **truth table** | a table listing every combination of Boolean inputs and the result |
| **short-circuit evaluation** | stopping `&&`/`\|\|` as soon as the result is known |
| **guard** | a condition checked first so that a later operation is safe |
| **decision table** | a table of conditions and expected outcomes for chosen cases |
| **coverage** | how much of the program's behaviour the tests exercise |
| **masking** | when other conditions make one condition irrelevant to the result |
| **equivalent** | giving the same result for every possible input |
| **counterexample** | one input that shows a claim is false |
| **De Morgan's law** | `!(a \|\| b)` = `!a && !b`, and `!(a && b)` = `!a \|\| !b` |
| **side effect** | a change a function makes besides returning its result |
| **property** | a rule the program must always respect, like "higher GPA never hurts" |

## Review questions

1. Why are 49, 50 and 51 good tests for "pass if score ≥ 50"?
2. Explain the difference between `award || gpa >= 9 && good` and `(award || gpa >= 9) && good`.
3. Why is `n != 0 && total / n > 2` safe but `total / n > 2 && n != 0` not?
4. What happens in `int x = 1; if (x = 0) …`?
5. Write the scholarship policy as one Boolean expression.
6. Give four tests for D = A && (B || C) that show the independent influence of A, B and C.
7. Prove that `conductGood && !discipline` equals `!(!conductGood || discipline)`.
8. Why does `return gpa >= 8.0 && gpa < 9.0;` violate "higher GPA never removes eligibility"?
9. In the admissions lab, why must `hasA && hasB` be tested before `hasA`?

> [!question]- Short answers
> 1. 50 is the boundary, 49 and 51 are its neighbours; only 50 distinguishes `>=` from `>` (S8).
> 2. The first is `award || (gpa >= 9 && good)`; they differ when award is true and conduct is not good (S10).
> 3. Short-circuiting: in the first, the division is skipped when `n` is 0; the second divides first (S11–S12).
> 4. `x` becomes 0, the condition is false, and the body is skipped (S13).
> 5. `conductGood && !discipline && (gpa >= 9.0 || (nationalAward && gpa >= 8.0))` (S15).
> 6. 110 → 1, 010 → 0, 100 → 0, 101 → 1 (S24).
> 7. By a truth table over the four combinations, or by De Morgan's law (S27).
> 8. 8.5 is eligible but 9.0 is not (S33).
> 9. Otherwise an applicant with both offers matches `hasA` first and is reported as "A only" (S35, S37).

## References

- Topic slides: `Programming: topic 2, updated (local source)` (*Topic 2 · Boolean logic, branches, policy rules, and tests*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, 6th ed., chapter 6.
- Walter Savitch, *Absolute C++*, 6th ed., chapter 2.

Previous: [[Library/programming-and-algorithms/conditional-statements|Lecture 3.1]] · Next: [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
