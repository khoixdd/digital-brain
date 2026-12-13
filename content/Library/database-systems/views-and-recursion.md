---
title: "Lecture 9 — Safe expressions, views and recursion"
note_id: database-systems-views-and-recursion
lang: en
type: article
description: "How far does a supervisor’s authority extend?"
subject: database-systems
order: 9
tags: ["database-systems", "lecture", "views-and-recursion"]
sources:
  - "Le Thi Nhan, Query Languages VI — local lecture, S4–28, S30–50, S51–57."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §7.1, 7.3, 8.6–8.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §5.3–5.4, 8.1–8.5."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Complex SQL Queries pp. 3–4."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## How far does a supervisor’s authority extend?

EMPLOYEE.Super_ssn records one step. Suppose E2 and E3 report to E1, and E4 reports to E2. A view Direct(manager,worker) can name the pairs (E1,E2), (E1,E3), (E2,E4). A normal view gives a query a reusable definition. It does not automatically infer (E1,E4).

**Prerequisites** — [[Library/database-systems/sets-and-subqueries|Lecture 7 — Set operations and subqueries]] · [[Library/database-systems/division-and-aggregation|Lecture 8 — Division, grouping and outer joins]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Languages VI. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §7.1, §7.3 · C §8.1–8.5*

**Reading path**

1. Which logical expressions describe a database query? (S4–28)
2. What does a view remember? (S30–50)
3. How does recursion reach a fixed point? (S51–57)

## 1. Which logical expressions describe a database query?

A calculus variable has a domain of possible values. A database contains only some of them. The **active domain** consists of values present in the input, supplemented here by constants mentioned in the query. Imagine evaluating a formula twice on the same tables, first allowing strings A through Z, then all finite strings. If merely enlarging this surrounding universe changes the result, the formula depends on information outside the database.

Let $E(x)$ mean that x is an employee ID and $M(x)$ that x is listed as a manager. The expression $\{x\mid\neg M(x)\}$ admits every possible string that fails to name a manager. Even a made-up ID would qualify. The intended answer is $\{x\mid E(x)\land\neg M(x)\}$. Each result now has an employee record as a witness.

Restrict universal variables too. To say that every employee has an assignment, search for an employee with no assignment. A value outside EMPLOYEE cannot be a counterexample. This is the same reasoning used in division.

> [!question]- Does a finite input guarantee a finite result for arbitrary logic?
> No. The unrestricted complement of M can be infinite.

*Reading — F §8.6–8.7 · C §5.3–5.4*

## 2. What does a view remember?

A virtual view stores a definition. To obtain the total hours by project we can group WORKS_ON by Pno and expose the result as ProjectLoad. If a transaction changes a visible assignment from 8 hours to 11, evaluating the definition against that new state increases the total by 3. The view user need not know which assignment changed.

A materialized view stores a result too. With two known assignments of 12 and 8, maintain (sum,count) = (20,2). Changing 8 to 11 gives (23,2) and a mean of 11.5. If 11 becomes unknown, subtract 11 and decrement the count, giving (12,1). A stored average alone cannot tell us how much weight to remove. During deferred refresh the report may describe an earlier snapshot.

The inverse operation is ambiguous. A requested total of 24 could result from (13,11) or (12,12). The defining query specifies neither choice. A simple projection retaining an employee key can instead identify one base row for an update, subject to the engine’s view rules.

> [!question]- What if the last known hours become NULL?
> The count reaches zero. The mean becomes unknown.

*Reading — F §7.3 · C §8.1–8.5*

## 3. How does recursion reach a fixed point?

Start with the direct reports of E1. This **anchor** yields {E2,E3}. Join these identifiers to the manager column of Direct. Only E2 has a report, so the next frontier is {E4}. E4 adds nobody. The accumulated answer {E2,E3,E4} is now a fixed point of the expansion.

| Round | New IDs | Accumulated |
| --- | --- | --- |
| 0 | E2, E3 | E2, E3 |
| 1 | E4 | E2, E3, E4 |
| 2 | ∅ | E2, E3, E4 |

Write $N(S)$ for the direct reports of people in S. Starting from the direct reports of E1, set $R_{i+1}=R_i\cup N(R_i)$. Every person added has a path from E1. Conversely, induction on path length shows every reachable report eventually enters the set. This establishes both directions of the claim.

Termination follows for a finite set of identifiers when we expand each new identifier only once. If the recursive row includes depth, the same worker at depths 2 and 4 gives distinct rows. A cycle can then keep producing new rows even with duplicate elimination. Choose the identity of a visited state deliberately.

> [!question]- Would DISTINCT after recursion stop a cycle?
> No. It acts on the completed result. Control revisits inside the recursion.

*Reading — F §7.1 · C §5.3–5.4*

> [!success] Main conclusion
> E4 becomes visible by applying the direct-report relation twice. The result stabilizes when the expansion adds no new identifiers.

## University lab

**Which prerequisites are reachable from CS10?**

*Adapted from University Management Schema, pp. 3–4 · Complex SQL Queries pp. 3–4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Prerequisite(course_id TEXT,prerequisite_id TEXT);
INSERT INTO Prerequisite VALUES ('CS10','CS05'),('CS05','CS01');
WITH RECURSIVE Required(id) AS (
  SELECT prerequisite_id FROM Prerequisite WHERE course_id='CS10'
  UNION
  SELECT p.prerequisite_id FROM Prerequisite p JOIN Required r ON p.course_id=r.id
)
SELECT id FROM Required ORDER BY id;
```

| id |
| --- |
| CS01 |
| CS05 |

CS05 is found first, then CS01. The final sort changes the display order. This SQLite version removes duplicate IDs at each expansion.

## Common misconceptions

A recursive row containing depth may remain new forever even after its employee ID has repeated.

> [!question]- Could a fixed number of self-joins replace recursion?
> Only with a known depth bound. Two copies of Direct can describe a path of length two. Adding another management layer requires another copy for that path. Recursion keeps expanding while the data supply new reachable people.

## Summary

| Question | Reasoning |
| --- | --- |
| Does a finite input guarantee a finite result for arbitrary logic? | No. The unrestricted complement of M can be infinite. |
| What if the last known hours become NULL? | The count reaches zero. The mean becomes unknown. |
| Would DISTINCT after recursion stop a cycle? | No. It acts on the completed result. Control revisits inside the recursion. |

## Key terms

| Term | Meaning |
| --- | --- |
| Range restriction | Limiting variables to a defined source |
| View | Named query over base relations |
| Recursive CTE | Named query referring to its own result |

## Review questions

1. Explain the term *Range restriction*.
2. Explain the term *View*.
3. Explain the term *Recursive CTE*.
4. Does a finite input guarantee a finite result for arbitrary logic?
5. What if the last known hours become NULL?
6. Would DISTINCT after recursion stop a cycle?
7. Could a fixed number of self-joins replace recursion?
8. Why is assigning 24 to a total ambiguous?
9. Which prerequisites are reachable from CS10?
10. What prevents a nonexistent ID from appearing in the complement query?

> [!question]- Worked answers
> 1. Limiting variables to a defined source
> 2. Named query over base relations
> 3. Named query referring to its own result
> 4. No. The unrestricted complement of M can be infinite.
> 5. The count reaches zero. The mean becomes unknown.
> 6. No. It acts on the completed result. Control revisits inside the recursion.
> 7. Only with a known depth bound. Two copies of Direct can describe a path of length two. Adding another management layer requires another copy for that path. Recursion keeps expanding while the data supply new reachable people.
> 8. Many different changes to the underlying assignments produce that sum.
> 9. The set is {CS05, CS01}. CS05 is found first, then CS01. The final sort changes the display order. This SQLite version removes duplicate IDs at each expansion.
> 10. Require membership in EMPLOYEE before excluding manager IDs.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Complex SQL Queries pp. 3–4.
- Le Thi Nhan, Query Languages VI — local lecture, S4–28, S30–50, S51–57.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §7.1, 7.3, 8.6–8.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §5.3–5.4, 8.1–8.5.
- [SQLite — lang_with](https://www.sqlite.org/lang_with.html)

[[Library/database-systems/division-and-aggregation|Previous · Lecture 8 — Division, grouping and outer joins]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/integrity-constraints|Next · Lecture 10 — Integrity constraints and triggers]]
