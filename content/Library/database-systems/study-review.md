---
title: "Database Systems — Study review"
note_id: database-systems-study-review
lang: en
type: article
description: "Can a section admit two students into the last place? Trace the schema, query, transaction and recovery decisions."
subject: database-systems
order: 19
tags: ["database-systems", "study-review"]
sources:
  - "Local database lectures, see individual lessons for credits and page ranges."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed."
  - "Local University lab materials — University Management Schema, pp. 3–4."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

Can a section admit two students into the last place? Trace the schema, query, transaction and recovery decisions.

## The last place in a section

*University Management Schema, pp. 3–4. F = Elmasri & Navathe, §5.2, §7.1, §20.4–20.5, §22.1. C = Garcia-Molina, Ullman & Widom, §17.4, §18.2–18.3, §19.2.*

This exercise adapts the lab schema. Assume each GradeReport row represents one enrollment, possibly without a grade. A section has a positive capacity. Two students S2 and S3 both want to enter section 11. Start with the following committed state.

| Section | Capacity | GradeReport | Remaining |
| --- | --- | --- | --- |
| 11 | 2 | S1 | 1 |
| 22 | 1 | ∅ | 1 |

### 1. What do the keys prove?

The pair (section_id, student_id) identifies an enrollment. Both (11,S2) and (11,S3) are new keys referencing existing objects. Accepting both would raise the count to three. A separate invariant requires the enrollment count for each section to stay at most its capacity.

### 2. How do we measure free places?

Start from Section, left join GradeReport on section_id and group by the section and capacity. Subtract COUNT(g.student_id) from capacity. COUNT(*) would count the padded row of section 22. COUNT(grade_100) would miss enrolled students waiting for grades. Both sections have one place left.

### 3. How can both attempts pass?

T1 and T2 each read a count of one. T1 inserts S2, T2 inserts S3 and both commit. Each insert changes the predicate result previously read by the other transaction. With these predicate conflicts there is an edge in each direction. In either serial order the second check would have seen a full section.

### 4. Which operation must be serialized?

One solution requires every enrollment and capacity change to take an exclusive lock on the same section record before reading the latest committed count and hold it through commit. T1 checks and inserts. T2 waits, then counts two and declines. This argument assumes fresh reads after waiting and a protocol respected by every writer. For a transfer lock both section records in increasing ID order.

### 5. What if the server fails before replying?

Assume write-ahead logging with UNDO/REDO. If T1 committed durably but its data page was still in memory, restart must restore the enrollment. If T1 never committed and a changed page reached disk, remove that tentative enrollment. A client timeout alone cannot distinguish the cases. Query the pair (11,S2) again before reporting the outcome.

## One transfer problem per lesson

Assume each question starts independently. Predict the result before expanding the explanation.

[[Library/database-systems/data-independence|Lecture 1 — Database systems and data independence]]

> [!question]- A registrar adds an index on section_id. Must the transcript change?
> No. Its logical query is unchanged. Only the access path changes.

[[Library/database-systems/entity-relationship-modeling|Lecture 2 — Entity–relationship modeling]]

> [!question]- Can grade be an attribute of COURSE?
> No. Two students in one course can earn different grades. Attach it to the enrollment.

[[Library/database-systems/relational-design|Lecture 3 — From ER diagrams to relations]]

> [!question]- Can section_id alone identify a teaching assignment?
> No if several instructors share a section. The lab uses the section and instructor pair.

[[Library/database-systems/schema-and-updates|Lecture 4 — SQL schemas and data changes]]

> [!question]- Can CHECK(capacity > 0) exclude NULL by itself?
> No. The comparison is unknown. Require NOT NULL too.

[[Library/database-systems/selection-projection-calculus|Lecture 5 — Selection, projection and calculus]]

> [!question]- Three students share class C1. How many rows does a projection to class produce?
> One under set semantics, three with plain SQL SELECT over those three rows.

[[Library/database-systems/joins|Lecture 6 — Joins and row multiplicity]]

> [!question]- Two students and three instructors share a section. How many pairs result from joining on section alone?
> Six. Each student matches all three instructors.

[[Library/database-systems/sets-and-subqueries|Lecture 7 — Set operations and subqueries]]

> [!question]- How can we find courses without offerings?
> Subtract the course IDs in Section from those in Course after projection.

[[Library/database-systems/division-and-aggregation|Lecture 8 — Division, grouping and outer joins]]

> [!question]- Who satisfies every prerequisite if a course has none?
> All candidates. None has a missing required course.

[[Library/database-systems/views-and-recursion|Lecture 9 — Safe expressions, views and recursion]]

> [!question]- A requires B and B requires A. Which check reveals the cycle?
> Start from A and follow at least one edge. Returning to A reveals the cycle. Deduplicate visited IDs.

[[Library/database-systems/integrity-constraints|Lecture 10 — Integrity constraints and triggers]]

> [!question]- Which operation besides enrollment can overfill a section?
> Reducing capacity below the current total, or transferring an existing registration into the section.

[[Library/database-systems/functional-dependencies|Lecture 11 — Functional dependencies, closure and keys]]

> [!question]- Does course_id determine semester?
> No. One course can have offerings in different semesters.

[[Library/database-systems/normalization|Lecture 12 — Lossless decomposition and normal forms]]

> [!question]- Can we split GradeReport into student–section and student–grade?
> No in general. Two sections with different grades for one student create swapped grades on rejoining.

[[Library/database-systems/transactions-and-schedules|Lecture 13 — Transactions and serializability]]

> [!question]- One registration reads capacity and another transaction reduces it before the insert. Is the initial read sufficient?
> No. Protect the check through admission or revalidate atomically with the change.

[[Library/database-systems/locking-and-deadlocks|Lecture 14 — Locking and deadlocks]]

> [!question]- T1 holds section 11 and needs 22. T2 holds 22 and needs 11. What breaks the cycle?
> Abort and roll back one participant. Request both in ascending order on retry.

[[Library/database-systems/recovery|Lecture 15 — Logging and crash recovery]]

> [!question]- A grade changes 70 → 80 → 90 before abort. Which old values are restored?
> Restore 80 and then 70 by undoing in reverse order.

[[Library/database-systems/indexing|Lecture 16 — Storage, hashing and B+ trees]]

> [!question]- Which leading index key helps list all sections of one student?
> student_id. In a composite ordered index on (student_id,section_id) those entries are contiguous.

[[Library/database-systems/query-optimization|Lecture 17 — Query optimization and join costs]]

> [!question]- How many reads for 21 outer pages and 50 inner pages with 12 frames?
> Ten outer frames give three chunks. The total is 21 + 3 × 50 = 171 excluding output writes.

[[Library/database-systems/alternative-data-models|Lecture 18 — Objects, XML and NoSQL]]

> [!question]- Two prerequisite paths reach the same course. How many courses must be completed at that endpoint?
> One distinct course. Keep both paths only if the explanation needs both chains.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed.

[[Library/database-systems/alternative-data-models|Lecture 18 — Objects, XML and NoSQL]] · [[Library/database-systems/index|Database Systems]]
