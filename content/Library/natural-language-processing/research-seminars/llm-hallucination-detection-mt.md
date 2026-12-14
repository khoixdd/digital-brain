---
title: Seminar Hallucination Mitigation in LLM MT — Detection, Decoding-Time, and Training-Time Methods
note_id: natural-language-processing-research-seminars-llm-hallucination-detection-mt
lang: en
type: article
order: 207
sources:
  - "Mitigating Hallucinations in LLM Translation (local teaching source) (slides 1–19)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - nlp
  - machine-translation
  - hallucination
  - llm
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar presentation `Mitigating Hallucinations in LLM Translation` (local teaching source, 19 slides), covering three core papers — Benkirane et al. (EMNLP 2024 Findings), Sennrich et al. (EACL 2024), and Tang et al. (NAACL 2025) — plus a Chinese-to-Vietnamese selective repair proposal **(S1–S19)**. **(S12)** means "slide 12". Visual slides (S6–S14, S16–S18) were rendered and checked as images. Student names and course identifiers are omitted.
> **Original vs. supplementary.** Plain prose explains what is on the slides in clear, beginner-friendly steps. Blocks titled **Supplementary** add intuition and runnable Python checks not shown on the slides. **Proposal note:** Slides 16–18 describe an untested research plan rather than finished experiments.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

When a Large Language Model (LLM) translates a sentence, its output almost always reads smoothly — even when it completely invents a fact or gets stuck repeating one word over and over. Because fluent wording hides these failures, **hallucinations in machine translation (MT)** are surprisingly deceptive **(S1–S2)**.

This seminar walks through **three stages where we can fight MT hallucinations**, moving from checking the output after translation to changing how tokens are picked or how the model is trained, and then proposes a practical **Chinese → Vietnamese (`Zh -> Vi`)** repair pipeline on the **VLSP 2022** dataset **(S1, S4, S15–S18)**:

1. **Detection after translation** (flagging bad outputs without needing a human reference translation).
2. **Intervention during decoding** (steering the model away from detached words while it generates each token).
3. **Intervention during training** (building clean-vs-hallucinated preference pairs offline so deployment stays fast).

**Learning objectives.** After reading this note, you should be able to:

- Tell apart **hallucination**, **omission**, and **valid paraphrasing**, and sort MT hallucinations along four axes: severity, detachment, oscillatory loops, and off-target/script leaks **(S2–S3)**.
- Explain why the **HalOmi** detection benchmark uses binary labels and **Matthews Correlation Coefficient (MCC)** instead of raw accuracy, and why detectors struggle on low-resource languages **(S5–S7)**.
- Understand **Source- and Language-Contrastive Decoding** intuitively and from its formula, along with its speed and high-resource quality trade-offs **(S8–S10)**.
- Trace the offline **mining → QE detection → epsilon + LaBSE repair → Scaled CPO** training pipeline (`L'_P + L_NLL`) and explain why general `ALMA` data must be mixed back in **(S11–S14)**.
- Evaluate the group's **selective gate + 1-call repair** proposal on `VLSP 2022` across hallucination rate, translation quality, and compute cost **(S15–S18)**.

## 1. Problem Definition and Error Taxonomy

People often confuse "bad translation" with hallucination, so the seminar starts by drawing clear boundaries using the Chinese sentence **会议推迟到周五。** (*"The meeting was postponed until Friday."*) **(S2)**:

| Error / Output Type | Example Output | What actually went wrong (or right)? | Slide |
| --- | --- | --- | --- |
| **Hallucination** | *Cuộc họp hoãn đến thứ Sáu **vì mưa lớn**.* | The model **invented** *"because of heavy rain"* — fluent Vietnamese, zero evidence in the Chinese source. | S2 |
| **Omission** | *Cuộc họp đã được hoãn.* | It **left out** *"Friday"*. Missing information is a loss, not an invented fact. | S2 |
| **Paraphrase** | *Cuộc họp được dời sang thứ Sáu.* | Uses different wording (*dời sang*), but preserves the exact meaning. Valid translation. | S2 |
| **Real LLM loop** | Source: *"The answer keys will be available on the application portal by February 21, 2024."* (`NewsCrawl En -> Zh`) | `ALMA-7B-R` gets stuck outputting `答案答案答案答案…` (*answer, answer, answer…*). After mitigation, it cleanly translates: `答题卡答案将于2024年2月21日…`. | S2 |

In short: **omission** drops real information, **paraphrasing** rewords real information faithfully, and **hallucination** injects **unsupported content or detached loops** into otherwise fluent text **(S2)**.

Because different tools fix different mistakes, the seminar groups MT hallucinations into **four dimensions** **(S3)**:

1. **Severity (how much of the sentence is fabricated)** — Dale et al. (2023) split errors into four levels: `No` hallucination, `Word-level` (1–2 invented words), `Partial` ($\ge 3$ invented words), and `Full` (the entire sentence is unrelated) **(S3)**.
2. **Detachment (what did the model ignore?)** — Zhang et al. (2026) separate **source detachment** (inventing facts not present in the source sentence) from **instruction detachment** (ignoring the prompt or target-language rules) **(S3)**.
3. **Oscillatory loops (getting stuck repeating)** — Raunak et al. (2021) count **repeated $n$-grams (TNG)** when the translation repeats phrases far more often than the source sentence does **(S3)**.
4. **Off-target / Script leaks (wrong language)** — Sennrich et al. (2024) track outputs that stay in the source language or English, or accidentally copy untranslated source characters into the target text **(S3)**.

### Where to intervene

Think of a translation pipeline from input to finished sentence. We can step in before translation (cleaning training data, better prompts/RAG), after translation (detecting bad outputs or reranking candidates), *while* words are being generated, or during model training **(S4)**. The seminar focuses on three core interventions:

| Stage | Core Idea in Plain Words | Representative Paper | Slide |
| --- | --- | --- | --- |
| **1. Detection (Post-MT)** | Inspect `(source, translation)` afterwards and raise an alarm — without seeing a gold human reference | Benkirane et al. (EMNLP 2024 Findings) | S4 |
| **2. Decoding-time** | Adjust token probabilities at every generation step so words must rely on the source and stay in the target language | Sennrich et al. (EACL 2024) | S4 |
| **3. Training-time** | Find rare errors offline, repair them into clean examples, and fine-tune the model with preference optimization (`Scaled CPO`) | Tang et al. (NAACL 2025) | S4 |

## 2. Post-MT Reference-Free Detection (Benkirane et al., 2024)

Before you can fix a hallucination selectively, you need to know *when* one happened — ideally in a **reference-free** way (you only have the source sentence $X$ and the model's translation $Y$, not a human gold translation) **(S4–S6)**.

### 2.1 HalOmi setup and evaluation metric

To test detectors fairly on real model mistakes, Benkirane et al. take Dale et al. (2023)'s **HalOmi** dataset (originally 18 translation directions, 2,865 pairs) and remove synthetic fake errors, keeping only **natural translations**: a **German ↔ English (`DE <-> EN`) development set** (301 pairs) and **16 test directions** (2,558 pairs split evenly into 8 **high-resource languages (HRL)** and 8 **low-resource languages (LRL)**) **(S5)**.

Two practical evaluation choices matter here **(S5)**:

- **Why binary labels (`0` vs `1`)?** Very few examples fall into each separate severity bucket (`Word-level`, `Partial`, `Full`), so the authors merge all three hallucination levels into **`1` (Hallucination)** vs. **`0` (No Hallucination)** **(S5)**.
- **Why MCC instead of Accuracy?** In high-resource pairs, **79–94% of sentences are clean** (and **96.6% of `EN -> RU` outputs are clean**!). A lazy detector that blindly guesses "clean" on every single sentence would score **96.6% accuracy** on `EN -> RU` while catching zero hallucinations. Instead, they use **Matthews Correlation Coefficient (MCC)** (ranging from `-1` to `+1`), which only rewards detectors that balance true positives, false alarms, and missed hallucinations **(S5)**.

### 2.2 Three detector architectures

Each detector takes `(Source X, Translation Y)` and outputs `1` (hallucination) or `0` (clean) **(S6)**:

1. **Reference-free Quality Estimation SOTA (`BLASER 2.0-QE`)**: a dedicated multilingual quality estimation model that scores `(X, Y)` on a continuous scale and converts low scores to `1` **(S6)**.
2. **Cross-lingual Embeddings (4 models)**: encode $X$ and $Y$ separately using sentence embeddings (`SONAR`, `GPT-3-L`, `Cohere`, `Mistral`) and measure their cosine similarity $\cos(X, Y)$. Intuitively, if the translation wandered off to talk about "heavy rain" that was never in the source, its vector drifts away from the source vector. Whenever $\cos(X, Y) < \tau$, the detector flags a hallucination — using a **single threshold $\tau$ tuned only on `DE <-> EN` ($n = 301$)** **(S6)**.
3. **Zero-shot LLMs (8 models)**: ask an LLM directly (at `temperature = 0`, max `15` tokens) whether `(X, Y)` contains a hallucination (`0` or `1`), without any threshold tuning (`GPT-4/4o`, `Claude`, `Llama3-70B`, `Command-R`, `Mistral`) **(S6)**.

### 2.3 Results and limitations across HRL and LRL

- **High-Resource pairs work decently (8 directions)** **(S7)**: `Llama3-70B` averages **0.63 MCC**, clearly ahead of `BLASER-QE` (**0.46 MCC**). Cross-lingual embeddings (`GPT emb` and `SONAR` — reaching `0.67` on `HRL -> EN` on S7 and `0.65` on `ZH -> EN` on S15) also beat `BLASER-QE`. On `EN -> HRL`, `Llama3-70B` scores `0.59` vs. `BLASER-QE`'s `0.37` **(S7, S15)**.
- **Low-Resource pairs collapse (8 directions)** **(S7)**: **every single detector falls below 0.35 MCC**. `Claude Sonnet` slightly edges out other LLMs (`+0.03 MCC`), peaking around `0.35` on `ES -> LRL`, while on `ES <-> YO`, `Opus` hits **0.28** vs. `BLASER-QE` **0.11** (on `LRL -> EN`, both `Opus` and `BLASER-QE` reach `0.28`) **(S7)**.
- **Three practical takeaways** **(S7, S15, S18)**:
  1. A sentence-level `0/1` flag **tells you neither which words were hallucinated nor how to fix them**.
  2. Tuning one cosine cutoff $\tau$ on German–English (`DE <-> EN`) **does not transfer well** to low-resource languages.
  3. Small LLM detectors like `Llama3-8B` proved too unreliable and were excluded by the benchmark analysis **(S15, S18)**.

## 3. Decoding-Time Mitigation: Contrastive Decoding (Sennrich et al., 2024)

Instead of checking finished outputs later or retraining a huge model, Sennrich et al. intervene **while the model is generating words one token at a time** **(S8)**.

The key intuition is simple: ask *why* the model wants to generate the next token $y_i$.
- Suppose the model is translating `"I like apples"` into French, and considers a word that is just as likely when you feed it a completely unrelated sentence like `"The train is late"`. That word clearly does **not** come from `"I like apples"` — it is a boilerplate prior or hallucination!
- Or suppose it considers a Spanish word while asked to translate into French. That word is **off-target**!

To catch both mistakes, **Source- and Language-Contrastive Decoding** runs the frozen MT model or LLM in **three parallel forward passes at every token step** **(S8)**:

```mermaid
flowchart LR
    X1["+ True input (X, ly)<br/>'I like apples' -> French"] --> M["Frozen MT / LLM<br/>3 parallel forward passes per step"]
    X2["- Source-contrastive (X')<br/>'The train is late' -> French"] --> M
    X3["- Lang-contrastive (ly')<br/>'I like apples' -> Spanish"] --> M
    M --> CS["Contrastive Token Score<br/>p_true - 0.7*p_src - 0.1*p_lang"]
    CS --> OUT["Source-grounded and on-target output<br/>J'aime les pommes"]
```

*Caption: Source- and language-contrastive decoding mechanism adapted from Slide 8 (Sennrich et al., 2024, Fig. 1).*

Looking at the formula **(S8)**:

$$
s(Y, X) = \sum_{i=1}^{|Y|} -\log \Big[ \, p(y_i \mid y_{<i}, X, l_y) - \lambda_{\text{src}}\, p(y_i \mid y_{<i}, X', l_y) - \sum_{l_{y'} \in L_c} \lambda_{\text{lang}}\, p(y_i \mid y_{<i}, X, l_{y'}) \, \Big]
$$

Reading inside the brackets token-by-token:
- $p(y_i \mid y_{<i}, X, l_y)$ (`p_true`) is the probability under the **real source $X$ and real target language $l_y$**.
- $-\lambda_{\text{src}}\, p(y_i \mid y_{<i}, X', l_y)$ (`- 0.7 * p_src` on S8) **subtracts** the token's probability when the source is replaced by an **unrelated sentence $X'$**, punishing source detachment.
- $-\sum \lambda_{\text{lang}}\, p(y_i \mid y_{<i}, X, l_{y'})$ (`- 0.1 * p_lang` on S8) **subtracts** the token's probability when generating in a **wrong language $l_{y'}$**, punishing off-target words.

### Results, ablations, and practical limits

- **Dramatic error drops on multilingual NMT (`M2M-100 418M` & `SMaLL-100`, 57 Flores-101 directions, beam 5)** **(S9)**:
  - Severe failures (`chrF2 < 10`) drop steeply on `M2M-100`: on low-resource unseen pairs (`LRL X-branch`, 29 dirs) from **13.0% → 2.0%** (`+3.3 chrF2`), on `HLMT` (25 dirs) from **2.1% → 0.5%** (`+0.4 chrF2`), and across all `57` pairs from **7.3% → 1.2%**.
  - Overall, severe errors drop by **83%** (`M2M-100`) and **67%** (`SMaLL-100`), while oscillatory loops (**TNG**) drop by **75–92%** (`-92%` overall) **(S9)**.
  - **The catch on high-resource pairs:** on clean `High-res (4)` directions that already had `0.0%` severe errors, subtracting contrastive penalties from every single sentence nudges quality slightly down by **`-0.6 chrF2`** (**`61.3 -> 60.7 chrF2`**, Table 1) **(S9)**.
- **How many unrelated sentences $X'$ do you need? (`M2M-100`, Table 5)** **(S10)**: `Baseline = 38.97 chrF2 / 16.40 spBLEU`; **`C_src` with just 1 random input = 40.31 / 16.60**; 2 inputs = `40.39 / 16.68`; 3 inputs = `40.41 / 16.67`. In short, **a single random contrastive sentence gets nearly the whole `+1.34 chrF2` boost** **(S10)**.
- **Does it work for LLMs too? (`Llama-2 Chat` 7B/13B zero-shot, 4-bit greedy, `En -> De/Fr`, Fig. 2)** **(S10)**: yes — language-contrastive decoding cuts wrong-language outputs from **~6–9% down to 0–2%** as long as $\lambda_{\text{lang}} \le 0.7$. Above `0.7`, the penalty becomes too aggressive and hurts `chrF2`/`BLEU` **(S10)**.
- **Practical limits** **(S10)**: running multiple parallel forward passes on **every single sentence** wastes compute on normal clean sentences, slightly harms clean HRL quality, and requires direct access to raw token logits (impossible on closed APIs that hide probabilities) **(S10)**.

## 4. Training-Time Mitigation: Offline Repair + Scaled CPO (Tang et al., 2025)

What if we want **zero extra passes when serving users**? Natural hallucinations happen rarely in strong LLMs — only **~0.13%** of translations in `ALMA-7B-R` — so standard preference datasets almost never show the model how a hallucinated sentence looks versus a clean fix **(S11)**.

Tang et al. solve this by **mining and fixing rare mistakes offline** before training a lightweight **LoRA (rank 16)** adapter **(S11–S12)**:

1. **Mine NewsCrawl (§4.3)**: translate 2M–10M `En -> X` sentences using `ALMA-7B-R` (`beam 5`) to collect enough rare mistakes **(S11)**.
2. **Detect faulty outputs (§2.1)**: score each translation with `BLASER 2.0-QE` and compute a hallucination score $\text{HS} = 1 - \text{QE}/5$; anything with **$\text{HS} \ge 0.5$** is flagged as faulty ($y_d$) **(S11)**.
3. **Post-hoc Repair (§2.2)**: instead of throwing away those hard sentences, generate a clean version $y_p$ for each faulty $y_d$, producing **16,612 training triplets** $(x, y_p, y_d)$ **(S11)**. How do they generate $y_p$? On faulty dev examples (S12), they compare four strategies:
   - `MCBeam + LaBSE` (beam 5 re-ranking): `67.3%` Average Mitigation Rate (Avg MR).
   - `NLLB-3.3B` fallback (beam 40): `96.5%` Avg MR.
   - `Epsilon sampling + MBR (COMET)` ($\varepsilon = 0.02$): `99.2%` Avg MR.
   - **`Epsilon sampling ($\varepsilon = 0.02$, 40 candidates) + LaBSE re-ranking`:** drops tiny low-probability tokens ($p < 0.02$), samples 40 diverse translations from the source $x$, and picks the candidate with highest **LaBSE source–candidate similarity** — achieving **`99.6%` Avg MR** **(S12)**!
4. **Train with Scaled CPO (§3)**: fine-tune `LoRA` (rank 16) on those `16,612` triplets **mixed with general `ALMA` preference pairs ($D_{\text{alma}}$)** **(S11, S13)**.

### Optimization objective (`Scaled CPO`)

In standard preference optimization (like DPO/CPO), a winner $y_p$ and loser $y_d$ are treated the same whether $y_d$ is slightly off or completely unhinged. **Scaled Contrastive Preference Optimization** adds an external quality margin and combines two loss terms **(S13)**:

$$
L'_P = -\mathbb{E}\left[\log \sigma\left( \beta \log \frac{\pi_\theta(y_p \mid x)}{\pi_\theta(y_d \mid x)} + \beta \log \frac{\varphi(x, y_p)}{\varphi(x, y_d)} \right)\right] \qquad (\text{Eq. 7})
$$

$$
L'_{\text{CPO}} = L'_P + L_{\text{NLL}} \qquad (\text{Eq. 8})
$$

Breaking the two pieces down intuitively **(S13)**:

- **$L'_P$ (learn the preference, Eq. 7):** $\frac{\pi_\theta(y_p \mid x)}{\pi_\theta(y_d \mid x)}$ pushes the model $\pi_\theta$ to assign much higher probability to the repaired translation $y_p$ than the hallucinated one $y_d$, while $\frac{\varphi(x, y_p)}{\varphi(x, y_d)}$ uses fixed external scores (`HS` or `COMET`, scaled by $\beta$) so pairs with larger quality gaps send a stronger training signal.
- **$+ L_{\text{NLL}}$ (learn to generate the repair, Eq. 8):** directly rewards generating the clean tokens of $y_p$ (standard supervised negative log-likelihood), anchoring the model so it does not drift into awkward outputs just to avoid $y_d$.
- **Why mix general data $D_{\text{alma}}$?** If you train *only* on hallucination repair triplets, general translation quality drops (`WMT'23 COMET` falls from **81.8 to 80.8**). Mixing back general `ALMA` preference pairs recovers quality to **81.6** **(S13)**.

### Test results, loss ablation, and compute cost

| Model / Ablation | Avg HR (%) (`Dmtest` / `Dmdev`) | `COMET` (`WMT'23`) | Takeaway | Slide |
| --- | --- | --- | --- | --- |
| `NLLB-3.3B` | `1.743%` | `75.9` | Stronger hallucinations than ALMA | S14 |
| `ALMA-7B-R` (Baseline) | `0.127%` | `81.8` | Rare natural hallucinations (~0.13%) | S14 |
| Scaled CPO ($M_p$, triplets only) | `0.005%` | `80.8` | Cuts HR, but `COMET` drops by `1.0` | S14 |
| **Scaled CPO + ALMA ($M_{p+a}$)** | **`0.005%` (−96% relative)** | **`81.6`** | **Best balance: −96% HR, COMET preserved** | S14 |
| *Loss ablation on `Dmdev`:* $L'_P$ only (preference only) | `3.556%` | — | **28× worse than baseline** without `L_NLL`! | S14 |
| *Loss ablation on `Dmdev`:* $L_{\text{NLL}}$ only (SFT on repairs) | `0.078%` | — | Helps, but weaker than full loss | S14 |
| *Loss ablation on `Dmdev`:* $L'_{\text{CPO}}$ ($M_p$, full loss) | `0.005%` | — | Combining preference + NLL gives full gain | S14 |

Wait — why did **$L'_P$ only** blow up to `3.556%`? Because a pure ranking loss only cares about making $y_p$ *more probable than* $y_d$, which can push probability mass onto unforeseen garbled sequences unless $L_{\text{NLL}}$ anchors generation to $y_p$ **(S13–S14)**.

Even though **deployment adds zero latency**, creating the dataset isn't cheap: evaluation/mining inference took **~1,150 V100 GPU-hours** on the large `Dmdev/test` sets (while `LoRA` training itself took **< 1 hour on $8 \times \text{H100}$**). Also, Tang et al. tested **`En -> X` only** and measured HR using external `BLASER 2.0-QE` ($\text{HS} \ge 0.5$) **(S14–S15)**.

## 5. Cross-Paper Synthesis and Chinese → Vietnamese Proposal

Putting all three papers side by side reveals why none of them solves everything alone **(S15)**:

- **Detection (`Benkirane et al., 2024`)** spots errors (`0.63` mean HRL MCC for `Llama3-70B`; `0.65` on `ZH -> EN` for `SONAR`), but does **not** fix them and collapses (`< 0.35`) on low-resource pairs **(S7, S15)**.
- **Decoding-time (`Sennrich et al., 2024`)** needs zero training and cuts severe errors (`-67–83%`) and loops (`-75–92%`), but runs extra passes on **every** sentence and hurts clean HRLs (`-0.6 chrF2`) **(S9–S10, S15)**.
- **Training-time (`Tang et al., 2025`)** cuts HR by `96%` with zero test-time latency, but demands massive offline mining compute (`~1,150 V100 GPU-hours`) and only tested `En -> X` **(S14–S15)**.

### Proposed Chinese → Vietnamese selective repair pipeline (Hypotheses, S16–S18)

To combine the cheapness of inference-time methods with the precision of targeted repair — *without* paying extra compute on clean sentences — the seminar proposes a testable hypothesis for **Chinese → Vietnamese (`Zh -> Vi`)** translation on **VLSP 2022** **(S16)**:

> **Core hypothesis:** Only flag suspicious initial drafts $y_0$, then spend **1 repair call** prompting the LLM to verify the draft against the Chinese source before rewriting. This should beat blind retranslation without hurting clean drafts **(S16)**.

```mermaid
flowchart LR
    D["1. Data<br/>VLSP 2022 Zh->Vi<br/>Dev 1,000 / Test 1,000"] --> M["2. Draft<br/>Qwen2.5-3B 1-pass -> y0"]
    M --> G{"3. Selective Gate<br/>Han leakage OR LaBSE cos(x, y0) < tau"}
    G -->|Clean| K["Keep y0 untouched<br/>0 extra calls"]
    G -->|Flagged| R["4. 1-Call Repair Branches<br/>A Keep | B Retranslate | C Edit | D Source-Guided"]
    K --> E["5. Eval: HR, chrF++, COMET-22, Side Effects"]
    R --> E
```

*Caption: Experimental blueprint for selective inference-time repair from Slide 16 (untested hypothesis prior to pilot evaluation).*

How each stage works in the proposed blueprint **(S16–S18)**:

1. **Dataset (`VLSP 2022 Zh -> Vi`)** **(S17)**: uses `Train = 300,348` pairs (for optional few-shot examples or small LoRA/CPO experiments), **`Dev = 1,000`** (to tune the `LaBSE` cutoff $\tau$ and lock prompts), and **`Test = 1,000`** (held out across all strategies). Because VLSP 2022 contains clean pairs without hallucination labels, model drafts are scored by a **blind LLM Judge (`> 8B`, different model family)** returning structured JSON `{label, span, reason}` **(S16–S18)**.
2. **One-pass Draft (`Qwen2.5-3B`)** **(S16)**: translates all $N$ sentences once to produce draft $y_0$.
3. **Selective Gate** **(S16–S17)**: catches two complementary clues — **Han leakage** (untranslated Chinese characters leaked into Vietnamese) **OR** **LaBSE semantic drift** ($\cos(x, y_0) < \tau$). Clean sentences bypass repair (`0` extra calls) **(S16)**.
4. **Compare 4 repair branches on the exact same $K$ flagged IDs** **(S16, S18)**:
   - **A · Baseline:** keep $y_0$ as-is (`N` calls total).
   - **B · Retranslate:** ignore $y_0$ and translate fresh from the source (`N + K` calls).
   - **C · Direct Edit:** pass source + $y_0$ and ask the model to fix errors directly (`N + K` calls).
   - **D · Source-Guided (proposed):** force a verify-against-source step before rewriting (`N + K` calls + 1 verify line) **(S16, S18)**.
5. **Three evaluation questions (`Q1–Q3`)** **(S18)**:
   - **Q1 (Did hallucinations drop?)** Measure `HR ↓`, `Fix Rate ↑`, and new side effects (`CJK%`, `Fallback%`) using the blind `> 8B` judge.
   - **Q2 (Did translation quality stay intact?)** Score all 1,000 test pairs against VLSP references with `chrF++ ↑` and `COMET-22 ↑` so models cannot "cheat" by deleting meanings (turning hallucinations into omissions!).
   - **Q3 (What is the compute cost?)** Log inference calls (`N` vs. `N + K`), extra tokens, and wall-clock latency on identical `Kaggle 2x T4` hardware **(S18)**.
- **Safety check before scaling (`Dev pilot gate`)** **(S18)**: just as `ALMA-7B-R` only hallucinated on `0.13%` of sentences, if `Qwen2.5-3B` has `baseline HR < 5%` on Dev, switch to a weaker model (`1.5B` or `NLLB`) or a noisy subset so there are enough errors to compare branches fairly **(S18)**.

> [!note] Supplementary — Verifying MCC, contrastive scoring, relative HR drop, and call budget
> The short Python script below verifies four numerical points from the slides using pure Python stdlib:
> 1. Why predicting "always clean" gives **95.0% accuracy** but **0.000 MCC** on imbalanced datasets **(S5)**.
> 2. How contrastive token scoring drops a token that looks just as likely under an unrelated sentence $X'$ **(S8)**.
> 3. Tang et al.'s relative HR reduction (`0.127% -> 0.005%` = `-96.1%`) **(S14)**.
> 4. How gating $K = 80$ flagged sentences out of $N = 1{,}000$ cuts total calls from `2,000` (all sentences) down to `1,080` **(S18)**.
>
> ```python
> import math
>
> # 1. MCC on an imbalanced dataset (S5): e.g., 95% clean, always predicting clean (0)
> tp, fp, tn, fn = 0, 0, 95, 5
> acc = (tp + tn) / (tp + tn + fp + fn)
> denom = math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn))
> mcc_trivial = 0.0 if denom == 0 else (tp * tn - fp * fn) / denom
> tp2, fp2, tn2, fn2 = 4, 2, 93, 1
> mcc_good = (tp2 * tn2 - fp2 * fn2) / math.sqrt((tp2 + fp2) * (tp2 + fn2) * (tn2 + fp2) * (tn2 + fn2))
> print(f"Always-clean: acc={acc:.2%}, MCC={mcc_trivial:.3f} | Detector: MCC={mcc_good:.3f}")
>
> # 2. Contrastive token score from Sennrich et al. (2024) on S8
> def contrastive_prob(p_true, p_src, p_lang, lam_src=0.7, lam_lang=0.1):
>     return p_true - lam_src * p_src - lam_lang * p_lang
>
> halluc_score = contrastive_prob(0.45, 0.44, 0.05)  # likely even under unrelated source X'
> grounded_score = contrastive_prob(0.40, 0.02, 0.02)  # specific to true source X and target lang
> print(f"Contrastive scores: grounded={grounded_score:.3f} > boilerplate={halluc_score:.3f}")
>
> # 3. Relative HR reduction (S14) and selective repair call count (S18)
> hr_base, hr_cpo = 0.127, 0.005
> rel_drop = (hr_cpo - hr_base) / hr_base * 100
> N, K = 1000, 80
> print(f"Tang et al. HR change: {rel_drop:.1f}% | 1,000-sent selective repair (K={K}): {N + K} vs blind {2 * N} calls")
> # Always-clean: acc=95.00%, MCC=0.000 | Detector: MCC=0.715
> # Contrastive scores: grounded=0.384 > boilerplate=0.137
> # Tang et al. HR change: -96.1% | 1,000-sent selective repair (K=80): 1080 vs blind 2000 calls
> ```

## Common misconceptions and important distinctions

- **Hallucination $\neq$ omission $\neq$ paraphrase:** dropping *Friday* is an **omission**; inventing *because of heavy rain* is a **hallucination**; expressing the same meaning cleanly in different words (*dời sang*) is a **paraphrase** **(S2)**.
- **High accuracy on HalOmi does not mean good detection:** because 79–96.6% of high-resource translations are clean, high accuracy is easy to fake — **MCC** exposes useless all-clean predictors **(S5)**.
- **Preference loss $L'_P$ alone makes hallucinations *worse*:** Table 6 on Slide 14 proves `L'_P only` raises HR to `3.556%`, whereas keeping `L_NLL` drops it to `0.005%` **(S14)**.
- **Offline compute vs. runtime speed:** Tang et al.'s `~1,150 V100 GPU-hours` and `Epsilon + LaBSE` sampling happen once offline, so deployment adds zero passes **(S11, S14)**. By contrast, Sennrich et al.'s contrastive decoding pays extra forward passes on every sentence at test time **(S8, S10)**.
- **Published evidence vs. project proposal:** the results of Benkirane et al., Sennrich et al., and Tang et al. are published findings, whereas the `VLSP 2022` selective-gate pipeline (`Qwen2.5-3B`, branches `A–D`) on Slides 16–18 is an **untested experimental blueprint** waiting for pilot runs **(S15–S18)**.

## Summary

- MT hallucinations span four axes: **severity** (`Word-level`/`Partial`/`Full`), **detachment** (`Source` vs. `Instruction`), **oscillatory loops** (`TNG`), and **off-target / script leaks** **(S3)**.
- **Post-MT Detection** (`Benkirane et al., 2024`) reaches `0.63` average HRL MCC (`Llama3-70B`), beating `BLASER-QE` (`0.46`), but drops `< 0.35` on low-resource pairs and neither locates spans nor fixes translations **(S6–S7)**.
- **Contrastive Decoding** (`Sennrich et al., 2024`) needs no training and cuts severe NMT errors by `67–83%` and loops by `75–92%` (`+3.3 chrF2` on LRLs), at the cost of `-0.6 chrF2` on clean HRLs and parallel forward passes on every input **(S8–S10)**.
- **Scaled CPO** (`Tang et al., 2025`) generates `16,612` offline triplets via `Epsilon + LaBSE` repair (`99.6%` dev MR), mixes general `ALMA` data to protect `COMET` (`81.6`), and slashes HR by `96%` (`0.127% -> 0.005%`) with zero deployment latency **(S11–S14)**.
- The seminar's **proposed `Zh -> Vi` pipeline** uses a two-part selective gate (`Han leakage OR LaBSE < tau`) and 1-call source-guided repair (`D`) on `VLSP 2022`, scored on hallucination rate, translation quality, and compute cost **(S16–S18)**.

## Review and potential oral questions

1. **How does MT hallucination differ operationally from omission and valid paraphrasing, and how do Dale et al. (2023), Zhang et al. (2026), Raunak et al. (2021), and Sennrich et al. (2024) partition the hallucination taxonomy?**
2. **Why did Benkirane et al. (2024) binarize HalOmi and use MCC rather than accuracy, and what happens to zero-shot LLM and embedding detectors when moving from HRL to LRL pairs?**
3. **Explain the intuition behind Source- and Language-Contrastive Decoding in Eq. 1–2 (Slide 8). Why does one random contrastive input capture almost all of the gain (`38.97 -> 40.31 chrF2`), while applying it everywhere still hurts clean high-resource pairs?**
4. **Why can't we train an LLM directly on natural preference data to eliminate hallucinations, and why did `L'_P only` make hallucinations much worse (`3.556%`) in Tang et al.'s ablation?**
5. **Why does Tang et al. (2025) mix general ALMA preference data ($D_{\text{alma}}$) into the Scaled CPO training set?**
6. **Compare the compute–latency trade-off of Sennrich et al. (decoding-time) vs. Tang et al. (training-time) vs. the group's selective inference-time gate.**
7. **In the proposed `Zh -> Vi` pipeline, why does the selective gate combine Han character leakage with a LaBSE cosine threshold $\tau$?**
8. **Why does Branch D (*verify source → rewrite*) differ from Branch B (*retranslate*) and Branch C (*direct edit*), and what risk must Q2 (`chrF++`, `COMET-22`) catch?**
9. **In Evaluation Q1, why must the blind LLM Judge belong to a different model family and be `> 8B` parameters? Why wasn't `Llama3-8B` used?**
10. **What is the purpose of the dev pilot gate (`baseline HR < 5%`) on Slide 18 before running the full test evaluation?**

> [!question]- Short answers
> 1. **Omission** drops meaning; **paraphrase** preserves meaning in new words; **hallucination** invents unsupported facts or oscillatory loops **(S2)**. Taxonomy axes: **severity** (`Word-level`/`Partial`/`Full`, Dale et al.), **detachment** (source vs. instruction, Zhang et al.), **oscillatory loops / TNG** (Raunak et al.), and **off-target / untranslated script** (Sennrich et al.) **(S3)**.
> 2. Original 4-class counts were too sparse, so `Small + Partial + Full` were merged into `1` vs. `0`; HRLs are **79–96.6% clean**, making raw accuracy uninformative, so **MCC** is used **(S5)**. High-resource pairs reach up to `0.63` mean MCC (`Llama3-70B`), whereas **all detectors fall below `0.35` on LRLs** and tuning a single cosine threshold $\tau$ on `DE <-> EN` ($n = 301$) fails to generalize **(S6–S7)**.
> 3. Contrastive decoding subtracts probabilities computed under an unrelated source $X'$ and wrong target languages $l_{y'}$, penalizing boilerplate, loops, or off-target tokens that appear independently of $X$ **(S8)**. Because **any** unrelated source exposes source-independent prior tokens, `1` random contrastive sentence captures `+1.34 chrF2` (nearly matching `3` inputs' `40.41`), yet uniform subtraction penalizes legitimate fluent words in clean HRL pairs (`61.3 -> 60.7 chrF2`) and triples forward passes **(S9–S10)**.
> 4. Natural hallucinations occur in only **~0.13%** of strong LLM translations (`ALMA-7B-R`), giving too few negative training pairs **(S11)**. Training with `L'_P only` (`3.556%` HR vs. `0.127%` baseline) lets the policy shift probability away from $y_d$ without anchoring generation likelihood on clean repairs — adding `L_NLL` lowers HR to `0.005%` **(S13–S14)**.
> 5. Training strictly on hallucination-repair triplets hurts general translation quality (`WMT'23 COMET` falls from **81.8 to 80.8**); mixing general ALMA preference pairs recovers it to **81.6** while keeping HR at **0.005%** **(S13–S14)**.
> 6. **Sennrich et al.** needs zero training but adds parallel contrastive passes on **all** inputs (`2N`–`3N` effort); **Tang et al.** shifts cost offline (`~1,150 V100 GPU-hours` for mining/eval inference, `<1h` LoRA on `8x H100`) for **zero** test-time passes; the **selective gate** runs only `N + K` calls (`K << N` flagged sentences) with no GPU training required **(S10, S14–S16, S18)**.
> 7. Off-target untranslated Chinese characters (**Han leakage**) are deterministic string/script failures easy to catch by character checks, whereas **fluent semantic fabrications** (e.g., adding *vì mưa lớn*) lack Chinese characters and require semantic source–target comparison via `LaBSE cos(x, y0) < tau` **(S16–S17)**.
> 8. Branch **B** ignores draft $y_0$; Branch **C** edits `source + y0` directly (risking anchor bias to the flawed draft); Branch **D** explicitly verifies $y_0$ against the Chinese source before rewriting **(S16)**. **Q2** (`chrF++`, `COMET-22` on all 1,000 test pairs) catches trivial HR drops achieved by deleting uncertain clauses (**omission**) or damaging fluency **(S18)**.
> 9. Using the same model family (`Qwen2.5`) as judge would introduce self-preference bias, and small judges (`<= 8B` such as `Llama3-8B`, explicitly excluded by Benkirane et al.) are unreliable hallucination detectors — hence a blind `> 8B` judge from a distinct family outputting structured `{label, span, reason}` JSON **(S15–S16, S18)**.
> 10. Like Tang et al.'s `0.127%` ALMA baseline, if `Qwen2.5-3B` rarely hallucinates on clean `VLSP 2022` (`HR < 5%`), too few `K` flagged errors exist to measure repair differences reliably — prompting fallback to a weaker `1.5B`/`NLLB` drafter or a noisy subset before freezing the test benchmark **(S11, S18)**.

## References

- Seminar slides: `Mitigating Hallucinations in LLM Translation` (local teaching source, slides 1–19; private course material, not published).
- Benkirane et al. (EMNLP 2024 Findings). *Machine Translation Hallucination Detection for Low and High Resource Languages using LLMs*.
- Sennrich, Vamvas, and Mohammadshahi (EACL 2024). *Mitigating Hallucinations and Off-target MT with Source- and Language-Contrastive Decoding*.
- Tang, Chatterjee, and Garg (NAACL 2025). *Mitigating Hallucinated Translations in LLMs with Hallucination-focused Preference Optimization*.
- Dale et al. (EMNLP 2023) (*HalOmi*) and Raunak et al. (NAACL 2021) (*Oscillatory Hallucinations / TNG*).
- VLSP 2022 / 2023 `ViBidirectionMT-Eval` (`Zh <-> Vi`, `arXiv:2501.08621`), `LaBSE` (Feng et al., ACL 2022), `chrF++` (Popović, WMT 2017), and `COMET-22` (Rei et al., WMT 2022).

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
