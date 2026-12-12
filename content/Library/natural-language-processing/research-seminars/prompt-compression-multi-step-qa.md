---
title: Seminar Prompt Compression — Prompt Compression for Multi-Step Question Answering
note_id: natural-language-processing-research-seminars-prompt-compression-multi-step-qa
lang: en
type: article
order: 203
sources:
  - Prompt Compression for Multi-Step QA (local teaching source) (slides 1–19)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - prompt-compression
  - multi-hop-qa
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar presentation `Prompt Compression for Multi-Step QA (local teaching source)` (slides 1–19 and accompanying speaker notes). A reference such as **(S12)** points to slide 12. Student and advisor identifiers from the title slide are omitted for privacy.
> **Original vs. supplementary.** Normal paragraphs restate the seminar content and reported paper results with slide references. Blocks or subsections titled **Supplementary** contain added explanations, Mermaid diagrams, and runnable Python code built for study; they are not part of the original slides.
> **Review status.** Generated from the seminar slides and speaker notes and not yet reviewed by the note owner.

## Overview

Modern Retrieval-Augmented Generation (RAG) systems frequently retrieve 10–20 passages and stuff all of them into a single prompt, creating severe latency, cost, and distraction bottlenecks **(S2)**. When a question requires **multi-step (multi-hop) reasoning**, standard **one-pass** prompt compressors fail because sentences needed for later reasoning hops often share few or no words with the original question **(S3, S8–S9)**. This seminar reviews the problem formulation, surveys existing prompt compression families, examines **IterCOMP** (Yun & Kim, ACL 2026) — a training-free iterative extractive compressor **(S1, S7, S10–S15)** — and details a planned Python re-implementation and evaluation across English benchmarks and Vietnamese **VIMQA** **(S16–S19)**.

As an intuitive metaphor introduced on the opening slide **(S1)**, prompt compression works like highlighting an IELTS-style reading passage: a reader marks key sentences and key nouns (for instance, *"It rises on the Tibetan Plateau in China..."* and *"Scientists warn that the delta may receive less sediment..."*) and discards the surrounding filler before answering.

**Learning objectives.** After studying this seminar note, you should be able to:

- Explain why stuffing 10–20 retrieved passages into a RAG prompt degrades both efficiency and reasoning accuracy, and why multi-hop QA introduces the "bridge-clue" trap **(S2–S3)**.
- Formulate extractive prompt compression under a fixed reader LLM and balance answer quality (EM, F1) against compactness (compression ratio) **(S4–S6)**.
- Classify the five prompt compression families and diagnose why one-pass compressors systematically drop later-hop evidence **(S7–S9)**.
- Trace the IterCOMP loop — sentence splitting, hybrid `bge-m3` scoring ($0.6 \times \text{semantic} + 0.4 \times \text{keyword}$), LLM sufficiency judging, and follow-up query generation — and interpret its reported results and ablations **(S10–S15)**.
- Evaluate the experimental design for comparing IterCOMP against `One-pass`, `LLMLingua-2`, `LongLLMLingua`, `No compression`, and `Oracle` on HotpotQA, 2WikiMultiHopQA, MuSiQue, and VIMQA, including end-to-end loop cost **(S16–S19)**.

## 1. Introduction and Motivation (S2–S3)

### 1.1 The RAG Prompt Bloat Bottleneck (S2)

In a typical RAG pipeline, a user asks a short question, the retriever fetches 10–20 documents, and all retrieved text is concatenated into the prompt alongside the question **(S2)**. As an everyday analogy from the speaker notes, this resembles sitting an exam and being handed an entire library instead of a few pages of curated notes **(S2)**.

Packing every retrieved document into the prompt creates three practical problems **(S2)**:

1. **Costly and slow:** Inference fees and latency scale directly with the number of input tokens processed by the LLM.
2. **Distracted by noise:** Crucial evidence sentences are buried inside dozens of irrelevant or partially overlapping paragraphs.
3. **Exceeds the context limit:** Smaller or locally deployed models have bounded context windows that overflow when given 10–20 long passages.

This bottleneck affects real-world deployments wherever RAG is used, including enterprise chatbots, AI web search (such as search-enabled Claude or ChatGPT), legal and medical assistants, and autonomous AI agents **(S2)**.

### 1.2 Multi-Step (Multi-Hop) Question Answering and the Bridge-Clue Trap (S3)

**Multi-step** (or **multi-hop**) **question answering** involves questions that cannot be answered from a single passage; instead, the system must link sequential pieces of evidence across multiple documents **(S3)**. Consider the running two-hop example **(S3)**:

> *"What is the capital of the country where the Mekong River rises?"*

1. **Step 1 (Document A):** *"The Mekong rises in China."* $\rightarrow$ Reveals the **bridge clue** `"China"`.
2. **Step 2 (Document B):** *"Beijing is the capital of China."* $\rightarrow$ Can only be targeted once `"China"` is known; yields the final answer `"Beijing"`.

```mermaid
flowchart LR
    Q["Question: Capital of country where Mekong rises?"] -->|"Step 1: Country?"| A["Doc A: Mekong rises in China"]
    A -->|"Bridge clue: China (not in Q)"| B["Doc B: Beijing is the capital of China"]
    B -->|"Step 2: Capital?"| Ans["Answer: Beijing"]
```

Like a detective solving a case, the reasoner needs clue 1 before searching for clue 2 **(S3)**. Crucially, the bridge entity `"China"` **does not appear in the original question**, and Document B **never mentions `"Mekong"`**. Any retrieval or prompt-compression method that scores passages solely against the original question can therefore discard Document B before reasoning even begins **(S3)**.

## 2. Problem Formulation, Goals, and Scope (S4–S6)

### 2.1 Four-Stage Pipeline and Fixed-Reader Evaluation (S4)

The task is stated concisely as **(S4)**:

> *Given a question and many retrieved documents, pick the fewest sentences that still let the AI answer correctly.*

The evaluation pipeline isolates the compressor across four stages **(S4)**:

1. **Input:** A multi-step question and 10–20 passages already retrieved by the RAG system.
2. **Compressor (component under study):** Selects important sentences and discards noise (e.g., keeping 2 sentences and dropping dozens of others).
3. **Compact context:** A short sequence of sentences kept **verbatim**, many times shorter than the raw passages.
4. **AI answers (Reader LLM):** An off-the-shelf LLM reads the compact context and generates the answer (e.g., `"Beijing"`).

Because the retriever and the reader LLM are held fixed across all compared methods, any change in downstream QA accuracy is attributable strictly to the prompt compressor **(S4)**.

### 2.2 Competing Objectives and Project Scope (S5)

Prompt compression must balance two opposing objectives **(S5)**:

- **Answer correctness:** Measured by **Exact Match (EM)** and token-level **F1** comparing the predicted answer to the gold answer.
- **Brevity (compactness):** Measured by the **compression ratio**, defined as tokens after compression divided by tokens before compression (lower is more compact; per the IterCOMP paper, compressed prompts retain roughly **14–37%** of tokens depending on the dataset) **(S5–S6)**.

Compressing to zero tokens achieves the lowest compression ratio but destroys accuracy, so a useful compressor must sit on a favorable accuracy–compactness trade-off curve **(S5)**.

| Aspect | In Scope **(S5)** | Out of Scope **(S5)** |
| --- | --- | --- |
| **Compression style** | Extractive compression (sentences kept verbatim) | Abstractive rewriting (except as baselines) |
| **Training regime** | Off-the-shelf models with no extra training | Retraining or fine-tuning the reader LLM |
| **Document source** | Passages already retrieved per question | Improving the initial retriever or searching the Internet |

### 2.3 Concrete Input–Output Example (S6)

Suppose the system receives *"What is the capital of the country where the Mekong rises?"* along with six candidate sentences extracted from retrieved passages **(S6)**:

1. *"The Mekong flows through 6 countries."* — **Noise**
2. *"The Mekong rises in Tibet, China."* — **Needed**
3. *"The Mekong Delta is Vietnam's largest rice bowl."* — **Noise**
4. *"Beijing is the capital of China."* — **Needed**
5. *"Shanghai is China's financial center."* — **Noise**
6. *"Vientiane, the capital of Laos, lies on the Mekong."* — **Noise (deceptive distractor)**

Sentence 6 is particularly dangerous because it contains both `"capital"` and `"Mekong"` from the question despite pointing to the wrong country **(S6)**. An ideal compressor produces the compact context $C$:

> *"The Mekong rises in Tibet, China. Beijing is the capital of China."*

Here only $2/6$ sentences ($\approx 33\%$) are retained, and the reader LLM reads $C$ and outputs `"Beijing"` **(S6)**. In real benchmarks with 10–20 passages, IterCOMP retains $14\text{--}37\%$ of the original tokens **(S6)**.

## 3. Existing Prompt Compression Approaches and the One-Pass Limitation (S7–S9)

### 3.1 Five Families of Prompt Compression (S7)

Prior work and the reference method fall into five groups **(S7)**:

| Approach Family | Core Mechanism | Representative Methods | Primary Limitation |
| --- | --- | --- | --- |
| **Token deletion** | Remove low-information tokens via a small LM or trained token classifier | Selective-Context, LLMLingua, LLMLingua-2 | Ignores (or barely considers) the question |
| **Question-aware** | Rank documents/tokens conditioned on the question | LongLLMLingua | Sees only the **original question** |
| **Extraction** | Select sentences closest in similarity to the question | RECOMP (extractive) | Misses later-step sentences |
| **Summarization** | Rewrite passages (or segment-by-segment) into a condensed summary | RECOMP (abstractive), CompAct | **Needs training** |
| **Iterative** | Pick evidence, judge *"enough?"*, write a follow-up query, and re-filter | **IterCOMP (ACL 2026)** | Requires **extra LLM calls** in the loop |

The decisive structural contrast is that none of the first four families generates a follow-up question to uncover later-hop evidence, whereas IterCOMP does **(S7)**.

### 3.2 How One-Pass Compression Works (S8)

Most non-iterative methods perform **one-pass compression**, consulting the original question only once across three steps **(S8)**:

1. **Score every sentence:** Measure similarity between each document sentence and the original question.
2. **Keep the top ones:** Rank sentences by score, keep the top subset, and discard everything else.
3. **Hand them to the AI:** Pass the kept sentences to the reader LLM and stop immediately — with no check for sufficiency and no mechanism to retrieve missed evidence.

For **single-step** questions such as *"What is the capital of China?"*, one-pass compression works well because the answer sentence closely resembles the question **(S8)**. For **multi-step** questions, however, later-hop sentences rarely share surface words or direct semantic overlap with the original question — acting like a highlighter that only marks words already present in the prompt **(S8)**.

### 3.3 Where One-Pass Fails: Worked Failure Trace (S9)

Applying one-pass top-2 selection to the six-sentence Mekong example against the original question yields the following illustrative ranking **(S9)**:

| Sentence | Illustrative Score | One-Pass Action | Diagnosis |
| --- | --- | --- | --- |
| *"Vientiane, capital of Laos, lies on the Mekong."* | `0.82` | **Kept** (wrong) | Shares `"capital"` and `"Mekong"` with the question |
| *"The Mekong rises in Tibet, China."* | `0.74` | **Kept** | Correct hop-1 evidence |
| *"The Mekong flows through 6 countries."* | `0.61` | Dropped | Noise |
| *"Shanghai is China's financial center."* | `0.31` | Dropped | Noise |
| *"Beijing is the capital of China."* | `0.28` | **Dropped** (needed!) | Never mentions `"Mekong"` |
| *"The Mekong Delta is Vietnam's rice bowl."* | `0.19` | Dropped | Noise |

Because `"Beijing is the capital of China."` scores only `0.28`, it is discarded **(S9)**. Seeing only the Vientiane distractor alongside the Tibet sentence, the reader LLM answers **`"Vientiane"`** instead of **`"Beijing"`**. Discovering `"China"` in step 1 is a prerequisite for knowing to look for Beijing — motivating multi-pass compression **(S9)**.

## 4. Main Method: IterCOMP Multi-Pass Compression (S10–S15)

### 4.1 Core Idea: Compression in a Self-Checking Loop (S10–S11)

Rather than filtering once and stopping, **multi-pass compression** inserts a **Save** buffer, an LLM **Check** step, and a **Follow-up** loop **(S10)**:

- **One pass:** $\text{Question} \rightarrow \text{Filter} \rightarrow \text{Answer}$.
- **Multiple passes (IterCOMP):** $\text{Question} \rightarrow \text{Filter} \rightarrow \text{Save} \rightarrow \text{Check}$; if evidence is insufficient, the LLM writes a **follow-up question** carrying the bridge clue just found and loops back to **Filter** **(S10)**.

Specifically, **IterCOMP** (Yun & Kim, ACL 2026) executes a four-step training-free loop capped at **at most 5 rounds** **(S11)**:

```mermaid
flowchart LR
    S1["1. Split: Cut each document into sentences"] --> S2["2. Score & filter: Keep top 10-15% via bge-m3"]
    S2 --> S3{"3. LLM judge: Enough to answer?"}
    S3 -->|"Yes"| Out["Output accumulated context -> Reader LLM"]
    S3 -->|"Not yet (max 5 rounds)"| S4["4. Follow-up: LLM names missing info & writes new query"]
    S4 -->|"Follow-up = new query"| S2
```

1. **Split:** Segment every retrieved document into individual sentences **(S11)**.
2. **Score & filter:** Score all sentences against the current query using `bge-m3` and keep the top $10\text{--}15\%$ **(S11)**.
3. **LLM judge:** An off-the-shelf LLM inspects the accumulated sentences saved across rounds and decides whether they suffice to answer the original question **(S10–S11)**. If **Yes**, stop and pass the accumulated context to the reader LLM.
4. **Follow-up:** If **Not yet**, the judge LLM identifies what is missing and generates a follow-up question that becomes the **new query** for Step 2, accumulating newly selected sentences into the evidence set across rounds (up to 5 rounds) **(S11)**.

Three properties define IterCOMP **(S11)**:
- **No training needed:** Built purely from `bge-m3` and an off-the-shelf LLM.
- **Adapts to difficulty:** Simple questions terminate early, while harder multi-hop questions execute more rounds.
- **Works like a researcher:** Searches, asks *"is this enough?"*, and searches again with refined queries.

### 4.2 Hybrid Sentence Scoring with BGE-M3 (S12)

To keep filtering fast and cheap, **only the embedding model `bge-m3` scores sentences** — no LLM is invoked during Step 2 **(S12)**. Each sentence $s$ is scored against the current query $q$ via a weighted combination of two signals from `bge-m3` **(S12)**:

1. **Semantic score (weight $\lambda = 0.6$):** Captures paraphrase and conceptual similarity even when wording differs; technically, `bge-m3` maps $q$ and $s$ to dense vectors and computes their **inner product**.
2. **Keyword score (weight $1 - \lambda = 0.4$):** Captures exact lexical matches on critical entities, names, numbers, and dates; technically, `bge-m3` assigns learned importance weights to tokens and computes **weighted token overlap**.

$$
\text{Score}(q, s) = 0.6 \times \text{Semantic}(q, s) + 0.4 \times \text{Keyword}(q, s)
$$

Speaker note 12 highlights the paper's scoring ablation on MuSiQue demonstrating why both terms are needed **(S12)**:
- **Semantic only:** $\text{F1} = 27.03$
- **Keyword only:** $\text{F1} = 25.19$
- **Combined ($\lambda = 0.6$):** $\text{F1} = 27.36$

After scoring, sentences are ranked and filtered by percentile: the paper keeps the **top 10% (90th percentile)** on MuSiQue and HotpotQA, and the **top 15% (85th percentile)** on 2WikiMultiHopQA **(S12)**. Because the query changes to a follow-up question in every round, **all sentences are re-scored in each round** **(S12)**.

Illustrative scoring example for the follow-up query *"What is the capital of China?"* **(S12)**:

| Sentence in Documents | Semantic | Keyword | Hybrid Score ($0.6 S + 0.4 K$) | Decision |
| --- | --- | --- | --- | --- |
| *"Beijing is the capital of China."* | `0.92` | `0.90` | `0.91` | **Keep** |
| *"Shanghai is China's financial center."* | `0.55` | `0.48` | `0.52` | Drop |
| *"The Mekong flows through 6 countries."* | `0.15` | `0.08` | `0.12` | Drop |

### 4.3 Four-Round Multi-Hop Walk-Through (S13–S14)

Slides 13 and 14 trace a four-hop question **(S13–S14)**:

> *"In what year was the imperial palace in the capital of the country where the Mekong rises completed?"*

The true reasoning chain is $\text{Mekong} \rightarrow \text{China} \rightarrow \text{Beijing} \rightarrow \text{Forbidden City} \rightarrow \text{1420}$ **(S13–S14)**.

- **One-pass failure (top-4 sentences vs. original question):** One-pass keeps a high-scoring distractor — *"Phnom Penh's Royal Palace, on the Mekong, dates from 1866."* — because it mentions `"palace"`, `"Mekong"`, and a year **(S13–S14)**. Meanwhile, the sentences naming Beijing and `1420` are dropped, so the reader LLM sees only `1866` and outputs **`1866`** (wrong) **(S13–S14)**.
- **IterCOMP (4 rounds):** Each round adds one link to the **Evidence Notebook** **(S13–S14)**:

| Round | Active Query | Top Kept Sentence Added to Evidence | Judge Decision |
| --- | --- | --- | --- |
| **Round 1** | Original question | *"The Mekong rises in China."* | Not enough $\rightarrow$ *"What is the capital of China?"* |
| **Round 2** | *"What is the capital of China?"* | *"Beijing is the capital of China."* | Not enough $\rightarrow$ *"Name of Beijing's imperial palace?"* |
| **Round 3** | *"Name of Beijing's imperial palace?"* | *"The Forbidden City is Beijing's imperial palace."* | Not enough $\rightarrow$ *"When was the Forbidden City completed?"* |
| **Round 4** | *"When was the Forbidden City completed?"* | *"The Forbidden City was completed in 1420."* | **Enough (APPROVED), stop** |

At the end of Round 4, the reader LLM reads **only those 4 saved sentences** — the exact 4-step chain — and answers **`1420`** **(S13–S14)**. In the paper's empirical runs on MuSiQue, average round counts scale naturally with question complexity: roughly **2 rounds** for 2-step questions and **3 rounds** for 4-step questions **(S14)**.

### 4.4 Empirical Results and Ablation Reported in Yun & Kim (2026) (S15)

Slide 15 summarizes the benchmark results reported in Yun & Kim (2026) using **LLaMA-3-8B** in zero-shot evaluation (not yet reproduced by the seminar team) **(S15)**:

| Dataset | Raw Documents F1 (Tokens Read) | IterCOMP F1 (Tokens Read) | F1 Gain |
| --- | --- | --- | --- |
| **MuSiQue** | `19.92` (`100%`) | **`27.36`** (`14%`) | `+7.44` |
| **2WikiMultiHopQA** | `36.75` (`100%`) | **`39.69`** (`37%`) | `+2.94` |
| **HotpotQA** | `43.63` (`100%`) | **`51.78`** (`19%`) | `+8.15` |

The headline takeaway is **"reads less, answers better"**: stripping away noisy distractor passages improves LLM reasoning even while feeding the final reader only **14–37%** of the original tokens **(S15)**.

The paper's component ablation on **MuSiQue** reveals which piece drives this gain **(S15)**:

| Variant on MuSiQue | F1 Score | Interpretation |
| --- | --- | --- |
| **Full IterCOMP system** | **`27.36`** | Complete filter + judge + multi-round follow-up loop |
| **No judge** | `23.63` | Loses adaptive stopping / sufficiency check |
| **No filter** (same as raw / no compression) | `19.92` | Baseline with all noisy passages retained |
| **No loop** (one-pass filtering only) | `17.39` | Drops **below no compression at all** |

Removing the loop causes the steepest collapse (`27.36` $\rightarrow$ `17.39`), confirming that **iterative follow-up is the single most critical component** **(S15)**. Importantly, the reported `14–37%` token savings reflect only the tokens read by the **final reader LLM** and **do not include the extra token/API cost of running the judge and follow-up loop** **(S15)**.

## 5. Datasets and Experimental Plan (S16–S18)

### 5.1 Multi-Hop QA Benchmarks Including VIMQA (S16)

Evaluation requires multi-hop questions paired with gold answers and supporting sentences **(S16)**. Each dataset sample provides four fields: `question`, `context` (10–20 passages), `answer` (gold string), and `supporting_facts` (the ground-truth supporting sentences) **(S16)**.

| Dataset | Language | Evaluation Size | Reasoning Hops | Passages / Question | Notes |
| --- | --- | --- | --- | --- | --- |
| **HotpotQA** | English (Wikipedia) | `7,405` (dev) | `2` steps | `10` docs (`2` gold) | Standard 2-hop benchmark |
| **2WikiMultiHopQA** | English (Wikipedia + Wikidata) | `12,576` (dev) | `2–4` steps | `10` docs | Mix of comparison & bridge hops |
| **MuSiQue** | English (Composed) | `2,417` (dev) | `2–4` steps | `20` docs | Hardest; high distractor density |
| **VIMQA** | **Vietnamese** (Wikipedia) | `10,047` (all splits) | Multi-hop | Multiple passages | Bonus Vietnamese dataset; access by author agreement |

Three methodological considerations govern dataset usage **(S16)**:

1. **Strictness of EM:** Exact Match requires complete string equality after normalization; a single extraneous word yields `0`.
2. **Evaluation on dev sets:** Because IterCOMP requires no training and official test sets withhold answers, all evaluation runs on the validation (`dev`) splits.
3. **Vietnamese normalization & multilingual models:** Comparing Vietnamese answers requires normalizing diacritics, and both scorer and LLMs must support Vietnamese natively.

### 5.2 Re-Implementation Stack and Baselines (S17)

Because Yun & Kim (2026) did not release official source code, the team plans a clean Python re-implementation using off-the-shelf models and open libraries **(S17)**:

- **Scorer:** `bge-m3` via `FlagEmbedding` (multilingual, supports Vietnamese).
- **Judge LLM & Reader LLM:** `Qwen3-8B` (Apache 2.0 license, strong Vietnamese support), shared across both roles so experiments fit on a free GPU while holding the reader strictly fixed across all methods **(S17)**.
- **Supporting libraries:** `transformers` for LLM inference and `llmlingua` for token-compression baselines.
- **Experimental budget & cross-check:** Evaluate on ~500 sampled questions per dataset to keep compute tractable; because the paper used `LLaMA-3-8B` (and did not specify its judge LLM), absolute scores are not directly comparable to the paper's tables, so the team plans a cross-check with `LLaMA-3.1-8B` on one English dataset if time permits **(S17)**.

Six approaches are benchmarked identically **(S17–S18)**:

1. **IterCOMP** (re-implemented)
2. **One-pass** (the team's exact system with the iterative loop removed — isolates the pure effect of the loop)
3. **LLMLingua-2** (task-agnostic token classifier baseline)
4. **LongLLMLingua** (question-aware token compression baseline)
5. **No compression** (all 10–20 passages — the floor to beat)
6. **Oracle** (gold supporting passages only — the theoretical ceiling, unavailable in practice)

Beyond the original paper, the project contributes **(1)** evaluation on Vietnamese **VIMQA** and **(2)** measurement of the **end-to-end cost of the loop** **(S17)**.

### 5.3 Evaluation Metrics and Two-Track Analysis Plan (S18)

Every method is scored using **four metrics** **(S18)**:

1. **Exact Match (EM):** Binary exact equality with the normalized gold answer (`"Beijing"` vs. `"Beijing"` $\rightarrow$ `1`).
2. **Token F1:** Partial credit based on word overlap. For instance, if gold is `"Beijing"` and prediction is `"Beijing, China"`, $\text{EM} = 0$, whereas $\text{Precision} = 1/2$, $\text{Recall} = 1/1$, and $\text{F1} = \frac{2 \times 0.5 \times 1}{0.5 + 1} = 0.67$.
3. **Compression ratio:** $\text{tokens after compression} / \text{tokens before compression}$ (lower is better).
4. **End-to-end cost (added by the team):** Total number of LLM calls and wall-clock runtime, explicitly counting the iterative judge/follow-up loop omitted by the paper.

Results will be examined along two complementary tracks **(S18)**:

- **Quantitative analysis (analyzing the numbers):** Compare all six approaches head-to-head; run component **ablations**; and stratify results by **reasoning hop count (2, 3, and 4 steps)**.
- **Qualitative error analysis (inspecting wrong examples):** Categorize failures into four root causes: **(i)** judge stops too early, **(ii)** follow-up question drifts off track, **(iii)** gold evidence was absent from the retrieved documents, and **(iv)** Vietnamese-specific errors such as diacritics and entity spelling differences.

### 5.4 Supplementary — Runnable Python Simulation of Hybrid Scoring, One-Pass vs. IterCOMP, and QA Metrics

> [!note] Supplementary — Toy implementation in standard-library Python
> The original slides describe the pipeline conceptually and do not include code **(S12–S18)**. The standalone script below uses pure Python (TF-IDF cosine + keyword recall as an interpretable surrogate for `bge-m3` dense + sparse scoring) to demonstrate: **(1)** why one-pass top-4 filtering on the 4-hop Forbidden City example misses `1420`, **(2)** how 4-round iterative follow-up recovers the exact 4-sentence chain and computes the compression ratio, and **(3)** how `EM`, `F1`, and Vietnamese diacritic normalization behave on the slide examples.

```python
import math
import re
import unicodedata
from collections import Counter

STOPWORDS = {
    "the", "is", "in", "of", "where", "what", "when", "was", "on", "and",
    "a", "an", "through", "from", "called", "for", "name",
}


def tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def content_tokens(text: str) -> list[str]:
    return [t for t in tokenize(text) if t not in STOPWORDS]


def cosine_bow(a: str, b: str, idf: dict[str, float]) -> float:
    va = Counter(content_tokens(a))
    vb = Counter(content_tokens(b))
    dot = sum(va[w] * vb[w] * (idf.get(w, 1.0) ** 2) for w in set(va) & set(vb))
    na = math.sqrt(sum((c * idf.get(w, 1.0)) ** 2 for w, c in va.items()))
    nb = math.sqrt(sum((c * idf.get(w, 1.0)) ** 2 for w, c in vb.items()))
    return dot / (na * nb) if na and nb else 0.0


def keyword_overlap(query: str, sent: str) -> float:
    q_toks = set(content_tokens(query))
    s_toks = set(content_tokens(sent))
    return len(q_toks & s_toks) / len(q_toks) if q_toks else 0.0


def hybrid_score(query: str, sent: str, idf: dict[str, float], lam: float = 0.6) -> float:
    # Surrogate for bge-m3 dense (0.6) + sparse keyword (0.4) scoring
    return lam * cosine_bow(query, sent, idf) + (1.0 - lam) * keyword_overlap(query, sent)


def normalize_answer(text: str, strip_diacritics: bool = False) -> list[str]:
    if strip_diacritics:
        text = text.replace("đ", "d").replace("Đ", "D")
        text = "".join(
            ch for ch in unicodedata.normalize("NFD", text)
            if unicodedata.category(ch) != "Mn"
        )
    return re.findall(r"\w+", text.lower())


def em_and_f1(pred: str, gold: str, strip_diacritics: bool = False) -> tuple[int, float]:
    p_toks = normalize_answer(pred, strip_diacritics)
    g_toks = normalize_answer(gold, strip_diacritics)
    em = int(p_toks == g_toks)
    common = sum((Counter(p_toks) & Counter(g_toks)).values())
    if not p_toks or not g_toks or common == 0:
        return em, float(em)
    prec = common / len(p_toks)
    rec = common / len(g_toks)
    return em, 2 * prec * rec / (prec + rec)


corpus = [
    "The Mekong flows through 6 countries.",
    "The Mekong rises in China.",
    "The Mekong Delta is Vietnam largest rice bowl.",
    "Vientiane, the capital of Laos, lies on the Mekong.",
    "Phnom Penh Royal Palace, on the Mekong, dates from 1866.",
    "Shanghai is China financial center.",
    "Beijing is the capital of China.",
    "The Forbidden City is Beijing imperial palace.",
    "The Forbidden City was completed in 1420.",
]

N = len(corpus)
df = Counter(tok for s in corpus for tok in set(content_tokens(s)))
idf = {w: math.log((N + 1) / (c + 1)) + 1.0 for w, c in df.items()}

question = "In what year was the imperial palace in the capital of the country where the Mekong rises completed?"

# One-pass: keep top-4 sentences scored only against the original question
one_pass_kept = [
    s for _, s in sorted(((hybrid_score(question, s, idf), s) for s in corpus), reverse=True)[:4]
]

# IterCOMP-style multi-pass: simulated judge + follow-up queries
follow_ups = {
    "The Mekong rises in China.": "What is the capital of China?",
    "Beijing is the capital of China.": "What is the imperial palace in Beijing called?",
    "The Forbidden City is Beijing imperial palace.": "When was the Forbidden City completed?",
    "The Forbidden City was completed in 1420.": None,
}
query = question
saved = []
for rnd in range(1, 6):
    candidates = [s for s in corpus if s not in saved]
    best_score, best_sent = max((hybrid_score(query, s, idf), s) for s in candidates)
    saved.append(best_sent)
    next_q = follow_ups.get(best_sent)
    print(f"Round {rnd}: picked={best_sent!r} ({best_score:.3f})")
    if next_q is None:
        break
    query = next_q

total_tokens = sum(len(tokenize(s)) for s in corpus)
kept_tokens = sum(len(tokenize(s)) for s in saved)
print("One-pass has 1420:", any("1420" in s for s in one_pass_kept))
print("IterCOMP has 1420:", any("1420" in s for s in saved))
print(f"Compression ratio: {kept_tokens}/{total_tokens} = {kept_tokens / total_tokens:.3f}")

em1, f1_1 = em_and_f1("Beijing, China", "Beijing")
em2, f1_2 = em_and_f1("Ha Noi", "Hà Nội", strip_diacritics=True)
print(f"Beijing, China vs Beijing -> EM={em1}, F1={f1_1:.2f}")
print(f"Ha Noi vs Ha Noi (diacritics stripped) -> EM={em2}, F1={f1_2:.2f}")
# Round 1: picked='The Mekong rises in China.' (0.360)
# Round 2: picked='Beijing is the capital of China.' (0.879)
# Round 3: picked='The Forbidden City is Beijing imperial palace.' (0.876)
# Round 4: picked='The Forbidden City was completed in 1420.' (0.905)
# One-pass has 1420: False
# IterCOMP has 1420: True
# Compression ratio: 25/63 = 0.397
# Beijing, China vs Beijing -> EM=0, F1=0.67
# Ha Noi vs Ha Noi (diacritics stripped) -> EM=1, F1=1.00
```

## 6. Future Directions (S19)

Four open directions follow directly from the limitations identified in the seminar **(S19)**:

1. **Cut the cost of the loop:** Replace the 8B judge LLM with a smaller, faster judge model or tighter early-stopping heuristics so the loop overhead does not outweigh final-reader savings.
2. **Retrieve again when evidence is missing:** Because IterCOMP only selects sentences from the initial 10–20 passages, an upstream retrieval miss is unrecoverable; integrating dynamic re-retrieval against the document store using the follow-up query could close this gap.
3. **Vietnamese high-stakes domains (law and healthcare):** Legal and medical questions routinely chain multiple statutory clauses or clinical conditions, making iterative multi-hop compression particularly valuable once Vietnamese accuracy and diacritic handling are validated.
4. **Test a larger reader LLM:** Verify whether extractive prompt compression continues to boost accuracy (not just reduce tokens) when paired with stronger, larger reader models beyond 8B parameters.

## Common misconceptions and important distinctions

- **Token savings vs. end-to-end cost:** The headline $14\text{--}37\%$ token figure reported in Yun & Kim (2026) measures **only the final prompt fed to the reader LLM** **(S15)**. Because IterCOMP calls a judge LLM up to 5 times to check sufficiency and write follow-up questions, total end-to-end tokens and latency can still be substantial unless measured explicitly **(S15, S17–S18)**.
- **One-pass compression vs. no compression:** Intuitively one might assume that keeping only the highest-scoring sentences is always safer than passing noisy documents. The MuSiQue ablation shows the opposite: **no loop (`17.39` F1) performs worse than no compression (`19.92` F1)** because aggressive one-pass filtering strips out bridge-hop sentences that lack lexical overlap with the initial question **(S9, S15)**.
- **Scoring role vs. LLM role in IterCOMP:** The LLM is **not** asked to score every sentence across 10–20 documents (which would be prohibitively slow). Sentence scoring and percentile filtering are executed entirely by `bge-m3`, while the LLM is reserved for sufficiency checking, follow-up generation, and final reading **(S11–S13)**.
- **Oracle baseline is a diagnostic ceiling, not a deployable method:** The `Oracle` baseline relies on ground-truth `supporting_facts` from the dataset, which never exist at test time in real RAG applications **(S16–S17)**.
- **Team's Qwen3-8B numbers vs. paper's LLaMA-3-8B numbers:** Because the seminar team replaces `LLaMA-3-8B` with `Qwen3-8B` (for Vietnamese support and Apache 2.0 availability) and evaluates ~500 sampled questions per dataset, raw EM/F1 numbers cannot be compared directly across papers without running a controlled cross-check (e.g., `LLaMA-3.1-8B`) **(S17)**.

## Summary

- **Bottleneck:** Stuffing 10–20 RAG passages into an LLM prompt increases cost/latency, risks context overflow, and buries key clues in noise **(S2)**.
- **Why multi-hop QA breaks one-pass compressors:** Later-hop evidence depends on intermediate bridge clues (e.g., `"China"`) absent from the original question; scoring once against the original question retains deceptive distractors (e.g., `"Vientiane"`, `"1866"`) and drops crucial hops **(S3, S8–S9, S13–S14)**.
- **IterCOMP solution:** A training-free extractive loop (max 5 rounds) combining fast `bge-m3` hybrid scoring ($0.6 \times \text{semantic} + 0.4 \times \text{keyword}$, top 10–15%) with an LLM judge that accumulates evidence and issues follow-up queries until sufficient **(S10–S12)**.
- **Paper evidence:** On LLaMA-3-8B zero-shot evaluation, IterCOMP raises F1 across MuSiQue (`19.92` $\rightarrow$ `27.36` at `14%` tokens), 2WikiMultiHopQA (`36.75` $\rightarrow$ `39.69` at `37%` tokens), and HotpotQA (`43.63` $\rightarrow$ `51.78` at `19%` tokens), with loop removal causing the largest drop (`17.39`) **(S15)**.
- **Seminar project plan:** Re-implement IterCOMP in Python (`bge-m3` + `Qwen3-8B`), compare against `One-pass`, `LLMLingua-2`, `LongLLMLingua`, `No compression`, and `Oracle` across HotpotQA, 2WikiMultiHopQA, MuSiQue, and Vietnamese **VIMQA**, adding explicit **end-to-end loop cost** and **quantitative/qualitative** error analyses **(S16–S19)**.

## Review and potential oral questions

1. **Problem & motivation:** Why can an extractive prompt compressor actually *improve* reader LLM accuracy (`+7.44` F1 on MuSiQue) rather than merely trading accuracy for fewer tokens?
2. **One-pass failure mode:** Using the Mekong–Forbidden City example, explain why lexical or semantic similarity to the original question selects distractors like *"Phnom Penh's Royal Palace ... 1866"* while dropping *"Beijing is the capital of China."* and *"1420"*.
3. **Architecture & roles:** In IterCOMP, why is `bge-m3` used for sentence scoring while an LLM is used for judging and follow-up generation, instead of having the LLM score all sentences directly?
4. **Hybrid scoring formula:** Explain the two components of $\text{Score}(q, s) = 0.6 \times \text{Semantic}(q, s) + 0.4 \times \text{Keyword}(q, s)$ and what the paper's MuSiQue component ablation (`27.03` vs. `25.19` vs. `27.36`) tells us about combining dense and sparse signals.
5. **Loop dynamics & re-scoring:** Why must IterCOMP re-score *all* candidate sentences in every round rather than scoring once and picking further down the ranked list?
6. **Ablation interpretation:** On MuSiQue, why does `No loop` (`17.39` F1) perform *worse* than `No filter` / `No compression` (`19.92` F1), whereas `No judge` (`23.63` F1) still outperforms `No compression`?
7. **Fair comparison & baselines:** Why is `One-pass` (same `bge-m3` scorer and `Qwen3-8B` reader, loop removed) the most scientifically informative baseline in the team's experimental matrix, and what roles do `No compression` and `Oracle` play?
8. **Metrics & edge cases:** Compute EM and token-level F1 when the gold answer is `"Beijing"` and the model predicts `"Beijing, China"`, and explain why Vietnamese VIMQA evaluation requires diacritic normalization.
9. **Hidden cost caveat:** Why is the `14–37%` token figure reported in Yun & Kim (2026) an incomplete measure of production efficiency, and how does the team's fourth metric address this?
10. **Upstream retrieval boundary & failure modes:** What happens in IterCOMP if a required supporting sentence was never present in the initial 10–20 retrieved passages, and what are the four qualitative failure modes the team plans to inspect?

> [!question]- Short answers
> 1. **Why compression boosts accuracy:** Retrieved passages contain high ratios of distractor text (only ~2 of 10 passages in HotpotQA contain gold evidence). Removing noise prevents the reader LLM from being distracted by plausible-looking false clues, allowing an 8B reader to reason more reliably over a clean chain of 14–37% of the original tokens **(S2, S15–S16)**.
> 2. **Distractor trap:** *"Phnom Penh's Royal Palace, on the Mekong, dates from 1866"* shares surface concepts (`palace`, `Mekong`, `year`) with *"In what year was the imperial palace in the capital of the country where the Mekong rises completed?"*. Meanwhile, *"Beijing is the capital of China"* and *"The Forbidden City was completed in 1420"* share none of the anchor entities (`Mekong`) until intermediate hops (`China`, `Beijing`, `Forbidden City`) are uncovered **(S3, S9, S13–S14)**.
> 3. **Separation of concerns:** An LLM call per sentence across 10–20 passages in every round would be far too slow and expensive. Off-the-shelf `bge-m3` embeds and scores all sentences in milliseconds without LLM calls, reserving the LLM for the high-level reasoning steps: sufficiency checking, follow-up query synthesis, and final answer generation **(S11–S13)**.
> 4. **Hybrid scoring:** `Semantic` is the inner product of `bge-m3` dense embeddings (capturing paraphrases), while `Keyword` is weighted lexical overlap emphasizing names, numbers, and dates. On MuSiQue, neither signal alone reaches the combined F1 (`27.03` semantic-only, `25.19` keyword-only vs. `27.36` combined), showing that conceptual matching and exact entity/date matching are complementary **(S12)**.
> 5. **Why re-scoring is mandatory:** A ranking against the original question puts later-hop sentences near the bottom. Once Round 1 discovers `"China"` and the judge writes *"What is the capital of China?"*, the query shifts completely; re-scoring against the new query elevates *"Beijing is the capital of China."* from the bottom to the top **(S9–S10, S12)**.
> 6. **Interpreting MuSiQue ablations:** `No loop` (`17.39`) permanently discards later-hop sentences in Round 1, leaving the reader with incomplete evidence so it guesses worse than when given the full noisy context (`19.92`). In contrast, `No judge` (`23.63`) still runs multiple rounds / follow-ups (without adaptive stopping), so it recovers more hops than one-pass filtering **(S15)**.
> 7. **Experimental controls:** Comparing `IterCOMP` against `One-pass` holds the scorer (`bge-m3`), reader (`Qwen3-8B`), and codebase constant while removing *only* the iterative loop, isolating its causal effect. `No compression` establishes the raw-RAG lower floor, while `Oracle` (gold passages only) establishes the upper bound achievable with perfect compression **(S17)**.
> 8. **EM/F1 & Vietnamese normalization:** For gold `"Beijing"` vs. `"Beijing, China"`, exact string equality fails so $\text{EM} = 0$; token overlap is 1 out of 2 predicted tokens ($\text{Precision} = 0.5$) and 1 out of 1 gold token ($\text{Recall} = 1.0$), giving $\text{F1} = \frac{2 \cdot 0.5 \cdot 1}{0.5 + 1} = 0.67$. For Vietnamese, inconsistent tone/diacritic placement or missing accents between prediction and gold would unfairly zero out EM unless diacritics are normalized consistently **(S16, S18)**.
> 9. **Loop cost caveat:** `14–37%` measures only tokens entering the final reader LLM, ignoring up to 5 calls to the judge LLM (each reading accumulated evidence and generating a follow-up). The team adds **end-to-end cost** (total LLM calls and wall-clock time across the entire loop) to quantify true system latency and compute **(S15, S17–S18)**.
> 10. **Retrieval boundary & error taxonomy:** IterCOMP is strictly extractive over the already-retrieved 10–20 passages; if the retriever missed a hop, no number of rounds can recover it (motivating dynamic re-retrieval in future work). The four qualitative failure modes are: **(a)** stopping too early, **(b)** follow-up going off track, **(c)** evidence missing from the retrieved documents, and **(d)** Vietnamese-specific diacritic or name-spelling errors **(S5, S18–S19)**.

## References

- Seminar slides: `Prompt Compression for Multi-Step QA (local teaching source)` (slides 1–19; private course material, not published).
- Yun & Kim (2026). *IterCOMP: Reasoning-aware Adaptive Prompt Compression for Multi-hop QA*. ACL **(S19)**.
- Le et al. (2022). *VIMQA*. LREC **(S19)**.
- Yang et al. (2018). *HotpotQA*. EMNLP **(S19)**.
- Ho et al. (2020). *2WikiMultiHopQA*. COLING **(S19)**.
- Trivedi et al. (2022). *MuSiQue*. TACL **(S19)**.
- Li et al. (2023). *Selective-Context*. EMNLP **(S19)**.
- Jiang et al. (2023). *LLMLingua*. EMNLP **(S19)**.
- Jiang et al. (2024). *LongLLMLingua*. ACL **(S19)**.
- Pan et al. (2024). *LLMLingua-2*. Findings of ACL **(S19)**.
- Xu et al. (2024). *RECOMP*. ICLR **(S19)**.
- Yoon et al. (2024). *CompAct*. EMNLP **(S19)**.
- Chen et al. (2024). *BGE M3-Embedding*. Findings of ACL **(S19)**.

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
