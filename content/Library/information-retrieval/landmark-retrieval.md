---
title: Lecture 5.2 — Landmark Retrieval
note_id: information-retrieval-landmark-retrieval
lang: en
type: article
order: 52
sources:
  - w5-Landmark Retrieval (local teaching source) (slides 1–12)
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
  - landmark-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w5-Landmark Retrieval (local teaching source)` (slides 1–12; inspired by and adapted from Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022, **S2**). A reference such as **(S4)** points to slide 4.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 7) contain explanations, formulas, and runnable Python code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisites.** [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] (CBIR, Bag of Visual Features, inverted files, and shortlist + re-ranking) and [[Library/information-retrieval/feature-matching|Lecture 5.1]] (local feature matching and geometric verification).
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Suppose you photograph a famous fountain and want every other photo of that same fountain from a collection of millions. This short lecture (12 slides) puts the earlier pieces together into a real **landmark retrieval** system. A fast first stage (a database lookup, or a CNN trained on labelled landmarks) returns a **shortlist** of about 100 candidates; a slower second stage **re-ranks** them by checking, with the local feature matching of [[Library/information-retrieval/feature-matching|Lecture 5.1]], whether the geometry really agrees. The lecture also shows, with the Google Landmarks Dataset v2, why this is hard: changes of viewpoint, night and day, seasons, drawings and paintings, and very different views of the same place.

In the Information Retrieval teaching plan (§5), Session S10 ("Image retrieval systems", mapped by deck title to `w5-Feature Matching (local teaching source)` and `w5-Landmark Retrieval (local teaching source)`) applies image retrieval and local matching concepts to a concrete large-scale task: **landmark retrieval**. Given a query photograph of a landmark, the system must retrieve all database images depicting the same physical landmark—across severe changes in viewpoint, lighting, season, modality, and scale—from millions of candidates.

The lecture begins with the general two-stage **shortlist + re-ranking** architecture (S3), introduces the **Google Landmarks Dataset v2 (GLDv2)** benchmark (S4), examines real-world retrieval examples showing why landmark matching is difficult (S5–S7, S10–S11), and develops a system design that combines a **CNN** trained on labeled landmarks for shortlist retrieval (S8–S9) with **Local Feature Matching** for geometric re-ranking (S12).

**Learning objectives.** After this lecture you should be able to:

- explain the two-stage **Shortlist $\to$ Re-ranking** image retrieval workflow and why re-ranking is required to separate true matches from visually similar distractors;
- summarize the scale, tasks, long-tailed class distribution, and geographic distribution of Google Landmarks Dataset v2 (GLDv2);
- identify the core visual challenges in landmark retrieval, including viewpoint/orientation changes, day–night illumination shifts, seasonal variations, cross-modality depictions (drawings, paintings, prints), and intra-landmark diversity;
- explain how labeled landmark training data enables a supervised CNN classification/embedding stage to produce a shortlist, and why global deep features alone struggle on hard instance-level matches;
- explain why pairing a CNN shortlist stage with **Local Feature Matching** in the re-ranking stage resolves fine-grained instance verification;
- implement a small end-to-end retrieval pipeline combining inverted-file scoring, geometric verification re-ranking, and query expansion in Python.

**Roadmap.**

1. The two-stage system: shortlist, then re-ranking (§1).
2. The Google Landmarks Dataset v2: size, tasks, long tail (§2).
3. Appearance changes: viewpoint, lighting, day and night, seasons (§3).
4. Training a CNN with labelled data to build the shortlist (§4).
5. Hard cases beyond global appearance (§5).
6. The hybrid design: CNN shortlist plus local feature matching (§6).
7. A mini retrieval pipeline in Python (§7, supplementary).

**Before you start:** [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]] (shortlist and inverted file) and [[Library/information-retrieval/feature-matching|Lecture 5.1]] (RANSAC, geometric verification). A CNN can be treated here as a function that turns an image into a vector.

## 1. Two-Stage Image Retrieval System

### 1.1 Shortlist generation and re-ranking

(S1–S3)

After the title and adaptation credit to Richard Szeliski's *Computer Vision: Algorithms and Applications* (2nd ed., 2022) (S1–S2), slide 3 illustrates the architecture of an **Image Retrieval System**:

```mermaid
flowchart LR
    Q["Query image"] --> DB["Database"]
    DB --> SL["Shortlist (e.g., 100 images)"]
    SL --> RR["Re-ranking"]
    RR --> OUT["Re-ranked results"]
```

- A **Query image** (depicting a tall observation tower) is submitted to the **Database** (S3).
- In the first stage, the database returns a **Shortlist (e.g., 100 images)** containing candidate matches (S3). In the slide illustration, the shortlist includes true views of the queried tower (a dusk shot and a distant view across water) mixed with visually similar architectural distractors (a multi-tiered octagonal pagoda and a circular temple pavilion).
- In the second stage, **Re-ranking** reorders the shortlist so that true matches of the same landmark move ahead of visually similar distractors (in the slide, the distant view of the tower across the lake is promoted ahead of the circular temple pavilion) (S3).

> [!note] Supplementary — why split retrieval into shortlist + re-ranking?
> As introduced in [[Library/information-retrieval/bag-of-visual-features|Lecture 3.2]], directly running expensive spatial or keypoint verification against every image in a million-scale collection is computationally infeasible. A two-stage cascade resolves the latency–precision trade-off:
> 1. **Stage 1 (Shortlist):** A compact global representation or inverted file scans millions of database items quickly to achieve high *recall* within a small candidate budget (e.g., top 100 images).
> 2. **Stage 2 (Re-ranking):** Expensive fine-grained comparison—such as local keypoint matching and geometric verification from [[Library/information-retrieval/feature-matching|Lecture 5.1]]—runs only on the shortlist to maximize *precision* at the top ranks.

## 2. Google Landmarks Dataset v2 (GLDv2)

### 2.1 Scale, tasks, and evaluation split

(S4)

Slide 4 introduces **Google Landmarks Dataset v2 (GLDv2)** as the motivating large-scale benchmark:

- **Training / index scale:** **5M images** spanning **200k distinct instance labels** (S4).
- **Test set:** **118k images** with ground-truth annotations supporting **both the retrieval and recognition tasks** (S4).

### 2.2 Long-tailed class distribution and geographic bias

(S4)

Two figures on slide 4 summarize the structural properties of GLDv2:

- **Long-tailed class distribution (`Figure 1`, S4):** Plotting the number of images per sorted class (log scale from $10^0$ to $10^5$ across classes $0$ to $200{,}000$) reveals an extreme **long tail** (S4). Famous global landmarks in the head of the distribution (the slide shows examples such as the Eiffel Tower, a geothermal spring basin, and the Sydney Opera House) have $10^3$–$10^4$ images, whereas the vast majority of classes in the tail (illustrated by a brick building, a small stone shrine, and a local waterfall) have fewer than $10^1$ images each (S4). As the caption notes, the dataset contains a variety of natural and human-made landmarks worldwide, with a large number of lesser-known local landmarks (S4).
- **Geographic heatmap (`Figure 2`, S4):** A world map heatmap of places in GLDv2 shows heavy concentration in Europe and North America, moderate clusters in parts of East/South Asia and South America, and much sparser coverage across large parts of Africa, Central Asia, and Australia (S4).

> [!note] Supplementary — retrieval vs. recognition and why the long tail matters
> *(Observation referencing Weyand et al., CVPR 2020, the paper behind GLDv2.)*
> - **Landmark recognition** asks: *which known landmark label (or "non-landmark") does this query image belong to?* It relies directly on classifier labels.
> - **Landmark retrieval** asks: *given a query image, which database images depict the exact same landmark instance?* Retrieval must work even when a landmark has only a handful of database photos—or was barely seen during training—making pure closed-set classification inadequate on the long tail.

> [!question]- Check yourself — the two stages
> - What does each stage do, and why are two stages used? *The shortlist stage is fast and returns about 100 candidates; re-ranking is slower but accurate and moves true matches above look-alike distractors. Running the slow check on the whole database would be too expensive (S3).*
> - Give two facts about GLDv2. *About 5 million images and 200,000 landmark labels, with a 118,000-image test set for retrieval and recognition; a long-tailed distribution, concentrated in Europe and North America (S4).*

## 3. Appearance Variations in Landmark Retrieval

Slides 5–7 present three concrete landmark examples showing why matching the *same* landmark instance across photos is far harder than matching near-duplicate images.

### 3.1 Viewpoint, lighting, and orientation (Trevi Fountain)

(S5)

- Slide 5 shows a **Query** photo of the **Trevi Fountain** alongside 9 **Relevant index images** captioned *"Different viewpoints and lighting conditions"* (S5).
- Across the relevant index images, the same monument appears under wide-angle, oblique, and tightly cropped viewpoints; bright midday sunlight, overcast lighting, and warm dusk/night illumination; crowd occlusions in the foreground; and even a **90-degree rotated (sideways) image orientation** in the bottom row (S5).

### 3.2 Day–night shifts and monochrome prints (Palazzo delle Esposizioni)

(S6)

- Slide 6 shows a **Query** street-level photo of **Palazzo delle Esposizioni** (taken against strong backlighting/shadow) and 5 **Relevant index images** captioned *"Day and night photos and a monochrome print"* (S6).
- The relevant set spans a bright daytime exterior photo, a warm-lit nighttime photo partially occluded by a street sign, an oblique street view with parked cars, a close-up of the facade with banners and pedestrians, and a **monochrome architectural engraving/print** (S6).
- Even when color and texture statistics change dramatically (day vs. night, photograph vs. ink line print), the underlying architectural geometry of arches, columns, and pediment remains consistent (S6).

### 3.3 Seasonal and lighting variations (All Saints church, Sawley)

(S7)

- Slide 7 shows 7 images of **All Saints church (Sawley)** captioned *"Images showing the landmark in different seasons and under different lighting conditions"* (S7).
- The landmark's spire and stone structure are photographed across lush green spring/summer foliage beside a river, a snow-covered monochrome winter landscape, bare autumn/winter trees under overcast skies, golden sunset silhouettes, and both distant wide-field and closer views (S7).

## 4. Using Labeled Training Data with a CNN

### 4.1 Classification-trained CNN for shortlist retrieval

(S8–S9)

Having seen how widely a single landmark's appearance varies, slide 8 poses the key system design question:

> *"We have training set, in which all images in have labels. How to use this information?"* (S8)

Slide 9 answers the first half of that question—how to use labels to build the **shortlist** stage:

```mermaid
flowchart LR
    Q["Query"] --> CNN1["CNN"]
    CNN1 --> CAT1["Category"]
    DB["Database"] --> CNN2["CNN"]
    CNN2 --> CAT2["Category"]
    CAT1 --> SL["Shortlist (e.g., 100 images)"]
    CAT2 --> SL
```

- Because all training images carry instance labels, we can **train an image classification network (CNN)** (S9).
- Both the **Query** image and the **Database** images pass through the **CNN** to produce **Category** representations/predictions, which are used to select the **Shortlist (e.g., 100 images)** (S9).

### 4.2 Open question: how to re-rank?

(S9)

At the bottom right of slide 9, the lecturer explicitly asks:

- **"How to re-rank? \_ Use deep features?"** (S9)

That question sets up slides 10–11 (showing where global deep representations alone fall short) and slide 12 (resolving re-ranking with local feature matching).

> [!note] Supplementary — how classification-trained CNNs act as retrieval encoders
> In practice, a CNN trained to classify 200k landmark labels learns a bottleneck feature vector $\mathbf{f} \in \mathbb{R}^D$ (often extracted via global pooling such as GeM pooling after the last convolutional block and $L_2$-normalized) before the final classification layer. Rather than matching only discrete predicted class IDs—which fails when a query landmark is rare or unseen—retrieval indexes the $L_2$-normalized **deep embeddings** and ranks database candidates by cosine similarity:
>
> $$
> \mathrm{sim}(q, d) = \frac{\mathbf{f}_q^\top \mathbf{f}_d}{\|\mathbf{f}_q\|_2 \, \|\mathbf{f}_d\|_2}
> $$
>
> This is fast and captures semantic/global similarity, but global pooling discards precise spatial layout—so visually similar buildings (such as an octagonal pagoda and a tall observation tower in S3/S9) can still score close together in embedding space.

## 5. Hard Retrieval Cases Beyond Global Appearance

Slides 10–11 examine two landmark examples where global visual similarity and local geometric overlap are pushed to their limits.

### 5.1 Cross-modality and interior depictions (Teatro Español)

(S10)

- Slide 10 shows a **Query** exterior night photo of **Teatro Español** and 8 **Relevant index images** captioned *"Some relevant images that are difficult to retrieve: Architectural drawing, painting of the inside, historical photograph of audience members"* (S10).
- Alongside recognizable daytime and nighttime exterior photos of the facade, the relevant set includes a cartoon/caricature, an architectural elevation drawing, a painting of the interior auditorium, and historical black-and-white photographs of people/audience members (S10).
- Such items share almost no local patches or global visual appearance with the exterior query photograph; only semantic/instance metadata or supervised training associations connect them (S10).

### 5.2 Intra-landmark diversity: aerial views vs. park details (Goryokaku)

(S11)

- Slide 11 shows 10 images of **Goryokaku (Hakodate)** captioned *"Aerial views and details of a park"* (S11).
- Some photos are **aerial views** of the distinctive star-shaped fort and moat (in both snowy winter and green summer), while others show **local details inside the park**—seagulls on water, a child on a playground slide, cherry blossom trees, and a close-up of a hand holding a cherry blossom (S11).
- This illustrates extreme **intra-landmark visual diversity**: a single landmark instance label in GLDv2 can encompass scenes taken at completely different scales and subjects inside the landmark site (S11).

> [!note] Supplementary — what Slides 10–11 teach about global vs. local matching
> Notice the complementarity highlighted by Slides 10–11:
> - **Why supervised CNN training helps:** A network trained on labeled GLDv2 clusters can learn to map visually distinct views of the same site (like snow vs. summer aerial views of Goryokaku, or day vs. night exteriors of Teatro Español) closer together in embedding space than raw unsupervised SIFT descriptors could.
> - **Where both global features and local matching have limits:** An interior audience photo (S10) or a close-up cherry blossom (S11) shares no co-visible geometric structure with an exterior facade or aerial fort view—meaning neither local geometric matching nor appearance-based embeddings can reliably match them without additional context (text metadata, GPS, or query expansion via intermediate views).

> [!question]- Check yourself — what makes it hard
> Name three kinds of appearance change shown in the lecture, with the landmark that illustrates each. *Viewpoint and lighting (Trevi Fountain, S5); day–night and monochrome prints (Palazzo delle Esposizioni, S6); seasons (All Saints church, S7); drawings, paintings and interiors (Teatro Español, S10); aerial views vs park details (Goryokaku, S11).*

## 6. Hybrid System Design: CNN Shortlist + Local Feature Matching

### 6.1 End-to-end two-stage architecture

(S12)

Slide 12 resolves the open question from slide 9 by presenting the complete **Design Landmark Retrieval System** pipeline:

```mermaid
flowchart LR
    DB["Database"] --> CNN["CNN"]
    Q["Query"] --> CNN
    CNN --> CAT["Category"]
    CAT --> SL["Shortlist (e.g., 100 images)"]
    Q --> LFM["Local Feature Matching"]
    SL --> LFM
```

- **Stage 1 (CNN-based Shortlist):** Both **Database** images and the **Query** image are processed by the **CNN** (`Category` / global deep representation) to retrieve a **Shortlist (e.g., 100 images)** quickly from millions of candidates (S12).
- **Stage 2 (Local Feature Matching Re-ranking):** The **Query** image and the **Shortlist** images are fed into a **Local Feature Matching** module to verify fine-grained visual correspondences and produce the final re-ranked results (S12).

> [!note] Supplementary — geometric verification and query expansion in practice
> Combining global CNN retrieval with local feature matching ([[Library/information-retrieval/feature-matching|Lecture 5.1]]) is the classic blueprint behind modern landmark retrieval systems (such as *DELF*, *DELG*, and CNN + RANSAC pipelines):
> 1. **Local keypoint matching + RANSAC verification:** Between the query and each shortlist image, tentative descriptor matches $\mathcal{M} = \{(p_i, p'_i)\}$ are filtered by estimating a 2D geometric transformation $T$ (e.g., similarity, affine, or homography) via RANSAC and counting geometrically consistent **inliers**:
>
> $$
> \begin{bmatrix} x' \\ y' \end{bmatrix}
> =
> \begin{bmatrix} a & -b \\ b & a \end{bmatrix}
> \begin{bmatrix} x \\ y \end{bmatrix}
> +
> \begin{bmatrix} t_x \\ t_y \end{bmatrix},
> \qquad
> \mathrm{inliers}(q, d) = \sum_{(p_i, p'_i) \in \mathcal{M}} \mathbb{I}\!\left(\|T(p_i) - p'_i\|_2 \le \tau\right)
> $$
>
> True matches of the same landmark (e.g., the observation tower across the lake on S3/S12) share a consistent geometric layout and achieve many inliers, whereas visually similar distractors (the pagoda or circular temple pavilion) have few random matches that fail a single geometric transform.
> 2. **Query Expansion (QE):** Once top shortlist candidates $\mathcal{V}$ pass geometric verification, their representations can be averaged with the query vector to issue a second retrieval pass:
>
> $$
> \mathbf{v}_{\mathrm{QE}} = \frac{\mathbf{v}_q + \sum_{d \in \mathcal{V}} \mathbf{v}_d}{\left\|\mathbf{v}_q + \sum_{d \in \mathcal{V}} \mathbf{v}_d\right\|_2}
> $$
>
> Query expansion helps bridge harder appearance gaps (such as retrieving a nighttime or oblique view via a verified daytime bridge view).

> [!question]- Check yourself — the hybrid design
> Why combine a CNN shortlist with local feature matching? *The CNN's global vector is fast and robust for finding candidates but can confuse similar-looking buildings; local feature matching checks fine details and geometry, so it verifies the exact instance (S8–S12).*

## 7. Supplementary — Mini Landmark Retrieval Pipeline in Python

> [!example] Supplementary — inverted-file shortlist + geometric re-ranking + query expansion
> The self-contained standard-library Python script below demonstrates how a two-stage landmark retrieval system improves over single-stage matching:
> 1. **Stage 1 (Inverted-file BoVW shortlist):** Ranks database images by TF-IDF cosine similarity. A visually similar distractor (`img_pagoda`) with repeated architectural words initially outranks a true landmark match (`img_tower_lake`) whose score is diluted by background water/sky features; an unrelated image (`img_park`) is never scored at all.
> 2. **Stage 2 (Geometric verification re-ranking):** Fits 2-point 2D similarity hypotheses between shared visual words and counts inliers within tolerance $\tau = 2.0$. `img_tower_lake` (scaled by $0.5$ and shifted by $(+40, +30)$) achieves $4$ geometric inliers and jumps to #1 ahead of `img_pagoda` ($2$ inliers).
> 3. **Stage 3 (Average Query Expansion):** Combines the query vector with the geometrically verified match (`img_tower_lake`, $\ge 3$ inliers) and re-queries the inverted index, promoting a hard evening view (`img_tower_night`) from #4 to #2 ahead of both distractors.

```python
import math
from collections import Counter, defaultdict

# Each image is a list of (visual_word_id, x, y) local features.
database = {
    "img_pagoda": [
        (0, 10.0, 80.0), (0, 12.0, 40.0), (1, 90.0, 20.0), (2, 20.0, 20.0), (2, 85.0, 75.0), (5, 50.0, 50.0),
    ],
    "img_tower_lake": [
        # Scaled by 0.5 and shifted by (+40, +30) from query's keypoints, plus background words.
        (0, 45.0, 35.0), (1, 45.0, 55.0), (2, 55.0, 45.0), (3, 45.0, 75.0),
        (6, 10.0, 10.0), (7, 80.0, 90.0), (9, 95.0, 5.0), (11, 5.0, 95.0), (12, 15.0, 90.0), (13, 25.0, 85.0), (14, 35.0, 80.0),
    ],
    "img_temple": [
        (0, 30.0, 30.0), (1, 70.0, 70.0), (4, 50.0, 20.0),
    ],
    "img_tower_night": [
        # Shares word 3 with query, and words 6, 7, 9, 11..14 with img_tower_lake.
        (3, 20.0, 85.0), (6, 22.0, 20.0), (7, 92.0, 98.0), (9, 50.0, 50.0), (11, 15.0, 80.0), (12, 60.0, 15.0), (13, 35.0, 75.0), (14, 42.0, 70.0),
    ],
    "img_park": [
        (4, 15.0, 25.0), (8, 60.0, 60.0), (10, 80.0, 10.0),
    ],
}

query = [
    (0, 10.0, 10.0), (1, 10.0, 50.0), (2, 30.0, 30.0), (3, 10.0, 90.0),
]

N = len(database)
df = Counter(w for feats in database.values() for w in {w for w, _, _ in feats})
idf = {w: math.log(N / count) for w, count in df.items()}

def tfidf_vec(feats):
    tf = Counter(w for w, _, _ in feats)
    vec = {w: count * idf.get(w, 0.0) for w, count in tf.items() if idf.get(w, 0.0) > 0}
    norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
    return {w: v / norm for w, v in vec.items()}

doc_vecs = {img_id: tfidf_vec(feats) for img_id, feats in database.items()}
inv_index = defaultdict(list)
for img_id, vec in doc_vecs.items():
    for w, weight in vec.items():
        inv_index[w].append((img_id, weight))

def query_inverted_index(q_vec):
    scores = defaultdict(float)
    for w, qw in q_vec.items():
        for img_id, dw in inv_index.get(w, []):
            scores[img_id] += qw * dw
    return sorted(scores.items(), key=lambda x: (-x[1], x[0]))

q_vec = tfidf_vec(query)
shortlist = query_inverted_index(q_vec)
print("Stage 1 (Inverted-file shortlist):", [(k, round(v, 3)) for k, v in shortlist])

def fit_similarity(p1, p2, q1, q2):
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    denom = dx * dx + dy * dy
    if denom < 1e-9:
        return None
    ux, uy = q2[0] - q1[0], q2[1] - q1[1]
    a = (dx * ux + dy * uy) / denom
    b = (dx * uy - dy * ux) / denom
    tx = q1[0] - (a * p1[0] - b * p1[1])
    ty = q1[1] - (b * p1[0] + a * p1[1])
    return (a, b, tx, ty)

def count_inliers(q_feats, db_feats, tol=2.0):
    db_by_word = defaultdict(list)
    for w, x, y in db_feats:
        db_by_word[w].append((x, y))
    correspondences = [
        ((qx, qy), (dx, dy))
        for w, qx, qy in q_feats
        for dx, dy in db_by_word.get(w, [])
    ]
    if len(correspondences) < 2:
        return len(correspondences)
    best = 0
    for i in range(len(correspondences)):
        for j in range(i + 1, len(correspondences)):
            model = fit_similarity(
                correspondences[i][0], correspondences[j][0],
                correspondences[i][1], correspondences[j][1],
            )
            if model is None:
                continue
            a, b, tx, ty = model
            inliers = sum(
                1 for (px, py), (gx, gy) in correspondences
                if math.hypot(a * px - b * py + tx - gx, b * px + a * py + ty - gy) <= tol
            )
            best = max(best, inliers)
    return best

reranked = []
for img_id, sim in shortlist:
    inliers = count_inliers(query, database[img_id])
    reranked.append((img_id, inliers, round(sim, 3)))
reranked.sort(key=lambda x: (-x[1], -x[2], x[0]))
print("Stage 2 (Geometric re-ranking):", reranked)

verified = [img_id for img_id, inliers, _ in reranked if inliers >= 3]
expanded = Counter(q_vec)
for img_id in verified:
    for w, weight in doc_vecs[img_id].items():
        expanded[w] += weight
exp_norm = math.sqrt(sum(v * v for v in expanded.values())) or 1.0
exp_vec = {w: v / exp_norm for w, v in expanded.items()}
qe_ranked = query_inverted_index(exp_vec)
print("Stage 3 (After Query Expansion):", [(k, round(v, 3)) for k, v in qe_ranked])
# Stage 1 (Inverted-file shortlist): [('img_pagoda', 0.616), ('img_tower_lake', 0.522), ('img_temple', 0.301), ('img_tower_night', 0.218)]
# Stage 2 (Geometric re-ranking): [('img_tower_lake', 4, 0.522), ('img_pagoda', 2, 0.616), ('img_temple', 2, 0.301), ('img_tower_night', 1, 0.218)]
# Stage 3 (After Query Expansion): [('img_tower_lake', 0.872), ('img_tower_night', 0.648), ('img_pagoda', 0.538), ('img_temple', 0.263)]
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **The two-stage pipeline**: what the shortlist and the re-ranking stages do, and why (S3).
> - **GLDv2 facts**: size, tasks (retrieval and recognition), long tail, geographic bias (S4).
> - **Appearance challenges** with an example of each (S5–S7, S10–S11).
> - **Role of labelled data and the CNN** in the shortlist stage; why global features alone are not enough for re-ranking (S8–S9).
> - **Hybrid design**: CNN shortlist + local feature matching (S12).
> - Easy to confuse: **retrieval vs classification**; **same landmark ≠ overlapping view**.

## Common misconceptions and important distinctions

- **Landmark retrieval is not closed-set image classification.** Although training a CNN on labeled instances provides strong features (S8–S9), GLDv2 has 200k long-tailed classes where many local landmarks have only a few images (S4). Retrieval must match individual landmark *instances*—including rare or unseen ones—rather than merely picking a top-1 class label.
- **Global deep features alone do not solve fine-grained re-ranking.** Slide 9 asks whether deep features can be used for re-ranking, and slides 10–12 show why global representations are supplemented by **Local Feature Matching** (S12): global descriptors can confuse structurally similar categories (e.g., tower vs. pagoda on S3/S9), whereas local feature matching verifies spatial correspondence on the shortlist.
- **Same landmark label does not imply direct geometric overlap.** As shown by Teatro Español (architectural drawing, interior painting, audience photograph, S10) and Goryokaku (aerial fort views vs. cherry blossoms and playground scenes, S11), two relevant images of the same landmark can depict completely different views or modalities where neither raw local matching nor simple global similarity works alone.
- **Why 2 inliers is not enough under a 2D similarity check.** Any two non-degenerate point correspondences define a 2D similarity transform with zero residual on those two points, so false distractors with 2 or more accidental word matches always score at least 2 inliers; meaningful geometric verification requires a higher minimum inlier threshold (e.g., $\ge 3$ or $\ge 4$).

## Summary

- An **Image Retrieval System** uses a two-stage pipeline: a fast **Database** lookup produces a **Shortlist (e.g., 100 images)**, and **Re-ranking** promotes true matches ahead of visually similar distractors (S3).
- **Google Landmarks Dataset v2 (GLDv2)** contains **5M images** across **200k distinct instance labels**, plus a **118k-image test set** annotated for both retrieval and recognition, with an extreme **long-tailed class distribution** and geographic concentration in Europe and North America (S4).
- Landmark retrieval must handle large **viewpoint, lighting, and orientation changes** (Trevi Fountain, S5), **day–night shifts and monochrome prints** (Palazzo delle Esposizioni, S6), **seasonal and weather changes** (All Saints church, S7), **cross-modality/interior depictions** (Teatro Español, S10), and **high intra-landmark diversity** (Goryokaku, S11).
- Labeled training data enables training a **CNN** (`Category` / deep representation) to retrieve the shortlist (S8–S9), while **Local Feature Matching** provides accurate instance-level re-ranking on the shortlist (S12).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **landmark retrieval** | finding photos of the same building or place as the query |
| **instance-level retrieval** | finding the same object, not just the same kind of object |
| **shortlist** | the small set of candidates returned by the fast first stage |
| **re-ranking** | reordering the shortlist with a slower, more accurate check |
| **geometric verification** | checking that matched keypoints agree with one transformation (e.g. RANSAC) |
| **GLDv2** | Google Landmarks Dataset v2: about 5M images, 200k landmarks |
| **long-tailed distribution** | a few classes have many images, most classes have very few |
| **distractor** | an image that looks similar but shows a different place |
| **global feature (CNN)** | one vector for the whole image, produced by a neural network |

## Review questions

1. In Slide 3's Image Retrieval System diagram, why does the Shortlist contain non-matching buildings (a pagoda and a circular temple pavilion), and what is the role of Re-ranking?
2. State the key statistics of Google Landmarks Dataset v2 (GLDv2): total images, distinct instance labels, test set size, and the two tasks supported (S4).
3. What does GLDv2's Figure 1 reveal about the class frequency distribution, and why does that create a challenge for naive classifiers (S4)?
4. Give three distinct visual challenges illustrated by the Trevi Fountain (S5), Palazzo delle Esposizioni (S6), and All Saints church (S7) examples.
5. Why are Teatro Español (S10) and Goryokaku (S11) particularly challenging even for systems equipped with local feature matching?
6. Explain the two-stage architecture in Slide 12: what does the CNN do, what does Local Feature Matching do, and why aren't local features run directly against all 5M database images?

> [!question]- Short answers
> 1. Fast first-stage retrieval matches coarse global appearance, so visually similar vertical structures enter the shortlist (e.g., top 100 images). Re-ranking applies a finer comparison (such as local feature matching) to promote true views of the queried tower above distractors.
> 2. GLDv2 has **5M images**, **200k distinct instance labels**, and a **118k-image test set** with ground truth for both **retrieval** and **recognition**.
> 3. The distribution is heavily **long-tailed**: a few famous landmarks have $10^3$–$10^4$ images, while most of the 200k classes are lesser-known local landmarks with fewer than 10 images. Naive classifiers struggle on classes with very few training samples or unseen test instances.
> 4. Viewpoint and 90-degree orientation changes plus tourist occlusions (Trevi Fountain, S5); extreme day–night lighting changes and monochrome architectural prints vs. photos (Palazzo delle Esposizioni, S6); seasonal foliage/snow changes and camera distance variations (All Saints church, S7).
> 5. Teatro Español includes architectural drawings, interior paintings, and historical photos of audience members, while Goryokaku mixes aerial fort views with close-up cherry blossoms and playground details—pairs that share little or no co-visible surface geometry for local keypoints to match.
> 6. The **CNN** maps the query and database images to compact category/deep representations to retrieve a small **Shortlist (e.g., 100 images)** quickly. **Local Feature Matching** then verifies fine-grained correspondences only between the query and those shortlisted candidates, avoiding the prohibitive cost of matching local keypoints against all 5M images.

## References

- Lecture slides: `w5-Landmark Retrieval (local teaching source)` (slides 1–12), Information Retrieval Introduction to Information Retrieval (private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Session S10, mapped by deck title; private).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (`https://szeliski.org/Book/`, cited on S2).
- Tobias Weyand, Andre Araujo, Bingyi Cao, and Jack Sim, "Google Landmarks Dataset v2 — A Large-Scale Benchmark for Instance-Level Recognition and Retrieval", *CVPR* 2020 (dataset benchmark presented on S4–S7, S10–S11).

Previous: [[Library/information-retrieval/feature-matching|Lecture 5.1]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
