---
title: Lecture 2 — Boolean Retrieval and the Vector Space Model
note_id: information-retrieval-boolean-and-vector-space-retrieval
lang: en
type: article
order: 20
sources:
  - w2-Boolean-Vector Space (local teaching source) (slides 1–52)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapters 1 and 6
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - boolean-retrieval
  - vector-space-model
  - tf-idf
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w2-Boolean-Vector Space (local teaching source)` (52 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked examples and code for study; they are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Library/information-retrieval/introduction|Lecture 1]]: scope of information retrieval and core IR tasks.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

A search engine cannot read every document each time someone asks a question: with millions of documents, that would take far too long. This lecture builds the first two real answers to the question "which documents match this query?". The **Boolean model** treats a query as a logical condition (`Brutus AND Caesar AND NOT Calpurnia`) and returns exactly the documents that satisfy it, using an **inverted index** so that it never scans the whole collection. The **vector space model** goes further: it gives every document a **score** with **TF-IDF** weights and **cosine similarity**, so the results come out ranked, best first. Almost every later lecture (evaluation, image retrieval with "visual words", lexical vs vector search) reuses these two ideas.

In the Information Retrieval syllabus teaching plan (§5, Sessions S03–S04, mapped by deck title), this lecture moves from what an information retrieval (IR) system is trying to solve to the two foundational retrieval models for text: **Boolean retrieval** (S1–S27) and the **Vector Space Model** (S28–S52).

The first half formalizes the gap between a user's *information need* and a *query*, defines *precision* and *recall*, shows why linear scanning fails at scale, introduces the *term-document incidence matrix* and *inverted index*, gives the merge-style *postings intersection* algorithm, and analyzes why exact Boolean selection gives way to **document ranking**. The second half develops the **Vector Space Model** (VSM), where documents and queries live in the same high-dimensional concept space, terms are weighted by **TF-IDF**, similarity is measured by **cosine similarity** rather than Euclidean distance, and top-$k$ scores are computed efficiently via **score accumulators** over the inverted index.

**Learning objectives.** After this lecture you should be able to:

- distinguish an *information need* from a *query* and compute *precision* and *recall*;
- answer Boolean queries using a term-document incidence matrix and explain why sparsity motivates an *inverted index*;
- trace and analyze the linear-time intersection of two postings lists and multi-term conjunctive query ordering;
- explain why ranked retrieval is generally preferred over Boolean document selection in modern IR;
- formulate TF normalization (sublinear and maximum TF scaling), IDF weighting, and TF-IDF vectors;
- explain why cosine similarity is preferred over Euclidean distance and compute ranked scores using inverted-index accumulators.

**Roadmap.**

1. Information need, query, precision and recall (§1).
2. From scanning every document to the Boolean model with an incidence matrix (§2).
3. The inverted index and how to intersect postings lists (§3).
4. Why Boolean selection is not enough: ranking (§4).
5. The vector space model: documents and queries as vectors (§5).
6. TF-IDF weights and cosine similarity, computed fast with the index (§6).
7. Python code for both models (§7, supplementary).

**Before you start:** [[Library/information-retrieval/introduction|Lecture 1]] (query, document, relevance). From school maths: logarithms, vectors, the dot product and the length of a vector.

## 1. Information need, query, relevance, and evaluation

### 1.1 Information need vs. query

An IR interaction begins with a user who has an **information need**: *the topic about which the user desires to know more* (S2, credit: J. Pei). Unfortunately, an internal information need often cannot be fed directly into a search engine.

To communicate with the IR system, the user constructs a **query**: *what the user conveys to the computer in an attempt to communicate the information need* (S2). Two complications arise immediately:

- multiple queries may be formed to capture the same information need;
- a query may fail to capture the information need sufficiently (S2).

### 1.2 Relevance, precision, and recall

Because the query is only an imperfect proxy for the information need, **answers to a query may not all be relevant** to what the user actually wants (S3). A document is **relevant** if *the user perceives it as containing information of value with respect to their information need* (S3).

Two basic measures evaluate how good the returned search results are (S3):

- **Precision:** the percentage of the returned results that are relevant to the information need.
- **Recall:** the percentage of the relevant documents in the collection that are returned.

Slide 4 illustrates the four disjoint regions formed by overlapping the *Formulated Search Query* (retrieved set) and the *Information Need* (relevant set) (S4):

| Region | Relevant to information need? | Retrieved by query? |
| --- | --- | --- |
| **A** | Not Relevant | Retrieved |
| **B** | Relevant | Retrieved |
| **C** | Relevant | Not Retrieved |
| **D** | Not Relevant | Not Retrieved |

The slide asks for the formulas of Precision and Recall in terms of $A, B, C, D$, alongside a precision–recall curve plotting Precision against Recall (from 10% to 100%) for two systems $A$ and $B$, with the **Ideal** operating point circled at 100% Recall and 100% Precision (S4).

> [!example] Supplementary — Precision and Recall formulas from the S4 diagram
> Writing $|A|, |B|, |C|, |D|$ for the number of documents in each region:
>
> $$
> \text{Precision} = \frac{|B|}{|A| + |B|}, \qquad \text{Recall} = \frac{|B|}{|B| + |C|}
> $$
>
> Returning only region $B$ without false positives $A$ maximizes precision; capturing all of $B \cup C$ maximizes recall. As the precision–recall plot on S4 suggests, pushing recall toward 100% by broadening a query usually admits more non-relevant documents ($A$), pulling precision down.

### 1.3 The precision–recall trade-off

Slide 5 contrasts the two extremes (S5):

- Returning **only exact matches** yields high precision (few false positives, at the risk of missing relevant documents).
- Returning **all documents** achieves 100% recall (nothing relevant is missed, at the cost of very low precision).
- **Ideal:** 100% precision and 100% recall simultaneously.
- **In practice:** a system must balance precision and recall.

Slide 5 poses two discussion questions: for **web search**, which is more important — precision or recall — and why? And give an example where 100% recall is required even at the expense of accuracy, and vice versa (S5).

> [!tip]- Supplementary — discussion of the slide 5 trade-off questions
> - **Web search:** typical web users inspect only the first page of results, so **precision at the top ranks** matters far more than retrieving every relevant page among billions of web pages.
> - **When 100% recall is required:** *patent prior-art search*, *legal e-discovery*, or *medical/safety literature screening*, where missing a single relevant document is costly and human reviewers are willing to filter out non-relevant hits.
> - **When high precision is prioritized over recall:** *question answering* or *navigational web queries* (e.g., finding a university's homepage), where one right answer suffices and extra noise hurts usability.

> [!question]- Check yourself — precision and recall
> A system returns 10 documents, 6 of them relevant; the collection holds 20 relevant documents. What are precision and recall? *Precision = 6/10 = 0.6; recall = 6/20 = 0.3 (S3–S4).* What happens to recall if the system returns every document? *It becomes 1, while precision falls (S5).*

## 2. From linear scan to the Boolean retrieval model

### 2.1 Query answering and the limits of linear scan

Consider a classic corpus question on *Shakespeare's Collected Works* (S6):

> Which plays of Shakespeare contain the words `"Brutus"` and `"Caesar"` but **not** `"Calpurnia"`?

Because Shakespeare's works contain **less than 1 million words**, scanning the entire text once linearly (`grep`-style) is feasible (S6). However, linear scan breaks down when we ask harder questions (S6):

1. What if the collection is huge — e.g., the web, containing **billions or trillions of words**?
2. How can we search for plays containing `"Brutus"` and `"Caesar"` **in the same sentence**?
3. How can we **rank** the answers in descending order of relevance?

### 2.2 Term-document incidence matrix and bitwise query answering

Instead of scanning raw text every time, we can precompute a two-dimensional **term-document incidence matrix** $M$ over terms (rows) and documents (columns), where (S7):

$$
M(t, d) = \begin{cases} 1, & \text{if term } t \text{ appears in document } d \\ 0, & \text{otherwise} \end{cases}
$$

Slide 7 shows a binary incidence matrix over six Shakespeare plays (and more) (S7):

| Term \ Play | Antony and Cleopatra | Julius Caesar | The Tempest | Hamlet | Othello | Macbeth |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Antony** | 1 | 1 | 0 | 0 | 0 | 1 |
| **Brutus** | 1 | 1 | 0 | 1 | 0 | 0 |
| **Caesar** | 1 | 1 | 0 | 1 | 1 | 1 |
| **Calpurnia** | 0 | 1 | 0 | 0 | 0 | 0 |
| **Cleopatra** | 1 | 0 | 0 | 0 | 0 | 0 |
| **mercy** | 1 | 0 | 1 | 1 | 1 | 1 |
| **worser** | 1 | 0 | 1 | 1 | 1 | 0 |

Each **row** is a **term vector** (recording which documents contain that term, e.g., `Antony`), and each **column** is a **document vector** (recording which terms appear in that document, e.g., `Othello`) (S8).

To answer `Brutus AND Caesar AND NOT Calpurnia`, take the term vectors and apply bitwise Boolean operations (S9):

- $V_{\text{Brutus}} = 110100$
- $V_{\text{Caesar}} = 110111$
- $V_{\text{Calpurnia}} = 010000 \implies \text{NOT } V_{\text{Calpurnia}} = 101111$
- $V_{\text{Brutus}} \text{ AND } V_{\text{Caesar}} \text{ AND } (\text{NOT } V_{\text{Calpurnia}}) = 110100 \text{ AND } 110111 \text{ AND } 101111 = 100100$

The resulting bit vector `100100` selects column 1 (**Antony and Cleopatra**) and column 4 (**Hamlet**) (S9).

**Limitation of term vectors (S10).** Using binary term vectors tells us only *whether* a document satisfies the query, **not which parts** of the document meet the query (S10).

### 2.3 The Boolean retrieval model and ad hoc retrieval

In the **Boolean retrieval model** (S11):

- Queries are arbitrary **Boolean expressions of terms** combined with the operators `AND`, `OR`, and `NOT`.
- Each document is modeled as a **set of words** (ignoring order and multiplicity).

This model supports **ad hoc retrieval**: *retrieving documents that are relevant to an arbitrary user information need, communicated to the system by means of a one-off, user-initiated query* (S11).

### 2.4 Compressing the incidence matrix: why sparsity demands an inverted index

Suppose a collection has $1{,}000{,}000$ documents, each about $1{,}000$ words long, and $500{,}000$ distinct terms (S12):

- The full incidence matrix has $500{,}000 \times 1{,}000{,}000 = 500\text{ billion}$ cells — **far too large to fit into main memory**.
- Yet each document contains at most $1{,}000$ distinct words, so the matrix contains at most $1{,}000 \times 1{,}000{,}000 = 1\text{ billion}$ ones.
- At least **99.8% of the cells are zero** (the matrix is **sparse**) (S12).

Therefore, we can save massive space by storing **only the positions of the 1s** rather than the full matrix (S12).

## 3. Inverted indexes and Boolean query processing

### 3.1 Structure of an inverted file

Recording only the document IDs where each term appears gives an **inverted file** (or **inverted index**) consisting of two parts (S13):

- **Dictionary** (vocabulary): the list of distinct terms (e.g., `Brutus`, `Caesar`, `Calpurnia`, …).
- **Postings** (inverted lists): for each term, a sorted list of document IDs containing that term (S13):
  - `Brutus` $\to$ `1, 2, 4, 11, 31, 45, 173, 174`
  - `Caesar` $\to$ `1, 2, 4, 5, 6, 16, 57, 132, ...`
  - `Calpurnia` $\to$ `2, 31, 54, 101`

An **inverted index with document frequency** also stores each term's **doc. freq.** ($df$, the number of documents in which the term appears, i.e., the length of its postings list) alongside the term in the dictionary (S14). Slide 14 illustrates index construction on two miniature documents:

- **Doc 1:** *"I did enact Julius Caesar: I was killed i' the Capitol; Brutus killed me."*
- **Doc 2:** *"So let it be with Caesar. The noble Brutus hath told you Caesar was ambitious:"*

Tokens are paired with their `docID` (e.g., `(I, 1), (did, 1), ..., (ambitious, 2)`), sorted alphabetically by term and then by `docID`, and grouped so duplicate `(term, docID)` occurrences in the same document collapse into a single posting, yielding dictionary entries such as `brutus [df=2] -> 1 -> 2` and `caesar [df=2] -> 1 -> 2` (S14).

### 3.2 Building an inverted index and text preprocessing

Building an inverted index proceeds by (S15):

1. **Sorting** `(term, docID)` pairs (by term and according to `docID`).
2. **Grouping** instances of the same term and splitting the result into a **dictionary** and **postings** (using either **singly linked lists** or **variable-length arrays**).

The inverted index is **the most efficient index for ad hoc search** (S15).

Common **preprocessing steps** applied before indexing include (S16):

- stripping unwanted characters and markup;
- breaking text into tokens (keywords) on whitespace;
- **stemming** tokens to root words (e.g., `computational` $\to$ `comput`);
- removing common **stopwords** (e.g., `a`, `the`, `it`, etc.).

### 3.3 Intersecting postings lists

To process a conjunctive query such as `Brutus AND Calpurnia` (S17):

1. Locate `Brutus` in the dictionary and retrieve its postings list.
2. Locate `Calpurnia` in the dictionary and retrieve its postings list.
3. **Intersect** the two postings lists.

Because both postings lists are sorted by `docID`, intersection works like the merge step of merge sort using two pointers $p_1$ and $p_2$ (S18):

```text
INTERSECT(p1, p2)
 1  answer <- <>
 2  while p1 != NIL and p2 != NIL
 3      do if docID(p1) = docID(p2)
 4          then ADD(answer, docID(p1))
 5               p1 <- next(p1)
 6               p2 <- next(p2)
 7          else if docID(p1) < docID(p2)
 8               then p1 <- next(p1)
 9               else p2 <- next(p2)
10  return answer
```

Slide 19 traces this scan on `Term1: 2 -> 4 -> 8 -> 16 -> 32 -> 64 -> 128` and `Term2: 1 -> 2 -> 3 -> 5 -> 8 -> 13 -> 21 -> 34` (S19, credit: Hongning W. @ UVa):

- **Time complexity:** $O(|L_1| + |L_2|)$, where $|L_1|$ and $|L_2|$ are the lengths of the two postings lists (S19).
- **Speed-up trick for multi-way joins:** start from the **lowest-frequency term** and proceed to the **highest-frequency** terms (S19).

For conjunctive queries of more than two terms $\langle t_1, \dots, t_n \rangle$, sort the terms by increasing document frequency so the intermediate `result` starts as small as possible and shrinks (or hits `NIL`) early (S20):

```text
INTERSECT(<t1, ..., tn>)
1  terms <- SORTBYINCREASINGFREQUENCY(<t1, ..., tn>)
2  result <- postings(first(terms))
3  terms <- rest(terms)
4  while terms != NIL and result != NIL
5      do result <- INTERSECT(result, postings(first(terms)))
6         terms <- rest(terms)
7  return result
```

> [!example] Supplementary — tracing `INTERSECT` on slide 19
> With `Term1 = [2, 4, 8, 16, 32, 64, 128]` and `Term2 = [1, 2, 3, 5, 8, 13, 21, 34]`:
> - `(2, 1)`: $1 < 2$, advance $p_2$ to `2`.
> - `(2, 2)`: match! Output `2`, advance both to `(4, 3)`.
> - `(4, 3)` $\to$ `(4, 5)` $\to$ `(8, 5)` $\to$ `(8, 8)`: match! Output `8`, advance both to `(16, 13)`.
> - `(16, 13)` $\to$ `(16, 21)` $\to$ `(32, 21)` $\to$ `(32, 34)` $\to$ `(64, 34)` $\to$ `p2 = NIL`, terminate.
>
> The intersection is `[2, 8]`, verified in the Python code in Section 7.

> [!question]- Check yourself — inverted index
> - Why store an inverted index instead of the term–document matrix? *The matrix is almost all zeros (S12); the index stores only the documents that contain each term.*
> - Intersect the postings lists `[1, 2, 4, 11, 31, 45]` and `[2, 31, 54, 101]`. *Walk both lists with two pointers, advancing the smaller value: result `[2, 31]`, in time proportional to the total length of the lists (S17–S19).*
> - For `A AND B AND C`, which pair do you intersect first? *The two terms with the smallest document frequencies, so the intermediate result stays small (S20).*

## 4. Evaluating Boolean retrieval: selection vs. ranking

### 4.1 Strengths and weaknesses of Boolean retrieval

**Pros (S21):**

- Easy to understand for simple queries; clean mathematical formalism.
- Can be extended to include ranking.
- Reasonably efficient implementations are possible for normal queries.

**Cons (S22–S23):**

- **Queries are rarely precise (S22):**
  - *Over-constrained* queries (terms too specific) return **no relevant documents**.
  - *Under-constrained* queries (terms too general) cause **over-delivery** (too many hits).
  - Finding the sweet spot between these extremes is difficult for users.
- **Usability and relevance gaps (S22):** even when a query is accurate, not all users want to write Boolean expressions, not all matched documents are equally relevant, and no user wants to inspect every matched result.
- **Structural limitations (S23):**
  - Difficult to express complex user requests.
  - Difficult to control the number of retrieved documents (every matching document is returned).
  - Difficult to **rank** the output (all matched documents logically satisfy the query equally).
  - Difficult to perform **relevance feedback** (if the user marks a document relevant or irrelevant, it is unclear how to modify a Boolean expression).

### 4.2 Document selection vs. document ranking

Slide 24 contrasts the two paradigms (S24, credit: Hongning W. @ UVa):

- **Document selection** learns a binary decision function $f(d, q) \in \{0, 1\}$, partitioning the collection into a retrieved set $\text{Rel}'(q)$ and a rejected set.
- **Document ranking** computes a continuous relevance score $\text{rel}(d, q) \in \mathbb{R}$ and sorts documents from highest to lowest (e.g., `0.98 d1 (+)`, `0.95 d2 (+)`, `0.83 d3 (-)`, `0.80 d4 (+)`, above a cut-off line, followed by `0.76 d5 (-)`, …, `0.21 d9 (-)`).

**Why ranking is often preferred (S25):**

- **Relevance is a matter of degree**, making it easier for users to formulate simple keyword queries without exact Boolean constraints.
- **The user controls the stopping boundary:** users seeking high **coverage** (recall) can browse further down the ranked list, while users seeking high **precision** can inspect only the top few results.

### 4.3 Modern IR retrieval pipeline and models of relevance

Modern search engines combine both paradigms (S26):

1. **Candidate generation (Boolean filtering):** locate documents satisfying a broad Boolean condition (e.g., query `"obama healthcare"` $\to$ `"obama" OR "healthcare"`).
2. **Ranking:** score candidates by a formal **notion of relevance**.
3. **Efficiency:** return only the **top-$k$** results (e.g., Google).

Slide 27 organizes IR models around three distinct formalizations of **Relevance** (S27, credit: Hongning W. @ UVa):

```mermaid
flowchart TD
    R["Relevance"] --> S["Similarity: Delta(Rep(q), Rep(d))"]
    R --> PR["Probability of Relevance: P(r=1 | q, d), r in {0,1}"]
    R --> PI["Probabilistic inference: P(d -> q) or P(q -> d)"]
    S --> D1["Different rep & similarity"]
    D1 --> VSM["Vector space model (Salton et al., 75) [Next]"]
    D1 --> PDM["Prob. distr. model (Wong & Yao, 89)"]
    PR --> REG["Regression Model (Fox 83)"]
    PR --> GEN["Generative Model"]
    GEN --> DG["Doc generation -> Classical prob. Model (Robertson & Sparck Jones, 76)"]
    GEN --> QG["Query generation -> LM approach (Ponte & Croft, 98; Lafferty & Zhai, 01a)"]
    PI --> D2["Different inference system"]
    D2 --> PCS["Prob. concept space model (Wong & Yao, 95)"]
    D2 --> IN["Inference network model (Turtle & Croft, 91)"]
```

The first branch — **Similarity** via the **Vector Space Model** — is the focus of the second half of the lecture (S27–S28).

## 5. The Vector Space Model (VSM)

### 5.1 Notation and core assumptions

Slide 29 fixes the notation for the Vector Space Model (S29):

- Vocabulary $V = \{w_1, w_2, \dots, w_N\}$ of the language;
- Query $q = t_1, \dots, t_m$, where $t_i \in V$;
- Document $d_i = t_{i1}, \dots, t_{in}$, where $t_{ij} \in V$;
- Collection $C = \{d_1, \dots, d_k\}$;
- $\text{Rel}(q, d)$: relevance of document $d$ to query $q$; $\text{Rep}(d)$ and $\text{Rep}(q)$: representations of $d$ and $q$.

The VSM rests on two core assumptions (**Relevance = Similarity**) (S30):

1. Queries and documents are represented in the **same form** (a query can be regarded as a short "document").
2. $\text{Relevance}(d, q) \propto \text{similarity}(d, q)$, so the retrieved set above threshold $\theta$ is $R(q) = \{d \in C \mid \text{rel}(d, q) > \theta\}$ with $\text{rel}(q, d) = \Delta(\text{Rep}(q), \text{Rep}(d))$.

This raises two central design questions (S30): **how to represent** queries and documents, and **how to define** the similarity measure $\Delta(x, y)$.

### 5.2 Concept vectors and geometric intuition

In the **Vector Space Model**, both document and query are represented as **concept vectors** in a $K$-dimensional space where each concept defines one coordinate axis (S31):

$$
d = (x_1, \dots, x_K)
$$

Here $x_i$ measures the "importance" of concept $i$ in document $d$, and relevance is measured via distance or angle between the query vector and document vectors in this space (S31). Slide 32 illustrates a 3D space with axes **Finance**, **Sports**, and **Education**, containing documents $D_1, \dots, D_5$ and a **Query** vector pointing mostly toward *Sports* (closest in direction to $D_1$) (S32).

**What the VS model itself does not specify (S33):**

1. How to define or select the "basic concepts" (they are assumed to be **orthogonal**);
2. How to assign **weights** (in the query, indicating concept importance; in a document, indicating how well the concept characterizes the document);
3. How to define the **similarity/distance measure**.

A good "basic concept" should be **orthogonal** — linearly independent basis vectors that are non-overlapping in meaning and free of ambiguity — and allow weights to be assigned automatically and accurately (S34). Existing practical choices are (S34):

- **Terms or $N$-grams**, i.e., **bag-of-words** (the standard choice covered here);
- **Topics**, i.e., topic models.

## 6. Term weighting (TF-IDF) and cosine similarity

### 6.1 Term frequency (TF) and TF normalization

Why do weights matter? On the query side, not all terms are equally important; on the document side, some terms carry far more information about the document's content than others (S35). Two basic heuristics govern term weighting: **TF** (*within-document frequency*) and **IDF** (*inverse document frequency*) (S35).

Let $f(t, d)$ denote the raw frequency count of term $t$ in document $d$. **Raw TF** sets $tf(t, d) = f(t, d)$, encoding the idea that a term is more important if it occurs more frequently in $d$ (S36).

However, **raw TF is inaccurate** for three reasons (S37):

- **Document length variation:** a document may be long either because it is *verbose* (repeats itself) or because it *has more content* (covers more topics).
- **Diminishing returns:** repeated occurrences of a term are less informative than its first occurrence.
- **Non-proportionality:** relevance does not increase proportionally with raw term count.

In general, we want to penalize long documents without over-penalizing them (e.g., via **pivoted length normalization**) (S37). Two standard TF normalization formulas are given (S38–S39):

1. **Sublinear TF scaling (S38):** dampens large raw counts logarithmically:

$$
tf(t, d) = \begin{cases} 1 + \log f(t, d), & \text{if } f(t, d) > 0 \\ 0, & \text{otherwise} \end{cases}
$$

2. **Maximum TF scaling (S39):** normalizes $f(t, d)$ by the frequency of the most frequent word in document $d$, mapping occurring terms linearly into $[\alpha, 1]$:

$$
tf(t, d) = \alpha + (1 - \alpha)\frac{f(t, d)}{\max_{t'} f(t', d)}
$$

> [!note] Supplementary — conventions in TF normalization
> In **sublinear TF scaling** (S38), either $\log_{10}$ or $\ln$ may be used as long as the base is consistent across the system (since changing base only shifts the slope smoothly; $\log(1) = 0$ so a term occurring once always receives $tf = 1$). In **maximum TF scaling** (S39), $\alpha \in (0, 1)$ (commonly $\alpha = 0.4$ or $0.5$ in the SMART system) prevents a non-zero term from getting too small a weight relative to a dominant word, while absent terms ($f(t, d) = 0$) still receive $tf(t, d) = 0$.

### 6.2 Document frequency (DF) and IDF weighting

**Document frequency** captures a complementary idea: *a term is more discriminative if it occurs in fewer documents* (S40). Slide 40 reproduces a rank–frequency curve (adapted from Schultz, originally H. P. Luhn's Zipfian analysis): very high-frequency terms (above an upper cut-off) and very rare terms (below a lower cut-off) have low resolving power, whereas terms in the middle band carry the strongest resolving power (S40).

**Inverse Document Frequency (IDF)** assigns higher weights to rare terms using non-linear scaling (S41):

$$
\text{IDF}(t) = 1 + \log\left(\frac{N}{df(t)}\right)
$$

where $N$ is the total number of documents in the collection and $df(t)$ is the number of documents containing term $t$. Crucially, $\text{IDF}(t)$ is a **corpus-specific property**, independent of any single document (S41).

**Why document frequency ($df$) instead of total term frequency ($ttf$)?** (S42) Consider total term frequency $ttf(t) = \sum_d f(t, d)$ on the Reuters-RCV1 collection (S42):

| Word | $ttf$ | $df$ |
| --- | ---: | ---: |
| `try` | 10,422 | 8,760 |
| `insurance` | 10,440 | 3,997 |

Both words occur roughly $10{,}400$ times in total, yet `try` is spread thinly across $8{,}760$ documents whereas `insurance` is concentrated in $3{,}997$ documents. Total term frequency **cannot distinguish** general words from topical words concentrated in a subset of documents (S42).

### 6.3 Combining TF and IDF

Multiplying TF and IDF produces the classic **TF-IDF weight** (S43):

$$
w(t, d) = TF(t, d) \times IDF(t)
$$

A term receives a high weight in document $d$ when it is **common in $d$** (high TF) and **rare in the collection** (high IDF) (S43). Slide 43 highlights Gerard Salton (Salton et al., 1983) as the pioneer of this representation and notes the **Gerard Salton Award** as the highest achievement award in IR (S43).

### 6.4 From Euclidean distance to cosine similarity

How should we measure similarity between query vector $V_q$ and document vector $V_d$ in TF-IDF space? (S44–S45)

Suppose we try **Euclidean distance** (S45):

$$
\text{dist}(q, d) = \sqrt{\sum_{t \in V} \bigl[tf(t, q)\,idf(t) - tf(t, d)\,idf(t)\bigr]^2}
$$

Euclidean distance has a fatal flaw for text: **longer documents have larger vector magnitudes and are penalized by their extra words**, even when their topic mixture matches the query closely (S45–S46). In slide 46's 2D `(Sports, Finance)` diagram, short document $D_2$ (almost pure *Finance*) is closer in Euclidean distance to `Query` (mostly *Sports*), whereas long document $D_1$ (mostly *Sports*, matching `Query`'s topic proportions) has a much **smaller angle** with `Query` (S46).

We therefore move **from distance to angle**, measuring how well two vectors align via **cosine similarity** (S46–S47):

$$
\text{cosine}(V_q, V_d) = \frac{V_q \cdot V_d}{\|V_q\|_2 \, \|V_d\|_2} = \frac{V_q}{\|V_q\|_2} \cdot \frac{V_d}{\|V_d\|_2}
$$

Dividing by the $L_2$ norm projects every document and query onto the **unit hypersphere** (shown as a circular arc in S47), making the score invariant to document length (S47).

### 6.5 Fast computation of cosine similarity via inverted-index accumulators

Evaluating cosine similarity naively over all $|V|$ dimensions and all $|C|$ documents is far too slow. Slide 48 gives four optimizations (S48):

1. $\|V_q\|_2$ is **the same for all candidate documents** for a given query, so dropping it does not change document ranking; we only need $V_q \cdot \frac{V_d}{\|V_d\|_2}$.
2. Document length normalization ($\frac{V_d}{\|V_d\|_2}$) can be precomputed at **index time**.
3. Only terms present in **both** the query and the document ($t \in q \cap d$) contribute non-zero products.
4. Maintain a **score accumulator** per document while scanning postings lists from the inverted index.

Slide 49 illustrates the accumulator pattern on query `"info security"` using sum of matched TF weights $S(d, q) = g(t_1) + \dots + g(t_n)$ (noting it applies directly to TF-IDF weights as well) (S49):

- Postings for `info`: `(d1, 3), (d2, 4), (d3, 1), (d4, 5)`
- Postings for `security`: `(d2, 3), (d4, 1), (d5, 3)`

| Step (posting scanned) | `d1` | `d2` | `d3` | `d4` | `d5` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `info`: `(d1, 3)` | **3** | 0 | 0 | 0 | 0 |
| `info`: `(d2, 4)` | 3 | **4** | 0 | 0 | 0 |
| `info`: `(d3, 1)` | 3 | 4 | **1** | 0 | 0 |
| `info`: `(d4, 5)` | 3 | 4 | 1 | **5** | 0 |
| `security`: `(d2, 3)` | 3 | **7** | 1 | 5 | 0 |
| `security`: `(d4, 1)` | 3 | 7 | 1 | **6** | 0 |
| `security`: `(d5, 3)` | 3 | 7 | 1 | 6 | **3** |

For **top-$K$ retrieval**, an engine can keep only the most promising accumulators instead of tracking every document in the collection (S49).

### 6.6 Advantages and disadvantages of the Vector Space Model

**Advantages (S50):**

- Intuitive geometric interpretation and easy to implement.
- Well-studied and extensively evaluated — e.g., the **SMART system** developed at Cornell (1960–1999), whose principles remain widely used.
- *Warning:* many variants of TF-IDF exist (S50).

**Disadvantages (S51):**

- Assumes **term independence** (orthogonal axes ignore synonymy, polysemy, and phrase structure).
- Assumes **query and document** have the same representation.
- Lacks **"predictive adequacy"**: both the term-weighting formula and the similarity measure are heuristically chosen rather than derived from a probabilistic model of relevance.
- Requires **extensive parameter tuning** (S51).

Slide 52 summarizes the key takeaways: document ranking vs. selection, the basic idea of VSM, TF and IDF heuristics, and similarity measures in VSM (S52).

> [!question]- Check yourself — TF-IDF and cosine
> - With $\log_{10}$, $N = 1000$ documents and $df(t) = 10$, what is $\text{IDF}(t) = 1 + \log(N/df(t))$? *1 + log(100) = 3 (S41).*
> - A term occurs 10 times in a document. What is its sublinear TF, $1 + \log_{10} 10$? *2 (S38).*
> - Why cosine similarity rather than Euclidean distance? *Euclidean distance punishes long documents, whose vectors are longer; cosine compares only the direction (S44–S47).*

## 7. Supplementary — Boolean intersection and TF-IDF cosine ranking in Python

The script below implements: (1) two-pointer postings intersection verified against slide 19, (2) a Boolean inverted index with frequency-ordered conjunctive queries (S20), and (3) sublinear TF-IDF cosine similarity scoring via inverted-index accumulators (S38, S41, S47–S49) on a four-document mini-corpus.

```python
import math
from collections import Counter, defaultdict

docs = {
    1: "info retrieval boolean search",
    2: "info info security retrieval vector",
    3: "boolean index postings search",
    4: "security info retrieval security",
}

# Build inverted index: term -> sorted list of (doc_id, raw_tf)
index = defaultdict(list)
for doc_id in sorted(docs):
    counts = Counter(docs[doc_id].split())
    for term, freq in sorted(counts.items()):
        index[term].append((doc_id, freq))


def intersect(p1, p2):
    """Merge-style intersection of two sorted docID lists in O(|p1| + |p2|)."""
    ans, i, j = [], 0, 0
    while i < len(p1) and j < len(p2):
        if p1[i] == p2[j]:
            ans.append(p1[i])
            i += 1
            j += 1
        elif p1[i] < p2[j]:
            i += 1
        else:
            j += 1
    return ans


def intersect_terms(terms):
    """Conjunctive Boolean query ordered by increasing document frequency."""
    ordered = sorted(terms, key=lambda t: len(index.get(t, [])))
    res = [d for d, _ in index.get(ordered[0], [])]
    for t in ordered[1:]:
        if not res:
            break
        res = intersect(res, [d for d, _ in index.get(t, [])])
    return res


print("S19 intersection:", intersect([2, 4, 8, 16, 32, 64, 128], [1, 2, 3, 5, 8, 13, 21, 34]))
print("Boolean AND (info, security, retrieval):", intersect_terms(["retrieval", "info", "security"]))

# Index-time sublinear TF-IDF weights and L2 normalization (ln base)
N = len(docs)
idf = {t: 1.0 + math.log(N / len(postings)) for t, postings in index.items()}
doc_norms = defaultdict(float)
for term, postings in index.items():
    for doc_id, f in postings:
        w = (1.0 + math.log(f)) * idf[term]
        doc_norms[doc_id] += w * w
doc_norms = {d: math.sqrt(s) for d, s in doc_norms.items()}

norm_index = defaultdict(list)
for term, postings in index.items():
    for doc_id, f in postings:
        w = (1.0 + math.log(f)) * idf[term]
        norm_index[term].append((doc_id, w / doc_norms[doc_id]))


def cosine_search(query):
    """Rank matching documents via score accumulators over the inverted index."""
    q_counts = Counter(query.split())
    q_weights = {t: (1.0 + math.log(f)) * idf[t] for t, f in q_counts.items() if t in idf}
    q_norm = math.sqrt(sum(w * w for w in q_weights.values()))
    acc = defaultdict(float)
    for t, w_q in q_weights.items():
        for doc_id, w_d_norm in norm_index[t]:
            acc[doc_id] += (w_q / q_norm) * w_d_norm
    return sorted(acc.items(), key=lambda x: (-x[1], x[0]))


for doc_id, score in cosine_search("info security"):
    print(f"doc {doc_id}: cosine={score:.4f}")
# S19 intersection: [2, 8]
# Boolean AND (info, security, retrieval): [2, 4]
# doc 4: cosine=0.9014
# doc 2: cosine=0.6894
# doc 1: cosine=0.2591
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Information need vs query**; compute **precision and recall** and explain the trade-off (S2–S5).
> - **Answer a Boolean query** with a term–document incidence matrix (bit vectors and AND / OR / NOT) (S7–S10).
> - **Build an inverted index** (dictionary + sorted postings) from a few short documents; explain why the matrix is too sparse to store (S12–S16).
> - **Trace the postings intersection** and say its cost; order a multi-term AND query by document frequency (S17–S20).
> - **Strengths and weaknesses of Boolean retrieval**; selection vs ranking (S21–S25).
> - **Compute TF (raw, sublinear, max-normalized), IDF and TF-IDF** for a small example (S35–S43).
> - **Cosine similarity**: compute it, and explain why it beats Euclidean distance (S44–S47).
> - **Advantages and disadvantages of the vector space model**, including the independence assumption (S50–S52).

## Common misconceptions and important distinctions

- **Information need $\ne$ query.** An information need is the user's underlying mental goal; a query is only the keyword/Boolean expression sent to the engine. Relevance is judged against the *information need*, not merely keyword matching.
- **High recall vs. high precision.** Returning all documents gives 100% recall, not high precision; returning only exact matches increases precision at the risk of lowering recall.
- **Document frequency ($df$) $\ne$ total term frequency ($ttf$).** $df(t)$ counts *how many documents* contain $t$, whereas $ttf(t)$ sums raw counts across the corpus. A general verb like `try` can have the same $ttf$ as a topical term like `insurance` while appearing in more than twice as many documents.
- **Cosine similarity vs. Euclidean distance.** In TF-IDF space, Euclidean distance penalizes long documents because their vectors have larger norms; cosine similarity normalizes by $\|V_d\|_2$ and compares *direction* (angle), not magnitude.
- **VSM assumes orthogonal, independent terms.** Treating every word in $V$ as an independent coordinate axis ignores synonyms (e.g., `car` vs. `automobile`) and multi-word phrases.

## Summary

- Evaluation hinges on **precision** (fraction of retrieved docs that are relevant) and **recall** (fraction of relevant docs that are retrieved), which typically trade off against one another.
- Because term-document incidence matrices are overwhelmingly sparse (e.g., 99.8% zeros), IR systems store **inverted indexes** (dictionary + sorted postings lists) and answer Boolean `AND` queries in $O(|L_1| + |L_2|)$ time, ordering multi-term joins from lowest to highest document frequency.
- Pure Boolean retrieval suffers from over-/under-constrained queries and lack of ranking; modern IR uses Boolean filtering for candidates followed by **document ranking**.
- The **Vector Space Model** embeds queries and documents into a shared concept space using **TF-IDF** weights ($w(t, d) = TF(t, d) \times IDF(t)$ with sublinear or max-TF scaling and $\text{IDF}(t) = 1 + \log(N/df(t))$) and ranks results by **cosine similarity**, computed fast with pre-normalized document weights and inverted-index **score accumulators**.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **precision** | of the documents returned, the fraction that are relevant |
| **recall** | of the relevant documents, the fraction that were returned |
| **incidence matrix** | a table with one row per term and one column per document; 1 if the term appears |
| **Boolean model** | a query is a logical condition; a document either matches or not |
| **inverted index** | for each term, the sorted list of documents that contain it |
| **postings list** | that sorted list of document IDs for one term |
| **document frequency (df)** | the number of documents that contain a term |
| **term frequency (TF)** | how many times a term occurs in one document |
| **IDF** | inverse document frequency: rare terms get a high weight |
| **TF-IDF** | weight = TF × IDF: frequent in this document, rare in the collection |
| **vector space model (VSM)** | documents and queries as vectors of term weights |
| **cosine similarity** | the cosine of the angle between two vectors; 1 = same direction |

## Review questions

1. Explain the difference between an *information need* and a *query*. Why can a system satisfy a query 100% yet still return non-relevant results?
2. Using slide 4's regions $A, B, C, D$, write the formulas for Precision and Recall. Why does web search typically prioritize precision in the top ranks over 100% recall?
3. Why is a term-document incidence matrix impractical to store directly for 1 million documents and 500,000 terms, and how does an inverted index solve this?
4. Trace `INTERSECT` on `L1 = [2, 4, 8, 16, 32, 64, 128]` and `L2 = [1, 2, 3, 5, 8, 13, 21, 34]`. Why should a 3-term `AND` query start with the term that has the smallest `df`?
5. List three disadvantages of pure Boolean retrieval compared to ranked retrieval.
6. Why is raw term frequency $f(t, d)$ inadequate as a TF weight, and how do sublinear TF scaling and maximum TF scaling address this?
7. Using the Reuters-RCV1 example (`try` vs. `insurance`), explain why IDF uses document frequency $df(t)$ instead of total term frequency $ttf(t)$.
8. Why does cosine similarity outperform Euclidean distance when comparing documents of different lengths in TF-IDF space?
9. How do score accumulators and index-time length normalization speed up cosine similarity ranking at query time?

> [!question]- Short answers
> 1. An information need is the topic the user wants to know about; a query is the text submitted to the IR system. A query may be ambiguous or underspecified, so documents matching the literal words need not satisfy the user's actual need.
> 2. $\text{Precision} = |B|/(|A| + |B|)$ and $\text{Recall} = |B|/(|B| + |C|)$. Web users rarely inspect beyond the first few results, so high precision at the top ranks matters more than finding every relevant page on the web.
> 3. The dense matrix has $500{,}000 \times 1{,}000{,}000 = 500$ billion cells, at least 99.8% of which are zero; an inverted index stores only the non-zero positions as postings lists.
> 4. Two-pointer scan advances the smaller `docID`, outputting `[2, 8]` in $O(|L_1| + |L_2|)$ steps. Starting with the smallest `df` bounds the initial intermediate list size to the shortest list, minimizing work in subsequent intersections.
> 5. Over-/under-constrained queries are hard to tune; users cannot control the number of results or rank them by degree of relevance; relevance feedback is hard to translate into Boolean edits.
> 6. Raw TF grows linearly with repeated occurrences (ignoring diminishing returns) and favors verbose/long documents. Sublinear TF ($1 + \log f$) compresses large counts logarithmically; maximum TF scaling normalizes by $\max_{t'} f(t', d)$.
> 7. Both words have $ttf \approx 10{,}400$, but `try` appears in $8{,}760$ documents while `insurance` is concentrated in $3{,}997$ documents; $df$ identifies `insurance` as more discriminative.
> 8. Euclidean distance is sensitive to vector length and penalizes long documents with larger norms; cosine similarity normalizes vectors to unit length and compares only their angle (topic overlap).
> 9. Document norms $\|V_d\|_2$ are computed once at index time, $\|V_q\|_2$ is constant across all candidates and can be omitted for ranking, and accumulators scan only postings for query terms $t \in q \cap d$.

## References

- Lecture slides: `w2-Boolean-Vector Space (local teaching source)`, Information Retrieval Introduction to Information Retrieval (private course material, not published). Credits on slides: J. Pei (S2); Hongning W. @ UVa (labeled "Honging W. @ UVa" on S19, S24, S27); G. Salton et al., 1983 (S43).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (private).
- Christopher D. Manning, Prabhakar Raghavan and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chapter 1 ("Boolean retrieval") and Chapter 6 ("Scoring, term weighting and the vector space model") (observation: slide examples such as the Shakespeare matrix, `Brutus/Caesar/Calpurnia`, `INTERSECT`, and Reuters-RCV1 `try`/`insurance` follow these chapters).

Previous: [[Library/information-retrieval/introduction|Lecture 1]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
