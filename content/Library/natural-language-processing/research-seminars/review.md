---
title: Natural Language Processing Seminar Review — All Group Presentations
note_id: natural-language-processing-research-seminars-review
lang: en
type: article
created: 2026-12-08
modified: 2026-12-15
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - review
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
sources:
  - The nine research seminar notes linked below, based on locally held presentations.
---

> [!info] How to use this page
> A one-page review of the nine group seminar presentations, compiled from the full seminar notes (each linked below; slide references are in those notes). It contains no official examination information. For each seminar: a one-minute answer, the terms you must be able to define, and the numbers worth remembering. The last section asks questions that connect several seminars. Each full note also ends with its own list of review and possible oral questions with short answers.

## 1. The nine seminars at a glance

| Seminar | Task | Core reference | Key idea | How it is evaluated |
| --- | --- | --- | --- | --- |
| [[Library/natural-language-processing/research-seminars/table-based-qa-llms\|Table-Based QA]] | Question answering over tables (+ text) with LLMs | Zhou et al. (2026) survey; TAT-QA | Five method families, each for one bottleneck; an integrated financial QA pipeline | Answer + scale exact match on TAT-QA, unit robustness, explanation faithfulness |
| [[Library/natural-language-processing/research-seminars/retrieval-evidence-multi-hop-qa\|Multi-Hop QA]] | Multi-hop QA: retrieve and combine evidence across documents | CIRAG (Wei et al., ACL 2026) | Keep several reasoning branches with provenance; fall back from triples to sentences to passages | EM / F1 on HotpotQA, 2WikiMultiHopQA, MuSiQue |
| [[Library/natural-language-processing/research-seminars/prompt-compression-multi-step-qa\|Prompt Compression]] | Prompt compression for multi-step QA | IterCOMP (Yun & Kim, ACL 2026) | Iterative extractive compression: score sentences, let an LLM judge ask follow-ups | F1 and share of tokens read; plus loop cost |
| [[Library/natural-language-processing/research-seminars/chinese-vietnamese-sentence-alignment\|Chinese–Vietnamese Alignment]] | Classical Chinese – Vietnamese sentence alignment | AlignAR (2026) | LLM "translation mapping" with `§k§` sentence indices instead of embeddings + DP | Strict F1 on alignment beads (Easy vs. Hard sets) |
| [[Library/natural-language-processing/research-seminars/vietnamese-sense-tagger\|Vietnamese Sense Tagging]] | Vietnamese word sense disambiguation | English pivot + Princeton WordNet | Translate → tokenize → POS tag → align → tag with a WordNet synset | Precision, recall, F1 **and coverage** on a gold subset |
| [[Library/natural-language-processing/research-seminars/han-nom-ocr-quoc-ngu-alignment\|Hán-Nôm]] | Hán-Nôm character detection with Quốc ngữ alignment across witnesses | Research proposal; EpiAgent, Soft Teacher, DINOv2 as starting points | Joint, evidence-driven inference; keep alternatives; never invent ink | Separate metrics for geometry, recognition, alignment, reliability; ablation A0–A6 |
| [[Library/natural-language-processing/research-seminars/llm-hallucination-detection-mt\|MT Hallucination Mitigation]] | Detection, decoding-time, and training-time hallucination mitigation in LLM MT | Benkirane et al. (2024); Sennrich et al. (2024); Tang et al. (2025) | Contrastive token penalty, offline Scaled CPO, and proposed `Zh -> Vi` selective gate | HalOmi binary MCC; `chrF2 < 10`, TNG loops, `chrF++`, `COMET-22`, blind LLM judge |
| [[Library/natural-language-processing/research-seminars/synthetic-data-nlp-metric-reliability\|NLP Metric Reliability]] | Validating automatic NLP metrics with synthetic test suites | CheckLists (2021); DEMETR (2022); Hu et al. (2025); Eigler et al. (2026) | Controlled edits, pairwise 1–5 anchor scaling, and meta-judge damage-level rankings | Meta-correlation vs. human benchmarks and proposed WMT MQM transfer check |
| [[Library/natural-language-processing/research-seminars/text-recovery-images-diffusion-models\|Text Recovery (TeReDiff)]] | Text-aware full-scene diffusion image restoration | TeReDiff (Min et al., 2025); SA-Text | Shared U-Net decoder features + `TESTR` spotter, dynamic prompts ($t \to t-1$), 3-stage training | `TESTR` end-to-end F1 on `SA-Text` and `Real-Text`, `SSIM`/`LPIPS`, human preference |

Three seminars (Table-Based QA, Multi-Hop QA, Prompt Compression) are about **question answering with LLMs and retrieval**; three (Chinese–Vietnamese Alignment, Vietnamese Sense Tagging, Hán-Nôm) are about **alignment and Vietnamese / Sino-Vietnamese language resources**; two (MT Hallucination Mitigation, NLP Metric Reliability) address **trustworthiness, hallucination mitigation, and evaluation metric validity**; and one (Text Recovery with TeReDiff) couples **multimodal diffusion restoration with text spotting**.

## 2. Table-Based QA — Table question answering with LLMs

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

## 3. Multi-Hop QA — Retrieval and evidence integration for multi-hop QA

**One-minute answer.** Multi-hop QA needs facts from several documents ("Where was the writer An's mother born?": An → mother → birthplace). One-shot RAG misses the bridge entity; iterative passage RAG (IRCoT, Iter-RetGen) accumulates distractors; triple-based RAG (KiRAG) can follow a single greedy path and its triples may drop conditions such as dates. **CIRAG** answers with three parts:

- **ICI (Iterative Construction–Integration)** keeps several branches with provenance (triple ↔ sentence ↔ passage);
- **ACMG (Adaptive Cascaded Multi-Granularity generation)** answers from triples first and falls back to sentences, then passages, when the model refuses;
- **Trajectory Distillation** trains a small model on a large model's reasoning trajectories.

The group proposes **selective expansion**: expand only ambiguous facts instead of escalating all evidence, to keep quality at lower token and latency cost.

**Define:** bridge entity, comparison question, granularity–demand mismatch, provenance, knowledge discriminator, distillation.

**Remember:** Construct with $K = 10$, $N = 30$; at most 4 integration rounds; distillation from Qwen-max to Qwen2.5-7B + LoRA on 3,000 trajectories raises MuSiQue F1 from 33.1 to 40.9; the plan uses 1,000 dev questions per dataset.

## 4. Prompt Compression — Prompt compression for multi-step QA

**One-minute answer.** RAG systems stuff 10–20 passages into a prompt, which costs time and money and buries the key clues. One-pass compressors score sentences against the original question once, so they drop later-hop evidence that shares no words with the question (e.g. the bridge "China" for a question about the Mekong) and keep distractors. **IterCOMP** is a training-free iterative extractive compressor:

1. score sentences with `bge-m3`, $\text{Score} = 0.6 \times \text{semantic} + 0.4 \times \text{keyword}$, and keep the top 10–15%;
2. an LLM judge checks whether the evidence is sufficient;
3. if not, it asks a follow-up question, and the sentences are re-scored (at most 5 rounds).

The group plans a re-implementation with `Qwen3-8B`, comparing against one-pass, LLMLingua-2, LongLLMLingua, no compression and an oracle, including Vietnamese **VIMQA**, and counting the cost of the loop.

**Define:** extractive vs. abstractive compression, one-pass vs. iterative compression, judge, follow-up query, oracle.

**Remember:** F1 (and share of tokens read) — MuSiQue 19.92 → 27.36 (14%), 2WikiMultiHopQA 36.75 → 39.69 (37%), HotpotQA 43.63 → 51.78 (19%). Ablation on MuSiQue: no judge 23.63, no filter 19.92, no loop 17.39 — the loop matters most. The reported savings exclude the loop's own cost.

## 5. Chinese–Vietnamese Alignment — Classical Chinese–Vietnamese sentence alignment

**One-minute answer.** Sentence alignment splits two parallel books into monotonic beads (1–1, 1–n, n–1, n–m, 1–0, 0–1). It is the data backbone for Classical Chinese MT and Sino-Nom transliteration. Modern bitexts are mostly 1–1, where classical and embedding aligners exceed 0.94 F1. But historical chronicles such as *Đại Việt Sử Ký Toàn Thư* have heavy n–1 merging (about 4.2 : 1), free translation, inline commentary and untranslated parts.

Four generations of aligners exist: length-based (Gale–Church), translation-based (BleuAlign), multilingual embeddings + dynamic programming (VecAlign, BertAlign, SentAlign), and LLMs. **AlignAR** asks an LLM to translate and map sentences marked with `§k§` indices and builds the alignment ladder from the indices alone. To scale it to a whole chronicle, the group proposes three tiers:

1. chronological chunking (80–150 sentences per reign/year);
2. "Short-Anchor" AlignAR, which outputs only 4–8 leading characters plus the index and cuts output tokens by 60–70%;
3. post-verification with self-reflection and Sino-Vietnamese cognate anchors.

**Define:** bead, monotonic alignment, n–1 merging, "domino shift", translation mapping, Short-Anchor.

**Remember:** on the Hard set, strict F1 is VecAlign 0.761, BertAlign 0.726 and Gemini with AlignAR 0.855; Easy sets saturate above 0.94.

## 6. Vietnamese Sense Tagging — A sense tagger for Vietnamese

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

## 8. MT Hallucination Mitigation — Detection, decoding-time, and training-time methods

**One-minute answer.** Unlike omissions (dropping facts) or paraphrases (valid rewording), MT hallucinations inject unsupported facts, oscillatory loops (TNG), or untranslated source text into fluent output. Three intervention points trade off compute and latency: **Benkirane et al. (2024)** detect hallucinations post-MT on binarized HalOmi using MCC (`Llama3-70B` 0.63 HRL MCC, dropping below 0.35 on LRLs) without fixing them; **Sennrich et al. (2024)** apply reference-free Source- and Language-Contrastive Decoding at every token step (`-67–83%` severe errors, `-75–92%` TNG loops, but `3x` forward passes and `-0.6 chrF2` on clean HRLs); **Tang et al. (2025)** move mining and `Epsilon + LaBSE` repair (`99.6%` dev MR) offline into **Scaled CPO** (`-96%` HR from `0.127% -> 0.005%` while mixing general ALMA preference data to retain `81.6 COMET`). A proposed `Zh -> Vi` pipeline (`VLSP 2022`, `Qwen2.5-3B`) tests a selective gate (`Han leakage OR LaBSE < tau`) + 1-call source-guided repair (`A–D`).

**Define:** omission vs. hallucination vs. paraphrase, HalOmi binary MCC, contrastive token rescoring, oscillatory loops (TNG), Scaled CPO (`L'_P + L_NLL`), selective gate (`Han leakage OR LaBSE < tau`).

**Remember:** `EN -> RU` is `96.6%` clean (why MCC replaces accuracy); `1` random contrastive sentence captures `+1.34 chrF2`; `L'_P only` worsens HR (`3.556%` vs. `0.005%` full loss); `VLSP 2022` `Dev/Test` splits are `1,000` pairs each.

## 9. NLP Metric Reliability — Evaluating automatic metrics using synthetic data

**One-minute answer.** Naive lexical metrics fail meaning reversals (`Overlap F1` jumps from `0.471` for a valid paraphrase to `0.941` when `"not"` is dropped), while human meta-evaluation scales at `1,000 × 10 = 10,000` judgments, required `22,000` annotations in RoSE, and drops BLEU correlation (`0.85 -> 0.58`) when outlier systems are removed. Synthetic metric validation spans three approaches: **Controlled Perturbations** (**CheckLists**, **DEMETR**, where even `COMET-QE` ranked *"Murray won"* above *"Murray lost"*); **Anchor Comparisons** (`Hu et al., 2025`, estimating `3/5` via pairwise comparisons against human-rated anchors); and **Synthetic Meta-Judge** (`Eigler et al., 2026`, comparing metric rankings from damage levels `0..5` against human benchmarks). Because ranking transfer varies sharply (`0.956` Czech CUS-QA vs. `0.043` RoSE and `0.032` En→Ha WMT21), the proposed study pairs controlled edits with **WMT MQM** annotations.

**Define:** meta-evaluation, Spearman rank correlation, controlled perturbation (DEMETR), anchor comparison, meta-correlation, label validity, error coverage, transfer.

**Remember:** `Overlap F1` `0.471` vs. `0.941` (`not` dropped) and `0.588` (`avoid -> drink`); meta-correlation `0.50` when top two metrics swap; `0.956` vs. `0.043` vs. `0.032` published transfer range.

## 10. Text Recovery (TeReDiff) — Text-aware image restoration with diffusion models

**One-minute answer.** Standard diffusion image restorers (`DiffBIR`) sharpen degraded scenes visually yet hallucinate wrong characters (turning `taxi` into `126`), lowering real-world `TESTR` readability below the raw blurry input (`39.27` vs. `47.08`). **TeReDiff** (Min et al., 2025) unifies `SwinIR + ControlNet + SD 2.1 U-Net` with a **`TESTR` text-spotting reader** over shared U-Net decoder maps ($F \in \mathbb{R}^{9{,}472 \times 256}$), trained across 3 stages ($L = L_{\text{diff}} + 0.01(L_{\text{enc}} + L_{\text{dec}})$) and guided dynamically from step $t$ to $t-1$ using `Prompter({r^(i)})` on the curated **SA-Text** dataset (`105,330` `512x512` crops vetted by 2-pass detection, `Qwen2.5-VL` + `OVIS2` consensus, and Level-3 sharpness filtering). TeReDiff beats `DiffBIR` at all `SA-Text` severities (`+2.68 / +4.75 / +4.31`), leads by **`+10.12` / `+10.34`** F1 on `Real-Text`, improves `SSIM`/`LPIPS`, and wins `98.5%` text preference.

**Define:** text–image hallucination, text-aware image restoration (TAIR), SA-Text 3-stage curation, multi-task U-Net feature sharing, three-stage joint training ($\lambda = 0.01$), dynamic prompt guidance ($t \to t-1$).

**Remember:** `105,330` SA-Text crops; Real-Text F1 `39.27 -> 49.39` (`+10.12`, vs. raw LQ `47.08`); `SSIM 0.4965 -> 0.5717`, `LPIPS 0.3636 -> 0.2828`; human preference `98.5%` text / `89.0%` image (21 raters); Stage 3 GT-word room `26.39 -> 33.31`.

## 11. Questions that connect the seminars

1. **Iterative LLM loops.** Multi-Hop QA (ICI rounds), Prompt Compression (judge + follow-up queries), Chinese–Vietnamese Alignment (self-reflection) and Hán-Nôm (orchestrator) all iterate. What does each loop decide, when does it stop, and what does it cost?
2. **Granularity of evidence.** Compare CIRAG's triples → sentences → passages fallback (Multi-Hop QA), IterCOMP's sentence filtering (Prompt Compression) and TableRAG's schema/cell retrieval (Table-Based QA). Why does the right unit of evidence matter?
3. **Alignment everywhere.** Chinese–Vietnamese Alignment aligns sentences, Vietnamese Sense Tagging aligns words across languages, Hán-Nôm aligns characters with Quốc ngữ syllables. What makes each alignment hard, and which can be solved by dynamic programming (as in minimum edit distance, [[Library/natural-language-processing/coursera/edit-distance|Coursera 1.3]])?
4. **Evaluation pitfalls.** Exact match with scale (Table-Based QA), EM/F1 with token share (Prompt Compression), strict alignment F1 (Chinese–Vietnamese Alignment), coverage (Vietnamese Sense Tagging), count accuracy vs. IoU (Hán-Nôm), accuracy vs. MCC on HalOmi (MT Hallucination Mitigation), and `Overlap F1` / meta-correlation failures (NLP Metric Reliability). In each case, what does a naive metric hide?
5. **Vietnamese and low-resource settings.** How does each seminar handle Vietnamese or Sino-Vietnamese data (VIMQA in Prompt Compression, Vietnamese reports in Table-Based QA, OPUS-100 in Vietnamese Sense Tagging, chronicles in Chinese–Vietnamese Alignment, witnesses in Hán-Nôm, VLSP 2022 `Zh -> Vi` in MT Hallucination Mitigation, and Vietnamese medical translation examples / En→Ha WMT21 in Metric Reliability)?
6. **Not inventing evidence.** Prompt Compression extracts rather than rewrites; Hán-Nôm forbids fabricated ink; Table-Based QA executes arithmetic deterministically; MT Hallucination Mitigation verifies drafts against the source. Why does each design avoid letting an LLM generate the evidence ungrounded?
7. **Trustworthy evaluation and LLM judges.** Several proposals (Prompt Compression's judge, MT Hallucination Mitigation's blind judge `> 8B`, Anchor Comparisons, Meta-Judge) use an LLM to evaluate or generate test labels. What safeguards or validation failures appear across these designs?

> [!question]- Short answers
> 1. **ICI** decides which branches and facts to keep, for at most 4 rounds, using the knowledge discriminator. **IterCOMP** decides whether the evidence is sufficient and what to ask next, for at most 5 rounds; its savings exclude the loop's own cost. **Chinese–Vietnamese Alignment's self-reflection** re-checks uncertain alignments after mapping. **The Hán-Nôm orchestrator** chooses which hypothesis to test next and stops on sufficient evidence, no new evidence or an exhausted budget. In every case the loop costs extra LLM or tool calls.
> 2. **Triples** are compact but can drop conditions such as dates. **Sentences** keep conditions and filter noise. **Passages** are complete but noisy. **Table cells** must keep their headers and units. Choosing the unit trades precision of the evidence against context and cost.
> 3. **Chinese–Vietnamese Alignment** must handle n–1 merges, free translation and untranslated commentary; it is monotonic, so DP or LLM index mapping applies. **Vietnamese Sense Tagging** suffers from translation choices and segmentation, and word alignment is not monotonic. **Hán-Nôm** deals with missing and merged glyphs and variant characters; it is solved with a lattice and DP alignment with edit penalties.
> 4. **Exact match without scale** accepts a value with the wrong unit. **F1 alone** hides how many tokens were read and what the loop cost. **Easy-set F1** hides failures on hard n–1 sections. **Precision without coverage** hides abstentions. **Character count** hides split/merge errors. **Raw accuracy** on HalOmi hides missing all hallucinations on 96.6%-clean pairs. **Surface Overlap F1 and unvalidated synthetic metrics** hide meaning reversals (`not` dropped) and benchmark non-transfer.
> 5. **Prompt Compression** tests VIMQA with a model that supports Vietnamese (Qwen3-8B). **Table-Based QA** lists Vietnamese reports with bilingual headers as future work. **Vietnamese Sense Tagging** uses English as a pivot because Vietnamese sense data is scarce. **Chinese–Vietnamese Alignment and Hán-Nôm** build resources for historical Sino-Vietnamese texts. **MT Hallucination Mitigation** proposes `VLSP 2022` (`Zh -> Vi`) selective gating; **Metric Reliability** diagnoses Vietnamese-English reversal cases and low-resource `En -> Ha` transfer collapse.
> 6. Generated text can look plausible but be unsupported; keeping evidence extractive, pixel-grounded, algebraically computed, or source-verified prevents fluent hallucinations and keeps errors traceable.
> 7. **Prompt Compression** risks undercounting loop compute and relies on sufficiency judging; **MT Hallucination Mitigation** mandates a blind judge from a *different* model family and `> 8B` parameters (avoiding same-family bias and weak `8B` judges); **Metric Reliability** shows pairwise calibration against human anchors helps, whereas naive synthetic meta-judge rankings fail on summarization (`0.043`) and low-resource MT (`0.032`) without transfer validation against real human ratings like **WMT MQM**.

## References

- The nine seminar notes linked in Section 1 (each lists its slide sources and papers).

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
