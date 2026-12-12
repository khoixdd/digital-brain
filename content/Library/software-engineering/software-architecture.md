---
title: Lecture 6 — Software Architecture
note_id: software-engineering-software-architecture
lang: en
type: article
order: 6
sources:
  - Software Architecture (local teaching source) (slides 1–59)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 6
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
> - **Source.** Lecture slides `Software Architecture (local teaching source)` (59 slides). **(S15)** means "slide 15". Diagram slides (S5–S7, S26, S29, S33, S35–S36, S39, S45, S48) were read as images. Exercises (S13, S59) are described but not solved.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/requirements-engineering|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/uml-and-c4|Next lecture]]

## Why this lecture matters

Once the requirements are known, the first design question is: what are the **big pieces** of the system and how do they talk to each other? A web shop might have a mobile app, a web server, a payment service and a database; a data pipeline might have a chain of steps that each transform the data. This top-level structure is the **software architecture**. It is decided early, it is expensive to change later, and it largely decides whether the system will be fast, secure, available and maintainable. This lecture defines architecture, explains why it matters and how architectural design decisions are made and recorded, and then walks through the classic **architectural styles** (repository, client–server, layered, MVC, pipes and filters, main program with subroutines, broadcast, interrupt-driven) and the new **agentic** styles for AI agents.

**Roadmap.**

1. What software architecture is (§1).
2. Why architecture matters and how it affects non-functional requirements (§2).
3. Architectural design decisions (§3).
4. Architectural styles (§4).
5. Agentic architecture styles (§5).

**Before you start:** [[Library/software-engineering/software-requirements|Lecture 4]] (non-functional requirements such as performance, security, availability) and [[Library/software-engineering/requirements-engineering|Lecture 5]].

## 1. What software architecture is

Two classic definitions (S3):

- "The architecture of a software system defines that system in terms of **computational components** and **interactions** among those components" (Shaw et al., 1995).
- It "is the structure or structures of the system, which comprise **software elements**, the **externally visible properties** of those elements, and the **relationships** among them" (Bass et al., 2003).

In short, architecture is the **blueprint of components and their connections** (S5): **Architecture = Components + Connectors + Topology** (S6), where components are the computational elements, connectors are the interactions between them, and the topology is the externally visible structure, properties and relationships.

Two words to keep apart (S4): **architectural design** is the design **process** of identifying the sub-systems and how they communicate; the **software architecture** (document) is the **output** of that process.

Architectural design is an **early stage** of design that links requirements engineering and design (S9–S10). It has four steps (S8, S10):

1. **Decompose**: break the system into parts or sub-systems.
2. **Identify**: find the major components and how they communicate.
3. **Decide**: make design decisions and capture their rationale.
4. **Document**: produce a description of the system structure.

The simplest representation is a **block diagram** of boxes and lines, useful for communicating with stakeholders and for project planning (S11). Example (S12), the "Hailua" shop:

```mermaid
flowchart TD
  W[Web Client] -- HTTP/HTTPS --> C[Controller]
  C --> V[View]
  C --> M[Model]
  C --> S[Shipping]
  C --> P[Payment]
  M --> D[(DB)]
```

## 2. Why architecture matters

Why have an architecture (S14, S7)?

- **Stakeholder communication**: a focus of discussion and a shared vocabulary.
- **System analysis**: checking whether the system can meet its **non-functional requirements**, and planning future extensions.
- **Large-scale reuse**: an architecture may be reused across many systems.
- It also manages complexity, shapes quality attributes, coordinates teams, and records **early decisions that are costly to change** (e.g. monolith vs microservices) (S7).

**Architecture decides non-functional requirements** (S15):

| Requirement | Architectural tactic (S15) |
| --- | --- |
| **Performance** | localize critical operations, minimize communication; use large rather than fine-grain components |
| **Security** | a layered architecture with critical assets in the inner layers |
| **Safety** | put safety-critical features in a small number of sub-systems |
| **Availability** | redundant components and fault-tolerance mechanisms |
| **Maintainability** | fine-grain, replaceable components |

These goals **conflict** (S16):

- large-grain components improve **performance** but reduce **maintainability**;
- redundant data improves **availability** but makes **security** harder;
- localizing safety features usually means more communication, so **performance** drops.

> [!question]- Check yourself — architecture and quality
> - What is the difference between architectural design and a software architecture? *The first is the process; the second is its output (S4).*
> - A bank wants its customer data to be hard to reach. Which tactic? *A layered architecture with critical assets in the inner layers (S15).*
> - Why can't you maximize performance and maintainability at the same time? *Performance favours large components with little communication; maintainability favours small replaceable ones (S16).*

## 3. Architectural design decisions

An architecture is the **result of design decisions** made during architectural design: how many components, how they communicate, how they are secured, which languages to use (S18). Each decision has six **elements** (S18): **issue**, **decision**, **assumptions**, **rationale** (reasons), **alternatives**, **implications**.

Examples (S19): use AngularJS for the web front end; React Native for mobile apps; MySQL for the database; MVC on the server side; Java for back-end components; daily backups.

The **rationale** is often not written down. Three kinds of undocumented decision (S20):

1. **implicit**: the architects are not even aware they made a decision;
2. **explicit but undocumented**: aware, but not recorded;
3. **explicit and explicitly undocumented**: the reason is deliberately hidden.

Questions every architect answers (S21): Is there a generic application architecture to reuse? How will the system be distributed? Which styles fit? How is it decomposed into modules? What control strategy? How will the design be evaluated? How should it be documented?

A worked decision (S22):

| Element | Content |
| --- | --- |
| Issue | the system has to be maintainable |
| Decision | a three-tier architecture, using an object-oriented language |
| Rationale | each tier (e.g. interface, logic) can change without affecting the others; OO programs are easier to maintain (per the slide) |
| Alternatives | MVC, service-oriented architecture, n-tier |

> [!question]- Check yourself — decisions
> Name the six elements of a design decision. *Issue, decision, assumptions, rationale, alternatives, implications (S18).*

## 4. Architectural styles

An **architectural style** is a reusable arrangement of architectural elements, a common solution to a particular architectural problem (e.g. MVC, n-tier, service-oriented) (S24). A **design pattern** solves a design problem at a lower level ("micro-architecture") and does **not** address the structure of a whole system; a style is **high-level** design (S24). Knowing styles simplifies defining architectures and reuses proven knowledge; each style is described by its **problem**, **context** and **solution** (S25).

### 4.1 Repository

Independent sub-systems share a **central data store** (S26). Example: tools such as Eclipse, VS Code, MS Word and MySQL Workbench working on a shared project repository on GitHub.

| Advantages (S27) | Disadvantages (S27) |
| --- | --- |
| efficient sharing of large amounts of data | all sub-systems must agree on one data model (a compromise) |
| sub-systems need not care how data is produced | data evolution is difficult and expensive |
| centralized management (backup, security) | no room for specific management policies; hard to distribute efficiently |

### 4.2 Client–server

Data and processing are distributed across components (S28–S30): a set of **stand-alone servers** providing specific services (printing, data management, web), a set of **clients** calling them, and a **network** connecting them. A simple web application has web and mobile clients reaching a web server and database over the internet (S30).

| Advantages (S31) | Disadvantages (S31) |
| --- | --- |
| distributing data is straightforward | no shared data model; sub-systems organize data differently |
| effective use of networked systems; may need cheaper hardware | data interchange may be inefficient |
| easy to add or upgrade servers | redundant management in each server; no central register of names and services |

### 4.3 Layered

The system is organized into **layers**, each providing services to the one above (S32): e.g. view → business logic → model → database. It supports incremental development: when a layer's interface changes, **only the adjacent layer** is affected (S32). Example (S33), a banking app: presentation layer (transfer screen) → business logic layer (check balance, daily limit, OTP) → data access layer (account repository, SQL queries) → database layer (accounts, transactions); requests go down, responses come up.

| Advantages (S34) | Disadvantages (S34) |
| --- | --- |
| separation of concerns | inflexible communication between layers |
| reuse | performance cost of passing through many layers |
| changes to the user interface have less impact | |

**Model–View–Controller (MVC)** separates presentation from processing in web applications (S35): the **Model** handles data and business logic; the **View** generates the user interface from the application state; the **Controller** accepts user input, converts it into commands and updates the model and view. A request (S36): (1) the user clicks a button; (2) the controller receives the HTTP request and decides what to do; (3) the controller asks the model to fetch or update data, the model queries the database and returns the result; (4) the controller passes the data to the view, which renders the page; (5) the view's output is sent back to the user's screen.

### 4.4 Pipes and filters

The system is a series of computational components (**filters**) that each process data independently; data flows between them through **pipes** (S37–S38), from a source (pump) to a sink. Example (S39): store systems (orders DB, POS files) → extract (pull new rows) → clean (deduplicate, fix nulls) → convert currency (USD to VND) → aggregate (sales per store per day) → data warehouse.

| Advantages (S40) | Disadvantages (S40) |
| --- | --- |
| reuse of transformations | needs a common data format along the pipeline |
| intuitive for stakeholders | hard to support event-based interaction |
| easy to add transformations; simple to run sequentially or concurrently | |

### 4.5 Main program with subroutines

A **control** sub-system manages the execution of the others in a **top-down** call hierarchy: control starts at the top and moves down (main program → routines → sub-routines). It suits **sequential** systems (S41–S42).

### 4.6 Broadcast (event-based)

Effective for integrating sub-systems on different computers (S43). Sub-systems **register interest** in specific events; when an event occurs, control goes to the sub-systems that handle it; the control policy is not in the event handler, since each sub-system decides which events interest it (S43–S44). Disadvantage: a sub-system does not know **if or when** its event will be handled (S43). Example (S45): an order service publishes "OrderPlaced" on an event bus; the email (send receipt), inventory (reduce stock), shipping (book courier) and loyalty (add points) services react.

### 4.7 Interrupt-driven

Used in **real-time** systems where a fast response is essential (S46). There are interrupt types, each with a handler; each type is tied to a memory location and a hardware switch. Fast, but complex to program and hard to validate (S46–S47). Example (S48), a microwave: door switch (IRQ 0, highest priority) → magnetron off; timer (IRQ 1, every second) → countdown; keypad (IRQ 2) → store command; an interrupt controller prioritizes the requests.

> [!question]- Check yourself — choose a style
> Which style fits? (a) A nightly job that extracts, cleans, converts and loads sales data. (b) Several apps editing one shared project store. (c) A web app separating UI, request handling and data. (d) A car's airbag controller. (e) Services reacting independently to "order placed". *(a) pipes and filters (S39); (b) repository (S26); (c) MVC / layered (S35); (d) interrupt-driven (S46); (e) broadcast (S45).*
>
> Architectural style vs design pattern? *A style is a high-level structure of a whole system; a pattern solves a smaller design problem inside it (S24).*

## 5. Agentic architecture styles

**Agentic architectures** are design patterns and frameworks for creating and orchestrating **AI agents**, which perform tasks autonomously for users or systems; they matter for distributed decision-making, multi-agent collaboration and dynamic problem solving (S49).

Agentic vs non-agentic (S50):

| Aspect | Agentic | Non-agentic |
| --- | --- | --- |
| Autonomy | high; independent decisions towards goals | acts on direct inputs only |
| Orchestration | frameworks manage multi-step decisions | single tasks (e.g. text generation) |
| Context retention | state kept across tasks (memory) | limited to one interaction |
| Adaptability | learns and adapts from feedback | fixed logic |
| Environment | uses external tools and environments | passive response to prompts |
| Examples | autonomous driving, trading bots, smart homes | chatbots, summarization, basic Q&A |

| Architecture | Idea | Strengths | Weaknesses | Use cases |
| --- | --- | --- | --- | --- |
| **Single-agent** (S51–S52) | one autonomous agent perceives, decides and acts | simple, predictable, fast, cheap | limited scalability, rigid, narrow | simple chatbots, recommendation, specific content |
| **Vertical multi-agent** (S53–S54) | a leader agent directs specialized agents | centralized control, clear delegation | bottleneck, single point of failure | workflow automation, document generation |
| **Horizontal multi-agent** (S55) | equal agents cooperate without a leader | dynamic problem solving, parallelism | coordination problems, slower decisions | brainstorming, complex problem solving |
| **Hybrid** (S56) | combines vertical and horizontal | handles complex and creative tasks | complexity, resource management | organized agent teams, reasoning and acting |

Key points (S57–S58): architecture is the fundamental framework for structuring a system; design decisions produce it; styles are chosen during architectural design; agentic architectures are a new trend; architecture attributes: performance (localize operations), security (layers with critical assets inside), safety (isolate safety-critical components), availability (redundancy), maintainability (fine-grain, self-contained components).

> [!question]- Check yourself — agentic
> A document-generation system has one coordinator agent that assigns sections to writer agents. Which architecture, and what is its main risk? *Vertical; the leader is a bottleneck and a single point of failure (S54).*

## Exam focus

> [!tip] What an exam is likely to ask
> - **Define software architecture** (Shaw; Bass); components, connectors, topology; **architectural design vs architecture document** (S3–S6).
> - **The four steps** of architectural design and the role of block diagrams (S8–S11).
> - **Why architecture matters** (S7, S14).
> - **Architecture and non-functional requirements**: tactic for each, and the **conflicts** between them (S15–S16).
> - **Design decisions**: six elements, examples, three kinds of undocumented decisions; write one decision record (S18–S22).
> - **Style vs design pattern**; problem / context / solution (S24–S25).
> - **Each style**: idea, diagram, advantages, disadvantages, an example: repository, client–server, layered, MVC, pipes and filters, main program, broadcast, interrupt-driven (S26–S48).
> - **Choose a style** for a described system.
> - **Agentic vs non-agentic**; single, vertical, horizontal, hybrid agents (S49–S56).

## Common misconceptions and important distinctions

- **Architectural design (process) ≠ architecture (output)** (S4).
- **Style ≠ design pattern**: whole-system structure vs a local solution (S24).
- **Repository vs client–server**: one shared data model vs separate servers with their own data (S27, S31).
- **Layered: changes affect only the adjacent layer**, but every request pays for passing through the layers (S32, S34).
- **Broadcast: the publisher does not know who reacts or when** (S43).
- **Improving one quality often worsens another** (S16).
- **An undocumented rationale is a real problem**: future maintainers cannot tell why the system is built this way (S20).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| Definition | components + connectors + topology | S3–S6 |
| Design process | decompose, identify, decide, document | S8–S10 |
| Why | communication, analysis of non-functional requirements, reuse | S7, S14 |
| Quality tactics | performance, security, safety, availability, maintainability; conflicts | S15–S16 |
| Decisions | issue, decision, assumptions, rationale, alternatives, implications | S18–S22 |
| Repository | shared central data | S26–S27 |
| Client–server | servers offer services to clients over a network | S28–S31 |
| Layered / MVC | layers of services; model, view, controller | S32–S36 |
| Pipes and filters | chain of transformations | S37–S40 |
| Control styles | main program (top-down), broadcast (events), interrupt-driven (real time) | S41–S48 |
| Agentic | single, vertical, horizontal, hybrid agents | S49–S56 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **software architecture** | the top-level structure: components, their connections and their visible properties |
| **component / connector** | a computational part / the way parts interact |
| **architectural design** | the process of deciding the architecture |
| **design decision rationale** | the reason a design choice was made |
| **architectural style** | a reusable high-level arrangement of components |
| **design pattern** | a reusable solution to a smaller, local design problem |
| **repository** | a shared central data store used by all sub-systems |
| **client–server** | clients request services from servers over a network |
| **layered architecture** | layers, each serving the one above |
| **MVC** | model (data, logic), view (UI), controller (input handling) |
| **pipes and filters** | data flows through a chain of independent transformations |
| **broadcast / event-based** | components react to events they registered for |
| **agentic architecture** | a structure for autonomous AI agents and their orchestration |

## Review questions

1. Give the two definitions of software architecture on S3 and the formula on S6.
2. Distinguish architectural design from the software architecture document.
3. List the four steps of architectural design.
4. Give three reasons why architecture matters.
5. For performance, security, safety, availability and maintainability, give the architectural tactic.
6. Give two conflicts between quality attributes.
7. List the six elements of a design decision and write one example.
8. Compare repository and client–server styles (two advantages, two disadvantages each).
9. Explain MVC and the five steps of a request.
10. Compare vertical and horizontal multi-agent architectures.

> [!question]- Short answers
> 1. Components and their interactions (Shaw); structures of elements, their externally visible properties and relationships (Bass); architecture = components + connectors + topology (S3, S6).
> 2. Design is the process of identifying sub-systems and their communication; the architecture is the resulting description (S4).
> 3. Decompose, identify, decide, document (S8).
> 4. Stakeholder communication, system analysis (non-functional requirements), large-scale reuse (S14).
> 5. Localize operations, large components; layers with critical assets inside; few safety-critical sub-systems; redundancy; fine-grain replaceable components (S15).
> 6. Large components: performance vs maintainability; redundant data: availability vs security; localized safety: safety vs performance (S16).
> 7. Issue, decision, assumptions, rationale, alternatives, implications; e.g. S22's three-tier decision for maintainability (S18, S22).
> 8. Repository: efficient sharing, central management / one compromise data model, hard to distribute. Client–server: easy distribution, easy to add servers / no shared data model, inefficient interchange (S27, S31).
> 9. Model: data and logic; view: UI; controller: input and coordination. Click → controller receives request → model fetches/updates data → view renders → page returned (S35–S36).
> 10. Vertical: a leader directs others (central control, but a bottleneck and single point of failure); horizontal: equal peers (parallel, dynamic, but coordination is hard and decisions slower) (S54–S55).

## References

- Lecture slides: `Software Architecture (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 6.
- Shaw et al. (1995) and Bass et al. (2003), as cited on S3; Bass, Clements and Kazman, *Software Architecture in Practice*, 2nd ed., Addison-Wesley, 2003.

[[Library/software-engineering/requirements-engineering|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/uml-and-c4|Next lecture]]
