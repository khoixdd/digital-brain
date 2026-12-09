---
title: "CS300 — Study Review"
note_id: cs300-exam-preparation
lang: en
type: exam-prep
course: CS300
semester: 2026-2027-HK1
sources:
  - "LN01 - Introduction.pdf"
  - "LN02 - Software Processes.pdf"
  - "LN03 - Project Management.pdf"
  - "LN04 - Software Requirements.pdf"
  - "LN05 - Requirements Engineering.pdf"
  - "LN06 - Software Architecture.pdf"
  - "LN07 - UML and C4 Introduction.pdf"
  - "LN08 - Software Verification and Validation.pdf"
  - "LN09 - Software Testing.pdf"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, exam-prep]
publish: true
---

> [!info] Study guide, not an exam document
> This is a supplementary review of the nine available lecture decks. It contains no real exam questions, dates, format, grading, predictions or assignment/lab solutions. Missing dedicated syllabus topics remain missing; use the private syllabus and authorized course materials for official instructions. All notes are unreviewed.

## How to use this page

For each item, explain the idea without looking, give an example and check the cited lecture. Treat practice answers as supplementary study aids, not statements about an actual assessment.

[[Courses/CS300/index|CS300]]

## LN01 — Introduction

[[Courses/CS300/Lecture-1-Introduction|Read the lecture]]

- [ ] Define software, generic/bespoke products and lifecycle activities.
- [ ] Distinguish Computer Science, Software Engineering and Systems Engineering.
- [ ] Explain quality attributes and the eight ethical principles.

> [!note] Supplementary — practice prompt
> A program meets its functional specification but exposes confidential records. Is that sufficient engineering success?

> [!question]- Supplementary — suggested answer
> No. Functional conformance does not establish dependability, acceptability or responsible handling of information (LN01 S51–S60).

## LN02 — Software processes

[[Courses/CS300/Lecture-2-Software-Processes|Read the lecture]]

- [ ] Compare waterfall, incremental development, Spiral and RUP using their assumptions.
- [ ] Separate RUP phases/workflows and CMMI maturity from lifecycle stages.
- [ ] Explain RACI and why Agile still plans and documents.

> [!note] Supplementary — practice prompt
> A team does not understand an integration technology. Which property of Spiral is useful?

> [!question]- Supplementary — suggested answer
> Risk-driven investigation can put a prototype before a larger implementation commitment (LN02 S33–S35).

## LN03 — Project management

[[Courses/CS300/Lecture-3-Project-Management|Read the lecture]]

- [ ] Separate effort, staff, duration and cost; interpret task dependencies.
- [ ] Explain planning poker and the estimate unit used in the source.
- [ ] Calculate Risk Exposure with stated units; choose responses and monitoring indicators.

> [!note] Supplementary — practice prompt
> Why is a risk-matrix score not automatically expected monetary loss?

> [!question]- Supplementary — suggested answer
> Categorical scores are ranking aids, not necessarily calibrated probabilities or monetary losses. Normalize percentage probabilities when computing expected loss (LN03 S38–S42).

## LN04 — Software requirements

[[Courses/CS300/Lecture-4-Software-Requirements|Read the lecture]]

- [ ] Classify user/system and functional/non-functional requirements independently.
- [ ] Recognize domain assumptions and vague or amalgamated requirements.
- [ ] Explain goals, verifiable requirements and the role of an SRS.

> [!note] Supplementary — practice prompt
> Can a user requirement be non-functional?

> [!question]- Supplementary — suggested answer
> Yes. A user-facing requirement can express a usability or reliability constraint without becoming a low-level system specification (LN04 S7, S15–S18, S24).

## LN05 — Requirements engineering

[[Courses/CS300/Lecture-5-Requirements-Engineering|Read the lecture]]

- [ ] Trace feasibility, discovery, analysis, specification, validation and change management.
- [ ] Choose interview, questionnaire, observation or persona work with its limitations.
- [ ] Distinguish actor/viewpoint/use case/scenario; apply the five validation checks.

> [!note] Supplementary — practice prompt
> Why does creating a use-case diagram not finish requirements work?

> [!question]- Supplementary — suggested answer
> Textual flows, alternatives, quality constraints, stakeholder validation and future change control remain necessary (LN05 S29–S46).

## LN06 — Software architecture

[[Courses/CS300/Lecture-6-Software-Architecture|Read the lecture]]

- [ ] Describe components, connectors, quality trade-offs and a decision rationale.
- [ ] Compare repository, client–server, layered/MVC, pipeline, broadcast and interrupt-driven styles.
- [ ] Explain coordination and failure trade-offs in agentic architectures.

> [!note] Supplementary — practice prompt
> Can the same application use client–server, layers and MVC?

> [!question]- Supplementary — suggested answer
> Yes. They can describe distribution, internal dependency organization and presentation-related responsibilities, respectively; identify the view being discussed (LN06 S28–S36 and supplementary explanation).

## LN07 — UML and C4

[[Courses/CS300/Lecture-7-UML-and-C4|Read the lecture]]

- [ ] Read include/extend, dependency, generalization, realization and association.
- [ ] Interpret visibility, multiplicity, aggregation and composition.
- [ ] Choose context/container/component/code views and label scope/protocols.

> [!note] Supplementary — practice prompt
> What is wrong with assuming every C4 container is a Docker container?

> [!question]- Supplementary — suggested answer
> C4 uses container for a separately running application or data store, independent of a particular packaging technology (LN07 S43).

## LN08 — Verification and validation

[[Courses/CS300/Lecture-8-Verification-and-Validation|Read the lecture]]

- [ ] Separate conformance from meeting actual user needs.
- [ ] Explain inspection stages, roles and checklist-based preparation.
- [ ] Choose static/dynamic techniques and state their evidence limits.

> [!note] Supplementary — practice prompt
> Why is a passing dynamic-analysis run not enough to discard inspections?

> [!question]- Supplementary — suggested answer
> It covers only observed execution, while inspections can examine requirements, design and unexecuted code without needing a runnable product (LN08 S5–S6, S23–S26).

## LN09 — Software testing

[[Courses/CS300/Lecture-9-Software-Testing|Read the lecture]]

- [ ] Separate test level/type; specify preconditions, oracle, data and expected/actual results.
- [ ] Apply EP, BVA, decision tables, state transitions, pairwise and scenario testing.
- [ ] Compute CFG complexity, statement/branch coverage and MC/DC witnesses.
- [ ] Assess mutation, flakiness, AI-generated assertions, automation and release evidence.

> [!note] Supplementary — practice prompt
> Why does branch coverage not establish strong tests?

> [!question]- Supplementary — suggested answer
> Executed outcomes may have weak assertions and omit boundary values or atomic condition outcomes. Mutants and specification-based inputs can reveal those gaps (LN09 S55–S58, S71–S75).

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

- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §5, §8.
- `LN01 - Introduction.pdf`, S1–S62.
- `LN02 - Software Processes.pdf`, S1–S53.
- `LN03 - Project Management.pdf`, S1–S57.
- `LN04 - Software Requirements.pdf`, S1–S36.
- `LN05 - Requirements Engineering.pdf`, S1–S49.
- `LN06 - Software Architecture.pdf`, S1–S59.
- `LN07 - UML and C4 Introduction.pdf`, S1–S52.
- `LN08 - Software Verification and Validation.pdf`, S1–S28.
- `LN09 - Software Testing.pdf`, S1–S109.
