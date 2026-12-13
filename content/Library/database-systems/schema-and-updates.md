---
title: "Lecture 4 — SQL schemas and data changes"
note_id: database-systems-schema-and-updates
lang: en
type: article
description: "How does SQL decide whether to accept an employee record?"
subject: database-systems
order: 4
tags: ["database-systems", "lecture", "schema-and-updates"]
sources:
  - "Le Thi Nhan, Query Languages I — local lecture, S3–19, S20–38, S39–41."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §6.1–6.2, 6.4, 7.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.3, 6.5–6.6."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Database Definition pp. 5–6."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## How does SQL decide whether to accept an employee record?

In COMPANY, each employee has an identifier and must work for an existing department. Consider EMPLOYEE(Ssn,Dno,Salary) and DEPARTMENT(Dnumber,Dname). An integer Dno tells the engine how to represent a number. It says nothing about whether the company has a department with that number.

**Prerequisites** — [[Library/database-systems/relational-design|Lecture 3 — From ER diagrams to relations]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Languages I. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §6.1–6.2, §6.4, §7.4*

**Reading path**

1. What does CREATE TABLE promise? (S3–19)
2. How do INSERT, DELETE and UPDATE change a state? (S20–38)
3. How do we know a transfer actually took place? (S39–41)

## 1. What does CREATE TABLE promise?

Use a fresh SQLite connection with foreign keys enabled.

```sql
PRAGMA foreign_keys=ON;
CREATE TABLE DEPARTMENT (
  Dnumber INTEGER PRIMARY KEY,
  Dname VARCHAR(40) NOT NULL
);
CREATE TABLE EMPLOYEE (
  Ssn CHAR(2) PRIMARY KEY NOT NULL,
  Dno INTEGER NOT NULL REFERENCES DEPARTMENT(Dnumber),
  Salary INTEGER CHECK (Salary >= 0)
);
INSERT INTO DEPARTMENT VALUES (5, 'Research');
INSERT INTO EMPLOYEE VALUES ('E1', 5, 40000);
```

The declarations are DDL. They describe a family of legal states. The inserts are DML. They select a particular state. The example uses short fictional identifiers and adds a nonnegative salary rule. With foreign keys enforced, consider each proposed insert independently after E1.

| Proposed row | Decision |
| --- | --- |
| (E1,5,45000) | PRIMARY KEY ✗ |
| (E2,9,45000) | FOREIGN KEY ✗ |
| (E2,NULL,45000) | NOT NULL ✗ |
| (E2,5,−1) | CHECK ✗ |
| (E2,5,NULL) | ✓ |

The first row would give E1 two records. The next two illustrate different errors. Department 9 is missing, whereas NULL supplies no department to check. In the last row, comparing an unknown salary with zero gives UNKNOWN. A CHECK rejects FALSE, so the row passes. Add NOT NULL if the salary must be known.

CHECK rejects a false predicate. A query filter retains only true predicates. Consequently, the table can lawfully contain a row that the filter using the same expression does not return. Put a rule on one column when it concerns only that value. A comparison between end and start belongs to the row as a whole. Give the constraint a descriptive name so a later change or failed import can identify the relevant rule.

> [!question]- Does the predicate Salary >= 0 return the employee with missing pay?
> WHERE discards UNKNOWN, even though CHECK allowed the row.

*Reading — F §6.1–6.2 · C §2.3, §7.1–7.2*

## 2. How do INSERT, DELETE and UPDATE change a state?

Now move E1 to department 9. An UPDATE must satisfy the same reference as an INSERT. Create department 9 first, then move E1. Conversely, deleting department 5 while E1 still references it would leave a dangling reference. Under immediate NO ACTION checking the delete fails. CASCADE would instead delete the referencing employee, a business decision with a very different consequence.

Let R denote the old set of rows, P the filter and f the replacement function. With ordinary deterministic expressions, first identify $M=\sigma_P(R)$. Retain $R-M$ and combine it with the transformed rows $f(M)$. This is a logical account under set semantics. SQL also checks keys, references and other constraints, so a collision may reject the statement instead of merging duplicates.

Take salaries 20, 25 and 35. An UPDATE adding 5 wherever salary is below 30 selects the first two employees from the old state. The result is 25, 30 and 35. The employee now earning 25 is still below 30 but receives only one raise in this statement. Omitting WHERE would also change 35 to 40.

> [!question]- What would a second execution change?
> Only 25 would become 30. The new statement sees the new state.

*Reading — F §6.4, §7.4 · C §6.5*

## 3. How do we know a transfer actually took place?

Run this continuation after the first block. A transfer from 5 to 9 is valid only if the employee still belongs to 5. The old department belongs in the predicate because it is part of the request.

```sql
INSERT INTO DEPARTMENT VALUES (9, 'Design');
BEGIN;
UPDATE EMPLOYEE SET Dno=9 WHERE Ssn='E1' AND Dno=5;
SELECT changes() AS moved;
UPDATE EMPLOYEE SET Dno=9 WHERE Ssn='E1' AND Dno=5;
SELECT changes() AS retried;
ROLLBACK;
SELECT Dno FROM EMPLOYEE WHERE Ssn='E1';
```

SQLite reports 1, then 0, then 5. The second statement executed successfully but matched nobody. ROLLBACK restores the original affiliation. Department 9 survives because it was created before BEGIN in autocommit mode. If a transfer must also create a payroll record, commit only after both changes succeed.

ALTER TABLE changes the definition of an existing table. DROP TABLE removes the object itself. DELETE removes qualifying rows while retaining its definition.

Schema evolution has a similar before-and-after obligation. To make a new field mandatory on a populated table, first decide how to obtain a valid value for every old row. Populate from a trustworthy source, inspect exceptions, then enforce the rule using the engine's supported schema-change facilities. A convenient placeholder may satisfy the declaration while destroying the meaning of the field.

> [!question]- Does matching the old department identify a unique transfer request?
> No. E1 might have returned to 5 between attempts. Use a request identifier when repeats must be recognized.

*Reading — F §5.3, §6.4 · C §6.5–6.6*

> [!success] Main conclusion
> A legal employee row satisfies its domains, key and references together. An update must also affect the intended employee.

## University lab

**How can a department reference its head before that instructor has a department?**

*Adapted from University Management Schema, pp. 3–4 · Database Definition pp. 5–6. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
PRAGMA foreign_keys=ON;
CREATE TABLE Department(department_id TEXT PRIMARY KEY NOT NULL,
  department_head TEXT REFERENCES Instructor(instructor_id));
CREATE TABLE Instructor(instructor_id TEXT PRIMARY KEY NOT NULL,
  department_id TEXT REFERENCES Department(department_id));
INSERT INTO Department VALUES ('CS',NULL);
INSERT INTO Instructor VALUES ('I1','CS');
UPDATE Department SET department_head='I1' WHERE department_id='CS';
SELECT * FROM Department;
```

| department_id | department_head |
| --- | --- |
| CS | I1 |

First leave the optional head unknown. The instructor can now reference CS. Only then can CS reference I1. The two foreign keys alone would still permit a head from another department.

## Common misconceptions

A statement can succeed with no matched rows. Check the affected count when the business operation demands exactly one.

> [!question]- Would DEFAULT 0 solve the problem of a missing salary?
> Omitting Salary would store a known zero. Explicit NULL would still pass the current CHECK. Suppose one employee earns 40,000 and a second salary is missing. AVG ignores NULL and returns 40,000 for the known salaries. Replacing the missing value by zero changes the mean to 20,000 and silently changes the question.

## Summary

| Question | Reasoning |
| --- | --- |
| Does the predicate Salary >= 0 return the employee with missing pay? | WHERE discards UNKNOWN, even though CHECK allowed the row. |
| What would a second execution change? | Only 25 would become 30. The new statement sees the new state. |
| Does matching the old department identify a unique transfer request? | No. E1 might have returned to 5 between attempts. Use a request identifier when repeats must be recognized. |

## Key terms

| Term | Meaning |
| --- | --- |
| DDL | Statements defining database objects |
| DML | Statements manipulating stored rows |
| Rollback | Cancellation of uncommitted changes |

## Review questions

1. Explain the term *DDL*.
2. Explain the term *DML*.
3. Explain the term *Rollback*.
4. Does the predicate Salary >= 0 return the employee with missing pay?
5. What would a second execution change?
6. Does matching the old department identify a unique transfer request?
7. Would DEFAULT 0 solve the problem of a missing salary?
8. What happens to E1 if department 5 is deleted under ON DELETE CASCADE?
9. How can a department reference its head before that instructor has a department?
10. How can a new mandatory department column be added to existing data?

> [!question]- Worked answers
> 1. Statements defining database objects
> 2. Statements manipulating stored rows
> 3. Cancellation of uncommitted changes
> 4. WHERE discards UNKNOWN, even though CHECK allowed the row.
> 5. Only 25 would become 30. The new statement sees the new state.
> 6. No. E1 might have returned to 5 between attempts. Use a request identifier when repeats must be recognized.
> 7. Omitting Salary would store a known zero. Explicit NULL would still pass the current CHECK. Suppose one employee earns 40,000 and a second salary is missing. AVG ignores NULL and returns 40,000 for the known salaries. Replacing the missing value by zero changes the mean to 20,000 and silently changes the question.
> 8. The referencing employee row is deleted too, subject to other constraints.
> 9. Insert the department before naming the head. First leave the optional head unknown. The instructor can now reference CS. Only then can CS reference I1. The two foreign keys alone would still permit a head from another department.
> 10. Start with a permitted transitional state, populate verified values, check every row and enforce the mandatory constraint.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Database Definition pp. 5–6.
- Le Thi Nhan, Query Languages I — local lecture, S3–19, S20–38, S39–41.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §6.1–6.2, 6.4, 7.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.3, 6.5–6.6.
- [SQLite — lang_createtable](https://www.sqlite.org/lang_createtable.html)

[[Library/database-systems/relational-design|Previous · Lecture 3 — From ER diagrams to relations]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/selection-projection-calculus|Next · Lecture 5 — Selection, projection and calculus]]
