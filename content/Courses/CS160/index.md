---
title: "CS160 — Introduction to Computer Science"
note_id: cs160
lang: en
type: course
course: CS160
semester: 2026-2027-HK1
sources:
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, course]
publish: true
---

> [!info] Status
> Course structure taken from the course syllabus (`APCS_CS160_Course syllabus_2025.pdf`). Lecture notes have been written for all 24 CS160 slide decks across both slide series in the course folder (`CS160_Week*.pdf`, `week 3-float.pdf`, and `CS160_Topic*_Updated.pdf` / `Week_7_Updated.pdf`).

## Course overview

CS160 introduces problem solving by programming in **C++** (syllabus §2). It covers programming fundamentals — data types, repetition, input/output, flow of control — and complex structures such as structs, arrays and functions. It then moves to dynamic data structures: dynamically allocated arrays, linked lists (singly, doubly and circular), stacks and queues, and storing data in text and binary files. Students also practise presenting ideas in English and working in teams.

## Learning objectives

Course goals (syllabus §3):

- **G1** — Work independently or cooperate with other group members to solve programming problems.
- **G2** — Distinguish programming terminology and express ideas in English.
- **G3** — Demonstrate understanding of fundamental and complex structures: standard input/output, selection and repetition, functions, strings, arrays, structs, dynamically allocated arrays, linked lists, stacks, queues and files.
- **G4** — Write well-organized C++ programs with fundamental and complex structures to solve problems.

## Table of contents

Topics follow the syllabus teaching plan (§5). The course folder contains two complete slide series: `CS160_Week*.pdf` (Weeks 1–10a + `week 3-float.pdf`) and `CS160_Topic*_Updated.pdf` / `Week_7_Updated.pdf` (updated Topics 1–10). Matching decks to syllabus topics **by their titles** is an inference, not stated in the syllabus.

| # | Topic (syllabus) | Slide deck(s) | Notes |
| --- | --- | --- | --- |
| 1 | Introduction to computer science: problem solving, algorithms, programming with C++ (variables, statements, program structure, standard I/O) | `CS160_Week1.pdf`, `CS160_Week1b.pdf`, `CS160_Week2.pdf`, `CS160_Topic1_Updated.pdf` | [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms\|Lecture 1.1]], [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation\|Lecture 1.2]], [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics\|Lecture 1.3]], [[Courses/CS160/Topic-1-Values-Types-and-Representation\|Topic 1]] |
| 2 | Inputs and outputs: formatting and text files | `CS160_Week2b.pdf`, `CS160_Topic8_Updated.pdf` | [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files\|Lecture 2.1]], [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input\|Topic 8]] |
| 3 | Selective execution (operator precedence, if) and repetition (while, do…while, for) | `CS160_Week3a.pdf`, `CS160_Week3b.pdf`, `CS160_Topic2_Updated.pdf`, `CS160_Topic3_Updated.pdf` | [[Courses/CS160/Lecture-3-1-Conditional-Statements\|Lecture 3.1]], [[Courses/CS160/Lecture-3-2-Repetition-and-Loops\|Lecture 3.2]], [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic\|Topic 2]], [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants\|Topic 3]] |
| 4 | Functions and structures | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic5_Updated.pdf` | [[Courses/CS160/Lecture-4-Functions-and-Strings\|Lecture 4]], [[Courses/CS160/Lecture-5-Arrays-and-Structs\|Lecture 5]], [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Topic 5]] |
| 5 | Character strings and arrays | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic4_Updated.pdf`, `CS160_Topic5_Updated.pdf` | [[Courses/CS160/Lecture-4-Functions-and-Strings\|Lecture 4]], [[Courses/CS160/Lecture-5-Arrays-and-Structs\|Lecture 5]], [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Topic 4]], [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Topic 5]] |
| 6 | Arrays (cont.); midterm review | `CS160_Topic4_Updated.pdf` | [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Topic 4]] |
| 7 | Pointers and dynamic memory allocation | `CS160_Week7a.pdf`, `CS160_Week7b.pdf`, `CS160_Topic6_Updated.pdf` | [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory\|Lecture 7.1]], [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Lecture 7.2]], [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership\|Topic 6]] |
| 8 | Linked lists (singly, doubly, circular) | `CS160_Week7b.pdf`, `CS160_Week8.pdf`, `Week_7_Updated.pdf` | [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Lecture 7.2]], [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular\|Lecture 8]], [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants\|Topic 7]] |
| 9 | Stack and queue | `CS160_Week9.pdf`, `CS160_Topic9_Updated.pdf` | [[Courses/CS160/Lecture-9-Stack-and-Queue\|Lecture 9]], [[Courses/CS160/Topic-9-Stacks-and-Queues\|Topic 9]] |
| 10 | Binary files; review | `CS160_Week10a.pdf`, `CS160_Topic10_Updated.pdf` | [[Courses/CS160/Lecture-10-Binary-Files\|Lecture 10]], [[Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats\|Topic 10]], [[Courses/CS160/Exam-Preparation\|Exam preparation]] |
| — | IEEE 754 floating point (supplemental deck) | `week 3-float.pdf` | [[Courses/CS160/Lecture-1-4-Floating-Point-IEEE754\|Lecture 1.4]] |

*(Note: `BN-Analysis and Examples.pdf` in the slides folder is a Bayesian networks exercise sheet from another course and is omitted.)*

## Lecture notes

### Foundational Week series (`CS160_Week*` & `week 3-float`)

- [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Lecture 1.1 — Introduction to Computer Systems, Memory, and Storage]]
- [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Lecture 1.2 — Programming Concepts, Algorithms, and First C++ Program]]
- [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3 — C++ Overview, Variables, Data Types, and Basic I/O]]
- [[Courses/CS160/Lecture-1-4-Floating-Point-IEEE754|Lecture 1.4 — IEEE 754 Floating-Point Representation]]
- [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Lecture 2.1 — Standard I/O, Output Formatting, and Text Files]]
- [[Courses/CS160/Lecture-3-1-Conditional-Statements|Lecture 3.1 — Conditional Statements and Program Style]]
- [[Courses/CS160/Lecture-3-2-Repetition-and-Loops|Lecture 3.2 — Repetition and Loops (while, do...while, for)]]
- [[Courses/CS160/Lecture-4-Functions-and-Strings|Lecture 4 — Functions and Strings]]
- [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5 — Arrays and Structs]]
- [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Lecture 7.1 — Pointers and Dynamic Memory]]
- [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Lecture 7.2 — Dynamically Allocated Arrays and Singly Linked Lists]]
- [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Lecture 8 — Linked Lists: Singly, Doubly, and Circular]]
- [[Courses/CS160/Lecture-9-Stack-and-Queue|Lecture 9 — Stack and Queue]]
- [[Courses/CS160/Lecture-10-Binary-Files|Lecture 10 — Binary Files in C++]]

### Updated Topic series (`Topic 1` – `Topic 10`)

- [[Courses/CS160/Topic-1-Values-Types-and-Representation|Topic 1 — Values, Types, Input, and Representation]]
- [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Topic 2 — Decisions, Boolean Logic, Policy Rules, and Tests]]
- [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Topic 3 — Repeated Computation: Loops, Invariants, Termination, and Cost]]
- [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Topic 4 — Arrays and Indexed Data]]
- [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Topic 5 — Strings, Functions, and Contracts]]
- [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Topic 6 — Dynamic Arrays, Pointers, Lifetime, and Ownership]]
- [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Topic 7 — Linked Lists and Structural Invariants]]
- [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Topic 8 — Text Files, Streams, Validation, and Persistence]]
- [[Courses/CS160/Topic-9-Stacks-and-Queues|Topic 9 — Stacks, Queues, Monotonic Structures, and BFS]]
- [[Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats|Topic 10 — Binary Files and Portable Formats]]

## Exercises and worked examples

In-lecture exercises, worked C++17 solutions (compiled and verified with `g++ -std=c++17`), and runnable Python simulations live inside each lecture note. Lab sheets and project/exam solutions are not published:

- Lectures 1.1–1.4: ASCII/storage unit conversions, virtual memory swap simulation, inches-to-mm program, and IEEE 754 bit-field decoding (`15213.0f`, denormals, `NaN`, round-to-even).
- Lectures 2.1–5: `iomanip` formatting traces, EVN electricity & income tax worked solutions, Play Golf decision tree, `while`/`do...while`/`for` loop traces, call-stack value/reference traces, C-string exercises, 2D matrix rotations, and `struct` padding/Shop Management helpers.
- Lectures 7.1–10: RAM cell/endianness tracing, dynamic `DynItem` shop management, singly/ordered/doubly/circular linked-list operations (`search4X`, `removeAllXs2`, `findX`), linked & array `Stack`/`Queue` traces, and binary `Output.bin` / `FixedItem` seeking & BMP header parsing.
- Topics 1–5: $2^{53}$ `double` precision/overflow guards, $2^n$ decision tables & MC/DC testing, harmonic loop bounds & Euclid/binary exponentiation invariants, duplicate-safe lower-bound binary search & array compaction, and `npos`/delayed-commit record parsers.
- Topics 6–10: capacity-doubling potential proofs & RAII ownership, singly/doubly/circular list invariants & Floyd cycle detection, strict stream/EOF parsing & temp-file replacement, circular ring queues / monotonic structures / 0–1 BFS / two-stack amortized proofs, and canonical varints / SCOR v1 binary records / bounded-memory external merge.

## Exam preparation

See [[Courses/CS160/Exam-Preparation|CS160 exam preparation]] for checklists, practice questions with collapsed answers, and a quick-reference formula sheet.

## References

Textbooks (syllabus §7):

- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

Other references (syllabus §7): Bjarne Stroustrup, *The C++ Programming Language*; Trần Đan Thư et al., *Nhập môn lập trình*; Trần Đan Thư et al., *Kỹ thuật lập trình*.
