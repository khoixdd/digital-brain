---
title: "Lecture 15 — Logging and crash recovery"
note_id: database-systems-recovery
lang: en
type: article
description: "What has actually reached disk when a transaction commits?"
subject: database-systems
order: 15
tags: ["database-systems", "lecture", "recovery"]
sources:
  - "Recovery — local lecture, S3–15, S18–24, S26–51, S53–62."
  - "Ramez Elmasri & Shamkant B. Navathe, Fundamentals of Database Systems, 7th ed., §22.1–22.5, 22.7."
  - "Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, Database Systems: The Complete Book, 2nd ed., §17.1–17.5."
  - "Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–3."
created: 2026-12-13
modified: 2026-12-13
content_status: complete
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: true
---

## What has actually reached disk when a transaction commits?

Suppose a transaction doubles A and B from 8 to 16. READ copies a value into a transaction variable. WRITE changes the buffered database page. OUTPUT transfers a page from memory to persistent storage. A crash after OUTPUT(A) but before OUTPUT(B) can leave (16,8) on disk. We cannot choose the correct repair from those bytes alone.

**Prerequisites** — [[Library/database-systems/transactions-and-schedules|Lecture 13 — Transactions and serializability]] · [[Library/database-systems/locking-and-deadlocks|Lecture 14 — Locking and deadlocks]]

> [!info]- Sources and reading guide
> Recovery. S counts PDF pages from the cover as S1. **F** = Elmasri & Navathe. **C** = Garcia-Molina, Ullman & Widom. Section numbers identify the readings used here.
>
> Examples use simplified textbook schemas and illustrative values. University exercises adapt the lab materials. Source and author review are pending.

*Theory — C §17.1–17.4 · F §22.1–22.3*

**Reading path**

1. Why can a data page disagree with a transaction outcome? (S3–15)
2. Which ordering rules make the log useful? (S18–24, S26–51)
3. How do we restart after more than one transaction? (S53–62)

## 1. Why can a data page disagree with a transaction outcome?

A transaction writes to a page in the buffer pool. Writing this page to its home location on persistent storage is another event. Recording the update in a volatile log buffer is yet another event. A crash can fall between any two events unless the system explicitly enforces an order. For a system crash, assume durable storage survives while ordinary memory is lost.

First ask whether the buffer manager may evict a dirty page containing an uncommitted write. If yes, disk can contain a change that must disappear. This is the source of **UNDO**. Next ask whether commit must wait until all updated pages reach disk. If no, disk can be missing an accepted change. This is the source of **REDO**. The table gives the information potentially needed for a crash in the simplified in-place page model.

| Buffer policy | FORCE | NO-FORCE |
| --- | --- | --- |
| NO-STEAL | Neither for these page effects | REDO |
| STEAL | UNDO | UNDO + REDO |

The upper-left cell assumes an atomic way to make the commit durable across all affected pages. Simply writing several pages in sequence cannot guarantee that property. The attraction of STEAL is that a long transaction need not pin all its dirty pages. NO-FORCE avoids a random page write for every modified page at every commit. A sequential log makes these freedoms compatible with recovery.

FORCE asks whether modified pages must be durable by commit. STEAL asks whether a page may reach disk before commit. They constrain opposite ends of the interval during which a dirty page can be written.

> [!question]- What if memory fills with pages of an unfinished transaction under NO-STEAL?
> Those pages cannot simply be written back and reused. The transaction may need more space or must wait or abort.

*Reading — F §22.1–22.3 · C §17.1–17.4*

## 2. Which ordering rules make the log useful?

A log is a durable history of changes. In the simplified UNDO/REDO protocol an update record contains the transaction, item, old value and new value. Write-ahead logging requires the corresponding log record to reach stable storage before the changed page does. Before acknowledging commit, force the transaction’s log records through its commit record. Data pages can still lag behind.

| Durable log | Disk | Recovery | Result |
| --- | --- | --- | --- |
| START T, (T,A,8,16), (T,B,8,16) | (16,8) | UNDO B, A | (8,8) |
| START T, (T,A,8,16), (T,B,8,16), COMMIT T | (16,8) | REDO A, B | (16,16) |

Without a durable commit, restore the old values in reverse order. With a durable commit, replay the new values in forward order. Setting A to 16 again is harmless. Multiplying it by two again would produce 32. This distinction explains why these log records store values and why recovery itself can survive another interruption in this single-transaction example.

An undo-only log stores old values. It can repair an uncommitted page on disk but cannot recreate a missing committed value. Thus the log must precede the changed page and all changed pages must precede durable commit. A redo-only log stores new values. It can reconstruct accepted work but cannot remove an uncommitted value on disk. Keep such data pages off disk until their transaction has a durable commit record.

A checkpoint is useful only together with its recovery protocol. A transaction active when a checkpoint begins may need older records for undo. A committed transaction can still have a dirty page whose first missing update predates the checkpoint. A fuzzy checkpoint records enough bookkeeping to reconstruct these obligations while work continues. The checkpoint position alone is not a safe truncation boundary.

An alternative is shadow paging. Keep the old page map intact, write changed pages to new locations and publish the new map through an atomic durable root switch. Before the switch restart follows the old map. After it, the new pages must already be safe. This shifts the problem to maintaining the maps, reclaiming unreachable pages and managing fragmentation.

> [!question]- Does an end-checkpoint marker always let us delete earlier log records?
> No. Earlier updates by active transactions can still be needed for undo.

*Reading — F §22.1–22.5 · C §17.2–17.4*

## 3. How do we restart after more than one transaction?

A log sequence number (LSN) locates a record in log order. In this second example the two items are independent. Each transaction changes only one item.

Read the following durable log in increasing sequence order. A and B are on separate pages. No other transaction writes them. The crash occurs after record 60. The disk contains A=3 and B=3. A commit record is evidence about the transaction's outcome, while the disk values describe only the propagation of pages.

| LSN | Record | What is now known |
| --- | --- | --- |
| 10 | BEGIN T1 | T1 active |
| 20 | T1 A 3 → 2 | A may need replay |
| 30 | BEGIN T2 | Both active |
| 40 | T2 B 1 → 2 | First old B is 1 |
| 50 | COMMIT T1 | T1 wins |
| 60 | T2 B 2 → 3 | T2 has no commit |

The durable commit at 50 requires A = 2. T2 lacks a commit, so undo 60 to restore B = 2 and then 40 to restore B = 1. The final pair is (2,1). Here replay uses absolute values on independent items. Running the same repair twice must produce the same final state.

The simulator below can restore independent items by redoing winners and undoing losers. ARIES uses a different sequence. **Analysis** reconstructs the transaction and dirty-page tables. A dirty page's recovery LSN is the earliest update that might be missing from that page on disk. **Redo** can start at the smallest such LSN and repeats relevant history, including actions by unfinished transactions. A page's own LSN can show that an update is already present. **Undo** then walks outstanding loser actions backward, writing compensation records to record progress.

Suppose restart fails just after undoing record 60. A durable compensation record can be redone to reestablish B=2 and direct the next undo to the earlier action at 40. Undoing the compensation itself would restore the unwanted update. If the storage device is lost as well, start from an independent backup and archived logs. A restart protocol cannot recreate information absent from every surviving copy.

```python
log = [(1, "A", 3, 2), (2, "B", 1, 2), (2, "B", 2, 3)]
committed = {1}

def recover(disk):
    for txn, item, old, new in log:
        if txn in committed:
            disk[item] = new
    print("redo", disk)
    for txn, item, old, new in reversed(log):
        if txn not in committed:
            disk[item] = old
    print("undo", disk)
    return disk

fixed = recover({"A": 3, "B": 3})
assert recover(fixed.copy()) == fixed

# redo {'A': 2, 'B': 3}
# undo {'A': 2, 'B': 1}
# redo {'A': 2, 'B': 1}
# undo {'A': 2, 'B': 1}
```

> [!question]- Should a page already at LSN 40 redo its update at 30?
> No. Its page LSN shows that the earlier change has already reached that page.

*Reading — F §22.3, §22.5, §22.7 · C §17.4–17.5*

> [!success] Main conclusion
> The same disk state (16,8) requires opposite repairs depending on whether COMMIT is durable.

## University lab

**Extend the transfer example. Suppose the new department is on disk when power fails.**

*Adapted from University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–3.*

| Log | Disk | Recovered ST005.department_id |
| --- | --- | --- |
| START T, (T,ST005,NULL,CS) | CS | NULL |
| START T, (T,ST005,NULL,CS), COMMIT T | CS | CS |

The first history needs UNDO. In the second, repeating the assignment leaves CS intact. This is a teaching log, not SQL Server’s internal format.

## Common misconceptions

A persisted data page is evidence of a write, not proof of commit.

> [!question]- Why must UNDO traverse repeated writes backward?
> Suppose T changes A from 8 to 12, then from 12 to 16. Restoring the old values in forward order writes 8 then 12 and stops too early in the history. Reverse order writes 12 then 8 and restores the state before T.

## Summary

| Question | Reasoning |
| --- | --- |
| What if memory fills with pages of an unfinished transaction under NO-STEAL? | Those pages cannot simply be written back and reused. The transaction may need more space or must wait or abort. |
| Does an end-checkpoint marker always let us delete earlier log records? | No. Earlier updates by active transactions can still be needed for undo. |
| Should a page already at LSN 40 redo its update at 30? | No. Its page LSN shows that the earlier change has already reached that page. |

## Key terms

| Term | Meaning |
| --- | --- |
| Write-ahead logging | Persist log records before corresponding page changes |
| Checkpoint | Recorded restart information limiting recovery work |
| Before-image | Value just before a particular write |

## Review questions

1. Explain the term *Write-ahead logging*.
2. Explain the term *Checkpoint*.
3. Explain the term *Before-image*.
4. What if memory fills with pages of an unfinished transaction under NO-STEAL?
5. Does an end-checkpoint marker always let us delete earlier log records?
6. Should a page already at LSN 40 redo its update at 30?
7. Why must UNDO traverse repeated writes backward?
8. What is the before-image at LSN 60?
9. Extend the transfer example. Suppose the new department is on disk when power fails.
10. Why keep compensation records?

> [!question]- Worked answers
> 1. Persist log records before corresponding page changes
> 2. Recorded restart information limiting recovery work
> 3. Value just before a particular write
> 4. Those pages cannot simply be written back and reused. The transaction may need more space or must wait or abort.
> 5. No. Earlier updates by active transactions can still be needed for undo.
> 6. No. Its page LSN shows that the earlier change has already reached that page.
> 7. Suppose T changes A from 8 to 12, then from 12 to 16. Restoring the old values in forward order writes 8 then 12 and stops too early in the history. Reverse order writes 12 then 8 and restores the state before T.
> 8. B was 2. Its earlier value of 1 belongs to LSN 40.
> 9. Check the durable commit record. The first history needs UNDO. In the second, repeating the assignment leaves CS intact. This is a teaching log, not SQL Server’s internal format.
> 10. They make completed undo actions repeatable and identify where unfinished undo should resume.

## References

- Local University lab materials — University Management Schema, pp. 3–4 · Transactions and Isolation Levels pp. 2–3.
- Recovery — local lecture, S3–15, S18–24, S26–51, S53–62.
- Ramez Elmasri & Shamkant B. Navathe, *Fundamentals of Database Systems*, 7th ed., §22.1–22.5, 22.7.
- Hector Garcia-Molina, Jeffrey D. Ullman & Jennifer Widom, *Database Systems: The Complete Book*, 2nd ed., §17.1–17.5.
- [PostgreSQL — Introduction to Write-Ahead Logging](https://www.postgresql.org/docs/current/wal-intro.html)

[[Library/database-systems/locking-and-deadlocks|Previous · Lecture 14 — Locking and deadlocks]] · [[Library/database-systems/index|Database Systems]] · [[Library/database-systems/study-review|Study review]] · [[Library/database-systems/indexing|Next · Lecture 16 — Storage, hashing and B+ trees]]
