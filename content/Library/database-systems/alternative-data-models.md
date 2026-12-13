---
title: "Lecture 18 — Objects, XML and NoSQL"
note_id: database-systems-alternative-data-models
lang: en
type: article
description: "Should a project contain a copy of each employee?"
subject: database-systems
order: 18
tags: ["database-systems", "lecture", "alternative-data-models"]
sources:
  - "Other Data Models — local lecture, S3–12, S14–29, S31–42."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §12.1–12.5, 13.1–13.5, 24.1–24.6."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §4.9–4.10."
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

## Should a project contain a copy of each employee?

In COMPANY, E1 works on P1 and P2. A relational design records E1 once in EMPLOYEE and stores the identifier in two WORKS_ON tuples. An object model can instead let two assignment objects refer to the same employee object. Object identity lets us distinguish that sharing from two separate objects that currently have equal values.

**Prerequisites** — [[Library/database-systems/entity-relationship-modeling|Lecture 2 — Entity–relationship modeling]] · [[Library/database-systems/joins|Lecture 6 — Joins and row multiplicity]] · [[Library/database-systems/views-and-recursion|Lecture 9 — Safe expressions, views and recursion]]

> [!info]- Sources and reading guide
> Other Data Models. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §12.1–12.3, §13.1–13.3, §24.1–24.3*

**Reading path**

1. Which references should follow an object over time? (S3–12)
2. How does an XML path select nodes? (S14–29)
3. Which operations should a data model make local? (S31–42)

## 1. Which references should follow an object over time?

Object identity persists through changes of state. Two employee objects can have equal names yet be different people. An assignment references the employee and records its own hours. A method can compute the payroll amount using the assignment and a dated pay rate. Encapsulation puts the behavior behind an operation so callers need not know the storage layout.

Employee.department and Department.employees describe opposite directions of WORKS_FOR. Declaring them as inverses requires a move to change both navigations consistently. A relational implementation can derive both from Dno. A historical assignment should reference a dated department membership if the report must show the department at the time of work.

A set of project IDs removes duplicates. A bag records multiplicities. A list also preserves order. A project history P1, P2, P1 has two distinct projects and three entries. A relational encoding can use (employee, position) as the key so the return to P1 survives.

> [!question]- Does copying a name create a reference?
> No. Updating the original object leaves the copied value unchanged.

*Reading — F §12.1–12.5 · C §4.9–4.10*

## 2. How does an XML path select nodes?

An XML document is a tree. An element has one parent. Nesting a full employee under each project creates two occurrences. If the name changes, updating only one occurrence leaves a contradiction. Keeping the employee once and using references instead requires the reader to resolve them when assembling a project.

A well-formed document has one root and properly nested, matched tags. Validity adds constraints from a declared grammar or schema. A DTD can require one or more grade children. XML Schema can also express numeric types and key references. An empty section can be well formed yet violate that minimum. Parsing the example below alone does not validate the business rules.

Starting at the document node, `/sections/section/grade[@student='S1']` selects the root element, its section children and then grades belonging to S1. The predicate is evaluated at each grade. In XPath, `/sections/section/grade[1]` selects the first grade of each section. Parenthesizing the entire path before applying [1] selects only the first node overall.

XQuery can construct a new result. Bind one section at a time with for, collect its grades with let, filter with where, sort with order by and construct an element with return. Iterating over grades instead changes the output unit and loses empty sections.

> [!question]- Can well-formed XML contain an invalid student reference?
> Yes. Tag nesting does not establish that a referenced student exists.

*Reading — F §13.1–13.5*

## 3. Which operations should a data model make local?

Choose the boundary by asking which facts change together. Hours belong to the assignment and may differ between projects. A current employee name belongs to the employee. A name printed on a historical report may intentionally remain unchanged. The last two fields look alike but have different update rules.

| Model | Example access |
| --- | --- |
| Key–value | student_id → profile |
| Document | section → embedded grade entries |
| Wide-column | (student_id, year) → sections ordered by date |
| Graph | course → prerequisite → prerequisite |

A key–value lookup works when the caller knows the key. A document can group values commonly read together. A wide-column design uses partition and clustering keys to bound a scan. In a graph, traversing CS10 → CS05 → CS01 and CS10 → CS03 → CS01 finds two paths to one course. Counting paths and counting distinct courses answer different questions.

Suppose two replicas cannot communicate. One acknowledges a new grade. A later read reaching only the other replica cannot distinguish this execution from one in which no update occurred. Returning the old value breaks linearizability. Waiting for communication sacrifices availability during the partition. These are assumptions about replicated operations, independent of the choice of XML or tables.

> [!question]- What is the cost of embedding each student profile in every section?
> One name correction may require updating many documents.

*Reading — F §24.1–24.6*

> [!success] Main conclusion
> A shared identifier lets several assignments refer to one employee. Copies are appropriate when the historical value itself is the fact being recorded.

## University lab

**Represent the lab’s GradeReport as XML. How many times does S1 occur?**

*Adapted from University Management Schema, pp. 3–4.*

```python
from xml.etree import ElementTree as ET

root = ET.fromstring("""<sections>
  <section id="11"><grade student="S1">80</grade></section>
  <section id="22"><grade student="S1">90</grade></section>
</sections>""")
for section in root:
    for grade in section.findall("grade[@student='S1']"):
        print(section.get("id"), grade.text)

# 11 80
# 22 90
```

The identifier occurs twice because two grade records refer to the same student. Storing a copy of the student’s name in each element would introduce a separate synchronization problem.

## Common misconceptions

A document can have correct XML syntax and still violate a key or a required business rule.

> [!question]- What is lost if we keep only the project IDs in an employee document?
> We can recover membership but cannot distinguish 12 hours on P1 from 12 hours on P2. Each embedded assignment needs both a project reference and its hours. The same relationship attribute reappears in a different representation.

## Summary

| Question | Reasoning |
| --- | --- |
| Does copying a name create a reference? | No. Updating the original object leaves the copied value unchanged. |
| Can well-formed XML contain an invalid student reference? | Yes. Tag nesting does not establish that a referenced student exists. |
| What is the cost of embedding each student profile in every section? | One name correction may require updating many documents. |

## Key terms

| Term | Meaning |
| --- | --- |
| Object identity | Persistent reference distinct from object state |
| XPath | Expression language for navigating XML |
| Document store | Storage of queryable nested records |

## Review questions

1. Explain the term *Object identity*.
2. Explain the term *XPath*.
3. Explain the term *Document store*.
4. Does copying a name create a reference?
5. Can well-formed XML contain an invalid student reference?
6. What is the cost of embedding each student profile in every section?
7. What is lost if we keep only the project IDs in an employee document?
8. What is lost when a project history becomes a set?
9. Represent the lab’s GradeReport as XML. How many times does S1 occur?
10. How many unique courses lie two edges from CS10 in the example?

> [!question]- Worked answers
> 1. Persistent reference distinct from object state
> 2. Expression language for navigating XML
> 3. Storage of queryable nested records
> 4. No. Updating the original object leaves the copied value unchanged.
> 5. Yes. Tag nesting does not establish that a referenced student exists.
> 6. One name correction may require updating many documents.
> 7. We can recover membership but cannot distinguish 12 hours on P1 from 12 hours on P2. Each embedded assignment needs both a project reference and its hours. The same relationship attribute reappears in a different representation.
> 8. Repeated participation and its order disappear.
> 9. Twice. The identifier occurs twice because two grade records refer to the same student. Storing a copy of the student’s name in each element would introduce a separate synchronization problem.
> 10. One. The two paths both terminate at CS01.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Other Data Models — local lecture, S3–12, S14–29, S31–42.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §12.1–12.5, 13.1–13.5, 24.1–24.6.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §4.9–4.10.
- [W3C — XPath 3.1](https://www.w3.org/TR/xpath-31/)

[[Library/database-systems/query-optimization|Previous · Lecture 17 — Query optimization and join costs]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]]
