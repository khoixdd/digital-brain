---
title: "Lecture 8 — Division, grouping and outer joins"
note_id: database-systems-division-and-aggregation
lang: en
type: article
description: "Who works on every project controlled by a department?"
subject: database-systems
order: 8
tags: ["database-systems", "lecture", "division-and-aggregation"]
sources:
  - "Le Thi Nhan, Query Languages V — local lecture, S3–17, S18–26, S30–47, S27–29, S48–53."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §7.1, 8.3–8.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §5.2, 6.4."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Relational Division pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## Who works on every project controlled by a department?

Let department 5 control P1 and P2. E1 works on P1 and P3. E2 works on P1, P2 and P3. Both employees work on at least two projects. A count of all assignments misses the word **every** because P3 cannot replace P2.

**Prerequisites** — [[Library/database-systems/joins|Lecture 6 — Joins and row multiplicity]] · [[Library/database-systems/sets-and-subqueries|Lecture 7 — Set operations and subqueries]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Languages V. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §8.3–8.4, §7.1*

**Reading path**

1. How do we turn every into a test for absence? (S3–17)
2. What does a group contribute to an average? (S18–26, S30–47)
3. How can a report show projects with no staff? (S27–29, S48–53)

## 1. How do we turn every into a test for absence?

| Essn | Required | Assigned | Missing |
| --- | --- | --- | --- |
| E1 | P1, P2 | P1, P3 | P2 |
| E2 | P1, P2 | P1, P2, P3 | ∅ |

Relational division takes assignment pairs and a set of required projects. For each candidate, subtract their assigned projects from the required set. Retain the candidate precisely when the difference is empty. This derives the double negative in SQL. There must be no required project for which there is no matching assignment.

Let E contain candidate employee IDs, P the required project numbers and W the assignment pairs. The product lists all obligations. Subtraction leaves the unfulfilled ones. Project those onto employee IDs to find precisely the people to exclude.

$E-\pi_{Essn}((E\times P)-W)$

For a grouping solution, intersect each employee’s projects with the required set first. Count distinct matches and compare with the number required. Equality proves coverage because the matched set is a subset. For an empty requirement every candidate qualifies, so decide whether the candidate relation is EMPLOYEE or just employees appearing in WORKS_ON.

> [!question]- If we add P3 to the requirement, who qualifies?
> E2 still qualifies. E1 still lacks P2.

*Reading — F §8.3, §8.6 · C §5.3, §6.3*

## 2. What does a group contribute to an average?

GROUP BY partitions rows by equal grouping values, putting missing values of the same grouping column together. After grouping by project, a project number has one value per group. An employee number usually does not. SQL needs an aggregate or another grouping attribute to specify which individual value to return.

Suppose P1 has recorded hours 12 and 8, and P2 has 4. WHERE Hours ≥ 8 removes P2 before grouping. HAVING SUM(Hours) ≥ 8 tests each completed group instead. If P2 has two entries of 4, the WHERE version removes both and the HAVING version retains P2.

For the original three entries the average project mean is (10 + 4)/2 = 7. The average assignment is (12 + 8 + 4)/3 = 8. The first weights projects equally. The second gives each recorded assignment equal weight.

> [!question]- How should partial means be combined?
> Sum the group totals and divide by the total count of known values. A zero denominator has no mean.

*Reading — F §7.1, §8.4 · C §5.2, §6.4*

## 3. How can a report show projects with no staff?

For each left occurrence, collect its right matches under ON. With m matches, emit m rows if m is positive and one padded row otherwise. The cardinality contribution is $\max(1,m)$. Only after this step does WHERE act. If the predicate rejects a padded row, the join is not run again to replace it.

Start from PROJECT and left join WORKS_ON. For an empty project, COUNT(*) counts the padded row as one. COUNT(Essn) returns zero because a matched assignment always has an employee identifier. SUM(Hours) returns NULL if no known value contributes. Converting that to zero is a reporting choice.

To retain all projects while counting only assignments of at least eight hours, put that condition in ON. Even a project with only a four-hour assignment gets a padded row. Moving it to WHERE first finds the four-hour match, then removes it without creating a replacement.

> [!question]- Does COUNT(Hours) always count assignments?
> No. An assignment may have unknown hours.

*Reading — F §8.4 · C §5.2, §6.4*

> [!success] Main conclusion
> E2 qualifies because the missing set is empty. Extra projects neither help nor disqualify the employee.

## University lab

**Who registered for every section in Spring 2022?**

*Adapted from University Management Schema, pp. 3–4 · Relational Division pp. 2–3. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Section(section_id INT,semester TEXT,school_year INT);
CREATE TABLE GradeReport(student_id TEXT,section_id INT);
INSERT INTO Section VALUES (11,'Spring',2022),(22,'Spring',2022),(33,'Fall',2022);
INSERT INTO GradeReport VALUES ('S1',11),('S1',22),('S2',11),('S2',33);
SELECT DISTINCT g.student_id FROM GradeReport g
WHERE NOT EXISTS (
  SELECT section_id FROM Section WHERE semester='Spring' AND school_year=2022
  EXCEPT
  SELECT section_id FROM GradeReport WHERE student_id=g.student_id
);
```

| student_id |
| --- |
| S1 |

For S2 the difference still contains 22. Section 33 belongs to Fall. Candidates here come from GradeReport, as in the lab.

## Common misconceptions

Counting all assignments can hide a missing required project behind an optional one.

> [!question]- How does division reduce to the basic operations?
> Let E be candidate IDs, P required projects and W assignment pairs. The product E × P lists every obligation. Subtract W to find missing pairs. Project these onto employee IDs to find disqualified employees. Subtract that projection from E. E1 disappears exactly because (E1,P2) survives the first subtraction.

## Summary

| Question | Reasoning |
| --- | --- |
| If we add P3 to the requirement, who qualifies? | E2 still qualifies. E1 still lacks P2. |
| How should partial means be combined? | Sum the group totals and divide by the total count of known values. A zero denominator has no mean. |
| Does COUNT(Hours) always count assignments? | No. An assignment may have unknown hours. |

## Key terms

| Term | Meaning |
| --- | --- |
| Division | Finding candidates meeting every requirement |
| Grouping | Collecting rows sharing the group key |
| Outer join | Join preserving unmatched rows on designated sides |

## Review questions

1. Explain the term *Division*.
2. Explain the term *Grouping*.
3. Explain the term *Outer join*.
4. If we add P3 to the requirement, who qualifies?
5. How should partial means be combined?
6. Does COUNT(Hours) always count assignments?
7. How does division reduce to the basic operations?
8. Who qualifies if P is empty and E contains every employee?
9. Who registered for every section in Spring 2022?
10. Which count gives zero for a project without a match?

> [!question]- Worked answers
> 1. Finding candidates meeting every requirement
> 2. Collecting rows sharing the group key
> 3. Join preserving unmatched rows on designated sides
> 4. E2 still qualifies. E1 still lacks P2.
> 5. Sum the group totals and divide by the total count of known values. A zero denominator has no mean.
> 6. No. An assignment may have unknown hours.
> 7. Let E be candidate IDs, P required projects and W assignment pairs. The product E × P lists every obligation. Subtract W to find missing pairs. Project these onto employee IDs to find disqualified employees. Subtract that projection from E. E1 disappears exactly because (E1,P2) survives the first subtraction.
> 8. Every employee, including those absent from WORKS_ON.
> 9. Only S1 qualifies. For S2 the difference still contains 22. Section 33 belongs to Fall. Candidates here come from GradeReport, as in the lab.
> 10. COUNT of the right-side mandatory employee identifier after a left join.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Relational Division pp. 2–3.
- Le Thi Nhan, Query Languages V — local lecture, S3–17, S18–26, S30–47, S27–29, S48–53.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §7.1, 8.3–8.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §5.2, 6.4.
- [SQLite — lang_aggfunc](https://www.sqlite.org/lang_aggfunc.html)

[[Library/database-systems/sets-and-subqueries|Previous · Lecture 7 — Set operations and subqueries]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/views-and-recursion|Next · Lecture 9 — Safe expressions, views and recursion]]
