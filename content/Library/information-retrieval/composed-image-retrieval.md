---
title: Lecture 8.1 — Composed Image Retrieval
note_id: information-retrieval-composed-image-retrieval
lang: en
type: article
order: 81
sources:
  - Composed Image Retrieval (local teaching source) (slides 1–95)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - composed-image-retrieval
  - multimodal
  - vision-language
  - zero-shot
  - reranking
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Composed Image Retrieval (local teaching source)` (slides 1–95; Dr. Trung-Nghia Le, Faculty of Information Technology, University of Science, VNU-HCM). **(S12)** = slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations, worked calculations, Mermaid diagrams, and Python code for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Syllabus context.** Additional 2026 topic extending image retrieval and query modification (syllabus §5: S10, S13, S14), building directly on [[Library/information-retrieval/interactive-search-and-relevance-feedback|Lecture 7.2]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Sometimes the best way to say what you want is "this, but different": a photo of a dress plus "in red with long sleeves". **Composed image retrieval (CIR)** handles exactly this kind of query: a **reference image** plus a **modification text**, and the target is an image that makes the change while keeping everything else. It is one round of the natural-language feedback seen in [[Library/information-retrieval/interactive-search|Lecture 7.1]]. This long deck (95 slides) defines the task, explains the vision-language encoders it is built on (CLIP-style dual encoders and fusion encoders), the benchmarks and metrics, supervised methods, zero-shot methods that need no labelled triplets, re-ranking with reasoning, and extensions. For an exam, concentrate on the definitions, the two requirements, the encoder trade-off, the metrics and the four zero-shot families; the many named models are examples.

Traditional search asks the user to express an entire information need either as keywords (text-to-image retrieval) or as a single example (image-to-image retrieval). **Composed Image Retrieval (CIR)** combines both modalities into one multimodal query $q = (I_{\text{ref}}, T_{\text{mod}})$: a **reference image** anchors what to preserve, while a **modification text** specifies what must change (S1–S4). Because a single similarity score hides two competing demands—**edit satisfaction** and **reference preservation**—CIR exposes fundamental limits of joint vision-language encoders and motivates modern retrieval pipelines that pair fast dual-encoder indexing with fine-grained reasoning, verification, and multi-turn interaction (S5, S16, S66).

**Learning objectives.** After this lecture you should be able to:

- formalize **Composed Image Retrieval (CIR)** as ranking over $q = F(E_I(I_{\text{ref}}), E_T(T_{\text{mod}}))$ and decompose a query into **edit satisfaction** and **reference preservation** requirements;
- contrast **dual (bi-)encoders** (e.g. CLIP) with **fusion (cross-)encoders** (e.g. BLIP) in terms of indexing, latency, and fine-grained grounding, and explain CLIP's blind spots (e.g. negation collapse);
- select appropriate **CIR benchmarks** (FashionIQ, CIRR, CIRCO, LaSCo, MA-CIR, i-CIR, PinPoint, BenchCIR) and compute **$\text{Recall}@K$**, **$\text{Recall}_{\text{subset}}@K$**, and **$\text{mAP}@K$** while diagnosing text-only shortcuts and false negatives;
- compare **supervised CIR** architectures (TIRG, VAL, CoSMo, CIRPLANT, CLIP4Cir, SRAIN, CASE, ConText-CIR, ConeSep, ReCALL) and explain why annotation cost and noise motivate zero-shot approaches;
- categorize the **four families of zero-shot CIR** (textual inversion, training-free LLM pipelines, generative proxies, and synthetic-data/MLLM methods) along with their accuracy–latency–interpretability trade-offs;
- describe **two-stage retrieve-then-verify architectures**, chain-of-thought and agentic CIR (MCoT-MVS, CIR-CoT, XR, OCTOPUS, FIRE-CIR), and **extensions** to multi-turn dialogue (CoCo-IR/TIE), instance anchoring, video (CoVR/TARA), sketches, and specialized domains (HOMIE).

**Roadmap.**

1. The task: an image plus a sentence; edit satisfaction and reference preservation (§1).
2. Vision-language foundations: dual encoders, fusion encoders, the simplest baseline, CLIP's blind spots (§2).
3. Datasets and metrics: FashionIQ, CIRR, CIRCO, Recall@K, mAP@K, pitfalls (§3).
4. Supervised CIR (§4).
5. Zero-shot CIR: four families (§5).
6. Re-ranking and fine-grained reasoning (§6).
7. Extensions: conversational, instance-anchored, video, sketch + text (§7).
8. Experimental protocol, open problems, ethics (§8).
9. Python simulation of baselines and metrics (§9, supplementary).

**Before you start:** [[Library/information-retrieval/image-encoding|Lecture 6]] (CLIP, contrastive training), [[Library/information-retrieval/interactive-search|Lecture 7.1]] (text feedback) and [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]] (recall, AP).

## 1. Motivation and problem definition

### 1.1 Why "an image plus a sentence" is a query type of its own

Some visual information needs are far easier to *show* with an example image and *adjust* with a short sentence than to describe from scratch in words (S2–S3):

- **Scene and condition edits (TIRG):** starting from a daytime tourist photo of the Eiffel Tower, the user asks for *"No people and switch to night-time"*; or starting from a 3D tabletop scene of geometric shapes, *"Add red cylinder to bottom-middle"* (S3).
- **Concrete attributes vs. abstract properties (VAL):** starting from a dress photo, a user may request a concrete attribute edit (*"I want a similar one but change black to pink"*) or an abstract visual property (*"I want it to has a light floral pattern"*) (S3).

### 1.2 Formalization and the two hidden requirements

Formally, a CIR query is a pair $q = (I_{\text{ref}}, T_{\text{mod}})$ consisting of a reference image $I_{\text{ref}}$ and a modification text $T_{\text{mod}}$ (S4). The system encodes both inputs with an image encoder $E_I$ and a text encoder $E_T$, combines them through a composition function $F$, and ranks every image $I$ in an offline-indexed gallery $D$ by how well it applies the requested change while keeping the rest unchanged (S4):

$$
q = F\big(E_I(I_{\text{ref}}),\, E_T(T_{\text{mod}})\big), \qquad I^* = \arg\max_{I \in D} \operatorname{sim}\big(q,\, E_I(I)\big)
$$

A single similarity score hides two distinct requirements (S5):

1. **Edit satisfaction:** the candidate must exhibit the requested change (e.g. the jacket is now black).
2. **Reference preservation:** everything the text did *not* ask to change must remain intact (e.g. the same person, bicycle, and background).

For the query *"Change the jacket to black while keeping the bicycle and background unchanged"*, the CIR survey report (§1, §3.3) decomposes the semantic elements as follows (S5):

| Element | Example | Retrieval implication |
| --- | --- | --- |
| Entity · attribute | jacket · colour | Ground the edit to the right object and property |
| Source $\to$ target value | red $\to$ black | Recognise the original state, require the new one |
| Preserve | bicycle, background | Reject candidates that alter them |
| Relation | person beside bicycle | Keep the scene structure |

### 1.3 Query anatomy: relative, underspecified, and diverse edits

Unlike standard image captions, CIR modification text is **relative**, not standalone (S6):

- **Relative meaning:** a phrase such as *"Be a same breed dog with his puppy running"* or *"Two dogs of the same breed on the floor"* only makes sense alongside the reference image showing a specific breed of dog (S6).
- **Underspecified:** colour, pose, and background are left implicit, so multiple target images can validly satisfy the query (S6).
- **Mixed keep/change:** the sentence blends what must be preserved with what must change without explicitly tagging which tokens play which role (S6).

Users write many kinds of modifications (S7):

- **Attribute:** colour, material, sleeve length;
- **Object:** add, remove, or replace an entity;
- **Count:** *"two dogs instead of one"*;
- **Spatial / background:** *"on the floor"*, *"at sunset"*;
- **Viewpoint & style:** *"from above"*, *"as a sketch"*;
- **Negation:** *"without the logo"*.

Methods such as **CoSMo** (CVPR 2021) group these into **content** (local, e.g. *"Similar t-shirt but has a different print"*) and **style** (global, e.g. *"Similar t-shirt but blue instead of red"*) modifications (S7).

### 1.4 Related tasks, connections to RF/SBIR, history, and applications

CIR occupies a distinct position among multimodal retrieval tasks (S8):

| Task | Input | Primary objective | Relation to CIR |
| --- | --- | --- | --- |
| Text-to-image retrieval | Text | Find images matching a description | No visual reference to preserve |
| Image-to-image retrieval | Reference image | Find visually similar images | No explicit textual edit |
| **Composed image retrieval** | **Reference + modification text** | **Apply the edit, preserve the rest** | **Core task** |
| Conversational retrieval | Reference + multi-turn feedback | Iteratively refine the target | Interactive extension |
| Composed video retrieval | Reference video/frame + text | Retrieve a video with the change | Temporal extension |
| Sketch + text retrieval | Sketch + text | Combine drawn structure and language | Adjacent multimodal task |

**Connection to Relevance Feedback (RF) and SBIR.** In classical Rocchio relevance feedback ([[Library/information-retrieval/interactive-search-and-relevance-feedback|Lecture 7.2]]), users mark results as relevant ($D_{\text{rel}}$) or non-relevant ($D_{\text{nonrel}}$), shifting the query vector (S9):

$$
q' = \alpha q + \beta \cdot \operatorname{mean}(D_{\text{rel}}) - \gamma \cdot \operatorname{mean}(D_{\text{nonrel}})
$$

CIR can be viewed as **one round of feedback** that replaces binary judgments with **natural-language relative feedback** on a single reference image (e.g. *"like this one, but with long sleeves"*); repeating it over multiple turns yields **conversational CIR** (S9). Like Sketch-Based Image Retrieval (SBIR), CIR is query-by-example, with text specifying the intended change (S9).

**Evolution of the field (2017–2026).** Research progressed through six overlapping phases (S10):

1. **2017–2019 (Attribute manipulation, early interactive retrieval):** *How can text feedback modify a visual query?*
2. **2020–2021 (Learned visual-linguistic composition):** *How should image and text features be fused?*
3. **2022–2023 (Pretrained VLMs, new benchmarks):** *Can CLIP-like features support composition?*
4. **2023–2024 (Zero-shot: textual inversion, prompting, synthetic data):** *Can CIR work without triplets?*
5. **2024–2025 (Fine-grained semantics, LLM reasoning, robustness):** *Can systems handle subtle edits reliably?*
6. **2025–2026 (Agentic retrieval, verification, test-time adaptation):** *Can retrieval reason and verify constraints?*

Notably, older ideas do not disappear: feature composition remains a strong, cheap baseline, while reasoning adds precision at higher compute cost (S10).

**Applications.** CIR powers **e-commerce & fashion** (*"This dress, but in red and knee-length"*, the original driver of CIR), **creative & stock search** (finding variants in another season, angle, or style), **personal photos & lifelogs** (*"The photo of this dish, but the one we had at night"*), **landmarks & instances** (same place at sunset, in winter, or from the air), **specialised domains** (remote sensing, medical imaging, person/pose search, cultural heritage), and **interactive shopping/search assistants** (S11).

> [!question]- Check yourself — the task
> - What two things must a correct target satisfy? *It makes the requested edit (**edit satisfaction**) and keeps the rest of the reference image (**reference preservation**) (S4–S5).*
> - Why is the modification text not a caption of the target? *It is relative ("longer", "without…"), leaves things out, and does not say which attributes to keep (S6).*

## 2. Vision-language foundations

### 2.1 Dual encoders (CLIP) and joint embedding spaces

Every modern CIR method builds on pretrained vision-language encoders and similarity functions (S12). **CLIP** (trained on $\sim 400\text{M}$ web image–text pairs) uses a **dual-encoder** architecture: an image encoder produces embeddings $v_i$ and a text encoder produces embeddings $t_j$ in one shared space (S13). Given a batch of $N$ image–caption pairs, symmetric **InfoNCE** pulls diagonal matching pairs $(v_i, t_i)$ together and pushes off-diagonal in-batch negatives apart, with a learned temperature $\tau$ (S13):

$$
\mathcal{L} = -\frac{1}{N}\sum_{i=1}^{N} \log \frac{\exp(v_i \cdot t_i / \tau)}{\sum_{j=1}^{N} \exp(v_i \cdot t_j / \tau)}
$$

(Symmetrically summed over images $\to$ texts and texts $\to$ images.) The result is a single embedding space in which an image and its text description lie close together (S13).

### 2.2 Retrieval as nearest-neighbour search

Because gallery representations $E_I(I)$ live in the same vector space, retrieval becomes **nearest-neighbour search** (S14):

- **Offline (once per gallery of $10^5$–$10^9$ images):** encode every gallery image with $E_I$ and build an approximate nearest-neighbour (ANN) vector index such as **FAISS**, **HNSW**, or **IVF-PQ** (S14).
- **Online (per query):** encode $(I_{\text{ref}}, T_{\text{mod}})$ and apply $F$ once to obtain $q$, then retrieve the top-$K$ candidates by cosine similarity $\operatorname{sim}(q, v) = \frac{q \cdot v}{\|q\|\,\|v\|}$ (S14).

This is **cheap at query time** (one encoder pass plus sub-linear ANN search), but comes with a catch: **all interaction between image and text must happen inside $F$ before search—the gallery never "sees" the query** (S14).

### 2.3 Fusion (cross-)encoders vs. bi-encoders

**Fusion (cross-)encoders** (e.g. **BLIP**, **BLIP-2 Q-Former**, **ViLT**, **VLP transformers**) feed image patch tokens and text tokens together into transformer layers with self-attention and cross-attention ($\text{text} \leftrightarrow \text{image}$) (S15). Every text token can attend to every image patch, yielding far better **fine-grained grounding** (e.g. *"the left dog"*, *"the sleeve"*), and enabling joint query composition (such as BLIP-2 Q-Former queries) before retrieval; however, scoring every $(\text{query}, \text{candidate})$ pair jointly is too slow for a large gallery, so fusion encoders are typically used as **rerankers** (S15).

| Dimension | Bi-encoder (dual) | Cross-encoder (fusion) |
| --- | --- | --- |
| Interaction | Only at the final dot product | Token-level, in every layer |
| Gallery features | Pre-computed once, indexable | Recomputed for every query–candidate pair |
| Cost per query | One pass + ANN search | One pass per candidate |
| Strength | Speed, scale, recall | Precision, grounding, negation |
| Typical CIR role | Stage 1: candidate generation | Stage 2: verification / reranking |
| Examples | CLIP, SigLIP, CLIP4Cir | BLIP ITM head, VQA models, MLLM judges |

This mirrors the classic text-IR pattern (**BM25 $\to$ BERT reranker**): retrieve cheaply at scale, then verify expensively on the top-$K$ (S16).

### 2.4 Simplest composition baseline and CLIP's blind spots

The simplest training-free CIR baseline linearly mixes normalized CLIP image and text embeddings (or applies spherical linear interpolation, **SLERP**, on the unit hypersphere) (S17):

$$
q = \operatorname{norm}\!\big(\lambda\, e(T_{\text{mod}}) + (1 - \lambda)\, e(I_{\text{ref}})\big)
$$

Here $\lambda = 0$ gives image-only search and $\lambda = 1$ gives text-only search (S17). Despite its simplicity, vector addition is surprisingly competitive and is a **mandatory baseline** in any CIR experiment (S17). Crucially, *i-CIR* (NeurIPS 2025) sweeps $\lambda$ and reveals that on **CIRR** and **FashionIQ** the best score occurs at $\lambda = 1$ (pure text-only), whereas on **i-CIR** the peak is a true mixture: **if a benchmark can be solved by text alone, it does not test composition** (S17).

Moreover, contrastive VLMs like CLIP have severe **blind spots** because they behave partly like a **bag of words** (S18). On the **MA-CIR** (ICCV 2025) naive-object two-choice benchmark (chance $= 50\%$) (S18):

- **Addition** is easy across methods: **75–95% R@1** (LinCIR $75.3$, Slerp $76.3$, SPRC $79.4$, MagicLens $87.6$, and $>90$ for E5-V and MA-CIR's method).
- **Negation collapses** below the $50\%$ chance line for standard CLIP-based methods: **Slerp $11.1\%$**, **MagicLens $22.2\%$**, **LinCIR $24.4\%$**, and **SPRC $33.3\%$** (while E5-V reaches $47.4\%$ and MA-CIR's method reaches $73.0\%$). Replacement is also hard ($21.3$–$34.3\%$ for baselines, $52.0\%$ for MA-CIR).
- Counting, spatial relations, word order, and small attributes are likewise fragile: *"Remove the dog"* still contains the token *"dog"*, so the CLIP text vector pulls the query *toward* images containing dogs (S18).

> [!question]- Check yourself — encoders
> - Dual encoder vs fusion encoder? *A dual encoder (CLIP) encodes images and text separately, so database images can be indexed once and searched fast, but it cannot look at fine details of the pair together; a fusion encoder (e.g. BLIP) reads image and text jointly, which is more precise but must run once per candidate (S12–S16).*
> - What is the simplest composition baseline, and what does sweeping $\lambda$ reveal? *$\operatorname{norm}(\lambda e(T) + (1-\lambda) e(I))$; on CIRR and FashionIQ, text alone ($\lambda = 1$) is already close to the best, so high scores there do not prove real composition (S17).*
> - Why does "without the dog" fail with CLIP? *A contrastive dual encoder behaves partly like a bag of words: the word "dog" pulls the query towards dogs (S18).*

## 3. Datasets and evaluation

### 3.1 Benchmark landscape and early testbeds

CIR benchmarks have evolved from templated attribute edits in narrow domains to open-domain multi-positive, hard-negative, and robustness testbeds (S19–S20):

| Benchmark | Year | Domain | What it tests |
| --- | --- | --- | --- |
| Fashion200K · Shoes | 2017 · 2020 | Fashion catalogue | Attribute-level feedback (early, partly templated) |
| MIT-States · CSS | 2015 · 2019 | Object states · synthetic 3D | Controlled composition |
| FashionIQ | 2021 | Dress, shirt, top/tee | Natural-language relative captions |
| CIRR | 2021 | Open domain (NLVR2) | Fine differences among similar images |
| CIRCO | 2023 | Open domain (COCO) | Multiple ground truths per query |
| LaSCo | 2024 | Open domain (VQA2.0) | Large-scale automatic triplets |
| MA-CIR | 2025 | Open domain | Addition, replacement, negation + hard negatives |
| i-CIR | 2025 | Real-world instances | Same instance under changes |
| BenchCIR | 2026 | CIRR / FashionIQ variants | Robustness to visual & textual corruption |
| PinPoint | 2026 | Multi-domain | Many positives, explicit negatives, paraphrases |

Early testbeds—**Fashion200K** (product descriptions $\to$ attribute edits), **MIT-States** (*"change state to melted / ancient / weathered / broken"*), and **CSS** (synthetic 2D/3D scenes)—made edits explicit and controllable, but used templated language and simple scenes (S21).

### 3.2 Core benchmarks: FashionIQ, CIRR, CIRCO, and LaSCo

- **FashionIQ (CVPR 2021):** covers three apparel categories (**dress**, **shirt**, **top/tee**), with human-written relative captions between similar product image pairs (e.g. *"is darker colored and has a red design"*, *"no sleeves flapping blouse"*), evaluated by **$\text{Recall}@10$** and **$\text{Recall}@50$** per category (S22).
- **CIRR (ICCV 2021):** built from real-life **NLVR2** images grouped into subsets of $6$ visually similar images; annotators write a caption distinguishing the target from its subset (S23). CIRR reports both whole-corpus **$\text{Recall}@K$** and subset-only **$\text{Recall}_{\text{subset}}@K$** ($K = 1, 2, 3$) across $5$ distractors (S23, S31):

| Split | Subsets | Pairs | Images |
| --- | --- | --- | --- |
| Train | 3,345 | 28,225 | 16,939 |
| Val | 503 | 4,184 | 2,297 |
| Test | 503 | 4,148 | 2,316 |
| **Total** | **4,351** | **36,554** | **21,552** |

- **CIRCO (ICCV 2023 / extended in iSEARLE, TPAMI 2025):** addresses CIRR's single-positive limitation with **1,020 queries**, each having **multiple annotated ground truths** inside the large unlabelled **COCO 2017** gallery (realistic distractors), evaluated by **$\text{mAP}@K$** ($K = 5, 10, 25, 50$) (S24).
- **LaSCo (AAAI 2024):** scales training triplets automatically from VQA 2.0 by pairing two similar images with the same question and different answers and prompting GPT-3 to write the transition text, yielding **389K+ queries over 121.5K images** ($\sim 10\times$ earlier datasets) alongside the **CASE** baseline (S25). Researchers should always report transfer to human-annotated benchmarks rather than synthetic-data scores alone (S25).

### 3.3 Recent benchmarks (2025–2026) and benchmark selection

Four recent benchmarks target remaining blind spots (S26–S29):

- **MA-CIR (ICCV 2025):** treats edits as **compositional arithmetic** (addition, replacement, negation, plus spatial and size reasoning) across seven semantic categories, shipping every query with **hard negatives** that satisfy only part of the instruction (S26).
- **i-CIR (NeurIPS 2025):** tests **instance-level CIR**—retrieving the exact same building or object under new conditions (*"in an old archival photo"*, *"during sunset"*, *"from an aerial viewpoint"*, *"at night, with full moon"*, *"as a scale model"*) against **visual**, **textual**, and **composed hard negatives** so neither modality alone suffices; comes with the training-free **BASIC** baseline (S27).
- **PinPoint (CVPR 2026):** provides **7,635 queries** and **329K judgments** across **23 categories** over **109,599 corpus images**, averaging $\sim 9$ positives per query, paired with **explicit negatives**, **paraphrases** for linguistic stability, and **multi-image queries** ($13.4\%$ of PinPoint, e.g. *"I want this shape nails `<img2>` with colours matching this outfit `<img1>`"*) (S28).
- **BenchCIR (arXiv 2023 / *Pattern Recognition* 2026):** probes **robustness to visual and textual corruption** via **CIRR-C** and **FashionIQ-C** (e.g. character swaps, QWERTY typos, word repetition, homophones) and **CIRR-D** (diagnostic probes for numbers and attributes), reporting clean accuracy alongside relative robustness (S29).

Benchmarks should be chosen by research goal, and scores must **never** be averaged across benchmarks whose candidate pools, label policies, and metrics differ (S30):

| Research goal | Recommended benchmarks | Why |
| --- | --- | --- |
| Standard open-domain CIR | CIRR + CIRCO | Similar-image groups + multiple positives |
| Fashion / attribute editing | FashionIQ (+ Fashion200K) | Human-written attribute edits |
| Large-scale pretraining | LaSCo $\to$ FashionIQ / CIRR | Scale, then test transfer to human data |
| Fine-grained composition | MA-CIR + CIRCO | Addition / replacement / negation, hard negatives |
| Instance preservation | i-CIR + CIRR | Same specific object or place |
| Robustness | BenchCIR | Visual and textual corruption |
| Negatives, paraphrases, multi-image | PinPoint | Explicit negatives, linguistic stability |

### 3.4 Evaluation metrics, worked example, and hidden pitfalls

Standard CIR metrics (building on the IR evaluation framework from [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]]) include (S31):

- **$\text{Recall}@K$** (single-target hit rate; FashionIQ uses $K = 10, 50$; CIRR uses $K = 1, 5, 10, 50$):

$$
R@K = \frac{1}{|Q|}\sum_{q \in Q} \mathbb{1}\!\left[\operatorname{rank}(t_q) \le K\right]
$$

- **$\text{Recall}_{\text{subset}}@K$** (CIRR only): rank the target among the $5$ other images of its $6$-image subset ($K = 1, 2, 3$), testing fine discrimination (S31).
- **$\text{mAP}@K$** (for multi-positive sets $G_q$ in CIRCO and PinPoint, rewarding placing all positives early) (S31):

$$
\text{AP}@K = \frac{1}{\min(K, |G_q|)} \sum_{k=1}^{K} P@k \cdot \operatorname{rel}(k), \qquad \text{mAP}@K = \operatorname{mean}_{q \in Q} \text{AP}@K
$$

- **Newer measures:** negative recall (share of hard negatives in top $K$), paraphrase sensitivity, robustness under corruption, and latency (S31).

**Worked example (missing-label sensitivity) (S32).** Suppose a query has two labelled positives (`B` and `D`), and a system returns `[A, B, C, D, E]`, where `A` is actually a valid match missed by annotators (a false negative in the ground truth):

| Rank $k$ | Image | Relevant? | $\operatorname{rel}(k)$ | $P@k$ if relevant |
| --- | --- | --- | --- | --- |
| 1 | A | no* | 0 | — |
| 2 | B | yes | 1 | $1/2$ |
| 3 | C | no | 0 | — |
| 4 | D | yes | 1 | $2/4$ |
| 5 | E | no | 0 | — |

With `{B, D}` labelled: $R@1 = 0$, $R@5 = 1$, and $\text{AP}@5 = \frac{1}{2}(\frac{1}{2} + \frac{2}{4}) = 0.50$. If `A` were labelled too, the *exact same ranking* would score $R@1 = 1$ and $\text{AP}@5 = \frac{1}{3}(1 + 1 + \frac{3}{4}) \approx 0.92$—showing how one missing label changes every metric (S32).

**Two hidden problems: text shortcuts and false negatives (S33).** Always report image-only and text-only baselines. On **CIRCO** (zero-shot, CLIP ViT-B/32, SEARLE Table 3), both unimodal baselines are near zero, so gains reflect genuine composition (S33):

| Method (CLIP ViT-B/32) | mAP@5 | mAP@10 | mAP@25 | mAP@50 |
| --- | --- | --- | --- | --- |
| Image-only | 1.34 | 1.60 | 2.12 | 2.41 |
| Text-only | 2.56 | 2.67 | 2.98 | 3.18 |
| Image + Text (sum) | 2.65 | 3.25 | 4.14 | 4.54 |
| Captioning baseline | 5.48 | 5.77 | 6.44 | 6.85 |
| PALAVRA | 4.61 | 5.32 | 6.33 | 6.80 |
| SEARLE-OTI | 7.14 | 7.83 | 8.99 | 9.60 |
| **SEARLE** | **9.35** | **9.94** | **11.13** | **11.84** |

By contrast, on CIRR and FashionIQ a text-only baseline is strong because the benchmark leaks the answer through the relative caption, and single-positive labels undercount valid retrieved images (S33).

> [!question]- Check yourself — metrics
> Four queries have their single target at ranks 1, 3, 7 and 12. What are Recall@5 and Recall@10? *2/4 = 0.5 and 3/4 = 0.75.* Why do CIRCO and similar benchmarks use mAP@K? *They list several correct targets per query; a single-positive label misses valid answers (false negatives) and lowers the scores unfairly (S31–S33).*

## 4. Supervised CIR

### 4.1 The supervised training recipe

Supervised CIR trains a composition function $f$ on $(I_r, T_m, I_t)$ triplets in four steps (S34–S35):

1. Encode the reference image $\phi(I_r)$ and modification text $\psi(T_m)$.
2. Compose the query vector $q = f(\phi(I_r), \psi(T_m))$.
3. Encode the target image $t = \phi(I_t)$ (usually sharing weights with the reference encoder).
4. Pull $q_i$ toward its own target $t_i$ and push away other targets $t_j$ in a batch of size $B$ via batch-based InfoNCE classification (with scale $\kappa$) (S35):

$$
\mathcal{L} = -\frac{1}{B}\sum_{i=1}^{B} \log \frac{\exp(\kappa \cdot s(q_i, t_i))}{\sum_{j=1}^{B} \exp(\kappa \cdot s(q_i, t_j))}
$$

Supervised methods differ mainly in the choice of $f$ (gating, attention, modulation, transformers), the backbone ($\text{ResNet+LSTM} \to \text{CLIP} \to \text{BLIP} \to \text{MLLM}$), and the **hard negatives** (e.g. images from the same subset or category) used in training (S35).

### 4.2 Early gating, multi-level attention, and content–style modulation

- **TIRG (CVPR 2019):** combines a **gate** (to keep parts of the reference feature $\phi_x$ that should stay) and a **residual** (to add the change requested by $\phi_t$)—a neural analogue of Rocchio's "query + offset" (S36):

$$
\phi_{xt} = w_g \cdot f_{\text{gate}}(\phi_x, \phi_t) + w_r \cdot f_{\text{res}}(\phi_x, \phi_t)
$$

$$
f_{\text{gate}} = \sigma\big(\operatorname{MLP}[\phi_x, \phi_t]\big) \odot \phi_x, \qquad f_{\text{res}} = \operatorname{MLP}[\phi_x, \phi_t]
$$

In action on Fashion200K (S37), TIRG handles short templated attribute edits (*"replace with $\frac{3}{4}$ length"*, *"replace with beige"*) well—and many unlabelled top results also look visually correct—while open-domain free-form text remained unsolved until CIRR (S37).
- **VAL (CVPR 2020):** applies **composite transformers** (combining spatial attention $A_{\text{sp}}^i$, channel attention $A_{\text{ch}}^i$, self-attention $A_{\text{sa}}^i$, and joint attention $A_{\text{ja}}^i$) at **low, mid, and high** CNN layers with hierarchical matching at every depth, preserving fine colour and texture alongside semantics (S38).
- **CoSMo (CVPR 2021):** separates **content** from **style** inside a compositor $f_{\text{comp}}$: it applies Instance Normalization ($\mu_{x^r}, \sigma_{x^r}$) to strip away reference style statistics, updates content locally with text via a **Content Modulator**, and re-injects text-conditioned style via an AdaIN-like **Style Modulator** before projecting to the retrieval space (S38).

### 4.3 Pretrained vision-language models and light fusion on CLIP/BLIP

- **CIRPLANT (ICCV 2021):** introduced alongside CIRR, CIRPLANT passes ResNet image features and tokenized text through a **vision-and-language pretrained (VLP)** multi-layer transformer, establishing a turning point: **large-scale image–text pretraining matters more than a clever fusion block** (S39).
- **The CLIP & BLIP era (2022–2024):** **CLIP4Cir** starts from strong CLIP features, fine-tunes the text encoder, and learns a lightweight **Combiner** network (project, concatenate, MLP) that predicts a per-query weight $\lambda$ (S40):

$$
q = \lambda \cdot t + (1 - \lambda) \cdot v + \operatorname{MLP}([v;\, t])
$$

**BLIP4CIR** and **SPRC** (ICLR 2024, generating sentence-level prompts from a Q-Former) extend this paradigm to BLIP backbones, achieving gains of tens of Recall points on CIRR over ResNet+LSTM models (S40).
- **SRAIN:** keeps the simple interpolation $q = (1-\alpha)\cdot r + \alpha\cdot t$, but predicts a **rank-aware** weight $\alpha^*$ per query: in each training batch, Stage 1 finds the $\alpha_i^*$ that ranks the true target above the other targets (not merely closest in distance), and Stage 2 trains a small transformer regressor using target prototypes from an EMA **memory bank** at test time—matching MLLM fusion accuracy on CIRCO at $\sim 24\times$ faster speed (S41).
- **Early-fusion V&L transformers:** **FashionVLP** (CVPR 2022) fuses multi-level fashion crops, landmarks, and BERT tokens inside a VinVL transformer, while **CASE** (AAAI 2024) performs early cross-attention fusion inside a Shift Encoder (S42).

### 4.4 Recent supervised advances (2024–2026) and limits of supervision

Recent supervised models tackle three remaining bottlenecks (S43):

- **Concept-level constraints — ConText-CIR (CVPR 2025):** aligns each noun phrase in $T_{\text{mod}}$ with image regions so no condition is dropped (e.g. both adding another rainbow lorikeet on a branch and removing background greenery) (S43).
- **Noisy triplets — ConeSep (2026):** detects partial-match and hard noisy triplets in training data and explicitly unlearns them to avoid modality suppression and ripple backlash (S43).
- **MLLM retrievers — ReCALL (2026):** observes that fine-tuning an MLLM for retrieval degrades its fine-grained reasoning (e.g. spatial grounding *"on the floor"*), and recalibrates it (S43).

Inspecting qualitative CIRR examples (e.g. *"More dogs and they are more huddled on the white cloth"*, combining count + spatial layout + preservation) reinforces that many "wrong" non-target predictions are actually **unlabelled positives** (S44). Overall, supervised CIR faces three structural limits (S45):

1. **Annotation is expensive:** relative captions must be written per image *pair*, not per image (only $36.5\text{K}$ human-annotated pairs in all of CIRR).
2. **Models overfit the domain:** a FashionIQ model does not transfer to landmarks or food.
3. **Labels are noisy and incomplete:** partial matches and missing positives teach the wrong signal.

> [!question]- Check yourself — supervised CIR
> What training data does supervised CIR need, and why is that a problem? *Triplets (reference image, modification text, target image); they are expensive to annotate and noisy, which motivates zero-shot methods (S34–S35, S43–S45).*

## 5. Zero-shot CIR

### 5.1 Four families of zero-shot CIR

To eliminate manual $(I_r, T_m, I_t)$ triplet annotation, zero-shot CIR splits into **four families** (S46–S47):

```mermaid
flowchart TD
  ZS["Zero-Shot CIR (no CIR training triplets)"]
  TI["Textual inversion: image to pseudo-word S* (Pic2Word, SEARLE, iSEARLE, LinCIR, KEDs) — images or text only"]
  TF["Training-free LLM: caption -> LLM rewrite -> text search (CIReVL, LDRE, OSrCIR, CoTMR, WISER) — no training"]
  GP["Generative proxy: imagine target image then search (Imagine-and-Seek, CIG, CompoDiff) — diffusion in loop"]
  SM["Synthetic data and MLLM: generate triplets, distil, or embed (MagicLens, DistillCIR, MMRet, E5-V) — zero-shot w.r.t. benchmark"]
  ZS --> TI
  ZS --> TF
  ZS --> GP
  ZS --> SM
```

*(Adapted from the diagram on S47; note that synthetic-data / MLLM methods are "zero-shot" with respect to the evaluation benchmark rather than completely unlabelled.)*

### 5.2 Textual inversion: Pic2Word, SEARLE, and variations

- **Pic2Word (CVPR 2023):** trains a mapping network $f_M$ using **images only** (frozen CLIP encoders). $f_M$ maps the visual embedding $v$ to a pseudo-word token embedding $s$; the frozen CLIP text encoder embeds `"a photo of [s]"` $\to p$, and a contrastive loss pulls $p$ toward $v$ (S48). At test time, $T_{\text{mod}}$ is appended directly in language—e.g. `"a photo of S* in a pool"` or `"origami of S*"`—letting CLIP's text encoder perform composition (S48–S49). Qualitative results show Pic2Word succeeds on domain conversion and scene/object composition where naïve image+text averaging preserves the wrong content (S49).
- **SEARLE (ICCV 2023; extended in iSEARLE, TPAMI 2025):** improves expressiveness and compositionality in two stages (S50–S51):
  1. **OTI (Optimisation-based Textual Inversion):** for each unlabelled image, optimise a pseudo-word token $v_*$ by gradient descent using cosine alignment with the image plus a **GPT-based regulariser** $\mathcal{L}_{\text{gpt}}$ (which compares GPT-completed sentences containing a real noun vs. $S_*$) to keep $v_*$ close to real language (S50–S51):

$$
\mathcal{L}_{\text{OTI}} = \mathcal{L}_{\text{cos}}\!\big(\text{image},\, \text{"a photo of } v_*\text{"}\big) + \lambda \cdot \mathcal{L}_{\text{gpt}}
$$

  2. **Distillation into $\phi$:** because per-image OTI is slow at test time, SEARLE distils thousands of pre-generated OTI tokens $\bar{v}_*$ into a fast feed-forward **textual inversion network $\phi$** with contrastive distillation loss $\mathcal{L}_{\text{distil}}$ plus $\mathcal{L}_{\text{gpt}}$ (S50–S51).
- **Variations on textual inversion (S52):**
  - **LinCIR (CVPR 2024):** **language-only training**—a self-masking projection learns from text alone and is applied to CLIP image embeddings at inference, achieving higher accuracy in a fraction of the training time ($\sim 0.5$–$1$ hour vs. $5$–$14$ hours for Pic2Word/SEARLE) (S52).
  - **iSEARLE (TPAMI 2025):** improves OTI and distillation (e.g. via noise injection) and adds semantic categories to CIRCO (S52).
  - **KEDs (CVPR 2024):** enriches the pseudo-word with retrieved image–caption knowledge in a dual-stream design (S52).

### 5.3 Learned composition without triplets: FoCo and FlowCIR

Rather than forcing features into a fixed rule (`"a photo of S*"` or vector arithmetic), **FoCo** and **FlowCIR** learn the composition operation itself on frozen encoders (S53):

- **FoCo (*Focus, then Complete*):** Llama-3 splits each image caption into **local captions** (objects/attributes) and a **contextual caption**. In **Step 1 (Focus)**, text-anchored visual aggregation lets local-caption tokens attend to image patches and gather only relevant visual content; in **Step 2 (Complete)**, focused visual features are combined with the context caption under a cross-instance contrastive loss that blocks shortcuts, reaching **34.5 R@1 on CIRR** (ViT-L/14) (S53–S54).
- **FlowCIR (*Semantic Transport via Flow Matching*):** uses no pseudo-words; instead, a conditional flow-matching (CFM) network $f_\theta(x_t, x_{I_r}, t)$ learns a velocity field between interpolated instruction and target embeddings $x_t = (1-t)x_{T_r} + t x_{T_t}$ conditioned on the reference image $I_r$ (requiring about one GPU-hour of training on frozen VLMs) (S53, S55). At inference it jumps to the query in **one step**, sharpened during training by a retrieval loss with top-$K$ mined hard negatives, and supports inference-only **Multi-Negative Steering** for *"without X"* by pushing the query away from negated concept embeddings (S55).

### 5.4 Training-free LLM pipelines and generative proxies

- **Training-free LLM pipelines ("describe, rewrite, search") (S56):** a captioner (BLIP-2 or MLLM) describes $I_{\text{ref}}$, an LLM reasons over the caption + $T_{\text{mod}}$ to produce an edited target caption, and CLIP performs text-to-image search. This requires no training, is modular, and yields readable intermediate text, but suffers from the **caption bottleneck** (losing texture, layout, identity, and counts), **LLM hallucinations**, and running two large models per query (S56). Representative methods include **CIReVL** (ICLR 2024), **LDRE** (SIGIR 2024, ensembling several divergent captions), **OSrCIR**, and **CoTMR** (chain-of-thought) (S56).
- **WISER (CVPR 2026):** upgrades training-free pipelines with **Wider Search** (edit both the caption *and* the image and search both ways), **Adaptive Fusion** (a verifier scores candidates and fuses by confidence), and **Deeper Thinking** (if uncertain, a refiner explains what is missing and loops) (S57).
- **Generative proxies ("imagine the target, then search") (S58–S60):**
  - **Imagine-and-Seek (CVPR 2025):** an LLM plans the target and a controllable generator draws a proxy image; retrieval mixes proxy, query, and text features (S58).
  - **Generative ZS-CIR / CIG (CVPR 2025):** a diffusion model synthesizes a pseudo-target whose visual features restore details lost in text (S58).
  - **Paracosm (arXiv 2026):** on the query side, `Qwen-Image-Edit` renders a **"mental image"** while `Qwen2.5-VL` writes a brief description; offline on the gallery side, each image receives a detailed description and a **synthetic twin** to close the synthetic-to-real gap (S59). Combining CLIP image–image and text–image similarities (training-free) reaches **39.8 mAP@5 on CIRCO (ViT-G/14)** vs. **30.5** for text-only **OSrCIR**, at the cost of one image generation per query plus a one-off gallery synthesis pass (S59–S60).

### 5.5 Offline distillation, MLLM embedders, and family comparison

- **Offline distillation (ICCV 2025):** keeps MLLM reasoning without online latency by using an LLM offline to synthesize modification triplets with reasoning steps and distilling a teacher MLLM's features into a compact dual-stream CLIP student—giving **one fast embedding pass** at test time (S61).
- **Universal MLLM embedders (2024–2025):** **MM-Embed** (NVIDIA, LLaVA-Next / Mistral-7B), **GME**, **UniME**, and **U-MARVEL** adapt multimodal LLMs into universal retrievers using modality-aware hard negatives, instruction tuning, and reranker distillation (S62). On **CIRCO (zero-shot mAP@5)**, MLLM retrievers beat CLIP on interleaved image+text queries, and adding a zero-shot MLLM reranker adds **7–12 mAP@5** across retrievers (**E5-V:** $19.1 \to 31.0$; **MagicLens:** $24.9 \to 32.4$; **MM-Embed:** $32.3 \to 39.9$) (S63). However, MLLM embedders exhibit **modality bias** (drifting toward text documents on text-to-image tasks), which must be corrected with wrong-modality hard negatives during training (S63).

**Summary comparison of zero-shot CIR families (S64):**

| Family | Needs | Test-time cost | Interpretable | Typical failure |
| --- | --- | --- | --- | --- |
| Textual inversion | Unlabelled images (or text) | Low: 1 embedding | Low | Pseudo-word misses specific entities |
| Training-free LLM | Captioner + LLM | High: 2 large models | High (text) | Caption bottleneck, hallucination |
| Generative proxy | Diffusion model (+ LLM) | Very high | Medium (image) | Generated artefacts, latency |
| Synthetic data · distil | Large offline compute | Low: 1 embedding | Low | Inherits generator bias |
| MLLM embedder | Multimodal LLM | Medium–high | Low | Loses fine-grained grounding |

> [!question]- Check yourself — zero-shot CIR
> Name the four families of zero-shot CIR, with one example each. *Textual inversion: map the reference image to a pseudo-word and put it in a sentence (Pic2Word, SEARLE); training-free LLM pipelines: caption the image, let an LLM rewrite the caption, search with text (CIReVL); generative proxies: generate the target image and search with it; synthetic data / MLLM embedders trained on generated triplets (S46–S64).*

## 6. Reranking and fine-grained reasoning

### 6.1 The two-stage architecture and structured KEEP / REMOVE / ADD matching

Because a single dense vector collapses all constraints together, practical high-accuracy CIR systems use a **four-step, two-stage retrieve-then-verify architecture** (S65–S66):

```mermaid
flowchart LR
  U["1. Understand: parse entities, edits, keeps (once per query)"]
  R["2. Retrieve: bi-encoder + ANN -> top-K (whole gallery, ms)"]
  V["3. Verify: VQA, cross-encoder, MLLM (K around 50-250, seconds)"]
  Rk["4. Rank: fuse edit + preserve scores (calibrated fusion)"]
  U --> R --> V --> Rk
```

| Stage | Main trade-off |
| --- | --- |
| Query understanding | Parsing cost and error propagation |
| Candidate generation | Recall vs. latency ($K$ must contain the target) |
| Candidate verification | Accuracy vs. compute per candidate |
| Final ranking | Score calibration between stages |

*(Adapted from the CIR survey report, §3.7, S66.)*

**Structured matching (S67).** A global embedding mixes *"red jacket"* (to remove) with *"black jacket"* (to add). Decomposing the query *"Replace the red jacket with a black one; keep the bicycle and the street"* into explicit roles lets each unit be verified separately (S67):

- **KEEP** (`person · bicycle · street`): must match the reference $\to$ preservation score;
- **REMOVE** (`red jacket`): must be absent in the target $\to$ penalty if still present;
- **ADD** (`black jacket`): must be present in the target $\to$ edit-satisfaction score.

Individual units can be checked via VQA (*"Is there a black jacket?"*), region grounding, candidate captioning, or set-to-set matching, though weighting units robustly and handling parsing errors remain open research questions (S67).

### 6.2 Reasoning inside the retriever: MCoT-MVS and CIR-CoT

- **MCoT-MVS (WWW 2026):** explicitly outputs the **KEEP / REMOVE / ADD** decomposition (Retained text, Deleted text, Target text) using an MLLM chain-of-thought (`Qwen2.5-VL-32B`), and uses it for multi-level vision selection—patch selection via retain/delete attention plus instance selection via **Grounded SAM** masks—fed to a weighted combiner for $q$ (S68). It improves **CIRR R@1** from $53.64$ (CIRLVLM) to **$55.33$**, and **FashionIQ avg R@10** from $61.97$ (DQU-CIR) to **$63.24$** (S68).
- **CIR-CoT (arXiv 2025):** trains a LoRA-adapted `Qwen2.5-VL-7B` end-to-end with cross-entropy on a three-stage reasoning trace (**1. Caption** $\to$ **2. Reasoning** $\to$ **3. Conclusion**) plus InfoNCE on an `<emb>` token, using traces generated by `Qwen2.5-VL-72B` and filtered for consistency against the true target (S69). On **CIRR test R@1**, **CIR-CoT Full** reaches **$55.06$** (vs. $53.41$ for CCIN), while **CIR-CoT Fast** (conclusion only) trades $0.75$ points (**$54.31$**) for speed (S69).

### 6.3 Agentic CIR, question verification, and accuracy–latency trade-offs

- **XR (WWW 2026):** frames training-free retrieval as a three-tier **funnel of agents** where later, costlier agents see fewer candidates: **Imagination agents** (synthesise target) $\to$ **Similarity agents** (coarse hybrid filtering) $\to$ **Question agents** (fine fact verification), reporting up to **$38\%$ improvement** over strong baselines on FashionIQ, CIRR, and CIRCO, with ablations confirming every agent type is needed (S70).
- **OCTOPUS:** coordinates three agents for image and video CIR—**Perceiver** (writes and self-refines the edited target caption), **Creator** (generates visual and textual proxies for missing/ambiguous details), and **Retriever** (runs bidirectional $\text{text}\to\text{visual}$ and $\text{visual}\to\text{text}$ search and re-ranks)—achieving **$+12.5\%$ avg R@10 on FashionIQ** without training (S71).
- **FIRE-CIR (arXiv 2026):** uses an LLM to turn $T_{\text{mod}}$ into yes/no verification questions (e.g. *"Is the bottom half black?"*, *"Is the top half gold?"*, *"Are there 2 straps?"*), scores candidates with a fine-tuned VQA model, and fuses normalized scores (S72):

$$
s_{\text{final}} = \operatorname{norm}(s_{\text{CIR}}) + \lambda_{\text{VQA}} \cdot \operatorname{norm}(s_{\text{VQA}})
$$

An ablation on FashionIQ average recall confirms steady, modest gains from adding multiple questions, VQA fine-tuning, and score merging (S73):

| Multiple questions | VQA finetuned | Score merging | R@10 | R@50 |
| --- | --- | --- | --- | --- |
| – | – | – | 56.44 | 76.78 |
| ✓ | – | – | 57.28 | 77.01 |
| ✓ | ✓ | – | 57.43 | 77.30 |
| ✓ | ✓ | ✓ | **58.16** | **77.35** |

**Accuracy per second (S74).** On FIRE-CIR's FashionIQ curve, recall rises rapidly up to $K \approx 70$ ($\sim 65.9 \to 67.6$) and saturates thereafter, while inference cost grows linearly with $K$ ($\sim 1.8$ to $\sim 9.5\text{ GPU}\cdot\text{s/query}$ at $K=250$). In practice: rerank only the top-$K$ that can still change the answer, verify selectively on uncertain queries/units, cache per-candidate verifier outputs, and always report latency alongside accuracy across several $K$ (S74).

### 6.4 Rejecting hard negatives and robustness under corruption

- **Rejecting hard negatives on PinPoint (CVPR 2026, Table 3) (S75):** PinPoint measures what retrieval should *not* return via **$\text{NegRecall}@10$** (share of explicit hard negatives in top 10) and **$\Delta\text{mAP}\%$** (relative drop when hard negatives enter the pool). Reranking achieves both the highest $\text{mAP}@10$ and the lowest negative contamination (S75):

| Method | mAP@10 $\uparrow$ | $\Delta\text{mAP}\%\,\downarrow$ | NegRecall@10 $\downarrow$ |
| --- | --- | --- | --- |
| Meta CLIP 2 · image only | 0.017 | 77.09 | 0.164 |
| Meta CLIP 2 · text only | 0.031 | 4.95 | 0.018 |
| Pic2Word | 0.046 | 45.63 | 0.153 |
| LinCIR | 0.110 | 23.47 | 0.141 |
| MagicLens-CLIP-L | 0.155 | 14.41 | 0.151 |
| MMRet-MLLM-S1 | 0.224 | 6.38 | 0.091 |
| GPT-5 text · premerge | 0.266 | 6.93 | 0.090 |
| **MMRet-MLLM-S1 + reranking** | **0.290** | **2.01** | **0.056** |

- **Robustness under corruption (BenchCIR) (S76):** clean accuracy does not equal robustness. Stronger pretrained models (`CLIP4Cir`, `CIRPLANT`) are generally more robust than `TIRG`, `MAAF`, or `ARTEMIS`, yet rankings shift across visual and textual corruption types (typos and homophones break word-level matching). Always report clean score, corrupted score, and relative robustness (S76).

> [!question]- Check yourself — re-ranking
> What does a two-stage CIR system do, and what does the KEEP / REMOVE / ADD decomposition check? *A fast dual encoder retrieves the top-K; a slower model (fusion encoder, MLLM, agent) re-ranks them. The decomposition checks, for each candidate, that kept attributes are present, removed ones are gone, and added ones appear (S65–S67).*

## 7. Extensions of CIR

### 7.1 Conversational CIR: CoCo-IR and TIE

Repeating CIR over multiple turns—taking the previous result as the new reference—produces **conversational CIR**, studied from Dialog-based Retrieval (NeurIPS 2018) to FashionNTM (2023), MAI (2025), and multi-agent CIR (2025) (S77–S78). Conversational systems must track the full **history of images and feedback** (not just the last turn), ask clarifying questions when requests are ambiguous, and be evaluated on **turns to success** and user effort (S78).

**CoCo-IR** shows that summarizing dialogue history into a single prompt for a single-turn CIR model fails when later turns refer back to earlier images (e.g. Turn 3: *"change the scene back to daytime, brighter than the second image"*) (S79). Its **TIE** (*Transformable Image Embedding*, built on Gemma3 4B/12B) reads the entire interleaved dialogue directly using (S79–S80):

- a dedicated **`<EMB>` token** per turn (rather than reusing the last text token);
- **hybrid attention**: full attention within each turn for image–text fusion, and causal attention across turns to preserve dialogue order;
- a synthetic **data engine** where LMMs generate multi-turn chains with self-reflection and verified hard negatives without human labels.

CoCo-IR achieves **$44.1$ R@1** on 4-turn dialogues (vs. $28.2$ for prior methods) and **$39.4$ mAP@5** on CIRCO (S79).

### 7.2 Instance-anchored, video, multi-reference, and sketch + text CIR

- **Instance- and object-anchored CIR (S81):** moves from *"a similar thing"* to *"this thing"*. In **OACIRR / AdaFocal** (arXiv 2026), the user marks which object must stay identical, requiring instance-identity verification beyond category semantics (related to i-CIR and personalised retrieval) (S81).
- **Composed Video Retrieval (CoVR) & multi-reference queries (S82–S83):** extends CIR to video clips (**CoVR / CoVR-2** mined from web video captions; **EgoCVR** for egocentric action changes; *"Beyond Simple Edits"* for dense clip changes) and multi-image queries (PinPoint) (S82). Four 2025–2026 video benchmarks push distinct frontiers (S83):

| Benchmark | Year | What is new | Notable facts |
| --- | --- | --- | --- |
| TF-CoVR | 2025 | Temporally fine-grained edits (gymnastics, diving) | 180K triplets (FineGym/FineDiving); $\sim 3.9$ targets/query; fine-tuned mAP@50 $19.83 \to 27.22$, zero-shot $< 8$ |
| OmniCVR | ICLR 2026 | Audio as a first-class modality | Vision-, audio-centric & integrated queries; `AudioVLM2Vec` |
| CoVA | 2026 | Edits that change the sound, not the picture | *"Same scene, but with applause"* (invisible to vision-only) |
| CoVR-R / CoVRReason | 2026 | Reason about after-effects of an edit | *"Make it rain"* implies wet roads & umbrellas; reasoning-first LMM |

- **TARA (text-only hard negatives for nuanced video retrieval) (S84–S85):** builds **NLI-Nuance** ($8\text{K}$ NLI + $12\text{K}$ new triplets = $20\text{K}$ text triplets) covering **Time** (chiral Ego4D verbs: *"picks up fruit"* vs. *"puts down fruit"*), **Negation** (NLI negated anchors), and **Composed** (source + edit vs. unedited caption). Trained on text only via a *"summarize in one word"* MLLM prompt, TARA preserves the source scene on edits like *"Turn into a man"* and *"Remove the hand"* (where the base MLLM only chases keywords like *laptop* or *grass*), reaching state of the art on CiA, RTime, NegBench, and CoVR (S84–S85).
- **Sketch + text (link to SBIR) (S86):** a sketch provides shape and pose while text specifies colour, material, and context (e.g. *"A sculpture of S*"* or *"A tattoo of S*"*); Pic2Word struggles with sketch-to-photo, motivating dedicated sketch+text models (S86).

### 7.3 Conditional similarity (GeneCIS) and domain-specific CIR

- **GeneCIS (CVPR 2023) (S87):** formalizes **conditional image similarity** across four tasks—*focus on* or *change* either an *attribute* or an *object*—showing that "similar" depends on the conditioning text (S87).
- **Domain-specific CIR (S88):** extends CIR to **fashion & products**, **remote sensing** (e.g. PatternCom: *"the same area, but with more buildings"*), **person & pose** (`Word4Per`, `AutoComPose`), **medical imaging** (*"Same finding, but at a later stage"*, bottlenecked by data and privacy), **cultural heritage** (local dress, food, architecture where general VLMs are weak), and **lifelogs & smart glasses** (*"the shop we passed, but the one with the red sign"*) (S88).
- **Case study — HOMIE for pathology (arXiv 2025) (S89–S90):** turns a 2B MLLM into an omni-modal pathology embedder (`"Summarize above ... in one word:"`) via Stage 1 language-only contrastive training (task alignment) followed by Stage 2 pathology image–text tuning (domain alignment), evaluated on the **PCR** benchmark (S89). HOMIE handles both image+zoom edits (*"zoom to peripheral glands..."*) and image+diagnostic questions, achieves the smallest modality gap ($\|\Delta\|_{\text{gap}} = 0.325$ vs. $0.393$ for CONCH, $0.571$ for MUSK, and $0.874$ for Pathgen-CLIP), and outperforms 7B pathology MLLMs and dual encoders (S90).

## 8. Experimental protocol, open research, ethics, and takeaways

### 8.1 Recommended experimental protocol and open research directions

The CIR survey report (§9) recommends evaluating every CIR system against (S91–S92):

- **Mandatory baselines:** (1) image-only and text-only retrieval, (2) CLIP sum / SLERP composition, (3) at least one supervised and one zero-shot method, and (4) a two-stage baseline with reranking (S92).
- **Required ablations and reports:** remove each input and component; compare random vs. constraint-specific hard negatives; test paraphrases, corruption, and domain shift; report latency and memory across several $K$; and evaluate multi-positive and explicit-negative settings (S92).

Six open research directions stand out (survey §8, S93): **semantic importance** (learning what to preserve vs. change without dense labels), **causal composition** (modelling edits as interventions), **negative-aware learning** (organising hard negatives by failure type: wrong edit, lost reference, wrong entity), **training-free verification** at acceptable latency, **test-time adaptation**, and **agentic interactive CIR** (clarifying questions and contradiction detection) (S93).

### 8.2 Responsible CIR and key takeaways

Deploying CIR raises four ethical and governance responsibilities (S94):

1. **Instance-level search and privacy:** queries like *"This person, but at night, at another place"* turn CIR into a tracking tool; faces and personal photos require consent and access control.
2. **Cultural and demographic bias:** general VLMs know Western fashion, food, and landmarks best; edits such as *"áo dài instead of a dress"* may fail or stereotype.
3. **Synthetic data and LLM judges:** LLM-generated triplets and verifications inherit model errors and biases, so samples must be audited by hand.
4. **Licensing and provenance:** benchmarks mix web images under diverse licences; verify terms before commercial use or redistribution.

**Five key takeaways (S95):**
1. $\text{CIR} = \text{edit satisfaction} + \text{reference preservation}$; a single similarity score hides both.
2. Vision-language models provide a shared space, but remain weak at negation, counting, and relations.
3. Benchmarks have false negatives and text shortcuts: always run image-only and text-only baselines.
4. $\text{Supervised} \to \text{zero-shot} \to \text{reasoning}$ trades off data, compute, and interpretability.
5. Practical systems retrieve cheaply at scale, then verify constraints on the top-$K$.

## 9. Supplementary — Python simulation of composition baselines, TIRG, and CIR metrics

> [!note] Supplementary — Reproducing Slide 17, Slide 32, and Slide 36 in standard-library Python
> The script below implements: (1) exact verification of the missing-label sensitivity worked example from **S32** (`AP@5` and `Recall@K` from **S31**), and (2) a 4-D embedding simulation comparing image-only, text-only, linear mixing, SLERP (**S17**), and TIRG gated-residual composition (**S36**) on a conflicting colour edit (*"red dress $\to$ dark dress"*).

```python
import math


def l2_norm(vec):
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else vec[:]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def sigmoid(x):
    return 1.0 / (1.0 + math.exp(-x))


def linear_compose(img_vec, text_vec, lam):
    """Slide 17 baseline: q = norm(lam * e(T) + (1 - lam) * e(I))."""
    mixed = [lam * t + (1.0 - lam) * i for i, t in zip(img_vec, text_vec)]
    return l2_norm(mixed)


def slerp(img_vec, text_vec, lam):
    """Slide 17 baseline: spherical linear interpolation on unit hypersphere."""
    cos_theta = max(-1.0, min(1.0, dot(img_vec, text_vec)))
    theta = math.acos(cos_theta)
    if theta < 1e-6:
        return img_vec[:]
    sin_theta = math.sin(theta)
    w_i = math.sin((1.0 - lam) * theta) / sin_theta
    w_t = math.sin(lam * theta) / sin_theta
    return l2_norm([w_i * i + w_t * t for i, t in zip(img_vec, text_vec)])


def tirg_compose(phi_x, phi_t, gate_w, res_w, wg=0.8, wr=0.8):
    """Slide 36 TIRG: phi_xt = wg * (sigmoid(MLP[x,t]) * phi_x) + wr * MLP[x,t]."""
    concat = phi_x + phi_t
    f_gate = [sigmoid(dot(row, concat)) * x for row, x in zip(gate_w, phi_x)]
    f_res = [dot(row, concat) for row in res_w]
    return l2_norm([wg * g + wr * r for g, r in zip(f_gate, f_res)])


def recall_at_k(ranked_ids, positives, k):
    return 1.0 if any(item in positives for item in ranked_ids[:k]) else 0.0


def ap_at_k(ranked_ids, positives, k):
    """Slide 31: AP@K = (1 / min(K, |G|)) * sum_{rank=1..K} P@rank * rel(rank)."""
    denom = min(k, len(positives))
    if denom == 0:
        return 0.0
    hits, total = 0, 0.0
    for rank, item in enumerate(ranked_ids[:k], start=1):
        if item in positives:
            hits += 1
            total += hits / rank
    return total / denom


# 1. Verify Slide 32 worked example: ranking [A, B, C, D, E]
ranking = ["A", "B", "C", "D", "E"]
print(
    f"S32 (B,D labelled): R@1={recall_at_k(ranking, {'B', 'D'}, 1):.0f}, "
    f"R@5={recall_at_k(ranking, {'B', 'D'}, 5):.0f}, "
    f"AP@5={ap_at_k(ranking, {'B', 'D'}, 5):.2f}"
)
print(
    f"S32 (A,B,D labelled): R@1={recall_at_k(ranking, {'A', 'B', 'D'}, 1):.0f}, "
    f"AP@5={ap_at_k(ranking, {'A', 'B', 'D'}, 5):.2f}"
)

# 2. Toy 4-D retrieval: dims = [dress_identity, dark_color, night_scene, floral_print]
gallery = {
    "target_dark_dress": l2_norm([0.8, 0.85, 0.0, 0.0]),
    "wrong_red_dress": l2_norm([0.9, -0.8, 0.0, 0.0]),
    "wrong_dark_shirt": l2_norm([-0.7, 0.9, 0.0, 0.0]),
    "wrong_plain_dress": l2_norm([0.95, 0.05, 0.0, 0.0]),
    "wrong_night_street": l2_norm([-0.8, 0.5, 0.9, 0.0]),
}
i_ref = l2_norm([0.6, -0.9, 0.0, 0.0])  # strong red dress
t_mod = l2_norm([0.0, 1.0, 0.0, 0.0])   # "change colour to black/dark"

# Gate keeps identity/scene/print (dims 0,2,3) and suppresses old colour (dim 1)
gate_w = [
    [2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, -4.0, 0.0, 0.0],
    [0.0, 0.0, 2.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0, 0.0],
]
res_w = [
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
]

methods = {
    "Image-only (lam=0.0)": linear_compose(i_ref, t_mod, 0.0),
    "Text-only  (lam=1.0)": linear_compose(i_ref, t_mod, 1.0),
    "Linear mix (lam=0.4)": linear_compose(i_ref, t_mod, 0.4),
    "SLERP      (lam=0.4)": slerp(i_ref, t_mod, 0.4),
    "TIRG gate+residual  ": tirg_compose(i_ref, t_mod, gate_w, res_w),
}
pos = {"target_dark_dress"}
for name, q_vec in methods.items():
    ranked = sorted(gallery, key=lambda k: dot(q_vec, gallery[k]), reverse=True)
    print(
        f"{name} -> top1={ranked[0]:18s} "
        f"R@1={recall_at_k(ranked, pos, 1):.0f} AP@5={ap_at_k(ranked, pos, 5):.2f}"
    )
# S32 (B,D labelled): R@1=0, R@5=1, AP@5=0.50
# S32 (A,B,D labelled): R@1=1, AP@5=0.92
# Image-only (lam=0.0) -> top1=wrong_red_dress    R@1=0 AP@5=0.33
# Text-only  (lam=1.0) -> top1=wrong_dark_shirt   R@1=0 AP@5=0.50
# Linear mix (lam=0.4) -> top1=wrong_plain_dress  R@1=0 AP@5=0.33
# SLERP      (lam=0.4) -> top1=wrong_plain_dress  R@1=0 AP@5=0.33
# TIRG gate+residual   -> top1=target_dark_dress  R@1=1 AP@5=1.00
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Define CIR**: $q = F(E_I(I_{\text{ref}}), E_T(T_{\text{mod}}))$; the two requirements; why the text is relative (S4–S7).
> - **Relation to relevance feedback and sketch-based retrieval** (S8–S9).
> - **Dual vs fusion encoders**: indexing, speed, fine-grained grounding; **CLIP's blind spots** (negation) (S12–S18).
> - **Benchmarks and metrics**: FashionIQ, CIRR (Recall@K, Recall_subset@K), CIRCO (mAP@K); compute Recall@K; **pitfalls**: text-only shortcut, false negatives (S19–S33).
> - **Supervised recipe** and its limits (S34–S45).
> - **The four zero-shot families** and their trade-offs (S46–S64).
> - **Two-stage retrieve-then-verify**; KEEP / REMOVE / ADD (S65–S74).
> - Easy to confuse: **zero-shot ≠ training-free**; **clean accuracy ≠ robustness** (S29, S76).

## Common misconceptions and important distinctions

- **CIR modification text is *not* a full target caption.** It is relative, underspecified, and mixes preserved attributes with desired edits without marking which is which (S6).
- **High accuracy on CIRR or FashionIQ does not prove multimodal composition.** Sweeping $\lambda$ in $\operatorname{norm}(\lambda e(T) + (1-\lambda) e(I))$ shows that text-only search ($\lambda = 1$) already achieves peak performance on CIRR and FashionIQ due to text leakage; benchmarks such as **CIRCO** and **i-CIR** are needed to confirm true composition (S17, S33).
- **Zero-shot CIR is not always training-free.** Textual inversion (Pic2Word, SEARLE) trains on unlabelled images; LinCIR trains on text; synthetic-data/MLLM methods train on millions of generated pairs—only LLM/captioning/agent pipelines like CIReVL, WISER, or XR require zero training (S47, S64).
- **Contrastive VLMs fail on negation.** Adding *"without the dog"* to a CLIP query still pulls the query vector toward *"dog"* because contrastive dual encoders act partly like a bag of words (S18).
- **A single-positive label undercounts valid hits.** Unlabelled valid targets (false negatives in the ground truth) artificially deflate both $\text{Recall}@K$ and $\text{AP}@K$ (S32–S33, S44).
- **Clean accuracy $\neq$ robustness.** Model rankings change under visual and textual corruptions (typos, homophones) as measured by BenchCIR (S29, S76).

## Summary

- **Task & dual objective:** CIR retrieves a target matching $q = (I_{\text{ref}}, T_{\text{mod}})$ by balancing **edit satisfaction** and **reference preservation**; it connects directly to one-round natural-language Relevance Feedback and SBIR (S4–S9).
- **Backbones & trade-offs:** Dual encoders (CLIP) enable fast ANN indexing ($10^5$–$10^9$ images) but lack token-level grounding and fail on negation; fusion encoders and MLLMs support fine-grained reasoning at higher per-candidate cost, motivating two-stage **retrieve-then-verify** architectures (S13–S18, S66).
- **Benchmarks & evaluation:** Evaluation has progressed from templated sets (Fashion200K, MIT-States, CSS) and single-positive sets (FashionIQ, CIRR) to multi-positive (CIRCO), large synthetic (LaSCo), arithmetic (MA-CIR), instance-level (i-CIR), explicit-negative/paraphrase (PinPoint), and corruption-robustness (BenchCIR) benchmarks (S20–S33).
- **Methods:** Supervised models evolved from gated residuals (TIRG), multi-level/content–style modulation (VAL, CoSMo), and VLP transformers (CIRPLANT) to light CLIP/BLIP fusion (CLIP4Cir, SPRC, SRAIN) and concept/noise/reasoning fixes (ConText-CIR, ConeSep, ReCALL); zero-shot CIR spans textual inversion (Pic2Word, SEARLE, LinCIR), learned flow/focus composition (FoCo, FlowCIR), training-free LLM pipelines (CIReVL, WISER), generative proxies (Imagine-and-Seek, CIG, Paracosm), distillation, and universal MLLM embedders (MM-Embed, GME, UniME, U-MARVEL) (S35–S64).
- **Reasoning & extensions:** Explicit KEEP/REMOVE/ADD decomposition, chain-of-thought (MCoT-MVS, CIR-CoT), agent funnels (XR, OCTOPUS), and VQA verification (FIRE-CIR) boost precision on top-$K$ candidates, while extensions cover multi-turn dialogue (CoCo-IR/TIE), object-anchored retrieval, video/audio/reasoning (CoVR, TF-CoVR, OmniCVR, CoVA, CoVR-R, TARA), sketch+text, conditional similarity (GeneCIS), and specialized domains like pathology (HOMIE) (S67–S95).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **composed image retrieval (CIR)** | searching with a reference image plus text describing a change |
| **reference image / modification text** | the starting picture / the words saying what to change |
| **edit satisfaction / reference preservation** | the change is made / everything else stays |
| **dual (bi-) encoder** | image and text encoded separately; fast to index and search |
| **fusion (cross-) encoder** | image and text read together; precise but slow per candidate |
| **Recall@K** | fraction of queries whose target is in the top K results |
| **mAP@K** | mean average precision over the top K, for queries with several correct targets |
| **false negative (in a benchmark)** | a correct image that the labels do not mark as correct |
| **zero-shot CIR** | CIR without labelled (reference, text, target) triplets |
| **textual inversion** | turning an image into a pseudo-word that a text encoder understands |
| **retrieve-then-verify** | fast retrieval of candidates, then a slower model checks them |

## Review questions

1. State the two hidden requirements inside a CIR similarity score and explain why a relative modification text makes both hard to satisfy simultaneously.
2. Contrast a **bi-encoder** (e.g. CLIP) with a **cross-encoder** (e.g. BLIP ITM head) for CIR, and explain why practical systems combine them in two stages.
3. Why does sweeping $\lambda \in [0, 1]$ in $q = \operatorname{norm}(\lambda e(T) + (1-\lambda) e(I))$ expose a flaw in CIRR and FashionIQ that does not appear on CIRCO or i-CIR?
4. In the Slide 32 worked example, a system returns `[A, B, C, D, E]`. Compute $R@1$, $R@5$, and $\text{AP}@5$ when `{B, D}` are labelled vs. when `{A, B, D}` are labelled.
5. How does **TIRG** generalize Rocchio relevance feedback in neural feature space, and why does its gating branch matter when the reference attribute conflicts with the requested edit?
6. Compare the four families of **zero-shot CIR** on training requirements, test-time latency, interpretability, and typical failure modes.
7. Explain the **KEEP / REMOVE / ADD** decomposition in M6 and how **MCoT-MVS**, **CIR-CoT**, and **FIRE-CIR** operationalize fine-grained reasoning or verification.
8. Why does summarizing dialogue history into one prompt fail in multi-turn CIR, and how does **TIE** (CoCo-IR) solve it?

> [!question]- Short answers
> 1. **Edit satisfaction** (the target shows the requested change) and **reference preservation** (unmentioned entities, relations, and background stay unchanged). Modification text is relative, underspecified, and mixes keep/change cues without marking roles (S5–S6).
> 2. A bi-encoder pre-computes gallery embeddings once for sub-linear ANN search, whereas a cross-encoder recomputes token-to-patch cross-attention for every query–candidate pair. Practical systems use a bi-encoder in Stage 1 for fast recall and a cross-encoder/VQA/MLLM verifier in Stage 2 on the top-$K$ for precision (S14–S16, S66).
> 3. On CIRR and FashionIQ, $\lambda = 1$ (text-only) achieves the best score because the captions leak the target, whereas on CIRCO and i-CIR unimodal baselines score poorly and true multimodal composition is required (S17, S33).
> 4. With `{B, D}` labelled: $R@1 = 0$, $R@5 = 1$, $\text{AP}@5 = \frac{1}{2}(\frac{1}{2} + \frac{2}{4}) = 0.50$. With `{A, B, D}` labelled: $R@1 = 1$, $\text{AP}@5 = \frac{1}{3}(1 + 1 + \frac{3}{4}) \approx 0.92$ (S32).
> 5. TIRG computes $w_g \cdot (\sigma(\operatorname{MLP}[\phi_x, \phi_t]) \odot \phi_x) + w_r \cdot \operatorname{MLP}[\phi_x, \phi_t]$, where the residual acts like Rocchio's offset and the sigmoid gate suppresses dimensions of $\phi_x$ that must be replaced (so conflicting source attributes do not cancel out the edit) (S9, S36).
> 6. **Textual inversion** (unlabelled images/text; 1 embedding at test time; low interpretability; misses specific entities), **Training-free LLM** (captioner+LLM; high latency; text-interpretable; caption bottleneck/hallucination), **Generative proxy** (diffusion; very high latency; medium image interpretability; artefacts), **Synthetic/MLLM** (heavy offline compute or MLLM; low-to-high test cost; low interpretability; generator bias or weak grounding) (S47, S64).
> 7. Role decomposition separates preserved elements (KEEP), deleted elements (REMOVE, penalized if present), and added elements (ADD). **MCoT-MVS** uses MLLM CoT to output these three roles and guide patch/SAM region selection; **CIR-CoT** generates a Caption $\to$ Reasoning $\to$ Conclusion trace before its `<emb>` vector; **FIRE-CIR** turns the edit into yes/no VQA questions and fuses VQA verification scores with base CIR scores (S67–S69, S72).
> 8. Single-prompt summarization loses visual details from earlier turns needed when the user refers back (e.g. *"brighter than the second image"*). **TIE** feeds the full interleaved dialogue into an MLLM with a dedicated `<EMB>` token per turn and hybrid attention (full within turns, causal across turns) (S79–S80).

## References

- Lecture slides: `Composed Image Retrieval (local teaching source)`, Information Retrieval Introduction to Information Retrieval (slides 1–95; Dr. Trung-Nghia Le; private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (additional 2026 topic extending S10, S13, S14; private).
- CIR survey report (2026), referenced throughout the slides (§1, §3.3, §3.7, §4.4, §5, §8, §9).
- Key papers cited in the deck: Vo et al. (TIRG, CVPR 2019); Chen et al. (VAL, CVPR 2020); Lee et al. (CoSMo, CVPR 2021); Wu et al. (FashionIQ, CVPR 2021); Liu et al. (CIRR/CIRPLANT, ICCV 2021); Baldrati et al. (CLIP4Cir; SEARLE/CIRCO, ICCV 2023); Saito et al. (Pic2Word, CVPR 2023); Vaze et al. (GeneCIS, CVPR 2023); Gu et al. (LinCIR, CVPR 2024); Levy et al. (LaSCo/CASE, AAAI 2024); Agnolucci et al. (iSEARLE, TPAMI 2025); Byun et al. (MA-CIR, ICCV 2025); Psomas et al. (i-CIR, NeurIPS 2025); Mahadev et al. (PinPoint, CVPR 2026); Sun et al. (BenchCIR, *Pattern Recognition* 2026); Lin et al. (MM-Embed, 2024); Ge et al. (MCoT-MVS, WWW 2026); Lin et al. (CIR-CoT, 2025); Yang et al. (XR, WWW 2026); Cheng et al. (OCTOPUS); FIRE-CIR (2026); Cao et al. (CoCo-IR/TIE); Bagad & Zisserman (TARA); Zhou et al. (HOMIE, 2025).

Previous: [[Library/information-retrieval/interactive-search-and-relevance-feedback|Lecture 7.2]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
