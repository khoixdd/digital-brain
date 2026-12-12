---
title: Lecture 3 — Project Management
note_id: software-engineering-project-management
lang: en
type: article
order: 3
sources:
  - Project Management (local teaching source) (slides 1–57)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapters 22–23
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
> - **Source.** Lecture slides `Project Management (local teaching source)` (57 slides). **(S38)** means "slide 38". Slides 19 and 40 are diagrams and were read as images. In-class exercises (S29–S30, S48) are described but not solved for a real team.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add worked examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/software-processes|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-requirements|Next lecture]]

## Why this lecture matters

Lecture 1 showed that most software projects are late, over budget or fail, and that the causes are rarely the code. **Project management** is the work of keeping a project on track: deciding what to do and in what order, estimating how long it will take, spotting what could go wrong before it does, and keeping a team working well together. This lecture covers the project manager's role and skills, **planning**, **scheduling** (milestones, Gantt charts), **estimation** (including planning poker), **risk management** (with the risk exposure formula you are expected to compute) and **team building**.

**Roadmap.**

1. The project manager: goals, roles and skills (§1).
2. Project planning: inputs, techniques, plans (§2).
3. Scheduling and estimation (§3).
4. Risk management: identify, analyse, plan, monitor (§4).
5. Building and managing teams (§5).

**Before you start:** [[Library/software-engineering/software-processes|Lecture 2]] (process models; plans depend on the process chosen).

## 1. The project manager

The goal of project management is to deliver software **on time**, **within budget**, **in line with the requirements**, with **high quality** and **satisfied customers** (S3). It is crucial to project success; the responsibility lies with the project manager, program manager, team lead, test manager and others (S3).

The **project manager (PM)** leads the team to achieve the project objectives and plays many roles, dealing with stakeholders, suppliers, customers, end users, sponsors, steering committees, the project management office (PMO) and resource managers (S4). The PM's sphere of influence covers four levels (S5): the **project** (lead the team; manage scope, schedule, budget, quality), the **organization** (PMO, sponsors, committees), the **industry** (best practices, communities such as PMI and IPMA) and the **professional discipline** (contribute knowledge, mentor). A key point: the PM **rarely has direct power** over resources and must **influence without authority**, by persuasion and negotiation (S5).

Three skill areas (S6–S9):

| Skill area | What it covers |
| --- | --- |
| **Technical project management** | schedule, issues and risks, costs, resources; technical decisions such as the process (Scrum or RUP), estimation and prioritization (S7) |
| **Strategic and business management** | business value, alignment with strategy (ROI, KPIs), cost-benefit analysis, change management, systems thinking, portfolio awareness (S8) |
| **Leadership** | motivating, coaching, supporting; vision, optimism, trust, active listening, honesty, giving credit, managing expectations, lifelong learning (S9) |

Common management activities (S10): writing proposals, estimating and costing, planning and scheduling, team building, monitoring and controlling, customer and user relations, reporting.

**Why software projects are different** (S11): software is **intangible** (you cannot see progress), **flexible** (easy to change, so it changes often), software processes are flexible (not standardized), and projects **depend on human factors**.

## 2. Project planning

**Planning** defines the goals: what, who, when (and how) (S13). It is **continuous**: it starts early, lasts until the end, and plans are revised to reflect reality. Its activities and artifacts depend on the process followed; agile projects need less up-front planning than traditional ones (S13).

| Inputs (S14–S15) | Tools and techniques (S14, S16) | Outputs |
| --- | --- | --- |
| project proposal (objectives, initial costs and risks, staffing); organizational policies; standard processes (templates, procedures, guidelines); historical data and lessons learned | expert judgment (tailor processes, prioritize, decide resources and plans), process tailoring, prioritization, brainstorming, checklists, interviews, meetings | many plans |

The **plans** (S17): software development plan (SDP), budget and schedule, staffing plan, training plan, risk management plan, testing plan, deployment plan, configuration management plan, quality management plan, monitoring and controlling, software acceptance plan.

Six main activities form the **software development plan** (S18):

1. estimate overall effort, cost and staff;
2. plan phases and iterations;
3. define and customize the processes;
4. assign roles and responsibilities;
5. plan training needs;
6. identify and assess risks.

Effective planning, as a staircase (S19): define the scope → develop the plan → organize tasks → use scheduling → apply estimation → monitor and adjust.

> [!question]- Check yourself — planning
> - Why is planning called continuous? *It starts early, lasts the whole project, and plans are revised as reality changes (S13).*
> - Name four plans besides the software development plan. *E.g. risk management, testing, staffing, configuration management (S17).*

## 3. Scheduling and estimation

### 3.1 Scheduling

**Scheduling** assigns the right people to the right tasks at the right time (S21): break down tasks and estimate time and resources; organize tasks to run concurrently; minimize dependencies, slack and waiting time; balance the workload. It needs intuition and experience (S21).

Challenges (S22):

- estimating each task is difficult; productivity is **not proportional** to the number of people;
- **adding people to a late project makes it later** (communication overhead, extra training, dependencies);
- unexpected things always happen, so plan **contingency**.

Tasks are organized to produce tangible outputs (S23). A **milestone** is the end point of a period, usually marked by a set of **deliverables**, which are results delivered to customers or users. Example release sequence: build 1, build 2, … release candidates, alpha, beta, general availability (GA) (S23).

A **Gantt chart** shows tasks as bars (duration, assignee, progress), with subtasks, milestones and four kinds of dependency (S24): **finish-to-start** (B starts after A finishes, the most common), **start-to-start**, **finish-to-finish**, **start-to-finish**.

### 3.2 Estimation

A PM estimates four quantities (S25): **effort** (total person-time), **staff** (number of people), **schedule / time** (duration) and **cost** (money). Estimates feed bidding, budgets, recruitment, scheduling and overall management.

Estimation approaches (S26):

| Category | Examples |
| --- | --- |
| Experience-based, bottom-up | expert judgment over a work breakdown structure |
| Analogy (combination) | compare with similar past projects |
| Parametric models (model-based) | COCOMO, SLIM, SEER-SEM, regression |
| Size-based models | function points, use-case points, story points |
| Group consensus | planning poker, wideband Delphi |
| Price to win | bidding |

**Planning poker** estimates the size of work in ideal hours through discussion to reach consensus (S27). Process (S28):

1. everyone gathers in a meeting;
2. choose one feature as the **standard**;
3. decide its size (e.g. 5 ideal hours);
4. estimate each other feature, one at a time, **relative to the standard**: each person picks a number from the **Fibonacci sequence**; if the estimates are similar, move on; otherwise discuss and estimate again.

Benefits: consensus tends to be accurate, everyone understands the tasks, unclear requirements surface (S27).

> [!note] Supplementary — one planning-poker round
> The standard feature "log in" is 5 ideal hours. For "search products", three people show 8, 8 and 13; one shows 3. The person with 3 explains they forgot filters; the 13 explains the database index is missing. After discussion everyone shows 8 or 13; another short discussion settles on 13. Disagreement is useful: it surfaces assumptions.

> [!question]- Check yourself — scheduling and estimation
> - Why does adding people to a late project make it later? *New people need training and add communication overhead, and many tasks cannot be split (S22).*
> - What is the difference between a milestone and a deliverable? *A milestone is the end point of a period; deliverables are results handed to customers or users, often marking a milestone (S23).*
> - Why does planning poker use the Fibonacci sequence? *The slide only prescribes Fibonacci numbers (S28); the usual explanation is that the gaps grow with size, matching the larger uncertainty of bigger tasks and avoiding false precision.*

## 4. Risk management

### 4.1 Risks and their types

Risk management aims to **minimize the effects of risks** (S32). A **risk** is the probability that some adverse circumstance occurs (e.g. people leave the team); it can affect the schedule or resources, the quality or performance of the software, the cost, etc. (S32). Risks affect the **project**, the **product** or the **business** (S33):

| Risk | Affects | Description (S33) |
| --- | --- | --- |
| staff turnover | project | experienced staff leave before the end |
| management change | project | new management with different priorities |
| hardware unavailability | project | essential hardware arrives late |
| requirements change | project and product | more requirement changes than expected |
| specification delays | project and product | interface specifications late |
| size underestimate | project and product | the system is bigger than estimated |
| CASE tool under-performance | product | tools do not perform as expected |
| technology change | business | the technology is superseded |
| product competition | business | a competitor releases first |

### 4.2 The process

Two groups of three activities (S34–S35):

- **Risk assessment**: **identification** (checklists, assumption and decomposition analysis), **analysis** (performance and cost models, network and decision analysis), **prioritization** (risk exposure, risk leverage, compound risk reduction).
- **Risk control**: **management planning** (buying information, avoidance, transfer, reduction, element planning), **resolution** (prototypes, simulations, benchmarks, staffing), **monitoring** (milestone tracking, top-10 tracking, reassessment, corrective action).

**Identification** looks for five types of risk (S36–S37):

| Type | Example risks (S37) |
| --- | --- |
| Technology | the database cannot handle the expected transactions per second; reused components are defective |
| People | staff with the needed skills cannot be recruited; key staff are ill at critical times; training is unavailable |
| Organisational | restructuring changes the responsible managers; financial problems cut the budget |
| Requirements | changes requiring major redesign; customers do not understand the impact of changes |
| Estimation | development time underestimated; software size underestimated |

### 4.3 Analysis and prioritization: risk exposure

Assess the probability and seriousness of each risk (S38):

$$
\text{Risk exposure (RE)} = \text{Probability} \times \text{Loss}
$$

Probability can be categorical (very low … very high) or a number from 0% to 100%; loss can be categorical (catastrophic, serious, tolerable, insignificant) or a number such as a cost (S38). To compute with categories, the lecture maps them to numbers (S39):

| Probability | Value | Loss | Value |
| --- | --- | --- | --- |
| Unlikely | 10 | Negligible | 10 |
| Seldom | 25 | Insignificant | 25 |
| Occasional | 50 | Moderate | 50 |
| Likely | 75 | Serious | 75 |
| Frequently | 90 | Catastrophic | 90 |

The risk matrix (S40) colours each combination Low, Medium, High or Very high; for example Likely × Catastrophic and Frequently × Serious are **very high**, Occasional × Moderate is **high**, Seldom × Serious is **medium**, and anything Unlikely or Negligible is **low**.

Worked with categories (S41):

| Risk | Probability | Loss | RE |
| --- | --- | --- | --- |
| financial problems force budget cuts | Seldom (25) | Catastrophic (90) | 2,250 |
| cannot recruit staff with the required skills | Likely (75) | Catastrophic (90) | 6,750 |
| key staff ill at critical times | Occasional (50) | Serious (75) | 3,750 |
| reused components are defective | Occasional (50) | Serious (75) | 3,750 |
| requirement changes need major redesign | Occasional (50) | Serious (75) | 3,750 |
| restructuring changes management | Likely (75) | Serious (75) | 5,625 |

Risks are **ranked by RE**, highest first (S42). With numbers (S42):

| Rank | Risk | Probability (%) | Loss (person-months) | RE |
| --- | --- | --- | --- | --- |
| 1 | underestimate staff | 20 | 2 | 40 |
| 2 | experienced staff leave | 15 | 2 | 30 |
| 3 | cannot recruit experienced staff on time | 10 | 2 | 20 |
| 4 | customers not supportive | 5 | 3 | 15 |

> [!note] Supplementary — reading the units on S42
> On S42 the probability is written as a percentage, so 20 × 2 = 40 is "percent × person-months". The ranking is correct, but the **expected loss** is 0.20 × 2 = 0.4 person-months. Likewise, the categorical scores on S39–S41 are ranking scores, not money or time.

> [!question]- Check yourself — risk exposure
> - A risk is Occasional with Catastrophic loss. What is its RE with the S39 values? *50 × 90 = 4,500.*
> - Rank: A (Likely, Moderate) and B (Seldom, Catastrophic). *A: 75 × 50 = 3,750; B: 25 × 90 = 2,250; A first.*
> - A risk has probability 30% and loss 4 person-months. Expected loss? *0.30 × 4 = 1.2 person-months.*

### 4.4 Planning and monitoring

Strategies for each risk (S43): **avoidance** (reduce the probability), **minimization** (reduce the impact), **contingency plans** (followed if the risk occurs), **risk transfer** (e.g. to an insurer or supplier) and **buying information** (e.g. a prototype). Examples (S44–S45):

| Risk | Strategy |
| --- | --- |
| organisational financial problems / restructuring | brief senior management on how the project contributes to business goals |
| recruitment problems | warn the customer of possible delays; consider buying components |
| staff illness | reorganize so work overlaps and people understand each other's jobs |
| defective components | replace them with bought-in components of known reliability |
| requirements changes | keep traceability to assess impact; maximize information hiding in the design |
| database performance | consider buying a higher-performance database |
| underestimated development time | consider buying components or using a program generator |

**Risk indicators** warn that a risk is becoming real (S46): technology (late hardware, many technology problems), people (low morale, poor relationships, job availability), organisational (gossip, no action by senior management), requirements (many change requests, customer complaints), estimation (missed schedule, defects not cleared).

**Monitoring and controlling** (S47): reassess each risk regularly (probabilities change); keep a **top-10 risk list**; review high-priority risks at management meetings and report them weekly; act when problems occur.

## 5. Building and managing teams

A team organization chart (S50) shows, for a 20-person project: project management (PM, team leads), business analysis, design (technical architect, designers, DBA) and development (backend, front-end, full-stack).

**Team building** is the process of making people work together and improving the team's performance (S51). Objectives: trust and teamwork, high achievement, better knowledge and skills, productivity, cohesion, empowerment (S51). Techniques (S52): open and effective communication, team-building opportunities, trust, constructive conflict management, collaborative problem solving and decision making. Tools (S53): colocation (same workspace), technology (video conferencing, messaging), recognition and rewards, training and coaching, individual and team assessments, meetings.

**Managing a team** means tracking progress and performance, giving feedback, resolving issues, managing conflicts and risks (S54). Tools (S55): team skills (conflict management, decision making, emotional intelligence, influencing, leadership) and a four-step problem-solving cycle: identify the problem → investigate and analyse → solve → validate the solution.

Common pitfalls (S56): unclear objectives and scope; underestimating complexity; communication breakdown and unclear roles; poor scheduling and resource allocation; ignoring risk management.

Key points (S57): project management is crucial to success; the main activities are team building, planning, estimating, scheduling, monitoring and controlling; project management is **iterative**, from start to end.

> [!question]- Check yourself — teams
> Name the four steps of problem solving on S55, and two common pitfalls from S56. *Identify, investigate and analyse, solve, validate; e.g. unclear scope, ignoring risk management.*

## Exam focus

> [!tip] What an exam is likely to ask
> - **Goals of project management** and **why software projects are different** (intangible, flexible, human factors) (S3, S11).
> - **The PM's three skill areas** and "influencing without authority" (S5–S9).
> - **Planning**: why it is continuous; inputs, techniques, the list of plans, six activities of the SDP (S13–S18).
> - **Scheduling**: goals, challenges ("adding people to a late project makes it later"), milestones vs deliverables, Gantt dependencies (S21–S24).
> - **Estimation**: effort, staff, time, cost; approaches; **planning poker** steps (S25–S28).
> - **Risk management**: project / product / business risks; the six activities; five risk types with examples (S32–S37).
> - **Compute risk exposure** with categories or numbers, and rank risks (S38–S42).
> - **Risk strategies** (avoid, minimize, contingency, transfer, buy information), indicators, monitoring (S43–S47).
> - **Team building and management**; pitfalls (S51–S56).

## Common misconceptions and important distinctions

- **More people do not mean a shorter schedule**: adding people late makes it later (S22).
- **Planning is not done once**: plans are revised throughout (S13).
- **Milestone ≠ deliverable**: a point in time vs a result handed over (S23).
- **Risk ≠ problem**: a risk is a possible future event with a probability; once it happens it is a problem handled by the contingency plan (S32, S43).
- **RE ranks risks; it is not automatically an expected cost**: check the units (S39–S42).
- **Avoidance vs minimization**: lower the chance vs lower the damage (S43).
- **A PM rarely commands resources directly**: they influence (S5).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| Goals | on time, within budget, per requirements, quality, satisfied customers | S3 |
| PM skills | technical, strategic/business, leadership | S6–S9 |
| Software differs | intangible, flexible, human-dependent | S11 |
| Planning | continuous; many plans; six SDP activities | S13–S18 |
| Scheduling | right people, right tasks, right time; Gantt; milestones | S21–S24 |
| Estimation | effort, staff, time, cost; planning poker | S25–S28 |
| Risk | identify, analyse, prioritize; plan, resolve, monitor | S32–S35 |
| Risk exposure | probability × loss; rank by RE | S38–S42 |
| Strategies | avoid, minimize, contingency, transfer, buy information | S43–S45 |
| Teams | trust, communication, conflict management, problem solving | S51–S55 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **project manager (PM)** | the person who leads the team to meet the project's objectives |
| **software development plan (SDP)** | the main plan: effort, phases, processes, roles, training, risks |
| **milestone / deliverable** | end of a period / a result given to customers or users |
| **Gantt chart** | a bar chart of tasks over time with dependencies |
| **effort** | total person-time, e.g. person-months |
| **planning poker** | team estimation by comparing features with a standard, using Fibonacci numbers |
| **COCOMO, function points** | a parametric estimation model; a size measure of functionality |
| **risk** | a possible adverse event with some probability |
| **risk exposure (RE)** | probability × loss, used to rank risks |
| **contingency plan** | what to do if the risk actually happens |
| **risk indicator** | an early sign that a risk is becoming real |

## Review questions

1. State the goals of software project management.
2. Give three ways software projects differ from other projects.
3. List the six main activities that form the software development plan.
4. Explain "adding people to a late project makes it later".
5. Describe the four steps of planning poker.
6. Name the three categories of risk effect (project, product, business) with an example each.
7. Name the five risk types and one example of each.
8. Compute the RE of a Likely risk with Serious loss, and of a risk with 40% probability and 3 person-months of loss.
9. Name the five risk strategies on S43.
10. Name three techniques for building a high-achieving team.

> [!question]- Short answers
> 1. On time, within budget, according to requirements, high quality, satisfied customers (S3).
> 2. Software is intangible; it is flexible; software processes are flexible; projects depend on human factors (S11).
> 3. Estimate effort, cost and staff; plan phases and iterations; define and customize processes; assign roles; plan training; identify and assess risks (S18).
> 4. Newcomers need training and add communication overhead, and tasks have dependencies, so productivity drops before it rises (S22).
> 5. Gather the team; pick a standard feature; size it; estimate each other feature relative to it with Fibonacci numbers, discussing until estimates converge (S28).
> 6. Project: staff turnover; product: CASE tool under-performance; business: product competition (S33).
> 7. Technology (slow database), people (cannot recruit), organisational (budget cut), requirements (major changes), estimation (time underestimated) (S37).
> 8. 75 × 75 = 5,625 (S39, S41); 0.40 × 3 = 1.2 person-months expected loss (40 × 3 = 120 in the percent form of S42).
> 9. Avoidance, minimization, contingency plans, risk transfer, buying information (S43).
> 10. Open communication, building trust, constructive conflict management (also team-building opportunities, collaborative problem solving and decision making) (S52).

## References

- Lecture slides: `Project Management (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapters 22 (project management) and 23 (project planning).
- Project Management Institute, *PMBOK Guide* (cited on S4).

[[Library/software-engineering/software-processes|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-requirements|Next lecture]]
