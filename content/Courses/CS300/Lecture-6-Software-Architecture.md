---
title: "Lecture 6 — Software Architecture"
note_id: cs300-lecture-6
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "6"
order: 6
sources:
  - "LN06 - Software Architecture.pdf (slides 1–59)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN06 - Software Architecture.pdf` (S1–S59); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-5-Requirements-Engineering|Previous lecture]] · [[Courses/CS300/Lecture-7-UML-and-C4|Next lecture]]

## Overview

Architecture connects requirements to high-level structure: components, externally visible properties and relationships (S3–S10). The lecture proceeds from architectural decisions to reusable styles and then agentic architectures. Familiarity with requirements and non-functional constraints is the main prerequisite.

**Learning objectives:** describe components and connectors; justify decisions with trade-offs; compare the styles in the slides; distinguish single-agent, vertical, horizontal and hybrid coordination.

## 1. Architecture and architectural design

A component performs part of a computation; connectors enable interaction. The arrangement and visible properties form the system structure. Architectural design decomposes the system, chooses major components and communication and records decisions and rationale. An architecture description is an output of that process, not the process itself (S3–S11).

S12's web example connects a client over HTTP/HTTPS to a controller, view, model and database, with external payment/shipping services. A box-and-line diagram supports discussion and planning only when the reader can interpret what its elements and relationships mean.

Architecture supports stakeholder communication, system analysis and reuse (S14). It influences quality (S15–S16):

| Concern | Strategy discussed | Trade-off to examine |
| --- | --- | --- |
| Performance | Localize critical work, reduce communication | Large components can reduce maintainability |
| Security | Put critical assets behind layers | Additional boundaries affect interaction |
| Safety | Isolate safety-critical behavior | Isolation can require additional communication |
| Availability | Add redundancy and fault-tolerance mechanisms | Replicated data complicates security/management |
| Maintainability | Use replaceable, fine-grained components | More interfaces and communication |

These are design heuristics from the lecture, not automatic proofs that an architecture meets a requirement.

## 2. Decisions and rationale

S18–S22 describe a decision using **issue, decision, assumptions, rationale, alternatives and implications**. Questions include distribution, decomposition, control, suitable styles, evaluation and documentation.

Undocumented decisions may be implicit, explicit but unrecorded, or deliberately left undocumented (S20). Losing the rationale makes later revision harder even if the resulting diagram survives.

> [!note] Supplementary — an illustrative decision record
> **Issue:** keep a reading-list application maintainable. **Decision:** separate presentation, application rules and persistence behind interfaces. **Assumption:** a small team with modest traffic. **Alternative:** put all behavior in page handlers. **Rationale:** separate reasons for change. **Consequence:** additional interfaces and tests are required. This is a study example, not a design for a course project.
>
> S22 suggests an object-oriented choice as part of a maintainability example. Its rationale is context-specific: a programming paradigm alone cannot guarantee maintainability.

## 3. Data and distribution styles

An architectural style gives a reusable arrangement for a problem and context. A design pattern usually addresses a smaller design problem rather than the whole system structure (S24–S25).

**Repository** centralizes a shared data model used by independent subsystems (S26–S27). It makes large-data sharing and centralized backup/security convenient, but participants must agree on a model. Schema evolution, distribution and different local policies become difficult.

**Client–server** has clients requesting services from stand-alone servers over a network. S29–S30 show database, web and print servers, then web/mobile clients accessing a web server and database. Adding/upgrading servers is straightforward in the illustrated model, but independent data organizations can make interchange and management harder (S28–S31).

**Layered** architecture gives each layer a set of services (S32–S34). The banking example passes requests through presentation, business logic, data access and database. Separation supports reuse and local changes; rigid layer traversal can add overhead.

**MVC** separates Model (state/business rules), View (presentation) and Controller (input/routing). In S35–S36, a client request reaches the controller, the model accesses/processes data, and the view renders the result. MVC describes responsibilities; it need not prescribe three separate machines.

> [!note] Supplementary — styles can coexist
> A web client and server describe distribution; layers describe internal dependencies; MVC separates UI-related roles. These views can describe different aspects of the same application without being competing labels.

## 4. Transformation and control styles

**Pipes and filters** composes independent transformations connected by data streams. S39's store-data pipeline extracts, cleans, converts currency and aggregates before loading a warehouse. Filters are reusable and extensible, but need compatible formats and are less natural for event-driven interaction (S37–S40).

**Main program with subroutines** centralizes control in a top-down call hierarchy and fits sequential processing (S41–S42).

**Broadcast** lets subsystems subscribe to events; an event/message handler routes notifications without encoding every subscriber's policy. S45's OrderPlaced event reaches email, inventory, shipping and loyalty services. Publishers may not know whether or when handling completes (S43–S45).

**Interrupt-driven** control assigns handlers to interrupt types for fast responses. S48 illustrates a door switch, timer and keypad through a priority controller to handlers. Fast response comes with concurrency/control complexity and difficult validation (S46–S48).

> [!note] Supplementary — redraw a pipeline with explicit meanings
>
> ```mermaid
> flowchart LR
>   A["Source: records"] -->|batch| B["Filter: validate"]
>   B -->|valid records| C["Filter: aggregate"]
>   C -->|summary| D["Sink: report"]
> ```
>
> Each arrow carries data in an agreed format. An event-bus diagram instead emphasizes notifications and independently reacting consumers.

## 5. Agentic architecture styles

S49–S56 introduce architectures that coordinate agents acting toward goals. The lecture contrasts autonomous, multi-step, stateful interaction with isolated prompt-response tasks. Its table is an illustrative contrast, not a universal classification of all non-agentic software.

| Style | Coordination | Strengths in slides | Weaknesses in slides |
| --- | --- | --- | --- |
| Single agent | One agent performs the task | Simplicity, speed, lower coordination cost | Bottleneck and limited breadth |
| Vertical multi-agent | Leader delegates to specialized agents | Clear control and delegation | Leader bottleneck/single point of failure |
| Horizontal multi-agent | Peers coordinate without a leader | Parallel, flexible problem solving | Coordination difficulty and slower agreement |
| Hybrid | Combines hierarchical and peer coordination | Handles mixed complex/creative work | Complexity and resource management |

The slide examples include workflow automation, document generation, brainstorming and complex reasoning. These are architectural possibilities, not evidence that a multi-agent system is always better.

> [!note] Supplementary — autonomy does not remove engineering obligations
> Keep tool permissions, state ownership, stopping conditions, failure handling and evaluation explicit. A system can retain state without being agentic, and an agent does not automatically learn or self-correct correctly. The lecture's broad contrast should not be read as a guarantee of safety or reliability.

## Common misconceptions and important distinctions

- Architecture is more than a list of technologies.
- A style expresses structure; a decision record explains why it was chosen.
- Layer, deployment tier and MVC role are different concepts.
- A broadcast notification is not proof that every consumer completed its work.
- Adding agents introduces coordination requirements as well as capacity.

## Summary

Architectural design turns requirements into explicit structures and trade-offs. Repository, client–server, layered/MVC, pipeline and event/control styles solve different problems and may be combined. Agentic systems retain the need for clear responsibilities and interfaces.

## Review questions

1. What should be recorded besides a design decision?
2. What makes repository schema evolution costly?
3. Why is a pipeline less natural for arbitrary event interaction?
4. What is the main trade-off of a leader in a multi-agent system?

> [!question]- Short answers
> 1. Issue, assumptions, rationale, alternatives and implications.
> 2. Many participants depend on the same shared data model.
> 3. A pipeline expects ordered transformations and agreed data formats rather than independently triggered reactions.
> 4. Clear delegation/control versus a coordination bottleneck and single point of failure.

## References

- `LN06 - Software Architecture.pdf`, S1–S59 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
