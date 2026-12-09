---
title: "Lecture 9 — Software Testing"
note_id: cs300-lecture-9
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "9"
order: 9
sources:
  - "LN09 - Software Testing.pdf (slides 1–109)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN09 - Software Testing.pdf` (S1–S109); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-8-Verification-and-Validation|Previous lecture]]

## Overview

This deck covers foundations, levels/types, test-case specification, black-box and white-box design, unit testing, test adequacy, non-functional testing, AI assistance, automation and management (S1–S109). It builds on requirements, UML and V&V. The filename is LN09 although the final slide's footer says Lecture 10; this note follows the supplied deck filename.

**Learning objectives:** derive tests from a specification; compute and interpret coverage; choose meaningful oracles; evaluate test quality; connect automation and management to risk. Assigned lab/project solutions and exam content are excluded.

## 1. Foundations and the testing lifecycle

An **error** is a human mistake, a **fault/defect** is a flaw in an artifact, and a **failure** is observed deviation at runtime. A fault causes failure only when triggering conditions occur; environmental problems can also cause failures (S5). Verification checks specification conformance; validation checks real needs (S6).

Validation-oriented tests exercise expected use; defect-oriented tests deliberately seek incorrect behavior (S7). The seven principles are: tests reveal defects rather than prove absence; exhaustive testing is impractical; early testing saves effort; defects cluster; tests wear out; testing depends on context; a defect-free product can still fail user needs (S8).

S9's two 32-bit inputs give $2^{64}$ combinations, about 585 years at a billion tests per second. Therefore select tests using risk and systematic techniques rather than promising exhaustiveness. S4's cost multipliers and historical economic estimates illustrate motivation, not a measured budget for this project.

Test-process groups are planning, monitoring/control, analysis, design, implementation, execution and completion. Analysis identifies **what** to test; design specifies **how**; implementation prepares data, scripts and environment (S10). The V-model links requirements to acceptance tests, system design to system tests, architecture to integration tests and module design to unit tests (S11).

**Shift left** brings reviews, static checks and unit/API tests earlier. **Shift right** learns from monitoring, canaries and controlled production experiments. Agile testing is a whole-team responsibility inside each iteration; CI/staging/production quality gates provide different evidence (S12–S13).

## 2. Levels, types and integration

| Level | Test object/basis | Typical focus (S15–S21) |
| --- | --- | --- |
| Unit/component | Functions/classes against detailed design/code | Local logic, states, calculations |
| Integration | Interfaces and interacting components | Format, parameter, protocol and timing faults |
| System | Integrated system against requirements/use cases | End-to-end and emergent behavior |
| Acceptance | Business context and user needs | Suitability for real workflows |

A test **level** describes scope; a test **type** describes its objective. Functional tests check behavior; non-functional tests check performance, security, usability, reliability and related attributes (S22).

Interface tests target misuse, misunderstood assumptions and timing across parameter, shared-memory, procedural and message-passing interfaces (S17). **Big-bang** integration delays fault localization. **Top-down** validates a skeleton early but needs stubs; **bottom-up** validates low-level utilities with drivers but delays the system view. A stub replaces a callee; a driver calls the component under test. Incremental integration reruns earlier tests as regression (S18–S19).

System/release testing provides supplier confidence; acceptance testing provides customer/user evidence. UAT, operational acceptance, contractual/regulatory checks and alpha/beta testing answer different questions (S20–S21).

**Regression** asks whether change broke existing behavior; **confirmation/re-testing** checks a specific fix. **Smoke** is broad/shallow build readiness; **sanity** is a focused check around a change (S23). Terms describe purpose, not mutually exclusive test suites.

## 3. Specify a test and its oracle

A scenario is a high-level user goal; a test case supplies concrete preconditions, data, steps, expected result and postconditions. Record ID, requirement trace, priority, environment, actual result/status and evidence. Derive the expected result **before** execution (S27–S31).

An **oracle** determines correctness: specification, trusted reference, invariant/property, implicit failure signal, expert judgment or metamorphic relation. For search/ML outputs, exact expected answers may be difficult to establish (S29).

> [!note] Supplementary — exceptions require an oracle too
> An unexpected crash is suspicious, but a deliberately specified exception for invalid input can be correct behavior. A test should assert the intended exception rather than treat every exception as a product failure. A reference implementation or AI judgment may itself be wrong.

Prepare valid, invalid, boundary, empty/null, Unicode, volume and realistic-but-anonymized data. Reset state and keep tests independent. Organize suites by level, feature or purpose; prioritize critical requirements, risk, added coverage, failure history and changed code (S30–S33). Main/alternative/exception use-case flows and sequence messages supply scenarios and inputs/outputs (S34–S35).

## 4. Black-box test design

Black-box tests derive from specifications rather than source structure (S37–S48).

- **Equivalence partitioning (EP):** group inputs expected to behave alike; sample valid and invalid partitions. Test invalid partitions separately to reduce fault masking. The score example partitions below 0, 0–49, 50–79, 80–100 and above 100 (S38). The input-count example separates fewer than 4, 4–10 and more than 10 inputs; each value also has a range partition (S39).
- **Boundary Value Analysis (BVA):** use ordered partition edges. For inclusive 18–60, two-value tests are 17, 18, 60, 61; three-value BVA adds 19 and 59. This exposes `>` versus `>=` mistakes (S40).
- **Binary-search example:** S41–S42 partitions found/not found, valid/invalid preconditions and single/even/odd sizes. Cases exercise first, last, middle, below/above middle and absent values. Positions in that table are **one-based**; an absent position is unspecified.
- **Decision tables:** columns represent condition/action rules. Three binary conditions give $2^3=8$ combinations; “don't care” entries merge equivalent rules. S43's under-age rule collapses four combinations, giving five rules.
- **Cause–effect graphing:** encode Boolean input predicates and outputs, then derive test cases. S44 accepts first character A or D with a digit second character; its effects include file update and independent X12/X13 messages.
- **State transitions:** test state/event pairs, transitions, invalid events and longer sequences. S45's four PIN scenarios cover all seven valid transitions, but do not cover every invalid event.
- **Pairwise:** cover every pair of parameter values without covering every full combination. S46's browser/OS/language example uses nine rows instead of 18 combinations. This does not cover all higher-order interactions.
- **Use-case/scenario testing:** follow successful and exceptional business flows. Experience-based error guessing, exploratory charters and checklists complement systematic techniques (S47–S48).

> [!note] Supplementary — make preconditions explicit
> Binary search needs an ordered sequence in addition to the source's stated nonempty range. If empty/unsorted inputs violate the contract, agree whether callers are responsible or the implementation must reject them. Do not invent an expected outcome for an unspecified case.

## 5. White-box design and coverage

A Control Flow Graph (CFG) has basic-block/statement nodes, possible control-flow edges and decision nodes. White-box tests target code paths, statements and decisions (S51–S53).

For one connected CFG with a single entry/exit, cyclomatic complexity is:

$$
V(G)=E-N+2.
$$

For binary decision nodes, $V(G)=P+1$. S53–S54 counts 11 edges and 9 nodes, giving 4. Its repeated `i == 10` predicate makes some graph paths infeasible: only three complete paths can actually occur. Unreachable code prevents full statement coverage if that code remains in the denominator. Loops create many paths; basis-path coverage is not all-path coverage (S59).

| Criterion | Obligation (S55–S56) |
| --- | --- |
| Statement | Execute every counted statement |
| Branch/decision | Take each decision outcome |
| Condition | Each atomic condition has true and false outcomes |
| Condition/decision | Both condition and branch obligations |
| MC/DC | Show each condition independently changing the decision |
| Path | Exercise complete control-flow paths under the selected scope |

For $A\land B$, MC/DC witnesses are `(T,T)`, `(F,T)`, `(T,F)`: flip A with B fixed true, then B with A fixed true. Logical condition coverage alone can miss a decision outcome (S56).

> [!note] Supplementary — logical tables versus short-circuit execution
> In `A and B`, B is not evaluated when A is false. A truth assignment written on paper is not necessarily an observed condition outcome. Tool-specific coverage must account for this. Also initialize `x` in the S56 sketch before treating it as a runnable program; the false branch otherwise leaves its value undefined.

S57–S58's `grade` example has seven numbered statements and three binary decisions. S58 reports five of seven statements and three of six branch outcomes for inputs 90 and 60. Adding −5 and 30 covers all seven statements and six outcomes. To test both invalid-range conditions, also include an above-range input; branch coverage alone does not require that.

> [!note] Supplementary — S58 branch-coverage discrepancy
> Running the code gives **four**, not three, distinct branch outcomes for 90 and 60: D1=false, D3=true, D3=false and D5=true. Therefore initial branch coverage is $4/6 \approx 66.7\%$, whereas S58 prints 50%. Statement coverage remains $5/7 \approx 71.4\%$. The executable check below follows observed outcomes rather than repeating the slide's arithmetic.

> [!note] Supplementary — executable checks of the slide arithmetic
> This recomputes S9, S46, S53–S58 and the five-mutant score of S73. The synthetic score function is the lecture's teaching example, not a student's grade record. Instrumentation follows the slide's numbered-statement convention.
>
> ```python
> from itertools import combinations
>
> # Recompute the lecture's exhaustive-input and pairwise examples.
> seconds_per_year = 365.25 * 24 * 60 * 60
> print("Exhaustive years:", round(2**64 / 10**9 / seconds_per_year))
> rows = [
>     ("Chrome", "Windows", "EN"), ("Chrome", "macOS", "VI"),
>     ("Chrome", "Linux", "EN"), ("Firefox", "Windows", "VI"),
>     ("Firefox", "macOS", "EN"), ("Firefox", "Linux", "VI"),
>     ("Edge", "Windows", "EN"), ("Edge", "macOS", "VI"),
>     ("Edge", "Linux", "EN"),
> ]
> pairs = {(i, row[i], j, row[j]) for row in rows
>          for i, j in combinations(range(3), 2)}
> assert len(pairs) == 3*3 + 3*2 + 3*2
> print("All combinations, pairwise rows, value pairs:", 3*3*2, len(rows), len(pairs))
>
> # Mark exactly the seven statement labels and three decisions of S57.
> def grade(score, statements, branches):
>     statements.add(1)
>     invalid = score < 0 or score > 100
>     branches.add((1, invalid))
>     if invalid:
>         statements.add(2)
>         return "invalid"
>     statements.add(3)
>     high = score >= 80
>     branches.add((3, high))
>     if high:
>         statements.add(4)
>         return "A"
>     statements.add(5)
>     passed = score >= 50
>     branches.add((5, passed))
>     if passed:
>         statements.add(6)
>         return "Pass"
>     statements.add(7)
>     return "Fail"
>
> for cases in [(90, 60), (90, 60, -5, 30)]:
>     statements, branches = set(), set()
>     expected = {90: "A", 60: "Pass", -5: "invalid", 30: "Fail"}
>     for score in cases:
>         assert grade(score, statements, branches) == expected[score]
>     print(f"Coverage: {len(statements)}/7 statements, {len(branches)}/6 branches")
> # Execute the five mutants described on S73 against specification oracles.
> def result_for(score, mutant="original"):
>     lower = score <= 0 if mutant == "M1" else score < 0
>     invalid = (lower and score > 100) if mutant == "M5" else (lower or score > 100)
>     if invalid:
>         return "invalid"
>     high = score > 80 if mutant == "M2" else score >= 80
>     if high:
>         return "" if mutant == "M4" else "A"
>     threshold = 51 if mutant == "M3" else 50
>     return "Pass" if score >= threshold else "Fail"
>
> mutants = ["M1", "M2", "M3", "M4", "M5"]
> base = [(90, "A"), (60, "Pass"), (-5, "invalid"), (30, "Fail")]
> killed = {m for m in mutants if any(result_for(x, m) != y for x, y in base)}
> assert killed == {"M4", "M5"}
> strong = base + [(0, "Fail"), (50, "Pass"), (80, "A")]
> assert all(any(result_for(x, m) != y for x, y in strong) for m in mutants)
> print("CFG:", 11 - 9 + 2, "Mutation score:", f"{len(killed)/len(mutants):.0%}")
> print("MC/DC:", [(a, b, a and b) for a, b in [(True, True), (False, True), (True, False)]])
> # Exhaustive years: 585
> # All combinations, pairwise rows, value pairs: 18 9 21
> # Coverage: 5/7 statements, 4/6 branches
> # Coverage: 7/7 statements, 6/6 branches
> # CFG: 4 Mutation score: 40%
> # MC/DC: [(True, True, True), (False, True, False), (True, False, False)]
> ```

## 6. Unit tests, TDD and BDD

The four-phase xUnit pattern is **setup → exercise → verify → teardown**. A good unit test is fast, isolated, repeatable, automated and self-checking (S16, S63).

S64 uses pytest fixtures, parameterization and exception assertions; S65 presents JUnit annotations for tests, lifecycle hooks, parameterized tests and tags. Shared fixtures reduce repetition but must not introduce order dependence. A fake/stub can isolate an external dependency.

**TDD** follows red → green → refactor: first expose missing behavior with a failing test, implement enough to pass, then improve design while keeping tests green (S66). **BDD** makes behavior discussable with Given–When–Then scenarios and business/developer/tester collaboration (S67). Neither approach eliminates the need to check the oracle against the specification.

> [!note] Supplementary — independent, runnable boundary example
> This standard-library xUnit example exercises the 18–60 boundaries without importing any assigned lab solution or adding a dependency. The `blocked` input supplies an additional business rule stated explicitly in the example.
>
> ```python
> import unittest
>
> # Independent study example; not a triangle, shipping or UI lab solution.
> def can_borrow(age, blocked):
>     if not 18 <= age <= 60:
>         return False
>     return not blocked
>
> class BorrowTests(unittest.TestCase):
>     def test_boundaries(self):
>         for age, expected in [(17, False), (18, True), (19, True),
>                               (59, True), (60, True), (61, False)]:
>             with self.subTest(age=age):
>                 self.assertEqual(can_borrow(age, False), expected)
>
>     def test_blocked(self):
>         self.assertFalse(can_borrow(30, True))
>
> suite = unittest.defaultTestLoader.loadTestsFromTestCase(BorrowTests)
> result = unittest.TestResult()
> suite.run(result)
> assert result.wasSuccessful(), (result.failures, result.errors)
> print("Test methods:", result.testsRun, "Failures:", len(result.failures), "Errors:", len(result.errors))
> # Test methods: 2 Failures: 0 Errors: 0
> ```

## 7. Test adequacy, mutation and flakiness

Coverage says what executed, not whether assertions would catch incorrect results. A suite that calls functions but checks nothing can have high coverage and weak fault detection (S71).

Mutation testing introduces small changes to a program. A mutant is **killed** if a test detects it, **surviving** if tests still pass, or **equivalent** if behavior is unchanged (S72):

$$
\text{mutation score}=\frac{\text{killed mutants}}{\text{total mutants}-\text{equivalent mutants}}.
$$

S73's branch-complete suite kills two of five mutants, a 40% score. Boundary tests at 0, 50 and 80 kill the three surviving mutants shown, giving 100% **for that listed mutant set**, not proof of a perfect suite.

Flaky tests change result on unchanged code because of timing, order, randomness, networks, concurrency or leaked state. Prefer condition-based waits, independent fixtures, controlled time/seeds and isolated resources (S74). Test smells include assertion roulette, eager tests, mystery guests, sleeps, conditional test logic, unexplained values and empty/redundant tests (S75).

## 8. Non-functional testing

S77 separates **load** (expected demand), **stress** (beyond capacity/recovery), **spike**, **soak/endurance** and **scalability**. Measure latency percentiles, throughput, errors, concurrency and resource usage; an average alone can hide slow requests. S78 compares JMeter, k6 and Locust, not a single mandatory tool.

S79–S80 distinguish an awareness list such as OWASP Top 10 from systematic security requirements/tests. **SAST** inspects source/bytecode; **DAST** examines a running application externally; **SCA** checks dependencies and known vulnerabilities/licenses. Each has different blind spots. Security testing needs authorization.

Accessibility uses perceivable, operable, understandable and robust behavior; keyboard, screen-reader and zoom checks complement automated tools (S81). Usability tests observe representative users doing tasks and measure success, time, errors and satisfaction (S82). Source thresholds and sampling suggestions are study examples, not this course's release policy.

## 9. AI assistance and automation

AI can help analyze requirements, propose cases/data/code, repair locators and triage failures. The pipeline is **context/spec → generate → build/run → filter for useful behavior → human review → regression suite**. Source examples on S85–S90 illustrate capabilities; their success figures are not guarantees for a new project.

Risks include hallucinated APIs, assertions that preserve existing bugs, weak oracles, nondeterminism, privacy/IP exposure and over-trust. Check expected values against requirements, run tests repeatedly when needed and evaluate fault detection. Review healed locators so a real UI regression is not hidden (S87–S92).

Automate stable, repeated, high-value regression/API/data-driven checks. Keep exploratory/usability work where human judgment adds value (S93). The test pyramid favors many fast unit checks, some integration checks and fewer slow E2E checks. Cypress, Katalon, Selenium and Playwright offer different ecosystems; a recording without assertions is not a test (S94–S98). Lab starter code and solutions are omitted.

## 10. Test management

A test plan records scope, items, approach, entry/exit criteria, environment/data/tools, roles, milestones, risks and deliverables (S100). A Requirements Traceability Matrix maps requirements to cases and status, exposing untested requirements and supporting change-impact analysis (S101).

The defect lifecycle can move through new → assigned/open → fixed → retest → verified/closed, with rejected, deferred and reopened paths. Reports need reproducible steps, environment, expected/actual behavior and evidence. **Severity** is impact; **priority** is urgency (S102–S103).

Risk-based testing allocates effort using likelihood and impact (S104). S105 gives example gates and metrics:

- Execution progress: executed/planned.
- Pass rate: passed/executed.
- Defect density: defects per size unit.
- DRE: defects found before release divided by defects found before plus after release.
- Leakage: production-found defects/total found under the stated measurement scope.
- Verified requirements coverage: requirements with passing evidence/all requirements.

> [!note] Supplementary — define denominators and scope
> “Has a test,” “test executed” and “passed” are different coverage claims. State which one a report uses and the observation period. A high pass rate can coexist with many unexecuted tests; one passing case need not verify every aspect of a requirement. Example thresholds on S105 are not universal acceptance rules.

## Common misconceptions and important distinctions

- Test level and test type are different dimensions.
- 100% branch coverage does not imply complete condition, path or boundary coverage.
- A surviving mutant may indicate a missing assertion, missing input or equivalent behavior.
- Pairwise testing does not exercise every multi-parameter interaction.
- AI-generated tests and recordings still need a justified oracle.

## Summary

Begin with requirements and risk; specify concrete cases and oracles; combine black-box design with structural feedback; automate useful checks; assess assertion quality and flakiness; retain human review and explicit risk decisions.

## Review questions

1. What separates smoke from regression testing?
2. Why can condition coverage fail to achieve branch coverage?
3. Why does S73 need boundary tests after achieving branch coverage?
4. How do SAST, DAST and SCA differ?
5. Why can a high pass rate conceal low readiness?

> [!question]- Short answers
> 1. Smoke checks build readiness broadly and shallowly; regression seeks unintended effects on existing behavior.
> 2. Atomic conditions can each vary while the combined decision never takes one outcome.
> 3. Existing tests execute branches but do not distinguish the altered boundary predicates.
> 4. Source/bytecode analysis, running-system analysis and dependency analysis, respectively.
> 5. The denominator may omit unexecuted tests, missing requirements or unresolved high-impact risks.

## References

- `LN09 - Software Testing.pdf`, S1–S109 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
