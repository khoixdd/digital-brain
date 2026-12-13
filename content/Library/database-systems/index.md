---
title: "Database Systems"
note_id: subject-database-systems
lang: en
type: subject
description: "From UNIVERSITY transcripts and COMPANY assignments to SQL, transaction schedules and crash recovery."
subject: database-systems
order: 0
tags: ["database-systems", "overview"]
sources:
  - "Local database lectures, see individual lessons for credits and page ranges."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

From UNIVERSITY transcripts and COMPANY assignments to SQL, transaction schedules and crash recovery.

Follow one assignment from an ER relationship to WORKS_ON, then use the same facts to derive queries and test normal forms. Continue with schedules, locks, recovery and physical execution. Each lesson ends with a University lab and review questions.

> [!info] Reading path
> Use the 17 lecture decks as a topic index for these 18 lessons. The theory follows the textbook sections named in each lesson. The dependency and normalization material spans two lessons. Start with basic sets and tables. Use a fresh SQLite connection when moving from a theory example to the lab. The later simulations use Python 3.9+ and its standard library.

| Lessons | Worked example | What to explain |
| --- | --- | --- |
| 1–3 | UNIVERSITY and COMPANY | Why does a grade identify an attempt and Hours belong to an assignment? |
| 4–10 | EMPLOYEE, DEPARTMENT, WORKS_ON | How do predicates, duplicates and missing values change a report? |
| 11–12 | EMP_PROJ | Which dependencies justify splitting the table? |
| 13–15 | Two transactions on A and B | What can a reader observe and what must survive a crash? |
| 16–17 | EMPLOYEE pages and a department join | How many pages does each plan read? |
| 18 | Project assignments and prerequisites | When do references, nested documents and graph paths preserve the same facts? |

## Model the facts

Which facts survive a change of interface? Draw the owners, events and keys before choosing column types.

- [[Library/database-systems/data-independence|Lecture 1 — Database systems and data independence]] — What does a transcript actually record?
- [[Library/database-systems/entity-relationship-modeling|Lecture 2 — Entity–relationship modeling]] — Where do an employee’s working hours belong?
- [[Library/database-systems/relational-design|Lecture 3 — From ER diagrams to relations]] — From a relationship to a relation

## Ask questions and protect the data

State what one output row represents. Predict the effect of duplicates, NULL and missing matches before running SQL.

- [[Library/database-systems/schema-and-updates|Lecture 4 — SQL schemas and data changes]] — How does SQL decide whether to accept an employee record?
- [[Library/database-systems/selection-projection-calculus|Lecture 5 — Selection, projection and calculus]] — Which departments employ someone earning over 30,000?
- [[Library/database-systems/joins|Lecture 6 — Joins and row multiplicity]] — Who manages Research, and who works there?
- [[Library/database-systems/sets-and-subqueries|Lecture 7 — Set operations and subqueries]] — How can we find employees who have no recorded dependents?
- [[Library/database-systems/division-and-aggregation|Lecture 8 — Division, grouping and outer joins]] — Who works on every project controlled by a department?
- [[Library/database-systems/views-and-recursion|Lecture 9 — Safe expressions, views and recursion]] — How far does a supervisor’s authority extend?
- [[Library/database-systems/integrity-constraints|Lecture 10 — Integrity constraints and triggers]] — What can invalidate a salary rule?

## Design with dependencies

Start with rules that hold across legal states. Check both reconstruction and local enforcement after splitting a table.

- [[Library/database-systems/functional-dependencies|Lecture 11 — Functional dependencies, closure and keys]] — What can an assignment tell us about a project?
- [[Library/database-systems/normalization|Lecture 12 — Lossless decomposition and normal forms]] — Can we split EMP_PROJ and still recover every assignment?

## Coordinate writers and recover

First test whether an interleaving is legal. Then decide which locks can enforce it and which log records must survive a crash.

- [[Library/database-systems/transactions-and-schedules|Lecture 13 — Transactions and serializability]] — Can two correct transactions leave unequal balances?
- [[Library/database-systems/locking-and-deadlocks|Lecture 14 — Locking and deadlocks]] — Why can two-phase locking still deadlock?
- [[Library/database-systems/recovery|Lecture 15 — Logging and crash recovery]] — What has actually reached disk when a transaction commits?

## Choose access paths and representations

Compare page reads for the same answer. Then ask whether a table, object, tree or graph best supports the next query.

- [[Library/database-systems/indexing|Lecture 16 — Storage, hashing and B+ trees]] — Why index a file that is already sorted?
- [[Library/database-systems/query-optimization|Lecture 17 — Query optimization and join costs]] — Which input belongs on the outside of a join?
- [[Library/database-systems/alternative-data-models|Lecture 18 — Objects, XML and NoSQL]] — Should a project contain a copy of each employee?

## Practice and further reading

[[Library/database-systems/study-review|Database Systems — Study review]]

Use Fundamentals chapters 1, 3, 5–9 and 14–15 for modeling, SQL, algebra and normalization. The Complete Book also covers relational theory and constraints in chapters 2–3 and 7. For logging, schedules and locks, follow chapters 17–18 and §19.2 on deadlocks. The University labs use SQL Server. SQLite examples use reduced schemas and illustrative rows.

- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed.
- [SQLite — SQL Language](https://www.sqlite.org/lang.html)

[[Library/index|Knowledge Library]]
