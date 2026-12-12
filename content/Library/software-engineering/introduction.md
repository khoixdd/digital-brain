---
title: Lecture 1 — Introduction to Software Engineering
note_id: software-engineering-introduction
lang: en
type: article
order: 1
sources:
  - Introduction (local teaching source) (slides 1–62)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 1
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
> - **Source.** Lecture slides `Introduction (local teaching source)` (62 slides). **(S18)** means "slide 18". Slides 1–14 are the course introduction; administrative details (staff, grading, schedule) are left out on purpose.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-processes|Next lecture]]

## Why this lecture matters

You already know how to write a program that works on your own computer. Real software is different: a banking app or a hospital system is built by many people, for users who are not programmers, over months or years, within a budget, and it must keep working while the world around it changes. Most failed software projects did not fail because nobody could write the code; they failed because the requirements were unclear, users were not involved, or expectations were unrealistic. **Software engineering** is the discipline that deals with all of this. This first lecture defines it, explains why it matters, gives a short history, answers the standard "frequently asked questions" (what is software, what is a process, what makes software good), looks at how AI is changing the field, and ends with the professional and ethical duties of a software engineer.

**Roadmap.**

1. What the course covers (§1).
2. What software engineering is, and why projects fail without it (§2).
3. Six eras of software engineering in one table (§3).
4. Frequently asked questions: software, process, process model, costs, methods (§4).
5. Good software and the main challenges (§5).
6. Current trends: AI in software engineering (§6).
7. Professional and ethical responsibility (§7).

**Before you start:** the course assumes programming skills and data structures (S4). No other software engineering knowledge is needed.

## 1. What the course covers

Software Engineering Foundations is one of the first software engineering courses. It introduces the basic concepts, principles, practices, methods, techniques and tools used to develop and maintain software, and applies them to building software **in teams** (S4). The topics are software management, software processes, agile development, requirements engineering, analysis and design, testing, user interface design and software quality (S5). The main textbook is Sommerville's *Software Engineering* (10th edition) (S5).

By the end, students should be able to apply the basic concepts, write clear and structured requirements, analyse and design systems, implement from a design, test (including automated testing), use a software process, plan and monitor a project, and work as a team with the right tools (S6).

## 2. What software engineering is

### 2.1 Definition and goals

**Software engineering** is an engineering discipline concerned with the theories, methods and tools for **professional** software development (S18, S36). Its four goals (S18):

- **cost-effective**: within budget;
- **on time**;
- **high quality**;
- **satisfying the customer's needs**.

Why it matters: the economies of all developed nations depend on software, and more and more systems are controlled by software (S17).

### 2.2 Software costs

A classic chart (Boehm, 1981) shows the share of a computer system's cost spent on software growing from under 20% in the mid-1950s to more than 80% by the mid-1980s; the rest is hardware (S19). The lessons (S20):

- software costs often dominate the cost of the whole system;
- the software on a PC often costs more than the PC;
- software costs **more to maintain than to develop**;
- so the key objective is **cost-effective** development.

### 2.3 Projects still fail

The Standish Group's CHAOS reports classify IT projects as **successful**, **challenged** (late, over budget or missing features) or **failed** (S21):

| Year | Challenged | Failed | Successful |
| --- | --- | --- | --- |
| 2004 | 51% | 19% | 30% |
| 2009 | 46% | 21% | 33% |
| 2014 | 42% | 19% | 39% |
| 2020 | 46% | 19% | 35% |

Even in 2020, roughly two projects in three were challenged or failed. A 1995 survey of 8,000 projects in 352 companies lists why (S22): lack of user input (12.8%), incomplete requirements and specifications (12.3%), changing requirements and specifications (11.8%), lack of executive support (7.5%), technology incompetence (7.0%), lack of resources (6.4%), unrealistic expectations (5.9%), unclear objectives (5.3%), unrealistic time frames (4.3%), new technology (3.7%), other (23.0%). The slide highlights the requirement- and expectation-related reasons: most of the top causes are about **what** to build and **who** is involved, not about programming.

> [!question]- Check yourself — definition and failures
> - State the four goals of software engineering. *Within budget, on time, high quality, satisfying the customer's needs (S18).*
> - Which costs more over a system's life, developing or maintaining software? *Maintaining (S20).*
> - Name the three most frequent failure reasons on S22. What do they have in common? *Lack of user input, incomplete requirements, changing requirements: all are about requirements and users, not code.*

## 3. Six eras of software engineering

The lecture groups nineteen milestones into six eras (S23–S30):

| Era | Milestones (examples) | Main idea |
| --- | --- | --- |
| 1960s–70s: foundations | structured programming; the name "software engineering" (NATO conferences, 1968–1970); waterfall | control complexity; name the discipline in response to the "software crisis"; sequential phases (S24) |
| 1970s–80s: structure and risk | structured analysis and design; prototyping; spiral model (Boehm, 1986) | data-flow diagrams and decomposition; build prototypes early; iterate with explicit risk management (S25) |
| 1980s–90s: objects | object-oriented development; Rational Unified Process (RUP) | encapsulation, inheritance, polymorphism; iterative, architecture-centric, use-case-driven (S26) |
| 1999–2000s: agile | Extreme Programming (XP); Agile Manifesto; Scrum; Lean | short iterations, test-driven development, pair programming; sprints and a product backlog; eliminate waste (S27) |
| 2009–2010s: continuous | DevOps; continuous delivery/deployment; DevSecOps / SRE; cloud-native microservices; continuous product engineering | automate build, test and release (CI/CD); build in security and reliability; independently deployable services (S28–S29) |
| 2020s–now: AI | AI-assisted SE; agentic SE | language models help with requirements, code, tests, docs; agents plan, implement, test and fix iteratively (S30) |

The thread through all eras (S31): each one **shortened the feedback loop**, the time between writing software and learning whether it works, from months or years (plan-driven) to months (iterative), weeks (agile), hours to days (continuous) and minutes (AI-assisted).

> [!question]- Check yourself — history
> - Why was the term "software engineering" coined at the NATO conferences? *As a response to the "software crisis": projects were late, over budget and unreliable (S24).*
> - What did the spiral model add to iteration? *Explicit risk management (S25).*
> - What single trend connects all six eras? *A shorter feedback loop (S31).*

## 4. Frequently asked questions

The lecture answers a list of standard questions (S33–S34), mostly from Sommerville.

**What is software?** Computer programs **and their documentation**: requirements, design models, user manuals (S35). Products are **generic** (sold to many customers, e.g. a word processor) or **custom / bespoke** (built for one customer's specification). Software can be created by writing new programs, configuring generic systems, or reusing existing software (S35).

**Software engineering vs computer science?** Computer science studies theory and fundamentals; software engineering is about the practicalities of developing and delivering useful software. Computer science theory alone is not enough to produce successful software (S37).

**Software engineering vs system engineering?** System engineering covers all aspects of building computer-based systems: hardware, software and process. Software engineering is the part concerned with the software (S38).

**What is a software process?** A set of activities whose goal is developing or evolving software (S39). The four generic activities:

1. **Specification**: what the system should do, and its constraints.
2. **Development**: producing the system.
3. **Validation**: checking that it is what the customer wants.
4. **Evolution**: changing it as demands change.

**What is a software process model?** A **simplified representation** of a process from one perspective (S40): workflow (sequence of activities), data flow (information flow) or role/action (who does what). Generic models: waterfall, iterative development, component-based software engineering. [[Library/software-engineering/software-processes|Lecture 2]] studies them.

**What does software engineering cost?** Roughly 60% development and 40% testing; for custom software, **evolution** often costs more than development (understanding code, fixing errors, new features, rules and environments). Costs depend on requirements, complexity, people, platform and tools (S41).

**What are software engineering methods?** Structured approaches made of (S50): **model descriptions** (which graphical models to produce), **rules** (constraints on those models), **recommendations** (good design advice) and **process guidance** (which activities to follow).

> [!note] Supplementary — specification vs validation in one example
> For a library app, **specification** writes down "a member can borrow at most 5 books"; **validation** checks, with the librarians, that the finished app enforces exactly that and that this is really what they wanted.

> [!question]- Check yourself — FAQs
> - Is a user manual part of the software? *Yes: software is programs plus documentation (S35).*
> - Name the four generic process activities. *Specification, development, validation, evolution (S39).*
> - What is the difference between a process and a process model? *The process is the actual set of activities; a model is a simplified description of it from one perspective (S39–S40).*

## 5. Good software and the main challenges

Good software delivers the required functionality and has four essential attributes (S51):

| Attribute | Meaning |
| --- | --- |
| **Maintainability** | it can evolve to meet changing needs |
| **Dependability** | it can be trusted (reliable, secure, safe) |
| **Efficiency** | it does not waste system resources |
| **Acceptability** | users accept it: understandable, usable, compatible with their other systems |

Three key challenges (S52): **heterogeneity** (software must run on many platforms and environments), **delivery** (deliver faster) and **trust** (show users that the software can be trusted).

## 6. Trends: AI and software engineering

Four trends (S42–S45):

1. **Intelligent software engineering**: AI applied **to** software engineering methods and tools, and software engineering **for** AI-enabled systems.
2. **Low-code and no-code development**: building apps with minimal coding, helped by AI (platforms such as WordPress, Wix, Airtable, Salesforce, Shopify, Webflow).
3. **Generative AI for software development**: generating code and tests from text, performing tasks autonomously ("vibe coding").
4. **Agentic systems**: AI agents that learn, act and decide, with language models at the centre.

An **AI-driven software development lifecycle** uses AI to automate, augment and accelerate every phase (S46–S48): extracting requirements from text, suggesting architectures, generating 30–50% or more of the code, automated review with human oversight, generated test suites, AI-optimised pipelines, anomaly detection in monitoring, and suggested patches. Implications (S49): faster delivery and higher productivity, fewer engineers for the same system, potentially better quality, and changed roles and skills.

## 7. Professional and ethical responsibility

Software engineering involves more than technical skill: engineers must act honestly and ethically, and **ethical behaviour is more than obeying the law** (S53). Four issues of professional responsibility (S54–S55):

- **Confidentiality**: respect the confidentiality of employers and clients.
- **Competence**: do not misrepresent your competence or knowingly accept work beyond it.
- **Intellectual property rights**: know the laws on patents and copyright; protect the IP of employers and clients.
- **Computer misuse**: do not use your skills to misuse other people's computers.

The **ACM/IEEE Code of Ethics** gives eight principles to guide decisions (S57–S60):

| Principle | Short form |
| --- | --- |
| PUBLIC | act consistently with the public interest |
| CLIENT AND EMPLOYER | act in their best interest, consistent with the public interest |
| PRODUCT | meet the highest professional standards possible |
| JUDGMENT | keep integrity and independence of judgment |
| MANAGEMENT | managers promote an ethical approach |
| PROFESSION | advance the integrity and reputation of the profession |
| COLLEAGUES | be fair to and supportive of colleagues |
| SELF | keep learning; promote ethical practice |

Ethical dilemmas arise, for example, when you disagree in principle with senior management, or when your employer asks you to release a safety-critical system without thorough testing (S61).

> [!question]- Check yourself — ethics
> Your manager asks you to ship a medical device's software before testing is finished. Which principles are at stake? *PUBLIC (patients' safety comes first), PRODUCT (professional standards) and JUDGMENT (independent judgment); CLIENT AND EMPLOYER interests must stay consistent with the public interest (S58–S61).*

## Exam focus

> [!tip] What an exam is likely to ask
> - **Define software engineering** and its four goals (S18).
> - **What is software**: programs + documentation; generic vs custom products (S35).
> - **SE vs computer science; SE vs system engineering** (S37–S38).
> - **The four generic process activities** and **what a process model is** (S39–S40).
> - **The four attributes of good software** and **three key challenges** (S51–S52).
> - **Cost facts**: software dominates system cost; maintenance/evolution often costs more than development (S19–S20, S41).
> - **Why projects fail** (S21–S22): mostly requirements and users.
> - **Eras and the feedback loop** (S23–S31).
> - **Professional responsibility** (four issues) and the **eight ACM/IEEE principles**; reason about an ethical dilemma (S53–S61).

## Common misconceptions and important distinctions

- **Software is more than code**: documentation and models are part of it (S35).
- **A process model is not the process**: it is a simplified view from one perspective (S40).
- **Development is not the most expensive part**: for custom software, evolution often costs more (S20, S41).
- **Legal is not the same as ethical** (S53).
- **Faster code generation does not guarantee the right product**: requirements, validation and user acceptance still matter (S49, S51).
- **Computer science theory alone does not produce successful software** (S37).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| Definition | discipline for professional development; budget, time, quality, customer needs | S18 |
| Costs | software dominates; maintenance > development | S19–S20, S41 |
| Failures | ~2/3 of projects challenged or failed; top causes are requirements and users | S21–S22 |
| History | six eras; each shortened the feedback loop | S23–S31 |
| Software | programs + documentation; generic or custom | S35 |
| Process | specification, development, validation, evolution | S39 |
| Process model | simplified representation from one perspective | S40 |
| Good software | maintainable, dependable, efficient, acceptable | S51 |
| Challenges | heterogeneity, delivery, trust | S52 |
| Trends | AI-assisted and agentic SE, low-code, AI-driven SDLC | S42–S49 |
| Ethics | confidentiality, competence, IP, misuse; eight ACM/IEEE principles | S53–S61 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **software engineering** | the engineering discipline of building software professionally |
| **generic / custom (bespoke) product** | sold to many customers / built for one customer |
| **software process** | the activities that develop or evolve software |
| **process model** | a simplified description of a process |
| **specification / validation / evolution** | deciding what to build / checking it is what the customer wants / changing it later |
| **maintainability, dependability, efficiency, acceptability** | the four attributes of good software |
| **software crisis** | the 1960s problem of late, over-budget, unreliable software |
| **feedback loop** | the time between writing software and learning whether it works |
| **CI/CD** | continuous integration / continuous delivery: automatic build, test and release |
| **code of ethics** | principles guiding professional decisions (ACM/IEEE) |

## Review questions

1. Define software engineering and list its four goals.
2. Explain the difference between generic and custom software, with an example of each.
3. How does software engineering differ from computer science, and from system engineering?
4. List and explain the four generic activities of a software process.
5. What is a process model? Name the three perspectives on S40.
6. Name the four attributes of good software.
7. According to S41, which costs more for custom software, development or evolution? Why?
8. Using S21–S22, argue that software failures are mostly not programming problems.
9. What idea links the six eras of software engineering?
10. Name the four issues of professional responsibility and three ACM/IEEE principles.

> [!question]- Short answers
> 1. An engineering discipline concerned with theories, methods and tools for professional software development; cost-effective, on time, high quality, satisfying customer needs (S18).
> 2. Generic: sold to many customers (a word processor); custom: built for one customer's specification (a company's payroll system) (S35).
> 3. CS: theory and fundamentals; SE: practical development and delivery (S37). System engineering covers hardware, software and process; SE is its software part (S38).
> 4. Specification (what to build, constraints), development (build it), validation (check it meets the customer's needs), evolution (change it) (S39).
> 5. A simplified representation of a process from a perspective: workflow, data flow, role/action (S40).
> 6. Maintainability, dependability, efficiency, acceptability (S51).
> 7. Evolution often exceeds development: understanding code, fixing errors, new features, rules and environments (S41).
> 8. Only about a third of projects succeed (S21), and the top causes are lack of user input and incomplete or changing requirements (S22).
> 9. Each era shortened the feedback loop between writing software and learning whether it works (S31).
> 10. Confidentiality, competence, intellectual property rights, computer misuse (S54–S55); e.g. PUBLIC, PRODUCT, JUDGMENT (S58–S59).

## References

- Lecture slides: `Introduction (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 1.
- ACM/IEEE-CS, *Software Engineering Code of Ethics and Professional Practice*.

[[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-processes|Next lecture]]
