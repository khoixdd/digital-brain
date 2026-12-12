---
title: Topic 8 — Text Files, Streams, Validation, and Persistence
note_id: programming-and-algorithms-text-files-and-robust-input
lang: en
type: article
order: 108
sources:
  - "Programming: topic 8, updated (local source) (slides 1–42)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files); Savitch, Absolute C++, 6th ed., Chapter 12 (Streams and File I/O)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - streams
  - text-files
  - validation
  - persistence
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 8, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/io-formatting-and-text-files|Lecture 2.1]] in more depth and builds on the parser of [[Library/programming-and-algorithms/strings-functions-and-contracts|Topic 5]].
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions; the stream behaviours quoted were checked by running them. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

Reading a file looks easy until the file is real: the last line has no newline, a line is blank, a score says `8x`, the file is missing, or the disk fills up while writing. This topic is about reading **every record exactly once**, telling the **end of the file** apart from **bad data**, validating a restricted format, and writing output whose failure you can detect.

The opening puzzle (S3):

```cpp
std::istringstream in("A\nB");
std::string line;
while (std::getline(in,line))
  std::cout << line << ":" << in.eof() << " ";
std::cout << "fail=" << in.fail();
```

prints `A:0 B:1 fail=1`. The read of `B` **succeeds** and **also** hits the end (no final newline), so `eof()` is already true while `line` holds a valid record. The next `getline` finds nothing and sets **failbit**, which ends the loop. So `eof() == true` does **not** mean the current line must be discarded: **the success of the read** is what matters.

The learning targets (S2): open text files and check the stream state; read lines without losing or duplicating records; validate a deliberately restricted record format; write output and check for failures. The agenda (S4): streams and file state; line reading and the first lab; parsing and validation; output, failure and the second lab; review.

**Before you start:** [[Library/programming-and-algorithms/io-formatting-and-text-files|Lecture 2.1]] (`ifstream`, `ofstream`, `eof`) and [[Library/programming-and-algorithms/strings-functions-and-contracts|Topic 5]] (`parseScore`).

## 1. Streams and file state

### 1.1 Why files, and opening them

Variables disappear when the process ends; a file stores bytes another program can read later, and **the format is a contract** between writer and reader (S5). A second program must know the field order, the separator, the line endings and the encoding.

**Input** (S6): an `ifstream` owns a file handle while open; opening can fail (wrong path, no permission), so **check before parsing**:

```cpp
std::ifstream in("scores.txt");
if(!in){
  std::cerr << "Cannot open file\n";
  return 1;
}
```

If `scores.txt` is missing, the program prints the message and stops with code 1. **Output** (S7): `std::ofstream out("report.txt");` opens with the **default mode, which truncates** an existing file: the old `report.txt` is emptied.

### 1.2 Stream states

The state bits (S11):

| Bit | Meaning |
| --- | --- |
| `goodbit` | everything is fine |
| `eofbit` | a read reached the end of the input |
| `failbit` | a read failed (nothing could be extracted, or the format was wrong) |
| `badbit` | a serious error, such as a device failure |

The stream's **boolean conversion** (`if (in)`, `while (getline(...))`) is true when neither failbit nor badbit is set. A failed read can mean **normal end of file** or **malformed data**; `while (in >> score)` alone stops in both cases without saying which. Check `in.eof()` after the loop to tell them apart, and never silently treat a malformed record as the normal end (S11).

## 2. Reading lines

### 2.1 The right loop

`getline` reads a line **without** its newline; an **empty line is a valid line**, different from the end of the file; put the read **in the loop condition** (S8):

```cpp
std::string line;
while(std::getline(in, line)){
  // process this line once
}
```

An empty file gives zero iterations; a file containing one empty line gives one iteration with `line == ""` (S8).

**The classic bug** (S9, S37): `eof()` becomes true only **after** a read attempt reaches the end, so testing it first processes a failed read as a record:

```cpp
std::string line;
while(!in.eof()){
  std::getline(in,line);
  process(line);
}
```

> [!question]- Check yourself (S9, S37)
> **Counterexample**: a one-line file `A` followed by a newline. The loop processes `A`, then (eof still false) calls `getline` again, which fails, and processes an **extra empty record**. Running it on `"A\n"` gives `[A][]`, two records. **Repair**: `while (std::getline(in, line)) process(line);`.

### 2.2 Tokens vs lines, and mixing them

`>>` skips leading whitespace and reads a **token**; `getline` keeps spaces; choose by the record grammar (S10). An ID that may contain spaces needs `getline`:

```cpp
std::string id; int score;
while(in >> id >> score){
  // token-based records
}
```

After `>>` reads a number, the **newline stays** in the input, so the next `getline` returns the empty remainder of that line (S12):

```cpp
int n; std::string line;
in >> n;
std::getline(in,line); // remainder of line
```

For a file starting `3\nSUBJECT-A:87`, `n` is 3 and `line` is **empty**; a second `getline` would read `SUBJECT-A:87`. Discard the remainder deliberately (S12).

### 2.3 Lab 1: file summary

Read one integer per line; count the valid integers and their sum; report the first malformed line number; specify the empty-file behaviour (S13). Adversarial files (S14): empty; a blank line; spaces only; a valid integer followed by junk; a huge integer outside the `int` range; a missing or unreadable file.

## 3. Parsing and validation

### 3.1 A restricted grammar and a pipeline

The record format (S15): `ID:score`, **exactly one colon**, a **nonempty ID**, a **decimal score in [0, 100]**, no quoting and no colon inside the ID. `SUBJECT-A:8x` is **invalid**.

```text
SUBJECT-A:87
SUBJECT-B:95
```

The pipeline (S16): **read a line → split → validate → commit**. Validate into **local** candidate fields, so one rejected line cannot corrupt the accepted totals. Count lines after every successful `getline`, **including rejected ones**, and use the number in error messages (S17):

```cpp
std::string line; int lineNo=0;
while(std::getline(in,line)){
  ++lineNo;
  // parse or report lineNo
}
```

### 3.2 Validate before converting

Check the field boundaries and the score's characters before converting: conversion functions can fail or accept only a **prefix** (S18). Three malformed variants of `SUBJECT-A:87`: `SUBJECT-A:8x`, `SUBJECT-A87` (no colon), `SUBJECT-A:87:1` (two colons); also `:87` and `SUBJECT-A:`.

An `istringstream` can parse one token, checking both that the conversion succeeded and that **nothing** follows (S19):

```cpp
std::istringstream ss(token);
int score; char extra;
if(!(ss >> score) || (ss >> extra))
  return false;
```

> [!question]- Check yourself (S19–S21)
> - **Is `"87 "` accepted?** Yes: `>> extra` skips whitespace and finds nothing, so trailing spaces pass. `" 87 "` and `"+87"` pass too; `"87x"` is rejected. If the grammar forbids these, check the characters yourself.
> - **`"87junk"` with a plain `in >> score`**: the extraction **succeeds** (`bool(in)` is 1) with score 87, and `junk` stays unread: a successful read is **not** proof that the token was valid.
> - **Acceptance rules** for a strict grammar: `87` accept; `87junk` reject; `87␣␣` reject unless trailing spaces are explicitly allowed; `+87` reject because the grammar says decimal digits only.

### 3.3 Duplicates

A repeated ID can mean a **correction**, a **duplicate error**, or **two legitimate records**; choose one rule **before** aggregating, and test a duplicate after a valid record (S22). For a contest leaderboard, a reasonable rule is "keep the best score" or "report duplicates as errors", stated in the contract.

## 4. Output, failure and the second lab

### 4.1 Lab 2: leaderboard loader

Read `ID:score` lines; validate; compute the accepted count and average; detect duplicates and report every rejected line; write a summary file (S23). An **empty file** and a file where **every line is rejected** both have zero accepted records: do not divide by zero, but still report the lines read and the reasons (S24).

> [!question]- Check yourself (S40): a hand-computed oracle
> ```text
> SUBJECT-A:80
> SUBJECT-B:bad
> SUBJECT-C:100
> ```
> Accepted 2, rejected 1 (line 2), average (80 + 100) / 2 = **90**.

### 4.2 Where failure can happen, and commit policies

Failure has several locations (S25): **opening** can fail before any read; **reading** can fail midway; **parsing** can reject one line; **writing or closing** can fail after valid input was processed. For each, decide whether to stop or continue, and what to report.

**Commit policy** (S26): if lines 1–100 are valid and line 101 is malformed, a **tolerant** import keeps the valid records and reports the rejection; an **atomic** import leaves the old dataset unchanged. Parsing each line into locals protects only **that line**; whole-file atomicity needs **staging** (build the new dataset aside, then commit).

### 4.3 Writing a report

Use stable labels and separators, and **check the stream after writing**: a successful open does not guarantee every later write succeeds (S27):

```cpp
out << "accepted=" << accepted << "\n";
out << "rejected=" << rejected << "\n";
if(!out) std::cerr << "Write failed\n";
```

- **Truncate vs append** (S28): the default mode replaces the file; `std::ios::app` appends, as for a log. Appending does **not** prevent duplicate entries: running the program twice on the same input writes the same errors twice.
- **Closing** (S29): file streams release their handle when destroyed; an **explicit `close()`** lets you check for a failure that happens at close time, for example when buffered data is finally written to a full disk.
- **Flushing** (S30): `std::endl` writes a newline **and flushes**; `"\n"` does not force a flush. Frequent flushing slows large outputs; flush immediately when someone must see the output at once, such as a progress message or a log before a possible crash.

### 4.4 Encodings, line endings, big files

- Text files are bytes in some **encoding**; in UTF-8 a Vietnamese letter can take several bytes, so `size()` is not the displayed length (S31).
- A line may end with **LF** or **CRLF**. `getline` removes only `'\n'`, so a field from a CRLF file can keep a trailing `'\r'` (S32): state your newline assumptions, or strip `'\r'`.
- Reading **one line at a time** keeps memory bounded by the line length; a sum needs no stored records, while sorting or detecting duplicates does (S33).
- **Median of bounded scores in one pass** (S34): keep 101 counters (scores 0–100) and the count n; the lower median has rank k = (n + 1)/2; scan the cumulative counts until they reach k. Memory depends on the **range of values**, not on the file size.

> [!question]- Check yourself (S34)
> For 10, 90, 10, 70: n = 4, k = 2. The cumulative count reaches 2 at score 10, so the lower median is **10**. Invariant: after scanning scores 0 … v, the cumulative total is the number of records with score ≤ v.

### 4.5 Partial output failure (advanced)

If a report write fails halfway, a **partial file** may remain (S35). One design: write the complete report to a **temporary file**, check writing, flushing and an explicit `close`, and only then **replace** the old report; a failed replacement must leave the old report intact (S36). Whether replacement is atomic depends on the platform and filesystem, and surviving a crash needs stronger guarantees than `flush()` (S36).

## 5. Review

Test matrix for file code (S38): missing file; empty file; one valid line; blank and malformed lines; a duplicate ID; trailing whitespace; a large score; a last line without a newline; an output failure. Mini-project (S39): a persistent leaderboard that loads restricted records, rejects bad lines with line numbers, computes the average and highest score, and writes an auditable report. Peer review (S41): give the input file, the expected and actual reports, the first diverging line and the rule violated.

> [!question]- Exit ticket (S42)
> 1. **Why `while (getline(...))`**: the loop body runs only when a line was actually read, so no record is lost or duplicated.
> 2. **EOF vs malformed data**: EOF is the normal end (eofbit set); malformed data makes an extraction fail before the end (failbit without eofbit), and must be reported.
> 3. **What append changes**: writes go to the end instead of replacing the file.
> 4. **A strict test for `ID:score`**: `SUBJECT-A:8x` must be rejected (also `SUBJECT-A:87:1`, `:87`).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **The correct reading loop** `while (getline(in, line))` and why `while (!in.eof())` processes an extra record; give the one-line counterexample (S8–S9, S37).
> - **Stream states**: goodbit, eofbit, failbit, badbit; EOF vs malformed data (S3, S11).
> - **Trace the opening puzzle**: `A:0 B:1 fail=1` (S3).
> - **Mixing `>>` and `getline`**: the leftover newline gives an empty line (S12).
> - **`>>` accepts a prefix**: `87junk` reads 87; check for trailing content (S19–S21).
> - **A restricted grammar** and a validate-then-commit pipeline with line numbers (S15–S18).
> - **Output**: truncate vs `ios::app`; check the stream after writing; explicit close; `endl` vs `"\n"` (S27–S30).
> - **Commit policies**: tolerant vs atomic import (S26).

## Common misconceptions and important distinctions

- **"`eof()` true means the line just read is invalid."** The read of the last line can succeed and set eof (S3).
- **"`while (!in.eof())` reads every line once."** It processes an extra failed read (S9).
- **"A failed `>>` means the file ended."** It may mean malformed data (S11).
- **"If `>>` succeeded, the token was a valid number."** It may have read only a prefix (S20–S21).
- **"Opening for output keeps the old content."** The default mode truncates (S7, S28).
- **"`endl` is just a newline."** It also flushes (S30).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Format = contract | fields, separators, line endings, encoding | S5, S31–S32 |
| Open and check | `if (!in) { … }`; output truncates by default | S6–S7 |
| Read loop | `while (getline(in, line))`, never `while (!eof())` | S8–S9, S37 |
| Stream states | good, eof, fail, bad; EOF vs malformed | S3, S11 |
| Tokens vs lines | `>>` vs `getline`; leftover newline | S10, S12 |
| Grammar | `ID:score`, one colon, nonempty ID, 0–100 | S15 |
| Pipeline | read → split → validate → commit; count lines | S16–S18 |
| Full consumption | `ss >> score` then `!(ss >> extra)` | S19–S21 |
| Policies | duplicates; tolerant vs atomic import | S22, S26 |
| Output | check after write and close; `ios::app`; `"\n"` vs `endl` | S27–S30 |
| Streaming | one line at a time; bounded-domain median | S33–S34 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **stream state** | flags telling whether the last operations succeeded |
| **eofbit / failbit / badbit** | end reached / extraction failed / serious error |
| **record** | one line (or unit) of data in a file |
| **grammar** | the exact rules a valid record must follow |
| **commit** | adopting validated data as the real result |
| **tolerant / atomic import** | keep the valid records / all or nothing |
| **truncate / append** | empty the file first / add to its end |
| **flush** | force buffered output to be written now |
| **CRLF** | the Windows line ending `\r\n` |
| **streaming** | processing input piece by piece without storing all of it |

## Review questions

1. What does the opening program print, and what does it show about `eof()`?
2. Why is `while (!in.eof()) { getline(in, line); process(line); }` wrong? Give a counterexample.
3. A file begins `3\nSUBJECT-A:87`. After `in >> n; getline(in, line);`, what are `n` and `line`?
4. What does `in >> score` do with the input `87junk`? How do you reject such a token?
5. State the restricted `ID:score` grammar. Is `SUBJECT-A:8x` valid?
6. What is the difference between a tolerant and an atomic import?
7. What happens to an existing file opened with `std::ofstream out("report.txt");`? With `std::ios::app`?
8. What is the difference between `std::endl` and `"\n"`?

> [!question]- Short answers
> 1. `A:0 B:1 fail=1`; eof can be set by a successful read of the last line (S3).
> 2. eof becomes true only after a failed read, so one extra (empty) record is processed; e.g. a file containing `A` and a newline (S9).
> 3. `n = 3`, `line` is empty (the rest of the first line) (S12).
> 4. It reads 87 and leaves `junk`; check that nothing remains after the number (S19–S20).
> 5. Exactly one colon, a nonempty ID, a decimal score 0–100, no quoting; `SUBJECT-A:8x` is invalid (S15).
> 6. Tolerant keeps the valid records and reports rejects; atomic leaves the old data unchanged if anything fails (S26).
> 7. It is truncated (emptied); with `ios::app`, new output is added at the end (S7, S28).
> 8. `endl` also flushes the stream; `"\n"` does not force a flush (S30).

## References

- Topic slides: `Programming: topic 8, updated (local source)` (*Topic 8 · Streams, records, validation, and persistence*, slides 1–42), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, 6th ed., §6.8 and chapter 17.
- Walter Savitch, *Absolute C++*, 6th ed., chapter 12.

Previous: [[Library/programming-and-algorithms/linked-lists-and-invariants|Topic 7]] · Next: [[Library/programming-and-algorithms/stack-and-queue|Lecture 9]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
