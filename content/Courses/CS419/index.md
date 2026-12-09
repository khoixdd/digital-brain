---
title: "CS419 — Introduction to Information Retrieval"
note_id: cs419
lang: en
type: course
course: CS419
semester: 2026-2027-HK1
sources:
  - "APCS_CS419.pdf (course syllabus)"
created: 2026-12-08
modified: 2026-12-08
content_status: draft
review_status: unreviewed
tags: [cs419, course]
publish: true
---

> [!info] Status
> Course structure taken from the course syllabus (`APCS_CS419.pdf`). Lecture notes have been written for all 14 available slide decks (including the 2026 special-topic decks and seminar deck). Syllabus sessions without a dedicated slide deck (S02, S07, S09, S12, S15) remain marked `no slide deck available`.

## Course overview

CS419 develops the skills to understand and build information retrieval systems (syllabus §2). Through lectures and in-class exercises that build search systems, students study methods for developing search algorithms (for text and images), designing interfaces for search systems, and reading and analysing English articles.

## Learning objectives

Course goals (syllabus §3):

- **G1** — Understand and describe text retrieval algorithms.
- **G2** — Understand and describe image retrieval algorithms.
- **G3** — Understand and describe search systems.
- **G4** — Self-learn and update knowledge.
- **G5** — Work effectively in teams and present.

Course outcomes (syllabus §4) span understanding IR definitions (G1.1), evaluation measures (G1.2), text retrieval algorithms (G1.3), visual features (G2.1), image retrieval algorithms (G2.2), interactive search systems (G3.1), search interface design (G3.2), reading English materials and self-learning (G4.1–G4.2), and communication and critical thinking (G5.1–G5.2).

## Table of contents

Sessions follow the syllabus teaching plan (§5). Because several slide filenames differ from the syllabus session titles, the mapping from slide decks to syllabus sessions is inferred from titles and topics.

| Session | Topic (syllabus) | Slide deck(s) | Notes |
| --- | --- | --- | --- |
| S01 | Course introduction | `CS419-w1-Introduction.pdf` | [[Courses/CS419/Lecture-1-Introduction\|Lecture 1]] |
| S02 | Web crawling | no slide deck available | — |
| S03–S04 | Boolean retrieval; bag of words | `CS419-w2-Boolean-VectorSpace.pdf` | [[Courses/CS419/Lecture-2-Boolean-and-Vector-Space-Retrieval\|Lecture 2]] |
| S05 | Local features | `CS419-w3-Local Features.pdf` | [[Courses/CS419/Lecture-3-1-Local-Features\|Lecture 3.1]] |
| S06 | Bag of visual features | `CS419-w3-Bag of Features.pdf` | [[Courses/CS419/Lecture-3-2-Bag-of-Visual-Features\|Lecture 3.2]] |
| S07 | Index construction | no slide deck available | — |
| S08 | Evaluation of IR systems | `CS419-w4-Evaluation.pdf` | [[Courses/CS419/Lecture-4-Evaluation-of-IR-Systems\|Lecture 4]] |
| S09 | Text retrieval systems | no slide deck available (see also Seminar) | — |
| S10 | Image retrieval systems | `CS419-w5-Feature Matching.pdf`, `CS419-w5-Landmark Retrieval.pdf` | [[Courses/CS419/Lecture-5-1-Feature-Matching\|Lecture 5.1]], [[Courses/CS419/Lecture-5-2-Landmark-Retrieval\|Lecture 5.2]] |
| S11 | Image encoding | `Image_Encoding.pdf` | [[Courses/CS419/Lecture-6-Image-Encoding\|Lecture 6]] |
| S12 | Interface design | no slide deck available | — |
| S13–S14 | Query operations; interactive search | `CS419-w8-Interactive Search.pdf`, `CS419 - 2026 - Interactive Search  Relevance Feedback for Multimedia Retrieval.pdf` | [[Courses/CS419/Lecture-7-1-Interactive-Search\|Lecture 7.1]], [[Courses/CS419/Lecture-7-2-Interactive-Search-and-Relevance-Feedback\|Lecture 7.2]] |
| S15 | Review | no slide deck available | [[Courses/CS419/Exam-Preparation\|Exam preparation]] |
| Special | Composed image retrieval (2026) | `CS419 - 2026 - Composed Image Retrieval.pdf` | [[Courses/CS419/Lecture-8-1-Composed-Image-Retrieval\|Lecture 8.1]] |
| Special | Sketch-based image retrieval (2026) | `CS419 - 2026 - Sketch-Based Image Retrieval.pdf` | [[Courses/CS419/Lecture-8-2-Sketch-Based-Image-Retrieval\|Lecture 8.2]] |
| Special | Knowledge graphs & RAG (2026) | `CS419 - 2026 - Knowledge Graphs  Retrieval-Augmented Generation.pdf` | [[Courses/CS419/Lecture-8-3-Knowledge-Graphs-and-RAG\|Lecture 8.3]] |
| Seminar | Lexical search vs. vector search | `CS419-Seminar-Lexical-vs-Vector-Search.pdf` | [[Courses/CS419/Lecture-9-Lexical-vs-Vector-Search\|Lecture 9]] |

## Lecture notes

- [[Courses/CS419/Lecture-1-Introduction|Lecture 1 — Introduction to Information Retrieval]]
- [[Courses/CS419/Lecture-2-Boolean-and-Vector-Space-Retrieval|Lecture 2 — Boolean Retrieval and the Vector Space Model]]
- [[Courses/CS419/Lecture-3-1-Local-Features|Lecture 3.1 — Local Features]]
- [[Courses/CS419/Lecture-3-2-Bag-of-Visual-Features|Lecture 3.2 — Bag of Visual Features]]
- [[Courses/CS419/Lecture-4-Evaluation-of-IR-Systems|Lecture 4 — Evaluation of IR Systems]]
- [[Courses/CS419/Lecture-5-1-Feature-Matching|Lecture 5.1 — Feature Matching]]
- [[Courses/CS419/Lecture-5-2-Landmark-Retrieval|Lecture 5.2 — Landmark Retrieval]]
- [[Courses/CS419/Lecture-6-Image-Encoding|Lecture 6 — Image Encoding]]
- [[Courses/CS419/Lecture-7-1-Interactive-Search|Lecture 7.1 — Interactive Search with Relevance Feedback]]
- [[Courses/CS419/Lecture-7-2-Interactive-Search-and-Relevance-Feedback|Lecture 7.2 — Interactive Search & Relevance Feedback for Multimedia Retrieval]]
- [[Courses/CS419/Lecture-8-1-Composed-Image-Retrieval|Lecture 8.1 — Composed Image Retrieval]]
- [[Courses/CS419/Lecture-8-2-Sketch-Based-Image-Retrieval|Lecture 8.2 — Sketch-Based Image Retrieval]]
- [[Courses/CS419/Lecture-8-3-Knowledge-Graphs-and-RAG|Lecture 8.3 — Knowledge Graphs & Retrieval-Augmented Generation]]
- [[Courses/CS419/Lecture-9-Lexical-vs-Vector-Search|Lecture 9 — Lexical Search vs. Vector Search]]

## Exercises and worked examples

Worked examples, slide-exercise solutions, and runnable Python demonstrations live inside each lecture note (assignment and project solutions are not published):

- Lecture 1: tokenization/normalization and a minimal inverted-index ranked retrieval demo in Python.
- Lecture 2: postings-list `INTERSECT` trace, frequency-ordered Boolean `AND`, and index-time normalized sublinear TF-IDF cosine similarity with accumulators.
- Lecture 3.1: finite-difference gradients, structure-tensor eigenvalues, Harris corner response $R$ on synthetic patches, and SIFT illumination normalization.
- Lecture 3.2: 2D $k$-means visual vocabulary quantization, TF-IDF inverted-file retrieval, and 63-D Spatial Pyramid Matching (`SPM`).
- Lecture 4: Precision@$k$, Recall@$k$, $F_1$, R-Precision, AP, MAP (including the slide-26 two-query exercise), 11-point interpolated P–R, and CG/DCG/IDCG/NDCG.
- Lecture 5.1: Lowe's NNDR, ROC sweep, 2D translation RANSAC, and normalized DLT + homography RANSAC.
- Lecture 5.2: three-stage landmark retrieval (BoVW shortlist, geometric verification, average query expansion).
- Lecture 6: Spatial Pyramid histogram, unit-sphere $L_2^2$ vs. cosine identity, contrastive/triplet/NT-Xent losses, and object-level minimum distance.
- Lecture 7.1: Optimal Query, Standard Rocchio, Ide Regular, Ide "Dec Hi", and pseudo-relevance feedback re-ranking.
- Lecture 7.2: embedding-space Rocchio, residual evaluation (worked slide-79 exercise), AQE vs. $\alpha$QE query drift, $k$-reciprocal filtering, and PicHunter Bayesian updates.
- Lecture 8.1: linear mixing vs. SLERP, CIR recall/AP sensitivity to missing labels (slide 32), and TIRG gated residual composition.
- Lecture 8.2: cross-modal triplet margin alignment across a synthetic sketch–photo domain gap with `Acc@1`, `P@2`, and `mAP`.
- Lecture 8.3: Reciprocal Rank Fusion (worked slide-15 example), hybrid BM25 + dense chunk retrieval, multi-hop KG traversal, and RAG evaluation metrics.
- Lecture 9: BM25 term-frequency saturation ($k_1 = 1.2$), slide-38 RRF table reproduction, and hybrid fusion beating lexical or vector search alone.

## Exam preparation

See [[Courses/CS419/Exam-Preparation|CS419 exam preparation]] for per-lecture checklists, practice questions with collapsed answers, and a formula sheet.

## References

Textbooks (syllabus §7):

- Christopher D. Manning, Prabhakar Raghavan and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008.
- Ricardo Baeza-Yates and Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011.
- Stefan Büttcher, Charles Clarke and Gordon Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (credited on the visual feature, matching, landmark, encoding, and interactive search slides).
