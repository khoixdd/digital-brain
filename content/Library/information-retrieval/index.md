---
title: Information Retrieval
note_id: subject-information-retrieval
lang: en
type: subject
sources:
  - Information Retrieval syllabus (local source) (course syllabus)
created: 2026-12-08
modified: 2026-12-12
content_status: draft
review_status: unreviewed
tags:
  - information-retrieval
  - course
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Published draft
> This note is incomplete; its original status is retained in the owner-requested restoration.


> [!info] Status
> Course structure taken from the course syllabus (`Information Retrieval syllabus (local source)`). Lecture notes have been written for all 14 available slide decks (including the 2026 special-topic decks and seminar deck). Syllabus sessions without a dedicated slide deck (S02, S07, S09, S12, S15) remain marked `no slide deck available`.

## Course overview

Information Retrieval develops the skills to understand and build information retrieval systems (syllabus §2). Through lectures and in-class exercises that build search systems, students study methods for developing search algorithms (for text and images), designing interfaces for search systems, and reading and analysing English articles.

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
| S01 | Course introduction | `w1-Introduction (local teaching source)` | [[Library/information-retrieval/introduction\|Lecture 1]] |
| S02 | Web crawling | no slide deck available | — |
| S03–S04 | Boolean retrieval; bag of words | `w2-Boolean-Vector Space (local teaching source)` | [[Library/information-retrieval/boolean-and-vector-space-retrieval\|Lecture 2]] |
| S05 | Local features | `w3-Local Features (local teaching source)` | [[Library/information-retrieval/local-features\|Lecture 3.1]] |
| S06 | Bag of visual features | `w3-Bag of Features (local teaching source)` | [[Library/information-retrieval/bag-of-visual-features\|Lecture 3.2]] |
| S07 | Index construction | no slide deck available | — |
| S08 | Evaluation of IR systems | `w4-Evaluation (local teaching source)` | [[Library/information-retrieval/evaluation-of-ir-systems\|Lecture 4]] |
| S09 | Text retrieval systems | no slide deck available (see also Seminar) | — |
| S10 | Image retrieval systems | `w5-Feature Matching (local teaching source)`, `w5-Landmark Retrieval (local teaching source)` | [[Library/information-retrieval/feature-matching\|Lecture 5.1]], [[Library/information-retrieval/landmark-retrieval\|Lecture 5.2]] |
| S11 | Image encoding | `Image Encoding (local teaching source)` | [[Library/information-retrieval/image-encoding\|Lecture 6]] |
| S12 | Interface design | no slide deck available | — |
| S13–S14 | Query operations; interactive search | `w8-Interactive Search (local teaching source)`, `Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source)` | [[Library/information-retrieval/interactive-search\|Lecture 7.1]], [[Library/information-retrieval/interactive-search-and-relevance-feedback\|Lecture 7.2]] |
| S15 | Review | no slide deck available | [[Library/information-retrieval/study-review\|Exam preparation]] |
| Special | Composed image retrieval (2026) | `Composed Image Retrieval (local teaching source)` | [[Library/information-retrieval/composed-image-retrieval\|Lecture 8.1]] |
| Special | Sketch-based image retrieval (2026) | `Sketch-Based Image Retrieval (local teaching source)` | [[Library/information-retrieval/sketch-based-image-retrieval\|Lecture 8.2]] |
| Special | Knowledge graphs & RAG (2026) | `Knowledge Graphs Retrieval-Augmented Generation (local teaching source)` | [[Library/information-retrieval/knowledge-graphs-and-rag\|Lecture 8.3]] |
| Seminar | Lexical search vs. vector search | `Seminar-Lexical-vs-Vector-Search (local teaching source)` | [[Library/information-retrieval/lexical-vs-vector-search\|Lecture 9]] |

## Lecture notes

- [[Library/information-retrieval/introduction|Lecture 1 — Introduction to Information Retrieval]]
- [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2 — Boolean Retrieval and the Vector Space Model]]
- [[Library/information-retrieval/local-features|Lecture 3.1 — Local Features]]
- [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2 — Bag of Visual Features]]
- [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4 — Evaluation of IR Systems]]
- [[Library/information-retrieval/feature-matching|Lecture 5.1 — Feature Matching]]
- [[Library/information-retrieval/landmark-retrieval|Lecture 5.2 — Landmark Retrieval]]
- [[Library/information-retrieval/image-encoding|Lecture 6 — Image Encoding]]
- [[Library/information-retrieval/interactive-search|Lecture 7.1 — Interactive Search with Relevance Feedback]]
- [[Library/information-retrieval/interactive-search-and-relevance-feedback|Lecture 7.2 — Interactive Search & Relevance Feedback for Multimedia Retrieval]]
- [[Library/information-retrieval/composed-image-retrieval|Lecture 8.1 — Composed Image Retrieval]]
- [[Library/information-retrieval/sketch-based-image-retrieval|Lecture 8.2 — Sketch-Based Image Retrieval]]
- [[Library/information-retrieval/knowledge-graphs-and-rag|Lecture 8.3 — Knowledge Graphs & Retrieval-Augmented Generation]]
- [[Library/information-retrieval/lexical-vs-vector-search|Lecture 9 — Lexical Search vs. Vector Search]]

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

See [[Library/information-retrieval/study-review|Information Retrieval exam preparation]] for per-lecture checklists, practice questions with collapsed answers, and a formula sheet.

## References

Textbooks (syllabus §7):

- Christopher D. Manning, Prabhakar Raghavan and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008.
- Ricardo Baeza-Yates and Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011.
- Stefan Büttcher, Charles Clarke and Gordon Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (credited on the visual feature, matching, landmark, encoding, and interactive search slides).
