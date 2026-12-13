---
title: "Lecture 16 — Storage, hashing and B+ trees"
note_id: database-systems-indexing
lang: en
type: article
description: "Why index a file that is already sorted?"
subject: database-systems
order: 16
tags: ["database-systems", "lecture", "indexing"]
sources:
  - "Le Thi Nhan, Indexing (S2 credits Stanford CS145) — local lecture, S3–8, S9–13, S14–22."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §16.3–16.8, 17.1–17.4."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §13.5, 14.1–14.3."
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

## Why index a file that is already sorted?

Suppose 10,000 EMPLOYEE records are ordered by Ssn. Each record occupies 100 bytes and each page has 1,000 usable bytes. With fixed unspanned records a page holds 10 records. The file occupies 1,000 full pages. Binary search may need 10 page reads to locate one employee on a cold cache.

**Prerequisites** — [[Library/database-systems/relational-design|Lecture 3 — From ER diagrams to relations]] · [[Library/database-systems/selection-projection-calculus|Lecture 5 — Selection, projection and calculus]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Indexing (S2 credits Stanford CS145). S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — F §16.4, §17.1–17.3 · C §14.1–14.3*

**Reading path**

1. How much work does a page lookup require? (S3–8)
2. How does hashing cope with overflow? (S9–13)
3. Why do B+ trees stay shallow? (S14–22)

## 1. How much work does a page lookup require?

Assume unspanned fixed-length records. Let P be usable bytes per page after headers, L the bytes per record including any per-record overhead and N the number of records. The blocking factor $b=\lfloor P/L\rfloor$ counts whole records that fit. A packed file needs $\lceil N/b\rceil$ pages. The first rounding is down because a partial record cannot use the remaining bytes. The second is up because even the last partial page must be stored.

Construct a sparse primary index with one entry per data page. Each entry contains the first key and a pointer. If an entry takes 10 bytes, 100 fit on a page. The first level occupies 10 pages. A second level with 10 entries fits on one page. A lookup reads the root, one lower index page and one data page.

If adjacent starting keys are 120 and 140, look for 137 on the page beginning at 120. The ordering justifies this inference. An index on department cannot rely on the same shortcut when departments are scattered across the file. It needs a way to reach every matching record, such as a list of pointers per value.

For an unordered heap with 250 pages, a failed lookup with no other information must examine all 250. For a unique key known to exist with a uniformly distributed page, a sequential search stopping at its first match examines $(1+250)/2=125.5$ pages on average. An ordered file can use binary search on its ordering key. This advantage has a write cost because a new record belongs at a particular position.

Keep the two file sizes separate. The 250-page heap illustrates a linear search. The opening 1,000-page ordered file can discard half the remaining pages at each comparison because their key ranges do not overlap.

> [!question]- What if a record grows from 100 to 101 bytes in the opening file?
> Only 9 fit per page. The file needs 1,112 pages because 1,111 pages hold 9,999 records.

*Reading — F §16.3–16.7, §17.1–17.2 · C §13.5, §14.1*

## 2. How does hashing cope with overflow?

A hash function maps a search key to a bucket address. For $h(k)=k\bmod 4$, keys 5, 9 and 13 all select bucket 1. With room for two entries the third needs additional space. No amount of sorting within bucket 1 reveals the location of key 6 without applying the function again.

A static table chooses a fixed number of buckets. A collision simply means two keys are routed to the same bucket. Overflow occurs only when their records no longer fit. For a failed search in a bucket with two overflow pages, the primary page and both overflow pages must be checked unless extra metadata rules them out. An average load below capacity does not exclude a long chain at a single popular bucket.

In extendible hashing a directory of global depth g uses g hash bits to select a pointer. A bucket of local depth d is distinguished by only d bits, so $2^{g-d}$ entries can share its pointer. Using low bits, let g=2 and let 00 and 10 share an even-key bucket of depth one. Splitting that bucket redistributes entries by the second bit. Only those two pointers need to separate. A split when d=g first requires doubling the directory to expose another bit. Identical hash values may still require special handling.

> [!question]- When does splitting require a larger directory?
> When local depth equals global depth and another hash bit is needed.

*Reading — F §16.8 · C §14.3*

## 3. Why do B+ trees stay shallow?

A B+ tree stores routing keys in internal nodes and data entries at equally deep leaves. At a separator use the child range containing the requested key. Suppose a leaf holds at most three entries and already contains 4, 7 and 12. Inserting 10 produces [4,7] and [10,12]. With right-child minimum separators we copy 10 up to the parent while retaining it in the leaf. An overflowing parent may split too. Only splitting the root increases height.

An internal node with f children needs f pointers and normally $f-1$ separators. With 4,000 usable bytes, 8-byte pointers and 12-byte separators, the condition is $8f+12(f-1)\le4000$. Therefore $20f\le4012$ and the largest integer f is 200. A leaf has a different layout. With a reserved 8-byte next-leaf pointer and 20 bytes per entry it holds $\lfloor3992/20\rfloor=199$ entries. These capacities belong to this layout only. The simplified simulation below uses a deliberately smaller fanout and ignores the leaf link cost.

If a cold root-to-leaf path has h pages and a range spans q consecutive leaves, the index costs $h+q-1$ reads because the descent already visited the first leaf. Add the data pages separately. With 80 matching records and 40 records per page, clustered records starting on a page boundary occupy just two pages. Eighty scattered references may require 80 distinct reads. A covering index can eliminate these data lookups when all required fields and visibility information are available.

A deletion that leaves a node below minimum occupancy may borrow an entry from a sibling and adjust the parent separator. If no sibling can lend, merge adjacent nodes and remove a pointer from the parent. The same problem can propagate upward. A root with only one remaining child can collapse into that child, reducing all paths by one level.

```python
from math import ceil

def levels(rows, leaf_capacity=200, fanout=10):
    counts = [ceil(rows / leaf_capacity)]
    while counts[-1] > 1:
        counts.append(ceil(counts[-1] / fanout))
    return counts

for n in (200, 201, 10000, 20000, 20001):
    print(n, levels(n))
print("range pages", len(levels(10000)) + 4 - 1)

# 200 [1]
# 201 [2, 1]
# 10000 [50, 5, 1]
# 20000 [100, 10, 1]
# 20001 [101, 11, 2, 1]
# range pages 6
```

> [!question]- Why do four leaves at height three cost six index reads?
> The three-page descent includes the first leaf. Only three more leaves remain.

*Reading — F §17.3–17.4 · C §14.2*

> [!success] Main conclusion
> The directory narrows a search to one data page by exploiting key order. A second ordering needs another access path.

## University lab

**How does the composite index order students?**

*Adapted from University Management Schema, pp. 3–4 · Indexing pp. 2–3. Run this reduced example in a fresh SQLite database. The original lab uses SQL Server.*

```sql
CREATE TABLE Student_IndexDemo(department_id TEXT,class TEXT);
INSERT INTO Student_IndexDemo VALUES ('MA','C1'),('CS','C2'),('CS','C1');
CREATE INDEX ix_dept_class ON Student_IndexDemo(department_id,class);
SELECT department_id,class FROM Student_IndexDemo ORDER BY department_id,class;
```

| department_id | class |
| --- | --- |
| CS | C1 |
| CS | C2 |
| MA | C1 |

The CS entries are consecutive. The two C1 entries are separated. ORDER BY guarantees the displayed order even if the engine chooses to scan and sort.

## Common misconceptions

Tree height counts index pages. Retrieving scattered data records can cost many additional reads.

> [!question]- Would hashing support the same range search?
> A hash function maps a key to a bucket. Adjacent keys may land in unrelated buckets, so locating the bucket for 120 gives no general stopping rule for 120 through 139. A B+ tree instead orders its leaf entries and links neighboring leaves.

## Summary

| Question | Reasoning |
| --- | --- |
| What if a record grows from 100 to 101 bytes in the opening file? | Only 9 fit per page. The file needs 1,112 pages because 1,111 pages hold 9,999 records. |
| When does splitting require a larger directory? | When local depth equals global depth and another hash bit is needed. |
| Why do four leaves at height three cost six index reads? | The three-page descent includes the first leaf. Only three more leaves remain. |

## Key terms

| Term | Meaning |
| --- | --- |
| Page | Unit transferred between storage and buffer |
| Hash bucket | Home location for keys sharing a hash address |
| Fanout | Number of children per internal node |

## Review questions

1. Explain the term *Page*.
2. Explain the term *Hash bucket*.
3. Explain the term *Fanout*.
4. What if a record grows from 100 to 101 bytes in the opening file?
5. When does splitting require a larger directory?
6. Why do four leaves at height three cost six index reads?
7. Would hashing support the same range search?
8. Where is 10 after the leaf split?
9. How does the composite index order students?
10. Why can an unordered heap defeat a sparse directory?

> [!question]- Worked answers
> 1. Unit transferred between storage and buffer
> 2. Home location for keys sharing a hash address
> 3. Number of children per internal node
> 4. Only 9 fit per page. The file needs 1,112 pages because 1,111 pages hold 9,999 records.
> 5. When local depth equals global depth and another hash bit is needed.
> 6. The three-page descent includes the first leaf. Only three more leaves remain.
> 7. A hash function maps a key to a bucket. Adjacent keys may land in unrelated buckets, so locating the bucket for 120 gives no general stopping rule for 120 through 139. A B+ tree instead orders its leaf entries and links neighboring leaves.
> 8. It remains in the right leaf and is copied up as its separator.
> 9. The ordering compares department first, then class. The CS entries are consecutive. The two C1 entries are separated. ORDER BY guarantees the displayed order even if the engine chooses to scan and sort.
> 10. The first key of a page does not bound other keys on it or on later pages.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Indexing pp. 2–3.
- Le Thi Nhan, Indexing (S2 credits Stanford CS145) — local lecture, S3–8, S9–13, S14–22.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §16.3–16.8, 17.1–17.4.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §13.5, 14.1–14.3.
- [SQLite — queryplanner](https://www.sqlite.org/queryplanner.html)

[[Library/database-systems/recovery|Previous · Lecture 15 — Logging and crash recovery]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/query-optimization|Next · Lecture 17 — Query optimization and join costs]]
