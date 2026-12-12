---
title: Lecture 5 — Requirements Engineering Processes
note_id: software-engineering-requirements-engineering
lang: en
type: article
order: 5
sources:
  - Requirements Engineering (local teaching source) (slides 1–49)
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
> - **Source.** Lecture slides `Requirements Engineering (local teaching source)` (49 slides). **(S40)** means "slide 40". Slides 2 and 36 were read as images. Team exercises (S37, S49) are described but not solved.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/software-requirements|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-architecture|Next lecture]]

## Why this lecture matters

[[Library/software-engineering/software-requirements|Lecture 4]] described **what** good requirements look like. This lecture describes **how** to get them. The opening comic strip (S2) captures the difficulty: the engineer asks for requirements, the user answers that they cannot say what they need until they know what the software can do. Requirements must be **discovered** by talking to many different people, observing their work and building models, then **checked** with the customer, then **managed** as they change. You will learn the requirements engineering process, feasibility studies, elicitation techniques (interviews, questionnaires, observation, personas, viewpoints), use-case modelling, validation checks, and change management.

**Roadmap.**

1. The requirements engineering process (§1).
2. Feasibility studies (§2).
3. Elicitation and analysis: stakeholders, viewpoints, interviews, questionnaires, observation, user analysis, personas (§3).
4. Modelling requirements with use cases (§4).
5. Requirements validation (§5).
6. Requirements management and change (§6).

**Before you start:** [[Library/software-engineering/software-requirements|Lecture 4]] (user vs system requirements, functional vs non-functional requirements, the requirements document).

## 1. The requirements engineering process

The **RE process** is a set of activities performed to define software requirements (S4). Common activities: **elicitation** (gathering needs from stakeholders), **analysis** (examining and refining them), **validation** (ensuring they meet quality criteria) and **management** (maintaining and controlling them) (S4).

A sequential view (S5):

| Activity | Output |
| --- | --- |
| 1. Feasibility study | feasibility report |
| 2. Requirements elicitation and analysis | system models |
| 3. Requirements specification | user and system requirements |
| 4. Requirements validation | requirements document |

Each activity feeds back into the previous ones as understanding improves, and all outputs flow into the requirements document (S5).

A **spiral view** (S6): three activities (elicitation, specification, validation) are **repeated** in loops that move outward from **business** requirements to **user** requirements to **system** requirements, ending with the system requirements document. The feasibility study and user elicitation sit near the centre, prototyping and reviews in the validation sector.

## 2. Feasibility studies

A **feasibility study** is a short, focused study that decides whether the proposed system is **worthwhile** (S8). It checks whether the system:

- contributes to the organization's objectives;
- can be developed with current technology;
- can be integrated with other systems in use;
- can be developed within budget and schedule;
- can compete with similar systems.

It proceeds in three steps (S9): **information assessment** (what information is needed), **information collection**, **report writing**. Typical questions to people in the organization: What if the system were not implemented? What are the problems with current processes? How will the new system help? What will the integration problems be? Is new technology or new skills needed? What facilities must the system support? The feasibility report can be part of the vision document (S9).

> [!question]- Check yourself — process and feasibility
> - Name the four activities of the RE process and their outputs. *Feasibility study → feasibility report; elicitation and analysis → system models; specification → user and system requirements; validation → requirements document (S5).*
> - Give three questions a feasibility study answers. *Does it support the organization's objectives? Can it be built with current technology, within budget and schedule? Can it be integrated with existing systems? (S8)*

## 3. Elicitation and analysis

### 3.1 Stakeholders and the difficulties

In **elicitation and analysis** (also called requirements discovery), technical staff work with customers to learn the **application domain**, the **services** the system should provide and its **operational constraints** (S11). Many people are involved, called **stakeholders**: end users, customers, managers, engineers, maintainers, operators, domain experts (S11). For an ATM, stakeholders include bank customers, bank managers, representatives of other banks, counter staff, security managers, database administrators, the marketing department, maintenance engineers and banking regulators (S15).

Why analysis is hard (S12):

- stakeholders **don't know what they really want**;
- they express requirements **in their own terms**;
- different stakeholders have **conflicting** requirements;
- **organizational and political** factors influence the requirements;
- requirements **change** during analysis; new stakeholders appear and the business environment changes.

Four activities, repeated (S13):

1. **Requirements discovery**: interact with stakeholders to discover their requirements.
2. **Classification and organization**: group related requirements into coherent clusters.
3. **Prioritization and negotiation**: rank requirements and resolve conflicts.
4. **Requirements documentation**: write them down.

Discovery gathers information about the proposed and existing systems from documentation of similar systems, observation, existing procedures and reports, and other materials (S14).

### 3.2 Viewpoints

**Viewpoints** structure the requirements by the perspectives of different stakeholders; there is no single correct way to analyse requirements, so multi-perspective analysis matters (S16). Three types (S17):

| Type | Who / what | ATM example |
| --- | --- | --- |
| **Interactor** | people or systems that interact directly with the system | the customer, the account database |
| **Indirect** | stakeholders who do not use the system but influence the requirements | management, security staff |
| **Domain** | domain characteristics and constraints | standards for inter-bank communication |

Viewpoints are identified from: providers and receivers of services; systems that interact directly; regulations and standards; sources of business and non-functional requirements; the engineers who develop and maintain the system; marketing and other business viewpoints (S18). The LIBSYS hierarchy (S19): **indirect** (library manager, finance, article providers), **interactor** (users: students, staff, external users; library staff: system managers, cataloguers), **domain** (UI standards, classification system).

### 3.3 Interviews, questionnaires and observation

**Interviews** (S20–S21): the RE team questions stakeholders about the existing and the planned system. Types: **closed / structured** (prepared questions), **open / unstructured** (no agenda, issues explored freely), **mixed**. Effective interviewers avoid asking "What do you want?", mix closed and open questions, prompt the interviewee with proposals, understand the stakeholders' roles and how they interact with the system, and keep an open mind with no preconceived ideas and a willingness to listen (S21).

**Questionnaires** (S22–S23) can be distributed on paper, by email or on the web (e.g. Google Forms) to large populations; questions can be closed (easier to analyse, even by computer) or open. Online questionnaires: answers arrive quickly, go straight into a database, take less time to analyse, and errors are easy to correct; problems are sampling when the population size is unknown, stopping people from answering twice, and delayed responses (S23).

**Observation** (S24): **direct** (in the field or in a controlled environment; the **think-aloud** protocol where users say what they are doing while they do it; the observer can ask probe questions, though probing and thinking aloud affect performance) or **indirect** (tracking activities: location and movement, interaction logging, timers).

### 3.4 User analysis and personas

**User analysis** identifies and describes the users (S25–S26): their characteristics (age, gender, culture, language, computer and domain experience, usage frequency, physical limitations, education, motivation, work environment, social status), their environment, the major goals of their job, user roles (e.g. buyer, seller), preferences and relationships.

A **user persona** is a **semi-fictional** representation of a target user, built from real data and insights (S27). It helps the team empathize with users, understand their needs and make better design decisions. It includes a name, demographics, goals, frustrations, behaviours and a picture (S27). Example (S28): Thuý Hà, 23, college graduate, earning 18 million VND a month; goal: save time on social networks and when searching for beauty products; behaviour: uses her phone often, likes shopping; frustration: spends too much time finding suitable products.

> [!question]- Check yourself — elicitation
> - Why should an interviewer avoid asking "What do you want?" *Stakeholders often do not know, or answer in their own terms; specific questions and proposals work better (S12, S21).*
> - Classify for an ATM: the bank's security manager; the inter-bank communication standard; the customer. *Indirect; domain; interactor (S17).*
> - What is a persona, and is it a real person? *A semi-fictional user built from real data; not a single real person (S27).*

## 4. Modelling requirements with use cases

The **use case model** shows the system as seen by end users, analysts and testers; use case diagrams are usually part of the requirements specification, accompanied by **use case specifications** (S29). Main elements: **actors**, **use cases**, **relationships** (S29).

An **actor** represents an external person, process or thing that interacts with the system; it is a **role**, not a person: one person can play several roles, and many users with the same role are one actor (S30). Actors can be generalized ("Doctor is a kind of Employee") (S30).

A **use case** describes a set of sequences of actions performed by an actor to produce an **observable result of value** to that actor (S31), e.g. "Checkout order" gives the customer an order confirmation. It specifies **what** the system does, not **how**: it shows external behaviour and hides internal structure (S32).

A use case's behaviour is a **flow of events**: one **main (basic) flow** plus **alternative flows**: regular variants (add more products), odd cases (products out of stock) and exceptions (payment failed) (S33). A **scenario** is one specific sequence of events, an **instance** of a use case: e.g. normal checkout; products out of stock; payment failed (S34). A scenario may describe the starting situation, the normal flow, what can go wrong, concurrent activities and the final state (S35).

**Relationships** (S36):

| Relationship | Between | Example (S36) |
| --- | --- | --- |
| **Association** | actor and use case | Customer — Checkout order |
| **Generalization** | general and specific use cases | Pay by credit card, Pay by cash → Payment |
| **Include** | use cases; the base use case **always** uses the included one | Checkout order «include» Payment (arrow from base to included) |
| **Extend** | use cases; the extension **optionally** adds behaviour to the base | Verify shipping address «extend» Checkout order (arrow from extension to base) |

```mermaid
flowchart LR
  C[Customer] --- CO([Checkout order])
  CO -. include .-> P([Payment])
  V([Verify shipping address]) -. extend .-> CO
  CC([Pay by credit card]) --> P
  CA([Pay by cash]) --> P
```

> [!note] Supplementary — include vs extend
> **Include**: the base cannot complete without the included behaviour; checking out always involves paying. **Extend**: the base is complete on its own; the extension adds behaviour only in some situations, e.g. verifying the address only for a new address. Note the arrow directions: include points from the base, extend points to the base.

> [!question]- Check yourself — use cases
> - What is the difference between a use case and a scenario? *A use case is a set of possible sequences; a scenario is one specific sequence, an instance of the use case (S34).*
> - "Log in" is required by "Place order", "View history" and "Edit profile". Which relationship? *Include: each base always needs it (S36).*
> - "Apply discount code" happens only sometimes during checkout. Which relationship and arrow direction? *Extend, with the arrow from "Apply discount code" to "Checkout order" (S36).*

## 5. Requirements validation

**Validation** checks that the requirements describe what the customer **really wants** (S39). Requirements errors are expensive: they cause problems in design, code and testing, and fixing an error after delivery costs **much more** than fixing it early (S39).

Five checks (S40):

| Check | Question |
| --- | --- |
| **Validity** | does the system provide the functions that best support the customer's needs? |
| **Consistency** | are there conflicting requirements? |
| **Completeness** | are all functions required by the customer included? |
| **Realism** | can the requirements be implemented with the available budget and technology? |
| **Verifiability** | can the requirements be checked (tested)? |

Techniques (S41): **requirements reviews** (systematic manual analysis, the most common), **prototyping** (an executable model to check the requirements with users) and **test-case generation** (writing tests for requirements to check they are testable). Reviews should be held regularly while requirements are being defined, involve analysts, designers, developers and testers, and can be formal or informal; good communication resolves problems early (S42).

> [!question]- Check yourself — validation checks
> Which check fails? (a) "The report shall be generated instantly." (b) Requirement 3 says guests can book, requirement 9 says only members can book. (c) The client needs refunds, but no requirement mentions them. (d) "Recognize every face in a 10-million-photo archive within 1 ms on a phone." *(a) verifiability; (b) consistency; (c) completeness; (d) realism (S40).*

## 6. Requirements management

**Requirements management** is the process of managing **changing** requirements during the project (S44). New requirements emerge because business needs change, requirements are inevitably incomplete and inconsistent, and the system becomes better understood (S44). Reasons for change (S45): new or changed business needs; better understanding of the system; changing priorities from different viewpoints; business and technical environments that change during the project.

**Change management**, performed throughout the project (S46):

```mermaid
flowchart LR
  A[Change request] --> B[Change analysis and costing]
  B --> D{Approved?}
  D -- Yes --> E[Change implementation]
  D -- No --> F[Rejected]
```

1. **Change request**: from customers, users or the team.
2. **Change analysis and costing**: assess the effect on other requirements and the cost.
3. **Change implementation** (if approved): modify the requirements and affected documents, then the design, code and tests.

Key points (S47–S48): the RE process includes feasibility, elicitation and analysis, specification and management; elicitation is iterative; systems have many stakeholders with different requirements; social and organizational factors matter; validation checks validity, consistency, completeness, realism and verifiability; business change makes requirement change inevitable; management includes planning and change management.

## Exam focus

> [!tip] What an exam is likely to ask
> - **The RE process**: activities and outputs; the spiral view (S4–S6).
> - **Feasibility study**: what it checks and the questions it asks (S8–S9).
> - **Why elicitation is hard** (five problems) and its **four activities** (S12–S13).
> - **Stakeholders** for a given system (e.g. an ATM) (S11, S15).
> - **Viewpoints**: interactor, indirect, domain, with examples; a viewpoint hierarchy (S16–S19).
> - **Interviews** (closed, open, mixed; good practice), **questionnaires** (pros and cons), **observation** (think-aloud) (S20–S24).
> - **User analysis and personas** (S25–S28).
> - **Use cases**: actor, use case, scenario, main and alternative flows; **include vs extend vs generalization**; draw a small use-case diagram (S29–S36).
> - **The five validation checks** and three validation techniques (S40–S42).
> - **Why requirements change** and the **change management** steps (S44–S46).

## Common misconceptions and important distinctions

- **Elicitation is not just asking "what do you want?"**: stakeholders often cannot say (S2, S12, S21).
- **An actor is a role, not a person** (S30).
- **Use case ≠ scenario**: a set of sequences vs one sequence (S34).
- **Include ≠ extend**: always needed vs optional; arrows in opposite directions (S36).
- **Validation (right requirements) ≠ verifiability (testable requirements)**: verifiability is one of the five validation checks (S40).
- **A persona is semi-fictional**, built from real data (S27).
- **Requirement change is normal**, so it must be managed, not prevented (S44–S46).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| RE process | feasibility, elicitation and analysis, specification, validation; management throughout | S4–S6 |
| Feasibility | is the system worthwhile? | S8–S9 |
| Elicitation | stakeholders; discovery, classification, prioritization, documentation | S11–S15 |
| Viewpoints | interactor, indirect, domain | S16–S19 |
| Techniques | interviews, questionnaires, observation, user analysis, personas | S20–S28 |
| Use cases | actors, use cases, flows, scenarios; association, generalization, include, extend | S29–S36 |
| Validation | validity, consistency, completeness, realism, verifiability; reviews, prototyping, tests | S39–S42 |
| Management | change request → analysis and costing → implementation | S44–S46 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **feasibility study** | a short study deciding whether a system is worth building |
| **elicitation** | discovering requirements from stakeholders and other sources |
| **stakeholder** | anyone affected by or influencing the system |
| **viewpoint** | a stakeholder perspective used to organize requirements |
| **think-aloud protocol** | users say what they are doing while they do it |
| **persona** | a semi-fictional user profile built from real data |
| **actor** | a role (person, system or process) that interacts with the system |
| **use case** | a set of action sequences giving an actor a valuable result |
| **scenario** | one concrete sequence of events; an instance of a use case |
| **include / extend** | always-used sub-behaviour / optional added behaviour |
| **requirements validation** | checking that the requirements describe what the customer wants |
| **change management** | a controlled process for requesting, assessing and making changes |

## Review questions

1. List the activities of the RE process and their outputs.
2. What does a feasibility study check? Give three questions it asks.
3. Why is requirements elicitation difficult? Give four reasons.
4. Name the four activities of elicitation and analysis.
5. Define the three viewpoint types, with examples for an ATM.
6. Compare closed, open and mixed interviews; give two tips for effective interviews.
7. What are the advantages and problems of online questionnaires?
8. Define actor, use case and scenario. How do main and alternative flows differ?
9. Explain include and extend, with the slide examples.
10. Name the five validation checks and the three steps of change management.

> [!question]- Short answers
> 1. Feasibility study (feasibility report), elicitation and analysis (system models), specification (user and system requirements), validation (requirements document) (S5).
> 2. Whether the system is worthwhile: supports objectives, uses current technology, integrates, fits budget and schedule, can compete; e.g. "What if it weren't built?", "What are current problems?", "Is new technology needed?" (S8–S9).
> 3. Stakeholders don't know what they want, use their own terms, conflict; political factors; requirements change (S12).
> 4. Discovery; classification and organization; prioritization and negotiation; documentation (S13).
> 5. Interactor (customer, account database), indirect (management, security staff), domain (inter-bank standards) (S17).
> 6. Closed: prepared questions; open: no agenda; mixed: both. Avoid "What do you want?", mix question types, keep an open mind (S20–S21).
> 7. Fast responses, direct database entry, faster analysis, easy error correction; sampling with unknown populations, multiple responses, delays (S23).
> 8. Actor: a role interacting with the system; use case: action sequences giving the actor a result of value; scenario: one instance. The main flow is the normal path; alternative flows are variants, odd cases and exceptions (S30–S34).
> 9. Include: base always uses it (Checkout order includes Payment); extend: optional addition (Verify shipping address extends Checkout order) (S36).
> 10. Validity, consistency, completeness, realism, verifiability (S40); change request, analysis and costing, implementation (S46).

## References

- Lecture slides: `Requirements Engineering (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 4.

[[Library/software-engineering/software-requirements|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-architecture|Next lecture]]
