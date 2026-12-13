---
title: "Lecture 11 — Functional dependencies, closure and keys"
note_id: database-systems-functional-dependencies
lang: en
type: article
description: "What can an assignment tell us about a project?"
subject: database-systems
order: 11
tags: ["database-systems", "lecture", "functional-dependencies"]
sources:
  - "Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–26, S27–40, S41–59."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §14.1–14.2, 15.1."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §3.1–3.2."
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

## What can an assignment tell us about a project?

In EMP_PROJ(Essn,Pno,Hours,Ename,Pname), assume one employee name per employee, one project name per project and one hours total per assignment. A functional dependency X → Y asserts that every pair of tuples agreeing on X agrees on Y in every legal state. Read it as a test involving two rows.

**Prerequisites** — [[Library/database-systems/relational-design|Lecture 3 — From ER diagrams to relations]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Functional Dependency and Normal Forms. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §14.1–14.2, §15.1 · C §3.1–3.2*

**Reading path**

1. How do two rows test a dependency? (S3–26)
2. Why does attribute closure decide implication? (S27–40)
3. What makes a cover minimal? (S41–59)

## 1. How do two rows test a dependency?

| Essn | Pno | Hours | Ename | Pname |
| --- | --- | --- | --- | --- |
| E1 | P1 | 12 | An | Atlas |
| E1 | P2 | 8 | An | Orion |
| E2 | P1 | 5 | An | Atlas |

The first two rows disprove Essn → Hours. The first and last disprove Ename → Essn. No row contradicts Pno → Pname, but the rule comes from the project numbering policy. A sample alone cannot establish it.

Write $X\to Y$ when $u[X]=v[X]\Rightarrow u[Y]=v[Y]$ for all pairs of rows in every legal state. This does not require an arithmetic formula. A numbering policy suffices. Changing the time scope can change the rule. If a project may be renamed and we store historical names, its identifier alone may cease to determine the name across years.

Armstrong’s axioms justify inference. Reflexivity gives $X\to Y$ for $Y\subseteq X$. Augmentation adds the same attributes to both sides because agreement on a larger set includes agreement on X. Transitivity chains $X\to Y$ with $Y\to Z$. For example, a project determines its controlling department, which determines its current manager.

> [!question]- Can two projects have the same name under Pno → Pname?
> Yes. This rule compares rows only when their project numbers agree.

*Reading — F §14.1–14.2, §15.1 · C §3.1*

## 2. Why does attribute closure decide implication?

Compute the closure of {Essn,Pno} by adding Ename from Essn, Pname from Pno and Hours from the pair. We now have all five attributes. Removing either starting attribute loses the ability to infer Hours under the given dependencies. Thus the pair is a minimal superkey.

Let B denote an employee ID, T a project ID, D the employee’s department, Z its office and S the assigned hours. Assume $F=\{B\to D,D\to Z,BT\to S\}$. The closure $X^+$ includes exactly the attributes forced by X. Start with X and add a right side whenever the entire left side is present.

| Round | Known | New |
| --- | --- | --- |
| 0 | BT | D, S |
| 1 | BTDS | Z |
| 2 | BTDSZ | ∅ |

**Soundness.** Take two arbitrary rows agreeing on X. They agree on the initial set by definition. Whenever we add a right side, the rows already agree on its determinant, so the dependency forces agreement on the new attributes. Induction shows that nothing unjustified is added. Each productive round adds at least one attribute, so a finite schema guarantees termination.

**Completeness.** Let K be the final set. Imagine two rows equal exactly on K and different on every other attribute, using domains with enough values in this FD-only model. Any rule whose left side lies in K has its right side in K because the loop stopped. For the other rules, these rows disagree on at least one determinant attribute and cannot violate the implication. Thus the two rows satisfy F yet refute $X\to A$ for every A outside K. No implied attribute was missed.

Each pass adds attributes until the set stops changing. Once a key has been found, every larger set containing it can be skipped because it cannot be minimal. Compare the two single-attribute closures with the result for BT.

```python
from itertools import combinations

attrs = "BTDZS"
rules = [("D", "Z"), ("BT", "S"), ("B", "D")]

def closure(start):
    known = set(start)
    while True:
        before = known.copy()
        for lhs, rhs in rules:
            if set(lhs) <= known:
                known.update(rhs)
        if known == before:
            return known

keys = []
for size in range(len(attrs) + 1):
    for subset in combinations(attrs, size):
        if any(key <= set(subset) for key in keys):
            continue
        if closure(subset) == set(attrs):
            keys.append(set(subset))
for seed in ["B", "T", "BT"]:
    print(seed, "".join(sorted(closure(seed))))
print(["".join(sorted(k)) for k in keys])

# B BDZ
# T T
# BT BDSTZ
# ['BT']
```

> [!question]- Why must every key include B and T here?
> Neither occurs on any right side, so a missing one cannot be derived.

*Reading — F §15.1 · C §3.2*

## 3. What makes a cover minimal?

A cover is another FD set with exactly the same implications. First split every right side into single attributes. For example, $BT\to SZ$ becomes $BT\to S$ and $BT\to Z$. Add $BZ\to D$ to the resulting rules together with $B\to D$ and $D\to Z$.

To test Z on the left of $BZ\to D$, compute the closure of B under the current rules. It contains D, so Z is extraneous. Remove the duplicate rule. To test the whole rule $BT\to Z$, temporarily discard that rule before computing closure. B still gives D and then Z. Keeping the rule during this test would let it prove itself. The remaining three rules are F above.

Minimal means no proper subset of the proposed key is a superkey. It does not mean shortest among all candidate keys. On ABC with $A\to BC$ and $BC\to A$, both A and BC are candidate keys. B alone and C alone cannot grow. Stopping at the first successful key size would lose BC and later misclassify prime attributes.

> [!question]- Can we remove T from BT → S?
> No. B alone reaches D and Z but never S.

*Reading — F §15.1 · C §3.2, §3.5*

> [!success] Main conclusion
> Employee and project together determine the assignment. Neither alone determines its hours.

## University lab

**Does a student ID determine grade_100?**

*Adapted from University Management Schema, pp. 3–4. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE GradeReport(student_id TEXT,section_id INT,grade_100 INT);
INSERT INTO GradeReport VALUES ('S1',11,80),('S1',22,90),('S2',11,75);
SELECT student_id FROM GradeReport GROUP BY student_id
HAVING COUNT(DISTINCT grade_100)>1;
```

| student_id |
| --- |
| S1 |

S1 disproves the dependency. An empty result would only mean that no counterexample with two different known grades was found.

## Common misconceptions

A sample can refute a dependency. A sample without violations does not prove a rule for all future states.

> [!question]- Can we infer a dependency in the reverse direction?
> No. From Essn → Ename, every occurrence of E1 must carry the same name. To infer the reverse, each name would have to identify a single employee. The two employees named An already disprove that assumption.

## Summary

| Question | Reasoning |
| --- | --- |
| Can two projects have the same name under Pno → Pname? | Yes. This rule compares rows only when their project numbers agree. |
| Why must every key include B and T here? | Neither occurs on any right side, so a missing one cannot be derived. |
| Can we remove T from BT → S? | No. B alone reaches D and Z but never S. |

## Key terms

| Term | Meaning |
| --- | --- |
| Functional dependency | Agreement on X forces agreement on Y |
| Attribute closure | All attributes derivable from a seed |
| Minimal cover | Equivalent FD set without redundant parts |

## Review questions

1. Explain the term *Functional dependency*.
2. Explain the term *Attribute closure*.
3. Explain the term *Minimal cover*.
4. Can two projects have the same name under Pno → Pname?
5. Why must every key include B and T here?
6. Can we remove T from BT → S?
7. Can we infer a dependency in the reverse direction?
8. Which attributes follow from B alone?
9. Does a student ID determine grade_100?
10. Under P → Q and Q → P on PQR, which keys are minimal?

> [!question]- Worked answers
> 1. Agreement on X forces agreement on Y
> 2. All attributes derivable from a seed
> 3. Equivalent FD set without redundant parts
> 4. Yes. This rule compares rows only when their project numbers agree.
> 5. Neither occurs on any right side, so a missing one cannot be derived.
> 6. No. B alone reaches D and Z but never S.
> 7. No. From Essn → Ename, every occurrence of E1 must carry the same name. To infer the reverse, each name would have to identify a single employee. The two employees named An already disprove that assumption.
> 8. B, D and Z. T cannot be introduced, so S remains unavailable.
> 9. No. S1 disproves the dependency. An empty result would only mean that no counterexample with two different known grades was found.
> 10. PR and QR. R must be present and either P or Q supplies the other.

## References

- Local University lab materials — University Management Schema, pp. 3–4.
- Le Thi Nhan, Functional Dependency and Normal Forms — local lecture, S3–26, S27–40, S41–59.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §14.1–14.2, 15.1.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §3.1–3.2.

[[Library/database-systems/integrity-constraints|Previous · Lecture 10 — Integrity constraints and triggers]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/normalization|Next · Lecture 12 — Lossless decomposition and normal forms]]
