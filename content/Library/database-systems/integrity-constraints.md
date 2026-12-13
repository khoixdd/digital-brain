---
title: "Lecture 10 — Integrity constraints and triggers"
note_id: database-systems-integrity-constraints
lang: en
type: article
description: "What can invalidate a salary rule?"
subject: database-systems
order: 10
tags: ["database-systems", "lecture", "integrity-constraints"]
sources:
  - "Le Thi Nhan, Integrity Constraints — local lecture, S3–24, S25–47, S48–60."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §5.2–5.3, 7.2, 10.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §7.1–7.5."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Trigger pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## What can invalidate a salary rule?

Assume COMPANY requires each employee’s salary to be at most their department manager’s salary. Suppose both salaries and the manager reference are mandatory. E1 earns 40 and the manager E2 earns 50 in the same units. A raise to 55 violates the rule. Cutting E2’s salary to 35 also violates it without touching E1.

**Prerequisites** — [[Library/database-systems/relational-design|Lecture 3 — From ER diagrams to relations]] · [[Library/database-systems/schema-and-updates|Lecture 4 — SQL schemas and data changes]] · [[Library/database-systems/division-and-aggregation|Lecture 8 — Division, grouping and outer joins]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Integrity Constraints. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — C §7.1–7.5 · F §7.2*

**Reading path**

1. Which transitions can break an invariant? (S3–24)
2. Which rules can be expressed declaratively? (S25–47)
3. How does a trigger evaluate a proposed change? (S48–60)

## 1. Which transitions can break an invariant?

An integrity constraint is a predicate on legal states. To construct it, look for a counterexample. Join the employee to the department through Dno, then join the department to the manager through Mgr_ssn. Keep pairs where the employee earns more. The rule holds exactly when this result is empty under the assumptions above.

| Operation | Affected employees | Reason |
| --- | --- | --- |
| UPDATE Salary | Employee and managed departments | Either side of comparison |
| UPDATE Dno | Transferred employee | Different manager |
| UPDATE Mgr_ssn | Whole department | Different upper bound |

Compute this table by tracing the attributes read by the violation query. A raise for a manager relaxes the bound on subordinates but may also affect that manager’s own comparison. A DELETE can leave a missing reference. A foreign key can reject that deletion before a salary comparison is meaningful.

An invariant is proved by induction over updates. Check the initial state, then show each allowed operation preserves the predicate. Installing a guard today cannot establish the first step for records imported yesterday.

> [!question]- Can merely changing the manager violate the rule?
> Yes. The new manager may earn less than an existing employee.

*Reading — F §5.2–5.3 · C §7.1–7.4*

## 2. Which rules can be expressed declaratively?

Use a domain or CHECK for restrictions on a single row, a key for uniqueness, and a foreign key for a required match. A database assertion states a wider condition, such as the emptiness of our violation query. Where assertions are unavailable, event-driven checks must collectively cover the same changes.

Suppose we raise a manager from 50 to 60 and an employee from 40 to 55. Raising the employee first creates an invalid intermediate state. Immediate checks reject that order. A deferrable rule checked at commit could accept the final state. When the engine checks immediately, updating the manager first avoids the violation.

> [!question]- Does a foreign key to the manager enforce the salary bound?
> No. It establishes existence, leaving the salary comparison open.

*Reading — F §7.2, §10.4 · C §7.1–7.4*

## 3. How does a trigger evaluate a proposed change?

A row-local CHECK cannot inspect those other rows by itself. For a trigger design, enumerate events that can create a counterexample. Changing Dno changes the comparison partner. Replacing a manager changes it for an entire department. A statement affecting multiple employees requires checking the full affected set.

A trigger combines an event, a condition and an action. For the University example below assume one GradeReport row per registration. If a section already has two registrations and capacity two, a BEFORE INSERT trigger rejects an arriving row when the current count is at least two. An AFTER INSERT test instead checks whether the resulting count exceeds two.

For an update compare the old and new section identifiers. Correcting a grade within a full section adds nobody. A transfer adds one only to the destination. A statement-level trigger must handle the combined effect of all changed rows. Under concurrent enrollment, two transactions could both count one remaining place. Serialize admission for that section or enforce the predicate under suitable isolation.

> [!question]- Why must a capacity change also be checked?
> Reducing capacity from two to one invalidates two existing registrations without changing either row.

*Reading — F §7.2 · C §7.5*

> [!success] Main conclusion
> A salary rule compares several rows. Every operation that changes either side of that comparison needs coverage.

## University lab

**Apply the lab’s event analysis to section capacity. Which section is over capacity?**

*Adapted from University Management Schema, pp. 3–4 · Trigger pp. 2–3. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Section(section_id INT,capacity INT);
CREATE TABLE GradeReport(section_id INT,student_id TEXT);
INSERT INTO Section VALUES (11,1),(22,2);
INSERT INTO GradeReport VALUES (11,'S1'),(11,'S2');
SELECT s.section_id,COUNT(*) AS enrolled,s.capacity
FROM Section s JOIN GradeReport g ON s.section_id=g.section_id
GROUP BY s.section_id,s.capacity HAVING COUNT(*)>s.capacity;
```

| section_id | enrolled | capacity |
| --- | --- | --- |
| 11 | 2 | 1 |

This query detects a violation. A trigger enforcing the proposed rule would need to cover new enrollments, section transfers and capacity cuts.

Run this continuation on the same SQLite connection. It prevents new arrivals only. It neither repairs existing violations nor handles transfers.

```sql
CREATE TRIGGER check_space BEFORE INSERT ON GradeReport
WHEN (SELECT COUNT(*) FROM GradeReport WHERE section_id=NEW.section_id)
  >= (SELECT capacity FROM Section WHERE section_id=NEW.section_id)
BEGIN
  SELECT RAISE(ABORT, 'Section is full');
END;
INSERT INTO GradeReport VALUES (22,'S1'),(22,'S2');
SELECT COUNT(*) AS enrolled FROM GradeReport WHERE section_id=22;
```

The first two registrations fill section 22. Inserting a third would raise the capacity error. The expected count is 2.

## Common misconceptions

Checking employee raises alone misses violations caused by manager pay cuts or transfers.

> [!question]- What if the department has no manager yet?
> An inner join drops that department. An empty violation query then proves nothing about the missing comparison. Decide whether the situation is forbidden or temporarily exempt and enforce that decision separately.

## Summary

| Question | Reasoning |
| --- | --- |
| Can merely changing the manager violate the rule? | Yes. The new manager may earn less than an existing employee. |
| Does a foreign key to the manager enforce the salary bound? | No. It establishes existence, leaving the salary comparison open. |
| Why must a capacity change also be checked? | Reducing capacity from two to one invalidates two existing registrations without changing either row. |

## Key terms

| Term | Meaning |
| --- | --- |
| Invariant | Condition required in each legal state |
| Assertion | Database-wide declarative condition |
| Trigger | Action fired on a specified event |

## Review questions

1. Explain the term *Invariant*.
2. Explain the term *Assertion*.
3. Explain the term *Trigger*.
4. Can merely changing the manager violate the rule?
5. Does a foreign key to the manager enforce the salary bound?
6. Why must a capacity change also be checked?
7. What if the department has no manager yet?
8. Should correcting a grade in a full section be blocked by capacity?
9. Apply the lab’s event analysis to section capacity. Which section is over capacity?
10. Why can two correct checks admit an extra enrollment?

> [!question]- Worked answers
> 1. Condition required in each legal state
> 2. Database-wide declarative condition
> 3. Action fired on a specified event
> 4. Yes. The new manager may earn less than an existing employee.
> 5. No. It establishes existence, leaving the salary comparison open.
> 6. Reducing capacity from two to one invalidates two existing registrations without changing either row.
> 7. An inner join drops that department. An empty violation query then proves nothing about the missing comparison. Decide whether the situation is forbidden or temporarily exempt and enforce that decision separately.
> 8. No. The registration count does not change.
> 9. Section 11 exceeds capacity by one. This query detects a violation. A trigger enforcing the proposed rule would need to cover new enrollments, section transfers and capacity cuts.
> 10. They may observe the same remaining place before either commits. Protect the shared admission decision.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Trigger pp. 2–3.
- Le Thi Nhan, Integrity Constraints — local lecture, S3–24, S25–47, S48–60.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §5.2–5.3, 7.2, 10.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §7.1–7.5.
- [SQLite — lang_createtrigger](https://www.sqlite.org/lang_createtrigger.html)

[[Library/database-systems/views-and-recursion|Previous · Lecture 9 — Safe expressions, views and recursion]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/functional-dependencies|Next · Lecture 11 — Functional dependencies, closure and keys]]
