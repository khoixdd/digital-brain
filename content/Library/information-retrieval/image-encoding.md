---
title: Lecture 6 — Image Encoding
note_id: information-retrieval-image-encoding
lang: en
type: article
order: 60
sources:
  - Image Encoding (local teaching source) (slides 1–29)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - ir
  - image-encoding
  - deep-learning
  - contrastive-learning
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Image Encoding (local teaching source)` (slides 1–29; adapted from Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022, **S2**). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** contain explanations, worked calculations, and code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisites.** [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] (Bag of Visual Words and Spatial Pyramid Matching) and [[Library/information-retrieval/landmark-retrieval|Lecture 5.2]] (classical landmark retrieval).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

To search images quickly, each image must become **one vector** such that similar images get nearby vectors. Lecture 3.2 built that vector by hand (a bag of visual words). This lecture is about vectors that are **learned** by neural networks: a CNN trained for classification, an autoencoder, and especially **Siamese networks** trained with **contrastive** or **triplet** losses that pull matching images together and push different ones apart. It also introduces **CLIP**, which puts images and text in the same vector space (so a sentence can retrieve a picture), **FAISS** for searching millions of vectors, and self-supervised methods (SimCLR, Barlow Twins, BYOL, DINO) that learn without labels. The later lectures on composed and sketch-based retrieval build on these encoders.

In the syllabus teaching plan (§5), Session S11 ("Image encoding", mapped by deck title to `Image Encoding (local teaching source)`) marks the transition from handcrafted local descriptors and Bag of Visual Words ([[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]]) to **deep image encoding** and **metric/contrastive representation learning** for content-based retrieval.

The lecture surveys the feature-encoding landscape, contrasts classification-based CNNs and autoencoders with dual-encoder retrieval pipelines and FAISS indexing, examines cross-modal and domain-bridging encoders (CLIP, 3D multi-view retrieval, sketch-based retrieval, manipulated-image copy detection with AugLy), and then dives into supervised Siamese metric losses and modern self-supervised representation learning (SimCLR, Barlow Twins, VICReg, BYOL, DINO, SimSiam, and object-level embeddings).

**Learning objectives.** After this lecture you should be able to:

- distinguish non-deep-learning image encoding (BoVW, Spatial Pyramid) from deep-learning encoding (CNN, Autoencoder, Siamese network);
- explain the dual-encoder training and retrieval pipeline for content-based retrieval, why distance metrics must match between training and retrieval, and why features are normalized before FAISS indexing;
- describe how CLIP performs contrastive language–image pre-training and zero-shot classification, and how it extends to image, 3D-object, and sketch-based retrieval;
- formulate supervised Siamese contrastive loss and triplet loss, and compare them with self-supervised contrastive, redundancy-reduction (Barlow Twins, VICReg), and self-distillation (BYOL, DINO, SimSiam) methods;
- explain how object-level embeddings (`OE-NET`) support spliced image retrieval via minimum pairwise $L_2^2$ object distance.

**Roadmap.**

1. Kinds of image encoding: hand-made vs deep (CNN, autoencoder) (§1).
2. The content-based retrieval architecture: query and reference encoders, FAISS (§2).
3. Cross-modal encoders: CLIP, 3D objects, sketches, copy detection (§3).
4. Siamese networks: contrastive loss and triplet loss (§4).
5. Self-supervised learning: SimCLR, Barlow Twins, VICReg, BYOL, DINO, SimSiam; object-level retrieval (§5).
6. Worked code for spatial pyramids and the losses (§6, supplementary).

**Before you start:** [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] (hand-made image vectors) and [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] (cosine similarity). A neural network can be treated as a function with adjustable weights that is trained to make a loss small.

## 1. Taxonomy of feature encoding and early deep encoders

### 1.1 Non-deep vs. deep learning feature encoding

(S3)

Slide 3 defines **feature encoding** simply as **feature extraction** and organizes methods into two families:

- **Non-deep-learning image feature encoding** (S3):
  - **Bag of visual words** (BoVW)
  - **Spatial pyramid representation** (Lazebnik et al., 2006) — see [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] for how multi-scale grid histograms preserve coarse spatial layout.
- **Deep-learning encoding** (S3):
  - **Convolutional neural network** (CNN)
  - **Autoencoder**
  - **Siamese network**

### 1.2 Classification-based feature encoding (CNN)

(S4)

Slide 4 illustrates a standard **Convolutional Neural Network (CNN)** trained for image classification (shown with an input zebra image):

1. **Feature Extraction** (S4): the input image passes through alternating **Convolution + ReLU** layers (using learned spatial kernels) and **Pooling** layers, producing progressively smaller, deeper **Feature Maps**, followed by a **Flatten Layer**.
2. **Classification** (S4): one or more **Fully-Connected (FC) Layers** combine the flattened features.
3. **Probabilistic Distribution** (S4): a **SoftMax Activation Function** converts logits into class probabilities (illustrated as Horse: $0.2$, Zebra: $0.7$, Dog: $0.1$).

> [!note] Supplementary — using a classifier CNN as an image encoder
> When a CNN is trained for classification, the SoftMax head is specific to the training label set, but the preceding **Feature Extraction** maps or penultimate **Fully-Connected** activations encode reusable visual semantics. Stripping off the SoftMax layer turns the network into a fixed-length feature encoder for retrieval—though features optimized solely for closed-set class separation may not preserve fine-grained instance similarity as well as metric-learning encoders.

### 1.3 Autoencoder

(S5)

Slide 5 depicts an **Autoencoder** reconstructing an input image (a wooden chair):

- **Encoder** (S5): a sequence of layers that progressively compress the input image down to a low-dimensional **bottleneck layer**.
- **Decoder** (S5): a symmetric sequence of layers that expands the bottleneck representation back into a reconstructed image matching the input.

> [!note] Supplementary — strengths and limits of autoencoders for retrieval
> An autoencoder learns its bottleneck encoding without class labels by minimizing pixel-level reconstruction error (e.g., MSE between input and output). While this captures compact global structure, pixel reconstruction forces the bottleneck to retain nuisance details (background color, exact lighting, pose) rather than invariance to viewpoint or edits—motivating the metric and contrastive encoders introduced next.

> [!question]- Check yourself — encoders
> What is the difference between a classification CNN used as an encoder and an autoencoder? *The CNN is trained with labels to predict classes and its inner layer is reused as the feature; the autoencoder is trained without labels to reconstruct its input, and its bottleneck is the feature (S4–S5).*

## 2. Content-based retrieval architecture and similarity search

### 2.1 Dual-encoder training and retrieval

(S6–S8)

Slides 6–8 generalize retrieval to arbitrary query and database modalities using a **Query Encoder** and a **Reference Encoder**:

- **Inputs** (S6):
  - **Query** can be **Text**, **Image**, or **Sketch**.
  - **Reference** (database item) can be **Text**, **Image**, or **3D model**.
- **Training** (S6): the Query Encoder produces embedding $f_Q$ and the Reference Encoder produces embedding $f_R$; training **minimizes $D(f_Q, f_R)$** for matching query–reference pairs.
- **Retrieval** (S7–S8): offline or in batch, encode $K$ queries $f_Q^1, \dots, f_Q^K$ and $N$ database references $f_R^1, \dots, f_R^N$; search finds the closest reference via (S8):

$$
\arg\min_{j \in \{1, \dots, N\}} D(f_Q^i, f_R^j)
$$

- **Metric consistency requirement** (S7): *"Make sure that distance metric between training and retrieval is consistent: $L_1$, $L_2$, cosine similarity."*

```mermaid
flowchart LR
    Q["Query (Text / Image / Sketch)"] --> QE["Query Encoder"]
    QE --> FQ["Query Embedding f_Q"]
    R["Reference (Text / Image / 3D Model)"] --> RE["Reference Encoder"]
    RE --> FR["Reference Embedding f_R"]
    FQ --> OBJ["Train: Minimize D(f_Q, f_R) | Search: argmin D(f_Q^i, f_R^j)"]
    FR --> OBJ
```

### 2.2 Scalable similarity search with FAISS

(S9)

When searching large collections, **Facebook AI Similarity Search (FAISS)** (Johnson et al., 2019, **S9**) provides fast vector retrieval:

- **Capabilities** (S9):
  - return multiple similar results ($k$-nearest neighbors);
  - freely optimize the trade-off between **precision/accuracy and speed**;
  - support **batch processing**.
- **Indexing pipeline** (S9): media descriptions $y_1, y_2, \dots, y_n \in \mathbb{R}^d$ from the collection are indexed in RAM; given a query vector $x \in \mathbb{R}^d$, FAISS returns:

$$
k\text{-}\arg\min_{i = 1, \dots, n} \|x - y_i\|_2^2
$$

- **Important remark** (S9): *"Normalize features before searching."*

> [!note] Supplementary — why $L_2$-normalizing features aligns cosine similarity and Euclidean search
> For any two $L_2$-normalized vectors $x, y \in \mathbb{R}^d$ with $\|x\|_2 = \|y\|_2 = 1$, squared Euclidean distance and dot-product (cosine) similarity are strictly monotonic transforms of each other:
> $$
> \|x - y\|_2^2 = \|x\|_2^2 + \|y\|_2^2 - 2\,x^\top y = 2\,(1 - x^\top y)
> $$
> Thus minimizing $\|x - y\|_2^2$ in FAISS is equivalent to maximizing cosine similarity $x^\top y$. Without normalization, differences in vector magnitude can dominate both Euclidean distance and inner-product ranking.

### 2.3 Data-driven vs. task-driven encoder training

(S10)

Slide 10 poses the central design question for Content-Based Image Retrieval — *"How to train encoder?"* — and lists two paradigms:

- **Data-driven** training (S10): learn general-purpose aligned representations directly from large collections of paired or augmented data (for example, large-scale image–text pairs or self-supervised image views).
- **Task-driven** training (S10): optimize the Query Encoder ($f_Q$) and Reference Encoder ($f_R$) specifically for a target retrieval task (such as sketch-to-photo matching or manipulated copy detection) by minimizing $D(f_Q, f_R)$.

> [!question]- Check yourself — retrieval architecture
> - Why must the distance used in search match the one used in training? *The encoder learned to make that particular distance meaningful; another metric can rank results wrongly (S7).*
> - Why normalize vectors before putting them in FAISS? *With unit-length vectors, the inner product equals the cosine similarity, so the index ranks by the trained similarity (S9).*

## 3. Cross-modal and specialized retrieval encoders

### 3.1 Contrastive Language-Image Pre-Training (CLIP)

(S11–S12)

Slide 11 introduces **CLIP** (OpenAI) and **OpenCLIP** (its open-source implementation) through the three-stage diagram from Radford et al. (2021):

1. **(1) Contrastive pre-training** (S11): given a batch of $N$ `(image, text)` pairs (e.g., a photo paired with `"Pepper the aussie pup"`), a **Text Encoder** produces text embeddings $T_1, T_2, \dots, T_N$ and an **Image Encoder** produces image embeddings $I_1, I_2, \dots, I_N$. Forming the $N \times N$ matrix of pairwise dot products $I_i \cdot T_j$, training maximizes the similarity of the $N$ true pairs along the diagonal ($I_i \cdot T_i$) while minimizing the $N^2 - N$ off-diagonal pairs.
2. **(2) Create dataset classifier from label text** (S11): each target class name (`plane`, `car`, `dog`, ..., `bird`) is inserted into a prompt template `"A photo of a {object}."` and passed through the Text Encoder to produce class prototypes $T_1, T_2, \dots, T_N$.
3. **(3) Use for zero-shot prediction** (S11): a test image is encoded to $I_1$ and scored against all text prototypes $I_1 \cdot T_1, \dots, I_1 \cdot T_N$; the highest-scoring prompt (e.g., `"A photo of a dog."`) gives the predicted label without task-specific training.

> [!note] Supplementary — symmetric InfoNCE objective in CLIP
> In stage (1), CLIP treats the $N \times N$ scaled cosine-similarity matrix $S_{ij} = \tau^{-1} (I_i \cdot T_j)$ (with unit-normalized $I_i, T_j$) as logits for two $N$-way cross-entropy problems: predicting the matching text for each image (row-wise) and predicting the matching image for each text (column-wise), averaging the two cross-entropy losses.

Slide 12 applies **pre-trained CLIP features** directly to text-to-image retrieval:

- A text query passes through the **CLIP Text Encoder** to yield $f_Q$ (S12).
- Database reference images pass through the **CLIP Image Encoder** to yield $f_R^1, \dots, f_R^N$ (S12).
- Both are fed into **FAISS** $\bigl(f_Q;\; (f_R^1, \dots, f_R^N)\bigr)$ for similarity search (S12).

Slide 12 then asks: *"What if not image?"* — motivating extensions to 3D objects and sketches.

### 3.2 3D object retrieval using CLIP features

(S13–S14)

When the database references are **3D models** rather than 2D photos:

- **Zero-shot retrieval** (S13): **convert the 3D object to images** via multi-view 2D rendering (illustrated on the slide as a **2D View Representation**: a **View Set** or spherical **View Rings** around the 3D object), encode the rendered views with the **CLIP Image Encoder** to get $f_R^1, \dots, f_R^N$, and search against the text query $f_Q$ in **FAISS**.
- **Does it work? — Adapting via training** (S13–S14): zero-shot rendered views may have a domain gap relative to natural photos, so Slide 14 adds a trainable **Visual Encoder** (with the CLIP Image Encoder marked **Optional**) on the reference branch and trains it to minimize $D(f_Q, f_R^i)$ against the CLIP Text Encoder output $f_Q$.

### 3.3 Sketch-based image retrieval (SBIR)

(S15–S16)

In **Sketch-based Image Retrieval (SBIR)**, the query is a **free-hand sketch** and the database contains natural photos (S15–S16). Because sketches are sparse black-and-white strokes, there is a large domain gap between sketches and images. Slides 15–16 show three training architectures:

1. **Sketch-to-Image translation** (S15, top): transform the query sketch with a **Sketch-to-Image** module before passing both branches into a shared **Image Encoder**, minimizing $D(f_Q, f_R)$.
2. **Image-to-Sketch translation** (S15, bottom): transform each reference photo with an **Image-to-Sketch** module before passing both branches into a shared **Sketch Encoder**, minimizing $D(f_Q, f_R)$.
3. **Dual-encoder / classification-based alignment** (S16): feed the sketch to a dedicated **Sketch Encoder** ($f_Q$) and the photo to an **Image Encoder** ($f_R$) directly and minimize $D(f_Q, f_R)$. As noted at the bottom of S16 (`=> Classification-based image retrieval`), free-hand sketch datasets (illustrated by a 4×4 grid of object sketches such as crab, cactus, ice cream, airplane, ambulance, mug, house, flower, pig) often share semantic class labels with photos, allowing classification-guided alignment.

### 3.4 Image/video similarity search and AugLy (FAIR)

(S17–S19)

Slides 17–19 cover **Image/Video Similarity Search (FAIR)** for provenance and copy detection: given a **manipulated image** (query), find the **real (original) image** in a large-scale database (S17).

- **Data creation** (S17): training pairs are constructed by applying realistic edits to original photos—illustrated with a car edited via a free online tool (background replacement) or paid editor (red text overlay `"Deudeuche Forever"`), a koala overlaid with a cartoon face, and five manipulation categories: `ROTATE`, `HORIZONTAL FLIP + IG FILTER`, `DEEPFAKE + TEXT + AI FILTER`, `BLUR + TEXT AND BACKGROUND OVERLAY`, and `GRAYSCALE + DEGRADE QUALITY + TEXT AND IMAGE OVERLAY`.
- **Training** (S18): an input image produces multiple augmented **Views** (e.g., grayscale vs. cropped/brightened), which are passed through twin **Encoders** trained to **Match** embeddings of the same source image.
- **AugLy** (`https://github.com/facebookresearch/AugLy/`, **S19**): FAIR's open-source augmentation library designed to simulate real-world social-media manipulations, including `SCREENSHOTS`, `OVERLAY TEXT`, `SATURATION`, `CROP`, `ROTATE`, `BRIGHTNESS`, and `BLUR`.

> [!question]- Check yourself — CLIP
> How is CLIP trained, and how does it classify without task-specific training? *An image encoder and a text encoder are trained so that matching image–caption pairs in a batch get high similarity and the other pairs low similarity. For zero-shot classification, each class name is written as a sentence ("a photo of a dog"), and the class whose text vector is closest to the image vector wins (S11–S12).*

## 4. Siamese networks and supervised metric learning

### 4.1 Pairwise architecture and contrastive loss

(S20)

Slide 20 introduces **Siamese Networks (Supervised Learning)**, where two inputs $x_1, x_2$ are processed by the same weight-sharing encoder $f$ (e.g., a shared CNN) to produce embeddings $h_1, h_2$.

- **Deprecated binary cross-entropy approach** (S20, crossed out): combining $h_1, h_2$ into a joint vector $z$ followed by dense layers and a Sigmoid (`sim(x_1, x_2)`) with **~~Binary cross-entropy loss~~** is crossed out on the slide in favor of direct distance-based metric losses in embedding space.
- **Contrastive loss** (S20): given pairwise Euclidean distance $D_w = \|f(x_1) - f(x_2)\|_2$, label $Y = 0$ for a similar (anchor–positive) pair and $Y = 1$ for a dissimilar (anchor–negative) pair, and margin $m > 0$:

$$
L_{\text{contrastive}} = (1 - Y)\frac{1}{2}(D_w)^2 + (Y)\frac{1}{2}\max(0, m - D_w)^2
$$

- When $Y = 0$ (positive pair), the loss $\frac{1}{2}D_w^2$ pulls the anchor and positive embeddings together (S20).
- When $Y = 1$ (negative pair), the loss $\frac{1}{2}\max(0, m - D_w)^2$ pushes the anchor and negative apart until their distance reaches at least the margin $m$; negatives already farther than $m$ incur zero loss (S20).

### 4.2 Triplet loss

(S20)

Instead of judging pairs in isolation against an absolute margin $m$, **Triplet loss** (S20) compares an **anchor** ($A$), a **positive** ($P$, same class/identity), and a **negative** ($N$, different class/identity) simultaneously:

$$
L(A, P, N) = \max\left(\|f(A) - f(P)\|^2 - \|f(A) - f(N)\|^2 + \alpha,\; 0\right)
$$

where $\alpha > 0$ is the margin enforcing that the anchor–positive squared distance is smaller than the anchor–negative squared distance by at least $\alpha$ (S20).

> [!example] Supplementary — worked contrastive and triplet loss calculation
> Let $L_2$-normalized embeddings be $f(A) = (0.6, 0.8, 0.0)$, $f(P) = (0.562, 0.824, 0.040)$, and $f(N) = (-0.267, 0.535, 0.802)$.
> 1. **Pairwise distances.** $\|f(A) - f(P)\|_2^2 \approx 0.0036$ ($D_{AP} \approx 0.060$), and $\|f(A) - f(N)\|_2^2 \approx 1.4681$ ($D_{AN} \approx 1.212$).
> 2. **Contrastive loss (S20).** For the positive pair ($Y=0$), $L = \frac{1}{2}(0.0036) = 0.0018$. For the negative pair ($Y=1$) with $m = 1.5$, $\max(0, 1.5 - 1.212) = 0.288$, so $L = \frac{1}{2}(0.288)^2 \approx 0.0415$. (If $m = 1.0$, $1.0 - 1.212 < 0$, so the negative pair is already beyond the margin and $L = 0$.)
> 3. **Triplet loss (S20).** With $\alpha = 0.3$: $\max(0.0036 - 1.4681 + 0.3, 0) = 0$ (satisfied). With a strict margin $\alpha = 1.5$: $\max(0.0036 - 1.4681 + 1.5, 0) = 0.0355 > 0$, generating gradients to pull $P$ closer to $A$ and push $N$ farther from $A$.

> [!question]- Check yourself — the losses
> - Contrastive loss on S20 with $Y = 1$ (a **dissimilar** pair), margin $m = 1$ and distance $D_w = 0.4$: $\frac{1}{2}\max(0, 1 - 0.4)^2 = 0.18$. With $D_w = 1.2$ the loss is 0: the pair is already far enough apart.
> - Triplet loss $\max(\|f(A)-f(P)\|^2 - \|f(A)-f(N)\|^2 + \alpha, 0)$ with squared distances 0.5 and 0.6 and $\alpha = 0.3$: $\max(0.5 - 0.6 + 0.3, 0) = 0.2$. The negative is not yet far enough beyond the positive (S20).

## 5. Self-supervised Siamese and contrastive learning

### 5.1 Self-supervised Siamese learning and SimCLR

(S21–S22)

Slide 21 transitions to **Siamese Networks (Self-Supervised Learning)**: without manual labels, a single input image $x$ is transformed into two views $v$ and $v'$ (e.g., via cropping and color jitter, **S18, S21**), passed through a shared encoder $f_\theta$ to obtain $y$ and $y'$, and trained with a **Contrastive loss** whose gradients update both branches symmetrically.

Slide 22 presents **SimCLR [ICML 2020]** (*A Simple Framework for Contrastive Learning of Visual Representations*, Chen et al.) via Algorithm 1:

1. Sample a minibatch $\{x_k\}_{k=1}^N$ of $N$ images, temperature $\tau$, encoder $f(\cdot)$, projection head $g(\cdot)$, and augmentation distribution $\mathcal{T}$ (S22).
2. For each $k \in \{1, \dots, N\}$, draw two random augmentations $t, t' \sim \mathcal{T}$ to form $2N$ views (S22):
   - $\tilde{x}_{2k-1} = t(x_k)$, representation $h_{2k-1} = f(\tilde{x}_{2k-1})$, projection $z_{2k-1} = g(h_{2k-1})$;
   - $\tilde{x}_{2k} = t'(x_k)$, representation $h_{2k} = f(\tilde{x}_{2k})$, projection $z_{2k} = g(h_{2k})$.
3. Compute all pairwise cosine similarities and the NT-Xent contrastive loss across the $2N$ views (S22):

$$
s_{i,j} = \frac{z_i^\top z_j}{\|z_i\|\,\|z_j\|}, \qquad \ell(i, j) = -\log \frac{\exp(s_{i,j}/\tau)}{\sum_{k=1}^{2N} \mathbb{1}_{[k \ne i]} \exp(s_{i,k}/\tau)}, \qquad \mathcal{L} = \frac{1}{2N} \sum_{k=1}^{N} \bigl[\ell(2k-1, 2k) + \ell(2k, 2k-1)\bigr]
$$

4. Update $f$ and $g$ to minimize $\mathcal{L}$, then **return encoder $f(\cdot)$ and throw away the projection head $g(\cdot)$** (S22).

> [!note] Supplementary — why SimCLR throws away $g(\cdot)$
> Invariance to color jitter or heavy cropping is enforced directly on $z = g(h)$, which can discard information (such as color or exact orientation) that downstream tasks still need. Because $g(\cdot)$ absorbs some of that lossy invariance, the earlier representation $h = f(\tilde{x})$ retains richer general-purpose visual features for transfer and retrieval.

### 5.2 Redundancy reduction: Barlow Twins and VICReg

(S23–S24)

Both **Barlow Twins** and **VICReg** eliminate the need for explicit negative pairs (and huge batch sizes) by regularizing the feature dimensions directly across a batch.

**Barlow Twins [ICML 2021]** (*Self-Supervised Learning via Redundancy Reduction*, **S23**):

- Generates two distorted views $Y^A, Y^B$ from batch $X$ via $T \sim \mathcal{T}$ and passes them through a shared encoder + projector $f_\theta$ to obtain $N \times D$ embeddings $Z^A, Z^B$ (S23).
- Normalizes each branch along the batch dimension (`z_norm = (z - z.mean(0)) / z.std(0)`) to form $\tilde{Z}_A, \tilde{Z}_B$, computes the $D \times D$ empirical **cross-correlation matrix** $\mathcal{C}$, and drives $\mathcal{C}$ toward the identity matrix $\mathcal{I}$ (S23):

$$
\mathcal{C} = \frac{1}{N} \tilde{Z}_A^\top \tilde{Z}_B, \qquad \mathcal{L}_{\mathcal{BT}} = \sum_{i} (1 - \mathcal{C}_{ii})^2 + \lambda \sum_{i} \sum_{j \ne i} \mathcal{C}_{ij}^2
$$

- **Effect** (S23): diagonal terms ($\mathcal{C}_{ii} \to 1$) make embeddings invariant to distortions; off-diagonal terms ($\mathcal{C}_{ij} \to 0$) reduce redundancy between embedding dimensions, naturally preventing trivial constant (collapsed) embeddings and remaining robust to batch size.

**VICReg [ICLR 2022]** (*Variance-Invariance-Covariance Regularization*, **S24**):

- Passes two views $X, X'$ through encoders $f_\theta, f'_{\theta'}$ (which do not even require shared weights or identical architectures, though experiments use Siamese ResNet-50 backbones of dimension 2048) and 3-layer MLP expanders $h_\phi, h'_{\phi'}$ (dimension 8192) to produce embeddings $Z, Z'$ (S24).
- Combines three explicit regularization terms weighted by $\lambda, \mu, \nu$ (S24):

$$
\mathcal{L}_{\text{VICReg}} = \lambda\, s(Z, Z') + \mu\,\bigl[v(Z) + v(Z')\bigr] + \nu\,\bigl[c(Z) + c(Z')\bigr]
$$

  1. **Invariance** $s(Z, Z')$: MSE between embeddings of the two views (`mse_loss(z_a, z_b)`) (S24).
  2. **Variance** $v(Z)$: hinge loss pushing the per-dimension batch standard deviation $\sqrt{\operatorname{Var}(Z_j) + 10^{-4}}$ above $1$ (`mean(relu(1 - std_z))`) to prevent collapse (S24).
  3. **Covariance** $c(Z)$: sum of squared off-diagonal entries of the $D \times D$ covariance matrix divided by $D$, decorrelating embedding dimensions (S24).

### 5.3 Self-distillation without negatives: BYOL, DINO, and SimSiam

(S25–S27)

Slides 25–27 show how asymmetric architectures and **stop-gradient (`sg`)** prevent representation collapse without negative pairs or batch-wide covariance terms:

```mermaid
flowchart LR
    X["Input Image x"] --> V1["View 1 (t ~ T)"]
    X --> V2["View 2 (t' ~ T)"]
    V1 --> E1["Online / Shared Encoder"]
    V2 --> E2["Shared / Target Encoder"]
    E1 --> L["Contrastive / Redundancy-Reduction / Asymmetric Loss"]
    E2 --> SG["Optional Stop-Gradient / EMA"]
    SG --> L
```

**BYOL [NeurIPS 2020]** (*Bootstrap Your Own Latent*, **S25**):

- **Online network** (weights $\theta$): processes view $v$ through encoder $f_\theta$, projector $g_\theta$, and predictor $q_\theta$ to output $q_\theta(z_\theta)$ (S25).
- **Target network** (weights $\xi$): processes view $v'$ through $f_\xi$ and $g_\xi$ to output $z'_\xi$, wrapped in **stop-gradient** $\operatorname{sg}(z'_\xi)$; training minimizes similarity loss between $q_\theta(z_\theta)$ and $\operatorname{sg}(z'_\xi)$, and at the end only $f_\theta$ (outputting $y_\theta$) is kept (S25).
- **Target update (Polyak / EMA averaging)** (S25): motivated by Polyak averaging $\theta_t = \frac{1}{t}\sum_i \theta_i$, $\xi$ tracks $\theta$ via an exponential moving average with cosine momentum schedule $\tau_i$:

$$
\xi_i \leftarrow \tau_i \xi_{i-1} + (1 - \tau_i)\theta_i, \qquad \tau_i \leftarrow 1 - \frac{(1 - \tau_0)\left(\cos\frac{i\pi}{n} + 1\right)}{2}
$$

  with $\tau_0(n=200) = 0.97$ and $\tau_0(n=1000) = 0.996$ (S25). As shown in the STL10 linear-evaluation plot on S25, removing Batch Normalization from the MLP (`BYOL w/o MLP Batch Norm`) stalls near the random baseline (~28%), whereas full BYOL climbs steadily past 55% over 10 epochs.

**DINO [ICCV 2021]** (*Emerging Properties in Self-Supervised Vision Transformers*, **S26**):

- **Student–Teacher self-distillation** (S26): student $g_{\theta_s}$ and teacher $g_{\theta_t}$ receive augmented views $x_1, x_2$ and output $K$-dimensional distributions after softmax.
- **Centering + sharpening** (S26): the teacher logits are centered by subtracting a running center $C$ and sharpened with low temperature $\tau_{pt}$ under stop-gradient (`t.detach()`), while student logits use temperature $\tau_{ps}$:

$$
H(t, s) = -\sum p_2 \log p_1, \qquad \mathcal{L}_{\text{DINO}} = \frac{1}{2}H(t_1, s_2) + \frac{1}{2}H(t_2, s_1)
$$

- **Updates** (S26): student $\theta_s$ is updated by SGD; teacher $\theta_t$ is an EMA of $\theta_s$ (`gt.params = l * gt.params + (1 - l) * gs.params`); and center $C$ is an EMA of mean teacher outputs (`C = m * C + (1 - m) * cat([t1, t2]).mean(dim=0)`).
- **Multi-crop training** (S26): *"input to teacher network is complete image while student network takes in complete image as well as random crops of whole image."*

**SimSiam [CVPR 2021]** (*Exploring Simple Siamese Representation Learning*, Chen et al., **S27**):

- Uses **no negative pairs, no large batches, and no momentum encoder** (S27).
- Both views $x_1, x_2$ pass through the **same encoder $f$** (backbone + projection MLP) to give $z_1, z_2$; a **prediction MLP $h$** maps $p_1 = h(z_1), p_2 = h(z_2)$, and the symmetrized negative cosine similarity is minimized with **stop-gradient** on the target $z$ (S27):

$$
\mathcal{L} = \frac{1}{2}\mathcal{D}\bigl(p_1, \operatorname{stopgrad}(z_2)\bigr) + \frac{1}{2}\mathcal{D}\bigl(p_2, \operatorname{stopgrad}(z_1)\bigr), \qquad \mathcal{D}(p, z) = -\frac{p}{\|p\|_2} \cdot \frac{z}{\|z\|_2}
$$

### 5.4 Applying contrastive learning and object-level retrieval

(S28–S29)

Slide 28 summarizes **how to use contrastive learning** in practice:

1. **Pre-training** (S28): train encoder $E$ on unlabeled images using a pretext contrastive task (drawing transformed views $\hat{X}_i, \tilde{X}_i$ generated by $\hat{t}, \tilde{t} \sim T$ such as crop and color jitter together as $\hat{z}_i, \tilde{z}_i$, while pushing dissimilar negatives $\bar{X}_i$ apart as $\bar{z}_i$ in representation space).
2. **Fine-tuning with limited annotations** (S28): attach a downstream head/decoder $D$ to the pre-trained encoder $E$ and fine-tune on the target task using relatively few labeled examples.

Slide 29 closes with **Object-Level Features for Retrieval** (B.C. Chen et al., *"Efficient Object Embedding for Spliced Image Retrieval"*, CVPR 2021):

- **Goal** (S29): retrieve the authentic source image from which an object was copied and spliced into a manipulated query image, and localize the spliced region.
- **OE-NET architecture** (S29): input image $I$ branches into an object proposal/box detector $M_o$ producing bounding boxes $B$ and a backbone $M_f$ producing feature map $C$; **ROIAlign** extracts one **Object Embedding** per bounding box.
- **Offline / Online pipeline** (S29): offline, authentic database images are indexed via `OE-NET` into an **OE Index**; online, query object embeddings search the index (**Object NN Search**) to retrieve the matching source image and feed **Image Splicing Localization**.
- **Image-pair distance** (S29, Eq. 7): given query object embeddings $I_q = \{x_1^q, x_2^q, \dots, x_n^q\}$ and database object embeddings $I_d = \{x_1^d, x_2^d, \dots, x_m^d\}$, the image-pair distance is the minimum pairwise squared $L_2$ distance:

$$
D(I_q, I_d) = \min_{i, j} \|x_i^q - x_j^d\|_2^2
$$

> [!question]- Check yourself — self-supervised learning
> How do SimCLR, Barlow Twins and BYOL each avoid "collapse" (every image mapped to the same vector)? *SimCLR uses the other images of the batch as negatives; Barlow Twins pushes the cross-correlation matrix of two views towards the identity (redundancy reduction); BYOL uses an asymmetric online/target network with stop-gradient and no negatives (S22–S25).*

## 6. Supplementary — Worked implementation: Spatial Pyramid Matching and metric losses

The pure-Python script below (standard library only) implements five quantitative building blocks from the lecture:

1. **Spatial Pyramid Matching (S3)** with $L = 2$ levels ($1\times 1$, $2\times 2$, $4\times 4$ grids, $K = 3$ visual words, 63 dimensions, Lazebnik weights $1/4, 1/4, 1/2$, and $L_2$-normalization).
2. **Unit-sphere distance identity (S9)** confirming $\|u - v\|_2^2 = 2(1 - u^\top v)$ after $L_2$-normalization.
3. **Supervised Siamese Contrastive Loss and Triplet Loss (S20)**.
4. **SimCLR NT-Xent Loss (S22)** on a $N=2$ ($2N=4$) batch.
5. **Object-level minimum pairwise $L_2^2$ distance (S29)**.

```python
import math


def l2_normalize(vec):
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else list(vec)


def sq_l2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


# 1. Spatial Pyramid Matching (Lazebnik et al., 2006; S3): L=2, K=3 visual words
def build_spm_histogram(keypoints, num_words=3, levels=2):
    # keypoints: list of (x, y, word_id) with x, y in [0, 1)
    # Weights for L=2: w_0 = 1/4, w_1 = 1/4, w_2 = 1/2
    weights = [1.0 / (2 ** levels)] + [1.0 / (2 ** (levels - l + 1)) for l in range(1, levels + 1)]
    total = max(1, len(keypoints))
    spm_vec = []
    for lvl, w in zip(range(levels + 1), weights):
        grid = 2 ** lvl
        cells = [[0.0] * num_words for _ in range(grid * grid)]
        for x, y, wid in keypoints:
            gx = min(grid - 1, int(x * grid))
            gy = min(grid - 1, int(y * grid))
            cells[gy * grid + gx][wid] += 1.0 / total
        for cell in cells:
            spm_vec.extend(w * val for val in cell)
    return l2_normalize(spm_vec)


img_a = [(0.15, 0.20, 0), (0.20, 0.25, 0), (0.80, 0.80, 1), (0.75, 0.20, 2)]
img_b = [(0.18, 0.22, 0), (0.82, 0.82, 1), (0.25, 0.75, 2), (0.85, 0.15, 0)]
spm_a = build_spm_histogram(img_a, num_words=3, levels=2)
spm_b = build_spm_histogram(img_b, num_words=3, levels=2)
print("SPM dim:", len(spm_a), "| cosine(A, B):", round(sum(x * y for x, y in zip(spm_a, spm_b)), 4))

# 2. L2-normalized embedding equivalence: ||u - v||^2 == 2 * (1 - u.v) (S9)
a = l2_normalize([3.0, 4.0, 0.0])
p = l2_normalize([2.8, 4.1, 0.2])
n = l2_normalize([-1.0, 2.0, 3.0])
dot_ap = sum(x * y for x, y in zip(a, p))
print("sq_l2(a,p):", round(sq_l2(a, p), 6), "| 2*(1-dot):", round(2.0 * (1.0 - dot_ap), 6))


# 3. Siamese Contrastive Loss (Y=0 similar, Y=1 dissimilar; S20) and Triplet Loss (S20)
def contrastive_loss(u, v, y_dissimilar, margin=1.0):
    d = math.sqrt(sq_l2(u, v))
    return (1 - y_dissimilar) * 0.5 * (d ** 2) + y_dissimilar * 0.5 * (max(0.0, margin - d) ** 2)


def triplet_loss(anchor, pos, neg, alpha=0.3):
    return max(sq_l2(anchor, pos) - sq_l2(anchor, neg) + alpha, 0.0)


print("Contrastive (pos, Y=0):", round(contrastive_loss(a, p, 0, margin=1.0), 4))
print("Contrastive (neg, Y=1):", round(contrastive_loss(a, n, 1, margin=1.5), 4))
print("Triplet loss (alpha=0.3):", round(triplet_loss(a, p, n, alpha=0.3), 4))
print("Triplet loss (alpha=1.5):", round(triplet_loss(a, p, n, alpha=1.5), 4))


# 4. SimCLR NT-Xent loss for N=2 (2N=4 views: (0,1) and (2,3) are positive pairs; S22)
def nt_xent_loss(zs, tau=0.5):
    zs = [l2_normalize(z) for z in zs]
    n2 = len(zs)

    def ell(i, j):
        sim_ij = sum(x * y for x, y in zip(zs[i], zs[j]))
        denom = sum(
            math.exp(sum(x * y for x, y in zip(zs[i], zs[k])) / tau)
            for k in range(n2) if k != i
        )
        return -math.log(math.exp(sim_ij / tau) / denom)

    total = 0.0
    for k in range(n2 // 2):
        total += ell(2 * k, 2 * k + 1) + ell(2 * k + 1, 2 * k)
    return total / n2


batch_z = [[1.0, 0.1], [0.9, 0.2], [-0.8, 0.5], [-0.7, 0.6]]
print("SimCLR NT-Xent loss:", round(nt_xent_loss(batch_z, tau=0.5), 4))

# 5. Object-level minimum pairwise squared L2 distance (S29)
iq = [[1.0, 0.0], [0.2, 0.9]]
idb = [[0.0, 1.0], [0.9, 0.1], [-0.5, -0.5]]
d_obj = min(sq_l2(xq, xd) for xq in iq for xd in idb)
print("Object-level D(Iq, Id):", round(d_obj, 4))
# SPM dim: 63 | cosine(A, B): 0.6301
# sq_l2(a,p): 0.003584 | 2*(1-dot): 0.003584
# Contrastive (pos, Y=0): 0.0018
# Contrastive (neg, Y=1): 0.0419
# Triplet loss (alpha=0.3): 0.0
# Triplet loss (alpha=1.5): 0.0381
# SimCLR NT-Xent loss: 0.0665
# Object-level D(Iq, Id): 0.02
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Non-deep vs deep encoding**; CNN features vs autoencoder (S3–S5).
> - **Dual-encoder retrieval**: train to minimize $D(f_Q, f_R)$, keep the same metric, normalize before FAISS (S6–S10).
> - **CLIP**: contrastive image–text training, zero-shot classification, extensions to 3D objects, sketches and copy detection (S11–S19).
> - **Contrastive and triplet loss**: write the formula, compute a value, explain the margin and the label convention ($Y = 0$ similar, $Y = 1$ dissimilar) (S20).
> - **Self-supervised families**: with negatives (SimCLR), redundancy reduction (Barlow Twins, VICReg), self-distillation (BYOL, DINO, SimSiam) (S21–S27).
> - **Object-level embeddings** for spliced images (S28–S29).
> - Easy to confuse: the **projection head** is discarded after training; **not every contrastive method needs negatives**.

## Common misconceptions and important distinctions

- **Training and retrieval distance metrics must match.** A dual encoder trained to minimize cosine distance can rank poorly if queried with unnormalized $L_2$ or $L_1$ distance—always keep the metric consistent and normalize embeddings before FAISS indexing (S7, S9).
- **Label convention in contrastive loss.** In the formula on S20, $(1 - Y)\frac{1}{2}D_w^2 + Y\frac{1}{2}\max(0, m - D_w)^2$, **$Y = 0$ denotes a similar (positive) pair** and **$Y = 1$ denotes a dissimilar (negative) pair**—the reverse of binary classification where $1$ means positive.
- **Projection heads vs. retrieval representations.** In SimCLR (S22) and BYOL (S25), the contrastive/similarity loss is applied after a projection MLP $g(\cdot)$, which is **discarded after training**; the backbone output $h = f(x)$ (or $y_\theta$) is used as the downstream image representation.
- **Contrastive learning does not always require negative pairs.** While SimCLR and CLIP rely on negative pairs inside a batch, Barlow Twins (S23) and VICReg (S24) prevent collapse via cross-correlation/variance-covariance regularization, and BYOL (S25), DINO (S26), and SimSiam (S27) prevent collapse via architectural asymmetry and **stop-gradient**.
- **Global image vectors can miss small spliced objects.** Global embeddings summarize the whole scene; for partial copies or spliced regions, extracting **object-level embeddings** via ROIAlign and taking the minimum pairwise object distance $D(I_q, I_d)$ (S29) is far more sensitive.

## Summary

- Image encoding spans **non-deep methods** (BoVW, Spatial Pyramid) and **deep encoders** (CNNs, Autoencoders, Siamese networks) (S3–S5).
- **Content-based retrieval** uses Query and Reference encoders trained to minimize $D(f_Q, f_R)$, keeping training and search metrics consistent and normalizing features before **FAISS** indexing (S6–S10).
- **CLIP** aligns image and text embeddings contrastively for zero-shot classification and cross-modal retrieval, and extends to **3D objects** (via 2D multi-view rendering), **sketches** (SBIR), and **manipulated-image copy detection** (FAIR + **AugLy**) (S11–S19).
- **Supervised Siamese networks** use **Contrastive loss** and **Triplet loss** instead of binary cross-entropy to shape metric distances directly (S20).
- **Self-supervised methods** learn invariant encoders from augmented views via batch negatives (**SimCLR**), redundancy reduction (**Barlow Twins**, **VICReg**), or asymmetric stop-gradient self-distillation (**BYOL**, **DINO**, **SimSiam**), while **OE-NET** enables object-level spliced image retrieval (S21–S29).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **encoder / embedding** | a network that turns an image into a vector; that vector |
| **autoencoder** | a network trained to reproduce its input through a small middle layer |
| **dual encoder** | separate encoders for the query and the database items, trained together |
| **FAISS** | a library for fast similarity search over millions of vectors |
| **CLIP** | a model that maps images and text into one shared vector space |
| **zero-shot classification** | classifying into classes never trained on, using their text descriptions |
| **Siamese network** | two copies of the same network with shared weights, comparing two inputs |
| **contrastive loss** | small distance for similar pairs, at least a margin for dissimilar pairs |
| **triplet loss** | anchor closer to the positive than to the negative by a margin |
| **self-supervised learning** | learning from the data itself (e.g. two augmented views), without labels |
| **collapse** | the failure where every input gets the same vector |
| **projection head** | a small network used only during training and then discarded |

## Review questions

1. Contrast classification-based CNN encoding (S4) with an Autoencoder (S5): what supervision does each require, and which layer provides the feature vector?
2. Why does Slide 7 warn to keep the distance metric consistent between training and retrieval, and why does Slide 9 advise normalizing features before searching with FAISS?
3. Explain the three panels of CLIP (S11): contrastive pre-training, creating a dataset classifier from label text, and zero-shot prediction.
4. How can CLIP features be applied to 3D object retrieval (S13–S14), and what are three ways to bridge the domain gap in Sketch-based Image Retrieval (S15–S16)?
5. Write the Contrastive loss and Triplet loss formulas from Slide 20. What happens to the gradient when a negative pair exceeds margin $m$, or a triplet satisfies $d(A, P)^2 + \alpha < d(A, N)^2$?
6. In SimCLR (S22), what are the roles of $f(\cdot)$ and $g(\cdot)$, and why is $g(\cdot)$ thrown away after training?
7. How do Barlow Twins (S23) and VICReg (S24) avoid representation collapse without using negative pairs?
8. Compare how BYOL (S25), DINO (S26), and SimSiam (S27) prevent collapse without negative pairs.
9. How does `OE-NET` (S29) compute the distance between a query image and a database image for spliced image retrieval?

> [!question]- Short answers
> 1. A classification CNN uses labeled images and takes features from the flattened/FC layers before SoftMax; an autoencoder uses unlabeled reconstruction and takes the compressed bottleneck layer.
> 2. Mismatched metrics distort nearest-neighbor rankings relative to the geometry optimized during training. $L_2$-normalizing vectors places them on the unit sphere so squared Euclidean distance $\|x - y\|_2^2 = 2(1 - x^\top y)$ matches cosine ranking.
> 3. (1) Train image and text encoders on $N$ pairs to maximize diagonal similarities $I_i \cdot T_i$ and minimize off-diagonal similarities; (2) embed class prompt templates `"A photo of a {object}."`; (3) classify an image by picking the text prompt with maximum dot product.
> 4. Render each 3D model into 2D view sets/rings and encode with CLIP Image Encoder (optionally adding a trainable Visual Encoder). For SBIR: Sketch-to-Image translation, Image-to-Sketch translation, or separate Sketch and Image encoders aligned in a shared/classification space.
> 5. Contrastive: $(1-Y)\frac{1}{2}D_w^2 + Y\frac{1}{2}\max(0, m - D_w)^2$; Triplet: $\max(\|f(A)-f(P)\|^2 - \|f(A)-f(N)\|^2 + \alpha, 0)$. When $D_w \ge m$ (for $Y=1$) or $\|f(A)-f(P)\|^2 + \alpha \le \|f(A)-f(N)\|^2$, the loss is clamped at $0$ and produces zero gradient.
> 6. $f(\cdot)$ is the backbone encoder producing representation $h$; $g(\cdot)$ is the projection MLP producing $z$ where NT-Xent loss is evaluated. Throwing away $g(\cdot)$ keeps richer information in $h$ that $g(\cdot)$ may have discarded to satisfy augmentation invariance.
> 7. Barlow Twins pushes the cross-correlation matrix toward the identity (diagonal $\to 1$, off-diagonal $\to 0$). VICReg explicitly penalizes low per-dimension variance (hinge on std $< 1$) and non-zero off-diagonal covariance alongside view MSE.
> 8. All three use asymmetric branches and **stop-gradient**: BYOL adds an online predictor and EMA target network (plus MLP BatchNorm); DINO uses a student vs. EMA teacher with output centering and sharpening; SimSiam uses a shared encoder, predictor MLP, and stop-gradient with neither negative pairs nor EMA.
> 9. It extracts per-box object embeddings via ROIAlign and computes $D(I_q, I_d) = \min_{i,j}\|x_i^q - x_j^d\|_2^2$.

## References

- Lecture slides: `Image Encoding (local teaching source)` (slides 1–29), Information Retrieval Introduction to Information Retrieval (private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Session S11, mapped by deck title; private).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (`https://szeliski.org/Book/`, cited on S2).
- Svetlana Lazebnik, Cordelia Schmid, and Jean Ponce, "Beyond Bags of Features: Spatial Pyramid Matching for Recognizing Natural Scene Categories", *CVPR* 2006 (cited on S3).
- Jeff Johnson, Matthijs Douze, and Hervé Jégou, "Billion-scale similarity search with GPUs", *IEEE Transactions on Big Data*, 2019 (FAISS, cited on S9).
- Alec Radford et al., "Learning Transferable Visual Models From Natural Language Supervision" (CLIP, cited on S11).
- Ting Chen et al., "A Simple Framework for Contrastive Learning of Visual Representations" (SimCLR), *ICML* 2020 (cited on S22).
- Jure Zbontar et al., "Barlow Twins: Self-Supervised Learning via Redundancy Reduction", *ICML* 2021 (cited on S23).
- Adrien Bardes, Jean Ponce, and Yann LeCun, "VICReg: Variance-Invariance-Covariance Regularization for Self-Supervised Learning", *ICLR* 2022 (cited on S24).
- Jean-Bastien Grill et al., "Bootstrap Your Own Latent: A New Approach to Self-Supervised Learning" (BYOL), *NeurIPS* 2020 (cited on S25).
- Mathilde Caron et al., "Emerging Properties in Self-Supervised Vision Transformers" (DINO), *ICCV* 2021 (cited on S26).
- Xinlei Chen and Kaiming He, "Exploring Simple Siamese Representation Learning" (SimSiam), *CVPR* 2021 (cited on S27).
- Bor-Chun Chen et al., "Efficient Object Embedding for Spliced Image Retrieval", *CVPR* 2021 (cited on S29).

Previous: [[Library/information-retrieval/landmark-retrieval|Lecture 5.2]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
