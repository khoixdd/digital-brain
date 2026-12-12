---
title: Lecture 4 — Evaluation of IR Systems
note_id: information-retrieval-evaluation-of-ir-systems
lang: en
type: article
order: 40
sources:
  - w4-Evaluation (local teaching source) (slides 1–38)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 8
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - evaluation
  - ir-metrics
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w4-Evaluation (local teaching source)` (slides 1–38; slide credit to C. Manning and P. Nayak, Stanford CS276, and Prasad L10Evaluation). **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked solutions, textbook comparisons, and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Syllabus context.** Session S08 ("Evaluation of IR Systems", inferred from deck title; syllabus §5), following [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Two search engines return different lists for the same query. Which one is better, and by how much? Without a way to measure, every design choice in this course (TF-IDF or not, a bigger visual vocabulary or not) would be a guess. This lecture defines the standard measurements. **Precision** and **recall** judge a set of results; **precision–recall curves**, **P@k**, **R-precision**, **AP** and **MAP** judge a ranked list; **DCG** and **NDCG** handle relevance grades such as "perfect / good / fair". Expect to compute these by hand: most of them are short sums over a ranked list.

Once an information retrieval (IR) system can index documents and rank results using Boolean, vector-space, or visual-feature models, we need principled ways to measure **how good** a ranking is and **which system design works best**. This lecture covers: the nature of relevance and gold-standard test collections; set-based metrics (precision and recall); ranked evaluation via Precision–Recall curves, 11-point interpolated average precision, R-Precision, F-measure, and Mean Average Precision (MAP); graded relevance via Cumulative Gain (CG), Discounted Cumulative Gain (DCG), and Normalized DCG (NDCG); and practical evaluation at large search engines, including clickthrough signals and marginal relevance.

**Learning objectives.** After this lecture you should be able to:

- explain why IR evaluation is difficult and distinguish between an **information need** and a **query**;
- compute **precision**, **recall**, **$F$-measure** (and parameterized $E$), and **R-Precision** from a confusion matrix or ranked list;
- construct raw and **interpolated Precision–Recall curves**, and compute **11-point interpolated average precision**;
- compute **Average Precision (AP)** and **Mean Average Precision (MAP)** across multiple queries, including unretrieved relevant documents;
- compute **CG**, **DCG**, **IDCG**, and **NDCG** for graded (non-binary) relevance judgments;
- describe the components of an automatic evaluation pipeline and contrast relevance with **marginal relevance** (diversity and novelty).

**Roadmap.**

1. Why evaluation is needed and why judging relevance is hard (§1).
2. Precision, recall and the trade-off between them (§2).
3. Ranked lists: precision–recall points, the saw-tooth curve, interpolation, P@k, 11-point average precision (§3).
4. One-number summaries: R-precision, F-measure, AP and MAP (§4).
5. Graded relevance: CG, DCG and NDCG (§5).
6. Evaluation pipelines, web search and diversity (§6).
7. Python code that computes every metric (§7, supplementary).

**Before you start:** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] (precision, recall, ranked retrieval). You need fractions, averages and $\log_2$.

## 1. Why evaluate IR systems and what makes relevance hard

### 1.1 Motivation: comparing models and components

Evaluation answers which retrieval model, algorithm, or system performs best, and which choice is best for each pipeline component (S2):

- **Ranking function:** dot-product, cosine similarity, and related scoring rules;
- **Term selection:** stopword removal, stemming, and related normalization;
- **Term weighting:** TF, TF-IDF, and variants.

From a user perspective, evaluation also asks: *how far down the ranked list will a user need to look to find some or all relevant documents?* (S2).

### 1.2 Why relevance judgments are difficult

System **effectiveness** depends on the **relevancy** of retrieved items, which creates fundamental measurement challenges (S3–S4):

- Relevancy is typically **continuous** rather than strictly binary, and even when forced into binary decisions, judgments can be difficult to make (S3).
- From a human standpoint, relevancy is (S4):
  - **Subjective:** depends on a specific user's judgment;
  - **Situational:** relates to the user's current needs;
  - **Cognitive:** depends on human perception and behavior;
  - **Dynamic:** changes over time.

### 1.3 Gold-standard corpora and information need vs. query

To run repeatable experiments, IR uses **human-labeled corpora (gold standards)** built by (S5):

1. starting with a corpus of documents;
2. collecting a set of queries for that corpus;
3. having one or more human experts exhaustively label the relevant documents for each query.

This setup typically assumes **binary relevance judgments** and requires **considerable human effort** for large document and query corpora (S5).

Crucially, **relevance is assessed relative to the information need, *not* the query** (S6):

- An **information need** is translated into a **query**.
- Example (S6):
  - *Information need:* "I'm looking for information on whether drinking red wine is more effective at reducing heart attack risks than white wine."
  - *Query:* `wine red white heart attack effective`
- Evaluators must judge whether a document **addresses the underlying information need**, not merely whether it contains the query words (S6).

> [!note] Supplementary — Information need vs. keyword matching
> A document that repeats `wine`, `red`, `white`, `heart`, `attack`, and `effective` in an unrelated context (e.g. a restaurant review mentioning a "heart attack on the price of red and white wine") matches the query words yet fails the information need. Conversely, a medical abstract comparing *Cabernet* vs. *Chardonnay* on *myocardial infarction* satisfies the information need even without exact query terms. Evaluating against the information need prevents metrics from rewarding superficial keyword overlap (Manning et al., Ch. 8, §8.1).

## 2. Precision, recall, and the retrieval trade-off

### 2.1 Confusion matrix and definitions

Given an entire document collection partitioned into **relevant** vs. **irrelevant** documents, and a system output partitioned into **retrieved** vs. **not retrieved** documents, there are four disjoint subsets (S7):

| | Retrieved | Not retrieved |
| --- | --- | --- |
| **Irrelevant** | Retrieved & irrelevant (false positives) | Not retrieved & irrelevant (true negatives) |
| **Relevant** | Retrieved & relevant (true positives) | Not retrieved but relevant (false negatives) |

From this contingency table, the two core set-based measures are defined as (S7):

$$
\text{recall} = \frac{\text{Number of relevant documents retrieved}}{\text{Total number of relevant documents}}
$$

$$
\text{precision} = \frac{\text{Number of relevant documents retrieved}}{\text{Total number of documents retrieved}}
$$

Intuitively (S8):

- **Precision** measures the ability to retrieve **top-ranked documents that are mostly relevant** (fraction of retrieved items that are relevant).
- **Recall** measures the ability of the search to **find all of the relevant items in the corpus** (fraction of all relevant items that are retrieved).

> [!note] Supplementary — Why raw accuracy is avoided in IR
> Slide 37 mentions "Precision/Accuracy, Recall" under key concepts. In standard classification, $\text{Accuracy} = (TP + TN) / (TP + FP + FN + TN)$. In IR collections, the vast majority of documents are irrelevant ($TN$ dominates): if a corpus has $1{,}000{,}000$ documents and only $50$ are relevant, a trivial system that retrieves **nothing** achieves $99.995\%$ accuracy while having $0$ recall! Precision and recall focus on the relevant and retrieved sets so $TN$ cannot mask retrieval failure (Manning et al., Ch. 8, §8.3).

### 2.2 Why recall is hard to measure in practice

Computing recall requires knowing the **total number of relevant items** in the entire collection, which is often unavailable for large corpora (S9). Two standard workarounds are used (S9):

- **Sampling:** sample across the database and perform human relevance judgments on the sampled items.
- **Pooling:** apply different retrieval algorithms to the same database for the same query, and take the aggregate (union) of relevant items found across systems as the total relevant set.

> [!tip] Supplementary — Pooling in TREC
> In large benchmarks such as TREC, assessors judge only the union of the top-$k$ documents (e.g. top 100) returned by all participating systems. Unjudged documents outside the pool are treated as non-relevant. This makes relative system comparison practical without judging millions of documents, though recall estimates remain approximations relative to the pool.

### 2.3 The precision–recall trade-off

There is a fundamental tension between precision and recall (S10–S11):

- You can guarantee **high recall** (100%) simply by retrieving **all** documents for every query, at the cost of very **low precision** (S10).
- **Recall is a non-decreasing function** of the number of documents retrieved (S10).
- In a good system, **precision tends to decrease** as either the number of documents retrieved or recall increases — *this is not a mathematical theorem, but a result with strong empirical confirmation* (S10).

On a Precision-vs.-Recall plot (S11):

- **Top-left** (high precision, low recall): returns relevant documents, but misses many useful ones too.
- **Bottom-right** (low precision, high recall): returns most relevant documents, but includes lots of junk.
- **Top-right** $(1, 1)$: **the ideal** (high precision and high recall simultaneously).

> [!question]- Check yourself — precision and recall
> - Why do IR systems not report plain accuracy? *Almost all documents are irrelevant, so returning nothing already gives over 99.9% accuracy while finding nothing useful (§2.1).*
> - Why is recall hard to measure on the web? *Nobody knows all the relevant documents; recall is estimated by sampling or by **pooling** the top results of many systems (S9).*

## 3. Evaluating ranked results and Precision–Recall curves

### 3.1 Computing recall/precision points from a ranked list

Unranked set evaluation fixes a single retrieved set, whereas a **ranked retrieval system** can be cut off at any rank threshold $n$ (S12, S15). Varying the threshold produces different sets of retrieved documents and therefore a sequence of $(R, P)$ pairs (S12):

1. Produce the ranked list of retrievals for a given query.
2. Mark each document in the ranked list that is relevant according to the gold standard.
3. Compute a recall/precision pair at **each position in the ranked list that contains a relevant document** (S12).

**Example 1** (S13) — Let total number of relevant documents $= 6$. The system returns 14 ranked documents, finding 5 of the 6 relevant documents (missing one relevant document, so it never reaches 100% recall):

| $n$ | Doc # | Relevant | Recall ($R$) | Precision ($P$) |
| --- | --- | --- | --- | --- |
| 1 | 588 | x | $1/6 = 0.167$ | $1/1 = 1.000$ |
| 2 | 589 | x | $2/6 = 0.333$ | $2/2 = 1.000$ |
| 3 | 576 | | — | — |
| 4 | 590 | x | $3/6 = 0.500$ | $3/4 = 0.750$ |
| 5 | 986 | | — | — |
| 6 | 592 | x | $4/6 = 0.667$ | $4/6 = 0.667$ |
| 7 | 984 | | — | — |
| 8 | 988 | | — | — |
| 9 | 578 | | — | — |
| 10 | 985 | | — | — |
| 11 | 103 | | — | — |
| 12 | 591 | | — | — |
| 13 | 772 | x | $5/6 = 0.833$ | $5/13 \approx 0.38$ |
| 14 | 990 | | — | — |

**Example 2** (S14) — Let total number of relevant documents $= 6$. This ranking retrieves all 6 relevant documents by rank 14, reaching $100\%$ recall:

| $n$ | Doc # | Relevant | Recall ($R$) | Precision ($P$) |
| --- | --- | --- | --- | --- |
| 1 | 588 | x | $1/6 = 0.167$ | $1/1 = 1.000$ |
| 2 | 576 | | — | — |
| 3 | 589 | x | $2/6 = 0.333$ | $2/3 = 0.667$ |
| 4 | 342 | | — | — |
| 5 | 590 | x | $3/6 = 0.500$ | $3/5 = 0.600$ |
| 6 | 717 | | — | — |
| 7 | 984 | | — | — |
| 8 | 772 | x | $4/6 = 0.667$ | $4/8 = 0.500$ |
| 9 | 321 | x | $5/6 = 0.833$ | $5/9 = 0.556$ |
| 10 | 498 | | — | — |
| 11 | 113 | | — | — |
| 12 | 628 | | — | — |
| 13 | 772 | | — | — |
| 14 | 592 | x | $6/6 = 1.000$ | $6/14 = 0.429$ |

> [!note] Supplementary — Note on Example 2 table (S14)
> In slide 14's table, document ID `772` appears twice: at rank 8 (marked relevant `x`) and at rank 13 (not marked `x`). Follow the slide's binary relevance flags at each rank when reproducing its $(R, P)$ values. Notice also how precision jumps *up* from $0.500$ at rank 8 to $0.556$ at rank 9 because two relevant documents (`772` and `321`) appear consecutively!

### 3.2 Saw-tooth curves and interpolated precision

Plotting precision vs. recall across consecutive ranks produces a characteristic **saw-tooth shape** (S16).

> [!note] Supplementary — Why does a Precision–Recall curve have a saw-tooth shape?
> Slide 16 asks "saw-tooth shape — WHY?". When moving down the ranked list:
> - Every **non-relevant** document leaves recall unchanged while increasing the denominator of precision by $1$, causing precision to drop **vertically** (or slope down between relevant hits).
> - Every **relevant** document increases recall by $1/R$ and increases *both* numerator and denominator of precision by $1$, which raises precision (since $(a+1)/(b+1) > a/b$ whenever $a < b$), producing an upward **tooth**!

To remove these jiggles ("teeth") and make curves monotonically non-increasing, we compute **interpolated precision** (S17). The interpolated precision at recall level $r$ is defined as the highest precision found for any recall level $r' \ge r$:

$$
P_{\text{interp}}(r) = \max_{r' \ge r} P(r')
$$

(On slide 17, written as $P(r) = \max_{r' \ge r} P(r')$.) Geometrically, this replaces any dip before a later peak with a flat horizontal line extending leftward from the peak, producing the red stepped upper envelope shown over the blue saw-tooth curve on slide 16 (S16–S17).

### 3.3 Precision@k, 11-point interpolated average precision, and system comparison

Graphs are informative, but evaluators often need **summary measures** (S18):

- **Precision at fixed retrieval level (Precision-at-$k$, $P@k$):** precision of the top $k$ results (S18).
  - *Pros:* well suited to most Web search, where users only want good matches on the first one or two result pages.
  - *Cons:* **averages badly** across queries (because the maximum achievable $P@k$ depends on how many relevant documents a query has) and relies on an **arbitrary parameter $k$** (S18).
- **11-point interpolated average precision:** the standard summary measure in early TREC competitions (S18).
  - Take the **interpolated precision** at 11 recall levels from $0.0$ to $1.0$ in steps of $0.1$: $\{0.0, 0.1, 0.2, \dots, 1.0\}$.
  - Note: **the value for recall $0$ is always interpolated** (S18) — i.e. $P_{\text{interp}}(0) = \max_{r' \ge 0} P(r')$.
  - Average those 11 interpolated precision values; this evaluates performance across all recall levels (S18).

When **comparing two or more systems** on a Precision–Recall graph (S19):

- The curve **closest to the upper right-hand corner** indicates the best performance.
- In slide 19's plot comparing `Stem` vs. `NoStem` across recall levels $0.1$ to $1.0$, `Stem` sits strictly above `NoStem` at every recall level (e.g. $\approx 0.88$ vs. $\approx 0.80$ at $R = 0.1$, converging near $\approx 0.21$ vs. $\approx 0.20$ at $R = 1.0$) (S19).

Despite their usefulness, precision and recall face three practical **difficulties** (S20):

1. **Need human relevance assessments** — human assessors are not always reliable or consistent.
2. **Assessments have to be binary** — binary labels struggle to capture nuanced degrees of relevance.
3. **Heavily skewed by collection and authorship** — results on one corpus or domain may not transfer to another domain.

> [!example] Supplementary — 11-point interpolated AP on Example 1 and Example 2
> Using $P_{\text{interp}}(r) = \max_{r' \ge r} P(r')$ on the $(R, P)$ points from slides 13–14:
>
> | Recall level $r$ | $0.0$ | $0.1$ | $0.2$ | $0.3$ | $0.4$ | $0.5$ | $0.6$ | $0.7$ | $0.8$ | $0.9$ | $1.0$ | Mean (11-pt) |
> | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
> | **Example 1** ($P_{\text{interp}}$) | $1.000$ | $1.000$ | $1.000$ | $1.000$ | $0.750$ | $0.750$ | $0.667$ | $0.385$ | $0.385$ | $0.000$ | $0.000$ | **$0.6305$** |
> | **Example 2** ($P_{\text{interp}}$) | $1.000$ | $1.000$ | $0.667$ | $0.667$ | $0.600$ | $0.600$ | $0.556$ | $0.556$ | $0.556$ | $0.429$ | $0.429$ | **$0.6416$** |
>
> In Example 1, because only $5$ of $6$ relevant documents are retrieved (max recall $5/6 \approx 0.833$), there are no points with $r' \ge 0.9$ or $r' \ge 1.0$, so $P_{\text{interp}}(0.9) = P_{\text{interp}}(1.0) = 0$. In Example 2, at $r = 0.6$ ($r' \ge 0.6$), the point $(R = 5/6 = 0.833, P = 5/9 = 0.556)$ is higher than $(R = 4/6 = 0.667, P = 0.500)$, so $P_{\text{interp}}(0.6) = 0.556$.

> [!question]- Check yourself — ranked lists
> In the ranked list R N R N N R (R = relevant), what is P@3, and what are the recall levels at which precision is recorded if 3 documents are relevant in total? *P@3 = 2/3. Precision is recorded at each relevant document: recall 1/3 with precision 1/1, recall 2/3 with precision 2/3, recall 3/3 with precision 3/6 (S12–S15).* What does interpolation do? *At each recall level it takes the highest precision at that recall or any higher one, which removes the saw-tooth (S16–S17).*

## 4. Single-value summary metrics for binary relevance

### 4.1 R-Precision

**R-Precision** is the precision at the **$R$-th position** in the ranking for a query that has **$R$ relevant documents** in total (S21).

- Using Example 1 (S13, S21): there are $R = 6$ relevant documents in the collection.
- Cutting the ranked list after rank $n = 6$ yields $4$ relevant documents (`588`, `589`, `590`, `592`) among the top $6$ results.
- Therefore, $\text{R-Precision} = 4 / 6 \approx 0.67$ (S21).

> [!note] Supplementary — Why R-Precision is useful
> Unlike $P@k$ with a fixed $k$ across all queries, R-Precision adapts the cutoff $R$ to each query's number of relevant documents. At rank $R$, precision and recall are numerically equal (since $\text{TP}/R$ is both the fraction of top-$R$ retrieved that are relevant and the fraction of all $R$ relevant documents retrieved), which is why R-Precision represents the break-even point where $P = R$.

### 4.2 F-Measure and parameterized F-Measure

The **$F$-measure** combines precision $P$ and recall $R$ into a single scalar via their **harmonic mean** (S22):

$$
F = \frac{2PR}{P + R} = \frac{2}{\frac{1}{R} + \frac{1}{P}}
$$

Why the harmonic mean instead of the arithmetic mean $\frac{P + R}{2}$? **Both precision and recall must be high for the harmonic mean to be high** (S22). For example, retrieving every document gives $R = 1.0$ and $P \approx 0.01$; the arithmetic mean would deceptively be $\approx 0.505$, whereas $F \approx 0.02$.

A **parameterized $F$-measure** (denoted $E$ on slide 23) weights the relative importance of precision vs. recall using $\beta$ (S23):

$$
E = \frac{(1 + \beta^2)PR}{\beta^2 P + R} = \frac{1 + \beta^2}{\frac{\beta^2}{R} + \frac{1}{P}}
$$

The parameter $\beta$ controls the trade-off (S23):

- $\beta = 1$: equally weight precision and recall ($E = F$, i.e. $F_1$).
- $\beta > 1$: weight **recall** more.
- $\beta < 1$: weight **precision** more.

> [!note] Supplementary — Slide notation $E$ vs. textbook $F_\beta$
> Slide 23 uses the symbol $E$ for the parameterized $F$-measure directly. In Manning et al. (Ch. 8, §8.3), this formula is written $F_\beta$, while van Rijsbergen's effectiveness measure $E$ is defined as $E = 1 - F_\beta$ (so smaller $E$ is better in the textbook, whereas larger $E$ is better on slide 23). Always check which convention a reference uses!

### 4.3 Average Precision (AP) and Mean Average Precision (MAP)

**Average Precision (AP)** is the average of the precision values computed at the ranks at which **each relevant document is retrieved** (S24–S25):

- Suppose a query has $k$ relevant documents in total in the collection.
- Compute the precision at rank where each relevant document is retrieved: $p(1), \dots, p(k)$ (for example, if the first relevant document is at rank $2$, then $p(1) = 1/2$) (S25).
- If a relevant document is **never retrieved**, its precision contribution is taken to be **zero** (S25).
- Compute the average over **all $k$ relevant documents** (S25):

$$
\text{AP} = \frac{p(1) + p(2) + \dots + p(k)}{k}
$$

**Mean Average Precision (MAP)** is the arithmetic mean of the Average Precision values across a set of $Q$ queries (S24, S27):

$$
\text{MAP} = \frac{1}{|Q|} \sum_{q=1}^{|Q|} \text{AP}(q)
$$

Slide 26 illustrates a concrete two-query MAP exercise (S26):

- **Query 1** has $5$ relevant documents. Ranking #1 (length 10) places relevant documents at ranks **1, 3, 6, 9, 10**.
- **Query 2** has $3$ relevant documents. Ranking #2 (length 10) places relevant documents at ranks **2, 5, 7**.

> [!example] Supplementary — Worked MAP calculation for slide 26
> **Query 1 ($k_1 = 5$ relevant documents):**
>
> | Rank | Relevant? | Recall | Precision at rank |
> | --- | --- | --- | --- |
> | 1 | Yes | $1/5 = 0.200$ | $p(1) = 1/1 = 1.000$ |
> | 3 | Yes | $2/5 = 0.400$ | $p(2) = 2/3 \approx 0.667$ |
> | 6 | Yes | $3/5 = 0.600$ | $p(3) = 3/6 = 0.500$ |
> | 9 | Yes | $4/5 = 0.800$ | $p(4) = 4/9 \approx 0.444$ |
> | 10 | Yes | $5/5 = 1.000$ | $p(5) = 5/10 = 0.500$ |
>
> $$
> \text{AP}_1 = \frac{1 + \frac{2}{3} + \frac{1}{2} + \frac{4}{9} + \frac{1}{2}}{5} = \frac{28}{45} \approx 0.6222
> $$
>
> **Query 2 ($k_2 = 3$ relevant documents):**
>
> | Rank | Relevant? | Recall | Precision at rank |
> | --- | --- | --- | --- |
> | 2 | Yes | $1/3 \approx 0.333$ | $p(1) = 1/2 = 0.500$ |
> | 5 | Yes | $2/3 \approx 0.667$ | $p(2) = 2/5 = 0.400$ |
> | 7 | Yes | $3/3 = 1.000$ | $p(3) = 3/7 \approx 0.429$ |
>
> $$
> \text{AP}_2 = \frac{\frac{1}{2} + \frac{2}{5} + \frac{3}{7}}{3} = \frac{31}{70} \approx 0.4429
> $$
>
> **Mean Average Precision:**
>
> $$
> \text{MAP} = \frac{\text{AP}_1 + \text{AP}_2}{2} = \frac{28/45 + 31/70}{2} = \frac{671}{1260} \approx 0.5325
> $$

Properties and limitations of MAP (S27):

- Summarizes rankings across multiple queries in a single number.
- Computes **(non-interpolated) average precision**, capturing both precision and recall while remaining **sensitive to the exact rank** of every relevant document.
- Most commonly used measure in IR research papers.
- Assumes the user is interested in finding **many** relevant documents for each query.
- Requires **many relevance judgments** in the test collection.

> [!question]- Check yourself — AP, MAP and F
> - For R N R N N R with 3 relevant documents in total, what is AP? *(1 + 2/3 + 1/2) / 3 ≈ 0.722.* If the collection holds a 4th relevant document that was never retrieved? *(1 + 2/3 + 1/2) / 4 ≈ 0.542: the missed document counts as precision 0 (S24–S25).*
> - What is $F_1$ when $P = 0.5$ and $R = 0.75$? *2 · 0.5 · 0.75 / 1.25 = 0.6 (S22).*
> - What is MAP? *The mean of the AP values over all queries (S24–S27).*

## 5. Graded relevance and NDCG

### 5.1 Non-binary relevance and Cumulative Gain (CG)

In reality, documents are rarely completely relevant or completely non-relevant (S28). **Graded relevance judgments** (e.g., on a 5-point scale or continuous $[0, 1]$ scale) capture degrees of relevance (S28).

With graded relevance, each position $i$ contributes a **gain** $rel_i$. **Cumulative Gain (CG)** at rank $n$ sums the gains of the top $n$ documents (S29):

$$
CG_n = \sum_{i=1}^{n} rel_i
$$

Using the running 14-document example with graded relevance values (S29):

| $n$ | Doc # | $rel_i$ (gain) | $CG_n$ |
| --- | --- | --- | --- |
| 1 | 588 | 1.0 | 1.0 |
| 2 | 589 | 0.6 | 1.6 |
| 3 | 576 | 0.0 | 1.6 |
| 4 | 590 | 0.8 | 2.4 |
| 5 | 986 | 0.0 | 2.4 |
| 6 | 592 | 1.0 | 3.4 |
| 7 | 984 | 0.0 | 3.4 |
| 8 | 988 | 0.0 | 3.4 |
| 9 | 578 | 0.0 | 3.4 |
| 10 | 985 | 0.0 | 3.4 |
| 11 | 103 | 0.0 | 3.4 |
| 12 | 591 | 0.0 | 3.4 |
| 13 | 772 | 0.2 | 3.6 |
| 14 | 990 | 0.0 | 3.6 |

Notice a limitation of $CG_n$: swapping rank 1 (gain $1.0$) with rank 2 (gain $0.6$) leaves $CG_2 = 1.6$ unchanged, even though the user prefers the higher-gain document at rank 1.

### 5.2 Discounted Cumulative Gain (DCG)

Users care more about high-ranked documents than low-ranked ones, so we **discount** results at rank $i \ge 2$ by $1 / \log_2(\text{rank})$ (S30):

$$
DCG_n = rel_1 + \sum_{i=2}^{n} \frac{rel_i}{\log_2 i}
$$

(At rank $1$, $\log_2 1 = 0$, so $rel_1$ is not divided.) Adding the discount column ($\log_2 n$) and $DCG_n$ to the running example gives (S30):

| $n$ | Doc # | $rel_i$ (gain) | $CG_n$ | $\log_2 n$ | $DCG_n$ |
| --- | --- | --- | --- | --- | --- |
| 1 | 588 | 1.0 | 1.0 | — (0.00) | 1.00 |
| 2 | 589 | 0.6 | 1.6 | 1.00 | 1.60 |
| 3 | 576 | 0.0 | 1.6 | 1.58 | 1.60 |
| 4 | 590 | 0.8 | 2.4 | 2.00 | 2.00 |
| 5 | 986 | 0.0 | 2.4 | 2.32 | 2.00 |
| 6 | 592 | 1.0 | 3.4 | 2.58 | 2.39 |
| 7 | 984 | 0.0 | 3.4 | 2.81 | 2.39 |
| 8 | 988 | 0.0 | 3.4 | 3.00 | 2.39 |
| 9 | 578 | 0.0 | 3.4 | 3.17 | 2.39 |
| 10 | 985 | 0.0 | 3.4 | 3.32 | 2.39 |
| 11 | 103 | 0.0 | 3.4 | 3.46 | 2.39 |
| 12 | 591 | 0.0 | 3.4 | 3.58 | 2.39 |
| 13 | 772 | 0.2 | 3.6 | 3.70 | 2.44 |
| 14 | 990 | 0.0 | 3.6 | 3.81 | 2.44 |

### 5.3 Normalized Discounted Cumulative Gain (NDCG)

Raw $DCG_n$ depends on how many relevant documents exist and their gain scale, making it hard to compare across queries. To normalize, construct the **ideal ranking** by sorting documents in descending order of relevance gain (highest relevance first, then next highest, etc.) and compute its DCG, called **Ideal DCG ($IDCG_n$)** (S31–S32). Then **NDCG at rank $n$** is (S33):

$$
NDCG_n = \frac{DCG_n}{IDCG_n}
$$

Key properties of NDCG (S33):

- $NDCG_n \le 1$ at all ranks (an ideal ranking achieves $1.0$).
- **Comparable across different queries** (unlike unnormalized DCG).
- Very popular in evaluating **Web search**.

**Ideal ranking ($IDCG_n$) and $NDCG_n$ for the running example** (S32–S33):

| $n$ | Actual doc # | Actual $rel_i$ | $DCG_n$ | Ideal doc # | Ideal $rel_i$ | $IDCG_n$ | $NDCG_n$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 588 | 1.0 | 1.00 | 588 | 1.0 | 1.00 | **1.00** |
| 2 | 589 | 0.6 | 1.60 | 592 | 1.0 | 2.00 | **0.80** |
| 3 | 576 | 0.0 | 1.60 | 590 | 0.8 | 2.50 | **0.64** |
| 4 | 590 | 0.8 | 2.00 | 589 | 0.6 | 2.80 | **0.71** |
| 5 | 986 | 0.0 | 2.00 | 772 | 0.2 | 2.89 | **0.69** |
| 6 | 592 | 1.0 | 2.39 | 576 | 0.0 | 2.89 | **0.83** |
| 7 | 984 | 0.0 | 2.39 | 986 | 0.0 | 2.89 | **0.83** |
| 8 | 988 | 0.0 | 2.39 | 984 | 0.0 | 2.89 | **0.83** |
| 9 | 578 | 0.0 | 2.39 | 988 | 0.0 | 2.89 | **0.83** |
| 10 | 985 | 0.0 | 2.39 | 578 | 0.0 | 2.89 | **0.83** |
| 11 | 103 | 0.0 | 2.39 | 985 | 0.0 | 2.89 | **0.83** |
| 12 | 591 | 0.0 | 2.39 | 103 | 0.0 | 2.89 | **0.83** |
| 13 | 772 | 0.2 | 2.44 | 591 | 0.0 | 2.89 | **0.84** |
| 14 | 990 | 0.0 | 2.44 | 990 | 0.0 | 2.89 | **0.84** |

> [!note] Supplementary — Alternative DCG formulation and slide 31 erratum
> 1. **Alternative DCG formula:** Many modern toolkits (and Burges et al.) use $DCG_n = \sum_{i=1}^n \frac{2^{rel_i} - 1}{\log_2(i + 1)}$, which discounts rank $1$ by $\log_2 2 = 1$ and exponentially rewards higher relevance grades. The lecture slides (S30–S33) follow Järvelin & Kekäläinen's original linear-gain form $rel_1 + \sum_{i=2}^n rel_i / \log_2 i$ (also used in Manning et al., Ch. 8, §8.4).
> 2. **Slide 31 erratum:** The final sub-bullet on slide 31 ("Compute the precision (at rank) where each (new) relevant document is retrieved => p(1),...,p(k), if we have k rel. docs") is a stray copy-paste from slide 25 (MAP) and is not part of NDCG.

> [!question]- Check yourself — DCG and NDCG
> Gains by rank are 3, 2, 0, 1. With $DCG_n = rel_1 + \sum_{i=2}^{n} rel_i / \log_2 i$: $DCG_4 = 3 + 2/1 + 0/\log_2 3 + 1/2 = 5.5$. The ideal order 3, 2, 1, 0 gives $IDCG_4 = 3 + 2 + 1/\log_2 3 \approx 5.631$, so $NDCG_4 \approx 0.977$ (S30–S33). Why divide by the ideal DCG? *So scores lie in [0, 1] and can be averaged across queries with different numbers of relevant documents (S31–S33).*

## 6. Evaluation pipelines, Web search, and diversity

### 6.1 Automatic evaluation architecture

An automatic IR evaluation setup requires four core components (highlighted on S34): **Query**, **Documents**, **Relevance Judgments**, and a **Measure of Effectiveness** (S34):

```mermaid
flowchart TD
  Q["Query"] --> IR["IR Black Box"]
  D["Documents"] --> IR
  IR --> RL["Ranked List"]
  RL --> EM["Evaluation Module"]
  RJ["Relevance Judgments"] --> EM
  EM --> ME["Measure of Effectiveness"]
```

### 6.2 Evaluation at large search engines

Evaluating large-scale Web search engines poses distinct challenges (S35):

- **Recall is difficult to measure** on the Web (total relevant pages across billions of documents is unknown).
- Search engines frequently use **precision at top $k$** (e.g. $k = 10$), or rank-sensitive metrics that reward getting rank $1$ right more than getting rank $10$ right, such as **NDCG** (S35).
- Search engines also use **non-relevance-based measures** from user behavior, such as **clickthrough on the first result**: an individual click is noisy, *but clickthrough statistics are quite reliable in the aggregate* (S35).

### 6.3 Relevance vs. marginal relevance

Even when documents are individually relevant, a ranked list can still be poor if documents repeat the same content (S36):

- **Redundancy and duplicates:** a highly relevant document can be redundant if it duplicates or repeats the same information from a different source already ranked higher.
- **Marginal relevance** asks: *do later documents in the ranking add new information beyond what is already given in higher-ranked documents?*
- Choosing the retrieved set should therefore encourage **diversity** and **novelty**, making marginal relevance a better measure of user utility (S36).

Slide 37 summarizes what to master from this lecture: Precision/Accuracy, Recall, Precision–Recall curves, R-precision, F-measure, MAP, NDCG (with non-binary relevance), and the pros and cons of each measure (S37).

## 7. Supplementary — Python implementation of IR evaluation metrics

The following standard-library Python program implements `precision_at_k`, `recall_at_k`, `f_measure`, `r_precision`, `average_precision`, `mean_average_precision`, `eleven_point_interpolated_pr`, and `cg` / `dcg` / `ndcg`, and verifies the lecture's worked tables from Example 1 (S13, S21), Example 2 (S14), Slide 26 (MAP), and Slides 29–33 (NDCG).

```python
import math


def precision_at_k(relevances, k):
    """Precision of the top-k documents."""
    return sum(relevances[:k]) / k if k > 0 else 0.0


def recall_at_k(relevances, k, total_relevant):
    """Recall at rank k given total_relevant documents in the collection."""
    return sum(relevances[:k]) / total_relevant if total_relevant > 0 else 0.0


def f_measure(precision, recall, beta=1.0):
    """Parameterized F-measure (slide 23: E; beta=1 gives standard F1)."""
    if precision == 0.0 and recall == 0.0:
        return 0.0
    b2 = beta ** 2
    return (1.0 + b2) * precision * recall / (b2 * precision + recall)


def r_precision(relevances, total_relevant):
    """Precision at rank R, where R = total_relevant (slide 21)."""
    return sum(relevances[:total_relevant]) / total_relevant if total_relevant > 0 else 0.0


def average_precision(relevances, total_relevant):
    """Non-interpolated Average Precision (slide 25)."""
    if total_relevant == 0:
        return 0.0
    hits, total = 0, 0.0
    for rank, rel in enumerate(relevances, start=1):
        if rel:
            hits += 1
            total += hits / rank
    return total / total_relevant


def mean_average_precision(queries):
    """Mean Average Precision across a list of (relevances, total_relevant) pairs."""
    return sum(average_precision(r, k) for r, k in queries) / len(queries)


def eleven_point_interpolated_pr(relevances, total_relevant):
    """Interpolated precision at recall levels 0.0, 0.1, ..., 1.0 (slides 17-18)."""
    points, hits = [], 0
    for rank, rel in enumerate(relevances, start=1):
        if rel:
            hits += 1
            points.append((hits / total_relevant, hits / rank))
    result = []
    for step in range(11):
        r_level = step / 10.0
        candidates = [p for r, p in points if r >= r_level - 1e-12]
        result.append(max(candidates) if candidates else 0.0)
    return result


def dcg_at_n(gains, n):
    """Discounted Cumulative Gain using 1 / log2(rank) for rank >= 2 (slide 30)."""
    return sum(g if i == 1 else g / math.log2(i) for i, g in enumerate(gains[:n], start=1))


def ndcg_at_n(gains, all_gains, n):
    """Normalized DCG at rank n (slides 31-33)."""
    idcg = dcg_at_n(sorted(all_gains, reverse=True), n)
    return dcg_at_n(gains, n) / idcg if idcg > 0 else 0.0


# Example 1 (slides 13, 21): 14 docs, total relevant R = 6
ex1 = [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0]
p6, r6 = precision_at_k(ex1, 6), recall_at_k(ex1, 6, 6)
ex1_11pt = eleven_point_interpolated_pr(ex1, 6)
print(f"Ex1 P@6={p6:.3f}, R@6={r6:.3f}, F1@6={f_measure(p6, r6):.3f}, R-Prec={r_precision(ex1, 6):.3f}")
print(f"Ex1 AP={average_precision(ex1, 6):.4f}, 11-pt mean={sum(ex1_11pt) / 11:.4f}")

# Slide 26 MAP exercise (two queries)
q1 = ([1, 0, 1, 0, 0, 1, 0, 0, 1, 1], 5)
q2 = ([0, 1, 0, 0, 1, 0, 1, 0, 0, 0], 3)
print(f"Slide 26 AP1={average_precision(*q1):.4f}, AP2={average_precision(*q2):.4f}, MAP={mean_average_precision([q1, q2]):.4f}")

# Slides 29-33 graded relevance table
gains = [1.0, 0.6, 0.0, 0.8, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.2, 0.0]
for n in (1, 2, 4, 6, 13):
    print(f"n={n:2d}: CG={sum(gains[:n]):.1f}, DCG={dcg_at_n(gains, n):.2f}, NDCG={ndcg_at_n(gains, gains, n):.2f}")
# Ex1 P@6=0.667, R@6=0.667, F1@6=0.667, R-Prec=0.667
# Ex1 AP=0.6335, 11-pt mean=0.6305
# Slide 26 AP1=0.6222, AP2=0.4429, MAP=0.5325
# n= 1: CG=1.0, DCG=1.00, NDCG=1.00
# n= 2: CG=1.6, DCG=1.60, NDCG=0.80
# n= 4: CG=2.4, DCG=2.00, NDCG=0.71
# n= 6: CG=3.4, DCG=2.39, NDCG=0.83
# n=13: CG=3.6, DCG=2.44, NDCG=0.84
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Information need vs query**; why relevance judgments are hard (subjective, situational, cognitive, dynamic) (S3–S6).
> - **Compute precision, recall, F (and the weighted E / $F_\beta$)** from a confusion matrix or a ranked list (S7–S8, S22–S23).
> - **Draw the precision–recall points** of a ranked list and the **interpolated** curve; **11-point interpolated AP** (S12–S20).
> - **P@k and R-precision**, and why P@k averages badly across queries (S18–S21).
> - **AP and MAP**, including relevant documents that were never retrieved (S24–S27).
> - **CG, DCG, IDCG and NDCG** by hand; why NDCG can go down at deeper ranks (S28–S33).
> - **Marginal relevance**: diversity and novelty (S36–S37).
> - Easy to confuse: **11-point interpolated AP vs MAP**; **DCG of the slides vs the $2^{rel} - 1$ variant** used by some toolkits.

## Common misconceptions and important distinctions

- **Relevance is judged against the *information need*, not the *query*.** Having all query keywords does not make a document relevant, and missing exact keywords does not make it irrelevant (S6).
- **High accuracy $\neq$ good IR system.** Because irrelevant documents vastly outnumber relevant ones, returning zero documents can give $>99.9\%$ accuracy while failing completely on recall and precision.
- **Saw-tooth curve vs. monotonic curve.** Raw Precision–Recall points oscillate upward and downward (S16); **interpolation** ($P(r) = \max_{r' \ge r} P(r')$) smooths them into a non-increasing curve, and recall $0$ is always interpolated (S17–S18).
- **MAP averages over *all* relevant documents, not just retrieved ones.** Unretrieved relevant documents contribute $0$ to the numerator while still counting in the denominator $k$ (S25).
- **11-point interpolated AP $\neq$ MAP.** 11-point interpolated AP averages interpolated precision at 11 fixed recall levels $\{0.0, 0.1, \dots, 1.0\}$ (S18), whereas MAP averages non-interpolated precision at the exact rank of each relevant document across queries (S24–S27).
- **$P@k$ averages poorly across queries.** If Query A has only $2$ relevant documents in the corpus, its maximum possible $P@10$ is $0.20$, whereas Query B with $20$ relevant documents can achieve $1.00$. R-Precision and NDCG normalize for query difficulty (S18, S21, S33).
- **NDCG can decrease at deeper ranks.** Unlike $CG_n$ and $DCG_n$ (which are non-decreasing), $NDCG_n = DCG_n / IDCG_n$ can drop when non-relevant documents appear while $IDCG_n$ continues to grow (for example, from $1.00$ at $n=1$ to $0.64$ at $n=3$ on slide 33).

## Summary

- IR evaluation relies on gold-standard test collections (documents, queries, and human relevance judgments relative to the underlying information need), though human judgments are subjective, situational, cognitive, and dynamic (S3–S6).
- **Precision** measures result purity and **recall** measures completeness; recall is hard to measure in large corpora and is approximated via sampling or multi-system pooling (S7–S11).
- Ranked retrieval is evaluated via **Precision–Recall curves** (smoothed by interpolation $P(r) = \max_{r' \ge r} P(r')$) and summary metrics: **$P@k$**, **11-point interpolated AP**, **R-Precision**, **$F$-measure** (harmonic mean, or parameterized $E$), and **MAP** (S12–S27).
- For **non-binary (graded) relevance**, **CG** sums gains, **DCG** discounts lower ranks by $1/\log_2(\text{rank})$, and **NDCG** normalizes by the ideal ranking's DCG ($IDCG_n$) so scores lie in $[0, 1]$ and are comparable across queries (S28–S33).
- Practical search evaluation combines automatic metrics ($P@10$, NDCG) with aggregate user behavior (first-result clickthrough) and considers **marginal relevance** (diversity and novelty) beyond single-document relevance (S34–S37).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **gold standard / test collection** | documents, queries and human relevance judgments used to score systems |
| **pooling** | judging only the union of the top results of many systems, to estimate recall |
| **P@k** | precision among the first k results |
| **R-precision** | precision at rank R, where R is the number of relevant documents |
| **interpolated precision** | the best precision at this recall level or any higher one |
| **F-measure** | the harmonic mean of precision and recall |
| **AP** | average of the precision values at the ranks of the relevant documents |
| **MAP** | mean of AP over many queries |
| **graded relevance** | relevance on a scale (e.g. 0–3) instead of yes/no |
| **DCG / NDCG** | gains discounted by rank; NDCG divides by the best possible DCG |
| **marginal relevance** | how much new information a result adds beyond the ones above it |

## Review questions

1. Explain the difference between an *information need* and a *query*, and give the lecture's example. Why does this distinction matter when building a gold standard?
2. Why is raw classification accuracy misleading for IR evaluation, and why is recall difficult to measure on the Web? Name two ways IR benchmarks estimate the total set of relevant documents.
3. Explain why a raw Precision–Recall curve has a saw-tooth shape, and write the formula for interpolated precision $P(r)$.
4. Why is the harmonic mean ($F_1$) preferred over the arithmetic mean when combining precision and recall? What happens in the parameterized measure $E$ when $\beta > 1$ vs. $\beta < 1$?
5. Suppose a query has $5$ relevant documents in total, and a system retrieves only $3$ of them at ranks $1, 4, 5$ (and stops after rank 10). Compute its R-Precision and Average Precision.
6. Why does DCG discount gains by $1/\log_2 i$ (for $i \ge 2$), and why must DCG be normalized by $IDCG_n$ to compare across queries?
7. What are the four components required for automatic IR evaluation (slide 34), and what limitation of traditional relevance metrics does *marginal relevance* address?

> [!question]- Short answers
> 1. An *information need* is the user's underlying goal (e.g. whether red wine reduces heart attack risk more than white wine), whereas a *query* is the keyword translation (`wine red white heart attack effective`). Relevance is judged against the information need so keyword-stuffed off-topic pages are not counted as relevant (S6).
> 2. Irrelevant documents dominate the collection, so returning nothing yields near-100% accuracy; on the Web, the total number of relevant documents is unknown. Benchmarks estimate it via **sampling** or **pooling** outputs from multiple retrieval systems (S9, S35).
> 3. Non-relevant documents drop precision at constant recall, while each relevant document increases recall and raises precision, creating teeth (S16). Interpolated precision is $P(r) = \max_{r' \ge r} P(r')$ (S17).
> 4. The harmonic mean requires *both* $P$ and $R$ to be high (retrieving everything gives arithmetic mean $\approx 0.5$ but $F_1 \approx 0$). In $E$, $\beta > 1$ weights recall more; $\beta < 1$ weights precision more (S22–S23).
> 5. At $R = 5$, all $3$ retrieved relevant docs are in the top $5$, so $\text{R-Precision} = 3/5 = 0.60$. The precisions at ranks $1, 4, 5$ are $1/1, 2/4, 3/5$, and the $2$ unretrieved relevant docs contribute $0$ each, so $\text{AP} = (1 + 0.5 + 0.6 + 0 + 0)/5 = 2.1/5 = 0.42$ (S21, S25).
> 6. Users care much more about top ranks than lower ranks, so lower ranks are discounted; raw DCG scales with the number and magnitude of relevant docs per query, so dividing by $IDCG_n$ bounds $NDCG_n \le 1$ and makes scores comparable across queries (S30–S33).
> 7. **Query**, **Documents**, **Relevance Judgments**, and **Measure of Effectiveness** (S34). **Marginal relevance** addresses redundancy/duplicates by measuring whether later documents add *new* information (diversity and novelty) beyond higher-ranked documents (S36).

## References

- Lecture slides: `w4-Evaluation (local teaching source)`, Information Retrieval Introduction to Information Retrieval (slides 1–38; credits C. Manning and P. Nayak, Stanford CS276, and Prasad L10Evaluation; private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Session S08: Evaluation of IR Systems; private).
- Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chapter 8: "Evaluation in information retrieval".

Previous: [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
