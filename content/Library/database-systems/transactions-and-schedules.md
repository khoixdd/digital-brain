---
title: "Lecture 13 — Transactions and serializability"
note_id: database-systems-transactions-and-schedules
lang: en
type: article
description: "Can two correct transactions leave unequal balances?"
subject: database-systems
order: 13
tags: ["database-systems", "lecture", "transactions-and-schedules"]
sources:
  - "Concurrency Control — local lecture, S3–24, S26–47, S48–64."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §20.1–20.6."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §18.1–18.2, 19.1."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–5."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## Can two correct transactions leave unequal balances?

Assume the consistency condition A = B. Initially both are 25. T1 adds 100 to each item and T2 doubles each. Each transaction reads, computes and writes A before doing the same for B. A **schedule** interleaves their actions while respecting the order inside each transaction.

**Prerequisites** — [[Library/database-systems/data-independence|Lecture 1 — Database systems and data independence]] · [[Library/database-systems/schema-and-updates|Lecture 4 — SQL schemas and data changes]]

> [!info]- Sources and reading guide
> Concurrency Control. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — C §18.1–18.2 · F §20.4–20.5*

**Reading path**

1. What is the unit of correctness? (S3–24)
2. How does an interleaving become observable? (S26–47)
3. What can the precedence graph prove? (S48–64)

## 1. What is the unit of correctness?

A transaction groups actions into one decision. While active it can read and change values. After executing its last statement it may still fail before the commit becomes durable. Commit accepts the work. An abort requires removing its effects before a restart. The transaction boundary must cover the entire rule being protected.

Use a separate example to distinguish the four ACID properties. Transfer one unit from A to B, with a rule that balances remain nonnegative and the sum is conserved. A debit and a credit are two writes inside one transaction.

| Question | Property | Failure to prevent |
| --- | --- | --- |
| What if crediting B fails? | Atomicity | Only A changes |
| Is the transfer legal? | Consistency | A becomes negative |
| What can another reader see? | Isolation | A mixed report |
| What if power fails after acknowledgement? | Durability | An accepted transfer disappears |

These responsibilities interact. A perfectly isolated transaction that adds two units to B after removing one from A still violates conservation. Serializability allows an important modular argument. If the initial state is legal and each transaction in isolation maps legal states to legal states, any serial composition preserves legality. An execution equivalent to such a composition inherits the guarantee for the modeled observations.

> [!question]- Can atomicity alone prevent a double credit?
> No. Both wrong writes can commit together. The transaction logic must preserve the sum.

*Reading — F §20.1–20.3 · C §18.1*

## 2. How does an interleaving become observable?

Return to the opening example with equal balances. Use $r_i(X)$ for transaction i reading X and $w_i(X)$ for a write. A schedule preserves each transaction’s internal order.

A read copies the current item to a local variable. A later write stores a value the transaction has computed. Between those two events the local variable does not automatically track changes made by others. To reason about all possible program values, preserve the order of any two operations whose exchange could change an observation or the final writer.

| Order on X | What a swap can change |
| --- | --- |
| $r_1,r_2$ | Neither read modifies X |
| $r_1,w_2$ | T1 could read the new value |
| $w_1,r_2$ | T2 could read the old value |
| $w_1,w_2$ | The final value can come from T1 |

Run T1 first and both finish at 250. Run T2 first and both finish at 150. Either serial order is legal. Serializability asks whether an interleaving is equivalent to some serial execution. Consider a schedule where each cell below represents the entire read–compute–write sequence on one item.

| Step | Action | A | B |
| --- | --- | --- | --- |
| 1 | T1(A) | 125 | 25 |
| 2 | T2(A) | 250 | 25 |
| 3 | T2(B) | 250 | 50 |
| 4 | T1(B) | 250 | 150 |

The final pair (250,150) rules out both orders. We can also diagnose the structure without doing arithmetic. Actions from different transactions conflict when they access the same item and at least one writes. A forces T1 → T2 and B forces T2 → T1. A cycle precludes a serial order preserving all conflicts. This test decides conflict serializability. Equal final values alone would not prove it.

> [!question]- Is a temporary difference between A and B always an error?
> No. Even T1 alone changes A first. The issue is what another transaction can observe and what remains at completion.

*Reading — F §20.4–20.5 · C §18.1–18.2*

## 3. What can the precedence graph prove?

Construct one vertex per transaction. Add an edge from the earlier participant to the later one for every conflicting pair. A schedule is conflict serializable exactly when the resulting graph is acyclic.

Necessity follows because a serial history places whole transactions in a line. Every edge of a conflict-equivalent schedule must point forward along that line. A directed cycle cannot do so. For sufficiency take an acyclic graph and select a transaction with no incoming edges. Move its operations left, preserving their own order. Every operation by another transaction that must be crossed is nonconflicting, otherwise there would have been an incoming edge. Remove this completed prefix and repeat. The resulting serial order respects every conflict.

View equivalence asks instead whether each read sees the same source, including initial values, and each item has the same final writer. Consider $w_1(X),w_2(X),w_1(X)$ with no reads. The graph has a cycle, yet placing T2 before T1 preserves the final writer. These blind writes show why the graph test can be stricter.

Now assume the read of X by T2 takes its value from T1, with no intervening write. The following three schedules have the same single conflict direction. Write c for commit. Moving the commits changes the safety of recovery without changing that edge.

| Schedule | Classification | Reason |
| --- | --- | --- |
| $w_1(X),r_2(X),c_2,c_1$ | Nonrecoverable | Reader commits first |
| $w_1(X),r_2(X),c_1,c_2$ | Recoverable | Read is still dirty |
| $w_1(X),c_1,r_2(X),c_2$ | Strict in this trace | Write is committed before access |

A recoverable schedule makes every reader wait to commit until the writer it read from commits. A cascadeless one delays the read itself. In the following program each token is an operation, a one-digit transaction ID and an item. The first schedule gives two opposite edges. The second gives only T1 → T2.

```python
from graphlib import TopologicalSorter, CycleError

def analyze(schedule):
    ops = schedule.split()
    edges = set()
    graph = TopologicalSorter()
    for i, (op, t, x) in enumerate(ops):
        graph.add(t)
        for later, u, y in ops[i+1:]:
            if t != u and x == y and "w" in (op, later):
                edges.add((t, u))
                graph.add(u, t)
    print(sorted(edges))
    try:
        print(list(graph.static_order()))
    except CycleError:
        print("cycle")

analyze("r1X r2X w1X w2X")
analyze("r1X w1X r2X w1Y w2X")

# [('1', '2'), ('2', '1')]
# cycle
# [('1', '2')]
# ['1', '2']
```

> [!question]- Does a graph without cycles guarantee recoverability?
> No. The first row of the commit table has only T1 → T2 but commits T2 too early.

*Reading — F §20.4–20.6 · C §18.2, §19.1*

> [!success] Main conclusion
> The mixed result (250,150) has opposite conflict directions on A and B. Neither serial order produces it.

## University lab

**Can a reader see a department transfer that never commits?**

*Adapted from University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–5.*

| Step | Session A | Session B |
| --- | --- | --- |
| 1 | ST005.department_id = NULL | — |
| 2 | BEGIN, set CS | — |
| 3 | — | READ UNCOMMITTED → CS (possible) |
| 4 | ROLLBACK | — |

If B reads CS, it has made a dirty read. No serial execution of the rolled-back transfer and this read explains CS. This is a possible SQL Server history, not a SQLite execution.

## Common misconceptions

Conflict order and commit order answer different questions. Acyclic conflicts do not rule out a dirty read.

> [!question]- If the two transactions update A in the same order as B, must they run one after another?
> No. Consider T1(A), T2(A), T1(B), T2(B) with the grouped actions above. T2(A) and T1(B) access different items. Swapping them gives the serial order T1 then T2. Both balances finish at 250.

## Summary

| Question | Reasoning |
| --- | --- |
| Can atomicity alone prevent a double credit? | No. Both wrong writes can commit together. The transaction logic must preserve the sum. |
| Is a temporary difference between A and B always an error? | No. Even T1 alone changes A first. The issue is what another transaction can observe and what remains at completion. |
| Does a graph without cycles guarantee recoverability? | No. The first row of the commit table has only T1 → T2 but commits T2 too early. |

## Key terms

| Term | Meaning |
| --- | --- |
| Transaction | Unit of work committed or rolled back together |
| Conflict | Cross-transaction access to the same item involving a write |
| Precedence graph | Required order between conflicting transactions |

## Review questions

1. Explain the term *Transaction*.
2. Explain the term *Conflict*.
3. Explain the term *Precedence graph*.
4. Can atomicity alone prevent a double credit?
5. Is a temporary difference between A and B always an error?
6. Does a graph without cycles guarantee recoverability?
7. If the two transactions update A in the same order as B, must they run one after another?
8. Which serial order yields 150?
9. Can a reader see a department transfer that never commits?
10. Can two blind writers be view equivalent to a serial execution despite a conflict cycle?

> [!question]- Worked answers
> 1. Unit of work committed or rolled back together
> 2. Cross-transaction access to the same item involving a write
> 3. Required order between conflicting transactions
> 4. No. Both wrong writes can commit together. The transaction logic must preserve the sum.
> 5. No. Even T1 alone changes A first. The issue is what another transaction can observe and what remains at completion.
> 6. No. The first row of the commit table has only T1 → T2 but commits T2 too early.
> 7. No. Consider T1(A), T2(A), T1(B), T2(B) with the grouped actions above. T2(A) and T1(B) access different items. Swapping them gives the serial order T1 then T2. Both balances finish at 250.
> 8. T2 doubles 25 to 50 and T1 then adds 100.
> 9. Yes, under READ UNCOMMITTED. If B reads CS, it has made a dirty read. No serial execution of the rolled-back transfer and this read explains CS. This is a possible SQL Server history, not a SQLite execution.
> 10. Yes. In w1, w2, w1 on X the final writer is T1 and no read constrains the order.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–5.
- Concurrency Control — local lecture, S3–24, S26–47, S48–64.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §20.1–20.6.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §18.1–18.2, 19.1.
- [PostgreSQL — Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

[[Library/database-systems/normalization|Previous · Lecture 12 — Lossless decomposition and normal forms]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/locking-and-deadlocks|Next · Lecture 14 — Locking and deadlocks]]
