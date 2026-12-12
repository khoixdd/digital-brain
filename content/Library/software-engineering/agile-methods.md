---
title: Lecture 10 — Agile Methods
note_id: software-engineering-agile-methods
lang: en
type: article
order: 10
sources:
  - Agile Methods (local teaching source) (slides 1–49)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 3
created: 2026-12-11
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
> - **Source.** Lecture slides `Agile Methods (local teaching source)` (49 slides, by Nguyen V. Vu with materials adapted from Boehm). **(S25)** means "slide 25". Visual diagrams on S11, S18, S25, S26, S28–S31, S36–S37, S40–S41 and S48–S49 were rendered and inspected.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add explanations, comparisons or a small runnable Python simulation that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Project boundary.** In-class Exercises 1–3 (S47–S49) are summarized as tasks, without project-team deliverables.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/software-testing|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/study-review|Exam preparation]]

## Why this lecture matters

In [[Library/software-engineering/software-processes|Lecture 2]], we saw that plan-driven models assume requirements can be locked down early and documented in full before coding starts. In real projects, users change their minds after seeing a working screen, and market priorities shift mid-semester. **Agile methods** respond by delivering working software in short cycles and welcoming change instead of fighting it. This lecture unpacks the shared philosophy behind those methods — the **Agile Manifesto** (four values and twelve principles) — and then studies three widely used agile frameworks in detail: **Extreme Programming (XP)**, **Scrum**, and **Kanban**, before asking where agile methods excel and where they struggle.

**Roadmap.**

1. The Agile Manifesto: four values and twelve principles (§1).
2. Extreme Programming (XP): philosophy and the twelve practices (§2).
3. Scrum: roles, artifacts, ceremonies, Sprint Review and Retrospective (§3).
4. Kanban: origins, boards, principles, WIP limits and cumulative flow (§4).
5. Where agile works best, strengths/weaknesses and in-class exercises (§5).

**Before you start:** [[Library/software-engineering/software-processes|Lecture 2]] (plan-driven vs agile methods and Boehm's planning spectrum) and [[Library/software-engineering/software-testing|Lecture 9]] (automated testing and TDD).

## 1. The Agile Manifesto

The **Agile Manifesto** opens with: "We are uncovering better ways of developing software by doing it and helping others do it" (S3). It states **four core values** as pairs:

| Valued more (left) | Over | Valued less (right) |
| --- | --- | --- |
| **Individuals and interactions** | over | processes and tools |
| **Working software** | over | comprehensive documentation |
| **Customer collaboration** | over | contract negotiation |
| **Responding to change** | over | following a plan |

The crucial closing sentence (S3): *"That is, while there is value in the items on the right, we value the items on the left more."* Agile does **not** throw away processes, tools, documentation, contracts or plans; it simply prevents them from taking priority over working software and people when the two conflict.

### The twelve principles

Behind the four values sit **twelve principles** (S4–S6):

| # | Short name | Principle in the slides | Slide |
| --- | --- | --- | --- |
| 1 | **Satisfy the customer** | Highest priority is satisfying the customer through early and continuous delivery of valuable software | S4 |
| 2 | **Welcome change** | Welcome changing requirements, even late in development; harness change for the customer's competitive advantage | S4 |
| 3 | **Deliver frequently** | Deliver working software frequently (from a couple of weeks to a couple of months, preferring the shorter timescale) | S4 |
| 4 | **Work together daily** | Business people and developers must work together daily throughout the project | S4 |
| 5 | **Motivated individuals** | Build projects around motivated individuals; give them environment and support, and trust them to get the job done | S5 |
| 6 | **Face-to-face conversation** | Most efficient and effective method of conveying information to and within a development team | S5 |
| 7 | **Working software** | Working software is the primary measure of progress | S5 |
| 8 | **Sustainable development** | Sponsors, developers and users should be able to maintain a constant pace indefinitely | S5 |
| 9 | **Technical excellence** | Continuous attention to technical excellence and good design enhances agility | S6 |
| 10 | **Simplicity** | The art of maximizing the amount of work not done is essential | S6 |
| 11 | **Self-organizing teams** | The best architectures, requirements and designs emerge from self-organizing teams | S6 |
| 12 | **Reflect and adjust** | At regular intervals, the team reflects on how to become more effective, then tunes and adjusts behavior | S6 |

> [!note] Supplementary — reading the values and principles together
> Notice how principles support one another: delivering frequently (3) only creates **working** software (7) if the team keeps high technical excellence (9), keeps the design simple (10) and avoids burnout with a sustainable pace (8). Calling a rushed, untested release "agile" misses half the principles.

> [!question]- Check yourself — Agile Manifesto
> - If a contract specifies every feature in month 1 and refuses any mid-project adjustments, which manifesto value is being inverted? *Responding to change over following a plan, and customer collaboration over contract negotiation (S3).*
> - In agile projects, how is real progress primarily measured — by percentage of Gantt tasks finished or by something else? *By working software (principle 7, S5).*

## 2. Extreme Programming (XP)

**Extreme Programming (XP)** takes known good engineering practices and pushes them "to extremes" (S8):

- *"If code reviews is good, we'll review code all the time"* → continuous inspection through pair programming.
- *"If testing is good, we'll test all the time"* → programmer unit tests and customer functional tests.
- *"If design is good, we'll make it part of everybody's daily business"* → simple design and continuous refactoring.

### The twelve XP practices

XP organizes its workflow around **12 practices** meant to be used **generatively** (understood and applied together for why they work), not **imperatively** (followed blindly as mechanical rules) (S9):

1. **The Planning Game** (S10). Use short **stories** to transfer knowledge between customer and developers, and plan only as far as current knowledge allows (next iteration or next release). Put each decision in the hands of the person with the best knowledge:
   - **Customer** makes **business decisions** (which features matter, priorities, release dates).
   - **Developer** makes **software decisions** (estimates, technical architecture, how long a story takes).
2. **Small Releases** (S11). Ship small increments quickly to get rapid feedback from users and make the project easier for the customer to manage. Measuring **stories completed per iteration** defines **project velocity** (illustrated on S11 by releases R1–R4). *Trade-off:* frequent changes **complicate user conservation of familiarity** (users have to adapt to updated interfaces and workflows).
3. **Metaphor** (S12). Ground team discussions in a single shared story of how the whole system works, giving an overarching picture that connects the program to the real work process.
4. **Simple Design** (S13). Build only the complexity needed to satisfy the current iteration's stories and no more. Simpler designs are easier to modify, maintain and explain, reducing the cost of change; extra complexity is removed whenever discovered, using top-down or bottom-up design as needed. *Limitation:* XP's simple-design focus has **no notion of product line architecture** (designing a shared platform upfront for a family of related products).
5. **Testing** (S14). Every story is backed by two kinds of tests:
   - **Unit tests**: written by the **programmer** to verify the programmer's own work; constant testing catches new bugs quickly.
   - **Functional tests**: developed by the **customer** to verify that a story is complete; these tests define the functional requirements.
6. **Refactoring** (S15). An iterative, **behavior-preserving** way to improve design continuously ("design is important — do it all the time; the software development process is a design process"). It improves developer communication and adds flexibility, though *redesign is much more expensive for large systems*.
7. **Pair Programming** (S16). All production code is written by **two programmers at a single machine**, turning code review into a continuous activity. It increases implicit knowledge transfer across the team and *decreases cycle time, but increases effort* (two people's hours on one workstation).
8. **Collective Ownership** (S17). Everyone owns all of the code: anyone can change any file anywhere, with no personal ownership of modules ("no egoless programming either" — meaning everyone has a personal stake in understanding the shared codebase they work in).
9. **Continuous Integration** (S18). Keep the system always working so there is always something releasable. Fast feedback reveals integration bugs immediately and avoids **"big bang" integration disasters** at the end of a project.

```mermaid
flowchart LR
    C["Code"] --> B["Build"] --> T["Test"] --> R["Release"] --> O["Operate"] --> C
```

*Caption: The Continuous Integration (CI) loop from LN10 S18.*

10. **40-hour Week** (S19). *"No heroes."* Knowledge can only be transferred and absorbed at a limited rate, so teams work for sustained speed across the whole project rather than one exhausting sprint — *"Never work overtime a second week in a row."*
11. **On-site Customer** (S20). A real, live user is available full-time to answer questions as they arise, because programmers do not know all domain rules and business knowledge is key to project success.
12. **Coding Standards** (S21). Because communication happens through the code itself, a shared coding style helps developers read each other's work and keeps the team aligned.

> [!note] Supplementary — why "decreasing cycle time, increasing effort" in Pair Programming is not a contradiction
> Recall from [[Library/software-engineering/project-management|Lecture 3]] that **duration / cycle time** (wall-clock time until a task finishes) differs from **effort** (person-hours spent). Two engineers pairing on a tricky feature for 4 wall-clock hours spend 8 person-hours of effort, yet they may finish and review it in one afternoon instead of waiting days for asynchronous code review and bug-fix round-trips.

> [!question]- Check yourself — Extreme Programming
> - In the Planning Game, who decides how long a story will take to implement, and who decides which stories ship in the next release? *Developers make software decisions (estimates); the customer makes business decisions (scope and release priority) (S10).*
> - Who writes XP unit tests vs XP functional tests? *Programmers write unit tests; customers develop functional tests (S14).*
> - What are three cautions or costs explicitly noted on the XP slides? *Small releases can hurt user familiarity (S11); Simple Design lacks product-line architecture (S13); Refactoring/redesign is costly for large systems (S15); Pair Programming increases total effort (S16).*

## 3. Scrum

**Scrum** is an agile method using a set of simple practices and rules to incrementally develop products (S23). It was developed by **Ken Schwaber and Jeff Sutherland**, and gets its name from the **rugby formation** where the whole team moves together down the field (S23).

### Core concepts and artifacts

Scrum defines six everyday concepts (S24) organized into **Artifacts**, **Roles** and **Ceremonies** (S26–S27):

| Category | Element | What it is in the slides | Slide |
| --- | --- | --- | --- |
| **Artifacts** | **Product Backlog** | Prioritized list of product requirements (PBIs); captures characteristics and product evolution | S24, S27 |
| | **Sprint Backlog** | Requirements/tasks allocated from the Product Backlog to the current Sprint | S24, S27 |
| | **Increment** | Working software delivered at the end of a Sprint ("Potentially Releasable Increment") | S25, S27 |
| | **Burndown Chart** | Chart showing backlog items completed / remaining progress | S24, S26 |
| | **Impediments Backlog** | List of issues and problems blocking the team | S24, S26 |
| **Timebox** | **Sprint** | Fixed development cycle for product creation (max 1 month on S25) | S24–S25 |

### Roles

LN10 lists **four roles** under Scrum (S26, S28):

| Role | Responsibility (S28) |
| --- | --- |
| **Scrum Master** | Facilitates Scrum practices and enforces Scrum principles; helps remove impediments (S25, S28) |
| **Product Owner** | Acts as stakeholder liaison (S25), creates vision and requirements, maintains the Product Backlog, and plans releases (S28) |
| **Team** | Estimates and implements backlog items to build the working Increment (S25, S28) |
| **Manager** | Ensures resource availability and manages team building (S28) |

> [!note] Supplementary — the Manager role in LN10 vs the official Scrum Guide
> Modern editions of the *Scrum Guide* list three accountabilities inside a Scrum Team (Product Owner, Scrum Master, Developers). In this course, S26 and S28 follow an adapted organizational view that also lists **Manager** (resource availability and team building). Know the four-role table from S28 for course quizzes and exams.

### Scrum workflow and ceremonies

```mermaid
flowchart LR
    PO["Product Owner<br/>maintains Product Backlog"] --> SP["Sprint Planning<br/>goal + forecast PBIs + tasks"]
    SP --> SB["Sprint Backlog"]
    SB --> S["Sprint (max 1 month)<br/>Iterative-incremental build"]
    S <--> DS["Daily Scrum<br/>every day"]
    S --> INC["Potentially Releasable<br/>Increment"]
    INC --> SR["Sprint Review<br/>demo live software + feedback"]
    SR -->|revised Product Backlog| PO
    SR --> RET["Sprint Retrospective<br/>team-only process improvement"]
```

*Caption: Scrum cycle combining the S25 "Scrum at a Glance" diagram and S29–S31 ceremonies.*

S26 and S29–S31 cover the core Scrum **activities / ceremonies**:

1. **Release Planning** (S26, S29): Prioritize Product Backlog items and allocate features to releases.
2. **Sprint Planning** (S25, S26, S29): Held at the start of a Sprint to set the **Sprint Goal**, forecast which Product Backlog items (PBIs) the team can complete, and break them into tasks in the **Sprint Backlog**.
3. **Daily Scrum** (S24–S26, S29): Held **every day of the Sprint** as a short monitoring meeting where the team reviews daily status.
4. **Sprint Review** (S29–S30): Inspects the Sprint's **product outcome** and updates future direction.
   - **When:** end of the Sprint, before the Retrospective.
   - **Who:** Scrum Team **+ invited stakeholders**.
   - **Timebox:** $\le 4$ hours for a 1-month Sprint (shorter for shorter Sprints).
   - **How it runs (S30):** (1) Product Owner restates the Sprint Goal and what is "Done" / not Done → (2) Team demos the working Increment (**live software, not slides**) → (3) Stakeholders give feedback (questions, ideas, changed priorities) → (4) Product Owner updates the Product Backlog (adds, removes, re-orders).
   - **Output:** a **revised Product Backlog** (*a working session, not a presentation*).
5. **Sprint Retrospective** (S31): Plans ways to increase **team quality and effectiveness** (processes, people, tools, Definition of Done).
   - **When:** after the Sprint Review; it **concludes the Sprint**.
   - **Who:** **Scrum Team only**, facilitated by the Scrum Master (no outside stakeholders).
   - **Timebox:** $\le 3$ hours for a 1-month Sprint (shorter for shorter Sprints).
   - **How it runs (S31):** Uses the **Start / Stop / Continue** format (*Start:* what should we begin doing? *Stop:* what is not helping us? *Continue:* what works well — keep it). Everyone adds notes → group & discuss → vote → pick **1–2 actions with owners** (Exercise 3 on S49 specifies 3–4 actions for project teams).
   - **Output:** concrete improvement actions for the next Sprint (*focus on the process, no blame*).

> [!question]- Check yourself — Scrum
> - A stakeholder wants to watch the Sprint Retrospective to critique individual developers. Should they attend? *No. Stakeholders join the Sprint Review (S30); the Sprint Retrospective is for the Scrum Team only and focuses on the process without blame (S31).*
> - What is the main output of a Sprint Review vs a Sprint Retrospective? *Sprint Review outputs a revised Product Backlog (S30); Sprint Retrospective outputs improvement actions for the next Sprint (S31).*

## 4. Kanban

**Kanban** originated at **Toyota** in material production, introduced by **Taiichi Ohno** to increase manufacturing productivity by avoiding bottlenecks — physical cards ("kanban") signaled when work could pass between teams (S33). Around **2004**, **David J. Anderson** applied Kanban to software development, turning it into a recognized agile method built around visual boards and smooth flow (S34).

### Core concepts: board, card, flow

- **Kanban board** (S35): visualizes every work item across workflow columns (for example `Backlog` → `To Do` → `Ongoing` → `Done`, S36).
- **Kanban card** (S36): represents **one work item**; cards move from **left to right** as work progresses.
- **Flow** (S37): cards move continuously from stage to stage through the system, and **flow should be even** rather than bunching up in bottlenecks.

```mermaid
flowchart LR
    B["Backlog<br/>F, E"] --> TD["To Do (WIP 2)<br/>D"]
    TD --> OG["Ongoing (WIP 2)<br/>B, G"]
    OG --> DN["Done<br/>C"]
```

*Caption: Kanban board snapshot with explicit WIP limits on active columns, adapted from LN10 S37.*

### Four Kanban principles

Unlike Scrum, which replaces existing roles and ceremonies on day one, Kanban introduces change gently through **four principles** (S38):

1. **Start with what you are doing now** — does not force immediate changes to existing processes.
2. **Agree to pursue incremental, evolutionary change** — make small improvements over time.
3. **Respect current roles, responsibilities and job titles** — no immediate organizational restructuring required.
4. **Encourage acts of leadership at all levels** — from developers up to senior managers.

### Core practices and benefits

Kanban relies on three **core practices** (S39–S41):

1. **Visualize the flow of work** (S39): build a Kanban board with cards/stickers and color-coding so everyone sees where items sit or get stuck.
2. **Limit Work in Progress (WIP)** (S40): cap how many items may sit in a column at once (for example `In progress WIP 3`). When three items (`1`, `2`, `3`) are in progress, item `4` **waits until a slot frees up**. Current work must be finished before pulling in something new, though exact WIP limits vary by team.
3. **Reports and charts** (S41): track progress visually with charts such as a **Cumulative Flow Diagram (CFD)**, which plots stacked item counts (`Done`, `In Progress`, `To Do`) over time so bottlenecks show up as widening bands.

**Benefits of Kanban** (S42):

- **Simple and flexible planning**: when one item finishes, a new item is pulled in — **no fixed-length iterations like Scrum**.
- **Shortened cycle time**: **cycle time** is the duration a work item takes to travel from start to end.
- **Few bottlenecks**: limiting WIP reduces multi-tasking and keeps work moving evenly.

> [!note] Supplementary — why WIP limits shorten average cycle time (runnable check)
> Intuitively, working on four 3-day tasks all at once (switching back and forth every day) does not finish all four faster than finishing two at a time or one at a time — it simply makes **every single task wait longer** before reaching `Done`. This short Python simulation illustrates how capping WIP lowers average **cycle time** for the same 12 total person-days of work:
>
> ```python
> def simulate_board(tasks_effort, wip_limit=None):
>     # Each task enters Ongoing when a slot is free; one unit of team effort per day
>     # is split round-robin across all tasks currently in Ongoing.
>     waiting = list(range(len(tasks_effort)))
>     ongoing = []
>     remaining = list(tasks_effort)
>     started_at = {}
>     cycle_times = []
>     day = 0
>     while waiting or ongoing:
>         while waiting and (wip_limit is None or len(ongoing) < wip_limit):
>             idx = waiting.pop(0)
>             started_at[idx] = day
>             ongoing.append(idx)
>         day += 1
>         active = ongoing.pop(0)
>         remaining[active] -= 1
>         if remaining[active] == 0:
>             cycle_times.append(day - started_at[active])
>         else:
>             ongoing.append(active)
>     avg = sum(cycle_times) / len(cycle_times)
>     return cycle_times, avg
>
> for label, limit in [("No WIP limit", None), ("WIP = 2", 2), ("WIP = 1", 1)]:
>     times, avg = simulate_board([3, 3, 3, 3], limit)
>     print(f"{label:12s} | cycle times: {times} | avg: {avg:.2f} days")
> # No WIP limit | cycle times: [9, 10, 11, 12] | avg: 10.50 days
> # WIP = 2      | cycle times: [5, 6, 6, 6] | avg: 5.75 days
> # WIP = 1      | cycle times: [3, 3, 3, 3] | avg: 3.00 days
> ```

> [!question]- Check yourself — Kanban
> - A column `In progress` has limit `WIP 3` and currently holds three unfinished tickets. A developer wants to start a fourth urgent ticket immediately. Under strict WIP limits, what must happen? *Ticket 4 waits until one of the three in-progress items finishes and frees a slot (or an item is resolved first) (S40).*
> - How does Kanban planning differ from Scrum planning? *Kanban is continuous flow without fixed-length iterations; when an item completes, another item is added (S42).*

## 5. Applicability, strengths, weaknesses and exercises

### Comparing XP, Scrum and Kanban

> [!note] Supplementary — side-by-side comparison across the three frameworks
> | Dimension | Extreme Programming (XP) | Scrum | Kanban |
> | --- | --- | --- | --- |
> | Primary focus | Engineering practices (coding, testing, refactoring) | Iterative project delivery cadence | Continuous flow and bottleneck removal |
> | Cadence | Short iterations and small releases (S10–S11) | Fixed-length **Sprints** (max 1 month, S25) | **No iterations**; pull new work when a slot opens (S42) |
> | Core roles | Customer + Developers (S10, S20) | Scrum Master, Product Owner, Team, Manager (S28) | Respects existing roles and titles (S38) |
> | Signature control | 12 generative practices, CI loop, 40-hour week | Product/Sprint Backlog, Burndown, Daily Scrum, Review, Retro | Visual board, explicit **WIP limits**, Cumulative Flow Diagram |

### Where agile methods work best, and where they struggle

Agile is not universal; the slides identify a clear sweet spot (S44) and clear strengths/weaknesses (S45):

- **Best conditions for Agile** (S44):
  - **Small teams:** **2–20 people**.
  - **Short iterations:** **1–2 weeks**.
  - **Collocated teams:** working together physically (**not recommended for distributed teams**).
  - **Non-safety-critical systems**.

| Aspect | Point in the slides | Slide |
| --- | --- | --- |
| **Strength — Empowering teams** | Agile empowers teams in less complex projects | S45 |
| **Strength — Dynamic environments** | Agile thrives in dynamic environments with rapid requirement changes | S45 |
| **Weakness — Large projects** | Agile struggles in large projects with high complexity | S45 |
| **Weakness — Safety-critical systems** | Agile is challenging in safety-critical systems due to complexity and assurance needs | S45 |

### In-class exercises (S47–S49)

The lecture ends with three team exercises (summarized here only; project outputs are left to your team):

- **Exercise 1 — Waterfall vs. Scrum (S47):** In groups of 4–5, compare Waterfall and Scrum differences, prepare slides and present in class.
- **Exercise 2 — Project plan in Scrum (S48):** Revise your team's whole project plan into `Sprint 1`, `Sprint 2`, ..., `Sprint N`, assigning tasks, bugs and issues from project start to project end.
- **Exercise 3 — Sprint Review and Retrospective (S49):** Run a ~15 min **Sprint Review** (restate Sprint Goal, demo live working Increment with *no slides*, classify items as Completed / Partially completed / Issues remaining) followed by a ~15 min **Sprint Retrospective** (Scrum Team only, Scrum Master facilitates, Start/Stop/Continue notes, group/discuss/vote, agree on 3–4 improvement actions).

## Exam focus

> [!tip] What an exam is likely to ask
> - **Agile Manifesto**: state all **four value pairs** accurately and explain the caveat ("while there is value in the items on the right...") (S3); match scenarios to the **12 principles** (S4–S6).
> - **Extreme Programming (XP)**: its core philosophy ("push good practices to extremes", S8) and key practices — **Planning Game** (Customer = business vs Developer = software decisions, S10), **Small Releases & velocity** (S11), **Simple Design** (S13), **Unit vs Functional tests** (S14), **Refactoring** (S15), **Pair Programming** (cycle time vs effort trade-off, S16), **Continuous Integration** (S18), **40-hour Week** (S19), **On-site Customer** (S20).
> - **Scrum**: **Product Backlog vs Sprint Backlog** (S24, S27), the **4 roles** in this course (Scrum Master, Product Owner, Team, Manager, S28), **Daily Scrum**, **Sprint Review** (live demo + stakeholders + revised Product Backlog output, S30) vs **Sprint Retrospective** (team only + Start/Stop/Continue + no-blame improvement actions, S31).
> - **Kanban**: origins (Toyota / Ohno → Anderson 2004, S33–S34), **4 principles** (respect current roles/processes, evolutionary change, S38), **3 core practices** (visualize board, **limit WIP**, reports like CFD, S39–S41), and **cycle time** / no-iteration flow (S42).
> - **Suitability**: conditions where Agile works best (**2–20 people, 1–2 weeks, collocated, non safety-critical**, S44) and where it struggles (**large complex projects, safety-critical systems, distributed teams**, S44–S45).

## Common misconceptions and important distinctions

- **Agile ≠ no planning and no documentation**: the Manifesto values working software and responding to change *more*, not processes, plans or documentation at zero (S3).
- **Waterfall vs Agile is a spectrum, not just two boxes**: seen in [[Library/software-engineering/software-processes|Lecture 2]], and here reflected in choosing 1–2 week iterations, WIP limits, or heavyweight assurance depending on project risk and safety criticality (S44–S45).
- **Unit tests vs Functional tests in XP**: programmers write unit tests; customers write functional tests to define whether a story is complete (S14).
- **Product Backlog vs Sprint Backlog**: the Product Backlog holds all prioritized requirements for the whole product; the Sprint Backlog holds only the items/tasks selected for the current Sprint (S24, S27).
- **Sprint Review vs Sprint Retrospective**: Review inspects the **product Increment** with stakeholders; Retrospective inspects the **team's process** with only the Scrum Team (S30–S31).
- **Scrum vs Kanban**: Scrum uses timeboxed Sprints with defined roles and events; Kanban uses continuous flow with WIP limits and keeps existing roles/processes intact at the start (S25, S38, S42).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| Agile Manifesto | 4 value pairs + 12 principles valuing people, working software, collaboration and adaptability | S3–S6 |
| XP | Push good practices to extremes; 12 generative practices (Planning Game, CI, Pairing, Testing, Refactoring, 40h week) | S8–S21 |
| Scrum | Iterative timeboxed Sprints; Backlog, Burndown, Impediments; 4 roles; Review + Retrospective | S23–S31 |
| Kanban | Toyota → Anderson (2004); visualize board, limit WIP, measure flow (CFD); continuous flow, short cycle time | S33–S42 |
| Suitability | Best for 2–20 collocated people, 1–2 week cycles, non-safety-critical; struggles on large/safety-critical projects | S44–S45 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Agile Manifesto** | The 4 values and 12 principles guiding agile software development |
| **Extreme Programming (XP)** | An agile method emphasizing continuous engineering practices pushed to extremes |
| **Planning Game** | XP planning split between customer business decisions and developer technical decisions |
| **project velocity** | Work (e.g., stories) completed per iteration to track progress |
| **pair programming** | Two developers writing production code together at one workstation |
| **continuous integration (CI)** | Frequently integrating, building and testing code so the system always works |
| **Product Backlog** | Prioritized list of all desired product requirements |
| **Sprint Backlog** | Subset of Product Backlog items and tasks committed to the current Sprint |
| **Sprint Review** | End-of-Sprint working session where the team demos live software to stakeholders |
| **Sprint Retrospective** | Team-only end-of-Sprint reflection (e.g., Start/Stop/Continue) to improve the process |
| **Work in Progress (WIP) limit** | Maximum number of work items allowed in a Kanban stage at one time |
| **cycle time** | Time a single work item takes to move from start to finish |

## Review questions

Questions 1–7 match the lecture's **Quick Quiz** (S46); 8–10 check the remaining key comparisons.

1. Which is valued more: "following a plan" or "responding to change"? (S46)
2. In XP's Planning Game, who makes business decisions, and who makes software decisions? (S46)
3. Which role facilitates Scrum practices and enforces its principles? (S46)
4. How does the Product Backlog differ from the Sprint Backlog? (S46)
5. What does "limit work in progress (WIP)" mean in practice? (S46)
6. Name two kinds of projects where agile methods struggle. (S46)
7. What are key characteristics of XP, Scrum, and Kanban? (S46)
8. In XP, why does Small Releases warn about "user conservation of familiarity", and why does 40-hour Week say "no heroes"?
9. Distinguish a **Sprint Review** from a **Sprint Retrospective** by who attends, what is inspected, and what each outputs.
10. State the four optimal conditions listed on S44 for applying agile methods.

> [!question]- Short answers
> 1. **Responding to change** is valued more than following a plan (though plans still have value) (S3, S46).
> 2. **Customer** makes business decisions (scope, priorities); **Developer** makes software decisions (estimates, design) (S10, S46).
> 3. The **Scrum Master** facilitates Scrum practices and enforces Scrum principles (S28, S46).
> 4. The **Product Backlog** is the prioritized list of all product requirements; the **Sprint Backlog** holds only the requirements/tasks allocated to the current Sprint (S24, S27, S46).
> 5. Capping the number of active items in a Kanban column (e.g. `WIP 3`): developers must finish current items before starting a new one, which waits until a slot opens (S40, S46).
> 6. **Large projects with high complexity** and **safety-critical systems** (also **distributed teams** are not recommended on S44) (S44–S46).
> 7. **XP:** 12 engineering practices pushed to extremes (pair programming, CI, unit/functional tests, refactoring, simple design, 40-hour week). **Scrum:** timeboxed Sprints, Product/Sprint Backlogs, defined roles and ceremonies (Daily Scrum, Sprint Review, Retrospective). **Kanban:** continuous flow with no fixed iterations, visual board, explicit WIP limits, evolutionary change respecting existing roles (S9, S24–S31, S38–S42, S46).
> 8. Frequent releases force users to relearn changing behavior; sustained 40-hour weeks prevent burnout because knowledge transfer happens at a bounded rate (S11, S19).
> 9. **Sprint Review:** Scrum Team + stakeholders; inspects the live working Increment; outputs a revised Product Backlog (S30). **Sprint Retrospective:** Scrum Team only (facilitated by Scrum Master); inspects processes/tools/DoD via Start/Stop/Continue; outputs process improvement actions without blame (S31).
> 10. Small teams (2–20 people), short iterations (1–2 weeks), collocated teams (not distributed), and non-safety-critical systems (S44).

## References

- Lecture slides: `Agile Methods (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 3 (listed in syllabus §5).

[[Library/software-engineering/software-testing|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/study-review|Exam preparation]]
