---
title: "Lecture 5 — Selection, projection and calculus"
note_id: database-systems-selection-projection-calculus
lang: en
type: article
description: "Which departments employ someone earning over 30,000?"
subject: database-systems
order: 5
tags: ["database-systems", "lecture", "selection-projection-calculus"]
sources:
  - "Le Thi Nhan, Query Languages II — local lecture, S3–17, S18–34, S35–40."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §6.3, 8.1, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.4, 5.1–5.3, 6.1."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## Which departments employ someone earning over 30,000?

Read EMPLOYEE as a set of facts. The question imposes a condition on individual employees but requests only department numbers. Separating these tasks gives two unary operations. Each consumes one relation and returns another, so their order matters.

**Prerequisites** — [[Library/database-systems/schema-and-updates|Lecture 4 — SQL schemas and data changes]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Languages II. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §8.1, §8.6 · C §2.4*

**Reading path**

1. How do we compose relational operations? (S3–17)
2. When does SQL retain duplicates? (S18–34)
3. How can logic specify the same answer? (S35–40)

## 1. How do we compose relational operations?

Relational algebra is **closed** over relations. Each expression returns another relation, so it can feed the next operation. But the next operation must still be well formed. Annotate each intermediate with its attributes before evaluating any values. Selection preserves the whole schema and can reduce the number of tuples. Projection changes the schema and may also reduce the number of tuples because distinct inputs can become indistinguishable.

| EMPLOYEE(Ssn,Dno,Salary) | σ Salary > 30000 | π Dno |
| --- | --- | --- |
| (E1,5,40000) | (E1,5,40000) | 5 |
| (E2,5,35000) | (E2,5,35000) | — |
| (E3,4,30000) | — | — |

**Selection** keeps entire tuples satisfying the predicate. E3 fails at equality. **Projection** restricts the attributes and removes duplicate tuples under set semantics. Both survivors give the same tuple (5), so there is one answer. Projecting Dno first would discard Salary before the test.

$\pi_{Dno}(\sigma_{Salary>30000}(EMPLOYEE))$

Read the expression from the inside out. The intermediate relation has all three columns and two rows. The final one has one column and one row. The dash in the final column marks a contribution already represented, never a stored NULL.

Two laws follow by examining a single tuple. It survives two filters exactly when it satisfies both predicates, hence $\sigma_p(\sigma_q(R))=\sigma_{p\land q}(R)$. Taking only attributes X from a projection onto Y gives the direct projection onto X whenever $X\subseteq Y$. The reverse order may be meaningless. A rename changes which names later expressions can mention while leaving values intact.

> [!question]- Do the predicates Dno = 5 and Salary > 30000 commute?
> Yes, each filters the same input attributes without changing them.

*Reading — F §8.1 · C §2.4*

## 2. When does SQL retain duplicates?

Under bag semantics assign each tuple t a nonnegative integer $m_R(t)$, the number of copies in R. A true filter passes all its copies. Projection onto X adds the counts of every input mapping to the same output u. Thus $m_{\pi_X(R)}(u)=\sum_{t[X]=u}m_R(t)$. Applying DISTINCT replaces every positive count by one. This last operation cannot be reversed using the output alone.

```sql
WITH Employee(Ssn,Dno,Salary) AS (
  VALUES ('E1',5,40000),('E2',5,35000),('E3',4,30000)
)
SELECT COUNT(*) AS people, COUNT(DISTINCT Dno) AS departments
FROM Employee WHERE Salary > 30000;
```

The result (2,1) answers two questions about one intermediate table. Each employee contributes one row, but the department identifiers form one equivalence class. If E2's salary rises to 40000, SUM(DISTINCT Salary) would count the common amount once and understate payroll by 40000.

> [!question]- Does DISTINCT on (Dno,Ssn) merge E1 and E2?
> No. SQL compares the complete selected tuple.

*Reading — F §6.3 · C §5.1–5.2, §6.1*

## 3. How can logic specify the same answer?

Tuple calculus describes membership directly. A department number d qualifies if there exists an employee e with e.Dno = d and e.Salary > 30000. The employee is a witness, so two witnesses need not produce two answers. SQL needs DISTINCT to reproduce that last step in general.

$\{d\mid \exists i\,\exists s\,(EMPLOYEE(i,d,s)\land s>30000)\}$

This domain calculus formula uses the simplified column order above. The free variable d supplies output values. The quantified variables i and s range over possible identifiers and salaries. Both must occur in the same EMPLOYEE tuple with d. For d = 4 the only witness candidate earns exactly 30000. No assignment satisfies the conjunction.

In tuple calculus a variable ranges over whole rows, so the column names identify roles. Both descriptions leave the evaluation strategy to the implementation. Requiring the output value to occur in an actual tuple also bounds the answer by the stored departments in EMPLOYEE.

> [!question]- What does changing > to ≥ do?
> E3 becomes a witness for 4, giving {4,5}.

*Reading — F §8.6–8.7 · C §5.3–5.4*

> [!success] Main conclusion
> Department 5 qualifies once under set semantics even though two employees satisfy the condition.

## University lab

**Which student names and genders are visible after filtering by class?**

*Adapted from University Management Schema, pp. 3–4 · Simple SQL Queries pp. 2–3. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Student(student_id TEXT,student_name TEXT,gender TEXT,class TEXT);
INSERT INTO Student VALUES ('S1','An','F','C1'),('S2','An','F','C1'),('S3','Binh','M','C2');
SELECT student_name,gender FROM Student WHERE class='C1';
```

| student_name | gender |
| --- | --- |
| An | F |
| An | F |

The repeated result represents two different students. Try SELECT DISTINCT and then project student_id as well.

## Common misconceptions

Projection can change the number of tuples even when it removes no input by a predicate.

> [!question]- Can projection ever come before selection here?
> Yes. First keep (Dno,Salary). The condition can still be evaluated, and the final projection removes Salary. Under set semantics an early projection may collapse identical pairs, which is safe for this existence question but can change a later employee count.

## Summary

| Question | Reasoning |
| --- | --- |
| Do the predicates Dno = 5 and Salary > 30000 commute? | Yes, each filters the same input attributes without changing them. |
| Does DISTINCT on (Dno,Ssn) merge E1 and E2? | No. SQL compares the complete selected tuple. |
| What does changing > to ≥ do? | E3 becomes a witness for 4, giving {4,5}. |

## Key terms

| Term | Meaning |
| --- | --- |
| Selection | Filtering rows by a predicate |
| Projection | Choosing or computing output columns |
| Relational calculus | Logical conditions defining an answer |

## Review questions

1. Explain the term *Selection*.
2. Explain the term *Projection*.
3. Explain the term *Relational calculus*.
4. Do the predicates Dno = 5 and Salary > 30000 commute?
5. Does DISTINCT on (Dno,Ssn) merge E1 and E2?
6. What does changing > to ≥ do?
7. Can projection ever come before selection here?
8. What is the free variable in the department query?
9. Which student names and genders are visible after filtering by class?
10. How do we count employees earning the same salary?

> [!question]- Worked answers
> 1. Filtering rows by a predicate
> 2. Choosing or computing output columns
> 3. Logical conditions defining an answer
> 4. Yes, each filters the same input attributes without changing them.
> 5. No. SQL compares the complete selected tuple.
> 6. E3 becomes a witness for 4, giving {4,5}.
> 7. Yes. First keep (Dno,Salary). The condition can still be evaluated, and the final projection removes Salary. Under set semantics an early projection may collapse identical pairs, which is safe for this existence question but can change a later employee count.
> 8. d. The employee identifier and salary are bound by existential quantifiers.
> 9. Two rows contain An and F. The repeated result represents two different students. Try SELECT DISTINCT and then project student_id as well.
> 10. Count qualifying employee rows or distinct employee IDs. Counting distinct salaries answers another question.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 2–3.
- Le Thi Nhan, Query Languages II — local lecture, S3–17, S18–34, S35–40.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §6.3, 8.1, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.4, 5.1–5.3, 6.1.
- [SQLite — lang_select](https://www.sqlite.org/lang_select.html)

[[Library/database-systems/schema-and-updates|Previous · Lecture 4 — SQL schemas and data changes]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/joins|Next · Lecture 6 — Joins and row multiplicity]]
