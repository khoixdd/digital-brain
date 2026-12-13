---
title: "Lecture 6 — Joins and row multiplicity"
note_id: database-systems-joins
lang: en
type: article
description: "Who manages Research, and who works there?"
subject: database-systems
order: 6
tags: ["database-systems", "lecture", "joins"]
sources:
  - "Le Thi Nhan, Query Languages III — local lecture, S3–13, S14–26, S27–37."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §6.3, 7.1, 8.2–8.3, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §2.4, 6.2."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 5, 8."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## Who manages Research, and who works there?

The department tuple (Research,5,E2) gives a name, number and manager identifier. EMPLOYEE contains (E1,An,5), (E2,Binh,5) and (E3,Chi,4) in the order Ssn, Fname, Dno. The manager’s name lives in another relation. Which comparison brings it back?

**Prerequisites** — [[Library/database-systems/selection-projection-calculus|Lecture 5 — Selection, projection and calculus]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Languages III. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §8.2–8.3, §6.3*

**Reading path**

1. Which pairs will the predicate retain? (S3–13)
2. How does a join change what one row means? (S14–26)
3. Why does a self join need two names? (S27–37)

## 1. Which pairs will the predicate retain?

Form the Cartesian product conceptually. One department paired with three employees gives three candidates. A theta join retains the pairs satisfying its predicate. With Mgr_ssn = Ssn only E2 survives. With Dnumber = Dno both E1 and E2 survive. Both joins are valid and they answer different questions.

Ssn is a key. A non-null manager reference therefore has exactly one match when referential integrity holds. Dno can repeat without bound. To list each worker beside the manager, use two aliases of EMPLOYEE and connect each through its own predicate. DISTINCT cannot repair a wrong choice of role.

Partition the left and right inputs by the join key. Write $l_k$ and $r_k$ for the counts in the groups with value k. Every pair inside matching groups satisfies equality. Pairs from different groups cannot qualify. These groups of output pairs are disjoint, so the number of output rows before projection is $N=\sum_k l_k r_k$. For SQL equality skip NULL keys. For a compound equality use the entire key vector as k.

For the employee-to-department join on department number, group 5 contributes 2 × 1 pairs. Group 4 contributes 1 × 0 because only Research is listed. With a valid mandatory reference to an unfiltered department table every employee would have exactly one parent, so the join would preserve the employee count.

> [!question]- What if two departments share a name?
> Joining by that name can multiply rows. Their numbers still distinguish them.

*Reading — F §8.2–8.3 · C §2.4, §6.2*

## 2. How does a join change what one row means?

Suppose E1 works 12 hours on P1 and 8 on P2 and has three dependents A, B and C. Joining both child tables through E1 forms six combinations. The assignment hours appear once per dependent. Adding them yields 60 instead of 20.

| WORKS_ON | DEPENDENT | Hours after join |
| --- | --- | --- |
| E1, P1 | A, B, C | 12 + 12 + 12 |
| E1, P2 | A, B, C | 8 + 8 + 8 |

Aggregate WORKS_ON by employee first and count dependents separately. Joining the two summaries then gives one row per employee present in both. To preserve employees without dependents, start from EMPLOYEE and left join the counts. A missing count represents zero dependents when the input is complete.

An equijoin can retain both copies of the matching column. Natural join infers equality from all common names and emits one copy of each such column. With no common names its test is vacuously true, giving the product. Renaming a column can therefore change a natural join's meaning without changing any stored value.

> [!question]- Could SUM(DISTINCT Hours) repair the join?
> Two projects of 8 hours should total 16, but DISTINCT would leave 8.

*Reading — F §8.3 · C §6.2*

## 3. Why does a self join need two names?

An employee can report to another employee. Give the employee row alias e and its supervisor row alias m. The condition e.Super_ssn = m.Ssn follows a directed link. A left join keeps a chief executive with no supervisor. Filtering m.Salary in WHERE can discard that row because the padded comparison is unknown.

For pairs of colleagues in the same department, the link is symmetric. A department with n people produces $n^2$ ordered pairs before filtering. Removing self-pairs leaves $n(n-1)$. Keeping only e.Ssn < m.Ssn selects one orientation of each pair and gives $n(n-1)/2$. Use an identifier with a total order. Equal salaries would incorrectly exclude some pairs.

> [!question]- How many unordered pairs are there among four colleagues?
> Four choices times three partners divided by two gives six.

*Reading — F §8.3, §8.6–8.7 · C §6.2*

> [!success] Main conclusion
> Research has two employees in the example and one manager. The join predicate determines which role we follow.

## University lab

**Will a student without a department disappear from the list?**

*Adapted from University Management Schema, pp. 3–4 · Simple SQL Queries pp. 5, 8. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Student(student_id TEXT,department_id TEXT);
CREATE TABLE Department(department_id TEXT,department_name TEXT);
INSERT INTO Student VALUES ('S1','CS'),('S2',NULL);
INSERT INTO Department VALUES ('CS','Computing'),('MA','Math');
SELECT s.student_id,d.department_name FROM Student s
LEFT JOIN Department d ON d.department_id=s.department_id ORDER BY s.student_id;
```

| student_id | department_name |
| --- | --- |
| S1 | Computing |
| S2 | NULL |

Replace LEFT JOIN with INNER JOIN. S2 disappears because no equality comparison succeeds. MA never appears because Student is the preserved side.

## Common misconceptions

An equijoin between two nonunique columns can multiply rows even when neither table contains duplicates.

> [!question]- What if we require both equalities on the same employee row?
> Only a manager who works in the department they manage survives. The foreign keys by themselves do not guarantee this extra condition. If E2 moved to department 4 while still managing 5, the combined join would drop Research.

## Summary

| Question | Reasoning |
| --- | --- |
| What if two departments share a name? | Joining by that name can multiply rows. Their numbers still distinguish them. |
| Could SUM(DISTINCT Hours) repair the join? | Two projects of 8 hours should total 16, but DISTINCT would leave 8. |
| How many unordered pairs are there among four colleagues? | Four choices times three partners divided by two gives six. |

## Key terms

| Term | Meaning |
| --- | --- |
| Cartesian product | All possible pairs of input rows |
| Join predicate | Condition deciding which pairs match |
| Self join | Using one relation in multiple roles |

## Review questions

1. Explain the term *Cartesian product*.
2. Explain the term *Join predicate*.
3. Explain the term *Self join*.
4. What if two departments share a name?
5. Could SUM(DISTINCT Hours) repair the join?
6. How many unordered pairs are there among four colleagues?
7. What if we require both equalities on the same employee row?
8. What is the output size for matching groups of sizes 2 and 3?
9. Will a student without a department disappear from the list?
10. How can adding a column change a natural join?

> [!question]- Worked answers
> 1. All possible pairs of input rows
> 2. Condition deciding which pairs match
> 3. Using one relation in multiple roles
> 4. Joining by that name can multiply rows. Their numbers still distinguish them.
> 5. Two projects of 8 hours should total 16, but DISTINCT would leave 8.
> 6. Four choices times three partners divided by two gives six.
> 7. Only a manager who works in the department they manage survives. The foreign keys by themselves do not guarantee this extra condition. If E2 moved to department 4 while still managing 5, the combined join would drop Research.
> 8. Six pairs. Every left occurrence matches all three on the right.
> 9. A left join keeps S2. An inner join does not. Replace LEFT JOIN with INNER JOIN. S2 disappears because no equality comparison succeeds. MA never appears because Student is the preserved side.
> 10. A newly shared name introduces another equality test. An explicit predicate makes the intended relationship stable.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries pp. 5, 8.
- Le Thi Nhan, Query Languages III — local lecture, S3–13, S14–26, S27–37.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §6.3, 7.1, 8.2–8.3, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §2.4, 6.2.
- [SQLite — lang_select](https://www.sqlite.org/lang_select.html)

[[Library/database-systems/selection-projection-calculus|Previous · Lecture 5 — Selection, projection and calculus]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/sets-and-subqueries|Next · Lecture 7 — Set operations and subqueries]]
