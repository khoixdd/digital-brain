---
title: "Lecture 1 — Introduction to Software Engineering"
note_id: cs300-lecture-1
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "1"
order: 1
sources:
  - "LN01 - Introduction.pdf (slides 1–62)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN01 - Introduction.pdf` (S1–S62); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-2-Software-Processes|Next lecture]]

## Overview

The lecture moves from the course introduction (S1–S14) to the meaning, history, challenges and ethical responsibilities of Software Engineering (S15–S62). Programming and data structures are the stated background (S4). Study the technical material here; use the private syllabus for administrative rules.

**Learning objectives:** distinguish software from code alone; explain the four generic process activities; connect quality attributes to engineering decisions; recognize professional responsibilities.

## 1. Why software needs engineering

Software Engineering applies theories, methods and tools to professional software development. Success means satisfying customer needs with appropriate quality, cost and delivery time, rather than merely producing a program that runs (S17–S20, S36).

Software includes **programs and associated documentation**: requirements, design models and user manuals. A generic product serves a market; bespoke software is developed for a particular customer's specification. Development can involve new code, configuring an existing product or reusing software (S35).

S19's historical cost chart illustrates software becoming a larger share of system cost. S20 and S41 emphasize evolution: understanding existing code, repairing defects and adapting to new rules or environments can cost more than initial development. The approximate development/testing split on S41 is a lecture illustration, not a universal budget formula.

S21–S22 present historical CHAOS outcome and failure-factor charts. Their teaching point is that incomplete/changing requirements, missing user input, unrealistic expectations and unclear objectives are engineering risks, not just coding difficulties. These charts describe their cited historical studies, not measured outcomes of this course.

> [!note] Supplementary — a working program can still be the wrong product
> A library search tool may return correct matches yet be unusable on a phone, expose restricted documents or become too expensive to maintain. Correct local computation does not settle usability, privacy or lifecycle cost.

## 2. Milestones and feedback loops

The slide sequence traces how development gained structure and shorter feedback loops (S23–S31):

| Era in the slides | Main ideas | Engineering purpose |
| --- | --- | --- |
| Foundations | Structured programming, naming Software Engineering, waterfall | Control complexity and organize work |
| Structure and risk | Structured analysis/design, prototyping, Spiral | Discover requirements and address uncertainty |
| Objects and process | Object-oriented development, RUP | Encapsulation and iterative, architecture-centric development |
| Agile | XP, Scrum, Lean | Frequent delivery, collaboration and continuous improvement |
| Continuous delivery | DevOps, CI/CD, DevSecOps/SRE, cloud-native systems | Connect development with operation and feedback |
| AI era | AI-assisted and agentic engineering | Support or orchestrate activities across the lifecycle |

The dates and feedback-duration bands are the lecture's historical overview. They do not imply that each new approach replaces every earlier one.

## 3. Software Engineering, processes and methods

Computer Science emphasizes theory and fundamentals; Software Engineering emphasizes the practical development and delivery of useful systems. Systems Engineering has wider scope, including hardware, software and operational processes (S37–S38).

A **software process** is a set of activities for developing or evolving software (S39):

1. **Specification:** determine services and constraints.
2. **Development:** produce the system.
3. **Validation:** check that it meets customer needs.
4. **Evolution:** adapt it as demands change.

A **process model** is a simplified view of a process. A workflow view emphasizes sequence, a data-flow view emphasizes information, and a role/action view emphasizes responsibility (S40). A method adds models, notations, rules, design recommendations and process guidance (S50). These are related terms, not synonyms.

> [!note] Supplementary — connect the artifacts
> For a search feature, a requirement describes the intended behavior; a design identifies components; implementation realizes them; tests provide evidence; later changes evolve the feature. A process coordinates these artifacts and the people responsible for them.

## 4. Trends, quality and challenges

S42–S49 distinguish **AI for Software Engineering** from **Software Engineering for AI-enabled systems**. They discuss low-code/no-code, generated artifacts and agentic workflows, then place assistance across planning, requirements, design, implementation, testing, deployment and maintenance. The tool lists and productivity claims are the lecture's examples, not a verified comparison or a guarantee of fewer defects.

Good software must deliver required functionality and support the following attributes (S51):

- **Maintainability:** adapt to changing needs.
- **Dependability:** behave in a trustworthy way.
- **Efficiency:** use resources appropriately.
- **Acceptability:** be understandable, usable and compatible with the user's environment.

The challenges of heterogeneous environments, faster delivery and trust interact (S52). Optimizing one dimension alone does not establish overall quality.

## 5. Professional responsibility and ethics

Technical competence is only part of professional responsibility (S53–S56). Respect confidentiality, represent competence honestly, protect intellectual property and avoid computer misuse.

The ACM/IEEE principles in S57–S60 cover **Public, Client and employer, Product, Judgment, Management, Profession, Colleagues, Self**. Public interest constrains obligations to a client or employer. Independent judgment, honest quality claims, support for colleagues and lifelong learning matter alongside code.

S61 asks how an engineer should respond to disagreement with management or pressure to release inadequately tested safety-critical software.

> [!note] Supplementary — reasoning through the safety dilemma
> Identify the possible harm and evidence gaps; document the concerns; communicate them through responsible channels; request the missing evaluation; avoid claiming the system is safe without support. This is a study framework, not legal advice or a report about a real organization.

## Common misconceptions and important distinctions

- Software is more than executable code.
- A process model describes a process; it is not the actual work itself.
- Faster generation of code does not establish requirements correctness or user acceptance.
- Ethical responsibility extends beyond complying with minimum legal rules.

## Summary

Software Engineering connects people, processes and technical artifacts across the entire lifecycle. Its goal is useful, trustworthy, maintainable software under real constraints. Historical methods and newer AI tools should be assessed against that goal.

## Review questions

1. How does a bespoke product differ from a generic product?
2. Why is maintenance part of Software Engineering?
3. What distinguishes process, process model and method?
4. Why can an employer's request conflict with professional responsibility?

> [!question]- Short answers
> 1. A bespoke product follows a particular customer's specification; a generic product addresses a broader market.
> 2. Needs and environments change, and existing software must be understood, repaired and adapted.
> 3. A process is the work; a model represents selected aspects; a method supplies structured modeling and development guidance.
> 4. Obligations to the public, product quality and independent judgment can conflict with pressure to ship.

## References

- `LN01 - Introduction.pdf`, S1–S62 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
