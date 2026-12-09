---
title: "Lecture 7 — UML and C4"
note_id: cs300-lecture-7
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "7"
order: 7
sources:
  - "LN07 - UML and C4 Introduction.pdf (slides 1–52)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN07 - UML and C4 Introduction.pdf` (S1–S52); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-6-Software-Architecture|Previous lecture]] · [[Courses/CS300/Lecture-8-Verification-and-Validation|Next lecture]]

## Overview

The lecture introduces UML, then use-case diagrams, class diagrams and C4 architecture views (S1–S52). It makes the requirements/architecture work in Lectures 5–6 precise enough to communicate and inspect.

**Learning objectives:** distinguish a modeling language from a process; interpret use-case arrows, class relationships and multiplicities; select a C4 zoom level for its audience.

## 1. UML and why we model

UML unifies the object-oriented approaches of Booch, Rumbaugh and Jacobson. The historical sequence in S4 leads from their work at Rational to OMG adoption and later revisions. UML is a general-purpose visual **language**, not a development process; it can accompany waterfall, iterative or Agile work (S4–S6).

A model simplifies reality from a perspective. Models support shared understanding, precise requirements, design rationale, traceability, reusable artifacts and exploring alternatives (S7–S8).

S9 groups UML's concepts into building blocks, rules and common mechanisms. Building blocks include structural/behavioral/grouping/annotational things, relationships and diagrams. Rules govern names, scope, visibility, integrity and execution. Mechanisms include specifications, adornments, abstraction/instance distinctions and extensibility.

S10–S11 distinguish structure diagrams (class, object, component, deployment, package, composite structure, profile) from behavior diagrams (use case, activity, state machine and interaction diagrams such as sequence/communication/timing/interaction overview). A class diagram describes static relationships; a sequence diagram describes messages over time. Different questions require different views.

## 2. Use-case diagrams and textual flows

A system boundary separates the system from external actors. An actor represents a role played by a human, system, device or process. A use case is a set of interactions producing an observable result of value, named with a verb phrase (S13–S17).

The diagram identifies behavior and participation; the accompanying specification supplies preconditions, main flow, alternatives/exceptions and outcomes. A scenario is one concrete sequence, analogous to an instance of a class (S18–S19).

| Relationship | Meaning | Direction/notation in S20–S22 |
| --- | --- | --- |
| Association | Actor participates in a use case | Actor–use-case line |
| Generalization | A specialized actor/use case is a kind of the general one | Hollow triangle toward the general element |
| `«include»` | Base incorporates reused behavior | Dashed arrow from base to included use case |
| `«extend»` | Conditional/optional behavior extends a base at an extension point | Dashed arrow from extending use case to base |

Checkout order includes Payment in the source example; Verify shipping address extends Checkout order. Good diagrams group related behavior, limit detail to their purpose and reduce crossing lines (S23).

> [!note] Supplementary — interpret the “stands alone” row carefully
> S21 discusses whether included/extending behavior stands alone. For reasoning about `extend`, check whether the **base** is meaningful without the extension; the extension's insertion point and condition must still be specified. Do not infer that every extending use case is an independently executable user goal. For `include`, the base explicitly incorporates required reused behavior when execution reaches that inclusion. Arrows describe dependency, not chronological order.

## 3. Classes, operations and interfaces

A class describes objects sharing attributes, operations, relationships and meaning (S25–S27). Its compartments show name, data and operations. The notation is `visibility name : Type [= default]` for attributes and `visibility name(parameter : Type) : ReturnType` for operations.

Visibility symbols are **`+` public, `-` private, `#` protected, `~` package**. Abstract classes/operations may use italics or `«abstract»`. An interface names an operation contract without an implementation; realization connects an implementing class to it. Interface boxes and lollipop notation are alternatives (S28).

S29–S32 distinguish:

- **Dependency:** one element uses another; a change to the supplier can affect the client. Dashed arrow points toward the used element.
- **Generalization:** a specific class is a kind of a general class; hollow triangle points to the superclass.
- **Association:** instances are linked; names and role labels clarify meaning.

## 4. Multiplicity and whole–part relationships

Multiplicity is written at an association end and constrains how many instances at that end may be linked to **one instance at the opposite end** (S33). Common values are `1`, `0..1`, `0..*`, `1..*`, `m..n`.

The Person–Company diagram has `1..*` at Person and `0..*` at Company: a company has one or more persons, while a person may work for zero or more companies. Read each end separately.

**Aggregation** has a hollow diamond at the whole and permits weaker whole–part sharing. **Composition** has a filled diamond at the whole with stronger ownership/lifecycle dependency. The source models University–Faculty as composition and Faculty–Lecturer as aggregation (S34). These are assumptions of that example, not universal facts about universities.

> [!note] Supplementary — a small class model
>
> ```mermaid
> classDiagram
>   class ReadingList {
>     +add(reference)
>   }
>   class Entry {
>     +title: String
>   }
>   class Reference {
>     +url: String
>   }
>   ReadingList "1" *-- "0..*" Entry : owns
>   Entry "0..*" --> "1" Reference : describes
> ```
>
> Each Entry belongs to one ReadingList and describes one Reference. A list may be empty; several entries can describe the same reference. Only the Entry ownership is composition; references are not destroyed merely because a list entry is removed.

## 5. Common mechanisms and useful class models

S35–S36 explain textual specifications behind graphical elements, adornments such as visibility, abstraction versus instance and interface versus implementation. Extensibility uses **stereotypes** (`«interface»`), **tagged values** (`{tag=value}`) and **constraints** (`{rule}`).

The hospital model combines Person specialization, Employee subclasses, Patient–Visit multiplicity, Hospital aggregation and a dependency on Prescription (S37). To build a useful model, identify important abstractions, assign responsibilities, derive attributes/operations and refine iteratively. Group related classes into packages and omit details irrelevant to the current question (S38–S39).

## 6. C4: zoom from context to code

C4 uses hierarchical abstractions to make architecture diagrams understandable without requiring full UML notation (S40–S44):

| Level | Scope | Reader/question |
| --- | --- | --- |
| System context | One system, people and external systems | Everyone: where does the system fit? |
| Container | Applications/data stores inside that system | Technical readers: what runs and communicates? |
| Component | Responsibilities inside one container | Architects/developers: how is it decomposed? |
| Code | Classes/interfaces/functions inside a component | Developers: how is that part implemented? |

A **C4 container** is a separately running application or data store, not necessarily a Docker container. A component lives inside a container. C4 is notation-independent but still requires clear names, types and meaning.

S45's hospital context shows patient/doctor/clerk and insurance/pharmacy/email systems. S46 zooms into a Flutter mobile app, React web app, Java/Spring API and PostgreSQL database. S47 zooms into API components such as Appointments, Billing, Prescriptions and Notifications. S48 uses classes inside Prescriptions at code level. Technologies here belong to the source's example, not a prescribed stack.

S44 presents the first three levels as useful for most systems and code diagrams as selective/tool-generated. Choose detail for the audience rather than filling diagrams mechanically.

## 7. Diagram quality and complementary views

Give each diagram a title and scope; label elements with name/type/technology/responsibility; use directional, labeled relationships; state protocols between containers; include a legend and expand jargon (S49).

C4 adds **system landscape** (multiple systems), **dynamic** (runtime collaboration) and **deployment** (mapping containers to infrastructure) views (S50). UML supplies precise class and behavior diagrams, while C4 explains the architectural big picture. They can be used together (S51–S52).

> [!note] Supplementary — check an arrow before adding more boxes
> If an arrow says only “uses,” ask who initiates it, what is exchanged and whether it is a call, data dependency or deployment relationship. A small diagram with explicit meaning is more useful than unexplained detail.

## Common misconceptions and important distinctions

- UML is a language, not a lifecycle methodology.
- A scenario is a concrete path, not another name for the whole use case.
- Include/extend arrows are not workflow arrows.
- Multiplicity is read at the far end relative to one near-end object.
- A C4 component is not automatically a deployable service; a C4 container is not synonymous with Docker.

## Summary

Use-case models explain externally valuable behavior, class models describe static structure and C4 communicates architecture at progressive zoom levels. A diagram's notation, scope and textual explanation must agree.

## Review questions

1. Which way do include and extend arrows point?
2. If Company has `0..*` at its end, what does that say about one Person?
3. Which C4 diagram describes parts inside one API application?
4. Why combine C4 with UML?

> [!question]- Short answers
> 1. Base → included behavior; extending behavior → base.
> 2. That person may be linked to zero or more companies.
> 3. A component diagram; the API application is the container being expanded.
> 4. C4 communicates context and architecture; UML adds precise structural/behavioral detail where useful.

## References

- `LN07 - UML and C4 Introduction.pdf`, S1–S52 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- J. Rumbaugh, I. Jacobson, G. Booch, *The Unified Modeling Language Reference Manual*, 2nd ed., 2004 (credited on S10).
