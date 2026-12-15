---
title: Seminar Text Recovery in Images with Diffusion Models — Text-Aware Image Restoration (TeReDiff)
note_id: natural-language-processing-research-seminars-text-recovery-images-diffusion-models
lang: en
type: article
order: 209
sources:
  - "Research on Text Recovery in Images Using Diffusion Models (TeReDiff) (local teaching source) (slides 1–24)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - nlp
  - diffusion-models
  - text-restoration
  - ocr
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Seminar paper review of **TeReDiff** (*Text-Aware Image Restoration with Diffusion Models*, Jaewon Min et al., 2025, `arXiv:2506.09993v2`, 24 slides, local teaching source) **(S1–S24)**. **(S14)** means "slide 14". Visual diagrams and sample restorations (S1–S2, S9–S17, S19, S21, S23) were rendered and inspected as images. Group identifiers are omitted.
> **Original vs. supplementary.** Plain paragraphs follow the slides closely in clear, beginner-friendly steps with slide citations. Blocks titled **Supplementary** add conceptual intuition and a runnable Python script checking every slide delta and loss formula.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

If you zoom in on a blurry photo of a street sign, an ordinary diffusion image restorer can make the image look crisp and high-resolution—yet quietly turn the word **`taxi`** into nonsensical digits **`126`** **(S2, S23)**. Why? Because general image restoration focuses on textures that *look realistic*, not on preserving **exact spelling**.

This seminar reviews **TeReDiff** (Min et al., 2025), a framework for **Text-Aware Image Restoration (TAIR)**: restoring whole degraded scenes cleanly *while reading and faithfully spelling every word inside them* **(S1, S3)**. To achieve this, the authors curate a high-quality dataset (**SA-Text**, 105,330 crops) and tightly couple a **diffusion image restorer** (`ControlNet` + `Stable Diffusion 2.1 U-Net`) with a **text-spotting reader** (`TESTR`) through shared multi-scale features, dynamic prompts across denoising steps, and three-stage joint training **(S8–S17)**.

**Learning objectives.** After reading this note, you should be able to:

- Explain **text–image hallucination** and why neither **cropped-text super-resolution** (`TSRN`, `TATT`, `DiffTSR`) nor **standard full-scene diffusion** (`DiffBIR`) solves full-scene text restoration cleanly **(S2–S7)**.
- Trace the three-stage curation pipeline behind **SA-Text** (`105,330` crops from `SA-1B`): two-pass detection, dual-VLM transcription agreement (`Qwen2.5-VL` + `OVIS2`), and `Qwen2.5-VL` sharpness filtering **(S8–S11)**.
- Explain **TeReDiff**'s three unifying mechanisms — **multi-task feature sharing**, **three-stage joint training** ($L = L_{\text{diff}} + \lambda(L_{\text{enc}} + L_{\text{dec}})$), and **dynamic prompt guidance** from denoising step $t$ to $t-1$ **(S12–S17)**.
- Interpret **TeReDiff**'s gains over **DiffBIR** across synthetic (`SA-Text`), real (`RealSR`/`DRealSR`), fidelity (`SSIM`/`LPIPS`), human preference (`98.5%` text / `89.0%` image), and component ablations **(S18–S23)**.

## 1. Motivation and Related Work: Why Restoring Text in Scenes Is Hard

Suppose a camera sees a degraded blue road sign saying **`taxi Only`** **(S2)**. Standard full-scene diffusion (`DiffBIR`) recovers a sharp-looking sign, yet draws crisp digits **`126 Oniy`** instead of `taxi Only` — enough to mislead a navigation system about which vehicles can enter the lane **(S2, S23)**. This failure is called **text–image hallucination**: plausible-looking strokes spell the wrong word **(S2)**.

Existing methods split into **two main camps**, each leaving a major blind spot **(S3–S6)**:

| Approach | Representative Papers | How it works | Core limitation | Slide |
| --- | --- | --- | --- | --- |
| **1. Cropped-text super-resolution** | `TSRN` (order & letter boundaries), `TATT` (pretrained reader alignment), `DiffTSR` (jointly denoise cropped image + text) | Zooms tightly into a single cropped word box and sharpens only that crop | Blind to clues outside the crop — cannot read hints from the rest of the storefront or scene | S3–S5 |
| **2. Full-scene diffusion restoration** | `DiffBIR` (general visual restoration); text-guided variants: `TextSR`, `UniT` (predicted words), `TADiSR` (locates text), `TiGeSR` (restores shapes first) | Restores the entire photo at once using learned visual textures | Can generate crisp strokes that change the actual letters (`taxi` → `126`), misreading surrounding icons (e.g., guessing `bus` from a bus icon when the box says `taxi`) | S3, S6–S7 |

This tension also exposes a **context vs. fidelity trade-off** **(S7)**: scene context helps disambiguate blurry letters, yet a misleading icon (like a bus symbol above the box `taxi`) can tempt a predictor into the wrong word. Filtering uncertain predictions (`TGSR`) boosts precision at the expense of slightly lower recall — underscoring why models need both **clean paired images** and **verified word labels** **(S7)**.

## 2. The SA-Text Dataset: Three-Stage Curation from SA-1B

To train and evaluate text restoration properly, you need sharp ground-truth photos *paired* with exact word polygons and spelling labels **(S7–S8)**. Starting from **SA-1B**, Min et al. run a **3-stage curation pipeline** producing **105,330 cropped scene patches** (`512 x 512`) **(S8–S11)**:

```mermaid
flowchart LR
    S1["Stage 1: Two-pass Detection<br/>Scan scene -> crop 512x512 patches -> re-detect small text"] --> S2["Stage 2: Dual-VLM Consensus<br/>Read box with Qwen2.5-VL + OVIS2 -> keep exact matches only"]
    S2 --> S3["Stage 3: Sharpness Filter<br/>Qwen2.5-VL classifies blur L1/L2/L3 -> keep Level 3 only"]
```

*Caption: The three-stage SA-Text dataset curation pipeline summarized from Slides 8–11 (producing 105,330 sharp, label-verified patches).*

1. **Stage 1 — Find tiny text with a second detection pass** **(S9)**: a single full-scene detector scan catches obvious numbers (such as door `305`) but misses tiny nearby numbers (`304`). The pipeline crops `512 x 512` patches containing at least one text instance, then **runs the detector a second time on each zoomed patch** — now finding `304` beside `305` **(S9)**.
2. **Stage 2 — Keep labels only when two VLMs agree** **(S10)**: two Vision–Language Models (**`Qwen2.5-VL`** and **`OVIS2`**) independently read each cropped box. If they disagree (`"307"` vs. `"304"`), the label is **discarded**; only exact matches (both read `"306"`) are kept as clean location–text pairs **(S10)**.
3. **Stage 3 — Filter out blurry "ground truths"** **(S11)**: a VLM can often still guess a blurry word correctly, making that patch unsafe as a sharp restoration target. So `Qwen2.5-VL` is prompted to rate every patch as `Level 1` (*blurry, lacks clarity*), `Level 2` (*somewhat clear, minor blurriness*), or `Level 3` (*very clear and sharp*). Levels 1–2 are rejected, leaving only crisp **Level 3** patches as targets **(S11)**.

## 3. TeReDiff Architecture, Training, and Inference

**TeReDiff** solves text–image hallucination by uniting an image restorer and a scene-text reader inside a single feedback loop powered by **three core mechanisms** **(S12–S13)**:

1. **Multi-task feature sharing** — instead of running a separate `ResNet-50` backbone for text spotting, the reader directly reads multi-scale internal feature maps pulled from the diffusion U-Net decoder **(S12, S15)**.
2. **Joint training** — OCR location and spelling losses flow backward through those shared U-Net features, forcing the diffusion network to represent crisp letter shapes rather than generic textures **(S12, S16)**.
3. **Dynamic textual prompt guidance** — words spotted at denoising step $t$ are formatted into an updated text prompt $p_{t-1}$ to guide the very next denoising step $t-1$, refining legibility step by step **(S12, S17)**.

### 3.1 Diffusion restorer and shared-feature text spotter

- **Diffusion restoration backbone (S14):** A degraded low-quality image $I_{\text{lq}}$ passes first through a lightweight degradation-removal module (`SwinIR`) and a `VAE encoder` to create condition $c$. During training, a clean high-quality target (`HQ image`) is encoded into $z_0$ and corrupted with Gaussian noise to $z_t$. **`ControlNet (DiffBIR)`** receives $c_t = \text{concat}(z_t, c)$, timestep $t$, and text prompt $p_t$, giving spatial guidance to a **`Stable Diffusion 2.1 U-Net`** as it predicts added noise $\hat{\epsilon}_t$ **(S14)**.
- **Shared-feature text spotter (`TESTR`, S15):** Rather than extracting features from scratch with ResNet-50, TeReDiff extracts **four U-Net decoder feature maps**, aligns and stacks them via convolutions into shared feature tensor $F \in \mathbb{R}^{9{,}472 \times 256}$, and feeds $F$ into a **deformable-attention Diffusion Feature Encoder** (`TESTR` architecture). Two parallel decoders emit **100 queries each** — a **Detection decoder** predicting 16-point polygons $d^{(i)}$ and a **Recognition decoder** predicting up to 25 characters $r^{(i)}$ — keeping pairs $(d^{(i)}, r^{(i)})$ with confidence $> 0.5$ **(S15)**.

### 3.2 Three-stage joint training pipeline

| Training Stage | Trainable Modules | Frozen Modules | Objective / Role | Slide |
| --- | --- | --- | --- | --- |
| **1. Train restorer** | `U-Net` + `ControlNet` | Reader (`TESTR`) | Use text prompts to predict added diffusion noise and minimize $L_{\text{diff}}$ | S16 |
| **2. Train reader** | `TESTR` encoder & decoders | Restorer (`U-Net` + `ControlNet`) | Perform Hungarian matching and minimize location + text losses $L_{\text{enc}} + L_{\text{dec}}$ | S16 |
| **3. Fine-tune both** | Both restorer + reader jointly | None | Cut learning rate from $10^{-4}$ to $10^{-5}$ so text-spotting errors directly reshape shared U-Net features | S16 |

The joint objective combines diffusion reconstruction with text spotting weighted by $\lambda = 0.01$ **(S16)**:

$$
L = L_{\text{diff}} + \lambda\,(L_{\text{enc}} + L_{\text{dec}}), \qquad \lambda = 0.01
$$

### 3.3 Dynamic prompt guidance during inference

```mermaid
flowchart LR
    U["Diffusion Restoration<br/>U-Net + ControlNet"] --> T["Text-Spotting Module<br/>TESTR encoder + decoders"]
    T --> P["Prompt Builder<br/>Prompter({r(i)})"]
    P -->|Prompt pt-1 feeds next denoising step t-1| U
```

*Caption: Dynamic step-to-step inference loop adapted from Slide 17 (Min et al., 2025, Fig. 5(c) and Fig. 6).*

At denoising step $t$, the reader inspects U-Net decoder features and predicts candidate words (for instance `LOUIS VUITTON` on a storefront sign) **(S17)**. `Prompter({r^(i)})` turns those predictions into a descriptive prompt $p_{t-1}$ fed back into denoising step $t-1$ — helping the restorer sharpen exact strokes while allowing the reader to revise uncertain letters on cleaner subsequent steps **(S17)**.

## 4. Experimental Evaluation, Image Quality, and Ablations

TeReDiff is evaluated against **`DiffBIR`** on two benchmarks using two independent end-to-end OCR readers (**`ABCNet v2`** and **`TESTR`**, where end-to-end F1 requires **both** accurate box localization and exact character spelling) **(S18)**:

- **`SA-Text` benchmark** **(S18–S19)**: `1,000` held-out images tested at three synthetic degradation severities (`Mild`, `Moderate`, `Severe`).

| Degradation Level | `DiffBIR` (`TESTR` F1, no lexicon) | `TeReDiff` (`TESTR` F1, no lexicon) | Gain | Slide |
| --- | --- | --- | --- | --- |
| **Mild** | `25.51` | **`28.19`** | `+2.68` | S19 |
| **Moderate** | `21.64` | **`26.39`** | `+4.75` | S19 |
| **Severe** | `15.61` | **`19.92`** | `+4.31` | S19 |

Even with a `+4.31` jump on **Severe** degradation, end-to-end F1 still remains below `20`, showing how hard extreme blur stays **(S19)**.

- **`Real-Text` benchmark (`RealSR` & `DRealSR` natural photographs)** **(S18, S20)**:

| Lexicon Setting | `DiffBIR` (`TESTR` F1) | `TeReDiff` (`TESTR` F1) | Gain over `DiffBIR` | Slide |
| --- | --- | --- | --- | --- |
| **None (no lexicon)** | `39.27` | **`49.39`** | **`+10.12`** | S20 |
| **Full lexicon** | `46.11` | **`56.45`** | **`+10.34`** | S20 |

Notice an important detail on Slide 20: without a lexicon, `TESTR` already scores **`47.08`** on the *unrestored* low-quality input photograph! `DiffBIR` actually *drops* readability down to `39.27` due to text hallucinations (`-7.81`), whereas `TeReDiff` raises it to `49.39` (`+2.31` above the raw low-quality input and `+10.12` above `DiffBIR`) **(S20)**.

- **Image fidelity & human preference (`SA-Text` & user study)** **(S21)**:
  - **SSIM** (structural similarity, higher is better) improves from **`0.4965` → `0.5717`**.
  - **LPIPS** (perceptual distance, lower is better) drops from **`0.3636` → `0.2828`**.
  - In a **21-person study** across `10` examples (`5` severe `SA-Text` + `5` `Real-Text`), humans preferred `TeReDiff` over `DiffBIR` **`98.5%`** of the time for **text quality** and **`89.0%`** of the time for overall **image quality** **(S21)**.

### What actually drives the gain? (Ablations on SA-Text Level 2, S22)

1. **Joint training helps even *without* dynamic prompts:** fine-tuning both modules in Stage 3 pushes detection F1 from **`59.99` → `67.50` (`+7.51`)** **(S22)**.
2. **Natural-sentence prompts beat raw tags:** phrasing predicted words inside a sentence raises reading F1 from **`24.26` → `26.39` (`+2.13`)** **(S22)**.
3. **Internal reader vs. external `LLaVA`:** `LLaVA` at Stage 1 scores `24.76` vs. `26.39` for TeReDiff's internal reader at Stage 3 (two variables change: reader source and training stage) **(S22)**.
4. **Substantial headroom remains:** replacing predicted words with **ground-truth words** at Stage 3 jumps reading F1 to **`33.31` (`+6.92` above `26.39`)**, proving better early text spotting can still unlock large gains **(S22)**.

In qualitative takeaway (Slide 23), `TeReDiff` cleanly recovers **`taxi Only`** matching the ground-truth sign, though very small letters and heavy background clutter can still cause sharp-looking errors **(S23)**.

> [!note] Supplementary — Verifying TeReDiff score deltas and loss weighting in Python
> This quick pure-Python script cross-checks every arithmetic gain across Slides 16 and 19–22 (SA-Text/Real-Text improvements, DiffBIR's drop below raw LQ input, ablation deltas, SSIM/LPIPS shifts, and a sample Stage-3 loss weighting with $\lambda = 0.01$):
>
> ```python
> # Verify TeReDiff score deltas (S19-S22) and joint loss weighting (S16)
> sa_text = [("Mild", 25.51, 28.19), ("Moderate", 21.64, 26.39), ("Severe", 15.61, 19.92)]
> for lvl, db, tr in sa_text:
>     print(f"SA-Text {lvl:8s}: {tr:.2f} - {db:.2f} = {tr - db:+.2f}")
>
> for lex, db, tr in [("None", 39.27, 49.39), ("Full", 46.11, 56.45)]:
>     print(f"Real-Text ({lex:4s}): {tr:.2f} - {db:.2f} = {tr - db:+.2f}")
>
> lq_input = 47.08
> print(f"vs LQ raw input (47.08): DiffBIR={39.27 - lq_input:+.2f}, TeReDiff={49.39 - lq_input:+.2f}")
> print(f"Ablations (S22): joint_det={67.50 - 59.99:+.2f}, prompt={26.39 - 24.26:+.2f}, gt_room={33.31 - 26.39:+.2f}")
> print(f"Quality (S21): SSIM={0.5717 - 0.4965:+.4f}, LPIPS={0.2828 - 0.3636:+.4f}")
> print(f"Joint loss example (lam=0.01): {0.0840 + 0.01 * (0.52 + 1.18):.4f}")
> # SA-Text Mild    : 28.19 - 25.51 = +2.68
> # SA-Text Moderate: 26.39 - 21.64 = +4.75
> # SA-Text Severe  : 19.92 - 15.61 = +4.31
> # Real-Text (None): 49.39 - 39.27 = +10.12
> # Real-Text (Full): 56.45 - 46.11 = +10.34
> # vs LQ raw input (47.08): DiffBIR=-7.81, TeReDiff=+2.31
> # Ablations (S22): joint_det=+7.51, prompt=+2.13, gt_room=+6.92
> # Quality (S21): SSIM=+0.0752, LPIPS=-0.0808
> # Joint loss example (lam=0.01): 0.1010
> ```

## Common misconceptions and important distinctions

- **Sharp letters $\neq$ accurate restoration:** `DiffBIR` generates crisp, realistic-looking digits (`126`) on a blurry blue patch where the true word was `taxi`, actually scoring **7.81 F1 points worse** than the unrestored low-quality image on `Real-Text` (`39.27` vs. `47.08`) **(S2, S20, S23)**.
- **Readable blurry text is NOT good restoration ground truth:** Stage 3 of `SA-Text` intentionally discards `Level 1` and `Level 2` patches even when a VLM reads them accurately, because training on blurry targets prevents the restorer from learning sharp strokes **(S11)**.
- **TeReDiff's reader needs no extra ResNet-50 backbone:** `TESTR` consumes multi-scale U-Net decoder maps ($F \in \mathbb{R}^{9{,}472 \times 256}$), letting gradient signals from Stage 3 refine the U-Net itself **(S15–S16)**.
- **Scene context cuts both ways:** a storefront or road icon helps narrow guesses, yet a bus symbol above `taxi` can push a blind predictor toward `bus`; grounding features in actual glyph geometry matters **(S7, S23)**.
- **Prompt improvement vs. oracle ceiling:** even with dynamic prompts at Stage 3 (`26.39` F1), supplying ground-truth words lifts performance to `33.31` — meaning **step-$t$ reading accuracy** remains an active bottleneck alongside tiny text and clutter **(S22–S23)**.

## Summary

- **Text-Aware Image Restoration (TAIR)** aims to sharpen the full scene while preserving exact spelling, preventing **text–image hallucinations** such as turning `taxi` into `126` **(S2–S3)**.
- **SA-Text** (`105,330` `512 x 512` crops from `SA-1B`) ensures clean supervision via two-pass text detection, dual-VLM agreement (`Qwen2.5-VL` + `OVIS2`), and `Qwen2.5-VL` Level-3 sharpness filtering **(S8–S11)**.
- **TeReDiff** couples `SwinIR + ControlNet + SD 2.1 U-Net` with a `TESTR` text spotter operating on shared U-Net decoder maps ($F \in \mathbb{R}^{9{,}472 \times 256}$), trained across three stages ($L = L_{\text{diff}} + 0.01(L_{\text{enc}} + L_{\text{dec}})$) and guided dynamically from step $t$ to $t-1$ **(S14–S17)**.
- Compared to `DiffBIR`, TeReDiff improves `TESTR` end-to-end F1 at every `SA-Text` severity (`+2.68 / +4.75 / +4.31`), leads by **`+10.12` / `+10.34`** on `Real-Text` (avoiding DiffBIR's drop below raw LQ input), improves `SSIM`/`LPIPS`, and wins **98.5%** human preference on text quality **(S19–S21)**.

## Review and potential oral questions

1. **What is *text–image hallucination* (Slide 2), and why do cropped-text super-resolution methods (`TSRN`, `TATT`, `DiffTSR`) and standard full-scene diffusion (`DiffBIR`) both fall short on TAIR?**
2. **In Slide 7, why can scene context both help and hurt text recovery? Illustrate with the road sign example.**
3. **Explain why each of the three stages in SA-Text curation (two-pass detection, `Qwen2.5-VL + OVIS2` consensus, and `Level 3` sharpness filtering) is necessary. What would go wrong if you skipped Stage 1 or Stage 3?**
4. **How does TeReDiff avoid running an extra `ResNet-50` backbone for text spotting, and what flows along the shared U-Net decoder maps during Stage 3?**
5. **Trace the three stages of TeReDiff's training pipeline (`L = L_diff + 0.01(L_enc + L_dec)`). Why not train everything jointly from step 0 with a large learning rate?**
6. **Explain the dynamic inference loop between step $t$ and step $t-1$ on Slide 17 (`LOUIS VUITTON`). Why might the reader still revise its answer across steps?**
7. **On Real-Text without a lexicon (Slide 20), raw low-quality input scores `47.08` while `DiffBIR` scores `39.27` and `TeReDiff` scores `49.39`. Why did `DiffBIR` score *lower* than doing nothing at all?**
8. **Looking at Slide 22, why does replacing internal predictions (`26.39`) with ground-truth words (`33.31`) tell us dynamic prompting still has room to grow, and why do slides note a two-factor caveat when comparing `LLaVA` Stage 1 (`24.76`) to internal Stage 3 (`26.39`)?**

> [!question]- Short answers
> 1. **Text–image hallucination** happens when a diffusion restorer draws sharp, plausible strokes that spell the wrong characters (`taxi` → `126`) **(S2, S23)**. Cropped super-resolution misses full-scene storefront clues (`TSRN`, `TATT`, `DiffTSR`, **S5**), whereas unguided full-scene diffusion optimizes realistic textures without checking letter identity (`DiffBIR`, **S3, S6**).
> 2. Scene surroundings give helpful disambiguating priors when characters are blurry, yet misleading visual icons (such as a bus emblem directly above the box `taxi`) can lure a model into guessing `bus` **(S7)**.
> 3. Skipping **Stage 1** misses small text like door `304` beside `305` **(S9)**; skipping **Stage 2** leaves VLM misreads like `307` vs. `304` in labels **(S10)**; skipping **Stage 3** leaves `Level 1/2` blurry patches (which VLMs can still guess) as restoration targets, teaching the restorer to produce blurry text **(S11)**.
> 4. TeReDiff aligns and stacks **four U-Net decoder feature maps** ($F \in \mathbb{R}^{9{,}472 \times 256}$) directly into `TESTR`'s deformable-attention Diffusion Feature Encoder **(S15)**. During Stage 3 (`lr = 10^-5`), **text detection and recognition gradients** flow back into the U-Net, encouraging sharper glyph representations **(S12, S16)**.
> 5. Stage 1 trains `U-Net + ControlNet` with the reader frozen; Stage 2 trains `TESTR` with Hungarian matching while freezing the restorer; Stage 3 fine-tunes both at a reduced learning rate ($10^{-4} \rightarrow 10^{-5}$) with $\lambda = 0.01$ **(S16)**. Pre-training each module separately prevents noisy gradients from a randomly initialized reader from corrupting early diffusion features.
> 6. At step $t$, `TESTR` reads U-Net features (`LOUIS VUITTON`) and `Prompter` builds prompt $p_{t-1}$ to guide denoising at step $t-1$ **(S17)**. As denoising sharpens subtle strokes over successive steps, newly clarified letter edges allow `TESTR` to correct earlier misread characters **(S17)**.
> 7. An ordinary OCR reader (`TESTR`) can read degraded pixels fairly reliably (`47.08` F1), whereas `DiffBIR` hallucinates sharp but *wrong* characters (`126`, `Oniy`), actively replacing readable noisy strokes with legible misinformation (`39.27`, `-7.81` vs. raw input) **(S2, S20, S23)**.
> 8. Ground-truth prompts raise Stage 3 F1 by `+6.92` (`26.39 -> 33.31`), showing imperfect intermediate predictions limit prompt quality **(S22)**. Comparing `LLaVA` at Stage 1 (`24.76`) vs. internal reader at Stage 3 (`26.39`) changes **both** the prompt source *and* the training stage, so the `+1.63` difference cannot be attributed solely to the prompt generator **(S22)**.

## References

- Seminar slides: `Research on Text Recovery in Images Using Diffusion Models (TeReDiff)` (local teaching source, slides 1–24; private course material, not published).
- Min et al. (2025). *TeReDiff: Text-Aware Image Restoration with Diffusion Models* (`arXiv:2506.09993v2`).
- Related methods cited on S5–S7 & S24: `TSRN` (Wang et al., 2020), `TATT` (Ma et al., 2022), `DiffTSR` (Zhang et al., 2024), `DiffBIR` (Lin et al., 2024), `TextSR` (Ye et al., 2025), `UniT` (Kim et al., 2025), `TADiSR` (Hu et al., 2025), `TiGeSR` (Luo et al., 2026), `Reading the Unreadable` (Lee et al., 2026), and `TGSR` (Hu et al., 2026).

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[Library/natural-language-processing/index|Natural Language Processing]].
