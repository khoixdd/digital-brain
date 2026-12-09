---
title: "Lecture 2 — Software Processes"
note_id: cs300-lecture-2
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "2"
order: 2
sources:
  - "LN02 - Software Processes.pdf (slides 1–53)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN02 - Software Processes.pdf` (S1–S53); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-1-Introduction|Previous lecture]] · [[Courses/CS300/Lecture-3-Project-Management|Next lecture]]

## Overview

A process coordinates activities, artifacts, roles and tools. This lecture first contrasts plan-driven and Agile approaches, then studies waterfall, incremental development, Spiral, RUP and CMMI (S1–S53). It supplies the process background for project planning and requirements work.

**Learning objectives:** choose a process using project uncertainty and constraints; distinguish iteration from increments; explain risk-driven development; separate RUP phases from workflows and CMMI from a project lifecycle.

## 1. Processes and the planning spectrum

A software process answers **what, who, when and how**. Its generic activities are specification, development, validation and evolution (S3–S4). Activities produce artifacts such as requirements, design models, code and test results; roles use tools and techniques to perform them (S13).

A process should be understandable, visible through tangible outputs, supported by tools, acceptable to engineers, reliable and adaptable. Its benefits include consistency, predictability, quality assurance, communication and improvement (S14).

S5–S12 contrast document-oriented, plan-driven approaches with lighter, adaptive Agile methods. The Agile values prioritize people and interaction, working software, customer collaboration and response to change while still recognizing the value of processes, documentation, contracts and plans (S7).

The spectrum on S10 places risk-driven and milestone-based approaches between extremes. A team can combine discipline with adaptation; the choice is not simply “documentation” versus “no documentation.” S15's planning → requirements → design → implementation → testing → deployment → maintenance is a lifecycle vocabulary, not a demand that every model run those activities once.

## 2. Waterfall: baselines and phase gates

Waterfall organizes sequential stages around completed, reviewed outputs (S17–S24):

| Stage | Activities | Typical deliverables |
| --- | --- | --- |
| Requirements definition | Discover needs, scope, feasibility and constraints | SRS and agreed requirements |
| System/software design | Decompose the system; design data, UI and interfaces | Design document, schemas, wireframes, API contracts |
| Implementation/unit testing | Implement modules, review code, test units | Source, unit results, build artifacts |
| Integration/system testing | Combine modules; check system behavior and quality | Integration/system reports, defect logs, acceptance evidence |
| Operation/maintenance | Release, train, monitor, fix and enhance | Operational system, manuals, patches and maintenance records |

A **baseline** is the accepted version used as a reference. A phase gate checks exit criteria before the next stage. The slides describe a strongly sequential model but explicitly allow returning to an earlier stage (S19).

Strengths are understandable structure, documentation, milestones and easier governance. Weaknesses are late working software, delayed feedback, costly changes and late integration risk. Stable, clear requirements make waterfall more suitable; uncertainty makes its assumptions fragile (S25–S26).

> [!note] Supplementary — why late change spreads
> Changing a requirement after implementation may require a revised specification, design, code and tests. The issue is the dependency chain and rework, not a rule that change is forbidden.

## 3. Iterative and incremental development

An **iteration** repeats development activities to refine understanding or the product. An **increment** delivers another usable subset of functionality (S28–S30). The incremental diagram prioritizes requirements, assigns them to increments, designs an architecture, develops and validates an increment, integrates it and validates the resulting system.

S31 highlights prioritized testing, early prototype feedback, reduced project-failure risk and early functionality. Incremental delivery makes the highest-priority behavior available earlier; iteration allows revisiting what has already been built.

> [!note] Supplementary — one feature, two dimensions
> Delivering search first and bookmarks later is incremental. Revising search after observing users is iterative. A project can do both; merely repeating meetings does not create a usable increment.

## 4. Spiral: let risk guide the cycle

Each Spiral cycle has four sectors (S33–S35): **set objectives → assess risks → develop and validate → plan the next cycle**. Risk assessment and mitigation are continuous. Prototypes can reduce uncertainty before committing to an expensive solution.

Unlike a fixed sequence of identical phases, the activity mix adapts to the risks. The slides associate Spiral with early error detection, flexible requirements, prototyping and iterative refinement.

> [!note] Supplementary — investigate the uncertain part first
> If a search service's response time is uncertain, a small performance prototype can inform the architecture before the whole UI is implemented. The prototype answers a risk question; it need not be production-ready software.

## 5. RUP: phases, workflows and iterations

The **Rational Unified Process** has dynamic, static and practical perspectives (S37–S43):

- Dynamic: **Inception** establishes the business case; **Elaboration** clarifies the domain and architecture; **Construction** builds and tests; **Transition** introduces the system into operation (S39).
- Static: workflows describe activities across time: business modeling, requirements, analysis/design, implementation, testing, deployment, configuration/change management, project management and environment.
- Practical: iterative development, managed requirements, component-based architectures, visual modeling, quality verification and controlled change.

Each phase contains iterations with entry/exit criteria. The slide's illustrative iteration counts are not mandatory project durations (S40). Requirements and tests are workflows, not phases that disappear after one pass.

## 6. CMMI and process maturity

CMMI is presented as a process-maturity framework, rather than another sequence of build stages (S45–S49). A **process area** groups related practices; **goals** state required outcomes; **practices** describe expected means; work products and sub-practices provide supporting guidance.

The historical staged diagram on S49 labels levels **Performed, Managed, Defined, Quantitatively Managed, Optimizing**. It associates management disciplines with level 2, organization-wide definitions and engineering practices with level 3, quantitative control with level 4 and systematic improvement with level 5. These labels are reported as shown in this deck, not as a version-independent CMMI certification guide.

Plan-driven approaches can help assurance, large-system coordination and staff onboarding, but documentation overhead and inflexibility can obstruct change when applied mechanically (S50–S51).

## 7. Responsibility with RACI

S52–S53 introduce **RACI**: Responsible performs the work, Accountable owns/signs off the outcome, Consulted contributes two-way input, Informed receives updates. Each task should have exactly one Accountable; too many Consulted entries can slow decisions.

> [!note] Supplementary — a small role example
> For reviewing a test plan, a tester may be Responsible, a test lead Accountable, developers Consulted and the product owner Informed. This is illustrative, not the organization of a real student team. One person can hold multiple roles.

## Common misconceptions and important distinctions

- Agile values do not reject planning or documentation.
- Iterative does not automatically mean incremental delivery.
- Spiral is risk-driven, rather than waterfall drawn as a circle.
- RUP phases and workflows are different dimensions.
- CMMI describes organizational process capability/maturity; it is not a daily task list.

## Summary

Select and tailor a process to uncertainty, risk, assurance and coordination needs. Waterfall emphasizes baselines, increments deliver prioritized functionality, Spiral manages risk, RUP combines phases and workflows, and CMMI supports process improvement.

## Review questions

1. When is waterfall a reasonable fit?
2. Can a project be both iterative and incremental?
3. What separates Spiral from a fixed repeated lifecycle?
4. What is the difference between Responsible and Accountable?

> [!question]- Short answers
> 1. When requirements are stable and clear and formal phase outputs are useful.
> 2. Yes: deliver new subsets while refining earlier work.
> 3. Risk determines the cycle's activities and commitments.
> 4. Responsible does the work; Accountable owns the outcome and sign-off.

## References

- `LN02 - Software Processes.pdf`, S1–S53 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
