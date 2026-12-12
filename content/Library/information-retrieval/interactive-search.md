---
title: Lecture 7.1 — Interactive Search with Relevance Feedback
note_id: information-retrieval-interactive-search
lang: en
type: article
order: 71
sources:
  - w8-Interactive Search (local teaching source) (slides 1–29)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Richard Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022; Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 9"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - interactive-search
  - relevance-feedback
  - rocchio
  - composed-image-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w8-Interactive Search (local teaching source)` (slides 1–29; lecturers Dr. Le Trung Nghia and Dr. Nguyen Vinh Tiep; inspired by and adapted from Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022, and classic IR relevance-feedback materials). **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked calculations, textbook context, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Syllabus context.** Sessions S13–S14 ("Query Operations; Interactive Search", inferred from deck title; syllabus §5), following [[Library/information-retrieval/image-encoding|Lecture 6]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Users rarely type the perfect query on the first try. **Relevance feedback** turns search into a conversation: the system shows results, the user marks some as relevant or not relevant, and the system rewrites the query and searches again. In the vector space model of [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] this rewriting is simple arithmetic: move the query vector towards the relevant documents and away from the non-relevant ones (**Rocchio** and **Ide** formulas). The lecture then explains why web engines rarely ask users for this, how **pseudo-relevance feedback** does it automatically (and how it can drift off topic), and how image search lets users give feedback in **natural language** ("like this, but in red"), over one or several turns.

In single-shot retrieval, a user submits one query—a keyword string or a query image—and receives a static ranked list. When the initial query only roughly captures the user's intent, or when low-level visual descriptors fail to match high-level semantics, a single retrieval pass often mixes relevant results with false positives. **Interactive search** puts the user inside a multi-pass retrieval loop so the system can refine the query from feedback and re-rank the collection (S3–S5).

This lecture develops interactive search across three paradigms:

1. **Classic explicit relevance feedback in vector space:** the feedback loop, term reweighting and query expansion, the theoretical Optimal Query, Standard Rocchio, Ide Regular, and Ide "Dec Hi" update rules (S3–S15).
2. **Practical trade-offs and Pseudo/Blind Relevance Feedback (PRF):** why explicit user feedback is rare in web search, how PRF automates expansion using top-$m$ results, and the risk of query drift (S16–S19).
3. **Modern image retrieval with natural-language feedback and multi-turn dialog:** composed fashion image retrieval architectures (CLIP-based contrastive combiners, Additive Attention Compositional Learning, CoSMo, FashionVLP) and multi-turn dialog-based agents (S20–S29).

**Learning objectives.** After this lecture you should be able to:

- diagram the **relevance feedback architecture** and explain how multi-pass user feedback bridges the gap between low-level features and high-level concepts;
- derive and contrast the **Optimal Query**, **Standard Rocchio**, **Ide Regular**, and **Ide "Dec Hi"** query reformulation equations;
- explain why explicit relevance feedback is not widely deployed in large-scale search engines and how **pseudo/blind relevance feedback** operates (including **query drift**);
- describe why pre-trained CLIP features alone are insufficient for **image retrieval with text feedback**, and summarize how compositional architectures (**CLIP4Cir**, **Additive Attention**, **CoSMo**, **FashionVLP**) fuse reference images with modification text;
- explain how **multi-turn dialog-based** and **conversational image retrieval** systems maintain state across interaction turns.

**Roadmap.**

1. The relevance feedback loop, for text and images (§1).
2. Rewriting the query in vector space: optimal query, Rocchio, Ide (§2).
3. Practical limits and pseudo (blind) relevance feedback (§3).
4. Image retrieval with natural-language feedback: CLIP4Cir, additive attention, CoSMo, FashionVLP (§4).
5. Multi-turn, dialog-based image retrieval (§5).
6. Python code for relevance feedback (§6, supplementary).

**Before you start:** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] (query and document vectors) and [[Library/information-retrieval/image-encoding|Lecture 6]] (CLIP). You need vector addition, scaling and the average (centroid) of several vectors.

## 1. Relevance Feedback and the Interactive Retrieval Loop

### 1.1 Motivation and Architecture

The lecture opens by crediting Richard Szeliski's *Computer Vision: Algorithms and Applications* (2nd ed., 2022) as an inspiration for the curriculum (S1–S2). In standard retrieval, a user issues a query once and stops. **Relevance feedback** turns retrieval into an interactive, multi-pass process (S3):

1. After initial retrieval results are presented, the system allows the user to provide feedback on the relevance of one or more retrieved results (S3).
2. The system uses this feedback to **reformulate the query** (S3).
3. The system produces **new (re-ranked) results** based on the reformulated query (S3).

The **Relevance Feedback Architecture** (S4) models this closed loop between user, IR engine, and query reformulator:

- A user submits an initial **Query String** to the **IR System**, which searches the **Document corpus** and outputs **Ranked Documents** (illustrated on S4 as `1. Doc1`, `2. Doc2`, `3. Doc3`, …).
- The user inspects the ranked list and marks **Feedback**—for example, `1. Doc1` as non-relevant ($\Downarrow$), `2. Doc2` as relevant ($\Uparrow$), and `3. Doc3` as non-relevant ($\Downarrow$) (S4).
- A **Query Reformulation** module combines the original **Query String**, the **Ranked Documents**, and the **Feedback** to produce a **Revised Query** (S4).
- The **Revised Query** is fed back into the **IR System**, producing **ReRanked Documents** (illustrated on S4 as `1. Doc2`, `2. Doc4`, `3. Doc5`, …), and the cycle can repeat (S4).

```mermaid
flowchart LR
  U["User"] -->|"Query String"| IR["IR System"]
  C["Document Corpus"] --> IR
  IR -->|"Ranked Documents (1. Doc1, 2. Doc2, 3. Doc3)"| QR["Query Reformulation"]
  U -->|"Feedback (Doc1 down, Doc2 up, Doc3 down)"| QR
  U -->|"Original Query String"| QR
  QR -->|"Revised Query"| IR
  IR -->|"ReRanked Documents (1. Doc2, 2. Doc4, 3. Doc5)"| OUT["Updated Result List"]
```

### 1.2 Image Retrieval with Relevance Feedback

In content-based image retrieval (CBIR), the user is incorporated directly into the retrieval loop (S5). Doing so provides two key advantages (S5):

- **Bridging features and concepts:** it establishes a more accurate link between **low-level visual features** (such as color or intensity histograms) and the user's **high-level semantic concept** (S5).
- **Higher accuracy:** it yields better overall retrieval performance (S5).

The interactive image retrieval workflow proceeds in five steps (S5):

1. The system provides an initial set of images according to the query (S5).
2. The user feeds back positive (relevant) and/or negative (non-relevant) images (S5).
3. The system learns from the user's feedback (S5).
4. The system refines the original query (S5).
5. Steps (1)–(4) repeat until the user is satisfied (S5).

Slides 6–9 walk through a visual demonstration using an **Image Analysis Tool** configured with `Color-code + Intensity` features and a blue-sky mountain/green-valley query image (`1.jpg`) (S6–S9):

- **Initial retrieval results (S6):** With `Relevance Feedback` disabled, the top 32 thumbnails contain several true mountain/meadow landscapes mixed with visually similar but semantically off-topic images—including yellow and pink flowers, red/orange sunsets, horses in green fields, an airplane against blue sky, a white lily, autumn trees, and a red apple on a black background (S6). Because color and intensity distributions overlap across these scenes, low-level similarity alone confuses them.
- **1st iteration (S7):** Checking the `Relevance Feedback` toggle exposes a `Relevance` checkbox beneath each thumbnail. The user selects positive mountain/green-valley scenes and leaves horses, flowers, sunsets, and airplanes unchecked. After re-ranking, green landscapes move up into the top two rows while airplanes and horses are pushed downward (S7).
- **2nd iteration (S8):** The user marks additional positive landscape images in the top rows (11 checked in rows 1–2 plus 1 in row 3). Nearly all thumbnails in the top two rows are now green mountain/valley landscapes (S8).
- **3rd iteration (S9):** Marking 13 relevant landscapes across the top three rows further concentrates mountain and green-meadow scenes at the top of the ranking, pushing sunsets, airplanes, and unrelated objects to the bottom (S9).

> [!question]- Check yourself — the feedback loop
> Why does relevance feedback help image retrieval in particular? *Image features are low-level (colours, gradients) while users think in high-level concepts; each round of feedback tells the system which features matter for this user (the semantic gap) (S3–S9).*

## 2. Query Reformulation in Vector Space

### 2.1 Term Reweighting and Query Expansion

Once the system collects positive and negative judgments, it revises the query through two closely related mechanisms (S10):

- **Term Reweighting** *(written "Term Reweighing" on S10–S11)*: increase the weight of terms (or feature dimensions) present in relevant documents and decrease the weight of terms present in irrelevant documents (S10).
- **Query Expansion:** add new terms to the query from relevant documents (S10).

In the **vector space model**, both mechanisms happen simultaneously via **vector algebra** (S11):

- Add the vectors of relevant documents to the query vector (S11).
- Subtract the vectors of irrelevant documents from the query vector (S11).

Because document vectors contain nonzero entries on terms absent from the original query, vector addition and subtraction both **introduce new positively and negatively weighted terms** (query expansion) and **adjust the weights of existing query terms** (term reweighting) (S11).

### 2.2 The Optimal Query

Suppose the full set of relevant documents/images $C_r$ is known in advance, out of $N$ total documents/images in the collection (with non-relevant set $C_{nr}$ of size $|C_{nr}| = N - |C_r|$) (S12). Then the **optimal query** $\vec{q}_{\text{opt}}$ that best separates relevant items from non-relevant items—ranking relevant items above non-relevant ones—maximizes the difference between similarity to the relevant set and similarity to the non-relevant set (S12):

$$\vec{q}_{\text{opt}} = \arg\max_{\vec{q}} \bigl(\text{sim}(\vec{q}, C_r) - \text{sim}(\vec{q}, C_{nr})\bigr)$$

Under cosine similarity with unit-length ($L_2$-normalized) document vectors, the closed-form solution is the difference between the centroid of the relevant set and the centroid of the non-relevant set (S12):

$$\vec{q}_{\text{opt}} = \frac{1}{|C_r|} \sum_{\forall \vec{d}_j \in C_r} \vec{d}_j - \frac{1}{N - |C_r|} \sum_{\forall \vec{d}_j \notin C_r} \vec{d}_j$$

Slide 12 illustrates this geometrically in 2D: relevant documents (`o`) cluster in one region, non-relevant documents (`x`) occupy another region, and the **Optimal query** vector points toward the relevant cluster and away from the non-relevant centroid (S12).

> [!note] Supplementary — Why the centroid difference maximizes similarity separation
> As noted in Manning, Raghavan & Schütze (Ch. 9, §9.1.1), if similarity to a set $C$ is defined as the average cosine similarity $\frac{1}{|C|}\sum_{\vec{d} \in C} \frac{\vec{q}\cdot\vec{d}}{\|\vec{q}\|}$ with unit vectors $\|\vec{d}\| = 1$, then by linearity of the dot product:
> $$\text{sim}(\vec{q}, C_r) - \text{sim}(\vec{q}, C_{nr}) = \frac{\vec{q}}{\|\vec{q}\|} \cdot \left(\frac{1}{|C_r|}\sum_{\vec{d}_j \in C_r}\vec{d}_j - \frac{1}{|C_{nr}|}\sum_{\vec{d}_j \in C_{nr}}\vec{d}_j\right).$$
> A unit vector $\vec{q}/\|\vec{q}\|$ maximizes its dot product with a fixed vector $\vec{v}$ when it points in the exact same direction as $\vec{v}$, giving $\vec{q}_{\text{opt}} = \vec{\mu}(C_r) - \vec{\mu}(C_{nr})$. (Note that slide 12 contains a slight phrasing slip—"ranks all and only the relevant queries at the top"—meaning *relevant documents/images*.)

### 2.3 Standard Rocchio Method

In real interactive search, the full relevant set $C_r$ is unknown—that is why the user is searching in the first place (S13). Instead, the system only knows the user-labeled **known relevant set** $D_r$ and **known non-relevant (irrelevant) set** $D_n$ from the retrieved results, and it keeps the initial query $\vec{q}$ as an anchor (S13).

The **Standard Rocchio Method** *(spelled "Standard Rochio Method" on S13)* updates the query as (S13):

$$\vec{q}_m = \alpha \vec{q} + \frac{\beta}{|D_r|} \sum_{\forall \vec{d}_j \in D_r} \vec{d}_j - \frac{\gamma}{|D_n|} \sum_{\forall \vec{d}_j \in D_n} \vec{d}_j$$

where (S13):

- $\alpha$: tunable weight for the initial query $\vec{q}$;
- $\beta$: tunable weight for the centroid of known relevant documents $D_r$;
- $\gamma$: tunable weight for the centroid of known irrelevant documents $D_n$.

Slide 13 states two standard configuration guidelines (S13):

- **Recommended parameters:** $(\alpha, \beta, \gamma) = (1, 0.75, 0.25)$.
- **Positive feedback only:** set $\gamma = 0$ when only relevant items are marked.

> [!note] Supplementary — Negative term clipping and why $\beta > \gamma$
> Two practical notes from Manning, Raghavan & Schütze (Ch. 9, §9.1.1):
> 1. **Clipping negative components:** In vector spaces where term weights must remain non-negative (such as TF-IDF), any component of $\vec{q}_m$ that becomes negative after subtracting $\frac{\gamma}{|D_n|}\sum \vec{d}_j$ is commonly clamped to $0$: $q_{m,i} \leftarrow \max(0, q_{m,i})$. In general inner-product or neural embedding spaces, signed negative components may be retained.
> 2. **Why $\beta = 0.75 > \gamma = 0.25$:** Relevant documents tend to cluster around a coherent topic, whereas non-relevant documents are scattered across many unrelated topics; therefore, positive feedback is much more informative than negative feedback.

### 2.4 Ide Regular and Ide "Dec Hi" Methods

Two classic alternatives by Ide (1971) modify how feedback volume and negative examples are handled (S14–S15):

1. **Ide Regular Method (S14):** Reasoning that *more feedback should increase the degree of reformulation*, Ide Regular **does not normalize** by $|D_r|$ or $|D_n|$ (S14):

$$\vec{q}_m = \alpha \vec{q} + \beta \sum_{\forall \vec{d}_j \in D_r} \vec{d}_j - \gamma \sum_{\forall \vec{d}_j \in D_n} \vec{d}_j$$

where $\alpha, \beta, \gamma$ are again tunable weights for the initial query, relevant documents, and irrelevant documents (S14).

2. **Ide "Dec Hi" Method (S15):** ("Decrease High") Instead of subtracting all marked non-relevant documents, Ide "Dec Hi" biases toward rejecting **just the single highest-ranked irrelevant document**—that is, using only the marked non-relevant image/document that received the highest rank from the IR system as negative feedback ($|D_n| = 1$) (S15):

$$\vec{q}_m = \alpha \vec{q} + \beta \sum_{\forall \vec{d}_j \in D_r} \vec{d}_j - \gamma \max_{\text{non-relevant}}(\vec{d}_j)$$

where $\alpha, \beta, \gamma$ are tunable weights for the initial query, relevant documents, and irrelevant document (S15). Here $\max_{\text{non-relevant}}(\vec{d}_j)$ denotes the marked non-relevant document with the highest initial similarity/rank, not an element-wise maximum across vectors.

> [!example] Supplementary — Worked comparison of Optimal, Rocchio, Ide Regular, and Ide "Dec Hi"
> Suppose a mini collection has 6 $L_2$-normalized documents over terms `["mountain", "meadow", "green", "blue_sky", "plane", "sunset"]`, where oracle relevant documents are $C_r = \{D_1, D_3, D_4\}$ and non-relevant documents are $C_{nr} = \{D_2, D_5, D_6\}$:
>
> - $D_1 = \text{norm}([0.8, 0.4, 0.5, 0.6, 0, 0])$ (mountain valley),
> - $D_2 = \text{norm}([0, 0, 0, 0.9, 0.8, 0])$ (airplane in blue sky),
> - $D_3 = \text{norm}([0.4, 0.8, 0.7, 0.1, 0, 0])$ (green alpine meadow),
> - $D_4 = \text{norm}([0.6, 0.6, 0.6, 0, 0, 0])$ (highland pasture),
> - $D_5 = \text{norm}([0.1, 0, 0, 0.2, 0, 0.9])$ (sunset),
> - $D_6 = \text{norm}([0, 0, 0, 0.3, 0.6, 0.7])$ (airplane at sunset).
>
> Starting from $\vec{q}_0 = \text{norm}([0.5, 0, 0, 0.8, 0, 0])$, initial cosine similarities rank the collection as:
> $$D_1\ (0.786) \succ D_2\ (0.634) \succ D_4\ (0.306) \succ D_6\ (0.262) \succ D_3\ (0.260) \succ D_5\ (0.240).$$
> Notice that $D_2$ (`plane` + `blue_sky`) ranks #2 above relevant $D_4$ and $D_3$, and $D_6$ ranks #4 above $D_3$. If the user inspects the top-4 results and marks $D_r = \{D_1, D_4\}$ and $D_n = \{D_2, D_6\}$ with $(\alpha, \beta, \gamma) = (1, 0.75, 0.25)$:
>
> | Method | Formula behavior on $D_r, D_n$ | Re-ranked top-3 | Score of $D_2$ (top false positive) |
> | --- | --- | --- | --- |
> | **Optimal** (oracle $C_r$) | $\mu(C_r) - \mu(C_{nr})$ | $D_4, D_3, D_1$ | $-0.386$ |
> | **Standard Rocchio** | Averages $D_r$ ($\div 2$) and $D_n$ ($\div 2$) | $D_1, D_4, D_3$ | $0.393$ |
> | **Ide Regular** | Sums all $D_r$ and all $D_n$ (no $\div |D|$) | $D_1, D_4, D_3$ | $0.246$ |
> | **Ide "Dec Hi"** | Sums all $D_r$, subtracts only $D_2$ | $D_1, D_4, D_3$ | $0.322$ |
>
> All three practical methods pull $D_3$ into the top-3 and demote $D_2$ below all relevant documents. Section 6 verifies every number in Python.

> [!question]- Check yourself — Rocchio
> Query $\vec q = (1, 0, 0)$; relevant documents $(0, 1, 0)$ and $(0, 1, 1)$; one non-relevant document $(1, 0, 1)$. With $\alpha = 1$, $\beta = 0.75$, $\gamma = 0.25$, Rocchio gives $\vec q' = \vec q + 0.75 \cdot (0, 1, 0.5) - 0.25 \cdot (1, 0, 1) = (0.75, 0.75, 0.125)$ (S13). What changes in **Ide Regular**? *No division by the number of relevant / non-relevant documents: the sums are used directly (S14).* In **Ide "Dec Hi"**? *Only the single highest-ranked non-relevant document is subtracted (S15).* Why can the optimal query not be used directly? *It needs the full set of relevant documents, which is unknown at search time (S12).*

## 3. Practical Limitations and Pseudo/Blind Relevance Feedback

### 3.1 Why Explicit Feedback Is Not Widely Used

Despite its mathematical elegance, explicit relevance feedback is not widely used in general web search engines for three main reasons (S16):

1. **User reluctance:** users are often unwilling to spend extra clicks labeling relevant and non-relevant results (S16).
2. **Computational cost and latency:** query reformulation creates **long expanded queries** with many nonzero terms, requiring substantially more computation at retrieval time, whereas search engines process massive query volumes under strict latency budgets (S16).
3. **Reduced interpretability:** complex weighted vector modifications make it harder for users and engineers to understand why a particular document or image was retrieved (S16).

### 3.2 Pseudo/Blind Relevance Feedback and Query Drift

**Pseudo-Relevance Feedback (PRF)**—also called **blind feedback**—applies the same query reformulation machinery **without explicit user input** (S17–S18):

- The system **assumes the top $m$ retrieved documents/images are relevant** ($D_r = \text{top } m$, with no explicit negative set $D_n$) and feeds them directly into query reformulation (S17).
- This enables automatic **query expansion** that adds terms statistically correlated with the initial query terms (S17).

Slide 18 depicts the **Pseudo/Blind Feedback Architecture**: it is identical to the Relevance Feedback Architecture (S4), except the user's manual feedback signal is replaced by an automated **Pseudo Feedback** block that marks `1. Doc1`, `2. Doc2`, `3. Doc3`, … ($\Uparrow$) as positive examples for **Query Reformulation** (S18).

```mermaid
flowchart LR
  U["User"] -->|"Query String"| IR["IR System"]
  C["Document Corpus"] --> IR
  IR -->|"Ranked Documents (1. Doc1, 2. Doc2, 3. Doc3)"| QR["Query Reformulation"]
  PF["Pseudo Feedback (Top-m assumed relevant)"] -->|"Auto positive labels"| QR
  U -->|"Original Query String"| QR
  QR -->|"Revised Query"| IR
  IR -->|"ReRanked Documents (1. Doc2, 2. Doc4, 3. Doc5)"| OUT["Updated Result List"]
```

Empirical findings and caveats (S19):

- PRF was found to **improve retrieval performance on TREC ad-hoc retrieval tasks** (S19).
- It works even better when top-ranked documents must also satisfy **additional Boolean constraints** before being admitted into the feedback set (S19).
- **Query drift risk:** if the initial top-$m$ documents are skewed toward a narrow subtopic or false positive, PRF amplifies that bias. For example, if the query is about **`copper mines`** and the top several retrieved documents all happen to be about **mines in Chile**, the expanded query can **drift** toward documents about **Chile** rather than copper mining in general (S19).

> [!question]- Check yourself — pseudo-relevance feedback
> How does pseudo (blind) relevance feedback work, and what is query drift? *The system assumes the top $m$ results are relevant and expands the query from them, without asking the user; if those results are off topic (e.g. "mines in Chile" for "copper mines"), the expanded query drifts away from the real need (S17–S19).* Give two reasons explicit feedback is rare in web search. *Users do not want to give it; expanded queries are longer and slower; the reformulated results are hard to explain (S16).*

## 4. Image Retrieval with Natural-Language Feedback

### 4.1 From Binary Clicks to Text Feedback and Fashion Retrieval

Classical relevance feedback asks users only for binary ("relevant" / "not relevant") clicks on whole items. Modern interactive image retrieval—often called **Composed Image Retrieval (CIR)**—allows **feedback in natural language** alongside a reference image (S20):

- **Motivating example (S20):** A user supplies a daytime photo of the Eiffel Tower with crowds on the grass plus the text feedback *"No people and switch to night-time"*, and the database returns night-time Eiffel Tower photos with no people (S20).

This paradigm is heavily studied in **Fashion Image Retrieval with Text Feedback**, where users want to keep part of a garment while changing specific attributes (S21):

- **Content vs. style modifications (CoSMo, Lee et al., CVPR 2021) (S21):**
  - *(a) Content modification:* query black t-shirt + *"Similar t-shirt but has a different print."* $\to$ black t-shirts with different graphic prints.
  - *(b) Style modification:* query red button-down shirt + *"Similar t-shirt but blue instead of red."* $\to$ blue shirts (solid or striped).
- **Simple vs. compound modifications (FashionVLP, Sonam et al., CVPR 2022) (S21):**
  - *(a) Simple modification:* black graphic t-shirt + *"I want a lighter graphic design"* $\to$ shirts with lighter/subtler graphics.
  - *(b) Compound modification:* short grey dress + *"I want orange and less revealing"* $\to$ longer, more modest orange dresses.

Why not simply add pre-trained CLIP image and text embeddings? Slide 22 explains that **pre-trained CLIP features alone may not work here**, so systems **train new vision-language encoders** or compositional modules (S22). For example, transforming a black dress with *"I want a similar one but change black to pink"* or *"I want it to has a light floral pattern"* requires understanding **relative modifications** anchored to a reference image rather than matching a standalone caption (S22).

> [!note] Supplementary — Why off-the-shelf CLIP struggles with relative modification text
> Contrastive Language–Image Pre-training (CLIP) is trained to align an entire image with a static description of what is *in* that image. In composed image retrieval, the text does *not* describe the target image from scratch—it specifies a **delta** (what to change and what to preserve, such as *"change black to pink"* or *"no people"*). Naively averaging CLIP image and text vectors often retrieves images matching `"black"` or `"people"` rather than removing or replacing them. The four architectures in Sections 4.2–4.5 solve this by learning specialized multimodal composition layers.

### 4.2 Contrastive CLIP-Based Combiners

**Alberto et al. (MM Asia 2021)** (*"Conditioned Image Retrieval for Fashion using Contrastive Learning and CLIP-based Features"*, commonly known as CLIP4Cir) builds directly on frozen or adapted CLIP encoders by inserting a learnable **Combiner** network (S23):

1. A **CLIP Image Encoder** extracts `Image Features` from the **Reference Image** (S23).
2. A **CLIP Text Encoder** extracts `Text Features` from the relative **Text** (e.g., *"is red and yellow with polka dots"*, *"has red bottom and business top with a tan jacket with arms"*) (S23).
3. A trainable **Combiner** fuses `Image Features` and `Text Features` into `Combined Features` (S23).
4. A **CLIP Image Encoder** extracts `Target Image Features` from the ground-truth **Target Image** (S23).
5. **Contrastive Loss** pulls `Combined Features` closer to the matching `Target Image Features` (and away from non-matching targets in the batch), backpropagating weight updates to the **Combiner** (S23).

### 4.3 Additive Attention Compositional Learning

**Tian et al. (WACV 2023)** (*"Fashion Image Retrieval with Text Feedback by Additive Attention Compositional Learning"*) composes spatial image tokens and text tokens using a lightweight attention block (S24):

- Query image $x$ is encoded into spatial feature tokens $\phi_x$, text feedback (e.g., *"Dress is less revealing without side split and it has a wider skirt"*) into text tokens $\phi_t$, and target image $y$ into $\phi_y$ (S24).
- An **Additive Attention Composition Module** transforms $(\phi_x, \phi_t)$ into composed representation $o_{xt}$, which is matched against $\phi_y$ in **Pool & Loss** (S24).
- Internally, the module uses a Transformer-style block (`Additive Self-Attention` $\to$ `Linear` $\to$ `Add&Norm` $\to$ `Feed Forward` $\to$ `Add&Norm`) (S24).
- Instead of quadratic pairwise dot-product self-attention, **Additive Self-Attention** projects tokens $\phi$ via $F_h$ to $h$, computes attention weights $\alpha_1, \dots, \alpha_N$ to form a single global context vector $c$, modulates value features $v$ element-wise ($\odot$) with $c$, and projects via $F_o$ to output $o$ (S24).

### 4.4 Content-Style Modulation (CoSMo)

**Lee et al. (CVPR 2021)** (*"CoSMo: Content-Style Modulation for Image Retrieval with Text Feedback"*) explicitly disentangles **content** (layout/shape/structure) from **style** (color/texture statistics) inside a **Compositor** $f_{\text{comp}}$ (S25):

1. Reference image $I^r$ passes through an Image Encoder $f_{\text{img}}$ to yield spatial feature map $\mathbf{x}^r$, while modification text $T$ passes through a Text Encoder $f_{\text{text}}$ to yield text embedding $\mathbf{t}$ (S25).
2. **Instance Normalization** separates $\mathbf{x}^r$ into channel-wise style statistics $(\mu_{\mathbf{x}^r}, \sigma_{\mathbf{x}^r})$ and normalized content features $\mathbf{z}^r$ (S25).
3. A **Content Modulator** adapts the spatial content $\mathbf{z}^r$ conditioned on $\mathbf{t}$ to produce $\mathbf{o}^r$ (S25).
4. A **Style Modulator** combines the original style statistics $(\mu_{\mathbf{x}^r}, \sigma_{\mathbf{x}^r})$ with text $\mathbf{t}$ to re-modulate the style of $\mathbf{o}^r$, yielding $\mathbf{x}^c$ (S25).
5. A **Projector** $f_{\text{proj}}$ maps $\mathbf{x}^c$ to the retrieval embedding $\mathbf{v}^r$ (S25).

### 4.5 Vision-Language Transformers (FashionVLP)

**Sonam et al. (CVPR 2022)** (*"FashionVLP: Vision Language Transformer for Fashion Retrieval with Feedback"*) brings fine-grained multi-level image representations into a multimodal Transformer (VinVL) (S26):

- **Reference branch (left):**
  - Text feedback (*"is longer in length and lighter in color"*) is tokenized by an off-the-shelf BERT **Word Tokenizer** into `[CLS] Word Tokens [SEP]` (S26).
  - An off-the-shelf **Object Detector (`X152-C4`)** extracts **Object Tags** and region-of-interest features $f_{\text{RoI}}$ from the reference image (S26).
  - A fine-tuned **ResNet Feature Extractor** (with weights shared across Reference and Target branches) extracts multi-granularity spatial features: whole image ($f^{\text{spat}}_{\text{whole}}$), cropped garment ($f^{\text{spat}}_{\text{crop}}$), and fashion landmarks ($f^{\text{spat}}_{\text{lmk}}$) (S26).
  - The token sequence `[CLS] Word Tokens [SEP] Object Tags [SEP] Image Representations` is processed by a fine-tuned **Multilayer Vision-Language Multi-modal Transformer (VinVL)** to output reference embedding $f_{\text{ref}}$ (S26).
- **Target branch (right):**
  - The target image passes through the shared ResNet to yield $f^{\text{spat}}_{\text{whole}}, f^{\text{spat}}_{\text{crop}}, f^{\text{spat}}_{\text{lmk}}$ (S26).
  - Trainable (randomly initialized) **Positional Attention** produces $f^{\text{glob}}_{\text{whole}}, f^{\text{glob}}_{\text{crop}}$, **Landmark Attention** produces $f^{\text{glob}}_{\text{lmk}}$, and **Contextual Attention** + **Projection** fuse them into $f_{\text{fused}} \to f_{\text{tar}}$ (S26).
- Retrieval ranks candidates by **Cosine Similarity** between $f_{\text{ref}}$ and $f_{\text{tar}}$ (S26).

> [!question]- Check yourself — text feedback for images
> Why is pre-trained CLIP alone not enough for "this dress, but with long sleeves"? *CLIP matches an image with a description, but the feedback describes a **change** to a reference image; the system must learn to combine the reference image and the modification text (S22–S26).*

## 5. Multi-Turn Dialog-Based Interactive Image Retrieval

### 5.1 Multi-Turn Refinement Flow

Often one round of text feedback is not enough to pinpoint a target item. **Multi-turn interactive image retrieval** extends composed retrieval into a conversational sequence where each turn refines the previous candidate image (S27):

- **Turn 1:** `Reference image 1` (black strappy top) + *"is not strappy and has sleeves"* $\to$ `Reference image 2` (floral 3/4-sleeve top) (S27).
- **Turn 2:** `Reference image 2` + *"darker pattern design shirt and is less bright in color"* $\to$ `Reference image 3` (grey/black patterned top) (S27).
- **Turn 3:** `Reference image 3` + *"has shorter sleeves and is lighter and a blue and white short sleeved striped shirt"* $\to$ `Reference image 4` (blue-and-white striped top) (S27).
- **Turn 4:** `Reference image 4` + *"is a larger size and slightly larger in size"* $\to$ **Target image** (S27).

### 5.2 Dialog-Based Interactive Image Retrieval (NeurIPS 2018)

**Xiaoxiao et al. (NeurIPS 2018)** (*"Dialog-based Interactive Image Retrieval"*, Guo et al., 2018) frames multi-turn search as an agent (**Dialog Manager**) that iteratively incorporates the user's natural-language feedback to refine candidates (S28). Slide 28 contrasts three feedback types on candidate shoes: binary **Relevance Feedback** (Negative/Positive), **Relative Attribute** (*"More open"*, *"Less ornamental"*), and expressive **Dialog Feedback** (*"Unlike the provided image, the one I want has an open back design with suede texture"*) (S28).

The **Dialog Manager** contains three components (S28):

1. **Response Encoder:** Encodes the current candidate image $a_t$ (`Image CNN` $\to$ `MLP`) and the user's natural-language feedback $o_t$ (`Text Encoder`), concatenates them (`Concatenation`), and applies a `Linear` layer to produce response representation $x_t$ (S28).
2. **State Tracker:** A recurrent **GRU** updates the hidden dialog state from $x_t$, followed by an `MLP` to produce history representation $s_t$ summarizing all turns so far (S28).
3. **Candidate Generator:** All images in the **Retrieval Database** are encoded via `Image CNN` $\to$ `MLP` (`Image Rep.`). Using `K-NNs` around history vector $s_t$, the generator selects the next candidate $a_{t+1}$ via **Stochastic Sampling** during training (for reinforcement learning) and **Greedy Sampling** at test time (S28).

### 5.3 Conversational Fashion Image Retrieval (SIGIR 2021)

**Yuan et al. (SIGIR 2021)** (*"Conversational Fashion Image Retrieval via Multiturn Natural Language Feedback"*) explicitly models turn-by-turn history $\text{Turn}_1, \text{Turn}_2, \dots, \text{Turn}_n$—each pairing `Reference image_i` (via `Image Transformation` $\to$ `Image Encoder`) with `Feedback text_i` (via `Embedding` $\to$ `Text Encoder`)—and scores each `Candidate image` (with visual features and structured `Attributes` such as *Floral, Blue, Short sleeves* encoded by a Bi-LSTM **Attribute Encoder**) using three parallel modules (S29):

1. **Comparative Analysis Module:** Compares candidate image features against each turn's reference image via `Fusion` $\to$ `Diff` $\to$ `FC` $\to$ `RNN` $\to$ `Pooling` (S29).
2. **Composite Representation Module:** Composes each turn's reference image and feedback text via `Composite` $\to$ `RNN` $\to$ `Pooling` (S29).
3. **Fashion Attribute Module:** Encodes turn feedback text with `RNN`s and applies **Mutual Attention** with the candidate's Bi-LSTM attribute representations (S29).

The outputs of the three modules are combined by a **Weighted Sum** to produce the **final matching score** for each candidate image (S29).

## 6. Supplementary — Python implementation of relevance feedback and re-ranking

The following standard-library Python script implements the **Optimal Query** (S12), **Standard Rocchio** (S13, with and without non-negative clipping), **Ide Regular** (S14), **Ide "Dec Hi"** (S15), and **Pseudo-Relevance Feedback** (S17–S19) on the 6-document collection from Section 2.4, verifying all re-ranked lists and query vectors.

```python
import math

TERMS = ["mountain", "meadow", "green", "blue_sky", "plane", "sunset"]


def l2_norm(vec):
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else list(vec)


def cosine(a, b):
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return sum(x * y for x, y in zip(a, b)) / (na * nb) if na > 0 and nb > 0 else 0.0


def add_vecs(a, b):
    return [x + y for x, y in zip(a, b)]


def scale_vec(s, v):
    return [s * x for x in v]


def sum_vecs(vecs):
    acc = [0.0] * len(TERMS)
    for v in vecs:
        acc = add_vecs(acc, v)
    return acc


def rank_docs(q, docs):
    return sorted(docs.keys(), key=lambda d: (-cosine(q, docs[d]), d))


raw_docs = {
    "D1": [0.8, 0.4, 0.5, 0.6, 0.0, 0.0],  # relevant: mountain + sky
    "D2": [0.0, 0.0, 0.0, 0.9, 0.8, 0.0],  # non-relevant: plane in blue sky
    "D3": [0.4, 0.8, 0.7, 0.1, 0.0, 0.0],  # relevant: green meadow
    "D4": [0.6, 0.6, 0.6, 0.0, 0.0, 0.0],  # relevant: highland pasture
    "D5": [0.1, 0.0, 0.0, 0.2, 0.0, 0.9],  # non-relevant: sunset
    "D6": [0.0, 0.0, 0.0, 0.3, 0.6, 0.7],  # non-relevant: plane at sunset
}
docs = {k: l2_norm(v) for k, v in raw_docs.items()}
rel_oracle = {"D1", "D3", "D4"}
q0 = l2_norm([0.5, 0.0, 0.0, 0.8, 0.0, 0.0])

initial = rank_docs(q0, docs)
print("Initial:", " ".join(f"{d}:{cosine(q0, docs[d]):.3f}" for d in initial))

# User inspects top-4 results and marks relevant (Dr) vs non-relevant (Dn)
top4 = initial[:4]
dr = [docs[d] for d in top4 if d in rel_oracle]
dn = [docs[d] for d in top4 if d not in rel_oracle]  # ordered by initial rank

# 1) Optimal query (oracle Cr vs Cnr, S12)
cr = [docs[d] for d in docs if d in rel_oracle]
cnr = [docs[d] for d in docs if d not in rel_oracle]
q_opt = add_vecs(scale_vec(1.0 / len(cr), sum_vecs(cr)), scale_vec(-1.0 / len(cnr), sum_vecs(cnr)))

# 2) Standard Rocchio (S13) with recommended parameters (1, 0.75, 0.25)
alpha, beta, gamma = 1.0, 0.75, 0.25
q_rocchio = add_vecs(
    scale_vec(alpha, q0),
    add_vecs(scale_vec(beta / len(dr), sum_vecs(dr)), scale_vec(-gamma / len(dn), sum_vecs(dn))),
)
q_rocchio_clipped = [max(0.0, x) for x in q_rocchio]

# 3) Ide Regular (S14): unnormalized sums
q_ide_reg = add_vecs(
    scale_vec(alpha, q0),
    add_vecs(scale_vec(beta, sum_vecs(dr)), scale_vec(-gamma, sum_vecs(dn))),
)

# 4) Ide "Dec Hi" (S15): subtract only highest-ranked non-relevant doc (dn[0] = D2)
q_ide_dechi = add_vecs(
    scale_vec(alpha, q0),
    add_vecs(scale_vec(beta, sum_vecs(dr)), scale_vec(-gamma, dn[0])),
)

# 5) Pseudo-Relevance Feedback (m=2, S17): top-2 assumed relevant (shows drift toward D2)
q_prf2 = add_vecs(scale_vec(alpha, q0), scale_vec(beta / 2.0, sum_vecs([docs[d] for d in initial[:2]])))

for label, qv in [
    ("Optimal", q_opt),
    ("Rocchio", q_rocchio),
    ("RocchioClip", q_rocchio_clipped),
    ("IdeRegular", q_ide_reg),
    ("IdeDecHi", q_ide_dechi),
    ("PRF_m2", q_prf2),
]:
    ranked = rank_docs(qv, docs)
    print(f"{label:11s}:", " ".join(f"{d}:{cosine(qv, docs[d]):.3f}" for d in ranked))
# Initial: D1:0.786 D2:0.634 D4:0.306 D6:0.262 D3:0.260 D5:0.240
# Optimal    : D4:0.774 D3:0.735 D1:0.535 D2:-0.386 D5:-0.462 D6:-0.632
# Rocchio    : D1:0.966 D4:0.682 D3:0.620 D2:0.393 D5:0.148 D6:0.080
# RocchioClip: D1:0.974 D4:0.688 D3:0.625 D2:0.470 D5:0.210 D6:0.194
# IdeRegular : D1:0.981 D4:0.813 D3:0.747 D2:0.246 D5:0.093 D6:-0.015
# IdeDecHi   : D1:0.994 D4:0.809 D3:0.746 D2:0.322 D5:0.185 D6:0.106
# PRF_m2     : D1:0.832 D2:0.735 D4:0.393 D3:0.368 D6:0.359 D5:0.235
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Draw the relevance feedback loop** and explain why it helps (S3–S9).
> - **Term reweighting vs query expansion** (S10–S11).
> - **Write and apply the formulas**: optimal query, standard Rocchio (with $\alpha = 1$, $\beta = 0.75$, $\gamma = 0.25$), Ide Regular, Ide "Dec Hi"; compute a new query vector (S12–S15).
> - **Why explicit feedback is rare**; **pseudo-relevance feedback** and **query drift** with an example (S16–S19).
> - **Image retrieval with text feedback**: why CLIP alone is not enough; the idea of a learned combiner (S20–S26).
> - **Single-turn vs multi-turn** interactive retrieval; why a dialog system keeps a state (S27–S29).

## Common misconceptions and important distinctions

- **Optimal Query vs. Standard Rocchio.** The Optimal Query $\vec{q}_{\text{opt}}$ requires knowing the *entire* relevant set $C_r$ across the corpus, which is unavailable at search time (S12). Standard Rocchio approximates it using only the user-labeled feedback sets $D_r$ and $D_n$ anchored to the initial query $\vec{q}$ (S13).
- **Standard Rocchio vs. Ide Regular.** Rocchio divides by $|D_r|$ and $|D_n|$ (averaging centroids so feedback magnitude stays bounded), whereas Ide Regular uses unnormalized sums so that larger feedback sets produce stronger query shifts (S13–S14).
- **What $\max_{\text{non-relevant}}(\vec{d}_j)$ means in Ide "Dec Hi".** It does *not* take a coordinate-wise maximum across non-relevant vectors; it selects the single marked non-relevant document that received the highest initial rank/similarity from the IR system ($|D_n| = 1$) (S15).
- **Pseudo-Relevance Feedback (PRF) does not always help.** Assuming the top-$m$ results are relevant improves average TREC ad-hoc scores when initial precision is decent, but if false positives appear in the top $m$ (such as `mines in Chile` for `copper mines`), PRF causes **query drift** (S17–S19).
- **Pre-trained CLIP is not enough for text-feedback image retrieval.** Standard CLIP aligns static image–text pairs, whereas text feedback describes a *modification* relative to a reference image; effective systems train dedicated combiners or vision-language compositional architectures (S22–S26).
- **Single-turn CIR vs. Multi-turn dialog retrieval.** Single-turn composed retrieval fuses one reference image with one text instruction (S20–S26), whereas multi-turn dialog agents must maintain a stateful history representation (e.g., via a GRU or turn-level RNNs) across multiple candidate–feedback rounds (S27–S29).

## Summary

- **Relevance feedback** turns single-pass search into an iterative loop where user judgments reformulate the query to bridge low-level features and high-level concepts (S3–S9).
- Vector-space reformulation achieves both **term reweighting** and **query expansion** via linear combinations of $\vec{q}$, $D_r$, and $D_n$: **Standard Rocchio** averages centroids with recommended $(\alpha,\beta,\gamma)=(1,0.75,0.25)$, **Ide Regular** drops normalization by $|D_r|, |D_n|$, and **Ide "Dec Hi"** subtracts only the highest-ranked non-relevant document (S10–S15).
- Explicit feedback is rare in web search due to user reluctance, expanded-query latency, and poor interpretability; **pseudo/blind feedback** automates expansion from top-$m$ results at the risk of **query drift** (S16–S19).
- **Image retrieval with text feedback** moves beyond binary clicks by learning multimodal compositors (**CLIP4Cir Combiner**, **Additive Attention**, **CoSMo** content-style modulation, **FashionVLP**), while **multi-turn interactive search** adds recurrent state tracking and cross-turn comparison (**Dialog Manager**, **Conversational Fashion Retrieval**) (S20–S29).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **relevance feedback** | the user marks results as relevant or not, and the system improves the query |
| **term reweighting** | changing the weights of the query's existing terms |
| **query expansion** | adding new terms to the query |
| **centroid** | the average of a set of vectors |
| **Rocchio** | new query = old query + β × centroid of relevant − γ × centroid of non-relevant |
| **Ide Regular / Dec Hi** | Rocchio without averaging / subtracting only the top non-relevant document |
| **pseudo (blind) relevance feedback** | assume the top results are relevant, without asking the user |
| **query drift** | the expanded query moves away from what the user wanted |
| **composed image retrieval** | searching with a reference image plus text describing a change |
| **multi-turn retrieval** | refining the search over several rounds of feedback, keeping a history |

## Review questions

1. In the Relevance Feedback Architecture (S4), what three inputs feed into the **Query Reformulation** module, and how does this differ from **Pseudo/Blind Feedback** (S18)?
2. Explain how adding relevant vectors and subtracting irrelevant vectors in vector space accomplishes *both* **term reweighting** and **query expansion** simultaneously (S10–S11).
3. Contrast **Standard Rocchio**, **Ide Regular**, and **Ide "Dec Hi"** in terms of how they treat $|D_r|$ and $|D_n|$. Why does Standard Rocchio typically choose $\beta > \gamma$ (e.g., $\beta = 0.75, \gamma = 0.25$)?
4. List three reasons why explicit relevance feedback is not widely used in web search engines (S16).
5. What is **query drift** in pseudo-relevance feedback? Illustrate with the lecture's `copper mines` example and name one mitigation mentioned on S19.
6. Why do pre-trained CLIP features alone underperform on fashion image retrieval with text feedback (S22), and how do **CoSMo** (S25) and **FashionVLP** (S26) address compositional modification?
7. In **Dialog-based Interactive Image Retrieval** (S28), what are the roles of the **Response Encoder**, **State Tracker**, and **Candidate Generator** (during training vs. testing)?

> [!question]- Short answers
> 1. **Query Reformulation** takes the original **Query String**, the **Ranked Documents**, and the user's **Feedback** (S4). In **Pseudo/Blind Feedback** (S18), explicit user feedback is replaced by automatic positive labels on the top-$m$ ranked documents (S17–S18).
> 2. Existing query dimensions shared with feedback documents have their weights increased or decreased (**term reweighting**), while dimensions absent from the initial query but present in feedback documents receive nonzero positive or negative weights (**query expansion**) (S10–S11).
> 3. Standard Rocchio normalizes sums by $|D_r|$ and $|D_n|$ (centroids); Ide Regular removes normalization so more feedback causes stronger reformulation; Ide "Dec Hi" sets $|D_n| = 1$ using only the highest-ranked irrelevant document (S13–S15). $\beta > \gamma$ reflects that relevant items form a tighter, more informative cluster than scattered non-relevant items.
> 4. (1) Users are reluctant to give explicit feedback; (2) expanded queries become long and computationally expensive under tight latency limits; (3) modified vector weights make retrieval harder to interpret (S16).
> 5. Query drift occurs when false positives or a narrow subtopic dominate the top-$m$ pseudo-relevant documents—e.g., `copper mines` retrieving top results all about mines in Chile, pulling the expanded query toward `Chile` (S19). Requiring top documents to satisfy additional Boolean constraints helps mitigate drift (S19).
> 6. Pre-trained CLIP aligns whole images with static captions rather than encoding *relative modifications* to a reference image (S22). **CoSMo** uses Instance Normalization plus text-conditioned Content and Style Modulators (S25); **FashionVLP** fuses BERT text tokens, detector tags/RoIs, and multi-granularity ResNet spatial/landmark features in a VinVL multimodal Transformer (S26).
> 7. **Response Encoder** fuses candidate image $a_t$ and text feedback $o_t$ into $x_t$; **State Tracker** (GRU + MLP) updates dialog history state $s_t$; **Candidate Generator** queries `K-NNs` over database image representations using **Stochastic Sampling** during training and **Greedy Sampling** at test time (S28).

## References

- Lecture slides: `w8-Interactive Search (local teaching source)`, Information Retrieval Introduction to Information Retrieval (slides 1–29; lecturers Dr. Le Trung Nghia and Dr. Nguyen Vinh Tiep; private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Sessions S13–S14: Query Operations; Interactive Search; private).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd edition, 2022 (`https://szeliski.org/Book/`).
- Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chapter 9: "Relevance feedback and query expansion".
- Cited research papers on slides (S21–S29):
  - Alberto et al., "Conditioned Image Retrieval for Fashion using Contrastive Learning and CLIP-based Features", MM Asia 2021 (S23).
  - Lee et al., "CoSMo: Content-Style Modulation for Image Retrieval with Text Feedback", CVPR 2021 (S21, S25).
  - Sonam et al., "FashionVLP: Vision Language Transformer for Fashion Retrieval with Feedback", CVPR 2022 (S21, S26).
  - Tian et al., "Fashion Image Retrieval with Text Feedback by Additive Attention Compositional Learning", WACV 2023 (S24).
  - Xiaoxiao et al. (Guo et al.), "Dialog-based Interactive Image Retrieval", NeurIPS 2018 (S28).
  - Yuan et al., "Conversational Fashion Image Retrieval via Multiturn Natural Language Feedback", SIGIR 2021 (S29).

Previous: [[Library/information-retrieval/image-encoding|Lecture 6]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
