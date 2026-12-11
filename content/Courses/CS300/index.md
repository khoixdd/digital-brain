---
title: "CS300 — Elements of Software Engineering"
note_id: cs300
lang: en
type: course
course: CS300
semester: 2026-2027-HK1
sources:
  - "CS300 – Elements of Software Engineering - Syllabus.pdf (course syllabus)"
created: 2026-12-08
modified: 2026-12-11
content_status: draft
review_status: unreviewed
tags: [cs300, course]
publish: true
---

> [!info] Source coverage and review status
> Course structure follows the syllabus. Bilingual notes cover all ten available decks (LN01–LN10, 554 slides); all remain unreviewed. Dedicated slides for the Gen AI for software engineering subtopic and User Interface Design syllabus topic remain unavailable, so this course page stays a draft. The notes do not claim to cover those missing topics.

## Course overview

CS300 is an introduction to the principles, processes, methods and practices of software engineering for developing high-quality software professionally (syllabus §2). It covers the software development life cycle — requirements engineering, system modeling and analysis, architecture and design, implementation, testing, deployment and evolution — with both plan-driven and iterative approaches and an emphasis on Agile methods. Students apply these ideas in a team-based software project.

## Learning objectives

Course goals (syllabus §3):

- **G1** — Understand and apply basic concepts, principles, methods and techniques in software engineering.
- **G2** — Conduct requirements engineering to define clear and structured system requirements.
- **G3** — Analyze and design software systems using industry-standard methodologies.
- **G4** — Implement software solutions based on design specifications.
- **G5** — Apply testing techniques, including automated testing, to ensure software quality.
- **G6** — Understand and apply software process methodologies.
- **G7** — Practise project management: planning, scheduling, monitoring and controlling.
- **G8** — Demonstrate teamwork and collaborative development skills using relevant tools.

## Table of contents

Topics follow the syllabus lecture schedule (§5). Slide decks are matched by title and inspected content; this mapping is inferred, not an official lecture-to-file mapping.

| # | Topic (syllabus) | Slide deck(s) | Reading (syllabus) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Introduction to software engineering | `LN01 - Introduction.pdf` | Ch. 1 (RT2), IEEE code of ethics | [[Courses/CS300/Lecture-1-Introduction\|Lecture 1]] |
| 2 | Software processes: traditional methods | `LN02 - Software Processes.pdf` | Ch. 2 (RT2) | [[Courses/CS300/Lecture-2-Software-Processes\|Lecture 2]] |
| 3 | Agile software development; Gen AI for software engineering | `LN10 - Agile Methods.pdf` (no dedicated Gen AI deck) | Ch. 3 (RT2) | [[Courses/CS300/Lecture-10-Agile-Methods\|Lecture 10]] (Agile context also in [[Courses/CS300/Lecture-1-Introduction\|Lecture 1]], [[Courses/CS300/Lecture-2-Software-Processes\|Lecture 2]]) |
| 4 | Project management | `LN03 - Project Management.pdf` | Ch. 22 (RT2) | [[Courses/CS300/Lecture-3-Project-Management\|Lecture 3]] |
| 5 | Requirements engineering | `LN04 - Software Requirements.pdf`, `LN05 - Requirements Engineering.pdf` | Ch. 4 (RT2) | [[Courses/CS300/Lecture-4-Software-Requirements\|Lecture 4]], [[Courses/CS300/Lecture-5-Requirements-Engineering\|Lecture 5]] |
| 6 | Software analysis and design | `LN07 - UML and C4 Introduction.pdf` | — | [[Courses/CS300/Lecture-7-UML-and-C4\|Lecture 7]] |
| 7 | Software architecture | `LN06 - Software Architecture.pdf` | — | [[Courses/CS300/Lecture-6-Software-Architecture\|Lecture 6]] |
| 8 | User interface design | — | — | No dedicated deck |
| 9 | Software quality management | `LN08 - Software Verification and Validation.pdf` | Ch. 24 (RT2) | [[Courses/CS300/Lecture-8-Verification-and-Validation\|Lecture 8]] |
| 10 | Software testing | `LN09 - Software Testing.pdf` | — | [[Courses/CS300/Lecture-9-Software-Testing\|Lecture 9]] |
| 11 | Review | — | — | [[Courses/CS300/Exam-Preparation\|Study review]] |

The mapping of LN07 to topic 6, LN08 to topic 9, and LN10 to topic 3 (Agile software development) is inferred from the deck titles.

## Lecture notes

- [[Courses/CS300/Lecture-1-Introduction|Lecture 1 — Introduction to Software Engineering]]
- [[Courses/CS300/Lecture-2-Software-Processes|Lecture 2 — Software Processes]]
- [[Courses/CS300/Lecture-3-Project-Management|Lecture 3 — Project Management]]
- [[Courses/CS300/Lecture-4-Software-Requirements|Lecture 4 — Software Requirements]]
- [[Courses/CS300/Lecture-5-Requirements-Engineering|Lecture 5 — Requirements Engineering Processes]]
- [[Courses/CS300/Lecture-6-Software-Architecture|Lecture 6 — Software Architecture]]
- [[Courses/CS300/Lecture-7-UML-and-C4|Lecture 7 — UML and C4]]
- [[Courses/CS300/Lecture-8-Verification-and-Validation|Lecture 8 — Software Verification and Validation]]
- [[Courses/CS300/Lecture-9-Software-Testing|Lecture 9 — Software Testing]]
- [[Courses/CS300/Lecture-10-Agile-Methods|Lecture 10 — Agile Methods]]

## Exercises and worked examples

Examples stay in the lecture notes: process selection and RACI (LN02); scheduling and Risk Exposure arithmetic (LN03); measurable requirements (LN04); a small textual use case (LN05); an architectural decision and pipeline diagram (LN06); a class model (LN07); inspection scenarios (LN08); runnable BVA, pairwise, coverage, MC/DC and mutation checks (LN09); runnable Kanban WIP-limit cycle-time simulation (LN10). Supplementary examples are labelled. PA0–PA5, lab solutions and confidential material are not included.

## Exam preparation

[[Courses/CS300/Exam-Preparation|CS300 study review]] contains per-lecture checklists, supplementary practice prompts and a formula sheet. It contains no actual exam questions, dates, format or predictions.

## References

Reference texts (syllabus §8; no required textbook):

- RT1 — Titus Winters, Tom Manshreck, Hyrum Wright, *Software Engineering at Google*, O'Reilly, 2020.
- RT2 — Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016.
- RT3 — Gerard O'Regan, *Concise Guide to Software Engineering*, Springer, 2017.
- RT4 — Roger Pressman and Bruce Maxim, *Software Engineering: A Practitioner's Approach*, 9th ed., 2023.
- RT5 — Mark Richards and Neal Ford, *Fundamentals of Software Architecture*, O'Reilly, 2020.
- RT6 — *Software Engineering for Self-Directed Learners*, 2020, https://se-education.org/se-book/
- RT7 — Martin Fowler and Kent Beck, *Refactoring*, 2nd ed., Addison-Wesley, 2018.
- RT8 — Sricharan Vadapalli, *DevOps: Continuous Delivery, Integration, and Deployment with DevOps*, Packt, 2018.
- RT9 — Jez Humble and David Farley, *Continuous Delivery*, Addison-Wesley, 2010.
- RT10 — Frederick Brooks, *The Mythical Man-Month*, Addison-Wesley, 1995.
