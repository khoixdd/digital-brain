---
title: "Lecture 12 — Lossless decomposition and normal forms"
note_id: database-systems-normalization
lang: en
type: article
description: "Can we split EMP_PROJ and still recover every assignment?"
subject: database-systems
order: 12
tags: ["database-systems", "lecture", "normalization"]
sources:
  - "Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–15, S61–79, S80–105, S107–118."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §14.3–14.6, 15.2–15.3."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §3.3–3.6."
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

## Can we split EMP_PROJ and still recover every assignment?

If P1 has ten workers, its name occurs ten times in EMP_PROJ. A rename that touches nine rows leaves two names for one identifier. Deleting the last assignment can also erase the only record of the project. The cause is Pno → Pname, a dependency on only part of the assignment key.

**Prerequisites** — [[Library/database-systems/functional-dependencies|Lecture 11 — Functional dependencies, closure and keys]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Functional Dependency and Normal Forms. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §14.1, §14.3–14.5, §15.2 · C §3.3–3.5*

**Reading path**

1. When does decomposition preserve every fact? (S3–15, S61–79)
2. How far should we normalize? (S80–105)
3. When is a Cartesian product actually intended? (S107–118)

## 1. When does decomposition preserve every fact?

Separate PROJECT(Pno,Pname) from the remaining attributes. Any two original rows that agree on Pno must have the same Pname. Joining a remaining row to PROJECT can therefore restore only its original name. This explains the binary lossless join test. The intersection must determine all attributes of at least one side under the functional dependencies.

Apply the same argument to EMPLOYEE(Essn,Ename). WORKS_ON(Essn,Pno,Hours) remains. Each original dependency can be checked in one table. By contrast, joining employee and project assignments using Ename alone would give two employees named An each other’s projects. Retaining every original column does not by itself prevent spurious tuples.

Assume set semantics, no null markers and only the stated functional dependencies. Let $R=U\cup V$ and $I=U\cap V$. The required equality is $r=\pi_U(r)\bowtie\pi_V(r)$ for every legal state r. One inclusion is automatic. Project any original row onto the two pieces. Those projections agree on I because they came from the same row. They will join back. Only the reverse inclusion needs work.

Take any output assembled from the U part of row p and the V part of row q. The join condition tells us p and q agree on I. If $I\to U$ holds, they also agree on all of U. The assembled row is therefore q itself. If $I\to V$ holds, the assembled row is p. Either dependency prevents fabricated combinations.

Conversely, if neither dependency holds, build two rows agreeing exactly on $I^+$ and differing elsewhere, assuming sufficiently large domains. They satisfy the given dependencies because closure already includes everything forced by the shared values. Each piece has at least one differing attribute. Joining opposite halves creates a new tuple. This proves necessity for a binary split under FDs.

### Run the chase with three projections

Use the preceding lesson’s assignment schema. B identifies an employee, T a project, D the employee’s department, Z its office and S the hours. Assume $B\to D,D\to Z,BT\to S$. We propose BD, DZ and BTS. To prove the join is lossless, choose any tuple produced by the join and try to force its presence in the original relation.

Consider a hypothetical joined row with target values $a_B,a_T,a_D,a_Z,a_S$. Each projection supplies one witness from the original relation. Put the known target symbols in that witness's columns and use a different unknown b in every other cell. A repeated subscript on a means the value must agree. Different b symbols are initially unconstrained.

| Witness | B | T | D | Z | S |
| --- | --- | --- | --- | --- | --- |
| BD | $a_B$ | $b_1$ | $a_D$ | $b_2$ | $b_3$ |
| DZ | $b_4$ | $b_5$ | $a_D$ | $a_Z$ | $b_6$ |
| BTS | $a_B$ | $a_T$ | $b_7$ | $b_8$ | $a_S$ |

BD and BTS share $a_B$. Apply $B\to D$ to replace $b_7$ by $a_D$. Now all three rows share $a_D$, so $D\to Z$ replaces $b_2$ and $b_8$ by $a_Z$. The BTS witness is the complete target row. Since this witness came from the original relation, the join cannot have invented our arbitrary target. The table represents possible equalities rather than a test of just one sample database.

> [!question]- Why does the BTS row get the correct office?
> B forces D from BD, then D forces Z from DZ. The order of these equalities matters.

*Reading — F §14.5, §15.2 · C §3.3–3.4*

## 2. How far should we normalize?

1NF requires atomic values for the chosen domains. Recording each assignment separately makes its hours independently addressable. A prime attribute belongs to at least one candidate key. In 2NF no non-prime attribute depends on a proper subset of a candidate key. In 3NF each nontrivial dependency with a single right-hand attribute must have a superkey determinant or a prime right side. BCNF removes the second option.

| Schema | Candidate keys | Decisive observation | Highest through BCNF |
| --- | --- | --- | --- |
| BTDZS | BT | $B\to D$, $B\subsetneq BT$ | 1NF |
| BDZ | B | $D\to Z$, $D^+=DZ$ | 2NF |
| BD / DZ / BTS | B / D / BT | Each nontrivial determinant is a superkey | BCNF |
| ABC | AB, AC | $C\to B$, $C^+=BC$ | 3NF |

The ABC row uses the separate rule set $AB\to C,C\to B$. A occurs on no right side and is necessary. Adding either B or C gives every attribute. Thus all three attributes are prime, although C alone is not a key. The prime-right-side exception in 3NF is exactly what allows this schema. It is a deliberate trade-off when enforcing rules locally is important.

Split ABC into CB and AC. The intersection C determines CB. However, CB = {(c1,b),(c2,b)} and AC = {(a,c1),(a,c2)} each satisfy the projected constraints. Their join yields two C values for the same AB. This lossless split fails to preserve $AB\to C$. A global test would be needed to reject this pair of local states.

For a BCNF violation $X\to Y$ with Y disjoint from X, form $X\cup Y$ and $R-Y$. Their intersection X determines the first piece. Reapply the test to each piece using **projected** dependencies, including implications. For example B → Z still holds on BZ even when the intermediate attribute D is gone. Testing only rules written entirely inside the smaller schema can miss it.

For 3NF synthesis begin with a minimal cover. Group rules by determinant and create one relation per group. Remove contained relations. If none contains a candidate key, add a key relation. For PQRS with $P\to Q$ and $R\to S$, the first pass gives PQ and RS. They share no attributes and would reconstruct a Cartesian product. The key PR records which independent facts go together. Joining PR to PQ on P and then RS on R recovers exactly those associations.

> [!question]- Why does BDZ fail 3NF?
> D determines Z but cannot determine B, and Z is outside the only candidate key B.

*Reading — F §14.3–14.5, §15.2–15.3 · C §3.3–3.5*

## 3. When is a Cartesian product actually intended?

Suppose an employee speaks English and Vietnamese and has skills SQL and Java. If languages and skills are independent facts, recording them together requires all four combinations. In a multivalued dependency $E\twoheadrightarrow L$, fixing the employee lets us exchange language values between rows while keeping the remaining attributes. The two crossed rows must also exist.

4NF requires every nontrivial multivalued dependency to have a superkey determinant. Here E cannot determine one language and one skill, so separate (employee,language) and (employee,skill). If each tuple instead means the employee is certified to teach a particular skill in a particular language, the exchange rule may be false. Joining the projections would invent certifications.

> [!question]- Do four combinations in a sample prove independence?
> No. The rule must hold in every legal state.

*Reading — F §14.6 · C §3.6*

> [!success] Main conclusion
> Separate names from hours using their determinants. Check reconstruction and local enforcement independently.

## University lab

**Can we recover grades if we split by student alone?**

*Adapted from University Management Schema, pp. 3–4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE R(student_id TEXT,section_id INT,grade_100 INT);
INSERT INTO R VALUES ('S1',11,80),('S1',22,90);
SELECT a.student_id,a.section_id,b.grade_100
FROM (SELECT DISTINCT student_id,section_id FROM R) a
JOIN (SELECT DISTINCT student_id,grade_100 FROM R) b ON a.student_id=b.student_id
EXCEPT SELECT * FROM R ORDER BY 2;
```

| student_id | section_id | grade_100 |
| --- | --- | --- |
| S1 | 11 | 90 |
| S1 | 22 | 80 |

The output contains only invented combinations. Keep the pair (student_id,section_id) with the grade to retain the association.

## Common misconceptions

A lossless decomposition can require a join to detect a violated dependency.

> [!question]- Which normal form explains this split?
> Assume atomic values and only the dependencies stated above. The original relation is in 1NF. It violates 2NF because a non-prime attribute depends on a proper subset of a candidate key. In the three resulting schemas every determinant of a nontrivial dependency is a superkey, so each meets BCNF under these assumptions.

## Summary

| Question | Reasoning |
| --- | --- |
| Why does the BTS row get the correct office? | B forces D from BD, then D forces Z from DZ. The order of these equalities matters. |
| Why does BDZ fail 3NF? | D determines Z but cannot determine B, and Z is outside the only candidate key B. |
| Do four combinations in a sample prove independence? | No. The rule must hold in every legal state. |

## Key terms

| Term | Meaning |
| --- | --- |
| Lossless join | Exact reconstruction by joining projections |
| Dependency preservation | Local rules together imply all original dependencies |
| Multivalued dependency | Independent variation of one attribute set given another |

## Review questions

1. Explain the term *Lossless join*.
2. Explain the term *Dependency preservation*.
3. Explain the term *Multivalued dependency*.
4. Why does the BTS row get the correct office?
5. Why does BDZ fail 3NF?
6. Do four combinations in a sample prove independence?
7. Which normal form explains this split?
8. Which dependency is lost locally when ABC becomes AC and CB?
9. Can we recover grades if we split by student alone?
10. Why does 3NF synthesis add PR for P → Q and R → S?

> [!question]- Worked answers
> 1. Exact reconstruction by joining projections
> 2. Local rules together imply all original dependencies
> 3. Independent variation of one attribute set given another
> 4. B forces D from BD, then D forces Z from DZ. The order of these equalities matters.
> 5. D determines Z but cannot determine B, and Z is outside the only candidate key B.
> 6. No. The rule must hold in every legal state.
> 7. Assume atomic values and only the dependencies stated above. The original relation is in 1NF. It violates 2NF because a non-prime attribute depends on a proper subset of a candidate key. In the three resulting schemas every determinant of a nontrivial dependency is a superkey, so each meets BCNF under these assumptions.
> 8. AB → C. The two component tables cannot exclude different C values for one AB using only their projected dependencies.
> 9. No. The spurious pairs are (11,90) and (22,80). The output contains only invented combinations. Keep the pair (student_id,section_id) with the grade to retain the association.
> 10. PQ and RS do not record which P was associated with which R. PR preserves the original combinations.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–15, S61–79, S80–105, S107–118.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §14.3–14.6, 15.2–15.3.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §3.3–3.6.

[[Library/database-systems/functional-dependencies|Previous · Lecture 11 — Functional dependencies, closure and keys]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/transactions-and-schedules|Next · Lecture 13 — Transactions and serializability]]
