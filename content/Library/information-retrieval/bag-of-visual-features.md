---
title: Lecture 3.2 — Bag of Visual Features
note_id: information-retrieval-bag-of-visual-features
lang: en
type: article
order: 32
sources:
  - w3-Bag of Features (local teaching source) (slides 1–38)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - ir
  - image-retrieval
  - bag-of-features
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w3-Bag of Features (local teaching source)` (slides 1–38; adapted from Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022, and Fei-Fei Li, *Computer Vision: Foundations and Applications*, Stanford University, **S2**). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** contain explanations, worked calculations, and code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Library/information-retrieval/local-features|Lecture 3.1]]: local keypoints and feature descriptors (e.g., SIFT, SURF).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

[[Library/information-retrieval/local-features|Lecture 3.1]] turned each image into hundreds of SIFT descriptors. Comparing every descriptor of the query with every descriptor of a million database images is far too slow. This lecture borrows the text-retrieval tools of [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]]: group similar descriptors into **visual words** with $k$-means, describe each image as a **histogram** of visual words (a "bag of features"), weight the words with **TF-IDF**, and find candidates with an **inverted file**. Then two improvements: a **vocabulary tree** makes a huge vocabulary fast, and **spatial pyramid matching** puts back some of the layout information that the bag throws away.

In the syllabus teaching plan (§5), Session S06 ("Bag of visual features", mapped by deck title to `w3-Bag of Features (local teaching source)`) builds directly on local image features from [[Library/information-retrieval/local-features|Lecture 3.1]] to ask: **how do we turn thousands of local descriptors per image into a compact representation that scales to large image collections?**

The lecture progresses from content-based image retrieval architecture and the four-step Bag of Features (BoF) pipeline, through TF-IDF weighting and inverted files for fast sparse retrieval, to hierarchical **Vocabulary Trees** (Nistér et al., 2006) for large codebooks, and finally **Spatial Pyramid Matching** (Lazebnik et al., 2006) to restore spatial layout.

**Learning objectives.** After this lecture you should be able to:

- contrast image recognition with content-based image retrieval (CBIR) and explain the shortlist + re-ranking pipeline;
- describe the four steps of Bag of Features (BoF / BoVW): local feature extraction, $k$-means visual vocabulary learning, vector quantization, and visual-word histograms;
- compute TF-IDF weights for visual words and explain how an inverted file exploits histogram sparsity to retrieve candidates without scanning the whole database;
- explain how a Vocabulary Tree (hierarchical $k$-means) addresses vocabulary size and quantization cost, including entropy/IDF node weighting, $L_1$-normalized scoring, and embedded inverted files;
- explain why standard BoF ignores spatial layout and how Spatial Pyramid Matching combines multi-resolution grid histograms with pyramid match kernel weights.

**Roadmap.**

1. From recognition to content-based image retrieval (CBIR): shortlist, then re-rank (§1).
2. Bag of Features in four steps: extract, learn a vocabulary, quantize, count (§2).
3. TF-IDF weights and the inverted file for images (§3).
4. Vocabulary size and the vocabulary tree (§4).
5. Spatial pyramid matching (§5).
6. Python code for a bag-of-visual-words search (§6, supplementary).

**Before you start:** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] (TF-IDF, inverted index, cosine) and [[Library/information-retrieval/local-features|Lecture 3.1]] (SIFT descriptors). It helps to know $k$-means: repeatedly assign points to the nearest centre and move each centre to the mean of its points.

## 1. Image recognition, retrieval, and CBIR architecture

### 1.1 From image recognition to image retrieval

(S3–S5)

- **Image recognition** (S3) assigns semantic labels or identities to images—examples shown on the slide include face recognition, pedestrian detection, and fine-grained category hierarchies (such as *mammal $\to$ placental $\to$ carnivore $\to$ canine $\to$ dog $\to$ working dog $\to$ husky*, or *vehicle $\to$ craft $\to$ watercraft $\to$ sailing vessel $\to$ sailboat $\to$ trimaran*).
- **Image retrieval** (S4) takes a query image (e.g., an airplane or a horse) and ranks database images by visual similarity; precision naturally decreases as more results are returned (the slide illustrates blocks with precisions dropping from 90.00% to 44.44% for airplane and from 94.44% to 36.11% for horse).
- **Image retrieval system pipeline** (S5): a **Query image** is matched against the **Database** to produce a **Shortlist** (e.g., 100 candidate images), which then undergoes **Re-ranking** to promote true visual matches to the top positions.

### 1.2 Content-Based Image Retrieval (CBIR)

(S6–S7)

Searching for an image by comparing raw local features linearly across a huge collection is like finding a needle in a haystack (S6)—far too slow for interactive search. **Visual search**, a.k.a. **Content-Based Image Retrieval (CBIR)**, replaces brute-force scanning with an indexing architecture (S7):

```mermaid
flowchart LR
    Q["Query image"] --> QI["Query Index"]
    DB["Image database"] --> IF["Index File"]
    QI --> CMP["Comparison"]
    IF --> CMP
    CMP --> RES["Result"]
```

- Offline, the **Image database** is converted into an **Index File** (S7).
- Online, the **Query image** is converted into a **Query Index** and matched against the Index File during **Comparison** to produce the ranked **Result** (S7).

## 2. Bag of Features (BoF / BoVW)

### 2.1 Core concept and visual words

(S8–S11)

**Bag of Features (BoF)**, equivalently called **Bag of Visual Words (BoVW)**, represents an image as an **unordered collection of image patches** (S9)—analogous to representing a text document as an unordered bag of words.

- **Visual words are not random patches** (S10): they are extracted from meaningful local structures (the slide illustrates patches corresponding to *face, flowers, building* parts).
- **Two-phase idea** (S8, S11):
  1. Take a collection of images, extract local features, and cluster them to build a **"dictionary"** or **"visual vocabulary"**—a list of common representative features.
  2. Given a new image, extract its local features, find the **closest visual word** in the dictionary for each feature, and summarize the image as a **BoW histogram** of visual-word counts.

### 2.2 The four steps of Bag of Features

(S12–S15)

1. **Feature extraction** (S12): extract local features from images using detectors and descriptors such as **SIFT**, **SURF**, etc. (Recall [[Library/information-retrieval/local-features|Lecture 3.1]].)
2. **Learn visual vocabulary** (S13): cluster the extracted local descriptor vectors across the training images using **$k$-means**. The resulting $k$ cluster centroids form the **visual vocabulary**.
3. **Quantize features using the visual vocabulary** (S14): a **vector quantizer** takes each feature descriptor vector and maps it to the index of the nearest **codevector** in the **codebook**:
   - **Codebook** = visual vocabulary
   - **Codevector** = visual word
4. **Represent images by frequencies of visual words** (S15): count how often each visual word occurs in the image to form a fixed-length frequency histogram (e.g., face images peak on eye/skin visual words, bicycle images peak on wheel/frame words, violin images peak on wood/body words).

> [!note] Supplementary — vector quantization as Voronoi partitioning
> Given a codebook $\mathcal{C} = \{c_1, c_2, \dots, c_K\} \subset \mathbb{R}^D$ learned by $k$-means, quantizing a local descriptor $x \in \mathbb{R}^D$ assigns it to word index
> $$
> q(x) = \arg\min_{j \in \{1, \dots, K\}} \|x - c_j\|_2.
> $$
> Geometrically, each visual word $c_j$ owns a **Voronoi cell** in $\mathbb{R}^D$, and every descriptor falling inside that cell increments bin $j$ of the image's $K$-dimensional BoVW histogram. Because the histogram discards patch coordinates, all images—regardless of resolution or number of keypoints—are mapped to vectors of the same length $K$.

> [!question]- Check yourself — Bag of Features
> - List the four steps of Bag of Features. *Extract local features (e.g. SIFT); learn a visual vocabulary with $k$-means; assign each descriptor to its nearest visual word (vector quantization); count the words into a histogram (S12–S15).*
> - What plays the role of a "word" and of a "document"? *A cluster centre in descriptor space is a word; an image is a document (S8–S11).*

## 3. TF-IDF weighting and inverted files

### 3.1 TF-IDF weighting

(S16)

Instead of comparing raw histogram distances, each visual word $j$ is weighted by its **inverse document frequency (IDF)** so that common, uninformative visual words are down-weighted and rare, discriminative visual words receive higher weight (S16):

- **Term frequency (TF)** of word $j$ in image $I$:

$$
\mathrm{TF}(j, I) = \frac{\text{number of occurrences of } j \text{ in image } I}{\text{number of words in image } I}
$$

- **Inverse document frequency (IDF)** of word $j$:

$$
\mathrm{IDF}(j) = 1 + \log \frac{\text{number of documents}}{\text{number of documents in which } j \text{ appears}}
$$

- **TF-IDF value** of bin $j$ in image $I$:

$$
\mathrm{TFIDF}(j, I) = \mathrm{TF}(j, I) \cdot \mathrm{IDF}(j)
$$

### 3.2 Inverted file (inverted index)

(S17–S21)

- **Why sparsity requires an inverted file** (S17): each image typically has around **1,000** local features, whereas a visual vocabulary has around **100,000** visual words. Consequently, each image's histogram is **extremely sparse** (mostly zeros).
- An **inverted file** (inverted index) is a mapping **from visual words to the database images (documents) containing them** (S17–S18). When querying, the system only needs to consider database images whose non-zero visual-word bins overlap the query image, avoiding a full scan of the collection (S17).
- **Text MapReduce analogy** (S18):
  - *Map* emits `(word, (doc_id, count))` pairs from each document (`Doc 1: one fish, two fish`; `Doc 2: red fish, blue fish`; `Doc 3: cat in the hat`).
  - *Shuffle and Sort / Reduce* groups postings by word (`fish -> (1, 2), (2, 2)`, `blue -> (2, 1)`, etc.).
  - A query (`two`, `red`, `blue`, `fish`) fetches the posting lists for those words, **merges** candidates (`Doc 1, Doc 2`), and **re-ranks** them (`Doc 2, Doc 1`, since `Doc 2` matches three query terms).
- **CBIR inverted-file retrieval pipeline** (S19): a query feature $q$ undergoes **near-cluster search** across Voronoi cells ($c_k, c_2, \dots$) to select relevant posting lists $L_2, \dots, L_k$ in the **Inverted File**, gathering a **Shortlist** of size $T$, which is then **re-ranked** to output the **Top $R$ elements according to estimated distance**.
- **Visual indexing & lookup example** (S20–S21):
  - Image #1 (bridge) contains visual words $w_{23}, w_7, w_7$; Image #2 (bridge) contains $w_{62}, w_7, w_{91}$; Image #3 (Sydney Opera House) contains $w_{76}, w_8, w_1$. The inverted file stores `1 -> [3]`, `7 -> [1, 2]`, `8 -> [3]`, `91 -> [2]` (S20).
  - A new query image of the bridge extracts $w_7$, looks up row `7` in the inverted table, and immediately retrieves candidate images `1, 2` while ignoring Image #3 (S21).

> [!example] Supplementary — TF-IDF calculation on the slide-20 database
> Suppose our database has $N = 3$ images with $n_1 = 3$, $n_2 = 3$, $n_3 = 3$ visual words as shown on slide 20:
> - Word $w_7$ appears in 2 images (Image #1 twice, Image #2 once): $\mathrm{IDF}(w_7) = 1 + \ln(3/2) \approx 1.405$.
> - Word $w_{91}$ appears in only 1 image (Image #2 once): $\mathrm{IDF}(w_{91}) = 1 + \ln(3/1) \approx 2.099$.
> - In Image #1, $\mathrm{TF}(w_7, I_1) = 2/3$, so $\mathrm{TFIDF}(w_7, I_1) = \frac{2}{3} \cdot 1.405 \approx 0.937$.
> - When querying with $w_7$, the inverted file visits only row `7` (`[1, 2]`), never touching Image #3.

### 3.3 Large-scale image search

(S22–S24)

- **Building a large-scale database** (S22):
  1. Extract local features from all database images.
  2. Learn a visual vocabulary using $k$-means (typical $k \approx 100{,}000$).
  3. Compute TF-IDF weights for each visual word.
  4. Build an inverted file mapping visual words to database images.
- **Trade-offs** (S23):
  - *Cons*: retrieval performance degrades as the database grows very large.
  - *Pros*: works well for planar, textured objects such as **CD covers** and **movie posters**; real-time search is possible (e.g., a database of **40,000 CD covers** in Nistér et al., 2006).
- **BoF retrieval example** (S24): querying a photo of three Roman temple columns retrieves matching views of the same columns across variations in crop, viewpoint, illumination, and sky background.

> [!question]- Check yourself — TF-IDF and inverted file
> - Why down-weight a visual word that appears in almost every image? *It does not help tell images apart, just like "the" in text; IDF $= 1 + \log(N/df)$ is small for it (S16).*
> - Why is an inverted file fast for image histograms? *Each histogram has very few non-zero bins (about 1,000 of 100,000), so only images that share a word with the query are visited (S17–S21).*

## 4. Visual vocabulary issues and Vocabulary Trees

### 4.1 Vocabulary size and hierarchical k-means

(S25–S28)

Choosing the visual vocabulary size $K$ involves a fundamental trade-off (S25):

- **Too small**: visual words are too coarse and not representative of all image patches (distinct patterns collapse into the same cluster).
- **Too large**: **quantization artifacts** (similar patches split across neighboring centroids) and **overfitting**, alongside high computational cost when finding the nearest centroid among $K \sim 10^5$–$10^6$ words.

To gain **computational efficiency**, Nistér et al. (2006) introduced **Vocabulary Trees** built by **hierarchical $k$-means clustering** (S25):

1. Start with all extracted descriptors from the database images plotted in feature space (S26).
2. At the root (level 0), run $k$-means with a small branching factor (illustrated with $k = 3$) to partition the descriptors into 3 Voronoi cells (S27).
3. Recursively run $k$-means ($k = 3$) inside each cell to split it into sub-cells at level 2 (yielding $3 \times 3 = 9$ nodes, S28), repeating to depth $L$.

### 4.2 Insertion, querying, node scoring, and embedded inverted files

(S29–S34)

- **Online insertion and quantization** (S29–S30): once the vocabulary tree is built, adding a new image—or quantizing a query image—computes its local descriptors and **drops each descriptor down from the root** along the closest child centroid at every level, tracing a path to a leaf node.
- **Node weighting schemes** (S31): each node $i$ in the tree is assigned a weight $w_i$:
  - *Constant weighting scheme*: $w_i = k$.
  - *Entropy weighting scheme (IDF)*:

$$
w_i = \log\left(\frac{N}{N_i}\right)
$$

  where $N$ is the number of images in the database and $N_i$ is the number of database images with at least one descriptor passing through node $i$. On slide 31 ($N = 4$), an inner node visited by $N_i = 2$ images gets $w = \log(2)$, while a specific leaf visited by $N_i = 1$ image gets $w = \log(4)$.
- **Weighted query/database vectors and $L_1$ scoring** (S32):
  - Query component $q_i = m_i w_i$ and database component $d_i = n_i w_i$, where $m_i$ (resp. $n_i$) is the number of descriptor vectors of the query (resp. database image) whose path passes through node $i$. (Slide 32 example: with $n_i = 2$, the two highlighted nodes contribute $S = 2\log(2)$ and $S = 2\log(4)$.)
  - Each database image is scored by the **$L_1$-normalized difference** between query vector $q$ and database vector $d$:

$$
s(q, d) = \left\| \frac{q}{\|q\|} - \frac{d}{\|d\|} \right\|
$$

  The winning database image is the one sharing the most common weighted information with the query image (S32, S34).
- **Embedded inverted file in the vocabulary tree** (S33):
  - The inverted file of an **inner node** is the concatenation of its children's inverted files (so inner-node lists need not be stored separately if leaves are traversed).
  - Each node's inverted file stores the **image ID** and the **term frequency** $t_i = \frac{n_{id}}{n_d}$, where $n_{id}$ is the number of times visual word $i$ appears in document $d$ and $n_d$ is the total number of visual words in document $d$ (S33).

> [!note] Supplementary — quantization speed-up and interpreting $L_1$ scoring
> - **Quantization cost**: A flat codebook of $K = k^L$ words (e.g., $k = 10, L = 6 \implies K = 1{,}000{,}000$ visual words) requires $k^L = 10^6$ distance comparisons per descriptor. A vocabulary tree of branching factor $k$ and depth $L$ requires only $k \cdot L = 60$ comparisons per descriptor—a four-orders-of-magnitude speed-up.
> - **Interpreting $s(q, d)$**: Because $s(q, d) = \|\hat{q} - \hat{d}\|_1$ with $\hat{q} = q/\|q\|_1$ and $\hat{d} = d/\|d\|_1$ measures *distance*, a **smaller** $s(q, d)$ indicates **higher** similarity. Using $\sum_i \hat{q}_i = \sum_i \hat{d}_i = 1$ for non-negative vectors, $\|\hat{q} - \hat{d}\|_1 = 2 - 2 \sum_i \min(\hat{q}_i, \hat{d}_i)$, so minimizing the $L_1$ difference is equivalent to maximizing the histogram intersection $\sum_i \min(\hat{q}_i, \hat{d}_i)$ over shared tree nodes—which is why scoring can be accumulated purely over overlapping inverted-file entries.

> [!question]- Check yourself — vocabulary tree
> A tree with branching factor $k = 10$ and depth $L = 6$ has $10^6$ leaves (visual words). How many distance computations does quantizing one descriptor take? *About $k \cdot L = 60$, instead of $10^6$ with a flat vocabulary (S25–S28).* What goes wrong if the vocabulary is too large? *Near-identical patches fall into different words (quantization errors) and the model overfits (S25).*

## 5. Spatial Pyramid Matching

### 5.1 Limitation of Bag of Features

(S35)

Because BoF represents an image as an unordered bag of visual words, it **completely disregards the spatial layout** of features and cannot exploit regularities in scene composition or object part arrangement (S35)—for instance, sky at the top and ground at the bottom, or eyes above a mouth.

### 5.2 Spatial Pyramid Representation and Matching (Lazebnik et al., 2006)

(S36–S38)

- **Spatial Pyramid Representation** (S36): computes a **locally orderless representation at several levels of spatial resolution** by partitioning the image into progressively finer grids and building a BoW histogram inside each grid cell:
  - **Level 0**: $1 \times 1 = 1$ cell (whole image)
  - **Level 1**: $2 \times 2 = 4$ cells
  - **Level 2**: $4 \times 4 = 16$ cells
- **Spatial Pyramid Matching** (Lazebnik et al., 2006, **S37**): combines matches across spatial levels using a **pyramid match kernel**. For a 3-level pyramid ($L = 2$) with levels $0, 1, 2$, finer spatial alignments receive higher weight:
  - Level 0 ($1 \times 1$): weight $\times \frac{1}{4}$
  - Level 1 ($2 \times 2$): weight $\times \frac{1}{4}$
  - Level 2 ($4 \times 4$): weight $\times \frac{1}{2}$
  (Slide 37 illustrates three visual word types across the three grids, including the $2 \times 2$ level-1 counts `5, 3` in the top row and `2, 1` in the bottom row for the first visual word.)
- **Feature map dimensionality** (S38): on an $8 \times 8$ feature map with $M = 3$ visual words (feature channels), pooling across the three pyramid levels produces:
  - Level 0: $3 \times 1 = 3$
  - Level 1: $3 \times 4 = 12$
  - Level 2: $3 \times 16 = 48$
  - Total cells: $1 + 4 + 16 = 21$, giving a combined representation of size $3 \times 21 = 63$.

> [!note] Supplementary — Pyramid Match Kernel formula
> In Lazebnik et al. (2006), let $H_\ell^X$ and $H_\ell^Y$ be the concatenated visual-word histograms of images $X$ and $Y$ at grid level $\ell \in \{0, \dots, L\}$, and let $\mathcal{I}(H_\ell^X, H_\ell^Y) = \sum_{i} \min(H_\ell^X[i], H_\ell^Y[i])$ be their histogram intersection. Because matches found at fine level $\ell$ are also counted at coarser levels $\le \ell - 1$, weighting newly discovered matches at level $\ell$ by $\frac{1}{2^{L-\ell}}$ yields the spatial pyramid kernel
> $$
> \kappa^L(X, Y) = \frac{1}{2^L} \mathcal{I}(H_0^X, H_0^Y) + \sum_{\ell=1}^{L} \frac{1}{2^{L - \ell + 1}} \mathcal{I}(H_\ell^X, H_\ell^Y).
> $$
> Setting $L = 2$ gives weights $\frac{1}{4}, \frac{1}{4}, \frac{1}{2}$ for levels $0, 1, 2$ respectively—matching slide 37 directly. Notice that for a codebook of size $M$ and $L$ pyramid levels, the total descriptor dimension is $M \sum_{\ell=0}^L 4^\ell = M \frac{4^{L+1} - 1}{3}$.

> [!question]- Check yourself — spatial pyramid
> What information does a plain bag of features lose, and how does the spatial pyramid recover some of it? *The positions of the features; the pyramid also counts words inside 1 × 1, 2 × 2 and 4 × 4 grids (21 cells) and weights the finer levels more (1/4, 1/4, 1/2) (S35–S38).*

## 6. Supplementary — Bag of Visual Features and inverted-file retrieval in Python

The following self-contained Python example implements $k$-means codebook learning on synthetic 2D local descriptors, vector quantization, TF-IDF histogram construction, inverted-file candidate scoring, and the Spatial Pyramid dimensionality calculation from slide 38:

```python
import math
from collections import Counter, defaultdict


def sq_dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def kmeans(points, k, iters=10):
    pts = sorted(points)
    step = max(1, len(pts) // k)
    centroids = [pts[i * step] for i in range(k)]
    for _ in range(iters):
        clusters = [[] for _ in range(k)]
        for p in points:
            best = min(range(k), key=lambda j: sq_dist(p, centroids[j]))
            clusters[best].append(p)
        for j in range(k):
            if clusters[j]:
                dim = len(points[0])
                centroids[j] = tuple(
                    sum(p[d] for p in clusters[j]) / len(clusters[j]) for d in range(dim)
                )
    return centroids


def quantize(descriptors, codebook):
    return [min(range(len(codebook)), key=lambda j: sq_dist(v, codebook[j])) for v in descriptors]


# Synthetic 2D local descriptors for 4 database images and 1 query image
db_features = {
    "bridge_1": [(0.9, 1.1), (1.1, 0.9), (1.0, 1.0), (5.0, 1.0), (5.1, 0.9)],
    "bridge_2": [(1.0, 1.2), (0.8, 1.0), (5.2, 1.1), (8.9, 5.1)],
    "opera_3":  [(1.1, 4.9), (1.0, 5.2), (9.1, 5.0), (9.0, 4.8)],
    "bike_4":   [(1.2, 5.0), (5.1, 1.2), (8.8, 5.2), (9.2, 4.9)],
}
query_features = [(0.95, 1.05), (1.05, 0.95), (4.95, 1.05)]

all_pts = [p for feats in db_features.values() for p in feats]
codebook = kmeans(all_pts, k=4)
print("Codebook centers:", [tuple(round(c, 2) for c in ctr) for ctr in codebook])

# Quantize database images and build TF-IDF + Inverted File
N = len(db_features)
doc_words = {doc: quantize(feats, codebook) for doc, feats in db_features.items()}
df = Counter()
for words in doc_words.values():
    for w in set(words):
        df[w] += 1
idf = {w: 1.0 + math.log(N / df[w]) for w in range(len(codebook)) if df[w] > 0}

inverted_file = defaultdict(list)
doc_norms = {}
for doc, words in doc_words.items():
    counts = Counter(words)
    total = len(words)
    weights = {w: (cnt / total) * idf[w] for w, cnt in counts.items()}
    doc_norms[doc] = math.sqrt(sum(v * v for v in weights.values()))
    for w, wt in weights.items():
        inverted_file[w].append((doc, wt))

print("Inverted file sizes:", {w: len(lst) for w, lst in sorted(inverted_file.items())})

# Query via inverted file (only visit overlapping visual words; opera_3 is skipped)
q_words = quantize(query_features, codebook)
q_counts = Counter(q_words)
q_weights = {w: (cnt / len(q_words)) * idf.get(w, 0.0) for w, cnt in q_counts.items()}
q_norm = math.sqrt(sum(v * v for v in q_weights.values()))

scores = defaultdict(float)
for w, qw in q_weights.items():
    for doc, dw in inverted_file.get(w, []):
        scores[doc] += qw * dw

ranked = sorted(
    ((doc, dot / (q_norm * doc_norms[doc])) for doc, dot in scores.items()),
    key=lambda x: -x[1],
)
print("Query words:", q_words)
print("Ranked results:", [(doc, round(sim, 3)) for doc, sim in ranked])

# Spatial pyramid dimensionality check (slide 38: L=2, M=3)
M, levels = 3, 2
spm_dims = sum(M * (4 ** lvl) for lvl in range(levels + 1))
print("SPM dimensions (L=2, M=3):", spm_dims)
# Codebook centers: [(0.96, 1.04), (1.1, 5.03), (5.1, 1.05), (9.0, 5.0)]
# Inverted file sizes: {0: 2, 1: 2, 2: 3, 3: 3}
# Query words: [0, 0, 2]
# Ranked results: [('bridge_1', 0.994), ('bridge_2', 0.942), ('bike_4', 0.137)]
# SPM dimensions (L=2, M=3): 63
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **CBIR architecture**: index file, shortlist, re-ranking (S5–S7).
> - **The four steps of Bag of Features** and the text analogy (visual word ↔ word, image ↔ document) (S8–S15).
> - **TF-IDF for visual words** and **why the inverted file works** (sparsity) (S16–S21).
> - **Vocabulary size trade-off**; **vocabulary tree**: hierarchical $k$-means, cost $k \cdot L$, node weights $w_i = \log(N/N_i)$, $L_1$-normalized scoring (smaller is closer) (S25–S34).
> - **Limitation of BoF** (no spatial layout) and **spatial pyramid matching**: grids, level weights (S35–S38).

## Common misconceptions and important distinctions

- **Visual words are learned clusters, not fixed semantic categories.** Although visual words are expected to capture meaningful recurring patches (S10), they are $k$-means cluster centroids in descriptor space (e.g., 128-D SIFT space), not hand-labeled object names like "eye" or "wheel".
- **A larger vocabulary is not always better.** Increasing $K$ makes words more specific, but too large a $K$ causes **quantization artifacts** (nearly identical patches split into different bins) and **overfitting**, in addition to slowing down flat nearest-neighbor quantization (S25).
- **Inverted files do not change the similarity definition—they avoid scoring zero-overlap images.** Because BoF histograms have ~1,000 non-zeros out of ~100,000 bins (S17), iterating over posting lists of query visual words visits only database images with overlapping bins while producing the exact shortlist needed before geometric or spatial re-ranking (S17, S19).
- **Vocabulary Tree scoring uses $L_1$-normalized difference, where smaller is closer.** Even though slide 32 calls $s(q, d) = \|q/\|q\| - d/\|d\|\|$ a "relevance score", it is a distance between $L_1$-normalized histograms: the winning database image minimizes this difference (maximizes shared weighted information).
- **Spatial Pyramid Matching is *locally* orderless, not globally ordered.** Within each grid cell, features remain an unordered bag of visual words; spatial information comes only from partitioning the image into multi-resolution cells and weighting finer grids more heavily (S36–S37).

## Summary

- CBIR replaces linear feature matching with an **Index File** and a two-stage **Shortlist $\to$ Re-ranking** pipeline (S5–S7).
- **Bag of Features (BoF / BoVW)** extracts local descriptors (SIFT/SURF), learns a codebook via $k$-means, vector-quantizes each descriptor to its nearest visual word, and represents each image as a frequency histogram (S8–S15).
- **TF-IDF weighting** ($\mathrm{TF}(j,I) \cdot (1 + \log(N/\mathrm{df}_j))$) down-weights ubiquitous visual words, while an **inverted file** exploits ~99% histogram sparsity to retrieve overlapping database candidates quickly (S16–S24).
- **Vocabulary Trees** (Nistér et al., 2006) use hierarchical $k$-means to quantize descriptors in $O(kL)$ steps, weight nodes via entropy/IDF $w_i = \log(N/N_i)$, score via $L_1$-normalized difference, and embed inverted files in tree nodes (S25–S34).
- **Spatial Pyramid Matching** (Lazebnik et al., 2006) overcomes BoF's spatial blindness by pooling visual-word histograms over $1\times 1$, $2\times 2$, and $4\times 4$ grids weighted by $\frac{1}{4}, \frac{1}{4}, \frac{1}{2}$ (S35–S38).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **CBIR** | content-based image retrieval: search images by their pixels, not by captions |
| **visual word** | a cluster centre of local descriptors; plays the role of a word |
| **visual vocabulary / codebook** | the set of all visual words, learned with $k$-means |
| **vector quantization** | replacing a descriptor by its nearest visual word |
| **Bag of Features (BoF / BoVW)** | an image as a histogram of visual-word counts, ignoring positions |
| **inverted file** | for each visual word, the list of images that contain it |
| **shortlist / re-ranking** | a fast first pass for candidates, then a slower, more accurate ordering |
| **vocabulary tree** | visual words organised by hierarchical $k$-means for fast lookup |
| **spatial pyramid** | histograms over finer and finer grids, combined with weights |

## Review questions

1. Why is an image retrieval system often split into a shortlist stage followed by re-ranking (S5, S19)?
2. List the four steps of the Bag of Features (BoF) pipeline and define the terms *codebook* and *codevector* (S12–S15).
3. Suppose a query image has 1,000 local descriptors and the visual vocabulary has $K = 100{,}000$ visual words. Why is an inverted file critical for query latency (S17)?
4. Write the TF-IDF formula from slide 16. What happens to $\mathrm{IDF}(j)$ if visual word $j$ appears in every database image?
5. What goes wrong when the visual vocabulary size $K$ is too small vs. too large (S25)?
6. How does a Vocabulary Tree quantize a descriptor, and how is node weight $w_i$ defined under the entropy weighting scheme (S29, S31)?
7. Explain how embedded inverted files at inner nodes of a Vocabulary Tree relate to those of their children (S33).
8. Why does standard BoF fail to distinguish scenes with different spatial layouts (S35), and what is the dimension of a 3-level Spatial Pyramid ($1\times 1, 2\times 2, 4\times 4$) over a codebook of $M = 3$ visual words (S38)?

> [!question]- Short answers
> 1. Retrieving a shortlist (e.g., 100 images via fast inverted-file lookup) narrows millions of candidates down quickly; expensive re-ranking (e.g., geometric verification or finer distance computation) then runs only on the shortlist.
> 2. (1) Extract local features (SIFT, SURF, ...); (2) learn visual vocabulary via $k$-means; (3) quantize features to nearest codevector; (4) represent image as a visual-word frequency histogram. *Codebook* = visual vocabulary; *codevector* = visual word.
> 3. At most 1,000 of the 100,000 bins are non-zero (~99% sparse), so an inverted file skips all database images that share no visual words with the query.
> 4. $\mathrm{TFIDF}(j, I) = \mathrm{TF}(j, I) \cdot \left(1 + \log \frac{N}{\text{df}(j)}\right)$. If word $j$ appears in every image ($\text{df}(j) = N$), $\log(N/N) = 0$, so $\mathrm{IDF}(j) = 1$ (minimum weight).
> 5. Too small: words are not representative of distinct patches; too large: quantization artifacts, overfitting, and slow flat nearest-neighbor lookup.
> 6. Each descriptor starts at the root and descends by picking the closest of $k$ child centroids at each level. Under entropy weighting, $w_i = \log(N / N_i)$, where $N$ is total database images and $N_i$ is the number of images passing through node $i$.
> 7. An inner node's inverted file is the concatenation of its children's inverted files, storing image IDs and term frequencies $t_i = n_{id}/n_d$.
> 8. BoF discards feature coordinates completely. For levels $0, 1, 2$, there are $1 + 4 + 16 = 21$ spatial cells, giving $3 \times 21 = 63$ dimensions.

## References

- Lecture slides: `w3-Bag of Features (local teaching source)` (slides 1–38), Information Retrieval Introduction to Information Retrieval (private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Session S06, mapped by deck title; private).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (`https://szeliski.org/Book/`, cited on S2).
- Fei-Fei Li, *Computer Vision: Foundations and Applications*, Stanford University (cited on S2).
- David Nistér and Henrik Stewénius, "Scalable Recognition with a Vocabulary Tree", *CVPR* 2006 (cited on S23, S25, S31, S33, S34).
- Svetlana Lazebnik, Cordelia Schmid, and Jean Ponce, "Beyond Bags of Features: Spatial Pyramid Matching for Recognizing Natural Scene Categories", *CVPR* 2006 (cited on S37).

Previous: [[Library/information-retrieval/local-features|Lecture 3.1]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
