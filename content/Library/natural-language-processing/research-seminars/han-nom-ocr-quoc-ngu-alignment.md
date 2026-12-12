---
title: Seminar — Improving Hán-Nôm OCR Accuracy via Quốc Ngữ Alignment
note_id: natural-language-processing-research-seminars-han-nom-ocr-quoc-ngu-alignment
lang: en
type: article
order: 204
sources:
  - Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (local teaching source) (slides 1–38)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - nlp
  - ocr
  - han-nom
  - alignment
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar presentation `Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (local teaching source)` (deck title: *Reading across witnesses: Hán Nôm character detection and Quốc ngữ alignment*, 38 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the presentation's conceptual methodology with slide references, keeping its explicit distinction between proposed hypotheses and verified results **(S1, S36, S38)**. Blocks titled **Supplementary** contain formalizations, Mermaid diagrams, and runnable Python code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.

## Overview

This seminar presents a conceptual research blueprint in digital heritage and document NLP for historical **Hán-Nôm** manuscripts and inscriptions **(S1)**. Rather than treating OCR as a one-shot black-box classifier on a single damaged page, the proposal frames character detection, written-identity inference, and **Quốc ngữ** (romanized Vietnamese / Sino-Vietnamese reading) alignment as a **joint, evidence-driven inference problem across multiple physical witnesses** **(S1–S3)**.

**Learning objectives.** After studying this seminar note, you should be able to:

- Explain why historical Hán-Nôm OCR fails under single-page, commit-early pipelines and how cross-witness evidence plus Quốc ngữ readings mitigate those failures **(S2–S5)**.
- Describe the passage-level **AI orchestrator** loop, the **Shared Passage Record**, and how competing split/merge/omission hypotheses are tested against original pixels **(S6–S9)**.
- Distinguish the four independent output dimensions—**geometry**, **identity**, **reading**, and **alignment**—and enforce epistemic separation between observed evidence and inferred slots **(S3, S24–S25)**.
- Design a cold-start and weakly supervised learning pipeline (layout proposals, cross-media contrastive embeddings, multi-teacher pseudo-labeling) guarded by independent quality gates **(S10, S26–S32)**.
- Formulate task-specific metrics, an ablation ladder (`A0`–`A6`), and testable research questions (`RQ1`–`RQ4`) without conflating alignment accuracy with detection or recognition accuracy **(S33–S36)**.

## 1. Problem formulation: witnesses, failure modes, and deferred commitment

### 1.1 Multiple physical witnesses of one work

A **witness** is defined as an independent physical or textual record of a work **(S2)**. Historical Hán-Nôm works frequently survive across heterogeneous media—**paper** (handwritten or printed), **bamboo** (slips or narrow strips), **wood** (blocks or carved surfaces), and **stone** (engraved inscriptions)—where layout, physical degradation, and even textual content can diverge even when the underlying passage is related **(S1–S2)**.

Consequently, shared text across witnesses serves as a **source of evidence**, not a guarantee of identical characters, identical page layout, or identical wording **(S2)**.

### 1.2 Two primary inputs and three distinct outputs

The proposed framework operates without assuming a pre-trained Hán-Nôm OCR model, dictionary, or labeled training set **(S3)**. Instead, it takes two primary inputs and jointly infers three distinct outputs **(S3)**:

| Component | Role in framework | Core question answered |
| :--- | :--- | :--- |
| **Input 1: Digitized witnesses** | Visual evidence across copies/media | What strokes and layout marks survive on the surface? |
| **Input 2: Quốc ngữ reference** | Sequence reading evidence (e.g., *Thiên địa huyền hoàng*) | Which syllable sequence corresponds to the passage? |
| **Output 1: Geometry** | Bounding boxes of visible glyphs | *Where is the visible character?* |
| **Output 2: Identity** | Exact written Hán-Nôm character | *What was actually written?* |
| **Output 3: Reading / alignment** | Correspondence to reference span | *Which reference span corresponds?* |

A central principle of the proposal is that **a correct reading does not establish a character identity or prove that a bounding box is correct** **(S3)**—for instance, multiple distinct Hán-Nôm characters or graphic variants can share a Quốc ngữ reading, and a reading can exist even where the physical glyph was damaged or omitted.

### 1.3 Why ordinary OCR fails and why rigid pipelines break

Historical documents exhibit four recurring visual, structural, and linguistic failure modes that defeat standard OCR detectors and recognizers **(S4)**:

1. **Missed character:** faded or eroded strokes (e.g., `玄` after `天`, `地`) produce zero detector confidence and vanish silently **(S4)**.
2. **Merged characters:** touching strokes or tight spacing yield a single oversized bounding box spanning two characters (e.g., `天 地` in one box) **(S4)**.
3. **Fragmented glyph:** disconnected left/right or top/bottom radicals cause one character (e.g., `國`) to split into multiple partial boxes **(S4)**.
4. **Textual mismatch:** an edition genuinely omits a word, adds a word, or substitutes a variant relative to the reference text **(S4)**.

Therefore, the system must **search for what it may have missed**, rather than merely scoring what an initial detector happened to find **(S4)**.

Conventional pipelines commit prematurely at every stage—**Detect** (commit boxes) $\to$ **Recognize** (commit identity) $\to$ **Align** (fit reference) $\to$ **Review** (repair downstream)—so early box or recognition errors propagate irreversibly **(S5)**. The proposed alternative defers commitment via a four-stage joint inference paradigm **(S5)**:

- **Observe:** collect multi-source visual and layout evidence.
- **Propose:** maintain alternative bounding boxes and character labels simultaneously.
- **Infer jointly:** couple geometry $\leftrightarrow$ identity $\leftrightarrow$ reading together.
- **Verify:** commit only when supported by source pixels, or abstain explicitly.

Crucially, **later evidence may revise earlier hypotheses, but cannot fabricate evidence in the original image** **(S5)**.

## 2. System architecture: passage-level AI orchestrator and cold start

### 2.1 Passage-level inference loop and shared record

Instead of running a fixed linear pass, an **AI orchestrator** supervises each passage by reading a **Shared Passage Record** after every tool execution and selecting which open question to investigate next—or deciding when to stop **(S6)**. The loop cycles through four phases **(S6)**:

1. **Observe:** flag a geometric gap, split/merge anomaly, or cross-witness conflict.
2. **Form hypotheses:** retain competing readings and segmentation alternatives.
3. **Test a prediction:** invoke a targeted specialist tool.
4. **Verify and update:** inspect the original source crop and update the shared record.

The **Shared Passage Record** tracks four structured components **(S6)**:

- **Sources:** original image crops and the corresponding Quốc ngữ reference span.
- **Live alternatives:** candidate bounding boxes and competing readings.
- **Check history:** which tool ran, what evidence was returned, and its compute cost.
- **Decision:** accept, test again, or escalate for human review.

Every check enters the record, and **any proposed boundary requires support from the original witness before acceptance** **(S6)**.

> [!note] Supplementary — Orchestrator control flow across slides S6 and S23
> The passage-level loop in **(S6)** and the closed-loop stopping policy in **(S23)** together form a stateful, budgeted diagnostic controller:
>
> ```mermaid
> flowchart LR
>     Obs["Observe: flag gap or conflict"] --> Hyp["Form hypotheses: keep competing boxes/readings"]
>     Hyp --> Orch["AI orchestrator: read Shared Passage Record"]
>     Orch -->|"Select specialist tool"| Test["Test prediction on source crop"]
>     Test --> Ver["Verify and update record"]
>     Ver -->|"Sufficient evidence"| Acc["Accept supported state"]
>     Ver -->|"Budget left & justified"| Orch
>     Ver -->|"No new evidence / budget exhausted"| Abs["Abstain / send for review"]
> ```

### 2.2 Worked diagnostic branch: resolving a potentially merged box

The deck illustrates the orchestrator on a five-position passage (`r1`–`r5` in the Quốc ngữ reference) observed across three witnesses **(S7)**:

- **Paper A:** 4 proposed boxes (`r1`, `r2`, one wide box covering two marks, `r5`).
- **Paper B:** 5 proposed boxes aligned cleanly with `r1`–`r5`.
- **Bamboo C:** 2 visible regions followed by a damaged edge.

This creates two explicit competing hypotheses for Paper A **(S7)**:

- **H1 (Two glyphs share one box):** a vertical cut through Paper A's wide box at the local character spacing should separate two distinct ink groups.
- **H2 (Paper A has a shorter reading):** a single glyph accounts for the ink in Paper A, while Paper B and the Quốc ngữ reference still have five positions.

Other witnesses help *locate* the dispute, but **only Paper A itself can prove whether a cut is justified in Paper A** **(S7)**. In the worked 3-check resolution **(S8)**:

1. **Check 1 — Disagreement:** comparing the aligned passage shows where Paper B and the reference indicate a discrepancy in Paper A; both `H1` and `H2` remain open.
2. **Check 2 — Boundary check:** inspecting Paper A at full resolution reveals a low-ink gap between two ink groups at the local glyph spacing; the verifier accepts two boxes.
3. **Check 3 — Passage update:** rerunning recognition and alignment maps the two split boxes to positions `r3`–`r4`; if the visual marks remain consistent with several characters, both identities are explicitly recorded as **unknown** rather than guessed.

If the crop lacked a defensible low-ink boundary, the system would keep both alternatives alive and flag the disputed region for review **(S8)**.

### 2.3 Diffusion analogy and cold-start operation

The slides clarify how the iterative loop relates to—and differs from—generative **diffusion sampling** **(S9)**:

- **Diffusion sampling** starts from random noise and uses a learned reverse process to synthesize a denoised sample step by step.
- **Manuscript inference** keeps the **original image pixels strictly fixed** and iteratively updates competing *interpretations* (e.g., one glyph vs. two glyphs $\to$ boundary test $\to$ two supported boxes) using tool results; unlike diffusion, it can reopen an earlier hypothesis or terminate with an unknown reading **(S9)**.

Under **cold start** (when no Hán-Nôm OCR model exists yet), the system relies on geometry and recurring visual structure first, introducing identity supervision only when genuinely available **(S10)**:

1. **Normalize** (orientation, scale, contrast) $\to$ **2. Propose** (ink regions, columns, gaps) $\to$ **3. Cluster** (recurring visual glyphs) $\to$ **4. Align** (weak sequence anchors) $\to$ **5. Validate** (accept geometry only if visually supported) **(S10)**.

This separates what is **learnable directly from input data** (spatial boundaries, visual clusters, provisional correspondences) from what is **not uniquely identifiable** without external evidence (exact Unicode identity or reading under ambiguity). Thus, **a class-agnostic detector is valuable even before exact character recognition is possible** **(S10)**.

## 3. Visual perception: media normalization, layout signals, and reconciliation

### 3.1 Media-specific observation tools

Because physical artifacts distort strokes in medium-specific ways, preprocessing must **normalize the representation, not overwrite the physical evidence**, preserving reversible links to the raw scan **(S11)**:

| Medium | Typical visual challenges | Targeted observation / normalization tool |
| :--- | :--- | :--- |
| **Paper** | Fading, stains, ink bleed-through | Contrast / background estimation **(S11)** |
| **Bamboo** | Surface curvature, narrow slips, inter-strip gaps | Rectify each strip; estimate strip order **(S11)** |
| **Wood** | Wood grain, cracks, carved relief shadows | Directional texture suppression **(S11)** |
| **Stone** | Deep shadows, erosion, uneven illumination | Multi-illumination or local contrast **(S11)** |

Preprocessing generates additional, traceable views rather than replacing the original image **(S11)**.

### 3.2 Layout intelligence and multi-proposal reconciliation

Even when a detector misses a faded glyph, surrounding well-supported detections reveal local **column centerlines, glyph size, and inter-character spacing** **(S12)**. Layout intelligence uses these regularities to raise four **anomaly signals** **(S12)**:

- **Unexpected gap** (e.g., missing `玄` between `地` and `黃` in a vertical column).
- **Abnormal box height** (e.g., oversized box spanning `文章`).
- **Off-column proposal** (misaligned noise or stray artifact).
- **Unexpected local scale** (fragmented or oversized outlier).

Because **a missing detection has zero detector confidence**, layout geometry provides an independent reason to search a region **(S12)**.

Furthermore, multiple detectors or geometric heuristics (e.g., Observation A, B, and C) often observe different subsets of the true characters—for example, A misses `玄` and merges `黃宇`, B detects all five cleanly, and C recovers `玄` while still merging `黃宇` **(S13)**. Reconciling across proposal sets must **preserve split/merge alternatives**, because standard overlap suppression (NMS) alone cannot resolve one-to-many conflicts **(S13)**.

### 3.3 Targeted geometric recovery actions

No single preprocessing or post-processing rule fixes all geometric errors; each failure mode maps to a distinct candidate action **(S14)**:

- **Faded / missed character** (e.g., `地` missed between `天` and `玄`) $\to$ **Search original ROI** (region of interest) to recover a box if ink survives.
- **Merged characters** (e.g., `天 地` in one box) $\to$ **Propose split** into two candidate boxes.
- **Fragmented glyph** (e.g., left and right parts of `國` in separate boxes) $\to$ **Propose merge** into a single box.

Recovery is accepted **only where pixels and geometry support a visible instance**; otherwise the position is marked as an **inferred slot** rather than a detection **(S14)**.

## 4. Comparative inference: Quốc ngữ soft constraints, lattices, and visual retrieval

### 4.1 Quốc ngữ as a soft constraint and cross-witness passage matching

Using the classic verse *Nam quốc sơn hà Nam đế cư* (`南國山河南帝居`), the slides illustrate how a closely corresponding **Quốc ngữ** reading narrows expectations without dictating exact glyph identity **(S15)**: if the third glyph `山` (*sơn*) is severely faded, the alignment flags a *possible missed glyph* between `國` (*quốc*) and `河` (*hà*). Crucially, **if no surviving visual evidence exists at that position, the output must report an inferred slot, not a visual detection** **(S15)**.

When matching across multiple copies (**cross-witness matching**), the unit of alignment must be **passages, not pages**, because page/strip boundaries and editions differ **(S16)**:

- **Witness A (paper):** `南國山河南帝居` (all 7 visible).
- **Witness B (bamboo):** `山` faded, 6 clearly visible.
- **Witness C (stone):** position 5 (`南`) missing/damaged (empty dashed slot).
- **Quốc ngữ reference:** `Nam` – `quốc` – `sơn` – `hà` – `Nam` – `đế` – `cư`.

A missing position across witnesses may reflect an editorial omission, a physically damaged glyph, or a genuine reference divergence—so the system keeps all three alternatives open **(S16)**.

### 4.2 Candidate lattices and five-channel joint optimization

To avoid early commitment on splits or merges, the system builds a **candidate lattice** over alternative character cuts along a line—for example, on `國家天下太平` (*Quốc gia thiên hạ thái bình*) with faded `天` **(S17)**:

- **Hypothesis A (Merged):** 5 segments (`Cell`, `Cell`, wide `Merged` region, `Cell`, `Cell`).
- **Hypothesis B (Separated):** 6 segments (`Cell`, `Cell`, `Recovered`, `Cell`, `Cell`, `Cell`) aligned 1-to-1 with `Quốc` – `gia` – `thiên` – `hạ` – `thái` – `bình`.

Instead of scoring bounding boxes in isolation, **joint optimization** evaluates complete line-level paths across **five evidence channels** **(S18)**:

1. **Detection:** candidate detector support.
2. **Ink / boundary:** original pixel support inside boxes and low-ink gaps at cuts.
3. **Layout:** conformity with local glyph size and spacing.
4. **Reading:** compatibility with the Quốc ngữ reference span.
5. **Witnesses:** cross-copy correspondence at aligned positions.

The objective selects the path maximizing total evidence minus edit penalties (insertions, deletions, splits, merges), yielding either a **supported interpretation or explicit abstention** **(S18)**. Scores must be calibrated on independent data, and **text evidence alone must never fabricate visible ink** **(S18)**.

> [!note] Supplementary — Formalizing the five-channel lattice path objective and simulating joint inference
> Following **(S18)**, let $P$ be a path through the segmentation–alignment lattice mapping candidate visual segments $e \in P$ to reference syllables while permitting edit operations $op \in \text{edits}(P)$ (candidate skips, reference omissions, splits, merges). The path score is:
>
> $$S(P) = \sum_{e \in P} \bigl(w_{\text{det}}\phi_{\text{det}}(e) + w_{\text{ink}}\phi_{\text{ink}}(e) + w_{\text{lay}}\phi_{\text{lay}}(e) + w_{\text{read}}\phi_{\text{read}}(e) + w_{\text{wit}}\phi_{\text{wit}}(e)\bigr) - \sum_{op \in \text{edits}(P)} c(op)$$
>
> Below is a runnable stdlib-only Python simulation on the 7-character passage from **(S15–S16)** (`南國山河南帝居` / `Nam quoc son ha Nam de cu`). It compares a noisy baseline OCR output (containing a merged box, a missed faded glyph, and a fragmented glyph from **(S4)**) against joint lattice recovery + dynamic-programming alignment **(S17–S18)**, computing 1D IoU, CER **(S33)**, and the epistemic state separation from **(S25)**.
>
> ```python
> def levenshtein(a, b):
>     n, m = len(a), len(b)
>     dp = list(range(m + 1))
>     for i in range(1, n + 1):
>         prev, dp[0] = dp[0], i
>         for j in range(1, m + 1):
>             cost = 0 if a[i - 1] == b[j - 1] else 1
>             prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
>     return dp[m]
>
> def iou_1d(a, b):
>     inter = max(0, min(a[1], b[1]) - max(a[0], b[0]))
>     union = max(a[1], b[1]) - min(a[0], b[0])
>     return inter / union if union > 0 else 0.0
>
> def classify_epistemic_state(ink_score, char_pred, ink_thresh=0.25):
>     if ink_score < ink_thresh:
>         return "inferred_slot"
>     return "visible+supported" if char_pred != "?" else "visible+unidentified"
>
> def best_reading_alignment(candidates, ref_readings, match_lexicon):
>     n, m = len(candidates), len(ref_readings)
>     skip_cand_pen, omit_ref_pen = 0.8, 0.7
>     dp = [[-1e9] * (m + 1) for _ in range(n + 1)]
>     back = [[None] * (m + 1) for _ in range(n + 1)]
>     dp[0][0] = 0.0
>     for i in range(1, n + 1):
>         dp[i][0] = dp[i - 1][0] - skip_cand_pen
>         back[i][0] = ("skip_cand", i - 1, 0)
>     for j in range(1, m + 1):
>         dp[0][j] = dp[0][j - 1] - omit_ref_pen
>         back[0][j] = ("omit_ref", 0, j - 1)
>     for i in range(1, n + 1):
>         _, det_s, ink_s, lay_s, wit_s, top_char = candidates[i - 1]
>         for j in range(1, m + 1):
>             ref = ref_readings[j - 1]
>             read_s = 1.0 if top_char in match_lexicon.get(ref, ()) else (0.3 if top_char == "?" else -1.0)
>             score_match = det_s + ink_s + lay_s + wit_s + read_s
>             opts = [
>                 (dp[i - 1][j - 1] + score_match, ("align", i - 1, j - 1)),
>                 (dp[i - 1][j] - skip_cand_pen, ("skip_cand", i - 1, j)),
>                 (dp[i][j - 1] - omit_ref_pen, ("omit_ref", i, j - 1)),
>             ]
>             dp[i][j], back[i][j] = max(opts, key=lambda x: x[0])
>     path, i, j = [], n, m
>     while i > 0 or j > 0:
>         act, pi, pj = back[i][j]
>         path.append((act, i - 1 if act != "omit_ref" else None, j - 1 if act != "skip_cand" else None))
>         i, j = pi, pj
>     return round(dp[n][m], 2), list(reversed(path))
>
> gt_boxes = [(0, 10), (12, 22), (24, 34), (36, 46), (48, 58), (60, 70), (72, 82)]
> gt_chars = ["南", "國", "山", "河", "南", "帝", "居"]
> ref_qn = ["Nam", "quoc", "son", "ha", "Nam", "de", "cu"]
> lexicon = {"Nam": ("南",), "quoc": ("國",), "son": ("山",), "ha": ("河",), "de": ("帝",), "cu": ("居",)}
>
> base_boxes = [(0, 22), (36, 40), (41, 46), (48, 58), (60, 70), (72, 82)]
> base_chars = ["南", "?", "?", "南", "帝", "居"]
>
> joint_cands = [
>     ((0, 10), 0.7, 0.9, 0.9, 0.9, "南"),
>     ((12, 22), 0.7, 0.9, 0.9, 0.9, "國"),
>     ((24, 34), 0.1, 0.4, 0.9, 0.9, "?"),
>     ((36, 46), 0.7, 0.9, 0.9, 0.9, "河"),
>     ((48, 58), 0.9, 0.9, 0.9, 0.9, "南"),
>     ((60, 70), 0.9, 0.9, 0.9, 0.9, "帝"),
>     ((72, 82), 0.9, 0.9, 0.9, 0.9, "居"),
> ]
>
> best_score, alignment = best_reading_alignment(joint_cands, ref_qn, lexicon)
> base_ious = [max(iou_1d(gb, bb) for bb in base_boxes) for gb in gt_boxes]
> joint_ious = [iou_1d(gb, jc[0]) for gb, jc in zip(gt_boxes, joint_cands)]
> base_cer = levenshtein(base_chars, gt_chars) / len(gt_chars)
> joint_cer = levenshtein([c[5] for c in joint_cands], gt_chars) / len(gt_chars)
>
> print(f"Baseline mean IoU: {sum(base_ious)/len(base_ious):.3f}, CER: {base_cer:.3f}")
> print(f"Joint mean IoU: {sum(joint_ious)/len(joint_ious):.3f}, CER (abstained '?' at pos 3): {joint_cer:.3f}")
> print(f"Joint path score: {best_score}, aligned pairs: {sum(1 for a,_,_ in alignment if a=='align')}/{len(ref_qn)}")
> print("Pos 3 (ink=0.40):", classify_epistemic_state(0.40, "?"), "| Witness C pos 5 (ink=0.05):", classify_epistemic_state(0.05, "?"))
> # Baseline mean IoU: 0.630, CER: 0.429
> # Joint mean IoU: 1.000, CER (abstained '?' at pos 3): 0.143
> # Joint path score: 29.6, aligned pairs: 7/7
> # Pos 3 (ink=0.40): visible+unidentified | Witness C pos 5 (ink=0.05): inferred_slot
> ```

### 4.3 Hypothesis generation, visual retrieval, and component-aware search

When optional classifiers, dictionaries, or glyph inventories exist, they should act only as **complementary hypothesis generators**, never as unchecked final answers **(S19)**:

- Four candidate sources—**Visual clusters** (recurring glyphs), **OCR top-$k$** (optional model), **Reference / lexicon** (optional identity mapping), and **Other witnesses** (alternative written forms)—feed into a **Canonical candidate pool** (deduplicated while preserving graphic variants).
- An **Independent visual verification** step then ranks candidates or abstains.
- Evaluation must measure **candidate recall** separately from **final selection accuracy** **(S19)**.

For **visual retrieval** of an uncertain glyph (e.g., degraded `國`), search proceeds hierarchically: first within the **same witness**, then across **other witnesses**, while comparing **visual rivals** (e.g., `国` vs. `國` to inspect stroke differences) and treating **optional fonts** strictly as supplemental **(S20)**. Retrieval by visual similarity must **never equate similar shape, same written identity, and same reading** **(S20)**.

When a whole glyph is rare or unfamiliar (particularly in Nôm), **component-aware search** decomposes the character into spatial radicals—such as `明` $\to$ left component `日` + right component `月`—to retrieve candidates, though exact identification may still require an external inventory or human expert **(S21)**.

## 5. Adaptive recovery, uncertainty dimensions, and epistemic separation

### 5.1 Failure-to-tool routing and closed-loop stopping policy

To control compute cost, adaptive recovery starts with cheap, targeted operations and invokes heavier tools only when an unresolved hypothesis justifies them **(S22)**:

| Observed failure | Recovery action | Verification criterion |
| :--- | :--- | :--- |
| **Gap / missed character** | Layout-guided ROI search | Original-pixel support **(S22)** |
| **Merged or split glyph** | Projection / segmentation | Correct boundaries **(S22)** |
| **Faded or noisy glyph** | Alternate contrast view | Evidence survives transform **(S22)** |
| **Rare or ambiguous identity** | Visual retrieval / top-$k$ | Written-form agreement **(S22)** |
| **Edition mismatch** | Sequence realignment | Preserve actual variants **(S22)** |

The slides emphasize that **a deterministic routing policy is a strong baseline; learned or LLM-based routing must earn its added complexity** **(S22)**.

Under the **closed-loop decision policy** (**Observe / detect anomaly** $\to$ **Select and execute tool** $\to$ **Evaluate new proposal**), every tool output is treated as a new observation rather than an automatic edit **(S23)**. The loop terminates in **Accept**, **Abstain**, or **Retry with a different tool if justified**, stopping whenever evidence is sufficient, no new evidence is available, or the compute budget is exhausted **(S23)**.

### 5.2 Multi-dimensional uncertainty and observed vs. inferred evidence

Uncertainty cannot be collapsed into a single scalar confidence score, because each inference dimension can succeed or fail independently **(S24)**:

- **Geometry:** *Supported* (visible boundary clearly localized).
- **Identity:** *Uncertain* (two plausible glyph candidates remain).
- **Reading:** *Supported* (Quốc ngữ reference agrees).
- **Alignment:** *Provisional* (possible edition difference).

Every output must therefore report **separate confidence and provenance per dimension**, with an explicit unresolved state **(S24)**.

For historical fidelity, every position in a witness must strictly belong to one of three epistemic categories **(S25)**:

1. **Visible + supported** (e.g., clear `天`) $\to$ accepted character box.
2. **Visible + unidentified** (e.g., faded `地`) $\to$ accepted box only; identity unresolved.
3. **Expected but absent** (empty dashed region) $\to$ inferred slot, **not** a detection.

Even if generative image restoration (inpainting) is used to visualize a hypothesis, **it can never become evidence of original strokes** **(S25)**.

## 6. Learning from heterogeneous supervision and the data flywheel

### 6.1 Dataset supervision spectrum and weak sequence alignment

Available historical datasets carry uneven annotation granularity **(S26)**:

- **Raw pages / surfaces** $\to$ layout modeling and self-supervision.
- **Line + Hán-Nôm text** $\to$ weak segmentation and sequence modeling.
- **Glyph crops + labels** $\to$ recognition and retrieval.
- **Page + character boxes** $\to$ supervised detection.
- **Parallel witnesses** $\to$ cross-media correspondence.
- **Quốc ngữ reference** $\to$ reading and sequence constraints.

All sources should be tracked in a **versioned training-data catalog** recording granularity, label quality, provenance, and splits—never inventing labels for unavailable tasks and **never treating unannotated characters as background** **(S26)**.

Where only image/text pairs exist, **weak supervision** uses reliable sequence alignment against a known Hán-Nôm line or closely corresponding Quốc ngữ reading to propose **provisional character boxes** **(S27)**. Because alignment constrains character *order and count* rather than exact pixel boundaries, **visual validation remains mandatory for accurate box extents** **(S27)**.

### 6.2 Multi-teacher distillation, cross-media embeddings, and synthetic variation

The full multi-channel inference system is too expensive for large-scale deployment, so it can act as a **multi-teacher** (**Geometry** + **Layout** + **Cross-witness** + optional **Recognition**) generating **consensus pseudo-label candidates** **(S28)**. Before training a smaller, faster **student detector**, candidates must pass an **independent quality gate**, and test sets must remain strictly isolated because **agreement across teachers is not ground truth** **(S28)**.

To bridge material and degradation gaps across paper, bamboo, wood, and stone, aligned glyphs (e.g., `國` across four media) provide candidate positive pairs for **cross-media visual representation learning** **(S29)**. However, **corresponding textual positions are not automatically same-identity positive pairs** (due to variant forms or substitutions), so embeddings should be **identity-aware** and preserve written-form distinctions **(S29)**.

Controlled **synthetic variations** (**Clean**, **Faded**, **Grain / texture**, **Distorted**) generated from optional glyph sources or validated crops can expand robustness while preserving exact geometry and corruption metadata—provided **real historical media remains the final evaluation target** **(S30)**.

### 6.3 Shared encoder extension and the gated data flywheel

As a **long-term extension**, page images, glyph crops, and line images could feed a **shared visual encoder** (capturing strokes, components, texture, and spatial features) with task-specific heads (**Detection**, **Recognition**, **Retrieval**, **Layout**, **Sequence**) trained only on samples carrying valid supervision for each head **(S31)**. However, **specialist models must be benchmarked first; shared training must empirically earn its place** **(S31)**.

Over time, a **data flywheel** (**Existing data** $\to$ **Train models** $\to$ **Infer new work** $\to$ **Verify** via independent gates $\to$ **Curate** versioned labels) enables continuous improvement as new works are digitized—strictly separating the learning loop from production decisions, maintaining a **locked independent evaluation set**, and promoting new models only after independent verification **(S32)**.

## 7. Evaluation framework, ablation ladder, and research roadmap

### 7.1 Task-independent metrics

The benchmark must measure four tasks independently so that gains in one dimension do not mask failures in another **(S33)**:

| Evaluation dimension | Concrete metrics proposed | Core principle |
| :--- | :--- | :--- |
| **01 Geometry** | Precision / recall, IoU, mAP, split / merge error | Count accuracy $\neq$ segmentation accuracy **(S33)** |
| **02 Recognition** | Character accuracy, top-$k$ recall, CER, variant fidelity | Preserve graphic variants vs. normalized forms **(S33)** |
| **03 Alignment** | Correct correspondence, insertions / omissions, passage coverage | Account for real edition differences **(S33)** |
| **04 Reliability** | Risk–coverage, recovery precision, review burden, compute cost | Measure abstention quality and routing efficiency **(S33)** |

> [!note] Supplementary — Standard definitions of CER and IoU referenced in S33
> In **(S33)**, **Character Error Rate (CER)** measures string edit distance (substitutions $S$, deletions $D$, insertions $I$) normalized by reference length $N_{\text{ref}}$, while **Intersection over Union (IoU)** measures box overlap between predicted box $B_{\text{pred}}$ and ground-truth box $B_{\text{gt}}$:
>
> $$\text{CER} = \frac{S + D + I}{N_{\text{ref}}}, \qquad \text{IoU}(B_{\text{pred}}, B_{\text{gt}}) = \frac{|B_{\text{pred}} \cap B_{\text{gt}}|}{|B_{\text{pred}} \cup B_{\text{gt}}|}$$
>
> Note the slide's warning **(S33)**: a detector predicting 6 boxes on a 6-character line can achieve 100% count accuracy while having severe split/merge errors (one merged double-character box and one fragmented glyph box), which IoU and split/merge error rate immediately expose.

### 7.2 Ablation ladder, practical roadmap, and research questions

To isolate each component's contribution against simple baselines and equal-compute alternatives, the proposal specifies a seven-step **ablation ladder** evaluated on **independent held-out works, media, and witnesses**, reporting both improvements and regressions **(S34)**:

- `A0`: Geometry-only baseline
- `A1`: + Layout gap recovery
- `A2`: + Reference alignment
- `A3`: + Cross-witness reconciliation
- `A4`: + Joint hypothesis search
- `A5`: + Adaptive recovery / verification
- `A6`: + Validated pseudo-label training

Execution follows a **six-stage practical roadmap** starting from minimal data: **1. Inventory** (media, work links, reference fidelity) $\to$ **2. Baseline** (class-agnostic layout and detection) $\to$ **3. Alignment** (passage anchoring) $\to$ **4. Joint inference** (gap recovery, split/merge resolution) $\to$ **5. Verify** (benchmark, calibrate, export) $\to$ **6. Learn** (train specialists only when data justifies it) **(S35)**. Thus, **the first milestone is reliable geometry and alignment, not a massive end-to-end model** **(S35)**.

Four testable **research questions** frame future experiments **(S36)**:

- **RQ1 (Reference guidance):** Does Quốc ngữ reference guidance improve localization beyond geometry alone?
- **RQ2 (Cross-witness recovery):** Do independent witnesses improve detection across media?
- **RQ3 (Adaptive inference):** Does adaptive tool routing reduce errors or compute cost versus fixed processing?
- **RQ4 (Pseudo-label learning):** Can validated pseudo-labels improve a detector on unseen works?

The slides explicitly note that `RQ1`–`RQ4` are **hypotheses to investigate, not established results or novelty claims** **(S36)**.

### 7.3 Research vision and selected methodological references

The closing synthesis unites **Visual evidence** (*Where is it?*), **Linguistic evidence** (*How is it read?*), and **Historical witnesses** (*What differs?*) into **Supported geometry · identity · reading**, guided by three imperatives: *preserve historical differences, make uncertainty visible, and learn only from verified evidence* **(S37)**.

Three external papers are cited as **methodological starting points** (explicitly noting that the deck's diagrams are original conceptual adaptations, not evidence of achieved Hán-Nôm results) **(S38)**:

- **EpiAgent** (Zhu et al., CVPR 2026) — adaptive observation, planning, tool execution, and reevaluation.
- **Soft Teacher** (Xu et al., ICCV 2021) — semi-supervised object detection and quality-weighted pseudo-labeling.
- **DINOv2** (Oquab et al., 2023/2024) — self-supervised visual representation learning.

## Common misconceptions and important distinctions

- **Quốc ngữ alignment $\neq$ character identity recognition:** A Quốc ngữ reading constrains candidate pronunciations and sequence count, but homophones, graphic variants, and textual substitutions mean a reading alone cannot uniquely determine the written Hán-Nôm glyph **(S3, S15, S20)**.
- **Inferred slot $\neq$ visual detection:** If layout and Quốc ngữ alignment expect a character where no surviving ink is visible, the system must emit an *inferred slot* rather than hallucinating a bounding box or treating generative restoration as stroke evidence **(S14–S15, S25)**.
- **Correct character count $\neq$ correct segmentation:** One merged two-character box plus one fragmented two-box character yields the exact true character count while failing both IoU and split/merge error metrics **(S13, S33)**.
- **Cross-witness alignment $\neq$ identical characters:** Aligning Witness A, B, and C at the passage level does not mean every corresponding slot contains the same glyph; variant characters and genuine editorial omissions must be preserved as distinct written forms, not collapsed as contrastive positive pairs **(S2, S16, S29)**.
- **Teacher consensus $\neq$ ground truth:** Multi-teacher agreement on pseudo-labels requires an independent quality gate and held-out evaluation before training student detectors **(S28, S32)**.
- **Conceptual proposal $\neq$ empirical benchmark:** As stated on **(S1, S36, S38)**, the framework and `RQ1`–`RQ4` represent a research design requiring empirical validation on real Hán-Nôm witnesses.

## Summary

- Historical Hán-Nôm documents span paper, bamboo, wood, and stone witnesses with severe degradation, splits, merges, and editorial variants **(S1–S4)**.
- Rather than a rigid Detect $\to$ Recognize $\to$ Align pipeline, the proposal uses an **AI orchestrator** and **Shared Passage Record** to keep competing hypotheses alive until verified against original pixels **(S5–S8)**.
- **Visual perception** combines media-specific normalization, layout anomaly detection, and split/merge/ROI recovery **(S11–S14)**, while **comparative inference** optimizes a five-channel lattice objective coupling detection, ink, layout, Quốc ngữ reading, and cross-witness correspondence **(S15–S21)**.
- **Adaptive recovery** routes specific failures to cheap tools first and reports separate status/provenance across geometry, identity, reading, and alignment **(S22–S25)**.
- **Learning from data** leverages weak alignment, quality-gated multi-teacher pseudo-labels, identity-aware cross-media embeddings, and controlled synthetic corruptions inside a locked-benchmark data flywheel **(S26–S32)**, evaluated via independent metrics and an `A0`–`A6` ablation ladder **(S33–S38)**.

## Review and potential oral questions

1. **Problem framing & failure modes:** Why do conventional sequential OCR pipelines (`Detect -> Recognize -> Align`) fail catastrophically on historical Hán-Nôm manuscripts, and what are the four concrete failure modes illustrated in **(S4)**?
2. **Epistemic separation:** Explain the difference between *visible + supported*, *visible + unidentified*, and *expected but absent (inferred slot)* **(S25)**. Why would treating generative image restoration as stroke evidence violate historical fidelity?
3. **Orchestrator vs. diffusion:** In what sense is passage-level iterative inference analogous to diffusion sampling, and what are the two critical differences regarding the input pixels and stopping behavior **(S9)**?
4. **Worked split/merge dispute:** In the Paper A vs. Paper B vs. Bamboo C example **(S7–S8)**, Paper B and the Quốc ngữ reference suggest five positions while Paper A shows four boxes. Why can't Paper B and the reference *by themselves* authorize splitting Paper A's wide box?
5. **Cold-start feasibility:** Suppose you have zero labeled Hán-Nôm character recognition models and zero dictionaries. What can still be learned directly from raw witness images, and where does identifiability break down **(S10)**?
6. **Quốc ngữ as a soft constraint:** Give a concrete NLP reason why Quốc ngữ alignment is only a *soft* constraint on Hán-Nôm character identity, even when the passage reading is 100% known **(S3, S15, S20)**.
7. **Evaluation pitfalls:** Why is character count accuracy (or even passage-level BLEU/reading accuracy) insufficient to evaluate Hán-Nôm OCR segmentation? How do the four metric groups in **(S33)** fix this?
8. **Cross-media representation learning:** Why does **(S29)** warn that corresponding textual positions across Paper, Bamboo, Wood, and Stone witnesses are *not* automatically positive pairs for contrastive representation learning?
9. **Pseudo-labeling & data leakage:** In the multi-teacher distillation and data flywheel design **(S28, S32)**, what safeguards prevent confirmation bias and test-set contamination?
10. **Routing policy & ablations:** Why does **(S22)** argue that a deterministic failure-to-tool policy is a strong baseline over LLM routing, and how does the `A0`–`A6` ablation ladder **(S34)** test whether each added component actually earns its compute cost?

> [!question]- Short answers
> 1. Sequential pipelines commit hard bounding boxes and character labels early: a missed faded stroke has zero confidence and is dropped forever, a merged box forces recognition on two glyphs at once, and a fragmented glyph feeds isolated radicals to recognition. The four failure modes are **(1) missed character** (faded strokes), **(2) merged characters** (touching/oversized box), **(3) fragmented glyph** (disconnected radicals split into separate boxes), and **(4) textual mismatch** (edition omits or alters a word) **(S4–S5)**.
> 2. *Visible + supported* means ink evidence supports a box and identity is resolved; *visible + unidentified* means a box is grounded in surviving pixels, but its Unicode identity remains ambiguous (abstain rather than guess); *expected but absent* means alignment/layout predicts a position where no ink survives—reported as an *inferred slot*, never a detection. Generative restoration fabricates plausible strokes that were not physically observed, corrupting paleographic provenance **(S25)**.
> 3. Both refine a state over multiple steps (analogous to progressive denoising). However, **(a)** manuscript inference keeps the **original pixels strictly fixed** (updating only *interpretations*/hypotheses, not pixels), and **(b)** the orchestrator can **reopen** an earlier hypothesis or **stop with an unknown reading** rather than forcing a complete sample **(S9)**.
> 4. Other witnesses can locate *where* a discrepancy occurs, and the reference suggests two expected positions (`r3–r4`), but Paper A might genuinely have a shorter reading or omission (`H2`). Therefore, Paper A's original high-resolution crop must provide direct pixel evidence (e.g., a low-ink gap at local glyph spacing) before accepting a split (`H1`) **(S7–S8)**.
> 5. Under cold start, a system can normalize media, propose class-agnostic ink regions/columns/gaps, cluster recurring visual glyphs, and infer provisional correspondences to weak sequence anchors—making a **class-agnostic detector** useful immediately. Exact Unicode character identity and disambiguated readings remain non-identifiable without external dictionaries, inventories, or labels **(S10)**.
> 6. First, Hán-Nôm has extensive homophony and one-to-many sound-to-script mappings (multiple Hán or Nôm characters share the same Quốc ngữ syllable). Second, scribal/regional graphic variants and genuine textual differences mean the physical witness may write a different character than a canonical edition **(S3, S15–S16, S20)**.
> 7. A line with one merged box (`-1`) and one split glyph (`+1`) has the exact right box count (`0` net error) while getting both bounding boxes wrong. Separating **(01) Geometry** (IoU, mAP, split/merge error), **(02) Recognition** (CER, top-$k$ recall, variant fidelity), **(03) Alignment** (correspondence, insertions/omissions), and **(04) Reliability** (risk–coverage, cost) prevents one task from hiding errors in another **(S33)**.
> 8. Two witnesses aligned at the same textual position may use different graphic variants, synonyms, or scribal substitutions—or one may be damaged/misaligned. Treating them blindly as positive pairs pulls distinct written forms together in embedding space, erasing variant fidelity **(S29)**.
> 9. First, consensus pseudo-labels must pass an **independent quality gate** (never treating teacher agreement as ground truth). Second, unannotated characters must not be treated as negative background. Third, a **locked independent evaluation set** of held-out works, media, and witnesses must remain strictly isolated from the flywheel **(S26, S28, S32, S34)**.
> 10. A deterministic rule table directly maps observable anomalies (gap $\to$ ROI search, abnormal width $\to$ projection split, low contrast $\to$ alternate view) at negligible latency and cost, whereas learned/LLM routing adds cost and variance that must be justified against equal-compute baselines. The `A0`–`A6` ladder adds one mechanism at a time (layout $\to$ alignment $\to$ cross-witness $\to$ joint search $\to$ adaptive verification $\to$ pseudo-label training) on held-out works to quantify both gains and regressions **(S22, S34)**.

## References

- Seminar presentation: `Nâng cao độ chính xác nhận dạng chữ Hán Nôm nhờ dóng hàng Quốc ngữ (local teaching source)` (slides 1–38, private course material, not published).
- Zhu et al. (CVPR 2026). *EpiAgent: Adaptive observation, planning, tool execution and reevaluation* (`https://arxiv.org/abs/2604.09367`) **(S38)**.
- Xu et al. (ICCV 2021). *Soft Teacher: End-to-End Semi-Supervised Object Detection with Soft Teacher* (`https://arxiv.org/abs/2106.09018`) **(S38)**.
- Oquab et al. (2023/2024). *DINOv2: Learning Robust Visual Features without Supervision* (`https://arxiv.org/abs/2304.07193`) **(S38)**.

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
