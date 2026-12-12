---
title: Lecture 3.1 — Local Features
note_id: information-retrieval-local-features
lang: en
type: article
order: 31
sources:
  - w3-Local Features (local teaching source) (slides 1–50)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: "Richard Szeliski, Computer Vision: Algorithms and Applications, 2nd ed., 2022, Chapter 7"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - local-features
  - harris-corner
  - dog
  - sift
  - image-retrieval
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w3-Local Features (local teaching source)` (slides 1–50). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, mathematical derivations, worked examples and code for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Previous.** [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]]: Boolean and vector space retrieval for text documents.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

So far the documents were text. Now the course turns to **images**: given a photo, find other photos of the same object or place. Comparing images pixel by pixel fails as soon as the camera moves, zooms or the light changes. The idea of this lecture is to find a few hundred small, distinctive spots in each image (**keypoints**, such as corners and blobs) and describe each spot with a short list of numbers (a **descriptor**) that stays the same when the image is rotated, scaled or brightened. The **Harris** detector finds corners; **LoG/DoG** find blobs at the right size; **SIFT** combines detection and a 128-number descriptor. These local features are the "words" of the image retrieval lectures that follow.

In the Information Retrieval teaching plan (syllabus §5), this lecture corresponds to Session S05 ("Local features", inferred from the slide deck title `w3-Local Features (local teaching source)`). After covering text-based retrieval in Lecture 2, the course turns to **image retrieval** (course goal G2). Rather than summarizing an entire image with a single global descriptor, local features detect distinctive regions and describe each one as a vector invariant to common geometric and photometric changes — providing the building blocks for image matching, panorama stitching, and later Bag of Visual Features retrieval.

**Learning objectives.** After this lecture you should be able to:

- compute image gradient magnitude and direction using continuous definitions and discrete finite differences;
- contrast global and local feature representations and state the four characteristics of good local features;
- explain the Harris corner detector from windowed intensity change, the second-moment matrix $M$, and the corner response function $R$, and describe its invariance properties;
- explain automatic scale selection and how Difference-of-Gaussian (DoG) approximates Laplacian-of-Gaussian (LoG) for scale-space blob detection;
- trace the full SIFT pipeline: DoG scale-space extrema detection, keypoint refinement and elimination, orientation assignment, 128-D descriptor construction with trilinear interpolation, and illumination normalization.

**Roadmap.**

1. A reminder on image gradients: how fast brightness changes, and in which direction (§1).
2. Global vs local features, and what makes a good local feature (§2).
3. The Harris corner detector (§3).
4. Choosing the right scale: LoG and DoG blob detection (§4).
5. SIFT: keypoints that survive scaling and rotation, and the 128-D descriptor (§5).
6. Other local features (§6).
7. Python code for gradients, Harris and SIFT normalization (§7, supplementary).

**Before you start:** a grayscale image is a grid of numbers (pixel brightness). You need the idea of a derivative (rate of change) and of a 2×2 matrix with its determinant and trace. [[Library/information-retrieval/introduction|Lecture 1]] gives the retrieval context.

## 1. Image gradients (reminder)

The deck opens by attributing its curriculum inspiration and adaptation to Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (S2).

An **image gradient** measures the directional change in intensity or color in an image, defined as the derivative vector of a multivariate function $f(x, y)$ (S3):

$$
\nabla f = \begin{bmatrix} g_x \\ g_y \end{bmatrix} = \begin{bmatrix} \frac{\partial f}{\partial x} \\ \frac{\partial f}{\partial y} \end{bmatrix}
$$

From the gradient components $g_x$ and $g_y$, the gradient **direction** $\theta$ and **magnitude** $m$ are (S3):

$$
\theta = \tan^{-1}\!\left[\frac{g_y}{g_x}\right], \qquad m = \sqrt{g_y^2 + g_x^2}
$$

On a natural image (S3), flat sky regions have near-zero gradient magnitude, vertical building silhouettes produce strong horizontal gradients, and sharp horizon/pier edges produce strong vertical gradients.

For a discrete image $A$, partial derivatives can be approximated with **finite differences** (S4):

$$
\frac{df}{dx} \approx f(x+1, y) - f(x, y), \qquad \frac{df}{dy} \approx f(x, y+1) - f(x, y)
$$

Equivalently, the slide expresses these discrete derivatives as convolutions with small difference kernels producing horizontal and vertical change maps (S4):

$$
\frac{\partial f}{\partial x} \approx \begin{bmatrix} -1 & 1 \end{bmatrix} * A = \operatorname{conv}(A, \begin{bmatrix} -1 & 1 \end{bmatrix}), \qquad \frac{\partial f}{\partial y} \approx \begin{bmatrix} -1 \\ 1 \end{bmatrix} * A = \operatorname{conv}\!\left(A, \begin{bmatrix} -1 \\ 1 \end{bmatrix}\right)
$$

> [!note] Supplementary — convolution vs. cross-correlation and `atan2`
> - In signal processing, 1D convolution flips the kernel, so correlating with $[-1, 1]$ (subtracting the left pixel from the right pixel, $f(x+1, y) - f(x, y)$) corresponds to convolving with $[1, -1]$. Deep learning and image libraries often implement `conv` as cross-correlation; either sign convention gives the same gradient magnitude and flips $\theta$ by $180^\circ$, as long as you stay consistent throughout a pipeline.
> - When implementing $\theta$ in code, use the two-argument `atan2(g_y, g_x)` rather than `atan(g_y / g_x)` so that $g_x = 0$ does not divide by zero and all four quadrants $[-\pi, \pi]$ are preserved.

## 2. Global vs. local features and why local features matter

### 2.1 Global vs. local representations and applications

- **Global feature representations** take the **whole image** as input and produce a single feature vector summarizing it (S5).
- **Local feature representations** are built for **each local region** within an image, producing a set of feature vectors — one per region (S5).

Local features allow us to analyze, describe, and match images (S6). Slide 6 illustrates several local visual structures: oriented patch frames on a mountain scene, radial descriptor grids, edge/gradient maps, and region/boundary segments. Two motivating applications (S7–S9):

1. **Image matching** (S7): Given two photographs of the same tourist spot (e.g., the Trevi Fountain) captured by different tourists from different viewpoints and lighting conditions, how do we verify they show the same landmark?
2. **Panorama stitching** (S8–S9): Given two overlapping photographs of a mountain range, how do we combine them into one wide panorama? The three-step workflow is (S9):
   - **Step 1:** extract features in each image;
   - **Step 2:** match features across the two images;
   - **Step 3:** align (warp and blend) the images using the matched correspondences.

### 2.2 Main components and characteristics of good features

A local feature system consists of three main components (S10):

1. **Detection:** Find a set of distinctive keypoints in each image.
2. **Description:** Extract a feature descriptor around each interest point as a $d$-dimensional vector, e.g. $\mathbf{x}_1 = [x_1^{(1)}, \dots, x_d^{(1)}]$ and $\mathbf{x}_2 = [x_1^{(2)}, \dots, x_d^{(2)}]$ (illustrated as histograms).
3. **Matching:** Compute the distance between feature vectors to find correspondences satisfying $d(\mathbf{x}_1, \mathbf{x}_2) < T$ for a threshold $T$.

```mermaid
flowchart LR
    D["1. Detection: find distinctive keypoints"] --> Desc["2. Description: extract vector x around each point"]
    Desc --> M["3. Matching: find pairs with d(x1, x2) < T"]
```

Good local features exhibit four characteristics (S11):

- **Repeatability:** The same feature can be detected across multiple images despite geometric and photometric transformations.
- **Saliency:** Each feature is distinctive enough to avoid ambiguous matches.
- **Compactness and efficiency:** There are far fewer features than image pixels, making storage and matching fast.
- **Locality:** Each feature occupies a relatively small region of the image, making the representation robust to background clutter and partial occlusion.

> [!note] Supplementary — why global features struggle with occlusion and viewpoint change
> A single global color or edge histogram mixes foreground and background pixels together. If half of a landmark is occluded by a passing crowd or cropped out in a closer shot, the global vector shifts substantially. Because local features describe small, independent patches, matching only requires a sufficient subset of unoccluded keypoints to survive between the two views.

> [!question]- Check yourself — local features
> - Name the four characteristics of a good local feature. *Repeatability, saliency, compactness and efficiency, locality (S10–S11).*
> - Why do local features cope with occlusion better than one global feature? *Each patch is described independently, so hiding part of the object removes only some features; the rest can still match (S5–S9).*

## 3. Corner detection and the Harris corner detector

### 3.1 Local uniqueness and windowed intensity change

To detect repeatable keypoints, consider a local measure of feature uniqueness: **how does a small window change when you shift it?** (S12).

- **"Flat" region:** No intensity change in any shift direction.
- **"Edge" region:** No change along the edge direction (only perpendicular to the edge).
- **"Corner" region:** Significant intensity change in **all** shift directions.

Corners are therefore regions with a large intensity variation between pixels in all directions (S13–S14). For a window $W$ and displacement $(u, v)$, Harris and Stephens (1988) measure the windowed **sum of squared intensity differences** (S14):

$$
E(u, v) = \sum_{(x, y) \in W} \left[ I(x + u, y + v) - I(x, y) \right]^2
$$

We seek windows where $E(u, v)$ is large for small displacements $(u, v)$ in any direction (S14). Slide 14 also shows detections of Harris vs. Shi–Tomasi corners on an eagle image.

### 3.2 Second-moment matrix and Harris corner response

By weighting the window with $w(x, y)$ and taking a local quadratic approximation via image derivatives $I_x, I_y$, the behavior of $E(u, v)$ is governed by the $2 \times 2$ **second-moment matrix** (structure tensor) $M$ (S15):

$$
M = \sum_{x, y} w(x, y) \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix}
$$

Using the eigenvalues $\lambda_1, \lambda_2$ of $M$, Harris defines the **corner response function** $R$ (S15):

$$
R = \det(M) - \alpha (\operatorname{trace}(M))^2 = \lambda_1 \lambda_2 - \alpha (\lambda_1 + \lambda_2)^2
$$

where $\det(M) = \lambda_1 \lambda_2$, $\operatorname{trace}(M) = \lambda_1 + \lambda_2$, and $\alpha$ is an empirical constant, typically $0.04$–$0.06$ (S15).

- **Computational advantage:** Although $R$ depends only on the eigenvalues of $M$, computing $\det(M)$ and $\operatorname{trace}(M)$ avoids actually solving for $\lambda_1, \lambda_2$ (no square root, so it is very fast) (S15).
- **Interpreting $R$ in the $(\lambda_1, \lambda_2)$ plane** (S15):
  - **Corner:** $R > 0$ and large ($\lambda_1$ and $\lambda_2$ are both large).
  - **Edge:** $R < 0$ with large magnitude (one eigenvalue is large and the other is small).
  - **Flat region:** $|R|$ is small ($\lambda_1$ and $\lambda_2$ are both small).

> [!note] Supplementary — Taylor expansion connecting $E(u, v)$ and $M$ (Szeliski Ch. 7)
> For a small shift $(u, v)$, a first-order Taylor expansion gives $I(x + u, y + v) - I(x, y) \approx I_x u + I_y v = \begin{bmatrix} I_x & I_y \end{bmatrix} \begin{bmatrix} u \\ v \end{bmatrix}$. Substituting into the weighted sum $E(u, v)$ yields:
>
> $$
> E(u, v) \approx \begin{bmatrix} u & v \end{bmatrix} \left( \sum_{x, y} w(x, y) \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix} \right) \begin{bmatrix} u \\ v \end{bmatrix} = \begin{bmatrix} u & v \end{bmatrix} M \begin{bmatrix} u \\ v \end{bmatrix}
> $$
>
> The eigenvalues $\lambda_1, \lambda_2$ of the symmetric matrix $M$ measure the curvature (rate of intensity change) along its two principal orthogonal directions. Shi–Tomasi (1994), shown alongside Harris on slide 14, instead scores corners directly by $\min(\lambda_1, \lambda_2)$.

### 3.3 Steps and properties of Harris corner detection

Writing the multi-scale second-moment matrix as $\mu(\sigma_I, \sigma_D)$ with differentiation scale $\sigma_D$ and integration scale $\sigma_I$ (S16):

$$
\mu(\sigma_I, \sigma_D) = g(\sigma_I) * \begin{bmatrix} I_x^2(\sigma_D) & I_x I_y(\sigma_D) \\ I_x I_y(\sigma_D) & I_y^2(\sigma_D) \end{bmatrix}
$$

the five steps of Harris corner detection are (S16):

1. **Image derivatives:** Compute $I_x, I_y$ (optionally blurring first), e.g. with Sobel filters (`cv2.Sobel(img, 1, 0)` and `cv2.Sobel(img, 0, 1)`).
2. **Square of derivatives:** Compute $I_x^2$, $I_y^2$, and $I_x I_y$ (`dx2 = np.square(dx)`, `dy2 = np.square(dy)`, `dxy = dx * dy`).
3. **Gaussian filter $g(\sigma_I)$:** Smooth each product image to obtain $g(I_x^2)$, $g(I_y^2)$, and $g(I_x I_y)$.
4. **Cornerness function:** Evaluate $\operatorname{har}$ where both eigenvalues are strong, and threshold (`loc = np.where(harris >= threshold)`):

$$
\operatorname{har} = \det[\mu(\sigma_I, \sigma_D)] - \alpha [\operatorname{trace}(\mu(\sigma_I, \sigma_D))]^2 = g(I_x^2) g(I_y^2) - [g(I_x I_y)]^2 - \alpha [g(I_x^2) + g(I_y^2)]^2
$$

5. **Non-maxima suppression (NMS):** Keep only local maxima of the cornerness map.

Slides 17 and 18 illustrate the pipeline on a drone image (showing Sobel X/Y, Gaussian-smoothed gradient squares, and detected corner points) and on two shifted views of a building facade where yellow corner dots repeat reliably across the images (S17–S18).

**Properties of the Harris corner detector** (S19):

- **Invariant to image rotation:** Rotating the image rotates the eigenvectors of $M$ but leaves $\lambda_1, \lambda_2$ (and thus $R$) unchanged.
- **Partially invariant to affine intensity change:** Adding a constant intensity offset $I \to I + b$ cancels in the derivatives; scaling contrast $I \to aI$ multiplies $M$ by $a^2$ and $R$ by $a^4$, so relative rankings hold while a fixed threshold depends on contrast.
- **Not invariant to scaling:** As illustrated on slide 19, a sharp corner inside a fixed window becomes a gentle curve when zoomed in — every small window along the enlarged boundary sees only an **edge**, not a corner!

> [!question]- Check yourself — Harris
> With $R = \det(M) - \alpha\,(\operatorname{trace} M)^2$ and $\alpha = 0.05$: if $M$ has eigenvalues 10 and 10, $R = 100 - 0.05 \cdot 400 = 80 > 0$ (a **corner**); with eigenvalues 10 and 0, $R = 0 - 0.05 \cdot 100 = -5 < 0$ (an **edge**); with both near 0, $|R|$ is small (a **flat** region) (S15–S16). Is Harris scale-invariant? *No: when you zoom in, a corner seen through a fixed window looks like an edge (S18–S19).*

## 4. Scale selection and blob detection (LoG and DoG)

### 4.1 From interest points to regions and automatic scale selection

Harris and Hessian operators return interest point coordinates $(x, y)$, yet matching and describing features across images requires a **region around each point**, not just a coordinate (S20). The simplest baseline is to extract a fixed $16 \times 16$ pixel patch around the detected point (S21), which breaks whenever the two images are taken at different zoom levels or distances.

To handle scale changes, **automatic scale selection** (Lindeberg et al., 1996) evaluates a scale-normalized function response across increasing scale $\sigma$ — called a **scale signature** $f(I_{i_1 \dots i_m}(x, \sigma))$ (S22–S23).

- When the same scene region appears in Image 1 and a zoomed/rescaled Image 2 (for instance at $\text{scale} = \frac{1}{2}$, or in the graffiti example where peaks occur around $3.89$ vs. $10.1$), each image's scale signature attains a **local maximum** at its own characteristic scale ($s_1$ in Image 1, $s_2$ in Image 2, with $s_2 = \frac{1}{2} s_1$) (S23–S24).
- **Key rule:** The scale-invariant region size is found **in each image independently**, and the detected regions are then **normalized (rescaled to a fixed size)** before extracting descriptors (S24).

### 4.2 Laplacian-of-Gaussian (LoG)

A classic scale-sensitive **blob detector** is the **Laplacian-of-Gaussian (LoG)** operator (S25):

$$
\operatorname{LoG} = -\frac{1}{\pi \sigma^4} \left[ 1 - \frac{x^2 + y^2}{2\sigma^2} \right] e^{-\frac{x^2 + y^2}{2\sigma^2}}
$$

By associativity of convolution, LoG equals the Laplacian filter $\nabla^2 = \frac{\partial^2}{\partial x^2} + \frac{\partial^2}{\partial y^2}$ (discrete $3 \times 3$ mask $\begin{bmatrix} 0 & -1 & 0 \\ -1 & 4 & -1 \\ 0 & -1 & 0 \end{bmatrix}$) applied to a 2D Gaussian filter $G_\sigma = \frac{1}{2\pi\sigma^2} e^{-\frac{x^2 + y^2}{2\sigma^2}}$ (S25). Visually, the LoG kernel has an inverted "Mexican hat" profile (negative center surrounded by a positive ring, or vice versa depending on sign convention), and its response peaks when the kernel scale $\sigma$ matches the diameter of a circular blob in the image (S25).

### 4.3 Difference-of-Gaussian (DoG)

As noted on slide 25, LoG is very similar to a **Difference-of-Gaussian (DoG)** (a Gaussian minus a slightly wider/smaller Gaussian). DoG approximates LoG efficiently in three steps (S26):

1. Blur the image with a Gaussian kernel of scale $\sigma$.
2. Blur the image with a Gaussian kernel of scale $k\sigma$.
3. Subtract (2) from (1).

To detect blobs across both **space and scale**, we find local **maxima and minima** of the DoG/LoG response (S27):

- **Maxima** = dark blobs on a light background (under the $G_\sigma - G_{k\sigma}$ / positive-center convention shown on S27);
- **Minima** = light blobs on a dark background (e.g., white spots on the dark butterfly wings on S27).

In practice, DoG extrema are found in **position-scale space** by computing a stack of Gaussian-blurred images at successive scales ($\sigma, k\sigma, 2k\sigma, \dots$ on S28), subtracting neighboring pairs to form DoG layers, and checking each pixel against its $3 \times 3$ neighbors in the current scale and in the adjacent scales above and below to produce a list of candidate keypoints $(x, y, s)$ (S28). Slide 29 shows the resulting detected blobs drawn as circles whose radii correspond to their detected scales $s$ on the butterfly image.

> [!note] Supplementary — why DoG approximates scale-normalized LoG
> From the heat (diffusion) equation $\frac{\partial G}{\partial \sigma} = \sigma \nabla^2 G$, a finite difference across scales $k\sigma$ and $\sigma$ gives:
>
> $$
> G(x, y, k\sigma) - G(x, y, \sigma) \approx (k - 1) \sigma^2 \nabla^2 G
> $$
>
> Notice the $\sigma^2$ factor! Multiplying $\nabla^2 G$ by $\sigma^2$ is precisely Lindeberg's scale normalization, which keeps responses comparable across scales without dividing by $\sigma^4$ explicitly. Hence DoG differences between adjacent Gaussian pyramid layers automatically approximate the scale-normalized LoG while reusing the blurred images already needed for the Gaussian scale space.

> [!question]- Check yourself — scale selection
> - What is the characteristic scale of a keypoint? *The scale at which the response (e.g. scale-normalized LoG) reaches a local extremum; it is chosen in each image independently (S20–S24).*
> - Why use DoG instead of LoG? *DoG, the difference of two neighbouring Gaussian-blurred images, approximates LoG and is much cheaper to compute (S26–S28).*

## 5. Invariant local features and SIFT

### 5.1 Invariance goals, histograms, and SIFT overview

Our goal is to extract **invariant local features** that remain stable under (S30):

- **Geometric transformations:** translation, rotation, and scale;
- **Photometric transformations:** changes in brightness, exposure, and contrast.

While a **global histogram** summarizes the distribution of color, texture, or depth across an entire image (like a camera exposure histogram), local descriptors compute a **local histogram per detected point** (S31). Specifically, we compute local histograms of **texture** or **oriented gradients** — most famously **SIFT (Scale Invariant Feature Transform)** (Lowe, 2004; noted as ~40k citations on the slide) (S32).

SIFT produces two outputs per detected feature (S33):

- **Keypoint:** `(Location, Scale, Orientation)`.
- **Descriptor:** a $4 \times 4 \times 8 = 128$-dimensional feature vector.

The **SIFT pipeline** consists of four stages (S34–S35):

```mermaid
flowchart LR
    I["Image"] --> Det["Local Feature Detector (DoG extrema + refinement)"]
    Det --> Ori["Orientation Estimation"]
    Ori --> Desc["Feature Descriptor (128-D vector)"]
```

In detail (S35):

1. **Local feature detection:** Find Difference-of-Gaussian scale-space extrema.
2. **Post-processing:** Perform sub-pixel/sub-scale position interpolation, discard low-contrast points, and eliminate points along edges.
3. **Orientation estimation:** Assign one or more canonical orientations to each keypoint.
4. **Descriptor extraction:** Motivation — we want *some* sensitivity to spatial layout, but not too much (exact pixel-by-pixel matching is too brittle to small shifts and deformations), so spatial **blocks of gradient orientation histograms** provide the right balance.

### 5.2 Scale-space detection, NMS, and keypoint refinement

- **Gaussian Scale Space (GSS) and DoG Scale Space (DoGSS)** (S36): GSS is constructed by iteratively convolving the image with Gaussian kernels across multiple octaves (Level 0 at full resolution, Level 1 at $1/2$ resolution via blur and subsample, Level 2 at $1/4$, Level 3 at $1/8$, Level 4 at $1/16$). DoGSS is produced by subtracting neighboring GSS layers within each octave.
- **Non-maxima suppression in scale space** (S37): Search for local extrema (maxima or minima) in DoGSS by comparing each sample point (`X`) to its 26 neighbors ($8$ in the same scale plane $+ 9$ in the scale plane above $+ 9$ in the scale plane below) to locate initial keypoints.
- **Keypoint refinement and elimination** (S38):
  - **Refine:** Fit a 3D quadratic curve in $(x, y, \text{scale})$ to the DoGSS values around the initial keypoint and locate the curve's peak as the refined keypoint position and scale.
  - **Elimination:** Discard keypoints with **low refined DoG response** (low-contrast, noise-sensitive points) and discard keypoints with **high edge response** (poorly localized along an edge).

> [!note] Supplementary — how SIFT eliminates edge keypoints
> Just as the Harris detector rejects edges where one eigenvalue of $M$ is large and the other is small, SIFT inspects the $2 \times 2$ Hessian matrix $H = \begin{bmatrix} D_{xx} & D_{xy} \\ D_{xy} & D_{yy} \end{bmatrix}$ of the DoG function at the keypoint. Instead of computing eigenvalues explicitly, it checks whether $\frac{\operatorname{Tr}(H)^2}{\det(H)} < \frac{(r + 1)^2}{r}$ (typically $r = 10$ in Lowe's paper), rejecting points where the ratio of principal curvatures exceeds $r$.

### 5.3 Orientation normalization

To achieve **rotation invariance**, SIFT estimates a canonical orientation for each refined keypoint (S39–S41):

1. **Compute gradient magnitudes and orientations** in a small window around the keypoint at the Gaussian-smoothed image $L(x, y, \sigma) = G(x, y, \sigma) * I(x, y)$ corresponding to its detected scale (S39):

$$
L(x, y, \sigma) = G(x, y, \sigma) * I(x, y)
$$

$$
m(x, y) = \sqrt{(L(x + 1, y) - L(x - 1, y))^2 + (L(x, y + 1) - L(x, y - 1))^2}
$$

$$
\theta(x, y) = \tan^{-1}\!\left(\frac{L(x, y + 1) - L(x, y - 1)}{L(x + 1, y) - L(x - 1, y)}\right)
$$

2. **Build the orientation histogram** (S39): Bin gradient orientations (usually **36 bins**, covering $360^\circ$ at $10^\circ$ per bin), weighting each vote by its gradient magnitude $m(x, y)$ and a circular Gaussian weighting window centered on the keypoint.
3. **Select orientation(s)** (S40): Assign the **dominant orientation** (highest peak of the histogram) as the keypoint's orientation. If there are multiple peaks or any other bin exceeding **$0.8 \times \text{peak}$**, create a **separate keypoint/descriptor** for each such orientation (all sharing the same $(x, y)$ location and scale).
4. **Normalize coordinates and scale** (S41): Rotate the patch coordinates and gradient angles relative to the assigned keypoint orientation $\theta_{\text{keypoint}}$, and scale the sampling window size proportionally to the keypoint's detected scale $\sigma$.

### 5.4 Descriptor formation, smoothness, and illumination invariance

Each keypoint now has `(Location, Scale, Orientation)` (S42). Next, SIFT builds a local descriptor that is both **highly distinctive** and as **invariant as possible** to viewpoint and illumination changes (S42):

1. **Grid and orientation histograms** (S43–S44):
   - Sample a local $16 \times 16$ window around the keypoint (at its normalized scale and orientation) and divide it into a **$4 \times 4$ array of spatial cells**, each cell of size $4 \times 4$ pixels. *(Note: slide 43 writes "Divide it into $n \times n$ cells (usually $n = 2$)" while showing an $8 \times 8$ illustrative diagram, and slide 44 clarifies the full SIFT setup is a $4 \times 4$ array of $4 \times 4$-pixel cells.)*
   - Weight gradient magnitudes by a **Gaussian weighting function** with $\sigma = 0.5$ of the window width for smooth spatial falloff away from the keypoint center (S43).
   - Within each of the $4 \times 4 = 16$ cells, accumulate an **8-bin gradient orientation histogram** relative to the keypoint's dominant orientation (S43–S44).
   - Concatenate the $4 \times 4 \times 8$ histogram entries into a **128-dimensional feature vector** (S44).
2. **Ensure smoothness via trilinear interpolation** (S45):
   - In addition to Gaussian magnitude weighting, SIFT applies **trilinear interpolation** across $(x, y, \theta)$: each gradient sample distributes its weighted vote into **8 bins** ($4$ neighboring spatial cells $\times$ $2$ neighboring orientation bins). This prevents abrupt descriptor changes when a sample shifts slightly across a spatial cell boundary or orientation bin boundary.
3. **Reduce the effect of illumination changes** (S46):
   - Initially, histogram entries are weighted by raw gradient magnitudes, so the descriptor is not invariant to contrast or brightness scaling.
   - **Step 1 ($\ell_2$ normalization):** Normalize the 128-bin vector to unit length ($\|\mathbf{v}\|_2 = 1$). This cancels scalar multiplicative intensity changes ($I \to cI$).
   - **Step 2 (Clamping / thresholding):** Clamp any entry exceeding $0.2$ down to $0.2$, reducing the disproportionate impact of large gradient magnitudes caused by non-linear illumination changes (such as specular highlights or sensor saturation).
   - **Step 3 (Renormalization):** Renormalize the clamped 128-D vector to unit length.

### 5.5 Evaluating SIFT and OpenCV usage

To evaluate local descriptors, database images are subjected to controlled distortions — rotation, scaling, affine stretch, brightness and contrast changes, and added pixel noise — and evaluated on (S47):

- sensitivity to the number of histogram orientations and subregions;
- stability to noise;
- stability to affine change;
- feature distinctiveness.

In the benchmark example on slide 48, under simultaneous rotation ($15^\circ$), scaling ($90\%$), horizontal stretching ($110\%$), brightness shift ($-10\%$), contrast scaling ($90\%$), and added pixel noise, **78%** of keypoints still match correctly (S48).

Slide 49 gives an OpenCV workflow for extracting SIFT keypoints and descriptors:

```text
img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
sift = cv2.xfeatures2d.SIFT_create()
kp, des = sift.detectAndCompute(img, None)
img = cv2.drawKeypoints(gray, kp, img)

def extract_sift_features(X):
    image_descriptors = []
    sift = cv2.xfeatures2d.SIFT_create()
    for i in range(len(X)):
        _, des = sift.detectAndCompute(X[i], None)
        image_descriptors.append(des)
    return image_descriptors
```

> [!note] Supplementary — OpenCV version note for SIFT
> The slide uses the OpenCV 3 `cv2.xfeatures2d.SIFT_create()` API (from when SIFT was in `opencv-contrib` due to patent restrictions). Since SIFT's patent expired in 2020, modern OpenCV (4.4+) includes SIFT directly in the main module as `cv2.SIFT_create()`. Also note `drawKeypoints(gray, kp, img)` in the slide snippet assumes `gray` is already defined as the grayscale image.

> [!question]- Check yourself — SIFT
> - How is the 128-D SIFT descriptor built? *A 4 × 4 grid of cells around the keypoint, an 8-bin gradient-orientation histogram per cell: 4 × 4 × 8 = 128 (S42–S44).*
> - Why rotate the patch to its dominant orientation first? *So that the same patch in a rotated image gives the same descriptor (rotation invariance) (S39–S41).*
> - Why normalize, clamp at 0.2, and normalize again? *Normalizing removes contrast changes; clamping limits the effect of non-linear lighting such as glare (S45–S46).*

## 6. Other local features

Slide 50 groups alternative local feature descriptors into two families (S50):

- **Handcrafted features:** **SURF** (Speeded-Up Robust Features), **BRIEF** (Binary Robust Independent Elementary Features), **BRISK**, **FREAK**, **FRIF**, **DAISY**.
- **Learned features:**
  - **Traditional learning:** **ASR**, **Brown's Descriptor**.
  - **Deep learning:** **LIFT** (Learned Invariant Feature Transform), **TFeat**.

> [!note] Supplementary — why binary and learned descriptors emerged
> SIFT's 128-dimensional floating-point vector and DoG pyramid are accurate but relatively slow for real-time mobile matching or huge databases. Binary descriptors such as BRIEF, BRISK, and FREAK compare smoothed pixel-intensity pairs to produce compact bitstrings matched rapidly via Hamming distance, while SURF speeds up detection/description using integral images. Learned descriptors (from Brown's discriminant-projected descriptors to deep patch networks like LIFT and TFeat) optimize keypoint detection and descriptor embeddings directly from matched vs. unmatched image patch pairs.

## 7. Supplementary — computing image gradients, Harris response, and SIFT normalization in Python

The standard-library Python script below implements: (1) the forward finite-difference gradients from **(S4)**, (2) the structure tensor $M$, its exact eigenvalues $(\lambda_1, \lambda_2)$, and the Harris response $R$ from **(S15)** on three synthetic $5 \times 5$ patches (flat, edge, corner), and (3) SIFT's normalize–clamp($0.2$)–renormalize illumination normalization from **(S46)**.

```python
import math


def gradients_forward(patch):
    """Forward differences df/dx = f(x+1, y) - f(x, y), df/dy = f(x, y+1) - f(x, y) (S4)."""
    h, w = len(patch), len(patch[0])
    gx = [[0.0] * (w - 1) for _ in range(h - 1)]
    gy = [[0.0] * (w - 1) for _ in range(h - 1)]
    for y in range(h - 1):
        for x in range(w - 1):
            gx[y][x] = float(patch[y][x + 1] - patch[y][x])
            gy[y][x] = float(patch[y + 1][x] - patch[y][x])
    return gx, gy


def harris_metrics(patch, alpha=0.04):
    """Compute structure tensor M, eigenvalues, and Harris response R (S15)."""
    gx, gy = gradients_forward(patch)
    sxx = sum(gx[y][x] ** 2 for y in range(len(gx)) for x in range(len(gx[0])))
    syy = sum(gy[y][x] ** 2 for y in range(len(gy)) for x in range(len(gy[0])))
    sxy = sum(gx[y][x] * gy[y][x] for y in range(len(gx)) for x in range(len(gx[0])))

    det = sxx * syy - sxy * sxy
    trace = sxx + syy
    disc = math.sqrt(max(0.0, (sxx - syy) ** 2 + 4.0 * sxy * sxy))
    lam1 = 0.5 * (trace + disc)
    lam2 = 0.5 * (trace - disc)
    r = det - alpha * (trace ** 2)
    return lam1, lam2, r


flat_patch = [
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
    [10, 10, 10, 10, 10],
]

edge_patch = [
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
]

corner_patch = [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
    [0, 0, 100, 100, 100],
]

for name, p in (("flat", flat_patch), ("edge", edge_patch), ("corner", corner_patch)):
    lam1, lam2, r = harris_metrics(p)
    print(f"{name:6s} -> lam1={lam1:10.1f}, lam2={lam2:10.1f}, R={r:12.1f}")


def sift_illumination_norm(vec, clamp=0.2):
    """L2-normalize, clamp > 0.2, and renormalize (S46)."""
    norm1 = math.sqrt(sum(v * v for v in vec))
    v1 = [v / norm1 for v in vec]
    clamped = [min(v, clamp) for v in v1]
    norm2 = math.sqrt(sum(v * v for v in clamped))
    return [round(v / norm2, 4) for v in clamped]


raw = [10.0, 2.0, 2.0, 1.0, 1.0, 1.0, 1.0, 1.0]
scaled = [3.0 * x for x in raw]
print("SIFT norm (raw):   ", sift_illumination_norm(raw))
print("SIFT norm (scaled):", sift_illumination_norm(scaled))
# flat   -> lam1=       0.0, lam2=       0.0, R=         0.0
# edge   -> lam1=   40000.0, lam2=       0.0, R= -64000000.0
# corner -> lam1=   20000.0, lam2=   20000.0, R= 336000000.0
# SIFT norm (raw):    [0.5079, 0.4778, 0.4778, 0.2389, 0.2389, 0.2389, 0.2389, 0.2389]
# SIFT norm (scaled): [0.5079, 0.4778, 0.4778, 0.2389, 0.2389, 0.2389, 0.2389, 0.2389]
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Global vs local features**; the **four properties** of good local features (S5–S11).
> - **Harris**: the idea of shifting a window, the matrix $M$, the response $R$, and how to classify corner / edge / flat from $R$ or the eigenvalues (S12–S16).
> - **Harris invariance**: rotation yes, additive brightness yes, contrast partly, **scale no** (S17–S19).
> - **Automatic scale selection**; **LoG vs DoG** and why DoG is used (S20–S28).
> - **The SIFT pipeline in order**: DoG extrema → refinement and removal of weak/edge points → orientation (36 bins) → 4 × 4 × 8 descriptor → normalize, clamp 0.2, renormalize (S30–S46).
> - **Detector vs descriptor**: where the keypoint is vs what it looks like.

## Common misconceptions and important distinctions

- **Detection vs. description:** A detector (e.g., Harris, DoG) finds *where* (and at what scale/orientation) keypoints are located; a descriptor (e.g., SIFT's 128-D histogram vector) encodes *what* the normalized local patch looks like for matching.
- **Harris does NOT compute eigenvalues explicitly:** Although $R = \lambda_1 \lambda_2 - \alpha(\lambda_1 + \lambda_2)^2$ is defined conceptually via eigenvalues, it is computed directly from $\det(M) - \alpha(\operatorname{trace}(M))^2$ so no square roots are required.
- **Harris invariance limits:** Harris is rotation-invariant and invariant to additive brightness shifts, only partially invariant to contrast scaling (threshold-dependent), and **not scale-invariant** — zooming in turns a corner into edges inside a fixed window.
- **DoG vs. LoG:** DoG is not a separate unrelated detector; it is an efficient scale-space approximation to scale-normalized LoG computed by subtracting adjacent Gaussian-blurred layers.
- **SIFT orientation histogram vs. descriptor histogram:** Orientation assignment uses **36 bins** ($10^\circ$ each) over the keypoint window and emits extra keypoints for secondary peaks $\ge 0.8 \times \text{peak}$; descriptor formation uses a **$4 \times 4$ spatial grid** of **8-bin** orientation histograms ($4 \times 4 \times 8 = 128$ dimensions) rotated relative to the assigned orientation.
- **Why clamp SIFT at $0.2$ and renormalize:** Unit $\ell_2$ normalization handles linear contrast scaling ($I \to cI$), while clamping at $0.2$ and renormalizing suppresses non-linear illumination spikes (e.g., specular reflections) so directional structure across the other bins still matters.

## Summary

- Local features describe small image patches independently, supporting matching and alignment despite clutter, occlusion, and viewpoint changes; good features satisfy **repeatability, saliency, compactness/efficiency, and locality**.
- The **Harris corner detector** detects points with large intensity change in all directions via $R = \det(M) - \alpha(\operatorname{trace}(M))^2$ ($R > 0$ for corners, $R < 0$ for edges, $|R|$ small for flat regions), which is rotation-invariant but **not scale-invariant**.
- **Automatic scale selection** finds each keypoint's characteristic scale independently per image as a local extremum in scale space; **DoG** approximates **LoG** efficiently by subtracting adjacent Gaussian scale layers and checking $3 \times 3 \times 3$ neighborhoods.
- **SIFT** combines DoG scale-space extrema detection, 3D quadratic refinement with low-contrast/edge filtering, 36-bin dominant orientation assignment (with secondary peaks $\ge 0.8 \times \text{peak}$), and a $4 \times 4 \times 8 = 128$-D gradient orientation descriptor smoothed via Gaussian weighting and trilinear interpolation, then $\ell_2$-normalized, clamped at $0.2$, and renormalized.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **image gradient** | how fast brightness changes at a pixel, and in which direction |
| **global feature** | one description of the whole image (e.g. a colour histogram) |
| **local feature** | a description of one small patch around a keypoint |
| **keypoint / interest point** | a distinctive spot (corner, blob) found again in other images |
| **detector** | the method that finds keypoints (Harris, DoG) |
| **descriptor** | the vector of numbers that describes a keypoint's patch (SIFT: 128 numbers) |
| **corner** | a spot where brightness changes strongly in every direction |
| **second-moment matrix M** | a 2×2 summary of gradients in a window; its eigenvalues tell flat / edge / corner |
| **scale space** | the image blurred at many levels, to look for features at every size |
| **LoG / DoG** | Laplacian of Gaussian, a blob detector, and Difference of Gaussians, its fast approximation |
| **invariance** | the description does not change under a transformation (rotation, scale, lighting) |
| **SIFT** | Scale-Invariant Feature Transform: DoG keypoints plus 128-D gradient histograms |

## Review questions

1. Given discrete finite differences $g_x = f(x+1, y) - f(x, y)$ and $g_y = f(x, y+1) - f(x, y)$, how are gradient magnitude and direction computed, and what are the corresponding 1D convolution kernels?
2. List the three main components of a local feature pipeline and the four characteristics of good local features.
3. Why does the Harris corner detector use $R = \det(M) - \alpha(\operatorname{trace}(M))^2$ instead of solving for the eigenvalues $\lambda_1, \lambda_2$ directly, and what do the signs/magnitudes of $R$ indicate for flat regions, edges, and corners?
4. Why is the Harris corner detector not invariant to image scaling?
5. Explain how automatic scale selection allows two images of the same object at different scales to produce matching local regions.
6. How does Difference-of-Gaussian (DoG) approximate Laplacian-of-Gaussian (LoG), and how are candidate keypoints located in DoG position-scale space?
7. In SIFT orientation normalization, how many histogram bins are typically used, and when does SIFT create multiple descriptors at the same $(x, y, \sigma)$?
8. Explain how SIFT builds its 128-dimensional descriptor vector, why it uses trilinear interpolation (into 8 bins), and what the normalize–clamp($0.2$)–renormalize sequence achieves.

> [!question]- Short answers
> 1. Magnitude $m = \sqrt{g_x^2 + g_y^2}$ and direction $\theta = \tan^{-1}(g_y / g_x)$; kernels $[-1 \;\; 1]$ horizontally and $[-1 \;\; 1]^T$ vertically.
> 2. Components: Detection, Description, Matching. Characteristics: Repeatability, Saliency, Compactness and efficiency, Locality.
> 3. Computing $\det(M)$ and $\operatorname{trace}(M)$ avoids square roots and matches $\lambda_1\lambda_2 - \alpha(\lambda_1+\lambda_2)^2$. $|R|$ small = flat; $R < 0$ (large magnitude) = edge; $R > 0$ (large) = corner.
> 4. With a fixed window size, zooming in enlarges a corner curve until any small window along it sees only an edge rather than intensity change in all directions.
> 5. Each image independently finds the scale $\sigma$ where a scale-normalized response attains a local maximum (its scale signature peak) and rescales that region to a fixed canonical size.
> 6. It blurs the image at $\sigma$ and $k\sigma$ and subtracts them; candidate keypoints $(x, y, s)$ are local extrema (maxima or minima) compared against their 26 neighbors in a $3 \times 3 \times 3$ position-scale cube.
> 7. Usually 36 bins ($10^\circ$ each). Whenever another orientation peak or bin exceeds $0.8 \times$ the highest peak, a separate descriptor is created at the same location and scale.
> 8. A $16 \times 16$ normalized window is split into $4 \times 4$ cells with 8-bin orientation histograms ($4 \times 4 \times 8 = 128$). Trilinear interpolation splits each vote across 4 spatial cells $\times$ 2 angle bins to avoid boundary discontinuities. Unit normalization removes linear intensity scaling, clamping $> 0.2$ suppresses dominant highlights, and renormalization restores unit length.

## References

- Lecture slides: `w3-Local Features (local teaching source)` (slides 1–50), Information Retrieval Introduction to Information Retrieval (private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §5 Teaching plan (private).
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., Springer, 2022 — Chapter 7 ("Feature detection and matching"), cited on slide 2 (`https://szeliski.org/Book/`).
- Foundational papers named on the slides: C. Harris and M. Stephens (1988) for the Harris corner detector (S13); T. Lindeberg et al. (1996) for automatic scale selection (S22); D. G. Lowe (2004) for SIFT (S32).

Previous: [[Library/information-retrieval/boolean-and-vector-space-retrieval|Lecture 2]] · Course: [[Library/information-retrieval/index|Information Retrieval]]
