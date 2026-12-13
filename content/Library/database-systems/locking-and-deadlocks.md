---
title: "Lecture 14 — Locking and deadlocks"
note_id: database-systems-locking-and-deadlocks
lang: en
type: article
description: "Why can two-phase locking still deadlock?"
subject: database-systems
order: 14
tags: ["database-systems", "lecture", "locking-and-deadlocks"]
sources:
  - "Le Thi Nhan, Locking — local lecture, S3–45, S50–76, S77–89, S91–106."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §21.1, 21.5."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §18.3–18.7, 19.1–19.2."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 6–7."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## Why can two-phase locking still deadlock?

A shared lock S permits concurrent readers. An exclusive lock X excludes other readers and writers using the same locking protocol. Under two-phase locking (2PL) a transaction may acquire locks until it releases its first one. After that it may only release locks. This restriction gives us an ordering argument.

**Prerequisites** — [[Library/database-systems/transactions-and-schedules|Lecture 13 — Transactions and serializability]]

> [!info]- Sources and reading guide
> Le Thi Nhan, Locking. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — C §18.3, §19.2 · F §21.1*

**Reading path**

1. Why does two-phase locking imply a serial order? (S3–45)
2. How can one table contain many concurrent writers? (S50–76)
3. What does holding a write lock until commit protect? (S77–89)
4. How can deadlock be detected or prevented? (S91–106)

## 1. Why does two-phase locking imply a serial order?

A lock manager records the mode held by each owner and queues incompatible requests. A read requires shared access or stronger protection. A write requires exclusive access. Under two-phase locking (2PL) a transaction acquires the permissions it needs during a growing phase. Its first release or downgrade starts the shrinking phase. Further acquisition or upgrading is then forbidden. The transaction's **lock point** is its last successful acquisition or upgrade.

Call the instant a transaction obtains its last lock its lock point. If T1 releases a conflicting lock before T2 acquires it, T1’s lock point precedes that release and T2’s lock point is at or after acquisition. Every conflict edge points forward in lock-point order. A completed legal 2PL schedule therefore has no cycle in its precedence graph.

The proof needs a lock for each relevant conflict. If we protect only existing rows for CS students, another transaction may insert a new CS row. Repeating the same query may now reveal a phantom. Protect the predicate or its corresponding range of keys to include the possibility of new matches.

> [!question]- Can T1 release A and then request a new lock on B?
> No. Releasing A begins the shrinking phase.

*Reading — F §21.1 · C §18.3–18.5*

## 2. How can one table contain many concurrent writers?

A table lock is inexpensive to track but may block unrelated changes. Row locks allow disjoint updates yet require more bookkeeping. In a hierarchy, use IS to announce shared access below, IX for possible writes below, and SIX for a shared lock here plus IX below. Acquire the required intentions from the root down before locking an individual row.

An intention lock summarizes a plan to acquire locks below a node. It allows a request covering an entire table to detect possible conflicts without inspecting every row. Read the row as the mode already held and the column as another transaction's request **on the same node**. A plus means compatible. A minus means the request cannot yet be granted while that holder remains.

| Held / requested | IS | IX | S | SIX | X |
| --- | --- | --- | --- | --- | --- |
| IS | + | + | + | + | − |
| IX | + | + | − | − | − |
| S | + | − | + | − | − |
| SIX | + | − | − | − | − |
| X | − | − | − | − | − |

Derive the SIX row. Its shared part reads the whole subtree and therefore conflicts with another writer's IX. Its intention-exclusive part conflicts with another reader covering the entire subtree with S. A reader intending to take S on just one lower node may acquire IS here. The actual row locks later decide whether that particular read can proceed. When several transactions hold locks, the new request has to be compatible with all other holders, subject also to queue policy.

> [!question]- Why can two IX holders coexist?
> They may update different rows. An X request at a shared row will still conflict.

*Reading — F §21.5 · C §18.6–18.7*

## 3. What does holding a write lock until commit protect?

Basic 2PL permits an early release during shrinking. Strict 2PL retains exclusive locks until commit or abort completes. Rigorous 2PL keeps shared locks too. Think about which other operations can reach a value that may yet be undone.

Let X initially equal 5. T1 writes 8, T2 blindly writes 11 and commits, then T1 aborts. There was no read of the tentative 8. A rule prohibiting only dirty reads would not have stopped T2. A naive undo that restores 5 would erase a committed value. Strictness avoids this ambiguity by keeping other writers away from X until the first writer finishes.

Each strict schedule is cascadeless because uncommitted writes cannot be read. Each cascadeless schedule is recoverable because a reader cannot commit before the writer whose committed value it read. The converses fail. A reader may see a tentative value and delay only its commit. A blind overwrite can avoid dirty reads while violating strictness.

> [!question]- Is preventing dirty reads enough for strictness?
> No. A blind write over an uncommitted value is forbidden too.

*Reading — F §20.4, §21.1 · C §19.1*

## 4. How can deadlock be detected or prevented?

| Step | T1 | T2 | Waits for |
| --- | --- | --- | --- |
| 1 | X(A) | — | — |
| 2 | — | X(B) | — |
| 3 | request X(B) | — | T1 → T2 |
| 4 | — | request X(A) | T2 → T1 |

Here neither transaction has released a lock. Both obey 2PL, yet neither can progress. These arrows belong to a **wait-for graph**. An arrow goes from a blocked requester to a holder. To break the cycle the system can abort one transaction, undo its changes and release its locks. Requiring both to request A before B prevents this particular cycle.

```mermaid
flowchart TD
  T1[T1] -->|B| T2[T2]
  T2 -->|A| T1
```

If every transaction acquires distinct exclusive resources in increasing order, a transaction holding A and waiting for B establishes $A<B$. Following a circular wait would require a strictly increasing chain ending back at A. This is impossible. The proof excludes lock upgrades. Two readers of A can still request incompatible upgrades on the very same resource.

Timestamp prevention orders transactions instead. Under wait-die every permitted wait goes from an older requester to a younger holder. Under wound-wait the permitted direction reverses. Neither direction can form a cycle if age defines a strict total order. Detection takes the opposite operational approach, allowing waits first and then choosing a victim based on work already done, cost of rollback and previous restarts.

Assume exclusive locks with no releases in the following two traces. Once blocked, a participant makes no further requests. Compare a circular wait with two transactions that first request A. In the second case T1 can continue and eventually release both resources.

```python
from graphlib import TopologicalSorter, CycleError

def trace(requests):
    owners, waiting = {}, {}
    for txn, item in requests:
        assert txn not in waiting
        holder = owners.setdefault(item, txn)
        if holder != txn:
            waiting[txn] = holder
    print(sorted(waiting.items()))
    try:
        list(TopologicalSorter({t: [u] for t, u in waiting.items()}).static_order())
        print("no cycle")
    except CycleError:
        print("deadlock")

trace(["1A", "2B", "1B", "2A"])
trace(["1A", "2A", "1B"])

# [('1', '2'), ('2', '1')]
# deadlock
# [('2', '1')]
# no cycle
```

> [!question]- Does a long wait prove a cycle?
> No. A slow holder may still be making progress. A timeout can abort a transaction that was never deadlocked.

*Reading — F §21.1 · C §19.2*

> [!success] Main conclusion
> Lock points order completed operations. A wait cycle can prevent transactions from reaching those points.

## University lab

**Can a second count include a newly enrolled student?**

*Adapted from University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 6–7.*

| Step | Session A | Session B |
| --- | --- | --- |
| 1 | REPEATABLE READ, count CS = 2 | — |
| 2 | — | INSERT ST021 into CS, COMMIT |
| 3 | count CS = 3, COMMIT | — |

With SQL Server locking, if the insert can proceed, both existing rows may stay unchanged while a new match appears. This phantom concerns the whole predicate. SERIALIZABLE must exclude that outcome within A.

## Common misconceptions

2PL restricts the order of acquisitions and releases. It does not ensure that all requests can eventually be granted.

> [!question]- Why is the first wait alone insufficient to declare deadlock?
> At step 3, T2 could still finish using B and release it if it had no further requests. Step 4 removes that possibility. In a single-instance exclusive-lock system the cycle leaves every participant waiting for another member to release a resource.

## Summary

| Question | Reasoning |
| --- | --- |
| Can T1 release A and then request a new lock on B? | No. Releasing A begins the shrinking phase. |
| Why can two IX holders coexist? | They may update different rows. An X request at a shared row will still conflict. |
| Is preventing dirty reads enough for strictness? | No. A blind write over an uncommitted value is forbidden too. |
| Does a long wait prove a cycle? | No. A slow holder may still be making progress. A timeout can abort a transaction that was never deadlocked. |

## Key terms

| Term | Meaning |
| --- | --- |
| Two-phase locking | Acquire locks before the first release |
| Intention lock | Signal of planned access lower in a hierarchy |
| Strict schedule | No reading or overwriting another unfinished write |
| Wait-for graph | Current dependencies from waiters to blockers |

## Review questions

1. Explain the term *Two-phase locking*.
2. Explain the term *Intention lock*.
3. Explain the term *Strict schedule*.
4. Can T1 release A and then request a new lock on B?
5. Why can two IX holders coexist?
6. Is preventing dirty reads enough for strictness?
7. Why is the first wait alone insufficient to declare deadlock?
8. Can S and IX coexist on the same table for different transactions?
9. Can a second count include a newly enrolled student?
10. Can ordering all items prevent two readers upgrading the same lock?

> [!question]- Worked answers
> 1. Acquire locks before the first release
> 2. Signal of planned access lower in a hierarchy
> 3. No reading or overwriting another unfinished write
> 4. No. Releasing A begins the shrinking phase.
> 5. They may update different rows. An X request at a shared row will still conflict.
> 6. No. A blind write over an uncommitted value is forbidden too.
> 7. At step 3, T2 could still finish using B and release it if it had no further requests. Step 4 removes that possibility. In a single-instance exclusive-lock system the cycle leaves every participant waiting for another member to release a resource.
> 8. No. IX announces potential writes inside the subtree covered by S.
> 9. A new matching row can appear. With SQL Server locking, if the insert can proceed, both existing rows may stay unchanged while a new match appears. This phantom concerns the whole predicate. SERIALIZABLE must exclude that outcome within A.
> 10. No. Both already hold S on the same item and each can block the other’s X request.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 6–7.
- Le Thi Nhan, Locking — local lecture, S3–45, S50–76, S77–89, S91–106.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §21.1, 21.5.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §18.3–18.7, 19.1–19.2.

[[Library/database-systems/transactions-and-schedules|Previous · Lecture 13 — Transactions and serializability]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/recovery|Next · Lecture 15 — Logging and crash recovery]]
