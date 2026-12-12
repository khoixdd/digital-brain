---
title: Seminar Multi-Hop QA — Retrieval and Evidence Integration for Multi-Hop Question Answering
note_id: natural-language-processing-research-seminars-retrieval-evidence-multi-hop-qa
lang: en
type: article
order: 202
sources:
  - Retrieval and evidence integration for multi-hop question answering (local teaching source) (slides 1–20)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - nlp
  - rag
  - multi-hop-qa
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Group seminar presentation `Retrieval and evidence integration for multi-hop question answering (local teaching source)` (20 slides), summarizing **CIRAG** (Wei et al., ACL 2026) and proposing a project plan on selective evidence refinement. References such as **(S12)** point to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the slide content in original presentation order with inline citations. Blocks titled **Supplementary** contain added intuition, formal metric definitions, comparative context, and runnable code for study; they are not part of the slides.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

This seminar (`Multi-Hop QA`) surveys retrieval and evidence integration for **multi-hop question answering (QA)**, centered on the **CIRAG** framework (Wei et al., ACL 2026) and a follow-up project proposal on **selective evidence refinement** **(S1)**. The presentation opens with a concrete motivating question: *"Where was the writer An's mother born?"* (`An --mother--> ? --born in--> ?`), asking what happens when no single passage in the corpus contains the complete answer **(S1)**. Across five parts—**Problem** **(S2–S4)**, **Approaches** **(S5–S8)**, **Data** **(S9–S10)**, **CIRAG** **(S11–S15)**, and **Project plan** **(S16–S20)**—the deck diagnoses why one-shot and greedy triple-based retrieval struggle on multi-branch and temporally conditioned questions, explains how CIRAG combines iterative construction–integration with multi-granularity fallback, and proposes an experimental study on expanding only ambiguous facts rather than escalating the entire evidence pool.

**Learning objectives.** After studying this note you should be able to:

- Explain why language models require external retrieval and distinguish **single-hop**, **multi-hop bridge**, and **multi-hop comparison** QA **(S2–S3)**.
- Contrast **one-shot RAG**, **iterative passage-based RAG** (IRCoT, Iter-RetGen), and **triple-based iterative RAG** (KiRAG), and diagnose **greedy single-path expansion** and **granularity-demand mismatch** **(S5–S8)**.
- Describe the three evaluation benchmarks (**HotpotQA**, **2WikiMultiHopQA**, **MuSiQue-Ans**) and how answer quality and supporting-passage retrieval are scored **(S9–S10)**.
- Trace the full **CIRAG** pipeline: **Iterative Construction–Integration (ICI)** with provenance tracking, **Adaptive Cascaded Multi-Granularity Generation (ACMG)**, and **Trajectory Distillation (TD)** **(S11–S15)**.
- Articulate the proposed **selective evidence refinement** hypothesis, its controlled evaluation setup (`EM`, token `F1`, `Recall@3/5`, tokens/calls, latency), error taxonomy, and relation to **MEGRAG** and **GroundRAG** **(S16–S19)**.

## 1. Problem Formulation and Motivation

### 1.1 Why Language Models Need Retrieval

Language models store knowledge in their parameters during pre-training, but external evidence allows them to answer questions beyond model memory **(S2)**:

- **Parametric knowledge:** Learned facts embedded in model weights can be **incomplete** or **outdated** **(S2)**.
- **External knowledge:** Retrieved evidence from an external corpus can be **updated** and **inspected** for grounding **(S2)**.

Multi-hop QA matters across real-world knowledge-intensive domains where a single snippet does not suffice **(S2)**:

- **Research:** Connect findings spread across multiple papers.
- **Legal QA:** Combine general rules with exceptions across statutory sections.
- **Knowledge assistants:** Connect internal policies with reports.

The overarching challenge is therefore **finding and combining the right evidence** across documents (Lewis et al., 2020; Wei et al., 2026, §1) **(S2)**.

### 1.2 Single-Hop vs. Multi-Hop Question Answering

Questions differ in whether they require a direct fact, a sequential reasoning chain, or parallel branches of evidence **(S3)**:

| Paradigm | Illustrative question | Evidence structure | Answer |
| :--- | :--- | :--- | :--- |
| **Single-hop** | Who is An's mother? | `An --mother--> Binh` | Binh |
| **Multi-hop / Bridge** | Where was An's mother born? | `An --mother--> Binh --born in--> Hue` | Hue |
| **Multi-hop / Comparison** | Were An's and Mai's mothers born in the same city? | Branch 1: `An --mother--> Binh --born in--> Hue`; Branch 2: `Mai --mother--> Lan --born in--> Hanoi` | No |

Crucially, **a reasoning hop is not necessarily a retrieval round** (Trivedi et al., 2023; Wei et al., 2026, §1) **(S3)**. Two facts might happen to appear in a single passage (requiring only one retrieval round for two reasoning hops), or a single hop might require multiple retrieval attempts if initial queries fail to surface the right document.

### 1.3 Formal Problem Definition and Scope

The seminar defines multi-hop QA in a **controlled, open-domain retrieval setting** (Wei et al., 2026, §3.1) **(S4)**:

- **Inputs:** A natural-language question $q$ and a static document corpus $D$ **(S4)**.
- **Output:** A short factual answer $\hat{a}$ produced by the QA system **(S4)**:

$$\hat{a} = f(q, D)$$

In the running example, given $q = \text{``Where was An's mother born?''}$ and corpus passages *"An's mother is Binh."* and *"Binh was born in Hue."*, the target output is $\hat{a} = \text{``Hue''}$ **(S4)**.

The **proposed project scope** fixes four boundaries **(S4)**:

- **English text** only.
- **Multi-document evidence** (facts distributed across passages).
- **Short factual answers** (allowing standardized Exact Match and token F1 scoring).
- **No live web search or multimodal QA** (corpus $D$ is fixed and closed during evaluation).

## 2. Existing Retrieval Approaches and Their Bottlenecks

### 2.1 One-Shot RAG

**One-shot RAG** (retrieve once, then answer; Lewis et al., 2020) passes the original question $q$ to a retriever to fetch the top-$k$ passages, then feeds $q$ plus those passages to an LLM to generate a short factual answer **(S5)**.

Consider $q = \text{``Where was An's mother born?''}$ over two key passages **(S5)**:

- **Passage A (likely retrieved):** *"An's mother is Binh."* — shares lexical and semantic cues (`An`, `mother`) with $q$.
- **Passage B (may be missed):** *"Binh was born in Hue."* — **may be missed because the original query does not name Binh** **(S5)**.

Because the intermediate **bridge entity** (`Binh`) is unknown at retrieval time, a single pass against $q$ frequently fails to recall the second-hop document (Trivedi et al., 2023) **(S5)**.

### 2.2 Iterative RAG (IRCoT and Iter-RetGen)

**Iterative RAG** addresses the missing-bridge problem via a **retrieve–reason–repeat** loop in which newly discovered facts guide subsequent retrieval rounds **(S6)**:

1. Initial query (`An's mother's birthplace`) $\to$ **Retrieve** passages about `An`.
2. **Reason** from retrieved text $\to$ infer `Mother = Binh`.
3. Formulate follow-up query (`Binh's birthplace`) $\to$ **Retrieve** new passages $\to$ **Reason again** with accumulated context **(S6)**.

Two representative methods cited are **(S6)**:

- **IRCoT** (Trivedi et al., 2023): interleaves retrieval with chain-of-thought reasoning, using each generated reasoning sentence as the next retrieval query.
- **Iter-RetGen** (Shao et al., 2023): uses the model's previous generated response to formulate the next retrieval query.

While iterative RAG **recovers missing facts**, its primary limitation is that **irrelevant passages can accumulate** across rounds, diluting the LLM's context window with distractors (Wei et al., 2026, §2.1) **(S6)**.

### 2.3 Triple-Based Iterative RAG (KiRAG)

**Triple-based iterative RAG**, exemplified by **KiRAG** (Fang et al., 2025; Wei et al., 2026, §2.2), makes relational structure explicit and filters distracting context before reasoning **(S7)**.

Given a source passage *"An is a writer. His mother is Binh. An received award X."*, extraction decomposes sentences into `(subject, relation, object)` triples **(S7)**:

- `(An, has mother, Binh)` — **selected** as relevant to the question.
- `(An, works as, writer)` — filtered out as distractor.
- `(An, received, award X)` — filtered out as distractor.

Using the selected triple, KiRAG builds a **knowledge chain** `An --mother--> Binh --born in--> ?`, issues a targeted query for the missing tail entity, and completes the chain `An --mother--> Binh --born in--> Hue` **(S7)**. Thus, **extraction creates triples, and selection keeps the facts relevant to the question** **(S7)**.

### 2.4 Two Core Challenges in Multi-Hop Retrieval

Despite progress from iterative and triple-based methods, Wei et al. (2026, §1, Fig. 1, §3.4) highlight two failure modes **(S8)**:

1. **Greedy single-path expansion:** On a comparison question (*"Same birthplace for both mothers?"*), expanding only one reasoning chain (`An --mother--> Binh --born in--> Hue`) while neglecting or pruning the parallel branch (`Mai --mother--> Lan --born in--> ?`) creates a **risk of incomplete comparison** **(S8)**.
2. **Granularity-demand mismatch:** When answering *"Where did Binh live before 2010?"*, the source sentence *"Binh lived in Hanoi before 2010, then moved to Hue."* may be compressed into bare triples `(Binh, lived in, Hanoi)` and `(Binh, lived in, Hue)`. Although triples *can* encode time, **the extraction in this example leaves the temporal condition out**, making the two candidate answers indistinguishable at the triple level **(S8)**.

> [!note] Supplementary — Why both challenges interact
> Greedy path expansion is a **recall/planning** failure (missing a branch during retrieval), whereas granularity-demand mismatch is a **representation/conditioning** failure (dropping qualifiers such as dates, negations, or quantities when compressing prose into `(s, r, o)` triples). Fixing only one leaves the system brittle on complex multi-hop benchmarks like MuSiQue and 2WikiMultiHopQA.

## 3. Benchmarks and Evaluation Data

### 3.1 HotpotQA, 2WikiMultiHopQA, and MuSiQue-Ans

The seminar evaluates on **1,000 English development questions per benchmark** sampled from the **HippoRAG 2** evaluation subsets (Yang et al., 2018; Ho et al., 2020; Trivedi et al., 2022) **(S9)**:

| Benchmark | Source corpus | Question types | Why it is used |
| :--- | :--- | :--- | :--- |
| **HotpotQA** | Wikipedia | Bridge and comparison questions | Find an intermediate entity or compare two evidence branches |
| **2WikiMultiHopQA** | Wikipedia and Wikidata | Reasoning over several relations and comparison questions | Connect facts across entities before answering or comparing |
| **MuSiQue-Ans** | Wikipedia | Two-, three-, and four-hop questions | Study errors as the number of reasoning steps increases |

Across all three benchmarks, **distractor passages and ambiguous entities** make required evidence hard to isolate, and **each dataset provides reference answers and supporting-evidence labels** for joint retrieval and QA evaluation **(S9)**.

### 3.2 Anatomy of a HotpotQA Instance

To illustrate dataset structure and scoring, the seminar walks through a paraphrased HotpotQA comparison item **(S10)**:

- **Question:** *"Was Press for Truth released before Chasing Coral?"*
- **Passages in the item (10 passages total, including 8 distractors):**
  - *Press for Truth:* *"A documentary film from 2006."*
  - *Chasing Coral:* *"Released in 2017."*
- **Reference labels:**
  - **Reference answer:** `Yes`
  - **Supporting passages:** `Press for Truth`, `Chasing Coral`

Evaluation scores both **the final answer** (EM / token F1) and **whether retrieval found both supporting passages** (Recall@k) **(S10)**.

> [!note] Supplementary — Why 8 distractors matter in open-domain vs. distractor settings
> In HotpotQA's original distractor setting, 2 gold paragraphs are mixed with 8 hard lexical distractors per question. In the open-domain retrieval setting used by HippoRAG 2 and CIRAG, the retriever searches over a large consolidated passage corpus built from those documents—so lexical overlap from distractor entities (e.g., other documentary films or other people named Binh) causes severe false positives unless multi-hop linking and filtering are accurate.

## 4. The CIRAG Architecture

### 4.1 High-Level Overview: Why CIRAG

The seminar adopts **CIRAG** (Wei et al., 2026, Fig. 2, §§3.2–3.5) as its starting point because CIRAG **keeps facts from multiple branches** and **traces each selected fact back to its source** **(S11)**. Its architecture has two main stages **(S11)**:

1. **ICI (Iterative Construction–Integration):** Alternates between **Construction** (building candidate triples from retrieved passages) and **Integration** (selecting core triples across branches and planning the next query) until an empty query is emitted or the maximum round limit is reached.
2. **ACMG (Adaptive Cascaded Multi-Granularity Generation):** Generates the final answer from linked evidence pools arranged from finest to coarsest granularity: **Triples $\to$ Sentences $\to$ Passages**.

For the group's research plan, this modular design is ideal because **selected facts from ICI can be held fixed while studying when the downstream generator actually needs coarser context** **(S11)**.

```mermaid
flowchart LR
  Q["Question / Next Query"] --> C["ICI Construction: Retrieve Top-K, Extract Triples, Rerank Top-N"]
  C --> I["ICI Integration: Discriminator Selects Core Triples + Next Query"]
  I -->|"Next query (up to 4 rounds)"| Q
  I -->|"Empty query or max rounds"| T["ACMG Level 1: Triples"]
  T -->|"Refusal"| S["ACMG Level 2: Sentences"]
  S -->|"Refusal"| P["ACMG Level 3: Passages"]
  T -->|"Answer"| A["Final Answer"]
  S -->|"Answer"| A
  P -->|"Answer or fallback"| A
```

### 4.2 Iterative Construction–Integration (ICI): Construction Stage

In each retrieval round, the **Construction** stage builds a compact candidate triple set while preserving full **provenance** (Wei et al., 2026, §3.3, App. A.1, B.4, §5.5) **(S12)**:

1. **Retrieve:** Fetch the **top-$K$ passages** for the current query ($K = 10$ in the paper).
2. **Split & extract:** Split passages into sentences, identify entities, and extract `(subject, relation, object)` triples.
3. **Rerank:** Score extracted triples by **query similarity**.
4. **Select:** Retain the **top-$N$ candidate triples** ($N = 30$ in the paper).

For example, the sentence *"An is a writer. His mother is Binh."* yields candidate triples `(An, has mother, Binh)` and `(An, works as, writer)`. Crucially, CIRAG stores a bidirectional provenance index linking **triple $\leftrightarrow$ source sentence $\leftrightarrow$ source passage**, enabling lossless expansion later during generation **(S12)**.

### 4.3 Iterative Construction–Integration (ICI): Integration Stage

The **Integration** stage takes the **original question + current candidate triples + integration history** and feeds them to a **Knowledge Discriminator** (Wei et al., 2026, §3.3, Eqs. 1–4, Fig. 11) **(S13)**.

Using the comparison question *"Were An's and Mai's mothers born in the same city?"* **(S13)**:

- **Round 1 (Keep both branches):** Instead of greedily expanding only `An`'s branch, the integrator retains both `An --mother--> Binh` and `Mai --mother--> Lan`, and emits a combined follow-up query: *"Where were Binh and Lan born?"*
- **Round 2 (Integrate with history):** Using newly constructed candidates, it merges `Binh --born in--> Hue` and `Lan --born in--> Hanoi` with Round 1 history. Since `Hue != Hanoi`, the evidence is sufficient and retrieval stops.

At each step, the Knowledge Discriminator outputs three structured artifacts: a **reasoning trace**, an updated set of **core facts**, and the **next query**. Iteration terminates when the **next query is empty** or after **4 rounds** **(S13)**.

### 4.4 Adaptive Cascaded Multi-Granularity Generation (ACMG)

Once ICI finishes, **ACMG** resolves granularity-demand mismatches via a three-level fallback cascade (Wei et al., 2026, §3.4, Eqs. 5–6, Fig. 12) **(S14)**:

$$\text{Triples (Compact facts)} \xrightarrow{\text{Refusal}} \text{Sentences (Local context)} \xrightarrow{\text{Refusal}} \text{Passages (Broader context)}$$

For *"Where did Binh live before 2010?"*, the triple pool contains `(Binh, lived in, Hanoi)` and `(Binh, lived in, Hue)`, which omits the temporal qualifier. Recognizing that the triples are insufficient, the model issues a **refusal**, triggering expansion to the **linked sentence pool** (*"Binh lived in Hanoi before 2010, then moved to Hue."*), from which it answers `Hanoi` **(S14)**.

ACMG's decision rule **(S14)**:

- Use the **linked source pool** (from ICI provenance) at each level.
- **Return the first answer that is not a refusal.**
- **If every level refuses, return the passage-level output.**
- Key caveat noted on the slide: **if the model answers too early** (fails to refuse at the triple level despite missing a condition), **it may return an under-conditioned or wrong answer** **(S14)**.

### 4.5 Trajectory Distillation (TD)

To enable a compact local LLM to act as an accurate Knowledge Discriminator without relying on a massive cloud model at inference time, CIRAG applies **Trajectory Distillation** (Wei et al., 2026, §§3.5, 4.3; Tables 1–2) **(S15)**:

- **Teacher:** `Qwen-max` generates **3,000 trajectories** recording step-by-step **decisions and observations**.
- **Student:** `Qwen2.5-7B + LoRA` is fine-tuned on those trajectories.
- **Learning targets:**
  1. Reasoning trace
  2. Core triple set
  3. Next-hop query
- **Reported paper result (MuSiQue F1 with Qwen2.5-7B):** Improves from **33.1** (without TD) to **40.9** (full CIRAG), a **+7.8 point** gain **(S15)**.

This raises the seminar's central open question: *once the integrator selects the facts, how can we tell which specific facts need more context?* **(S15)**

## 5. Proposed Evidence Refinement and Project Plan

### 5.1 Research Question: Selective Fact Expansion

Rather than escalating *all* selected facts from triples to sentences or passages whenever ACMG refuses, the project proposes **selective evidence refinement**: testing whether expanding **just one ambiguous part** of the selected evidence resolves uncertainty at lower token cost **(S16)**.

Consider *"Where did An's mother live before 2010?"* **(S16)**:

1. **Selected facts (compact evidence):**
   - `An -> mother -> Binh`
   - `Binh -> lived in -> Hanoi`
   - `Binh -> lived in -> Hue`
2. **Missing detail:** Both `Hanoi` and `Hue` are consistent with the triples; the condition `before 2010` is missing.
3. **Possible next step:** **Keep** `An -> mother -> Binh` as a compact triple (it is unambiguous), and **expand only the ambiguous `lived in` facts** to their linked source sentence (*"Binh lived in Hanoi before 2010, then moved to Hue."*) $\to$ Answer: `Hanoi` **(S16)**.

```mermaid
flowchart LR
  SF["Selected Triples + Provenance"] --> AMB{"Multiple answers still possible?"}
  AMB -->|"No (e.g. An -> mother -> Binh)"| KEEP["Keep Compact Triple"]
  AMB -->|"Yes (e.g. Hanoi vs. Hue before 2010)"| EXP["Expand Only Ambiguous Fact to Source Sentence"]
  KEEP --> GEN["Generate Grounded Answer"]
  EXP --> GEN
```

The proposal structures this investigation around three open questions: **What is missing?** $\to$ **Which source can help?** $\to$ **When can we stop?** One candidate trigger signal to explore is **whether the same selected facts still allow two or more distinct answers**—while noting explicitly that **the exact decision rule remains open** (based on Wei et al., 2026, §3.4) **(S16)**.

### 5.2 Experimental Plan, Baselines, and Metrics

The experimental plan asks: *"Can we use less context while preserving answer quality?"* **(S17)**

**Methods to compare** **(S17)**:

- **NativeRAG / IRCoT:** One-pass RAG and simplified IRCoT baselines.
- **CIRAG (ACMG):** Reference multi-granularity cascade.
- **Fixed context:** Triples-only generation (lower-bound context cost).
- **Possible extension:** Selective expansion—expand context for selected/ambiguous facts only.

**Evaluation metrics and rationale** **(S17)**:

| Metric | What it measures |
| :--- | :--- |
| **EM / token F1** | Normalized exact match and answer token overlap |
| **Recall@3/5** | Share of gold supporting passages retrieved |
| **Tokens / calls** | Online LLM workload (must include all checks and extra calls) |
| **Latency** | Online wall-clock time per question |

**Controlled experimental setup** (based on Wei et al., 2026, §4) **(S17)**:

- **Controls:** Compare retrieval via `Recall@3/5`; **reuse identical ICI outputs** across the three generation variants (`CIRAG (ACMG)`, `Fixed context`, `Possible extension`) so generation differences are isolated from retrieval variance; keep questions, corpus, and model fixed; count **all verification checks and extra LLM calls** in online cost.
- **Data split discipline:** Evaluate on fixed dev questions (1,000 per benchmark from HippoRAG 2) with separate training questions; official test sets stay held out.
- **Planned hardware & models:** `Qwen2.5-7B-Instruct-AWQ`, `BGE-small-en-v1.5`, running on `Kaggle 2xT4` GPUs **(S17)**.

> [!note] Supplementary — Standard definitions of EM, Token F1, and Recall@k
> Following standard multi-hop QA evaluation (HotpotQA / SQuAD conventions):
> 1. **Text normalization:** Lowercase, strip punctuation, remove English articles (`a`, `an`, `the`), and collapse whitespace.
> 2. **Exact Match (EM):** $1$ if $\text{norm}(\hat{a}) = \text{norm}(a^*)$, else $0$.
> 3. **Token F1:** Let $P$ and $T$ be the token multisets of $\text{norm}(\hat{a})$ and $\text{norm}(a^*)$. Then:
>
> $$\text{Recall}@k = \frac{|R_k \cap G|}{|G|}, \qquad \text{Precision} = \frac{|P \cap T|}{|P|}, \qquad \text{Recall} = \frac{|P \cap T|}{|T|}, \qquad F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$$
>
> where $R_k$ is the set of top-$k$ retrieved passages and $G$ is the set of gold supporting passages.

### 5.3 Error Analysis and Attribution Plan

To avoid blind hyperparameter tuning, the plan requires **first inspecting CIRAG errors, then testing whether added context addresses the most common failures** **(S18)**:

- **Quantitative analysis:**
  - **Quality:** `EM` and `F1` broken down by dataset and question type (bridge vs. comparison, 2/3/4 hops).
  - **Efficiency:** Tokens, LLM calls, and latency per question.
  - **Ablation:** Compare triples alone against ACMG using the exact same ICI-selected facts.
- **Qualitative analysis (trace failures):**
  - **Missing evidence:** Retrieval or triple-extraction failure (no downstream generator can fix what was never surfaced).
  - **False sufficiency:** The model accepts an unsupported or under-conditioned answer at the triple level without triggering a refusal.
  - **Extra context:** Expanding granularity consumes more tokens with no gain in answer quality.

Every answer—both correct and incorrect—will be traced back to the **retrieved passages, selected facts, and context used**, explicitly checking for cases where the model **answers correctly despite incomplete evidence** (parametric guesses or lucky shortcuts) **(S18)**.

### 5.4 Next Steps and Related Work (MEGRAG and GroundRAG)

Observed error patterns will directly dictate the next engineering decision **(S19)**:

- If **the source passage is missing** $\to$ fix retrieval before changing generation.
- If **a fact has lost its time condition** $\to$ test expanding *only that fact* to its source sentence.
- If **the model accepts a weak answer** $\to$ study how to detect insufficient evidence reliably.

The seminar situates its open question (*"when to expand a fact"*) alongside two concurrent 2026 systems **(S19)**:

- **MEGRAG** (Bao et al., 2026): Adds multi-granularity context **during each retrieval step** (upstream during search, rather than only at final generation).
- **GroundRAG** (Hao et al., 2026): **Checks and repairs reasoning steps** during the inference process.

The team will use the empirical error breakdown to decide whether selective fact expansion is worth pursuing **(S19)**.

## 6. Supplementary — Multi-Hop Retrieval, Selective Refinement, and Scoring Simulation

> [!note] Supplementary — Self-contained Python simulation
> The script below simulates the seminar's running examples (`An`, `Binh`, `Mai`, `Lan`) using only the Python standard library. It compares:
> 1. **One-shot retrieval** vs. **multi-branch ICI** on a comparison question (`Recall@k` and branch coverage).
> 2. **Triples-only**, **ACMG full cascade**, and **selective fact expansion** on the temporal ambiguity example (*"Where did An's mother live before 2010?"*), tracking estimated context tokens and LLM calls.
> 3. Standard normalized **EM** and **token F1** computation.

```python
import re
from collections import Counter

# Corpus of passages with sentence-level and triple-level provenance
PASSAGES = {
    "p1": {
        "sentences": ["An is a writer.", "An's mother is Binh.", "An received award X."],
        "triples": [
            ("An", "works as", "writer", "An is a writer."),
            ("An", "has mother", "Binh", "An's mother is Binh."),
            ("An", "received", "award X", "An received award X."),
        ],
    },
    "p2": {
        "sentences": ["Mai is a pianist.", "Mai's mother is Lan."],
        "triples": [
            ("Mai", "works as", "pianist", "Mai is a pianist."),
            ("Mai", "has mother", "Lan", "Mai's mother is Lan."),
        ],
    },
    "p3": {
        "sentences": ["Binh was born in Hue.", "Binh lived in Hanoi before 2010, then moved to Hue."],
        "triples": [
            ("Binh", "born in", "Hue", "Binh was born in Hue."),
            ("Binh", "lived in", "Hanoi", "Binh lived in Hanoi before 2010, then moved to Hue."),
            ("Binh", "lived in", "Hue", "Binh lived in Hanoi before 2010, then moved to Hue."),
        ],
    },
    "p4": {
        "sentences": ["Lan was born in Hanoi."],
        "triples": [
            ("Lan", "born in", "Hanoi", "Lan was born in Hanoi."),
        ],
    },
}

def tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())

def normalize_answer(text: str) -> str:
    tokens = [t for t in tokenize(text) if t not in {"a", "an", "the"}]
    return " ".join(tokens)

def exact_match(pred: str, gold: str) -> float:
    return 1.0 if normalize_answer(pred) == normalize_answer(gold) else 0.0

def token_f1(pred: str, gold: str) -> float:
    p_toks = normalize_answer(pred).split()
    g_toks = normalize_answer(gold).split()
    if not p_toks and not g_toks:
        return 1.0
    if not p_toks or not g_toks:
        return 0.0
    common = sum((Counter(p_toks) & Counter(g_toks)).values())
    if common == 0:
        return 0.0
    prec = common / len(p_toks)
    rec = common / len(g_toks)
    return 2 * prec * rec / (prec + rec)

def retrieve_top_k(query: str, k: int = 2) -> list[str]:
    q_toks = set(tokenize(query))
    scored = []
    for pid, pdata in PASSAGES.items():
        p_toks = set(tokenize(" ".join(pdata["sentences"])))
        overlap = len(q_toks & p_toks)
        scored.append((overlap, pid))
    scored.sort(key=lambda x: (-x[0], x[1]))
    return [pid for _, pid in scored[:k]]

def recall_at_k(retrieved: list[str], gold: set[str]) -> float:
    return len(set(retrieved) & gold) / len(gold)

# 1. One-shot vs. Multi-branch ICI on Comparison QA:
# "Were An's and Mai's mothers born in the same city?" (gold passages: p1, p2, p3, p4)
comp_q = "Were An's and Mai's mothers born in the same city?"
gold_comp = {"p1", "p2", "p3", "p4"}
one_shot = retrieve_top_k(comp_q, k=2)

# Round 1 retrieves p1, p2 -> ICI integrates both branches (Binh, Lan) -> Round 2 query
round1 = retrieve_top_k(comp_q, k=2)
round2 = retrieve_top_k("Where were Binh and Lan born?", k=2)
ici_retrieved = list(dict.fromkeys(round1 + round2))

print(f"Comparison One-shot Recall@2: {recall_at_k(one_shot, gold_comp):.2f} ({one_shot})")
print(f"Comparison ICI Recall (2 rounds): {recall_at_k(ici_retrieved, gold_comp):.2f} ({ici_retrieved})")

# 2. Granularity comparison on "Where did An's mother live before 2010?"
selected_triples = [
    ("An", "has mother", "Binh", "An's mother is Binh."),
    ("Binh", "lived in", "Hanoi", "Binh lived in Hanoi before 2010, then moved to Hue."),
    ("Binh", "lived in", "Hue", "Binh lived in Hanoi before 2010, then moved to Hue."),
]

def format_triple(t: tuple[str, str, str, str]) -> str:
    return f"({t[0]}, {t[1]}, {t[2]})"

# Triples-only: ambiguous between Hanoi and Hue (picks first or fails temporal check)
triples_ctx = " ".join(format_triple(t) for t in selected_triples)
triples_pred = "Hanoi or Hue"  # under-conditioned

# ACMG full cascade: Refusal at triples -> expand ALL selected facts to source sentences
acmg_ctx = " ".join(dict.fromkeys(t[3] for t in selected_triples))
acmg_pred = "Hanoi"
acmg_calls = 2  # 1 refusal check at triples + 1 generation at sentences

# Selective expansion: keep unambiguous bridge triple, expand only conflicting 'lived in' facts
ambiguous_rel = "lived in"
sel_parts = []
for t in selected_triples:
    if t[1] == ambiguous_rel:
        if t[3] not in sel_parts:
            sel_parts.append(t[3])
    else:
        sel_parts.append(format_triple(t))
sel_ctx = " ".join(sel_parts)
sel_pred = "Hanoi"
sel_calls = 2  # 1 ambiguity check + 1 selective generation

gold_ans = "Hanoi"
print(f"Triples-only -> pred='{triples_pred}', EM={exact_match(triples_pred, gold_ans):.1f}, F1={token_f1(triples_pred, gold_ans):.2f}, words={len(triples_ctx.split())}")
print(f"ACMG cascade -> pred='{acmg_pred}', EM={exact_match(acmg_pred, gold_ans):.1f}, F1={token_f1(acmg_pred, gold_ans):.2f}, words={len(acmg_ctx.split())}, calls={acmg_calls}")
print(f"Selective    -> pred='{sel_pred}', EM={exact_match(sel_pred, gold_ans):.1f}, F1={token_f1(sel_pred, gold_ans):.2f}, words={len(sel_ctx.split())}, calls={sel_calls}")

# Comparison One-shot Recall@2: 0.50 (['p1', 'p2'])
# Comparison ICI Recall (2 rounds): 1.00 (['p1', 'p2', 'p3', 'p4'])
# Triples-only -> pred='Hanoi or Hue', EM=0.0, F1=0.50, words=12
# ACMG cascade -> pred='Hanoi', EM=1.0, F1=1.00, words=14, calls=2
# Selective    -> pred='Hanoi', EM=1.0, F1=1.00, words=14, calls=2
```

> [!note] Supplementary — Interpreting the simulation output
> Notice that in this tiny toy example, `An's mother is Binh.` (4 words) happens to equal `(An, has mother, Binh)` (4 whitespace-delimited tokens), so `ACMG cascade` and `Selective` both report 14 words; on realistic Wikipedia sentences (often 20–40 tokens each with multiple unrelated clauses), keeping unambiguous bridge facts as triples avoids pulling in entire source sentences or passages. Meanwhile, **counting extra LLM calls** (`calls=2` for both ambiguity detection and generation) reflects the seminar's strict accounting rule **(S17)**: every check call must be counted in online cost!

## Common misconceptions and important distinctions

- **Reasoning hops $\neq$ retrieval rounds:** A two-hop question does not always require two retrieval rounds (two facts can sit in the same passage), and a single reasoning hop may require multiple queries if the initial retrieval fails **(S3)**.
- **Triples are not inherently incapable of expressing time:** As **(S8)** notes, knowledge triples *can* encode temporal qualifiers (e.g., hyper-relational or qualified triples), but standard `(subject, relation, object)` extractors frequently strip conditions like *"before 2010"*, creating a granularity-demand mismatch.
- **ACMG refusal is a reliability risk when under-triggered:** ACMG only escalates from triples to sentences or passages upon **refusal**. If the generator guesses an answer prematurely from incomplete triples (false sufficiency), ACMG never expands the context **(S14, S18)**.
- **Correct final answer $\neq$ faithful evidence grounding:** A model can emit the right short answer from parametric memory or a lucky coin flip even when supporting evidence is missing—which is why the error analysis plan inspects traces for *correct answers with incomplete evidence* alongside failure cases **(S18)**.
- **MEGRAG vs. CIRAG/selective expansion timing:** MEGRAG injects multi-granularity context **during each retrieval step**, whereas CIRAG's ACMG and the proposed selective expansion refine granularity **after ICI has selected the core facts** **(S11, S16, S19)**.

## Summary

- **Motivation and problem:** Multi-hop QA requires combining evidence across documents (`q, D -> a^`) because parametric knowledge is incomplete/outdated and one-shot retrieval misses bridge entities **(S2–S5)**.
- **Existing bottlenecks:** Passage-based iterative RAG (IRCoT, Iter-RetGen) accumulates distractors, while triple-based RAG (KiRAG) risks **greedy single-path expansion** on comparison questions and **granularity-demand mismatch** when triples drop conditions like dates **(S6–S8)**.
- **CIRAG solution:** **ICI** retains multiple branches and provenance (`triple <-> sentence <-> passage`) via `Construct` ($K=10$, $N=30$) and `Integrate` (Knowledge Discriminator, max 4 rounds), **ACMG** cascades `Triples -> Sentences -> Passages` on refusal, and **Trajectory Distillation** (`Qwen-max` $\to$ `Qwen2.5-7B + LoRA` over 3,000 trajectories) raises MuSiQue F1 from `33.1` to `40.9` **(S11–S15)**.
- **Proposed extension:** Hold ICI outputs fixed on 1,000 dev questions each from HotpotQA, 2WikiMultiHopQA, and MuSiQue-Ans (HippoRAG 2 subsets) and test whether **selective expansion of only ambiguous facts** matches ACMG quality (`EM`, `F1`) with lower online token/latency cost **(S9–S10, S16–S19)**.

## Review and potential oral questions

1. Why does one-shot RAG fail on bridge questions like *"Where was An's mother born?"*, and why is a reasoning hop not equivalent to a retrieval round?
2. Compare **IRCoT / Iter-RetGen** with **KiRAG**. What specific problem does triple extraction solve, and what two new vulnerabilities do Wei et al. (2026) identify?
3. Explain **greedy single-path expansion** vs. **granularity-demand mismatch** using concrete examples from the seminar. How does each manifest in the final answer?
4. In **ICI Construction**, what happens between retrieving top-$K$ passages ($K=10$) and selecting top-$N$ candidates ($N=30$), and why is bidirectional **provenance** (`triple <-> sentence <-> passage`) essential for downstream generation?
5. Walk through **ICI Integration** on a two-branch comparison question (*"Were An's and Mai's mothers born in the same city?"*). What inputs does the Knowledge Discriminator take, what three outputs does it produce, and what are its stopping criteria?
6. How does **ACMG** decide when to move from triples to sentences or passages, what happens if *every* level refuses, and what failure occurs if the triple-level model fails to refuse?
7. What is **Trajectory Distillation** in CIRAG? Specify the teacher model, student model, training data size, learning targets, and the empirical impact on MuSiQue F1.
8. Explain the **selective evidence refinement** hypothesis. Why might expanding *only* ambiguous facts outperform full ACMG cascades, and what ambiguity signal is proposed for exploration?
9. Why does the experimental plan **reuse ICI outputs** across generation variants and insist on counting **all checks and extra calls** in online cost? What confounding factors would otherwise invalidate the comparison?
10. Distinguish the three qualitative trace failures (**missing evidence**, **false sufficiency**, **extra context**), explain why the plan inspects *correct* answers with incomplete evidence, and contrast **MEGRAG** and **GroundRAG** with the seminar's focus.

> [!question]- Short answers
> 1. One-shot RAG embeds or matches only the original question, which names `An` and `mother` but not the bridge entity `Binh`, so the passage *"Binh was born in Hue."* has low similarity to the initial query and is missed **(S5)**. A reasoning hop is a logical step between facts, whereas a retrieval round is a search call against the corpus; two reasoning hops can be answered in one retrieval round if both facts co-occur in one passage, or one hop may take multiple rounds if queries need reformulation **(S3)**.
> 2. **IRCoT** (retrieval guided by chain-of-thought sentences) and **Iter-RetGen** (retrieval guided by the previous response) recover missing bridge entities across rounds, but raw passages accumulate and flood the context with irrelevant sentences **(S6)**. **KiRAG** extracts `(subject, relation, object)` triples and filters out distractors (e.g., keeping `(An, has mother, Binh)` and dropping `(An, works as, writer)`) **(S7)**. However, Wei et al. (2026) show that triple-based pipelines still suffer from **greedy single-path expansion** (missing a branch in comparison QA) and **granularity-demand mismatch** (dropping conditions such as time when compressing sentences into triples) **(S8)**.
> 3. In **greedy single-path expansion**, searching along `An -> Binh -> Hue` while failing to track `Mai -> Lan -> ?` leads to an incomplete comparison **(S8)**. In **granularity-demand mismatch**, compressing *"Binh lived in Hanoi before 2010, then moved to Hue."* into `(Binh, lived in, Hanoi)` and `(Binh, lived in, Hue)` discards the `"before 2010"` constraint, making the answer ambiguous between `Hanoi` and `Hue` **(S8)**.
> 4. Construction retrieves top-$K$ ($10$) passages, splits them into sentences and extracts `(s, r, o)` triples from entities, reranks those triples by similarity to the current query, and keeps the top-$N$ ($30$) candidates **(S12)**. Bidirectional provenance (`triple <-> source sentence <-> source passage`) ensures that any triple selected by ICI can later be traced back to its exact supporting sentence or passage without re-retrieving from scratch **(S11–S12)**.
> 5. The Knowledge Discriminator receives the **original question + candidate triples + integration history** **(S13)**. In Round 1, it keeps both branches (`An -> Binh` and `Mai -> Lan`) and emits a joint follow-up query (*"Where were Binh and Lan born?"*); in Round 2, it merges `Binh -> Hue` and `Lan -> Hanoi` with history and stops because `Hue != Hanoi` **(S13)**. Each step outputs a **reasoning trace**, **core facts**, and the **next query**, stopping on an **empty next query** or after **4 rounds** **(S13)**.
> 6. ACMG runs a sequential cascade: **Triples $\to$ Sentences $\to$ Passages** **(S14)**. It expands to the next level only when the current level issues a **refusal**; it returns the first non-refusal answer, and if every level refuses, it returns the **passage-level output** **(S14)**. If the triple-level model answers too early instead of refusing (e.g., guessing `Hanoi` or `Hue` without the `before 2010` condition), ACMG terminates prematurely with an under-conditioned error **(S14)**.
> 7. **Trajectory Distillation** transfers multi-step integration ability from a strong teacher (**`Qwen-max`**) generating **3,000 trajectories** (decisions + observations) to a compact student (**`Qwen2.5-7B + LoRA`**) **(S15)**. The student learns to predict the **reasoning trace**, **core triple set**, and **next-hop query**, raising MuSiQue F1 from **33.1** (without TD) to **40.9** (**+7.8 points**) **(S15)**.
> 8. Instead of escalating all selected facts to sentences or passages upon refusal, **selective refinement** keeps unambiguous facts (e.g., `An -> mother -> Binh`) as compact triples and expands *only* the fact(s) missing critical detail (e.g., `Binh -> lived in -> Hanoi/Hue`) to their source sentence **(S16)**. This aims to preserve answer quality (`EM`/`F1`) with fewer input tokens. One candidate signal is **whether the current selected facts still permit two or more distinct answers**, though the exact decision rule remains an open research question **(S16)**.
> 9. Reusing the exact same **ICI outputs** isolates generation/granularity effects from upstream retrieval randomness; otherwise, differences in `EM`/`F1` could simply reflect lucky retrieval differences **(S17)**. Counting **all verification checks and extra LLM calls** ensures a fair efficiency comparison: a selective policy that saves 100 context tokens by making 3 extra LLM verification calls could actually *increase* latency and total cost **(S17)**.
> 10. **Missing evidence** is an upstream retrieval/extraction failure; **false sufficiency** occurs when the generator accepts an unsupported answer instead of refusing; **extra context** occurs when expansion adds tokens without improving answer quality **(S18)**. Inspecting *correct* answers with incomplete evidence is necessary to detect **parametric memorization or lucky guesses** that would mask retrieval/integration flaws **(S18)**. **MEGRAG** (Bao et al., 2026) adds context during every retrieval step, and **GroundRAG** (Hao et al., 2026) checks and repairs reasoning steps, whereas the seminar specifically investigates **when to expand a selected fact** after ICI **(S19)**.

## References

- Seminar slides: `Retrieval and evidence integration for multi-hop question answering (local teaching source)` (slides 1–20; private course material, not published).
- **CIRAG:** Wei et al. (2026), *CIRAG*, ACL 2026 (1203) **(S20)**.
- **RAG:** Lewis et al. (2020), *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*, NeurIPS 2020 **(S20)**.
- **IRCoT:** Trivedi et al. (2023), *Interleaving Retrieval with Chain-of-Thought Reasoning for Knowledge-Intensive Multi-Step Questions*, ACL 2023 (557) **(S20)**.
- **Iter-RetGen:** Shao et al. (2023), *Enhancing Retrieval-Augmented Large Language Models with Iterative Retrieval-Generation Synergy*, Findings of EMNLP 2023 **(S20)**.
- **KiRAG:** Fang et al. (2025), *KiRAG*, ACL 2025 (929) **(S20)**.
- **Related 2026 systems & adaptation:** Bao et al. (2026), *MEGRAG* (`arXiv:2608.02195`); Hao et al. (2026), *GroundRAG*, Findings of EMNLP 2026 (336); Hu et al. (2022), *LoRA*, ICLR 2022 **(S20)**.
- **Benchmarks & evaluation subsets:** Yang et al. (2018), *HotpotQA*; Ho et al. (2020), *2WikiMultiHopQA*; Trivedi et al. (2022), *MuSiQue*; HippoRAG 2 development subsets **(S9, S20)**.
- **Planned models & tools:** `Qwen2.5-7B-Instruct-AWQ`, `BGE-small-en-v1.5`, official CIRAG implementation **(S17, S20)**.

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] or [[Library/natural-language-processing/index|Natural Language Processing]].
