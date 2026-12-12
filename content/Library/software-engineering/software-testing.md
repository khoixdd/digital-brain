---
title: Lecture 9 — Software Testing
note_id: software-engineering-software-testing
lang: en
type: article
order: 9
sources:
  - Software Testing (local teaching source) (slides 1–109)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 8; ISTQB Certified Tester Foundation Level syllabus v4.0
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** Lecture slides `Software Testing (local teaching source)` (109 slides; the last footer says "Lecture 10", the file name says LN09). **(S56)** means "slide 56". Labs 1 and 2 (S68–S69, S96–S98) and the project assignments (S107) are described but not solved; the in-class coverage exercise (S57) is solved on the slides and discussed here.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides; the Python example was run and its real output is shown. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/verification-and-validation|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/agile-methods|Next lecture]]

## Why this lecture matters

[[Library/software-engineering/verification-and-validation|Lecture 8]] said that testing can show the presence of defects but never their absence. Since you cannot try every input (two 32-bit integers already give about $1.8 \times 10^{19}$ combinations), the real skill is choosing **a few tests that are likely to find defects**. This long lecture (109 slides, two sessions) teaches that skill: the vocabulary (error, fault, failure), **test levels** (unit, integration, system, acceptance) and **types** (functional, non-functional, regression), how to write a **test case**, the **black-box** techniques (equivalence partitioning, boundary values, decision tables, state transitions, pairwise) and **white-box** techniques (control flow graphs, cyclomatic complexity, statement/branch/MC/DC coverage), then unit testing frameworks, TDD and BDD, mutation testing, non-functional testing, AI-assisted testing, automation and test management. Exams typically ask you to derive partitions and boundary values, build a decision table, draw a control flow graph, compute V(G) and coverage, and classify a test by level or type.

**Roadmap.**

1. Foundations: why test, error/fault/failure, principles, the process, testing in the life cycle (§1).
2. Test levels and types (§2).
3. Writing test cases (§3).
4. Black-box test design (§4).
5. White-box test design and coverage (§5).
6. Unit testing in practice: xUnit, TDD, BDD (§6).
7. Is the test suite good enough? Mutation testing, flaky tests, test smells (§7).
8. Non-functional testing (§8).
9. AI for software testing (§9).
10. Test automation (§10).
11. Test management (§11).

**Before you start:** [[Library/software-engineering/verification-and-validation|Lecture 8]] (V&V, static vs dynamic) and [[Library/software-engineering/requirements-engineering|Lecture 5]] (use cases and their flows). For §5 you need to read simple `if`/`while` code.

## 1. Foundations

### 1.1 Why test, and what we look for

Defects found late are expensive: the slide's illustrative multipliers grow from 1× (requirements) to about 100× (production); inadequate testing was estimated to cost the US economy $59.5 billion a year (NIST, 2002), and poor software quality $2.41 trillion in 2022 (CISQ) (S4). The lesson: **find defects early**.

Three words to keep apart (S5):

| Term | Meaning | Example (S5) |
| --- | --- | --- |
| **Error (mistake)** | a human action producing a wrong result | the developer misreads "aged 18 or over" as "older than 18" |
| **Fault (defect, bug)** | a flaw in a work product (code, design, requirements) | `if (age > 18) allowPurchase();` |
| **Failure** | the system deviates from expected behaviour at runtime | an 18-year-old customer is refused at checkout |

Not every fault causes a failure: the faulty code must run with the triggering input (here, exactly 18). Failures can also come from the environment (hardware, configuration, network). **Debugging** removes the fault; root-cause analysis looks for the error behind it (S5).

Verification asks "are we building the product right?" (conformance to the specification: reviews, static analysis, unit and integration tests); validation asks "are we building the right product?" (real needs: acceptance, usability and beta tests, prototypes). How much confidence is needed depends on the software's purpose, user expectations and the market (S6).

Two goals (S7): **validation testing** shows the software meets its requirements (tests reflect expected use; success = it works); **defect testing** discovers faults (tests may be unusual; success = it **fails**). "Program testing can be used to show the presence of bugs, but never to show their absence" (Dijkstra, 1970) (S7).

### 1.2 The seven testing principles (ISTQB)

| # | Principle | Meaning (S8) |
| --- | --- | --- |
| 1 | Testing shows the presence of defects | it reduces the chance of undiscovered defects but cannot prove there are none |
| 2 | Exhaustive testing is impossible | prioritise with risk analysis and test design techniques |
| 3 | Early testing saves time and money | shift left: review requirements and code before running anything |
| 4 | Defects cluster together | a few modules usually contain most defects |
| 5 | Tests wear out | the **pesticide paradox**: repeating the same tests finds fewer new bugs; refresh them |
| 6 | Testing is context dependent | a mobile game and a pacemaker need very different testing |
| 7 | Absence-of-defects fallacy | bug-free software that does not meet user needs is still a failure |

**Exhaustive testing is impossible** (S9): `int add(int a, int b)` with two 32-bit inputs has $2^{64} \approx 1.8 \times 10^{19}$ combinations; at a billion tests per second that is about **585 years**. So we need a **testing policy**, e.g. test every menu function, combinations reached through the same menu, and every input function with correct and incorrect input; plus risk-based priorities and coverage targets such as ≥ 80% branch coverage for core modules (S9).

### 1.3 The testing process and the life cycle

The basic process (S10): design test cases → prepare test data → run the program with the data → compare results with the test cases → test reports. The ISTQB activity groups: **planning**, **monitoring and control**, **analysis** ("what to test": test conditions), **design** ("how to test": test cases), **implementation** (test data, scripts, environment), **execution**, **completion** (S10).

The **V-model** pairs each development stage with a test level and its plan (S11):

```mermaid
flowchart LR
  R[Requirements] -. acceptance test plan .-> AT[Acceptance testing]
  SD[System design] -. system test plan .-> ST[System testing]
  AD[Architecture design] -. integration test plan .-> IT[Integration testing]
  MD[Module design] -. unit test design .-> UT[Unit testing]
  R --> SD --> AD --> MD --> C[Coding] --> UT --> IT --> ST --> AT
```

In **Agile and DevOps** (S12): **shift left** finds defects earlier (review stories for testability, TDD/BDD, static analysis in the IDE, unit and API tests on every commit); agile testing is a whole-team responsibility inside every sprint, and "done" includes passing automated tests; **shift right** learns from production (monitoring, canary releases, feature flags, A/B tests, chaos engineering). **Continuous testing** (S13) runs unit tests and static analysis in development, integration/API tests, regression and coverage gates in CI, system/E2E, performance, security and UAT in staging, and smoke tests and monitoring in production; each arrow is a **quality gate**.

> [!question]- Check yourself — foundations
> - In S5's example, which is the error, which the fault, which the failure? *Misreading "18 or over" (error); `age > 18` (fault); the 18-year-old refused (failure).*
> - A defect test "succeeds" when…? *It makes the system behave incorrectly, revealing a fault (S7).*
> - What is the pesticide paradox? *Repeating the same tests finds fewer and fewer new bugs, so tests must be refreshed (S8).*
> - Which test level does the V-model pair with requirements? With module design? *Acceptance testing; unit testing (S11).*

## 2. Test levels and types

### 2.1 Levels

| Level | Test object | Test basis | Usually by | Typical defects |
| --- | --- | --- | --- | --- |
| **Unit / component** | functions, methods, classes, modules | detailed design, code | developers | logic errors, wrong calculations, unhandled cases |
| **Integration** | interfaces and interactions | architecture, interface specs, sequence diagrams | developers / testers | interface mismatch, wrong data format, timing |
| **System** | the whole integrated system | requirements, use cases, system specification | independent test team | missing or wrong functions, non-functional failures |
| **Acceptance** | the system in its business context | user needs, business processes, contracts, regulations | customers / users | does not fit business needs or regulations |

Each level catches defects the others are poor at finding (S15).

**Unit testing** tests components in isolation, usually by their author (S16): individual functions, object classes (test all operations, set and check all attributes, exercise every state) and composite components (through their interface). Good unit tests are **isolated** (test doubles replace dependencies), **repeatable**, **self-checking** (assertions), **automated** and **fast** (S16).

**Interface testing** tests a composite component through its interfaces (S17). Interface types: parameter, shared memory, procedural (APIs), message passing. Common interface errors: **misuse** (wrong parameter type, order or count), **misunderstanding** (wrong assumptions about the callee), **timing** (producer and consumer at different speeds) (S17).

**Integration strategies** (S18–S19):

| Strategy | Idea | + | − |
| --- | --- | --- | --- |
| **Big-bang** | integrate everything at once, then test | simple; no stubs or drivers | failures hard to localise; testing starts late |
| **Top-down** | build the skeleton first, add lower components | early working skeleton; architecture validated early | many stubs; low-level code tested late |
| **Bottom-up** | integrate infrastructure first, add functional components | low-level utilities tested thoroughly | needs drivers; no system view until the end |

A **stub** stands in for a called (lower-level) component; a **driver** calls the component under test (replacing a higher-level one) (S18). In incremental integration, earlier tests are re-run each time a component is added (regression) (S19).

**System testing** integrates components into a (sub)system and focuses on interactions and emergent behaviour, using use cases and sequence diagrams; it is usually black-box, often by an independent team (S20). **Release testing** tests a release before distribution, to increase the supplier's confidence that requirements are met; done by a team not involved in development (S20).

**Acceptance testing** (S21): **user acceptance (UAT)** (real users in a realistic environment), **operational** (backup, restore, installation, disaster recovery, security procedures), **contractual and regulatory** (contract criteria, laws and standards), **alpha** (users at the developer's site) and **beta** (an early release in users' own environments). In Agile, acceptance criteria travel with the user story (S21).

### 2.2 Types

**Functional testing** checks what the system does (features, business rules, input validation, APIs, workflows). **Non-functional testing** checks how well it works (ISO/IEC 25010): performance, security, usability, reliability, compatibility, privacy (S22).

| | Regression | Smoke | Sanity |
| --- | --- | --- | --- |
| Question | did the change break anything that used to work? | is this build stable enough to test at all? | does the fix or feature work as expected? |
| Scope | broad: full or risk-selected suite | broad but shallow: critical paths | narrow: the changed area |
| When | after every change, merge or release | every new build or deployment | after a small change or fix |
| Automation | almost always in CI | automated, minutes | often manual or a small script |

**Confirmation testing (re-testing)** checks that a specific defect has been fixed (S23).

> [!question]- Check yourself — S24's quick check
> Which level or type? (1) A developer tests `calculateTax()` with the database replaced by a fake. (2) After a deployment, QA runs 6 critical-path tests to decide whether deeper testing is worthwhile. (3) After merging a branch, CI runs the entire automated suite. (4) A pre-release mobile app goes to 500 volunteer users. (5) The team tests whether the order service calls the payment API correctly, with a stub for the bank. *(1) unit testing with a test double; (2) smoke testing; (3) regression testing; (4) beta (acceptance) testing; (5) integration / interface testing with a stub (S16–S23).*

## 3. Writing test cases

Test design techniques fall into three families (S26): **black-box** (specification-based: equivalence partitioning, boundary values, decision tables, cause–effect graphs, state transitions, pairwise, use cases), **white-box** (structure-based: control flow graphs, statement/branch/condition/MC/DC coverage, path testing, data flow) and **experience-based** (error guessing, exploratory, checklist-based testing). The chain: test basis → test conditions → test cases → test procedures/scripts → test suites (S26).

A **test scenario** is a high-level "what to test" (a user goal); a **test case** is a specific set of preconditions, inputs, steps and expected results checking **one** test condition. One scenario → many test cases; one test case → one verdict (S27). E.g. scenario "log in to the e-shop": valid credentials, wrong password, empty fields, locked account, 3 failed attempts (S27).

**Anatomy of a test case** (S28): ID and title, linked requirement (traceability), priority, **preconditions**, **test data**, **steps**, **expected result**, **postconditions**, actual result and status (pass / fail / blocked, with a bug link). **Write the expected result before running the test** (S28, S31).

A **test oracle** is the source of the expected result (S29): the specification, a reference (previous version, trusted implementation, recorded baseline), a property or invariant (a sorted output is ordered and a permutation of the input), an implicit oracle (crashes, exceptions, timeouts are always failures), a human expert (slow, expensive), or a **metamorphic relation** between runs (e.g. sin(x) = sin(π − x)).

**Test data** (S30): valid values from each valid partition, invalid values for each invalid partition, boundary and special values (0, −1, max, empty, null, long strings, Vietnamese Unicode, emoji), volume data, anonymised production-like data, synthetic generators. Version data with tests, reset state before each test, keep tests **independent** (S30). A verdict is pass, fail, blocked or not run; **postconditions** describe the expected state afterwards plus clean-up (S31).

**Test suites** group test cases by level, feature or purpose (smoke, regression, nightly); tags let CI select subsets; fixtures share set-up (S32). **Prioritisation** runs the tests most likely to reveal important faults first: risk-based (likelihood × impact), requirement criticality, coverage-based, history-based, change-based (S33). **From use cases to tests** (S34): every main, alternative and exception flow becomes at least one scenario; messages give operations, parameters give inputs and outputs. Guidelines (S35): force every error message, overflow buffers, repeat inputs, force invalid or too large/small outputs; for sequences, test single values, different sizes, first/middle/last elements and empty sequences.

## 4. Black-box test design

**Black-box testing** derives tests from the **specification only**; the code is not visible (S37). The aim is to pick inputs likely to fall in $I_e$, the set of inputs that cause anomalous behaviour, without trying everything (S37).

### 4.1 Equivalence partitioning (EP)

Divide inputs (and outputs) into classes where the program **behaves the same** for every member; one representative per class is enough (S38). Include **valid and invalid** partitions; combine valid partitions freely, but test **each invalid partition on its own** to avoid **fault masking** (one error hiding another) (S38).

Example (S38): exam score, integer 0–100:

| Partition | < 0 (invalid) | 0–49 (Fail) | 50–79 (Pass) | 80–100 (A) | > 100 (invalid) |
| --- | --- | --- | --- | --- | --- |
| Representative | −5 | 30 | 65 | 90 | 150 |

5 partitions → 5 test cases. Also partition strings (empty, valid, too long), enums (each value plus an unknown one), booleans and collections (S38).

Example (S39): a program accepts **4 to 10** inputs, each a **five-digit integer from 10,000 to 99,999**. Partitions of the number of inputs: < 4, 4–10, > 10 (test values 3, 4, 7, 10, 11); partitions of each value: < 10,000, 10,000–99,999, > 99,999 (test values 9,999, 10,000, 50,000, 99,999, 100,000).

### 4.2 Boundary value analysis (BVA)

Defects **cluster at partition edges**: off-by-one errors, `<` instead of `≤`, wrong loop limits (S40). **2-value BVA** tests each boundary and its closest neighbour in the adjacent partition; **3-value BVA** tests the boundary and both neighbours. BVA applies only to ordered partitions (numbers, dates, lengths) (S40).

Example (S40): age between 18 and 60 inclusive. 2-value: **17, 18, 60, 61**; 3-value adds **19, 59**. The buggy code `if (age > 18 && age <= 60)` is revealed **only** by age = 18.

> [!example]- Worked example — binary search partitions and tests (S41–S42)
> Partitions: preconditions satisfied or not × key in array or not; array with a single value; even and odd number of values; key at the first, middle and last positions (S41). Test cases (S42):
>
> | # | Array | Key | Expected (Found, L) | Covers |
> | --- | --- | --- | --- | --- |
> | 1 | 17 | 17 | true, 1 | single value, key present |
> | 2 | 17 | 0 | false, ?? | single value, key absent |
> | 3 | 17, 21, 23, 29 | 17 | true, 1 | even length, first element |
> | 4 | 9, 16, 18, 30, 31, 41, 45 | 45 | true, 7 | odd length, last element |
> | 5 | 17, 18, 21, 23, 29, 38, 41 | 23 | true, 4 | odd length, middle element |
> | 6 | 17, 18, 21, 23, 29, 33, 38 | 21 | true, 3 | key just below the midpoint |
> | 7 | 12, 18, 21, 23, 32 | 23 | true, 4 | key just above the midpoint |
> | 8 | 21, 23, 29, 33, 38 | 25 | false, ?? | key absent from a multi-element array |
>
> The slide asks which partitions are still missing: e.g. the **unsatisfied precondition** (an empty array), and an even-length array where the key is absent.

### 4.3 Decision tables and cause–effect graphs

A **decision table** lists **conditions** (inputs) and **actions** (outputs) in rows; each column is a **rule**. $n$ binary conditions give $2^n$ combinations; "–" (don't care) merges rules with the same action; write at least one test per rule; the table also reveals missing or contradictory rules (S43).

Loan application (S43):

| | R1 | R2 | R3 | R4 | R5 |
| --- | --- | --- | --- | --- | --- |
| C1 Age ≥ 18 | N | Y | Y | Y | Y |
| C2 Income ≥ 10M VND/month | – | Y | Y | N | N |
| C3 Bad credit history | – | N | Y | N | Y |
| A1 Approve | | ✓ | | | |
| A2 Manual review | | | ✓ | ✓ | |
| A3 Reject | ✓ | | | | ✓ |

8 combinations → 5 rules → 5 test cases (R1 merges 4 combinations: under 18 is always rejected).

**Cause–effect graphing** (S44) draws causes (conditions) and effects (actions) linked by AND, OR, NOT, then derives a decision table. Myers' example: the first character must be "A" or "D" and the second a digit → update the file; a wrong first character → message X12; a wrong second character → message X13. Causes C1 (first = A), C2 (first = D), C3 (second is a digit); node 11 = C1 ∨ C2; E1 = 11 ∧ C3; E2 = ¬11; E3 = ¬C3. Five tests: A5, D7 (update), B3 (X12), AX (X13), BX (X12 and X13).

### 4.4 State transition testing

Model the system as states and transitions, then cover them (S45): **all states**, **all transitions** (every valid arrow, "0-switch"), **invalid transitions** (from a state table, e.g. inserting a card while access is already granted), **N-switch** (sequences of N + 1 transitions). ATM PIN example: S1 waiting for card → S2 first PIN try → S3 second try → S4 third try; a valid PIN from S2, S3 or S4 leads to S5 (access granted); an invalid third PIN leads to S6 (card retained). Four tests cover all seven transitions: S1→S2→S5; S1→S2→S3→S5; S1→S2→S3→S4→S5; S1→S2→S3→S4→S6 (S45).

```mermaid
stateDiagram-v2
  S1: S1 Waiting for card
  S2: S2 PIN 1st try
  S3: S3 PIN 2nd try
  S4: S4 PIN 3rd try
  S5: S5 Access granted
  S6: S6 Card retained
  S1 --> S2: insert card
  S2 --> S5: valid PIN
  S2 --> S3: invalid PIN
  S3 --> S5: valid PIN
  S3 --> S4: invalid PIN
  S4 --> S5: valid PIN
  S4 --> S6: invalid PIN
```

### 4.5 Pairwise, use-case and experience-based testing

**Pairwise testing** (S46): with Browser {Chrome, Firefox, Edge} × OS {Windows, macOS, Linux} × Language {EN, VI} there are 3 × 3 × 2 = **18** combinations, but **9** tests suffice so that every **pair** of values appears at least once. Savings grow fast (10 parameters × 3 values = 59,049 combinations, about 15–20 pairwise tests). NIST studies: most failures involve 1–2 interacting parameters, nearly all ≤ 6. Tools: PICT, ACTS, allpairspy (S46).

**Use-case / scenario testing** (S47): "Withdraw cash" basic flow (insert card, PIN, amount, dispense, return card and receipt) plus alternative flows (A1 wrong PIN, retry up to 3; A2 insufficient balance; A3 ATM out of cash) and an exception (E1 three wrong PINs, card retained) give scenarios such as basic; basic + A1; basic + A2; basic + A3; basic + A1 + E1.

**Experience-based techniques** (S48): **error guessing** (division by zero, null, empty list, leap year, time zones, double submit; a fault attack uses a list of likely errors), **exploratory testing** (design and execute at the same time, guided by a **charter**, e.g. "explore checkout with expired cards for 45 minutes"; notes become scripted tests), **checklist-based testing**.

> [!example]- Supplementary — in-class exercise 1, the triangle classifier (S49)
> `classify(a, b, c)` takes three integers in 1–200 and returns "Equilateral", "Isosceles", "Scalene", "Not a triangle", or raises `ValueError` for a side outside 1–200.
>
> - **Partitions**: each side < 1, 1–200, > 200 (test invalid sides one at a time); valid triangles: equilateral, isosceles (three positions for the odd side), scalene; not a triangle: a + b < c, a + b = c (and permutations).
> - **BVA on 1–200**: 0, 1, 2, 199, 200, 201 for each side.
> - **BVA on the triangle inequality**: (1, 2, 3) → a + b = c → "Not a triangle"; (2, 2, 3) → just valid → "Isosceles"; (1, 2, 4) → "Not a triangle".
> - **Decision table** conditions: all sides in range? triangle inequality holds? how many equal pairs? → one action per rule.
>
> Expected values come from the specification, not from running the code.

> [!question]- Check yourself — black-box
> - A password must be 8–16 characters. Give the 2-value BVA test lengths. *7, 8, 16, 17 (S40).*
> - Why test each invalid partition separately? *If two invalid values are combined, the first error message can hide the second fault (fault masking) (S38).*
> - Three binary conditions: how many combinations, and how can a decision table need fewer tests? *2³ = 8; "don't care" entries merge rules with the same action (S43).*
> - With 4 parameters of 3 values each, how many full combinations? *3⁴ = 81; pairwise needs far fewer (S46).*

## 5. White-box test design

**White-box (structural, glass-box) testing** derives tests from the program structure; knowledge of the code reveals extra tests; the objective is to exercise all statements and branches, not all path combinations; it is used mostly at unit and integration level and measured with coverage tools (coverage.py, JaCoCo, Istanbul) (S51). **Coverage shows what has not been tested; it never proves the code correct** (S51).

### 5.1 Control flow graphs and cyclomatic complexity

A **control flow graph (CFG)** has **nodes** (statements or basic blocks), **edges** (possible transfers of control), **decision nodes** (two or more outgoing edges: `if`, `while`, `case`) and **paths** (node sequences from entry to exit) (S52).

Worked example (S53):

```c
int f(int i, int j) {
    if (i == 10) {          // [1]
        /* code A */        // [2]
    } else {
        if (j == 5) {       // [3]
            /* code B */    // [4]
        } else {
            /* code C */    // [5]
        }
    }
    /* code D */            // [6]
    if (i == 10)
        return j;           // [7]
    else
        return i;           // [8]
    return i + i;           // unreachable!
}                           // [9]
```

The CFG has N = 9 nodes and E = 11 edges (S53).

**Cyclomatic complexity** $V(G)$ counts the independent (basis) paths (S54):

$$
V(G) = E - N + 2 = P + 1
$$

where $P$ is the number of binary decisions (it also equals the number of regions of the planar graph). For `f`: $11 - 9 + 2 = 4$, and $3 + 1 = 4$ (S54).

| Path | Nodes | Test (i, j) | Feasible? |
| --- | --- | --- | --- |
| P1 | 1-2-6-7-9 | (10, 0) → 0 | yes |
| P2 | 1-3-4-6-8-9 | (1, 5) → 1 | yes |
| P3 | 1-3-5-6-8-9 | (1, 0) → 1 | yes |
| P4 | 1-2-6-8-9 | — | **no**: `i == 10` is tested twice, so it cannot be true then false |

So $V(G) = 4$ but only 3 paths are feasible, and `return i + i` is **dead code**, making 100% statement coverage impossible; both are findings for code review (S54). Risk guidance: V(G) 1–10 simple; 11–20 moderate; 21–50 complex, high risk; > 50 untestable (S54).

### 5.2 Coverage criteria

| Criterion | Requirement | Measure |
| --- | --- | --- |
| **Statement** | every statement executed at least once | executed statements ÷ all statements |
| **Branch (decision)** | every decision takes both TRUE and FALSE | outcomes taken ÷ all outcomes |
| **Condition** | every atomic condition evaluates to TRUE and FALSE | condition outcomes ÷ (2 × conditions) |
| **Condition / decision** | both condition and branch coverage | — |
| **MC/DC** | each condition is shown to **independently** change the decision | typically n + 1 tests for n conditions |
| **Path** | every path from entry to exit | infinite with loops; use basis paths, V(G) |

Subsumption, from stronger to weaker: path → MC/DC → condition/decision → branch → statement; condition coverage alone does **not** imply branch coverage (S55).

Example (S56): `if (a > 0 && b > 0) { x = 1; }` with A = (a > 0), B = (b > 0):

| Criterion | Minimal tests (a, b) | A, B → decision |
| --- | --- | --- |
| Statement | (1, 1) | T,T → T |
| Branch | (1, 1), (0, 1) | T,T → T; F,T → F |
| Condition | (1, 0), (0, 1) | T,F → F; F,T → F — **no TRUE branch!** |
| Condition / decision | (1, 1), (0, 0) | T,T → T; F,F → F |
| MC/DC | (1, 1), (0, 1), (1, 0) | A flips the result (rows 1 vs 2); B flips it (rows 1 vs 3) |

MC/DC needs $n + 1$ tests instead of $2^n$ (S56).

### 5.3 Coverage by hand (S57–S58)

```python
def grade(score):
    if score < 0 or score > 100:   # [1] decision D1
        return "invalid"           # [2]
    if score >= 80:                # [3] decision D3
        return "A"                 # [4]
    elif score >= 50:              # [5] decision D5
        return "Pass"              # [6]
    else:
        return "Fail"              # [7]
```

With the existing tests `grade(90)` and `grade(60)`:

| Test | Statements | D1 | D3 | D5 |
| --- | --- | --- | --- | --- |
| grade(90) | 1, 3, 4 | F | T | — |
| grade(60) | 1, 3, 5, 6 | F | F | T |

- **Statement coverage**: 5 of 7 = **71%** (S58).
- **Branch coverage**: outcomes D1-F, D3-T, D3-F, D5-T = **4 of 6 ≈ 67%**.
- Adding `grade(-5)` (D1-T, statement 2) and `grade(30)` (D5-F, statement 7) gives **100%** statement and branch coverage (S58).
- **Condition coverage** for line [1]: −5 (T, F), 150 (F, T), 90 (F, F) (S58).
- $V(G)$ = 3 decisions + 1 = **4** (S58).

> [!note] Supplementary — S58 branch-coverage discrepancy
> S58 prints "50% branch coverage (3 of 6 outcomes)" for the original two tests, but its own table shows four outcomes taken (D1 false, D3 true, D3 false, D5 true), i.e. 4/6 ≈ 66.7%. The statement figure (71%) and the final 100% are correct.

**Loops** (S59): for a binary search flow graph, $V(G) = 16 - 14 + 2 = 4$ independent paths, but with a loop the number of paths is unbounded; test the basis paths, then apply **loop testing**: 0, 1, 2, typical and maximum iterations.

**Black-box vs white-box: use both** (S60): black-box finds missing or wrong features but is blind to unspecified code and dead code; white-box finds untested logic and dead code but cannot find **missing requirements** (you cannot cover code that was never written). Process: design from the specification → run and measure coverage → fill the gaps with white-box tests and remove dead code (S60).

> [!question]- Check yourself — white-box
> - A function has 4 `if` statements and no loops. What is V(G)? *4 + 1 = 5 (S54).*
> - Why can condition coverage miss a branch? *In S56, (1, 0) and (0, 1) make each condition true and false, but the decision is never true (S56).*
> - MC/DC for `A && B && C`: how many tests are typically needed? *n + 1 = 4 (S55–S56).*
> - Can 100% branch coverage prove a function correct? *No; coverage shows what was executed, not whether the results were checked (S51, S71).*

## 6. Unit testing in practice

**The four-phase test** (Meszaros) (S63): **setup** (create the fixture: objects, data, test doubles) → **exercise** (call the unit) → **verify** (assert on the result or interactions) → **teardown** (release resources, restore state). The **xUnit** family: JUnit 5 and TestNG (Java), pytest and unittest (Python), Jest/Vitest/Mocha (JavaScript), xUnit.net/NUnit/MSTest (.NET), GoogleTest/Catch2 (C++), with companions for mocking, coverage and mutation testing (S63).

**pytest essentials** (S64): `@pytest.fixture` for reusable set-up (scopes function, module, session); `@pytest.mark.parametrize` for one test with many data rows; `pytest --cov=… --cov-branch` for branch coverage; `pytest -m smoke` to run a tagged subset. **JUnit 5 essentials** (S65): `@Test`, `@BeforeEach`/`@AfterEach`, `@BeforeAll`/`@AfterAll`, `@ParameterizedTest` with `@CsvSource`, `@Tag`, `@Disabled`.

**Test-driven development (TDD)** (S66): **red** (write a failing test) → **green** (write just enough code to pass) → **refactor** (clean up while tests stay green). Growing a shopping cart: `test_empty_cart_total_is_zero` → `return 0`; `test_one_item_total` → sum of price × qty; `test_discount_over_1m` → 10% off from 1,000,000 VND; then refactor into `apply_discount()`. Benefits: testable design, a free regression suite, small safe steps; pitfalls: skipping refactoring, testing implementation details, giant steps (S66).

**Behaviour-driven development (BDD)** (S67) writes acceptance scenarios in **Gherkin**, **Given–When–Then**, readable by business, developers and testers:

```gherkin
Feature: Shopping cart discount
  Scenario: Orders of 1,000,000 VND or more get 10% off
    Given an empty shopping cart
    When I add 2 keyboards at 600000 VND each
    Then the total should be 1080000 VND
```

| | TDD | BDD |
| --- | --- | --- |
| Audience | developers | business + developers + testers |
| Level | unit | acceptance / feature |
| Language | code | Gherkin |
| Question | is the code right? | is it the right behaviour? |
| Tools | xUnit | Cucumber, behave |

Lab 1 (S68–S69) applies EP and BVA to a `shipping_fee` function with pytest or JUnit and measures branch coverage; it is lab work and not solved here.

## 7. Is the test suite good enough?

**Coverage is necessary, not sufficient** (S71): a test that calls `grade(90)`, `grade(60)`, `grade(-5)`, `grade(30)` **without assertions** reaches 100% branch coverage and can never fail. Coverage tells you what was **executed**, not what was **checked**. Adequacy criteria from weakest to strongest: requirements coverage → code coverage → **mutation score** (S71).

**Mutation testing** (S72): create **mutants** of the program P with small changes (mutation operators: relational `<` → `<=`, arithmetic `+` → `−`, logical `and` → `or`, constant `0` → `1`, return value, statement deletion); run the suite on each. A mutant is **killed** if a test fails, **survives** if all pass, and is **equivalent** if it behaves exactly like P.

$$
\text{Mutation score} = \frac{\text{killed}}{\text{total} - \text{equivalent}}
$$

Higher means stronger tests (S72).

Worked example (S73), with the four `grade` tests (100% branch coverage, with assertions):

| Mutant | Change | Result | Test that kills it |
| --- | --- | --- | --- |
| M1 | `score < 0` → `score <= 0` | survived | `grade(0)` should be "Fail" |
| M2 | `score >= 80` → `score > 80` | survived | `grade(80)` should be "A" |
| M3 | `score >= 50` → `score >= 51` | survived | `grade(50)` should be "Pass" |
| M4 | `return "A"` → `return ""` | killed | by `grade(90)` |
| M5 | `or` → `and` (line 1) | killed | by `grade(-5)` |

Mutation score **40%** with 100% branch coverage; **100%** after adding the boundary tests 0, 50 and 80. Tools: mutmut (Python), PIT (Java), Stryker (JS/TS, C#) (S73).

> [!example]- Supplementary — the S73 mutation score, computed (Python)
> ```python
> def grade(score):
>     if score < 0 or score > 100:
>         return "invalid"
>     if score >= 80:
>         return "A"
>     elif score >= 50:
>         return "Pass"
>     else:
>         return "Fail"
>
> # Five mutants from S73, each one small change to grade()
> def m1(s): return "invalid" if s <= 0 or s > 100 else ("A" if s >= 80 else "Pass" if s >= 50 else "Fail")
> def m2(s): return "invalid" if s < 0 or s > 100 else ("A" if s > 80 else "Pass" if s >= 50 else "Fail")
> def m3(s): return "invalid" if s < 0 or s > 100 else ("A" if s >= 80 else "Pass" if s >= 51 else "Fail")
> def m4(s): return "invalid" if s < 0 or s > 100 else ("" if s >= 80 else "Pass" if s >= 50 else "Fail")
> def m5(s): return "invalid" if s < 0 and s > 100 else ("A" if s >= 80 else "Pass" if s >= 50 else "Fail")
> mutants = {"M1": m1, "M2": m2, "M3": m3, "M4": m4, "M5": m5}
>
> def score(tests):
>     killed = [n for n, m in mutants.items() if any(m(x) != grade(x) for x in tests)]
>     return f"killed {killed}, score {len(killed)}/{len(mutants)}"
>
> print(score([90, 60, -5, 30]))
> print(score([90, 60, -5, 30, 0, 50, 80]))
> # killed ['M4', 'M5'], score 2/5
> # killed ['M1', 'M2', 'M3', 'M4', 'M5'], score 5/5
> ```
>
> The surviving mutants M1–M3 all change a boundary: exactly the defects BVA (§4.2) is designed to catch.

**Flaky tests** pass and fail on the same code; Google (2016) reported about 16% of its tests showed some flakiness (S74). Causes and fixes: async waits and timing (`sleep(2)` → wait for a condition), order dependency (independent set-up; run in random order), time and randomness (freeze time; fixed seeds), network and external services (stubs, fakes, contract tests), concurrency (isolate resources), environment leaks (containers; clean up) (S74).

**Test smells** (S75): assertion roulette (many unexplained assertions), eager test (one test checks many behaviours), mystery guest (hidden external file or DB row), sleepy test (`sleep` to wait), conditional test logic (`if`/`for`/`try` in a test), magic numbers, empty or redundant tests.

> [!question]- Check yourself — adequacy
> - A suite has 100% branch coverage. Why can its mutation score still be low? *Branches can be executed without the results being checked, or without testing boundaries; mutants that change boundaries survive (S71, S73).*
> - What is an equivalent mutant, and why is it excluded from the denominator? *A mutant that behaves exactly like the original; no test can kill it (S72).*

## 8. Non-functional testing

**Performance testing** (S77): **load** (expected peak: are targets met?), **stress** (beyond capacity: where does it break, does it recover?), **spike** (sudden bursts, e.g. a flash sale), **soak / endurance** (normal load for hours: memory leaks, exhaustion), **scalability** (do more servers add capacity?). Metrics: response time p50/p95/p99, throughput (requests/s), error rate, concurrent users, CPU/memory/DB connections. Tools (S78): **JMeter** (Java, GUI, many protocols), **k6** (JavaScript, CLI, thresholds such as `p(95)<500` as pass/fail gates in CI), **Locust** (Python).

**Security testing** finds vulnerabilities before attackers do, always **with authorisation** (S79). The **OWASP Top 10:2025** (S79): A01 broken access control; A02 security misconfiguration; A03 software supply chain failures (new); A04 cryptographic failures; A05 injection; A06 insecure design; A07 authentication failures; A08 software or data integrity failures; A09 security logging and alerting failures; A10 mishandling of exceptional conditions (new). Use the OWASP testing guide (WSTG) and ASVS for systematic test cases; LLM features have their own OWASP list (S79).

| | SAST (static) | DAST (dynamic) | SCA (dependencies) |
| --- | --- | --- | --- |
| Analyses | source or byte code, not running | the running app, from outside | third-party libraries and versions |
| View | white-box | black-box | bill of materials (SBOM) |
| When | IDE, every commit | test / staging | every build, continuously |
| Strengths | early; exact file and line | real exploitable issues | known CVEs, licence issues |
| Weaknesses | false positives; no runtime context | late; no code location | only known vulnerabilities |
| Tools | SonarQube, Semgrep, CodeQL | ZAP, Burp Suite | Dependabot, OWASP Dependency-Check, Snyk |

(S80)

**Accessibility testing (WCAG 2.2)** (S81): four principles: **perceivable** (text alternatives, captions, contrast ≥ 4.5 : 1 for normal text at AA), **operable** (everything works with a keyboard, visible focus, no keyboard traps, enough time), **understandable** (clear labels and errors, predictable navigation, page language set), **robust** (valid semantic HTML and ARIA). Manual checks: keyboard-only navigation, a screen reader (NVDA, VoiceOver), 200% zoom; automated: axe-core, Lighthouse, WAVE (S81).

**Usability testing** (S82): plan realistic tasks → recruit about **5 users** → observe (think-aloud; do not help) → measure (task success rate, time on task, error rate, **SUS** score 0–100 where about 68 is average) → fix and retest in small rounds. Methods: moderated think-aloud, unmoderated remote tests, A/B testing, heuristic evaluation (Nielsen's 10 heuristics).

## 9. AI for software testing

AI fits every testing activity (S84): spotting ambiguous requirements, generating test cases and edge cases, generating test code and data, self-healing locators and autonomous exploration, AI oracles and failure triage, repairing broken tests and detecting flaky ones. The common pattern: **AI proposes; humans and tools (compiler, test runner, coverage, mutation) verify** (S84).

Test generation (S85): before LLMs, random (Randoop), search-based (EvoSuite), reinforcement learning (Diffblue Cover) and model-based generation; with LLMs, tests from requirements, from code (Copilot, Qodo, Claude Code, Cursor), from API specifications, and edge-case brainstorming. A **verified pipeline** (S86): context → prompt → LLM → does it build and run? → filter (passes reliably over N reruns? adds coverage? kills mutants?) → human review of expected values → commit. Meta's TestGen-LLM (FSE 2024): 75% of generated tests built correctly, 57% passed reliably, 25% increased coverage, and 73% of its recommendations were accepted by engineers; "the automatic filters, not the model, give the guarantees" (S86).

Other uses (S87–S90): self-healing locators, natural-language authoring, visual AI, test impact analysis, failure triage; **autonomous testing agents** (e.g. Playwright Test Agents: planner, generator, healer) that observe, plan, act and check in a loop; **AI-based oracles** (LLM-as-judge, learned oracles, assertion generation, metamorphic and differential testing, with the caveat that they are non-deterministic); vision-based and accessibility-tree-based GUI testing.

**Limitations** (S91): hallucination (non-existent APIs, made-up fixtures), **locking in bugs** (tests derived from the code assert current behaviour, bugs included), weak assertions (high coverage but low mutation score, e.g. `assert result is not None`). Good practice: run the tests, check expected values against the **specification**, measure mutation score, keep a human reviewer, pin model and prompt versions, never paste secrets or personal data (S91–S92).

## 10. Test automation

Automation reduces the time and cost of repeated testing, enables tests that cannot be done manually, and gives the fast feedback DevOps needs (S93). **Automate**: regression and smoke suites; stable, high-risk, frequently used flows; data-driven checks; API tests. **Keep manual**: exploratory testing, usability and look-and-feel, one-off checks, features whose UI changes every sprint (S93).

The **test automation pyramid** (S94): many fast, cheap **unit** tests at the bottom; fewer **integration / API** tests in the middle; few slow, brittle **UI / end-to-end** tests at the top. The anti-pattern is the **ice-cream cone** (mostly manual and UI tests, few unit tests: slow feedback, fragile); fix it by pushing checks down the pyramid.

UI tools (S95): **Cypress** (JS/TS, runs in the browser, fast feedback and time-travel debugging), **Katalon Studio** (low-code IDE on Selenium and Appium, good for mixed-skill QA teams), **Selenium WebDriver** (any language, huge ecosystem), **Playwright** (Microsoft; auto-wait, parallel runs, test agents). Lab 2 (S96–S98) automates login, cart and checkout tests on a demo shop with Cypress or Katalon; it is lab work and not solved here.

## 11. Test management

A **test plan** (IEEE 829, now ISO/IEC/IEEE 29119-3; in Agile often a lightweight living page) answers: scope and objectives, test items and features, approach (levels, types, techniques, automation), **entry and exit criteria**, environment and tools, roles and responsibilities, schedule, risks (S100).

A **requirements traceability matrix (RTM)** maps each requirement to its test cases and status (S101): **forward** traceability (every requirement is tested), **backward** (every test has a purpose), **impact analysis** (which tests change when a requirement changes) and a coverage report.

**Defect lifecycle** (S102): New → Assigned → Open → Fixed → Retest → Verified → Closed; Retest can send it back as **Reopened**; triage can mark it **Rejected** (not a bug, duplicate, cannot reproduce) or **Deferred** (real, but postponed). Testers create, retest, verify or reopen, and close; the lead assigns, rejects or defers; developers open and fix.

A good **bug report** (S103): ID and title, environment, severity and priority, reproducible steps, expected vs actual result, attachments; one defect per report; facts, not blame. **Severity ≠ priority**:

| | High priority (fix now) | Low priority (schedule) |
| --- | --- | --- |
| **High severity** | the payment page crashes for all users | a crash in a rarely used legacy report |
| **Low severity** | the company name is misspelt on the home page | a typo in a settings tooltip |

**Risk-based testing** (S104): risk = likelihood of failure × impact; high-risk features (e.g. payment) are tested first, with several techniques, high coverage, independent review and automated regression; medium risk gets systematic black-box tests; low risk gets smoke or exploratory sessions. Reassess every iteration.

**Entry criteria** (S105): environment and data ready, build passes the smoke test, requirements baselined and reviewed. **Exit criteria** (example): all P1/P2 tests executed, pass rate ≥ 95%, no open critical or major defects, branch coverage ≥ 80% on core modules, remaining risks accepted. **Metrics** (S105):

| Metric | Formula | Tells you |
| --- | --- | --- |
| Execution progress | executed ÷ planned tests | are we on schedule? |
| Pass rate | passed ÷ executed | current build quality |
| Defect density | defects ÷ KLOC (or function points) | which modules are weakest? |
| Defect removal efficiency (DRE) | found before release ÷ (before + after) | how effective is our testing? |
| Defect leakage | found in production ÷ total found | what escaped to users? |
| Requirements coverage | requirements with a passing test ÷ all | what is still unverified? |

> [!question]- Check yourself — management
> - 90 defects were found before release and 10 after. What is the DRE, and the defect leakage? *90 / (90 + 10) = 90%; 10 / 100 = 10% (S105).*
> - A typo in the company name on the home page: severity and priority? *Low severity, high priority (S103).*
> - What does backward traceability guarantee? *Every test case traces to a requirement, i.e. has a purpose (S101).*

## Exam focus

> [!tip] What an exam is likely to ask
> - **Error vs fault vs failure** with an example; validation vs defect testing; the **seven principles**; why exhaustive testing is impossible (S5–S9).
> - **The V-model** pairings; shift left vs shift right (S11–S13).
> - **Test levels** table; **stubs vs drivers**; big-bang, top-down, bottom-up integration; acceptance test types; **regression vs smoke vs sanity**; classify a described test (S15–S24).
> - **Test case anatomy**, test oracles, scenario vs test case (S27–S31).
> - **Equivalence partitioning and BVA**: derive partitions and boundary values for a specification (S38–S40).
> - **Decision tables** (rules, don't care) and **cause–effect graphs**; **state transition** coverage; **pairwise** counts (S43–S46).
> - **CFG and V(G)**: draw a CFG for small code, compute V(G) two ways, find infeasible paths and dead code (S52–S54).
> - **Coverage**: statement, branch, condition, MC/DC; compute coverage for given tests; minimal test sets (S55–S58).
> - **Black-box vs white-box** strengths and blind spots (S60).
> - **Four-phase test**, TDD cycle, BDD Given–When–Then, TDD vs BDD (S63–S67).
> - **Mutation testing**: killed, survived, equivalent, mutation score; why coverage is not sufficient (S71–S73).
> - **Flaky tests and smells**; performance test types; OWASP Top 10; **SAST vs DAST vs SCA**; WCAG principles; usability metrics (S74–S82).
> - **AI-generated tests**: risks and the verified pipeline (S86, S91).
> - **Test pyramid**; RTM; defect lifecycle; **severity vs priority**; risk-based testing; entry/exit criteria; **DRE and other metrics** (S94–S105).

## Common misconceptions and important distinctions

- **A successful defect test is one that fails** (S7).
- **Error, fault and failure are different things**, and a fault may never cause a failure (S5).
- **Stub ≠ driver**: a stub replaces a called component, a driver calls the component under test (S18).
- **Smoke ≠ sanity ≠ regression**: build stable? fix works? nothing else broke? (S23).
- **Condition coverage does not imply branch coverage** (S56).
- **V(G) counts basis paths, not feasible paths**; some may be infeasible (S54).
- **Coverage shows what ran, not what was checked**; use mutation testing to judge test strength (S71–S73).
- **Severity ≠ priority** (S103).
- **AI-generated tests derived from the code can lock in bugs**; derive expected values from the specification (S91).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| Foundations | error → fault → failure; seven principles; exhaustive testing impossible | S4–S9 |
| Life cycle | V-model; shift left / right; quality gates | S10–S13 |
| Levels | unit, integration (stubs, drivers), system, release, acceptance | S15–S21 |
| Types | functional vs non-functional; regression, smoke, sanity | S22–S23 |
| Test cases | anatomy, oracles, data, suites, prioritisation | S27–S35 |
| Black-box | EP, BVA, decision tables, cause–effect, state transitions, pairwise, use cases, experience | S37–S48 |
| White-box | CFG, V(G) = E − N + 2, statement < branch < MC/DC coverage | S51–S60 |
| Unit testing | four-phase test, xUnit, TDD (red–green–refactor), BDD (Given–When–Then) | S63–S67 |
| Adequacy | mutation score; flaky tests; smells | S71–S75 |
| Non-functional | performance, security (OWASP, SAST/DAST/SCA), accessibility, usability | S77–S82 |
| AI | AI proposes, tools and humans verify | S84–S92 |
| Automation | pyramid, not ice-cream cone | S93–S95 |
| Management | plan, RTM, defect lifecycle, severity vs priority, risk, metrics | S100–S105 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **error / fault / failure** | human mistake / flaw in the product / wrong behaviour at runtime |
| **test case** | preconditions, inputs, steps and expected result for one condition |
| **test oracle** | the source of the expected result |
| **unit / integration / system / acceptance testing** | the four test levels, from one component to the business context |
| **stub / driver** | fake called component / fake caller |
| **regression / smoke / sanity testing** | nothing broke / build is testable / the fix works |
| **equivalence partitioning** | grouping inputs that the program treats the same way |
| **boundary value analysis** | testing at and next to partition edges |
| **decision table** | conditions × rules → actions |
| **control flow graph** | nodes and edges showing possible execution order |
| **cyclomatic complexity V(G)** | number of independent paths: E − N + 2 |
| **statement / branch / MC/DC coverage** | statements run / decision outcomes taken / each condition shown to matter |
| **TDD / BDD** | test-first coding / behaviour scenarios in Given–When–Then |
| **mutation score** | share of non-equivalent mutants the tests kill |
| **flaky test** | a test that passes and fails on the same code |
| **SAST / DAST / SCA** | static code scan / testing the running app / dependency scan |
| **RTM** | requirements traceability matrix |
| **DRE** | defect removal efficiency: found before release ÷ all found |

## Review questions

1. Define error, fault and failure, and explain why a fault may not cause a failure.
2. List the seven testing principles.
3. Compare top-down and bottom-up integration; define stub and driver.
4. Distinguish regression, smoke and sanity testing.
5. A field accepts integers 1–100. Give the partitions and 2-value boundary values.
6. Build the decision table for: "free shipping if the order is ≥ 500,000 VND or the customer is a member; members with orders ≥ 500,000 VND also get a gift".
7. For the code on S53, compute V(G) two ways and explain why only three basis paths are feasible.
8. For `if (a > 0 && b > 0)`, give minimal test sets for branch, condition and MC/DC coverage.
9. Why is 100% branch coverage not enough? Explain mutation score with the `grade()` example.
10. Compare SAST, DAST and SCA, and explain severity vs priority with an example.

> [!question]- Short answers
> 1. Error: human mistake; fault: flaw in a work product; failure: wrong runtime behaviour. The faulty code must run with the triggering input (S5).
> 2. Testing shows presence of defects; exhaustive testing is impossible; early testing saves money; defects cluster; tests wear out (pesticide paradox); testing is context dependent; absence-of-defects fallacy (S8).
> 3. Top-down: skeleton first, needs stubs, validates architecture early; bottom-up: infrastructure first, needs drivers, no system view until the end. Stub = replaces a called component; driver = calls the component under test (S18–S19).
> 4. Regression: did anything that worked break? (broad, deep); smoke: is the build testable? (broad, shallow); sanity: does this fix work? (narrow) (S23).
> 5. Partitions < 1, 1–100, > 100; boundary values 0, 1, 100, 101 (S38–S40).
> 6. Conditions C1 order ≥ 500,000, C2 member. Rules: (Y, Y) free shipping + gift; (Y, N) free shipping; (N, Y) free shipping; (N, N) no free shipping, no gift. Four rules, four tests (S43).
> 7. V(G) = 11 − 9 + 2 = 4 = 3 + 1; the path 1-2-6-8-9 needs `i == 10` true then false, which is impossible (S53–S54).
> 8. Branch: (1, 1), (0, 1); condition: (1, 0), (0, 1); MC/DC: (1, 1), (0, 1), (1, 0) (S56).
> 9. Coverage shows execution, not checking; the four `grade` tests reach 100% branch coverage but kill only 2 of 5 mutants (40%); adding 0, 50, 80 kills all (S71–S73).
> 10. SAST: code, early, false positives; DAST: running app, real issues, late; SCA: known vulnerable libraries (S80). Severity = impact, priority = urgency: a home-page typo in the company name is low severity, high priority (S103).

## References

- Lecture slides: `Software Testing (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 8.
- ISTQB, *Certified Tester Foundation Level Syllabus*, v4.0.
- P. Ammann and J. Offutt, *Introduction to Software Testing*, 2nd ed., Cambridge University Press, 2016; G. Myers, C. Sandler, T. Badgett, *The Art of Software Testing*, 3rd ed. (cited on S108).
- N. Alshahwan et al., "Automated Unit Test Improvement using Large Language Models at Meta", FSE 2024 (cited on S86).
- OWASP Top 10:2025, owasp.org/Top10.

[[Library/software-engineering/verification-and-validation|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/agile-methods|Next lecture]]
