---
title: Study Review
note_id: software-engineering-study-review
lang: en
type: article
sources:
  - Introduction (local teaching source)
  - Software Processes (local teaching source)
  - Project Management (local teaching source)
  - Software Requirements (local teaching source)
  - Requirements Engineering (local teaching source)
  - Software Architecture (local teaching source)
  - UML and C4 Introduction (local teaching source)
  - Software Verification and Validation (local teaching source)
  - Software Testing (local teaching source)
  - Agile Methods (local teaching source)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - exam-prep
publish: true
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Study guide, not an exam document
> This is a supplementary review of the ten available lecture decks. It contains no real exam questions, dates, format, grading, predictions or assignment/lab solutions. Missing dedicated syllabus subtopics (Gen AI for software engineering and User Interface Design) remain missing; use the private syllabus and authorized course materials for official instructions. All notes are unreviewed.

## How to use this page

Every lecture note ends with an **Exam focus** box; read those first. Then, for each item, explain the idea without looking, give an example and check the cited lecture. Treat practice answers as supplementary study aids, not statements about an actual assessment.

[[Library/software-engineering/index|Software Engineering Foundations]]

## LN01 — Introduction

[[Library/software-engineering/introduction|Read the lecture]]

- [ ] Define software, generic/bespoke products and lifecycle activities.
- [ ] Distinguish Computer Science, Software Engineering and Systems Engineering.
- [ ] Explain quality attributes and the eight ethical principles.

> [!note] Supplementary — practice prompt
> A program meets its functional specification but exposes confidential records. Is that sufficient engineering success?

> [!question]- Supplementary — suggested answer
> No. Functional conformance does not establish dependability, acceptability or responsible handling of information (LN01 S51–S60).

## LN02 — Software processes

[[Library/software-engineering/software-processes|Read the lecture]]

- [ ] Compare waterfall, incremental development, Spiral and RUP using their assumptions.
- [ ] Separate RUP phases/workflows and CMMI maturity from lifecycle stages.
- [ ] Explain RACI and why Agile still plans and documents.

> [!note] Supplementary — practice prompt
> A team does not understand an integration technology. Which property of Spiral is useful?

> [!question]- Supplementary — suggested answer
> Risk-driven investigation can put a prototype before a larger implementation commitment (LN02 S33–S35).

## LN03 — Project management

[[Library/software-engineering/project-management|Read the lecture]]

- [ ] Separate effort, staff, duration and cost; interpret task dependencies.
- [ ] Explain planning poker and the estimate unit used in the source.
- [ ] Calculate Risk Exposure with stated units; choose responses and monitoring indicators.

> [!note] Supplementary — practice prompt
> Why is a risk-matrix score not automatically expected monetary loss?

> [!question]- Supplementary — suggested answer
> Categorical scores are ranking aids, not necessarily calibrated probabilities or monetary losses. Normalize percentage probabilities when computing expected loss (LN03 S38–S42).

## LN04 — Software requirements

[[Library/software-engineering/software-requirements|Read the lecture]]

- [ ] Classify user/system and functional/non-functional requirements independently.
- [ ] Recognize domain assumptions and vague or amalgamated requirements.
- [ ] Explain goals, verifiable requirements and the role of an SRS.

> [!note] Supplementary — practice prompt
> Can a user requirement be non-functional?

> [!question]- Supplementary — suggested answer
> Yes. A user-facing requirement can express a usability or reliability constraint without becoming a low-level system specification (LN04 S7, S15–S18, S24).

## LN05 — Requirements engineering

[[Library/software-engineering/requirements-engineering|Read the lecture]]

- [ ] Trace feasibility, discovery, analysis, specification, validation and change management.
- [ ] Choose interview, questionnaire, observation or persona work with its limitations.
- [ ] Distinguish actor/viewpoint/use case/scenario; apply the five validation checks.

> [!note] Supplementary — practice prompt
> Why does creating a use-case diagram not finish requirements work?

> [!question]- Supplementary — suggested answer
> Textual flows, alternatives, quality constraints, stakeholder validation and future change control remain necessary (LN05 S29–S46).

## LN06 — Software architecture

[[Library/software-engineering/software-architecture|Read the lecture]]

- [ ] Describe components, connectors, quality trade-offs and a decision rationale.
- [ ] Compare repository, client–server, layered/MVC, pipeline, broadcast and interrupt-driven styles.
- [ ] Explain coordination and failure trade-offs in agentic architectures.

> [!note] Supplementary — practice prompt
> Can the same application use client–server, layers and MVC?

> [!question]- Supplementary — suggested answer
> Yes. They can describe distribution, internal dependency organization and presentation-related responsibilities, respectively; identify the view being discussed (LN06 S28–S36 and supplementary explanation).

## LN07 — UML and C4

[[Library/software-engineering/uml-and-c4|Read the lecture]]

- [ ] Read include/extend, dependency, generalization, realization and association.
- [ ] Interpret visibility, multiplicity, aggregation and composition.
- [ ] Choose context/container/component/code views and label scope/protocols.

> [!note] Supplementary — practice prompt
> What is wrong with assuming every C4 container is a Docker container?

> [!question]- Supplementary — suggested answer
> C4 uses container for a separately running application or data store, independent of a particular packaging technology (LN07 S43).

## LN08 — Verification and validation

[[Library/software-engineering/verification-and-validation|Read the lecture]]

- [ ] Separate conformance from meeting actual user needs.
- [ ] Explain inspection stages, roles and checklist-based preparation.
- [ ] Choose static/dynamic techniques and state their evidence limits.

> [!note] Supplementary — practice prompt
> Why is a passing dynamic-analysis run not enough to discard inspections?

> [!question]- Supplementary — suggested answer
> It covers only observed execution, while inspections can examine requirements, design and unexecuted code without needing a runnable product (LN08 S5–S6, S23–S26).

## LN09 — Software testing

[[Library/software-engineering/software-testing|Read the lecture]]

- [ ] Separate test level/type; specify preconditions, oracle, data and expected/actual results.
- [ ] Apply EP, BVA, decision tables, state transitions, pairwise and scenario testing.
- [ ] Compute CFG complexity, statement/branch coverage and MC/DC witnesses.
- [ ] Assess mutation, flakiness, AI-generated assertions, automation and release evidence.

> [!note] Supplementary — practice prompt
> Why does branch coverage not establish strong tests?

> [!question]- Supplementary — suggested answer
> Executed outcomes may have weak assertions and omit boundary values or atomic condition outcomes. Mutants and specification-based inputs can reveal those gaps (LN09 S55–S58, S71–S75).

## LN10 — Agile methods

[[Library/software-engineering/agile-methods|Read the lecture]]

- [ ] State the four Agile Manifesto value pairs and connect scenarios to the twelve principles.
- [ ] Explain XP's Planning Game, Small Releases, Unit vs Functional tests, Pair Programming trade-offs, CI loop and 40-hour week.
- [ ] Contrast Scrum roles, Product vs Sprint Backlog, Daily Scrum, Sprint Review and Sprint Retrospective.
- [ ] Explain Kanban's four principles, explicit WIP limits, Cumulative Flow Diagrams, cycle time and where Agile works best or struggles.

> [!note] Supplementary — practice prompt
> Why does Pair Programming say it decreases cycle time while increasing effort, and why do Kanban WIP limits shorten average cycle time?

> [!question]- Supplementary — suggested answer
> Pair Programming spends two developers' person-hours (higher effort) but integrates continuous inspection so features finish in fewer calendar days (lower cycle time, LN10 S16). Limiting WIP stops developers from juggling many unfinished items at once, reducing context switching and letting active items reach Done sooner (LN10 S40, S42).

## Practice problems

These are supplementary exercises in the style of the lecture examples, for working by hand. Answers are collapsed.

1. **Risk exposure** (LN03 S39–S42). Using the S39 values, rank: A (Occasional, Serious), B (Likely, Serious), C (Frequently, Insignificant). Then: a risk with probability 30% and loss 4 person-months has what expected loss?
2. **Classify requirements** (LN04 S10–S21). (a) "A user can export the report as PDF." (b) "The report shall be generated within 3 seconds." (c) "The system shall be developed with Scrum." (d) "Patient data shall be handled according to health-data law." (e) "Drug doses shall follow the national pharmacopoeia limits."
3. **Verifiable requirement** (LN04 S17–S18). Rewrite "the app shall be easy to learn" as a verifiable requirement.
4. **Partitions and boundaries** (LN09 S38–S40). A discount code must be 6–12 characters long. Give the partitions and the 2-value and 3-value boundary values.
5. **Decision table** (LN09 S43). "A student may register for a course if they passed the prerequisite and the class is not full. A student with an overdue fee cannot register in any case." Build the table with don't-care entries.
6. **CFG, V(G) and coverage** (LN09 S52–S58). For the function below, compute V(G); the statement and branch coverage of the tests `fee(30, False)` and `fee(70, True)`; and the one test that reaches 100% of both.

   ```python
   def fee(age, student):
       if age < 6:
           return 0
       price = 100
       if student:
           price = 50
       if age >= 65:
           price = 40
       return price
   ```

7. **MC/DC** (LN09 S56). Give an MC/DC test set for `if (x > 0 || y > 0)`.
8. **UML** (LN07 S33–S34). (a) Write the multiplicities for "an Order has one or more OrderLines; each OrderLine belongs to exactly one Order" and say whether it is aggregation or composition. (b) "Print receipt" is done only when the customer asks for it during "Checkout". Include or extend, and which way does the arrow point?
9. **Process models** (LN02). Which model fits: (a) a safety-critical system with stable, fully known requirements; (b) a project whose main risk is an untested technology; (c) a product whose most valuable features should reach users first?
10. **Severity and priority** (LN09 S103). Classify: (a) the login page crashes for every user; (b) a crash in a yearly archive export used by one admin; (c) the company logo is missing on the home page.

> [!question]- Answers
> 1. A = 50 × 75 = 3,750; B = 75 × 75 = 5,625; C = 90 × 25 = 2,250 → B, A, C. Expected loss 0.30 × 4 = 1.2 person-months.
> 2. (a) functional; (b) non-functional, product (performance); (c) non-functional, organisational (process/implementation); (d) non-functional, external (legislative, privacy); (e) domain.
> 3. For example: "After a 15-minute tutorial, 90% of first-time users shall complete the three main tasks without help, with at most one error each."
> 4. Partitions: < 6, 6–12, > 12. 2-value: 5, 6, 12, 13. 3-value adds 7 and 11.
> 5. Conditions C1 passed prerequisite, C2 class not full, C3 overdue fee. R1: C3 = Y, C1 –, C2 – → reject. R2: C3 = N, C1 = N, C2 – → reject. R3: C3 = N, C1 = Y, C2 = N → reject. R4: C3 = N, C1 = Y, C2 = Y → register. Four rules, four tests.
> 6. Three decisions → V(G) = 4. The function has 8 statements; the two tests execute all except `return 0`: 7/8 = 87.5%. Branch outcomes: first decision only false, the other two both ways: 5/6 ≈ 83.3%. Adding `fee(3, False)` gives 100% statement and branch coverage.
> 7. X = (x > 0), Y = (y > 0): (F, F) → F; (T, F) → T (X flips the result); (F, T) → T (Y flips it). Three tests = n + 1.
> 8. (a) Order `1` ◆— `1..*` OrderLine: composition (a line cannot exist without its order). (b) Extend; the arrow goes from "Print receipt" to "Checkout".
> 9. (a) Waterfall (plan-driven, high assurance); (b) spiral (risk-driven, prototype first); (c) incremental (highest-priority requirements first).
> 10. (a) high severity, high priority; (b) high severity, low priority; (c) low severity, high priority.

## Easily confused pairs

| Pair | The difference | Lecture |
| --- | --- | --- |
| verification vs validation | product built right (meets the spec) vs right product (meets real needs) | [[Library/software-engineering/verification-and-validation\|LN08]] |
| plan-driven vs agile | order fixed in plans and documents vs light, adaptive process | [[Library/software-engineering/software-processes\|LN02]] |
| iterative vs incremental | repeat and refine vs deliver functionality in parts | [[Library/software-engineering/software-processes\|LN02]] |
| process vs process model | the actual activities vs a simplified description | [[Library/software-engineering/introduction\|LN01]] |
| milestone vs deliverable | end of a period vs a result handed over | [[Library/software-engineering/project-management\|LN03]] |
| avoidance vs minimization vs contingency | lower the chance vs lower the damage vs plan for when it happens | [[Library/software-engineering/project-management\|LN03]] |
| user vs system requirement | high-level for users vs detailed for developers | [[Library/software-engineering/software-requirements\|LN04]] |
| functional vs non-functional | what the system does vs how well / under which limits | [[Library/software-engineering/software-requirements\|LN04]] |
| goal vs verifiable requirement | general intention vs measurable, testable statement | [[Library/software-engineering/software-requirements\|LN04]] |
| use case vs scenario | set of sequences vs one concrete sequence | [[Library/software-engineering/requirements-engineering\|LN05]] |
| include vs extend | always used, arrow from base vs optional, arrow to base | [[Library/software-engineering/uml-and-c4\|LN07]] |
| dependency vs association | temporary use vs lasting link | [[Library/software-engineering/uml-and-c4\|LN07]] |
| aggregation vs composition | shared parts that outlive the whole vs owned parts with the same lifetime | [[Library/software-engineering/uml-and-c4\|LN07]] |
| C4 container vs Docker container | any separately running app or data store vs a packaging technology | [[Library/software-engineering/uml-and-c4\|LN07]] |
| architectural design vs architecture | the process vs its output | [[Library/software-engineering/software-architecture\|LN06]] |
| architectural style vs design pattern | whole-system structure vs local design solution | [[Library/software-engineering/software-architecture\|LN06]] |
| inspection vs testing | reading any artifact vs running something executable | [[Library/software-engineering/verification-and-validation\|LN08]] |
| static vs dynamic analysis | all paths, false positives vs real behaviour, executed paths only | [[Library/software-engineering/verification-and-validation\|LN08]] |
| testing vs debugging | show defects exist vs locate and fix them | [[Library/software-engineering/verification-and-validation\|LN08]] |
| error vs fault vs failure | human mistake vs flaw in the product vs wrong runtime behaviour | [[Library/software-engineering/software-testing\|LN09]] |
| stub vs driver | replaces a called component vs calls the component under test | [[Library/software-engineering/software-testing\|LN09]] |
| smoke vs sanity vs regression | build testable? vs fix works? vs nothing else broke? | [[Library/software-engineering/software-testing\|LN09]] |
| black-box vs white-box | from the specification vs from the code structure | [[Library/software-engineering/software-testing\|LN09]] |
| coverage vs mutation score | what ran vs what the tests would notice | [[Library/software-engineering/software-testing\|LN09]] |
| TDD vs BDD | developer test-first at unit level vs Given–When–Then behaviour scenarios | [[Library/software-engineering/software-testing\|LN09]] |
| severity vs priority | impact vs urgency | [[Library/software-engineering/software-testing\|LN09]] |
| Product Backlog vs Sprint Backlog | prioritized product requirements vs items/tasks allocated to the current Sprint | [[Library/software-engineering/agile-methods\|LN10]] |
| Sprint Review vs Sprint Retrospective | live product demo with stakeholders vs team-only process reflection | [[Library/software-engineering/agile-methods\|LN10]] |
| Scrum vs Kanban | fixed-length Sprints and prescribed roles/events vs continuous flow with WIP limits | [[Library/software-engineering/agile-methods\|LN10]] |

## Formula sheet

$$
RE=pL,\qquad p\in[0,1].
$$

$$
V(G)=E-N+2 \quad\text{(one connected CFG)}.
$$

$$
C_s=\frac{\text{executed statements}}{\text{counted statements}},\qquad
C_b=\frac{\text{executed branch outcomes}}{\text{counted branch outcomes}}.
$$

$$
M=\frac{\text{killed mutants}}{\text{total mutants}-\text{equivalent mutants}}.
$$

Use compatible units for risk; define coverage denominators; exclude only justified equivalent mutants. Formula sources: LN03 S38–S42 and LN09 S54–S55, S72.

> [!note] Supplementary — arithmetic discrepancy to remember
> LN09 S58 prints 50% branch coverage for inputs 90 and 60. Executing its function observes four of six outcomes, approximately 66.7%; the lecture note records the discrepancy and runnable check. Do not memorize the printed percentage without tracing the code.

## References

- `Software Engineering Foundations syllabus (local source)`, §5, §8.
- `Introduction (local teaching source)`, S1–S62.
- `Software Processes (local teaching source)`, S1–S53.
- `Project Management (local teaching source)`, S1–S57.
- `Software Requirements (local teaching source)`, S1–S36.
- `Requirements Engineering (local teaching source)`, S1–S49.
- `Software Architecture (local teaching source)`, S1–S59.
- `UML and C4 Introduction (local teaching source)`, S1–S52.
- `Software Verification and Validation (local teaching source)`, S1–S28.
- `Software Testing (local teaching source)`, S1–S109.
- `Agile Methods (local teaching source)`, S1–S49.
