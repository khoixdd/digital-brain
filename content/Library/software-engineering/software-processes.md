---
title: "Lecture 2 — Software Processes: Plan-Driven Methods"
note_id: software-engineering-software-processes
lang: en
type: article
order: 2
sources:
  - Software Processes (local teaching source) (slides 1–53)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 2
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
> - **Source.** Lecture slides `Software Processes (local teaching source)` (53 slides). **(S17)** means "slide 17". Slides 31, 34 and 39 are diagrams and were read as images.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/introduction|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/project-management|Next lecture]]

## Why this lecture matters

A team of five building an app needs to agree on **how** they will work: do they write all the requirements first, or build a small piece and show it to users every two weeks? Who signs off a design? When is testing done? A **software process** answers these questions, and a **process model** is a recipe for one. This lecture introduces the two big families, **plan-driven** (traditional, document-based) and **agile** (light, adaptive), and then studies the plan-driven models in detail: **waterfall**, **incremental** development, the **spiral** model, the **Rational Unified Process (RUP)** and the **CMMI** maturity framework. Agile methods follow in a later lecture. Exams often ask you to compare these models and to say which one suits a given project.

**Roadmap.**

1. Software processes, process models, and the two approaches; the Agile Manifesto (§1).
2. The planning spectrum (§2).
3. Plan-driven methods and the software development lifecycle (§3).
4. The waterfall model (§4).
5. Iterative and incremental development (§5).
6. The spiral model (§6).
7. The Rational Unified Process (§7).
8. CMMI (§8).
9. Strengths and weaknesses of plan-driven methods; the RACI matrix (§9).

**Before you start:** [[Library/software-engineering/introduction|Lecture 1]] (the four generic process activities and the definition of a process model).

## 1. Processes, process models and two approaches

A **software process** is a set of activities whose goal is to develop or evolve software. It answers **what** is done, **who** does it, **when** and **how** (S3). The four generic activities from Lecture 1 appear in every process: **specification**, **development**, **validation**, **evolution** (S3).

A **software process model** is a simplified representation of a process from one perspective (S4). Popular models: waterfall, iterative development, RUP, and agile methods (Scrum, Kanban, XP, test-driven development) (S4).

There are **two approaches** to software development, each with strengths and weaknesses (S5, S8):

| | Plan-driven (traditional) | Agile (modern) |
| --- | --- | --- |
| Style | document-based, "heavy" process | tacit knowledge, "light" process |
| Examples | waterfall, spiral, RUP, Personal Software Process, CMMI | Extreme Programming (XP), Scrum, Crystal, Feature-Driven Development |

Key definitions (S6): an **agile method** fully adopts the four values and twelve principles of the Agile Manifesto; a **plan** is a method for achieving an end (a process plan) or an orderly arrangement of the parts of a design (a product plan); **plan-driven** describes disciplined methods whose order is defined in plans.

The **Agile Manifesto** (S7) values:

- **individuals and interactions** over processes and tools;
- **working software** over comprehensive documentation;
- **customer collaboration** over contract negotiation;
- **responding to change** over following a plan.

"While there is value in the items on the right, we value the items on the left more." The right-hand items are not rejected.

> [!question]- Check yourself — two approaches
> - Name two plan-driven and two agile methods. *Waterfall, RUP (plan-driven); Scrum, XP (agile) (S8).*
> - Does the Agile Manifesto say documentation is worthless? *No: it values working software **more** than comprehensive documentation; the right-hand items still have value (S7).*

## 2. The planning spectrum

Boehm places process models on a **spectrum** from very little planning to very rigid planning (S10): **hackers** → **XP** → **adaptive software development** → … → **milestone risk-driven models** → **milestone plan-driven models** → … → **ironbound contract**. Agile methods sit towards the left, plan-driven methods (including the Software CMM and CMMI) towards the right. The point is that "agile vs plan-driven" is a range, not two boxes.

## 3. Plan-driven methods and the lifecycle

**Plan-driven methods** are structured approaches guided by plans; they are also called **disciplined** or **traditional** methods, and they rely on documentation (S12).

A process has four kinds of elements (S13):

| Element | Examples |
| --- | --- |
| Activities | specification, design, coding, validation, evolution |
| Artifacts | requirements documents, design models, source code, test cases, user manuals |
| Roles | product owner, developer, tester, architect, project manager |
| Tools and techniques | IDEs, Git, issue trackers, CI/CD pipelines, UML modelling, code review tools |

Why processes matter (S14): consistency (repeatable, predictable outcomes), predictability (scope, cost and schedule estimates), quality assurance (systematic testing, early defect detection), communication (a shared vocabulary), and improvement (measurable, refinable). A good process is understandable, visible (produces tangible outputs), supportable by tools, acceptable to engineers, reliable (errors avoided or caught early) and maintainable (adapts as requirements change).

The **software development lifecycle (SDLC)** has seven core phases common to most models (S15):

1. **Planning**: scope, feasibility, resources, schedule, risk.
2. **Requirements**: stakeholder needs, functional and non-functional requirements, software requirements specification.
3. **Design**: architecture, data models, interface design.
4. **Implementation**: source code, unit testing, version control.
5. **Testing**: unit, system and acceptance testing.
6. **Deployment**: release and install, user training, go-live.
7. **Maintenance**: bug fixes, enhancements, adaptive changes.

## 4. The waterfall model

The **waterfall model** runs five phases in a **linear, sequential**, well-structured order (S17–S18):

```mermaid
flowchart TD
  R[Requirements definition] --> D[System and software design]
  D --> I[Implementation and unit testing]
  I --> T[Integration and system testing]
  T --> O[Operation and maintenance]
```

Its rules (S19):

- two stages are not performed at the same time; development does not start until the requirements are **baselined** (agreed and frozen as the basis for later work);
- each stage must be completed before the next; a stage is complete when a set of criteria is met, checked with checklists;
- going back to a previous stage is possible (but costly).

Each phase has its own activities and deliverables (S20–S24):

| Phase | Key activities | Key deliverables | Starts |
| --- | --- | --- | --- |
| Requirements definition | interviews and workshops, feasibility study, functional and non-functional requirements | Software Requirements Specification (SRS), feasibility report, use cases / user stories, signed acceptance | at project initiation |
| System and software design | architecture, database schema and ER modelling, UI wireframes, API contracts | System Design Document (SDD), schema, wireframes, architecture diagrams | after requirements sign-off |
| Implementation and unit testing | module coding, code review, unit tests, version control and CI | source code, unit test results, review reports, builds | after design approval |
| Integration and system testing | integration and interface testing, system and regression testing, performance and security testing, user acceptance testing (UAT) | test reports, defect logs, benchmarks, UAT sign-off | after unit tests pass |
| Operation and maintenance | deployment, user training, monitoring and patches, enhancements | production system, manuals, maintenance logs, patch releases | after UAT sign-off |

**Strengths and limitations** (S25):

| Strengths | Limitations |
| --- | --- |
| simple to understand and manage | no working software until late |
| strong documentation trail (compliance, onboarding) | costly to accommodate change; late changes revisit several phases |
| well-defined milestones, easy progress reporting | risk concentrated at the end; integration problems found late |
| good for fixed-scope contracts; predictable cost and timeline | poor fit for uncertain requirements |
| easy dependency management | limited customer engagement (start and end only) |

**When to use waterfall:** projects with **stable, clear requirements** (S26).

> [!note] Supplementary — why late change spreads
> Changing a requirement after implementation may require a revised specification, design, code and tests. The issue is the dependency chain and the rework, not a rule that change is forbidden.

> [!question]- Check yourself — waterfall
> - Put the five waterfall phases in order. *Requirements definition, system and software design, implementation and unit testing, integration and system testing, operation and maintenance (S18).*
> - Which document ends the requirements phase, and which the design phase? *The SRS; the System Design Document (S20–S21).*
> - Give two limitations of waterfall and the situation it suits. *No working software until late; costly change; it suits stable, clear requirements (S25–S26).*

## 5. Iterative and incremental development

In **iterative development** the project is divided into many **iterations**, each containing several activities (S28). In **incremental development**, development and delivery are broken into **increments**, each delivering part of the required functionality; requirements are **prioritized** and the highest-priority ones are developed first (S29). The flow (S30): define and prioritize requirements → assign them to increments → design the system architecture → for each increment: develop, validate, integrate, validate the system → final product.

Advantages, as the slide arranges them on an impact/priority grid (S31): **prioritized testing** (critical requirements are tested most), **early prototype feedback** (shapes the high-priority requirements), **early functionality availability** and **lower project failure risk**.

> [!note] Supplementary — one feature, two dimensions
> Delivering search first and bookmarks later is **incremental**. Revising search after watching users try it is **iterative**. A project can do both; merely repeating meetings does not create a usable increment.

> [!question]- Check yourself — incremental
> Which requirements go into the first increment, and why? *The highest-priority ones, so they are delivered early and tested the most (S29, S31).*

## 6. The spiral model

The **spiral model** (Boehm) repeats a loop with four sectors (S33):

1. **Objective setting**: define the objectives of this phase.
2. **Risk assessment**: identify and reduce potential risks.
3. **Development and validation**: develop and validate system components.
4. **Planning**: review and plan the next loop.

Characteristics (S34): **risk assessment** at the centre (continuous evaluation and mitigation of risks), **iterative phases** (each loop of the spiral is a project phase) and a **flexible structure** (no fixed phases). Advantages (S35): risk management, iterative development (requirements and solutions refined), flexibility in requirements, early error detection, and support for prototyping.

> [!note] Supplementary — investigate the uncertain part first
> If a search service's response time is uncertain, a small performance prototype can inform the architecture before the whole interface is built. The prototype answers a risk question; it need not be production software.

## 7. The Rational Unified Process (RUP)

**RUP** is a process model from Rational Software (now IBM Rational) (S37). It is described from three **perspectives**: **dynamic** (phases over time), **static** (process activities, grouped into workflows) and **practical** (good practices) (S37–S38).

**Four phases** (S38–S39):

| Phase | Goal | Typical iterations (S40) |
| --- | --- | --- |
| **Inception** | establish the business case for the system | 1–2 |
| **Elaboration** | understand the problem domain and the system architecture | 1–3 |
| **Construction** | system design, programming and testing | 2–3 |
| **Transition** | deploy the system in its operating environment | 2–3 |

Each phase is divided into **iterations**; each iteration is a small waterfall cycle (requirements, analysis and design, implementation, testing, deployment) with entry and exit criteria (checkpoints), and it is complete when its checkpoints are satisfied (S40).

**Workflows** (S41–S42): business modelling (business use cases), requirements (specification, use-case model), analysis and design (architecture and views: use-case, design, process, implementation, deployment), implementation, testing (verify and validate against requirements), deployment, configuration and change management, project management, and environment (tools, processes and hardware for the team).

**Best practices** (S43): develop iteratively; manage requirements; use component-based architectures; visually model software (UML); verify software quality; control changes to software; use-case driven development; use tools.

> [!question]- Check yourself — RUP
> - Name the four RUP phases in order, with one goal each. *Inception (business case), elaboration (domain and architecture), construction (design, code, test), transition (deploy) (S39).*
> - How do RUP and waterfall relate? *Each RUP iteration is like a small waterfall cycle, but RUP repeats iterations inside every phase (S40).*

## 8. CMMI

**CMMI** (Capability Maturity Model Integration), from the Software Engineering Institute at Carnegie Mellon University, is a framework for the **maturity** of software and systems processes (S45). It aims to support current trends: connected systems, rapid requirement change, adaptive processes, concurrent requirements/architecture/development, collaboration (S45).

**Model components** (S46–S48):

| Component | Status | Meaning |
| --- | --- | --- |
| Process area | — | a cluster of related practices that satisfy a set of goals |
| Generic / specific goal | required | characteristics that must be present (for all areas / for this area) |
| Generic / specific practice | expected | practices considered important to achieve the goal |
| Typical work product, sub-practice, elaboration | informative | artifacts produced; guidance for implementing practices |

**Maturity levels** (staged representation) (S49):

| Level | Name | Example process areas |
| --- | --- | --- |
| 5 | Optimizing | causal analysis and resolution; organizational innovation and deployment |
| 4 | Quantitatively managed | quantitative project management; organizational process performance |
| 3 | Defined | requirements development, technical solution, product integration, verification, validation, risk management, organizational process definition and training, integrated project management, decision analysis |
| 2 | Managed | requirements management, project planning, project monitoring and control, configuration management, process and product quality assurance, supplier agreement management, measurement and analysis |
| 1 | Performed | (no process areas) |

> [!question]- Check yourself — CMMI
> - Which components of CMMI are required, and which are expected? *Goals are required; practices are expected; work products and sub-practices are informative (S46–S48).*
> - At which level do requirements management and project planning appear? Verification and validation? *Level 2 (Managed); level 3 (Defined) (S49).*

## 9. Strengths, weaknesses and the RACI matrix

**Plan-driven methods** (S50–S51):

| Strengths | Weaknesses |
| --- | --- |
| high assurance; suitable for safety-critical systems | documentation overhead |
| suitable for large systems | documents become outdated and useless |
| documentation helps train new staff | inflexible to change |
| clear processes make everyone work in agreed ways | can obstruct innovation; engineers dislike documentation |

A **RACI matrix** clarifies who does what for every task or deliverable (S53):

- **R**esponsible: does the work;
- **A**ccountable: owns the outcome and signs off;
- **C**onsulted: gives input (two-way communication);
- **I**nformed: kept up to date (one-way).

Rules: each task has **exactly one** Accountable; too many Consulted entries slow decisions. Benefits: no confusion or duplicated effort, faster decisions and communication (S53).

> [!note] Supplementary — a small role example
> For reviewing a test plan, a tester may be Responsible, a test lead Accountable, developers Consulted and the product owner Informed. One person can hold several roles on different tasks.

## Exam focus

> [!tip] What an exam is likely to ask
> - **Process vs process model**; the four generic activities (S3–S4).
> - **Plan-driven vs agile**: characteristics and examples; the **four values of the Agile Manifesto** (S5–S8).
> - **The planning spectrum** (S10).
> - **The seven SDLC phases** (S15).
> - **Waterfall**: phases in order, rules, deliverables (SRS, SDD, UAT sign-off), strengths and limitations, when to use it (S17–S26).
> - **Iterative vs incremental** development and the advantages of incremental delivery (S28–S31).
> - **Spiral**: the four sectors, risk at the centre (S33–S35).
> - **RUP**: three perspectives, four phases and their goals, iterations, workflows, best practices (S37–S43).
> - **CMMI**: components (required / expected / informative) and the five maturity levels (S45–S49).
> - **RACI**: the four roles and the "exactly one Accountable" rule (S53).
> - Comparisons such as **waterfall vs spiral** and **waterfall vs RUP** (S52).

## Common misconceptions and important distinctions

- **Agile does not reject planning or documentation**; it values other things more (S7).
- **Iterative is not automatically incremental**: repeating work is not the same as delivering new usable functionality (S28–S29).
- **Waterfall allows going back**, but late changes are costly (S19, S25).
- **The spiral model is driven by risk**, not by a fixed sequence of phases (S33–S34).
- **RUP is not waterfall**: it iterates within each of its four phases (S40).
- **CMMI levels describe organizational process maturity**, not the quality of one product (S45, S49).
- **Responsible ≠ Accountable**: the Responsible person does the work; the single Accountable person owns the result (S53).

## Summary

| Model | Key idea | Best for | Slides |
| --- | --- | --- | --- |
| Waterfall | linear phases, each completed and signed off | stable, clear requirements | S17–S26 |
| Incremental | deliver prioritized parts in increments | early value, changing priorities | S28–S31 |
| Spiral | loops of objectives, risk, development, planning | high-risk projects | S33–S35 |
| RUP | four phases with iterations, use-case driven, architecture-centric | large OO projects | S37–S43 |
| CMMI | five levels of process maturity | improving an organization's process | S45–S49 |
| Agile (preview) | four values, light process | uncertain, changing requirements | S5–S8 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **plan-driven method** | a disciplined process whose order is fixed in plans and documents |
| **agile method** | a light process that follows the Agile Manifesto |
| **baseline** | an agreed version of the requirements used as the basis for later work |
| **SRS** | Software Requirements Specification: the requirements document |
| **SDD** | System Design Document |
| **UAT** | user acceptance testing: users check the system before release |
| **iteration / increment** | one repeated cycle of work / one delivered part of the functionality |
| **spiral model** | a risk-driven loop of objective setting, risk assessment, development, planning |
| **RUP** | Rational Unified Process: inception, elaboration, construction, transition |
| **CMMI** | a framework rating process maturity from level 1 to 5 |
| **RACI** | Responsible, Accountable, Consulted, Informed |

## Review questions

1. What questions does a software process answer, and what are its four generic activities?
2. State the four values of the Agile Manifesto.
3. List the waterfall phases and one deliverable of each.
4. Give three strengths and three limitations of waterfall. When should it be used?
5. Explain the difference between iterative and incremental development.
6. Describe the four sectors of the spiral model. What makes it different from waterfall?
7. Name RUP's three perspectives and four phases. How many iterations does each phase typically have?
8. Which CMMI components are required, expected and informative? Name the five maturity levels.
9. Explain the four RACI roles and the rule about Accountable.
10. Compare waterfall and RUP.

> [!question]- Short answers
> 1. What, who, when, how; specification, development, validation, evolution (S3).
> 2. Individuals and interactions over processes and tools; working software over comprehensive documentation; customer collaboration over contract negotiation; responding to change over following a plan (S7).
> 3. Requirements (SRS), design (SDD), implementation and unit testing (source code, unit test results), integration and system testing (test reports, UAT sign-off), operation and maintenance (production system, patches) (S20–S24).
> 4. Strengths: simple, documented, clear milestones (also predictable cost, easy dependencies). Limitations: late working software, costly change, risk at the end (also poor fit for uncertainty, little customer involvement). Use with stable, clear requirements (S25–S26).
> 5. Iterative: repeat cycles of activities, refining the product; incremental: deliver the functionality in parts, highest priority first (S28–S29).
> 6. Objective setting, risk assessment, development and validation, planning; it is driven by risk and has no fixed phases (S33–S34).
> 7. Dynamic, static, practical; inception 1–2, elaboration 1–3, construction 2–3, transition 2–3 (S37–S40).
> 8. Goals required, practices expected, work products and sub-practices informative; 1 Performed, 2 Managed, 3 Defined, 4 Quantitatively managed, 5 Optimizing (S46–S49).
> 9. Responsible does the work, Accountable owns and signs off, Consulted gives input, Informed is kept updated; exactly one Accountable per task (S53).
> 10. Both are plan-driven; waterfall runs each phase once in sequence, while RUP's four phases each contain iterations that are small waterfall cycles, so feedback comes earlier (S18, S40).

## References

- Lecture slides: `Software Processes (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 2.
- Barry Boehm, "Get Ready for Agile Methods, with Care", *IEEE Computer*, 2002 (planning spectrum).

[[Library/software-engineering/introduction|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/project-management|Next lecture]]
