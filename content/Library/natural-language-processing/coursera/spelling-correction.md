---
title: Coursera 2.2 — Spelling Correction and the Noisy Channel Model
note_id: natural-language-processing-coursera-spelling-correction
lang: en
type: article
order: 22
sources:
  - slides 02-02-spell Correction Task (local teaching source) (slides 1–8)
  - slides 02-02-noisychannel (local teaching source) (slides 1–23)
  - slides 02-02-real World Spell Correct (local teaching source) (slides 1–11)
  - slides 02-02-Stateofthe Art Systems (local teaching source) (slides 1–8)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - nlp
  - spelling-correction
  - noisy-channel
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Sources.** Four Coursera lecture decks by Dan Jurafsky (plus their accompanying spoken transcripts):
> - **L1:** `slides 02-02-spell Correction Task (local teaching source)` (slides 1–8)
> - **L2:** `slides 02-02-noisychannel (local teaching source)` (slides 1–23)
> - **L3:** `slides 02-02-real World Spell Correct (local teaching source)` (slides 1–11)
> - **L4:** `slides 02-02-Stateofthe Art Systems (local teaching source)` (slides 1–8)
>
> Inline references such as **(L2 S16)** point to Lesson 2, Slide 16.
> **Original vs. supplementary.** Normal paragraphs restate the lecture slides and transcripts with inline citations. Blocks or sections titled **Supplementary** contain extra explanations, worked code, and implementation notes added for study; they are not part of the slides.
> **Review status.** Generated from the lecture materials and not yet reviewed by the note owner.

## Overview

This module introduces **spelling error detection and correction** as an applied probabilistic problem built on top of edit distance and $n$-gram language modeling. Starting from the distinction between non-word and real-word misspellings **(L1)**, the module develops the **noisy channel model** using Bayes' rule, Damerau-Levenshtein candidate generation, confusion-matrix error probabilities, and unigram/bigram language model priors **(L2)**. It then extends the same noisy channel framework to **real-word errors** via sentence-level candidate lattices and the one-error-per-sentence simplification **(L3)**, and concludes with practical **state-of-the-art extensions**: confidence-based HCI actions, language-model weighting ($\lambda$), phonetic Metaphone scoring, richer multi-character and keyboard-aware channel features, and task-specific classifiers **(L4)**.

**Learning objectives.** After studying this module, you should be able to:

- Distinguish **non-word errors** from **real-word errors** (typographical vs. cognitive/homophone errors) and explain why dictionary lookup detects only the former **(L1 S4, S6–S7)**.
- Derive the **noisy channel equation** $\hat{w} = \arg\max_{w \in V} P(x \mid w) P(w)$ from Bayes' rule and identify the roles of the **channel (error) model** and the **language model prior** **(L2 S3)**.
- Generate spelling candidates using **Damerau-Levenshtein edit distance** (insertion, deletion, substitution, and adjacent transposition) and compute single-edit channel probabilities from confusion matrices **(L2 S7–S9, S13–S16)**.
- Explain why a unigram prior can fail on non-word examples such as `acress` (`across` vs. `actress`) and how bigram context resolves the ambiguity **(L2 S18–S20)**.
- Formulate **real-word spelling correction** as sequence selection with a no-error channel probability $P(w \mid w)$ under the **one-error-per-sentence** simplification **(L3 S4–S10)**.
- Describe state-of-the-art refinements: HCI confidence thresholds, exponent weighting $P(w)^\lambda$, Metaphone pronunciation matching, multi-character edits, keyboard proximity/homology, and per-pair classifiers **(L4 S2–S8)**.

## 1. The Spelling Correction Task (L1)

### 1.1 Applications and subtasks

Spelling correction is pervasive across interactive text and search applications **(L1 S2)**:

- **Word processing:** flagging misspelled words not in the dictionary (e.g., `"Spell checking is a componant of"` $\rightarrow$ suggestion `"component"`) and optionally auto-replacing them.
- **Web search:** silently correcting or suggesting corrections for misspelled queries (e.g., `"natural langage processing"` $\rightarrow$ *"Showing results for natural language processing"*).
- **Mobile phones and messaging:** detecting and autocorrecting keystroke errors on small touch keyboards (e.g., `"Sorry, running layr"` $\rightarrow$ `"late"`).

The overall problem splits into two distinct subtasks **(L1 S3)**:

1. **Spelling error detection:** deciding whether a typed token (or word in context) is an error.
2. **Spelling error correction:** choosing or proposing fixes once a candidate error is identified. Correction itself has three interaction modes **(L1 S3)**:
   - **Autocorrect:** automatically replace when confidence is very high (e.g., `hte` $\rightarrow$ `the`).
   - **Suggest a single correction:** propose the single best candidate for user confirmation.
   - **Suggestion lists:** present multiple ranked candidates and let the user pick.

### 1.2 Error taxonomy and error rates

Spelling errors fall into two fundamental classes **(L1 S4)**:

- **Non-word errors:** the typed string is not a valid word in the language's vocabulary (e.g., `graffe` $\rightarrow$ `giraffe`).
- **Real-word errors:** the typed string *is* a valid dictionary word, making detection much harder. Real-word errors arise from two mechanisms **(L1 S4)**:
  - **Typographical errors:** accidental keystrokes turn one real word into another (e.g., `three` $\rightarrow$ `there`).
  - **Cognitive errors (homophones):** the writer confuses words that sound alike or look conceptually similar (e.g., `piece` $\rightarrow$ `peace`, `too` $\rightarrow$ `two`).

Observed error rates vary strongly by medium and whether users are allowed to backspace **(L1 S5)**:

| Rate | Task / condition | Source cited |
| --- | --- | --- |
| $26\%$ | Web search queries | Wang et al. (2003) |
| $13\%$ | Retyping without backspace (English & German) | Whitelaw et al. |
| $7\%$ | Words corrected while retyping on a phone-sized organizer | Soukoreff & MacKenzie (2003) |
| $2\%$ | Words left uncorrected on a phone-sized organizer | Soukoreff & MacKenzie (2003) |
| $1\text{--}2\%$ | Regular keyboard retyping | Kane & Wobbrock (2007); Grudin et al. (1983) |

### 1.3 High-level pipelines for non-word vs. real-word errors

- **Non-word pipeline (L1 S6):**
  1. *Detection:* any token not found in a dictionary is flagged as an error (and the larger the dictionary, the fewer false alarms on legitimate rare words).
  2. *Candidate generation:* find real words similar to the misspelled string.
  3. *Selection:* pick the best candidate via either shortest weighted edit distance or highest noisy channel probability.
- **Real-word pipeline (L1 S7):**
  1. Because the misspelled word is already in the dictionary, we cannot rely on dictionary lookup; instead, we generate a candidate set for **every word $w$ in the sentence** (words with similar pronunciations, words with similar spellings, and crucially **$w$ itself**, since most words in running text are spelled correctly).
  2. Choose the best candidate across the sentence using either the **noisy channel model** or a **classifier**.

## 2. The Noisy Channel Model of Spelling (L2)

### 2.1 Intuition and Bayesian formulation

The **noisy channel model** — originally developed for speech and telecommunications — imagines that a clean original signal (the intended word $w$) passes through a distorting medium (the typewriter, keyboard, or human typist) and emerges as a corrupted observation $x$ **(L2 S2)**.

```mermaid
flowchart LR
  W["Original word w"] --> C["Noisy channel (typist / keyboard)"]
  C --> X["Observed misspelling x"]
  X --> D["Decoder: argmax_w P(x|w) P(w)"]
```

To recover the intended word, the decoder searches over all vocabulary words $w \in V$ for the hypothesis with the highest posterior probability given the observed misspelling $x$, then applies Bayes' rule **(L2 S3)**:

$$\hat{w} = \arg\max_{w \in V} P(w \mid x) = \arg\max_{w \in V} \frac{P(x \mid w)\, P(w)}{P(x)} = \arg\max_{w \in V} P(x \mid w)\, P(w)$$

Because $P(x)$ does not depend on $w$, dropping the denominator preserves the argmax ranking **(L2 S3)**. This leaves two intuitive factors:

- **Channel model (error model / likelihood) $P(x \mid w)$:** how likely the noisy channel is to distort candidate $w$ into observation $x$.
- **Language model (prior) $P(w)$:** how likely $w$ is to occur in the language (either standalone or in context).

This formulation of noisy-channel spelling correction was introduced independently around 1990 at two research labs **(L2 S4)**:

- **AT&T Bell Labs:** Kernighan, Church, and Gale (1990), *"A spelling correction program based on a noisy channel model."*
- **IBM:** Mays, Damerau, and Mercer (1991), *"Context based spelling correction."*

### 2.2 Candidate generation and Damerau-Levenshtein edit distance

To avoid evaluating every word in the entire vocabulary $V$, candidate generation restricts attention to words with either **similar spelling** (small edit distance to $x$) or **similar pronunciation** (small edit distance between pronunciations) **(L2 S6)**.

For spelling similarity, standard Levenshtein distance (insertions, deletions, substitutions) is extended with **adjacent letter transposition**, yielding **Damerau-Levenshtein edit distance** — the minimal number of single-character edits among **(L2 S7)**:

1. **Insertion**
2. **Deletion**
3. **Substitution**
4. **Transposition** of two adjacent letters

Consider the classic Bell Labs non-word misspelling `acress` **(L2 S5, S8)**. Searching for all valid English words within Damerau-Levenshtein distance $1$ produces six distinct words and seven single-edit derivations (note that `acres` can arise in two ways because inserting either `s` yields `acress`) **(L2 S8)**:

| Error $x$ | Candidate $w$ | Correct letter(s) | Error letter(s) | Edit type |
| --- | --- | --- | --- | --- |
| `acress` | `actress` | `t` | `-` | deletion |
| `acress` | `cress` | `-` | `a` | insertion |
| `acress` | `caress` | `ca` | `ac` | transposition |
| `acress` | `access` | `c` | `r` | substitution |
| `acress` | `across` | `o` | `e` | substitution |
| `acress` | `acres` | `-` | `s` | insertion (first `s`) |
| `acress` | `acres` | `-` | `s` | insertion (second `s`) |

Empirically, **$80\%$ of spelling errors are within edit distance $1$**, and almost all errors fall within edit distance $2$ **(L2 S9)**. Practical candidate generators also allow inserting a **space** or **hyphen** to split run-on errors such as `thisidea` $\rightarrow$ `this idea` or `inlaw` $\rightarrow$ `in-law` **(L2 S9)**.

### 2.3 Language model priors (unigram and bigram)

Any $n$-gram language modeling technique (unigram, bigram, trigram, with smoothing or backoff; **stupid backoff** at web scale) can supply $P(w)$ **(L2 S10)**. Using unigram counts from $404{,}253{,}213$ words in the **Corpus of Contemporary American English (COCA)**, the candidates for `acress` receive the following unigram prior probabilities **(L2 S11)**:

| Candidate $w$ | COCA frequency | $P(w)$ |
| --- | ---: | ---: |
| `actress` | $9{,}321$ | $0.0000230573$ |
| `cress` | $220$ | $0.0000005442$ |
| `caress` | $686$ | $0.0000016969$ |
| `access` | $37{,}038$ | $0.0000916207$ |
| `across` | $120{,}844$ | $0.0002989314$ |
| `acres` | $12{,}874$ | $0.0000318463$ |

### 2.4 Channel model and confusion matrices

Following Kernighan, Church, and Gale (1990), let $x = x_1, x_2, \dots, x_m$ be the misspelled string and $w = w_1, w_2, \dots, w_n$ be the correct candidate word **(L2 S12)**. Assuming a single edit transforms $w$ into $x$, the error probability $P(x \mid w)$ is estimated from four **confusion matrices** of edit counts **(L2 S13)**:

- $\text{del}[x, y]$: $\text{count}(xy \text{ typed as } x)$ — deleting $y$ after $x$.
- $\text{ins}[x, y]$: $\text{count}(x \text{ typed as } xy)$ — inserting $y$ after $x$.
- $\text{sub}[x, y]$: $\text{count}(x \text{ typed as } y)$ in slide notation (in the printed matrix header on S14, $\text{sub}[X, Y]$ denotes substituting incorrect $X$ for correct $Y$).
- $\text{trans}[x, y]$: $\text{count}(xy \text{ typed as } yx)$ — transposing adjacent $xy$ into $yx$.

Notice that both insertion and deletion are conditioned on the **previous character** (with `#` representing the word-start boundary) **(L2 S13, S17)**. From the substitution matrix displayed from Kernighan et al. **(L2 S14)**, vowel confusions dominate (e.g., `a` vs. `e` with counts $342$ and $388$, `i` vs. `e` with $146$) alongside phonetically or spatially adjacent consonants (e.g., `m` vs. `n` with $180$ and $78$). In practice, these confusion matrices can be compiled from curated error corpora such as **Peter Norvig's** list of errors and single-edit counts **(L2 S15)**.

Normalizing each edit count by the corpus frequency of the source character(s) gives the Kernighan, Church, and Gale (1990) channel probability **(L2 S16)**:

$$P(x \mid w) = \begin{cases} \dfrac{\text{del}[w_{i-1}, w_i]}{\text{count}[w_{i-1} w_i]}, & \text{if deletion} \\[10pt] \dfrac{\text{ins}[w_{i-1}, x_i]}{\text{count}[w_{i-1}]}, & \text{if insertion} \\[10pt] \dfrac{\text{sub}[x_i, w_i]}{\text{count}[w_i]}, & \text{if substitution} \\[10pt] \dfrac{\text{trans}[w_i, w_{i+1}]}{\text{count}[w_i w_{i+1}]}, & \text{if transposition} \end{cases}$$

### 2.5 Worked non-word example: `acress` with unigram vs. bigram LM

Combining the channel probabilities **(L2 S17)** with the COCA unigram priors **(L2 S11)** produces the ranked noisy channel scores (scaled by $10^9$ for readability) **(L2 S18–S19)**:

| Candidate $w$ | Correct | Error | $x \mid w$ | $P(x \mid w)$ | $P(w)$ | $10^9 P(x \mid w) P(w)$ |
| --- | --- | --- | --- | ---: | ---: | ---: |
| `actress` | `t` | `-` | `c|ct` | $0.000117$ | $0.0000231$ | $2.7$ |
| `cress` | `-` | `a` | `a|#` | $0.00000144$ | $0.000000544$ | $0.00078$ |
| `caress` | `ca` | `ac` | `ac|ca` | $0.00000164$ | $0.00000170$ | $0.0028$ |
| `access` | `c` | `r` | `r|c` | $0.000000209$ | $0.0000916$ | $0.019$ |
| **`across`** | `o` | `e` | `e|o` | $0.0000093$ | $0.000299$ | **$2.8$** |
| `acres` | `-` | `s` | `es|e` | $0.0000321$ | $0.0000318$ | $1.0$ |
| `acres` | `-` | `s` | `ss|s` | $0.0000342$ | $0.0000318$ | $1.0$ |

Under a **unigram** prior, `across` ($2.8$) narrowly edges out `actress` ($2.7$) because `across` is roughly $13\times$ more frequent in English, even though deleting `t` after `c` is much more likely than substituting `e` for `o` **(L2 S19)**.

However, in the original Kernighan et al. sentence:

> *"a stellar and versatile **acress** whose combination of sass and glamour..."* **(L2 S20)**

`across` is syntactically and semantically wrong. Switching to an add-1 smoothed **bigram language model** from COCA flips the ranking decisively **(L2 S20–S21)**:

- $P(\text{actress} \mid \text{versatile}) = 0.000021$, $P(\text{whose} \mid \text{actress}) = 0.0010$ $\implies$ $P(\text{actress} \mid \text{versatile})\, P(\text{whose} \mid \text{actress}) = 210 \times 10^{-10}$.
- $P(\text{across} \mid \text{versatile}) = 0.000021$, $P(\text{whose} \mid \text{across}) = 0.000006$ $\implies$ $P(\text{across} \mid \text{versatile})\, P(\text{whose} \mid \text{across}) \approx 1 \times 10^{-10}$.

Because `"actress whose"` is over $160\times$ more probable than `"across whose"` (and `actress` also has a higher channel probability), the bigram noisy channel model correctly selects **`actress`** **(L2 S20–S21)**.

Standard **evaluation benchmarks** for spelling correction include Wikipedia's list of common English misspellings, Aspell's filtered version of that list, the Birkbeck spelling error corpus, and Peter Norvig's combined error list **(L2 S22)**.

> [!note] Supplementary — Subtle notation details in L2
> 1. **Edit notation `x|w` and `#`:** In **(L2 S17)**, `c|ct` means the intended bigram `ct` was realized as `c` (deletion of `t` after `c`), while `a|#` means nothing (`#`, word boundary) was realized as `a` (insertion of `a` at the start of `cress`). Notice also that the slide equation on **(L2 S16)** writes $\text{sub}[x_i, w_i]$ consistently with the matrix header on **(L2 S14)** ($\text{sub}[X, Y]$ = incorrect $X$ typed instead of correct $Y$), whereas the shorthand bullet on **(L2 S13)** writes $\text{sub}[x, y]: \text{count}(x \text{ typed as } y)$. Always keep track of which argument is observed vs. intended when building a confusion matrix.
> 2. **Bigram product notation:** On **(L2 S20)**, the slide writes $P(\text{"versatile actress whose"}) = .000021 \times .0010 = 210 \times 10^{-10}$ (and $1.26 \times 10^{-10} \approx 1 \times 10^{-10}$ for `across`). Strictly speaking, that product omits the leading prior $P(\text{versatile})$ (and trailing context factors) because they are identical for every candidate filling the middle slot.

## 3. Real-Word Spelling Correction (L3)

### 3.1 Prevalence and candidate-set construction

Between **$25\%$ and $40\%$ of all spelling errors are real words** (Kukich, 1992) **(L3 S2)**. Classic examples include:

- *"...leaving in about fifteen **minuets** to go to her house."* (`minutes`)
- *"The design **an** construction of the system..."* (`and`)
- *"Can they **lave** him my messages?"* (`leave`)
- *"The study was conducted mainly **be** John Black."* (`by`)

To correct real-word errors, we run candidate generation for **every word $w_i$** in the sentence $w_1, w_2, \dots, w_n$ **(L3 S3–S4)**:

$$\text{Candidate}(w_i) = \{ w_i,\; w'_i,\; w''_i,\; w'''_i,\; \dots \}$$

where the candidate set contains **(L3 S3)**:

- **The word $w_i$ itself** (critical because most words are correct),
- **All single-letter edits** of $w_i$ that are valid English words,
- **Homophones** (words with identical or similar pronunciation).

We then choose the word sequence $W = (w^*_1, \dots, w^*_n)$ that maximizes $P(W \mid X) \propto P(X \mid W) P(W)$ (written compactly on the slide as choosing $W$ that maximizes $P(W)$ over candidate paths) **(L3 S4)**.

### 3.2 Sequence search, lattice intuition, and the one-error-per-sentence simplification

For a phrase like `"two of thew"`, each token expands into a column of real-word candidates (`two` $\rightarrow$ `{to, tao, too, two}`; `of` $\rightarrow$ `{off, on, of}`; `thew` $\rightarrow$ `{threw, thew, the, thaw}`), forming a decoding lattice **(L3 S5–S6)**:

```mermaid
flowchart LR
  subgraph Pos1["Observed: two"]
    p1a["to"]
    p1b["tao"]
    p1c["too"]
    p1d["two"]
  end
  subgraph Pos2["Observed: of"]
    p2a["off"]
    p2b["on"]
    p2c["of"]
  end
  subgraph Pos3["Observed: thew"]
    p3a["threw"]
    p3b["thew"]
    p3c["the"]
    p3d["thaw"]
  end
  p1d ==> p2c ==> p3c
  p1a --> p2a --> p3a
  p1c --> p2b --> p3d
```

Scoring every possible path through an unrestricted $n$-word lattice grows exponentially as $O(|C|^n)$ (or quadratically/higher with pairwise interactions). To keep inference tractable, real-word systems commonly adopt the **one-error-per-sentence simplification** **(L3 S7)**:

- Only consider candidate sequences where **at most one word** in the sentence is replaced by an edit neighbor and all other words remain unchanged (e.g., `two off thew`, `two of the`, `too of thew`, plus the unchanged sentence `two of thew`).
- This reduces the hypothesis space from exponential in $n$ to **linear $O(n)$** in sentence length **(L3 S7)**.

### 3.3 Channel probability of no error and Norvig's `"thew"` example

Because candidate sets include the observed word itself, the channel model now needs the **no-error probability** $P(w \mid w)$ **(L3 S8–S9)**. This parameter depends directly on the expected error rate of the application **(L3 S9)**:

- $P(w \mid w) = 0.90$ ($1$ error in $10$ words)
- $P(w \mid w) = 0.95$ ($1$ error in $20$ words)
- $P(w \mid w) = 0.99$ ($1$ error in $100$ words)
- $P(w \mid w) = 0.995$ ($1$ error in $200$ words)

Assuming $P(w \mid w) = 0.95$, Peter Norvig's `"thew"` example (using Google $n$-gram counts for $P(w)$) yields **(L3 S10)**:

| Observed $x$ | Candidate $w$ | Edit $x \mid w$ | $P(x \mid w)$ | $P(w)$ | $10^9 P(x \mid w) P(w)$ |
| --- | --- | --- | ---: | ---: | ---: |
| `thew` | **`the`** | `ew|e` | $0.000007$ | $0.02$ | **$144$** |
| `thew` | `thew` | *(none)* | $0.95$ | $0.00000009$ | $90$ |
| `thew` | `thaw` | `e|a` | $0.001$ | $0.0000007$ | $0.7$ |
| `thew` | `threw` | `h|hr` | $0.000008$ | $0.000004$ | $0.03$ |
| `thew` | `thwe` | `ew|we` | $0.000003$ | $0.00000004$ | $0.0001$ |

Even with a $0.95$ penalty against changing a real word, `"the"` is over $200{,}000\times$ more frequent than `"thew"` ($0.02$ vs. $9 \times 10^{-8}$), overcoming the $7 \times 10^{-6}$ insertion likelihood to win at $144$ vs. $90$ **(L3 S10)**. Adding bigram or trigram context strengthens this separation even further **(L3 S10 transcript)**.

> [!note] Supplementary — Why `144` appears instead of `140` in L3 S10
> Multiplying the rounded table entries $0.000007 \times 0.02 \times 10^9$ gives $140$ (and $0.95 \times 0.00000009 \times 10^9 = 85.5$). The slide preserves Norvig's values computed from unrounded underlying corpus counts before rounding the intermediate columns for display.

## 4. State-of-the-Art Systems and Practical Extensions (L4)

### 4.1 HCI confidence tiers and weighted noisy channel

Production spelling correctors tailor their UI action to posterior confidence **(L4 S2)**:

- **Very confident:** autocorrect automatically (e.g., `hte` $\rightarrow$ `the`).
- **Moderately confident:** offer a single best correction.
- **Less confident:** present a ranked correction list.
- **Unconfident (but likely an error):** simply flag the token as misspelled.

In practice, the language model and channel model rely on strong independence assumptions, so their raw probabilities are **not commensurate** (one model's probability scale dominates the other) **(L4 S3)**. Instead of multiplying $P(x \mid w) P(w)$ unweighted, systems raise the language model prior to an exponent $\lambda$ tuned on a development test set **(L4 S3)**:

$$\hat{w} = \arg\max_{w \in V} P(x \mid w)\, P(w)^{\lambda}$$

### 4.2 Phonetic error models (Metaphone) and richer channel features

Orthographic edit distance alone misses cognitive errors like `graf` $\leftrightarrow$ `graph` or `fisics` $\leftrightarrow$ `physics`. Phonetic spellers such as **GNU Aspell** convert words into a simplified pronunciation code using **Metaphone** rules **(L4 S4)**:

- Drop duplicate adjacent letters, except for `C`.
- If the word begins with `KN`, `GN`, `PN`, `AE`, or `WR`, drop the first letter.
- Drop `B` if after `M` and at the end of the word (and additional silent-letter/consonant-cluster rules).

Candidate words whose Metaphone code lies within edit distance $1\text{--}2$ of the misspelling's Metaphone code are retrieved and scored using a combination of **(L4 S4)**:

- Weighted orthographic edit distance between candidate and misspelling, and
- Edit distance between candidate pronunciation and misspelling pronunciation.

Further channel-model improvements from the literature include **(L4 S5–S7)**:

- **Multi-character / richer edits (Brill & Moore, 2000):** modeling substring transformations such as `ent` $\rightarrow$ `ant`, `ph` $\rightarrow$ `f`, and `le` $\rightarrow$ `al` rather than single characters only **(L4 S5)**.
- **Joint pronunciation in the channel (Toutanova & Moore, 2002):** directly integrating phonetic similarity into the noisy channel probability **(L4 S5)**.
- **Additional channel conditioning factors (L4 S6–S7):** source letter, target letter, surrounding letters, position within the word, **nearby keys on a QWERTY keyboard** (e.g., mistyping `E` as `W` or `R`), **hand homology** (typing with the corresponding finger on the opposite hand), pronunciations, and likely morpheme transformations.

### 4.3 Classifier-based real-word correction

Rather than relying solely on a generic channel model plus an $n$-gram language model, real-word spelling correction can be framed as **supervised classification** trained specifically for high-frequency confusable pairs (e.g., `whether` vs. `weather`, `peace` vs. `piece`) **(L4 S8)**. For `whether`/`weather`, a classifier can combine LM and channel probabilities with rich contextual features **(L4 S8)**:

- Presence of `"cloudy"` within a $\pm 10$-word window (strongly favors `weather`).
- Right context matching `___ to VERB` (favors `whether`, e.g., *"whether to go"*).
- Right context matching `___ or not` (favors `whether`).

## 5. Supplementary — Runnable Python Noisy-Channel Spelling Corrector

> [!note] Supplementary — Complete stdlib implementation
> The script below implements (1) restricted **Damerau-Levenshtein edit distance** and single-edit pattern extraction (`del`, `ins`, `sub`, `trans` with `#` boundary), (2) the **non-word noisy channel corrector** reproducing `acress` under unigram vs. bigram priors **(L2 S18–S20)**, and (3) a **real-word noisy channel corrector** under the one-error-per-sentence simplification with configurable no-error probability $P(w \mid w)$ and prior weight $\lambda$ **(L3 S5–S10, L4 S3)**.

```python
def damerau_levenshtein(a: str, b: str) -> int:
    """Optimal String Alignment (restricted Damerau-Levenshtein) distance."""
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,        # deletion
                dp[i][j - 1] + 1,        # insertion
                dp[i - 1][j - 1] + cost, # substitution
            )
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                dp[i][j] = min(dp[i][j], dp[i - 2][j - 2] + cost)  # transposition
    return dp[m][n]


def single_edits(obs: str, cand: str) -> list[tuple[str, str]]:
    """Return all single-edit (type, pattern) pairs turning cand -> obs."""
    if obs == cand:
        return [("none", "")]
    edits = []
    m, n = len(cand), len(obs)
    if m == n + 1:
        for i in range(m):
            if cand[:i] + cand[i + 1 :] == obs:
                prev = "#" if i == 0 else cand[i - 1]
                edits.append(("del", f"{prev}|{prev}{cand[i]}"))
    elif n == m + 1:
        for i in range(n):
            if obs[:i] + obs[i + 1 :] == cand:
                prev = "#" if i == 0 else obs[i - 1]
                edits.append(("ins", f"{prev}{obs[i]}|{prev}"))
    elif m == n:
        diffs = [i for i in range(m) if cand[i] != obs[i]]
        if len(diffs) == 1:
            i = diffs[0]
            edits.append(("sub", f"{obs[i]}|{cand[i]}"))
        elif (
            len(diffs) == 2
            and diffs[1] == diffs[0] + 1
            and cand[diffs[0]] == obs[diffs[1]]
            and cand[diffs[1]] == obs[diffs[0]]
        ):
            i = diffs[0]
            edits.append(("trans", f"{obs[i:i+2]}|{cand[i:i+2]}"))
    return edits


# 1. Non-word spelling correction: "acress" (L2 S17-S20)
unigram_acress = {
    "actress": 0.0000231,
    "cress": 0.000000544,
    "caress": 0.00000170,
    "access": 0.0000916,
    "across": 0.000299,
    "acres": 0.0000318,
}
channel_acress = {
    ("del", "c|ct"): 0.000117,
    ("ins", "#a|#"): 0.00000144,
    ("trans", "ac|ca"): 0.00000164,
    ("sub", "r|c"): 0.000000209,
    ("sub", "e|o"): 0.0000093,
    ("ins", "es|e"): 0.0000321,
    ("ins", "ss|s"): 0.0000342,
}

nonword_ranked = []
for w, pw in unigram_acress.items():
    assert damerau_levenshtein("acress", w) == 1
    for etype, pat in single_edits("acress", w):
        nonword_ranked.append((channel_acress[(etype, pat)] * pw * 1e9, w, pat))
nonword_ranked.sort(reverse=True)
print("Non-word unigram top-2:", [(w, pat, round(s, 2)) for s, w, pat in nonword_ranked[:2]])

bigram_ctx = {"actress": 0.000021 * 0.0010, "across": 0.000021 * 0.000006}
bigram_ranked = sorted(
    ((max(channel_acress[e] for e in single_edits("acress", w)) * p_ctx, w) for w, p_ctx in bigram_ctx.items()),
    reverse=True,
)
print("Non-word bigram winner:", bigram_ranked[0][1])

# 2. Real-word spelling correction: "two of thew" (one-error-per-sentence, L3 S5-S10)
unigram_rw = {
    "two": 0.0015, "to": 0.025, "too": 0.0008, "tao": 0.000005,
    "of": 0.030, "off": 0.0007, "on": 0.0065,
    "the": 0.020, "thew": 0.00000009, "thaw": 0.0000007, "threw": 0.000004, "thwe": 0.00000004,
}
channel_rw = {
    ("ins", "ew|e"): 0.000007,
    ("sub", "e|a"): 0.001,
    ("del", "h|hr"): 0.000008,
    ("trans", "ew|we"): 0.000003,
    ("del", "f|ff"): 0.00002,
    ("sub", "f|n"): 0.000002,
    ("ins", "ow|o"): 0.000005,
    ("sub", "w|o"): 0.00001,
    ("sub", "w|a"): 0.000002,
}
bigram_mle = {
    ("<s>", "two"): 0.012, ("<s>", "to"): 0.020, ("<s>", "too"): 0.003, ("<s>", "tao"): 0.00001,
    ("two", "of"): 0.35, ("two", "off"): 0.001, ("two", "on"): 0.015,
    ("to", "of"): 0.0001, ("too", "of"): 0.002, ("tao", "of"): 0.01,
    ("of", "the"): 0.22, ("of", "thew"): 0.0, ("of", "thaw"): 0.00001, ("of", "threw"): 0.0,
    ("off", "the"): 0.18, ("on", "the"): 0.25,
}


def sent_lm_prob(tokens: list[str]) -> float:
    prob = 1.0
    padded = ["<s>"] + tokens
    for i in range(1, len(padded)):
        p_bi = bigram_mle.get((padded[i - 1], padded[i]), 0.0)
        p_uni = unigram_rw[padded[i]]
        prob *= 0.8 * p_bi + 0.2 * p_uni
    return prob


def real_word_correct(tokens: list[str], p_no_error: float = 0.95, lam: float = 1.0) -> list[str]:
    hypotheses = [tokens[:]]
    for idx, obs in enumerate(tokens):
        for cand in unigram_rw:
            if cand != obs and damerau_levenshtein(obs, cand) == 1:
                new_toks = tokens[:]
                new_toks[idx] = cand
                hypotheses.append(new_toks)
    best_score, best_hyp = -1.0, tokens[:]
    for hyp in hypotheses:
        chan = 1.0
        for obs, cand in zip(tokens, hyp):
            if obs == cand:
                chan *= p_no_error
            else:
                probs = [channel_rw[e] for e in single_edits(obs, cand) if e in channel_rw]
                chan *= max(probs) if probs else 0.0
        score = chan * (sent_lm_prob(hyp) ** lam)
        if score > best_score:
            best_score, best_hyp = score, hyp
    return best_hyp


print("Real-word corrected:", " ".join(real_word_correct(["two", "of", "thew"])))
print("Correct text kept:", " ".join(real_word_correct(["two", "of", "the"])))
# Non-word unigram top-2: [('across', 'e|o', 2.78), ('actress', 'c|ct', 2.7)]
# Non-word bigram winner: actress
# Real-word corrected: two of the
# Correct text kept: two of the
```

## Common misconceptions and important distinctions

- **Non-word vs. real-word detection:** Dictionary lookup works for non-word errors (and larger dictionaries reduce false positives on rare valid words), **not** for real-word errors, where the misspelling is itself a dictionary entry and every token in the sentence must be tested **(L1 S6–S7, L3 S3)**.
- **Levenshtein vs. Damerau-Levenshtein distance:** Standard Levenshtein treats an adjacent transposition (e.g., `caress` $\rightarrow$ `acress`) as two edits (one deletion + one insertion, or two substitutions). Damerau-Levenshtein counts adjacent transposition as **distance $1$**, matching human typing behavior **(L2 S7–S8)**.
- **Channel model conditioning direction:** In `P(x | w)`, `w` is the **intended** word and `x` is the **observed** error. For insertion/deletion, conditioning is on the preceding intended character (`w_{i-1}`), so deleting `t` in `actress` $\rightarrow$ `acress` uses $\text{del}[c, t] / \text{count}[ct]$, while inserting `a` before `cress` uses $\text{ins}[\#, a] / \text{count}[\#]$ **(L2 S16–S17)**.
- **Unweighted noisy channel vs. weighted noisy channel:** Although Bayes' rule writes $P(x \mid w) P(w)$, real systems almost never multiply them with equal weight because independence assumptions make the two distributions incommensurate; they optimize $\hat{w} = \arg\max_w P(x \mid w) P(w)^\lambda$ on a development set **(L4 S3)**.
- **One-error-per-sentence vs. true global decoding:** Searching only over single-word edits per sentence makes real-word correction $O(n)$ instead of exponential, at the cost of missing sentences containing two simultaneous real-word errors **(L3 S7)**.

## Summary

- Spelling correction splits into **detection** and **correction** (autocorrect, single suggestion, suggestion list) across **non-word** and **real-word** ($25\text{--}40\%$ of errors) regimes **(L1 S3–S4, L3 S2)**.
- The **noisy channel model** chooses $\hat{w} = \arg\max_{w \in V} P(x \mid w) P(w)$, pairing a confusion-matrix channel model with an $n$-gram language model prior **(L2 S3, S10–S16)**.
- **Damerau-Levenshtein** distance (edit distance $1$ covers $80\%$ of errors; distance $2$ covers almost all) generates candidates efficiently, and **bigram/trigram context** resolves priors where unigrams fail (`acress` $\rightarrow$ `actress`, not `across`) **(L2 S7–S9, S19–S20)**.
- **Real-word correction** includes $w_i$ in every token's candidate set, introduces $P(w \mid w) \in [0.90, 0.995]$, and typically restricts search to at most one error per sentence **(L3 S3–S10)**.
- **State-of-the-art systems** add confidence-tiered HCI, prior exponent $\lambda$, Metaphone phonetic distance, multi-character substring edits, keyboard geometry/homology, and pair-specific classifiers **(L4 S2–S8)**.

## Review questions

1. Why does dropping $P(x)$ from $\arg\max_{w \in V} \frac{P(x \mid w) P(w)}{P(x)}$ leave the ranking of candidates unchanged, and why can we *not* drop $P(w)$?
2. For `acress` $\rightarrow$ `acres`, why does the candidate table in **(L2 S8, S17)** list `acres` twice with different channel probabilities ($0.0000321$ vs. $0.0000342$)?
3. Under a unigram prior, `across` beats `actress` for `acress` ($2.8$ vs. $2.7 \times 10^{-9}$), yet `"versatile acress whose"` resolves to `actress`. Quantitatively, what drives this flip?
4. In real-word correction, how does increasing $P(w \mid w)$ from $0.90$ to $0.995$ affect precision vs. recall of error correction?
5. Why do practical noisy channel systems tune $\lambda$ in $P(x \mid w) P(w)^\lambda$, and when would a pair-specific classifier outperform a generic noisy channel model?

> [!question]- Short answers
> 1. $P(x)$ is constant across all candidate hypotheses $w \in V$ for a fixed observed misspelling $x$, so dividing by $P(x) > 0$ does not change which $w$ achieves the maximum. By contrast, $P(w)$ varies dramatically across candidates (e.g., `across` vs. `cress`) and expresses how plausible $w$ is in English.
> 2. Because `acres` has two distinct single-insertion alignments producing `acress`: inserting `s` after `e` (`es|e`, $P = 0.0000321$) or inserting `s` after `s` (`ss|s`, $P = 0.0000342$). Since insertion probability is conditioned on the preceding character, the two positions have different confusion-matrix probabilities.
> 3. Bigram context: $P(\text{actress} \mid \text{versatile}) = P(\text{across} \mid \text{versatile}) = 0.000021$, but $P(\text{whose} \mid \text{actress}) = 0.0010$ is roughly $167\times$ larger than $P(\text{whose} \mid \text{across}) = 0.000006$ (giving $210 \times 10^{-10}$ vs. $\approx 1 \times 10^{-10}$), while `actress` also has a higher channel probability ($0.000117$ vs. $0.0000093$).
> 4. Higher $P(w \mid w)$ (e.g., $0.995$) strongly favors keeping the typed word unchanged, which **increases precision** (fewer false edits on already-correct rare words) at the cost of **lower recall** (missing real-word typos unless the alternative has an overwhelming language-model advantage). Lower $P(w \mid w)$ (e.g., $0.90$) does the opposite.
> 5. Because independence assumptions in both models (e.g., character-level single-edit assumptions vs. $n$-gram Markov assumptions) leave their probability scales incommensurate; $\lambda$ balances their relative influence on a dev set. Pair-specific classifiers (like `whether`/`weather`) excel on frequent homophones/confusions because they can exploit wide-window lexical cues (`"cloudy"` within $\pm 10$ words) and syntactic templates (`___ to VERB`, `___ or not`) that a local $n$-gram LM ignores.

## References

- Lecture slides and transcripts: `slides 02-02-spell Correction Task (local teaching source)`, `slides 02-02-noisychannel (local teaching source)`, `slides 02-02-real World Spell Correct (local teaching source)`, `slides 02-02-Stateofthe Art Systems (local teaching source)` (Coursera NLP, Week 2 — Spelling Correction, Dan Jurafsky; private course material, not published).
- Kernighan, M. D., Church, K. W., & Gale, W. A. (1990). *A spelling correction program based on a noisy channel model.* COLING 1990, 205–210.
- Mays, E., Damerau, F. J., & Mercer, R. L. (1991). *Context based spelling correction.* Information Processing & Management, 23(5), 517–522.
- Kukich, K. (1992). *Techniques for automatically correcting words in text.* ACM Computing Surveys, 24(4), 377–439.
- Brill, E., & Moore, R. C. (2000). *An improved error model for noisy channel spelling correction.* ACL 2000.
- Toutanova, K., & Moore, R. C. (2002). *Pronunciation modeling for improved spelling correction.* ACL 2002.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
