---
title: Lecture 8.2 — Sketch-Based Image Retrieval
note_id: information-retrieval-sketch-based-image-retrieval
lang: en
type: article
order: 82
sources:
  - Sketch-Based Image Retrieval (local teaching source) (slides 1–31)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - ir
  - image-retrieval
  - sketch-based-image-retrieval
  - metric-learning
  - zero-shot
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Sketch-Based Image Retrieval (local teaching source)` (slides 1–31; Dr. Trung-Nghia Le, FIT, University of Science, VNU-HCM, **S1**). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** contain explanations, worked examples, and runnable Python code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Context.** Additional 2026 topic extending visual retrieval beyond the baseline syllabus session S10 (`Information Retrieval syllabus (local source)`, §5) and following [[Library/information-retrieval/composed-image-retrieval|Lecture 8.1]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Some things are easier to draw than to describe: the exact shape of a shoe, a chair, a building's outline. **Sketch-based image retrieval (SBIR)** lets the user draw a quick sketch and finds the matching photos. The difficulty is that a sketch and a photo look nothing alike: a few lines against textures and colours, drawn differently by every person. This lecture shows how the field solved that step by step: hand-made edge features treated like text, then neural networks trained with triplet losses to put sketches and photos in **one shared vector space**, then **zero-shot** methods for categories never seen in training, methods that need less paired data, and finally large pre-trained models (CLIP, diffusion, DINO) and scene-level or sketch-plus-text queries.

In the Information Retrieval course plan, this 2026 advanced lecture builds on classical visual retrieval (SIFT/BoVW) and multimodal querying ([[Library/information-retrieval/composed-image-retrieval|Lecture 8.1]]) to study **Sketch-Based Image Retrieval (SBIR)**: using a free-hand drawing as a query to search a gallery of natural photos (S1–S4). The slide deck opens with a visual overview of sketch datasets spanning single objects to full scenes—*TU-Berlin*, *QuickDraw*, *The Sketchy Database*, *Sketch Me That Shoe*, *SketchyScene*, and *CMPlaces* (Liu et al., *SceneSketcher-v2*, **S1**)—and traces the field across four eras from hand-crafted edge-map BoVW pipelines through deep triplet metric learning, zero-shot transfer, robust on-the-fly and data-efficient fine-grained matching, foundation-model adaptation (CLIP, Stable Diffusion, DINO), and scene/composed queries (S2–S31).

**Learning objectives.** After this lecture you should be able to:

- motivate query-by-sketch against text queries and query-by-example, and formulate SBIR as cross-modal ranking in a shared embedding space with offline gallery indexing and online query encoding;
- diagnose the four gaps between a drawing and a photo (domain gap, abstraction, style variance, and data scarcity);
- contrast classical hand-crafted BoVW/edge-map SBIR with deep triplet metric learning, spatial-semantic attention, and stroke-sequence hashing;
- explain zero-shot SBIR (ZS-SBIR and generalized ZS-SBIR), domain-adversarial + semantic reconstruction (*Doodle to Search*), knowledge preservation (*SAKE*), and explainable token matching (*ZSE*);
- describe on-the-fly RL retrieval (*Sketch Less for More*) and data-efficient methods using mixed-modal jigsaw pre-training or pseudo-sketches;
- compare foundation-model adaptation paradigms (visual prompt learning on CLIP, multi-scale diffusion U-Net features, and pair-free / DINOv2–v3 retrieval);
- distinguish scene-level SBIR (object graphs and region-wise optimal transport) and sketch-plus-text composed queries, and read SBIR benchmark tables carefully across datasets, protocols, and evaluation metrics.

**Roadmap.**

1. Why query by sketch; the problem as cross-modal ranking; the four gaps (§1).
2. Foundations: hand-crafted features, triplet ranking, attention, hashing (§2).
3. Zero-shot SBIR (§3).
4. Robust and data-efficient fine-grained SBIR (§4).
5. Foundation models in SBIR (§5).
6. Scene-level and sketch + text queries (§6).
7. Evaluation, four eras, open problems (§7).
8. Python simulation of triplet alignment and metrics (§8, supplementary).

**Before you start:** [[Library/information-retrieval/image-encoding|Lecture 6]] (embeddings, triplet loss, CLIP) and [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] (bag of visual words, inverted file).

## 1. Problem and motivation

### 1.1 Why query by sketch?

(S2–S3)

Section 01 asks what a sketch query is, why anyone would use one, and what makes matching a drawing to a photo so hard (S2). Comparing three ways to express a visual search intent clarifies the niche of sketch queries (S3):

- **Text query**: effective for categories and attributes, but weak for exact shape, pose, and spatial layout (S3).
- **Query by example**: requires having a reference photo of what you want, which a user often does not possess (S3).
- **Query by sketch**: fast, language-free, and naturally fine-grained—capturing shape, parts, pose, and layout directly (S3).

Representative real-world applications include e-commerce product search, forensic sketch $\to$ mugshot matching, trademark and patent search, sketch $\to$ 3D shape retrieval, and interactive design tools (S3). As Yu et al. (*Sketch Me That Shoe*, CVPR 2016, Fig. 1) highlight on S3—illustrated by a user sketching a specific black buckled boot to retrieve that exact boot from a collection of shoes—*"Free-hand sketch is ideal for fine-grained instance-level image retrieval."* (S3)

### 1.2 Problem formulation and IR system architecture

(S4–S5)

**Cross-modal ranking formulation** (S4). Given a query sketch $s$ and a photo gallery $G = \{p_1, \dots, p_N\}$, SBIR learns two encoders that project both modalities into a single shared embedding space:

$$z_s = f_s(s), \qquad z_p = f_p(p)$$

Gallery photos are ranked by distance (or equivalently cosine similarity) to the query sketch embedding (S4):

$$\mathrm{rank}(p_i) \propto d(z_s, z_{p_i})$$

As illustrated by Liu et al. (*Deep Sketch Hashing*, CVPR 2017, Fig. 1) on S4, a sketch query (such as a teddy bear or a dog) retrieves matching photos from a diverse gallery. What counts as **relevant** depends on the retrieval granularity (S4):

- **Category-level SBIR**: a gallery photo is relevant if it belongs to the same object category as the sketch (S4).
- **Fine-grained SBIR (FG-SBIR)**: a gallery photo is relevant only if it depicts the exact same object instance as the sketch (S4).

**Offline indexing, online querying** (S5). From a systems perspective, SBIR has the same operational shape as text IR (S5):

```mermaid
flowchart LR
    PG["Photo gallery (millions of images)"] --> FP["Photo encoder f_p (run once)"]
    FP --> IDX["Index (vectors, ANN, hash codes)"]
    IDX -.-> SRCH["Search (k-NN / Hamming distance)"]
    QS["Query sketch (raster or strokes)"] --> FS["Sketch encoder f_s (per query)"]
    FS --> SRCH
    SRCH --> RL["Ranked list (top-K photos)"]
    RL -. "optional: keep drawing / relevance feedback" .-> QS
```

- **Offline**: the photo gallery (potentially millions of images) passes once through $f_p$ to populate an **Index** storing dense vectors, approximate nearest-neighbor (ANN) structures, or compact binary hash codes (S5).
- **Online**: each incoming query sketch (raster image or vector stroke sequence) is encoded per query by $f_s$ and matched via $k$-NN or Hamming distance against the index to produce a top-$K$ ranked list, optionally feeding an interactive loop (*keep drawing* or *relevance feedback*) (S5).
- **IR constraints**: gallery features must be **precomputable**, and latency, memory footprint, and index updates matter just as much as retrieval accuracy (S5).

### 1.3 Why SBIR is hard: four gaps

(S6)

Matching a free-hand drawing to a natural photograph is difficult because of **four fundamental gaps** (S6):

1. **Domain gap**: sketches consist of sparse binary strokes on a blank canvas, whereas photos contain dense color, lighting, and texture (S6).
2. **Abstraction**: human drawers omit, exaggerate, or misplace object parts. As shown in Dey et al. (CVPR 2019, Fig. 1) for *Fish, Frog, Crab, Owl,* and *Sea-turtle*, sketch abstraction rises markedly from *Sketchy* $\to$ *TU-Berlin* $\to$ *QuickDraw* (S6).
3. **Style variance**: drawing skill and stroke habits vary widely across users. Sain et al. (*StyleMeUp*, CVPR 2021, Fig. 1) show the same shoe drawn by three users in three distinct styles; an unadapted model retrieves wrong shoes for Users 2 and 3, whereas a style-robust model maps all three styles to the true shoe (S6).
4. **Data scarcity**: collecting instance-paired sketch–photo datasets is expensive and slow (S6).

> [!note] Supplementary — Why "precomputable gallery features" rules out naive cross-encoders at scale
> Notice the architectural constraint highlighted on S5: $f_p(p)$ must run *offline, once per gallery photo*, independently of any future query sketch $s$. If a model relies heavily on early cross-attention between raw sketch patches and raw photo pixels for every candidate in a million-image gallery, query latency explodes linearly with $N$. Modern high-accuracy cross-attention or region-matching models therefore either act as a **second-stage re-ranker** on a fast ANN/hash shortlist, or compress interaction into late fusion over precomputed gallery tokens/vectors.

> [!question]- Check yourself — the problem
> - How is SBIR set up as a retrieval system? *Two encoders map sketches and photos into one space; photo vectors are computed and indexed offline; at query time only the sketch is encoded and its nearest photos are returned (S4–S5).*
> - Name the four gaps between sketches and photos. *Domain gap (lines vs pixels), abstraction (how simplified the drawing is), style variance between users, and scarcity of paired data (S6).*

## 2. Foundations: from hand-crafted features to deep metric learning and hashing

Section 02 traces the evolution from edge maps and Bag of Visual Words (BoVW) to deep triplet networks, spatial attention, and binary stroke hashing (S7–S11).

### 2.1 Classical era (~2010–2015): hand-crafted SBIR as text IR

(S8)

Before deep representation learning, SBIR directly adapted the text IR / BoVW pipeline (S8):

```mermaid
flowchart LR
    P["Photo -> edge map"] --> LF["Local features (HOG, GF-HOG)"]
    SK["Sketch (strokes as-is)"] --> LF
    LF --> CB["Codebook (k-means words)"]
    CB --> BOW["BoVW histogram (tf-idf weighting)"]
    BOW --> INV["Inverted index"]
```

- **IR mapping**: visual word = term, image = document, histogram = TF-IDF vector, similarity = cosine score, and an inverted index provides fast retrieval (S8).
- **Bridging the domain**: photos are converted into **edge maps** (using edge detectors) so both photos and sketches become line drawings before extracting gradient descriptors such as **HOG** or **GF-HOG** (Gradient Field HOG) and quantizing them into $k$-means visual words (S8).
- **Limitations**: hand-crafted descriptors are sensitive to geometric deformation and background edge clutter; they lack semantic understanding so abstract sketches fail; and extracted photo edge maps differ systematically from human-drawn strokes (S8).

### 2.2 Deep metric learning (2016): triplet ranking

(S9)

Yu et al. (*Sketch Me That Shoe*, CVPR 2016, Fig. 3) replaced hand-crafted features with end-to-end **triplet ranking** to learn the shared embedding space directly (S9):

```mermaid
flowchart LR
    S["Anchor sketch s"] --> SB["Sketch Branch f_theta(s)"]
    PP["Positive photo p+"] --> PB1["Photo Branch f_theta(p+)"]
    PM["Negative photo p-"] --> PB2["Photo Branch f_theta(p-)"]
    SB --> TL["Triplet loss"]
    PB1 --> TL
    PB2 --> TL
```

Given mini-batch triplets $(s, p^+, p^-)$, the **triplet ranking loss** is (S9):

$$L = \max\bigl(0,\; m + d(s, p^+) - d(s, p^-)\bigr)$$

where $d(\cdot, \cdot)$ denotes distance in the learned embedding space (S9).

- **Ranking objective**: the loss pulls the matching photo $p^+$ closer to $s$ than any non-matching photo $p^-$ by at least a margin $m$ (S9).
- **Hard negatives**: crucial for fine-grained discrimination—e.g., other shoes from the *same* category differing only in buckles, toes, or heels (S9).
- **First FG-SBIR benchmark**: Yu et al. introduced 1,432 sketch–photo pairs with 32K triplet annotations (S9).
- **Limitation**: relies on instance-paired annotations and easily overfits small datasets (S9).

### 2.3 Fine-grained matching (ICCV 2017): spatial-semantic attention

(S10)

Song et al. (*Deep Spatial-Semantic Attention for FG-SBIR*, ICCV 2017, Figs. 2, 4) improved instance-level matching with three architectural and loss innovations (S10):

1. **Spatial attention**: an attention branch applied after intermediate convolutional layers (conv5/pool5) produces a spatial attention mask (multiplied element-wise with feature maps) to focus on discriminative local details (heatmaps on shoes, chairs, and handbags highlight buckles, armrests, handles, and heels) (S10).
2. **Shortcut fusion**: an element-wise sum shortcut merges coarse global context with fine spatial detail before FC6/FC7 concatenation (S10).
3. **HOLEF loss** (Higher-Order Learnable Energy Function): models higher-order feature correlations, making similarity matching more robust to spatial misalignment between a free-hand sketch and a photo (S10).

### 2.4 Efficient retrieval (CVPR 2018): SketchMate stroke-sequence hashing

(S11)

To scale retrieval to millions of sketches while exploiting temporal drawing cues, Xu et al. (*SketchMate: Deep Hashing for Million-Scale Human Sketch Retrieval*, CVPR 2018, Fig. 2) introduced a dual-branch deep hashing framework (S11):

- **Sketch $\neq$ image**: humans draw sketches sequentially over time; stroke order carries structural information that a static raster image discards (S11).
- **Dual-branch architecture**: a **CNN Branch** encodes the raster "Picture" for spatial appearance, while an **RNN Branch** processes the **Stroke Sequence** $s_1 = [x_1, y_1, 1, 0], \dots, s_T = [x_T, y_T, 0, 1]$ (coordinates plus pen-state flags). Their representations merge in a **Quantization-Encoding Layer** to output compact binary hash codes, trained jointly with Cross-Entropy Loss, Sketch Center Loss, and Hashing Quantization Loss (S11).
- **Million-scale evaluation**: trained and evaluated on **QuickDraw-3.8M** using sketch-specific hashing losses (S11).
- **Caveat**: requires vector stroke data, whereas many photo-side or legacy datasets provide only raster images (S11).

> [!question]- Check yourself — foundations
> How did SBIR move from hand-crafted to deep methods? *Classical methods turned photos into edge maps and used bag of visual words with TF-IDF and an inverted file (S8); deep methods train a triplet network so a sketch is closer to its own photo than to others, using hard negatives (S9); attention focuses on fine details (S10); hashing gives compact binary codes for fast search (S11).*

## 3. Zero-shot SBIR (ZS-SBIR)

Real users inevitably draw objects from categories the model never saw during training. Section 03 examines how to transfer cross-modal matching to unseen classes (S12–S16).

### 3.1 The zero-shot setting and generalized ZS-SBIR

(S13)

As contrasted by Shen et al. (*Zero-Shot Sketch-Image Hashing (ZSIH)*, CVPR 2018, Fig. 1) on S13:

- **Conventional SBIR**: training and test queries share the same classes (e.g., train on classes A and B, test on unseen instances from classes A and B) (S13).
- **Zero-Shot SBIR (ZS-SBIR)**: classes are partitioned into disjoint **seen** (training) and **unseen** (test) sets; at test time, both queries and the gallery contain only unseen classes (S13).
- **Generalized ZS-SBIR (GZS-SBIR)**: the test gallery mixes *both* seen and unseen classes. This setting is much harder because models tend to drift toward the familiar seen classes (S13).
- **Key ingredient**: **side information** that bridges seen and unseen categories—such as word vectors, semantic attributes, class hierarchies, or (in newer models) CLIP text embeddings (S13).

### 3.2 Practical ZS-SBIR (CVPR 2019): Doodle to Search

(S14)

Dey et al. (*Doodle to Search: Practical Zero-Shot SBIR*, CVPR 2019, Fig. 3, Table 1) introduced both a multi-objective alignment architecture and a large realistic benchmark (S14):

- **Three losses** (S14): photo branch $\phi(\cdot)$ (CNN + Attention) and sketch branch $\psi(\cdot)$ (CNN + Attention) project images $\mathcal{X}^s$ and sketches $\mathcal{Y}^s$ into a cross-modal embedding optimized with:
  1. **Triplet Loss**: pulls the anchor sketch toward the positive photo and away from the negative photo;
  2. **Domain Loss via GRL ($\lambda_d$)**: a Gradient Reversal Layer followed by a Domain Classifier $f(\cdot)$ (photo vs. sketch) forces modality-invariant features;
  3. **Semantic Loss via GRL ($\lambda_s$)**: a Semantic Reconstruction head $g(\cdot)$ aligns features to external `word2vec` class embeddings (e.g., `"Giraffe"`) (S14).
- **QuickDraw-Extended benchmark** (S14):

| Benchmark property | QuickDraw-Extended |
| --- | --- |
| Sketches | 330K |
| Photos | 204K |
| Classes | 110 |
| Test comparisons | ~166M |

Because QuickDraw-Extended consists of amateur doodles from the *Quick, Draw!* game, its sketches are far more abstract than *Sketchy* or *TU-Berlin* (S14).

### 3.3 Knowledge preservation (ICCV 2019): SAKE

(S15)

Liu et al. (*Semantic-Aware Knowledge Preservation for ZS-SBIR (SAKE)*, ICCV 2019, Fig. 1) identified a subtle failure mode in zero-shot transfer (S15):

- **Catastrophic forgetting**: when a CNN pretrained on ImageNet (which distinguishes fine classes like *Taxi, Truck, Minibus, Limousine, Ambulance*) is fine-tuned on sketch–photo pairs from broad seen classes (e.g., *car*), it erases fine visual distinctions (S15).
- **Why this hurts unseen classes**: those lost fine distinctions (such as *SUV* vs. *race car*) are precisely what the model needs to tell unseen categories apart at test time (S15).
- **SAKE's solution**: keep the original ImageNet model as a frozen **teacher** and train the **student** to continue predicting the teacher's labels on photos, guided by class-semantic relations (S15).
- **Lesson**: zero-shot transfer is partly about **what not to unlearn** (S15).

### 3.4 Transformer matching (CVPR 2023): Zero-Shot Everything (ZSE)

(S16)

Lin et al. (*Zero-Shot Everything SBIR, and in Explainable Style (ZSE)*, CVPR 2023, Figs. 2, 6) moved from global CNN vectors to local Vision Transformer token matching (S16). Its four-stage pipeline works as follows (S16):

1. **(a) Tokenization**: converts sketches and photos into structure-preserving local patch tokens (via Conv+ReLU / Linear layers) plus a learnable Retrieval token (`Ret`) (S16).
2. **(b) Self Attention**: stacked Transformer blocks ($\times N$) retain informative visual tokens and prune uninformative/background tokens (S16).
3. **(c) Cross Attention**: a cross-modal Transformer block ($\times 1$) exchanges context between kept sketch and photo tokens (S16).
4. **(d) Token-Level Relation**: retrieval tokens are supervised with Triplet Loss, while kept local tokens form a Cosine Similarity / Kernel Matrix evaluated by a Relation Network (Relation Score + Matching Loss) (S16).

Two key properties distinguish ZSE (S16):

- **One model, every setting**: supports inter-category, intra-category (fine-grained), and cross-dataset zero-shot retrieval without relying on external word vectors (S16).
- **Explainable**: patch-to-patch correspondences explicitly visualize which sketch stroke patch matched which photo region (S16).

> [!question]- Check yourself — zero-shot SBIR
> What is the difference between ZS-SBIR and generalized ZS-SBIR? *In ZS-SBIR the test gallery holds only unseen classes; in the generalized version it mixes seen and unseen classes, and models tend to favour the seen ones (S13).* What problem does SAKE address? *Catastrophic forgetting: fine-tuning on sketches makes the network forget what it learned on ImageNet, which hurts unseen classes (S15).*

## 4. Robust and data-efficient FG-SBIR

In practice, users draw incomplete sketches, vary widely in drawing style and abstraction, and rarely supply large instance-paired training sets. Section 04 covers on-the-fly retrieval and training with scarce pairs (S17–S19).

### 4.1 On-the-fly retrieval (CVPR 2020): Sketch Less for More

(S18)

Bhunia et al. (*Sketch Less for More: On-the-Fly FG-SBIR*, CVPR 2020, Figs. 1, 3) enable retrieval *while the user is still drawing* (S18):

- **Two-stage training** (S18):
  - **(a) Pre-training on complete sketches**: standard triplet training over backbone $f_\theta$, attention $f_{\text{att}}$, and projection $g_\phi$.
  - **(b) Reinforcement learning (RL) over the full drawing episode**: at each cumulative stroke step $t = 1, 2, \dots, T$, a policy head ($g_\mu \to \mu_t, \Sigma$) adjusts the sketch representation ($a_t = \mu_t + \xi \cdot \Sigma$) against the gallery $\hat{G}$ to maximize a **Reward** based on the **rank of the true photo at every stroke step** (S18).
- **Benefits**: optimizing rank across all partial steps forces early strokes to rank the target high (e.g., finding the target shoe at 55% sketch completion) and teaches the model to ignore noisy late strokes—so the user can stop drawing as soon as the target appears (S18).

### 4.2 Data efficiency (CVPR 2020, 2021): self-supervision and pseudo-sketches

(S19)

Two complementary strategies reduce reliance on costly paired human sketches (S19):

- **Mixed-modal jigsaw pre-training (Pang et al., CVPR 2020, Fig. 2)**: tiles from a photo and its edge map are shuffled into a single mixed-modal jigsaw puzzle; solving the permutation via differentiable **Sinkhorn iterations** teaches cross-modal structural correspondence and replaces ImageNet pre-training for FG-SBIR prior to triplet fine-tuning (S19).
- **More Photos Are All You Need (Bhunia et al., CVPR 2021, Fig. 2)**: a Photo-to-Sketch Generation Model (CNN Encoder + 2D Attention + LSTM Decoder predicting stroke offsets $(\Delta x_t, \Delta y_t)$ + Rasterization) synthesizes pseudo-sketches for **unlabelled photos** to create synthetic sketch–photo pairs. **Discriminator weighting** (certainty score) and **distillation** from a pre-trained FG-SBIR teacher tame noisy pseudo-pairs, and generator and retriever are trained jointly via policy-gradient rewards (S19).

> [!question]- Check yourself — on-the-fly retrieval
> What does "Sketch Less for More" try to achieve? *Retrieve the right photo while the user is still drawing, with as few strokes as possible, training with reinforcement learning on partial sketches (S18).*

## 5. Foundation models in SBIR (2023–2026)

Instead of training dual encoders from scratch, recent SBIR adapts large pre-trained foundation models—CLIP, Stable Diffusion, and DINO—using lightweight prompts, intermediate features, and pseudo-sketches (S20–S23).

### 5.1 CLIP adaptation (CVPR 2023): CLIP for All Things

(S21)

Sain et al. (*CLIP for All Things Zero-Shot SBIR, Fine-Grained or Not*, CVPR 2023, Figs. 1–3) adapt a **frozen CLIP** backbone using prompt learning (S21):

- **Parameter-efficient adaptation**: keep CLIP's ViT image encoder and text encoder (fed `"a photo of a [category (c_i)]"`) frozen; train only shared **visual prompts** ($P \in \mathbb{R}^{k \times d}$) and a few LayerNorm layers (S21).
- **Four training losses** (S21):
  1. **Classification Loss** (dot product with CLIP text embeddings),
  2. **Hard Triplet Loss** (hard in-category triplets for fine-grained extension),
  3. **$f$-Divergence Loss** (equalizes embedding margins across categories),
  4. **Patch Shuffling Loss ($\mathcal{L}_{PS}$)** (applies the same random patch permutation $\gamma_1$ to both sketch $s^{\gamma_1}$ and photo $p^{\gamma_1}$ vs. a mismatched permutation $\gamma_2$ to enforce local structural alignment).
- **Result**: on cross-category FG-ZS-SBIR on *Sketchy*, Acc@1 improves to **28.68** versus **22.6** for the prior best reported in the paper's Fig. 1 (S21).

### 5.2 Generative backbones (CVPR 2024): diffusion features as matchmakers

(S22)

Koley et al. (*Text-to-Image Diffusion Models are Great Sketch-Photo Matchmakers*, CVPR 2024, Figs. 1–2, Tables 1–2) compare four backbone families—supervised VGG (ImageNet-1000), self-supervised ViT, contrastive CLIP (CLIP-V/CLIP-T), and text-to-image generative **Diffusion**—and show that intermediate features of a denoising U-Net $\mathcal{F}_\theta$ naturally bridge sketches and photos (S22):

- **Feature extraction**: an input image or sketch $x$ is encoded by $\mathcal{E}(\cdot)$ to $z_0$, diffused forward to $z_t$ at timestep $t$, and passed through the U-Net $\mathcal{F}_\theta$ (conditioned on $t$ and text prompt $T(p) \in \mathbb{R}^{77 \times d}$) to extract multi-scale intermediate feature maps $f_u^1, f_u^2, f_u^3, f_u^4$ (S22).
- **Empirical evidence**: PCA visualizations of U-Net features ($n=1..4, t=273$) reveal that a duck photo and a duck sketch map to matching color-coded semantic regions across scales (S22).

Reported ZS-SBIR performance from Koley et al. (CVPR 2024, S22):

| Benchmark (ZS-SBIR) | Metric | Reported |
| --- | --- | --- |
| Sketchy $\cdot$ category | mAP@200 / P@200 | 0.746 / 0.747 |
| TU-Berlin $\cdot$ category | mAP@all / P@100 | 0.680 / 0.744 |
| QuickDraw $\cdot$ category | mAP@all / P@200 | 0.231 / 0.397 |
| Sketchy $\cdot$ cross-category FG | Acc@1 / Acc@5 | 31.94 / 65.81 |

### 5.3 Beyond paired data (2023–2026): pair-free and DINO-based SBIR

(S23)

Recent work pushes even further toward removing real paired sketch–photo supervision altogether (S23):

- **Data-Free SBIR (Chaudhuri et al., CVPR 2023, Fig. 1)**: contrasts conventional data-dependent SBIR with a data-free pipeline that distills a cross-modal representation space from *independently trained* and inverted sketch and photo classifiers via class-aligned estimated distributions—requiring **zero paired training data** (S23).
- **S3BIR-DINOv2 (Saavedra et al., *Pattern Recognition Letters*, 2025)**: generates pseudo-sketches from photos and trains a single **DINOv2** encoder with learnable vectors via contrastive learning, achieving **mAP 61.10%** on *Flickr15K* and **44.37%** on *eCommerce* (S23).
- **skDINO (Saavedra et al., *CVIU*, 2026)**: leverages **DINOv3** with self-supervision as a general sketch–photo encoder for both zero-shot category SBIR and zero-shot FG-SBIR (S23).

## 6. Scenes and multimodal queries

Section 06 moves along two axes: from a single isolated object to a multi-object **scene**, and from a sketch alone to **sketch + text** composed queries (S24–S26).

### 6.1 Scene-level FG-SBIR (2020–2022)

(S25)

Matching a scene sketch against scene photos requires modeling **spatial layout**, **inter-object relations**, and **partial inputs** (S25):

- **SceneSketcher / SceneSketcher-v2 (Liu et al., ECCV 2020 / TIP 2022, Fig. 2)**: a Graph Generator converts both query sketches and candidate photos into **object graphs**; a Graph Convolutional Network (**GCN**) Graph Encoder computes node/graph embeddings; and a Triplet Network combines **Graph Similarity** with a **Category-wise IoU Score** for multimodal scene matching (S25).
- **Partially Does It (Chowdhury et al., CVPR 2022, Fig. 2, Table 1)**: replaces global average pooling ($g_u, g_v$) with **region-wise optimal transport** ($\mathcal{L}_{\text{trip}}^R$) plus **adjacency matrix comparison** ($\mathcal{A}^u, \mathcal{A}^v$ weighted by $\omega_{i,j}^{(u,v)}$ in $\mathcal{L}^G$) to explicitly handle empty/missing regions in partial scene sketches (S25).

Even with optimal transport, partial sketches remain challenging—Acc@10 on *SketchyScene* drops sharply as strokes are masked (S25):

| Sketch input | Complete | 30% masked | 50% masked |
| --- | --- | --- | --- |
| Partially Does It (OT) | 75.1 | 49.2 | 29.9 |

### 6.2 Composed queries (ECCV 2022, CVPR 2024): sketch + text

(S26)

As explored in detail in [[Library/information-retrieval/composed-image-retrieval|Lecture 8.1]], sketch and text complement each other cleanly: **sketch specifies shape, pose, and layout; text specifies color, material, and attributes that strokes cannot express** (S26):

- **TASK-former (Sangkloy et al., *A Sketch Is Worth a Thousand Words*, ECCV 2022, Fig. 1)**: a late-fusion dual encoder where the gallery is indexed once. Even a rough/poor sketch paired with text (e.g., *"This flower is red and wavy"* or *"A pink flower"* / *"A sunflower"*) still boosts recall over text alone across 5,000 sketches on COCO (S26).
- **Sketch + text duet (Koley et al., *You'll Never Walk Alone*, CVPR 2024, Fig. 1)**: CLIP-based query composition supporting fine-grained retrieval (e.g., shoe sketch + *"in shiny red"*, armchair sketch + *"in blue velvet"*), scene retrieval (cat sketch + *"is holding a shoe"*, horse sketch + *"with a woman riding"*), and attribute transfer across varying text modifiers or varying sketch shapes (S26).

> [!question]- Check yourself — foundation models and scenes
> Why do frozen CLIP or DINO features help SBIR, and what can they miss? *They bring strong category knowledge, useful for unseen classes, but can miss fine stroke geometry that separates two instances of the same category (S20–S23).* What does scene-level SBIR add? *Several objects and their layout, matched with object graphs or region-wise optimal transport (S25).*

## 7. Evaluation, synthesis, and open problems

Section 07 synthesizes how SBIR systems are benchmarked, how the field evolved across four eras, and which gaps remain open (S27–S31).

### 7.1 Benchmarks and evaluation discipline

(S28, S31)

Every SBIR results table rests on specific datasets and evaluation splits (S28):

| Dataset | Scale | Typical use |
| --- | --- | --- |
| Sketchy / Sketchy-Ext | 75,471 sketches $\cdot$ 12,500 photos $\cdot$ 125 classes | Category, ZS, cross-category FG |
| TU-Berlin / TU-Berlin-Ext | 20,000 sketches $\cdot$ 250 classes | Category, ZS (many classes) |
| QuickDraw-Ext | 330K sketches $\cdot$ 204K photos $\cdot$ 110 classes | Abstract doodles, robustness |
| QMUL-ShoeV2 | 2,000 photos $\cdot$ 6,730 sketches | FG-SBIR, many sketchers per photo |
| QMUL-ChairV2 | 400 photos $\cdot$ 1,275 sketches | FG-SBIR |
| Flickr15K $\cdot$ eCommerce | Large natural / product galleries | Scale, self-supervised SBIR |
| SketchyScene $\cdot$ FS-COCO | Multi-object scene sketches | Scene-level retrieval |

Three reporting rules govern how to read SBIR numbers (S28, S31):

1. **Granularity determines the metric**: category-level SBIR uses **mAP** and **Precision@K (P@K)**, whereas instance-level fine-grained SBIR uses **Accuracy@K (Acc@K)** (S31).
2. **Always state the zero-shot split**: ZS splits differ across papers—for instance, *Sketchy-Ext* has both **104/21** and **100/25** seen/unseen class splits—so numbers can only be compared within the exact same protocol (S28, S31).
3. **Report systems metrics alongside accuracy**: ask about query latency, index memory, and gallery update cost, not accuracy alone (S5, S30–S31).

### 7.2 Synthesis: four eras of SBIR

(S29)

The lecture summarizes a decade of deep SBIR in four overlapping eras (S29):

1. **2016–2018 — Learn a common space**: Siamese/triplet CNNs, spatial attention for fine-grained detail, and binary hashing for speed (*Sketch Me That Shoe*, *DSSA*, *DSH*, *SketchMate*) (S29).
2. **2018–2021 — Transfer & generalise**: word-vector semantics, GRL / cycle alignment, knowledge preservation, and style disentanglement (*ZSIH*, *Doodle to Search*, *SAKE*, *SEM-PCYC*, *PCMSN*, *StyleMeUp*) (S29).
3. **2020–2023 — Structure & data**: local tokens, optimal-transport matching, jigsaw pre-training, pseudo-sketches, test-time training, scene graphs, and partial input (*Sketch Less for More*, *Sketch3T*, *ZSE*, *Partially Does It*) (S29).
4. **2023–2026 — Foundation models**: CLIP visual/text prompts, diffusion U-Net features, DINOv2/v3 + pseudo-sketches, and sketch + text composition (*CLIP for All*, *SpLIP*, *Diffusion Matchmakers*, *S3BIR-DINOv2*, *skDINO*) (S29).

### 7.3 Six open problems and five key takeaways

(S30–S31)

Six open gaps remain unresolved in the SBIR literature (S30):

1. **Semantics vs geometry**: CLIP and DINO excel at semantic categories but can ignore fine stroke structure, proportion, and topology needed to identify an exact instance (S30).
2. **Robustness to people**: an unseen class is not the same as an unseen sketcher, drawing style, or abstraction level; few benchmarks evaluate all shifts simultaneously (S30).
3. **Compositional scenes**: global embeddings return the right objects in the wrong spatial layout; inter-object relations and partial scene queries remain hard (S30).
4. **Weak or no paired data**: pseudo-sketches reduce annotation cost, but a synthetic-to-human stroke gap persists (S30).
5. **Ambiguous queries**: current systems offer little support for uncertainty estimation, relevance feedback, or multi-turn interactive search, and user studies are scarce (S30).
6. **Deployment cost**: papers routinely report accuracy, while latency, memory footprint, and incremental gallery updates—especially for heavy foundation backbones—are rarely measured (S30).

**Five key takeaways to remember** (S31):

1. SBIR is cross-modal ranking: two encoders, one embedding space, nearest-neighbour search (S31).
2. The domain gap (sparse, abstract, personal strokes vs. photos) shapes every method (S31).
3. Granularity matters: category-level uses mAP / P@K, fine-grained uses Acc@K (S31).
4. The field moved from training from scratch to adapting CLIP, diffusion, and DINO priors (S31).
5. Compare numbers only within one protocol, and ask about latency and memory (S31).

## 8. Supplementary — Simulating cross-modal triplet alignment and SBIR metrics

> [!example] Supplementary — Triplet margin alignment across a synthetic domain gap
> The following self-contained Python script (standard library only) models a toy gallery of four precomputed photo vectors across two categories (`shoe`, `chair`) and four sketch queries suffering from an initial cross-modal **domain gap** (offset and scale mismatch). Training a linear sketch adapter $z_s = W s + b$ with the triplet ranking loss $L = \max(0, m + d(z_s, p^+) - d(z_s, p^-))$ using both **hard intra-category negatives** (e.g., buckled boot vs. low sneaker, **S9**) and cross-category negatives closes the gap and raises both fine-grained (`Acc@1`) and category-level (`P@2`, `mAP`) metrics.

```python
def sq_dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def mat_vec(W, x, b):
    return [sum(w * xi for w, xi in zip(row, x)) + bi for row, bi in zip(W, b)]


def rank_gallery(z_s, gallery):
    scored = [(sq_dist(z_s, p["vec"]), p["id"], p["cat"]) for p in gallery]
    scored.sort(key=lambda item: item[0])
    return scored


def eval_metrics(queries, gallery, W, b, k_prec=2):
    acc1 = 0
    prec_k_sum = 0.0
    ap_sum = 0.0
    for q in queries:
        z_s = mat_vec(W, q["vec"], b)
        ranked = rank_gallery(z_s, gallery)
        # Fine-grained metric: exact instance match at rank 1 (Acc@1)
        if ranked[0][1] == q["pos_id"]:
            acc1 += 1
        # Category-level metrics: Precision@K and Average Precision
        rels = [1 if cat == q["cat"] else 0 for _, _, cat in ranked]
        prec_k_sum += sum(rels[:k_prec]) / k_prec
        hits = 0
        ap = 0.0
        for rank, r in enumerate(rels, start=1):
            if r:
                hits += 1
                ap += hits / rank
        ap_sum += ap / sum(rels)
    n = len(queries)
    return acc1 / n, prec_k_sum / n, ap_sum / n


gallery = [
    {"id": "boot_buckled", "cat": "shoe",  "vec": [1.0, 0.2, 0.9]},
    {"id": "sneaker_low",  "cat": "shoe",  "vec": [0.9, 0.1, 0.1]},
    {"id": "armchair",     "cat": "chair", "vec": [0.1, 1.0, 0.8]},
    {"id": "bar_stool",    "cat": "chair", "vec": [0.2, 0.9, 0.1]},
]

queries = [
    {"id": "s_boot",    "cat": "shoe",  "pos_id": "boot_buckled", "vec": [0.2, 0.9, 0.5]},
    {"id": "s_sneaker", "cat": "shoe",  "pos_id": "sneaker_low",  "vec": [0.1, 0.8, 0.0]},
    {"id": "s_arm",     "cat": "chair", "pos_id": "armchair",     "vec": [-0.6, 1.6, 0.4]},
    {"id": "s_stool",   "cat": "chair", "pos_id": "bar_stool",    "vec": [-0.5, 1.5, 0.0]},
]

# Triplets combine hard intra-category negatives and cross-category negatives
triplets = [
    (queries[0], gallery[0], gallery[1]),
    (queries[0], gallery[0], gallery[2]),
    (queries[1], gallery[1], gallery[0]),
    (queries[1], gallery[1], gallery[3]),
    (queries[2], gallery[2], gallery[3]),
    (queries[2], gallery[2], gallery[0]),
    (queries[3], gallery[3], gallery[2]),
    (queries[3], gallery[3], gallery[1]),
]

W = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]
b = [0.0, 0.0, 0.0]
margin = 0.5
lr = 0.05

acc1, pk, map_score = eval_metrics(queries, gallery, W, b)
print(f"Before alignment -> Acc@1: {acc1:.3f}, P@2: {pk:.3f}, mAP: {map_score:.3f}")

for epoch in range(40):
    total_loss = 0.0
    for q, p_pos, p_neg in triplets:
        s = q["vec"]
        z_s = mat_vec(W, s, b)
        d_pos = sq_dist(z_s, p_pos["vec"])
        d_neg = sq_dist(z_s, p_neg["vec"])
        loss = max(0.0, margin + d_pos - d_neg)
        total_loss += loss
        if loss > 0.0:
            grad_z = [2.0 * (pn - pp) for pn, pp in zip(p_neg["vec"], p_pos["vec"])]
            for i in range(3):
                b[i] -= lr * grad_z[i]
                for j in range(3):
                    W[i][j] -= lr * grad_z[i] * s[j]
    if epoch in (0, 39):
        print(f"Epoch {epoch + 1:2d} -> total triplet loss: {total_loss:.4f}")

acc1, pk, map_score = eval_metrics(queries, gallery, W, b)
print(f"After alignment  -> Acc@1: {acc1:.3f}, P@2: {pk:.3f}, mAP: {map_score:.3f}")
# Before alignment -> Acc@1: 0.500, P@2: 0.500, mAP: 0.708
# Epoch  1 -> total triplet loss: 4.0684
# Epoch 40 -> total triplet loss: 0.0000
# After alignment  -> Acc@1: 1.000, P@2: 0.875, mAP: 0.958
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Why sketches** as queries; **SBIR as cross-modal ranking** with offline indexing and online encoding (S2–S5).
> - **The four gaps** (S6).
> - **Classical vs deep SBIR**: edge maps + BoVW; triplet ranking with hard negatives; attention; hashing (S8–S11).
> - **ZS-SBIR vs generalized ZS-SBIR**; the ideas of Doodle to Search, SAKE and ZSE (S12–S16).
> - **Category-level vs fine-grained SBIR** and their metrics (mAP, P@K vs Acc@K) (S4, S31).
> - **Foundation-model paradigms**: prompt learning on CLIP, diffusion features, pair-free / DINO (S20–S23).
> - Easy to confuse: **edge map ≠ human sketch**; results are comparable only on the **same split and protocol** (S8, S28, S31).

## Common misconceptions and important distinctions

- **Edge maps are not human sketches.** Classical SBIR converts photos to edge maps to match sparse lines (S8), but human free-hand strokes omit textures, exaggerate distinctive parts, and vary in abstraction and personal style—which is why hand-crafted edge-map BoVW fails on abstract doodles (S6, S8).
- **ZS-SBIR vs. Generalized ZS-SBIR.** In standard ZS-SBIR, the test gallery contains only unseen classes; in Generalized ZS-SBIR, the gallery mixes both seen and unseen classes, causing models to bias retrieval toward seen categories unless explicitly regularized (S13).
- **Zero-shot accuracy depends critically on the split.** Comparing `mAP` or `Acc@1` across papers without checking the exact seen/unseen split (e.g., Sketchy-Ext 104/21 vs. 100/25) is invalid (S28, S31).
- **Category-level vs. fine-grained evaluation metrics.** Category-level SBIR evaluates ranking quality across all relevant category members via `mAP` and `P@K`, whereas FG-SBIR looks for one exact instance and therefore reports `Acc@K` (S4, S31).
- **Semantic foundation priors vs. fine geometric fidelity.** Freezing or prompting CLIP/DINO brings strong zero-shot category semantics, yet these backbones can still miss subtle stroke geometry, proportion, and part topology required to separate instances within the same category (S30).

## Summary

- **Formulation & IR system**: SBIR maps sketches $s$ and photos $p$ via $f_s, f_p$ into a shared space ranked by distance $d(z_s, z_{p_i})$, requiring offline precomputable gallery indexes ($k$-NN / ANN / hash codes) and fast online query encoding (S4–S5).
- **Four core challenges**: domain gap, abstraction (Sketchy $\to$ TU-Berlin $\to$ QuickDraw), cross-user style variance, and paired-data scarcity shape every SBIR architecture (S6).
- **Classical to deep foundations**: edge-map BoVW + TF-IDF inverted files gave way to triplet ranking with hard negatives (*Sketch Me That Shoe*), spatial-semantic attention + HOLEF loss (*DSSA*), and CNN+RNN binary stroke hashing (*SketchMate*) (S8–S11).
- **Zero-shot & data-efficient transfer**: *Doodle to Search* combines triplet, GRL domain, and semantic reconstruction losses; *SAKE* prevents catastrophic forgetting of ImageNet distinctions; *ZSE* matches local Transformer tokens explainably; *Sketch Less for More* uses RL over stroke steps; jigsaw pre-training and pseudo-sketches reduce dependence on human pairs (S13–S19).
- **Foundation models, scenes, and composition**: visual prompt learning on frozen CLIP, multi-scale diffusion U-Net features, pair-free / DINOv2–v3 models, object-graph / OT scene matching, and sketch+text composition (*TASK-former*, *Sketch + text duet*) define the 2022–2026 frontier, while geometry vs. semantics, user robustness, compositional layout, and deployment cost remain open challenges (S21–S31).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **SBIR** | sketch-based image retrieval: find photos that match a drawing |
| **cross-modal retrieval** | the query and the results are different kinds of data (sketch vs photo) |
| **shared embedding space** | one vector space where sketches and photos can be compared |
| **domain gap** | the difference in appearance between sketches and photos |
| **category-level vs fine-grained SBIR** | find any photo of the class / find the exact instance drawn |
| **hard negative** | a wrong photo that looks very similar to the right one |
| **hashing** | turning vectors into short binary codes for fast search |
| **zero-shot SBIR** | retrieving classes that never appeared in training |
| **catastrophic forgetting** | losing earlier knowledge when a network is fine-tuned on new data |
| **Acc@K** | fraction of queries whose exact target photo is in the top K |

## Review questions

1. Why can neither text queries nor query-by-example replace free-hand sketch queries for fine-grained visual search (S3)?
2. Explain the offline vs. online stages of an SBIR system and why gallery embeddings must be precomputable (S5).
3. List the four gaps between a drawing and a photo, and give the dataset progression along which abstraction increases (S6).
4. Write the triplet ranking loss from Yu et al. (2016) and explain the role of hard negatives in FG-SBIR (S9).
5. What is catastrophic forgetting in ZS-SBIR, and how does SAKE prevent it (S15)?
6. How does *Sketch Less for More* train an on-the-fly retriever to surface the target photo before the user finishes drawing (S18)?
7. Why should you never compare two reported ZS-SBIR numbers on Sketchy-Ext without checking the split, and which metrics belong to category-level vs. fine-grained SBIR (S28, S31)?

> [!question]- Short answers
> 1. Text is weak at expressing exact shape, pose, and layout, while query-by-example requires already having a photo of the target; free-hand sketches are fast, language-free, and naturally specify shape, parts, pose, and layout.
> 2. Offline, $f_p$ encodes the entire photo gallery once into an index of vectors, ANN structures, or hash codes; online, $f_s$ encodes only the incoming sketch query and runs $k$-NN or Hamming search against the precomputed index to keep query latency low.
> 3. Domain gap (sparse strokes vs. dense color/texture), abstraction (exaggerated/missing/misplaced parts, rising from Sketchy $\to$ TU-Berlin $\to$ QuickDraw), style variance across users, and paired-data scarcity.
> 4. $L = \max(0, m + d(s, p^+) - d(s, p^-))$. Hard negatives are other instances from the *same* category (e.g., different shoes differing only in buckles, toes, or heels) that force the network to learn fine-grained discriminative details.
> 5. Fine-tuning an ImageNet-pretrained CNN on broad seen sketch–photo classes erases fine visual distinctions needed for unseen classes (e.g., SUV vs. race car); SAKE preserves them by distilling ImageNet predictions from the original frozen teacher model on photos, guided by class-semantic relations.
> 6. After triplet pre-training on complete sketches, it uses reinforcement learning over full drawing episodes where the reward at every stroke step depends on the rank of the true photo, encouraging high early ranks and ignoring noisy strokes.
> 7. Different papers use different seen/unseen class splits on Sketchy-Ext (e.g., 104/21 vs. 100/25), making cross-split comparisons invalid. Category-level SBIR uses `mAP` and `P@K`, whereas fine-grained instance-level SBIR uses `Acc@K`.

## References

- Lecture slides: `Sketch-Based Image Retrieval (local teaching source)` (slides 1–31), Information Retrieval Introduction to Information Retrieval (private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (additional 2026 topic extending Session S10; private).
- Qian Yu, Feng Liu, Yi-Zhe Song, Tao Xiang, Timothy M. Hospedales, and Chen Change Loy, "Sketch Me That Shoe", *CVPR* 2016 (cited on S3, S9).
- Li Liu, Fumin Shen, Yuming Shen, Xianglong Liu, and Ling Shao, "Deep Sketch Hashing: Fast Free-Hand Sketch-Based Image Retrieval", *CVPR* 2017 (cited on S4).
- Jifei Song, Qian Yu, Yi-Zhe Song, Tao Xiang, and Timothy M. Hospedales, "Deep Spatial-Semantic Attention for Fine-Grained Sketch-Based Image Retrieval", *ICCV* 2017 (cited on S10).
- Peng Xu, Yongye Huang, Tongtong Yuan, Kaiyue Pang, Yi-Zhe Song, Tao Xiang, Timothy M. Hospedales, Zhanyu Ma, and Jun Guo, "SketchMate: Deep Hashing for Million-Scale Human Sketch Retrieval", *CVPR* 2018 (cited on S11).
- Yuming Shen, Li Liu, Fumin Shen, and Ling Shao, "Zero-Shot Sketch-Image Hashing", *CVPR* 2018 (cited on S13).
- Sounak Dey, Pau Riba, Anjan Dutta, Josep Lladós, and Yi-Zhe Song, "Doodle to Search: Practical Zero-Shot Sketch-Based Image Retrieval", *CVPR* 2019 (cited on S6, S14).
- Qing Liu, Lingxi Xie, Huiyu Wang, and Alan L. Yuille, "Semantic-Aware Knowledge Preservation for Zero-Shot Sketch-Based Image Retrieval", *ICCV* 2019 (cited on S15).
- Ayan Kumar Bhunia, Yongxin Yang, Timothy M. Hospedales, Tao Xiang, and Yi-Zhe Song, "Sketch Less for More: On-the-Fly Fine-Grained Sketch-Based Image Retrieval", *CVPR* 2020 (cited on S18).
- Kaiyue Pang, Yongxin Yang, Timothy M. Hospedales, Tao Xiang, and Yi-Zhe Song, "Solving Mixed-Modal Jigsaw Puzzle for Fine-Grained Sketch-Based Image Retrieval", *CVPR* 2020 (cited on S19).
- Ayan Kumar Bhunia, Pinaki Nath Chowdhury, Aneeshan Sain, Yongxin Yang, Tao Xiang, and Yi-Zhe Song, "More Photos Are All You Need: Semi-Supervised Learning for Fine-Grained Sketch Based Image Retrieval", *CVPR* 2021 (cited on S19).
- Aneeshan Sain, Ayan Kumar Bhunia, Yongxin Yang, Tao Xiang, and Yi-Zhe Song, "StyleMeUp: Towards Style-Agnostic Sketch-Based Image Retrieval", *CVPR* 2021 (cited on S6).
- Fang Liu, Changqing Zou, Xiaoming Deng, Ran Zuo, Yu-Kun Lai, Cuixia Ma, Yong-Jin Liu, and Hongan Wang, "SceneSketcher: Fine-Grained Image Retrieval with Scene Sketches", *ECCV* 2020, and *SceneSketcher-v2*, *IEEE TIP* 2022 (cited on S1, S25).
- Pinaki Nath Chowdhury, Ayan Kumar Bhunia, Viswanatha Reddy Gajjala, Aneeshan Sain, Tao Xiang, and Yi-Zhe Song, "Partially Does It: Towards Scene-Level FG-SBIR With Partial Input", *CVPR* 2022 (cited on S25).
- Patsorn Sangkloy, Wittawat Jitkrittum, Diyi Yang, and James Hays, "A Sketch Is Worth a Thousand Words: Image Retrieval with Text and Sketch", *ECCV* 2022 (cited on S26).
- Fengyin Lin, Mingkang Li, Da Li, Timothy M. Hospedales, Yi-Zhe Song, and Yonggang Qi, "Zero-Shot Everything Sketch-Based Image Retrieval, and in Explainable Style", *CVPR* 2023 (cited on S16).
- Aneeshan Sain, Ayan Kumar Bhunia, Pinaki Nath Chowdhury, Subhadeep Koley, Tao Xiang, and Yi-Zhe Song, "CLIP for All Things Zero-Shot Sketch-Based Image Retrieval, Fine-Grained or Not", *CVPR* 2023 (cited on S21).
- Abhra Chaudhuri, Massimiliano Mancini, Zeynep Akata, and Anjan Dutta, "Data-Free Sketch-Based Image Retrieval", *CVPR* 2023 (cited on S23).
- Subhadeep Koley, Ayan Kumar Bhunia, Aneeshan Sain, Pinaki Nath Chowdhury, Tao Xiang, and Yi-Zhe Song, "Text-to-Image Diffusion Models are Great Sketch-Photo Matchmakers", *CVPR* 2024 (cited on S22).
- Subhadeep Koley, Ayan Kumar Bhunia, Deeptanshu Sekhri, Aneeshan Sain, Pinaki Nath Chowdhury, Tao Xiang, and Yi-Zhe Song, "You'll Never Walk Alone: Sketch and Text Duet for Fine-Grained Image Retrieval", *CVPR* 2024 (cited on S26).
- Jose M. Saavedra et al., *S3BIR-DINOv2*, *Pattern Recognition Letters* 2025, and *skDINO*, *CVIU* 2026 (cited on S23).

Previous: [[Library/information-retrieval/composed-image-retrieval|Lecture 8.1]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
