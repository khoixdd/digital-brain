---
title: "Lecture 2 — Entity–relationship modeling"
note_id: database-systems-entity-relationship-modeling
lang: en
type: article
description: "Where do an employee’s working hours belong?"
subject: database-systems
order: 2
tags: ["database-systems", "lecture", "entity-relationship-modeling"]
sources:
  - "Le Thi Nhan, Entity/Relationship Data Model — local lecture, S3–15, S16–23, S24–38."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §3.2–3.5, 3.7–3.9, 4.1–4.3."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §4.1–4.4."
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

## Where do an employee’s working hours belong?

COMPANY must answer two questions. Which department employs a person? How much time does that person spend on each project? In the first relationship, WORKS_FOR, each employee belongs to exactly one department. Many employees may belong to the same department. The maximum of one and the obligation to participate are separate rules.

**Prerequisites** — [[Library/database-systems/data-independence|Lecture 1 — Database systems and data independence]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Entity/Relationship Data Model. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §3.2–3.5, §3.7*

**Reading path**

1. What makes two employees different entities? (S3–15)
2. How do we read cardinality and participation? (S16–23)
3. When is an owner, a subtype or a third participant necessary? (S24–38)

## 1. What makes two employees different entities?

An **entity** is an individual object of interest. EMPLOYEE is an entity type describing common properties. The employees currently recorded form its entity set. If two people have the same name and birthday, they are still paid separately. A key must distinguish individuals in every allowed population. We assume COMPANY assigns each employee a unique Ssn and use short labels E1 and E2 in the examples.

Ask which questions must be answered about a value. A single Name can be composite, with given and family names as components. A department can have several Locations, a multivalued attribute. Age is derived from birth date and a reference date. A missing value might mean unknown, unavailable or inapplicable. If the distinction affects a decision, record the reason explicitly.

A location with its own budget and a manager deserves an identity because other facts now refer to it. This decision changes the diagram even if the names on the initial list of locations stay the same.

> [!question]- Does a composite name imply several names per person?
> No. Structure concerns the components of one value. Multiplicity concerns how many values there are.

*Reading — F §3.3–3.4 · C §4.1–4.2*

## 2. How do we read cardinality and participation?

Write $W\subseteq EMPLOYEE\times DEPARTMENT$ for WORKS_FOR. Fix an employee e and count departments d such that $(e,d)\in W$. Requiring exactly one gives the bounds (1,1). Reverse the question. If a newly created department may temporarily have no staff and has no fixed upper bound, its bounds are (0,N). The first minimum gives total participation. The second allows partial participation.

```mermaid
flowchart TD
  E[EMPLOYEE] -->|N| F{WORKS_FOR}
  F -->|1| D[DEPARTMENT]
  E -->|M| W{WORKS_ON}
  W -->|N| P[PROJECT]
  W --- H([Hours])
```

Rectangles denote entity types. Diamonds name relationships. Read N to 1 as many employees sharing one department. M and N permit many participants on either side. The oval hangs from the relationship because its value depends on both endpoints.

| EMPLOYEE | WORKS_FOR | WORKS_ON(Hours) |
| --- | --- | --- |
| E1 | D5 | P1 (12), P2 (8) |
| E2 | D5 | P1 (5) |

Now suppose E1 works 12 hours on P1 and 8 on P2, while E2 works 5 on P1. Storing Hours on E1 loses the split. Storing it on P1 confuses 12 with 5. Only after we choose **both** endpoints do we know which number to report. Hours is an attribute of the many-to-many relationship WORKS_ON, assuming one reporting period.

A manager is also an employee. MANAGES can have a start date because the date describes a particular appointment. SUPERVISES connects EMPLOYEE to itself. Name the roles supervisor and subordinate so that the pair (E1,E2) has an unambiguous direction.

> [!question]- Can E1 work on P2 if another department controls P2?
> Yes under the stated constraints. Forbidding it would require a rule relating WORKS_FOR, WORKS_ON and CONTROLS.

*Reading — F §3.4, §3.7, §3.9 · C §4.1, §4.3*

## 3. When is an owner, a subtype or a third participant necessary?

Identification poses a different question. Suppose a dependent’s name is unique only within one employee’s family. Two families can each list a dependent named An. The name is a partial key. The owner’s key plus that name identifies a DEPENDENT. This is why an identifying relationship is needed for a weak entity. If siblings may share a name, even this pair fails.

An employee who must belong to a department is still independently identified by Ssn. A weak entity depends on its owner for identification as well as existence. A subtype instead inherits its parent’s identity. An engineer who manages a department is one employee in two overlapping categories. A disjoint specialization forbids overlap. A total specialization also requires every parent to be covered. Neither restriction follows from the other.

Consider SUPPLY(supplier,part,project) with (U,X,P1), (U,Y,P2), (V,X,P2). Did U deliver X to P2? Every pair in that proposed triple occurs somewhere, yet the triple is absent. Three binary relationships would lose the pairing of part and project for each supplier. Preserve the ternary fact or give each delivery a separate identity.

> [!question]- How would we express one supplier per part and project?
> Fix the part and project together. At most one supplier may complete that pair.

*Reading — F §3.5, §4.1–4.3 · C §4.4*

> [!success] Main conclusion
> Hours describes the pair of employee and project for one reporting period. Changing the period changes what must be identified.

## University lab

**Does the teaching role belong to the instructor or to a particular assignment?**

*Adapted from University Management Schema, pp. 3–4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Teaching(section_id INT NOT NULL, instructor_id TEXT NOT NULL,
  teaching_role TEXT, PRIMARY KEY(section_id,instructor_id));
INSERT INTO Teaching VALUES (11,'I1','Lecturer'),(22,'I1','TA'),(11,'I2','TA');
SELECT section_id, teaching_role FROM Teaching
WHERE instructor_id='I1' ORDER BY section_id;
```

| section_id | teaching_role |
| --- | --- |
| 11 | Lecturer |
| 22 | TA |

I1 has two roles across two sections. Section 11 also has two instructors. The pair identifies the assignment and allows only one role per pair.

## Common misconceptions

Mandatory participation alone does not imply weak identity. EMPLOYEE has its own key even if every employee must work for a department.

> [!question]- What changes if hours are recorded weekly?
> (E1,P1,12) and (E1,P1,8) may describe different weeks. Make the week part of the recorded fact. One total now belongs to a triple (employee, project, week). Attaching a single Hours value to the original pair would overwrite history.

## Summary

| Question | Reasoning |
| --- | --- |
| Does a composite name imply several names per person? | No. Structure concerns the components of one value. Multiplicity concerns how many values there are. |
| Can E1 work on P2 if another department controls P2? | Yes under the stated constraints. Forbidding it would require a rule relating WORKS_FOR, WORKS_ON and CONTROLS. |
| How would we express one supplier per part and project? | Fix the part and project together. At most one supplier may complete that pair. |

## Key terms

| Term | Meaning |
| --- | --- |
| Entity type | Description shared by a class of objects |
| Participation | Whether an instance must take part |
| Weak entity | Instance identified relative to an owner |

## Review questions

1. Explain the term *Entity type*.
2. Explain the term *Participation*.
3. Explain the term *Weak entity*.
4. Does a composite name imply several names per person?
5. Can E1 work on P2 if another department controls P2?
6. How would we express one supplier per part and project?
7. What changes if hours are recorded weekly?
8. When does Hours belong on PROJECT?
9. Does the teaching role belong to the instructor or to a particular assignment?
10. What distinguishes two deliveries by U of X to P1?

> [!question]- Worked answers
> 1. Description shared by a class of objects
> 2. Whether an instance must take part
> 3. Instance identified relative to an owner
> 4. No. Structure concerns the components of one value. Multiplicity concerns how many values there are.
> 5. Yes under the stated constraints. Forbidding it would require a rule relating WORKS_FOR, WORKS_ON and CONTROLS.
> 6. Fix the part and project together. At most one supplier may complete that pair.
> 7. (E1,P1,12) and (E1,P1,8) may describe different weeks. Make the week part of the recorded fact. One total now belongs to a triple (employee, project, week). Attaching a single Hours value to the original pair would overwrite history.
> 8. Only if it denotes one project-wide quantity, such as the approved total, independent of any employee.
> 9. It belongs to the assignment. I1 has two roles across two sections. Section 11 also has two instructors. The pair identifies the assignment and allows only one role per pair.
> 10. The participant triple repeats. A delivery ID can distinguish the events and carry each quantity.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Entity/Relationship Data Model — local lecture, S3–15, S16–23, S24–38.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §3.2–3.5, 3.7–3.9, 4.1–4.3.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §4.1–4.4.
- [SQLite — foreignkeys](https://www.sqlite.org/foreignkeys.html)

[[Library/database-systems/data-independence|Previous · Lecture 1 — Database systems and data independence]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/relational-design|Next · Lecture 3 — From ER diagrams to relations]]
