---
title: "Lecture 1 — Database systems and data independence"
note_id: database-systems-data-independence
lang: en
type: article
description: "What does a transcript actually record?"
subject: database-systems
order: 1
tags: ["database-systems", "lecture"]
sources:
  - "Le Thi Nhan, Overview of Database Systems — local lecture, S3–24, S26–38, S40–59."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §1.1–1.8, 2.1–2.5."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §1."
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

## What does a transcript actually record?

A student takes the same course twice. If we record only “S1 scored 80 in DB”, the next score of 90 seems to correct the first. But both scores may be accurate. Before choosing a file format we must specify the **miniworld**, the part of reality the database represents. Here it includes individual offerings of a course.

**Prerequisites** — [[Library/database-systems/index|Database Systems]] · Read rows and columns in a table. No SQL required.

> [!info]- Sources and reading guide
> Le Thi Nhan, Overview of Database Systems. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §1.2–1.3, §2.1–2.4*

**Reading path**

1. Which facts belong in UNIVERSITY? (S3–24)
2. What is shared when several programs use one DBMS? (S26–38)
3. How does a transcript request reach storage? (S40–59)

## 1. Which facts belong in UNIVERSITY?

A database is a related collection of facts with an intended interpretation. A database management system (DBMS) is the software through which we define, construct, query and maintain that collection. The distinction matters when two programs, one entering marks and another printing transcripts, must agree on what a mark describes.

In UNIVERSITY, COURSE describes a catalog entry. SECTION identifies one offering. GRADE_REPORT associates a student with that offering. Let sections 11 and 22 both offer DB in different years. The records (S1,11,80) and (S1,22,90) now coexist. Correcting the first grade changes one record. Retaking the course creates another.

```mermaid
flowchart TD
  S[STUDENT] --> G[GRADE_REPORT]
  C[COURSE] --> L[SECTION]
  L --> G
```

Each arrow points from a record to the records that refer to it. Follow COURSE through SECTION to find the attempt and then use the student identifier to select whose transcript we want.

| COURSE | SECTION | GRADE_REPORT |
| --- | --- | --- |
| DB | 11, DB, 2022 | S1, 11, 80 |
| — | 22, DB, 2023 | S1, 22, 90 |

Read across the first row to reconstruct one attempt. The dash means the catalog entry already exists. If the course title changes, storing it once avoids editing every mark. Preserving the title printed at graduation would require a dated version or an archived transcript.

> [!question]- Does a third attempt require a new course?
> No. Link S1 to the new section of DB.

*Reading — F §1.1–1.3, §1.6, §1.8 · C §1.2*

## 2. What is shared when several programs use one DBMS?

A file-processing program may know the byte position of the grade. A second program may keep its own copy of the layout. When the grade expands from one character to three digits, every reader that relied on those positions needs attention. A self-describing database keeps the layout and data definitions in a **catalog** that the DBMS consults.

The **schema** specifies what these records mean and which combinations are legal. The **state** contains the current records. A transcript is an external view assembled from them. Building a faster index leaves the logical records intact. This illustrates physical data independence. Splitting a logical table while preserving the transcript through a view illustrates logical data independence, provided the old information can still be reconstructed.

A legal state might require every recorded grade to reference an existing section. A transition rule might require an approved correction before a posted grade changes. Two individually valid states can still be connected by an unauthorized update. The administrator defines privileges, the designer states the constraints, and application transactions coordinate the steps of a correction.

> [!question]- Does a grade between 0 and 100 prove enrollment?
> It checks a value. Enrollment needs a matching student and section pair.

*Reading — F §1.3–1.5, §2.1 · C §1.2*

## 3. How does a transcript request reach storage?

| Level | UNIVERSITY |
| --- | --- |
| External | Transcript(student, course, year, grade) |
| Conceptual | COURSE, SECTION, GRADE_REPORT |
| Internal | Pages, records, indexes |

The external level specifies the result visible to the student. Its mapping to the conceptual schema follows section identifiers to recover the course and year. The internal mapping translates the resulting search into access to stored records. A query optimizer chooses a plan, the storage manager reads pages, and the user receives rows in the external format.

The same three schemas can serve a client connecting directly to a database server or a browser calling an application service that talks to the server. These are two-tier and three-tier deployments. Sharing also requires concurrency control and recovery. For one small immutable file, those facilities can cost more than they save.

> [!question]- Does adding a web service add a fourth schema level?
> No. It changes where the application runs.

*Reading — F §2.2–2.5 · C §1.2*

> [!success] Main conclusion
> A transcript joins an attempt to an offering. Preserving that link lets corrections and retakes mean different things.

## University lab

**Can one course appear twice on a transcript?**

*Adapted from University Management Schema, pp. 3–4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Section(section_id INTEGER PRIMARY KEY, course_id TEXT, school_year INT);
CREATE TABLE GradeReport(student_id TEXT, section_id INT, grade_100 INT);
INSERT INTO Section VALUES (11,'DB',2022),(22,'DB',2023);
INSERT INTO GradeReport VALUES ('S1',11,80),('S1',22,90);
SELECT s.course_id, s.school_year, g.grade_100
FROM GradeReport g JOIN Section s ON g.section_id=s.section_id
WHERE g.student_id='S1' ORDER BY s.school_year;
```

| course_id | school_year | grade_100 |
| --- | --- | --- |
| DB | 2022 | 80 |
| DB | 2023 | 90 |

The section key preserves both attempts. Hiding the year would make them harder to interpret.

## Common misconceptions

A catalog entry describes a course. It cannot identify which attempt earned a grade.

> [!question]- Would an index let us recover the year if we had stored only S1, DB and 80?
> No. Two histories with different years produce exactly that record. An access path cannot reconstruct a distinction absent from the logical data.

## Summary

| Question | Reasoning |
| --- | --- |
| Does a third attempt require a new course? | No. Link S1 to the new section of DB. |
| Does a grade between 0 and 100 prove enrollment? | It checks a value. Enrollment needs a matching student and section pair. |
| Does adding a web service add a fourth schema level? | No. It changes where the application runs. |

## Key terms

| Term | Meaning |
| --- | --- |
| DBMS | Software coordinating shared data access |
| Catalog | Metadata describing stored structures |
| Data independence | Keeping higher interfaces stable during lower-level changes |

## Review questions

1. Explain the term *DBMS*.
2. Explain the term *Catalog*.
3. Explain the term *Data independence*.
4. Does a third attempt require a new course?
5. Does a grade between 0 and 100 prove enrollment?
6. Does adding a web service add a fourth schema level?
7. Would an index let us recover the year if we had stored only S1, DB and 80?
8. What changes when S1’s mark is corrected?
9. Can one course appear twice on a transcript?
10. Could a transcript omit section IDs and still show two attempts?

> [!question]- Worked answers
> 1. Software coordinating shared data access
> 2. Metadata describing stored structures
> 3. Keeping higher interfaces stable during lower-level changes
> 4. No. Link S1 to the new section of DB.
> 5. It checks a value. Enrollment needs a matching student and section pair.
> 6. No. It changes where the application runs.
> 7. No. Two histories with different years produce exactly that record. An access path cannot reconstruct a distinction absent from the logical data.
> 8. The state changes. The definition of GRADE_REPORT stays the same.
> 9. Yes. The two offerings of DB have different section IDs. The section key preserves both attempts. Hiding the year would make them harder to interpret.
> 10. Yes if its mapping retains both rows and displays distinguishing information such as the year and term.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Overview of Database Systems — local lecture, S3–24, S26–38, S40–59.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §1.1–1.8, 2.1–2.5.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §1.
- [SQLite — lang_corefunc](https://www.sqlite.org/lang_corefunc.html)

[[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/entity-relationship-modeling|Next · Lecture 2 — Entity–relationship modeling]]
