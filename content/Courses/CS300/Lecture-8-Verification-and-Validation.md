---
title: "Lecture 8 — Software Verification and Validation"
note_id: cs300-lecture-8
lang: en
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "8"
order: 8
sources:
  - "LN08 - Software Verification and Validation.pdf (slides 1–28)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
---

> [!info] How to read this note
> **Source:** `LN08 - Software Verification and Validation.pdf` (S1–S28); slide numbers use PDF page order. Normal paragraphs restate the source. **Supplementary** callouts contain added explanations or examples. All slides were read; administrative/private details and assignment or lab solutions are omitted. The original PDF is not published. **Review:** unreviewed by the owner.

[[Courses/CS300/index|CS300]] · [[Courses/CS300/Lecture-7-UML-and-C4|Previous lecture]] · [[Courses/CS300/Lecture-9-Software-Testing|Next lecture]]

## Overview

Verification and Validation (V&V) is a whole-lifecycle activity, not a testing phase at the end. This lecture distinguishes the goals, then studies inspections, static analysis and dynamic analysis (S1–S28). Lecture 9 develops executable testing in detail.

**Learning objectives:** choose evidence for verification versus validation; explain inspection roles and stages; distinguish static from dynamic analysis; recognize the limits of each technique.

## 1. Verification and validation

**Verification** asks whether the product conforms to its specification: “Are we building the product right?” **Validation** asks whether it satisfies real user needs: “Are we building the right product?” (S3).

V&V spans planning, requirements, design and implementation. Its purposes include discovering defects, assessing usefulness/usability and establishing justified confidence (S4). A specification can itself be wrong, so conformance alone does not settle user value.

> [!note] Supplementary — two checks for the same feature
> Checking that a search endpoint follows the specified filters is verification. Observing whether users can find the material they need addresses validation. The two checks can reveal different problems even when applied to the same feature.

## 2. Static and dynamic evidence

**Static V&V** examines representations without running the program. Inspections apply to requirements, architecture, UI, detailed design and source code. **Dynamic V&V** executes a prototype/program with test data and observes behavior (S5–S8).

Testing can expose defects and support confidence, but a passing sample does not establish their absence. **Testing** reveals failures; **debugging** locates and repairs the underlying defects (S8–S9). Inspections and tests complement one another (S11–S12).

## 3. Software inspections

Inspections are systematic reviews intended to find omissions, inconsistencies, logic errors, coding-standard violations and potential performance/security problems. They do not require an executable system (S11–S13).

The process is **planning → overview → individual preparation → inspection meeting → rework → follow-up** (S14). Individual preparation matters: participants examine the artifact before meeting; rework fixes findings, and follow-up checks their resolution.

| Role | Responsibility (S15) |
| --- | --- |
| Author | Produces the artifact and fixes defects |
| Inspector | Finds errors, omissions and inconsistencies |
| Reader | Presents the artifact during the meeting |
| Scribe/recorder | Records findings and results |
| Moderator | Organizes/facilitates the process and reports outcomes |

Checklists focus attention on likely, language-dependent mistakes: conditional correctness, terminating loops, balanced blocks, complete case handling and required breaks (S16).

> [!note] Supplementary — review a requirement before running code
> “Only registered readers may save a reference” invites questions about the unregistered path, session expiry and the expected refusal behavior. Recording such gaps is an inspection finding; no executable implementation is needed.

## 4. Automated static analysis

A static analyzer processes program text and flags suspicious conditions. It assists inspections rather than replacing human judgment (S18).

S19–S20 distinguish **control-flow** analysis (unreachable code, unusual loop entry/exit), **data-use** analysis (uninitialized/unused values), **interface** consistency, **information-flow** dependencies and **path** analysis. The latter two can generate substantial information requiring selective review.

> [!note] Supplementary — a wording issue in S19
> S19 lists variables “written twice without an intervening assignment.” A write is itself an assignment in the usual example. A useful review question is whether an earlier value is overwritten **before being read**. Treat this as clarification of a confusing sentence, not a verbatim rule from the slide.

S21 argues that language/compiler checking changes the value of particular static checks. It compares C with Java/C#; this is about overlap with compiler diagnostics, not a guarantee that strongly typed programs need no static analysis.

## 5. Dynamic analysis

Dynamic analysis runs an executable, often instrumented, to observe memory behavior, executed paths, timing and thread interactions. The workflow is **instrument → execute → collect → analyze** (S23–S25).

| Technique | Evidence | Example tools/categories in S26 |
| --- | --- | --- |
| Coverage | Statements/branches actually executed | gcov, JaCoCo |
| Memory checking | Invalid accesses, leaks, use-after-free | Valgrind, AddressSanitizer |
| Profiling | Runtime cost and resource hotspots | gprof, perf |
| Fuzzing | Failures under generated/mutated inputs | AFL, libFuzzer |
| Concurrency checking | Races and deadlocks | ThreadSanitizer |
| Runtime assertions | Violations of specified invariants | Assertions/contracts |

Static checks can inspect code without triggering a path but may report false positives or miss runtime context. Dynamic checks supply evidence about actual execution but cover only the inputs, paths and environments observed (S24). Instrumentation adds overhead and may affect timing (S25).

> [!note] Supplementary — combine evidence rather than replacing it
> A static warning about a possible invalid access prompts review. A dynamic failure on one input supplies a concrete reproduction. A later passing test confirms that reproduction no longer fails, but does not prove every related path safe.

## Common misconceptions and important distinctions

- Verification is not synonymous with static analysis; tests can also verify conformance.
- Validation is not limited to a final acceptance test.
- An inspection meeting without preparation omits a key process step.
- A warning is not automatically a demonstrated runtime failure.
- No observed failure is not evidence of complete path coverage.

## Summary

V&V combines reviews, automated static checks and executable evidence. Choose each technique for the questions it can answer and document what remains unobserved.

## Review questions

1. Can a product pass verification but fail validation?
2. Why inspect requirements when there is no code yet?
3. What is the purpose of follow-up after rework?
4. Why does a clean dynamic-analysis run have limited scope?

> [!question]- Short answers
> 1. Yes: it may satisfy a specification that does not meet real user needs.
> 2. Requirements defects can be found before they propagate into design and implementation.
> 3. Confirm that recorded findings were resolved appropriately.
> 4. It observed only the executed inputs, paths and environment, and instrumentation itself can affect execution.

## References

- `LN08 - Software Verification and Validation.pdf`, S1–S28 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
