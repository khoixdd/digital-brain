---
title: Lecture 8.3 — Knowledge Graphs & Retrieval-Augmented Generation
note_id: information-retrieval-knowledge-graphs-and-rag
lang: en
type: article
order: 83
sources:
  - Knowledge Graphs Retrieval-Augmented Generation (local teaching source) (slides 1–60)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - knowledge-graphs
  - rag
  - graphrag
  - multimodal-rag
  - evaluation
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Knowledge Graphs Retrieval-Augmented Generation (local teaching source)` (slides 1–60). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs and lists restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked examples, and runnable Python code for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Previous.** [[Library/information-retrieval/sketch-based-image-retrieval|Lecture 8.2]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

A large language model answers fluently, but it can invent facts (**hallucination**), it knows nothing after its training date, and it cannot respect who is allowed to see which document. **Retrieval-augmented generation (RAG)** fixes this with the tools of this whole course: first **retrieve** relevant passages from an up-to-date collection, then let the model **generate** an answer grounded in them, with citations. This lecture also covers **knowledge graphs**, which store facts as (entity, relation, entity) triples and can answer questions that need several hops, and **GraphRAG**, which uses a graph as the retrieval index. It ends with multimodal RAG (pages, images, video) and with how to evaluate the retrieval part and the generation part separately.

In the Information Retrieval syllabus teaching plan (§5), Session **S09** covers text retrieval systems; this 2026 special-topics deck extends text, structured, and multimodal information retrieval to **Knowledge Graphs (KGs)** and **Retrieval-Augmented Generation (RAG)** (S1). It asks how modern search systems connect structured, verifiable facts and external document stores with large language models (LLMs) and multimodal generators (S1–S2). The lecture moves from motivation (Part 1) and knowledge graph fundamentals (Part 2) to standard RAG pipelines (Part 3), query-adaptive and agentic RAG (Part 4), GraphRAG (Part 5), multimodal RAG over documents, KGs, images, and video (Part 6), and end-to-end RAG evaluation (Part 7).

**Learning objectives.** After this lecture you should be able to:

- explain why standalone language models suffer from hallucination, staleness, and access-control gaps, and how external retrieval addresses them;
- define a knowledge graph $G = (E, R, T)$, describe its construction from raw text, compare KG embedding models (TransE, DistMult, ComplEx, RotatE, R-GCN/CompGCN), and explain KG roles in search;
- design a standard two-stage RAG pipeline covering chunking, sparse/dense/late-interaction retrieval, Reciprocal Rank Fusion (RRF), ANN indexing (HNSW, IVF-PQ), cross-encoder reranking, and grounded prompt assembly;
- distinguish pre-retrieval query transformations, adaptive retrieval (Self-RAG, CRAG, Adaptive-RAG, FLARE), agentic loops (ReAct, Search-R1), and hierarchical indexing (RAPTOR);
- compare Vector RAG, KG search, and GraphRAG families (Microsoft GraphRAG, LightRAG, HippoRAG, Think-on-Graph, G-Retriever), and decide when hybrid search is warranted;
- summarize how RAG extends to multimodal inputs (page images via ColPali/M3DocRAG, multimodal KGs via M³KG-RAG, KB-VQA, retrieval-augmented generation, and video RAG);
- evaluate RAG systems separately at the retrieval stage (Recall@k, MRR, nDCG@k, context precision) and generation stage (faithfulness, answer relevance, correctness).

**Roadmap.**

1. Why language models need external retrieval (§1).
2. Knowledge graphs: definition, multi-hop reasoning, construction, embeddings (§2).
3. RAG fundamentals: the pipeline, chunking, retrievers, hybrid search with RRF, ANN, re-ranking, prompt assembly (§3).
4. Advanced RAG: query rewriting, adaptive retrieval, agents, hierarchical indexes (§4).
5. GraphRAG and when to use vector, graph or hybrid search (§5).
6. Multimodal RAG and knowledge graphs (§6).
7. Evaluating RAG: retrieval metrics and generation metrics (§7).
8. Python code for hybrid retrieval, multi-hop traversal and evaluation (§8, supplementary).

**Before you start:** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] (sparse retrieval, TF-IDF), [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]] (recall, nDCG) and [[Library/information-retrieval/image-encoding|Lecture 6]] (dense embeddings, FAISS). A language model can be treated as a program that continues a text prompt.

## 1. Motivation: why language models need external retrieval

A language model alone behaves as a **lossy, frozen index** over its pre-training data, creating three fundamental failures (S2):

- **Hallucination (fluent $\neq$ factual).** Parametric memory compresses the training corpus into neural weights; rare facts such as long-tail entities and exact numbers are reconstructed statistically rather than recalled verbatim (S2).
- **Staleness (knowledge cutoff).** Model weights stop updating at training time, and retraining a model merely to incorporate yesterday's news is too slow and expensive (S2).
- **Access (private and permissioned data).** Internal company wikis, medical records, and course notes are never present in public pre-training corpora, and access control lists (ACLs) must be enforced dynamically at query time (S2).

The information retrieval (IR) solution is to keep knowledge in an **external, updatable store**—either a text index or a knowledge graph—retrieve the relevant items for each query, and let the model reason over that evidence while producing citations a user can verify (S2).

> [!question]- Check yourself — motivation
> Name three weaknesses of a language model used alone, and how retrieval helps each. *Hallucination (answers are grounded in retrieved passages and can cite them); staleness (the collection can be updated without retraining); no access control (retrieval can filter documents by the user's permissions at query time) (S2).*

## 2. Knowledge Graphs

Knowledge graphs shift search from matching character strings to representing **"things, not strings"**: modelling the world as explicit entities and the typed relations between them (S3).

### 2.1 Definition, schema, and well-known knowledge graphs

Formally, a knowledge graph (KG) is a directed, labelled multigraph $G = (E, R, T)$ consisting of (S4):

- $E$: a set of **entities** (nodes), such as people, places, concepts, and products;
- $R$: a set of **relation types** (edge labels), such as `bornIn` or `capitalOf`;
- $T \subseteq E \times R \times E$: a set of **triples** `(head, relation, tail)`.

In addition to $G$, a KG typically includes a **schema / ontology** specifying classes, type constraints, class hierarchies (for example, $\text{Physicist} \sqsubseteq \text{Scientist}$), and literal attributes such as dates and numbers (S4).

| KG | Notes |
| --- | --- |
| **Wikidata** | Collaborative, CC0 licence, 100M+ items |
| **DBpedia** | Extracted from Wikipedia infoboxes |
| **YAGO** | Combines Wikidata with `schema.org` typing |
| **Freebase** | Retired in 2016; still widely used in KBQA benchmarks |
| **Enterprise KGs** | Google Knowledge Graph, Amazon product graph, LinkedIn graph |

*(Well-known KGs summarised from S4.)*

### 2.2 Multi-hop reasoning example

Consider a small subgraph centered on `Marie Curie` (S5):

- Explicit triples shown: `(Marie_Curie, bornIn, Warsaw)`, `(Marie_Curie, spouse, Pierre_Curie)`, `(Pierre_Curie, award, Nobel_Physics)`, alongside directed edges in the graph diagram linking `Marie Curie` to `Radium` (`discovered`), `University of Paris` (`employer`), `Nobel Prize (Physics)` (`award`), and `Warsaw` to `Poland` (`capitalOf`) (S5).
- A **multi-hop question** such as *"In which country was the Nobel laureate who discovered radium born?"* is answered by traversing a relational path: follow $\text{discovered}^{-1}$ from `Radium` to `Marie_Curie`, then `bornIn` to `Warsaw`, then `capitalOf` to `Poland` (S5).

> [!note] Supplementary — inverse relations in multi-hop paths
> In directed triples $(h, r, t)$, traversing backward from a known tail entity $t$ to its head $h$ corresponds to following the inverse relation $r^{-1}$. In the example on S5, the fact is stored as `(Marie_Curie, discovered, Radium)`, so starting from `Radium` requires the inverse step $\text{discovered}^{-1}$ to reach `Marie_Curie` before taking forward edges `bornIn` and `capitalOf`.

### 2.3 Constructing knowledge graphs from raw text

Building a KG from unstructured text follows a four-stage pipeline (S6):

1. **Named Entity Recognition (NER).** Detect entity mentions in text, e.g., `"Curie"`, `"Warsaw"`, `"1903"` (S6).
2. **Entity linking.** Map surface mentions to canonical KG identifiers and resolve ambiguity—for instance, whether `"Paris"` refers to the city or a person (S6).
3. **Relation extraction.** Classify the semantic relation holding between entity pairs, such as `bornIn` or `award` (S6).
4. **Canonicalise and fuse.** Merge duplicate nodes, align extracted items to the ontology, resolve conflicting facts, and record provenance (S6).

The slide contrasts two construction paradigms (S6):

- **Classical:** hand-written lexical patterns (Hearst patterns), distant supervision, supervised BERT-style extractors, and wrapper induction over semi-structured pages (infoboxes and tables).
- **LLM era:** prompt an LLM with a text chunk and a target schema to emit JSON triples. This is fast to bootstrap and works open-domain, but still requires entity resolution, strict schema control, and spot-checking to catch invented relations.

### 2.4 Knowledge graph embeddings

**Knowledge graph embeddings (KGE)** map entities and relations to continuous vectors so that a scoring function $f(h, r, t)$ assigns high scores to true triples (S7). These embeddings support **link prediction** (KG completion), entity similarity, and features for downstream retrieval (S7).

| Model | Score $f(h, r, t)$ | Intuition |
| --- | --- | --- |
| **TransE** (2013) | $-\|h + r - t\|$ | Relation as vector translation; struggles with 1-to-$N$ relations |
| **DistMult** (2015) | $\langle h, r, t \rangle$ | Bilinear with diagonal relation matrix; symmetric relations only |
| **ComplEx** (2016) | $\operatorname{Re}\langle h, r, \bar{t} \rangle$ | Complex-valued vectors capture asymmetric relations |
| **RotatE** (2019) | $-\|h \circ r - t\|, \; |r_i| = 1$ | Relation as element-wise rotation in $\mathbb{C}^d$; models symmetry, inversion, and composition |
| **R-GCN / CompGCN** | GNN encoder + decoder above | Aggregates multi-relational neighbourhood structure before scoring |

*(Scoring functions and properties from S7.)*

KGE models are trained with **negative sampling** (corrupting either $h$ or $t$ to form false triples) under a margin-based or cross-entropy loss, and evaluated via **filtered Mean Reciprocal Rank (MRR)** and **Hits@k** on benchmarks such as **FB15k-237** and **WN18RR** (S7).

> [!note] Supplementary — why "filtered" MRR and why 1-to-N hurts TransE
> In **TransE**, $h + r \approx t$ forces all valid tails $t_1, t_2, \dots$ for the same $(h, r)$ (a 1-to-$N$ relation such as `(Country, hasCity, City)`) to collapse toward the same point $h + r$. In **filtered evaluation**, when ranking candidate tails for $(h, r, ?)$, other true triples $(h, r, t')$ already present in the train/valid/test graph are removed before computing the rank of $t$ so the model is not penalized for ranking another valid answer higher.

### 2.5 How search engines use knowledge graphs and limits motivating RAG

Search engines deploy KGs in four primary ways (S8):

1. **Entity search:** rank entities rather than documents, powering knowledge panels and *"people also search for"* carousels.
2. **Query understanding:** link query terms to entities and types, expanding queries with aliases and related entities.
3. **Direct answers:** knowledge-base question answering (KBQA) returns the exact fact (e.g., *"height of Fansipan"*) rather than ten blue links.
4. **Recommendation:** paths linking users, items, and attributes explain recommendations (*"because you watched..."*).

However, KGs have structural **limits that motivate RAG**: they are precise but **incomplete** and **schema-bound**, while the vast majority of human knowledge still resides in unstructured text (S8). Text retrieval provides broad **coverage** whereas KGs provide explicit **structure**; RAG and GraphRAG aim to combine both (S8).

> [!question]- Check yourself — knowledge graphs
> - What is a knowledge graph $G = (E, R, T)$? *A set of entities $E$, relation types $R$, and triples $T$ such as (Hanoi, capitalOf, Vietnam) (S4).*
> - In TransE the score is $-\|h + r - t\|$. What does that mean, and why does it struggle with one-to-many relations? *A relation is a translation: head + relation should land on the tail. If one head has many valid tails, they are all forced towards the same point $h + r$ (S7).*

## 3. RAG Fundamentals

Retrieval-Augmented Generation pairs an information retrieval system with a language model so they operate as a unified answering system (S9).

### 3.1 Core formulation: parametric and non-parametric memory

Lewis et al. (NeurIPS 2020) combine **parametric memory** (the LM weights) with **non-parametric memory** (a dense retrieval index over text passages) by marginalising the answer $y$ given query $x$ over the top-$k$ retrieved passages $z$ (S10):

$$
p(y \mid x) \approx \sum_{z \in \text{top-}k(x)} p_\eta(z \mid x) \cdot p_\theta(y \mid x, z)
$$

In the original RAG architecture (S10):

- **Retriever** $p_\eta(z \mid x)$: a dense DPR encoder indexing Wikipedia passages;
- **Generator** $p_\theta(y \mid x, z)$: a sequence-to-sequence model (BART);
- The system is trained end-to-end, yet the underlying document index remains **swappable without retraining**.

In **today's production practice**, most systems instead pair a **frozen LLM** with an off-the-shelf retriever via a grounding prompt such as *"Answer using only the context below and cite sources"* (S10). In this setup, the **"R"** in RAG is everything taught in Information Retrieval: indexing, ranking, relevance, and evaluation (S10).

### 3.2 Train the reader or prompt it? Atlas vs. In-Context RALM

Two influential paradigms illustrate the trade-off between joint training and frozen prompting (S11):

- **Atlas** (Izacard et al., JMLR 2023) trains retriever and reader together: a **Contriever** retriever and a **Fusion-in-Decoder (FiD) T5** reader are pretrained jointly on retrieval-augmented tasks (masked language modelling, fact checking, QA). With only 64 few-shot examples on Natural Questions, Atlas achieves **42%**, outperforming a 540B-parameter model using $50\times$ fewer parameters, while still keeping the document index swappable without retraining (S11).
- **In-Context RALM** (Ram et al., TACL 2023) freezes the language model completely and prepends retrieved text directly in front of the prompt prefix. It requires no architectural changes and no LM training—meaning it works even with API-only models—and shows that off-the-shelf **BM25** already yields large perplexity gains, while a small LM-aware reranker adds further improvement (S11).

### 3.3 The standard RAG pipeline

The standard production RAG pipeline separates **offline indexing** from **online per-query execution** (S12):

```mermaid
flowchart LR
  subgraph Offline["Offline Indexing"]
    A["Load and Parse (PDF, HTML, OCR, ACL)"] --> B["Chunk (Passages)"]
    B --> C["Encode (BM25 / Dense)"]
    C --> D["Index (Inverted + HNSW / IVF-PQ)"]
  end
  subgraph Online["Online Per Query"]
    E["Query (Rewrite / Decompose)"] --> F["Retrieve (Hybrid Top-50..100)"]
    F --> G["Rerank (Cross-Encoder Top-5..10)"]
    G --> H["Generate (Prompt + Citations)"]
  end
  D --> F
```

- **Offline indexing (S12):** (1) **Load & parse** PDFs, HTML, and slides (with OCR when needed), preserving metadata such as source, date, and ACL; (2) **Chunk** documents into passages of a few hundred tokens; (3) **Encode** chunks into sparse (BM25) terms and/or dense embeddings; (4) **Index** into an inverted index and a vector index (HNSW, IVF-PQ).
- **Online per query (S12):** (1) **Query** processing with optional rewriting or decomposition; (2) **Retrieve** top-$k$ ($\approx 50$–$100$) candidates using hybrid search; (3) **Rerank** with a cross-encoder down to top $\approx 5$–$10$ passages; (4) **Generate** from a prompt combining instructions, context, and the question, producing a cited answer.

### 3.4 Chunking strategies

Choosing the unit of retrieval critically affects both recall and generation quality (S13):

| Strategy | How it works | Trade-off |
| --- | --- | --- |
| **Fixed-size + overlap** | Split into fixed windows (e.g., 512 tokens with 10–20% overlap) | Simple and fast, but may cut sentences and tables in half |
| **Structure-aware** | Split along headings, paragraphs, slides, or table rows | Preserves semantic boundaries, but depends on reliable parsing |
| **Semantic** | Insert breaks where embedding similarity between adjacent sentences drops | Produces coherent topical chunks, at extra compute cost and variable lengths |
| **Small-to-big** | Index fine-grained sentences, then return the parent paragraph or section | Combines precise matching with rich surrounding context |
| **Contextual chunks** | Prepend a short LLM-generated document summary to each chunk before indexing | Resolves orphan pronouns/references (e.g., *"the company grew 3%"*), but increases indexing cost |

*(Chunking trade-offs from S13.)*

As a rule of thumb, chunks that are **too small** lose necessary context, whereas chunks that are **too large** dilute vector embeddings and waste the prompt token budget; chunk size must be tuned on a domain evaluation set rather than fixed universally (S13).

### 3.5 Three families of retrievers

Modern RAG uses three families of first-stage retrievers (S14):

1. **Sparse / lexical (BM25, SPLADE).** Scoring relies on inverted-index term statistics:

$$
\text{score}(q, d) = \sum_{t \in q} \operatorname{IDF}(t) \cdot \text{tf-saturation}(t, d)
$$

   Lexical retrieval excels at exact term matches (names, product codes, rare identifiers) and needs no training under BM25, though BM25 misses synonyms; learned sparse models like **SPLADE** address this via learned term expansion (S14).

2. **Dense / bi-encoder (DPR, E5, BGE).** Query and document are encoded separately into single vectors and scored via inner product or cosine similarity:

$$
\text{score}(q, d) = \langle E_q(q), E_d(d) \rangle
$$

   Single-vector embeddings capture paraphrases and cross-lingual semantics, though they are weaker on exact identifiers (S14). Dense retrievers are trained contrastively with **InfoNCE loss** using in-batch negatives and mined hard negatives (S14):

$$
\mathcal{L}_{\text{InfoNCE}} = -\log \frac{\exp(s(q, d^+) / \tau)}{\sum_{d} \exp(s(q, d) / \tau)}
$$

3. **Late interaction (ColBERT).** Every token receives its own vector, and relevance is scored via **MaxSim** across query tokens $i$ and document tokens $j$:

$$
\text{score}(q, d) = \sum_{i} \max_{j} (q_i \cdot d_j)
$$

   Late interaction approaches cross-encoder accuracy while remaining indexable, at the cost of a larger token-vector index; it also underpins **ColPali** in Part 6 (S14).

### 3.6 Hybrid retrieval and Reciprocal Rank Fusion

Because sparse and dense retrievers fail in complementary ways, combining them is a strong, inexpensive default (S15). **Reciprocal Rank Fusion (RRF)** (Cormack et al., SIGIR 2009) merges ranked lists using only document ranks, avoiding any score calibration between incompatible scales (S15):

$$
\operatorname{RRF}(d) = \sum_{r \in \text{retrievers}} \frac{1}{k + \operatorname{rank}_r(d)}, \quad k \approx 60
$$

An alternative is a weighted linear combination of normalised scores, $\alpha \cdot \text{dense} + (1 - \alpha) \cdot \text{BM25}$, with $\alpha$ tuned on a development set (S15).

**Worked example (S15, $k = 60$, scores shown $\times 1000$):**

| Doc | BM25 rank | Dense rank | $\text{RRF} \times 1000$ |
| --- | --- | --- | --- |
| **A** | 1 | 4 | $16.4 + 15.6 = 32.0$ |
| **B** | 3 | 1 | $15.9 + 16.4 = 32.3$ |
| **C** | 2 | — | $16.1$ |

Document **B** wins because it ranks strongly under both retrievers, whereas **C**, retrieved by BM25 alone, falls behind (S15).

### 3.7 Approximate nearest-neighbour search at scale

Exact nearest-neighbour search over $N$ vectors of dimension $d$ costs $O(N \cdot d)$ per query; at $10^8$ chunks, systems trade a small amount of recall for orders-of-magnitude lower latency via **approximate nearest-neighbour (ANN)** indexes (S16):

- **HNSW** (Malkov & Yashunin, TPAMI 2018): a multi-layer proximity graph searched greedily from a coarse top layer down to the dense base layer; delivers high recall and low latency but is memory-hungry (S16).
- **IVF + PQ** (Jégou et al., TPAMI 2011): clusters vectors into inverted lists (probing only the `nprobe` nearest clusters) and applies **product quantisation (PQ)** to compress each vector to a few bytes (S16).
- **Tooling:** libraries such as **FAISS** and **ScaNN**, and vector databases/engines including **Milvus**, **Qdrant**, **Weaviate**, **pgvector**, and **Elasticsearch / OpenSearch kNN**, paired with metadata filters for ACLs and dates (S16).

Key tuning knobs are HNSW's `M` and `efSearch`, and IVF's `nlist` and `nprobe`; benchmarks should always report **recall@k against exact search** alongside query latency (S16).

### 3.8 Reranking: retrieve for recall, rerank for precision

Two-stage retrieval balances speed and deep semantic matching (S17):

- **First stage — Bi-encoder:** $s = E(q) \cdot E(d)$. Documents are encoded offline for millisecond search over millions of chunks, but query and document representations never interact token-by-token (S17).
- **Second stage — Cross-encoder:** $s = \operatorname{MLP}(\operatorname{BERT}([\text{CLS}]\, q \, [\text{SEP}]\, d))$. Full cross-attention between query and passage yields much higher accuracy, but requires one transformer forward pass per `(query, passage)` pair, restricting it to the top 50–100 candidates (S17).

Practical reranking considerations (S17):

- Open rerankers include **monoT5**, **BGE-reranker**, `ms-marco` cross-encoders, and LLM listwise rerankers (RankGPT-style).
- Rerankers can also **filter** out passages below a relevance score threshold rather than blindly passing all $k$ passages.
- **Diversity selection** (such as Maximal Marginal Relevance, **MMR**) prevents wasting prompt tokens on five near-duplicate chunks.

### 3.9 Prompt assembly, grounding, and abstention

Once passages are selected, they are formatted into a structured prompt separating system rules, indexed context chunks, and the user question (S18):

```text
# system
Answer ONLY from the sources.
Cite each claim as [n].
If the sources are insufficient,
say "I don't know".

# context
[1] (syllabus.pdf, p.3) ...
[2] (faq.html, 2026-09) ...
[3] (lecture7.pptx, slide 12) ...

# user
When is the sample project due?
```

Three design principles govern the generation step (S18):

- **Order matters:** LLMs attend more reliably to evidence at the **start and end** of long contexts than in the middle (*"Lost in the Middle"*, Liu et al., TACL 2024), so the highest-ranked passages should be placed first or last.
- **Attribution:** propagate source IDs end-to-end, render citations as clickable links, and optionally verify each generated sentence against its cited passage.
- **Abstention:** an honest *"not found"* or *"I don't know"* is far preferable to a fluent hallucination, especially in high-stakes domains.

### 3.10 Diagnosing where naive RAG breaks

When a RAG pipeline fails, diagnose **top-down** by checking retrieval recall first and faithfulness second—because most apparent "LLM errors" in RAG are actually retrieval errors (S19):

| Stage | Failure mode | Typical fix |
| --- | --- | --- |
| **Query** | Vague, multi-part, or conversational query (*"and what about last year?"*) | Query rewriting, decomposition, history condensation |
| **Retrieval** | Gold chunk missing from top-$k$; vocabulary mismatch | Hybrid search, better embedder, fine-tuning, HyDE |
| **Ranking** | Gold chunk retrieved but ranked too low, buried among distractors | Cross-encoder reranking, MMR, metadata filters |
| **Context** | Answer spans multiple chunks or documents (multi-hop, global) | Iterative retrieval, hierarchical indexes, GraphRAG |
| **Generation** | Ignores context, over-trusts a wrong passage, or omits citations | Stricter prompts, self-verification, corrective retrieval |

*(Failure taxonomy from S19.)*

> [!question]- Check yourself — the RAG pipeline
> - With RRF and $k = 60$: document A is ranked 1st by BM25 and 3rd by the dense retriever; document B is 2nd in both. Which wins? *A: $1/61 + 1/63 \approx 0.03227$; B: $2/62 \approx 0.03226$; A is slightly ahead (S15).*
> - Why use RRF rather than averaging the scores? *BM25 scores and cosine similarities are on different scales; RRF uses only ranks (S15).*
> - Why retrieve many candidates and then re-rank with a cross-encoder? *The bi-encoder is fast and finds candidates (recall); the cross-encoder reads query and passage together, which is precise but too slow for the whole collection (precision) (S17).*

## 4. Advanced RAG

Advanced RAG techniques replace the static retrieve-once pipeline with query transformations, adaptive retrieval decisions, agentic search loops, and hierarchical indexes (S20).

### 4.1 Pre-retrieval query transformations

Before hitting the index, the query itself can be transformed in four ways (S21):

- **Rewriting and condensation:** rewrite a context-dependent chat turn into a standalone search query (e.g., *"and last year?"* $\to$ *"Information Retrieval project deadline in 2026"*).
- **Multi-query expansion:** prompt an LLM for multiple paraphrases, run retrieval for each, and merge results with RRF—the LLM-era counterpart of pseudo-relevance feedback.
- **HyDE (Hypothetical Document Embeddings, Gao et al., ACL 2023):** generate a *hypothetical answer*, embed that synthetic passage, and search the vector index with it, exploiting the fact that answer-to-answer similarity outperforms question-to-answer similarity.
- **Decomposition:** split a multi-hop question into sequential sub-questions (e.g., *"Who discovered radium?"* $\to$ *"Where was she born?"*).

### 4.2 Adaptive retrieval: Self-RAG, CRAG, Adaptive-RAG, and FLARE

Rather than retrieving unconditionally once at the start, adaptive methods treat retrieval as a **decision with a cost** (S22):

| Method | Key idea |
| --- | --- |
| **Self-RAG** (Asai et al., ICLR 2024) | Trains the LM to emit reflection tokens (`retrieve?`, `is this passage relevant?`, `is my sentence supported?`, `is it useful?`) and guides decoding using these critiques |
| **CRAG** (Yan et al., 2024) | Uses a lightweight evaluator to grade retrieved passages as `correct`, `ambiguous`, or `incorrect`; bad results trigger web search while good ones are refined into key knowledge strips |
| **Adaptive-RAG** (Jeong et al., NAACL 2024) | Uses a query-complexity classifier to route each question to no retrieval, single-step retrieval, or multi-step retrieval |
| **FLARE** (Jiang et al., EMNLP 2023) | Generates ahead provisionally; whenever upcoming tokens have low confidence, uses them as a search query to retrieve fresh context and regenerate |

*(Adaptive retrieval methods from S22.)*

### 4.3 Agentic RAG and Search-R1

**Agentic RAG** turns the language model itself into an interactive searcher following a **ReAct** loop (`think -> call a tool -> observe -> think...`; Yao et al., ICLR 2023) (S23). Available tools include vector search, BM25, SQL, SPARQL/Cypher over a KG, web search, and code execution. Like a human researcher, the agent reformulates queries after inspecting intermediate observations (for example, first calling `search("radium discovered by")`, observing `Marie and Pierre Curie, 1898`, then querying `kg.query(Marie_Curie, bornIn)` $\to$ `Warsaw`, and `kg.query(Warsaw, country)` $\to$ `Poland` to answer `Poland [1][2]`) (S23). "Deep research" systems scale this loop to tens or hundreds of steps to produce cited reports, at the cost of higher latency, token spend, error compounding across long trajectories, and harder evaluation (S23).

**Search-R1** (Jin et al., COLM 2025) moves beyond prompting an agent by **learning to search via reinforcement learning** (PPO or GRPO) with a live search engine inside the training rollout (S24):

- During `<think>...</think>` reasoning, the LLM emits `<search>` queries; retrieved passages are injected inside `<information>...</information>` tags until the model produces `<answer>...</answer>` (S24).
- Training uses **outcome reward only** (exact match on the final answer, requiring no step-level search labels) and **masks retrieved tokens from the loss** so the model learns *how to search* rather than memorizing/copying passage tokens (S24).
- Search-R1 achieves **+24%** (Qwen2.5-7B) and **+20%** (3B) over RAG baselines across 7 QA datasets (S24).

### 4.4 Hierarchical indexing: RAPTOR

**RAPTOR** (Sarthi et al., ICLR 2024) builds a bottom-up abstraction tree over chunks: embed leaf chunks, cluster them using Gaussian Mixture Models (GMM) on dimensionality-reduced embeddings, have an LLM summarise each cluster, and repeat recursively up to a single root summary (S25). At query time, **collapsed-tree retrieval** searches all tree levels together so fine-grained detail questions match leaf chunks while high-level thematic questions match cluster summaries—anticipating the community-summary intuition of GraphRAG (S25).

> [!question]- Check yourself — advanced RAG
> What does adaptive retrieval decide, and give one method. *Whether to retrieve at all, and whether the retrieved passages are good enough, before or while generating; e.g. Self-RAG, CRAG, Adaptive-RAG, FLARE (S22).*

## 5. GraphRAG: Knowledge Graphs as the RAG Index

GraphRAG merges the two halves of the lecture by using a knowledge graph as the retrieval index for generation (S26).

### 5.1 Questions that flat chunk retrieval handles poorly

Three broad classes of queries expose the limits of flat chunk similarity search (S27):

- **Multi-hop questions (chains of facts):** *"Which supervisor of the author of paper X also advised a Turing Award winner?"* — each hop lives in a separate document, so no single chunk scores high for the entire chain.
- **Global / sensemaking questions (whole-corpus themes):** *"What are the main research directions in these 2,000 abstracts?"* — no single chunk contains a corpus-wide synthesis.
- **Aggregation queries (counting and comparing):** *"How many suppliers in Vietnam provide part P?"* — requires structured traversal and counting, not semantic similarity.

In a graph view, shared entities connect evidence across documents, graph communities summarise corpus themes, and traversed paths make multi-hop reasoning explicit and explainable (S27).

### 5.2 Microsoft GraphRAG: from local to global

Microsoft **GraphRAG** (Edge et al., 2024) constructs a hierarchical community index from raw text in five offline steps (S28):

1. **Chunk:** split source documents into text chunks.
2. **Extract:** prompt an LLM to extract entities, relations, and claims with text descriptions.
3. **Build graph:** merge duplicate entities and weight edges by co-occurrence.
4. **Communities:** partition the graph hierarchically using **Leiden clustering**.
5. **Summarise:** generate an LLM community report for every community at every hierarchy level.

Querying supports two complementary modes (S28):

- **Local search** (entity-centric questions): match the query to entities and gather their graph neighbours, relations, community reports, and linked source chunks.
- **Global search** (corpus-wide questions): run a **map-reduce** pass over community summaries—generating partial answers from each community report in parallel and reducing them into one global answer.

### 5.3 Families of graph-based RAG

Beyond Microsoft GraphRAG, several distinct graph-based RAG architectures populate the design space (S29):

| Method | Graph source & structure | Retrieval idea |
| --- | --- | --- |
| **GraphRAG** (Edge et al., 2024) | LLM-extracted entity graph + Leiden communities | Local entity search; global map-reduce over community summaries |
| **LightRAG** (Guo et al., 2024) | Entity–relation graph with key–value descriptions | Dual-level keywords (low-level entities, high-level themes); supports incremental updates |
| **HippoRAG** (Gutiérrez et al., NeurIPS 2024) | Open-IE KG acting as a "hippocampal index" | Personalized PageRank (PPR) seeded by query entities for single-step multi-hop retrieval |
| **Think-on-Graph** (Sun et al., ICLR 2024) | Existing curated KG (Freebase, Wikidata) | LLM iteratively performs beam search over KG paths |
| **G-Retriever** (He et al., NeurIPS 2024) | Textual graphs | Extracts a Prize-Collecting Steiner Tree (PCST) subgraph fed to a GNN + LLM |

*(Graph-based RAG families from S29.)*

Any graph-based RAG system can be analysed along three axes: **where the graph comes from** (curated vs. extracted), **what is retrieved** (nodes, paths, subgraphs, or community summaries), and **how it is fed to the LLM** (raw text, linearised triples, or GNN tokens) (S29).

### 5.4 Vector search vs. KG search vs. hybrid search

Slides S30–S33 systematically compare the three retrieval architectures:

1. **Vector-based search (S30).** Offline: documents $\to$ embed chunks (E5/BGE) $\to$ vector index (HNSW, IVF-PQ, pgvector). Online: query $\to$ embed query $\to$ ANN top-$k$ (cosine/dot product) $\to$ optional cross-encoder rerank $\to$ LLM answer + citations.
   - *Pros:* matches paraphrases/synonyms; cheap to index and update (add/delete vectors); mature, fast tooling.
   - *Cons:* no explicit cross-chunk relations; weak on exact terms, IDs, and numbers (mitigated by adding BM25); similarity scores are not structured evidence and depend heavily on chunking.
   - *When to use:* large unstructured collections, local/factoid questions answered by 1–2 passages, prototypes, and fast-changing corpora.

2. **KG-based search (S31).** Offline: source text or existing KG $\to$ extract triples (NER, RE, entity linking) $\to$ graph store (Neo4j, RDF/SPARQL). Online: query $\to$ entity linking (seed nodes) $\to$ traverse ($k$-hop, Cypher, PPR) $\to$ linearise triples/paths to text $\to$ LLM answer + path evidence.
   - *Pros:* handles multi-hop queries via edge traversal; explainable path/triple evidence; supports exact structured filtering, counting, and comparisons.
   - *Cons:* costly construction and schema design; brittle when entity linking fails or edges are missing; loses textual nuance and requires re-extraction on updates.
   - *When to use:* entity-rich domains (biomedical, legal, product catalogues), relational/multi-hop/aggregation questions, and applications needing an audit trail.

3. **Hybrid search: similarity + relations (S32).** Combines both branches through a query router and fusion/linking layer:

```mermaid
flowchart LR
  Q["Query (Natural Language)"] --> R["Router (Classify Query Type)"]
  R --> V["Vector + BM25 (Top-k Chunks)"]
  R --> G["Graph (Entities, k-Hop Paths)"]
  V -. "seed / expand" .- G
  V --> F["Fuse + Link (RRF, Chunk-Entity)"]
  G --> F
  F --> L["LLM (Cited, Path-Aware Answer)"]
```

   - *Three architectural patterns (S32):* **vector-first** (retrieve chunks, then expand entities in the graph), **graph-first** (traverse KG, then fetch supporting source chunks), or **parallel branches + fusion**.
   - *Pros:* pairs the recall of vector/BM25 search with the relational precision of a graph; covers both lookups and multi-hop/global queries; paths explain reasoning while chunks provide verifiable citations.
   - *Cons:* two indexes to build, sync, and maintain; higher latency and tuning complexity (router, fusion, $k$); harder to debug since either branch can fail.

| Dimension | Vector RAG | Graph-based RAG |
| --- | --- | --- |
| **Best for** | Local, factoid, paraphrase-heavy questions | Multi-hop, relational, corpus-level questions |
| **Indexing cost** | Low: one embedding per chunk | High: LLM extraction over the corpus + entity resolution |
| **Updates** | Easy: add or delete vectors | Harder: re-extract, merge, re-cluster |
| **Explainability** | Similarity scores only | Explicit paths and entities as evidence |
| **Main risk** | Misses connections across chunks | Extraction errors and missing edges propagate |

*(Comparison table from S33.)*

In practice, **hybrid is the standard production choice**: Vector + BM25 for text recall, a graph for entities and relations, and a router or agent picking per query (S33). Comparative studies from 2025 confirm that graphs help most on complex multi-hop or global reasoning questions and can trail plain RAG on simple single-passage lookups (S33).

> [!question]- Check yourself — GraphRAG
> Which questions does flat chunk retrieval handle poorly, and when is graph-based RAG worth its cost? *Multi-hop questions, questions about relations between entities, and corpus-wide questions ("what are the main themes?"); for simple fact lookups, vector RAG is usually enough and cheaper (S27–S33).*

## 6. Multimodal RAG and Knowledge Graphs

Part 6 extends retrieval-augmented generation beyond text to scanned document pages, images, multimodal knowledge graphs, and long videos (S34).

### 6.1 Landscape and core recipe

Across five multimodal domains—**Documents** (M3DocRAG), **Knowledge graphs** (M³KG-RAG), **Knowledge-based VQA** (KAT, FLMR, ReflectiVA, Wiki-R1, CogniVerse, MR-RAG), **Generation** (SmallCap, RA-CM3, Re-Imagen, ImageRAG), and **Video** (Goldfish, VideoRAG KAIST, VideoRAG HKU, Video-RAG, EC-RAG)—the core recipe stays identical: **encode the query $\to$ retrieve evidence in the appropriate modality $\to$ condition a (multimodal) generator on it** (S35).

When documents contain visual layouts, tables, or photos, engineers choose among three ingestion strategies (S36):

- **Option A — Convert to text:** run OCR, captioning, and layout parsing, then apply ordinary text RAG. Simple, but charts, diagrams, and spatial layout are often lost or garbled.
- **Option B — Embed the page image directly:** **ColPali** (Faysse et al., ICLR 2025) uses a VLM to produce patch embeddings of each page image and scores them against query tokens via ColBERT-style late interaction; **VisRAG** (Yu et al., ICLR 2025) similarly retrieves page images and feeds them straight to a VLM.
- **Option C — Shared embedding space:** **CLIP / SigLIP**-style encoders embed text and images into one joint space to retrieve photos, frames, or products by text before a VLM answers.

Key applications include slide and textbook QA, cultural-heritage VQA, e-commerce search, video moment retrieval, and smart-glasses memory assistants (S36).

### 6.2 Visual document RAG: M3DocRAG

**M3DocRAG** (Cho et al., 2024) handles open-domain questions spanning multiple PDFs and pages where OCR would drop charts, tables, and figures (S37):

1. **Embed:** render every PDF page as an image and encode patches with **ColPali**.
2. **Retrieve:** rank pages via **MaxSim** late interaction, accelerated with approximate indexing for open-domain corpora.
3. **Answer:** feed the top-$K$ retrieved page images and the text query to a multimodal LM.

It is evaluated on **M3DocVQA**, containing open-domain questions over **3,000+ PDFs** and **40,000+ pages** (S37).

### 6.3 Multimodal knowledge graphs and M³KG-RAG

A **multimodal KG** attaches images, audio, or video to entities either as literal attributes or as linked media nodes via relations such as `depicts` (S38). Prominent resources include Wikidata's image property (`P18`) paired with Wikimedia Commons, **IMGpedia**, and **MMKG** (Liu et al., ESWC 2019), supporting multimodal entity linking, multimodal KG completion, and knowledge-based VQA (OK-VQA, A-OKVQA) (S38). For example, given a photo of a temple gate, visual entity linking identifies **Temple of Literature, Hà Nội**, retrieves article passages and KG facts (`founded 1070`, `dedicatedTo Confucius`), and lets a VLM generate a cited answer (S38). A major open problem is that long-tail and culture-specific entities remain poorly covered in both KGs and VLM pre-training weights, making retrieval indispensable (S38).

**M³KG-RAG** (Park et al., CVPR 2026) addresses both multimodal KG construction and retrieval (S39–S40):

- **Construction (multi-agent pipeline, S39):** (1) **Context-enriched triplets**—a rewriter turns audio/visual captions + external context into knowledge-rich text before extracting `(entity, relation, entity)` triplets; (2) **Knowledge grounding**—normalise concepts and search open KBs for candidate descriptions (with LLM fallback if unsearchable); (3) **Description refinement**—selector and refiner agents choose and polish entity descriptions, scored by an inspector agent that triggers re-runs on failure.
- **Retrieval + GRASP (S40):** instead of collapsing all modalities into one shared space (which in an audio-visual example mistook a *spinning raid siren* for a *"speaker"*), M³KG-RAG runs **modality-wise retrieval** (audio, visual, text separately), expands via **multi-hop** graph traversal, and applies **GRASP (Grounded Retrieval And Selective Pruning)** to verify via visual/audio grounding models that each entity is actually seen or heard, pruning off-topic triplets before handing a compact verified subgraph to the MLLM (S40).

### 6.4 Knowledge-based visual question answering (KB-VQA)

Six papers in Part 6 tackle VQA tasks that require outside world or domain knowledge (S41–S46):

- **KAT** (Gui et al., NAACL 2022) combines **explicit** knowledge (a contrastive retriever fetching Wikidata entities and descriptions) with **implicit** knowledge (GPT-3 prompted with image captions and object tags to propose candidate answers and evidence), reasoning jointly over both via a Fusion-in-Decoder (FiD) encoder-decoder to reach **54.4% on OK-VQA** (+6 points over prior best) (S41).
- **FLMR** (Lin et al., NeurIPS 2023; followed by **PreFLMR**, ACL 2024) upgrades RA-VQA (which used DPR) with two fixes: (1) adding vision-model tokens from the whole image and region crops mapped into the text retriever's space because captions omit visual detail, and (2) using token-level embeddings scored with **ColBERT MaxSim** instead of a single coarse vector, yielding **+8% Recall@5** and **~61% VQA score on OK-VQA** (S42).
- **ReflectiVA** (Cocchi et al., CVPR 2025) brings Self-RAG to MLLMs by training a LLaVA-based model (using two-stage supervision from an in-article relevance labeller) to emit `<RET>`/`<NORET>` (whether retrieval is needed) and `<REL>`/`<NOREL>` (whether each retrieved passage is relevant), preserving general VQA ability while excelling on Encyclopedic-VQA and InfoSeek (S43).
- **Wiki-R1** (ICLR 2026) addresses why RL stalls on KB-VQA under noisy retrieval (rollouts are mostly all-right or all-wrong, producing zero advantage): it introduces a **data curriculum** (starting with gold passages, then adding distractors, then real noisy retrieval) and **curriculum sampling** (propagating difficulty from observed rewards to unseen samples), lifting **EVQA from 35.5 to 37.1** and **InfoSeek from 40.1 to 44.1** (S44).
- **CogniVerse** (Fang et al., CVPR 2026) integrates three modules: (1) cognitive reflection ($\delta \in \{0, 1\}$ to decide whether to retrieve), (2) multimodal retrieval aligning visual, textual, and KG representations in a **hyperbolic (Riemannian) space** via an optimal-transport loss plus spectral graph refinement, and (3) hierarchical generation merging local evidence and global context on MultiModalQA and WebQA (S45).
- **MR-RAG** (Li et al., CVPR 2026) targets medical VQA over chest X-ray image–report pairs using **MCR** (an adapter fusing image–image, text–text, and cross-modal similarities rather than relying on one score) and **IFA** (strengthening attention in selected LVLM layers toward the most relevant retrieved documents to dilute noise), improving accuracy by up to **+6.4%** across three medical datasets (S46).

### 6.5 Retrieval for captioning and image generation

Retrieval also grounds visual generation models so they represent rare entities and new domains faithfully (S47–S50):

- **SmallCap** (Ramos et al., CVPR 2023): retrieves captions of visually similar images from a datastore via CLIP image-to-text search and prompts GPT-2 (*"Similar images show ... This image shows"*), connecting frozen CLIP and GPT-2 with only **~7M** trainable cross-attention parameters; switching domains only requires swapping the datastore (S47).
- **RA-CM3** (Yasunaga et al., ICML 2023): retrieves mixed text/image documents with CLIP and prepends them to a CM3 Transformer generator (representing images as VQGAN tokens), outperforming DALL-E and CM3 on MS-COCO captioning and image generation with **$<30\%$ of DALL-E's training compute** while enabling faithful rare-entity generation and multimodal in-context learning (S48).
- **Re-Imagen** (Chen et al., ICLR 2023): prevents text-to-image diffusion models from hallucinating rare entities (such as *"Chortai"* dogs or *"Picarones"*) by retrieving `(image, text)` neighbours from a multimodal KB and conditioning the Imagen UNet via attention with interleaved guidance, yielding its largest gains on the rarest entities in **EntityDrawBench** (S49).
- **ImageRAG** (Shalev-Arkushin et al., ICLR 2026): a **training-free** pipeline that generates an initial image, asks a VLM whether it matches the prompt, uses Guided CoT to identify missing concepts and write retrieval captions, fetches reference images, and regenerates using existing conditioning mechanisms (OmniGen or IP-Adapter for SDXL/FLUX) (S50).

### 6.6 Video RAG

Long videos combine temporal dynamics, speech, on-screen text, and visual scenes, inspiring five distinct Video RAG designs (S51–S56):

- **Goldfish** (Ataallah et al., ECCV 2024): splits long movies/episodes into short clips, describes each clip with MiniGPT4-Video plus subtitles, embeds the descriptions, and retrieves only the top-$K$ clips for QA (*"forget the rest, like a goldfish"*), reaching **41.78% accuracy on TVQA-long** (+14.94 points over prior methods) (S51).
- **VideoRAG (KAIST)** (Jeong et al., Findings of ACL 2025): retrieves whole videos using LVLM features combining visual and textual/ASR signals, then selects the most informative frames to fit the context window. As illustrated by *"After crossing the wide end, what's next in tying a tie?"*, text RAG drifts to necktie history and image RAG lacks motion, whereas VideoRAG retrieves a how-to video showing the next physical step (S52).
- **VideoRAG (HKU)** (Ren et al., KDD 2026): builds a **dual-channel** index over 160+ videos (134+ hours in **LongerVideos**)—a graph channel extracting entities and relations from VLM captions and ASR into one cross-video KG, plus a visual clip-embedding channel—then filters retrieved evidence with an LLM and answers with a VLM (e.g., aggregating info on OpenAI `o1` and `o1 pro` across a 12-day video series) (S53).
- **Video-RAG** (Luo et al., NeurIPS 2025) (S54–S55): compares costly long-context LVLMs and proprietary GPT agents against a **training-free**, single-turn pipeline that extracts video-aligned **auxiliary texts**: (1) the LVLM decouples the query into a JSON request for `ASR`, `DET`, and `TYPE`; (2) Whisper ASR, OCR databases, CLIP keyframe selection, and an open-vocabulary object detector building a **scene graph** (counts, locations, relations) supply evidence; (3) retrieved texts, keyframes, and query are fused into any LVLM—allowing a 72B open LVLM to outperform Gemini-1.5-Pro and GPT-4o on long-video benchmarks (S54–S55).
- **EC-RAG** (Qin et al., 2026): upgrades frame-level Video-RAG with four stages—(i) query decoupling, (ii) **CLIP-variance keyframes** (combining visual similarity and frame variance) for ASR/OCR/scene graph extraction, (iii) grouping 30-second units into a temporally ordered **event chain**, and (iv) reasoning over event chain summaries and evidence—beating frame-level retrieval on Video-MME, MLVU, and LongVideoBench without training (S56).

## 7. Evaluating RAG Systems

RAG must be evaluated at three levels: **retriever alone**, **generator alone**, and **end-to-end** (S57).

### 7.1 Retrieval quality metrics

Classic IR metrics remain the foundation of RAG evaluation (S58):

- **Recall@k:** the fraction of gold passages appearing in the top $k$. Because an LLM cannot reason over evidence it never receives, Recall@k is the single most critical RAG metric (S58):

$$
\operatorname{Recall}@k = \frac{|\operatorname{Rel} \cap \operatorname{Top}_k|}{|\operatorname{Rel}|}
$$

- **Mean Reciprocal Rank (MRR):** measures how high the first relevant passage ranks across queries $Q$ (S58):

$$
\operatorname{MRR} = \frac{1}{|Q|} \sum_{q \in Q} \frac{1}{\operatorname{rank}_q}
$$

- **nDCG@k:** evaluates graded relevance $\operatorname{rel}_i$ with a logarithmic position discount via $\operatorname{DCG}@k$ (normalised by ideal $\operatorname{IDCG}@k$) (S58):

$$
\operatorname{DCG}@k = \sum_{i=1}^{k} \frac{2^{\operatorname{rel}_i} - 1}{\log_2(i + 1)}
$$

- **Context precision:** the share of passages placed in the prompt that are actually relevant; low context precision injects distractor noise and wastes prompt tokens (S58).

When gold relevance labels do not yet exist, bootstrap a small test set by sampling chunks, prompting an LLM to write answerable questions per chunk, and filtering manually: **100–200 curated questions** already expose most retrieval failures (S58).

### 7.2 Generator quality: faithfulness, relevance, and correctness

Generation is assessed along three axes (S59):

- **Faithfulness:** is every claim in the answer supported by the retrieved context? Measured by decomposing the answer into atomic claims and checking each with an NLI model or LLM judge.
- **Answer relevance:** does the answer directly address the user's question without padding or topic drift?
- **Correctness:** agreement with a reference answer—measured by exact match (EM) and token F1 for short answers, or LLM judge / human rating for long-form answers.

Standard evaluation toolkits include **RAGAS** (Es et al., EACL 2024 demo), **ARES**, and **TruLens**, alongside **ALCE** (Gao et al., EMNLP 2023) for citation precision and citation recall (S59). When using **LLM-as-a-judge**, practitioners must account for position bias, length bias, and self-preference by calibrating against a human-labelled sample, and should always report operational metrics: **latency**, **cost per query**, and **abstention rate** (S59).

### 7.3 Lecture takeaways

The concluding slide distills the lecture into five core principles (S60):

1. **Knowledge graphs** supply structure, precision, and explainability; **text** supplies coverage.
2. **RAG is an IR problem first:** most RAG failures are retrieval failures, so measure retrieval recall before blaming the LLM.
3. **Hybrid retrieval + reranking** is the strong default; add query rewriting and adaptive retrieval where needed.
4. **Graph-based RAG** pays off on multi-hop and corpus-level questions, at a real indexing and maintenance cost.
5. **Evaluate separately:** measure retrieval quality, faithfulness, and correctness independently as well as end-to-end.

> [!question]- Check yourself — evaluation
> - The first relevant passage of three queries is at ranks 1, 2 and 4. What is the MRR? *(1 + 1/2 + 1/4) / 3 ≈ 0.583 (S58).*
> - Faithful but wrong: how? *The answer follows the retrieved passages exactly, but the passages were outdated or wrong. Faithfulness and correctness are measured separately (S59).*

## 8. Supplementary — Python Implementation: Hybrid Retrieval, KG Multi-Hop Traversal, and Evaluation

> [!example] Supplementary — end-to-end toy hybrid + KG RAG pipeline in pure Python
> The self-contained script below (standard library only) demonstrates four core ideas from the lecture:
> 1. Verifying the **RRF worked example** from S15 ($k = 60$).
> 2. Running **hybrid chunk retrieval** (BM25-style IDF/TF saturation + dense cosine proxy fused via RRF) on a tiny corpus.
> 3. Executing **multi-hop KG traversal** ($\text{discovered}^{-1} \to \text{bornIn} \to \text{capitalOf}$) on the Marie Curie graph from S5 and assembling a **grounded prompt** with explicit source IDs `[1], [2]`.
> 4. Computing **Recall@k, MRR, and nDCG@k** from S58.

```python
import math
import re
from collections import Counter, defaultdict

# 1. Verify S15 Reciprocal Rank Fusion (RRF) worked example (k = 60)
def rrf_score(ranks, k=60):
    return sum(1.0 / (k + r) for r in ranks if r is not None)

s15_docs = {"A": [1, 4], "B": [3, 1], "C": [2, None]}
for doc, ranks in s15_docs.items():
    print(f"S15 {doc}: RRF*1000 = {rrf_score(ranks) * 1000:.1f}")

# 2. Mini corpus + sparse (BM25-like) + dense (bag-of-concept proxy) + RRF
chunks = {
    "c1": ("notes.md#p1", "Marie Curie and Pierre Curie discovered radium in 1898."),
    "c2": ("notes.md#p2", "Marie Curie was awarded the Nobel Prize in Physics."),
    "c3": ("geo.md#p1", "Warsaw is the capital city of Poland in Central Europe."),
    "c4": ("bio.md#p1", "Radium is a radioactive chemical element isolated from pitchblende."),
}

def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())

doc_tokens = {cid: tokenize(txt) for cid, (_, txt) in chunks.items()}
N = len(doc_tokens)
avgdl = sum(len(t) for t in doc_tokens.values()) / N
df = Counter(tok for toks in doc_tokens.values() for tok in set(toks))

def bm25_rank(query, k1=1.2, b=0.75):
    q_toks = tokenize(query)
    scores = {}
    for cid, toks in doc_tokens.items():
        tf = Counter(toks)
        s = 0.0
        for t in q_toks:
            if df[t] == 0:
                continue
            idf = math.log((N - df[t] + 0.5) / (df[t] + 0.5) + 1.0)
            denom = tf[t] + k1 * (1 - b + b * len(toks) / avgdl)
            s += idf * (tf[t] * (k1 + 1)) / denom if tf[t] else 0.0
        scores[cid] = s
    ranked = [cid for cid, sc in sorted(scores.items(), key=lambda x: (-x[1], x[0])) if sc > 0]
    return {cid: idx + 1 for idx, cid in enumerate(ranked)}

# Tiny deterministic concept projection to illustrate dense cosine similarity
CONCEPTS = [
    {"marie", "curie", "scientist", "laureate", "nobel"},
    {"radium", "discovered", "element", "radioactive"},
    {"warsaw", "poland", "capital", "country", "born"},
]

def embed(text):
    toks = set(tokenize(text))
    vec = [float(len(toks & c)) for c in CONCEPTS]
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]

def dense_rank(query):
    qv = embed(query)
    scores = {cid: sum(a * b for a, b in zip(qv, embed(txt))) for cid, (_, txt) in chunks.items()}
    ranked = [cid for cid, sc in sorted(scores.items(), key=lambda x: (-x[1], x[0])) if sc > 0]
    return {cid: idx + 1 for idx, cid in enumerate(ranked)}

query = "Which country was the Nobel laureate who discovered radium born in?"
r_bm25 = bm25_rank(query)
r_dense = dense_rank(query)
hybrid = sorted(
    chunks.keys(),
    key=lambda cid: -rrf_score([r_bm25.get(cid), r_dense.get(cid)]),
)
print("Hybrid top-2:", hybrid[:2])

# 3. Mini Knowledge Graph (S5) multi-hop path traversal + grounded prompt
triples = [
    ("Marie_Curie", "bornIn", "Warsaw"),
    ("Marie_Curie", "spouse", "Pierre_Curie"),
    ("Pierre_Curie", "award", "Nobel_Physics"),
    ("Marie_Curie", "award", "Nobel_Physics"),
    ("Marie_Curie", "discovered", "Radium"),
    ("Marie_Curie", "employer", "University_of_Paris"),
    ("Warsaw", "capitalOf", "Poland"),
]

adj = defaultdict(list)
for h, r, t in triples:
    adj[(h, r)].append(t)
    adj[(t, f"{r}^-1")].append(h)

def traverse(start, path_relations):
    paths = [[(start, None, None)]]
    for rel in path_relations:
        next_paths = []
        for p in paths:
            cur = p[-1][2] if p[-1][2] is not None else p[-1][0]
            for nxt in adj.get((cur, rel), []):
                next_paths.append(p + [(cur, rel, nxt)])
        paths = next_paths
    return [p[1:] for p in paths]

kg_paths = traverse("Radium", ["discovered^-1", "bornIn", "capitalOf"])
print("KG answer:", kg_paths[0][-1][2], "via", [rel for _, rel, _ in kg_paths[0]])

# Grounded context assembly (S18)
context_lines = [f"[{i+1}] ({chunks[cid][0]}) {chunks[cid][1]}" for i, cid in enumerate(hybrid[:2])]
path_str = " -> ".join(f"({h}, {r}, {t})" for h, r, t in kg_paths[0])
context_lines.append(f"[3] (KG path) {path_str}")
print("Context entries:", len(context_lines))

# 4. Retrieval metrics (S58): Recall@k, MRR, nDCG@k
def eval_metrics(ranked_ids, graded_rel, k=3):
    rel_set = {d for d, r in graded_rel.items() if r > 0}
    topk = ranked_ids[:k]
    recall = len(rel_set & set(topk)) / len(rel_set)
    rr = next((1.0 / (i + 1) for i, d in enumerate(ranked_ids) if d in rel_set), 0.0)
    dcg = sum((2 ** graded_rel.get(d, 0) - 1) / math.log2(i + 2) for i, d in enumerate(topk))
    ideal = sorted(graded_rel.values(), reverse=True)[:k]
    idcg = sum((2 ** r - 1) / math.log2(i + 2) for i, r in enumerate(ideal))
    ndcg = dcg / idcg if idcg > 0 else 0.0
    return recall, rr, ndcg

rec, mrr, ndcg = eval_metrics(hybrid, {"c1": 2, "c3": 1}, k=2)
print(f"Metrics@2: Recall={rec:.2f}, MRR={mrr:.2f}, nDCG={ndcg:.3f}")
# S15 A: RRF*1000 = 32.0
# S15 B: RRF*1000 = 32.3
# S15 C: RRF*1000 = 16.1
# Hybrid top-2: ['c1', 'c2']
# KG answer: Poland via ['discovered^-1', 'bornIn', 'capitalOf']
# Context entries: 3
# Metrics@2: Recall=0.50, MRR=1.00, nDCG=0.826
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Why RAG**: hallucination, staleness, access control (S2).
> - **Knowledge graphs**: $G = (E, R, T)$, a multi-hop example, construction from text, the idea of KG embeddings (TransE as translation) (S3–S8).
> - **Parametric vs non-parametric memory** (S10).
> - **The standard RAG pipeline**: chunking; sparse, dense and late-interaction retrievers; **RRF** (compute it); ANN (HNSW, IVF-PQ); **bi-encoder vs cross-encoder** re-ranking; grounded prompt and abstention (S12–S19).
> - **Advanced RAG**: query rewriting, HyDE, decomposition; Self-RAG, CRAG, FLARE; ReAct and agentic search; RAPTOR (S21–S25).
> - **Vector RAG vs KG search vs GraphRAG vs hybrid** (S27–S33).
> - **Evaluation**: Recall@k, MRR, nDCG@k, context precision vs faithfulness, answer relevance, correctness (S58–S60).

## Common misconceptions and important distinctions

- **Parametric memory vs. non-parametric memory:** A larger LLM does not eliminate hallucinations on long-tail facts or private/recent data because parametric weights remain a lossy, frozen compression of pre-training data (S2, S10).
- **Bi-encoder vs. cross-encoder:** Bi-encoders allow offline document encoding and millisecond ANN search ($O(1)$ query–doc attention), whereas cross-encoders compute full cross-attention between query and passage per pair and can only rerank a small candidate pool (e.g., top 50–100) (S17).
- **RRF vs. score averaging:** Reciprocal Rank Fusion requires only document ranks and avoids normalizing incompatible BM25 and cosine similarity distributions (S15).
- **Context precision vs. Recall@k:** High Recall@k ensures the gold passage reaches the prompt, while Context precision measures how free the prompt is from distractor passages; stuffing low-precision chunks hurts attention ("Lost in the Middle") and increases cost (S18, S58).
- **GraphRAG vs. Vector RAG:** Graph-based RAG is not universally better than flat vector RAG; comparative 2025 studies show graphs shine on multi-hop, relational, and corpus-wide sensemaking questions, while adding indexing cost and risking error propagation on simple factoid lookups (S33).
- **Faithfulness vs. correctness:** An answer can be **faithful** to retrieved passages yet **incorrect** if the retriever fetched outdated or wrong documents, and vice versa if the LLM guesses a right answer from parametric memory while ignoring context (S19, S59).

## Summary

- Standalone LLMs suffer from hallucination, knowledge staleness, and lack of query-time access control; IR solves this with external updatable stores and verifiable citations (S2).
- Knowledge graphs $G = (E, R, T)$ represent typed entities and relations, built via classical or LLM-based IE pipelines and embedded via scoring functions such as TransE, DistMult, ComplEx, RotatE, and GNN encoders (S4–S7).
- Standard RAG combines offline chunking and sparse/dense/late-interaction indexing (with HNSW or IVF-PQ ANN search) and online hybrid retrieval (RRF), cross-encoder reranking, and grounded prompt assembly (S10–S19).
- Advanced RAG adds query rewriting/HyDE/decomposition, adaptive retrieval decisions (Self-RAG, CRAG, Adaptive-RAG, FLARE), ReAct and RL-trained agentic search (Search-R1), and hierarchical summaries (RAPTOR) (S21–S25).
- GraphRAG (Microsoft GraphRAG, LightRAG, HippoRAG, Think-on-Graph, G-Retriever) handles multi-hop, global, and aggregation queries; hybrid Vector + KG pipelines combine text recall with explicit relational paths (S27–S33).
- Multimodal RAG extends the same retrieve-then-generate recipe to PDF page images (ColPali, M3DocRAG), multimodal KGs (M³KG-RAG), KB-VQA (KAT, FLMR, ReflectiVA, Wiki-R1, CogniVerse, MR-RAG), visual generation (SmallCap, RA-CM3, Re-Imagen, ImageRAG), and video (Goldfish, VideoRAG, Video-RAG, EC-RAG) (S35–S56).
- Rigorous evaluation separates retrieval metrics (`Recall@k`, `MRR`, `nDCG@k`, `Context precision`) from generator metrics (faithfulness, answer relevance, correctness, citation precision/recall) (S58–S60).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **hallucination** | a fluent answer that is not supported by facts |
| **RAG** | retrieve passages first, then generate an answer grounded in them |
| **parametric / non-parametric memory** | knowledge stored in the model's weights / in an external, updatable collection |
| **knowledge graph** | facts stored as (entity, relation, entity) triples |
| **multi-hop question** | a question that needs several linked facts |
| **chunking** | splitting documents into passages for indexing |
| **sparse / dense retriever** | word-matching (BM25) / embedding-based retrieval |
| **RRF** | Reciprocal Rank Fusion: combine rankings by summing 1 / (k + rank) |
| **bi-encoder / cross-encoder** | encode query and passage separately (fast) / read them together (precise) |
| **GraphRAG** | RAG that uses a knowledge graph built from the corpus as its index |
| **MRR** | mean over queries of 1 / (rank of the first relevant result) |
| **faithfulness** | the answer says only what the retrieved passages support |

## Review questions

1. Why can two passages with identical cosine similarity still fail to answer a multi-hop question, and how do KG traversal and agentic decomposition each address that failure?
2. In the S15 RRF worked example ($k = 60$), why does document B beat document A even though A ranked 1st in BM25?
3. When should an engineer choose cross-encoder reranking over bi-encoder retrieval, and why can a cross-encoder not replace the first-stage index?
4. Contrast Microsoft GraphRAG's **local search** and **global search** in terms of what graph artifacts they read and what query types they answer.
5. In Search-R1, why are retrieved `<information>` tokens masked out of the reinforcement learning loss?
6. Why does M³KG-RAG perform modality-wise retrieval plus GRASP pruning instead of searching a single shared embedding space?
7. Suppose a RAG system has `Recall@10 = 0.92` and `Context precision = 0.25`, while faithfulness is high (`0.90`) but answer correctness is low. What is the most likely bottleneck?

> [!question]- Short answers
> 1. Multi-hop questions require chaining facts scattered across separate chunks that individually lack all query terms. KG traversal follows explicit entity–relation edges across nodes, while decomposition/agentic search issues sequential sub-queries conditioned on earlier findings.
> 2. Both A and B have one rank-1 and one rank-4/3 placement: B's ranks $(3, 1)$ give $1/63 + 1/61 \approx 0.0323$ ($32.3 \times 10^{-3}$), beating A's $(1, 4)$ which give $1/61 + 1/64 \approx 0.0320$ ($32.0 \times 10^{-3}$) because $1/63 > 1/64$.
> 3. Cross-encoders model full token-level attention between query and passage, making them far more accurate for top-50–100 reranking, but they require one forward pass per `(query, document)` pair and cannot precompute document vectors for million-scale ANN search.
> 4. **Local search** anchors on query-matched entities and gathers their neighbours, relations, community reports, and source chunks for entity-centric questions. **Global search** maps over hierarchical community summaries in parallel and reduces partial answers for corpus-wide thematic questions.
> 5. Masking retrieved tokens prevents the policy from learning to imitate or copy external search output, focusing credit assignment strictly on generating good reasoning and `<search>` queries.
> 6. A shared embedding space can conflate cross-modal cues (e.g., matching a spinning siren to *"speaker"*); modality-wise search preserves per-modality fidelity, and GRASP verifies with grounding models that retrieved entities are actually seen or heard in the input.
> 7. Low context precision (`0.25`) means 75% of prompt passages are distractors, diluting relevant evidence (and triggering "Lost in the Middle" effects) even though the gold chunk is in the top 10. Adding a cross-encoder reranker, score threshold filtering, or reducing $k$ should help.

## References

- Lecture slides: `Knowledge Graphs Retrieval-Augmented Generation (local teaching source)` (slides 1–60; private course material, not published).
- Course syllabus: `Information Retrieval syllabus (local source)` (§5).
- Core papers cited in the lecture: Lewis et al. (NeurIPS 2020, RAG); Cormack et al. (SIGIR 2009, RRF); Malkov & Yashunin (TPAMI 2018, HNSW); Jégou et al. (TPAMI 2011, PQ); Izacard et al. (JMLR 2023, Atlas); Ram et al. (TACL 2023, In-Context RALM); Gao et al. (ACL 2023, HyDE); Liu et al. (TACL 2024, Lost in the Middle); Yao et al. (ICLR 2023, ReAct); Asai et al. (ICLR 2024, Self-RAG); Sarthi et al. (ICLR 2024, RAPTOR); Edge et al. (2024, GraphRAG); Jin et al. (COLM 2025, Search-R1); Faysse et al. (ICLR 2025, ColPali); Cho et al. (2024, M3DocRAG); Park et al. (CVPR 2026, M³KG-RAG); Es et al. (EACL 2024, RAGAS).

---

Previous: [[Library/information-retrieval/sketch-based-image-retrieval|Lecture 8.2]] | Course: [[Library/information-retrieval/index|Information Retrieval]]
