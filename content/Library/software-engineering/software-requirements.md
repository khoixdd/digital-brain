---
title: Lecture 4 — Software Requirements
note_id: software-engineering-software-requirements
lang: en
type: article
order: 4
sources:
  - Software Requirements (local teaching source) (slides 1–36)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 4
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
> - **Source.** Lecture slides `Software Requirements (local teaching source)` (36 slides). **(S17)** means "slide 17". Slide 3 is a cartoon and was read as an image. The group exercise (S35) is described but not solved.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/project-management|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/requirements-engineering|Next lecture]]

## Why this lecture matters

Lecture 1 showed that the top reasons projects fail are missing user input and incomplete or changing requirements. A **requirement** says what a system must do or what limits it must respect. If requirements are vague ("the system should be fast"), nobody can build or test against them; if they are missing, the team builds the wrong thing. The lecture opens with a famous cartoon of a tree swing: what the customer explained, what the project leader understood, what the engineer designed, what the programmer wrote, … and what the customer really needed was a simple tyre swing (S3). This lecture gives you the vocabulary to avoid that: **functional** vs **non-functional** vs **domain** requirements, **user** vs **system** requirements, how to turn a vague goal into a **verifiable** requirement, and what goes in a **requirements document**. Exams love asking you to classify a requirement or to rewrite a vague one.

**Roadmap.**

1. What requirements and requirements engineering are (§1).
2. Functional, non-functional and domain requirements (§2).
3. User requirements and how to write them (§3).
4. System requirements and specification notations (§4).
5. The software requirements document (§5).

**Before you start:** [[Library/software-engineering/introduction|Lecture 1]] (specification is the first process activity) and [[Library/software-engineering/software-processes|Lecture 2]] (the SRS in the waterfall model).

## 1. Requirements and requirements engineering

**Requirements engineering (RE)** is the process of establishing the **services** a system provides and the **constraints** on its operation and development (S5). The requirements themselves are descriptions of those services and constraints, generated during RE; they come mainly from the customer (S5).

A requirement can range from a **high-level abstract statement** of a service or constraint to a **detailed functional specification** (S6). Requirements therefore have a **dual function** (S6): the basis for a **bid or contract** (high-level, so that several companies can propose solutions) and the basis for the **development team** (detailed).

There are two levels (S7):

| | User requirements | System requirements |
| --- | --- | --- |
| Level | high-level | low-level, detailed |
| Written in | natural language plus diagrams | structured document |
| Perspective | the user's | the technical one |
| Purpose | stakeholders' understanding | basis for implementation |

The running example is **LIBSYS**, a library system giving a single interface to databases of articles in several libraries; users can search, download and print articles for personal study (S8). One user requirement and its system requirements (S9):

> **User requirement 1.** The software must provide a means of representing and accessing external files created by other tools.
>
> **1.1** The user should be provided with facilities to define the type of external files.
> **1.2** Each external file type may have an associated tool which may be applied to the file.
> **1.3** Each external file type may be represented as a specific icon on the user's display.
> **1.4** Facilities should be provided for the icon representing an external file type to be defined by the user.

> [!question]- Check yourself — two levels
> Why does a contract usually use high-level requirements while developers need detailed ones? *High-level requirements let bidders propose their own solutions; detailed requirements tell the team exactly what to build (S6).*

## 2. Functional, non-functional and domain requirements

Three kinds (S10):

| Kind | States | Examples |
| --- | --- | --- |
| **Functional** | how the system should react to particular inputs and behave in particular situations (its services) | search, download, view documents |
| **Non-functional** | constraints on the services or functions: timing, the development process, standards | response time, reliability, a mandated language |
| **Domain** | requirements that come from the application domain and reflect its characteristics | library standards, copyright rules |

### 2.1 Functional requirements

Functional requirements describe the functionality or services of the system (S11). **Functional user requirements** are high-level statements of what the system should do; **functional system requirements** describe the services in detail (S11). LIBSYS examples (S12):

- "The user shall be able to search either all of the initial set of databases or select a subset from it."
- "The system shall provide appropriate viewers for the user to read documents in the document store."

In principle, requirements should be **complete** (describe every required facility) and **consistent** (no conflicts or contradictions); in practice it is **impossible** to produce a complete and consistent set (S13).

### 2.2 Non-functional requirements

Non-functional requirements define **system properties and constraints**: reliability, performance, storage, usability (S15). They may be **more critical** than functional ones: a system that does everything but is too slow or unsafe may be useless. They can also constrain the **process**, e.g. mandate a programming language or a development method (S15).

Three types (S16):

| Type | Sub-types |
| --- | --- |
| **Product requirements** | usability; efficiency (performance, space); reliability; portability |
| **Organisational requirements** | delivery; implementation; standards |
| **External requirements** | interoperability; ethical; legislative (privacy, safety) |

**Goals vs verifiable requirements** (S17–S18). Non-functional requirements are hard to state precisely, so people often write **goals**: a general intention such as "easy to use". Goals help developers understand the users' intentions, but imprecise requirements are hard to **verify**. A **verifiable** non-functional requirement uses a **measure that can be objectively tested** (S17).

| A system goal (S18) | A verifiable non-functional requirement (S18) |
| --- | --- |
| "The system should be easy to use by experienced controllers and should be organized in such a way that user errors are minimised." | "Experienced controllers shall be able to use all the system functions after a total of two hours training. After this training, the average number of errors made by experienced users shall not exceed two per day." |

> [!note] Supplementary — measures that make a requirement testable
> Typical measures: speed (transactions per second, response time), size (megabytes), ease of use (training time, errors per day), reliability (mean time to failure, availability such as 99.9%), robustness (time to restart after failure), portability (number of target systems). "Search results shall appear within 2 seconds for 95% of queries" can be tested; "search shall be fast" cannot.

### 2.3 Domain requirements

Domain requirements are derived from the **application domain**. They describe characteristics and features that reflect the domain, and may add new functional requirements, constrain existing ones, or specify particular computations (S20). LIBSYS examples (S21):

- **Standards:** "There shall be a standard user interface to all databases which shall be based on the Z39.50 standard."
- **Copyright:** "Because of copyright restrictions, some documents must be deleted immediately on arrival."

Two problems (S22): **understandability** (they are written in the domain's language, which software engineers often do not understand) and **implicitness** (domain specialists know the area so well that they forget to state them).

> [!question]- Check yourself — classify
> Classify each: (a) "A user can reserve a book." (b) "The system shall respond within 2 seconds." (c) "The system shall be written in Java." (d) "Personal data shall be handled according to data-protection law." (e) "Some documents must be deleted on arrival because of copyright." *(a) functional; (b) non-functional, product (performance); (c) non-functional, organisational (implementation); (d) non-functional, external (legislative, privacy); (e) domain (S10, S16, S21).*
>
> Rewrite "the app must be user-friendly" as a verifiable requirement. *For example: "New users shall complete a purchase within 3 minutes without help, and at most 1 in 20 test users shall need assistance" (style of S18).*

## 3. User requirements

User requirements describe functional and non-functional requirements **so that system users can understand them**, using natural language, tables and diagrams (S24).

**Problems with natural language** (S25):

1. **Lack of clarity**: precision is hard without making the text hard to read.
2. **Requirements confusion**: functional and non-functional requirements get mixed up.
3. **Requirements amalgamation**: several requirements are expressed together as one.

**Guidelines for writing requirements** (S26):

1. Use a **standard format** for all requirements.
2. Use **consistent language**: "**shall**" for mandatory requirements, "**should**" for desirable ones.
3. **Highlight** key parts of the requirement.
4. **Avoid computer jargon**: write in plain language that all stakeholders understand.

> [!note] Supplementary — splitting an amalgamated requirement
> "The system shall let members search and borrow books quickly and must be secure" mixes two functions and two non-functional properties. Split it: (1) "A member shall be able to search the catalogue by title, author or ISBN." (2) "A member shall be able to borrow an available book." (3) "Search results shall appear within 2 seconds." (4) "Only logged-in members shall be able to borrow."

## 4. System requirements

**System requirements** are **detailed** specifications of functions and constraints, written from the **technical** perspective of designers, developers and testers, often illustrated with **system models** (use cases, data-flow models), and they are the **basis for design and development** (S28).

**Requirements vs design** (S29). In principle, requirements say **what** the system should do and design says **how**. In practice they are **inseparable**: an architecture may be designed to structure the requirements, and a system that interoperates with other systems generates design requirements (S29).

Alternatives to plain natural language (S30):

| Notation | Description |
| --- | --- |
| **Structured natural language** | standard forms or templates for each requirement |
| **Design description languages** | a programming-like language with abstract features defining an operational model; rarely used now, but useful for interface specifications |
| **Graphical notations** | diagrams with text annotations (early: SADT; now: use-case descriptions and sequence diagrams) |
| **Mathematical specifications** | notations based on finite-state machines or sets; unambiguous, reducing customer–contractor disputes, but most customers do not understand them and are reluctant to sign them as a contract |

> [!question]- Check yourself — notations
> Which notation is unambiguous but hard for customers to accept, and why? *Mathematical (formal) specifications: customers do not understand them, so they are reluctant to accept them as a contract (S30).*

## 5. The software requirements document

The **software requirements document** (often the **SRS**) is the **official statement** of what is required of the developers (S32). It includes both a definition of **user requirements** and a specification of **system requirements**, and it should state **what** the system should do rather than **how** (S32).

The **IEEE / ISO/IEC/IEEE 29148** standard defines a generic structure for a requirements document, to be instantiated for each system; the lecture points to an example SRS structured by that standard (S33).

In practice (S34):

| RUP | Agile (Scrum, XP) |
| --- | --- |
| a vision document (user requirements) and use-case specifications (system requirements) | a vision or objectives document and **user stories** |

Key points (S36): requirements state what the system should do and constrain its operation and implementation; functional requirements are services; non-functional requirements constrain the system or the process; user requirements are high-level and written with natural language, tables and diagrams.

## Exam focus

> [!tip] What an exam is likely to ask
> - **Define requirements engineering** and a requirement; the **dual function** of requirements (S5–S6).
> - **User vs system requirements**: level, language, audience, with an example (S7–S9).
> - **Classify requirements** as functional, non-functional (product / organisational / external) or domain (S10, S15–S16, S20–S21).
> - **Turn a goal into a verifiable non-functional requirement** with measurable values (S17–S18).
> - **Completeness and consistency**: definitions, and why both are impossible in practice (S13).
> - **Problems of domain requirements**: understandability, implicitness (S22).
> - **Problems with natural language** and the four **writing guidelines** ("shall" vs "should") (S25–S26).
> - **Requirements vs design**; the four **specification notations** and their trade-offs (S29–S30).
> - **The requirements document**: what it contains, the IEEE/ISO 29148 standard, RUP vs agile practice (S32–S34).

## Common misconceptions and important distinctions

- **Non-functional ≠ less important**: non-functional requirements may be more critical than functional ones (S15).
- **A goal is not a requirement you can test**: add a measure (S17–S18).
- **"Shall" vs "should"**: mandatory vs desirable (S26).
- **User vs system requirement**: the same need at two levels of detail, for two audiences (S7, S9).
- **Requirements say what, design says how**, although in practice they interact (S29, S32).
- **Domain requirements are often missing** because experts take them for granted (S22).
- **Complete and consistent is the ideal, not the reality** (S13).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| Requirements engineering | establish services and constraints | S5 |
| Dual function | basis for a contract (high-level) and for developers (detailed) | S6 |
| User vs system | high-level natural language vs detailed technical specification | S7–S9 |
| Functional | services: reactions to inputs and situations | S10–S12 |
| Non-functional | properties and constraints; product, organisational, external | S15–S16 |
| Verifiable | goal + measure = testable requirement | S17–S18 |
| Domain | from the application domain; understandability, implicitness | S20–S22 |
| Writing | standard format, shall/should, highlight, no jargon | S25–S26 |
| Notations | structured NL, design languages, graphical, mathematical | S30 |
| Document | official statement of what (not how); ISO/IEC/IEEE 29148 | S32–S34 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **requirement** | a statement of a service the system provides or a constraint on it |
| **requirements engineering** | finding, writing and checking requirements |
| **user requirement** | a high-level statement for users and customers |
| **system requirement** | a detailed, technical statement for developers |
| **functional requirement** | what the system does |
| **non-functional requirement** | how well, or under which limits, it does it |
| **domain requirement** | a requirement imposed by the application area (laws, standards, rules) |
| **verifiable requirement** | a requirement with a measure that can be objectively tested |
| **completeness / consistency** | nothing missing / nothing contradictory |
| **SRS** | software requirements specification: the official requirements document |
| **user story** | a short agile description of a feature from the user's point of view |

## Review questions

1. Define requirements engineering. Where do requirements come from?
2. Explain the dual function of requirements.
3. Compare user and system requirements, using the LIBSYS example.
4. Define functional, non-functional and domain requirements, with one example each.
5. Name the three types of non-functional requirement and two sub-types of each.
6. Why are non-functional requirements often written as goals? How do you make one verifiable?
7. What do complete and consistent mean, and is a complete and consistent set achievable?
8. Name the three problems with natural language and the four writing guidelines.
9. Compare the four alternatives to natural-language specification.
10. What does a software requirements document contain, and what should it avoid?

> [!question]- Short answers
> 1. The process of establishing the services a system provides and its constraints; mainly from the customer (S5).
> 2. A high-level basis for a bid or contract, and a detailed basis for the development team (S6).
> 3. User: high-level, natural language, for stakeholders (requirement 1 on S9); system: detailed, technical, basis for implementation (1.1–1.4) (S7, S9).
> 4. Functional: services ("search a subset of databases"); non-functional: constraints ("respond within 2 seconds"); domain: from the domain ("Z39.50 interface") (S10, S12, S21).
> 5. Product (usability, efficiency, reliability, portability); organisational (delivery, implementation, standards); external (interoperability, ethical, legislative) (S16).
> 6. They are hard to state precisely; add an objective measure, e.g. "two hours of training, at most two errors per day" (S17–S18).
> 7. Complete: all required facilities described; consistent: no contradictions; in practice impossible (S13).
> 8. Lack of clarity, confusion, amalgamation (S25); standard format, consistent shall/should, highlight key parts, avoid jargon (S26).
> 9. Structured NL (templates), design description languages (operational model, rarely used), graphical (use cases, sequence diagrams), mathematical (unambiguous but hard for customers) (S30).
> 10. User and system requirements; it states what the system should do, not how (S32).

## References

- Lecture slides: `Software Requirements (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 4.
- ISO/IEC/IEEE 29148, *Systems and software engineering — Life cycle processes — Requirements engineering*.

[[Library/software-engineering/project-management|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/requirements-engineering|Next lecture]]
