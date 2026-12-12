---
title: Seminar Table-Based QA — Table-Based Question Answering in the Context of LLMs
note_id: natural-language-processing-research-seminars-table-based-qa-llms
lang: en
type: article
order: 201
sources:
  - Research on Table-Based Question Answering in the Context of Large Language Models (local teaching source) (slides 1–20)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - nlp
  - table-qa
  - llm
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar presentation `Research on Table-Based Question Answering in the Context of Large Language Models (local teaching source)` (20 slides), grounded in the ACL 2026 survey by Zhou et al. (2026) and five representative system papers. A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs faithfully document the seminar slides with inline slide citations. Blocks or sections titled **Supplementary** add textbook/paper context, mathematical formulations, and runnable verification code not explicitly shown on the slides.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

This seminar synthesizes the landscape of **Table Question Answering (Table QA / TQA)** in the era of Large Language Models (LLMs), following the taxonomy of Zhou et al. (2026) **(S1)**, and translates five major modeling paradigms into an integrated financial-report QA pipeline evaluated on **TAT-QA** **(S15–S19)**. In NLP, tables pose distinct structural, numerical, and grounding challenges compared to unstructured prose because meaning depends on two-dimensional row/column alignment, multi-level headers, unit metadata, and exact arithmetic.

**Learning objectives.** After studying this note, you should be able to:

- Define Table QA formally and classify any TQA benchmark along the seven task dimensions (representation, structure, table count, question complexity, answer format, modality, and domain) **(S3–S8)**.
- Explain the five core LLM modeling challenges for tables and how **Table-LLaVA**, **ReAcTable**, **TableRAG**, **TAT-LLM**, and **MACT** address each one **(S9–S14)**.
- Trace how a unified hybrid financial QA pipeline routes inputs across header parsing, large-table retrieval, heterogeneous evidence alignment, external definition lookup, and iterative tool execution **(S15–S17)**.
- Design evaluation protocols for answer-plus-scale exact match, unit-perturbation robustness, explanation faithfulness, and error-driven iteration **(S18–S19)**.

## 1. Motivation and Task Definition

To illustrate why structured alignment matters, the presentation opens with an illustrative university admissions table across eight majors (`Biology`, `Chemistry`, `Computer science`, `Economics`, `Mathematics`, `Physics`, `Statistics`, `Engineering`) and three years (`2022`, `2023`, `2024`), where each year is subdivided into `Places` and `Enrolled` **(S2)**. Answering *"Which major enrolled the most students in 2024?"* requires locating the `2024 -> Enrolled` column (not `Places` and not an earlier year), scanning all eight rows, finding the maximum (`216`), and returning the row label `Computer science` **(S2)**.

Formally, **Table Question Answering (TQA)** is defined as follows **(S3)**:

> Given a natural-language question $q$ and one or more tables $\mathcal{T}$ (optionally accompanied by auxiliary context such as passages), a TQA system returns an answer $a$ supported by the data **(S3)**.

In the excerpted workflow diagram, the system receives the filtered table slice (`Computer science: 216`, `Engineering: 209`) together with the question *"Which major enrolled the most students in 2024?"*, processes both inside the `TQA system`, and outputs `Computer science` **(S3)**.

> [!note] Supplementary — Why tables challenge standard autoregressive LLMs
> Standard LLMs are pretrained predominantly on one-dimensional token sequences. When a 2D grid is flattened into text, row/column boundaries can blur over long distances, merged or hierarchical headers require tracking parent–child paths, and autoregressive next-token prediction is unreliable for multi-step arithmetic (such as summing 50 rows or computing exact percentage ratios) without external code execution.

## 2. Task Setups and Dimensions

Following Figure 2 of Zhou et al. (2026), a Table QA task setup is characterized along five axes—with **Table** itself decomposed into three structural properties—yielding seven concrete design dimensions **(S4)**:

1. **Table — Representation**: Text or image **(S4)**.
2. **Table — Structure**: Flat or hierarchical **(S4)**.
3. **Table — Number**: Single or multiple **(S4)**.
4. **Question Complexity**: Retrieval or reasoning **(S4)**.
5. **Answer Format**: Short span or free form **(S4)**.
6. **Modality**: Table only, table + text, or table + other sources **(S4)**.
7. **Domain**: Closed or open **(S4)**.

### 2.1 Table Representation, Structure, and Number

- **Representation (Text or image)** **(S5)**: The exact same row can appear as a structured text serialization (e.g., `Gaming | 11,386 | 10,353`) or as rasterized pixels in a document image/screenshot. The seminar's target project focuses on **text tables extracted from financial reports** **(S5)**.
- **Structure (Flat or hierarchical)** **(S5)**: Flat tables have a single header row and uniform columns, whereas hierarchical tables (illustrated by **HiTab**, Cheng et al., 2022) nest sub-headers under parent headers—for example, `All full-time graduate students` (`Total`, `Percent`), `Master's` (`All`, `Percent`), and `Doctoral` (`All`, `Percent`), alongside indented row hierarchies such as `All full-time` $\rightarrow$ `Self-support`. Because `Percent` appears three times, **the parent header tells the system which `Percent` column to read** **(S5)**.
- **Number of tables (Single or multiple)** **(S5)**: Single-table QA operates over one table, whereas multi-table QA (illustrated by **MultiHiertt**, Zhao et al., 2022) requires joining or aggregating across two or more tables—for instance, linking a `Funded / % Change` table with a `Sales / Expenses` table via shared `Segment` names (`Innovation Systems`, `Aerospace Systems`) **(S5)**.

### 2.2 Question Complexity and Answer Format

Using an adapted `Gaming revenue ($M)` table (`2018: 10,353`, `2019: 11,386` from Zhu et al., 2021), Slide 6 contrasts question complexity and answer format **(S6)**:

- **Question complexity** **(S6)**:
  - *Retrieval*: *"Revenue in 2019?"* requires reading a single target cell (`$11,386M`).
  - *Reasoning*: *"Growth from 2018?"* requires comparing multiple cells and applying an arithmetic operation:
    $$\text{Growth rate} = \frac{11{,}386 - 10{,}353}{10{,}353} \times 100\% \approx 9.98\%$$
- **Answer format** **(S6)**:
  - *Short span / short numerical answer*: `9.98%` (concise, easily scored by exact match).
  - *Free-form answer*: *"Gaming revenue rose by $1,033 million, or about 9.98%, from 2018 to 2019."* (narrative explanation requiring natural-language fluency and accurate numbers).

### 2.3 Evidence Modality and Domain Setting

- **Modality — Where does the evidence come from?** **(S7)**:
  - *Table only*: All facts reside inside the table (e.g., reading `2019 total = $125,843M` to answer *"Total revenue"*).
  - *Table and text*: Evidence is split across a table and accompanying narrative passages (e.g., the table supplies total revenue `$125,843M` while the text states *"The report gives commercial cloud revenue as $38.1 billion in 2019"*, both needed to compute *"Cloud share of total revenue"*).
  - *Table and other sources*: Auxiliary figures/charts, images, or external knowledge bases (KB) supply missing facts **(S7)**.
- **Domain — Is the relevant table already available?** **(S8)**:
  - *Closed domain*: The user directly supplies the target table(s) alongside the question.
  - *Open domain*: A large data pool of tables or reports must first be searched to retrieve the relevant report before cell-level QA can begin.
  - As emphasized on Slide 8: **finding the right table is a separate task from finding a cell** **(S8)**.

## 3. Modeling Challenges and Representative Methods

Adapting Figure 3 of Zhou et al. (2026), the seminar organizes LLM-based Table QA research around **five modeling challenges**, pairing each challenge with a design dimension and one representative method **(S9)**:

| Section | Modeling Challenge | Core Contrast / Setting | Representative Method |
| --- | --- | --- | --- |
| 3.1 | Table Understanding | Visual or textual input | **Table-LLaVA** (Zheng et al., 2024) |
| 3.2 | Complex Query | Tuning-based or tuning-free | **ReAcTable** (Zhang et al., 2024) |
| 3.3 | Large Inputs | One large table or multiple tables | **TableRAG** (Chen et al., 2024) |
| 3.4 | Data Heterogeneity | Combine supplied evidence | **TAT-LLM** (Zhu et al., 2024) |
| 3.5 | Knowledge Integration | Supply missing knowledge | **MACT** (Zhou et al., 2025) |

### 3.1 Table Understanding — Table-LLaVA

When tables are provided as images rather than clean text (e.g., scanned reports or plots), an OCR-free multimodal LLM must perceive visual layout directly **(S10)**. Using a stem-and-leaf plot (`Children's weights (lbs)`) from **TABMWP** (Zheng et al., 2024, §4.1 and Fig. 10), Slide 10 traces how **Table-LLaVA** answers *"How many children weighed exactly 31 pounds?"* **(S10)**:

1. **Table image**: The model inspects the visual grid, focusing on the row with `Stem = 3` and `Leaf = 1 1 2 3 9` **(S10)**.
2. **Vision encoder**: Encodes image patches/regions into visual feature representations **(S10)**.
3. **MLP projector**: Projects visual features into the language model's token embedding space **(S10)**.
4. **Vicuna (LLM backbone)**: Combines the projected visual embeddings with the `Question text` and generates the answer `2 children`, recognizing that **each leaf `1` in the `stem = 3` row represents a distinct child** ($30 + 1 = 31$ lbs) **(S10)**.

### 3.2 Complex Query — ReAcTable

Complex multi-step queries require filtering, string parsing, and aggregation that single-pass prompting frequently gets wrong **(S11)**. **ReAcTable** (Zhang et al., 2024, Fig. 1) adopts a tuning-free **ReAct** (Reason + Act) iterative tool-use loop to answer *"Which country had the most cyclists finish in the top ten?"* in three intermediate table-transformation stages **(S11)**:

1. **Filter the rankings**: Generate and execute an SQL query keeping only `Rank` 1–10 (yielding rows such as `Alejandro (ESP) | 1`, `Alexandr (RUS) | 2`, ...) **(S11)**.
2. **Extract country codes**: Generate and execute Python code to parse the parenthesized code (`ESP`, `RUS`, `ITA`, ...) into its own `Country` column **(S11)**.
3. **Count by country**: Aggregate (`COUNT(*)`) by `Country`, producing `ITA | 3` and concluding *"Italy leads with 3 riders"* **(S11)**.

Crucially, **after each tool call, the model reads the newly produced intermediate table and chooses the next operation** **(S11)**. Consequently, **an early filter determines which rows the later steps can count**—making early-step accuracy decisive **(S11)**.

### 3.3 Large Inputs — TableRAG

Real-world spreadsheets and enterprise tables can contain millions of tokens, far exceeding LLM context windows and inflating cost/noise **(S12)**. **TableRAG** (Chen et al., 2024, Figs. 2 and 8) solves this via **schema-and-cell retrieval paired with a Program-Aided LM**, illustrated on *"What is the average price of a wallet?"* **(S12)**:

1. **Tabular Query Expansion**: From the input `Question`, two LM branches generate multiple `Schema Queries` (targeting column names) and `Cell Queries` (targeting cell values) **(S12)**.
2. **Schema & Cell Retrieval**: Queries search a `Schema DB` and a `Cell DB` (storing `(column, cell)` pairs indexed from the full `Table`), returning compact **Relevant Schema & Cells** clues—for example, `price is text` (indicating currency/string formatting) and `Wallet occurs in description` **(S12)**.
3. **Program-Aided LM**: Instead of feeding the entire table into the prompt, the LM inspects only the retrieved schema/cell clues, writes a `Program` (e.g., filtering `description` for `"Wallet"` and parsing `price` strings into floats), executes it directly over the full `Table`, and outputs the exact full-table mean: `$442.79 per wallet` **(S12)**.

### 3.4 Data Heterogeneity — TAT-LLM

When evidence spans both structured tables and unstructured prose, the system must extract cross-modal facts and reconcile formatting differences **(S13)**. **TAT-LLM** (Zhu et al., 2024, Fig. 2 and Algorithm 1) decomposes the model into a three-stage specialized pipeline—**Extractor $\rightarrow$ Reasoner $\rightarrow$ Executor**—illustrated on a TAT-QA financial example (*"What share of 2019 revenue came from commercial cloud services?"*) **(S13)**:

1. **Extractor**: Reads `Question` and `Context` (table + passage) and identifies **Supporting Evidence**: `Total, table ($M) = 125,843` and `Cloud, passage ($B) = 38.1` **(S13)**.
2. **Reasoner**: Recognizes the scale mismatch—**the passage gives billions (`$B`) while the table gives millions (`$M`)**—and generates a unit-consistent **Logic or Equation** in `$ millions`: `38,100 ÷ 125,843 × 100` **(S13)**.
3. **Executor**: Evaluates the expression deterministically to produce the final answer `30.28%` **(S13)**.

### 3.5 Knowledge Integration — MACT

Tables often use domain abbreviations or technical jargon whose definitions are absent from both the table and the question **(S14)**. **MACT** (Zhou et al., 2025, Fig. 1 and Table 2) integrates multi-agent collaboration with **external lookup** and **agent memory** for online planning **(S14)**:

- Given the question *"How many times did the shooting team recover its own missed shot?"* and a basketball box score (`Game | OREB | DREB` with rows `1 | 8 | 25` and `2 | 12 | 30`), the **Planning agent** triggers an **External lookup (Search)** for the domain concept **(S14)**.
- The lookup returns the definition of **Offensive rebound**: *"The shooting team gets the ball back after a miss."* **(S14)**
- The agent stores the mapping `Use OREB` in **Agent memory** and loops back to plan the next table action—summing the highlighted `OREB` cells: $8 + 12 = 20$ recoveries **(S14)**.

## 4. Proposed Financial Table QA Project

### 4.1 Project Scope and TAT-QA Dataset

The group's proposed project targets **numerical questions over English financial reports**, where each instance provides a financial table, accompanying report passages, and a natural-language question **(S15)**. Using the canonical **TAT-QA** example (Zhu et al., 2021, Fig. 1):

- **Financial table**: `2019 revenue (USD millions)` $\rightarrow$ `Total revenue = 125,843` **(S15)**.
- **Report passage**: *"Commercial cloud revenue was $38.1 billion in 2019."* **(S15)**
- **Computation and answer**: $38{,}100\text{ million} \div 125{,}843\text{ million} \times 100 = 30.28\%$ **(S15)**.

The benchmark dataset **TAT-QA** (Zhu et al., 2021, Table 1 and Fig. 1) comprises **16,552 questions** across **2,757 table-and-text contexts**, partitioned at the context level so that **all questions about a given context belong to the same published split** (preventing context leakage) **(S16)**:

| Published Split | Contexts | Questions |
| --- | ---: | ---: |
| Train | 2,201 | 13,215 |
| Dev | 278 | 1,668 |
| Test | 278 | 1,669 |
| **Total** | **2,757** | **16,552** |

As the excerpted financial report passage illustrates (*"$38.1 billion, $26.6 billion and $16.2 billion in fiscal years 2019, 2018, and 2017, respectively"*), **tables and passages frequently report amounts in different units**, making cross-source unit alignment central to the task **(S16)**.

### 4.2 Integrated Pipeline Architecture

Slide 17 integrates all five methods into a unified **Financial Table QA with Evidence and Tool Use** architecture with a main path for text tables and conditional routes for edge cases **(S17)**:

```mermaid
flowchart LR
    In["Input: Question + Context (Table T, Passage P)"] --> S31["3.1 Table Understanding: Read headers (row, col, unit) / Table-LLaVA if image"]
    S31 -- "Main path" --> S34["3.4 Data Heterogeneity (TAT-LLM): Match cells & passages by year/meaning"]
    S31 -. "If report is long" .-> S33["3.3 Large Inputs (TableRAG): Find relevant columns & cells"]
    S33 -.-> S34
    S34 -. "If a term is missing" .-> S35["3.5 Knowledge Integration (MACT): Look up definition"]
    S35 -.-> S34
    S34 --> S32["3.2 Complex Query (ReAcTable): Plan -> Execute -> Tool result"]
    S32 --> Out["Output: Answer + Scale (30.28%) + Supporting sources (T, P)"]
```

Walking through the running example on Slide 17 **(S17)**:

1. **3.1 Table Understanding**: Parses headers (`row: Total`, `column: 2019`, `unit: $ millions`) on the main path for text tables; routes to **Table-LLaVA** only when the table is an image **(S17)**.
2. **3.3 Large Inputs (Conditional)**: If the report is long, **TableRAG** retrieves only the relevant columns and cells before passing them downstream **(S17)**.
3. **3.4 Data Heterogeneity (TAT-LLM)**: Matches table cells (`T $125,843M`) and report passages (`P $38.1B`) by year (`2019`) and semantic meaning; if a domain term is undefined, it conditionally invokes **3.5 Knowledge Integration (MACT)** to look up the definition **(S17)**.
4. **3.2 Complex Query (ReAcTable)**: Runs a `Plan` $\rightarrow$ `Execute` $\rightarrow$ `Tool result` loop, converting `38.1B = 38,100M` and computing `38,100 ÷ 125,843 × 100` **(S17)**.
5. **Output**: Emits **Answer + scale** (`30.28%`) alongside explicit **Supporting sources** (`T` table cell and `P` passage) **(S17)**.

### 4.3 Evaluation, Robustness, and Error-Driven Future Work

The evaluation plan defines three complementary checks grounded in Zhou et al. (2026, §§4.1–4.3) and the official TAT-QA evaluation code **(S18)**:

1. **Answer accuracy**: Compare the multi-stage pipeline against a direct answer from the same base LLM on identical inputs, scoring **both answer value and scale** via **TAT-QA exact match** **(S18)**.
2. **Robustness**: Apply scale-preserving text rewrites—such as rewriting `$38.1 billion` as `$38,100 million`—and measure how often a previously correct answer remains correct **(S18)**.
3. **Explanation quality**: Audit faithfulness by checking whether cited table cells and passages actually support the generated expression and whether executing the expression reproduces the predicted answer **(S18)**.

Whenever the pipeline and ground truth (or direct baseline) disagree, annotators **label the first error** along a four-stage causal chain: **evidence $\rightarrow$ units $\rightarrow$ expression $\rightarrow$ execution** **(S18)**.

Slide 19 translates observed development-set error patterns into concrete next experiments (Zhou et al., 2026, §5) **(S19)**:

| Observed Error Pattern | Next Experiment |
| --- | --- |
| Evidence comes from the wrong year | Retrieve by **both row and column headers** |
| Amounts differ by a factor of $1{,}000$ | **Normalize units** before expression generation |
| Report headers or number formats change | Test **bilingual headers on Vietnamese reports** |

Methodologically, **development-set errors guide the choice of modeling change, which is then evaluated on held-out test questions** **(S19)**.

## 5. Supplementary — Verification and Simulation in Python

> [!note] Supplementary — Why simulate the pipeline in pure Python?
> The slides highlight three failure-prone mechanisms: (1) $1000\times$ scale mismatches between `$B` passages and `$M` tables, (2) multi-step SQL/Python filtering and aggregation in ReAcTable, and (3) dataset-split and exact-match evaluation invariants. The self-contained script below verifies every numerical example in the deck (`S2`, `S11`, `S13/S15/S17`, `S16`, `S18`) and demonstrates why explicit unit normalization guarantees invariance under the Slide 18 robustness rewrite.

```python
import re
from collections import Counter

# 1. Slide 2: Hierarchical 2-level admissions table lookup (2024 -> Enrolled)
admissions = [
    ("Biology", 135, 128),
    ("Chemistry", 120, 114),
    ("Computer science", 220, 216),
    ("Economics", 200, 197),
    ("Mathematics", 160, 151),
    ("Physics", 115, 108),
    ("Statistics", 170, 164),
    ("Engineering", 215, 209),
]
top_major, _, top_enrolled = max(admissions, key=lambda row: row[2])
print(f"S2 top 2024 enrolled: {top_major} ({top_enrolled})")

# 2. Slide 11: ReAcTable staged execution (filter Rank <= 10 -> extract code -> count)
rankings = [
    ("Alejandro (ESP)", 1), ("Alexandr (RUS)", 2), ("Rider3 (ITA)", 3),
    ("Rider4 (ITA)", 4), ("Rider5 (ITA)", 5), ("Rider6 (FRA)", 6),
    ("Rider7 (ESP)", 7), ("Rider8 (BEL)", 8), ("Rider9 (GBR)", 9),
    ("Rider10 (COL)", 10), ("Rider11 (ITA)", 11), ("Rider12 (ITA)", 12),
]
top_ten = [name for name, rank in rankings if rank <= 10]
countries = [re.search(r"\(([A-Z]{3})\)", name).group(1) for name in top_ten]
top_country, top_count = Counter(countries).most_common(1)[0]
print(f"S11 top country in top-10: {top_country} ({top_count})")

# 3. Slides 13, 15, 17, 18: Unit normalization + robustness check
SCALE_TO_MILLIONS = {"million": 1.0, "millions": 1.0, "M": 1.0, "billion": 1000.0, "B": 1000.0}

def parse_amount_in_millions(text: str) -> float:
    m = re.search(r"\$?([\d,]+(?:\.\d+)?)\s*(billion|million|millions|B|M)\b", text)
    if not m:
        raise ValueError(f"Missing unit in: {text}")
    value = float(m.group(1).replace(",", ""))
    return value * SCALE_TO_MILLIONS[m.group(2)]

total_rev_M = 125843.0  # Table cell in $M
passage_orig = "Commercial cloud revenue was $38.1 billion in 2019."
passage_rewritten = "Commercial cloud revenue was $38,100 million in 2019."

naive_no_unit = round(38.1 / total_rev_M * 100, 4)
share_orig = round(parse_amount_in_millions(passage_orig) / total_rev_M * 100, 2)
share_rewritten = round(parse_amount_in_millions(passage_rewritten) / total_rev_M * 100, 2)
print(f"S19 naive (no unit norm): {naive_no_unit}% | S18 normalized: {share_orig}% == {share_rewritten}%")

# 4. Slide 16: Verify TAT-QA split totals
splits = {"train": (2201, 13215), "dev": (278, 1668), "test": (278, 1669)}
total_ctx = sum(c for c, _ in splits.values())
total_q = sum(q for _, q in splits.values())
print(f"S16 TAT-QA totals: contexts={total_ctx}, questions={total_q}")

# S2 top 2024 enrolled: Computer science (216)
# S11 top country in top-10: ITA (3)
# S19 naive (no unit norm): 0.0303% | S18 normalized: 30.28% == 30.28%
# S16 TAT-QA totals: contexts=2757, questions=16552
```

## Common misconceptions and important distinctions

- **Closed-domain cell lookup vs. open-domain table retrieval.** In closed-domain QA, the target table is given; in open-domain QA, finding the right table from a corpus is a separate retrieval problem that must succeed before reasoning starts **(S8)**.
- **Numeric value vs. `(value, scale)` in TAT-QA.** Scoring `30.28` without checking whether the scale is `percent` (or outputting `38.1` when the table is in millions) is penalized under TAT-QA exact match; value and scale are evaluated jointly **(S15, S18)**.
- **TableRAG does not run neural reasoning on millions of tokens.** It retrieves only compact schema and cell clues via query expansion, then executes a generated program over the full raw table outside the LLM context window **(S12)**.
- **Tuning-free ReAct pipelines suffer from cascading early errors.** In ReAcTable, if step 1 (`Rank <= 10`) filters the wrong column or threshold, subsequent Python/SQL steps will count over corrupted intermediate tables **(S11)**.
- **Context-level splitting in TAT-QA.** Questions sharing the same financial report context stay in the same split (`train`, `dev`, or `test`) to prevent the model from memorizing report numbers across splits **(S16)**.
- **Development error analysis vs. held-out evaluation.** Error patterns observed on `dev` motivate targeted architectural fixes (e.g., unit normalization), which must only be validated on held-out data **(S19)**.

## Summary

- Table QA maps `(question, table(s), optional context)` to a data-supported answer across seven task dimensions: representation, structure, table count, complexity, answer format, modality, and domain **(S3–S8)**.
- Five representative LLM approaches target distinct bottlenecks: **Table-LLaVA** (visual table perception), **ReAcTable** (multi-step SQL/Python execution), **TableRAG** (schema/cell retrieval for massive tables), **TAT-LLM** (Extractor–Reasoner–Executor over hybrid table+text), and **MACT** (external knowledge lookup with agent memory) **(S9–S14)**.
- Combining these into a TAT-QA financial pipeline pairs structured header parsing and cross-modal evidence alignment with deterministic tool execution, evaluated for answer+scale exact match, unit-rewrite robustness, and explanation faithfulness **(S15–S19)**.

## Review and potential oral questions

1. **Why do hierarchical headers (like `2024 -> Enrolled` on Slide 2 or HiTab on Slide 5) break naive table linearization?**
2. **Contrast retrieval vs. reasoning questions and short-span vs. free-form answers. Why does evaluation change across these settings?**
3. **In open-domain Table QA, why does Slide 8 emphasize that finding the right table is a separate task from finding a cell?**
4. **How does Table-LLaVA process a table image without relying on a separate OCR pipeline, and why was Vicuna unable to rely on plain text heuristics in the stem-and-leaf example?**
5. **In ReAcTable, what is the advantage of interleaving SQL and Python over generating a single monolithic SQL query, and what is the main failure risk?**
6. **How does TableRAG handle a million-token table without truncating rows or overflowing the LLM's context window?**
7. **Trace the Extractor $\rightarrow$ Reasoner $\rightarrow$ Executor decomposition in TAT-LLM. Why is separating these three roles helpful for numerical reliability?**
8. **When is MACT's external lookup needed in the proposed financial QA pipeline, and what role does agent memory play?**
9. **Explain the three checks in the evaluation plan (Slide 18) and the four-label first-error taxonomy (`evidence`, `units`, `expression`, `execution`). Why label only the *first* error?**
10. **If you deploy this financial QA pipeline on Vietnamese corporate financial reports (Slide 19), what new failure modes appear beyond English TAT-QA?**

> [!question]- Short answers
> 1. **Hierarchical headers:** In a flattened CSV or Markdown table, repeated leaf headers such as `Enrolled` (across 2022, 2023, 2024) or `Percent` (across Total, Master's, Doctoral) become ambiguous unless each column preserves its full root-to-leaf parent path **(S2, S5)**.
> 2. **Complexity and format:** Retrieval asks for a single cell lookup (`$11,386M`), whereas reasoning requires multi-cell comparison or arithmetic (`9.98%`). Short numerical/span answers admit deterministic exact-match and F1 scoring, whereas free-form narrative answers require semantic/factual verification of both prose and embedded numbers **(S6, S18)**.
> 3. **Open-domain separation:** In open domain, a table retriever must first locate the relevant report/table from a large pool (document/table-level relevance); only after selecting the candidate table can row/column/cell grounding and reasoning succeed. A failure in stage 1 guarantees failure in stage 2 even with a perfect reader **(S8)**.
> 4. **Table-LLaVA:** A vision encoder encodes spatial regions of the table image and an MLP projector maps those visual embeddings into Vicuna's token space **(S10)**. In the stem-and-leaf plot, spatial row alignment (`Stem = 3`) and visual repetition of leaves (`1 1`) encode two distinct children weighing 31 lbs—a visual convention that naive OCR flattening easily corrupts **(S10)**.
> 5. **ReAcTable SQL + Python:** SQL excels at declarative row filtering and `GROUP BY` aggregation, whereas Python handles regex/string extraction (`"Alejandro (ESP)"` $\rightarrow$ `ESP`) that standard SQL dialects express clumsily. Reading the intermediate table after each tool call lets the model adapt, but **early filtering errors propagate irreversibly** to downstream counting steps **(S11)**.
> 6. **TableRAG:** It uses Tabular Query Expansion to generate schema queries and cell queries against indexed `Schema DB` and `Cell DB (Col-Cell Pairs)`. The LM sees only the retrieved schema and representative cell clues (e.g., `price is text`) and writes a program that executes over the full raw table programmatically, achieving $O(1)$ prompt size with respect to row count **(S12)**.
> 7. **TAT-LLM decomposition:** Separating extraction (`Supporting Evidence`), symbolic formulation (`Logic or Equation` with aligned units), and deterministic computation (`Executor`) prevents the LLM from hallucinating arithmetic mid-sentence, isolates where errors occur, and ensures the final answer matches the cited evidence **(S13)**.
> 8. **MACT in financial QA:** When a financial question or table header uses an unfamiliar metric or accounting abbreviation (analogous to `OREB` vs. `DREB` in basketball), the planning agent performs an external definition lookup, stores the resolved column/term mapping in agent memory, and feeds it back to evidence alignment **(S14, S17)**.
> 9. **Evaluation & first-error labeling:** The three checks are (i) answer + scale exact match vs. a direct LLM baseline, (ii) robustness under unit rewrites (`$38.1B` $\rightarrow$ `$38,100M`), and (iii) explanation faithfulness (cited cells/passages support the expression, and the expression reproduces the answer). Labeling the *first* error along `evidence -> units -> expression -> execution` identifies the root bottleneck—because fixing an upstream evidence or unit mistake eliminates cascading downstream failures **(S18)**.
> 10. **Vietnamese financial reports:** Beyond English TAT-QA, Vietnamese reports introduce bilingual or Vietnamese accounting headers, reversed number-formatting conventions (`,` as decimal separator and `.` as thousands separator vs. English `.` and `,`), local currency scales (`tỷ đồng`, `triệu đồng`), and domain-specific abbreviations—motivating the bilingual header experiment on Slide 19 **(S19)**.

## References

- Seminar slides: `Research on Table-Based Question Answering in the Context of Large Language Models (local teaching source)` (slides 1–20; private course material, not published).
- Zhou et al. (2026). *Table Question Answering in the Era of Large Language Models*. ACL 2026: [aclanthology.org/2026.acl-long.557](https://aclanthology.org/2026.acl-long.557/).
- Zhu et al. (2021). *TAT-QA: A Question Answering Benchmark on a Hybrid of Tabular and Textual Content in Finance*. ACL 2021: [aclanthology.org/2021.acl-long.254](https://aclanthology.org/2021.acl-long.254/).
- Cheng et al. (2022). *HiTab: A Hierarchical Table Dataset for Question Answering and Natural Language Generation*. ACL 2022: [aclanthology.org/2022.acl-long.78](https://aclanthology.org/2022.acl-long.78/).
- Zhao et al. (2022). *MultiHiertt: Numerical Reasoning over Multi Hierarchical Tabular and Textual Data*. ACL 2022: [aclanthology.org/2022.acl-long.454](https://aclanthology.org/2022.acl-long.454/).
- Zheng et al. (2024). *Multimodal Table Understanding* (Table-LLaVA): [arxiv.org/abs/2401.13223](https://arxiv.org/abs/2401.13223).
- Zhang et al. (2024). *ReAcTable: Enhancing ReAct for Table Question Answering*: [arxiv.org/abs/2310.00815](https://arxiv.org/abs/2310.00815).
- Chen et al. (2024). *TableRAG: Million-Token Table Understanding with Language Models*: [arxiv.org/abs/2410.04739](https://arxiv.org/abs/2410.04739).
- Zhu et al. (2024). *TAT-LLM: A Specialized Language Model for Discrete Reasoning over Tabular and Textual Data*. ACL 2024: [aclanthology.org/2024.acl-long.493](https://aclanthology.org/2024.acl-long.493/).
- Zhou et al. (2025). *Efficient Multi-Agent Collaboration with Tool Use for Online Planning in Complex Table Question Answering* (MACT). Findings of NAACL 2025: [aclanthology.org/2025.findings-naacl.54](https://aclanthology.org/2025.findings-naacl.54/).
- Public TAT-QA dataset and official evaluation code: [dataset_raw](https://github.com/NExTplusplus/TAT-QA/tree/master/dataset_raw) and [tatqa_eval.py](https://github.com/NExTplusplus/TAT-QA/blob/master/tatqa_eval.py).

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
