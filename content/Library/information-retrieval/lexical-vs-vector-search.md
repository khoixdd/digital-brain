---
title: Lecture 9 — Lexical Search vs. Vector Search
note_id: information-retrieval-lexical-vs-vector-search
lang: en
type: article
order: 90
sources:
  - Seminar-Lexical-vs-Vector-Search (local teaching source) (slides 1–44)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapters 6 and 11; Robertson & Zaragoza (2009); Thakur et al. (2021)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - lexical-search
  - bm25
  - vector-search
  - ann
  - hybrid-search
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Information Retrieval seminar slides `Seminar-Lexical-vs-Vector-Search (local teaching source)` (44 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked derivations, and Python code for study; they are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]]: inverted index, Boolean retrieval, TF-IDF, and cosine similarity.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

This seminar ties the course together with a practical question: should a search system match **words** (lexical search, BM25) or **meanings** (vector search with embeddings)? Neither wins everywhere. Word matching is unbeatable for exact codes, names, version numbers and negation; vector search wins on synonyms, paraphrases and searches across languages or between text and images. The lecture explains **BM25**, the standard improvement on TF-IDF; why searching every vector one by one runs out of memory, and the approximate indexes (**IVF**, **PQ**, **HNSW**) that fix it; and how to combine both kinds of results (**hybrid search**) with score fusion or **Reciprocal Rank Fusion**, optionally followed by a cross-encoder re-ranker. It ends with a design checklist you can apply to any search project.

In the Information Retrieval syllabus teaching plan (§5), this seminar bridges the course's text retrieval and indexing foundations (S04/S07/S09) with modern neural **vector search** and **hybrid retrieval** (S1–S3). Starting from the title question — *going beyond TF-IDF and brute-force FAISS* (S1) — the lecture follows a six-part plan: (1) motivation, (2) choosing a retrieval method by data, (3) lexical search (TF-IDF, BM25, Elasticsearch), (4) vector search (Flat, IVF, PQ, HNSW, FAISS), (5) hybrid search and fusion, and (6) system design wrap-up (S2).

**Learning objectives.** After this lecture you should be able to:

- explain why neither lexical search nor embedding search dominates every query type, and interpret zero-shot benchmark evidence from BEIR;
- compute the memory footprint of a brute-force `Flat` vector index and explain why approximate nearest neighbor (ANN) methods are required at scale;
- derive and interpret the BM25 scoring formula, contrasting its term-frequency saturation and document-length normalization with raw TF-IDF;
- distinguish lexical extensions beyond BM25 (BM25F, RM3, doc2query, SPLADE) and explain why Vietnamese requires word segmentation before lexical indexing;
- compare exact `Flat` search against `IVF-Flat`, `IVF-PQ` (and scalar/binary quantization), and `HNSW` in terms of memory, recall, build cost, and tuning knobs;
- combine lexical and dense ranked lists via score-based fusion (min-max normalization, convex combination, CombSUM, CombMNZ) or rank-based fusion (Reciprocal Rank Fusion, RRF), and place two-stage cross-encoder re-ranking in the pipeline.

**Roadmap.**

1. Why no single method wins; the BEIR evidence; when brute-force vector search breaks (§1).
2. Lexical search: TF-IDF, BM25, extensions, Vietnamese word segmentation (§2).
3. Vector search: Flat, IVF, quantization, HNSW (§3).
4. Hybrid search: score fusion, RRF, cross-encoder re-ranking (§4).
5. A system design checklist (§5).
6. Python code for BM25, vector search and fusion (§6, supplementary).

**Before you start:** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] (TF-IDF, inverted index, cosine) and [[Library/information-retrieval/image-encoding|Lecture 6]] (embeddings, FAISS). [[Library/information-retrieval/knowledge-graphs-and-rag|Lecture 8.3]] already used RRF.

## 1. Motivation and choosing by data

### 1.1 Course context and where every search method fails

Slide 3 connects the pieces already covered in Information Retrieval and frames today's step forward on each side (S3):

- **Text search:** Week 2 covered Boolean retrieval, TF-IDF, and the inverted index ([[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]]); Assignment 1 paired Whoosh with Streamlit.
- **Image search:** Week 3 introduced SIFT and Bag of Visual Words (BoVW); Week 5 introduced nearest neighbors and FLANN; Week 7 combined CLIP features with FAISS.
- **Around the system:** Week 4 covered evaluation (precision, recall, mAP), and Week 8 covered relevance feedback.

Every search method fails somewhere, so we must understand both paradigms (S4):

| Method | Failure mode | Slide example |
| --- | --- | --- |
| **Embedding (vector) search** | Exact codes and identifiers | `error 0x80070005` |
| **Embedding (vector) search** | Close in embedding space, but wrong token | `"iPhone 15"` returns `"iPhone 14"` |
| **Embedding (vector) search** | Negation | `"laptop without a dedicated GPU"` |
| **Keyword (lexical) search** | No shared words | `"movie about a ship that sinks after hitting an iceberg"` |
| **Keyword (lexical) search** | Synonyms | `"car"` vs. `"automobile"` |
| **Keyword (lexical) search** | Cross-lingual queries | Vietnamese query against an English document |

> [!note] Supplementary — why embeddings stumble on negation and versions
> A bi-encoder maps an entire query into a single dense vector. Tokens like `"iPhone 15"` and `"iPhone 14"` appear in nearly identical contexts across training corpora, so their embeddings sit very close together. Similarly, `"without a dedicated GPU"` still activates the `"dedicated GPU"` semantic subspace, causing documents praising a dedicated GPU to score high cosine similarity.

### 1.2 Why BM25 endures: the BEIR benchmark

Why is a formula from the 1990s still used in production search (S5)?

- **BM25** originated in the Okapi system (**TREC-3, 1994**) (S5).
- On the **BEIR benchmark** (Thakur et al., 2021), which evaluates retrieval models zero-shot across heterogeneous new domains without domain-specific training, BM25 matches or beats many dense retrievers (S5).
- Slide 5 reproduces **Table 2** from Thakur et al. (2021), reporting **nDCG@10** across MS MARCO (in-domain) and 18 evaluation datasets (TREC-COVID, BioASQ, NFCorpus, NQ, HotpotQA, FiQA-2018, Signal-1M (RT), TREC-NEWS, Robust04, ArguAna, Touché-2020, CQADupStack, Quora, DBPedia, SCIDOCS, FEVER, Climate-FEVER, SciFact), comparing Lexical (`BM25`), Sparse (`DeepCT`, `SPARTA`, `docT5query`), Dense (`DPR`, `ANCE`, `TAS-B`, `GenQ`), Late-Interaction (`ColBERT`), and Re-ranking (`BM25+CE`) (S5).
- In the summary row (**Avg. Performance vs. BM25** on Slide 5), several neural retrievers trail BM25 zero-shot (`DPR`: $-47.7\%$, `DeepCT`: $-27.9\%$, `SPARTA`: $-20.3\%$, `ANCE`: $-7.4\%$, `GenQ`: $-3.6\%$, `TAS-B`: $-2.8\%$), whereas document expansion (`docT5query`: $+1.6\%$), late-interaction (`ColBERT`: $+2.5\%$), and cross-encoder re-ranking (`BM25+CE`: $+11\%$) outperform BM25 on average (S5).
- Because both paradigms complement each other, they now meet in the middle: vector databases add keyword search, and text engines add $k$-nearest neighbor ($k$-NN) search (S5).

### 1.3 Where brute-force vector search breaks

For a `Flat` (brute-force) index storing $N$ vectors of dimension $d = 768$ in 32-bit floating point (`float32`, 4 bytes per scalar), the raw vector memory footprint is $N \times 768 \times 4$ bytes (S6):

| Scale ($N$ vectors) | Raw `Flat` memory ($N \times 768 \times 4$ B) | Example |
| --- | --- | --- |
| 1 million ($10^6$) | **3 GB** | Small/medium collection |
| 100 million ($10^8$) | **307 GB** | Large production index |
| 5.85 billion ($5.85 \times 10^9$) | **18 TB** | LAION-5B |

Two conclusions follow (S6):

1. **Memory and cost break first, not speed.**
2. **Embeddings are already approximate** representations of meaning, so trading a small amount of recall for major memory and speed savings is often acceptable.

> [!example] Supplementary — verifying the Slide 6 memory numbers
> Each 768-d `float32` vector takes $768 \times 4 = 3{,}072$ bytes.
> - $10^6 \times 3{,}072\text{ B} = 3.072 \times 10^9\text{ B} \approx 3.07\text{ GB}$ (decimal) or $2.86\text{ GiB}$ (binary), rounded to **3 GB** on the slide.
> - $10^8 \times 3{,}072\text{ B} = 3.072 \times 10^{11}\text{ B} \approx \mathbf{307\text{ GB}}$.
> - $5.85 \times 10^9 \times 3{,}072\text{ B} = 1.797 \times 10^{13}\text{ B} \approx \mathbf{18\text{ TB}}$.

### 1.4 Choosing by data and the shift from BoVW to CLIP

Matching data and query types to the right retrieval primitive (S7):

| Your data or queries have… | Good fit |
| --- | --- |
| Exact tokens the user types: IDs, names, product codes | **Lexical search** |
| Meaning, paraphrase, queries in another language | **Vector search** |
| Images, audio, video, text-to-image search | **Vector search** |
| Exact conditions: date, category, price | **Structured filter** |

Text retrieval is undergoing the same architectural shift already seen in image retrieval (S8):

- **Week 3 (Bag of Visual Words):** $\text{image} \to \text{keypoint features} \to \text{clustering into visual words} \to \text{BoW histogram} \to \text{inverted index}$.
- **Week 7 (CLIP + FAISS):** $\text{image or text} \to \text{encoder (CLIP Text/Image Encoder)} \to \text{one vector } (f_Q, f_R^1, \dots, f_R^N) \to \text{nearest neighbors in FAISS}$.

> [!question]- Check yourself — choosing a method
> - Give one query where lexical search wins and one where vector search wins. *An exact product code or "not X" (lexical); "cheap flight" vs a page saying "low-cost airfare", or a query in another language (vector) (S4, S7).*
> - How much memory does a Flat index of 1 million 768-dimensional float32 vectors need? *1,000,000 × 768 × 4 bytes ≈ 3.07 GB; at 100 million it is about 307 GB (S6).*

## 2. Lexical search: from TF-IDF to BM25 and beyond

### 2.1 Recap of the TF-IDF pipeline and its two limitations

Part 1 examines lexical search from TF-IDF to BM25 and production engines such as Lucene and Elasticsearch (S9). The classic pipeline you already use is (S10):

$$\text{Documents} \longrightarrow \text{Tokenize} \longrightarrow \text{Inverted index} \longrightarrow \text{TF-IDF score} \longrightarrow \text{Ranked list}$$

Slide 10 recalls the standard TF-IDF weight for term $x$ in document $y$, where $\text{tf}_{x,y}$ is the frequency of $x$ in $y$, $\text{df}_x$ is the number of documents containing $x$, and $N$ is the total number of documents (S10):

$$
w_{x,y} = \text{tf}_{x,y} \times \log\left(\frac{N}{\text{df}_x}\right)
$$

Plain TF-IDF suffers from **two core problems** (S11):

1. **TF has no upper bound.** Raw term frequency grows linearly: 100 occurrences score 100 times more than 1 occurrence (an extreme form of keyword stuffing).
2. **Length is handled roughly.** Long documents naturally accumulate more term occurrences and can win simply by being long.

### 2.2 BM25: formula and term-frequency saturation

In Assignment 1, Whoosh's default scorer is not plain TF-IDF but **BM25** (S12). For query $q$ and document $d$:

$$
\text{score}(q, d) = \sum_{t \in q} \text{IDF}(t) \cdot \frac{tf_{t,d} \cdot (k_1 + 1)}{tf_{t,d} + k_1 \cdot \left(1 - b + b \cdot \frac{|d|}{\text{avgdl}}\right)}
$$

where $tf_{t,d}$ is the count of term $t$ in document $d$, $|d|$ is the length of $d$, and $\text{avgdl}$ is the average document length across the corpus (S12). The three components act as follows (S12):

- **$k_1$ (often $1.2$ to $2.0$):** controls how fast repeated words stop adding score (term-frequency saturation).
- **$b$ (often $0.75$):** controls how much to correct for document length; setting $b = 0$ turns length normalization off.
- **$\text{IDF}(t)$:** gives rarer words higher weight, as in TF-IDF.

Slide 13 plots the score contribution of a single term as $tf$ increases from $1$ to $10$ (at $|d| = \text{avgdl}$, where the length factor equals $1$) (S13):

- **Raw TF** grows linearly without limit ($1, 2, \dots, 10$).
- **Log scaling** ($1 + \ln(\text{TF})$, covered in Week 2) slows growth down, reaching $\approx 3.30$ at $tf = 10$, but still has no finite upper bound.
- **BM25 ($k_1 = 1.2$)** saturates strictly below $k_1 + 1 = 2.2$: as $tf \to \infty$, $\frac{tf \cdot (k_1 + 1)}{tf + k_1} \to k_1 + 1$. By $tf = 10$, the factor is already $\frac{10 \times 2.2}{10 + 1.2} \approx 1.96$, so the 10th copy of a word adds almost nothing (S13).

> [!note] Supplementary — standard BM25 IDF and length-normalization intuition
> While the slide writes $\text{IDF}(t)$ abstractly, the standard Robertson–Sparck Jones / Okapi IDF is $\ln\left(\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5} + 1\right)$ (the $+1$ variant, used in Lucene and `rank_bm25`, ensures IDF stays non-negative even if $\text{df}_t > N/2$). Look at the length factor $1 - b + b \cdot \frac{|d|}{\text{avgdl}}$: if $d$ is twice as long as average ($|d|/\text{avgdl} = 2$) and $b = 0.75$, the factor is $1.75$, inflating the denominator so the same $tf$ yields a lower score than in an average-length document.

### 2.3 Beyond BM25: fields, expansion, and learned sparse models

Slide 14 traces five progressive steps in modern lexical retrieval (S14):

1. **BM25:** saturating term frequency plus document-length correction.
2. **BM25F:** separate field weights for `title`, `body`, and other structured fields.
3. **Query expansion (RM3):** adds words from the top-ranked initial results back into the query, analogous to Rocchio relevance feedback from Week 8.
4. **Document expansion (doc2query):** a sequence-to-sequence model generates likely user queries for each document and appends them to the document.
5. **Learned sparse (SPLADE):** a neural model predicts vocabulary-sized sparse term weights (expanding terms and learning importance), while still indexing into a standard inverted index.

Slide 15 contrasts **query expansion** vs. **document expansion** using the `Doc2query` pipeline (Nogueira et al., 2019) (S15):

- **Query expansion** modifies the **query at search time** (adding latency per query).
- **Document expansion** modifies the **documents once, at indexing time**. In the Nogueira et al. (2019) figure on Slide 15, an input document (*"Researchers are finding that cinnamon reduces blood sugar levels naturally when taken daily..."*) passes through `Doc2query`, which predicts a query (*"does cinnamon lower blood sugar?"*); concatenating them produces an *Expanded Doc* stored in the index so that a user query (*"foods and supplements to lower blood sugar"*) matches terms that were absent from the original passage (S15).

### 2.4 Vietnamese word segmentation and lexical search engines

Text processing in lexical search depends strongly on the language. Slide 16 demonstrates why **Vietnamese text needs word segmentation** (S16):

- Input sentence: *"Học sinh học sinh học"*.
- **Split on spaces:** `Học` | `sinh` | `học` | `sinh` | `học` $\to$ 5 syllable tokens, and the meaning is lost (e.g., `"học"` and `"sinh"` blur together).
- **With word segmentation:** `Học_sinh` (*student*) | `học` (*study*) | `sinh_học` (*biology*) $\to$ 3 compound word tokens preserving the true meaning (S16).
- Practical tools (S16): NLP analyzers such as `VnCoreNLP`, `underthesea`, and `pyvi`. Because **Elasticsearch has no built-in Vietnamese analyzer**, you must either segment text before indexing or install a dedicated plugin (S16).

Slide 17 groups the **lexical search engine ecosystem** into four tiers (S17):

| Category | Engines / tools |
| --- | --- |
| **Core library** | Apache Lucene |
| **Search servers on Lucene** | Elasticsearch, OpenSearch, Solr |
| **Other engines** | Tantivy (Rust), Pyserini (research), Meilisearch, Typesense (small apps) |
| **Inside a database** | PostgreSQL full-text search, SQLite FTS5 |

Slide 18 zooms in on **Elasticsearch** (S18):

- A distributed search server built on **Apache Lucene**.
- Documents are JSON; each text field passes through an **analyzer** (tokenization, normalization, stop-words/stemming) and enters an **inverted index**.
- Default scoring is **BM25**.
- As illustrated in the cluster diagram on Slide 18 (Master Node, Data Node, Ingest Node), an index (e.g., 30 GB) is split into **shards** (e.g., Shard A, Shard B, Shard C at 10 GB each) and copied to **replicas**, allowing horizontal scaling across machines (S18).

### 2.5 Lexical search: strengths, limits, and Demo 1

Slide 19 summarizes the trade-offs of lexical search (S19):

| Strengths (`+`) | Limits (`–`) |
| --- | --- |
| Exact matches: IDs, names, codes | Vocabulary mismatch |
| Easy to explain why a result matched | No understanding of meaning |
| Cheap: CPU only, no training | Text processing depends on the language |
| Easy to add and update documents | Cannot search across modalities |
| Strong filters and aggregations | |
| Stable on new domains | |

**Demo 1 (BM25 vs. dense retrieval)** (S20) tests this contrast on Week 1 crawled news articles: **Query A** (an exact name or code) favors BM25, whereas **Query B** (a paraphrase) favors the dense model (S20).

> [!question]- Check yourself — BM25
> With $k_1 = 1.2$ and a document of average length ($b$ has no effect), the BM25 term-frequency factor $\frac{tf (k_1 + 1)}{tf + k_1}$ is 1 for $tf = 1$ and $22 / 11.2 \approx 1.96$ for $tf = 10$; it never reaches $k_1 + 1 = 2.2$. What does $b$ do? *It normalizes by document length: long documents are penalized in proportion to $|d| / \text{avgdl}$ (S12–S13).* Why must Vietnamese text be word-segmented first? *Words such as "học sinh" span two syllables; splitting on spaces mixes them with unrelated words like "sinh học" (S16–S18).*

## 3. Vector search: Flat, IVF, PQ, and HNSW

### 3.1 Recap of encoders, Flat index, and the two problem sources

Part 2 moves from brute-force `Flat` vector search to `IVF`, `PQ`, `HNSW`, `FAISS`, and vector databases (S21). Slide 22 recaps the baseline pipeline from Weeks 5 and 7 (S22):

$$\text{Image or text} \longrightarrow \text{Encoder (CNN, CLIP)} \longrightarrow \text{Vector} \longrightarrow \text{Flat index} \longrightarrow \text{Top-}k\text{ results}$$

- Global feature vectors come from a CNN or CLIP, and **FAISS** returns the nearest vectors (S22).
- L2-normalizing vectors makes **inner product equal to cosine similarity** (S22).
- A **Flat index** compares the query against every stored vector: it is **exact** (always finds the true nearest neighbors) and serves as the recall baseline for all approximate indexes (S22).

When a vector system fails or slows down, the problem falls into one of two categories (S23):

- **Index problems:** query time grows with $N \times d$ and memory grows with $N \times d \times 4$ bytes $\to$ **fix:** use a better index (this part).
- **Encoder problems:** weak on negation and exact identifiers, quality drops on new domains, and upgrading the model requires re-embedding the entire corpus $\to$ **fix:** use a better model, or add lexical search (Part 3).

### 3.2 Approximate nearest neighbors: IVF, quantization, and HNSW

**Approximate nearest neighbor (ANN)** search returns most of the true neighbors while dramatically reducing query latency or memory (S24). ANN indexes rely on three core strategies (S24):

1. **Partition the space** — **IVF**: inspect only a few regions.
2. **Compress the vectors** — **PQ**, scalar quantization, and binary quantization.
3. **Build a graph** — **HNSW**: walk from neighbor to neighbor.

#### IVF (Inverted File Index)

IVF searches only a few Voronoi clusters rather than the entire dataset (S25):

- Train $k$-means to obtain `nlist` centroids (the *Coarse Quantizer* in Slide 25's diagram); every vector is assigned to the inverted list of its nearest Voronoi cell.
- At query time, find the `nprobe` nearest centroids and scan only those `nprobe` cells.
- This is the continuous-vector counterpart to the inverted file for visual words from Week 3 (S25).
- **Trade-off:** higher `nprobe` gives better recall at the cost of slower search (S25).

#### PQ (Product Quantization) and scalar/binary quantization

**Product Quantization (PQ)** (Jégou, Douze & Schmid, 2011) compresses every stored vector (S26):

- Split each $d$-dimensional vector into $m$ sub-vectors (parts).
- For each part, run clustering to learn 256 centroids and replace the sub-vector with the **1-byte ID** ($0\dots 255$) of its nearest centroid.
- **Worked layout (S26):** a 768-d `float32` vector (**3,072 bytes**) is split into $m = 64$ parts, each holding $768 / 64 = 12$ numbers (48 bytes). Replacing each part with a 1-byte centroid ID (e.g., `37`, `201`, …, `8`) shrinks the representation to **64 bytes** ($48\times$ smaller!).
- Because compressed distances are approximate, systems often **re-rank** the top candidates using the original uncompressed vectors (S26).

Slide 27 compares three compression families (S27):

| Compression method | Mechanism | Compression ratio |
| --- | --- | --- |
| **Scalar quantization** | `float32` $\to$ `int8` | **$4\times$** |
| **Binary quantization** | 1 bit per dimension | **$32\times$** |
| **Product quantization** | $m = 64$ sub-vectors on 768-d vectors | **$48\times$** |

Smaller codes fit far more vectors in RAM but reduce recall; re-ranking top candidates wins part of that recall back (S27).

#### HNSW (Hierarchical Navigable Small World)

**HNSW** searches on a multi-layer proximity graph (S28):

- Each vector is a node linked to nearby neighbors.
- **Hierarchy:** upper layers ($l = 3, 2, \dots$) contain few nodes with long-range links; the bottom layer ($l = 0$) contains all nodes with denser short-range links (S28).
- **Search:** starts at an entry point in the top layer and greedily hops toward the query, descending layer by layer down to $l = 0$ to return the nearest neighbor (S28).
- **Knobs:** `M` (links per node), `efConstruction` (beam width while building the graph), and `efSearch` (beam width at query time) (S28).
- **Trade-off:** very fast with high recall, but uses extra RAM for graph edges, builds slowly, and is hard to delete vectors from (S28).

### 3.3 Comparing index types, advanced topics, and tools

Slide 29 summarizes the four main FAISS index types for 768-d vectors (noting FAISS overhead: IVF adds an 8-byte vector ID; HNSW adds $M \times 2 \times 4$ bytes of link pointers per vector) (S29):

| Index | Bytes / vector (768-d) | Training? | Main knob | Good when |
| --- | --- | --- | --- | --- |
| **Flat (exact)** | 3,072 | No | none | Small data; ground truth for recall |
| **IVF-Flat** | about 3,080 | Yes ($k$-means) | `nprobe` | Medium to large data; quick to build |
| **IVF-PQ** | about 72 ($m = 64$) | Yes | `nprobe`, `m` | Very large data; limited RAM |
| **HNSW** | about 3,330 ($M = 32$) | No | `efSearch` | Best recall and speed when data fits in RAM |

> [!example] Supplementary — checking the Slide 29 byte-per-vector estimates
> - `Flat`: $768 \times 4 = 3{,}072$ bytes.
> - `IVF-Flat`: $3{,}072 + 8 = 3{,}080$ bytes (adding the 8-byte ID).
> - `IVF-PQ` ($m = 64$): $64 + 8 = 72$ bytes.
> - `HNSW` ($M = 32$): $3{,}072 + 32 \times 2 \times 4 = 3{,}072 + 256 = 3{,}328 \approx 3{,}330$ bytes (links at layer 0 use up to $2M$ 4-byte neighbor IDs, plus small upper-layer/header overhead).

Beyond single-machine in-memory single-vector search, Slide 30 highlights four active directions (S30):

- **On disk (`DiskANN`):** a graph index stored on SSD for billions of vectors.
- **On GPU (`FAISS GPU`, `CAGRA`):** much faster index building and batch search.
- **Multi-vector (`ColBERT`):** stores one vector per token for finer late-interaction matching, at the cost of much higher storage.
- **Filtered search:** nearest-neighbor retrieval combined with metadata predicates such as date or category.

Slide 31 categorizes today's **vector search tools** (S31):

| Category | Tools | What you get |
| --- | --- | --- |
| **Libraries** | FAISS, hnswlib, ScaNN, Annoy | An in-memory index; storage and serving are your job. |
| **Vector databases** | Milvus, Qdrant, Weaviate, Pinecone, Chroma | Adds persistent storage, updates, filters, replication, and an API. |
| **Extensions** | pgvector (PostgreSQL), Elasticsearch kNN, OpenSearch kNN | Adds vector search to an existing database or search engine. |

### 3.4 Vector search: strengths, limits, and Demo 2

Slide 32 summarizes vector search's trade-offs (S32):

| Strengths (`+`) | Limits (`–`) |
| --- | --- |
| Understands meaning and paraphrase | Quality depends on the encoder |
| Works across languages | Weak on exact matches and negation |
| Works across modalities (text to image) | Hard to explain a result |
| One pipeline for any data with an encoder | Needs a lot of memory |
| | ANN loses some recall |
| | Filters are hard to combine |

**Demo 2 (FAISS indexes on SIFT1M)** (S33) benchmarks `Flat`, `IVF-Flat`, `HNSW`, and `IVF-PQ` on 1 million 128-d SIFT vectors with 10,000 queries, measuring `Recall@10`, `ms / query`, `Memory`, and `Build time` live while varying `nprobe` and `efSearch` (the slide leaves the table cells empty to be filled during the live notebook run) (S33).

> [!note] Supplementary — why filtered vector search is tricky
> If a metadata filter selects only $1\%$ of documents, **post-filtering** (retrieve top-$k$ vectors first, then drop non-matching items) can return almost zero results, while **pre-filtering** (mask out invalid vectors before graph traversal) can disconnect an HNSW graph and break greedy routing. Production vector databases use hybrid strategies such as filter-aware graph traversal or per-partition IVF scanning.

> [!question]- Check yourself — ANN indexes
> Match each index to its idea: IVF, PQ, HNSW. *IVF partitions vectors into clusters and searches only the closest few lists; PQ compresses each vector into short codes to save memory; HNSW builds a layered neighbour graph and walks it greedily, fast and accurate but memory-hungry (S24–S28).* Do these indexes fix a weak encoder? *No; they solve memory and speed, not negation or domain shift (S23).*

## 4. Hybrid search and fusion

### 4.1 When hybrid search is worth it and the hybrid pipeline

Part 3 examines when to combine lexical and vector retrieval and how to merge their ranked lists (S34). Slide 35 gives decision criteria (S35):

| Use hybrid when | Think twice when |
| --- | --- |
| Queries mix exact tokens and meaning: `"Nike Air Max 270, black, waterproof"` | One retriever is much weaker: fusion can pull results down |
| The domain is new and you cannot fine-tune the encoder | The latency budget is very tight |
| Items have both content and text or metadata: captions, OCR, time | You cannot keep two indexes up to date |

Slide 36 shows the **hybrid pipeline** (S36): the query goes in parallel to a lexical retriever (BM25 $\to$ top-$k$ list) and a vector retriever (encoder + ANN $\to$ top-$k$ list), and a **Fusion** step merges them into final results (with an optional re-ranking stage afterward).

```mermaid
flowchart LR
  Q["Query"] --> L["Lexical retriever (BM25)"]
  Q --> V["Vector retriever (encoder + ANN)"]
  L --> LK["Top-k lexical list"]
  V --> VK["Top-k vector list"]
  LK --> F["Fusion"]
  VK --> F
  F --> R["Results (optional: re-rank fused list)"]
```

### 4.2 Score-based fusion: normalization, convex combination, CombSUM, and CombMNZ

Slide 37 covers **fusion by score** (S37):

1. **Normalize first.** Raw BM25 scores have no upper bound (e.g., `23.1, 17.4, 12.9`), whereas cosine similarity never exceeds `1` (e.g., `0.82, 0.79, 0.77`). Adding raw scores directly would let BM25 dominate completely. Min-max normalization rescales each list to $[0, 1]$:

$$
s' = \frac{s - \min}{\max - \min}
$$

2. **Convex combination:** weights the normalized dense and lexical scores using a parameter $\alpha \in [0, 1]$ tuned on labeled queries (S37):

$$
\text{score}(d) = \alpha \cdot s_{\text{dense}}(d) + (1 - \alpha) \cdot s_{\text{lexical}}(d)
$$

3. **CombSUM and CombMNZ** (Fox & Shaw, 1994) (S37):
   - **CombSUM:** add the normalized scores across lists.
   - **CombMNZ:** multiply CombSUM by the number of lists that contain $d$, rewarding documents retrieved by multiple systems.

### 4.3 Rank-based fusion: Reciprocal Rank Fusion (RRF) and comparison

**Reciprocal Rank Fusion (RRF)** (Cormack, Clarke & Büttcher, 2009) fuses lists purely by rank, avoiding score-scale mismatches and tuning (S38):

$$
\text{RRF}(d) = \sum_{r \in R} \frac{1}{k + \text{rank}_r(d)}, \qquad k = 60
$$

where $R$ is the set of retrievers returning $d$, $\text{rank}_r(d)$ is $d$'s 1-based rank in retriever $r$, and $k = 60$ is the standard smoothing constant preventing top-1 results from overwhelmingly dominating (S38).

Slide 38's worked example ($k = 60$) (S38):

| Document | BM25 rank | Dense rank | RRF score | Final rank |
| --- | --- | --- | --- | --- |
| **A** | 1 | 10 | $1/61 + 1/70 = 0.0307$ | **2** |
| **B** | 3 | 3 | $1/63 + 1/63 = 0.0317$ | **1** |
| **C** | not found | 1 | $1/61 = 0.0164$ | **3** |

**Key observation (S38):** Document **B** is not first in either list, yet **both lists agree on it, so it wins**.

Slide 39 compares four fusion methods (S39):

| Method | Strengths | Limits |
| --- | --- | --- |
| **Convex combination** | Uses how large the scores are; often best when $\alpha$ is tuned | Needs score normalization and labeled data |
| **CombSUM / CombMNZ** | Very simple; MNZ rewards documents found by several systems | Depends on the normalization |
| **RRF** | No normalization, no training; a safe default | Ignores score gaps; depends on $k$ |
| **Borda count** | Easy to explain: voting by rank | Usually weaker than RRF |

### 4.4 Two-stage retrieval with cross-encoder re-ranking and Demo 3

For maximum quality, Slide 40 places **re-ranking** after first-stage retrieval (S40):

- **First stage (fast and wide):** retrieve the top $100$ to $1{,}000$ candidates from millions of documents using BM25 + ANN.
- **Second stage (slower and deep):** a **cross-encoder** reads the query and each candidate document *together* (full cross-attention) to produce the top 10 results.
- Cross-encoder re-ranking typically achieves the best quality at the cost of added latency; learned fusion (learning to rank) also requires labeled training data (S40).

```mermaid
flowchart TD
  ALL["All documents (millions)"] --> RET["Retrieve: BM25 + ANN (top 100 to 1,000)"]
  RET --> RR["Re-rank: cross-encoder (top 10)"]
```

**Demo 3 (RRF vs. convex combination)** (S41) reuses the two ranked lists from Demo 1 (about ten lines of code per method) and varies $k$ in RRF and $\alpha$ in convex combination (S41).

> [!question]- Check yourself — fusion
> - BM25 scores are 23.1, 10 and 5 for three documents. Min-max normalized? *1, (10 − 5)/18.1 ≈ 0.28, 0 (S37).*
> - Why can raw BM25 scores and cosine similarities not simply be added? *They are on different scales (unbounded vs [−1, 1]); normalize first, or use RRF, which uses only ranks (S37–S39).*
> - Where does a cross-encoder fit? *After fusion, re-ranking the top 100–1,000 candidates (S40).*

## 5. System design checklist and wrap-up

Before building or optimizing a search stack, Slide 42 asks six design questions (S42):

1. **What kind of data?** Text, images, or both.
2. **What do queries look like?** Keywords, sentences, or examples.
3. **How large will it get?** Thousands, millions, or billions of items.
4. **How fast must it answer?** Latency budget per query.
5. **How often does the data change?** Updates, deletes, or encoder upgrades.
6. **Filters or explanations?** Exact metadata conditions, or reasons why a result matched.

Slide 43 closes with three key takeaways and one rule of thumb (S43):

1. **Lexical search** is exact, cheap, and easy to explain. Start from **BM25**, not plain TF-IDF.
2. **Vector search** understands meaning. **ANN** indexes give up a little recall to save time and memory.
3. They fail in different places, so **hybrid search** with a simple fusion such as **RRF** is a strong start.
4. **Measure first, then optimize.**

## 6. Supplementary — BM25, cosine vector search, and hybrid fusion in Python

The standard-library script below checks three things from the lecture:

1. **BM25 term-frequency saturation (S13):** compares raw `tf`, `1 + ln(tf)`, and BM25's TF factor at $k_1 = 1.2$.
2. **RRF worked table (S38):** reproduces `0.0307`, `0.0317`, and `0.0164`.
3. **Hybrid rescue on a 5-document catalog (inspired by S35):** for `"nike air max 270 waterproof running"`, BM25 ranks an accessory listing (`D2`, repeating `"nike air max 270 waterproof"`) #1, while dense cosine ranks a synonym listing (`D3`, `"water resistant cushioned jogging sneakers..."`) #1. Both RRF and min-max convex combination promote `D1` (the actual waterproof Nike Air Max 270 running shoe) to #1.

```python
import math

# 1. BM25 TF saturation (Slide 13, k1 = 1.2, |d| = avgdl)
k1 = 1.2
for tf in (1, 2, 3, 5, 10):
    print(f"tf={tf:2d} | raw={tf:2d} | 1+ln={1.0 + math.log(tf):.2f} | bm25_tf={tf * (k1 + 1.0) / (tf + k1):.2f}")

# 2. Slide 38 RRF table (k = 60)
def rrf(ranks, k=60):
    return sum(1.0 / (k + r) for r in ranks if r is not None)

for doc, ranks in [("A", (1, 10)), ("B", (3, 3)), ("C", (None, 1))]:
    print(f"Slide38 Doc {doc}: RRF={rrf(ranks):.4f}")

# 3. Hybrid search on a 5-document sneaker catalog (inspired by Slide 35)
docs = {
    "D1": "nike air max 270 waterproof trail running shoes for wet mountain paths in winter",
    "D2": "nike air max 270 waterproof spray and nike air max 270 waterproof cover",
    "D3": "water resistant cushioned jogging sneakers for rainy marathons",
    "D4": "nike air max 90 leather casual sneakers",
    "D5": "gore tex trail footwear for muddy forest paths",
}
query = "nike air max 270 waterproof running"

def tokenize(text):
    return text.lower().split()

N = len(docs)
doc_tokens = {d: tokenize(txt) for d, txt in docs.items()}
avgdl = sum(len(toks) for toks in doc_tokens.values()) / N

def bm25_scores(q, k1=1.2, b=0.75):
    q_terms = tokenize(q)
    scores = {}
    for d, toks in doc_tokens.items():
        score, dl = 0.0, len(toks)
        for t in q_terms:
            tf = toks.count(t)
            if tf == 0:
                continue
            df = sum(1 for dt in doc_tokens.values() if t in dt)
            idf = math.log((N - df + 0.5) / (df + 0.5) + 1.0)
            score += idf * (tf * (k1 + 1.0)) / (tf + k1 * (1.0 - b + b * dl / avgdl))
        scores[d] = score
    return scores

# 4-d semantic vectors: [running_footwear, waterproof, brand_airmax, exact_270]
vec_docs = {
    "D1": (0.85, 0.85, 0.80, 0.30),
    "D2": (0.10, 0.65, 0.70, 0.45),
    "D3": (0.98, 0.98, 0.55, 0.05),
    "D4": (0.45, 0.10, 0.90, 0.10),
    "D5": (0.90, 0.92, 0.15, 0.00),
}
vec_q = (0.95, 0.95, 0.65, 0.20)

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / (
        math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    )

def minmax(scores):
    lo, hi = min(scores.values()), max(scores.values())
    return {d: (s - lo) / (hi - lo) if hi > lo else 0.0 for d, s in scores.items()}

bm25 = bm25_scores(query)
dense = {d: cosine(vec_q, v) for d, v in vec_docs.items()}

bm25_ranked = [d for d, s in sorted(bm25.items(), key=lambda x: -x[1]) if s > 0]
dense_ranked = [d for d, _ in sorted(dense.items(), key=lambda x: -x[1])]
bm25_rank = {d: i + 1 for i, d in enumerate(bm25_ranked)}
dense_rank = {d: i + 1 for i, d in enumerate(dense_ranked)}

rrf_scores = {d: rrf((bm25_rank.get(d), dense_rank.get(d)), k=60) for d in docs}
bm25_norm, dense_norm = minmax(bm25), minmax(dense)
convex_scores = {d: 0.5 * dense_norm[d] + 0.5 * bm25_norm[d] for d in docs}

print("BM25 top-1:", bm25_ranked[0], "| Dense top-1:", dense_ranked[0])
for d in sorted(rrf_scores, key=lambda x: -rrf_scores[x]):
    r_b = bm25_rank.get(d, "-")
    r_d = dense_rank.get(d, "-")
    print(f"{d} | BM25={bm25[d]:.3f} (#{r_b}) | Dense={dense[d]:.3f} (#{r_d}) | RRF={rrf_scores[d]:.4f} | Convex={convex_scores[d]:.3f}")
# tf= 1 | raw= 1 | 1+ln=1.00 | bm25_tf=1.00
# tf= 2 | raw= 2 | 1+ln=1.69 | bm25_tf=1.38
# tf= 3 | raw= 3 | 1+ln=2.10 | bm25_tf=1.57
# tf= 5 | raw= 5 | 1+ln=2.61 | bm25_tf=1.77
# tf=10 | raw=10 | 1+ln=3.30 | bm25_tf=1.96
# Slide38 Doc A: RRF=0.0307
# Slide38 Doc B: RRF=0.0317
# Slide38 Doc C: RRF=0.0164
# BM25 top-1: D2 | Dense top-1: D3
# D1 | BM25=4.086 (#2) | Dense=0.988 (#2) | RRF=0.0323 | Convex=0.970
# D2 | BM25=4.271 (#1) | Dense=0.787 (#4) | RRF=0.0320 | Convex=0.599
# D4 | BM25=1.843 (#3) | Dense=0.737 (#5) | RRF=0.0313 | Convex=0.216
# D3 | BM25=0.000 (#-) | Dense=0.992 (#1) | RRF=0.0164 | Convex=0.500
# D5 | BM25=0.000 (#-) | Dense=0.936 (#3) | RRF=0.0159 | Convex=0.390
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Lexical vs vector search**: which query types each handles; the BEIR result (S4–S7).
> - **Flat index memory**: compute $N \times d \times 4$ bytes (S6, S22).
> - **BM25**: write the formula, explain $k_1$ (saturation) and $b$ (length normalization), compare with raw TF-IDF (S11–S13).
> - **Beyond BM25**: BM25F, RM3, doc2query, SPLADE; **Vietnamese word segmentation** (S14–S18).
> - **ANN indexes**: Flat, IVF-Flat, IVF-PQ, HNSW: memory, recall, build cost, knobs (S24–S31).
> - **Hybrid search**: min-max normalization, convex combination, CombSUM, CombMNZ, **RRF**; two-stage re-ranking (S34–S41).
> - Easy to confuse: **an index is not an encoder**; **HNSW is not always better than IVF-PQ** (memory) (S23, S29–S31).

## Common misconceptions and important distinctions

- **"Vector search has replaced BM25 everywhere."** False. On zero-shot out-of-domain benchmarks like BEIR (S5), BM25 still matches or beats several dense retrievers (`DPR`, `ANCE`, `TAS-B`, `GenQ`), and excels on exact IDs, version numbers, and negation (S4).
- **"Raw TF-IDF and BM25 behave similarly for repeated words."** False. Raw TF grows linearly without bound, whereas BM25's term-frequency factor saturates strictly below $k_1 + 1$ ($2.2$ when $k_1 = 1.2$), while also normalizing by $|d|/\text{avgdl}$ (S11–S13).
- **"Splitting Vietnamese on spaces is good enough for BM25."** False. Space-splitting breaks compound words (`Học_sinh` $\to$ `Học` + `sinh`, `sinh_học` $\to$ `sinh` + `học`) and corrupts meaning; word segmentation (`VnCoreNLP`, `underthesea`, `pyvi`) is needed before indexing (S16).
- **"IVF and PQ fix bad embeddings."** False. Index structures (`IVF`, `PQ`, `HNSW`) solve *memory and latency* scaling ($N \times d$), not *encoder* weaknesses such as negation, exact codes, or domain shift (S23).
- **"You can add raw BM25 scores and cosine similarities directly."** False. BM25 scores are unbounded (e.g., $23.1$) while cosine similarities lie in $[-1, 1]$ (e.g., $0.82$). Score fusion requires normalization (such as min-max) first, whereas RRF bypasses score scales by fusing ranks (S37–S38).
- **"HNSW is always better than IVF-PQ."** HNSW offers top speed and recall when vectors and graph links fit in RAM ($\approx 3{,}330$ bytes per 768-d vector at $M=32$), but builds slowly, resists deletions, and cannot match IVF-PQ's $\approx 72$ bytes/vector footprint under tight RAM limits (S28–S29).

## Summary

- Lexical search and vector search fail on complementary query types: exact codes/negation favor lexical search, while synonyms, paraphrases, and cross-lingual/cross-modal queries favor vector search (S4, S7).
- **BM25** improves on plain TF-IDF via saturating term frequency (bounded by $k_1 + 1$) and length normalization ($b$); modern sparse retrieval adds fields (`BM25F`), query/document expansion (`RM3`, `doc2query`), and learned weights (`SPLADE`), while Vietnamese requires word segmentation (S11–S16).
- Exact **Flat** vector search breaks on memory first at large $N$ ($3\text{ GB}$ at 1M, $307\text{ GB}$ at 100M, $18\text{ TB}$ at 5.85B 768-d vectors) (S6, S22). **ANN** indexes trade a small amount of recall via space partitioning (`IVF`), vector compression (`PQ`, scalar/binary quantization), or proximity graphs (`HNSW`) (S24–S29).
- **Hybrid search** combines BM25 and ANN lists using normalized score fusion (**convex combination**, **CombSUM/CombMNZ**) or rank fusion (**RRF**, $k=60$), optionally followed by a **cross-encoder** re-ranker over the top 100–1,000 candidates (S35–S40).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **lexical search** | matching the query's words in documents (e.g. BM25) |
| **vector (dense) search** | comparing embedding vectors of query and documents |
| **BM25** | TF-IDF-like scoring with saturating term frequency and length normalization |
| **saturation ($k_1$)** | repeated words add less and less score |
| **BEIR** | a benchmark of many retrieval datasets used to test zero-shot retrieval |
| **word segmentation** | splitting text into words, needed for Vietnamese before indexing |
| **Flat index** | exact search: compare the query with every stored vector |
| **IVF / PQ / HNSW** | cluster-based lists / compressed codes / layered neighbour graph |
| **hybrid search** | combining lexical and vector results |
| **min-max normalization** | rescaling scores to [0, 1] using the smallest and largest score |
| **CombSUM / CombMNZ** | sum of normalized scores / the same multiplied by how many lists found the item |

## Review questions

1. Give two concrete query examples from the lecture where embedding search fails and two where keyword search fails.
2. What did the BEIR benchmark (Thakur et al., 2021) show about BM25 compared with dense retrievers?
3. Calculate the raw memory of a `Flat` index for 100 million 768-d `float32` vectors, and explain why ANN indexes are viable despite losing some recall.
4. State the two problems with plain TF-IDF and explain how $k_1$ and $b$ in the BM25 formula address them.
5. Contrast query expansion (`RM3`) and document expansion (`doc2query`) in terms of when work happens and how they interact with latency.
6. Why does splitting `"Học sinh học sinh học"` on whitespace harm Vietnamese lexical search, and how is this handled in Elasticsearch?
7. Compare `IVF-Flat`, `IVF-PQ` ($m = 64$), and `HNSW` ($M = 32$) for 768-d vectors in memory per vector, training requirement, and main tuning knob.
8. Explain why score-based hybrid fusion requires normalization before adding BM25 and cosine scores, and compute the RRF score ($k = 60$) for a document ranked 2nd by BM25 and 4th by dense search.
9. Why might you *not* deploy hybrid search even when queries are mixed?
10. What is the role of a cross-encoder in a two-stage retrieval pipeline, and why is it not run over the entire corpus?

> [!question]- Short answers
> 1. Embedding search misses exact codes (`error 0x80070005`), version numbers (`"iPhone 15"` returning `"iPhone 14"`), and negation (`"laptop without a dedicated GPU"`). Keyword search misses queries with no shared words (`"movie about a ship that sinks after hitting an iceberg"`), synonyms (`"car"` vs. `"automobile"`), and cross-lingual queries (Vietnamese query, English document).
> 2. On zero-shot out-of-domain datasets, BM25 matched or beat many dense retrievers (`DPR`, `ANCE`, `TAS-B`, `GenQ`), whereas `docT5query`, `ColBERT`, and `BM25+CE` improved over BM25 on average.
> 3. $10^8 \times 768 \times 4\text{ B} = 307.2\text{ GB}$ (about 307 GB). Memory and cost break before speed, and embeddings are already approximate representations of semantics, so small recall drops are acceptable.
> 4. Plain TF-IDF has unbounded linear TF and rough length handling. In BM25, $k_1$ makes TF saturate strictly below $k_1 + 1$, and $b$ scales length normalization via $|d|/\text{avgdl}$ ($b = 0$ disables it).
> 5. Query expansion (`RM3`) rewrites the query at search time (adding per-query latency), whereas document expansion (`doc2query`) appends predicted queries once at indexing time.
> 6. Space-splitting produces 5 syllable tokens (`Học`, `sinh`, `học`, `sinh`, `học`) and loses compound-word boundaries (`Học_sinh` = student, `sinh_học` = biology). Because Elasticsearch lacks a built-in Vietnamese analyzer, text must be pre-segmented (e.g., with `VnCoreNLP`, `underthesea`, or `pyvi`) or handled via a plugin.
> 7. `IVF-Flat`: ~3,080 B/vector, k-means training, knob `nprobe`. `IVF-PQ` ($m=64$): ~72 B/vector, k-means + PQ training, knobs `nprobe`, `m`. `HNSW` ($M=32$): ~3,330 B/vector, no training, knob `efSearch`.
> 8. BM25 is unbounded (e.g., 23.1) while cosine similarity is $\le 1$ (e.g., 0.82), so raw sums would ignore cosine. For ranks 2 and 4 with $k = 60$: $\frac{1}{60 + 2} + \frac{1}{60 + 4} = \frac{1}{62} + \frac{1}{64} \approx 0.03175$.
> 9. If one retriever is much weaker (pulling fused results down), if the latency budget is very tight, or if maintaining and syncing two separate indexes is operationally infeasible.
> 10. A cross-encoder reads the query and candidate document together to produce highly accurate top-10 rankings; running it on millions of documents is far too slow, so it re-ranks only the top 100–1,000 candidates from BM25 + ANN.

## References

- Lecture slides: `Seminar-Lexical-vs-Vector-Search (local teaching source)` (Information Retrieval seminar, private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (private).
- Slide 44 bibliography:
  - Manning, Raghavan & Schütze (2008). *Introduction to Information Retrieval*.
  - Robertson & Zaragoza (2009). *The Probabilistic Relevance Framework: BM25 and Beyond*.
  - Thakur et al. (2021). *BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models*. NeurIPS.
  - Nogueira et al. (2019). *Document Expansion by Query Prediction*.
  - Formal et al. (2021). *SPLADE: Sparse Lexical and Expansion Model for First Stage Ranking*. SIGIR.
  - Cormack, Clarke & Büttcher (2009). *Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods*. SIGIR.
  - Fox & Shaw (1994). *Combination of Multiple Searches*. TREC-2.
  - Bruch, Gai & Ingber (2023). *An Analysis of Fusion Functions for Hybrid Retrieval*. ACM TOIS.
  - Jégou, Douze & Schmid (2011). *Product Quantization for Nearest Neighbor Search*. IEEE TPAMI.
  - Malkov & Yashunin (2018). *Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs*. IEEE TPAMI.
  - Johnson, Douze & Jégou (2019). *Billion-scale Similarity Search with GPUs*. IEEE Transactions on Big Data.
  - Subramanya et al. (2019). *DiskANN: Fast Accurate Billion-point Nearest Neighbor Search on a Single Node*. NeurIPS.
  - Aumüller, Bernhardsson & Faithfull (2020). *ANN-Benchmarks*. Information Systems.

Prerequisite: [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
