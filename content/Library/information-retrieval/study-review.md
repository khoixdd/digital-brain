---
title: Exam Preparation
note_id: information-retrieval-study-review
lang: en
type: article
sources:
  - Lecture notes of this site (see links below)
created: 2026-12-08
modified: 2026-12-12
content_status: draft
review_status: unreviewed
tags:
  - information-retrieval
  - exam-prep
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Incomplete
> This page covers all 14 written Information Retrieval lecture notes (Lectures 1–9). Syllabus sessions without dedicated slide decks (S02 Web Crawling, S07 Index Construction, S09 Text Retrieval Systems, S12 Interface Design) are not covered yet. This page contains study material only, not information about exam dates, formats, or grading.

## How to use this page

Every lecture note now ends with an **Exam focus** box; read it first. Then, for each lecture: check every item of the checklist without looking at the notes, then answer the practice questions on paper. Follow the links back to each lecture note for full derivations and runnable Python implementations.

## Lecture 1 — Introduction to Information Retrieval

Notes: [[Library/information-retrieval/introduction|Lecture 1]]

**Checklist**

- [ ] Define information retrieval and explain how it addresses information overload and unstructured data.
- [ ] Trace the major milestones from Vannevar Bush's *memex* (1945) through Cranfield, SMART, and TREC to web search engines.
- [ ] Formulate the standard IR task (corpus, query string, ranked documents) and distinguish **lexical gap** from **semantic gap**.
- [ ] Explain why relevance is subjective and name the five demands on modern search engines.
- [ ] Compare IR with database systems (DBs) and natural language processing (NLP), and explain how they converge.

**Practice questions**

1. Give one concrete example of a **lexical gap** and one of a **semantic gap** for the same user information need.
2. Why is SQL `SELECT ... WHERE` over relational tables insufficient for general document search?

> [!example]- Answers
> 1. Lexical gap: query `"heart attack"` misses a paper saying `"myocardial infarction"`. Semantic gap: a query `"apple"` cannot tell whether the user wants the fruit or the technology company without intent/context.
> 2. Relational DBs assume a fixed schema, exact Boolean predicates, and deterministic set results; IR searches unstructured text/media with imprecise queries and ranks results by estimated relevance.

## Lecture 2 — Boolean Retrieval and the Vector Space Model

Notes: [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]]

**Checklist**

- [ ] Distinguish an **information need** from a **query**, and explain Boolean Retrieval vs. Ranked Retrieval.
- [ ] Build a term-document incidence matrix and an inverted index (dictionary + sorted postings lists with document frequencies).
- [ ] Trace postings intersection (`AND`), union (`OR`), negation (`NOT`), and optimal multi-term ordering by ascending document frequency.
- [ ] Explain tokenization, case folding, stopword removal, stemming, and lemmatization tradeoffs.
- [ ] Compute raw, log-weighted ($1 + \log_{10} \text{tf}$), and augmented TF, $\text{idf}_t = \log_{10}(N / \text{df}_t)$, $\text{tf-idf}_{t,d}$, and SMART notation (e.g. `lnc.ltc`).
- [ ] Compute Euclidean distance vs. **cosine similarity** between normalized document and query vectors, and trace inverted-index score accumulation.

**Practice questions**

1. Given postings `p1 = [2, 4, 8, 16]` and `p2 = [1, 4, 5, 16, 20]`, trace the two-pointer `INTERSECT(p1, p2)` steps.
2. In a corpus of $N = 10{,}000$ documents, term `retrieval` appears in $\text{df} = 100$ documents and occurs $10$ times in document $d$. Compute its log-weighted TF and IDF, and its unnormalized `ltn` weight.
3. Why does cosine similarity outperform raw Euclidean distance for comparing documents of different lengths?

> [!example]- Answers
> 1. Compare `(2,1)` advance `p2`; `(2,4)` advance `p1`; `(4,4)` emit `4`, advance both; `(8,5)` advance `p2`; `(8,16)` advance `p1`; `(16,16)` emit `16`, advance both; `p1` ends. Result: `[4, 16]`.
> 2. $\text{wf} = 1 + \log_{10}(10) = 2$, $\text{idf} = \log_{10}(10{,}000 / 100) = 2$, so $\text{tf-idf} = 2 \times 2 = 4$.
> 3. Repeating a document verbatim doubles all term counts and increases Euclidean distance from a short query, whereas cosine similarity normalizes by vector length ($\ell_2$ norm) and measures only the angle between term distributions.

## Lecture 3.1 — Local Features

Notes: [[Library/information-retrieval/local-features|Lecture 3.1]]

**Checklist**

- [ ] Compute discrete image gradients $I_x, I_y$, gradient magnitude, and orientation.
- [ ] Explain why local features beat global histograms under occlusion, clutter, and viewpoint changes, and list the four properties of good local features.
- [ ] Derive the Harris corner detector from $E(u, v) \approx [u\ v]\,M\,[u\ v]^T$: classify flat, edge, and corner regions via $(\lambda_1, \lambda_2)$ and $R = \det(M) - \alpha(\operatorname{trace}(M))^2$.
- [ ] Explain rotation invariance vs. scale non-invariance of Harris, and how LoG / **Difference of Gaussians (DoG)** achieves automatic scale selection.
- [ ] Walk through the full **SIFT** pipeline: scale-space extrema ($3\times 3\times 3$ NMS), 3D quadratic refinement + edge/low-contrast filtering, 36-bin orientation assignment ($0.8\times$ peak), and the $4\times 4\times 8 = 128$-D descriptor with $\ell_2$ normalize–clamp $0.2$–renormalize.

**Practice questions**

1. Suppose the structure tensor at a pixel has eigenvalues $\lambda_1 = 500$ and $\lambda_2 = 12$. With $\alpha = 0.05$, compute $R$ and classify the region.
2. Why does SIFT clamp descriptor entries at $0.2$ and renormalize?
3. How many neighboring pixels are checked in SIFT's 3D scale-space non-maximum suppression?

> [!example]- Answers
> 1. $\det(M) = 6{,}000$, $\operatorname{trace}(M) = 512$, so $R = 6{,}000 - 0.05 \times 512^2 = 6{,}000 - 13{,}107.2 = -7{,}107.2 < 0$. Large negative $R$ ($\lambda_1 \gg \lambda_2$) indicates an **edge**.
> 2. Clamping at $0.2$ reduces the influence of large gradient magnitudes from non-linear illumination changes (e.g., specular highlights) while preserving relative orientation distributions after renormalization.
> 3. $26$ neighbors: $8$ in the same scale, $9$ in the scale above, and $9$ in the scale below ($3\times 3\times 3 - 1 = 26$).

## Lecture 3.2 — Bag of Visual Features

Notes: [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]]

**Checklist**

- [ ] Contrast image recognition with instance-level image retrieval, and diagram the shortlist + re-ranking CBIR pipeline.
- [ ] Trace the four steps of **Bag of Visual Features (BoVW)**: local feature extraction, $k$-means visual vocabulary construction, vector quantization, and histogram encoding.
- [ ] Compute TF-IDF weights for visual words and explain why an **inverted file** makes BoVW retrieval fast.
- [ ] Describe **Vocabulary Trees** (hierarchical $k$-means): lookup cost $O(kL)$ vs. flat $O(k^L)$, online insertion, and entropy node weighting $w_i = \log(N / N_i)$.
- [ ] Explain why BoVW discards spatial layout and how **Spatial Pyramid Matching (SPM)** restores coarse geometry with level weights $1/4, 1/4, 1/2$.

**Practice questions**

1. A vocabulary tree has branching factor $k = 10$ and depth $L = 6$. How many leaf visual words does it have, and how many centroid comparisons does one descriptor require?
2. For an $L = 2$ spatial pyramid with $K = 3$ visual words, what is the total descriptor dimension?

> [!example]- Answers
> 1. $k^L = 10^6 = 1{,}000{,}000$ leaves, while descending the tree checks only $k \times L = 60$ centroids per descriptor.
> 2. Cells across levels $0, 1, 2$: $1 + 4 + 16 = 21$ cells; $21 \times 3 = 63$ dimensions.

## Lecture 4 — Evaluation of IR Systems

Notes: [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]]

**Checklist**

- [ ] Explain why relevance is assessed relative to the **information need** rather than the query string, and why raw accuracy is unsuitable for IR.
- [ ] Compute Precision, Recall, $F_\beta$ / $F_1$, $E$-measure, and R-Precision from a confusion matrix or ranked list.
- [ ] Compute **interpolated precision** $P_{\text{interp}}(r) = \max_{r' \ge r} P(r')$ and 11-point interpolated average precision.
- [ ] Compute **Average Precision (AP)** and **Mean Average Precision (MAP)**, remembering to divide by the **total** number of relevant documents (unretrieved relevant docs contribute $0$).
- [ ] Compute **CG**, **DCG**, **IDCG**, and **NDCG** for graded relevance judgments, and distinguish relevance from **marginal relevance** (diversity/novelty).

**Practice questions**

1. A query has $4$ relevant documents in the collection. A system returns $6$ results with relevance `[1, 0, 1, 0, 0, 1]`. Compute `P@6`, `Recall@6`, `R-Precision`, and `AP`.
2. Given graded relevance at ranks 1–4 of `[3, 2, 0, 1]` and ideal `[3, 2, 1, 0]`, compute $\text{DCG}@4$ and $\text{NDCG}@4$ using the slide formula ($\text{rel}_1 + \sum_{i=2}^{p} \text{rel}_i / \log_2 i$).

> [!example]- Answers
> 1. $3$ retrieved relevant out of $4$ total: $P@6 = 3/6 = 0.5$, $\text{Recall}@6 = 3/4 = 0.75$. Since $R = 4$, top-4 contains $2$ relevant so $\text{R-Precision} = 2/4 = 0.5$. Relevant docs at ranks 1, 3, 6 give precisions $1/1, 2/3, 3/6$; $\text{AP} = (1 + 2/3 + 1/2 + 0)/4 = 13/24 \approx 0.5417$.
> 2. $\text{DCG}@4 = 3 + 2/\log_2(2) + 0/\log_2(3) + 1/\log_2(4) = 3 + 2 + 0 + 0.5 = 5.5$. $\text{IDCG}@4 = 3 + 2/\log_2(2) + 1/\log_2(3) + 0 = 5 + 1/1.585 \approx 5.6309$. $\text{NDCG}@4 \approx 5.5 / 5.6309 \approx 0.9768$.

## Lecture 5.1 — Feature Matching

Notes: [[Library/information-retrieval/feature-matching|Lecture 5.1]]

**Checklist**

- [ ] Compare SSD thresholding vs. **Lowe's Nearest Neighbor Distance Ratio (NNDR)** $d_1 / d_2$ and explain why NNDR suppresses repetitive-texture false matches.
- [ ] Interpret ROC curves (TPR vs. FPR) and AUC as matching thresholds vary.
- [ ] Compare approximate nearest-neighbor structures for descriptors: K-D trees (curse of dimensionality beyond ~20-D), Best-Bin-First (BBF), hierarchical $k$-means, and FLANN/FAISS.
- [ ] Formulate 2D **homography** ($3\times 3$, 8 DoF) and **Direct Linear Transform (DLT)** via SVD ($A\mathbf{h} = \mathbf{0}$).
- [ ] Trace **RANSAC**: minimum sample size $s$, iteration formula $k = \lceil \log(1-p) / \log(1 - w^s) \rceil$, consensus counting, and least-squares refit on all inliers.

**Practice questions**

1. For a 2D homography ($s = 4$ correspondences), suppose the inlier ratio is $w = 0.5$ and we want success probability $p = 0.99$. How many RANSAC iterations $k$ are required?
2. Why does a single global descriptor distance threshold still fail on repeating architectural facades?

> [!example]- Answers
> 1. $w^s = 0.5^4 = 0.0625$, $\log_{10}(1 - 0.99) = -2$, $\log_{10}(0.9375) \approx -0.02803$, so $k = \lceil -2 / -0.02803 \rceil = \lceil 71.36 \rceil = 72$ iterations.
> 2. A true corner on a repeating window has a very similar descriptor to several neighboring windows, so $d_1 \approx d_2$ ($d_1/d_2 \approx 1$); SSD alone accepts ambiguous matches, whereas NNDR rejects them.

## Lecture 5.2 — Landmark Retrieval

Notes: [[Library/information-retrieval/landmark-retrieval|Lecture 5.2]]

**Checklist**

- [ ] Explain the **two-stage** landmark retrieval architecture: fast global shortlist (CNN or BoVW) + spatial/geometric re-ranking (local feature matching + RANSAC).
- [ ] Summarize Google Landmarks Dataset v2 (GLDv2) challenges: long-tail instance distribution, intra-class viewpoint/lighting/weather/season variation, and cross-modality/interior-exterior pairs.
- [ ] Explain why CNN classification-based retrieval alone can miss small/occluded landmarks and why hybrid CNN + local feature verification wins.

**Practice questions**

1. Why do modern landmark retrieval systems avoid running RANSAC directly against all 5 million database images?
2. Give two failure modes from the slides where global similarity struggles without local geometric verification or multi-view coverage.

> [!example]- Answers
> 1. Exhaustive pairwise local-feature matching + RANSAC over millions of images is computationally prohibitive; a global embedding or BoVW inverted file narrows candidates to a small top-$K$ shortlist in milliseconds, and RANSAC verifies only those $K$ candidates.
> 2. Severe occlusion/crop/viewpoint shifts (e.g., Goryokaku aerial vs. street view) and cross-modality pairs (historic paintings/postcards vs. modern photos, e.g., Teatro Español).

## Lecture 6 — Image Encoding

Notes: [[Library/information-retrieval/image-encoding|Lecture 6]]

**Checklist**

- [ ] Trace the progression from handcrafted encodings (BoVW, Spatial Pyramid) to deep encodings (classification CNNs, autoencoders, Siamese networks, CLIP).
- [ ] Derive the equivalence between $L_2$-normalized squared Euclidean distance and cosine similarity: $\|u - v\|_2^2 = 2 - 2\langle u, v \rangle$.
- [ ] Contrast supervised metric losses (**contrastive loss**, **triplet loss** with margin) with self-supervised losses (**SimCLR** NT-Xent, **Barlow Twins**, **VICReg**, **BYOL**, **DINO**, **SimSiam**).
- [ ] Explain two-stage pre-training + task-specific fine-tuning, CLIP zero-shot transfer, and object-level spliced image retrieval (`OE-NET`).

**Practice questions**

1. A triplet $(a, p, n)$ has $d(a, p) = 0.4$, $d(a, n) = 0.7$, and margin $m = 0.5$ (using squared $L_2$ distance). Compute the triplet loss $\mathcal{L} = \max(0, d(a, p) - d(a, n) + m)$.
2. Why does a standard cross-entropy classification CNN require adaptation or metric fine-tuning for open-set instance retrieval?

> [!example]- Answers
> 1. $\mathcal{L} = \max(0, 0.4 - 0.7 + 0.5) = 0.2 > 0$, so the triplet is active and pushes $n$ farther from $a$ relative to $p$.
> 2. Classification trains features to separate known training categories, not unseen test instances; fine-tuning with contrastive/triplet/ArcFace-style metric losses shapes the embedding space so same-instance images cluster tightly regardless of unseen classes.

## Lecture 7.1 — Interactive Search with Relevance Feedback

Notes: [[Library/information-retrieval/interactive-search|Lecture 7.1]]

**Checklist**

- [ ] Diagram the closed-loop relevance feedback (RF) architecture and explain its role in bridging low-level features and high-level user concepts.
- [ ] Write and compare **Optimal Query**, **Standard Rocchio** ($\alpha, \beta, \gamma = 1, 0.75, 0.25$), **Ide Regular**, and **Ide "Dec Hi"**.
- [ ] Explain **Pseudo / Blind Relevance Feedback**, Boolean constraints, and **query drift** (e.g., `copper mines` $\to$ `Chile`).
- [ ] Contrast natural-language feedback architectures for fashion/image retrieval (CLIP combiners, CoSMo, FashionVLP) and multi-turn dialog-based image retrieval.

**Practice questions**

1. Given $\vec{q} = (1, 0)$, relevant docs $\vec{d}_1 = (0.8, 0.6)$, $\vec{d}_2 = (0.6, 0.8)$, and irrelevant doc $\vec{d}_3 = (0, 1)$, compute $\vec{q}'$ under Standard Rocchio ($\alpha=1, \beta=0.75, \gamma=0.25$).
2. How does Ide "Dec Hi" differ from Ide Regular on negative feedback?

> [!example]- Answers
> 1. $\vec{q}' = (1, 0) + \frac{0.75}{2}(1.4, 1.4) - \frac{0.25}{1}(0, 1) = (1, 0) + (0.525, 0.525) - (0, 0.25) = (1.525, 0.275)$.
> 2. Ide Regular sums all marked non-relevant vectors (unnormalized), while Ide "Dec Hi" subtracts only the **single highest-ranked** non-relevant vector ($|D^-| = 1$).

## Lecture 7.2 — Interactive Search & Relevance Feedback for Multimedia Retrieval

Notes: [[Library/information-retrieval/interactive-search-and-relevance-feedback|Lecture 7.2]]

**Checklist**

- [ ] Compare explicit, implicit, and pseudo feedback across text and multimedia embeddings.
- [ ] Contrast the four classic CBIR RF families: feature re-weighting (MARS), learned Mahalanobis metric (MindReader), **Bayesian target search (PicHunter)**, and **SVM Active Learning** (margin sampling).
- [ ] Explain visual pseudo-feedback and graph re-ranking: **AQE**, **$\alpha$QE**, **DBA**, diffusion, and **$k$-reciprocal re-ranking**, plus query drift mitigation (verified QE, inliers).
- [ ] Analyze sub-second loop constraints with ANN indexes (IVF, PQ, HNSW): which RF methods only modify the query vector vs. rebuild the index.
- [ ] Explain **residual evaluation** (freezing/removing already-judged positives) and why evaluating RF on top of seen items overestimates gains.

**Practice questions**

1. Why can Rocchio and $\alpha$QE run on top of an existing HNSW/IVF index without rebuilding it, whereas MindReader or fine-tuned encoders cannot?
2. On a round-1 top-3 list `[R, N, R]` (with 4 total relevant items in the collection), a round-2 list returns `[R_1, R_2, R_new, N]`. Under **residual evaluation**, what is the round-2 `P@2`?

> [!example]- Answers
> 1. Rocchio and $\alpha$QE only update the query vector $\vec{q}'$ and re-query the unchanged database vectors; MindReader changes the distance metric $M$ and fine-tuning changes database embeddings, breaking precomputed index geometry.
> 2. Removing the already-seen positives $R_1, R_2$ leaves `[R_new, N]` in the residual pool, so `P@2` on unseen items is $1/2 = 0.5$.

## Lecture 8.1 — Composed Image Retrieval

Notes: [[Library/information-retrieval/composed-image-retrieval|Lecture 8.1]]

**Checklist**

- [ ] Formulate **Composed Image Retrieval (CIR)**: $q = (I_{\text{ref}}, T_{\text{mod}})$ and explain why vector averaging/SLERP of CLIP embeddings has blind spots (e.g., negation collapse).
- [ ] Compare dual-encoder vs. cross-encoder CIR architectures, and summarize key supervised models (**TIRG** gated residual, **VAL**, **CoSMo**, **CLIP4Cir**, **CASE**, **ConeSep**).
- [ ] Contrast the four **zero-shot CIR** paradigms: textual inversion (**Pic2Word**, **SEARLE**, **LinCIR**), training-free VLM/LLM pipelines (**CIReVL**, **GRB**), synthetic triplets (**CompoDiff**), and MLLM embedders.
- [ ] Compare benchmarks (**FashionIQ**, **CIRR**, **CIRCO**) and metrics (`Recall@K`, `Recall_subset@K`, `mAP@K`), and explain how false negatives distort single-target recall.

**Practice questions**

1. Why did **CIRCO** introduce `mAP@K` with multiple annotated ground-truth targets instead of relying solely on `Recall@K` like FashionIQ?
2. Write the core gating + residual idea of **TIRG** and explain why a purely linear sum can fail on small edits.

> [!example]- Answers
> 1. Real-world galleries often contain multiple valid target images matching $(I_{\text{ref}}, T_{\text{mod}})$; single-target `Recall@K` penalizes retrieving valid unlabeled matches, whereas multi-ground-truth `mAP@K` rewards retrieving all valid targets near the top.
> 2. TIRG computes $f_{\text{gate}} \odot \phi_x + f_{\text{res}}$, keeping a gated copy of the reference image representation while applying a learned residual change; this preserves unmodified visual details better than unconstrained addition.

## Lecture 8.2 — Sketch-Based Image Retrieval

Notes: [[Library/information-retrieval/sketch-based-image-retrieval|Lecture 8.2]]

**Checklist**

- [ ] Formulate SBIR as cross-modal ranking and name the four core challenges: domain gap, abstraction gap, style variance, and data scarcity.
- [ ] Trace the progression from classical edge-map + GF-HOG + BoVW to deep triplet/Siamese **FG-SBIR** (*Sketch Me That Shoe*, *DSSA*, *SketchMate*).
- [ ] Define **Zero-Shot SBIR (ZS-SBIR)** and Generalized ZS-SBIR, and compare key designs (*Doodle to Search*, *SAKE* anti-forgetting distillation, *ZSE*, *CLIP for All Things*).
- [ ] Contrast object-level SBIR with **Scene-Level SBIR** (*SceneSketcher*, *Partially Does It* with optimal transport) and composed sketch+text queries.

**Practice questions**

1. In ZS-SBIR, why does fine-tuning a pre-trained backbone purely on seen sketch–photo pairs degrade performance on unseen classes, and how does *SAKE* prevent it?
2. Why is scene-level SBIR harder than single-object SBIR?

> [!example]- Answers
> 1. Pure fine-tuning causes catastrophic forgetting of general semantic knowledge; *SAKE* preserves the teacher's pre-trained semantic structure via knowledge distillation alongside cross-modal alignment.
> 2. Scenes contain multiple interacting objects, spatial layout constraints, and partial/incomplete strokes, requiring object-graph or region-wise correspondence rather than one global class vector.

## Lecture 8.3 — Knowledge Graphs & Retrieval-Augmented Generation

Notes: [[Library/information-retrieval/knowledge-graphs-and-rag|Lecture 8.3]]

**Checklist**

- [ ] Explain why standalone LLMs suffer from hallucination, knowledge staleness, and lack of private access control, and how **RAG** addresses them.
- [ ] Define Knowledge Graph triples $(h, r, t)$, translation/bilinear embeddings (TransE, DistMult, ComplEx, RotatE), and multi-hop reasoning.
- [ ] Trace the end-to-end RAG pipeline: chunking, lexical + dense + hybrid retrieval (**RRF**), cross-encoder reranking, and grounded prompt construction with citations.
- [ ] Contrast Vector RAG, **GraphRAG** (entity extraction, community summaries, multi-hop traversal), and **Multimodal RAG** (page-image retrieval like ColPali, KB-VQA).
- [ ] Distinguish retrieval metrics (`Recall@K`, `MRR`, `nDCG@K`) from generation metrics (faithfulness, answer relevance, context precision/recall).

**Practice questions**

1. Why does **GraphRAG** outperform naive chunk-based vector RAG on global summarization or multi-hop relational queries?
2. Compute the Reciprocal Rank Fusion score ($k = 60$) for a chunk ranked #2 by BM25 and #4 by dense search.

> [!example]- Answers
> 1. Chunk retrieval matches local semantic similarity independently per chunk and struggles to synthesize facts spread across many documents or multi-hop entity chains; GraphRAG aggregates entity relations and hierarchical community summaries explicitly.
> 2. $\text{RRF} = \frac{1}{60 + 2} + \frac{1}{60 + 4} = \frac{1}{62} + \frac{1}{64} \approx 0.01613 + 0.01563 = 0.03175$.

## Lecture 9 — Lexical Search vs. Vector Search

Notes: [[Library/information-retrieval/lexical-vs-vector-search|Lecture 9]]

**Checklist**

- [ ] Identify failure modes of pure lexical search (vocabulary mismatch, synonyms, cross-lingual) vs. pure dense vector search (exact codes/IDs, version numbers like `iPhone 15` vs. `14`, negation).
- [ ] Write the **BM25** scoring formula and explain TF saturation ($k_1$) and length normalization ($b$).
- [ ] Compare ANN vector indexes: **Flat** (exact, memory/latency cost), **IVF** (`nlist`, `nprobe`), **PQ** (subvector quantization compression), and **HNSW** (multi-layer navigable small-world graph, `M`, `efConstruction`, `efSearch`).
- [ ] Contrast **Min-Max Convex Combination**, **CombSUM / CombMNZ**, and **Reciprocal Rank Fusion (RRF)**, plus two-stage cross-encoder reranking.

**Practice questions**

1. Storing $10^6$ float32 embeddings of dimension $768$ in a Flat index requires how much raw memory? If PQ splits $768$ dims into $m = 64$ subspaces with $256$ centroids ($1$ byte/code), what is the compressed vector size and compression ratio?
2. Why is RRF often preferred over raw score addition when fusing BM25 and cosine similarity?

> [!example]- Answers
> 1. Raw: $10^6 \times 768 \times 4\text{ B} = 3{,}072{,}000{,}000\text{ B} \approx 3.07\text{ GB}$ ($\approx 2.86\text{ GiB}$). PQ stores $64\text{ bytes}$ per vector instead of $3{,}072\text{ bytes}$ ($48\times$ compression, $\approx 64\text{ MB}$ for $10^6$ codes plus small codebooks).
> 2. BM25 scores are unbounded ($[0, \infty)$) while cosine sits in $[-1, 1]$; RRF depends only on ranks and is invariant to incompatible score scales.

## Easily confused pairs

| Pair | The difference | Note |
| --- | --- | --- |
| IR vs databases | free text, ranked by relevance vs structured data, exact answers | [[Library/information-retrieval/introduction\|L1]] |
| lexical gap vs semantic gap | different word forms vs different words, related meaning | [[Library/information-retrieval/introduction\|L1]] |
| information need vs query | what the user wants vs the words typed | [[Library/information-retrieval/boolean-and-vector-space-retrieval\|L2]] |
| precision vs recall | share of results that are relevant vs share of relevant documents found | [[Library/information-retrieval/boolean-and-vector-space-retrieval\|L2]] |
| df vs TF | documents containing the term vs occurrences in one document | [[Library/information-retrieval/boolean-and-vector-space-retrieval\|L2]] |
| cosine vs Euclidean distance | compares direction vs punishes long documents | [[Library/information-retrieval/boolean-and-vector-space-retrieval\|L2]] |
| detector vs descriptor | where the keypoint is vs what its patch looks like | [[Library/information-retrieval/local-features\|L3.1]] |
| LoG vs DoG | blob detector vs its fast approximation | [[Library/information-retrieval/local-features\|L3.1]] |
| global vs local feature | one vector per image vs one per keypoint | [[Library/information-retrieval/bag-of-visual-features\|L3.2]] |
| 11-point interpolated AP vs MAP | precision at fixed recall levels vs precision at each relevant document, averaged over queries | [[Library/information-retrieval/evaluation-of-ir-systems\|L4]] |
| DCG vs NDCG | discounted gain vs the same divided by the ideal DCG | [[Library/information-retrieval/evaluation-of-ir-systems\|L4]] |
| NNDR small vs large | reliable match vs ambiguous match | [[Library/information-retrieval/feature-matching\|L5.1]] |
| DLT vs RANSAC | fits a homography to all matches vs finds the matches that agree | [[Library/information-retrieval/feature-matching\|L5.1]] |
| contrastive vs triplet loss | pairs with a margin vs anchor–positive–negative with a margin | [[Library/information-retrieval/image-encoding\|L6]] |
| Rocchio vs Ide Regular vs Dec-Hi | averages vs sums vs only the top non-relevant document | [[Library/information-retrieval/interactive-search\|L7.1]] |
| explicit vs pseudo feedback | user marks results vs top results assumed relevant | [[Library/information-retrieval/interactive-search\|L7.1]] |
| dual vs fusion encoder | separate, fast, indexable vs joint, precise, slow | [[Library/information-retrieval/composed-image-retrieval\|L8.1]] |
| ZS-SBIR vs generalized ZS-SBIR | unseen classes only vs seen and unseen mixed | [[Library/information-retrieval/sketch-based-image-retrieval\|L8.2]] |
| faithfulness vs correctness | follows the passages vs is actually true | [[Library/information-retrieval/knowledge-graphs-and-rag\|L8.3]] |
| score fusion vs RRF | needs normalized scores vs uses only ranks | [[Library/information-retrieval/lexical-vs-vector-search\|L9]] |
| index vs encoder | solves memory and speed vs decides what "similar" means | [[Library/information-retrieval/lexical-vs-vector-search\|L9]] |

## Formula sheet

$$
\text{tf-idf}_{t,d} = (1 + \log_{10} \text{tf}_{t,d}) \cdot \log_{10}\!\left(\frac{N}{\text{df}_t}\right), \qquad \cos(\mathbf{q}, \mathbf{d}) = \frac{\mathbf{q} \cdot \mathbf{d}}{\|\mathbf{q}\|_2 \|\mathbf{d}\|_2}
$$

$$
\text{BM25}(q, d) = \sum_{t \in q} \text{IDF}(t) \cdot \frac{f_{t,d}(k_1 + 1)}{f_{t,d} + k_1 \left(1 - b + b \frac{|d|}{\text{avgdl}}\right)}
$$

$$
R_{\text{Harris}} = \det(M) - \alpha (\operatorname{trace}(M))^2, \qquad k_{\text{RANSAC}} = \left\lceil \frac{\log(1 - p)}{\log(1 - w^s)} \right\rceil
$$

$$
P = \frac{\text{TP}}{\text{TP} + \text{FP}}, \qquad R = \frac{\text{TP}}{\text{TP} + \text{FN}}, \qquad F_1 = \frac{2PR}{P + R}, \qquad \text{AP} = \frac{1}{|R_{\text{total}}|} \sum_{k : d_k \in R} P@k
$$

$$
\text{DCG}@p = \text{rel}_1 + \sum_{i=2}^{p} \frac{\text{rel}_i}{\log_2 i}, \qquad \text{NDCG}@p = \frac{\text{DCG}@p}{\text{IDCG}@p}
$$

$$
\|\mathbf{u} - \mathbf{v}\|_2^2 = 2 - 2\langle \mathbf{u}, \mathbf{v} \rangle \quad (\|\mathbf{u}\|_2 = \|\mathbf{v}\|_2 = 1), \qquad \mathcal{L}_{\text{triplet}} = \max\!\left(0,\, d(a, p) - d(a, n) + m\right)
$$

$$
\vec{q}_{\text{Rocchio}} = \alpha \vec{q}_0 + \frac{\beta}{|D_r|} \sum_{\vec{d}_j \in D_r} \vec{d}_j - \frac{\gamma}{|D_{nr}|} \sum_{\vec{d}_k \in D_{nr}} \vec{d}_k, \qquad \text{RRF}(d) = \sum_{r \in \mathcal{R}} \frac{1}{k + \text{rank}_r(d)}
$$

Back to [[Library/information-retrieval/index|Information Retrieval]].
