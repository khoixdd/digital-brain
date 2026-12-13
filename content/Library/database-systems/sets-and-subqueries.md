---
title: "Lecture 7 — Set operations and subqueries"
note_id: database-systems-sets-and-subqueries
lang: en
type: article
description: "How can we find employees who have no recorded dependents?"
subject: database-systems
order: 7
tags: ["database-systems", "lecture", "sets-and-subqueries"]
sources:
  - "Le Thi Nhan, Query Languages IV — local lecture, S3–19, S20–29, S30–39."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §7.1, 8.2, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §5.1, 6.3–6.4."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries p. 4."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## How can we find employees who have no recorded dependents?

DEPENDENT records positive facts. An employee with no listed dependents contributes no tuple at all. A scan of this table alone cannot distinguish that employee from someone outside the company. First establish the universe of candidates in EMPLOYEE.

**Prerequisites** — [[Library/database-systems/selection-projection-calculus|Lecture 5 — Selection, projection and calculus]] · [[Library/database-systems/joins|Lecture 6 — Joins and row multiplicity]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Languages IV. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §7.1, §8.2*

**Reading path**

1. What exactly does a set operation compare? (S3–19)
2. When does NOT IN produce an unknown answer? (S20–29)
3. How does a correlated search express absence? (S30–39)

## 1. What exactly does a set operation compare?

Suppose the employee keys are {E1,E2,E3} and the owner column Essn contains E1 twice and E3 once. Project both sides to a single employee identifier, align the domains and subtract {E1,E3} from the candidates. The difference is {E2}. Subtracting the full tables would compare incompatible tuples.

Let m and n count copies of one tuple on the left and right. Under set semantics, presence is enough. Under bag semantics every copy matters. The table gives the algebraic rules, including ALL variants where a dialect supports them.

| Operation | Set membership | Bag count | Bag result for m=3, n=2 |
| --- | --- | --- | --- |
| Union | $m+n>0$ | $m+n$ | 5 |
| Intersection | $m>0\land n>0$ | $\min(m,n)$ | 2 |
| Difference | $m>0\land n=0$ | $\max(m-n,0)$ | 1 |

In particular, a set difference removes all copies of a matched tuple. A bag difference can leave copies behind. An anti-join on a key removes every left occurrence with a match and preserves every unmatched occurrence. It therefore need not agree with either a distinct set result or a subtractive bag result on duplicate inputs.

To find people who both manage a department and work on P1, intersect the projected manager IDs with the projected employee IDs for P1. For either role use union. Align the columns by position. If we add a department number on one side and a project number on the other, the query now compares pairs, even if both numbers happen to be integers.

> [!question]- Is A minus B the same as B minus A?
> No. A manager without P1 and a P1 worker without a management role answer opposite questions.

*Reading — F §8.2 · C §5.1, §6.3–6.4*

## 2. When does NOT IN produce an unknown answer?

For a nonempty list, reading IN as an OR of equality tests helps predict NULL behavior. NOT IN negates that entire OR. A true comparison settles the OR even if another comparison is unknown. If no comparison succeeds, one unknown is enough to prevent a false conclusion. WHERE only admits true. The same reasoning applies to an unknown outer value when the input is nonempty.

Suppose we ask who supervises nobody. The list of Super_ssn values is (E1,NULL) because the director reports to nobody. For E2 the two equality tests give FALSE and UNKNOWN. Negating their disjunction still gives UNKNOWN. E2 disappears despite never being named as a supervisor.

| Ssn | IN (E1,NULL) | NOT IN (E1,NULL) | NOT EXISTS (match) |
| --- | --- | --- | --- |
| E1 | TRUE | FALSE | FALSE |
| E2 | UNKNOWN | UNKNOWN | TRUE |

For comparisons, ANY needs at least one true comparison. ALL needs all comparisons to be true for a true result. With an empty input ANY is false and ALL is true. MAX on an empty input yields NULL, so replacing a quantified comparison with a comparison to MAX can change the result.

> [!question]- Is 5 greater than ALL of 4 and NULL?
> UNKNOWN. One comparison succeeds and the other remains unknown.

*Reading — F §7.1 · C §6.3*

## 3. How does a correlated search express absence?

A correlated NOT EXISTS makes the same decision one candidate at a time. Bind the outer row to E2 and ask whether any inner row has Essn = E2. The inner result is empty, so E2 passes. Omit the correlation and the first dependent anywhere in the company disqualifies every employee.

```sql
WITH Employee(Ssn) AS (VALUES ('E1'),('E2'),('E3')),
Dependent(Essn,Name) AS (VALUES ('E1','An'),('E1','Bo'),('E3','Chi'))
SELECT e.Ssn FROM Employee e
WHERE NOT EXISTS (SELECT 1 FROM Dependent d WHERE d.Essn=e.Ssn);
```

The single result is E2. SELECT 1 is sufficient because existence depends only on whether a row survives. Qualifying e.Ssn makes the binding explicit. The optimizer can implement the same logic by constructing a set of owners once and excluding matching employees.

> [!question]- Would SELECT NULL inside EXISTS change the result?
> No. An existing row still exists when its selected value is NULL.

*Reading — F §7.1, §8.6 · C §6.3*

> [!success] Main conclusion
> E2 survives the difference because no dependent names E2 as its owner. Start from the complete employee set.

## University lab

**Who has never served as Lecturer?**

*Adapted from University Management Schema, pp. 3–4 · Simple SQL Queries p. 4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Instructor(instructor_id TEXT);
CREATE TABLE Teaching(instructor_id TEXT,teaching_role TEXT);
INSERT INTO Instructor VALUES ('I1'),('I2'),('I3');
INSERT INTO Teaching VALUES ('I1','TA'),('I1','Lecturer'),('I2','TA');
SELECT instructor_id FROM Instructor
EXCEPT
SELECT instructor_id FROM Teaching WHERE teaching_role='Lecturer'
ORDER BY instructor_id;
```

| instructor_id |
| --- |
| I2 |
| I3 |

I1 has also been a TA. Filtering TA rows would include I1 and miss I3, who has never taught.

## Common misconceptions

NOT IN can discard an unmatched candidate when the list contains NULL. Test the null policy explicitly.

> [!question]- What if the list of dependents is empty?
> Subtracting the empty set leaves every employee. For the correlated query, the inner search fails for each candidate. Both derivations therefore return the whole employee set.

## Summary

| Question | Reasoning |
| --- | --- |
| Is A minus B the same as B minus A? | No. A manager without P1 and a P1 worker without a management role answer opposite questions. |
| Is 5 greater than ALL of 4 and NULL? | UNKNOWN. One comparison succeeds and the other remains unknown. |
| Would SELECT NULL inside EXISTS change the result? | No. An existing row still exists when its selected value is NULL. |

## Key terms

| Term | Meaning |
| --- | --- |
| Set difference | Members of the first set absent from the second |
| Subquery | Query nested inside another statement |
| Correlation | Reference from an inner query to its outer row |

## Review questions

1. Explain the term *Set difference*.
2. Explain the term *Subquery*.
3. Explain the term *Correlation*.
4. Is A minus B the same as B minus A?
5. Is 5 greater than ALL of 4 and NULL?
6. Would SELECT NULL inside EXISTS change the result?
7. What if the list of dependents is empty?
8. Which people disappear if a correlated reference is removed from NOT EXISTS?
9. Who has never served as Lecturer?
10. Can MAX replace comparison with ALL over an empty set?

> [!question]- Worked answers
> 1. Members of the first set absent from the second
> 2. Query nested inside another statement
> 3. Reference from an inner query to its outer row
> 4. No. A manager without P1 and a P1 worker without a management role answer opposite questions.
> 5. UNKNOWN. One comparison succeeds and the other remains unknown.
> 6. No. An existing row still exists when its selected value is NULL.
> 7. Subtracting the empty set leaves every employee. For the correlated query, the inner search fails for each candidate. Both derivations therefore return the whole employee set.
> 8. When the inner relation has any row, every outer candidate fails.
> 9. I2 and I3 qualify. I1 has also been a TA. Filtering TA rows would include I1 and miss I3, who has never taught.
> 10. No. ALL is true but comparison with the empty aggregate’s NULL yields UNKNOWN.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Simple SQL Queries p. 4.
- Le Thi Nhan, Query Languages IV — local lecture, S3–19, S20–29, S30–39.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §7.1, 8.2, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §5.1, 6.3–6.4.
- [SQLite — lang_expr](https://www.sqlite.org/lang_expr.html)

[[Library/database-systems/joins|Previous · Lecture 6 — Joins and row multiplicity]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/division-and-aggregation|Next · Lecture 8 — Division, grouping and outer joins]]
