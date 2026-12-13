---
title: "Lecture 3 — From ER diagrams to relations"
note_id: database-systems-relational-design
lang: en
type: article
description: "From a relationship to a relation"
subject: database-systems
order: 3
tags: ["database-systems", "lecture", "relational-design"]
sources:
  - "Le Thi Nhan, Relational Data Model — local lecture, S3–18, S20–28, S30–35."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §5.1–5.3, 9.1–9.2."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.1–2.3, 4.5–4.6."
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

## From a relationship to a relation

A **relation schema** names the attributes and their domains. A relation state is a set of tuples over those domains. The tuple (E1,P1,12) in WORKS_ON(Essn,Pno,Hours) asserts an assignment of 12 hours. Reordering the tuples changes no assertion.

**Prerequisites** — [[Library/database-systems/entity-relationship-modeling|Lecture 2 — Entity–relationship modeling]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Relational Data Model. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §5.1–5.3, §9.1 · C §2.1–2.3*

**Reading path**

1. Which tuples are possible, and which are asserted? (S3–18)
2. How do keys restrict a legal database state? (S20–28)
3. How does each ER construct become a schema? (S30–35)

## 1. Which tuples are possible, and which are asserted?

Let $R(A_1,\ldots,A_n)$ name a relation of degree n. Attribute $A_i$ draws values from its domain $D_i$. Under classical set semantics a state satisfies $r\subseteq D_1\times\cdots\times D_n$. The product is the space of possibilities. The cardinality of r counts the tuples currently asserted.

With two employees and two projects there are four possible membership pairs. Recording (E1,P1), (E1,P2) and (E2,P1) asserts only three. The degree is two, the cardinality three. Adding Hours raises the degree to three. A duplicate tuple cannot increase a set’s cardinality, although an SQL table without a uniqueness constraint may retain duplicates.

> [!question]- Does the absence of (E2,P2) mean zero hours were recorded?
> No assignment was recorded. An assignment with Hours = 0 would be a separate assertion.

*Reading — F §5.1–5.2 · C §2.1–2.2*

## 2. How do keys restrict a legal database state?

For every legal state and every two tuples $u,v$ in that state, a superkey K must satisfy $u[K]=v[K]\Rightarrow u=v$. Here $u[K]$ is the restriction of u to the attributes of K. To show minimality, test removing each attribute separately. If some smaller subset still identified every tuple, at least one single removal would also succeed, because adding attributes to a superkey preserves uniqueness.

A candidate key is a minimal superkey. Choose one as primary and keep the others as alternate keys. Entity integrity requires every primary-key component to be present. Referential integrity asks a different question. For a mandatory assignment, $\pi_{Essn}(WORKS\_ON)\subseteq\pi_{Ssn}(EMPLOYEE)$ after aligning attribute names. Each employee mentioned must exist. An employee without a project violates no such inclusion.

Suppose a timesheet line references an assignment. Checking E2 in EMPLOYEE and P2 in PROJECT separately accepts (E2,P2). A composite foreign key pointing at WORKS_ON must find both values in the same tuple. It rejects this timesheet.

> [!question]- Is a superkey still a superkey after adding Hours?
> Yes. Extra components cannot make previously different key values equal.

*Reading — F §5.2–5.3 · C §2.2–2.3*

## 3. How does each ER construct become a schema?

Map WORKS_FOR by putting Dno in EMPLOYEE. One value per employee suffices and several rows may reference the same DEPARTMENT.Dnumber. A foreign key checks that the department exists. Requiring Dno to be non-null separately enforces participation. Making Dno unique would accidentally limit each department to one employee.

Try the same move for WORKS_ON. E1 needs P1 and P2, and P1 needs E1 and E2. A separate relation represents both directions. Under the one-period assumption, (Essn,Pno) determines Hours and neither component alone does. This minimal identifying set is a candidate key. Each component also references its own parent table.

| ER | Relation | Key |
| --- | --- | --- |
| MANAGES | DEPARTMENT(Dnumber, Mgr_ssn, Start_date) | Dnumber |
| DEPENDENT | DEPENDENT(Essn, Name, Birthdate) | (Essn, Name) |
| Locations | DEPT_LOCATIONS(Dnumber, Location) | (Dnumber, Location) |

For a 1:1 appointment, add UNIQUE on Mgr_ssn if each employee manages at most one department. Place the appointment date beside that reference. For a weak dependent propagate the owner key. For a multivalued attribute create one row per value. An n-ary relationship normally carries references to all participants. If a pair determines the third participant, the pair may already be a key.

For an overlapping specialization use EMPLOYEE plus ENGINEER(Ssn,Specialty) and MANAGER(Ssn,Allowance), with Ssn both key and reference in each subtype. A person may have both subtype rows without copying their common name and address.

> [!question]- Does a unique manager reference ensure every department has a manager?
> No. Require a non-null reference to enforce participation as well.

*Reading — F §9.1–9.2 · C §4.5–4.6*

> [!success] Main conclusion
> A single department reference captures WORKS_FOR. WORKS_ON needs a row per pair because either participant can occur many times.

## University lab

**Which key allows one student to enroll twice in the same course across different sections?**

*Adapted from University Management Schema, pp. 3–4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE GradeReport(section_id INT NOT NULL, student_id TEXT NOT NULL,
  grade_100 INT, PRIMARY KEY(section_id,student_id));
INSERT INTO GradeReport VALUES (11,'S1',80),(22,'S1',90),(11,'S2',75);
SELECT section_id, student_id FROM GradeReport ORDER BY section_id, student_id;
```

| section_id | student_id |
| --- | --- |
| 11 | S1 |
| 11 | S2 |
| 22 | S1 |

Each component repeats. Inserting (11,S1,95) again would duplicate the key. A correction should update the existing pair.

## Common misconceptions

Two valid individual keys can form an invalid pair. Check a composite reference against one target row.

> [!question]- What if we declare (Essn,Pno,Hours) as the only key?
> That declaration accepts (E1,P1,12) and (E1,P1,8) together. Although the triple is a superkey under the intended rules, enforcing only that triple fails to enforce the smaller candidate key.

## Summary

| Question | Reasoning |
| --- | --- |
| Does the absence of (E2,P2) mean zero hours were recorded? | No assignment was recorded. An assignment with Hours = 0 would be a separate assertion. |
| Is a superkey still a superkey after adding Hours? | Yes. Extra components cannot make previously different key values equal. |
| Does a unique manager reference ensure every department has a manager? | No. Require a non-null reference to enforce participation as well. |

## Key terms

| Term | Meaning |
| --- | --- |
| Domain | Set of admissible attribute values |
| Candidate key | Minimal unique identifier |
| Junction table | Relation recording associations |

## Review questions

1. Explain the term *Domain*.
2. Explain the term *Candidate key*.
3. Explain the term *Junction table*.
4. Does the absence of (E2,P2) mean zero hours were recorded?
5. Is a superkey still a superkey after adding Hours?
6. Does a unique manager reference ensure every department has a manager?
7. What if we declare (Essn,Pno,Hours) as the only key?
8. What does UNIQUE on EMPLOYEE.Dno prohibit?
9. Which key allows one student to enroll twice in the same course across different sections?
10. How would you store several office locations per department?

> [!question]- Worked answers
> 1. Set of admissible attribute values
> 2. Minimal unique identifier
> 3. Relation recording associations
> 4. No assignment was recorded. An assignment with Hours = 0 would be a separate assertion.
> 5. Yes. Extra components cannot make previously different key values equal.
> 6. No. Require a non-null reference to enforce participation as well.
> 7. That declaration accepts (E1,P1,12) and (E1,P1,8) together. Although the triple is a superkey under the intended rules, enforcing only that triple fails to enforce the smaller candidate key.
> 8. Two employees sharing a non-null department number.
> 9. Use the section and student pair. Each component repeats. Inserting (11,S1,95) again would duplicate the key. A correction should update the existing pair.
> 10. Use DEPT_LOCATIONS with a mandatory department reference and a key on the department and location together.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Relational Data Model — local lecture, S3–18, S20–28, S30–35.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §5.1–5.3, 9.1–9.2.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.1–2.3, 4.5–4.6.
- [SQLite — foreignkeys](https://www.sqlite.org/foreignkeys.html)

[[Library/database-systems/entity-relationship-modeling|Previous · Lecture 2 — Entity–relationship modeling]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/schema-and-updates|Next · Lecture 4 — SQL schemas and data changes]]
