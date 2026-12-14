---
title: Seminar NLP Metric Reliability — Evaluating Automatic Metrics Using Synthetic Data
note_id: natural-language-processing-research-seminars-synthetic-data-nlp-metric-reliability
lang: en
type: article
order: 208
sources:
  - "Evaluating the Reliability of NLP Metrics Using Synthetic Data (local teaching source) (slides 1–20)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - nlp
  - evaluation-metrics
  - meta-evaluation
  - synthetic-data
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar presentation `Evaluating the Reliability of NLP Metrics Using Synthetic Data` (local teaching source, 20 slides), covering limits of human meta-evaluation and three synthetic validation paradigms — controlled perturbations (Sai et al., EMNLP 2021; Karpinska et al., EMNLP 2022), anchor comparisons (Hu et al., ACL 2025), and LLM meta-judge rankings (Eigler, Libovický & Hurych, ACL SRW 2026) — followed by a proposed validation plan using **WMT MQM** human ratings **(S1–S20)**. **(S9)** means "slide 9". Visual slides (including Slide 9 and Slide 16) were rendered and inspected as images. Group identifiers are omitted.
> **Original vs. supplementary.** Plain prose explains each idea clearly with exact slide citations. Blocks titled **Supplementary** add intuition and a runnable Python script that reproduces the numbers shown on the slides. **Proposal note:** Slides 17–18 lay out open questions and an experimental goal rather than completed results.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

Whenever we improve a translation or summarization model, we rely on automatic evaluation metrics (`Overlap F1`, `BLEU`, `BERTScore`, `BLEURT`, `COMET-QE`) to tell us which model won. **But how do we know we can trust the metric itself?** **(S1–S3)**

Checking metrics against human judges works in principle, yet collecting human scores is slow, expensive, and surprisingly fragile **(S4–S6)**. This seminar asks a practical question: **can we generate *synthetic* test errors instead to tell us which automatic metrics deserve our trust?** It walks through **three synthetic validation strategies**, shows striking examples where both word-overlap and neural metrics get fooled, and explains why synthetic benchmarks still fail to transfer cleanly across tasks **(S7–S18)**.

**Learning objectives.** After reading this note, you should be able to:

- Explain **meta-evaluation** (checking a metric against human scores using Spearman correlation) and why human benchmarks struggle with cost and outlier sensitivity **(S2–S6)**.
- Compare the three synthetic validation ideas: **Controlled Perturbations** (CheckLists / DEMETR), **Anchor Comparisons** (Hu et al., ACL 2025), and **Synthetic Meta-Judge Rankings** (Eigler et al., ACL SRW 2026) **(S7–S16)**.
- Explain how dropping a negation (`not`) or swapping one word (`lost -> won`) fools both `Overlap F1` (`0.471 -> 0.941`) and neural `COMET-QE` **(S2, S8–S9)**.
- Identify the three unresolved gaps (**label validity**, **error coverage**, and **transfer**) and how pairing synthetic tests with **WMT MQM** human annotations tests transfer directly **(S17–S18)**.

## 1. The Evaluation Problem and Limits of Human Meta-Evaluation

Suppose we ask an MT system to translate the Vietnamese sentence *"Bác sĩ khuyên bệnh nhân không nên uống rượu."* whose English reference is *"The doctor advised the patient not to drink alcohol."* Compare two candidate translations **(S2–S3)**:

- **Candidate A (correct paraphrase):** *"The physician recommended that the patient avoid alcohol."* A human evaluator gives this **`5/5` Adequacy** **(S3)** because the medical warning is intact — yet word-based **`Overlap F1` gives it only `0.471`** because words like *physician*, *recommended*, and *avoid* differ from the reference words **(S2–S3)**.
- **Candidate B (dangerous reversal):** *"The doctor advised the patient to drink alcohol."* Simply deleting *"not"* flips the doctor's advice upside down, yet **`Overlap F1` rewards it with `0.941`** — double the score — because almost every remaining word matches the reference verbatim **(S2)**!

That failure explains why we need **meta-evaluation**: evaluating the *evaluator* by measuring how well an automatic metric's scores match **human quality ratings** across many examples **(S3)**.

One standard way to measure agreement is **Spearman rank correlation** (checking whether the metric orders items from best to worst the same way humans do). Slide 4 gives a 4-translation example rated by humans as `[5, 4, 2, 1]`:

- **Metric A** scores `[.95, .80, .50, .20]` — highest to lowest matches human order `[1, 2, 3, 4]` perfectly, giving **Spearman = `1.00`** **(S4)**.
- **Metric B** scores `[.45, .85, .30, .70]` — scrambles the ranking completely, giving **Spearman = `0.00`** **(S4)**.

### Why human benchmarks struggle to scale

If human ratings are the gold standard, why not always collect fresh ones? Three problems get in the way **(S5–S6)**:

1. **Cost grows with every system added** **(S5–S6)**: rating `1,000` source sentences across `10` translation systems requires `10,000` separate human judgments, and testing just *one* more system demands another `1,000` ratings **(S5)**. For summarization, Liu et al. (ACL 2023) had to collect **22,000** summary-level RoSE annotations across `28` systems and `3` datasets **(S6)**.
2. **Results shift when outliers disappear** **(S6)**: Mathur, Baldwin & Cohn (ACL 2020) found that **BLEU's correlation with human ratings dropped sharply from `0.85` to `0.58`** simply by removing obvious outlier systems from the comparison **(S6)**.
3. **A single number hides *why* a metric fails** **(S6)**: even a `0.80` correlation does not tell you *which specific error types* (negation flips? numbers? fluency?) a metric catches or misses **(S6)**.

## 2. Three Synthetic Approaches to Metric Validation

Instead of running another giant human annotation campaign, researchers ask: *what if we create synthetic test cases with known flaws and see how metrics react?* The seminar compares **three approaches** **(S7–S16)**:

```mermaid
flowchart TB
    Q["Goal: Validate metric reliability"] --> A1["I. Controlled Perturbations<br/>Target edit -> check score drop"]
    Q --> A2["II. Anchor Comparisons<br/>Edit reference -> pairwise compare vs 1-5 human anchors"]
    Q --> A3["III. Synthetic Meta-Judge<br/>Generate damage levels 0..5 -> check metric ranking transfer"]
```

*Caption: Three synthetic metric-validation paradigms surveyed in Slides 7–16.*

### 2.1 Approach I — Controlled Perturbations (Sai et al., 2021; Karpinska et al., 2022)

Imagine testing smoke detectors by blowing a little smoke at them instead of waiting for a real house fire. **Controlled perturbations** take a good translation, inject **one deliberate mistake**, score both the original and edited versions with the metric, and check if the score drops as it should **(S7)**:

- **Perturbation CheckLists** (Sai et al., EMNLP 2021): check whether the *size* of the metric's score drop matches how severely humans penalize each type of edit **(S7)**.
- **DEMETR** (Karpinska et al., EMNLP 2022): count how often a metric correctly ranks the unedited **original** higher than the **broken** version **(S7)**.

**Where this catches surprising bugs (S8–S9):**

- In our medical sentence **(S8)**, replacing just one word (`"avoid"` $\rightarrow$ `"drink"`) turns *"recommend avoiding alcohol"* into *"recommend drinking alcohol"* — completely wrong, yet **`Overlap F1` actually rises from `0.471` to `0.588`**!
- Surely modern neural metrics catch that? Slide 9 (reproducing Karpinska et al., EMNLP 2022) shows a German tennis sentence *"Murray **verlor** den ersten Satz..."* (Reference: *"Murray **lost** the first set..."*). When `"lost"` is perturbed to `"won"` (`Perturbed MT`), reference-based neural metrics **BLEURT** and **BERTScore** both drop as expected (`MT > Perturbed MT`). Surprisingly, **`COMET-QE` fails: `COMET-QE (Source, MT) < COMET-QE (Source, Pert)`**, giving the wrong winner `"Murray won"` a *higher* quality score **(S9)**!

### 2.2 Approach II — Anchor Comparisons (Hu et al., ACL 2025)

Controlled perturbations mostly answer *pass/fail* (did the score go down?). Can we estimate a calibrated **`1–5` quality rating** for a brand-new synthetic text without hiring human raters? Hu et al. borrow an idea like grading a new student essay by holding it next to graded sample essays (**anchors**) **(S10)**:

1. **Generate a new summary via factual edits** **(S11)**: start from a source (*"The company's revenue rose 20% to \$12 million in 2025. The company hired 50 employees."*) and its clean reference summary, then introduce two controlled factual mistakes (`20% -> 25%`, `50 -> 500`) to get the new synthetic summary: *"Revenue rose 25% to \$12 million in 2025, and the company hired 500 people."*
2. **Run pairwise comparisons against human-rated anchors using an LLM** **(S12)**:

| Anchor Human Rating | Existing Human-Rated Anchor Summary | New Synthetic Summary vs. Anchor | Slide |
| --- | --- | --- | --- |
| `2/5` | *Revenue fell to \$15m in 2024. It cut 500 jobs.* | **Wins** (anchor gets direction, amount, year, and hires wrong) | S12 |
| `3/5` | *Revenue rose 25% in 2024. It hired 500 people.* | **Wins** (both err on 25%/500, but new summary keeps `$12m` and `2025`) | S12 |
| `3/5` | *Revenue rose 25% in 2024. It hired 50 people.* | **Loses** (anchor keeps accurate hiring figure `50`; new summary broke `50 -> 500`) | S12 |
| `4/5` | *Revenue rose 20% to \$12m in 2025. It hired 500 people.* | **Loses** (anchor gets `20%`, `$12m`, and `2025` right; new summary misses `20%`) | S12 |

Because the synthetic summary beats `2/5`, loses to `4/5`, and **splits 1 win / 1 loss against `3/5` anchors**, its estimated score on the human `1–5` scale is **`3/5`** **(S12)**.

### 2.3 Approach III — Synthetic Meta-Judge Rankings (Eigler, Libovický & Hurych, ACL SRW 2026)

Now step back to the hardest practical question: suppose you want to pick the *best metric* among three candidates (`A`, `B`, `C`) for a brand-new task. **Can a synthetic benchmark rank metrics in the same order as a real human benchmark?** **(S13–S15)**

1. Ask an LLM to corrupt a clean reference at requested **damage levels** (e.g., level `0` = faithful paraphrase *"avoid alcohol"*; level `5` = severe semantic damage *"prescribed alcohol as a treatment"*) **(S14)**.
2. Rank metrics on **human ratings** vs. rank the **same metrics** on how cleanly they sort synthetic damage levels (less damage should score higher) **(S13)**.
3. Measure **meta-correlation**: agreement between those two metric rankings **(S13, S15)**.

Slide 15 gives a clear numerical walkthrough: suppose on real human ratings Metrics `A`, `B`, `C` achieve `[0.30, 0.65, 0.85]` (ranking **`C > B > A`**, so `C` looks best), whereas on the synthetic damage test they achieve `[0.30, 0.90, 0.80]` (ranking **`B > C > A`**, picking `B` as best). Both agree `A` is worst, but swap the top two — giving a **meta-correlation of only `0.50`** **(S15)**.

#### Published results: why transfer is unreliable across tasks

Testing this idea across real NLP benchmarks (`Eigler et al., ACL SRW 2026`) reveals dramatic inconsistency **(S16)**:

| Benchmark & Generator Model | Meta-Correlation (Human vs. Synthetic Metric Ranking) | What this means in plain terms | Slide |
| --- | --- | --- | --- |
| **Czech CUS-QA** (`Qwen 3`, zero-shot) | **`0.956`** | Synthetic test picked almost the exact same metric winner as humans | S16 |
| **RoSE summarization** (`Llama 3.3`, few-shot) | **`0.043`** | Almost zero agreement — synthetic rankings were basically useless | S16 |
| **English → Hausa WMT21** (`Qwen 3`, zero-shot) | **`0.032`** | Almost zero agreement on low-resource translation | S16 |

## 3. Open Research Gaps and Proposed Experimental Plan

Looking at that collapse (`0.956` down to `0.032`), the literature leaves **three open gaps** **(S17)**:

1. **Label validity (Do labels match real severity?)** **(S17)**: Asking for or making a "minor" 1-word edit does not guarantee a minor error — deleting `"not"` is a tiny string change that completely reverses meaning.
2. **Error coverage (Do fake mistakes look like real LLM mistakes?)** **(S17)**: Rule swaps rarely mimic subtle real errors, such as a summary quietly turning *"X is associated with Y"* into *"X causes Y"*.
3. **Transfer (Do synthetic tests lead to the right metric choice?)** **(S17)**: Even if a metric passes synthetic checks, does choosing metrics using synthetic data match choosing metrics using real human judgments?

### Proposed WMT MQM transfer study (Experimental objective, S18)

To answer *"When can synthetic tests safely guide metric choice?"*, Slide 18 outlines a direct comparison plan **(S18)**:

- Build **controlled synthetic errors** using both rule-based edits and LLM-generated edits to map *which specific translation mistakes* each metric actually notices.
- Compare those synthetic rankings directly against **existing `WMT MQM` (Multidimensional Quality Metrics)** human annotations—real translations where human experts marked and severity-rated authentic errors—to measure whether synthetic tests support the **same metric choice** as human judgments **(S18)**.

> [!note] Supplementary — Reproducing the slide Overlap F1 and Spearman rank numbers
> You can check every single number on Slides 2, 4, 8, and 15 in a few lines of plain Python (no external packages needed):
> - **Word-overlap F1 (`S2/S8`):** Treat words as bags of tokens (ignoring capitalization and trailing period). The reference *"The doctor advised the patient not to drink alcohol"* has `9` words; each candidate has `8` words.
>   - *Paraphrase ("...avoid alcohol")* shares `4` tokens (`the`, `the`, `patient`, `alcohol`) $\rightarrow$ $\text{F1} = \frac{2 \times 4}{9 + 8} = \frac{8}{17} = 0.471$.
>   - *Dropping `"not"`* shares `8` tokens $\rightarrow$ $\frac{16}{17} = 0.941$.
>   - *Swapping `"avoid"` to `"drink"`* adds 1 shared token (`drink`) $\rightarrow$ $\frac{10}{17} = 0.588$.
> - **Spearman correlation (`S4/S15`):** $\rho = 1 - \frac{6\sum d_i^2}{n(n^2-1)}$ yields `1.00`, `0.00`, and `0.50` identically.
>
> ```python
> from collections import Counter
>
> def token_f1(ref: str, cand: str) -> float:
>     r_cnt = Counter(ref.lower().rstrip(".").split())
>     c_cnt = Counter(cand.lower().rstrip(".").split())
>     overlap = sum((r_cnt & c_cnt).values())
>     return 2 * overlap / (sum(r_cnt.values()) + sum(c_cnt.values()))
>
> def spearman(xs: list[float], ys: list[float]) -> float:
>     def rank_desc(vals: list[float]) -> list[float]:
>         order = sorted(range(len(vals)), key=lambda i: -vals[i])
>         r = [0.0] * len(vals)
>         for pos, idx in enumerate(order, 1):
>             r[idx] = float(pos)
>         return r
>     rx, ry = rank_desc(xs), rank_desc(ys)
>     n = len(xs)
>     return 1.0 - (6.0 * sum((a - b) ** 2 for a, b in zip(rx, ry))) / (n * (n * n - 1))
>
> ref = "The doctor advised the patient not to drink alcohol."
> cand_a = "The physician recommended that the patient avoid alcohol."
> cand_b = "The doctor advised the patient to drink alcohol."
> cand_edit = "The physician recommended that the patient drink alcohol."
>
> print(f"S2 Overlap F1: valid={token_f1(ref, cand_a):.3f}, reversed={token_f1(ref, cand_b):.3f}")
> print(f"S8 Overlap F1: avoid={token_f1(ref, cand_a):.3f}, drink={token_f1(ref, cand_edit):.3f}")
> print(f"S4 Spearman: A={spearman([5, 4, 2, 1], [0.95, 0.80, 0.50, 0.20]):.2f}, B={spearman([5, 4, 2, 1], [0.45, 0.85, 0.30, 0.70]):.2f}")
> print(f"S15 Meta-correlation: {spearman([0.30, 0.65, 0.85], [0.30, 0.90, 0.80]):.2f}")
> # S2 Overlap F1: valid=0.471, reversed=0.941
> # S8 Overlap F1: avoid=0.471, drink=0.588
> # S4 Spearman: A=1.00, B=0.00
> # S15 Meta-correlation: 0.50
> ```

## Common misconceptions and important distinctions

- **High surface overlap $\neq$ accurate translation:** `Overlap F1` jumps from `0.471` to `0.941` when deleting `"not"` because 8 of 9 words still match verbatim **(S2–S3)**.
- **Learned neural metrics aren't immune either:** `COMET-QE` is a neural cross-lingual metric, yet on Karpinska et al. (2022) it still gave *"Murray won..."* a higher score than *"Murray lost..."* against the German source *"Murray verlor..."* **(S9)**.
- **Meta-evaluation vs. Meta-correlation (`Meta-Judge`):** *Meta-evaluation* asks *"Do metric scores match human ratings of translations?"* **(S3–S4)**; *meta-correlation* in Eigler et al. (2026) goes one level higher and asks *"Does ranking Metrics A/B/C on synthetic errors match ranking Metrics A/B/C on human ratings?"* **(S13, S15)**.
- **Tiny text edit $\neq$ minor semantic error:** label validity breaks whenever a 1-token deletion (`not`) or swap (`avoid -> drink`, `lost -> won`) reverses the meaning **(S8, S17)**.
- **Passing on one benchmark doesn't prove transfer elsewhere:** `0.956` agreement on Czech CUS-QA dropped to `0.043` on RoSE summarization and `0.032` on En→Hausa WMT21 **(S16)**.

## Summary

- Human meta-evaluation scales poorly (`1,000 × 10 = 10,000` ratings; `22,000` in RoSE) and shifts when outliers are removed (`BLEU` drops `0.85 -> 0.58`) **(S4–S6)**.
- Three synthetic paradigms offer different lenses: **Controlled Perturbations** (`CheckLists`, `DEMETR`) test if a metric reacts when a specific error is injected **(S7–S9)**; **Anchor Comparisons** calibrate a synthetic summary against `1–5` human-rated anchors via pairwise LLM comparisons **(S10–S12)**; **Meta-Judge** tests whether synthetic damage levels produce the same metric winner as humans **(S13–S16)**.
- Because ranking transfer swings wildly across settings (`0.956` Czech QA vs. `0.043` RoSE and `0.032` En→Ha WMT21), the seminar motivates testing **label validity**, **error coverage**, and **transfer** directly against human **WMT MQM** annotations **(S16–S18)**.

## Review and potential oral questions

1. **In Slide 2 and Slide 8, why does Overlap F1 give `0.941` to a reversed translation and rise from `0.471` to `0.588` when replacing `avoid` with `drink`?**
2. **What is meta-evaluation, and how do Mathur et al. (ACL 2020) and Liu et al. (ACL 2023) expose weaknesses in human meta-evaluation benchmarks?**
3. **Compare Perturbation CheckLists (Sai et al., 2021) and DEMETR (Karpinska et al., 2022). What startling failure did DEMETR reveal about `COMET-QE` relative to `BLEURT` and `BERTScore`?**
4. **Trace how Approach II (Hu et al., ACL 2025) estimates a `3/5` rating for the edited revenue summary on Slides 11–12 without collecting a new `1–5` absolute human score.**
5. **Explain the difference between the two rankings compared by "meta-correlation" in Eigler, Libovický & Hurych (2026) on Slides 13–15.**
6. **Why did Czech CUS-QA (`0.956`) show high ranking agreement while RoSE (`0.043`) and En→Ha WMT21 (`0.032`) failed, and what does this imply about trusting a synthetic benchmark blindly?**
7. **State the three open research gaps on Slide 17 (*label validity*, *error coverage*, *transfer*) with a concrete example for each.**
8. **Why does the research plan on Slide 18 use existing *WMT MQM* annotations alongside rule-based and LLM-generated edits?**

> [!question]- Short answers
> 1. `Overlap F1` counts shared surface words without semantic role or negation sensitivity: keeping all words except `"not"` yields `8` matching tokens out of `(9+8)/2`, giving `16/17 = 0.941`; changing `"avoid"` to `"drink"` shares `"drink"` with `"not to drink alcohol"`, raising matching tokens from `4` to `5` (`10/17 = 0.588`) **(S2, S8)**.
> 2. **Meta-evaluation** measures agreement (e.g., Spearman correlation) between metric scores and human ratings **(S3–S4)**. Liu et al. (2023) highlight huge annotation cost (`22,000` RoSE annotations across `28` systems), while Mathur et al. (2020) show BLEU correlation plunges from **`0.85` to `0.58`** once outlier systems are removed — and aggregate correlations still hide which error types metrics miss **(S6)**.
> 3. **Perturbation CheckLists** compare score deltas against human penalty ratings, whereas **DEMETR** measures pass rate (`score(original) > score(edited)`) **(S7)**. On Slide 9, replacing `"lost"` with `"won"` against German `"verlor"` is caught by `BLEURT` and `BERTScore`, yet **`COMET-QE (Source, Pert) > COMET-QE (Source, MT)`** **(S9)**.
> 4. Two factual edits (`20% -> 25%`, `50 -> 500`) turn a reference summary into a new synthetic candidate **(S11)**. Pairwise LLM judgments against calibrated human-rated anchors beat `2/5`, tie `3/5` (1 win vs. 1 loss on different anchors), and lose to `4/5` — placing its estimated score at **`3/5`** **(S12)**.
> 5. Ranking 1 orders competing **evaluation metrics** by their agreement with **human quality ratings**; Ranking 2 orders those **same metrics** by their agreement with **LLM-requested damage levels** (`0..5`, less damage ranked higher). On Slide 15, `C > B > A` vs. `B > C > A` swaps the top two metrics, yielding meta-correlation **`0.50`** **(S13–S15)**.
> 6. Synthetic damage generation does not generalize uniformly across tasks, languages, or judge models (`0.956` in Czech CUS-QA vs. `0.043` in summarization and `0.032` in low-resource `En -> Ha`) **(S16)**. A synthetic benchmark cannot be assumed to preserve metric selection rankings on a new task without transfer validation **(S17–S18)**.
> 7. **Label validity:** small surface edits can cause severe semantic inversions (deleting `"not"` reverses meaning). **Error coverage:** synthetic perturbations often omit realistic subtle LLM mistakes (turning association into causation). **Transfer:** synthetic benchmarks can pick Metric B over C even when humans prefer C **(S15, S17)**.
> 8. Rule-based and LLM-generated edits measure per-error-type detection controllably, while **WMT MQM** supplies real translation errors marked and severity-rated by human annotators — letting us verify whether synthetic error tests select the same metrics as real human MQM judgments **(S18)**.

## References

- Seminar slides: `Evaluating the Reliability of NLP Metrics Using Synthetic Data` (local teaching source, slides 1–20; private course material, not published).
- Mathur, Baldwin, and Cohn (ACL 2020). *Tangled up in BLEU: Reevaluating the Evaluation of Automatic Machine Translation Evaluation Metrics*.
- Sai et al. (EMNLP 2021). *Perturbation CheckLists for Evaluating NLG Evaluation Metrics*.
- Karpinska et al. (EMNLP 2022). *DEMETR: Diagnosing Evaluation Metrics for Translation*.
- Liu et al. (ACL 2023). *Revisiting the Gold Standard: Grounding Summarization Evaluation with Robust Human Evaluation*.
- Hu et al. (ACL 2025). *A Dual-Perspective NLG Meta-Evaluation Framework with Automatic Benchmark and Better Interpretability*.
- Eigler, Libovický, and Hurych (ACL SRW 2026). *LLM as a Meta-Judge: Synthetic Data for NLP Evaluation Metric Validation*.

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
