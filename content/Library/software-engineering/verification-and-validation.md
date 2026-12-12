---
title: Lecture 8 — Software Verification and Validation
note_id: software-engineering-verification-and-validation
lang: en
type: article
order: 8
sources:
  - Software Verification and Validation (local teaching source) (slides 1–28)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 8
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** Lecture slides `Software Verification and Validation (local teaching source)` (28 slides). **(S19)** means "slide 19". The peer-review practice (S28) is described but not carried out.
> - **Lecture vs. extra help.** Plain paragraphs explain what the slides say. Blocks titled **Supplementary** add examples that are not on the slides; the static-analysis example was compiled with clang 18 and its real warnings are shown. **Exam focus** lists what an exam is likely to ask.
> - **Status.** Not yet reviewed line by line by the owner.

[[Library/software-engineering/uml-and-c4|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-testing|Next lecture]]

## Why this lecture matters

How do you know the software you built is any good? Two different questions hide here: does the software do what its **specification** says, and is it what the **users actually need**? A program can follow its specification perfectly and still be useless if the specification was wrong. This lecture names the two questions **verification** and **validation** (V&V), and introduces the four families of techniques that answer them: **testing** (running the program), **inspections** (people reading documents and code), **automated static analysis** (tools reading code without running it) and **dynamic analysis** (tools watching the program run). It prepares [[Library/software-engineering/software-testing|Lecture 9]] on testing.

**Roadmap.**

1. Verification vs validation, and the V&V process (§1).
2. Software testing vs debugging (§2).
3. Software inspections (§3).
4. Automated static analysis (§4).
5. Dynamic analysis (§5).

**Before you start:** [[Library/software-engineering/introduction|Lecture 1]] (validation as a process activity) and [[Library/software-engineering/requirements-engineering|Lecture 5]] (requirements validation and reviews).

## 1. Verification and validation

Boehm's two questions (S1, S3):

| | Verification | Validation |
| --- | --- | --- |
| Question | "Are we building the **product right**?" | "Are we building the **right product**?" |
| Meaning | the software conforms to its **specification** | the software does what users **really need** |

V&V is a **whole life-cycle process**: it is applied at every stage, from requirements engineering and planning through analysis and design to implementation (S4). Its principal objectives (S4): **discover defects**, **assess** whether the software is useful and usable, and **establish confidence** in it.

**Static and dynamic V&V** (S5):

| | Software inspections | Software testing |
| --- | --- | --- |
| Type | **static** V&V | **dynamic** V&V |
| Approach | static analysis | dynamic execution |
| Method | review of representations (documents, models, code) | running with test data |
| Focus | discovering problems | observing behaviour and finding defects |

**Where each applies** (S6): inspections can be applied to **any artifact** (requirements specification, architecture, UI design, detailed design, source code, other artifacts); testing needs something **executable** (a prototype or the program).

> [!note] Supplementary — two checks for the same feature
> Specification: "a member may borrow at most 5 books". **Verification**: a test borrows a 6th book and checks that the system refuses. **Validation**: the librarians try the system and confirm that 5 is really the limit they want, and that the refusal message makes sense to members.

> [!question]- Check yourself — V&V
> - "The report shows totals exactly as the spec defines them, but managers wanted per-region figures." Did verification or validation fail? *Validation: the product is built right but it is not the right product (S3).*
> - Can you test a requirements document? Can you inspect it? *You cannot test it (nothing to execute); you can inspect it (S6).*

## 2. Software testing

**Testing** checks software to **detect defects** and **establish confidence** in it; it is used together with static verification for full V&V coverage (S8). Dijkstra's point (S8): **testing can reveal the presence of defects, not their absence**.

**Testing vs debugging** (S9):

| | Testing | Debugging |
| --- | --- | --- |
| Goal | establish that defects **exist** | **locate and repair** them |
| Who | developers, testers, customers, … | mainly developers |

## 3. Software inspections

**Inspections** examine a representation of the system **without executing it** (S11). They reduce errors and project risk, apply to many representations, find defects without execution, and detect anomalies (S11). **Inspections and testing are complementary**, not opposing: both should be used; inspections can check conformance with a specification (S12).

**Program inspections** are a formalized approach to document reviews, intended explicitly for **defect detection** (S13). They look for logical errors, anomalies in the code, coding-standard violations, and potential performance or security problems (S13).

**The inspection process** (S14):

```mermaid
flowchart LR
  A[Planning] --> B[Overview] --> C[Individual preparation] --> D[Inspection meeting] --> E[Rework] --> F[Follow-up]
```

**Roles** (S15):

| Role | Responsibility |
| --- | --- |
| **Author** | produced the program or document; fixes the defects |
| **Inspector** | finds errors, omissions and inconsistencies |
| **Reader** | presents the code or document at the meeting |
| **Scribe / recorder** | records the results of the meeting |
| **Moderator** | manages the process and facilitates; reports results to the chief moderator |

**Checklists** of common errors drive the inspection; they depend on the programming language (S16). Examples: is each condition correct? is each loop certain to terminate? are compound statements correctly bracketed? in case statements, are all cases handled? is a `break` included after each case when required?

> [!note] Supplementary — review a requirement before running code
> Reviewers reading "the system shall respond quickly" can flag it as unverifiable before any code exists. An inspection is therefore cheaper than a test for this defect: the earlier a defect is found, the cheaper the fix (compare [[Library/software-engineering/requirements-engineering|Lecture 5]], S39).

> [!question]- Check yourself — inspections
> - Name the six steps of an inspection. *Planning, overview, individual preparation, inspection meeting, rework, follow-up (S14).*
> - Who fixes the defects found in an inspection, and who records them? *The author fixes; the scribe records (S15).*

## 4. Automated static analysis

**Static analyzers** are tools that **parse the program text** and try to discover potentially erroneous conditions; they are very effective as an **aid** to inspections, a **supplement but not a replacement** (S18).

Five stages (S19–S20):

| Stage | What it finds |
| --- | --- |
| **Control flow analysis** | loops with multiple exit or entry points, **unreachable code** |
| **Data use analysis** | **uninitialized variables**, variables written twice without an intervening use, variables **declared but never used** |
| **Interface analysis** | inconsistencies between routine declarations and their use |
| **Information flow analysis** | the dependencies of output variables; highlights information for inspection, does not detect anomalies itself |
| **Path analysis** | the paths through the program and the statements executed on each; useful in reviews |

The last two produce vast amounts of information and must be used with care (S20).

Static analysis is **particularly valuable for C** (weak typing: many errors go unnoticed by the compiler) and **less cost-effective for Java or C#** (strong type checking already catches many errors) (S21).

> [!note] Supplementary — a wording issue in S19
> "Variables written twice without an intervening assignment" is better read as "written twice **without an intervening read**": the first value is overwritten before anyone uses it, which usually signals a mistake.

> [!example]- Supplementary — what a static analyzer reports (run with clang 18)
> ```cpp
> #include <iostream>
>
> int discount(int price) {
>     int rate;              // declared but not initialized
>     int unused = 0;        // declared but never used
>     if (price > 100) {
>         rate = 10;
>     }
>     return price * rate / 100;   // rate may be uninitialized here
>     std::cout << "done\n";       // unreachable
> }
>
> int main() {
>     std::cout << discount(200) << "\n";
> }
> ```
>
> `clang++ -std=c++17 -Wall -Wextra -Wunreachable-code -c sa.cpp` prints, without running the program:
>
> ```text
> sa.cpp:5:9: warning: unused variable 'unused' [-Wunused-variable]
> sa.cpp:10:15: warning: code will never be executed [-Wunreachable-code]
> sa.cpp:6:9: warning: variable 'rate' is used uninitialized whenever 'if' condition is false [-Wsometimes-uninitialized]
> ```
>
> These are the data use analysis (unused, uninitialized) and control flow analysis (unreachable) findings of S19. A test calling only `discount(200)` would pass and never reveal the uninitialized `rate`; the analyzer considers every path.

## 5. Dynamic analysis

**Dynamic analysis** analyses a program **by executing it** and observing how it actually behaves (S23): it runs the real program, usually with test inputs and often an instrumented build, and observes memory use, executed paths, timing and thread interactions. It **only sees what is executed**, so its results are only as good as the inputs (S23).

**Static vs dynamic analysis** (S24):

| | Static analysis | Dynamic analysis |
| --- | --- | --- |
| When | without running the program | while the program runs |
| Needs | source code or other representations | an executable plus test inputs |
| Strengths | can consider all paths; finds issues early | real behaviour; findings are actual failures |
| Limitations | false positives; misses runtime-only problems | covers only the paths executed |

How it works (S25): **instrument** (add probes via compiler flags or a runtime tool) → **execute** (run with tests or generated inputs) → **collect** (traces: coverage, memory accesses, timings, events) → **analyse** (report defects, hotspots, untested code). Instrumentation slows the program, so it is run during testing, not in production (S25).

Techniques and tools (S26):

| Technique | Finds | Tools |
| --- | --- | --- |
| Coverage analysis | which statements and branches the tests executed | gcov, JaCoCo |
| Memory error detection | leaks, buffer overflows, use of freed memory | Valgrind, AddressSanitizer |
| Profiling | where time and memory are spent | gprof, perf |
| Fuzzing | crashes triggered by random or mutated inputs | AFL, libFuzzer |
| Concurrency checking | data races and deadlocks | ThreadSanitizer |
| Runtime assertion checking | violated assertions and invariants | assert, contracts |

> [!note] Supplementary — combine evidence rather than replacing it
> Inspections find a wrong requirement; static analysis finds an uninitialized variable on a path no test reaches; testing and dynamic analysis find the crash that really happens with real inputs. None of them alone proves the software correct.

> [!question]- Check yourself — analysis
> - A memory leak appears only after the server runs for hours. Static or dynamic analysis? Which tool family? *Dynamic; memory error detection such as Valgrind or AddressSanitizer (S26).*
> - Why is static analysis worth more for C than for Java? *C's weak typing lets many errors through the compiler; Java's strong typing already catches many (S21).*
> - Give one limitation of each kind of analysis. *Static: false positives, misses runtime-only problems; dynamic: sees only executed paths (S24).*

## Exam focus

> [!tip] What an exam is likely to ask
> - **Verification vs validation**: the two questions and an example of each (S1, S3).
> - **V&V objectives** and why it covers the whole life cycle (S4).
> - **Static vs dynamic V&V**; which artifacts each can be applied to (S5–S6).
> - **Testing**: purpose; "presence, not absence"; **testing vs debugging** (S8–S9).
> - **Inspections**: purpose, what they find, the **six-step process**, the **five roles**, checklists; inspections vs testing (S11–S16).
> - **Static analysis**: the **five stages** and what each finds; aid not replacement; C vs Java (S18–S21).
> - **Dynamic analysis**: how it works, **static vs dynamic** comparison table, the six techniques with a tool each (S23–S26).

## Common misconceptions and important distinctions

- **Verification ≠ validation**: conforms to the spec vs meets real needs (S3).
- **Passing tests do not prove there are no defects** (S8).
- **Testing ≠ debugging**: finding that defects exist vs locating and fixing them (S9).
- **Inspections and testing complement each other** (S12).
- **Static analysis supplements, not replaces, inspections** (S18).
- **Static analysis can raise false positives; dynamic analysis can miss unexecuted paths** (S24).
- **Inspections apply to documents and designs; testing needs something executable** (S6).

## Summary

| Topic | Key point | Slides |
| --- | --- | --- |
| V&V | product right (verification) vs right product (validation) | S1–S3 |
| Process | whole life cycle; find defects, assess usefulness, build confidence | S4 |
| Static vs dynamic | inspections review representations; testing executes | S5–S6 |
| Testing | reveals presence of defects, not absence; ≠ debugging | S8–S9 |
| Inspections | formal defect-finding review; process, roles, checklists | S11–S16 |
| Static analysis | control flow, data use, interface, information flow, path | S18–S21 |
| Dynamic analysis | instrument, execute, collect, analyse; coverage, memory, profiling, fuzzing, concurrency, assertions | S23–S26 |

## Key terms

| Term | Plain meaning |
| --- | --- |
| **verification** | checking the software matches its specification |
| **validation** | checking the software meets the users' real needs |
| **static V&V** | checking without running: reviews, inspections, static analysis |
| **dynamic V&V** | checking by running: testing, dynamic analysis |
| **defect** | a flaw in the software that can cause it to fail |
| **debugging** | locating and repairing a defect |
| **inspection** | a formal team review of a document or code to find defects |
| **moderator / scribe** | runs the inspection / records its results |
| **static analyzer** | a tool that reads source code to flag likely errors |
| **instrumentation** | adding probes to a program so its execution can be measured |
| **coverage** | which statements or branches the tests executed |
| **fuzzing** | testing with random or mutated inputs to trigger crashes |

## Review questions

1. State the verification and validation questions, and give an example where verification succeeds but validation fails.
2. What are the principal objectives of V&V?
3. Compare static and dynamic V&V. Which artifacts can each handle?
4. Explain "testing can reveal the presence of defects, not their absence".
5. Distinguish testing from debugging.
6. Describe the inspection process and the five roles.
7. Give four items of an inspection checklist.
8. Name the five stages of static analysis and what two of them detect.
9. Why is static analysis more valuable for C than for Java?
10. Compare static and dynamic analysis and name three dynamic analysis techniques with a tool each.

> [!question]- Short answers
> 1. "Are we building the product right?" / "Are we building the right product?"; e.g. a report that follows the spec exactly while managers needed different figures (S3).
> 2. Discover defects, assess whether the software is useful and usable, establish confidence (S4).
> 3. Static: review representations without execution, any artifact; dynamic: execute with test data, needs something executable (S5–S6).
> 4. A failing test shows a defect exists; passing tests only show none was found by those tests (S8).
> 5. Testing establishes that defects exist (many people); debugging locates and repairs them (mainly developers) (S9).
> 6. Planning, overview, individual preparation, meeting, rework, follow-up; author, inspector, reader, scribe, moderator (S14–S15).
> 7. Correct conditions; loops terminate; compound statements bracketed; all cases handled; `break` after each case where required (S16).
> 8. Control flow (unreachable code, multiple entries/exits), data use (uninitialized or unused variables), interface, information flow, path (S19–S20).
> 9. C's weak typing lets many errors pass the compiler; Java's strong type checking catches many already (S21).
> 10. Static: no execution, all paths, early, false positives; dynamic: real behaviour, only executed paths. Coverage (gcov), memory errors (Valgrind), profiling (perf) (also fuzzing with AFL, concurrency with ThreadSanitizer) (S24, S26).

## References

- Lecture slides: `Software Verification and Validation (local teaching source)`, Software Engineering Foundations Elements of Software Engineering (course material, not published).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 8.

[[Library/software-engineering/uml-and-c4|Previous lecture]] · [[Library/software-engineering/index|Software Engineering Foundations]] · [[Library/software-engineering/software-testing|Next lecture]]
