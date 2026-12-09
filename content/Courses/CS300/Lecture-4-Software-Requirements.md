---
title: "Lecture 4 — Software Requirements"
note_id: cs300-lecture-4
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "4"
order: 4
sources:
  - "LN04 - Software Requirements.pdf (slides 1–36)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN04 - Software Requirements.pdf` (S1–S36); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-3-Project-Management|Previous lecture]] · [[Courses/CS300/Lecture-5-Requirements-Engineering|Next lecture]]

## Overview

Requirements Engineering establishes a system's services and constraints. This lecture classifies requirements, explains their audiences and shows how they are expressed and organized (S2–S36). Lecture 5 examines the process that discovers and maintains them.

**Learning objectives:** separate user/system levels from functional/non-functional types; recognize domain constraints; rewrite vague goals as verifiable requirements; explain the purpose of a requirements document.

## 1. What is a requirement?

A requirement may be a high-level service statement or a detailed functional specification. It can support a bid/contract or direct development, so its level of detail depends on purpose and reader (S5–S7).

- **User requirements:** high-level statements understandable to stakeholders, using natural language, tables and diagrams.
- **System requirements:** detailed services and constraints for designers, developers and testers.

The external-file example refines one user need into system statements about file types, associated tools and icons (S9). Refinement adds detail without changing the intended capability.

> [!note] Supplementary — two independent classification axes
> “User versus system” describes audience and detail. “Functional versus non-functional” describes the kind of obligation. A high-level usability requirement is a user requirement and non-functional; a detailed search rule is a system requirement and functional.

## 2. Functional requirements and completeness

Functional requirements specify services, reactions to inputs and behavior in situations (S10–S13). LIBSYS lets a user search all article databases or a selected subset and provides viewers for documents (S8, S12).

**Completeness** means including all required facilities; **consistency** means avoiding contradictions. S13 warns that a fully complete and consistent real-world specification is difficult to achieve. This motivates review and continued discovery, rather than excusing known gaps.

> [!note] Supplementary — expose an ambiguous service
> “The system supports search” leaves open the searchable fields, selected collections, no-result behavior and access restrictions. Identify those questions before turning the sentence into implementation work. Do not invent the answers on behalf of the stakeholder.

## 3. Non-functional requirements and verifiability

Non-functional requirements constrain product properties or the development process: reliability, performance, storage, usability, language or method constraints (S15). They can be more important to success than an individual feature.

The hierarchy on S16 groups them as:

| Origin | Examples shown in the lecture |
| --- | --- |
| Product | Usability, efficiency/performance/space, reliability, portability |
| Organizational | Delivery, implementation and standards |
| External | Interoperability, ethical and legislative requirements, privacy and safety |

A **goal** describes an intention; a **verifiable requirement** provides an objective measure (S17). S18 turns “easy to use” into a training-and-error criterion: experienced controllers should use all functions after two hours of training, with an average of at most two errors per day afterwards.

> [!note] Supplementary — make the measurement repeatable
> The criterion still needs an agreed user population, task set, observation period and definition of an error. Measurability requires a test procedure as well as a number. This clarification is additional analysis of S18, not an extra requirement stated by the lecturer.

## 4. Domain requirements

Domain requirements come from application rules, computations and constraints, not merely an individual user's preference (S20–S22). They can introduce new functions or restrict existing ones. LIBSYS examples refer to Z39.50 interoperability and handling documents subject to copyright restrictions (S21); these are examples from the lecture, not instructions for this website.

Two difficulties are **understandability** (domain vocabulary may be unfamiliar to engineers) and **implicitness** (experts may consider a rule too obvious to state).

> [!note] Supplementary — ask about the hidden rule
> If a library expert says “renew a loan normally,” ask what makes a loan renewable and what exceptions apply. A familiar word can conceal policy decisions needed by both code and tests.

## 5. Expressing requirements

Natural language supports stakeholder communication but risks ambiguity, mixing functional and non-functional statements and combining several obligations into one sentence (S24–S25). S26 recommends a standard format, consistent mandatory/desirable wording such as **shall/should**, emphasis on key details and language readers understand.

System requirements add technical precision and may use structured natural language, graphical models or formal notation (S28–S30). Mathematical specifications can reduce ambiguity but may be inaccessible to a customer; diagrams need explanatory text.

Requirements should primarily state **what**, design **how**. In practice they interact: an existing external interface or architectural constraint can influence requirements (S29). Avoid treating every technology choice as a user need, or pretending all constraints can be postponed.

## 6. Requirements documents

The requirements document is the official statement of what developers are required to provide; it should contain both user and system requirements (S32). S33 points to an SRS example organized around ISO/IEC/IEEE 29148; the deck does not reproduce the full standard.

S34 contrasts **Vision document + use-case specifications** in RUP with **vision/objectives + user stories** in Agile methods. Document format changes, but stakeholders still need shared, reviewable obligations. The project exercise on S35 is not solved here.

> [!note] Supplementary — traceability without duplicating the requirement
> Give a requirement a stable ID, then link its source, refinement and tests to that ID. If a claim changes, assess the dependent design and tests. This connects the document to change management in Lecture 5 and testing in Lecture 9.

## Common misconceptions and important distinctions

- Non-functional does not mean optional.
- User requirements can include quality constraints.
- Domain requirements can be functional or constraining.
- “Fast” or “user-friendly” is a goal until a testable meaning is agreed.
- A specific document template does not make its contents correct.

## Summary

Requirements communicate needs at different detail levels. Good specifications distinguish service behavior, quality/process constraints and domain rules, while making obligations clear, consistent and verifiable.

## Review questions

1. Classify “users can search a selected collection” along both axes.
2. Why are domain experts not enough to guarantee complete requirements?
3. What turns a usability goal into a verifiable requirement?
4. Why can requirements and design influence each other?

> [!question]- Short answers
> 1. At that wording level it is a functional user requirement.
> 2. They may omit implicit knowledge or use unfamiliar domain language.
> 3. Agreed conditions, measurable behavior and a repeatable evaluation procedure.
> 4. Existing architectures and interfaces can impose genuine constraints on feasible services.

## References

- `LN04 - Software Requirements.pdf`, S1–S36 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
