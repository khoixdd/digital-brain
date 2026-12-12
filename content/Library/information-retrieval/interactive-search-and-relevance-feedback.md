---
title: Lecture 7.2 — Interactive Search & Relevance Feedback for Multimedia Retrieval
note_id: information-retrieval-interactive-search-and-relevance-feedback
lang: en
type: article
order: 72
sources:
  - Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source) (slides 1–85)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 9 (Relevance Feedback & Query Expansion)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - ir
  - interactive-search
  - relevance-feedback
  - multimedia-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source)` (slides 1–85; Dr. Trung-Nghia Le, FIT, VNU-HCM) **(S1)**. A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 10) contain explanations, worked solutions, and Python implementations added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Syllabus context.** Sessions S13–S14 ("Query Operations; Interactive Search", syllabus §5; 2026 expanded deck), building on [[Library/information-retrieval/interactive-search|Lecture 7.1]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

This long deck (85 slides) revisits interactive search in much more depth than [[Library/information-retrieval/interactive-search|Lecture 7.1]]. The central idea stays the same: people are better at **recognizing** a good result than at **describing** it, so the system should learn from their reactions. The lecture follows that idea through nine parts: the classic formulas (Rocchio, Ide) in text and embedding spaces; the older content-based image retrieval methods (moving the query, re-weighting features, learning a classifier, Bayesian target search, active learning); automatic feedback and visual re-ranking; making a feedback round fast enough; richer feedback with attributes, sketches and text; conversational and agentic search with large language models; video and lifelog search; generation and RAG; and finally how to evaluate interactive systems honestly. For an exam, focus on the definitions, the formulas and the comparisons; the many named systems are examples of each family.

Single-shot search treats retrieval as a static lookup: the user writes one query, receives one ranked list, and starts over if the results miss the mark. In multimedia retrieval—where queries are ambiguous, visual perception is subjective, and low-level features or embeddings rarely match a user's mental picture directly—retrieval works better as a **multi-pass dialogue** **(S3–S4)**. This expanded 2026 lecture traces the full arc of **interactive search and relevance feedback (RF)** from classical vector-space query reformulation to modern multimodal, conversational, video/lifelog, generative, and agentic retrieval systems **(S1–S85)**.

The lecture is organized into nine parts (Parts 00–08): **(00)** foundations of the RF loop, query reformulation, and Rocchio/Ide update rules **(S2–S24)**; **(01)** classical CBIR relevance feedback—feature re-weighting, metric learning, classification, Bayesian target search, and active learning **(S25–S34)**; **(02)** pseudo/blind feedback and visual re-ranking—spatial verification, AQE, $\alpha$QE, DBA, LAttQE, diffusion, and $k$-reciprocal re-ranking **(S35–S39)**; **(03)** latency constraints and compatibility with approximate nearest-neighbor (ANN) indexes **(S40–S43)**; **(04)** richer feedback modalities—relative attributes, on-the-fly sketches, spatial explanations, and composed image retrieval (CIR) **(S44–S54)**; **(05)** conversational and agentic retrieval—dialog managers, LLM questioners, and VLM search agents **(S55–S63)**; **(06)** interactive video, lifelog, and egocentric memory search **(S64–S71)**; **(07)** retrieval vs. generation, retrieval-augmented generation (RAG), knowledge-based VQA, and large-scale implicit click feedback **(S72–S77)**; and **(08)** residual evaluation, user studies vs. simulators, algorithmic bias amplification, and privacy/machine unlearning **(S78–S85)**.

**Learning objectives.** After this lecture you should be able to:

- explain the relevance feedback loop and distinguish explicit, implicit, pseudo, and agentic feedback;
- formulate and apply query reformulation rules—Rocchio (text and normalized embedding space), Ide Regular, and Ide Dec-Hi—and explain why positive/negative asymmetry favors keeping $q_0$ and limiting negative push;
- compare the four classical CBIR feedback families (query point movement, MARS/MindReader metric re-weighting, two-class/one-class/linear classification, and PicHunter Bayesian target search) alongside SVM-Active and the exploration–exploitation trade-off;
- explain pseudo feedback and visual re-ranking techniques (Total Recall geometric verification, AQE, $\alpha$QE, DBA, diffusion, and $k$-reciprocal re-ranking) and diagnose query drift;
- evaluate which RF methods execute directly on ANN vector indexes (IVF, PQ, HNSW) versus those requiring a two-stage shortlist re-ranking pipeline;
- place richer interactive paradigms—relative attributes, on-the-fly SBIR, similarity saliency, composed image retrieval, multi-turn dialogue, agentic LMM loops, and VBS/LSC/egocentric video search—along the feedback spectrum;
- evaluate interactive systems properly using residual collections, turn-level metrics, and simulated vs. real user studies, while accounting for filter bubbles, stereotype amplification, and machine unlearning.

**Roadmap.**

1. Foundations: the feedback loop, kinds of feedback, Rocchio and Ide (§1).
2. Classic feedback for image retrieval: four families, MARS, MindReader, PicHunter, SVM-Active (§2).
3. Pseudo feedback and visual re-ranking: Total Recall, AQE, αQE, DBA, diffusion, k-reciprocal (§3).
4. Speed: which methods run on an approximate-nearest-neighbour index (§4).
5. Richer feedback: attributes, sketches, regions, text and composed image retrieval (§5).
6. Conversational and agentic retrieval (§6).
7. Interactive video, lifelog and egocentric search (§7).
8. Beyond retrieval: generation, RAG, implicit feedback (§8).
9. Evaluation, bias and privacy; summary (§9).
10. Python code for the main algorithms (§10, supplementary).

**Before you start:** [[Library/information-retrieval/interactive-search|Lecture 7.1]] (Rocchio, pseudo feedback), [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]] (precision, recall, MAP) and [[Library/information-retrieval/image-encoding|Lecture 6]] (CLIP embeddings, FAISS).

## 1. Foundations of relevance feedback (Part 00)

### 1.1 Definition and motivation

**Relevance feedback (RF)** is any information about which retrieved items are (or are not) what the user wants, fed back to the system so it can revise the query or the ranking and search again **(S3)**. RF transforms retrieval from a one-shot lookup into an iterative loop: **query $\to$ results $\to$ judgement $\to$ better query $\to$ better results** **(S3)**. Crucially, RF does not require the user to know how to *describe* the target, only to *recognise* it when they see it **(S3)**.

Slides categorize RF by **who gives the feedback** **(S3)**:

| Feedback type | Who gives it | Example |
| --- | --- | --- |
| **Explicit** | The user judges | Clicks "relevant" / "not relevant" on thumbnails |
| **Implicit** | Inferred from behaviour | Clicks, dwell time, downloads, skips |
| **Pseudo** | Assumed by the system | Top-$k$ results treated as relevant (Part 02) |
| **Agentic** | Judged by a model | A VLM checks results and requeries (Part 05) |

Feedback forms grow progressively richer along a spectrum: **binary $\to$ graded scores $\to$ relative attributes $\to$ sketches and regions $\to$ text $\to$ dialogue** **(S3)**.

Six motivations explain why RF is needed (citing Salton & Buckley, *JASIS* 1990; Tong & Chang, *ACM MM* 2001) **(S4)**:

1. **Queries are hard to write:** users know what they want, not the exact words or features that retrieve it, so a first query is only a rough guess.
2. **Queries are ambiguous:** a single text query such as `"jaguar"`, `"apple"`, or `"bank"` covers multiple visual meanings; feedback disambiguates which one.
3. **Semantic & vocabulary gap:** captions, tags, and embeddings rarely match a user's mental picture (e.g., `"cosy"`, `"vintage"`, `"like my grandmother's house"`).
4. **Intent is personal:** the same query means different things to different users, and even to the same user across a session.
5. **Recognising is easy:** judging a thumbnail takes roughly one second, making visual feedback cheap compared with rewriting a query.
6. **It works:** classic studies show clear gains after a single feedback round, and in content-based image retrieval (CBIR), SVM-Active outperforms plain query refinement within 3–4 rounds.

### 1.2 The RF loop, text-to-image example, and limitations

Relevance feedback is a **multi-pass dialogue** with the system: after initial results are shown, the user marks some items as relevant or non-relevant, the system reformulates the query and retrieves again, and the process repeats until the user is satisfied or gives up **(S5)**. The key conceptual shift is that **the first query is only a trial run** whose job is to retrieve a few useful items to learn from **(S5)**.

```mermaid
flowchart LR
    U["User"] -->|"1. Query (text, image, sketch)"| Q0["Initial query q0"]
    Q0 --> S["Retrieval system (similarity + index)"]
    DB[("Image collection")] --> S
    S -->|"2. Rank top-K"| R["Ranked results"]
    R -->|"3. Judge (mark check / cross)"| F["User feedback (Dr, Dn)"]
    F -->|"4. Reformulate"| RF["Query reformulation (Rocchio / classifier / Bayes)"]
    RF -->|"5. Revised query q1, q2, ... (anchor q0)"| S
    S -->|"6. Re-rank (repeat from 3)"| RR["Re-ranked results"]
```

Slide 7 formalizes the **five steps** and the division of labor between user and system, along with the notation used throughout the lecture **(S7)**:

| Step | What happens | User | System |
| --- | --- | --- | --- |
| **1** | Initial query $q_0 \to$ ranked list | Gives keywords, an example image, a sketch… | Computes similarity, returns top-$K$ |
| **2** | Judge the results | Marks positives / negatives (may skip many) | Stores sets $D_r$ and $D_n$ |
| **3** | Learn from feedback | — | Updates the query, the weights, or a model |
| **4** | Query again with $q_1$ | — | Re-ranks the whole collection |
| **5** | Repeat or stop | Decides whether results are good enough | May suggest stopping or ask a question |

**Notation (S7):** $q_0$ = initial query; $q_t$ = query after $t$ rounds; $\varphi(\cdot)$ = feature/embedding representation (TF-IDF, BoVW, CLIP…); $D_r, D_n$ = items marked relevant / non-relevant in the current round; $C_r$ = the unknown set of all relevant items in the collection; $N$ = collection size.

In **image retrieval with RF**, the user becomes part of the retrieval loop: the system proposes, the user judges, and the system learns, linking low-level features to the user's high-level concept **(S8)**. Geometrically in feature space, the query "walks" round by round from $q_0$ into the cluster of relevant items (`○`) and away from non-relevant items (`×`) **(S8–S9)**:

- **Round 0 (initial query):** the top-10 dashed region around $q_0$ holds **2** relevant images. The user marks those 2 as relevant (`○`) and nearby misses as non-relevant (`×`) **(S9)**.
- **Round 1 (after feedback):** the query moves to $q_1$ toward the marked positives; top-10 now holds **5** relevant images **(S9)**.
- **Round 2 (after feedback):** $q_2$ sits inside the relevant cluster, yielding **10/10** relevant images, and the user stops **(S9)**.

Thus $\text{Precision}@10$ progresses from $2/10 \to 5/10 \to 10/10$ without the user ever having to describe the target—though as Slide 9 warns, measured on a **residual collection** the true gain is smaller (see Section 9.1) **(S9)**.

**Worked example — Text-to-Image RF in CLIP space (S10–S12):**
Suppose a user enters the text query `"a red vintage car parked by the sea"` in a CLIP text-to-image search over a photo collection and inspects the top-8 thumbnails **(S10)**:

- **Round 0 (S10):** The top-8 thumbnails are: (1) red sports car, city street (`not relevant`); (2) red vintage car, seaside road (`relevant`); (3) red boat in a harbour (`not relevant`); (4) red vintage car, museum (unmarked); (5) blue classic car by the sea (unmarked); (6) grey vintage car, garage (unmarked); (7) beach crowd in red shirts (`not relevant`); (8) red vintage car, coastal cliff (`relevant`). Here $P@8 = 2/8$: CLIP matched single words (`"red"`, `"sea"`, `"car"`) rather than their exact combination. The user marks 2 relevant and 3 non-relevant, leaving 3 unmarked **(S10)**.
- **Round 1 (S11):** Reformulating $q_0$ with Rocchio in CLIP space produces a new top-8: (1) red vintage car, seaside road (`relevant`); (2) red vintage car, coastal cliff (`relevant`); (3) red classic convertible, beach (`relevant`); (4) red vintage car, pier at sunset (`relevant`); (5) red old car, coastal parking (`relevant`); (6) blue classic car by the sea (unmarked); (7) red vintage car, museum (unmarked); (8) red vintage car, forest road (`not relevant`). Now $P@8$ rises from $2/8$ to $5/8$ (residual gain: **3 new relevant** items); boats and crowds disappear, and the user can run another round marking the forest road as non-relevant **(S11)**.
- **Inside CLIP space (S12):** Initially $q_0$ (text) sits *between* several clusters (`red boats`, `crowds in red`, `sports cars in the city`, and `vintage red cars by the sea`). Applying normalized Rocchio:

$$
q_1 = \operatorname{normalize}\!\left(1\cdot q_0 + 0.75\cdot \operatorname{mean}(\varphi(D_r)) - 0.15\cdot \operatorname{mean}(\varphi(D_n))\right)
$$

pulls $q_1$ into the `vintage red cars by the sea` cluster while pushing away from boats, crowds, and city sports cars. Because text and images share one embedding space, **image feedback directly corrects a text query** **(S12)**.

Slide 13 summarizes **eight limitations of relevance feedback** and previews where each mitigation appears later in the lecture **(S13)**:

| Limitation | Why it happens | Mitigation (lecture part) |
| --- | --- | --- |
| **User effort & fatigue** | Marking costs time; many users skip it | Implicit or pseudo feedback; fewer, smarter questions (Parts 2, 5, 7) |
| **Cold start** | No relevant item on the first page: only negatives available | Better first query (text, sketch, example image); diverse first page |
| **Few, noisy labels** | Handful of judgements in high-dimensional space; inconsistent users | Regularisation, keep $q_0$ as anchor, Bayesian updates (Part 1) |
| **Query drift & local convergence** | Query follows misleading items; results become uniform | Verification, $\alpha$QE weights, diversity (Parts 1–2) |
| **Binary labels say little** | "Relevant" does not say *which* aspect was right | Attributes, regions, text, dialogue (Parts 4–5) |
| **Latency** | Every round re-queries the collection | ANN indexes, two-stage re-ranking (Part 3) |
| **Opacity** | Users do not see why results changed | Similarity saliency, explanations (Part 4) |
| **Evaluation inflation & privacy** | Marked items inflate precision; logs are personal | Residual evaluation; privacy-aware logging (Part 8) |

Images suit RF far better than text documents because judging a thumbnail takes ~1 second rather than minutes of reading: a grid of **20–50 thumbnails** yields many cheap judgements, and visual perception is subjective—illustrated by Rui et al. (*IEEE TCSVT* 1998), where deciding whether texture `(b)` or `(c)` is "closer" to `(a)` depends on the user—so no single fixed similarity metric fits everyone **(S14)**.

### 1.3 Query reformulation: text, bag of visual words, and dense embeddings

Query reformulation combines two basic operations **(S15)**:

1. **Term reweighting:** raise the weight of components frequent in relevant items and lower those frequent in non-relevant items.
2. **Query expansion:** add components not present in $q_0$ that appear in relevant items.

Vector algebra performs both simultaneously: add relevant vectors and subtract non-relevant ones **(S15)**. Slide 15 reproduces Salton & Buckley's (*JASIS* 1990, Fig. 1) 2-D vector illustration: moving $Q_0 = \text{"retrieval of information"} = (0.7, 0.3)$ halfway toward $D_1 = \text{"information science"} = (0.2, 0.8)$ yields $Q' = \frac{1}{2}Q_0 + \frac{1}{2}D_1 = (0.45, 0.55)$, while moving toward $D_2 = \text{"retrieval systems"} = (0.9, 0.1)$ yields $Q'' = \frac{1}{2}Q_0 + \frac{1}{2}D_2 = (0.80, 0.20)$ **(S15)**.

**Worked text example — `"jaguar"`, the car (S16):**
Over the 4-term vocabulary $[\text{jaguar}, \text{car}, \text{speed}, \text{animal}]$ with initial query $q_0 = (1, 0, 0, 0)$ **(S16)**:

| Vector | `jaguar` | `car` | `speed` | `animal` | Meaning |
| --- | --- | --- | --- | --- | --- |
| $q_0$ | $1$ | $0$ | $0$ | $0$ | Original query |
| $d_1$ (relevant) | $0.5$ | $0.8$ | $0.3$ | $0$ | Article about Jaguar cars |
| $d_2$ (non-relevant) | $0.6$ | $0$ | $0.2$ | $0.9$ | Article about the big cat |
| $q_0 + d_1 - d_2$ | $0.9$ | $0.8$ | $0.1$ | $-0.9$ | New query |

Here `"jaguar"` is reweighted slightly downward ($1 \to 0.9$), `"car"` ($0 \to 0.8$) and `"speed"` ($0 \to 0.1$) are expanded into the query, and `"animal"` becomes $-0.9$—which in text retrieval is usually clipped to $0$ **(S16)**.

**Bag of visual words (BoVW) version (S17):** When each image is a TF-IDF histogram over visual words (clusters of local descriptors such as SIFT), the same two operations carry over: *reweighting* boosts visual words stable across relevant images (e.g., window corners of the same building) while downweighting background words (sky, leaves), and *visual query expansion* adds visual words from relevant images—including parts of the object not visible in the original query, such as another façade (Chum et al., *Total Recall*, *ICCV* 2007, Part 02) **(S17)**.

**Dense embedding (CNN / CLIP) version (S18):** With dense embeddings, reformulation becomes geometry **(S18)**:

| Operation | Text (TF-IDF) | Images (CNN / CLIP embedding) |
| --- | --- | --- |
| **Reweighting** | Change the weight of each term | Weight dimensions or learn a new metric (MARS, MindReader) |
| **Expansion** | Add new terms to the query | Move the query vector towards relevant images (Rocchio, $\alpha$QE) |
| **Multi-query** | OR several queries | Keep $q_0$ and every positive as separate queries; fuse scores by `max` or `mean` |

Slide 18 highlights a crucial distinction: **averaging is not the same as fusing** **(S18)**. If the user marks both `"beach at sunset"` and `"beach with a boat"`, their mean vector may land in a region where neither concept lives, whereas **max-fusion** still retrieves both modes and should be used when positives are multi-modal **(S18)**.

### 1.4 The optimal query, Rocchio, and Ide variants

If the full set of relevant items $C_r$ were known in advance, the **optimal query** (maximizing separation between relevant and non-relevant centroids) is the difference of centroids **(S19)**:

$$
q_{\text{opt}} = \frac{1}{|C_r|} \sum_{d \in C_r} \varphi(d) - \frac{1}{N - |C_r|} \sum_{d \notin C_r} \varphi(d)
$$

This formula is purely theoretical because $C_r$ is exactly what we are searching for, and it carries a hidden assumption that relevant items cluster around a single point—which often fails for images due to multiple modes and heterogeneous negatives **(S19)**. Practical rules approximate $q_{\text{opt}}$ from the small judged sets $D_r, D_n$ while keeping $q_0$ as an anchor **(S19)**.

**Standard Rocchio (S20; Manning, Raghavan & Schütze, Ch. 9):**

$$
q_m = \alpha q_0 + \beta \frac{1}{|D_r|} \sum_{d \in D_r} \varphi(d) - \gamma \frac{1}{|D_n|} \sum_{d \in D_n} \varphi(d)
$$

- $\alpha$ controls trust in the original query $q_0$ (keep large when few items are marked) **(S20)**;
- $\beta$ controls pull toward the relevant centroid (increase with many reliable positives) **(S20)**;
- $\gamma$ controls push away from the non-relevant centroid (keep much smaller than $\beta$; some systems set $\gamma = 0$) **(S20)**.

Reasonable starting values are $\alpha = 1$, $\beta = 0.75$, $\gamma = 0.15$; positive feedback is worth much more than negative feedback, and in text retrieval any resulting negative term weights are clipped to $0$ **(S20)**.

**Rocchio for image embeddings (S21):**

$$
q' = \alpha q_0 + \beta\,\operatorname{mean}(\varphi(D_r)) - \gamma\,\operatorname{mean}(\varphi(D_n)), \qquad q' \leftarrow \frac{q'}{\|q'\|}
$$

Four differences matter in dense embedding spaces **(S21)**:
1. **Normalise:** under cosine similarity only direction matters, so $\alpha, \beta, \gamma$ control the *rotation* of $q$ on the unit hypersphere.
2. **No clipping:** dense embeddings naturally have negative coordinates, so the text rule "set negatives to 0" does not apply.
3. **Cross-modal:** in CLIP, $q_0$ can be text while $D_r, D_n$ are images.
4. **A linear classifier:** $\operatorname{score}(x) = q' \cdot x$ is a nearest-centroid linear classifier, bridging directly to "RF as classification" in Part 01.

**Ide's variants (S22; Salton & Buckley, *JASIS* 1990, Table 3):** Instead of averaging $D_r$ and $D_n$, Ide uses **sums**:

- **Ide Regular:**

$$
q_m = \alpha q_0 + \beta \sum_{d \in D_r} \varphi(d) - \gamma \sum_{d \in D_n} \varphi(d)
$$

Because it sums rather than averages, the more images are marked, the further the query moves—useful with plentiful reliable feedback, risky with careless negatives **(S22)**.

- **Ide Dec-Hi:**

$$
q_m = \alpha q_0 + \beta \sum_{d \in D_r} \varphi(d) - \gamma \varphi(d_{\text{top-nonrel}})
$$

All positives are added, but **only the highest-ranked non-relevant item** $d_{\text{top-nonrel}}$ is subtracted **(S22)**.

**Why only one negative? (S23):** Relevant items resemble each other in the same way, whereas non-relevant items are non-relevant in many different ways—their mean is a noisy vector pointing nowhere **(S23)**. The top-ranked negative is the system's **worst mistake** (most similar to the query yet wrong), so pushing away from it helps most. Some studies found Ide Dec-Hi the most effective—or at least most consistent—variant, though many empirical comparisons were inconclusive; for images this positive/negative asymmetry is even stronger **(S23)**.

Finally, Slide 24 maps the three classic objections to RF (reluctance, long queries/computation, opacity) to multimedia answers across the rest of the deck: cheap thumbnail clicks / implicit / pseudo feedback (Parts 2, 7), fixed-size embeddings + ANN indexes (Part 3), and similarity saliency / VLM explanations (Part 4) **(S24)**.

> [!question]- Check yourself — foundations
> - Name the four kinds of feedback. *Explicit (the user marks results), implicit (clicks, dwell time), pseudo (assume the top results are relevant), agentic (a model gives the feedback) (S3–S7).*
> - Why does Ide Dec-Hi subtract only one negative? *Non-relevant items are scattered in many directions, so their average means little; the single worst mistake (the highest-ranked negative) is the most informative (S19–S24).*
> - Why is averaging two different positive examples risky? *If they are two different "modes" (beach at sunset, beach with a boat), their average can fall between them, near neither; max-fusion of two queries keeps both (S18).*

## 2. Classic relevance feedback for content-based retrieval (Part 01)

### 2.1 Motivation and four RF families

Multimedia needs relevance feedback because of the **semantic gap** (low-level colour, texture, or embeddings vs. high-level user concepts), **subjectivity** (one user cares about water colour, another about composition), **difficulty stating queries** (MindReader's example: a user wants sunset photos, whereas a QBIC-style interface forces manual tuning of colour, shape, and texture weights), and **cheap feedback** across multiple rounds **(S26)** (citing Rui et al., *IEEE TCSVT* 1998; Ishikawa, Subramanya & Faloutsos, *VLDB* 1998; Zhou & Huang, *Multimedia Systems* 2003).

Slide 27 organizes classical CBIR feedback into **four families** **(S27)**:

| Family | Idea | Example |
| --- | --- | --- |
| **Query point movement** | Move the query towards positives, away from negatives | Rocchio, Ide (Part 00) |
| **Re-weighting / metric learning** | Change the distance: stable dimensions on positives matter more | MARS, MindReader |
| **RF as classification** | Learn a relevant / non-relevant model from a few labels | SVM, one-class, logistic regression on CLIP |
| **Probabilistic / Bayesian** | Track $P(\text{image is the target} \mid \text{history})$; update after each click | PicHunter |

Conceptually: move the point $\cdot$ reshape the region (sphere $\to$ ellipse) $\cdot$ replace the measure by a model $\cdot$ change the question from "most similar" to "most likely target" **(S27)**.

### 2.2 Feature re-weighting and metric learning: MARS and MindReader

**MARS (Rui et al., *IEEE TCSVT* 1998, Fig. 2) (S28):** Features are organized hierarchically from **object $\to$ feature types (colour, texture, shape) $\to$ representations $\to$ components**, each with its own weight. Given positive examples, MARS sets each component weight inversely proportional to its standard deviation over the positive set:

$$
w_i \propto \frac{1}{\sigma_i}
$$

where $\sigma_i$ is the standard deviation of component $i$ over the positive images **(S28)**. For example, if five positives are all reddish but have different shapes, colour variance is small so colour weight grows while shape weight shrinks—inferring that the user cares about colour **(S28)**.

**MindReader (Ishikawa, Subramanya & Faloutsos, *VLDB* 1998) (S29):** Users supply several examples (optionally with "goodness" scores), and MindReader learns both which attributes matter and how they correlate via a quadratic (Mahalanobis-style) distance:

$$
d(x, q) = (x - q)^\top M (x - q)
$$

- **Euclidean distance** corresponds to $M = I$ (**sphere**) **(S29)**;
- **MARS** corresponds to a **diagonal $M$** (**axis-aligned ellipse**) **(S29)**;
- **MindReader** learns a **full symmetric matrix $M$** (**rotated ellipse**), capturing "diagonal" correlated queries such as *mildly overweight* (weight/height ratio), making it a direct ancestor of deep metric learning **(S29)**.

### 2.3 RF as classification and Bayesian target search (PicHunter)

Treating each feedback round as a tiny supervised learning problem yields three options **(S30)**:

1. **Two-class classification:** train an SVM or logistic regression with $D_r$ positive and $D_n$ negative, and rank candidates by the decision value.
2. **One-class classification:** model only the positive region (e.g., one-class SVM or a Gaussian), treating everything outside as non-relevant—matching the fact that negatives have no shared structure.
3. **Modern linear probe on CLIP:** $L_2$-regularized logistic regression on a few dozen labeled images trains in milliseconds and remains ANN-friendly because scoring reduces to a dot product $\operatorname{score}(x) = w^\top x$. Rocchio is simply the special case where $w$ is a weighted difference of centroids, whereas a classifier learns $w$ directly **(S30)**.

**PicHunter: Bayesian target search (Cox et al., *ICPR* 1996 / *IEEE TIP* 2000) (S31):** Instead of searching for a region around a query vector, PicHunter maintains a posterior probability distribution over which database image $x$ is the user's hidden target $T$, given the full interaction history $H_t$ of displayed screens $D_1, \dots, D_t$ and user actions $A_1, \dots, A_t$:

$$
P(T = x \mid H_t) \propto P(A_t \mid T = x, D_t) \cdot P(T = x \mid H_{t-1})
$$

To compute the likelihood $P(A_t \mid T = x, D_t)$ ("if the target were $x$, which image on screen $D$ would the user pick?"), a simple teaching user model uses a **softmin over distances** **(S31)**:

$$
P(\text{pick } d_i \mid T = x, D) = \frac{\exp(-\operatorname{dist}(d_i, x) / \sigma)}{\sum_j \exp(-\operatorname{dist}(d_j, x) / \sigma)}
$$

Key properties of PicHunter **(S31)**:
- it uses the **whole history**, not just the last round;
- user mistakes only **lower** probabilities rather than permanently deleting candidate images;
- it behaves like a continuous **"20 questions"** game where the posterior narrows each round;
- the system must also choose *what to display*: the likeliest images, or the most informative ones.

> [!note] Supplementary — PicHunter display selection and softmin temperature $\sigma$
> In the softmin likelihood, $\sigma > 0$ models user noise: small $\sigma$ makes the user nearly deterministic (picking the displayed image closest to $x$), whereas large $\sigma$ tolerates noisy clicks without collapsing probabilities to zero. Displaying the *most informative* images (minimizing expected posterior entropy) anticipates active learning (Section 2.4) and conversational question selection (Section 6.4).

### 2.4 Active learning (SVM-Active) and the exploration–exploitation tension

**SVM-Active (Tong & Chang, *ACM MM* 2001) (S32):** Rather than passively waiting for labels on top results, SVM-Active asks the user about the images the classifier is **least sure of** **(S32)**:

1. Train an SVM on the currently labelled images.
2. Show the $K$ unlabelled images **closest to the separating hyperplane** for labelling.
3. Add the new labels, retrain, and repeat.
4. When the user stops, return the images **farthest on the positive side** of the hyperplane.

Geometrically, each label cuts the **version space** (the space of classifiers consistent with all labels so far), and the SVM sits at the center of the largest inscribed sphere **(S32)**. Labelling points near the boundary bisects and shrinks the version space the fastest, whereas labelling an obvious positive teaches almost nothing; Tong & Chang report higher accuracy than traditional query refinement after only 3–4 rounds **(S32)**.

**Exploration vs. exploitation (S33):** Active learning exposes a fundamental user-interface tension:

- **Exploration:** show uncertain boundary images—the model learns fast, *but the screen looks "wrong" to the user* **(S33)**.
- **Exploitation:** show the highest-scoring images—the user is happy, *but the model learns little* **(S33)**.

A common compromise is to **split the screen**: part best results (exploitation), part informative questions (exploration)—a tension that recurs in Part 05 (which question to ask) and Part 06 (SOM-Hunter's map display) **(S33)**.

Finally, Zhou & Huang (*Multimedia Systems* 2003) identify **three structural difficulties** of image RF **(S34)**:
1. **Small sample:** a handful of labels in hundreds or thousands of dimensions easily overfits (remedies: strong regularization, linear models, $q_0$ as prior via $\alpha$).
2. **Asymmetry:** positives are alike while negatives differ in every way, making a single negative cluster assumption wrong (hence Ide Dec-Hi and one-class models).
3. **Imbalance & long-term memory:** far fewer positives than negatives require class weighting, while logs across many sessions can be accumulated because images frequently co-marked as relevant are likely related.

> [!question]- Check yourself — classic CBIR feedback
> Match each family to its idea: query point movement, MARS / MindReader, classification (SVM), PicHunter. *Move the query towards positives; re-weight the features / learn a distance matrix (diagonal for MARS, full for MindReader); train a classifier that separates positives from negatives; keep a probability for every image being the target and update it with Bayes' rule after each answer (S26–S31).* What does SVM-Active show the user? *The images closest to the decision boundary, where an answer teaches the most (exploration), rather than the current best (S32–S34).*

## 3. Pseudo feedback and visual re-ranking (Part 02)

### 3.1 Pseudo / blind feedback and Total Recall

**Pseudo (or blind) relevance feedback** assumes the top-$m$ initially retrieved results are positive and reformulates the query *without any user input* **(S36)**. In text IR, pseudo-RF improves TREC ad-hoc retrieval and works better when top documents must satisfy extra constraints; its primary hazard is **query drift** (e.g., querying `"copper mines"` when top results are all about Chile causes the expanded query to drift toward Chile) **(S36)**.

In visual retrieval, Slide 36 outlines four progressive mechanisms **(S36)**:
1. Extra constraints $\to$ **spatial verification**;
2. Averaging top results $\to$ **AQE, $\alpha$QE, DBA**;
3. Learned aggregation $\to$ **LAttQE**;
4. Global manifold/graph structure $\to$ **diffusion, $k$-reciprocal re-ranking**.

**Total Recall (Chum, Philbin, Sivic, Isard & Zisserman, *ICCV* 2007, Fig. 1) (S37):** Total Recall performs query expansion with **geometric verification** over BoVW histograms **(S37)**:
1. Query with an image region and rank by TF-IDF over visual words.
2. **Spatial verification:** estimate a geometric transform (via RANSAC) between the query and each top result, keeping only results with enough geometric inliers.
3. Build an expanded query from the **verified** results (via average QE, transitive closure, or multi-resolution expansion) and re-query.

Here, geometry plays the exact role of "extra constraints" before expansion **(S37)**.

### 3.2 AQE, $\alpha$QE, DBA, and stopping query drift

On global CNN embeddings (such as GeM-pooled descriptors trained with contrastive loss without human labels; Radenović, Tolias & Chum, *TPAMI* 2019), query expansion averages top-$k$ embeddings **(S38)**:

- **Average Query Expansion (AQE):**

$$
q' = \operatorname{normalise}\!\left(q + \sum_{i=1}^{k} x_i\right)
$$

- **$\alpha$-weighted Query Expansion ($\alpha$QE):** weights each top-$k$ neighbor by its similarity raised to power $\alpha$ so near-duplicates are trusted more than marginal hits **(S38)**:

$$
q' = \operatorname{normalise}\!\left(q + \sum_{i=1}^{k} \operatorname{sim}(q, x_i)^{\alpha} \cdot x_i\right)
$$

Setting $\alpha = 0$ recovers AQE; $\alpha$QE is effectively Rocchio with an automatic positive weight $\beta$ and $\gamma = 0$ **(S38)**.

- **Database-side Augmentation (DBA):** applies the same weighted neighbor averaging to *every database vector* with its nearest neighbors **offline** before any query arrives **(S38)**.

Slide 39 (numbered `2.5` on the slide; `2.4` is omitted in the deck's numbering) lists five remedies for **visual query drift**—such as querying an old building whose top-5 share blue sky and camera angle with a *different* building, pulling the next round toward `"blue-sky photos"` so drift amplifies itself **(S39)**:

| Remedy | Idea |
| --- | --- |
| **Verify before expanding** | Spatial verification, a similarity threshold, or a VLM check |
| **Weight by confidence** | $\alpha$QE: weakly similar results contribute little |
| **Keep the $q_0$ anchor** | Always retain a large $q_0$ term (like $\alpha$ in Rocchio) |
| **Use two-way structure** | Expand only with images that are $k$-reciprocal with the query |
| **Add real feedback** | A few user clicks re-anchor the direction |

Slide 39 ends with a sharp structural contrast: **QE changes the query; DBA changes the database; diffusion and $k$-reciprocal re-ranking change the similarity measure** **(S39)**.

> [!note] Supplementary — LAttQE, diffusion, and $k$-reciprocal re-ranking (mentioned on S35–S36, S39, S43, S84)
> Although the slides name **LAttQE**, **diffusion**, and **$k$-reciprocal re-ranking** in the Part 02 roadmap and summary tables without dedicated formula slides, their standard definitions clarify why they behave differently from QE/DBA:
> - **LAttQE (Learned Attention Query Expansion):** instead of a fixed heuristic weight $\operatorname{sim}(q, x_i)^\alpha$, a lightweight self-attention module learns how to aggregate the query and its top-$k$ neighbors into a refined descriptor.
> - **Diffusion:** builds a precomputed $k$-NN affinity graph over the database and propagates similarity along graph paths (random walks / manifold ranking), allowing two images of the same object to score highly via intermediate bridge images even if their direct cosine similarity is modest.
> - **$k$-reciprocal re-ranking:** treats $x$ as a trustworthy neighbor of $q$ only if both appear in each other's top-$k$ lists ($x \in \text{NN}_k(q)$ and $q \in \text{NN}_k(x)$), then compares Jaccard overlap of expanded reciprocal neighbor sets. This suppresses one-way "hub" false positives that cause drift.

> [!question]- Check yourself — pseudo feedback and re-ranking
> What does each method change: query expansion (AQE / αQE), DBA, diffusion / k-reciprocal? *QE changes the **query** (average it with its top results; αQE weights them by similarity); DBA changes the **database vectors** offline; diffusion and k-reciprocal change the **similarity** using a neighbour graph (S36–S40).* How can query drift be stopped? *Verify the top results geometrically before using them (Total Recall), use few and well-weighted neighbours (S36–S40).*

## 4. Speed: closing the loop in under a second (Part 03)

Interactive search fails if a round stalls—Slide 43 notes that **one 5-second round loses the user**, so teams must measure **p95 latency** **(S43)**. Approximate nearest-neighbor (ANN) indexes keep each round fast **(S41)**:

| Family | Idea | Key parameters |
| --- | --- | --- |
| **IVF (inverted file)** | Coarse $k$-means clustering; search only the nearest few clusters | `#clusters`, `nprobe` |
| **PQ (product quantization)** | Split vectors into $m$ sub-vectors, quantise each with a small codebook; distances via lookup tables | $m$, bits per sub-vector |
| **HNSW** | Multi-layer proximity graph, like a skip list; greedy search from top layer down | $M$, `efConstruction`, `efSearch` |
| **GPU (FAISS)** | Parallel $k$-selection, brute force and IVF-PQ on GPUs | GPU memory |

As a scale benchmark, FAISS builds a high-accuracy $k$-NN graph on **95 million YFCC100M images in 35 minutes on 4 GPUs** (Johnson, Douze & Jégou, 2017) **(S41)**. Slide 42 displays Malkov & Yashunin's HNSW diagram: greedy routing descends from sparse top layers with large characteristic radius to the dense base layer (`Layer=0`), while a neighbor-selection heuristic retains long-range links across clusters (`Cluster 1` to `Cluster 2`) so the graph stays connected **(S42)**.

**Design consequences for feedback algorithms (S43):** Not every RF method can run directly inside an ANN index **(S43)**:

| RF method | Produces one vector? | Direct ANN? | Note |
| --- | --- | --- | --- |
| **Rocchio / Ide / $\alpha$QE** | Yes | Yes | Each round is a new ANN query |
| **Linear classifier ($w^\top x + b$)** | Yes ($w$) | Yes: maximum inner-product search (MIPS) | Best fit for modern RF |
| **Re-weighting (diagonal $M$)** | Yes, after rescaling axes | If query and data are rescaled; else re-rank | Full $M$ needs a linear transform |
| **Kernel SVM, non-linear models** | No | No | Apply to top few hundred only |
| **Diffusion, $k$-reciprocal** | No | No | Precomputed graph; re-rank a short list |
| **PicHunter (Bayes)** | No | No | Update beliefs on a shrinking candidate set |

Three practical architectural rules follow **(S43)**:
1. **Two stages:** ANN retrieves thousands of candidates; expensive non-linear or graph models re-rank only that shortlist.
2. **Shrink:** keep the previous round's candidates and merge them with new ANN hits.
3. **Measure p95:** design for tail latency under a second.

```mermaid
flowchart LR
    Q["Updated query q_t or linear weights w"] --> ANN["Stage 1: ANN index (IVF-PQ / HNSW / MIPS)"]
    ANN -->|"Top-K shortlist (e.g., 1,000 items)"| MERGE["Merge with previous round candidates"]
    MERGE --> RERANK["Stage 2: Expensive re-ranker (Kernel SVM / Diffusion / k-reciprocal / Bayes)"]
    RERANK -->|"Top 20–50 thumbnails (< 1s p95)"| UI["User display"]
```

> [!question]- Check yourself — speed
> Which feedback methods can run directly on an ANN index (IVF, PQ, HNSW), and which need a two-stage shortlist? *Methods that output one query vector (Rocchio, αQE, a linear probe) run directly on the index; non-linear SVMs, diffusion, k-reciprocal and PicHunter need a shortlist that is then re-ranked (S41–S43).*

## 5. Richer feedback: attributes, sketches, regions, and text (Part 04)

One binary bit per image carries very little information; users want to say *"like this, but…"* **(S44)**. Slide 45 arranges richer feedback along an expressive ladder: **Binary (relevant/not) $\to$ Relative attribute $\to$ Sketch strokes $\to$ Region of interest $\to$ Free text (CIR) $\to$ Dialogue (Part 05)** **(S45)**.

### 5.1 Relative attributes, sketches, and spatial explanations

- **Relative attributes — WhittleSearch (Kovashka, Parikh & Grauman, *CVPR* 2012, Fig. 1) (S46):** A ranking function $r_m(x) = w_m^\top x$ is learned per attribute $m$ using RankSVM on ordered pairs. User feedback such as *"more formal than these"* or *"shinier than these"* becomes an inequality constraint $r_m(x) > r_m(x_{\text{ref}})$ **(S46)**. Images are ranked by how many constraints they satisfy, progressively whittling the candidate set—achieving faster, more accurate search than binary feedback, and inspiring active learning over `(image, attribute)` pairs **(S46)**.
- **On-the-fly sketch feedback (Bhunia et al., *CVPR* 2020, Figs. 1–2) (S47–S48):** Instead of waiting for a completed sketch, the system queries **after every stroke** with the goal of placing the target photo near the top using the fewest strokes, trained via reinforcement learning with a rank-based reward over the entire drawing episode **(S47)**. Unlike static sketch-based image retrieval (SBIR), sketching becomes an interactive process: in Fig. 1, at **55% of the sketch** the on-the-fly model already finds the target shoe in top-5, and Fig. 2 shows true-match ranks dropping rapidly across drawing progress ($44 \to 11 \to 2 \to 3 \to 2 \to 1$ vs. baseline $97 \to 79 \to 36 \to 27 \to 31 \to 18 \to 8 \to 3 \to 1$), sharply lifting `1/Rank` and `Ranking Percentile` early **(S47–S48)**.
- **Regions and similarity explanations (Stylianou, Souvenir & Pless, *WACV* 2019, Fig. 1) (S49):** With pooled deep embeddings, overall image similarity decomposes into contributions from pairs of spatial locations, producing a **heat map** showing *which region* drove a match and enabling object- or region-based queries **(S49)**. Modern equivalents use CLIP/BLIP attention maps or a VLM explaining matches in words—letting users give targeted feedback when they see where the system misunderstood, directly answering Part 00's opacity objection **(S49)**.

### 5.2 Text feedback and Composed Image Retrieval (CIR)

**Composed image retrieval (CIR)** compresses relevance feedback into a single sentence: $\text{Query} = (I_{\text{ref}}, T_{\text{mod}}) \to I_{\text{target}}$ **(S50)**. The reference image $I_{\text{ref}}$ acts as an *approximate positive*, while the modification text $T_{\text{mod}}$ (e.g., *"Make it red, remove the collar"* in Fashion IQ, Wu et al., *CVPR* 2021) explicitly states the **direction of change** that Rocchio otherwise has to guess from positives and negatives **(S50)**.

Slide 51 surveys five main CIR method families **(S51)**:

| Family | Idea | Example |
| --- | --- | --- |
| **Learned composition (supervised)** | Learn $f(I_{\text{ref}}, T_{\text{mod}})$ close to the target embedding | **TIRG** (Vo et al., *CVPR* 2019): text modifies image features via gated residual in image space |
| **Composition on CLIP** | Task-oriented fine-tuning of CLIP, then a learned Combiner | **CLIP4Cir** (Baldrati et al., *CVPRW* 2022) |
| **Zero-shot: textual inversion** | Map the reference image to a pseudo-word; fill it into the sentence | **Pic2Word** (Saito et al., *CVPR* 2023), **SEARLE** (Baldrati et al., *ICCV* 2023) |
| **Training-free via language** | VLM captions $\to$ LLM edits the caption $\to$ text-to-image search | **CIReVL** (Karthik et al., *ICLR* 2024) |
| **Diffusion in embedding space** | CIR as conditional editing of the reference embedding | **CompoDiff** (Gu et al., *TMLR* 2024) |

Three recent methods are unpacked visually **(S52–S54)**:

- **Pic2Word (Saito et al., *CVPR* 2023, Fig. 2) (S52):** A mapping network $f_M$ is trained **using images only** (via contrastive loss between frozen visual feature $v$ and frozen text feature $p$ of `"A photo of [s]"`). At query time, the mapped pseudo-token fills a prompt such as `"a photo of [token], in a pool"` through the frozen text encoder to search the image index **(S52)**.
- **CIReVL (Karthik, Roth, Mancini & Akata, *ICLR* 2024, Fig. 1) (S53):** An image captioner produces $c_q = \Psi_C(Q)$ (e.g., *"There are two teddy bears sitting on the sidewalk"*), an LLM modifies it using prompt $p$ and modifier $t$ into $c_q^t = \Psi_R(p \circ c_q \circ t)$ (*"One teddy bear, bigger in size, sits next to a trash can on the sidewalk"*), and a frozen CLIP retriever returns:

$$
I_q^t = \arg\max_{I \in \mathcal{D}} \frac{\Psi_I(I)^\top \Psi_T(c_q^t)}{\|\Psi_I(I)\| \cdot \|\Psi_T(c_q^t)\|}
$$

Every intermediate step is readable text and every module can be swapped without training, though a detail missed by the captioner cannot be recovered by the LLM **(S53)**.
- **CompoDiff (Gu et al., *TMLR* 2024, Fig. 1) (S54):** Treats CIR as editing the reference embedding with a latent diffusion model trained on **SynthTriplets18M** (18.8 million synthetic triplets). Crucially, it supports **negative text** (e.g., `-"France"`, `-"Multiple Balloon"`) and **spatial masks** $c_M$, expressing both *"want"* and *"don't want"* in the spirit of RF **(S54)**.

## 6. Conversational and agentic retrieval (Part 05)

### 6.1 Dialog-based retrieval and Drill-down

**Dialog-based Interactive Image Retrieval (Guo et al., *NeurIPS* 2018, Figs. 1–2) (S56–S57):** Compared with 1-bit relevance feedback (`Negative`/`Positive`) or fixed-vocabulary relative attributes (`More open`), dialog feedback lets users respond in natural language (e.g., *"Unlike the provided image, the one I want has an open back design with suede texture"*) **(S56)**. Inside the dialog manager **(S57)**:
- a **Response Encoder** merges the candidate image $a_t$ (image CNN + MLP) and user text $o_t$ (text encoder) into a single vector $x_t$;
- a **State Tracker** (GRU + MLP) integrates turns into a query state vector $s_t$;
- a **Candidate Generator** retrieves nearest neighbors ($K$-NNs) via stochastic sampling (training) or greedy sampling (testing), trained end-to-end with **reinforcement learning** rewarding rank improvement using a **user simulator** (a relative captioner) to avoid costly human dialogues **(S57)**.

**Drill-down (Tan et al., *NeurIPS* 2019, Fig. 1) (S58):** For complex scenes, each turn adds a phrase describing one region or object ($U_1$: *"A group of people posing in the pic"*, $U_2$: *"They are standing in a park"*, $U_3$: *"There is a bride among them"*). Instead of averaging every turn into one vector—which loses multi-modal details, echoing Part 00's warning—Drill-down keeps **several state vectors**, each free to track part of the scene **(S58)**.

### 6.2 LLMs as questioners: ChatIR, PlugIR, and design questions

- **ChatIR (Levy, Ben-Ari, Darshan & Lischinski, *NeurIPS* 2023, Fig. 1) (S59):** Reverses initiative so the **system asks** and the user answers: an LLM **Questioner** $G$ generates clarifying questions (e.g., *"what color is the light?"*, *"what time of day?"*, *"how many lanes?"*) conditioned on the dialogue history, while an image retriever $F$ updates the search. Evaluated with a VLM answerer that sees the ground-truth image, ChatIR achieves **over 78% success after 5 rounds in a 50K-image pool** **(S59)**.
- **PlugIR (Lee et al., *ACL* 2024, Fig. 1) (S60):** Requires **no fine-tuning**: a **Reconstructor** reformulates dialogue context $C_t$ into a clean caption-like query $D_t$ for an off-the-shelf retriever; a **Questioner + Filter** extract candidate information and ask questions grounded in current candidates while filtering redundant questions; and the **BRI** metric evaluates ranking quality integrated across the entire multi-turn dialogue **(S60)**.

Slide 61 frames three core **design questions** for conversational retrieval **(S61)**:

$$
Q^* = \arg\max_Q \left[ H(T) - \sum_a P(a \mid Q) \cdot H(T \mid Q, a) \right]
$$

1. **What to ask:** choose the question $Q^*$ maximizing **expected information gain** about target $T$—splitting candidates evenly like "20 questions" and like SVM-Active picking boundary images **(S61)**.
2. **What to show:** balance best-ranked images against diverse images (diversity reveals where the system misunderstands) **(S61)**.
3. **When to stop:** stop when the expected information gain of the next question is worth less than the user's effort **(S61)**.

Risks include asking questions a real user cannot answer (*"how many letters are in the logo?"*) and simulators where a VLM answerer is far more patient than a human **(S61)**.

### 6.3 Agentic search: MMSearch

**MMSearch (Jiang et al., *ICLR* 2025, Figs. 1–2) (S62–S63):** Benchmarks large multimodal models (LMMs) as search engines using **300 hand-collected queries across 14 subfields** spanning **latest news** and **rare knowledge** (chosen to avoid training-data memorization) **(S62)**. GPT-4o with the `MMSearch-Engine` pipeline outperformed Perplexity Pro end-to-end, though error analysis shows LMMs still struggle **(S62)**. Crucially, the agent runs the relevance feedback loop itself across three rounds **(S63)**:

| Pipeline step | What the LMM agent does | Concept from this lecture |
| --- | --- | --- |
| **Round 1: Requery** | Inspects input image/query + Google Lens screenshot, writes revised search query | Query reformulation (Part 00) |
| **Round 2: Rerank** | Inspects top-$K$ brief search snippets/thumbnails and selects `<Website 2>` | Re-ranking (Part 02) |
| **Round 3: Summarization** | Crawls slim screenshot + relevant content and synthesizes final answer | Pseudo feedback, judged by a model |

## 7. Interactive video, lifelog, and egocentric memory search (Part 06)

For video, interaction is not optional: there are **thousands of shots per hour** (a single query almost never puts the right moment at rank 1), human memory is **fragmentary** (*"A man in a red shirt, then the scene cuts to a beach"*), and live competitions evaluate both accuracy and speed with humans at the controls **(S65)**.

- **Video Browser Showdown (VBS) (S66):** Benchmarks three tasks under the clock: **Visual KIS** (short clip played $\to$ find exact segment fast), **Textual KIS** (description revealed progressively $\to$ find without seeing), and **AVS** (ad-hoc video search $\to$ find as many matching shots as possible). A key lesson from the 11th VBS (Lokoč et al., *Multimedia Systems* 2023) is that while CLIP-style joint embeddings plus interactive UIs are very strong, **users and how they query still change the outcome**—a good model alone is not enough **(S66)**.
- **Lifelog Search Challenge (LSC) (S67–S68):** Searches months of wearable-camera images plus per-minute metadata (biometrics, location, activity), visual concepts, and OCR across KIS, ad-hoc, and QA tasks, evolving from 2018 concept-and-metadata pipelines to 2024 embeddings and LLMs (Gurrin et al., 2019; Tran et al., *IEEE Access* 2025) **(S67)**. Slide 68 reproduces Table 1 (LSC'20 Task 1): within a **300 s** limit (with wrong submissions penalized), a clue is added every **30 s** (`0s` building a computer Friday morning $\to$ `30s` at a desk $\to$ `60s` blue background $\to$ `90s` manual $\to$ `120s` Chinese posters $\to$ `150s` Dublin City University in 2015)—functioning like repeated rounds of textual feedback **(S68)**.
- **Common interactive video architecture (S69):** Most systems share a five-stage pipeline:
  1. **Offline indexing:** shot detection, keyframes, CLIP embeddings, OCR, ASR, object/colour tags, ANN and text indexes;
  2. **Initial query:** text, example image, sketch, metadata filters (date, channel, on-screen text);
  3. **Temporal query:** *"Event A, then event B"* (noted on S69);
  4. **Browse & feedback:** result grid, SOM map, video context around a keyframe, with positives updating the query via Rocchio, Bayes, or *"more like this"*;
  5. **Submit & log:** interaction logs stored for post-hoc analysis and improvement **(S69)**.

> [!note] Supplementary — SOM-Hunter and temporal queries (mentioned on S33, S69, S84)
> Although the slide after S69 moves straight to Ego4D without a dedicated temporal-query slide, VBS/LSC systems such as **SOM-Hunter** and **Vortex** (listed in S33 and S84) combine a Bayesian belief update over shots (like PicHunter) with a **Self-Organizing Map (SOM)** display that clusters visually diverse candidates on a 2-D grid—directly addressing the exploration–exploitation trade-off. Temporal queries (*"Event A, then event B"*) match ordered pairs of keyframes within a bounded time window $\Delta t$ across adjacent shots.

- **Egocentric and episodic memory (S70–S71):** **Ego4D** (Grauman et al., *CVPR* 2022) collects **3,670 hours** of continuous first-person video from 931 participants across 74 locations in 9 countries **(S70)**. Episodic memory (*"Where did I last see my keys?"*) defines three query types **(S71)**:

| Query type | Input $\to$ output |
| --- | --- |
| **Natural language query (NLQ)** | *"Where was the scissors last?"* $\to$ the time window that answers it |
| **Visual query (VQ)** | A photo of an object $\to$ its most recent appearance, localised in 2-D / 3-D |
| **Moments query (MQ)** | An activity name $\to$ all segments where it happens |

Newer streaming benchmarks such as **S-EMBER** retrieve over a continuous video stream closer to a real smart-glasses assistant, where temporal grounding for smart-glasses memory remains an active research direction **(S71)**.

## 8. Beyond retrieval: generation, RAG, and recommendation (Part 07)

### 8.1 Retrieve or generate, multimodal RAG, and knowledge-based VQA

Slide 73 addresses when to **retrieve** versus when to **generate** **(S73)**:

| Situation | Retrieve or generate? |
| --- | --- |
| Need a real image as evidence (news, legal, medical) | **Retrieve:** a generated image is not evidence |
| Personal images (album, lifelog) | **Retrieve:** no model knows your photos |
| A real product to buy | **Retrieve:** it must point to something that exists |
| Copyright and provenance | **Retrieve:** known author and licence |
| Illustrate an idea that never existed | **Generate** |
| Rare entities, cultural details | **Both:** retrieve references, then generate |

Retrieval makes generation faithful, and editing becomes feedback **(S74)**:
- **Re-Imagen** (Chen, Hu, Saharia & Cohen, *ICLR* 2023) retrieves related `(image, text)` pairs from a multimodal knowledge base and conditions generation via interleaved classifier-free guidance—essential for rare entities and local cultural details (e.g., generating authentic Vietnamese dishes or traditional costumes from real reference images) **(S74)**.
- **Generate-then-retrieve:** generate an "imagined" image from a description and use it as an image query (as CompoDiff does in embedding space) **(S74)**.
- **Editing as feedback:** inpainting or adjusting attributes of a generated image is relevance feedback in generation space **(S74)**.

**Knowledge-based and Encyclopedic VQA (S75–S76):**
- **InfoSeek** (Chen et al., *EMNLP* 2023) targets visual information-seeking questions beyond common sense (e.g., *"Who designed this building?"* $\to$ Antonio Barluzzi, *"Which year was this building constructed?"* $\to$ 1955). While **70.8%** of OK-VQA questions can be answered by average adults without a search engine, this drops to **4.4%** on InfoSeek, and strong models (PaLI-X, BLIP-2) struggle without external knowledge **(S75)**.
- **Encyclopedic VQA** (Mensink et al., *ICCV* 2023; 221k QA pairs, ~1M VQA samples, Wikipedia knowledge base) proves that **retrieval quality is the bottleneck** **(S76)**:
  - **13.0%** accuracy: PaLI, no retrieval;
  - **48.8%** accuracy: automatic retrieval-augmented prototype;
  - **87.0%** accuracy: oracle (perfect) single-hop retrieval.

### 8.2 Implicit feedback at web scale

At web scale, clicks act as continuous implicit feedback **(S77)**:
- **Clickture** (Hua et al., *ACM MM* 2013) logged one year of a commercial image search engine (**40M images**, **73.6M distinct queries**), using `(query, image)` click counts as relevance evidence—though no longer distributed under user-data retention policies **(S77)**.
- **Click $\neq$ relevance:** clicks suffer from **position bias** (top-left of the grid), attractive thumbnails, and popularity bias, so **click models** must separate *"seen"* from *"judged relevant"* **(S77)**.
- **Short-video feeds:** skip, dwell time, replay, and save form an endless RF loop; because the system only learns from what it chose to show, it creates **filter bubbles**—the large-scale counterpart of Part 00's local convergence **(S77)**.

## 9. Evaluation, responsibility, and summary (Part 08)

### 9.1 The evaluation trap, metrics, and user studies

**The evaluation trap (S79):** After feedback, items the user just marked as relevant naturally jump to the top, inflating raw precision without proving any real retrieval gain on *unseen* items **(S79)**. Salton & Buckley's (*JASIS* 1990) **residual collection** rule removes all already-judged items before measuring, revealing the true benefit of feedback—and the same rule still holds for images **(S79)**.

> [!example]- Supplementary — Worked "Check yourself" from Slide 79 (residual $P@8$ on the Part 00 CLIP demo)
> Slide 79 asks: *"In the demo from Part 1 [referring to the Round 0 / Round 1 demo in Part 00, **S10–S11**], recompute precision after excluding marked images. How much of the 'gain' remains?"*
> - **Round 0 (S10):** The user inspected 8 items and marked 5 of them (2 relevant: #2 seaside road, #8 coastal cliff; 3 non-relevant: #1 city street, #3 red boat, #7 beach crowd), leaving 3 unmarked (none of which were seaside vintage cars: museum, blue car, grey car). Raw $P@8 = 2/8 = 0.25$.
> - **Round 1 (S11):** Raw top-8 has 5 relevant items ($P@8 = 5/8 = 0.625$, apparent gain $+0.375$). Excluding the 5 already-marked items leaves 6 items shown in Round 1's top-8 (#3 convertible at beach, #4 pier at sunset, #5 coastal parking, #6 blue car, #7 museum, #8 forest road), of which **3** are newly discovered relevant items (#3, #4, #5). Thus **residual $P@6 = 3/6 = 0.50$** (still a large real gain over the 3 unmarked non-relevant items at the end of Round 0's pool, where residual precision of the remaining unmarked items in top-8 was $0/3 = 0.00$, confirming that Rocchio genuinely uncovered new relevant images rather than merely reshuffling the 2 marked positives to ranks 1–2!).

Slide 80 summarizes **how interactive systems are measured** **(S80)**:

| Metric / method | Measures | Note |
| --- | --- | --- |
| **Precision@K, mAP per round (residual)** | Quality after each feedback round | Exclude images already marked |
| **Hits@K / target rank per turn** | Has the target entered the top-$K$ yet? | Used in ChatIR |
| **BRI** | Rank quality integrated over the whole dialogue | Proposed in PlugIR; rewards finding early |
| **Recall@K, Recall_subset, mAP@K** | One-shot CIR quality | CIRR, CIRCO |
| **Time-to-find, number of actions** | Real user cost | Main metric of VBS, LSC, AIC |
| **Competition score** | Speed and correctness; wrong submissions penalised | Tied to interface design |

**Simulated vs. real users (S81):**

| Aspect | Simulated user | Real user study |
| --- | --- | --- |
| **Strengths** | Cheap, repeatable, thousands of sessions | Real behaviour: fatigue, mistakes, personal strategies |
| **Weaknesses** | May be too patient or know too much; depends on simulator quality | Costly, few samples, hard to repeat |
| **Use for** | Fast development and comparison | Final validation, competitions |

Slide 81 raises a critical methodological warning: *if the same VLM acts as both the simulated answerer and part of the retrieval system, evaluation results may be circular and untrustworthy* **(S81)**.

### 9.2 Algorithmic bias, privacy, and master summary

- **Bias amplification (Kay, Matuszek & Munson, *CHI* 2015) (S82):** Comparing image search results for occupations against US Bureau of Labor Statistics (BLS) figures revealed **stereotype exaggeration** and **systematic under-representation of women**. Viewers rated stereotype-consistent results higher, and shifting the gender mix of search results shifted viewers' beliefs about real-world proportions **(S82)**. If users click stereotypical images more, a feedback-driven system learns and **amplifies** the bias; diversifying results supports both exploration and fairness **(S82)**.
- **Privacy and the right to be forgotten (S83):** Lifelog and egocentric videos are highly sensitive (bystanders, locations, habits, health; Ego4D addresses this with consented collection and de-identification), and click logs such as Clickture were withdrawn under data-retention policies. Crucially, deleting an image from an index is easy, whereas erasing what a model already learned from it (in DBA, fine-tuning, or long-term RF logs) requires **machine unlearning** **(S83)**.

Slide 84 synthesizes the entire lecture into **one master table** **(S84)**:

| Feedback form | Mechanism | Examples |
| --- | --- | --- |
| **Binary** | Query movement, re-weighting, classifier, Bayes, active learning | Rocchio, Ide, MARS, MindReader, SVM-Active, PicHunter |
| **None (pseudo)** | Query expansion, graph re-ranking | Total Recall, $\alpha$QE, DBA, LAttQE, diffusion, $k$-reciprocal |
| **Relative attribute** | Ordering constraints | WhittleSearch |
| **Sketch / region** | Incremental query, saliency | On-the-fly SBIR, similarity saliency |
| **One sentence** | Composed retrieval | TIRG, CLIP4Cir, Pic2Word, SEARLE, CIReVL, CompoDiff |
| **Dialogue** | User simulator, LLM questioner | Dialog IIR, Drill-down, ChatIR, PlugIR |
| **Video interaction** | Bayes + SOM display, temporal query | SOM-Hunter, Vortex, VBS / LSC / AIC systems |
| **Implicit behaviour** | Click models, recommendation | Clickture, short-video feeds |
| **Agent** | Requery, rerank, summarise | MMSearch |

**Take-away (S85):** *Relevance feedback does not disappear. It moves from the user's click to language, to behaviour, and to agents.* **(S85)**

> [!question]- Check yourself — evaluation
> Why is precision after feedback misleading, and what fixes it? *The images the user already marked relevant move to the top automatically; measure on the **residual collection**, which excludes judged items (S9, S79).* Name one risk of evaluating with simulated users. *A vision-language model as simulated user can be unrealistically patient, and if it comes from the same model family as the system, the evaluation becomes circular (S81).*

## 10. Supplementary — Interactive RF algorithms in Python

The self-contained Python script below uses only the standard library (`math`) to demonstrate five core mechanisms from the lecture on deterministic toy examples: (1) text Rocchio reformulation and clipping **(S16)**, (2) normalized embedding Rocchio vs. Ide Dec-Hi **(S21–S22)** together with residual evaluation **(S79)**, (3) AQE vs. $\alpha$QE pseudo-feedback query drift **(S38–S39)**, (4) two-way $k$-reciprocal neighbor filtering **(S39)**, and (5) PicHunter Bayesian belief updates with a softmin user model **(S31)**.

```python
import math


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def normalize(a):
    n = math.sqrt(dot(a, a))
    return [x / n for x in a] if n > 0 else list(a)


def add(a, b, scale=1.0):
    return [x + scale * y for x, y in zip(a, b)]


def mean_vec(vecs):
    return [sum(v[i] for v in vecs) / len(vecs) for i in range(len(vecs[0]))]


# 1. Text Rocchio example (slide 16): [jaguar, car, speed, animal]
q0_txt = [1.0, 0.0, 0.0, 0.0]
d1_rel = [0.5, 0.8, 0.3, 0.0]
d2_non = [0.6, 0.0, 0.2, 0.9]
q1_raw = [q0_txt[i] + d1_rel[i] - d2_non[i] for i in range(4)]
q1_clip = [max(0.0, x) for x in q1_raw]
print("Text q0+d1-d2:", [round(x, 2) for x in q1_raw], "clipped:", [round(x, 2) for x in q1_clip])

# 2. Embedding Rocchio vs Ide Dec-Hi + Residual Eval (slides 10-12, 21-22, 79)
# Semantic axes: [red, vintage_car, sea, boat_or_crowd]
docs = {
    "sea_car_1": normalize([0.85, 0.90, 0.80, 0.00]),
    "sea_car_2": normalize([0.75, 0.95, 0.70, 0.00]),
    "sea_car_3": normalize([0.65, 1.00, 0.65, 0.00]),
    "red_boat": normalize([0.95, 0.00, 0.90, 0.80]),
    "crowd_red": normalize([0.95, 0.05, 0.85, 0.70]),
    "city_car": normalize([0.85, 0.60, 0.00, 0.00]),
}
q0 = normalize([0.90, 0.35, 0.85, 0.25])  # ambiguous text query ("red", "sea", "car")
rank0 = sorted(docs, key=lambda k: dot(q0, docs[k]), reverse=True)

relevant = {"sea_car_1", "sea_car_2", "sea_car_3"}
non_rel = {"red_boat", "crowd_red", "city_car"}
marked_r0 = {"sea_car_1", "red_boat", "crowd_red"}

Dr = [docs["sea_car_1"]]
Dn = [docs["red_boat"], docs["crowd_red"]]
q_roc = normalize(add(add(q0, mean_vec(Dr), 0.75), mean_vec(Dn), -0.15))
top_nonrel = next(k for k in rank0 if k in non_rel)
q_ide = normalize(add(add(q0, docs["sea_car_1"], 1.0), docs[top_nonrel], -1.0))

rank_roc = sorted(docs, key=lambda k: dot(q_roc, docs[k]), reverse=True)
rank_ide = sorted(docs, key=lambda k: dot(q_ide, docs[k]), reverse=True)

raw_p3_r0 = sum(k in relevant for k in rank0[:3]) / 3
raw_p3_roc = sum(k in relevant for k in rank_roc[:3]) / 3
res_roc = [k for k in rank_roc if k not in marked_r0]
res_p2_roc = sum(k in relevant for k in res_roc[:2]) / 2
print("Round 0 top-3:", rank0[:3], f"P@3={raw_p3_r0:.2f}")
print("Rocchio top-3:", rank_roc[:3], f"raw P@3={raw_p3_roc:.2f} | residual P@2={res_p2_roc:.2f}")
print("Ide Dec-Hi top-3 (sub", top_nonrel + "):", rank_ide[:3])

# 3. Pseudo feedback (AQE vs alpha-QE, alpha=3) drifts when top-3 is mostly wrong (slides 38-39)
top3 = rank0[:3]
q_aqe = q0[:]
q_aqe3 = q0[:]
for k in top3:
    sim = max(0.0, dot(q0, docs[k]))
    q_aqe = add(q_aqe, docs[k], 1.0)
    q_aqe3 = add(q_aqe3, docs[k], sim ** 3.0)
q_aqe = normalize(q_aqe)
q_aqe3 = normalize(q_aqe3)
print("AQE top-3:", sorted(docs, key=lambda k: dot(q_aqe, docs[k]), reverse=True)[:3])
print("alphaQE(3) top-3:", sorted(docs, key=lambda k: dot(q_aqe3, docs[k]), reverse=True)[:3])


# 4. Two-way k-reciprocal neighbor check (slide 39)
def nn_k(name, k=2):
    return [o for o in sorted(docs, key=lambda o: dot(docs[name], docs[o]), reverse=True) if o != name][:k]


for src in ("sea_car_1", "city_car"):
    nns = nn_k(src, 2)
    rec = [x for x in nns if src in nn_k(x, 2)]
    print(f"NN_2({src})={nns} | reciprocal={rec}")

# 5. PicHunter Bayesian update (slide 31) with softmin user model
sigma = 0.4
names = list(docs.keys())
post = {k: 1.0 / len(names) for k in names}
for rnd, display in enumerate([["red_boat", "sea_car_1", "city_car"], ["sea_car_2", "sea_car_3", "crowd_red"]], 1):
    picked = min(
        display,
        key=lambda d: math.sqrt(dot(add(docs[d], docs["sea_car_3"], -1.0), add(docs[d], docs["sea_car_3"], -1.0))),
    )
    for x in names:
        exps = {
            d: math.exp(-math.sqrt(dot(add(docs[d], docs[x], -1.0), add(docs[d], docs[x], -1.0))) / sigma)
            for d in display
        }
        post[x] *= exps[picked] / sum(exps.values())
    z = sum(post.values())
    post = {x: p / z for x, p in post.items()}
    best = max(post, key=post.get)
    print(f"PicHunter R{rnd} picked={picked} -> MAP={best} (P={post[best]:.3f})")
# Text q0+d1-d2: [0.9, 0.8, 0.1, -0.9] clipped: [0.9, 0.8, 0.1, 0.0]
# Round 0 top-3: ['crowd_red', 'sea_car_1', 'red_boat'] P@3=0.33
# Rocchio top-3: ['sea_car_1', 'sea_car_2', 'sea_car_3'] raw P@3=1.00 | residual P@2=1.00
# Ide Dec-Hi top-3 (sub crowd_red): ['sea_car_2', 'sea_car_3', 'sea_car_1']
# AQE top-3: ['crowd_red', 'red_boat', 'sea_car_1']
# alphaQE(3) top-3: ['crowd_red', 'red_boat', 'sea_car_1']
# NN_2(sea_car_1)=['sea_car_2', 'sea_car_3'] | reciprocal=['sea_car_2', 'sea_car_3']
# NN_2(city_car)=['sea_car_2', 'sea_car_1'] | reciprocal=[]
# PicHunter R1 picked=sea_car_1 -> MAP=sea_car_1 (P=0.292)
# PicHunter R2 picked=sea_car_3 -> MAP=sea_car_3 (P=0.338)
```

Notice two lessons directly visible in the output: (1) when Round 0's top-3 contains two misleading negatives (`crowd_red`, `red_boat`), blind pseudo-feedback (`AQE` and `alphaQE(3)`) drifts toward those errors, whereas one round of user Rocchio or Ide Dec-Hi re-anchors onto the true cluster; and (2) `city_car` lists `sea_car_2` and `sea_car_1` among its top-2 neighbors, yet neither returns `city_car` in its own top-2 (`reciprocal=[]`), illustrating how $k$-reciprocal checks reject asymmetric false links.

## Exam focus

> [!tip] What an exam is likely to ask
> - **Recognition vs description**; the **four kinds of feedback** (S3–S7).
> - **Rocchio, Ide Regular, Ide Dec-Hi**: formulas, differences, and why $q_0$ is kept and the negative push limited; clipping of negative weights for TF-IDF vs normalization for embeddings (S15–S24).
> - **The four classical CBIR families** and **SVM-Active** (exploration vs exploitation) (S26–S34).
> - **Pseudo feedback and re-ranking**: Total Recall, AQE, αQE, DBA, diffusion, k-reciprocal; what each one modifies; **query drift** (S36–S40).
> - **Index compatibility**: direct on ANN vs two-stage re-ranking (S41–S43).
> - **Richer feedback**: relative attributes, sketches, composed image retrieval; **conversational and agentic search** (S44–S63).
> - **Evaluation**: residual collection, turn-level metrics, simulated vs real users; **bias and privacy** (filter bubbles, machine unlearning) (S77–S85).

## Common misconceptions and important distinctions

- **Negative weight clipping applies to TF-IDF text, not dense embeddings.** Text term weights cannot be negative so negative entries are clipped to $0$, whereas CNN/CLIP embeddings naturally contain negative components and are instead $\ell_2$-normalized **(S16, S21)**.
- **Averaging multiple positives $\neq$ multi-query max-fusion.** Averaging distinct positive modes (e.g., *"beach at sunset"* and *"beach with a boat"*) can land between modes where neither lives; score-level `max` fusion preserves both **(S18)**.
- **Rocchio vs. Ide Regular vs. Ide Dec-Hi.** Rocchio uses *means* of $D_r$ and $D_n$ (bounded shift); Ide Regular uses *sums* (shift scales with feedback count); Ide Dec-Hi adds all positives and subtracts *only the single highest-ranked negative* because negatives lack a common cluster **(S20, S22–S23)**.
- **QE vs. DBA vs. Diffusion / $k$-reciprocal.** Query expansion modifies the **query** at query time; DBA modifies **database** vectors offline; diffusion and $k$-reciprocal re-ranking modify the **similarity measure** on a graph or shortlist **(S38–S39, S43)**.
- **Not all RF methods can run directly on an ANN index.** Methods producing a single query/weight vector (Rocchio, $\alpha$QE, linear probes via MIPS) run directly on IVF/HNSW; non-linear SVMs, diffusion, $k$-reciprocal, and PicHunter require a two-stage shortlist or shrinking candidate pool **(S43)**.
- **Raw precision after feedback is inflated by design.** Re-ranking inevitably pushes already-marked positives to the top; true feedback gain must be measured on a **residual collection** excluding judged items **(S9, S79)**.
- **Clicks $\neq$ relevance, and VLM simulators $\neq$ humans.** Click logs reflect position and thumbnail bias; VLM answerers can be unrealistically patient and create circular evaluation if paired with the same VLM family **(S77, S81)**.

## Summary

- Relevance feedback turns retrieval from a one-shot lookup into an interactive loop based on recognition rather than description, spanning explicit, implicit, pseudo, and agentic feedback **(S3–S7)**.
- In vector and CLIP spaces, Rocchio updates $q$ toward $\operatorname{mean}(\varphi(D_r))$ and away from $\operatorname{mean}(\varphi(D_n))$ while anchoring on $q_0$; Ide Dec-Hi subtracts only the worst-mistake negative because non-relevant items are heterogeneous **(S10–S12, S20–S23)**.
- Classical CBIR developed four RF families: query point movement, feature/metric re-weighting (MARS diagonal $M$, MindReader full $M$), classification (SVM, one-class, linear CLIP probe), and Bayesian target search (PicHunter), complemented by SVM-Active under the exploration–exploitation tension **(S27–S34)**.
- Pseudo-feedback methods (Total Recall spatial verification, AQE, $\alpha$QE, DBA, LAttQE, diffusion, $k$-reciprocal) improve recall without user clicks, provided query drift is controlled; vector-producing methods integrate directly with ANN indexes while graph/non-linear methods re-rank shortlists **(S36–S43)**.
- Modern interactive retrieval extends feedback to relative attributes (WhittleSearch), per-stroke sketching, similarity saliency maps, one-sentence CIR (Pic2Word, CIReVL, CompoDiff), multi-turn LLM dialogues (ChatIR, PlugIR), agentic LMM loops (MMSearch), live video/lifelog search (VBS, LSC, Ego4D), multimodal RAG/VQA, and implicit click/feed signals—requiring residual metrics, bias mitigation, and machine unlearning **(S45–S85)**.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **explicit / implicit feedback** | the user marks results / the system infers from clicks and viewing time |
| **pseudo feedback** | the top results are assumed relevant, without asking anyone |
| **agentic feedback** | a model (e.g. a large multimodal model) judges results and refines the search |
| **query point movement** | moving the query vector towards the positive examples |
| **metric re-weighting (MARS, MindReader)** | learning which features matter by changing the distance function |
| **Bayesian target search (PicHunter)** | updating the probability of each image being the target after each answer |
| **active learning (SVM-Active)** | asking about the most informative items, not the best-looking ones |
| **AQE / αQE** | average query expansion / the same, weighting neighbours by similarity |
| **DBA** | database-side augmentation: smoothing database vectors with their neighbours, offline |
| **k-reciprocal re-ranking** | trusting a neighbour more when each is in the other's top-k |
| **ANN index (IVF, PQ, HNSW)** | data structures for approximate nearest-neighbour search |
| **residual collection** | the collection minus the items the user already judged, used for fair evaluation |

## Review questions

1. Explain why relevance feedback is often easier for users in image retrieval than in text retrieval, and why standard text clipping ("set negative weights to 0") fails for CLIP embeddings.
2. Compare Standard Rocchio, Ide Regular, and Ide Dec-Hi. Under what geometric assumption about negatives does Ide Dec-Hi outperform subtracting the mean of all negatives?
3. Distinguish the distance geometry of Euclidean retrieval, MARS, and MindReader in terms of the matrix $M$ in $d(x, q) = (x - q)^\top M (x - q)$.
4. Why does SVM-Active pick unlabelled images closest to the hyperplane rather than the highest-scoring positives, and what UI tension does this create?
5. Contrast query expansion ($\alpha$QE), database-side augmentation (DBA), and $k$-reciprocal re-ranking in terms of (a) what each modifies and (b) whether it runs directly on an ANN index.
6. Given a multi-modal positive selection (*"beach at sunset"* and *"beach with a boat"*), why is vector averaging risky compared with multi-query max-fusion? What conversational method in Part 05 applies the same insight?
7. In a feedback demo where Round 0 has 2 marked positives and 3 marked negatives in top-8 and Round 1 returns those 2 marked positives plus 3 newly found positives and 3 other images in top-8, compute both raw $P@8$ and residual precision after removing the 5 Round-0 judged items.
8. Give two reasons why click logs (such as Clickture) cannot be treated directly as ground-truth relevance labels, and explain why deleting an image from an index is insufficient for the "right to be forgotten" in modern RF systems.

> [!question]- Short answers
> 1. Judging a thumbnail takes ~1 second versus minutes to read a text document, and visual perception is subjective **(S14)**. Dense embeddings such as CLIP naturally contain negative coordinates, so clipping to $0$ corrupts the representation; instead, vectors are $\ell_2$-normalized on the unit sphere **(S21)**.
> 2. Rocchio averages $D_r$ and $D_n$; Ide Regular sums them; Ide Dec-Hi sums $D_r$ and subtracts only the highest-ranked non-relevant item **(S20, S22)**. Non-relevant items are scattered across many unrelated topics so their mean is noisy, whereas the top-ranked negative is the system's worst mistake near the query **(S23)**.
> 3. Euclidean uses $M = I$ (a sphere); MARS uses a diagonal $M$ (axis-aligned ellipse, weighting individual features by $1/\sigma_i$); MindReader learns a full symmetric $M$ (rotated ellipse capturing feature correlations) **(S28–S29)**.
> 4. Boundary points bisect and shrink the version space fastest, whereas sure positives teach little **(S32)**. This creates an exploration–exploitation tension: uncertain images educate the model fast, but the screen looks "wrong" to the user **(S33)**.
> 5. $\alpha$QE changes the query at query time and runs directly on ANN; DBA modifies database vectors offline (also compatible with ANN); $k$-reciprocal re-ranking changes the similarity measure using mutual neighbor graphs and requires a two-stage shortlist rather than direct single-vector ANN **(S38–S39, S43)**.
> 6. The average of two distinct modes can fall in an empty region matching neither **(S18)**. In Part 05, **Drill-down** likewise avoids averaging multi-turn scene descriptions into one vector, maintaining multiple region/object vectors instead **(S58)**.
> 7. Raw $P@8 = 5/8 = 0.625$. Excluding the 5 Round-0 judged items (of which the 2 marked positives still occupy ranks 1–2 in Round 1's top-8) leaves 6 previously unjudged items in the displayed top-8 slice, including 3 newly found positives, giving residual $P@6 = 3/6 = 0.50$ **(S10–S11, S79)**.
> 8. Clicks reflect position bias, attractive thumbnails, and item popularity rather than pure relevance **(S77)**. Deleting an image from the index leaves behind what was learned from it in DBA neighbors, fine-tuned weights, or long-term RF models, which requires **machine unlearning** **(S83)**.

## References

- Lecture slides: `Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source)`, Information Retrieval Information Retrieval (slides 1–85; Dr. Trung-Nghia Le, VNU-HCM; private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Sessions S13–S14; private).
- Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chapter 9: "Relevance feedback and query expansion".
- Key papers cited on the slides: Salton & Buckley (*JASIS* 1990); Cox et al. (*PicHunter*, *ICPR* 1996 / *IEEE TIP* 2000); Rui et al. (*MARS*, *IEEE TCSVT* 1998); Ishikawa, Subramanya & Faloutsos (*MindReader*, *VLDB* 1998); Tong & Chang (*SVM-Active*, *ACM MM* 2001); Zhou & Huang (*Multimedia Systems* 2003); Chum et al. (*Total Recall*, *ICCV* 2007); Hua et al. (*Clickture*, *ACM MM* 2013); Kay, Matuszek & Munson (*CHI* 2015); Johnson, Douze & Jégou (*FAISS*, 2017); Guo et al. (*NeurIPS* 2018); Radenović, Tolias & Chum (*TPAMI* 2019); Stylianou, Souvenir & Pless (*WACV* 2019); Tan et al. (*Drill-down*, *NeurIPS* 2019); Malkov & Yashunin (*HNSW*, *TPAMI*); Bhunia et al. (*CVPR* 2020); Wu et al. (*Fashion IQ*, *CVPR* 2021); Grauman et al. (*Ego4D*, *CVPR* 2022); Kovashka, Parikh & Grauman (*WhittleSearch*, *CVPR* 2012); Saito et al. (*Pic2Word*, *CVPR* 2023); Chen et al. (*Re-Imagen*, *ICLR* 2023; *InfoSeek*, *EMNLP* 2023); Levy et al. (*ChatIR*, *NeurIPS* 2023); Lokoč et al. (*11th VBS*, *Multimedia Systems* 2023); Mensink et al. (*Encyclopedic VQA*, *ICCV* 2023); Karthik et al. (*CIReVL*, *ICLR* 2024); Lee et al. (*PlugIR*, *ACL* 2024); Gu et al. (*CompoDiff*, *TMLR* 2024); Jiang et al. (*MMSearch*, *ICLR* 2025); Tran et al. (*IEEE Access* 2025).

Previous: [[Library/information-retrieval/interactive-search|Lecture 7.1]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
