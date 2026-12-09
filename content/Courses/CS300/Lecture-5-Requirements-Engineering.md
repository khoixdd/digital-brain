---
title: "Lecture 5 — Requirements Engineering Processes"
note_id: cs300-lecture-5
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "5"
order: 5
sources:
  - "LN05 - Requirements Engineering.pdf (slides 1–49)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN05 - Requirements Engineering.pdf` (S1–S49); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-4-Software-Requirements|Previous lecture]] · [[Courses/CS300/Lecture-6-Software-Architecture|Next lecture]]

## Overview

Lecture 4 describes requirements as artifacts; this lecture follows the process that produces and changes them: feasibility, elicitation/analysis, specification, validation and management (S3–S6). The activities feed back into one another rather than forming a one-way interview-to-document pipeline.

**Learning objectives:** analyze feasibility and stakeholder viewpoints; select discovery techniques; distinguish actors, use cases and scenarios; validate requirements and control changes.

## 1. Feasibility and the iterative RE process

The process produces a feasibility report, system models, user/system requirements and a requirements document. The spiral view refines business needs into user requirements and then system requirements through elicitation, specification/modeling and validation (S4–S6).

A feasibility study asks whether the proposed system is worthwhile: does it support organizational objectives, fit available technology and skills, integrate with existing systems, stay within resources and compete with alternatives? Information assessment, collection and report writing answer questions about current problems and the consequences of not building the system (S8–S9).

> [!note] Supplementary — feasibility is a decision, not a feature list
> A technically possible product may still lack a useful business case or viable integration. Record assumptions and evidence so “go,” “change scope” or “do not proceed” is explainable.

## 2. Stakeholders and viewpoints

Elicitation involves customers, users, managers, engineers, maintainers, operators and domain experts (S11). Difficulties include unclear needs, stakeholder vocabulary, conflicting demands, political influences and changes during analysis (S12).

Discovery is followed by classification/organization, prioritization/negotiation and documentation, with iteration between activities (S13). Sources include existing systems, specifications, procedures, reports and observations (S14).

A **viewpoint** structures requirements around a perspective; no single perspective is sufficient (S16–S19):

| Type | Meaning | ATM example from S17 |
| --- | --- | --- |
| Interactor | Directly uses or interacts with the system | Customer or account database |
| Indirect | Influences requirements without directly using it | Management/security staff |
| Domain | Rules and constraints of the application domain | Inter-bank communication standards |

The LIBSYS hierarchy separates indirect roles, users/library staff and domain rules (S19). A viewpoint need not be a human actor.

## 3. Discovery techniques and user analysis

- **Interviews:** closed, open or mixed. Combine prepared questions with follow-ups; remain open-minded, understand the person's role and prompt concrete discussion instead of merely asking “what do you want?” (S20–S21).
- **Questionnaires:** reach large populations and simplify collection/analysis, but sampling, duplicate responses and delayed/non-response can distort results (S22–S23).
- **Observation:** watch work directly or inspect logs, movement and timing. Think-aloud helps reveal reasoning but can affect performance, as can probe questions (S24).
- **User analysis:** describe domain/computer experience, language, abilities, usage frequency, goals, environment, roles, preferences and relationships (S25–S26).
- **Persona:** a semi-fictional representation grounded in real data and insights, summarizing goals, frustrations and behaviors; not a substitute for collecting evidence (S27–S28).

> [!note] Supplementary — interview from an actual task
> Ask “Describe the last time an article could not be downloaded: what were you trying to do, what happened, and what did you do next?” Follow up on exceptions and consequences. This study prompt adds detail to the interview guidance; it is not a response from a real user.

## 4. Use cases, actors and scenarios

A use-case model presents externally visible system behavior for users, analysts and testers, usually combining a diagram with textual specifications (S29). An **actor** is an external role, person, process or system. One person can play several roles; many people can share one actor. Actor generalization expresses a more specific role, as Doctor is a kind of Employee (S30).

A **use case** groups action sequences that deliver an observable result of value. It describes **what** happens at the system boundary, hiding internal implementation (S31–S32). A **main flow** describes the usual successful interaction; alternatives include variants, odd cases and exceptions (S33).

A **scenario** is one concrete path through the use case, including starting state, normal events, possible failure, concurrent activities and ending state (S34–S35). For Checkout order, successful payment and payment failure are different scenarios in the same use case.

S36 introduces association, generalization, `«include»` and `«extend»`. The diagram directs include from a base to reused behavior and extend from added behavior to its base. Lecture 7 develops the notation and its distinctions.

> [!note] Supplementary — compact textual use case
> **Illustrative system:** a public reading list, not a course project solution.
> **Use case:** Save a reference. **Actor:** Reader. **Precondition:** the reader has opened a reference.
> **Main flow:** request Save → system checks whether it is already saved → system stores a new entry → confirmation appears.
> **Alternative:** already saved → system shows the existing entry without duplication.
> **Postcondition:** the reference appears once in the list. A scenario adds particular reference data to one flow.

## 5. Validation: ask whether requirements are right

Requirements mistakes propagate into design, code and tests, so late repair is expensive (S39). Validation checks five properties (S40):

1. **Validity:** services support real customer needs.
2. **Consistency:** requirements do not conflict.
3. **Completeness:** necessary functions are covered.
4. **Realism:** requirements fit technology, resources and budget.
5. **Verifiability:** a check can determine whether a requirement is met.

Techniques are reviews, executable prototypes and generating test cases to expose untestable requirements. Analysts, designers, developers and testers should participate in repeated formal or informal reviews (S41–S42).

> [!note] Supplementary — test design as a requirements review
> If a reviewer cannot determine the expected result for “show relevant articles quickly,” the problem exists before code. Ask which relevance criterion, workload and timing threshold stakeholders intend. A prototype can reveal usability issues but does not prove every requirement correct.

## 6. Managing inevitable change

Business needs, better understanding, priorities and technical environments change. Requirements may also be incomplete or inconsistent from the start (S44–S45).

The change process runs throughout the project (S46): **request → analyze impact and cost → approve/reject → implement the approved change**. Implementation includes the requirement, related documents, design, code and tests, not just editing a line in an SRS.

> [!note] Supplementary — trace the consequences
> If the reading list's duplicate policy changes, identify the requirement ID, use-case alternative, persistence rule and tests that relied on the old policy. Keep a recorded decision and revise the affected artifacts together.

## Common misconceptions and important distinctions

- Elicitation is discovering and negotiating needs, not taking dictation.
- A persona is grounded in evidence, although its identity is fictional.
- Actor means role; viewpoint is broader than actor.
- A use-case diagram alone does not specify detailed flows.
- Validation is not the same as accepting every stakeholder request unchanged.

## Summary

RE turns multiple perspectives into reviewable, negotiated requirements and maintains them as understanding changes. Discovery, modeling, validation and change control reinforce one another.

## Review questions

1. How can an account database be a stakeholder viewpoint?
2. What bias can observation introduce?
3. How is a scenario related to a use case?
4. Which artifacts may change after an approved requirement change?

> [!question]- Short answers
> 1. It directly interacts with the ATM and imposes interface/service requirements.
> 2. Being observed, thinking aloud or answering probes can change behavior.
> 3. A scenario is a specific event sequence through one use-case flow.
> 4. Requirements, models, documents, design, implementation and tests affected by the change.

## References

- `LN05 - Requirements Engineering.pdf`, S1–S49 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
