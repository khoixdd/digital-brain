---
title: Seminar Chinese–Vietnamese Alignment — Classical Chinese–Vietnamese Sentence Alignment
note_id: natural-language-processing-research-seminars-chinese-vietnamese-sentence-alignment
lang: en
type: article
order: 205
sources:
  - Chinese-Vietnamese Sentence Alignment (Seminar - Final) (local teaching source) (slides 1–15)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - sentence-alignment
  - alignar
  - llm
  - classical-chinese
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar presentation deck `Chinese-Vietnamese Sentence Alignment (Seminar - Final) (local teaching source)` (slides 1–15). A reference such as **(S9)** points to slide 9. Student names and IDs from the title slide are omitted.
> **Original vs. supplementary.** Normal paragraphs restate the presentation content with slide references. Blocks or sections titled **Supplementary** contain added explanations, diagrams, formal metric formulas, and runnable Python simulations for study; they are not part of the original slides.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

Seminar **Chinese–Vietnamese Alignment** studies **Classical Chinese (*Hán cổ*) – Vietnamese (*Quốc ngữ*) sentence alignment**, focusing on adapting a generative large language model (LLM) framework (**AlignAR**, 2026) to the ultra-long historical chronicle *Đại Việt Sử Ký Toàn Thư* **(S1)**. Whereas modern legal or news bitexts are dominated by `1–1` alignments where classical and embedding baselines saturate above `0.94` $F_1$, classical historical texts exhibit heavy `n–1` clause merging, free translation, inline commentary, and untranslated segments that cause statistical and embedding aligners to degrade sharply **(S3–S4, S10)**. The seminar surveys four generations of sentence alignment, analyzes AlignAR's three-step `§k§`-indexed translation mapping pipeline, identifies its gaps on book-length chronicles, and proposes a three-tier architecture combining chronological chunking, token-efficient `Short-Anchor` generation, and `Self-Reflection` post-verification **(S5–S14)**.

**Learning objectives.** After studying this seminar note, you should be able to:

- Formalize monotonic bilingual sentence alignment across `1–1`, `1–n`, `n–1`, `n–m`, `1–0`, and `0–1` bead types, and explain why alignment acts as the "training data factory" for downstream Classical Chinese NLP tasks.
- Diagnose the five structural and semantic challenges specific to Classical Chinese–Vietnamese historical bitexts (including `4.2 : 1` merging, parenthetical commentary, Classical vs. Modern Chinese embedding mismatch, Domino Shift, and context-window overflow).
- Compare four generations of sentence alignment methods (Gale–Church, BleuAlign, VecAlign, BertAlign, SentAlign, and AlignAR) in terms of algorithmic mechanism, computational cost, and Easy-vs-Hard $F_1$ behavior.
- Explain AlignAR's core Section 4.1 finding (why reproducing text alongside `§k§` indices outperforms index-only output while still guaranteeing zero text corruption via Ladder Building).
- Design a scalable three-tier alignment pipeline (Chronological Chunking, Adaptive `Short-Anchor` AlignAR, and Post-Verification / `Self-Reflection`) and evaluate it with Micro-Averaged Strict P/R/F1 and operational metrics.

## 1. Problem Formulation and Motivation

### 1.1 Formal definition and downstream pipeline

Given a Classical Chinese source text $X = (x_1, x_2, \dots, x_N)$ and a Vietnamese (*Quốc ngữ*) translation $Y = (y_1, y_2, \dots, y_M)$, **sentence alignment** seeks a **monotonic** (order-preserving) partition into semantically equivalent sentence beads spanning six possible cardinality patterns **(S2)**:

- `1–1`: one source sentence aligns to one target sentence.
- `1–n` and `n–1`: one sentence aligns to multiple sentences in the other language (splitting or merging).
- `n–m`: multiple consecutive source sentences align jointly to multiple consecutive target sentences.
- `1–0` and `0–1`: an untranslated source segment or an extra target segment with no counterpart.

The core technical difficulty is determining **exact sentence boundaries** without distorting or omitting any part of the original text **(S2)**.

The seminar positions Sentence Alignment as a mandatory prerequisite ("training data factory") in a three-stage historical NLP pipeline **(S2)**:

1. **Raw bilingual books (PDF / OCR).** Classical Chinese originals and Vietnamese translations exist as disconnected full-book documents, which sequence-to-sequence models cannot train on directly.
2. **Sentence Alignment (Topic Chinese–Vietnamese Alignment).** Segments raw books into tens of thousands of clean `(Chinese, Vietnamese)` sentence pairs.
3. **Downstream tasks.** Feeds supervised training for Classical Chinese–Vietnamese machine translation (`SN06–09`, translating untranslated classical works), context-aware Sino-Nom transliteration (`SN10–12`), and word alignment / bilingual lexicon extraction.

### 1.2 Five domain-specific challenges of Classical Chinese–Vietnamese

Classical Chinese–Vietnamese alignment faces five domain-specific obstacles **(S3)**:

1. **Structural imbalance (`n–1`).** Literary Chinese (*Văn ngôn*) marks very short clauses with the period `'。'` (`4–8` characters per clause), whereas a single Vietnamese sentence routinely merges `4–10` Chinese clauses (in the team's Midterm observations, the empirical ratio reached `4.2 : 1`).
2. **Free translation and inline commentary.** Translators frequently insert explanations of literary allusions (*điển cố*), reign titles (*niên hiệu*), or modern place names inside parentheses, breaking fixed source-to-target length-ratio assumptions.
3. **Classical Chinese representation gap.** Multilingual sentence embedding models (`LaBSE`, `LASER`) are trained primarily on Modern Chinese (*Bạch thoại*), so their vector representations degrade substantially on Classical Chinese (*Hán cổ*).
4. **Domino Shift.** A single boundary error early in a document—or an unrecognized `1–0` / `0–1` untranslated segment—can cascade into misaligned pairs across dozens or hundreds of subsequent sentences.
5. **Ultra-long historical chronicles (*Đại Việt Sử Ký Toàn Thư*).** Annalistic chronicles span hundreds of *quyển* and pages, far exceeding LLM context windows and requiring intelligent hierarchical segmentation.

### 1.3 Concrete 4–1 example and the Easy-vs-Hard ceiling effect

Slide 4 illustrates a real `4–1` Classical Chinese–Vietnamese alignment where four terse Chinese clauses map to one long explanatory Vietnamese sentence **(S4)**:

- **Classical Chinese source (`4` short clauses):**
  - `[H2]` 是心作佛是心是佛。
  - `[H3]` 直指人心者猶當遜其奇特。
  - `[H4]` 卽念念佛卽念成佛。
  - `[H5]` 歷劫修證者益宜挹其高風。
- **Vietnamese translation (`1` merged sentence with inline gloss):**
  - `[V2]` *Tâm này làm Phật, tâm này là Phật, pháp trực chỉ nhân tâm còn phải nhường phần kỳ đặc (lạ lùng, đặc biệt), so với cách tu “dùng ngay cái tâm này niệm Phật, niệm niệm thành Phật” thì lợi ích đạt được do trải bao kiếp tu chứng vẫn phải kém hơn.*

This structural divergence explains why evaluating aligners solely on modern bitexts is misleading **(S4)**:

| Corpus regime | Linguistic characteristics | Share of `1–1` pairs | Model behavior |
| --- | --- | --- | --- |
| **Easy** (legal / modern) | Tight parallel syntax, consistent terminology | `75%–87%` | **Ceiling Effect**: nearly all aligners exceed $F_1 > 0.94$, hiding true capability differences **(S4)** |
| **Hard** (classical / literary / chronicles) | Archaic vocabulary, dense rhetoric, non-literal translation | `28%–45%` (many `1–n`, `n–1`, `n–m`) | Sharp performance separation; *Đại Việt Sử Ký Toàn Thư* belongs to this Hard benchmark regime **(S4)** |

## 2. Literature Review: Four Generations of Sentence Alignment

### 2.1 Four-generation taxonomy

Sentence alignment methods fall into four historical generations **(S5)**:

| Generation | Era | Representative systems | Core mechanism | Trade-off |
| --- | --- | --- | --- | --- |
| **G1: Length statistics** | 1990s | Gale–Church (1993), Brown et al. (1991) | Dynamic programming (DP) on sentence length-ratio distributions | Fast, but breaks under free translation **(S5)** |
| **G2: Lexicon & MT anchors** | 2000s–2010s | Hunalign (2005), BleuAlign (2010) | Bilingual dictionaries or BLEU scores from MT as DP anchors | Depends heavily on dictionary / MT quality **(S5)** |
| **G3: Embedding + DP** | 2019–2023 | VecAlign (2019), BertAlign (2022/2023), SentAlign (2023) | Multilingual embeddings (`LASER`/`LaBSE`) + `FastDTW` / `FAISS` + DP | Traditional offline SOTA **(S5)** |
| **G4: Generative LLM** | 2024–2026 | AlignAR (2026), LLM Alignment | Sentence indexing + zero-shot Translation Mapping via LLM (`Gemini`/`GPT`) + Ladder Building | Markedly superior on classical Hard texts **(S5)** |

### 2.2 Classical methods: Gale–Church and BleuAlign

- **Gale–Church (1993) — Length-based Dynamic Programming:** Assumes long source sentences correspond to long target sentences with length ratios following a normal distribution, and uses DP to find the minimum length-cost monotonic path over `1–1`, `1–2`, `2–1`, and `2–2` patterns **(S6)**. It is CPU-only, extremely fast, and requires neither dictionaries nor training data, but collapses when translations insert commentary, when parallel-prose (*biền ngẫu*) clauses share identical lengths, or when many untranslated segments appear **(S6)**.
- **BleuAlign (Sennrich & Volk, 2010) — MT-based Anchor + DP:** Translates the source text into the target language using an MT system, computes BLEU overlap to identify high-confidence anchor pairs, locks those pairs as hard anchors, and runs length-aware DP across the gaps between anchors **(S6)**. Lexical overlap makes it more noise-robust than Gale–Church, yet it remains tightly bottlenecked by MT quality: on AlignAR's Hard benchmark, BleuAlign's $F_1$ plunges from `0.942` (Easy) to `0.477` (Hard) **(S6, S10)**.

### 2.3 Multilingual embeddings (1): VecAlign

**VecAlign (Thompson & Koehn, EMNLP 2019)** replaces dictionaries and intermediate MT with a three-stage vector-space pipeline **(S7)**:

1. **Multilingual sentence encoding:** Embeds source and target sentences (and candidate merges) into a shared semantic space using `LASER` or `LaBSE`.
2. **Normalized similarity:** Computes cosine similarity and normalizes against local neighborhoods to suppress spurious matches among topically similar sentences.
3. **Multi-level recursive `FastDTW`:** Finds a monotonic alignment supporting merges and splits in linear $O(N + M)$ time and memory, scaling effortlessly to documents with tens of thousands of sentences.

On AlignAR's Hard benchmark, VecAlign reaches $F_1 = 0.761$—surpassing even BertAlign (`0.726`) **(S7, S10)**. Nevertheless, for Classical Chinese–Vietnamese it remains limited by (i) weak `LASER`/`LaBSE` coverage of Classical Chinese, (ii) semantic dilution when averaging embeddings across large `n–1` merges, and (iii) inability to reason over historical allusions or heavily paraphrased sentences **(S7)**.

### 2.4 Multilingual embeddings (2): BertAlign and SentAlign

- **BertAlign (Liu & Zhu, DSH 2023):** Designed for typologically distant pairs (Chinese–English) via a two-pass algorithm **(S8)**:
  - *First pass (anchor corridor):* Encodes sentences with `LaBSE` (`109` languages) and uses `FAISS` Top-$K$ nearest-neighbor search to trace a `1–1` anchor diagonal that narrows the alignment search space.
  - *Second pass (`n–m` DP):* Runs dynamic programming around the anchor diagonal to expand into `1–n`, `n–1`, and `n–m` beads. However, its small default merge window (`max_align`) restricts high-cardinality merges, and on AlignAR's Hard set its $F_1$ falls from `0.984` to `0.726` **(S8, S10)**.
- **SentAlign (Steingrímsson et al., EMNLP 2023):** Improves scalability on ultra-long documents by replacing standard DP with graph shortest-path search (**Dijkstra's algorithm**) over the `LaBSE` similarity matrix **(S8)**.

Overall, embedding-based aligners enjoy `$0` API cost (offline execution) and high throughput on modern corpora, yet hit an unmistakable performance ceiling on freely translated classical texts **(S8)**.

## 3. Core Paper: AlignAR (OSACT7, 2026)

### 3.1 Three-step generative alignment pipeline and Section 4.1 insight

**AlignAR** (Baorong Huang & Ali Asiri, May 2026) reformulates sentence alignment as a language-independent, zero-shot **Translation Mapping** task executed in three steps **(S9)**:

1. **Step 1 — Sentence Indexing:** Prepend sequential marker tags `§0§`, `§1§`, `§2§`, ... to every source sentence and every target sentence (e.g., `§0§ Source sentence 0...`, `§0§ Target sentence 0...`).
2. **Step 2 — LLM Translation Mapping:** Prompt an LLM (`Gemini` or `GPT`) to pair corresponding source and target translations and emit structured JSON containing **both the original text and the `§k§` indices**, e.g.:
   ```json
   {
     "Source": "§2§ ...",
     "Target": "§2§ ... §3§ ..."
   }
   ```
3. **Step 3 — Ladder Building:** Discard the LLM-generated text and **extract only the `§k§` indices** to construct a 100%-faithful mapping table referencing the untouched original sentences (e.g., `[0]: [0]`, `[1]: [1]`, `[2]: [2, 3, 4, 5]`).

> [!important] Core technical finding (AlignAR Section 4.1)
> Asking the LLM to output **only sentence indices** causes a sharp drop in alignment quality. Forcing the model to reproduce the bilingual text alongside `§k§` indices in Step 2 acts as an implicit grounding/reasoning step—and discarding that generated text in Step 3 eliminates character hallucination or text corruption in the final aligned corpus **(S9)**.

### 3.2 Experimental benchmarks: Easy vs. Hard

Slide 10 reproduces AlignAR's comparative evaluation across Easy and Hard corpora **(S10)**:

| Method | Easy $F_1$ | Hard Precision ($P$) | Hard Recall ($R$) | Hard Strict $F_1$ |
| --- | --- | --- | --- | --- |
| BleuAlign | `0.942` | `0.494` | `0.462` | `0.477` |
| BertAlign | `0.984` | `0.696` | `0.757` | `0.726` |
| VecAlign | `0.974` | `0.743` | `0.780` | `0.761` |
| AlignAR (GPT) | `0.992` | `0.729` | `0.809` | `0.767` |
| **AlignAR (Gemini)** | **`0.993`** | **`0.831`** | **`0.831`** | **`0.855`** |

Three experimental conclusions stand out **(S10)**:

1. On Hard classical/literary bitexts, BertAlign loses `25.8` $F_1$ points (`0.984` $\rightarrow$ `0.726`).
2. AlignAR (`Gemini`) reaches `0.855` Strict $F_1$, outperforming BertAlign by `+12.9` points and VecAlign by `+9.4` points.
3. Backbone LLM selection has a major impact: `Gemini` outperforms `GPT` by `+8.8` $F_1$ points on the Hard benchmark.

> [!note] Supplementary — Observation on the Hard P / R / F1 row for AlignAR (Gemini)
> In the table on **(S10)**, AlignAR (`Gemini`) lists Hard $P = 0.831$, Hard $R = 0.831$, and Hard $F_1 = 0.855$. For a single corpus, the harmonic mean of $0.831$ and $0.831$ would be $0.831$; in multi-subset benchmarks such numbers typically reflect macro-averaging across sub-corpora (where $F_1$ is reported separately or averaged differently from $P$ and $R$) or a rounding/reporting artifact in the source paper. Always verify whether reported $P, R, F_1$ are micro-averaged globally or averaged across files before comparing against a single-corpus run.

## 4. Proposed Approach and 3-Tier Architecture for *Đại Việt Sử Ký Toàn Thư*

### 4.1 Research gaps of AlignAR and comparison with the Midterm baseline

Applying vanilla AlignAR directly to *Đại Việt Sử Ký Toàn Thư* exposes four research gaps **(S11)**:

1. **Context window limitation:** AlignAR was evaluated only on short files (`90–200` sentences), leaving multi-hundred-page historical chronicles unaddressed.
2. **High output token cost:** Requiring the LLM to copy full bilingual text into JSON inflates output token consumption by `4–6×`.
3. **Simple zero-shot prompting:** Without self-checking or post-verification (`Self-Reflection` / `Reviewer Agent`), Hard Recall stalls at `0.831`.
4. **Untapped Sino-Vietnamese cues:** It does not exploit Sino-Vietnamese (*Hán–Việt*) cognate vocabulary, reign titles, or proper names to cross-check anchors.

Comparing AlignAR against the team's Midterm pipeline shows roughly `80%` structural overlap—both index sentences, call `Gemini` to emit JSON, and slice original text solely via indices—alongside three key design differences **(S11)**:

| Criterion | AlignAR (2026) | Midterm Pipeline |
| --- | --- | --- |
| **JSON output format** | Reproduces full text + `§k§` (accurate, token-heavy) | Emits `h_start` index only (token-efficient) |
| **Handling `1–0` omissions** | Allows omitting untranslated sentences | Enforces `100%` closed monotonic coverage |
| **Long books** | Unaddressed (`Limitations`) | Hierarchical splitting by Chapter / Section (*Bài / Mục*) |

### 4.2 Proposed 3-tier architecture

To bridge these gaps on *Đại Việt Sử Ký Toàn Thư*, the seminar proposes a three-tier architecture **(S12)**:

- **Tier 1 — Chronological Chunking (*Phân đoạn theo Mốc sử liệu*):** Splits the chronicle along natural historiographical boundaries—*Quyển* / Dynasty / Reign Title (*Niên hiệu*) / Year—into `80–150`-sentence chunks. This solves AlignAR's context window ceiling and prevents cross-chapter Domino Shift **(S12)**.
- **Tier 2 — Adaptive AlignAR Core (*Lõi Dóng hàng Sinh thích ứng*):** Re-implements the three-step AlignAR pipeline (`Indexing → Translation Mapping → Ladder Building`) for Classical Chinese–Vietnamese, and introduces the **`Short-Anchor`** output format: outputting only the **first `4–8` characters** of each sentence alongside its `§k§` index, aiming to preserve Reproduce-text accuracy while cutting output token cost by `60–70%` **(S12)**.
- **Tier 3 — Post-Verification & Self-Reflection (*Hậu kiểm & Tự sửa lỗi*):** Runs deterministic structural checks for omitted indices (`omission`), duplicates, and abnormal order reversals, then routes suspicious regions through a `Reviewer Agent / Self-Reflection` pass (following AlignAR's Future Work and Bo et al., 2024) augmented with Sino-Vietnamese cognate verification **(S12, S15)**.

> [!note] Supplementary — Architectural flow of the 3-tier pipeline
> ```mermaid
> flowchart TD
>   A["Raw Chronicle: Dai Viet Su Ky Toan Thu (Hán cổ + Quốc ngữ)"] --> B["Tier 1: Chronological Chunking (80–150 sentences by Quyển / Reign / Year)"]
>   B --> C["Tier 2a: Sentence Indexing (§0§, §1§, ...)"]
>   C --> D["Tier 2b: LLM Translation Mapping (Short-Anchor: 4–8 leading chars + §k§)"]
>   D --> E["Tier 2c: Ladder Building (Extract §k§ indices only)"]
>   E --> F{"Tier 3: Deterministic Checks (Omission / Duplicate / Inversion)"}
>   F -- "Clean" --> G["Verified Parallel Sentence Pairs"]
>   F -- "Flagged span" --> H["Reviewer Agent / Self-Reflection + Sino-Vietnamese Cognate Anchors"]
>   H --> G
> ```

### 4.3 Experimental design, ablation study, and evaluation metrics

The seminar outlines a structured evaluation plan on *Đại Việt Sử Ký Toàn Thư* **(S13)**:

1. **Dataset stratification:** Partition gold-standard excerpts into **Easy** (short annual annalistic entries, mostly `1–1`) and **Hard** (imperial edicts *chiếu chỉ*, proclamations *hịch*, historians' commentaries *lời bàn sử thần* with dense `n–m` merging and free translation).
2. **Baselines and multi-LLM comparison:** Benchmark `BleuAlign`, `VecAlign`, `BertAlign`, and vanilla `AlignAR` against the proposed pipeline, and compare closed (`Gemini Flash`) vs. open-weight (`Qwen`, strong on Classical Chinese) LLMs in both quality and token cost.
3. **Ablation study:**
   - Output grounding: `Reproduce-text (AlignAR)` vs. `Index-only` vs. `Short-Anchor`.
   - Verification loop: `Single-pass Prompt` vs. `Self-Reflection` post-verification.

The primary metric follows AlignAR and Sennrich & Volk (2010): **Micro-Averaged Strict Precision, Recall, and $F_1$**, where a predicted alignment bead counts as a true positive ($\text{TP}$) **only if both its source index set and target index set match the gold bead 100%**, ensuring clean training data for machine translation **(S13)**.

> [!note] Supplementary — Formal Strict P/R/F1 and operational metrics
> Let $\hat{\mathcal{A}}$ be the set of predicted aligned beads $(S, T)$ (non-empty index tuples) and $\mathcal{A}^*$ be the gold aligned bead set. Then:
>
> $$P_{\text{strict}} = \frac{|\hat{\mathcal{A}} \cap \mathcal{A}^*|}{|\hat{\mathcal{A}}|}, \qquad R_{\text{strict}} = \frac{|\hat{\mathcal{A}} \cap \mathcal{A}^*|}{|\mathcal{A}^*|}, \qquad F_{1,\text{strict}} = \frac{2 P_{\text{strict}} R_{\text{strict}}}{P_{\text{strict}} + R_{\text{strict}}}$$
>
> Alongside Strict $P/R/F_1$, **(S13)** tracks three operational metrics:
> - **Omission Rate:** fraction of source (or target) sentences left unmapped by the LLM.
> - **Token Cost:** total input + output tokens consumed per `100` sentences.
> - **Latency:** average wall-clock time per chunk (offline GPU vs. cloud API).

### 4.4 Five-week roadmap and workstream organization

Slide 14 organizes implementation across a five-week schedule and four parallel technical workstreams **(S14)**:

- **Weeks 1–2 (Data Standardization):** Survey *Đại Việt Sử Ký Toàn Thư*, perform sentence segmentation, define reign-title chunk boundaries, and construct Easy/Hard gold-standard sets (Workstream 1: preprocessing & Tier 1 chunking).
- **Weeks 2–3 (Baseline Replication):** Implement and evaluate `BleuAlign`, `VecAlign`, and `BertAlign` (Workstream 2) alongside vanilla `AlignAR` on `Gemini`/`GPT` and open-weight `Qwen` (Workstream 3).
- **Week 4 (Improvements & Ablation):** Implement `Short-Anchor`, `Self-Reflection` post-verification, and multi-LLM comparisons (Workstreams 3 & 4).
- **Week 5 (Analysis & Reporting):** Compute Strict $F_1$, conduct Error Analysis on difficult historical passages, and finalize the codebase and report (Workstream 4).

## 5. Supplementary — DP Alignment, AlignAR Ladder Verification, and Strict F1 Simulation

> [!note] Supplementary — Runnable Python simulation (stdlib only)
> The script below simulates three core concepts from the seminar on a toy Classical Chinese–Vietnamese sequence containing a `4–1` merged block (like **(S4)**) and a `1–0` untranslated segment:
> 1. **Length-only DP (`1–1`..`2–2`)** modeling Gale–Church, which fails to represent the `4–1` merge.
> 2. **Anchor + `4–1` DP** modeling lexical/cognate-anchored alignment, which recovers the exact gold beads.
> 3. **AlignAR Step 3 Ladder Building & Tier-3 Post-Verification**, parsing `§k§` tags from JSON, detecting omitted/duplicated/inverted indices, and computing Strict P/R/F1 and Omission Rate.
>
> ```python
> """Simulation of DP sentence alignment, AlignAR ladder parsing, and Strict P/R/F1."""
> import math
> import re
> 
> 
> def length_cost(src_len: int, tgt_len: int, mean_ratio: float = 4.2, std_ratio: float = 2.0) -> float:
>     """Quadratic penalty comparing observed target/source length ratio against expected ratio."""
>     if src_len == 0 or tgt_len == 0:
>         return 2.5  # insertion/deletion cost for 1-0 or 0-1
>     expected = src_len * mean_ratio
>     diff = (tgt_len - expected) / max(std_ratio * math.sqrt(src_len), 1.0)
>     return 0.5 * diff * diff
> 
> 
> def dp_align(
>     src_lens: list[int],
>     tgt_lens: list[int],
>     anchors: set[tuple[int, int]] | None = None,
>     patterns: tuple[tuple[int, int], ...] = ((1, 1), (1, 2), (2, 1), (2, 2), (3, 1), (4, 1), (1, 0), (0, 1)),
> ) -> list[tuple[tuple[int, ...], tuple[int, ...]]]:
>     """Monotonic DP sentence aligner minimizing cumulative length + pattern + anchor cost."""
>     n, m = len(src_lens), len(tgt_lens)
>     inf = float("inf")
>     dp = [[inf] * (m + 1) for _ in range(n + 1)]
>     back: list[list[tuple[int, int] | None]] = [[None] * (m + 1) for _ in range(n + 1)]
>     dp[0][0] = 0.0
>     anchors = anchors or set()
> 
>     prior = {(1, 1): 0.0, (1, 2): 0.5, (2, 1): 0.5, (2, 2): 1.0, (3, 1): 1.0, (4, 1): 1.2, (1, 0): 2.0, (0, 1): 2.0}
> 
>     for i in range(n + 1):
>         for j in range(m + 1):
>             if dp[i][j] == inf:
>                 continue
>             for di, dj in patterns:
>                 ni, nj = i + di, j + dj
>                 if ni > n or nj > m:
>                     continue
>                 s_sum = sum(src_lens[i:ni])
>                 t_sum = sum(tgt_lens[j:nj])
>                 cost = length_cost(s_sum, t_sum) + prior.get((di, dj), 2.0)
>                 if di > 0 and dj > 0 and any((si, tj) in anchors for si in range(i, ni) for tj in range(j, nj)):
>                     cost -= 3.5  # strong anchor reward (e.g., reign title or Sino-Vietnamese cognate)
>                 if dp[i][j] + cost < dp[ni][nj]:
>                     dp[ni][nj] = dp[i][j] + cost
>                     back[ni][nj] = (di, dj)
> 
>     path: list[tuple[tuple[int, ...], tuple[int, ...]]] = []
>     i, j = n, m
>     while i > 0 or j > 0:
>         step = back[i][j]
>         assert step is not None
>         di, dj = step
>         path.append((tuple(range(i - di, i)), tuple(range(j - dj, j))))
>         i -= di
>         j -= dj
>     path.reverse()
>     return path
> 
> 
> def strict_prf1(
>     preds: list[tuple[tuple[int, ...], tuple[int, ...]]],
>     golds: list[tuple[tuple[int, ...], tuple[int, ...]]],
> ) -> tuple[float, float, float]:
>     """Micro-averaged Strict Precision, Recall, and F1 (exact source & target index tuple match)."""
>     pred_set = {p for p in preds if p[0] and p[1]}
>     gold_set = {g for g in golds if g[0] and g[1]}
>     tp = len(pred_set & gold_set)
>     p = tp / len(pred_set) if pred_set else 0.0
>     r = tp / len(gold_set) if gold_set else 0.0
>     f1 = (2 * p * r / (p + r)) if (p + r) > 0 else 0.0
>     return p, r, f1
> 
> 
> def extract_ladder_and_verify(
>     llm_json_items: list[dict[str, str]],
>     total_src: int,
>     total_tgt: int,
> ) -> dict[str, object]:
>     """AlignAR Step 3 (Ladder Building) + Tier-3 Post-Verification (omissions, duplicates, inversions)."""
>     tag_re = re.compile(r"§(\d+)§")
>     ladder = []
>     seen_src: list[int] = []
>     seen_tgt: list[int] = []
>     for item in llm_json_items:
>         s_ids = tuple(int(x) for x in tag_re.findall(item["Source"]))
>         t_ids = tuple(int(x) for x in tag_re.findall(item["Target"]))
>         ladder.append((s_ids, t_ids))
>         seen_src.extend(s_ids)
>         seen_tgt.extend(t_ids)
> 
>     missing_src = sorted(set(range(total_src)) - set(seen_src))
>     missing_tgt = sorted(set(range(total_tgt)) - set(seen_tgt))
>     dup_src = sorted({x for x in seen_src if seen_src.count(x) > 1})
>     inversions = sum(1 for a, b in zip(seen_src, seen_src[1:]) if b < a)
>     omission_rate = len(missing_src) / total_src if total_src else 0.0
>     return {
>         "ladder": ladder,
>         "missing_src": missing_src,
>         "missing_tgt": missing_tgt,
>         "dup_src": dup_src,
>         "inversions": inversions,
>         "omission_rate": omission_rate,
>     }
> 
> 
> # Toy Classical Chinese (char lengths) -> Vietnamese (char lengths, ~4.2x expansion + gloss):
> # 0: 1-1 intro, 1..4: 4-1 merged classical passage, 5: 1-0 untranslated note, 6: 1-1 closing
> src_lens = [8, 6, 9, 6, 9, 10, 7]
> tgt_lens = [34, 140, 30]  # 30 Han chars -> 140 Vietnamese chars (4-1 merge + brief gloss)
> gold_alignment = [((0,), (0,)), ((1, 2, 3, 4), (1,)), ((5,), ()), ((6,), (2,))]
> 
> gc_pred = dp_align(src_lens, tgt_lens, patterns=((1, 1), (1, 2), (2, 1), (2, 2), (1, 0), (0, 1)))
> anchor_pred = dp_align(src_lens, tgt_lens, anchors={(0, 0), (1, 1), (6, 2)})
> 
> gc_p, gc_r, gc_f1 = strict_prf1(gc_pred, gold_alignment)
> an_p, an_r, an_f1 = strict_prf1(anchor_pred, gold_alignment)
> print(f"Length-only DP (1-1..2-2): pred={gc_pred} P={gc_p:.3f} R={gc_r:.3f} F1={gc_f1:.3f}")
> print(f"Anchor + 4-1 DP:           pred={anchor_pred} P={an_p:.3f} R={an_r:.3f} F1={an_f1:.3f}")
> 
> sim_json = [
>     {"Source": "§0§ Reign year entry...", "Target": "§0§ Nien hieu..."},
>     {"Source": "§1§ ... §2§ ... §3§ ... §4§ ...", "Target": "§1§ Tam nay lam Phat..."},
>     {"Source": "§6§ Final clause...", "Target": "§2§ Cau ket..."},
> ]
> report = extract_ladder_and_verify(sim_json, total_src=7, total_tgt=3)
> llm_p, llm_r, llm_f1 = strict_prf1(report["ladder"], gold_alignment)  # type: ignore[arg-type]
> print(f"AlignAR Ladder: {report['ladder']}")
> print(f"Verification: missing_src={report['missing_src']} dup_src={report['dup_src']} inversions={report['inversions']} omission_rate={report['omission_rate']:.3f}")
> print(f"AlignAR Strict: P={llm_p:.3f} R={llm_r:.3f} F1={llm_f1:.3f}")
> # Length-only DP (1-1..2-2): pred=[((0,), (0,)), ((), (1,)), ((1,), ()), ((2,), ()), ((3,), ()), ((4,), ()), ((5,), ()), ((6,), (2,))] P=1.000 R=0.667 F1=0.800
> # Anchor + 4-1 DP:           pred=[((0,), (0,)), ((1, 2, 3, 4), (1,)), ((5,), ()), ((6,), (2,))] P=1.000 R=1.000 F1=1.000
> # AlignAR Ladder: [((0,), (0,)), ((1, 2, 3, 4), (1,)), ((6,), (2,))]
> # Verification: missing_src=[5] dup_src=[] inversions=0 omission_rate=0.143
> # AlignAR Strict: P=1.000 R=1.000 F1=1.000
> ```

## Common misconceptions and important distinctions

- **High $F_1$ on Easy bitexts does not generalize to Classical Chinese:** Because `75%–87%` of modern/legal bitexts are `1–1` pairs, almost every method scores above `0.94` $F_1$ (**Ceiling Effect**). On Hard classical corpora (`28%–45%` `1–1`), BleuAlign drops to `0.477` and BertAlign drops to `0.726` **(S4, S10)**.
- **AlignAR does NOT keep the LLM-generated sentence text:** Although Step 2 forces the LLM to reproduce full source and target text inside JSON, Step 3 **discards all generated text** and extracts only `§k§` indices to slice the original corpus. The text reproduction exists strictly to boost the LLM's internal grounding (Section 4.1) **(S9)**.
- **`VecAlign` vs. `BertAlign` on Hard classical corpora:** Even though BertAlign uses `LaBSE` + `FAISS` + two-pass DP and edges out VecAlign on Easy corpora (`0.984` vs. `0.974`), VecAlign outperforms BertAlign on Hard corpora (`0.761` vs. `0.726`) because BertAlign's default `max_align` window restricts large `n–m` merges **(S7–S8, S10)**.
- **Closed monotonic coverage vs. `1–0` omissions:** Enforcing `100%` closed coverage (like the Midterm heuristic) avoids leaving sentences behind, yet risks polluting aligned MT pairs when the translation genuinely skips or summarizes a clause. Allowing `1–0` omissions (like AlignAR) protects precision, provided Tier-3 verification audits unintended drops **(S11–S13)**.

## Summary

- Sentence alignment partitions raw bilingual books $X$ and $Y$ into monotonic `1–1`, `1–n`, `n–1`, `n–m`, `1–0`, and `0–1` beads, acting as the training-data backbone for Classical Chinese MT (`SN06–09`), Sino-Nom transliteration (`SN10–12`), and word alignment **(S2)**.
- Classical Chinese–Vietnamese historical bitexts break statistical and embedding aligners via `4.2 : 1` clause merging, parenthetical commentary, Classical-vs-Modern Chinese representation gaps, Domino Shift, and chronicle-scale length **(S3–S4)**.
- AlignAR (2026) shifts the paradigm from embedding + DP (`VecAlign` `0.761`, `BertAlign` `0.726`) to zero-shot LLM `Translation Mapping` (`Gemini` `0.855` Strict $F_1$ on Hard) by indexing sentences with `§k§`, requiring text + index JSON output, and building exact ladders from indices alone **(S9–S10)**.
- To scale AlignAR to *Đại Việt Sử Ký Toàn Thư*, Chinese–Vietnamese Alignment proposes a 3-tier pipeline: **Tier 1 Chronological Chunking** (`80–150` sentences per reign/year), **Tier 2 `Short-Anchor` AlignAR** (`4–8` leading characters + `§k§`, cutting output tokens by `60–70%`), and **Tier 3 Post-Verification & `Self-Reflection`** with Sino-Vietnamese cognate anchors **(S12–S13)**.

## Review and potential oral questions

1. Why does *Đại Việt Sử Ký Toàn Thư* break traditional length-based DP (`Gale–Church`) even when average length ratios are tuned?
2. Explain the **Ceiling Effect** on Easy corpora (`F1 > 0.94`) versus Hard corpora (`28%–45%` `1–1`). Why is evaluating only on Easy datasets risky before training an MT model?
3. What causes **Domino Shift**, and how do BleuAlign, BertAlign, and Tier-1 Chronological Chunking each mitigate it differently?
4. Why do `LASER`/`LaBSE`-based aligners (`VecAlign`, `BertAlign`) suffer on Classical Chinese–Vietnamese despite being `$0`-cost offline SOTA on modern pairs?
5. Why did `VecAlign` (`0.761`) beat `BertAlign` (`0.726`) on AlignAR's Hard set even though `BertAlign` beat `VecAlign` on the Easy set (`0.984` vs. `0.974`)?
6. Explain AlignAR's **Section 4.1 finding**: why does forcing the LLM to copy sentence text alongside `§k§` indices improve alignment accuracy, and why does Step 3 throw that generated text away?
7. Compare `Reproduce-text` (AlignAR), `Index-only` (`h_start` in Midterm), and the proposed **`Short-Anchor`** (`4–8` leading characters + `§k§`). What hypothesis does the ablation study test?
8. Compare the Midterm policy (`100%` closed monotonic coverage) against AlignAR's policy (allowing `1–0` omissions). How does this trade off Precision, Recall, and downstream MT data quality?
9. Why is **Micro-Averaged Strict P/R/F1** (Sennrich & Volk, 2010) preferred over partial/soft alignment credit in Chinese–Vietnamese Alignment, and what blind spots do the three operational metrics (`Omission Rate`, `Token Cost`, `Latency`) cover?
10. How does **Tier 3 (Post-Verification & `Self-Reflection`)** combine deterministic checks with LLM re-evaluation and Sino-Vietnamese (*Hán–Việt*) cognates to raise Hard Recall above `0.831`?

> [!question]- Short answers
> 1. **Why length-based DP breaks:** Classical Chinese (*Văn ngôn*) uses terse `4–8`-character clauses separated by `'。'`, whereas Vietnamese translators routinely merge `4–10` clauses into a single sentence (`4.2 : 1` empirical ratio) and insert parenthetical explanations of allusions, reign titles, and modern place names **(S3–S4)**. Standard Gale–Church only searches `1–1`, `1–2`, `2–1`, `2–2` transitions and assumes normally distributed length ratios **(S6)**, so `4–1` merges and commentary inflation systematically violate both its pattern set and its length prior; parallel prose (*biền ngẫu*) with equal-length clauses further confuses it.
> 2. **Ceiling Effect vs. Hard evaluation:** On modern/legal bitexts, `75%–87%` of alignments are `1–1` with consistent terminology, allowing nearly all methods (`BleuAlign` `0.942` to `AlignAR` `0.993`) to exceed `0.94` $F_1$ **(S4, S10)**. This compresses differences and hides structural weaknesses. On Hard classical/literary texts (`28%–45%` `1–1`), methods separate dramatically (`0.477` vs. `0.726` vs. `0.855`), revealing which aligner can actually produce clean `n–1`/`n–m` training pairs for downstream MT (`SN06–09`) **(S2, S4, S10)**.
> 3. **Mitigating Domino Shift:** A single early boundary error or unmodeled `1–0`/`0–1` segment shifts all subsequent pairings off-diagonal **(S3)**. *BleuAlign* injects high-BLEU MT translation anchors to reset alignment between gaps **(S6)**; *BertAlign* restricts the search to a `FAISS` Top-$K$ `LaBSE` `1–1` anchor corridor **(S8)**; *Tier-1 Chronological Chunking* partitions *Đại Việt Sử Ký Toàn Thư* at hard historiographical boundaries (*Quyển*, dynasty, reign title, year) into `80–150`-sentence blocks so any local error cannot propagate across chapters **(S12)**.
> 4. **Limitations of multilingual embeddings on Classical Chinese:** First, `LASER` and `LaBSE` are pretrained predominantly on Modern Chinese (*Bạch thoại*) rather than Classical Chinese (*Văn ngôn*), weakening zero-shot representations **(S3, S7)**. Second, when merging `n–1` clauses (`n` large), mean-pooling or summing embeddings dilutes the specific semantics of individual clauses **(S7)**. Third, dense vectors cannot perform multi-hop contextual reasoning over historical allusions or free translations **(S7–S8)**.
> 5. **VecAlign vs. BertAlign on Hard sets:** BertAlign's second-pass DP imposes a relatively small default `max_align` window around its `1–1` `LaBSE` corridor **(S8)**, preventing it from forming larger `n–1` or `n–m` merges common in Hard texts. VecAlign's multi-level recursive `FastDTW` over normalized neighborhood similarities handles more flexible merges in $O(N+M)$ time, achieving `0.761` vs. `0.726` **(S7, S10)**.
> 6. **AlignAR Section 4.1 insight:** Generating bare index integers gives the LLM no token-level anchor to verify lexical correspondence while decoding. Requiring the model to copy both source and target sentences alongside `§k§` markers forces token-by-token grounding (implicit Chain-of-Thought alignment), raising accuracy **(S9)**. However, LLMs can introduce subtle typos, variant Han characters, or paraphrasing when copying; discarding the reproduced text in Step 3 (`Ladder Building`) and slicing the untouched original sentences via `§k§` eliminates all text corruption **(S9)**.
> 7. **Reproduce-text vs. Index-only vs. Short-Anchor:** `Reproduce-text` maximizes grounding accuracy at `4–6×` output token cost **(S11)**; `Index-only` (`h_start`) minimizes tokens but degrades alignment quality (Section 4.1) **(S9, S11)**; **`Short-Anchor`** outputs only the first `4–8` characters of each sentence plus `§k§`, testing the ablation hypothesis that a brief lexical prefix supplies sufficient autoregressive grounding while saving `60–70%` of output tokens **(S12–S13)**.
> 8. **Closed coverage vs. `1–0` omissions:** Closed monotonic coverage forces every source clause into some target sentence, boosting coverage/recall on well-behaved translations but forcing false merges whenever the translator skipped an aside or editorial note—polluting MT training pairs. Allowing `1–0` omissions protects Strict Precision, at the risk of LLM laziness/under-recall (`Omission Rate`). Tier-3 verification resolves this by auditing omitted indices and recovering true matches via `Self-Reflection` **(S11–S13)**.
> 9. **Strict P/R/F1 and operational metrics:** Downstream MT (`SN06–09`) and transliteration (`SN10–12`) require clean boundaries; a partial overlap missing one clause in a `4–1` bead produces a truncated, noisy training pair **(S2, S13)**. Strict Micro-Averaged P/R/F1 awards `TP` only for `100%` exact `(source_indices, target_indices)` matches **(S13)**. Operational metrics capture practical feasibility: `Omission Rate` isolates dropped sentences, `Token Cost` per `100` sentences measures economic viability vs. `$0` offline embeddings, and `Latency` compares local open models (`Qwen`) against cloud APIs (`Gemini Flash`) **(S8, S13)**.
> 10. **Tier-3 Post-Verification & `Self-Reflection`:** First, deterministic rules scan the Step 3 ladder for missing indices (`omission`), duplicate assignments, or non-monotonic order inversions **(S12)**. Only flagged spans are re-queried through a `Reviewer Agent / Self-Reflection` prompt **(S12, S15)** enriched with Sino-Vietnamese (*Hán–Việt*) cognate and reign-title matches **(S11–S12)**, correcting missed recall (pushing beyond `0.831`) without paying `Self-Reflection` token overhead on clean passages.

## References

1. Huang, B., & Asiri, A. (2026). *AlignAR: Generative Sentence Alignment for Arabic–English Parallel Corpora of Legal and Literary Texts*. OSACT7 (ELRA), pp. 59–65 **(S15)**.
2. Liu, L., & Zhu, M. (2023). *Bertalign: Improved word embedding-based sentence alignment for Chinese–English parallel corpora of literary texts*. Digital Scholarship in the Humanities, 38(2), 621–634 **(S15)**.
3. Thompson, B., & Koehn, P. (2019). *Vecalign: Improved sentence alignment in linear time and space*. EMNLP-IJCNLP 2019, pp. 1342–1348 **(S15)**.
4. Sennrich, R., & Volk, M. (2010). *MT-based sentence alignment for OCR-generated parallel texts (BleuAlign)*. AMTA 2010 **(S15)**.
5. Steingrímsson, S., Loftsson, H., & Way, A. (2023). *SentAlign: Accurate and Scalable Sentence Alignment*. EMNLP 2023 System Demonstrations **(S15)**.
6. Gale, W. A., & Church, K. W. (1993). *A program for aligning sentences in bilingual corpora*. Computational Linguistics, 19(1), 75–102 **(S15)**.
7. Bo, X., et al. (2024). *Reflective multi-agent collaboration based on large language models*. NeurIPS 2024 **(S15)**.
8. Seminar presentation slides: `Chinese-Vietnamese Sentence Alignment (Seminar - Final) (local teaching source)` (slides 1–15, private course material, not published).

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
