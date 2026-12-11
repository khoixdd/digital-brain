# Lecture-note progress

Source materials are read from the course folders outside this repository. "Done" means an
English note and a synchronized Vietnamese note exist, `npm run verify` passes, and every code
block in the note has been run. All notes are `review_status: unreviewed` until the owner
checks them against the slides.

Processing order (owner's priority): CS420 → CS160 → CS419 → CS300 → Political Economy → CS418.

## CS420 — Artificial Intelligence

Syllabus: `2025-CS420-Artificial Intelligence-24TT.pdf` (readable). Slides: `AI/slides/`.

| # | Deck | Slides | Status |
| --- | --- | --- | --- |
| 0 | `2025-CS420-Lecture0-IntroductionToAI.pdf` | 39 | done |
| 1.1 | `2025-CS420-Lecture1-P1-SearchProblemFormulation.pdf` | 47 | done |
| 1.2 | `2025-CS420-Lecture1-P2-GlobalSearch.pdf` | 88 | done |
| 1.3 | `2025-CS420-Lecture1-P3-LocalSearch.pdf` | 31 | done |
| 1.4 | `2025-CS420-Lecture1-P4-HeuristicFunctions.pdf` | 22 | done |
| 2.1 | `2025-CS420-Lecture2-P1-Minimax.pdf` | 52 | done |
| 2.2 | `2025-CS420-Lecture2-P2-MCTS.pdf` | 41 | done |
| 3 | `2025-CS420-Lecture3-ConstraintSatisfactionProblems.pdf` | 60 | done |
| 4.1 | `2025-CS420-Lecture4-P1-PL-basedLogicalAgents.pdf` | 90 | done |
| 4.2 | `2025-CS420-Lecture4-P2-FOL-basedLogicalAgents.pdf` | 85 | done |
| 4.3 | `2025-CS420-Lecture4-P3-BayesianNetwork.pdf` | 64 | done |
| 5.1 | `2025-CS420-Lecture5-P1-MachineLearning.pdf` | 24 | done |
| 5.2 | `2025-CS420-Lecture5-P2-ID3.pdf` | 42 | done |
| 6.1 | `2025-CS420-Lecture6-P1-MLP.pdf` | 57 | done |
| 7.1 (site) | `2026-CS420-Lecture5-P4-CNN.pdf` | 38 | done |

**Beginner/exam pass (2026-12-10):** every CS420 lecture note (EN+VI) gained "Why this lecture matters", a roadmap, "Before you start", collapsed "Check yourself" questions with computed answers, an "Exam focus" box and a "Key terms" glossary; the original content (already detailed and checked against the current slide folder: all 14 page counts match) was kept. The exam page gained an "Easily confused pairs" table.

**CNN addition (2026-12-12):** read the syllabus and all 38 slides of the newly available CNN deck, including rendered figures. Added paired beginner notes covering convolution, channels, dilation, pooling, shapes/parameters, receptive fields, activations, classification loss, AlexNet/VGG/ResNet and transfer learning. Three Python programs per language check the S8 trace, a complete forward pass and the worked arithmetic. Updated course navigation, MLP next links and study review. “7.1” is a site reading-order label after MLP, not a source lecture number; the deck filename uses `5-P4`, and its mapping to syllabus §5 is inferred.

Missing (in the syllabus, no deck available): GNN, reinforcement learning, recent advances.

Projects (theory notes only, no solutions; `Courses/CS420/Projects/`):

| # | Source | Status |
| --- | --- | --- |
| P2 | `AI 24TT - Project 2.pdf` (Graph Neural Networks) | done |

Notes on sources:
- Lecture 1.2: slide 24's expansion order lists `e` twice (tree-search variant) while the PQ
  trace on slides 25–34 expands it once; both are explained in the note. The DLS pseudocode
  (slide 49) and the sentence on slide 47 differ by one level; explained in the note.
- Lecture 2.2: the walkthrough's iteration 5 (slide 37) uses the total reward instead of the
  average defined on slide 28, and S2's value 11.18 drops the factor C = 2 (should be 12.35);
  with the slide-28 definition S2, not S1, is selected. Flagged in the note.
- Lecture 4.2: slide 24's second duality example writes IceCream on the right-hand side
  where Broccoli is meant; noted. Quiz 03's sibling rule lacks y ≠ z, so FC derives
  Sibling(John, John); pointed out in the worked answer.
- Lecture 4.3: the alarm CPT on slides 13/21 (0.70, 0.01, 0.70, 0.01) makes Alarm independent
  of Burglary, so P(b | j, m) = P(b); the textbook values (0.95, 0.94, 0.29, 0.001) give 0.284.
  Slide 57's product equals 0.0110, not 0.126. Both flagged in the note.
- Lecture 5.2: slides 28/32 swap AE and IG for Patrons (correct: AE 0.459, IG 0.541, as in
  AIMA §19.3.3); slide 29's Price counts do not match the slide-11 table (correct IG 0.196,
  not 0.23); slide 35's H_cool formula has 2/4 for 1/4. The S17 French leaf is a 2–2
  plurality tie. All flagged in the note; the choice of attribute is unchanged.
- Lecture 6.1: slide 46 prints the tanh denominator as 1 − e^(−bX); it must be 1 + e^(−bX)
  (= a·tanh(bX/2)). The slides mix the error conventions e = Y − Yd (S15, S25–S34) and
  e = Yd − Y (tables on S16/S35, momentum rule on S47); the note explains both. Quiz
  weights use w_kj (output index first) while the derivation uses w_jk.

- CNN (site 7.1): S18 omits the floor needed when the final window is incomplete; the note states the whole-window convention. S23 prints an incorrect general ELU max expression and overstates differentiability for alpha much smaller than 1; the standard piecewise formula is cited and the zero-point condition explained. S24's softmax denominator must sum exponentials. S25's binary cross-entropy needs a negative sign on both weighted log terms. Each correction is explicitly Supplementary and numerically checked. S27's invariance wording and S30's underspecified AlexNet sizing are qualified rather than silently assumed.

## CS160 — Introduction to Computer Science

Syllabus: `APCS_CS160_Course syllabus_2025.pdf` (readable). Two slide series under `slides/`: `CS160_Week*.pdf` and `CS160_Topic*_Updated.pdf`; mapping to syllabus topics is inferred from titles.

Checked against the slide folder on 2026-12-09: page counts match and every slide is cited. The owner removed `week 3-float.pdf`, so the Lecture 1.4 (IEEE 754) note was deleted. `Week_7_Updated.pdf` was renamed `CS160_Topic7_Updated.pdf` with the same content.

**Beginner rewrite (owner's request, 2026-12-09):** every note is being rewritten so that a first-year student with no background can follow it (AGENTS.md, "Writing for beginners"). Column "Rewrite" tracks it. **Owner's priority (2026-12-10):** the weekly lecture decks (`CS160_Week*`) first; the Topic (updated) decks afterwards in a lighter form: theory and exercises, exam-oriented (paper exam), without running every lab or number. Every note gets an "Exam focus" section (likely questions and distinctions). After CS160: the same treatment for CS419, then CS300, then CS420 (all done 2026-12-10); then commit and push (owner approved).

| # | Deck | Slides | Status | Rewrite |
| --- | --- | --- | --- | --- |
| 1.1 | `CS160_Week1.pdf` | 32 | done | done |
| 1.2 | `CS160_Week1b.pdf` | 29 | done | done |
| 1.3 | `CS160_Week2.pdf` | 24 | done | done |
| 2.1 | `CS160_Week2b.pdf` | 41 | done | done |
| 3.1 | `CS160_Week3a.pdf` | 23 | done | done |
| 3.2 | `CS160_Week3b.pdf` | 17 | done | done |
| 4 | `CS160_Week4.pdf` | 43 | done | done |
| 5 | `CS160_Week5.pdf` | 35 | done | done |
| 7.1 | `CS160_Week7a.pdf` | 32 | done | done |
| 7.2 | `CS160_Week7b.pdf` | 39 | done | done |
| 8 | `CS160_Week8.pdf` | 16 | done | done |
| 9 | `CS160_Week9.pdf` | 14 | done | done |
| 10 | `CS160_Week10a.pdf` | 12 | done | done |
| T1 | `CS160_Topic1_Updated.pdf` | 44 | done | done |
| T2 | `CS160_Topic2_Updated.pdf` | 43 | done | done |
| T3 | `CS160_Topic3_Updated.pdf` | 43 | done | done |
| T4 | `CS160_Topic4_Updated.pdf` | 43 | done | done |
| T5 | `CS160_Topic5_Updated.pdf` | 43 | done | done |
| T6 | `CS160_Topic6_Updated.pdf` | 43 | done | done |
| T7 | `CS160_Topic7_Updated.pdf` | 43 | done | done |
| T8 | `CS160_Topic8_Updated.pdf` | 42 | done | done |
| T9 | `CS160_Topic9_Updated.pdf` | 42 | done | done |
| T10 | `CS160_Topic10_Updated.pdf` | 43 | done | done |

## CS419 — Introduction to Information Retrieval

Syllabus: `APCS_CS419.pdf` (readable). Slides: `Slides/` under the IR course folder. Deck names differ from syllabus sessions; mapping inferred.

| # | Deck | Slides | Status |
| --- | --- | --- | --- |
| 1 | `CS419-w1-Introduction.pdf` | 37 | done |
| 2 | `CS419-w2-Boolean-VectorSpace.pdf` | 52 | done |
| 3.1 | `CS419-w3-Local Features.pdf` | 50 | done |
| 3.2 | `CS419-w3-Bag of Features.pdf` | 38 | done |
| 4 | `CS419-w4-Evaluation.pdf` | 38 | done |
| 5.1 | `CS419-w5-Feature Matching.pdf` | 41 | done |
| 5.2 | `CS419-w5-Landmark Retrieval.pdf` | 12 | done |
| 6 | `Image_Encoding.pdf` | 29 | done |
| 7.1 | `CS419-w8-Interactive Search.pdf` | 29 | done |
| 7.2 | `CS419 - 2026 - Interactive Search  Relevance Feedback for Multimedia Retrieval.pdf` | 85 | done |
| 8.1 | `CS419 - 2026 - Composed Image Retrieval.pdf` | 95 | done |
| 8.2 | `CS419 - 2026 - Sketch-Based Image Retrieval.pdf` | 31 | done |
| 8.3 | `CS419 - 2026 - Knowledge Graphs  Retrieval-Augmented Generation.pdf` | 60 | done |
| 9 | `CS419-Seminar-Lexical-vs-Vector-Search.pdf` | 44 | done |

**Beginner/exam pass (2026-12-10):** every CS419 note (EN+VI) gained "Why this lecture matters", a roadmap, "Before you start", collapsed "Check yourself" questions, an "Exam focus" box and a "Key terms" glossary; the original content was kept (already comprehensive and checked against the current slide folder: all 14 page counts match). The exam page gained an "Easily confused pairs" table. VI additions use the course's existing term "truy xuất".

Missing (in the syllabus, no dedicated deck available): S02 Web crawling, S07 Index construction, S09 Text retrieval systems, S12 Interface design, S15 Review (covered by `Exam-Preparation.md`).

## CS300 — Elements of Software Engineering

Syllabus: `CS300 – Elements of Software Engineering - Syllabus.pdf`, read before the decks.
Primary sources: the current semester's `SE/slides/LN01–LN10` (554 slides total).
Each deck was read in PDF order; diagrams and image-only material were additionally rendered
and inspected. Notes are paired EN/VI and remain `review_status: unreviewed`.

| # | Deck | Slides | Status |
| --- | --- | --- | --- |
| 1 | `LN01 - Introduction.pdf` | 62 | done |
| 2 | `LN02 - Software Processes.pdf` | 53 | done |
| 3 | `LN03 - Project Management.pdf` | 57 | done |
| 4 | `LN04 - Software Requirements.pdf` | 36 | done |
| 5 | `LN05 - Requirements Engineering.pdf` | 49 | done |
| 6 | `LN06 - Software Architecture.pdf` | 59 | done |
| 7 | `LN07 - UML and C4 Introduction.pdf` | 52 | done |
| 8 | `LN08 - Software Verification and Validation.pdf` | 28 | done |
| 9 | `LN09 - Software Testing.pdf` | 109 | done |
| 10 | `LN10 - Agile Methods.pdf` | 49 | done |

**LN10 addition (2026-12-11):** added bilingual `Lecture-10-Agile-Methods.md` (EN+VI) from `LN10 - Agile Methods.pdf` (49 slides: Agile Manifesto, XP 12 practices, Scrum concepts/roles/ceremonies, Kanban board/principles/WIP/CFD, suitability, plus a runnable Kanban WIP-limit cycle-time simulation). Updated `CS300/index.md` (mapping Topic 3's Agile portion to LN10, inferred), `Lecture-9` navigation links, and `Exam-Preparation.md`.

**Beginner rewrite (2026-12-10):** the nine CS300 notes (EN+VI) were rewritten from the current slide folder (all page counts match): "Why this lecture matters", roadmap, "Before you start", full lecture content in plain words with tables and Mermaid diagrams, collapsed "Check yourself" questions, "Exam focus", "Key terms" and review questions. Image-only slides were rendered and read. The old Python arithmetic blocks were replaced by verified worked numbers; LN08 has a clang-verified static-analysis example and LN09 a runnable mutation-score example. The exam page gained practice problems with answers and an "Easily confused pairs" table. Labs and project assignments are described, not solved.

A bilingual `Exam-Preparation.md` provides supplementary study prompts and a formula sheet,
without actual exam content or assessment logistics. Course and home navigation are updated.
Dedicated decks for the Gen AI for software engineering subtopic and User Interface Design syllabus topic are not
available; scattered related material is not presented as full coverage. LN07/LN08/LN10-to-syllabus
mapping is explicitly inferred. Older slide collections, cheat sheets, project assignments
and lab solutions were not used to fill missing topics.

Source issues are recorded in Supplementary callouts:
- LN03 S42: the displayed probability-percent products preserve ranking, but an expected
  person-month loss needs division by 100. Categorical scores on S39/S41 are ranking scores.
- LN07 S21: interpret the include/extend "stands alone" row carefully; do not infer that
  every extending use case is independently executable.
- LN08 S19: "written twice without an intervening assignment" is clarified as a potentially
  overwritten value before a read.
- LN09 S56: distinguish logical truth assignments from short-circuit condition execution.
- LN09 S58: inputs 90 and 60 observe 4/6 branch outcomes (about 66.7%), not the printed 50%.
  The runnable instrumentation verifies this and preserves the slide's original claim as such.
- LN09's last footer says Lecture 10; filenames and note order follow the supplied LN09 deck.

## Political Economy

No syllabus or slides. Textbook PDF is scanned without a text layer (would need OCR).
Blocked until materials are supplied.

## CS418 — Natural Language Processing

No official syllabus. The course is largely project-based; notes follow the course folder in
two parts. The course page lists every folder and deck (generated table).

**Coursera** (`NLP /coursera/`, Stanford NLP by Jurafsky & Manning; slides + transcripts,
one note per folder):

| # | Folder | Lessons | Status |
| --- | --- | --- | --- |
| 1.1 | Course Introduction | 1 | done |
| 1.2 | Basic Text Processing | 5 | done |
| 1.3 | Edit Distance | 5 | done |
| 2.1 | Language Modeling | 8 | done |
| 2.2 | Spelling Correction | 4 | done |
| 3.1 | Text Classification and Naive Bayes | 9 | done |
| 3.2 | Sentiment Analysis | 5 | done |
| 4.1 | Discriminative classifiers: MaxEnt | 6 | done |
| 4.2 | NER and MaxEnt sequence models | 4 | done |
| 4.3 | Relation Extraction | 4 | done |
| 5.1 | Advanced Maximum Entropy Models | 4 | done |
| 5.2 | POS Tagging | 2 | done |
| 5.3 | Parsing Introduction | 3 | done |
| 5.4 | Instructor Chat | — | video only, no text |
| 6.1 | Probabilistic Parsing | 5 | EN done, VI pending |
| 6.2 | Lexicalized Parsing | 5 | not started |
| 6.3 | Dependency Parsing (Optional) | 3 | not started |
| 7.1 | Information Retrieval | 5 | not started |
| 7.2 | Ranked Information Retrieval | 8 | not started |
| 8.1 | Semantics | 5 | not started |
| 8.2 | Question Answering | 5 | not started |
| 8.3 | Summarization | 4 | not started |
| 8.4 | Instructor Chat II | — | video only, no text |

**Seminar** (`NLP /seminar/slides/`, group presentations; one note per deck, each with review
and possible oral questions): LM02, LM06, LM10, SN05, VN02, Hán-Nôm OCR — all done (EN + VI).
Audited on 2026-12-08 against the decks (LM10 including its speaker notes; Hán-Nôm is image-only,
spot-checked visually): every slide is cited, numbers and links trace to the slides or speaker
notes, and no student names or IDs (present on LM10 S1) appear in the notes.
`Seminar-Review.md` (EN + VI) summarizes all six seminars, lists terms and numbers to remember,
and asks cross-seminar questions. **Priority (user, 2026-12-08): seminar first, Coursera later.**

Fixes on 2026-12-08: wrong expected outputs in the 2.1 and 3.2 code blocks; math mismatches
between EN and VI in 1.3. Project folders (`final/`, `midterm/`, `lab/`) are not used.
