---
title: Lecture 7 — UML and the C4 Model
note_id: software-engineering-uml-and-c4
lang: en
type: article
order: 7
sources:
  - UML and C4 Introduction (local teaching source) (slides 1–52)
reading: J. Rumbaugh, I. Jacobson, G. Booch, The Unified Modeling Language Reference Manual, 2nd ed.; Simon Brown, The C4 model (c4model.com)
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
> - **Source.** Lecture slides `UML and C4 Introduction (local teaching source)` (52 slides). **(S33)** means "slide 33". Use case material overlaps with [[Library/software-engineering/requirements-engineering|Lecture 5]]; this deck adds the include/extend comparison and class diagrams.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/software-architecture|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/verification-and-validation|Next lecture]]

## Why this lecture matters

Code is too detailed to discuss a design with a team, and a vague sketch of "boxes and lines" leaves every reader guessing what a box or an arrow means. **UML** (the Unified Modeling Language) is a standard visual language whose symbols have precise meanings: a **use case diagram** shows what the system does for its users, and a **class diagram** shows what the system is made of. The **C4 model** complements it with four zoom levels for explaining an architecture, from the whole system in its environment down to the code. Drawing and reading these diagrams (actors, include/extend, classes, visibility, multiplicity, aggregation vs composition, the four C4 levels) is a standard exam task.

**Roadmap.**

1. What UML is, why we model, and UML's building blocks (§1).
2. Use case diagrams (§2).
3. Class diagrams (§3).
4. The C4 model (§4).

**Before you start:** [[Library/software-engineering/requirements-engineering|Lecture 5]] (actors, use cases, scenarios) and [[Library/software-engineering/software-architecture|Lecture 6]] (components and connectors). Basic object-oriented ideas (class, object, inheritance) help for §3.

## 1. Introduction to UML

### 1.1 What UML is

**UML** is a general-purpose modelling language for **analysing, designing and documenting** software systems (S4). It unifies the object-oriented methods of Grady Booch, James Rumbaugh and Ivar Jacobson at Rational Software (now IBM): Booch and Rumbaugh began in 1994, Jacobson joined in 1995, the **OMG** (Object Management Group) adopted UML 1.1 as a standard in **1997**, UML 2.0 was a major revision in 2005, and UML 2.5.1 (2017) is current; it is also published as ISO/IEC 19505 (S4).

Objectives (S5): open and general-purpose (non-proprietary, any kind of software); good practice built in; complete coverage of the concepts needed to describe a system; **process-independent**. Above all, **UML is a language, not a process**: it tells you how to write a model down, not which steps to follow, and it can be used with waterfall, iterative or agile development (S5).

UML is used for (S6): **visualizing** (structure and behaviour as pictures, one shared understanding), **specifying** (requirements and design decisions without ambiguity), **constructing** (mapping models to code and code back to models) and **documenting** (requirements, architecture, design, tests, releases).

### 1.2 Models

A **model** is a simplified representation of a thing from a specific perspective: it keeps what matters for that perspective and deliberately ignores the rest (S7). Software models can be process, object, use case, relationship or class models, written as text, diagrams or pictures (S7). Models help to capture requirements precisely, link requirements to design, record design decisions, produce reusable artifacts, organize large systems and explore alternatives cheaply (S8).

### 1.3 The conceptual model and the diagrams

UML's conceptual model (S9):

- **Building blocks**: **things** (structural, behavioural, grouping, annotational), **relationships** (dependency, association, generalization, realization), **diagrams** (class, object, use case, sequence, activity, …).
- **Rules** for names, scope, visibility, integrity and execution.
- **Common mechanisms**: specifications (the text behind each symbol), adornments (extra detail such as visibility), common divisions (abstraction vs instance, interface vs implementation), extensibility (stereotypes, tagged values, constraints).

Views and diagrams (S10):

| Area | View | Diagram |
| --- | --- | --- |
| Structural | static view | class diagram |
| | use case view | use case diagram |
| | implementation view | component diagram |
| | deployment view | deployment diagram |
| Dynamic | state machine view | state machine diagram |
| | activity view | activity diagram |
| | interaction view | sequence diagram, communication diagram |
| Model management | model management view | class diagram (packages, subsystems) |

UML 2 groups diagrams into **structure diagrams** (static: what the system is made of: class, object, component, deployment, package, composite structure, profile) and **behaviour diagrams** (dynamic: what it does: use case, activity, state machine, and the interaction diagrams sequence, communication, timing, interaction overview) (S11). UML 2 renamed the collaboration diagram to **communication diagram** and the statechart to **state machine diagram** (S11).

> [!question]- Check yourself — UML basics
> - Is UML a development process? *No: it is a language for writing models; it works with any process (S5).*
> - Name the four purposes of UML. *Visualizing, specifying, constructing, documenting (S6).*
> - Is a use case diagram a structure or a behaviour diagram? A class diagram? *Behaviour; structure (S11).*

## 2. Use case diagrams

A use case diagram models the **use case view** as seen by end users, analysts and testers; it is usually part of the requirements specification, with a textual specification for each use case; its elements are **actors**, **use cases**, **relationships** and the **system boundary** (S13). Benefits (S14): it captures and visualizes functional requirements, connects requirements to design, implementation and testing, helps users talk with the team, makes functionality easy to identify, and supports validation and testing. It is the **second most used** UML diagram, after the class diagram (S14).

An **actor** is anything external that interacts with the system (person, other system, device, process); it is a **role**, not an individual; one person can play several roles; many users with the same role are one actor; actors can be generalized: a Doctor is an Employee and inherits every association of Employee (S15).

A **use case** describes a set of action sequences an actor performs with the system to obtain an **observable result of value**; name it with a **verb phrase** from the actor's point of view ("Checkout order") (S16). Use cases describe **what** is visible from outside, not **how** (internal structure, algorithms, storage, design decisions) (S17).

Flows of events (S18): one **main (basic) flow**, the normal successful path, and **alternative flows**: regular variants (add more products), odd cases (products out of stock), exceptions (payment failed). A **scenario** is one concrete sequence, an instance of the use case; **use case : scenario is like class : object** (S19). Examples (S19): Lan buys two books and pays by card, order confirmed; Minh adds a third item and pays cash on delivery; An pays by card, the bank declines, no order is placed.

Relationships (S20): **association** (actor–use case), **generalization** (general and specific use cases: Payment ← Pay by card, Pay by cash), **include** (the base always uses another), **extend** (optional behaviour added to a base).

**Include vs extend** (S21):

| | «include» | «extend» |
| --- | --- | --- |
| Arrow | base - - -> included use case | extending use case - - -> base |
| How behaviour is added | the base **explicitly** incorporates the included behaviour | the base **implicitly** incorporates the extension, at an extension point the extension specifies |
| Stands alone? | the included use case is not complete on its own | the extending use case may stand alone |
| Does the base know? | yes | no |
| Typical use | factor out behaviour shared by several use cases | add optional, conditional or exceptional behaviour |

Two examples (S22): online shopping: Checkout order «include» Payment; Verify shipping address «extend» Checkout order. Web browser: Load and display web page «include» Show images; Read web page aloud «extend» Load and display web page.

> [!note] Supplementary — reading the "stands alone" row
> The row on S21 contrasts the two relationships; it does not mean every extending use case can run by itself in the real system. The safe reading: an included fragment exists to be part of its bases, while an extension describes behaviour that makes sense separately and is inserted into the base only when its condition holds.

Good practice (S23): each use case is an identifiable, reasonably atomic behaviour; common behaviour moves into included use cases, variations into extending ones; a readable diagram shows only the actors and use cases essential to one aspect, minimizes crossing lines and groups related elements.

> [!question]- Check yourself — use case diagrams
> - "Read web page aloud" is added to "Load and display web page" only when the user turns it on. Which relationship, and which way does the arrow point? *«extend», from "Read web page aloud" to "Load and display web page" (S21–S22).*
> - Does the base use case know about an extension? About an included use case? *No; yes (S21).*
> - Complete: use case : scenario = class : ___. *Object (S19).*

## 3. Class diagrams

The **class diagram** is the most used UML diagram; it shows classes, interfaces, relationships and common mechanisms (S25).

### 3.1 Classes, attributes, operations, visibility

A **class** describes a set of objects sharing attributes, operations, relationships and semantics; it represents a thing in the problem or solution domain; it is drawn as a rectangle with three compartments: **name**, **attributes**, **operations** (S26). Abstract classes and operations are shown in italics or marked «abstract» (S26).

Syntax (S27):

- attribute: `visibility name : Type [= default]`, e.g. `-baseSalary : float`;
- operation: `visibility name(param : Type) : ReturnType`, e.g. `+calcSalary(year : int) : float`.

| Symbol | Visibility | Accessible from |
| --- | --- | --- |
| `+` | public | any class |
| `-` | private | only the class itself |
| `#` | protected | the class and its subclasses |
| `~` | package | classes in the same package |

An **interface** is a named set of operations with no implementation; a class that implements it **realizes** it (S28). Notation: the **lollipop** (a small circle with the name) or a class box marked «interface» with a realization arrow (dashed line, hollow triangle) (S28). Example: Doctor realizes Diagnosis (`+basicExamine()`, `+takeXray()`, `+takeMRI()`).

### 3.2 Relationships

Three main kinds (S29):

| Relationship | Notation | Meaning | Example |
| --- | --- | --- | --- |
| **Dependency** | dashed line, open arrow | one class **uses** another; a change to the used class may affect the user | Patient uses Prescription |
| **Generalization** | solid line, hollow triangle | a specific class **is a kind of** a general class | Doctor is a kind of Employee |
| **Association** | solid line (plain, aggregation, composition) | objects of one class are **connected** to objects of another | Hospital has Employees |

- **Dependency** (S30): typical causes are an operation calling another class's operation, or a class appearing as a parameter type (`+fill(p: Prescription)`); it is the **weakest** relationship.
- **Generalization** (S31): the subclass inherits the attributes, operations and relationships of the superclass; read "is a kind of". Person → Employee, Patient; Employee → Doctor, Nurse, Clerk, each overriding `calcSalary`.
- **Association** (S32): typically one object holds references to the other; it can have a **name** ("works for ▸") and a **role** at each end (employee, employer).

**Multiplicity** says how many objects can be linked at each end (S33):

| Notation | Meaning |
| --- | --- |
| `1` | exactly one |
| `0..1` | zero or one |
| `*` or `0..*` | zero or more |
| `1..*` | one or more |
| `m..n` | from m to n |

Reading example (S33): Person (`1..*`) works for Company (`0..*`): a company employs **one or more** persons (the `1..*` sits at the Person end) and a person works for **zero or more** companies.

**Aggregation and composition** are whole–part associations; the **diamond sits at the whole** (S34):

| | Composition (filled diamond) | Aggregation (hollow diamond) |
| --- | --- | --- |
| Ownership | a part belongs to exactly one whole | weaker; parts can be shared |
| Lifetime | the part's lifetime is bound to the whole | parts can outlive the whole |
| Example | University ◆— Faculty: a faculty cannot exist without its university | Faculty ◇— Lecturer: a lecturer exists independently and may belong to several faculties |

```mermaid
classDiagram
  class Person {
    +name: String
    +age: int
  }
  class Employee {
    -title: String
    -baseSalary: float
    +calcSalary(year: int) float
  }
  class Patient {
    +healthPrecondition: String
  }
  class Doctor {
    #specialty: String
  }
  Person <|-- Employee
  Person <|-- Patient
  Employee <|-- Doctor
  Hospital "1" -- "1..*" Employee : employs
  University "1" *-- "1..*" Faculty
  Faculty "1..*" o-- "*" Lecturer
  Patient ..> Prescription : use
```

### 3.3 Common mechanisms and extensibility

Common mechanisms apply across all diagrams (S35): specifications, adornments, common divisions and extensibility mechanisms. The three **extensibility mechanisms** (S36):

| Mechanism | Notation | Purpose | Example |
| --- | --- | --- | --- |
| **Stereotype** | «name» | give an existing element a more specific meaning | «interface» Diagnosis |
| **Tagged value** | {tag = value} | add properties, e.g. defaults or ranges | `-title: String {default = "Staff"}` |
| **Constraint** | {rule} | add or modify rules | BankAccount {secure}; `+age: int {age > 20}` |

The hospital model puts it all together (S37): Person {age > 0} generalizes Patient and Employee; Employee is abstract (`«abstract» +calcSalary`) with subclasses Doctor, Nurse, Clerk; a Hospital employs `1..*` employees; a Doctor writes Prescriptions; a Patient has Visits and uses Prescriptions.

**Tips** (S38–S39): find the abstractions users and developers talk about; assign each one responsibilities (what it knows and what it does); derive **attributes** from what it knows and **operations** from what it does (a Doctor has a title, salary and bonus; diagnoses, consults, writes prescriptions, gets paid). Group classes into packages; show only related classes and only the details that matter; do not try to find every class at once, refine iteratively.

> [!question]- Check yourself — class diagrams
> - Write `calcSalary` as a public operation taking an `int` year and returning a `float`. *`+calcSalary(year: int): float` (S27).*
> - What does `#specialty` mean? *A protected attribute, visible to the class and its subclasses (S27).*
> - A Car has an Engine that is scrapped with the car; a Team has Players who can move to another team. Which is composition, which aggregation? *Car–Engine: composition; Team–Player: aggregation (S34).*
> - A Library has many Books; each Book belongs to exactly one Library. Write the multiplicities. *Library `1` — Book `0..*` (or `1..*` if a library must hold at least one book) (S33).*

## 4. The C4 model

### 4.1 Why another model

Many architecture diagrams are just "boxes and lines" that each reader interprets differently; full UML can feel heavy for explaining a whole system; and different readers need different levels of detail (S41). The idea of **C4** is to **zoom in like an online map**: context → containers → components → code, each level zooming into one element of the level above (S41).

C4, created by **Simon Brown**, is a lightweight, hierarchical way to diagram software architecture (S42). It is **hierarchical** (a small set of diagrams), **abstractions first** (agree on what a person, system, container and component are) and **notation-independent** (no mandatory shapes or colours; any clear, labelled notation with a key works) (S42).

### 4.2 Core abstractions

| Abstraction | Meaning (S43) |
| --- | --- |
| **Person** | a human user in a role (like a UML actor) |
| **Software system** | the highest level: something that delivers value; yours, or an external one you depend on |
| **Container** | something that must be running, or a data store, for the system to work: web app, mobile app, API, database, file store |
| **Component** | a group of related functionality behind a clear interface, inside one container |
| **Code** | the classes, interfaces and functions that implement a component |

A **C4 container is not a Docker container**: it is any separately running application or data store (S43).

### 4.3 Four levels, four audiences

| Level | Shows | Audience | Needed? (S44) |
| --- | --- | --- | --- |
| 1. **System context** | the system, its users and the external systems it depends on | everyone, technical and non-technical | yes, for every system |
| 2. **Container** | applications and data stores, their technologies, how they communicate | technical people inside and outside the team | yes, for every system |
| 3. **Component** | the components inside one container and their responsibilities | architects and developers | yes, for most systems |
| 4. **Code** | how one component is implemented (e.g. a UML class diagram) | developers | rarely; generate it with tools |

Most teams find levels 1–3 enough (S44). The hospital example:

- **Level 1** (S45): Patient, Doctor and Clerk use the Hospital Management System (booking, records and prescriptions, billing), which talks to the external Insurance System (claims), Pharmacy System (prescriptions) and Email Service (reminders).
- **Level 2** (S46): inside it, a Mobile App (Flutter) for patients and a Web App (React) for staff call an API Application (Java, Spring Boot) over JSON/HTTPS, which uses a PostgreSQL database (SQL) and the external systems.
- **Level 3** (S47): inside the API Application, the Appointments, Billing, Prescriptions and Notifications components, reading and writing the database.
- **Level 4** (S48): inside the Prescriptions component, a UML class diagram (PrescriptionService creates Prescription, written by a Doctor for a Patient); optional, best generated from the code. "C4 gives the big picture; UML gives the detail."

```mermaid
flowchart TB
  P[Patient<br/>Person] -->|Books visits| H[Hospital Management System<br/>Software system]
  D[Doctor<br/>Person] -->|Records visits, writes prescriptions| H
  C[Clerk<br/>Person] -->|Manages billing| H
  H -->|Submits claims| I[Insurance System<br/>External]
  H -->|Sends prescriptions| R[Pharmacy System<br/>External]
  H -->|Sends reminders| E[Email Service<br/>External]
```

### 4.4 Notation and supplementary diagrams

Good notation (S49): give each diagram a title stating its type and scope; label every element with **name, type, technology and a short description**; make every arrow **one-directional and labelled** with what it does; add the technology or protocol on arrows between containers; include a **key**; spell out acronyms.

Supplementary diagrams (S50): **system landscape** (all systems and people in an organization; no UML equivalent), **dynamic** (numbered runtime interactions for one feature; closest UML: sequence or communication diagram), **deployment** (containers mapped to infrastructure and environments; closest UML: deployment diagram).

**C4 and UML are complementary** (S51):

| | C4 | UML |
| --- | --- | --- |
| Main purpose | communicating architecture: the big picture | specifying analysis and design in detail |
| Notation | free, if labelled and with a key | standardized by the OMG with precise meaning |
| Abstractions | person, software system, container, component, code | classes, use cases, components, nodes, states, … |
| Behaviour | limited (dynamic diagrams) | rich (sequence, activity, state machine, use case) |
| Learning curve | low | higher |

Use them together: C4 for levels 1–3, UML class diagrams at level 4 and UML behaviour diagrams where detail matters (S51).

> [!question]- Check yourself — C4
> - Which C4 level would you show to a hospital director, and why? *Level 1, system context: it is meant for everyone, including non-technical people (S44).*
> - Is a PostgreSQL database a container or a component in C4? *A container: it is a separately running data store (S43, S46).*
> - Which level is often skipped, and how is it produced when needed? *Level 4, code; generate it from the code with tools (S44, S48).*

## Exam focus

> [!tip] What an exam is likely to ask
> - **What UML is** (and is not: a process), its history and the four purposes (S4–S6).
> - **Model**: definition and benefits (S7–S8).
> - **Building blocks, views and diagram types**; structure vs behaviour diagrams (S9–S11).
> - **Use case diagrams**: actor as a role, use case as a verb phrase, what vs how, flows and scenarios; **include vs extend** (arrow, awareness, typical use); draw a diagram for a described system (S13–S23).
> - **Class diagrams**: class box, attribute and operation syntax, **visibility symbols**, interfaces and realization (S25–S28).
> - **Relationships**: dependency, generalization, association; **multiplicity** reading; **aggregation vs composition** (S29–S34).
> - **Extensibility**: stereotypes, tagged values, constraints (S36).
> - **C4**: why, the abstractions (container ≠ Docker), the **four levels and audiences**, notation rules, C4 vs UML (S41–S51).

## Common misconceptions and important distinctions

- **UML is a language, not a method or process** (S5).
- **An actor is a role, not a person** (S15).
- **Include arrow goes from the base; extend arrow goes to the base** (S21).
- **Aggregation ≠ composition**: shared parts that outlive the whole vs owned parts that die with it; the diamond is at the whole (S34).
- **Dependency is weaker than association**: temporary use (e.g. a parameter) vs a lasting connection (S30, S32).
- **Multiplicity is written at the far end**: `1..*` at the Person end means each company has one or more persons (S33).
- **A C4 container is not a Docker container** (S43).
- **C4 and UML do not compete**: big picture vs detail (S51).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| UML | standard modelling language (OMG 1997, 2.5.1 current); not a process | S4–S5 |
| Purposes | visualize, specify, construct, document | S6 |
| Diagrams | structure (class, component, deployment…) vs behaviour (use case, activity, sequence…) | S10–S11 |
| Use cases | actors (roles), verb-phrase use cases, flows, scenarios | S13–S19 |
| Include / extend | always-used shared part / optional addition; opposite arrows | S20–S22 |
| Class | name, attributes, operations; visibility + - # ~ | S26–S27 |
| Relationships | dependency, generalization, association; multiplicity; aggregation, composition | S29–S34 |
| Extensibility | stereotypes, tagged values, constraints | S36 |
| C4 | context, containers, components, code; audiences | S41–S48 |
| C4 + UML | big picture + detail | S51 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **UML** | Unified Modeling Language: a standard visual language for software models |
| **model** | a simplified representation from one perspective |
| **use case diagram** | actors, use cases and their relationships inside a system boundary |
| **include / extend** | always-used shared behaviour / optional added behaviour |
| **class** | a description of objects with the same attributes and operations |
| **visibility** | who can access a member: public +, private -, protected #, package ~ |
| **interface / realization** | a named set of operations / a class implementing it |
| **dependency** | one class temporarily uses another |
| **generalization** | "is a kind of" (inheritance) |
| **association / multiplicity** | a lasting link between objects / how many objects may be linked |
| **aggregation / composition** | shared whole–part / owned whole–part with a shared lifetime |
| **stereotype, tagged value, constraint** | UML extensions: «name», {tag = value}, {rule} |
| **C4 model** | four zoom levels for architecture: context, containers, components, code |
| **container (C4)** | a separately running application or data store |

## Review questions

1. What is UML? Why is it called process-independent?
2. List the four things UML is used for.
3. Name four structure diagrams and four behaviour diagrams.
4. Define actor and use case. Why is an actor a role?
5. Compare include and extend on four criteria, with an example each.
6. Write the UML syntax for a private attribute `balance` of type `float` and a public operation `deposit` taking an `amount` of type `float` and returning nothing.
7. Explain the three main class relationships and their notation.
8. Read: Student `1..*` — `0..*` Course, with "enrolls in". What does each multiplicity say?
9. Explain the difference between aggregation and composition, with the slide examples.
10. Describe the four C4 levels and their audiences. Why is a C4 container not a Docker container?

> [!question]- Short answers
> 1. A general-purpose language for analysing, designing and documenting software; it prescribes no steps and can be used with any process (S4–S5).
> 2. Visualizing, specifying, constructing, documenting (S6).
> 3. Structure: class, object, component, deployment (also package, composite structure, profile). Behaviour: use case, activity, state machine, sequence (also communication, timing, interaction overview) (S11).
> 4. Actor: anything external interacting with the system; use case: action sequences giving an actor an observable result of value. One person can play several roles and many people share one role (S15–S16).
> 5. Arrow direction, how behaviour is added (explicit vs implicit at an extension point), awareness of the base (yes vs no), use (shared behaviour vs optional behaviour). Checkout order «include» Payment; Verify shipping address «extend» Checkout order (S21–S22).
> 6. `-balance: float` and `+deposit(amount: float)` (S27).
> 7. Dependency (dashed, open arrow; uses), generalization (solid, hollow triangle; is a kind of), association (solid line; connected, with aggregation and composition as whole–part forms) (S29).
> 8. Each course has one or more students (the `1..*` at the Student end); each student enrolls in zero or more courses (`0..*` at the Course end) (S33).
> 9. Composition: a part belongs to one whole and dies with it (University–Faculty); aggregation: parts can be shared and outlive the whole (Faculty–Lecturer) (S34).
> 10. Context (everyone), container (technical people), component (architects and developers), code (developers; rarely drawn). A C4 container is any separately running application or data store (S43–S44).

## References

- Lecture slides: `UML and C4 Introduction (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- J. Rumbaugh, I. Jacobson, G. Booch, *The Unified Modeling Language Reference Manual*, 2nd ed., Addison-Wesley, 2004 (cited on S10).
- Simon Brown, *The C4 model for visualising software architecture*, c4model.com.
- OMG, *Unified Modeling Language*, version 2.5.1, 2017.

[[Library/software-engineering/software-architecture|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/verification-and-validation|Next lecture]]
