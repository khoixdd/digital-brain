---
title: "Lecture 3 — Project Management"
note_id: cs300-lecture-3
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "3"
order: 3
sources:
  - "LN03 - Project Management.pdf (slides 1–57)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN03 - Project Management.pdf` (S1–S57); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-2-Software-Processes|Previous lecture]] · [[Courses/CS300/Lecture-4-Software-Requirements|Next lecture]]

## Overview

Project management coordinates scope, people, time, cost, quality and risk (S3–S11). The lecture develops planning, scheduling, estimation, risk management and team leadership in that order. It assumes the process vocabulary from Lecture 2.

**Learning objectives:** separate effort from duration; explain task dependencies; calculate and interpret Risk Exposure; choose mitigation and monitoring actions; distinguish building a team from managing it.

## 1. What the project manager does

The PM leads the team toward project objectives and works with customers, users, sponsors, suppliers and organizational bodies. Influence often depends on negotiation rather than direct authority (S4–S5).

The skill areas are technical project management, leadership and strategic/business management. They connect domain/process decisions, motivating people and delivering business value. Common activities include proposal writing, estimation, planning, scheduling, team building, monitoring, customer relations and reporting (S6–S10).

Software is intangible and flexible, processes can change and outcomes depend heavily on people (S11). Visible progress therefore needs evidence, not merely a confident status message.

## 2. Planning is continuous

Planning defines what will be done, who will do it, when and how. Plans are revised throughout the project (S13–S19). Inputs include the proposal, organizational policies, standard processes and historical lessons; techniques include expert judgment, tailoring, prioritization, brainstorming, checklists, interviews and meetings.

The Software Development Plan brings together effort/cost/staff estimates, phases and iterations, process choices, roles, training and risks. Other plans address testing, deployment, configuration, quality, staffing and acceptance (S17–S18). The effective-planning infographic adds a useful sequence: define scope, develop a plan, organize tasks, schedule, estimate, monitor and adjust (S19).

> [!note] Supplementary — less up-front detail is still planning
> An adaptive team may plan a near-term iteration in detail and leave later work coarse. This makes commitments responsive to evidence; it does not remove responsibility for resources, risks or objectives.

## 3. Scheduling, milestones and estimation

Break work into tasks, estimate resources and durations, arrange independent work concurrently, control dependencies and balance workload (S21). A milestone marks an endpoint; a deliverable is an output supplied to a customer or user (S23).

Gantt bars show duration, assignees and progress. S24 distinguishes **finish-to-start, start-to-start, finish-to-finish and start-to-finish** constraints. These link events; they do not necessarily require two tasks to have equal durations.

S25 separates **effort** (total person-time), **staff** (people), **duration** (elapsed time) and **cost** (money). Productivity is not proportional to headcount: new people require training and communication, and dependencies constrain parallelism. Contingency accounts for unexpected work (S22).

> [!note] Supplementary — scheduling a small dependency chain
> Task A takes 2 days. After A, B takes 3 days and C takes 4 days in parallel. D takes 1 day after both. With independent resources and no delays, the earliest finish is $2 + \max(3,4) + 1 = 7$ days; total task effort is $2 + 3 + 4 + 1 = 10$ person-days. These are different quantities.

Estimation approaches include expert judgment, analogy, bottom-up work breakdown, top-down estimates, parametric models, size-based models and group consensus (S26). Planning poker uses a reference feature, independent estimates, discussion of differences and re-estimation until agreement. This deck uses ideal hours and Fibonacci choices (S27–S28); do not silently replace its unit with another team's story-point convention.

## 4. Risk assessment and control

A risk is an uncertain adverse event; it can affect project delivery, product quality or business outcomes (S32–S37). Identification considers technology, people, organization, requirements and estimation. Examples include unavailable expertise, changing requirements, database limitations and underestimated work.

**Assessment:** identify → analyze → prioritize. **Control:** plan responses → resolve/mitigate → monitor (S34–S35). S38 defines:

$$
RE = P(\text{adverse event}) \times L.
$$

With probability as a fraction and loss in person-months, RE has person-month units. The categorical table on S39 maps both axes to scores 10, 25, 50, 75, 90. Their products on S41 are **ranking scores**, not calibrated monetary expectations: $25\times90=2250$, $75\times90=6750$, $50\times75=3750$, $75\times75=5625$.

S42 instead lists probability in percent and loss in person-months. Its displayed products 40, 30, 20, 15 preserve ranking but omit percentage normalization.

> [!note] Supplementary — check the units before interpreting the number
> At 20% probability and 2 person-months of loss, expected loss is $0.20\times2=0.40$ person-months, not 40 person-months. The following recomputes S41's ranking scores and normalizes all four S42 rows. It is an arithmetic check, not project data.
>
> ```python
> scores = [(25, 90), (75, 90), (50, 75), (75, 75)]
> print([p * loss for p, loss in scores])
> expected = [(20, 2), (15, 2), (10, 2), (5, 3)]
> print([round(p / 100 * loss, 2) for p, loss in expected])
> print(2 + max(3, 4) + 1, 2 + 3 + 4 + 1)
> # [2250, 6750, 3750, 5625]
> # [0.4, 0.3, 0.2, 0.15]
> # 7 10
> ```

## 5. Responses and monitoring

S43–S45 distinguish avoidance, minimizing probability/impact, contingency plans, transfer and buying information. A response should address a specific risk: cross-training reduces dependence on one person; traceability helps assess requirement changes; a prototype checks a technology assumption.

Monitor indicators such as delayed technology, low morale, organizational changes, many change requests or unresolved defects. Reassess probability/impact and discuss high-priority risks repeatedly (S46–S47). A risk register is useful only if ownership, actions and evidence lead to decisions.

## 6. Building and managing a team

S50 shows an illustrative organization spanning management, analysis, design and development; it is not the course team's membership. Building the team develops trust, skills, cohesion and shared problem solving. Techniques include effective communication, constructive conflict management, training, recognition and collaborative decisions (S51–S53).

Managing the team tracks performance, provides feedback and resolves issues, conflicts and risks. The problem-solving sequence is identify → investigate/analyze → solve → validate (S54–S55). Common pitfalls are underestimated complexity, communication breakdown, unclear scope, poor scheduling and neglected risks (S56).

## Common misconceptions and important distinctions

- Person-days of effort are not calendar days of duration.
- Adding people is not an automatic remedy for lateness.
- A probability score and a calibrated probability have different interpretations.
- A contingency plan is an action prepared for a risk materializing, not just another risk description.

## Summary

Plans and estimates are hypotheses updated with evidence. Scheduling exposes dependencies; risk management prioritizes uncertainty and responses; leadership makes coordinated work possible.

## Review questions

1. Why can adding people delay a project?
2. What unit does normalized RE have when loss is in person-months?
3. How does mitigation differ from contingency?
4. Why should risk assessment be repeated?

> [!question]- Short answers
> 1. Training, communication overhead and constrained dependencies can outweigh extra capacity.
> 2. Person-months, because probability is dimensionless.
> 3. Mitigation reduces probability/impact; contingency specifies what to do if the event happens.
> 4. Evidence and project conditions change, so the original ranking can become misleading.

## References

- `LN03 - Project Management.pdf`, S1–S57 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
