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
modified: 2026-12-09
content_status: complete
review_status: unreviewed
tags: [cs160, course]
publish: true
---

> [!info] Status
> Course structure taken from the course syllabus (`APCS_CS160_Course syllabus_2025.pdf`). Lecture notes exist for all 23 CS160 slide decks in the course folder (`CS160_Week*.pdf` and `CS160_Topic*_Updated.pdf`). New to programming? Start with the **Reading order** below.

## Course overview

CS160 introduces problem solving by programming in **C++** (syllabus §2). It covers programming fundamentals — data types, repetition, input/output, flow of control — and complex structures such as structs, arrays and functions. It then moves to dynamic data structures: dynamically allocated arrays, linked lists (singly, doubly and circular), stacks and queues, and storing data in text and binary files. Students also practise presenting ideas in English and working in teams.

## Learning objectives

Course goals (syllabus §3):

- **G1** — Work independently or cooperate with other group members to solve programming problems.
- **G2** — Distinguish programming terminology and express ideas in English.
- **G3** — Demonstrate understanding of fundamental and complex structures: standard input/output, selection and repetition, functions, strings, arrays, structs, dynamically allocated arrays, linked lists, stacks, queues and files.
- **G4** — Write well-organized C++ programs with fundamental and complex structures to solve problems.

## Table of contents

Topics follow the syllabus teaching plan (§5). The course folder contains two slide series: the weekly lectures `CS160_Week*.pdf` (Weeks 1–10a) and the updated topic decks `CS160_Topic*_Updated.pdf` (Topics 1–10). Matching decks to syllabus topics **by their titles** is an inference, not stated in the syllabus.

| # | Topic (syllabus) | Slide deck(s) | Notes |
| --- | --- | --- | --- |
| 1 | Introduction to computer science: problem solving, algorithms, programming with C++ (variables, statements, program structure, standard I/O) | `CS160_Week1.pdf`, `CS160_Week1b.pdf`, `CS160_Week2.pdf`, `CS160_Topic1_Updated.pdf` | [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms\|Lecture 1.1]], [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation\|Lecture 1.2]], [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics\|Lecture 1.3]], [[Courses/CS160/Topic-1-Values-Types-and-Representation\|Topic 1]] |
| 2 | Inputs and outputs: formatting and text files | `CS160_Week2b.pdf`, `CS160_Topic8_Updated.pdf` | [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files\|Lecture 2.1]], [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input\|Topic 8]] |
| 3 | Selective execution (operator precedence, if) and repetition (while, do…while, for) | `CS160_Week3a.pdf`, `CS160_Week3b.pdf`, `CS160_Topic2_Updated.pdf`, `CS160_Topic3_Updated.pdf` | [[Courses/CS160/Lecture-3-1-Conditional-Statements\|Lecture 3.1]], [[Courses/CS160/Lecture-3-2-Repetition-and-Loops\|Lecture 3.2]], [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic\|Topic 2]], [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants\|Topic 3]] |
| 4 | Functions and structures | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic5_Updated.pdf` | [[Courses/CS160/Lecture-4-Functions-and-Strings\|Lecture 4]], [[Courses/CS160/Lecture-5-Arrays-and-Structs\|Lecture 5]], [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Topic 5]] |
| 5 | Character strings and arrays | `CS160_Week4.pdf`, `CS160_Week5.pdf`, `CS160_Topic4_Updated.pdf`, `CS160_Topic5_Updated.pdf` | [[Courses/CS160/Lecture-4-Functions-and-Strings\|Lecture 4]], [[Courses/CS160/Lecture-5-Arrays-and-Structs\|Lecture 5]], [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Topic 4]], [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Topic 5]] |
| 6 | Arrays (cont.); midterm review | `CS160_Topic4_Updated.pdf` | [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Topic 4]] |
| 7 | Pointers and dynamic memory allocation | `CS160_Week7a.pdf`, `CS160_Week7b.pdf`, `CS160_Topic6_Updated.pdf` | [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory\|Lecture 7.1]], [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Lecture 7.2]], [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership\|Topic 6]] |
| 8 | Linked lists (singly, doubly, circular) | `CS160_Week7b.pdf`, `CS160_Week8.pdf`, `CS160_Topic7_Updated.pdf` | [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|Lecture 7.2]], [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular\|Lecture 8]], [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants\|Topic 7]] |
| 9 | Stack and queue | `CS160_Week9.pdf`, `CS160_Topic9_Updated.pdf` | [[Courses/CS160/Lecture-9-Stack-and-Queue\|Lecture 9]], [[Courses/CS160/Topic-9-Stacks-and-Queues\|Topic 9]] |
| 10 | Binary files; review | `CS160_Week10a.pdf`, `CS160_Topic10_Updated.pdf` | [[Courses/CS160/Lecture-10-Binary-Files\|Lecture 10]], [[Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats\|Topic 10]], [[Courses/CS160/Exam-Preparation\|Exam preparation]] |

## Reading order

New to programming? Read in this order. The **weekly lectures** (Lecture 1.1 … 10) follow the slides taught in class; read each one first. The **Topic** notes come from the updated topic decks: they go over the same ideas again with core points, explorations and lab exercises, so read each one right after its lecture. The pairing is inferred from the deck titles.

| Step | Read first | Then | What you learn |
| --- | --- | --- | --- |
| 1 | [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms\|Lecture 1.1]] → [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation\|1.2]] → [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics\|1.3]] | [[Courses/CS160/Topic-1-Values-Types-and-Representation\|Topic 1]] | how a computer stores data; your first C++ program; variables and types |
| 2 | [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files\|Lecture 2.1]] | — | reading input, formatting output, simple text files |
| 3 | [[Courses/CS160/Lecture-3-1-Conditional-Statements\|Lecture 3.1]] | [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic\|Topic 2]] | making decisions with `if` and `switch` |
| 4 | [[Courses/CS160/Lecture-3-2-Repetition-and-Loops\|Lecture 3.2]] | [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants\|Topic 3]] | repeating work with loops |
| 5 | [[Courses/CS160/Lecture-4-Functions-and-Strings\|Lecture 4]] → [[Courses/CS160/Lecture-5-Arrays-and-Structs\|Lecture 5]] | [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data\|Topic 4]] → [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts\|Topic 5]] | functions, strings, arrays and `struct` |
| 6 | [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory\|Lecture 7.1]] → [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists\|7.2]] | [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership\|Topic 6]] | pointers, `new`/`delete`, dynamic arrays |
| 7 | [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular\|Lecture 8]] | [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants\|Topic 7]] | linked lists |
| 8 | — | [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input\|Topic 8]] | text files again, now with careful input checking (builds on Lecture 2.1) |
| 9 | [[Courses/CS160/Lecture-9-Stack-and-Queue\|Lecture 9]] | [[Courses/CS160/Topic-9-Stacks-and-Queues\|Topic 9]] | stacks and queues |
| 10 | [[Courses/CS160/Lecture-10-Binary-Files\|Lecture 10]] | [[Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats\|Topic 10]] | binary files |
| 11 | [[Courses/CS160/Exam-Preparation\|Exam preparation]] | | checklists and practice questions for the whole course |

## Lecture notes

### Weekly lectures (`CS160_Week*`)

- [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Lecture 1.1 — Introduction to Computer Systems, Memory, and Storage]]
- [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Lecture 1.2 — Programming Concepts, Algorithms, and First C++ Program]]
- [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3 — C++ Overview, Variables, Data Types, and Basic I/O]]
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

### Updated topics (`CS160_Topic*_Updated`)

- [[Courses/CS160/Topic-1-Values-Types-and-Representation|Topic 1 — Values, Types, Input, and Representation]]
- [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Topic 2 — Decisions, Boolean Logic, Policy Rules, and Tests]]
- [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Topic 3 — Repeated Computation: Loops, Invariants, Termination, and Cost]]
- [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Topic 4 — Arrays and Indexed Data]]
- [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Topic 5 — Strings, Functions, and Contracts]]
- [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Topic 6 — Dynamic Arrays, Pointers, Lifetime, and Ownership]]
- [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Topic 7 — Linked Lists and Structural Invariants]]
- [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Topic 8 — Text Files, Streams, Validation, and Persistence]]
- [[Courses/CS160/Topic-9-Stacks-and-Queues|Topic 9 — Stacks and Queues]]
- [[Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats|Topic 10 — Binary Files and Portable Formats]]

## Exercises and worked examples

Each note has small "Check yourself" questions, step-by-step traces, and worked answers to the exercises shown in the lecture, in collapsed **Supplementary** boxes. Every C++ program in the notes is compiled and run with `g++ -std=c++17`, and its real output is shown. Lab sheets and project or exam solutions are not published.

## Exam preparation

See [[Courses/CS160/Exam-Preparation|CS160 exam preparation]] for checklists, practice questions with collapsed answers, and a quick-reference sheet.

## References

Textbooks (syllabus §7):

- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

Other references (syllabus §7): Bjarne Stroustrup, *The C++ Programming Language*; Trần Đan Thư et al., *Nhập môn lập trình*; Trần Đan Thư et al., *Kỹ thuật lập trình*.
