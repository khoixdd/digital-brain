---
title: "CS418 Seminar Review — All Group Presentations"
note_id: cs418-seminar-review
lang: en
type: exam-prep
course: CS418
semester: 2026-2027-HK1
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs418, seminar, review]
publish: true
---

> [!info] How to use this page
> A one-page review of the six group seminar presentations, compiled from the full seminar notes (each linked below; slide references are in those notes). It contains no official examination information. For each seminar: a one-minute answer, the terms you must be able to define, and the numbers worth remembering. The last section asks questions that connect several seminars. Each full note also ends with its own list of review and possible oral questions with short answers.

## 1. The six seminars at a glance

| Seminar | Task | Core reference | Key idea | How it is evaluated |
| --- | --- | --- | --- | --- |
| [[Courses/CS418/Seminar/Seminar-LM02-Table-Based-QA-LLMs\|LM02]] | Question answering over tables (+ text) with LLMs | Zhou et al. (2026) survey; TAT-QA | Five method families, each for one bottleneck; an integrated financial QA pipeline | Answer + scale exact match on TAT-QA, unit robustness, explanation faithfulness |
| [[Courses/CS418/Seminar/Seminar-LM06-Retrieval-Evidence-Multi-Hop-QA\|LM06]] | Multi-hop QA: retrieve and combine evidence across documents | CIRAG (Wei et al., ACL 2026) | Keep several reasoning branches with provenance; fall back from triples to sentences to passages | EM / F1 on HotpotQA, 2WikiMultiHopQA, MuSiQue |
| [[Courses/CS418/Seminar/Seminar-LM10-Prompt-Compression-Multi-Step-QA\|LM10]] | Prompt compression for multi-step QA | IterCOMP (Yun & Kim, ACL 2026) | Iterative extractive compression: score sentences, let an LLM judge ask follow-ups | F1 and share of tokens read; plus loop cost |
| [[Courses/CS418/Seminar/Seminar-SN05-Chinese-Vietnamese-Sentence-Alignment\|SN05]] | Classical Chinese – Vietnamese sentence alignment | AlignAR (2026) | LLM "translation mapping" with `§k§` sentence indices instead of embeddings + DP | Strict F1 on alignment beads (Easy vs. Hard sets) |
| [[Courses/CS418/Seminar/Seminar-VN02-Vietnamese-Sense-Tagger\|VN02]] | Vietnamese word sense disambiguation | English pivot + Princeton WordNet | Translate → tokenize → POS tag → align → tag with a WordNet synset | Precision, recall, F1 **and coverage** on a gold subset |
| [[Courses/CS418/Seminar/Seminar-Han-Nom-OCR-Quoc-Ngu-Alignment\|Hán-Nôm]] | Hán-Nôm character detection with Quốc ngữ alignment across witnesses | Research proposal; EpiAgent, Soft Teacher, DINOv2 as starting points | Joint, evidence-driven inference; keep alternatives; never invent ink | Separate metrics for geometry, recognition, alignment, reliability; ablation A0–A6 |

Three seminars (LM02, LM06, LM10) are about **question answering with LLMs and retrieval**; three (SN05, VN02, Hán-Nôm) are about **alignment and Vietnamese / Sino-Vietnamese language resources**.

## 2. LM02 — Table question answering with LLMs

**One-minute answer.** Table QA maps a question, one or more tables and optional text to an answer supported by the data. Tables are hard for LLMs because meaning depends on two-dimensional row/column alignment, multi-level headers, units and exact arithmetic. Following Zhou et al. (2026), the task varies along seven dimensions (representation, structure, number of tables, question complexity, answer format, evidence modality, domain). Five representative methods each target one bottleneck:

| Bottleneck | Method | Idea |
| --- | --- | --- |
| reading the table | Table-LLaVA | multimodal model reads table images directly |
| complex queries | ReAcTable | ReAct-style steps that run SQL / Python |
| very large inputs | TableRAG | retrieve schema and cells instead of feeding a million-token table |
| table + text | TAT-LLM | Extractor → Reasoner → Executor |
| outside knowledge | MACT | multi-agent tool use with memory |

The group combines them into a pipeline for financial reports on **TAT-QA**, with deterministic arithmetic and checks for evidence, units, expression and execution.

**Define:** linearization, hierarchical headers, scale/unit, hybrid (table + text) evidence, program execution, first-error taxonomy.

**Remember:** amounts in a report may differ by a factor of 1,000 (units); the error labels `evidence`, `units`, `expression`, `execution`; future work on Vietnamese reports with bilingual headers.

## 3. LM06 — Retrieval and evidence integration for multi-hop QA

**One-minute answer.** Multi-hop QA needs facts from several documents ("Where was the writer An's mother born?": An → mother → birthplace). One-shot RAG misses the bridge entity; iterative passage RAG (IRCoT, Iter-RetGen) accumulates distractors; triple-based RAG (KiRAG) can follow a single greedy path and its triples may drop conditions such as dates. **CIRAG** answers with three parts:

- **ICI (Iterative Construction–Integration)** keeps several branches with provenance (triple ↔ sentence ↔ passage);
- **ACMG (Adaptive Cascaded Multi-Granularity generation)** answers from triples first and falls back to sentences, then passages, when the model refuses;
- **Trajectory Distillation** trains a small model on a large model's reasoning trajectories.

The group proposes **selective expansion**: expand only ambiguous facts instead of escalating all evidence, to keep quality at lower token and latency cost.

**Define:** bridge entity, comparison question, granularity–demand mismatch, provenance, knowledge discriminator, distillation.

**Remember:** Construct with $K = 10$, $N = 30$; at most 4 integration rounds; distillation from Qwen-max to Qwen2.5-7B + LoRA on 3,000 trajectories raises MuSiQue F1 from 33.1 to 40.9; the plan uses 1,000 dev questions per dataset.

## 4. LM10 — Prompt compression for multi-step QA

**One-minute answer.** RAG systems stuff 10–20 passages into a prompt, which costs time and money and buries the key clues. One-pass compressors score sentences against the original question once, so they drop later-hop evidence that shares no words with the question (e.g. the bridge "China" for a question about the Mekong) and keep distractors. **IterCOMP** is a training-free iterative extractive compressor:

1. score sentences with `bge-m3`, $\text{Score} = 0.6 \times \text{semantic} + 0.4 \times \text{keyword}$, and keep the top 10–15%;
2. an LLM judge checks whether the evidence is sufficient;
3. if not, it asks a follow-up question, and the sentences are re-scored (at most 5 rounds).

The group plans a re-implementation with `Qwen3-8B`, comparing against one-pass, LLMLingua-2, LongLLMLingua, no compression and an oracle, including Vietnamese **VIMQA**, and counting the cost of the loop.

**Define:** extractive vs. abstractive compression, one-pass vs. iterative compression, judge, follow-up query, oracle.

**Remember:** F1 (and share of tokens read) — MuSiQue 19.92 → 27.36 (14%), 2WikiMultiHopQA 36.75 → 39.69 (37%), HotpotQA 43.63 → 51.78 (19%). Ablation on MuSiQue: no judge 23.63, no filter 19.92, no loop 17.39 — the loop matters most. The reported savings exclude the loop's own cost.

## 5. SN05 — Classical Chinese–Vietnamese sentence alignment

**One-minute answer.** Sentence alignment splits two parallel books into monotonic beads (1–1, 1–n, n–1, n–m, 1–0, 0–1). It is the data backbone for Classical Chinese MT and Sino-Nom transliteration. Modern bitexts are mostly 1–1, where classical and embedding aligners exceed 0.94 F1. But historical chronicles such as *Đại Việt Sử Ký Toàn Thư* have heavy n–1 merging (about 4.2 : 1), free translation, inline commentary and untranslated parts.

Four generations of aligners exist: length-based (Gale–Church), translation-based (BleuAlign), multilingual embeddings + dynamic programming (VecAlign, BertAlign, SentAlign), and LLMs. **AlignAR** asks an LLM to translate and map sentences marked with `§k§` indices and builds the alignment ladder from the indices alone. To scale it to a whole chronicle, the group proposes three tiers:

1. chronological chunking (80–150 sentences per reign/year);
2. "Short-Anchor" AlignAR, which outputs only 4–8 leading characters plus the index and cuts output tokens by 60–70%;
3. post-verification with self-reflection and Sino-Vietnamese cognate anchors.

**Define:** bead, monotonic alignment, n–1 merging, "domino shift", translation mapping, Short-Anchor.

**Remember:** on the Hard set, strict F1 is VecAlign 0.761, BertAlign 0.726 and Gemini with AlignAR 0.855; Easy sets saturate above 0.94.

## 6. VN02 — A sense tagger for Vietnamese

**One-minute answer.** Word sense disambiguation chooses the meaning of a word occurrence: *đá* is "stone" in *Hòn đá nằm bên đường*, "kick" in *Minh đá quả bóng*, "ice" in *cà phê đá*. Vietnamese WSD is hard for three reasons:

- there are few sense-tagged examples;
- multi-syllable words are written with spaces between syllables, so segmentation errors change the units being tagged;
- parallel data is often short, informal subtitles (OPUS-100, about 6 words per sentence).

The group uses English as a pivot: translate → tokenize → POS tag → align → tag the aligned English word with a Princeton WordNet synset and project it back. Translation separates unrelated meanings (homonyms); WordNet separates related senses (polysemy). Senses are chosen by most-frequent sense, gloss similarity or a contextual model. Evaluation reports precision, recall, F1 and coverage on a balanced gold subset, with error analysis by stage (translation → alignment → sense).

**Define:** homonymy vs. polysemy, synset, most frequent sense, Lesk/gloss overlap, coverage, error propagation.

**Remember:** 50,000 OPUS-100 sentence pairs; Recall = Precision × Coverage, so a system that abstains often has low recall however precise it is.

## 7. Hán-Nôm — Improving Hán-Nôm OCR through Quốc ngữ alignment

**One-minute answer.** Hán-Nôm works survive on several *witnesses* (paper, bamboo, wood, stone) that differ in layout, damage and even wording. Ordinary OCR fails in four ways:

- missed faded characters;
- merged characters in one box;
- fragmented glyphs split across boxes;
- genuine textual mismatches between editions.

A detect → recognize → align pipeline commits early and propagates these errors. The proposal treats the problem as **joint, evidence-driven inference**. A passage-level **AI orchestrator** keeps competing hypotheses in a shared record, tests them with targeted tools against the original pixels, and accepts, retries or abstains.

A Quốc ngữ reading is only a **soft constraint**: homophones and variant characters mean a reading does not fix the written character, and an expected-but-missing character must be reported as an **inferred slot**, never as a detection. The proposal also covers cold-start learning (class-agnostic detection, clustering, weak alignment, quality-gated pseudo-labels) and separate metrics for geometry, recognition, alignment and reliability. Research questions RQ1–RQ4 are hypotheses, not results.

**Define:** witness, inferred slot, epistemic states (visible + supported / visible + unidentified / expected but absent), candidate lattice, multi-teacher pseudo-labeling, ablation ladder A0–A6.

**Remember:** the five evidence channels are detection, ink/boundary, layout, reading and witnesses; a correct character count is not evidence of correct segmentation.

## 8. Questions that connect the seminars

1. **Iterative LLM loops.** LM06 (ICI rounds), LM10 (judge + follow-up queries), SN05 (self-reflection) and Hán-Nôm (orchestrator) all iterate. What does each loop decide, when does it stop, and what does it cost?
2. **Granularity of evidence.** Compare CIRAG's triples → sentences → passages fallback (LM06), IterCOMP's sentence filtering (LM10) and TableRAG's schema/cell retrieval (LM02). Why does the right unit of evidence matter?
3. **Alignment everywhere.** SN05 aligns sentences, VN02 aligns words across languages, Hán-Nôm aligns characters with Quốc ngữ syllables. What makes each alignment hard, and which can be solved by dynamic programming (as in minimum edit distance, [[Courses/CS418/Coursera/Week-1-3-Edit-Distance|Coursera 1.3]])?
4. **Evaluation pitfalls.** Exact match with scale (LM02), EM/F1 with token share (LM10), strict alignment F1 (SN05), coverage (VN02), count accuracy vs. IoU (Hán-Nôm). In each case, what does a naive metric hide?
5. **Vietnamese and low-resource settings.** How does each seminar handle Vietnamese or Sino-Vietnamese data (VIMQA in LM10, Vietnamese reports in LM02, OPUS-100 in VN02, chronicles in SN05, witnesses in Hán-Nôm)?
6. **Not inventing evidence.** LM10 extracts rather than rewrites; Hán-Nôm forbids fabricated ink; LM02 executes arithmetic deterministically. Why does each design avoid letting an LLM generate the evidence?

> [!question]- Short answers
> 1. **ICI** decides which branches and facts to keep, for at most 4 rounds, using the knowledge discriminator. **IterCOMP** decides whether the evidence is sufficient and what to ask next, for at most 5 rounds; its savings exclude the loop's own cost. **SN05's self-reflection** re-checks uncertain alignments after mapping. **The Hán-Nôm orchestrator** chooses which hypothesis to test next and stops on sufficient evidence, no new evidence or an exhausted budget. In every case the loop costs extra LLM or tool calls.
> 2. **Triples** are compact but can drop conditions such as dates. **Sentences** keep conditions and filter noise. **Passages** are complete but noisy. **Table cells** must keep their headers and units. Choosing the unit trades precision of the evidence against context and cost.
> 3. **SN05** must handle n–1 merges, free translation and untranslated commentary; it is monotonic, so DP or LLM index mapping applies. **VN02** suffers from translation choices and segmentation, and word alignment is not monotonic. **Hán-Nôm** deals with missing and merged glyphs and variant characters; it is solved with a lattice and DP alignment with edit penalties.
> 4. **Exact match without scale** accepts a value with the wrong unit. **F1 alone** hides how many tokens were read and what the loop cost. **Easy-set F1** hides failures on hard n–1 sections. **Precision without coverage** hides abstentions. **Character count** hides split/merge errors.
> 5. **LM10** tests VIMQA with a model that supports Vietnamese (Qwen3-8B). **LM02** lists Vietnamese reports with bilingual headers as future work. **VN02** uses English as a pivot because Vietnamese sense data is scarce. **SN05 and Hán-Nôm** build resources for historical Sino-Vietnamese texts.
> 6. Generated text can look plausible but be unsupported; keeping the evidence extractive, pixel-grounded or computed makes answers verifiable and errors traceable.

## References

- The six seminar notes linked in Section 1 (each lists its slide sources and papers).

Back to [[Courses/CS418/Seminar/index|CS418 Seminar]] · [[Courses/CS418/index|CS418]].
