---
title: Lecture 5.1 — Feature Matching
note_id: information-retrieval-feature-matching
lang: en
type: article
order: 51
sources:
  - w5-Feature Matching (local teaching source) (slides 1–41)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Richard Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022 (cited on slide 2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - feature-matching
  - nndr
  - homography
  - dlt
  - ransac
  - image-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w5-Feature Matching (local teaching source)` (slides 1–41; curriculum inspired and adapted from Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022, **S2**). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** contain explanations, worked calculations, textbook comparisons, and runnable Python code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Syllabus context.** Session S10 ("Image Retrieval Systems", inferred from the deck title; syllabus §5), following [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]].
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

[[Library/information-retrieval/local-features|Lecture 3.1]] found keypoints and SIFT descriptors in each image. This lecture answers the next question: which keypoint in image A is the same physical point as which keypoint in image B? Naively taking the closest descriptor fails on repeated patterns such as windows or tiles, so we use the **ratio test (NNDR)**; we measure how good a matcher is with **ROC curves**; we speed up the search with approximate nearest-neighbour structures; and, because some wrong matches always survive, we fit a geometric model (a **homography**) with **RANSAC**, which keeps only the matches that agree with each other. The result is a reliable check that two photos show the same object, which [[Library/information-retrieval/landmark-retrieval|Lecture 5.2]] uses to re-rank search results.

Once an image retrieval or vision system detects local keypoints and extracts invariant descriptors (such as SIFT), the central problem becomes **matching features across two images** and **verifying that the resulting correspondences are geometrically consistent**. Even well-designed descriptors produce ambiguous matches on repetitive textures and false matches ("outliers") under viewpoint, illumination, or clutter changes.

This lecture traces the complete feature-matching and geometric-verification pipeline: local feature motivation and exhaustive descriptor comparison; Sum of Squared Differences (SSD) vs. the Nearest Neighbor Distance Ratio (NNDR); threshold evaluation via True/False Positives and ROC curves; scalable approximate nearest-neighbor search (K-D trees, Best-Bin-First, hierarchical $k$-means trees, FLANN, and FAISS); 2D homography modeling and Direct Linear Transform (DLT); robust outlier rejection with RANSAC (for line fitting, 2D translation, and homographies, plus an OpenCV walkthrough); and real-world applications from 3D reconstruction to content-based web image search.

**Learning objectives.** After this lecture you should be able to:

- explain why local feature descriptors (e.g., SIFT) enable matching across viewpoint and appearance variations, and why exhaustive SSD matching suffers from ambiguity on repetitive structures;
- compute and interpret the **Nearest Neighbor Distance Ratio (NNDR)** and explain why small NNDR indicates a reliable match;
- construct and interpret **ROC curves** ($\mathrm{TPR}$ vs. $\mathrm{FPR}$) as a matcher distance threshold varies;
- contrast exact **K-D tree** search (and its $>20$-D limitation) with **Best-Bin-First**, **hierarchical $k$-means trees**, **FLANN**, and **FAISS**;
- formulate a 2D **homography** ($3 \times 3$ matrix) and compute it from $\ge 4$ point correspondences using **Direct Linear Transform (DLT)** and SVD;
- trace **RANSAC** for line fitting, 2D translation alignment, and homography estimation, including final least-squares refinement over all inliers.

**Roadmap.**

1. Why local features, and exhaustive matching (§1).
2. Measuring descriptor distance: SSD and the ratio test (§2).
3. Evaluating a matcher: true and false positives, ROC curves (§3).
4. Matching strategies and fast nearest-neighbour search (§4).
5. The homography and how to compute it with DLT (§5).
6. Removing wrong matches with RANSAC (§6).
7. Applications: object matching, panoramas, AR, image search (§7).
8. Python code for NNDR, ROC and RANSAC (§8, supplementary).

**Before you start:** [[Library/information-retrieval/local-features|Lecture 3.1]] (keypoints and SIFT). You need the squared distance between two vectors and a 3×3 matrix times a vector.

## 1. Motivation and local feature matching

### 1.1 Why local features?

(S1–S5)

The deck opens by citing Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022, as the curriculum inspiration (S1–S2). The motivating task is **image matching** (S3):

- Given two photographs taken by two different tourists (illustrated by two views of the Trevi Fountain under different viewpoints, crops, and lighting), *how can we determine that both pictures depict the same tourist spot?* (S3).
- Global image statistics fail under viewpoint shifts, partial occlusion, or background clutter, whereas **local features**—such as **SIFT (Scale Invariant Feature Transform)**—describe small, repeatable neighborhoods around detected keypoints (S4).
- Slide 4 illustrates the SIFT descriptor pipeline: oriented keypoints detected across an image are cropped into normalized oriented patches, represented by Gaussian-weighted $16 \times 16$ image gradients, and aggregated into a $4 \times 4$ array of 8-bin orientation histograms (the keypoint descriptor) (S4).
- Slide 5 illustrates local patch matching directly: a circular/oriented feature on the *Multiple View Geometry* book cover matches the corresponding local patch on the same book lying rotated and scaled inside a cluttered tabletop scene (S5).

### 1.2 Exhaustive feature matching

(S6)

Given a feature descriptor in image $I_1$, finding its best match in image $I_2$ proceeds in two conceptual steps (S6):

1. Define a **distance function** that compares two descriptors.
2. Test **all** the features in $I_2$ and find the one with the **minimum distance** (**exhaustive search**).

Slide 6 illustrates this challenge using a white picket fence: a single selected patch on one picket in $I_1$ resembles many repeating pickets (as well as other rectangular structures) across $I_2$, foreshadowing why raw descriptor similarity alone can be ambiguous (S6).

## 2. Feature distance: SSD vs. ratio distance

(S7–S8)

How should we define the difference between two feature descriptors $f_1$ and $f_2$? (S7–S8):

- **Simple approach — $\mathrm{SSD}(f_1, f_2)$** (S7): compute the **Sum of Squared Differences** between corresponding entries of the two descriptor vectors. However, SSD can give low (seemingly good) scores to **very ambiguous (bad) matches**—for example, matching a picket feature $f_1$ in $I_1$ to the wrong picket $f_2$ in $I_2$ because repeating pickets look nearly identical (S7).
- **Better approach — ratio distance** (S8): compare the best SSD match $f_2$ to the **second-best** SSD match $f_2'$ in $I_2$:

$$
\text{ratio distance} = \frac{\mathrm{SSD}(f_1, f_2)}{\mathrm{SSD}(f_1, f_2')}
$$

where $f_2$ is the best SSD match to $f_1$ in $I_2$ and $f_2'$ is the second-best SSD match to $f_1$ in $I_2$ (S8).

> [!note] Supplementary — Clarifying the wording on Slide 8
> Slide 8 contains the bullet *"Give small values for ambiguous matches"*, which appears to be a slide slip when read alongside the picket-fence diagram and Slide 12. Mathematically, when a match is **ambiguous** (like two nearly identical fence pickets $f_2$ and $f_2'$), $\mathrm{SSD}(f_1, f_2) \approx \mathrm{SSD}(f_1, f_2')$, so the ratio is **large** (close to $1$). Conversely, when the nearest neighbor is **distinctive / unambiguous**, $\mathrm{SSD}(f_1, f_2) \ll \mathrm{SSD}(f_1, f_2')$, so the ratio is **small**. Slide 12 confirms the intended rule explicitly: *"If NNDR is small, nearest neighbor is a good match."*
>
> **Worked numerical example.** Suppose query descriptor $f_1$ has $\mathrm{SSD}(f_1, f_2) = 0.0010$ to its nearest neighbor:
> - On a **distinctive** landmark patch where the second-best patch has $\mathrm{SSD}(f_1, f_2') = 0.6100$, the ratio is $0.0010 / 0.6100 \approx 0.002 \ll 0.7$ (accepted).
> - On a **repetitive** fence picket where the second-best picket has $\mathrm{SSD}(f_1, f_2') = 0.0012$, the ratio is $0.0010 / 0.0012 \approx 0.833 \ge 0.7$ (rejected as ambiguous).

> [!question]- Check yourself — the ratio test
> A query descriptor has SSD 20 to its nearest neighbour and 50 to the second nearest. What is the NNDR, and is the match kept with a threshold of 0.7? *20/50 = 0.4 < 0.7: kept, because the best match is clearly better than the runner-up. With 45 and 50 the ratio is 0.9: rejected as ambiguous (S8, S12).*

## 3. Evaluating a feature matcher

### 3.1 Fixed thresholds, true positives, and false positives

(S9–S10)

To evaluate how well a feature matcher performs (S9), consider candidate correspondences between the two Trevi Fountain images labeled with their feature distances: **$50$**, **$75$**, and **$200$** (S9–S10). Inspecting ground truth reveals that distances $50$ and $75$ correspond to **true matches**, whereas distance $200$ is a **false match** connecting unrelated regions (S10).

Using a fixed distance threshold creates an inherent trade-off (S10):

- **True positives (TP):** number of detected matches that are correct. Raising the distance threshold increases true positives (captures more true matches), whereas lowering it can miss valid matches.
- **False positives (FP):** number of detected matches that are incorrect. Lowering the threshold minimizes false positives, whereas raising it admits false matches like the pair at distance $200$.

### 3.2 ROC curves

(S11)

Instead of picking one arbitrary threshold, matcher performance across **all** thresholds is summarized by a **Receiver Operating Characteristic (ROC) curve** (S11), plotting two normalized rates:

$$
\text{true positive rate (TPR)} = \frac{\text{\# true positives}}{\text{\# matching features (positives)}}
$$

$$
\text{false positive rate (FPR)} = \frac{\text{\# false positives}}{\text{\# unmatched features (negatives)}}
$$

Slide 11 illustrates first a single operating point at $(\mathrm{FPR} = 0.1,\ \mathrm{TPR} = 0.7)$ well above the $y = x$ diagonal (random chance), and then the full green ROC curve connecting $(0, 0)$ through $(0.1, 0.7)$ up to $(1, 1)$ as the distance threshold relaxes from $0$ to $\infty$ (S11).

> [!note] Supplementary — ROC curves vs. Precision–Recall curves
> In [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]], document retrieval was evaluated using **Precision–Recall (PR)** curves rather than ROC curves. Both vary a score/distance threshold:
> - **ROC** plots $\mathrm{TPR}$ ($= \text{Recall}$) against $\mathrm{FPR} = FP / (FP + TN)$, normalizing true matches and false matches by their respective ground-truth populations.
> - **Precision–Recall** plots $\text{Precision} = TP / (TP + FP)$ against $\text{Recall} = TP / (TP + FN)$, ignoring $TN$ completely.
>
> For a feature matcher evaluated on a balanced benchmark pair of keypoints, ROC is standard (Szeliski, Ch. 7, §7.1.3). When unmatched negative pairs vastly outnumber true correspondences (e.g., all-pairs matching across large image databases), Precision–Recall curves are often preferred because huge $TN$ counts keep $\mathrm{FPR}$ tiny even when many false matches appear.
>
> **Worked threshold sweep.** Extending the Trevi Fountain example (S10) with $4$ true matches at distances $\{50, 75, 110, 160\}$ and $3$ unmatched pairs at $\{130, 200, 240\}$:
> - At threshold $t = 110$: $TP = 3, FP = 0 \implies (\mathrm{FPR}, \mathrm{TPR}) = (0.00, 0.75)$.
> - At threshold $t = 160$: $TP = 4, FP = 1 \implies (\mathrm{FPR}, \mathrm{TPR}) = (0.33, 1.00)$.
> - At threshold $t = 240$: $TP = 4, FP = 3 \implies (\mathrm{FPR}, \mathrm{TPR}) = (1.00, 1.00)$.

> [!question]- Check yourself — evaluating a matcher
> Define TPR and FPR. What does one point of an ROC curve represent? *TPR = TP / (TP + FN), the fraction of true matches accepted; FPR = FP / (FP + TN), the fraction of false matches accepted. Each point is one distance threshold; sweeping the threshold draws the curve (S9–S11).*

## 4. Matching strategies, fast nearest-neighbor search, and outliers

### 4.1 Three feature matching strategies

(S12)

Slide 12 summarizes three decision strategies for selecting matches from descriptor distances (S12):

1. **Threshold match:** return all feature vectors with distance smaller than a threshold.
2. **Nearest neighbor:** return the single feature vector with the smallest distance.
3. **Nearest neighbor distance ratio (NNDR):**

$$
\mathrm{NNDR} = \frac{\mathrm{SSD}(f_1, f_2)}{\mathrm{SSD}(f_1, f_2')}
$$

If **NNDR is small**, the nearest neighbor $f_2$ is a good (distinctive) match (S12).

### 4.2 Efficient nearest-neighbor search and remaining outliers

(S13–S15)

Exhaustive nearest-neighbor search is computationally expensive when images contain thousands of keypoints (or databases contain millions of descriptors) (S13). The lecture lists three families of faster algorithms/libraries (S13):

- **Multi-dimensional search trees (K-D Trees & Best-Bin-First search):** partitions descriptor space recursively along coordinate axes. However, the slide notes explicitly that **a K-D tree is not more efficient than exhaustive search for large dimensionality, e.g., $> 20$** (S13).
- **Hierarchical $k$-means tree:** recursively clusters descriptors into $k$ subtrees (S13).
- **Approximate nearest neighbor (ANN) libraries:** **FLANN** (Fast Library for Approximate Nearest Neighbors) and **FAISS** (Facebook AI Similarity Search) (S13).

Even with fast approximate matching and NNDR filtering, a fundamental tension remains between **distinctiveness and invariance** (S13):

> **Problem:** Even when picking the best match, feature matching still produces **lots (and lots) of wrong matches — "outliers"** (S13).

Slides 14–15 illustrate this on a two-camera hallway pair (`Camera A`, `Camera B`) (S14–S15):

- **Red points:** points without a "good" match in the other image, as measured by NNDR (S14–S15).
- **Blue points:** points that *passed* NNDR (had a "good" ratio score), yet the match was **wrong**—connecting two points that did not actually correspond in the 3D scene (S14–S15).
- **Yellow points:** truly **correct** matches, which align the two hallway views into a consistent panorama (bottom of S15).

> [!note] Supplementary — Why exact K-D trees degrade in $>20$ dimensions, and other ANN families
> Standard SIFT descriptors have $D = 128$ dimensions (far above $20$). In high-dimensional spaces, a query point's distance to its nearest neighbor approaches its distance to many points, so an exact K-D tree search hypersphere intersects almost every axis-aligned split box and degrades to scanning nearly all $O(N)$ points.
> - **Best-Bin-First (BBF)** (Beis & Lowe, 1997) modifies K-D tree search by maintaining a priority queue of unexplored branches ordered by distance to their splitting hyperplanes and stopping after a fixed budget of leaf checks (matching `checks = 50` in FLANN on S34).
> - **Hierarchical $k$-means trees** (as in Vocabulary Trees / FLANN) cluster along the actual data manifold rather than coordinate axes.
> - In large-scale image retrieval systems, **Locality-Sensitive Hashing (LSH)** and inverted/PQ indexes (as used in FAISS) offer complementary ANN indexing when exact distances are not required before geometric verification.

> [!question]- Check yourself — fast search
> Why not use an exact K-D tree for 128-D SIFT descriptors? *Exact K-D trees lose their advantage above about 20 dimensions; approximate methods (Best-Bin-First, hierarchical $k$-means trees, FLANN, FAISS) are used instead (S13).*

## 5. Homography estimation and Direct Linear Transform (DLT)

### 5.1 2D Homography

(S16)

To separate true correspondences from wrong ("blue") outliers, we need a **geometric model** relating the two views (S16). A **homography** is a projective transformation represented by a **$3 \times 3$ matrix** $H$ that maps points in one image to their corresponding points in the other image (S16):

- Geometrically, a homography applies when two cameras observe a **planar surface** or undergo **pure camera rotation** around the optical center (illustrated on S16 by Camera A, Camera B, and a tilted square grid warped into a perspective quadrilateral) (S16).

### 5.2 Direct Linear Transform (DLT)

(S17)

In homogeneous coordinates, a homography relates corresponding points $x_i = (x_i, y_i, 1)^T$ and $x_i' = (x_i', y_i', 1)^T$ up to an unknown scale factor: $x' = H x$ (or $x' \propto H x$), which is equivalent to the cross-product condition (S17):

$$
x_i' = H x_i, \quad i \in \{1, \dots, n\} \qquad \Longrightarrow \qquad x_i' \times H x_i = 0
$$

The **Direct Linear Transform (DLT)** algorithm computes $H$ as follows (S17):

1. Get **at least $4$ point correspondences** between two views.
2. For each point correspondence $(x_i, y_i) \leftrightarrow (x_i', y_i')$, construct a partial **$2 \times 9$ matrix $A_i$**.
3. Assemble the full matrix $A$ of shape **$8 \times 9$** (for $4$ points) or **$2n \times 9$** (for $n \ge 4$ points).
4. Apply **Singular Value Decomposition (SVD)**:

$$
A = U D V^T
$$

5. Assuming the singular values on the diagonal of $D$ are sorted in **descending order**, the **last column of $V$** is the solution vector $h$ ($9 \times 1$). Reshape $h$ into the $3 \times 3$ matrix $H$ (S17).

Explicitly, for $4$ point correspondences, the homogeneous linear system $A h = 0$ on Slide 17 is written as (S17):

$$
\begin{bmatrix}
-x_1 & -y_1 & -1 & 0 & 0 & 0 & x_1 x_1' & y_1 x_1' & x_1' \\
0 & 0 & 0 & -x_1 & -y_1 & -1 & x_1 y_1' & y_1 y_1' & y_1' \\
-x_2 & -y_2 & -1 & 0 & 0 & 0 & x_2 x_2' & y_2 x_2' & x_2' \\
0 & 0 & 0 & -x_2 & -y_2 & -1 & x_2 y_2' & y_2 y_2' & y_2' \\
-x_3 & -y_3 & -1 & 0 & 0 & 0 & x_3 x_3' & y_3 x_3' & x_3' \\
0 & 0 & 0 & -x_3 & -y_3 & -1 & x_3 y_3' & y_3 y_3' & y_3' \\
-x_4 & -y_4 & -1 & 0 & 0 & 0 & x_4 x_4' & y_4 x_4' & x_4' \\
0 & 0 & 0 & -x_4 & -y_4 & -1 & x_4 y_4' & y_4 y_4' & y_4'
\end{bmatrix}
\begin{bmatrix}
h_1 \\ h_2 \\ h_3 \\ h_4 \\ h_5 \\ h_6 \\ h_7 \\ h_8 \\ h_9
\end{bmatrix}
= 0
\quad \Longrightarrow \quad
H =
\begin{bmatrix}
h_1 & h_2 & h_3 \\
h_4 & h_5 & h_6 \\
h_7 & h_8 & h_9
\end{bmatrix}
$$

> [!note] Supplementary — Degrees of freedom and Normalized DLT
> - **Why 4 points?** A $3 \times 3$ matrix $H$ has $9$ entries, but since $H$ and $\lambda H$ ($\lambda \ne 0$) produce the exact same homogeneous projection, $H$ has **$8$ degrees of freedom**. Each point correspondence contributes $2$ linearly independent rows to $A$ (the third cross-product row is a linear combination of the first two), so **$4$ non-collinear correspondences** give $8$ equations—the minimal set needed to solve for $H$ up to scale.
> - **Why SVD minimizes algebraic error:** Since $A h = 0$ may be noisy when $n > 4$, SVD finds the unit vector $h$ ($\|h\|_2 = 1$) minimizing $\|A h\|_2$, which is the right singular vector corresponding to the smallest singular value $\sigma_9$ (the last column of $V$).
> - **Normalized DLT (Hartley, 1997):** Raw pixel coordinates (e.g., $x, y \sim 10^3$) make $x_i x_i' \sim 10^6$ while $-1$ is $O(1)$, causing poor numerical conditioning in $A$. Before SVD, practical DLT (as implemented in Section 8) translates and scales each point set so its centroid is $(0, 0)$ and mean distance from the origin is $\sqrt{2}$, computes $\tilde{H}$ on normalized coordinates, and denormalizes via $H = T_2^{-1} \tilde{H} T_1$.

### 5.3 Homography applications: rectification and augmented reality

(S18–S20)

Slides 18–20 show two classic applications of homography transformations (S18–S20):

- **Perspective removal / correction** (S18, credited to Hartley & Zisserman): mapping the four corners of a tilted brick building facade onto an upright rectangle rectifies the facade into a fronto-parallel view.
- **Camera pose estimation from coplanar points for augmented reality (AR)** (S19–S20): detecting coplanar checkerboard corners or a square fiducial marker lets a system recover the planar homography / camera pose and overlay a 3D virtual character anchored onto the marker surface in live video.

> [!question]- Check yourself — homography
> How many unknowns does a homography have, and how many point correspondences are needed? *A 3×3 matrix defined up to scale has 8 degrees of freedom; each correspondence gives 2 equations, so at least 4 correspondences (S16–S17).* Why is DLT alone not enough? *It uses every correspondence, so a single bad match can ruin $H$ (S17, S21).*

## 6. Outlier rejection with RANSAC

### 6.1 Feature-space outlier rejection and the RANSAC voting principle

(S21–S23)

Returning to the hallway example (S21): *Can we simply compute $H$ directly from all surviving ("blue") points using DLT?* **No!** Least-squares / SVD DLT is highly sensitive to gross errors, and too many outliers remain (S21).

**RANSAC (RANdom SAmple Consensus)**, introduced by Fischler & Bolles (1981), solves this via a **voting scheme** (S22–S23):

- **Core idea:** Do not let all samples participate in fitting the initial hypothesis; instead, let **only a minimal random subset of points** propose a model, and let the remaining points vote on whether they agree with it (S22).
- **General RANSAC algorithm** (S23):
  1. **Sample** (randomly) the minimal number of points required to fit the model.
  2. **Solve** for the model parameters using those sampled points.
  3. **Score** the model by the number/fraction of **inliers** within a preset distance threshold of the model.
  - **Repeat** steps 1–3 until the best model is found with high confidence (S23).

### 6.2 Line-fitting and 2D translation walkthroughs

(S24–S32)

Slides 24–27 walk through RANSAC on a **2D line-fitting** example (S24–S27):

- **Minimal sample (`#=2`):** pick $2$ random points (shown in green) (S24).
- **Solve:** fit the line passing through those $2$ green points (S25).
- **Score:** count all points lying within a perpendicular tolerance band $\pm \delta$ around the line (shown in blue); the first sample scores $N_I = 6$ inliers (S26).
- **Repeat:** drawing a new pair of green points aligns with the dominant linear cluster and increases the consensus set to $N_I = 14$ inliers (S27).

Slides 28–32 illustrate the exact same principle for **2D translation image alignment** on an outdoor building pair (S28–S32):

- A 2D translation $(t_x, t_y)$ requires only **one correspondence** (`#=1`, green arrow) (S28).
- In the first trial, the green outlier correspondence agrees with only $1$ other vector (**$2$ inliers**) (S29).
- Sampling a true building correspondence yields **$5$ inliers** (the green arrow plus $4$ consistent yellow arrows) (S30–S31).
- Finally, outliers (red arrows) are discarded and the system computes the **average translation vector over all inliers** (blue/green arrows) (S32).

### 6.3 RANSAC for homography estimation and OpenCV pipeline

(S33–S35)

To estimate a **$3 \times 3$ homography matrix $H$** with RANSAC (S33):

```mermaid
flowchart TD
    A["Candidate matches from NNDR"] --> B["1. Randomly sample 4 feature pairs"]
    B --> C["2. Compute exact H using DLT"]
    C --> D["3. Count inliers: SSD(p'_i, H p_i) < eps"]
    D --> E{"Largest inlier count?"}
    E -- Yes --> F["Update best H and inlier set"]
    E -- No --> G{"More iterations?"}
    F --> G
    G -- Yes --> B
    G -- No --> H["Re-compute least-squares H on all inliers"]
```

1. **RANSAC loop** (S33):
   1. Select **four feature pairs** at random.
   2. Compute homography $H$ (exactly) using **Direct Linear Transform (DLT)**.
   3. Compute inliers where $\mathrm{SSD}(p_i', H p_i) < \epsilon$.
   4. Keep $H$ if it achieves the **largest number of inliers** seen so far.
2. **Final refinement:** re-compute a **least-squares $H$ estimate on all of the inliers** (S33).

> [!note] Supplementary — Choosing the number of RANSAC iterations
> Suppose the true fraction of inliers among candidate matches is $w \in (0, 1)$, and each minimal hypothesis requires $s$ correspondences ($s = 1$ for translation, $s = 2$ for a 2D line, $s = 4$ for a homography). The probability that a single random sample of size $s$ is completely outlier-free is $w^s$, so the probability that $N$ independent samples all contain at least one outlier is $(1 - w^s)^N$. Requiring this failure probability to be below $1 - p$ (for desired success confidence $p$, e.g., $p = 0.99$) yields:
> $$
> N = \left\lceil \frac{\log(1 - p)}{\log(1 - w^s)} \right\rceil
> $$
> For example, with $50\%$ inliers ($w = 0.5$) and $p = 0.99$: 2D translation ($s = 1$) needs only $N = \lceil \log(0.01)/\log(0.5) \rceil = 7$ trials, whereas homography ($s = 4$) needs $N = \lceil \log(0.01)/\log(1 - 0.0625) \rceil = 72$ trials. Note also that **Generalized Hough Transform** clustering (quantizing scale, orientation, and translation votes in a pose histogram, as in Lowe's SIFT object recognition) is an alternative voting scheme when multiple objects or high outlier rates make pure minimal sampling expensive.

**OpenCV implementation walkthrough (S34–S35).** Slides 34–35 present the end-to-end Python/OpenCV pipeline combining SIFT, FLANN K-D tree ANN search, Lowe's NNDR test, and RANSAC homography estimation (non-runnable reference snippet matching S34–S35):

```text
sift = cv2.SIFT_create()
kp1, des1 = sift.detectAndCompute(img1, None)
kp2, des2 = sift.detectAndCompute(img2, None)

FLANN_INDEX_KDTREE = 0
index_params = dict(algorithm=FLANN_INDEX_KDTREE, trees=5)
search_params = dict(checks=50)
flann = cv2.FlannBasedMatcher(index_params, search_params)
matches = flann.knnMatch(des1, des2, k=2)

good = []
for m, n in matches:
    if m.distance < 0.7 * n.distance:
        good.append(m)

MIN_MATCH_COUNT = 10
if len(good) > MIN_MATCH_COUNT:
    src_pts = np.float32([kp1[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst_pts = np.float32([kp2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    M, mask = cv2.findHomography(src_pts, dst_pts, cv.RANSAC, 5.0)
    matchesMask = mask.ravel().tolist()
    h, w = img1.shape
    pts = np.float32([[0, 0], [0, h - 1], [w - 1, h - 1], [w - 1, 0]]).reshape(-1, 1, 2)
    dst = cv2.perspectiveTransform(pts, M)
    img2 = cv2.polylines(img2, [np.int32(dst)], True, 255, 3, cv.LINE_AA)

draw_params = dict(matchColor=(0, 255, 0), singlePointColor=None,
                   matchesMask=matchesMask, flags=2)
img3 = cv2.drawMatches(img1, kp1, img2, kp2, good, None, **draw_params)
```

- **Descriptor extraction & ANN matching (S34):** `cv2.SIFT_create()` detects keypoints and computes 128-D descriptors; `FlannBasedMatcher` uses `trees = 5` randomized K-D trees and `checks = 50` leaf visits to retrieve the $k = 2$ nearest neighbors `(m, n)` for each query descriptor; Lowe's ratio test keeps matches with `m.distance < 0.7 * n.distance`.
- **Geometric verification & localization (S35):** if at least `MIN_MATCH_COUNT = 10` matches survive NNDR, `cv2.findHomography(..., cv.RANSAC, 5.0)` estimates the $3 \times 3$ homography `M` with a $5.0$-pixel reprojection error threshold and returns the binary inlier mask `mask`. Transforming the four corners of `img1` with `cv2.perspectiveTransform` outlines the detected object (the *Bastoncini* box) inside the cluttered target scene, and `cv2.drawMatches` draws only the green RANSAC inliers (S35).

> [!question]- Check yourself — RANSAC
> List the RANSAC loop. *Pick a minimal random sample (2 points for a line, 1 match for a translation, 4 for a homography); fit the model; count the inliers within a tolerance; keep the model with the most inliers; finally refit on all its inliers with least squares (S21–S35).*

## 7. Object matching and real-world applications

(S36–S41)

With descriptor matching (NNDR) and geometric verification (RANSAC), local features power a wide range of vision and image retrieval applications (S36–S41):

- **SIFT matching object pieces** (S36): matching individual cropped object parts (orange, yellow, red, green patches) against a wide scene correctly localizes each part with its own oriented bounding box despite scale changes and background clutter.
- **Dense city 3D reconstruction / Structure from Motion (SfM)** (S37): recovering 3D point clouds and camera poses from large collections of tourist photographs.
- **Content-based web image search** (S37): reverse image search (illustrated by querying a photo of the Leshan Giant Buddha to retrieve visually similar web images and encyclopedic metadata).
- **Detecting objects in crowded scenes** (S38): matching a database of known objects (e.g., a toy train, frog, etc.) into a heavily occluded, cluttered tabletop scene.
- **Real-time object tracking under occlusion and motion blur** (S39): illustrated with ORB-SLAM2 / 3D bounding-box pose tracking of an object on a desk.
- **Image mosaicing into panoramas** (S40): stitching sequential overlapping frames (a snowboarder's descent down a slope) into a single wide panorama.
- **Mobile augmented reality & real-time pedestrian detection** (S41): overlaying street-level place labels in mobile AR and detecting/estimating distances to vehicles and pedestrians in urban driving scenes.

## 8. Supplementary — Runnable Python implementation (NNDR, ROC, and RANSAC)

The self-contained Python script below (standard library only) implements:

1. **SSD and NNDR matching** comparing a distinctive match against an ambiguous repetitive-fence match (S7–S8, S12, S34);
2. **ROC point calculation** $(\mathrm{FPR}, \mathrm{TPR})$ across sorted match-distance thresholds (S10–S11);
3. **2D translation RANSAC** with averaging over all inliers (S28–S32);
4. **Normalized DLT + RANSAC homography estimation** with final least-squares DLT refinement over all inliers (S17, S33).

```python
import math
import random


def ssd(a, b):
    """Sum of squared differences between two vectors (slide 7)."""
    return sum((x - y) ** 2 for x, y in zip(a, b))


def nndr_match(query, gallery, ratio_thresh=0.7):
    """Nearest Neighbor Distance Ratio test (slides 8, 12, 34)."""
    dists = sorted((ssd(query, g), idx) for idx, g in enumerate(gallery))
    d1, best_idx = dists[0]
    d2, _ = dists[1]
    ratio = d1 / d2 if d2 > 0 else 0.0
    return best_idx, d1, d2, ratio, ratio < ratio_thresh


def roc_points(scored_matches):
    """Compute (FPR, TPR) points across sorted score thresholds (slide 11)."""
    positives = sum(1 for _, is_pos in scored_matches if is_pos)
    negatives = len(scored_matches) - positives
    pts = [(0.0, 0.0)]
    for t in sorted({s for s, _ in scored_matches}):
        tp = sum(1 for s, is_pos in scored_matches if is_pos and s <= t)
        fp = sum(1 for s, is_pos in scored_matches if not is_pos and s <= t)
        pts.append((round(fp / negatives, 2), round(tp / positives, 2)))
    return pts


def jacobi_smallest_eigvec(ata):
    """Unit eigenvector of symmetric matrix ata with smallest eigenvalue."""
    n = len(ata)
    a = [row[:] for row in ata]
    v = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    for _ in range(100):
        p, q, max_val = 0, 1, 0.0
        for i in range(n):
            for j in range(i + 1, n):
                if abs(a[i][j]) > max_val:
                    max_val = abs(a[i][j])
                    p, q = i, j
        if max_val < 1e-12:
            break
        diff = a[q][q] - a[p][p]
        theta = math.pi / 4.0 if abs(diff) < 1e-15 else 0.5 * math.atan2(2.0 * a[p][q], diff)
        c, s = math.cos(theta), math.sin(theta)
        app, aqq, apq = a[p][p], a[q][q], a[p][q]
        a[p][p] = c * c * app - 2.0 * s * c * apq + s * s * aqq
        a[q][q] = s * s * app + 2.0 * s * c * apq + c * c * aqq
        a[p][q] = a[q][p] = 0.0
        for k in range(n):
            if k != p and k != q:
                akp, akq = a[k][p], a[k][q]
                a[k][p] = a[p][k] = c * akp - s * akq
                a[k][q] = a[q][k] = s * akp + c * akq
        for k in range(n):
            vkp, vkq = v[k][p], v[k][q]
            v[k][p] = c * vkp - s * vkq
            v[k][q] = s * vkp + c * vkq
    min_col = min(range(n), key=lambda i: a[i][i])
    return [v[r][min_col] for r in range(n)]


def normalize_points(pts):
    mx = sum(x for x, _ in pts) / len(pts)
    my = sum(y for _, y in pts) / len(pts)
    mean_d = sum(math.hypot(x - mx, y - my) for x, y in pts) / len(pts)
    s = math.sqrt(2.0) / mean_d if mean_d > 1e-12 else 1.0
    T = [[s, 0.0, -s * mx], [0.0, s, -s * my], [0.0, 0.0, 1.0]]
    return [(s * (x - mx), s * (y - my)) for x, y in pts], T


def mat_mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]


def dlt_homography(src_pts, dst_pts):
    """Normalized DLT homography solver (slides 17, 33)."""
    s_norm, T1 = normalize_points(src_pts)
    d_norm, T2 = normalize_points(dst_pts)
    rows = []
    for (x, y), (xp, yp) in zip(s_norm, d_norm):
        rows.append([-x, -y, -1.0, 0.0, 0.0, 0.0, x * xp, y * xp, xp])
        rows.append([0.0, 0.0, 0.0, -x, -y, -1.0, x * yp, y * yp, yp])
    ata = [[sum(r[i] * r[j] for r in rows) for j in range(9)] for i in range(9)]
    h = jacobi_smallest_eigvec(ata)
    Hn = [h[0:3], h[3:6], h[6:9]]
    s2 = T2[0][0]
    T2_inv = [[1.0 / s2, 0.0, -T2[0][2] / s2], [0.0, 1.0 / s2, -T2[1][2] / s2], [0.0, 0.0, 1.0]]
    H = mat_mul(mat_mul(T2_inv, Hn), T1)
    if abs(H[2][2]) > 1e-12:
        H = [[v / H[2][2] for v in row] for row in H]
    return H


def project(H, pt):
    x, y = pt
    w = H[2][0] * x + H[2][1] * y + H[2][2]
    if abs(w) < 1e-12:
        return (1e9, 1e9)
    return ((H[0][0] * x + H[0][1] * y + H[0][2]) / w,
            (H[1][0] * x + H[1][1] * y + H[1][2]) / w)


# 1. NNDR comparison: distinctive vs. repetitive fence (slides 7-8, 12, 34)
q = [0.90, 0.10, 0.40, 0.20]
gallery_distinct = [[0.88, 0.12, 0.39, 0.21], [0.20, 0.80, 0.10, 0.70], [0.40, 0.50, 0.20, 0.60]]
gallery_fence = [[0.88, 0.12, 0.39, 0.21], [0.88, 0.12, 0.40, 0.22], [0.10, 0.90, 0.20, 0.80]]
_, d1a, d2a, ra, oka = nndr_match(q, gallery_distinct)
_, d1b, d2b, rb, okb = nndr_match(q, gallery_fence)
print(f"Distinctive: SSD1={d1a:.4f}, SSD2={d2a:.4f}, NNDR={ra:.3f}, accepted={oka}")
print(f"Repetitive : SSD1={d1b:.4f}, SSD2={d2b:.4f}, NNDR={rb:.3f}, accepted={okb}")

# 2. ROC curve sweep (slides 10-11)
scored = [(50, True), (75, True), (110, True), (130, False), (160, True), (200, False), (240, False)]
print("ROC (FPR, TPR):", roc_points(scored))

# 3. 2D translation RANSAC + average over inliers (slides 28-32)
rng = random.Random(42)
inliers_src = [(10, 20), (40, 30), (80, 50), (110, 90), (150, 40)]
trans_pairs = [(p, (p[0] + 120.0 + rng.uniform(-1, 1), p[1] - 15.0 + rng.uniform(-1, 1))) for p in inliers_src]
trans_pairs += [((20, 80), (300, 10)), ((60, 10), (5, 220)), ((130, 70), (20, 40))]
best_t_inl = []
for p1, p2 in trans_pairs:
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    inl = [(a, b) for a, b in trans_pairs if math.hypot((b[0] - a[0]) - dx, (b[1] - a[1]) - dy) < 5.0]
    if len(inl) > len(best_t_inl):
        best_t_inl = inl
avg_dx = sum(b[0] - a[0] for a, b in best_t_inl) / len(best_t_inl)
avg_dy = sum(b[1] - a[1] for a, b in best_t_inl) / len(best_t_inl)
print(f"Translation RANSAC: {len(best_t_inl)}/{len(trans_pairs)} inliers, avg=({avg_dx:.2f}, {avg_dy:.2f})")

# 4. Homography RANSAC + DLT least-squares refit (slides 17, 33)
H_true = [[1.1, 0.08, 25.0], [-0.05, 0.95, 12.0], [0.0005, -0.0003, 1.0]]
src_grid = [(0, 0), (100, 0), (100, 100), (0, 100), (50, 50), (20, 80)]
hom_pairs = [(p, project(H_true, p)) for p in src_grid] + [((10, 90), (310, 5)), ((85, 15), (12, 260)), ((40, 20), (290, 210))]
best_h_inl = []
for _ in range(40):
    sample = rng.sample(hom_pairs, 4)
    H_cand = dlt_homography([a for a, _ in sample], [b for _, b in sample])
    inl = [pair for pair in hom_pairs if ssd(pair[1], project(H_cand, pair[0])) < 4.0]
    if len(inl) > len(best_h_inl):
        best_h_inl = inl
H_est = dlt_homography([a for a, _ in best_h_inl], [b for _, b in best_h_inl])
print(f"Homography RANSAC: {len(best_h_inl)}/{len(hom_pairs)} inliers, row0={[round(v, 3) for v in H_est[0]]}")
# Distinctive: SSD1=0.0010, SSD2=0.6100, NNDR=0.002, accepted=True
# Repetitive : SSD1=0.0010, SSD2=0.0012, NNDR=0.833, accepted=False
# ROC (FPR, TPR): [(0.0, 0.0), (0.0, 0.25), (0.0, 0.5), (0.0, 0.75), (0.33, 0.75), (0.33, 1.0), (0.67, 1.0), (1.0, 1.0)]
# Translation RANSAC: 5/8 inliers, avg=(120.19, -15.58)
# Homography RANSAC: 6/9 inliers, row0=[1.1, 0.08, 25.0]
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Why SSD matching is ambiguous** on repeated structures, and **the ratio test (NNDR)**: compute it and say whether to accept (S6–S8, S12).
> - **TP, FP, TPR, FPR and ROC curves** (S9–S11).
> - **Matching strategies** (fixed threshold, nearest neighbour, NNDR) and **fast approximate search** (S12–S13).
> - **The homography**: 3×3, 8 degrees of freedom, at least 4 correspondences; the idea of **DLT** with SVD (S16–S17).
> - **RANSAC step by step** for a line, a translation and a homography; minimal sample sizes; final least-squares refit (S21–S35).
> - Easy to confuse: **small NNDR = reliable**; **passing NNDR ≠ geometric inlier**; **DLT vs RANSAC** (DLT fits, RANSAC removes outliers).

## Common misconceptions and important distinctions

- **Small NNDR means *distinctive*, not *ambiguous*.** Because $\mathrm{NNDR} = \mathrm{SSD}(f_1, f_2) / \mathrm{SSD}(f_1, f_2')$ divides the closest distance by the second-closest distance, a *small* ratio (e.g., $< 0.7$) means the best match is much closer than any runner-up (reliable match), whereas an ambiguous repetitive match gives a ratio near $1.0$ (S8, S12, S34).
- **Passing NNDR $\neq$ being a geometric inlier.** As shown in the hallway example (S14–S15, S21), "blue" points pass the descriptor-space NNDR check yet still connect unrelated 3D locations; geometric verification (RANSAC) is still required.
- **Exact K-D trees do not beat brute force in 128-D SIFT space.** Exact K-D trees lose efficiency above roughly $20$ dimensions (S13), which is why real systems use **Best-Bin-First**, **hierarchical $k$-means trees**, **FLANN**, or **FAISS** for approximate nearest-neighbor search.
- **DLT alone cannot handle outliers.** DLT minimizes algebraic error across *every* supplied correspondence via SVD (S17); even a single gross outlier can corrupt $H$, so DLT must be wrapped inside **RANSAC** and then refitted via least-squares on the final inlier set (S21, S33).
- **Minimal RANSAC sample size depends on the geometric model.** Fitting a 2D translation takes $1$ correspondence (S28), a 2D line takes $2$ points (S24), and a 2D homography takes $4$ correspondences (S17, S33).

## Summary

- Local descriptors such as SIFT enable image matching across viewpoint and illumination changes, but repetitive patterns cause raw SSD matching to accept ambiguous correspondences (S3–S7).
- **NNDR** ($\mathrm{SSD}(f_1, f_2) / \mathrm{SSD}(f_1, f_2')$) rejects ambiguous matches by requiring the nearest neighbor to be significantly closer than the second-nearest neighbor (S8, S12).
- Matcher thresholds trade off True Positives against False Positives, summarized across all thresholds by **ROC curves** ($\mathrm{TPR}$ vs. $\mathrm{FPR}$) (S9–S11).
- Scaling matching to large keypoint sets requires approximate nearest-neighbor structures (K-D trees with Best-Bin-First, hierarchical $k$-means trees, FLANN, FAISS), because exact K-D trees degrade beyond $\sim 20$ dimensions (S13).
- Even after NNDR, outliers remain (S13–S15). Modeling planar/rotational correspondences with a $3 \times 3$ **homography** via **DLT** ($\ge 4$ correspondences, SVD of $A$) inside **RANSAC** isolates geometric inliers and refines $H$ using least squares over all inliers (S16–S35), enabling object detection, SfM, tracking, panorama stitching, AR, and content-based web image search (S36–S41).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **correspondence / match** | a pair of keypoints believed to show the same physical point |
| **SSD** | sum of squared differences between two descriptors |
| **NNDR (ratio test)** | distance to the nearest neighbour divided by distance to the second nearest |
| **TPR / FPR** | fraction of true matches accepted / fraction of false matches accepted |
| **ROC curve** | TPR against FPR as the threshold changes |
| **K-D tree, FLANN, FAISS** | data structures and libraries for fast (approximate) nearest-neighbour search |
| **homography** | a 3×3 matrix mapping points of one plane view to another view |
| **DLT** | Direct Linear Transform: solve for the homography from correspondences with SVD |
| **outlier / inlier** | a wrong match / a match that agrees with the fitted model |
| **RANSAC** | repeatedly fit a model to random minimal samples and keep the one with most inliers |

## Review questions

1. Why can raw $\mathrm{SSD}(f_1, f_2)$ produce misleadingly good scores on images with repetitive patterns (such as the white picket fence), and how does NNDR fix this?
2. Suppose a matcher achieves $TP = 14$ out of $20$ true matching features and $FP = 5$ out of $50$ unmatched features at a given distance threshold. Compute $(\mathrm{FPR}, \mathrm{TPR})$ and explain what happens to both rates as the threshold increases.
3. Why are standard K-D trees ineffective for exact nearest-neighbor search on 128-D SIFT descriptors, and what alternatives does the lecture list?
4. In the hallway matching example (S14–S15), distinguish between **red**, **blue**, and **yellow** points. Why can we not run DLT directly on all NNDR-passing points?
5. Outline the 5 steps of **Direct Linear Transform (DLT)** for estimating a $3 \times 3$ homography $H$. Why are at least $4$ point correspondences required?
6. Contrast the minimal sample size and final refinement step in **RANSAC** for (a) 2D translation alignment (S28–S32) and (b) homography estimation (S33).

> [!question]- Short answers
> 1. On repetitive structures, a query patch matches *many* non-corresponding patches with very small SSD (S7). NNDR divides the best SSD by the second-best SSD: for repetitive patches, both distances are nearly equal so $\mathrm{NNDR} \approx 1$ (rejected), whereas for a distinctive match the best SSD is much smaller than the runner-up so NNDR is small (S8, S12).
> 2. $\mathrm{TPR} = 14 / 20 = 0.70$ and $\mathrm{FPR} = 5 / 50 = 0.10$, giving the operating point $(0.10, 0.70)$ shown on Slide 11. Increasing the threshold admits more candidates, so both $\mathrm{TPR}$ and $\mathrm{FPR}$ are non-decreasing toward $(1, 1)$ (S10–S11).
> 3. Exact K-D trees are no more efficient than exhaustive search for large dimensionality (e.g., $> 20$) (S13). Alternatives on S13 are **Best-Bin-First search**, **hierarchical $k$-means trees**, and approximate nearest-neighbor libraries **FLANN** and **FAISS**.
> 4. **Red** = rejected by NNDR; **blue** = passed NNDR but geometrically wrong in the scene; **yellow** = correct matches (S15). Direct DLT over all NNDR survivors fails because the remaining blue outliers corrupt the least-squares SVD fit (S21).
> 5. (1) Collect $\ge 4$ correspondences; (2) build a $2 \times 9$ block $A_i$ per pair; (3) stack into $A$ ($8 \times 9$ or $2n \times 9$); (4) compute SVD $A = U D V^T$; (5) take the last column of $V$ (smallest singular value) as $h$ and reshape into $3 \times 3$ $H$ (S17). A homography has $8$ degrees of freedom ($9$ entries modulo scale) and each point pair yields $2$ independent linear equations, so $4$ non-collinear pairs are needed.
> 6. (a) 2D translation samples **$1$ correspondence** per trial and refines by **averaging the translation vector over all inliers** (S28–S32). (b) Homography RANSAC samples **$4$ correspondences** per trial, solves $H$ via **DLT**, scores inliers with $\mathrm{SSD}(p_i', H p_i) < \epsilon$, and refines by **re-computing a least-squares $H$ estimate on all inliers** (S33).

## References

- Lecture slides: `w5-Feature Matching (local teaching source)`, Information Retrieval Introduction to Information Retrieval (slides 1–41; private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (Session S10: Image Retrieval Systems; private).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., Springer, 2022 (`https://szeliski.org/Book/`, cited on slide 2; Chapter 7: Feature detection and matching, Chapter 4/6: Alignment and homographies).

Previous: [[Library/information-retrieval/evaluation-of-ir-systems|Lecture 4]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
