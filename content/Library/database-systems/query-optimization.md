---
title: "Lecture 17 — Query optimization and join costs"
note_id: database-systems-query-optimization
lang: en
type: article
description: "Which input belongs on the outside of a join?"
subject: database-systems
order: 17
tags: ["database-systems", "lecture", "query-optimization"]
sources:
  - "Le Thi Nhan, Query Optimization (S2 credits Stanford CS145) — local lecture, S3–17, S18–27, S28–37, S38–45."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §18.2–18.4, 19.1–19.5."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §15.1–15.6, 16.2–16.6."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Indexing pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## Which input belongs on the outside of a join?

To report employee names and department names we join EMPLOYEE.Dno to DEPARTMENT.Dnumber. Swapping the inputs preserves the matching pairs. A block nested-loop join, however, keeps a chunk of the outer file and scans the entire inner file once per chunk. Swapping the files changes the number of scans.

**Prerequisites** — [[Library/database-systems/joins|Lecture 6 — Joins and row multiplicity]] · [[Library/database-systems/indexing|Lecture 16 — Storage, hashing and B+ trees]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Query Optimization (S2 credits Stanford CS145). S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §18.4, §19.1–19.3 · C §15.3, §16.2*

**Reading path**

1. How many tuples will reach the next operator? (S3–17)
2. How does a buffer change the preferred join order? (S18–27)
3. What is the cost of a sort-merge join? (S28–37)
4. When does a two-pass hash join fit? (S38–45)

## 1. How many tuples will reach the next operator?

A query optimizer must reason about intermediate results that do not exist yet. Write $T(R)$ for the number of rows of R, $B(R)$ for its pages and $V(R,k)$ for the number of distinct non-null values of k. Under a uniform distribution with no nulls and an existing constant c, an equality selection is estimated at $T(R)/V(R,k)$ rows. That is an average group size. A particular c may belong to an unusually large group.

For an equality join suppose the smaller distinct-value set is contained in the larger. There are $\min(V_R,V_S)$ shared keys, where $V_R=V(R,k)$ and similarly for S. Multiply the average group sizes for each shared key and sum. This gives $\widehat{T}=T(R)T(S)/\max(V_R,V_S)$. If the key sets are disjoint the actual result is empty, even if both distinct counts are large. A mandatory foreign key into an unfiltered unique parent gives a stronger result, exactly one match per child.

If 1,000 employees work in 10 departments, a uniform estimate assigns 100 to Research. Suppose 600 actually work there. Filtering before a join still preserves the answer when the predicate uses only EMPLOYEE attributes in an inner join, but reserving memory for 100 rows can now cause a spill. A histogram can reveal the large group hidden by the distinct count.

A cost-based search can keep the cheapest known plan for each subset of joined relations and extend it with another input. It may also retain a more expensive partial plan with useful ordering. A slightly costlier sorted intermediate could save a full sort for the parent merge join. A locally cheapest operator is therefore insufficient to characterize a whole plan.

> [!question]- Is a selection retaining 600 of 1,000 highly selective?
> Its selectivity fraction is 0.6. It discards only 40 percent of the input.

*Reading — F §19.1–19.3 · C §16.2–16.6*

## 2. How does a buffer change the preferred join order?

Let M be the total number of available page frames including the output buffer. With $M>2$ we can pin $M-2$ outer pages. For each block of outer pages the algorithm reads every inner page once and compares its tuples with the resident block. Every possible pair is examined in exactly one block. Even if only one outer page remains for the last block, a complete inner scan is still necessary without another access path.

$C(R,S)=B(R)+\left\lceil B(R)/(M-2)\right\rceil B(S)$

Some presentations charge the output buffer separately. Their memory variable counts one fewer frame, leaving one reserved input frame and the rest for the outer block. Compare the number of outer frames across conventions before substituting numbers.

Suppose EMPLOYEE occupies 100 pages and DEPARTMENT 12. Of 12 buffers reserve one for inner input and one for output, leaving 10 for the outer chunk. Ignore result writes and assume no page reuse between scans. With employees outside, 10 chunks cost 100 + 10 × 12 = 220 reads. With departments outside, two chunks cost 12 + 2 × 100 = 212.

Now increase the outer capacity to 11 pages. Both chunk counts stay the same. At 12 pages the entire department file fits, reducing that plan to 12 + 100 = 112 reads. This jump comes from eliminating one complete scan. It is why a cost estimate must round up the chunk count before multiplying.

Now use R with 40 pages and S with 100, still with 12 buffers. Increase R by just one page and recompute both choices. Read each pair of rows as two ways to produce exactly the same join.

| Outer pages | Inner pages | Outer blocks | Transfers |
| --- | --- | --- | --- |
| 40 | 100 | 4 | 440 |
| 100 | 40 | 10 | 500 |
| 41 | 100 | 5 | 541 |
| 100 | 41 | 10 | 510 |

The smaller relation as outer is a useful heuristic, but at 41 pages its fifth block holds only one page. The extra scan makes the other orientation cheaper. At 13 buffers, the original orientation again needs only four blocks because $\lceil41/11\rceil=4$, for 441 transfers. The marginal value of one buffer depends on which side of the threshold the plan starts.

> [!question]- Why does 41 cost 101 more than 40 when R is outer?
> One extra outer page and one additional 100-page inner scan.

*Reading — F §18.4, §19.5 · C §15.3, §15.6*

## 3. What is the cost of a sort-merge join?

For a file of B pages, read up to M pages, sort in memory and write each sorted run. There are $r_0=\lceil B/M\rceil$ initial runs. With one output frame the merge fan-in is $M-1$, so $r_{i+1}=\lceil r_i/(M-1)\rceil$. Stop at one run. Each full materialized pass reads B pages and writes B. Count the initial run generation separately from the merge passes.

Return to 40 and 100 pages. With 12 frames the initial runs number 4 and 9. Both fit within an 11-way merge, sorting each file separately. Scan the two sorted files, advancing the smaller key until keys agree. At equal keys generate the product of both groups. Assume matching groups fit and exclude result writes.

| Phase | R | S | Transfers |
| --- | --- | --- | --- |
| Run generation | 80 | 200 | 280 |
| One merge pass | 80 | 200 | 280 |
| Join sorted files | 40 | 100 | 140 |
| Total | 200 | 500 | 700 |

Pipelining a final merge to its consumer avoids writing and rereading that intermediate only if the combined operator can hold the needed inputs. For duplicate keys, a merge join must also remember or revisit a group to emit every matching pair. Ignoring either buffer demand makes an apparently cheap plan infeasible.

> [!question]- If both inputs already arrive sorted, what remains?
> The final 140 page reads under the same assumptions.

*Reading — F §18.2, §18.4 · C §15.4*

## 4. When does a two-pass hash join fit?

For a one-pass hash join the smaller input and its hash table must fit alongside the probe input and output buffers. If they do not fit, first partition both relations on the same key. The partition phase with 12 frames can use one input frame and up to 11 output frames. During the subsequent join reserve a probe frame and an output frame, leaving ten frames for a build partition and its hash table.

Equal keys map to the same partition number on both sides. Partitioning reads and writes each input once. Building a hash table on one partition and probing it with the matching partition reads both again. Under ideal packing the total is $3(B(R)+B(S))$, giving 420 transfers at 40 and 100 pages.

For 40 pages split into 11 partitions the mean size is about 3.64 pages before overhead. This makes a two-pass join plausible. A partition of 12 pages still fails the ten-frame test, regardless of the mean. Partitioning that pair again incurs another read and write of the spilled inputs. Splitting a single very frequent key can require separate handling because equal keys must still meet.

```python
from math import ceil
def blocked(outer, inner, buffers):
    assert buffers > 2
    return outer + ceil(outer / (buffers - 2)) * inner

for r, s in [(40, 100), (41, 100)]:
    print(r, s, blocked(r, s, 12), blocked(s, r, 12), 3 * (r + s))
print("initial runs", ceil(40 / 12), ceil(100 / 12))
print("sort and merge", 5 * (40 + 100))

# 40 100 440 500 420
# 41 100 541 510 423
# initial runs 4 9
# sort and merge 700
```

> [!question]- Can rehashing alone split thousands of identical join keys?
> No. A deterministic hash on that key still routes them together.

*Reading — F §18.4, §19.5 · C §15.2, §15.5*

> [!success] Main conclusion
> For 100 and 12 pages, increasing the outer capacity to 12 allows the entire smaller file to stay resident and saves one complete scan.

## University lab

**What would make a department lookup covering?**

*Adapted from University Management Schema, pp. 3–4 · Indexing pp. 2–3. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Student_IndexDemo(student_name TEXT,department_id TEXT,class TEXT);
INSERT INTO Student_IndexDemo VALUES ('An','CS','C1'),('Binh','MA','C2');
CREATE INDEX ix_cover ON Student_IndexDemo(department_id,student_name,class);
SELECT student_name,class FROM Student_IndexDemo WHERE department_id='CS';
```

| student_name | class |
| --- | --- |
| An | C1 |

The index supplies the filter and both output columns. Try EXPLAIN QUERY PLAN before SELECT. SQLite uses extra key columns here. The SQL Server lab uses INCLUDE for non-key payload. Coverage alone does not guarantee the optimizer will use the index.

## Common misconceptions

A small average hash partition does not guarantee that the largest partition fits.

> [!question]- Can the larger outer file ever win?
> Change the department file to 11 pages and keep the outer capacity at 10. Employees outside now cost 100 + 10 × 11 = 210 reads. Departments outside cost 11 + 2 × 100 = 211. The extra outer chunk has only one page but still forces a full inner scan.

## Summary

| Question | Reasoning |
| --- | --- |
| Is a selection retaining 600 of 1,000 highly selective? | Its selectivity fraction is 0.6. It discards only 40 percent of the input. |
| Why does 41 cost 101 more than 40 when R is outer? | One extra outer page and one additional 100-page inner scan. |
| If both inputs already arrive sorted, what remains? | The final 140 page reads under the same assumptions. |
| Can rehashing alone split thousands of identical join keys? | No. A deterministic hash on that key still routes them together. |

## Key terms

| Term | Meaning |
| --- | --- |
| Selectivity | Fraction of input rows passing a filter |
| Block nested loop | Rescan the inner input for each outer block |
| Sort-merge join | Match equal groups in ordered inputs |
| Hash join | Build a hash table and probe matching keys |

## Review questions

1. Explain the term *Selectivity*.
2. Explain the term *Block nested loop*.
3. Explain the term *Sort-merge join*.
4. Is a selection retaining 600 of 1,000 highly selective?
5. Why does 41 cost 101 more than 40 when R is outer?
6. If both inputs already arrive sorted, what remains?
7. Can the larger outer file ever win?
8. At 41 and 100 pages with 12 buffers, which outer input wins?
9. What would make a department lookup covering?
10. How many pairs from matching groups of three and four rows?

> [!question]- Worked answers
> 1. Fraction of input rows passing a filter
> 2. Rescan the inner input for each outer block
> 3. Match equal groups in ordered inputs
> 4. Its selectivity fraction is 0.6. It discards only 40 percent of the input.
> 5. One extra outer page and one additional 100-page inner scan.
> 6. The final 140 page reads under the same assumptions.
> 7. Change the department file to 11 pages and keep the outer capacity at 10. Employees outside now cost 100 + 10 × 11 = 210 reads. Departments outside cost 11 + 2 × 100 = 211. The extra outer chunk has only one page but still forces a full inner scan.
> 8. The 100-page input costs 510 transfers versus 541 for 41 pages outside.
> 9. All fields required by the query must be available from the index. The index supplies the filter and both output columns. Try EXPLAIN QUERY PLAN before SELECT. SQLite uses extra key columns here. The SQL Server lab uses INCLUDE for non-key payload. Coverage alone does not guarantee the optimizer will use the index.
> 10. Twelve. A merge join must retain or revisit a matching group to enumerate them.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Indexing pp. 2–3.
- Le Thi Nhan, Query Optimization (S2 credits Stanford CS145) — local lecture, S3–17, S18–27, S28–37, S38–45.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §18.2–18.4, 19.1–19.5.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §15.1–15.6, 16.2–16.6.
- [SQLite — queryplanner](https://www.sqlite.org/queryplanner.html)

[[Library/database-systems/indexing|Previous · Lecture 16 — Storage, hashing and B+ trees]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/alternative-data-models|Next · Lecture 18 — Objects, XML and NoSQL]]
